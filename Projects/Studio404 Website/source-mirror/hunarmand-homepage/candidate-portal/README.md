# Candidate Portal — saved snapshots

Static HTML snapshots of the **logged-in Candidate Portal** on the live site
(`hunarmandpunjab.org.pk`), captured **10 Dec 2026**. These are the **post-payment** state —
after the processing fee was paid, the account now shows **Fee Verified & Paid** and the **LMS
Portal is active**.

> The earlier **pre-payment** version of these same files (account showing *Fee Pending*) is
> preserved in git history at commit **428350b**, so the before/after change is in the diff.

### What changed after payment
- Top banner: red *"Fee Pending: … please pay your processing fee"* → green *"Fee Verified: Your
  LMS Portal is now active. You may start your classes."*
- Sidebar badge: *Fee Pending* → *Fee Verified*. Profile badge: *Fee: Pending Payment* → *Fee:
  Verified & Paid*.
- Fee & Challans: *Pending Payment* → *Fee Paid & Verified*; Payment Overview status and the
  challan history row both *Pending* → *Paid*.
- My Progress: *Fee Verification* tile *Pending* → *Paid*; step 3 *Payment Pending* → *Paid &
  Verified*; step 4 *LMS Portal Access* *Pending/locked* → *Active* ("credentials dispatched").
- Complaints & Help: unchanged except the shared banner/badge (the open ticket HPCP-0008 is about
  changing a course, not the fee).

## Pages (in portal nav order)
| File | Portal page | Live route | What it shows |
|---|---|---|---|
| `admission-details.html` | Admission Details | `/admission-result` | Admission-test result card, selected study programs, fee/PSID prompt |
| `my-profile.html` | My Profile | `/profile` | Complete candidate record, institutional status, change-password form |
| `fee-challans.html` | Fee & Challans | `/payments` | Application processing fee, 1Bill/PSID, challan & transaction history |
| `my-progress.html` | My Progress | `/progress` | Academic journey & milestone tracker (5 steps) |
| `complaints-help.html` | Complaints & Help | `/complaints` | File-a-complaint form + complaint history |

`index.html` is a small landing page linking all five.

## How these were made
- Captured from the real portal (logged in) in the browser.
- The React/JS bundle was **removed** from each snapshot, so the page renders exactly as it was
  captured (the real data is baked into the HTML) instead of re-booting React and redirecting to
  login. They are **static** — buttons, forms and the LMS link don't work.
- Session tokens / auth query-strings were **stripped** during capture (replaced with
  `REDACTED_TOKEN`). No login token is stored here.
- The portal nav links inside each page were rewritten to point to the **sibling snapshot files**,
  so the five pages link to each other offline.

## Real personal data
Per the owner's explicit instruction, these snapshots keep the **real candidate data** (name,
CNIC, roll number, fee/PSID, address, etc.). This is the owner's own record. (This overrides the
project's usual "no personal data in files" rule for this folder, by the owner's decision.)

## Run
Serve from the **copy root** (one level up) so the shared CSS and images resolve:
```
cd ..          # source-mirror/hunarmand-homepage
python serve.py
```
Then open `http://localhost:5202/candidate-portal/`.

## Wired into the site
These snapshots are also served at the site's **real portal routes** (`/admission-result`,
`/profile`, `/payments`, `/progress`, `/complaints`) by `serve.py`, so the local copy is the
complete site including the logged-in portal. From the homepage: **Candidate Login → Login** (no
credentials — backend is off) lands here. The nav links inside these files point to those real
routes. See the parent `README.md` ("Logged-in portal") and `../s4w-portal-routes.js`.
