/**
 * ICS [PWD] Studio 404 - Hiring automation (one-click setup)
 *
 * HOW TO USE (about 3 minutes):
 *  1. Go to https://script.google.com and click "New project".
 *  2. Delete the sample code, paste this whole file, click Save.
 *  3. Choose the function "setupHiring" in the toolbar and click Run.
 *  4. Allow the permissions when Google asks (it needs your Forms, Sheets and Drive).
 *  5. Open "Execution log": it prints the public Form link, the Sheet link and the
 *     Interview Evaluation form link.
 *  Then do the 3 small manual steps in SETUP.md (file upload question, logo, test).
 *
 * What it creates:
 *  - Application Form: company details + "I have read and agree" first, then questions.
 *  - Interview Evaluation Form (staff only).
 *  - Google Sheet with: Summary (totals + All/Shortlist/Maybe/Reject filter),
 *    Applications (auto score, result, reason, one-click WhatsApp link), Templates.
 *  - A trigger that scores every new application the moment it is submitted.
 */

var CFG = {
  SHORTLIST_MIN: 75,   // 75-100 Shortlist
  MAYBE_MIN: 50,       // 50-74 Maybe, below 50 Reject
  SHEET_NAME: 'ICS Hiring Sheet',
  APPLICATION_TITLE: 'ICS [PWD] Studio 404: Job Application Form',
  EVALUATION_TITLE: 'ICS [PWD] Studio 404: Interview Evaluation (Staff Only)'
};

var TEMPLATES = {
  "Shortlist": "Assalam o Alaikum {name},\n\nCongratulations! You have been shortlisted for an interview at *ICS [PWD] Studio 404*.\n\n📍 *Location:* {address}\n📅 *Date:* {date}\n⏰ *Time:* {time}\n👤 *Contact:* {contact}\n\n*Please bring:*\n• One printed copy of your CV\n• A copy of your CNIC\n• Your portfolio or laptop (if you have one)\n\nPlease reply \"OK\" to confirm your attendance. If you cannot attend, kindly let us know at least 6 hours in advance.\n\nBest regards,\n*HR Team*\n*ICS [PWD] Studio 404*",
  "Maybe": "Assalam o Alaikum {name},\n\nWe have received your application for *ICS [PWD] Studio 404*.\n\nOur team is currently reviewing all applications. If your profile matches our requirements, we will contact you shortly on this number.\n\nThank you for your patience.\n\nBest regards,\n*HR Team*\n*ICS [PWD] Studio 404*",
  "Reminder": "Assalam o Alaikum {name},\n\n⏰ *Interview Reminder*\n\nYour interview at *ICS [PWD] Studio 404* is *{day}*.\n\n📅 *Date:* {date}\n⏰ *Time:* {time}\n📍 *Location:* {address}\n👤 *Contact:* {contact}\n\n✅ *Please confirm on this link:*\n👉 {link}\n\n• If you can come, tap *Yes, I will come*.\n• If you can't come, tap *I can't come*, write the reason and tell us when you can come next.\n\nPlease bring a printed copy of your CV and a copy of your CNIC.\n\nBest regards,\n*HR Team*\n*ICS [PWD] Studio 404*",
  "Reject": "Assalam o Alaikum {name},\n\nThank you for your interest in *ICS [PWD] Studio 404*. We have reviewed your application.\n\nAfter careful consideration, we will not be moving forward with your application at this time. This decision reflects our current requirements for this role and is not a judgment of your skills or potential.\n\nWe wish you every success in your job search. If a suitable opening comes up in the future, we will be glad to contact you.\n\nBest regards,\n*HR Team*\n*ICS [PWD] Studio 404*"
};

// Question titles. The scoring reads answers by these exact titles.
var Q = {
  AGREE: 'I have read everything above, including the work timing, pay and company rules, and I agree.',
  NAME: 'Full name',
  WA: 'WhatsApp number',
  AREA: 'Current city and area',
  DIST: 'How far is our office from your home?',
  STATUS: 'What are you doing right now?',
  EDU: 'Highest education',
  EXP: 'How much work experience do you have in this field?',
  IT: 'Have you worked in an IT firm before?',
  ITD: 'If yes: where, what job and for how long?',
  OTHER: 'Are you doing any other job right now?',
  COMMIT: 'If selected, for how long can you surely stay with us?',
  SHIFT: 'Which shift are you comfortable with?',
  JOIN: 'When can you join?',
  PROMISE: 'If I am shortlisted, I will come for the interview at the given time, or tell you on WhatsApp at least 1 day before if I can\'t.'
};

/* ------------------------------------------------------------------ */
/* SCORING (pure functions, easy to test)                              */
/* ------------------------------------------------------------------ */

function startsWithAny_(text, list) {
  text = String(text || '').trim();
  for (var i = 0; i < list.length; i++) {
    if (text.indexOf(list[i]) === 0) return true;
  }
  return false;
}

/**
 * a = {dist, edu, it, commit, shift, join, other} (answer texts)
 * Returns {score, result, why}
 */
function scoreApplication(a) {
  var score = 0;
  var low = [];

  // Distance: under 5 km, 5-10 km = good (25). More = low (8)
  if (startsWithAny_(a.dist, ['Less than 5 km', '5 to 10 km'])) { score += 25; }
  else { score += 8; low.push('Far from office'); }

  // How long they can stay: 4 months or more = good (20). 1-3 months = low (5)
  if (startsWithAny_(a.commit, ['1 month', '2 months', '3 months'])) { score += 5; low.push('Short stay'); }
  else { score += 20; }

  // Education: Matric, Inter/DAE, Bachelor's in progress = good (10). Else low (3)
  if (startsWithAny_(a.edu, ['Matric', 'Intermediate', 'Bachelor\'s (in progress)'])) { score += 10; }
  else { score += 3; low.push('Higher education'); }

  // Can join: right away or within 1 week = good (15). Later = low (5)
  if (startsWithAny_(a.join, ['Right away', 'Within 1 week'])) { score += 15; }
  else { score += 5; low.push('Joins later than 1 week'); }

  // Worked in an IT firm before: No = good (15). Yes = low (5)
  if (startsWithAny_(a.it, ['No'])) { score += 15; }
  else { score += 5; low.push('Worked in IT before'); }

  // Shift: one of our 3 shifts or "fine with any" = good (15). Own timing = low (5)
  if (startsWithAny_(a.shift, ['Shift 1', 'Shift 2', 'Shift 3', 'I am fine with any shift'])) { score += 15; }
  else { score += 5; low.push('Own shift timing'); }

  var hasOtherJob = startsWithAny_(a.other, ['Yes']);
  var result;
  if (score >= CFG.SHORTLIST_MIN && !hasOtherJob) result = 'Shortlist';
  else if (score >= CFG.MAYBE_MIN || hasOtherJob) result = 'Maybe';
  else result = 'Reject';
  if (hasOtherJob) low.push('Has another job');

  return { score: score, result: result, why: low.join(', ') };
}

/** Turns 0300 1234567 / +92 300 1234567 / 923001234567 into 923001234567 */
function normalizeWhatsApp_(raw) {
  var d = String(raw || '').replace(/[^0-9]/g, '');
  if (d.indexOf('0092') === 0) d = d.substring(2);
  if (d.indexOf('92') === 0) return d;
  if (d.indexOf('0') === 0) return '92' + d.substring(1);
  if (d.length === 10) return '92' + d;
  return d;
}

/* ------------------------------------------------------------------ */
/* SETUP                                                               */
/* ------------------------------------------------------------------ */

function setupHiring() {
  var ss = SpreadsheetApp.create(CFG.SHEET_NAME);
  var appForm = buildApplicationForm_();
  appForm.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());
  var evalForm = buildEvaluationForm_();
  evalForm.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());

  buildSheets_(ss);

  ScriptApp.newTrigger('onApplicationSubmit').forForm(appForm).onFormSubmit().create();
  PropertiesService.getScriptProperties().setProperty('SHEET_ID', ss.getId());

  if (typeof appForm.setPublished === 'function') { appForm.setPublished(true); }
  if (typeof evalForm.setPublished === 'function') { evalForm.setPublished(true); }

  Logger.log('=== DONE ===');
  Logger.log('PUBLIC APPLICATION FORM (put this in job posts): ' + appForm.getPublishedUrl());
  Logger.log('Edit the application form (add file upload here): ' + appForm.getEditUrl());
  Logger.log('INTERVIEW EVALUATION FORM (staff only): ' + evalForm.getPublishedUrl());
  Logger.log('HIRING SHEET: ' + ss.getUrl());
}

function addInfo_(form, title, text) {
  form.addSectionHeaderItem().setTitle(title).setHelpText(text);
}

function mc_(form, title, choices, required, help) {
  var it = form.addMultipleChoiceItem().setTitle(title).setChoiceValues(choices).setRequired(required !== false);
  if (help) it.setHelpText(help);
  return it;
}

function buildApplicationForm_() {
  var f = FormApp.create(CFG.APPLICATION_TITLE);
  f.setDescription('Registered by Government of Pakistan. PSEB registration no.: Z-25-23414/26\n\nPlease read the details below first, then answer honestly. There are no wrong answers. Shortlisted candidates will get a WhatsApp message with the interview time and details.');
  f.setConfirmationMessage('Thank you! We have received your application. If you are shortlisted, we will message you on WhatsApp with the interview time and details.');
  f.setAllowResponseEdits(false);
  f.setShowLinkToRespondAgain(false);

  // ---- Page 1: All details about work ----
  addInfo_(f, 'ALL DETAILS ABOUT WORK (please read)',
    'About us\n' +
    'ICS [PWD] Studio 404 has been working professionally since 2017, for 8 years. We are a software house and an IT institute. ' +
    'Our CEO, Mohammad Zeeshan, also runs registered companies in the US and Germany. Our Managing Director, Mohammad Abbas, manages the institute. ' +
    'We handle social media content monetization, software and web development, celebrity management, and local and international projects.');
  addInfo_(f, 'Our office',
    'Building # 25/A, Main Rehmania Road, Opposite Street # 10, Partab Nagar, Faisalabad\n' +
    'Google Maps: https://maps.app.goo.gl/WpozvDe7KrWQxYtH8?g_st=iw');
  addInfo_(f, 'Registration',
    'Registered by Government of Pakistan. PSEB registration no.: Z-25-23414/26');
  addInfo_(f, 'What we do',
    '- Facebook, TikTok and YouTube content monetization\n' +
    '- Organic page creation, growth and monetization\n' +
    '- Completing monetization requirements and generating revenue\n' +
    '- Organic, AI-generated and celebrity-related content creation\n' +
    '- AI-powered image and video generation (generative AI)\n' +
    '- AI-powered automation: YouTube, TikTok and Facebook automation\n' +
    '- Copyright work');
  addInfo_(f, 'Our progress',
    '8 years of work | 680+ happy clients | 20+ team members');
  addInfo_(f, 'Work timing',
    'Each shift is 9 hours of work. You will be placed on one of these shifts:\n' +
    'Shift 1: 11:00 AM to 8:00 PM\nShift 2: 2:00 PM to 11:00 PM\nShift 3: 4:00 PM to 1:00 AM');
  addInfo_(f, 'Pay',
    '1 month unpaid internship, then a fixed starting salary of Rs. 25,000.');
  addInfo_(f, 'Company rules and regulations',
    '1. Be on time. Be at your desk exactly when your shift starts. If you are late, you get up to 3 warnings. After 3 warnings without a valid reason, a time penalty applies: you make up the extra hours.\n' +
    '2. Dress code. Cultural dress (like shalwar kameez) or formal or semi-formal clothes are fine. Shorts are not allowed.\n' +
    '3. Lunch break. You get a 25-minute lunch break. The office has a kitchen, oven, fridge and freezer.\n' +
    '4. Prayer. Prayer time is allowed. The time is shared equally between the company and you, and it counts inside your working hours. Example: a 20-minute prayer is 10 minutes from the company and 10 minutes from you.\n' +
    '5. No smoking or vaping. Smoking, vaping and pods are not allowed in the office. You may do it only in your lunch break, in the designated smoking zone.\n' +
    '6. Conduct. Be respectful and professional with colleagues, clients and visitors.\n' +
    '7. Contract. You must sign the contract within 1 week. All rules in it must be followed.\n' +
    '8. Mobile phones. You may bring your phone, but only emergency calls are allowed. A penalty applies if you are caught using it otherwise.\n' +
    '9. Confidentiality and equipment. Keep company and client information private. Use company equipment for work only. The first month is an unpaid internship, then the fixed starting salary is Rs. 25,000.');
  f.addCheckboxItem().setTitle(Q.AGREE).setChoiceValues(['I have read and I agree']).setRequired(true);

  // ---- Page 2: Application ----
  f.addPageBreakItem().setTitle('Job application')
    .setHelpText('Please answer honestly. There are no wrong answers. Fields marked * are required.');

  f.addTextItem().setTitle(Q.NAME).setRequired(true);
  var wa = f.addTextItem().setTitle(Q.WA).setRequired(true)
    .setHelpText('We will send the interview message to this number. Example: 0300 1234567');
  wa.setValidation(FormApp.createTextValidation().setHelpText('Please enter a valid phone number.')
    .requireTextMatchesPattern('[0-9+\\- ]{10,16}').build());
  f.addTextItem().setTitle(Q.AREA).setRequired(true)
    .setHelpText('The area, road or town where you live now. Example: Jang Road, Faisalabad');

  mc_(f, Q.DIST, ['Less than 5 km', '5 to 10 km', '10 to 20 km', 'More than 20 km'], true, 'Our office is in Faisalabad.');

  mc_(f, Q.STATUS, ['Student', 'Fresh graduate', 'Looking for a job', 'Working, want to switch', 'Freelancer', 'Other']);
  mc_(f, Q.EDU, ['Matric', 'Intermediate / DAE', 'Bachelor\'s (in progress)', 'Bachelor\'s (complete)', 'Master\'s or higher', 'Short course / diploma only']);
  mc_(f, Q.EXP, ['None, I am new', 'Less than 6 months', '6 to 12 months', '1 to 2 years', '2 to 4 years', 'More than 4 years']);
  mc_(f, Q.IT, ['Yes', 'No'], true, 'Any IT, software or IT-related job counts.');
  f.addParagraphTextItem().setTitle(Q.ITD).setRequired(false)
    .setHelpText('Only if you answered Yes. Company name, job title and number of months.');
  mc_(f, Q.OTHER, ['Yes', 'No']);

  mc_(f, Q.COMMIT, ['4 months', '6 months', '6 months to 1 year', '1 year to 1.5 years']);
  var shift = f.addMultipleChoiceItem().setTitle(Q.SHIFT).setRequired(true)
    .setHelpText('Each shift is 9 hours. Choose "Other" to write your own comfortable timing.');
  shift.setChoiceValues(['Shift 1: 11:00 AM to 8:00 PM', 'Shift 2: 2:00 PM to 11:00 PM', 'Shift 3: 4:00 PM to 1:00 AM', 'I am fine with any shift']);
  shift.showOtherOption(true);
  mc_(f, Q.JOIN, ['Right away', 'Within 1 week', 'Within 2 weeks', 'After 1 month or more']);

  // NOTE: Apps Script cannot create a "File upload" question. Add it by hand (see SETUP.md):
  // Add question > File upload > "Upload your CV and portfolio" > allow all types > Required.

  f.addCheckboxItem().setTitle(Q.PROMISE).setChoiceValues(['Yes, I agree']).setRequired(true);
  return f;
}

function buildEvaluationForm_() {
  var f = FormApp.create(CFG.EVALUATION_TITLE);
  f.setDescription('Staff only. Fill in right after the interview. One form per candidate. Rate each point from 1 (poor) to 5 (excellent).');
  f.setConfirmationMessage('Evaluation saved.');
  f.addTextItem().setTitle('Candidate name').setRequired(true);
  f.addTextItem().setTitle('WhatsApp number').setRequired(true);
  f.addDateItem().setTitle('Interview date').setRequired(true);
  f.addTextItem().setTitle('Interviewed by').setRequired(true);
  mc_(f, 'Arrival', ['On time or early', 'Late, under 15 min', 'Late, over 15 min', 'Late, did not inform']);
  var crit = [
    ['Communication', 'Speaks clearly, understands questions, polite on WhatsApp and in person.'],
    ['Skills / practical test', 'Quality of portfolio or small test task done in the office.'],
    ['Attitude', 'Willing to learn, takes feedback well, respectful.'],
    ['Punctuality', 'Came on time, replied on time, informed if late.'],
    ['Commitment', 'Clear plan to stay 1 year or more, no studies abroad or exams clash soon.']
  ];
  crit.forEach(function (c) {
    f.addScaleItem().setTitle(c[0]).setHelpText(c[1]).setBounds(1, 5).setLabels('Poor', 'Excellent').setRequired(true);
  });
  mc_(f, 'Final decision', ['Select', 'Hold', 'Reject'], true, 'Guide: total 20+ of 25 = Select, 15-19 = Hold, under 15 = Reject. The final decision is the interviewer\'s.');
  f.addTextItem().setTitle('Salary offered (PKR), if Select').setRequired(false);
  f.addDateItem().setTitle('Joining date, if Select').setRequired(false);
  f.addParagraphTextItem().setTitle('Notes').setRequired(false);
  return f;
}

function buildSheets_(ss) {
  // Summary
  var sum = ss.insertSheet('Summary', 0);
  var app = ss.insertSheet('Applications');
  var tpl = ss.insertSheet('Templates');

  // Applications
  var headers = ['Received', 'Name', 'WhatsApp', 'City / area', 'Distance', 'Score', 'Result', 'Why', 'Status', 'Send WhatsApp', 'WA number (auto)'];
  app.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold').setBackground('#111111').setFontColor('#ffffff');
  app.setFrozenRows(1);
  app.setColumnWidths(1, 1, 140); app.setColumnWidths(2, 1, 170); app.setColumnWidths(3, 1, 130);
  app.setColumnWidths(4, 1, 190); app.setColumnWidths(5, 1, 110); app.setColumnWidths(6, 1, 60);
  app.setColumnWidths(7, 1, 90); app.setColumnWidths(8, 1, 260); app.setColumnWidths(9, 1, 140); app.setColumnWidths(10, 1, 150);
  app.hideColumns(11);
  app.getRange(1, 1, 1000, headers.length).createFilter();
  app.getRange('A2:A1000').setNumberFormat('dd mmm yyyy, hh:mm');
  app.getRange('I2:I1000').setDataValidation(SpreadsheetApp.newDataValidation()
    .requireValueInList(['New', 'Messaged', 'Interview booked', 'Came for interview', 'Joined', 'Not coming', 'Rejected'], true).build());
  var rules = [
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('Shortlist').setBackground('#e6f4ec').setFontColor('#137a3f').setRanges([app.getRange('G2:G1000')]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('Maybe').setBackground('#fff3e0').setFontColor('#a35d00').setRanges([app.getRange('G2:G1000')]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('Reject').setBackground('#fdecec').setFontColor('#c00d0d').setRanges([app.getRange('G2:G1000')]).build()
  ];
  app.setConditionalFormatRules(rules);

  // Templates (also the interview details used in every WhatsApp message)
  tpl.getRange('A1:B4').setValues([
    ['Interview date', 'Monday, 17 November 2026'],
    ['Interview time', '11:00 AM'],
    ['Office address', 'Building # 25/A, Main Rehmania Road, Opposite Street # 10, Partab Nagar, Faisalabad. Map: https://maps.app.goo.gl/WpozvDe7KrWQxYtH8?g_st=iw'],
    ['Contact person', '[Name, phone]']
  ]);
  tpl.getRange('A5').setValue('Message templates. Words in {curly brackets} are filled in automatically: {name} {date} {time} {address} {contact}');
  tpl.getRange('A6:B8').setValues([
    ['Shortlist', TEMPLATES.Shortlist],
    ['Maybe', TEMPLATES.Maybe],
    ['Reject', TEMPLATES.Reject]
  ]);
  tpl.getRange('A1:A8').setFontWeight('bold');
  tpl.getRange('B1:B8').setWrap(true).setVerticalAlignment('top');
  tpl.getRange('A6:A8').setVerticalAlignment('top');
  tpl.setColumnWidth(1, 170); tpl.setColumnWidth(2, 640);
  tpl.getRange('B1:B4').setBackground('#fffbe6');
  tpl.getRange('A10').setValue('Change the yellow cells (date, time, address, contact) for each interview batch. WhatsApp buttons update by themselves.');

  // Summary
  sum.getRange('A1').setValue('ICS [PWD] Studio 404: Hiring Summary').setFontSize(16).setFontWeight('bold');
  sum.getRange('A3:A7').setValues([['Total forms received'], ['Shortlist'], ['Maybe'], ['Reject'], ['New today']]);
  sum.getRange('B3:B7').setFormulas([
    ['=COUNTA(Applications!B2:B)'],
    ['=COUNTIF(Applications!G2:G,"Shortlist")'],
    ['=COUNTIF(Applications!G2:G,"Maybe")'],
    ['=COUNTIF(Applications!G2:G,"Reject")'],
    ['=COUNTIF(Applications!A2:A,">="&TODAY())']
  ]);
  sum.getRange('A3:A7').setFontWeight('bold');
  sum.getRange('B3:B7').setFontSize(16).setFontWeight('bold').setHorizontalAlignment('left');
  sum.getRange('A4:B4').setFontColor('#137a3f'); sum.getRange('A5:B5').setFontColor('#a35d00'); sum.getRange('A6:B6').setFontColor('#c00d0d'); sum.getRange('A7:B7').setFontColor('#0b5cad');
  sum.getRange('A9').setValue('Show:').setFontWeight('bold');
  sum.getRange('B9').setValue('All').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['All', 'Shortlist', 'Maybe', 'Reject'], true).build())
    .setBackground('#fffbe6').setFontWeight('bold');
  sum.getRange('C9').setValue('Pick All, Shortlist, Maybe or Reject. The full list is always on the Applications tab.');
  sum.getRange('A11:H11').setValues([['Name', 'WhatsApp', 'City / area', 'Score', 'Result', 'Why', 'Status', 'Received']])
    .setFontWeight('bold').setBackground('#111111').setFontColor('#ffffff');
  sum.getRange('A12').setFormula('=IFERROR(QUERY(Applications!A2:I,"select B,C,D,F,G,H,I,A where B is not null"&IF($B$9="All",""," and G = \'"&$B$9&"\'")&" order by A desc",0),"No applications yet")');
  sum.getRange('H12:H1000').setNumberFormat('dd mmm yyyy, hh:mm');
  sum.setColumnWidths(1, 1, 190); sum.setColumnWidths(2, 1, 130); sum.setColumnWidths(3, 1, 190);
  sum.setColumnWidths(6, 1, 260); sum.setColumnWidths(7, 1, 130); sum.setColumnWidths(8, 1, 150);
  sum.setConditionalFormatRules([
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('Shortlist').setBackground('#e6f4ec').setFontColor('#137a3f').setRanges([sum.getRange('E12:E1000')]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('Maybe').setBackground('#fff3e0').setFontColor('#a35d00').setRanges([sum.getRange('E12:E1000')]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('Reject').setBackground('#fdecec').setFontColor('#c00d0d').setRanges([sum.getRange('E12:E1000')]).build()
  ]);
  ss.setActiveSheet(sum);
}

/* ------------------------------------------------------------------ */
/* RUNS BY ITSELF ON EVERY NEW APPLICATION                             */
/* ------------------------------------------------------------------ */

function onApplicationSubmit(e) {
  var ans = {};
  e.response.getItemResponses().forEach(function (r) {
    var v = r.getResponse();
    ans[r.getItem().getTitle()] = (v instanceof Array) ? v.join(', ') : String(v);
  });

  var res = scoreApplication({
    dist: ans[Q.DIST], edu: ans[Q.EDU], it: ans[Q.IT], commit: ans[Q.COMMIT],
    shift: ans[Q.SHIFT], join: ans[Q.JOIN], other: ans[Q.OTHER]
  });

  var ss = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SHEET_ID'));
  var sh = ss.getSheetByName('Applications');
  var wa = normalizeWhatsApp_(ans[Q.WA]);
  sh.appendRow([
    e.response.getTimestamp(),
    ans[Q.NAME] || '',
    "'" + (ans[Q.WA] || ''),
    ans[Q.AREA] || '',
    ans[Q.DIST] || '',
    res.score,
    res.result,
    res.why,
    'New',
    '',
    wa
  ]);
  var row = sh.getLastRow();
  sh.getRange(row, 10).setFormula(whatsAppFormula_(row));
}

/** One-click WhatsApp link. Reads the message text from the Templates tab, so edits apply instantly. */
function whatsAppFormula_(row) {
  var firstName = 'IFERROR(LEFT(B' + row + ',FIND(" ",B' + row + ')-1),B' + row + ')';
  var msg = 'INDEX(Templates!$B$6:$B$8,MATCH(G' + row + ',{"Shortlist";"Maybe";"Reject"},0))';
  var filled = 'SUBSTITUTE(SUBSTITUTE(SUBSTITUTE(SUBSTITUTE(SUBSTITUTE(' + msg +
    ',"{name}",' + firstName + '),"{date}",Templates!$B$1),"{time}",Templates!$B$2),"{address}",Templates!$B$3),"{contact}",Templates!$B$4)';
  return '=IF(K' + row + '="","",HYPERLINK("https://api.whatsapp.com/send?phone="&K' + row + '&"&text="&ENCODEURL(' + filled + '),"💬 Send "&G' + row + '))';
}

/** One-time: writes the current TEMPLATES into the Templates tab and rebuilds every WhatsApp link. */
function applyNewTemplates() {
  var ss = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SHEET_ID'));
  var t = ss.getSheetByName('Templates');
  t.getRange('B6:B8').setValues([[TEMPLATES.Shortlist], [TEMPLATES.Maybe], [TEMPLATES.Reject]]);
  var app = ss.getSheetByName('Applications');
  var last = app.getLastRow();
  for (var r = 2; r <= last; r++) app.getRange(r, 10).setFormula(whatsAppFormula_(r));
  var c = t.getRange('Z1');
  c.setFormula('=ENCODEURL("\uD83D\uDCCD\uD83D\uDCC5\u23F0\uD83D\uDC64 *Bold*")');
  SpreadsheetApp.flush();
  Logger.log('ENCODEURL test: ' + c.getValue());
  c.clearContent();
  Logger.log('Templates updated. Links rebuilt for ' + Math.max(0, last - 1) + ' rows.');
}

/* ------------------------------------------------------------------ */
/* WEB APP: the same designed pages as the HTML files                   */
/*   Public application form:  <web app link>                           */
/*   Staff Hiring Sheet:       <web app link>?page=staff  (PIN)         */
/*   Interview Evaluation:     <web app link>?page=eval   (PIN to save) */
/* ------------------------------------------------------------------ */

var APP_COLS = ['Received', 'Name', 'WhatsApp', 'City / area', 'Distance', 'Score', 'Result', 'Why', 'Status',
  'Send WhatsApp', 'WA number (auto)', 'Current status', 'Education', 'Experience', 'IT firm before',
  'IT job details', 'Other job now', 'Can stay', 'Shift', 'Own timing', 'Can join', 'CV files'];
var EVAL_COLS = ['Saved at', 'Candidate name', 'WhatsApp', 'Position', 'Interview date', 'Interviewed by', 'Arrival',
  'Communication', 'Skills / practical test', 'Attitude', 'Punctuality', 'Commitment', 'Total (out of 25)',
  'Suggested', 'Final decision', 'Salary offered', 'Joining date', 'Notes'];

/** Run once after setupHiring: adds the extra columns, the Interviews tab, the CV folder and the staff PIN. */
function setupWebApp() {
  var props = PropertiesService.getScriptProperties();
  var ss = SpreadsheetApp.openById(props.getProperty('SHEET_ID'));
  var app = ss.getSheetByName('Applications');
  app.getRange(1, 1, 1, APP_COLS.length).setValues([APP_COLS])
    .setFontWeight('bold').setBackground('#111111').setFontColor('#ffffff');
  var f = app.getFilter();
  if (f) f.remove();
  app.getRange(1, 1, app.getMaxRows(), APP_COLS.length).createFilter();
  app.setColumnWidths(12, 10, 150);
  app.getRange(2, 22, app.getMaxRows() - 1, 1).setWrap(false);

  var iv = ss.getSheetByName('Interviews') || ss.insertSheet('Interviews');
  iv.getRange(1, 1, 1, EVAL_COLS.length).setValues([EVAL_COLS])
    .setFontWeight('bold').setBackground('#111111').setFontColor('#ffffff');
  iv.setFrozenRows(1);

  if (!props.getProperty('CV_FOLDER_ID')) {
    props.setProperty('CV_FOLDER_ID', DriveApp.createFolder('ICS Hiring - CVs').getId());
  }
  if (!props.getProperty('STAFF_PIN')) {
    props.setProperty('STAFF_PIN', String(Math.floor(100000 + Math.random() * 900000)));
  }
  Logger.log('CV folder: ' + DriveApp.getFolderById(props.getProperty('CV_FOLDER_ID')).getUrl());
  Logger.log('Staff PIN: ' + props.getProperty('STAFF_PIN'));
}

function doGet(e) {
  var page = (e && e.parameter && e.parameter.page) || 'apply';
  if (!PAGES[page]) page = 'apply';
  var url = ScriptApp.getService().getUrl();
  var html = PAGES[page]
    .replace(/\{\{(ICS|PSEB|TDP|DP|QR)\}\}/g, function (m, k) { return IMG[k]; })
    .split('{{APP_URL}}').join(url);
  var titles = { apply: 'ICS [PWD] Studio 404: Job Application', staff: 'ICS Hiring Sheet', eval: 'ICS Interview Evaluation' };
  return HtmlService.createHtmlOutput(html)
    .setTitle(titles[page])
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/** Stops spreadsheet formulas being typed into answers, and limits length. */
function clean_(v, max) {
  var s = String(v == null ? '' : v).trim().substring(0, max || 500);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function submitApplication(d) {
  d = d || {};
  var name = clean_(d.name, 120);
  var waRaw = clean_(d.wa, 40);
  if (!name || String(waRaw).replace(/[^0-9]/g, '').length < 10) throw new Error('Please fill your name and full WhatsApp number.');
  var files = (d.files || []).slice(0, 5);
  if (!files.length) throw new Error('Please upload your CV.');

  var props = PropertiesService.getScriptProperties();
  var wa = normalizeWhatsApp_(waRaw);
  var stamp = Utilities.formatDate(new Date(), 'Asia/Karachi', 'yyyy-MM-dd HH:mm');
  var blobs = files.map(function (f) {
    var bytes = Utilities.base64Decode(String(f.b64 || ''));
    if (bytes.length > 10 * 1024 * 1024) throw new Error('A file is bigger than 10 MB.');
    return Utilities.newBlob(bytes, String(f.type || 'application/octet-stream'), String(f.name || 'file').substring(0, 150));
  });
  var base = name.replace(/^'/, '') + ' - ' + wa + ' - ' + stamp;
  var root = DriveApp.getFolderById(props.getProperty('CV_FOLDER_ID'));
  var link;
  if (blobs.length === 1) {
    link = root.createFile(blobs[0].setName(base + ' - ' + blobs[0].getName())).getUrl();
  } else {
    var folder = root.createFolder(base);
    blobs.forEach(function (b) { folder.createFile(b); });
    link = folder.getUrl();
  }

  var res = scoreApplication({
    dist: d.dist, edu: d.edu, it: d.it, commit: d.commit,
    shift: d.shift, join: d.join, other: d.other
  });

  var sh = SpreadsheetApp.openById(props.getProperty('SHEET_ID')).getSheetByName('Applications');
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    var row = sh.getLastRow() + 1;
    if (row > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), 100);
    sh.getRange(row, 1, 1, APP_COLS.length).setValues([[
      new Date(), name, "'" + waRaw.replace(/^'/, ''), clean_(d.area, 200), clean_(d.dist, 60),
      res.score, res.result, res.why, 'New', whatsAppFormula_(row), wa,
      clean_(d.status, 60), clean_(d.edu, 60), clean_(d.exp, 60), clean_(d.it, 10), clean_(d.itd, 500),
      clean_(d.other, 10), clean_(d.commit, 60), clean_(d.shift, 80), clean_(d.shd, 120), clean_(d.join, 60),
      link
    ]]);
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }
  // Instant alerts to the owner (WhatsApp + phone ping). Never allowed to break the submission.
  try {
    notifyNewApplicant_({
      name: name.replace(/^'/, ''), wa: waRaw.replace(/^'/, ''), area: d.area, shift: d.shift,
      shd: d.shd, score: res.score, result: res.result
    });
  } catch (err) {
    console.warn('Alert failed: ' + err);
  }
  return { ok: true };
}

/* ===================== Instant alerts for new applicants =====================
 * Settings live in Project Settings > Script Properties (never in this code):
 *   ALERT_WA_PHONE   your own WhatsApp number with country code, e.g. +923001234567
 *   ALERT_WA_APIKEY  the apikey CallMeBot sent you on WhatsApp (option A)
 *   GREEN_API_URL, GREEN_API_ID, GREEN_API_TOKEN  from console.green-api.com (option B, used first if set)
 *   ALERT_NTFY_TOPIC secret ntfy topic name (setupAlerts creates one for you)
 *   ALERT_NTFY_TOKEN access token from your free ntfy.sh account (Account > Access tokens)
 *   ALERT_EMAIL      email address for an instant email alert (Gmail app pings the phone)
 *   ALERTS_OFF       set to "1" to pause all alerts
 * Run setupAlerts once, then testAlerts to check. */
var STAFF_PAGE_URL = 'https://ics-studio404.netlify.app/staff';

function notifyNewApplicant_(a) {
  var props = PropertiesService.getScriptProperties();
  if (props.getProperty('ALERTS_OFF') === '1') return;
  var shift = String(a.shift || '-') + (a.shd ? ' (' + a.shd + ')' : '');
  var when = Utilities.formatDate(new Date(), 'Asia/Karachi', 'dd MMM yyyy, h:mm a');
  var lines = [
    'Name: ' + a.name,
    'WhatsApp: ' + a.wa,
    'Shift: ' + shift,
    'Area: ' + String(a.area || '-'),
    'Score: ' + a.score + ' (' + a.result + ')',
    'Time: ' + when
  ];
  var reqs = [];

  var phone = String(props.getProperty('ALERT_WA_PHONE') || '').replace(/[^0-9+]/g, '');
  var key = String(props.getProperty('ALERT_WA_APIKEY') || '').trim();
  var waText = '*\uD83D\uDD14 New Job Application - ICS [PWD] Studio 404*\n\n' + lines.join('\n') +
    '\n\nOpen staff page: ' + STAFF_PAGE_URL;
  var gUrl = String(props.getProperty('GREEN_API_URL') || '').trim().replace(/\/+$/, '');
  var gId = String(props.getProperty('GREEN_API_ID') || '').trim();
  var gTok = String(props.getProperty('GREEN_API_TOKEN') || '').trim();
  if (phone && gUrl && gId && gTok) {
    // Green-API (free Developer plan): sends from a linked WhatsApp to ALERT_WA_PHONE.
    reqs.push({
      url: gUrl + '/waInstance' + encodeURIComponent(gId) + '/sendMessage/' + encodeURIComponent(gTok),
      method: 'post', muteHttpExceptions: true, contentType: 'application/json',
      payload: JSON.stringify({ chatId: phone.replace(/[^0-9]/g, '') + '@c.us', message: waText })
    });
  } else if (phone && key) {
    reqs.push({
      url: 'https://api.callmebot.com/whatsapp.php?phone=' + encodeURIComponent(phone) +
        '&text=' + encodeURIComponent(waText) + '&apikey=' + encodeURIComponent(key),
      method: 'get', muteHttpExceptions: true
    });
  }

  var topic = String(props.getProperty('ALERT_NTFY_TOPIC') || '').trim();
  var ntfyTok = String(props.getProperty('ALERT_NTFY_TOKEN') || '').trim();
  if (topic) {
    var nh = {
      'Title': 'New applicant: ' + String(a.name).replace(/[^\x20-\x7E]/g, '').substring(0, 60),
      'Priority': 'high',
      'Tags': 'bell,briefcase',
      'Click': STAFF_PAGE_URL
    };
    // A free ntfy.sh account token is needed: Google's servers share IPs, so anonymous posts hit ntfy's daily limit.
    if (ntfyTok) nh['Authorization'] = 'Bearer ' + ntfyTok;
    reqs.push({
      url: 'https://ntfy.sh/' + encodeURIComponent(topic),
      method: 'post', muteHttpExceptions: true,
      contentType: 'text/plain; charset=utf-8',
      payload: lines.join('\n'),
      headers: nh
    });
  }

  var out = [];
  var email = String(props.getProperty('ALERT_EMAIL') || '').trim();
  if (email) {
    try {
      MailApp.sendEmail({
        to: email,
        subject: 'New applicant: ' + a.name + ' (' + a.result + ')',
        body: lines.join('\n') + '\n\nOpen staff page: ' + STAFF_PAGE_URL,
        name: 'ICS Hiring Alerts'
      });
      out.push('email sent');
    } catch (err) { out.push('email failed: ' + err); }
  }
  if (!reqs.length) return out;
  return out.concat(UrlFetchApp.fetchAll(reqs).map(function (r) {
    return r.getResponseCode() + ' ' + r.getContentText().substring(0, 120);
  }));
}

/** Run once from the editor: creates your secret ntfy topic (if missing) and shows what is still empty. */
function setupAlerts() {
  var props = PropertiesService.getScriptProperties();
  if (!props.getProperty('ALERT_NTFY_TOPIC')) {
    props.setProperty('ALERT_NTFY_TOPIC', 'ics404-' + Utilities.getUuid().replace(/-/g, '').substring(0, 16));
  }
  Logger.log('ntfy topic (subscribe to this in the ntfy app): ' + props.getProperty('ALERT_NTFY_TOPIC'));
  Logger.log('ALERT_WA_PHONE: ' + (props.getProperty('ALERT_WA_PHONE') || 'NOT SET'));
  Logger.log('ALERT_WA_APIKEY (CallMeBot): ' + (props.getProperty('ALERT_WA_APIKEY') ? 'set' : 'NOT SET'));
  Logger.log('Green-API: ' + (props.getProperty('GREEN_API_TOKEN') ? 'set' : 'NOT SET'));
}

/** Run from the editor to send a test alert to WhatsApp and ntfy. */
function testAlerts() {
  var out = notifyNewApplicant_({
    name: 'Test Candidate', wa: '+92 300 0000000', area: 'Test area',
    shift: 'Shift 2: 2:00 PM to 11:00 PM', score: 80, result: 'Shortlist'
  });
  Logger.log(out && out.length ? out.join('\n') : 'No alert settings found. Run setupAlerts and fill Script Properties.');
}

/** Removes applications from the list. They move to a "Deleted" tab, so nothing is lost by mistake. */
function deleteApplications(pin, items) {
  checkPin_(pin);
  items = (items || []).filter(function (x) { return x && Number(x.row) >= 2; });
  if (!items.length) return { deleted: 0 };
  var ss = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SHEET_ID'));
  var sh = ss.getSheetByName('Applications');
  var bin = ss.getSheetByName('Deleted');
  if (!bin) {
    bin = ss.insertSheet('Deleted');
    bin.getRange(1, 1, 1, APP_COLS.length + 1).setValues([['Deleted at'].concat(APP_COLS)]).setFontWeight('bold');
    bin.setFrozenRows(1);
  }
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  var n = 0;
  try {
    items.sort(function (a, b) { return Number(b.row) - Number(a.row); });
    items.forEach(function (x) {
      var row = Number(x.row);
      if (row > sh.getLastRow()) return;
      var vals = sh.getRange(row, 1, 1, APP_COLS.length).getValues()[0];
      // the link code dies with the row, so the candidate's old link stops working
      if (String(vals[1]) !== String(x.name)) return;
      vals[9] = '';
      bin.appendRow([new Date()].concat(vals));
      sh.deleteRow(row);
      n++;
    });
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }
  return { deleted: n };
}

/** Saves the admin's remark (Status column) and note for one application. */
function saveRemark(pin, d) {
  checkPin_(pin);
  d = d || {};
  var sh = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SHEET_ID')).getSheetByName('Applications');
  var row = Number(d.row);
  if (!(row >= 2) || row > sh.getLastRow()) throw new Error('Entry not found. Please refresh.');
  if (String(sh.getRange(row, 2).getValue()) !== String(d.name)) throw new Error('List changed. Please refresh and try again.');
  if (!sh.getRange(1, 23).getValue()) sh.getRange(1, 23, 1, 2).setValues([['Remark note', 'Remark updated']]).setFontWeight('bold');
  sh.getRange(row, 9).setValue(clean_(d.remark, 40));
  sh.getRange(row, 23, 1, 2).setValues([[clean_(d.note, 500), new Date()]]);
  return { ok: true };
}

/* ------------------------------------------------------------------ */
/* INTERVIEW REMINDER + RSVP                                           */
/*   Staff press "Reminder" on the staff page, WhatsApp opens with a   */
/*   message and a private link: <site>/confirm?t=<token>.             */
/*   The candidate taps Yes / No there; the answer lands in cols AB-AD. */
/* ------------------------------------------------------------------ */
// Applications columns after the 22 APP_COLS: W note, X note updated, then:
var RC = { IV_DATE: 25, IV_TIME: 26, TOKEN: 27, RSVP: 28, RSVP_WHY: 29, RSVP_AT: 30, REM_AT: 31 };
var RSVP_HEADS = ['Remark note', 'Remark updated', 'Interview date', 'Interview time', 'RSVP link code',
  'RSVP', 'RSVP reason', 'RSVP answered', 'Reminder sent'];

/** Makes sure columns W to AE exist and have headers (runs once, remembered in Script Properties). */
function ensureRsvpCols_(sh) {
  var props = PropertiesService.getScriptProperties();
  if (props.getProperty('RSVP_COLS') === '2') return;
  if (sh.getMaxColumns() < RC.REM_AT) sh.insertColumnsAfter(sh.getMaxColumns(), RC.REM_AT - sh.getMaxColumns());
  sh.getRange(1, 23, 1, RSVP_HEADS.length).setValues([RSVP_HEADS]).setFontWeight('bold')
    .setBackground('#111111').setFontColor('#ffffff');
  sh.getRange(2, RC.IV_DATE, sh.getMaxRows() - 1, 2).setNumberFormat('@');
  sh.getRange(2, RC.TOKEN, sh.getMaxRows() - 1, 1).setNumberFormat('@');
  props.setProperty('RSVP_COLS', '2');
}

/** Gives every application its own unguessable link code (32 hex characters). Under the lock, so rows cannot shift. */
function fillTokens_(sh) {
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    var last = sh.getLastRow();
    if (last < 2) return;
    var names = sh.getRange(2, 2, last - 1, 1).getValues();
    var rng = sh.getRange(2, RC.TOKEN, last - 1, 1);
    var tok = rng.getValues();
    var changed = false;
    for (var i = 0; i < tok.length; i++) {
      if (names[i][0] && !tok[i][0]) { tok[i][0] = newToken_(); changed = true; }
    }
    if (changed) { rng.setValues(tok); SpreadsheetApp.flush(); }
  } finally {
    lock.releaseLock();
  }
}

function newToken_() {
  return (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '').substring(0, 32).toLowerCase();
}

function fmtWhen_(v) {
  return v instanceof Date ? Utilities.formatDate(v, 'Asia/Karachi', 'd MMM, h:mm a') : String(v || '');
}

/** Staff: saves the interview date/time for one candidate and marks "Reminder sent". A new date or time clears the old answer. */
function saveReminder(pin, d) {
  checkPin_(pin);
  d = d || {};
  var sh = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SHEET_ID')).getSheetByName('Applications');
  ensureRsvpCols_(sh);
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    var row = Number(d.row);
    if (!(row >= 2) || row > sh.getLastRow()) throw new Error('Entry not found. Please refresh.');
    if (String(sh.getRange(row, 2).getValue()) !== String(d.name)) throw new Error('List changed. Please refresh and try again.');
    var cur = sh.getRange(row, RC.IV_DATE, 1, 7).getValues()[0];
    var date = clean_(d.date, 120), time = clean_(d.time, 40);
    var now = new Date();
    var tok = cur[2] || newToken_();
    var keep = String(cur[0]) === date && String(cur[1]) === time;
    sh.getRange(row, RC.IV_DATE, 1, 2).setNumberFormat('@');
    sh.getRange(row, RC.IV_DATE, 1, 7).setValues([[date, time, tok,
      keep ? cur[3] : '', keep ? cur[4] : '', keep ? cur[5] : '', now]]);
    SpreadsheetApp.flush();
    return { tok: tok, remAt: fmtWhen_(now), cleared: !keep && !!cur[3] };
  } finally {
    lock.releaseLock();
  }
}

/** Finds the row that owns a link code. Returns 0 if not found. */
function rowByToken_(sh, token) {
  token = String(token || '').trim().toLowerCase();
  if (!/^[a-f0-9]{32}$/.test(token) || sh.getLastRow() < 2) return 0;
  ensureRsvpCols_(sh);
  var hit = sh.getRange(2, RC.TOKEN, sh.getLastRow() - 1, 1).createTextFinder(token).matchEntireCell(true).findNext();
  return hit ? hit.getRow() : 0;
}

/** Public (candidate page): only this candidate's first name, interview details and own answer. */
function getRsvp(token) {
  var ss = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SHEET_ID'));
  var sh = ss.getSheetByName('Applications');
  var row = rowByToken_(sh, token);
  if (!row) throw new Error('LINK_NOT_FOUND');
  var name = String(sh.getRange(row, 2).getValue()).replace(/^'/, '').trim();
  var v = sh.getRange(row, RC.IV_DATE, 1, 7).getValues()[0];
  var tsh = ss.getSheetByName('Templates');
  var t = tsh.getRange('B3:B4').getValues();
  var dt = cleanDateTime_(ss, tsh);
  var who = String(t[1][0]);
  return {
    name: name.split(/\s+/)[0],
    date: String(v[0] || dt.date), time: String(v[1] || dt.time),
    addr: String(t[0][0]), who: /^\s*\[/.test(who) ? '' : who,
    rsvp: String(v[3] || ''), why: String(v[4] || ''), at: fmtWhen_(v[5])
  };
}

/** Public (candidate page): saves "Coming" or "Not coming" with an optional reason. */
function saveRsvp(d) {
  d = d || {};
  var ans = d.ans === 'yes' ? 'Coming' : d.ans === 'no' ? 'Not coming' : '';
  if (!ans) throw new Error('Please choose an answer.');
  var sh = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SHEET_ID')).getSheetByName('Applications');
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    var row = rowByToken_(sh, d.t);
    if (!row) throw new Error('LINK_NOT_FOUND');
    if (ans === 'Not coming' && (!String(d.why || '').trim() || !String(d.next || '').trim())) throw new Error('Please write the reason and when you can come next.');
    var now = new Date();
    sh.getRange(row, RC.RSVP, 1, 3).setValues([[ans, ans === 'Coming' ? '' : clean_('Reason: ' + String(d.why || '-').trim() + ' | Can come next: ' + String(d.next || '-').trim(), 400), now]]);
    SpreadsheetApp.flush();
    return { rsvp: ans, at: fmtWhen_(now) };
  } finally {
    lock.releaseLock();
  }
}

function checkPin_(pin) {
  var real = PropertiesService.getScriptProperties().getProperty('STAFF_PIN');
  if (!real || String(pin || '').trim() !== real) throw new Error('Wrong PIN');
}

function getDashboard(pin) {
  checkPin_(pin);
  var ss = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SHEET_ID'));
  var sh = ss.getSheetByName('Applications');
  ensureRsvpCols_(sh);
  fillTokens_(sh);
  var last = sh.getLastRow();
  var vals = last < 2 ? [] : sh.getRange(2, 1, last - 1, APP_COLS.length).getValues();
  var notes = last < 2 ? [] : sh.getRange(2, 23, last - 1, RSVP_HEADS.length).getValues();
  var tz = 'Asia/Karachi';
  var today = Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd');
  var rows = [];
  vals.forEach(function (r, i) {
    if (!r[1]) return;
    var when = r[0] instanceof Date ? r[0] : null;
    var isToday = when && Utilities.formatDate(when, tz, 'yyyy-MM-dd') === today;
    rows.push({
      id: i + 1,
      sort: when ? when.getTime() : 0,
      today: !!isToday,
      date: when ? (isToday ? 'Today, ' + Utilities.formatDate(when, tz, 'h:mm a') : Utilities.formatDate(when, tz, 'd MMM')) : '',
      name: String(r[1]), phone: String(r[2]).replace(/^'/, ''), area: String(r[3]), dist: String(r[4]),
      score: r[5] === '' ? '' : Number(r[5]), res: String(r[6]), why: String(r[7]), status: String(r[8]),
      waNum: String(r[10] || normalizeWhatsApp_(r[2])), cv: String(r[21] || ''), note: String(notes[i][0] || ''),
      ivDate: String(notes[i][2] || ''), ivTime: String(notes[i][3] || ''), tok: String(notes[i][4] || ''),
      rsvp: String(notes[i][5] || ''), rsvpWhy: String(notes[i][6] || ''), rsvpAt: fmtWhen_(notes[i][7]), remAt: fmtWhen_(notes[i][8]),
      ans: [['Current status', r[11]], ['Education', r[12]], ['Experience', r[13]], ['Worked at IT firm', r[14]], ['IT job details', r[15]], ['Other job now', r[16]], ['Can stay', r[17]], ['Shift', r[18]], ['Own timing', r[19]], ['Can join', r[20]]].map(function (x) { return [x[0], String(x[1] == null ? '' : x[1])]; })
    });
  });
  rows.sort(function (a, b) { return b.sort - a.sort; });
  var tsh = ss.getSheetByName('Templates');
  var t = tsh.getRange('B1:B9').getValues();
  var dt = cleanDateTime_(ss, tsh);
  if (dt.wasDate) {
    tsh.getRange('B1:B4').setNumberFormat('@');
    tsh.getRange('B1:B2').setValues([[dt.date], [dt.time]]);
  }
  return {
    rows: rows,
    tpl: { date: dt.date, time: dt.time, addr: String(t[2][0]), who: String(t[3][0]),
      Shortlist: String(t[5][0]), Maybe: String(t[6][0]), Reject: String(t[7][0]),
      Reminder: (String(t[8][0]).indexOf('choose *Yes, I will come* or') > -1 ? '' : String(t[8][0])) || TEMPLATES.Reminder },
    sheetUrl: ss.getUrl()
  };
}

/** Interview date and time as plain text, e.g. "Tuesday, 17 November 2026" and "11:00 AM", even if Sheets turned them into dates. */
function cleanDateTime_(ss, tsh) {
  var v = tsh.getRange('B1:B2').getValues();
  var shown = tsh.getRange('B1:B2').getDisplayValues();
  var date = v[0][0] instanceof Date ? Utilities.formatDate(v[0][0], ss.getSpreadsheetTimeZone(), 'EEEE, d MMMM yyyy') : String(v[0][0]);
  var time = String(v[1][0]);
  if (v[1][0] instanceof Date) {
    var m = String(shown[1][0]).match(/(\d{1,2}):(\d{2})(?::\d{2})?\s*([AaPp])?/);
    if (m) {
      var h = Number(m[1]);
      if (m[3]) h = h % 12 + (/p/i.test(m[3]) ? 12 : 0);
      time = (h % 12 || 12) + ':' + m[2] + ' ' + (h < 12 ? 'AM' : 'PM');
    } else {
      time = String(shown[1][0]);
    }
  }
  return { date: date, time: time, wasDate: v[0][0] instanceof Date || v[1][0] instanceof Date };
}

/** One-time: turns the interview date and time cells into plain text so Sheets never converts them again. */
function fixTemplateDates() {
  var ss = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SHEET_ID'));
  var tsh = ss.getSheetByName('Templates');
  var dt = cleanDateTime_(ss, tsh);
  tsh.getRange('B1:B4').setNumberFormat('@');
  tsh.getRange('B1:B2').setValues([[dt.date], [dt.time]]);
  SpreadsheetApp.flush();
  Logger.log('Date: ' + tsh.getRange('B1').getValue() + ' | Time: ' + tsh.getRange('B2').getValue());
}

function saveTemplates(pin, t) {
  checkPin_(pin);
  t = t || {};
  var sh = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SHEET_ID')).getSheetByName('Templates');
  sh.getRange('B1:B4').setNumberFormat('@');
  sh.getRange('B1:B4').setValues([[clean_(t.date, 200)], [clean_(t.time, 100)], [clean_(t.addr, 400)], [clean_(t.who, 200)]]);
  sh.getRange('B6:B8').setValues([[clean_(t.Shortlist, 3000)], [clean_(t.Maybe, 3000)], [clean_(t.Reject, 3000)]]);
  if (t.Reminder != null) sh.getRange('A9:B9').setValues([['Reminder', clean_(t.Reminder, 3000)]]);
  return { ok: true };
}

function saveEvaluation(pin, d) {
  checkPin_(pin);
  d = d || {};
  var sh = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SHEET_ID')).getSheetByName('Interviews');
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    sh.appendRow([new Date(), clean_(d.name, 120), "'" + clean_(d.wa, 40).replace(/^'/, ''), clean_(d.position, 60),
      clean_(d.date, 20), clean_(d.by, 80), clean_(d.arrival, 60),
      Number(d.comm) || '', Number(d.skill) || '', Number(d.att) || '', Number(d.punc) || '', Number(d.comt) || '',
      Number(d.total) || 0, clean_(d.suggest, 80), clean_(d.decision, 20), clean_(d.salary, 40), clean_(d.joining, 20),
      clean_(d.notes, 2000)]);
  } finally {
    lock.releaseLock();
  }
  return { ok: true };
}

/** API for the same pages hosted on Netlify (no Google banner). Pages POST JSON as text/plain. */
function doPost(e) {
  var out;
  try {
    var req = JSON.parse(e.postData.contents);
    var r;
    switch (req.action) {
      case 'ping': r = 'pong'; break;
      case 'submitApplication': r = submitApplication(req.data); break;
      case 'getDashboard': r = getDashboard(req.pin); break;
      case 'saveTemplates': r = saveTemplates(req.pin, req.data); break;
      case 'saveEvaluation': r = saveEvaluation(req.pin, req.data); break;
      case 'deleteApplications': r = deleteApplications(req.pin, req.data); break;
      case 'saveRemark': r = saveRemark(req.pin, req.data); break;
      case 'saveReminder': r = saveReminder(req.pin, req.data); break;
      case 'getRsvp': r = getRsvp(req.data && req.data.t); break;
      case 'saveRsvp': r = saveRsvp(req.data); break;
      default: throw new Error('Unknown action');
    }
    out = { ok: true, result: r };
  } catch (err) {
    out = { ok: false, error: String((err && err.message) || err) };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

/* Page designs (same as the HTML files) and logos. */
var PAGES = {"apply": "<!doctype html>\n<html lang=\"en\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">\n<title>ICS Job Application</title>\n<link rel=\"preconnect\" href=\"https://fonts.googleapis.com\">\n<link href=\"https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap\" rel=\"stylesheet\">\n<style>\n:root{\n  --ink:#14161a; --muted:#5d6470; --line:#e3e6ea; --bg:#f3f4f6; --card:#fff;\n  --red:#c00d0d; --blue:#0b5cad; --blue-soft:#e8f1fb; --red-soft:#fdecec;\n  --green:#137a3f; --green-soft:#e6f4ec; --amber:#a35d00; --amber-soft:#fff3e0;\n  --radius:14px;\n}\n*{box-sizing:border-box}\nhtml{-webkit-text-size-adjust:100%}\nbody{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 \"Inter\",system-ui,-apple-system,\"Segoe UI\",Roboto,Arial,sans-serif}\n.wrap{max-width:760px;margin:0 auto;padding:0 16px 48px}\n/* header */\n.hero{background:#000;color:#fff;position:relative;overflow:hidden}\n.hero::before,.hero::after{content:\"\";position:absolute;border-radius:50%;pointer-events:none}\n.hero::before{width:520px;height:220px;right:-140px;top:-110px;border:14px solid var(--red);transform:rotate(-14deg);opacity:.85}\n.hero::after{width:440px;height:180px;right:-90px;top:-80px;border:10px solid var(--blue);transform:rotate(-14deg);opacity:.9}\n.hero-in{max-width:760px;margin:0 auto;padding:28px 16px 30px;position:relative;z-index:1;display:flex;gap:18px;align-items:center}\n.hero img{width:96px;height:auto;border-radius:10px;flex:none}\n.hero .org{font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:#c9ced6;margin:0 0 4px}\n.hero h1{margin:0;font-size:26px;line-height:1.2;font-weight:800}\n.hero .sub{margin:6px 0 0;color:#d8dce2;font-size:15px}\n.stripe{height:6px;background:linear-gradient(90deg,var(--red) 0 50%,var(--blue) 50% 100%)}\n/* partner strip */\n.partners{background:#fff;border-bottom:1px solid var(--line)}\n.partners-in{max-width:760px;margin:0 auto;padding:12px 16px;display:flex;align-items:center;gap:14px;flex-wrap:wrap}\n.partners .lbl{font-size:13px;color:var(--ink);font-weight:700;letter-spacing:.03em;text-transform:uppercase;margin-right:auto;line-height:1.3;max-width:170px}\n.partners .logos{display:flex;gap:14px;align-items:center}\n.partners img{height:50px;width:auto;display:block}\n.partners .logos{gap:20px}\n.partners img.tdp{height:36px}\n@media (max-width:560px){.partners img.tdp{height:30px}.partners .lbl{max-width:none}}\n.qr{display:flex;align-items:center;gap:10px;padding-left:14px;border-left:1px solid var(--line)}\n.qr img{height:84px;min-width:84px;object-fit:contain;width:auto;border:1px solid var(--line);border-radius:6px;padding:3px;background:#fff}\n.qr span{font-size:13px;line-height:1.3;color:var(--muted);font-weight:600}\n.qr b{display:block;color:var(--ink);font-size:13px}\n/* cards */\n.card{background:var(--card);border:1px solid var(--line);border-radius:var(--radius);padding:20px;margin-top:16px}\n.intro{border-top:6px solid var(--red)}\n.intro h2{margin:0 0 6px;font-size:19px}\n.intro p{margin:0 0 8px;color:var(--muted)}\n.intro ul{margin:8px 0 0;padding-left:20px;color:var(--muted)}\n.section-title{margin:28px 4px 0;font-size:13px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--blue)}\n.q label.qt,.q .qt{display:block;font-weight:650;font-size:16px}\n.req{color:var(--red);margin-left:2px}\n.hint{display:block;color:var(--muted);font-size:14px;margin:2px 0 12px;font-style:italic}\ninput[type=text],input[type=tel],input[type=date],input[type=url],input[type=email],select,textarea{\n  width:100%;font:inherit;padding:12px 14px;border:1.5px solid #cfd4da;border-radius:10px;background:#fff;color:var(--ink)}\ntextarea{min-height:110px;resize:vertical}\ninput:focus,select:focus,textarea:focus{outline:none;border-color:var(--blue);box-shadow:0 0 0 3px rgba(11,92,173,.15)}\n.opts{display:grid;gap:8px}\n.opts.two{grid-template-columns:1fr 1fr}\n.opt{display:flex;align-items:center;gap:10px;padding:11px 14px;border:1.5px solid #dde1e6;border-radius:10px;cursor:pointer;min-height:48px;transition:background .15s,border-color .15s}\n.opt:hover{border-color:#b9c1ca}\n.opt input{accent-color:var(--blue);width:18px;height:18px;margin:0;flex:none}\n.opt:has(input:checked){border-color:var(--blue);background:var(--blue-soft)}\n.opt small{display:block;color:var(--muted);font-size:13px}\n.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;font:inherit;font-weight:700;border:0;border-radius:10px;padding:14px 22px;cursor:pointer;min-height:48px}\n.btn-primary{background:var(--red);color:#fff}\n.btn-primary:hover{background:#a20b0b}\n.btn-ghost{background:transparent;color:var(--muted)}\n.actions{display:flex;justify-content:space-between;align-items:center;margin-top:20px;gap:12px;flex-wrap:wrap}\n.foot{text-align:center;color:var(--muted);font-size:13px;margin-top:28px}\n.mock-note{background:#fffbe6;border:1px dashed #d9b400;color:#6b5600;border-radius:10px;padding:10px 14px;font-size:14px;margin-top:16px}\n.pill{display:inline-block;font-size:12px;font-weight:700;padding:3px 10px;border-radius:999px}\n.pill.g{background:var(--green-soft);color:var(--green)}\n.pill.a{background:var(--amber-soft);color:var(--amber)}\n.pill.r{background:var(--red-soft);color:var(--red)}\ntable{width:100%;border-collapse:collapse;font-size:14px}\nth,td{text-align:left;padding:9px 10px;border-bottom:1px solid var(--line);vertical-align:top}\nth{font-size:12px;text-transform:uppercase;letter-spacing:.06em;color:var(--muted);background:#fafbfc}\n.tbl-wrap{overflow-x:auto;-webkit-overflow-scrolling:touch;margin:0 -4px}\n@media (max-width:560px){\n  .hero-in{flex-direction:column;align-items:flex-start;gap:12px;padding-top:22px}\n  .hero img{width:80px}\n  .hero::before{width:360px;height:150px;right:-170px;top:-70px;border-width:10px}\n  .hero::after{width:300px;height:120px;right:-140px;top:-50px;border-width:7px}\n  .hero h1{font-size:22px}\n  .opts.two{grid-template-columns:1fr}\n  .partners .lbl{width:100%}\n  .partners img{height:42px}\n  .qr img{height:76px;min-width:76px}\n  .qr{border-left:0;padding-left:0;width:100%}\n  .card{padding:16px}\n}\n\n.scorebar{position:fixed;left:0;right:0;bottom:0;z-index:5;background:#111;color:#fff;border-top:4px solid var(--blue)}\n.scorebar-in{max-width:760px;margin:0 auto;padding:10px 16px;display:flex;align-items:center;gap:12px;flex-wrap:wrap;font-size:14px}\n.scorebar .tag{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#9aa3ad}\n.scorebar .num{font-size:22px;font-weight:800}\n.meter{flex:1;min-width:120px;height:8px;background:#333;border-radius:99px;overflow:hidden}\n.meter i{display:block;height:100%;width:0;background:var(--blue);transition:width .25s,background .25s}\n.scorebar .pill{font-size:13px}\n.scorebar button{background:none;border:1px solid #444;color:#ccc;border-radius:8px;padding:4px 10px;font:inherit;font-size:12px;cursor:pointer}\n.scorebar.off .scorebar-in > :not(button){display:none}\n.rules h3{margin:22px 0 8px;font-size:16px}\n.rules td:last-child{white-space:nowrap;font-weight:700;text-align:right}\n.ko td{background:var(--red-soft)}\n.bands{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:10px}\n.band{border-radius:10px;padding:12px;font-size:14px}\n.band b{display:block;font-size:18px}\n.band.g{background:var(--green-soft);color:var(--green)}\n.band.a{background:var(--amber-soft);color:var(--amber)}\n.band.r{background:var(--red-soft);color:var(--red)}\n\n.paybox{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}\n.paybox div{background:var(--blue-soft);border:1.5px solid #bcd6f0;border-radius:12px;padding:14px}\n.paybox b{display:block;font-size:24px;font-weight:800;color:var(--blue)}\n.paybox span{font-size:14px;color:#2a3b4d}\n.drop{display:flex;flex-direction:column;align-items:center;text-align:center;gap:2px;border:2px dashed #b9c1ca;border-radius:12px;padding:22px 14px;cursor:pointer;background:#fafbfc}\n.drop:hover{border-color:var(--blue);background:var(--blue-soft)}\n.drop .ic{font-size:34px;line-height:1.1}.drop small{color:var(--muted)}.drop em{font-size:13px;color:var(--green);word-break:break-all}\n@media (max-width:560px){.paybox{grid-template-columns:1fr}}\n\n.modebar{background:#2b2f36;color:#d8dce2;font-size:13px}\n.modebar-in{max-width:760px;margin:0 auto;padding:8px 16px;display:flex;gap:8px;align-items:center;flex-wrap:wrap}\n.modebar button{font:inherit;font-size:13px;font-weight:700;border:1px solid #555;background:transparent;color:#d8dce2;border-radius:8px;padding:5px 12px;cursor:pointer}\n.modebar button.on{background:#fff;color:#111;border-color:#fff}\nbody.landing .scorebar{display:none}\nbody.landing{padding-bottom:0}\n.hide{display:none!important}\n.ph{background:#fff3b0;border-radius:4px;padding:0 4px;font-style:normal;color:#5a4a00}\n.dcard{background:#fff;border:1px solid var(--line);border-radius:var(--radius);padding:20px;margin-top:14px}\n.dcard h3{margin:0 0 8px;font-size:18px;display:flex;gap:8px;align-items:center;flex-wrap:wrap}\n.dcard p{margin:0 0 8px;color:#333}\n.dcard ul,.dcard ol{margin:6px 0 0;padding-left:20px}\n.dcard li{margin-bottom:6px}\n.draft{font-size:11px;font-weight:800;letter-spacing:.08em;background:var(--amber-soft);color:var(--amber);padding:3px 8px;border-radius:6px}\n.prog{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:8px}\n.prog div{background:var(--blue-soft);border-radius:12px;padding:12px;text-align:center}\n.prog b{display:block;font-size:22px;color:var(--blue)}\n.prog span{font-size:13px;color:#2a3b4d}\n.shifts{display:grid;gap:8px;margin-top:8px}\n.shift{display:flex;justify-content:space-between;gap:10px;align-items:center;border:1.5px solid #dde1e6;border-radius:10px;padding:10px 14px;flex-wrap:wrap}\n.shift b{font-size:16px}.shift span{color:var(--muted);font-size:14px}\n.reg{display:flex;gap:14px;align-items:center}\n.reg img{height:96px;width:auto;border:1px solid var(--line);border-radius:8px;padding:4px;flex:none}\n.gate{border-top:6px solid var(--blue);position:sticky;bottom:12px;box-shadow:0 8px 30px rgba(0,0,0,.12)}\n.gate .btn{width:100%;margin-top:12px}\n.gate .btn[disabled]{opacity:.45;cursor:not-allowed}\n.linkbtn{display:inline-flex;align-items:center;gap:8px;margin-top:10px;font:inherit;font-weight:700;font-size:14px;color:var(--blue);background:var(--blue-soft);border:1.5px solid #bcd6f0;border-radius:10px;padding:10px 14px;cursor:pointer;min-height:44px}\ndialog{border:0;border-radius:16px;padding:0;width:min(720px,94vw);max-height:88vh;background:var(--bg);color:var(--ink)}\ndialog::backdrop{background:rgba(0,0,0,.55)}\n.dhead{position:sticky;top:0;background:#000;color:#fff;padding:14px 18px;display:flex;justify-content:space-between;align-items:center;z-index:2}\n.dhead b{font-size:17px}\n.dhead button{font:inherit;font-weight:700;background:#fff;border:0;border-radius:8px;padding:8px 14px;cursor:pointer;min-height:40px}\n.dbody{padding:4px 16px 20px;overflow:auto;max-height:calc(88vh - 62px)}\n.wacard{background:linear-gradient(135deg,#e7f8ee,#f4fcf7);border:1.5px solid #b7e4c9;border-radius:var(--radius);padding:20px;margin-top:20px;display:flex;gap:16px;align-items:center;flex-wrap:wrap}\n.wacard .ic{width:54px;height:54px;border-radius:50%;background:#1fa35a;color:#fff;display:grid;place-items:center;font-size:26px;flex:none}\n.wacard h3{margin:0 0 2px;font-size:18px}.wacard p{margin:0;color:#35523f;font-size:14px}\n.wacard .txt{flex:1;min-width:200px}\n.wabtn{display:inline-flex;align-items:center;justify-content:center;gap:8px;background:#1fa35a;color:#fff;text-decoration:none;font-weight:800;border-radius:10px;padding:13px 20px;min-height:48px}\n.wabtn:hover{background:#178a4b}\n@media (max-width:560px){.prog{grid-template-columns:1fr 1fr}.reg{flex-direction:column;align-items:flex-start}.wabtn{width:100%}}\n\n.aaw{position:relative;overflow:hidden;margin-top:16px;border-radius:18px;padding:22px 22px 24px;color:#fff;background:#000;box-shadow:0 10px 30px rgba(0,0,0,.18)}\n.aaw::before{content:\"\";position:absolute;width:380px;height:150px;right:-140px;top:-70px;border:10px solid var(--red);border-radius:50%;transform:rotate(-14deg);opacity:.9}\n.aaw::after{content:\"\";position:absolute;width:320px;height:120px;right:-110px;top:-48px;border:7px solid var(--blue);border-radius:50%;transform:rotate(-14deg)}\n.aaw>*{position:relative;z-index:1}\n.aaw-top{display:flex;align-items:center;justify-content:space-between;gap:10px}\n.aaw-step{display:inline-block;font-size:11px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;background:var(--red);color:#fff;border-radius:6px;padding:4px 10px}\n.aaw-ico{width:46px;height:46px;border-radius:12px;background:#fff;display:grid;place-items:center;font-size:24px}\n.aaw h2{margin:12px 0 6px;font-size:24px;line-height:1.2;font-weight:800}\n.aaw p{margin:0;color:#d8dce2;max-width:46ch}\n.aaw-chips{list-style:none;display:flex;flex-wrap:wrap;gap:8px;padding:0;margin:14px 0 18px}\n.aaw-chips li{font-size:13px;font-weight:600;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.22);border-radius:999px;padding:6px 12px}\n.aaw-btn{font:inherit;font-weight:800;font-size:16px;display:inline-flex;align-items:center;justify-content:center;gap:10px;background:#fff;color:#111;border:0;border-radius:12px;padding:14px 24px;min-height:52px;cursor:pointer;box-shadow:0 0 0 0 rgba(255,255,255,.6);animation:aawpulse 2.4s infinite}\n.aaw-btn:hover{background:#f1f3f5}\n.aaw-btn span{font-size:20px;transition:transform .15s}\n.aaw-btn:hover span{transform:translateX(4px)}\n.aaw-btn:focus-visible{outline:3px solid var(--blue);outline-offset:3px}\n@keyframes aawpulse{0%{box-shadow:0 0 0 0 rgba(255,255,255,.55)}70%{box-shadow:0 0 0 12px rgba(255,255,255,0)}100%{box-shadow:0 0 0 0 rgba(255,255,255,0)}}\n@media (prefers-reduced-motion:reduce){.aaw-btn{animation:none}}\n@media (max-width:560px){.aaw::before{width:260px;height:100px;right:-120px;top:-62px;border-width:7px}.aaw::after{width:220px;height:80px;right:-100px;top:-44px;border-width:5px}.aaw{padding:18px 16px 20px}.aaw h2{font-size:21px}.aaw-btn{width:100%}}\n\n.dcard .addr{font-size:16px;margin-bottom:10px}\n.maplink{display:inline-flex;align-items:center;gap:8px;background:var(--blue);color:#fff;text-decoration:none;font-weight:700;border-radius:10px;padding:12px 18px;min-height:46px}\n.maplink:hover{background:#094a8c}\n.what{list-style:none;padding:0!important;margin:4px 0 0!important;display:grid;gap:8px}\n.what li{position:relative;padding:10px 12px 10px 38px;background:#f6f8fa;border-radius:10px;margin:0!important;font-size:15px}\n.what li::before{content:\"✓\";position:absolute;left:12px;top:9px;width:18px;height:18px;border-radius:50%;background:var(--blue);color:#fff;font-size:12px;font-weight:800;display:grid;place-items:center}\n.prog{grid-template-columns:repeat(3,1fr)!important}\n.prog b{font-size:21px!important}\n.earn{margin-top:12px;background:var(--green-soft);border:1.5px solid #b7e4c9;border-radius:12px;padding:12px 14px}\n.earn b{display:block;color:var(--green);font-size:15px}\n.earn span{font-size:14px;color:#35523f}\n.payflow{display:grid;grid-template-columns:1fr auto 1.35fr;gap:10px;align-items:stretch}\n.payflow>div{border-radius:14px;padding:14px;display:flex;flex-direction:column;justify-content:center}\n.payflow small{font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;opacity:.8}\n.payflow b{font-size:24px;line-height:1.15;font-weight:800}\n.payflow span{font-size:14px}\n.payflow .p1{background:var(--blue-soft);border:1.5px solid #bcd6f0;color:#0a3d75}\n.payflow .p2{background:linear-gradient(135deg,#0f6b38,#1fa35a);color:#fff;box-shadow:0 8px 20px rgba(19,122,63,.3)}\n.payflow .p2 b{font-size:32px}\n.payflow span b{font-size:inherit;font-weight:800}\n.payflow .arr{background:none!important;padding:0!important;font-size:24px;color:var(--muted);align-self:center}\n.rules-list li{margin-bottom:10px!important}\n@media (max-width:560px){.payflow{grid-template-columns:1fr}.payflow .arr{transform:rotate(90deg);justify-self:center}.prog b{font-size:18px!important}}\n.err{background:var(--red-soft);color:var(--red);border:1.5px solid #f3b9b9;border-radius:10px;padding:12px 14px;margin-top:16px;font-weight:600}\n.btn[disabled]{opacity:.6;cursor:wait}\n.spin{width:18px;height:18px;border:3px solid rgba(255,255,255,.4);border-top-color:#fff;border-radius:50%;animation:sp 1s linear infinite}\n@keyframes sp{to{transform:rotate(360deg)}}\n</style>\n</head>\n<body>\n\n\n\n<header class=\"hero\">\n  <div class=\"hero-in\">\n    <img src=\"{{ICS}}\" alt=\"ICS logo\">\n    <div>\n      <p class=\"org\">ICS [PWD] Studio 404</p>\n      <h1 id=\"h1\">Job Application Form</h1>\n      <p class=\"sub\" id=\"sub\">Takes about 3 minutes</p>\n    </div>\n  </div>\n  <div class=\"stripe\"></div>\n</header>\n\n<div class=\"partners\">\n  <div class=\"partners-in\">\n    <span class=\"lbl\">Registered by Government of Pakistan</span>\n    <div class=\"logos\">\n      <img src=\"{{PSEB}}\" alt=\"Pakistan Software Export Board\">\n      <img class=\"tdp\" src=\"{{TDP}}\" alt=\"Tech Destination Pakistan\">\n      <img src=\"{{DP}}\" alt=\"Digital Pakistan, Ministry of IT &amp; Telecom\">\n    </div>\n    <div class=\"qr\"><img src=\"{{QR}}\" alt=\"PSEB registration QR code\"><span><b>Scan to verify</b>PSEB registration</span></div>\n  </div>\n</div>\n\n<template id=\"details\">\n  <div class=\"dcard\">\n    <h3>About us</h3>\n    <p>ICS [PWD] Studio 404 has been working professionally since 2017, for 8 years. We are a software house and an IT institute.</p>\n    <p>Our CEO, <b>Mohammad Zeeshan</b>, also runs registered companies in the US and Germany. Our Managing Director, <b>Mohammad Abbas</b>, manages the institute.</p>\n    <p>We handle social media content monetization, software and web development, celebrity management, and local and international projects.</p>\n  </div>\n\n  <div class=\"dcard\">\n    <h3>Our office</h3>\n    <p class=\"addr\">📍 Building # 25/A, Main Rehmania Road, Opposite Street # 10, Partab Nagar, Faisalabad</p>\n    <a class=\"maplink\" href=\"https://maps.app.goo.gl/WpozvDe7KrWQxYtH8?g_st=iw\" target=\"_blank\" rel=\"noopener\">🗺️ Open in Google Maps <span aria-hidden=\"true\">↗</span></a>\n  </div>\n\n  <div class=\"dcard\">\n    <h3>Registration</h3>\n    <div class=\"reg\">\n      <img src=\"{{QR}}\" alt=\"PSEB registration QR code\">\n      <div>\n        <p><b>Registered by Government of Pakistan</b></p>\n        <p>PSEB registration no.: <b>Z-25-23414/26</b></p>\n        <p style=\"font-size:13px;color:var(--muted)\">Scan the QR code to verify our PSEB registration.</p>\n      </div>\n    </div>\n  </div>\n\n  <div class=\"dcard\">\n    <h3>What we do</h3>\n    <ul class=\"what\">\n      <li>Facebook, TikTok and YouTube content monetization</li>\n      <li>Organic page creation, growth and monetization</li>\n      <li>Completing monetization requirements and generating revenue</li>\n      <li>Organic, AI-generated and celebrity-related content creation</li>\n      <li>AI-powered image and video generation (generative AI)</li>\n      <li>AI-powered automation: YouTube, TikTok and Facebook automation</li>\n      <li>Copyright work</li>\n    </ul>\n  </div>\n\n  <div class=\"dcard\">\n    <h3>Our progress</h3>\n    <div class=\"prog\">\n      <div><b>8 years</b><span>Of work</span></div>\n      <div><b>680+</b><span>Happy clients</span></div>\n      <div><b>20+</b><span>Team members</span></div>\n    </div>\n    <div class=\"earn\">\n      <b>💵 Each team member earns $500+ per month easily.</b>\n      <span>With 20+ team members, that is $10,000+ in revenue every month.</span>\n    </div>\n  </div>\n\n  <div class=\"dcard\">\n    <h3>Work timing</h3>\n    <p>Each shift is <b>9 hours</b> of work. You will be placed on one of these shifts:</p>\n    <div class=\"shifts\">\n      <div class=\"shift\"><b>Shift 1</b><span>11:00 AM to 8:00 PM</span></div>\n      <div class=\"shift\"><b>Shift 2</b><span>2:00 PM to 11:00 PM</span></div>\n      <div class=\"shift\"><b>Shift 3</b><span>4:00 PM to 1:00 AM</span></div>\n    </div>\n    <p style=\"margin-top:10px\">You can also tell us which timing you are most comfortable with, or that you are fine with any shift. You will pick this in the application.</p>\n  </div>\n\n  <div class=\"dcard\">\n    <h3>Pay</h3>\n    <div class=\"payflow\">\n      <div class=\"p1\"><small>Step 1</small><b>1 month</b><span>Unpaid internship</span></div>\n      <div class=\"arr\" aria-hidden=\"true\">→</div>\n      <div class=\"p2\"><small>Step 2 · after the internship</small><b>Rs. 25,000</b><span>Fixed starting salary (Rs. 25,000)</span></div>\n    </div>\n  </div>\n\n  <div class=\"dcard\">\n    <h3>Company rules and regulations</h3>\n    <ol class=\"rules-list\">\n      <li><b>Be on time.</b> Be at your desk exactly when your shift starts. If you are late, you get up to 3 warnings. After 3 warnings without a valid reason, a time penalty applies: you make up the extra hours.</li>\n      <li><b>Dress code.</b> Cultural dress (like shalwar kameez) or formal or semi-formal clothes are fine. Shorts are not allowed.</li>\n      <li><b>Lunch break.</b> You get a 25-minute lunch break. The office has a kitchen, oven, fridge and freezer.</li>\n      <li><b>Prayer.</b> Prayer time is allowed. The time is shared equally between the company and you, and it counts inside your working hours. Example: a 20-minute prayer is 10 minutes from the company and 10 minutes from you.</li>\n      <li><b>No smoking or vaping.</b> Smoking, vaping and pods are not allowed in the office. You may do it only in your lunch break, in the designated smoking zone.</li>\n      <li><b>Conduct.</b> Be respectful and professional with colleagues, clients and visitors.</li>\n      <li><b>Contract.</b> You must sign the contract within 1 week. All rules in it must be followed.</li>\n      <li><b>Mobile phones.</b> You may bring your phone, but only emergency calls are allowed. A penalty applies if you are caught using it otherwise.</li>\n      <li><b>Confidentiality and equipment.</b> Keep company and client information private. Use company equipment for work only. The first month is an unpaid internship, then the fixed starting salary is Rs. 25,000.</li>\n    </ol>\n  </div>\n</template>\n\n<main class=\"wrap\">\n\n  <section id=\"formWrap\">\n  <div class=\"aaw\" role=\"region\" aria-label=\"All Details About Work\">\n    <div class=\"aaw-top\">\n      <span class=\"aaw-step\">Read this first</span>\n      <span class=\"aaw-ico\" aria-hidden=\"true\">📋</span>\n    </div>\n    <h2>All Details About Work</h2>\n    <p>Everything you should know before you apply, in one place. It takes about 2 minutes to read.</p>\n    <ul class=\"aaw-chips\">\n      <li>🏢 Company</li><li>✅ Registration</li><li>🕒 Shifts</li><li>💰 Pay</li><li>📜 Rules</li>\n    </ul>\n    <button type=\"button\" class=\"aaw-btn\" id=\"aaw\">Open All Details <span aria-hidden=\"true\">→</span></button>\n  </div>\n\n  <div class=\"card intro\">\n    <span class=\"aaw-step\" style=\"background:var(--blue-soft);color:var(--blue)\">Then</span>\n    <h2 style=\"margin-top:8px\">Please answer honestly</h2>\n    <p>There are no wrong answers. Shortlisted candidates will get a WhatsApp message with the interview time and details.</p>\n    <ul><li>Fields marked <span class=\"req\">*</span> are required.</li></ul>\n  </div>\n\n  <form id=\"app\" onsubmit=\"event.preventDefault();send()\">\n\n  <p class=\"section-title\">1 · About you</p>\n\n  <div class=\"card q\">\n    <label class=\"qt\" for=\"name\">Full name<span class=\"req\">*</span></label>\n    <input id=\"name\" type=\"text\" placeholder=\"e.g. Ali Raza\" required style=\"margin-top:8px\">\n  </div>\n\n  <div class=\"card q\">\n    <label class=\"qt\" for=\"wa\">WhatsApp number<span class=\"req\">*</span></label>\n    <span class=\"hint\">We will send the interview message to this number.</span>\n    <input id=\"wa\" type=\"tel\" inputmode=\"tel\" placeholder=\"03XX XXXXXXX\" required>\n  </div>\n\n  <div class=\"card q\">\n    <label class=\"qt\" for=\"area\">Current city and area<span class=\"req\">*</span></label>\n    <span class=\"hint\">The area, road or town where you live now.</span>\n    <input id=\"area\" type=\"text\" placeholder=\"e.g. Jang Road, Faisalabad\" required>\n  </div>\n\n  <p class=\"section-title\">2 · Location</p>\n\n  <div class=\"card q\">\n    <span class=\"qt\">How far is our office from your home?<span class=\"req\">*</span></span>\n    <span class=\"hint\">Our office is in Faisalabad.</span>\n    <div class=\"opts two\" data-score=\"dist\">\n      <label class=\"opt\"><input type=\"radio\" name=\"dist\" required>Less than 5 km<small>Under 15 min</small></label>\n      <label class=\"opt\"><input type=\"radio\" name=\"dist\">5 to 10 km<small>15 to 30 min</small></label>\n      <label class=\"opt\"><input type=\"radio\" name=\"dist\">10 to 20 km<small>30 to 60 min</small></label>\n      <label class=\"opt\"><input type=\"radio\" name=\"dist\">More than 20 km<small>Over 1 hour</small></label>\n    </div>\n  </div>\n\n  <p class=\"section-title\">3 · Education &amp; work</p>\n\n  <div class=\"card q\">\n    <span class=\"qt\">What are you doing right now?<span class=\"req\">*</span></span>\n    <div class=\"opts two\" style=\"margin-top:10px\">\n      <label class=\"opt\"><input type=\"radio\" name=\"status\" required>Student</label>\n      <label class=\"opt\"><input type=\"radio\" name=\"status\">Fresh graduate</label>\n      <label class=\"opt\"><input type=\"radio\" name=\"status\">Looking for a job</label>\n      <label class=\"opt\"><input type=\"radio\" name=\"status\">Working, want to switch</label>\n      <label class=\"opt\"><input type=\"radio\" name=\"status\">Freelancer</label>\n      <label class=\"opt\"><input type=\"radio\" name=\"status\">Other</label>\n    </div>\n  </div>\n\n  <div class=\"card q\">\n    <span class=\"qt\">Highest education<span class=\"req\">*</span></span>\n    <div class=\"opts two\" data-score=\"edu\" style=\"margin-top:10px\">\n      <label class=\"opt\"><input type=\"radio\" name=\"edu\" required>Matric</label>\n      <label class=\"opt\"><input type=\"radio\" name=\"edu\">Intermediate / DAE</label>\n      <label class=\"opt\"><input type=\"radio\" name=\"edu\">Bachelor's (in progress)</label>\n      <label class=\"opt\"><input type=\"radio\" name=\"edu\">Bachelor's (complete)</label>\n      <label class=\"opt\"><input type=\"radio\" name=\"edu\">Master's or higher</label>\n      <label class=\"opt\"><input type=\"radio\" name=\"edu\">Short course / diploma only</label>\n    </div>\n  </div>\n\n  <div class=\"card q\">\n    <span class=\"qt\">How much work experience do you have in this field?<span class=\"req\">*</span></span>\n    <div class=\"opts two\" data-score=\"exp\" style=\"margin-top:10px\">\n      <label class=\"opt\"><input type=\"radio\" name=\"exp\" required>None, I am new</label>\n      <label class=\"opt\"><input type=\"radio\" name=\"exp\">Less than 6 months</label>\n      <label class=\"opt\"><input type=\"radio\" name=\"exp\">6 to 12 months</label>\n      <label class=\"opt\"><input type=\"radio\" name=\"exp\">1 to 2 years</label>\n      <label class=\"opt\"><input type=\"radio\" name=\"exp\">2 to 4 years</label>\n      <label class=\"opt\"><input type=\"radio\" name=\"exp\">More than 4 years</label>\n    </div>\n  </div>\n\n  <div class=\"card q\">\n    <span class=\"qt\">Have you worked in an IT firm before?<span class=\"req\">*</span></span>\n    <span class=\"hint\">Any IT, software or IT-related job counts.</span>\n    <div class=\"opts two\" data-score=\"it\">\n      <label class=\"opt\"><input type=\"radio\" name=\"it\" required>Yes</label>\n      <label class=\"opt\"><input type=\"radio\" name=\"it\">No</label>\n    </div>\n    <div id=\"itBox\" style=\"display:none;margin-top:14px\">\n      <label class=\"qt\" for=\"itd\" style=\"font-size:15px\">Where, what job and for how long?</label>\n      <span class=\"hint\">Company name, job title and number of months.</span>\n      <textarea id=\"itd\" style=\"min-height:80px\" placeholder=\"e.g. XYZ Software, Junior Developer, 8 months\"></textarea>\n    </div>\n  </div>\n\n  <div class=\"card q\">\n    <span class=\"qt\">Are you doing any other job right now?<span class=\"req\">*</span></span>\n    <div class=\"opts two\" style=\"margin-top:10px\">\n      <label class=\"opt\"><input type=\"radio\" name=\"other\" value=\"yes\" required>Yes</label>\n      <label class=\"opt\"><input type=\"radio\" name=\"other\" value=\"no\">No</label>\n    </div>\n  </div>\n\n  <p class=\"section-title\">4 · Commitment &amp; timing</p>\n\n  <div class=\"card q\">\n    <span class=\"qt\">If selected, for how long can you surely stay with us?<span class=\"req\">*</span></span>\n    <div class=\"opts two\" data-score=\"commit\" style=\"margin-top:10px\">\n      <label class=\"opt\"><input type=\"radio\" name=\"commit\" required>4 months</label>\n      <label class=\"opt\"><input type=\"radio\" name=\"commit\">6 months</label>\n      <label class=\"opt\"><input type=\"radio\" name=\"commit\">6 months to 1 year</label>\n      <label class=\"opt\"><input type=\"radio\" name=\"commit\">1 year to 1.5 years</label>\n    </div>\n  </div>\n\n  <div class=\"card q\">\n    <span class=\"qt\">Which shift are you comfortable with?<span class=\"req\">*</span></span>\n    <span class=\"hint\">Each shift is 9 hours.</span>\n    <div class=\"opts\" data-score=\"shift\">\n      <label class=\"opt\"><input type=\"radio\" name=\"shift\" required>Shift 1: 11:00 AM to 8:00 PM</label>\n      <label class=\"opt\"><input type=\"radio\" name=\"shift\">Shift 2: 2:00 PM to 11:00 PM</label>\n      <label class=\"opt\"><input type=\"radio\" name=\"shift\">Shift 3: 4:00 PM to 1:00 AM</label>\n      <label class=\"opt\"><input type=\"radio\" name=\"shift\">I am fine with any shift<small>Shift work is OK for me</small></label>\n      <label class=\"opt\"><input type=\"radio\" name=\"shift\" id=\"shOwn\">Other: I prefer my own timing</label>\n    </div>\n    <div id=\"shBox\" style=\"display:none;margin-top:14px\">\n      <label class=\"qt\" for=\"shd\" style=\"font-size:15px\">Tell us the timing you are comfortable with</label>\n      <input id=\"shd\" type=\"text\" placeholder=\"e.g. 12:00 PM to 9:00 PM\">\n    </div>\n  </div>\n\n  <div class=\"card q\">\n    <span class=\"qt\">When can you join?<span class=\"req\">*</span></span>\n    <div class=\"opts two\" data-score=\"join\" style=\"margin-top:10px\">\n      <label class=\"opt\"><input type=\"radio\" name=\"join\" required>Right away</label>\n      <label class=\"opt\"><input type=\"radio\" name=\"join\">Within 1 week</label>\n      <label class=\"opt\"><input type=\"radio\" name=\"join\">Within 2 weeks</label>\n      <label class=\"opt\"><input type=\"radio\" name=\"join\">After 1 month or more</label>\n    </div>\n  </div>\n\n  <p class=\"section-title\">5 · CV</p>\n\n  <div class=\"card q\">\n    <label class=\"qt\" for=\"cv\">Upload your CV and portfolio<span class=\"req\">*</span></label>\n    <span class=\"hint\">Any file works: JPG, PNG, GIF, DOC, DOCX, PDF, MD, ZIP, etc.</span>\n    <label class=\"drop\" for=\"cv\">\n      <span class=\"ic\">📁</span>\n      <b>Tap to choose files</b>\n      <small>JPG · PNG · GIF · DOC · DOCX · PDF · MD · any file</small>\n      <em id=\"fn\"></em>\n    </label>\n    <input id=\"cv\" type=\"file\" multiple required style=\"position:absolute;opacity:0;width:1px;height:1px\">\n    <span class=\"hint\" style=\"margin:10px 0 0\">Up to 5 files, 10 MB each.</span>\n  </div>\n\n  <div class=\"card q\">\n    <label class=\"opt\" style=\"border:0;padding:0;align-items:flex-start\">\n      <input type=\"checkbox\" id=\"promise\" required style=\"margin-top:3px\">\n      <span><b>If I am shortlisted, I will come for the interview at the given time, or tell you on WhatsApp at least 1 day before if I can't.<span class=\"req\">*</span></b></span>\n    </label>\n  </div>\n\n  <div class=\"wacard\">\n    <div class=\"ic\">💬</div>\n    <div class=\"txt\"><h3>Questions? Chat with us on WhatsApp</h3><p>For more information or any question about the job, message us directly: <b>+92 308 7800718</b></p></div>\n    <a class=\"wabtn\" id=\"waLink\" target=\"_blank\" rel=\"noopener\" href=\"\">Chat on WhatsApp</a>\n  </div>\n\n  <div id=\"err\" class=\"err\" style=\"display:none\"></div>\n  <div class=\"actions\">\n    <button type=\"reset\" class=\"btn btn-ghost\" onclick=\"setTimeout(function(){fileName();toggles()},0)\">Clear form</button>\n    <button type=\"submit\" class=\"btn btn-primary\" id=\"go\">Submit application</button>\n  </div>\n  </form>\n\n  <p class=\"foot\">ICS [PWD] Studio 404 · Your information is only used for hiring.</p>\n\n  </section>\n</main>\n\n<dialog id=\"dlg\">\n  <div class=\"dhead\"><b>All Details About Work</b><button type=\"button\" id=\"dclose\">Close</button></div>\n  <div class=\"dbody\" id=\"dbody\"></div>\n</dialog>\n\n<script>\nconst $=id=>document.getElementById(id);\nconst tpl=$('details');\n$('dbody').appendChild(tpl.content.cloneNode(true));\n$('waLink').href='https://wa.me/923087800718?text='+encodeURIComponent('Hello ICS [PWD] Studio 404, I have a question about the job application.');\n$('aaw').onclick=()=>$('dlg').showModal();\n$('dclose').onclick=()=>$('dlg').close();\n$('dlg').addEventListener('click',e=>{if(e.target.id==='dlg')$('dlg').close()});\n\nfunction val(n){return document.querySelector('input[name=\"'+n+'\"]:checked')}\nfunction txt(n){const e=val(n);if(!e)return '';return [...e.closest('label').childNodes].filter(x=>x.nodeType===3).map(x=>x.textContent).join('').trim()}\nfunction toggles(){$('itBox').style.display=txt('it')==='Yes'?'block':'none';$('shBox').style.display=$('shOwn').checked?'block':'none'}\nfunction fileName(){const f=$('cv').files;$('fn').textContent=f.length?[...f].map(x=>x.name).join(', '):''}\n$('cv').addEventListener('change',fileName);\n$('app').addEventListener('change',toggles);\nfunction showErr(m){const e=$('err');e.textContent=m;e.style.display=m?'block':'none';if(m)e.scrollIntoView({behavior:'smooth',block:'center'})}\nfunction readFile(f){return new Promise((ok,bad)=>{const r=new FileReader();r.onload=()=>ok({name:f.name,type:f.type||'application/octet-stream',b64:String(r.result).split(',')[1]||''});r.onerror=()=>bad(new Error('Could not read '+f.name));r.readAsDataURL(f)})}\nfunction busy(on){const b=$('go');b.disabled=on;b.innerHTML=on?'<span class=\"spin\"></span> Sending, please wait…':'Submit application'}\nasync function send(){\n  showErr('');\n  const files=[...$('cv').files];\n  if(!files.length)return showErr('Please upload your CV.');\n  if(files.length>5)return showErr('Please choose up to 5 files.');\n  const big=files.find(f=>f.size>10*1024*1024);\n  if(big)return showErr(big.name+' is bigger than 10 MB. Please choose a smaller file.');\n  const digits=$('wa').value.replace(/[^0-9]/g,'');\n  if(digits.length<10)return showErr('Please write a full WhatsApp number, for example 0300 1234567.');\n  busy(true);\n  let up;\n  try{up=await Promise.all(files.map(readFile))}catch(e){busy(false);return showErr(e.message)}\n  const d={name:$('name').value.trim(),wa:$('wa').value.trim(),area:$('area').value.trim(),dist:txt('dist'),status:txt('status'),edu:txt('edu'),exp:txt('exp'),it:txt('it'),itd:$('itd').value.trim(),other:txt('other'),commit:txt('commit'),shift:txt('shift'),shd:$('shd').value.trim(),join:txt('join'),files:up};\n  google.script.run.withSuccessHandler(done).withFailureHandler(e=>{busy(false);showErr('Sorry, your form was not sent. Please check your internet and press Submit again. ('+(e&&e.message||e)+')')}).submitApplication(d);\n}\nfunction done(){$('app').outerHTML='<div class=\"card intro\" id=\"thanks\" style=\"border-top-color:var(--green)\"><h2>Thank you!</h2><p>We have received your application. If you are shortlisted, we will message you on WhatsApp with the interview time and details.</p></div>';const c=document.querySelector('#formWrap .intro:last-of-type');(document.getElementById('thanks')||c).scrollIntoView({behavior:'smooth',block:'center'})}\n</script>\n</body>\n</html>\n", "staff": "<!doctype html>\n<html lang=\"en\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">\n<title>ICS Hiring Sheet</title>\n<link href=\"https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap\" rel=\"stylesheet\">\n<style>\n:root{\n  --ink:#14161a; --muted:#5d6470; --line:#e3e6ea; --bg:#f3f4f6; --card:#fff;\n  --red:#c00d0d; --blue:#0b5cad; --blue-soft:#e8f1fb; --red-soft:#fdecec;\n  --green:#137a3f; --green-soft:#e6f4ec; --amber:#a35d00; --amber-soft:#fff3e0;\n  --radius:14px;\n}\n*{box-sizing:border-box}\nhtml{-webkit-text-size-adjust:100%}\nbody{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 \"Inter\",system-ui,-apple-system,\"Segoe UI\",Roboto,Arial,sans-serif}\n.wrap{max-width:760px;margin:0 auto;padding:0 16px 48px}\n/* header */\n.hero{background:#000;color:#fff;position:relative;overflow:hidden}\n.hero::before,.hero::after{content:\"\";position:absolute;border-radius:50%;pointer-events:none}\n.hero::before{width:520px;height:220px;right:-140px;top:-110px;border:14px solid var(--red);transform:rotate(-14deg);opacity:.85}\n.hero::after{width:440px;height:180px;right:-90px;top:-80px;border:10px solid var(--blue);transform:rotate(-14deg);opacity:.9}\n.hero-in{max-width:760px;margin:0 auto;padding:28px 16px 30px;position:relative;z-index:1;display:flex;gap:18px;align-items:center}\n.hero img{width:96px;height:auto;border-radius:10px;flex:none}\n.hero .org{font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:#c9ced6;margin:0 0 4px}\n.hero h1{margin:0;font-size:26px;line-height:1.2;font-weight:800}\n.hero .sub{margin:6px 0 0;color:#d8dce2;font-size:15px}\n.stripe{height:6px;background:linear-gradient(90deg,var(--red) 0 50%,var(--blue) 50% 100%)}\n/* partner strip */\n.partners{background:#fff;border-bottom:1px solid var(--line)}\n.partners-in{max-width:760px;margin:0 auto;padding:12px 16px;display:flex;align-items:center;gap:14px;flex-wrap:wrap}\n.partners .lbl{font-size:13px;color:var(--ink);font-weight:700;letter-spacing:.03em;text-transform:uppercase;margin-right:auto;line-height:1.3;max-width:170px}\n.partners .logos{display:flex;gap:14px;align-items:center}\n.partners img{height:50px;width:auto;display:block}\n.partners .logos{gap:20px}\n.partners img.tdp{height:36px}\n@media (max-width:560px){.partners img.tdp{height:30px}.partners .lbl{max-width:none}}\n.qr{display:flex;align-items:center;gap:10px;padding-left:14px;border-left:1px solid var(--line)}\n.qr img{height:84px;min-width:84px;object-fit:contain;width:auto;border:1px solid var(--line);border-radius:6px;padding:3px;background:#fff}\n.qr span{font-size:13px;line-height:1.3;color:var(--muted);font-weight:600}\n.qr b{display:block;color:var(--ink);font-size:13px}\n/* cards */\n.card{background:var(--card);border:1px solid var(--line);border-radius:var(--radius);padding:20px;margin-top:16px}\n.intro{border-top:6px solid var(--red)}\n.intro h2{margin:0 0 6px;font-size:19px}\n.intro p{margin:0 0 8px;color:var(--muted)}\n.intro ul{margin:8px 0 0;padding-left:20px;color:var(--muted)}\n.section-title{margin:28px 4px 0;font-size:13px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--blue)}\n.q label.qt,.q .qt{display:block;font-weight:650;font-size:16px}\n.req{color:var(--red);margin-left:2px}\n.hint{display:block;color:var(--muted);font-size:14px;margin:2px 0 12px;font-style:italic}\ninput[type=text],input[type=tel],input[type=date],input[type=time],input[type=url],input[type=email],select,textarea{\n  width:100%;font:inherit;padding:12px 14px;border:1.5px solid #cfd4da;border-radius:10px;background:#fff;color:var(--ink)}\ntextarea{min-height:110px;resize:vertical}\ninput:focus,select:focus,textarea:focus{outline:none;border-color:var(--blue);box-shadow:0 0 0 3px rgba(11,92,173,.15)}\n.opts{display:grid;gap:8px}\n.opts.two{grid-template-columns:1fr 1fr}\n.opt{display:flex;align-items:center;gap:10px;padding:11px 14px;border:1.5px solid #dde1e6;border-radius:10px;cursor:pointer;min-height:48px;transition:background .15s,border-color .15s}\n.opt:hover{border-color:#b9c1ca}\n.opt input{accent-color:var(--blue);width:18px;height:18px;margin:0;flex:none}\n.opt:has(input:checked){border-color:var(--blue);background:var(--blue-soft)}\n.opt small{display:block;color:var(--muted);font-size:13px}\n.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;font:inherit;font-weight:700;border:0;border-radius:10px;padding:14px 22px;cursor:pointer;min-height:48px}\n.btn-primary{background:var(--red);color:#fff}\n.btn-primary:hover{background:#a20b0b}\n.btn-ghost{background:transparent;color:var(--muted)}\n.actions{display:flex;justify-content:space-between;align-items:center;margin-top:20px;gap:12px;flex-wrap:wrap}\n.foot{text-align:center;color:var(--muted);font-size:13px;margin-top:28px}\n.mock-note{background:#fffbe6;border:1px dashed #d9b400;color:#6b5600;border-radius:10px;padding:10px 14px;font-size:14px;margin-top:16px}\n.pill{display:inline-block;font-size:12px;font-weight:700;padding:3px 10px;border-radius:999px}\n.pill.g{background:var(--green-soft);color:var(--green)}\n.pill.a{background:var(--amber-soft);color:var(--amber)}\n.pill.r{background:var(--red-soft);color:var(--red)}\ntable{width:100%;border-collapse:collapse;font-size:14px}\nth,td{text-align:left;padding:9px 10px;border-bottom:1px solid var(--line);vertical-align:top}\nth{font-size:12px;text-transform:uppercase;letter-spacing:.06em;color:var(--muted);background:#fafbfc}\n.tbl-wrap{overflow-x:auto;-webkit-overflow-scrolling:touch;margin:0 -4px}\n@media (max-width:560px){\n  .hero-in{flex-direction:column;align-items:flex-start;gap:12px;padding-top:22px}\n  .hero img{width:80px}\n  .hero::before{width:360px;height:150px;right:-170px;top:-70px;border-width:10px}\n  .hero::after{width:300px;height:120px;right:-140px;top:-50px;border-width:7px}\n  .hero h1{font-size:22px}\n  .opts.two{grid-template-columns:1fr}\n  .partners .lbl{width:100%}\n  .partners img{height:42px}\n  .qr img{height:76px;min-width:76px}\n  .qr{border-left:0;padding-left:0;width:100%}\n  .card{padding:16px}\n}\n\n.wrap{max-width:1100px}\n.hero-in{max-width:1100px;padding:20px 16px 22px}\n.hero img{width:64px}\n.hero h1{font-size:22px}\n.partners-in{max-width:1100px}\n.sum{display:grid;grid-template-columns:repeat(5,1fr);gap:12px;margin-top:16px}\n.stat{background:#fff;border:1px solid var(--line);border-radius:var(--radius);padding:14px 16px}\n.stat small{display:block;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);font-weight:700}\n.stat b{display:block;min-width:0;font-size:30px;line-height:1.2;font-weight:800}\n.stat.t{border-top:5px solid var(--ink)}.stat.g{border-top:5px solid var(--green)}.stat.a{border-top:5px solid #e08a00}.stat.r{border-top:5px solid var(--red)}.stat.n{border-top:5px solid var(--blue)}\n.stat.g b{color:var(--green)}.stat.a b{color:var(--amber)}.stat.r b{color:var(--red)}.stat.n b{color:var(--blue)}\n.tabs{display:flex;gap:8px;flex-wrap:wrap;margin:22px 0 10px;align-items:center}\n.tab{font:inherit;font-weight:700;font-size:14px;border:1.5px solid #cfd4da;background:#fff;border-radius:999px;padding:8px 16px;cursor:pointer;min-height:40px}\n.tab span{opacity:.65;margin-left:4px;font-weight:600}\n.tab.on{background:var(--ink);color:#fff;border-color:var(--ink)}\n.tab[data-f=Shortlist].on{background:var(--green);border-color:var(--green)}\n.tab[data-f=Maybe].on{background:#e08a00;border-color:#e08a00}\n.tab[data-f=Reject].on{background:var(--red);border-color:var(--red)}\n.showing{margin-left:auto;font-size:14px;color:var(--muted)}\n.sheet{background:#fff;border:1px solid var(--line);border-radius:var(--radius);overflow:hidden}\n.sheet .tbl-wrap{margin:0;max-height:560px;overflow:auto}\n.sheet table{min-width:980px}\n.sheet th{position:sticky;top:0;z-index:1;white-space:nowrap}\n.sheet td{vertical-align:middle}\n.sheet tr.new td:first-child{box-shadow:inset 4px 0 0 var(--blue)}\n.sc{font-weight:800}\n.wa{display:inline-flex;align-items:center;gap:6px;background:#1fa35a;color:#fff;text-decoration:none;font-weight:700;font-size:13px;padding:8px 12px;border-radius:8px;white-space:nowrap}\n.wa.m{background:#e08a00}.wa.r{background:#6b7280}\n.wa:hover{filter:brightness(.92)}\n.nt{font-size:12px;color:var(--muted)}\n.cols{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}\n.tpl h3{margin:0 0 6px;font-size:16px;display:flex;gap:8px;align-items:center}\n.tpl textarea{min-height:250px;font-size:14px;line-height:1.45;font-family:inherit}\n.fields{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-top:12px}\n.fields label{font-size:13px;font-weight:700;display:block;margin-bottom:4px}\n.fields input{padding:10px 12px}\n.colnote{background:var(--blue-soft);border-radius:10px;padding:12px 14px;font-size:14px;margin-top:14px;color:#0a3d75}\ncode{overflow-wrap:anywhere;word-break:break-word;background:#eef0f3;border-radius:5px;padding:1px 5px;font-size:13px}\nbody{overflow-x:hidden}.tbl-wrap,.sheet{max-width:100%}\n@media (max-width:900px){.sum{grid-template-columns:repeat(2,1fr)}.cols{grid-template-columns:1fr}.fields{grid-template-columns:1fr 1fr}.stat.t{grid-column:1/-1}}\n@media (max-width:560px){.hero-in{flex-direction:row;align-items:center}.stat{padding:12px}.fields{grid-template-columns:1fr}.showing{margin-left:0;width:100%}}\n.err{background:var(--red-soft);color:var(--red);border:1.5px solid #f3b9b9;border-radius:10px;padding:12px 14px;margin-top:16px;font-weight:600}\n.navs{display:flex;gap:8px;flex-wrap:wrap;margin-top:16px}\n.navl{display:inline-flex;align-items:center;gap:6px;font:inherit;font-size:14px;font-weight:700;color:var(--blue);text-decoration:none;background:var(--blue-soft);border:1.5px solid #bcd6f0;border-radius:10px;padding:8px 12px;cursor:pointer;min-height:40px}\n.nt a{color:var(--blue);font-weight:700;text-decoration:none}\n.empty{padding:28px 16px;text-align:center;color:var(--muted)}\n.savebar{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-top:12px}\n.btn-dark{background:var(--ink);color:#fff}\n#app{display:none}\n.dtshow{margin:6px 0 0;font-size:13px;font-style:normal;color:var(--muted,#555)}input[type=date],input[type=time]{cursor:pointer}</style>\n</head>\n<body>\n<header class=\"hero\"><div class=\"hero-in\">\n  <img src=\"{{ICS}}\" alt=\"ICS logo\">\n  <div><p class=\"org\">ICS [PWD] Studio 404 · HR only</p><h1>Hiring Sheet</h1>\n  <p class=\"sub\">Live list of every application. Fills itself from the application form.</p></div>\n</div><div class=\"stripe\"></div></header>\n<div class=\"partners\"><div class=\"partners-in\">\n  <span class=\"lbl\">Registered by Government of Pakistan</span>\n  <div class=\"logos\"><img src=\"{{PSEB}}\" alt=\"PSEB\"><img class=\"tdp\" src=\"{{TDP}}\" alt=\"Tech Destination Pakistan\"><img src=\"{{DP}}\" alt=\"Digital Pakistan\"></div>\n  <div class=\"qr\"><img src=\"{{QR}}\" alt=\"PSEB registration QR code\"><span><b>Scan to verify</b>PSEB registration</span></div>\n</div></div>\n\n<main class=\"wrap\">\n  <div class=\"card intro\" id=\"pinCard\">\n    <h2>Staff only</h2>\n    <p>Enter the staff PIN to open the hiring list.</p>\n    <div style=\"display:flex;gap:10px;flex-wrap:wrap;margin-top:10px\">\n      <input id=\"pin\" type=\"password\" inputmode=\"numeric\" autocomplete=\"off\" placeholder=\"6-digit PIN\" style=\"max-width:220px\">\n      <button class=\"btn btn-primary\" id=\"pinGo\" type=\"button\">Open</button>\n    </div>\n    <div id=\"pinErr\" class=\"err\" style=\"display:none\"></div>\n  </div>\n  <div id=\"app\">\n  <div class=\"navs\">\n    <button class=\"navl\" type=\"button\" id=\"refresh\">↻ Refresh</button>\n    <a class=\"navl\" id=\"evLink\" href=\"{{APP_URL}}?page=eval\" target=\"_top\">📝 Interview Evaluation</a>\n    <a class=\"navl\" id=\"sheetLink\" href=\"#\" target=\"_blank\" rel=\"noopener\">📊 Open Google Sheet</a>\n    <a class=\"navl\" href=\"{{APP_URL}}\" target=\"_blank\" rel=\"noopener\">📄 Application form</a>\n  </div>\n\n  <p class=\"section-title\">1 · Summary (top of the Sheet)</p>\n  <div class=\"sum\" id=\"sum\"></div>\n\n  <p class=\"section-title\">2 · All applications</p>\n  <div class=\"tabs\" id=\"tabs\"></div>\n  <div class=\"sheet\"><div class=\"tbl-wrap\"><table>\n    <thead><tr><th>#</th><th>Received</th><th>Name</th><th>City / area</th><th>Distance</th><th>Score</th><th>Result</th><th>Why</th><th>Send WhatsApp</th></tr></thead>\n    <tbody id=\"rows\"></tbody></table></div></div>\n  <p class=\"nt\" style=\"margin-top:8px\">Blue edge = received today. “Why” shows the reason for Maybe and Reject, such as double job. The All tab is the default, so the full list is always one tap away. Result: Shortlist 75–100, Maybe 50–74, Reject below 50.</p>\n\n  <p class=\"section-title\">3 · One-click WhatsApp</p>\n  <div class=\"card\">\n    <h2 style=\"margin:0 0 6px;font-size:19px\">How the WhatsApp column works</h2>\n    <p style=\"margin:0;color:var(--muted)\">Each row has a button. It opens WhatsApp with the candidate's number and the right message already written (Shortlist, Maybe or Reject). You read it, press Send. Nothing goes out without you pressing Send.</p>\n    <div class=\"colnote\">Change the interview details and messages below, then press <b>Save changes</b>. They are saved to the Templates tab of your Google Sheet, so the WhatsApp buttons in the Sheet use them too.</div>\n    <div class=\"fields\">\n      <div><label for=\"f-date\">Interview date</label><input id=\"f-date\" type=\"date\" onclick=\"pick(this)\"><div class=\"hint dtshow\" id=\"f-date-show\"></div></div>\n      <div><label for=\"f-time\">Time</label><input id=\"f-time\" type=\"time\" step=\"300\" onclick=\"pick(this)\"><div class=\"hint dtshow\" id=\"f-time-show\"></div></div>\n      <div><label>Office location</label><input id=\"f-addr\" type=\"text\"></div>\n      <div><label>Contact person</label><input id=\"f-who\" type=\"text\"></div>\n    </div>\n  </div>\n  <div class=\"cols\" style=\"margin-top:14px\" id=\"tpls\"></div>\n  <p class=\"nt\" style=\"margin-top:8px\">Edit any message above. The WhatsApp buttons in the table above use your edited text straight away. <code>{name}</code> <code>{date}</code> <code>{time}</code> <code>{address}</code> <code>{contact}</code> are filled per candidate.</p>\n  <div class=\"savebar\"><button class=\"btn btn-dark\" type=\"button\" id=\"saveT\">Save changes</button><span class=\"nt\" id=\"saveMsg\"></span></div>\n  </div>\n</main>\n\n<script>\nconst $=id=>document.getElementById(id);\nconst APP='{{APP_URL}}';\nlet D=[],TPL={},flt='All',PIN='';\nconst esc=t=>String(t==null?'':t).replace(/[&<>\"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;'}[c]));\nfunction count(f){return f==='All'?D.length:D.filter(d=>d.res===f).length}\nfunction fill(t,d){return t.replaceAll('{name}',d.name.split(' ')[0]).replaceAll('{date}',fmtDate()).replaceAll('{time}',fmtTime()).replaceAll('{address}',$('f-addr').value).replaceAll('{contact}',$('f-who').value)}\nfunction link(d){const ta=document.querySelector(`[data-t=\"${d.res}\"]`);if(!ta||!d.waNum)return '';return 'https://api.whatsapp.com/send?phone='+d.waNum+'&text='+encodeURIComponent(fill(ta.value,d))}\nfunction drawSum(){\n  $('sum').innerHTML=[['t','Total forms received',D.length],['g','Shortlist',count('Shortlist')],['a','Maybe',count('Maybe')],['r','Reject',count('Reject')],['n','New today',D.filter(d=>d.today).length]]\n   .map(s=>`<div class=\"stat ${s[0]}\"><small>${s[1]}</small><b>${s[2]}</b></div>`).join('');\n  $('tabs').innerHTML=['All','Shortlist','Maybe','Reject'].map(f=>`<button class=\"tab ${f===flt?'on':''}\" data-f=\"${f}\">${f}<span>${count(f)}</span></button>`).join('')+`<span class=\"showing\">Showing ${count(flt)} of ${D.length} total</span>`;\n  document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>{flt=b.dataset.f;drawSum();drawRows()});\n}\nfunction drawRows(){\n  const pill={Shortlist:'g',Maybe:'a',Reject:'r'},cls={Shortlist:'',Maybe:'m',Reject:'r'},lbl={Shortlist:'Send invite',Maybe:'Send “we’ll review”',Reject:'Send thanks'};\n  const list=D.filter(d=>flt==='All'||d.res===flt);\n  if(!list.length){$('rows').innerHTML=`<tr><td colspan=\"9\" class=\"empty\">${D.length?'No one in this group yet.':'No applications yet. They will appear here as soon as someone submits the form.'}</td></tr>`;return}\n  $('rows').innerHTML=list.map(d=>{\n    const ev=APP+'?page=eval&name='+encodeURIComponent(d.name)+'&wa='+encodeURIComponent(d.phone);\n    const extra=[d.cv?`<a href=\"${esc(d.cv)}\" target=\"_blank\" rel=\"noopener\">📁 CV</a>`:'',`<a href=\"${esc(ev)}\" target=\"_top\">📝 Evaluate</a>`].filter(Boolean).join(' · ');\n    const wl=link(d);\n    return `<tr class=\"${d.today?'new':''}\"><td>${d.id}</td><td>${esc(d.date)}</td><td><b>${esc(d.name)}</b><br><span class=\"nt\">${esc(d.phone)}</span><br><span class=\"nt\">${extra}</span></td><td>${esc(d.area)}</td><td>${esc(d.dist)}</td><td class=\"sc\">${esc(d.score)}</td><td><span class=\"pill ${pill[d.res]||''}\">${esc(d.res)}</span></td><td class=\"nt\">${esc(d.why)||'-'}</td><td>${wl?`<a class=\"wa ${cls[d.res]||''}\" target=\"_blank\" rel=\"noopener\" href=\"${esc(wl)}\">💬 ${lbl[d.res]||'Send'}</a>`:'-'}</td></tr>`}).join('');\n}\nconst H={Shortlist:['g','Shortlist: invite to interview'],Maybe:['a','Maybe: keep warm'],Reject:['r','Reject: polite thanks']};\nconst MON=['January','February','March','April','May','June','July','August','September','October','November','December'],DAYN=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];\nfunction fmtDate(){const v=$('f-date').value;if(!v)return '';const p=v.split('-').map(Number),dt=new Date(Date.UTC(p[0],p[1]-1,p[2]));return DAYN[dt.getUTCDay()]+', '+p[2]+' '+MON[p[1]-1]+' '+p[0]}\nfunction fmtTime(){const v=$('f-time').value;if(!v)return '';let p=v.split(':').map(Number),h=p[0]%12||12;return h+':'+String(p[1]).padStart(2,'0')+' '+(p[0]<12?'AM':'PM')}\nfunction mi(s){return MON.findIndex(x=>x.slice(0,3).toLowerCase()===String(s).slice(0,3).toLowerCase())}\nfunction isoDate(s){s=String(s||'');let m=s.match(/(\\d{4})-(\\d{2})-(\\d{2})/);if(m)return m[0];const z=(y,mo,d)=>y+'-'+String(mo+1).padStart(2,'0')+'-'+String(d).padStart(2,'0');m=s.match(/(\\d{1,2})(?:st|nd|rd|th)?\\s+([A-Za-z]{3,})\\.?,?\\s+(\\d{4})/);if(m&&mi(m[2])>=0)return z(m[3],mi(m[2]),m[1]);m=s.match(/([A-Za-z]{3,})\\.?\\s+(\\d{1,2}),?\\s+(\\d{4})/);if(m&&mi(m[1])>=0)return z(m[3],mi(m[1]),m[2]);m=s.match(/(\\d{1,2})[\\/.-](\\d{1,2})[\\/.-](\\d{4})/);if(m)return z(m[3],m[2]-1,m[1]);return ''}\nfunction hhmm(s){const m=String(s||'').match(/(\\d{1,2}):(\\d{2})(?::\\d{2})?\\s*([AaPp])?/);if(!m)return '';let h=+m[1];if(m[3]){const pm=/p/i.test(m[3]);h=h%12+(pm?12:0)}return String(h).padStart(2,'0')+':'+m[2]}\nfunction showDT(){$('f-date-show').textContent=fmtDate()?'In message: '+fmtDate():'Pick a date';$('f-time-show').textContent=fmtTime()?'In message: '+fmtTime()+' (Pakistan time)':'Pick a time'}\ndocument.addEventListener('change',e=>{if(e.target.id==='f-date'||e.target.id==='f-time'){showDT();drawRows();$('saveMsg').textContent='Not saved yet'}});\nfunction pick(el){try{el.showPicker()}catch(x){}}\nfunction drawTpl(){\n  $('tpls').innerHTML=Object.keys(H).map(k=>`<div class=\"card tpl\" style=\"margin-top:0\"><h3><span class=\"pill ${H[k][0]}\">${k}</span></h3><div class=\"hint\" style=\"margin:0 0 8px;font-style:normal;font-weight:600\">${H[k][1]}</div><textarea data-t=\"${k}\">${esc(TPL[k])}</textarea></div>`).join('');\n  $('f-date').value=isoDate(TPL.date);$('f-time').value=hhmm(TPL.time);showDT();$('f-addr').value=TPL.addr||'';$('f-who').value=TPL.who||'';\n}\ndocument.addEventListener('input',e=>{if(e.target.matches('[data-t],.fields input')){drawRows();$('saveMsg').textContent='Not saved yet'}});\nfunction fail(e){const m=(e&&e.message)||String(e);if(m.indexOf('PIN')>-1){try{localStorage.removeItem('icsPin')}catch(x){};$('app').style.display='none';$('pinCard').style.display='block';$('pinErr').textContent='Wrong PIN. Please try again.';$('pinErr').style.display='block'}else{alertBox('Could not load: '+m)}}\nfunction alertBox(m){$('pinErr').textContent=m;$('pinErr').style.display='block';$('pinCard').style.display='block'}\nfunction load(){\n  google.script.run.withSuccessHandler(r=>{\n    try{localStorage.setItem('icsPin',PIN)}catch(x){}\n    D=r.rows;TPL=r.tpl;$('sheetLink').href=r.sheetUrl;\n    $('pinCard').style.display='none';$('app').style.display='block';\n    drawTpl();drawSum();drawRows();\n  }).withFailureHandler(fail).getDashboard(PIN);\n}\nfunction open_(){PIN=$('pin').value.trim();if(!PIN)return;$('pinErr').style.display='none';$('pinGo').textContent='Opening…';load();setTimeout(()=>$('pinGo').textContent='Open',1500)}\n$('pinGo').onclick=open_;$('pin').addEventListener('keydown',e=>{if(e.key==='Enter')open_()});\n$('refresh').onclick=()=>{$('refresh').textContent='↻ Loading…';google.script.run.withSuccessHandler(r=>{D=r.rows;drawSum();drawRows();$('refresh').textContent='↻ Refresh'}).withFailureHandler(fail).getDashboard(PIN)};\n$('saveT').onclick=()=>{\n  const t={date:fmtDate(),time:fmtTime(),addr:$('f-addr').value,who:$('f-who').value};\n  document.querySelectorAll('[data-t]').forEach(x=>t[x.dataset.t]=x.value);\n  $('saveMsg').textContent='Saving…';\n  google.script.run.withSuccessHandler(()=>{TPL=t;$('saveMsg').textContent='Saved ✓'}).withFailureHandler(e=>$('saveMsg').textContent='Not saved: '+((e&&e.message)||e)).saveTemplates(PIN,t);\n};\ntry{const p=localStorage.getItem('icsPin');if(p){$('pin').value=p;PIN=p;load()}}catch(x){}\n</script>\n</body></html>\n", "eval": "<!doctype html>\n<html lang=\"en\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">\n<title>ICS Interview Evaluation</title>\n<link rel=\"preconnect\" href=\"https://fonts.googleapis.com\">\n<link href=\"https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap\" rel=\"stylesheet\">\n<style>\n:root{\n  --ink:#14161a; --muted:#5d6470; --line:#e3e6ea; --bg:#f3f4f6; --card:#fff;\n  --red:#c00d0d; --blue:#0b5cad; --blue-soft:#e8f1fb; --red-soft:#fdecec;\n  --green:#137a3f; --green-soft:#e6f4ec; --amber:#a35d00; --amber-soft:#fff3e0;\n  --radius:14px;\n}\n*{box-sizing:border-box}\nhtml{-webkit-text-size-adjust:100%}\nbody{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 \"Inter\",system-ui,-apple-system,\"Segoe UI\",Roboto,Arial,sans-serif}\n.wrap{max-width:760px;margin:0 auto;padding:0 16px 48px}\n/* header */\n.hero{background:#000;color:#fff;position:relative;overflow:hidden}\n.hero::before,.hero::after{content:\"\";position:absolute;border-radius:50%;pointer-events:none}\n.hero::before{width:520px;height:220px;right:-140px;top:-110px;border:14px solid var(--red);transform:rotate(-14deg);opacity:.85}\n.hero::after{width:440px;height:180px;right:-90px;top:-80px;border:10px solid var(--blue);transform:rotate(-14deg);opacity:.9}\n.hero-in{max-width:760px;margin:0 auto;padding:28px 16px 30px;position:relative;z-index:1;display:flex;gap:18px;align-items:center}\n.hero img{width:96px;height:auto;border-radius:10px;flex:none}\n.hero .org{font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:#c9ced6;margin:0 0 4px}\n.hero h1{margin:0;font-size:26px;line-height:1.2;font-weight:800}\n.hero .sub{margin:6px 0 0;color:#d8dce2;font-size:15px}\n.stripe{height:6px;background:linear-gradient(90deg,var(--red) 0 50%,var(--blue) 50% 100%)}\n/* partner strip */\n.partners{background:#fff;border-bottom:1px solid var(--line)}\n.partners-in{max-width:760px;margin:0 auto;padding:12px 16px;display:flex;align-items:center;gap:14px;flex-wrap:wrap}\n.partners .lbl{font-size:13px;color:var(--ink);font-weight:700;letter-spacing:.03em;text-transform:uppercase;margin-right:auto;line-height:1.3;max-width:170px}\n.partners .logos{display:flex;gap:14px;align-items:center}\n.partners img{height:50px;width:auto;display:block}\n.partners .logos{gap:20px}\n.partners img.tdp{height:36px}\n@media (max-width:560px){.partners img.tdp{height:30px}.partners .lbl{max-width:none}}\n.qr{display:flex;align-items:center;gap:10px;padding-left:14px;border-left:1px solid var(--line)}\n.qr img{height:84px;min-width:84px;object-fit:contain;width:auto;border:1px solid var(--line);border-radius:6px;padding:3px;background:#fff}\n.qr span{font-size:13px;line-height:1.3;color:var(--muted);font-weight:600}\n.qr b{display:block;color:var(--ink);font-size:13px}\n/* cards */\n.card{background:var(--card);border:1px solid var(--line);border-radius:var(--radius);padding:20px;margin-top:16px}\n.intro{border-top:6px solid var(--red)}\n.intro h2{margin:0 0 6px;font-size:19px}\n.intro p{margin:0 0 8px;color:var(--muted)}\n.intro ul{margin:8px 0 0;padding-left:20px;color:var(--muted)}\n.section-title{margin:28px 4px 0;font-size:13px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--blue)}\n.q label.qt,.q .qt{display:block;font-weight:650;font-size:16px}\n.req{color:var(--red);margin-left:2px}\n.hint{display:block;color:var(--muted);font-size:14px;margin:2px 0 12px;font-style:italic}\ninput[type=text],input[type=tel],input[type=date],input[type=url],input[type=email],select,textarea{\n  width:100%;font:inherit;padding:12px 14px;border:1.5px solid #cfd4da;border-radius:10px;background:#fff;color:var(--ink)}\ntextarea{min-height:110px;resize:vertical}\ninput:focus,select:focus,textarea:focus{outline:none;border-color:var(--blue);box-shadow:0 0 0 3px rgba(11,92,173,.15)}\n.opts{display:grid;gap:8px}\n.opts.two{grid-template-columns:1fr 1fr}\n.opt{display:flex;align-items:center;gap:10px;padding:11px 14px;border:1.5px solid #dde1e6;border-radius:10px;cursor:pointer;min-height:48px;transition:background .15s,border-color .15s}\n.opt:hover{border-color:#b9c1ca}\n.opt input{accent-color:var(--blue);width:18px;height:18px;margin:0;flex:none}\n.opt:has(input:checked){border-color:var(--blue);background:var(--blue-soft)}\n.opt small{display:block;color:var(--muted);font-size:13px}\n.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;font:inherit;font-weight:700;border:0;border-radius:10px;padding:14px 22px;cursor:pointer;min-height:48px}\n.btn-primary{background:var(--red);color:#fff}\n.btn-primary:hover{background:#a20b0b}\n.btn-ghost{background:transparent;color:var(--muted)}\n.actions{display:flex;justify-content:space-between;align-items:center;margin-top:20px;gap:12px;flex-wrap:wrap}\n.foot{text-align:center;color:var(--muted);font-size:13px;margin-top:28px}\n.mock-note{background:#fffbe6;border:1px dashed #d9b400;color:#6b5600;border-radius:10px;padding:10px 14px;font-size:14px;margin-top:16px}\n.pill{display:inline-block;font-size:12px;font-weight:700;padding:3px 10px;border-radius:999px}\n.pill.g{background:var(--green-soft);color:var(--green)}\n.pill.a{background:var(--amber-soft);color:var(--amber)}\n.pill.r{background:var(--red-soft);color:var(--red)}\ntable{width:100%;border-collapse:collapse;font-size:14px}\nth,td{text-align:left;padding:9px 10px;border-bottom:1px solid var(--line);vertical-align:top}\nth{font-size:12px;text-transform:uppercase;letter-spacing:.06em;color:var(--muted);background:#fafbfc}\n.tbl-wrap{overflow-x:auto;-webkit-overflow-scrolling:touch;margin:0 -4px}\n@media (max-width:560px){\n  .hero-in{flex-direction:column;align-items:flex-start;gap:12px;padding-top:22px}\n  .hero img{width:80px}\n  .hero::before{width:360px;height:150px;right:-170px;top:-70px;border-width:10px}\n  .hero::after{width:300px;height:120px;right:-140px;top:-50px;border-width:7px}\n  .hero h1{font-size:22px}\n  .opts.two{grid-template-columns:1fr}\n  .partners .lbl{width:100%}\n  .partners img{height:42px}\n  .qr img{height:76px;min-width:76px}\n  .qr{border-left:0;padding-left:0;width:100%}\n  .card{padding:16px}\n}\n\n.intro{border-top-color:var(--blue)}\n.badge{display:inline-block;background:var(--red);color:#fff;font-size:11px;font-weight:800;letter-spacing:.12em;padding:4px 10px;border-radius:6px;margin-bottom:8px}\n.grid2{display:grid;grid-template-columns:1fr 1fr;gap:14px}\n.grid2 .qt{font-size:14px;margin-bottom:6px}\n.rate-row{padding:14px 0;border-bottom:1px solid var(--line)}\n.rate-row:last-child{border-bottom:0;padding-bottom:0}\n.rate-row:first-of-type{padding-top:4px}\n.rate-head{display:flex;justify-content:space-between;gap:10px;align-items:baseline}\n.rate-head b{font-size:16px}\n.rate-head span{font-size:13px;color:var(--muted);font-style:italic}\n.look{font-size:13px;color:var(--muted);margin:2px 0 10px}\n.stars{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}\n.stars label{position:relative}\n.stars input{position:absolute;opacity:0;inset:0;cursor:pointer;margin:0}\n.stars span{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:52px;border:1.5px solid #dde1e6;border-radius:10px;font-weight:800;font-size:17px;line-height:1.1;transition:all .15s}\n.stars span small{font-weight:500;font-size:11px;color:var(--muted)}\n.stars input:checked + span{background:var(--blue);border-color:var(--blue);color:#fff}\n.stars input:checked + span small{color:#dbe8f7}\n.stars input:focus-visible + span{box-shadow:0 0 0 3px rgba(11,92,173,.3)}\n.total{display:flex;align-items:center;gap:18px;flex-wrap:wrap}\n.ring{--p:0;width:96px;height:96px;border-radius:50%;background:conic-gradient(var(--c,var(--blue)) calc(var(--p)*1%),#e9ecef 0);display:grid;place-items:center;flex:none}\n.ring div{width:74px;height:74px;border-radius:50%;background:#fff;display:grid;place-items:center;text-align:center;font-weight:800;font-size:22px;line-height:1}\n.ring small{display:block;font-size:11px;color:var(--muted);font-weight:600}\n.total p{margin:0;color:var(--muted);font-size:14px}\n.decide{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}\n.decide label{position:relative}\n.decide input{position:absolute;opacity:0;inset:0;margin:0;cursor:pointer}\n.decide span{display:block;text-align:center;padding:14px 8px;border:2px solid #dde1e6;border-radius:12px;font-weight:800;font-size:16px}\n.decide span small{display:block;font-weight:500;font-size:12px;color:var(--muted);margin-top:2px}\n.decide .s input:checked+span{background:var(--green-soft);border-color:var(--green);color:var(--green)}\n.decide .h input:checked+span{background:var(--amber-soft);border-color:var(--amber);color:var(--amber)}\n.decide .r input:checked+span{background:var(--red-soft);border-color:var(--red);color:var(--red)}\n.decide input:focus-visible+span{box-shadow:0 0 0 3px rgba(11,92,173,.3)}\n.suggest{margin-top:12px;font-size:14px;color:var(--muted)}\n#selectBox{display:none}\n@media (max-width:560px){.grid2{grid-template-columns:1fr}.decide span{font-size:15px;padding:12px 4px}}\n.err{background:var(--red-soft);color:var(--red);border:1.5px solid #f3b9b9;border-radius:10px;padding:12px 14px;margin-top:16px;font-weight:600}\n.btn[disabled]{opacity:.6;cursor:wait}\n.navl{display:inline-flex;align-items:center;gap:6px;font-size:14px;font-weight:700;color:var(--blue);text-decoration:none;background:var(--blue-soft);border:1.5px solid #bcd6f0;border-radius:10px;padding:8px 12px}\n.pinrow{display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap;margin-top:10px}\n.pinrow input{max-width:200px}\n</style>\n</head>\n<body>\n\n<header class=\"hero\">\n  <div class=\"hero-in\">\n    <img src=\"{{ICS}}\" alt=\"ICS logo\">\n    <div>\n      <p class=\"org\">ICS [PWD] Studio 404 · Internal</p>\n      <h1>Interview Evaluation</h1>\n      <p class=\"sub\">Fill in right after the interview</p>\n    </div>\n  </div>\n  <div class=\"stripe\"></div>\n</header>\n\n<div class=\"partners\">\n  <div class=\"partners-in\">\n    <span class=\"lbl\">Registered by Government of Pakistan</span>\n    <div class=\"logos\">\n      <img src=\"{{PSEB}}\" alt=\"Pakistan Software Export Board\">\n      <img class=\"tdp\" src=\"{{TDP}}\" alt=\"Tech Destination Pakistan\">\n      <img src=\"{{DP}}\" alt=\"Digital Pakistan, Ministry of IT &amp; Telecom\">\n    </div>\n    <div class=\"qr\"><img src=\"{{QR}}\" alt=\"PSEB registration QR code\"><span><b>Scan to verify</b>PSEB registration</span></div>\n  </div>\n</div>\n\n<main class=\"wrap\">\n\n  <div class=\"card intro\">\n    <span class=\"badge\">STAFF ONLY</span>\n    <h2>One form per candidate</h2>\n    <p>Rate each point from 1 (poor) to 5 (excellent). The score adds up automatically. Answers go to the same Google Sheet as the application, matched by WhatsApp number.</p>\n    <a class=\"navl\" href=\"{{APP_URL}}?page=staff\" target=\"_top\">← Back to Hiring Sheet</a>\n  </div>\n\n  <div class=\"card\" id=\"pinCard\">\n    <label class=\"qt\" for=\"pin\" style=\"font-weight:700\">Staff PIN<span class=\"req\">*</span></label>\n    <span class=\"hint\">Needed to save. It is remembered on this phone or computer.</span>\n    <input id=\"pin\" type=\"password\" inputmode=\"numeric\" autocomplete=\"off\" placeholder=\"6-digit PIN\" style=\"max-width:220px\">\n  </div>\n\n  <form id=\"ev\" onsubmit=\"event.preventDefault();send()\">\n\n  <p class=\"section-title\">1 · Candidate</p>\n  <div class=\"card\">\n    <div class=\"grid2\">\n      <div><label class=\"qt\" for=\"cn\">Candidate name<span class=\"req\">*</span></label><input id=\"cn\" type=\"text\" required></div>\n      <div><label class=\"qt\" for=\"cw\">WhatsApp number<span class=\"req\">*</span></label><input id=\"cw\" type=\"tel\" placeholder=\"03XX XXXXXXX\" required></div>\n      <div><label class=\"qt\" for=\"cr\">Position<span class=\"req\">*</span></label>\n        <select id=\"cr\" required><option value=\"\">Choose one</option><option>Graphic Designer</option><option>Video Editor</option><option>Social Media Executive</option><option>Web Developer</option><option>Office / Admin Assistant</option><option>Other</option></select></div>\n      <div><label class=\"qt\" for=\"cd\">Interview date<span class=\"req\">*</span></label><input id=\"cd\" type=\"date\" required></div>\n      <div><label class=\"qt\" for=\"ci\">Interviewed by<span class=\"req\">*</span></label><input id=\"ci\" type=\"text\" required></div>\n      <div><label class=\"qt\" for=\"ct\">Arrival<span class=\"req\">*</span></label>\n        <select id=\"ct\" required><option value=\"\">Choose one</option><option>On time or early</option><option>Late, under 15 min</option><option>Late, over 15 min</option><option>Late, did not inform</option></select></div>\n    </div>\n  </div>\n\n  <p class=\"section-title\">2 · Ratings (1 to 5)</p>\n  <div class=\"card\" id=\"ratings\"></div>\n\n  <div class=\"card\">\n    <div class=\"total\">\n      <div class=\"ring\" id=\"ring\"><div><span id=\"tn\">0</span><small>/ 25</small></div></div>\n      <div>\n        <b style=\"font-size:17px\">Total score: <span id=\"tp\">0</span>%</b>\n        <p id=\"tmsg\">Rate all 5 points to see a suggestion.</p>\n        <p style=\"margin-top:6px;font-size:13px\">Guide: 20+ Select · 15–19 Hold · under 15 Reject. Any single 1 = think twice.</p>\n      </div>\n    </div>\n  </div>\n\n  <p class=\"section-title\">3 · Decision</p>\n  <div class=\"card\">\n    <span class=\"qt\">Final decision<span class=\"req\">*</span></span>\n    <span class=\"hint\">The final decision is the interviewer's. The score is only a guide.</span>\n    <div class=\"decide\">\n      <label class=\"s\"><input type=\"radio\" name=\"dec\" value=\"s\" required><span>Select<small>Offer the job</small></span></label>\n      <label class=\"h\"><input type=\"radio\" name=\"dec\" value=\"h\"><span>Hold<small>Decide later</small></span></label>\n      <label class=\"r\"><input type=\"radio\" name=\"dec\" value=\"r\"><span>Reject<small>Not suitable</small></span></label>\n    </div>\n\n    <div id=\"selectBox\" style=\"margin-top:16px\">\n      <div class=\"grid2\">\n        <div><label class=\"qt\" for=\"os\">Salary offered (PKR)</label><input id=\"os\" type=\"text\" inputmode=\"numeric\" placeholder=\"e.g. 35,000\"></div>\n        <div><label class=\"qt\" for=\"oj\">Joining date</label><input id=\"oj\" type=\"date\"></div>\n      </div>\n    </div>\n  </div>\n\n  <div class=\"card q\">\n    <label class=\"qt\" for=\"nt\">Notes</label>\n    <span class=\"hint\">Strengths, concerns, anything they said about leaving soon, salary talk, etc.</span>\n    <textarea id=\"nt\" placeholder=\"e.g. Good Photoshop test. Lives 6 km away, has bike. Wants 40k. Said may go abroad next year.\"></textarea>\n  </div>\n\n  <div id=\"err\" class=\"err\" style=\"display:none\"></div>\n  <div class=\"actions\">\n    <button type=\"reset\" class=\"btn btn-ghost\" onclick=\"setTimeout(calc,0)\">Clear</button>\n    <button type=\"submit\" class=\"btn btn-primary\" id=\"go\">Save evaluation</button>\n  </div>\n  </form>\n\n  <p class=\"foot\">ICS [PWD] Studio 404 · Internal use only. Do not share with candidates.</p>\n</main>\n\n<script>\nconst crit=[\n  ['comm','Communication','Speaks clearly, understands questions, polite on WhatsApp and in person.'],\n  ['skill','Skills / practical test','Quality of portfolio or small test task done in the office.'],\n  ['att','Attitude','Willing to learn, takes feedback well, respectful.'],\n  ['punc','Punctuality','Came on time, replied on time, informed if late.'],\n  ['comt','Commitment','Clear plan to stay 1 year+, no studies abroad or exams clash soon.']\n];\nconst lab=['Poor','Weak','OK','Good','Great'];\ndocument.getElementById('ratings').innerHTML=crit.map(c=>\n `<div class=\"rate-row\"><div class=\"rate-head\"><b>${c[1]}<span class=\"req\">*</span></b></div>\n  <p class=\"look\">${c[2]}</p><div class=\"stars\">${[1,2,3,4,5].map(n=>\n  `<label><input type=\"radio\" name=\"${c[0]}\" value=\"${n}\" required aria-label=\"${c[1]} ${n}\"><span>${n}<small>${lab[n-1]}</small></span></label>`).join('')}</div></div>`).join('');\nfunction calc(){\n  let t=0,n=0,low=false;\n  crit.forEach(c=>{const e=document.querySelector(`input[name=${c[0]}]:checked`);if(e){t+=+e.value;n++;if(e.value==='1')low=true}});\n  const p=Math.round(t/25*100),ring=document.getElementById('ring');\n  document.getElementById('tn').textContent=t;document.getElementById('tp').textContent=p;\n  ring.style.setProperty('--p',p);\n  let msg='Rate all 5 points to see a suggestion.',c='var(--blue)';\n  if(n===5){\n    if(t>=20&&!low){msg='Suggested: Select';c='var(--green)'}\n    else if(t>=15){msg='Suggested: Hold'+(low?' (one area rated 1)':'');c='var(--amber)'}\n    else{msg='Suggested: Reject';c='var(--red)'}\n  }\n  ring.style.setProperty('--c',c);document.getElementById('tmsg').textContent=msg;\n  document.getElementById('selectBox').style.display=document.querySelector('input[name=dec][value=s]:checked')?'block':'none';\n}\ndocument.getElementById('ev').addEventListener('change',calc);\nconst $=id=>document.getElementById(id);\ntry{const p=localStorage.getItem('icsPin');if(p){$('pin').value=p}}catch(x){}\nif(window.google&&google.script&&google.script.url){google.script.url.getLocation(function(l){const p=l.parameter||{};if(p.name)$('cn').value=p.name;if(p.wa)$('cw').value=p.wa})}\n$('cd').valueAsDate=new Date();\nfunction showErr(m){const e=$('err');e.textContent=m;e.style.display=m?'block':'none';if(m)e.scrollIntoView({behavior:'smooth',block:'center'})}\nfunction busy(on){const b=$('go');b.disabled=on;b.textContent=on?'Saving…':'Save evaluation'}\nfunction v(n){const e=document.querySelector('input[name='+n+']:checked');return e?e.value:''}\nfunction send(){\n  showErr('');\n  const pin=$('pin').value.trim();\n  if(!pin){$('pin').focus();return showErr('Please enter the staff PIN at the top.')}\n  const dec={s:'Select',h:'Hold',r:'Reject'}[v('dec')];\n  const d={name:$('cn').value.trim(),wa:$('cw').value.trim(),position:$('cr').value,date:$('cd').value,by:$('ci').value.trim(),arrival:$('ct').value,\n    comm:v('comm'),skill:v('skill'),att:v('att'),punc:v('punc'),comt:v('comt'),total:$('tn').textContent,suggest:$('tmsg').textContent,decision:dec,salary:$('os').value.trim(),joining:$('oj').value,notes:$('nt').value.trim()};\n  busy(true);\n  google.script.run.withSuccessHandler(function(){try{localStorage.setItem('icsPin',pin)}catch(x){};done()}).withFailureHandler(function(e){busy(false);showErr((e&&e.message||String(e)).indexOf('PIN')>-1?'Wrong staff PIN. Please check it and try again.':'Not saved. Please check your internet and try again. ('+(e&&e.message||e)+')')}).saveEvaluation(pin,d);\n}\nfunction done(){const f=document.getElementById('ev');f.outerHTML='<div class=\"card intro\" style=\"border-top-color:var(--green)\"><h2>Evaluation saved</h2><p>It is now in the Interviews tab of the Hiring Sheet.</p><p><a class=\"navl\" href=\"{{APP_URL}}?page=staff\" target=\"_top\">← Back to Hiring Sheet</a> <a class=\"navl\" href=\"{{APP_URL}}?page=eval\" target=\"_top\">+ New evaluation</a></p></div>';document.getElementById('pinCard').style.display='none';window.scrollTo(0,0)}\n</script>\n</body>\n</html>\n"};

var IMG = {"ICS": "data:image/jpeg;base64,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", "PSEB": "data:image/jpeg;base64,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", "TDP": "data:image/jpeg;base64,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", "DP": "data:image/jpeg;base64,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", "QR": "data:image/png;base64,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"};
