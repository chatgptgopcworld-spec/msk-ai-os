"""Second pass: components with corrected selectors, scroll videos (CDP screencast + system ffmpeg),
and a check of console errors / mobile overflow without blocking anything."""
import base64, json, re, shutil, subprocess, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE = "https://utuberadar.com"
OUT = Path(__file__).resolve().parents[1] / "ui-ux"
COMP, STATES, VIDEO = OUT / "components", OUT / "states", OUT / "video"


def main():
    with sync_playwright() as p:
        b = p.chromium.launch(channel="chrome")

        def context(**kw):
            c = b.new_context(**kw)
            c.route(re.compile(r"cloudflareinsights\.com"), lambda r: r.abort())
            return c

        c = context(viewport={"width": 1440, "height": 900}, device_scale_factor=2)
        pg = c.new_page()
        for name, path, sel in [("membership-term", "/access/", "section.mship"),
                                ("legal-table", "/privacy/", "article.legal table"),
                                ("page-head", "/templates/", ".page-head"),
                                ("template-filter-bar", "/templates/", ".cbar")]:
            try:
                pg.goto(BASE + path, wait_until="networkidle")
                el = pg.locator(sel).first
                el.scroll_into_view_if_needed(timeout=5000)
                pg.wait_for_timeout(1100)
                el.screenshot(path=str(COMP / f"{name}.png"))
                print("ok", name)
            except Exception as ex:
                print("FAIL", name, str(ex).splitlines()[0])
        for name, path, sel in [("button-primary", "/", ".hero__cta a.btn >> nth=0"),
                                ("footer-link", "/", "footer.footer a:visible:has-text('About')")]:
            try:
                pg.goto(BASE + path, wait_until="networkidle")
                el = pg.locator(sel).first
                el.scroll_into_view_if_needed(timeout=5000)
                pg.wait_for_timeout(1100)

                def clip():
                    x = el.bounding_box()
                    return {"x": max(x["x"] - 24, 0), "y": max(x["y"] - 24, 0), "width": x["width"] + 48, "height": x["height"] + 48}
                pg.screenshot(path=str(STATES / f"{name}--default.png"), clip=clip())
                el.hover()
                pg.wait_for_timeout(900)
                pg.screenshot(path=str(STATES / f"{name}--hover.png"), clip=clip())
                print("ok", name)
            except Exception as ex:
                print("FAIL", name, str(ex).splitlines()[0])
        c.close()

        # console errors with nothing blocked-by-us left out of the count, and what overflows on mobile privacy
        c = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
        c.route(re.compile(r"cloudflareinsights\.com"), lambda r: r.fulfill(status=200, content_type="application/javascript", body=""))
        pg = c.new_page()
        errs = []
        pg.on("console", lambda m: m.type in ("error", "warning") and errs.append(f"{pg.url} {m.type}: {m.text[:250]}"))
        pg.on("pageerror", lambda e: errs.append(f"{pg.url} pageerror: {e}"))
        for path in ["/", "/niches/", "/templates/", "/niches/history-breakout-channels/", "/account/", "/privacy/"]:
            pg.goto(BASE + path, wait_until="networkidle")
            pg.wait_for_timeout(800)
        print("console:", errs or "clean")
        print("overflow privacy:", pg.evaluate("""() => { const W=document.documentElement.clientWidth;
          return {W, sw: document.documentElement.scrollWidth, els: [...document.querySelectorAll('body *')].filter(e => e.getBoundingClientRect().right > W + 1 && !e.closest('.sky,.hero')).slice(0,8).map(e => `${e.tagName}.${e.className} right=${Math.round(e.getBoundingClientRect().right)}`)} }"""))
        pg.screenshot(path=str(STATES / "mobile-privacy-top.png"))
        pg.locator("article.legal table").first.scroll_into_view_if_needed()
        pg.wait_for_timeout(600)
        pg.screenshot(path=str(STATES / "mobile-privacy-table.png"))
        c.close()

        for label, vw, vh, mobile in [("desktop", 1280, 800, False), ("mobile", 390, 844, True)]:
            kw = dict(viewport={"width": vw, "height": vh})
            if mobile:
                kw.update(is_mobile=True, has_touch=True, device_scale_factor=2)
            c = context(**kw)
            v = c.new_page()
            v.goto(BASE + "/", wait_until="networkidle")
            tmp = VIDEO / f"_frames_{label}"
            tmp.mkdir(parents=True, exist_ok=True)
            frames = []
            cdp = c.new_cdp_session(v)

            def on_frame(ev):
                f = tmp / f"{len(frames):05d}.jpg"
                f.write_bytes(base64.b64decode(ev["data"]))
                frames.append((f.name, ev["metadata"]["timestamp"]))
                cdp.send("Page.screencastFrameAck", {"sessionId": ev["sessionId"]})
            cdp.on("Page.screencastFrame", on_frame)
            cdp.send("Page.startScreencast", {"format": "jpeg", "quality": 82, "maxWidth": vw * (2 if mobile else 1), "maxHeight": vh * (2 if mobile else 1), "everyNthFrame": 2})
            v.wait_for_timeout(3500)
            h = v.evaluate("document.documentElement.scrollHeight")
            y = 0
            while y < h - vh:
                y += 36
                v.evaluate(f"window.scrollTo({{top:{y},behavior:'instant'}})")
                v.wait_for_timeout(60)
            v.wait_for_timeout(1800)
            cdp.send("Page.stopScreencast")
            lst = []
            for i, (n, t) in enumerate(frames):
                dur = (frames[i + 1][1] - t) if i + 1 < len(frames) else 0.5
                lst.append(f"file '{n}'\nduration {max(dur, 0.02):.3f}")
            (tmp / "list.txt").write_text("\n".join(lst), encoding="utf-8")
            out = VIDEO / f"home-scroll-{label}.mp4"
            r = subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(tmp / "list.txt"),
                                "-vf", "scale=trunc(iw/2)*2:trunc(ih/2)*2,fps=30", "-pix_fmt", "yuv420p", "-crf", "24", str(out)], capture_output=True, text=True)
            print("video", label, len(frames), "frames", out.stat().st_size if out.exists() else r.stderr[:300])
            c.close()
            shutil.rmtree(tmp, ignore_errors=True)
        b.close()


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    main()
