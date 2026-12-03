# Studio 404 POS: prototype vs reference comparison

- Date: 2026-12-03
- Prototype: `design/prototype/index.html` (open with the `studio404-design` preview, `/prototype/index.html`).
- Method: every reference page was read without making changes (headings, buttons, table columns, form labels: 53 pages).
  Each prototype page was checked against that list. Key pages were also compared side by side as screenshots.
- Branding and code are our own (Studio 404 name, logo, indigo colour). Screens, menu, columns and flows follow the reference.

## Result
| Check | Result |
|---|---|
| Pages in the prototype | 53 + dashboard + POS, all reachable from the sidebar (same menu and sub-menus) |
| Console errors while opening every page | 0 |
| Empty / broken pages | 0 |
| Table columns | Same as the reference on every list page |
| Dashboard analytics tabs | 9 of 9 (Sales per day … Not selling) + 7 / 30 / 90 days / This month / date range |
| Settings tabs | 11 of 11; Shop, Receipt (what to print + live preview), Permissions, Features, Languages filled in |
| Forms in pop-ups | Add product, category, brand, unit, party, bank, cheque, employee, transfer, area, reminder, account, advance, partner, payments, Quick pay, Quick payment, Make bills + load sheet |

## Differences found and fixed
1. Payment methods: "Add" button appeared twice; table was empty. Fixed: one button, 6 methods listed.
2. Form drop-downs showed "All" (a filter word). Fixed: forms show "— Select —"; filters keep "All".
3. Stock adjustment: Cancel / Save buttons were missing. Added.
4. Journal entry: "+ Add line" and row remove were missing. Added.
5. Missing Search buttons on Customers, Stock, Chart of accounts. Added.
6. Sales list: row "Actions" menu (View, Print, Share, Return, Cancel) was missing. Added.
7. Products: row actions (Edit, Receive purchase, Label, Delete) and bulk bar (Batch labels, Delete selected, Clear) were missing. Added; bulk bar shows only after ticking rows.
8. Cheques: Cleared / Bounced buttons per row were missing. Added.
9. Units: Delete action was missing. Added.
10. Dashboard: only 5 analytics tabs and no date range. Now 9 tabs + range buttons + from/to.
11. Day open / close: no "Day opened at … by …" banner, no Today's activity block, no field hints. Rebuilt to match the reference flow.
12. Add Expense: field order differed. Rebuilt: account (+ Add expense category), amount + date, paid via, supplier, note, double-entry note.
13. Customers & Suppliers: names and types in sample rows were wrong (products, "Asset"); summary cards squeezed in one row. Fixed (3 per row, real customer/supplier rows).
14. Sample names fixed on Bank accounts, Categories, Areas, Returns, Cheques, Investment.

## Round 2 (owner: "too small, layout differs")
15. Sizes measured on the reference and copied: 16px text, 44px buttons and inputs, 24px page titles, 276px sidebar, 65px header, Nunito Sans font.
16. Page header split into a title row and a buttons row, as in the reference.
17. Filters and table now sit in one card on every list page. Summary cards have an icon and big number on top, label below.
18. About 38 pages got their missing pieces: KPI cards, date chips, status chips, sub-tabs (Sales, Money, HR), notes, tool buttons.
19. Expenses: date chips, then the filter card (Run, PDF, CSV), then the total card with "+ Add Expense" above the table.

## Round 3 (owner: Settings, Payment methods, Branches, Printer did not match)
20. Settings rebuilt with all 11 tabs filled, same sections as the reference:
    - Shop: cover photo, logo, shop details, bills and money, **Authorized signature**, POS day open & close switch, storage, download all data.
    - Receipt: format and paper sizes, Thermal / A4-A5 switch, "What to print" in 4 groups, font-size sliders, both-layout options, footer, printer link, live preview.
    - Permissions: Selling, POS screen, Stock & purchases, Money, Account & login, all as on/off switches.
    - Features (shop type + 16 switches), Languages (4 language pickers), Theme POS (themes, item order, unit, shortcuts), Label printing (with preview), Urdu typing & voice, FBR, Mobile services, Dashboard.
21. Payment methods: add bar (Name, Money goes to, Add) and the 7 built-in methods with editable name, money-goes-to, Show tick and Save per row.
22. Branches: "Add Branch" form on the left (with receipt shop name and logo), Main Branch card on the right.
23. Printer setup: helper status bar with Check again, download card, Before you start, 8 steps, Every day, Problems and fixes. Uses our own Studio 404 PrintBridge.
24. All these pages use the same sizes as the rest (16px inputs, 44px controls, 14px labels).

25. Drop-down arrows: every select now has the reference's small grey chevron (24px box, 8px from the right, text padded 40px). Text arrows (▾ ⌄ ⌃) in buttons, the header and the sidebar are now thin 14px chevron icons. The sidebar arrow turns when a group opens.

26. Languages: the header picker now has the reference's 9 languages: English, اردو, Roman Urdu, हिन्दी, العربية, پښتو, سنڌي, بلوچی, Español.
    - Urdu, Arabic, Pashto, Sindhi and Balochi turn the whole app right-to-left (sidebar on the right, Naskh font). The choice is remembered.
    - Coverage: Urdu covers almost all screen text, help text included. Roman Urdu, Hindi, Arabic and Spanish cover menus, buttons, columns, labels and settings (~340 phrases each). Pashto, Sindhi and Balochi cover the basic words only and **need a native speaker to check**.
    - Sample names, products and dates stay as typed (that is shop data). Dictionaries are plain files in `prototype/lang/` ("English|Translation" per line).

## Not copied on purpose
- Reference name, logo, orange colour, trial banner and the reference's own printer helper download. The Printer page explains browser printing instead.

## Next
Owner approves the prototype, then each screen gets real data and logic (build order in `Studio404-POS-Spec-2026-12-03.md`).
