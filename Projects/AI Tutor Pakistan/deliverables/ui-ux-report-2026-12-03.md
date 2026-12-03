# AI Tutor Pakistan: UI/UX and bug report (2026-12-03)

Built from a walk-through of every panel at aitutorpk.com. Nothing was submitted or saved during the review.
Screenshots are in `../ui-ux/`. They contain real school data, so keep them private.

## Overall

**Good**
- Each role (admin, teacher, student, board student, parent) has its own dashboard that fits its job.
- The admin panel covers a lot: admissions, attendance (including QR and gate), exams, fees, payroll, budget, accounts, website and settings.
- The login, forgot password and sign-up screens look modern and consistent (blue gradient card).
- The homepage is long but well ordered: hero, features, dashboards, boards, steps, pricing, blog, contact, CTA. The bilingual English and Urdu headings suit the audience.
- The school mini website (`school/websites/?code=…`) looks clean and professional, with a hero photo, stats, principal message, gallery, faculty and contact.
- The mobile login and homepage stack well, with large tap targets.

**Needs work**
- Design language is mixed: the board student Profile page still uses an older purple style.
- The admin sidebar items are `onclick` only, with no `href`. They can't be opened in a new tab or bookmarked, and screen readers may not treat them as links.
- The admin panel loads pages in iframes, so the browser back button and deep links don't work per page.
- Some pages show raw errors instead of friendly empty states.

## Bugs (by priority)

| # | Where | Problem |
|---|---|---|
| 1 | Parent → More → Leave Applications | Shows "Could not load leaves". The page is broken. |
| 2 | Admin → Budget | Utilisation shows impossible values such as 114580%, so the calculation or units are wrong. |
| 3 | Admin → Staff loans | Loans are listed as "Unknown Staff", so the staff lookup is broken or the staff record was deleted. |
| 4 | Board student → Generate Test | Says "Your subscription has expired" while the school plan is active. The real reason is that the plan doesn't include AI Tutor, so the message is wrong and confusing. |
| 5 | Student sign-up → Grade dropdown | Mixes in school-made classes: duplicates, typos and a test entry "check123". |
| 6 | Sign-up → Boards | Sindh, Balochistan and AJK are missing. The homepage says KPK is "Coming Soon", but KP boards already appear in sign-up. |
| 7 | Passwords | The minimum is 6 characters for school admin registration and 8 for other sign-ups. Use one rule everywhere. |
| 8 | Parent sign-up | Requires the child's email. Many young children have none, so it should be optional or use a student ID or code. |
| 9 | Admin → Plan | Shows a Rs 3,400 base while the public Basic price is Rs 2,500. If this is a negotiated price, label it as such. |
| 10 | School site → Why Choose Us | The "Modern Labs" card has an empty icon box. |
| 11 | Camera pages (gate attendance, QR scanner) | The camera keeps running inside the iframe after you leave the tab. Stop the stream when the tab changes. |

## Homepage claims to check against the product

- Pricing: the **Secondary and Complete plans both start at Rs 5,000**, so the tiers look the same at the low end.
- Free trial is only **2 days**. Most SaaS trials are 7–14 days, and setup alone can take a day.
- "135+ features", "Android app on Google Play", "approve within 24 hours", "AI support 24/7": confirm each one is true.
- "Annual billing: pay 10 months, get 2 free". Check that the admin billing actually applies this.
- Students from Rs 200/month per subject. Check this matches the student pricing page.
- The contact email is `info@aitutor.com`, but the domain is aitutorpk.com. Check it is the right address.
- There are two different phone numbers in the footer (03555713840 / 0355-5713840), shown with different formatting.

## Panel notes

- **School admin (81 screens):** the most complete panel. Long sidebar; group it or add a search. Some tables are dense on small screens.
- **Teacher (17):** clear and focused. Attendance and marks entry are easy to find.
- **Junior student (7):** simple and friendly. Assignments open as a separate page with a different layout.
- **Board student, AI (12):** strong feature set (chat, test generator). The subscription messaging and the old Profile page need fixing.
- **Parent (13):** good mobile-style bottom tabs. Leave Applications is broken, and the report card modal works.
- **Registration (9):** the 4-step school wizard is clear. Role cards on sign-up shift the layout when you click them.

## Quick wins

1. Fix the Leave Applications and Budget % bugs.
2. Change the Generate Test message to "AI Tutor isn't in your school's plan".
3. Filter test and duplicate classes out of the sign-up Grade list, and add the missing boards.
4. Use the same password rule everywhere, and make the child's email optional for parents.
5. Use a longer trial (7 days) and give the two Rs 5,000 plans clearly different prices.
6. Give the sidebar links real `href`s.
