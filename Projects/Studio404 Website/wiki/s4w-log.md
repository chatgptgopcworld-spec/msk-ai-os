# Studio404 Website: log

Append only, newest at the bottom.

## [2026-12-08] study | Hunarmand Punjab homepage
- Studied https://hunarmandpunjab.org.pk/ in the owner's Chrome (read-only), desktop and 500px phone widths.
  - Captured the page map, design tokens, every component, the buttons, motion settings (Swiper, slick, tsParticles, AOS, text reveal), the asset inventory and load figures.
- Wrote [[s4w-hunarmand-homepage-study]] and saved 14 section screenshots in `reference/hunarmand-punjab/screens/`.
- The page was open signed in to the owner's candidate account there. No personal details were written down, and the mobile-menu screenshot showing them was left out. Nothing was submitted or changed on the site.

## [2026-12-08] schema | Project created
- Added `CLAUDE.md`, `raw/`, `wiki/s4w-hot.md`, `wiki/s4w-index.md` and `wiki/s4w-log.md`. Renamed the study report with the `s4w-` prefix.
- Registered the project in the vault map, `Projects/CLAUDE.md`, the brain index, the hot cache and the brain log.

## [2026-12-08] study | Hunarmand Punjab homepage, logged out
- Studied the homepage logged out in the Claude app's built-in browser (no account there), at 1724×1215 and at 375px phone width. The owner's Chrome session was left signed in and untouched.
- Found:
  - a green 60 s scrolling marquee replaces the fee alert
  - a "Candidate Login" text button replaces "Candidate Portal"
  - the phone menu has no account card, but does show both Login and Portal
  - all other sections are identical
- Corrected the report: the stats are a 2 s count-up on scroll, not static. While blank they leave the band 72px short, so the page jumps.
- Added section 12 and problems 12–14 (including the site's Cloudflare 525 outage seen during the study) to [[s4w-hunarmand-homepage-study]]. Saved 6 `hp-out-*` screenshots.

## [2026-12-08] study | Hunarmand Punjab homepage, gap-fill
- Filled the 7 gaps the owner asked about, logged out in the built-in browser. The owner's Chrome was left untouched. Everything is in section 13 of [[s4w-hunarmand-homepage-study]]:
  - **13.1:** each of the 5 hero banners, with file size and content. All are 1600×662.
  - **13.2:** spacing for every section.
  - **13.3:** scrolling and layering.
  - **13.4:** keyboard and focus. There are 107 tab stops and no custom focus ring.
  - **13.5:** layouts at 375, 768, 1024, 1280, 1440, 1920 and 2560 px.
  - **13.6:** speed. LCP is about 1.0 s. CLS is 0.36 (poor), caused by the hero slider.
  - **13.7:** automated accessibility. Brand green on white is 3.83:1 and fails AA.
- The PageSpeed Insights API was rate-limited (429), so the speed figures were measured in the page with PerformanceObserver. No real screen reader was used.
- Added problems 15–21 to section 10 and pointers in 4.3. Saved 8 more screenshots: `hp-hero-1..5`, `hp-tab-768-top`, `hp-tab-1024-steps` and `hp-wide-2560-top` (28 in all).

## [2026-12-08] study | Hunarmand Punjab: the other 17 pages
- Studied every remaining page logged out in the built-in browser, at desktop width and at 375px. Nothing was typed or submitted, and the owner's Chrome was not used. The pages:
  - courses, course detail, laptop, solar, scholarship card, about
  - how it works, FAQs, contact, news, certificate, CNIC search
  - apply now, candidate portal (redirects to login), terms, privacy
  - the external complaint portal
  - plus register, login and the missing 404 page
- Wrote [[s4w-hunarmand-pages-study]]. It covers:
  - the site map and the shared page template with its 6 banner types
  - every page's components and sizes
  - a forms comparison and a phone table
  - inconsistencies across the site (3 greens, 4 domain spellings, numbers that don't match)
  - 9 strengths and 18 problems
- Saved 31 screenshots (`pg-*` desktop, `pg-mob-*` phone, ≈1.2 MB).
- Key findings:
  - There is no 404 page.
  - The footer is missing on 6 pages.
  - On phones, buttons shrink to 10px text and 31px height.
  - The forms show no highlight when a field is selected.
  - The news page loads 17 YouTube iframes.
  - The complaint portal is a separate Vite/Tailwind/Vanta app in another style.
  - Cloudflare 525 errors happened twice more.
- Not covered: signed-in candidate pages (personal data; needs the owner's yes), anything that happens after a form is submitted, and the forgot-password page.

## [2026-12-08] study | Background animations, in full
- The owner asked about the moving dots behind the "Hunarmand Punjab" panel, which shift when the mouse moves. Read the live settings on every page and measured the mouse effect.
- **Correction:** the homepage study said "no parallax". It has a **mouse parallax** (tsParticles `parallax`: force 60, smooth 10, so bigger dots move more, up to about 120px), plus a 400px cursor "grab" and dots that twinkle and pulse.
- The same settings are used on all 12 pages that have particles (the homepage plus 11 others). The canvas is always half as tall as it is wide, so:
  - it is cropped on banners
  - it is too short on the Login and Apply pages
  - only 2–3 dots show on phones
- Recorded the complaint portal's Vanta.js GLOBE options (three.js r134, unpinned `vanta@latest`, mouse and touch controls).
- Added section 14 to [[s4w-hunarmand-homepage-study]] and pointers in [[s4w-hunarmand-pages-study]]. Saved the screenshot `hp-particles-grab`.

## [2026-12-08] build | Particle-network prototype (HTML)
- The owner asked for a fully functional HTML file of the particle animation behind the homepage
  "Hunarmand Punjab" panel.
- Built `prototypes/s4w-particle-network.html`: standalone, no library, plain JavaScript on `<canvas>`.
  Uses the settings measured from the reference site (tsParticles 3.8.1): white dots, 100 per
  1920×1080 area, size 1–10 (pulse), opacity 0.1–0.5 (twinkle), move speed 2, 150px links,
  400px cursor "grab", mouse parallax force 60 / smooth 10, click adds 4 dots, 120 fps cap.
- Fixed four faults found in the study: the canvas fills its section (not half as tall as wide),
  a 14-dot minimum on any screen (the site drops to 2–3 on phones), a 220-dot cap, and it respects
  `prefers-reduced-motion` (shows a still frame). Click adds dots only inside the section, not on
  links or buttons.
- Any section with class `fx-network` gets the effect; demo shows a rounded panel and a full-width
  banner, with checkboxes to switch each part on or off. Text is placeholder, not the site's (rule 3).
- Tested in the browser: dots render and move on both demos, mouse parallax shifts dots toward the
  cursor (measured +30px), grab lines work, 14-dot minimum holds at 375px. Proof:
  `prototypes/s4w-particle-network-desktop.jpg`, `s4w-particle-network-mobile.jpg`.

## [2026-12-08] build | Homepage replica (working HTML)
- The owner asked for the complete website as a working HTML file; chose "reference replica, homepage
  first". Built `prototypes/s4w-homepage-replica.html`: a standalone rebuild of the Hunarmand Punjab
  homepage structure — all 16 blocks in order, the design tokens, components and motion from
  [[s4w-hunarmand-homepage-study]]. No library (plain HTML/CSS/JS).
- **Not a copy (rules 3-4):** no reference logos, banners, photos, illustrations or text. All content
  is placeholder, names invented, media drawn as CSS placeholders; "Studio404" wordmark, not their logo.
- Sections: marquee bar, sticky header + off-canvas menu, hero slider (3 slides), about panel with the
  particle network, video gallery + playlist, scholarship flip cards, build-your-future, course
  categories (8 tiles), our courses (6 cards), who we are, 6-step how-it-works, digital economy,
  dark stats band with count-up, winners carousel, partner logo strip, green footer.
- **Study fixes folded in:** live hero text (not baked images) with dots/arrows and 5s autoplay; sticky
  header; one sign-in entry; light media placeholders (no eager iframes); AA-safe green #06774D for
  green text on white; `prefers-reduced-motion` respected; main/footer landmarks; one H1; visible focus
  ring; tel:/mailto: links; stats band reserves height so the count-up doesn't shift the page.
- Tested in the browser: renders clean (no console errors), particle canvas live, count-up runs
  (→500,000 / 30+ / 50,000 / 25+), flip/carousel/slider/drawer work, one H1, no overflow at 375px.
  Proof: `prototypes/s4w-homepage-replica-desktop.jpg`, `s4w-homepage-replica-mobile.jpg`.
- Next: owner to confirm scope for the other pages (pages study has the shared template and 6 banner types).

## [2026-12-08] mirror | Homepage exact copy (client work)
- Owner asked for the homepage "same to same" for a client to work on; chose "exact site copy".
  Saved the live homepage's own built files locally so it runs identically (not a rebuild).
- Location: `source-mirror/hunarmand-homepage/` (served as `hunarmand-homepage-copy` on port 5202).
  Files: `index.html` (shell), `static/css/main.c5ea9a63.css`, `static/js/main.0acde933.js` (React +
  Swiper/slick/tsParticles/AOS bundled), `static/media/` (logos, 6 course thumbs, FA + slick fonts),
  `images/` (5 hero banners + illustration), 3.webp, Abstract-...webp, favicon/manifest/logo192, README.
- Done as authorised client work (owner's explicit yes; rule 4 allows a source mirror with that yes).
  **Removed the trackers** (Facebook Pixel + Cloudflare beacon); nothing else changed.
- Tested on the local server: boots and renders exactly like the real site — real marquee, real header
  (Home…Help Desk, CANDIDATE LOGIN, APPLY NOW), real hero banners, green about panel with the live
  particle network (canvas 1296×648), video gallery, courses, stats, footer; mobile shows the hamburger.
  Needs internet for the CDN CSS, YouTube and hot-linked partner logos (same as the real site).
  Proof: `source-mirror/hunarmand-homepage-desktop.jpg`, `hunarmand-homepage-mobile.jpg`.
- Only the homepage's images were fetched; other pages' images will 404 until fetched. The content lives
  in the React bundle, so for easy text edits the plain-HTML rebuild in `prototypes/` is the editable one.

## [2026-12-08] mirror | Homepage copy extended to the whole site
- Owner asked to copy the other pages too. Since it is a Single Page App, one build already serves
  every route — only each page's images were missing. Pulled all bundled media from the build's
  `asset-manifest.json` (53 files: every course image, reward/scholarship/about/news art, fonts) plus
  all `images/` public files referenced in `main.js` (20 files). 0 failures.
- Added `serve.py` (SPA-fallback static server) so deep links like `/courses` and `/login` work on a
  direct open or refresh; pointed the `hunarmand-homepage-copy` preview at it. Updated the README.
- Verified on the local server: Home, Courses, About Us and Candidate Login all render exactly like the
  real site with no 404s — real course cards and images, the green particle banner on inner pages, and
  the real login form. Proof: `source-mirror/hunarmand-courses.jpg`, `hunarmand-login.jpg`.
- Mirror now 84 files, ~16.6 MB. Static front-end only (login/apply have no live backend). Folder name
  stays `hunarmand-homepage/` though it now serves the whole site.

## [2026-12-08] check | CNIC Student Record Search verified in the copy
- Owner asked to confirm the `/cnic-search` (Student Record Search) page works the same in the copy.
  Searched a test CNIC on the local copy: the page renders pixel-identical to production (same Jost/Poppins
  fonts, sizes, table layout, green/amber/blue status badges) and returned the correct record.
- **Why it works:** the build's API host is hard-coded to `https://backend.hunarmandpunjab.org.pk`, so the
  copy's dynamic features call the real backend. Read features (CNIC search) work live from the copy.
- **Caveat recorded in the copy's README:** write actions (login, apply, register, fee) from the copy also
  hit the **real production backend/DB** — repoint that URL to staging/mock to make the copy safe/standalone.
- No personal data saved to the repo (rule 2): the searched record was viewed only, not stored or committed.

## [2026-12-08] op | Hunarmand copy: live-data backend disabled, toggle saved
- Decoupled `source-mirror/hunarmand-homepage/` from production: repointed the API host hard-coded in `static/js/main.0acde933.js` from `https://backend.hunarmandpunjab.org.pk` to a dead placeholder (10 occurrences). The copy now reaches no production server.
- Added `set-backend.py` (toggle: `live` / `off` / `status`) and `BACKEND-SETUP.md` (full re-activation guide), so the real backend can be switched back on in future with one command. Updated README and wiki.
- Verified in the browser: CNIC search now fails safely ("Something went wrong", `ERR_NAME_NOT_RESOLVED`); every network request stays on localhost, none reaches the real backend. All static pages still render identically.

## [2026-12-08] study | Signed-in candidate portal added to the Hunarmand reference
- Owner logged into their own candidate account on hunarmandpunjab.org.pk and asked to capture the
  authenticated **candidate portal** in the fee-NOT-paid state (red "Fee Pending / challan (PSID)
  generated" banner). Studied read-only in the owner's Chrome: no form submitted, nothing paid or changed.
- Covered the shared portal shell (desktop-only red fee-pending bar; sidebar card with avatar, id, amber
  Fee Pending chip, 6 nav items + Sign Out) and all 5 pages: `/admission-result` (result card + pay fee +
  PSID), `/profile` (locked verified record + change password), `/payments` (PSID, PKR 3,250 challan,
  how-to-pay tabs, challan history), `/progress` (4 stat tiles + 5-step milestone tracker), `/complaints`
  (ticket form + complaint history chat). Plus mobile: red bar hidden, portal nav moves into the hamburger
  "Menu" drawer.
- New report `reference/hunarmand-punjab/s4w-hunarmand-portal-study.md` (tokens, components, badges,
  routes, mobile, lessons). 13 screenshots added (`portal-desk-01..09`, `portal-mob-01..03`); screens
  folder now 73.
- **Privacy (rules 1-2):** every candidate name, roll no, CNIC, PSID/challan number, email, phone, parent
  name, DOB and address masked in both the screenshots and the write-up before saving. One mobile-menu
  frame that re-rendered the real name was re-masked and the unmasked capture discarded, not saved.

## [2026-12-08] op | Local copy: dummy "after login" candidate portal (demo mode)
- Owner wanted to see the candidate portal's logged-in state on the local copy. Real login on the
  copy is not possible inside Claude's browser pane — the pane blocks the copy's cross-origin login
  to the real production backend (ERR_BLOCKED_BY_CLIENT), and the copy's backend is kept off anyway.
- Built a safe, reversible **demo mode** instead: new `source-mirror/hunarmand-homepage/s4w-demo.js`
  (loaded before the app bundle via a tag added to `index.html`). On `?demo=1` it seeds a dummy
  student + a fake-JWT session and intercepts `fetch`/`XMLHttpRequest` so every `/api/...` call
  returns **dummy JSON** (profile = Demo Student, fee pending, PKR 3,250 challan; complaints empty).
  No request reaches any backend; no real PII. The real response shape was learned from the owner's
  own session but every value was replaced with dummy before use.
- Verified all 5 portal pages render with dummy data: admission result (Score 82%, Pass), My Profile
  (dummy CNIC/father/contact/address, 2 courses), Fee & Challans (pending, dummy PSID/challan), My
  Progress (milestone tracker), Complaints (empty). Proof: `source-mirror/demo-screens/demo-01..04.jpg`.
- Turn on: `http://localhost:5202/<route>?demo=1`. Off: `localStorage.removeItem('s4w_demo')`, or delete
  `s4w-demo.js` + its tag in `index.html`. Backend left OFF (safe default). Guide in the copy's README.
- Note: the local server (serve.py) is started via the device shell and gets killed a few minutes after
  each turn; the demo runs client-side once loaded, so it survives, but a fresh full reload needs the
  server restarted.

## [2026-12-08] mirror | LMS login page brought onto the local copy
- Owner asked to bring the LMS login page onto the local site. The LMS runs on the Graphy/Spayee
  platform; its login page is `lms.hunarmandpunjab.pk/t/public/login` (served in the "Log in to
  Hunarmand Punjab" modal via an iframe).
- Captured the rendered login card and saved a faithful, **display-only** static snapshot:
  `source-mirror/hunarmand-homepage/lms-login.html` (platform CSS from Graphy's CDN; looks identical
  online). Real form submit neutralised (`action="#"`) so nothing reaches the LMS backend.
- Routed the local portal's **LMS** link to it: `s4w-demo.js` now intercepts clicks on the LMS anchor
  and `window.open` to that host and sends them to `/lms-login.html`. Verified: clicking LMS in the
  demo portal lands on the local LMS login page. Proof: `source-mirror/demo-screens/demo-05-lms-login.jpg`.
- Reversible: delete `lms-login.html` and remove the LMS-routing / window.open block from `s4w-demo.js`.

## [2026-12-08] mirror | LMS sign-up page added + cross-linked with login
- Owner noticed the login snapshot's "Sign up" was not wired. The sign-up is a view-swap in the Graphy
  login widget (no separate URL; /t/public/signup is 404). Captured the "Create an account" card (Name,
  Email, Password) from the live widget and saved `source-mirror/hunarmand-homepage/lms-signup.html`
  (faithful, display-only; real submit neutralised).
- Cross-linked the two local snapshots: login's "Sign up" -> /lms-signup.html, sign-up's "Log in" ->
  /lms-login.html (via location.pathname so the page's <base> tag doesn't send them to the real site).
  Verified both directions in the pane. Proof: `source-mirror/demo-screens/demo-06-lms-signup.jpg`.

## [2026-12-08] note | Main site ↔ LMS architecture recorded
- Recorded how the two systems relate (in the portal study, section 10): the main candidate portal is a
  custom app with its own backend/DB; the LMS is a separate Graphy/Spayee platform with its own login
  and DB; the two are linked by an SSO token (`POST /api/users/lms-sso-token`) that the portal's LMS
  button uses to auto-log the candidate in, activated after fee verification. A direct LMS sign-up makes
  a separate, unlinked Graphy account.


## [2026-12-08] mirror | /dev-admin backend control panel built + wired to the demo portal
- Built `source-mirror/hunarmand-homepage/dev-admin.html`: a premium, single-file admin SPA for the
  local copy. Login gate admin@studio404.dev / admin123 (sessionStorage, display-only). Sections:
  Dashboard (KPI cards + SVG enrolments bar chart + fee-collection donut + recent candidates),
  Candidates (search/filter + full CRUD, auto roll-number), Courses (grid + CRUD, 11 real programmes),
  Fees & Challans (mark Paid/Pending), Complaints (tickets + reply), Settings (site config +
  export/import/reset + active-candidate selector).
- DB is client-side only: localStorage `s4w_admin_db`, seeded with 14 dummy candidates + challans +
  6 complaints. No server, no backend, no real PII. Verified in the pane: login, dashboard, candidates
  table, add/edit modal (all fields), settings.
- Wired to the demo portal: extended `s4w-demo.js` to read `s4w_admin_db` and render its ACTIVE
  candidate in the `?demo=1` portal (falls back to the built-in Demo Student if no admin DB). Proven:
  with active candidate Fatima Raza (feeStatus Paid) the portal shows her record + the **Fee Verified /
  LMS active** banner — which also captures the paid/verified portal state that was previously unseen.
- README updated with a /dev-admin section. Reversible: delete dev-admin.html to remove.

## [2026-12-08] mirror | /dev-admin: two portals, Website CMS, live device preview, custom dropdowns
- Admin moved to `dev-admin/` (served at /dev-admin/; serve.py routes it). Login asks Student Database vs
  Website Content; sidebar switcher. Website Content edits header/nav, homepage hero + sections, pages
  (CRUD + SEO), footer. Live Preview with Desktop/Laptop/Tablet/Mobile/custom width + rotate; editors
  show a side preview that updates as you type. Custom dropdown component replaces native selects
  (owner asked for premium dropdowns). Verified in the pane. Preview renders a clean responsive build of
  the content; it does not rewire the mirrored React site.

## [2026-12-10] op | Candidate Portal captured (pre-payment) into the copy
- Owner logged into their own candidate account on the live site; captured all 5 portal pages as static HTML snapshots into `source-mirror/hunarmand-homepage/candidate-portal/`: Admission Details (`/admission-result`), My Profile (`/profile`), Fee & Challans (`/payments`), My Progress (`/progress`), Complaints & Help (`/complaints`). Plus `index.html` (landing) and `README.md`.
- This is the **pre-payment** state (account shows Fee Pending). A second capture is planned **after** the owner pays the processing fee, to record the changes.
- Capture method: saved each page's rendered DOM via a browser Blob download (bytes never routed through the model), stripped the React/JS bundle so snapshots render standalone, scrubbed session tokens/auth query-strings (`REDACTED_TOKEN`), and rewrote portal nav links to the sibling snapshot files.
- **Real candidate data is kept** in these files by the owner's explicit instruction (their own record), overriding the project's usual no-PII-in-files rule for this folder. Verified each page renders pixel-faithfully from the copy's server; patched `serve.py` to serve a sub-folder's own `index.html`.

## [2026-12-10] op | Candidate Portal re-captured (post-payment)
- Owner paid the processing fee; re-captured all 5 portal pages in the same `candidate-portal/` files (overwriting the pre-payment set, which stays in git at 428350b).
- Changes recorded: top banner red "Fee Pending" → green "Fee Verified: LMS Portal now active"; sidebar badge Fee Pending → Fee Verified; profile badge → "Fee: Verified & Paid"; Fee & Challans → "Fee Paid & Verified", status Pending → Paid (overview + challan history); My Progress → Fee Verification Paid, step 3 "Paid & Verified", step 4 LMS "Active" (credentials dispatched). Complaints page unchanged except the shared banner.
- Same method (localStorage capture → one combined download → split on disk, tokens scrubbed, nav rewired). Verified each renders post-payment from the copy. Updated `index.html` and `README.md` (now post-payment, with a before/after summary).

## [2026-12-10] op | Candidate Portal wired into the copy (after-paid, real routes)
- Integrated the after-paid portal snapshots into the exact copy so the local site is complete, portal included. `serve.py` now serves the 5 snapshots at the real live routes (`/admission-result`, `/profile`, `/payments`, `/progress`, `/complaints`).
- Added `s4w-portal-routes.js` (loaded from `index.html`): forces those routes to full-load (the backend is off, so React can't render them), and on the login page sends the Login button straight into the portal. Skipped when demo mode (`s4w-demo.js`) is on. Rewired the snapshots' nav from sibling files back to the real routes.
- Verified end-to-end in the copy: homepage → Candidate Login → Login → after-paid portal (green "Fee Verified" banner, real data); sidebar moves between pages; direct routes work.

## [2026-12-10] op | Backup of the working copy before changes
- Before making further changes, copied the whole `source-mirror/hunarmand-homepage/` (exact site copy + wired after-paid portal, 99 files / 18 MB) to `_backups/hunarmand-homepage_2026-12-10/` as a plain local safety copy.
- `_backups/` is git-ignored (`_backups/.gitignore`: ignore all but the ignore file), so the ~18 MB duplicate is not committed/pushed (the owner's sync stages everything). Git history already preserves the committed state; also tagged it `studio404-portal-2026-12-10` (at 46940f5) as a restore point.

## [2026-12-09] mirror | Lite copy without Laptop/Solar/Scholarship Card pages
- Owner asked for a version of the local Hunarmand copy without those three pages. Made a separate copy
  `source-mirror/hunarmand-lite/` (original untouched) with `s4w-lite.js`: redirects /free-laptops,
  /free-solarpanels, /scholarship-card, /apply-scholarshipcard to home and strips all links, menu items,
  homepage cards and sections about them. Verified headless at desktop + mobile: 0 links, 0 mentions.
  Serve on port 5203 (launch.json `hunarmand-lite-copy`).
- [2026-12-10] Lite copy: direct registration form via `s4w-register.js` (no Candidate Login in header,
  Apply Now -> /register, trimmed form, qualification follow-ups, CNIC upload/camera). s4w-lite.js now
  hides nodes instead of removing them (removing React-owned nodes crashed React on navigation).
