# Hunarmand Punjab — site copy (exact, local)

A local, same-to-same copy of the live site at https://hunarmandpunjab.org.pk/,
saved 2026-12-08 for client work. It is the site's own built files (React / Create React
App), so it looks and behaves exactly like the real site. Because it is a Single Page App,
one build serves **every page** — Home, Courses, course detail, Laptop/Solar Rewards,
Scholarship Card, About, How It Works, FAQs, Contact, News, Apply, Login, Register, etc.

## Run it
It is a Single Page App that uses absolute paths, so open it through a local web server
(not by double-clicking `index.html`). Use the included server — it adds a route fallback so
deep links like `/courses` and `/login` work on a direct open or refresh:

```
python serve.py           # http://127.0.0.1:5202
```

(In this vault it is also wired as the `hunarmand-homepage-copy` preview in
`.claude/launch.json`. A plain `python -m http.server` also works, but then only `/` loads
directly — inner pages must be reached by clicking, not by typing the URL.)

## What is included
- `index.html` — the page shell (trackers removed, see below).
- `static/css/main.c5ea9a63.css` — the site's full stylesheet.
- `static/js/main.0acde933.js` — the site's app bundle (React + Swiper, slick, tsParticles,
  AOS, Bootstrap are inside it).
- `static/media/…` — all bundled images for every page (course thumbnails, reward and
  scholarship art, team/news/grow graphics) plus the Font Awesome and slick webfonts.
- `images/…` — the public images (5 hero banners, illustrations, about/scholarship/solar/FAQ art).
- `serve.py` — the small SPA-fallback server above.
- `set-backend.py` — toggles the live-data backend on/off (see below).
- `BACKEND-SETUP.md` — the full backend/re-activation guide.
- `candidate-portal/` — the logged-in Candidate Portal saved as static snapshots
  (after-paid state), wired into the site — see "Logged-in portal" below.
- `s4w-portal-routes.js` — tiny shim that wires the portal into the site (loaded from `index.html`).
- `3.webp`, `Abstract-Profile-Photo-Instagram-Post-1.webp` — two more illustrations.
- favicon, manifest, logo192.

## Notes for whoever works on this
- **Needs internet** for the parts the real site also loads from elsewhere: Bootstrap and
  Font Awesome CSS (jsDelivr / cdnjs), the YouTube videos, and the hot-linked partner logos
  (Shutterstock, Google image cache, logowik) and the marquee icon (icons8).
- **Removed:** the Facebook Pixel and the Cloudflare analytics beacon (tracking). Nothing else
  was changed.
- The page content lives inside the React bundle (`main.js`), so editing text means editing
  that build. For an easy-to-edit plain-HTML version instead, see the rebuilds in
  `../../prototypes/`.
- Every page's bundled images were downloaded, so all public pages render.
- **The live-data backend is DISABLED by default** (set 2026-12-08), so **no request from this
  copy reaches production**. The API host hard-coded in `main.js` has been repointed from the
  real server (`https://backend.hunarmandpunjab.org.pk`) to a dead placeholder. While disabled,
  dynamic features fail safely (e.g. the CNIC **Student Record Search** shows "Something went
  wrong"); every static page, font, image and animation still renders exactly like production.
- **To reconnect to the real backend** (so the CNIC search and other live features work again),
  run `python set-backend.py live`, then reload. `python set-backend.py off` disables it again
  and `python set-backend.py status` shows the current state. Full details, and the warning that
  **write** actions (login/apply/register/fees) hit the **real production database** when live,
  are in `BACKEND-SETUP.md`.

## Logged-in portal — after-paid, real data (`candidate-portal/` + `s4w-portal-routes.js`)
The real logged-in Candidate Portal, captured from the live account in its **after-paid**
state (Fee Verified & Paid, LMS active) and wired into this copy so the local site is complete,
portal included. Because the backend is off, React can't render these live, so `serve.py` serves
the saved snapshots at the site's **real routes**:

| Route | Page |
|---|---|
| `/admission-result` | Admission Details |
| `/profile` | My Profile |
| `/payments` | Fee & Challans |
| `/progress` | My Progress |
| `/complaints` | Complaints & Help |

**How to reach it:** open the site, click **Candidate Login**, then **Login** (no credentials
needed — the backend is off) and you land in the after-paid portal; the sidebar moves between the
pages. You can also open any route above directly. `s4w-portal-routes.js` (loaded from
`index.html`) forces these links to full-load so the server hands over the snapshot instead of
React. It is skipped when demo mode is on (below). The snapshots keep the **real candidate data**
by the owner's instruction; see `candidate-portal/README.md` for the capture details and the
pre-payment version (git `428350b`).

## Demo mode (dummy "after login" candidate portal — `s4w-demo.js`)
A standalone demo that renders the candidate portal in its logged-in state with **purely
dummy data**, with **no backend and no real candidate info**. Useful for showing the
post-login portal (profile, fees, progress, complaints) without signing in.

- **Turn on:** open any portal route with `?demo=1`, e.g.
  `http://localhost:5202/admission-result?demo=1` (also `/profile`, `/payments`,
  `/progress`, `/complaints`). The flag is remembered in `localStorage` (`s4w_demo=1`)
  for that browser.
- **How it works:** `s4w-demo.js` (loaded before the app bundle via a tag in `index.html`)
  seeds a dummy student + a fake JWT session, then intercepts `fetch` and `XMLHttpRequest`
  so every `/api/...` call returns dummy JSON (`/users/profile` → a Demo Student record,
  fee pending, PKR 3,250 challan; complaints → empty). No request reaches any backend.
- **Turn off / remove:** clear the flag with `localStorage.removeItem('s4w_demo')` (then a
  normal reload shows the login page), or to remove the feature entirely delete
  `s4w-demo.js` and its `<script src="/s4w-demo.js">` tag from `index.html`.
- Dummy identity only: Demo Student, HM-DEMO-2026-0001, demo.student@example.com, CNIC
  35201-0000000-0, courses "Artificial Intelligence (AI)" + "Graphic Design". No real PII.
- Proof screenshots: `source-mirror/demo-screens/demo-01..04.jpg`.

## LMS login page (local snapshot — `lms-login.html`)
The real LMS runs on the **Graphy/Spayee** platform; its login lives at
`https://lms.hunarmandpunjab.pk/t/public/login` (shown in the "Log in to Hunarmand Punjab"
modal via an iframe). `lms-login.html` is a **faithful, display-only static snapshot** of that
login card, served locally at `http://localhost:5202/lms-login.html`. Platform CSS loads from
Graphy's CDN, so it looks identical when online. The form's real submit is **neutralised**
(`action="#"`), so nothing reaches the LMS backend — display only. In demo mode (`s4w-demo.js`)
the portal's **LMS** link (and `window.open`) are routed to this local page. Proof:
`source-mirror/demo-screens/demo-05-lms-login.jpg`.

`lms-signup.html` is the matching **sign-up page** snapshot ("Create an account": Name, Email,
Password), display-only. The two cross-link: the login page's **Sign up** goes to `/lms-signup.html`
and the sign-up page's **Log in** back to `/lms-login.html`. Proof: `demo-06-lms-signup.jpg`.


## /dev-admin — local backend control panel (dev-admin.html)
A premium, self-contained admin panel for the local copy. Open
`http://localhost:5202/dev-admin/` (file: `dev-admin/index.html`; `dev-admin.html` just redirects there). Demo login: **admin@studio404.dev / admin123**
(stored in `sessionStorage`, display-only; no real auth).

- **What it controls:** the whole local website + its data — Dashboard (KPIs, enrolments
  bar chart, fee-collection donut), Candidates (searchable table + full CRUD: add/edit/view/
  delete, auto roll-number), Courses (card grid + CRUD, 11 real programmes), Fees & Challans
  (mark Paid/Pending), Complaints (ticket list + reply), Settings (site name, processing fee,
  due date, UAN, currency).
- **Database:** lives entirely in the browser, `localStorage` key `s4w_admin_db` (seeded on
  first load with 14 dummy candidates + challans + 6 complaints). No server, no backend, no
  real PII. Export / Import (JSON) and Reset-to-seed in Settings.
- **Linked to the demo portal:** Settings has an **Active demo candidate** selector. The demo
  shim (`s4w-demo.js`) reads `s4w_admin_db` and renders that candidate in the `?demo=1` portal,
  so edits here flow straight into the candidate view — e.g. flip a candidate to **Paid** and
  the portal shows the **Fee Verified / LMS active** state. Without the admin DB the portal
  falls back to the built-in Demo Student.
- **Reversible:** delete `dev-admin.html` to remove it; it touches nothing else.

### Two portals + Website CMS (added 2026-12-08)
- The login screen asks which portal to open: **Student Database** (candidates, courses, fees,
  complaints, settings) or **Website Content**. A switcher in the sidebar flips between them later.
- **Website Content** controls the site's content model: Header & Nav (logo, tagline, menu links, top
  buttons), Homepage (hero + sections: on/off, reorder, edit, add/delete), Pages (CRUD with slug,
  status, SEO title/description, content) and Footer (about, link columns, contact, socials, copyright).
  Stored in the same `s4w_admin_db` under `site`.
- **Live Preview:** device toggles Desktop 1440 / Laptop 1280 / Tablet 768 / Mobile 390, custom width,
  rotate, page picker, open in a new tab. Every editor has a side-by-side preview that updates as you type.
  The preview renders a clean responsive build of the content (real breakpoints inside an iframe); the
  mirrored React site itself is not rewired by these edits.
- All dropdowns are a custom component (styled menu, keyboard support); no native browser menus.
- `serve.py` routes `/dev-admin` and `/dev-admin/` to the admin.

## LITE VERSION (this folder: `source-mirror/hunarmand-lite/`)
A separate copy of the local site **without** the Laptop Rewards (`/free-laptops`), Solar Rewards
(`/free-solarpanels`) and Scholarship Card (`/scholarship-card`, `/apply-scholarshipcard`) pages.
The original `../hunarmand-homepage/` is untouched.
- Run: `python "Projects/Studio404 Website/source-mirror/hunarmand-lite/serve.py" 5203` from the vault root,
  then open http://localhost:5203/ (also in `.claude/launch.json` as `hunarmand-lite-copy`).
- How: `s4w-lite.js` (loaded first in index.html) sends those URLs to the homepage and removes every
  link, menu item, homepage card and section about them (incl. "Scholarship Card Benefits", the
  winners block and the step card). The compiled bundle is unchanged. Delete the file + its tag to undo.
- **Direct registration (`s4w-register.js`, 2026-12-10):** header has no Candidate Login; every Apply Now
  opens `/register` directly (the /apply-now welcome page is skipped). The form has no Step 1/2/3 strip,
  a one-line disclaimer, no Password / Referral Code / Second Course, "Select Course" instead of
  "First Course", qualification follow-ups (Matric: passing year only; Intermediate: Intermediate/DAE passing year only;
  Bachelor/Higher: Pass Out -> passing year, Currently
  Studying -> semester 1-8), and Upload Documents for CNIC front/back (any file, or live camera photo).
  Submitting only validates in the browser; nothing is sent anywhere.

### Interview Pass (on Submit)
- After a valid Submit Application, `s4w-pass.js` opens the candidate's **Interview Pass** (chosen design: classic green-border A4) built from the form values: application no. (HP-YYYY-NNNNNN), QR of the app no., personal/contact/education, CNIC docs attached or not, office-use boxes, "Good to know".
- Buttons: **Download PDF** (html2pdf.js, one A4 page, `Interview-Pass-<appNo>.pdf`), **Print**, **Close**. A "View / download pass" link stays under the form.
- Libraries are vendored in `s4w-vendor/` (html2pdf.js 0.10.1 MIT, qrcode-generator 1.4.4 MIT), logo in `s4w-pass-logo.webp`. Local only: nothing is sent to any server.
- **How it works** (`/howitswork`): only 4 steps kept (Apply section, Fill form, Submit & download Interview Pass, Bring printed pass to interview); steps 5-10 hidden (`steps()` in `s4w-lite.js`).

### Student Verification (/cnic-search) and roll numbers
- `s4w-records.js`: CNIC search hides only Mobile, Permanent Address, Challan Status, Test Passed; Email masked (first + last letter before @, rest stars). All other fields stay. Works locally (backend off) and trims the live table when the backend is on.
- Submitted applications are saved to `localStorage.s4w_lite_apps` and appear in /dev-admin as Pending candidates.
- Roll numbers are a separate series (HMR-YYYY-NNNNN) from application numbers (HP-YYYY-NNNNNN), allotted in order ONLY when a candidate is enrolled (Admission Accepted + Fee Paid), never reused. Roll field in the admin is read-only.
- **Courses**: only Full Stack Digital Marketing & AI, Full Stack Graphic Designing & AI, Video Editing & Animation, Artificial Intelligence (AI), YouTube Monetization remain (course page, homepage tiles, all course dropdowns). Others hidden via `GONE_COURSE` in `s4w-lite.js`; /courses auto-expands "Show More".
- **Homepage logo strip**: "Learning Ecosystem & Industry Resources" slider replaced by "Platforms, Tools & Industry Partners" (`partners()` in `s4w-lite.js`, logos in `images/partners/`). Icons only, name under each. Higgsfield, ComfyUI, Kling AI and Veo 3 logos as supplied by MSK.
- **Parent / Guardian** (name, phone, required) on the registration form after Mobile Number. Qualification: "Intermediate / DAE (Diploma)"; university Degree Status = "Graduate" + Graduation Year, or "Currently Enrolled (In Progress)" + semester. Interview Pass v2: Parent/Guardian section after Contact; no Documents / Good to know; Candidate signature after Education; "For office use only" = Remarks with 2 ruled lines; Interviewer signature & stamp at the bottom.
