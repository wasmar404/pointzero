'use strict';
const { esc, ph, page, soonPanel } = require('../lib/shell');

module.exports = (c) => {
  const m = c.merch;
  const visible = c.products.filter((p) => !p.hidden);
  const cats = m.categories.filter((k) => k === 'All' || visible.some((p) => p.cat === k));

  const card = (p) => {
    const soldOut = Number(p.inventory) <= 0;
    return `
    <div class="hov-teal" data-tag="${esc(p.cat)}" style="border:1px solid rgba(255,255,255,0.08);display:flex;flex-direction:column">
      <button type="button" data-product="${Number(p.id)}" style="all:unset;cursor:pointer;position:relative;aspect-ratio:1;background:repeating-linear-gradient(115deg,#111414 0 16px,#0D0F0F 16px 32px);display:flex;align-items:flex-end;padding:14px;box-sizing:border-box" aria-label="View ${esc(p.name)}">
        ${p.badge ? `<span style="position:absolute;top:12px;left:12px;font-size:10px;font-weight:800;letter-spacing:1.5px;text-transform:uppercase;background:#2BD9CB;color:#062421;padding:5px 10px">${esc(p.badge)}</span>` : ''}
        ${soldOut ? `<span style="position:absolute;top:12px;right:12px;font-size:10px;font-weight:800;letter-spacing:1.5px;text-transform:uppercase;background:rgba(255,255,255,0.12);color:#C9CECC;padding:5px 10px">Sold Out</span>` : ''}
        <span class="ph-cap" style="font-size:10px">${esc(p.img)}</span>
      </button>
      <div style="padding:18px 20px;display:flex;flex-direction:column;gap:6px">
        <span style="font-size:14px;font-weight:700;letter-spacing:0.3px">${esc(p.name)}</span>
        <span style="font-size:12px;color:#7A807E">${esc(p.cat)}</span>
        <span style="font-size:15px;font-weight:800;color:#2BD9CB">$${Number(p.price)}</span>
      </div>
    </div>`;
  };

  const body = `
  <section style="position:relative;padding:96px 0 64px;overflow:hidden">
    <div style="position:absolute;inset:0;background:radial-gradient(ellipse at 80% 20%,rgba(0,103,100,0.3),transparent 55%)"></div>
    <div class="wrap split" style="position:relative;gap:64px;align-items:center">
      <div>
        <span style="font-size:13px;font-weight:800;letter-spacing:3px;text-transform:uppercase;color:#2BD9CB">Official Merchandise</span>
        <h1 style="margin:16px 0 0;font-family:'Anton',sans-serif;font-size:clamp(48px,6vw,92px);line-height:0.95;text-transform:uppercase">Wear the <span style="color:#2BD9CB">Start Line</span></h1>
        <p style="margin:20px 0 0;font-size:16px;line-height:1.7;color:#C9CECC;max-width:460px">${esc(m.lead)}</p>
        ${visible.length ? `
        <div style="display:flex;gap:12px;margin-top:28px">
          <button type="button" data-open-cart class="cta-outline" style="font-size:13px;padding:14px 26px">Cart (<span data-cart-count>0</span>)</button>
        </div>` : ''}
      </div>
      ${ph(m.heroImage, { style: 'aspect-ratio:4/3;padding:20px' })}
    </div>
  </section>

  ${!visible.length ? `
  <section class="wrap" style="padding-top:32px;padding-bottom:112px">
    ${soonPanel({
      title: m.emptyTitle,
      body: m.emptyBody,
      cta: `<form data-newsletter style="display:flex;gap:0;width:100%;max-width:420px">
              <label for="shop-email" class="sr-only" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">Email address</label>
              <input id="shop-email" name="email" type="email" required placeholder="Email address" class="field" style="flex:1;border-right:none;padding:16px">
              <button type="submit" class="cta" style="clip-path:none;font-size:13px;letter-spacing:1.5px;padding:0 24px">Notify Me</button>
            </form>`,
    })}
  </section>` : `
  <section class="wrap" style="padding-top:32px;padding-bottom:112px">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:24px;margin-bottom:32px;flex-wrap:wrap">
      <div style="display:flex;gap:8px;flex-wrap:wrap" data-filters="shop">
        ${cats.map((k, i) => `<button type="button" data-filter="${esc(k)}" aria-pressed="${i === 0}" style="cursor:pointer;font-size:12px;font-weight:800;letter-spacing:1.5px;text-transform:uppercase;padding:11px 18px;border:1px solid ${i === 0 ? '#2BD9CB' : 'rgba(255,255,255,0.15)'};background:${i === 0 ? '#2BD9CB' : 'none'};color:${i === 0 ? '#062421' : '#C9CECC'}">${esc(k)}</button>`).join('')}
      </div>
      <span style="font-size:13px;color:#7A807E"><span data-product-count>${visible.length}</span> products</span>
    </div>
    <div class="g4" style="gap:20px" data-filter-target="shop" data-count-target="product">
      ${visible.map(card).join('')}
    </div>
  </section>`}

  <!-- Product detail (native dialog) -->
  <dialog id="product-dialog" style="padding:0;border:1px solid rgba(255,255,255,0.12);background:#101212;color:#EDEFEE;max-width:1000px;width:calc(100% - 64px);max-height:88vh;overflow:auto">
    <div class="detail-modal" style="display:grid;grid-template-columns:1fr 1fr;position:relative">
      <button type="button" data-close-dialog style="position:absolute;top:16px;right:20px;background:none;border:none;color:#9BA19E;font-size:22px;cursor:pointer;z-index:2;width:44px;height:44px" aria-label="Close">✕</button>
      <div style="padding:24px;display:flex;flex-direction:column;gap:12px">
        <div class="ph" style="aspect-ratio:1;background:repeating-linear-gradient(115deg,#161a19 0 16px,#111414 16px 32px);display:flex;align-items:flex-end;padding:14px;border:none">
          <span class="ph-cap" style="font-size:10px" data-d="img"></span>
        </div>
        <div class="g4" style="gap:10px">
          ${['[ front ]', '[ back ]', '[ detail ]', '[ on model ]'].map((t) => `
          <div style="aspect-ratio:1;background:repeating-linear-gradient(115deg,#161a19 0 10px,#111414 10px 20px);border:1px solid rgba(255,255,255,0.1);display:flex;align-items:center;justify-content:center"><span class="ph-cap" style="font-size:9px">${esc(t)}</span></div>`).join('')}
        </div>
      </div>
      <div style="padding:40px 40px 32px;display:flex;flex-direction:column;gap:18px">
        <span style="font-size:11px;font-weight:800;letter-spacing:2px;text-transform:uppercase;color:#2BD9CB" data-d="cat"></span>
        <h2 style="margin:0;font-family:'Anton',sans-serif;font-size:34px;text-transform:uppercase;line-height:1.05" data-d="name"></h2>
        <span style="font-family:'Anton',sans-serif;font-size:30px;color:#2BD9CB" data-d="price"></span>
        <p style="margin:0;font-size:14px;line-height:1.7;color:#9BA19E" data-d="desc"></p>
        <div>
          <div style="font-size:12px;font-weight:800;letter-spacing:1.5px;text-transform:uppercase;color:#9BA19E;margin-bottom:10px">Size</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap" data-sizes></div>
        </div>
        <div>
          <div style="font-size:12px;font-weight:800;letter-spacing:1.5px;text-transform:uppercase;color:#9BA19E;margin-bottom:10px">Color</div>
          <div style="display:flex;gap:10px" data-colors></div>
        </div>
        <span style="font-size:12px;font-weight:700;letter-spacing:1px;text-transform:uppercase" data-d="stock"></span>
        <button type="button" data-add-cart class="cta" style="font-size:14px;padding:17px;letter-spacing:2px">Add to Cart</button>
      </div>
    </div>
  </dialog>

  <!-- Cart drawer -->
  <dialog id="cart-dialog" class="drawer" aria-label="Your cart">
    <div class="cart-drawer" style="width:420px;max-width:100vw;height:100%;background:#101212;border-left:1px solid rgba(255,255,255,0.1);display:flex;flex-direction:column">
      <div style="display:flex;justify-content:space-between;align-items:center;padding:24px 28px;border-bottom:1px solid rgba(255,255,255,0.1)">
        <span style="font-family:'Anton',sans-serif;font-size:22px;text-transform:uppercase">Your Cart (<span data-cart-count>0</span>)</span>
        <button type="button" data-close-dialog style="background:none;border:none;color:#9BA19E;font-size:22px;cursor:pointer;width:44px;height:44px" aria-label="Close cart">✕</button>
      </div>
      <div style="flex:1;overflow-y:auto;padding:20px 28px;display:flex;flex-direction:column;gap:16px" data-cart-items></div>
      <div style="padding:24px 28px;border-top:1px solid rgba(255,255,255,0.1);display:flex;flex-direction:column;gap:14px">
        <div style="display:flex;justify-content:space-between;font-size:15px"><span style="color:#9BA19E">Subtotal</span><span style="font-weight:800;color:#2BD9CB" data-cart-total>$0</span></div>
        <button type="button" data-checkout class="cta cta-sm" style="font-size:14px;padding:16px;letter-spacing:2px">Checkout</button>
        <span data-cart-status role="status" style="font-size:12px;color:#7A807E;text-align:center"></span>
      </div>
    </div>
  </dialog>
  <style>
    dialog::backdrop { background: rgba(0,0,0,0.7); }
    dialog.drawer { padding:0; border:none; background:none; margin:0 0 0 auto; height:100vh; max-height:100vh; width:auto; max-width:100vw; }
    dialog.drawer::backdrop { background: rgba(0,0,0,0.6); }
  </style>`;

  return page({
    title: 'Official Merchandise — POINTZERO',
    description: m.lead,
    active: '',
    content: c,
    body,
    script: `<script>window.PZ_PRODUCTS=${JSON.stringify(visible.map((p) => ({
      id: p.id, name: p.name, cat: p.cat, price: p.price, img: p.img, desc: p.desc,
      colors: p.colors, stock: Number(p.inventory),
    })))};</script>`,
  });
};
