# AI Tutor Pakistan: working prototype

A working, clickable copy of aitutorpk.com: homepage, login, sign-up, school registration, password reset, school website, and the Admin, Teacher, Student, Board-student (AI) and Parent portals.

- **No server:** all data lives in the visitor's browser (localStorage). Each visitor starts with the same fictional sample school.
- **Shared data:** every portal reads and writes the same store, so an action in one panel shows up in the others. For example, a parent's leave request can be approved by the teacher, which marks the child as on leave in attendance.
- **Reset:** Admin → Settings → School Settings → "Reset demo data".

Run locally: `python -m http.server 5199 --directory "Projects/AI Tutor Pakistan/prototype"` (launch.json entry `aitutor-prototype`).

## Demo accounts (fictional; also one-tap buttons on the login page)
| Role | Email | Password |
|---|---|---|
| School admin | admin@demo.pk | Admin@123 |
| Teacher | teacher@demo.pk | Teacher@123 |
| Parent (2 children) | parent@demo.pk | Parent@123 |
| Student (Class 3) | student@demo.pk | Student@123 |
| Board student + AI (Class 11) | board@demo.pk | Board@123 |

## What works
- **Admin (82 screens):**
  - add, edit, delete, search, filter, CSV export and print on every list
  - CSV import of students
  - attendance (class, gate QR camera, manual entry, staff), with reports
  - fee vouchers, collection, receipts, discounts, defaulters and WhatsApp reminders
  - payroll with loan deductions, salary slips, budget and income statement
  - AI paper generator (print paper and answer key, assign to a class), notes
  - timetable, datesheet, results, report cards, certificates, ID cards with QR
  - library, assets and transport (routes, seats, bus scanner)
  - admissions from the website, parent messages, leaves, concerns, notices
  - users, plans and settings
- **Teacher:** attendance, marks entry, homework, AI papers and notes, assign tests and see scores, parent messages, leave approval.
- **Student:** homework (mark done, earns stars), assignment upload, results, datesheet, fees, report card.
- **Board student:** AI tutor chat, practice tests with automatic marking, assigned tests, achievements, activity calendar, profile and password.
- **Parent:** switch between children, calendar, fees and vouchers, leave applications, concerns, messages, academics, transport, link a child.
- **Public pages:**
  - login with real checks and a role guard
  - sign-up: teacher accounts wait for admin approval
  - 4-step school registration
  - password reset with a code
  - online admission on the school website, with a status check

## Limits (because there is no backend)
- Emails, SMS and WhatsApp are not really sent. WhatsApp reminders open wa.me with the message filled in.
- AI answers and papers come from a built-in question bank, not a live AI model.
- QR scanning needs a browser with BarcodeDetector (Chrome on Android). Everywhere else, manual entry works.
