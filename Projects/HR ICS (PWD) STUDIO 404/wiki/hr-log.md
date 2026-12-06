---
type: log
domains: [business, hr]
sources: []
created: 2026-11-17
updated: 2026-11-17
status: active
---
# HR ICS (PWD) STUDIO 404: log

## [2026-11-17] schema | Project created in the vault
- All Claude project files (hiring forms, Apps Script, Netlify site, setup guide, WhatsApp templates, uploads) and the project memory copied in at v1.0.0.
- Two staff-sheet screenshots with applicants' names and phone numbers kept in `private/` (not in git).
- Auto-save: `tools/hr-vault-sync.py` + `VERSIONS.md` + `hr-vault-manifest.json`.
- 2026-11-17: Interview reminder + RSVP added (staff one-click Send reminder, candidate confirm page). Code v1.1.0, Staff page v1.1.0, Confirm page v1.0.0, WhatsApp templates v1.1.0.
- 2026-11-17 16:10: Restored yesterday's live Netlify pages (remarks/sections), re-added reminder + RSVP, reason + next-time required. Apps Script v11.
- 2026-12-02: Staff page v1.1.2: Pending ab alag status (Waiting se alag tab/count); interview date ab Pakistan time ke hisaab se aaj ki date, raat 3 AM par agla din.
- 2026-12-03: Rental deed (blank form) edited for the institute premises: Business ticked, clause 7 "except as allowed in Clause 17", new clause 17 (owner allows "ICS (PWD) Studio 404" training institute + signboard). Original layout kept. File in `private/rental-deed/` (not in git), script `make_deed.py`.

- 2026-12-06: Instant new-applicant alerts added to Apps Script (CallMeBot WhatsApp + ntfy push); memory updated.
- 2026-12-06: Interview reminder message shortened (confirm link + CNIC line removed) in Code.gs and staff.html; netlify zip rebuilt.
