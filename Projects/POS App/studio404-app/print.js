/* Studio 404 POS: receipts, A4 bills, labels, Z report, and the Studio 404 PrintBridge client.
   PrintBridge is our own Windows helper on http://127.0.0.1:17788 (see printbridge/). When it is not
   running, everything falls back to the browser print dialog. */
'use strict';
const PRINT = (function () {
  const d = () => DB.data, f = DB.fmt, esc = L.esc;
  const PB = 'http://127.0.0.1:17788';
  let bridge = null; // {ok, printer, version}
  const token = () => localStorage.getItem('s404.pbtoken') || '';
  const URDU = 'آپ کی تشریف آوری کا شکریہ';
  const urduLine = R => { const u = R.urdu == null ? URDU : String(R.urdu).trim(); return u ? `<div class="urdu" dir="rtl" lang="ur">${esc(u)}</div>` : ''; };
  function receiptHTML(s, w) {
    const S = d().settings, sh = S.shop, R = S.receipt, show = R.show || {}, p = DB.party(s.party);
    const on = k => show[k] !== 0;
    return `<div class="rcpt" style="width:${w || (R.paper === '58' ? 200 : 280)}px;margin:auto;font:12px/1.35 'Courier New',monospace;color:#000">
      <div style="text-align:center"><b style="font-size:16px">${esc(sh.name)}</b>${on('address') && sh.address ? '<br>' + esc(sh.address) : ''}${on('phone') && sh.phone ? '<br>📞 ' + esc(sh.phone) : ''}</div>
      <hr style="border:0;border-top:1px dashed #000"><div>Bill: <b>${s.no}</b>${s.status === 'Cancelled' ? ' <b>(CANCELLED)</b>' : ''}</div>${on('datetime') ? `<div>${L.dt(s.date)} ${new Date(s.at).toLocaleTimeString('en-PK', { hour: '2-digit', minute: '2-digit' })}</div>` : ''}${on('custName') ? `<div>Customer: ${esc(p ? p.name : 'Walk-in')}</div>` : ''}${on('cashier') ? `<div>Cashier: ${esc(s.user)}</div>` : ''}
      <hr style="border:0;border-top:1px dashed #000"><table style="width:100%;border-collapse:collapse;font:inherit">${s.lines.map((l, i) => `<tr><td colspan="3">${on('lineNo') ? i + 1 + '. ' : ''}${esc(l.name)}</td></tr><tr><td>${l.qty}${on('rate') ? ' × ' + DB.r2(l.price) : ''}</td><td></td><td style="text-align:right">${f(l.amount)}</td></tr>`).join('')}</table>
      <hr style="border:0;border-top:1px dashed #000"><table style="width:100%;font:inherit"><tr><td>Subtotal</td><td style="text-align:right">${f(s.sub)}</td></tr>${s.disc && on('discount') ? `<tr><td>Discount</td><td style="text-align:right">-${f(s.disc)}</td></tr>` : ''}<tr><td><b>TOTAL</b></td><td style="text-align:right"><b style="font-size:15px">${f(s.total)}</b></td></tr>${on('paidChange') ? `<tr><td>${esc(s.method)}</td><td style="text-align:right">${f(s.received || s.paid)}</td></tr>${s.change ? `<tr><td>Change</td><td style="text-align:right">${f(s.change)}</td></tr>` : ''}` : ''}${s.due ? `<tr><td>Due (udhar)</td><td style="text-align:right">${f(s.due)}</td></tr>` : ''}${p && on('balance') && show.balance ? `<tr><td>Total balance</td><td style="text-align:right">${f(DB.partyBalance(p.id))}</td></tr>` : ''}</table>
      <hr style="border:0;border-top:1px dashed #000"><div style="text-align:center">${esc(R.footer || 'Thank you for choosing us!')}${urduLine(R)}<small>Studio 404 POS</small></div></div>`;
  }
  function a4HTML(s) {
    const S = d().settings, p = DB.party(s.party);
    return `<div style="font:14px/1.5 sans-serif;max-width:760px;margin:auto"><div style="display:flex;justify-content:space-between;border-bottom:3px solid #0b7fd4;padding-bottom:10px"><div><h1 style="margin:0;color:#0b7fd4">${esc(S.shop.name)}</h1>${esc(S.shop.address || '')}<br>${esc(S.shop.phone || '')}</div><div style="text-align:right"><h2 style="margin:0">INVOICE</h2>${s.no}<br>${L.dt(s.date)}</div></div>
      <p><b>Bill to:</b> ${esc(p ? p.name : 'Walk-in customer')}${p && p.phone ? ' · ' + esc(p.phone) : ''}</p>
      <table style="width:100%;border-collapse:collapse"><tr style="background:#e6f5ff"><th style="text-align:left;padding:6px">#</th><th style="text-align:left">Item</th><th style="text-align:right">Qty</th><th style="text-align:right">Rate</th><th style="text-align:right;padding-right:6px">Amount</th></tr>${s.lines.map((l, i) => `<tr style="border-bottom:1px solid #e5e7eb"><td style="padding:6px">${i + 1}</td><td>${esc(l.name)}</td><td style="text-align:right">${l.qty}</td><td style="text-align:right">${f(l.price)}</td><td style="text-align:right;padding-right:6px">${f(l.amount)}</td></tr>`).join('')}</table>
      <table style="margin-left:auto;margin-top:12px"><tr><td>Subtotal</td><td style="text-align:right;padding-left:30px">${f(s.sub)}</td></tr><tr><td>Discount</td><td style="text-align:right">${f(s.disc)}</td></tr><tr><th>Total</th><th style="text-align:right">${f(s.total)}</th></tr><tr><td>Paid</td><td style="text-align:right">${f(s.paid)}</td></tr><tr><td>Due</td><td style="text-align:right">${f(s.due)}</td></tr></table>
      <div style="margin-top:40px;text-align:center;color:#374151">${esc(S.receipt.footer || 'Thank you for choosing us!')}${urduLine(S.receipt)}</div></div>`;
  }
  function html(body, title, width) {
    let fr = document.getElementById('prframe');
    if (!fr) { fr = document.createElement('iframe'); fr.id = 'prframe'; fr.style.cssText = 'position:fixed;width:0;height:0;border:0;right:0;bottom:0'; document.body.appendChild(fr); }
    const page = width ? `@page{size:${width}mm auto;margin:2mm}` : '@page{size:A4;margin:12mm}';
    fr.srcdoc = `<!doctype html><html><head><meta charset="utf-8"><title>${esc(title || 'Print')}</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Nastaliq+Urdu:wght@400;600&display=swap"><style>.urdu{font-family:'Noto Nastaliq Urdu',serif;font-size:15px;line-height:2.3;margin:2px 0 4px}${page}body{margin:0;font-family:sans-serif}table{border-collapse:collapse}.t td,.t th{border-bottom:1px solid #ddd;padding:4px 6px;text-align:left}button,.fa,.rowmenu,.bulkbar{display:none!important}</style></head><body>${body}</body></html>`;
    fr.onload = () => { const w = fr.contentWindow; w.document.fonts.ready.then(() => setTimeout(() => { w.focus(); if (!window.__noPrint) w.print(); }, 120)); };
  }
  /* ESC/POS text for the bridge (raw thermal print, fast, no dialog) */
  function escpos(s) {
    const S = d().settings, W = S.receipt.paper === '58' ? 32 : 48, p = DB.party(s.party);
    const line = (a, b) => { a = String(a); b = String(b); return a.slice(0, W - b.length - 1).padEnd(W - b.length) + b; };
    const c = t => ' '.repeat(Math.max(0, (W - t.length) >> 1)) + t, dash = '-'.repeat(W);
    let o = '\x1b@\x1ba\x01\x1d!\x11' + S.shop.name + '\n\x1d!\x00' + (S.shop.address ? S.shop.address + '\n' : '') + (S.shop.phone ? S.shop.phone + '\n' : '') + '\x1ba\x00' + dash + '\n';
    o += line('Bill ' + s.no, s.date) + '\n' + (p ? 'Customer: ' + p.name + '\n' : '') + dash + '\n';
    s.lines.forEach(l => { o += l.name.slice(0, W) + '\n' + line('  ' + l.qty + ' x ' + DB.r2(l.price), DB.r2(l.amount).toLocaleString('en-PK')) + '\n'; });
    o += dash + '\n' + line('Subtotal', s.sub) + '\n' + (s.disc ? line('Discount', '-' + s.disc) + '\n' : '') + '\x1bE\x01' + line('TOTAL', 'Rs ' + s.total.toLocaleString('en-PK')) + '\x1bE\x00\n';
    o += line(s.method, s.received || s.paid) + '\n' + (s.change ? line('Change', s.change) + '\n' : '') + (s.due ? line('Due', s.due) + '\n' : '');
    o += dash + '\n' + c(S.receipt.footer || 'Thank you for choosing us!') + '\n';
    o = o.replace(/[^\x00-\xff]/g, '?'); // thermal text is single-byte only
    const u = S.receipt.urdu == null ? URDU : String(S.receipt.urdu).trim();
    if (u) o += '\x1ba\x01' + raster(u, W === 32 ? 384 : 576) + '\x1ba\x00';
    return o + '\n\n\n\x1dV\x01';
  }
  const b64 = str => btoa(str); // str holds bytes 0-255 only
  /* Urdu cannot go to a thermal printer as text, so it is drawn and sent as a picture (ESC/POS GS v 0) */
  function raster(text, width) {
    const h = 72, cv = document.createElement('canvas'); cv.width = width; cv.height = h;
    const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, width, h); g.fillStyle = '#000';
    g.font = "30px 'Noto Nastaliq Urdu', serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl';
    g.fillText(text, width / 2, h / 2 + 4, width - 16);
    const px = g.getImageData(0, 0, width, h).data, bw = width / 8;
    let out = '\x1dv0\x00' + String.fromCharCode(bw & 255, bw >> 8, h & 255, h >> 8);
    for (let y = 0; y < h; y++) for (let x = 0; x < bw; x++) { let b = 0; for (let k = 0; k < 8; k++) { const i = (y * width + x * 8 + k) * 4; if (px[i] < 128) b |= 128 >> k; } out += String.fromCharCode(b); }
    return out + '\n';
  }
  async function status(force) {
    if (bridge && !force) return paint();
    try {
      const r = await fetch(PB + '/v1/status', { headers: { 'X-S404-Token': token() }, signal: AbortSignal.timeout(1500) });
      bridge = r.ok ? await r.json() : { ok: false }; bridge.found = r.ok; bridge.ok = r.ok && !!bridge.paired;
    } catch (e) { bridge = { ok: false }; }
    paint(); return bridge;
  }
  function paint() {
    document.querySelectorAll('.pbstate').forEach(x => x.remove());
    const host = document.querySelector('#page .stp, #page .card'); if (!host || document.body.dataset.route !== 'printer') return;
    host.insertAdjacentHTML('beforebegin', `<div class="pbstate card" style="margin-bottom:12px;${bridge.ok ? 'background:#ecfdf5;border-color:#a7f3d0;color:#065f46' : 'background:#fff7ed;border-color:#fed7aa;color:#9a3412'};font-weight:700">${bridge.ok ? '🟢 PrintBridge is running · printer: ' + esc(bridge.printer || 'default') : bridge.found ? '🟡 PrintBridge found. Type its pairing code to connect (tray icon → Pairing code).' : '🟠 PrintBridge not found on this computer. Bills will open the normal print window.'} <span class="lnk" data-pbcheck style="margin-left:10px">Check again</span>${bridge.ok ? '' : ` <span class="lnk" data-pbpair style="margin-left:10px">Pair code…</span>`}</div>`);
  }
  document.addEventListener('click', e => { if (e.target.closest('[data-pbpair]')) { const t = prompt('Type the pairing code shown by Studio 404 PrintBridge (tray icon → Pairing code):'); if (t) { localStorage.setItem('s404.pbtoken', t.trim()); status(true); } } });
  async function sale(s, mode) {
    if (mode === 'a4') return html(a4HTML(s), s.no);
    if (bridge === null) await status();
    if (bridge && bridge.ok) {
      try {
        const r = await fetch(PB + '/v1/print', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-S404-Token': token() }, body: JSON.stringify({ job: s.no, payload: b64(escpos(s)) }) });
        if (r.ok) return L.toast('🖨 Sent to ' + (bridge.printer || 'printer'));
      } catch (e) { }
      bridge = { ok: false };
    }
    html(receiptHTML(s), s.no, d().settings.receipt.paper === '58' ? 58 : 80);
  }
  function labels(ids) {
    if (!ids.length) return L.toast('Tick products first', 1);
    html(`<div style="display:flex;flex-wrap:wrap;gap:6px">${ids.map(id => { const p = DB.product(id); return `<div style="width:48mm;height:25mm;border:1px dashed #999;padding:2mm;box-sizing:border-box;font:11px sans-serif"><b>${esc(p.name)}</b><div style="font:22px 'Libre Barcode 39',monospace;letter-spacing:2px">*${esc(p.barcode || p.code)}*</div>${esc(p.barcode || p.code)} · <b>${f(p.price)}</b></div>`; }).join('')}</div>`, 'Labels');
  }
  function zreport(day) {
    const a = DB.dayActivity(day.date);
    html(`<div style="width:280px;margin:auto;font:12px 'Courier New',monospace"><div style="text-align:center"><b>${esc(d().settings.shop.name)}</b><br>Z REPORT · ${L.dt(day.date)}</div><hr>Opening: ${f(a.opening)}<br>Cash sales: ${f(a.sales)}<br>Udhar received: ${f(a.udhar)}<br>Expenses: -${f(a.exp)}<br>Supplier payments: -${f(a.supp)}<hr>Expected: ${f(day.expected)}<br>Counted: ${f(day.counted)}<br><b>Difference: ${f(day.diff)}</b><br>${esc(day.note || '')}</div>`, 'Z report', 80);
  }
  return { receiptHTML, a4HTML, html, sale, labels, zreport, status, escpos };
})();
