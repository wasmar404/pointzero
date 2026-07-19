'use strict';
const { esc, page, pageHero, soonChip, ROUTES } = require('../lib/shell');

module.exports = (c) => {
  const r = c.rules;
  const sections = r.sections || [];

  // Once the CMS holds the published rulebook, this renders the full accordion.
  // Until then it states what is confirmed and what is still to come.
  const main = sections.length ? `
    ${sections.map((s, i) => `
    <details name="rules" style="border:1px solid rgba(255,255,255,0.1)"${i === 0 ? ' open' : ''}>
      <summary style="display:flex;justify-content:space-between;align-items:center;gap:20px;padding:26px 32px;color:#EDEFEE">
        <span style="display:flex;align-items:center;gap:20px">
          <span style="font-family:'Anton',sans-serif;font-size:18px;color:#006764">${String(i + 1).padStart(2, '0')}</span>
          <span style="font-family:'Anton',sans-serif;font-size:22px;letter-spacing:0.5px;text-transform:uppercase">${esc(s.title)}</span>
        </span>
        <span class="sign" aria-hidden="true" style="font-size:20px;color:#2BD9CB"></span>
      </summary>
      <div style="padding:0 32px 28px 72px;display:flex;flex-direction:column;gap:12px">
        ${s.rules.map((x) => `<div style="display:flex;gap:14px;font-size:15px;line-height:1.7;color:#C9CECC"><span style="color:#2BD9CB;flex-shrink:0">—</span><span>${esc(x)}</span></div>`).join('')}
      </div>
    </details>`).join('')}` : `
    <div style="border:1px solid rgba(43,217,203,0.35);background:linear-gradient(180deg,rgba(0,103,100,0.12),transparent);padding:40px">
      ${soonChip('Publishing soon')}
      <h2 style="margin:18px 0 12px;font-family:'Anton',sans-serif;font-size:clamp(26px,2.8vw,38px);text-transform:uppercase;line-height:1.1">Official Competition Rules &amp; Regulations</h2>
      <p style="margin:0 0 24px;font-size:15px;line-height:1.75;color:#C9CECC">${esc(r.intro)}</p>
      <div class="g2" style="gap:12px 32px">
        ${r.covers.map((x) => `<div style="display:flex;gap:12px;font-size:15px;color:#C9CECC;padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.06)"><span style="color:#2BD9CB;font-weight:800">—</span>${esc(x)}</div>`).join('')}
      </div>
    </div>

    <h2 style="margin:40px 0 0;font-family:'Anton',sans-serif;font-size:clamp(24px,2.4vw,34px);text-transform:uppercase">Confirmed So Far</h2>
    <div class="g3" style="gap:16px">
      ${r.known.map((k) => `
      <div style="border:1px solid rgba(255,255,255,0.1);padding:28px">
        <div style="font-family:'Anton',sans-serif;font-size:20px;text-transform:uppercase;color:#2BD9CB">${esc(k.title)}</div>
        <p style="margin:10px 0 0;font-size:14px;line-height:1.7;color:#9BA19E">${esc(k.body)}</p>
      </div>`).join('')}
    </div>`;

  const body = `
  ${pageHero({ eyebrow: 'The Race / Rules &amp; Regulations', title: 'Rules &amp; ', teal: 'Regulations', lead: r.lead, glowX: '80%' })}
  <section class="wrap-n" style="padding-bottom:112px;display:flex;flex-direction:column;gap:16px">
    ${main}
    <p style="margin:24px 0 0;font-size:13px;color:#7A807E;line-height:1.7">${esc(r.footnote)}</p>
    <div style="margin-top:16px"><a href="${ROUTES.faq}" style="font-size:13px;font-weight:800;letter-spacing:2px;text-transform:uppercase;color:#2BD9CB">Read the FAQ →</a></div>
  </section>`;

  return page({ title: 'Rules & Regulations — POINTZERO', description: r.lead, active: 'race', content: c, body });
};
