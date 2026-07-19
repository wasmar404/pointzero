'use strict';
const { esc, page, pageHero } = require('../lib/shell');

// ponytail: placeholder legal copy — replace with the BMA's reviewed text.
const SECTIONS = [
  ['What we collect', 'Registration details (names, emails, team and division), store orders, and anonymous analytics about how the site is used.'],
  ['Why we collect it', 'To run the race: heat assignments, timing, results, race-day communication, order fulfilment, and the newsletter you opted into.'],
  ['Who sees it', 'The Beirut Marathon Association and the service providers running timing, payments and email. We never sell athlete data.'],
  ['How long we keep it', 'Registration and result records are retained for the event archive. Marketing contacts are removed on request or after two years of inactivity.'],
  ['Your rights', 'Contact the Beirut Marathon Association to access, correct or delete your data, or to unsubscribe from any communication. Contact details will be published alongside registration.'],
];

module.exports = (c) => {
  const body = `
  ${pageHero({ eyebrow: 'Legal', title: 'Privacy ', teal: 'Policy', lead: 'How POINTZERO handles athlete and visitor data.' })}
  <section class="wrap-n" style="padding-bottom:112px;display:flex;flex-direction:column;gap:36px">
    ${SECTIONS.map(([title, bodyText]) => `
    <div style="border-top:1px solid rgba(255,255,255,0.1);padding-top:24px">
      <h2 style="margin:0 0 12px;font-family:'Anton',sans-serif;font-size:26px;text-transform:uppercase">${esc(title)}</h2>
      <p style="margin:0;font-size:16px;line-height:1.8;color:#C9CECC">${esc(bodyText)}</p>
    </div>`).join('')}
  </section>`;

  return page({ title: 'Privacy — POINTZERO', description: 'How POINTZERO handles athlete and visitor data.', active: '', content: c, body });
};
