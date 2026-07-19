'use strict';
const { esc, page, pageHero, soonCard, ROUTES } = require('../lib/shell');

module.exports = (c) => {
  const s = c.schedule;
  const days = s.days || [];

  const agenda = days.length ? `
  <section class="wrap split" style="padding-bottom:112px;gap:48px;align-items:start">
    ${days.map((d) => `
    <div>
      <div style="border-bottom:2px solid #2BD9CB;padding-bottom:16px;margin-bottom:8px;display:flex;justify-content:space-between;align-items:baseline;gap:16px">
        <h2 style="margin:0;font-family:'Anton',sans-serif;font-size:32px;text-transform:uppercase">${esc(d.title)}</h2>
        <span style="font-size:13px;font-weight:800;letter-spacing:2px;text-transform:uppercase;color:#7A807E">${esc(d.date)}</span>
      </div>
      ${d.events.map((e) => `
      <div class="time-row" style="display:grid;grid-template-columns:110px 1fr;gap:24px;padding:20px 0;border-bottom:1px solid rgba(255,255,255,0.08)">
        <span style="font-family:'Anton',sans-serif;font-size:20px;color:${esc(e.color)}">${esc(e.time)}</span>
        <div>
          <div style="font-size:16px;font-weight:700;letter-spacing:0.5px;text-transform:uppercase">${esc(e.name)}</div>
          <div style="font-size:13px;color:#7A807E;margin-top:4px">${esc(e.desc)}</div>
        </div>
      </div>`).join('')}
    </div>`).join('')}
  </section>` : `
  <section class="wrap g3" style="padding-bottom:112px;gap:24px">
    ${s.soon.map((x) => soonCard(x)).join('')}
  </section>`;

  const body = `
  ${pageHero({ eyebrow: 'The Race / Schedule', title: 'Race ', teal: 'Day', lead: s.lead, glowX: '30%' })}
  ${agenda}
  <section style="background:#006764">
    <div class="wrap" style="padding-top:72px;padding-bottom:72px;display:flex;justify-content:space-between;align-items:center;gap:32px;flex-wrap:wrap">
      <div>
        <h2 style="margin:0;font-family:'Anton',sans-serif;font-size:clamp(28px,3vw,44px);text-transform:uppercase">${esc(s.bannerTitle)}</h2>
        <p style="margin:10px 0 0;font-size:15px;color:rgba(237,239,238,0.8)">${esc(s.bannerBody)}</p>
      </div>
      <a href="${ROUTES.register}" class="cta cta-dark" style="font-size:14px;padding:18px 36px;letter-spacing:2px">Notify Me</a>
    </div>
  </section>`;

  return page({ title: 'Race Day — POINTZERO', description: s.lead, active: 'race', content: c, body });
};
