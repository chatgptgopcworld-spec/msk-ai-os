# POS App: log

## 2026-12-03
- Round 1 first look (dashboard: 1.6 s load, no errors) and round 2 flow test (product → stock → POS sale → receipt print → KPIs → cancel). Reports in `deliverables/audits/`.
- Round 3 full feature test: 51 pages crawled, all POST forms validated empty, all exports read in memory, print pages, 9 languages, POS edge cases, header/profile/settings. Report `POSApp-Full-Feature-Test-2026-12-03.md`.
- Round 4 (owner yes): expense, day open/close, unbalanced journal. New bugs B23-B27 in the full report.
- PrintBridge (Windows zip) static analysis: local HTTP 127.0.0.1:17777, unsigned, no cloud, origin allowlist <vendor-site> + pakbilling.com, no pairing token. Report POSApp-PrintBridge-Analysis-2026-12-03.md.
- **Studio 404 POS (own app) built** in `studio404-app/`: real data engine `db.js` (double-entry, 19 checks pass), all 54 pages on live data (`live.js`), POS terminal (`pos.js`), receipts/A4/labels/Z report (`print.js`), installable PWA with install banner (`pwa.js`, `sw.js`, manifest). New blue tag logo and colour scheme.
- Print system (`docs.js`, own code; ideas only from the Fareed app): Settings → Print templates, common letterhead, Print all/selected, real PDF (jsPDF) and Excel (.xlsx, real dates, Pakistani grouping) on every list, dashboard card and chart prints, page numbers, 80mm stacked layout. Sale receipts end with Urdu "آپ کی تشریف آوری کا شکریہ" in Nastaleeq.
- **Studio 404 PrintBridge** (`printbridge/`, .NET 10 tray app): 127.0.0.1:17788, 6-digit pairing code, origin check, raw ESC/POS, printer auto-pick, start-with-Windows (asks), Urdu line sent as picture. Tested status/pairing/CORS; no paper print yet. Exe zip 46 MB, not on Netlify (over upload limit).
- Dummy-data test on the new app only: sales (cash/udhar/hold/return/cancel), purchase, expense, day close variance, cheque, backup/restore; books balance to zero.
- Deployed **privately** via Netlify Drop: https://joyful-choux-6f05a8.netlify.app/ (not public yet). Site zip `deliverables/site-builds/Studio404-POS-site-2026-12-03.zip`.
