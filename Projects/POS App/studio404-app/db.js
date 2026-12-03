/* Studio 404 POS: data store + double-entry engine.
   All data lives in this browser (localStorage key "s404.db"). Every money action posts one balanced voucher.
   Cancel / return posts a reversal; vouchers are never deleted. */
'use strict';
const DB = (function () {
  const KEY = 's404.db';
  const today = () => new Date().toISOString().slice(0, 10);
  const now = () => new Date().toISOString();
  const r2 = n => Math.round((+n || 0) * 100) / 100;
  const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

  const COA = [
    ['1000', 'Cash', 'Asset'], ['1050', 'Cheques in hand', 'Asset'], ['1100', 'Bank', 'Asset'], ['1200', 'Accounts Receivable', 'Asset'],
    ['1300', 'Inventory', 'Asset'], ['1450', 'Staff Advances', 'Asset'], ['2000', 'Accounts Payable', 'Liability'], ['2050', 'Cheques issued', 'Liability'],
    ['2100', 'Sales Tax Payable', 'Liability'], ['3000', 'Capital', 'Equity'], ['3100', "Owner's Drawings", 'Equity'],
    ['4000', 'Sales Revenue', 'Income'], ['4100', 'Other Income', 'Income'], ['5000', 'Cost of Goods Sold', 'Expense'],
    ['5100', 'Salaries & Wages', 'Expense'], ['5200', 'Rent', 'Expense'], ['5300', 'Utilities', 'Expense'], ['5400', 'Transport', 'Expense'],
    ['5500', 'Bank charges', 'Expense'], ['5600', 'Stock write-off', 'Expense'], ['5700', 'Discount allowed', 'Expense'], ['5900', 'Miscellaneous', 'Expense']
  ];
  function fresh() {
    return {
      v: 1, seq: {},
      settings: {
        shop: { name: 'Studio 404 Mart', phone: '', address: '', currency: 'Rs', prefix: 'INV-', tax: 0, tz: 'Asia/Karachi', signature: '', logo: '' },
        receipt: { format: 'thermal', paper: '80', wpaper: 'A5', show: { logo: 1, address: 1, phone: 1, ntn: 1, datetime: 1, custName: 1, custAddr: 1, cashier: 0, lineNo: 1, rate: 1, both: 0, paidChange: 1, billNote: 1, footer: 1, qr: 0, tax: 0, discount: 1, discPct: 0, balance: 0, notes: 0 }, footer: 'Thank you for your business!', fonts: { name: 14, info: 10, items: 10, total: 11, logo: 56 } },
        perms: { defaultMethod: 'Cash', walkIn: 1, belowCost: 0, noPaise: 0, showOut: 0, showOutNoSell: 0, list: 1, showCP: 1, valuation: 'manual', costFollow: 1, supplierMust: 0 },
        dayOpen: { on: 0, mode: 'normal', startsAt: '06:00' },
        user: 'Muhammad ShahZaib'
      },
      accounts: COA.map(([code, name, type]) => ({ code, name, type, active: 1 })),
      branches: [{ id: 'main', name: 'Main Branch', address: '', phone: '', rName: '', main: 1 }],
      methods: [['Cash', 'cash', 1], ['Udhar (credit)', 'udhar', 1], ['Card', 'cash', 1], ['Bank transfer', 'bank', 1], ['Cheque', 'bank', 1], ['JazzCash', 'cash', 1], ['Easypaisa', 'cash', 1]].map(([name, to, show]) => ({ id: uid(), name, to, show, builtin: 1 })),
      banks: [], parties: [], areas: [], categories: [], brands: [],
      units: [['Piece', 'pcs'], ['Kilogram', 'kg'], ['Litre', 'L'], ['Box', 'box'], ['Dozen', 'dz']].map(([name, short]) => ({ id: uid(), name, short })),
      products: [], moves: [], sales: [], held: [], estimates: [], saleOrders: [], deliveryNotes: [], returns: [],
      purchases: [], purchaseOrders: [], expenses: [], journal: [], days: [], cheques: [], partners: [], capital: [],
      employees: [], attendance: [], salaries: [], advances: [], reminders: [], transfers: [], audits: [], log: []
    };
  }
  let d;
  try { d = JSON.parse(localStorage.getItem(KEY)) || fresh(); } catch (e) { d = fresh(); }
  const save = () => localStorage.setItem(KEY, JSON.stringify(d));
  const next = (k, pad = 6) => { d.seq[k] = (d.seq[k] || 0) + 1; return k + '-' + String(d.seq[k]).padStart(pad, '0'); };
  const err = m => { const e = new Error(m); e.user = true; throw e; };

  /* ---------- accounts ---------- */
  const acc = code => d.accounts.find(a => a.code === code);
  const methodAcc = (mName, bankId) => {
    const m = d.methods.find(x => x.name === mName) || { to: 'cash' };
    if (m.to === 'udhar') return { code: '1200' };
    if (m.to === 'bank' || bankId) return { code: '1100', bank: bankId || (d.banks[0] && d.banks[0].id) || '' };
    return { code: '1000' };
  };
  /* ---------- journal ---------- */
  function post(date, narr, lines, ref) {
    lines = lines.filter(l => r2(l.dr) || r2(l.cr)).map(l => ({ acc: l.acc, party: l.party || '', bank: l.bank || '', dr: r2(l.dr), cr: r2(l.cr) }));
    const dr = r2(lines.reduce((s, l) => s + l.dr, 0)), cr = r2(lines.reduce((s, l) => s + l.cr, 0));
    if (!lines.length) return null;
    if (Math.abs(dr - cr) > 0.009) err('Voucher not balanced: debit ' + dr + ' vs credit ' + cr);
    const v = { id: uid(), no: next('JV'), date: date || today(), at: now(), narr, ref: ref || '', lines, user: d.settings.user };
    d.journal.push(v);
    return v;
  }
  function reverse(jvNo, narr, date) {
    const v = d.journal.find(j => j.no === jvNo);
    if (!v) return null;
    return post(date || today(), narr || 'Reversal of ' + jvNo, v.lines.map(l => ({ ...l, dr: l.cr, cr: l.dr })), v.ref);
  }
  const bal = (code, f = {}) => r2(d.journal.reduce((s, v) => {
    if (f.from && v.date < f.from) return s; if (f.to && v.date > f.to) return s;
    return s + v.lines.reduce((t, l) => t + ((l.acc === code || (code.length === 1 && l.acc[0] === code)) && (!f.party || l.party === f.party) && (!f.bank || l.bank === f.bank) ? l.dr - l.cr : 0), 0);
  }, 0));
  const cashInHand = () => bal('1000');
  /* ---------- parties ---------- */
  const party = id => d.parties.find(p => p.id === id);
  function partyBalance(id) { // customers: what they owe us (+). suppliers: what we owe them (+)
    const p = party(id); if (!p) return 0;
    const ar = bal('1200', { party: id }), ap = -bal('2000', { party: id });
    return p.type === 'Supplier' ? r2(ap - ar) : r2(ar - ap);
  }
  function addParty(o) {
    if (!o.name || !o.name.trim()) err('Name is required');
    const p = { id: uid(), name: o.name.trim(), type: o.type || 'Customer', phone: o.phone || '', area: o.area || '', address: o.address || '', active: 1, at: now() };
    d.parties.push(p);
    const ob = r2(o.opening);
    if (ob) post(today(), 'Opening balance: ' + p.name, p.type === 'Supplier' ? [{ acc: '3000', dr: ob }, { acc: '2000', party: p.id, cr: ob }] : [{ acc: '1200', party: p.id, dr: ob }, { acc: '3000', cr: ob }], 'OPEN');
    save(); return p;
  }
  function partyPayment(o) { // money in from customer or money out to supplier
    const p = party(o.party); if (!p) err('Pick a customer or supplier');
    const amt = r2(o.amount); if (!(amt > 0)) err('Amount must be more than 0');
    const m = methodAcc(o.method, o.bank);
    if (m.code === '1200') err('Pick cash, bank or another method, not udhar');
    if (p.type === 'Supplier') {
      if (m.code === '1000' && cashInHand() < amt) err('Not enough cash in hand (' + fmt(cashInHand()) + ')');
      post(o.date, 'Payment to ' + p.name + (o.note ? ': ' + o.note : ''), [{ acc: '2000', party: p.id, dr: amt }, { acc: m.code, bank: m.bank, cr: amt }], 'PAY');
    } else post(o.date, 'Payment received from ' + p.name + (o.note ? ': ' + o.note : ''), [{ acc: m.code, bank: m.bank, dr: amt }, { acc: '1200', party: p.id, cr: amt }], 'RCV');
    save();
  }
  /* ---------- products & stock ---------- */
  const product = id => d.products.find(p => p.id === id);
  const stockOf = id => r2(d.moves.reduce((s, m) => s + (m.pid === id ? m.qty : 0), 0));
  function move(pid, qty, cost, ref, type, date) {
    const after = r2(stockOf(pid) + qty);
    d.moves.push({ id: uid(), pid, qty: r2(qty), cost: r2(cost), ref, type, date: date || today(), at: now(), after });
  }
  function addProduct(o) {
    if (!o.name || !o.name.trim()) err('Product name is required');
    const cost = r2(o.cost), price = r2(o.price);
    if (!(price > 0)) err('Sale price is required');
    if (o.barcode && d.products.some(p => p.barcode === o.barcode && !p.deleted)) err('This barcode is already used');
    const p = { id: uid(), code: o.code || next('PRD'), name: o.name.trim(), cat: o.cat || '', brand: o.brand || '', unit: o.unit || 'pcs', barcode: o.barcode || '', cost, price, wprice: r2(o.wprice) || price, alert: r2(o.alert), expiry: o.expiry || '', active: 1, at: now() };
    d.products.push(p);
    const q = r2(o.opening);
    if (q > 0) { move(p.id, q, cost, 'OPEN', 'Opening stock'); post(today(), 'Opening stock: ' + p.name, [{ acc: '1300', dr: q * cost }, { acc: '3000', cr: q * cost }], 'OPEN'); }
    save(); return p;
  }
  function updateProduct(id, o) { const p = product(id); Object.assign(p, o); save(); return p; }
  function deleteProduct(id) { // soft delete; remaining stock written off as a loss
    const p = product(id), q = stockOf(id);
    if (q > 0) { move(id, -q, p.cost, 'DEL', 'Deleted product'); post(today(), 'Deleted product written off: ' + p.name, [{ acc: '5600', dr: q * p.cost }, { acc: '1300', cr: q * p.cost }], 'DEL'); }
    p.deleted = now(); p.active = 0; p.writtenOff = q; save();
  }
  function adjustStock(pid, qty, reason, note) { // qty +/- correction at cost
    const p = product(pid); qty = r2(qty); if (!qty) err('Quantity is required');
    if (!reason) err('Pick a correction reason');
    const no = next('ADJ'); move(pid, qty, p.cost, no, 'Adjustment: ' + reason);
    const v = qty * p.cost;
    post(today(), 'Stock adjustment ' + p.name + ': ' + reason + (note ? ' · ' + note : ''), qty > 0 ? [{ acc: '1300', dr: v }, { acc: '4100', cr: v }] : [{ acc: '5600', dr: -v }, { acc: '1300', cr: -v }], no);
    d.audits.push({ id: uid(), no, date: today(), pid, diff: qty, value: r2(v), reason, note, user: d.settings.user });
    save();
  }
  function writeOff(pid, qty, reason) {
    const p = product(pid); qty = r2(qty); if (!p) err('Pick a product'); if (!(qty > 0)) err('Quantity must be more than 0');
    if (!reason) err('Reason is required'); if (qty > stockOf(pid)) err('Only ' + stockOf(pid) + ' in stock');
    const no = next('WO'); move(pid, -qty, p.cost, no, 'Write-off: ' + reason);
    post(today(), 'Stock write-off ' + p.name + ': ' + reason, [{ acc: '5600', dr: qty * p.cost }, { acc: '1300', cr: qty * p.cost }], no);
    save();
  }
  /* ---------- sales ---------- */
  function sell(o) {
    // o: {lines:[{pid,name,qty,price,disc}], party, method, received, discount, date, note, quick}
    const lines = (o.lines || []).filter(l => r2(l.qty) > 0);
    if (!lines.length) err('Cart is empty');
    const P = d.settings.perms;
    lines.forEach(l => {
      const p = l.pid && product(l.pid);
      l.qty = r2(l.qty); l.price = r2(l.price); l.disc = r2(l.disc);
      if (!(l.price >= 0)) err('Price is not valid for ' + l.name);
      l.cost = p ? p.cost : r2(l.cost);
      if (p && !P.belowCost && l.price < p.cost) err(l.name + ' is below its purchase price (' + fmt(p.cost) + ')');
      if (p && P.showOutNoSell && stockOf(p.id) < l.qty) err('Not enough stock of ' + l.name);
      l.amount = r2(l.qty * l.price - l.disc);
    });
    const sub = r2(lines.reduce((s, l) => s + l.amount, 0));
    let disc = r2(o.discount); if (disc < 0) err('Discount cannot be negative'); if (disc > sub) err('Discount cannot be more than the subtotal');
    const taxRate = r2(d.settings.shop.tax);
    let total = r2((sub - disc) * (1 + taxRate / 100));
    if (P.noPaise) total = Math.round(total);
    const tax = r2(total - (sub - disc));
    const m = methodAcc(o.method, o.bank);
    const isUdhar = m.code === '1200';
    if ((isUdhar || r2(o.received) < total) && !o.party) err('Pick a customer for udhar (credit) sales');
    let paid = isUdhar ? r2(Math.min(r2(o.received), total)) : r2(o.received === '' || o.received == null ? total : Math.min(r2(o.received), total));
    if (isUdhar) paid = 0;
    const received = isUdhar ? 0 : r2(o.received === '' || o.received == null ? total : o.received);
    const change = r2(Math.max(0, received - total));
    const due = r2(total - paid);
    const no = (d.settings.shop.prefix || 'INV-') + String((d.seq.INV = (d.seq.INV || 0) + 1)).padStart(6, '0');
    const s = { id: uid(), no, date: o.date || today(), at: now(), party: o.party || '', method: o.method || 'Cash', lines, sub, disc, tax, total, paid, received, change, due, note: o.note || '', user: d.settings.user, status: due <= 0 ? 'Paid' : paid > 0 ? 'Partly paid' : 'Udhar', branch: 'main' };
    const cost = r2(lines.reduce((t, l) => t + l.qty * l.cost, 0));
    const jl = [];
    if (paid > 0) jl.push({ acc: (isUdhar ? '1000' : m.code), bank: m.bank, dr: paid });
    if (due > 0) jl.push({ acc: '1200', party: s.party, dr: due });
    jl.push({ acc: '4000', cr: r2(sub - disc) });
    if (tax) jl.push({ acc: '2100', cr: tax });
    if (cost) { jl.push({ acc: '5000', dr: cost }); jl.push({ acc: '1300', cr: cost }); }
    const v = post(s.date, 'Sale ' + no + (s.party ? ' · ' + party(s.party).name : ''), jl, no);
    s.jv = v.no; s.cost = cost; s.profit = r2(sub - disc - cost);
    lines.forEach(l => { if (l.pid) move(l.pid, -l.qty, l.cost, no, 'Sale'); });
    d.sales.push(s); save(); return s;
  }
  function cancelSale(id) {
    const s = d.sales.find(x => x.id === id); if (!s || s.status === 'Cancelled') err('Sale already cancelled');
    reverse(s.jv, 'Cancelled sale ' + s.no);
    s.lines.forEach(l => { if (l.pid) move(l.pid, l.qty, l.cost, s.no, 'Sale cancelled'); });
    s.status = 'Cancelled'; s.cancelledAt = now(); save();
  }
  function returnSale(id, items, refundMethod) { // items: [{idx, qty}]
    const s = d.sales.find(x => x.id === id); if (!s) err('Sale not found');
    const no = next('RET');
    let value = 0, cost = 0; const lines = [];
    items.forEach(({ idx, qty }) => {
      const l = s.lines[idx]; qty = r2(qty); if (!(qty > 0)) return;
      const done = (l.returned || 0); if (qty > l.qty - done) err('Only ' + (l.qty - done) + ' of ' + l.name + ' can be returned');
      l.returned = r2(done + qty);
      const unit = l.amount / l.qty * (1 - (s.disc / (s.sub || 1)));
      value += unit * qty; cost += l.cost * qty; lines.push({ name: l.name, pid: l.pid, qty, amount: r2(unit * qty) });
      if (l.pid) move(l.pid, qty, l.cost, no, 'Sale return');
    });
    value = r2(value); cost = r2(cost); if (!value) err('Pick items to return');
    const toUdhar = s.due > 0 && s.party; const m = methodAcc(refundMethod || s.method);
    const credit = toUdhar ? { acc: '1200', party: s.party, cr: value } : { acc: m.code === '1200' ? '1000' : m.code, bank: m.bank, cr: value };
    if (credit.acc === '1000' && cashInHand() < value) err('Not enough cash in hand to refund');
    post(today(), 'Sale return ' + no + ' of ' + s.no, [{ acc: '4000', dr: value }, credit, { acc: '1300', dr: cost }, { acc: '5000', cr: cost }], no);
    d.returns.push({ id: uid(), no, date: today(), type: 'Sale return', src: s.no, party: s.party, lines, total: value, user: d.settings.user });
    save();
  }
  /* ---------- purchases ---------- */
  function purchase(o) {
    // o: {supplier, inv, date, lines:[{pid,qty,cost}], discount, method, paid, note, updateCost}
    const lines = (o.lines || []).filter(l => r2(l.qty) > 0);
    if (!lines.length) err('Add at least one product line');
    if (d.settings.perms.supplierMust && !o.supplier) err('Pick a supplier');
    lines.forEach(l => { l.qty = r2(l.qty); l.cost = r2(l.cost); if (!(l.cost >= 0)) err('Cost is not valid'); l.amount = r2(l.qty * l.cost); l.name = product(l.pid).name; });
    const sub = r2(lines.reduce((s, l) => s + l.amount, 0)), disc = r2(o.discount);
    if (disc > sub) err('Discount cannot be more than the subtotal');
    const total = r2(sub - disc);
    const m = methodAcc(o.method, o.bank);
    let paid = m.code === '1200' ? 0 : r2(o.paid === '' || o.paid == null ? total : o.paid);
    if (!o.supplier) paid = total;
    if (paid > total) err('Paid cannot be more than the total');
    if (paid > 0 && m.code === '1000' && cashInHand() < paid) err('Not enough cash in hand (' + fmt(cashInHand()) + ')');
    const no = next('PUR');
    const factor = sub ? total / sub : 1;
    lines.forEach(l => {
      const p = product(l.pid), unit = r2(l.cost * factor);
      const val = d.settings.perms.valuation;
      if (val === 'avg') { const q0 = Math.max(0, stockOf(p.id)); p.cost = r2((q0 * p.cost + l.qty * unit) / (q0 + l.qty)); }
      else if (o.updateCost !== false) { const old = p.cost; p.cost = unit; if (d.settings.perms.costFollow && old > 0 && unit !== old) p.price = r2(p.price * unit / old); }
      move(p.id, l.qty, unit, no, 'Purchase', o.date);
    });
    const jl = [{ acc: '1300', dr: total }];
    if (o.supplier) { jl.push({ acc: '2000', party: o.supplier, cr: total }); if (paid > 0) { jl.push({ acc: '2000', party: o.supplier, dr: paid }); jl.push({ acc: m.code, bank: m.bank, cr: paid }); } }
    else jl.push({ acc: m.code === '1200' ? '1000' : m.code, bank: m.bank, cr: total });
    const v = post(o.date || today(), 'Purchase ' + no + (o.supplier ? ' · ' + party(o.supplier).name : ''), jl, no);
    const pu = { id: uid(), no, date: o.date || today(), supplier: o.supplier || '', inv: o.inv || '', lines, sub, disc, total, paid, due: r2(total - paid), method: o.method, note: o.note || '', jv: v.no, user: d.settings.user };
    d.purchases.push(pu); save(); return pu;
  }
  function purchaseReturn(o) { // {supplier, pid, qty, cost, note}
    const p = product(o.pid); const qty = r2(o.qty); if (!p) err('Pick a product'); if (!(qty > 0)) err('Quantity must be more than 0');
    if (qty > stockOf(p.id)) err('Only ' + stockOf(p.id) + ' in stock');
    const cost = r2(o.cost || p.cost), val = r2(qty * cost), no = next('PRT');
    move(p.id, -qty, cost, no, 'Purchase return');
    post(today(), 'Purchase return ' + no + ' ' + p.name, [o.supplier ? { acc: '2000', party: o.supplier, dr: val } : { acc: '1000', dr: val }, { acc: '1300', cr: val }], no);
    d.returns.push({ id: uid(), no, date: today(), type: 'Purchase return', party: o.supplier || '', lines: [{ name: p.name, pid: p.id, qty, amount: val }], total: val, note: o.note || '', user: d.settings.user });
    save();
  }
  /* ---------- expenses ---------- */
  function expense(o) {
    const amt = r2(o.amount); if (!(amt > 0)) err('Amount must be more than 0');
    if (!o.acc) err('Pick an expense account');
    if (d.settings.dayOpen.on && !dayFor(o.date || today())) err('Open the day first (Day open / close)');
    const m = methodAcc(o.method, o.bank);
    let credit;
    if (m.code === '1200') { if (!o.supplier) err('Pick the supplier for an udhar expense'); credit = { acc: '2000', party: o.supplier, cr: amt }; }
    else { if (m.code === '1000' && cashInHand() < amt) err('Not enough cash in hand (' + fmt(cashInHand()) + '). Pick bank or another method.'); credit = { acc: m.code, bank: m.bank, cr: amt }; }
    const no = next('EXP');
    const v = post(o.date, 'Expense: ' + (acc(o.acc) || {}).name + (o.note ? ' · ' + o.note : ''), [{ acc: o.acc, dr: amt }, credit], no);
    const e = { id: uid(), no, date: o.date || today(), acc: o.acc, amount: amt, method: o.method || 'Cash', supplier: o.supplier || '', note: o.note || '', jv: v.no };
    d.expenses.push(e); save(); return e;
  }
  /* ---------- day open / close ---------- */
  const dayFor = date => d.days.find(x => x.date === date);
  function dayOpen(counted, note) {
    if (dayFor(today()) && !dayFor(today()).closeAt) err('Day is already open');
    counted = r2(counted); const books = cashInHand(), diff = r2(counted - books);
    if (diff > 0) post(today(), 'Day open: cash added to drawer (float)', [{ acc: '1000', dr: diff }, { acc: '3000', cr: diff }], 'DAY');
    if (diff < 0) post(today(), 'Day open: drawer short vs books', [{ acc: '5900', dr: -diff }, { acc: '1000', cr: -diff }], 'DAY');
    d.days.push({ id: uid(), date: today(), openAt: now(), openBy: d.settings.user, openCash: counted, note: note || '' });
    save();
  }
  function dayActivity(date) {
    const day = dayFor(date) || {};
    const inDay = d.journal.filter(v => v.date === date && v.ref !== 'DAY' && v.ref !== 'CLOSE');
    const sumCash = pred => r2(inDay.filter(pred).reduce((s, v) => s + v.lines.filter(l => l.acc === '1000').reduce((t, l) => t + l.dr - l.cr, 0), 0));
    const sales = sumCash(v => /^Sale /.test(v.narr) || /^Cancelled sale|^Sale return/.test(v.narr));
    const udhar = sumCash(v => /^Payment received/.test(v.narr));
    const exp = -sumCash(v => /^Expense/.test(v.narr));
    const supp = -sumCash(v => /^Payment to|^Purchase/.test(v.narr));
    const other = r2(sumCash(() => true) - sales - udhar + exp + supp);
    return { opening: r2(day.openCash || 0), sales, udhar, exp, supp, other, books: cashInHand() };
  }
  function dayClose(counted, note, date) {
    date = date || today(); counted = r2(counted);
    if (counted < 0 || isNaN(counted)) err('Type the cash you counted');
    const expected = cashInHand(), diff = r2(counted - expected);
    if (diff < 0) post(date, 'Day close variance (short)' + (note ? ': ' + note : ''), [{ acc: '5900', dr: -diff }, { acc: '1000', cr: -diff }], 'CLOSE');
    if (diff > 0) post(date, 'Day close variance (extra)' + (note ? ': ' + note : ''), [{ acc: '1000', dr: diff }, { acc: '4100', cr: diff }], 'CLOSE');
    let day = dayFor(date); if (!day) { day = { id: uid(), date }; d.days.push(day); }
    Object.assign(day, { closeAt: now(), closeBy: d.settings.user, counted, expected, diff, note: note || '' });
    save(); return day;
  }
  /* ---------- manual journal, capital, cheques, banks ---------- */
  function manualJournal(date, narr, lines) {
    if (lines.some(l => ['1200', '2000'].includes(l.acc) && !l.party)) err('Pick the customer / supplier on receivable or payable lines');
    const v = post(date, narr || 'Journal entry', lines, 'MAN'); if (!v) err('Add at least one line'); save(); return v;
  }
  function addBank(o) {
    if (!o.name) err('Name is required');
    const b = { id: uid(), name: o.name, title: o.title || '', number: o.number || '', opening: r2(o.opening), active: 1 };
    d.banks.push(b); if (b.opening) post(today(), 'Opening balance: ' + b.name, [{ acc: '1100', bank: b.id, dr: b.opening }, { acc: '3000', cr: b.opening }], 'OPEN');
    save(); return b;
  }
  function addPartner(o) { if (!o.name) err('Name is required'); const p = { id: uid(), ...o, profit: r2(o.profit), loss: r2(o.loss) }; d.partners.push(p); save(); return p; }
  function capitalEntry(o) { // {type:'Investment'|'Withdrawal', partner, amount, bank, date, note}
    const amt = r2(o.amount); if (!(amt > 0)) err('Amount must be more than 0');
    const m = o.bank ? { code: '1100', bank: o.bank } : { code: '1000' };
    if (o.type === 'Withdrawal' && m.code === '1000' && cashInHand() < amt) err('Not enough cash in hand');
    const no = next('CAP');
    const v = post(o.date, (o.type || 'Investment') + (o.note ? ': ' + o.note : ''), o.type === 'Withdrawal' ? [{ acc: '3100', dr: amt }, { acc: m.code, bank: m.bank, cr: amt }] : [{ acc: m.code, bank: m.bank, dr: amt }, { acc: '3000', cr: amt }], no);
    d.capital.push({ id: uid(), no, date: o.date || today(), type: o.type || 'Investment', partner: o.partner || '', amount: amt, note: o.note || '', jv: v.no }); save();
  }
  function addCheque(o) { // {dir:'Received'|'Issued', no, bank, party, amount, date}
    const amt = r2(o.amount); if (!o.no) err('Cheque No. is required'); if (!(amt > 0)) err('Amount must be more than 0'); if (!o.party) err('Pick the customer / supplier');
    const c = { id: uid(), dir: o.dir || 'Received', chq: o.no, bank: o.bank || '', party: o.party, amount: amt, date: o.date || today(), status: 'Pending' };
    c.jv = post(today(), 'Cheque ' + c.dir.toLowerCase() + ' ' + c.chq, c.dir === 'Received' ? [{ acc: '1050', dr: amt }, { acc: '1200', party: o.party, cr: amt }] : [{ acc: '2000', party: o.party, dr: amt }, { acc: '2050', cr: amt }], 'CHQ').no;
    d.cheques.push(c); save(); return c;
  }
  function chequeStatus(id, st) {
    const c = d.cheques.find(x => x.id === id); if (c.status !== 'Pending') err('Cheque is already ' + c.status);
    const bank = d.banks[0] && d.banks[0].id;
    if (st === 'Cleared') post(today(), 'Cheque cleared ' + c.chq, c.dir === 'Received' ? [{ acc: '1100', bank, dr: c.amount }, { acc: '1050', cr: c.amount }] : [{ acc: '2050', dr: c.amount }, { acc: '1100', bank, cr: c.amount }], 'CHQ');
    else reverse(c.jv, 'Cheque bounced ' + c.chq);
    c.status = st; save();
  }
  /* ---------- HR ---------- */
  function addEmployee(o) { if (!o.name) err('Name is required'); const e = { id: uid(), name: o.name, phone: o.phone || '', role: o.role || '', branch: 'main', salary: r2(o.salary), comm: r2(o.comm), joined: o.joined || today(), active: 1 }; d.employees.push(e); save(); return e; }
  function advance(o) {
    const amt = r2(o.amount); if (!o.emp) err('Pick an employee'); if (!(amt > 0)) err('Amount must be more than 0');
    const m = methodAcc(o.method); if (m.code === '1000' && cashInHand() < amt) err('Not enough cash in hand');
    post(o.date, 'Advance to ' + d.employees.find(e => e.id === o.emp).name, [{ acc: '1450', dr: amt }, { acc: m.code, bank: m.bank, cr: amt }], 'ADV');
    d.advances.push({ id: uid(), date: o.date || today(), emp: o.emp, amount: amt, method: o.method || 'Cash', note: o.note || '' }); save();
  }
  function paySalary(o) { // {emp, period, allow, comm, deduct, method}
    const e = d.employees.find(x => x.id === o.emp); if (!e) err('Pick an employee');
    if (d.salaries.some(s => s.emp === o.emp && s.period === o.period)) err('Salary for ' + o.period + ' is already paid');
    const adv = r2(d.advances.filter(a => a.emp === o.emp && !a.settled).reduce((s, a) => s + a.amount, 0));
    const gross = r2(e.salary + r2(o.allow) + r2(o.comm)), deduct = r2(r2(o.deduct) + adv), net = r2(gross - deduct);
    const m = methodAcc(o.method); if (net > 0 && m.code === '1000' && cashInHand() < net) err('Not enough cash in hand');
    post(today(), 'Salary ' + o.period + ': ' + e.name, [{ acc: '5100', dr: gross }, { acc: '1450', cr: adv }, { acc: '4100', cr: r2(o.deduct) }, { acc: m.code, bank: m.bank, cr: net }], 'SAL');
    d.advances.forEach(a => { if (a.emp === o.emp) a.settled = 1; });
    d.salaries.push({ id: uid(), emp: o.emp, period: o.period, base: e.salary, allow: r2(o.allow), comm: r2(o.comm), deduct, net, method: o.method || 'Cash', date: today(), status: 'Paid' }); save();
  }
  /* ---------- simple lists ---------- */
  function addSimple(list, o, req) { req.forEach(k => { if (!o[k] || !String(o[k]).trim()) err(k.charAt(0).toUpperCase() + k.slice(1) + ' is required'); }); const x = { id: uid(), ...o, at: now() }; d[list].push(x); save(); return x; }
  /* ---------- reports ---------- */
  function trial(f) { return d.accounts.map(a => ({ ...a, bal: bal(a.code, f) })).filter(a => a.bal); }
  function pnl(from, to) {
    const f = { from, to }, inc = c => -bal(c, f), exp = c => bal(c, f);
    const revenue = inc('4000'), cogs = exp('5000'), other = inc('4100');
    const expenses = d.accounts.filter(a => a.type === 'Expense' && a.code !== '5000').reduce((s, a) => s + exp(a.code), 0);
    return { revenue, cogs, gross: r2(revenue - cogs), other, expenses: r2(expenses), net: r2(revenue - cogs + other - expenses) };
  }
  /* ---------- formatting, backup ---------- */
  function fmt(n) { n = r2(n); return (d.settings.shop.currency || 'Rs') + ' ' + n.toLocaleString('en-IN', { maximumFractionDigits: 2 }); }
  function backup() { return JSON.stringify(d); }
  function restore(json) { const x = JSON.parse(json); if (!x || !x.journal || !x.settings) err('This is not a Studio 404 backup file'); d = x; save(); }
  function reset() { d = fresh(); save(); }
  function wrap(fn) { return function () { try { return fn.apply(null, arguments); } catch (e) { if (!e.user) console.error(e); throw e; } }; }

  return {
    get data() { return d; }, save, today, r2, uid, fmt, err, next,
    acc, bal, cashInHand, post, reverse, trial, pnl,
    party, partyBalance, addParty: wrap(addParty), partyPayment: wrap(partyPayment),
    product, stockOf, addProduct: wrap(addProduct), updateProduct, deleteProduct: wrap(deleteProduct), adjustStock: wrap(adjustStock), writeOff: wrap(writeOff),
    sell: wrap(sell), cancelSale: wrap(cancelSale), returnSale: wrap(returnSale),
    purchase: wrap(purchase), purchaseReturn: wrap(purchaseReturn), expense: wrap(expense),
    dayFor, dayOpen: wrap(dayOpen), dayClose: wrap(dayClose), dayActivity,
    manualJournal: wrap(manualJournal), addBank: wrap(addBank), addPartner: wrap(addPartner), capitalEntry: wrap(capitalEntry),
    addCheque: wrap(addCheque), chequeStatus: wrap(chequeStatus),
    addEmployee: wrap(addEmployee), advance: wrap(advance), paySalary: wrap(paySalary), addSimple: wrap(addSimple),
    methodAcc, backup, restore, reset
  };
})();
