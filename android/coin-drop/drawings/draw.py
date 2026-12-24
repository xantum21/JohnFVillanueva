#!/usr/bin/env python3
"""Draw the peso, yuan and New Taiwan dollar pieces used in the Android app.

Those central banks don't license photos of their money for reuse, so the app has
its own simple drawings. They keep the real value, colour and metal, not the design.
Run with `python3 draw.py` (needs fontTools, plus the Inter and IPA Gothic fonts).
"""
import math
from pathlib import Path

from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

OUT = Path(__file__).parent / "cash"
LATIN = TTFont("/usr/share/fonts/opentype/inter/Inter-Black.otf")
CJK = TTFont("/usr/share/fonts/opentype/ipafont-gothic/ipag.ttf")

SILVER = ("#f3f5f8", "#aab1bc", "#6f7783", "#2f3540")
GOLD = ("#ffe9a3", "#d9a836", "#93690f", "#4a3203")
BRONZE = ("#f0b98c", "#b8703c", "#77401b", "#3d1c07")


def text(words, cx, cy, height, fill, width=None, font=LATIN, extra=""):
    """Text as outlines, centred on cx, cy, so it looks the same on every phone."""
    glyphs, cmap = font.getGlyphSet(), font.getBestCmap()
    names, x = [], 0
    for letter in words:
        names.append((cmap[ord(letter)], x))
        x += glyphs[cmap[ord(letter)]].width
    bounds = BoundsPen(glyphs)
    for name, offset in names:
        glyphs[name].draw(TransformPen(bounds, (1, 0, 0, 1, offset, 0)))
    x0, y0, x1, y1 = bounds.bounds
    scale = height / (y1 - y0)
    if width:
        scale = min(scale, width / (x1 - x0))
    pen = SVGPathPen(glyphs, ntos=lambda n: f"{n:.1f}".rstrip("0").rstrip("."))
    for name, offset in names:
        move = (scale, 0, 0, -scale, cx + (offset - (x0 + x1) / 2) * scale, cy + (y0 + y1) / 2 * scale)
        glyphs[name].draw(TransformPen(pen, move))
    return f'<path fill="{fill}" d="{pen.getCommands()}"{extra}/>'


def metal(name, colours):
    light, mid, dark, _ = colours
    return (f'<linearGradient id="{name}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{light}"/>'
            f'<stop offset=".55" stop-color="{mid}"/><stop offset="1" stop-color="{dark}"/></linearGradient>')


def coin(name, value, unit, rim, centre=None, sides=0):
    centre = centre or rim
    two = centre is not rim
    if sides:
        points = " ".join(f"{100 + 97 * math.cos(math.tau * (i + .5) / sides):.1f},"
                          f"{100 + 97 * math.sin(math.tau * (i + .5) / sides):.1f}" for i in range(sides))
        outside = f'<polygon points="{points}" fill="url(#r)" stroke="{rim[2]}" stroke-width="3"/>'
    else:
        outside = f'<circle cx="100" cy="100" r="97" fill="url(#r)" stroke="{rim[2]}" stroke-width="3"/>'
    beads = f'<circle cx="100" cy="100" r="87" fill="none" stroke="{rim[2]}" stroke-width="4" stroke-dasharray="1 5.832" stroke-linecap="round"/>'
    inside = (f'<circle cx="100" cy="100" r="70" fill="url(#c)" stroke="{centre[2]}" stroke-width="2.5"/>' if two
              else f'<circle cx="100" cy="100" r="78" fill="none" stroke="{rim[2]}" stroke-width="1.5" opacity=".6"/>')
    cjk = ord(unit[0]) > 0x3000
    marks = ""
    for dx, fill in ((1.5, centre[0]), (0, centre[3])):  # a light edge makes the number look raised
        marks += text(value, 100 + dx, 86 + dx, 62, fill, 104)
        bold = f' stroke="{fill}" stroke-width="2"' if cjk else ""
        marks += text(unit, 100 + dx, 143 + dx, 30 if cjk else 15, fill, 84, CJK if cjk else LATIN, bold)
    save(name, 200, 200, metal("r", rim) + (metal("c", centre) if two else ""), outside + beads + inside + marks)


def rosette(cx, cy, r, petals, colour):
    points = []
    for i in range(241):
        a = math.tau * i / 240
        d = r * (.72 + .28 * math.cos(petals * a))
        points.append(f"{cx + d * math.cos(a):.1f},{cy + d * math.sin(a):.1f}")
    ring = " ".join(points)
    return "".join(f'<polygon points="{ring}" fill="none" stroke="{colour}" stroke-width="1.3" opacity=".55" '
                   f'transform="translate({cx} {cy}) scale({s}) rotate({s * 40:.0f}) translate({-cx} {-cy})"/>'
                   for s in (1, .84, .68, .52, .36))


def note(name, value, unit, light, mid, dark, petals, vertical=False):
    w, h = (190, 400) if vertical else (400, 190)
    shade = (f'<linearGradient id="n" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{light}"/>'
             f'<stop offset="1" stop-color="{mid}"/></linearGradient>')
    body = (f'<rect width="{w}" height="{h}" rx="9" fill="url(#n)"/>'
            f'<rect x="8" y="8" width="{w - 16}" height="{h - 16}" rx="5" fill="none" stroke="{dark}" stroke-width="2.5"/>')
    if vertical:
        body += rosette(95, 255, 74, petals, dark) + text(value, 95, 92, 62, dark, 146)
        body += text(unit, 95, 146, 17, dark, 140)
        body += text(value, 95, 255, 30, dark, 60) + text("DRAWING", 95, 371, 9, dark)
    else:
        body += rosette(98, 95, 72, petals, dark) + text(value, 98, 95, 30, dark, 60)
        body += text(value, 278, 80, 66, dark, 190) + text(unit, 278, 138, 18, dark, 190)
        body += text("DRAWING", 358, 171, 8, dark)
    save(name, w, h, shade, body)


def save(name, w, h, defs, body):
    (OUT / f"{name}.svg").write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{w * 2}" height="{h * 2}" viewBox="0 0 {w} {h}"><defs>{defs}</defs>{body}</svg>\n')


RED = ("#fbd3cd", "#e2776c", "#6d1210")
GREEN = ("#d6efcf", "#74b27a", "#0f4423")
BLUE = ("#d3e4f8", "#7199cf", "#122f63")
PURPLE = ("#ead8f4", "#a67fc4", "#42185f")
PINK = ("#f8d5ea", "#cf74ac", "#641245")
BROWN = ("#f3e0c4", "#bd9160", "#50300f")
GREY = ("#e6e7ea", "#9b9fa8", "#2b2f38")
OLIVE = ("#e9edc8", "#a9b26a", "#3c4312")

OUT.mkdir(exist_ok=True)

for cents in (5, 10, 20, 50):
    coin(f"mxn-c{cents}", str(cents), "CENTAVOS", SILVER)
for pesos in (1, 2, 5):
    coin(f"mxn-c{pesos}00", f"${pesos}", "PESO" if pesos == 1 else "PESOS", SILVER, GOLD)
coin("mxn-c1000", "$10", "PESOS", GOLD, SILVER)
coin("mxn-c2000", "$20", "PESOS", GOLD, SILVER, sides=12)
for pesos, colours, upright in ((20, GREEN, False), (50, PINK, True), (100, RED, True),
                                (200, GREEN, False), (500, BLUE, False), (1000, GREY, False)):
    note(f"mxn-n{pesos}00", f"${pesos}", "PESOS", *colours, 8, upright)

coin("cny-c10", "1", "角", SILVER)
coin("cny-c50", "5", "角", SILVER)
coin("cny-c100", "1", "元", SILVER)
for yuan, colours in ((1, OLIVE), (5, PURPLE), (10, BLUE), (20, BROWN), (50, GREEN), (100, RED)):
    note(f"cny-n{yuan}00", str(yuan), "YUAN", *colours, 6)

coin("twd-c1", "1", "DOLLAR", BRONZE)
coin("twd-c5", "5", "DOLLARS", SILVER)
coin("twd-c10", "10", "DOLLARS", SILVER)
coin("twd-c20", "20", "DOLLARS", GOLD, SILVER)
coin("twd-c50", "50", "DOLLARS", GOLD)
for dollars, colours in ((100, RED), (200, GREEN), (500, BROWN), (1000, BLUE), (2000, PURPLE)):
    note(f"twd-n{dollars}", str(dollars), "NT DOLLARS", *colours, 5)
