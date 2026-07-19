'use strict';
const { esc, ph, page, pageHero, soonChip, ROUTES } = require('../lib/shell');

module.exports = (c) => {
  const t = c.training;
  const gyms = c.gyms || [];

  const gymBlock = (title, bodyText, note) => `
  <div>
    <h2 style="margin:0 0 14px;font-family:'Anton',sans-serif;font-size:clamp(26px,2.8vw,40px);text-transform:uppercase">${esc(title)}</h2>
    <p style="margin:0 0 24px;font-size:15px;line-height:1.8;color:#C9CECC;max-width:820px;text-wrap:pretty">${esc(bodyText)}</p>
    ${gyms.length ? `
    <div class="g4 hair">
      ${gyms.map((g) => `
      <div class="cell hov-bg" style="padding:26px;min-height:110px">
        <div style="font-family:'Anton',sans-serif;font-size:19px;text-transform:uppercase">${esc(g.name)}</div>
        <div style="font-size:13px;color:#7A807E;margin-top:6px">${esc(g.area)}</div>
        ${g.sessions ? `<div style="font-size:12px;color:#2BD9CB;margin-top:10px;font-weight:700;letter-spacing:1px;text-transform:uppercase">${esc(g.sessions)}</div>` : ''}
      </div>`).join('')}
    </div>` : `
    <div style="border:1px dashed rgba(255,255,255,0.15);padding:36px;display:flex;align-items:center;justify-content:center;gap:16px;flex-wrap:wrap">
      ${soonChip()}<span style="font-size:14px;color:#9BA19E">${esc(note)}</span>
    </div>`}
  </div>`;

  const body = `
  ${pageHero({ eyebrow: 'Experience / Training &amp; Community', title: 'Train ', teal: 'Together', lead: t.lead, glowX: '20%' })}
  <section class="wrap" style="padding-bottom:32px;display:flex;align-items:center;gap:16px;flex-wrap:wrap">
    ${soonChip('Full schedule announced soon')}
    <span style="font-size:14px;color:#9BA19E">${esc(t.note)}</span>
  </section>
  <section class="wrap g2" style="padding-bottom:96px;gap:24px">
    ${t.programs.map((p) => `
    <div class="hov-teal stack-sm" style="border:1px solid rgba(255,255,255,0.08);display:grid;grid-template-columns:180px 1fr">
      ${ph(p.img, { fine: true, style: 'padding:12px;min-height:170px;border:none', capStyle: 'font-size:10px' })}
      <div style="padding:26px;display:flex;flex-direction:column;gap:10px">
        <span style="font-size:11px;font-weight:800;letter-spacing:2px;text-transform:uppercase;color:#2BD9CB">${esc(p.tag)}</span>
        <span style="font-family:'Anton',sans-serif;font-size:24px;text-transform:uppercase;line-height:1.1">${esc(p.name)}</span>
        <span style="font-size:14px;line-height:1.6;color:#9BA19E">${esc(p.desc)}</span>
      </div>
    </div>`).join('')}
  </section>
  <section style="background:#060707;border-top:1px solid rgba(255,255,255,0.08)">
    <div class="wrap" style="padding-top:96px;padding-bottom:96px;display:flex;flex-direction:column;gap:64px">
      ${gymBlock(t.gymsTitle, t.gymsBody, t.gymsNote)}
      ${gymBlock(t.communityGymsTitle, t.communityGymsBody, t.communityGymsNote)}
      <div style="display:flex;justify-content:center">
        <a href="${ROUTES.contact}" class="cta" style="font-size:14px;padding:18px 40px;letter-spacing:2px">Become a Gym Partner</a>
      </div>
    </div>
  </section>`;

  return page({ title: 'Training & Community — POINTZERO', description: t.lead, active: 'exp', content: c, body });
};
