"""Verify the findings listed in the UI/UX report against the live pages (read-only)."""
import json, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

sys.stdout.reconfigure(encoding="utf-8")
B = "https://utuberadar.com"
UI = Path(__file__).resolve().parents[1] / "ui-ux"

HERO = r"""() => { const r = s => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.top), Math.round(b.bottom)] };
 const cta = [...document.querySelectorAll('.hero__cta a')].map(a => { const b = a.getBoundingClientRect(); return [a.innerText.replace(/\s+/g, ' '), Math.round(b.top), Math.round(b.bottom)] });
 return { cta, hud: r('.hero__hud'), h: innerHeight } }"""
TOC = r"() => [...document.querySelectorAll('.nd-toc li')].map(l => l.innerText.replace(/\s+/g, ' '))"
HEADS = r"() => [...document.querySelectorAll('.nd-sec')].map(s => s.innerText.split('\n').slice(0, 3).join(' | ').slice(0, 70))"
TABLE = r"() => { const w = document.querySelector('.ch-wrap'); return { client: w.clientWidth, scroll: w.scrollWidth, boxH: w.clientHeight, contentH: w.scrollHeight, rows: w.querySelectorAll('tbody tr').length } }"
BUY = r"() => [...document.querySelectorAll('a, button')].filter(e => /buy/i.test(e.innerText)).map(e => `${e.tagName} ${e.innerText.replace(/\s+/g, ' ')} -> ${e.getAttribute('href') || ''} disabled=${!!e.disabled}`)"
CONTRAST = r"""() => { const L = h => { const c = h.match(/\w\w/g).map(x => parseInt(x, 16) / 255).map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2] };
 const bg = L('050408'); return Object.fromEntries(['eef1f9', 'c3c9da', '8891a8', '5b637a', 'd646ff', 'f0aaff'].map(x => [x, ((L(x) + .05) / (bg + .05)).toFixed(2)])) }"""
FAINT = r"""() => { const o = {}; for (const e of document.querySelectorAll('body *')) { const s = getComputedStyle(e); if (s.color === 'rgb(91, 99, 122)' && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) o[e.textContent.trim().slice(0, 40)] = s.fontSize } return o }"""

with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome")
    for vw, vh, mob in [(1440, 900, False), (1280, 720, False), (390, 844, True), (360, 640, True)]:
        c = b.new_context(viewport={"width": vw, "height": vh}, is_mobile=mob, has_touch=mob)
        g = c.new_page(); g.goto(B + "/", wait_until="networkidle"); g.wait_for_timeout(2500)
        print(vw, vh, "hero", g.evaluate(HERO))
        if mob:
            g.screenshot(path=str(UI / "states" / f"mobile-{vw}x{vh}-hero.png"))
        c.close()
    c = b.new_context(viewport={"width": 1440, "height": 900}); g = c.new_page()
    g.goto(B + "/niches/history-breakout-channels/", wait_until="networkidle")
    print("toc", g.evaluate(TOC)); print("heads", g.evaluate(HEADS)); print("table", g.evaluate(TABLE))
    g.goto(B + "/access/", wait_until="networkidle")
    print("access intro", g.locator(".page-head").inner_html()[-900:])
    g.goto(B + "/templates/stick-story/", wait_until="networkidle"); g.wait_for_timeout(800)
    print("buy", g.evaluate(BUY))
    print("demo text", [l for l in g.inner_text("main").split("\n") if "demonstration" in l.lower() or "no files" in l.lower()])
    g.goto(B + "/", wait_until="networkidle")
    print("contrast", g.evaluate(CONTRAST)); print("faint text", g.evaluate(FAINT))
    r = c.request.get(B + "/sitemap-index.xml"); print("sitemap-index", r.status)
    print("sitemap urls", json.loads((UI / "data" / "_pages.json").read_text())["sitemap"])
    c.close()
    c = b.new_context(viewport={"width": 1440, "height": 900}, reduced_motion="reduce"); g = c.new_page()
    g.goto(B + "/", wait_until="networkidle"); g.wait_for_timeout(1500)
    print("reduced motion", g.evaluate("() => ({running: document.getAnimations().filter(a => a.playState === 'running').length})"))
    g.screenshot(path=str(UI / "states" / "reduced-motion-hero.png")); c.close()
    c = b.new_context(viewport={"width": 1440, "height": 900}, java_script_enabled=False); g = c.new_page()
    g.goto(B + "/niches/", wait_until="load"); g.wait_for_timeout(800)
    print("no-JS niche cards visible", g.locator(".ncard:visible").count()); c.close()
    b.close()
print("small targets (home, mobile)", json.loads((UI / "data" / "home.json").read_text(encoding="utf-8"))["views"]["mobile"]["smallTargets"])
