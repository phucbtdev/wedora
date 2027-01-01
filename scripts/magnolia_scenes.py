"""Tranh của mẫu Mộc Lan: một đoá mộc lan trắng, vòng vàng và lụa champagne.

Mẫu này cố ý ít chi tiết, nên mọi thứ dồn vào cánh hoa: mỗi cánh có bóng đổ riêng và chuyển màu từ gốc ra mép.
"""
from drawing import H, W, circle, ellipse, group, n, path, recolor, rect

WHITE, IVORY, SILK, SILK_DEEP, SHADOW, INK = "#FFFFFF", "#FBF8F2", "#E9DCC4", "#CDB58B", "#7D6238", "#2E2620"
GOLD, BARK, LEAF, LEAF_DARK = "#C39A4A", "#6B5040", "#56705A", "#2F4636"

# Cánh rộng, đầu hơi nhọn, gốc ở (0 0) và ngọn ở (0 -100)
PETAL = "M0 4C-16 -6 -46 -38 -44 -68C-43 -88 -22 -98 -3 -104C2 -105 6 -102 10 -99C30 -92 45 -84 44 -62C42 -36 16 -6 0 4Z"
CURL = "M-44 -68C-43 -88 -22 -98 -3 -104C2 -105 6 -102 10 -99C-10 -94 -30 -84 -44 -60Z"
VEINS = "M0 -14C-3 -40 -2 -66 1 -88M-6 -18C-18 -38 -24 -56 -22 -76M6 -18C18 -36 24 -54 24 -72"


def petal(turn, sx=1.0, sy=1.0, tone="p1"):
    place = f'transform="rotate({turn}) scale({sx} {sy})"'
    return f"<g {place}>" + path(PETAL, SHADOW, extra='opacity=".34" filter="url(#soft)" transform="translate(3 6)"') + path(PETAL, f"url(#{tone})", "#DCCFBC", .6) + path(CURL, "#FFFFFF", extra='opacity=".75"') + path(VEINS, stroke="#DCCDB8", width=.7, extra='opacity=".7"') + "</g>"


def heart():
    """Nhị vàng xoè quanh lõi xanh non."""
    stamens = "".join(path("M0 -6C-3 -12 -2.5 -20 0 -24C2.5 -20 3 -12 0 -6Z", "url(#stamen)", "#A9823B", .4, f'transform="rotate({i * 18}) scale(1 {1 if i % 2 else .84})"') for i in range(20))
    core = "".join(ellipse(x, y, 3.4, 4.4, "#C9CB8D", 'stroke="#8C9159" stroke-width=".6"') for x, y in ((0, 5), (-6, 3), (6, 3), (-8, -3), (8, -3), (-3, -1), (3, -1), (-5, -8), (5, -8), (0, -6), (0, -13)))
    return circle(0, 2, 25, SHADOW, 'opacity=".3" filter="url(#soft)"') + stamens + core


DEFS = "".join([
    '<filter id="soft" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="5"/></filter>',
    *[f'<radialGradient id="{name}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="106"><stop offset="0" stop-color="{a}"/><stop offset=".4" stop-color="{b}"/><stop offset=".8" stop-color="{c}"/><stop offset="1" stop-color="#FFFFFF"/></radialGradient>' for name, a, b, c in (("p0", "#D9C7AC", "#EFE5D6", "#FAF6EF"), ("p1", "#E0CFB6", "#F8F2E8", "#FFFFFF"), ("p2", "#E9DBC2", "#FFFDF9", "#FFFFFF"))],
    '<linearGradient id="stamen" x2="0" y2="1"><stop stop-color="#F6DE9F"/><stop offset="1" stop-color="#C08F3C"/></linearGradient>',
    '<linearGradient id="gilt" x2="1" y2="1"><stop stop-color="#F8E8BE"/><stop offset=".28" stop-color="#C39A4A"/><stop offset=".5" stop-color="#FBEFCB"/><stop offset=".72" stop-color="#B58A3B"/><stop offset="1" stop-color="#EBD294"/></linearGradient>',
    f'<linearGradient id="leafy" x2="1" y2="0"><stop stop-color="{LEAF_DARK}"/><stop offset=".5" stop-color="{LEAF}"/><stop offset="1" stop-color="#3D5745"/></linearGradient>',
    '<linearGradient id="budding" x2="1" y2="0"><stop stop-color="#E5D8C4"/><stop offset=".45" stop-color="#FFFFFF"/><stop offset="1" stop-color="#EDE2D0"/></linearGradient>',
    '<g id="bloom">', *[petal(t, 1.04, 1.02, "p0") for t in (-98, 142, 22, 82, -38, -158)], *[petal(t, .88, .8, "p1") for t in (-68, 52, 172, 112, -8, -128)], *[petal(t, .62, .5, "p2") for t in (-100, 20, 140)], heart(), "</g>",
    '<g id="bud">', path("M0 6C-30 -6 -34 -50 -8 -92C-4 -98 2 -98 4 -92C30 -50 30 -6 0 6Z", SHADOW, extra='opacity=".3" filter="url(#soft)" transform="translate(4 6)"'), path("M0 6C-34 -8 -36 -54 -6 -96C22 -66 30 -6 0 6Z", "url(#budding)", "#DCCFBC", .7), path("M2 6C-12 -24 -8 -64 10 -92C38 -56 34 -4 2 6Z", "url(#budding)", "#DCCFBC", .7), path("M-15 -4C-12 8 12 10 16 -4C10 -14 4 -6 0 -18C-4 -6 -10 -14 -15 -4Z", BARK), "</g>",
    '<g id="leaf">', path("M0 0C-28 -26 -34 -78 2 -122C34 -80 30 -26 0 0Z", "url(#leafy)", LEAF_DARK, .6), path("M0 0C-3 -40 -2 -80 2 -114", stroke="#A9BBA3", width=1.5), path("M-1 -24C-10 -34 -16 -42 -19 -52M-1 -50C-9 -60 -13 -68 -15 -76M0 -24C9 -34 15 -42 18 -50M0 -50C9 -60 12 -66 15 -76", stroke="#8FA58B", width=.7, extra='opacity=".7"'), "</g>",
])


def use(name, x, y, s=1.0, turn=0, flip=1):
    return f'<use href="#{name}" transform="translate({n(x)} {n(y)}) rotate({n(turn)}) scale({s * flip:.3f} {s:.3f})"/>'


def silk_defs(k=1.0):
    return f'<linearGradient id="silk" x2="1" y2="1"><stop stop-color="#F3EADA"/><stop offset=".45" stop-color="{SILK}"/><stop offset="1" stop-color="#DCC9A6"/></linearGradient><filter id="fold" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="{n(16 * k)}"/></filter>'


def silk(w, h):
    """Lụa phẳng với vài nếp rộng rất mềm, không có hoa văn."""
    fold = lambda a, b, c, color, width, o: path(f"M{n(-w * .2)} {n(h * a)}C{n(w * .3)} {n(h * (a - .14))} {n(w * .5)} {n(h * b)} {n(w * 1.2)} {n(h * c)}", stroke=color, width=width * w / 390, extra=f'opacity="{o}" filter="url(#fold)"')
    return rect(0, 0, w, h, "url(#silk)") + "".join(fold(*f) for f in ((.2, .1, -.1, WHITE, 46, .8), (.36, .3, .02, SILK_DEEP, 30, .5), (.48, .44, .12, WHITE, 40, .75), (.72, .62, .34, SILK_DEEP, 34, .5), (.84, .76, .46, WHITE, 44, .7), (1.08, .96, .7, SILK_DEEP, 36, .45)))


def ring(x, y, r, width=6.0):
    """Vòng vàng dẹt, có bóng đổ nhẹ trên lụa."""
    return circle(x + r * .02, y + r * .04, r, "none", f'stroke="{SHADOW}" stroke-width="{n(width)}" opacity=".35" filter="url(#soft)"') + circle(x, y, r, "none", f'stroke="url(#gilt)" stroke-width="{n(width)}"') + circle(x, y, r - width * .5, "none", 'stroke="#9A7430" stroke-width=".6" opacity=".7"')


def spray(x, y, r):
    """Một đoá lớn, một nụ và ba chiếc lá, tựa lên vòng vàng. `r` là bán kính đoá hoa."""
    k = r / 104
    return group([path("M-20 10C40 -30 96 -76 128 -150", stroke=BARK, width=5), path("M70 -56C100 -62 122 -72 140 -90", stroke=BARK, width=3.4), use("leaf", 138, -88, .62, 62), use("leaf", -30, 40, 1.18, -142), use("leaf", 26, 52, 1.02, 148), use("bud", 128, -148, .72, 20), use("bloom", 0, 0, 1, -8)], x, y, k)


# ---------- Ảnh mẫu ----------
CHAMPAGNE = {"#E6D3AB": "#4A4038", "#C9B48C": "#2E2620", "#DCC79B": "#3B322B", "#E8705A": WHITE, "#F2A08C": "#EBD294", "#FFFDF6": WHITE, "#F0E6CC": "#EFE5D6"}


def backdrop(extra=""):
    return f"<defs>{DEFS}{silk_defs(2)}{extra}</defs>" + silk(W, H)


def photo_1(couple):
    """Cổng cưới là một chiếc vòng vàng lớn."""
    return [backdrop(), ring(400, 500, 330, 14), rect(0, 826, W, 174, IVORY), rect(0, 823, W, 4, "url(#gilt)"), ellipse(400, 902, 190, 18, INK, 'opacity=".2"'), couple, use("leaf", 96, 800, 1.1, -120), use("leaf", 196, 806, 1, 128), use("bloom", 138, 780, 1, -8), spray(606, 262, 78)]


def photo_2():
    """Một cành mộc lan trong bình."""
    vase = path("M-62 0C-40 40 -112 90 -112 170C-112 250 -60 284 0 284S112 250 112 170C112 90 40 40 62 0Z", "url(#budding)", "#D8C9B2", 1.5) + path("M-78 130C-92 180 -74 232 -40 254", stroke=WHITE, width=12, extra='opacity=".9"') + ellipse(0, 0, 62, 11, "#E4D6BF", 'stroke="url(#gilt)" stroke-width="5"')
    return [backdrop(), ring(400, 372, 270, 9), rect(0, 872, W, 128, IVORY), rect(0, 869, W, 4, "url(#gilt)"), ellipse(414, 884, 150, 12, INK, 'opacity=".18"'), path("M404 620C396 500 352 420 300 350M402 560C430 460 500 380 560 250", stroke=BARK, width=11), use("leaf", 372, 462, 1.3, 84), use("leaf", 440, 470, 1.35, -62), use("leaf", 336, 400, 1.2, -96), use("bud", 560, 252, 1.45, 16), use("bloom", 300, 330, 1.62, -12), group([vase], 400, 596)]


def photo_3():
    """Cặp nhẫn đặt trên lụa, cạnh một đoá hoa."""
    band = lambda x, y, r, turn: group([ellipse(8, 22, r, r * .84, "none", f'stroke="{SHADOW}" stroke-width="24" opacity=".4" filter="url(#fold)"'), ellipse(0, 0, r, r * .84, "none", 'stroke="#8F6B2C" stroke-width="30"'), ellipse(0, -3, r, r * .84, "none", 'stroke="url(#gilt)" stroke-width="23"'), ellipse(0, -8, r, r * .84, "none", 'stroke="#FFF6DC" stroke-width="3" opacity=".8"')], x, y, 1, turn)
    return [backdrop(), band(452, 640, 156, -14), band(560, 760, 130, 12), spray(230, 372, 168)]


def magnolia_scenes(garden_couple):
    return {"moc-lan": (lambda: photo_1(recolor(garden_couple(), CHAMPAGNE)), photo_2, photo_3)}
