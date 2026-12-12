/* Studio404 lite copy: Student Verification (/cnic-search) and application records.
 * - Search hides only Mobile, Permanent Address, Challan Status and Test Passed; Email is masked. Everything else stays.
 * - Email mask: first letter + last letter before @ visible, rest stars (a********a@example.com).
 * - Roll numbers are a SEPARATE series from application numbers: an application gets HP-YYYY-NNNNNN at once,
 *   a roll number (HMR-YYYY-NNNNN) only when the candidate is enrolled (allotted in /dev-admin).
 * Data is local only: localStorage `s4w_lite_apps` (submitted applications) + `s4w_admin_db` (admin). */
(function () {
  var APPS = 's4w_lite_apps', ADMIN = 's4w_admin_db';
  function read(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function digits(v) { return String(v || '').replace(/\D/g, ''); }
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function maskEmail(e) {
    e = String(e || ''); var at = e.lastIndexOf('@'); if (at < 1) return e ? e[0] + '***' : '';
    var u = e.slice(0, at), dom = e.slice(at);
    var m = u.length <= 2 ? u[0] + '*' : u[0] + new Array(u.length - 1).join('*') + u[u.length - 1];
    return m + dom;
  }
  function fmtDob(v) { var d = v ? new Date(v) : null; return d && !isNaN(d) ? d.toLocaleDateString('en-PK') : (v || '—'); }

  // Called by s4w-register.js after a valid submit.
  function addApplication(d) {
    var list = read(APPS, []);
    if (!list.some(function (x) { return x.appNo === d.appNo; })) {
      list.push({ appNo: d.appNo, fullName: d.fullName, fatherName: d.fatherName, cnic: d.cnic, email: d.email, mobile: d.mobile,
        gender: d.gender, dob: d.dob, qualification: d.qualification, qualDetail: d.qualDetail, city: d.city, address: d.address,
        course: d.course, createdAt: new Date().toISOString() });
      localStorage.setItem(APPS, JSON.stringify(list));
    }
  }
  function find(cnic) {
    var q = digits(cnic); if (!q) return null;
    var cands = (read(ADMIN, {}).candidates || []);
    var hit = cands.find(function (c) { return digits(c.cnic) === q; });
    if (hit) return hit;
    return read(APPS, []).slice().reverse().find(function (a) { return digits(a.cnic) === q; }) || null;
  }
  function card(s) {
    var roll = s.rollNumber ? esc(s.rollNumber) : '<span class="text-muted">Not allotted yet (given after enrollment)</span>';
    var rows = [['Full Name', esc(s.fullName)], ["Father's Name", esc(s.fatherName)], ['CNIC', esc(s.cnic)], ['Roll Number', roll],
      ['Email', esc(maskEmail(s.email))], ['Gender', esc(s.gender)], ['Date of Birth', esc(fmtDob(s.dob || s.dateOfBirth))],
      ['Qualification', esc(s.qualification)], ['City', esc(s.city)],
      ['Enrolled Courses', esc((s.courses || (s.course ? [s.course] : [])).join(', '))],
      ['Admission Type', esc(s.admissionType ? [].concat(s.admissionType).join(', ') : 'online')],
      ['Verified', s.isVerified || (s.admissionStatus === 'Accepted' && s.feeStatus === 'Paid') ? '<span class="badge bg-success">Yes</span>' : '<span class="badge bg-secondary">No</span>'],
      ['Registration Source', '<span class="badge ' + (s.registrationSource === 'Onsite' ? 'bg-info text-dark' : 'bg-primary text-white') + '">' + esc(s.registrationSource || 'Online') + '</span>'],
      ['Registered On', s.createdAt ? new Date(s.createdAt).toLocaleDateString('en-PK') : '\u2014']];
    return '<div class="card border rounded shadow-sm bg-white p-4 s4w-rec"><h5 class="fw-bold mb-3 text-success">Student Details</h5>' +
      '<table class="table table-bordered table-sm mb-0"><tbody>' + rows.map(function (r, i) {
        return '<tr><td class="fw-semibold text-muted"' + (i ? '' : ' style="width:40%"') + '>' + r[0] + '</td><td>' + (r[1] || '—') + '</td></tr>';
      }).join('') + '</tbody></table></div>';
  }
  // Local search: runs before React's handler (the copy's backend is off).
  document.addEventListener('submit', function (e) {
    var form = e.target; if (!form.querySelector || !form.querySelector('#cnic-search-input')) return;
    e.preventDefault(); e.stopImmediatePropagation();
    var out = form.parentNode.querySelector('.s4w-rec-out');
    if (!out) { out = document.createElement('div'); out.className = 's4w-rec-out'; form.after(out); }
    var s = find(form.querySelector('#cnic-search-input').value);
    out.innerHTML = s ? card(s) : '<div class="alert alert-warning text-center" role="alert">No record found for the entered CNIC.</div>';
  }, true);
  // If the live backend is switched on, React renders its own table: trim it to the same fields.
  var HIDE = /^(Mobile|Permanent Address|Challan Status|Test Passed)$/;
  function trim() {
    document.querySelectorAll('.card:not(.s4w-rec) table td.fw-semibold').forEach(function (td) {
      var k = td.textContent.trim(), tr = td.parentNode, v = td.nextElementSibling;
      if (HIDE.test(k)) { if (tr.style.display !== 'none') tr.style.display = 'none'; }
      else if (k === 'Email' && v && v.textContent.indexOf('*') < 0) v.textContent = maskEmail(v.textContent.trim());
    });
  }
  new MutationObserver(trim).observe(document.documentElement, { childList: true, subtree: true });
  window.S4WRecords = { addApplication: addApplication, find: find, maskEmail: maskEmail };
})();
