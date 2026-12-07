#!/usr/bin/env python3
"""Switch the Hunarmand Punjab copy's API backend on or off.

The site's build (static/js/main.0acde933.js) has the data API host hard-coded.
This script flips it between the real backend and a dead placeholder so the copy
can run safely (no calls reach production) or be reconnected to live data later.

    python set-backend.py off     # disable  -> calls go to a non-existent host, nothing reaches production
    python set-backend.py live    # re-activate -> calls go to the real backend again
    python set-backend.py status  # show which one is active now

Only the data backend (backend.hunarmandpunjab.org.pk) is touched. External links
(LMS, complaint portal, social) are left as they are.
"""
import sys
import pathlib

JS = pathlib.Path(__file__).parent / "static" / "js" / "main.0acde933.js"
REAL = "https://backend.hunarmandpunjab.org.pk"
OFF = "https://backend-disabled.invalid"


def read():
    with open(JS, "r", encoding="utf-8", newline="") as f:
        return f.read()


def write(text):
    with open(JS, "w", encoding="utf-8", newline="") as f:
        f.write(text)


def main():
    mode = (sys.argv[1] if len(sys.argv) > 1 else "").lower()
    if mode not in ("off", "live", "status"):
        print(__doc__)
        sys.exit(1)

    text = read()
    live_n, off_n = text.count(REAL), text.count(OFF)

    if mode == "status":
        state = "LIVE (real backend)" if live_n else ("OFF (disabled)" if off_n else "unknown")
        print(f"backend: {state}   [live refs: {live_n}, off refs: {off_n}]")
        return

    src, dst = (REAL, OFF) if mode == "off" else (OFF, REAL)
    n = text.count(src)
    if n == 0:
        print(f"nothing to do: already '{mode}'.")
        return
    write(text.replace(src, dst))
    print(f"{mode}: replaced {n} occurrence(s)  {src} -> {dst}")
    print("reload the page in the browser to apply.")


if __name__ == "__main__":
    main()
