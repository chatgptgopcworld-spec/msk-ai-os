# Real Estate & Developers: project schema (inside MSK AI OS)

**What this is:** client work for **Fareed Real Estate & Developers** (Lahore). The client asked the owner to
analyse their business web app completely, bug-test it, and report pros, cons and recommendations. The app is
an offline-first PWA for deposits, withdrawals, account portfolios, commissions, expenses, properties,
installments, clients, agents, reports, users and permissions. Demo build: https://fareedestate-demo.pages.dev/
(Cloudflare Pages). The source code is not in this vault.

Paths are relative to this folder (`Documents\MSK AI OS\Projects\Real Estate & Developers`). Nothing here is
written outside it, except the registration lines the vault map asks for.

**Read order:** this file → `wiki/fre-hot.md` → `wiki/fre-index.md` → last 5 entries of `wiki/fre-log.md`.

## Layout
```
raw/                      Sources from the client (immutable): briefs, credentials notes NOT allowed, screenshots.
deliverables/audits/      Audit and bug-test reports for the client (Markdown).
wiki/fre-hot.md           Hot cache (~500 words, rewritten in full).
wiki/fre-index.md         Catalogue of pages.
wiki/fre-log.md           Append-only log: "## [YYYY-MM-DD] op | Title".
```

## Rules
1. **Test only the demo or a site the owner names.** Use the demo's own sign-in cards. Never type real
   passwords. Never use the client's live production data without the owner's go-ahead.
2. **Leave the demo as found.** Test records go to the Recycle bin, and settings are set back. Never run
   "Reset all data", "Clear demo data" or "Delete forever" on anything but your own test records, and only with
   the owner's go-ahead.
3. **Downloads:** read exports in memory. Download files only with the owner's yes.
4. **Personal data:** the demo's client names, CNICs and phones are sample data. Real client data, if ever
   supplied, stays out of the wiki and out of GitHub.
5. **Don't mix projects:** nothing from other clients goes here, and nothing from here goes there.
6. **Outward actions** (sending reports to the client, WhatsApp, email) only with the owner's go-ahead.

## Operations
- Query / ingest / lint / hot cache: follow the vault skills (`AIOS/msk-skill-map.md`) with this project's
  `fre-` files.
- Print testing method: hook `iframe.contentWindow.print` to capture the print document, then show it at A4
  width (794 px) in an overlay. Exports: hook `URL.createObjectURL` / anchor `download` to read the blob.

## Git
No repo of its own; tracked by msk-ai-os.
