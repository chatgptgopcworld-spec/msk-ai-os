# POS App: hot cache (2026-12-03)

- Three audit rounds done: `deliverables/audits/` (first look, deep flow, full feature test with 22 findings).
- Top bugs: B1 receipt drops cash received/change (High); B2 zero-stock hidden in POS; B4 delete is permanent + writes loss; B9 discount > total allowed; B12 load-sheet 403 for owner.
- Translations: 9 languages OK, RTL works; account names and journal text stay English.
- Not tested: records that post to the books, other roles, true 375 px mobile, WhatsApp, offline/printer hardware.
- Left in shop: test product PRD-000001 (stock 1), stock adjustment +1, cancelled sale INV-000001.
