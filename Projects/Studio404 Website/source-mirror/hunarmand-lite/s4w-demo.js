/* s4w-demo.js — STANDALONE DEMO MODE for the Studio404 reference copy.
 * Lets the candidate portal render in its "after login" state with PURELY DUMMY
 * data, with NO backend and NO real candidate info. Opt-in only: activates when
 * the URL has ?demo=1 or localStorage 's4w_demo'==='1'. Remove this file and its
 * <script> tag in index.html to restore the exact copy. Not part of the real site.
 *
 * Integrated with the /dev-admin panel: if the admin database (localStorage key
 * 's4w_admin_db') exists, the portal shows that DB's ACTIVE candidate, so edits in
 * /dev-admin flow straight into this portal view. Without the admin DB it falls
 * back to the built-in dummy student below. Still fully client-side, no backend. */
(function () {
  try {
    var on = (localStorage.getItem('s4w_demo') === '1') || /[?&]demo=1/.test(location.search);
    if (!on) return;
    localStorage.setItem('s4w_demo', '1');

    // ---- Built-in fallback dummy (used when no /dev-admin DB is present) ----
    var DUSER = {
      rollNumber: 'HM-DEMO-2026-0001', email: 'demo.student@example.com', fullName: 'Demo Student',
      fatherName: 'Demo Father', cnic: '35201-0000000-0', mobile: '0300-0000000',
      dateOfBirth: '2000-01-01', gender: 'Male', qualification: 'Bachelor',
      courses: ['Artificial Intelligence (AI)', 'Graphic Design'], secondRollNumber: null,
      secondEnrolledCourses: [], permanentAddress: '123 Demo Street, Demo City', city: 'Demo City',
      isVerified: true, testPassed: true, testScore: 82, admissionType: ['Artificial Intelligence (AI)'],
      referralCode: null, createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z',
      registrationType: 'online'
    };
    var FEE = 3250, DUEDATE = '2026-11-16', PAID = false, CHID = 'DEMO-CH-0001';

    // ---- Pull the ACTIVE candidate from the /dev-admin database, if present ----
    try {
      var adb = JSON.parse(localStorage.getItem('s4w_admin_db') || 'null');
      if (adb && adb.candidates && adb.candidates.length) {
        var cand = adb.candidates.filter(function (c) { return c.id === adb.activeCandidate; })[0] || adb.candidates[0];
        var sett = adb.settings || {};
        FEE = Number(sett.processingFee) || FEE;
        DUEDATE = sett.lastDate || DUEDATE;
        var ch = (adb.challans || []).filter(function (c) { return c.candidateId === cand.id; })[0];
        PAID = cand.feeStatus === 'Paid';
        CHID = (ch && ch.id) || cand.psid || CHID;
        DUSER = {
          rollNumber: cand.rollNumber, email: cand.email, fullName: cand.fullName,
          fatherName: cand.fatherName, cnic: cand.cnic, mobile: cand.mobile,
          dateOfBirth: cand.dob, gender: cand.gender, qualification: cand.qualification,
          courses: cand.courses || [], secondRollNumber: null, secondEnrolledCourses: [],
          permanentAddress: cand.address, city: cand.city,
          isVerified: PAID, testPassed: !!cand.testPassed, testScore: cand.testScore,
          admissionType: cand.admissionStatus === 'Accepted' ? (cand.courses || []) : [],
          referralCode: null, createdAt: cand.createdAt || '2026-01-01T00:00:00.000Z',
          updatedAt: cand.createdAt || '2026-01-01T00:00:00.000Z', registrationType: 'online'
        };
        console.log('[s4w-demo] using /dev-admin active candidate:', DUSER.fullName, '(' + DUSER.rollNumber + ')');
      }
    } catch (e) { try { console.log('[s4w-demo] admin DB read skipped:', e); } catch (_) {} }

    var PROFILE = {
      status: 'success', message: 'OK',
      data: {
        user: DUSER,
        challans: {
          total: 1, totalAmount: FEE, paidAmount: PAID ? FEE : 0, unpaidAmount: PAID ? 0 : FEE,
          challans: [{ challanId: CHID, amount: FEE, paid: PAID, status: 'success',
            secondEnrollChallan: false, createdAt: '2026-01-01T00:00:00.000Z',
            updatedAt: '2026-01-01T00:00:00.000Z', dueDate: DUEDATE }]
        },
        scholarship: null
      }
    };

    // Seed auth so the route guard treats us as logged in.
    var stored = {
      user: { rollNumber: DUSER.rollNumber, email: DUSER.email, fullName: DUSER.fullName,
        testPassed: true, registrationType: 'online', status: 'success', message: 'OK',
        data: { user: DUSER } },
      token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6ImRlbW8tc3R1ZGVudCIsInJvbGxOdW1iZXIiOiJITS1ERU1PLTIwMjYtMDAwMSIsInJvbGUiOiJjYW5kaWRhdGUiLCJpYXQiOjE3NjQwMDAwMDAsImV4cCI6MTkwMDAwMDAwMH0.s4wdemosignature'
    };
    localStorage.setItem('user', JSON.stringify(stored));
    localStorage.setItem('formNumber', 'DEMO-48000');
    localStorage.setItem('selectedCourses', JSON.stringify(DUSER.courses));

    function bodyFor(url) {
      url = String(url || '');
      if (/\/users\/profile/i.test(url)) return PROFILE;
      if (/complain/i.test(url)) return { status: 'success', message: 'OK', data: [] };
      if (/lms-sso/i.test(url)) return { status: 'success', message: 'OK', data: { url: '#' } };
      return { status: 'success', message: 'OK', data: {} };
    }
    function isApi(url) { return /backend-disabled\.invalid|hunarmandpunjab\.org\.pk\/api|\/api\/|\/users\/|complain/i.test(String(url || '')); }

    // Intercept fetch
    var of = window.fetch;
    window.fetch = function (u, o) {
      var url = (typeof u === 'string') ? u : (u && u.url) || '';
      if (isApi(url)) {
        return Promise.resolve(new Response(JSON.stringify(bodyFor(url)),
          { status: 200, headers: { 'Content-Type': 'application/json' } }));
      }
      return of.apply(this, arguments);
    };

    // Intercept XHR (axios uses this)
    var RealOpen = XMLHttpRequest.prototype.open;
    var RealSend = XMLHttpRequest.prototype.send;
    XMLHttpRequest.prototype.open = function (method, url) { this.__s4wUrl = url; return RealOpen.apply(this, arguments); };
    XMLHttpRequest.prototype.send = function (body) {
      var url = this.__s4wUrl || '';
      if (!isApi(url)) return RealSend.apply(this, arguments);
      var self = this, payload = JSON.stringify(bodyFor(url));
      try {
        Object.defineProperty(self, 'readyState', { configurable: true, get: function () { return 4; } });
        Object.defineProperty(self, 'status', { configurable: true, get: function () { return 200; } });
        Object.defineProperty(self, 'statusText', { configurable: true, get: function () { return 'OK'; } });
        Object.defineProperty(self, 'responseText', { configurable: true, get: function () { return payload; } });
        Object.defineProperty(self, 'response', { configurable: true, get: function () { return payload; } });
      } catch (e) {}
      self.getAllResponseHeaders = function () { return 'content-type: application/json\r\n'; };
      self.getResponseHeader = function () { return 'application/json'; };
      setTimeout(function () {
        try { if (self.onreadystatechange) self.onreadystatechange(); } catch (e) {}
        try { if (self.onload) self.onload(); } catch (e) {}
        try { self.dispatchEvent(new Event('readystatechange')); } catch (e) {}
        try { self.dispatchEvent(new Event('load')); } catch (e) {}
        try { self.dispatchEvent(new Event('loadend')); } catch (e) {}
      }, 5);
    };
    // Also catch window.open(...) to the LMS (the collapsed/expanded nav uses both a link and a button).
    var _open = window.open;
    window.open = function (u) {
      if (/lms\.hunarmandpunjab\.pk/i.test(String(u || ''))) { window.location.href = '/lms-login.html'; return null; }
      return _open.apply(this, arguments);
    };
    // Route the portal's LMS link to the local LMS login snapshot.
    document.addEventListener('click', function (ev) {
      var a = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null;
      if (a && /lms\.hunarmandpunjab\.pk/i.test(a.getAttribute('href') || a.href || '')) {
        ev.preventDefault(); ev.stopPropagation();
        window.location.href = '/lms-login.html';
      }
    }, true);
    console.log('[s4w-demo] demo mode ON — ' + DUSER.fullName + ', fee ' + (PAID ? 'PAID' : 'PENDING') + ', no backend');
  } catch (e) { try { console.log('[s4w-demo] error', e); } catch (_) {} }
})();
