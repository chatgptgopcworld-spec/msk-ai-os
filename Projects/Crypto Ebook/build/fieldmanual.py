"""Printable Field Manual: the working pages of the light print edition, with its own cover."""
import pathlib

import pymupdf
from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).parent
OUT = HERE.parent / "deliverables"
SRC = OUT / "SK-Advanced-Crypto-Trading-Print-Edition.pdf"
DEST = OUT / "SK-Field-Manual-Printable.pdf"

# headings of the pages to keep, in print order
WANT = ["Six patterns at a glance", "Indicator rules on one page", "The pre-trade checklist", "The 100-point SK signal scorecard",
        "Write it before you trade it", "The formula that saves accounts", "Leverage: the distance to zero",
        "Daily, weekly, monthly", "Your 30-day mastery plan", "The page you will be glad you kept"]

COVER = """<!doctype html><meta charset=utf-8><style>
@font-face{font-family:Gloock;src:url(fonts/Gloock-Regular.ttf)}@font-face{font-family:ISans;src:url(fonts/InstrumentSans-Regular.ttf)}
@page{size:210mm 297mm;margin:0}*{margin:0;padding:0;box-sizing:border-box}
body{width:210mm;height:297mm;font-family:ISans;color:#131826;-webkit-print-color-adjust:exact;print-color-adjust:exact;padding:24mm 18mm;position:relative}
.f{position:absolute;inset:8mm;border:.5mm solid #A77B18}
.k{font-size:9pt;letter-spacing:.3em;color:#8F6A12;font-weight:700}h1{font-family:Gloock;font-weight:400;font-size:44pt;line-height:1.05;margin:60mm 0 6mm}
p{font-size:12pt;color:#3A4154;max-width:140mm;line-height:1.6}ol{margin:14mm 0 0 6mm;font-size:11pt;line-height:2}
.d{position:absolute;left:18mm;right:18mm;bottom:20mm;font-size:8.5pt;color:#6A7080;border-top:.3mm solid #E6DFCD;padding-top:4mm}</style>
<div class=f></div><div class=k>SK HOLDINGS · ADVANCED CRYPTO TRADING</div><h1>The Field<br>Manual</h1>
<p>Print these pages and keep them beside your screen. Page numbers match the main edition.</p><ol>%s</ol>
<div class=d>Education only, not financial advice. Crypto trading carries a high risk of loss.</div>"""


def main():
    cover_html = HERE / "fm-cover.html"
    cover_html.write_text(COVER % "".join(f"<li>{t}</li>" for t in WANT), encoding="utf-8")
    cover_pdf = HERE / "fm-cover.pdf"
    with sync_playwright() as pw:
        br = pw.chromium.launch(channel="msedge")
        pg = br.new_page()
        pg.goto(cover_html.as_uri(), wait_until="networkidle")
        pg.evaluate("async () => { await document.fonts.ready }")
        pg.pdf(path=str(cover_pdf), width="210mm", height="297mm", print_background=True, prefer_css_page_size=True)
        br.close()
    src = pymupdf.open(SRC)
    norm = lambda s: " ".join(s.split()).lower()
    picks = []
    for title in WANT:
        hits = [i for i in range(6, len(src)) if norm(title) in norm(src[i].get_text())]
        if not hits:
            raise SystemExit(f"page not found: {title}")
        picks.append(hits[-1] if title != "Leverage: the distance to zero" else hits[0])
    out = pymupdf.open()
    out.insert_pdf(pymupdf.open(cover_pdf), from_page=0, to_page=0)
    for i in picks:
        out.insert_pdf(src, from_page=i, to_page=i, links=False)
    out.set_toc([[1, t, n + 2] for n, t in enumerate(WANT)])
    out.set_metadata({"title": "SK Field Manual (printable)", "author": "SK Holdings"})
    out.save(DEST, garbage=4, deflate=True)
    print("saved", DEST.name, len(out), "pages; picked", [p + 1 for p in picks])
    cover_html.unlink()
    cover_pdf.unlink()


if __name__ == "__main__":
    main()
