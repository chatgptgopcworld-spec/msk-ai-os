---
type: source
domains: [business, design, web]
sources: []
created: 2026-12-08
updated: 2026-12-08
status: active
---

# Hunarmand Punjab: homepage UI/UX study

Reference study for the **Studio404 Website** project ([[s4w-hot]]). Site: https://hunarmandpunjab.org.pk/ (studied 2026-12-08 in Chrome, desktop window 1740×1400 / page viewport 1709px wide, plus a 500px-wide phone check).

All numbers below were read from the live page (computed CSS, DOM sizes, slider configs), not estimated.
The page was studied in **both states**:
- **Logged in** to a candidate account, in Chrome.
- **Logged out**, in the Claude app's built-in browser, at the same 1724×1215 window and at a 375px phone width (2026-12-08).

Only the top bar, the header login button and the phone menu differ between the two (see **section 12**). Everything else is the same.

Screenshots are in the `screens/` folder next to this file:
- `hp-desk-*`, `hp-mob-*`: logged in (desktop, phone)
- `hp-out-*`: logged out

---

## 1. At a glance

| Item | Value |
|---|---|
| Page height (desktop) | 8,569 px (≈7 screens) · phone: 12,430 px |
| Sections | 16 blocks (alert bar → footer) |
| Built with | React single-page app (Create React App build: `static/js/main.*.js`) |
| CSS framework | Bootstrap 5.3.7 (CDN) + one custom stylesheet `main.*.css` |
| Icons | Font Awesome 6.5 (loaded twice: CDN + bundled) + React-Icons SVGs in footer |
| Sliders | Swiper (hero), react-slick (winners videos, partner logos) |
| Effects | tsParticles (about panel), AOS (fade-up), custom word-by-word text reveal, stats count-up, CSS marquee (logged out) |
| Fonts | **Jost** (headings) + **Poppins** (body/UI) from Google Fonts |
| Tracking | Facebook Pixel, Cloudflare Web Analytics |
| Developer | QuantumBases (`meta author`, `link rel=author`) |
| Load | DOM ready ≈1.0 s · full load ≈**20.7 s** (26 YouTube iframes) · ≈2.8 MB own files, 83 requests |

---

## 2. Page map (desktop, top to bottom)

| # | Section | Top (px) | Height | Background | Layout |
|---|---|---|---|---|---|
| 1 | Fee alert bar (logged in) **or** marquee bar (logged out) | 0 | 36 / 42 | Red→amber gradient / green | Centred line / scrolling ticker |
| 2 | Header / navbar | 36 | 67 | White | Logo · 7 links · 2 pill buttons |
| 3 | Hero slider | 102 | 707 | Full-bleed image banners | Swiper, 5 slides |
| 4 | About panel ("Hunarmand Punjab") | 857 | 339 | Green #079560, top corners 50px | Centered text + particles |
| 5 | Video gallery | 1186 | 640 | White card, radius 30 | Main video + scroll playlist |
| 6 | Scholarship Card Benefits | 1836 | 494 | White | Heading + 4 flip cards |
| 7 | Build Your Future | 2331 | 708 | White | 2 columns: text / illustration |
| 8 | Courses Category | 3039 | 451 | Light grey #F7F7F7, full width | 4×2 tile grid |
| 9 | Our Courses | 3490 | 1374 | White | Header row + 3×2 course cards |
| 10 | Who We Are | 4864 | 732 | White | 2 columns: illustration / text |
| 11 | How to Get Started (steps) | 5596 | 456 | White | 6 dashed step cards in a row |
| 12 | Digital Economy | 6052 | 732 | White | 2 columns: illustration / long text |
| 13 | Why choose (stats) | 6784 | 448 | Dark #1A1E1D, full width | 4 big numbers |
| 14 | Scholarship Card Winners | 7280 | 351 | White | Video carousel, 3 visible |
| 15 | Learning Ecosystem (partners) | 7631 | 296 | White | Auto-scrolling logo strip |
| 16 | Footer + copyright | 7927 | 642 | Green #079560 | 4 columns + bottom bar |

**Section rhythm:** content sits in a Bootstrap `.container` (1320px wide at ≥1400px, 12px side padding, 24px gutters). Most sections use `pt-5 pb-5` = **48px** top and bottom. Only three blocks go full-bleed: the hero, the grey category band and the dark stats band (plus the footer).
**Colour rhythm:** white → green → white → grey → white → dark → white → green. The green and dark bands break up the long page.

---

## 3. Design tokens

### 3.1 Colours

Declared as CSS variables in `:root`:

| Token | Hex | Used for |
|---|---|---|
| `--primary-color` | **#079560** | Brand green: buttons, labels, icons, panels, footer, links on hover |
| `--secondary-color` / `--dark-color` | **#1A1E1D** | Stats band, nav text, tile borders |
| `--neutral-color` | #687079 | Small grey captions ("View Course") |
| body text | **#3C4852** | All paragraphs and section headings |

Other colours found in the computed styles:

| Hex / value | Where |
|---|---|
| #FFFFFF | Page background, cards, text on green |
| #F7F7F7 | Courses Category band |
| #A7A7A7 | 3px border on scholarship cards |
| #F0AD4E | Filled rating stars · #CCCCCC empty stars |
| #747474 | Step-card body text |
| #333333 | "Video Playlist" title |
| #000000 | Pill label on the green about panel, video backdrops |
| #FF0000 | Round play button on video thumbnails |
| #F8F9FF | Active playlist thumbnail background |
| `linear-gradient(90deg, #B91C1C, #DC2626 50%, #B45309)` | Fee alert bar |
| `rgba(13,226,173,0.09)` | Course-category tile hover tint |
| `rgba(7,149,97,0.36) 0 1rem 3rem` | Green glow shadow on card hover |

**Off-brand leftovers:** the playlist scrollbar uses a Bootstrap **blue** gradient (#007BFF → #0056B3); the active video thumbnail has a blue focus ring (`rgba(0,123,255,.25)`); the Swiper theme is #007AFF; `meta theme-color` is #000000. None of these match the green brand.

### 3.2 Typography

- **Headings:** Jost (variable 100–900), mostly **600**.
- **Body, nav, buttons, cards:** Poppins 400 / 500 / 600 / 700 (195 text elements in Poppins vs 29 in Jost).
- **Default:** 16px / 24px line height (1.5), colour #3C4852.
- **Long paragraphs:** `.l-h-1` = line height **1.8em** (15px / 27px).
- Mostly no letter-spacing; uppercase is used only in the nav.

| Role | Font | Size / line-height | Weight | Colour |
|---|---|---|---|---|
| Hero-style H1 ("Build Your Future…") | Jost | **50 / 60** | 600 | #3C4852 |
| Band titles (H1: "Why choose…", "…Winners") | Jost | **40 / 48** | 600 | white / #3C4852 |
| Section H2 | Jost | **32 / 38.4** | 600 | #3C4852 |
| Stats numbers | Poppins | **48 / 72** | 600 | white |
| Step numbers "01–06" | Jost | 30 | 700 | green at 15% opacity |
| Card titles (scholarship cards) | Jost | 24 / 28.8 | 500 | white |
| Course title / "Our Mission" | Poppins | 20 / 30 | 600 | #3C4852 |
| Footer column headings | Jost | 18 / 21.6 | 700 | white |
| Body | Poppins | 16 / 24 | 400 | #3C4852 |
| Section paragraphs | Poppins | 15 / 27 | 500 | #3C4852 |
| Pill labels, small text | Poppins | 14 / 21 | 600 | white |
| Nav links | Poppins | **13** uppercase | 600 | #1A1E1D → green |
| Header buttons | Poppins | 12.5 | 600 | — |
| Captions ("By Hunarmand Punjab") | Poppins | 12 | 400 | green |

Utility classes in their CSS: `.font-12 … .font-48` (each sets a size and usually weight 600) and `.weight-400 … .weight-700`.
**Phone sizes (≤992px):** 48 → 28, 32 → 22, the 50px hero H1 → 27.

### 3.3 Shape, borders, shadows

- **Radius scale:** 8 (buttons, thumbnails) · 10 (cards, tiles, step cards) · 12 (video cards) · 20 (pill labels) · 23 (scholarship cards) · 30 (video gallery card) · 50 (top corners of the about panel) · 100px (pill buttons) · 50% (social / play buttons).
- **Borders:** 1px solid green (outline buttons, icon squares) · 1px solid #1A1E1D (category tiles) · 2px dashed green (step cards) · 3px solid #A7A7A7 (scholarship cards) · 2px solid white (back-face button).
- **Shadows:**
  - `0 10px 30px rgba(0,0,0,.2)` on video cards
  - `0 0 20px rgba(94,94,94,.4)` on course cards
  - `0 2px 4px rgba(0,0,0,.1)` on thumbnails
  - green glow on hover (see 3.1)

### 3.4 Breakpoints

Mostly Bootstrap's (576 / 768 / 992 / 1200 / 1400), plus many one-off custom ones (320, 375, 420, 430, 480, 600, 769, 1024, 1025, 1300, 1320, 1499). The navbar collapses below **1200px** (`navbar-expand-xl`).

---

## 4. Section-by-section components

### 4.1 Fee alert bar (logged-in only)
- 36px tall; red→amber gradient; Font Awesome warning icon; white 13px semi-bold text, centred.
- Message: "Fee Pending: Your challan / PSID has been generated. Please pay your processing fee to confirm your admission."
- `d-none d-md-block`: **hidden below 768px**, so phone users never see this important notice.
- Logged out, this slot holds a green scrolling marquee instead (see section 12).

### 4.2 Header / navbar
- White, 67px tall, edge to edge (`container-fluid`, 24px side padding). **Not sticky:** it scrolls away.
- **Logo:** PNG shown at 97×44 (file is 356×161).
- **7 links:** Home, Courses, Laptop Rewards, Solar Rewards, Scholarship Card, About Us, Help Desk ▾.
  - Poppins 13px 600 uppercase, padding 7.2×9.6px.
  - Active link and hover turn green (0.15s colour transition).
- **Help Desk dropdown** (white, 191px wide, radius 6, no shadow) has 6 items: How to Apply, FAQs, Contact Us, Events & News, Certificate, Student Verification (CNIC search).
- **Right side buttons:**
  - **Candidate Portal:** outline pill, 146×36
  - **APPLY NOW:** solid green pill, 111×36
  - Both are 12.5px / 600 with 9×18 padding and radius 100px.
  - Logged out, "Candidate Portal" becomes a plain "CANDIDATE LOGIN" text button with an icon (see section 12).
- **Below 1200px:** a hamburger opens a Bootstrap **off-canvas menu from the right** (full width on phones). When logged in, it starts with an account card: avatar initial, name, roll-number badge, then Admission Login, My Profile, Fee & Payments, My Progress, Complaints & Help, LMS ↗, and an outlined red Logout button. Below that is a "Site Navigation" list and the two CTA buttons.

### 4.3 Hero slider (`hp-desk-01`)
- **Swiper:** 5 slides, loop, **autoplay every 3,000ms**, 300ms slide transition, `spaceBetween: 5`, **no arrows and no dots**, drag/grab cursor, keeps playing after the user interacts.
- Each slide is one JPEG banner: 1600×662 (ratio ≈2.42:1), stretched to 1709×707 on this screen (`object-fit: fill`), so it is slightly upscaled.
- **All text is baked into the images:**
  - Urdu tagline "ہنر سے کامیابی تک"
  - photo-collage slides of "Brain-a-thon" winners
  - "Meet Nimra / Adeel Ahmad – Won E-Bike" winner banners
  - UAN 03-111-133-053 and the website URL in a green pill strip
- Alt texts are just "Hero 1" … "Hero 5".
- **Banner art style:** soft photo background, white/orange rounded photo frames, green brand block, orange highlight words.

### 4.4 About panel (`hp-desk-01/02`)
- Green #079560 block, 1296×339, **top corners rounded 50px**, 50px top/bottom padding.
- **Particles background (tsParticles):**
  - 100 white circles, size 1–10, opacity 0.1–0.5
  - joined by white lines (150px reach, 0.4 opacity, 1px)
  - drifting at speed 2
  - **hover = "grab"** (lines reach to the cursor), **click = "push"** (adds particles)
- **Black pill label** "Hunarmand Punjab": 14px 600 white, padding 5×15, radius 20.
- Paragraph: white 16px, **60% width (720px), centred**, with bold names.

### 4.5 Video gallery (`hp-desk-02`)
- White card 1218×640, radius 30, padding 20, **lifted 10px up so it overlaps the green panel** above.
- **Left:** main YouTube player (16:9 iframe, rounded 20px).
- **Right:** 229px "Video Playlist" column, 600px tall.
  - Title in Jost 17.6px 600 with a 2px green underline.
  - Scrollable list of 10 thumbnails (YouTube `mqdefault` 320×180 → 211×120), radius 8, light shadow.
  - **Hover:** lifts 2px, green border, dark overlay with a red round ▶ button.
  - **Active:** green border plus a blue ring.
  - Custom 8px scrollbar (blue in Chrome, green in Firefox).
- **Phone:** stacks vertically; the playlist becomes 300–350px tall, and a horizontal row below 480px.

### 4.6 Scholarship Card Benefits (`hp-desk-03`, hover `hp-desk-10`)
- H2 "Scholarship Card Benefits" with the **word-reveal effect**, a centred paragraph (eligibility: 85%+ in the Final Evaluation Test), then **4 cards** (`col-lg-3`, 306×200).
- **Card front:** green fill, 3px grey #A7A7A7 border, radius 23, white Font Awesome icon (location-arrow, laptop, solar-panel, coins) and title (Jost 24px 500).
  - Cards: Scholarship Card, Laptop Opportunities, Solar Panel Opportunities, Taleem Finance.
- **Hover swap:**
  - The front layer fades and scales to 0 (0.5s linear).
  - The back layer fades in (0.3s) with the title and a **white-outlined, square-cornered "Apply Now" button** (2px border, padding 10×30).
  - The whole card lifts 3px and gets a green glow shadow.
- Cards fade up on scroll (AOS).
- **Phone:** one card per row at full width.

### 4.7 Build Your Future (`hp-desk-03/04`)
- **Left column:**
  - **Badge row:** a 45×45 green rounded-square icon button plus "Earn 1000$ to 5000 $ Through Freelancing" (green 20px 600). On hover the row gets a soft shadow and the icon fades to 40%.
  - **H1:** "Build Your Future with Hunarmand Punjab" (Jost 50px 600).
  - A short paragraph.
  - **CTAs:** "Explore Courses" (solid green pill, 192×50, 16px 600, padding 12×30) and "Enroll Now" (plain text-style button, 13px, no border).
- **Right column:** square illustration (WebP 1080×1080 → 636×636) of a Pakistan map with a laptop, a fist breaking through, charts and small people, all in green.

### 4.8 Courses Category (`hp-desk-04`)
- Full-width grey #F7F7F7 band, 48px top/bottom padding.
- Green pill label "Courses Category", then H2 (32px, word reveal).
- **8 tiles** in a 4-column grid (`col-lg-3 col-md-4 col-sm-6`), 306px wide:
  - 1px #1A1E1D border, radius 10, padding 12
  - 45px green icon square (Font Awesome: robot, lock, etc.)
  - title (Poppins 16px 500 green) + "View Course" (12px grey)
- **Hover:** faint mint tint, icon fades to 40%.
- Tiles: Artificial Intelligence, Cyber Security, Amazon VA, Digital Marketing & AI, Shopify & Daraz, React & Node JS Web Development, Python Programming, MERN Stack Development.
- **Every tile links to the same `/courses` page**: there is no per-category filter.

### 4.9 Our Courses (`hp-desk-05`)
- **Header row:**
  - left: green pill "Our Courses", H2 "Learn, grow, succeed", paragraph (15/27)
  - right: "View All Courses" solid pill (196×50), floated right
- **6 course cards** (3 per row, flex `calc(33.333% - 20px)`, 420×448):
  - white, radius 10, shadow `0 0 20px rgba(94,94,94,.4)`
  - top image 1200×681 (≈16:9) with rounded top corners
  - body padding 14/20/20:
    - title (20px 600)
    - "By Hunarmand Punjab" (12px green)
    - **5-star rating** (amber stars; the half star is drawn with a `::before` clipped to 50% width) and "4.9"
    - full-width **"View Details"** button (green, radius 8px, 380×50)
- **Course thumbnails share one template:** a green torn-paper frame, small Urdu text at the top, a big bold English course name ("ADVANCED AMAZON VIRTUAL ASSISTANT"), and a product photo on the right.
- Courses: Amazon Virtual Assistant, Full Stack Digital Marketing & AI, Shopify & Daraz Business, Full Stack Graphic Designing & AI, UI/UX Designing for Web & App, WordPress Website Development.
- Cards fade up (AOS 800ms, delays 0 / 200ms).
- **Layout:** 2 per row at ≤992px, 1 per row on phones.

### 4.10 Who We Are (`hp-desk-06`)
- **Left:** square illustration (a man looking at a Pakistan-map dashboard, green line-art).
- **Right:**
  - green pill "Who We Are"
  - H2 (2 lines)
  - paragraph
  - "Our Mission" (20px) with a 14px mission line ("train 500,000 students…")
  - 2 feature items, each a 35px round icon + bold title + one-line text: *Professional Instructors* and *25+ Courses*

### 4.11 How to Get Started (`hp-desk-06/07`)
- H2, a sub-line, and a small green label "Your Steps During The Application Process".
- **6 step cards** in one flex row (gap 10), each 208×286:
  - **2px dashed green border**, radius 10, padding 25
  - a big faint number in the top-right corner ("01"…"06": 30px 700 green at 15% opacity, nudged 20px right and 8px up)
  - green Font Awesome icon (size 2), green bold title, grey 14px description
- **Steps:** Create Account → Login Candidate Portal → Submit Application → Attempt Entry Test → Confirm Admission → Scholarship Card.
- **Hover:** the dashed border turns dark.
- **Layout:** 2 per row at ≤992px, 1 per row at ≤600px.

### 4.12 Digital Economy (`hp-desk-07`)
- **Left:** square illustration ("HUNARMAND PUNJAB BUILD THE DIGITAL ECONOMY": young people on laptops, green line-art, Punjab emblem).
- **Right:** H2 over 3 lines and a long paragraph (15/27) full of statistics (600,000+ IT professionals, e-Rozgar 126,000 jobs, $3.5B IT sector, etc.).

### 4.13 Why choose Hunarmand Punjab: stats band (`hp-desk-08`)
- Full-width dark #1A1E1D band.
- Padding `8% 3% 3%` (≈137px top, 51px sides and bottom).
- White centred H1 (40px).
- **4 stats** (row 86% wide, space-between):
  - **500,000** Target Students
  - **30+** National & International Expert Trainers
  - **50,000** Scholarships
  - **25+** Job Oriented Courses
- Numbers are 48px 600 with 16px labels.
- **Count-up:** the numbers stay blank until the band scrolls into view. Then they count from 0 to the final value in about 2 s, fast at first and slowing at the end. Measured samples: 83,294 → 266,572 → 433,261 → 499,917 → 500,000.
- While the numbers are blank, the band is **72px shorter** (376px instead of 448px), so the page jumps when they appear.

### 4.14 Scholarship Card Winners (`hp-desk-08`)
- H1 40px centred.
- **react-slick** carousel:
  - 3 visible (1 below 1024px)
  - **green ← → arrows** (40px glyphs, sitting 45px outside the track)
  - infinite, 500ms slide, **no autoplay**
- Each slide is a **live YouTube iframe** (16:9, radius 12, shadow `0 10px 30px rgba(0,0,0,.2)`).
- 12 videos, plus the copies slick makes for looping: **25 iframes** in this one section.

### 4.15 Learning Ecosystem & Industry Resources (`hp-desk-08/09`)
- H2 (32px, weight 500).
- **Logo strip:** react-slick, **autoplay every 3s**, 8 visible (4 / 3 / 2 / 1 at 1200 / 992 / 768 / 576px), no arrows, pauses on hover.
- Logos are 80px tall with a small caption under each: Taleem Abroad, EC-Council, Udemy, Coursera, Meta, Fiverr.
- The logo images are **hot-linked** from Google's image cache, Shutterstock and logowik.com, not hosted on the site.

### 4.16 Footer (`hp-desk-09`)
- Green #079560, padding `12% 5% 5% 2%` (≈205px top).
- **Column 1:** white logo (267×123), tagline, 3 round white social buttons (40px, green icons): Facebook, Instagram, YouTube.
- **Links:** Home · Courses · Scholarship Cards · Apply Now · FAQs
- **About:** About Us · Contact Us · Terms & Policy · Privacy Policy · Complaint Portal (external `complaint.` subdomain)
- **Contact us:** Office Address: Lahore, Pakistan · 03-111-133-053 · support@hunarmandpunjab.org.pk, each with an icon.
  - All three are `href="#"`, so they are **not** clickable tel:/mailto: links.
- Column headings: Jost 18px 700 white.
- **Copyright bar:** 57px, green, a thin rule above it, "© 2026 Hunarmand Punjab. All rights reserved."

---

## 5. Button catalogue

| Name (class) | Size | Style | Hover |
|---|---|---|---|
| Header solid (`btn-green register-btn`) | 111×36 | Green fill, white 12.5px/600, padding 9×18, radius 100 | Opacity 0.8 |
| Header outline (`btn-outline-green lms-btn`) | 146×36 | Transparent, 1px green border, green text, radius 100 | Fills green, text white |
| Primary pill (`btn-green`) | ~192×50 | Green fill, 16px/600, padding 12×30, radius 100 | Opacity 0.8 |
| Text button (`btn-black`) | 130×46 | No fill or border, #363636 13px/600 | None |
| Card button (`btn-green-sq`) | full width × 50 | Green fill, 16px/600, **radius 8** | Opacity 0.8 |
| Back-face button (`.p2 button`) | ~148×48 | Transparent, **2px white border, square corners**, padding 10×30 | — |
| Icon square (`build-icon-btn`, `course-icon-btn`) | 45×45 | Green fill, radius 10 | Parent hover → 40% opacity |
| Social (`social-button`) | 40×40 | White circle, green 20px icon | — |
| Carousel arrows | 20px box | Green ← → glyph, 40px | — |

Most buttons are **`<button>` placed inside `<a>`**, which is invalid HTML and confuses keyboards and screen readers.

---

## 6. Motion and animation inventory

| Effect | Where | Details |
|---|---|---|
| Auto slider | Hero | Swiper slide effect, 3s delay, 300ms move, endless loop, no controls |
| Particle network | About panel | tsParticles: 100 white dots and lines, drift speed 2, cursor "grab", click "push", fps limit 120 |
| Word-by-word reveal | Every `.text-reveal` H2 | Heading split into words; each starts at 0.2 opacity and fades to 1 with a **200ms stagger** per word (1s duration) when scrolled into view |
| Fade-up on scroll | Scholarship cards, course cards (11 elements) | AOS `fade-up`, 800ms, delays 0 / 200ms |
| Card face swap | Scholarship cards | Front scales and fades out (0.5s linear), back fades in (0.3s) |
| Lift + glow | Scholarship cards | `translateY(-3px)` + green glow shadow |
| Thumbnail lift | Video playlist | `translateY(-2px)`, green border, dark overlay + red play button |
| Tint | Category tiles | Mint background tint, icon fades |
| Border swap | Step cards | Dashed green → dashed dark |
| Logo auto-scroll | Partners strip | slick autoplay every 3s, pauses on hover |
| Number count-up | Stats band | Blank → 0 → final value in ≈2 s with ease-out, starts when scrolled into view (React; props `end`, `label`, `suffix`) |
| Ticker marquee (logged out) | Top bar | CSS `scroll` keyframes: `translateX(0 → -100%)`, **60s linear infinite**, pauses on hover |
| Colour transitions | Nav links (0.15s), buttons (0.3s) | — |
| Defined but unused here | — | `scrolls` (reverse marquee) and a `shine` stroke-text effect, probably used on other pages |

There is no parallax and no sticky header. "Reduced motion" settings are respected only by Bootstrap's own parts, not by the custom effects.

---

## 7. Media and assets inventory

| Asset | Count | Format / size | Notes |
|---|---|---|---|
| Logo (colour) | 1 | PNG 356×161 | Header |
| Logo (white) | 1 | PNG 374×172 | Footer |
| Hero banners | 5 | JPEG 1600×662, ≈150–340 KB each | Text baked in, no responsive sizes |
| Illustrations | 3 | 1080×1080: 2 WebP (83–114 KB), 1 JPEG (204 KB) | Square, green line-art style |
| Course thumbnails | 6 | JPEG 1200×681, ≈60–70 KB | Shared template |
| Small icons | 3 | PNG/WebP 238×238 shown at 25–35px | Badge and "Who We Are" feature icons |
| YouTube thumbnails | 10 | `mqdefault` 320×180 | Playlist |
| YouTube iframes | **26** | — | 1 main player + 25 in the winners carousel |
| Partner logos | 6 (×3 copies) | Hot-linked third-party JPEGs | Fragile, possible licensing problem |
| Favicons / manifest | favicon.ico, 16/32 PNG, apple-touch-icon, logo192, 2 manifests | — | — |

No image has `loading="lazy"` and none uses `srcset`.

---

## 8. Phone behaviour (500px window, the narrowest Chrome allows)

- Header: logo + hamburger only. The fee alert bar is hidden.
- Hero shrinks to **201px tall**, so the baked-in banner text becomes tiny and hard to read (`hp-mob-01`).
- The about panel keeps its 50px rounded top. The paragraph widens to 100%.
- Scholarship cards become one per row at full width (`hp-mob-02`).
- Courses: 1 per row. Steps: 1 per row. Stats: stacked (`col-md-12`).
- Heading sizes drop (H2 22px, stats 28px). The two-column sections stack with the illustration first (`hp-mob-03`).
- No horizontal overflow (good). The page grows to 12,430px tall.

---

## 9. Strengths worth borrowing

1. **Strong single brand colour.** One green (#079560) plus one near-black (#1A1E1D) carries the whole site. Pill labels, icon squares and the green footer make it instantly recognisable.
2. **Clear funnel.** Hero proof (winners) → mission → benefits → courses → how to apply (6 steps) → numbers → social proof (winner videos) → partners → footer. Every section has a CTA towards Apply or Courses.
3. **Reusable patterns:** pill section labels, the 45px icon square, dashed step cards with faint big numbers, and the card face-swap hover.
4. **Lively but cheap motion:** particles in one panel only, a word-reveal on headings, AOS fade-ups.
5. **A consistent illustration family:** square green line-art for every two-column section.
6. **Local trust signals:** Urdu taglines, real winner photos and the government minister's name in the about panel.

## 10. Problems to avoid (do better in Studio404)

1. **Performance.**
   - 26 YouTube iframes load immediately, so the full page load takes ≈20 s. Use click-to-play thumbnail placeholders (lite-youtube style).
   - Add `loading="lazy"` and responsive `srcset`/WebP for the banners.
2. **Hero text is inside images.** It is unreadable on phones, invisible to Google and screen readers, and the alt text is "Hero 1".
   - Use live text over images, or separate phone banners.
   - Add dots or arrows and slow autoplay to 5–6s (3s is too fast to read).
3. **Semantics.**
   - 3 separate H1s; category titles are H6.
   - `<button>` inside `<a>` everywhere.
   - Each scholarship card title is written twice (front and back), so screen readers read it twice.
   - Footer phone and email links are `#` instead of `tel:` / `mailto:`.
4. **Dead-end links.** All 8 category tiles go to the same `/courses` page.
5. **Colour leaks.** Bootstrap blue in the playlist scrollbar and active ring; `theme-color` is black.
6. **Duplicate libraries.** Font Awesome is loaded twice (CDN + bundle); Swiper and slick are both used for sliders.
7. **Copy quality.**
   - "Earn 1000$ to 5000 $" (should be "$1,000–$5,000")
   - "grow you digital skills"
   - "a-lot"
   - lower-case "take the online assessment test"
   - "Strengthen" should be "Strengthens"
   - The mission says 500,000 while the stats mix 25+ and 30+.
8. **Credibility.** Every course shows the same static 4.9 rating.
9. **Phone gaps.** The fee alert disappears below 768px. Header CTAs are hidden inside the menu. The header is not sticky on any screen size.
10. **SEO / social sharing.** Generic description ("Professional Training Platform"), no `og:image`, no structured data.
11. **Third-party logos hot-linked** from Google's image cache and Shutterstock: they can break, and their licensing is unclear. The logged-out marquee's parliament icon is also hot-linked (from icons8.com).
12. **Layout jump from the stats count-up.** The band grows by 72px when the numbers appear. Reserve the space (for example a fixed height, or start the numbers at "0") so nothing moves.
13. **Confusing logged-out phone menu.** It shows "Candidate Login" (`/login`) and "Candidate Portal" (`/admission-result`) next to each other. They read as the same thing.
14. **Unreliable hosting.** During the study the site timed out for 20+ s once and returned a Cloudflare **525 error** (SSL handshake failed between Cloudflare and its server) once, before loading on a retry.

---

## 11. Still to study (next pages)

From the nav, dropdown and footer:
- `/courses`, `/course-detail?course=…`
- `/free-laptops` (Laptop Rewards), `/free-solarpanels` (Solar Rewards)
- `/scholarship-card`, `/about-Us`, `/howitswork`, `/faqs`, `/contact-us`, `/news`
- `/certificate`, `/cnic-search` (Student Verification)
- `/apply-now`, `/admission-result` (Candidate Portal)
- `/terms&policy`, `/privacy-policy`
- the external `complaint.hunarmandpunjab.org.pk` portal
- logged-in pages: profile, fee & payments, progress, LMS

---

## 12. Logged out vs logged in

Studied logged out on 2026-12-08 in the Claude app's built-in browser (no account there), at 1724×1215 and at a 375px phone width. Your Chrome session stayed signed in; nothing on the account was touched.

### What changes

| Part | Logged in | Logged out |
|---|---|---|
| Top bar | Red→amber **fee alert** (36px), hidden below 768px | Green **scrolling marquee** (42px), shown on every width |
| Header login button | "Candidate Portal": green outline pill, 146×36 → `/admission-result` | "**CANDIDATE LOGIN**": text-style button with a sign-in icon (`fa-sign-in-alt`), 167×36, dark grey #363636, no fill or border → `/login` |
| "APPLY NOW" | Green pill 111×36 | Same |
| Phone menu | Account card (name, roll number, profile, fees, progress, complaints, LMS, Logout) + site links + 2 buttons | Site links + "Candidate Login" text link + **two full-width green pills**: "Candidate Portal" and "APPLY NOW" (342×31) |
| Page height | 8,569px | 8,504px desktop (the top bar differs, and the stats band was still blank when measured) · 13,930px on a 375px phone |

Everything else is identical:
- hero (the same 5 banners)
- about panel, video gallery (10 videos, 26 iframes)
- scholarship cards, courses, steps, stats, winners, partners and footer
- all copy text

There are no popups or modals in either state.

### Marquee bar (logged out only), `hp-out-desk-02`
- Structure: `.marquee-section` → `.mycustom-marque.header-marque` → `.scrolling-wrap` (padding 5px 0) → `.comm`.
- Green #079560 background, white text, full width, 42px tall. The class says `theme-blue-bg`, but it renders green.
- **Content:** one message repeated twice: "Appreciated by Rana Sikandar Hayat, Minister for School Education at the time of launching".
  - Each copy has a 30×30 parliament icon in front, made white with `filter: brightness(0) invert(1)`.
  - Text is Poppins 16px 500, with CSS `text-transform: capitalize`, so it reads "Appreciated By Rana Sikandar Hayat, Minister For School Education…".
- **Motion:** `scroll` keyframes, `translateX(0)` → `translateX(-100%)`, **60s linear, endless**; it pauses on hover.
- Shown on phones too (42px at 375px wide).

### Phone, logged out (375px), `hp-out-mob-01..03`
- Marquee (42px) → header (59px: hamburger + logo) → hero **155px** tall (smaller than at 500px, so the banner text is even harder to read).
- Menu: Home, Courses, Laptop Rewards, Solar Rewards, Scholarship Card, About Us, Help Desk ▾, Candidate Login, then the two green pills (see problem 13 in section 10).
- The video playlist turns into a horizontal row of thumbnails under the player.

### What this means for Studio404
- A **site-wide ticker for logged-out visitors** is a cheap way to show a trust message (an endorsement or an admissions deadline). Keep it slow and pausable, and use live text, not images.
- **Swap the top bar by state:** a promo for visitors, a personal alert for signed-in users. Show the alert on phones as well, unlike this site.
- Use **one clear sign-in entry point** in each state, not both "Login" and "Portal".
