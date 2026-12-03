"""Assemble the book, check page fit, print to PDF with Edge, add bookmarks and metadata.

Usage:  python build.py            (build + check + PDF)
Needs:  playwright (uses the installed Microsoft Edge), pymupdf
"""
import json
import os
import pathlib
import sys

THEME = "light" if "--light" in sys.argv else "dark"
os.environ["SKTHEME"] = THEME
sys.dont_write_bytecode = True

import pymupdf
from playwright.sync_api import sync_playwright

import kit
import coins
import c1, c2, c3, c4

HERE = pathlib.Path(__file__).parent
BOOK_HTML = f"book-{THEME}.html"
OUT = HERE.parent / "deliverables"
PDF = OUT / ("SK-Advanced-Crypto-Trading-Premium-Edition.pdf" if THEME == "dark" else "SK-Advanced-Crypto-Trading-Print-Edition.pdf")

EXTRA_CSS = """
.cover{position:absolute;inset:0;overflow:hidden;background:radial-gradient(85% 55% at 72% 24%,#4A3804 0%,#171204 34%,rgba(7,9,12,0) 66%),#07090C}
.page.dark.cv .body{left:0;right:0;top:0;bottom:0}
.cv-frame{position:absolute;left:6mm;right:6mm;top:6mm;bottom:6mm;border:.5mm solid #8A6A0A;z-index:5}
.cv-frame:after{content:"";position:absolute;inset:1.6mm;border:.2mm solid #4A3A08}
.cv-top{position:absolute;top:14mm;left:17mm;right:17mm;display:flex;justify-content:space-between;font-size:8pt;letter-spacing:.34em;color:#FCD535;font-weight:700;z-index:6}
.cv-chart{position:absolute;left:4mm;right:-8mm;top:44mm;opacity:.5}
.cv-chart svg{width:100%;height:auto}
.cv-glow{position:absolute;left:68mm;top:14mm;width:150mm;height:150mm;background:radial-gradient(circle,rgba(240,185,11,.28),rgba(240,185,11,0) 62%)}
.cover .k{position:absolute}
.cover .k1{width:96mm;left:92mm;top:35mm}
.cover .k2{width:41mm;left:36mm;top:42mm;transform:rotate(-13deg)}
.cover .k3{width:29mm;left:70mm;top:99mm;transform:rotate(9deg)}
.cover .k4{width:21mm;left:17mm;top:90mm;transform:rotate(-6deg);opacity:.8}
.cover .k5{width:17mm;left:84mm;top:27mm;opacity:.55}
.cover .k6{width:23mm;left:173mm;top:118mm;transform:rotate(14deg);opacity:.75}
.cv-title{position:absolute;left:17mm;right:17mm;top:138mm}
.cv-k{font-size:9pt;letter-spacing:.34em;text-transform:uppercase;color:#FCD535;margin-bottom:5mm;font-weight:700}
.cv-title h1{font-family:Gloock;font-size:52pt;line-height:1;color:#fff;margin:0;letter-spacing:.015em}
.cv-title h1 em{font-family:Serif;font-style:italic;color:#F0B90B;font-size:76pt;letter-spacing:0;line-height:.98}
.cv-sub{margin-top:5mm;color:#C2C9D4;font-size:10pt;max-width:160mm;line-height:1.6}
.cv-band{position:absolute;left:17mm;right:17mm;bottom:14mm;border-top:.4mm solid #F0B90B;padding-top:5mm;display:flex;justify-content:space-between;color:#B7BECB;font-size:8.2pt;letter-spacing:.08em;text-transform:uppercase}
.cv-band b{display:block;font-family:JBM;color:#FCD535;font-size:19pt;letter-spacing:0;margin-bottom:.6mm}
.wm{position:absolute;pointer-events:none;z-index:0}
.head,.foot,.body{z-index:1}
.opener .hero{position:absolute;right:0;top:9mm;width:68mm;height:64mm;z-index:2}
.opener .motif{top:158mm;right:0;width:150mm;opacity:.3}
.opener .hero .c1{position:absolute;right:0;top:0;width:54mm;opacity:.96}
.opener .hero .c2{position:absolute;left:-4mm;bottom:-4mm;width:25mm;transform:rotate(-14deg);opacity:.8}
.opener h1,.opener .lead{max-width:112mm;position:relative}
.opener .learn{margin-top:11mm}
.bk-coins{display:flex;align-items:center;gap:6mm;margin-bottom:12mm}
.bk-coins .l{width:52mm}.bk-coins .s{width:28mm;opacity:.85}
"""

WATERMARKS = {"Module 01": "BTC", "Module 02": "BTC", "Module 03": "ETH", "Module 04": "BNB", "Module 05": "SOL", "Module 06": "BTC",
              "Module 07": "ETH", "Module 08": "BNB", "Module 09": "LTC", "Module 10": "SOL", "Module 11": "DOGE", "Pro Vault": "BTC"}
CYCLE = ["BTC", "ETH", "BNB", "SOL", "LTC", "DOGE"]


def watermark(n, pg):
    """One large engraved coin plus one small one behind every content page."""
    if pg["kind"] == "dark":
        return ""
    sym = next((v for k, v in WATERMARKS.items() if pg["mod"].startswith(k)), CYCLE[n % len(CYCLE)])
    other = CYCLE[(CYCLE.index(sym) + 1 + n % 3) % len(CYCLE)]
    col = "#F0B90B" if THEME == "dark" else "#B8860B"
    big = .07 if THEME == "dark" else .06
    side = "right:-34mm" if n % 2 else "left:-38mm"
    far = "left:-9mm" if n % 2 else "right:-9mm"
    return (coins.outline(sym, col, style=f"{side};bottom:-22mm;width:128mm;opacity:{big};transform:rotate({-14 if n % 2 else 12}deg)") +
            coins.outline(other, col, style=f"{far};top:{44 + (n * 37) % 90}mm;width:30mm;opacity:{big * .75:.3f};transform:rotate({(n * 23) % 40 - 20}deg)"))


def assemble():
    kit.PAGES.clear(); kit.TOC.clear(); kit.ANSWERS.clear(); kit.QA.clear(); kit.CUR[0] = ""
    c1.front(); c1.m1(); c1.m2(); c1.m3()
    c2.m4(); c2.m5(); c2.m6(); c2.m7()
    c3.m8(); c3.m9(); c3.m10(); c3.m11()
    c4.pro_vault(); c4.back()


def toc_html(entries):
    rows = []
    for level, title, idx in entries:
        rows.append(f'<a class="l{level}" href="#p{idx + 1}"><span>{title}</span><span class="dots"></span><span class="p">{idx + 1}</span></a>')
    return rows


def render_html():
    entries = []
    for level, title, idx in kit.TOC:
        entries.append((level, title, idx))
        # list the lessons under each module
        if level == 1 and title.startswith(("Module", "Pro Vault")):
            j = idx + 1
            subs = []
            while j < len(kit.PAGES) and not (kit.PAGES[j]["kind"] == "dark"):
                h = kit.PAGES[j]["html"]
                if "<h1>" in h and "checkpoint" not in h.split("</h1>")[0]:
                    subs.append((2, h.split("<h1>")[1].split("</h1>")[0], j))
                if kit.PAGES[j]["mod"] in ("Field Manual",):
                    break
                j += 1
            entries.extend(s for s in subs if kit.PAGES[s[2]]["mod"] == kit.PAGES[idx]["mod"])
    # field manual heading
    fm = next(i for i, p in enumerate(kit.PAGES) if p["mod"] == "Field Manual")
    ak = next(i for i, e in enumerate(entries) if e[1] == "Answer key")
    entries.insert(ak, (1, "Field Manual: cheat sheets &amp; glossary", fm))
    rows = toc_html(entries)
    groups = []
    for e, row in zip(entries, rows):
        if e[0] == 1 or not groups:
            groups.append([e[1], ""])
        groups[-1][1] += row
    half = next(i for i, g in enumerate(groups) if g[0].startswith("Module 7"))
    block = lambda gs: '<div class="toc">' + "".join(f'<div class="grp">{g[1]}</div>' for g in gs) + "</div>"
    pages = {"__TOC1__": kit.head("Inside this edition", "Contents") + block(groups[:half]),
             "__TOC2__": kit.head("Inside this edition", "Contents, continued") + block(groups[half:])}
    out = []
    for n, pg in enumerate(kit.PAGES, 1):
        html = pages.get(pg["html"], pg["html"])
        cls = "page " + ("dark" if pg["kind"] == "dark" else "light") + ("" if pg["chrome"] else " cv")
        chrome = ""
        if pg["chrome"]:
            chrome = (f'<div class="head"><span><b>{kit.BOOK}</b></span><span>{pg["mod"] or "SK Holdings"}</span></div>'
                      f'<div class="foot"><span>SK Holdings · Premium Edition</span><span class="pn">{n}</span></div>')
        body_style = "" if pg["chrome"] or n == 1 else ""
        out.append(f'<section class="{cls}" id="p{n}">{watermark(n, pg)}{chrome}<div class="body"{body_style}>{html}</div></section>')
    DARK_LINK = '<link rel="stylesheet" href="theme-dark.css">' if THEME == "dark" else ""
    doc = ('<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Advanced Crypto Trading · Premium Edition</title>'
           f'<link rel="stylesheet" href="theme.css">{DARK_LINK}<style>{EXTRA_CSS}</style></head><body>{coins.DEFS}{"".join(out)}</body></html>')
    (HERE / BOOK_HTML).write_text(doc, encoding="utf-8")
    return entries


FIT_JS = """() => [...document.querySelectorAll('.page')].map((pg, i) => {
  const b = pg.querySelector('.body'); const br = b.getBoundingClientRect(); let max = 0;
  b.querySelectorAll('*').forEach(e => { if (e.closest('svg') && e.tagName !== 'svg') return;
    if (e.classList.contains('motif') || e.closest('.cover') || e.closest('.hero') || e.classList.contains('quote')) return;
    const r = e.getBoundingClientRect(); if (r.height) max = Math.max(max, r.bottom - br.top); });
  let wide = 0; b.querySelectorAll('table,.flow,.eq,.stats').forEach(e => { if (e.scrollWidth > b.clientWidth + 2) wide++; });
  return {n: i + 1, fill: Math.round(max / br.height * 100), wide, title: (b.querySelector('h1')||{}).innerText || ''};
})"""


def main():
    OUT.mkdir(exist_ok=True)
    assemble()
    entries = render_html()
    with sync_playwright() as pw:
        br = pw.chromium.launch(channel="msedge")
        pg = br.new_page(viewport={"width": 900, "height": 1200})
        pg.goto((HERE / BOOK_HTML).as_uri(), wait_until="networkidle")
        pg.evaluate("async () => { await document.fonts.ready }")
        fit = pg.evaluate(FIT_JS)
        broken = pg.evaluate("() => [...document.images].filter(i => !i.naturalWidth).map(i => i.src)")
        pg.pdf(path=str(PDF), width="210mm", height="297mm", print_background=True, prefer_css_page_size=True)
        br.close()
    print("html pages:", len(fit), "| broken images:", broken)
    over = [f for f in fit if f["fill"] > 100 or f["wide"]]
    low = [f for f in fit if f["fill"] < 72]
    print("OVERFLOW:", json.dumps(over, ensure_ascii=False))
    print("UNDERFILLED:", [(f["n"], f["fill"], f["title"][:30]) for f in low])

    doc = pymupdf.open(PDF)
    print("pdf pages:", len(doc))
    toc, last = [], 0
    for level, title, idx in entries:
        lv = 1 if level == 1 else min(2, last + 1) if last else 1
        toc.append([lv, title.replace("&amp;", "&"), idx + 1])
        last = lv
    doc.set_toc(toc)
    doc.set_metadata({"title": "Advanced Crypto Trading: Premium Edition", "author": "SK Holdings",
                      "subject": "Crypto trading education", "keywords": "bitcoin, crypto, technical analysis, risk management",
                      "creator": "SK Holdings", "producer": "SK Holdings"})
    tmp = PDF.with_suffix(".tmp.pdf")
    doc.save(tmp, garbage=4, deflate=True)
    doc.close()
    tmp.replace(PDF)
    print("saved", PDF.name, round(PDF.stat().st_size / 1e6, 2), "MB")


if __name__ == "__main__":
    main()
