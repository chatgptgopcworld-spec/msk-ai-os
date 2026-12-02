# POS App: hot cache (2026-12-03)

- Three audit rounds done: `deliverables/audits/` (first look, deep flow, full feature test with 22 findings).
- Top bugs: B1 receipt drops cash received/change; B23 day-open cash never posted (books -600 vs drawer 400); B2 zero-stock hidden in POS; B4 permanent delete; B9 discount > total; B24 negative cash allowed; B25 cancelled sale deletes its voucher.
- Translations: 9 languages OK, RTL works; account names and journal text stay English.
- Not tested: records that post to the books, other roles, true 375 px mobile, WhatsApp, offline/printer hardware.
- Left in shop: product PRD-000001 (stock 1), stock adj +1, cancelled sale INV-000001, expense Rs 500, day 03 Dec opened 1,000 / closed 400. Books cash -600.
- PrintBridge analysed (static): unsigned, local-only, no auth token; no malicious behaviour seen.
