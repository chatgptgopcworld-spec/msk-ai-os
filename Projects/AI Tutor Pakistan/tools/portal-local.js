/* portal-local.js: makes the captured (static) portal pages work without the PHP server.
   Every form submit is handled in the browser and saved in localStorage, then re-applied on each visit:
   - filters (GET forms) hide/show table rows
   - row actions (delete, deactivate, activate, approve, reject, publish, reset password) change that row
   - add/record/create forms add a row to the page's main table
   - save/update/settings forms keep their values
   Server AJAX calls get an empty "ok" reply so pages don't break. */
(function () {
  // the copy may live in a sub-folder (e.g. WordPress /portal-copy/): BASE is that folder, '' at a site root
  const BASE = new URL('..', document.currentScript ? document.currentScript.src : location.href).pathname.replace(/\/$/, '');
  const strip = p => BASE && p.startsWith(BASE + '/') ? p.slice(BASE.length) : p;
  window.ATP_BASE = BASE;
  // root paths in the captured pages (/uploads/..., /pwa/...) -> inside BASE when the copy lives in a sub-folder
  const fixUrl = u => (BASE && typeof u === 'string' && u[0] === '/' && u[1] !== '/' && !u.startsWith(BASE + '/')) ? BASE + u : u;
  if (BASE) {
    const fixEl = el => { for (const at of ['src', 'href', 'action', 'poster']) { const v = el.getAttribute && el.getAttribute(at); if (v && fixUrl(v) !== v) el.setAttribute(at, fixUrl(v)); } };
    new MutationObserver(ms => ms.forEach(m => { if (m.type === 'attributes') fixEl(m.target); else m.addedNodes.forEach(n => { if (n.nodeType === 1) { fixEl(n); n.querySelectorAll && n.querySelectorAll('[src],[href],[action],[poster]').forEach(fixEl); } }); }))
      .observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['src', 'href', 'action', 'poster'] });
    const xo = XMLHttpRequest.prototype.open; XMLHttpRequest.prototype.open = function (m, u, ...r) { return xo.call(this, m, fixUrl(String(u)), ...r); };
  }
  const PAGE = strip(location.pathname);
  // a link with a query (e.g. ?child=89) -> the captured page for that query
  if (location.search) {
    const q = [...new URLSearchParams(location.search)].filter(([, v]) => v !== '').sort((a, b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : (a[1] < b[1] ? -1 : 1));
    const f = ((window.ATP_VARIANTS || {})[PAGE] || {})[new URLSearchParams(q).toString()];
    if (f && f !== PAGE) { location.replace(BASE + f + location.hash); return; }
  }
  const KEY = 'atp_portal_ops';
  const all = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  const ops = () => all()[PAGE] || [];
  const push = op => { const a = all(); (a[PAGE] = a[PAGE] || []).push(op); localStorage.setItem(KEY, JSON.stringify(a)); };
  const txt = el => (el ? el.textContent.replace(/\s+/g, ' ').trim() : '');

  /* ---------- toast in the app's own colours ---------- */
  function toast(msg, ok = true) {
    const t = document.createElement('div');
    t.textContent = msg;
    t.style.cssText = `position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:99999;padding:.7rem 1.1rem;border-radius:10px;font:600 .85rem 'Plus Jakarta Sans',sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.15);background:${ok ? '#ECFDF5' : '#FEF2F2'};color:${ok ? '#047857' : '#DC2626'};border:1px solid ${ok ? '#A7F3D0' : '#FECACA'}`;
    document.body.appendChild(t); setTimeout(() => t.remove(), 2600);
  }

  /* ---------- AJAX endpoints: answer locally ---------- */
  const realFetch = window.fetch.bind(window);
  // a site URL (/teacher/school/pages/x.html) -> the live URL key (/school/pages/x.php?sorted-query)
  function liveKey(u) {
    const x = new URL(u, location.href);
    let path = strip(x.pathname);
    if (window.ATP_ROLE && path.startsWith('/' + window.ATP_ROLE + '/')) path = path.slice(window.ATP_ROLE.length + 1);
    path = path.replace(/\.html$/, '.php');
    const q = [...x.searchParams.entries()].filter(([, v]) => v !== '').sort((a, b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] < b[1] ? -1 : 1);
    return path + '?' + new URLSearchParams(q).toString();
  }
  window.fetch = function (u, o) {
    if (typeof u === 'string') u = fixUrl(u);
    const s = String(u && u.url || u);
    const method = String((o && o.method) || (u && u.method) || 'GET').toUpperCase();
    const isServer = /\.php(\?|$)|^\?ajax|ajax=|ajax_action=/.test(s) || /aitutorpk\.com/.test(s);
    // any other POST from a page goes to its PHP server (external sites excepted)
    const isPost = method !== 'GET' && !/^https?:\/\/(?!(www\.)?aitutorpk)/.test(s);
    if (isServer || isPost) {
      const rec = method === 'GET' && (window.ATP_AJAX || {})[liveKey(s.replace(/^https?:\/\/(www\.)?aitutorpk\.com/, location.origin + BASE + '/' + (window.ATP_ROLE || '')))];
      let rec2 = rec || null;
      if (rec2 == null && method === 'POST' && o && typeof o.body === 'string') {
        const q = [...new URLSearchParams(o.body)].filter(([, v]) => v !== '').sort((a, b) => a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : (a[1] < b[1] ? -1 : 1));
        rec2 = (window.ATP_AJAX || {})['POST?' + new URLSearchParams(q).toString()];
      }
      const body = rec2 != null ? rec2 : JSON.stringify({ success: true, status: 'ok', data: [], students: [], items: [], message: 'Saved' });
      return Promise.resolve(new Response(body, { status: 200, headers: { 'Content-Type': 'application/json' } }));
    }
    return realFetch(u, o);
  };

  /* ---------- helpers ---------- */
  function rowOf(form) { if (form.tagName === 'FORM' && form.querySelectorAll('tbody tr').length > 1) return null; return form.closest('tr') || form.closest('.card, .item-card, .list-item, li, [class*="-card"]'); }
  function idOf(form) {
    const h = [...form.querySelectorAll('input[type=hidden]')].find(i => /(^|_)id$|_ids?\[?\]?$|^id$/.test(i.name) && i.value);
    return h ? { name: h.name, value: h.value } : null;
  }
  function findRow(id) {
    const all = [...document.querySelectorAll(`input[name="${CSS.escape(id.name)}"][value="${CSS.escape(id.value)}"]`)];
    const i = all.find(x => x.closest('tr')) || all[0];
    return i && (i.closest('tr') || rowOf(i.form || i));
  }
  function setBadge(row, label, cls) {
    if (!row) return;
    const b = row.querySelector('.badge, [class*="badge"], .status, .pill');
    if (b) { b.textContent = label; if (cls) b.className = b.className.replace(/badge-\w+/g, '') + ' ' + cls; }
    else row.style.opacity = label === 'Inactive' ? .55 : '';
  }
  function closeModal(form) {
    const chain = []; for (let p = form; p && p !== document.body; p = p.parentElement) if (p.matches('.modal, .modal-overlay, .modal-bg, [class*="modal"], [id*="odal"], .overlay, .drawer, dialog')) chain.push(p);
    if (!chain.length) return;
    const m = chain.find(p => getComputedStyle(p).position === 'fixed') || chain[chain.length - 1];
    if (m.tagName === 'DIALOG' && m.close) return m.close();
    if (m.id) for (const fn of ['closeModal', 'hideModal', 'closeDrawer']) if (typeof window[fn] === 'function') { try { window[fn](m.id); } catch (e) {} }
    m.classList.remove('show', 'active', 'open', 'visible');
    if (getComputedStyle(m).display !== 'none' && getComputedStyle(m).visibility !== 'hidden') m.style.display = 'none';
  }
  // re-opening a modal we hid inline: clear our inline display when the page tries to show it again
  new MutationObserver(ms => ms.forEach(m => { const el = m.target; if (el.style && el.style.display === 'none' && /show|active|open|visible/.test(el.className)) el.style.display = ''; }))
    .observe(document.documentElement, { attributes: true, attributeFilter: ['class'], subtree: true });

  function fieldLabel(el) {
    const g = el.closest('.form-group, .field, label, div');
    const l = (el.id && document.querySelector(`label[for="${el.id}"]`)) || (g && g.querySelector('label'));
    return (txt(l) || el.name || '').replace(/\*/g, '').toLowerCase();
  }
  function shown(el) {
    if (el.tagName === 'SELECT') return el.selectedIndex >= 0 ? txt(el.options[el.selectedIndex]) : '';
    if (el.type === 'checkbox' || el.type === 'radio') return el.checked ? (el.value === 'on' ? 'Yes' : el.value) : '';
    return el.value;
  }
  function mainTable(form) {
    const tables = [...document.querySelectorAll('table')].filter(t => t.tBodies[0] && !form.contains(t));
    return tables.sort((a, b) => b.tBodies[0].rows.length - a.tBodies[0].rows.length)[0];
  }
  function addRow(form, values) {
    const table = mainTable(form); if (!table) return false;
    const heads = [...table.querySelectorAll('thead th')].map(th => txt(th).toLowerCase());
    const tpl = table.tBodies[0].rows[0];
    const tr = document.createElement('tr'); tr.dataset.local = '1';
    heads.forEach((h, i) => {
      const td = document.createElement('td');
      if (tpl && tpl.cells[i]) td.style.cssText = tpl.cells[i].style.cssText;
      const GENERIC = /^(name|the|and|no|number|of|for)$/;
      const words = h.split(/[^a-z]+/).filter(w => w.length > 2 && !GENERIC.test(w));
      const score = v => words.filter(w => v.label.includes(w)).length;
      let hit = null;
      if (words.length) { const c = values.filter(v => !v.used && score(v) > 0).sort((a, b) => score(b) - score(a)); hit = c[0] || null; }
      else if (/name|student|title/.test(h)) hit = values.find(v => !v.used && /name|title/.test(v.label)) || null;
      if (!hit && h && (i === 0 || /^(student|name|title|item|head|book|subject)$/.test(h.trim()))) hit = values.find(v => !v.used && /name|title|student|head|item/.test(v.label)) || null;
      if (hit) hit.used = true;
      if (/action/.test(h)) td.innerHTML = '<span style="font-size:.75rem;color:#64748B">Saved</span>';
      else if (/status/.test(h)) td.innerHTML = '<span class="badge badge-active">Active</span>';
      else if (/date|joined|created/.test(h) && !hit) td.textContent = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: '2-digit' });
      else td.textContent = hit ? hit.value : (h === '' || h === '#' ? '' : '—');
      tr.appendChild(td);
    });
    if (!heads.length) values.slice(0, 6).forEach(v => { const td = document.createElement('td'); td.textContent = v.value; tr.appendChild(td); });
    table.tBodies[0].prepend(tr);
    const empty = table.closest('section, .card, div') && table.closest('section, .card, div').querySelector('.empty-state, .empty');
    if (empty) empty.style.display = 'none';
    return true;
  }

  /* ---------- apply one saved op ---------- */
  function apply(op, form) {
    if (op.t === 'row') {
      const row = form ? (form.closest('tr') || rowOf(form)) : findRow(op.id);
      if (!row) return;
      if (/delete|remove|unassign/.test(op.a)) row.remove();
      else if (/deactivate|disable|suspend|block/.test(op.a)) setBadge(row, 'Inactive', 'badge-inactive');
      else if (/^activate|enable|restore|unblock/.test(op.a)) setBadge(row, 'Active', 'badge-active');
      else if (/approve|accept/.test(op.a)) setBadge(row, 'Approved', 'badge-active');
      else if (/reject|decline/.test(op.a)) setBadge(row, 'Rejected', 'badge-inactive');
      else if (/publish/.test(op.a)) setBadge(row, 'Published', 'badge-active');
      else if (/paid|pay|collect/.test(op.a)) setBadge(row, 'Paid', 'badge-active');
    } else if (op.t === 'bulk') {
      op.ids.forEach(v => { const c = document.querySelector(`input[type=checkbox][value="${CSS.escape(v)}"]`); const r = c && c.closest('tr'); if (r) r.remove(); });
    } else if (op.t === 'add') {
      const f = form || document.forms[op.fi]; if (f) addRow(f, op.values);
    } else if (op.t === 'save') {
      const f = form || document.forms[op.fi]; if (!f) return;
      Object.entries(op.fields).forEach(([n, v]) => {
        f.querySelectorAll(`[name="${CSS.escape(n)}"]`).forEach(el => {
          if (el.type === 'checkbox' || el.type === 'radio') el.checked = [].concat(v).includes(el.value);
          else if (el.type !== 'file' && el.type !== 'hidden') el.value = Array.isArray(v) ? v[0] : v;
        });
      });
    }
  }

  /* ---------- filters (GET forms) ---------- */
  const norm = v => v.toLowerCase().replace(/\s*-\s*/g, '-').replace(/\s+/g, ' ');
  function variantFor(form) {
    const V = window.ATP_VARIANTS || {};
    const path = strip(new URL(form.getAttribute('action') || location.pathname, location.href).pathname);
    const table = V[path]; if (!table) return null;
    const mine = [...new FormData(form).entries()].filter(([, v]) => typeof v === 'string' && v !== '');
    const has = new Set(mine.map(([k, v]) => k + '=' + v));
    let best = null, size = -1;
    for (const [q, file] of Object.entries(table)) {
      const pairs = [...new URLSearchParams(q).entries()];
      if (pairs.every(([k, v]) => has.has(k + '=' + v)) && pairs.length > size) { best = file; size = pairs.length; }
    }
    // only jump when the chosen variant reflects something the user picked
    return size > 0 ? best : null;
  }
  function filter(form) {
    const jump = variantFor(form);
    if (jump && jump !== PAGE) { location.href = BASE + jump; return; }
    const terms = [];
    [...form.elements].forEach(el => {
      if (!el.name || el.type === 'hidden' || el.type === 'submit') return;
      const v = el.tagName === 'SELECT' ? (el.value ? txt(el.options[el.selectedIndex]).replace(/\s*-\s*$/, '') : '') : el.value.trim();
      if (v && !/^all\b/i.test(v) && !/month|year|date|from|to$/i.test(el.name)) terms.push(norm(v));
    });
    let n = 0;
    document.querySelectorAll('tbody tr').forEach(tr => {
      if (form.contains(tr)) return;
      const t = norm(txt(tr));
      const ok = terms.every(x => t.includes(x));
      tr.style.display = ok ? '' : 'none'; if (ok) n++;
    });
    toast(terms.length ? `${n} result${n === 1 ? '' : 's'}` : 'Showing all');
  }

  /* ---------- submit handler ---------- */
  document.addEventListener('submit', e => {
    const realForm = e.target; if (!(realForm instanceof HTMLFormElement)) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if ((realForm.method || 'get').toLowerCase() === 'get') return filter(realForm);
    const sub = e.submitter;
    // a row button inside a bigger form (nested <form> tags in the original HTML get flattened by the browser):
    // use only the inputs next to that button
    const scoped = sub && sub.closest('tr') && realForm.querySelectorAll('tbody tr').length > 1;
    const form = scoped ? sub.parentElement : realForm;
    if (!scoped && !realForm.checkValidity()) return realForm.reportValidity();
    const fd = new FormData();
    form.querySelectorAll('input, select, textarea').forEach(el => { if (!el.name || el.disabled) return; if ((el.type === 'checkbox' || el.type === 'radio') && !el.checked) return; if (el.type === 'file') return; fd.append(el.name, el.value); });
    if (sub && sub.name) fd.append(sub.name, sub.value);
    const keys = [...fd.keys()];
    const action = String(fd.get('action') || fd.get('ajax_action') || keys.find(k => /^(add|create|record|collect|save|update|edit|delete|bulk|deactivate|activate|approve|reject|publish|assign|unassign|issue|return|mark|generate|send|reset)/.test(k)) || 'save').toLowerCase();
    const fi = [...document.forms].indexOf(realForm);
    const id = idOf(form);
    let op, msg = 'Saved successfully';
    if (/bulk/.test(action)) {
      const ids = fd.getAll(keys.find(k => /\[\]$/.test(k)) || 'selected_students[]').map(String);
      op = { t: 'bulk', a: action, ids }; msg = `${ids.length} item(s) deleted`;
    } else if (id && rowOf(form) && /delete|remove|deactivate|activate|disable|enable|approve|accept|reject|decline|publish|unassign|restore|suspend|block|reset/.test(action)) {
      if (/reset/.test(action)) { toast('Password reset. New password: Student@123'); return; }
      op = { t: 'row', a: action, id };
      msg = /delete|remove/.test(action) ? 'Deleted' : action.replace(/_/g, ' ').replace(/^\w/, c => c.toUpperCase()) + 'd';
      msg = msg.replace(/ed+d$/, 'ed').replace(/ed$/, 'ed');
    } else {
      const values = [...form.elements].filter(el => el.name && !['hidden', 'submit', 'button', 'file', 'password'].includes(el.type) && shown(el)).map(el => ({ label: fieldLabel(el), value: shown(el) }));
      const fields = {}; for (const [k, v] of fd.entries()) if (typeof v === 'string') fields[k] = k in fields ? [].concat(fields[k], v) : v;
      if (/^(add|create|record|collect|issue|assign|mark|generate|send)|add_|record_|collect_|create_|_add$/.test(action) && !id) { op = { t: 'add', a: action, fi, values }; msg = 'Added successfully'; }
      else op = { t: 'save', a: action, fi, fields };
    }
    push(op); apply(op, scoped ? sub : realForm); closeModal(realForm); toast(msg);
  }, true);

  // forms submitted from code (onchange="this.form.submit()") bypass the submit event
  const realSubmit = HTMLFormElement.prototype.submit;
  HTMLFormElement.prototype.submit = function () { if (!this.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }))) return; realSubmit.call(this); };

  /* ---------- replay on load ---------- */
  function replay() { ops().forEach(op => { try { apply(op); } catch (err) { console.warn('replay', err); } }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', replay); else replay();

  // logout / links back to the live site stay inside the copy
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]'); if (!a) return;
    if (/logout\.(php|html)/.test(a.getAttribute('href'))) { e.preventDefault(); toast('This is a copy: logout is disabled here'); }
  }, true);
})();

/* Colour themes: the portal's own teal/blue colours are swapped for the chosen scheme (saved in this browser).
   A small palette button (bottom-left, top window only) switches between them. */
(function () {
  const THEMES = {
    original: null,
    indigo:  { name: 'Brand Indigo',  main: '#3741AA', dark: '#2A3290', light: '#6366F1', pale: '#C7D2FE', bg: '#EEF2FF', rgb: '55,65,170' },
    purple:  { name: 'Royal Purple',  main: '#7C3AED', dark: '#5B21B6', light: '#A78BFA', pale: '#DDD6FE', bg: '#F5F3FF', rgb: '124,58,237' },
    rose:    { name: 'Rose',          main: '#BE123C', dark: '#9F1239', light: '#F43F5E', pale: '#FECDD3', bg: '#FFF1F2', rgb: '190,18,60' },
    sunset:  { name: 'Sunset Orange', main: '#C2410C', dark: '#9A3412', light: '#F97316', pale: '#FED7AA', bg: '#FFF7ED', rgb: '194,65,12' },
    slate:   { name: 'Midnight Slate',main: '#1E293B', dark: '#0F172A', light: '#475569', pale: '#CBD5E1', bg: '#F1F5F9', rgb: '30,41,59' },
  };
  const ORIG = { '#0F766E': 'main', '#2563EB': 'main', '#0D5D56': 'dark', '#0B5D56': 'dark', '#115E59': 'dark', '#1D4ED8': 'dark', '#1E40AF': 'dark',
    '#0D9488': 'light', '#14B8A6': 'light', '#3B82F6': 'light', '#60A5FA': 'light', '#99F6E4': 'pale', '#5EEAD4': 'pale', '#CCFBF1': 'pale', '#DBEAFE': 'pale',
    '#F0FDFA': 'bg', '#EFF6FF': 'bg' };
  // preview: ?atp_theme=<name> on this page or any parent frame wins over the saved choice
  let hk = null; try { for (let w = window; w; w = w === w.parent ? null : w.parent) { const m = w.location.search.match(/atp_theme=(\w+)/); if (m) { hk = m[1]; break; } } } catch (e) {}
  const key = (hk in THEMES && hk) || localStorage.getItem('atp_theme') || 'original', T = THEMES[key];
  const RE = new RegExp(Object.keys(ORIG).join('|') + '|15, ?118, ?110|37, ?99, ?235', 'gi');
  const swap = s => s.replace(RE, m => m[0] === '#' ? T[ORIG[m.toUpperCase()]] : T.rgb);
  function apply() {
    if (!T) return;
    document.querySelectorAll('style').forEach(st => { if (!st.dataset.atpT) { st.textContent = swap(st.textContent); st.dataset.atpT = 1; } });
    document.querySelectorAll('[style]').forEach(el => { const v = el.getAttribute('style'); if (RE.test(v)) { RE.lastIndex = 0; el.setAttribute('style', swap(v)); } RE.lastIndex = 0; });
    document.querySelectorAll('link[rel=stylesheet]').forEach(l => {
      if (l.dataset.atpT || !l.href.startsWith(location.origin)) return; l.dataset.atpT = 1;
      fetch(l.href).then(r => r.text()).then(c => { const st = document.createElement('style'); st.dataset.atpT = 1; st.textContent = swap(c); l.after(st); l.disabled = true; });
    });
  }
  if (T) { document.addEventListener('DOMContentLoaded', apply); if (document.readyState !== 'loading') apply(); new MutationObserver(() => apply()).observe(document.documentElement, { childList: true, subtree: true }); }
  if (window.top !== window || /atp_theme=/.test(location.search)) return;
  document.addEventListener('DOMContentLoaded', () => {
    const b = document.createElement('div');
    b.innerHTML = '<button title="Colour theme" style="width:44px;height:44px;border-radius:50%;border:none;background:#fff;box-shadow:0 4px 14px rgba(0,0,0,.2);font-size:20px;cursor:pointer">🎨</button>'
      + '<div style="display:none;position:absolute;bottom:52px;left:0;background:#fff;border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.2);padding:8px;min-width:190px;font:600 13px sans-serif">'
      + Object.entries(THEMES).map(([k, t]) => `<div data-k="${k}" style="display:flex;gap:10px;align-items:center;padding:8px;border-radius:8px;cursor:pointer;${k === key ? 'background:#F1F5F9' : ''}"><span style="width:18px;height:18px;border-radius:50%;background:${t ? t.main : 'linear-gradient(135deg,#0F766E 50%,#2563EB 50%)'}"></span>${t ? t.name : 'Original'}</div>`).join('') + '</div>';
    b.style.cssText = 'position:fixed;left:16px;bottom:16px;z-index:2147483647';
    b.firstChild.onclick = () => { const m = b.lastChild; m.style.display = m.style.display === 'none' ? 'block' : 'none'; };
    b.lastChild.onclick = e => { const d = e.target.closest('[data-k]'); if (d) { localStorage.setItem('atp_theme', d.dataset.k); location.reload(); } };
    document.body.appendChild(b);
  });
})();
