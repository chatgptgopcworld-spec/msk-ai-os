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
    ['Kling AI', 'kling-ai.png'], ['OpenArt', 'openart.png'], ['Kimi', 'kimi.png'], ['ElevenLabs', 'elevenlabs.png'], ['Nano Banana', 'nano-banana.png'], ['Storyful', 'storyful.png'], ['ViralHog', 'viralhog.png']];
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
      if (p.nextElementSibling && p.nextElementSibling.className === 's4w-about-hero') return;
      p.style.display = 'none';
      var d = document.createElement('div'); d.className = 's4w-about-hero';
      d.textContent = 'Founded in 2022 as a digitally native business, we empower content creators to build, grow and monetize their presence across social media platforms.';
      p.after(d);
    });
    [].forEach.call(document.querySelectorAll('h2.mb-3'), function (h) {
      var t = h.firstChild;
      if (t && t.nodeType === 3 && t.nodeValue === 'About Hunarmand Punjab & Our Mission') t.nodeValue = 'About ICS & Our Mission';
      if (/^About ICS/.test(h.textContent) && !(h.nextElementSibling && h.nextElementSibling.className === 's4w-studio-line')) {
        var q = document.createElement('div'); q.className = 's4w-studio-line';
        q.innerHTML = 'We’re probably the biggest studio<br>you didn’t know was fuelling your<br>favourite content.';
        h.after(q);
      }
      var mp = h.parentNode.querySelector('p');
      var OLD1 = 'Hunarmand Punjab is an independent skill development initiative dedicated to empowering Pakistan’s youth through high-quality, industry-oriented IT and digital skills training.';
      if (/^About ICS/.test(h.textContent) && mp && mp.firstChild && mp.firstChild.nodeType === 3 && mp.firstChild.nodeValue.indexOf(OLD1) === 0)
        mp.firstChild.nodeValue = mp.firstChild.nodeValue.replace(OLD1, 'ICS has been a pioneer in the digital content space since 2022, long before its full potential was realised. We are proud to have worked with top global brands, creative agencies, and tech startups. Today, we are dedicated to empowering the youth with the training they need to create their own content, build an audience, and earn from it, so they can succeed in the digital world.');
      var MISSION = ' Our mission is to train 500,000 students, equipping them with practical, job-ready skills that enable them to secure employment, build successful freelancing careers, and contribute to Pakistan’s growing digital economy.';
      if (/^About ICS/.test(h.textContent) && mp && mp.firstChild && mp.firstChild.nodeType === 3 && / Our mission is to train [\d,]+\+? students,/.test(mp.firstChild.nodeValue))
        mp.firstChild.nodeValue = mp.firstChild.nodeValue.replace(/ Our mission is to train [\d,]+\+? students,[\s\S]*?economy\./, '');
      [].forEach.call(document.querySelectorAll('p'), function (pp) {
        var tt = pp.firstChild;
        if (tt && tt.nodeType === 3 && /^The initiative was appreciated and supported by Rana Sikandar Hayat/.test(tt.nodeValue))
          tt.nodeValue = 'Our mission is to train 10,000 students, equipping them with practical, job-ready skills that enable them to secure employment, build successful freelancing careers, and contribute to Pakistan’s growing digital economy.';
      });
    });
    if (!document.getElementById('s4w-about-hero-css')) {
      var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Sofia+Sans+Extra+Condensed:wght@700&family=Work+Sans:ital,wght@1,800&display=swap'; document.head.appendChild(l);
      var st = document.createElement('style'); st.id = 's4w-about-hero-css';
      st.textContent = '.s4w-studio-line{font-family:"Work Sans",sans-serif;font-style:italic;font-weight:800;color:#079560;font-size:clamp(24px,2.6vw,36px);line-height:1.12;margin:0 0 1rem}h1.font-48:has(+ p + .s4w-about-hero){text-transform:uppercase}.s4w-about-hero{font-family:"Sofia Sans Extra Condensed",Oswald,Impact,sans-serif!important}.s4w-about-hero{background:none;color:#fff;font-family:"Sofia Sans Extra Condensed",Oswald,Impact,sans-serif;font-weight:700;text-transform:uppercase;font-size:clamp(22px,2.5vw,36px);line-height:1.15;letter-spacing:0;word-spacing:.18em;padding:0;margin:0 0 1rem 0;text-align:left;max-width:100%}.s4w-about-hero span{color:#fff;font:inherit;letter-spacing:inherit;word-spacing:inherit;text-transform:inherit}';
      document.head.appendChild(st);
    }
  }
  // MSK 2026-12-10: hide the 'independently managed initiative' disclaimer paragraph.
  function renumber() {
    // renumber visible 'N. Title' headings in order (sections removed above).
    [].forEach.call(document.querySelectorAll('h4,h5'), function (h) {
      if (!/^\d+\.\s/.test(h.textContent.trim())) return;
      var par = h.parentNode, k = 0;
      [].forEach.call(par.children, function (c) {
        if (!/^H[45]$/.test(c.tagName) || c.style.display === 'none' || !/^\d+\.\s/.test(c.textContent.trim())) return;
        k++; var t = c.firstChild;
        if (t && t.nodeType === 3) { var nv = t.nodeValue.replace(/^(\s*)\d+\./, '$1' + k + '.'); if (nv !== t.nodeValue) t.nodeValue = nv; }
      });
    });
  }
  // MSK 2026-12-10: Official Disclaimer popup -> ICS, only intro + Website & Program Management + Right to Amend.
  function disclaimerModal() {
    [].forEach.call(document.querySelectorAll('h3'), function (h3) {
      if (h3.textContent.trim() !== 'Official Disclaimer') return;
      var sub = h3.nextElementSibling; if (sub && sub.textContent === 'Hunarmand Punjab Program') sub.textContent = 'ICS Skills Program';
      var body = h3.parentNode.parentNode.nextElementSibling; if (!body) return;
      var hide = false, first = true;
      [].forEach.call(body.children, function (c) {
        if (c.tagName === 'H5') hide = ['Website & Program Management', 'Right to Amend'].indexOf(c.textContent.trim()) < 0;
        else if (c.tagName === 'P' && !hide && !/^H5$/.test((c.previousElementSibling || {}).tagName || '')) { if (!first) hide = true; first = false; }
        if (hide && c.style.display !== 'none') c.style.display = 'none';
        if (c.tagName === 'P' && c.firstChild && c.firstChild.nodeType === 3) {
          var v = c.firstChild.nodeValue, nv = v.replace(' The initiative is not a Government of Punjab program, department, or agency and does not claim any government ownership, authorization, or official status.', '').replace(/Hunarmand Punjab/g, 'ICS');
          if (nv !== v) c.firstChild.nodeValue = nv;
        }
      });
    });
  }
  function hideDisclaimer() {
    [].forEach.call(document.querySelectorAll('p'), function (pp) {
      var t = pp.firstChild, S = 'Students will be provided access to lectures for two courses on the LMS: one Main Course and one Optional Course. However, students must select only one of these courses for their Final Project and Final Examination. ';
      if (t && t.nodeType === 3 && t.nodeValue.indexOf(S) === 0) t.nodeValue = t.nodeValue.slice(S.length);
      var O = ' The Optional Course is provided solely for additional learning purposes and does not carry a separate certificate.';
      if (t && t.nodeType === 3 && t.nodeValue.indexOf(O) > -1) t.nodeValue = t.nodeValue.replace(O, '');
    });
    var GONE_SECTIONS = ['Tuition Fee & Processing Fee', 'Final Examination & Scholarship Policy', 'Examination Policy Clause'];
    [].forEach.call(document.querySelectorAll('h4,h5'), function (h) {
      if (h.style.display === 'none' || GONE_SECTIONS.indexOf(h.textContent.trim().replace(/^\d+\.\s*/, '')) < 0) return;
      h.style.display = 'none';
      for (var nx = h.nextElementSibling; nx && !/^H[1-5]$/.test(nx.tagName); nx = nx.nextElementSibling) nx.style.display = 'none';
    });
    [].forEach.call(document.querySelectorAll('p'), function (pp) {
      if (pp.style.display !== 'none' && /^Hunarmand Punjab is an independently managed initiative/.test(pp.textContent)) pp.style.display = 'none';
      var t = pp.firstChild;
      if (t && t.nodeType === 3 && /^We believe that every young person deserves access/.test(t.nodeValue) && t.nodeValue.indexOf('Hunarmand Punjab is committed') > -1)
        t.nodeValue = t.nodeValue.replace('Hunarmand Punjab is committed', 'ICS is committed');
    });
  }
  // MSK 2026-12-10: '25+ courses' -> '5+ courses' everywhere (only 5 courses kept).
  function fiveCourses() {
    var w = document.createTreeWalker(document.body || document.documentElement, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) if (n.nodeValue.indexOf('25+') > -1 && /25\+ (courses|Courses|in-demand)/.test(n.nodeValue))
      n.nodeValue = n.nodeValue.replace(/25\+ (courses|Courses|in-demand)/g, '5+ $1');
    w = document.createTreeWalker(document.body || document.documentElement, NodeFilter.SHOW_TEXT);
    while ((n = w.nextNode())) if (/Why choose Hunarmand Punjab/i.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/(Why choose )Hunarmand Punjab/gi, '$1ICS');
    w = document.createTreeWalker(document.body || document.documentElement, NodeFilter.SHOW_TEXT);
    while ((n = w.nextNode())) if (n.nodeValue.indexOf('500,000 students') > -1) n.nodeValue = n.nodeValue.replace(/500,000 students/g, '10,000 students');
  }
  new MutationObserver(fiveCourses).observe(document.documentElement, { childList: true, characterData: true, subtree: true });
  // MSK 2026-12-10: 'Why choose' stats. React counter <p> hidden, static number added beside it.
  var STATS = { 'Target Students': '10,000', 'National & International Expert Trainers': '10+', 'Scholarships': '1,000', 'Job Oriented Courses': '5+' };
  function stats() {
    [].forEach.call(document.querySelectorAll('.stats .stat'), function (st) {
      var lab = st.querySelector('p.font-16'), num = st.querySelector('p.font-48');
      if (!lab || !num || !STATS[lab.textContent.trim()] || st.querySelector('.s4w-stat')) return;
      num.style.display = 'none';
      var q = document.createElement('p'); q.className = 'font-48 m-0 s4w-stat'; q.textContent = STATS[lab.textContent.trim()];
      num.after(q);
    });
  }
  // MSK 2026-12-10: footer copyright.
  function copyright() {
    [].forEach.call(document.querySelectorAll('p.mb-0.py-3.text-white'), function (p) {
      if (!/Hunarmand Punjab\. All rights reserved\./.test(p.textContent) || (p.nextElementSibling && p.nextElementSibling.className.indexOf('s4w-copy') > -1)) return;
      p.style.display = 'none';
      var q = document.createElement('p'); q.className = 'mb-0 py-3 text-white s4w-copy';
      q.textContent = '\u00a9 2022 ICS (Institute of Computer Science). All rights reserved.';
      p.after(q);
    });
  }
  // MSK 2026-12-10: ICS contact details everywhere.
  var ICS_ADDR = 'Office Address: P-25/A, Rehmania Road, Suleman Town, Faisalabad, Pakistan.', ICS_TEL = '+923087800718', ICS_MAIL = 'support@icsskills.org.pk';
  function contacts() {
    var w = document.createTreeWalker(document.body || document.documentElement, NodeFilter.SHOW_TEXT), n, v;
    while ((n = w.nextNode())) {
      v = n.nodeValue;
      if (v.indexOf('Office Address: Lahore, Pakistan') > -1) v = v.replace('Office Address: Lahore, Pakistan', ICS_ADDR);
      if (v === 'Hunarmand Punjab' && n.parentNode && n.parentNode.tagName === 'STRONG' && n.parentNode.nextSibling && /^\. We are committed to protecting your privacy/.test(n.parentNode.nextSibling.nodeValue || '')) v = 'ICS (Institute of Computer Science)';
      if (v.indexOf('By accessing or using the official Hunarmand Punjab websites or services') === 0) v = v.replace('the official Hunarmand Punjab websites or services', 'the official ICS website or services');
      if (v === 'This Privacy Policy applies to all official websites operated by Hunarmand Punjab, including:') v = 'This Privacy Policy applies to all official websites operated by ICS, including:';
      if (v === 'https://hunarmandpunjab.pk' && n.parentNode && n.parentNode.tagName === 'A') { v = 'https://www.icsskills.org.pk'; n.parentNode.setAttribute('href', v); }
      if (v.indexOf('By accessing or using either of these websites') === 0 && v.indexOf('"Hunarmand Punjab"') > -1) v = v.replace('"Hunarmand Punjab"', '"ICS"');
      if (v === 'Please note that all system-generated emails and official automated notifications from Hunarmand Punjab are sent exclusively through the') v = 'Please note that all system-generated emails and official automated notifications from ICS are sent exclusively through the';
      if (v === 'hunarmandpunjab.com' && n.parentNode && n.parentNode.tagName === 'STRONG') v = 'icsskills.org.pk';
      if (v === ' email domain. Users are advised to consider emails received from this domain as official communications of Hunarmand Punjab.') v = ' email domain. Users are advised to consider emails received from this domain as official communications of ICS.';
      if (n.parentNode && n.parentNode.closest && n.parentNode.closest('.terms')) {
        if (v === 'Hunarmand Punjab' && n.parentNode.tagName === 'STRONG' && n.parentNode.nextSibling && n.parentNode.nextSibling.nodeValue === '.') v = 'ICS (Institute of Computer Science)';
        if (v === 'hunarmandpunjab.pk' || v === 'www.hunarmandpunjab.pk') v = v.replace('hunarmandpunjab.pk', 'icsskills.org.pk');
        if (v === '@hunarmandpunjab.com') v = '@icsskills.org.pk';
      }
      if ((/^\/privacy-policy\/?$/i.test(location.pathname) || (n.parentNode && n.parentNode.closest && n.parentNode.closest('.terms'))) && v.indexOf('Hunarmand Punjab') > -1) v = v.replace(/Hunarmand Punjab/g, 'ICS');
      if (v.indexOf('Grow Your Skills and Career with Hunarmand Punjab') > -1) v = v.replace('Grow Your Skills and Career with Hunarmand Punjab', 'Grow Your Skills and Career with ICS');
      if (v.indexOf('Welcome to Hunarmand Punjab! We\'re here to help the young people of Punjab') === 0) v = v.replace('Welcome to Hunarmand Punjab!', 'Welcome to ICS!').replace('make Punjab\'s economy stronger', 'make Pakistan\'s economy stronger');
      if (v.indexOf('It\'s easy to become a part of Hunarmand Punjab') === 0) v = v.replace('Hunarmand Punjab', 'ICS');
      if (/^(Hunarmand Punjab|ICS) Strengthen the digital Economy through skills development & Youth Empowerment/.test(v)) v = 'ICS Uplifts the Digital Economy Through Workforce Training & Youth Potential';
      if (v.indexOf('Hunarmand Punjab\u2019s e-learning platform empowers low-income individuals') === 0) v = 'ICS empowers learners with practical digital skills and recognized certifications that open doors to employment, freelancing, and entrepreneurship. While Pakistan adds around 70,000 IT and computer science graduates each year and has hundreds of thousands of tech professionals, a wide skills gap still holds back faster growth. Initiatives like e-Rozgar\u2014alongside digital training drives that have supported over 126,000 jobs and 1,300+ startups\u2014show how strongly targeted skill-building fuels opportunity. Structured, market-aligned learning lowers barriers to entry and directly answers industry talent shortages. As Pakistan\u2019s IT exports climb past $4.6 billion\u2014with IT freelancers alone generating over $1.16 billion\u2014developing job-ready talent strengthens local industries, cuts reliance on foreign expertise, and moves the country closer to regional tech leaders like India and China.';
      if (v.indexOf('Hunarmand Punjab provides the Digital Skills Training and Support Program') === 0) v = 'ICS provides the Digital Skills Training and Support Program aims to empower youth by providing free digital skills education, creating online employment opportunities for a brighter future.';
      if (/Appreciated by Rana Sikandar Hayat/i.test(v)) v = v.replace(/Appreciated by Rana Sikandar Hayat, Minister for School Education at the time of launching/gi, 'Admissions Open at ICS: Digital Marketing & AI, Graphic Designing & AI, Video Editing & Animation, YouTube Monetization');
      if (v.indexOf('03-111-133-053') > -1) v = v.replace(/03-111-133-053/g, ICS_TEL);
      if (/[a-z]+@hunarmandpunjab\.(org\.)?pk/.test(v)) v = v.replace(/[a-z]+@hunarmandpunjab\.(org\.)?pk/g, ICS_MAIL);
      if (v !== n.nodeValue) n.nodeValue = v;
    }
    [].forEach.call(document.querySelectorAll('a[href^="tel:03111133053"], a[href^="mailto:"]'), function (a) {
      var h = a.getAttribute('href');
      if (h.indexOf('tel:') === 0 && h !== 'tel:' + ICS_TEL) a.setAttribute('href', 'tel:' + ICS_TEL);
      else if (/hunarmandpunjab/.test(h)) a.setAttribute('href', 'mailto:' + ICS_MAIL);
    });
  }
  // MSK 2026-12-10: contact page map -> ICS office, Faisalabad.
  var ICS_MAP = 'https://www.google.com/maps?q=' + encodeURIComponent('Rehmania Road, Suleman Town, Faisalabad, Punjab, Pakistan') + '&hl=en&z=16&output=embed';
  function icsMap() {
    [].forEach.call(document.querySelectorAll('.steps-cards'), function (sc) {
      if (sc.classList.contains('s4w-steps') || sc.style.display === 'none' || !/Login Candidate Portal/.test(sc.textContent)) return;
      sc.style.display = 'none';
      var STEPS = [['fa-solid fa-globe', 'Visit Website', 'Visit icsskills.org.pk and choose your course'],
        ['fa-regular fa-file', 'Submit Application', 'Complete and submit your application form'],
        ['fa-solid fa-user-tie', 'Visit for Interview', 'Bring your printed interview pass to our office'],
        ['fa-regular fa-circle-check', 'Confirm Admission', 'Receive confirmation and start learning']];
      var d = document.createElement('div'); d.className = 'steps-cards s4w-steps';
      d.innerHTML = STEPS.map(function (x, i) { return '<div class="step-card text-center"><p class="num">0' + (i + 1) + '</p><i class="' + x[0] + ' green fs-2 mb-4"></i><p class="font-16 mb-1 fw-bold green">' + x[1] + '</p><p class="font-14 fw-medium">' + x[2] + '</p></div>'; }).join('');
      sc.after(d);
    });
    [].forEach.call(document.querySelectorAll('.text-reveal'), function (tr) {
      if (!/^(Grow\s+Your\s+Skills|How\s+to\s+Get\s+Started|Build\s+Your\s+Future)/.test(tr.textContent)) return;
      [].forEach.call(tr.children, function (w) {
        var t = w.textContent.replace(/\u00a0/g, ' ').trim();
        if (t === 'Hunarmand') w.textContent = 'ICS\u00a0';
        else if (t === 'Punjab' && w.style.display !== 'none') w.style.display = 'none';
      });
    });
    [].forEach.call(document.querySelectorAll('p.d-content'), function (p) {
      if (!/independent initiative aimed at equipping/.test(p.textContent) || (p.nextElementSibling && p.nextElementSibling.className.indexOf('s4w-home-about') > -1)) return;
      p.style.display = 'none';
      var q = document.createElement('p'); q.className = 'white font-16 d-content s4w-home-about';
      q.textContent = 'We\u2019ve been one of the top names in the digital content space, working with top content creators, ad agencies, tech companies, and digital studios. Our vision is to empower Pakistan\u2019s youth with future-ready IT and digital skills through practical, industry-focused training. We help young people create content, build sustainable careers, earn online, and contribute to Pakistan\u2019s digital economy, creating a skilled, innovative, and globally competitive workforce.';
      p.after(q);
      var tag = p.previousElementSibling; if (tag && tag.textContent === 'Hunarmand Punjab') tag.textContent = 'ICS (Institute of Computer Science)';
    });
    [].forEach.call(document.querySelectorAll('iframe[src*="youtube.com/embed/"][src*="autoplay=1"]'), function (f) { f.setAttribute('src', f.getAttribute('src').replace('autoplay=1', 'autoplay=0')); });
    [].forEach.call(document.querySelectorAll('img[src="/static/media/grow.fb9a84d66316eb8a057c.png"]'), function (im) { im.setAttribute('src', '/static/media/grow.fb9a84d66316eb8a057c.png?v=ics2'); });
    [].forEach.call(document.querySelectorAll('img[src="/Abstract-Profile-Photo-Instagram-Post-1.webp"]'), function (im) { im.setAttribute('src', '/Abstract-Profile-Photo-Instagram-Post-1.webp?v=ics2'); });
    [].forEach.call(document.querySelectorAll('iframe[src*="google.com/maps"]'), function (f) {
      if (f.getAttribute('src') !== ICS_MAP) f.setAttribute('src', ICS_MAP);
    });
  }
  new MutationObserver(icsMap).observe(document.documentElement, { childList: true, subtree: true });
  new MutationObserver(contacts).observe(document.documentElement, { childList: true, subtree: true });
  new MutationObserver(copyright).observe(document.documentElement, { childList: true, subtree: true });
  new MutationObserver(stats).observe(document.documentElement, { childList: true, subtree: true });
  new MutationObserver(function () { hideDisclaimer(); renumber(); disclaimerModal(); }).observe(document.documentElement, { childList: true, subtree: true });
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

  /* Hero: keep ONLY the "Build Your Future with ICS" banner (IMG_9821) for now.
   * Points every hero slide at IMG_9821, hides the carousel dots, and FREEZES the
   * slider (stops autoplay) while there is a single banner — the sliding animation
   * only runs when more than one distinct banner is shown. The other banner files
   * (IMG_9822-9825) stay on disk — delete this block to bring them back. */
  var HERO_KEEP = '/images/IMG_9821.JPG.jpeg?v=v3';
  function heroSingle() {
    var imgs = document.querySelectorAll('img[src*="IMG_982"]');
    [].forEach.call(imgs, function (i) {
      var s = i.getAttribute('src') || '';
      if (s.indexOf('IMG_9821') < 0) i.setAttribute('src', HERO_KEEP);
    });
    if (!document.getElementById('s4w-hero-single-css')) {
      var st = document.createElement('style'); st.id = 's4w-hero-single-css';
      st.textContent = '.hero .swiper-pagination{display:none!important}';
      (document.head || document.documentElement).appendChild(st);
    }
    // Count distinct banners actually shown; animate only when there are 2+.
    var seen = {}; [].forEach.call(imgs, function (i) { seen[(i.getAttribute('src') || '').split('?')[0]] = 1; });
    var distinct = Object.keys(seen).length;
    var el = document.querySelector('.hero .swiper'); var sw = el && el.swiper;
    if (sw && distinct <= 1) {
      try {
        if (sw.autoplay && sw.autoplay.running) sw.autoplay.stop();
        sw.allowTouchMove = false;
      } catch (e) {}
    }
  }
  document.addEventListener('DOMContentLoaded', heroSingle); heroSingle();
  new MutationObserver(heroSingle).observe(document.documentElement, { childList: true, subtree: true });

  /* Primary buttons: keep them brand GREEN #157347 on the slate site (MSK).
   * Covers APPLY NOW and every solid .btn-success/.btn-green (e.g. Submit
   * Application, Upload file) — the colour never changes on hover/focus/active
   * (no slate, no dim). Outline buttons (.btn-outline-success, e.g. "Take photo")
   * show green border+text and fill green on hover. data-s4w-t keeps the colour
   * theme from recolouring these values. */
  function applyBtnColors() {
    if (document.getElementById('s4w-applybtn-css')) return;
    var ab = document.createElement('style'); ab.id = 's4w-applybtn-css'; ab.dataset.s4wT = 1;
    ab.textContent =
      '.btn-success,.btn-green,a.btn-success,a.btn-green,'
      + '.btn-success:hover,.btn-green:hover,a.btn-success:hover,a.btn-green:hover,'
      + '.btn-success:focus,.btn-green:focus,.btn-success:active,.btn-green:active{'
      + 'background-color:#157347!important;border-color:#157347!important;color:#fff!important;opacity:1!important;box-shadow:none!important}'
      + '.btn-outline-success{color:#157347!important;border-color:#157347!important;background-color:transparent!important;opacity:1!important}'
      + '.btn-outline-success:hover,.btn-outline-success:focus,.btn-outline-success:active{background-color:#157347!important;border-color:#157347!important;color:#fff!important;opacity:1!important}';
    (document.head || document.documentElement).appendChild(ab);
  }
  document.addEventListener('DOMContentLoaded', applyBtnColors); applyBtnColors();
  new MutationObserver(applyBtnColors).observe(document.documentElement, { childList: true, subtree: true });

  /* Videos: hide the YouTube "Video Playlist" block for now (MSK will attach his own
   * channel playlist later). Hides ONLY the video slider inside .digital-punjab; the
   * intro/about block (.digital.breadcrums) above it stays. Delete this to restore. */
  function hideVideos() {
    if (document.getElementById('s4w-hidevideos-css')) return;
    var vc = document.createElement('style'); vc.id = 's4w-hidevideos-css'; vc.dataset.s4wT = 1;
    vc.textContent = '.digital-punjab .video-slider-container.vid-wrapper{display:none!important}';
    (document.head || document.documentElement).appendChild(vc);
  }
  document.addEventListener('DOMContentLoaded', hideVideos); hideVideos();
  new MutationObserver(hideVideos).observe(document.documentElement, { childList: true, subtree: true });

  /* Nav: hide the old candidate-system menu items the lite site doesn't use —
   * "Candidate Login" (/login) and "Candidate Portal" (/admission-result). The
   * desktop header already drops these, but the mobile hamburger menu still showed
   * them. Scoped to header/nav menus only (does not touch body links or routes). */
  var OLD_NAV = ['/login', '/admission-result'];
  function hideOldNav() {
    OLD_NAV.forEach(function (h) {
      [].forEach.call(document.querySelectorAll('a[href="' + h + '"]'), function (a) {
        if (!a.closest('header, nav, .navbar, .navbar-collapse, .navbar-nav, .offcanvas')) return;
        var box = a.closest('li, .nav-item, .dropdown-item') || a;
        if (box.style.display !== 'none') box.style.display = 'none';
      });
    });
  }
  document.addEventListener('DOMContentLoaded', hideOldNav); hideOldNav();
  new MutationObserver(hideOldNav).observe(document.documentElement, { childList: true, subtree: true });

  /* Mobile: surface APPLY NOW into the header bar (top-right) instead of leaving it
   * inside the hamburger drawer. A compact button is injected next to the logo/menu,
   * shown only below the navbar's xl breakpoint (<1200px); the drawer's own APPLY NOW
   * is hidden on mobile to avoid duplication. Desktop (>=1200px) stays unchanged.
   * The link routes to /register via the existing s4w-register.js click handler. */
  function mobileApplyBtn() {
    if (!document.getElementById('s4w-mobile-apply-css')) {
      var st = document.createElement('style'); st.id = 's4w-mobile-apply-css'; st.dataset.s4wT = 1;
      st.textContent =
        '.s4w-mobile-apply{display:none!important}'
        + '@media(max-width:1199.98px){'
        + '.s4w-mobile-apply{display:inline-flex!important;align-items:center;margin-left:auto;margin-right:.25rem;padding:7px 18px!important;font-family:"Poppins",sans-serif!important;font-size:13px!important;font-weight:600!important;border-radius:999px!important;white-space:nowrap;line-height:1}'
        + '.offcanvas .register-btn,.offcanvas .auth-buttons{display:none!important}'
        + '.navbar .container-fluid{position:relative}'
        + '.navbar .container-fluid>.d-flex.align-items-center>.navbar-brand.logos{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);margin:0!important}'
        + '}';
      (document.head || document.documentElement).appendChild(st);
    }
    var tog = document.querySelector('.navbar-toggler');
    var cont = tog && tog.closest('.container-fluid, .container');
    if (cont && !cont.querySelector('#s4w-mobile-apply-btn')) {
      var a = document.createElement('a');
      a.id = 's4w-mobile-apply-btn';
      a.href = '/apply-now';
      a.className = 'btn btn-success s4w-mobile-apply';
      a.textContent = 'APPLY NOW';
      cont.appendChild(a);
    }
  }
  document.addEventListener('DOMContentLoaded', mobileApplyBtn); mobileApplyBtn();
  new MutationObserver(mobileApplyBtn).observe(document.documentElement, { childList: true, subtree: true });

  /* Section colour + spacing fixes (MSK):
   * - "Why choose ICS" stats block (.platform.white) had a hardcoded near-black that
   *   the slate theme didn't recolour -> set it to the site slate #1E293B (same as the
   *   footer .footer.white and the intro card), so it matches the rest of the site.
   * - The partners section (.s4w-partners) loses its top padding on mobile, so its
   *   heading sat flush against the section above -> restore top spacing below 992px. */
  function sectionFixes() {
    if (document.getElementById('s4w-sectionfix-css')) return;
    var st = document.createElement('style'); st.id = 's4w-sectionfix-css'; st.dataset.s4wT = 1;
    st.textContent =
      '.platform.white{background-color:#1E293B!important}'
      + '@media(max-width:991px){.s4w-partners.container{padding-top:40px!important}}';
    (document.head || document.documentElement).appendChild(st);
  }
  document.addEventListener('DOMContentLoaded', sectionFixes); sectionFixes();
  new MutationObserver(sectionFixes).observe(document.documentElement, { childList: true, subtree: true });
})();
