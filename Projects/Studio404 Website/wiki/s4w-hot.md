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
- Homepage study of Hunarmand Punjab: [[s4w-hunarmand-homepage-study]], plus 14 section screenshots in
  `reference/hunarmand-punjab/screens/`.
- Measured on the live page: 16 sections over 8,569px, Bootstrap 5.3 + React, Swiper and slick sliders,
  tsParticles, AOS fade-ups, a word-by-word heading reveal and a 2 s stats count-up.
- Logged-out view studied too (section 12):
  - The fee alert is replaced by a green 60 s scrolling marquee.
  - "Candidate Portal" becomes "Candidate Login".
  - The phone menu drops the account card.
  - The rest of the page is identical.

## Reference site look (Hunarmand Punjab)
- **Colours:** brand green `#079560`, near-black `#1A1E1D`, body text `#3C4852`.
- **Fonts:** Jost headings (600) with Poppins body text.
- **Shapes:** pill buttons (radius 100px), rounded cards (radius 10–23px), 2px dashed step cards.
- **Bands:** a green about panel with particles, a dark stats band and a green footer.

## Lessons to carry into Studio404 (see [[s4w-hunarmand-homepage-study]], sections 9–10)
1. **Borrow:** one strong brand colour, pill section labels, icon squares, numbered step cards, the card
   face-swap hover, and a clear funnel towards Apply.
2. **Avoid: 26 YouTube iframes loaded at once** (≈20 s full load). Use click-to-play video thumbnails instead.
3. **Avoid: hero text baked into images.** It is unreadable on phones and invisible to search and screen readers.
4. **Avoid: broken HTML basics.** These include `<button>` inside `<a>`, three H1s, and `#` phone/email links.
5. **Avoid: hot-linked third-party logos**, stray Bootstrap blue, and copy typos.

## Open threads
- Confirm what the Studio404 site is for (the [BRACKETS] above and in `CLAUDE.md`).
- Study the reference site's other 17 pages (list in section 11 of [[s4w-hunarmand-homepage-study]]).
- Not tested yet: screen reader, console errors, Lighthouse scores.
