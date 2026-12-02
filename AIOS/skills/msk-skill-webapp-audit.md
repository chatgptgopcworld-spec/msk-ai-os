---
type: skill
skill: webapp-audit
system: Projects
trigger: a client or owner wants a web app / site analysed, bug-tested, fixed and redeployed (pros, cons, UI, prints, exports, shares)
schedule: none
inputs: the site URL (demo or one the owner names), demo logins (sign-in cards, never real passwords), the owner's goal
outputs: project folder, two audit reports, a patched build with a fixes list, original + final zips, a live demo link
updated: 2026-12-03
---
# Audit, bug-test, fix and redeploy a web app

Built from the Fareed Real Estate project (Dec 2026, [[fre-hot]]). Works for any web app or PWA,
including ones where you only have the deployed files (minified bundle) and no source code.

## 0. Set up (before touching the site)
1. Make the project home with [[msk-skill-new-project]]: `Projects/<Client>/` with `CLAUDE.md`,
   `wiki/<px>-hot.md`, `<px>-index.md`, `<px>-log.md`, `raw/`, `deliverables/audits/`.
2. Write these rules into the project's `CLAUDE.md`:
   - Test only the demo or a site the owner names.
   - Use the site's own demo sign-in cards. Never type real passwords; keep demo passwords out of reports.
   - Leave the demo as found: test records go to the Recycle bin, and settings are set back.
     Never run "Reset all data" or "Delete forever" without the owner's go-ahead.
   - Read exports in memory; download files only with the owner's yes.
   - Outward actions (sending reports, WhatsApp, email, publishing) need the owner's go-ahead.
3. Ask which browser to use: the owner's Chrome (Claude in Chrome) or the built-in browser.
   Always work in your **own new tab**. The owner may click in a shared tab; if they do, open another.

## 1. Round 1: first look (report 1)
Go through the site as a new visitor and note everything, with a severity for each finding:
- First load, splash/screensaver, animations (smooth? square boxes behind 3D?), load time.
- Login page: cards, errors, error clearing, lock screen, "remember me".
- Look and feel: colours, contrast, logo sizes, fonts, spacing, dark/light, mobile width (375 px),
  tablet (768 px), desktop.
- Console errors, network failures (404s), manifest/favicon, service worker, offline mode.
Write `deliverables/audits/<Client>-Website-Audit-<date>.md`: summary, pros, cons, bugs
(numbered, severity, where, steps, expected vs actual), UI notes, recommendations.

## 2. Round 2: deep feature test, every role (report 2)
Log in as **each role** (e.g. Manager, CEO/view-only) and test every module:
- Every list: search, filters, sort, column picker, pagination, totals, empty states, Escape key.
- Every form: required fields, validation, dates, money formats (lakh grouping), duplicates,
  HTML in inputs (`<b>Test</b>` must not render), edit, delete, restore from the Recycle bin.
- Data safety: can a record that others use be deleted? Are the audit log and change history readable?
- Permissions: can the view-only role change anything? What does a new member get by default?
- Dashboard and reports: KPIs add up, period filters apply everywhere, charts and axes, per-period totals.
- **Prints (every Print button):** capture the print document instead of opening the dialog,
  then view it at A4 width (794 px). Check the header, logo, footer, page numbers, totals, charts cut off,
  thermal 80 mm layout, and escaped text such as `&amp;amp;`.
- **Exports:** CSV (BOM, separators), Excel (real dates, number formats), PDF.
- **Shares** (WhatsApp, email): right phone number, full details, what happens on desktop.
Write `deliverables/audits/<Client>-Deep-Feature-Test-<date>.md` with the same structure.

### Capture tools (run with the browser's JavaScript tool)
Print hook: many apps print through a hidden iframe. Some expose a print callback such as `window.__onPrint`;
use it if it exists, otherwise use this hook:
```js
window.__html=[];const d=Object.getOwnPropertyDescriptor(HTMLIFrameElement.prototype,'contentWindow');
Object.defineProperty(HTMLIFrameElement.prototype,'contentWindow',{get(){const w=d.get.call(this);
 if(w&&!w.__h){w.__h=1;w.print=()=>__html.push(w.document.documentElement.outerHTML)}return w}});
window.print=()=>__html.push(document.documentElement.outerHTML);
```
Export hook: wrap `URL.createObjectURL` and read the Blob's text, or watch for anchor `download` clicks.
Print every report: loop over the visible "Print" buttons → menu item "Print all" → read the title and row count of each captured document.

## 3. Save the original before changing anything
Download every file the site serves into `source-mirror/original/`:
`index.html`, the JS/CSS bundles, chunks, fonts, assets, `sw.js` and the manifest.
Take the file list from the service-worker precache and from the network requests.
Zip it as `deliverables/site-builds/<Client>-ORIGINAL-live-<date>.zip`.

## 4. Fix (with no source code: patch the built files)
- Write `source-mirror/tools/apply_fixes.py`:
  1. It copies `original/` to `fixed/` and applies **named exact-string patches** with a match count,
     so the script stops if any patch doesn't match. Run it with `python -I`, then run `node --check`
     on every JS file.
  2. It adds helper functions and CSS at the end of the bundle.
  3. It sets one `BUILD` tag, e.g. `fix8-YYYYMMDD`.
- Keep `source-mirror/FIXES.md` with three lists: what was fixed, what was **not** changed and why,
  and corrections to the reports (findings that turned out wrong).
- Preview locally with a `python -m http.server` entry in `.claude/launch.json`. Retest every fix there.

### Traps we hit (check these every time)
1. **Service worker cache:** old SWs often serve assets cache-first and **ignore `?v=`**.
   - Give every changed file a per-build **file name** (`app-<tag>.js`, `chunk-…-<tag>.js`),
     update every reference (index.html, chunks, sw precache), and bump the SW version.
   - When testing, unregister the SW and clear caches.
2. **Print text blank in Chrome preview:** `print()` fired before the web font loaded. Fix it in two places:
   - In the print code, wait for `doc.fonts.load(...)` and `doc.fonts.ready`, with a time limit.
   - Add `font-display: swap` to the print `@font-face`.
3. **Demo data depends on the day it was seeded:** seeds are often generated relative to "today" in each browser,
   so two browsers show different data even on the same site.
   - To match a reference copy, pin the seed date and keep the seed code unchanged.
   - Compare **all** records by hashing them, not by a few counts:
     ```js
     key = collection + '|' + JSON.stringify(data, sortedKeysWithoutIds)
     ```
4. **Changing a local IndexedDB:** `deleteDatabase` is blocked while any tab has it open.
   Use a **new DB name** instead of deleting. Don't open a DB name in a probe before the app does:
   your probe would create it empty.
5. **Windows zips:** build zips with forward-slash paths in Python. Netlify rejects backslash paths.
6. Don't "improve" demo data unless asked. The owner may want it identical to what the client already saw.

## 5. Deploy and verify
- **Netlify Drop (owner's Chrome):**
  - First deploy: open `app.netlify.com/drop` and upload the zip with `file_upload`.
  - Later deploys: open Project → Deploys and upload into the drop zone.
  - New projects start **Private**, so the site returns 401. Click "Make public" (the owner's request is the go-ahead)
    and rename the site at the same time.
- **Cloudflare Pages:** `wrangler pages deploy`, but only if the account owns the project.
- **Verify the live site:**
  1. Check that the served index references the new build tag.
  2. Load the site in the owner's Chrome **without** clearing the cache, as a real visitor would.
  3. Log in, run the print loop, compare the data hash with the reference site, and check the console for errors.
- Tell the owner to open the **direct link**. Previews inside the Netlify dashboard can block print.
- Save the final build as `deliverables/site-builds/<Client>-FINAL-<date>.zip` and delete the intermediate zips you made.

## 6. Close out
- Log every round in `<px>-log.md`, rewrite `<px>-hot.md`, then commit and push ([[msk-skill-git-sync]]).
- Close every browser tab you opened.
- In the final message (owner's language, Roman Urdu if they write it), cover:
  - the cause and fix of each issue
  - what was checked
  - what was not checked
  - leftovers, e.g. test records left in the owner's browser

## Done when
- Both reports exist, `FIXES.md` is current, and the original and final zips are saved.
- The live link loads the final build, prints all work, and the data matches the reference.
- The wiki is logged and pushed.
