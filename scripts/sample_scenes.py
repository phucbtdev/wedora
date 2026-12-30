"""Ảnh mẫu của ba mẫu Gạch Bông, Sóng Biển và Giấy Trắng. Chạy qua draw-sample-photos.py."""
import math
import random

from drawing import H, W, bougainvillea, circle, curve, ellipse, flower, glow, group, gull, leaf, n, palm, path, recolor, rect, rose, shade, sprig, tile, tiles, wave

# ---------- Gạch Bông ----------
TEAL, TEAL_DEEP, OCHRE, WALL, BRICK, PAPER, FUCHSIA, PINK, LEAF, LEAF_LIGHT = "#1F5350", "#143B39", "#D9A441", "#EFC777", "#A9472C", "#FAF0DC", "#C2356B", "#E0688F", "#3F6B45", "#6F9A5B"
GREENS = (LEAF, LEAF_LIGHT)
FLOOR = tile("gach", PAPER, TEAL, BRICK, OCHRE)


def shutter(x, y, w, h, hinge):
    """Cánh cửa lá sách."""
    slats = "".join(rect(x + 14, y + 18 + i * 22, w - 28, 13, TEAL_DEEP, 3) for i in range(int((h - 30) / 22)))
    return rect(x, y, w, h, TEAL, 4) + slats + rect(hinge, y + h * .5 - 14, 7, 28, OCHRE, 3)


def cluster(cx, cy, spread, count, seed, size=22):
    random.seed(seed)
    return [(cx + random.gauss(0, spread), cy + random.gauss(0, spread * .55), size * random.uniform(.75, 1.2)) for _ in range(count)]


def gach_bong_1(couple):
    people = recolor(couple, {"#4D0910": TEAL, "#35060B": TEAL_DEEP, "#6B1018": TEAL_DEEP, "#A5161D": BRICK, "#7E0D14": BRICK})
    return [
        f'<defs>{FLOOR}{glow("sun", "#FFF1C9", .9)}{shade("wall", "#F2CF86", WALL)}</defs>', rect(0, 0, W, H, "url(#wall)"),
        path("M170 860V400C170 260 270 170 400 170S630 260 630 400V860Z", PAPER), path("M200 860V400C200 280 290 200 400 200S600 280 600 400V860Z", "#F6DFA6"), circle(400, 420, 190, "url(#sun)"),
        path("M200 400H600M400 200V400M400 400L262 262M400 400L538 262", stroke=PAPER, width=12),
        shutter(28, 330, 132, 530, 146), shutter(640, 330, 132, 530, 647),
        tiles("gach", 0, 860, 100, 8, 2, "#D8C39A"), rect(0, 850, W, 14, BRICK),
        f'<g transform="translate(-18 150) scale(2.14)">{people}</g>',
        rect(0, 926, W, 16, BRICK), tiles("gach", 0, 942, 100, 8, 1, "#D8C39A"),
        bougainvillea(cluster(90, 110, 74, 30, 2, 27) + cluster(710, 120, 74, 30, 5, 27) + cluster(260, 90, 60, 14, 8, 23) + cluster(560, 80, 60, 14, 11, 23), (FUCHSIA, PINK), "#8F2350", GREENS),
    ]


def gach_bong_2():
    cage = [path("M0 -190V-128", stroke=TEAL_DEEP, width=5), circle(0, -196, 9, OCHRE), *[path(f"M{x} 80V-20C{x} -80 {x * .4:.0f} -124 0 -128", stroke=OCHRE, width=4) for x in range(-78, 79, 26)], path("M-78 -20H78M-78 30H78", stroke=OCHRE, width=4), rect(-88, 78, 176, 18, BRICK, 8),
            path("M-46 52H46", stroke=TEAL_DEEP, width=6), *[group([path("M0 0C-6 -30 26 -46 42 -24C54 -22 58 -16 62 -12L46 -10C42 10 18 14 0 0L-34 16Z", c), circle(42, -20, 3, TEAL_DEEP)], x, 46, .62 * f if f > 0 else .62) for x, c, f in [(-30, BRICK, 1), (14, TEAL, 1)]]]
    pots = "".join(path(f"M{x - 46} 806H{x + 46}L{x + 34} 890H{x - 34}Z", BRICK) + rect(x - 52, 794, 104, 20, "#C25B3A", 6) for x in (300, 420, 540))
    plants = "".join(leaf(x, 800, 150, t, GREENS[i % 2]) for x in (300, 540) for i, t in enumerate((-58, -34, -12, 12, 34, 58))) + bougainvillea(cluster(420, 748, 38, 16, 21, 24), (FUCHSIA, PINK), "#8F2350", GREENS)
    return [
        f'<defs>{FLOOR}{shade("wall", "#F2CF86", "#E9BC64")}{shade("dusk", "#F8E3B0", "#F0B98A")}</defs>', rect(0, 0, W, H, "url(#wall)"),
        rect(232, 168, 336, 640, PAPER, 6), rect(254, 190, 292, 600, "url(#dusk)"), circle(400, 600, 92, "#F6CE73"), path("M254 660C320 610 380 640 420 650S510 620 546 640V790H254Z", LEAF_LIGHT), path("M254 710C330 680 440 700 546 690V790H254Z", LEAF),
        path("M400 190V790M254 380H546", stroke=PAPER, width=12), shutter(60, 178, 160, 620, 206), shutter(580, 178, 160, 620, 587),
        rect(210, 800, 380, 26, PAPER, 6), group(cage, 400, 392, .96), pots, plants,
        rect(0, 892, W, 14, BRICK), tiles("gach", 0, 906, 100, 8, 1, "#D8C39A"),
        bougainvillea(cluster(80, 70, 80, 30, 31, 27) + cluster(300, 62, 90, 24, 34, 25) + cluster(660, 74, 90, 34, 37, 27), (FUCHSIA, PINK), "#8F2350", GREENS),
    ]


def lotus(x, y, s, turn=0):
    outer = "".join(path("M0 0C-40 -40 -34 -100 0 -136C34 -100 40 -40 0 0Z", c, "#C98A93", 2, f'transform="rotate({t})"') for t, c in [(-78, "#F3BFC4"), (78, "#F3BFC4"), (-52, "#F8D3D3"), (52, "#F8D3D3"), (-26, "#FBE4E0"), (26, "#FBE4E0"), (0, "#FFF4EE")])
    return group([outer, path("M-26 0C-22 -26 22 -26 26 0C16 14 -16 14 -26 0Z", OCHRE)], x, y, s, turn)


def gach_bong_3():
    rings = "".join(circle(x, 706, 40, "none", f'stroke="{c}" stroke-width="11"') for x, c in ((372, OCHRE), (428, "#C98A1B")))
    pads = "".join(group([circle(0, 0, 128, c), path("M0 0L-26 -130H26Z", TEAL), *[path(f"M0 0L{n(118 * math.sin(math.radians(a)))} {n(-118 * math.cos(math.radians(a)))}", stroke=LEAF, width=3) for a in range(40, 330, 32)]], x, y, 1, t) for x, y, t, c in [(260, 430, -70, LEAF_LIGHT), (548, 446, 80, LEAF_LIGHT), (400, 330, 10, "#8DAE6F")])
    tea = "".join(circle(x, y, 66, PAPER, f'stroke="{TEAL}" stroke-width="7"') + circle(x, y, 44, "#B5651D") + path(f"M{x - 24} {y - 14}a28 28 0 0 1 24 -14", stroke="#E9B98A", width=6) for x, y in ((664, 806), (130, 800)))
    return [
        f'<defs>{FLOOR}</defs>', tiles("gach", 0, 0, 200, 4, 5, "#D8C39A"),
        circle(412, 522, 330, TEAL_DEEP, 'opacity=".28"'), circle(400, 510, 330, TEAL), circle(400, 510, 306, "none", f'stroke="{OCHRE}" stroke-width="6"'), circle(400, 510, 286, "none", f'stroke="{OCHRE}" stroke-width="2"'),
        pads, lotus(400, 560, 1.5), lotus(272, 560, 1, -34), lotus(536, 566, 1, 34), rings, tea,
        bougainvillea(cluster(720, 110, 60, 20, 41, 30) + cluster(70, 930, 54, 14, 43, 30), (FUCHSIA, PINK), "#8F2350", GREENS),
    ]


# ---------- Sóng Biển ----------
SEA, SEA_MID, SEA_LIGHT, FOAM, SAND, SAND_DARK, SUNSET, SHELL, SUN = "#0E4A5A", "#1C7384", "#5DB0B5", "#E9F7F4", "#F7E3C0", "#E8C994", "#FF9E80", "#FBD0BD", "#FFE3A3"
SKY = shade("sky", "#FFC7A8", "#FFF0D2")


def song_bien_1(couple):
    people = recolor(couple, {"#C9B48C": "#D8C7A3", "#E6D3AB": "#FFFFFF", "#DCC79B": "#F1ECE0", "#3F6B45": SEA_MID, "#E8705A": "#F27A63"})
    random.seed(12)
    glints = "".join(rect(400 + random.gauss(0, 90), y, random.uniform(30, 110), 5, SUN, 2.5, 'opacity=".8"') for y in range(566, 700, 13))
    return [
        f'<defs>{SKY}{glow("sun", "#FFF6D8", .95)}</defs>', rect(0, 0, W, H, "url(#sky)"), circle(400, 540, 360, "url(#sun)"), circle(400, 520, 132, SUNSET),
        rect(0, 548, W, 200, SEA_LIGHT), rect(0, 548, W, 4, FOAM), wave(610, 10, 220, "#3E979F"), wave(668, 12, 260, SEA_MID, 90), glints,
        wave(730, 26, 520, FOAM, 60), wave(752, 26, 520, SAND, 40), wave(900, 20, 700, SAND_DARK, 200),
        ellipse(410, 896, 210, 18, "#CFA96C", 'opacity=".5"'), people,
        *[ellipse(x, y, 9, 15, "#D9B47A", f'transform="rotate({t} {x} {y})"') for x, y, t in [(330, 930, 10), (356, 944, 10), (330, 966, 8), (470, 934, -8), (446, 950, -8), (474, 970, -8)]],
        palm(712, 300, 1.45, "#7A4F35", SEA), palm(792, 380, 1.1, "#7A4F35", SEA_MID),
        gull(190, 210, 1.3, SEA), gull(270, 160, .9, SEA), gull(120, 290, .8, SEA),
    ]


def song_bien_2():
    sail = [path("M8 -330C130 -230 170 -110 176 -20H8Z", "#FFFDF6"), path("M-10 -290C-70 -200 -112 -100 -120 -20H-10Z", SHELL), path("M8 -120C70 -124 130 -120 168 -84", stroke=SUNSET, width=9), path("M8 -72C70 -76 130 -70 174 -40", stroke=SUNSET, width=9), rect(-5, -350, 10, 350, "#7A4F35", 4),
            path("M-190 0H210C196 62 150 92 100 92H-104C-150 92 -178 52 -190 0Z", "#FFFDF6"), path("M-182 26H204C196 44 186 56 174 66H-160C-170 54 -178 40 -182 26Z", SUNSET), path("M0 -350C-24 -366 -50 -340 -74 -356L-72 -326C-48 -312 -24 -338 0 -322Z", "#F27A63")]
    heart = path("M400 330C346 270 268 300 268 366C268 430 350 474 400 516C450 474 532 430 532 366C532 300 454 270 400 330Z", "#FFFFFF", extra='opacity=".45"')
    return [
        f'<defs>{shade("sky", "#BFE3E4", "#FFE9CF")}{glow("sun", "#FFF6D8", .95)}</defs>', rect(0, 0, W, H, "url(#sky)"), circle(590, 330, 260, "url(#sun)"), circle(590, 330, 86, SUN), heart,
        *[group([ellipse(0, 0, 90, 26, "#FFFFFF"), ellipse(-30, -18, 46, 30, "#FFFFFF"), ellipse(26, -24, 54, 36, "#FFFFFF")], x, y, s) for x, y, s in [(140, 180, 1), (690, 150, .8), (90, 420, .6)]],
        path("M0 640C80 560 170 570 230 640Z", "#7FB7A6"), path("M560 640C640 590 740 580 800 610V640Z", "#97C6B4"), rect(0, 636, W, 200, SEA_LIGHT),
        wave(690, 14, 240, "#3E979F"), group(sail, 390, 700, 1.05, -3), wave(780, 22, 300, SEA_MID, 80), wave(850, 24, 340, "#155E6E", 20), wave(926, 24, 380, SEA, 150),
        *[path(f"M{x} {y}q20 -12 40 0t40 0", stroke=FOAM, width=5) for x, y in [(120, 740), (620, 736), (250, 826), (560, 836), (90, 900), (680, 902), (380, 950)]],
        gull(210, 300, 1.2, SEA), gull(300, 240, .8, SEA), gull(660, 470, .7, SEA),
    ]


def shell(x, y, s, turn, color, line):
    ribs = "".join(path(f"M0 0L{n(86 * math.sin(math.radians(a)))} {n(-94 * math.cos(math.radians(a)))}", stroke=line, width=5) for a in (-44, -22, 0, 22, 44))
    return group([path("M-16 6C-70 -20 -96 -60 -78 -84C-60 -110 -40 -92 -34 -104C-20 -122 20 -122 34 -104C40 -92 60 -110 78 -84C96 -60 70 -20 16 6Z", color), ribs, path("M-24 -2H24L16 18H-16Z", line)], x, y, s, turn)


def starfish(x, y, s, turn, color, dot):
    pts = "".join(f"{'M' if i == 0 else 'L'}{n((92 if i % 2 == 0 else 38) * math.sin(math.radians(36 * i)))} {n(-(92 if i % 2 == 0 else 38) * math.cos(math.radians(36 * i)))}" for i in range(10))
    return group([path(pts + "Z", color, color, 22), *[circle(r * math.sin(math.radians(72 * i)), -r * math.cos(math.radians(72 * i)), 5, dot) for i in range(5) for r in (24, 46, 68)], circle(0, 0, 6, dot)], x, y, s, turn)


def song_bien_3():
    random.seed(6)
    grains = "".join(circle(random.uniform(0, 800), random.uniform(330, 1000), random.uniform(1.5, 4), "#D9B47A") for _ in range(150))
    heart = "M400 560C330 470 214 512 214 610C214 706 336 772 400 840C464 772 586 706 586 610C586 512 470 470 400 560Z"
    rings = circle(366, 660, 52, "none", f'stroke="#D9A441" stroke-width="15"') + circle(434, 660, 52, "none", f'stroke="#F0C05C" stroke-width="15"') + path("M434 594l-20 -22l10 -14h20l10 14z", FOAM, SEA_LIGHT, 4) + path("M400 624a52 52 0 0 1 16 24", stroke="#D9A441", width=15)
    return [
        rect(0, 0, W, H, SAND), grains,
        group([wave(700, 34, 520, "#EBCF9C"), wave(724, 34, 520, FOAM, 20), wave(752, 30, 500, "#A9DAD8", 60), wave(806, 30, 540, SEA_LIGHT, 10), wave(880, 30, 480, "#3E979F", 120), wave(950, 30, 520, SEA_MID, 30)], 800, 1000, 1, 180),
        path(heart, stroke="#D9B47A", width=26), path(heart, stroke="#CFA96C", width=10), rings,
        shell(150, 470, 1.15, -24, SHELL, SUNSET), shell(668, 850, 1.3, 20, "#FFFDF6", SAND_DARK), starfish(676, 470, 1, 16, "#F27A63", "#FFC7A8"), starfish(130, 880, .8, -12, SUNSET, "#FFE3D5"),
        shell(540, 930, .6, -50, SUNSET, "#F27A63"), shell(286, 930, .5, 30, "#FFFDF6", SAND_DARK),
    ]


# ---------- Giấy Trắng ----------
SHEET, STONE, INK, BLUSH, CLAY, SOFT = "#FAF7F2", "#EAE4DA", "#2B2826", "#EBCFC0", "#C79C86", "#D9D1C4"


def giay_trang_1(couple):
    people = recolor(couple, {"#1B0509": "#3A3633", "#120306": INK, "#1A0A0C": INK, "#FBEDE8": "#FFFFFF", "#F6D9D3": "#EFE9E0", "#E3A79C": BLUSH, "#3A1712": "#4A3A33", "#F6CE73": "#FFFFFF"})
    return [
        rect(0, 0, W, H, STONE), path("M150 926V420C150 270 262 160 400 160S650 270 650 420V926Z", SHEET), path("M126 926V420C126 254 246 136 400 136S674 254 674 420V926", stroke=INK, width=3),
        rect(0, 926, W, 74, SOFT), ellipse(400, 938, 290, 16, "#B9AFA1", 'opacity=".6"'), people,
        sprig(curve((40, 926), (20, 640), (92, 420), 8), 92, INK, 3), sprig(curve((760, 926), (790, 660), (712, 470), 7), 86, INK, 3),
    ]


def giay_trang_2():
    vase = [path("M-70 -170C-60 -120 -128 -70 -128 30C-128 130 -70 170 0 170S128 130 128 30C128 -70 60 -120 70 -170Z", "#FFFFFF", INK, 4), path("M64 -160C62 -116 128 -66 128 30C128 130 70 170 10 170C80 120 90 -40 64 -160Z", STONE), ellipse(0, -170, 70, 13, SOFT, f'stroke="{INK}" stroke-width="4"')]
    twigs = "".join(sprig(curve((400, 590), mid, end, k), size, INK, 3, fill) for mid, end, k, size, fill in [((400, 420), (180, 220), 8, 88, "none"), ((410, 380), (610, 190), 8, 88, "none"), ((400, 330), (396, 110), 7, 92, "none"), ((330, 500), (130, 430), 6, 74, "none"), ((480, 500), (690, 420), 6, 74, "none")])
    blooms = "".join(flower(x, y, r, c, CLAY, t, 6) for x, y, r, c, t in [(338, 420, 50, BLUSH, 10), (470, 400, 58, "#FFFFFF", 20), (404, 494, 54, BLUSH, 40), (520, 510, 38, "#FFFFFF", 0), (290, 522, 38, "#FFFFFF", 30)])
    return [
        rect(0, 0, W, H, SHEET), path("M0 0H290L577 830H0Z", "#F3EDE3"), circle(400, 400, 300, "#F3E1D6"), rect(0, 830, W, 170, STONE), rect(0, 830, W, 3, INK),
        ellipse(500, 868, 230, 16, "#CFC5B6"), twigs, blooms, group(vase, 400, 710, 1),
    ]


def giay_trang_3():
    ring = lambda x, c: circle(x, 640, 66, "none", f'stroke="{INK}" stroke-width="19"') + circle(x, 640, 66, "none", f'stroke="{c}" stroke-width="13"')
    ribbon = path("M-20 700C160 620 240 780 400 706S640 610 820 716", stroke=BLUSH, width=46) + path("M-20 700C160 620 240 780 400 706S640 610 820 716", stroke=CLAY, width=2)
    card = [rect(-190, -260, 380, 520, "#FFFFFF", 4, f'stroke="{INK}" stroke-width="3"'), rect(-166, -236, 332, 472, "none", 2, f'stroke="{CLAY}" stroke-width="2"'), sprig(curve((-86, -40), (-40, -150), (70, -170), 6), 52, INK, 2.5), path("M-90 40H90M-60 76H60M-110 -4H110", stroke=SOFT, width=9)]
    envelope = [rect(-250, -170, 500, 340, BLUSH, 6, f'stroke="{INK}" stroke-width="3"'), path("M-250 -164L0 40L250 -164", "#F3DFD4", INK, 3)]
    return [
        rect(0, 0, W, H, STONE), path("M520 0H800V1000H260Z", "#F1ECE3"), group(envelope, 470, 330, 1, 12), group(card, 330, 420, 1, -8), ribbon, ring(362, "#E2C27C"), ring(446, "#F0DDB0"), path("M404 588a66 66 0 0 1 22 40", stroke="#E2C27C", width=13),
        sprig(curve((760, 1010), (640, 900), (500, 890), 7), 86, INK, 3), sprig(curve((30, 1010), (90, 900), (230, 850), 6), 80, INK, 3), rose(640, 850, 44, CLAY, BLUSH, SHEET), rose(150, 872, 36, SOFT, "#FFFFFF", BLUSH),
    ]


def more_scenes(ao_dai, evening, garden):
    """Ba cặp đôi đã vẽ ở các mẫu khác, đổi màu áo cho hợp mẫu này."""
    return {
        "gach-bong": (lambda: gach_bong_1(ao_dai()), gach_bong_2, gach_bong_3),
        "song-bien": (lambda: song_bien_1(garden()), song_bien_2, song_bien_3),
        "giay-trang": (lambda: giay_trang_1(evening()), giay_trang_2, giay_trang_3),
    }
