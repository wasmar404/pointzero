'use strict';
const { esc, ph, page, ROUTES } = require('../lib/shell');

module.exports = (c) => {
  const v = c.village;
  const body = `
  <section style="position:relative;min-height:60vh;min-height:60svh;display:flex;align-items:flex-end;overflow:hidden;box-sizing:border-box;padding:140px 0 64px">
    <div style="position:absolute;inset:0;background:repeating-linear-gradient(115deg,#101312 0 22px,#0C0E0E 22px 44px)"></div>
    <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(10,11,11,0.4),#0A0B0B)"></div>
    <span class="ph-cap" style="position:absolute;top:96px;left:32px">${esc(v.hero)}</span>
    <div class="wrap" style="position:relative;width:100%">
      <span style="font-size:13px;font-weight:800;letter-spacing:3px;text-transform:uppercase;color:#2BD9CB">Experience / Event Village</span>
      <h1 style="margin:16px 0 0;font-family:'Anton',sans-serif;font-size:clamp(52px,7vw,110px);line-height:0.95;text-transform:uppercase">The <span style="color:#2BD9CB">Village</span></h1>
      <p style="margin:24px 0 0;font-size:17px;line-height:1.7;color:#C9CECC;max-width:600px">${esc(v.lead)}</p>
    </div>
  </section>
  <section class="wrap" style="padding-top:96px;padding-bottom:96px;display:flex;flex-direction:column;gap:80px">
    ${v.zones.map((z, i) => {
    const flip = i % 2 === 1;
    return `
    <div class="zone" style="display:grid;grid-template-columns:${flip ? '1.1fr 1fr' : '1fr 1.1fr'};gap:56px;align-items:center">
      <div style="order:${flip ? 2 : 1};display:flex;flex-direction:column;gap:16px">
        <span style="font-family:'Anton',sans-serif;font-size:44px;color:rgba(0,103,100,0.6);line-height:1">${String(i + 1).padStart(2, '0')}</span>
        <h2 style="margin:0;font-family:'Anton',sans-serif;font-size:clamp(28px,3.2vw,46px);text-transform:uppercase;line-height:1.05">${esc(z.name)}</h2>
        <p style="margin:0;font-size:16px;line-height:1.75;color:#C9CECC;max-width:480px">${esc(z.desc)}</p>
      </div>
      ${ph(z.img, { style: `order:${flip ? 1 : 2};aspect-ratio:16/10;padding:18px` })}
    </div>`;
  }).join('')}
  </section>
  <section style="background:#006764">
    <div class="wrap" style="padding-top:72px;padding-bottom:72px;display:flex;justify-content:space-between;align-items:center;gap:32px;flex-wrap:wrap">
      <h2 style="margin:0;font-family:'Anton',sans-serif;font-size:clamp(28px,3vw,44px);text-transform:uppercase">${esc(v.bannerTitle)}</h2>
      <a href="${ROUTES.schedule}" class="cta cta-dark" style="font-size:14px;padding:18px 36px;letter-spacing:2px">See the Schedule</a>
    </div>
  </section>`;

  return page({ title: 'Event Village — POINTZERO', description: v.lead, active: 'exp', content: c, body });
};
