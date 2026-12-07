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
