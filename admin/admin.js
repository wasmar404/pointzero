/* POINTZERO CMS.
   One reflective editor drives every content module; Dashboard, Registration,
   Products, Orders and Media get purpose-built views. State lives in
   `content` (data/content.json) and is saved whole. */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var state = { content: null, records: null, view: 'Dashboard', sub: null, dirty: false, search: '' };

  var api = function (path, opts) {
    return fetch(path, Object.assign({ headers: { 'Content-Type': 'application/json' } }, opts))
      .then(function (r) { return r.json().then(function (b) { return { status: r.status, body: b }; }); });
  };

  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  var money = function (n) { return '$' + Number(n || 0).toLocaleString('en-US'); };
  var title = function (k) {
    return String(k).replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/^./, function (m) { return m.toUpperCase(); });
  };
  var ago = function (iso) {
    var s = (Date.now() - new Date(iso).getTime()) / 1000;
    if (s < 60) return 'just now';
    if (s < 3600) return Math.floor(s / 60) + ' min ago';
    if (s < 86400) return Math.floor(s / 3600) + ' h ago';
    if (s < 172800) return 'Yesterday';
    return Math.floor(s / 86400) + ' days ago';
  };
  var withinWeek = function (iso) { return Date.now() - new Date(iso).getTime() < 7 * 86400000; };

  /* ---------------- menu ---------------- */

  var MENU = [
    { h: 'Overview' }, { i: 'Dashboard' },
    { h: 'Event' }, { i: 'Pages' }, { i: 'News' }, { i: 'Registration' }, { i: 'Teams' }, { i: 'Schedule' }, { i: 'FAQ' }, { i: 'Messages' },
    { h: 'Store' }, { i: 'Products' }, { i: 'Orders' }, { i: 'Inventory' },
    { h: 'Community' }, { i: 'Sponsors' }, { i: 'Partner Gyms' }, { i: 'Gallery' },
    { h: 'System' }, { i: 'Media Library' }, { i: 'Users' }, { i: 'Settings' },
  ];

  function badgeFor(name) {
    var r = state.records || {};
    if (name === 'Orders') return (r.orders || []).filter(function (o) { return o.status === 'pending-payment'; }).length;
    if (name === 'Messages') return (r.messages || []).filter(function (m) { return !m.read; }).length;
    if (name === 'Teams') return (r.registrations || []).filter(function (t) { return t.status === 'waitlist'; }).length;
    if (name === 'News') return ((state.content.news || {}).posts || []).length;
    return 0;
  }

  function renderMenu() {
    $('#menu').innerHTML = MENU.map(function (m) {
      if (m.h) return '<h3>' + esc(m.h) + '</h3>';
      var n = badgeFor(m.i);
      return '<button data-view="' + esc(m.i) + '" class="' + (state.view === m.i ? 'active' : '') + '">'
        + esc(m.i) + (n ? '<span class="badge">' + n + '</span>' : '') + '</button>';
    }).join('');
  }

  /* ---------------- save ---------------- */

  function savebar(note) {
    return '<div class="savebar"><button class="btn" data-save>Save Changes</button>'
      + '<span class="msg" data-save-msg>' + esc(note || 'Saving republishes the public site.') + '</span></div>';
  }

  function save() {
    var msg = $('[data-save-msg]');
    var btn = $('[data-save]');
    if (btn) btn.disabled = true;
    if (msg) msg.textContent = 'Saving…';
    return api('/api/content', { method: 'PUT', body: JSON.stringify(state.content) }).then(function (r) {
      if (btn) btn.disabled = false;
      if (!r.body.ok) { if (msg) msg.textContent = r.body.error || 'Save failed'; return false; }
      state.dirty = false;
      if (msg) msg.textContent = 'Saved — ' + r.body.pages + ' pages republished.';
      renderMenu();
      return true;
    });
  }

  window.addEventListener('beforeunload', function (e) {
    if (state.dirty) { e.preventDefault(); e.returnValue = ''; }
  });

  /* ---------------- reflective editor ----------------
     Renders any JSON subtree as a form and writes edits straight back into
     `state.content`. One implementation covers every content module. */

  function blankLike(sample) {
    if (Array.isArray(sample)) return [];
    if (sample && typeof sample === 'object') {
      var out = {};
      Object.keys(sample).forEach(function (k) { out[k] = blankLike(sample[k]); });
      return out;
    }
    if (typeof sample === 'number') return 0;
    if (typeof sample === 'boolean') return false;
    return '';
  }

  function fieldFor(parent, key, depth) {
    var value = parent[key];
    var id = 'f' + Math.random().toString(36).slice(2, 9);
    var wrap = document.createElement('div');

    var mark = function () { state.dirty = true; };

    if (typeof value === 'boolean') {
      wrap.className = 'field-row';
      wrap.innerHTML = '<label for="' + id + '">' + esc(title(key)) + '</label>';
      var cb = document.createElement('input');
      cb.type = 'checkbox'; cb.id = id; cb.checked = value;
      cb.style.width = '18px'; cb.style.marginTop = '12px';
      cb.addEventListener('change', function () { parent[key] = cb.checked; mark(); });
      wrap.appendChild(cb);
      return wrap;
    }

    if (typeof value === 'number') {
      wrap.className = 'field-row';
      wrap.innerHTML = '<label for="' + id + '">' + esc(title(key)) + '</label>';
      var num = document.createElement('input');
      num.type = 'number'; num.id = id; num.value = value;
      num.addEventListener('input', function () { parent[key] = num.value === '' ? 0 : Number(num.value); mark(); });
      wrap.appendChild(num);
      return wrap;
    }

    if (typeof value === 'string') {
      wrap.className = 'field-row';
      wrap.innerHTML = '<label for="' + id + '">' + esc(title(key)) + '</label>';
      var long = value.length > 90 || value.indexOf('\n') >= 0;
      var input = document.createElement(long ? 'textarea' : 'input');
      if (long) input.rows = Math.min(10, Math.max(3, Math.ceil(value.length / 90)));
      input.id = id; input.value = value;
      input.addEventListener('input', function () { parent[key] = input.value; mark(); });
      wrap.appendChild(input);
      return wrap;
    }

    if (Array.isArray(value)) {
      var primitives = value.every(function (v) { return typeof v !== 'object' || v === null; });
      wrap.className = 'card';
      wrap.style.marginBottom = '16px';
      var head = document.createElement('h2');
      head.textContent = title(key) + ' (' + value.length + ')';
      wrap.appendChild(head);

      if (primitives) {
        var ta = document.createElement('textarea');
        ta.rows = Math.min(14, Math.max(3, value.length));
        ta.value = value.join('\n');
        ta.addEventListener('input', function () {
          parent[key] = ta.value.split('\n').map(function (l) { return l.trim(); }).filter(Boolean);
          head.textContent = title(key) + ' (' + parent[key].length + ')';
          mark();
        });
        var hint = document.createElement('p');
        hint.style.cssText = 'margin:0 0 8px;font-size:12px;color:#7A807E';
        hint.textContent = 'One per line.';
        wrap.appendChild(hint);
        wrap.appendChild(ta);
        return wrap;
      }

      var list = document.createElement('div');
      wrap.appendChild(list);

      var draw = function () {
        list.innerHTML = '';
        value.forEach(function (row, i) {
          var item = document.createElement('div');
          item.className = 'item';
          var label = row.name || row.title || row.label || row.q || row.tag || ('Item ' + (i + 1));
          var bar = document.createElement('div');
          bar.className = 'item-head';
          bar.innerHTML = '<b>' + esc(String(label).slice(0, 60)) + '</b>';
          var del = document.createElement('button');
          del.className = 'remove'; del.type = 'button'; del.textContent = 'Remove';
          del.addEventListener('click', function () {
            if (!confirm('Remove "' + String(label).slice(0, 40) + '"?')) return;
            value.splice(i, 1); mark(); draw();
            head.textContent = title(key) + ' (' + value.length + ')';
          });
          bar.appendChild(del);
          item.appendChild(bar);
          Object.keys(row).forEach(function (k) { item.appendChild(fieldFor(row, k, depth + 1)); });
          list.appendChild(item);
        });
      };
      draw();

      var add = document.createElement('button');
      add.className = 'btn dashed'; add.type = 'button'; add.textContent = '+ Add ' + title(key);
      add.addEventListener('click', function () {
        value.push(blankLike(value[0] !== undefined ? value[0] : {}));
        mark(); draw();
        head.textContent = title(key) + ' (' + value.length + ')';
      });
      wrap.appendChild(add);
      return wrap;
    }

    if (value && typeof value === 'object') {
      wrap.className = 'card';
      wrap.style.marginBottom = '16px';
      var h = document.createElement('h2');
      h.textContent = title(key);
      wrap.appendChild(h);
      Object.keys(value).forEach(function (k) { wrap.appendChild(fieldFor(value, k, depth + 1)); });
      return wrap;
    }

    return wrap;
  }

  function editorFor(obj, note) {
    var host = document.createElement('div');
    Object.keys(obj).forEach(function (k) { host.appendChild(fieldFor(obj, k, 0)); });
    var bar = document.createElement('div');
    bar.innerHTML = savebar(note);
    host.appendChild(bar);
    return host;
  }

  function mount(node) {
    var view = $('#view');
    view.innerHTML = '';
    if (typeof node === 'string') view.innerHTML = node;
    else view.appendChild(node);
  }

  /* ---------------- views ---------------- */

  function viewDashboard() {
    var c = state.content, r = state.records;
    var regs = r.registrations || [], orders = r.orders || [];
    var divisions = c.registration.divisions || [];
    var levels = c.registration.levels || [];

    var teams = divisions.reduce(function (a, d) { return a + Number(d.sold); }, 0);
    var entryRevenue = levels.reduce(function (a, l) { return a + Number(l.sold) * Number(l.early); }, 0);
    var storeRevenue = orders.filter(function (o) { return o.status === 'paid'; })
      .reduce(function (a, o) { return a + Number(o.total); }, 0);
    var days = Math.max(0, Math.ceil((new Date(c.event.raceStart) - Date.now()) / 86400000));
    var newTeams = regs.filter(function (t) { return withinWeek(t.created); }).length;
    var newOrders = orders.filter(function (o) { return withinWeek(o.created); }).length;

    var stats = [
      { label: 'Teams Registered', value: teams, delta: '+' + newTeams + ' this week' },
      { label: 'Revenue', value: money(entryRevenue + storeRevenue), delta: 'Entries ' + money(entryRevenue) + ' · Store ' + money(storeRevenue) },
      { label: 'Store Orders', value: orders.length, delta: '+' + newOrders + ' this week' },
      { label: 'Days to Race', value: days, delta: c.event.dateLong },
    ];

    var colors = ['#2BD9CB', '#006764', '#3C8F8B'];
    var bars = divisions.map(function (d, i) {
      var pct = Math.min(100, Math.round((Number(d.sold) / Math.max(1, Number(d.cap))) * 100));
      return '<div><div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:8px">'
        + '<span style="color:#C9CECC">' + esc(d.name) + '</span>'
        + '<span style="font-weight:800;color:#2BD9CB">' + d.sold + ' / ' + d.cap + '</span></div>'
        + '<div class="bar"><div style="background:' + colors[i % 3] + ';width:' + pct + '%"></div></div></div>';
    }).join('');

    var feed = []
      .concat(regs.slice(0, 6).map(function (t) {
        return { time: t.created, text: (t.status === 'waitlist' ? 'Waitlist entry' : 'New team registered') + ' — "' + t.team + '" (' + t.divisionName + ')' };
      }))
      .concat(orders.slice(0, 6).map(function (o) {
        return { time: o.created, text: 'Order ' + o.ref + ' — ' + o.items.length + ' item(s) (' + money(o.total) + ')' };
      }))
      .concat((r.messages || []).slice(0, 6).map(function (m) {
        return { time: m.created, text: 'Message from ' + m.name + ' — ' + (m.topic || 'General inquiry') };
      }))
      .concat((state.content.products || []).filter(function (p) { return Number(p.inventory) < 20; }).map(function (p) {
        return { time: new Date().toISOString(), text: p.name + ' inventory low (' + p.inventory + ' left)' };
      }))
      .sort(function (a, b) { return new Date(b.time) - new Date(a.time); })
      .slice(0, 8);

    mount('<div class="grid k4" style="margin-bottom:32px">'
      + stats.map(function (s) {
        return '<div class="card stat"><div class="label">' + esc(s.label) + '</div>'
          + '<div class="value">' + esc(s.value) + '</div><div class="delta">' + esc(s.delta) + '</div></div>';
      }).join('')
      + '</div><div class="grid k2">'
      + '<div class="card"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px">'
      + '<h2 style="margin:0">Registrations by Division</h2><span style="font-size:11px;color:#7A807E">Live</span></div>'
      + '<div style="display:flex;flex-direction:column;gap:16px">' + bars + '</div></div>'
      + '<div class="card"><h2>Recent Activity</h2><div style="display:flex;flex-direction:column;gap:14px">'
      + (feed.length ? feed.map(function (a) {
        return '<div style="display:flex;gap:12px;font-size:13px;border-bottom:1px solid rgba(255,255,255,0.05);padding-bottom:12px">'
          + '<span style="color:#2BD9CB">●</span><div><div style="color:#C9CECC;line-height:1.5">' + esc(a.text) + '</div>'
          + '<div style="font-size:11px;color:#5C625F;margin-top:2px">' + esc(ago(a.time)) + '</div></div></div>';
      }).join('') : '<p style="color:#5C625F;font-size:13px">Nothing yet.</p>')
      + '</div></div></div>');
  }

  function viewRegistration() {
    var r = state.content.registration;
    var host = document.createElement('div');
    host.innerHTML = '<div class="grid k21">'
      + '<div style="display:flex;flex-direction:column;gap:16px">'
      + '  <div class="card" style="display:flex;justify-content:space-between;align-items:center;gap:20px">'
      + '    <div><div style="font-size:15px;font-weight:800;letter-spacing:0.5px">Registration Status</div>'
      + '    <div style="font-size:13px;color:#7A807E;margin-top:4px">Controls the public registration page</div></div>'
      + '    <button class="btn' + (r.open ? '' : ' danger') + '" data-toggle-reg style="white-space:nowrap">'
      + (r.open ? 'OPEN — Click to close' : 'CLOSED — Click to open') + '</button>'
      + '  </div>'
      + '  <div class="card"><h2>Pricing</h2><div data-prices></div>'
      + '    <div style="display:grid;grid-template-columns:1fr 120px 120px 110px;gap:14px;font-size:11px;color:#5C625F;letter-spacing:1px;text-transform:uppercase;padding-top:10px">'
      + '      <span></span><span>Early-bird</span><span>Standard</span><span></span></div>'
      + '  </div>'
      + '  <div class="card"><h2>Announcement Bar</h2><input data-ann value="' + esc(r.announcement.text) + '">'
      + '    <div style="display:flex;gap:16px;margin-top:14px;flex-wrap:wrap">'
      + '      <label style="display:flex;gap:8px;font-size:13px;color:#C9CECC;align-items:center"><input type="checkbox" data-ann-visible' + (r.announcement.visible ? ' checked' : '') + '>Visible on site</label>'
      + '      <label style="display:flex;gap:8px;font-size:13px;color:#C9CECC;align-items:center"><input type="checkbox" data-waitlist' + (r.waitlistEnabled ? ' checked' : '') + '>Enable waitlist when sold out</label>'
      + '    </div></div>'
      + '  <div class="card"><h2>Divisions &amp; Capacity</h2><div data-divisions></div></div>'
      + '</div>'
      + '<div style="display:flex;flex-direction:column;gap:16px">'
      + '  <div class="card"><h2>Deadlines</h2><div data-deadlines></div>'
      + '    <button class="btn dashed" data-add-deadline style="margin-top:16px">+ Add deadline</button></div>'
      + '  <div class="card"><h2>Waiver Text</h2><textarea rows="7" data-waiver>' + esc(r.waiver) + '</textarea></div>'
      + '</div></div>' + savebar();

    var prices = $('[data-prices]', host);
    prices.innerHTML = r.levels.map(function (l, i) {
      return '<div style="display:grid;grid-template-columns:1fr 120px 120px 110px;gap:14px;align-items:center;padding:14px 0;border-bottom:1px solid rgba(255,255,255,0.06);font-size:14px">'
        + '<span style="color:#C9CECC;font-weight:700">' + esc(l.name) + ' (team)</span>'
        + '<input type="number" min="0" data-level="' + i + '" data-k="early" value="' + Number(l.early) + '">'
        + '<input type="number" min="0" data-level="' + i + '" data-k="standard" value="' + Number(l.standard) + '">'
        + '<span style="font-size:12px;color:#2BD9CB;font-weight:800">' + Number(l.sold) + ' sold</span></div>';
    }).join('');

    var divs = $('[data-divisions]', host);
    divs.innerHTML = r.divisions.map(function (d, i) {
      return '<div style="display:grid;grid-template-columns:1fr 110px 110px;gap:14px;align-items:center;padding:12px 0;border-bottom:1px solid rgba(255,255,255,0.06);font-size:14px">'
        + '<span style="color:#C9CECC;font-weight:700">' + esc(d.name) + '</span>'
        + '<input type="number" min="0" data-div="' + i + '" data-k="sold" value="' + Number(d.sold) + '" title="Sold">'
        + '<input type="number" min="0" data-div="' + i + '" data-k="cap" value="' + Number(d.cap) + '" title="Capacity"></div>';
    }).join('')
      + '<div style="display:grid;grid-template-columns:1fr 110px 110px;gap:14px;font-size:11px;color:#5C625F;letter-spacing:1px;text-transform:uppercase;padding-top:10px"><span></span><span>Sold</span><span>Capacity</span></div>';

    var drawDeadlines = function () {
      $('[data-deadlines]', host).innerHTML = r.deadlines.map(function (d, i) {
        return '<div style="display:grid;grid-template-columns:1fr 130px 28px;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid rgba(255,255,255,0.06)">'
          + '<input data-dl="' + i + '" data-k="name" value="' + esc(d.name) + '">'
          + '<input data-dl="' + i + '" data-k="date" value="' + esc(d.date) + '">'
          + '<button class="remove" data-dl-remove="' + i + '" title="Remove">✕</button></div>';
      }).join('');
    };
    drawDeadlines();

    host.addEventListener('click', function (e) {
      var t = e.target;
      if (t.closest('[data-toggle-reg]')) {
        r.open = !r.open; state.dirty = true;
        var btn = t.closest('[data-toggle-reg]');
        btn.textContent = r.open ? 'OPEN — Click to close' : 'CLOSED — Click to open';
        btn.className = 'btn' + (r.open ? '' : ' danger');
      }
      if (t.closest('[data-add-deadline]')) { r.deadlines.push({ name: 'New deadline', date: '' }); state.dirty = true; drawDeadlines(); }
      var rm = t.closest('[data-dl-remove]');
      if (rm) { r.deadlines.splice(Number(rm.getAttribute('data-dl-remove')), 1); state.dirty = true; drawDeadlines(); }
    });

    host.addEventListener('input', function (e) {
      var t = e.target;
      state.dirty = true;
      if (t.hasAttribute('data-ann')) r.announcement.text = t.value;
      if (t.hasAttribute('data-waiver')) r.waiver = t.value;
      if (t.hasAttribute('data-level')) r.levels[Number(t.getAttribute('data-level'))][t.getAttribute('data-k')] = Number(t.value);
      if (t.hasAttribute('data-div')) r.divisions[Number(t.getAttribute('data-div'))][t.getAttribute('data-k')] = Number(t.value);
      if (t.hasAttribute('data-dl')) r.deadlines[Number(t.getAttribute('data-dl'))][t.getAttribute('data-k')] = t.value;
    });
    host.addEventListener('change', function (e) {
      var t = e.target;
      if (t.hasAttribute('data-ann-visible')) { r.announcement.visible = t.checked; state.dirty = true; }
      if (t.hasAttribute('data-waitlist')) { r.waitlistEnabled = t.checked; state.dirty = true; }
    });

    mount(host);
  }

  function viewProducts() {
    var products = state.content.products;
    var q = state.search.toLowerCase();
    var rows = products.filter(function (p) { return !q || p.name.toLowerCase().indexOf(q) >= 0 || p.cat.toLowerCase().indexOf(q) >= 0; });

    var statusOf = function (p) {
      if (p.hidden) return { text: 'Hidden', bg: 'rgba(255,255,255,0.08)', fg: '#9BA19E' };
      if (Number(p.inventory) === 0) return { text: 'Sold out', bg: 'rgba(227,178,92,0.15)', fg: '#E3B25C' };
      if (Number(p.inventory) < 20) return { text: 'Low stock', bg: 'rgba(227,178,92,0.15)', fg: '#E3B25C' };
      return { text: 'Active', bg: 'rgba(43,217,203,0.15)', fg: '#2BD9CB' };
    };

    var host = document.createElement('div');
    host.innerHTML = '<div style="display:flex;justify-content:flex-end;margin-bottom:18px"><button class="btn" data-add-product>+ Add Product</button></div>'
      + '<div class="card table-wrap" style="padding:0"><table><thead><tr>'
      + '<th></th><th>Product</th><th>Category</th><th>Price</th><th>Inventory</th><th>Status</th><th>Featured</th><th></th>'
      + '</tr></thead><tbody>'
      + rows.map(function (p) {
        var s = statusOf(p);
        var invColor = Number(p.inventory) === 0 ? '#E36A5C' : (Number(p.inventory) < 20 ? '#E3B25C' : '#C9CECC');
        return '<tr><td><span class="thumb"></span></td>'
          + '<td style="font-weight:700">' + esc(p.name) + '</td>'
          + '<td style="color:#9BA19E">' + esc(p.cat) + '</td>'
          + '<td><input type="number" min="0" style="width:90px" data-p="' + p.id + '" data-k="price" value="' + Number(p.price) + '"></td>'
          + '<td><input type="number" min="0" style="width:90px;color:' + invColor + '" data-p="' + p.id + '" data-k="inventory" value="' + Number(p.inventory) + '"></td>'
          + '<td><span class="chip" style="background:' + s.bg + ';color:' + s.fg + '">' + s.text + '</span></td>'
          + '<td><button class="star' + (p.featured ? ' on' : '') + '" data-feature="' + p.id + '" title="Featured">' + (p.featured ? '★' : '☆') + '</button></td>'
          + '<td style="white-space:nowrap"><button class="remove" data-edit="' + p.id + '">Edit</button> '
          + '<button class="remove" data-del="' + p.id + '">Delete</button></td></tr>';
      }).join('')
      + '</tbody></table></div>'
      + '<div data-product-editor></div>' + savebar();

    host.addEventListener('click', function (e) {
      var t = e.target;
      var f = t.closest('[data-feature]');
      if (f) {
        var p = products.find(function (x) { return x.id === Number(f.getAttribute('data-feature')); });
        p.featured = !p.featured; state.dirty = true; render();
        return;
      }
      var ed = t.closest('[data-edit]');
      if (ed) {
        var prod = products.find(function (x) { return x.id === Number(ed.getAttribute('data-edit')); });
        var box = $('[data-product-editor]', host);
        box.innerHTML = '';
        var card = document.createElement('div');
        card.className = 'card';
        card.style.marginTop = '16px';
        card.innerHTML = '<h2>Edit — ' + esc(prod.name) + '</h2>';
        Object.keys(prod).forEach(function (k) { if (k !== 'id') card.appendChild(fieldFor(prod, k, 0)); });
        box.appendChild(card);
        card.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      var del = t.closest('[data-del]');
      if (del) {
        var id = Number(del.getAttribute('data-del'));
        var victim = products.find(function (x) { return x.id === id; });
        if (!confirm('Delete "' + victim.name + '"?')) return;
        products.splice(products.indexOf(victim), 1); state.dirty = true; render();
        return;
      }
      if (t.closest('[data-add-product]')) {
        var nextId = products.reduce(function (a, p) { return Math.max(a, p.id); }, 0) + 1;
        products.push({
          id: nextId, name: 'New product', cat: 'Accessories', price: 0, badge: '', featured: false,
          hidden: true, inventory: 0, img: '[ product — new ]', desc: '', colors: ['#0A0B0B'],
        });
        state.dirty = true; render();
      }
    });

    host.addEventListener('input', function (e) {
      var t = e.target;
      if (!t.hasAttribute('data-p')) return;
      var p = products.find(function (x) { return x.id === Number(t.getAttribute('data-p')); });
      p[t.getAttribute('data-k')] = Number(t.value);
      state.dirty = true;
    });

    mount(host);
  }

  function recordTable(kind) {
    var r = state.records;
    var q = state.search.toLowerCase();
    var host = document.createElement('div');

    if (kind === 'Teams') {
      var regs = (r.registrations || []).filter(function (t) {
        return !q || (t.team + t.captain + t.email + t.ref).toLowerCase().indexOf(q) >= 0;
      });
      host.innerHTML = '<div class="card table-wrap" style="padding:0"><table><thead><tr>'
        + '<th>Ref</th><th>Team</th><th>Captain</th><th>Division</th><th>Level</th><th>Fee</th><th>Status</th><th>Registered</th><th></th></tr></thead><tbody>'
        + (regs.length ? regs.map(function (t) {
          return '<tr><td style="color:#7A807E">' + esc(t.ref) + '</td><td style="font-weight:700">' + esc(t.team) + '</td>'
            + '<td>' + esc(t.captain) + '<div style="font-size:11px;color:#7A807E">' + esc(t.email) + '</div></td>'
            + '<td style="color:#9BA19E">' + esc(t.divisionName) + '</td><td style="color:#9BA19E">' + esc(t.levelName) + '</td>'
            + '<td>' + money(t.price) + '</td>'
            + '<td><span class="chip" style="background:' + (t.status === 'paid' ? 'rgba(43,217,203,0.15)' : 'rgba(227,178,92,0.15)') + ';color:' + (t.status === 'paid' ? '#2BD9CB' : '#E3B25C') + '">' + esc(t.status) + '</span></td>'
            + '<td style="color:#7A807E">' + esc(ago(t.created)) + '</td>'
            + '<td>' + (t.status !== 'paid' ? '<button class="remove" data-mark="registrations|' + esc(t.ref) + '|paid">Mark paid</button>' : '') + '</td></tr>';
        }).join('') : '<tr><td colspan="9" style="color:#5C625F;padding:32px;text-align:center">No registrations yet.</td></tr>')
        + '</tbody></table></div>';
    }

    if (kind === 'Orders') {
      var orders = (r.orders || []).filter(function (o) { return !q || o.ref.toLowerCase().indexOf(q) >= 0; });
      host.innerHTML = '<div class="card table-wrap" style="padding:0"><table><thead><tr>'
        + '<th>Ref</th><th>Items</th><th>Total</th><th>Status</th><th>Placed</th><th></th></tr></thead><tbody>'
        + (orders.length ? orders.map(function (o) {
          return '<tr><td style="color:#7A807E">' + esc(o.ref) + '</td>'
            + '<td>' + o.items.map(function (i) { return esc(i.name) + ' <span style="color:#7A807E">' + esc(i.meta) + '</span>'; }).join('<br>') + '</td>'
            + '<td style="font-weight:800;color:#2BD9CB">' + money(o.total) + '</td>'
            + '<td><span class="chip" style="background:' + (o.status === 'paid' ? 'rgba(43,217,203,0.15)' : 'rgba(227,178,92,0.15)') + ';color:' + (o.status === 'paid' ? '#2BD9CB' : '#E3B25C') + '">' + esc(o.status) + '</span></td>'
            + '<td style="color:#7A807E">' + esc(ago(o.created)) + '</td>'
            + '<td>' + (o.status !== 'paid' ? '<button class="remove" data-mark="orders|' + esc(o.ref) + '|paid">Mark paid</button>' : '') + '</td></tr>';
        }).join('') : '<tr><td colspan="6" style="color:#5C625F;padding:32px;text-align:center">No orders yet.</td></tr>')
        + '</tbody></table></div>';
    }

    if (kind === 'Messages') {
      var msgs = (r.messages || []).filter(function (m) { return !q || (m.name + m.email + m.message).toLowerCase().indexOf(q) >= 0; });
      host.innerHTML = (msgs.length ? msgs.map(function (m) {
        return '<div class="card" style="margin-bottom:12px;' + (m.read ? 'opacity:0.6' : '') + '">'
          + '<div style="display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap">'
          + '<div><b style="font-size:14px">' + esc(m.name) + '</b> <span style="color:#7A807E;font-size:13px">' + esc(m.email) + '</span>'
          + '<div style="font-size:11px;color:#2BD9CB;letter-spacing:1px;text-transform:uppercase;margin-top:4px">' + esc(m.topic || 'General inquiry') + '</div></div>'
          + '<div style="text-align:right"><div style="font-size:11px;color:#5C625F">' + esc(ago(m.created)) + '</div>'
          + (m.read ? '' : '<button class="remove" data-mark="messages|' + esc(m.ref) + '|read">Mark read</button>') + '</div></div>'
          + '<p style="margin:14px 0 0;font-size:14px;line-height:1.7;color:#C9CECC;white-space:pre-wrap">' + esc(m.message) + '</p></div>';
      }).join('') : '<div class="card empty"><b>Inbox empty</b><p>Messages from the contact form land here.</p></div>')
        + '<div class="card" style="margin-top:16px"><h2>Newsletter subscribers (' + (r.subscribers || []).length + ')</h2>'
        + '<div style="font-size:13px;color:#9BA19E;line-height:1.8;word-break:break-all">'
        + ((r.subscribers || []).map(function (s) { return esc(s.email); }).join(', ') || 'None yet.') + '</div></div>';
    }

    host.addEventListener('click', function (e) {
      var b = e.target.closest('[data-mark]');
      if (!b) return;
      var parts = b.getAttribute('data-mark').split('|');
      var payload = { store: parts[0], ref: parts[1] };
      if (parts[2] === 'read') payload.read = true; else payload.status = parts[2];
      b.disabled = true;
      api('/api/record', { method: 'POST', body: JSON.stringify(payload) }).then(function () { return loadRecords(); }).then(render);
    });

    mount(host);
  }

  function viewPages() {
    var keys = ['home', 'about', 'raceInfo', 'categories', 'course', 'village', 'training', 'rules', 'contact', 'merch'];
    if (!state.sub) {
      mount('<div class="grid k4">' + keys.map(function (k) {
        return '<button class="card" data-page="' + k + '" style="cursor:pointer;text-align:left;color:#EDEFEE">'
          + '<div style="font-family:\'Anton\',sans-serif;font-size:22px;text-transform:uppercase">' + esc(title(k)) + '</div>'
          + '<div style="font-size:12px;color:#7A807E;margin-top:8px">' + Object.keys(state.content[k] || {}).length + ' fields</div></button>';
      }).join('') + '</div>');
      $('#view').addEventListener('click', function (e) {
        var b = e.target.closest('[data-page]');
        if (b) { state.sub = b.getAttribute('data-page'); render(); }
      });
      return;
    }
    var host = document.createElement('div');
    var back = document.createElement('button');
    back.className = 'btn ghost';
    back.textContent = '← All pages';
    back.style.marginBottom = '16px';
    back.addEventListener('click', function () { state.sub = null; render(); });
    host.appendChild(back);
    host.appendChild(editorFor(state.content[state.sub]));
    mount(host);
  }

  function viewMedia() {
    var host = document.createElement('div');
    host.innerHTML = '<div class="card" style="margin-bottom:16px">'
      + '<h2>Upload</h2><input type="file" id="upload" multiple accept="image/*,video/mp4,.pdf,.svg">'
      + '<p style="margin:12px 0 0;font-size:12px;color:#7A807E">Files land in <code>/uploads/</code>. Reference them from any image field, e.g. <code>/uploads/hero.jpg</code>.</p></div>'
      + '<div class="grid k4" data-files></div>';

    var draw = function () {
      api('/api/media').then(function (r) {
        var files = (r.body.files || []);
        $('[data-files]', host).innerHTML = files.length ? files.map(function (f) {
          var isImg = /\.(png|jpe?g|webp|avif|gif|svg)$/i.test(f.name);
          return '<div class="card" style="padding:12px">'
            + (isImg ? '<img src="' + esc(f.url) + '" alt="" style="width:100%;aspect-ratio:4/3;object-fit:cover;background:#0C0D0D">'
              : '<div style="aspect-ratio:4/3;background:repeating-linear-gradient(115deg,#1a1e1d 0 8px,#141716 8px 16px)"></div>')
            + '<div style="font-size:12px;margin-top:10px;word-break:break-all">' + esc(f.name) + '</div>'
            + '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px">'
            + '<span style="font-size:11px;color:#5C625F">' + Math.round(f.size / 1024) + ' KB</span>'
            + '<button class="remove" data-rm-file="' + esc(f.name) + '">Delete</button></div></div>';
        }).join('') : '<p style="color:#5C625F;font-size:13px">No files uploaded yet.</p>';
      });
    };
    draw();

    host.addEventListener('change', function (e) {
      if (e.target.id !== 'upload') return;
      var files = Array.prototype.slice.call(e.target.files);
      Promise.all(files.map(function (f) {
        return fetch('/api/media?name=' + encodeURIComponent(f.name), { method: 'PUT', body: f });
      })).then(draw);
    });
    host.addEventListener('click', function (e) {
      var b = e.target.closest('[data-rm-file]');
      if (!b) return;
      if (!confirm('Delete ' + b.getAttribute('data-rm-file') + '?')) return;
      fetch('/api/media?name=' + encodeURIComponent(b.getAttribute('data-rm-file')), { method: 'DELETE' }).then(draw);
    });

    mount(host);
  }

  function viewUsers() {
    var host = document.createElement('div');
    host.innerHTML = '<div class="card" style="max-width:520px">'
      + '<h2>Organizer account</h2>'
      + '<p style="font-size:13px;color:#9BA19E;line-height:1.7;margin:0 0 20px">'
      + 'The CMS uses a single shared organizer login. Add per-user accounts when more than one person needs an audit trail.</p>'
      + '<label style="font-size:12px;color:#9BA19E">New password (min 10 characters)'
      + '<input type="password" id="new-pass" autocomplete="new-password" style="margin-top:8px"></label>'
      + '<button class="btn" id="change-pass" style="margin-top:16px">Change password</button>'
      + '<p id="pass-msg" style="font-size:13px;color:#7A807E;margin:12px 0 0"></p></div>';

    host.addEventListener('click', function (e) {
      if (e.target.id !== 'change-pass') return;
      api('/api/password', { method: 'POST', body: JSON.stringify({ password: $('#new-pass').value }) })
        .then(function (r) {
          $('#pass-msg').textContent = r.body.ok ? 'Password changed.' : r.body.error;
          if (r.body.ok) $('#new-pass').value = '';
        });
    });
    mount(host);
  }

  /* ---------------- router ---------------- */

  var SUBTREE = {
    News: 'news', Schedule: 'schedule', FAQ: 'faq', Sponsors: 'sponsors',
    'Partner Gyms': 'gyms', Gallery: 'gallery', Settings: 'event',
  };

  function render() {
    renderMenu();
    $('#page-title').textContent = state.view === 'Pages' && state.sub ? title(state.sub) : state.view;

    if (state.view === 'Dashboard') return viewDashboard();
    if (state.view === 'Registration') return viewRegistration();
    if (state.view === 'Products' || state.view === 'Inventory') return viewProducts();
    if (state.view === 'Teams' || state.view === 'Orders' || state.view === 'Messages') return recordTable(state.view);
    if (state.view === 'Pages') return viewPages();
    if (state.view === 'Media Library') return viewMedia();
    if (state.view === 'Users') return viewUsers();

    var key = SUBTREE[state.view];
    if (key) return mount(editorFor(state.content[key]));

    mount('<div class="card empty"><b>' + esc(state.view) + '</b><p>Nothing to configure here.</p></div>');
  }

  document.addEventListener('click', function (e) {
    var nav = e.target.closest('[data-view]');
    if (nav) {
      if (state.dirty && !confirm('You have unsaved changes. Leave this section?')) return;
      state.dirty = false;
      state.view = nav.getAttribute('data-view');
      state.sub = null;
      state.search = '';
      $('#search').value = '';
      render();
      return;
    }
    if (e.target.closest('[data-save]')) save();
    if (e.target.id === 'logout') {
      api('/api/logout', { method: 'POST' }).then(function () { location.reload(); });
    }
  });

  document.addEventListener('input', function (e) {
    if (e.target.id !== 'search') return;
    state.search = e.target.value;
    if (['Products', 'Inventory', 'Teams', 'Orders', 'Messages'].indexOf(state.view) >= 0) render();
  });

  /* ---------------- boot ---------------- */

  function loadRecords() {
    return api('/api/collections').then(function (r) { state.records = r.body; return r.body; });
  }

  function start(me) {
    $('#login').hidden = true;
    $('#app').hidden = false;
    $('#user-name').textContent = me.user;
    $('#user-role').textContent = me.role;
    $('#user-initials').textContent = me.user.split(/\s+/).map(function (w) { return w[0]; }).join('').slice(0, 2).toUpperCase();
    return Promise.all([
      api('/api/content').then(function (r) {
        if (!r.body.ok) throw new Error(r.body.error || 'Could not load content');
        state.content = r.body.content;
      }),
      loadRecords(),
    ]).then(render).catch(function (err) {
      // Never leave a blank panel: say what broke.
      mount('<div class="card empty"><b>Could not load the CMS</b><p>' + esc(err.message) + '</p></div>');
    });
  }

  $('#login-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var out = $('#login-error');
    var btn = e.target.querySelector('button[type="submit"]');
    out.textContent = '';
    btn.disabled = true;
    api('/api/login', { method: 'POST', body: JSON.stringify({ password: e.target.password.value }) })
      .then(function (r) {
        btn.disabled = false;
        if (!r.body.ok) { out.textContent = r.body.error || 'Sign-in failed'; return; }
        return start(r.body);
      })
      .catch(function (err) {
        btn.disabled = false;
        out.textContent = 'Could not reach the server — is it still running? (' + err.message + ')';
      });
  });

  api('/api/me')
    .then(function (r) { if (r.body.ok) return start(r.body); })
    .catch(function () { /* not signed in yet — the login form stays up */ });
})();
