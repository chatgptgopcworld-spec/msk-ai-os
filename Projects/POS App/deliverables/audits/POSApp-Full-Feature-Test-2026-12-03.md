# POS App: full feature test (round 3)

- Date: 2026-12-03 · URL: https://<vendor-site> · trial shop "Madina Spray Centre" · role: owner only
- Browser: owner's Chrome, own tab. Builds on round 1 (`POSApp-Website-Audit-2026-12-03.md`) and
  round 2 (`POSApp-Deep-Feature-Test-2026-12-03.md`).
- How: every menu page loaded and scanned, every POST form submitted empty (server validation),
  every PDF/CSV/Excel export downloaded in memory, every print page fetched, 9 languages switched across
  10 pages, POS edge cases clicked by hand, header/hamburger/account menu/profile clicked by hand.

## 1. Coverage per module

| Module | Pages | What was checked | Result |
|---|---|---|---|
| Dashboard | 1 | KPIs before/after a sale, analytics tabs, banners | OK (see B5) |
| POS | 1 | add by code, qty +, qty > stock, negative qty, discount > total, Udhar without customer, Udhar paid-now dialog, cash change, checkout, receipt preview + print, clear cart | B1, B2, B9, B10, B11 |
| Sales | Recent sales, Estimates, Sale orders, Delivery notes | list, filters, Actions menu, cancel sale, invoice PDF, list PDF, empty forms | OK; B12 (load-sheet 403) |
| Customers / Suppliers | Parties, Credit recovery, Payment reminders, Areas, Party report | empty-form validation, CSV, PDF (customers vs suppliers differ), "Excel" | OK; B13 |
| Products | Products, Categories, Brands, Units, WhatsApp catalog | add product, HTML escaping, delete dialog, price-list print, label print page | B3, B4, B7 |
| Stock | Stock, Reorder, Audit report, Returns, Transfers, Adjustment, Stock audit, Write-off | stock adjustment, empty write-off validation, Excel/print | OK; B13 |
| Purchases | Purchases, Purchase orders, Purchase returns | empty-form validation (pay), PDF | OK |
| Accounts | Chart of accounts, Bank accounts | page loads, account list | B14 (accounts not translated) |
| Expenses | 1 | page, CSV, account list | OK |
| Day open / close | 1 | page and steps text | OK (not run: would post to the books) |
| General Roznamcha | Journal, Daily | entries from stock adjustment, CSV/PDF | B14 |
| Investment | 1 | 4 forms validated (entry, accounts, shares, distribute) | OK |
| Cheques | 1 | 2 forms validated | OK |
| Reports | Reports hub, Today's report, Sales, Profit, Stock, Staff performance | PDF, CSV, print A4/thermal pages | B13, B15 |
| HR | Employees, Attendance, Salaries, Branches | pages, empty attendance submit | B16 |
| Settings | 12 tabs, one form of 153 fields | receipt options, dangerous buttons (none found) | B1 confirmed, B17 |
| Printer | 1 | PrintBridge page | B18 |
| Header | hamburger, language, bell, account menu | all clicked | OK |
| Profile | name/email, password, login history | page | B19 |

All 51 menu pages return HTTP 200, no server errors, no console errors. Every POST form answers
422 with field names when sent empty (good server-side validation).

## 2. Bugs and findings (new numbering, all rounds)

| # | Sev | Where | Finding |
|---|---|---|---|
| B1 | **High** | POS receipt | Received 130,000 / Change 5,000 on screen; receipt prints Paid 125,000 / Change 0. Setting "Paid and change" is ON, so the tendered cash is simply not saved. |
| B2 | Medium | POS | Products with 0 stock are hidden: "No records found", no out-of-stock badge. |
| B3 | Medium | Add product | Opening-stock input vanished after picking a Unit; product saved with stock 0 (retest by hand). |
| B4 | Medium | Products → Delete | Only "Delete product for good", which writes the remaining stock off as a loss. No soft delete. |
| B5 | Low | Dashboard | Low-stock card shows "0 / 1 products" while the panel says "Stock is fine". |
| B6 | Low | Receipt | Receipt language is Urdu while the UI is English; date 03/12 without year. |
| B7 | Low | Money format | Western grouping (100,000) instead of lakh (1,00,000). |
| B8 | Info | Receipt footer | "Software Design By <vendor-site> + WhatsApp number" on every customer receipt; settings only offer "Hide my logo from the POS App website", not this footer. |
| B9 | Medium | POS discount | Order discount 999,999 on a 125,000 bill is accepted: total becomes Rs 0 and Checkout stays enabled. No max-discount check or warning. |
| B10 | Low | POS Udhar dialog | "Udhar: amount paid now?" has no close button and Escape does not close it; it reopens when the discount is edited. |
| B11 | Low | POS qty | Typing −5 leaves the qty box blank while the line still counts 1; the field should snap back to 1 or show an error. (Qty above stock is blocked correctly with a toast.) |
| B12 | Medium | Sale orders | Load-sheet form posts to `/load-sheets/process` and the **owner** gets 403. Either a plan lock without a message, or a permission bug. |
| B13 | Low | Exports | Buttons named "Excel" / "Download Excel" return a CSV (UTF-8 BOM, comma). Works in Excel, but it is not .xlsx (no real dates/number formats). |
| B14 | Low | Translation | In Urdu (and other languages): chart-of-accounts names stay English ("5100 - Salaries & Wages", "Rent", "Utilities"…), journal narration stays English ("Stock adjustment: Physical count correction", "Inventory"), menu item "Sale orders" is untranslated, month names stay English. |
| B15 | Low | Print pages | Print pages auto-call `print()` and have no `font-display: swap`: if a web font is slow, Chrome can print blank text. Also "Print A4" and "Print thermal" on Today's report open the same page. |
| B16 | Low | HR attendance | Empty attendance submit returns 200 (page reload) instead of a validation error. |
| B17 | Low | Settings | One form with 153 fields, 433 KB page, 1.1 s load. Saving one tab saves all tabs; a stale tab can overwrite another tab's change. |
| B18 | Info | Printer | Setup asks the user to click "More info → Run anyway" on a Windows SmartScreen warning (unsigned PrintBridge). Signing the installer would remove a trust and support problem. |
| B19 | Low | Profile | No two-factor login option; no "log out other devices". Login history is shown (good). |
| B20 | Low | RTL header | In Urdu/Arabic the header date reads "Dec 2026 · 03:03 AM 03" (bidi order broken). |
| B21 | Low | Narrow screens | At 657 px the sidebar stays open and takes ~40 % of the width; the content is squeezed. POS itself adapts well. |
| B22 | Low | Accessibility | Inputs without labels on report filters (Stock report 4, Sales report 3, Staff 3, Profit 2, Stock audits 2, Write-off 3); sidebar labels start with emoji. |

### Round 4: records that post to the books (owner said yes)
Flow: cash in hand 0 → expense Rs 500 cash → day open with Rs 1,000 counted → day close with Rs 400 counted
→ unbalanced Roznamcha entry.

| # | Sev | Where | Finding |
|---|---|---|---|
| B23 | **High** | Day open → books | The Rs 1,000 counted at day open is never posted. After the close the drawer holds Rs 400, but the books (dashboard "Cash in hand") show **Rs −600**. Books and drawer are Rs 1,000 apart from day one. |
| B24 | Medium | Expenses | A cash expense is accepted when cash in hand is Rs 0; cash goes to Rs −500 with no warning. Also accepted before the day was opened. |
| B25 | Medium | Roznamcha | Voucher numbers have a gap (JV-000001, 000003, 000004): cancelling sale INV-000001 deleted its voucher JV-000002 instead of posting a reversal. Weak audit trail. |
| B26 | Low | Add Expense | "Cancel" goes to General Roznamcha (`/journal`), not back to Expenses. |
| B27 | Low | Manual journal | Unbalanced entry (Dr 100 / Cr 50) is rejected (good), but no message appears, only a red "Difference: 50"; the button shows "Processing…" briefly. |

Passed: expense posts a correct double entry (JV-000003, Rs 500/500) and escapes HTML in the narration;
day-close maths is right (opening 1,000 − 500 = expected 500, counted 400, short −100 booked to 5900 as JV-000004);
a second close of the same day is blocked ("This day is already closed").

## 3. Translation results (9 languages × 10 pages)

| Language | Direction | Leftover English (main content) | Sidebar |
|---|---|---|---|
| اردو | RTL ✓ | 0–3 words per page (Expenses, Journal, Dashboard) | 1 item ("Sale orders") |
| Roman Urdu | LTR | many English words, as expected for Roman Urdu | mostly English |
| हिन्दी | LTR | 0–4 | 3 |
| العربية | RTL ✓ | 0–2 | 0 |
| پښتو / سنڌي / بلوچی | RTL ✓ | 0–3 | 0 |
| Español | LTR | 0–3 ("total", "stock") | 0 |

RTL mirroring (sidebar on the right, cards and tables flipped) works. The leftovers are the data-driven
strings in B14 (account names, journal text), not the interface.

## 4. What passed
- All pages load (200), no JS errors, no failed requests; pages answer in 0.2–0.5 s (Audit report 1.5 s, Settings 1.1 s).
- Server validation on every form; HTML in names is escaped in lists, POS, receipt and print pages.
- Udhar sale without a customer is blocked; qty above stock is blocked.
- All PDFs are real PDFs; CSVs carry a UTF-8 BOM (Urdu opens correctly in Excel).
- Cancel sale returns stock and reverses the dashboard.
- Pages refuse to load in a frame (clickjacking protection).
- Language switch is instant and per user; Settings has no "reset all data" button exposed.

## 5. Not tested (and why)
- **Records that post to the books, still untested:** investment, cheques, purchases, salaries (only
  empty-form validation). Expenses, day open/close and Roznamcha were tested in round 4.
- **Other roles** (cashier, view-only): needs a second login.
- **True mobile 375 px:** the Chrome window would not go below 657 px, and popups/iframes are blocked.
- **WhatsApp share / send buttons:** outward actions.
- **Offline POS, PrintBridge printing, Bluetooth printer, FBR integration:** need hardware or a live FBR account.
- **Every settings toggle one by one** (153 fields): only the receipt options were read.

## 6. Left in the trial shop
- Product `PRD-000001` "ZZ TEST <b>Spray</b> & Co", stock 1 (deleting it books a Rs 100,000 loss).
- Stock adjustment +1 in stock history and Roznamcha.
- Sale `INV-000001`, cancelled.
- Expense Rs 500 "ZZ TEST expense" (JV-000003); day 03 Dec opened (Rs 1,000) and closed (Rs 400, short 100, JV-000004).
  Cash in hand in the books now reads Rs −600.
- Language set back to English; sidebar labels set back to shown.
