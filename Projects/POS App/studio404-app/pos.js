/* Studio 404 POS: the POS terminal (cart, checkout, hold, return, receive payment). */
'use strict';
const POS = (function () {
  const d = () => DB.data, f = DB.fmt, r2 = DB.r2, esc = L.esc;
  let cart = [], disc = 0, party = '', method = '', received = '', date = '', tier = 'retail', q = '', tab = 'search', pick = '';
  const held = () => (d().held = d().held || []);
  const icon = p => p.img || ({ Grocery: '🛒', Drinks: '🥤', Household: '🧴' }[p.cat]) || '📦';
  const sub = () => r2(cart.reduce((s, l) => s + l.qty * l.price - (l.disc || 0), 0));
  const total = () => { let t = r2(sub() - r2(disc)); if (d().settings.perms.noPaise) t = Math.round(t); return Math.max(0, t); };
  function add(p) {
    const S = d().settings.perms, st = DB.stockOf(p.id);
    if (st <= 0 && S.showOutNoSell) return L.toast(p.name + ' is out of stock', 1);
    const l = cart.find(x => x.pid === p.id);
    if (l) l.qty++; else cart.push({ pid: p.id, name: p.name, qty: 1, price: tier === 'whole' && p.wprice ? p.wprice : p.price, cost: p.cost, disc: 0 });
    draw();
  }
  function grid() {
    const S = d().settings.perms;
    let ps = d().products.filter(p => !p.deleted && p.active && (S.showOut !== 0 || DB.stockOf(p.id) > 0));
    if (pick) ps = ps.filter(p => (tab === 'cat' ? p.cat : p.brand) === pick);
    if (q) { const k = q.toLowerCase(); ps = ps.filter(p => (p.name + ' ' + p.code + ' ' + (p.barcode || '')).toLowerCase().includes(k)); }
    if (!ps.length) return '<div class="empty" style="grid-column:1/-1">No products. Add them in Products, or use + Quick item.</div>';
    return ps.map(p => { const st = DB.stockOf(p.id); return `<div class="pt ${st <= 0 ? 'out' : ''}" data-padd="${p.id}"><div class="im">${icon(p)}</div><b>${esc(p.name)}</b><div class="p">${f(tier === 'whole' && p.wprice ? p.wprice : p.price)}</div><small>${st <= 0 ? 'Out of stock' : S.showCP !== 0 ? 'CP ' + f(p.cost) : esc(p.unit)}</small><span class="s" ${st > 0 && st <= p.alert ? 'style="color:#c2410c"' : ''}>${st}</span></div>`; }).join('');
  }
  function chips() {
    if (tab === 'search') return '';
    const list = tab === 'cat' ? d().categories : d().brands;
    return `<div class="pr" style="flex-wrap:wrap"><span data-pick="" ${!pick ? 'style="background:#0b7fd4;color:#fff"' : ''}>All</span>${list.map(c => `<span data-pick="${esc(c.name)}" ${pick === c.name ? 'style="background:#0b7fd4;color:#fff"' : ''}>${esc(c.name)}</span>`).join('')}</div>`;
  }
  function draw() {
    const box = document.querySelector('#s-pos .pb'); if (!box) return;
    if (!method) method = (d().settings.perms.defaultMethod || 'Cash');
    const ms = d().methods.filter(m => m.show), t = total(), rec = received === '' ? '' : r2(received), chg = rec === '' ? 0 : r2(rec - t);
    const cust = d().parties.filter(p => p.type === 'Customer' && p.active), cp = DB.party(party);
    const focus = document.activeElement && document.activeElement.id, selS = focus && document.activeElement.selectionStart;
    box.innerHTML = `<div class="panel">
      <div class="tabs3"><span class="${tab === 'search' ? 'on' : ''}" data-ptab="search">🔍 Search</span><span class="${tab === 'cat' ? 'on' : ''}" data-ptab="cat">🏷 Category</span><span class="${tab === 'brand' ? 'on' : ''}" data-ptab="brand">™ Brand</span></div>
      <input class="in srch" id="pos-q" placeholder="🔍 Search / Barcode… (F2)" value="${esc(q)}" autocomplete="off">
      ${chips()}
      <div class="pr"><span data-tier="retail" ${tier === 'retail' ? 'style="background:#0b7fd4;color:#fff;border-color:#0b7fd4"' : ''}>🏷️ Retail</span><span data-tier="whole" ${tier === 'whole' ? 'style="background:#0b7fd4;color:#fff;border-color:#0b7fd4"' : ''}>📦 Wholesale Price</span><span data-pa="quick" style="background:#111827;color:#fff;border-color:#111827">+ Quick item</span></div>
      <div class="grid">${grid()}</div></div>
    <div class="panel"><div class="cbar"><h3>🛒 Cart <small>${cart.reduce((s, l) => s + l.qty, 0)} items</small></h3>
      <button class="sb" style="background:#f97316" data-pa="return">↩ Return</button><button class="sb" style="background:#7c3aed" data-pa="exchange">🔄 Exchange</button><button class="sb" style="background:#f59e0b" data-pa="hold">🅿 Hold</button><button class="sb" style="background:#9ca3af" data-pa="held">🅿 Held (${held().length})</button><button class="sb" style="background:#059669" data-pa="recv">📥 Receive payment</button></div>
      <div class="lines"><div class="ln" style="color:var(--mut);font-size:11.5px;font-weight:700"><span>ITEM</span><span>QTY</span><span>PRICE</span><span style="text-align:right">AMOUNT</span><span></span></div>
      ${cart.length ? cart.map((l, i) => `<div class="ln"><span><b>${esc(l.name)}</b></span><input type="number" step="any" data-cl="${i}|qty" value="${l.qty}"><input type="number" step="any" data-cl="${i}|price" value="${l.price}"><span class="a">${f(l.qty * l.price - (l.disc || 0))}</span><span data-crm="${i}" style="cursor:pointer;color:#be123c">✕</span></div>`).join('') : '<div class="drop" style="margin:16px">🛒<br>Tap a product or scan a barcode</div>'}</div>
      <div class="foot"><div class="sub"><span>Subtotal ${f(sub())}</span><span>Tax ${f(0)}</span><span>Order discount <input id="pos-disc" type="number" step="any" value="${disc || ''}" placeholder="0"></span></div>
        <div class="tot"><span>TOTAL</span><b>${f(t)}</b></div>
        <div class="f2"><div><div class="lab">Customer</div><div class="cust"><select class="in" id="pos-party"><option value="">Walk-in customer</option>${cust.map(p => `<option value="${p.id}" ${p.id === party ? 'selected' : ''}>${esc(p.name)}${p.phone ? ' · ' + esc(p.phone) : ''}</option>`).join('')}</select><button data-pa="newcust">+</button></div>${cp ? `<small style="color:#be123c;font-weight:700">Balance ${f(DB.partyBalance(cp.id))}</small>` : ''}</div>
          <div><div class="lab">Payment method</div><select class="in" id="pos-meth">${ms.map(m => `<option ${m.name === method ? 'selected' : ''}>${esc(m.name)}</option>`).join('')}</select></div></div>
        <div class="f2"><div><div class="lab">📅 Sale date</div><input class="in" type="date" id="pos-date" value="${date || DB.today()}"></div>
          <div><div class="lab">Received</div><input class="in" id="pos-rec" type="number" step="any" value="${rec}" placeholder="${f(t)}" style="text-align:right;font-weight:800"><div class="chg"><span>${chg < 0 ? 'Remaining (udhar)' : 'Change'}</span><b ${chg < 0 ? 'style="color:#be123c"' : ''}>${f(Math.abs(chg))}</b></div></div></div>
        <button class="co" data-pa="checkout" ${cart.length ? '' : 'disabled style="opacity:.5"'}>✓ CHECKOUT ${f(t)} <kbd>F9 / F12</kbd></button></div></div>`;
    if (focus) { const e = document.getElementById(focus); if (e) { e.focus(); try { e.setSelectionRange(selS, selS); } catch (x) { } } }
  }
  function checkout() {
    if (!cart.length) return;
    const t = total();
    const meth = d().methods.find(m => m.name === method) || {};
    if (meth.to === 'udhar' && !party) return L.toast('Pick a customer for an udhar sale', 1);
    if (!party && received !== '' && r2(received) < t && d().settings.perms.walkIn !== 0) return L.toast('Walk-in customer must pay in full. Pick a customer to give udhar.', 1);
    try {
      const s = DB.sell({ lines: cart.map(l => ({ pid: l.pid, name: l.name, qty: r2(l.qty), price: r2(l.price), disc: r2(l.disc) })), party, method, received: received === '' ? (meth.to === 'udhar' ? 0 : t) : r2(received), discount: r2(disc), date: date || DB.today() });
      cart = []; disc = 0; party = ''; received = ''; date = ''; method = '';
      draw(); L.toast(s.no + ' saved' + (s.change ? ' · Change ' + f(s.change) : ''));
      if (d().settings.receipt.autoPrint !== 0) PRINT.sale(s);
    } catch (e) { L.toast(e.message, 1); if (!e.user) console.error(e); }
  }
  const PA = {
    checkout,
    quick: () => L.modal('Quick item', [{ k: 'name', l: 'Item name', req: 1 }, { k: 'price', l: 'Sale price', t: 'num', req: 1 }, { k: 'cost', l: 'Purchase price', t: 'num' }, { k: 'qty', l: 'Quantity', t: 'num', v: 1 }], v => { const p = DB.addProduct({ name: v.name, price: v.price, cost: v.cost || v.price, opening: v.qty }); add(p); }, 'Add to cart'),
    newcust: () => L.modal('Add Customer', [{ k: 'name', l: 'Name', req: 1 }, { k: 'phone', l: 'Phone' }], v => { party = DB.addParty({ ...v, type: 'Customer' }).id; draw(); }),
    hold: () => { if (!cart.length) return L.toast('Cart is empty', 1); held().push({ id: DB.uid(), at: new Date().toISOString(), cart, disc, party }); DB.save(); cart = []; disc = 0; party = ''; draw(); L.toast('Bill on hold'); },
    held: () => L.show('🅿 Held bills', held().length ? held().map((h, i) => `<div class="row" style="display:flex;justify-content:space-between;padding:10px;border-bottom:1px solid var(--line)"><span><b>${esc(DB.party(h.party)?.name || 'Walk-in')}</b> · ${h.cart.length} items · ${new Date(h.at).toLocaleTimeString('en-PK', { hour: '2-digit', minute: '2-digit' })}</span><span><button class="b p" data-resume="${i}">Resume</button> <button class="b r" data-hdel="${i}">✕</button></span></div>`).join('') : '<div class="empty">No held bills</div>'),
    return: () => { const ss = d().sales.filter(s => s.status !== 'Cancelled').slice(-30).reverse(); L.show('↩ Return: pick the bill', ss.length ? ss.map(s => `<div style="display:flex;justify-content:space-between;padding:9px;border-bottom:1px solid var(--line)"><span><b>${s.no}</b> · ${esc(DB.party(s.party)?.name || 'Walk-in')} · ${f(s.total)}</span><button class="b" data-act="sale-return" data-id="${s.id}">Return</button></div>`).join('') : '<div class="empty">No sales yet</div>'); },
    exchange: () => { PA.return(); L.toast('Return the old item first, then sell the new one'); },
    recv: () => L.payModal('📥 Receive payment', p => p.type === 'Customer')
  };
  document.addEventListener('click', e => {
    if (document.body.dataset.route !== 'pos' && !e.target.closest('#mw')) return;
    const t = e.target;
    const pa = t.closest('[data-pa]'); if (pa) return PA[pa.dataset.pa]();
    const pt = t.closest('[data-padd]'); if (pt) return add(DB.product(pt.dataset.padd));
    const rm = t.closest('[data-crm]'); if (rm) { cart.splice(+rm.dataset.crm, 1); return draw(); }
    const tb = t.closest('[data-ptab]'); if (tb) { tab = tb.dataset.ptab; pick = ''; return draw(); }
    const pk = t.closest('[data-pick]'); if (pk) { pick = pk.dataset.pick; return draw(); }
    const ti = t.closest('[data-tier]'); if (ti) { tier = ti.dataset.tier; cart.forEach(l => { const p = DB.product(l.pid); if (p) l.price = tier === 'whole' && p.wprice ? p.wprice : p.price; }); return draw(); }
    const rs = t.closest('[data-resume]'); if (rs) { const h = held().splice(+rs.dataset.resume, 1)[0]; DB.save(); cart = h.cart; disc = h.disc; party = h.party; $('#mw').hidden = true; return draw(); }
    const hd = t.closest('[data-hdel]'); if (hd) { held().splice(+hd.dataset.hdel, 1); DB.save(); PA.held(); }
  });
  document.addEventListener('input', e => {
    const t = e.target;
    if (t.id === 'pos-q') { q = t.value; const g = document.querySelector('#s-pos .grid'); if (g) g.innerHTML = grid(); }
    else if (t.dataset.cl) { const [i, k] = t.dataset.cl.split('|'); cart[i][k] = t.value === '' ? 0 : +t.value; clearTimeout(POS._t); POS._t = setTimeout(draw, 500); }
    else if (t.id === 'pos-disc') { disc = t.value; clearTimeout(POS._t); POS._t = setTimeout(draw, 400); }
    else if (t.id === 'pos-rec') { received = t.value; clearTimeout(POS._t); POS._t = setTimeout(draw, 400); }
  });
  document.addEventListener('change', e => {
    const t = e.target;
    if (t.id === 'pos-party') { party = t.value; draw(); }
    if (t.id === 'pos-meth') { method = t.value; draw(); }
    if (t.id === 'pos-date') date = t.value;
  });
  document.addEventListener('keydown', e => {
    if (document.body.dataset.route !== 'pos') return;
    if (e.key === 'F9' || e.key === 'F12') { e.preventDefault(); checkout(); }
    if (e.key === 'F2') { e.preventDefault(); $('#pos-q').focus(); }
    if (e.key === 'Enter' && e.target.id === 'pos-q') {
      const v = e.target.value.trim(), p = d().products.find(x => !x.deleted && (x.barcode === v || x.code === v)) || (() => { const m = d().products.filter(x => !x.deleted && x.name.toLowerCase().includes(v.toLowerCase())); return m.length === 1 ? m[0] : null; })();
      if (p) { q = ''; add(p); $('#pos-q').focus(); } else L.toast('No product with this barcode', 1);
    }
  });
  return { draw, add, get cart() { return cart; } };
})();
if (document.body.dataset.route === 'pos') POS.draw();
