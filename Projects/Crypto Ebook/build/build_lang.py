"""Build a translated edition of the book.

Usage (from build/):  python build_lang.py ja            Premium (dark) edition in Japanese
                      python build_lang.py ja --light    Print edition
                      python build_lang.py all [--light] every language in LANGS
                      python build_lang.py export        write i18n/source.txt (strings to translate)

Translations live in i18n/<code>/*.txt (parts), one line per string: "<id>\t<translated html>", where <id> is the
line number of the English string in i18n/source.txt. HTML tags inside a string must be kept.
The English book is rendered first, then every text unit is swapped in the browser (see i18n_units.js),
fonts and direction are set for the language, crowded pages are scaled down to fit, and the PDF is printed.
"""
import json
import pathlib
import re
import sys

import build  # sets THEME from --light and assembles the English book
import pymupdf
from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).parent
I18N = HERE / "i18n"
JS = (HERE / "i18n_units.js").read_text(encoding="utf-8")
OUTDIR = HERE.parent / "deliverables" / "translations"

# code: (English name, native name, heading font, body font, unicode range or None = whole font, rtl)
CJK = "U+2E80-2FFF, U+3000-30FF, U+3100-31FF, U+3400-4DBF, U+4E00-9FFF, U+AC00-D7AF, U+1100-11FF, U+3130-318F, U+F900-FAFF, U+FE30-FE4F, U+FF00-FFEF"
LANGS = {
    "ar": ("Arabic", "العربية", "Segoe UI Bold", "Segoe UI", "U+0600-06FF, U+0750-077F, U+08A0-08FF, U+FB50-FDFF, U+FE70-FEFF", True),
    "ja": ("Japanese", "日本語", "Yu Gothic Bold", "Yu Gothic Medium", CJK, False),
    "id": ("Indonesian", "Bahasa Indonesia", None, None, None, False),
    "ru": ("Russian", "Русский", "Cambria Bold", "Segoe UI", "ALL", False),
    "zh": ("Chinese (Simplified)", "简体中文", "Microsoft YaHei Bold", "Microsoft YaHei", CJK, False),
    "ko": ("Korean", "한국어", "Malgun Gothic Bold", "Malgun Gothic", CJK, False),
    "fil": ("Filipino", "Filipino", None, None, None, False),
    "vi": ("Vietnamese", "Tiếng Việt", "Cambria Bold", "Segoe UI", "ALL", False),
}


def font_css(code):
    _, _, head, body, rng, rtl = LANGS[code]
    css = ""
    if head:
        r = "" if rng == "ALL" else f";unicode-range:{rng}"
        faces = [("Gloock", head, 400, "normal"), ("Serif", head, 400, "normal"), ("Serif", head, 400, "italic"),
                 ("ISans", body, 400, "normal"), ("ISans", body, 400, "italic"),
                 ("ISans", head if rng != "ALL" else "Segoe UI Bold", 700, "normal"),
                 ("ISans", head if rng != "ALL" else "Segoe UI Bold", 700, "italic")]
        css += "".join(f'@font-face{{font-family:{f};src:local("{s}");font-weight:{w};font-style:{st}{r}}}' for f, s, w, st in faces)
    if rng and rng != "ALL" or code == "ar":
        # scripts without italics or wide letter-spacing
        css += ".cv-title h1 em,em{font-style:normal}.kicker,.cv-k,.cv-top,.head,.foot{letter-spacing:.04em}"
        css += ".cv-title h1{font-size:44pt;line-height:1.15}.cv-title h1 em{font-size:58pt;line-height:1.15}"
    if code in ("ru", "vi"):
        css += ".cv-title h1{font-size:44pt}.cv-title h1 em{font-size:64pt}"
    if rtl:
        css += """
        svg{direction:ltr}
        .co{border-left-width:.35mm;border-right:1.4mm solid var(--goldL)}
        .co.pro{border-right-color:var(--blue)}.co.warn{border-right-color:var(--down)}.co.ok{border-right-color:var(--up)}
        .opener .hero{right:auto;left:0}
        .opener .motif{right:auto;left:0}
        .cv-title h1,.cv-sub,.cv-k{text-align:right}
        ul.b li{padding-left:0;padding-right:5.5mm}
        ul.b li:before{left:auto;right:.6mm}
        th,td{text-align:right}
        """
    return css


FIT_SHRINK = """() => {
  const fill = b => { const br = b.getBoundingClientRect(); let max = 0;
    b.querySelectorAll('*').forEach(e => { if (e.closest('svg') && e.tagName !== 'svg') return;
      if (e.classList.contains('motif') || e.closest('.cover') || e.closest('.hero') || e.classList.contains('quote')) return;
      const r = e.getBoundingClientRect(); if (r.height) max = Math.max(max, r.bottom - br.top); });
    return max / br.height; };
  const out = [];
  document.querySelectorAll('.page').forEach((pg, i) => {
    const b = pg.querySelector('.body'); if (pg.querySelector('.cover')) return;
    let z = 1;
    while ((fill(b) > 1 || [...b.querySelectorAll('table,.flow,.eq,.stats')].some(e => e.scrollWidth > b.clientWidth + 2)) && z > 0.8) {
      z = +(z - 0.02).toFixed(2); [...b.children].forEach(c => c.style.zoom = z);
    }
    if (z < 1) out.push([i + 1, z]);
  });
  return out;
}"""


def load(code):
    src = (I18N / "source.txt").read_text(encoding="utf-8").splitlines()
    tr = {}
    lines = []
    for f in sorted((I18N / code).glob("*.txt")):
        lines += f.read_text(encoding="utf-8").splitlines()
    for line in lines:
        if not line.strip() or "\t" not in line:
            continue
        i, t = line.split("\t", 1)
        tr[src[int(i) - 1].split("\t", 1)[1]] = t.strip()
    return src, tr


def norm(s):
    return re.sub(r"\s+", " ", s).strip()


def export():
    build.assemble()
    build.render_html()
    with sync_playwright() as pw:
        br = pw.chromium.launch(channel="msedge")
        pg = br.new_page()
        pg.goto((HERE / build.BOOK_HTML).as_uri())
        units = pg.evaluate(JS, {"mode": "collect", "tr": {}})
        br.close()
    I18N.mkdir(exist_ok=True)
    (I18N / "source.txt").write_text("".join(f"{i}\t{u}\n" for i, u in enumerate(units, 1)), encoding="utf-8")
    print(len(units), "strings written to i18n/source.txt")


def make(code, entries, page):
    name, native, *_ , rtl = LANGS[code]
    src, tr = load(code)
    theme = build.THEME
    page.goto((HERE / build.BOOK_HTML).as_uri(), wait_until="networkidle")
    css = font_css(code)
    if css:
        page.add_style_tag(content=css)
    page.evaluate("([l, rtl]) => { document.documentElement.lang = l; if (rtl) document.documentElement.dir = 'rtl'; }", [code, rtl])
    missing = page.evaluate(JS, {"mode": "apply", "tr": tr})
    page.evaluate("async () => { await document.fonts.ready }")
    shrunk = page.evaluate(FIT_SHRINK)
    fit = page.evaluate(build.FIT_JS)
    over = [f for f in fit if f["fill"] > 100 or f["wide"]]
    edition = "Premium-Edition" if theme == "dark" else "Print-Edition"
    out = OUTDIR / f"SK-Advanced-Crypto-Trading-{edition}-{code.upper()}.pdf"
    OUTDIR.mkdir(parents=True, exist_ok=True)
    page.pdf(path=str(out), width="210mm", height="297mm", print_background=True, prefer_css_page_size=True)
    doc = pymupdf.open(out)
    toc, last = [], 0
    for level, title, idx in entries:
        lv = 1 if level == 1 else min(2, last + 1) if last else 1
        t = tr.get(norm(title), title)
        toc.append([lv, re.sub(r"<[^>]+>", "", t).replace("&amp;", "&"), idx + 1])
        last = lv
    doc.set_toc(toc)
    title = tr.get("Advanced Crypto Trading: Premium Edition", "Advanced Crypto Trading: Premium Edition")
    doc.set_metadata({"title": title, "author": "SK Holdings", "subject": f"Crypto trading education ({name})",
                      "creator": "SK Holdings", "producer": "SK Holdings"})
    tmp = out.with_suffix(".tmp.pdf")
    doc.save(tmp, garbage=4, deflate=True)
    doc.close()
    tmp.replace(out)
    print(f"{code}: {out.name} {round(out.stat().st_size / 1e6, 1)} MB | untranslated {len(missing)} | scaled {len(shrunk)} pages "
          f"(min {min([z for _, z in shrunk], default=1)}) | OVERFLOW {[(f['n'], f['fill']) for f in over]}")
    if missing:
        (I18N / f"{code}.missing.txt").write_text("\n".join(sorted(set(missing))), encoding="utf-8")


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if args == ["export"]:
        return export()
    codes = list(LANGS) if args == ["all"] else args
    build.assemble()
    entries = build.render_html()
    with sync_playwright() as pw:
        br = pw.chromium.launch(channel="msedge")
        page = br.new_page(viewport={"width": 900, "height": 1200})
        for code in codes:
            make(code, entries, page)
        br.close()


if __name__ == "__main__":
    main()
