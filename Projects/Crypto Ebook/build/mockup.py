"""Product mockup image for the sales page: the real cover and real inside pages."""
import base64
import pathlib

import pymupdf
from playwright.sync_api import sync_playwright

import os, sys
os.environ["SKTHEME"] = "dark"
sys.dont_write_bytecode = True
import coins

HERE = pathlib.Path(__file__).parent
PDF = HERE.parent / "deliverables" / "SK-Advanced-Crypto-Trading-Premium-Edition.pdf"
KIT = HERE.parent / "seller-kit"


def png(doc, n, dpi=110):
    return "data:image/png;base64," + base64.b64encode(doc[n - 1].get_pixmap(dpi=dpi).tobytes("png")).decode()


def main():
    d = pymupdf.open(PDF)
    cover, pages = png(d, 1, 150), [png(d, n) for n in (81, 92, 50)]
    html = f"""<!doctype html><meta charset=utf-8><style>
@font-face{{font-family:Gloock;src:url(fonts/Gloock-Regular.ttf)}}@font-face{{font-family:ISans;src:url(fonts/InstrumentSans-Bold.ttf)}}
*{{margin:0;padding:0;box-sizing:border-box}}body{{width:1600px;height:1000px;overflow:hidden;position:relative;font-family:ISans;
background:radial-gradient(60% 70% at 34% 45%,#4A3804 0%,#171204 40%,#07090C 75%)}}
.p{{position:absolute;width:330px;box-shadow:0 30px 70px rgba(0,0,0,.65);border:1px solid #5A470A;border-radius:4px}}
.book{{position:absolute;left:170px;top:120px;width:520px;transform:perspective(1800px) rotateY(19deg);transform-style:preserve-3d}}
.book img{{display:block;width:520px;border-radius:3px 10px 10px 3px;box-shadow:-26px 18px 0 -2px #2A2106,-44px 46px 90px rgba(0,0,0,.75)}}
.book:after{{content:"";position:absolute;left:0;top:0;bottom:0;width:22px;background:linear-gradient(90deg,rgba(255,235,160,.5),rgba(0,0,0,.35),transparent)}}
h1{{position:absolute;right:70px;top:62px;font-family:Gloock;font-weight:400;font-size:46px;color:#fff;text-align:right;line-height:1.15}}
h1 span{{color:#F0B90B}}.t{{position:absolute;right:50px;bottom:54px;display:flex;gap:9px}}
.t b{{border:1px solid #8A6A0A;color:#FCD535;border-radius:40px;padding:11px 15px;font-size:15px;background:#12100A}}
.c{{position:absolute}}</style>{coins.DEFS}
<img class=p src="{pages[2]}" style="left:760px;top:290px;transform:rotate(-7deg)">
<img class=p src="{pages[1]}" style="left:975px;top:262px">
<img class=p src="{pages[0]}" style="left:1190px;top:300px;transform:rotate(7deg)">
<div class=book><img src="{cover}"></div>
<h1>The complete<br><span>market-cycle playbook</span></h1>
<div class=t><b>107-page ebook</b><b>Print edition</b><b>Excel toolkit</b><b>Offline app</b><b>Field manual</b><b>Indicator</b></div>
{coins.medallion("BTC", "c", "left:620px;top:760px;width:170px")}{coins.medallion("ETH", "c", "left:60px;top:810px;width:105px")}
{coins.medallion("BNB", "c", "left:700px;top:70px;width:88px")}"""
    tmp = HERE / "mockup.html"
    tmp.write_text(html, encoding="utf-8")
    KIT.mkdir(exist_ok=True)
    with sync_playwright() as pw:
        br = pw.chromium.launch(channel="msedge")
        pg = br.new_page(viewport={"width": 1600, "height": 1000})
        pg.goto(tmp.as_uri(), wait_until="networkidle")
        pg.evaluate("async () => { await document.fonts.ready }")
        pg.screenshot(path=str(KIT / "SK-Product-Mockup.png"))
        br.close()
    d[0].get_pixmap(dpi=190).save(KIT / "SK-Cover.png")
    tmp.unlink()
    print("mockup saved")


if __name__ == "__main__":
    main()
