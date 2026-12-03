/* Studio 404 POS: language switcher (9 languages, RTL for ur/ar/ps/sd/bal).
   Dictionaries live in lang/<code>.txt as "English|Translation" lines. */
'use strict';
const I18N = (function () {
  const LANGS = [['en', 'English'], ['ur', 'اردو'], ['ur_roman', 'Roman Urdu'], ['hi', 'हिन्दी'], ['ar', 'العربية'], ['ps', 'پښتو'], ['sd', 'سنڌي'], ['bal', 'بلوچی'], ['es', 'Español']];
  const RTL = ['ur', 'ar', 'ps', 'sd', 'bal'];
  let lang = localStorage.getItem('s404.lang') || 'en';
  let dict = {};
  const orig = new WeakMap();      // text node -> English text
  const origAttr = new WeakMap();  // element -> {placeholder,title}
  const norm = s => s.replace(/\s+/g, ' ').trim().toLowerCase();

  function lookup(core) {
    const k = norm(core);
    if (!k) return null;
    if (dict[k]) return dict[k];
    // "Home / Stock / Transfers" style paths
    if (core.includes(' / ')) {
      const parts = core.split(' / ');
      const tr = parts.map(p => dict[norm(p)]);
      if (tr.some(Boolean)) return parts.map((p, i) => tr[i] || p).join(' / ');
    }
    // "Profit Rs 9,240", "Cash on hand Rs 5,000", "24 expenses", "3 items"
    let m = core.match(/^(.*?\S)\s+((?:Rs|[+−-]?Rs|\d)[\s\S]*)$/);
    if (m && dict[norm(m[1])]) return dict[norm(m[1])] + ' ' + m[2];
    m = core.match(/^([\d,.]+%?)\s+(.+)$/);
    if (m && dict[norm(m[2])]) return m[1] + ' ' + dict[norm(m[2])];
    m = core.match(/^(.+?)\s*·\s*(.+)$/);
    if (m && (dict[norm(m[1])] || dict[norm(m[2])])) return (lookup(m[1]) || m[1]) + ' · ' + (lookup(m[2]) || m[2]);
    return null;
  }
  // keep leading icons/symbols and trailing marks; translate the words in between
  function tr(text) {
    const m = text.match(/^([^\p{L}\p{N}]*)([\s\S]*?)(\s*[*:…→↓]*\s*)$/u);
    if (!m || !m[2]) return null;
    const t = lookup(m[2]);
    return t == null ? null : m[1] + t + m[3];
  }
  function apply(root) {
    if (!root || root.nodeType !== 1) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (w.nextNode()) nodes.push(w.currentNode);
    nodes.forEach(n => {
      const p = n.parentElement;
      if (!p || p.closest('script,style,[data-noi18n]')) return;
      if (!orig.has(n)) { if (!/\p{L}/u.test(n.nodeValue)) return; orig.set(n, n.nodeValue); }
      const en = orig.get(n);
      const out = lang === 'en' ? en : (tr(en) ?? en);
      if (n.nodeValue !== out) n.nodeValue = out;
    });
    root.querySelectorAll('[placeholder],[title]').forEach(e => {
      if (!origAttr.has(e)) origAttr.set(e, { placeholder: e.getAttribute('placeholder'), title: e.getAttribute('title') });
      const o = origAttr.get(e);
      ['placeholder', 'title'].forEach(a => { if (o[a]) e.setAttribute(a, lang === 'en' ? o[a] : (tr(o[a]) ?? o[a])); });
    });
  }
  let busy = false;
  const mo = new MutationObserver(ms => {
    if (busy || lang === 'en') return;
    busy = true;
    ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1) apply(n); else if (n.nodeType === 3 && n.parentElement) apply(n.parentElement); }));
    busy = false;
  });
  async function load(code) {
    dict = {};
    if (code === 'en') return;
    try {
      const txt = await (await fetch('lang/' + code + '.txt?v=2')).text();
      txt.split(/\r?\n/).forEach(l => { const i = l.indexOf('|'); if (i > 0 && !l.startsWith('#')) dict[norm(l.slice(0, i))] = l.slice(i + 1).trim(); });
    } catch (e) { console.warn('language file missing', code); }
  }
  async function set(code) {
    lang = code;
    localStorage.setItem('s404.lang', code);
    await load(code);
    const rtl = RTL.includes(code);
    document.documentElement.lang = code.replace('_roman', '');
    document.documentElement.dir = rtl ? 'rtl' : 'ltr';
    document.body.classList.toggle('rtl', rtl);
    document.querySelectorAll('[data-langname]').forEach(e => { e.textContent = LANGS.find(l => l[0] === code)[1]; });
    busy = true; apply(document.body); busy = false;
  }
  // header language picker
  function picker() {
    const chip = [...document.querySelectorAll('.top .chip, .ptop .chip')].filter(c => /English/.test(c.textContent));
    chip.forEach(c => {
      const d = document.createElement('details');
      d.className = 'langdd';
      d.setAttribute('data-noi18n', '');
      d.innerHTML = `<summary class="chip"><span data-langname>English</span><svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7"/></svg></summary><div class="langmenu">${LANGS.map(([k, n]) => `<a data-lang="${k}">${n}</a>`).join('')}</div>`;
      c.replaceWith(d);
    });
    document.addEventListener('click', e => {
      const a = e.target.closest('[data-lang]');
      if (a) { set(a.dataset.lang); a.closest('details').open = false; return; }
      document.querySelectorAll('details.langdd[open]').forEach(d => { if (!d.contains(e.target)) d.open = false; });
    });
  }
  picker();
  mo.observe(document.body, { childList: true, subtree: true, characterData: false });
  set(lang);
  return { set, get: () => lang, LANGS, apply };
})();
