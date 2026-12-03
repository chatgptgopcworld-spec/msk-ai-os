/* Studio 404 POS: binds every page to real data (db.js). */
'use strict';
const L = (function () {
  const d = () => DB.data, f = DB.fmt, r2 = DB.r2;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const dt = iso => { if (!iso) return '—'; const [y, m, dd] = iso.slice(0, 10).split('-'); return `${dd} ${MON[+m - 1]} ${y}`; };
  const tag = s => `<span class="tg ${/Paid|Active|Cleared|Present|Converted|Received|Confirmed/.test(s) ? 'g' : /Partly|Pending|Draft|Open|Ordered|Udhar|Leave/.test(s) ? 'y' : /Cancel|Bounced|Absent|Inactive|Expired/.test(s) ? 'r' : ''}">${esc(s)}</span>`;
  const pname = id => (DB.party(id) || {}).name || 'Walk-in customer';
  const prname = id => (DB.product(id) || {}).name || '—';
  const lnk = (act, id, label, color) => `<span class="lnk" data-act="${act}" data-id="${id}" ${color ? `style="color:${color}"` : ''}>${label}</span>`;
  const iso = (dd) => dd.toISOString().slice(0, 10);
  /* ---------- toast ---------- */
  function toast(m, bad) {
    let t = document.getElementById('toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.appendChild(t); }
    t.textContent = m; t.className = bad ? 'bad on' : 'on'; clearTimeout(t._h); t._h = setTimeout(() => t.className = '', 3200);
  }
  function run(fn, okMsg) { try { const r = fn(); if (okMsg) toast(okMsg); refresh(); return r; } catch (e) { toast(e.message, 1); if (!e.user) console.error(e); return false; } }
  /* ---------- filters (per route) ---------- */
  const F = {};
  function range(chip) {
    const t = new Date(), td = iso(t), c = chip.replace(/^[^A-Za-z]+/, '').trim();
    if (c === 'Today') return [td, td];
    if (c === 'Yesterday') { const y = new Date(t - 864e5); return [iso(y), iso(y)]; }
    if (c === 'Last 7 days') return [iso(new Date(t - 6 * 864e5)), td];
    if (c === 'This week') return [iso(new Date(t - t.getDay() * 864e5)), td];
    if (c === 'This month') return [td.slice(0, 8) + '01', td];
    if (c === 'Last month') { const a = new Date(t.getFullYear(), t.getMonth() - 1, 1), b = new Date(t.getFullYear(), t.getMonth(), 0); return [iso(a), iso(b)]; }
    if (c === 'All time' || c === 'All' || c === 'All purchases') return ['', ''];
    return null;
  }
  const route = () => document.body.dataset.route;
  const fs = () => (F[route()] = F[route()] || { from: '', to: '', q: '', chip: '' });
  function inRange(date) { const s = fs(); return (!s.from || date >= s.from) && (!s.to || date <= s.to); }
  const match = (txt) => { const q = fs().q; return !q || String(txt).toLowerCase().includes(q.toLowerCase()); };

  /* ---------- table override: p.data = [{c:[cells], cls}] ---------- */
  const _table = table;
  table = function (p) {
    if (!p.data) return _table(p);
    const head = `<thead><tr>${p.cols.map(c => `<th class="${isNum(c) ? 'n' : ''}">${c === '' && p.bulk ? '<input type="checkbox" data-all>' : c}</th>`).join('')}</tr></thead>`;
    if (!p.data.length) return `<div class="tw"><table class="t">${head}</table><div class="empty">No records found.</div></div>`;
    const bulk = p.bulk ? `<div class="bulkbar" hidden><b>0 selected</b><button class="b" data-act="labels">📦 Batch labels</button><button class="b r" data-act="del-sel">🗑 Delete selected</button><button class="b" data-act="clear-sel">✕ Clear</button></div>` : '';
    const foot = p.foot ? `<tfoot><tr>${p.foot.map((x, i) => `<th class="${isNum(p.cols[i] || '') ? 'n' : ''}">${x}</th>`).join('')}</tr></tfoot>` : '';
    return `${bulk}<div class="tw"><table class="t">${head}<tbody>${p.data.map(r => `<tr ${r.id ? `data-id="${r.id}"` : ''}>${r.c.map((v, j) => `<td class="${isNum(p.cols[j]) && p.cols[j] !== 'Code' ? 'n' : ''}">${v}</td>`).join('')}</tr>`).join('')}</tbody>${foot}</table></div>`;
  };
  /* ---------- field override: real options ---------- */
  const OPTS = {
    'Customer': () => d().parties.filter(p => p.type === 'Customer' && p.active).map(p => [p.id, p.name]),
    'Supplier': () => d().parties.filter(p => p.type === 'Supplier' && p.active).map(p => [p.id, p.name]),
    'Customer / supplier': () => d().parties.filter(p => p.active).map(p => [p.id, p.name + ' · ' + p.type]),
    'Product': () => d().products.filter(p => !p.deleted).map(p => [p.id, p.name + ' (' + DB.stockOf(p.id) + ')']),
    'Category': () => d().categories.map(c => [c.name, c.name]), 'Parent': () => d().categories.map(c => [c.name, c.name]),
    'Brand': () => d().brands.map(c => [c.name, c.name]), 'Unit': () => d().units.map(u => [u.short, u.name]),
    'Area': () => d().areas.map(a => [a.name, a.name]),
    'Type': () => [['Customer', 'Customer'], ['Supplier', 'Supplier']],
    'Payment method': () => d().methods.filter(m => m.show).map(m => [m.name, m.name]),
    'Paid via': () => d().methods.filter(m => m.show && m.to !== 'udhar').map(m => [m.name, m.name]),
    'Method': () => d().methods.filter(m => m.show && m.to !== 'udhar').map(m => [m.name, m.name]),
    'Which bank?': () => d().banks.map(b => [b.id, b.name]), 'Bank': () => d().banks.map(b => [b.id, b.name]),
    'Employee': () => d().employees.filter(e => e.active).map(e => [e.id, e.name]),
    'Owner / partner': () => d().partners.map(p => [p.id, p.name]),
    'Expense Account': () => d().accounts.filter(a => a.type === 'Expense' && a.code !== '5000' && a.active).map(a => [a.code, a.code + ' - ' + a.name]),
    'Account': () => d().accounts.filter(a => a.active).map(a => [a.code, a.code + ' - ' + a.name]),
    'Route day': () => ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(x => [x, x]),
    'Direction': () => [['Received', 'Received'], ['Issued', 'Issued']],
    'Status': () => [['Active', 'Active'], ['Inactive', 'Inactive']],
    'Correction reason': () => ['Physical count correction', 'Damaged', 'Found extra', 'Opening stock fix', 'Other'].map(x => [x, x]),
    'Delivery man': () => d().employees.map(e => [e.id, e.name])
  };
  OPTS['Expense account'] = OPTS['Expense Account'];
  const optKey = lab => lab.replace(/\*/g, '').replace(/^[^A-Za-z]+/, '').trim();
  const _field = field;
  field = function (spec, inForm) {
    const x = _field(spec, inForm), [lab, type] = spec.split(':'), k = optKey(lab);
    if (type === 'sel') {
      let o = OPTS[k] ? OPTS[k]() : null;
      if (k === 'Type' && route() === 'capital') o = [['Investment', 'Investment'], ['Withdrawal', 'Withdrawal']];
      if (k === 'Type' && route() === 'accounts') o = ['Asset', 'Liability', 'Equity', 'Income', 'Expense'].map(v => [v, v]);
      if (k === 'Type' && route() === 'stock/adjust') o = [['+', '➕ Add to stock'], ['-', '➖ Remove from stock']];
      if (k === 'Sort by') o = [['new', 'Newest first'], ['old', 'Oldest first'], ['big', 'Biggest total']];
      if (k === 'Status' && route() === 'hr/salaries') o = [['Paid', 'Paid'], ['Pending', 'Pending']];
      if (o) x.ctl = `<select class="in" data-k="${esc(k)}"><option value="">${inForm ? '— Select —' : 'All'}</option>${o.map(([v, l]) => `<option value="${esc(v)}">${esc(l)}</option>`).join('')}</select>`;
    } else x.ctl = x.ctl.replace(/^<(input|textarea)/, `<$1 data-k="${esc(k)}"`).replace('value="2026-12-03"', `value="${DB.today()}"`).replace('value="2026-12"', `value="${DB.today().slice(0, 7)}"`);
    if (type === 'date' && !inForm) x.ctl = x.ctl.replace(/value="[^"]*"/, 'value=""');
    return x;
  };
  /* ---------- generic modal form ---------- */
  function modal(title, fields, onSave, btnLabel) {
    // fields: [{k,l,t:'text|num|date|sel|area|ro|file',o:[[v,l]],v,req,full}]
    const ctl = fl => {
      const v = fl.v == null ? '' : fl.v;
      if (fl.t === 'sel') return `<select class="in" data-f="${fl.k}">${fl.noblank ? '' : '<option value="">— Select —</option>'}${(typeof fl.o === 'function' ? fl.o() : fl.o || []).map(([a, b]) => `<option value="${esc(a)}" ${String(a) === String(v) ? 'selected' : ''}>${esc(b)}</option>`).join('')}</select>`;
      if (fl.t === 'area') return `<textarea class="in" data-f="${fl.k}">${esc(v)}</textarea>`;
      if (fl.t === 'html') return fl.html;
      return `<input class="in" data-f="${fl.k}" type="${fl.t === 'num' ? 'number' : fl.t === 'date' ? 'date' : fl.t === 'file' ? 'file' : 'text'}" ${fl.t === 'num' ? 'step="any" style="text-align:right"' : ''} value="${esc(fl.t === 'date' && !v ? DB.today() : v)}" ${fl.t === 'ro' ? 'readonly style="background:#f9fafb"' : ''} placeholder="${esc(fl.ph || '')}">`;
    };
    $('#mt').textContent = title;
    $('#mb').innerHTML = `<div class="form">${fields.map(fl => `<label class="${fl.full || fl.t === 'area' || fl.t === 'html' ? 'full' : ''}">${esc(fl.l)}${fl.req ? ' *' : ''}${ctl(fl)}</label>`).join('')}</div><div class="fa"><button class="b" data-x>Cancel</button><button class="b p" data-save>${esc(btnLabel || 'Save')}</button></div>`;
    $('#mw').hidden = false;
    const first = $('#mb [data-f]'); if (first) setTimeout(() => first.focus(), 30);
    $('#mb [data-save]').onclick = () => {
      const vals = {}; $('#mb').querySelectorAll('[data-f]').forEach(e => vals[e.dataset.f] = e.type === 'checkbox' ? e.checked : e.value);
      const miss = fields.find(fl => fl.req && !String(vals[fl.k] || '').trim());
      if (miss) return toast(miss.l + ' is required', 1);
      try { const r = onSave(vals); if (r !== false) { $('#mw').hidden = true; refresh(); } } catch (e) { toast(e.message, 1); if (!e.user) console.error(e); }
    };
  }
  function show(title, html, wide) {
    $('#mt').textContent = title; $('#mb').innerHTML = html; $('#mw').hidden = false;
    $('#mw .md').style.maxWidth = wide ? '920px' : '';
  }
  /* ---------- party / product forms ---------- */
  const partyForm = (p = {}) => modal(p.id ? 'Edit ' + p.name : 'Add Customer / Supplier', [
    { k: 'name', l: 'Name', req: 1, v: p.name }, { k: 'type', l: 'Type', t: 'sel', o: [['Customer', 'Customer'], ['Supplier', 'Supplier']], v: p.type || 'Customer', noblank: 1 },
    { k: 'phone', l: 'Phone', v: p.phone }, { k: 'area', l: 'Area', t: 'sel', o: OPTS.Area, v: p.area },
    { k: 'address', l: 'Address', t: 'area', v: p.address }, ...(p.id ? [{ k: 'active', l: 'Status', t: 'sel', o: [['1', 'Active'], ['0', 'Inactive']], v: String(p.active), noblank: 1 }] : [{ k: 'opening', l: 'Opening balance (they owe / we owe)', t: 'num' }])
  ], v => { if (p.id) { Object.assign(p, v, { active: +v.active }); DB.save(); toast('Saved'); } else { DB.addParty(v); toast('Added'); } });
  const productForm = (p = {}) => modal(p.id ? 'Edit ' + p.name : 'Add Product', [
    { k: 'name', l: 'Product name', req: 1, v: p.name }, { k: 'code', l: 'Code', v: p.code, ph: 'Auto' },
    { k: 'cat', l: 'Category', t: 'sel', o: OPTS.Category, v: p.cat }, { k: 'brand', l: 'Brand', t: 'sel', o: OPTS.Brand, v: p.brand },
    { k: 'unit', l: 'Unit', t: 'sel', o: OPTS.Unit, v: p.unit || 'pcs', noblank: 1 }, { k: 'barcode', l: 'Barcode', v: p.barcode },
    { k: 'cost', l: 'Purchase price', t: 'num', req: 1, v: p.cost }, { k: 'price', l: 'Sale price', t: 'num', req: 1, v: p.price },
    { k: 'wprice', l: 'Wholesale price', t: 'num', v: p.wprice }, ...(p.id ? [] : [{ k: 'opening', l: 'Opening stock', t: 'num' }]),
    { k: 'alert', l: 'Low-stock alert', t: 'num', v: p.alert }, { k: 'expiry', l: 'Expiry date', t: 'date', v: p.expiry || ' ' }
  ], v => {
    v.expiry = (v.expiry || '').trim();
    if (p.id) { DB.updateProduct(p.id, { ...v, cost: r2(v.cost), price: r2(v.price), wprice: r2(v.wprice) || r2(v.price), alert: r2(v.alert) }); toast('Saved'); }
    else { DB.addProduct(v); toast('Product added'); }
  });
  /* ---------- page binders ---------- */
  const LIVE = {};
  const kfS = (l, v, s) => [l, v, s];
  LIVE.sales = p => {
    let list = d().sales.filter(s => inRange(s.date) && match(s.no + ' ' + pname(s.party)));
    const ch = fs().chip;
    if (/Udhaar/.test(ch)) list = list.filter(s => s.due > 0 && s.status !== 'Cancelled');
    if (/Credit without/.test(ch)) list = list.filter(s => s.due > 0 && !s.party);
    const sort = fs().sort; list.sort((a, b) => sort === 'old' ? a.at.localeCompare(b.at) : sort === 'big' ? b.total - a.total : b.at.localeCompare(a.at));
    p.data = list.map(s => ({ id: s.id, c: [lnk('sale-view', s.id, s.no), dt(s.date), esc(pname(s.party)), s.lines.length, esc(s.method), f(s.total), tag(s.status), `<div class="rowmenu" tabindex="0"><button class="b" style="padding:4px 9px">Actions ▾</button><div class="rm"><a data-act="sale-view" data-id="${s.id}">👁 View</a><a data-act="sale-print" data-id="${s.id}">🖨 Print</a><a data-act="sale-share" data-id="${s.id}">📤 Share</a>${s.status !== 'Cancelled' ? `<a data-act="sale-return" data-id="${s.id}">↩ Return</a><a data-act="sale-cancel" data-id="${s.id}" style="color:#be123c">✕ Cancel sale</a>` : ''}</div></div>`] }));
  };
  LIVE.parties = p => {
    const ps = d().parties, cu = ps.filter(x => x.type === 'Customer'), su = ps.filter(x => x.type === 'Supplier');
    const cb = cu.map(x => DB.partyBalance(x.id)), sb = su.map(x => DB.partyBalance(x.id));
    p.cnt = ps.length + ' Customers & Suppliers';
    p.cards = [['CUSTOMERS', cu.length], ['UDHAR ACCOUNTS', cb.filter(b => b > 0).length, 'r'], ['CUSTOMER CREDIT (UDHAR)', f(cb.filter(b => b > 0).reduce((a, b) => a + b, 0)), 'R'], ['SUPPLIERS', su.length, 'y'], ['PAYABLE ACCOUNTS', sb.filter(b => b > 0).length], ['SUPPLIER CREDIT (PAYABLE)', f(sb.filter(b => b > 0).reduce((a, b) => a + b, 0)), 'Y']];
    const s = fs();
    p.data = ps.filter(x => (!s.Type || x.type === s.Type) && (!s.Status || (s.Status === 'Active') === !!x.active) && match(x.name + ' ' + x.phone)).map(x => { const b = DB.partyBalance(x.id); return { id: x.id, c: [lnk('khata', x.id, esc(x.name)), esc(x.type), esc(x.phone || '—'), `<b style="color:${b > 0 ? (x.type === 'Supplier' ? '#b45309' : '#be123c') : '#334155'}">${f(b)}</b>`, lnk('party-edit', x.id, 'Edit') + ' · ' + lnk('khata', x.id, '📒 Khata')] }; });
  };
  LIVE.products = p => {
    const list = d().products.filter(x => !x.deleted && match(x.name + ' ' + x.code + ' ' + x.barcode) && (fs().chip !== 'nobarcode' || !x.barcode));
    p.cnt = list.length + ' Products';
    p.data = list.map(x => ({ id: x.id, c: [`<input type="checkbox" data-sel="${x.id}">`, `<span style="font-size:20px">${x.img || '📦'}</span>`, esc(x.code), lnk('prod-edit', x.id, esc(x.name)), esc(x.cat || '—'), f(x.cost), f(x.price), DB.stockOf(x.id) + ' ' + esc(x.unit), lnk('prod-edit', x.id, 'Edit') + ' · ' + `<span class="lnk" data-go="stock/purchases/create" style="color:#047857">📥 Receive purchase</span> · ` + lnk('label', x.id, '🖨 Label') + ' · ' + lnk('prod-del', x.id, '🗑 Delete', '#be123c')] }));
  };
  const simpleList = (list, cols) => p => { p.data = d()[list].filter(x => match(JSON.stringify(x))).map(x => ({ id: x.id, c: cols(x) })); };
  LIVE.categories = simpleList('categories', x => [esc(x.name), esc(x.code || '—'), esc(x.parent || '—'), tag('Active'), lnk('simple-del', 'categories:' + x.id, 'Delete', '#be123c')]);
  LIVE.brands = simpleList('brands', x => [esc(x.name), esc(x.code || '—'), tag('Active'), lnk('simple-del', 'brands:' + x.id, 'Delete', '#be123c')]);
  LIVE.units = simpleList('units', x => [esc(x.name), esc(x.short), lnk('simple-del', 'units:' + x.id, 'Delete', '#be123c')]);
  LIVE['parties/areas'] = simpleList('areas', x => [esc(x.name), esc(x.day || '—'), d().parties.filter(p => p.area === x.name).length, lnk('simple-del', 'areas:' + x.id, 'Delete', '#be123c')]);
  LIVE.stock = p => {
    const ps = d().products.filter(x => !x.deleted), st = ps.map(x => DB.stockOf(x.id));
    const val = ps.reduce((s, x, i) => s + Math.max(0, st[i]) * x.cost, 0);
    const mon = DB.today().slice(0, 8) + '01';
    const wo = d().moves.filter(m => m.date >= mon && /Write-off/.test(m.type)).reduce((s, m) => s - m.qty * m.cost, 0);
    const au = d().audits.filter(a => a.date >= mon), sh = au.filter(a => a.value < 0).reduce((s, a) => s - a.value, 0), ex = au.filter(a => a.value > 0).reduce((s, a) => s + a.value, 0);
    p.cnt = ps.length + ' Products';
    p.kf = [kfS('📦 Products', ps.length), kfS('✅ In stock', st.filter(q => q > 0).length), kfS('⚠️ Low stock', ps.filter((x, i) => st[i] > 0 && st[i] <= x.alert).length), kfS('🚨 Out of stock', st.filter(q => q <= 0).length), kfS('⏸ Inactive', ps.filter(x => !x.active).length), kfS('💰 Stock value', f(val)), kfS('🗑 Wastage this month', f(wo)), kfS('📋 Stock count this month', 'Net ' + f(ex - sh), 'Short ' + f(sh) + ' · Extra ' + f(ex))];
    p.data = ps.filter(x => match(x.name + x.code)).map((x, i) => { const q = DB.stockOf(x.id); return { c: [esc(x.name), esc(x.code), esc(x.cat || '—'), f(x.cost), `<b style="color:${q <= 0 ? '#dc2626' : q <= x.alert ? '#c2410c' : 'inherit'}">${q}</b>`, x.alert || 0, f(Math.max(0, q) * x.cost), lnk('moves', x.id, 'Detail')] }; });
  };
  LIVE.reorder = p => { p.data = d().products.filter(x => !x.deleted && DB.stockOf(x.id) <= x.alert).map(x => { const lp = [...d().purchases].reverse().find(pu => pu.lines.some(l => l.pid === x.id)); return { c: [esc(x.name), esc(lp ? pname(lp.supplier) : '—'), DB.stockOf(x.id), x.alert, Math.max(1, x.alert * 2 - DB.stockOf(x.id)), f(x.cost)] }; }); };
  LIVE['stock/audit-report'] = p => {
    const s = fs(), ms = d().moves.filter(m => inRange(m.date) && (!s.Product || m.pid === s.Product));
    const sum = t => ms.filter(m => t(m)); const qty = a => a.reduce((x, m) => x + Math.abs(m.qty), 0), amt = a => a.reduce((x, m) => x + Math.abs(m.qty * m.cost), 0);
    const sl = sum(m => m.type === 'Sale'), pu = sum(m => m.type === 'Purchase'), rt = sum(m => /return/i.test(m.type)), ad = sum(m => /Adjust/.test(m.type));
    p.kf = [kfS('Total sales', f(amt(sl)), qty(sl) + ' qty'), kfS('Total purchases', f(amt(pu)), qty(pu) + ' qty'), kfS('Returns', '↩ ' + f(amt(rt))), kfS('Stock adjustments', '+' + ad.filter(m => m.qty > 0).length + ' / −' + ad.filter(m => m.qty < 0).length)];
    p.data = [...ms].reverse().map(m => ({ c: [esc(m.ref) + '<br><small class="mut">' + dt(m.date) + ' · ' + esc(m.type) + '</small>', esc(prname(m.pid)), `<b style="color:${m.qty < 0 ? '#be123c' : '#047857'}">${m.qty > 0 ? '+' : ''}${m.qty}</b>`, f(Math.abs(m.qty * m.cost)), m.after, ''] }));
  };
  const retRows = type => p => { p.data = d().returns.filter(x => (!type || x.type === type || fs().chip === 'All') && inRange(x.date)).reverse().map(x => ({ c: [dt(x.date), esc(x.type), esc(x.no), esc(x.party ? pname(x.party) : '—'), esc(x.src || x.note || '—'), 'Main Branch', esc(x.user), tag('Done'), f(x.total)] })); };
  LIVE.returns = retRows(''); LIVE['stock/purchase-returns'] = retRows('Purchase return');
  LIVE['stock/transfers'] = p => { p.kf = [kfS('Transfers', d().transfers.length), kfS('Items', 0), kfS('Total qty', 0), kfS('Value (cost)', f(0))]; p.data = []; };
  LIVE['stock/audits'] = p => {
    const a = d().audits.filter(x => inRange(x.date)), sh = a.filter(x => x.value < 0).reduce((s, x) => s - x.value, 0), ex = a.filter(x => x.value > 0).reduce((s, x) => s + x.value, 0);
    p.kf = [kfS('Stock audit', a.length), kfS('Shortage', f(sh)), kfS('Extra', f(ex)), kfS('Net', f(ex - sh))];
    p.data = [...a].reverse().map(x => ({ c: [dt(x.date), esc(prname(x.pid)), x.diff > 0 ? '+' + x.diff : x.diff, f(x.value), esc(x.user), esc(x.reason + (x.note ? ' · ' + x.note : ''))] }));
  };
  LIVE['stock/purchases'] = p => {
    let l = d().purchases.filter(x => inRange(x.date) && match(x.no + pname(x.supplier) + x.inv) && (!fs().Supplier || x.supplier === fs().Supplier));
    if (/Udhar due/.test(fs().chip)) l = l.filter(x => x.due > 0);
    p.data = [...l].reverse().map(x => ({ c: [dt(x.date), lnk('pur-view', x.id, x.no), esc(x.supplier ? pname(x.supplier) : 'Cash purchase'), x.lines.length, f(x.total), f(x.paid), `<b style="color:${x.due > 0 ? '#b45309' : 'inherit'}">${f(x.due)}</b>`, lnk('pur-view', x.id, 'View') + (x.due > 0 ? ' · ' + lnk('pur-pay', x.id, '💵 Pay', '#047857') : '')] }));
  };
  LIVE['purchase-orders'] = simpleList('purchaseOrders', x => [esc(x.no), dt(x.date), esc(pname(x.supplier)), dt(x.expected), tag(x.status || 'Draft'), '—']);
  LIVE.estimates = simpleList('estimates', x => [esc(x.no), dt(x.date), esc(pname(x.party)), dt(x.valid), f(x.total), tag(x.status || 'Open'), '—']);
  LIVE['sale-orders'] = simpleList('saleOrders', x => ['<input type="checkbox">', esc(x.no), esc(pname(x.party)), f(x.total), tag(x.status || 'Open'), '—']);
  LIVE['delivery-notes'] = simpleList('deliveryNotes', x => [esc(x.no), dt(x.date), esc(x.so || '—'), esc(pname(x.party)), tag(x.status || 'Draft'), '—']);
  LIVE.accounts = p => { const t = fs().Type; p.data = d().accounts.filter(a => (!t || a.type === t) && match(a.code + a.name)).map(a => ({ c: [esc(a.code), lnk('ledger', a.code, esc(a.name)), esc(a.type), tag(a.active ? 'Active' : 'Inactive'), f(DB.bal(a.code) * (/Asset|Expense/.test(a.type) ? 1 : -1))] })); p.cols = ['Code', 'Name', 'Type', 'Status', 'Balance']; };
  LIVE['bank-accounts'] = p => {
    const chq = d().cheques.filter(c => c.dir === 'Received' && c.status === 'Pending');
    p.kf = [kfS('🏦 Money in all banks now', f(DB.bal('1100'))), kfS('📥 Cheques in hand', f(chq.reduce((s, c) => s + c.amount, 0)), chq.length + ' cheque · not in the bank yet')];
    p.data = d().banks.map(b => ({ c: [esc(b.name), esc(b.title || '—'), esc(b.number || '—'), f(b.opening), f(DB.bal('1100', { bank: b.id })), tag('Active'), lnk('bank-ledger', b.id, 'Ledger')] }));
  };
  LIVE.expenses = p => {
    const s = fs(); const l = d().expenses.filter(x => inRange(x.date) && (!s['Expense Account'] || x.acc === s['Expense Account']) && (!s['Payment method'] || x.method === s['Payment method']) && match(x.no + x.note));
    const all = d().expenses, cash = all.filter(x => DB.methodAcc(x.method).code === '1000').reduce((a, x) => a + x.amount, 0);
    p.totHead = [s.chip && s.chip !== 'All time' ? 'Total Expenses (' + s.chip + ')' : 'Total Expenses (All time)', f(l.reduce((a, x) => a + x.amount, 0)), l.length + ' expenses', ['Payment method:', 'Cash ' + f(cash), 'Other ' + f(all.reduce((a, x) => a + x.amount, 0) - cash)], '+ Add Expense*'];
    p.data = [...l].reverse().map(x => ({ c: [esc(x.no), dt(x.date), esc(x.acc + ' - ' + (DB.acc(x.acc) || {}).name), esc((x.note || '') + ' · ' + x.method), f(x.amount)] }));
  };
  LIVE.journal = p => { p.data = [...d().journal].filter(v => inRange(v.date) && match(v.no + v.narr)).reverse().map(v => { const t = v.lines.reduce((s, l) => s + l.dr, 0); return { c: [lnk('jv', v.no, v.no), dt(v.date), esc(v.narr), f(t), f(t)] }; }); };
  LIVE.capital = p => {
    const c = d().capital, inv = c.filter(x => x.type === 'Investment').reduce((s, x) => s + x.amount, 0), wd = c.filter(x => x.type === 'Withdrawal').reduce((s, x) => s + x.amount, 0);
    p.kf = [kfS('Money in business', f(-DB.bal('3000') - -DB.bal('3100') * 0), 'Capital account balance'), kfS('Money taken out', f(wd)), kfS('Loss not shared yet', f(0)), kfS('Owner / partner', d().partners.length)];
    p.data = [...c].reverse().map(x => ({ c: [dt(x.date), esc(x.no), esc(x.type), esc((d().partners.find(q => q.id === x.partner) || {}).name || 'Owner'), esc(x.note || '—'), f(x.amount), lnk('jv', x.jv, 'View')] }));
  };
  LIVE.cheques = p => {
    const c = d().cheques, pend = dir => c.filter(x => x.dir === dir && x.status === 'Pending');
    p.kf = [kfS('📥 Cheques in hand', f(pend('Received').reduce((s, x) => s + x.amount, 0)), pend('Received').length + ' cheque · not in the bank yet'), kfS('📤 Cheques given, not cleared', f(pend('Issued').reduce((s, x) => s + x.amount, 0)), pend('Issued').length + ' cheque · not out of the bank yet')];
    p.data = [...c].reverse().map(x => ({ c: [esc(x.chq), esc(x.dir), esc((d().banks.find(b => b.id === x.bank) || {}).name || x.bank || '—'), esc(pname(x.party)), f(x.amount), dt(x.date), tag(x.status), x.status === 'Pending' ? `<button class="b" style="padding:4px 8px;color:#047857" data-act="chq-clear" data-id="${x.id}">✓ Cleared</button> <button class="b" style="padding:4px 8px;color:#be123c" data-act="chq-bounce" data-id="${x.id}">↩ Bounced</button>` : '—'] }));
  };
  LIVE['parties/credit-recovery'] = p => {
    const v = d().journal.filter(j => /^Payment received/.test(j.narr) && inRange(j.date));
    const rows = v.map(j => { const l = j.lines.find(x => x.acc === '1200'), m = j.lines.find(x => x.dr); return { date: j.date, party: l.party, amt: l.cr, acc: m.acc }; });
    const tot = rows.reduce((s, r) => s + r.amt, 0);
    p.kf = [kfS('Recovery total', f(tot)), kfS('🧾 Entries', rows.length), kfS('👥 Customers paid', new Set(rows.map(r => r.party)).size), kfS('💳 By payment method', 'Cash ' + f(rows.filter(r => r.acc === '1000').reduce((s, r) => s + r.amt, 0)), 'Bank / other ' + f(rows.filter(r => r.acc !== '1000').reduce((s, r) => s + r.amt, 0)))];
    p.data = rows.reverse().map(r => ({ c: [dt(r.date), esc(pname(r.party)), f(r.amt), r.acc === '1000' ? 'Cash' : 'Bank', ''] }));
  };
  LIVE['reports/parties'] = p => { p.data = d().parties.filter(x => (!fs().Type || x.type === fs().Type) && match(x.name)).map(x => ({ c: [esc(x.name), esc((d().areas.find(a => a.name === x.area) || {}).day || '—'), esc(x.phone || '—'), f(DB.partyBalance(x.id))] })); };
  LIVE['products/deleted'] = p => { p.data = d().products.filter(x => x.deleted).map(x => ({ c: [dt(x.deleted), esc(x.name), esc(d().settings.user), x.writtenOff || 0, d().sales.filter(s => s.lines.some(l => l.pid === x.id)).length] })); };
  LIVE['reports/sales'] = p => {
    const l = d().sales.filter(s => inRange(s.date) && s.status !== 'Cancelled');
    const sub = l.reduce((a, s) => a + s.sub, 0), less = l.reduce((a, s) => a + s.disc, 0), cost = l.reduce((a, s) => a + s.cost, 0), tax = l.reduce((a, s) => a + s.tax, 0), tot = l.reduce((a, s) => a + s.total, 0);
    const ret = d().returns.filter(r => r.type === 'Sale return' && inRange(r.date)).reduce((a, r) => a + r.total, 0);
    p.kf = [kfS('🧾 Net invoices', l.length), kfS('💵 Subtotal', f(sub)), kfS('➖ Less', f(less + ret)), kfS('📦 Cost price', f(cost)), kfS('🧮 Net tax', f(tax)), kfS('💰 Net total', f(tot - ret)), kfS('📈 Profit', f(l.reduce((a, s) => a + s.profit, 0)))];
    p.data = [...l].reverse().map(s => ({ c: ['<input type="checkbox">', lnk('sale-view', s.id, s.no), dt(s.date), esc(pname(s.party)), s.lines.length, esc(s.method), f(s.tax), f(s.total), tag(s.status), lnk('sale-print', s.id, '🖨')] }));
  };
  LIVE['reports/profit'] = p => {
    const s = fs(), r = DB.pnl(s.from, s.to); p._pnl = r;
    const days = {}; d().sales.filter(x => x.status !== 'Cancelled' && inRange(x.date)).forEach(x => { const k = x.date; days[k] = days[k] || [0, 0]; days[k][0] += x.total - x.tax; days[k][1] += x.cost; });
    p.kf = [kfS('💵 Revenue', f(r.revenue)), kfS('📦 Cost of goods', f(r.cogs)), kfS('🏷️ Discount', f(d().sales.filter(x => x.status !== 'Cancelled' && inRange(x.date)).reduce((a, x) => a + x.disc, 0)), 'already deducted'), kfS('📈 Net profit', f(r.net)), kfS('📊 Margin', r.revenue ? (r.net / r.revenue * 100).toFixed(1) + '%' : '0%')];
    p.data = Object.keys(days).sort().reverse().map(k => ({ c: [dt(k), f(days[k][0]), f(days[k][1]), f(days[k][0] - days[k][1]), days[k][0] ? ((days[k][0] - days[k][1]) / days[k][0] * 100).toFixed(1) + '%' : '—'] }));
  };
  LIVE['reports/stock'] = p => { const ps = d().products.filter(x => !x.deleted), v = (k) => ps.reduce((s, x) => s + Math.max(0, DB.stockOf(x.id)) * x[k], 0); p.kf = [kfS('📦 Products', ps.length), kfS('🏷️ Stock value (cost)', f(v('cost'))), kfS('💵 Stock value (sale)', f(v('price'))), kfS('📈 Potential profit', f(v('price') - v('cost')))]; p.data = ps.filter(x => match(x.name)).map(x => ({ c: [esc(x.name), esc(x.cat || '—'), DB.stockOf(x.id), f(x.cost), f(Math.max(0, DB.stockOf(x.id)) * x.cost)] })); };
  LIVE['reports/staff-performance'] = p => { const l = d().sales.filter(s => s.status !== 'Cancelled' && inRange(s.date)); const by = {}; l.forEach(s => { by[s.user] = by[s.user] || [0, 0, 0]; by[s.user][0]++; by[s.user][1] += s.total; by[s.user][2] += s.profit; }); const e = Object.entries(by); p.kf = [kfS('Employee', e.length), kfS('Sales', f(l.reduce((a, s) => a + s.total, 0))), kfS('Commission', f(0))]; p.data = e.map(([u, v], i) => { const em = d().employees.find(x => x.name === u); return { c: [i + 1, esc(u), v[0], f(v[1]), f(v[2]), f(em ? v[1] * em.comm / 100 : 0)] }; }); };
  LIVE['hr/employees'] = p => { p.data = d().employees.map(e => ({ c: [esc(e.name), esc(e.role || '—'), 'Main Branch', f(e.salary), f(0), tag(e.active ? 'Active' : 'Inactive'), lnk('emp-toggle', e.id, e.active ? 'Deactivate' : 'Activate')] })); };
  LIVE['hr/attendance'] = p => { const day = fs().Date || DB.today(); p.data = d().employees.filter(e => e.active).map(e => { const a = d().attendance.find(x => x.emp === e.id && x.date === day) || {}; return { c: [esc(e.name), `<select class="in" style="padding:5px;min-height:36px" data-att="${e.id}|${day}|status">${['', 'Present', 'Absent', 'Leave'].map(o => `<option ${a.status === o ? 'selected' : ''}>${o}</option>`).join('')}</select>`, `<input class="in" type="time" style="min-height:36px" value="${a.in || ''}" data-att="${e.id}|${day}|in">`, `<input class="in" type="time" style="min-height:36px" value="${a.out || ''}" data-att="${e.id}|${day}|out">`, `<input class="in" style="min-height:36px" value="${esc(a.note || '')}" data-att="${e.id}|${day}|note">`] }; }); };
  LIVE['hr/salaries'] = p => {
    const per = fs().Period || DB.today().slice(0, 7), em = d().employees.filter(e => e.active), paid = d().salaries.filter(s => s.period === per);
    p.kf = [kfS('Employees', em.length), kfS('Pending', f(em.filter(e => !paid.some(s => s.emp === e.id)).reduce((a, e) => a + e.salary, 0)), em.filter(e => !paid.some(s => s.emp === e.id)).length + ' employees'), kfS('Paid', f(paid.reduce((a, s) => a + s.net, 0)), paid.length + ' employee'), kfS('Total', f(em.reduce((a, e) => a + e.salary, 0)))];
    p.data = em.map(e => { const s = paid.find(x => x.emp === e.id); const adv = d().advances.filter(a => a.emp === e.id && !a.settled).reduce((a, x) => a + x.amount, 0); return { c: [esc(e.name), f(e.salary), f(s ? s.allow : 0), f(s ? s.comm : 0), f(s ? s.deduct : adv), f(s ? s.net : e.salary - adv), esc(s ? s.method : '—'), s ? tag('Paid') : `<button class="b p" style="padding:4px 10px;min-height:34px" data-act="pay-salary" data-id="${e.id}|${per}">Pay</button>`] }; });
  };
  LIVE['hr/salaries?advances'] = p => { p.data = [...d().advances].reverse().map(a => ({ c: [dt(a.date), esc((d().employees.find(e => e.id === a.emp) || {}).name), f(a.amount), esc(a.method), esc(a.note || (a.settled ? 'Deducted from salary' : '—'))] })); };
  LIVE['parties/payment-reminders'] = p => { const r = d().reminders, t = DB.today(); p.kf = [kfS('To collect today', f(r.filter(x => x.date === t).reduce((s, x) => s + DB.partyBalance(x.customer), 0))), kfS('Overdue', r.filter(x => x.date < t).length), kfS('Today', r.filter(x => x.date === t).length), kfS('Upcoming', r.filter(x => x.date > t).length)]; };
  /* ---------- renderPage hook ---------- */
  const _render = renderPage;
  renderPage = function (r) {
    const p = P[r];
    if (p && LIVE[r]) try { LIVE[r](p); } catch (e) { console.error(e); }
    let h = _render(r);
    return h;
  };
  /* custom pages */
  CUSTOM.purchase = () => {
    const sup = OPTS.Supplier().map(([v, l]) => `<option value="${v}">${esc(l)}</option>`).join('');
    const meth = OPTS['Payment method']().map(([v, l]) => `<option>${esc(l)}</option>`).join('');
    return `<div class="card" style="margin-bottom:12px"><div class="filters">
      <div class="f" style="flex:2"><label>Supplier</label><div class="cust"><select class="in" id="pu-sup"><option value="">Cash purchase (no supplier) / Select supplier…</option>${sup}</select><button data-act="party-add">+</button></div></div>
      <div class="f"><label>Supplier invoice no.</label><input class="in" id="pu-inv"></div><div class="f"><label>Purchase date *</label><input class="in" type="date" id="pu-date" value="${DB.today()}"></div><div class="f"><label>Branch</label><input class="in" value="Main Branch" readonly></div></div>
      <div class="filters"><div class="f" style="flex:5"><label>Scan barcode</label><input class="in" id="pu-scan" placeholder="Scan or type barcode, then press Enter" list="pu-pl"><datalist id="pu-pl">${d().products.filter(x => !x.deleted).map(x => `<option value="${esc(x.barcode || x.code)}">${esc(x.name)}</option>`).join('')}</datalist></div><div><button class="b p" data-act="pu-add">+ Add</button></div></div></div>
    <div class="card" style="margin-bottom:12px"><div class="ch"><h3>Products</h3><button class="b p" data-act="pu-line">+ Add product line</button></div><div id="pu-lines"></div></div>
    <div style="display:grid;grid-template-columns:2fr 1fr;gap:12px"><div class="card"><h3>Payment</h3><div class="form" style="margin-top:10px"><label>Payment method *<select class="in" id="pu-meth">${meth}</select></label><label>Paid now<input class="in" id="pu-paid" type="number" placeholder="Full amount"></label><label>Note<input class="in" id="pu-note"></label><label class="ck full"><input type="checkbox" id="pu-upd" checked> Update product cost from this purchase</label></div></div>
      <div class="rev"><b>Review</b><div class="rw"><span>Subtotal</span><span id="pu-sub">${f(0)}</span></div><div class="rw"><span>Bill discount</span><input class="in" id="pu-disc" type="number" style="width:110px;padding:4px 8px" value="0"></div><div class="rw tt"><span>Total</span><span id="pu-tot">${f(0)}</span></div><div style="display:flex;gap:8px;margin-top:14px"><button class="b" style="flex:1" data-go="stock/purchases">Cancel</button><button class="b" style="flex:2;background:#059669;border-color:#059669;color:#fff" data-act="pu-save">✓ Confirm &amp; receive purchase</button></div></div></div>
    <div class="fkeys"><span><b>F2</b>Supplier</span><span><b>F4</b>Payment method</span><span><b>F6</b>Supplier invoice no.</span><span><b>F8</b>Scan barcode</span><span><b>F12</b>Save</span></div>`;
  };
  let PU = [];
  function puDraw() {
    const box = $('#pu-lines'); if (!box) return;
    box.innerHTML = PU.length ? `<div class="tw"><table class="t"><thead><tr><th>Product</th><th class="n">Qty</th><th class="n">Cost each</th><th class="n">Amount</th><th></th></tr></thead><tbody>${PU.map((l, i) => `<tr><td>${esc(prname(l.pid))}</td><td class="n"><input class="in" type="number" step="any" style="width:90px;min-height:36px;text-align:right" data-pu="${i}|qty" value="${l.qty}"></td><td class="n"><input class="in" type="number" step="any" style="width:110px;min-height:36px;text-align:right" data-pu="${i}|cost" value="${l.cost}"></td><td class="n">${f(l.qty * l.cost)}</td><td><span class="lnk" data-act="pu-rm" data-id="${i}" style="color:#be123c">✕</span></td></tr>`).join('')}</tbody></table></div>` : '<div class="drop">📦<br>Scan or type item code, then press Enter</div>';
    const sub = PU.reduce((s, l) => s + l.qty * l.cost, 0); $('#pu-sub').textContent = f(sub); $('#pu-tot').textContent = f(sub - r2(($('#pu-disc') || {}).value));
  }
  const puAdd = pid => { const p = DB.product(pid); if (!p) return toast('Product not found', 1); const l = PU.find(x => x.pid === pid); if (l) l.qty++; else PU.push({ pid, qty: 1, cost: p.cost }); puDraw(); };
  CUSTOM.expense = () => `<div class="card"><div class="form" style="grid-template-columns:1fr 1fr">
    <label class="full">Expense Account *<select class="in" id="ex-acc">${OPTS['Expense Account']().map(([v, l]) => `<option value="${v}">${esc(l)}</option>`).join('')}</select><span class="lnk" style="font-size:12px" data-act="acc-add">+ Add expense category</span></label>
    <label>Amount *<input class="in" id="ex-amt" type="number" step="any" placeholder="0" style="text-align:right"></label><label>📅 Date<input class="in" type="date" id="ex-date" value="${DB.today()}"></label>
    <label class="full">Paid via *<select class="in" id="ex-meth" style="max-width:50%">${d().methods.filter(m => m.show).map(m => `<option>${esc(m.name)}</option>`).join('')}</select></label>
    <label class="full">🏭 Supplier <span style="font-weight:600;color:var(--mut)">(optional)</span><select class="in" id="ex-sup"><option value="">Select…</option>${OPTS.Supplier().map(([v, l]) => `<option value="${v}">${esc(l)}</option>`).join('')}</select></label>
    <label class="full">Note<input class="in" id="ex-note" placeholder="Why this payment (e.g. Shop rent December)"></label></div>
    <div class="fa"><button class="b" data-go="expenses">Cancel</button><button class="b p" data-act="ex-save">💾 Save</button></div></div><p style="text-align:center;color:var(--mut);font-size:12px">This posts a double entry automatically: the expense account is debited and cash or bank is credited.</p>`;
  CUSTOM.dayclose = () => {
    const t = DB.today(), day = DB.dayFor(t), a = DB.dayActivity(t), expected = a.books;
    const open = day && day.openAt ? `<div class="card" style="margin-bottom:12px;background:#ecfdf5;border-color:#a7f3d0;color:#065f46;font-weight:800">🟢 Day opened at ${new Date(day.openAt).toLocaleTimeString('en-PK', { hour: '2-digit', minute: '2-digit' })} by ${esc(day.openBy)} <span style="font-weight:600;color:#047857">· Counted then: ${f(day.openCash)}</span></div>` : `<div class="card" style="margin-bottom:12px;background:#fffbeb;border-color:#fde68a"><div style="display:flex;gap:12px;align-items:end;flex-wrap:wrap"><label style="flex:1;display:grid;gap:6px;font-weight:600">🔓 Open the day: cash counted in the drawer now<input class="in" id="do-cash" type="number" step="any" placeholder="0" style="text-align:right"></label><button class="b p" data-act="day-open">Open day</button></div></div>`;
    const closed = day && day.closeAt ? `<div class="card" style="margin-bottom:12px;background:#e6f5ff;border-color:#bfe6ff;color:#064f86;font-weight:700">🔐 Day closed at ${new Date(day.closeAt).toLocaleTimeString('en-PK', { hour: '2-digit', minute: '2-digit' })}: counted ${f(day.counted)}, expected ${f(day.expected)}, difference ${f(day.diff)}</div>` : '';
    return open + closed + `<div class="card"><h3>Drawer reconciliation</h3><div class="form" style="margin:12px 0"><label>📅 Date<input class="in" type="date" value="${t}" readonly></label><label>Opening Cash<input class="in" value="${f(a.opening)}" readonly style="background:#f9fafb;text-align:right"><small style="color:var(--mut);font-weight:600">Pre-filled from the day open count.</small></label></div>
    <div style="background:#f9fafb;border-radius:10px;padding:12px 14px;margin-bottom:12px"><div style="font-size:11px;font-weight:800;color:var(--mut);letter-spacing:.05em;margin-bottom:6px">TODAY'S ACTIVITY</div>
    <table class="t"><tbody><tr><td>Opening cash</td><td class="n">${f(a.opening)}</td></tr><tr><td>+ Cash sales (net of returns)</td><td class="n">${f(a.sales)}</td></tr><tr><td>+ Udhar received in cash</td><td class="n">${f(a.udhar)}</td></tr><tr><td>− Cash expenses</td><td class="n" style="color:#be123c">${f(a.exp)}</td></tr><tr><td>− Supplier payments</td><td class="n" style="color:#be123c">${f(a.supp)}</td></tr>${a.other ? `<tr><td>± Other cash entries</td><td class="n">${f(a.other)}</td></tr>` : ''}<tr><th>Expected in drawer</th><th class="n">${f(expected)}</th></tr></tbody></table>
    <small style="color:var(--mut);font-weight:600">Expected = cash in hand in the books (${f(expected)}).</small></div>
    <div class="form" style="grid-template-columns:1fr"><label>Counted Cash * <span style="font-weight:600;color:var(--mut)">(what you physically counted)</span><input class="in" id="dc-cash" type="number" step="any" placeholder="0" style="text-align:right;font-size:18px;font-weight:800"><small style="color:var(--mut);font-weight:600">Count only the cash in the drawer. JazzCash / Easypaisa / bank are not counted here.</small></label><label>Note<textarea class="in" id="dc-note" placeholder="e.g. Rs 100 short, given as change by mistake"></textarea></label></div>
    <div class="fa"><button class="b" data-go="dashboard">Cancel</button><button class="b p" data-act="day-close">💾 Close Day</button></div></div>
    <div class="card" style="margin-top:12px"><h3>🔐 Day close / Z report history</h3>${table({ cols: ['Date', 'Opened', 'Opening Cash', 'Expected', 'Counted Cash', 'Difference'], data: [...d().days].reverse().map(x => ({ c: [dt(x.date), x.openAt ? new Date(x.openAt).toLocaleTimeString('en-PK', { hour: '2-digit', minute: '2-digit' }) : '—', f(x.openCash || 0), x.closeAt ? f(x.expected) : '—', x.closeAt ? f(x.counted) : 'Open', x.closeAt ? `<b style="color:${x.diff < 0 ? '#be123c' : '#047857'}">${f(x.diff)}</b>` : '—'] })) })}</div>`;
  };
  CUSTOM.daily = () => {
    const day = fs().Date || DB.today(), vs = d().journal.filter(v => v.date === day);
    const io = v => v.lines.filter(l => l.acc === '1000' || l.acc === '1100').reduce((s, l) => s + l.dr - l.cr, 0);
    const open = DB.bal('1000', { to: prev(day) }) + DB.bal('1100', { to: prev(day) });
    const inn = vs.reduce((s, v) => s + Math.max(0, io(v)), 0), out = vs.reduce((s, v) => s + Math.max(0, -io(v)), 0);
    return `<div class="kf" style="grid-template-columns:repeat(4,1fr)"><div><span>Opening cash &amp; bank</span><b>${f(open)}</b></div><div><span>Money in (cash &amp; bank)</span><b>${f(inn)}</b></div><div><span>Money out (cash &amp; bank)</span><b>${f(out)}</b></div><div><span>Closing cash &amp; bank</span><b>${f(open + inn - out)}</b><small>Cash on hand ${f(DB.bal('1000', { to: day }))}</small></div></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:12px"><div class="card"><h3>Bank Balances</h3>${table({ cols: ['Bank Accounts', 'Balance'], data: d().banks.map(b => ({ c: [esc(b.name), f(DB.bal('1100', { bank: b.id, to: day }))] })) })}</div><div class="card"><h3>Money in / out</h3>${table({ cols: ['Category', 'Money In', 'Money Out'], data: [['Sales', /^Sale /], ['Payments received', /^Payment received/], ['Expenses', /^Expense/], ['Supplier payments', /^Payment to|^Purchase/], ['Other', null]].map(([n, rx]) => { const sel = vs.filter(v => rx ? rx.test(v.narr) : !/^Sale |^Payment|^Expense|^Purchase/.test(v.narr)); return { c: [n, f(sel.reduce((s, v) => s + Math.max(0, io(v)), 0)), f(sel.reduce((s, v) => s + Math.max(0, -io(v)), 0))] }; }) })}</div></div>
    <div class="card"><h3>Today's Vouchers</h3>${table({ cols: ['Invoice No.', 'Narration', 'Money In', 'Money Out'], data: vs.map(v => ({ c: [lnk('jv', v.no, v.no), esc(v.narr), f(Math.max(0, io(v))), f(Math.max(0, -io(v)))] })) })}</div>`;
  };
  const prev = day => { const x = new Date(day); x.setDate(x.getDate() - 1); return iso(x); };
  CUSTOM.pnl = p => { const r = p._pnl || DB.pnl(); return `<div style="display:grid;grid-template-columns:1fr 2fr;gap:12px"><div class="card"><h3>Income Statement</h3><table class="t" style="margin-top:8px"><tbody><tr><td>Sales revenue</td><td class="n">${f(r.revenue)}</td></tr><tr><td>− Cost of goods sold</td><td class="n">${f(r.cogs)}</td></tr><tr><th>Gross profit</th><th class="n">${f(r.gross)}</th></tr><tr><td>+ Other income</td><td class="n">${f(r.other)}</td></tr><tr><td>− Expenses</td><td class="n">${f(r.expenses)}</td></tr><tr><th>Net profit</th><th class="n" style="color:${r.net < 0 ? '#be123c' : '#059669'}">${f(r.net)}</th></tr></tbody></table></div><div class="card"><h3>Daily breakdown</h3>${table(p)}</div></div>`; };
  CUSTOM['daily-report'] = () => {
    const t = DB.today(), s = d().sales.filter(x => x.date === t && x.status !== 'Cancelled'), ex = d().expenses.filter(x => x.date === t);
    const by = {}; s.forEach(x => by[x.method] = (by[x.method] || 0) + x.total);
    const ud = d().parties.filter(x => x.type === 'Customer').map(x => [x, DB.partyBalance(x.id)]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 8);
    return `<div class="kf" style="grid-template-columns:repeat(4,1fr)"><div><span>Sales</span><b>${f(s.reduce((a, x) => a + x.total, 0))}</b></div><div><span>Bills</span><b>${s.length}</b></div><div><span>Profit</span><b>${f(s.reduce((a, x) => a + x.profit, 0))}</b></div><div><span>Expenses</span><b>${f(ex.reduce((a, x) => a + x.amount, 0))}</b></div></div>
    <div class="tri" style="margin:0"><div class="card"><h3>Sales and profit</h3>${table({ cols: ['Payment', 'Total'], data: Object.entries(by).map(([k, v]) => ({ c: [esc(k), f(v)] })) })}</div><div class="card"><h3>Money</h3>${table({ cols: ['Category', 'Balance'], data: [{ c: ['Cash in hand', f(DB.cashInHand())] }, { c: ['Bank', f(DB.bal('1100'))] }] })}</div><div class="card"><h3>Udhar</h3>${table({ cols: ['Customer', 'Balance'], data: ud.map(([x, b]) => ({ c: [esc(x.name), f(b)] })) })}</div></div>`;
  };
  CUSTOM.catalog = () => { const txt = catalogText(); return `<div class="tri" style="margin:0"><div class="card"><h3>What goes in the list</h3><p><label><input type="checkbox" id="cat-stock" checked> Only items in stock</label></p></div><div class="card" style="grid-column:span 2"><h3>What the customer gets</h3><pre id="cat-txt" style="background:#f0fdf4;border-radius:10px;padding:14px;font:13px/1.5 inherit;white-space:pre-wrap">${esc(txt)}</pre></div></div>`; };
  const catalogText = (all) => { const s = d().settings.shop; return `*${s.name} · Price list*\n\n` + d().products.filter(x => !x.deleted && x.active && (all || DB.stockOf(x.id) > 0)).map(x => `${x.name}: ${f(x.price)}`).join('\n') + (s.phone ? `\n\nOrder on WhatsApp: ${s.phone}` : ''); };
  CUSTOM.import = () => `<div class="card"><h3>Import products</h3><p style="color:var(--mut)">Download the template, fill it in Excel, save as CSV and upload it here. You will see a preview before anything is saved.</p><div class="drop" style="margin:12px 0">⬆<br>Choose CSV file<br><input type="file" accept=".csv" id="imp-file" style="margin-top:10px"></div><div id="imp-prev"></div><div class="fa"><button class="b p" data-act="imp-save">Import*</button></div></div>`;
  CUSTOM.profile = () => `<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px"><div class="card"><h3>Profile information</h3><div class="form" style="grid-template-columns:1fr;margin-top:10px"><label>Name<input class="in" id="pf-name" value="${esc(d().settings.user)}"></label></div><div class="fa"><button class="b p" data-act="pf-save">Save</button></div></div>
    <div class="card"><h3>💾 Backup &amp; restore</h3><p class="mut">All data lives in this browser on this computer. Download a backup every day and keep it safe.</p><div class="fa" style="justify-content:flex-start"><button class="b dk" data-act="backup">⬇ Download backup</button><label class="b" style="cursor:pointer">⬆ Restore backup<input type="file" accept=".json" id="restore" hidden></label></div></div>
    <div class="card" style="grid-column:1/-1;border-color:#fecdd3"><h3 style="color:#be123c">Delete all data</h3><p style="color:var(--mut)">Download a backup first. This cannot be undone.</p><button class="b r" data-act="wipe">Delete all data</button></div></div>`;
  /* ---------- actions ---------- */
  const A = {};
  const R = r => document.body.dataset.route === r;
  A['parties|+ Add'] = () => partyForm(); A['party-add'] = () => partyForm(); A['party-edit'] = id => partyForm(DB.party(id));
  A['+ Add Product'] = () => productForm(); A['prod-edit'] = id => productForm(DB.product(id));
  A['prod-del'] = id => { const p = DB.product(id); if (confirm(`Delete ${p.name}? Stock left (${DB.stockOf(id)}) is written off as a loss. History stays.`)) run(() => DB.deleteProduct(id), 'Product deleted'); };
  A['del-sel'] = () => { const ids = [...document.querySelectorAll('[data-sel]:checked')].map(x => x.dataset.sel); if (ids.length && confirm('Delete ' + ids.length + ' products? Their stock is written off.')) run(() => ids.forEach(DB.deleteProduct), 'Deleted'); };
  A['clear-sel'] = () => { document.querySelectorAll('[data-sel]').forEach(x => x.checked = false); document.querySelector('.bulkbar').hidden = true; };
  A.labels = () => { const ids = [...document.querySelectorAll('[data-sel]:checked')].map(x => x.dataset.sel); PRINT.labels(ids); };
  A.label = id => PRINT.labels([id]);
  const simpleAdd = (list, title, fields, req) => () => modal(title, fields, v => { DB.addSimple(list, v, req); toast('Added'); });
  A['+ Add Category'] = simpleAdd('categories', 'Add Category', [{ k: 'name', l: 'Name', req: 1 }, { k: 'code', l: 'Code' }, { k: 'parent', l: 'Parent', t: 'sel', o: OPTS.Category }], ['name']);
  A['+ Add Brand'] = simpleAdd('brands', 'Add Brand', [{ k: 'name', l: 'Name', req: 1 }, { k: 'code', l: 'Code' }], ['name']);
  A['+ Add Unit'] = simpleAdd('units', 'Add Unit', [{ k: 'name', l: 'Name', req: 1 }, { k: 'short', l: 'Short Name', req: 1 }], ['name', 'short']);
  A['+ New area'] = simpleAdd('areas', 'New area', [{ k: 'name', l: 'Area name', req: 1 }, { k: 'day', l: 'Route day', t: 'sel', o: OPTS['Route day'] }], ['name']);
  A['+ Reminder'] = simpleAdd('reminders', 'Payment reminder', [{ k: 'customer', l: 'Customer', t: 'sel', o: OPTS.Customer, req: 1 }, { k: 'date', l: 'Date', t: 'date', req: 1 }, { k: 'note', l: 'Note', t: 'area' }], ['customer', 'date']);
  A['simple-del'] = id => { const [list, x] = id.split(':'); if (list === 'units' && d().products.some(p => p.unit === (d().units.find(u => u.id === x) || {}).short)) return toast('This unit is used by products', 1); d()[list] = d()[list].filter(y => y.id !== x); DB.save(); refresh(); };
  const payModal = (title, filter) => modal(title, [{ k: 'party', l: 'Customer / supplier', t: 'sel', o: () => d().parties.filter(filter).map(p => [p.id, p.name + ' · ' + p.type + ' · ' + f(DB.partyBalance(p.id))]), req: 1 }, { k: 'amount', l: 'Amount', t: 'num', req: 1 }, { k: 'method', l: 'Payment method', t: 'sel', o: OPTS.Method, v: 'Cash', noblank: 1 }, { k: 'bank', l: 'Which bank?', t: 'sel', o: OPTS['Which bank?'] }, { k: 'date', l: 'Date', t: 'date' }, { k: 'note', l: 'Note' }], v => { DB.partyPayment(v); toast('Payment saved'); }, '💰 Save payment');
  A['💰 Quick Payment'] = () => payModal('Quick Payment', p => p.active);
  A['💵 Quick pay'] = () => payModal('Quick pay (supplier)', p => p.type === 'Supplier');
  A['pur-pay'] = id => { const pu = d().purchases.find(x => x.id === id); modal('Pay ' + pu.no, [{ k: 'amount', l: 'Amount', t: 'num', v: pu.due, req: 1 }, { k: 'method', l: 'Payment method', t: 'sel', o: OPTS.Method, v: 'Cash', noblank: 1 }, { k: 'date', l: 'Date', t: 'date' }], v => { DB.partyPayment({ ...v, party: pu.supplier, note: pu.no }); pu.due = r2(Math.max(0, pu.due - r2(v.amount))); pu.paid = r2(pu.total - pu.due); DB.save(); toast('Paid'); }, '💵 Pay'); };
  A['pur-view'] = id => { const pu = d().purchases.find(x => x.id === id); show(pu.no + ' · ' + (pu.supplier ? pname(pu.supplier) : 'Cash purchase'), `<p class="mut">${dt(pu.date)} · Supplier invoice ${esc(pu.inv || '—')}</p>` + table({ cols: ['Product', 'Qty', 'Cost', 'Amount'], data: pu.lines.map(l => ({ c: [esc(l.name), l.qty, f(l.cost), f(l.amount)] })), foot: ['Total', '', '', f(pu.total)] }) + `<p>Paid ${f(pu.paid)} · Due ${f(pu.due)}</p>`); };
  A.khata = id => { const p = DB.party(id); const vs = d().journal.filter(v => v.lines.some(l => l.party === id)); let run = 0; const sign = p.type === 'Supplier' ? -1 : 1; show('📒 Khata: ' + p.name, `<p class="mut">${esc(p.type)} · ${esc(p.phone || '')} · Balance <b>${f(DB.partyBalance(id))}</b></p>` + table({ cols: ['Date', 'Voucher', 'Narration', 'Debit', 'Credit', 'Balance'], data: vs.map(v => { const dr = v.lines.filter(l => l.party === id).reduce((s, l) => s + l.dr, 0), cr = v.lines.filter(l => l.party === id).reduce((s, l) => s + l.cr, 0); run += sign * (dr - cr); return { c: [dt(v.date), esc(v.no), esc(v.narr), f(dr), f(cr), f(run)] }; }) }) + `<div class="fa"><button class="b" data-act="khata-print" data-id="${id}">🖨 Print</button>${p.phone ? `<button class="b p" data-act="khata-wa" data-id="${id}">💬 WhatsApp</button>` : ''}</div>`, 1); };
  A['khata-print'] = id => PRINT.html(document.querySelector('#mb').innerHTML.replace(/<div class="fa">[\s\S]*$/, ''), 'Khata ' + DB.party(id).name);
  A['khata-wa'] = id => { const p = DB.party(id); window.open('https://wa.me/' + p.phone.replace(/\D/g, '').replace(/^0/, '92') + '?text=' + encodeURIComponent(`Assalam o Alaikum ${p.name}, your balance with ${d().settings.shop.name} is ${f(DB.partyBalance(id))}. Shukriya.`)); };
  A.moves = id => { show('Stock history: ' + prname(id), table({ cols: ['Date', 'Voucher', 'Type', 'Quantity', 'Stock after'], data: d().moves.filter(m => m.pid === id).reverse().map(m => ({ c: [dt(m.date), esc(m.ref), esc(m.type), m.qty, m.after] })) }), 1); };
  A.jv = no => { const v = d().journal.find(j => j.no === no); if (!v) return; show(v.no + ' · ' + dt(v.date), `<p>${esc(v.narr)}</p>` + table({ cols: ['Account', 'Party', 'Debit', 'Credit'], data: v.lines.map(l => ({ c: [esc(l.acc + ' ' + (DB.acc(l.acc) || {}).name), esc(l.party ? pname(l.party) : ''), f(l.dr), f(l.cr)] })), foot: ['Total', '', f(v.lines.reduce((s, l) => s + l.dr, 0)), f(v.lines.reduce((s, l) => s + l.cr, 0))] })); };
  A.ledger = code => { let b = 0; const sign = /Asset|Expense/.test(DB.acc(code).type) ? 1 : -1; show('📗 ' + code + ' ' + DB.acc(code).name, table({ cols: ['Date', 'Voucher', 'Narration', 'Debit', 'Credit', 'Balance'], data: d().journal.filter(v => v.lines.some(l => l.acc === code)).map(v => { const dr = v.lines.filter(l => l.acc === code).reduce((s, l) => s + l.dr, 0), cr = v.lines.filter(l => l.acc === code).reduce((s, l) => s + l.cr, 0); b += sign * (dr - cr); return { c: [dt(v.date), lnk('jv', v.no, v.no), esc(v.narr), f(dr), f(cr), f(b)] }; }) }), 1); };
  A['bank-ledger'] = id => { let b = 0; show('🏦 ' + d().banks.find(x => x.id === id).name, table({ cols: ['Date', 'Voucher', 'Narration', 'In', 'Out', 'Balance'], data: d().journal.filter(v => v.lines.some(l => l.bank === id)).map(v => { const l = v.lines.filter(x => x.bank === id), i = l.reduce((s, x) => s + x.dr, 0), o = l.reduce((s, x) => s + x.cr, 0); b += i - o; return { c: [dt(v.date), esc(v.no), esc(v.narr), f(i), f(o), f(b)] }; }) }), 1); };
  A['sale-view'] = id => { const s = d().sales.find(x => x.id === id); show(s.no + ' · ' + s.status, PRINT.receiptHTML(s) + `<div class="fa"><button class="b" data-act="sale-print" data-id="${id}">🖨 Print</button><button class="b" data-act="sale-a4" data-id="${id}">📄 A4 bill</button>${s.status !== 'Cancelled' ? `<button class="b" data-act="sale-return" data-id="${id}">↩ Return</button><button class="b r" data-act="sale-cancel" data-id="${id}">✕ Cancel sale</button>` : ''}</div>`); };
  A['sale-print'] = id => PRINT.sale(d().sales.find(x => x.id === id));
  A['sale-a4'] = id => PRINT.sale(d().sales.find(x => x.id === id), 'a4');
  A['sale-share'] = id => { const s = d().sales.find(x => x.id === id), p = DB.party(s.party); const txt = `${d().settings.shop.name}\nBill ${s.no} · ${dt(s.date)}\n` + s.lines.map(l => `${l.name} ${l.qty} × ${l.price} = ${l.amount}`).join('\n') + `\nTotal: ${f(s.total)}\nPaid: ${f(s.paid)}${s.due ? '\nDue: ' + f(s.due) : ''}\nShukriya!`; window.open('https://wa.me/' + (p && p.phone ? p.phone.replace(/\D/g, '').replace(/^0/, '92') : '') + '?text=' + encodeURIComponent(txt)); };
  A['sale-cancel'] = id => { const s = d().sales.find(x => x.id === id); if (confirm(`Cancel ${s.no} (${f(s.total)})? Stock comes back and a reversal voucher is posted.`)) { run(() => DB.cancelSale(id), 'Sale cancelled'); $('#mw').hidden = true; } };
  A['sale-return'] = id => { const s = d().sales.find(x => x.id === id); modal('Return from ' + s.no, s.lines.map((l, i) => ({ k: 'q' + i, l: `${l.name} (sold ${l.qty}${l.returned ? ', returned ' + l.returned : ''})`, t: 'num', v: 0 })), v => { DB.returnSale(id, s.lines.map((l, i) => ({ idx: i, qty: v['q' + i] }))); toast('Return saved'); }, '↩ Save return'); };
  A['+ Purchase Return'] = () => modal('Purchase Return', [{ k: 'supplier', l: 'Supplier', t: 'sel', o: OPTS.Supplier }, { k: 'pid', l: 'Product', t: 'sel', o: OPTS.Product, req: 1 }, { k: 'qty', l: 'Quantity', t: 'num', req: 1 }, { k: 'cost', l: 'Cost each (blank = current cost)', t: 'num' }, { k: 'note', l: 'Note' }], v => { DB.purchaseReturn(v); toast('Purchase return saved'); });
  A['+ Add Account'] = () => modal('Add Account', [{ k: 'code', l: 'Code', req: 1 }, { k: 'name', l: 'Name', req: 1 }, { k: 'type', l: 'Type', t: 'sel', o: ['Asset', 'Liability', 'Equity', 'Income', 'Expense'].map(x => [x, x]), req: 1 }], v => { if (DB.acc(v.code)) DB.err('Code already used'); d().accounts.push({ ...v, active: 1 }); d().accounts.sort((a, b) => a.code.localeCompare(b.code)); DB.save(); toast('Account added'); });
  A['acc-add'] = () => modal('Add expense category', [{ k: 'name', l: 'Name', req: 1 }], v => { const n = d().accounts.filter(a => a.code.startsWith('5')).map(a => +a.code); let c = 5110; while (n.includes(c)) c += 10; d().accounts.push({ code: String(c), name: v.name, type: 'Expense', active: 1 }); d().accounts.sort((a, b) => a.code.localeCompare(b.code)); DB.save(); toast('Category added'); });
  A['bank-accounts|+ Add'] = () => modal('Add bank account', [{ k: 'name', l: 'Name', req: 1 }, { k: 'title', l: 'Account Title' }, { k: 'number', l: 'Account Number' }, { k: 'opening', l: 'Opening Balance', t: 'num' }], v => { DB.addBank(v); toast('Bank added'); });
  A['cheques|+ Add'] = () => modal('Add cheque', [{ k: 'dir', l: 'Direction', t: 'sel', o: OPTS.Direction(), v: 'Received', noblank: 1 }, { k: 'no', l: 'Cheque No.', req: 1 }, { k: 'bank', l: 'Bank (name)' }, { k: 'party', l: 'Customer / supplier', t: 'sel', o: OPTS['Customer / supplier'], req: 1 }, { k: 'amount', l: 'Amount', t: 'num', req: 1 }, { k: 'date', l: 'Cheque date', t: 'date' }], v => { DB.addCheque(v); toast('Cheque saved'); });
  A['chq-clear'] = id => { if (!d().banks.length) return toast('Add a bank account first', 1); run(() => DB.chequeStatus(id, 'Cleared'), 'Cheque cleared'); };
  A['chq-bounce'] = id => run(() => DB.chequeStatus(id, 'Bounced'), 'Cheque marked bounced');
  A['👤 Add partner'] = () => modal('Add partner', [{ k: 'name', l: 'Name', req: 1 }, { k: 'phone', l: 'Phone' }, { k: 'cnic', l: 'ID card / CNIC' }, { k: 'profit', l: 'Profit share %', t: 'num' }, { k: 'loss', l: 'Loss share %', t: 'num' }], v => { DB.addPartner(v); toast('Partner added'); });
  A['＋ Add payments'] = () => modal('Add payments', [{ k: 'type', l: 'Type', t: 'sel', o: [['Investment', 'Investment (money in)'], ['Withdrawal', 'Withdrawal (money out)']], v: 'Investment', noblank: 1 }, { k: 'partner', l: 'Owner / partner', t: 'sel', o: OPTS['Owner / partner'] }, { k: 'amount', l: 'Amount', t: 'num', req: 1 }, { k: 'bank', l: 'Which bank? (blank = cash)', t: 'sel', o: OPTS['Which bank?'] }, { k: 'date', l: 'Date', t: 'date' }, { k: 'note', l: 'Note' }], v => { DB.capitalEntry(v); toast('Saved'); });
  A['+ Add Employee'] = () => modal('Add Employee', [{ k: 'name', l: 'Name', req: 1 }, { k: 'phone', l: 'Phone' }, { k: 'role', l: 'Designation' }, { k: 'salary', l: 'Monthly Salary', t: 'num' }, { k: 'comm', l: 'Commission %', t: 'num' }, { k: 'joined', l: 'Joined On', t: 'date' }], v => { DB.addEmployee(v); toast('Employee added'); });
  A['emp-toggle'] = id => { const e = d().employees.find(x => x.id === id); e.active = e.active ? 0 : 1; DB.save(); refresh(); };
  A['+ Advance'] = () => modal('Advance', [{ k: 'emp', l: 'Employee', t: 'sel', o: OPTS.Employee, req: 1 }, { k: 'amount', l: 'Amount', t: 'num', req: 1 }, { k: 'method', l: 'Method', t: 'sel', o: OPTS.Method, v: 'Cash', noblank: 1 }, { k: 'date', l: 'Date', t: 'date' }, { k: 'note', l: 'Note' }], v => { DB.advance(v); toast('Advance saved'); });
  A['pay-salary'] = id => { const [emp, period] = id.split('|'), e = d().employees.find(x => x.id === emp); modal('Pay salary · ' + e.name + ' · ' + period, [{ k: 'allow', l: 'Allowances', t: 'num', v: 0 }, { k: 'comm', l: 'Commission', t: 'num', v: 0 }, { k: 'deduct', l: 'Deductions (advances are taken off by themselves)', t: 'num', v: 0 }, { k: 'method', l: 'Method', t: 'sel', o: OPTS.Method, v: 'Cash', noblank: 1 }], v => { DB.paySalary({ ...v, emp, period }); toast('Salary paid'); }, 'Pay'); };
  A['📄 Monthly Report'] = () => { const m = DB.today().slice(0, 7); show('Attendance · ' + m, table({ cols: ['Employee', 'Present', 'Absent', 'Leave'], data: d().employees.map(e => { const a = d().attendance.filter(x => x.emp === e.id && x.date.startsWith(m)); return { c: [esc(e.name), a.filter(x => x.status === 'Present').length, a.filter(x => x.status === 'Absent').length, a.filter(x => x.status === 'Leave').length] }; }) })); };
  A['+ New estimate'] = () => docModal('estimates', 'EST', 'New estimate'); A['+ New sale order'] = () => docModal('saleOrders', 'SO', 'New sale order');
  A['+ New delivery note'] = () => modal('New delivery note', [{ k: 'party', l: 'Customer', t: 'sel', o: OPTS.Customer, req: 1 }, { k: 'so', l: 'Sale order #' }, { k: 'note', l: 'Note', t: 'area' }], v => { DB.addSimple('deliveryNotes', { ...v, no: DB.next('DN'), date: DB.today(), status: 'Draft' }, ['party']); toast('Saved'); });
  A['+ New purchase order'] = () => modal('New purchase order', [{ k: 'supplier', l: 'Supplier', t: 'sel', o: OPTS.Supplier, req: 1 }, { k: 'expected', l: 'Expected', t: 'date' }, { k: 'note', l: 'Items / note', t: 'area' }], v => { DB.addSimple('purchaseOrders', { ...v, no: DB.next('PO'), date: DB.today(), status: 'Ordered' }, ['supplier']); toast('Saved'); });
  const docModal = (list, pre, title) => modal(title, [{ k: 'party', l: 'Customer', t: 'sel', o: OPTS.Customer, req: 1 }, { k: 'total', l: 'Total', t: 'num', req: 1 }, { k: 'valid', l: 'Valid until', t: 'date' }, { k: 'note', l: 'Items / note', t: 'area' }], v => { DB.addSimple(list, { ...v, total: r2(v.total), no: DB.next(pre), date: DB.today(), status: 'Open' }, ['party']); toast('Saved'); });
  A['+ Transfer'] = () => toast('Add a second branch first (Settings → Branches)', 1);
  A['+ New stock count'] = () => go('stock/adjust');
  A['✏️ Correct stock'] = () => location.hash = '#/stock/adjust';
  A['pu-add'] = () => { const v = $('#pu-scan').value.trim(); const p = d().products.find(x => !x.deleted && (x.barcode === v || x.code === v || x.name.toLowerCase() === v.toLowerCase())); if (!p) return toast('No product with this barcode / code', 1); puAdd(p.id); $('#pu-scan').value = ''; };
  A['pu-line'] = () => modal('Add product line', [{ k: 'pid', l: 'Product', t: 'sel', o: OPTS.Product, req: 1 }], v => { puAdd(v.pid); return true; });
  A['pu-rm'] = i => { PU.splice(+i, 1); puDraw(); };
  A['pu-save'] = () => run(() => { const pu = DB.purchase({ supplier: $('#pu-sup').value, inv: $('#pu-inv').value, date: $('#pu-date').value, lines: PU, discount: $('#pu-disc').value, method: $('#pu-meth').value, paid: $('#pu-paid').value, note: $('#pu-note').value, updateCost: $('#pu-upd').checked }); PU = []; location.hash = '#/stock/purchases'; return pu; }, 'Purchase received');
  A['ex-save'] = () => run(() => { DB.expense({ acc: $('#ex-acc').value, amount: $('#ex-amt').value, date: $('#ex-date').value, method: $('#ex-meth').value, supplier: $('#ex-sup').value, note: $('#ex-note').value }); location.hash = '#/expenses'; }, 'Expense saved');
  A['day-open'] = () => run(() => DB.dayOpen($('#do-cash').value), 'Day opened');
  A['day-close'] = () => { const v = $('#dc-cash').value; if (v === '') return toast('Type the cash you counted', 1); run(() => { const day = DB.dayClose(v, $('#dc-note').value); PRINT.zreport(day); }, 'Day closed'); };
  A['pf-save'] = () => { d().settings.user = $('#pf-name').value.trim() || 'Owner'; DB.save(); toast('Saved'); setHeader(); };
  A.backup = () => { const b = new Blob([DB.backup()], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'studio404-backup-' + DB.today() + '.json'; a.click(); };
  A.wipe = () => { if (confirm('Delete ALL data on this computer? Download a backup first. This cannot be undone.') && prompt('Type DELETE to confirm') === 'DELETE') { DB.reset(); toast('All data deleted'); refresh(); } };
  A['imp-save'] = () => { const rows = L._imp || []; if (!rows.length) return toast('Choose a CSV file first', 1); let n = 0; rows.forEach(r => { try { DB.addProduct(r); n++; } catch (e) { } }); L._imp = []; toast(n + ' products imported'); location.hash = '#/products'; };
  A['⬇ Download template'] = () => { const a = document.createElement('a'); a.href = 'data:text/csv,' + encodeURIComponent('name,code,cat,brand,unit,barcode,cost,price,wprice,opening,alert\nBasmati rice 5kg,,Grocery,,pcs,,1650,1850,1800,10,3\n'); a.download = 'products-template.csv'; a.click(); };
  A['📋 Copy'] = () => { navigator.clipboard.writeText(catalogText(!($('#cat-stock') || {}).checked)); toast('Copied'); };
  A['💬 Send on WhatsApp'] = () => window.open('https://wa.me/?text=' + encodeURIComponent(catalogText()));
  A['🖨 Print A4'] = () => R('catalog') ? PRINT.html('<pre style="font:14px/1.6 sans-serif;white-space:pre-wrap">' + esc(catalogText()) + '</pre>', 'Price list') : PRINT.html($('#page').innerHTML, document.title);
  A['🧾 Print thermal'] = () => PRINT.html($('#page').innerHTML, document.title, 80);
  A['💬 WhatsApp'] = () => { const t = DB.today(), s = d().sales.filter(x => x.date === t && x.status !== 'Cancelled'); window.open('https://wa.me/?text=' + encodeURIComponent(`${d().settings.shop.name} · ${dt(t)}\nSales: ${f(s.reduce((a, x) => a + x.total, 0))} (${s.length} bills)\nProfit: ${f(s.reduce((a, x) => a + x.profit, 0))}\nCash in hand: ${f(DB.cashInHand())}`)); };
  A['journal-save'] = () => {
    const lines = [...document.querySelectorAll('#jl-body tr')].map(tr => ({ acc: tr.querySelector('[data-j=acc]').value, party: tr.querySelector('[data-j=party]').value, dr: tr.querySelector('[data-j=dr]').value, cr: tr.querySelector('[data-j=cr]').value })).filter(l => l.acc);
    run(() => { DB.manualJournal($('#jl-date').value, $('#jl-narr').value, lines); location.hash = '#/journal'; }, 'Journal saved');
  };
  A['+ Add line'] = () => { const b = $('#jl-body'); if (b) b.insertAdjacentHTML('beforeend', jlRow()); };
  const jlRow = () => `<tr><td><select class="in" data-j="acc" style="min-height:38px"><option value="">— Select —</option>${OPTS.Account().map(([v, l]) => `<option value="${v}">${esc(l)}</option>`).join('')}</select></td><td><select class="in" data-j="party" style="min-height:38px"><option value="">—</option>${OPTS['Customer / supplier']().map(([v, l]) => `<option value="${v}">${esc(l)}</option>`).join('')}</select></td><td><input class="in" data-j="dr" type="number" step="any" style="min-height:38px;text-align:right"></td><td><input class="in" data-j="cr" type="number" step="any" style="min-height:38px;text-align:right"></td><td></td><td><span class="lnk" style="color:#be123c" onclick="this.closest('tr').remove()">✕</span></td></tr>`;
  P['journal/create'] = { t: '📓 Add: Journal', crumb: 'General Roznamcha / Add', custom: 'jl' };
  CUSTOM.jl = () => `<div class="card"><div class="form" style="margin-bottom:12px"><label>Date<input class="in" type="date" id="jl-date" value="${DB.today()}"></label><label>Narration<input class="in" id="jl-narr"></label></div><p class="note2">Receivable (1200) and payable (2000) lines need a customer / supplier, so their khata stays right.</p><div class="tw"><table class="t"><thead><tr><th>Account</th><th>Customer / supplier</th><th class="n">Debit</th><th class="n">Credit</th><th></th><th></th></tr></thead><tbody id="jl-body">${jlRow()}${jlRow()}</tbody></table></div><div class="fa"><button class="b">+ Add line</button><button class="b" data-go="journal">Cancel</button><button class="b p" data-act="journal-save">Save</button></div></div>`;
  P['stock/adjust'] = { t: '🏬 Stock Adjustment', crumb: 'Stock / Adjustment', custom: 'adj' };
  CUSTOM.adj = () => `<div class="card"><div class="form"><label>Product *<select class="in" id="aj-p"><option value="">— Select —</option>${OPTS.Product().map(([v, l]) => `<option value="${v}">${esc(l)}</option>`).join('')}</select></label><label>Type<select class="in" id="aj-t"><option value="+">➕ Add to stock (found extra)</option><option value="-">➖ Remove from stock (short)</option><option value="=">🟰 Set counted stock</option></select></label><label>Quantity *<input class="in" id="aj-q" type="number" step="any"></label><label>Correction reason *<select class="in" id="aj-r">${OPTS['Correction reason']().map(([v]) => `<option>${v}</option>`).join('')}</select></label><label class="full">Note<input class="in" id="aj-n"></label></div><div class="fa"><button class="b" data-go="stock">Cancel</button><button class="b p" data-act="adj-save">✓ Save</button></div></div>`;
  A['adj-save'] = () => { const pid = $('#aj-p').value, t = $('#aj-t').value, q = r2($('#aj-q').value); if (!pid) return toast('Pick a product', 1); const qty = t === '=' ? r2(q - DB.stockOf(pid)) : t === '-' ? -q : q; if (!qty) return toast('Nothing to change', 1); run(() => { DB.adjustStock(pid, qty, $('#aj-r').value, $('#aj-n').value); location.hash = '#/stock/audits'; }, 'Stock corrected'); };
  P['stock/writeoff'] = Object.assign(P['stock/writeoff'], { custom: 'wo', form: null, formBtns: null });
  CUSTOM.wo = () => `<div class="card"><div class="form"><label>Product *<select class="in" id="wo-p"><option value="">— Select —</option>${OPTS.Product().map(([v, l]) => `<option value="${v}">${esc(l)}</option>`).join('')}</select></label><label>Quantity *<input class="in" id="wo-q" type="number" step="any"></label><label>Estimated Loss<input class="in" id="wo-l" readonly style="background:#f9fafb" value="${f(0)}"></label><label class="full">Reason *<textarea class="in" id="wo-r"></textarea></label></div><div class="fa"><button class="b" data-go="stock">Cancel</button><button class="b r" data-act="wo-save">🗑️ Write Off</button></div></div>`;
  A['wo-save'] = () => run(() => { DB.writeOff($('#wo-p').value, $('#wo-q').value, $('#wo-r').value.trim()); location.hash = '#/stock'; }, 'Written off');
  /* settings save: every input on the tab is remembered by its label; key ones feed the engine */
  const MAP = { 'Shop Name': 'shop.name', 'Phone': 'shop.phone', 'Address': 'shop.address', 'Currency': 'shop.currency', 'Invoice prefix': 'shop.prefix', 'Default tax rate': 'shop.tax', 'Receipt notes / footer': 'receipt.footer', 'Urdu thank-you line (Nastaleeq)': 'receipt.urdu', 'Logo': 'receipt.show.logo', 'Address#t': 'receipt.show.address', 'Phone#t': 'receipt.show.phone', 'NTN / STRN': 'receipt.show.ntn', 'Date and time': 'receipt.show.datetime', 'Customer name': 'receipt.show.custName', 'Customer address': 'receipt.show.custAddr', 'Cashier name': 'receipt.show.cashier', '# (line number)': 'receipt.show.lineNo', 'Rate (price each)': 'receipt.show.rate', 'Paid and change': 'receipt.show.paidChange', 'Bill note': 'receipt.show.billNote', 'Footer message': 'receipt.show.footer', 'Tax': 'receipt.show.tax', 'Discount': 'receipt.show.discount', 'Show customer balance / udhar on invoice': 'receipt.show.balance', 'Allow walk-in customer': 'perms.walkIn', 'Allow selling below the purchase price': 'perms.belowCost', 'No paise on bills': 'perms.noPaise', 'Show out-of-stock products on POS': 'perms.showOut', 'Show out-of-stock products, but do not sell them': 'perms.showOutNoSell', 'Show cost price (CP) on the POS product list': 'perms.showCP', 'Purchase: supplier is a must': 'perms.supplierMust', 'Purchase: sale price follows new cost': 'perms.costFollow', 'Default POS payment method': 'perms.defaultMethod', 'Stock Valuation': 'perms.valuation', 'Thermal paper size': 'receipt.paper' };
  const setPath = (o, path, v) => { const k = path.split('.'); let x = o; k.slice(0, -1).forEach(y => x = x[y] = x[y] || {}); x[k[k.length - 1]] = v; };
  const getPath = (o, path) => path.split('.').reduce((x, k) => x == null ? x : x[k], o);
  function settingsInputs() {
    const box = $('#stbody'); if (!box) return [];
    const tab = (document.querySelector('[data-stab].on') || {}).dataset?.stab || 'general';
    return [...box.querySelectorAll('input,select,textarea')].filter(e => e.type !== 'file' && e.type !== 'range' && e.type !== 'radio').map((e, i) => {
      const host = e.closest('label,.tgrow,.ft,.tile,.mrow'); let lab = host ? host.textContent.replace(/ⓘ/g, '').replace(/\s+/g, ' ').trim() : '';
      if (e.tagName === 'SELECT' || (e.tagName !== 'INPUT' || e.type !== 'checkbox')) lab = (host && host.firstChild && host.firstChild.nodeType === 3 ? host.firstChild.nodeValue : lab).replace(/^[^A-Za-z#]+/, '').trim();
      else lab = lab.replace(/^[^A-Za-z#]+/, '').trim();
      if (e.tagName === 'SELECT' && e.closest('.tgrow,.lb2')) lab = (e.closest('.lb2,.tgrow').firstChild.nodeValue || lab).replace(/^[^A-Za-z#]+/, '').trim();
      const key = tab + '|' + lab + '|' + i;
      let map = MAP[lab]; if (tab === 'receipt' && (lab === 'Address' || lab === 'Phone')) map = MAP[lab + '#t']; if (tab !== 'general' && /^shop\./.test(map || '')) map = null;
      if (tab === 'receipt' && lab === 'Thermal paper size') map = 'receipt.paper';
      return { e, key, map };
    });
  }
  function settingsFill() {
    const S = d().settings; S.ui = S.ui || {};
    settingsInputs().forEach(({ e, key, map }) => {
      let v = map ? getPath(S, map) : S.ui[key]; if (v === undefined) return;
      if (map === 'receipt.paper') v = v === '58' ? '58mm roll' : '80mm roll';
      if (map === 'perms.valuation') v = { manual: 'Manual (I set the cost)', avg: 'Weighted Average (auto on purchase)', fifo: 'FIFO (First In, First Out)' }[v];
      if (map === 'perms.defaultMethod') v = [...e.options].find(o => o.text.includes(v))?.text;
      if (e.type === 'checkbox') e.checked = !!v; else if (v != null) e.value = v;
    });
    const dz = $('[data-dayopen]'); if (dz) { dz.checked = !!S.dayOpen.on; $('[data-dayopts]').hidden = !dz.checked; }
    const h2 = $('.shopid2 h2'); if (h2) h2.textContent = S.shop.name;
  }
  function settingsSave() {
    const S = d().settings; S.ui = S.ui || {};
    settingsInputs().forEach(({ e, key, map }) => {
      let v = e.type === 'checkbox' ? (e.checked ? 1 : 0) : e.value;
      S.ui[key] = v;
      if (!map) return;
      if (map === 'receipt.paper') v = /58/.test(v) ? '58' : '80';
      if (map === 'perms.valuation') v = /Weighted/.test(v) ? 'avg' : /FIFO/.test(v) ? 'fifo' : 'manual';
      if (map === 'perms.defaultMethod') v = v.replace(/^[^A-Za-z]+/, '').replace(' (credit)', ' (credit)');
      if (map === 'shop.tax') v = r2(v);
      setPath(S, map, v);
    });
    const dz = $('[data-dayopen]'); if (dz) S.dayOpen.on = dz.checked ? 1 : 0;
    DB.save(); toast('Settings saved'); setHeader();
  }
  /* payment methods / branches pages */
  CUSTOM.pm = () => `<p class="mut" style="margin:-8px 0 16px">Which ways your shop takes money. Add your own, or hide what you do not use, the whole app follows this list.</p>
    <div class="card" style="margin-bottom:16px"><div class="pmadd"><label>Name<input class="in" id="pm-n" placeholder="UPI, Vodafone Cash…"></label><label>Money goes to<select class="in" id="pm-t"><option value="cash">Cash in hand</option><option value="bank">Bank account</option></select></label><button class="b p wide" data-act="pm-add">Add</button></div></div>
    <div class="lcard"><div class="tw"><table class="t"><thead><tr><th>Name</th><th>Money goes to</th><th>Status</th><th class="n">Actions</th></tr></thead><tbody>
    ${d().methods.map(m => `<tr data-id="${m.id}"><td><input class="in" data-pm="name" value="${esc(m.name)}" style="width:160px;min-height:38px" ${m.builtin && m.name === 'Cash' ? 'readonly' : ''}> ${m.builtin ? '<small class="bi">BUILT-IN</small>' : ''}</td><td>${m.to === 'udhar' ? '<span class="mut">Udhar (Credit)</span>' : `<select class="in" data-pm="to" style="width:150px;min-height:38px"><option value="cash" ${m.to === 'cash' ? 'selected' : ''}>Cash in hand</option><option value="bank" ${m.to === 'bank' ? 'selected' : ''}>Bank account</option></select>`}</td><td>${m.name === 'Cash' && m.builtin ? '<span style="color:#059669;font-weight:600;font-size:13px">✓ Always on</span>' : `<label class="ck"><input type="checkbox" data-pm="show" ${m.show ? 'checked' : ''}> Show</label>`}</td><td class="n"><button class="b" data-act="pm-save" data-id="${m.id}">Save</button></td></tr>`).join('')}
    </tbody></table></div></div>`;
  A['pm-add'] = () => { const n = $('#pm-n').value.trim(); if (!n) return toast('Name is required', 1); if (d().methods.some(m => m.name.toLowerCase() === n.toLowerCase())) return toast('Already in the list', 1); d().methods.push({ id: DB.uid(), name: n, to: $('#pm-t').value, show: 1 }); DB.save(); toast('Added'); refresh(); };
  A['pm-save'] = id => { const m = d().methods.find(x => x.id === id), tr = document.querySelector(`tr[data-id="${id}"]`); const old = m.name; m.name = tr.querySelector('[data-pm=name]').value.trim() || m.name; const t = tr.querySelector('[data-pm=to]'); if (t) m.to = t.value; const s = tr.querySelector('[data-pm=show]'); if (s) m.show = s.checked ? 1 : 0; d().sales.forEach(x => { if (x.method === old) x.method = m.name; }); DB.save(); toast('Saved'); };
  A['br-save'] = () => { const b = d().branches[0], f2 = document.querySelectorAll('.brg .card:last-child .form input:not([type=file])'); b.name = f2[0].value || 'Main Branch'; b.address = f2[1].value; b.phone = f2[2].value; b.rName = f2[3].value; DB.save(); toast('Saved'); };
  A['br-add'] = () => toast('This version runs one branch per computer. Install the app on the other shop\'s PC for a second branch.', 1);
  /* ---------- click + input routing ---------- */
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-act]');
    if (a && A[a.dataset.act]) { e.preventDefault(); e.stopImmediatePropagation(); document.querySelectorAll('.rowmenu').forEach(x => x.blur()); A[a.dataset.act](a.dataset.id); return; }
    const b = e.target.closest('button.b, .subtabs span');
    if (b && !b.closest('#mw') && !b.dataset.go && !b.matches('[data-chp],[data-chd],[data-dx],[data-dprev],[data-dsave],[data-kpp]')) {
      const label = b.textContent.replace(/\s+/g, ' ').trim(), en = (b.dataset.en || label);
      const key = route() + '|' + en, fn = A[key] || A[en];
      if (fn) { e.preventDefault(); e.stopImmediatePropagation(); fn(); return; }
      if (/^(▶ )?Run$|Search$|Filter$|^Apply$|^Show$/.test(en.replace(/^[^A-Za-z]+/, ''))) { e.stopImmediatePropagation(); readFilters(); return; }
      if (route() === 'settings' && en === 'Save') { e.stopImmediatePropagation(); settingsSave(); return; }
      if (route() === 'branches' && en === 'Save') { e.stopImmediatePropagation(); A[b.closest('.card').querySelector('.ssh b').textContent.includes('Add Branch') ? 'br-add' : 'br-save'](); return; }
      if (/Download PDF|Print$|^🖨 Print|PDF$/.test(en) && !LINKS[en]) { e.stopImmediatePropagation(); const t = document.querySelector('#page table.t'); if (t) { const doc = DOCS.tableDoc(t); /PDF/.test(en) ? DOCS.pdf(doc) : DOCS.printDoc(doc); } else DOCS.printDoc({ title: document.title.split(' · ')[0], html: $('#page').innerHTML }); return; }
      if (/Excel/.test(en)) { e.stopImmediatePropagation(); const t = document.querySelector('#page table.t'); if (t) DOCS.xlsx(DOCS.tableDoc(t)); else L.toast('Nothing to export', 1); return; }
      if (/CSV/.test(en)) { e.stopImmediatePropagation(); csv(); return; }
      if (/Check again/.test(en)) { e.stopImmediatePropagation(); PRINT.status(true); return; }
      if (/Download PrintBridge/.test(en)) { e.stopImmediatePropagation(); location.href = 'downloads/Studio404-PrintBridge-Windows.zip'; return; }
      if (/Download \(backup\)/.test(en)) { e.stopImmediatePropagation(); A.backup(); return; }
    }
    const q = e.target.closest('.qf span');
    if (q) { const c = q.textContent.trim(), rg = range(c), s = fs(); s.chip = c; if (rg) [s.from, s.to] = rg; else if (/No barcode/.test(c)) s.chip = 'nobarcode'; setTimeout(() => { refresh(); markChip(c); }, 0); }
    if (e.target.closest('[data-pbcheck]')) PRINT.status(true);
  }, true);
  const markChip = c => document.querySelectorAll('.qf span').forEach(x => x.classList.toggle('on', x.textContent.trim() === c));
  function readFilters() {
    const s = fs();
    document.querySelectorAll('#page .filters [data-k]').forEach(x => { const k = x.dataset.k; if (k === 'From') s.from = x.value; else if (k === 'To') s.to = x.value; else if (k === 'Search') s.q = x.value; else s[k] = x.value; });
    const t = document.querySelector('#page .filters > input.in'); if (t) s.q = t.value;
    refresh(1);
  }
  function restoreFilters() {
    const s = fs();
    document.querySelectorAll('#page .filters [data-k]').forEach(x => { const k = x.dataset.k, v = k === 'From' ? s.from : k === 'To' ? s.to : k === 'Search' ? s.q : s[k]; if (v != null && v !== undefined) x.value = v; });
    const t = document.querySelector('#page .filters > input.in'); if (t && s.q) t.value = s.q;
    if (s.chip) markChip(s.chip); else { const first = document.querySelector('.qf span'); }
  }
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.closest('#page .filters')) readFilters(); if (e.key === 'Enter' && e.target.id === 'pu-scan') A['pu-add'](); });
  document.addEventListener('input', e => {
    if (e.target.matches('#page .filters > input.in, #page .filters [data-k=Search]')) { fs().q = e.target.value; clearTimeout(L._t); L._t = setTimeout(() => refresh(1), 250); }
    if (e.target.dataset.pu) { const [i, k] = e.target.dataset.pu.split('|'); PU[i][k] = r2(e.target.value); clearTimeout(L._p); L._p = setTimeout(puDraw, 400); }
    if (e.target.id === 'pu-disc') puDraw();
    if (e.target.id === 'wo-q' || e.target.id === 'wo-p') { const p = DB.product($('#wo-p').value); $('#wo-l').value = f(p ? r2($('#wo-q').value) * p.cost : 0); }
  });
  document.addEventListener('change', e => {
    if (e.target.dataset.att) { const [emp, date, k] = e.target.dataset.att.split('|'); let a = d().attendance.find(x => x.emp === emp && x.date === date); if (!a) { a = { emp, date }; d().attendance.push(a); } a[k] = e.target.value; DB.save(); toast('Saved'); }
    if (e.target.id === 'wo-p') { const p = DB.product(e.target.value); $('#wo-l').value = f(p ? r2($('#wo-q').value) * p.cost : 0); }
    if (e.target.id === 'cat-stock') $('#cat-txt').textContent = catalogText(!e.target.checked);
    if (e.target.matches('[data-all]')) { document.querySelectorAll('[data-sel]').forEach(x => x.checked = e.target.checked); e.target.closest('.lcard').querySelector('.bulkbar').hidden = !e.target.checked; }
    if (e.target.id === 'imp-file') { const r = new FileReader(); r.onload = () => { const lines = r.result.split(/\r?\n/).filter(Boolean), h = lines.shift().split(',').map(x => x.trim()); L._imp = lines.map(l => { const c = l.split(','), o = {}; h.forEach((k, i) => o[k] = (c[i] || '').trim()); return o; }).filter(o => o.name); $('#imp-prev').innerHTML = table({ cols: ['Name', 'Cost price', 'Sale Price', 'Opening stock'], data: L._imp.map(o => ({ c: [esc(o.name), esc(o.cost), esc(o.price), esc(o.opening)] })) }); }; r.readAsText(e.target.files[0]); }
    if (e.target.id === 'restore') { const r = new FileReader(); r.onload = () => { try { DB.restore(r.result); toast('Backup restored'); refresh(); } catch (x) { toast(x.message, 1); } }; r.readAsText(e.target.files[0]); }
    if (e.target.matches('#page .filters select[data-k]')) readFilters();
  });
  function csv() {
    const t = document.querySelector('#page table.t'); if (!t) return toast('Nothing to export', 1);
    const rows = [...t.querySelectorAll('tr')].map(tr => [...tr.children].map(c => '"' + c.innerText.replace(/"/g, '""').replace(/\n/g, ' ') + '"').join(','));
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + rows.join('\n')], { type: 'text/csv' })); a.download = (document.title.split(' · ')[0] || 'export') + '-' + DB.today() + '.csv'; a.click();
  }
  /* ---------- dashboard ---------- */
  function dash() {
    const t = DB.today(), S = d().sales.filter(s => s.status !== 'Cancelled'), td = S.filter(s => s.date === t);
    const y = iso(new Date(Date.now() - 864e5)), ys = S.filter(s => s.date === y).reduce((a, s) => a + s.total, 0), tt = td.reduce((a, s) => a + s.total, 0);
    const mon = t.slice(0, 8) + '01', ms = S.filter(s => s.date >= mon);
    const custs = d().parties.filter(p => p.type === 'Customer').map(p => [p, DB.partyBalance(p.id)]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]);
    const ps = d().products.filter(p => !p.deleted), low = ps.filter(p => DB.stockOf(p.id) <= p.alert).sort((a, b) => DB.stockOf(a.id) - DB.stockOf(b.id));
    const h = new Date().getHours(), nm = d().settings.user.split(' ')[0];
    const box = $('#dash'); if (!box) return;
    box.querySelector('.hero small').textContent = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: '2-digit', month: 'short', year: 'numeric' });
    box.querySelector('.hero h1').textContent = (h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening') + ', ' + nm + ' 👋';
    box.querySelector('.today b').textContent = f(tt);
    box.querySelector('.today .tg').innerHTML = `<i>${ys ? (tt >= ys ? '▲ ' : '▼ ') + Math.abs(Math.round((tt - ys) / ys * 100)) + '% vs yesterday' : 'First sales today'}</i><i>${td.length} Bills today</i><i style="color:#6ee7b7">Profit ${f(td.reduce((a, s) => a + s.profit, 0))}</i>`;
    const kp = box.querySelectorAll('.kp');
    const setK = (i, v, s) => { kp[i].querySelector('b').textContent = v; kp[i].querySelector('small').textContent = s; };
    setK(0, f(ms.reduce((a, s) => a + s.total, 0)), 'Profit ' + f(ms.reduce((a, s) => a + s.profit, 0)));
    setK(1, f(DB.cashInHand()), d().days.some(x => x.date === t && x.closeAt) ? 'Day closed ✓' : 'Books (account 1000)');
    setK(2, f(custs.reduce((a, x) => a + x[1], 0)), custs.length + ' customers');
    setK(3, low.length, low.filter(p => DB.stockOf(p.id) <= 0).length + ' out of stock');
    setK(4, ps.filter(p => !p.active).length, 'Not shown in POS');
    ['sales', 'cash-close/create', 'parties', 'reorder', 'products'].forEach((r, i) => { kp[i].dataset.go = r; kp[i].style.cursor = 'pointer'; });
    const rng = +(L._rng || 30), from = iso(new Date(Date.now() - (rng - 1) * 864e5)), rs = S.filter(s => s.date >= from);
    const mini = box.querySelectorAll('.mini > div');
    const tot = rs.reduce((a, s) => a + s.total, 0), pr = rs.reduce((a, s) => a + s.profit, 0);
    [[f(tot), 'Last ' + rng + ' days'], [rs.length, 'invoices'], [f(rs.length ? tot / rs.length : 0), 'per bill'], [f(pr), 'Margin ' + (tot ? (pr / tot * 100).toFixed(1) : 0) + '%']].forEach(([v, s], i) => { mini[i].querySelector('b').textContent = v; mini[i].querySelector('em').textContent = s; });
    const days = []; for (let i = rng - 1; i >= 0; i--) { const k = iso(new Date(Date.now() - i * 864e5)); days.push(rs.filter(s => s.date === k).reduce((a, s) => a + s.total, 0)); }
    const mx = Math.max(1, ...days), pts = days.map((v, i) => `${Math.round(i * 900 / Math.max(1, days.length - 1))},${Math.round(165 - v / mx * 140)}`).join(' ');
    const svg = box.querySelector('svg'); svg.innerHTML = `<g stroke="#f1f5f9"><line x1="0" x2="900" y1="30" y2="30"/><line x1="0" x2="900" y1="75" y2="75"/><line x1="0" x2="900" y1="120" y2="120"/><line x1="0" x2="900" y1="165" y2="165"/></g><polyline fill="none" stroke="#0b7fd4" stroke-width="3" points="${pts}"/>`;
    const cards = box.querySelectorAll('.tri .card');
    const rows = (arr, fn) => arr.length ? arr.map(fn).join('') : '<div class="empty">Nothing yet</div>';
    cards[0].innerHTML = `<div class="ch"><h3>🧾 Latest sales</h3><a data-go="sales" style="color:var(--brand);font-weight:700;font-size:12.5px;cursor:pointer">See all →</a></div>` + rows([...S].reverse().slice(0, 5), s => `<div class="row" data-act="sale-view" data-id="${s.id}" style="cursor:pointer"><span class="c">${esc(pname(s.party)[0])}</span><span class="t"><b>${esc(pname(s.party))}</b><small>${s.no} · ${new Date(s.at).toLocaleTimeString('en-PK', { hour: '2-digit', minute: '2-digit' })}</small></span><b>${f(s.total)}</b></div>`);
    cards[1].innerHTML = `<div class="ch"><h3>📒 Udhar to collect</h3><a data-go="parties" style="color:var(--brand);font-weight:700;font-size:12.5px;cursor:pointer">See all →</a></div>` + rows(custs.slice(0, 5), ([p, b]) => `<div class="row" data-act="khata" data-id="${p.id}" style="cursor:pointer"><span class="c" style="background:#ffe4e6;color:#be123c">${esc(p.name[0])}</span><span class="t"><b>${esc(p.name)}</b><small>${esc(p.phone || '')}</small></span><b style="color:#be123c">${f(b)}</b></div>`);
    cards[2].innerHTML = `<div class="ch"><h3>📦 Low stock</h3><a data-go="reorder" style="color:var(--brand);font-weight:700;font-size:12.5px;cursor:pointer">See all →</a></div>` + rows(low.slice(0, 5), p => { const q = DB.stockOf(p.id); return `<div class="row"><span class="t"><b>${esc(p.name)}</b><small>Alert at ${p.alert}</small></span><b style="color:${q <= 0 ? '#dc2626' : '#c2410c'}">${q <= 0 ? 'Out' : q + ' left'}</b></div>`; });
  }
  document.addEventListener('click', e => { const r = e.target.closest('[data-rng]'); if (r) { L._rng = parseInt(r.textContent) || 30; dash(); } });
  function setHeader() {
    const S = d().settings, u = document.querySelector('.top .user');
    if (u) { u.firstChild && (u.querySelector('.av').textContent = S.user[0]); [...u.childNodes].filter(n => n.nodeType === 3).forEach(n => n.nodeValue = S.user + ' '); }
    const c = document.querySelector('.top .chip'); if (c && !c.closest('.langdd')) c.textContent = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) + ' · ' + new Date().toLocaleTimeString('en-PK', { hour: '2-digit', minute: '2-digit' });
    document.querySelectorAll('.side .logo > span:first-child').forEach(x => { });
  }
  /* ---------- refresh ---------- */
  function refresh(keep) {
    const r = route(); if (!r) return;
    if (r === 'dashboard') return dash();
    if (r === 'pos') return typeof POS !== "undefined" && POS.draw();
    const y = scrollY; $('#page').innerHTML = renderPage(r); restoreFilters(); after(r); if (keep) scrollTo(0, y);
  }
  function after(r) {
    if (r === 'stock/purchases/create') puDraw();
    if (r === 'settings') settingsFill();
    if (r === 'printer') PRINT.status();
    if (r === 'products') { const b = [...document.querySelectorAll('#page button.b')].find(x => /No barcode/.test(x.textContent)); if (b) b.onclick = () => { fs().chip = fs().chip === 'nobarcode' ? '' : 'nobarcode'; refresh(); }; }
  }
  document.addEventListener('click', e => { const t = e.target.closest('[data-stab]'); if (t) setTimeout(settingsFill, 0); });
  const _go = go;
  go = function (r) { _go(r); r = r || 'dashboard'; if (r === 'dashboard') dash(); else if (r === 'pos') typeof POS !== "undefined" && POS.draw(); else { restoreFilters(); after(r); } setHeader(); };
  setInterval(setHeader, 30000);
  return { fsGet: () => fs(), refresh, toast, modal, show, dt, esc, run, OPTS, partyForm, payModal, A };
})();
go(location.hash.slice(2));
