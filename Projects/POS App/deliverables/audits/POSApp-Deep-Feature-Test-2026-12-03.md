# POS App: deep feature test, round 2

- Date: 2026-12-03
- URL: https://<vendor-site> (trial shop "Madina Spray Centre", one role: owner)
- Browser: owner's Chrome, own tab. Print captured with a hook (no dialog opened).
- Flow tested: add product → stock adjustment → POS cash sale → receipt print → dashboard KPIs → cancel sale → delete product.

## Test records
| Record | State now |
|---|---|
| Product `PRD-000001` "ZZ TEST <b>Spray</b> & Co" (cost 100,000, sale 125,000) | **Still in the shop**, stock 1. Not deleted: see bug 4. |
| Stock adjustment +1 (Physical count correction) | Stays in stock history. |
| Sale `INV-000001`, Rs 125,000 cash | Cancelled (stock returned, dashboard back to Rs 0). |

## Bugs
| # | Severity | Where | Steps | Expected | Actual |
|---|---|---|---|---|---|
| 1 | **High** | POS receipt (thermal) | Cart 125,000, Received 130,000 (screen shows Change Rs 5,000) → Checkout → Print | Receipt shows Paid/Received 130,000, Change 5,000 | Receipt shows ادا شدہ 125,000, واپسی 0. Cash tendered and change are lost. |
| 2 | Medium | POS product list | Add product with no opening stock → open POS / search its name | Product listed with an "Out of stock" badge, or a hint | "No records found". `/pos/catalog` returns 200 with no rows; a new user thinks the product didn't save. |
| 3 | Medium | Add Product dialog | Open "+ Add Product", fill name, pick Unit | Opening stock field stays | The opening-stock input disappeared after picking a unit (the field reference vanished), so the product saved with stock 0. Needs a manual retest to confirm. |
| 4 | Medium | Products → Delete | Delete a product that has stock | A soft delete to "Deleted products", restorable | The only option is "Delete product for good", which also writes the left stock off as a loss (here Rs 100,000). Easy to hurt the books by mistake. |
| 5 | Low | Dashboard "Low stock" card | Product with stock 0/1 | Card count and "Stock is fine" panel agree | Card shows "0" with "1 products" below it while the panel says "✓ Stock is fine". |
| 6 | Low | Receipt language | UI in English | Receipt follows UI language or a shop setting | Receipt is in Urdu (labels) with the date as 03/12 and no year. |
| 7 | Low | Money format | Rs 100000 | Pakistani lakh grouping 1,00,000 | Shows 100,000 (western grouping) everywhere. |
| 8 | Info | Receipt footer | — | — | Vendor ad "Software Design By <vendor-site> WhatsApp: 92310…" on every customer receipt; check if the shop can turn it off. |

## Passed
- HTML in product name is escaped everywhere seen (list, POS cart, receipt): `<b>` shows as text, `&` as `&amp;` in the print source and renders correctly.
- POS change calculation on screen (130,000 − 125,000 = 5,000).
- Checkout is quick; receipt preview opens with Print, print type picker and WhatsApp share.
- Dashboard KPIs add up after the sale: Today 125,000, Profit 25,000, Margin 20%, Cash in hand 125,000, 1 bill.
- Cancel sale: clear warning ("cannot be undone"), returns stock, dashboard drops back to 0.
- Delete product dialog lists exactly what stays and what is removed: good transparency (but see bug 4).
- No console errors and no failed requests during the whole flow.

## Not tested (yet)
- Other roles (cashier, view-only), new-member permissions.
- Expenses, Udhaar sale, returns/exchange, purchases, reports and their prints, CSV/Excel/PDF exports.
- WhatsApp share (outward action: needs the owner's go-ahead), A4 invoice print.
- Mobile / tablet widths, offline POS.

## Fix path
POS App is a hosted SaaS: there is no build here to patch or redeploy. These findings are a bug report for the
POS App vendor (bugs 1–4 first).
