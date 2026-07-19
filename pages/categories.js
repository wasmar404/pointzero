'use strict';
const { esc, page, pageHero, soonChip, ROUTES } = require('../lib/shell');

module.exports = (c) => {
  const k = c.categories;

  const body = `
  ${pageHero({ eyebrow: 'The Race / Categories', title: 'Pick Your ', teal: 'Division', lead: k.lead })}
  <section class="wrap g3" style="padding-bottom:96px;gap:24px">
    ${k.divisions.map((d) => `
    <div class="hov-teal" style="border:1px solid rgba(255,255,255,0.08);display:flex;flex-direction:column">
      <div class="ph" style="position:relative;aspect-ratio:4/5;display:flex;align-items:flex-end;padding:20px;border:none;overflow:hidden">
        ${d.img && d.img.src
          ? `<img src="${esc(d.img.src)}" alt="${esc(d.img.alt || '')}" loading="lazy" decoding="async" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">`
          : `<span class="ph-cap">${esc(d.img)}</span>`}
        <span aria-hidden="true" style="position:absolute;top:16px;right:20px;font-family:'Anton',sans-serif;font-size:64px;color:rgba(0,103,100,0.6);line-height:1;text-shadow:0 2px 24px rgba(10,11,11,0.6)">${esc(d.num)}</span>
      </div>
      <div style="padding:28px;display:flex;flex-direction:column;gap:14px;flex:1">
        <h2 style="margin:0;font-family:'Anton',sans-serif;font-size:30px;text-transform:uppercase;line-height:1">${esc(d.name)}</h2>
        <p style="margin:0;font-size:14px;line-height:1.65;color:#9BA19E;flex:1">${esc(d.desc)}</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          ${d.tags.map((t) => `<span style="font-size:11px;font-weight:800;letter-spacing:1.5px;text-transform:uppercase;border:1px solid rgba(255,255,255,0.2);color:#C9CECC;padding:6px 12px">${esc(t)}</span>`).join('')}
        </div>
      </div>
    </div>`).join('')}
  </section>
  <section style="background:#060707;border-top:1px solid rgba(255,255,255,0.08)">
    <div class="wrap" style="padding-top:96px;padding-bottom:96px">
      <h2 style="margin:0 0 12px;font-family:'Anton',sans-serif;font-size:clamp(32px,3.6vw,52px);text-transform:uppercase">Competition Levels</h2>
      <p style="margin:0 0 48px;font-size:16px;color:#9BA19E;max-width:560px">${esc(k.levelsLead)}</p>
      <div class="split" style="gap:24px">
        <div style="border:1px solid rgba(255,255,255,0.12);padding:40px;display:flex;flex-direction:column;gap:20px;background:#0A0B0B">
          <span style="font-size:11px;font-weight:800;letter-spacing:2px;text-transform:uppercase;color:#062421;background:#EDEFEE;padding:8px 14px;align-self:flex-start">${esc(k.openTitle)}</span>
          <h3 style="margin:0;font-family:'Anton',sans-serif;font-size:36px;text-transform:uppercase">${esc(k.openHeading)}</h3>
          <p style="margin:0;font-size:15px;line-height:1.75;color:#C9CECC">${esc(k.openBody)}</p>
        </div>
        <div style="border:1px solid rgba(43,217,203,0.5);padding:40px;display:flex;flex-direction:column;gap:20px;background:linear-gradient(180deg,rgba(0,103,100,0.12),transparent)">
          <span style="font-size:11px;font-weight:800;letter-spacing:2px;text-transform:uppercase;color:#062421;background:#2BD9CB;padding:8px 14px;align-self:flex-start">${esc(k.eliteTitle)}</span>
          <h3 style="margin:0;font-family:'Anton',sans-serif;font-size:36px;text-transform:uppercase;color:#2BD9CB">${esc(k.eliteHeading)}</h3>
          <p style="margin:0;font-size:15px;line-height:1.75;color:#C9CECC">${esc(k.eliteBody)}</p>
        </div>
      </div>
      <div style="margin-top:24px;display:flex;align-items:center;gap:16px;flex-wrap:wrap">
        ${soonChip()}<span style="font-size:14px;color:#9BA19E">${esc(k.levelsNote)}</span>
      </div>

      <div style="margin-top:56px;border-top:1px solid rgba(255,255,255,0.1);padding-top:40px;display:flex;justify-content:space-between;gap:32px;flex-wrap:wrap;align-items:flex-start">
        <div style="max-width:620px">
          <h2 style="margin:0 0 12px;font-family:'Anton',sans-serif;font-size:clamp(26px,2.6vw,36px);text-transform:uppercase">${esc(k.ageTitle)}</h2>
          <p style="margin:0;font-size:15px;line-height:1.75;color:#C9CECC">${esc(k.ageBody)}</p>
        </div>
        <span style="font-family:'Anton',sans-serif;font-size:clamp(64px,8vw,120px);color:rgba(0,103,100,0.55);line-height:0.9">18+</span>
      </div>

      <div style="margin-top:48px;display:flex;justify-content:center">
        <a href="${ROUTES.register}" class="cta" style="font-size:14px;padding:18px 40px;letter-spacing:2px">Notify Me When Entries Open</a>
      </div>
    </div>
  </section>`;

  return page({ title: 'Categories — POINTZERO', description: k.lead, active: 'race', content: c, body });
};
