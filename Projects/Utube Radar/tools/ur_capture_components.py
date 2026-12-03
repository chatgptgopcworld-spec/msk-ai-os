"""Capture component close-ups, hover/focus/open states, a scroll video and the logo SVG.
Read-only: no sign-in, no form submits, no purchase clicks, no /admin/."""
import json, re, shutil, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE = "https://utuberadar.com"
OUT = Path(__file__).resolve().parents[1] / "ui-ux"
COMP, STATES, VIDEO = OUT / "components", OUT / "states", OUT / "video"

# name, path, selector
COMPONENTS = [
    ("nav", "/", "header.nav"), ("hero-stats-hud", "/", ".hero__hud"), ("hero-pill", "/", ".hero__pill"),
    ("how-it-works-steps", "/", ".steps"), ("category-card", "/", ".cat"), ("category-grid", "/", ".cats"),
    ("template-card", "/", ".tcard"), ("comparison-table", "/", ".cmp"), ("final-cta", "/", ".final__box"),
    ("subscribe-form", "/", ".final__sub"), ("footer", "/", "footer.footer"),
    ("niche-filter-bar", "/niches/", ".cbar"), ("niche-card", "/niches/", ".ncard"),
    ("template-grid", "/templates/", ".card-grid"), ("membership-block", "/templates/", ".mship"),
    ("faq-list", "/faq/", ".faq"), ("account-card", "/account/", ".acct__card"),
    ("access-offers", "/access/", ".access__offers"), ("price-plan", "/access/", ".plan"),
    ("research-standards", "/about/", ".std"), ("legal-prose", "/privacy/", ".prose"),
    ("template-detail-buy", "/templates/stick-story/", ".td-buy"),
    ("template-detail-preview", "/templates/stick-story/", ".td-preview"),
    ("template-build-steps", "/templates/stick-story/", ".csteps"),
    ("niche-detail-head", "/niches/history-breakout-channels/", ".nd-head"),
    ("niche-detail-toc", "/niches/history-breakout-channels/", ".nd-toc"),
    ("channel-table", "/niches/history-breakout-channels/", ".ch-wrap"),
    ("evidence-legend", "/niches/history-breakout-channels/", ".nd-legend"),
    ("niche-detail-cta", "/niches/history-breakout-channels/", ".nd-cta"),
    ("empty-404", "/this-page-does-not-exist/", ".nf"),
]
HOVERS = [
    ("button-primary", "/", ".hero__cta .btn--primary"), ("button-ghost", "/", ".hero__cta .btn--ghost"),
    ("nav-link", "/", ".nav__menu li a"), ("category-card", "/", ".cat"), ("template-card", "/", ".tcard"),
    ("text-link", "/", ".step .textlink, .step a"), ("niche-card", "/niches/", ".ncard"),
    ("footer-link", "/", ".footer a:not(.footer__logo)"),
]


def main():
    for d in (COMP, STATES, VIDEO):
        d.mkdir(parents=True, exist_ok=True)
    notes = []
    with sync_playwright() as p:
        b = p.chromium.launch(channel="chrome")

        def context(**kw):
            c = b.new_context(**kw)
            c.route(re.compile(r"cloudflareinsights\.com"), lambda r: r.abort())
            return c

        desk = context(viewport={"width": 1440, "height": 900}, device_scale_factor=2)
        page = desk.new_page()
        current = [None]

        def go(path, force=False):
            if force or current[0] != path:
                page.goto(BASE + path, wait_until="networkidle", timeout=45000)
                page.wait_for_timeout(900)
                current[0] = path

        def shot(sel, dest, pad=0):
            el = page.locator(sel).first
            el.scroll_into_view_if_needed(timeout=5000)
            page.wait_for_timeout(1100)
            if pad:
                bx = el.bounding_box()
                page.screenshot(path=str(dest), clip={"x": max(bx["x"] - pad, 0), "y": max(bx["y"] - pad, 0),
                                "width": bx["width"] + 2 * pad, "height": bx["height"] + 2 * pad})
            else:
                el.screenshot(path=str(dest))

        def attempt(label, fn):
            try:
                fn()
                notes.append(f"ok    {label}")
            except Exception as ex:
                notes.append(f"FAIL  {label}: {str(ex).splitlines()[0][:150]}")
            print(notes[-1], flush=True)

        for name, path, sel in COMPONENTS:
            def f(name=name, path=path, sel=sel):
                go(path)
                shot(sel, COMP / f"{name}.png")
            attempt(f"component {name}", f)

        for name, path, sel in HOVERS:
            def f(name=name, path=path, sel=sel):
                go(path, force=True)
                shot(sel, STATES / f"{name}--default.png", pad=24)
                page.locator(sel).first.hover()
                page.wait_for_timeout(900)
                el = page.locator(sel).first.bounding_box()
                page.screenshot(path=str(STATES / f"{name}--hover.png"), clip={"x": max(el["x"] - 24, 0), "y": max(el["y"] - 24, 0), "width": el["width"] + 48, "height": el["height"] + 48})
            attempt(f"hover {name}", f)

        def focus():
            go("/", force=True)
            order = []
            for i in range(1, 9):
                page.keyboard.press("Tab")
                page.wait_for_timeout(350)
                order.append(page.evaluate("() => { const e=document.activeElement, s=getComputedStyle(e); return `${e.tagName} '${(e.innerText||e.ariaLabel||'').trim().slice(0,40)}' outline=${s.outlineStyle} ${s.outlineWidth} ${s.outlineColor}` }"))
                if i in (1, 3, 7):
                    page.screenshot(path=str(STATES / f"keyboard-focus-tab{i}.png"))
            (OUT / "data" / "_focus-order.json").write_text(json.dumps(order, indent=1), encoding="utf-8")
        attempt("keyboard focus order", focus)

        def hero_frames():
            go("/", force=True)
            for i in range(4):
                page.screenshot(path=str(STATES / f"hero-animation-frame{i + 1}.png"))
                page.wait_for_timeout(1600)
        attempt("hero animation frames", hero_frames)

        def scrolled_nav():
            go("/", force=True)
            page.mouse.wheel(0, 1600)
            page.wait_for_timeout(1200)
            page.screenshot(path=str(STATES / "nav-after-scroll.png"), clip={"x": 0, "y": 0, "width": 1440, "height": 120})
        attempt("nav scrolled", scrolled_nav)

        def faq():
            go("/faq/", force=True)
            page.locator(".faq__item summary, .faq__item button").first.click()
            page.wait_for_timeout(900)
            shot(".faq", STATES / "faq-first-open.png")
        attempt("faq open", faq)

        def search():
            go("/niches/", force=True)
            box = page.locator(".cbar input[type=search], .cbar__search input, .cbar input").first
            box.fill("history")
            page.wait_for_timeout(900)
            page.screenshot(path=str(STATES / "niche-search-match.png"))
            box.fill("zzzzqqq")
            page.wait_for_timeout(900)
            page.screenshot(path=str(STATES / "niche-search-empty.png"))
        attempt("niche search states", search)

        def chips():
            go("/niches/", force=True)
            page.locator(".chips .chip").nth(2).click()
            page.wait_for_timeout(900)
            page.screenshot(path=str(STATES / "niche-filter-chip-active.png"))
        attempt("niche filter chip", chips)

        def email_invalid():
            go("/", force=True)
            f = page.locator(".final__sub input[type=email]").first
            f.scroll_into_view_if_needed()
            f.fill("not-an-email")
            page.wait_for_timeout(500)
            shot(".final__sub", STATES / "subscribe-typed-focus.png", pad=16)
        attempt("subscribe field focus (not submitted)", email_invalid)
        desk.close()

        mob = context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
        m = mob.new_page()

        def menu():
            m.goto(BASE + "/", wait_until="networkidle")
            m.wait_for_timeout(900)
            m.screenshot(path=str(STATES / "mobile-menu-closed.png"))
            m.locator(".nav__toggle").click()
            m.wait_for_timeout(1100)
            m.screenshot(path=str(STATES / "mobile-menu-open.png"))
        attempt("mobile menu", menu)
        mob.close()

        def video(label, vw, vh, mobile):
            kw = dict(viewport={"width": vw, "height": vh}, record_video_dir=str(VIDEO / "_tmp"), record_video_size={"width": vw, "height": vh})
            if mobile:
                kw.update(is_mobile=True, has_touch=True)
            c = context(**kw)
            v = c.new_page()
            v.goto(BASE + "/", wait_until="networkidle")
            v.wait_for_timeout(3500)
            h = v.evaluate("document.documentElement.scrollHeight")
            y = 0
            while y < h - vh:
                y += 40 if not mobile else 34
                v.evaluate(f"window.scrollTo({{top:{y},behavior:'instant'}})")
                v.wait_for_timeout(55)
            v.wait_for_timeout(1500)
            vid = v.video
            c.close()
            shutil.move(vid.path(), VIDEO / f"home-scroll-{label}.webm")
        attempt("scroll video desktop", lambda: video("desktop", 1280, 800, False))
        attempt("scroll video mobile", lambda: video("mobile", 390, 844, True))
        shutil.rmtree(VIDEO / "_tmp", ignore_errors=True)
        b.close()
    (OUT / "data" / "_component-log.txt").write_text("\n".join(notes), encoding="utf-8")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    main()
