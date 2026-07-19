'use strict';
const { esc, ph, page, soonChip, ROUTES } = require('../lib/shell');

module.exports = (c) => {
  const h = c.home;

  const body = `
  <!-- HERO -->
  <section style="position:relative;min-height:92vh;min-height:92svh;box-sizing:border-box;padding-top:130px;display:flex;flex-direction:column;justify-content:flex-end;overflow:hidden">
    ${h.heroImage && h.heroImage.src
      ? `<picture>
          ${h.heroImage.srcMobile ? `<source media="(max-width:700px)" srcset="${esc(h.heroImage.srcMobile)}">` : ''}
          <img src="${esc(h.heroImage.src)}" alt="${esc(h.heroImage.alt || '')}" fetchpriority="high" decoding="async"
            style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:${esc(h.heroImage.position || 'center')}">
        </picture>`
      : `<div style="position:absolute;inset:0;background:repeating-linear-gradient(115deg,#101312 0 22px,#0C0E0E 22px 44px)"></div>
         <span class="ph-cap" style="position:absolute;top:40px;left:32px;max-width:260px;line-height:1.5">${esc(h.heroImage)}</span>`}
    <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(10,11,11,0.35) 0%,rgba(10,11,11,0.75) 60%,#0A0B0B 100%)"></div>
    <div aria-hidden="true" style="position:absolute;top:50%;left:50%;transform:translate(-50%,-60%);font-family:'Anton',sans-serif;font-size:clamp(200px,34vw,520px);font-style:italic;color:rgba(0,103,100,0.18);letter-spacing:-8px;line-height:1;user-select:none">.0</div>
    <div class="wrap" style="position:relative;width:100%;padding-bottom:64px;display:flex;flex-direction:column;gap:32px">
      <div style="display:flex;align-items:center;gap:14px">
        <span style="width:8px;height:8px;background:#2BD9CB;animation:pulse 1.6s infinite"></span>
        <span style="font-size:13px;font-weight:800;letter-spacing:3px;text-transform:uppercase;color:#2BD9CB">${esc(c.event.eyebrow)}</span>
      </div>
      <h1 style="margin:0;font-family:'Anton',sans-serif;font-size:clamp(56px,8.5vw,128px);line-height:0.95;letter-spacing:1px;text-transform:uppercase;max-width:1100px">${esc(h.h1a)}<br>${esc(h.h1b)}<span style="color:#2BD9CB">${esc(h.h1teal)}</span></h1>
      <p style="margin:0;font-size:clamp(16px,1.4vw,20px);line-height:1.6;color:#C9CECC;max-width:560px;text-wrap:pretty">${esc(h.sub)}</p>
      <div style="display:flex;align-items:flex-end;justify-content:space-between;gap:32px;flex-wrap:wrap">
        <div style="display:flex;gap:16px;flex-wrap:wrap">
          <a href="${ROUTES.register}" class="cta" style="font-size:15px;padding:18px 36px">Register Now</a>
          <a href="#trailer" class="cta-outline" style="font-size:15px;padding:18px 36px">▸ Watch Trailer</a>
        </div>
        <div class="countdown" style="display:flex;gap:2px;flex-wrap:wrap" data-countdown="${esc(c.event.raceStart)}" aria-label="Countdown to race day">
          ${[['days', 'Days'], ['hours', 'Hours'], ['min', 'Min'], ['sec', 'Sec']].map(([k, label]) => `
          <div style="background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);padding:14px 20px;min-width:78px;text-align:center">
            <div data-cd="${k}" style="font-family:'Anton',sans-serif;font-size:36px;line-height:1;color:#EDEFEE">--</div>
            <div style="font-size:10px;letter-spacing:2px;text-transform:uppercase;color:#7A807E;margin-top:6px">${label}</div>
          </div>`).join('')}
        </div>
      </div>
    </div>
  </section>

  <!-- MARQUEE -->
  <div style="border-top:1px solid rgba(255,255,255,0.08);border-bottom:1px solid rgba(255,255,255,0.08);overflow:hidden;background:#060707;padding:16px 0">
    <div class="marquee" style="gap:48px">
      ${[...h.marquee, ...h.marquee].map((m) => `<span style="font-family:'Anton',sans-serif;font-size:20px;letter-spacing:3px;text-transform:uppercase;color:#3C423F;display:flex;align-items:center;gap:48px">${esc(m)} <span style="color:#006764">///</span></span>`).join('')}
    </div>
  </div>

  <!-- ABOUT -->
  <section class="wrap split" style="padding-top:128px;padding-bottom:128px;gap:80px;align-items:center">
    <div style="display:flex;flex-direction:column;gap:28px">
      <span style="font-size:13px;font-weight:800;letter-spacing:3px;text-transform:uppercase;color:#2BD9CB">${esc(h.aboutEyebrow)}</span>
      <h2 style="margin:0;font-family:'Anton',sans-serif;font-size:clamp(40px,4.5vw,68px);line-height:1;text-transform:uppercase">Run. Lift.<br>Repeat. <span style="color:#006764">Together.</span></h2>
      <p style="margin:0;font-size:17px;line-height:1.8;color:#C9CECC;text-wrap:pretty">${esc(h.aboutBody)}</p>
      <div style="display:flex;gap:0;border:1px solid rgba(255,255,255,0.1)">
        ${h.formula.map((f) => `
        <div style="flex:1;padding:20px;border-right:1px solid rgba(255,255,255,0.1);text-align:center">
          <div style="font-family:'Anton',sans-serif;font-size:18px;letter-spacing:1px;text-transform:uppercase;color:#EDEFEE">${esc(f.t)}</div>
          <div style="font-size:12px;color:#7A807E;margin-top:4px">${esc(f.s)}</div>
        </div>`).join('')}
      </div>
      <a href="${ROUTES.about}" style="font-size:13px;font-weight:800;letter-spacing:2px;text-transform:uppercase;color:#2BD9CB;display:flex;align-items:center;gap:8px">The full story →</a>
    </div>
    <div style="position:relative">
      ${ph(h.aboutImage, { style: 'aspect-ratio:4/5;padding:20px', capStyle: 'font-size:12px' })}
      <div style="position:absolute;top:-24px;left:-24px;background:#006764;color:#EDEFEE;padding:20px 24px">
        <div style="font-family:'Anton',sans-serif;font-size:34px;line-height:1">2×</div>
        <div style="font-size:11px;letter-spacing:1.5px;text-transform:uppercase;margin-top:4px">Athletes per team</div>
      </div>
    </div>
  </section>

  <!-- EVENT HIGHLIGHTS -->
  <section style="background:#060707;border-top:1px solid rgba(255,255,255,0.08)">
    <div class="wrap" style="padding-top:112px;padding-bottom:112px">
      <div style="display:flex;justify-content:space-between;align-items:flex-end;gap:32px;margin-bottom:56px;flex-wrap:wrap">
        <h2 style="margin:0;font-family:'Anton',sans-serif;font-size:clamp(36px,4vw,60px);text-transform:uppercase;line-height:1">Event <span style="color:#2BD9CB">Highlights</span></h2>
        <a href="${ROUTES.raceInfo}" class="link-mute" style="font-size:13px;font-weight:800;letter-spacing:2px;text-transform:uppercase">All race information →</a>
      </div>
      <div class="g3 hair">
        ${h.highlights.map((x) => `
        <div class="cell hov-bg" style="padding:36px 32px;display:flex;flex-direction:column;gap:10px;min-height:150px">
          <span style="font-size:11px;font-weight:800;letter-spacing:2.5px;text-transform:uppercase;color:#2BD9CB">${esc(x.label)}</span>
          <span style="font-family:'Anton',sans-serif;font-size:clamp(26px,2.4vw,38px);line-height:1.05;text-transform:uppercase;color:#EDEFEE">${esc(x.value)}</span>
          <span style="font-size:13px;color:#7A807E">${esc(x.sub)}</span>
        </div>`).join('')}
      </div>
    </div>
  </section>

  <!-- CATEGORIES -->
  <section class="wrap" style="padding-top:128px;padding-bottom:128px">
    <div style="display:flex;justify-content:space-between;align-items:flex-end;gap:32px;margin-bottom:56px;flex-wrap:wrap">
      <div>
        <span style="font-size:13px;font-weight:800;letter-spacing:3px;text-transform:uppercase;color:#2BD9CB">Race Categories</span>
        <h2 style="margin:12px 0 0;font-family:'Anton',sans-serif;font-size:clamp(36px,4vw,60px);text-transform:uppercase;line-height:1">Pick Your Division</h2>
      </div>
      <a href="${ROUTES.categories}" class="link-mute" style="font-size:13px;font-weight:800;letter-spacing:2px;text-transform:uppercase">Compare divisions →</a>
    </div>
    <div class="g3" style="gap:24px">
      ${h.categories.map((cat) => `
      <a href="${ROUTES.categories}" class="ph hov-teal" style="position:relative;display:flex;flex-direction:column;justify-content:flex-end;aspect-ratio:3/4;padding:28px;overflow:hidden">
        ${cat.img && cat.img.src
          ? `<img src="${esc(cat.img.src)}" alt="${esc(cat.img.alt || '')}" loading="lazy" decoding="async" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">
             <span style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(10,11,11,0.15),rgba(10,11,11,0.85))"></span>`
          : `<span class="ph-cap" style="position:absolute;top:20px;left:24px">${esc(cat.img)}</span>`}
        <span aria-hidden="true" style="position:absolute;top:20px;right:24px;font-family:'Anton',sans-serif;font-size:52px;color:rgba(0,103,100,0.55);line-height:1">${esc(cat.num)}</span>
        <div style="position:relative;display:flex;flex-direction:column;gap:8px">
          <span class="card-title" style="font-family:'Anton',sans-serif;font-size:32px;text-transform:uppercase;line-height:1">${esc(cat.name)}</span>
          <span style="font-size:13px;color:#9BA19E;line-height:1.5">${esc(cat.desc)}</span>
        </div>
      </a>`).join('')}
    </div>
    <div style="display:flex;gap:24px;margin-top:32px;flex-wrap:wrap">
      <div style="flex:1;min-width:min(320px,100%);border:1px solid rgba(255,255,255,0.1);padding:28px 32px;display:flex;justify-content:space-between;align-items:center;gap:20px">
        <div><div style="font-family:'Anton',sans-serif;font-size:22px;text-transform:uppercase">Mass Participation</div><div style="font-size:13px;color:#7A807E;margin-top:6px">Open to everyone. Finish strong, earn the medal.</div></div>
        <span style="font-size:11px;font-weight:800;letter-spacing:2px;text-transform:uppercase;color:#062421;background:#EDEFEE;padding:8px 14px;white-space:nowrap">Open</span>
      </div>
      <div style="flex:1;min-width:min(320px,100%);border:1px solid rgba(43,217,203,0.4);padding:28px 32px;display:flex;justify-content:space-between;align-items:center;gap:20px">
        <div><div style="font-family:'Anton',sans-serif;font-size:22px;text-transform:uppercase;color:#2BD9CB">Elite</div><div style="font-size:13px;color:#7A807E;margin-top:6px">Heavier loads, faster heats, cash prize podium.</div></div>
        <span style="font-size:11px;font-weight:800;letter-spacing:2px;text-transform:uppercase;color:#062421;background:#2BD9CB;padding:8px 14px;white-space:nowrap">$ Prizes</span>
      </div>
    </div>
  </section>

  <!-- WHY / PILLARS -->
  <section style="background:#006764;color:#EDEFEE">
    <div class="wrap" style="padding-top:112px;padding-bottom:112px">
      <h2 style="margin:0 0 12px;font-family:'Anton',sans-serif;font-size:clamp(36px,4vw,60px);text-transform:uppercase;line-height:1">Why Pointzero</h2>
      <p style="margin:0 0 56px;font-size:16px;color:rgba(237,239,238,0.75);max-width:520px">Six qualities. One race that tests them all.</p>
      <div class="g6" style="gap:2px;background:rgba(255,255,255,0.15)">
        ${h.pillars.map((p) => `
        <div class="hov-green" style="background:#006764;padding:32px 20px;display:flex;flex-direction:column;gap:14px;min-height:170px">
          <span style="font-family:'Anton',sans-serif;font-size:26px;color:rgba(237,239,238,0.4)">${esc(p.icon)}</span>
          <span style="font-family:'Anton',sans-serif;font-size:20px;letter-spacing:1px;text-transform:uppercase">${esc(p.name)}</span>
          <span style="font-size:12.5px;line-height:1.55;color:rgba(237,239,238,0.75)">${esc(p.desc)}</span>
        </div>`).join('')}
      </div>
    </div>
  </section>

  <!-- RACE EXPERIENCE -->
  <section class="wrap" style="padding-top:128px;padding-bottom:128px">
    <span style="font-size:13px;font-weight:800;letter-spacing:3px;text-transform:uppercase;color:#2BD9CB">${esc(h.disciplinesEyebrow)}</span>
    <h2 style="margin:12px 0 20px;font-family:'Anton',sans-serif;font-size:clamp(36px,4vw,60px);text-transform:uppercase;line-height:1">${esc(h.disciplinesTitle)}</h2>
    <p style="margin:0 0 56px;font-size:16px;line-height:1.8;color:#C9CECC;max-width:720px;text-wrap:pretty">${esc(h.disciplinesLead)}</p>
    <div style="display:flex;flex-direction:column">
      ${h.disciplines.map((st) => `
      <div class="hov-row fmt-row" style="display:grid;grid-template-columns:120px 1fr 1fr;gap:32px;align-items:center;padding:32px 0;border-top:1px solid rgba(255,255,255,0.1)">
        <span style="font-family:'Anton',sans-serif;font-size:44px;color:${esc(st.numColor)};line-height:1">${esc(st.num)}</span>
        <div>
          <div style="font-family:'Anton',sans-serif;font-size:clamp(24px,2.4vw,36px);text-transform:uppercase;line-height:1.05">${esc(st.name)}</div>
          <div style="font-size:14px;color:#7A807E;margin-top:8px">${esc(st.desc)}</div>
        </div>
        ${ph(st.img, { fine: true, style: 'height:88px;align-items:center;padding:0 16px;border-color:rgba(255,255,255,0.07)', capStyle: 'font-size:11px' })}
      </div>`).join('')}
    </div>
    <div style="margin-top:40px;display:flex;align-items:center;gap:16px;flex-wrap:wrap">
      ${soonChip('Revealed soon')}
      <span style="font-size:14px;color:#9BA19E">${esc(h.disciplinesNote)}</span>
      <a href="${ROUTES.course}" style="font-size:13px;font-weight:800;letter-spacing:2px;text-transform:uppercase;color:#2BD9CB">The course →</a>
    </div>
  </section>

  <!-- EVENT VILLAGE -->
  <section style="background:#060707;border-top:1px solid rgba(255,255,255,0.08)">
    <div class="wrap" style="padding-top:112px;padding-bottom:112px">
      <div class="split-r" style="display:grid;grid-template-columns:1fr 1.4fr;gap:64px;align-items:start">
        <div class="sticky-col" style="position:sticky;top:120px;display:flex;flex-direction:column;gap:24px">
          <span style="font-size:13px;font-weight:800;letter-spacing:3px;text-transform:uppercase;color:#2BD9CB">More Than a Race</span>
          <h2 style="margin:0;font-family:'Anton',sans-serif;font-size:clamp(36px,4vw,60px);text-transform:uppercase;line-height:1">The Event Village</h2>
          <p style="margin:0;font-size:16px;line-height:1.75;color:#C9CECC">${esc(h.villageLead)}</p>
          <a href="${ROUTES.village}" style="font-size:13px;font-weight:800;letter-spacing:2px;text-transform:uppercase;color:#2BD9CB">Plan your day →</a>
        </div>
        <div class="g2" style="gap:20px">
          ${h.village.map((v) => `
          <div class="hov-teal" style="border:1px solid rgba(255,255,255,0.08);background:#0A0B0B">
            ${ph(v.img, { fine: true, style: 'aspect-ratio:16/9;padding:12px;border:none', capStyle: 'font-size:10px' })}
            <div style="padding:18px 20px">
              <div style="font-family:'Anton',sans-serif;font-size:18px;letter-spacing:0.5px;text-transform:uppercase">${esc(v.name)}</div>
              <div style="font-size:13px;color:#7A807E;margin-top:6px">${esc(v.desc)}</div>
            </div>
          </div>`).join('')}
        </div>
      </div>
    </div>
  </section>

  <!-- COMMUNITY -->
  <section class="wrap" style="padding-top:128px;padding-bottom:128px">
    <div style="display:flex;justify-content:space-between;align-items:flex-end;gap:32px;margin-bottom:56px;flex-wrap:wrap">
      <div>
        <span style="font-size:13px;font-weight:800;letter-spacing:3px;text-transform:uppercase;color:#2BD9CB">Train With Us</span>
        <h2 style="margin:12px 0 0;font-family:'Anton',sans-serif;font-size:clamp(36px,4vw,60px);text-transform:uppercase;line-height:1">The Community</h2>
      </div>
      <a href="${ROUTES.training}" class="link-mute" style="font-size:13px;font-weight:800;letter-spacing:2px;text-transform:uppercase">Training &amp; community →</a>
    </div>
    <p style="margin:-24px 0 48px;font-size:16px;line-height:1.8;color:#C9CECC;max-width:720px;text-wrap:pretty">${esc(h.communityLead)}</p>
    <div class="g4" style="gap:20px">
      ${h.community.map((x) => `
      <a href="${ROUTES.training}" class="hov-teal" style="display:flex;flex-direction:column;border:1px solid rgba(255,255,255,0.08)">
        ${ph(x.img, { fine: true, style: 'aspect-ratio:1;padding:12px;border:none', capStyle: 'font-size:10px' })}
        <div style="padding:18px 20px">
          <div class="card-title" style="font-family:'Anton',sans-serif;font-size:17px;text-transform:uppercase">${esc(x.name)}</div>
          <div style="font-size:13px;color:#7A807E;margin-top:6px">${esc(x.desc)}</div>
        </div>
      </a>`).join('')}
    </div>
  </section>

  <!-- SPONSORS -->
  <section style="border-top:1px solid rgba(255,255,255,0.08);background:#060707;padding:64px 0;overflow:hidden">
    <div class="wrap" style="padding-bottom:40px;display:flex;justify-content:space-between;align-items:center;gap:24px;flex-wrap:wrap">
      <span style="font-size:13px;font-weight:800;letter-spacing:3px;text-transform:uppercase;color:#7A807E">Powered By</span>
      <a href="${ROUTES.sponsors}" class="link-mute" style="font-size:13px;font-weight:800;letter-spacing:2px;text-transform:uppercase">Become a partner →</a>
    </div>
    ${(c.sponsors.marquee && c.sponsors.marquee.length) ? `
    <div class="marquee marquee-slow" style="gap:2px">
      ${[...c.sponsors.marquee, ...c.sponsors.marquee].map((s) => `
      <div style="width:220px;height:90px;background:#0A0B0B;border:1px solid rgba(255,255,255,0.06);display:flex;align-items:center;justify-content:center;margin-right:2px;flex-shrink:0">
        ${s && s.src
          ? `<img src="${esc(s.src)}" alt="${esc(s.alt || '')}" loading="lazy" decoding="async" style="max-width:70%;max-height:60%;object-fit:contain">`
          : `<span class="ph-cap">${esc(s)}</span>`}
      </div>`).join('')}
    </div>` : `
    <div class="wrap g4 hair">
      ${c.sponsors.groups.map((g) => `
      <div class="cell-alt hov-bg" style="padding:28px 24px;min-height:130px;display:flex;flex-direction:column;gap:12px">
        <span style="font-family:'Anton',sans-serif;font-size:19px;text-transform:uppercase;line-height:1.15;color:#EDEFEE">${esc(g.name)}</span>
        <span style="font-size:12.5px;line-height:1.6;color:#7A807E">${esc(g.note)}</span>
      </div>`).join('')}
    </div>`}
  </section>

  <!-- FINAL CTA -->
  <section style="position:relative;padding:160px 32px;text-align:center;overflow:hidden">
    <div style="position:absolute;inset:0;background:repeating-linear-gradient(115deg,#0E1111 0 22px,#0A0C0C 22px 44px)"></div>
    <div style="position:absolute;inset:0;background:radial-gradient(ellipse at 50% 100%,rgba(0,103,100,0.35),transparent 65%)"></div>
    <div style="position:relative;display:flex;flex-direction:column;align-items:center;gap:28px">
      <h2 style="margin:0;font-family:'Anton',sans-serif;font-size:clamp(44px,6vw,96px);text-transform:uppercase;line-height:1.02">Challenge Yourself.<br>Compete Together.<br><span style="color:#2BD9CB">Start at Pointzero.</span></h2>
      <p style="margin:0;font-size:16px;line-height:1.8;color:#C9CECC;max-width:680px;text-wrap:pretty">${esc(h.ctaLead)}</p>
      <a href="${ROUTES.register}" class="cta" style="font-size:16px;padding:20px 48px;letter-spacing:2px;clip-path:polygon(12px 0,100% 0,calc(100% - 12px) 100%,0 100%)">${c.registration.open ? 'Register Now' : 'Notify Me When Entries Open'}</a>
      <span style="font-size:13px;color:#7A807E;letter-spacing:1px">${esc(c.event.footerByline)}</span>
    </div>
  </section>`;

  return page({
    title: 'POINTZERO by Beirut Marathon — Every Athlete Starts Somewhere',
    description: h.sub,
    active: 'home',
    content: c,
    body,
  });
};
