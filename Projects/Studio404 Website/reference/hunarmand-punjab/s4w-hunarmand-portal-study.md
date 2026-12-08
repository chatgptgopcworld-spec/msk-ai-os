---
type: reference-study
site: hunarmandpunjab.org.pk
area: authenticated candidate portal
state_captured: fee NOT paid (Fee Pending / PSID generated)
captured: 2026-12-08
privacy: all candidate PII masked in screenshots and this file ([brackets])
---
# Hunarmand Punjab — Candidate Portal study (logged-in area)

Companion to `s4w-hunarmand-homepage-study.md` and `s4w-hunarmand-pages-study.md`, which cover the
public site. This file studies the **signed-in candidate portal**, reached from the header
**Candidate Portal** button. Captured from the owner's own candidate account, in the state of a
candidate who has **passed the admission test but NOT paid the processing fee** — so every "fee
pending / challan generated" surface is visible.

**Read-only, no personal data.** Pages were viewed only; nothing was submitted, paid or changed. Every
screenshot and every value below has the candidate's name, roll number, CNIC, PSID/challan numbers,
email, phone, parent name, DOB and address masked (`[Candidate Name]`, `[Roll No]`, `[####]`, etc.),
per project rules 1–2. Screenshots in `screens/` are prefixed `portal-`.

---

## 1. Portal shell (shared by every portal page)

Reached by clicking **Candidate Portal** in the header → lands on `/admission-result`.

### Fee-pending alert bar (top)
- Full-width strip pinned at the very top, above the header.
- **Gradient** `linear-gradient(90deg, #B91C1C 0%, #DC2626 50%, #B45309 100%)` (red→amber), white text,
  `fa-exclamation-triangle` icon, text: *"Fee Pending: Your challan / PSID has been generated. Please
  pay your processing fee to confirm your admission."*
- Font **Jost 13px / 400**, padding `8px 16px`, height ~35px.
- **Desktop-only:** class `d-none d-md-block`. On phones this bar does NOT render — the fee-pending
  state is shown instead by the amber chip in the sidebar / mobile menu (see §7).

### Two-column layout
White page background, header + footer identical to the public site. Content is a left **sidebar card**
(~255px) and a right content column, inside the normal container. On mobile both collapse to one column
and the sidebar moves into the hamburger "Menu" drawer.

### Sidebar card (left nav)
- White rounded card. Top: round **avatar** (bg `#079560`, white initial, `border-radius:50%`, Jost
  17.6px/700), **[Candidate Name]** (bold), **Roll No: [Roll No]** chip, and an amber **Fee Pending**
  chip (bg `#FFC107`, color `#212529`, Poppins 12px/700, radius 6px, p `4px 8px`).
- Nav items (each `padding 8px 16px`, radius 6px, Poppins 15.2px/600):
  | Label | Route | |
  |---|---|---|
  | Admission Login | `/admission-result` | the result + apply + pay page |
  | My Profile | `/profile` | |
  | Fee & Challans | `/payments` | |
  | My Progress | `/progress` | |
  | Complaints & Help | `/complaints` | |
  | LMS | `https://lms.hunarmandpunjab.pk` | external, opens new tab (↗ icon) |
  - **Active** item: bg `#E6F4EA`, text `#079560`. **Inactive**: transparent bg, text `#495057`.
- **Sign Out** button: full-width outline-danger, border + text `#DC3545`, pill radius (`800px`),
  Jost 14.4px/600.

---

## 2. Admission Login / result page (`/admission-result`)
`screens/portal-desk-01..03`, `portal-mob-01..02`

The portal landing page. Top to bottom:
1. **ONLINE ADMISSION** pill button — bg `#079560`, white, Poppins 12px/600, radius 8px, p `8px 24px`.
2. **Result banner card** — small `ADMISSION TEST QUALIFIED` badge (bg `#E6F4EA`, color `#079560`,
   Poppins 12px/700, radius 6px, border `1px #B7E1CD`), **H3** *"Congratulations! You've Successfully
   Passed the Admission Test"* (Jost 28px/700, `#212529`), green **Score: 77%** pill, then a tinted
   paragraph about the Scholarship Card, 100%-free courses, one-time processing fee, and the "fee
   reimbursed if you score > 85% in the final exam" promise. Four **benefits** with icons (Advanced IT
   courses, free laptop, solar panel, Taleem Finance & study-abroad).
3. **Student Result Card** table — header row **TH** bg `#079560`, white, Poppins 16px/700. A
   `Field / Details` sub-head row on cream `#F7E7C3`; body rows **alternate** green-tint
   `rgba(7,149,96,.5)` and white `rgba(255,255,255,.8)` cells. Rows: Student Name, Test ID, Total MCQs
   (20), Total Marks (20), Marks Obtained (15), Percentage (77%), **Result Status** → green pill **Pass**
   (bg `#079560`, white, radius `100px`).
4. **Selected Study Programs** — note "enroll in up to 2 courses, all free, one-time fee **PKR 3250**
   regardless of count". Form-# table lists the 2 chosen courses (AI, National Cyber Security). A
   **Last Date to pay** row (orange text `#FF9B20`, Jost 16px) with date and an amber **Pending** badge
   (bg `#FFC107`, Poppins 15.2px/700, radius 6px).
5. **Career Cell** card — `Coming Soon` chip (bg `#E6F4EA`, color `#0B6633`, radius `999px` pill) and a
   neutral `Launching Soon` chip (bg `#F1F5F9`, color `#475569`, radius 10px).
6. **Pay Application Processing Fee!** section — **H2** Jost 32px/500. A **Payment Options** panel whose
   header bar is bg `#079560`, white, Jost 20px/700, top radius `20px 20px 0 0`. Two option tiles
   (CONSUMER NUMBER / PSID; CLICK HERE FOR BANK CHALLAN). **How to pay** tabs: **BANKING APP** (active,
   bg `#079560`, white, radius 8px, border `1px #079560`), JAZZCASH, EASYPAISA (inactive: bg `#F8FAFC`,
   text `#374151`, border `1px #D1D5DB`). A 10-step banking-app guide, then the candidate's **PSID** in
   a highlighted row with an outline **Copy PSID** button (border + text `#198754`, pill radius `800px`,
   Jost 14px) and a green **PSID Already Generated** state button.

---

## 3. My Profile (`/profile`)
`screens/portal-desk-04..05`

- **H4** *Candidate Profile & Record* (Jost 20px/700). Header line has a green **Roll No** chip and an
  amber **Fee: Pending Payment** chip.
- **Complete Candidate Record** card (white, radius 8px, p 24px, 4px border `#DEE2E6`): a responsive grid
  of label/value pairs — CNIC / B-Form, Father's Name, Mobile Number, Email Address, Date of Birth,
  Gender, Qualification, City, **Admission Test Score** (77% Passed, green), **Primary Enrolled Courses**,
  **Permanent Address**. Labels are Jost 14px, color `rgba(33,37,41,.75)`.
- **Institutional Record Status** card — green **Data Locked & Verified** badge; copy saying official
  credentials are verified and identity self-editing is restricted; a **Submit Correction Request**
  button (routes to complaints) and **View Fee & Challans** button.
- **Change Password** card — Current / New (min 6) / Confirm fields, Show-passwords toggle, green
  **Update Password** button. (Not exercised.)

---

## 4. Fee & Challans (`/payments`)
`screens/portal-desk-06..07`

Two-column. **Left:**
- `1BILL / PSID PAYMENT` tag (bg `#E6F4EA`, color `#079560`, radius 6px, border `1px #B7E1CD`), **H4**
  *Application Processing Fee* (Jost 24px/700), amber **Pending Payment** chip (bg `#FFC107`, Poppins
  16px/600, radius 6px, p `8px 16px`).
- Dashed-border box with the big **1Bill Consumer Number / PSID**, **Amount: PKR 3,250**, and a green
  **Copy PSID** button. **Download Bank Challan PDF** outline button below.
- A green **Reimbursement Guarantee** note.

**Right — Payment Overview card** (white, radius 8px, p 24px): Candidate Name, Roll Number, Processing
Fee (**PKR 3,250**, green bold), Challan Number, Total Challans (1 Record), **Status: Pending** (amber).
A **Need Help with Payment?** box (bg `#F8F9FA`, radius 6px, p 16px) pointing to Complaints & Help.

**Below:** **How to Pay Your Fee** card with 4 tabs (Mobile Banking (1Bill) active green / JazzCash App /
Easypaisa App / Bank Branch Counter) and 4 numbered step boxes (bg `#F8F9FA`, radius 6px, border
`1px #DEE2E6`). Then a **Challan & Transaction History** table: columns *Challan ID · Amount · Status ·
Created Date · 1Bill PSID · Actions* (download + copy icon buttons), one Pending row.

---

## 5. My Progress (`/progress`)
`screens/portal-desk-08`

- Four **stat tiles** across the top (white, radius 8px, p 16px): **Admission Status** → Accepted (green
  check), **Test Score** 77%, **Fee Verification** → Pending (orange), **Enrolled Courses** 2 Program(s).
- **Academic Journey & Milestone Tracker** — a vertical 5-step timeline with a circular status icon per
  step (green ✓ done, orange ⏱ current, grey 🔒 locked) and a status badge:
  1. Account Registration — **Completed** (badge bg `#198754`, white)
  2. Admission Assessment Test — **Passed (77%)** (green)
  3. Application Processing Fee — **Payment Pending** (amber `#FFC107`, text `#212529`) + a green pill
     **View Challan / PSID** button (bg `#079560`, white, Poppins 14px/600, radius `800px`)
  4. LMS Portal Access & Online Lectures — **Pending** (locked; "activates after fee verification")
  5. Final Exam & Certificate — **Upcoming** (badge bg `#6C757D`, white)
- Badges share Poppins 12px/700, radius 6px, p `4px 8px`.

---

## 6. Complaints & Help (`/complaints`)
`screens/portal-desk-09`

Two-column. **Left — File a Complaint / Query** form:
- **Department** select: Support Department · Technical Department · Other Department.
- **Issue Category** select: Courses Related · LMS Portal Not Assign / Error · LMS Related · Scholarship
  Form Related · Candidate Portal Related · Challan Related.
- **Subject / Title** input, **Detailed Message** textarea, an "Official Support Email" note, green
  **Submit Ticket** button. (Not submitted.)

**Right — My Complaint History:** ticket cards. Each card: ticket id chip (`HPCP-####`), a blue **Batch**
chip, a green **Department – Category** chip, date, amber **Pending** badge (bg `#FFC107`, radius 6px),
the subject, then a chat thread — the candidate's message in a green right-aligned bubble labelled
**You** (label `#079560`, Poppins 11.5px/600) with a timestamp — and a **"Write a follow-up message…"**
input with a round green send button.

---

## 7. Mobile behaviour
`screens/portal-mob-01..03`

- At ~500px the header collapses to a **hamburger**; the red fee-pending bar is **hidden** (desktop-only).
- The hamburger opens a **"Menu"** drawer that stacks: the candidate card (avatar, [Candidate Name],
  Roll No chip), the 6 portal nav items + **Logout**, then a **SITE NAVIGATION** divider with the public
  menu (HOME, COURSES, LAPTOP REWARDS, …). This is how the portal nav is reached on phones.
- Content columns stack to full width; the Result Card table and stat tiles reflow to single column.

---

## 8. Tokens — consistent with the public-site study
- **Greens:** primary `#079560`; soft tint `#E6F4EA` (active nav, success badges); bootstrap `#198754`
  slips in on a few buttons/badges (Copy PSID, "Completed"), same inconsistency the public study flagged.
- **Status colours:** amber **`#FFC107`** = Pending / fee-pending (text `#212529`); orange `#FF9B20`
  for dates; grey `#6C757D` = Upcoming; slate `#F1F5F9`/`#475569` = neutral "coming soon".
- **Fonts:** **Jost** headings, **Poppins** body/labels (unchanged from public site).
- **Shapes:** cards radius 8px, p 24px; pill buttons `800px`; badges radius 6px; inputs as public site.

## 9. Lessons for the Studio404 build
1. A gated "applicant dashboard" is a clean pattern to borrow: sidebar card (avatar + id + status chip) +
   content column, with a prominent **payment-state banner** that changes with the applicant's stage.
2. **One status-colour system** end to end (green done / amber pending / grey upcoming) keeps the
   timeline, badges and chips legible — worth standardising from day one rather than mixing 2 greens.
3. The **milestone tracker** (register → test → fee → LMS → certificate) is a strong onboarding spine.
4. Fix the desktop-only alert bar: on Studio404, show the pending-payment notice on mobile too (the
   sidebar chip alone is easy to miss).
5. Identity fields **locked after verification**, with corrections routed through a **ticket system** —
   a sound integrity pattern to reuse.

## Still open (owner's yes needed)
- Deeper LMS walk-through (external `lms.hunarmandpunjab.pk`) — not opened.
- The **paid/verified** candidate state (fee submitted) was not captured; only the pending state exists
  on this account.

---

## 10. How the main site and the LMS relate (architecture)
Observed while wiring the local copy (2026-12-08). Two separate systems, linked by SSO:

- **Main site + candidate portal** (`hunarmandpunjab.org.pk`): a custom app with its own backend
  (`backend.hunarmandpunjab.org.pk`, e.g. `GET /api/users/profile`), its own email/password login, and
  its own candidate database (admission, result, fee, challan).
- **LMS** (`lms.hunarmandpunjab.pk`): a **separate third-party platform — Graphy/Spayee**
  (CDN `d502jbuhuh9wk.cloudfront.net`, "pagebuilder2"/"spectre" theme). It has its **own** native
  login/sign-up ("Log in to Hunarmand Punjab" / "Create an account", shown in the page via an iframe at
  `/t/public/login`) and its **own** user database. Not part of the main site's codebase.
- **Link between them = SSO, after fee verification.** The main app has an endpoint
  `POST /api/users/lms-sso-token`; the portal's **LMS** button uses it to auto-log the candidate into
  the LMS. Per the progress tracker, "LMS account activates after processing fee verification" (step 4).
- **Implication:** the LMS's own login/sign-up page is the Graphy platform's generic one. A candidate
  who signs up **directly** on the LMS creates a **separate Graphy account that is not tied** to their
  admission/candidate record. The *linked* LMS account is the one provisioned/reached via the portal's
  SSO button after the fee is verified — the normal student never signs up on the LMS directly.
