"""Original vector coin art (medallions and line watermarks). Drawn from simple geometry;
coin symbols identify the assets discussed and imply no endorsement."""
import math

SYMBOLS = {
    "BTC": ('<g transform="rotate(12 100 100)">'
            '<path fill-rule="evenodd" d="M72,60H108C128,60 135,70 135,80C135,90 128,96 119,98C132,100 141,108 141,119C141,132 130,140 111,140H72Z'
            'M89,73V92H107C115,92 118,88 118,82.5C118,77 115,73 107,73ZM89,106V127H110C119,127 123,123 123,116.5C123,110 119,106 110,106Z"/>'
            '<path d="M84,45H93V61H84ZM103,45H112V61H103ZM84,139H93V155H84ZM103,139H112V155H103Z"/></g>'),
    "ETH": ('<path d="M100,40L137,101L100,123L63,101Z"/><path d="M100,40L137,101L100,84Z" fill-opacity=".55"/>'
            '<path d="M63,110L100,132L137,110L100,163Z"/><path d="M100,132L137,110L100,163Z" fill-opacity=".55"/>'),
    "BNB": ('<path d="M100,44L133,77L121,89L100,68L79,89L67,77Z"/><path d="M100,156L67,123L79,111L100,132L121,111L133,123Z"/>'
            '<path d="M100,83L117,100L100,117L83,100Z"/><path d="M56,88L68,100L56,112L44,100Z"/><path d="M144,88L156,100L144,112L132,100Z"/>'),
    "SOL": ('<path d="M73,58H150L130,79H53Z"/><path d="M53,89H130L150,110H73Z"/><path d="M73,121H150L130,142H53Z"/>'),
    "LTC": ('<path d="M89,48H113L99,102L119,95L114,112L94,119L89,136H140L134,156H62L72,127L58,132L63,115L77,110Z"/>'),
    "DOGE": ('<path fill-rule="evenodd" d="M68,50H103C134,50 151,71 151,100C151,129 134,150 103,150H68V110H55V91H68Z'
             'M88,69V91H111V110H88V131H102C120,131 130,119 130,100C130,81 120,69 102,69Z"/>'),
}

# gradients are defined once per document and referenced by every medallion
DEFS = ('<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>'
        '<linearGradient id="gRim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF1B8"/><stop offset=".35" stop-color="#F0B90B"/>'
        '<stop offset=".7" stop-color="#8A6400"/><stop offset="1" stop-color="#E7B92E"/></linearGradient>'
        '<radialGradient id="gFace" cx=".34" cy=".28" r=".95"><stop offset="0" stop-color="#FFE588"/><stop offset=".45" stop-color="#EBB30C"/>'
        '<stop offset="1" stop-color="#7A5600"/></radialGradient>'
        '<linearGradient id="gSym" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFBEA"/><stop offset="1" stop-color="#FFE9A0"/></linearGradient>'
        '<radialGradient id="gGlow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#F0B90B" stop-opacity=".34"/>'
        '<stop offset="1" stop-color="#F0B90B" stop-opacity="0"/></radialGradient>'
        '</defs></svg>')


def medallion(sym, cls="coin", style=""):
    ticks = "".join(
        f'<line x1="{100 + 90 * math.cos(a):.2f}" y1="{100 + 90 * math.sin(a):.2f}" x2="{100 + 96 * math.cos(a):.2f}" y2="{100 + 96 * math.sin(a):.2f}"/>'
        for a in (2 * math.pi * i / 96 for i in range(96)))
    s = SYMBOLS[sym]
    return (f'<svg class="{cls}" style="{style}" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">'
            '<circle cx="100" cy="100" r="99" fill="url(#gRim)"/>'
            f'<g stroke="#6E4F00" stroke-width="1.7">{ticks}</g>'
            '<circle cx="100" cy="100" r="86" fill="url(#gRim)"/><circle cx="100" cy="100" r="80" fill="url(#gFace)"/>'
            '<circle cx="100" cy="100" r="70" fill="none" stroke="#FFF3C4" stroke-opacity=".55" stroke-width="1.4"/>'
            '<circle cx="100" cy="100" r="66" fill="none" stroke="#5C4200" stroke-opacity=".5" stroke-width="1" stroke-dasharray="1.5 4"/>'
            f'<g fill="#5C4200" fill-opacity=".75" transform="translate(2.6 3.2)">{s}</g><g fill="url(#gSym)">{s}</g>'
            '<path d="M32,74A74,74 0 0 1 104,27" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/>'
            '</svg>')


def outline(sym, color="#F0B90B", cls="wm", style=""):
    """Flat engraved version used as a page watermark."""
    ticks = "".join(
        f'<line x1="{100 + 88 * math.cos(a):.2f}" y1="{100 + 88 * math.sin(a):.2f}" x2="{100 + 94 * math.cos(a):.2f}" y2="{100 + 94 * math.sin(a):.2f}"/>'
        for a in (2 * math.pi * i / 72 for i in range(72)))
    return (f'<svg class="{cls}" style="{style}" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">'
            f'<g fill="none" stroke="{color}"><circle cx="100" cy="100" r="98" stroke-width="2"/><circle cx="100" cy="100" r="82" stroke-width="3.4"/>'
            f'<circle cx="100" cy="100" r="74" stroke-width=".8"/><g stroke-width="1.6">{ticks}</g></g>'
            f'<g fill="{color}">{SYMBOLS[sym]}</g></svg>')
