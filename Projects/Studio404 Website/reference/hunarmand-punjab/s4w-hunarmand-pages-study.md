---
type: source
domains: [business, design, web]
sources: []
created: 2026-12-08
updated: 2026-12-08
status: active
---

# Hunarmand Punjab: the other 17 pages (UI/UX study)

Reference study for the **Studio404 Website** project ([[s4w-hot]]). It follows the homepage study, [[s4w-hunarmand-homepage-study]]. That study covers the shared header, footer, tokens and stats band; this one only notes where a page differs.

**How it was studied (2026-12-08)**
- In the Claude app's built-in browser, **logged out**. Nothing was typed into any form and nothing was submitted. The owner's Chrome session was not used.
- **Desktop:** the browser pane was resized during the study, so page widths were 1432, 1440 or 1622px. Each height below is given with its width.
- **Phone:** every page was checked again at **375×812**.
- All numbers were read from the live pages (computed CSS, element sizes, DOM). None are estimates.

Screenshots are in `screens/`: `pg-*` (desktop) and `pg-mob-*` (phone). There are 31 in all.

---

## 1. Site map

| # | Page | URL | Page type (section 2) | Desktop height | Screenshot |
|---|---|---|---|---|---|
| 1 | Courses | `/courses` | A, image banner | 3,136px (1432 wide; 5,343 after "Show More") | `pg-courses-01/02` |
| 2 | Course detail | `/course-detail?course=<name>` | A, banner without image | 2,917 (1440) | `pg-course-detail-01` |
| 3 | Laptop Rewards | `/free-laptops` | A, image banner | 2,258 (1440) | `pg-laptops-01/02` |
| 4 | Solar Rewards | `/free-solarpanels` | A, image banner | 2,378 (1440) | `pg-solar-01` |
| 5 | Scholarship Card | `/scholarship-card` | A, image banner + long text | 5,145 (1622) | `pg-scholarship-01/02` |
| 6 | About Us | `/about-Us` | A, image banner | 2,641 (1622) | `pg-about-01/02` |
| 7 | How It Works | `/howitswork` | B, title band | 3,859 (1622) | `pg-howitworks-01/02` |
| 8 | FAQs | `/faqs` | A, image banner | 3,366 (1622) | `pg-faqs-01` |
| 9 | Contact Us | `/contact-us` | E, map on top | 1,268 (1622) | `pg-contact-01` |
| 10 | News & Events | `/news` | B, short title band | 2,959 (1622) | `pg-news-01/02` |
| 11 | Certificate | `/certificate` | D, card on green | 1,268 (1622) | `pg-certificate-01` |
| 12 | Student Verification | `/cnic-search` | F, plain | 1,268 (1622) | `pg-cnic-search-01` |
| 13 | Apply Now | `/apply-now` | C, full-height green | 1,377 (1622) | `pg-apply-now-01` |
| 14 | Candidate Portal | `/admission-result` | Redirects to `/login` when logged out | — | — |
| 15 | Terms & Policy | `/terms&policy` | F, plain text | 2,846 (1622) | `pg-terms-01` |
| 16 | Privacy Policy | `/privacy-policy` | F, plain text | 3,095 (1622) | `pg-privacy-01` |
| 17 | Complaint Portal | `complaint.hunarmandpunjab.org.pk/login` | A separate app | one screen | `pg-complaint-01/02` |
| + | New Registration | `/register` (from Apply Now) | F, form | 2,131 (1622) | `pg-register-01` |
| + | Candidate Login | `/login` | C, full-height green | 1,377 (1622) | `pg-login-01` |
| + | Unknown URL | e.g. `/this-page-does-not-exist` | No 404 page: header and footer only | 900 | `pg-404-blank` |

Every page has the same `<title>` ("Hunarmand Punjab") and the same meta description ("Hunarmand Punjab - Professional Training Platform").

---

## 2. The shared page template

Most pages are built from one recipe:

> logged-out marquee (42px) → header (63–67px) → **green banner** → white content → **dark stats band** → green footer

### Banner types

| Type | Used on | Look |
|---|---|---|
| **A. Image banner** | Courses, Laptop, Solar, Scholarship, About, FAQs, Course detail (no image) | Green #079560 with the tsParticles network canvas: the same twinkling dots, cursor lines and **mouse parallax** as the homepage panel, with identical settings (full details in section 14 of [[s4w-hunarmand-homepage-study]]). Top and bottom padding of about 71px at 1440 wide, or 80px at 1622, so it scales with width. On the left: H1 (Jost 48/600, white) and a sub-line (Poppins 18/400, white, line-height 1.8, max width ≈856px). On the right: a promo image (1200×681 shown at **416×240**, radius **40px**, white frame) with a **"cube"** accent. The cube is a **70×70 near-black #1A1E1D square**, shifted −30/−50px so it sits at the image's bottom-left corner. Height 307–386px. |
| **B. Title band** | How It Works, News | Centred white H2 (Jost 32/500) on green with particles. No image and no H1. News uses a shorter 146px version (class `breadcrums`). |
| **C. Full-height green** | Apply Now, Login | The particle band fills the screen (1,268px), with a white card (radius 10, padding 40) centred on it. |
| **D. Card on green** | Certificate | A 520px green band holding a white form card. |
| **E. Map on top** | Contact | A Google Maps embed, 450px tall and full width, with no banner. |
| **F. Plain** | Student Verification, Terms, Privacy, Register | White page with dark headings. |

### Stats band ("Why choose Hunarmand Punjab")
- Repeated on Courses, Laptop, Solar, Scholarship and About. It is the same as the homepage band: #1A1E1D, padding about 114/43px, 4 count-up numbers.
- Its heading is another **H1** (40px), so these pages have two H1s.

### Footer
**Missing** on Contact, News, Certificate, Apply Now, Register and Login. These pages simply end. On short pages the space under the content, or under the footer, is plain white (for example 93px under Contact on a 1,268px-tall window).

---

## 3. Page by page

### 3.1 Courses `/courses`
- **Banner:** "Courses" + sub-line, with the promo image `courses-img.jpeg` ("Advanced IT Training", in Urdu and English).
- **Grid:**
  - 3 columns of cards, each **412×444**, radius 10, white, shadow `0 0 20px rgba(94,94,94,.40)`, AOS `fade-up`.
  - Course image 1200×681 (shown at 412×234).
  - Title: Poppins 20/600 #3C4852.
  - "By Hunarmand Punjab": 12px green.
  - Rating: ★ 20px #F0AD4E plus "4.9" (14/600 green).
  - **"View Details"**: 372×50, green, radius 8, 16/600, a `<button>` inside a link to `/course-detail?course=<name>`.
- **"Show More":** a full-width 1296×50 green button. It shows **all 23 courses at once** (the page grows 3,136 → 5,343px) and then disappears. There is no "Show less", no search, no category filter and no sorting.
- **The 23 courses:**
  - Amazon Virtual Assistant
  - Full Stack Digital Marketing & AI
  - Shopify & Daraz Business
  - Full Stack Graphic Designing & AI
  - UI/UX Designing for Web & App
  - WordPress Website Development
  - React & Node.js Full Stack Development
  - MERN Stack Web Development
  - PHP Laravel Web Development
  - Python Programming for Everyone
  - Video Editing & Animation
  - Artificial Intelligence (AI)
  - National Cyber Security
  - IELTS Preparation
  - Freelancing Program
  - Textile Designing
  - Digital Embroidery
  - Cross platform Flutter App Development
  - Forex Trading
  - Penetration Testing Web Hacking
  - Advanced Google Ads
  - Search Engine Optimization - SEO
  - YouTube Monetization
- **Load:** 28 requests, 370 KB, 328 DOM nodes.
- **Faults:**
  - Every course shows "4.9" but draws **4 gold stars and 1 grey star**.
  - The stats band says "25+ Job Oriented Courses", but only 23 are listed.

### 3.2 Course detail `/course-detail?course=…`
- **Banner** (361px), no image:
  - a category kicker in H5 (Jost 20/500, e.g. "E-commerce & Virtual Assistance")
  - the course name as H1 48/600
  - a sub-line
  - a **white pill** with the meta: "Classes: Recorded · Duration: 3 Months · Level: Beginner to Advanced", 16px.
- **Body: 8/4 columns (880 / 440px).**
  - Left: H3 section titles, Jost 28/500 **green**: Course Details, Who Can Join This Course?, What Will You Learn?, Requirements, Material Includes. Paragraphs 16/28.8 #3C4852. Disc lists 16/24.
  - Right: a 416×630 card (the same style as the course card). It holds:
    - the course image
    - a **"Login to Register"** pill (376×50, radius 100)
    - "Benefits Obtained:" rows with check icons, e.g. "Completion Certificate: Yes"
  - The card is **not sticky**: it scrolls away, and the sign-up button goes with it.
- **Load:** light, 19 requests, 94 KB, load event at 755 ms.
- **Unknown course:** `?course=Nothing Here` still draws the full template. It shows "Nothing Here" as the H1 under a made-up "Software Development" category, with empty sections. There is no "not found" message.

### 3.3 Laptop Rewards `/free-laptops` and 3.4 Solar Rewards `/free-solarpanels`
- **Shared template:**
  - Image banner (Laptop / Solar promo).
  - Then 2 columns: an illustration (1080×1080 shown at 636×636, AOS `fade-right`) and text (`fade-left`).
  - The text: H2 (Jost 32/600 #3C4852), two paragraphs, a green "⚡ Merit-Based Scholarship Rewards:" label, the tier list, a small "Important:" note, and an **Apply Now** pill (149×50).
  - Then the stats band.
- **Tier list** (the same on Laptop, Solar and Scholarship):

| Final test score | Reward |
|---|---|
| 80–82% | Fee refund |
| 83–84% | Chromebook |
| 85–89% | Laptop |
| 90%+ | E-bike |

- **Faults:**
  - The **Solar page's tier list has no solar reward**.
  - Images arrived slowly on this visit: one request for a 186 KB banner took 5.4 s. Until they load, the banner image is a 10px sliver, so the layout jumps when they appear.
  - The Laptop page's load event fired only after **41 s** once.

### 3.5 Scholarship Card `/scholarship-card`
- **Banner:** the image is a sample scholarship card (green card, "Supported by Education Minister…", registration number, QR code, a sample student name).
- **Then the same 2-column block as 3.3**, with the card image (636 wide).
- **Then a 2,710px long-form section in plain text:**
  - A centred H2 "Hunarmand Punjab – Scholarship Card Initiative" in Bootstrap green **#198754**, which is not the brand green.
  - H4 (24/500) sections: Overview, Key Features, Eligibility Criteria, How to Apply, Charges / Fees, Key Conditions, Merit-Based Scholarship Rewards, Terms & Conditions (with H5 sub-items 1–8), Helpline & Contact.
  - Disc lists 16/24, bold #3C4852 run-ins. No cards and no icons.
- **Phone height:** **9,297px**, the longest page on the site.
- **Fault:** it tells readers to "Visit hunarmandpunjab.pk" and lists `scholarshipcard@hunarmandpunjab.pk`, which is not the site's own domain (section 6).

### 3.6 About Us `/about-Us`
- **Banner:** image `Hunarmand-Punjab-about-us.jpg`.
- **About block:**
  - An illustration (`grow.png`). Its alt text is the file path.
  - A **"Who We Are" pill label** (green, radius 20, 14px).
  - H2 "About Hunarmand Punjab & Our Mission" (Jost 32/500).
  - 3 paragraphs.
  - A smaller grey **disclaimer paragraph**: the initiative is independent, and the minister's appreciation is not government ownership or certification.
  - 2 feature boxes with **45×45 green icon squares** (radius 10): "Professional Instructors" and "25+ courses".
- **Stats band.**
- **Logo carousel** "Learning Ecosystem & Industry Resources" (react-slick):
  - 6 logos repeated 3 times, about 80px tall, with captions.
  - The logos are Taleem Abroad (a Shutterstock image), EC-Council, Udemy, Coursera, Meta and Fiverr.
  - They are hot-linked from other websites.
- **Faults:**
  - The illustration had **not loaded** by the time of the screenshot.
  - Typos: "grow you digital skills", "a-lot".

### 3.7 How It Works `/howitswork`
- **Title band:** "How It Works: Hunarmand Admission Process".
- **Video:** a YouTube embed, 850×482, in a green-bordered rounded frame.
- **Intro:** H3 "How To Get Scholarship Card - Hunarman Punjab" (sic) + sub-line.
- **The 10-step vertical timeline** (the best component on the site):
  - A green centre line with **25px round nodes** (white, ring style).
  - Cards alternate left and right, joined to the line by a grey connector and an arrow tip. They come in with AOS `fade-left` / `fade-right`, 5 each.
  - **Card:** 486×200, radius **15**, shadow `2px 2px 7px rgba(0,0,0,.34)`, padding 10.
  - **Step tab:** a green **144×144** block with only the bottom corners rounded (10px) and an offset shadow `-6px 8px 0 rgba(0,0,0,.08)`. It reads "Step" above a large number ("01"…"10"), which is an H2 40/500 white.
  - Step title: H5 20/500.
  - The 10 steps:
    1. Go to the Apply section
    2. New Registration and admission form
    3. Verify application
    4. Login details sent by email
    5. Log in and take the online admission test
    6. Test result
    7. Pay a fee and confirm the seat
    8. Application review
    9. LMS access
    10. Scholarship Card
- **Faults:**
  - Steps 7, 9 and 10 end in "…" and can't be expanded.
  - The step numbers add 10 extra H2s. The page has no H1.
- **Phone:** the cards stack at full width (335px) with the step tab on top. The centre line goes, but the arrow tips still stick out at the sides (`pg-mob-howitworks-steps`).

### 3.8 FAQs `/faqs`
- **Banner:** image (`FAQ's.jpg`, slow to load).
- **Then** a "FAQ" pill + H2 "Frequently asked questions".
- **Accordion of 20 questions.** Topics: the program, fees, applying, certificate, Scholarship Card, laptops, solar, Taleem Finance, contact.
  - Each item: full width (1296px), radius **15**, shadow `0 10px 50px rgba(26,46,85,.10)`, **12px gap**.
  - Header button: 83px tall, padding 16/20, Poppins 16/700 #212529, chevron on the right.
  - **Open item:** the header turns **green #079560 with white text**, with top corners rounded 15.
  - Answer: padding 16/20, **Jost** 16/24 #212529.
  - **Only one item opens at a time.** The first is open on load.
- **Fault:** each question sits in an `<h2>` styled 32px, which gives 21 H2s.

### 3.9 Contact Us `/contact-us`
- **Map:** a Google Maps embed, full width, **450px tall**. It shows a generic Lahore area with no office pin; the only address given is "Lahore, Pakistan".
- **Green panel** (rgba(7,149,97,.91), padding 80px):
  - **Left:** H2 "Need Assistance? Our Team is Just a Message Away!" (32/500 white). Below it:
    - a **helpline button** (white 1px outline, radius 6, 636×50, `tel:`)
    - an **email button** (filled green, radius 6)
  - **Right:** the form. Name, Email, Phone and Subject are in a 2×2 grid (fields **306×58**, radius 6, border #DEE2E6). Labels are white 16/400 with a red *. Then a Message box (636×130) and **Submit** (636×50).
- **Faults:**
  - The email button reads `contact@hunarmandpunjab.pk` but opens `mailto:contact@hunarmandpunjab.org.pk`.
  - Submit is the same green as the panel behind it, so it barely stands out.
  - **No focus style** on the fields (no outline, no shadow, no border change).
  - **Placeholder text is #212529, the same colour as typed text.**
  - No footer.
- **Phone:** the helpline, email and Submit buttons shrink to 335×31 with **10px text** (`pg-mob-contact-form`).

### 3.10 News & Events `/news`
- **Title band:** a short one (146px).
- **Intro:** centred H2 + paragraph.
- **Grid:** 3 columns of **17 cards**. Each card is 400×375, radius 10, shadowed, and holds:
  - an H6 title (18/500)
  - a **YouTube iframe** (360×202, radius 20)
  - a **"Read More →"** button (360×50, green, radius 8).
- **"Read More" popup:**
  - A dark overlay (rgba(0,0,0,.7), z-index 1000) and a white dialog about 740px wide.
  - It holds a green title, the description text, a × and a "Close" button (#198754, 64×38).
  - Page scroll is locked while it is open.
- **Faults:**
  - All 17 iframes load with the page.
  - **One video is listed twice.**
  - **2 titles are written in "fancy" Unicode letters** (𝐂𝐨𝐥𝐥𝐚𝐛…), which screen readers and search engines can't read as words.
  - The popup: **Escape does not close it**, it has no `role="dialog"`, and focus is not moved into it.
  - There is no H1 and no footer.

### 3.11 Certificate `/certificate`
- **Card on green:** a white card, 1296×424, radius 10, padding 40.
- **Title:** H3 "Request Your Official Hunarmand Certificate" (28/500).
- **Fields:** 2×2, each 596×58, with Font Awesome icons in the labels: Name, Email, CNIC, Course Track (select).
- **Button:** "Apply For Certificate" (232×50, radius 6, with an icon).
- **Faults:**
  - Email and CNIC are plain `type="text"`.
  - No field is `required`.
  - The course list (24 options) uses **different course names** from `/courses`. For example, "Advanced Amazon Virtual Assistant", plus "Web Development with Python Django" and "CGI Ads", and no "YouTube Monetization".
  - No footer, so the page ends in white space under the green band.

### 3.12 Student Verification `/cnic-search`
- **Layout:** plain. H1 "Student Record Search" (Jost 40/600 #3C4852), one line of help, one input (628×45, 15px, example CNIC placeholder) and a **Search** button (100×45, #198754).
- **What it does:** it says it finds "your registration details" from a CNIC number. **Not tested**, because any CNIC would bring up a real person's record. A public look-up by CNIC is a privacy risk unless the result is kept minimal.

### 3.13 Apply Now `/apply-now`
- **Full-height green band** with a white card (1296×368, radius 10, padding 40).
- **Card contents:** logo (200×90), H2 "Welcome to the Hunarmand Punjab Admission Portal!" (30/500), a two-line explanation and **3 pills** (50px tall): **New Registration** → `/register`, **Candidate Login** → `/login`, **How It Works** → `/howitswork`.
- **Faults:** the page is a gateway with no form, so "Apply Now" in the header costs an extra click. No footer.

### 3.14 Candidate Portal `/admission-result`
- Logged out, it sends you to `/login`.
- The signed-in pages are not covered here (section 9).

### + New Registration `/register`
- **Progress stepper:** 3 boxes (1px #DCDCDC border, with icons): **Step 1** Student Registration, **Step 2** Attempt Online Admission Test, **Step 3** Enrollment Confirmation. A clock icon sits between steps 1 and 2. **The current step is not highlighted.**
- **Heading:** the logo, then H1 "Admission Form" (only **20px**, black), then a **red** warning paragraph (centred).
- **Form:** one column, **1296px-wide fields** on desktop. 14 fields + checkbox:
  - Full Name
  - Father's Name
  - CNIC/B-Form (text)
  - Email (email)
  - Mobile (text)
  - Date of Birth (date, shows **mm/dd/yyyy**)
  - Gender (Male / Female / Other)
  - Highest Qualification (Matric / Intermediate / Bachelor / Higher)
  - First Course (23)
  - Second Course (optional)
  - Referral Code
  - City
  - Address (textarea)
  - Password (with a show/hide eye, 44×36)
  - an agreement checkbox linking to the terms
  - Labels are green 16/600.
- **Button:** **Submit Application** (1296×58, #198754, 16/700).
- **Faults:** no field has `required`, so checking must happen in script; this was not tested. No footer.

### + Candidate Login `/login`
- **Full-height green band** with a **562×562** card (radius 10, padding 40).
- **Card contents:** the logo (150×68; its alt text is the file path), H5 "CANDIDATE LOGIN" (20/500), email + password (482×58, `required`), an eye toggle, "Forgot Password?" (right-aligned, green), a **Login** button (482×50, radius 6) and "Don't have an account? New Registration".
- **Fault:** no footer.

### 3.15 Terms & Policy and 3.16 Privacy Policy
- **Layout:** plain text pages (666 and 871 words). The H1 is centred, Poppins 40/500, **pure black #000**. Section headings are H5 Poppins 20/500 black. Privacy mixes H5 Poppins with **H4 Jost** 24px.
- **No last-updated date.**
- **Faults:**
  - Terms has a stray bold "disclaimer" `<button>` in the text.
  - The content disagrees with the other pages (section 6):
    - **PKR 3,250** processing fee
    - fee refund at **85%** (the reward pages say 80%)
    - the official site is "hunarmandpunjab.pk"
    - system emails come from "@hunarmandpunjab.com"

### 3.17 Complaint Portal `complaint.hunarmandpunjab.org.pk`
A **separate app with its own look**. It is not part of the React/Bootstrap site.
- **Stack:**
  - Vite build
  - Tailwind-style slate palette (text #0F172A, page #F8FAFC)
  - the **Outfit** font
  - dark emerald **#065F46** buttons
  - Google Analytics 4
  - **Vanta.js**, a full-screen WebGL background of an animated 3D globe and network lines in green. It turns with the mouse and with touch drags. Full options are in section 14.2 of [[s4w-hunarmand-homepage-study]].
- **First visit:** a "Student Instructions" popup (`pg-complaint-01`). It has 4 bilingual (English + Urdu) cards with icons: Purpose, Valid Complaints, Clear Documentation (max 5 screenshots) and Track Status. The button "I Understand, Let's Start" is 446×52, radius 16. Once dismissed, the popup does not show again.
- **Login** (`pg-complaint-02`):
  - The logo in a white circle, "Hunarmand Punjab / Complaint Management System".
  - A **448×526** card, radius 16, with a green top edge.
  - "Student Login" plus **4 fields with left icons**: Student Name, Registered Email, Roll Number (`HM-2025-XXXX`), Password. Each is 384×42, radius 8.
  - **Sign In** (384×44).
  - A floating round **"Need help? Ask AI"** chat button (64×64).
- **Faults:**
  - Signing in needs four fields where two would do.
  - **On a phone, the chat button covers the Sign In button** (`pg-mob-complaint-login`).

### Unknown URLs
There is no 404 page. Any unknown path shows only the header and footer, with nothing in between (`pg-404-blank`).

---

## 4. Forms compared

| Form | Fields | Field size | Required set? | Focus style | Button |
|---|---|---|---|---|---|
| Contact | 5 | 306×58 (2 col) | 4 of 5 | none | Full width, same green as the panel |
| Certificate | 4 | 596×58 (2 col) | 0 | none | 232×50 + icon |
| CNIC search | 1 | 628×45 | 1 | none | 100×45, #198754 |
| Register | 14 + checkbox | 1296×58 (1 col) | 0 | none | 1296×58, #198754 |
| Login | 2 | 482×58 | 2 | none | 482×50 |
| Complaint login | 4 | 384×42, left icons | 2 | [not checked] | 384×44, #065F46 |

What the main site's forms have in common:
- Fields are mostly 58px tall (45px on CNIC search), radius 6, with a 1px #DEE2E6 border.
- Labels sit above the fields, with a red `*`.
- None shows anything when a field is selected.
- Placeholders are as dark as typed text.
- No input masks or `inputmode` for CNIC and mobile numbers.
- The date field uses the US format.

---

## 5. Phone view (375×812)

| Page | Phone height | Banner on phone | Notes |
|---|---|---|---|
| Courses | 6,112 | 508 | The image stacks under the text. Page H1 is 28px, but the stats-band H1 is **40px** (bigger than the page title). |
| Course detail | 4,808 | 345 | "Login to Register" shrinks to **295×31, 10px text** |
| Laptop Rewards | 3,735 | **736** | Apply Now **80×31, 10px** |
| Scholarship Card | **9,297** | 671 | Longest page |
| About Us | 4,298 | 443 | |
| How It Works | 4,600 | — | Timeline stacks; arrow tips stick out |
| FAQs | 4,553 | 411 | |
| Contact | 1,521 | — | 3 buttons at **335×31, 10px**; form becomes one column |
| News | 6,756 | 137 | 17 videos stacked |
| Certificate | 835 | — | Fields 255px wide; button 136×31, 10px |
| Student Verification | 1,487 | — | H1 40px here (other pages: 28px) |
| Apply Now / Login | 913 | full screen | Login button 255×31, 10px |
| Register | 2,543 | — | The stepper stacks into 3 rows |
| Terms / Privacy | 4,974 / 5,841 | — | |
| Complaint portal | 812 | — | Card fits; **chat button covers Sign In** |

On every main-site page at 375px:
- **Buttons drop to 10px text and 31px height.** A site-wide small-screen rule does this, and it is below comfortable tap size (44px).
- Footer social icons are **20×20**.
- The footer is **1,144px** tall on a phone.
- No page scrolls sideways.

---

## 6. Inconsistencies across the site

- **Three greens:** brand **#079560** (most of the site), Bootstrap **#198754** (Search, Submit Application, the news Close button, the Scholarship long-form title) and **#065F46** (complaint portal).
- **Three text blacks:** #3C4852 (most pages), #212529 (FAQ and Bootstrap defaults) and **#000** (Terms, Privacy, the Register H1).
- **Fonts:**
  - Main site: Jost headings with Poppins body.
  - Terms and Privacy headings: Poppins.
  - FAQ answers: Jost.
  - Complaint portal: Outfit.
- **Heading levels have no plan:**
  - pages with **no H1**: How It Works, News, Contact, Certificate, Apply Now, Login
  - pages with **two H1s**: every page with the stats band
  - Register's H1 is 20px
  - 20 FAQ questions are H2s at 32px
- **Four domain spellings** in the text: hunarmandpunjab**.org.pk** (the real one), **.pk** (Scholarship, Terms, Privacy, the Contact email text), **.com** (the system email domain) and an email shown as .pk that opens .org.pk.
- **Numbers that don't match:**
  - 23 courses on `/courses`, 24 differently-named options on `/certificate`, "25+" in the stats band and on About, and "30+ trainers".
  - The fee refund is at 80% on the reward pages but 85% in the Terms.
  - The Solar page's reward list has no solar tier.
  - Every course is rated "4.9" with 4 stars drawn.
- **Footer:** present on 11 pages, missing on 6.

---

## 7. Strengths worth borrowing

1. **One page recipe** (banner → content → stats → footer). It makes 20 pages feel like one site and is cheap to build. Studio404 should do the same, but with fewer banner types.
2. **Course detail layout:** a category kicker, a big title, a **meta pill** (format / duration / level), then an 8/4 split with a CTA card. Make the CTA card sticky.
3. **The alternating vertical timeline** on How It Works: numbered step tabs, a centre line, cards that slide in. It is a strong way to show any process.
4. **FAQ accordion:** soft shadow, 12px gaps, the open item turns brand green. It is clean and easy to scan.
5. **Clear reward tiers** (% score → reward) as a short bold list.
6. **Gateway screens:** a full-height brand band with one centred white card, for Apply and Login. Simple and on brand.
7. **The registration stepper** sets expectations about the 3-stage journey before the form. It should highlight the current step.
8. **Complaint portal ideas:** bilingual (English + Urdu) instructions before first use, icons inside the fields, and a modern card login.
9. **A plain disclaimer paragraph** on About, stating the organisation's status. It builds trust.

---

## 8. Problems to avoid (do better in Studio404)

1. **No 404 page.** Unknown URLs show an empty page, and unknown courses show an empty template with the URL text as the H1. Studio404 needs a proper "not found" page.
2. **The footer is missing on 6 pages**, and short pages end in blank white space. Use one layout with a footer pinned to the bottom.
3. **Six banner types** and random heading levels. Pick 2–3 page heroes and always use exactly one H1.
4. **Three greens and three blacks.** Lock the colours as design tokens and never use framework defaults.
5. **10px / 31px buttons on phones.** Keep button text at 14px or more and tap targets at 44px or more on every screen size.
6. **Weak forms:**
   - no field highlight when selected
   - placeholders as dark as real text
   - wrong input types, no masks or `inputmode` for numbers
   - no `required` fields
   - US date format
   - 1,296px-wide fields on desktop (keep forms 480–640px wide)
7. **A popup that Escape can't close**, with no dialog role and no focus handling.
8. **17 YouTube iframes on one page**, a duplicate video and fancy-Unicode titles. Use thumbnails that load the video on click, and plain-text titles.
9. **Slow images with no reserved size.** Banners start as 10px slivers and then jump. Images took 3–5 s or more, and one load event took 41 s. Set width and height (or `aspect-ratio`) on images, compress them and lazy-load them.
10. **Public look-up by CNIC.** Studio404 should never offer a public search by national ID number.
11. **Content that contradicts itself** (domains, course counts, thresholds, fees). Keep facts in one place (a CMS or a constants file) and reuse them.
12. **Cut-off step text ("…")** that can't be expanded.
13. **Hot-linked partner logos** and a Shutterstock image. Host your own licensed logos.
14. **The complaint portal looks like a different brand** (font, green, 3D background). Its chat button covers Sign In on phones. Keep sub-apps on the same design system.
15. **The same fake-looking 4.9 rating on every course.** Show real ratings or none.
16. **"Show More" shows all 23 courses at once**, with no search or filter. Add category chips and search, since the course data already has categories.
17. **The course page's sign-up card scrolls away.** Make it sticky on desktop, and use a fixed bottom bar on phones.
18. **Unreliable hosting.** Cloudflare 525 errors happened **twice more** during this study (the first visit to `/courses`, and the homepage at the end), on top of the one during the homepage study.

---

## 9. Not covered (and why)

- **Signed-in candidate pages** (admission result, profile, fees & payments, progress, LMS). They need the owner's account and show personal data. They could be studied for layout only in the owner's Chrome, without recording any personal details, if the owner says yes.
- **What happens after submitting any form** (validation messages, success screens, CNIC search results). Nothing was submitted, by rule.
- `/forgot-password`, and the complaint portal after login.
- Speed was not measured per page beyond load and request counts. Lighthouse / PageSpeed was still rate-limited.
