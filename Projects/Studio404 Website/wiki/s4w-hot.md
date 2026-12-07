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
- **The whole public site is studied.**
  - Homepage: [[s4w-hunarmand-homepage-study]], covering both logged-in states, banners, spacing,
    every screen width, keyboard, speed and accessibility.
  - The other 17 pages, plus register, login and the missing 404 page:
    [[s4w-hunarmand-pages-study]].
  - Every background animation in full (homepage study, section 14): the tsParticles network with
    cursor lines and **mouse parallax** (the same on 12 pages), and the complaint portal's Vanta 3D globe.
  - 60 screenshots in `reference/hunarmand-punjab/screens/`.
- **Shared page recipe:** green particle banner → white content → dark stats band → green footer.
  The banner comes in 6 types.
- **Best components to learn from:**
  - the alternating 10-step timeline (How It Works)
  - the FAQ accordion whose open item turns green
  - the course detail page with a meta pill and an 8/4 call-to-action card
  - full-height login and apply cards
- **First prototype built:** `prototypes/s4w-particle-network.html` recreates the particle background
  in plain JS (no library), with the measured settings and four faults fixed (canvas fits, 14-dot
  floor, 220-dot cap, respects reduced motion). [[s4w-hunarmand-homepage-study]] section 14 has the settings.

## Reference site look (Hunarmand Punjab)
- **Colours:** brand green `#079560`, near-black `#1A1E1D`, body text `#3C4852`.
  Bootstrap `#198754` slips in on some buttons.
- **Fonts:** Jost headings (600) with Poppins body text.
- **Shapes:** pill buttons (radius 100px), cards with radius 10–15px, forms with radius 6px
  and 58px fields.
- **Spacing rhythm:** 8 / 16 / 24 / 30 / 48 / 64px.

## Lessons to carry into Studio404
1. **Borrow:** one page recipe, pill section labels, icon squares, numbered steps or timeline,
   the green-accordion FAQ, clear reward tiers, and a clear path towards Apply.
2. **Keep the colours, fonts, heading levels and footer the same on every page.** The site has
   3 greens, 4 web addresses, 6 pages with no footer and no 404 page.
3. **Phones:** never shrink buttons below 14px text or 44px height. The site uses 10px and 31px.
4. **Forms:** highlight the active field, lighten placeholders, use the right input types and masks,
   keep width 480–640px.
5. **Speed:** reserve image space (hero shift scores 0.36); use click-to-play video (pages load 17–26
   YouTube iframes at once).
6. **Accessibility:** white on `#079560` fails AA at 3.83:1 (`#06774D` reaches 5.6:1). One H1 per page,
   popups close with Escape, respect reduced motion.
7. **Keep facts in one place.** The site contradicts itself on course counts, fees and thresholds.

## Open threads
- Confirm what the Studio404 site is for (the [BRACKETS] above and in `CLAUDE.md`).
- Optional: study the signed-in candidate pages, layout only, in the owner's Chrome, with no
  personal data recorded. This needs the owner's yes.
- Optional: run Lighthouse/PageSpeed once the rate limit clears; test with a real screen reader.
- Next: turn these lessons into a sitemap and design tokens once the purpose is known.
