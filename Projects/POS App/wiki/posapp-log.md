# POS App: log

## 2026-12-03
- Round 1 first look (dashboard: 1.6 s load, no errors) and round 2 flow test (product → stock → POS sale → receipt print → KPIs → cancel). Reports in `deliverables/audits/`.
- Round 3 full feature test: 51 pages crawled, all POST forms validated empty, all exports read in memory, print pages, 9 languages, POS edge cases, header/profile/settings. Report `POSApp-Full-Feature-Test-2026-12-03.md`.
- Round 4 (owner yes): expense, day open/close, unbalanced journal. New bugs B23-B27 in the full report.
- PrintBridge (Windows zip) static analysis: local HTTP 127.0.0.1:17777, unsigned, no cloud, origin allowlist <vendor-site> + pakbilling.com, no pairing token. Report POSApp-PrintBridge-Analysis-2026-12-03.md.
