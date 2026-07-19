/* POINTZERO — public site behaviour. No framework: every widget is a small
   progressive enhancement over markup that already renders without JS. */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var money = function (n) { return '$' + Number(n).toLocaleString('en-US'); };

  /* ---------- nav: mobile drawer + dropdowns (one open at a time) ---------- */
  var toggle = $('#nav-toggle');
  var links = $('#nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });
  }
  $$('.nav-item').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var was = btn.getAttribute('aria-expanded') === 'true';
      $$('.nav-item').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
      btn.setAttribute('aria-expanded', String(!was));
    });
  });
  document.addEventListener('click', function () {
    $$('.nav-item').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') $$('.nav-item').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
  });

  /* ---------- countdown ---------- */
  var cd = $('[data-countdown]');
  if (cd) {
    var target = new Date(cd.getAttribute('data-countdown')).getTime();
    var cells = {
      days: $('[data-cd="days"]', cd), hours: $('[data-cd="hours"]', cd),
      min: $('[data-cd="min"]', cd), sec: $('[data-cd="sec"]', cd),
    };
    var pad = function (n) { return String(n).padStart(2, '0'); };
    var tick = function () {
      var d = Math.max(0, target - Date.now());
      var days = Math.floor(d / 86400000); d -= days * 86400000;
      var hrs = Math.floor(d / 3600000); d -= hrs * 3600000;
      var min = Math.floor(d / 60000); d -= min * 60000;
      cells.days.textContent = pad(days);
      cells.hours.textContent = pad(hrs);
      cells.min.textContent = pad(min);
      cells.sec.textContent = pad(Math.floor(d / 1000));
      if (target - Date.now() <= 0) clearInterval(timer);
    };
    tick();
    var timer = setInterval(tick, 1000);
  }

  /* ---------- filters (Gallery, Shop) ---------- */
  $$('[data-filters]').forEach(function (bar) {
    var name = bar.getAttribute('data-filters');
    var target = $('[data-filter-target="' + name + '"]');
    if (!target) return;
    var items = $$('[data-tag]', target);
    var counter = $('[data-product-count]');

    bar.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-filter]');
      if (!btn) return;
      var pick = btn.getAttribute('data-filter');

      $$('[data-filter]', bar).forEach(function (b) {
        var on = b === btn;
        b.setAttribute('aria-pressed', String(on));
        b.style.borderColor = on ? '#2BD9CB' : 'rgba(255,255,255,0.15)';
        b.style.background = on ? '#2BD9CB' : 'none';
        b.style.color = on ? '#062421' : '#C9CECC';
      });

      var shown = 0;
      items.forEach(function (el) {
        var on = pick === 'All' || el.getAttribute('data-tag') === pick;
        // FAQ groups are <details>; keep only the picked tab's questions in flow.
        el.style.display = on ? '' : 'none';
        if (on) shown++;
      });
      if (counter) counter.textContent = String(shown);
      // FAQ: open the first question of the newly shown tab.
      var first = items.filter(function (el) { return el.style.display !== 'none' && el.tagName === 'DETAILS'; })[0];
      if (first) {
        items.forEach(function (el) { if (el.tagName === 'DETAILS') el.open = false; });
        first.open = true;
      }
    });
  });

  /* ---------- registration ---------- */
  var regForm = $('#register-form');
  if (regForm) {
    var btn = $('#register-btn');
    var waiver = $('#waiver');
    var status = $('[data-form-status]', regForm);
    var isOpen = !(window.PZ_REG && window.PZ_REG.open === false);

    var paint = function () {
      var level = $('input[name="level"]:checked', regForm);
      var div = $('input[name="division"]:checked', regForm);
      var levelBox = level && level.closest('[data-level]');
      var divBox = div && div.closest('[data-division]');

      $$('[data-level]', regForm).forEach(function (el) {
        var on = el === levelBox;
        el.style.borderColor = on ? '#2BD9CB' : 'rgba(255,255,255,0.12)';
        el.style.background = on ? 'linear-gradient(180deg,rgba(0,103,100,0.15),transparent)' : '#0A0B0B';
        var chip = $('[data-selected-chip]', el);
        if (chip) chip.style.visibility = on ? 'visible' : 'hidden';
      });
      $$('[data-division]', regForm).forEach(function (el) {
        el.style.borderColor = el === divBox ? '#2BD9CB' : 'rgba(255,255,255,0.12)';
      });

      if (!levelBox) return;
      var price = Number(levelBox.getAttribute('data-price'));
      var was = Number(levelBox.getAttribute('data-was'));
      $('[data-sum="level"]').textContent = levelBox.getAttribute('data-name');
      $('[data-sum="division"]').textContent = divBox ? divBox.getAttribute('data-name') : '—';
      $('[data-sum="price"]').textContent = money(price);
      $('[data-sum="saving"]').textContent = money(was - price);
      $('[data-sum="total"]').textContent = money(price);
    };

    regForm.addEventListener('change', function () {
      paint();
      if (isOpen) btn.disabled = !waiver.checked;
    });
    paint();
    if (isOpen) btn.disabled = !waiver.checked;

    regForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (isOpen && !waiver.checked) return;
      if (!regForm.checkValidity()) { regForm.reportValidity(); return; }

      var fd = new FormData(regForm);
      var levelBox = $('input[name="level"]:checked', regForm).closest('[data-level]');
      btn.disabled = true;
      status.textContent = 'Submitting…';

      fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          team: fd.get('team'), captain: fd.get('captain'), email: fd.get('email'),
          partnerEmail: fd.get('partnerEmail'), level: fd.get('level'), division: fd.get('division'),
          price: Number(levelBox.getAttribute('data-price')), waitlist: !isOpen,
        }),
      }).then(function (r) { return r.json(); }).then(function (res) {
        if (!res.ok) throw new Error(res.error || 'Registration failed');
        btn.textContent = isOpen ? 'Team Registered ✓' : 'On the Waitlist ✓';
        btn.style.background = '#EDEFEE';
        status.textContent = 'Confirmation sent to ' + fd.get('email') + ' · Ref ' + res.ref;
      }).catch(function (err) {
        btn.disabled = false;
        status.textContent = err.message;
        status.style.color = '#E36A5C';
      });
    });
  }

  /* ---------- shop: cart + product detail ---------- */
  var productDialog = $('#product-dialog');
  if (productDialog) {
    var PRODUCTS = window.PZ_PRODUCTS || [];
    var SIZES = ['XS', 'S', 'M', 'L', 'XL'];
    var cartDialog = $('#cart-dialog');
    var current = null, size = 'M', color = 0;

    var cart = [];
    try { cart = JSON.parse(localStorage.getItem('pz_cart') || '[]'); } catch (e) { cart = []; }
    var saveCart = function () { try { localStorage.setItem('pz_cart', JSON.stringify(cart)); } catch (e) {} };

    var renderCart = function () {
      $$('[data-cart-count]').forEach(function (el) { el.textContent = String(cart.length); });
      var box = $('[data-cart-items]');
      var total = cart.reduce(function (a, b) { return a + b.price; }, 0);
      $('[data-cart-total]').textContent = money(total);
      if (!cart.length) {
        box.innerHTML = '<p style="color:#7A807E;font-size:14px;text-align:center;margin-top:40px">Your cart is empty.</p>';
        return;
      }
      box.innerHTML = cart.map(function (it, i) {
        return '<div style="display:grid;grid-template-columns:64px 1fr auto;gap:14px;align-items:center;border-bottom:1px solid rgba(255,255,255,0.07);padding-bottom:16px">'
          + '<div style="width:64px;height:64px;background:repeating-linear-gradient(115deg,#191d1c 0 10px,#141716 10px 20px)"></div>'
          + '<div><div style="font-size:14px;font-weight:700">' + it.name + '</div>'
          + '<div style="font-size:12px;color:#7A807E;margin-top:2px">' + it.meta + '</div></div>'
          + '<div style="text-align:right"><div style="font-size:14px;font-weight:800;color:#2BD9CB">' + money(it.price) + '</div>'
          + '<button type="button" data-remove="' + i + '" style="background:none;border:none;color:#7A807E;font-size:11px;cursor:pointer;letter-spacing:1px;text-transform:uppercase;margin-top:4px">Remove</button></div></div>';
      }).join('');
    };

    var openDetail = function (id) {
      current = PRODUCTS.filter(function (p) { return p.id === id; })[0];
      if (!current) return;
      size = 'M'; color = 0;
      var soldOut = current.stock <= 0;
      $('[data-d="img"]', productDialog).textContent = current.img;
      $('[data-d="cat"]', productDialog).textContent = current.cat;
      $('[data-d="name"]', productDialog).textContent = current.name;
      $('[data-d="price"]', productDialog).textContent = money(current.price);
      $('[data-d="desc"]', productDialog).textContent = current.desc;
      var stock = $('[data-d="stock"]', productDialog);
      stock.textContent = soldOut ? 'Sold out — available after race day' : 'In stock — ships in 2–4 days';
      stock.style.color = soldOut ? '#E36A5C' : '#2BD9CB';

      $('[data-sizes]', productDialog).innerHTML = SIZES.map(function (s) {
        return '<button type="button" data-size="' + s + '" style="cursor:pointer;font-size:13px;font-weight:800;min-width:46px;min-height:44px;padding:11px 0;border:1px solid ' + (s === size ? '#2BD9CB' : 'rgba(255,255,255,0.15)') + ';background:' + (s === size ? '#2BD9CB' : 'none') + ';color:' + (s === size ? '#062421' : '#C9CECC') + '">' + s + '</button>';
      }).join('');
      $('[data-colors]', productDialog).innerHTML = (current.colors || []).map(function (c, i) {
        return '<button type="button" data-color="' + i + '" title="' + c + '" aria-label="Color ' + (i + 1) + '" style="cursor:pointer;width:34px;height:34px;border-radius:50%;background:' + c + ';border:2px solid ' + (i === color ? '#2BD9CB' : 'rgba(255,255,255,0.2)') + '"></button>';
      }).join('');

      var add = $('[data-add-cart]', productDialog);
      add.textContent = soldOut ? 'Unavailable' : 'Add to Cart';
      add.disabled = soldOut;
      add.style.background = soldOut ? 'rgba(255,255,255,0.1)' : '#2BD9CB';
      add.style.color = soldOut ? '#7A807E' : '#062421';
      productDialog.showModal();
    };

    document.addEventListener('click', function (e) {
      var t = e.target;

      var pick = t.closest('[data-product]');
      if (pick) { openDetail(Number(pick.getAttribute('data-product'))); return; }

      if (t.closest('[data-open-cart]')) { renderCart(); cartDialog.showModal(); return; }
      if (t.closest('[data-close-dialog]')) { var d = t.closest('dialog'); if (d) d.close(); return; }

      var sz = t.closest('[data-size]');
      if (sz) {
        size = sz.getAttribute('data-size');
        $$('[data-size]', productDialog).forEach(function (b) {
          var on = b === sz;
          b.style.borderColor = on ? '#2BD9CB' : 'rgba(255,255,255,0.15)';
          b.style.background = on ? '#2BD9CB' : 'none';
          b.style.color = on ? '#062421' : '#C9CECC';
        });
        return;
      }

      var cl = t.closest('[data-color]');
      if (cl) {
        color = Number(cl.getAttribute('data-color'));
        $$('[data-color]', productDialog).forEach(function (b) {
          b.style.borderColor = b === cl ? '#2BD9CB' : 'rgba(255,255,255,0.2)';
        });
        return;
      }

      if (t.closest('[data-add-cart]') && current && current.stock > 0) {
        cart.push({ id: current.id, name: current.name, meta: 'Size ' + size, price: current.price });
        saveCart(); renderCart();
        var add = t.closest('[data-add-cart]');
        add.textContent = 'Added to Cart ✓';
        add.style.background = '#EDEFEE';
        return;
      }

      var rm = t.closest('[data-remove]');
      if (rm) { cart.splice(Number(rm.getAttribute('data-remove')), 1); saveCart(); renderCart(); return; }

      if (t.closest('[data-checkout]')) {
        if (!cart.length) return;
        var st = $('[data-cart-status]');
        st.textContent = 'Placing order…';
        // ponytail: orders are recorded server-side and appear in the CMS.
        // Swap this fetch for a Stripe Checkout redirect once keys exist.
        fetch('/api/order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ items: cart }),
        }).then(function (r) { return r.json(); }).then(function (res) {
          if (!res.ok) throw new Error(res.error || 'Order failed');
          cart = []; saveCart(); renderCart();
          st.textContent = 'Order ' + res.ref + ' placed — check your email for payment details.';
        }).catch(function (err) { st.textContent = err.message; });
      }
    });

    // Clicking the backdrop closes the dialog.
    [productDialog, cartDialog].forEach(function (d) {
      d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
    });
    renderCart();
  }

  /* ---------- contact + newsletter forms ---------- */
  var contactForm = $('[data-contact]');
  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!contactForm.checkValidity()) { contactForm.reportValidity(); return; }
      var fd = new FormData(contactForm);
      var out = $('[data-form-status]', contactForm);
      var send = contactForm.querySelector('button[type="submit"]');
      send.disabled = true;
      fetch('/api/message', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(fd)),
      }).then(function (r) { return r.json(); }).then(function (res) {
        if (!res.ok) throw new Error(res.error || 'Could not send');
        send.textContent = 'Message Sent ✓';
        send.style.background = '#EDEFEE';
        out.textContent = 'Thanks — we reply within two working days.';
      }).catch(function (err) { send.disabled = false; out.textContent = err.message; });
    });
  }

  // "Notify me when registration opens" — same subscriber list as the footer.
  var notifyForm = $('[data-notify]');
  if (notifyForm) {
    notifyForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!notifyForm.checkValidity()) { notifyForm.reportValidity(); return; }
      var email = new FormData(notifyForm).get('email');
      var out = $('[data-form-status]');
      var btn = notifyForm.querySelector('button[type="submit"]');
      btn.disabled = true;
      if (out) out.textContent = 'Adding you to the list…';
      fetch('/api/subscribe', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email, source: 'registration' }),
      }).then(function (r) { return r.json(); }).then(function (res) {
        if (!res.ok) throw new Error(res.error || 'Could not sign you up');
        notifyForm.innerHTML = '<span style="font-size:15px;color:#2BD9CB;font-weight:800;letter-spacing:1px;text-transform:uppercase">You’re on the list ✓</span>';
        if (out) out.textContent = 'We’ll email ' + email + ' the moment entries go live.';
      }).catch(function (err) {
        btn.disabled = false;
        if (out) { out.textContent = err.message; out.style.color = '#E36A5C'; }
      });
    });
  }

  $$('[data-newsletter]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var email = new FormData(form).get('email');
      fetch('/api/subscribe', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email }),
      }).then(function () {
        form.innerHTML = '<span style="font-size:14px;color:#2BD9CB;font-weight:700">Subscribed ✓</span>';
      });
    });
  });
})();
