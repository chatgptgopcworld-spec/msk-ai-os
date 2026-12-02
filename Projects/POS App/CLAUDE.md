# POS App (web app audit)

Audit of the hosted POS App SaaS (https://<vendor-site>), trial shop "Madina Spray Centre".
Skill: `AIOS/skills/msk-skill-webapp-audit.md`. Start at `wiki/posapp-hot.md`.

Rules:
- Test only the trial shop the owner named. Never type real passwords.
- Leave the shop as found: cancel test sales; no "Delete product for good" or reset without the owner's go-ahead.
- Read exports in memory; download files only with the owner's yes.
- Outward actions (WhatsApp, email, sending reports to the vendor) need the owner's go-ahead.
- Hosted SaaS: no source here, so no patch/redeploy; output is a bug report for the vendor.
