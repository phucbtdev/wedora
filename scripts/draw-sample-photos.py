"""Vẽ ảnh mẫu cho album: mỗi mẫu thiệp ba tranh, ghi vào public/anh-mau/<mẫu>-<số>.svg.

Chạy từ thư mục gốc: python3 scripts/draw-sample-photos.py
Tranh vẽ chứ không phải ảnh chụp, để không ai nhầm là ảnh thật của cặp đôi.
"""
import math
import random
from pathlib import Path

W, H = 800, 1000
OUT = Path("public/anh-mau")


def n(x):
    return f"{x:.1f}".rstrip("0").rstrip(".")


def rect(x, y, w, h, fill, rx=0, extra=""):
    return f'<rect x="{n(x)}" y="{n(y)}" width="{n(w)}" height="{n(h)}" rx="{n(rx)}" fill="{fill}" {extra}/>'


def circle(x, y, r, fill, extra=""):
    return f'<circle cx="{n(x)}" cy="{n(y)}" r="{n(r)}" fill="{fill}" {extra}/>'


def ellipse(x, y, rx, ry, fill, extra=""):
    return f'<ellipse cx="{n(x)}" cy="{n(y)}" rx="{n(rx)}" ry="{n(ry)}" fill="{fill}" {extra}/>'


def path(d, fill="none", stroke=None, width=0, extra=""):
    line = f'stroke="{stroke}" stroke-width="{n(width)}" stroke-linecap="round" stroke-linejoin="round"' if stroke else ""
    return f'<path d="{d}" fill="{fill}" {line} {extra}/>'


def group(items, x=0, y=0, scale=1, rotate=0):
    return f'<g transform="translate({n(x)} {n(y)}) rotate({n(rotate)}) scale({scale:.3f})">{"".join(items)}</g>'


def flower(x, y, r, petal, heart, turn=0, petals=5):
    items = [f'<ellipse cx="0" cy="{n(-r * .62)}" rx="{n(r * .4)}" ry="{n(r * .5)}" fill="{petal}" transform="rotate({n(360 / petals * i)})"/>' for i in range(petals)]
    return group([*items, circle(0, 0, r * .26, heart)], x, y, 1, turn)


def rose(x, y, r, dark, mid, light):
    return "".join([
        circle(x, y, r, dark), circle(x - r * .12, y - r * .12, r * .76, mid),
        path(f"M{n(x - r * .5)} {n(y)}A{n(r * .5)} {n(r * .5)} 0 0 1 {n(x + r * .42)} {n(y - r * .22)}M{n(x + r * .5)} {n(y + r * .08)}A{n(r * .5)} {n(r * .5)} 0 0 1 {n(x - r * .28)} {n(y + r * .42)}", stroke=dark, width=r * .13),
        circle(x, y, r * .2, light),
    ])


def leaf(x, y, size, turn, fill):
    return path(f"M0 0C{n(size * .32)} {n(-size * .3)} {n(size * .3)} {n(-size * .75)} 0 {n(-size)}C{n(-size * .3)} {n(-size * .75)} {n(-size * .32)} {n(-size * .3)} 0 0Z", fill, extra=f'transform="translate({n(x)} {n(y)}) rotate({n(turn)})"')


def double_joy(x, y, scale, color, width=5):
    d = "M22 2V24M3 10H41M8 23H36M11 31H33V42H11ZM14 46L17 53M30 46L27 53M9 65H35V86H9ZM70 2V24M51 10H89M56 23H84M59 31H81V42H59ZM62 46L65 53M78 46L75 53M57 65H83V86H57ZM0 57H92"
    return f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{width}" transform="translate({n(x - 46 * scale)} {n(y - 44 * scale)}) scale({scale})"/>'


def glow(name, color, opacity=.55):
    return f'<radialGradient id="{name}"><stop offset="0" stop-color="{color}" stop-opacity="{opacity}"/><stop offset="1" stop-color="{color}" stop-opacity="0"/></radialGradient>'


def shade(name, top, bottom):
    return f'<linearGradient id="{name}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{top}"/><stop offset="1" stop-color="{bottom}"/></linearGradient>'


# ---------- Song Hỷ ----------
RED, DEEP, WINE, GOLD, PALE, CREAM, AMBER = "#A5161D", "#7D0F16", "#4D0910", "#E9B44C", "#F6CE73", "#FFF1DC", "#D9892B"


def lantern(x, y, s):
    ribs = "".join(ellipse(0, 0, rx, 62, "none", f'stroke="{AMBER}" stroke-width="3"') for rx in (26, 54))
    return path(f"M{n(x)} 0V{n(y - 78 * s)}", stroke=GOLD, width=3) + group([
        circle(0, 0, 150, "url(#glow)"), ellipse(0, 0, 82, 62, "#C4232B"), ribs, rect(-34, -76, 68, 16, GOLD, 4), rect(-34, 60, 68, 16, GOLD, 4),
        path("M0 76V96M-12 96V150M0 96V160M12 96V150", stroke=GOLD, width=4), circle(0, 94, 9, PALE)], x, y, s)


def song_hy_couple():
    """Lấy hai nhân vật từ tranh bìa của mẫu, bỏ vầng tròn, chữ và mây."""
    lines = Path("src/templates/song-hy/art.svg").read_text().splitlines()
    return "".join(line for line in lines[3:] if "<svg" not in line and "</svg>" not in line and "M0 330" not in line)


def song_hy_1():
    tiles = "".join(path(f"M{x} 172a26 26 0 0 0 52 0", DEEP, GOLD, 3) for x in range(-20, 820, 52))
    return [
        f'<defs>{glow("glow", PALE)}{shade("wall", "#B51C24", "#8C1219")}</defs>', rect(0, 0, W, H, "url(#wall)"),
        circle(400, 520, 338, GOLD), circle(400, 520, 312, "#FBE3AE"), circle(400, 520, 288, "none", f'stroke="{AMBER}" stroke-width="3"'),
        double_joy(400, 360, 1.7, RED),
        rect(0, 100, W, 74, DEEP), rect(0, 92, W, 12, GOLD), tiles,
        f'<g transform="translate(-28 178) scale(2.18)">{song_hy_couple()}</g>',
        lantern(104, 330, .95), lantern(696, 330, .95), lantern(222, 226, .55), lantern(578, 226, .55),
    ]


def candle(x, base, h, w=46):
    top = base - h
    return "".join([circle(x, top - 44, 120, "url(#glow)"), rect(x - w / 2, top, w, h, "#C4232B", 6), rect(x + w * .14, top, w * .36, h, RED, 6),
                    path(f"M{n(x - w * .3)} {n(base - 14)}C{n(x + w * .6)} {n(base - h * .3)} {n(x - w * .7)} {n(base - h * .5)} {n(x + w * .3)} {n(top + 26)}", stroke=GOLD, width=5),
                    path(f"M{x} {n(top)}V{n(top - 16)}", stroke=WINE, width=4),
                    path(f"M{x} {n(top - 82)}C{x + 30} {n(top - 44)} {x + 18} {n(top - 12)} {x} {n(top - 12)}C{x - 18} {n(top - 12)} {x - 30} {n(top - 44)} {x} {n(top - 82)}Z", AMBER),
                    path(f"M{x} {n(top - 54)}C{x + 14} {n(top - 32)} {x + 9} {n(top - 14)} {x} {n(top - 14)}C{x - 9} {n(top - 14)} {x - 14} {n(top - 32)} {x} {n(top - 54)}Z", CREAM),
                    path(f"M{x - 52} {base}H{x + 52}L{x + 32} {base + 26}H{x + 12}V{base + 58}H{x + 44}V{base + 74}H{x - 44}V{base + 58}H{x - 12}V{base + 26}H{x - 32}Z", GOLD)])


def cup(x, y):
    return "".join([ellipse(x, y + 66, 62, 14, "#D8A23F"), path(f"M{x - 46} {y}H{x + 46}C{x + 46} {y + 44} {x + 26} {y + 64} {x} {y + 64}S{x - 46} {y + 44} {x - 46} {y}Z", CREAM),
                    ellipse(x, y, 46, 12, "#F3D3AE"), ellipse(x, y + 2, 37, 8, "#B5651D"), circle(x, y + 32, 9, RED),
                    path(f"M{x - 12} {y - 26}c-14 -20 14 -30 0 -52M{x + 12} {y - 26}c-14 -20 14 -30 0 -52", stroke=CREAM, width=4, extra='opacity=".7"')])


def song_hy_2():
    pot = [path("M-120 -20C-190 -30 -190 80 -106 78", stroke=CREAM, width=20), path("M108 76C176 70 168 -20 206 -62L178 -66C150 -30 156 10 108 12Z", "#F3D3AE"),
           path("M-126 20C-126 -60 -70 -84 0 -84S126 -60 126 20C126 86 80 116 0 116S-126 86 -126 20Z", CREAM), path("M50 -78C100 -64 126 -40 126 20C126 86 80 116 20 116C84 90 96 -20 50 -78Z", "#F3D3AE"),
           ellipse(0, -80, 62, 15, GOLD), path("M-54 -84C-44 -118 44 -118 54 -84Z", CREAM), circle(0, -120, 15, GOLD), double_joy(-6, 18, .95, RED, 6)]
    fringe = "".join(path(f"M{x} 876v34", stroke=GOLD, width=4) for x in range(8, 800, 16))
    return [
        f'<defs>{glow("glow", PALE, .7)}{shade("wall", "#6B1018", "#8C1219")}</defs>', rect(0, 0, W, H, "url(#wall)"),
        circle(400, 300, 206, GOLD), circle(400, 300, 188, "none", f'stroke="{RED}" stroke-width="4"'), double_joy(400, 300, 2.7, RED),
        rect(0, 700, W, 300, RED), rect(0, 700, W, 14, "#C4232B"), rect(0, 862, W, 14, GOLD), fringe,
        candle(112, 668, 250), candle(688, 668, 250),
        ellipse(400, 800, 306, 52, "#6B1018"), ellipse(400, 788, 306, 50, GOLD), ellipse(400, 784, 280, 40, AMBER),
        group(pot, 392, 650, .92), cup(196, 716), cup(604, 716),
    ]


def gift_box(x, y, w, h):
    """Quả tráp sơn son có nắp vòm và nơ."""
    r = w / 2
    lid = path(f"M{n(x - r)} {n(y)}C{n(x - r)} {n(y - h * .74)} {n(x + r)} {n(y - h * .74)} {n(x + r)} {n(y)}Z", "#C4232B")
    lid_shade = path(f"M{n(x + r * .35)} {n(y - h * .5)}C{n(x + r * .8)} {n(y - h * .38)} {n(x + r)} {n(y - h * .2)} {n(x + r)} {n(y)}H{n(x + r * .55)}C{n(x + r * .6)} {n(y - h * .2)} {n(x + r * .5)} {n(y - h * .36)} {n(x + r * .35)} {n(y - h * .5)}Z", RED)
    top = y - h * .555
    bow = [path("M0 0C-30 -46 -84 -40 -74 -4C-68 22 -24 16 0 0ZM0 0C30 -46 84 -40 74 -4C68 22 24 16 0 0Z", GOLD), path("M-4 4L-40 58L-16 52L0 12L16 52L40 58L4 4Z", AMBER), circle(0, 0, 13, PALE)]
    return "".join([path(f"M{n(x - r)} {n(y)}H{n(x + r)}L{n(x + r * .86)} {n(y + h * .42)}H{n(x - r * .86)}Z", RED), path(f"M{n(x + r * .5)} {n(y)}H{n(x + r)}L{n(x + r * .86)} {n(y + h * .42)}H{n(x + r * .44)}Z", DEEP),
                    lid, lid_shade, rect(x - r - 8, y - 10, w + 16, 22, GOLD, 10), rect(x - r * .9, y + h * .4, w * .9, 16, GOLD, 8),
                    double_joy(x, y - h * .235, h / 330, PALE, 6), group(bow, x, top, w / 330)])


def song_hy_3():
    petals = "".join(ellipse(x, y, 13, 8, "#C4232B", f'transform="rotate({t} {x} {y})"') for x, y, t in [(90, 905, 20), (250, 950, -30), (420, 915, 10), (560, 958, 40), (716, 908, -15), (330, 890, 60)])
    betel = "".join(leaf(400 + 9 * i, 420, 170, i * 24, "#3F6B45" if i % 2 else "#6F9A5B") for i in (-3, -2, 2, 3, -1, 1, 0))
    nuts = "".join(ellipse(x, y, 23, 29, "#8DAE5A", 'stroke="#5C7F3B" stroke-width="3"') + circle(x, y - 25, 7, AMBER) for x, y in [(338, 404), (464, 404), (378, 372), (424, 372), (400, 414)])
    return [
        f'<defs>{shade("wall", "#FBE3AE", "#F3CB7E")}</defs>', rect(0, 0, W, H, "url(#wall)"),
        *[circle(400, 330, r, "none", f'stroke="{GOLD}" stroke-width="4"') for r in (190, 260, 330, 400, 470)],
        path("M0 0H800V84C740 150 660 150 600 84C540 150 460 150 400 84C340 150 260 150 200 84C140 150 60 150 0 84Z", RED), path("M0 84C60 150 140 150 200 84C260 150 340 150 400 84C460 150 540 150 600 84C660 150 740 150 800 84", stroke=GOLD, width=8),
        rect(0, 826, W, 174, RED), rect(0, 826, W, 14, GOLD),
        betel, nuts, gift_box(400, 566, 270, 250),
        gift_box(206, 744, 316, 300), gift_box(594, 744, 316, 300), petals,
    ]


# ---------- Rượu Vang ----------
NIGHT, VELVET, ROSE, BLUSH, IVORY, LIGHT = "#2E0812", "#4A0F1F", "#E3A79C", "#F6D9D3", "#FBEDE8", "#F6CE73"


def bulbs(y, sag, count):
    items = [path(f"M-20 {y}Q400 {y + sag * 2} 820 {y}", stroke="#8E3A4A", width=4)]
    for i in range(count):
        t = (i + .5) / count
        x, drop = -20 + 840 * t, y + 4 * sag * t * (1 - t)
        items += [circle(x, drop + 22, 46, "url(#glow)"), rect(x - 5, drop, 10, 12, "#8E3A4A", 2), circle(x, drop + 22, 12, LIGHT)]
    return "".join(items)


def ruou_vang_1():
    man = [
        path("M-104 -30C-96 -74 -60 -90 -18 -92C30 -90 52 -60 56 -10L48 250H-88Z", "#1B0509"), path("M-88 236H48L40 560H-6L-20 300L-38 560H-84Z", "#120306"), path("M-20 -92L12 -30L30 -88Z", IVORY), path("M2 -84l14 10l-14 10zM30 -84l-14 10l14 10z", ROSE),
        path("M-2 -110H26V-80Q12 -66 -2 -80Z", "#C98D6B"), ellipse(16, -146, 36, 43, "#E0A581"), path("M-24 -140C-34 -204 40 -212 52 -170C30 -176 6 -168 -4 -146L-10 -122Z", "#1A0A0C"),
    ]
    woman = [
        path("M-36 40C-26 -10 -20 -40 -22 -70H46C52 -30 46 10 48 44C76 210 190 400 236 560H-120C-80 400 -48 200 -36 40Z", IVORY), path("M48 44C76 210 190 400 236 560H110C100 380 60 200 16 60Z", BLUSH), path("M-36 40Q8 60 48 44", stroke=ROSE, width=9),
        path("M-6 60C-20 220 -60 400 -84 556M30 60C50 260 60 420 60 556", stroke=BLUSH, width=5),
        path("M-22 -66C-8 -84 34 -84 46 -66L40 -40Q12 -24 -16 -40Z", IVORY), path("M-2 -100H22V-72Q10 -60 -2 -72Z", "#DBA283"), ellipse(6, -130, 32, 39, "#F0C1A0"),
        path("M-22 -142C-16 -190 56 -186 52 -128C50 -108 40 -100 34 -98C38 -126 14 -150 -22 -142Z", "#3A1712"), circle(58, -132, 25, "#3A1712"), flower(46, -162, 18, ROSE, LIGHT, 20),
        path("M56 -140C130 -60 170 160 186 330C120 220 70 60 50 -112Z", IVORY, extra='opacity=".35"'),
    ]
    arms = [path("M322 432C376 470 430 490 494 476", stroke="#1B0509", width=36), circle(500, 474, 17, "#E0A581"), path("M448 402C404 372 366 366 324 378", stroke="#F0C1A0", width=20), circle(320, 380, 12, "#F0C1A0")]
    random.seed(4)
    stars = "".join(circle(random.uniform(0, 800), random.uniform(150, 620), random.uniform(1.5, 3.6), BLUSH, 'opacity=".6"') for _ in range(46))
    return [
        f'<defs>{glow("glow", LIGHT, .6)}{shade("sky", NIGHT, "#6E1A2E")}</defs>', rect(0, 0, W, H, "url(#sky)"), stars,
        circle(400, 470, 300, "#7C2338"), circle(400, 470, 300, "none", f'stroke="{ROSE}" stroke-width="5"'), circle(400, 470, 278, "none", 'stroke="#A24A58" stroke-width="2"'),
        ellipse(400, 938, 520, 96, "#23050D"), ellipse(400, 926, 330, 44, "#5A1526"),
        group(man, 322, 400, .98), group(woman, 470, 402, .98), *arms, bulbs(60, 60, 8), bulbs(-6, 44, 6),
    ]


def ruou_vang_2():
    def wine(tilt, x, y):
        return group([
            ellipse(0, 422, 96, 18, ROSE), path("M-7 190H7V400C7 412 40 418 60 422H-60C-40 418 -7 412 -7 400Z", BLUSH),
            path("M-104 -150C-134 60 -70 192 0 192S134 60 104 -150Z", IVORY, extra='opacity=".28"'),
            path("M-118 -20C-122 104 -62 180 0 180S122 104 118 -20Z", "#A3203F"), ellipse(0, -20, 118, 20, "#C6405E"),
            path("M-104 -150C-134 60 -70 192 0 192S134 60 104 -150", stroke=IVORY, width=6), ellipse(0, -150, 104, 17, "none", f'stroke="{IVORY}" stroke-width="6"'),
            path("M-88 -110C-104 0 -88 80 -58 124", stroke="#FFFFFF", width=9, extra='opacity=".6"'),
        ], x, y, 1, tilt)
    random.seed(9)
    bokeh = "".join(circle(random.uniform(0, 800), random.uniform(0, 640), random.uniform(18, 62), random.choice([LIGHT, ROSE, "#C6405E"]), f'opacity="{random.uniform(.1, .3):.2f}"') for _ in range(34))
    sparks = "".join(path(f"M{n(400 + math.cos(a) * 34)} {n(236 + math.sin(a) * 34)}L{n(400 + math.cos(a) * r)} {n(236 + math.sin(a) * r)}", stroke=LIGHT, width=6) for a, r in [(math.radians(d), 92 if i % 2 else 66) for i, d in enumerate(range(200, 350, 20))])
    roses = "".join(leaf(x, y, 96, t, "#3E5A41") for x, y, t in [(70, 900, -60), (190, 880, 30), (620, 884, -30), (742, 900, 56), (250, 940, 80), (560, 944, -80)]) + "".join(rose(x, y, r, "#7A1830", "#B03A55", ROSE) for x, y, r in [(60, 940, 62), (742, 940, 62)]) + "".join(rose(x, y, r, "#C98579", BLUSH, IVORY) for x, y, r in [(160, 960, 50), (640, 960, 50)])
    return [
        f'<defs>{glow("glow", LIGHT, .5)}{shade("sky", "#3A0B18", "#7C2338")}</defs>', rect(0, 0, W, H, "url(#sky)"), bokeh, circle(400, 260, 300, "url(#glow)"),
        rect(0, 850, W, 150, NIGHT), rect(0, 850, W, 6, "#8E3A4A"),
        wine(13, 258, 440), wine(-13, 542, 440), sparks, roses,
    ]


def ruou_vang_3():
    def tier(y, w, h):
        x = 400 - w / 2
        pearls = "".join(circle(x + 10 + (w - 20) * i / round(w / 24), y + h - 6, 8, ROSE) for i in range(round(w / 24) + 1))
        swag = "".join(path(f"M{n(x + w * i / 4)} {y + 26}q{n(w / 8)} 44 {n(w / 4)} 0", stroke=LIGHT, width=5) for i in range(4))
        return "".join([rect(x, y, w, h, IVORY, 12), rect(x + w * .72, y, w * .28, h, BLUSH, 12), swag, pearls])
    drape = lambda flip: group([path("M0 0H250C240 200 150 330 20 420L60 1000H0Z", "#7A1830"), path("M250 0C240 200 150 330 20 420L0 440V400C110 320 180 190 180 0Z", "#8F2440"), path("M60 0C60 150 40 260 0 330M120 0C118 170 70 290 8 366", stroke="#5A1526", width=6), rect(-10, 408, 60, 26, LIGHT, 13)], 800 if flip else 0, 0, 1).replace("scale(1.000)", "scale(-1 1)" if flip else "scale(1)")
    spray = lambda pts: "".join(leaf(x, y, r * 1.9, t, "#4C6B4E") for x, y, r, t in pts) + "".join(rose(x, y, r, "#7A1830", "#B03A55", ROSE) if i % 2 == 0 else rose(x, y, r, "#C98579", BLUSH, IVORY) for i, (x, y, r, t) in enumerate(pts))
    tea = "".join(circle(x, 846, 60, "url(#glow)") + rect(x - 20, 846, 40, 26, ROSE, 6) + path(f"M{x} 816c13 16 9 28 0 28s-13 -12 0 -28z", LIGHT) for x in (110, 178, 622, 690))
    rings = path("M380 236a34 34 0 1 1 -.1 0M424 236a34 34 0 1 1 -.1 0", stroke=LIGHT, width=9)
    return [
        f'<defs>{glow("glow", LIGHT, .55)}{shade("sky", "#5A1526", "#8E3A4A")}</defs>', rect(0, 0, W, H, "url(#sky)"), circle(400, 480, 420, "url(#glow)"), drape(False), drape(True),
        rect(0, 870, W, 130, BLUSH), "".join(path(f"M{x} 870q25 46 50 0", IVORY) for x in range(0, 800, 50)),
        rect(384, 800, 32, 60, LIGHT), ellipse(400, 868, 130, 18, "#D9A441"), ellipse(400, 800, 226, 24, LIGHT), ellipse(400, 794, 226, 20, "#FBE3AE"),
        tier(630, 360, 164), tier(478, 264, 152), tier(344, 172, 134), rings.replace("236", "272"),
        spray([(268, 640, 34, -60), (322, 626, 28, 20), (294, 672, 24, -110)]), spray([(512, 488, 30, 60), (472, 472, 24, -10), (500, 526, 20, 110)]), spray([(338, 350, 22, -50), (368, 340, 18, 10)]), tea,
    ]


# ---------- Vườn Sớm ----------
FOREST, LEAF, SAGE, MIST, SUN, BUTTER, CORAL, PEACH = "#1F3D29", "#3F6B45", "#7FA36B", "#DDE9CB", "#F9C95B", "#FFF4D6", "#E8705A", "#F2A08C"


def branch(points, size, colors=(LEAF, SAGE)):
    """Nhành lá chạy theo các điểm, mỗi đoạn hai lá hai bên."""
    items = [path("M" + "L".join(f"{n(x)} {n(y)}" for x, y in points), stroke=FOREST, width=5)]
    for i in range(1, len(points)):
        (x0, y0), (x1, y1) = points[i - 1], points[i]
        turn = math.degrees(math.atan2(y1 - y0, x1 - x0)) + 90
        items += [leaf(x1, y1, size, turn + 52, colors[i % 2]), leaf(x1, y1, size, turn - 52, colors[(i + 1) % 2])]
    return "".join(items)


def arc(cx, cy, r, a0, a1, steps):
    return [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / steps)), cy + r * math.sin(math.radians(a0 + (a1 - a0) * i / steps))) for i in range(steps + 1)]


def meadow(y0, y1, count, seed):
    random.seed(seed)
    spots = sorted((random.uniform(y0, y1), random.uniform(0, 800)) for _ in range(count))
    return "".join(path(f"M{n(x)} {n(y)}v26", stroke=LEAF, width=3) + flower(x, y, random.uniform(10, 17), random.choice([CORAL, PEACH, BUTTER]), SUN if i % 3 else CORAL, random.uniform(0, 70)) for i, (y, x) in enumerate(spots))


def vuon_som_1():
    # Hai người nhìn từ phía sau, nắm tay đi về phía nắng.
    man = [path("M-46 170H-4L-8 390H-44ZM4 170H46L44 390H8Z", "#C9B48C"), path("M-56 0C-52 -26 -22 -36 0 -36S52 -26 56 0L50 186H-50Z", "#E6D3AB"), path("M0 -34V186", stroke="#C9B48C", width=3), path("M-50 6C-74 60 -76 110 -66 158", stroke="#DCC79B", width=26), circle(-66, 172, 13, "#D99B72"),
           rect(-13, -58, 26, 28, "#D99B72", 8), ellipse(0, -86, 33, 40, "#E9B58E"), path("M-35 -74C-40 -142 40 -142 35 -74C24 -52 -24 -52 -35 -74Z", "#3B2418")]
    woman = [path("M-34 60C-40 30 -40 10 -36 -20H36C40 10 40 30 34 60C64 180 104 300 124 392H-124C-104 300 -64 180 -34 60Z", "#FFFDF6"), path("M34 60C64 180 104 300 124 392H40C40 260 26 140 6 62Z", "#F0E6CC"), path("M-36 58Q0 72 36 58", stroke=PEACH, width=9), path("M44 -8C62 40 66 80 54 120", stroke="#F0C1A0", width=17), circle(52, 126, 10, "#F0C1A0"),
             path("M-36 -18C-20 -34 20 -34 36 -18L30 6H-30Z", "#FFFDF6"), rect(-11, -52, 22, 32, "#E3AE8B", 8), ellipse(0, -78, 30, 36, "#F0C1A0"), path("M-32 -76C-36 -128 36 -128 32 -76C36 -30 26 10 0 14C-26 10 -36 -30 -32 -76Z", "#5A3322"),
             *[flower(x, y, 11, c, SUN) for x, y, c in [(-28, -96, CORAL), (-10, -108, PEACH), (10, -108, CORAL), (28, -96, PEACH)]],
             group([*[leaf(0, 0, 40, t, LEAF) for t in (-60, 0, 60, 140)], *[flower(x, y, 16, c, SUN) for x, y, c in [(-12, -4, CORAL), (12, -8, PEACH), (2, 14, CORAL)]]], 60, 136)]
    return [
        f'<defs>{glow("glow", SUN, .75)}{shade("sky", "#FFF4D6", "#FBE2A8")}</defs>', rect(0, 0, W, H, "url(#sky)"), circle(400, 400, 330, "url(#glow)"), circle(400, 400, 124, SUN),
        path("M0 520C130 440 260 470 400 520S680 450 800 490V1000H0Z", "#BDD4A0"), path("M0 620C160 560 300 590 440 620S700 580 800 600V1000H0Z", "#9DBF80"), path("M0 724C180 670 340 700 480 722S720 690 800 700V1000H0Z", SAGE),
        path("M360 1000C340 900 420 820 396 722H424C470 820 520 900 560 1000Z", BUTTER),
        group(man, 326, 512, .98), group(woman, 478, 516, .98), path("M382 520C392 570 398 610 402 640M444 514C424 560 412 600 402 640", stroke="#E9B58E", width=17), path("M380 516C388 552 392 580 397 606", stroke="#DCC79B", width=26),
        meadow(880, 975, 30, 3),
        branch(arc(400, 470, 372, 176, 268, 13), 62), branch(arc(400, 470, 372, 4, -88, 13), 62),
        *[flower(x, y, r, c, SUN, t) for x, y, r, c, t in [(62, 300, 44, CORAL, 10), (112, 226, 32, PEACH, 40), (738, 300, 44, CORAL, 0), (690, 226, 32, PEACH, 30), (400, 92, 48, CORAL, 0), (330, 104, 32, PEACH, 20), (470, 104, 32, PEACH, 50), (212, 150, 28, CORAL, 10), (588, 150, 28, CORAL, 40)]],
    ]


def vuon_som_2():
    blooms = [(400, 330, 92, CORAL), (268, 392, 78, PEACH), (532, 392, 78, PEACH), (330, 250, 62, BUTTER), (474, 246, 64, BUTTER), (400, 452, 84, BUTTER), (296, 492, 60, CORAL), (506, 492, 60, CORAL), (206, 312, 50, CORAL), (598, 312, 50, CORAL), (400, 196, 50, PEACH)]
    greens = "".join(leaf(400 + 90 * math.cos(math.radians(d)), 380 + 90 * math.sin(math.radians(d)), 230 if i % 2 else 196, d + 90, LEAF if i % 2 else SAGE) for i, d in enumerate(range(-206, 40, 19)))
    stems = "".join(path(f"M{x} 560C{n(400 + (x - 400) * .3)} 660 {n(400 - (x - 400) * .3)} 740 {n(400 - (x - 400) * .9)} 880", stroke=c, width=13) for x, c in [(330, LEAF), (360, SAGE), (386, LEAF), (414, SAGE), (440, LEAF), (470, SAGE)])
    ribbon = [path("M0 0C-60 -70 -150 -50 -130 10C-116 48 -40 30 0 0ZM0 0C60 -70 150 -50 130 10C116 48 40 30 0 0Z", PEACH), path("M-6 10C-40 90 -30 150 -84 220L-44 214L-30 246C10 170 8 90 8 10ZM6 10C40 80 40 140 100 196L62 200L54 234C0 170 -6 90 -8 10Z", CORAL), circle(0, 4, 21, CORAL)]
    return [
        f'<defs>{shade("sky", "#EDF4DF", MIST)}</defs>', rect(0, 0, W, H, "url(#sky)"), circle(400, 380, 350, BUTTER), circle(400, 380, 326, "none", f'stroke="{SUN}" stroke-width="3"'),
        greens, stems, path("M262 500L400 590L538 500L460 700H340Z", "#FBD9C8"), path("M400 590L538 500L460 700H400Z", "#F3BFA9"),
        *[flower(x, y, r, c, SUN if c != BUTTER else CORAL, x % 50, 6 if c == BUTTER else 5) for x, y, r, c in blooms], group(ribbon, 400, 632, .95),
        *[flower(x, y, 20, c, SUN, x % 60) for x, y, c in [(110, 850, CORAL), (690, 826, PEACH), (170, 930, PEACH), (620, 930, CORAL)]],
    ]


def vuon_som_3():
    wheel = lambda x: "".join([circle(x, 742, 118, "none", f'stroke="{FOREST}" stroke-width="13"'), circle(x, 742, 104, "none", 'stroke="#C9B48C" stroke-width="4"'),
                               "".join(path(f"M{x} 742L{n(x + 102 * math.cos(math.radians(d)))} {n(742 + 102 * math.sin(math.radians(d)))}", stroke="#8FA58A", width=2.5) for d in range(0, 360, 30)), circle(x, 742, 13, SUN)])
    frame = path("M218 742L322 560L506 560L388 742ZM322 560L388 742M308 528L322 560M506 560L582 742M506 560L494 494", stroke=CORAL, width=15)
    basket = [path("M-82 0H82L62 104H-62Z", "#C99A5B"), path("M-74 34H74M-68 68H68M-40 2L-32 102M0 2V102M40 2L32 102", stroke="#A87B40", width=5), rect(-92, -12, 184, 22, "#DDB473", 11)]
    flags = "".join(path(f"M{n(x)} {n(y)}l46 {n(d)}l-28 54z", c) for x, y, d, c in [(20, 128, 14, CORAL), (118, 160, 10, SUN), (218, 184, 5, PEACH), (320, 196, 1, SAGE), (424, 197, -2, CORAL), (526, 188, -6, SUN), (626, 168, -11, PEACH), (722, 138, -15, CORAL)])
    return [
        f'<defs>{glow("glow", SUN, .6)}{shade("sky", "#FFF4D6", MIST)}</defs>', rect(0, 0, W, H, "url(#sky)"), circle(610, 330, 230, "url(#glow)"), circle(610, 330, 78, SUN),
        path("M0 560C160 480 320 520 460 556S700 510 800 530V1000H0Z", "#BDD4A0"), path("M0 660C200 610 380 640 520 656S720 630 800 640V1000H0Z", "#9DBF80"),
        rect(112, 330, 34, 330, "#8A5F3C", 10), *[circle(x, y, r, c) for x, y, r, c in [(60, 330, 104, LEAF), (196, 320, 100, LEAF), (128, 250, 118, SAGE), (80, 372, 62, SAGE), (190, 380, 54, SAGE)]], *[circle(x, y, 9, PEACH) for x, y in [(70, 262), (140, 200), (190, 270), (118, 320), (40, 340), (214, 352)]],
        path("M0 850C200 800 560 800 800 846V1000H0Z", SAGE), path("M-10 116Q400 280 810 116", stroke=FOREST, width=4), flags,
        ellipse(400, 862, 340, 18, LEAF, 'opacity=".45"'), wheel(218), wheel(582), frame, circle(388, 742, 25, FOREST), path("M388 742L416 782M402 784H436", stroke=FOREST, width=9),
        path("M262 520C270 500 340 500 362 518C340 534 280 540 262 520Z", "#8A5F3C"), path("M494 494C490 470 450 462 434 474M494 494C520 480 530 470 548 474", stroke=FOREST, width=12),
        *[leaf(x, 470, 92, t, c) for x, t, c in [(548, -48, LEAF), (580, -20, SAGE), (612, 0, LEAF), (644, 22, SAGE), (676, 50, LEAF)]],
        *[flower(x, y, r, c, SUN if c != BUTTER else CORAL, x % 40) for x, y, r, c in [(560, 430, 38, CORAL), (664, 430, 38, PEACH), (612, 402, 44, BUTTER), (590, 458, 32, PEACH), (638, 460, 32, CORAL)]],
        group(basket, 612, 480, .95), meadow(890, 975, 26, 8),
    ]


for name, scenes in {"song-hy": (song_hy_1, song_hy_2, song_hy_3), "ruou-vang": (ruou_vang_1, ruou_vang_2, ruou_vang_3), "vuon-som": (vuon_som_1, vuon_som_2, vuon_som_3)}.items():
    for i, scene in enumerate(scenes, 1):
        # Kích thước thật ghi ở 1280×1600, để khi xuất bản đổi sang JPEG vẫn nét.
        svg = f'<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="1600" viewBox="0 0 {W} {H}">{"".join(scene())}</svg>\n'
        (OUT / f"{name}-{i}.svg").write_text(svg)
