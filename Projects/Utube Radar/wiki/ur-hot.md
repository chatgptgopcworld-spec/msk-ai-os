---
type: hot-cache
updated: 2026-12-03
word_budget: 500
---
# Utube Radar: hot cache

## What this is
Work on **Utube Radar** (https://utuberadar.com), the owner's own site (confirmed 3 Dec 2026): free, researched YouTube niches plus paid Claude editing
templates (PKR 1,500 each) and Premium Membership (PKR 6,500 for 4 months; bank transfer, Easypaisa, JazzCash).

## Done so far (3 Dec 2026)
- Full UI/UX capture of the public pages: 35 pages (14 niche, 11 template and the main pages) plus one filtered
  list and the 404, at desktop, tablet and mobile widths; section and component crops; interaction states;
  home scroll videos.
- [[ur-design-system]]: tokens, fonts, element specs, states, motion, breakpoints, page inventory.
- [[ur-ui-ux-report]]: strengths and 10 issues. Gallery: `ui-ux/ur-gallery.html`.

## Look
Near-black `#050408`, violet `#d646ff`/`#f0aaff` and red `#ff2d55`; Sora, Inter, JetBrains Mono; pill buttons,
glass cards, radar motif; evidence labels (Verified, Estimate, Editorial, Pending).

## Top issues (see [[ur-ui-ux-report]])
1. A demo template has an active Buy button while its page says no files exist yet (button not clicked).
2. Privacy, Terms and Refunds are still marked "Draft".
3. Niche page section numbers do not match the contents list.
4. The 239-row channel table sits in a small scroll box; "Top video" is cut off at 1440 px.
5. Sitemap lists 9 URLs; niche and template pages are missing.

## Open threads
- Not captured: signed-in screens, payment form, downloads, sign-in code step, `/admin/`.
- Not tested: speed, screen reader, console errors.
- No offline source mirror saved.
- The 10 issues are not fixed yet. [Source code location not yet recorded.]
