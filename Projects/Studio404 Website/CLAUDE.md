# Studio404 Website: project schema (inside MSK AI OS)

**What this is:** work on the **Studio404 Website** [owner to confirm: which Studio 404 business it is for, who
it is aimed at, the planned pages and the tech stack]. Created 2026-12-08. The first job (2026-12-08) was a
reference study of an existing education website, **Hunarmand Punjab** (https://hunarmandpunjab.org.pk/),
starting with its homepage: every UI/UX component, token, section size, animation and asset.

Paths are relative to this folder (`Documents\MSK AI OS\Projects\Studio404 Website`). Nothing here is written
outside it, except the registration lines the vault map asks for.

**Read order:** this file → `wiki/s4w-hot.md` → `wiki/s4w-index.md` → last 5 entries of `wiki/s4w-log.md`.

## Layout
```
raw/                                   Sources for this project (immutable).
reference/hunarmand-punjab/            Study of hunarmandpunjab.org.pk (a third-party site).
  s4w-hunarmand-homepage-study.md      Homepage study: page map, tokens, components, buttons, motion,
                                       assets, phone view, strengths, problems, pages still to study.
  screens/hp-desk-*, hp-mob-*          Section screenshots (desktop 1709px, phone 500px).
wiki/s4w-hot.md                        Hot cache (~500 words, rewritten in full).
wiki/s4w-index.md                      Catalogue of pages.
wiki/s4w-log.md                        Append-only log: "## [YYYY-MM-DD] op | Title".
```

## Rules
1. **Reference sites are read-only.** Study them by reading pages only: no form submits, sign-ups,
   payments or account changes. Some pages open signed in to the owner's own candidate account there;
   never act on that account.
2. **No personal data in files or screenshots** (names, roll numbers, CNIC, fee details from any
   signed-in view). Crop or skip such screenshots.
3. **Inspiration, not a copy.** Take structure, patterns and lessons from reference sites. Don't reuse
   their logos, banners, photos, illustrations or text in the Studio404 site.
4. **No source mirror** (another site's HTML, CSS, JS, fonts or images saved for offline use) without the
   owner's yes.
5. **Don't mix projects:** nothing from other projects goes here, and nothing from here goes there
   (HR ICS (PWD) STUDIO 404, AI Automation - Studio-404 and StudioMirror are separate projects).
6. Truth first: report only what was measured or seen; unknowns stay in [BRACKETS].

## Operations
Query / ingest / lint / hot cache: follow the vault skills (`AIOS/msk-skill-map.md`) with this project's
`s4w-` files. New reference studies go under `reference/<site-slug>/` with an `s4w-` prefixed report.

## Git
No repo of its own; tracked by msk-ai-os. The screenshots are small (≈1 MB in all) and are tracked.
