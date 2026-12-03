"""Vector chart library for the ebook. Every chart returns inline SVG.

Candle charts use synthetic, seeded data that follows hand-set waypoints, so they are
teaching illustrations (never presented as real market history). Indicators (RSI,
Bollinger, SMA, EMA) are computed from that synthetic data with the standard formulas.
"""
import math
import os
import random

DARK = os.environ.get("SKTHEME", "dark") == "dark"
if DARK:    # black and gold crypto edition
    INK, MUTED, GRID, PAPER, PANEL, AXIS = "#EAECEF", "#848E9C", "#222831", "#12161C", "#181D25", "#3C4451"
    GOLD, GOLD_L, UP, DOWN, BLUE, VIOLET = "#F0B90B", "#FCD535", "#0ECB81", "#F6465D", "#5B9DFF", "#B08CFF"
    NEUTRAL, DIMGOLD, DIMRED, ONPILL, UP_MID, WARM = "#4A5260", "#7A6320", "#8F3643", "#0B0E11", "#0A8F5D", "#F08A4B"
    BANDFILL = "rgba(91,157,255,0.10)"
else:       # light print edition
    INK, MUTED, GRID, PAPER, PANEL, AXIS = "#131826", "#6A7080", "#EAE4D6", "#FFFFFF", "#FAF8F2", "#BDB5A0"
    GOLD, GOLD_L, UP, DOWN, BLUE, VIOLET = "#A77B18", "#D9B45A", "#0E8F6E", "#C2413A", "#2457C5", "#6C4AB6"
    NEUTRAL, DIMGOLD, DIMRED, ONPILL, UP_MID, WARM = "#C9C3B2", "#E4D3A3", "#D98C86", "#FFFFFF", "#5FB39B", "#E08A5B"
    BANDFILL = "rgba(36,87,197,0.07)"
RING = PAPER
SEG = ("#3987E5", "#199E70", "#C98500") if DARK else (BLUE, UP, "#B8902F")


def esc(s):
    return str(s).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def T(x, y, s, size=11, fill=INK, anchor="start", weight=400, mono=False, ls=0, halo=False):
    fam = "JBM" if mono else "ISans"
    h = f' stroke="{PAPER}" stroke-width="3.5" paint-order="stroke" stroke-linejoin="round"' if halo else ""
    return (f'<text x="{x:.1f}" y="{y:.1f}" font-family="{fam}" font-size="{size}" fill="{fill}" '
            f'text-anchor="{anchor}" font-weight="{weight}" letter-spacing="{ls}"{h}>{esc(s)}</text>')


def L(x1, y1, x2, y2, c=GRID, w=1, dash=None, cap="butt"):
    d = f' stroke-dasharray="{dash}"' if dash else ""
    return f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{c}" stroke-width="{w}" stroke-linecap="{cap}"{d}/>'


def R(x, y, w, h, fill, rx=0, op=1, stroke=None, sw=1):
    s = f' stroke="{stroke}" stroke-width="{sw}"' if stroke else ""
    return f'<rect x="{x:.1f}" y="{y:.1f}" width="{max(w,0):.1f}" height="{max(h,0):.1f}" rx="{rx}" fill="{fill}" fill-opacity="{op}"{s}/>'


def C(x, y, r, fill="none", stroke=None, sw=1.5, op=1):
    s = f' stroke="{stroke}" stroke-width="{sw}"' if stroke else ""
    return f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="{fill}" fill-opacity="{op}"{s}/>'


def P(pts, c=INK, w=2, fill="none", dash=None, op=1):
    d = "M" + " L".join(f"{x:.1f},{y:.1f}" for x, y in pts)
    ds = f' stroke-dasharray="{dash}"' if dash else ""
    return f'<path d="{d}" stroke="{c}" stroke-width="{w}" fill="{fill}" stroke-linejoin="round" stroke-linecap="round" stroke-opacity="{op}"{ds}/>'


def smooth(pts, c=INK, w=2, dash=None, fill="none"):
    d = f"M{pts[0][0]:.1f},{pts[0][1]:.1f}"
    for i in range(len(pts) - 1):
        p0 = pts[max(i - 1, 0)]
        p1, p2 = pts[i], pts[i + 1]
        p3 = pts[min(i + 2, len(pts) - 1)]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += f" C{c1[0]:.1f},{c1[1]:.1f} {c2[0]:.1f},{c2[1]:.1f} {p2[0]:.1f},{p2[1]:.1f}"
    ds = f' stroke-dasharray="{dash}"' if dash else ""
    return f'<path d="{d}" stroke="{c}" stroke-width="{w}" fill="{fill}" stroke-linecap="round"{ds}/>'


def arrow(x1, y1, x2, y2, c=INK, w=1.8):
    a = math.atan2(y2 - y1, x2 - x1)
    h = 8
    p1 = (x2 - h * math.cos(a - 0.45), y2 - h * math.sin(a - 0.45))
    p2 = (x2 - h * math.cos(a + 0.45), y2 - h * math.sin(a + 0.45))
    return L(x1, y1, x2, y2, c, w, cap="round") + f'<path d="M{x2:.1f},{y2:.1f} L{p1[0]:.1f},{p1[1]:.1f} L{p2[0]:.1f},{p2[1]:.1f} Z" fill="{c}"/>'


def pill(x, y, s, color, anchor="middle", size=10.5):
    w = len(s) * size * 0.60 + 14
    x0 = x - w / 2 if anchor == "middle" else (x - w if anchor == "end" else x)
    return R(x0, y - size - 3, w, size + 10, color, rx=(size + 10) / 2) + T(x0 + w / 2, y + 1, s, size, ONPILL, "middle", 700)


def svg(w, h, body):
    return f'<svg class="chart" viewBox="0 0 {w} {h}" xmlns="http://www.w3.org/2000/svg">{body}</svg>'


# ---------------------------------------------------------------- data
def synth(way, noise=1.0, seed=1, wick=1.0, vol=None):
    rnd = random.Random(seed)
    closes = []
    for (i0, p0), (i1, p1) in zip(way, way[1:]):
        for i in range(i0, i1):
            t = (i - i0) / (i1 - i0)
            closes.append(p0 + (p1 - p0) * t + rnd.gauss(0, noise))
    closes.append(way[-1][1])
    # pin the waypoints so patterns stay readable
    for i, p in way:
        closes[i] = p + rnd.gauss(0, noise * 0.15)
    out = []
    prev = closes[0] - rnd.gauss(0, noise)
    for i, c in enumerate(closes):
        o = prev
        hi = max(o, c) + abs(rnd.gauss(0, noise * 0.8 * wick))
        lo = min(o, c) - abs(rnd.gauss(0, noise * 0.8 * wick))
        v = 20 + abs(c - o) * 14 / max(noise, 0.01) + rnd.random() * 14
        if vol and i in vol:
            v = vol[i]
        out.append([o, hi, lo, c, v])
        prev = c
    return out


def sma(v, n):
    return [sum(v[max(0, i - n + 1):i + 1]) / (i - max(0, i - n + 1) + 1) for i in range(len(v))]


def ema(v, n):
    k = 2 / (n + 1)
    out = [v[0]]
    for x in v[1:]:
        out.append(x * k + out[-1] * (1 - k))
    return out


def rsi(c, n=14):
    out = [50.0] * len(c)
    g = l = 0.0
    for i in range(1, len(c)):
        d = c[i] - c[i - 1]
        up, dn = max(d, 0), max(-d, 0)
        if i <= n:
            g += up / n
            l += dn / n
        else:
            g = (g * (n - 1) + up) / n
            l = (l * (n - 1) + dn) / n
        if i >= n:
            out[i] = 100.0 if l == 0 else 100 - 100 / (1 + g / l)
    return out


def from_rsi(segments, start=100.0, seed=1, jitter=3.0, warm=18, n=14):
    """Candles whose Wilder RSI follows the segment targets exactly at each segment end.

    segments: list of (bars, target_rsi). Returns (candles incl. warm-up, [end index of each
    segment, counted after the warm-up]). rsi() on the closes reproduces the targets.
    """
    rnd = random.Random(seed)
    closes = [start]
    for i in range(1, warm):
        closes.append(closes[-1] + (0.75 if i % 2 else -0.72) + rnd.uniform(-.12, .12))
    g = l = 0.0
    for i in range(1, warm):
        d = closes[i] - closes[i - 1]
        up, dn = max(d, 0), max(-d, 0)
        if i <= n:
            g += up / n
            l += dn / n
        else:
            g = (g * (n - 1) + up) / n
            l = (l * (n - 1) + dn) / n
    ends, cur = [], 100 * g / (g + l)
    for bars, target in segments:
        first = cur
        for k in range(1, bars + 1):
            t = first + (target - first) * k / bars
            if k < bars:
                t += rnd.uniform(-jitter, jitter)
            t = min(max(t, 4), 96)
            g0, l0 = g * (n - 1) / n, l * (n - 1) / n
            up = n * (l0 * t / (100 - t)) - n * g0
            if up >= 0:
                d = up
                g, l = g0 + up / n, l0
            else:
                dn = n * (g0 * (100 - t) / t) - n * l0
                d = -max(dn, 0)
                g, l = g0, l0 + max(dn, 0) / n
            closes.append(closes[-1] + d)
            cur = 100 * g / (g + l)
        ends.append(len(closes) - warm - 1)
    out, prev = [], closes[0]
    for c in closes:
        o = prev
        body = abs(c - o)
        hi = max(o, c) + rnd.uniform(.08, .45) + body * .12
        lo = min(o, c) - rnd.uniform(.08, .45) - body * .12
        out.append([o, hi, lo, c, 20 + body * 9 + rnd.random() * 12])
        prev = c
    return out, ends


def boll(c, n=20, k=2):
    mid = sma(c, n)
    up, lo = [], []
    for i in range(len(c)):
        w = c[max(0, i - n + 1):i + 1]
        m = mid[i]
        sd = math.sqrt(sum((x - m) ** 2 for x in w) / len(w))
        up.append(m + k * sd)
        lo.append(m - k * sd)
    return mid, up, lo


# ---------------------------------------------------------------- candle chart
def candles(data, h=290, w=720, warm=0, levels=(), zones=(), lines=(), notes=(), marks=(),
            overlays=(), band=None, volume=False, rsi_panel=False, rsi_marks=(), ylim=None,
            tag="ILLUSTRATIVE", xbands=()):
    full = data
    data = data[warm:]
    n = len(data)
    pl, pr, pt = 12, 64, 26
    vh = 54 if volume else 0
    rh = 92 if rsi_panel else 0
    ph = h - pt - 12 - vh - rh
    lo = min(d[2] for d in data)
    hi = max(d[1] for d in data)
    if band:
        lo = min(lo, min(band[2][warm:]))
        hi = max(hi, max(band[1][warm:]))
    for z in zones:
        lo, hi = min(lo, z[0]), max(hi, z[1])
    for lv in levels:
        lo, hi = min(lo, lv[0]), max(hi, lv[0])
    if ylim:
        lo, hi = ylim
    pad = (hi - lo) * 0.09
    mid0 = (hi + lo) / 2
    low_mark = any(m[2] and m[1] <= mid0 for m in marks)
    high_mark = any(m[2] and m[1] > mid0 for m in marks)
    lo -= pad * (2.4 if low_mark else 1)
    hi += pad * (1.8 if high_mark else 1)
    step = (w - pl - pr) / n
    X = lambda i: pl + step * (i + 0.5)
    Y = lambda p: pt + (hi - p) / (hi - lo) * ph
    s = [R(0, 0, w, h, PAPER, rx=10)]
    for k in range(5):
        y = pt + ph * k / 4
        s.append(L(pl, y, w - pr, y))
        s.append(T(w - pr + 8, y + 3.5, f"{hi - (hi - lo) * k / 4:,.1f}", 9, MUTED, mono=True))
    for i0, i1, color, label in xbands:
        s.append(R(X(i0) - step / 2, pt, X(i1) - X(i0) + step, ph, color, op=0.07))
        s.append(T((X(i0) + X(i1)) / 2, pt + 13, label, 10, color, "middle", 700, ls=0.8))
    for z in zones:
        p0, p1, color, label = z
        s.append(R(pl, Y(p1), w - pl - pr, Y(p0) - Y(p1), color, op=0.13))
        if label:
            s.append(T(pl + 6, (Y(p0) + Y(p1)) / 2 + 3.5, label, 9.5, color, weight=700, ls=0.6, halo=True))
    if band:
        mid, up, dn = (b[warm:] for b in band)
        poly = [(X(i), Y(v)) for i, v in enumerate(up)] + [(X(i), Y(v)) for i, v in reversed(list(enumerate(dn)))]
        s.append(P(poly + [poly[0]], "none", 0, fill=BANDFILL))
        for ser, c, ds in ((up, BLUE, None), (dn, BLUE, None), (mid, GOLD, "4 3")):
            s.append(P([(X(i), Y(v)) for i, v in enumerate(ser)], c, 1.4, dash=ds))
    bw = max(step * 0.64, 1.2)
    for i, (o, h_, l_, c, v) in enumerate(data):
        col = UP if c >= o else DOWN
        s.append(L(X(i), Y(h_), X(i), Y(l_), col, 1))
        s.append(R(X(i) - bw / 2, Y(max(o, c)), bw, max(abs(Y(o) - Y(c)), 1), col, rx=0.6))
    for ser, color, width, _label in overlays:
        s.append(P([(X(i), Y(v)) for i, v in enumerate(ser[warm:])], color, width))
    for lv in levels:
        p, label, color, dash = lv
        s.append(L(pl, Y(p), w - pr, Y(p), color, 1.6, dash))
        if label:
            s.append(T(w - pr - 6, Y(p) - 5, label, 10, color, "end", 700, halo=True))
    for (a, b, color, dash) in lines:
        s.append(L(X(a[0]), Y(a[1]), X(b[0]), Y(b[1]), color, 2, dash, "round"))
    for (i, p, label, color) in marks:
        s.append(C(X(i), Y(p), 8, "none", color, 2))
        if label:
            below = p <= (lo + hi) / 2
            s.append(pill(min(max(X(i), 50), w - pr - 50), Y(p) + (28 if below else -17), label, color))
    for nt in notes:
        i, p, text, color = nt[:4]
        anchor = nt[4] if len(nt) > 4 else "middle"
        s.append(T(X(i), Y(p), text, 10.5, color, anchor, 700, halo=True))
    if overlays:
        x = pl + 4
        for ser, color, width, label in overlays:
            if label:
                s.append(R(x, 11, 14, 3, color, rx=1.5))
                s.append(T(x + 19, 16, label, 10, INK))
                x += 30 + len(label) * 5.8
    if tag:
        s.append(T(w - pr, 16, tag, 8.5, MUTED, "end", 700, ls=1.4))
    y0 = pt + ph
    if volume:
        mv = max(d[4] for d in data)
        s.append(T(pl + 4, y0 + 16, "VOLUME", 8.5, MUTED, weight=700, ls=1.2))
        for i, (o, h_, l_, c, v) in enumerate(data):
            bh = v / mv * (vh - 12)
            s.append(R(X(i) - bw / 2, y0 + vh - bh, bw, bh, UP if c >= o else DOWN, rx=0.6, op=0.65))
        y0 += vh
    if rsi_panel:
        rs = rsi([d[3] for d in full])[warm:]
        top, hh = y0 + 14, rh - 18
        RY = lambda v: top + (100 - v) / 100 * hh
        s.append(R(pl, RY(100), w - pl - pr, RY(70) - RY(100), DOWN, op=0.07))
        s.append(R(pl, RY(30), w - pl - pr, RY(0) - RY(30), UP, op=0.09))
        for v, c in ((70, DOWN), (30, UP)):
            s.append(L(pl, RY(v), w - pr, RY(v), c, 1, "5 4"))
            s.append(T(w - pr + 8, RY(v) + 3.5, str(v), 9, c, mono=True, weight=700))
        s.append(P([(X(i), RY(v)) for i, v in enumerate(rs)], VIOLET, 1.8))
        s.append(T(pl + 4, top - 3, "RSI (14)", 8.5, MUTED, weight=700, ls=1.2))
        for i, label, color in rsi_marks:
            s.append(C(X(i), RY(rs[i]), 5, color, RING, 2))
            s.append(T(X(i), RY(rs[i]) + (-9 if rs[i] > 50 else 16), label, 10, color, "middle", 700, halo=True))
    return svg(w, h, "".join(s))


# ---------------------------------------------------------------- bar charts
def hbars(rows, w=720, unit="", maxv=None, color=GOLD, row=40, label_w=150, fmt=None, note_color=MUTED):
    """rows: (label, value, display, sub, color?)"""
    maxv = maxv or max(r[1] for r in rows)
    h = len(rows) * row + 14
    s = [R(0, 0, w, h, PAPER, rx=10)]
    for k, r in enumerate(rows):
        label, v, disp, sub = r[:4]
        c = r[4] if len(r) > 4 else color
        y = 10 + k * row
        s.append(T(14, y + row / 2 - (4 if sub else -2), label, 12, INK, weight=700))
        if sub:
            s.append(T(14, y + row / 2 + 10, sub, 9.5, MUTED))
        bw = max((w - label_w - 110) * v / maxv, 3)
        bh = min(row - 16, 22)
        by = y + (row - bh) / 2 - 2
        s.append(f'<path d="M{label_w},{by} h{max(bw-4,0):.1f} q4,0 4,4 v{bh-8} q0,4 -4,4 h-{max(bw-4,0):.1f} z" fill="{c}"/>')
        s.append(T(label_w + bw + 10, by + bh / 2 + 4.5, disp, 12.5, INK, weight=700, mono=True))
    s.append(L(label_w, 6, label_w, h - 8, AXIS, 1))
    return svg(w, h, "".join(s))


def columns(rows, w=720, h=240, color=GOLD, title_y=""):
    """rows: (label, value, display, color?)"""
    s = [R(0, 0, w, h, PAPER, rx=10)]
    mv = max(r[1] for r in rows)
    n = len(rows)
    slot = (w - 40) / n
    base = h - 34
    for k, r in enumerate(rows):
        label, v, disp = r[:3]
        c = r[3] if len(r) > 3 else color
        x = 20 + slot * k + slot * 0.22
        bw = slot * 0.56
        bh = max((base - 40) * v / mv, 3)
        s.append(f'<path d="M{x},{base} v-{max(bh-4,0):.1f} q0,-4 4,-4 h{bw-8:.1f} q4,0 4,4 v{max(bh-4,0):.1f} z" fill="{c}"/>')
        s.append(T(x + bw / 2, base - bh - 8, disp, 12.5, INK, "middle", 700, True))
        s.append(T(x + bw / 2, base + 18, label, 11, INK, "middle"))
    s.append(L(16, base, w - 16, base, AXIS))
    if title_y:
        s.append(T(16, 20, title_y, 9, MUTED, weight=700, ls=1.2))
    return svg(w, h, "".join(s))


# ---------------------------------------------------------------- bespoke diagrams
def cycle_schematic(w=720, h=300):
    pts = [(0, 238), (50, 226), (105, 232), (160, 214), (215, 218), (262, 196), (320, 176), (375, 126),
           (425, 98), (462, 52), (488, 66), (520, 128), (556, 118), (592, 188), (640, 212), (680, 232), (700, 226)]
    s = [R(0, 0, w, h, PAPER, rx=10)]
    for x0, x1, c, name, sub in ((12, 232, BLUE, "ACCUMULATION", "sideways, before halving"),
                                (232, 484, UP, "BULL MARKET", "about 1 - 1.5 years"),
                                (484, 640, DOWN, "BEAR MARKET", "about 1 - 2 years"),
                                (640, 708, BLUE, "RESET", "")):
        s.append(R(x0, 14, x1 - x0, h - 48, c, op=0.07, rx=4))
        s.append(T((x0 + x1) / 2, 34, name, 10.5 if name != "RESET" else 9.5, c, "middle", 700, ls=1))
        if sub:
            s.append(T((x0 + x1) / 2, 49, sub, 9.5, MUTED, "middle"))
    s.append(smooth(pts, INK, 2.6))
    s.append(L(232, 14, 232, h - 34, GOLD, 2, "5 4"))
    s.append(pill(232, h - 40, "HALVING", GOLD))
    s.append(C(462, 52, 6, DOWN, RING, 2))
    s.append(T(450, 68, "cycle top", 10, DOWN, "end", 700, halo=True))
    s.append(T(14, h - 12, "Time  ->", 9.5, MUTED))
    s.append(T(w - 14, h - 12, "SCHEMATIC, NOT A FORECAST", 8.5, MUTED, "end", 700, ls=1.4))
    return svg(w, h, "".join(s))


def emotion_curve(w=720, h=320):
    pts = [(20, 230), (90, 200), (160, 150), (230, 100), (305, 54), (365, 76), (420, 128), (480, 182),
           (545, 248), (610, 262), (660, 232), (702, 200)]
    s = [R(0, 0, w, h, PAPER, rx=10), smooth(pts, INK, 2.4)]
    lab = [(20, 230, "Disbelief", 0, 22, BLUE), (90, 200, "Hope", -6, -14, BLUE), (160, 150, "Optimism", -22, -12, UP),
           (230, 100, "FOMO", -22, -10, GOLD), (305, 54, "Euphoria: maximum risk", 0, -16, DOWN),
           (365, 76, "Complacency", 44, -8, DOWN), (420, 128, "Anxiety", 34, -2, DOWN), (480, 182, "Panic", 28, -4, DOWN),
           (545, 248, "Capitulation", -52, 8, DOWN), (610, 262, "Depression: maximum opportunity", -6, 30, UP),
           (702, 200, "Hope again", -14, -16, BLUE)]
    for x, y, t, dx, dy, c in lab:
        s.append(C(x, y, 5, c, RING, 2))
        s.append(T(min(max(x + dx, 34), w - 40), y + dy, t, 10.5, c, "middle", 700, halo=True))
    s.append(T(w - 14, h - 10, "ILLUSTRATIVE MODEL OF CROWD EMOTION", 8.5, MUTED, "end", 700, ls=1.4))
    return svg(w, h, "".join(s))


def donut(parts, w=720, h=250, center="100%", sub="capital"):
    s = [R(0, 0, w, h, PAPER, rx=10)]
    cx, cy, r, ri = 150, h / 2, 100, 62
    a = -math.pi / 2
    for pct, color, name, desc in parts:
        b = a + 2 * math.pi * pct / 100
        gap = 0.012
        a0, b0 = a + gap, b - gap
        big = 1 if b0 - a0 > math.pi else 0
        pt = lambda ang, rad: f"{cx + rad * math.cos(ang):.1f},{cy + rad * math.sin(ang):.1f}"
        s.append(f'<path d="M{pt(a0, r)} A{r},{r} 0 {big} 1 {pt(b0, r)} L{pt(b0, ri)} A{ri},{ri} 0 {big} 0 {pt(a0, ri)} Z" fill="{color}"/>')
        a = b
    s.append(T(cx, cy + 2, center, 24, INK, "middle", 700, True))
    s.append(T(cx, cy + 20, sub, 10.5, MUTED, "middle"))
    y = h / 2 - (len(parts) * 58) / 2 + 20
    for pct, color, name, desc in parts:
        s.append(R(300, y - 12, 14, 14, color, rx=3))
        s.append(T(324, y, f"{pct}%", 17, INK, weight=700, mono=True))
        s.append(T(384, y - 1, name, 13.5, INK, weight=700))
        s.append(T(384, y + 17, desc, 11, MUTED))
        y += 58
    return svg(w, h, "".join(s))


def gauge(w=720, h=250, value=None):
    s = [R(0, 0, w, h, PAPER, rx=10)]
    cx, cy, r, ri = w / 2, 188, 150, 104
    segs = [(0, 25, UP, "Extreme Fear", "accumulate zone"), (25, 45, UP_MID, "Fear", "look for buys"),
            (45, 55, NEUTRAL, "Neutral", "wait"), (55, 75, WARM, "Greed", "tighten risk"),
            (75, 100, DOWN, "Extreme Greed", "take profit")]
    for a, b, c, name, act in segs:
        a0 = math.pi + math.pi * a / 100 + 0.008
        b0 = math.pi + math.pi * b / 100 - 0.008
        pt = lambda ang, rad: f"{cx + rad * math.cos(ang):.1f},{cy + rad * math.sin(ang):.1f}"
        s.append(f'<path d="M{pt(a0, r)} A{r},{r} 0 0 1 {pt(b0, r)} L{pt(b0, ri)} A{ri},{ri} 0 0 0 {pt(a0, ri)} Z" fill="{c}"/>')
    for v in (0, 25, 45, 55, 75, 100):
        ang = math.pi + math.pi * v / 100
        s.append(T(cx + (ri - 16) * math.cos(ang), cy + (ri - 16) * math.sin(ang) + 4, str(v), 10, MUTED, "middle", mono=True))
    lab = [(40, 150, 0), (110, 66, 1), (w / 2, 22, 2), (w - 110, 66, 3), (w - 40, 150, 4)]
    pos = [(110, 150, "end"), (180, 56, "end"), (w / 2, 20, "middle"), (w - 180, 56, "start"), (w - 110, 150, "start")]
    for (x, y, an), (a, b, c, name, act) in zip(pos, segs):
        s.append(T(x + (30 if an == "end" else -30 if an == "start" else 0), y, name, 12, INK, an, 700))
        s.append(T(x + (30 if an == "end" else -30 if an == "start" else 0), y + 15, act, 10, MUTED, an))
    s.append(T(cx, cy - 6, "Fear & Greed", 15, INK, "middle", 700))
    s.append(T(cx, cy + 13, "Index  0 - 100", 11, MUTED, "middle", mono=True))
    s.append(T(cx, h - 14, '"Be greedy when others are fearful."', 12, GOLD, "middle", 700))
    return svg(w, h, "".join(s))


def divergence(kind, w=350, h=240):
    bull = kind == "bull"
    s = [R(0, 0, w, h, PAPER, rx=10)]
    c = UP if bull else DOWN
    s.append(T(14, 22, "BULLISH DIVERGENCE" if bull else "BEARISH DIVERGENCE", 11.5, c, weight=700, ls=0.8))
    if bull:
        price = [(20, 52), (60, 70), (100, 112), (135, 76), (170, 96), (235, 132), (275, 98), (325, 66)]
        r = [(20, 170), (60, 180), (100, 220), (135, 180), (170, 190), (235, 204), (275, 182), (325, 162)]
    else:
        price = [(20, 125), (60, 104), (100, 70), (135, 100), (170, 84), (235, 48), (275, 82), (325, 118)]
        r = [(20, 195), (60, 184), (100, 156), (135, 190), (170, 188), (235, 176), (275, 198), (325, 218)]
    s.append(T(14, 40, "PRICE", 8.5, MUTED, weight=700, ls=1.2))
    s.append(P(price, INK, 2.2))
    s.append(L(14, 142, w - 14, 142, GRID))
    s.append(T(14, 155, "RSI", 8.5, MUTED, weight=700, ls=1.2))
    s.append(P(r, VIOLET, 2.2))
    for ser, lab in ((price, "Lower low" if bull else "Higher high"), (r, "Higher low" if bull else "Lower high")):
        a, b = ser[2], ser[5]
        off = 8 if bull else -8
        s.append(L(a[0], a[1] + off, b[0], b[1] + off, c, 2, "5 3"))
        for pnt in (a, b):
            s.append(C(pnt[0], pnt[1], 4.5, c, RING, 2))
        s.append(T(b[0] + 12, b[1] + (14 if bull else -6), lab, 10.5, c, "start", 700, halo=True))
    return svg(w, h, "".join(s))


def stacked_lines(a, b, la, lb, ca, cb, w=720, h=250, note="ILLUSTRATIVE"):
    """Two separate panels sharing a time axis (never a dual axis)."""
    s = [R(0, 0, w, h, PAPER, rx=10)]
    ph = (h - 30) / 2
    for k, (ser, lab, col) in enumerate(((a, la, ca), (b, lb, cb))):
        top = 8 + k * (ph + 8)
        lo, hi = min(ser), max(ser)
        pts = [(16 + (w - 32) * i / (len(ser) - 1), top + 22 + (hi - v) / (hi - lo) * (ph - 32)) for i, v in enumerate(ser)]
        s.append(R(8, top, w - 16, ph, PANEL, rx=6))
        s.append(T(18, top + 15, lab, 10.5, col, weight=700, ls=0.8))
        s.append(P(pts, col, 2.2))
    s.append(T(w - 14, h - 5, note, 8.5, MUTED, "end", 700, ls=1.4))
    return svg(w, h, "".join(s))


def cme_gap(w=720, h=260):
    s = [R(0, 0, w, h, PAPER, rx=10)]
    pts = [(30, 190), (90, 175), (140, 182), (200, 150), (250, 158)]
    wk = [(250, 158), (290, 140), (330, 146), (370, 112), (420, 96)]
    nxt = [(420, 96), (470, 106), (520, 92), (570, 128), (630, 158), (690, 148)]
    s.append(R(250, 30, 170, h - 62, GOLD_L, op=0.13))
    s.append(T(335, 48, "WEEKEND (old CME hours)", 10, GOLD, "middle", 700, ls=0.6))
    s.append(P(pts, INK, 2.4))
    s.append(P(wk, MUTED, 2, dash="5 4"))
    s.append(P(nxt, INK, 2.4))
    s.append(R(250, 96, 380, 62, BLUE, op=0.09, stroke=BLUE, sw=1))
    s.append(T(436, 140, "THE GAP", 12, BLUE, "middle", 700, ls=1))
    for x, y, t, an in ((250, 158, "Friday close  $5", "end"), (420, 96, "Reopen  $7", "start")):
        s.append(C(x, y, 5.5, BLUE, RING, 2))
        s.append(T(x + (-10 if an == "end" else 10), y + (22 if an == "end" else -10), t, 11, INK, an, 700, halo=True))
    s.append(arrow(570, 128, 624, 156, BLUE))
    s.append(T(640, 182, "gap 'filled'", 10.5, BLUE, "middle", 700))
    s.append(T(30, 216, "CME traded", 10, MUTED))
    s.append(T(335, h - 18, "24/7 spot market kept moving", 10, MUTED, "middle"))
    s.append(T(w - 14, h - 8, "SCHEMATIC", 8.5, MUTED, "end", 700, ls=1.4))
    return svg(w, h, "".join(s))
