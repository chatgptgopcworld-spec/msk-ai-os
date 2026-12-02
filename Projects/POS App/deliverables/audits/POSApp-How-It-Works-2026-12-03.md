# POS App: how the features connect (inferred)

- Date: 2026-12-03
- Basis: what the app showed during the four test rounds (screens, voucher numbers, account codes, error
  messages, network calls, form field names from 422 errors). **No source code was seen.** Everything here
  is an educated reconstruction: "seen" = observed in a test; "likely" = inferred from names and behaviour.

## 1. Stack

| Layer | What we saw |
|---|---|
| Server | Laravel (PHP): `/livewire-…/update` POST calls, 422 JSON errors with field names, `_token` CSRF fields, Blade-rendered pages. |
| UI | Server-rendered Blade + **Livewire** components (POS, product dialog), Alpine-style `x-on:` handlers, jQuery + Select2 for searchable dropdowns, Vite build (`/build/assets/*-hash.js`). Font Nunito Sans; Noto Naskh Arabic for Urdu/Arabic/Pashto/Sindhi/Balochi. |
| Offline/PWA | `manifest.webmanifest`, service worker (`registerPosServiceWorker`), `probeOnline`, offline POS with catalog sync (`/pos/catalog?limit=80&q=`). |
| Printing | In-browser iframe print (receipt rendered to HTML, also `renderReceiptToMonoBitmap` for raw thermal), plus the local PrintBridge on `127.0.0.1:17777`. |
| Multi-tenant | Every page is scoped to a shop ("Madina Spray Centre") and a branch ("Main Branch"); likely `shop_id` + `branch_id` on every table. |

## 2. Core data (likely tables)

`shops`, `branches`, `users` (+ roles/permissions), `parties` (customers and suppliers in one table, with
`areas`), `products` (code PRD-xxxxxx, unit, purchase/sale/wholesale price, packings, expiry, low-stock level),
`categories`, `brands`, `units`, `stock` per product per branch, `stock_movements`, `sales` + `sale_items`
(INV-xxxxxx), `estimates`, `sale_orders`, `delivery_notes`, `returns`, `purchases` (batches) + `purchase_items`,
`purchase_orders`, `expenses`, `cash_closes`, `cheques`, `capital` entries / partner shares, `employees`,
`attendance`, `salaries`, and the accounting core: `accounts` (chart of accounts) + `journal_entries` (JV-xxxxxx)
+ `journal_lines`.

## 3. Chart of accounts (seen)

| Code | Account | Type |
|---|---|---|
| 1000 | Cash | Asset |
| 1100 | Bank | Asset |
| 1200 | Accounts Receivable (udhar from customers) | Asset |
| 1300 | Inventory | Asset |
| 1450 | Staff Advances | Asset |
| 2000 | Accounts Payable (owed to suppliers) | Liability |
| 2100 | Sales Tax Payable | Liability |
| 2150 | Courier / Rider Payable | Liability |
| 3000 | Capital · 3100 Owner's Drawings | Equity |
| 4000 | Sales Revenue · 4100 Other Income | Income |
| 5000 | Cost of Goods Sold | Expense |
| 5100–5900 | Salaries, Rent, Utilities, Transport, Delivery, Bank charges, Stock write-off, Discount allowed, Miscellaneous | Expense |

The manual-journal screen warns not to touch 1200/2000 by hand, so receivables and payables are kept in step
with each party's ledger (khata) only through the sale/purchase/payment screens.

## 4. How each action moves stock and money

Every money action posts one balanced journal voucher (JV) automatically ("This posts a double entry
automatically"). Debit = Dr, Credit = Cr.

| Action | Stock | Journal (JV) | Seen / likely |
|---|---|---|---|
| **Stock adjustment +** (count correction) | + qty | Dr 1300 Inventory / Cr (adjustment or capital) at purchase price | **Seen**: +1 × 100,000 → JV-000001, "Inventory, Stock adjustment: Physical count correction", 100,000/100,000. |
| **POS cash sale** | − qty | Dr 1000 Cash / Cr 4000 Sales; and Dr 5000 COGS / Cr 1300 Inventory at cost | **Seen**: sale 125,000 → dashboard profit 25,000 (= sale − purchase price), cash in hand 125,000. Voucher JV-000002 (likely). |
| **POS udhar (credit) sale** | − qty | Dr 1200 Receivable (party) / Cr 4000; partial payment splits Dr 1000 + Dr 1200 | Likely; blocked without a customer (**seen**). |
| Card / bank / JazzCash / Easypaisa | − qty | Dr 1100 Bank (or a payment-method account) instead of 1000 | Likely (payment-methods settings page). |
| **Cancel sale** | + qty back | The sale's voucher is **deleted**, not reversed | **Seen**: stock returned, dashboard back to 0, JV-000002 missing from the list (bug B25). |
| Return / exchange | + qty | Dr 4000 Sales / Cr 1000 or 1200; Dr 1300 / Cr 5000 | Likely. |
| **Purchase** (supplier bill) | + qty (batch) | Dr 1300 Inventory / Cr 2000 Payable; pay later: Dr 2000 / Cr 1000 | Likely (`/stock/purchases/pay` needs `batch_id, amount, method`). |
| Purchase return | − qty | Dr 2000 / Cr 1300 | Likely. |
| Stock write-off | − qty | Dr 5600 Write-off / Cr 1300 | Likely (form needs `product_id, quantity, reason`). |
| Delete product "for good" | stock → 0 | Remaining stock written off as a loss | **Seen** in the dialog text (B4). |
| **Expense** | – | Dr 5xxx expense / Cr 1000 Cash (or bank, or Cr 2000 if on supplier credit) | **Seen**: Rs 500 cash → JV-000003, cash in hand −500. |
| **Day open** | – | **Nothing posted**; only the counted opening cash is stored on the day record | **Seen** (bug B23). |
| **Day close** | – | Difference only: short → Dr 5900 / Cr 1000; extra → Dr 1000 / Cr 4100 Other income | **Seen**: short 100 → JV-000004 "Day close variance", 100/100. |
| Investment / capital | – | Dr 1000 or 1100 / Cr 3000 Capital; drawings Dr 3100 / Cr 1000 | Likely (form fields: `type, entry_date, capital_code, amount, method`). |
| Cheques | – | Received: Dr cheque-in-hand / Cr 1200; cleared → Dr 1100 / Cr cheque-in-hand | Likely (fields `direction, cheque_no, amount, cheque_date, status`). |
| Salaries | – | Dr 5100 / Cr 1000 (advance: Dr 1450) | Likely. |
| Customer payment received (Receive payment) | – | Dr 1000 / Cr 1200 | Likely. |

## 5. How the screens read the data

- **Dashboard** reads the same tables: Today's sales and profit from `sales` (profit = sale − purchase cost of
  items), Cash in hand = the balance of account 1000 in the journal, Udhar to collect = balance of 1200,
  Low stock = products under their alert level, Inactive = products marked not active.
- **Day close "Expected in drawer"** = opening count + cash sales − cash expenses − cash paid out, for that
  day only. It does **not** read account 1000. That is why the drawer (400) and the books (−600) disagree
  (B23).
- **POS catalog** (`/pos/catalog`) returns only active products **with stock > 0**, which is why new products
  without stock are invisible (B2).
- **Receipt** is built in the browser from the cart. The "Paid and change" lines read the saved sale; the
  tendered amount is not saved, so the receipt shows paid = total, change = 0 (B1).
- **Reports** (sales, profit, stock, parties, staff) are queries over `sales`, `sale_items`, `stock` and the
  journal, filtered by date and branch. "Excel" exports are CSV from the same queries (B13).
- **Roznamcha (General journal) and Daily book** list `journal_entries`; voucher numbers are sequential per
  shop, so a deleted voucher leaves a gap (B25).
- **Languages**: interface strings come from Laravel translation files (9 locales, RTL for ur/ar/ps/sd/bal).
  Account names and auto-narrations are stored in the database in English, so they don't translate (B14).

## 6. Flow at a glance

```
Purchase ──► Stock (+) ──► Inventory 1300 ▲ / Payable 2000 ▲
                │
POS sale ───────┼──► Stock (−) ──► COGS 5000 ▲ / Inventory 1300 ▼
                │                  Cash 1000 or Receivable 1200 ▲ / Sales 4000 ▲
                ▼
           Receipt (browser) ──► Print (iframe) or PrintBridge 127.0.0.1:17777

Expense ───────────────► Expense 5xxx ▲ / Cash 1000 ▼
Day open (count only) ─► stored on the day, not posted
Day close ─────────────► short: 5900 ▲ / 1000 ▼ · extra: 1000 ▲ / 4100 ▲
Cancel sale ───────────► stock back, voucher deleted

Dashboard / Reports ◄── read sales, stock and journal balances
```

## 7. How to confirm this
Only the source code (Laravel models, services and migrations) can confirm the "likely" rows. With the
code, check: the sale-posting service, cancel-sale handling, the day-open save, the POS catalog query and the
receipt view. Those are exactly where B1, B2, B23 and B25 live.
