'use strict';
const { esc, ph, page, soonChip, ROUTES } = require('../lib/shell');

// Two states, both driven by the CMS:
//   registration.open === false  → the "opening soon" page with a notify form
//   registration.open === true   → the full entry flow with the sticky summary
// Flipping the toggle in CMS → Registration switches the public page.
module.exports = (c) => {
  const r = c.registration;
  const open = !!r.open;

  const announcement = r.announcement.visible
    ? `<div style="background:#006764;padding:12px 32px;text-align:center;font-size:13px;font-weight:700;letter-spacing:1px;text-transform:uppercase">${esc(r.announcement.text)}</div>`
    : '';

  const hero = `
  <section style="position:relative;padding:96px 0 64px;overflow:hidden">
    <div style="position:absolute;inset:0;background:radial-gradient(ellipse at 50% 0%,rgba(0,103,100,0.25),transparent 60%)"></div>
    <div class="wrap-m" style="position:relative;text-align:center">
      <div style="display:inline-flex;align-items:center;gap:10px;border:1px solid rgba(43,217,203,0.5);padding:8px 18px;margin-bottom:24px">
        <span style="width:8px;height:8px;border-radius:50%;background:#2BD9CB;animation:pulse 1.6s infinite"></span>
        <span style="font-size:12px;font-weight:800;letter-spacing:2px;text-transform:uppercase;color:#2BD9CB">${open ? 'Registration Open' : esc(c.event.registrationStatus)}</span>
      </div>
      <h1 style="margin:0;font-family:'Anton',sans-serif;font-size:clamp(48px,6.5vw,96px);line-height:0.95;text-transform:uppercase">Claim Your <span style="color:#2BD9CB">Start Line</span></h1>
      <p style="margin:20px auto 0;font-size:16px;line-height:1.7;color:#C9CECC;max-width:560px">${open
        ? `Team entry — one payment covers both athletes. Deadline: ${esc(r.deadlineLabel)}.`
        : esc(r.comingSoonBody)}</p>
    </div>
  </section>`;

  const levelCards = `
  <section class="wrap-m" style="padding-bottom:48px">
    <div class="split" style="gap:24px">
      ${r.levels.map((p, i) => `
      <div style="display:flex;flex-direction:column;gap:14px;padding:32px;background:${i === 1 ? 'linear-gradient(180deg,rgba(0,103,100,0.15),transparent)' : '#0A0B0B'};border:1px solid ${i === 1 ? 'rgba(43,217,203,0.5)' : 'rgba(255,255,255,0.12)'}">
        <span style="font-size:11px;font-weight:800;letter-spacing:2px;text-transform:uppercase;color:${esc(p.tagColor)}">${esc(p.tag)}</span>
        <span style="font-family:'Anton',sans-serif;font-size:34px;text-transform:uppercase;line-height:1">${esc(p.name)}</span>
        ${Number(p.early) > 0
          ? `<span style="display:flex;align-items:baseline;gap:10px;flex-wrap:wrap">
               <span style="font-family:'Anton',sans-serif;font-size:52px;color:#2BD9CB;line-height:1">$${Number(p.early)}</span>
               ${Number(p.standard) > Number(p.early) ? `<span style="font-size:14px;color:#7A807E;text-decoration:line-through">$${Number(p.standard)}</span>` : ''}
               <span style="font-size:12px;color:#7A807E">/ team</span></span>`
          : `<span style="font-family:'Anton',sans-serif;font-size:30px;color:#2BD9CB;line-height:1">Pricing announced soon</span>`}
        <span style="font-size:14px;color:#9BA19E;line-height:1.6">${esc(p.desc)}</span>
      </div>`).join('')}
    </div>
  </section>`;

  const divisionCards = `
  <section class="wrap-m" style="padding-bottom:48px">
    <h2 style="margin:0 0 20px;font-family:'Anton',sans-serif;font-size:22px;letter-spacing:1px;text-transform:uppercase;color:#9BA19E">The Divisions</h2>
    <div class="g3" style="gap:16px">
      ${r.divisions.map((d) => `
      <div style="display:flex;flex-direction:column;gap:8px;align-items:flex-start;padding:22px 24px;border:1px solid rgba(255,255,255,0.12)">
        <span style="font-family:'Anton',sans-serif;font-size:22px;text-transform:uppercase">${esc(d.name)}</span>
        <span style="font-size:12px;letter-spacing:1px;text-transform:uppercase;color:#7A807E;font-weight:800">Teams of two</span>
      </div>`).join('')}
    </div>
    <p style="margin:20px 0 0;font-size:14px;color:#9BA19E">This event is 18+. Age categories and eligibility requirements will be announced soon.</p>
  </section>`;

  const notifyPanel = `
  <section class="wrap-m" style="padding-bottom:64px">
    <div style="border:1px solid rgba(43,217,203,0.4);background:linear-gradient(180deg,rgba(0,103,100,0.12),transparent);padding:48px 40px;display:flex;flex-direction:column;align-items:center;gap:20px;text-align:center">
      ${soonChip('Opening soon')}
      <h2 style="margin:0;font-family:'Anton',sans-serif;font-size:clamp(28px,3.2vw,44px);text-transform:uppercase;line-height:1.05">${esc(r.comingSoonTitle)}</h2>
      <p style="margin:0;font-size:15px;line-height:1.75;color:#C9CECC;max-width:560px">${esc(r.comingSoonBody)}</p>
      <form data-notify style="display:flex;gap:0;width:100%;max-width:440px;margin-top:8px">
        <label for="notify-email" class="sr-only">Email address</label>
        <input id="notify-email" name="email" type="email" required placeholder="Email address" class="field" style="flex:1;border-right:none;padding:16px">
        <button type="submit" class="cta" style="clip-path:none;font-size:13px;letter-spacing:1.5px;padding:0 24px">Notify Me</button>
      </form>
      <span data-form-status role="status" style="font-size:12.5px;color:#7A807E">${esc(r.notifyNote || '')}</span>
    </div>
  </section>`;

  const includedBlock = `
  <section class="wrap-m" style="padding-bottom:64px">
    <h2 style="margin:0 0 20px;font-family:'Anton',sans-serif;font-size:22px;letter-spacing:1px;text-transform:uppercase;color:#9BA19E">What Every Finisher Gets</h2>
    <div class="split stack-sm" style="gap:12px 32px">
      ${r.included.map((i) => `<div style="display:flex;gap:12px;font-size:14px;color:#C9CECC;padding:8px 0;border-bottom:1px solid rgba(255,255,255,0.06)"><span style="color:#2BD9CB;font-weight:800">✓</span>${esc(i)}</div>`).join('')}
    </div>
    ${r.includedNote ? `<p style="margin:20px 0 0;font-size:13px;color:#7A807E">${esc(r.includedNote)}</p>` : ''}
    <div class="g3" style="gap:16px;margin-top:32px">
      ${r.kit.map((k) => `
      <div style="border:1px solid rgba(255,255,255,0.08)">
        ${ph(k.img, { fine: true, style: 'aspect-ratio:1;padding:10px;border:none', capStyle: 'font-size:10px' })}
        <div style="padding:14px;font-size:13px;font-weight:700;letter-spacing:0.5px;text-transform:uppercase">${esc(k.name)}</div>
      </div>`).join('')}
    </div>
    <div style="border:1px solid rgba(255,255,255,0.1);padding:28px;margin-top:32px">
      <h3 style="margin:0 0 14px;font-family:'Anton',sans-serif;font-size:18px;letter-spacing:1px;text-transform:uppercase">Entry Terms</h3>
      <p style="margin:0;font-size:14px;line-height:1.7;color:#9BA19E">${esc(r.refundPolicy)} <a href="${ROUTES.rules}" style="color:#2BD9CB">Rules &amp; Regulations</a>.</p>
    </div>
  </section>`;

  /* ---- open state: the full entry flow ---- */

  const divisionsWithSpots = r.divisions.map((d) => {
    const left = Math.max(0, Number(d.cap) - Number(d.sold));
    return { ...d, left, urgent: left > 0 && left <= 30, soldOut: Number(d.cap) > 0 && left === 0 };
  });
  const firstDiv = divisionsWithSpots.find((d) => !d.soldOut) || divisionsWithSpots[0];
  const spotsLabel = (d) => Number(d.cap) === 0 ? 'Teams of two'
    : d.soldOut ? 'Sold out' : d.urgent ? `Selling fast — ${d.left} left` : `${d.left} spots left`;

  const openFlow = `
  <form id="register-form" novalidate>
  <section class="wrap-m" style="padding-bottom:48px">
    <fieldset style="border:none;padding:0;margin:0">
      <legend class="sr-only">Competition level</legend>
      <div class="split" style="gap:24px">
        ${r.levels.map((p, i) => `
        <label data-level="${esc(p.key)}" data-price="${Number(p.early)}" data-was="${Number(p.standard)}" data-name="${esc(p.name)}"
          style="cursor:pointer;display:flex;flex-direction:column;gap:14px;padding:32px;text-align:left;background:${i === 0 ? 'linear-gradient(180deg,rgba(0,103,100,0.15),transparent)' : '#0A0B0B'};border:1px solid ${i === 0 ? '#2BD9CB' : 'rgba(255,255,255,0.12)'}">
          <input type="radio" name="level" value="${esc(p.key)}"${i === 0 ? ' checked' : ''} class="sr-only">
          <span style="display:flex;justify-content:space-between;align-items:center;width:100%;gap:12px">
            <span style="font-size:11px;font-weight:800;letter-spacing:2px;text-transform:uppercase;color:${esc(p.tagColor)}">${esc(p.tag)}</span>
            <span data-selected-chip style="font-size:11px;font-weight:800;letter-spacing:1px;text-transform:uppercase;background:#2BD9CB;color:#062421;padding:5px 10px;${i === 0 ? '' : 'visibility:hidden'}">Selected</span>
          </span>
          <span style="font-family:'Anton',sans-serif;font-size:34px;text-transform:uppercase;line-height:1">${esc(p.name)}</span>
          <span style="display:flex;align-items:baseline;gap:10px;flex-wrap:wrap">
            <span style="font-family:'Anton',sans-serif;font-size:52px;color:#2BD9CB;line-height:1">$${Number(p.early)}</span>
            ${Number(p.standard) > Number(p.early) ? `<span style="font-size:14px;color:#7A807E;text-decoration:line-through">$${Number(p.standard)}</span>` : ''}
            <span style="font-size:12px;color:#7A807E">/ team</span>
          </span>
          <span style="font-size:14px;color:#9BA19E;line-height:1.6">${esc(p.desc)}</span>
        </label>`).join('')}
      </div>
    </fieldset>
  </section>

  <section class="wrap-m" style="padding-bottom:48px">
    <fieldset style="border:none;padding:0;margin:0">
      <legend style="margin:0 0 20px;font-family:'Anton',sans-serif;font-size:22px;letter-spacing:1px;text-transform:uppercase;color:#9BA19E">Choose Your Division</legend>
      <div class="g3" style="gap:16px">
        ${divisionsWithSpots.map((d) => `
        <label data-division="${esc(d.key)}" data-name="${esc(d.name)}"
          style="cursor:${d.soldOut ? 'not-allowed' : 'pointer'};opacity:${d.soldOut ? '0.5' : '1'};display:flex;flex-direction:column;gap:8px;align-items:flex-start;padding:22px 24px;background:none;border:1px solid ${d.key === firstDiv.key ? '#2BD9CB' : 'rgba(255,255,255,0.12)'}">
          <input type="radio" name="division" value="${esc(d.key)}"${d.key === firstDiv.key ? ' checked' : ''}${d.soldOut ? ' disabled' : ''} class="sr-only">
          <span style="font-family:'Anton',sans-serif;font-size:22px;text-transform:uppercase">${esc(d.name)}</span>
          <span style="font-size:12px;letter-spacing:1px;text-transform:uppercase;color:${d.urgent ? '#2BD9CB' : '#7A807E'};font-weight:800">${esc(spotsLabel(d))}</span>
        </label>`).join('')}
      </div>
    </fieldset>
  </section>

  <section class="wrap-m split-r" style="padding-bottom:64px;display:grid;grid-template-columns:1.3fr 1fr;gap:48px;align-items:start">
    <div style="display:flex;flex-direction:column;gap:40px">
      <fieldset style="border:1px solid rgba(255,255,255,0.1);padding:28px;margin:0">
        <legend style="font-family:'Anton',sans-serif;font-size:22px;letter-spacing:1px;text-transform:uppercase;color:#9BA19E;padding:0 8px">Your Team</legend>
        <div class="split stack-sm" style="gap:16px">
          <label style="display:block"><span class="sr-only">Team name</span><input name="team" required placeholder="Team name" class="field"></label>
          <label style="display:block"><span class="sr-only">Captain full name</span><input name="captain" required placeholder="Captain full name" class="field" autocomplete="name"></label>
          <label style="display:block"><span class="sr-only">Captain email</span><input name="email" type="email" required placeholder="Captain email" class="field" autocomplete="email"></label>
          <label style="display:block"><span class="sr-only">Partner email</span><input name="partnerEmail" type="email" placeholder="Partner email (optional)" class="field"></label>
        </div>
      </fieldset>

      <div>
        <h2 style="margin:0 0 20px;font-family:'Anton',sans-serif;font-size:22px;letter-spacing:1px;text-transform:uppercase;color:#9BA19E">What's Included</h2>
        <div class="split stack-sm" style="gap:12px 32px">
          ${r.included.map((i) => `<div style="display:flex;gap:12px;font-size:14px;color:#C9CECC;padding:8px 0;border-bottom:1px solid rgba(255,255,255,0.06)"><span style="color:#2BD9CB;font-weight:800">✓</span>${esc(i)}</div>`).join('')}
        </div>
      </div>

      <div>
        <h2 style="margin:0 0 20px;font-family:'Anton',sans-serif;font-size:22px;letter-spacing:1px;text-transform:uppercase;color:#9BA19E">The Race Kit</h2>
        <div class="g3" style="gap:16px">
          ${r.kit.map((k) => `
          <div style="border:1px solid rgba(255,255,255,0.08)">
            ${ph(k.img, { fine: true, style: 'aspect-ratio:1;padding:10px;border:none', capStyle: 'font-size:10px' })}
            <div style="padding:14px;font-size:13px;font-weight:700;letter-spacing:0.5px;text-transform:uppercase">${esc(k.name)}</div>
          </div>`).join('')}
        </div>
      </div>

      <div style="border:1px solid rgba(255,255,255,0.1);padding:28px">
        <h3 style="margin:0 0 14px;font-family:'Anton',sans-serif;font-size:18px;letter-spacing:1px;text-transform:uppercase">Entry Terms</h3>
        <p style="margin:0;font-size:14px;line-height:1.7;color:#9BA19E">${esc(r.refundPolicy)} <a href="${ROUTES.rules}" style="color:#2BD9CB">Rules &amp; Regulations</a>.</p>
      </div>
    </div>

    <div class="sticky-col" style="position:sticky;top:104px;border:1px solid rgba(43,217,203,0.4);background:linear-gradient(180deg,rgba(0,103,100,0.1),transparent);padding:36px;display:flex;flex-direction:column;gap:20px">
      <h2 style="margin:0;font-family:'Anton',sans-serif;font-size:26px;text-transform:uppercase">Your Entry</h2>
      <div style="display:flex;flex-direction:column;gap:12px;border-top:1px solid rgba(255,255,255,0.1);border-bottom:1px solid rgba(255,255,255,0.1);padding:18px 0">
        <div style="display:flex;justify-content:space-between;gap:12px;font-size:14px;color:#C9CECC"><span>Level</span><span style="font-weight:800" data-sum="level">${esc(r.levels[0].name)}</span></div>
        <div style="display:flex;justify-content:space-between;gap:12px;font-size:14px;color:#C9CECC"><span>Division</span><span style="font-weight:800" data-sum="division">${esc(firstDiv.name)}</span></div>
        <div style="display:flex;justify-content:space-between;gap:12px;font-size:14px;color:#C9CECC"><span>Team entry (2 athletes)</span><span style="font-weight:800" data-sum="price">$${Number(r.levels[0].early)}</span></div>
        <div style="display:flex;justify-content:space-between;gap:12px;font-size:14px;color:#2BD9CB"><span>Early-bird saving</span><span style="font-weight:800">−<span data-sum="saving">$${Math.max(0, Number(r.levels[0].standard) - Number(r.levels[0].early))}</span></span></div>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:baseline">
        <span style="font-size:13px;letter-spacing:2px;text-transform:uppercase;color:#7A807E">Total</span>
        <span style="font-family:'Anton',sans-serif;font-size:44px;color:#2BD9CB" data-sum="total">$${Number(r.levels[0].early)}</span>
      </div>
      <label style="display:flex;gap:12px;font-size:13px;color:#9BA19E;line-height:1.6;cursor:pointer">
        <input type="checkbox" name="waiver" id="waiver" style="accent-color:#2BD9CB;margin-top:2px;width:18px;height:18px;flex-shrink:0">
        <span>I have read and accept the <a href="${ROUTES.rules}" style="color:#2BD9CB">athlete waiver</a>, assumption of risk, and terms &amp; conditions on behalf of my team.</span>
      </label>
      <details style="border:1px solid rgba(255,255,255,0.1);padding:0">
        <summary style="padding:12px 16px;font-size:12px;font-weight:800;letter-spacing:1.5px;text-transform:uppercase;color:#9BA19E;display:flex;justify-content:space-between;align-items:center">Read the waiver <span class="sign" aria-hidden="true" style="color:#2BD9CB"></span></summary>
        <p style="margin:0;padding:0 16px 16px;font-size:12.5px;line-height:1.7;color:#7A807E">${esc(r.waiver)}</p>
      </details>
      <button type="submit" id="register-btn" class="cta" style="font-size:15px;padding:18px;letter-spacing:2px" disabled>Register Team</button>
      <span style="font-size:12px;color:#7A807E;text-align:center" data-form-status role="status">Secure payment · Confirmation within minutes</span>
    </div>
  </section>
  </form>`;

  const body = `
  ${announcement}
  ${hero}
  ${open ? openFlow : `${notifyPanel}${levelCards}${divisionCards}${includedBlock}`}
  <style>.sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}</style>`;

  return page({
    title: open ? 'Register — POINTZERO' : 'Registration Opening Soon — POINTZERO',
    description: open
      ? `Team entry for POINTZERO, ${c.event.dateLong}.`
      : r.comingSoonBody,
    active: '',
    content: c,
    body,
    script: `<script>window.PZ_REG=${JSON.stringify({ open, waitlist: !!r.waitlistEnabled })};</script>`,
  });
};
