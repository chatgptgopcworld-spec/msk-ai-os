# Backend setup — Hunarmand Punjab copy

This local copy is a front end only. All its live data (course lists, the CNIC
**Student Record Search**, login, apply, register, fees) comes from one API host that is
hard-coded inside the built bundle `static/js/main.0acde933.js`.

## Current state

**The backend is DISABLED by default.** The API host in the bundle has been repointed from the
real server to a non-existent host, so **no request from this copy can reach production**:

| | value |
|---|---|
| Real backend (production) | `https://backend.hunarmandpunjab.org.pk` |
| Disabled placeholder (now) | `https://backend-disabled.invalid` |

While disabled, dynamic features fail safely — e.g. the CNIC search shows *"Something went
wrong. Please try again."* and the browser reports `ERR_NAME_NOT_RESOLVED`. The static pages,
layout, fonts, images and animations all still render exactly as the real site.

## Re-activate it (reconnect to the real backend)

Only do this if you intend the copy to read and write the **real production database** again.

```
python set-backend.py live
```

Then reload the page in the browser. The CNIC search (and every other live feature) will work
against `https://backend.hunarmandpunjab.org.pk`, pixel-identical to production.

**Warning:** with the backend live, *write* actions from this copy — Candidate Login, Apply
Now, Register, fee/challan steps — hit the **real production backend and database**. Do not
submit real or test data unless you intend it to land in production. Read-only features (the
CNIC record search, course lists) are safe to use live.

## Disable it again

```
python set-backend.py off
```

## Check which one is active

```
python set-backend.py status
```

Prints `LIVE (real backend)` or `OFF (disabled)` and the reference counts.

## How it works

`set-backend.py` is a plain find/replace over `static/js/main.0acde933.js`: it swaps every
occurrence of the API host string between the real value and the placeholder. There are 10
occurrences. External links (the LMS, the complaint portal, social media) are not touched —
only the data API host.

To point the copy at a **staging API or a mock** instead of either of these, edit the `REAL`
constant in `set-backend.py` (or do a one-off find/replace of the host string in the bundle)
and run `python set-backend.py live`.
