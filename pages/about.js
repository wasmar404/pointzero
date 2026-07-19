'use strict';
const { esc, ph, page, pageHero, ROUTES } = require('../lib/shell');

module.exports = (c) => {
  const a = c.about;
  const body = `
  ${pageHero({
    eyebrow: esc(a.eyebrow),
    title: `${esc(a.h1a)}<br>${esc(a.h1b)}`,
    teal: a.h1teal,
    lead: a.lead,
    glowX: '80%',
    pad: '120px 0 96px',
  })}
  <section class="wrap split" style="padding-bottom:112px;gap:64px;align-items:start">
    ${ph(a.image, { cls: 'sticky-col', style: 'aspect-ratio:4/3;padding:20px;position:sticky;top:104px', capStyle: 'font-size:12px' })}
    <div style="display:flex;flex-direction:column;gap:40px">
      ${a.blocks.map((b) => `
      <div style="border-top:1px solid rgba(255,255,255,0.1);padding-top:28px">
        <h2 style="margin:0 0 14px;font-family:'Anton',sans-serif;font-size:30px;text-transform:uppercase;line-height:1.1">${esc(b.title)}</h2>
        <p style="margin:0;font-size:16px;line-height:1.8;color:#C9CECC;text-wrap:pretty">${esc(b.body)}</p>
      </div>`).join('')}
    </div>
  </section>
  <section style="background:#006764">
    <div class="wrap g3" style="padding-top:96px;padding-bottom:96px;gap:48px">
      ${a.concept.map((x) => `
      <div>
        <div style="font-family:'Anton',sans-serif;font-size:64px;line-height:1;color:rgba(237,239,238,0.35)">${esc(x.num)}</div>
        <div style="font-family:'Anton',sans-serif;font-size:28px;text-transform:uppercase;margin-top:14px">${esc(x.title)}</div>
        <p style="margin:12px 0 0;font-size:15px;line-height:1.7;color:rgba(237,239,238,0.8)">${esc(x.body)}</p>
      </div>`).join('')}
    </div>
  </section>
  <section class="wrap" style="padding-top:112px;padding-bottom:112px">
    <span style="font-size:13px;font-weight:800;letter-spacing:3px;text-transform:uppercase;color:#2BD9CB">The Organizers</span>
    <div class="split" style="grid-template-columns:1.2fr 1fr;gap:64px;align-items:center;margin-top:24px">
      <div>
        <h2 style="margin:0;font-family:'Anton',sans-serif;font-size:clamp(34px,3.6vw,54px);text-transform:uppercase;line-height:1.05">${esc(a.organizerTitle)}</h2>
        <p style="margin:24px 0 0;font-size:16px;line-height:1.8;color:#C9CECC;text-wrap:pretty">${esc(a.organizerBody)}</p>
        <a href="${ROUTES.raceInfo}" class="cta" style="margin-top:32px;font-size:14px;padding:16px 32px;letter-spacing:2px">Race Information</a>
      </div>
      ${ph(a.organizerImage, { style: 'aspect-ratio:16/10;padding:20px', capStyle: 'font-size:12px' })}
    </div>
  </section>`;

  return page({ title: 'About — POINTZERO', description: a.lead, active: 'race', content: c, body });
};
