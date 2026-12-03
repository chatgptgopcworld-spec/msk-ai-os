# Studio 404 POS: product spec (v1 draft)

- Date: 2026-12-03
- Basis: four audit rounds plus a read-only UI/UX walk-through of the reference POS (logged-in trial).
- Rule: same **features and workflows** a Pakistani shop expects. Our own name, logo, colours, icons, layout
  details and code. No reference files, images, text or styles are reused.

## 1. Look and feel (our own)
- Brand: **Studio 404 POS**. Primary indigo `#4338CA`, accent cyan `#06B6D4`, success `#059669`,
  danger `#E11D48`, warning `#D97706`, ink `#0F172A`, surface `#F8FAFC`.
- Line icons (inline SVG), no emoji in menus. System font stack; Noto Nastaliq/Naskh only for Urdu.
- Rounded 14 px cards, soft shadow, 8 px spacing grid, numbers in tabular figures, lakh grouping (1,25,000).
- Light and dark theme. English and Urdu (RTL) from v1; more languages later.
- Layout: collapsible left sidebar (sections: Selling, Stock & Purchases, Money, Team & Settings), top bar
  (branch, date, language, notifications, profile), page header with breadcrumb + primary action.
- Mobile: sidebar becomes a drawer; POS switches to products / cart tabs.

## 2. Modules and screens
| Section | Screens |
|---|---|
| Dashboard | Quick actions (POS, Recent sales, Products, Expenses, Close day); greeting + today's sales; KPI cards (this month, cash in hand, udhar to collect, low stock, inactive); analytics tabs (sales per day, profit & loss, cash flow, udhar, busy hours & payments) with 7/30/90-day range; latest sales, udhar list, low stock list. |
| Selling | POS terminal; Recent sales; Estimates (quotation → sale); Sale orders; Delivery notes; Returns & exchange. |
| Parties | Customers & suppliers (one list, type filter, summary cards); Credit recovery; Payment reminders (WhatsApp text); Areas; Party ledger (khata). |
| Products | Products (search, barcode filter, bulk select, import CSV, count sheet, archived list); Categories; Brands; Units; Price lists (retail / wholesale); Shareable catalog page. |
| Stock | Stock levels; Reorder from supplier; Stock audit (count sheet); Adjustment; Write-off; Transfers between branches; Movement history (audit report). |
| Purchases | Receive purchase (supplier, invoice no, barcode scan, lines, payment, update cost); Purchase orders; Purchase returns. |
| Money | Chart of accounts; Bank accounts; Expenses; Day open / close (Z report); General journal (roznamcha) + daily book; Capital / investment & drawings; Cheques (in/out, clearing). |
| Reports | Today's report (WhatsApp share); Sales; Item-wise sales; Brand / category profit; Product, customer and bill profit; Purchases; Stock valuation; Slow & dead stock; Expiry; Staff performance; Trial balance; Balance sheet; General ledger; Receivable / payable aging; Cash flow; Payments made; Day close history; Tax summary. |
| Team | Employees; Attendance; Payroll; Advances. Roles: Owner, Manager, Cashier with permission toggles. |
| Settings | Shop (name, logo, phone, address, currency, invoice prefix, tax, timezone); Receipt (58/80 mm, A4, fields to show, footer); Payment methods (cash, card, bank, JazzCash, Easypaisa, cheque, udhar); Branches; Features on/off; Languages; Theme; Label printing; Backup / restore. |

## 3. POS terminal (most-used screen)
- Left: search / barcode (Enter adds), category and brand chips, retail ↔ wholesale price switch, quick item
  (no product record), product grid with stock badge; **out-of-stock items shown greyed with a badge**.
- Right: cart with qty steppers, line price edit, line discount; actions Return, Exchange, Hold, Held bills,
  Receive payment.
- Footer: subtotal, tax, order discount (**capped at subtotal**), total; customer search + quick add with
  previous balance; payment method; split payment; sale date; received → change; Checkout (F9) and
  Checkout + print (F12).
- Receipt saves and prints **received and change**; year in the date; footer from settings only.

## 4. Accounting rules (fixes from the audit)
- Every money action posts one balanced journal voucher. Cancel / return posts a **reversal**; vouchers are never
  deleted (no number gaps).
- Day open posts the counted float so books and drawer agree; day close posts only the difference.
- Cash expenses blocked when cash in hand is short (with a clear message), and before the day is opened
  (setting).
- Discount, quantity and price inputs validated inline with messages, never silently blank.
- Soft delete (archive) for products and parties; history kept.

## 5. Tech plan
- v1: installable web app (PWA) on Netlify, data in the browser (IndexedDB) with backup / restore, works offline.
- v2 (if multi-device needed): Supabase (Postgres + auth) behind the same screens: logins, branches, roles,
  sync across PCs and phones.
- Printing: browser print with 58/80 mm and A4 templates.

## 6. Build order
1. Shell, theme, language switch, dashboard. 2. Products, categories, units, stock. 3. POS + receipts.
4. Parties + khata + payments. 5. Purchases + suppliers. 6. Expenses, day open/close, journal, cheques,
capital. 7. Reports. 8. HR. 9. Settings, branches, roles, backup.
