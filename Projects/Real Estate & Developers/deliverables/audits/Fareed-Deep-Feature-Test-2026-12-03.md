# Fareed Real Estate & Developers: Deep Feature Test (round 2)

- **Site:** https://fareedestate-demo.pages.dev/
- **Date:** 3 Dec 2026
- **Roles tested:** CEO (view only) and Manager (full control)
- **Companion to:** `Fareed-Website-Audit-2026-12-03.md` (first-pass audit)

**How print was studied:** every Print button builds a hidden print page and then opens Chrome's print dialog. I captured that print page just before the dialog opened and displayed it at A4 size, so the exact print design, `@page` rules, header and footer could be inspected. PDF exports were opened in Chrome's PDF viewer inside the page. Excel and CSV files were read in memory. Nothing was downloaded to disk.

**Test data:** I created one test client ("QA Test Client", CNIC 35202-0000000-1) and one test deposit (DEP-2026-0001, Rs 7,50,000). Both are now in the **Recycle bin** and were not permanently deleted. Device settings (dark mode, font) and the Print paper size were changed for testing and set back afterwards.

---

## A. Feature map (everything found)

### Global (header and shell)
- **Logo** goes to the Dashboard.
- **"Local mode" pill:** sync status ("Data is kept on this device only").
- **Search (Ctrl K):** searches every record. ✔
- **Notification bell:** overdue installments, large withdrawals, new users, and "Mark all as read".
- **Account menu:** My profile, Settings, Lock app (Ctrl L), Log out. *Three of these items are invisible (white on white).*
- **Quick add (+):** Deposit, Withdrawal, Client, Property.
- **Mobile:** bottom tab bar and a slide-in menu.

### My profile (per user)
- Change password (current, new, confirm, each with a show/hide eye button).
- Quick PIN (4–6 digits) to unlock on this device.
- **This device:**
  - Appearance: Light / Dark / Auto
  - 3D effects: Auto / High / Medium / Low / Off
  - Font size: Small / Medium / Large
  - Animation speed: Slow / Normal / Fast / Off
- All four tested and working. **Dark mode looks very good.** Large font works, and sidebar labels wrap onto two lines.
- **Correction to round 1:** the app *does* let users switch off 3D and animations and enlarge text. These options are hidden in My profile, which itself is hidden in the white-on-white menu.

### Lock app
- Shows an "App locked" screen with the CEO photo, a password field and "Switch user". ✔ Auto-lock after inactivity is set in Settings (10 minutes).

### Dashboard
- **Period filter:** All time / Today / This week / This month / This year / Custom (two date boxes).
- **7 KPI cards.** Clicking a card opens its module. Each card has its own Print button (prints the card's definition plus the last 6 months).
- **8 charts,** each with Download and Print buttons.
- Top 10 clients, Recent transactions, Upcoming and overdue installments.

### Every list page (Clients, Agents, Deposits, Withdrawals, Portfolio, Account Withdrawals, Commissions, Expenses, Properties, Installments, Audit log, Recycle bin)
- Search box (searches all records, not only the current page). ✔
- **Filters panel** with dropdowns and a From/To date. "Clear filters" works. ✔
- **Columns menu:** show or hide columns (hidden by default: WhatsApp, Email, CNIC, Reference no., Property, Added on, and others).
- **Sortable headers:** correct number sorting and `aria-sort`. ✔
- **Paging:** 10 / 25 / 50 / 100 / 250 per page, plus previous/next. ✔
- **Row checkboxes:** "Print selected (n)" and "Clear selection".
- **Print menu:** Print all (n) / Print selected (n).
- **Export menu:** PDF, Excel (.xlsx), CSV.
- A **Total row** on money tables.
- Friendly empty state: "Nothing matches your search. Try a different word or clear the filters." ✔

**Filters per module:**

| Module | Filters |
|---|---|
| Clients (34) | Assigned agent, date range |
| Agents (7) | Type (Agent/Dealer/Staff), Status, date range |
| Business Deposits (181) | Client, Payment method, Project, date range |
| Withdrawals (28) | Client, Payment method, Project, date range |
| Account Portfolio (16) | Status (Active/Matured/Closed), date range |
| Account Withdrawals (12) | Portfolio account, Payment method, date range |
| Commissions (38) | Agent/dealer, Related client, Status (Pending/Paid), date range |
| Expenses (48) | Category (8), Payment method, date range |
| Properties (42) | Project, Type, Status, Owner, Agent, date range |
| Installments (108) | Property, Client, Status (Paid/Unpaid/Overdue), date range |
| Audit log | Action, Who, Section, date range |

### Detail pages and their actions
| Record | Buttons |
|---|---|
| Deposit | Receipt, Edit, More (Print, Export PDF, Share on WhatsApp, Delete), Change history |
| Withdrawal | Voucher, Edit, More |
| Client | Edit, More. Tabs: Ledger, Deposits, Withdrawals, Properties, Installments, Commissions, Details. Plus Print statement, Statement PDF, Share statement, Change history |
| Agent | Statement, PDF. Tabs: Commissions, Properties, Clients. Plus Add commission |
| Property | Edit, More, **Create plan** (installment schedule), Add installment, installment table |
| Installment | Edit, More, **Mark as paid** |
| Portfolio account | Edit, More, New withdrawal, withdrawals table |
| Commission | Edit, More (**no "Mark as paid" button**, unlike installments) |

### Reports center
- **Period:** Today / This week / This month (default) / This year / All time / Custom range.
- **Tabs:**
  - Profit summary
  - Module reports (any module, grouped Daily / Monthly / Yearly, plus a detailed list)
  - Client-wise
  - Agent-wise
  - Project-wise
  - Dues
  - Expenses (by category)
- Each tab has Columns, Print and Export.

### Users & permissions (Manager only)
- **Add member:** photo, name, role title, username, email (for cloud login), phone, Active switch, temporary password (must be changed at first login).
- **Permission grid:** 12 modules × View / Add / Edit / Delete / Print / Export, with presets: Accountant, Sales Agent, Viewer, No access.

### CEO Portfolio
- View: hero, stats, message, vision, mission, values.
- **Edit page:**
  - profile, message, vision, mission, values
  - Achievements, Career milestones, Projects completed, Awards (all empty)
  - photo gallery
  - contact details
- Print and Export PDF.

### Settings (Manager can edit; CEO can only view)
| Section | Contents |
|---|---|
| Company | Logo, name, tagline, phone, WhatsApp, email, address, receipt footer |
| Theme & colors | Light/Dark/Auto, 3D, font, animation, language (English only), primary/secondary/accent colours, colour per dashboard card, ready palettes (Fareed Blue, Royal Navy, Sky Glass, Ocean Teal, Emerald, Royal Purple, …) |
| Dashboard | Rename each KPI card |
| Dropdown lists | Add your own payment methods, expense categories, and so on |
| Custom fields | Extra fields for Clients, Properties, Deposits, Withdrawals, Account Withdrawals |
| Receipt numbers | Format and starting number: DEP-{YYYY}-{####}, WD-…, PA-{####} from 1001, AW-…, EXP-… |
| Regional & security | Currency symbol, number grouping (Pakistani 12,50,000), decimals, date format, auto-lock minutes, large-withdrawal alert (Rs 5,00,000), installment reminder days |
| Print | Paper size: A4 / Letter / **Thermal receipt 80mm**, footer text |
| Backup & restore | Download backup, encrypted backup, restore from file, automatic daily backup on the device (last 7 kept) |
| Cloud sync | *Turned off in the demo* ("The real app syncs between Manager, CEO and staff devices") |
| Data | Clear demo data, Reset all data |
| About & install | Install app, Check for updates, Protect storage |

---

## B. Print and export study

### B1. Common print letterhead (all prints)
- Black-and-white (grayscale) logo, company name, address and phone on the left. "Printed: date, time" and "By: user name" on the right. A thick black rule below.
- `@page`: A4, margins 14/12/16 mm. Footer on the bottom left with the company line, and **"Page X of Y" on the bottom right**. ✔
- Font: Poppins, 9.5 pt body.
- **BUG:** the footer text is HTML-escaped inside CSS, so every printed page footer reads **"Fareed Real Estate &amp;amp; Developers | Trust | Security | Profit"**.

### B2. Each print type
| Print | Layout | Verdict |
|---|---|---|
| **KPI card print** | Title, period, total, "How it is calculated", last-6-months table | ✔ Very good idea, clear |
| **Chart print** | Letterhead, title, the chart only | ❌ **Full-width charts get cut off.** The chart SVG keeps the screen width (1366 px) with no `viewBox`, so only the top-left part fits on A4. Half-width charts (655 px) print fully. No data table and no period label under the chart. |
| **Table print (Print all / Print selected)** | A4 portrait, bordered table, header row repeats, Total row | ✔ Good |
| **Deposit receipt (A4)** | "Payment Receipt": receipt no., date, received from, CNIC, method, project, property, received by, big boxed amount, amount in words, customer and authorised signature lines, footer text | ✔ Professional. ⚠ One small receipt uses a full A4 page, and there are no customer/office copies on one sheet. |
| **Deposit receipt (Thermal 80mm)** | Same layout squeezed into 80 mm | ❌ **Not designed for thermal.** The two-column header makes the address wrap over 9 lines, the logo is tiny, and "Printed/By" is cramped at the side. |
| **Client statement** | Client block (name, father, CNIC, phone, address, balance), ledger with Credit/Debit/running Balance, totals, Prepared/Checked/Approved signatures | ✔ Good. ⚠ No statement period, and the cheque/reference number is not shown (only "Cheque"). |
| **Report print** (e.g. Business Deposits yearly) | Title with period, grouped table, Total | ✔ |
| **CEO Portfolio print** | Name/title, message, vision & mission, values, company at a glance, contact | ✔ Clean. ⚠ **The CEO photo is not printed**, which is odd for a "portfolio". The gallery and achievements are not included either. |

### B3. Exports
| Export | Findings |
|---|---|
| **PDF** (real generated file, ~59 KB for 181 rows) | **Landscape A4**, **colour** logo, company header, title with record count, header row repeated on every page, Total on the last page, correct footer (no &amp; bug here), "Page 1 of 7". ✔ Best output in the app. ⚠ Page 1 holds only about 21 rows (big blank space). PDF is colour/landscape while Print is grey/portrait, so the two don't match. |
| **Excel (.xlsx)** | Title rows (company, "Business Deposits (181 records)", "Printed … by …"), frozen header, AutoFilter, set column widths, Total row. ✔ **But:** (1) **dates are saved as text** ("01 Dec 2026"), so Excel can't sort or filter them as dates; (2) amount format `#,##0.##` shows a **trailing dot** in Excel ("1,040,000."); (3) it uses Western 1,040,000 grouping, not Pakistani 10,40,000. |
| **CSV** | All rows (not just the visible page), visible columns only, raw numbers, Total row. ⚠ No UTF-8 BOM, so Urdu names would break when opened in Excel. ⚠ The "Total" line inside the CSV breaks re-importing and sums in Excel. |
| **WhatsApp share (receipt)** | Opens `wa.me/92…` with the client's number and a neat text receipt (company, receipt no., date, client, CNIC, method, reference, received by, amount). Correctly encoded. ✔ |

### B4. WhatsApp sharing (every share button tested)
Tested with the link intercepted. Nothing was sent to anyone.

| Where | Who it goes to | Message content | Verdict |
|---|---|---|---|
| Deposit → Share on WhatsApp | Client's own number (03… converted to 92…) | Full receipt: company, receipt no., date, client, CNIC, method, reference, received by, amount | ✔ Good |
| Withdrawal → Share on WhatsApp | Client's number | Full voucher: voucher no., date, paid to, CNIC, method, reason, approved by, amount | ✔ Good |
| Account Withdrawal → Share on WhatsApp | **No number** (`wa.me/` is empty, so the user must pick a contact by hand) | Voucher no., date, portfolio account, method, reason, approved by, amount. **The account owner's name is missing.** | ⚠ |
| Installment → Share on WhatsApp | **No number** | **Only "Installment: Lake City \| H-119 #12".** No client, amount, due date or status. | ❌ Useless as a payment reminder, which is exactly what it would be used for |
| Commission → Share on WhatsApp | **No number** (the agent's phone isn't used) | **Only "Commission: Asif Malik \| Bahria Orchard H-137".** No amount, status or date. | ❌ |
| Client → Share statement (phone / modern browser) | System share sheet (WhatsApp, email and so on) | **Attaches the statement PDF** (Statement_<name>.pdf, about 23 KB) plus a summary text: total deposits, withdrawals, balance | ✔ Very good |
| Client → Share statement (browser without the share menu, e.g. desktop) | Client's number via `wa.me` | **Text summary only. The PDF is NOT attached,** and the user is not told so. | ⚠ The user thinks the statement was sent |

**WhatsApp bugs to add to the list:**
- **(High)** The installment share sends almost nothing. It should include client, amount due, due date, status, and maybe a polite reminder line.
- **(Medium)** The commission share is just as empty, and doesn't use the agent's phone number.
- **(Medium)** Account Withdrawal, Installment and Commission shares open WhatsApp with no recipient. They should use the client's or agent's saved number.
- **(Low)** On desktop, "Share statement" falls back to text only, with no message that the PDF wasn't attached. Show "Download the PDF and attach it", or download it automatically.
- Nothing is recorded in the audit log or change history when something is shared (useful for proving a reminder was sent).

---

## C. Functional test results

### Works correctly ✔
- **Login:** empty-field validation. Demo cards fill the form. Lock and unlock, Switch user, Log out.
- **Role control:** the CEO can't add, edit or delete, and has no Users or Recycle bin. In Settings the fields are locked.
- **Dashboard period filter** changes all KPIs and charts. ("This week" > "This month" is correct, because the week started in November.)
- **Search** by name, receipt no. and formatted amount. Filters combine correctly. Sorting is correct. Paging and 250-per-page work.
- **Add client:**
  - required-field validation
  - invalid phone and email are caught
  - the CNIC field accepts digits only
  - **a duplicate CNIC is blocked** ("Another client already has this CNIC")
- **HTML in names is safely escaped** on screen, in prints and in WhatsApp text (no code injection).
- **Add deposit:** auto receipt number. The amount field strips letters and minus signs. Amount in words is shown.
- **Edit:** the change history shows "amount: 500 → 750000, reference: – → CHQ-TEST-1" with who and when.
- **Delete:** confirmation, move to Recycle bin, Undo toast, Restore works. "Delete forever" asks "This cannot be undone".
- **Installment counts:** Overdue 11 + Unpaid 63 + Paid 34 = 108. ✔
- **Create installment plan** shows a live preview ("12 installments of about Rs 12,70,833 from 03 Jan 2027 to 03 Dec 2027").

### New bugs found in round 2
| # | Severity | Bug | Detail |
|---|---|---|---|
| 1 | **High** | **Deleting a client leaves their money records active** | Deleted the test client with Rs 7,50,000 deposit. The deposit stayed in Business Deposits (182 records) and in the Dashboard total (Rs 24,27,25,000), still showing the deleted client's name. There was no warning that the client had transactions. |
| 2 | **High** | **Project-wise report: "Remaining from buyers" is impossible** | Bahria Town: price value Rs 15.51 Cr, deposits Rs 7.08 Cr, remaining Rs 11.35 Cr. Deposits plus remaining (18.43 Cr) exceed the project's total value. The calculation needs review. |
| 3 | **High** | **Chart prints are cut off** | Full-width charts (Monthly Deposits vs Withdrawals) print only partially (SVG without viewBox). |
| 4 | Medium | **Print footer shows "&amp;amp;"** | Every printed page: "Fareed Real Estate &amp;amp; Developers". |
| 5 | Medium | **Module report detailed list is unsorted** | Dates appear random (31 Jan, 16 Mar, 08 Nov, 02 Oct, 15 Aug, …). Same problem as Recent Transactions. |
| 6 | Medium | **Y-axis labels wrong on count charts** | "Clients Added per Month" axis reads 0, 1, 3, 4, 5 (no 2). The ticks 1.25, 2.5 and 3.75 are rounded. |
| 7 | Medium | **Thermal 80 mm receipt layout broken** | The A4 header is squeezed into 80 mm. |
| 8 | Medium | **Excel export:** dates stored as text, trailing dot in amounts | See B3. |
| 9 | Medium | **Cheque/bank deposit saves without a reference number** | Payment method "Cheque" accepted an empty cheque number. Project and property are optional too, so deposits can be missing from project reports. |
| 10 | Medium | **Login lands on the previous user's last page** | Confirmed again: after the CEO, the Manager landed on "My profile". |
| 11 | Low | **Installment totals off by Re 1** | Overdue + Unpaid + Paid = Rs 9,92,40,001, but Total shows Rs 9,92,40,000 (rounding when the price is split into instalments). |
| 12 | Low | **Duplicate client names in filters** | "Imran Bhatti", "Nadia Iqbal" and "Sadia Awan" each appear twice in the Client filter with no way to tell them apart (show CNIC or father's name). |
| 13 | Low | **Date boxes use US format** | Custom period, filters and "First due date" show mm/dd/yyyy ("01/03/2027" = 3 Jan), while the app shows "03 Jan 2027". This is confusing in Pakistan. |
| 14 | Low | **Dashboard monthly chart ignores "All time"** | It shows Jan–Dec 2026 only. The Dec 2025 deposits (Rs 1.22 Cr) are missing from the chart. |
| 15 | Low | **Trend chips don't change with the period filter** | They always say "vs last month" with the same %. |
| 16 | Low | **Recent Transactions ignores the period filter** | The same list shows for Today, Week and so on. |
| 17 | Low | **Audit log filter values are raw code words** | "ceoProfile", "create", "login". |
| 18 | Low | **Recycle bin "Deleted by" shows the username** | "manager" instead of "Demo Manager". "Delete forever" doesn't name the record. |
| 19 | Low | **Change history shows raw numbers** | "500 → 750000" instead of "Rs. 500 → Rs. 7,50,000". |
| 20 | Low | **Avatar initials use symbols** | A name starting "QA <b>…" gives the avatar "Q<". |
| 21 | Low | **Escape doesn't close the Filters panel** | — |
| 22 | Low | **New member gets "View" on every module by default** | Better to start with nothing ticked (least privilege). |
| 23 | Low | **Commissions have no "Mark as paid" button** | Installments do. You have to edit the commission instead. |
| 24 | Low | **Installment plan can be created on an "Available" property with no buyer** | — |
| 25 | Info | **Export menu has no "Export selected"** | Only Print has a "selected" option. |
| 26 | **High** | **Installment WhatsApp share is nearly empty** | Sends only "Installment: Lake City \| H-119 #12", with no number, amount or due date (see B4). |
| 27 | Medium | **Commission WhatsApp share is nearly empty, with no recipient** | See B4. |
| 28 | Medium | **Account Withdrawal / Installment / Commission shares have no phone number** | `wa.me/` opens with no recipient. |
| 29 | Low | **Desktop "Share statement" silently drops the PDF** | Text only, and the user isn't told. |

### Corrections to round 1
- **Eye (show password) button:** it does have the accessible name "Show password". Remove that item.
- **Commission by Agent shows 6 of 7 agents:** *not a bug.* Adnan Hashmi has no commission records.
- **No reduce-motion option:** partly wrong. **My profile → This device** has 3D effects Off and Animation speed Off, but users won't find them because the menu items are invisible.

---

## D. Overall verdict
The app is feature-rich and well built:
- full permission system, audit trail, recycle bin with restore
- receipts, statements, WhatsApp sharing
- three export formats, themes and dark mode
- Pakistani number formatting, offline mode and PWA install

Most problems are **finishing issues**:
- print and export polish
- sorting
- date formats
- a few wrong calculations

The items to fix **before a real client uses it for money** are:
1. Deleting a client must handle or block their transactions (bug C-1).
2. Fix the Project-wise "Remaining from buyers" calculation (C-2).
3. Fix chart printing and the "&amp;" footer (C-3, C-4).
4. Require a reference number for cheque and bank payments, and make Project required (C-9).
5. Fix the invisible account-menu items (round 1, bug 1), so users can reach My profile, the password change and the PIN.

*Not testable in the demo:* cloud sync between devices, conflict handling, encrypted backup and restore, install/update, and the real Excel file opening in Microsoft Excel. I didn't run backup/restore or "Reset all data", to keep the demo data intact.
