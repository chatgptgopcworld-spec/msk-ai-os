/* Bridge: makes the original aitutorpk.com public pages work without the PHP server.
   The pages' HTML and CSS are the originals; this file only handles form submits and applies the bug fixes. */
(function () {
  const PAGE = document.currentScript.dataset.page;
  const $ = (s, r = document) => r.querySelector(s);
  const onSubmit = (form, fn) => form && form.addEventListener('submit', e => { e.preventDefault(); e.stopImmediatePropagation(); fn(new FormData(form), form); }, true);
  const okPw = p => p.length >= 8 && /\d/.test(p) && /[a-z]/i.test(p);
  function alertBox(form, msg, kind = 'error') {
    let a = form.parentNode.querySelector('.alert-bridge');
    if (!a) { a = document.createElement('div'); a.className = 'alert-bridge alert alert-' + kind; form.parentNode.insertBefore(a, form); }
    a.className = 'alert-bridge alert alert-' + kind;
    a.style.cssText = kind === 'error' ? 'background:#FEF2F2;color:#DC2626;border:1px solid #FECACA;padding:.7rem .85rem;border-radius:10px;margin-bottom:1.1rem;font-size:.85rem' : 'background:#ECFDF5;color:#047857;border:1px solid #A7F3D0;padding:.7rem .85rem;border-radius:10px;margin-bottom:1.1rem;font-size:.85rem';
    a.textContent = msg; a.scrollIntoView({ block: 'nearest' });
  }

  /* ---------- Login ---------- */
  if (PAGE === 'login') {
    const form = $('form'); const s = Auth.user(); if (s) location.replace(Auth.home(s.role));
    onSubmit(form, fd => {
      const u = Auth.login(fd.get('email') || '', fd.get('password') || '');
      if (u === 'disabled') return alertBox(form, 'Your account is waiting for school approval.');
      if (!u) return alertBox(form, 'Invalid email or password.');
      DB.log('Login', u.name); DB.save(); location.href = Auth.home(u.role);
    });
    // Demo accounts (the prototype has no real users)
    const D = [['Admin', 'admin@demo.pk', 'Admin@123'], ['Teacher', 'teacher@demo.pk', 'Teacher@123'], ['Parent', 'parent@demo.pk', 'Parent@123'], ['Student', 'student@demo.pk', 'Student@123'], ['Board + AI', 'board@demo.pk', 'Board@123']];
    const box = document.createElement('div');
    box.style.cssText = 'margin-top:14px;padding:10px;border:1px dashed #c7d2fe;border-radius:10px;font-size:12px;color:#475569;text-align:center';
    box.innerHTML = 'Demo accounts: ' + D.map(d => `<a href="#" data-e="${d[1]}" data-p="${d[2]}" style="color:#3b4bb7;font-weight:700;margin:0 4px">${d[0]}</a>`).join('·');
    box.onclick = e => { const a = e.target.closest('a'); if (!a) return; e.preventDefault(); form.email.value = a.dataset.e; form.password.value = a.dataset.p; form.requestSubmit(); };
    form.after(box);
  }

  /* ---------- Forgot password ---------- */
  if (PAGE === 'forgot') {
    const form = $('form'); let user = null, code = '', exp = 0;
    const field = (label, name, type, ph) => `<div class="form-group"><label class="form-label">${label}</label><div class="input-wrap"><span class="input-icon">${type === 'password' ? '&#128274;' : '&#128273;'}</span><input type="${type}" name="${name}" class="form-input" required placeholder="${ph}"></div></div>`;
    onSubmit(form, function step(fd) {
      if (!user) {
        user = DB.d.users.find(u => u.email.toLowerCase() === String(fd.get('email')).trim().toLowerCase());
        if (!user) return alertBox(form, 'No account found with this email.');
        code = String(Math.floor(100000 + Math.random() * 900000)); exp = Date.now() + 600000;
        alertBox(form, `A 6-digit code has been sent to ${user.email}. (Demo: your code is ${code})`, 'success');
        form.innerHTML = field('6-digit code', 'code', 'text', '••••••') + field('New password', 'pw1', 'password', '8+ characters, a letter and a number') + field('Confirm password', 'pw2', 'password', 'Repeat password') + '<button type="submit" class="submit-btn">Reset Password</button>';
        return;
      }
      if (Date.now() > exp) return alertBox(form, 'This code has expired. Reload the page to get a new one.');
      if (String(fd.get('code')).trim() !== code) return alertBox(form, 'Invalid code.');
      if (!okPw(fd.get('pw1'))) return alertBox(form, 'Password must be at least 8 characters with a letter and a number.');
      if (fd.get('pw1') !== fd.get('pw2')) return alertBox(form, 'Passwords do not match.');
      user.pw = fd.get('pw1'); DB.log('Password reset', user.email); DB.save();
      alertBox(form, 'Password changed. Redirecting to login…', 'success'); setTimeout(() => location.href = 'login.html', 1300);
    });
  }

  /* ---------- Student / parent / teacher sign-up ---------- */
  if (PAGE === 'signup') {
    const form = $('form');
    // FIX: Grade list mixed in school-made classes (duplicates, typos, "check123"). Keep one clean standard list.
    const g = form.querySelector('[name=grade_id]');
    if (g) { const keep = ['Play Group', 'Nursery', 'KG', 'Prep', 'Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5', 'Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10 (Matric)', 'Class 11 (1st Year)', 'Class 12 (2nd Year)']; g.innerHTML = '<option value="">Select Grade</option>' + keep.map(k => `<option value="${k}">${k}</option>`).join(''); }
    // FIX: Board list was missing Sindh, Balochistan, AJK and others.
    const b = form.querySelector('[name=board_id]');
    if (b) { const have = [...b.options].map(o => o.textContent.trim()); ['BISE Peshawar', 'BISE Mardan', 'BISE Swat', 'BISE Karachi (Secondary)', 'BIE Karachi (Intermediate)', 'BISE Hyderabad', 'BISE Sukkur', 'BISE Larkana', 'BISE Quetta', 'BISE Mirpur (AJK)', 'Aga Khan University EB', 'Cambridge (O/A Level)'].forEach(n => { if (!have.includes(n)) b.add(new Option(n, n)); }); }
    // FIX: child's email is optional (many young children have none).
    const ce = form.querySelector('[name=child_email]');
    if (ce) { ce.required = false; ce.placeholder = "child@email.com or roll number (optional)"; const lab = ce.closest('.form-group, div')?.querySelector('label'); if (lab) lab.innerHTML = lab.innerHTML.replace(/\s*\*\s*$/, '') + ' <small style="font-weight:400;color:#94a3b8">(optional)</small>'; }
    onSubmit(form, fd => {
      const role = fd.get('role'), name = String(fd.get('full_name') || '').trim(), email = String(fd.get('email') || '').trim().toLowerCase(), pw = String(fd.get('password') || '');
      if (!role) return alertBox(form, 'Please choose Student, Parent or Teacher.');
      if (!name || !email) return alertBox(form, 'Please fill in your name and email.');
      if (!/^\S+@\S+\.\S+$/.test(email)) return alertBox(form, 'Enter a valid email address.');
      if (!okPw(pw)) return alertBox(form, 'Password must be at least 8 characters with a letter and a number.');
      if (DB.d.users.some(u => u.email.toLowerCase() === email)) return alertBox(form, 'An account with this email already exists.');
      const u = { id: uid('u'), name, email, pw, role, status: 'Active' };
      if (role === 'student') {
        const grade = fd.get('grade_id'); if (!grade || !fd.get('board_id')) return alertBox(form, 'Please select your board and grade.');
        const map = { 'Class 10 (Matric)': 'Class 10', KG: 'Prep' }; const cn = SEED_INFO.classNames.indexOf(map[grade] || grade);
        const s = { id: uid('s'), name, classId: 'c' + Math.max(0, cn), roll: Math.max(...DB.d.students.map(x => +x.roll)) + 1, father: '—', phone: '', status: 'Active', admitted: TODAY, parentId: null, ai: true, email };
        DB.d.students.push(s); u.studentId = s.id; u.role = cn >= 11 ? 'board' : 'student';
      }
      if (role === 'parent') {
        const q = String(fd.get('child_email') || '').trim().toLowerCase();
        if (q) { const kid = DB.d.students.find(s => (s.email || '').toLowerCase() === q || String(s.roll) === q); DB.d.parentRequests.unshift({ id: uid('pr'), parentId: u.id, studentName: kid ? kid.name : q, studentId: kid ? kid.id : null, type: 'Link child (' + (fd.get('relation_type') || 'parent') + ')', date: TODAY, status: 'Pending' }); }
      }
      if (role === 'teacher') { const t = { id: uid('t'), name, subject: '—', phone: '', email, salary: 0, status: 'Pending', joined: TODAY }; DB.d.teachers.push(t); u.teacherId = t.id; u.status = 'Pending'; }
      DB.d.users.push(u); DB.log('Sign-up', name + ' (' + u.role + ')'); DB.save();
      if (u.status !== 'Active') { alertBox(form, 'Account created. Your school admin must approve it before you can sign in.', 'success'); form.reset(); return; }
      Auth.login(email, pw); alertBox(form, 'Account created! Opening your dashboard…', 'success'); setTimeout(() => location.href = Auth.home(u.role), 900);
    });
  }

  /* ---------- School registration ---------- */
  if (PAGE === 'register') {
    const form = $('#regForm') || $('form');
    // FIX: admin password minimum was 6 here but 8 everywhere else.
    const ap = form.querySelector('[name=admin_password]'); if (ap) { ap.minLength = 8; ap.placeholder = 'Minimum 8 characters'; }
    onSubmit(form, fd => {
      for (const k of ['school_name', 'city', 'phone', 'principal_name', 'admin_name', 'admin_email', 'admin_password']) if (form.querySelector(`[name=${k}]`) && !String(fd.get(k) || '').trim()) return alertBox(form, 'Please fill in all required fields.');
      if (!okPw(String(fd.get('admin_password')))) return alertBox(form, 'Admin password must be at least 8 characters with a letter and a number.');
      (DB.d.registrations = DB.d.registrations || []).unshift({ id: uid('rg'), school: fd.get('school_name'), city: fd.get('city'), phone: fd.get('phone'), admin: fd.get('admin_name'), email: fd.get('admin_email'), plan: fd.get('selected_plan'), date: TODAY, status: 'Pending approval' });
      DB.save();
      form.outerHTML = `<div style="text-align:center;padding:2.5rem 1rem"><div style="font-size:3.5rem">🎉</div><h2>Registration submitted!</h2><p style="color:#64748b">We will review <b>${H.esc(fd.get('school_name'))}</b> and approve it within 24 hours. You'll get an email at <b>${H.esc(fd.get('admin_email'))}</b>.</p><p><a href="admin.html" style="color:#10b981;font-weight:700">Preview the admin dashboard (demo) →</a></p></div>`;
    });
  }

  /* ---------- Homepage / For-students contact form ---------- */
  if (PAGE === 'index' || PAGE === 'for-students') {
    const form = $('#contactForm');
    onSubmit(form, fd => { (DB.d.contacts = DB.d.contacts || []).unshift({ id: uid('ct'), name: fd.get('name'), email: fd.get('email'), subject: fd.get('subject'), message: fd.get('message'), date: TODAY }); DB.save(); alertBox(form, "Thank you! Your message has been sent. We'll get back to you soon.", 'success'); form.reset(); });
  }

  /* ---------- School website: admission + status ---------- */
  if (PAGE === 'school-apply') {
    const form = $('#admissionForm');
    onSubmit(form, fd => {
      const name = String(fd.get('student_name') || '').trim(), cls = fd.get('applying_for_class'), ph = String(fd.get('contact_phone') || '').trim();
      if (!name || !cls || !ph) return alertBox(form, 'Please fill in all required fields.');
      if (!/^0\d{2,3}-?\d{7}$/.test(ph)) return alertBox(form, 'Phone should look like 03XX-XXXXXXX.');
      const c = DB.d.classes.find(x => cls.startsWith(x.name)) || DB.d.classes[0];
      const ref = 'ADM-' + Math.floor(1000 + Math.random() * 9000);
      DB.add('admissions', { ref, name, classId: c.id, phone: ph, father: fd.get('father_name') || '', date: TODAY, status: 'Pending' });
      form.outerHTML = `<div class="success-card" style="text-align:center;padding:2.5rem"><div class="success-icon" style="font-size:3.5rem">✅</div><h2>Application submitted!</h2><p>Your reference number is <b style="font-size:1.3rem">${ref}</b>. Keep it to check your status.</p><p><a href="school-status.html">Check application status →</a></p></div>`;
    });
  }
  if (PAGE === 'school-status') {
    const form = $('form');
    onSubmit(form, fd => { const ref = String(fd.get('ref_number') || '').trim().toUpperCase(); const a = DB.d.admissions.find(x => x.ref.toUpperCase() === ref); if (!a) return alertBox(form, 'No application found with this reference number.'); alertBox(form, `${a.name} · ${DB.cls(a.classId).name} · applied ${H.date(a.date)} · Status: ${a.status}`, a.status === 'Rejected' ? 'error' : 'success'); });
  }
  if (PAGE === 'blog') { const f = $('form.search-bar'); onSubmit(f, fd => { const q = String(fd.get('q') || '').toLowerCase(); document.querySelectorAll('a[href^="post-"]').forEach(a => { const card = a.closest('article, .post-card, .blog-card, .card') || a; card.style.display = card.textContent.toLowerCase().includes(q) ? '' : 'none'; }); }); }
})();
