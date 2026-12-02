# Fareed Real Estate & Developers: Website Audit

- **Site:** https://fareedestate-demo.pages.dev/ (demo build)
- **Tested:** 3 Dec 2026, Chrome desktop (1300 px) and narrow window (560 px)
- **Roles tested:** Manager (full control) and CEO (view only), using the login cards shown on the demo login page
- **What it is:** an offline-first business app (PWA) for a property firm. It tracks deposits, withdrawals, account portfolios, commissions, expenses, properties, installments, clients, agents, reports, an audit log and a recycle bin.

---

## 1. Journey, step by step

### 1.1 First load (URL entered)
- Loads fast: page ready in about 0.6 s, fully loaded in about 0.7 s. A service worker caches files, so repeat visits come from cache.
- The console showed no errors or warnings on load or reload.
- Title, description, `lang="en"`, viewport and web-app manifest are all set. Apple touch icon is present.
- **Problem:** the browser-tab favicon is a small orange arrow (an inline SVG), not the Fareed logo. It looks like a leftover placeholder.

### 1.2 Splash screen (intro animation)
- A blue radial-gradient background. In the centre, a 3D coin with the "FR / FAREED" mark spins inside two glowing orbit rings, with sparkle particles around it. Below it: **FAREED**, "REAL ESTATE & DEVELOPERS", "TRUST | SECURITY | PROFIT", and a small progress bar.
- It looks premium and on-brand.
- **Problem:** the particle and animation area is a visible square that doesn't blend into the background. Its left and right edges are easy to see. The same square edge appears again on the CEO welcome screen.
- It moves on to the login screen on its own after a few seconds. There's no skip option, and it doesn't respect the "reduce motion" accessibility setting.

### 1.3 Login screen
- **Left side:** a live 3D city animation (buildings, a house with the Fareed logo, falling snow particles, a slowly rotating camera). It's eye-catching and smooth.
- **Right side:** a white card with the blue logo, "Demo: log in", two demo cards (Manager and CEO), two quick-pick profile buttons (Demo, Muhammad), username and password fields, a show-password eye, and a Log in button. Under the card: "Works offline. Your data is saved on this device first."
- Tapping a demo card fills in the fields. It doesn't log in by itself, so you still have to press Log in.
- Pressing Log in with empty fields shows a clear red message: "Enter your username and password." ✔
- **Problems:**
  1. The bottom-left logo and tagline ("Fareed / Trust | Security | Profit") are white text over the white snowy ground of the 3D scene. Parts of the tagline disappear as the camera moves.
  2. The error message doesn't clear after you tap a demo card. It stays visible and pushes the Log in button down, so a tap where the button used to be misses it.
  3. The show-password (eye) button has no accessible label, so screen readers just say "button".
  4. Demo usernames and passwords are printed on the page. That's fine for a demo, but it **must be removed before the real client launch**.

### 1.4 CEO welcome screen (after CEO login)
- A full-screen blue sunburst, the CEO's photo inside animated orbit rings, "WELCOME BACK", his full name and title, and an "Open dashboard" button. It feels classy and personal.
- **Problem:** after logout and a new login, the app went back to the previous user's last page (Notifications) instead of the Dashboard.

### 1.5 Dashboard (Manager)
- **Header:** a blue gradient bar with the logo, a "Local mode" sync pill, search (Ctrl K), a notification bell (13), and the avatar.
- **Hero banner:** "Good morning, Demo Manager", date filters (All time, Today, This week, This month, This year, Custom), and a small 3D animation of the building with orbit rings.
- **6 KPI cards** in strong colours (blue, red, purple, navy, orange, green), each with a trend chip and a sparkline.
- **Charts:** Business Deposit vs Account Portfolio difference bar, monthly deposits vs withdrawals, portfolio growth, commission by month, commission by agent, clients added per month, donuts (by project, by property type, property availability), Top 10 clients, recent transactions, and upcoming/overdue installments. Every chart has download and print buttons.
- **Problems:**
  1. **Recent Transactions aren't in date order.** They show 28 Nov, 29 Nov, 27 Nov, 22 Nov, 27 Nov, 13 Nov, 14 Nov, **01 Dec**, 19 Nov, 10 Nov. The newest (01 Dec) is 8th in the list.
  2. **Trend chips are misleading.** "Total Clients 34, ▼100% vs last month" reads as if every client was lost. It's actually comparing the few days of December so far with all of November. The same happens on Withdraw (−100%) and Account Withdraw (−100%). Labels like "new clients this month" or a same-period comparison would fix this.
  3. **Commission by Agent shows 6 agents, but there are 7.** Adnan Hashmi has clients but doesn't appear.
  4. There's no Expenses KPI on the dashboard, even though Expenses is a main module.
  5. The Property Availability card has a large empty white area under it because it's paired with the taller Top 10 card.
  6. The demo data is too even: Available, Booked and Sold are exactly 14 / 14 / 14 (33.3% each). It looks fake in a sales demo.

### 1.6 Other pages (all opened and checked)
| Page | What's there | Notes |
|---|---|---|
| Reports | Period picker, tabs (Profit summary, Module, Client-wise, Agent-wise, Project-wise, Dues, Expenses), cash-flow summary, table with search, columns, print, export | Works. "Net cash position" formula is explained. ✔ |
| CEO Portfolio | Profile hero, stats, message from the CEO, vision, mission, values chips, Print, Export PDF, Edit page | Stats count up when the page opens (they briefly show wrong numbers like 26 and 35 before settling on 34). Fine, but the count-up is slow. |
| Clients (34) | Table: name, father's name, CNIC, phone, agent | Good. |
| Agents, Dealers & Staff (7) | Type, phone, commission %, status | "Ahmed Chaudhry" is both a staff member and a client name. Confusing in demo data. |
| Business Deposits (181) | Receipt, date, client, amount, method, project, received by | "Received by Daim Ali", but no user with that name exists in Users. |
| Withdrawals (28) | Voucher, reason, approved by | Same "Daim Ali" issue. |
| Account Portfolio (16) | Account no., opening date, status, amount, total | **No client/owner column.** You can't see whose account it is. |
| Account Withdrawals (12) | Voucher, portfolio account, method | OK. |
| Commissions (38) | Agent, client, deal, amount, Paid/Pending, payment date | Good status chips. |
| Expenses (48) | Voucher, category, amount, method | **Voucher numbers look broken:** "DEMO-EXP-0-Ren", "DEMO-EXP-1-Sal". Other modules use a clean "DEMO-DEP-0164" format. |
| Properties & Projects (42) | Project, unit, block, type, size, price, status, owner | Good. |
| Installments & Dues (108) | Sorted by due date, newest first | Opens on **2027** installments. Overdue ones (the most urgent) are buried at the bottom. |
| Users & permissions (2) | Manager, CEO cards | OK. |
| Audit log | Every action recorded, read-only | **The Old/New value columns dump raw JSON.** Hard to read, and you have to scroll sideways. |
| Conflict history / Recycle bin | Clean empty states with illustrations | ✔ |
| Settings | 14 sections: company, theme, dashboard, dropdowns, custom fields, receipts, regional, print, backup, sync, data, about | Company email is empty. WhatsApp is a +1 (343) Canadian number for a Lahore business, which needs checking. |
| User guide | Searchable accordion help | ✔ Very helpful. |
| Notifications | Overdue installments, large withdrawals, new users | Dates are mixed: the header says "02 Dec 2026" and the text says "2026-12-02". |
| Global search (Ctrl K) | Instant results across records | ✔ Fast and useful. |
| + button | Quick add: Deposit, Withdrawal, Client, Property | ✔ |

### 1.7 Forms (Add Client tested)
- Empty save gives red highlights, "Full name is required", "Required", and a toast. ✔
- Bad phone ("12") gives "Enter a valid phone number". Bad email gives "Enter a valid email". The CNIC field blocks letters. ✔
- The avatar initials update live as you type the name. ✔
- Small issue: each failed save adds another identical toast, so they stack.
- The test client was **not saved** (I pressed Cancel).

### 1.8 Profile menu (top-right avatar)
- **Bug:** the menu opens as a white box with a large empty area. Only "Log out" (red) shows. **"My profile", "Settings" and "Lock app (Ctrl L)" are white text on a white background**, so they're there but invisible.
- Logout happens instantly, with no confirmation.

### 1.9 CEO (view-only) role
- The Add buttons and + button are hidden. ✔ Users & permissions is hidden. ✔
- Settings says "Only the Manager can change company settings", and typing into the fields doesn't work. ✔
- **But** the fields still look editable, and "Change photo" and "Remove" are active-looking buttons. They should be greyed out or hidden.
- Table rows still show selection checkboxes, which aren't useful without bulk actions.

### 1.10 Mobile / small screen
- Switches to a bottom tab bar (Home, Clients, Deposits, Reports, More) and a slide-in menu. Tables become cards. No sideways scrolling. ✔ Very good mobile layout.

---

## 2. UI and branding review

| Item | Finding |
|---|---|
| **Colour scheme** | Royal blue (about #1B7BC2) with a navy secondary and light-sky accent. Matches the logo and feels trustworthy and corporate. KPI cards add red, purple, orange and green. They look lively, but the dashboard gets busy, and red for "Total Withdraw" reads as an error rather than normal business. |
| **Typography** | Poppins throughout (bundled, works offline). Page title 29 px, card titles 16 px, body 15.5 px. The **smallest text is 10 px** (table labels, chips, sub-labels), which is hard to read for older users like the CEO. Aim for 12 px minimum. |
| **Logo, header** | The mark renders at only 32 × 36 px. The "REAL ESTATE & DEVELOPERS" line under "Fareed" is about 8 px and **unreadable**. Make the header logo larger or drop the small line. |
| **Logo, login card** | Good size and clear. ✔ |
| **Logo, bottom-left of login** | Loses contrast over the snowy 3D scene (see 1.3). |
| **Favicon** | Not the Fareed logo (orange arrow placeholder). |
| **Icons** | One consistent line-icon set. ✔ |
| **Spacing and cards** | Rounded 18 px cards, soft shadows, consistent padding. Modern and clean. ✔ |
| **Animations** | Splash coin, 3D city, CEO sunburst and the dashboard hero. They look premium, but none respect "reduce motion", and the 3D scenes use a lot of power on low-end laptops and phones. |
| **Accessibility** | The labelled inputs and `autocomplete` attributes are good. Missing: aria-label on the eye button, alt text on the header logo image, and a reduce-motion option. |
| **Currency format** | Pakistani style (Rs. 24,19,75,000, Cr, Lac). ✔ Correct for the market. |

---

## 3. Pros
1. **Very complete feature set** for a real estate office: deposits, withdrawals, portfolios, commissions, expenses, properties, installments, reports, an audit log and a recycle bin.
2. **Works offline** (PWA + service worker) and is installable like an app.
3. **Fast:** loads in under a second, with no console errors.
4. **Strong branding and a premium first impression** (splash, 3D city, CEO welcome).
5. **Role control works:** the CEO is truly view-only.
6. **A good audit trail:** every action is logged and can't be edited.
7. **Excellent mobile layout:** bottom tabs, card tables, no horizontal scroll.
8. **Good form validation** with clear messages.
9. **Print and export on every table and chart**, plus a global Ctrl K search.
10. **A built-in user guide** written in simple language.
11. Local currency and number formatting (Cr/Lac).

## 4. Cons
1. Several visible bugs (section 5), including invisible menu items and unsorted recent transactions.
2. Misleading dashboard percentages could alarm the CEO.
3. Small text (10 px) and a tiny header logo hurt readability.
4. Heavy 3D animations with no reduce-motion or skip option, and possible battery or lag issues on cheap devices.
5. The audit log shows raw technical JSON.
6. Data is saved "on this device first". Real use needs clear backup and sync. If the browser data is cleared before a sync, records could be lost. The client must understand this.
7. Demo data has inconsistencies (a "Daim Ali" who isn't a user, a repeated name, a perfect 14/14/14 split, a Canadian WhatsApp number).
8. Demo credentials are on the login page. Remove them before going live.

---

## 5. Bug list (prioritised)

| # | Severity | Where | Bug | Fix |
|---|---|---|---|---|
| 1 | **High** | Avatar menu | My profile, Settings and Lock app are white text on a white menu (invisible) | Set the menu-item text colour to dark |
| 2 | **High** | Dashboard, Recent Transactions | Not sorted by date (01 Dec shows 8th) | Sort by date, newest first |
| 3 | **High** | Dashboard KPIs | "▼100% vs last month" on clients and withdrawals is misleading (partial month vs full month) | Compare the same date range, or show "new this month" |
| 4 | Medium | Dashboard, Commission by Agent | Shows 6 of 7 agents (Adnan Hashmi missing) | Include all agents, or label it "Top 6" |
| 5 | Medium | Login | Error message stays after tapping a demo card and shifts the Log in button | Clear the error when fields change |
| 6 | Medium | Login after logout | Opens the previous user's last page, not the Dashboard | Reset the route on logout |
| 7 | Medium | Expenses | Voucher numbers malformed ("DEMO-EXP-0-Ren") | Use the same numbering as the other modules |
| 8 | Medium | Account Portfolio | No client/owner column | Add a Client column |
| 9 | Medium | Installments | Default sort shows 2027 first and overdue last | Sort by status (Overdue first), then due date |
| 10 | Medium | Audit log | Raw JSON in Old/New value columns | Show a readable "field: old → new" summary |
| 11 | Low | Splash and CEO welcome | Square edge around the particle animation | Feather or mask the edges, or use a transparent background |
| 12 | Low | Login, bottom-left | White tagline over white snow (unreadable) | Add a dark gradient or shadow behind it |
| 13 | Low | Header | Logo too small, sub-line about 8 px | Enlarge the logo or remove the sub-line |
| 14 | Low | Browser tab | Favicon isn't the Fareed logo | Use the FR mark as the favicon |
| 15 | Low | CEO, Settings | Fields and "Change photo/Remove" look editable | Disable or hide them for the view-only role |
| 16 | Low | Notifications | Mixed date formats (02 Dec 2026 vs 2026-12-02) | Use one format |
| 17 | Low | Forms | Toasts stack on repeated failed saves | Replace the existing toast instead of adding one |
| 18 | Low | Accessibility | Eye button has no label, header logo has no alt text, no reduce-motion | Add aria-label and alt, respect `prefers-reduced-motion` |
| 19 | Low | Dashboard layout | Empty space under Property Availability | Balance the card heights or rearrange the grid |
| 20 | Info | Login | Demo credentials printed on the page | Remove before the real launch |

---

## 6. Recommendations (beyond the bug fixes)
1. Add a **"Skip intro"** option and respect reduce-motion. Show the splash only on first launch each day.
2. Set a **12 px minimum text size** and a larger header logo. The main users (CEO, manager) will read this daily.
3. Add an **Expenses** and a **Net profit** KPI to the dashboard.
4. Make **backup and sync status** very visible ("Last backed up: …"), with an automatic daily backup reminder.
5. Clean up the demo data before showing it to buyers or investors (real-looking spread, consistent names and users).
6. Before the real launch: remove the demo credentials, set the real company email and phone, and test cloud sync across two devices (the Conflict history feature).

*Not covered in this pass:* real cloud sync between two devices, PDF/Excel export file contents, backup/restore, and editing or deleting records. The demo stores data in the browser, and I avoided changing it.
