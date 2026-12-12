/* S4W colour themes (MSK 2026-12-11). Pick with ?theme=indigo | ocean | royal | rose | slate | ?theme=green (original). Remembered in localStorage. */
(function () {
  var q = /[?&]theme=(\w+)/.exec(location.search);
  if (q) localStorage.setItem('s4w_theme', q[1]);
  var name = q ? q[1] : (localStorage.getItem('s4w_theme') || 'slate');
  // original greens (light -> dark) mapped to each theme's ramp
  var SRC = ['#16a34a', '#079560', '#198754', '#047857', '#146c43', '#065f46', '#0B6633', '#064e3b', '#0d3b24'];
  var THEMES = {
    orig: SRC.slice(),
    indigo: ['#6366F1', '#4F46E5', '#4F46E5', '#4338CA', '#3730A3', '#3730A3', '#312E81', '#272463', '#1E1B4B'],
    royal:  ['#3B82F6', '#2563EB', '#2563EB', '#1D4ED8', '#1E40AF', '#1E40AF', '#1E3A8A', '#172E6E', '#102152'],
    rose:   ['#FB7185', '#E11D48', '#E11D48', '#BE123C', '#9F1239', '#9F1239', '#881337', '#6B0F2C', '#4C0519'],
    slate:  ['#475569', '#1E293B', '#1E293B', '#0F172A', '#0F172A', '#0F172A', '#0B1120', '#080D19', '#050912'],
    ics:    ['#1D4ED8', '#111318', '#D7262E', '#0B0C10', '#B91C24', '#0B0C10', '#08090C', '#050608', '#030304'],
    icsblue: ['#3B6FF5', '#1D4ED8', '#1D4ED8', '#1E40AF', '#1E3A8A', '#1E3A8A', '#172554', '#13204A', '#0E183A'],
    gov:    ['#2E9E6B', '#00684A', '#00684A', '#005A40', '#004D37', '#004D37', '#00412E', '#003526', '#00281D'],
    ocean:  ['#06B6D4', '#0E7490', '#0E7490', '#155E75', '#155E75', '#164E63', '#134152', '#0F3443', '#0B2733']
  };
  var DST = THEMES[name]; if (!DST) return;
  function hex2rgb(h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  var PAIRS = SRC.map(function (s, i) {
    var a = hex2rgb(s), b = hex2rgb(DST[i]);
    return { hex: new RegExp(s, 'gi'), to: DST[i], rgb: new RegExp('rgba?\\(\\s*' + a.join('\\s*,\\s*') + '\\s*([,)])', 'g'), rgbTo: 'rgba(' + b.join(', ') + '$1'.replace('$1', '') };
  });
  function swap(t) {
    if (!t) return t;
    PAIRS.forEach(function (p, i) {
      var b = hex2rgb(DST[i]);
      t = t.replace(p.hex, p.to).replace(p.rgb, function (m, end) { return (end === ')' ? 'rgb(' : 'rgba(') + b.join(', ') + end; });
    });
    return t;
  }
  // 1) stylesheets: fetch same-origin CSS, swap colours, add after original
  function doSheets() {
    [].forEach.call(document.querySelectorAll('link[rel=stylesheet]'), function (l) {
      if (l.dataset.s4wT || !l.href || l.href.indexOf(location.origin) !== 0) return;
      l.dataset.s4wT = 1;
      fetch(l.href).then(function (r) { return r.text(); }).then(function (css) {
        var st = document.createElement('style'); st.dataset.s4wT = 1; st.textContent = swap(css); l.after(st);
      });
    });
    [].forEach.call(document.querySelectorAll('style:not([data-s4w-t])'), function (st) {
      var t = swap(st.textContent); if (t !== st.textContent) st.textContent = t; st.dataset.s4wT = 1;
    });
  }
  // 2) inline style / svg fill attributes
  function doInline(root) {
    [].forEach.call((root || document).querySelectorAll('[style],[fill],[stroke]'), function (e) {
      ['style', 'fill', 'stroke'].forEach(function (a) {
        var v = e.getAttribute(a); if (!v) return; var n = swap(v); if (n !== v) e.setAttribute(a, n);
      });
    });
  }
  var busy = false;
  function run() { if (busy) return; busy = true; doSheets(); doInline(); busy = false; }
  document.addEventListener('DOMContentLoaded', run);
  new MutationObserver(function () { run(); }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'fill', 'stroke'] });
  // meta theme colour
  document.documentElement.setAttribute('data-s4w-theme', name);
  // ICS logo swap: ALWAYS runs, independent of the colour theme (so slate etc. keep the ICS logo)
  function logos() {
    [].forEach.call(document.querySelectorAll('img[src^="/images/IMG_982"]'), function (i) { if (i.getAttribute('src').indexOf('?') < 0) i.setAttribute('src', i.getAttribute('src') + '?v=v3'); });
    [].forEach.call(document.querySelectorAll('img[src*="/static/media/logo."]'), function (i) { i.setAttribute('src', '/images/ics-logo-dark.png?v=w3'); });
    [].forEach.call(document.querySelectorAll('img[src*="/static/media/logo-white."]'), function (i) { i.setAttribute('src', '/images/ics-logo-white.png?v=w3'); });
  }
  document.addEventListener('DOMContentLoaded', logos); logos();
  new MutationObserver(logos).observe(document.documentElement, { childList: true, subtree: true });
  if (name === 'orig' || name === 'ics' || name === 'icsblue' || name === 'gov') {
    var css = document.createElement('style'); css.dataset.s4wT = 1; var RED = name === 'icsblue' ? '#E11D2A' : '#D7262E';
    css.textContent = name === 'orig' ? '' : (name === 'gov' ? '.green,.text-success{color:#00684A!important}header,.navbar{border-bottom:3px solid #00684A!important;border-image:none!important}footer{border-top:none!important;border-image:none!important}.cmn-textslide{font-weight:500}' : '') + (name === 'gov' ? '' : name === 'icsblue' ? '.green,.text-success{color:#1D4ED8!important}' : '.green,.text-success{color:#D7262E!important}') +
      'header,.navbar{border-bottom:4px solid transparent;border-image:linear-gradient(90deg,#D7262E 0 50%,#1D4ED8 50% 100%) 1}' +
      (name === 'gov' ? '' : '.btn-green,.btn-success{background:#D7262E!important;border-color:#D7262E!important}') +
      'footer{border-top:4px solid transparent;border-image:linear-gradient(90deg,#1D4ED8 0 50%,#D7262E 50% 100%) 1}';
    (document.head || document.documentElement).appendChild(css);
  }
})();
