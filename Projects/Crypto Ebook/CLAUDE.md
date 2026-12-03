# Crypto Ebook: project schema (inside MSK AI OS)

**What this is:** the owner's paid ebook product **Advanced Crypto Trading: Premium Edition 2026**
(brand "SK Holdings"), rebuilt on 2026-12-04 from the owner's own research PDF into a premium
black-and-gold ebook with five bonus tools and a sales kit.

Paths are relative to this folder (`Documents\MSK AI OS\Projects\Crypto Ebook`). Nothing here is written
outside it, except the registration lines the vault map asks for.

**Read order:** this file → `wiki/cx-hot.md` → `wiki/cx-index.md` → last 5 entries of `wiki/cx-log.md`.

## Layout
```
raw/                     The original research PDF (immutable).
build/                   Generator (Python): HTML + inline SVG → PDF via Playwright and MS Edge.
  c1.py..c4.py           Book content (cover, modules 1-11, Pro Vault, glossary, bonus, disclosure).
  kit.py, charts.py      Page components and the SVG chart library (seeded candles, RSI, BB...).
  coins.py               Original vector coin art (medallions, watermarks).
  theme.css, theme-dark.css, fonts/, assets/shots/   Styles, fonts (OFL), upscaled original screenshots.
  build.py               Builds the book; --light builds the print edition.
  fieldmanual.py, toolkit_xlsx.py, app.py, mockup.py  Bonus files and the sales mockup.
deliverables/            What buyers get (PDFs are git-ignored: rebuild them).
seller-kit/              Sales copy, mockup, cover image, ZIP bundles (ZIPs git-ignored).
wiki/cx-hot.md           Hot cache (~500 words, rewritten in full).
wiki/cx-index.md         Catalogue of pages.
wiki/cx-log.md           Append-only log: "## [YYYY-MM-DD] op | Title".
wiki/cx-product.md       What the product contains, fact corrections, sources, open items.
```

## Rebuild
Needs Python 3 with playwright, pymupdf, openpyxl, and Microsoft Edge. From `build/`, with
`PYTHONIOENCODING=utf-8`:
```
python build.py            # Premium Edition (dark)
python build.py --light    # Print Edition
python fieldmanual.py      # needs the Print Edition first
python toolkit_xlsx.py
python app.py
python mockup.py           # needs the Premium Edition first
```
`build.py` prints `OVERFLOW: []` when every page fits; anything listed there must be fixed.
The ZIPs in `seller-kit/` are made by a short script (see [[cx-log]]): rebuild them after any change.

## Rules
1. **Honest product:** no income claims, fake reviews, fake signals or performance numbers. Examples
   are labelled hypothetical or illustrative.
2. **Facts:** market facts were checked on 2026-12-04 (see [[cx-product]]); recheck before a new edition.
3. Coin symbols identify assets only; keep the "no endorsement" lines.
4. **Don't mix projects:** nothing from other projects goes here, and nothing from here goes there.
5. Unknowns stay in [BRACKETS].

## Operations
Query / ingest / lint / hot cache: follow the vault skills (`AIOS/msk-skill-map.md`) with this project's
`cx-` files.

## Git
No repo of its own; tracked by msk-ai-os. Generated PDFs, book HTML and ZIPs are ignored by this
folder's `.gitignore`.
