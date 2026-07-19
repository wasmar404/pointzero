'use strict';
const { esc, page, pageHero, soonCard, soonChip } = require('../lib/shell');

module.exports = (c) => {
  const k = c.course;
  const laps = k.laps || [];

  const body = `
  ${pageHero({ eyebrow: 'The Race / Course', title: 'The ', teal: 'Course', lead: k.lead, glowX: '70%' })}
  <section class="wrap" style="padding-bottom:48px">
    <div class="ph" style="position:relative;aspect-ratio:21/9;display:flex;align-items:center;justify-content:center;padding:24px;background:repeating-linear-gradient(115deg,#111414 0 20px,#0D0F0F 20px 40px)">
      <div style="display:flex;flex-direction:column;align-items:center;gap:16px;text-align:center;max-width:560px">
        ${soonChip('Published closer to race day')}
        <span class="ph-cap" style="font-size:12px">${esc(k.map)}</span>
        <p style="margin:0;font-size:14px;line-height:1.7;color:#9BA19E">${esc(k.mapNote)}</p>
      </div>
    </div>
  </section>
  ${laps.length ? `
  <section style="background:#060707;border-top:1px solid rgba(255,255,255,0.08)">
    <div class="wrap" style="padding-top:96px;padding-bottom:96px">
      <h2 style="margin:0 0 48px;font-family:'Anton',sans-serif;font-size:clamp(32px,3.6vw,52px);text-transform:uppercase">Lap by Lap</h2>
      <div class="g6 hair">
        ${laps.map((l) => `
        <div class="cell hov-bg" style="padding:24px 20px;min-height:160px;display:flex;flex-direction:column;gap:10px">
          <span style="font-family:'Anton',sans-serif;font-size:15px;letter-spacing:1px;color:${esc(l.color)}">${esc(l.tag)}</span>
          <span style="font-family:'Anton',sans-serif;font-size:19px;text-transform:uppercase;line-height:1.1">${esc(l.name)}</span>
          <span style="font-size:12.5px;line-height:1.55;color:#7A807E">${esc(l.desc)}</span>
        </div>`).join('')}
      </div>
    </div>
  </section>` : ''}
  <section class="wrap g3" style="padding-top:64px;padding-bottom:96px;gap:24px">
    ${k.soon.map((n) => soonCard(n)).join('')}
  </section>`;

  return page({ title: 'The Course — POINTZERO', description: k.lead, active: 'race', content: c, body });
};
