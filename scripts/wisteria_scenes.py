"""Tranh của mẫu Tử Đằng: giàn hoa tím rủ, xích đu dây vàng, vườn sương sớm.

Một chùm hoa có vài chục bông, nên bông và chùm chỉ vẽ một lần rồi dùng lại bằng <use>.
"""
import math

from drawing import H, W, circle, ellipse, glow, group, n, path, recolor, rect, rose, shade

WHITE, MIST, LILAC, LAVENDER, VIOLET, PLUM = "#FFFFFF", "#F7F2FE", "#E6DAF7", "#C9B3EA", "#8F6CC4", "#4B2F78"
GOLD, GOLD_DEEP, SAGE, LEAF, LEAF_DARK, BARK = "#CDAA6B", "#94703A", "#C6D8BF", "#8FB08C", "#5F8468", "#8A7386"
# Mỗi sắc: cánh cờ (nhạt), cánh thìa (đậm)
TONES = [("#FBF7FF", "#D9C6F3"), ("#EADFFB", "#B497E0"), ("#D3BDF1", "#8F6CC4"), ("#B598E0", "#6F4CA8")]


def use(name, x, y, scale=1, turn=0, flip=1):
    return f'<use href="#{name}" transform="translate({n(x)} {n(y)}) rotate({n(turn)}) scale({scale * flip:.3f} {scale:.3f})"/>'


def floret(i):
    """Bông đậu nhỏ: cánh cờ xoè phía trên, hai cánh thìa khum bên dưới."""
    light, dark = TONES[i]
    return "".join([
        f'<g id="w{i}">', path("M0 3C-13 5 -17 -5 -12 -11C-8 -15 -3 -13 0 -10C3 -13 8 -15 12 -11C17 -5 13 5 0 3Z", light, dark, .8), path("M-2.500 -7Q0 -2 2.500 -7L1.500 1H-1.500Z", "#F6E3A6"),
        path("M0 0C-8 -1 -9 8 -2 13C0 14 1 13 1 11C4 14 9 6 6 1C4 -1 2 -1 0 0Z", dark), path("M-4 3Q-5 7 -1 10", stroke=light, width=1.1, extra='opacity=".7"'), "</g>",
    ])


def raceme(name, length, width, shift=0):
    """Chùm hoa rủ: trên xoè và nhạt, càng xuống càng thon, đậm, cuối là nụ."""
    out, y, row = [], 0, 0
    while y < length:
        t = y / length
        half = width * (min(1, .55 + t * 3) if t < .15 else (1 - ((t - .15) / .85) ** 1.5 * .93))
        size = 1.12 - t * .66
        count = max(1, round(half * 2 / (17 * size)) + 1)
        for i in range(count):
            k = 0 if count == 1 else i / (count - 1) * 2 - 1
            wobble = math.sin(row * 2.3 + i * 1.7 + shift)
            tone = min(3, max(0, int(t * 3.1 + abs(k) * .5 + wobble * .55 + .1)))
            out.append(use(f"w{tone}", k * half + wobble * 2, y + abs(k) * -4 + wobble * 2.5, size, -k * 26 + wobble * 9))
        y += 12.5 * size
        row += 1
    tip = [ellipse(math.sin(i * 2) * 2.5, length + 3 + i * 6, 2.6 - i * .5, 4 - i * .6, "#6F4CA8") for i in range(4)]
    return f'<g id="{name}">{path(f"M0 -22Q3 {n(length / 2)} 0 {length + 20}", stroke=LEAF, width=2)}{"".join(tip)}{"".join(out[::-1])}</g>'


FROND = "".join([
    '<g id="frond">', path("M0 0Q6 44 0 92", stroke=LEAF_DARK, width=1.6),
    *[path("M0 0C10 -9 28 -9 38 0C28 9 10 9 0 0Z", LEAF if i % 2 else "#A9C6A2", LEAF_DARK, .6, f'transform="translate({n(3 * math.sin(i / 5 * 3))} {14 + i * 15}) rotate({a}) scale({1 - i * .07:.2f})"') for i in range(5) for a in (28, 152)],
    path("M0 0C10 -9 28 -9 38 0C28 9 10 9 0 0Z", LEAF, LEAF_DARK, .6, 'transform="translate(0 88) rotate(90) scale(.8)"'), "</g>",
])
DEFS = "".join([
    *[floret(i) for i in range(4)], raceme("long", 210, 34), raceme("mid", 150, 31, 2), raceme("short", 96, 26, 4), FROND,
    f'<linearGradient id="gilt" x2="1" y2="1"><stop stop-color="#F2DDAC"/><stop offset=".45" stop-color="{GOLD}"/><stop offset=".6" stop-color="#EFD69C"/><stop offset="1" stop-color="#AE8747"/></linearGradient>',
])


def rope(x, y0, y1, sprays=()):
    """Dây xích đu bện vàng, quấn vài nhành hoa."""
    twist = "".join(f"M{n(x - 2.2)} {n(y + 5)}L{n(x + 2.2)} {n(y)}" for y in range(int(y0), int(y1), 8))
    return "".join([path(f"M{x} {y0}V{y1}", stroke="url(#gilt-rope)", width=5), path(twist, stroke=GOLD_DEEP, width=1.1), *[group([use("frond", 0, -8, .42, t * 60), use("frond", 0, -4, .42, t * -110), use("w0", -5 * t, -4, 1.0, 20), use("w1", 6 * t, 2, .95, -20), use("w2", 0, 9, .85)], x, y) for y, t in sprays]])


ROPE = f'<linearGradient id="gilt-rope" gradientUnits="userSpaceOnUse" x1="0" x2="7" spreadMethod="reflect"><stop stop-color="#EAD09A"/><stop offset="1" stop-color="#B98F4C"/></linearGradient>'


def bouquet(x, y, s):
    """Bó hồng trắng tím đặt nằm trên ghế xích đu."""
    tail = [path(f"M-20 6Q-62 {-6 + i * 5} -112 {-4 + i * 9}", stroke=LEAF_DARK, width=2.4) for i in range(4)]
    fronds = [use("frond", 10, 2, .8, t) for t in (-150, -118, -88, -62, -178, 142)]
    blooms = [rose(px, py, r, d, m, l) for px, py, r, d, m, l in ((-20, -20, 17, "#C9B3EA", "#E6DAF7", WHITE), (14, -34, 19, "#D8CBEB", "#F3ECFC", WHITE), (48, -20, 17, "#9B7CCB", "#C6AEEA", "#E6DAF7"), (0, -4, 18, "#8F6CC4", "#B598E0", "#DCCBF5"), (32, -4, 20, "#D8CBEB", "#F3ECFC", WHITE), (62, 0, 13, "#C9B3EA", "#E6DAF7", WHITE))]
    bow = [path("M-34 2C-58 -20 -66 0 -36 6C-64 14 -56 30 -32 9Z", "#F3ECFC", LAVENDER, 1.2), path("M-34 8C-40 30 -52 44 -50 66L-42 58L-36 68C-34 44 -30 28 -30 8Z", "#E6DAF7", LAVENDER, 1.2), circle(-34, 6, 6, WHITE, f'stroke="{LAVENDER}" stroke-width="1.2"')]
    return group([*tail, *fronds, *blooms, *bow], x, y, s)


def swing(x0, x1, y, top=-10, sprays=((90, 1), (250, -1)), flowers=True):
    """Xích đu gỗ trắng treo bằng hai dây vàng."""
    mid = (x0 + x1) / 2
    seat = [path(f"M{x0 - 16} {y}H{x1 + 16}L{x1 + 22} {y + 9}H{x0 - 22}Z", WHITE, LAVENDER, 1), rect(x0 - 22, y + 9, x1 - x0 + 44, 11, LILAC, 3, f'stroke="{LAVENDER}" stroke-width="1"'), rect(x0 - 22, y + 15, x1 - x0 + 44, 1.6, GOLD)]
    ropes = [rope(x, top, y + 4, [(sy, t * side) for sy, t in sprays]) for x, side in ((x0, 1), (x1, -1))]
    knots = [path(f"M{x - 7} {y + 20}H{x + 7}L{x + 3} {y + 27}H{x - 3}Z", "url(#gilt)") + path(f"M{x} {y + 27}V{y + 48}M{x - 3} {y + 27}L{x - 5} {y + 46}M{x + 3} {y + 27}L{x + 5} {y + 46}", stroke=GOLD, width=1.8) for x in (x0, x1)]
    return "".join([*seat, *ropes, *knots, bouquet(mid - 6, y - 1, (x1 - x0) / 266) if flowers else ""])


def canopy(width, items, s=1, branch=True):
    """Giàn hoa rủ từ mép trên: (x, loại chùm, tỉ lệ), chùm phía sau mờ hơn."""
    back = [use("mid", x + width * .045, -34 * s, s * .8, 0) for x, _, _ in items]
    vine = [path(f"M{-10} {8 * s}Q{width * .2} {-10 * s} {width * .42} {6 * s}T{width + 10} {4 * s}", stroke=BARK, width=7 * s), path(f"M{-10} {2 * s}Q{width * .24} {16 * s} {width * .5} {0}T{width + 10} {12 * s}", stroke="#A48DA0", width=4 * s)] if branch else []
    fronds = [use("frond", x + (12 if i % 2 else -12) * s, 0, s * .8, (34 if i % 2 else -34) + math.sin(i * 3) * 14) for i, (x, _, _) in enumerate(items)]
    return "".join([f'<g opacity=".42">{"".join(back)}</g>', *vine, *fronds, *[use(name, x, 4 * s, k * s, math.sin(i * 5) * 3, 1 if i % 2 else -1) for i, (x, name, k) in enumerate(items)]])


def hills(y, w, h):
    """Vườn oải hương trong sương: vài lớp đồi tím rất nhạt."""
    return "".join(path(f"M0 {n(y + d)}C{n(w * .25)} {n(y + d - a)} {n(w * .4)} {n(y + d + a * .6)} {n(w * .62)} {n(y + d)}S{n(w * .9)} {n(y + d - a)} {w} {n(y + d - a * .3)}V{h}H0Z", c) for d, a, c in ((0, 26, "#F0E8FB"), (h * .04, 20, "#E4D8F6"), (h * .085, 14, "#D7C7F0")))


def stalks(xs, y, s, seed=0):
    """Khóm oải hương."""
    out = []
    for i, x in enumerate(xs):
        h, lean = (58 + 20 * math.sin(i * 2.7 + seed)) * s, math.sin(i * 1.9 + seed) * 9 * s
        out.append(path(f"M{n(x)} {n(y)}Q{n(x)} {n(y - h * .5)} {n(x + lean)} {n(y - h)}", stroke=LEAF, width=1.5 * s))
        out += [ellipse(x + lean * (1 - k * .06) + (3.4 * s if k % 2 else -3.4 * s), y - h + k * 5.4 * s, 3.9 * s, 3.2 * s, (VIOLET, "#A587D6", LAVENDER)[(i + k) % 3]) for k in range(6)] + [ellipse(x + lean, y - h - 4 * s, 2.6 * s, 4 * s, LAVENDER)]
    return "".join(out)


# ---------- Ảnh mẫu ----------
SUIT = {"#E6D3AB": "#8672AE", "#C9B48C": "#6A5792", "#DCC79B": "#7A66A3", "#E8705A": "#B598E0", "#F2A08C": "#E6DAF7", "#FFFDF6": WHITE, "#F0E6CC": "#E8DDF6"}


def photo_1(couple):
    """Lối đi dưới đường hầm tử đằng."""
    arches = []
    for depth in range(6):
        k = .26 * 1.36 ** depth
        arches.append(f'<g opacity="{min(1, .35 + depth * .13):.2f}">' + "".join(use(("long", "mid", "short")[(i + depth) % 3], 400 + math.sin(a) * 500 * k, 470 - math.cos(a) * 520 * k, k * 1.15, 0, 1 if i % 2 else -1) for i in range(13) for a in [math.radians(-78 + i * 13)]) + "</g>")
    return [
        f'<defs>{DEFS}{shade("sky", "#EFE6FB", "#FBF7FF")}{glow("sun", WHITE, 1)}{shade("path", "#FFFFFF", "#E8DDF6")}</defs>', rect(0, 0, W, H, "url(#sky)"), path("M0 1000V640Q200 600 360 590H440Q600 600 800 640V1000Z", "#DCEAD3"), path("M372 590H428L640 1000H160Z", "url(#path)"), circle(400, 500, 330, "url(#sun)"),
        *arches[:4], stalks(range(20, 260, 22), 760, 1.5), stalks(range(560, 800, 22), 760, 1.5, 3), ellipse(400, 888, 150, 16, VIOLET, 'opacity=".25"'), couple, *arches[4:], stalks(range(-10, 190, 20), 990, 2.3, 1), stalks(range(630, 830, 20), 990, 2.3, 5),
        *[use(f"w{i % 3}", x, y, 1.3, i * 50) for i, (x, y) in enumerate(((300, 930), (480, 950), (380, 976), (540, 912), (250, 972)))],
    ]


def photo_2():
    """Xích đu trong vườn."""
    return [
        f'<defs>{DEFS}{ROPE}{shade("sky", "#E9DEF9", "#FDFBFF")}{glow("sun", WHITE, 1)}</defs>', rect(0, 0, W, H, "url(#sky)"), circle(400, 520, 400, "url(#sun)"), hills(760, W, H), stalks(range(10, 800, 34), 850, 1.5), ellipse(400, 900, 210, 20, VIOLET, 'opacity=".28"'),
        group([swing(0, 266, 0, -420, ((-330, 1), (-190, -1), (-70, 1)))], 215, 700, 1.4), canopy(W, [(30, "long", 1.1), (120, "mid", 1.1), (205, "long", .9), (300, "short", 1.1), (390, "mid", .9), (480, "short", 1.1), (580, "long", .95), (680, "mid", 1.1), (770, "long", 1.15)], 1.75), stalks(range(-5, 820, 24), 1000, 1.9, 4),
    ]


def coupe(x, y, s, turn):
    """Ly sâm banh miệng rộng."""
    bubbles = [circle(-52 + (i * 37) % 104, 14 + (i * 13) % 30, 2.2 + i % 3, WHITE, 'opacity=".85"') for i in range(12)]
    return group([path("M-92 0C-90 62 -40 88 0 90C40 88 90 62 92 0Z", "#FFFFFF", extra='opacity=".55"'), path("M-88 10C-80 60 -38 82 0 84C38 82 80 60 88 10Z", "url(#wine)"), *bubbles, ellipse(0, 10, 88, 13, "#F9E7BE"), ellipse(0, 0, 92, 15, "none", 'stroke="url(#gilt)" stroke-width="4"'), path("M-92 0C-90 62 -40 88 0 90C40 88 90 62 92 0", stroke="#C9B3EA", width=2.5), path("M-70 26Q-56 60 -26 74", stroke=WHITE, width=6, extra='opacity=".9"'), path("M-6 90C-3 130 -3 200 -5 236H5C3 200 3 130 6 90Z", "#F3ECFC", LAVENDER, 1.6), ellipse(0, 240, 66, 11, "#F7F2FE", 'stroke="url(#gilt)" stroke-width="3"')], x, y, s, turn)


def photo_3():
    """Hai ly sâm banh bên chùm tử đằng."""
    return [
        f'<defs>{DEFS}{shade("sky", "#E6DAF7", "#FBF7FF")}{glow("sun", WHITE, 1)}<linearGradient id="wine" x2="0" y2="1"><stop stop-color="#F9E7BE"/><stop offset="1" stop-color="#E9C67E"/></linearGradient>{shade("cloth", "#FFFFFF", "#DCCDF3")}</defs>', rect(0, 0, W, H, "url(#sky)"), circle(400, 470, 380, "url(#sun)"),
        *[circle(x, y, r, WHITE, f'opacity="{o}"') for x, y, r, o in ((110, 420, 46, .5), (690, 380, 60, .45), (610, 520, 30, .5), (190, 560, 26, .5), (90, 640, 34, .35), (720, 620, 40, .4))],
        path("M0 790Q400 740 800 790V1000H0Z", "url(#cloth)"), *[path(f"M{x} 800Q{x + d} 900 {x + d * 1.5} 1000", stroke=LAVENDER, width=5, extra='opacity=".45"') for x, d in ((60, -20), (250, 14), (560, -12), (740, 22))], ellipse(400, 822, 210, 18, VIOLET, 'opacity=".22"'),
        coupe(296, 480, 1.36, 7), coupe(504, 480, 1.36, -7), bouquet(420, 890, 1.7), canopy(W, [(40, "long", 1), (130, "mid", 1), (220, "short", 1), (310, "short", .8), (400, "short", .7), (490, "short", .8), (580, "short", 1), (670, "mid", 1), (765, "long", 1)], 1.6),
        *[path(f"M{x} {y - r}Q{x} {y} {x + r} {y}Q{x} {y} {x} {y + r}Q{x} {y} {x - r} {y}Q{x} {y} {x} {y - r}Z", "url(#gilt)") for x, y, r in ((400, 380, 26), (346, 420, 13), (452, 424, 15))],
    ]


def wisteria_scenes(garden_couple):
    return {"tu-dang": (lambda: photo_1(recolor(garden_couple(), SUIT)), photo_2, photo_3)}
