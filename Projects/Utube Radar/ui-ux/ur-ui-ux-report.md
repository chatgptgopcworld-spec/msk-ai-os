# Utube Radar: UI/UX capture report (2026-12-03)

Site: https://utuberadar.com. Public, signed-out pages only. Nothing was submitted, bought or signed into.

Open [ur-gallery.html](ur-gallery.html) to browse everything. Tokens and element specs: [ur-design-system.md](ur-design-system.md).

## What was captured

| Folder | Contents |
|---|---|
| `screens/desktop`, `tablet`, `mobile` | Full page and first screen of 35 pages, plus one filtered niche list and the 404 (1440, 820 and 390 px wide) |
| `sections/` | Desktop crop of each page section and footer |
| `components/` | Nav, cards, tables, forms, price plan, filters, footer and more |
| `states/` | Hover, keyboard focus, open FAQ, search match and empty, filter chip, mobile menu, hero animation frames |
| `video/` | Home page scroll recording, desktop and mobile |
| `data/` | Per-page headings, text, links, buttons, inputs and style counts (JSON) |

Pages: home, niches, 14 niche detail pages, templates, 11 template detail pages, about, FAQ, account, premium membership, privacy, terms, refunds, 404.

## Visual language

- Near-black base `#050408` with two accents: violet `#d646ff` / `#f0aaff` and red `#ff2d55`.
- Sora for headings (light weight, tight tracking), Inter for body, JetBrains Mono for labels and data.
- Pill buttons and chips; 14 px and 22 px card radii; thin violet-tinted borders; blurred glass surfaces.
- Radar motif throughout: logo, dotted globe in the hero, rings behind the final call to action, 404 and empty search.
- Each category has its own hue, carried into its icon orb, card hover glow and detail page header.
- Evidence labels (Verified, Estimate, Editorial, Pending) colour-code how reliable each statement is.

## UX flow

Home → niche library (search, sort, category chips) → niche detail (contents list, channel table, sources) → matching templates → template detail → buy one (PKR 1,500) or Premium Membership (PKR 6,500 for 4 months). Sign-in is by emailed 6-digit code.

## What works well

- One consistent set of design tokens across every page.
- Visible 2 px focus outline and a "Skip to content" link.
- One H1 on every captured page; no visible form field without a label.
- Niche cards still show with JavaScript turned off.
- Designed 404 page and empty search state.
- Honest labelling: demo records, evidence levels and "what is not included" are stated openly.
- A reduced-motion style rule exists.

## Issues found

| # | Priority | Issue | Evidence | Suggested fix |
|---|---|---|---|---|
| 1 | High | A demo template offers an active "Buy this template" button (PKR 1,500) while the same page says it is a planned template with no files yet. The button was not clicked, so what happens next is unverified. | `/templates/stick-story/` | Replace with "Notify me" until files exist |
| 2 | High | Privacy, Terms and Refunds are marked "Draft". The privacy draft says it does not yet name the operator's legal name or governing country. | `/privacy/`, `/terms/`, `/refunds/` | Finalise before taking payments |
| 3 | Medium | Section numbers do not match the contents list: the list runs 01 to 07, the headings run 01, a star, then 02 to 06. | History niche page | Number the channel section 02 and shift the rest |
| 4 | Medium | The channel table holds 239 rows in a 638 px inner scroll box, and at 1440 px it is wider than its box (975 vs 854 px), so "Top video" is cut off. On phones only the first columns show. | `/niches/history-breakout-channels/` | Paginate or "show more"; wrap or drop columns; card layout on phones |
| 5 | Medium | The sitemap lists 9 URLs; none of the 14 niche or 11 template pages is in it. | `/sitemap-index.xml` | Add the detail pages |
| 6 | Medium | The hero's "Browse Templates" button is nearly transparent and sits over the bright dotted globe, so it reads poorly. At 360x640 the stats panel starts exactly where the button ends. | `states/mobile-390x844-hero.png`, `states/mobile-360x640-hero.png` | Give the button a solid dark fill; add spacing |
| 7 | Low | Privacy page scrolls sideways on a 390 px phone (404 px wide), caused by the data table. | `states/mobile-privacy-table.png` | Let the table scroll in its own box or stack rows |
| 8 | Low | Typo: "for 4months". | `/access/` first paragraph | "for 4 months" |
| 9 | Low | Faint text `#5b637a` has 3.42:1 contrast (below 4.5:1) at 10 to 12.5 px: category counts, copyright and disclaimer. | Home | Use `--muted` `#8891a8` (6.49:1) |
| 10 | Low | Footer links are 19 px tall on mobile, small to tap. | Footer | At least 24 px, ideally 44 px |

## Not covered

- Signed-in screens (account dashboard, payment form, downloads) and the sign-in code step.
- The hidden `/admin/` link was not opened.
- Newsletter and sign-in forms were not submitted.
- No speed (Lighthouse) or screen-reader test. Console errors were not assessed, because the capture blocked the analytics script.
- Issues 3 and 4 were measured on the History niche page; other niche pages were captured but not measured.
- The site's source files (HTML, CSS, JS, fonts, images) were not saved as an offline copy.
