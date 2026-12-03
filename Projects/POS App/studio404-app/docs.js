/* Studio 404 POS: print templates, common letterhead, list print/PDF/Excel, card and chart prints. */
'use strict';
const DOCS = (function () {
  const d = () => DB.data, f = DB.fmt, esc = L.esc;
  const DEF = { paper: 'A4', logo: 1, color: 1, title: '', extra: '', footer: '', signs: 0, signNames: 'Prepared by | Checked by | Approved by', by: 1, orient: 'portrait' };
  const PS = () => Object.assign({}, DEF, d().settings.print || {});
  /* ---------- settings page ---------- */
  MENU.find(m => m.n === 'Settings').subs.push(['Print templates', 'settings/print']);
  P['settings/print'] = { t: '🖨️ Print templates', crumb: 'Settings / Print templates', custom: 'ptpl' };
  CUSTOM.ptpl = () => {
    const s = PS(), ck = (k, l) => `<label class="ck"><input type="checkbox" data-pt="${k}" ${s[k] ? 'checked' : ''}> ${l}</label>`;
    return `<p class="mut" style="margin:-8px 0 16px">One design for every print, PDF and Excel file: reports, lists, khata statements, dashboard cards and charts. Thermal bills keep their own receipt layout (Settings → Receipt).</p>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:start"><div class="card"><h3>Page</h3><div class="form" style="grid-template-columns:1fr 1fr;margin-top:10px">
      <label>Paper size<select class="in" data-pt="paper">${['A4', 'Letter', '80mm'].map(x => `<option value="${x}" ${s.paper === x ? 'selected' : ''}>${x === '80mm' ? 'Thermal receipt 80mm' : x}</option>`).join('')}</select></label>
      <label>Direction<select class="in" data-pt="orient"><option value="portrait" ${s.orient === 'portrait' ? 'selected' : ''}>Portrait (standing)</option><option value="landscape" ${s.orient === 'landscape' ? 'selected' : ''}>Landscape (wide)</option></select></label>
      <label class="full">Letterhead name <small class="mut">(blank = shop name)</small><input class="in" data-pt="title" value="${esc(s.title)}" placeholder="${esc(d().settings.shop.name)}"></label>
      <label class="full">Extra header line <small class="mut">(NTN, email, website…)</small><input class="in" data-pt="extra" value="${esc(s.extra)}"></label>
      <label class="full">Footer text<input class="in" data-pt="footer" value="${esc(s.footer)}" placeholder="Thank you for your business"></label>
      <label class="full">Signature names <small class="mut">(split with |)</small><input class="in" data-pt="signNames" value="${esc(s.signNames)}"></label></div>
      <div style="display:grid;gap:8px;margin-top:12px">${ck('logo', 'Show logo')}${ck('color', 'Colour print (untick for black and white)')}${ck('by', 'Show "Printed by" and date')}${ck('signs', 'Signature lines at the bottom')}</div>
      <div class="fa"><button class="b" data-dprev>👁 Preview</button><button class="b p" data-dsave>💾 Save</button></div></div>
      <div class="card"><h3>Preview</h3><div id="ptprev" style="border:1px solid var(--line);border-radius:8px;padding:14px;margin-top:10px;background:#fff;zoom:.8"></div></div></div>`;
  };
  function readPT() { const o = {}; document.querySelectorAll('[data-pt]').forEach(e => o[e.dataset.pt] = e.type === 'checkbox' ? (e.checked ? 1 : 0) : e.value); return o; }
  const sample = () => ({ title: 'Sales report', sub: 'Sample · ' + L.dt(DB.today()), head: ['Invoice', 'Date', 'Customer', 'Total'], rows: [['INV-000001', L.dt(DB.today()), 'Walk-in customer', f(3860)], ['INV-000002', L.dt(DB.today()), 'Ahmed Traders', f(580)]], total: ['Total', '', '', f(4440)] });
  function preview() { const b = $('#ptprev'); if (b) b.innerHTML = sheet(sample(), Object.assign(PS(), readPT()), true); }
  document.addEventListener('click', e => {
    if (e.target.closest('[data-dsave]')) { d().settings.print = Object.assign(PS(), readPT()); DB.save(); L.toast('Print template saved'); preview(); }
    if (e.target.closest('[data-dprev]')) printDoc(sample(), Object.assign(PS(), readPT()));
  });
  document.addEventListener('input', e => { if (e.target.dataset.pt) preview(); });
  document.addEventListener('change', e => { if (e.target.dataset.pt) preview(); });
  /* ---------- letterhead + sheet ---------- */
  const logoURL = () => new URL('icons/logo.png', location.href).href;
  function head(s, doc) {
    const sh = d().settings.shop, u = d().settings.user;
    const when = new Date().toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    const contact = [sh.address, sh.phone && 'Ph: ' + sh.phone, s.extra].filter(Boolean);
    const brand = `<div class="lh-b">${s.logo ? `<img src="${logoURL()}" alt="">` : ''}<div><div class="lh-n">${esc(s.title || sh.name)}</div>${contact.map(x => `<div class="lh-c">${esc(x)}</div>`).join('')}</div></div>`;
    if (s.paper === '80mm') return `<div class="lh sm">${brand}<div class="doc-t">${esc(doc.title)}</div>${doc.sub ? `<div class="doc-s">${esc(doc.sub)}</div>` : ''}${s.by ? `<div class="doc-s">${when} · ${esc(u)}</div>` : ''}</div>`;
    return `<div class="lh">${brand}<div class="lh-r"><div class="doc-t">${esc(doc.title)}</div>${doc.sub ? `<div class="doc-s">${esc(doc.sub)}</div>` : ''}${s.by ? `<table class="meta"><tr><td>Printed</td><td>${when}</td></tr><tr><td>By</td><td>${esc(u)}</td></tr></table>` : ''}</div></div>`;
  }
  function sheet(doc, s, inline) {
    s = s || PS();
    const al = i => doc.num && doc.num[i] ? 'n' : '';
    const sno = doc.head && doc.rows.length > 1 && doc.serial !== false;
    const tbl = doc.head ? `<table class="dt"><thead><tr>${sno ? '<th class="sn">#</th>' : ''}${doc.head.map((h, i) => `<th class="${al(i)}">${esc(h)}</th>`).join('')}</tr></thead><tbody>${doc.rows.map((r, k) => `<tr>${sno ? `<td class="sn">${k + 1}</td>` : ''}${r.map((c, i) => `<td class="${al(i)}${/^\d{2} \w{3} \d{4}$|^[A-Z]{2,4}-\d+$/.test(c) ? ' nw' : ''}">${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody>${doc.total ? `<tfoot><tr>${sno ? '<th class="sn"></th>' : ''}${doc.total.map((c, i) => `<th class="${al(i)}">${esc(c)}</th>`).join('')}</tr></tfoot>` : ''}</table>` : '';
    let tbl80 = '';
    if (s.paper === '80mm' && doc.head) {
      const mi = doc.num ? doc.num.map((n, i) => n && doc.rows.some(r => /Rs/.test(r[i])) ? i : -1).filter(i => i >= 0) : [], amt = mi.length ? mi[mi.length - 1] : -1;
      tbl80 = `<div class="l80">${doc.rows.map(r => `<div class="r80"><div><b>${esc(r[0])}</b>${amt > 0 ? `<b>${esc(r[amt])}</b>` : ''}</div><small>${r.map((c, i) => i && i !== amt && c && c !== '—' ? esc(c) : '').filter(Boolean).join(' · ')}</small></div>`).join('')}${doc.total && amt > 0 ? `<div class="r80 t80"><div><b>Total</b><b>${esc(doc.total[amt])}</b></div></div>` : ''}</div>`;
    }
    const sum = doc.summary && doc.summary.length ? `<div class="sumr">${doc.summary.map(([k, v]) => `<div><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join('')}</div>` : '';
    const signs = s.signs ? `<div class="sg">${s.signNames.split('|').map(x => `<div><span></span>${esc(x.trim())}</div>`).join('')}</div>` : '';
    const foot = `<div class="dft"><span>${esc(s.footer || '')}</span><span>Studio 404 POS</span></div>`;
    return `<div class="sheet ${s.color ? '' : 'bw'} ${s.paper === '80mm' ? 'p80' : ''}">${inline ? `<style>${CSS}</style>` : ''}${head(s, doc)}${sum}${doc.html || ''}${tbl80 || tbl}${signs}${inline || s.paper === '80mm' ? foot : ''}</div>`;
  }
  const CSS = `.sheet{font:11.5px/1.45 'Nunito Sans',Arial,sans-serif;color:#1f2937}.sheet *{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.lh{display:flex;justify-content:space-between;align-items:flex-start;gap:20px;padding-bottom:12px;margin-bottom:14px;border-bottom:2px solid #0b7fd4}
.lh-b{display:flex;gap:12px;align-items:center}.lh-b img{width:44px;height:56px;object-fit:contain;flex:none}
.lh-n{font-size:18px;font-weight:800;color:#0864ab;line-height:1.2}.lh-c{color:#4b5563;font-size:10.5px}
.lh-r{text-align:right;flex:none}.dt .nw{white-space:nowrap}.meta td{white-space:nowrap}.doc-t{font-size:17px;font-weight:800;color:#111827;text-transform:uppercase;letter-spacing:.04em}.doc-s{color:#4b5563;font-size:10.5px;margin-top:2px}
.meta{margin:6px 0 0 auto;border-collapse:collapse;font-size:10px;color:#4b5563}.meta td{padding:1px 0 1px 10px}.meta td:first-child{color:#9ca3af;text-align:right}
.sumr{display:flex;gap:8px;margin:0 0 12px}.sumr div{flex:1;border:1px solid #bfe6ff;background:#f3faff;border-radius:6px;padding:6px 10px}.sumr span{display:block;font-size:9.5px;color:#4b5563;text-transform:uppercase;letter-spacing:.05em;font-weight:700}.sumr b{font-size:14px;color:#0864ab}
.dt{width:100%;border-collapse:collapse;font-size:10.5px}.dt thead{display:table-header-group}.dt tfoot{display:table-row-group}.dt tr{break-inside:avoid}
.dt th{background:#0b7fd4;color:#fff;text-align:left;padding:6px 7px;font-weight:700;font-size:10px;text-transform:uppercase;letter-spacing:.03em}
.dt td{padding:5px 7px;border-bottom:1px solid #e5e7eb;vertical-align:top}.dt tbody tr:nth-child(even) td{background:#f8fafc}
.dt .n{text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}.dt .sn{width:26px;text-align:center;color:#6b7280}
.dt tfoot th{background:#e6f5ff;color:#064f86;font-size:11px;text-transform:none;border-top:2px solid #0b7fd4}
.dbig{font-size:28px;font-weight:800;color:#0864ab;margin:0}.bigs{color:#4b5563;margin:0 0 12px}.howc{background:#f8fafc;border:1px solid #e5e7eb;border-left:3px solid #0b7fd4;border-radius:4px;padding:8px 10px;margin-bottom:14px}
.chartbox{border:1px solid #e5e7eb;border-radius:6px;padding:10px;margin-bottom:14px}.chartbox svg{width:100%;height:200px;display:block}
.sg{display:flex;gap:40px;margin-top:60px;break-inside:avoid}.sg div{flex:1;text-align:center;font-size:10.5px;color:#4b5563}.sg span{display:block;border-top:1px solid #111;margin-bottom:4px}
.dft{display:flex;justify-content:space-between;margin-top:18px;padding-top:6px;border-top:1px solid #e5e7eb;color:#6b7280;font-size:9.5px}
.bw .lh{border-color:#111}.bw .lh-n,.bw .dbig,.bw .sumr b{color:#111}.bw .dt th{background:#111}.bw .dt tfoot th{background:#eee;color:#111;border-color:#111}.bw .sumr div{background:#fff;border-color:#999}.bw img{filter:grayscale(1)}.bw .howc{border-left-color:#111}.bw svg polyline{stroke:#111}
.p80{font-size:10.5px;width:100%;max-width:72mm;overflow:hidden;word-break:break-word}.p80 .doc-s{white-space:normal}.p80 .lh{display:block;text-align:center;border-bottom:1px dashed #111}.p80 .lh-b{display:block}.p80 .lh-b img{width:30px;height:38px}.p80 .lh-n{font-size:14px;color:#111}.p80 .doc-t{font-size:12px;margin-top:6px}
.p80 .sumr{display:block}.p80 .sumr div{display:flex;justify-content:space-between;border:0;background:none;padding:1px 0}.p80 .sumr b{font-size:11px;color:#111}
.p80 .dt th{background:none;color:#111;border-bottom:1px solid #111;padding:2px;font-size:9px}.p80 .dt td{padding:2px;font-size:9.5px;background:none!important}.p80 .dt .sn{display:none}.p80 .dt tfoot th{background:none;color:#111;border-top:1px dashed #111}
.p80 .chartbox,.p80 .sg{display:none}.p80 .dft{display:block;text-align:center}.p80 .dft span{display:block}
.l80 .r80{padding:3px 0;border-bottom:1px dashed #999;break-inside:avoid}.l80 .r80 div{display:flex;justify-content:space-between;gap:6px}.l80 .r80 div b:last-child{white-space:nowrap}.l80 small{display:block}.l80 small{color:#333;font-size:9.5px}.l80 .t80{border-bottom:2px solid #111;border-top:1px solid #111;margin-top:2px}`;
  function printDoc(doc, s) {
    s = s || PS();
    const sh = d().settings.shop, ftxt = (s.footer || s.title || sh.name).replace(/["\\]/g, '');
    const page = s.paper === '80mm' ? '@page{size:80mm auto;margin:3mm}' : `@page{size:${s.paper} ${s.orient};margin:12mm 11mm 14mm}@page{@bottom-left{content:"${ftxt}";font:9px Arial;color:#6b7280}@bottom-right{content:"Page " counter(page) " of " counter(pages);font:9px Arial;color:#6b7280}}`;
    let fr = document.getElementById('docframe');
    if (!fr) { fr = document.createElement('iframe'); fr.id = 'docframe'; fr.style.cssText = 'position:fixed;width:0;height:0;border:0;right:0;bottom:0'; document.body.appendChild(fr); }
    fr.srcdoc = `<!doctype html><html><head><meta charset="utf-8"><title>${esc(doc.title)}</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Nunito+Sans:wght@400;700;800&display=swap"><style>${page}body{margin:0}${CSS}</style></head><body>${sheet(doc, s)}</body></html>`;
    fr.onload = () => { const w = fr.contentWindow; Promise.all([w.document.fonts.ready, ...[...w.document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; }))]).then(() => setTimeout(() => { w.focus(); if (!window.__noPrint) w.print(); }, 150)); };
  }
  /* ---------- read a screen table into a doc ---------- */
  const SKIP = /^(|actions?|#|edit|image|photo|view|detail)$/i;
  const ACTW = /^(edit|view|detail|ledger|pay|print|delete|return|cancel|actions?|khata|label|receive purchase|[·\s📒🖨🗑📥💵↩✕👁✓]+)( · .*)?$/i;
  const num = t => { const m = String(t).replace(/[,\s]/g, '').match(/^(-?)(?:Rs)?(-?[\d.]+)$/); return m ? +(m[1] + m[2]) : null; };
  const qty = t => /^-?[\d,.]+\s?[A-Za-z]{1,6}$/.test(String(t).trim());
  const NOSUM = /price|rate|cost each|alert|margin|%|salary$/i;
  function tableDoc(tbl, onlySel) {
    const ths = [...tbl.querySelectorAll('thead th')];
    let trs = [...tbl.querySelectorAll('tbody tr')].filter(tr => !tr.querySelector('.empty'));
    if (onlySel) trs = trs.filter(tr => tr.querySelector('.selc input:checked'));
    const raw = trs.map(tr => [...tr.children].map(c => c.innerText.replace(/\s+/g, ' ').trim()));
    const keep = ths.map((th, i) => !th.classList.contains('selc') && !SKIP.test(th.textContent.trim()) && !th.querySelector('input') && !(raw.length && raw.every(r => !r[i] || ACTW.test(r[i]) || /^[^\p{L}\p{N}]+$/u.test(r[i]))));
    const rows = raw.map(r => r.filter((c, i) => keep[i]));
    const head = ths.filter((t, i) => keep[i]).map(t => t.textContent.trim());
    const isNum = head.map((h, i) => rows.length > 0 && rows.every(r => r[i] === '' || r[i] === '—' || num(r[i]) !== null || qty(r[i])) && rows.some(r => num(r[i]) !== null || qty(r[i])));
    const money = head.map((h, i) => isNum[i] && !NOSUM.test(h) && rows.some(r => /Rs/.test(r[i])));
    let total = null;
    if (money.some(Boolean) && rows.length > 1) total = head.map((h, i) => i === 0 ? 'Total' : money[i] ? f(rows.reduce((s, r) => s + (num(r[i]) || 0), 0)) : '');
    const h1 = document.querySelector('#page .ph h1'), title = ((h1 && h1.firstChild && h1.firstChild.nodeValue) || document.title.split(' · ')[0]).trim().replace(/^\S+\s/, '');
    const card = tbl.closest('.card'), h3 = card && card.querySelector('h3');
    const st = L.fsGet ? L.fsGet() : {};
    const per = st.from || st.to ? L.dt(st.from) + ' to ' + L.dt(st.to || DB.today()) : st.chip && st.chip !== 'nobarcode' ? st.chip : 'All time';
    const summary = [['Records', String(rows.length)]].concat(head.map((h, i) => money[i] ? [h, total ? total[i] : rows[0] ? rows[0][i] : ''] : null).filter(Boolean).slice(0, 3));
    return { title: h3 && card.querySelectorAll('table').length === 1 && !card.closest('#page > .lcard') ? title + ' · ' + h3.innerText.replace(/^\S+\s/, '') : title, sub: (onlySel ? 'Selected rows · ' : '') + per, head, rows, total, num: isNum, summary };
  }
  /* ---------- toolbar on every list ---------- */
  function enhance(root) {
    root.querySelectorAll('table.t').forEach(tbl => {
      if (tbl.dataset.tb || tbl.closest('.dt-skip') || !tbl.querySelector('thead')) return; tbl.dataset.tb = 1;
      const body = tbl.querySelectorAll('tbody tr'); if (!body.length) return;
      if (!tbl.querySelector('[data-sel],[data-all]')) {
        tbl.querySelector('thead tr').insertAdjacentHTML('afterbegin', '<th class="selc" style="width:28px"><input type="checkbox" data-dall></th>');
        body.forEach(tr => tr.insertAdjacentHTML('afterbegin', '<td class="selc"><input type="checkbox" data-dsel></td>'));
        tbl.querySelectorAll('tfoot tr').forEach(tr => tr.insertAdjacentHTML('afterbegin', '<th class="selc"></th>'));
      } else { tbl.querySelectorAll('thead th:first-child, tbody td:first-child').forEach(c => { if (c.querySelector('[data-sel],[data-all]')) c.classList.add('selc'); }); }
      const tw = tbl.closest('.tw') || tbl;
      tw.insertAdjacentHTML('beforebegin', `<div class="dtbar"><span class="dtsel"></span><span class="sp"></span><details class="dtm"><summary class="b">🖨 Print ▾</summary><div><a data-dp="all">🖨 Print all (${body.length})</a><a data-dp="sel">☑ Print selected (<i>0</i>)</a></div></details><button class="b" data-dx="pdf">📄 PDF</button><button class="b" data-dx="xlsx">📊 Excel</button></div>`);
    });
  }
  const tblOf = el => { let n = el.closest('.dtbar').nextElementSibling; while (n && !n.matches('table.t') && !n.querySelector('table.t')) n = n.nextElementSibling; return n && (n.matches('table.t') ? n : n.querySelector('table.t')); };
  function selCount(tbl) { const n = tbl.querySelectorAll('.selc input:checked:not([data-dall]):not([data-all])').length; const bar = (tbl.closest('.tw') || tbl).previousElementSibling; if (bar && bar.classList.contains('dtbar')) { bar.querySelector('.dtsel').textContent = n ? n + ' selected' : ''; bar.querySelector('i').textContent = n; } }
  document.addEventListener('change', e => {
    if (e.target.matches('[data-dall]')) { const t = e.target.closest('table'); t.querySelectorAll('[data-dsel]').forEach(x => x.checked = e.target.checked); selCount(t); }
    if (e.target.matches('[data-dsel],[data-sel],[data-all]')) setTimeout(() => selCount(e.target.closest('table') || document.querySelector('#page table.t')), 0);
  });
  document.addEventListener('click', e => {
    const p = e.target.closest('[data-dp]'), x = e.target.closest('[data-dx]');
    if (!p && !x) return;
    e.preventDefault(); e.stopImmediatePropagation();
    const tbl = tblOf(p || x); if (!tbl) return;
    if (p) { p.closest('details').open = false; const sel = p.dataset.dp === 'sel'; const doc = tableDoc(tbl, sel); if (sel && !doc.rows.length) return L.toast('Tick rows first', 1); printDoc(doc); }
    else (x.dataset.dx === 'pdf' ? pdf : xlsx)(tableDoc(tbl, tbl.querySelector('.selc input:checked:not([data-dall]):not([data-all])') ? 1 : 0));
  }, true);
  /* ---------- PDF (real file) ---------- */
  const load = src => new Promise((ok, no) => { if (document.querySelector(`script[src="${src}"]`)) return ok(); const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('Could not load ' + src)); document.head.appendChild(s); });
  const imgData = () => new Promise(ok => { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; c.getContext('2d').drawImage(i, 0, 0); ok({ url: c.toDataURL('image/png'), w: i.width, h: i.height }); }; i.onerror = () => ok(null); i.src = 'icons/logo.png'; });
  const fname = t => t.replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-') + '-' + DB.today();
  async function pdf(doc) {
    try { await load('lib/jspdf.umd.min.js'); await load('lib/jspdf.plugin.autotable.min.js'); } catch (e) { return L.toast(e.message, 1); }
    const s = PS(), sh = d().settings.shop, wide = doc.head && doc.head.length > 5 || s.orient === 'landscape';
    const pdfd = new window.jspdf.jsPDF({ orientation: wide ? 'landscape' : 'portrait', unit: 'mm', format: s.paper === 'Letter' ? 'letter' : 'a4' });
    const W = pdfd.internal.pageSize.getWidth(), brand = s.color ? [8, 100, 171] : [17, 17, 17];
    const lg = s.logo ? await imgData() : null; let x = 12;
    if (lg) { pdfd.addImage(lg.url, 'PNG', 12, 9, 12 * lg.w / lg.h, 12); x = 14 + 12 * lg.w / lg.h; }
    pdfd.setFont('helvetica', 'bold'); pdfd.setFontSize(15); pdfd.setTextColor(...brand); pdfd.text(s.title || sh.name, x, 14);
    pdfd.setFont('helvetica', 'normal'); pdfd.setFontSize(8.5); pdfd.setTextColor(80); pdfd.text([sh.address, sh.phone, s.extra].filter(Boolean).join('  ·  '), x, 19);
    if (s.by) pdfd.text(['Printed: ' + new Date().toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }), 'By: ' + d().settings.user], W - 12, 13, { align: 'right' });
    pdfd.setDrawColor(...brand); pdfd.setLineWidth(.8); pdfd.line(12, 23, W - 12, 23);
    pdfd.setTextColor(17); pdfd.setFont('helvetica', 'bold'); pdfd.setFontSize(12); pdfd.text(doc.title, 12, 30);
    pdfd.setFont('helvetica', 'normal'); pdfd.setFontSize(8.5); pdfd.setTextColor(90); pdfd.text(doc.sub || '', W - 12, 30, { align: 'right' });
    const colStyles = {}; (doc.num || []).forEach((n, i) => { if (n) colStyles[i] = { halign: 'right' }; });
    pdfd.autoTable({ startY: 34, head: [doc.head], body: doc.rows, foot: doc.total ? [doc.total] : undefined, showFoot: 'lastPage', theme: 'striped', margin: { left: 12, right: 12, bottom: 16 }, styles: { fontSize: 8.5, cellPadding: 1.6 }, headStyles: { fillColor: s.color ? [11, 127, 212] : [17, 17, 17], textColor: 255, fontStyle: 'bold' }, alternateRowStyles: { fillColor: [248, 250, 252] }, footStyles: { fillColor: s.color ? [230, 245, 255] : [238, 238, 238], textColor: s.color ? [6, 79, 134] : 17 }, columnStyles: colStyles });
    let y = pdfd.lastAutoTable.finalY + 8;
    if (s.signs) { const n = s.signNames.split('|'), w = (W - 24) / n.length; if (y > pdfd.internal.pageSize.getHeight() - 30) { pdfd.addPage(); y = 20; } y += 14; n.forEach((t, i) => { pdfd.setDrawColor(17); pdfd.setLineWidth(.3); pdfd.line(12 + i * w + 6, y, 12 + (i + 1) * w - 6, y); pdfd.setTextColor(17); pdfd.text(t.trim(), 12 + i * w + w / 2, y + 4, { align: 'center' }); }); }
    const n = pdfd.internal.getNumberOfPages(), H = pdfd.internal.pageSize.getHeight();
    for (let i = 1; i <= n; i++) { pdfd.setPage(i); pdfd.setFontSize(8); pdfd.setTextColor(110); pdfd.text(s.footer || (s.title || sh.name), 12, H - 7); pdfd.text('Page ' + i + ' of ' + n, W - 12, H - 7, { align: 'right' }); }
    pdfd.save(fname(doc.title) + '.pdf'); L.toast('PDF downloaded');
  }
  /* ---------- Excel (real .xlsx: numbers stay numbers, dates stay dates) ---------- */
  const MON = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };
  const PKR = '[>=10000000]##\\,##\\,##\\,##0;[>=100000]##\\,##\\,##0;##,##0';
  async function xlsx(doc) {
    try { await load('lib/xlsx.mini.min.js'); } catch (e) { return L.toast(e.message, 1); }
    const s = PS(), sh = d().settings.shop;
    const cell = v => { const n = num(v); if (n !== null && v !== '') return { v: n, t: 'n', z: Number.isInteger(n) ? PKR : '#,##0.00' }; const m = String(v).match(/^(\d{2}) (\w{3}) (\d{4})$/); if (m && m[2] in MON) return { v: new Date(Date.UTC(+m[3], MON[m[2]], +m[1])), t: 'd', z: 'dd mmm yyyy' }; return { v: v, t: 's' }; };
    const aoa = [[{ v: s.title || sh.name, t: 's' }], [{ v: doc.title + ' (' + doc.rows.length + ' records)', t: 's' }], [{ v: 'Printed ' + new Date().toLocaleString('en-GB') + ' by ' + d().settings.user + ' · ' + (doc.sub || ''), t: 's' }], [], doc.head.map(h => ({ v: h, t: 's' })), ...doc.rows.map(r => r.map(cell))];
    if (doc.total) aoa.push(doc.total.map(cell));
    const ws = XLSX.utils.aoa_to_sheet(aoa, { cellDates: true });
    ws['!cols'] = doc.head.map((h, i) => ({ wch: Math.min(45, Math.max(h.length, ...doc.rows.map(r => String(r[i] || '').length)) + 2) }));
    ws['!autofilter'] = { ref: XLSX.utils.encode_range({ s: { r: 4, c: 0 }, e: { r: 4 + doc.rows.length, c: doc.head.length - 1 } }) };
    ws['!merges'] = [0, 1, 2].map(r => ({ s: { r, c: 0 }, e: { r, c: Math.max(0, doc.head.length - 1) } }));
    const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, doc.title.slice(0, 31).replace(/[\\/?*[\]:]/g, ''));
    XLSX.writeFile(wb, fname(doc.title) + '.xlsx', { cellDates: true }); L.toast('Excel downloaded');
  }
  /* ---------- dashboard: print each card and the chart ---------- */
  const monthEnds = () => { const out = [], t = new Date(); for (let i = 5; i >= 0; i--) { const a = new Date(t.getFullYear(), t.getMonth() - i, 1), b = new Date(t.getFullYear(), t.getMonth() - i + 1, 0); const iso = x => x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); out.push({ from: iso(a), to: iso(b), name: a.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }) }); } return out; };
  const live = () => d().sales.filter(s => s.status !== 'Cancelled');
  const CARDS = [
    { t: 'This month', how: 'Total of every sale this month after discounts and returns. Cancelled sales are not counted. Profit = sale price minus the cost price of the items sold.', six: m => { const s = live().filter(x => x.date >= m.from && x.date <= m.to); return [m.name, s.length, f(s.reduce((a, x) => a + x.total, 0)), f(s.reduce((a, x) => a + x.profit, 0))]; }, head: ['Month', 'Bills', 'Sales', 'Profit'] },
    { t: 'Cash in hand', how: 'Balance of the Cash in hand account (1000) in the books: opening cash + cash sales + cash received − cash paid out. The day close compares this with the cash you count in the drawer.', six: m => [m.name, f(DB.bal('1000', { to: m.to }))], head: ['Month end', 'Cash in hand'] },
    { t: 'Udhar to collect', how: 'What customers owe you: the Receivable account (1200). Udhar sales add to it; payments received and returns take it off.', six: m => [m.name, f(DB.bal('1200', { to: m.to }))], head: ['Month end', 'Udhar to collect'] },
    { t: 'Low stock', how: 'Products whose stock is at or below their low-stock alert. Out of stock = zero or less.', list: () => d().products.filter(p => !p.deleted && DB.stockOf(p.id) <= p.alert).map(p => [p.name, DB.stockOf(p.id), p.alert, f(p.cost)]), head: ['Product', 'Stock', 'Alert at', 'Cost'] },
    { t: 'Inactive products', how: 'Products switched off. They are hidden on the POS screen but keep their history.', list: () => d().products.filter(p => !p.deleted && !p.active).map(p => [p.name, p.code, DB.stockOf(p.id)]), head: ['Product', 'Code', 'Stock'] }
  ];
  function printCard(i) {
    const c = CARDS[i], kp = document.querySelectorAll('#dash .kp')[i];
    const val = kp.querySelector('b').innerText, sub = kp.querySelector('small').innerText;
    const rows = c.list ? c.list() : monthEnds().map(c.six);
    printDoc({ title: c.t, sub: c.list ? 'As of ' + L.dt(DB.today()) : 'Last 6 months', html: `<div class="dbig">${esc(val)}</div><div class="bigs">${esc(sub)}</div><div class="howc"><b>How it is calculated:</b> ${esc(c.how)}</div>`, head: c.head, rows: rows.length ? rows : [c.head.map((h, k) => k ? '' : 'Nothing here')], num: c.head.map((h, k) => k > 0) });
  }
  function printChart() {
    const rng = +(L._rng || 30), rows = [];
    for (let i = rng - 1; i >= 0; i--) { const k = new Date(Date.now() - i * 864e5).toISOString().slice(0, 10), s = live().filter(x => x.date === k); if (s.length) rows.push([L.dt(k), s.length, f(s.reduce((a, x) => a + x.total, 0)), f(s.reduce((a, x) => a + x.profit, 0))]); }
    const svg = document.querySelector('#dash svg').outerHTML.replace(/width="100%" height="180"/, '');
    const tot = ['Total', rows.reduce((a, r) => a + r[1], 0), f(rows.reduce((a, r) => a + num(r[2]), 0)), f(rows.reduce((a, r) => a + num(r[3]), 0))];
    printDoc({ title: 'Sales per day', sub: 'Last ' + rng + ' days', html: `<div class="chartbox">${svg}</div>`, head: ['Date', 'Bills', 'Sales', 'Profit'], rows, total: tot, num: [0, 1, 1, 1] });
  }
  function downloadChart() {
    const svg = document.querySelector('#dash svg'), img = new Image(), c = document.createElement('canvas'); c.width = 1800; c.height = 360;
    img.onload = () => { const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height); const a = document.createElement('a'); a.href = c.toDataURL('image/png'); a.download = 'sales-per-day-' + DB.today() + '.png'; a.click(); };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg));
  }
  function dashButtons() {
    document.querySelectorAll('#dash .kp').forEach((k, i) => { if (!k.querySelector('.kpp')) k.insertAdjacentHTML('beforeend', `<button class="kpp" data-kpp="${i}" title="Print this card">🖨</button>`); });
    const svg = document.querySelector('#dash svg'); if (svg && !document.querySelector('.chbtns')) svg.insertAdjacentHTML('beforebegin', '<div class="chbtns"><button class="b" data-chp>🖨 Print chart</button><button class="b" data-chd>⬇ Download</button></div>');
  }
  document.addEventListener('click', e => {
    const k = e.target.closest('[data-kpp]'); if (k) { e.preventDefault(); e.stopImmediatePropagation(); return printCard(+k.dataset.kpp); }
    if (e.target.closest('[data-chp]')) { e.stopImmediatePropagation(); return printChart(); }
    if (e.target.closest('[data-chd]')) { e.stopImmediatePropagation(); return downloadChart(); }
  }, true);
  /* khata statement through the same letterhead */
  L.A['khata-print'] = id => { const p = DB.party(id), t = document.querySelector('#mb table.t'); const doc = tableDoc(t); doc.title = 'Khata statement · ' + p.name; doc.sub = p.type + (p.phone ? ' · ' + p.phone : '') + ' · Balance ' + f(DB.partyBalance(id)); doc.total = null; doc.serial = true; doc.summary = [['Entries', String(doc.rows.length)], ['Balance', f(DB.partyBalance(id))]]; printDoc(doc); };
  /* run after every render */
  const mo = new MutationObserver(() => { enhance(document.getElementById('page')); dashButtons(); if (document.body.dataset.route === 'settings/print') preview(); });
  mo.observe(document.getElementById('page'), { childList: true }); mo.observe(document.getElementById('dash'), { childList: true, subtree: false });
  enhance(document.getElementById('page')); dashButtons(); if (document.body.dataset.route === 'settings/print') { go('settings/print'); }
  return { printDoc, sheet, tableDoc, pdf, xlsx, printCard, printChart };
})();
