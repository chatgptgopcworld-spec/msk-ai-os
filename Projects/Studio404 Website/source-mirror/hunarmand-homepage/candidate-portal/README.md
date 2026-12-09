# Candidate Portal — saved snapshots

Static HTML snapshots of the **logged-in Candidate Portal** on the live site
(`hunarmandpunjab.org.pk`), captured **10 Dec 2026**. This is the **pre-payment** state —
the account shows **Fee Pending** (processing fee not yet paid). A second capture is planned
**after** the fee is paid, to record what changes.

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
