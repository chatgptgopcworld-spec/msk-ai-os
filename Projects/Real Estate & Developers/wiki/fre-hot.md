---
type: hot-cache
updated: 2026-12-03
word_budget: 500
---
# Real Estate & Developers: hot cache

## What this is
Client work for **Fareed Real Estate & Developers** (Lahore; CEO Muhammad Mazhar Fareed Subhani). The client
asked for a complete analysis and bug test of their business web app, with pros, cons and recommendations.
Demo: https://fareedestate-demo.pages.dev/ (offline-first PWA on Cloudflare Pages; Manager and CEO demo logins
Final build (fix8-20261203) live on Netlify: https://fareedestate-demo-fixed.netlify.app/ ; demo data identical to pages.dev (seed pinned to 2 Dec 2026), print font fixed. Zip: deliverables/site-builds/Fareed-demo-FINAL-2026-12-03.zip
shown on its login page; cloud sync is off in the demo).

## Done so far (3 Dec 2026)
- **Round 1 audit**: [[Fareed-Website-Audit-2026-12-03]]. Covers first load, splash, login, every page, UI/branding,
  mobile, 20 bugs, pros and cons.
- **Round 2 deep feature test**: [[Fareed-Deep-Feature-Test-2026-12-03]]. Both roles; every filter, column, sort, page
  size, print, PDF, Excel, CSV and WhatsApp share; add/edit/delete/restore; Settings (14 sections); users and
  permissions; 29 more bugs.

## Fixed build (3 Dec 2026)
A corrected copy of the demo is ready in `source-mirror/fixed/` (build fix1-20261203), made by `source-mirror/tools/apply_fixes.py`; change list and what is still open in `source-mirror/FIXES.md`. Not yet uploaded to Cloudflare Pages.

## Top issues found (now fixed in the build)
1. Deleting a client leaves their deposits active and counted in totals, with no warning.
2. Project-wise report: "Remaining from buyers" + deposits exceeds the project value (Bahria Town).
3. Full-width charts are cut off when printed; every print footer shows "&amp;amp;".
4. Profile menu items are white on white (invisible), which hides My profile, password change and PIN.
5. Installment, commission and account-withdrawal WhatsApp shares send almost nothing, with no recipient.
6. Recent Transactions and report detail lists are unsorted; cheque deposits save without a cheque number.

## Strengths
Full permission grid, audit log, recycle bin with restore, change history, receipts and statements,
professional PDF export, WhatsApp receipts, dark mode, Pakistani number format, HTML safely escaped,
duplicate CNIC blocked.

## Open threads
- Not testable in the demo: cloud sync and conflicts, backup/restore, install/update.
- Test client "QA Test Client" and deposit DEP-2026-0001 are in the demo's Recycle bin (not deleted forever).
- Reports not yet sent to the client; the owner decides the format (page, Word or PDF).
