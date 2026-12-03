"""Capture the public UI of utuberadar.com: page screenshots (3 viewports), section crops,
and a structured dump (headings, links, forms, classes, computed styles, CSS tokens).
Read-only: no sign-in, no form submits, no /admin/."""
import json, re, sys, time
from pathlib import Path
from urllib.parse import urljoin, urlparse, urldefrag
from playwright.sync_api import sync_playwright

BASE = "https://utuberadar.com"
OUT = Path(__file__).resolve().parents[1] / "ui-ux"
SHOTS, DATA = OUT / "screens", OUT / "data"
VIEWS = {"desktop": (1440, 900), "tablet": (820, 1180), "mobile": (390, 844)}
SKIP = ("/admin",)

EXTRACT = r"""() => {
 const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
 const txt = e => (e.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 160);
 const count = {}; const bump = (k, v) => { if (!v) return; (count[k] ||= {}); count[k][v] = (count[k][v] || 0) + 1; };
 const classes = {};
 for (const e of document.querySelectorAll('body *')) {
   for (const c of e.classList) classes[c] = (classes[c] || 0) + 1;
   if (!vis(e)) continue;
   const s = getComputedStyle(e);
   const own = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
   if (own) { bump('color', s.color); bump('fontFamily', s.fontFamily);
     bump('typeStyle', `${s.fontSize} / ${s.lineHeight} / ${s.fontWeight} / ls ${s.letterSpacing} / ${s.textTransform}`); }
   if (s.backgroundColor !== 'rgba(0, 0, 0, 0)') bump('background', s.backgroundColor);
   if (s.backgroundImage.includes('gradient')) bump('gradient', s.backgroundImage.slice(0, 220));
   if (s.borderRadius !== '0px') bump('radius', s.borderRadius);
   if (s.boxShadow !== 'none') bump('shadow', s.boxShadow);
   if (parseFloat(s.borderTopWidth) > 0) bump('border', `${s.borderTopWidth} ${s.borderTopStyle} ${s.borderTopColor}`);
   if (s.backdropFilter && s.backdropFilter !== 'none') bump('backdrop', s.backdropFilter);
   if (s.transitionDuration !== '0s') bump('transition', s.transition.slice(0, 200));
   if (s.animationName !== 'none') bump('animation', `${s.animationName} ${s.animationDuration} ${s.animationTimingFunction}`);
 }
 const vars = {}, media = {}, keyframes = {}, states = [];
 const walk = (rules, m) => { for (const r of rules) {
   if (r.type === CSSRule.MEDIA_RULE) { media[r.conditionText] = (media[r.conditionText] || 0) + 1; walk(r.cssRules, r.conditionText); }
   else if (r.type === CSSRule.KEYFRAMES_RULE) keyframes[r.name] = r.cssText.slice(0, 600);
   else if (r.selectorText) {
     if (/(^|,)\s*:root/.test(r.selectorText)) for (const p of r.style) if (p.startsWith('--')) vars[(m ? m + ' | ' : '') + p] = r.style.getPropertyValue(p).trim();
     if (/:(hover|focus-visible|focus|active)/.test(r.selectorText)) states.push(`${r.selectorText.replace(/\[data-astro-cid-\w+\]/g, '')} { ${r.style.cssText.slice(0, 220)} }`);
   } else if (r.cssRules) walk(r.cssRules, m);
 } };
 for (const sh of document.styleSheets) { try { walk(sh.cssRules, ''); } catch (e) {} }
 return {
  title: document.title,
  description: document.querySelector('meta[name=description]')?.content || '',
  lang: document.documentElement.lang,
  height: document.documentElement.scrollHeight,
  overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  headings: [...document.querySelectorAll('h1,h2,h3,h4')].map(h => `${h.tagName} ${txt(h)}`),
  sections: [...document.querySelectorAll('main > *')].map(s => ({ tag: s.tagName.toLowerCase(), cls: s.className?.toString() || '', h: Math.round(s.getBoundingClientRect().height), heading: txt(s.querySelector('h1,h2,h3') || document.createElement('i')) })),
  buttons: [...document.querySelectorAll('button, a.btn, [role=button], summary')].filter(vis).map(b => ({ text: txt(b) || b.getAttribute('aria-label') || '', cls: b.className?.toString() || '', w: Math.round(b.getBoundingClientRect().width), h: Math.round(b.getBoundingClientRect().height) })),
  inputs: [...document.querySelectorAll('input,select,textarea')].map(i => ({ type: i.type, name: i.name || i.id, placeholder: i.placeholder || '', labelled: !!(i.labels?.length || i.getAttribute('aria-label') || i.getAttribute('aria-labelledby')), visible: vis(i) })),
  links: [...new Set([...document.querySelectorAll('a[href]')].map(a => a.getAttribute('href')))],
  images: [...document.images].map(i => ({ src: i.getAttribute('src'), alt: i.getAttribute('alt'), w: i.naturalWidth, h: i.naturalHeight, broken: i.complete && !i.naturalWidth })),
  videos: [...document.querySelectorAll('video,iframe,canvas')].map(v => ({ tag: v.tagName.toLowerCase(), cls: v.className?.toString() || '', src: v.getAttribute('src') || '' })),
  smallTargets: [...document.querySelectorAll('a,button,input,select,summary')].filter(vis).filter(e => { const r = e.getBoundingClientRect(); return r.height < 24 || r.width < 24; }).map(e => `${e.tagName} ${txt(e).slice(0, 40)} ${Math.round(e.getBoundingClientRect().width)}x${Math.round(e.getBoundingClientRect().height)}`).slice(0, 40),
  fonts: [...document.fonts].filter(f => f.status === 'loaded').map(f => `${f.family} ${f.weight} ${f.style}`),
  classes, count, vars, media, keyframes, states: [...new Set(states)],
  text: document.querySelector('main')?.innerText || document.body.innerText
 };
}"""


def slug(path):
    p = urlparse(path)
    s = p.path.strip("/").replace("/", "__") or "home"
    if p.query:
        s += "__" + re.sub(r"[^a-z0-9]+", "-", p.query.lower())
    return s


def settle(page):
    """Scroll the whole page so scroll-reveal and lazy content are shown, then return to top."""
    h = page.evaluate("document.documentElement.scrollHeight")
    step = int(page.viewport_size["height"] * 0.6)
    for y in range(0, h + step, step):
        page.evaluate(f"window.scrollTo({{top:{y},behavior:'instant'}})")
        page.wait_for_timeout(140)
    page.wait_for_timeout(700)
    page.evaluate("window.scrollTo({top:0,behavior:'instant'})")
    page.wait_for_timeout(900)


def main():
    for d in (SHOTS, DATA):
        d.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="chrome")
        ctx = {}
        for name, (w, h) in VIEWS.items():
            c = browser.new_context(viewport={"width": w, "height": h}, is_mobile=name == "mobile",
                                    has_touch=name != "desktop", device_scale_factor=2 if name == "mobile" else 1)
            c.route(re.compile(r"cloudflareinsights\.com"), lambda r: r.abort())
            ctx[name] = c

        seeds = ["/", "/niches/", "/templates/", "/about/", "/faq/", "/account/", "/access/",
                 "/privacy/", "/terms/", "/refunds/", "/niches/?category=finance", "/this-page-does-not-exist/"]
        # sitemap
        req = ctx["desktop"].request
        r = req.get(BASE + "/sitemap-index.xml")
        sitemap = []
        if r.ok:
            for sm in re.findall(r"<loc>(.*?)</loc>", r.text()):
                r2 = req.get(sm)
                if r2.ok:
                    sitemap += re.findall(r"<loc>(.*?)</loc>", r2.text())
        queue = seeds + [urlparse(u).path for u in sitemap]
        seen, pages = set(), []
        dpage = ctx["desktop"].new_page()
        while queue and len(seen) < 80:
            path = queue.pop(0)
            if path in seen or path.startswith(SKIP):
                continue
            seen.add(path)
            s = slug(path)
            rec = {"path": path, "slug": s, "views": {}}
            for name in VIEWS:
                page = dpage if name == "desktop" else ctx[name].new_page()
                errors, failed = [], []
                on_c = lambda m, e=errors: m.type == "error" and e.append(m.text[:300])
                on_r = lambda x, f=failed: x.status >= 400 and f.append(f"{x.status} {x.url}")
                page.on("console", on_c); page.on("response", on_r)
                try:
                    resp = page.goto(BASE + path, wait_until="networkidle", timeout=45000)
                except Exception as ex:
                    rec["views"][name] = {"error": str(ex).splitlines()[0]}
                    continue
                settle(page)
                info = page.evaluate(EXTRACT)
                d = SHOTS / name
                d.mkdir(exist_ok=True)
                page.screenshot(path=str(d / f"{s}--full.jpg"), full_page=True, type="jpeg", quality=82)
                page.screenshot(path=str(d / f"{s}--fold.jpg"), type="jpeg", quality=88)
                if name == "desktop":
                    sd = OUT / "sections" / s
                    sd.mkdir(parents=True, exist_ok=True)
                    els = page.query_selector_all("main > *") + page.query_selector_all("body > footer")
                    for i, el in enumerate(els, 1):
                        try:
                            if (el.bounding_box() or {}).get("height", 0) < 20:
                                continue
                            el.scroll_into_view_if_needed()
                            page.wait_for_timeout(350)
                            tag = el.evaluate("e => (e.querySelector('h1,h2,h3')?.innerText || e.tagName).toLowerCase()")
                            el.screenshot(path=str(sd / f"{i:02d}-{re.sub(r'[^a-z0-9]+', '-', tag)[:40].strip('-')}.jpg"), type="jpeg", quality=88)
                        except Exception as ex:
                            print("  section fail", s, i, str(ex).splitlines()[0])
                    for href in info["links"]:
                        u = urljoin(BASE + path, href or "")
                        u, _ = urldefrag(u)
                        pu = urlparse(u)
                        if pu.netloc == "utuberadar.com" and not pu.query and not re.search(r"\.\w{2,4}$", pu.path):
                            if pu.path not in seen:
                                queue.append(pu.path)
                info.update(status=resp.status if resp else None, consoleErrors=errors, failedRequests=failed)
                rec["views"][name] = info
                page.remove_listener("console", on_c); page.remove_listener("response", on_r)
                if name != "desktop":
                    page.close()
            (DATA / f"{s}.json").write_text(json.dumps(rec, indent=1, ensure_ascii=False), encoding="utf-8")
            dv = rec["views"].get("desktop", {})
            pages.append({"path": path, "slug": s, "status": dv.get("status"), "title": dv.get("title")})
            print(dv.get("status"), path, "|", dv.get("title"), flush=True)
            time.sleep(0.5)
        (DATA / "_pages.json").write_text(json.dumps({"sitemap": sitemap, "pages": pages}, indent=1), encoding="utf-8")
        browser.close()


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    main()
