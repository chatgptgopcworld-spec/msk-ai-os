# POS App: hot cache (2026-12-03)

## Studio 404 POS (our own app)
- Code: `studio404-app/` (static PWA, data in the browser's localStorage `s404.db`). Helper: `printbridge/` (.NET 10).
- Live (private, owner login only): https://joyful-choux-6f05a8.netlify.app/ . Not public yet; ask before "Make public".
- Done: all pages on real data, POS, receipts (Urdu Nastaleeq thank-you), print templates + PDF/Excel, install banner, blue tag logo, 9 languages (new strings added for ur and ur_roman only).
- Open: PrintBridge download (46 MB) needs hosting outside Netlify Drop; no real thermal-printer or phone-install test; data is one device only (no login, no cloud sync, no user roles); transfers/branches, FBR, voice, mobile services are placeholders.

## Vendor audit (reference app)
- Reports in `deliverables/audits/`; top bugs B1, B23, B2, B4, B9, B24, B25. PrintBridge analysis done.
- Left in trial shop: product PRD-000001, cancelled sale INV-000001, expense Rs 500, day 03 Dec 1,000/400.
