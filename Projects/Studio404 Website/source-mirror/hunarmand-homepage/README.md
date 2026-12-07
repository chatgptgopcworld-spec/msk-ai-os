# Hunarmand Punjab — homepage copy (exact, local)

A local, same-to-same copy of the live homepage at https://hunarmandpunjab.org.pk/,
saved 2026-12-08 for client work. It is the site's own built files (React / Create React
App), so it looks and behaves exactly like the real homepage.

## Run it
It is a Single Page App that uses absolute paths, so open it through a local web server
(not by double-clicking `index.html`):

```
python -m http.server 5202 --bind 127.0.0.1 --directory .
```

Then open http://localhost:5202/ . (In this vault it is also wired as the
`hunarmand-homepage-copy` preview in `.claude/launch.json`.)

## What is included
- `index.html` — the page shell (trackers removed, see below).
- `static/css/main.c5ea9a63.css` — the site's full stylesheet.
- `static/js/main.0acde933.js` — the site's app bundle (React + Swiper, slick, tsParticles,
  AOS, Bootstrap are inside it).
- `static/media/…` — logos, 6 course thumbnails, the Font Awesome and slick webfonts.
- `images/…` — the 5 hero banners and the illustration.
- `3.webp`, `Abstract-Profile-Photo-Instagram-Post-1.webp` — two more illustrations.
- favicon, manifest, logo192.

## Notes for whoever works on this
- **Needs internet** for the parts the real site also loads from elsewhere: Bootstrap and
  Font Awesome CSS (jsDelivr / cdnjs), the YouTube videos, and the hot-linked partner logos
  (Shutterstock, Google image cache, logowik) and the marquee icon (icons8).
- **Removed:** the Facebook Pixel and the Cloudflare analytics beacon (tracking). Nothing else
  was changed.
- The page content lives inside the React bundle (`main.js`), so editing text means editing
  that build. For an easy-to-edit plain-HTML version instead, see the rebuilds in
  `../../prototypes/`.
- Deep links (e.g. `/courses`) need a server that serves `index.html` for every route; the
  homepage (`/`) works as-is.
- Only the **homepage**'s images were downloaded. Other pages will show broken images until
  their assets are fetched too.
