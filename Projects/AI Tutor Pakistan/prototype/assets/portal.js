/* Shared UI engine: helpers, CRUD tables with add/edit/delete, CSV export, print, modals, portal shell with hash routing. */
const H = {
  esc: s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])),
  rs: n => (n < 0 ? '-' : '') + 'Rs ' + Math.abs(Math.round(+n || 0)).toLocaleString('en-PK'),
  date: s => s ? new Date(s.length > 10 ? s : s + 'T00:00:00').toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—',
  stats: arr => `<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(190px,1fr))">${arr.map(([ic, v, l, bg, href]) => `<${href ? `a href="${href}"` : 'div'} class="card stat"><div class="ic" style="background:${bg || '#eef2ff'}">${ic}</div><div><b>${v}</b><small>${l}</small></div></${href ? 'a' : 'div'}>`).join('')}</div>`,
  tiles: arr => `<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(110px,1fr))">${arr.map(([v, l, c]) => `<div class="tile t-${c}"><b>${v}</b><small>${l}</small></div>`).join('')}</div>`,
  table: (cols, rows, opt = {}) => rows.length ? `<div class="card" style="padding:0"><div class="tw"><table><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c ?? ''}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>` : H.empty(opt.empty || 'Nothing here yet', opt.emptyIcon),
  empty: (t, ic = '📭', action = '') => `<div class="card empty"><div>${ic}</div><p><b>${t}</b></p>${action}</div>`,
  opts: (list, cur) => list.map(o => { const [v, l] = Array.isArray(o) ? o : [o, o]; return `<option value="${H.esc(v)}" ${String(v) === String(cur) ? 'selected' : ''}>${H.esc(l)}</option>`; }).join(''),
  bar: (pct, color) => `<div class="bar"><i style="width:${Math.min(100, Math.max(0, pct))}%;${color ? `background:${color}` : ''}"></i></div>`,
  pill: (t, k) => { k = k ?? ({ Present: '', P: '', Paid: '', Active: '', Approved: '', Published: '', Resolved: '', Done: '', Submitted: '', Returned: '', Absent: 'r', A: 'r', Unpaid: 'r', Rejected: 'r', Overdue: 'r', Inactive: 'g', Left: 'g', Leave: 'a', L: 'a', Partial: 'a', Pending: 'a', Scheduled: 'b', Issued: 'b', Open: 'a' }[t] ?? 'g'); return `<span class="pill ${k}">${H.esc(t)}</span>`; },
  cal: (marks = {}, ym = MONTH, legend = true) => {
    const [y, m] = ym.split('-').map(Number), days = new Date(y, m, 0).getDate(), start = (new Date(y, m - 1, 1).getDay() + 6) % 7;
    let h = ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(d => `<div class="h">${d}</div>`).join('');
    for (let i = 0; i < start; i++) h += '<div class="e"></div>';
    for (let d = 1; d <= days; d++) { const k = `${ym}-${pad(d)}`, mk = marks[k] || {}; h += `<div class="${mk.c || ''} ${k === TODAY ? 't' : ''}" title="${H.esc(mk.tip || '')}">${d}${mk.icons ? `<small style="display:block;font-size:10px;line-height:1">${mk.icons}</small>` : ''}</div>`; }
    return `<div class="cal">${h}</div>${legend ? '<p class="hint" style="margin:8px 0 0">🟩 Present · 🟥 Absent · 🟨 Leave · 📒 Homework · 📝 Exam · 📣 Concern</p>' : ''}`;
  },
  csv(name, cols, rows) { const strip = s => String(s ?? '').replace(/<[^>]+>/g, '').replace(/"/g, '""'); const t = [cols, ...rows].map(r => r.map(c => `"${strip(c)}"`).join(',')).join('\n'); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + t], { type: 'text/csv' })); a.download = name + '.csv'; a.click(); toast('CSV downloaded'); },
};
function toast(msg) { let t = document.querySelector('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); } t.textContent = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2400); }
function closeModal() { const m = document.querySelector('.modal'); if (m) m.classList.remove('show'); }
function modal(html, wide) { let m = document.querySelector('.modal'); if (!m) { m = document.createElement('div'); m.className = 'modal'; m.onclick = e => { if (e.target === m) closeModal(); }; document.body.appendChild(m); } m.innerHTML = `<div class="card" style="${wide ? 'max-width:860px' : ''}"><button class="btn o sm" style="float:right" onclick="closeModal()">✕</button>${html}</div>`; m.classList.add('show'); return m; }
function confirmBox(text, onYes) { modal(`<h3 style="margin-top:0">Are you sure?</h3><p>${text}</p><div style="display:flex;gap:10px;justify-content:flex-end"><button class="btn o" onclick="closeModal()">Cancel</button><button class="btn red" id="cfy">Yes, continue</button></div>`); document.getElementById('cfy').onclick = () => { closeModal(); onYes(); }; }
function printHTML(title, body) { const w = window.open('', '_blank'); if (!w) return toast('Allow pop-ups to print'); w.document.write(`<!DOCTYPE html><html><head><title>${H.esc(title)}</title><link rel="stylesheet" href="assets/app.css"><style>body{background:#fff;padding:24px}.noprint{margin-bottom:16px}@media print{.noprint{display:none}}</style></head><body><div class="noprint"><button class="btn" onclick="print()">🖨️ Print / Save as PDF</button></div><div style="text-align:center;margin-bottom:16px"><h2 style="margin:0">${H.esc(DB.d.school.name)}</h2><small class="hint">${H.esc(DB.d.school.address)} · ${H.esc(DB.d.school.phone)}</small><h3>${H.esc(title)}</h3></div>${body}</body></html>`); w.document.close(); }

/* ---------- form builder ----------
   field: {k, label, type: text|number|date|time|email|tel|select|area|password|checkbox, options, req, min, max, pattern, ph, def} */
function fieldHTML(f, v) {
  v = v ?? f.def ?? '';
  const a = `name="${f.k}" ${f.req ? 'required' : ''} ${f.min != null ? `min="${f.min}"` : ''} ${f.max != null ? `max="${f.max}"` : ''} ${f.pattern ? `pattern="${f.pattern}"` : ''} placeholder="${H.esc(f.ph || '')}"`;
  const inp = f.type === 'select' ? `<select ${a}>${f.req ? '<option value="">Select…</option>' : ''}${H.opts(typeof f.options === 'function' ? f.options() : f.options, v)}</select>`
    : f.type === 'area' ? `<textarea ${a} rows="${f.rows || 3}">${H.esc(v)}</textarea>`
    : f.type === 'checkbox' ? `<input type="checkbox" name="${f.k}" style="width:auto" ${v ? 'checked' : ''}>`
    : `<input type="${f.type || 'text'}" ${a} value="${H.esc(v)}">`;
  return `<div style="${f.full || f.type === 'area' ? 'grid-column:1/-1' : ''}"><label>${f.label}${f.req ? ' *' : ''}</label>${inp}${f.help ? `<small class="hint">${f.help}</small>` : ''}</div>`;
}
function formHTML(fields, vals = {}, btn = 'Save', id = 'frm') { return `<form id="${id}" novalidate><div class="grid g2">${fields.map(f => fieldHTML(f, vals[f.k])).join('')}</div><p class="err" data-err></p><div style="margin-top:14px;display:flex;gap:10px"><button class="btn">${btn}</button></div></form>`; }
function readForm(form, fields) {
  const out = {}, err = form.querySelector('[data-err]'); err.textContent = '';
  for (const f of fields) {
    const el = form.elements[f.k]; let v = f.type === 'checkbox' ? el.checked : el.value.trim();
    if (f.req && (v === '' || v == null)) { err.textContent = `“${f.label}” is required.`; el.focus(); return null; }
    if (f.type === 'number' && v !== '') { v = +v; if (isNaN(v) || (f.min != null && v < f.min) || (f.max != null && v > f.max)) { err.textContent = `“${f.label}” must be a number${f.min != null ? ' from ' + f.min : ''}${f.max != null ? ' to ' + f.max : ''}.`; el.focus(); return null; } }
    if (f.type === 'email' && v && !/^\S+@\S+\.\S+$/.test(v)) { err.textContent = 'Enter a valid email.'; el.focus(); return null; }
    if (f.type === 'tel' && v && !/^0\d{2,3}-?\d{7,8}$/.test(v)) { err.textContent = 'Phone should look like 03XX-XXXXXXX.'; el.focus(); return null; }
    out[f.k] = v;
  }
  return out;
}
function bindForm(id, fields, onSave) { const form = document.getElementById(id); form.onsubmit = e => { e.preventDefault(); const v = readForm(form, fields); if (v) onSave(v, form); }; }
function formModal(title, fields, vals, onSave, btn = 'Save') { modal(`<h3 style="margin-top:0">${title}</h3>` + formHTML(fields, vals, btn, 'mfrm')); bindForm('mfrm', fields, v => { if (onSave(v) !== false) closeModal(); }); }

/* ---------- CRUD table ----------
   spec: {coll, title, cols:[[label, row=>html, row=>csvText?]], fields, rows?:()=>[], filters?:[{label, options, test(row,val)}], add?:true, edit?, del?, actions?: row=>html, before?: row=>row, stats?:()=>html, top?:()=>html, empty} */
const CRUD = {};
function crud(id, spec) {
  CRUD[id] = spec;
  return () => {
    const st = spec._state || (spec._state = { q: '', f: {} });
    let rows = (spec.rows ? spec.rows() : DB.get(spec.coll)).slice();
    (spec.filters || []).forEach((f, i) => { const v = st.f[i]; if (v) rows = rows.filter(r => f.test(r, v)); });
    if (st.q) rows = rows.filter(r => spec.cols.map(c => String(c[1](r)).replace(/<[^>]+>/g, '')).join(' ').toLowerCase().includes(st.q.toLowerCase()));
    const can = k => spec[k] !== false && (k !== 'add' || spec.fields);
    const head = `${spec.stats ? spec.stats() + '<div style="height:14px"></div>' : ''}${spec.top ? spec.top() : ''}<div class="toolbar"><input placeholder="Search…" value="${H.esc(st.q)}" oninput="CRUD['${id}']._state.q=this.value;clearTimeout(window._qt);window._qt=setTimeout(()=>{rerender();const i=document.querySelector('.toolbar input');i.focus();i.setSelectionRange(99,99)},250)">${(spec.filters || []).map((f, i) => `<select onchange="CRUD['${id}']._state.f[${i}]=this.value;rerender()"><option value="">${f.label}</option>${H.opts(typeof f.options === 'function' ? f.options() : f.options, st.f[i])}</select>`).join('')}${can('add') && spec.fields ? `<button class="btn" onclick="crudEdit('${id}')">+ ${spec.addLabel || 'Add'}</button>` : ''}<button class="btn o" title="Export CSV" onclick="crudCSV('${id}')">⬇ CSV</button><button class="btn o" title="Print" onclick="crudPrint('${id}')">🖨️</button></div>`;
    const cols = spec.cols.map(c => c[0]).concat(spec.fields || spec.actions ? [''] : []);
    const body = rows.map(r => spec.cols.map(c => c[1](r)).concat(spec.fields || spec.actions ? [`<div style="display:flex;gap:6px;justify-content:flex-end;flex-wrap:wrap">${spec.actions ? spec.actions(r) : ''}${spec.fields && spec.edit !== false ? `<button class="btn o sm" onclick="crudEdit('${id}','${r.id}')">Edit</button>` : ''}${spec.fields && spec.del !== false ? `<button class="btn o sm" style="color:var(--red);border-color:#f3b4b4" onclick="crudDel('${id}','${r.id}')">Delete</button>` : ''}</div>`] : []));
    spec._last = { cols: spec.cols.map(c => c[0]), rows: rows.map(r => spec.cols.map(c => c[2] ? c[2](r) : c[1](r))) };
    return head + `<p class="hint" style="margin:0 0 8px">${rows.length} record${rows.length === 1 ? '' : 's'}</p>` + H.table(cols, body, { empty: spec.empty || 'No records yet. Use “+ Add” to create one.' });
  };
}
function crudEdit(id, rid) { const s = CRUD[id], row = rid ? DB.find(s.coll, rid) : null; formModal((row ? 'Edit ' : 'Add ') + (s.title || 'record'), s.fields, row || {}, v => { if (s.validate) { const e = s.validate(v, row); if (e) { document.querySelector('#mfrm [data-err]').textContent = e; return false; } } if (s.before) v = s.before(v, row); if (row) DB.update(s.coll, rid, v); else DB.add(s.coll, v); if (s.after) s.after(v, row); toast(row ? 'Saved' : 'Added'); rerender(); }); }
function crudDel(id, rid) { const s = CRUD[id]; confirmBox('This record will be deleted.', () => { DB.remove(s.coll, rid); toast('Deleted'); rerender(); }); }
function crudCSV(id) { const s = CRUD[id]; H.csv((s.title || id).replace(/\s+/g, '-'), s._last.cols, s._last.rows); }
function crudPrint(id) { const s = CRUD[id]; printHTML(s.title ? s.title + ' list' : id, H.table(s._last.cols, s._last.rows)); }

/* ---------- portal shell ---------- */
let rerender = () => {};
function bootPortal(P) {
  document.documentElement.style.setProperty('--accent', P.accent);
  document.documentElement.style.setProperty('--accentbg', P.accentbg);
  const pages = {}; P.groups.forEach(g => g.items.forEach(it => pages[it.id] = { ...it, group: g.g }));
  const first = P.groups[0].items[0].id;
  document.body.innerHTML = `<div class="shell">
   <aside class="side" id="side"><div class="brand"><div class="logo">${P.logo || '🏫'}</div><div><b>${H.esc(DB.d.school.name)}</b><small>${H.esc(P.sub)}</small></div></div>
   <nav class="nav"><input class="nsearch" placeholder="🔍 Search menu…" oninput="navSearch(this.value)">${P.groups.map(g => `<details class="ng" open><summary>${g.g}</summary>${g.items.map(it => `<a href="#${it.id}" data-id="${it.id}"><span>${it.icon || '•'}</span>${it.label}<span class="badge" data-badge="${it.id}" hidden></span></a>`).join('')}</details>`).join('')}</nav>
   <div class="me"><div class="av">${H.esc(P.user[0])}</div><div style="flex:1;min-width:0"><b style="font-size:13px">${H.esc(P.user)}</b><br><small class="hint">${H.esc(P.role)}</small></div><button class="btn o sm" onclick="Auth.logout()">Logout</button></div></aside>
   <div class="main"><div class="top"><div style="display:flex;gap:10px;align-items:center"><button class="burger" onclick="side.classList.toggle('open')" aria-label="Menu">☰</button><h1 id="ttl"></h1></div><div style="display:flex;gap:10px;align-items:center" id="topr"></div></div><div class="content" id="view"></div></div></div>
   <button class="aifab" onclick="aiHelp()" title="Help assistant"><img src="assets/icon-192x192.png" alt="AI help"></button>`;
  function go() {
    const id = location.hash.slice(1).split('/')[0] || first, pg = pages[id] || pages[first];
    document.querySelectorAll('.nav a').forEach(a => a.classList.toggle('on', a.dataset.id === pg.id));
    ttl.textContent = pg.label; document.title = pg.label + ' · ' + P.title;
    topr.innerHTML = (P.topRight ? P.topRight() : '') + `<span class="hint">${new Date().toLocaleDateString('en-GB', { weekday: 'long', day: '2-digit', month: 'short', year: 'numeric' })}</span>`;
    try { view.innerHTML = typeof pg.render === 'function' ? pg.render(location.hash.split('/')[1]) : pg.render; if (pg.after) pg.after(); } catch (e) { console.error(e); view.innerHTML = H.empty('Something went wrong on this page: ' + H.esc(e.message), '⚠️'); }
    Object.entries(P.badges ? P.badges() : {}).forEach(([k, n]) => { const b = document.querySelector(`[data-badge="${k}"]`); if (b) { b.textContent = n; b.hidden = !n; } });
    side.classList.remove('open');
  }
  rerender = () => { const y = scrollY; go(); scrollTo(0, y); };
  window.addEventListener('hashchange', () => { if (window.stopCamera) stopCamera(); go(); scrollTo(0, 0); });
  go();
}
function navSearch(q) { q = q.toLowerCase(); document.querySelectorAll('.ng').forEach(g => { let any = false; g.querySelectorAll('a').forEach(a => { const m = a.textContent.toLowerCase().includes(q); a.style.display = m ? '' : 'none'; any = any || m; }); g.style.display = any ? '' : 'none'; if (q) g.open = true; }); }
function aiHelp() { modal(`<h3 style="margin-top:0">🤖 Help assistant</h3><p class="hint">Ask how to do something in this panel.</p><div id="hlog" style="max-height:260px;overflow:auto"></div><form class="toolbar" onsubmit="event.preventDefault();const q=this.q.value.trim();if(!q)return;hlog.insertAdjacentHTML('beforeend','<p><b>You:</b> '+H.esc(q)+'</p><p><b>Assistant:</b> '+helpAnswer(q)+'</p>');this.reset()"><input name="q" placeholder="e.g. how do I collect fee?"><button class="btn">Ask</button></form>`); }
function helpAnswer(q) { q = q.toLowerCase(); const A = [[/fee|voucher|collect/, 'Open <b>Fee Management → Fee Collection</b>, find the student and press <b>Collect</b>. A receipt opens for printing.'], [/attend/, 'Open <b>Attendance → Mark Attendance</b>, pick the class and date, tap P/A/L and press <b>Save</b>. Parents see it at once.'], [/paper|test/, 'Use <b>AI Tools → Paper Generator</b>: pick class, subject and counts, then <b>Generate</b>. You can print it or assign it to a class.'], [/student|admission/, 'Use <b>Manage → Students → + Add</b>, or approve online applications under <b>Website → Admissions</b>.'], [/leave/, 'Leave requests from parents appear under <b>Communication → Student Leaves</b>, where you can approve or reject them.'], [/password/, 'Use <b>Forgot password</b> on the login page, or ask the admin to reset it in <b>Settings → User Management</b>.']]; const hit = A.find(a => a[0].test(q)); return hit ? hit[1] : 'Try the menu search at the top of the sidebar: type a word like “fee”, “exam” or “bus”.'; }

/* ---------- camera / QR scanner (shared by gate + bus) ---------- */
let camStream = null;
async function startCamera(videoId, onCode) {
  const v = document.getElementById(videoId);
  try { camStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }); } catch (e) { toast('Camera not available here. Use manual entry.'); return; }
  v.srcObject = camStream; await v.play();
  if (!('BarcodeDetector' in window)) { toast('This browser cannot read QR codes. Use manual entry.'); return; }
  const det = new BarcodeDetector({ formats: ['qr_code'] });
  const loop = async () => { if (!camStream) return; try { const c = await det.detect(v); if (c[0]) { onCode(c[0].rawValue); await new Promise(r => setTimeout(r, 1500)); } } catch (e) { } requestAnimationFrame(loop); }; loop();
}
function stopCamera() { if (camStream) { camStream.getTracks().forEach(t => t.stop()); camStream = null; } }
window.addEventListener('pagehide', stopCamera);
document.addEventListener('visibilitychange', () => { if (document.hidden) stopCamera(); });

/* ---------- lightweight QR-style badge (visual ID pattern derived from the code; scanning uses manual entry fallback) ---------- */
function qrSVG(text, size = 120) { let h = 0; for (const c of text) h = (h * 31 + c.charCodeAt(0)) >>> 0; const n = 21, cell = size / n; let s = ''; const fin = (x, y) => `<rect x="${x * cell}" y="${y * cell}" width="${7 * cell}" height="${7 * cell}" fill="#111"/><rect x="${(x + 1) * cell}" y="${(y + 1) * cell}" width="${5 * cell}" height="${5 * cell}" fill="#fff"/><rect x="${(x + 2) * cell}" y="${(y + 2) * cell}" width="${3 * cell}" height="${3 * cell}" fill="#111"/>`; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { if ((x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12)) continue; h = (h * 1103515245 + 12345) >>> 0; if (h & 0x10000) s += `<rect x="${x * cell}" y="${y * cell}" width="${cell}" height="${cell}" fill="#111"/>`; } return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="background:#fff">${s}${fin(0, 0)}${fin(14, 0)}${fin(0, 14)}</svg>`; }

/* ---------- AI paper / notes generator (offline question bank) ---------- */
const QBANK = {
  Physics: { mcq: [['SI unit of force is', ['Newton', 'Joule', 'Watt', 'Pascal']], ['Rate of change of velocity is', ['Acceleration', 'Speed', 'Momentum', 'Force']], ['Which is a vector quantity?', ['Velocity', 'Mass', 'Time', 'Speed']], ['1 kWh equals', ['3.6 MJ', '1000 J', '3600 J', '36 kJ']], ['Inertia depends on', ['Mass', 'Velocity', 'Force', 'Volume']], ['Unit of momentum is', ['kg m/s', 'N/m', 'J/s', 'kg/m']], ['g on Earth is about', ['9.8 m/s²', '8.9 m/s²', '10.8 m/s²', '1.6 m/s²']], ['Work is zero when angle is', ['90°', '0°', '45°', '180°']]], short: ['Define displacement and give its unit.', 'State Newton\'s second law of motion.', 'Differentiate between mass and weight.', 'What is the principle of moments?', 'Define power. Write its SI unit.', 'Why does a moving bus passenger fall forward when it stops suddenly?', 'What is meant by terminal velocity?', 'State the law of conservation of momentum.'], long: ['Derive the three equations of motion graphically.', 'Explain the law of conservation of energy with examples.', 'Describe the factors affecting friction and ways to reduce it.', 'Explain uniform circular motion and derive the formula for centripetal force.'] },
  Chemistry: { mcq: [['Atomic number of carbon is', ['6', '12', '8', '14']], ['pH of pure water is', ['7', '0', '14', '1']], ['NaCl is formed by', ['Ionic bond', 'Covalent bond', 'Metallic bond', 'Hydrogen bond']], ['Avogadro number is', ['6.02×10²³', '3.0×10⁸', '9.8', '1.6×10⁻¹⁹']], ['Most electronegative element', ['Fluorine', 'Oxygen', 'Chlorine', 'Nitrogen']], ['Formula of water', ['H₂O', 'HO₂', 'H₂O₂', 'OH']]], short: ['Define mole.', 'What is an isotope? Give an example.', 'Differentiate between ionic and covalent bonds.', 'What is a catalyst?', 'Define oxidation and reduction.', 'What are alloys?'], long: ['Explain the structure of an atom according to Rutherford.', 'Describe the periodic trends of atomic size and ionization energy.', 'Explain the types of chemical bonds with examples.'] },
  Mathematics: { mcq: [['√144 =', ['12', '14', '11', '13']], ['Slope of y = 3x + 2 is', ['3', '2', '1/3', '5']], ['Sum of angles of a triangle', ['180°', '360°', '90°', '270°']], ['(a+b)² =', ['a²+2ab+b²', 'a²+b²', 'a²−2ab+b²', '2a+2b']], ['log₁₀ 100 =', ['2', '10', '1', '100']], ['Value of π ≈', ['3.1416', '2.718', '1.414', '1.732']]], short: ['Solve: 2x + 5 = 17.', 'Factorize x² − 9.', 'Find the HCF of 24 and 36.', 'Find the area of a circle of radius 7 cm.', 'Simplify (x³)(x⁴).', 'Find the distance between (1,2) and (4,6).'], long: ['Solve the quadratic equation x² − 5x + 6 = 0 by factorization and by formula.', 'Prove that the sum of angles of a triangle is 180°.', 'Solve simultaneous equations 2x + y = 7, x − y = 2 graphically.'] },
  English: { mcq: [['Plural of “child” is', ['Children', 'Childs', 'Childes', 'Childrens']], ['Past tense of “go”', ['Went', 'Gone', 'Goes', 'Going']], ['Synonym of “happy”', ['Joyful', 'Sad', 'Angry', 'Tired']], ['Antonym of “ancient”', ['Modern', 'Old', 'Historic', 'Aged']], ['Choose the noun', ['Honesty', 'Quickly', 'Beautiful', 'Run']]], short: ['Use “in spite of” in a sentence.', 'Change into passive voice: She writes a letter.', 'Write the summary of the poem in 3 lines.', 'Correct the sentence: He do not like tea.', 'Write a short note on your favourite book.'], long: ['Write an essay on “The Importance of Education”.', 'Write a letter to your friend about your summer vacation.', 'Write a story ending with “honesty is the best policy”.'] },
};
['Biology', 'Computer Science', 'Urdu', 'General Science', 'Islamiat'].forEach(s => QBANK[s] = { mcq: [[`Basic concept check (${s}) 1`, ['Option A', 'Option B', 'Option C', 'Option D']], [`Basic concept check (${s}) 2`, ['Option A', 'Option B', 'Option C', 'Option D']], [`Basic concept check (${s}) 3`, ['Option A', 'Option B', 'Option C', 'Option D']]], short: [`Define the key term from Chapter 1 of ${s}.`, `Write two examples from Chapter 2 of ${s}.`, `Explain the main idea of Chapter 3 of ${s}.`], long: [`Explain Chapter 1 of ${s} in detail.`, `Describe the main topic of Chapter 2 of ${s} with examples.`] });
function shuffle(a, seed = Date.now()) { a = a.slice(); let s = seed % 2147483647; for (let i = a.length - 1; i > 0; i--) { s = s * 16807 % 2147483647; const j = s % (i + 1);[a[i], a[j]] = [a[j], a[i]]; } return a; }
function makePaper({ subject, mcq = 5, short = 4, long = 2, title }) {
  const b = QBANK[subject] || QBANK.Physics; const seed = Date.now();
  const M = shuffle(b.mcq, seed).slice(0, mcq).map(([q, o]) => ({ q, o: shuffle(o, seed + 7), a: o[0] }));
  const S = shuffle(b.short, seed).slice(0, short), L = shuffle(b.long, seed).slice(0, long);
  return { subject, title: title || subject + ' test', mcq: M, short: S, long: L, total: M.length + S.length * 2 + L.length * 5 };
}
function paperHTML(p, withKey) { return `<p><b>Subject:</b> ${H.esc(p.subject)} &nbsp; <b>Total marks:</b> ${p.total} &nbsp; <b>Time:</b> ${Math.max(20, p.total * 2)} min</p>${p.mcq.length ? `<h4>Section A: MCQs (1 mark each)</h4><ol>${p.mcq.map(m => `<li>${H.esc(m.q)}<br>${m.o.map((o, i) => `(${'abcd'[i]}) ${H.esc(o)}`).join(' &nbsp; ')}${withKey ? ` <b style="color:var(--green)">✓ ${H.esc(m.a)}</b>` : ''}</li>`).join('')}</ol>` : ''}${p.short.length ? `<h4>Section B: Short questions (2 marks each)</h4><ol>${p.short.map(s => `<li>${H.esc(s)}</li>`).join('')}</ol>` : ''}${p.long.length ? `<h4>Section C: Long questions (5 marks each)</h4><ol>${p.long.map(s => `<li>${H.esc(s)}</li>`).join('')}</ol>` : ''}`; }
