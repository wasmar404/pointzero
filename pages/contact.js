'use strict';
const { esc, page, pageHero } = require('../lib/shell');

module.exports = (c) => {
  const k = c.contact;
  const body = `
  ${pageHero({ eyebrow: 'Contact', title: 'Talk to ', teal: 'Us', lead: k.lead })}
  <section class="wrap split" style="padding-bottom:112px;grid-template-columns:1fr 1.2fr;gap:64px;align-items:start">
    <div style="display:flex;flex-direction:column;gap:2px;background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.08)">
      ${k.channels.map((x) => `
      <div class="cell" style="padding:28px 32px">
        <div style="font-size:11px;font-weight:800;letter-spacing:2px;text-transform:uppercase;color:#2BD9CB">${esc(x.label)}</div>
        <div style="font-family:'Anton',sans-serif;font-size:22px;margin-top:8px;text-transform:uppercase;overflow-wrap:anywhere">${esc(x.value)}</div>
        <div style="font-size:13px;color:#7A807E;margin-top:4px">${esc(x.sub)}</div>
      </div>`).join('')}
    </div>
    <div style="border:1px solid rgba(255,255,255,0.1);padding:48px">
      <h2 style="margin:0 0 8px;font-family:'Anton',sans-serif;font-size:30px;text-transform:uppercase">Send a message</h2>
      <p style="margin:0 0 32px;font-size:14px;color:#7A807E">We reply within two working days.</p>
      <form data-contact style="display:flex;flex-direction:column;gap:20px">
        <div class="split stack-sm" style="gap:20px">
          <label style="display:block"><span class="sr-only">Full name</span>
            <input name="name" required placeholder="Full name" class="field" autocomplete="name"></label>
          <label style="display:block"><span class="sr-only">Email address</span>
            <input name="email" type="email" required placeholder="Email address" class="field" autocomplete="email"></label>
        </div>
        <label><span class="sr-only">Topic</span>
          <select name="topic" class="field" style="color:#C9CECC">
            ${k.topics.map((t) => `<option>${esc(t)}</option>`).join('')}
          </select></label>
        <label><span class="sr-only">Your message</span>
          <textarea name="message" required placeholder="Your message" rows="6" class="field" style="resize:vertical"></textarea></label>
        <button type="submit" class="cta" style="align-self:flex-start;font-size:14px;padding:16px 36px;letter-spacing:2px">Send Message</button>
        <p data-form-status role="status" style="margin:0;font-size:13px;color:#7A807E"></p>
      </form>
    </div>
  </section>
  <style>.sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}</style>`;

  return page({ title: 'Contact — POINTZERO', description: 'Get in touch with the POINTZERO race team.', active: 'contact', content: c, body });
};
