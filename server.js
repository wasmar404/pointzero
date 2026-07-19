'use strict';

// POINTZERO server: serves the built static site, the CMS, and the small API
// the site posts to. node:http only — no dependencies, no build step.

const http = require('http');
const fs = require('fs');
const fsp = require('fs/promises');
const path = require('path');
const crypto = require('crypto');
const { build } = require('./build');

const ROOT = __dirname;
const DIST = path.join(ROOT, 'dist');
const ADMIN = path.join(ROOT, 'admin');
// DATA_DIR lets the test suite run against a scratch copy so it can never
// touch the live content.json or auth.json.
const DATA = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(ROOT, 'data');
const PORT = Number(process.env.PORT || 3000);

const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.avif': 'image/avif', '.gif': 'image/gif', '.ico': 'image/x-icon',
  '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8',
  '.pdf': 'application/pdf',
};

/* ---------------- storage ---------------- */

const file = (n) => path.join(DATA, n);

async function readJson(name, fallback) {
  try { return JSON.parse(await fsp.readFile(file(name), 'utf8')); }
  catch (e) { if (e.code === 'ENOENT') return fallback; throw e; }
}

// Write to a temp file then rename: a crash mid-write can't truncate the store.
async function writeJson(name, value) {
  const tmp = file(name + '.tmp');
  await fsp.writeFile(tmp, JSON.stringify(value, null, 2));
  await fsp.rename(tmp, file(name));
}

async function append(name, record) {
  const list = await readJson(name, []);
  list.unshift(record);
  await writeJson(name, list);
  return record;
}

const ref = (prefix) => prefix + '-' + crypto.randomBytes(3).toString('hex').toUpperCase();

/* ---------------- auth ---------------- */

const SESSIONS = new Map(); // ponytail: in-memory — a restart signs the admin out.
const SESSION_MS = 12 * 60 * 60 * 1000;

// Behind a TLS-terminating proxy the cookie must be marked Secure, or it will
// also travel over any plain-HTTP request to the same host.
const isSecure = (req) =>
  process.env.FORCE_SECURE_COOKIES === '1' ||
  (req.headers['x-forwarded-proto'] || '').split(',')[0].trim() === 'https';

const cookieFor = (req, value, maxAge) =>
  `pz_session=${value}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${maxAge}` +
  (isSecure(req) ? '; Secure' : '');

// Login throttle: a shared admin password is only as good as the number of
// guesses allowed. ponytail: per-IP counter in memory, resets on success or
// after the window — swap for a shared store only if this runs on >1 node.
const ATTEMPTS = new Map();
const MAX_ATTEMPTS = 8;
const LOCKOUT_MS = 15 * 60 * 1000;

function throttle(ip) {
  const now = Date.now();
  const rec = ATTEMPTS.get(ip);
  if (!rec || now > rec.until) return { locked: false, left: MAX_ATTEMPTS };
  return { locked: rec.count >= MAX_ATTEMPTS, left: Math.max(0, MAX_ATTEMPTS - rec.count) };
}

function recordFailure(ip) {
  const now = Date.now();
  const rec = ATTEMPTS.get(ip);
  if (!rec || now > rec.until) ATTEMPTS.set(ip, { count: 1, until: now + LOCKOUT_MS });
  else { rec.count++; rec.until = now + LOCKOUT_MS; }
  if (ATTEMPTS.size > 5000) ATTEMPTS.clear(); // crude cap; this is not a session store
}

const clientIp = (req) =>
  (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket.remoteAddress || 'unknown';

const hash = (password, salt) =>
  crypto.pbkdf2Sync(password, salt, 120000, 32, 'sha256').toString('hex');

async function getAuth() {
  let cfg = await readJson('auth.json', null);
  if (!cfg) {
    const password = process.env.ADMIN_PASSWORD || crypto.randomBytes(9).toString('base64url');
    const salt = crypto.randomBytes(16).toString('hex');
    cfg = { user: 'Rana K.', role: 'Race Director', salt, hash: hash(password, salt) };
    await writeJson('auth.json', cfg);
    console.log('\n  CMS login created — password: ' + password + '\n  (set ADMIN_PASSWORD to choose your own)\n');
  }
  return cfg;
}

function sessionOf(req) {
  const raw = req.headers.cookie || '';
  const match = /(?:^|;\s*)pz_session=([^;]+)/.exec(raw);
  if (!match) return null;
  const s = SESSIONS.get(match[1]);
  if (!s) return null;
  if (Date.now() > s.expires) { SESSIONS.delete(match[1]); return null; }
  return { id: match[1], ...s };
}

/* ---------------- http helpers ---------------- */

function send(res, status, body, headers = {}) {
  res.writeHead(status, {
    'Content-Length': Buffer.byteLength(body),
    'X-Content-Type-Options': 'nosniff',
    ...headers,
  });
  res.end(body);
}

const json = (res, status, obj, headers) =>
  send(res, status, JSON.stringify(obj), { 'Content-Type': 'application/json; charset=utf-8', ...headers });

async function readBody(req, limit = 1e6) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) throw Object.assign(new Error('Payload too large'), { status: 413 });
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

async function readJsonBody(req, limit) {
  const buf = await readBody(req, limit);
  if (!buf.length) return {};
  try { return JSON.parse(buf.toString('utf8')); }
  catch { throw Object.assign(new Error('Invalid JSON'), { status: 400 }); }
}

async function serveFile(res, filePath, { cache = 'no-cache' } = {}) {
  try {
    const data = await fsp.readFile(filePath);
    return send(res, 200, data, {
      'Content-Type': MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': cache,
    });
  } catch {
    return send(res, 404, 'Not found', { 'Content-Type': 'text/plain; charset=utf-8' });
  }
}

// Resolve a URL path inside a root directory, refusing anything that escapes it.
function safeJoin(root, urlPath) {
  const decoded = decodeURIComponent(urlPath).replace(/\0/g, '');
  const full = path.resolve(root, '.' + path.posix.normalize('/' + decoded));
  return full === root || full.startsWith(root + path.sep) ? full : null;
}

/* ---------------- validation (trust boundary) ---------------- */

const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const isEmail = (v) => typeof v === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) && v.length <= 254;

/* ---------------- API ---------------- */

async function api(req, res, url) {
  const route = url.pathname;
  const method = req.method;
  const session = sessionOf(req);
  const needsAuth = () => {
    if (session) return false;
    json(res, 401, { ok: false, error: 'Not signed in' });
    return true;
  };

  /* --- public --- */

  if (route === '/api/register' && method === 'POST') {
    const b = await readJsonBody(req);
    const content = await readJson('content.json', {});
    const reg = content.registration || {};
    const level = (reg.levels || []).find((l) => l.key === b.level);
    const division = (reg.divisions || []).find((d) => d.key === b.division);

    const team = str(b.team, 80), captain = str(b.captain, 80);
    if (!team || !captain) return json(res, 400, { ok: false, error: 'Team and captain name are required' });
    if (!isEmail(b.email)) return json(res, 400, { ok: false, error: 'A valid captain email is required' });
    if (b.partnerEmail && !isEmail(b.partnerEmail)) return json(res, 400, { ok: false, error: 'Partner email is not valid' });
    if (!level || !division) return json(res, 400, { ok: false, error: 'Pick a level and a division' });

    const waitlisted = !reg.open;
    const soldOut = Number(division.sold) >= Number(division.cap);
    if (soldOut && !reg.waitlistEnabled && !waitlisted) {
      return json(res, 409, { ok: false, error: 'That division is sold out' });
    }

    // Price comes from the CMS, never from the client.
    const record = await append('registrations.json', {
      ref: ref('PZ'), created: new Date().toISOString(),
      team, captain, email: str(b.email, 254), partnerEmail: str(b.partnerEmail, 254),
      level: level.key, levelName: level.name, division: division.key, divisionName: division.name,
      price: Number(level.early), status: waitlisted || soldOut ? 'waitlist' : 'pending-payment',
    });

    if (record.status === 'pending-payment') {
      division.sold = Number(division.sold) + 1;
      level.sold = Number(level.sold) + 1;
      await writeJson('content.json', content);
      build();
    }
    // ponytail: payment is recorded as pending; wire Stripe Checkout here and
    // flip status on the webhook.
    return json(res, 200, { ok: true, ref: record.ref, status: record.status });
  }

  if (route === '/api/order' && method === 'POST') {
    const b = await readJsonBody(req);
    if (!Array.isArray(b.items) || !b.items.length) return json(res, 400, { ok: false, error: 'Cart is empty' });
    if (b.items.length > 50) return json(res, 400, { ok: false, error: 'Too many items' });

    const content = await readJson('content.json', {});
    const catalogue = content.products || [];
    const items = [];
    for (const raw of b.items) {
      const product = catalogue.find((p) => p.id === raw.id);
      if (!product) return json(res, 400, { ok: false, error: 'Unknown product in cart' });
      if (Number(product.inventory) <= 0) return json(res, 409, { ok: false, error: product.name + ' is sold out' });
      items.push({ id: product.id, name: product.name, meta: str(raw.meta, 40), price: Number(product.price) });
    }
    const total = items.reduce((a, i) => a + i.price, 0); // priced server-side

    const order = await append('orders.json', {
      ref: ref('ORD'), created: new Date().toISOString(),
      items, total, status: 'pending-payment', email: isEmail(b.email) ? b.email : '',
    });
    // ponytail: inventory decrements on payment confirmation, not here.
    return json(res, 200, { ok: true, ref: order.ref, total });
  }

  if (route === '/api/message' && method === 'POST') {
    const b = await readJsonBody(req);
    const name = str(b.name, 80), message = str(b.message, 4000);
    if (!name || !message) return json(res, 400, { ok: false, error: 'Name and message are required' });
    if (!isEmail(b.email)) return json(res, 400, { ok: false, error: 'A valid email is required' });
    await append('messages.json', {
      ref: ref('MSG'), created: new Date().toISOString(),
      name, email: b.email, topic: str(b.topic, 60), message, read: false,
    });
    return json(res, 200, { ok: true });
  }

  if (route === '/api/subscribe' && method === 'POST') {
    const b = await readJsonBody(req);
    if (!isEmail(b.email)) return json(res, 400, { ok: false, error: 'A valid email is required' });
    const list = await readJson('subscribers.json', []);
    if (!list.some((s) => s.email === b.email)) {
      list.unshift({ email: b.email, created: new Date().toISOString() });
      await writeJson('subscribers.json', list);
    }
    return json(res, 200, { ok: true });
  }

  /* --- auth --- */

  if (route === '/api/login' && method === 'POST') {
    const ip = clientIp(req);
    if (throttle(ip).locked) {
      return json(res, 429, { ok: false, error: 'Too many attempts. Try again in 15 minutes.' });
    }

    const b = await readJsonBody(req);
    const cfg = await getAuth();
    const given = Buffer.from(hash(String(b.password || ''), cfg.salt), 'hex');
    const known = Buffer.from(cfg.hash, 'hex');
    const ok = given.length === known.length && crypto.timingSafeEqual(given, known);

    if (!ok) {
      recordFailure(ip);
      const left = throttle(ip).left;
      return json(res, 401, {
        ok: false,
        error: left > 0 && left <= 3 ? `Wrong password — ${left} attempt(s) left` : 'Wrong password',
      });
    }

    ATTEMPTS.delete(ip);
    const id = crypto.randomBytes(24).toString('base64url');
    SESSIONS.set(id, { user: cfg.user, role: cfg.role, expires: Date.now() + SESSION_MS });
    return json(res, 200, { ok: true, user: cfg.user, role: cfg.role }, {
      'Set-Cookie': cookieFor(req, id, SESSION_MS / 1000),
    });
  }

  if (route === '/api/logout' && method === 'POST') {
    if (session) SESSIONS.delete(session.id);
    return json(res, 200, { ok: true }, { 'Set-Cookie': cookieFor(req, '', 0) });
  }

  if (route === '/api/me') {
    return session
      ? json(res, 200, { ok: true, user: session.user, role: session.role })
      : json(res, 401, { ok: false });
  }

  if (route === '/api/password' && method === 'POST') {
    if (needsAuth()) return;
    const b = await readJsonBody(req);
    const next = String(b.password || '');
    if (next.length < 10) return json(res, 400, { ok: false, error: 'Use at least 10 characters' });
    const cfg = await getAuth();
    cfg.salt = crypto.randomBytes(16).toString('hex');
    cfg.hash = hash(next, cfg.salt);
    await writeJson('auth.json', cfg);
    return json(res, 200, { ok: true });
  }

  /* --- CMS (authenticated) --- */

  if (route === '/api/content') {
    if (method === 'GET') {
      if (needsAuth()) return;
      return json(res, 200, { ok: true, content: await readJson('content.json', {}) });
    }
    if (method === 'PUT') {
      if (needsAuth()) return;
      const body = await readJsonBody(req, 5e6);
      if (!body || typeof body !== 'object' || Array.isArray(body) || !body.event) {
        return json(res, 400, { ok: false, error: 'Content must be an object with an "event" key' });
      }
      await writeJson('content.json', body);
      const pages = build();
      return json(res, 200, { ok: true, pages });
    }
  }

  if (route === '/api/collections' && method === 'GET') {
    if (needsAuth()) return;
    return json(res, 200, {
      ok: true,
      registrations: await readJson('registrations.json', []),
      orders: await readJson('orders.json', []),
      messages: await readJson('messages.json', []),
      subscribers: await readJson('subscribers.json', []),
    });
  }

  // Mark an order / registration as paid, or a message as read.
  if (route === '/api/record' && method === 'POST') {
    if (needsAuth()) return;
    const b = await readJsonBody(req);
    const stores = { orders: 'orders.json', registrations: 'registrations.json', messages: 'messages.json' };
    const name = stores[b.store];
    if (!name) return json(res, 400, { ok: false, error: 'Unknown store' });
    const list = await readJson(name, []);
    const row = list.find((r) => r.ref === b.ref);
    if (!row) return json(res, 404, { ok: false, error: 'Not found' });
    if (typeof b.status === 'string') row.status = str(b.status, 30);
    if (typeof b.read === 'boolean') row.read = b.read;
    await writeJson(name, list);
    return json(res, 200, { ok: true });
  }

  if (route === '/api/media') {
    if (needsAuth()) return;
    const dir = path.join(DATA, 'uploads');
    if (method === 'GET') {
      await fsp.mkdir(dir, { recursive: true });
      const names = await fsp.readdir(dir);
      const files = await Promise.all(names.map(async (n) => {
        const s = await fsp.stat(path.join(dir, n));
        return { name: n, size: s.size, url: '/uploads/' + n };
      }));
      return json(res, 200, { ok: true, files });
    }
    if (method === 'PUT') {
      const raw = url.searchParams.get('name') || '';
      const name = path.basename(raw).replace(/[^\w.\- ]+/g, '_').slice(0, 100);
      if (!name || !MIME[path.extname(name).toLowerCase()]) {
        return json(res, 400, { ok: false, error: 'Unsupported file type' });
      }
      const data = await readBody(req, 2.5e7);
      await fsp.mkdir(dir, { recursive: true });
      await fsp.writeFile(path.join(dir, name), data);
      build();
      return json(res, 200, { ok: true, url: '/uploads/' + name });
    }
    if (method === 'DELETE') {
      const name = path.basename(url.searchParams.get('name') || '');
      const target = safeJoin(dir, name);
      if (!target) return json(res, 400, { ok: false, error: 'Bad name' });
      await fsp.rm(target, { force: true });
      build();
      return json(res, 200, { ok: true });
    }
  }

  if (route === '/api/publish' && method === 'POST') {
    if (needsAuth()) return;
    return json(res, 200, { ok: true, pages: build() });
  }

  return json(res, 404, { ok: false, error: 'No such endpoint' });
}

/* ---------------- server ---------------- */

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://' + (req.headers.host || 'localhost'));

  try {
    if (url.pathname.startsWith('/api/')) return await api(req, res, url);

    // CMS shell. The login gate lives in the page; every data route checks the session.
    if (url.pathname === '/admin' || url.pathname === '/admin/') {
      return serveFile(res, path.join(ADMIN, 'index.html'), { cache: 'no-store' });
    }
    if (url.pathname.startsWith('/admin/')) {
      const target = safeJoin(ADMIN, url.pathname.slice('/admin'.length));
      if (!target) return send(res, 400, 'Bad request', { 'Content-Type': 'text/plain' });
      return serveFile(res, target, { cache: 'no-store' });
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') {
      return send(res, 405, 'Method not allowed', { 'Content-Type': 'text/plain' });
    }

    const target = safeJoin(DIST, url.pathname);
    if (!target) return send(res, 400, 'Bad request', { 'Content-Type': 'text/plain' });

    const asFile = fs.existsSync(target) && fs.statSync(target).isFile();
    const filePath = asFile ? target : path.join(target, 'index.html');
    const immutable = /\.(png|jpe?g|webp|avif|gif|svg|woff2|mp4|ico)$/i.test(filePath);
    return serveFile(res, filePath, { cache: immutable ? 'public, max-age=604800' : 'no-cache' });
  } catch (err) {
    const status = err.status || 500;
    if (status === 500) console.error(err);
    return json(res, status, { ok: false, error: status === 500 ? 'Server error' : err.message });
  }
});

if (require.main === module) {
  fs.mkdirSync(DATA, { recursive: true });
  if (!fs.existsSync(path.join(DIST, 'index.html'))) build();
  getAuth().then(() => {
    server.listen(PORT, () => {
      console.log(`POINTZERO  →  http://localhost:${PORT}`);
      console.log(`CMS        →  http://localhost:${PORT}/admin/`);
    });
  });
}

module.exports = server;
