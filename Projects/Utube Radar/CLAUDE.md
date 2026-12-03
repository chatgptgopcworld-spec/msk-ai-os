# Utube Radar: project schema (inside MSK AI OS)

**What this is:** work on **Utube Radar**, the owner's own site (https://utuberadar.com), a site offering free YouTube niche research
and paid Claude editing templates. The first job (2026-12-03) was a full UI/UX capture of its public pages.
The owner confirmed on 2026-12-03 that the site is theirs. [Where its source code lives is not yet recorded.]

Paths are relative to this folder (`Documents\MSK AI OS\Projects\Utube Radar`). Nothing here is written
outside it, except the registration lines the vault map asks for.

**Read order:** this file → `wiki/ur-hot.md` → `wiki/ur-index.md` → last 5 entries of `wiki/ur-log.md`.

## Layout
```
raw/                      Sources for this project (immutable).
ui-ux/ur-ui-ux-report.md  What was captured and the issues found.
ui-ux/ur-design-system.md Tokens, fonts, element specs, states, motion, page inventory.
ui-ux/ur-gallery.html     Browsable gallery of the screenshots and videos.
ui-ux/screens|sections|components|states|video|data/   Capture output (about 114 MB, git-ignored).
tools/ur_*.py             Capture, verify and build scripts.
wiki/ur-hot.md            Hot cache (~500 words, rewritten in full).
wiki/ur-index.md          Catalogue of pages.
wiki/ur-log.md            Append-only log: "## [YYYY-MM-DD] op | Title".
```

## Rules
1. **Live site:** read-only unless the owner asks otherwise (no sign-in, form submits, purchases or `/admin/`).
   Every change needs the owner's approval and a fresh backup first.
2. **No source mirror** (the site's HTML, CSS, JS, fonts or images saved for offline use) without the owner's yes.
3. **Don't mix projects:** nothing from other projects goes here, and nothing from here goes there.
4. Truth first: report only what was captured or measured; unknowns stay in [BRACKETS].

## Rebuild the capture
Needs Python with Playwright, installed Google Chrome and ffmpeg. Run from this folder, in order:
```
python tools/ur_capture_pages.py
python tools/ur_capture_components.py
python tools/ur_capture_extra.py
python tools/ur_verify.py
python tools/ur_build_docs.py
```
`ur_capture_components.py` reports a few misses (some selectors, video recording); `ur_capture_extra.py`
captures those. A rerun overwrites `ui-ux/` output and `ur-design-system.md`, `ur-gallery.html`;
`ur-ui-ux-report.md` is written by hand and is not regenerated.

## Operations
Query / ingest / lint / hot cache: follow the vault skills (`AIOS/msk-skill-map.md`) with this project's
`ur-` files.

## Git
No repo of its own; tracked by msk-ai-os. Capture output is ignored by this folder's `.gitignore`, so on
another computer rerun the scripts to get the images back.
