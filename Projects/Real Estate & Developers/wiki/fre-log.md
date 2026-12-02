---
type: log
---
# Real Estate & Developers: log

## [2026-12-03] schema | Project created
- Folder created at the owner's request for client Fareed Real Estate & Developers; set up with CLAUDE.md,
  fre-hot, fre-index, fre-log, raw/, deliverables/audits/.

## [2026-12-03] audit | Round 1 website audit
- Tested https://fareedestate-demo.pages.dev/ in the owner's Chrome: splash, login, Manager and CEO, all pages,
  mobile. 20 bugs, pros, cons, recommendations. → [[Fareed-Website-Audit-2026-12-03]]

## [2026-12-03] audit | Round 2 deep feature test
- Every filter, column, sort, page size, print (captured before the dialog), PDF/Excel/CSV export (read in
  memory), WhatsApp share (intercepted, nothing sent), add/edit/delete/restore, Settings, permissions, both roles.
- 29 new bugs; 3 round-1 items corrected (show-password label exists; Commission by Agent is not a bug;
  3D/animation can be turned off in My profile).
- Test client and deposit left in the demo Recycle bin; Print paper size and device settings restored.
  → [[Fareed-Deep-Feature-Test-2026-12-03]]

## [2026-12-03] build | Fixed demo build fix1-20261203
- Mirrored the live demo into `source-mirror/original/`; `source-mirror/tools/apply_fixes.py` patches it into `source-mirror/fixed/` (44 named JS fixes + CSS; stops if any patch doesn't match).
- Fixed: invisible account menu, print footer &amp;, cut-off chart prints, thermal receipt, CEO photo in print, statement ref/date, Excel dates and lakh format, recent-transactions and report sorting, count-chart axes, Project-wise remaining, delete of linked records blocked, cheque reference required, installments overdue-first, portfolio holder column, full WhatsApp shares with numbers and PDF, login landing and error reset, splash edges, login tagline, readable audit/recycle/history, demo data cleanup.
- Tested locally (preview `fareed-fixed`, port 5190): all checked fixes work, no console errors. Not changed: native date picker format, dashboard Expenses KPI, Re 1 rounding and a few small items (see `source-mirror/FIXES.md`).
- Corrections: favicon is the Fareed logo (orange arrow came from the test extension); CSV already has a BOM.

## [2026-12-03] build | Site backups zipped
- `deliverables/site-builds/`: Fareed-demo-ORIGINAL-live-2026-12-03.zip (the live demo as downloaded) and Fareed-demo-FIXED-fix1-20261203.zip. The live site's `_headers`/`_redirects` are not downloadable (Cloudflare serves them internally).
- Deploy to the same demo is blocked: the Cloudflare account logged in on this PC (Thecreatorsclubhq) has no Pages projects, so fareedestate-demo is in another account.

## [2026-12-03] deploy | Fixed build live on Netlify
- Uploaded `source-mirror/fixed/` (build fix1-20261203) via Netlify Drop from the owner's Chrome as a new project, renamed and made public: https://fareedestate-demo-fixed.netlify.app/
- Note: the Windows zip in `deliverables/site-builds/` has backslash paths that Netlify rejects; a forward-slash zip was made for the upload.

## [2026-12-03] fix | Final build fix3: print text + same demo data as pages.dev
- Print preview showed empty text (Poppins not loaded when print fired). Print now waits for the font (max 4 s) and the font falls back to Arial (`font-display: swap`).
- Demo-data changes removed: the seed is now identical to fareedestate-demo.pages.dev (181 deposits, Rs 24,19,75,000; counts match). A one-time script in index.html clears the old local demo database once per browser.
- All 17 report prints compared on both sites: same content.
- Live: https://fareedestate-demo-fixed.netlify.app/ (build fix3-20261203). Final zip: `deliverables/site-builds/Fareed-demo-FINAL-2026-12-03.zip` (Netlify-ready, forward-slash paths).

## [2026-12-03] fix | Final build fix8: demo data identical to the owner's pages.dev copy
- Cause of "missing data": the app seeds demo records relative to the day a browser first opens it, so every browser (even two on pages.dev) shows different dates. The owner's Chrome copy was seeded on 2 Dec 2026.
- Fix: seed date pinned to 2026-12-02; new local DB name `fareed-real-estate-demo2` (deleting the old DB was blocked by open tabs); app.js/app.css/chunks get per-build file names because the old service worker serves cached files ignoring `?v=`.
- Checked: all 514 demo records match the owner's pages.dev data exactly (same hash), live in the owner's Chrome without clearing cache; 17 report prints OK; print waits for the font.
- Live https://fareedestate-demo-fixed.netlify.app/ ; zip `deliverables/site-builds/Fareed-demo-FINAL-2026-12-03.zip`.
- Note: the owner's pages.dev copy still holds two QA test records from round 2 (a test client and deposit DEP-2026-0001), only in their browser.
