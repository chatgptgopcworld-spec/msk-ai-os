# Hunarmand Punjab — site copy (exact, local)

A local, same-to-same copy of the live site at https://hunarmandpunjab.org.pk/,
saved 2026-12-08 for client work. It is the site's own built files (React / Create React
App), so it looks and behaves exactly like the real site. Because it is a Single Page App,
one build serves **every page** — Home, Courses, course detail, Laptop/Solar Rewards,
Scholarship Card, About, How It Works, FAQs, Contact, News, Apply, Login, Register, etc.

## Run it
It is a Single Page App that uses absolute paths, so open it through a local web server
(not by double-clicking `index.html`). Use the included server — it adds a route fallback so
deep links like `/courses` and `/login` work on a direct open or refresh:

```
python serve.py           # http://127.0.0.1:5202
```

(In this vault it is also wired as the `hunarmand-homepage-copy` preview in
`.claude/launch.json`. A plain `python -m http.server` also works, but then only `/` loads
directly — inner pages must be reached by clicking, not by typing the URL.)

## What is included
- `index.html` — the page shell (trackers removed, see below).
- `static/css/main.c5ea9a63.css` — the site's full stylesheet.
- `static/js/main.0acde933.js` — the site's app bundle (React + Swiper, slick, tsParticles,
  AOS, Bootstrap are inside it).
- `static/media/…` — all bundled images for every page (course thumbnails, reward and
  scholarship art, team/news/grow graphics) plus the Font Awesome and slick webfonts.
- `images/…` — the public images (5 hero banners, illustrations, about/scholarship/solar/FAQ art).
- `serve.py` — the small SPA-fallback server above.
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
- Every page's bundled images were downloaded, so all public pages render.
- **The copy talks to the site's real backend** at `https://backend.hunarmandpunjab.org.pk`
  (the API host is hard-coded in `main.js`). So dynamic, read-only features work live from the
  copy — e.g. the CNIC **Student Record Search** returns the real record, pixel-identical to
  production (verified 2026-12-08).
- **Warning:** because of that, **write** actions from this copy — Candidate Login, Apply Now,
  Register, fee/challan steps — also hit the **real production backend and database**. Do not
  submit real or test data from this copy unless you intend it to land in production. To make the
  copy safe/standalone, repoint that backend URL in `main.js` to a staging API or a mock.
