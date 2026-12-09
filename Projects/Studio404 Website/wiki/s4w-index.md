# Studio404 Website: index

## Hubs
- [[s4w-hot]] — hot cache (read first)
- [[s4w-log]] — timeline

## Reference studies
- [[s4w-hunarmand-homepage-study]] — Hunarmand Punjab homepage, logged in and logged out: page map, colours, fonts, sizes, components, buttons, motion, assets, phone view, strengths, 21 problems, state differences, pages still to study, a gap-fill section (13): hero banners, spacing per section, scroll and layering, keyboard, tablet and wide screens, speed, accessibility, and every background animation in full (14): the particle settings and mouse parallax, and the complaint portal's 3D globe (2026-12-08)
- [[s4w-hunarmand-pages-study]] — Hunarmand Punjab, the other 17 pages plus register, login and 404: site map, shared template and 6 banner types, every page's components, forms compared, phone (375px) table, inconsistencies across the site, 9 strengths, 18 problems, what was not covered (2026-12-08)
- [[s4w-hunarmand-portal-study]] — Hunarmand Punjab signed-in **candidate portal** (owner's own account, fee-not-paid state): the shared portal shell (fee-pending alert bar, sidebar nav card), all 5 portal pages (Admission result, My Profile, Fee & Challans, My Progress, Complaints & Help), their components, tokens and badges, mobile menu drawer, and lessons for Studio404. All candidate PII masked (2026-12-08)
- `reference/hunarmand-punjab/screens/` — 73 screenshots:
  - homepage: logged in (`hp-desk-*`, `hp-mob-*`), logged out (`hp-out-*`), hero banners (`hp-hero-*`), tablet (`hp-tab-*`), 2560px (`hp-wide-*`), the cursor particle effect (`hp-particles-grab`)
  - other pages: desktop (`pg-*`) and phone (`pg-mob-*`)
  - candidate portal (signed-in, PII masked): desktop (`portal-desk-*`) and phone (`portal-mob-*`)

## Source mirror (exact site copies — client work, owner authorised)
- `source-mirror/hunarmand-homepage/` — exact local copy of the live Hunarmand Punjab site (its own
  React SPA build: index.html + static/css + static/js + all page media + images + `serve.py`), runs
  identically on a local server (`hunarmand-homepage-copy`, port 5202). One build serves every page
  (Home, Courses, course detail, Rewards, Scholarship, About, FAQs, Contact, News, Apply, Login,
  Register…). Trackers removed. Live-data backend disabled by default (no request reaches production);
  `set-backend.py live|off|status` toggles it, guide in `BACKEND-SETUP.md`. README inside. Proof
  screenshots alongside: desktop + mobile home, courses, login (2026-12-08)
- `source-mirror/hunarmand-homepage/candidate-portal/` — the **logged-in Candidate Portal** captured as
  5 static HTML snapshots (Admission Details, My Profile, Fee & Challans, My Progress, Complaints & Help)
  + `index.html` + `README.md`. Now the **post-payment** state (Fee Verified & Paid, LMS active); the
  **pre-payment** version (Fee Pending) is preserved in git at commit 428350b. React/JS stripped, tokens
  scrubbed, nav rewired to sibling files; **real candidate data kept** by owner's instruction. Renders
  from the copy's server at `/candidate-portal/` (2026-12-10)

## Prototypes (plain-HTML rebuilds, editable, placeholder content)
- `prototypes/s4w-homepage-replica.html` — complete working rebuild of the Hunarmand Punjab homepage
  (all 16 blocks, tokens, components and motion), no library, placeholder content only (not a copy),
  with the study's fixes folded in (live hero text, sticky header, reduced-motion, AA-safe green, one H1,
  landmarks, reserved stats height). Desktop and phone proof screenshots alongside (2026-12-08)
- `prototypes/s4w-particle-network.html` — standalone, no-library recreation of the reference site's
  particle-network background (dots, links, cursor grab, mouse parallax, click-to-add), built from the
  measured tsParticles settings, with four faults fixed (canvas fills its section, 14-dot minimum,
  220-dot cap, respects reduced motion). Drop class `fx-network` on any section. Desktop and phone
  proof screenshots alongside it (2026-12-08)
