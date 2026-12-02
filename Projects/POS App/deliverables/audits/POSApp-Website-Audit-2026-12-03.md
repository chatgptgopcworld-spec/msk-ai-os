# POS App: website audit, round 1 (first look)

- Date: 2026-12-03
- URL: https://<vendor-site>/dashboard (signed-in trial shop "Madina Spray Centre")
- Browser: owner's Chrome (Claude in Chrome), own tab
- Status: round 1 only. Round 2 (deep test per module) and fix/deploy not done yet (see "Next").

## Summary
A server-hosted POS SaaS (multi-page app, PWA with service worker and manifest). The dashboard loads
fast and cleanly: no console errors, no failed requests. The shop has no data yet, so every KPI and
chart shows Rs 0. The app is large: about 60 menu items across Selling, Stock, Purchases, Money and Team.

## Measurements
| Check | Result |
|---|---|
| DOMContentLoaded / load | 1.36 s / 1.58 s |
| Requests on dashboard | 43 (<vendor-site> + cdn.jsdelivr.net) |
| Failed requests (4xx/5xx) | none |
| Console errors | none (after reload) |
| Service worker / manifest | yes / yes ("Install app" banner shown) |
| Font | Nunito Sans |
| `<h1>` count, `lang` | 1, `en` |
| Images without `alt` | 1 |

## Pros
- Fast, clean load; no JS errors.
- Clear quick-action bar (POS, Recent Sales, Products, Expenses, Close the day) with distinct colours.
- Local-market fit: Udhaar (credit), General Roznamcha, Cheques, Day open/close, WhatsApp catalog,
  payment reminders, Rs currency.
- Installable PWA with an offline-capable POS window.
- Analytics tabs (Sales per day, P&L, Cash flow, Udhaar, Busy hours, Categories, Selling most, Low stock,
  Not selling) with a period picker (30 days) and "vs previous period" comparison.

## Cons / findings
| # | Severity | Where | Finding |
|---|---|---|---|
| 1 | Medium | Top banner | "Free trial: 3 day(s) left" — after expiry the shop may lock; testing window is short. |
| 2 | Low | Dashboard, empty shop | All KPI cards and the chart show Rs 0 with a flat line; no "add your first product / make first sale" empty-state guidance. |
| 3 | Low | Header | Date/time text (top right) is very small and low-contrast. |
| 4 | Low | Sidebar | Menu labels start with emoji (🏠 🛒 🧾 …); screen readers read them out, and emoji render differently per OS. |
| 5 | Low | Accessibility | 1 image without `alt`. |
| 6 | Info | Third-party | Loads assets from cdn.jsdelivr.net: the app's "works offline" promise depends on that CDN being cached. |
| 7 | Info | Two banners stacked | Trial warning + "Install app" banner push the content down on first view. |

## Not checked in round 1
- Mobile (375 px) and tablet (768 px): the Chrome window could not be resized (maximized window).
- Login page, lock screen, offline mode, other roles.
- Any module beyond the dashboard (POS sale, prints, exports, WhatsApp shares).

## Next
Round 2 needs test records (products, a sale, an expense) in this trial shop, then prints/exports.
Fix/redeploy (skill steps 3–5) only applies if the owner has the POS App source/server; for a hosted SaaS
the output is a bug report for the vendor instead.
