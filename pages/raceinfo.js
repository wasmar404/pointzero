'use strict';
const { esc, ph, page, pageHero, soonCard, ROUTES } = require('../lib/shell');

module.exports = (c) => {
  const r = c.raceInfo;
  const body = `
  ${pageHero({
    eyebrow: 'The Race / Information',
    title: 'Race ',
    teal: 'Information',
    lead: r.lead,
    glowX: '20%',
  })}
  <section class="wrap" style="padding-bottom:96px">
    <div class="g4 hair">
      ${r.facts.map((f) => `
      <div class="cell" style="padding:28px;min-height:110px">
        <div style="font-size:11px;font-weight:800;letter-spacing:2.5px;text-transform:uppercase;color:#2BD9CB">${esc(f.label)}</div>
        <div style="font-family:'Anton',sans-serif;font-size:22px;text-transform:uppercase;margin-top:10px;line-height:1.15">${esc(f.value)}</div>
        ${f.sub ? `<div style="font-size:13px;color:#7A807E;margin-top:6px">${esc(f.sub)}</div>` : ''}
      </div>`).join('')}
    </div>
  </section>

  <section style="background:#060707;border-top:1px solid rgba(255,255,255,0.08)">
    <div class="wrap" style="padding-top:96px;padding-bottom:96px">
      <h2 style="margin:0 0 20px;font-family:'Anton',sans-serif;font-size:clamp(32px,3.6vw,52px);text-transform:uppercase">${esc(r.formatTitle)}</h2>
      <p style="margin:0 0 48px;font-size:16px;line-height:1.8;color:#C9CECC;max-width:820px;text-wrap:pretty">${esc(r.formatLead)}</p>
      <div class="g4 hair">
        ${r.disciplines.map((d, i) => `
        <div class="cell-alt hov-bg" style="padding:32px 28px;min-height:150px;display:flex;flex-direction:column;gap:12px">
          <span style="font-family:'Anton',sans-serif;font-size:26px;color:rgba(0,103,100,0.9)">${String(i + 1).padStart(2, '0')}</span>
          <span style="font-family:'Anton',sans-serif;font-size:24px;text-transform:uppercase;line-height:1.1">${esc(d)}</span>
        </div>`).join('')}
      </div>
      <div class="g3" style="gap:24px;margin-top:48px">
        ${r.soon.map((s) => soonCard(s)).join('')}
      </div>
    </div>
  </section>

  <section class="wrap split" style="padding-top:96px;padding-bottom:96px;gap:64px">
    <div>
      <h2 style="margin:0 0 20px;font-family:'Anton',sans-serif;font-size:clamp(28px,3vw,44px);text-transform:uppercase">${esc(r.awardsTitle)}</h2>
      <p style="margin:0 0 28px;font-size:16px;line-height:1.8;color:#C9CECC;text-wrap:pretty">${esc(r.awardsLead)}</p>
      <div style="display:flex;flex-direction:column">
        ${r.awards.map((a) => `
        <div style="display:flex;align-items:center;gap:16px;padding:16px 0;border-bottom:1px solid rgba(255,255,255,0.08)">
          <span style="color:#2BD9CB;font-weight:800">—</span>
          <span style="font-size:15px;color:#C9CECC">${esc(a)}</span>
        </div>`).join('')}
      </div>
      <p style="margin:24px 0 0;font-size:13px;color:#7A807E;line-height:1.7">${esc(r.awardsNote)}</p>
    </div>
    <div style="display:flex;flex-direction:column;gap:24px">
      ${ph(r.kitImage, { style: 'aspect-ratio:16/9;padding:20px', capStyle: 'font-size:12px' })}
      <div style="border:1px solid rgba(43,217,203,0.4);padding:28px 32px">
        <div style="font-family:'Anton',sans-serif;font-size:22px;text-transform:uppercase;color:#2BD9CB">${esc(r.ctaTitle)}</div>
        <p style="margin:10px 0 20px;font-size:14px;color:#9BA19E;line-height:1.6">${esc(r.ctaBody)}</p>
        <a href="${ROUTES.register}" class="cta cta-sm" style="font-size:13px;padding:14px 28px;letter-spacing:2px">Notify Me</a>
      </div>
    </div>
  </section>`;

  return page({ title: 'Race Information — POINTZERO', description: r.lead, active: 'race', content: c, body });
};
