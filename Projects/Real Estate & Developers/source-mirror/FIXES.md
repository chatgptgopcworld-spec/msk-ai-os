# Fareed demo: fixed build `fix8-20261203`

- **What this is:** a corrected copy of https://fareedestate-demo.pages.dev/, built from the live files.
  - `original/` is the untouched download.
  - `fixed/` is the patched site, ready to upload.
  - `tools/apply_fixes.py` makes `fixed/` from `original/`. Every fix is a named, exact text replacement, and the script stops if any fix doesn't match.
- **Preview locally:** the `fareed-fixed` server in `.claude/launch.json` serves `fixed/` at http://localhost:5190
- **Upload:** upload the contents of `fixed/` to Cloudflare Pages (the same project, or a new one such as `fareedestate-demo-v2`). The service worker version was bumped, so browsers that already opened the old demo pick up the new files.

## Fixed (44 code fixes plus CSS)

### Print and export
- The print footer no longer shows "&amp;amp;".
- Full-width charts print completely (SVG gets a viewBox).
- The 80 mm thermal receipt has a one-column header and no page footer.
- The CEO Portfolio print includes the CEO photo.
- The client statement shows the cheque/reference no. and the statement date.
- **Excel:**
  - dates are real Excel dates (dd mmm yyyy), so they sort and filter correctly
  - amounts use the Pakistani lakh grouping (12,50,000), with no trailing dot

### Dashboard and reports
- Recent Transactions are sorted by date, newest first.
- The axes on count charts use whole numbers (0, 2, 4, 6, 8).
- The KPI chip says "this month vs last".
- Module-report detailed lists are sorted by date.
- **Project-wise "Remaining from buyers"** = price of sold or booked units minus the money received for each unit (it can no longer exceed the project value).

### Data safety
- **A client, agent or property that other records still use can't be deleted.** A message says how many records are linked.
- Cheque, Bank Transfer and Pay Order deposits need a reference no., and Project is required.

### Lists
- Installments: overdue first, then the nearest due date.
- Account Portfolio has an "Account holder" (client) column and filter.

### WhatsApp
- Receipts, vouchers, installments and commissions go to the right number (client's or agent's, including the portfolio holder for account withdrawals).
- Installment and commission shares now carry the full details (client, amount, due date, status, with an overdue check).
- On desktop, the PDF is downloaded so it can be attached, and a message says so.

### Login and UI
- The account-menu items are visible (My profile, Settings, Lock app).
- A demo card clears the old login error.
- After login the app opens the Dashboard.
- The splash and CEO-welcome animations have soft edges (no square box).
- The login tagline sits on a dark fade, so it can be read.
- The header logo and the small tagline line are larger.
- Notification dates use the app's format.
- Identical toasts don't stack.

### Audit, recycle bin, history
- The audit log shows readable old/new values, capitalised action names and readable section names.
- The Recycle bin shows who deleted by name. "Delete forever" names the record.
- Change history shows money as Rs.

### Demo data
- Unique client and agent names.
- Realistic property mix (16 available / 9 booked / 17 sold).
- Deposits are linked to the client's own property.
- Portfolio accounts have holders.
- Expense vouchers are numbered DEMO-EXP-0001…
- "Received by / Approved by" is an existing user (Demo Manager).

## Not changed (needs the original source code or a decision)
- Date boxes show mm/dd/yyyy. That's the browser's own date picker. Changing it needs a custom date picker.
- No Expenses KPI on the dashboard. The monthly chart shows the current year even on "All time". Recent Transactions ignores the period filter.
- The CEO (view-only) Settings fields still look editable (they are locked).
- Escape doesn't close the Filters panel. New members still get "View" on every module by default.
- Installment totals can differ by Re 1 (rounding when the price is split).
- Demo usernames/passwords are still shown on the login page on purpose (it's a demo). Remove them for the real launch.

## Corrections to the audit reports
- The browser-tab icon *is* the Fareed logo (`assets/favicon.png`). The orange arrow seen during testing came from the testing browser extension, not the site.
- The CSV export *does* include a UTF-8 BOM.
