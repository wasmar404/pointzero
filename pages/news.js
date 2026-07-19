'use strict';
const { esc, ph, page, pageHero, soonPanel, ROUTES } = require('../lib/shell');

module.exports = (c) => {
  const n = c.news;
  const f = n.featured;
  const posts = n.posts || [];

  const empty = !f && !posts.length;

  const body = `
  ${pageHero({ eyebrow: 'Experience / News', title: 'Latest ', teal: 'News', glowX: '20%' })}
  <section class="wrap" style="padding-bottom:112px">
    ${empty ? soonPanel({
      title: n.emptyTitle,
      body: n.emptyBody,
      cta: `<a href="${ROUTES.register}" class="cta" style="font-size:14px;padding:16px 32px;letter-spacing:2px">Notify Me</a>`,
    }) : `
    ${f ? `
    <a href="#" class="hov-teal split" style="display:grid;grid-template-columns:1.4fr 1fr;border:1px solid rgba(255,255,255,0.1);margin-bottom:48px;gap:0">
      ${ph(f.img, { style: 'aspect-ratio:16/9;padding:20px;border:none' })}
      <div style="padding:40px;display:flex;flex-direction:column;gap:16px;justify-content:center">
        <span style="font-size:11px;font-weight:800;letter-spacing:2px;text-transform:uppercase;color:#2BD9CB">${esc(f.meta)}</span>
        <h2 class="card-title" style="margin:0;font-family:'Anton',sans-serif;font-size:clamp(26px,2.6vw,40px);text-transform:uppercase;line-height:1.1">${esc(f.title)}</h2>
        <p style="margin:0;font-size:15px;line-height:1.7;color:#9BA19E">${esc(f.excerpt)}</p>
        <span style="font-size:13px;font-weight:800;letter-spacing:2px;text-transform:uppercase;color:#2BD9CB">Read →</span>
      </div>
    </a>` : ''}
    <div class="g3" style="gap:24px">
      ${posts.map((p) => `
      <a href="#" class="hov-teal" style="border:1px solid rgba(255,255,255,0.08);display:flex;flex-direction:column">
        ${ph(p.img, { fine: true, style: 'aspect-ratio:16/10;padding:14px;border:none', capStyle: 'font-size:10px' })}
        <div style="padding:24px;display:flex;flex-direction:column;gap:10px;flex:1">
          <span style="font-size:11px;font-weight:800;letter-spacing:2px;text-transform:uppercase;color:#2BD9CB">${esc(p.meta)}</span>
          <span class="card-title" style="font-family:'Anton',sans-serif;font-size:20px;text-transform:uppercase;line-height:1.15">${esc(p.title)}</span>
          <span style="font-size:13.5px;color:#7A807E;line-height:1.6;flex:1">${esc(p.sub)}</span>
        </div>
      </a>`).join('')}
    </div>`}
  </section>`;

  return page({
    title: 'News — POINTZERO',
    description: empty ? n.emptyBody : (f ? f.excerpt : 'News and announcements from POINTZERO.'),
    active: 'exp',
    content: c,
    body,
  });
};
