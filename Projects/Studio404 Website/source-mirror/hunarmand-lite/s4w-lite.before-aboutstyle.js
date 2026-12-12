/* s4w-lite.js — "lite" version of the Studio404 local copy.
 * Removes three sections from this copy only: Laptop Rewards (/free-laptops),
 * Solar Rewards (/free-solarpanels) and Scholarship Card (/scholarship-card,
 * /apply-scholarshipcard). Their routes redirect to the homepage, and every link,
 * menu item and homepage card that points to them is removed. The original copy
 * (../hunarmand-homepage) is untouched. Delete this file + its tag to undo. */
(function () {
  var GONE = ['/free-laptops', '/free-solarpanels', '/scholarship-card', '/apply-scholarshipcard'];
  function isGone(p) { p = String(p || '').toLowerCase().split(/[?#]/)[0].replace(/\/+$/, ''); return GONE.indexOf(p) > -1; }
  if (isGone(location.pathname)) history.replaceState(null, '', '/');
  ['pushState', 'replaceState'].forEach(function (m) {
    var o = history[m];
    history[m] = function (s, t, u) { if (u != null) { try { if (isGone(new URL(u, location.href).pathname)) u = '/'; } catch (e) {} } return o.call(this, s, t, u); };
  });
  function hrefPath(a) { try { return new URL(a.getAttribute('href'), location.href).pathname; } catch (e) { return ''; } }
  function sweep() {
    var links = document.querySelectorAll('a[href]');
    for (var i = 0; i < links.length; i++) {
      var a = links[i]; if (!isGone(hrefPath(a))) continue;
      var box = a.closest('li, .nav-item, .dropdown-item, [class*="col-"], .card, .swiper-slide') || a;
      box.style.display = 'none';
    }
    // Section headings built from per-letter spans (e.g. "Scholarship Card Benefits"): drop the whole section.
    var blocks = document.querySelectorAll('div, section, h1, h2, h3');
    for (var b = 0; b < blocks.length; b++) {
      var el0 = blocks[b]; if (!el0.isConnected) continue;
      var tx = el0.textContent.replace(/\s+/g, ' ').trim();
      if (/^(scholarship card benefits|our scholarship card winners)$/i.test(tx)) {
        var sec = el0.closest('section') || el0.closest('.container') || el0;
        if (sec.querySelector('nav, header, footer')) sec = el0;
        sec.style.display = 'none';
      }
    }
    // Homepage blocks about the removed programmes that carry no link.
    var els = document.querySelectorAll('h1, h2, h3, h4, p');
    for (var j = 0; j < els.length; j++) {
      var el = els[j]; if (!el.isConnected || !/scholarship card|laptop reward|solar reward/i.test(el.textContent)) continue;
      if (el.closest('.step-card')) { el.closest('.step-card').style.display = 'none'; continue; }
      if (/winners/i.test(el.textContent) && el.closest('.container')) { el.closest('.container').style.display = 'none'; continue; }
      el.style.display = 'none';
    }
  }
  // How it works (/howitswork): keep 4 steps that match the lite registration flow, hide the rest.
  var STEPS = {
    2: ['Step 2: Fill in the Admission Form', 'Click New Registration and fill in the admission form carefully. Make sure all your details are accurate and complete.'],
    3: ['Step 3: Submit & Download Your Interview Pass', 'Submit your application. Once it is submitted, download your Interview Pass (PDF).'],
    4: ['Step 4: Bring the Printed Pass to Your Interview', 'Print your Interview Pass and bring it with you on the day you are called for your interview.']
  };
  function steps() {
    var hs = document.querySelectorAll('.process-box h5');
    for (var i = 0; i < hs.length; i++) {
      var h = hs[i], m = /^\s*Step\s+(\d+)/.exec(h.textContent); if (!m) continue;
      var n = +m[1], box = h.closest('.process-box');
      if (n > 4) { if (box.style.display !== 'none') box.style.display = 'none'; continue; }
      var t = STEPS[n];
      if (t) {
        if (h.textContent !== t[0]) h.textContent = t[0];
        var para = h.nextElementSibling;
        if (para && para.tagName === 'P' && para.textContent !== t[1]) { para.textContent = t[1]; para.style.display = ''; }
      }
    }
    // Rows whose every step is hidden collapse too.
    document.querySelectorAll('.cus-container > .row').forEach(function (r) {
      var b = r.querySelectorAll('.process-box'); if (!b.length) return;
      var all = [].every.call(b, function (x) { return x.style.display === 'none'; });
      if (all && r.style.display !== 'none') r.style.display = 'none';
    });
  }
  // Courses removed from the lite copy: course page cards, homepage category tiles, and every course dropdown.
  var GONE_COURSE = /amazon|shopify|daraz|ui\s*\/\s*ux|wordpress|react|node\.?js|mern|laravel|\bphp\b|python|cyber|ielts|freelanc|textile|embroider|flutter|forex|penetration|hacking|google ads|\bseo\b|search engine/i;
  function courses() {
    var i, el, box;
    var opts = document.querySelectorAll('select option');
    for (i = 0; i < opts.length; i++) { el = opts[i]; if (el.value !== '' && GONE_COURSE.test(el.textContent) && !el.hidden) { el.hidden = true; el.disabled = true; el.style.display = 'none'; } }
    var names = document.querySelectorAll('.course .course-card-details p, .course .course-card-details h5, .course-cat h6');
    for (i = 0; i < names.length; i++) {
      el = names[i]; if (!GONE_COURSE.test(el.textContent)) continue;
      box = el.closest('.course-cat') ? (el.closest('[class*="col-"]') || el.closest('.course-cat')) : el.closest('.course');
      if (box && box.style.display !== 'none') box.style.display = 'none';
    }
    // /courses pages its list with "Show More"; with most courses gone, expand everything and drop the button.
    if (/^\/courses\/?$/.test(location.pathname)) {
      var more = [].find.call(document.querySelectorAll('.all-courses button, .all-courses a'), function (b) { return /show more/i.test(b.textContent); });
      if (more && more.style.display !== 'none') { more.style.display = 'none'; setTimeout(function () { more.click(); }, 0); }
    }
    // Also custom dropdown menus (ul/li based) that list courses.
    var lis = document.querySelectorAll('.dropdown-menu li, [role="option"]');
    for (i = 0; i < lis.length; i++) { el = lis[i]; if (GONE_COURSE.test(el.textContent) && el.textContent.length < 80 && el.style.display !== 'none') el.style.display = 'none'; }
  }
  // Homepage "Learning Ecosystem & Industry Resources" slider -> our own logo strip, same tile format
  // (logo up to 80px high, name under it), auto-scrolling. The React slider is hidden, not removed.
  var PARTNERS = [['Meta', 'meta.svg'], ['Instagram', 'instagram.png'], ['YouTube', 'youtube.svg'], ['TikTok', 'tiktok.svg'],
    ['Snapchat', 'snapchat.png'], ['Spotify', 'spotify.png'], ['Claude', 'claude.png'], ['ChatGPT', 'chatgpt.png'], ['Qwen', 'qwen.png'],
    ['Gemini', 'gemini.png'], ['Higgsfield', 'higgsfield.png'], ['Google Veo 3', 'google-veo-3.svg'], ['ComfyUI', 'comfyui.png'],
    ['Kling AI', 'kling-ai.png'], ['OpenArt', 'openart.png'], ['Kimi', 'kimi.png'], ['ElevenLabs', 'elevenlabs.png'], ['Nano Banana', 'nano-banana.png']];
  var PCSS = '.s4w-partners{padding:50px 0}.s4w-partners h2{text-align:center;margin-bottom:30px}' +
    '.s4w-pt-view{overflow:hidden;-webkit-mask-image:linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent);mask-image:linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent)}' +
    '.s4w-pt-track{display:flex;width:max-content;animation:s4wPt 55s linear infinite}.s4w-pt-view:hover .s4w-pt-track{animation-play-state:paused}' +
    '.s4w-pt{flex:0 0 190px;height:150px;padding:10px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}' +
    '.s4w-pt img{max-width:100%;max-height:80px;width:auto;object-fit:contain}.s4w-pt p{font-size:.9rem;margin:10px 0 0;color:#666;font-weight:500;line-height:1.3}' +
    '@keyframes s4wPt{to{transform:translateX(-50%)}}@media (prefers-reduced-motion:reduce){.s4w-pt-track{animation:none;flex-wrap:wrap;width:auto;justify-content:center}}';
  function partners() {
    // Drop strips left behind by a previous page (React unmounted the slider they belonged to).
    document.querySelectorAll('.s4w-partners').forEach(function (x) {
      var prev = x.previousElementSibling; if (!prev || !prev.hasAttribute('data-s4w-pt')) x.remove();
    });
    [].forEach.call(document.querySelectorAll('h2'), function (h) {
      if (!/Learning Ecosystem/i.test(h.textContent)) return;
      var old = h.closest('.container') || h.parentNode;
      if (old.style.display !== 'none') old.style.display = 'none';
      old.setAttribute('data-s4w-pt', '');
      var nx = old.nextElementSibling; if (nx && nx.classList.contains('s4w-partners')) return;
      if (!document.getElementById('s4w-pt-css')) { var st = document.createElement('style'); st.id = 's4w-pt-css'; st.textContent = PCSS; document.head.appendChild(st); }
      var tiles = PARTNERS.map(function (p) { return '<div class="s4w-pt"><img src="/images/partners/' + p[1] + '" alt="' + p[0] + '" loading="lazy"><p>' + p[0] + '</p></div>'; }).join('');
      var sec = document.createElement('div'); sec.className = 'container s4w-partners';
      sec.innerHTML = '<h2>Platforms, Tools &amp; Industry Partners</h2><div class="s4w-pt-view"><div class="s4w-pt-track">' + tiles + tiles + '</div></div>';
      old.after(sec);
    });
  }
  // About Us page: opening line under the "About Us" heading (MSK 2026-12-10). Edits the text node in place.
  var ABOUT_LINE = 'Founded in 2022 as a digitally native business, we empower content creators to build, grow and monetize their presence across social media platforms.';
  function aboutLine() {
    if (!/^\/about-us\/?$/i.test(location.pathname)) return;
    [].forEach.call(document.querySelectorAll('h1.font-48 + p'), function (p) {
      var t = p.firstChild;
      if (t && t.nodeType === 3 && /^Ready to gain valuable digital skills/.test(t.nodeValue)) t.nodeValue = ABOUT_LINE;
    });
  }
  new MutationObserver(aboutLine).observe(document.documentElement, { childList: true, subtree: true });
  new MutationObserver(partners).observe(document.documentElement, { childList: true, subtree: true });
  new MutationObserver(courses).observe(document.documentElement, { childList: true, subtree: true });
  new MutationObserver(steps).observe(document.documentElement, { childList: true, subtree: true });
  new MutationObserver(sweep).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', sweep);
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (a && isGone(hrefPath(a))) { e.preventDefault(); e.stopPropagation(); }
  }, true);
})();
