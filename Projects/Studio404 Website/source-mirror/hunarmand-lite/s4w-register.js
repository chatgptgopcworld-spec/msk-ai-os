/* s4w-register.js — lite copy only. Turns "Apply Now" into a direct path to the
 * New Registration form and reshapes that form:
 *  - header: no "Candidate Login"; every Apply Now link opens /register directly
 *  - form: no Step 1/2/3 strip, disclaimer cut to its first sentence, no Password /
 *    Referral Code / Second Course, "First Course" -> "Select Course"
 *  - Highest Qualification: Matric / Intermediate / University follow-up fields
 *  - Upload Documents: CNIC front + back (any file, or a live-camera photo)
 * Display copy: the form is checked here and never sent to any server.
 * Remove this file and its <script> tag in index.html to undo. */
(function () {
  var REG = '/register';
  var clean = function (p) { return String(p || '').toLowerCase().split(/[?#]/)[0].replace(/\/+$/, '') || '/'; };
  if (clean(location.pathname) === '/apply-now') history.replaceState(null, '', REG);

  function go(path) { history.pushState(null, '', path); dispatchEvent(new PopStateEvent('popstate', { state: null })); scrollTo(0, 0); }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
    var p; try { p = clean(new URL(a.getAttribute('href'), location.href).pathname); } catch (x) { return; }
    if (p === '/apply-now' || p === '/register') { e.preventDefault(); e.stopImmediatePropagation(); go(REG); }
  }, true);

  function headerSweep() {
    var hs = document.querySelectorAll('header a[href], nav a[href], .navbar a[href]');
    for (var i = 0; i < hs.length; i++) {
      var a = hs[i];
      if (/^\s*candidate login\s*$/i.test(a.textContent) && a.style.display !== 'none') {
        var box = a.closest('li, .nav-item') || a; box.style.display = 'none';
      }
    }
  }

  var YEARS = (function () { var y = new Date().getFullYear(), o = ''; for (var i = y; i >= 1970; i--) o += '<option>' + i + '</option>'; return o; })();
  var css = document.createElement('style');
  css.textContent =
    '.s4w-sub{background:#f6faf8;border:1px solid #e1ece6;border-radius:10px;padding:14px 16px 2px;margin:-4px 0 16px}' +
    '.s4w-sub h6{font-weight:600;font-size:14px;color:#079560;margin:0 0 10px}' +
    '.s4w-up{border:1px dashed #b9d6c7;border-radius:12px;padding:16px;background:#fbfdfc;height:100%}' +
    '.s4w-up .t{font-weight:600;margin-bottom:10px}' +
    '.s4w-up .acts{display:flex;gap:8px;flex-wrap:wrap}' +
    '.s4w-up .btn{border-radius:999px;font-size:14px;padding:8px 16px}' +
    '.s4w-prev{margin-top:12px;display:none;align-items:center;gap:12px}' +
    '.s4w-prev img{width:96px;height:64px;object-fit:cover;border-radius:8px;border:1px solid #dfe7e3}' +
    '.s4w-prev .nm{font-size:13px;word-break:break-all}' +
    '.s4w-err{color:#dc3545;font-size:13px;margin-top:6px}' +
    '.s4w-cam{position:fixed;inset:0;background:rgba(10,25,20,.8);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px}' +
    '.s4w-cam .box{background:#fff;border-radius:16px;padding:16px;max-width:560px;width:100%}' +
    '.s4w-cam video{width:100%;border-radius:10px;background:#000;max-height:60vh}' +
    '.s4w-ok{background:#e6f4ea;border:1px solid #b7dfc4;color:#06774d;border-radius:12px;padding:16px;margin-top:16px;font-weight:500}';
  document.head.appendChild(css);

  function group(form, name) { var el = form.querySelector('[name="' + name + '"]'); return el ? el.closest('.mb-3') || el.parentElement : null; }
  function hide(el) { if (el) el.style.display = 'none'; }

  function enhance(form) {
    if (form.dataset.s4w) return; form.dataset.s4w = '1';
    var reg = form.closest('.register') || document;
    var steps = reg.querySelector('.stepers'); if (steps) hide(steps.closest('.row'));
    var disc = [].find.call(form.querySelectorAll('p'), function (p) { return /Before submitting/.test(p.textContent); });
    if (disc) disc.textContent = 'Before submitting this Admission Form, please ensure that all personal, educational, and contact information is accurate and complete.';
    form.noValidate = true;
    ['secondCourse', 'referralCode', 'password'].forEach(function (n) {
      hide(group(form, n)); var el = form.querySelector('[name="' + n + '"]'); if (el) el.required = false; });
    var w = document.createTreeWalker(form, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) if (/^\s*First Course\s*$/i.test(w.currentNode.nodeValue)) w.currentNode.nodeValue = 'Select Course ';

    var qSel = form.querySelector('[name="qualification"]'), selCls = qSel ? qSel.className : 'form-select p-3';
    var inCls = (form.querySelector('[name="city"]') || {}).className || 'form-control p-3';
    var yearSel = function (k) { return '<select class="' + selCls + '" data-s4w="' + k + '" required><option value="">Select year</option>' + YEARS + '</select>'; };
    var field = function (label, html) { return '<div class="col-md-6 mb-3"><label class="mb-2">' + label + ' <span class="text-danger">*</span></label>' + html + '</div>'; };
    var row = function (title, inner) { return '<div class="s4w-sub"><h6>' + title + '</h6><div class="row">' + inner + '</div></div>'; };
    var matric = row('Matric', field('Passing Year', yearSel('matricYear')));
    var inter = row('Intermediate / DAE (Diploma)', field('Passing Year', yearSel('interYear')));
    var sems = ''; for (var s = 1; s <= 8; s++) sems += '<option value="' + s + '">Semester ' + s + '</option>';
    var uni = row('University',
      '<div class="col-md-6 mb-3"><label class="mb-2">Degree Status <span class="text-danger">*</span></label><select class="' + selCls + '" data-s4w="uniStatus" required><option value="">Select Degree Status</option><option value="passout">Graduate</option><option value="studying">Currently Enrolled (In Progress)</option></select></div>' +
      '<div class="col-md-6 mb-3" data-s4w-show="passout" style="display:none"><label class="mb-2">Graduation Year <span class="text-danger">*</span></label>' + yearSel('uniYear') + '</div>' +
      '<div class="col-md-6 mb-3" data-s4w-show="studying" style="display:none"><label class="mb-2">Current Semester <span class="text-danger">*</span></label><select class="' + selCls + '" data-s4w="semester" required><option value="">Select semester</option>' + sems + '</select></div>');
    // Parent / Guardian details (right after the candidate's mobile number).
    var gBox = document.createElement('div'); gBox.className = 's4w-sub s4w-guardian mb-3';
    var inCls = (form.querySelector('[name="fullName"]') || {}).className || 'form-control p-3';
    var gField = function (label, key, ph, extra) { return '<div class="col-md-' + '6' + ' mb-3"><label class="mb-2">' + label + ' <span class="text-danger">*</span></label><input class="' + inCls + '" type="text" data-s4w="' + key + '" placeholder="' + ph + '" ' + (extra || '') + ' required></div>'; };
    gBox.innerHTML = '<h6>Parent / Guardian Details</h6><div class="row">' +
      gField('Parent / Guardian Name', 'guardianName', 'Enter the name of your parent or guardian.') +
      gField('Parent / Guardian Phone', 'guardianPhone', 'e.g. 03001234567', 'maxlength="11" inputmode="numeric"') + '</div>';
    var gAfter = group(form, 'mobile') || group(form, 'permanentAddress'); if (gAfter) gAfter.after(gBox); else form.appendChild(gBox);
    var qBox = document.createElement('div'); qBox.className = 's4w-qual';
    var qGroup = group(form, 'qualification'); if (qGroup) qGroup.after(qBox);
    function syncUni() {
      var st = qBox.querySelector('[data-s4w="uniStatus"]'); if (!st) return;
      qBox.querySelectorAll('[data-s4w-show]').forEach(function (c) { c.style.display = c.getAttribute('data-s4w-show') === st.value ? '' : 'none'; });
    }
    [].forEach.call(form.querySelectorAll('select[name="qualification"] option'), function (o) {
      if (/^\s*intermediate\s*$/i.test(o.textContent)) o.textContent = 'Intermediate / DAE (Diploma)';
    });
    function renderQual() {
      var v = (qSel && qSel.value || '').toLowerCase();
      qBox.innerHTML = /matric/.test(v) ? matric : /inter/.test(v) ? inter : /bachelor|higher|univ/.test(v) ? uni : '';
      var st = qBox.querySelector('[data-s4w="uniStatus"]'); if (st) st.addEventListener('change', syncUni);
    }
    // Delegated, so it keeps working even if React re-renders the select.
    var lastQ = null;
    function onQual() { var q = form.querySelector('[name="qualification"]'); if (!q) return; qSel = q; if (q.value === lastQ) return; lastQ = q.value; renderQual(); }
    form.addEventListener('change', function (e) { if (e.target.name === 'qualification') onQual(); });
    form.addEventListener('input', function (e) { if (e.target.name === 'qualification') onQual(); });
    onQual();

    var up = document.createElement('div'); up.className = 'mb-3 s4w-docs';
    up.innerHTML = '<label class="mb-2 fw-semibold">Upload Documents <span class="text-muted fw-normal small">(optional)</span></label>' +
      '<p class="text-muted small mb-3">Upload a copy of your CNIC / B-Form (any file format), or take a photo with your camera.</p><div class="row g-3">' +
      ['front', 'back'].map(function (k) {
        return '<div class="col-md-6"><div class="s4w-up" data-doc="' + k + '"><div class="t">CNIC ' + (k === 'front' ? 'Front' : 'Back') + ' Copy</div>' +
          '<div class="acts"><button type="button" class="btn btn-success s4w-pick"><i class="fas fa-upload me-1"></i> Upload file</button>' +
          '<button type="button" class="btn btn-outline-success s4w-camb"><i class="fas fa-camera me-1"></i> Take photo</button></div>' +
          '<input type="file" class="d-none s4w-file"><input type="file" accept="image/*" capture="environment" class="d-none s4w-capfile">' +
          '<div class="s4w-prev"><img alt=""><div><div class="nm"></div><a href="#" class="small text-danger s4w-rm">Remove</a></div></div></div></div>';
      }).join('') + '</div>';
    var agree = form.querySelector('#agreement'); var agreeGroup = agree ? agree.closest('.mb-3') || agree.parentElement : null;
    if (agreeGroup) agreeGroup.before(up); else form.appendChild(up);
    var docs = {};
    function setDoc(card, file) {
      docs[card.dataset.doc] = file || null;
      var pv = card.querySelector('.s4w-prev'), img = pv.querySelector('img');
      if (!file) { pv.style.display = 'none'; return; }
      pv.style.display = 'flex'; pv.querySelector('.nm').textContent = file.name + ' (' + Math.ceil(file.size / 1024) + ' KB)';
      if (/^image\//.test(file.type)) { img.style.display = ''; img.src = URL.createObjectURL(file); } else img.style.display = 'none';
      var e = card.querySelector('.s4w-err'); if (e) e.remove();
    }
    up.querySelectorAll('.s4w-up').forEach(function (card) {
      var f = card.querySelector('.s4w-file'), cf = card.querySelector('.s4w-capfile');
      card.querySelector('.s4w-pick').onclick = function () { f.click(); };
      f.onchange = function () { setDoc(card, f.files[0]); };
      cf.onchange = function () { setDoc(card, cf.files[0]); };
      card.querySelector('.s4w-rm').onclick = function (e) { e.preventDefault(); f.value = cf.value = ''; setDoc(card, null); };
      card.querySelector('.s4w-camb').onclick = function () { openCamera(card, cf); };
    });

    function openCamera(card, fallback) {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { fallback.click(); return; }
      var ov = document.createElement('div'); ov.className = 's4w-cam';
      ov.innerHTML = '<div class="box"><div class="fw-semibold mb-2">Take a photo of your CNIC ' + (card.dataset.doc === 'front' ? 'front' : 'back') + '</div>' +
        '<video autoplay playsinline muted></video><div class="d-flex gap-2 justify-content-end mt-3">' +
        '<button type="button" class="btn btn-light rounded-pill px-3 s4w-x">Cancel</button>' +
        '<button type="button" class="btn btn-success rounded-pill px-3 s4w-snap"><i class="fas fa-camera me-1"></i> Capture</button></div></div>';
      document.body.appendChild(ov);
      var video = ov.querySelector('video'), stream = null;
      function close() { if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); ov.remove(); }
      ov.querySelector('.s4w-x').onclick = close;
      navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }).then(function (s) { stream = s; video.srcObject = s; })
        .catch(function () { close(); fallback.click(); });
      ov.querySelector('.s4w-snap').onclick = function () {
        if (!video.videoWidth) return;
        var c = document.createElement('canvas'); c.width = video.videoWidth; c.height = video.videoHeight;
        c.getContext('2d').drawImage(video, 0, 0);
        c.toBlob(function (b) { setDoc(card, new File([b], 'cnic-' + card.dataset.doc + '-camera.jpg', { type: 'image/jpeg' })); close(); }, 'image/jpeg', 0.92);
      };
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault(); e.stopImmediatePropagation();
      form.querySelectorAll('.s4w-err').forEach(function (x) { x.remove(); });
      var bad = null;
      function flag(el, msg) { var d = document.createElement('div'); d.className = 's4w-err'; d.textContent = msg; el.after(d); bad = bad || el; }
      form.querySelectorAll('input, select, textarea').forEach(function (el) {
        if (el.type === 'file' || el.type === 'hidden' || el.offsetParent === null) return;
        if (el.type === 'checkbox') { if (el.required && !el.checked) flag(el.closest('.mb-3') || el, 'Please accept the declaration.'); return; }
        var req = el.required || el.hasAttribute('data-s4w') || ['fullName','fatherName','cnic','email','mobile','dateOfBirth','gender','qualification','firstCourse','city','permanentAddress'].indexOf(el.name) > -1;
        if (req && !String(el.value).trim()) flag(el, 'This field is required.');
      });
      var old = form.querySelector('.s4w-ok'); if (old) old.remove();
      if (bad) { bad.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
      // Build the Interview Pass from what the candidate entered (local only, nothing is sent anywhere).
      function val(n) { var el = form.querySelector('[name="' + n + '"]'); if (!el) return ''; if (el.tagName === 'SELECT') { var o = el.options[el.selectedIndex]; return o && el.value ? o.text.trim() : ''; } return String(el.value || '').trim(); }
      function gv(k) { var el = gBox.querySelector('[data-s4w="' + k + '"]'); return el ? String(el.value || '').trim() : ''; }
      function sv(k) { var el = qBox.querySelector('[data-s4w="' + k + '"]'); if (!el || !el.value) return ''; return el.options[el.selectedIndex].text.trim(); }
      var qd = '', ql = 'Passing Year';
      if (sv('matricYear')) qd = sv('matricYear');
      else if (sv('interYear')) qd = sv('interYear');
      else if (sv('uniStatus')) { ql = 'Degree Status'; var stv = (qBox.querySelector('[data-s4w="uniStatus"]') || {}).value; qd = sv('uniStatus') + (stv === 'passout' ? (sv('uniYear') ? ' · ' + sv('uniYear') : '') : (sv('semester') ? ' · ' + sv('semester') : '')); }
      var data = {
        appNo: form.dataset.s4wAppNo || (form.dataset.s4wAppNo = window.S4WPass ? S4WPass.appNo() : ''),
        fullName: val('fullName'), fatherName: val('fatherName'), cnic: val('cnic'), dob: val('dateOfBirth'), gender: val('gender'),
        mobile: val('mobile'), email: val('email'), city: val('city'), address: val('permanentAddress'),
        guardianName: gv('guardianName'), guardianPhone: gv('guardianPhone'),
        qualification: val('qualification'), qualDetailLabel: ql, qualDetail: qd, course: val('firstCourse'),
        docs: { front: !!docs.front, back: !!docs.back }
      };
      var ok = document.createElement('div'); ok.className = 's4w-ok';
      ok.innerHTML = '<i class="fas fa-circle-check me-2"></i>Application submitted. Your Interview Pass is ready. <a href="#" class="s4w-view fw-semibold text-success">View / download pass</a>' +
        '<div class="small fw-normal mt-1 text-muted">Local preview copy: nothing was sent to any server.</div>';
      form.appendChild(ok);
      if (window.S4WRecords) S4WRecords.addApplication(data);
      var open = function () { if (window.S4WPass) S4WPass.show(data); };
      ok.querySelector('.s4w-view').onclick = function (ev) { ev.preventDefault(); open(); };
      open();
    }, true);
  }

  function tick() {
    headerSweep();
    if (clean(location.pathname) === REG) { var f = document.querySelector('.register form'); if (f) enhance(f); }
  }
  new MutationObserver(tick).observe(document.documentElement, { childList: true, subtree: true });
  addEventListener('popstate', function () { setTimeout(tick, 0); });
})();
