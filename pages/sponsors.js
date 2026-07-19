'use strict';
const { esc, page, pageHero, soonChip, ROUTES } = require('../lib/shell');

module.exports = (c) => {
  const s = c.sponsors;

  // Each group renders its logo wall once the CMS holds logos; until then it
  // states the group's role and that names are announced soon.
  const group = (g) => `
  <div>
    <div style="display:flex;align-items:center;gap:20px;margin-bottom:20px;flex-wrap:wrap">
      <span style="font-size:12px;font-weight:800;letter-spacing:2.5px;text-transform:uppercase;color:#2BD9CB;white-space:nowrap">${esc(g.name)}</span>
      <span style="flex:1;height:1px;background:rgba(255,255,255,0.1);min-width:40px"></span>
    </div>
    <p style="margin:0 0 24px;font-size:15px;line-height:1.8;color:#C9CECC;max-width:820px;text-wrap:pretty">${esc(g.body)}</p>
    ${(g.logos && g.logos.length) ? `
    <div class="g4 hair">
      ${g.logos.map((l) => `
      <div class="cell hov-bg" style="height:120px;display:flex;align-items:center;justify-content:center">
        ${l && l.src
          ? `<img src="${esc(l.src)}" alt="${esc(l.alt || '')}" loading="lazy" decoding="async" style="max-width:70%;max-height:60%;object-fit:contain">`
          : `<span class="ph-cap">${esc(l)}</span>`}
      </div>`).join('')}
    </div>` : `
    <div style="border:1px dashed rgba(255,255,255,0.15);padding:36px;display:flex;align-items:center;justify-content:center;gap:16px;flex-wrap:wrap">
      ${soonChip()}
      <span style="font-size:14px;color:#9BA19E">${esc(g.note)}</span>
    </div>`}
  </div>`;

  const body = `
  ${pageHero({ eyebrow: 'Sponsors &amp; Partners', title: 'Powered by ', teal: 'Partners', lead: s.lead })}
  <section class="wrap" style="padding-bottom:112px;display:flex;flex-direction:column;gap:56px">
    ${s.groups.map(group).join('')}
  </section>
  <section style="background:#060707;border-top:1px solid rgba(255,255,255,0.08)">
    <div class="wrap split" style="padding-top:96px;padding-bottom:96px;gap:64px;align-items:center">
      <div>
        <h2 style="margin:0;font-family:'Anton',sans-serif;font-size:clamp(32px,3.6vw,52px);text-transform:uppercase;line-height:1.05">${esc(s.pitchTitle)}</h2>
        <p style="margin:20px 0 0;font-size:16px;line-height:1.75;color:#C9CECC;max-width:520px;text-wrap:pretty">${esc(s.pitchBody)}</p>
        <a href="${ROUTES.contact}" class="cta" style="margin-top:28px;font-size:14px;padding:16px 32px;letter-spacing:2px">Request Partnership Deck</a>
      </div>
      ${(s.stats && s.stats.length) ? `
      <div class="g2 hair g-keep2">
        ${s.stats.map((x) => `
        <div class="cell-alt" style="padding:28px">
          <div style="font-family:'Anton',sans-serif;font-size:36px;color:#2BD9CB;line-height:1">${esc(x.value)}</div>
          <div style="font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:#7A807E;margin-top:8px">${esc(x.label)}</div>
        </div>`).join('')}
      </div>` : `
      <div class="ph" style="aspect-ratio:4/3;display:flex;align-items:center;justify-content:center;padding:32px">
        <span class="ph-cap" style="font-size:12px;text-align:center">[ photo — the POINTZERO village at Mar Mikhael Train Station ]</span>
      </div>`}
    </div>
  </section>`;

  return page({ title: 'Sponsors & Partners — POINTZERO', description: s.pitchBody, active: 'partners', content: c, body });
};
