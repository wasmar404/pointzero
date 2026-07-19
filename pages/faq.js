'use strict';
const { esc, page, pageHero, ROUTES } = require('../lib/shell');

module.exports = (c) => {
  const tabs = c.faq.tabs;

  const body = `
  ${pageHero({ eyebrow: 'FAQ', title: 'Questions, ', teal: 'Answered', glowX: '30%' })}
  <section class="wrap-n" style="padding-bottom:32px;display:flex;gap:8px;flex-wrap:wrap" data-filters="faq">
    ${tabs.map((t, i) => `<button type="button" data-filter="${esc(t.name)}" aria-pressed="${i === 0}" style="cursor:pointer;font-size:12px;font-weight:800;letter-spacing:1.5px;text-transform:uppercase;padding:12px 20px;border:1px solid ${i === 0 ? '#2BD9CB' : 'rgba(255,255,255,0.15)'};background:${i === 0 ? '#2BD9CB' : 'none'};color:${i === 0 ? '#062421' : '#C9CECC'}">${esc(t.name)}</button>`).join('')}
  </section>
  <section class="wrap-n" style="padding-bottom:112px;display:flex;flex-direction:column;gap:12px">
    <div data-filter-target="faq" style="display:flex;flex-direction:column;gap:12px">
      ${tabs.map((t, ti) => t.items.map((f, i) => `
      <details name="faq-${ti}" data-tag="${esc(t.name)}" style="border:1px solid rgba(255,255,255,0.1);${ti === 0 ? '' : 'display:none'}"${ti === 0 && i === 0 ? ' open' : ''}>
        <summary style="display:flex;justify-content:space-between;align-items:center;gap:20px;padding:24px 28px;color:#EDEFEE">
          <span style="font-size:16px;font-weight:700;letter-spacing:0.3px">${esc(f.q)}</span>
          <span class="sign" aria-hidden="true" style="font-size:20px;color:#2BD9CB;flex-shrink:0"></span>
        </summary>
        <p style="margin:0;padding:0 28px 26px;font-size:15px;line-height:1.75;color:#9BA19E;max-width:800px">${esc(f.a)}</p>
      </details>`).join('')).join('')}
    </div>
    <div style="margin-top:32px;border:1px solid rgba(43,217,203,0.4);padding:32px;display:flex;justify-content:space-between;align-items:center;gap:24px;flex-wrap:wrap">
      <div>
        <div style="font-family:'Anton',sans-serif;font-size:22px;text-transform:uppercase">Still stuck?</div>
        <div style="font-size:14px;color:#9BA19E;margin-top:6px">We answer within two working days.</div>
      </div>
      <a href="${ROUTES.contact}" class="cta cta-sm" style="font-size:13px;padding:14px 28px;letter-spacing:2px">Contact Us</a>
    </div>
  </section>`;

  return page({ title: 'FAQ — POINTZERO', description: 'Answers on registration, race day, format and spectating.', active: 'faq', content: c, body });
};
