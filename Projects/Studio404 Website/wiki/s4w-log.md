# Studio404 Website: log

Append only, newest at the bottom.

## [2026-12-08] study | Hunarmand Punjab homepage
- Studied https://hunarmandpunjab.org.pk/ in the owner's Chrome (read-only), desktop and 500px phone widths.
  - Captured the page map, design tokens, every component, the buttons, motion settings (Swiper, slick, tsParticles, AOS, text reveal), the asset inventory and load figures.
- Wrote [[s4w-hunarmand-homepage-study]] and saved 14 section screenshots in `reference/hunarmand-punjab/screens/`.
- The page was open signed in to the owner's candidate account there. No personal details were written down, and the mobile-menu screenshot showing them was left out. Nothing was submitted or changed on the site.

## [2026-12-08] schema | Project created
- Added `CLAUDE.md`, `raw/`, `wiki/s4w-hot.md`, `wiki/s4w-index.md` and `wiki/s4w-log.md`. Renamed the study report with the `s4w-` prefix.
- Registered the project in the vault map, `Projects/CLAUDE.md`, the brain index, the hot cache and the brain log.

## [2026-12-08] study | Hunarmand Punjab homepage, logged out
- Studied the homepage logged out in the Claude app's built-in browser (no account there), at 1724×1215 and at 375px phone width. The owner's Chrome session was left signed in and untouched.
- Found:
  - a green 60 s scrolling marquee replaces the fee alert
  - a "Candidate Login" text button replaces "Candidate Portal"
  - the phone menu has no account card, but does show both Login and Portal
  - all other sections are identical
- Corrected the report: the stats are a 2 s count-up on scroll, not static. While blank they leave the band 72px short, so the page jumps.
- Added section 12 and problems 12–14 (including the site's Cloudflare 525 outage seen during the study) to [[s4w-hunarmand-homepage-study]]. Saved 6 `hp-out-*` screenshots.

## [2026-12-08] study | Hunarmand Punjab homepage, gap-fill
- Filled the 7 gaps the owner asked about, logged out in the built-in browser. The owner's Chrome was left untouched. Everything is in section 13 of [[s4w-hunarmand-homepage-study]]:
  - **13.1:** each of the 5 hero banners, with file size and content. All are 1600×662.
  - **13.2:** spacing for every section.
  - **13.3:** scrolling and layering.
  - **13.4:** keyboard and focus. There are 107 tab stops and no custom focus ring.
  - **13.5:** layouts at 375, 768, 1024, 1280, 1440, 1920 and 2560 px.
  - **13.6:** speed. LCP is about 1.0 s. CLS is 0.36 (poor), caused by the hero slider.
  - **13.7:** automated accessibility. Brand green on white is 3.83:1 and fails AA.
- The PageSpeed Insights API was rate-limited (429), so the speed figures were measured in the page with PerformanceObserver. No real screen reader was used.
- Added problems 15–21 to section 10 and pointers in 4.3. Saved 8 more screenshots: `hp-hero-1..5`, `hp-tab-768-top`, `hp-tab-1024-steps` and `hp-wide-2560-top` (28 in all).

## [2026-12-08] study | Hunarmand Punjab: the other 17 pages
- Studied every remaining page logged out in the built-in browser, at desktop width and at 375px. Nothing was typed or submitted, and the owner's Chrome was not used. The pages:
  - courses, course detail, laptop, solar, scholarship card, about
  - how it works, FAQs, contact, news, certificate, CNIC search
  - apply now, candidate portal (redirects to login), terms, privacy
  - the external complaint portal
  - plus register, login and the missing 404 page
- Wrote [[s4w-hunarmand-pages-study]]. It covers:
  - the site map and the shared page template with its 6 banner types
  - every page's components and sizes
  - a forms comparison and a phone table
  - inconsistencies across the site (3 greens, 4 domain spellings, numbers that don't match)
  - 9 strengths and 18 problems
- Saved 31 screenshots (`pg-*` desktop, `pg-mob-*` phone, ≈1.2 MB).
- Key findings:
  - There is no 404 page.
  - The footer is missing on 6 pages.
  - On phones, buttons shrink to 10px text and 31px height.
  - The forms show no highlight when a field is selected.
  - The news page loads 17 YouTube iframes.
  - The complaint portal is a separate Vite/Tailwind/Vanta app in another style.
  - Cloudflare 525 errors happened twice more.
- Not covered: signed-in candidate pages (personal data; needs the owner's yes), anything that happens after a form is submitted, and the forgot-password page.

## [2026-12-08] study | Background animations, in full
- The owner asked about the moving dots behind the "Hunarmand Punjab" panel, which shift when the mouse moves. Read the live settings on every page and measured the mouse effect.
- **Correction:** the homepage study said "no parallax". It has a **mouse parallax** (tsParticles `parallax`: force 60, smooth 10, so bigger dots move more, up to about 120px), plus a 400px cursor "grab" and dots that twinkle and pulse.
- The same settings are used on all 12 pages that have particles (the homepage plus 11 others). The canvas is always half as tall as it is wide, so:
  - it is cropped on banners
  - it is too short on the Login and Apply pages
  - only 2–3 dots show on phones
- Recorded the complaint portal's Vanta.js GLOBE options (three.js r134, unpinned `vanta@latest`, mouse and touch controls).
- Added section 14 to [[s4w-hunarmand-homepage-study]] and pointers in [[s4w-hunarmand-pages-study]]. Saved the screenshot `hp-particles-grab`.

## [2026-12-08] build | Particle-network prototype (HTML)
- The owner asked for a fully functional HTML file of the particle animation behind the homepage
  "Hunarmand Punjab" panel.
- Built `prototypes/s4w-particle-network.html`: standalone, no library, plain JavaScript on `<canvas>`.
  Uses the settings measured from the reference site (tsParticles 3.8.1): white dots, 100 per
  1920×1080 area, size 1–10 (pulse), opacity 0.1–0.5 (twinkle), move speed 2, 150px links,
  400px cursor "grab", mouse parallax force 60 / smooth 10, click adds 4 dots, 120 fps cap.
- Fixed four faults found in the study: the canvas fills its section (not half as tall as wide),
  a 14-dot minimum on any screen (the site drops to 2–3 on phones), a 220-dot cap, and it respects
  `prefers-reduced-motion` (shows a still frame). Click adds dots only inside the section, not on
  links or buttons.
- Any section with class `fx-network` gets the effect; demo shows a rounded panel and a full-width
  banner, with checkboxes to switch each part on or off. Text is placeholder, not the site's (rule 3).
- Tested in the browser: dots render and move on both demos, mouse parallax shifts dots toward the
  cursor (measured +30px), grab lines work, 14-dot minimum holds at 375px. Proof:
  `prototypes/s4w-particle-network-desktop.jpg`, `s4w-particle-network-mobile.jpg`.

## [2026-12-08] build | Homepage replica (working HTML)
- The owner asked for the complete website as a working HTML file; chose "reference replica, homepage
  first". Built `prototypes/s4w-homepage-replica.html`: a standalone rebuild of the Hunarmand Punjab
  homepage structure — all 16 blocks in order, the design tokens, components and motion from
  [[s4w-hunarmand-homepage-study]]. No library (plain HTML/CSS/JS).
- **Not a copy (rules 3-4):** no reference logos, banners, photos, illustrations or text. All content
  is placeholder, names invented, media drawn as CSS placeholders; "Studio404" wordmark, not their logo.
- Sections: marquee bar, sticky header + off-canvas menu, hero slider (3 slides), about panel with the
  particle network, video gallery + playlist, scholarship flip cards, build-your-future, course
  categories (8 tiles), our courses (6 cards), who we are, 6-step how-it-works, digital economy,
  dark stats band with count-up, winners carousel, partner logo strip, green footer.
- **Study fixes folded in:** live hero text (not baked images) with dots/arrows and 5s autoplay; sticky
  header; one sign-in entry; light media placeholders (no eager iframes); AA-safe green #06774D for
  green text on white; `prefers-reduced-motion` respected; main/footer landmarks; one H1; visible focus
  ring; tel:/mailto: links; stats band reserves height so the count-up doesn't shift the page.
- Tested in the browser: renders clean (no console errors), particle canvas live, count-up runs
  (→500,000 / 30+ / 50,000 / 25+), flip/carousel/slider/drawer work, one H1, no overflow at 375px.
  Proof: `prototypes/s4w-homepage-replica-desktop.jpg`, `s4w-homepage-replica-mobile.jpg`.
- Next: owner to confirm scope for the other pages (pages study has the shared template and 6 banner types).

## [2026-12-08] mirror | Homepage exact copy (client work)
- Owner asked for the homepage "same to same" for a client to work on; chose "exact site copy".
  Saved the live homepage's own built files locally so it runs identically (not a rebuild).
- Location: `source-mirror/hunarmand-homepage/` (served as `hunarmand-homepage-copy` on port 5202).
  Files: `index.html` (shell), `static/css/main.c5ea9a63.css`, `static/js/main.0acde933.js` (React +
  Swiper/slick/tsParticles/AOS bundled), `static/media/` (logos, 6 course thumbs, FA + slick fonts),
  `images/` (5 hero banners + illustration), 3.webp, Abstract-...webp, favicon/manifest/logo192, README.
- Done as authorised client work (owner's explicit yes; rule 4 allows a source mirror with that yes).
  **Removed the trackers** (Facebook Pixel + Cloudflare beacon); nothing else changed.
- Tested on the local server: boots and renders exactly like the real site — real marquee, real header
  (Home…Help Desk, CANDIDATE LOGIN, APPLY NOW), real hero banners, green about panel with the live
  particle network (canvas 1296×648), video gallery, courses, stats, footer; mobile shows the hamburger.
  Needs internet for the CDN CSS, YouTube and hot-linked partner logos (same as the real site).
  Proof: `source-mirror/hunarmand-homepage-desktop.jpg`, `hunarmand-homepage-mobile.jpg`.
- Only the homepage's images were fetched; other pages' images will 404 until fetched. The content lives
  in the React bundle, so for easy text edits the plain-HTML rebuild in `prototypes/` is the editable one.

## [2026-12-08] mirror | Homepage copy extended to the whole site
- Owner asked to copy the other pages too. Since it is a Single Page App, one build already serves
  every route — only each page's images were missing. Pulled all bundled media from the build's
  `asset-manifest.json` (53 files: every course image, reward/scholarship/about/news art, fonts) plus
  all `images/` public files referenced in `main.js` (20 files). 0 failures.
- Added `serve.py` (SPA-fallback static server) so deep links like `/courses` and `/login` work on a
  direct open or refresh; pointed the `hunarmand-homepage-copy` preview at it. Updated the README.
- Verified on the local server: Home, Courses, About Us and Candidate Login all render exactly like the
  real site with no 404s — real course cards and images, the green particle banner on inner pages, and
  the real login form. Proof: `source-mirror/hunarmand-courses.jpg`, `hunarmand-login.jpg`.
- Mirror now 84 files, ~16.6 MB. Static front-end only (login/apply have no live backend). Folder name
  stays `hunarmand-homepage/` though it now serves the whole site.

## [2026-12-08] check | CNIC Student Record Search verified in the copy
- Owner asked to confirm the `/cnic-search` (Student Record Search) page works the same in the copy.
  Searched a test CNIC on the local copy: the page renders pixel-identical to production (same Jost/Poppins
  fonts, sizes, table layout, green/amber/blue status badges) and returned the correct record.
- **Why it works:** the build's API host is hard-coded to `https://backend.hunarmandpunjab.org.pk`, so the
  copy's dynamic features call the real backend. Read features (CNIC search) work live from the copy.
- **Caveat recorded in the copy's README:** write actions (login, apply, register, fee) from the copy also
  hit the **real production backend/DB** — repoint that URL to staging/mock to make the copy safe/standalone.
- No personal data saved to the repo (rule 2): the searched record was viewed only, not stored or committed.

## [2026-12-08] op | Hunarmand copy: live-data backend disabled, toggle saved
- Decoupled `source-mirror/hunarmand-homepage/` from production: repointed the API host hard-coded in `static/js/main.0acde933.js` from `https://backend.hunarmandpunjab.org.pk` to a dead placeholder (10 occurrences). The copy now reaches no production server.
- Added `set-backend.py` (toggle: `live` / `off` / `status`) and `BACKEND-SETUP.md` (full re-activation guide), so the real backend can be switched back on in future with one command. Updated README and wiki.
- Verified in the browser: CNIC search now fails safely ("Something went wrong", `ERR_NAME_NOT_RESOLVED`); every network request stays on localhost, none reaches the real backend. All static pages still render identically.
