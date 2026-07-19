'use strict';

// One runnable check: boots the real server, walks every public route, and
// drives the CMS flow (login → edit → republish) plus the public APIs.
//   node test.js
//
// Fixtures are seeded through the CMS API rather than assumed from
// content.json, so editing real event content never breaks the suite.

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');

// The suite runs against a throwaway copy of data/ — it can never touch the
// live content.json or the CMS password.
const DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'pointzero-test-'));
fs.copyFileSync(path.join(__dirname, 'data', 'content.json'), path.join(DATA, 'content.json'));
// Uploads live in data/ too, and the build copies them into dist/.
fs.cpSync(path.join(__dirname, 'data', 'uploads'), path.join(DATA, 'uploads'), { recursive: true });

process.env.DATA_DIR = DATA;
process.env.ADMIN_PASSWORD = 'test-password-123';
process.env.PORT = '0';

const CONTENT = path.join(DATA, 'content.json');

const { build, PAGES } = require('./build');
const server = require('./server');

let base = '';
let cookie = '';

const req = async (method, url, body, headers = {}) => {
  const res = await fetch(base + url, {
    method,
    headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(cookie ? { cookie } : {}), ...headers },
    body: body ? JSON.stringify(body) : undefined,
    redirect: 'manual',
  });
  const setCookie = res.headers.get('set-cookie');
  if (setCookie) cookie = setCookie.split(';')[0];
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* html */ }
  return { status: res.status, text, json };
};

const readContent = () => JSON.parse(fs.readFileSync(CONTENT, 'utf8'));
const putContent = (c) => req('PUT', '/api/content', c);

const checks = [];
const check = (name, fn) => checks.push([name, fn]);

/* ---------------- the public site ---------------- */

check('build emits every route', () => {
  const n = build();
  assert.strictEqual(n, Object.keys(PAGES).length);
  assert.ok(fs.existsSync(path.join(__dirname, 'dist', 'index.html')));
});

check('every public page serves 200 with its chrome', async () => {
  for (const route of Object.keys(PAGES)) {
    const r = await req('GET', route);
    assert.strictEqual(r.status, 200, `${route} -> ${r.status}`);
    assert.ok(r.text.includes('POINTZERO'), `${route} missing brand`);
    assert.ok(r.text.includes('</footer>'), `${route} missing footer`);
    assert.ok(!r.text.includes('undefined'), `${route} rendered "undefined"`);
    assert.ok(!r.text.includes('[object Object]'), `${route} rendered an object as text`);
    assert.ok(!/\{\{|sc-for|dc-import/.test(r.text), `${route} leaked a template directive`);
  }
});

check('assets serve', async () => {
  for (const asset of ['/site.css', '/site.js', '/sitemap.xml', '/robots.txt', '/favicon.png']) {
    assert.strictEqual((await req('GET', asset)).status, 200, asset);
  }
});

check('every referenced photo exists and carries alt text', async () => {
  const seen = new Set();
  for (const route of Object.keys(PAGES)) {
    const html = (await req('GET', route)).text;
    for (const tag of html.match(/<img[^>]*>/g) || []) {
      const src = /src="([^"]+)"/.exec(tag);
      assert.ok(src, `${route}: <img> without src`);
      assert.ok(/alt="[^"]+"/.test(tag), `${route}: ${src[1]} has no alt text`);
      seen.add(src[1]);
    }
  }
  assert.ok(seen.size >= 20, `expected the photo set to be wired up, saw ${seen.size}`);
  for (const src of seen) {
    assert.strictEqual((await req('GET', src)).status, 200, `${src} missing`);
  }
});

check('the event facts on the page match content.json', async () => {
  const c = readContent();
  const home = (await req('GET', '/')).text;
  assert.ok(home.includes(c.event.raceStart), 'countdown target missing');
  assert.ok(home.includes(c.event.eyebrow.split(' · ')[1]), 'race date missing from hero');
  assert.ok(home.includes(c.event.venue), 'venue missing from home');
  const about = (await req('GET', '/about')).text;
  assert.ok(about.includes(c.event.venue), 'venue missing from about');
});

check('every multi-column grid can collapse on mobile', async () => {
  // Inline styles outrank the stylesheet, so a hard-coded multi-column grid
  // will never respond to a media query unless the element also carries a
  // class the responsive rules target.
  const RESPONSIVE = ['split', 'split-r', 'stack-sm', 'zone', 'fmt-row', 'time-row',
    'gallery-grid', 'detail-modal', 'countdown', 'g2', 'g3', 'g4', 'g6'];
  const offenders = [];

  for (const route of Object.keys(PAGES)) {
    const html = (await req('GET', route)).text;
    for (const tag of html.match(/<[a-z]+[^>]*grid-template-columns:[^>]*>/g) || []) {
      const cols = /grid-template-columns:\s*([^;"]+)/.exec(tag)[1].trim();
      // auto-fit/minmax reflows on its own; a single column is already stacked.
      if (cols.includes('auto-fit') || cols.includes('auto-fill') || cols === '1fr') continue;
      const cls = (/class="([^"]*)"/.exec(tag) || [, ''])[1].split(/\s+/);
      if (!cls.some((c) => RESPONSIVE.includes(c))) {
        offenders.push(`${route}: "${cols}" on class="${cls.join(' ')}"`);
      }
    }
  }
  assert.strictEqual(offenders.length, 0,
    'grids that cannot collapse on mobile:\n       ' + offenders.join('\n       '));
});

check('nothing forces the page wider than a 320px phone', async () => {
  // body has overflow-x:hidden, which hides horizontal overflow rather than
  // fixing it — content past the edge is simply lost. Catch the cause instead.
  const offenders = [];
  for (const route of Object.keys(PAGES)) {
    const html = (await req('GET', route)).text;
    // `max-width` caps and is safe; only `width` and `min-width` force size.
    for (const m of html.matchAll(/(?:^|[;"\s])(min-width|width):\s*(\d+)px/g)) {
      const px = Number(m[2]);
      // Drawers and marquee cells are inside their own clipping context.
      if (px > 288 && !/cart-drawer|marquee/.test(html.slice(Math.max(0, m.index - 200), m.index))) {
        offenders.push(`${route}: ${m[0]}`);
      }
    }
  }
  assert.strictEqual(offenders.length, 0,
    'fixed widths wider than a small phone:\n       ' + [...new Set(offenders)].join('\n       '));
});

check('mobile gets a portrait hero and the viewport is set', async () => {
  const home = (await req('GET', '/')).text;
  assert.ok(/<meta name="viewport"[^>]*width=device-width/.test(home), 'viewport meta missing');
  assert.ok(home.includes('<picture>'), 'hero is not art-directed');
  const src = /<source media="\(max-width:700px\)" srcset="([^"]+)"/.exec(home);
  assert.ok(src, 'no mobile hero source');
  assert.strictEqual((await req('GET', src[1])).status, 200, 'mobile hero image missing');
});

check('path traversal is refused', async () => {
  const r = await req('GET', '/../server.js');
  assert.ok(r.status === 400 || r.status === 404, `got ${r.status}`);
  assert.ok(!r.text.includes('ADMIN_PASSWORD'));
});

/* ---------------- pre-launch states ---------------- */

check('with registration closed the page shows the notify flow', async () => {
  const c = readContent();
  assert.strictEqual(c.registration.open, false, 'fixture expects registration closed');

  const reg = (await req('GET', '/register')).text;
  assert.ok(reg.includes(c.registration.comingSoonTitle), 'coming-soon title missing');
  assert.ok(reg.includes('data-notify'), 'notify form missing');
  assert.ok(!reg.includes('id="register-form"'), 'entry flow should be hidden while closed');
});

check('an entry attempt while closed is recorded as a waitlist entry', async () => {
  const r = await req('POST', '/api/register', {
    team: 'Early Birds', captain: 'A Captain', email: 'a@example.com',
    level: 'open', division: 'men',
  });
  assert.strictEqual(r.status, 200, r.text);
  assert.strictEqual(r.json.status, 'waitlist');
});

check('with no products the store shows the coming-soon panel', async () => {
  const shop = (await req('GET', '/shop')).text;
  assert.ok(shop.includes(readContent().merch.emptyTitle), 'empty-state title missing');
  assert.ok(!shop.includes('data-product='), 'no product cards should render');
});

check('registration validates its input', async () => {
  const bad = [
    [{}, 'missing everything'],
    [{ team: 'T', captain: 'C', email: 'nope', level: 'open', division: 'men' }, 'bad email'],
    [{ team: 'T', captain: 'C', email: 'a@b.co', level: 'ghost', division: 'men' }, 'unknown level'],
  ];
  for (const [body, why] of bad) {
    assert.strictEqual((await req('POST', '/api/register', body)).status, 400, why);
  }
});

check('contact + newsletter validate and store', async () => {
  assert.strictEqual((await req('POST', '/api/message', { name: 'A', email: 'x', message: 'hi' })).status, 400);
  assert.strictEqual((await req('POST', '/api/message', { name: 'A', email: 'a@b.co', message: 'hi' })).status, 200);
  assert.strictEqual((await req('POST', '/api/subscribe', { email: 'bad' })).status, 400);
  assert.strictEqual((await req('POST', '/api/subscribe', { email: 'a@b.co' })).status, 200);
});

/* ---------------- auth ---------------- */

check('the CMS can actually hide its login overlay', async () => {
  // admin.js toggles the `hidden` attribute, which only works through the UA
  // stylesheet's display:none — any author `display:` rule outranks it. This
  // caught a real bug where logging in left the overlay covering the page.
  const css = (await req('GET', '/admin/admin.css')).text;
  const setsDisplay = /#login\s*\{[^}]*display\s*:/.test(css) || /\.layout\s*\{[^}]*display\s*:/.test(css);
  const beatsIt = /\[hidden\]\s*\{[^}]*display\s*:\s*none\s*!important/.test(css);
  assert.ok(!setsDisplay || beatsIt,
    'admin.css sets display on #login/.layout without a [hidden]{display:none!important} rule to override it');

  const js = (await req('GET', '/admin/admin.js')).text;
  assert.ok(js.includes('hidden = true'), 'login overlay is never hidden');
});

check('CMS data requires a session', async () => {
  assert.strictEqual((await req('GET', '/api/content')).status, 401);
  assert.strictEqual((await req('PUT', '/api/content', { event: {} })).status, 401);
  assert.strictEqual((await req('GET', '/api/collections')).status, 401);
});

check('wrong password is refused, right one signs in', async () => {
  assert.strictEqual((await req('POST', '/api/login', { password: 'wrong' })).status, 401);
  const r = await req('POST', '/api/login', { password: 'test-password-123' });
  assert.strictEqual(r.status, 200);
  assert.ok(cookie.startsWith('pz_session='));
});

check('repeated wrong passwords lock the login out', async () => {
  // Distinct IP so this cannot lock out the rest of the suite.
  const attacker = { 'x-forwarded-for': '203.0.113.9' };
  let sawLock = false;
  for (let i = 0; i < 12; i++) {
    const r = await req('POST', '/api/login', { password: 'guess-' + i }, attacker);
    if (r.status === 429) { sawLock = true; break; }
    assert.strictEqual(r.status, 401, `attempt ${i} should be rejected`);
  }
  assert.ok(sawLock, 'brute-force attempts were never throttled');

  // Even the correct password is refused while locked out.
  const locked = await req('POST', '/api/login', { password: 'test-password-123' }, attacker);
  assert.strictEqual(locked.status, 429);
});

check('the session cookie is marked Secure behind TLS', async () => {
  const res = await fetch(base + '/api/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-forwarded-proto': 'https', 'x-forwarded-for': '198.51.100.4' },
    body: JSON.stringify({ password: 'test-password-123' }),
  });
  const setCookie = res.headers.get('set-cookie') || '';
  assert.ok(/Secure/.test(setCookie), `cookie not marked Secure over https: ${setCookie}`);
  assert.ok(/HttpOnly/.test(setCookie), 'cookie not HttpOnly');
  assert.ok(/SameSite=Strict/.test(setCookie), 'cookie not SameSite=Strict');
});

/* ---------------- go-live: the CMS opens the event ---------------- */

check('opening registration in the CMS switches the public page to the entry flow', async () => {
  const c = (await req('GET', '/api/content')).json.content;
  c.registration.open = true;
  c.registration.levels[0].early = 120;
  c.registration.levels[0].standard = 150;
  c.registration.levels[1].early = 160;
  c.registration.levels[1].standard = 200;
  c.registration.divisions.forEach((d) => { d.cap = 200; d.sold = 0; });

  const put = await putContent(c);
  assert.strictEqual(put.status, 200, put.text);
  assert.strictEqual(put.json.pages, Object.keys(PAGES).length);

  const reg = (await req('GET', '/register')).text;
  assert.ok(reg.includes('id="register-form"'), 'entry flow missing after opening');
  assert.ok(reg.includes('Registration Open'), 'open status chip missing');
  assert.ok(reg.includes('$120'), 'price missing');
});

check('registration records a team and increments the division', async () => {
  const soldBefore = readContent().registration.divisions.find((d) => d.key === 'mixed').sold;

  const r = await req('POST', '/api/register', {
    team: 'Cedar Engines', captain: 'Rana K.', email: 'rana@example.com',
    level: 'elite', division: 'mixed', price: 1,
  });
  assert.strictEqual(r.status, 200, r.text);
  assert.match(r.json.ref, /^PZ-[0-9A-F]{6}$/);
  assert.strictEqual(r.json.status, 'pending-payment');

  const after = readContent();
  assert.strictEqual(after.registration.divisions.find((d) => d.key === 'mixed').sold, soldBefore + 1);

  const rows = JSON.parse(fs.readFileSync(path.join(DATA, 'registrations.json'), 'utf8'));
  // Price comes from the CMS, never the client's claim of 1.
  assert.strictEqual(rows[0].price, 160);
});

check('adding a product in the CMS puts it in the store', async () => {
  const c = (await req('GET', '/api/content')).json.content;
  c.merch.categories = ['All', 'Tees'];
  c.products = [
    {
      id: 1, name: 'Event Tee', cat: 'Tees', price: 25, badge: 'New', featured: true,
      hidden: false, inventory: 10, img: '[ product — tee ]', desc: 'Test tee.', colors: ['#0A0B0B'],
    },
    {
      id: 2, name: 'Sold Out Cap', cat: 'Tees', price: 20, badge: '', featured: false,
      hidden: false, inventory: 0, img: '[ product — cap ]', desc: 'None left.', colors: ['#0A0B0B'],
    },
  ];
  assert.strictEqual((await putContent(c)).status, 200);

  const shop = (await req('GET', '/shop')).text;
  assert.ok(shop.includes('Event Tee'), 'product missing from store');
  assert.ok(shop.includes('>Sold Out<'), 'sold-out chip missing');
});

check('orders price server-side and reject unknown products', async () => {
  assert.strictEqual((await req('POST', '/api/order', { items: [{ id: 999 }] })).status, 400);
  assert.strictEqual((await req('POST', '/api/order', { items: [] })).status, 400);

  const r = await req('POST', '/api/order', { items: [{ id: 1, meta: 'Size M', price: 0 }] });
  assert.strictEqual(r.status, 200, r.text);
  assert.strictEqual(r.json.total, 25, 'total must come from the CMS, not the client');

  const soldOut = await req('POST', '/api/order', { items: [{ id: 2 }] });
  assert.strictEqual(soldOut.status, 409, 'sold-out product should be refused');
});

check('CMS reads content and the record stores', async () => {
  const c = await req('GET', '/api/content');
  assert.strictEqual(c.status, 200);
  assert.strictEqual(c.json.content.event.name, 'POINTZERO');

  const cols = await req('GET', '/api/collections');
  assert.strictEqual(cols.status, 200);
  assert.ok(cols.json.registrations.length >= 2, 'registrations not recorded');
  assert.ok(cols.json.orders.length >= 1, 'orders not recorded');
  assert.ok(cols.json.messages.length >= 1, 'messages not recorded');
  assert.ok(cols.json.subscribers.length >= 1, 'subscribers not recorded');
});

check('a content edit republishes the public site', async () => {
  const c = (await req('GET', '/api/content')).json.content;
  c.home.h1teal = 'Right Here.';
  c.registration.announcement.text = 'Final call — entries close Friday';
  assert.strictEqual((await putContent(c)).status, 200);

  assert.ok((await req('GET', '/')).text.includes('Right Here.'), 'edit did not reach the home page');
  assert.ok((await req('GET', '/register')).text.includes('Final call — entries close Friday'), 'announcement did not reach /register');
});

check('malformed content is rejected, not written', async () => {
  assert.strictEqual((await req('PUT', '/api/content', { nope: true })).status, 400);
  assert.ok(readContent().event, 'content.json was clobbered by an invalid save');
});

check('logout ends the session', async () => {
  assert.strictEqual((await req('POST', '/api/logout')).status, 200);
  cookie = '';
  assert.strictEqual((await req('GET', '/api/content')).status, 401);
});

(async () => {
  await new Promise((r) => server.listen(0, r));
  base = 'http://127.0.0.1:' + server.address().port;

  let failed = 0;
  for (const [name, fn] of checks) {
    try {
      await fn();
      console.log('  ok   ' + name);
    } catch (err) {
      failed++;
      console.log('  FAIL ' + name + '\n       ' + err.message.split('\n')[0]);
    }
  }

  server.close();
  fs.rmSync(DATA, { recursive: true, force: true });
  // dist/ was rebuilt from the scratch copy — put it back on the real content.
  delete process.env.DATA_DIR;
  delete require.cache[require.resolve('./build')];
  require('./build').build();

  console.log(failed ? `\n${failed} check(s) failed` : `\nall ${checks.length} checks passed`);
  process.exit(failed ? 1 : 0);
})();
