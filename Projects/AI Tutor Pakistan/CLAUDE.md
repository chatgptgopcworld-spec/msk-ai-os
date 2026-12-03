# AI Tutor Pakistan (owner's own product, aitutorpk.com)

A same-to-same copy of aitutorpk.com: the public website and all five logged-in portals, with bugs fixed.
Rules of the vault apply (`AIOS/msk-vault-map.md`); work log entries are in `wiki/brain-log.md` (2026-12-03).

## Where things are
- Public site copy: `prototype/` (built by `tools/build_public.py`, engine `prototype/assets/bridge.js`)
  → https://strong-gingersnap-31501e.netlify.app/
- Portals copy (REAL school data, private): `portal-site/` (built by `tools/build_portal.py <role> source-mirror/portals/<role> portal-site`,
  form engine `tools/portal-local.js`) → https://institute-portal-pk.netlify.app/ (Netlify private, 401 to anonymous visitors).
  Roles: admin, teacher, student, board, parent. Shells: `/admin/school/dashboard.html`, `/teacher/school/teacher_dashboard.html`,
  `/student/student/dashboard.html`, `/board/student/dashboard.html`, `/parent/parent/dashboard.html`.
  Entry `index.html` = original-style login (email containing admin/school, teacher, board, parent, student opens that portal;
  no password check); `roles.html` = portal picker; `register.html`, `signup.html`, `forgot.html` save to localStorage only.
  These five root pages are hand-made (not built by `build_portal.py`): keep them when rebuilding.
- Colour themes: in `tools/portal-local.js` (5 schemes + 🎨 switcher, `?atp_theme=<name>` preview; `themes.html` compares them).
- WordPress: `python tools/build_wp_zip.py portal-site deliverables/aitutor-portal-wordpress-PRIVATE-<date>.zip` makes a plugin
  (`tools/wp-plugin/atp-portal-copy/`) that serves the copy at /portal-copy/ to logged-in users with `view_atp_portal` only.
  The engine works from any sub-folder (BASE path). Netlify security headers: `portal-site/_headers`.
- Captured live pages: `source-mirror/portals/<role>` (+ `-extra`, `-ajax` bundles). Helper lists: `tools/crawl_list.py`, `tools/ajax_list.py`.
- Local preview: `.claude/launch.json` → `aitutor-prototype` (5199), `aitutor-portal-real` (5200).

## Rules for this project
- Real student data stays private: never in git, never on the public site. Git-ignored: `portal-site/`, `source-mirror/portals*/`,
  `ui-ux/`, `deliverables/*PRIVATE*`, URL lists, `tools/anon-map.json`.
- Capture from the live site with read-only requests only. Never open check-in/check-out (`staff_qr_checkin`), `take_test`,
  delete/approve/logout or other write links. The owner logs in and out; never type passwords.
- Test everything locally, then deploy to Netlify ONCE (each deploy costs credits). Zip under 10 MB (deflate 9).
- Known original bug: parent chat replies have badge HTML appended, so the live chat cannot load messages (the copy stores clean JSON).
