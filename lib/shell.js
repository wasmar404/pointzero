'use strict';

// Shared chrome: <head>, Nav, Footer. Pages are plain functions of content.
// ponytail: template literals are the template engine — no dependency needed.

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
));

// An image slot. Pass a caption string and you get the striped placeholder with
// its monospace caption (describing the shot still to be commissioned); pass
// { src, alt } and you get the real photograph in the same box. The CMS writes
// either shape, so swapping a placeholder for a real photo is a content edit.
const ph = (value, { style = '', fine = false, cls = '', capStyle = '', eager = false } = {}) => {
  const box = `class="ph${fine ? ' ph-fine' : ''}${cls ? ' ' + cls : ''}" style="display:flex;align-items:flex-end;overflow:hidden;${style}"`;

  if (value && typeof value === 'object' && value.src) {
    // padding:0 wins over the slot's caption inset so the photo fills the box.
    return `
  <div class="ph${cls ? ' ' + cls : ''}" style="display:flex;overflow:hidden;${style};padding:0">
    <img src="${esc(value.src)}" alt="${esc(value.alt || '')}"
      ${eager ? '' : 'loading="lazy" '}decoding="async"
      style="width:100%;height:100%;object-fit:cover;object-position:${esc(value.position || 'center')}">
  </div>`;
  }

  return `
  <div ${box}>
    <span class="ph-cap" style="${capStyle}">${esc(value)}</span>
  </div>`;
};

const ROUTES = {
  home: '/', about: '/about', raceInfo: '/race-information', categories: '/categories',
  course: '/course', schedule: '/schedule', rules: '/rules', training: '/training',
  village: '/village', news: '/news', gallery: '/gallery', sponsors: '/sponsors',
  faq: '/faq', contact: '/contact', register: '/register', shop: '/shop', admin: '/admin/',
};

const NAV = [
  { label: 'Home', key: 'home', href: ROUTES.home },
  { label: 'The Race', key: 'race', children: [
    { label: 'About', href: ROUTES.about },
    { label: 'Race Information', href: ROUTES.raceInfo },
    { label: 'Categories', href: ROUTES.categories },
    { label: 'Course', href: ROUTES.course },
    { label: 'Schedule', href: ROUTES.schedule },
    { label: 'Rules & Regulations', href: ROUTES.rules },
  ] },
  { label: 'Experience', key: 'exp', children: [
    { label: 'Training & Community', href: ROUTES.training },
    { label: 'Event Village', href: ROUTES.village },
    { label: 'News', href: ROUTES.news },
    { label: 'Gallery', href: ROUTES.gallery },
  ] },
  { label: 'Partners', key: 'partners', href: ROUTES.sponsors },
  { label: 'FAQ', key: 'faq', href: ROUTES.faq },
  { label: 'Contact', key: 'contact', href: ROUTES.contact },
];

const logo = (size = 38, fontSize = 17, nameSize = 19, byline = true) => `
  <span style="width:${size}px;height:${size}px;flex-shrink:0;border-radius:50%;background:#EDEFEE;color:#0A0B0B;display:flex;align-items:center;justify-content:center;font-family:'Anton',sans-serif;font-size:${fontSize}px;letter-spacing:-1px;font-style:italic">.0</span>
  <span style="font-family:'Anton',sans-serif;font-size:${nameSize}px;letter-spacing:2px;color:#EDEFEE">POINTZERO</span>
  ${byline ? `<span style="font-size:9px;letter-spacing:1.5px;color:#7A807E;text-transform:uppercase;border-left:1px solid rgba(255,255,255,0.15);padding-left:12px;line-height:1.4">by Beirut<br>Marathon</span>` : ''}`;

const nav = (active = '') => {
  const linkStyle = (key) => `display:block;padding:10px 12px;font-size:13px;font-weight:700;letter-spacing:1px;text-transform:uppercase;cursor:pointer;background:none;border:none;font-family:'Archivo',sans-serif;text-align:left;color:${key === active ? '#2BD9CB' : '#C9CECC'}`;
  const items = NAV.map((g) => g.children ? `
    <div style="position:relative">
      <button class="nav-item" type="button" aria-expanded="false" aria-haspopup="true" style="${linkStyle(g.key)}">${esc(g.label)} ▾</button>
      <div class="nav-drop">${g.children.map((c) => `<a href="${c.href}">${esc(c.label)}</a>`).join('')}</div>
    </div>` : `
    <a href="${g.href}" style="${linkStyle(g.key)}">${esc(g.label)}</a>`).join('');

  return `
<header style="position:sticky;top:0;z-index:900;background:rgba(10,11,11,0.92);backdrop-filter:blur(14px);border-bottom:1px solid rgba(255,255,255,0.08)">
  <div class="wrap" style="position:relative;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px 24px;padding-top:8px;padding-bottom:8px;min-height:72px">
    <a href="/" style="display:flex;align-items:center;gap:12px;color:#fff" aria-label="POINTZERO home">${logo()}</a>
    <nav class="nav-links" id="nav-links" aria-label="Main">${items}</nav>
    <div style="display:flex;align-items:center;gap:12px">
      <a href="${ROUTES.shop}" class="nav-hide-sm" style="font-size:13px;font-weight:700;letter-spacing:1px;text-transform:uppercase;padding:10px 14px">Shop</a>
      <a href="${ROUTES.register}" class="cta cta-sm" style="font-size:13px;padding:12px 22px;letter-spacing:1px">Register</a>
      <button class="nav-toggle" type="button" id="nav-toggle" aria-expanded="false" aria-controls="nav-links" aria-label="Menu">☰</button>
    </div>
  </div>
</header>`;
};

const footer = (c) => `
<footer style="background:#060707;border-top:1px solid rgba(255,255,255,0.08);color:#9BA19E">
  <div class="wrap" style="padding-top:72px">
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:48px;padding-bottom:64px">
      <div style="display:flex;flex-direction:column;gap:20px">
        <div style="display:flex;align-items:center;gap:12px">${logo(44, 19, 22, false)}</div>
        <p style="margin:0;font-size:14px;line-height:1.7;max-width:300px">${esc(c.event.intro)}</p>
        <div style="display:flex;gap:10px">
          ${c.event.socials.map((s) => `<a href="#" aria-label="${esc(s)}" style="width:38px;height:38px;border:1px solid rgba(255,255,255,0.15);display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;letter-spacing:0.5px;color:#C9CECC" class="hov-teal">${esc(s)}</a>`).join('')}
        </div>
      </div>
      ${[
    ['The Race', [['About', ROUTES.about], ['Race Information', ROUTES.raceInfo], ['Categories', ROUTES.categories], ['Course', ROUTES.course], ['Schedule', ROUTES.schedule], ['Rules &amp; Regulations', ROUTES.rules]]],
    ['Experience', [['Training &amp; Community', ROUTES.training], ['Event Village', ROUTES.village], ['News', ROUTES.news], ['Gallery', ROUTES.gallery], ['Sponsors &amp; Partners', ROUTES.sponsors]]],
    ['Take Part', [['Register', ROUTES.register], ['Official Merchandise', ROUTES.shop], ['FAQ', ROUTES.faq], ['Contact', ROUTES.contact], ['Organizer Login', ROUTES.admin]]],
  ].map(([title, links]) => `
      <div style="display:flex;flex-direction:column;gap:12px">
        <span style="font-size:12px;font-weight:800;letter-spacing:2px;text-transform:uppercase;color:#EDEFEE;margin-bottom:6px">${title}</span>
        ${links.map(([l, h]) => `<a href="${h}" style="font-size:14px;color:#9BA19E">${l}</a>`).join('')}
      </div>`).join('')}
      <div style="display:flex;flex-direction:column;gap:16px;min-width:0">
        <span style="font-size:12px;font-weight:800;letter-spacing:2px;text-transform:uppercase;color:#EDEFEE">Stay in the Race</span>
        <p style="margin:0;font-size:14px;line-height:1.6">Training tips, race announcements and early-bird registration windows.</p>
        <form style="display:flex;gap:0" data-newsletter>
          <label for="nl-email" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">Email address</label>
          <input id="nl-email" name="email" type="email" required placeholder="Email address" class="field" style="flex:1;border-right:none;padding:12px 14px">
          <button type="submit" class="cta" style="clip-path:none;font-size:12px;letter-spacing:1px;padding:0 18px">Join</button>
        </form>
      </div>
    </div>
  </div>
  <div style="border-top:1px solid rgba(255,255,255,0.07)">
    <div class="wrap" style="padding-top:20px;padding-bottom:20px;display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap">
      <span style="font-size:12px;letter-spacing:0.5px">${esc(c.event.copyright)}</span>
      <div style="display:flex;gap:24px">
        <a href="${ROUTES.rules}" style="font-size:12px;color:#9BA19E">Terms</a>
        <a href="/privacy" style="font-size:12px;color:#9BA19E">Privacy</a>
        <a href="${ROUTES.contact}" style="font-size:12px;color:#9BA19E">Press</a>
      </div>
    </div>
  </div>
</footer>`;

// Page hero shared by every content page: 120px top, radial green glow,
// breadcrumb eyebrow, giant Anton h1 with one teal word.
const pageHero = ({ eyebrow, title, teal, lead, glowX = '50%', pad = '120px 0 80px', extra = '' }) => `
<section style="position:relative;padding:${pad};overflow:hidden">
  <div style="position:absolute;inset:0;background:radial-gradient(ellipse at ${glowX} 0%,rgba(0,103,100,0.25),transparent 60%)"></div>
  <div class="wrap" style="position:relative">
    <span style="font-size:13px;font-weight:800;letter-spacing:3px;text-transform:uppercase;color:#2BD9CB">${eyebrow}</span>
    <h1 style="margin:16px 0 0;font-family:'Anton',sans-serif;font-size:clamp(52px,7vw,110px);line-height:0.95;text-transform:uppercase;max-width:1000px">${title}${teal ? `<span style="color:#2BD9CB">${esc(teal)}</span>` : ''}</h1>
    ${lead ? `<p style="margin:24px 0 0;font-size:17px;line-height:1.7;color:#C9CECC;max-width:640px;text-wrap:pretty">${esc(lead)}</p>` : ''}
    ${extra}
  </div>
</section>`;

// Much of the event is still to be announced. These render that state as a
// deliberate part of the design rather than as missing content.
const soonChip = (label = 'Announced soon') => `
  <span style="display:inline-flex;align-items:center;gap:8px;font-size:11px;font-weight:800;letter-spacing:2px;text-transform:uppercase;color:#2BD9CB;border:1px solid rgba(43,217,203,0.4);padding:7px 14px;white-space:nowrap">
    <span style="width:6px;height:6px;background:#2BD9CB;animation:pulse 1.6s infinite"></span>${esc(label)}</span>`;

const soonCard = ({ title, body, chip = 'Announced soon' }) => `
  <div style="border:1px solid rgba(255,255,255,0.1);padding:32px;display:flex;flex-direction:column;gap:14px;align-items:flex-start">
    ${soonChip(chip)}
    <div style="font-family:'Anton',sans-serif;font-size:22px;text-transform:uppercase;line-height:1.15">${esc(title)}</div>
    <p style="margin:0;font-size:14px;line-height:1.7;color:#9BA19E">${esc(body)}</p>
  </div>`;

const soonPanel = ({ title, body, cta = '' }) => `
  <div style="border:1px solid rgba(43,217,203,0.35);background:linear-gradient(180deg,rgba(0,103,100,0.12),transparent);padding:48px 40px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:18px">
    ${soonChip()}
    <div style="font-family:'Anton',sans-serif;font-size:clamp(28px,3vw,44px);text-transform:uppercase;line-height:1.05">${esc(title)}</div>
    <p style="margin:0;font-size:15px;line-height:1.75;color:#C9CECC;max-width:620px">${esc(body)}</p>
    ${cta}
  </div>`;

const page = ({ title, description = '', active = '', body, content, script = '', bodyStyle = '' }) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:type" content="website">
<meta name="theme-color" content="#0A0B0B">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Anton&family=Archivo:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/site.css">
<link rel="icon" href="/favicon.png" type="image/png">
<link rel="apple-touch-icon" href="/uploads/mark-180.png">
</head>
<body${bodyStyle ? ` style="${bodyStyle}"` : ''}>
${nav(active)}
<main>
${body}
</main>
${footer(content)}
<script src="/site.js" defer></script>
${script}
</body>
</html>`;

module.exports = { esc, ph, page, nav, footer, pageHero, logo, soonChip, soonCard, soonPanel, ROUTES, NAV };
