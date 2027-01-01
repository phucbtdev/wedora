"""Tranh của mẫu Lục Bảo: lan hồ điệp trắng trên đá malachite vân vàng, khung cắt giác như viên ngọc lục bảo.

Mỗi dáng bông lan chỉ vẽ một lần rồi dùng lại bằng <use>. Vân đá tính từ các sóng sin cố định nên vẽ lại vẫn y hệt.
"""
import math

from drawing import H, W, circle, ellipse, glow, group, n, path, recolor, rect
from orchid_scenes import BLACK_TIE, quad, use
from plume_scenes import smooth

NIGHT, DEEP, GREEN, JADE, IVORY, GOLD = "#04211A", "#07382B", "#0C5A43", "#1F8A67", "#FBF7EC", "#D9B45F"


def stops(*items):
    return "".join(f'<stop offset="{o}" stop-color="{c}"' + (f' stop-opacity="{a[0]}"' if a else "") + "/>" for o, c, *a in items)


# ---------- Bông lan ----------
def petal(length, width, ruffle=0.0, veins=9, fill="url(#petal)", edge="url(#gold)", tip=.72):
    """Cánh hoa mọc theo chiều +x từ gốc toạ độ: mép gợn nhẹ, gân toả từ cuống ra mép."""
    half = lambda t, s: width * math.sin(math.pi * min(1, t) ** tip) ** .62 * (1 + ruffle * math.sin(t * 17 + s * 1.3) * t)
    ts = [i / 15 for i in range(16)]
    up = [(length * t, -half(t, 1)) for t in ts]
    down = [(length * t, half(t, -1)) for t in reversed(ts[:-1])]
    d = "M0 0" + smooth(up + down) + "Z"
    lines = ""
    for i in range(veins):
        u = (i / (veins - 1) * 2 - 1) * .86
        pts = [(length * t, u * half(t, 1 if u < 0 else -1) * (.5 + .5 * t)) for t in (.1, .3, .5, .7, .88 - abs(u) * .12)]
        lines += f"M{n(pts[0][0])} {n(pts[0][1])}" + smooth(pts)
    return path(d, fill, edge, .9) + path(lines, stroke="#B9C4AE", width=.7, extra='opacity=".62"')


def at(angle, body):
    return f'<g transform="rotate({angle})">{body}</g>'


def lip():
    """Cánh môi vàng có đốm rượu vang, trụ nhuỵ trắng ở giữa."""
    wings = "".join(f'<g transform="scale({s} 1)">' + path("M3 6C14 -4 30 0 31 14C31 26 20 30 12 24C6 20 3 14 3 6Z", "url(#lip)", "#9A6B22", .8) + path("M10 10L24 9M11 14L25 16M12 18L21 22", stroke="#8E2440", width=1.3) + "</g>" for s in (1, -1))
    tongue = path("M0 12C-12 18 -17 36 -9 48C-5 54 5 54 9 48C17 36 12 18 0 12Z", "url(#lip)", "#9A6B22", .9) + path("M-5 24L-7 36M0 22V40M5 24L7 36", stroke="#8E2440", width=1.4) + path("M-4 51C-7 60 -15 61 -17 55M4 51C7 60 15 61 17 55", stroke="url(#gold)", width=1.6)
    return wings + tongue + path("M-9 4C-10 -8 -5 -13 0 -13S10 -8 9 4C7 12 -7 12 -9 4Z", "#FFFFFF", "#C9C2A8", .8) + ellipse(0, 4, 4, 3.4, GOLD) + ellipse(-3, -6, 2, 3, "#FFFFFF")


DEFS = "".join([
    f'<linearGradient id="gold" x2="1" y2="1">{stops((0, "#B98A35"), (.22, "#F8E3A6"), (.45, "#CFA24A"), (.68, "#FFF1C9"), (1, "#B07F2D"))}</linearGradient>',
    f'<radialGradient id="petal" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="96">{stops((0, "#CFDCBF"), (.2, "#EAF0E0"), (.55, "#FFFFFF"), (1, "#F1EFE6"))}</radialGradient>',
    f'<radialGradient id="sepal" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="90">{stops((0, "#B9CBA6"), (.45, "#DDE6D2"), (1, "#F6F6EE"))}</radialGradient>',
    f'<linearGradient id="lip" x2="0" y2="1">{stops((0, "#FFF0BF"), (.5, "#EFC558"), (1, "#C98F2C"))}</linearGradient>',
    f'<linearGradient id="leaf" x2="1" y2=".3">{stops((0, "#06261D"), (.5, "#1C7355"), (1, "#0A3E2F"))}</linearGradient>',
    f'<linearGradient id="gem" x2="1" y2="1">{stops((0, "#7BE0B4"), (.35, "#1F9C70"), (.7, "#0A5A40"), (1, "#35B386"))}</linearGradient>',
    '<filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter>',
    '<g id="bloom">', ellipse(7, 16, 84, 62, "#01120D", 'opacity=".45" filter="url(#soft)"'),
    *[at(a, petal(84, 25, .02, 5, "url(#sepal)")) for a in (-90, 38, 142)], *[f'<g transform="scale({s} 1)">' + at(-14, petal(95, 53, .035, 11)) + "</g>" for s in (1, -1)], lip(), "</g>",
    # Bông nhìn nghiêng: cánh phía xa co lại
    '<g id="side">', ellipse(7, 16, 64, 60, "#01120D", 'opacity=".4" filter="url(#soft)"'),
    *[at(a, petal(k, 22, .02, 5, "url(#sepal)")) for a, k in ((-100, 82), (52, 74), (150, 60))], f'<g transform="scale(-.56 1)">{at(-12, petal(92, 50, .03, 8))}</g>', at(-18, petal(92, 50, .035, 11)), f'<g transform="translate(-3 0) scale(.82 1)">{lip()}</g>', "</g>",
    '<g id="bud">', path("M0 -21C15 -16 17 7 0 21C-17 7 -15 -16 0 -21Z", "url(#sepal)", "url(#gold)", 1), path("M0 -19C5 -4 4 9 0 19M-7 -11C-9 2 -5 11 -2 17M7 -11C9 2 7 9 4 15", stroke="#AFC19B", width=.9), "</g>",
])


def spray(p0, p1, p2, p3, blooms, buds, s):
    """Cành lan uốn theo đường cong, bông to ở gốc, nhỏ dần rồi thành nụ. Mỗi bông: (vị trí, lệch x, lệch y, cỡ, góc, dáng)."""
    d = f"M{p0[0]} {p0[1]}C{p1[0]} {p1[1]} {p2[0]} {p2[1]} {p3[0]} {p3[1]}"
    behind, front = [path(d, stroke="#04241B", width=6 * s), path(d, stroke="#6E8F55", width=4 * s), path(d, stroke="#C9D79A", width=1.2 * s)], []
    for t, dx, dy, k, turn, kind in blooms + [(*b, "bud") for b in buds]:
        x, y = quad(p0, p1, p2, p3, t)
        behind.append(path(f"M{n(x)} {n(y)}Q{n(x + dx * .3 * s)} {n(y + dy * .8 * s)} {n(x + dx * s)} {n(y + dy * s)}", stroke="#7FA063", width=2.6 * s))
        front.append(use(kind, x + dx * s, y + dy * s, k * s, turn, 1 if turn < 0 else -1))
    return "".join([*behind, *reversed(front)])


BUDS = [(.87, 12, 16, 1, -24), (.94, -12, 14, .82, 22), (1, 2, 10, .62, 6)]


def blade(x, y, s, turn):
    return group([path("M0 0C-40 -40 -44 -116 18 -176C46 -112 40 -40 0 0Z", "url(#leaf)", "url(#gold)", 1.4), path("M0 0C-10 -56 -6 -110 17 -168", stroke="url(#gold)", width=1.2)], x, y, s, turn)


# ---------- Đá malachite ----------
def malachite(w, h, step=17, turn=-28, seed=0.0, tones=("#062A20", "#0A4636", "#07382B", "#10614A", "#083D2F", "#15795B", "#0A4A38"), gold=7):
    """Những lớp đá uốn song song, đậm nhạt xen nhau; cứ vài lớp có một mạch vàng dày mỏng không đều."""
    reach = math.hypot(w, h) / 2 + step * 4
    k = 390 / max(w, 200)
    wave = lambda x, j: (math.sin(x * .011 * k + j * .11 + seed) * 34 + math.sin(x * .023 * k - j * .17 + seed * 2) * 15 + math.sin(x * .05 * k + j * .4) * 4) / k
    xs = [-reach + i * reach / 11 for i in range(23)]
    out, veins, j, y = [], [], 0, -reach
    while y < reach:
        pts = [(x, y + wave(x, j)) for x in xs]
        out.append(path(f"M{n(xs[0])} {n(reach * 1.3)}L{n(pts[0][0])} {n(pts[0][1])}" + smooth(pts) + f"V{n(reach * 1.3)}Z", tones[j % len(tones)]))
        if gold and j % gold == 3:
            low = [(x, yy + (1.1 + 1.5 * math.sin(x * .031 * k + j) ** 2) / k) for x, yy in pts]
            veins.append(path(f"M{n(pts[0][0])} {n(pts[0][1])}" + smooth(pts) + f"L{n(low[-1][0])} {n(low[-1][1])}" + smooth(low[::-1]) + "Z", "url(#gold)"))
        elif j % 2:
            veins.append(path(f"M{n(pts[0][0])} {n(pts[0][1])}" + smooth(pts), stroke="#3DB68B", width=.6 / k, extra='opacity=".35"'))
        y += step * (.55 + .8 * math.sin(j * 1.7 + seed) ** 2)
        j += 1
    return f'<g transform="translate({n(w / 2)} {n(h / 2)}) rotate({turn})">{"".join(out)}{"".join(veins)}</g>'


# ---------- Khung cắt giác ----------
def octagon(x, y, w, h, c):
    return f"M{n(x + c)} {n(y)}H{n(x + w - c)}L{n(x + w)} {n(y + c)}V{n(y + h - c)}L{n(x + w - c)} {n(y + h)}H{n(x + c)}L{n(x)} {n(y + h - c)}V{n(y + c)}Z"


def facets(x, y, w, h, c, width=1.0, depths=(0, 14, 30), inner=None):
    """Khung như mặt ngọc cắt kiểu emerald: các vòng bát giác lồng nhau, nối góc bằng nét xiên."""
    rings = [(x + d, y + d, w - 2 * d, h - 2 * d, c - d * .586) for d in depths]
    corners = lambda r: [(r[0] + r[4], r[1]), (r[0] + r[2] - r[4], r[1]), (r[0] + r[2], r[1] + r[4]), (r[0] + r[2], r[1] + r[3] - r[4]), (r[0] + r[2] - r[4], r[1] + r[3]), (r[0] + r[4], r[1] + r[3]), (r[0], r[1] + r[3] - r[4]), (r[0], r[1] + r[4])]
    ties = "".join(f"M{n(a[0])} {n(a[1])}L{n(b[0])} {n(b[1])}" for a, b in zip(corners(rings[0]), corners(rings[-1])))
    shine = []
    for i, tone in enumerate((".3", ".1", ".05", ".16", ".02", ".12", ".06", ".2")):
        a, b = corners(rings[0]), corners(rings[-1])
        p = (a[i], a[(i + 1) % 8], b[(i + 1) % 8], b[i])
        shine.append(path("M" + "L".join(f"{n(px)} {n(py)}" for px, py in p) + "Z", "#9FF0CF", extra=f'opacity="{tone}"'))
    return "".join([*shine, path(octagon(*rings[-1]), inner) if inner else "", *[path(octagon(*r), stroke="url(#gold)", width=width * (3.2 if i == 0 else 1.1)) for i, r in enumerate(rings)], path(ties, stroke="url(#gold)", width=width * 1.1)])


def jewel(x, y, w, h, c, tones=("url(#gem)", "#0E7453", "url(#gem)", "#16976B"), step=.1):
    """Viên lục bảo nhiều mặt cắt."""
    cells = []
    for i, d in enumerate((0, step, step * 2, step * 3)):
        cells.append(path(octagon(x + w * d, y + w * d, w - 2 * w * d, h - 2 * w * d, max(1, c - w * d * .586)), tones[i], "#BDF5DB", .8))
    return "".join([path(octagon(x - w * step / 2, y - w * step / 2, w * (1 + step), h + w * step, c * 1.05), "url(#gold)"), *cells, "" if step < .1 else path(f"M{n(x + w * .3)} {n(y + w * .3)}L{n(x + w * .62)} {n(y + w * .3)}L{n(x + w * .36)} {n(y + h * .62)}H{n(x + w * .3)}Z", "#FFFFFF", extra='opacity=".4"')])


def cascade():
    """Cành lan lớn đổ từ góc trên phải, lượn qua giữa khung."""
    return spray((430, 6), (300, -20), (150, 70), (176, 356), [(.1, -4, 46, 1.02, -10, "bloom"), (.3, -6, -14, .9, 12, "side"), (.4, 46, 46, .98, -12, "bloom"), (.56, -42, 10, .9, -14, "bloom"), (.68, 44, 34, .8, 14, "side"), (.79, -26, 22, .68, -10, "bloom")], [(.88, 18, 10, 1.15, -28), (.94, -14, 14, .95, 20), (1, 3, 12, .72, 4)], .9)


def corner():
    """Cụm lan ở góc dưới trái."""
    return blade(20, 462, .84, 40) + blade(2, 452, .8, 76) + blade(-4, 440, .7, 8) + spray((-40, 448), (20, 446), (70, 410), (64, 300), [(.2, 26, 2, .94, 10, "bloom"), (.56, 54, 16, .74, -14, "side"), (.72, -50, -2, .6, 12, "side")], [(.84, 12, -12, .95, 190), (1, -2, -12, .7, 176)], .8)


def defs(extra=""):
    return f'<defs>{DEFS}<radialGradient id="well">{stops((0, "#157258"), (.55, "#0A4434"), (1, NIGHT))}</radialGradient>{glow("sun", "#FFE9B0", .34)}{extra}</defs>'


def scene():
    """Cả cảnh rộng 390: khung ngọc ở giữa, lan đổ từ góc trên phải, cụm nhỏ ở góc dưới trái."""
    return "".join([facets(44, 40, 302, 384, 78, 1, (0, 15, 34), "url(#well)"), circle(195, 232, 180, "url(#sun)"), blade(392, 20, .9, 214), blade(372, -6, .8, 176), cascade(), corner()])


def sill():
    """Mép dưới của ảnh cưới: đá cắt vát hai góc như đáy viên ngọc, viền vàng ba nét."""
    line = lambda d, w: path(f"M-4 {402 + d}H0L58 {450 + d}H332L390 {402 + d}H394", stroke="url(#gold)", width=w)
    face = lambda a, b, tone: path(f"M0 {402 + a}L58 {450 + a}H332L390 {402 + a}V{402 + b}L332 {450 + b}H58L0 {402 + b}Z", "#9FF0CF", extra=f'opacity="{tone}"')
    return "".join([face(0, 9, ".28"), face(9, 21, ".12"), line(0, 3.4), line(9, 1.1), line(21, 1.1), path("M58 450V471M332 450V471", stroke="url(#gold)", width=1.1)])


# ---------- Ảnh mẫu ----------
def wall(tones=None):
    return malachite(W, H, 36, **({"tones": tones} if tones else {}))


def big(items, s=W / 390):
    return group(items, 0, 0, s)


def photo_1(couple):
    """Cô dâu chú rể trước khung ngọc, lan rủ hai góc."""
    return [defs(), wall(), facets(130, 70, 540, 830, 130, 1.7, (0, 26, 58), "url(#well)"), circle(400, 440, 330, "url(#sun)"), ellipse(400, 902, 200, 20, "#01120D", 'opacity=".55"'), couple, big([blade(392, 20, .9, 214), blade(372, -6, .8, 176), spray((430, 6), (360, -10), (330, 60), (344, 210), [(.1, -4, 46, .96, -10, "bloom"), (.34, -30, 18, .84, 12, "side"), (.5, 22, 44, .86, -12, "bloom"), (.74, -12, 30, .66, 14, "side")], [(.92, 14, 20, 1, -20), (1, -4, 20, .76, 8)], .86)]), group([corner()], -6, 36, 2.05)]


def photo_2():
    """Nhẫn ngọc lục bảo trong hộp nhung cắt giác."""
    band = lambda w, c: path("M316 540C226 850 574 850 484 540", stroke=c, width=w)
    side = "".join(group([path("M0 -30L26 -8L16 24H-16L-26 -8Z", "#F4FFFA", "url(#gold)", 2.5), path("M-26 -8H26M0 -30L-9 -8L0 24L9 -8Z", stroke="#A9CDBF", width=1.6)], x, 470, 1.25, t) for x, t in ((266, -10), (534, 10)))
    return [defs(), wall(), ellipse(400, 900, 330, 46, "#01120D", 'opacity=".6" filter="url(#soft)"'), path(octagon(96, 150, 608, 740, 120), "#04211A"), facets(96, 150, 608, 740, 120, 2, (0, 24, 60), IVORY), ellipse(400, 786, 150, 24, "#8A7B50", 'opacity=".35" filter="url(#soft)"'), band(30, "#9A6B22"), band(24, "url(#gold)"), side, jewel(302, 340, 196, 236, 56), *[circle(x, y, 9, "#FFF1C9", 'stroke="#B07F2D" stroke-width="2"') for x in (330, 470) for y in (338, 578)], big([corner()], 2.05), group([use("side", 0, 0, 1, 14, -1)], 690, 214, 1.5), group([use("bud", 0, 0)], 600, 128, 1.9, -60)]


def photo_3():
    """Hai ly champagne trên bàn đá, cành lan phía sau."""
    def glass(x, turn):
        cup = "M-62 -250C-66 -120 -44 -60 0 -52C44 -60 66 -120 62 -250Z"
        dots = "".join(circle(a, b, r, "#FFF8DC", 'opacity=".9"') for a, b, r in ((-22, -96, 4), (6, -128, 3), (-10, -160, 4.5), (22, -172, 3), (-30, -184, 3), (10, -84, 3), (30, -130, 3.5), (-4, -196, 3)))
        return group([path("M0 -54V96", stroke="#DFF3EA", width=9), path("M0 -54V96", stroke="url(#gold)", width=3), ellipse(0, 100, 62, 12, "#DFF3EA", 'opacity=".85" stroke="url(#gold)" stroke-width="3"'), path(cup, "#E9FBF3", extra='opacity=".22"'), path("M-64 -206C-64 -110 -42 -64 0 -58C42 -64 64 -110 64 -206Z", "url(#wine)"), dots, ellipse(0, -206, 64, 9, "#FFF3C4"), path(cup, stroke="#F2FFFA", width=3.5), ellipse(0, -250, 62, 9, "none", 'stroke="url(#gold)" stroke-width="4"'), path("M-44 -226C-46 -150 -38 -104 -22 -82", stroke="#FFFFFF", width=7, extra='opacity=".65"')], x, 764, 1.5, turn)
    wine = f'<linearGradient id="wine" x2="0" y2="1">{stops((0, "#FBE6A2"), (1, "#DDA63F"))}</linearGradient>'
    return [defs(wine), rect(0, 0, W, H, "url(#well)"), facets(110, 60, 580, 720, 140, 1.8, (0, 26, 60)), circle(400, 430, 360, "url(#sun)"), f'<clipPath id="table"><path d="M0 860H800V1000H0Z"/></clipPath><g clip-path="url(#table)">{wall()}</g>', rect(0, 854, W, 8, "url(#gold)"), big([blade(392, 20, .9, 214), cascade()]), *[ellipse(x, 918, 130, 14, "#01120D", 'opacity=".5"') for x in (420, 590)], glass(412, -5), glass(588, 6), group([corner()], -16, 88, 2.05)]


def emerald_scenes(garden_couple):
    return {"luc-bao": (lambda: photo_1(recolor(garden_couple(), BLACK_TIE)), photo_2, photo_3)}
