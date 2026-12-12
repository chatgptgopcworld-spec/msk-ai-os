/* DukaanDesk POS: single-page app, data kept in localStorage on this device. */
'use strict';

/* ---------- storage ---------- */
const DB_KEY = 'dukaandesk.v1';
const ACCOUNTS = {
  '1000': 'Cash in hand', '1100': 'Bank / card', '1200': 'Customers owe (udhar)', '1300': 'Stock (inventory)',
  '3000': "Owner's capital", '3100': "Owner's drawings",
  '4000': 'Sales', '4100': 'Other income (cash extra)',
  '5000': 'Cost of goods sold', '5100': 'Salaries', '5200': 'Rent', '5300': 'Utilities (bijli, gas, internet)',
  '5400': 'Transport', '5500': 'Repairs', '5600': 'Stock loss / write-off', '5800': 'Miscellaneous expense',
  '5900': 'Cash short'
};
const EXPENSE_ACCOUNTS = ['5100', '5200', '5300', '5400', '5500', '5800'];
const ASSET = a => a[0] === '1';

function blank() {
  return {
    v: 1,
    settings: { shopName: 'My Shop', address: '', phone: '', footer: 'Shukriya! Phir tashreef layen.', lowDefault: 5, requireDay: true },
    seq: { prd: 0, inv: 0, jv: 0, exp: 0, cus: 0, pay: 0 },
    categories: ['General'],
    products: [], customers: [], sales: [], payments: [], expenses: [], moves: [], journal: [], days: []
  };
}
let db;
function load() {
  try { db = JSON.parse(localStorage.getItem(DB_KEY)) || blank(); }
  catch (e) { db = blank(); }
  const b = blank();
  for (const k of Object.keys(b)) if (db[k] === undefined) db[k] = b[k];
  db.settings = Object.assign(b.settings, db.settings);
  db.seq = Object.assign(b.seq, db.seq);
}
function save() {
  try { localStorage.setItem(DB_KEY, JSON.stringify(db)); }
  catch (e) { toast('Could not save: browser storage is full. Download a backup.', 'bad'); }
}

/* ---------- helpers ---------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nf = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 });
const money = n => (n < 0 ? '-' : '') + 'Rs ' + nf.format(Math.abs(round(n)));
const round = n => Math.round((Number(n) || 0) * 100) / 100;
const num = v => { const n = parseFloat(String(v).replace(/,/g, '')); return isFinite(n) ? n : NaN; };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const pad = (n, w = 6) => String(n).padStart(w, '0');
const nextNo = (k, pre) => pre + '-' + pad(++db.seq[k]);
const todayStr = () => localDate(new Date());
function localDate(d) { d = new Date(d); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
const fmtDate = d => new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
const fmtDT = d => new Date(d).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const prod = id => db.products.find(p => p.id === id);
const cust = id => db.customers.find(c => c.id === id);

function toast(msg, kind = '') {
  const t = document.createElement('div');
  t.className = 'toast ' + kind; t.textContent = msg; t.setAttribute('role', kind === 'bad' ? 'alert' : 'status');
  $('#toasts').appendChild(t);
  setTimeout(() => t.remove(), kind === 'bad' ? 5000 : 3000);
}

/* ---------- accounting ---------- */
function post(narration, lines, ref = '', date = new Date().toISOString()) {
  lines = lines.filter(l => round(l.dr) || round(l.cr)).map(l => ({ acc: l.acc, dr: round(l.dr || 0), cr: round(l.cr || 0) }));
  if (!lines.length) return null;
  const dr = round(lines.reduce((s, l) => s + l.dr, 0)), cr = round(lines.reduce((s, l) => s + l.cr, 0));
  if (dr !== cr) throw new Error('Unbalanced entry: ' + dr + ' / ' + cr);
  const jv = { id: uid(), no: nextNo('jv', 'JV'), date, narration, ref, lines };
  db.journal.push(jv);
  return jv.no;
}
function reverse(no, why) {
  const jv = db.journal.find(j => j.no === no);
  if (!jv) return null;
  return post('Reversal of ' + no + ': ' + why, jv.lines.map(l => ({ acc: l.acc, dr: l.cr, cr: l.dr })), jv.ref);
}
function balance(acc, upto) {
  let b = 0;
  for (const j of db.journal) {
    if (upto && j.date > upto) continue;
    for (const l of j.lines) if (l.acc === acc) b += l.dr - l.cr;
  }
  return round(ASSET(acc) || acc[0] === '5' || acc === '3100' ? b : -b);
}
const cashInHand = () => balance('1000');
function custBalance(id) {
  let b = 0;
  for (const s of db.sales) if (s.customerId === id && s.status !== 'cancelled') b += s.due;
  for (const p of db.payments) if (p.customerId === id) b -= p.amount;
  return round(b);
}

/* ---------- day ---------- */
const openDay = () => db.days.find(d => !d.closedAt);
function dayPill() {
  const d = openDay(), el = $('#dayPill');
  if (d) { el.textContent = 'Day open: ' + fmtDate(d.openedAt); el.className = 'day-pill open'; }
  else { el.textContent = 'Day not open'; el.className = 'day-pill'; }
}

/* ---------- modal ---------- */
let modalOnClose = null;
function openModal(title, html, opts = {}) {
  $('#modalTitle').textContent = title;
  $('#modalBody').innerHTML = html;
  $('.modal').classList.toggle('wide', !!opts.wide);
  $('#modal').hidden = false;
  modalOnClose = opts.onClose || null;
  const f = $('#modalBody input:not([type=hidden]),#modalBody select,#modalBody textarea,#modalBody button');
  if (f) setTimeout(() => f.focus(), 30);
}
function closeModal() {
  $('#modal').hidden = true; $('#modalBody').innerHTML = '';
  if (modalOnClose) { const f = modalOnClose; modalOnClose = null; f(); }
}
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal' || e.target.closest('[data-close]')) closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#modal').hidden) closeModal(); });
function formData(form) {
  const o = {};
  for (const el of form.elements) if (el.name) o[el.name] = el.type === 'checkbox' ? el.checked : el.value.trim();
  return o;
}
function confirmBox(title, msg, okLabel, onOk, danger = true) {
  openModal(title, `<p>${msg}</p><div class="actions"><button class="btn" data-close>Cancel</button><button class="btn ${danger ? 'bad' : 'pri'}" id="cOk">${esc(okLabel)}</button></div>`);
  $('#cOk').onclick = () => { closeModal(); onOk(); };
}

/* ---------- router ---------- */
const routes = {};
const titles = { dashboard: 'Dashboard', pos: 'New sale', sales: 'Sales', products: 'Products', stock: 'Stock moves', customers: 'Customers (khata)', expenses: 'Expenses', day: 'Day open / close', journal: 'Cash book & journal', reports: 'Reports', settings: 'Settings & backup' };
function route() {
  const name = (location.hash.replace(/^#\/?/, '').split('?')[0]) || 'dashboard';
  const r = routes[name] ? name : 'dashboard';
  $('#pageTitle').textContent = titles[r];
  document.title = titles[r] + ' · DukaanDesk POS';
  $$('#nav a').forEach(a => a.classList.toggle('active', a.dataset.route === r));
  $('#shopNameSide').textContent = db.settings.shopName;
  dayPill();
  closeMenu();
  const v = $('#view');
  v.innerHTML = '';
  routes[r](v);
}
function rerender() { route(); }
window.addEventListener('hashchange', route);

function closeMenu() { $('#side').classList.remove('show'); $('#scrim').hidden = true; $('#menuBtn').setAttribute('aria-expanded', 'false'); }
$('#menuBtn').onclick = () => { $('#side').classList.add('show'); $('#scrim').hidden = false; $('#menuBtn').setAttribute('aria-expanded', 'true'); };
$('#scrim').onclick = closeMenu;

/* ---------- dashboard ---------- */
routes.dashboard = v => {
  const t = todayStr();
  const todays = db.sales.filter(s => s.status !== 'cancelled' && localDate(s.date) === t);
  const sales = todays.reduce((s, x) => s + x.total, 0);
  const profit = todays.reduce((s, x) => s + x.total - x.cost, 0);
  const exp = db.expenses.filter(e => !e.cancelled && localDate(e.date) === t).reduce((s, e) => s + e.amount, 0);
  const active = db.products.filter(p => p.active);
  const low = active.filter(p => p.stock <= p.low);
  const udhar = balance('1200');
  const recent = db.sales.slice(-8).reverse();
  v.innerHTML = `
  ${!db.products.length ? `<div class="note">Welcome! Start in <a href="#/settings">Settings</a> (shop name), then add <a href="#/products">products</a>, open the <a href="#/day">day</a> and make a <a href="#/pos">sale</a>. Or load demo data from Settings to try it out.</div>` : ''}
  ${!openDay() && db.settings.requireDay ? `<div class="note warn">The day is not open. <a href="#/day">Open the day</a> and count the cash in the drawer before selling.</div>` : ''}
  <div class="grid kpis">
    <div class="kpi"><span>Today's sales (${todays.length})</span><b>${money(sales)}</b></div>
    <div class="kpi"><span>Today's gross profit</span><b>${money(profit)}</b></div>
    <div class="kpi"><span>Today's expenses</span><b>${money(exp)}</b></div>
    <div class="kpi"><span>Cash in hand (books)</span><b class="${cashInHand() < 0 ? 'neg' : ''}">${money(cashInHand())}</b></div>
    <div class="kpi"><span>Udhar to collect</span><b>${money(udhar)}</b></div>
    <div class="kpi"><span>Low stock</span><b class="${low.length ? 'neg' : ''}">${low.length} of ${active.length}</b></div>
  </div>
  <div class="grid two">
    <div class="card"><h2>Recent sales</h2>${recent.length ? `<div class="tbl"><table><thead><tr><th>Invoice</th><th>Time</th><th>Customer</th><th class="n">Total</th></tr></thead><tbody>
      ${recent.map(s => `<tr><td><a href="#/sales" data-view-sale="${s.id}">${esc(s.no)}</a> ${s.status === 'cancelled' ? '<span class="tag bad">Cancelled</span>' : ''}</td><td>${fmtDT(s.date)}</td><td>${esc(s.customerId ? cust(s.customerId)?.name : 'Walk-in')}</td><td class="n">${money(s.total)}</td></tr>`).join('')}
      </tbody></table></div>` : '<div class="empty">No sales yet.</div>'}</div>
    <div class="card"><h2>Low stock</h2>${low.length ? `<div class="tbl"><table><thead><tr><th>Product</th><th class="n">In stock</th><th class="n">Alert at</th></tr></thead><tbody>
      ${low.map(p => `<tr><td>${esc(p.name)}</td><td class="n ${p.stock <= 0 ? 'neg' : ''}">${nf.format(p.stock)} ${esc(p.unit)}</td><td class="n">${nf.format(p.low)}</td></tr>`).join('')}
      </tbody></table></div>` : `<div class="empty">${active.length ? 'Stock is fine.' : 'No products yet.'}</div>`}</div>
  </div>`;
  $$('[data-view-sale]', v).forEach(a => a.onclick = e => { e.preventDefault(); showSale(a.dataset.viewSale); });
};

/* ---------- products ---------- */
routes.products = v => {
  v.innerHTML = `
  <div class="toolbar">
    <input class="grow" id="pq" type="search" placeholder="Search name, code or barcode" aria-label="Search products">
    <select id="pf" aria-label="Show"><option value="active">Active</option><option value="low">Low stock</option><option value="archived">Archived</option><option value="all">All</option></select>
    <button class="btn" id="catBtn">Categories</button>
    <button class="btn pri" id="addP">+ Add product</button>
  </div>
  <div class="card" style="padding:0"><div class="tbl" id="ptbl"></div></div>`;
  const draw = () => {
    const q = $('#pq').value.toLowerCase(), f = $('#pf').value;
    let list = db.products.filter(p => f === 'all' || (f === 'archived' ? !p.active : p.active && (f !== 'low' || p.stock <= p.low)));
    if (q) list = list.filter(p => (p.name + ' ' + p.code + ' ' + (p.barcode || '')).toLowerCase().includes(q));
    $('#ptbl').innerHTML = list.length ? `<table><thead><tr><th>Code</th><th>Product</th><th>Category</th><th class="n">Cost</th><th class="n">Price</th><th class="n">Stock</th><th></th></tr></thead><tbody>
      ${list.map(p => `<tr><td class="muted">${esc(p.code)}</td><td><b>${esc(p.name)}</b>${p.active ? '' : ' <span class="tag">Archived</span>'}</td><td>${esc(p.category)}</td>
      <td class="n">${money(p.cost)}</td><td class="n">${money(p.price)}</td>
      <td class="n"><span class="${p.stock <= 0 ? 'tag bad' : p.stock <= p.low ? 'tag warn' : ''}">${nf.format(p.stock)} ${esc(p.unit)}</span></td>
      <td class="n" style="white-space:nowrap"><button class="btn sm" data-edit="${p.id}">Edit</button> <button class="btn sm" data-adj="${p.id}">Stock ±</button> <button class="btn sm" data-arch="${p.id}">${p.active ? 'Archive' : 'Restore'}</button></td></tr>`).join('')}
      </tbody></table>` : `<div class="empty">${db.products.length ? 'No products match.' : 'No products yet. Click "Add product".'}</div>`;
    $$('[data-edit]').forEach(b => b.onclick = () => productForm(prod(b.dataset.edit)));
    $$('[data-adj]').forEach(b => b.onclick = () => adjustForm(prod(b.dataset.adj)));
    $$('[data-arch]').forEach(b => b.onclick = () => {
      const p = prod(b.dataset.arch);
      p.active = !p.active; save(); toast(p.active ? 'Product restored' : 'Product archived. Its history and stock are kept.', 'ok'); draw();
    });
  };
  $('#pq').oninput = draw; $('#pf').onchange = draw;
  $('#addP').onclick = () => productForm(null);
  $('#catBtn').onclick = categoriesForm;
  draw();
};
function productForm(p) {
  const isNew = !p;
  openModal(isNew ? 'Add product' : 'Edit ' + p.name, `
  <form id="pform" novalidate>
    <label>Product name *<input name="name" required maxlength="80" value="${esc(p?.name)}"></label>
    <div class="row">
      <label>Category<select name="category">${db.categories.map(c => `<option ${p?.category === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></label>
      <label>Unit<input name="unit" list="units" value="${esc(p?.unit || 'pcs')}" maxlength="12"></label>
    </div>
    <datalist id="units"><option>pcs</option><option>kg</option><option>g</option><option>litre</option><option>ml</option><option>box</option><option>dozen</option><option>pack</option><option>metre</option></datalist>
    <div class="row">
      <label>Cost price (purchase) *<input name="cost" inputmode="decimal" value="${p ? p.cost : ''}"></label>
      <label>Sale price *<input name="price" inputmode="decimal" value="${p ? p.price : ''}"></label>
    </div>
    <div class="row">
      ${isNew ? `<label>Opening stock<input name="stock" inputmode="decimal" value="0"></label>` : ''}
      <label>Low-stock alert at<input name="low" inputmode="decimal" value="${p ? p.low : db.settings.lowDefault}"></label>
      <label>Barcode (optional)<input name="barcode" value="${esc(p?.barcode)}" maxlength="40"></label>
    </div>
    ${isNew ? '<p class="small muted">Opening stock is added to the books as stock bought with owner\'s capital (at cost price).</p>' : '<p class="small muted">To change stock, use "Stock ±" so every change is recorded.</p>'}
    <p class="small neg" id="perr" role="alert"></p>
    <div class="actions"><button type="button" class="btn" data-close>Cancel</button><button class="btn pri">${isNew ? 'Add product' : 'Save'}</button></div>
  </form>`);
  $('#pform').onsubmit = e => {
    e.preventDefault();
    const d = formData(e.target), err = m => $('#perr').textContent = m;
    const cost = num(d.cost), price = num(d.price), low = num(d.low || 0), stock = isNew ? num(d.stock || 0) : 0;
    if (!d.name) return err('Enter a product name.');
    if (db.products.some(x => x !== p && x.name.toLowerCase() === d.name.toLowerCase())) return err('A product with this name already exists.');
    if (!(cost >= 0)) return err('Cost price must be 0 or more.');
    if (!(price > 0)) return err('Sale price must be more than 0.');
    if (!(low >= 0)) return err('Low-stock alert must be 0 or more.');
    if (!(stock >= 0)) return err('Opening stock must be 0 or more.');
    if (d.barcode && db.products.some(x => x !== p && x.barcode === d.barcode)) return err('This barcode is already used by another product.');
    if (price < cost && !confirm('Sale price is lower than cost. Save anyway?')) return;
    if (isNew) {
      const np = { id: uid(), code: nextNo('prd', 'PRD'), name: d.name, category: d.category, unit: d.unit || 'pcs', cost, price, low, barcode: d.barcode, stock: 0, active: true, created: new Date().toISOString() };
      db.products.push(np);
      if (stock > 0) moveStock(np, stock, 'Opening stock', '', 'opening');
    } else Object.assign(p, { name: d.name, category: d.category, unit: d.unit || 'pcs', cost, price, low, barcode: d.barcode });
    save(); closeModal(); toast(isNew ? 'Product added' : 'Product saved', 'ok'); rerender();
  };
}
function categoriesForm() {
  const draw = () => {
    openModal('Categories', `
      <div class="tbl"><table><tbody>${db.categories.map((c, i) => `<tr><td>${esc(c)}</td><td class="n">${db.products.some(p => p.category === c) ? '<span class="muted small">in use</span>' : `<button class="btn sm bad" data-del="${i}">Remove</button>`}</td></tr>`).join('')}</tbody></table></div>
      <form id="cform" class="row" style="margin-top:12px"><label>New category<input name="c" maxlength="40"></label><button class="btn pri" style="flex:0">Add</button></form>`);
    $('#cform').onsubmit = e => { e.preventDefault(); const c = formData(e.target).c; if (c && !db.categories.includes(c)) { db.categories.push(c); save(); } draw(); };
    $$('[data-del]').forEach(b => b.onclick = () => { db.categories.splice(+b.dataset.del, 1); save(); draw(); });
  };
  draw();
}
/* qty > 0 adds stock, < 0 removes. Posts the matching journal entry. */
function moveStock(p, qty, note, ref, type) {
  const value = round(Math.abs(qty) * p.cost);
  let jv = null;
  if (type === 'opening' || (type === 'adjust' && qty > 0)) jv = post(`${note}: ${p.name} +${qty} ${p.unit}`, [{ acc: '1300', dr: value }, { acc: '3000', cr: value }], p.code);
  else if (type === 'adjust' && qty < 0) jv = post(`${note}: ${p.name} ${qty} ${p.unit}`, [{ acc: '5600', dr: value }, { acc: '1300', cr: value }], p.code);
  p.stock = round(p.stock + qty);
  db.moves.push({ id: uid(), date: new Date().toISOString(), pid: p.id, qty, type, note, ref, jv, after: p.stock });
}
function adjustForm(p) {
  openModal('Stock change: ' + p.name, `
  <p>In stock now: <b>${nf.format(p.stock)} ${esc(p.unit)}</b></p>
  <form id="aform" novalidate>
    <div class="row">
      <label>Change<select name="dir"><option value="1">Add stock (+)</option><option value="-1">Remove stock (−)</option></select></label>
      <label>Quantity *<input name="qty" inputmode="decimal"></label>
    </div>
    <label>Reason *<select name="reason"><option>New stock bought</option><option>Physical count correction</option><option>Damaged / expired</option><option>Lost / stolen</option><option>Own use</option></select></label>
    <p class="small muted">Adding stock is booked at cost price against owner's capital. Removing stock is booked as a stock loss.</p>
    <p class="small neg" id="aerr" role="alert"></p>
    <div class="actions"><button type="button" class="btn" data-close>Cancel</button><button class="btn pri">Save change</button></div>
  </form>`);
  $('#aform').onsubmit = e => {
    e.preventDefault();
    const d = formData(e.target), q = num(d.qty);
    if (!(q > 0)) return $('#aerr').textContent = 'Enter a quantity more than 0.';
    const qty = q * Number(d.dir);
    if (p.stock + qty < 0) return $('#aerr').textContent = `You can't remove more than the ${nf.format(p.stock)} in stock.`;
    moveStock(p, qty, d.reason, '', 'adjust'); save(); closeModal(); toast('Stock updated', 'ok'); rerender();
  };
}

/* ---------- stock moves ---------- */
routes.stock = v => {
  const list = db.moves.slice().reverse().slice(0, 300);
  const value = db.products.filter(p => p.active).reduce((s, p) => s + p.stock * p.cost, 0);
  v.innerHTML = `<div class="grid kpis"><div class="kpi"><span>Stock value at cost</span><b>${money(value)}</b></div><div class="kpi"><span>Stock in books (1300)</span><b>${money(balance('1300'))}</b></div></div>
  <div class="card" style="padding:0">${list.length ? `<div class="tbl"><table><thead><tr><th>Date</th><th>Product</th><th>Type</th><th>Note</th><th class="n">Qty</th><th class="n">Stock after</th></tr></thead><tbody>
  ${list.map(m => { const p = prod(m.pid); return `<tr><td>${fmtDT(m.date)}</td><td>${esc(p?.name)}</td><td><span class="tag">${esc(m.type)}</span></td><td>${esc(m.note)} ${m.ref ? `<span class="muted">${esc(m.ref)}</span>` : ''}</td><td class="n ${m.qty < 0 ? 'neg' : ''}">${m.qty > 0 ? '+' : ''}${nf.format(m.qty)}</td><td class="n">${nf.format(m.after)}</td></tr>`; }).join('')}
  </tbody></table></div>` : '<div class="empty">No stock moves yet.</div>'}</div>
  <p class="small muted">If "stock value at cost" and "stock in books" differ, a product's cost price was changed after stock came in.</p>`;
};

/* ---------- POS ---------- */
let cart = { lines: [], discount: 0, customerId: '', method: 'cash', tendered: '', paidNow: '' };
function cartTotals() {
  const sub = round(cart.lines.reduce((s, l) => s + l.qty * l.price, 0));
  const disc = round(Math.min(Math.max(num(cart.discount) || 0, 0), sub));
  return { sub, disc, total: round(sub - disc) };
}
routes.pos = v => {
  const cats = ['All', ...db.categories];
  v.innerHTML = `
  ${!openDay() && db.settings.requireDay ? `<div class="note warn">The day is not open. <a href="#/day">Open the day</a> first so the drawer cash is counted. (You can turn this check off in Settings.)</div>` : ''}
  <div class="pos">
    <section class="card" aria-label="Products">
      <div class="toolbar">
        <input class="grow" id="sq" type="search" placeholder="Search or scan barcode, then Enter" aria-label="Search products" autocomplete="off">
        <select id="sc" aria-label="Category">${cats.map(c => `<option>${esc(c)}</option>`).join('')}</select>
      </div>
      <div class="pgrid" id="pgrid"></div>
    </section>
    <section class="card cart" aria-label="Cart">
      <h2>Cart</h2>
      <div class="cart-lines" id="clines"></div>
      <div id="cfoot"></div>
    </section>
  </div>`;
  const grid = () => {
    const q = $('#sq').value.toLowerCase(), c = $('#sc').value;
    const list = db.products.filter(p => p.active && (c === 'All' || p.category === c) && (!q || (p.name + ' ' + p.code + ' ' + (p.barcode || '')).toLowerCase().includes(q)));
    $('#pgrid').innerHTML = list.length ? list.map(p => `<button class="pcard ${p.stock <= 0 ? 'out' : ''}" data-add="${p.id}" ${p.stock <= 0 ? 'aria-disabled="true"' : ''}>
      <b>${esc(p.name)}</b><span class="price">${money(p.price)}</span>
      <span class="small ${p.stock <= 0 ? 'neg' : p.stock <= p.low ? 'muted' : 'muted'}">${p.stock <= 0 ? 'Out of stock' : 'In stock: ' + nf.format(p.stock) + ' ' + esc(p.unit)}</span></button>`).join('')
      : `<div class="empty">${db.products.length ? 'No product found.' : 'No products yet. <a href="#/products">Add products</a>.'}</div>`;
    $$('[data-add]').forEach(b => b.onclick = () => addToCart(b.dataset.add));
  };
  $('#sq').oninput = grid; $('#sc').onchange = grid;
  $('#sq').onkeydown = e => {
    if (e.key !== 'Enter') return;
    const q = $('#sq').value.trim().toLowerCase(); if (!q) return;
    const exact = db.products.find(p => p.active && (p.barcode && p.barcode.toLowerCase() === q || p.code.toLowerCase() === q));
    const matches = db.products.filter(p => p.active && p.name.toLowerCase().includes(q));
    const hit = exact || (matches.length === 1 ? matches[0] : null);
    if (hit) { addToCart(hit.id); $('#sq').value = ''; grid(); }
  };
  grid(); drawCart(); $('#sq').focus();
};
function addToCart(id) {
  const p = prod(id);
  if (!p) return;
  if (p.stock <= 0) return toast(p.name + ' is out of stock. Add stock in Products.', 'bad');
  const l = cart.lines.find(x => x.id === id);
  const want = (l ? l.qty : 0) + 1;
  if (want > p.stock) return toast(`Only ${nf.format(p.stock)} ${p.unit} of ${p.name} in stock.`, 'bad');
  if (l) l.qty = want; else cart.lines.push({ id, qty: 1, price: p.price });
  drawCart();
}
function drawCart() {
  const cl = $('#clines'); if (!cl) return;
  cl.innerHTML = cart.lines.length ? cart.lines.map((l, i) => { const p = prod(l.id); return `<div class="cline">
    <div class="nm">${esc(p.name)}<small>${money(l.price)} × ${nf.format(l.qty)} = ${money(l.qty * l.price)}</small></div>
    <input aria-label="Quantity of ${esc(p.name)}" data-q="${i}" value="${l.qty}" inputmode="decimal">
    <input aria-label="Price of ${esc(p.name)}" data-pr="${i}" value="${l.price}" inputmode="decimal">
    <button class="icon-btn" data-rm="${i}" aria-label="Remove ${esc(p.name)}">&times;</button></div>`; }).join('')
    : '<div class="empty">Tap a product to add it.</div>';
  $$('[data-q]').forEach(inp => inp.onchange = () => {
    const l = cart.lines[+inp.dataset.q], p = prod(l.id), q = num(inp.value);
    if (!(q > 0)) toast('Quantity must be more than 0.', 'bad');
    else if (q > p.stock) toast(`Only ${nf.format(p.stock)} ${p.unit} in stock.`, 'bad');
    else l.qty = round(q);
    drawCart();
  });
  $$('[data-pr]').forEach(inp => inp.onchange = () => {
    const l = cart.lines[+inp.dataset.pr], p = prod(l.id), pr = num(inp.value);
    if (!(pr > 0)) toast('Price must be more than 0.', 'bad');
    else { l.price = round(pr); if (pr < p.cost) toast('Note: this price is below cost.', ''); }
    drawCart();
  });
  $$('[data-rm]').forEach(b => b.onclick = () => { cart.lines.splice(+b.dataset.rm, 1); drawCart(); });
  drawCartFoot();
}
function drawCartFoot() {
  const t = cartTotals();
  const custs = db.customers.filter(c => c.active !== false);
  $('#cfoot').innerHTML = `
    <div class="totals">
      <div><span>Subtotal</span><span>${money(t.sub)}</span></div>
      <div><label for="disc" style="margin:0">Discount (Rs)</label><input id="disc" style="width:110px;text-align:right" inputmode="decimal" value="${cart.discount || ''}" placeholder="0"></div>
      <div class="grand"><span>Total</span><span>${money(t.total)}</span></div>
    </div>
    <div class="pay-methods" role="radiogroup" aria-label="Payment">
      ${[['cash', 'Cash'], ['card', 'Card / bank'], ['udhar', 'Udhar']].map(([k, n]) => `<label><input type="radio" name="pm" value="${k}" ${cart.method === k ? 'checked' : ''}><span>${n}</span></label>`).join('')}
    </div>
    <label>Customer ${cart.method === 'udhar' ? '*' : '(optional)'}<select id="ccust"><option value="">Walk-in customer</option>${custs.map(c => `<option value="${c.id}" ${cart.customerId === c.id ? 'selected' : ''}>${esc(c.name)}${c.phone ? ' · ' + esc(c.phone) : ''}</option>`).join('')}</select></label>
    <button class="btn sm" id="newCust" type="button" style="margin:-4px 0 10px">+ New customer</button>
    ${cart.method === 'cash' ? `<div class="row"><label>Cash received<input id="tend" inputmode="decimal" value="${esc(cart.tendered)}" placeholder="${t.total}"></label><div style="flex:1 1 120px"><span class="small muted">Change to give</span><div class="change" id="chg">${money(Math.max(0, (num(cart.tendered) || t.total) - t.total))}</div></div></div>` : ''}
    ${cart.method === 'udhar' ? `<label>Paid now in cash (rest goes on khata)<input id="paidNow" inputmode="decimal" value="${esc(cart.paidNow)}" placeholder="0"></label>` : ''}
    <p class="small neg" id="cerr" role="alert"></p>
    <div class="row"><button class="btn" id="clearC" ${cart.lines.length ? '' : 'disabled'}>Clear</button><button class="btn pri" id="checkout" style="flex:2" ${cart.lines.length ? '' : 'disabled'}>Checkout ${money(t.total)}</button></div>`;
  const err = m => { $('#cerr').textContent = m; };
  $('#disc').onchange = e => {
    const d = num(e.target.value || 0);
    if (!(d >= 0)) { toast('Discount must be 0 or more.', 'bad'); cart.discount = 0; }
    else if (d >= t.sub && t.sub > 0) { toast(`Discount can't be ${money(d)}: the bill is only ${money(t.sub)}.`, 'bad'); }
    else cart.discount = round(d);
    drawCartFoot();
  };
  $$('[name=pm]').forEach(r => r.onchange = () => { cart.method = r.value; drawCartFoot(); });
  $('#ccust').onchange = e => cart.customerId = e.target.value;
  $('#newCust').onclick = () => customerForm(null, c => { cart.customerId = c.id; drawCartFoot(); });
  const tend = $('#tend');
  if (tend) tend.oninput = () => { cart.tendered = tend.value; const tv = num(tend.value); $('#chg').textContent = money(Math.max(0, (tv >= 0 ? tv : t.total) - t.total)); };
  const pn = $('#paidNow'); if (pn) pn.oninput = () => cart.paidNow = pn.value;
  $('#clearC').onclick = () => confirmBox('Clear cart?', 'Remove all items from the cart?', 'Clear', () => { resetCart(); drawCart(); });
  $('#checkout').onclick = () => {
    err('');
    if (db.settings.requireDay && !openDay()) return err('Open the day first (Day open / close).');
    if (!cart.lines.length) return err('The cart is empty.');
    if (t.total <= 0) return err('Total must be more than 0. Check the discount.');
    for (const l of cart.lines) { const p = prod(l.id); if (l.qty > p.stock) return err(`Only ${nf.format(p.stock)} ${p.unit} of ${p.name} in stock.`); }
    let tendered = 0, paid = 0;
    if (cart.method === 'cash') {
      tendered = cart.tendered === '' ? t.total : num(cart.tendered);
      if (!(tendered >= t.total)) return err(`Cash received must be at least ${money(t.total)}.`);
      paid = t.total;
    } else if (cart.method === 'card') paid = t.total;
    else {
      if (!cart.customerId) return err('Pick a customer for an udhar sale.');
      paid = cart.paidNow === '' ? 0 : num(cart.paidNow);
      if (!(paid >= 0) || paid > t.total) return err(`Paid now must be between 0 and ${money(t.total)}.`);
      tendered = paid;
    }
    const s = completeSale(t, tendered, round(paid));
    resetCart();
    rerender();
    showReceipt(s, true);
  };
}
function resetCart() { cart = { lines: [], discount: 0, customerId: '', method: 'cash', tendered: '', paidNow: '' }; }
function completeSale(t, tendered, paid) {
  const now = new Date().toISOString();
  const items = cart.lines.map(l => { const p = prod(l.id); return { pid: p.id, name: p.name, unit: p.unit, qty: l.qty, price: l.price, cost: p.cost }; });
  const cost = round(items.reduce((s, i) => s + i.qty * i.cost, 0));
  const s = {
    id: uid(), no: nextNo('inv', 'INV'), date: now, items, subtotal: t.sub, discount: t.disc, total: t.total, cost,
    method: cart.method, tendered: round(tendered), change: cart.method === 'cash' ? round(tendered - t.total) : 0,
    paid, due: round(t.total - paid), customerId: cart.customerId || '', status: 'done', jv: []
  };
  const lines = [{ acc: '4000', cr: t.total }];
  if (s.method === 'card') lines.push({ acc: '1100', dr: paid });
  else lines.push({ acc: '1000', dr: paid });
  if (s.due > 0) lines.push({ acc: '1200', dr: s.due });
  s.jv.push(post(`Sale ${s.no} (${s.method})`, lines, s.no, now));
  s.jv.push(post(`Cost of goods sold ${s.no}`, [{ acc: '5000', dr: cost }, { acc: '1300', cr: cost }], s.no, now));
  s.jv = s.jv.filter(Boolean);
  for (const i of items) { const p = prod(i.pid); p.stock = round(p.stock - i.qty); db.moves.push({ id: uid(), date: now, pid: p.id, qty: -i.qty, type: 'sale', note: 'Sold', ref: s.no, after: p.stock }); }
  db.sales.push(s); save();
  toast(`Sale ${s.no} saved`, 'ok');
  return s;
}

/* ---------- receipt ---------- */
function receiptHTML(s) {
  const st = db.settings, c = s.customerId ? cust(s.customerId) : null;
  const mlabel = { cash: 'Cash', card: 'Card / bank', udhar: 'Udhar' }[s.method];
  return `<div class="receipt">
    <h3>${esc(st.shopName)}</h3>
    ${st.address ? `<div class="c">${esc(st.address)}</div>` : ''}${st.phone ? `<div class="c">Ph: ${esc(st.phone)}</div>` : ''}
    <hr><div>Invoice: ${esc(s.no)}${s.status === 'cancelled' ? ' (CANCELLED)' : ''}</div><div>Date: ${fmtDT(s.date)}</div>
    <div>Customer: ${esc(c ? c.name : 'Walk-in')}</div><hr>
    <table style="width:100%">${s.items.map(i => `<tr><td colspan="2">${esc(i.name)}</td></tr><tr><td>${nf.format(i.qty)} ${esc(i.unit)} × ${nf.format(i.price)}</td><td class="r">${nf.format(round(i.qty * i.price))}</td></tr>`).join('')}</table>
    <hr><table style="width:100%">
      <tr><td>Subtotal</td><td class="r">${nf.format(s.subtotal)}</td></tr>
      ${s.discount ? `<tr><td>Discount</td><td class="r">-${nf.format(s.discount)}</td></tr>` : ''}
      <tr class="big"><td>TOTAL</td><td class="r">Rs ${nf.format(s.total)}</td></tr>
      <tr><td>Payment</td><td class="r">${mlabel}</td></tr>
      ${s.method === 'cash' ? `<tr><td>Cash received</td><td class="r">${nf.format(s.tendered)}</td></tr><tr><td>Change</td><td class="r">${nf.format(s.change)}</td></tr>` : ''}
      ${s.method === 'udhar' ? `<tr><td>Paid now</td><td class="r">${nf.format(s.paid)}</td></tr><tr><td>On khata</td><td class="r">${nf.format(s.due)}</td></tr>${c ? `<tr><td>Total khata now</td><td class="r">${nf.format(custBalance(c.id))}</td></tr>` : ''}` : ''}
    </table><hr>
    <div class="c">Items: ${s.items.length} · Qty: ${nf.format(s.items.reduce((a, i) => a + i.qty, 0))}</div>
    ${st.footer ? `<div class="c" style="margin-top:6px">${esc(st.footer)}</div>` : ''}
  </div>`;
}
function printReceipt(s) {
  $('#printArea').innerHTML = receiptHTML(s);
  setTimeout(() => window.print(), 50);
}
function showReceipt(s, fresh) {
  openModal((fresh ? 'Sale complete: ' : 'Receipt ') + s.no, `
    ${fresh && s.method === 'cash' && s.change > 0 ? `<div class="note" style="font-size:18px;text-align:center">Give change: <b>${money(s.change)}</b></div>` : ''}
    <div style="border:1px solid var(--line);border-radius:8px;padding:12px;background:#fff">${receiptHTML(s)}</div>
    <div class="actions"><button class="btn" data-close>${fresh ? 'New sale' : 'Close'}</button><button class="btn pri" id="prt">Print receipt</button></div>`,
    { onClose: fresh ? () => { const q = $('#sq'); if (q) q.focus(); } : null });
  $('#prt').onclick = () => printReceipt(s);
}

/* ---------- sales ---------- */
routes.sales = v => {
  v.innerHTML = `<div class="toolbar"><input class="grow" id="sq2" type="search" placeholder="Search invoice or customer" aria-label="Search sales">
    <label style="margin:0">From<input type="date" id="sf" value="${todayStr()}"></label><label style="margin:0">To<input type="date" id="st" value="${todayStr()}"></label>
    <button class="btn" id="sAll">All dates</button><button class="btn" id="sCsv">Download CSV</button></div>
    <div class="card" style="padding:0"><div class="tbl" id="stbl"></div></div>`;
  let list = [];
  const draw = () => {
    const q = $('#sq2').value.toLowerCase(), f = $('#sf').value, to = $('#st').value;
    list = db.sales.filter(s => { const d = localDate(s.date); return (!f || d >= f) && (!to || d <= to); })
      .filter(s => !q || (s.no + ' ' + (cust(s.customerId)?.name || 'walk-in')).toLowerCase().includes(q)).reverse();
    const sum = list.filter(s => s.status !== 'cancelled').reduce((a, s) => a + s.total, 0);
    $('#stbl').innerHTML = list.length ? `<table><thead><tr><th>Invoice</th><th>Date</th><th>Customer</th><th>Payment</th><th class="n">Items</th><th class="n">Total</th><th></th></tr></thead><tbody>
      ${list.map(s => `<tr><td><b>${esc(s.no)}</b> ${s.status === 'cancelled' ? '<span class="tag bad">Cancelled</span>' : ''}</td><td>${fmtDT(s.date)}</td><td>${esc(cust(s.customerId)?.name || 'Walk-in')}</td><td>${esc(s.method)}${s.due ? ` <span class="tag warn">due ${money(s.due)}</span>` : ''}</td><td class="n">${s.items.length}</td><td class="n">${money(s.total)}</td>
      <td class="n" style="white-space:nowrap"><button class="btn sm" data-v="${s.id}">View</button> ${s.status !== 'cancelled' ? `<button class="btn sm bad" data-x="${s.id}">Cancel</button>` : ''}</td></tr>`).join('')}
      </tbody><tfoot><tr><th colspan="5">Total (not counting cancelled)</th><th class="n">${money(sum)}</th><th></th></tr></tfoot></table>` : '<div class="empty">No sales in this period.</div>';
    $$('[data-v]').forEach(b => b.onclick = () => showSale(b.dataset.v));
    $$('[data-x]').forEach(b => b.onclick = () => cancelSale(b.dataset.x));
  };
  $('#sq2').oninput = draw; $('#sf').onchange = draw; $('#st').onchange = draw;
  $('#sAll').onclick = () => { $('#sf').value = ''; $('#st').value = ''; draw(); };
  $('#sCsv').onclick = () => downloadCSV('sales.csv', [['Invoice', 'Date', 'Customer', 'Payment', 'Status', 'Subtotal', 'Discount', 'Total', 'Paid', 'Due', 'Cost', 'Profit']]
    .concat(list.map(s => [s.no, fmtDT(s.date), cust(s.customerId)?.name || 'Walk-in', s.method, s.status, s.subtotal, s.discount, s.total, s.paid, s.due, s.cost, round(s.total - s.cost)])));
  draw();
};
function showSale(id) { const s = db.sales.find(x => x.id === id); if (s) showReceipt(s, false); }
function cancelSale(id) {
  const s = db.sales.find(x => x.id === id);
  if (!s || s.status === 'cancelled') return;
  if (s.method === 'cash' && s.paid > cashInHand()) return toast(`Not enough cash in hand (${money(cashInHand())}) to refund ${money(s.paid)}.`, 'bad');
  if (s.customerId && s.due > 0 && custBalance(s.customerId) < s.due) return toast('This customer already paid part of this khata. Record a refund to them first.', 'bad');
  confirmBox('Cancel sale ' + s.no + '?', `Stock goes back and a reversal entry is posted in the books (the original entry is kept for the record). ${s.paid ? `Refund ${money(s.paid)} to the customer.` : ''}`, 'Cancel sale', () => {
    for (const no of s.jv) reverse(no, 'sale ' + s.no + ' cancelled');
    const now = new Date().toISOString();
    for (const i of s.items) { const p = prod(i.pid); if (!p) continue; p.stock = round(p.stock + i.qty); db.moves.push({ id: uid(), date: now, pid: p.id, qty: i.qty, type: 'return', note: 'Sale cancelled', ref: s.no, after: p.stock }); }
    s.status = 'cancelled'; s.cancelledAt = now; save(); toast(s.no + ' cancelled', 'ok'); rerender();
  });
}

/* ---------- customers ---------- */
routes.customers = v => {
  v.innerHTML = `<div class="toolbar"><input class="grow" id="cq" type="search" placeholder="Search name or phone" aria-label="Search customers"><button class="btn pri" id="addC">+ Add customer</button></div>
  <div class="card" style="padding:0"><div class="tbl" id="ctbl"></div></div>`;
  const draw = () => {
    const q = $('#cq').value.toLowerCase();
    const list = db.customers.filter(c => !q || (c.name + ' ' + c.phone).toLowerCase().includes(q));
    $('#ctbl').innerHTML = list.length ? `<table><thead><tr><th>Name</th><th>Phone</th><th>Area / address</th><th class="n">Khata balance</th><th></th></tr></thead><tbody>
      ${list.map(c => { const b = custBalance(c.id); return `<tr><td><b>${esc(c.name)}</b></td><td>${esc(c.phone)}</td><td>${esc(c.address)}</td><td class="n ${b > 0 ? 'neg' : ''}">${money(b)}</td>
      <td class="n" style="white-space:nowrap"><button class="btn sm" data-led="${c.id}">Khata</button> <button class="btn sm" data-pay="${c.id}" ${b > 0 ? '' : 'disabled'}>Receive payment</button> <button class="btn sm" data-ed="${c.id}">Edit</button></td></tr>`; }).join('')}
      </tbody></table>` : `<div class="empty">${db.customers.length ? 'No match.' : 'No customers yet. Walk-in sales need none; add one for udhar.'}</div>`;
    $$('[data-ed]').forEach(b => b.onclick = () => customerForm(cust(b.dataset.ed), () => rerender()));
    $$('[data-pay]').forEach(b => b.onclick = () => paymentForm(cust(b.dataset.pay)));
    $$('[data-led]').forEach(b => b.onclick = () => ledger(cust(b.dataset.led)));
  };
  $('#cq').oninput = draw; $('#addC').onclick = () => customerForm(null, () => rerender()); draw();
};
function customerForm(c, done) {
  openModal(c ? 'Edit customer' : 'New customer', `<form id="cuf" novalidate>
    <label>Name *<input name="name" maxlength="60" value="${esc(c?.name)}"></label>
    <label>Phone<input name="phone" inputmode="tel" maxlength="20" value="${esc(c?.phone)}"></label>
    <label>Area / address<input name="address" maxlength="120" value="${esc(c?.address)}"></label>
    <p class="small neg" id="cuerr" role="alert"></p>
    <div class="actions"><button type="button" class="btn" data-close>Cancel</button><button class="btn pri">Save</button></div></form>`);
  $('#cuf').onsubmit = e => {
    e.preventDefault(); const d = formData(e.target);
    if (!d.name) return $('#cuerr').textContent = 'Enter a name.';
    if (d.phone && !/^[+\d][\d\s-]{6,19}$/.test(d.phone)) return $('#cuerr').textContent = 'Phone looks wrong. Use digits, e.g. 0300 1234567.';
    let rec = c;
    if (c) Object.assign(c, d); else { rec = { id: uid(), code: nextNo('cus', 'CUS'), ...d, active: true }; db.customers.push(rec); }
    save(); closeModal(); toast('Customer saved', 'ok'); done && done(rec);
  };
}
function paymentForm(c) {
  const b = custBalance(c.id);
  openModal('Receive payment: ' + c.name, `<p>Khata balance: <b>${money(b)}</b></p><form id="payf" novalidate>
    <div class="row"><label>Amount *<input name="amount" inputmode="decimal" value="${b}"></label><label>Received in<select name="method"><option value="cash">Cash</option><option value="card">Bank / card</option></select></label></div>
    <label>Note<input name="note" maxlength="80"></label><p class="small neg" id="payerr" role="alert"></p>
    <div class="actions"><button type="button" class="btn" data-close>Cancel</button><button class="btn pri">Save payment</button></div></form>`);
  $('#payf').onsubmit = e => {
    e.preventDefault(); const d = formData(e.target), a = num(d.amount);
    if (!(a > 0)) return $('#payerr').textContent = 'Enter an amount more than 0.';
    if (a > b) return $('#payerr').textContent = `Amount is more than the khata balance (${money(b)}).`;
    const p = { id: uid(), no: nextNo('pay', 'RCV'), date: new Date().toISOString(), customerId: c.id, amount: round(a), method: d.method, note: d.note };
    p.jv = post(`Payment received ${p.no} from ${c.name}`, [{ acc: d.method === 'cash' ? '1000' : '1100', dr: a }, { acc: '1200', cr: a }], p.no);
    db.payments.push(p); save(); closeModal(); toast('Payment saved', 'ok'); rerender();
  };
}
function ledger(c) {
  const rows = [];
  for (const s of db.sales) if (s.customerId === c.id) rows.push({ date: s.date, text: `Sale ${s.no}${s.status === 'cancelled' ? ' (cancelled)' : ''}`, dr: s.status === 'cancelled' ? 0 : s.due, cr: 0, total: s.total });
  for (const p of db.payments) if (p.customerId === c.id) rows.push({ date: p.date, text: `Payment ${p.no}${p.note ? ': ' + p.note : ''}`, dr: 0, cr: p.amount });
  rows.sort((a, b) => a.date < b.date ? -1 : 1);
  let run = 0;
  openModal('Khata: ' + c.name, rows.length ? `<div class="tbl"><table><thead><tr><th>Date</th><th>Detail</th><th class="n">Added to khata</th><th class="n">Paid</th><th class="n">Balance</th></tr></thead><tbody>
    ${rows.map(r => { run += r.dr - r.cr; return `<tr><td>${fmtDate(r.date)}</td><td>${esc(r.text)}</td><td class="n">${r.dr ? money(r.dr) : ''}</td><td class="n">${r.cr ? money(r.cr) : ''}</td><td class="n">${money(run)}</td></tr>`; }).join('')}
    </tbody></table></div>` : '<div class="empty">Nothing on this khata yet.</div>', { wide: true });
}

/* ---------- expenses ---------- */
routes.expenses = v => {
  const list = db.expenses.slice().reverse();
  v.innerHTML = `<div class="toolbar"><span class="grow muted">Cash in hand: <b>${money(cashInHand())}</b></span><button class="btn pri" id="addE">+ Add expense</button></div>
  <div class="card" style="padding:0">${list.length ? `<div class="tbl"><table><thead><tr><th>No.</th><th>Date</th><th>Type</th><th>Detail</th><th>Paid from</th><th class="n">Amount</th><th></th></tr></thead><tbody>
  ${list.map(e => `<tr><td>${esc(e.no)}</td><td>${fmtDate(e.date)}</td><td>${esc(ACCOUNTS[e.acc])}</td><td>${esc(e.note)}</td><td>${e.method === 'cash' ? 'Cash' : 'Bank'}</td><td class="n">${money(e.amount)}</td>
  <td class="n">${e.cancelled ? '<span class="tag bad">Cancelled</span>' : `<button class="btn sm bad" data-xe="${e.id}">Cancel</button>`}</td></tr>`).join('')}</tbody></table></div>` : '<div class="empty">No expenses yet.</div>'}</div>`;
  $('#addE').onclick = expenseForm;
  $$('[data-xe]').forEach(b => b.onclick = () => {
    const e = db.expenses.find(x => x.id === b.dataset.xe);
    confirmBox('Cancel expense ' + e.no + '?', 'A reversal entry is posted; the original stays in the journal.', 'Cancel expense', () => {
      reverse(e.jv, 'expense ' + e.no + ' cancelled'); e.cancelled = true; save(); toast('Expense cancelled', 'ok'); rerender();
    });
  });
};
function expenseForm() {
  openModal('Add expense', `<form id="ef" novalidate>
    <div class="row"><label>Type *<select name="acc">${EXPENSE_ACCOUNTS.map(a => `<option value="${a}">${esc(ACCOUNTS[a])}</option>`).join('')}</select></label>
    <label>Amount *<input name="amount" inputmode="decimal"></label></div>
    <div class="row"><label>Paid from<select name="method"><option value="cash">Cash drawer</option><option value="bank">Bank</option></select></label><label>Date<input type="date" name="date" value="${todayStr()}" max="${todayStr()}"></label></div>
    <label>Detail<input name="note" maxlength="100" placeholder="e.g. December electricity bill"></label>
    <p class="small neg" id="eerr" role="alert"></p>
    <div class="actions"><button type="button" class="btn" data-close>Cancel</button><button class="btn pri">Save expense</button></div></form>`);
  $('#ef').onsubmit = ev => {
    ev.preventDefault(); const d = formData(ev.target), a = num(d.amount), err = m => $('#eerr').textContent = m;
    if (!(a > 0)) return err('Enter an amount more than 0.');
    if (!d.date || d.date > todayStr()) return err('Pick a date that is today or earlier.');
    if (d.method === 'cash' && a > cashInHand()) return err(`Only ${money(cashInHand())} cash in hand. Pay from bank, or add cash first (Cash book → Owner puts in cash).`);
    if (d.method === 'bank' && a > balance('1100')) return err(`Bank balance is only ${money(balance('1100'))}.`);
    const date = d.date === todayStr() ? new Date().toISOString() : new Date(d.date + 'T12:00:00').toISOString();
    const e = { id: uid(), no: nextNo('exp', 'EXP'), date, acc: d.acc, amount: round(a), method: d.method, note: d.note };
    e.jv = post(`Expense ${e.no}: ${ACCOUNTS[d.acc]}${d.note ? ' - ' + d.note : ''}`, [{ acc: d.acc, dr: a }, { acc: d.method === 'cash' ? '1000' : '1100', cr: a }], e.no, date);
    db.expenses.push(e); save(); closeModal(); toast('Expense saved', 'ok'); rerender();
  };
}

/* ---------- day open / close ---------- */
routes.day = v => {
  const d = openDay(), books = cashInHand();
  const last = db.days.filter(x => x.closedAt).slice(-10).reverse();
  let body;
  if (!d) {
    body = `<div class="card"><h2>Open the day</h2>
      <p>Count the cash in the drawer. Cash in hand in the books is <b>${money(books)}</b>. If your count is different, the difference is posted so the books and drawer match from the start.</p>
      <form id="dof" class="row" novalidate><label>Cash counted in drawer *<input name="amt" inputmode="decimal" value="${books > 0 ? books : ''}"></label>
      <label>If the count is more than the books<select name="src"><option value="3000">Owner put in cash (capital)</option><option value="4100">Extra found (other income)</option></select></label>
      <button class="btn pri" style="flex:0">Open day</button></form><p class="small neg" id="doerr" role="alert"></p></div>`;
  } else {
    const since = d.openedAt;
    const cashSales = db.sales.filter(s => s.date >= since && s.status !== 'cancelled' && s.method !== 'card').reduce((a, s) => a + s.paid, 0);
    const exp = db.expenses.filter(e => e.date >= since && !e.cancelled && e.method === 'cash').reduce((a, e) => a + e.amount, 0);
    const rcv = db.payments.filter(p => p.date >= since && p.method === 'cash').reduce((a, p) => a + p.amount, 0);
    body = `<div class="card"><h2>Day open since ${fmtDT(d.openedAt)}</h2>
      <div class="tbl"><table><tbody>
        <tr><td>Opening cash counted</td><td class="n">${money(d.opening)}</td></tr>
        <tr><td>+ Cash sales</td><td class="n">${money(cashSales)}</td></tr>
        <tr><td>+ Khata payments received in cash</td><td class="n">${money(rcv)}</td></tr>
        <tr><td>− Cash expenses</td><td class="n">${money(exp)}</td></tr>
        <tr><th>Expected in drawer (= cash in hand in the books)</th><th class="n">${money(books)}</th></tr>
      </tbody></table></div>
      <h3 style="margin-top:16px">Close the day</h3>
      <form id="dcf" class="row" novalidate><label>Cash counted now *<input name="amt" inputmode="decimal"></label><label>Note<input name="note" maxlength="80"></label><button class="btn pri" style="flex:0">Close day</button></form>
      <p class="small neg" id="dcerr" role="alert"></p>
      <p class="small muted">A shortfall is posted as "Cash short"; extra cash as "Other income". Either way the books end equal to the drawer.</p></div>`;
  }
  v.innerHTML = body + `<div class="card"><h2>Past days</h2>${last.length ? `<div class="tbl"><table><thead><tr><th>Opened</th><th>Closed</th><th class="n">Opening</th><th class="n">Expected</th><th class="n">Counted</th><th class="n">Difference</th></tr></thead><tbody>
    ${last.map(x => `<tr><td>${fmtDT(x.openedAt)}</td><td>${fmtDT(x.closedAt)}</td><td class="n">${money(x.opening)}</td><td class="n">${money(x.expected)}</td><td class="n">${money(x.counted)}</td><td class="n ${x.variance < 0 ? 'neg' : ''}">${money(x.variance)}</td></tr>`).join('')}</tbody></table></div>` : '<div class="empty">No closed days yet.</div>'}</div>`;
  const dof = $('#dof');
  if (dof) dof.onsubmit = e => {
    e.preventDefault(); const f = formData(e.target), a = num(f.amt);
    if (!(a >= 0)) return $('#doerr').textContent = 'Enter the cash counted (0 or more).';
    const diff = round(a - books);
    if (diff > 0) post('Day open: drawer count above books', [{ acc: '1000', dr: diff }, { acc: f.src, cr: diff }], 'DAY');
    if (diff < 0) post('Day open: drawer count below books', [{ acc: '5900', dr: -diff }, { acc: '1000', cr: -diff }], 'DAY');
    db.days.push({ id: uid(), openedAt: new Date().toISOString(), opening: round(a), booksAtOpen: books });
    save(); toast('Day opened', 'ok'); rerender();
  };
  const dcf = $('#dcf');
  if (dcf) dcf.onsubmit = e => {
    e.preventDefault(); const f = formData(e.target), a = num(f.amt);
    if (!(a >= 0)) return $('#dcerr').textContent = 'Enter the cash counted (0 or more).';
    const variance = round(a - books);
    const go = () => {
      if (variance < 0) post('Day close: cash short', [{ acc: '5900', dr: -variance }, { acc: '1000', cr: -variance }], 'DAY');
      if (variance > 0) post('Day close: cash extra', [{ acc: '1000', dr: variance }, { acc: '4100', cr: variance }], 'DAY');
      Object.assign(d, { closedAt: new Date().toISOString(), expected: books, counted: round(a), variance, note: f.note });
      save(); toast('Day closed', 'ok'); rerender();
    };
    if (variance) confirmBox('Close with a difference?', `Counted ${money(a)} but expected ${money(books)}: ${variance < 0 ? 'short' : 'extra'} by ${money(Math.abs(variance))}. Close the day anyway?`, 'Close day', go, false);
    else go();
  };
};

/* ---------- journal / cash book ---------- */
routes.journal = v => {
  const accs = Object.keys(ACCOUNTS).filter(a => db.journal.some(j => j.lines.some(l => l.acc === a)));
  const list = db.journal.slice().reverse().slice(0, 200);
  v.innerHTML = `<div class="toolbar"><span class="grow"></span><button class="btn" id="capIn">Owner puts in cash / bank</button><button class="btn" id="capOut">Owner takes out</button><button class="btn" id="toBank">Move cash ↔ bank</button></div>
  <div class="grid two">
    <div class="card"><h2>Balances</h2>${accs.length ? `<div class="tbl"><table><thead><tr><th>Account</th><th class="n">Balance</th></tr></thead><tbody>
      ${accs.map(a => `<tr><td><span class="muted">${a}</span> ${esc(ACCOUNTS[a])}</td><td class="n ${balance(a) < 0 ? 'neg' : ''}">${money(balance(a))}</td></tr>`).join('')}</tbody></table></div>
      <p class="small muted">Every action posts a balanced double entry. Cancelling posts a reversal; nothing is deleted, so voucher numbers have no gaps.</p>` : '<div class="empty">No entries yet.</div>'}</div>
    <div class="card"><h2>Journal (latest ${list.length})</h2>${list.length ? list.map(j => `<div class="jv"><div class="jv-head"><b>${esc(j.no)}</b><span>${esc(j.narration)}</span><span class="muted">${fmtDT(j.date)}</span></div>
      <table><tbody>${j.lines.map(l => `<tr><td>${l.acc} ${esc(ACCOUNTS[l.acc])}</td><td class="n">${l.dr ? 'Dr ' + nf.format(l.dr) : ''}</td><td class="n">${l.cr ? 'Cr ' + nf.format(l.cr) : ''}</td></tr>`).join('')}</tbody></table></div>`).join('') : '<div class="empty">No entries yet.</div>'}</div>
  </div>`;
  $('#capIn').onclick = () => cashEntry('in'); $('#capOut').onclick = () => cashEntry('out'); $('#toBank').onclick = () => cashEntry('move');
};
function cashEntry(kind) {
  const t = { in: "Owner puts in money (capital)", out: 'Owner takes out money (drawings)', move: 'Move money between cash and bank' }[kind];
  openModal(t, `<form id="cef" novalidate>
    <div class="row"><label>Amount *<input name="amount" inputmode="decimal"></label>
    <label>${kind === 'move' ? 'Direction' : 'Cash or bank'}<select name="w">${kind === 'move' ? '<option value="c2b">Cash → bank (deposit)</option><option value="b2c">Bank → cash (withdraw)</option>' : '<option value="1000">Cash</option><option value="1100">Bank</option>'}</select></label></div>
    <label>Note<input name="note" maxlength="80"></label><p class="small neg" id="ceerr" role="alert"></p>
    <div class="actions"><button type="button" class="btn" data-close>Cancel</button><button class="btn pri">Save</button></div></form>`);
  $('#cef').onsubmit = e => {
    e.preventDefault(); const d = formData(e.target), a = num(d.amount), err = m => $('#ceerr').textContent = m;
    if (!(a > 0)) return err('Enter an amount more than 0.');
    const note = d.note ? ': ' + d.note : '';
    if (kind === 'in') post('Owner capital in' + note, [{ acc: d.w, dr: a }, { acc: '3000', cr: a }], 'CAP');
    if (kind === 'out') { if (a > balance(d.w)) return err(`Only ${money(balance(d.w))} available.`); post('Owner drawings' + note, [{ acc: '3100', dr: a }, { acc: d.w, cr: a }], 'CAP'); }
    if (kind === 'move') {
      const from = d.w === 'c2b' ? '1000' : '1100', to = d.w === 'c2b' ? '1100' : '1000';
      if (a > balance(from)) return err(`Only ${money(balance(from))} available.`);
      post((d.w === 'c2b' ? 'Cash deposited in bank' : 'Cash withdrawn from bank') + note, [{ acc: to, dr: a }, { acc: from, cr: a }], 'BANK');
    }
    save(); closeModal(); toast('Saved', 'ok'); rerender();
  };
}

/* ---------- reports ---------- */
routes.reports = v => {
  const first = todayStr().slice(0, 8) + '01';
  v.innerHTML = `<div class="toolbar"><label style="margin:0">From<input type="date" id="rf" value="${first}"></label><label style="margin:0">To<input type="date" id="rt" value="${todayStr()}"></label>
    <button class="btn" data-pr="today">Today</button><button class="btn" data-pr="month">This month</button><button class="btn" id="rCsv">Download stock CSV</button></div><div id="rout"></div>`;
  const draw = () => {
    const f = $('#rf').value, t = $('#rt').value;
    const inR = d => { d = localDate(d); return (!f || d >= f) && (!t || d <= t); };
    const sales = db.sales.filter(s => s.status !== 'cancelled' && inR(s.date));
    const gross = sales.reduce((a, s) => a + s.subtotal, 0), disc = sales.reduce((a, s) => a + s.discount, 0), net = gross - disc;
    const cogs = sales.reduce((a, s) => a + s.cost, 0);
    const exps = db.expenses.filter(e => !e.cancelled && inR(e.date));
    const expT = exps.reduce((a, e) => a + e.amount, 0);
    const short = db.days.filter(d => d.closedAt && inR(d.closedAt)).reduce((a, d) => a + d.variance, 0);
    const byM = {}; for (const s of sales) byM[s.method] = (byM[s.method] || 0) + s.total;
    const byP = {}; for (const s of sales) for (const i of s.items) { const k = i.name; byP[k] = byP[k] || { qty: 0, amt: 0, profit: 0 }; byP[k].qty += i.qty; byP[k].amt += i.qty * i.price; byP[k].profit += i.qty * (i.price - i.cost); }
    const top = Object.entries(byP).sort((a, b) => b[1].amt - a[1].amt).slice(0, 15);
    const byE = {}; for (const e of exps) byE[e.acc] = (byE[e.acc] || 0) + e.amount;
    $('#rout').innerHTML = `<div class="grid kpis">
      <div class="kpi"><span>Sales (${sales.length} bills)</span><b>${money(net)}</b></div>
      <div class="kpi"><span>Discounts given</span><b>${money(disc)}</b></div>
      <div class="kpi"><span>Gross profit</span><b>${money(net - cogs)}</b></div>
      <div class="kpi"><span>Expenses</span><b>${money(expT)}</b></div>
      <div class="kpi"><span>Cash short / extra at close</span><b class="${short < 0 ? 'neg' : ''}">${money(short)}</b></div>
      <div class="kpi"><span>Net profit</span><b class="${net - cogs - expT + short < 0 ? 'neg' : ''}">${money(net - cogs - expT + short)}</b></div></div>
    <div class="grid two">
      <div class="card"><h2>Top products</h2>${top.length ? `<div class="tbl"><table><thead><tr><th>Product</th><th class="n">Qty</th><th class="n">Sales</th><th class="n">Profit</th></tr></thead><tbody>${top.map(([n, x]) => `<tr><td>${esc(n)}</td><td class="n">${nf.format(x.qty)}</td><td class="n">${money(x.amt)}</td><td class="n">${money(x.profit)}</td></tr>`).join('')}</tbody></table></div>` : '<div class="empty">No sales in this period.</div>'}</div>
      <div class="card"><h2>By payment</h2>${Object.keys(byM).length ? `<table><tbody>${Object.entries(byM).map(([k, x]) => `<tr><td>${{ cash: 'Cash', card: 'Card / bank', udhar: 'Udhar' }[k]}</td><td class="n">${money(x)}</td></tr>`).join('')}</tbody></table>` : '<div class="empty">—</div>'}
        <h2 style="margin-top:18px">Expenses by type</h2>${Object.keys(byE).length ? `<table><tbody>${Object.entries(byE).map(([k, x]) => `<tr><td>${esc(ACCOUNTS[k])}</td><td class="n">${money(x)}</td></tr>`).join('')}</tbody></table>` : '<div class="empty">—</div>'}</div>
    </div>`;
  };
  $('#rf').onchange = draw; $('#rt').onchange = draw;
  $$('[data-pr]').forEach(b => b.onclick = () => { $('#rf').value = b.dataset.pr === 'today' ? todayStr() : first; $('#rt').value = todayStr(); draw(); });
  $('#rCsv').onclick = () => downloadCSV('stock.csv', [['Code', 'Product', 'Category', 'Unit', 'Cost', 'Price', 'Stock', 'Stock value', 'Active']]
    .concat(db.products.map(p => [p.code, p.name, p.category, p.unit, p.cost, p.price, p.stock, round(p.stock * p.cost), p.active ? 'yes' : 'no'])));
  draw();
};
function downloadCSV(name, rows) {
  const csv = '﻿' + rows.map(r => r.map(c => { c = String(c ?? ''); if (/^[=+\-@]/.test(c) && isNaN(Number(c))) c = "'" + c; return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(',')).join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

/* ---------- settings ---------- */
routes.settings = v => {
  const s = db.settings;
  v.innerHTML = `<div class="grid two">
  <div class="card"><h2>Shop details (shown on receipts)</h2><form id="sf2" novalidate>
    <label>Shop name *<input name="shopName" maxlength="60" value="${esc(s.shopName)}"></label>
    <label>Address<input name="address" maxlength="120" value="${esc(s.address)}"></label>
    <label>Phone<input name="phone" maxlength="30" value="${esc(s.phone)}"></label>
    <label>Receipt footer<input name="footer" maxlength="120" value="${esc(s.footer)}"></label>
    <label>Default low-stock alert<input name="lowDefault" inputmode="decimal" value="${s.lowDefault}"></label>
    <label style="display:flex;gap:8px;align-items:center;color:var(--ink)"><input type="checkbox" name="requireDay" ${s.requireDay ? 'checked' : ''}> Require the day to be open before selling</label>
    <p class="small neg" id="serr" role="alert"></p>
    <div class="actions"><button class="btn pri">Save settings</button></div></form></div>
  <div class="card"><h2>Backup &amp; restore</h2>
    <p class="small">Everything is saved in this browser on this device. Clearing browser data deletes it. Download a backup every day and keep it somewhere safe.</p>
    <div class="row"><button class="btn pri" id="bk">Download backup</button><label class="btn" style="margin:0">Restore from backup<input type="file" id="rs" accept=".json,application/json" hidden></label></div>
    <p class="small muted">Last backup: ${s.lastBackup ? fmtDT(s.lastBackup) : 'never'}</p>
    <h3 style="margin-top:18px">Try it out</h3>
    <p class="small">Load sample products and a customer into an empty shop to explore.</p>
    <button class="btn" id="demo" ${db.products.length || db.sales.length ? 'disabled' : ''}>Load demo data</button>
    <h3 style="margin-top:18px">Start over</h3>
    <p class="small">Deletes all products, sales and books on this device.</p>
    <button class="btn bad" id="reset">Erase all data…</button></div></div>`;
  $('#sf2').onsubmit = e => {
    e.preventDefault(); const d = formData(e.target);
    if (!d.shopName) return $('#serr').textContent = 'Enter a shop name.';
    const low = num(d.lowDefault); if (!(low >= 0)) return $('#serr').textContent = 'Low-stock alert must be 0 or more.';
    Object.assign(s, d, { lowDefault: low }); save(); toast('Settings saved', 'ok'); rerender();
  };
  $('#bk').onclick = () => {
    s.lastBackup = new Date().toISOString(); save();
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(db, null, 1)], { type: 'application/json' }));
    a.download = `dukaandesk-backup-${todayStr()}.json`; document.body.appendChild(a); a.click(); a.remove();
    rerender();
  };
  $('#rs').onchange = e => {
    const file = e.target.files[0]; if (!file) return;
    const r = new FileReader();
    r.onload = () => {
      let data; try { data = JSON.parse(r.result); } catch (x) { return toast('That file is not a valid backup.', 'bad'); }
      if (!data || !Array.isArray(data.products) || !Array.isArray(data.journal) || !data.settings) return toast('That file is not a DukaanDesk backup.', 'bad');
      confirmBox('Restore backup?', `This replaces everything on this device with the backup of "${esc(data.settings.shopName)}" (${data.products.length} products, ${(data.sales || []).length} sales).`, 'Restore', () => {
        localStorage.setItem(DB_KEY, JSON.stringify(data)); load(); toast('Backup restored', 'ok'); location.hash = '#/dashboard'; rerender();
      });
    };
    r.readAsText(file);
  };
  $('#demo').onclick = loadDemo;
  $('#reset').onclick = () => {
    openModal('Erase all data?', `<p>This deletes every product, sale, customer and journal entry on this device. It cannot be undone. Download a backup first.</p>
      <label>Type <b>ERASE</b> to confirm<input id="rsc" autocomplete="off"></label><div class="actions"><button class="btn" data-close>Cancel</button><button class="btn bad" id="rsgo">Erase everything</button></div>`);
    $('#rsgo').onclick = () => { if ($('#rsc').value !== 'ERASE') return toast('Type ERASE to confirm.', 'bad'); localStorage.removeItem(DB_KEY); load(); resetCart(); closeModal(); toast('All data erased', 'ok'); location.hash = '#/dashboard'; rerender(); };
  };
};
function loadDemo() {
  if (db.products.length || db.sales.length) return;
  db.categories = ['General', 'Grocery', 'Drinks', 'Household'];
  const items = [['Basmati rice 5kg', 'Grocery', 'pack', 1650, 1850, 20], ['Cooking oil 1L', 'Grocery', 'pcs', 520, 580, 30], ['Sugar 1kg', 'Grocery', 'kg', 145, 160, 50], ['Tea 950g', 'Grocery', 'pack', 1480, 1650, 12],
    ['Mineral water 1.5L', 'Drinks', 'pcs', 70, 100, 48], ['Cola 1.5L', 'Drinks', 'pcs', 170, 210, 24], ['Juice 1L', 'Drinks', 'pcs', 260, 320, 3],
    ['Dish soap 500ml', 'Household', 'pcs', 210, 260, 15], ['Washing powder 1kg', 'Household', 'pack', 380, 450, 10], ['Tissue box', 'Household', 'box', 120, 160, 0]];
  for (const [name, category, unit, cost, price, stock] of items) {
    const p = { id: uid(), code: nextNo('prd', 'PRD'), name, category, unit, cost, price, low: 5, barcode: '', stock: 0, active: true, created: new Date().toISOString() };
    db.products.push(p); if (stock) moveStock(p, stock, 'Opening stock', '', 'opening');
  }
  db.customers.push({ id: uid(), code: nextNo('cus', 'CUS'), name: 'Ahmed Traders', phone: '0300 0000000', address: 'Main Bazaar', active: true });
  db.settings.shopName = db.settings.shopName === 'My Shop' ? 'Demo Store' : db.settings.shopName;
  save(); toast('Demo data loaded. Open the day, then try a sale.', 'ok'); location.hash = '#/dashboard'; rerender();
}

/* ---------- start ---------- */
load();
route();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
window.addEventListener('beforeunload', e => { if (cart.lines.length) { e.preventDefault(); e.returnValue = ''; } });
