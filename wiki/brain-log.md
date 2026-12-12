# MSK AI OS: log

## [2026-10-22] schema | Second Brain created
- Set up from the "LLM Wiki" idea file as the vault's second brain.
- Created `CLAUDE.md` schema, `raw/` (inbox, sources, assets), `wiki/` (sources, entities, concepts, topics, answers), index, overview, log, 5 templates, `tools/wiki_lint.py`.

## [2026-10-22] schema | Whole vault is the second brain
- Moved schema, raw/, wiki/, templates/, tools/ to the vault root; MSK AI OS itself is the second brain.
- Projects now live under `Projects/`; Pakistan Legal Aid moved to `Projects/Pakistan Legal Aid/` and linked from the index.

## [2026-10-22] schema | Hot cache added
- Created `wiki/hot.md` (~500-word summary of the most important context); read first every session.
- Schema: ingest step 8 refreshes the hot cache; new "Hot cache" section with size, sections and update rules. Legal project's ingest step also refreshes its paragraph.
- Lint now reports hot-cache word count. Hot cache refreshed.

## [2026-10-22] schema | Context-lookup rule
- User's standing rule added to `CLAUDE.md`: for context about the user, read hot.md → brain-index.md → linked pages, from `wiki/` only, never `raw/`.
- Query operation updated to match (no reading raw to answer). Hot cache refreshed.

## [2026-10-22] schema | Existing vaults brought in as projects
- Found 4 Obsidian vaults in Documents. Moved AI Brain, Prompts Website and Ubaid Automation into `Projects/` (4,387 files and folders, verified identical). Studio 404 (empty) left out on the user's instruction.
- Before the move, committed their pending work; after it, updated each one's CLAUDE.md, hot cache and log with the new location and committed. Pushing to GitHub runs from Windows.
- Updated outside references: `Documents\.claude\launch.json` and `Documents\hamzi-lms` (CLAUDE.md, tools/sync-project.ps1).
- Root CLAUDE.md: project table plus rules 7-9 for imported projects; Projects/CLAUDE.md and brain-index updated; lint made path-link aware and skips code folders. Hot cache refreshed.

## [2026-10-22] schema | Pakistan Legal Aid hot cache
- Added `Projects/Pakistan Legal Aid/wiki/legal-hot.md`; every project now has its own CLAUDE.md, hot cache, index and log.
- Root CLAUDE.md table, Projects/CLAUDE.md, brain-index and hot cache now point to it. Hot cache refreshed.

## [2026-10-22] schema | MSK AI OS git repo
- `git init` (branch main), remote https://github.com/chatgptgopcworld-spec/msk-ai-os (private). First commit: 83 files (schema, main wiki, templates, tools, Pakistan Legal Aid).
- `.gitignore` excludes the three imported projects (own repos), Pakistan Legal Aid `cases/` except its README, Obsidian workspace state and Python caches.
- Root CLAUDE.md rule 10 added; push script now includes this repo. Hot cache refreshed.

## [2026-10-22] schema | New project: AI OS Blueprint
- Created `Projects/AI OS Blueprint/` from 5 Nick Milo (Linking Your Thinking) videos: `CLAUDE.md`, [[aios-hot]], [[aios-index]], [[aios-log]], 5 source pages, 14 concept pages, skill-systems page, 3 entities, [[aios-msk-adoption-plan]], 6 kit templates, transcript tool.
- Added to the root `CLAUDE.md` project table, `Projects/CLAUDE.md`, [[brain-index]] (Projects) and [[brain-overview]] (open threads).
- No changes to other projects. Adoption plan is a proposal only. Hot cache refreshed.

## [2026-10-22] ingest | AI OS Blueprint: video 6 (Obsidian Masterclass)
- Project ingest under its own rules: [[src-2026-10-22-nm-obsidian-masterclass]], new [[aios-obsidian-basics]] and [[aios-linking-your-thinking]], 8 pages updated; see [[aios-log]].
- Hot cache refreshed (project paragraph and Recently changed).

## [2026-10-22] schema | Vault map, skill map, skills and AGENTS.md (CLAUDE.md fully split)
- New `AIOS/` layer: [[msk-vault-map]] (all rules, layout, conventions, projects, from the old root `CLAUDE.md`), [[msk-skill-map]], 9 skills in `AIOS/skills/` (context-lookup, ingest, hot-cache, lint, new-project, import-project, file-answer, git-sync, yt-transcript).
- Root `CLAUDE.md` is now a pointer (with a map of where old "root CLAUDE.md" rules moved); new `AGENTS.md` pointer for other AI tools. Checked line by line that no rule was lost.
- `Projects/CLAUDE.md` now points to the vault map; `tools/wiki_lint.py` checks the AIOS layer; [[brain-index]] gained a Schema section; [[brain-overview]] updated. Other projects untouched.
- Applied steps 1 (partly: no me.md yet), 3, 4 and 5 of [[aios-msk-adoption-plan]]. Hot cache refreshed.

## [2026-10-22] schema | me.md drafted
- New [[msk-me]] (draft): identity, current work, working preferences, off-limits areas; built from project hot caches and saved notes; unknowns left in [BRACKETS] for the user.
- Read first in every session: `CLAUDE.md`, `AGENTS.md` and [[msk-vault-map]] updated; lint checks it exists; [[brain-index]] Schema section. Hot cache refreshed.

## [2026-10-22] schema | me.md v2 from ChatGPT export (filtered)
- [[msk-me]] rewritten from a ChatGPT "about me" export. The ChatGPT account was shared by four people; the user confirmed groups A (web/LMS/AI dev), B (faceless content creator) and C (medical student) as theirs, discarded group D (Grade 3 teaching, photo/design jobs).
- Added: name (ShahZaib, goes by MSK), MBBS/UHS, content brands and courses, tools, language and coding-agent instruction format, MSK 15s+15s video rule, prompt defaults. Health details left out of the file. Export not stored in the vault (contains other people's data).
- Open [BRACKETS]: education conflict (BS CS note), which brands/plans are active, values, goals. Hot cache unchanged in substance.

## [2026-10-22] schema | me.md v3 (user corrections)
- [[msk-me]]: explain in Hinglish, deliverables in English; removed the coding-agent summary rule and the content/prompt rules (to be built from scratch); removed AKS Media, Monetics Lab, Monetics Media; no brand active, a new one starting soon; AI studio pending; TikTok prank channel removed (a separate automation project later); Germany study plan and the BS CS note removed (they were a friend's); values and goals later; health details skipped.
- Note: the v2 file never reached disk (copy tool delay); v3 written directly and verified by checksum.

## [2026-10-22] schema | me.md update skill
- New [[msk-skill-me-update]]: changes only on the user's request or confirmation (AI proposes new facts, never writes them silently); corrections remove the line fully; monthly review of stale lines, length and open items.
- Added to [[msk-skill-map]] (Identity); lint skill runs the review when due; `tools/wiki_lint.py` now reports me.md length and age (review due at 30 days). Scheduled reminder deferred by the user.

## [2026-10-22] schema | Portable vault and multi-computer sync
- Paths no longer contain the Windows username (vault map, kit, project CLAUDE.md files, AI Brain entity pages; dated records keep old paths as history).
- Moved inside the vault: `Documents\Pakistan Laws` → `Projects/Pakistan Legal Aid/raw/source-laws/` (25 files, checksum-verified); `Documents\.claude\launch.json` → `.claude/launch.json` (paths now vault-relative). hamzi-lms is to move to `Projects/AI Brain/projects/hamzi-lms` (user does the cut-paste); its CLAUDE.md and sync-project.ps1 already find AI Brain at `../..`.
- New `tools/msk-sync.ps1` (pull/push every repo), `tools/msk-setup-computer.ps1` (clone everything on a new computer); `finish-git-sync.ps1` now calls msk-sync. Skills: [[msk-skill-git-sync]] rewritten, new [[msk-skill-new-computer]]; vault map rule 9 updated. Hot cache refreshed.

## [2026-10-22] schema | Project renamed: AI Brain → Hamzi Prompts
- Folder `Projects/AI Brain` → `Projects/Hamzi Prompts`. Updated: [[msk-vault-map]] (rules 7, 9, table), [[msk-skill-git-sync]], [[msk-me]], `Projects/CLAUDE.md`, `.gitignore`, `tools/msk-sync.ps1`, `tools/msk-setup-computer.ps1`, [[brain-index]], hot cache; mentions in Prompts Website and Ubaid Automation; hamzi-lms CLAUDE.md, AGENTS.md and sync-project.ps1 (uncommitted, user to commit).
- Logs, raw files and dated test records keep "AI Brain" as history. GitHub repo name unchanged (`ai-brain-vault`). Hot cache refreshed.

## [2026-10-22] schema | Double-click sync and first push
- New `tools/MSK-SYNC-PULL.cmd` and `tools/MSK-SYNC-PUSH.cmd` (double-click wrappers for msk-sync.ps1); one-time `tools/MSK-FIRST-PUSH.cmd` moves hamzi-lms into `Projects/Hamzi Prompts/projects/`, commits its updated files and pushes every repo. [[msk-skill-git-sync]] updated.

## [2026-10-22] schema | SoniPrompts on GitHub; old outside copies removed
- SoniPrompts code repo now has remote `soni-prompts` (branch master); added to `tools/msk-setup-computer.ps1` and [[msk-skill-git-sync]]; [[msk-skill-new-computer]] no longer needs a USB copy of it.
- After re-verifying checksums, the files in `Documents\Pakistan Laws` and `Documents\.claude` were deleted at the user's request (single copy now inside the vault); `MSK-FIRST-PUSH.cmd` removes the empty folders.

## [2026-10-22] schema | New project: Learn Core
- `Projects/Learn Core/` created for Monetics LearnCore, the reusable LMS product: CLAUDE.md, [[lc-hot]], [[lc-index]], [[lc-log]], [[lc-lms-copies-2026-10-22]].
- Product repo copied in from `Documents\Monetics-LearnCore` (checksum-verified); its build.py now finds hamzi-lms inside the vault. No GitHub remote yet.
- Registered: [[msk-vault-map]] (table, rules 9-10), `Projects/CLAUDE.md`, [[brain-index]], `.gitignore`, sync scripts, [[msk-skill-git-sync]], [[msk-me]] (one line). Hot cache refreshed.

## [2026-10-22] query | First push done; Learn Core plan
- `MSK-FIRST-PUSH.cmd` ran on Windows: hamzi-lms moved into `Projects/Hamzi Prompts/projects/`, empty old folders removed, every repo PUSH OK except Learn Core (no remote then; now `learn-core`).
- Learn Core: owner chose one master LMS core; Phase 0 comparison and [[lc-master-core-plan]] written (awaiting approval). Hot cache refreshed.

## [2026-10-27] schema | New project: Artjenny
- `Projects/Artjenny/` created for client work for artjenny (Busan caricature artist): CLAUDE.md, [[aj-hot]], [[aj-index]], [[aj-log]], [[src-2026-10-27-aj-facebook-page]], [[aj-artjenny-brand]], [[aj-youtube-channel-kit-2026-10-27]].
- Filed the YouTube channel kit page and upload-ready images (banner, watermark, signature overlays) with their HTML sources in `deliverables/youtube-kit/`.
- Registered: [[msk-vault-map]] (table, rule 10), `Projects/CLAUDE.md`, [[brain-index]]. No own repo; tracked by msk-ai-os. Hot cache refreshed.
## [2026-11-17] schema | New project: Moonshot Media
- `Projects/Moonshot Media/` created for the owner's brand: CLAUDE.md, [[ms-hot]], [[ms-index]], [[ms-log]], [[ms-brand-kits-2026-11-17]].
- Filed three rounds of brand kits (HTML) and the original logo assets in `deliverables/brand-kits/`; preview server `moonshot-brand-kits` added to `.claude/launch.json`.
- Registered: [[msk-vault-map]] (table, rule 10), `Projects/CLAUDE.md`, [[brain-index]]. Hot cache refreshed.
## [2026-11-17] schema | New project: HR ICS (PWD) STUDIO 404
- `Projects/HR ICS (PWD) STUDIO 404/` created as the versioned vault copy of the Claude project "HR | ICS (PWD) STUDIO 404": CLAUDE.md, [[hr-hot]], [[hr-index]], [[hr-log]], `VERSIONS.md`.
- All project files, uploads and the project memory filed at v1.0.0; changed files get the next version and the old one moves to `archive/`. Applicant screenshots kept in its `private/` (git-ignored).
- Auto-save: its `tools/hr-vault-sync.py` (copies `_incoming/`, bumps versions, commits only that folder).
- Registered: [[msk-vault-map]] (table, rule 10), `Projects/CLAUDE.md`, [[brain-index]]. Hot cache refreshed.
## [2026-11-17] schema | New project: AI Automation - Studio-404
- `Projects/AI Automation - Studio-404/` created as the versioned vault copy of the Claude project "AI Automation | Studio-404" ("|" is not allowed in Windows folder names): CLAUDE.md, [[s404-hot]], [[s404-index]], [[s404-log]], `VERSIONS.md`.
- 97 project files (ICS Research Portal site, Chrome extension, Apps Script, source, design rounds R1-R3, logos, favicons, zips, uploads, project memory) filed from v1.0.0; 4 hiring screenshots with applicants' data kept in its `private/` (git-ignored).
- Auto-save: its `tools/s404-vault-sync.py` (takes a bundle from the Claude project, bumps versions of changed files, commits only that folder).
- Registered: [[msk-vault-map]] (table, rule 10), `Projects/CLAUDE.md`, [[brain-index]]. Hot cache refreshed.

## [2026-11-21] schema | New project: StudioMirror By Studio404
- Created `Projects/StudioMirror By Studio404/` (CLAUDE.md, README, notes, wiki sm-hot/sm-index/sm-log, build toolkit in build-src/, assets).
- Owner's office/non-commercial edition of InvoMirror (Invotic app), built by reverse-engineering the shipped exe; runnable build at %USERPROFILE%\StudioMirror\ (exe/py311 git-ignored).
- Registered in vault map (sections 6 and 10), Projects/CLAUDE.md and brain-index.

## [2026-11-22] schema | New project: Klipr
- Created `Projects/Klipr/` (CLAUDE.md, README, notes klipr-architecture/klipr-build-and-release/klipr-landing-page-info, wiki klipr-hot/klipr-index/klipr-log, raw/).
- The owner's own Windows desktop clipping app (Electron + React/Vite + Python FastAPI); turns long videos AND live streams into captioned vertical shorts, on-device. Source is its own git repo OUTSIDE the vault at `Downloads\Klipr\03-Source-And-Development\klipr-release`; build project at `Downloads\Klipr-Build\app`; sign-in via the `klipr-license-worker` Cloudflare Worker.
- This session's work (see [[klipr-log]]): built the **Streams** tab, hardened **Google sign-in**, fixed the add-row layout / **Settings icon** / sign-in **logo**, and rebuilt the installer `Klipr-Setup-1.0.0.exe`.
- Registered in vault map (sections 6 and 10), Projects/CLAUDE.md and brain-index.

## [2026-12-03] schema | New project: Real Estate & Developers
- Created `Projects/Real Estate & Developers/` (CLAUDE.md, wiki fre-hot/fre-index/fre-log, raw/, deliverables/audits/).
- Client work for Fareed Real Estate & Developers (Lahore): round 1 audit and round 2 deep feature test of their web app demo (fareedestate-demo.pages.dev); 20 + 29 bugs, pros and cons.
- Registered in vault map (section 6 table and rule 10), Projects/CLAUDE.md and brain-index. Hot cache refreshed.

## [2026-12-03] schema | New skill: webapp-audit
- `AIOS/skills/msk-skill-webapp-audit.md`: the full method from the Real Estate & Developers project (audit rounds, print/export capture, patching built files, service-worker and demo-seed traps, Netlify deploy, verify, close out). Listed in the skill map under Projects.
- Global Claude Code skill `~/.claude/skills/webapp-audit/SKILL.md` points to it, so `/webapp-audit` works in any project.

## [2026-12-03] capture | AI Tutor Pakistan: UI/UX snapshot
- Saved the aitutorpk.com login page (HTML, icons, screenshot) to `Projects/AI Tutor Pakistan/ui-ux/login/`.
- Saved screenshots of all 81 school-admin panel pages (17 sidebar sections, school-owner login) to `Projects/AI Tutor Pakistan/ui-ux/school-admin/`, numbered in menu order, with a README. They show real school data, so keep them private.
- Also saved all 17 teacher panel pages (teacher login) to `Projects/AI Tutor Pakistan/ui-ux/teacher/`, with a README comparing it to the admin panel.
- Also saved all 7 student panel pages (student login) to `Projects/AI Tutor Pakistan/ui-ux/student/`, with a README comparing it to the admin and teacher panels.
- Also saved 13 parent portal screens (parent login) to `Projects/AI Tutor Pakistan/ui-ux/parent/`, with a README; noted a possible bug (Leave list shows "Could not load leaves").
- Also saved 12 board-class student pages (Class 11, AI features) to `Projects/AI Tutor Pakistan/ui-ux/student-board-ai/`; noted Generate Test shows "subscription expired" while the school plan is active.
- Also saved the registration screens (4-step school wizard with plans, and student/parent/teacher sign-up) to `Projects/AI Tutor Pakistan/ui-ux/registration/`; noted messy Grade list (test entry "check123", duplicates), missing Sindh/Balochistan boards, short 2-day trial.
- Added public pages (homepage, forgot password, school mini site), mobile views and the full UI/UX + bug report `deliverables/ui-ux-report-2026-12-03.md`.
- Built a static HTML prototype of the whole site with the bugs fixed: `Projects/AI Tutor Pakistan/prototype/` (homepage, auth, school site, admin/teacher/student/board/parent portals; sample data; launch config `aitutor-prototype`).
- Made the prototype fully working (localStorage data shared across all portals, login guard, CRUD on every list, cross-panel flows tested on 134 screens) and deployed it public on Netlify: https://strong-gingersnap-31501e.netlify.app/ (zip in `deliverables/aitutor-prototype-2026-12-03.zip`).

## [2026-12-03] build | AI Tutor Pakistan: public pages now exact copies of aitutorpk.com
- The 15 public pages (home, login, signup, forgot, school register, for-students, school website x5, blog + 3 posts) were replaced with the original HTML from the live site (`tools/build_public.py`). Only the links point to local pages and analytics is removed.
- `prototype/assets/bridge.js` makes the forms work against local data and applies the bug fixes: clean grade list, missing boards, optional child email, admin password minimum 8.
- Redeployed to strong-gingersnap-31501e.netlify.app. The portals (admin/teacher/student/board/parent) are still rebuilt from screenshots; exact copies need the owner to log in again so the real portal HTML can be captured.

## [2026-12-03] build | AI Tutor Pakistan: exact admin portal copy on a private Netlify site
- The 83 admin portal pages were captured from the owner's logged-in account (read-only GET) and rebuilt as a static site laid out like the live one (`tools/build_portal.py`, output `portal-site/`).
- At the owner's request it keeps the real school data, so it lives on a separate **private** Netlify site, cheery-unicorn-694aad (anonymous visitors get 401). The public demo site stays separate.
- The real data stays out of git (`.gitignore`). `tools/anonymize.py` can make a fake-data version if one is ever needed.
- Pages are view-only for now: their forms still post to the live PHP server. Teacher/student/board/parent portals are not captured yet.

## [2026-12-03] build | AI Tutor Pakistan: admin portal forms work in the private copy
- `tools/portal-local.js` is injected into every captured portal page. It handles every form in the browser and stores changes in localStorage:
  - filters jump to the right captured page or filter the table
  - row actions (delete, deactivate, approve and the like) change that row
  - add/record forms add a table row
  - settings keep their values
  - AJAX calls get a local reply
- 944 more read-only pages were captured: class/filter variants (fee collection per class, attendance and more) and linked sub-pages. Unsafe URLs were skipped. Built with `tools/crawl_list.py` and `build_portal.py`.
- Redeployed to the private site cheery-unicorn-694aad (still 401 for anyone not logged in). Netlify needs the dashboard tab kept open until a big upload finishes.
- Limits: changes stay in that browser only, and numbers on other pages (totals, reports) don't recalculate.

## [2026-12-03] build | AI Tutor Pakistan: all 5 portals copied, one private deploy
- Captured (read-only GET) and built static copies of the admin, teacher, student (Kulsum, Class 3), board student (Naveed Khan, Class 11) and parent portals with real data into `portal-site/` (per-role folders).
- Engine fix: links with a query (e.g. parent `?child=`) jump to the captured page; menu links rewritten to .html keep the role prefix.
- Tested every portal locally, then ONE deploy (7.6MB zip) to the private site cheery-unicorn-694aad.netlify.app (401 to anonymous visitors). Skipped live-write links (staff QR check-out, take_test).
- Follow-up (same day, user approved): "Tap to Check Out" and "Take test" now open local copy pages (check-in/out saved in the browser; test page shows the captured details). A live check-in link with a real key in the teacher dashboard now points at the local page. Second deploy to the private site; nothing sent to the live app.
- Follow-up 2 (same day): admin class dropdown replies (129 GET) and parent chat messages (13 read-only get_messages POSTs; the live reply has badge HTML appended, which breaks the original's chat; the copy stores clean JSON) recorded; admin staff QR images now encode the private copy's check-in page. Engine serves recorded POST replies. Third private deploy, verified live; still 401 to anonymous visitors.
- Private site renamed: cheery-unicorn-694aad → **institute-portal-pk.netlify.app** (instituteportal and institute-portal were taken). QR codes rebuilt for the new address; one deploy, verified live; still 401 to anonymous visitors; old address now 404.
- Login screen (same day): the private copy now opens on the original-style login page (email picks the portal, no real password check); old role picker moved to `roles.html`. Added original-style Register School, Create account and Forgot password pages (forms saved in the browser only, passwords not stored). Tested locally, one deploy.
- Themes + WordPress (same day): 5 colour themes (Brand Indigo, Royal Purple, Rose, Sunset Orange, Midnight Slate) with a 🎨 switcher in every portal and `themes.html` side-by-side preview; engine now works from a sub-folder (BASE path). Security headers (`_headers`, robots noindex) on Netlify; one deploy, verified live, still 401. New WordPress plugin package `deliverables/aitutor-portal-wordpress-PRIVATE-2026-12-03.zip` (code in `tools/wp-plugin/`, built by `tools/build_wp_zip.py`): serves the copy at /portal-copy/ only to logged-in users with `view_atp_portal`, random hidden folder, .htaccess deny, path/type whitelist. Sub-folder tested locally; the PHP itself not run (no PHP/WordPress here).

## [2026-12-03] schema | New project: Utube Radar
- Created `Projects/Utube Radar/` ([[ur-hot]], [[ur-index]], [[ur-log]]) for the UI/UX capture of utuberadar.com: [[ur-ui-ux-report]], [[ur-design-system]], gallery and scripts. Screenshots and videos are git-ignored.
- Registered in [[msk-vault-map]], `Projects/CLAUDE.md`, [[brain-index]]; hot cache refreshed (also trimmed under the 600-word ceiling).

## [2026-12-03] schema | Utube Radar is the owner's site
- Owner confirmed ownership of utuberadar.com. Updated the project files, [[msk-vault-map]], `Projects/CLAUDE.md`, [[brain-index]]; hot cache refreshed.

## [2026-12-04] schema | New project: Crypto Ebook
- Created `Projects/Crypto Ebook/` ([[cx-hot]], [[cx-index]], [[cx-log]], [[cx-product]]) for the owner's paid ebook: 107-page Premium (black-gold) and Print editions, Excel toolkit, offline Command Center app, Field Manual, Pine indicator, sales kit and ZIP bundles. Generated PDFs and ZIPs are git-ignored.
- Registered in [[msk-vault-map]] (table and rule 10 list, where Utube Radar was also added), `Projects/CLAUDE.md`, [[brain-index]]; hot cache refreshed.

## [2026-12-08] schema | New project: Studio404 Website
- Created `Projects/Studio404 Website/` ([[s4w-hot]], [[s4w-index]], [[s4w-log]]) for the Studio404 website [purpose to confirm]. First item: [[s4w-hunarmand-homepage-study]], a homepage UI/UX study of hunarmandpunjab.org.pk with 14 screenshots.
- Registered in [[msk-vault-map]] (table and rule 10 list), `Projects/CLAUDE.md`, [[brain-index]]; hot cache refreshed.

## [2026-12-12] setup | Account-wide git sync (all repos pushed)
- Pulled, committed per-repo, and pushed all 8 repos: msk-ai-os (main), ai-brain-vault (Hamzi Prompts), prompts-website-vault, ubaid-automation-vault, hamzipromtps (hamzi-lms, hp-mail-001), soni-prompts, ubaidooautomation, learn-core (first push, upstream set). Progress pushed: Building Plan drawings, Crypto Ebook i18n source + build scripts, POS App web app, Studio404 hunarmand-lite mirror, AIOS codex docs, Hamzi HP plans (device-limit, muse 001/003/004, 1111 sale, SCTUT), hamzi-lms mail fix + paused-members mu-plugin + gta6/redotpay previews.
- `.gitignore` guardrails tightened: main vault now ignores `Cropped Documents/` (CNIC scans), `Wallpapers/`, and root scratch (`LiveCaps/`, `_review/`, `_deploy/`, `.wrangler/`, loose zip/png); Hamzi vault ignores the three ~200MB `projects/hamzi-lms-*` working copies (each own `.git`); Crypto Ebook ignores `deliverables/**/*.pdf` so generated translation PDFs stay out. PSDA vault exclusion kept.
