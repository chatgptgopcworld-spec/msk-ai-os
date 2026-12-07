---
type: hot-cache
updated: 2026-12-08
word_budget: 500
---
# Studio404 Website: hot cache

## What this is
Work on the **Studio404 Website** [owner to confirm: which business, audience, pages and tech stack].
The project started on 8 Dec 2026 by studying a reference site, **Hunarmand Punjab**
(https://hunarmandpunjab.org.pk/), a Punjab digital-skills training initiative.

## Done so far (8 Dec 2026)
- **Homepage fully studied:** [[s4w-hunarmand-homepage-study]], plus 28 screenshots in
  `reference/hunarmand-punjab/screens/`.
- **Page structure:** 16 sections over 8,569px. Built with Bootstrap 5.3 + React.
- **Motion:** Swiper and slick sliders, tsParticles, AOS fade-ups, a word-by-word heading reveal
  and a 2 s stats count-up.
- **Logged out vs logged in** (section 12):
  - A green 60 s marquee replaces the fee alert.
  - "Candidate Login" replaces "Candidate Portal".
  - The rest of the page is identical.
- **Gap-fill** (section 13):
  - the 5 hero banners (1600×662) and what each one says
  - spacing for every section
  - layouts from 375 to 2560px
  - keyboard and focus
  - speed
  - automated accessibility

## Reference site look (Hunarmand Punjab)
- **Colours:** brand green `#079560`, near-black `#1A1E1D`, body text `#3C4852`.
- **Fonts:** Jost headings (600) with Poppins body text.
- **Shapes:** pill buttons (radius 100px), rounded cards (radius 10–23px), 2px dashed step cards.
- **Bands:** a green about panel with particles, a dark stats band and a green footer.
- **Spacing rhythm:** 8 / 16 / 24 / 30 / 48 / 64px.

## Lessons to carry into Studio404 (see sections 9–10 and 13 of the study)
1. **Borrow:** one strong brand colour, pill section labels, icon squares, numbered step cards, the card
   face-swap hover, and a clear funnel towards Apply.
2. **Avoid: 26 YouTube iframes loaded at once** (≈12–20 s full load). Use click-to-play thumbnails.
3. **Avoid: hero text baked into images.** It is unreadable on phones, invisible to search, and its
   mistakes can't be fixed (wrong domain, "Scolarship").
4. **Reserve space for sliders and counters.** The hero slider alone gives CLS 0.36 (poor).
5. **Check contrast early.** White on `#079560` is 3.83:1 and fails AA. `#06774D` gives 5.6:1.
6. **Build accessibility in:**
   - landmarks and a proper H1→H2 outline
   - a visible focus ring
   - keyboard-reachable video thumbnails
   - reduced-motion support
7. **Avoid broken HTML basics:** a `<button>` inside an `<a>`, three H1s, `#` phone/email links,
   hot-linked third-party logos.

## Open threads
- Confirm what the Studio404 site is for (the [BRACKETS] above and in `CLAUDE.md`).
- Study the reference site's other 17 pages (list in section 11 of [[s4w-hunarmand-homepage-study]]).
- Optional: run Lighthouse or PageSpeed once its rate limit clears, and test with a real screen reader
  (NVDA).
