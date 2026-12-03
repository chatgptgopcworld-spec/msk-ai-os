/* AI Tutor Pakistan prototype: local data store (browser localStorage) + auth.
   Every portal reads and writes the same store, so actions in one panel show up in the others. */
const DB_KEY = 'atp_db_v2', SES_KEY = 'atp_session';
const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const TODAY = iso(new Date());
const MONTH = TODAY.slice(0, 7);
const uid = p => p + '_' + Math.random().toString(36).slice(2, 9);
function addDays(s, n) { const d = new Date(s + 'T00:00:00'); d.setDate(d.getDate() + n); return iso(d); }
function monthName(m) { const [y, mo] = m.split('-'); return new Date(+y, +mo - 1, 1).toLocaleString('en', { month: 'short', year: 'numeric' }); }
function schoolDays(n) { const out = []; let d = TODAY; while (out.length < n) { d = addDays(d, -1); const w = new Date(d + 'T00:00:00').getDay(); if (w !== 0) out.push(d); } return out.reverse(); }
function prevMonths(n) { const out = []; const d = new Date(); for (let i = n - 1; i >= 0; i--) { const x = new Date(d.getFullYear(), d.getMonth() - i, 1); out.push(`${x.getFullYear()}-${pad(x.getMonth() + 1)}`); } return out; }

const SEED_INFO = {
  boards: ['FBISE Islamabad', 'BISE Lahore', 'BISE Rawalpindi', 'BISE Multan', 'BISE Faisalabad', 'BISE Gujranwala', 'BISE Sargodha', 'BISE Bahawalpur', 'BISE Sahiwal', 'BISE DG Khan', 'BISE Peshawar', 'BISE Mardan', 'BISE Abbottabad', 'BISE Swat', 'BISE Karachi (Secondary)', 'BIE Karachi (Intermediate)', 'BISE Hyderabad', 'BISE Sukkur', 'BISE Larkana', 'BISE Quetta', 'BISE Mirpur (AJK)', 'Aga Khan University EB', 'Cambridge (O/A Level)'],
  classNames: ['Play Group', 'Nursery', 'Prep', 'Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5', 'Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10', 'Class 11 (1st Year)', 'Class 12 (2nd Year)'],
  subjects: { junior: ['English', 'Mathematics', 'Urdu', 'General Science', 'Islamiat'], senior: ['English', 'Mathematics', 'Urdu', 'Physics', 'Chemistry', 'Biology', 'Computer Science', 'Islamiat'] },
};

function seed() {
  let r = 7; const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280; const pick = a => a[Math.floor(rnd() * a.length)];
  const first = ['Ayesha', 'Bilal', 'Hira', 'Usman', 'Zainab', 'Hamza', 'Maryam', 'Saad', 'Fatima', 'Ali', 'Sana', 'Ahmed', 'Noor', 'Hassan', 'Iqra', 'Talha', 'Laiba', 'Fahad', 'Amna', 'Danish', 'Mahnoor', 'Rayan', 'Eman', 'Shayan', 'Areeba', 'Zaid', 'Hafsa', 'Moiz', 'Kinza', 'Umer'];
  const last = ['Raza', 'Ahmed', 'Khan', 'Tariq', 'Ali', 'Iqbal', 'Noor', 'Mehmood', 'Shah', 'Aslam', 'Javed', 'Yousaf', 'Butt', 'Malik', 'Qureshi'];
  const classes = SEED_INFO.classNames.map((n, i) => ({ id: 'c' + i, name: n, section: 'A', fee: 1500 + i * 150, teacherId: 't' + (i % 4), senior: i >= 11 }));
  const teachers = [['Sana Javed', 'Mathematics'], ['Imran Shah', 'Physics'], ['Rabia Aslam', 'English'], ['Kamran Yousaf', 'Chemistry']].map(([n, s], i) => ({ id: 't' + i, name: n, subject: s, phone: `030${i}-${1112223 + i * 1111111}`, email: i == 1 ? 'teacher@demo.pk' : `${n.split(' ')[0].toLowerCase()}@school.pk`, salary: 40000 + i * 2000, status: 'Active', joined: '2024-04-01' }));
  const students = []; let roll = 1;
  classes.forEach((c, ci) => { const n = ci < 3 ? 2 : 3; for (let k = 0; k < n; k++) { const f = first[(ci * 3 + k) % first.length], l = pick(last); students.push({ id: 's' + students.length, name: `${f} ${l}`, classId: c.id, roll: roll++, father: `${pick(['Muhammad', 'Abdul', 'Ghulam', 'Khalid', 'Tariq'])} ${l}`, phone: `03${10 + Math.floor(rnd() * 40)}-${1000000 + Math.floor(rnd() * 8999999)}`, gender: k % 2 ? 'Male' : 'Female', dob: `${2022 - ci}-0${1 + k}-15`, status: 'Active', admitted: '2025-04-01', parentId: null, ai: false }); } });
  // fixed demo people
  const ayesha = students.find(s => s.classId === 'c5'); Object.assign(ayesha, { name: 'Ayesha Raza', father: 'Raza Ahmed', parentId: 'u_parent', email: 'student@demo.pk' });
  const bilal = students.find(s => s.classId === 'c7'); Object.assign(bilal, { name: 'Bilal Raza', father: 'Raza Ahmed', parentId: 'u_parent' });
  const maryam = students.find(s => s.classId === 'c13'); Object.assign(maryam, { name: 'Maryam Noor', father: 'Noor Ahmed', email: 'board@demo.pk', ai: true });
  const users = [
    { id: 'u_admin', name: 'Ahmed Ali', email: 'admin@demo.pk', pw: 'Admin@123', role: 'admin', status: 'Active' },
    { id: 'u_acc', name: 'Nadeem Akhtar', email: 'accounts@demo.pk', pw: 'Accounts@123', role: 'admin', status: 'Active' },
    { id: 'u_teacher', name: 'Imran Shah', email: 'teacher@demo.pk', pw: 'Teacher@123', role: 'teacher', status: 'Active', teacherId: 't1' },
    { id: 'u_student', name: 'Ayesha Raza', email: 'student@demo.pk', pw: 'Student@123', role: 'student', status: 'Active', studentId: ayesha.id },
    { id: 'u_board', name: 'Maryam Noor', email: 'board@demo.pk', pw: 'Board@123', role: 'board', status: 'Active', studentId: maryam.id },
    { id: 'u_parent', name: 'Raza Ahmed', email: 'parent@demo.pk', pw: 'Parent@123', role: 'parent', status: 'Active', phone: '0300-1234567' },
  ];
  const attendance = {}; const days = schoolDays(12);
  days.forEach(d => { attendance[d] = {}; students.forEach(s => { const x = rnd(); attendance[d][s.id] = x < .86 ? 'P' : x < .94 ? 'A' : 'L'; }); });
  const staffAtt = {}; days.forEach(d => { staffAtt[d] = {}; teachers.forEach(t => staffAtt[d][t.id] = rnd() < .9 ? 'P' : 'L'); });
  const months = prevMonths(3); const fees = [];
  students.forEach(s => { const c = classes.find(x => x.id === s.classId); months.forEach((m, mi) => { const paidChance = mi < 2 ? .9 : .5; const paid = rnd() < paidChance; fees.push({ id: uid('f'), studentId: s.id, month: m, amount: c.fee, discount: 0, paid: paid ? c.fee : 0, status: paid ? 'Paid' : 'Unpaid', paidOn: paid ? `${m}-0${3 + Math.floor(rnd() * 6)}` : '', receipt: paid ? 'RCPT-' + Math.floor(10000 + rnd() * 89999) : '' }); }); });
  const expenses = [['Utilities', 12000, 'Electricity bill'], ['Stationery', 4200, 'Registers and chalk'], ['Maintenance', 6500, 'Fan repair'], ['Transport fuel', 18000, 'Diesel'], ['Utilities', 3500, 'Internet']].map(([h, a, d], i) => ({ id: uid('e'), date: addDays(TODAY, -i * 3), head: h, amount: a, note: d, method: 'Cash' }));
  const subjOf = c => c.senior ? SEED_INFO.subjects.senior.slice(0, 6) : SEED_INFO.subjects.junior;
  const exams = [{ id: 'x1', name: 'Mid Term', session: '2026-27', start: addDays(TODAY, -60), end: addDays(TODAY, -54), status: 'Published', total: 50 }, { id: 'x2', name: 'Monthly Test', session: '2026-27', start: addDays(TODAY, 7), end: addDays(TODAY, 12), status: 'Scheduled', total: 25 }];
  const marks = []; students.forEach(s => { const c = classes.find(x => x.id === s.classId); subjOf(c).forEach(sub => marks.push({ id: uid('m'), examId: 'x1', studentId: s.id, subject: sub, obtained: 25 + Math.floor(rnd() * 25), total: 50 })); });
  const datesheet = []; classes.forEach(c => subjOf(c).forEach((sub, i) => datesheet.push({ id: uid('d'), examId: 'x2', classId: c.id, subject: sub, date: addDays(TODAY, 7 + i), room: i % 2 ? 'Room 4' : 'Hall A', invigilator: 't' + (i % 4) })));
  return {
    v: 2, school: { name: 'Digital Scholars Academy', code: 'DSA6561', city: 'Islamabad', board: 'FBISE Islamabad', phone: '051-0000000', email: 'info@school.example', address: 'Main Road, Islamabad', principal: 'The Principal', tagline: 'Welcome to Digital Scholars', message: 'At our school, we believe every child carries a unique promise. Our mission is to turn that promise into achievement through care, discipline and modern learning.', plan: 'Basic', planPrice: 2500, agreedPrice: 3400, session: '2026-27', startTime: '08:00', lateAfter: 15, notify: 'WhatsApp + SMS', pass: 40 },
    users, classes, teachers, students, attendance, staffAtt, fees, expenses,
    employees: [{ id: 'emp1', name: 'Nadeem Akhtar', designation: 'Accountant', phone: '0304-1111111', salary: 45000 }, { id: 'emp2', name: 'Gul Khan', designation: 'Driver', phone: '0305-2222222', salary: 32000 }, { id: 'emp3', name: 'Shazia Bibi', designation: 'Helper', phone: '0306-3333333', salary: 25000 }],
    income: [{ id: uid('i'), date: addDays(TODAY, -5), source: 'Canteen rent', amount: 8000 }],
    budget: [['Salaries', 260000], ['Utilities', 30000], ['Stationery', 8000], ['Maintenance', 20000], ['Transport fuel', 25000], ['Events', 15000]].map(([h, a]) => ({ id: uid('b'), head: h, amount: a })),
    loans: [{ id: uid('l'), staffId: 't0', type: 'Advance', amount: 30000, remaining: 10000, installment: 5000, status: 'Active' }, { id: uid('l'), staffId: 't1', type: 'Loan', amount: 80000, remaining: 45000, installment: 7500, status: 'Active' }, { id: uid('l'), staffId: 't2', type: 'Advance', amount: 15000, remaining: 0, installment: 5000, status: 'Paid' }],
    payroll: [], exams, marks, datesheet,
    grading: [['A+', 90], ['A', 80], ['B', 70], ['C', 60], ['D', 50], ['F', 0]].map(([g, f]) => ({ id: uid('g'), grade: g, from: f })),
    homework: [{ id: uid('h'), date: TODAY, classId: ayesha.classId, subject: 'English', text: 'Write 5 sentences about winter.', teacherId: 't2', due: addDays(TODAY, 1), done: [] }, { id: uid('h'), date: TODAY, classId: maryam.classId, subject: 'Physics', text: 'Exercise 2.1 numericals 1-6.', teacherId: 't1', due: addDays(TODAY, 2), done: [] }, { id: uid('h'), date: addDays(TODAY, -1), classId: ayesha.classId, subject: 'Mathematics', text: 'Learn table of 7.', teacherId: 't0', due: TODAY, done: [ayesha.id] }],
    assignments: [{ id: uid('as'), classId: ayesha.classId, title: 'My Family drawing', subject: 'Art', due: addDays(TODAY, 3), submissions: {} }, { id: uid('as'), classId: maryam.classId, title: 'Lab report: Measuring g', subject: 'Physics', due: addDays(TODAY, 5), submissions: {} }],
    papers: [], notes: [{ id: uid('n'), title: "Newton's Laws: summary", classId: maryam.classId, subject: 'Physics', teacherId: 't1', date: addDays(TODAY, -1), body: "1st law: a body stays at rest or in uniform motion unless a net force acts on it (inertia).\n2nd law: F = ma. Force equals mass times acceleration.\n3rd law: every action has an equal and opposite reaction.", views: 21 }],
    leaves: [{ id: uid('lv'), studentId: ayesha.id, from: addDays(TODAY, -20), to: addDays(TODAY, -20), reason: 'Doctor appointment', status: 'Approved', by: 'parent' }],
    staffLeaves: [{ id: uid('sl'), staffId: 't3', from: TODAY, to: addDays(TODAY, 1), reason: 'Family event', status: 'Approved' }],
    messages: [{ id: uid('msg'), studentId: ayesha.id, from: 'teacher', name: 'Rabia Aslam', text: 'Ayesha did very well in the English test today!', at: addDays(TODAY, -1) + ' 13:10', read: true }],
    concerns: [{ id: uid('cn'), studentId: ayesha.id, topic: 'Transport', text: 'Van arrives 15 minutes late.', status: 'Resolved', date: addDays(TODAY, -14), reply: 'Route timing fixed.' }],
    parentRequests: [{ id: uid('pr'), parentId: 'u_parent', studentName: 'Bilal Raza', type: 'Link child', date: addDays(TODAY, -2), status: 'Approved' }],
    notices: [{ id: uid('nt'), to: 'All parents', title: 'Winter vacations', text: 'School will remain closed from 22 Dec to 31 Dec.', date: addDays(TODAY, -1), channel: 'App + WhatsApp' }],
    books: [{ id: uid('bk'), title: 'Physics 9 (FBISE)', author: 'NBF', copies: 10 }, { id: uid('bk'), title: 'Oxford English Grammar', author: 'Oxford', copies: 5 }, { id: uid('bk'), title: 'Urdu Qawaid', author: 'Ilmi', copies: 4 }],
    issues: [], assets: [{ id: uid('a'), name: 'Desks', location: 'Class 3-A', qty: 30, value: 90000 }, { id: uid('a'), name: 'Projector', location: 'Hall', qty: 1, value: 85000 }],
    maintenance: [{ id: uid('mt'), asset: 'Projector', issue: 'Lamp replacement', date: addDays(TODAY, -3), cost: 6000, status: 'Pending' }],
    vehicles: [{ id: 'v1', name: 'Coaster', reg: 'RIA-1234', driver: 'Gul Khan', seats: 26 }],
    routes: [{ id: 'r1', name: 'G-11 → School', stops: 'G-11 Markaz, G-10/4, F-10 Markaz, School', vehicleId: 'v1', fee: 3000 }],
    allocations: [], busLog: [],
    admissions: [{ id: uid('ad'), ref: 'ADM-4821', name: 'Ali Hassan', classId: 'c3', phone: '0300-5555555', date: addDays(TODAY, -2), status: 'Pending' }],
    timetable: {}, adjustments: [], discounts: [{ id: uid('ds'), name: 'Sibling', pct: 10 }, { id: uid('ds'), name: 'Staff child', pct: 50 }],
    feeTypes: [{ id: uid('ft'), name: 'Tuition', freq: 'Monthly' }, { id: uid('ft'), name: 'Admission', freq: 'Once' }, { id: uid('ft'), name: 'Exam', freq: 'Per term' }],
    templates: [{ id: uid('tp'), name: 'FBISE SSC', board: 'FBISE Islamabad', pattern: '12 MCQ + 8 short + 3 long' }],
    courses: [{ id: uid('co'), name: 'Mathematics', classId: 'c11', teacherId: 't0', lessons: 24 }, { id: uid('co'), name: 'Physics', classId: 'c11', teacherId: 't1', lessons: 18 }],
    rooms: [{ id: uid('rm'), name: 'Hall A', capacity: 60 }, { id: uid('rm'), name: 'Room 4', capacity: 30 }],
    tests: [{ id: uid('ts'), studentId: maryam.id, subject: 'Chemistry', title: 'Ch 1–2 practice', score: 42, total: 62, date: addDays(TODAY, -6) }, { id: uid('ts'), studentId: maryam.id, subject: 'Physics', title: 'Kinematics', score: 31, total: 50, date: addDays(TODAY, -8) }],
    chats: [], txlog: [], certificates: [], prospectus: '',
  };
}
const DB = {
  d: null,
  load() { try { this.d = JSON.parse(localStorage.getItem(DB_KEY)); } catch (e) { this.d = null; } if (!this.d || this.d.v !== 2) { this.d = seed(); this.save(); } return this.d; },
  save() { localStorage.setItem(DB_KEY, JSON.stringify(this.d)); },
  reset() { localStorage.removeItem(DB_KEY); this.load(); },
  get(c) { return this.d[c]; },
  find(c, id) { return (this.d[c] || []).find(x => x.id === id); },
  add(c, o) { o.id = o.id || uid(c.slice(0, 2)); this.d[c].unshift(o); this.log('Added to ' + c, o.name || o.title || ''); this.save(); return o; },
  update(c, id, patch) { const o = this.find(c, id); Object.assign(o, patch); this.save(); return o; },
  remove(c, id) { this.d[c] = this.d[c].filter(x => x.id !== id); this.log('Deleted from ' + c, id); this.save(); },
  log(action, detail = '', amount = '') { const s = Auth.user(); (this.d.txlog = this.d.txlog || []).unshift({ id: uid('tx'), at: new Date().toLocaleString('en-PK'), user: s ? s.name : 'Guest', action, detail, amount }); this.d.txlog = this.d.txlog.slice(0, 300); },
  // helpers
  cls(id) { return this.find('classes', id) || { name: '—' }; },
  clsName(id) { const c = this.cls(id); return c.name + (c.section ? '-' + c.section : ''); },
  stu(id) { return this.find('students', id) || { name: '—' }; },
  staffName(id) { const t = this.find('teachers', id) || this.find('employees', id); return t ? t.name : '—'; },
  subjects(classId) { const c = this.cls(classId); return c.senior ? SEED_INFO.subjects.senior : SEED_INFO.subjects.junior; },
  activeStudents() { return this.d.students.filter(s => s.status === 'Active'); },
  attOf(studentId) { let p = 0, a = 0, l = 0; Object.values(this.d.attendance).forEach(day => { const v = day[studentId]; if (v === 'P') p++; else if (v === 'A') a++; else if (v === 'L') l++; }); const t = p + a + l; return { p, a, l, t, pct: t ? Math.round(p / t * 100) : 0 }; },
  feeDue(studentId) { return this.d.fees.filter(f => f.studentId === studentId && f.status !== 'Paid').reduce((s, f) => s + (f.amount - f.discount - f.paid), 0); },
  grade(pct) { const g = [...this.d.grading].sort((a, b) => b.from - a.from).find(g => pct >= g.from); return g ? g.grade : 'F'; },
  result(studentId, examId = 'x1') { const m = this.d.marks.filter(x => x.studentId === studentId && x.examId === examId); const o = m.reduce((s, x) => s + (+x.obtained || 0), 0), t = m.reduce((s, x) => s + (+x.total || 0), 0); const pct = t ? Math.round(o / t * 100) : 0; return { rows: m, o, t, pct, grade: this.grade(pct) }; },
  position(studentId, examId = 'x1') { const s = this.stu(studentId); const mates = this.d.students.filter(x => x.classId === s.classId).map(x => ({ id: x.id, pct: this.result(x.id, examId).pct })).sort((a, b) => b.pct - a.pct); const i = mates.findIndex(x => x.id === studentId); return i < 0 ? '—' : (i + 1) + (['st', 'nd', 'rd'][i] || 'th') + ' of ' + mates.length; },
};
const Auth = {
  user() { try { return JSON.parse(sessionStorage.getItem(SES_KEY)); } catch (e) { return null; } },
  login(email, pw) { const u = DB.d.users.find(x => x.email.toLowerCase() === email.trim().toLowerCase()); if (!u || u.pw !== pw) return null; if (u.status !== 'Active') return 'disabled'; const s = { id: u.id, name: u.name, role: u.role, studentId: u.studentId, teacherId: u.teacherId }; sessionStorage.setItem(SES_KEY, JSON.stringify(s)); return s; },
  logout() { sessionStorage.removeItem(SES_KEY); location.href = 'login.html'; },
  home(role) { return { admin: 'admin.html', teacher: 'teacher.html', student: 'student.html', board: 'board.html', parent: 'parent.html' }[role] || 'login.html'; },
  require(role) { const s = this.user(); if (!s || s.role !== role) { location.replace('login.html?next=' + encodeURIComponent(location.pathname.split('/').pop())); throw new Error('auth'); } return s; },
};
DB.load();
// Back-compat for the public pages
const DEMO = { school: DB.d.school.name, code: DB.d.school.code, boards: SEED_INFO.boards, classes: SEED_INFO.classNames, teachers: DB.d.teachers.map(t => [t.name, t.subject, t.phone]) };
