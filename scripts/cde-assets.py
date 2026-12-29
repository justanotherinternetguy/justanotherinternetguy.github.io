"""Makes the site's CDE artwork and X11 webfonts from their original sources.

Only needed to add an icon, a backdrop or a font size; the results are
checked in. Needs python with fonttools, brotli and pillow, plus unpacked
copies of:

  CDE        https://git.code.sf.net/p/cdesktopenv/code
  X11 fonts  font-adobe-100dpi, font-misc-misc and font-bitstream-type1,
             from https://www.x.org/releases/individual/font/

  python scripts/cde-assets.py CDE_CHECKOUT FONTS_DIR

Writes public/cde/, public/fonts/x11/ and src/data/icons.json.
"""
import glob
import json
import re
import sys
from pathlib import Path

from fontTools import agl
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.t1Lib import T1Font
from PIL import Image, ImageColor

ROOT = Path(__file__).resolve().parent.parent
CDE, FONTS = Path(sys.argv[1]), Path(sys.argv[2])

# ── Icons ──────────────────────────────────────────────────────
# Site name -> CDE pixmap. The sprite has one column per icon and a row
# each for 48, 32 and 16 px; a size CDE never drew is left empty.
ICONS = {
    "files": "Fphome", "folder": "DtdirB", "doc": "Dtdata", "run": "Dtactn",
    "gears": "DtSystem", "notepad": "Fppenpd",
    "printer": "Fpprnt", "builder": "DtBldr", "mail": "DtMail",
    "compose": "IcMcomp", "book": "Dtinfo",
    "terminal": "Dtterm", "locked": "Dtdirlk",
    "media": "DtMmsg",
    "style": "Fpstyle", "apps": "Fpapps", "calendar": "FpCM",
    "image": "Dtimage", "clock": "Fpclock", "mouse": "DtMouse",
}
SIZES = {48: "l", 32: "m", 16: "t"}

# Pixels CDE tints with the palette become see-through black or white, so
# they follow whatever they are drawn on.
TINTS = {
    "background": (0, 0, 0, 0),
    "none": (0, 0, 0, 0),
    "topShadowColor": (255, 255, 255, 120),
    "bottomShadowColor": (0, 0, 0, 125),
    "selectColor": (0, 0, 0, 38),
}


def colour(c):
    c = c.strip()
    if c.lower() == "none":
        return (0, 0, 0, 0)
    if c.startswith("#"):
        n = len(c[1:]) // 3
        return tuple(int(c[1 + i * n : 1 + (i + 1) * n][:2], 16) for i in range(3)) + (255,)
    grey = re.match(r"gr[ae]y(\d+)$", c.lower())
    if grey:
        return (round(int(grey[1]) * 2.55),) * 3 + (255,)
    return ImageColor.getrgb(c)[:3] + (255,)


def pixmap(path, tints):
    lines = re.findall(r'"((?:[^"\\]|\\.)*)"', path.read_text("latin1"))
    w, h, n, cpp = map(int, lines[0].split()[:4])
    table = {}
    for line in lines[1 : 1 + n]:
        found, key = {}, None
        for word in line[cpp:].split():
            if word in ("s", "m", "c", "g", "g4") and (key is None or found[key]):
                key = word
                found[key] = ""
            else:
                found[key] = f"{found[key]} {word}".strip()
        sym = found.get("s")
        table[line[:cpp]] = tints[sym] if sym in tints else colour(found.get("c", "none"))
    im = Image.new("RGBA", (w, h))
    im.putdata([table[r[x * cpp : (x + 1) * cpp]] for r in lines[1 + n : 1 + n + h] for x in range(w)])
    return im


def icons():
    sheet = Image.new("RGBA", (48 * len(ICONS), 48 + 32 + 16))
    top = 0
    for size, letter in SIZES.items():
        for i, name in enumerate(ICONS.values()):
            path = CDE / f"cde/programs/icons/{name}.{letter}.pm"
            if size == 48 and not path.exists():
                path = CDE / f"cde/programs/icons/{name}.pm"  # a few come in one size
            if path.exists():
                im = pixmap(path, TINTS)
                sheet.paste(im, (i * 48 + max(0, (size - im.width) // 2), top + max(0, (size - im.height) // 2)))
            elif size != 16:
                print("no", size, "px", name)
        top += size
    sheet.save(ROOT / "public/cde/icons.webp", lossless=True, quality=100, exact=False)
    (ROOT / "src/data/icons.json").write_text(json.dumps(list(ICONS), indent="\t") + "\n")


def backdrops():
    tints = TINTS | {
        "topShadowColor": (255, 255, 255, 105),
        "selectColor": (0, 0, 0, 38),
        "bottomShadowColor": (0, 0, 0, 125),
    }
    for name in ("KnitLight", "WaterDrops", "RicePaper", "Lattice", "Sprinkles"):
        im = pixmap(CDE / f"cde/programs/backdrops/{name}.pm", tints)
        im.save(ROOT / f"public/cde/{name.lower()}.webp", lossless=True, quality=100)


# ── Bitmap fonts, as outlines around the pixels ────────────────
WANT = [*range(0x20, 0x7F), *range(0xA0, 0x180), 0x2013, 0x2014, 0x2018, 0x2019, 0x201C, 0x201D,
        0x2022, 0x2026, 0x2032, 0x20AC, 0x2122, 0x2190, 0x2191, 0x2192, 0x2193, 0x2212, 0x2248, 0x2260, 0x2264, 0x2265]
BOX = [*range(0x2500, 0x25A0), 0x25CF, 0x25CB]
UNIT = 64


def trace(on):
    """Closed outlines around a set of (x, y) pixels, filled side on the right."""
    edges = {}
    for x, y in on:
        for a, b, beside in (
            ((x, y), (x, y + 1), (x - 1, y)),
            ((x, y + 1), (x + 1, y + 1), (x, y + 1)),
            ((x + 1, y + 1), (x + 1, y), (x + 1, y)),
            ((x + 1, y), (x, y), (x, y - 1)),
        ):
            if beside not in on:
                edges.setdefault(a, []).append(b)
    while edges:
        start = at = next(iter(edges))
        came, loop = None, []
        while True:
            outs = edges[at]
            to = outs[0]
            if len(outs) > 1 and came:
                # Two pixels touch at a corner: turn right, keeping them apart.
                right = (at[0] + came[1], at[1] - came[0])
                to = right if right in outs else to
            outs.remove(to)
            if not outs:
                del edges[at]
            step = (to[0] - at[0], to[1] - at[1])
            if step != came:
                loop.append(at)
            came, at = step, to
            if at == start:
                break
        yield loop


def bitmap(bdf, out, family, want):
    text = next(FONTS.glob(f"*/{bdf}.bdf")).read_text("latin1")
    prop = lambda k: int(re.search(rf"^{k} (-?\d+)", text, re.M)[1])
    size, ascent, descent = prop("PIXEL_SIZE"), prop("FONT_ASCENT"), prop("FONT_DESCENT")
    glyphs, widths, cmap = {}, {}, {}
    for block in text.split("STARTCHAR ")[1:]:
        code = int(re.search(r"ENCODING (-?\d+)", block)[1])
        if code not in want and code != 0:
            continue
        w, h, dx, dy = map(int, re.search(r"BBX (\S+) (\S+) (\S+) (\S+)", block).groups())
        adv = int(re.search(r"DWIDTH (\d+)", block)[1])
        rows = block.split("BITMAP\n")[1].split("ENDCHAR")[0].split()
        on = {
            (dx + x, dy + h - 1 - y)
            for y, row in enumerate(rows)
            for x in range(w)
            if int(row, 16) >> (len(row) * 4 - 1 - x) & 1
        }
        pen = TTGlyphPen(None)
        for loop in trace(on):
            pen.moveTo(tuple(v * UNIT for v in loop[0]))
            for p in loop[1:]:
                pen.lineTo(tuple(v * UNIT for v in p))
            pen.closePath()
        name = ".notdef" if code == 0 else f"uni{code:04X}"
        glyphs[name] = pen.glyph()
        widths[name] = adv * UNIT
        if code:
            cmap[code] = name
    if ".notdef" not in glyphs:
        glyphs[".notdef"], widths[".notdef"] = TTGlyphPen(None).glyph(), size * UNIT // 2
    save(out, family, size * UNIT, glyphs, widths, cmap, ascent * UNIT, descent * UNIT)


def save(out, family, upm, glyphs, widths, cmap, ascent, descent, fea=""):
    order = [".notdef"] + sorted(g for g in glyphs if g != ".notdef")
    fb = FontBuilder(upm, isTTF=True)
    fb.setupGlyphOrder(order)
    fb.setupCharacterMap(cmap)
    fb.setupGlyf(glyphs)
    table = fb.font["glyf"]
    fb.setupHorizontalMetrics({g: (widths[g], getattr(table[g], "xMin", 0) or 0) for g in order})
    fb.setupHorizontalHeader(ascent=ascent, descent=-descent)
    fb.setupNameTable({"familyName": family, "styleName": "Regular"})
    fb.setupOS2(version=4, sTypoAscender=ascent, sTypoDescender=-descent, sTypoLineGap=0, usWinAscent=ascent, usWinDescent=descent, fsSelection=0xC0)
    fb.setupPost(keepGlyphNames=False)
    if fea:
        addOpenTypeFeaturesFromString(fb.font, fea)
    fb.font.flavor = "woff2"
    path = ROOT / f"public/fonts/x11/{out}.woff2"
    fb.save(path)
    print(f"{path.name:28}{path.stat().st_size:7}  {len(cmap)} characters")


# ── Bitstream Charter, from its Type 1 outlines ────────────────
def charter(pfb, out):
    font = T1Font(str(next(FONTS.glob(f"*/{pfb}.pfb"))))
    font.parse()
    source = font.getGlyphSet()
    glyphs, widths, cmap = {}, {}, {}
    for name in source.keys():
        pen = TTGlyphPen(None)
        shape = DecomposingRecordingPen(source)
        source[name].draw(shape)
        shape.replay(Cu2QuPen(pen, 0.6, reverse_direction=True))
        glyphs[name], widths[name] = pen.glyph(), round(source[name].width)
        code = agl.toUnicode(name)
        if len(code) == 1 and name != ".notdef":
            cmap[ord(code)] = name
    cmap[0xA0] = "space"
    afm = next(FONTS.glob(f"*/{pfb}.afm")).read_text("latin1")
    pairs = [(a, b, v) for a, b, v in re.findall(r"^KPX (\S+) (\S+) (-?\d+)", afm, re.M) if a in glyphs and b in glyphs]
    fea = "feature kern {\n" + "\n".join(f"pos {a} {b} {v};" for a, b, v in pairs) + "\n} kern;" if pairs else ""
    for a, b, lig in (("f", "i", "fi"), ("f", "l", "fl")):
        if lig in glyphs:
            fea += f"\nfeature liga {{ sub {a} {b} by {lig}; }} liga;"
    save(out, "X Charter", 1000, glyphs, widths, cmap, 980, 238, fea)


icons()
backdrops()
for bdf, out in {
    "helvR10": "helvetica-14", "helvB10": "helvetica-14-bold",
    "helvR12": "helvetica-17", "helvB12": "helvetica-17-bold", "helvO12": "helvetica-17-oblique",
}.items():
    bitmap(bdf, out, "X Helvetica", WANT)
bitmap("9x15", "fixed-15", "X Fixed", WANT + BOX)
bitmap("9x15B", "fixed-15-bold", "X Fixed", WANT)
for pfb, out in {"c0648bt_": "charter", "c0649bt_": "charter-italic", "c0632bt_": "charter-bold", "c0633bt_": "charter-bold-italic"}.items():
    charter(pfb, out)
