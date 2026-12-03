"""Measure key element specs, then write ur-design-system.md and the browsable ur-gallery.html."""
import collections, html, json, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

sys.stdout.reconfigure(encoding="utf-8")
B = "https://utuberadar.com"
UI = Path(__file__).resolve().parents[1] / "ui-ux"
SPECS = [
    ("H1 (home hero)", "/", ".hero h1"), ("H2 (section)", "/", ".section h2"), ("H3 (step)", "/", ".step h3"),
    ("Eyebrow label", "/", ".section .eyebrow"), ("Lede paragraph", "/", ".hero__lede"), ("Body copy", "/", ".step p"),
    ("Button primary", "/", ".final .btn--primary"), ("Button ghost", "/", ".hero__cta .btn--ghost"), ("Button small (nav)", "/", ".nav__cta"),
    ("Nav menu pill", "/", ".nav__menu ul"), ("Category card", "/", ".cat"), ("Category icon orb", "/", ".cat__orb"),
    ("Template card", "/", ".tcard"), ("Hero pill", "/", ".pill"), ("Email field", "/", ".final__sub input[type=email]"),
    ("Final CTA box", "/", ".final__box"), ("Niche card", "/niches/", ".ncard"), ("Filter chip", "/niches/", ".chip >> nth=1"),
    ("Filter bar", "/niches/", ".cbar"), ("Price plan card", "/access/", ".plan"), ("Evidence label", "/niches/history-breakout-channels/", ".ev"),
]
STYLE = r"""e => { const s = getComputedStyle(e), r = e.getBoundingClientRect(); return {
 size: `${Math.round(r.width)}x${Math.round(r.height)}`, font: `${s.fontFamily.split(',')[0].replace(/"/g, '')} ${s.fontSize}/${s.lineHeight} w${s.fontWeight} ls ${s.letterSpacing}`,
 padding: s.padding, radius: s.borderRadius, bg: s.backgroundImage !== 'none' ? s.backgroundImage.slice(0, 90) : s.backgroundColor,
 color: s.color, border: parseFloat(s.borderTopWidth) ? `${s.borderTopWidth} ${s.borderTopColor}` : 'none' } }"""


def measure():
    out = []
    with sync_playwright() as p:
        b = p.chromium.launch(channel="chrome")
        pages = {}
        for label, vw, vh in [("desktop", 1440, 900), ("mobile", 390, 844)]:
            g = b.new_page(viewport={"width": vw, "height": vh})
            cur = None
            for name, path, sel in SPECS:
                if path != cur:
                    g.goto(B + path, wait_until="networkidle"); g.wait_for_timeout(900); cur = path
                loc = g.locator(sel)
                pages.setdefault(name, {})[label] = loc.first.evaluate(STYLE) if loc.count() else None
            g.close()
        b.close()
    return pages


def main():
    specs = measure()
    (UI / "data" / "_element-specs.json").write_text(json.dumps(specs, indent=1), encoding="utf-8")
    plist = json.loads((UI / "data" / "_pages.json").read_text(encoding="utf-8"))["pages"]
    home = json.loads((UI / "data" / "home.json").read_text(encoding="utf-8"))["views"]["desktop"]
    tv, keyframes, states, media, count = dict(home["vars"]), {}, set(), {}, collections.defaultdict(collections.Counter)
    for p in plist:
        d = json.loads((UI / "data" / f"{p['slug']}.json").read_text(encoding="utf-8"))["views"]["desktop"]
        keyframes.update(d["keyframes"]); states |= set(d["states"]); media.update(d["media"])
        for k, v in d["count"].items():
            count[k].update(v)

    m = ["# Utube Radar: design system (captured 2026-12-03)", "",
         "Source: https://utuberadar.com, public pages only. Values are read from the live CSS and computed styles.", "",
         "## Design tokens (CSS variables)", "", "| Token | Value |", "|---|---|"]
    m += [f"| `{k}` | `{v}` |" for k, v in tv.items()]
    m += ["", "## Fonts", "", "- Display: Sora Variable", "- Body: Inter Variable", "- Mono (labels, data): JetBrains Mono Variable", "",
          "## Element specs", "", "| Element | View | Box | Font | Padding | Radius | Background | Text | Border |", "|---|---|---|---|---|---|---|---|---|"]
    for name, views in specs.items():
        for view, s in views.items():
            if s:
                m.append(f"| {name} | {view} | {s['size']} | {s['font']} | {s['padding']} | {s['radius']} | `{s['bg']}` | `{s['color']}` | {s['border']} |")
    for title, key, n in [("Most used text colours", "color", 8), ("Radii", "radius", 8), ("Shadows", "shadow", 4), ("Gradients", "gradient", 8), ("Blur (glass) effects", "backdrop", 4), ("Transitions", "transition", 6), ("Running animations", "animation", 12)]:
        m += ["", f"## {title}", ""] + [f"- `{v}` ({c} uses)" for v, c in count[key].most_common(n)]
    m += ["", "## Interaction states (from CSS)", "", "```css"] + sorted(states) + ["```", "", "## Keyframes", "", "```css"] + [v for v in keyframes.values()] + ["```", "", "## Breakpoints", ""] + [f"- `{k}`" for k in media]
    m += ["", "## Page inventory", "", "| Path | HTTP | Title |", "|---|---|---|"] + [f"| `{p['path']}` | {p['status']} | {p['title']} |" for p in plist]
    (UI / "ur-design-system.md").write_text("\n".join(m) + "\n", encoding="utf-8")

    def fig(path, cap=None, cls=""):
        return f'<figure class="{cls}"><a href="{path}" target="_blank"><img loading="lazy" src="{path}" alt="{html.escape(cap or path)}"></a><figcaption>{html.escape(cap or Path(path).stem)}</figcaption></figure>'

    h = ['<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Utube Radar: UI capture</title><style>',
         'body{margin:0;background:#101014;color:#e8e8ee;font:15px/1.6 system-ui,sans-serif;padding:24px}main{max-width:1200px;margin:auto}a{color:#f0aaff}',
         'h2{margin-top:48px;border-bottom:1px solid #333;padding-bottom:6px}nav a{margin-right:14px}.g{display:grid;gap:16px;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));align-items:start}',
         'figure{margin:0;background:#18181f;border:1px solid #2a2a35;border-radius:10px;padding:10px;min-width:0}img,video{max-width:100%;display:block;margin:auto;border-radius:6px}',
         '.page img{height:340px;width:100%;object-fit:cover;object-position:top}figcaption{font-size:12px;color:#9a9aaa;margin-top:6px;word-break:break-all}',
         '.sw{height:56px;border-radius:6px;border:1px solid #333}.pair{display:grid;grid-template-columns:1fr 1fr;gap:8px;align-items:center}</style><main>',
         '<h1>Utube Radar: UI/UX capture</h1><p>Captured 2026-12-03 from utuberadar.com. Click any image to open it full size.</p>',
         '<nav><a href="#tokens">Tokens</a><a href="#pages">Pages</a><a href="#components">Components</a><a href="#states">States</a><a href="#motion">Motion</a><a href="ur-design-system.md">Design system</a><a href="ur-ui-ux-report.md">Report</a></nav>',
         '<h2 id="tokens">Colour tokens</h2><div class="g">']
    for k, v in tv.items():
        if v.startswith("#"):
            h.append(f'<figure><div class="sw" style="background:{v}"></div><figcaption>{k} {v}</figcaption></figure>')
    h.append('</div><h2 id="pages">Pages (desktop and mobile)</h2><div class="g">')
    for p in plist:
        for view in ("desktop", "mobile"):
            h.append(fig(f"screens/{view}/{p['slug']}--full.jpg", f"{p['path']} ({view})", "page"))
    h.append('</div><p>Tablet shots are in <code>screens/tablet/</code>, section crops in <code>sections/</code>.</p><h2 id="components">Components</h2><div class="g">')
    h += [fig(f"components/{f.name}") for f in sorted((UI / "components").glob("*.png"))]
    h.append('</div><h2 id="states">Interaction states</h2><div class="g">')
    h += [fig(f"states/{f.name}") for f in sorted((UI / "states").glob("*.png"))]
    h.append('</div><h2 id="motion">Home scroll recordings</h2><div class="g">')
    h += [f'<figure><video controls muted preload="metadata" src="video/{f.name}"></video><figcaption>{f.name}</figcaption></figure>' for f in sorted((UI / "video").glob("*.mp4"))]
    h.append("</div></main>")
    (UI / "ur-gallery.html").write_text("".join(h), encoding="utf-8")
    print(json.dumps({k: v.get("desktop") for k, v in specs.items()}, indent=0)[:3500])
    print("missing:", [(k, view) for k, v in specs.items() for view, s in v.items() if not s])


if __name__ == "__main__":
    main()
