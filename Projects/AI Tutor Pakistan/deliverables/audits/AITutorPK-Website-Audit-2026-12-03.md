# AI Tutor Pakistan (aitutorpk.com): Website Audit, round 1 (login page)
Date: 2026-12-03 · Scope: `https://aitutorpk.com/auth/login.php`, seen as a new visitor (not signed in) in Chrome.
Round 2 (deep test for each role) still to do: it needs the owner to sign in with the demo accounts.

## Summary
The login page is clean and loads fast (about 1.0 s), with no console errors and no failed requests. The PWA
(manifest, service worker, icons) works. The main problems are security hardening on the server
(no CSRF token, no security headers, every unknown URL returns 200) and small accessibility issues.

## Pros
- Modern two-panel card, consistent blue brand, clear sign-in button and links (forgot password, school register, student sign-up).
- Inputs use the right `type`, `required` and `autocomplete` (`email`, `current-password`): password managers work.
- Show-password eye button. HTTPS. `Cache-Control: no-store` on the login page.
- PWA: manifest (200, JSON), `sw.js` registered, favicon and apple-touch icon.
- No JS errors, and no 404s among the page's own requests.

## Cons / bugs
| # | Severity | Where | Finding | Expected |
|---|---|---|---|---|
| 1 | High | Login form | No CSRF token in the form (no hidden token field). | A per-session token checked on POST, plus a `SameSite=Lax/Strict` session cookie (check the cookie flags server-side; the browser tool can't read them). |
| 2 | High | Server headers | No `Strict-Transport-Security`, `Content-Security-Policy`, `X-Frame-Options`/`frame-ancestors`, `X-Content-Type-Options`, `Referrer-Policy`. The login page can be framed (clickjacking risk). | Add these headers in nginx. |
| 3 | Medium | Routing | Every unknown path returns **200** with the 83 KB homepage (e.g. `/zz-nonexistent-123`, `/.env`, `/.git/HEAD`). No secrets leak, but this is a soft-404: bad for SEO, and it hides real errors and scanner results. | Return a real 404, and deny dot-files explicitly (`location ~ /\. { deny all; }`). |
| 4 | Low | `/composer.json` | Publicly readable (95 bytes). `/config.php` returns 200 with an empty body (fine, but better blocked). | Block `composer.*`, `vendor/` and other non-public files in nginx. |
| 5 | Low | Server header | `Server: nginx/1.28.0` shows the version. | `server_tokens off;` |
| 6 | Medium | Accessibility | `maximum-scale=1.0, user-scalable=no` stops pinch-zoom on phones. | Remove both. |
| 7 | Low | Accessibility | The EMAIL/PASSWORD labels aren't linked to their inputs (no `for`/`id`), so screen readers don't announce them. The emoji icons (📧 🔒 👁 🏫) render differently on each OS. | `<label for>`; SVG icons with `aria-hidden`, and an `aria-label` on the eye button. |
| 8 | Low | UI | Small, low-contrast text (sub-heading "Sign in to continue", "OR", the left-panel ticks) is hard to read on small screens. | At least 4.5:1 contrast, 13–14 px minimum. |
| 9 | Low | SEO | No `meta description` on the page. | Add one (the login page can also be `noindex`). |
| 10 | Info | Login | No "Remember me", and no visible rate-limit or lockout message. Not tested: it would need wrong-password attempts on the live site. | Rate-limit plus a generic error ("Email or password is incorrect"). |

## Not checked in this round
- Sign-in errors, lockout and the "forgot password" flow (no sign-in attempts were made on production).
- True 375 px mobile view: the Chrome window couldn't be resized below its minimum width, so the layout still showed the desktop card. Recheck in DevTools device mode.
- Cookie flags (`HttpOnly`, `Secure`, `SameSite`): the tool can't read them.

## Recommendations (in order)
1. nginx: security headers, a real 404, deny dot-files/composer/vendor, `server_tokens off`.
2. PHP: CSRF token on login (and on every POST form), session cookie flags, login rate-limit.
3. Accessibility: allow zoom, link the labels, raise contrast.
4. Then round 2: the owner signs in to each role (school admin, teacher, student…) in the same Chrome tab, and the modules are tested there.
