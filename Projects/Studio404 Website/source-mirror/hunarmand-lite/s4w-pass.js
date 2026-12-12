/* Studio404 lite copy: Interview Pass generator.
 * S4WPass.show(data) opens the pass in an overlay with Download PDF / Print.
 * Built client-side from the form values; nothing is sent to any server.
 * PDF via html2pdf.js (vendored in /s4w-vendor, loaded on demand); Print uses the browser's dialog (Save as PDF works there too). */
(function () {
  var CSS = '@page{size:A4;margin:0}*{box-sizing:border-box}html,body{margin:0;background:#fff;font-family:Poppins,Arial,sans-serif;color:#1f2a27;-webkit-print-color-adjust:exact;print-color-adjust:exact}h1,h2,h3{font-family:Jost,Arial,sans-serif;margin:0}.page{width:210mm;height:297mm;overflow:hidden;margin:0 auto;background:#fff;position:relative;padding:13mm 15mm 11mm;display:flex;flex-direction:column}.page:before{content:"";position:absolute;inset:0;border:1.2mm solid #079560;pointer-events:none}.wm{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;opacity:.045;pointer-events:none}.wm img{width:130mm}.top{display:flex;align-items:center;justify-content:space-between;padding-bottom:4mm;border-bottom:.4mm solid #dfe8e4}.top img{height:18mm}.title{text-align:right}.title .k{font-size:9pt;letter-spacing:.25em;color:#079560;font-weight:600;text-transform:uppercase}.title h1{font-size:25pt;line-height:1.05;color:#14211d}.meta{display:grid;grid-template-columns:repeat(3,1fr);gap:3mm;margin:5mm 0 4.5mm}.meta div{border:.3mm solid #dfe8e4;border-radius:2.5mm;padding:2.6mm 3.5mm;background:#f7fbf9}.meta small{display:block;font-size:7.5pt;color:#6a7a74;text-transform:uppercase;letter-spacing:.08em}.meta b{font-family:Jost;font-size:12pt;color:#0d1f19}.row2{display:grid;grid-template-columns:1fr 40mm;gap:7mm}.sec{margin-bottom:4mm}.sec h3{font-size:10pt;color:#079560;text-transform:uppercase;letter-spacing:.12em;margin-bottom:2mm;display:flex;align-items:center;gap:2.5mm}.sec h3:after{content:"";flex:1;height:.3mm;background:#dfe8e4}table{width:100%;border-collapse:collapse;font-size:9.5pt}td{padding:1.25mm 3mm;border-bottom:.25mm solid #edf2f0;vertical-align:top}td.k{width:42%;color:#5d6b66}td.v{font-weight:600;color:#14211d}.qrbox{border:.35mm solid #dfe8e4;border-radius:3mm;padding:4mm;text-align:center}.qrbox svg{width:30mm;height:30mm;display:block;margin:0 auto 2mm}.qrbox small{display:block;font-size:7pt;color:#6a7a74;text-transform:uppercase;letter-spacing:.08em}.qrbox b{font-family:Jost;font-size:10pt}.chips{display:flex;gap:2.5mm}.chip{font-size:8.5pt;border-radius:99px;padding:1mm 3mm;border:.3mm solid #cfe3d9;background:#f0f8f4;color:#06774d;font-weight:600}.chip.no{background:#f5f7f6;border-color:#e1e7e4;color:#5d6b66}.office{border:.35mm solid #dfe8e4;border-radius:2.5mm;display:grid;grid-template-columns:repeat(3,1fr)}.office div{padding:3mm 3.5mm;border-right:.3mm solid #edf2f0;min-height:14mm}.office div:last-child{border-right:0}.office small{display:block;font-size:7.5pt;color:#6a7a74;text-transform:uppercase;letter-spacing:.08em;margin-bottom:4mm}.office i{display:block;border-bottom:.3mm dotted #9aa9a3;height:4mm}ol{margin:0;padding-left:5mm;font-size:9pt;line-height:1.65;color:#33423d}.sign{display:grid;grid-template-columns:1fr 1fr;gap:12mm;margin-top:auto;padding-top:12mm}.sign div{border-top:.35mm solid #14211d;padding-top:1.5mm;font-size:8.5pt;color:#5d6b66;text-align:center}.foot{margin-top:5mm;padding-top:3mm;border-top:.3mm solid #dfe8e4;display:flex;justify-content:space-between;font-size:7.5pt;color:#7a8a84}';
  var LOGO = location.origin + '/s4w-pass-logo.webp';
  var CDN = {
    qr: location.origin + '/s4w-vendor/qrcode.js',
    pdf: location.origin + '/s4w-vendor/html2pdf.bundle.min.js'
  };
  function load(src, win) {
    win = win || window;
    return new Promise(function (ok, no) {
      var s = win.document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; win.document.head.appendChild(s);
    });
  }
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fmtDate(d) { return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }); }
  function fmtDob(v) { var d = v ? new Date(v) : null; return d && !isNaN(d) ? fmtDate(d) : (v || ''); }
  function rows(list) {
    return '<table>' + list.filter(function (r) { return r[1]; }).map(function (r) {
      return '<tr><td class="k"' + (r[2] ? ' style="width:' + r[2] + '"' : '') + '>' + esc(r[0]) + '</td><td class="v">' + esc(r[1]) + '</td></tr>';
    }).join('') + '</table>';
  }
  function qrSvg(text) {
    try { var q = qrcode(0, 'M'); q.addData(text); q.make(); return '<img class="qr" alt="QR" src="' + q.createDataURL(8, 0) + '">'; } catch (e) { return ''; }
  }
  function build(d) {
    var today = fmtDate(new Date()), qr = qrSvg(d.appNo);
    var docs = ['front', 'back'].map(function (k) {
      var n = 'CNIC ' + (k === 'front' ? 'Front' : 'Back');
      return d.docs && d.docs[k] ? '<span class="chip">✓ ' + n + ' attached</span>' : '<span class="chip no">' + n + ' not attached</span>';
    }).join('');
    return '<!doctype html><html><head><meta charset="utf-8"><title>Interview Pass ' + esc(d.appNo) + '</title>' +
      '<link href="https://fonts.googleapis.com/css2?family=Jost:wght@500;600;700&family=Poppins:wght@400;500;600&display=swap" rel="stylesheet"><style>' + CSS +
      '.chip.no{background:#f5f7f6;border-color:#e1e7e4;color:#7a8a84}.csig{margin:16mm 0 1mm;width:75mm}.csig div{border-top:.35mm solid #14211d;padding-top:1.5mm;font-size:8.5pt;color:#5d6b66;text-align:center}.rem{margin-top:auto;padding-top:4mm}.rem small{display:block;font-size:8pt;color:#5d6b66;text-transform:uppercase;letter-spacing:.08em;margin-bottom:1mm}.rem i{display:block;height:10mm;border-bottom:.3mm solid #b9c6c1}.sign div:first-child{border:0}.page .sign{margin-top:0;padding-top:9mm}.qrbox img.qr{width:30mm;height:30mm;display:block;margin:0 auto 2mm;image-rendering:pixelated}</style></head><body><div class="page" id="pass">' +
      '<div class="wm"><img src="' + LOGO + '"></div>' +
      '<div class="top"><img src="' + LOGO + '"><div class="title"><div class="k">Admissions ' + new Date().getFullYear() + '</div><h1>Interview Pass</h1></div></div>' +
      '<div class="meta"><div><small>Application No.</small><b>' + esc(d.appNo) + '</b></div><div><small>Applied On</small><b>' + today + '</b></div>' +
      '<div><small>Selected Course</small><b style="font-size:10pt">' + esc(d.course) + '</b></div></div>' +
      '<div class="row2"><div>' +
      '<div class="sec"><h3>Personal details</h3>' + rows([['Full Name', d.fullName], ["Father's Name", d.fatherName], ['CNIC / B-Form', d.cnic], ['Date of Birth', fmtDob(d.dob)], ['Gender', d.gender]]) + '</div>' +
      '<div class="sec"><h3>Contact</h3>' + rows([['Mobile', d.mobile], ['Email', d.email], ['City', d.city], ['Address', d.address]]) + '</div>' +
      '<div class="sec"><h3>Parent / Guardian</h3>' + rows([['Name', d.guardianName], ['Phone', d.guardianPhone]]) + '</div>' +
      '</div><div>' + (qr ? '<div class="qrbox">' + qr + '<small>Application No.</small><b>' + esc(d.appNo) + '</b></div>' : '') + '</div></div>' +
      '<div class="sec"><h3>Education</h3>' + rows([['Highest Qualification', d.qualification, '34%'], [d.qualDetailLabel || 'Details', d.qualDetail]]) + '</div>' +
      '<div class="csig"><div>Candidate\'s Signature</div></div>' +
      '<div class="sec rem"><h3>For office use only</h3><small>Remarks</small><i></i><i></i></div>' +
      '<div class="sign"><div></div><div>Interviewer\'s Signature &amp; Stamp</div></div>' +
      '<div class="foot"><span>Hunarmand Punjab · Interview Pass</span><span>Generated on ' + today + '</span></div></div></body></html>';
  }
  var UI = '.s4w-pv{position:fixed;inset:0;z-index:99999;background:rgba(8,24,18,.72);overflow:auto;display:flex;flex-direction:column;align-items:center;padding:18px 12px 40px;font-family:Poppins,Arial,sans-serif}' +
    '.s4w-pv .bar{position:sticky;top:0;z-index:2;width:100%;max-width:794px;display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;background:#fff;border-radius:14px;padding:12px 14px;margin-bottom:14px;box-shadow:0 10px 30px rgba(0,0,0,.18)}' +
    '.s4w-pv .bar b{font-family:Jost,Arial,sans-serif;font-size:17px;color:#0d1f19;display:block}.s4w-pv .bar span{font-size:13px;color:#5d6b66}' +
    '.s4w-pv .acts{display:flex;gap:8px;flex-wrap:wrap}.s4w-pv button{border:0;border-radius:10px;padding:10px 16px;font:600 14px Poppins,Arial,sans-serif;cursor:pointer}' +
    '.s4w-pv .dl{background:#079560;color:#fff}.s4w-pv .dl:hover{background:#067a4d}.s4w-pv .pr{background:#e8f6ee;color:#06774d}.s4w-pv .cl{background:#f1f3f2;color:#33423d}' +
    '.s4w-pv .wrap{flex:0 0 auto;box-shadow:0 12px 40px rgba(0,0,0,.3);background:#fff}.s4w-pv iframe{border:0;width:794px;height:1123px;display:block;transform-origin:0 0;background:#fff}';
  function show(d) {
    if (!document.getElementById('s4w-pv-css')) { var st = document.createElement('style'); st.id = 's4w-pv-css'; st.textContent = UI; document.head.appendChild(st); }
    var ready = window.qrcode ? Promise.resolve() : load(CDN.qr).catch(function () {});
    return ready.then(function () {
      var ov = document.createElement('div'); ov.className = 's4w-pv';
      ov.innerHTML = '<div class="bar"><div><b>Your Interview Pass is ready</b><span>Application No. ' + esc(d.appNo) + '</span></div>' +
        '<div class="acts"><button type="button" class="dl">Download PDF</button><button type="button" class="pr">Print</button><button type="button" class="cl">Close</button></div></div>' +
        '<div class="wrap"><iframe title="Interview Pass"></iframe></div>';
      document.body.appendChild(ov); document.documentElement.style.overflow = 'hidden';
      var fr = ov.querySelector('iframe'), wrap = ov.querySelector('.wrap');
      fr.srcdoc = build(d);
      function fit() { var s = Math.min(1, (ov.clientWidth - 24) / 794); fr.style.transform = 'scale(' + s + ')'; wrap.style.width = 794 * s + 'px'; wrap.style.height = 1123 * s + 'px'; }
      fit(); addEventListener('resize', fit);
      function close() { removeEventListener('resize', fit); ov.remove(); document.documentElement.style.overflow = ''; }
      ov.querySelector('.cl').onclick = close;
      ov.querySelector('.pr').onclick = function () { fr.contentWindow.focus(); fr.contentWindow.print(); };
      var dl = ov.querySelector('.dl');
      dl.onclick = function () {
        var w = fr.contentWindow, label = dl.textContent; dl.textContent = 'Preparing…'; dl.disabled = true;
        (w.html2pdf ? Promise.resolve() : load(CDN.pdf, w)).then(function () {
          return w.document.fonts.ready;
        }).then(function () {
          var pg = w.document.getElementById('pass'); pg.style.height = '296mm'; // avoid a blank 2nd page from rounding
          return w.html2pdf().set({
            margin: 0, filename: 'Interview-Pass-' + d.appNo + '.pdf', image: { type: 'jpeg', quality: 0.96 },
            html2canvas: { scale: 2, useCORS: true, backgroundColor: '#ffffff' }, jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
            pagebreak: { mode: 'avoid-all' }
          }).from(pg).save().then(function () { pg.style.height = ''; });
        }).catch(function () { w.focus(); w.print(); })
          .then(function () { dl.textContent = label; dl.disabled = false; });
      };
      return ov;
    });
  }
  function appNo() { return 'HP-' + new Date().getFullYear() + '-' + String(Math.floor(100000 + Math.random() * 900000)); }
  window.S4WPass = { show: show, build: build, appNo: appNo };
})();
