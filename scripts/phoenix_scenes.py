"""Tranh của mẫu Phượng Hoàng: đôi phượng thếp vàng chầu chữ hỷ, hoa mẫu đơn trên gấm đỏ đô.

Phượng được dựng từ những chiếc lông vẽ dọc theo đường cong, nên cánh và đuôi uốn được theo từng bố cục.
"""
import math

from drawing import H, W, circle, double_joy, ellipse, glow, group, n, path, recolor, rect, shade

VELVET, WINE, NIGHT, CRIMSON, RUBY = "#6B0F1E", "#4E0914", "#35050D", "#A31C2E", "#C93A45"
GOLD, GOLD_LIGHT, GOLD_DEEP, CREAM, BLUSH = "#D9AE5C", "#F7E2AE", "#94682A", "#FBF1DD", "#F0B7A6"
JADE = "#3D6B52"


def linear(name, stops, x2=1, y2=1):
    return f'<linearGradient id="{name}" x2="{x2}" y2="{y2}">' + "".join(f'<stop offset="{o}" stop-color="{c}"/>' for o, c in stops) + "</linearGradient>"


def peony_shape():
    """Mẫu đơn nhiều lớp cánh răng cưa, viền chỉ vàng."""
    out = [ellipse(6, 12, 98, 92, NIGHT, 'opacity=".35"')]
    for ring, (r, count, fill) in enumerate(((96, 9, "p0"), (80, 8, "p1"), (62, 7, "p2"), (44, 6, "p3"), (28, 5, "p4"))):
        for i in range(count):
            w = r * .46
            petal = f"M0 0C{n(-w)} {n(-r * .3)} {n(-w * 1.25)} {n(-r * .82)} {n(-w * .62)} {n(-r * .92)}Q{n(-w * .4)} {n(-r * .84)} {n(-w * .2)} {n(-r)}Q0 {n(-r * .88)} {n(w * .22)} {n(-r * 1.01)}Q{n(w * .42)} {n(-r * .85)} {n(w * .66)} {n(-r * .92)}C{n(w * 1.25)} {n(-r * .8)} {n(w)} {n(-r * .3)} 0 0Z"
            out.append(path(petal, f"url(#{fill})", GOLD, 1.5, f'transform="rotate({n(360 / count * i + ring * 21)})"'))
    out += [circle(0, 0, 11, GOLD_DEEP)] + [circle(math.cos(a) * r, math.sin(a) * r, 2.6, GOLD_LIGHT) for r, k in ((0, 1), (6, 6), (12, 11)) for a in (math.tau * i / k for i in range(k))]
    return "".join(out)


def radial(name, r, inner, outer):
    return f'<radialGradient id="{name}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="{r}"><stop offset=".25" stop-color="{inner}"/><stop offset="1" stop-color="{outer}"/></radialGradient>'


LEAF = "M0 0C-20 -18 -30 -44 -18 -62L-10 -56L-4 -88L6 -58L18 -66C30 -44 20 -18 0 0Z"
DEFS = "".join([
    linear("gold", ((0, GOLD_LIGHT), (.35, GOLD), (.55, "#F3D895"), (1, "#A97B35"))), linear("gold2", ((0, GOLD), (1, GOLD_DEEP))), linear("silk", ((0, "#7C1424"), (.5, VELVET), (1, WINE)), 0, 1),
    radial("p0", 96, "#6A0A18", "#A31C2E"), radial("p1", 80, "#7A0E1D", "#B92A3A"), radial("p2", 62, "#8A1323", "#CD4650"), radial("p3", 44, "#9A1A2A", "#E07672"), radial("p4", 28, "#B32C39", "#F0B7A6"),
    f'<g id="peony">{peony_shape()}</g>', f'<g id="leaf">{path(LEAF, "url(#gold2)", GOLD_LIGHT, 1.2)}{path("M0 -4V-74M0 -24L-14 -44M0 -24L14 -46", stroke=WINE, width=1.6)}</g>',
])


def use(name, x, y, s, turn=0, flip=1):
    return f'<use href="#{name}" transform="translate({n(x)} {n(y)}) rotate({n(turn)}) scale({s * flip:.3f} {s:.3f})"/>'


def bouquet(blooms, leaves):
    return "".join([use("leaf", x, y, s, t) for x, y, s, t in leaves] + [use("peony", x, y, r / 96, t) for x, y, r, t in blooms])


def plume(p0, p1, p2, p3, width, eye=0, fill="url(#gold)"):
    """Một chiếc lông dài: thuôn ở gốc, nở ở ngọn, có tia lông và mắt công."""
    pts, steps = [], 22
    for k in range(steps + 1):
        t = k / steps
        u = 1 - t
        x, y = (u ** 3 * a + 3 * u * u * t * b + 3 * u * t * t * c + t ** 3 * d for a, b, c, d in zip(p0, p1, p2, p3))
        dx, dy = (3 * (u * u * (b - a) + 2 * u * t * (c - b) + t * t * (d - c)) for a, b, c, d in zip(p0, p1, p2, p3))
        size = math.hypot(dx, dy) or 1
        w = width * (.16 + .84 * t ** 1.3) * math.sqrt(max(0, 1 - t ** 9))
        pts.append((x, y, dx / size, dy / size, w))
    left = [(x - dy * w, y + dx * w) for x, y, dx, dy, w in pts]
    right = [(x + dy * w, y - dx * w) for x, y, dx, dy, w in pts]
    line = lambda ps: "L".join(f"{n(x)} {n(y)}" for x, y in ps)
    barbs = "".join(f"M{n(x)} {n(y)}L{n(x - dy * w * s * .92 + dx * w * .7)} {n(y + dx * w * s * .92 + dy * w * .7)}" for x, y, dx, dy, w in pts[4:-2] for s in (1, -1))
    out = [path(f"M{line(left)}L{line(right[::-1])}Z", fill, WINE, .8), path(barbs, stroke=WINE, width=.7, extra='opacity=".6"'), path(f"M{line([(x, y) for x, y, *_ in pts])}", stroke=WINE, width=.9)]
    if eye:
        x, y, dx, dy, _ = pts[-4]
        turn = math.degrees(math.atan2(dy, dx))
        out.append(group([ellipse(0, 0, eye * 1.25, eye, CRIMSON, f'stroke="{GOLD_LIGHT}" stroke-width="{n(eye * .22)}"'), ellipse(eye * .2, 0, eye * .55, eye * .45, GOLD_LIGHT)], x, y, 1, turn))
    return "".join(out)


def fan(x, y, a0, a1, count, r0, r1, width, bend=16, fill="url(#gold)"):
    """Cánh: lông xoè từ vai."""
    out = []
    for i in range(count):
        k = i / (count - 1)
        a, r = math.radians(a0 + (a1 - a0) * k), r0 + (r1 - r0) * math.sin(k * math.pi * .5)
        b = a - math.radians(bend)
        out.append(plume((x, y), (x + math.cos(b) * r * .35, y + math.sin(b) * r * .35), (x + math.cos(b) * r * .7, y + math.sin(b) * r * .7), (x + math.cos(a) * r, y + math.sin(a) * r), width, 0, fill))
    return "".join(out)


BODY = "M31 -99C22 -102 16 -94 18 -85C21 -72 13 -56 -3 -38C-26 -16 -30 18 -12 46C8 42 24 22 26 -4C27 -24 19 -38 27 -54C33 -66 41 -80 40 -90C39 -96 35 -99 31 -99Z"


def phoenix(tails):
    """Phượng quay đầu sang phải, vai ở gốc toạ độ. `tails` là điểm cuối và hai điểm uốn của từng lông đuôi."""
    scales = "".join(f"M{n(x - 5)} {n(y)}q5 6 10 0" for y in range(-30, 36, 9) for x in (range(-14, 24, 10) if (y // 9) % 2 else range(-9, 20, 10)) if abs(x - 2 + y * .12) < 20 - max(0, y) * .25)
    neck = "".join(f"M{n(x - 4)} {n(y)}q4 5 8 0" for x, y in ((12, -46), (20, -50), (19, -59), (26, -64), (25, -73), (32, -76)))
    return "".join([
        fan(4, -22, -62, -108, 5, 74, 104, 9, -12, "url(#gold2)"),
        *[plume((-10, 38), p1, p2, p3, w, e) for p1, p2, p3, w, e in tails],
        fan(-8, -14, -196, -98, 9, 78, 124, 11, 18),
        path(BODY, "url(#gold)", WINE, 1.2), path(scales + neck, stroke=WINE, width=1),
        fan(-6, -14, -204, -112, 7, 44, 74, 8, 16, CRIMSON), fan(-4, -13, -210, -124, 6, 26, 44, 7, 14),
        *[plume((25, -96), (18 - k * 3, -112), (8 - k * 8, -120 - k * 3), (-2 - k * 10, -118 + k * 7), 3.6, 2.4) for k in range(3)],
        path("M39 -94C46 -96 53 -92 57 -83C50 -87 45 -86 40 -84Z", GOLD_LIGHT, WINE, 1), path("M38 -82C43 -78 43 -71 39 -67C35 -71 35 -77 38 -82Z", RUBY, WINE, .8), path("M27 -90Q32 -96 38 -91Q33 -87 27 -90Z", CREAM, WINE, .8), circle(33.5, -91, 1.9, NIGHT), path("M22 -92Q31 -99 39 -92", stroke=CRIMSON, width=1.8),
    ])


def seal(x, y, r, joy=.0062):
    """Chữ hỷ trong vòng hồi văn."""
    keys = "".join(f'<path d="M-8 0V-9H6V-3H-2" fill="none" stroke="{WINE}" stroke-width="1.8" transform="rotate({n(360 / 20 * i)}) translate(0 -86)"/>' for i in range(20))
    return group([circle(0, 0, 112, "url(#halo)"), circle(0, 0, 100, "url(#gold)", f'stroke="{GOLD_DEEP}" stroke-width="1.5"'), keys, circle(0, 0, 78, CRIMSON, f'stroke="{GOLD_LIGHT}" stroke-width="2.5"'), circle(0, 0, 71, "none", f'stroke="{GOLD}" stroke-width="1"'), double_joy(0, 0, 1.12, GOLD_LIGHT, 6.4)], x, y, r / 100)


HALO = glow("halo", "#F0B45C", .55)
COINS = '<pattern id="coins" width="44" height="44" patternUnits="userSpaceOnUse"><path d="M0 22A22 22 0 0 1 22 0A22 22 0 0 1 44 22A22 22 0 0 1 22 44A22 22 0 0 1 0 22ZM0 0Q22 11 22 0M0 0Q11 22 22 22Q22 11 0 0ZM44 0Q22 11 22 22Q33 22 44 0ZM0 44Q22 33 22 22Q11 22 0 44ZM44 44Q33 22 22 22Q22 33 44 44Z" fill="none" stroke="#D9AE5C" stroke-width=".8"/></pattern>'


def mirrored(item, width):
    return item + f'<g transform="translate({n(width)} 0) scale(-1 1)">{item}</g>'


# Đuôi ôm vòng xuống dưới chữ hỷ
SWEEP = [((-46, 96), (-52, 190), (44, 214), 11, 6), ((-62, 92), (-86, 186), (4, 236), 11, 6), ((-76, 80), (-116, 166), (-44, 240), 11, 6), ((-30, 92), (-22, 160), (62, 176), 10, 5.5), ((-84, 60), (-128, 120), (-92, 206), 10, 5.5)]
# Đuôi buông thoai thoải ra phía ngoài, dùng khi phượng đậu trên mép ảnh
TRAIL = [((-40, 70), (-110, 40), (-186, 84), 11, 6), ((-44, 82), (-104, 70), (-172, 122), 11, 6), ((-30, 60), (-104, 14), (-178, 44), 10, 5.5)]
BIRDS = f'<g id="phoenix">{phoenix(SWEEP)}</g>'


def pair(x, y, s, width=390):
    return use("phoenix", x, y, s) + use("phoenix", width - x, y, s, 0, -1)


def brocade(w, h, scale=1, opacity=.3):
    return rect(0, 0, w, h, "url(#silk)") + f'<g transform="scale({scale})">{rect(0, 0, w / scale, h / scale, "url(#coins)", 0, f'opacity="{opacity}"')}</g>'


def lantern(x, y, s):
    ribs = "".join(ellipse(0, 0, rx, 50, "none", f'stroke="{GOLD}" stroke-width="1.6"') for rx in (18, 40))
    return group([path("M0 -400V-60", stroke=GOLD, width=3), circle(0, 0, 120, "url(#halo)"), ellipse(0, 0, 60, 50, CRIMSON, f'stroke="{GOLD}" stroke-width="2.5"'), ribs, double_joy(0, 0, .42, GOLD_LIGHT, 7), rect(-26, -60, 52, 13, "url(#gold)", 4), rect(-26, 47, 52, 13, "url(#gold)", 4), circle(0, 72, 8, "url(#gold)"), *[path(f"M{i * 4} 80L{i * 7} 150", stroke=GOLD if i % 2 else RUBY, width=3) for i in range(-3, 4)]], x, y, s)


# ---------- Ảnh mẫu ----------
AO_DAI = {"#4D0910": "#E4C17C", "#35060B": "#C79A4B", "#6B1018": "#F0D69C", "#A5161D": "#F0B7A6", "#FFF1DC": "#A31C2E", "#F3D3AE": "#7C1424"}


def photo_1(couple):
    ring = circle(400, 480, 338, "url(#gold)") + circle(400, 480, 322, "#7C1424") + circle(400, 480, 306, "none", f'stroke="{GOLD}" stroke-width="2"')
    return [f"<defs>{DEFS}{HALO}{COINS}{BIRDS}</defs>", brocade(W, H, 2), circle(400, 480, 470, "url(#halo)"), ring, f'<g opacity=".95">{pair(130, 236, 1.3, W)}</g>', couple,
        bouquet([(70, 930, 104, 0), (214, 968, 74, 20), (730, 930, 104, 40), (588, 968, 74, 10)], [(130, 860, 1.2, 10), (670, 860, 1.2, -10), (290, 960, 1, 60), (510, 960, 1, -60)])]


def photo_2():
    """Quạt lụa thêu phượng, tua rua và hoa mẫu đơn."""
    return [f"<defs>{DEFS}{HALO}{COINS}{BIRDS}{linear('table', ((0, '#FBF1DD'), (1, '#E9CF9E')), 0, 1)}</defs>", rect(0, 0, W, H, "url(#table)"), path("M0 700Q300 600 800 760V1000H0Z", "url(#silk)"), path("M0 700Q300 600 800 760", stroke="url(#gold)", width=6),
        group([ellipse(16, 24, 292, 292, NIGHT, 'opacity=".22"'), rect(-13, 280, 26, 300, "url(#gold2)", 13, f'stroke="{WINE}" stroke-width="1.5"'), circle(0, 0, 292, "url(#gold)"), circle(0, 0, 274, "url(#silk)"), circle(0, 0, 262, "none", f'stroke="{GOLD}" stroke-width="2"'),
            f'<g transform="translate(-253 -238) scale(1.3)">{pair(84, 168, .82)}</g>', seal(0, -60, 62), bouquet([(0, 158, 62, 0), (-84, 180, 38, 20), (84, 180, 38, 50)], [(-124, 162, .6, -60), (124, 162, .6, 60)]), circle(0, 586, 13, CRIMSON), *[path(f"M{i * 3} 596Q{i * 9} 650 {i * 7} 730", stroke=RUBY if i % 2 else CRIMSON, width=5) for i in range(-3, 4)]], 400, 390, 1, 12),
        bouquet([(96, 880, 110, 0), (236, 936, 66, 30), (716, 902, 84, 10)], [(200, 836, 1.1, 40), (30, 760, 1.1, -10), (640, 860, 1, -50), (760, 810, 1, 20)])]


def photo_3():
    """Cửa trăng nhìn ra vườn mẫu đơn, đèn lồng treo hai bên."""
    steps = "".join(rect(150 - i * 40, 800 + i * 52, 500 + i * 80, 60, c, 0, f'stroke="{GOLD}" stroke-width="2"') for i, c in enumerate(("#8A1323", "#7C1424", "#6B0F1E", "#5A0B18")))
    return [f"<defs>{DEFS}{HALO}{COINS}{BIRDS}{linear('dusk', ((0, '#F3C98B'), (.6, '#F6DDB4'), (1, '#E8A98C')), 0, 1)}<clipPath id=\"gate\"><circle cx=\"400\" cy=\"470\" r=\"300\"/></clipPath></defs>", brocade(W, H, 2), circle(400, 470, 338, "url(#gold)"), circle(400, 470, 322, CRIMSON), circle(400, 470, 308, "url(#gold)"),
        '<g clip-path="url(#gate)">', rect(0, 0, W, H, "url(#dusk)"), circle(400, 400, 110, "#FFF6DC"), path("M60 640Q220 470 380 620T740 560V900H60Z", "#D98C78", extra='opacity=".6"'), path("M60 700Q260 590 420 690T740 660V900H60Z", "#B4565A", extra='opacity=".7"'), "</g>", steps,
        bouquet([(150, 760, 92, 0), (60, 850, 80, 30), (256, 800, 54, 10), (650, 760, 92, 40), (740, 850, 80, 0), (548, 800, 54, 20)], [(180, 670, 1.1, 14), (80, 750, 1, -20), (620, 670, 1.1, -14), (720, 750, 1, 20), (300, 780, .8, 60), (500, 780, .8, -60)]), lantern(112, 250, 1.1), lantern(688, 250, 1.1)]


def phoenix_scenes(song_hy_couple):
    return {"phuong-hoang": (lambda: photo_1(group([recolor(song_hy_couple(), AO_DAI)], -4, 212, 2.07)), photo_2, photo_3)}
