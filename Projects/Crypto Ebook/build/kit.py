"""Page framework and HTML components."""
import random
from charts import candles, synth, svg, R, L, T, P, UP, DOWN, GOLD_L
from coins import medallion

OPENER_COINS = {3: "BTC", 9: "BTC", 21: "ETH", 31: "BNB", 44: "SOL", 57: "BTC", 68: "ETH", 82: "BNB", 96: "LTC", 107: "SOL", 119: "DOGE", 133: "BTC"}

PAGES = []      # dicts: html, mod, anchor, kind
TOC = []        # (level, title, page_index)
ANSWERS = []    # (module title, [answers])
QA = []         # (module title, [(question, answer)])
BOOK = "Advanced Crypto Trading"
CUR = [""]     # running header for pages that do not name one


def page(html, mod="", toc=None, kind="light", level=2, chrome=True, cls=""):
    PAGES.append(dict(html=html, mod=mod or CUR[0], kind=kind, chrome=chrome, cls=cls))
    if toc:
        TOC.append((level, toc, len(PAGES) - 1))


def head(kicker, title):
    return f'<div class="kicker">{kicker}</div><h1>{title}</h1>'


def lead(t):
    return f'<p class="lead">{t}</p>'


def p(*ts):
    return "".join(f"<p>{t}</p>" for t in ts)


def h2(t):
    return f"<h2>{t}</h2>"


def h3(t):
    return f"<h3>{t}</h3>"


def ul(*items):
    return '<ul class="b">' + "".join(f"<li>{i}</li>" for i in items) + "</ul>"


def co(kind, title, *body):
    inner = "".join(b if b.lstrip().startswith("<") else f"<p>{b}</p>" for b in body)
    return f'<div class="co {kind}"><div class="t">{title}</div>{inner}</div>'


def rule(t, *b):
    return co("", t, *b)


def pro(t, *b):
    return co("pro", "Pro upgrade · " + t, *b)


def warn(t, *b):
    return co("warn", "Risk warning · " + t, *b)


def ok(t, *b):
    return co("ok", t, *b)


def dark(t, *b):
    return co("dark", t, *b)


def fig(chart, cap="", width=None):
    st = f' style="max-width:{width};margin-left:auto;margin-right:auto"' if width else ""
    c = f'<div class="cap">{cap}</div>' if cap else ""
    return f'<div class="fig"{st}>{chart}{c}</div>'


def shot(key, cap, width=None):
    st = f' style="width:{width};margin-left:auto;margin-right:auto"' if width else ""
    return (f'<div class="shot"{st}><img src="assets/shots/{key}.jpg" alt="">'
            f'<div class="cap"><i>Research desk</i><span>{cap}</span></div></div>')


def g2(*items):
    return '<div class="g2">' + "".join(f"<div>{i}</div>" for i in items) + "</div>"


def table(headers, rows, mono=(), cls="", widths=None):
    th = "".join(f'<th class="{"m" if i in mono else ""}"{" style=width:" + widths[i] if widths and widths[i] else ""}>{h}</th>'
                 for i, h in enumerate(headers))
    tr = "".join("<tr>" + "".join(f'<td class="{"m" if i in mono else ""}">{c}</td>' for i, c in enumerate(r)) + "</tr>" for r in rows)
    return f'<table class="{cls}"><thead><tr>{th}</tr></thead><tbody>{tr}</tbody></table>'


def stats(*items):
    return '<div class="stats">' + "".join(f'<div class="stat"><div class="v">{v}</div><div class="l">{l}</div></div>' for v, l in items) + "</div>"


def steps(*items):
    return '<div class="steps">' + "".join(f'<div class="step"><div><b>{a}</b><span>{b}</span></div></div>' for a, b in items) + "</div>"


def flow(*items):
    out = []
    for k, (a, b) in enumerate(items):
        if k:
            out.append("<i>&#8250;</i>")
        out.append(f"<div>{a}<small>{b}</small></div>")
    return '<div class="flow">' + "".join(out) + "</div>"


def notes(label="My notes"):
    return f'<div class="notes"><span>{label}</span></div>'


def tall(html, label="My notes"):
    return f'<div class="tall">{html}{notes(label)}</div>'


def checklist(*items):
    return '<ul class="check">' + "".join(f"<li>{i}</li>" for i in items) + "</ul>"


def eq(main, sub=""):
    return f'<div class="eq">{main}' + (f"<small>{sub}</small>" if sub else "") + "</div>"


def motif(seed, bull=True):
    way = [(0, 20), (8, 34), (13, 27), (22, 52), (28, 42), (39, 78)] if bull else [(0, 78), (8, 62), (13, 71), (22, 44), (28, 55), (39, 22)]
    d = synth(way, 2.4, seed)
    s = []
    for i, (o, h, l, c, v) in enumerate(d):
        x = 8 + i * 9.6
        col = UP if c >= o else DOWN
        Y = lambda q: 230 - q * 2.4
        s.append(L(x, Y(h), x, Y(l), col, 1))
        s.append(R(x - 3, Y(max(o, c)), 6, max(abs(Y(o) - Y(c)), 1.5), col, rx=1))
    return f'<svg class="motif" viewBox="0 0 390 240" opacity=".55">{"".join(s)}</svg>'


def opener(num, kicker, title, tagline, learn, quote, mod, toc, seed, bull=True):
    rows = "".join(f"<div><span>{i + 1:02d}</span>{x}</div>" for i, x in enumerate(learn))
    coin = OPENER_COINS.get(seed, "BTC")
    art = ('<div class="hero">' + medallion(coin, "c1") + medallion("ETH" if coin != "ETH" else "BTC", "c2") + "</div>")
    html = (f'<div class="opener">{art}{motif(seed, bull)}<div class="num">{num}</div><div class="kicker">{kicker}</div>'
            f'<h1>{title}</h1><p class="lead">{tagline}</p><div class="learn">{rows}</div><div class="quote">{quote}</div></div>')
    CUR[0] = mod
    page(html, mod, toc=toc, kind="dark", level=1)


def quiz_page(mod, title, checks, qa, extra=""):
    qs = "".join(f"<li>{q}<u></u></li>" for q, _ in qa)
    ANSWERS.append((title, [a for _, a in qa]))
    QA.append((title, qa))
    html = (head("Lock it in", f"{title}: checkpoint") +
            h2("Before you move on, tick every line") + checklist(*checks) +
            h2("Self-test") + f'<ol class="quiz">{qs}</ol>' + extra)
    page(tall(html), mod)
