// Finds every translatable piece of text in the rendered book.
// A "unit" is either a block element whose children are all inline (its innerHTML is translated,
// so <b>, <br> and the like stay inside the sentence), a stray text node beside block siblings,
// or an SVG <text>. Units are keyed by their whitespace-normalised source, so the same string
// is translated once and replaced everywhere.
// mode "collect" returns the unique source strings; mode "apply" replaces them with tr[key].
(arg) => {
  const {mode, tr} = arg;
  const norm = s => s.replace(/\s+/g, ' ').trim();
  const SKIP = /^[\s\d.,$%:;+\-–—−/()×x~≈<>=#*|·•°'"’kKMBR]*$/;
  const INLINE_TAGS = new Set(['B', 'I', 'EM', 'STRONG', 'U', 'SPAN', 'BR', 'A', 'SUP', 'SUB', 'CODE', 'SMALL', 'S', 'MARK']);
  const isInline = el => INLINE_TAGS.has(el.tagName) && getComputedStyle(el).display.startsWith('inline');
  const allInline = el => [...el.children].every(c => isInline(c) && allInline(c));
  const hasText = el => [...el.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim()) ||
                        [...el.children].some(c => isInline(c) && hasText(c));
  const units = [];
  const out = new Set();
  const visit = el => {
    if (el.tagName === 'STYLE' || el.tagName === 'SCRIPT') return;
    if (el instanceof SVGElement) {
      if (el.tagName === 'text') { units.push({el, kind: 'svg'}); return; }
      [...el.children].forEach(visit); return;
    }
    if (!isInline(el) && hasText(el) && allInline(el)) { units.push({el, kind: 'html'}); return; }
    for (const n of el.childNodes) {
      if (n.nodeType === 3 && n.nodeValue.trim()) units.push({el: n, kind: 'node'});
      else if (n.nodeType === 1) {
        if (isInline(n) && allInline(n) && hasText(n)) units.push({el: n, kind: 'html'});
        else visit(n);
      }
    }
  };
  visit(document.body);
  let missing = [];
  for (const u of units) {
    const src = u.kind === 'node' ? norm(u.el.nodeValue) : u.kind === 'svg' ? norm(u.el.textContent) : norm(u.el.innerHTML);
    if (!src || SKIP.test(src.replace(/<[^>]+>/g, ''))) continue;
    if (mode === 'collect') { out.add(src); continue; }
    const t = tr[src];
    if (t === undefined) { missing.push(src); continue; }
    if (u.kind === 'node') u.el.nodeValue = ' ' + t + ' ';
    else if (u.kind === 'svg') { if (u.el.children.length) { u.el.textContent = t; } else u.el.textContent = t; }
    else u.el.innerHTML = t;
  }
  if (mode === 'collect') return [...out];
  document.title = tr[norm(document.title)] || document.title;
  return missing;
}
