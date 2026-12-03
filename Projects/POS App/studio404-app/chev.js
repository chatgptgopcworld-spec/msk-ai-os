/* Studio 404 POS: clean chevron icons in place of text arrows (▾ ⌄ ⌃). */
'use strict';
(function () {
  const svg = up => `<svg class="chev${up ? ' up' : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7"/></svg>`;
  const RX = /\s*[▾⌄⌃]/;
  function fix(root) {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => RX.test(n.nodeValue) && !n.parentElement.closest('script,style,textarea,option,select') ? 1 : 2 });
    const list = [];
    while (w.nextNode()) list.push(w.currentNode);
    list.forEach(n => {
      const parts = n.nodeValue.split(/\s*([▾⌄⌃])/);
      const frag = document.createDocumentFragment();
      parts.forEach((p, i) => {
        if (i % 2) { const s = document.createElement('span'); s.className = 'chw'; s.innerHTML = svg(p === '⌃'); frag.appendChild(s); }
        else if (p) frag.appendChild(document.createTextNode(p));
      });
      n.replaceWith(frag);
    });
  }
  fix(document.body);
  new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1) fix(n); else if (n.nodeType === 3 && RX.test(n.nodeValue) && n.parentElement) fix(n.parentElement); }))).observe(document.body, { childList: true, subtree: true });
})();
