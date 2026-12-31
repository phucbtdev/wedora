"""Tranh của mẫu Cẩm Tú Cầu: khối hoa xanh phấn, nơ lụa, viền ren trắng.

Mỗi bông nhỏ chỉ vẽ một lần rồi dùng lại bằng <use>, vì một khối hoa có vài chục bông.
"""
import math

from drawing import H, W, circle, ellipse, glow, group, n, path, recolor, rect, shade

WHITE, MIST, SKY, POWDER, PERI, DEEP, NAVY, MINT, SAGE, LEAF, SILVER = "#FFFFFF", "#F3F8FD", "#E3EFFA", "#BCD6EF", "#A9B9E8", "#7FA3D1", "#2F5687", "#CDE6DD", "#9CC4B5", "#6FA08F", "#AFC0D3"
TONES = [("#F4FAFF", "#B9D7F2"), ("#E2F0FD", "#94BDE6"), ("#E6E8FD", "#A2ACE6"), ("#EAF8F8", "#A6D3DC"), ("#C9DEF5", "#7299CF")]


def use(name, x, y, scale=1, turn=0):
    return f'<use href="#{name}" transform="translate({n(x)} {n(y)}) rotate({n(turn)}) scale({scale:.3f})"/>'


def linear(name, stops, x2=0, y2=1):
    marks = "".join(f'<stop offset="{o}" stop-color="{c}"/>' for o, c in stops)
    return f'<linearGradient id="{name}" x1="0" y1="0" x2="{x2}" y2="{y2}">{marks}</linearGradient>'


def floret(i):
    """Bông nhỏ bốn cánh, bán kính 20."""
    petal = "M0 0C-13 -3 -14 -17 -6 -20C-3 -21 -1 -20 0 -19C1 -20 3 -21 6 -20C14 -17 13 -3 0 0Z"
    return "".join([
        f'<radialGradient id="tone{i}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="21"><stop offset="0" stop-color="{TONES[i][1]}"/><stop offset=".35" stop-color="{TONES[i][1]}"/><stop offset="1" stop-color="{TONES[i][0]}"/></radialGradient>',
        f'<g id="floret{i}">', *[path(petal, f"url(#tone{i})", "#5F86BD", .7, f'stroke-opacity=".45" transform="rotate({a})"') for a in (0, 180, 90, 270)], circle(0, 0, 3, WHITE), circle(0, 0, 1.5, DEEP), "</g>",
    ])


def head(name, tones):
    """Một khối hoa tròn bán kính 100: bông xếp theo đường xoắn, càng ra mép dưới càng sẫm."""
    spots = []
    for i in range(46):
        r, a = 90 * math.sqrt((i + .4) / 46), i * 2.39996
        x, y = math.cos(a) * r, math.sin(a) * r
        light = (x + y) / 128
        tone = tones[2] if light > .42 else tones[1] if light > -.22 or i % 4 == 0 else tones[0]
        spots.append((r, use(f"floret{tone}", x, y, 1.12 - r / 520, i * 53 % 90)))
    spots.sort(key=lambda s: -s[0])
    return f'<g id="{name}">{ellipse(8, 14, 108, 104, "url(#hush)")}{circle(0, 0, 92, "#7FA3D1")}{"".join(s for _, s in spots)}{circle(-26, -30, 70, "url(#shine)")}</g>'


LEAF_SHAPE = "M0 0C34 -22 40 -70 0 -104C-40 -70 -34 -22 0 0Z"
RIBBON = "".join([
    linear("satin", [(0, "#8FB4DE"), (.22, "#DDECFA"), (.45, "#A9C8E9"), (.7, "#EAF4FD"), (1, "#8DB1DB")], 1, .35),
    linear("satin-dark", [(0, "#6C94C6"), (.5, "#A3C2E5"), (1, "#7099CB")], 1, .2),
])
BOW = "".join([
    '<g id="bow">',
    # Hai đuôi nơ xoè xuống, đầu cắt chữ V
    path("M-6 8C-22 40 -30 66 -66 128L-42 122L-30 144C-6 92 4 56 10 14Z", "url(#satin)", "#6C94C6", .8), path("M6 8C22 44 38 70 58 136L38 126L22 146C8 96 -2 56 -8 14Z", "url(#satin)", "#6C94C6", .8),
    path("M-12 26C-22 60 -32 90 -44 114M12 28C20 62 30 90 36 116", stroke=WHITE, width=1.6, extra='opacity=".7"'),
    # Hai cánh nơ: mặt trong sẫm, mặt ngoài sáng
    *[f'<g transform="scale({side} 1)">' + path("M0 0C28 -48 78 -66 108 -46C128 -30 124 26 100 38C70 50 26 24 0 6Z", "url(#satin)", "#6C94C6", .8) + path("M4 0C34 -22 66 -32 92 -22C102 -10 100 14 90 20C64 26 32 14 4 4Z", "url(#satin-dark)") + path("M14 -8C44 -40 76 -54 102 -40M18 10C46 28 74 38 98 30", stroke=WHITE, width=2, extra='opacity=".75"') + path("M8 -2C26 -10 40 -13 56 -13M8 3C24 8 38 11 50 11", stroke="#5F86BD", width=1.6, extra='opacity=".6"') + "</g>" for side in (-1, 1)],
    path("M-15 -15C-6 -21 6 -21 15 -15C19 -4 19 8 14 17C5 22 -5 22 -14 17C-19 8 -19 -4 -15 -15Z", "url(#satin)", "#6C94C6", .8), path("M-7 -14C-9 -4 -9 6 -6 15M5 -15C8 -5 8 6 4 16", stroke="#6C94C6", width=1.4, extra='opacity=".7"'), "</g>",
])
DEFS = "".join([
    glow("hush", "#3E5F8F", .38), glow("shine", WHITE, .5), RIBBON,
    linear("leaf", [(0, "#BFE0D3"), (1, LEAF)]), linear("leaf-pale", [(0, "#E8F6F1"), (1, "#A9CFC2")]),
    *[floret(i) for i in range(len(TONES))],
    head("blue", (0, 1, 4)), head("lilac", (0, 2, 4)), head("pale", (0, 3, 1)),
    *[f'<g id="{name}">' + path(LEAF_SHAPE, f"url(#{fill})", "#5F927F", .8) + path("M0 0V-92M0 -24L16 -40M0 -24L-16 -40M0 -48L15 -64M0 -48L-15 -64", stroke=WHITE, width=1.5, extra='opacity=".6"') + "</g>" for name, fill in (("green", "leaf"), ("mint", "leaf-pale"))],
    BOW,
])


def bloom(kind, x, y, r, turn=0):
    return use(kind, x, y, r / 100, turn)


def leaves(x, y, size, turns, kind="green"):
    return "".join(use(kind, x, y, size / 100, t) for t in turns)


def sprig(x, y, size, turn, count=6):
    """Nhành lá bạch đàn tròn, xanh bạc hà."""
    items = [path(f"M0 0Q{n(size * .1)} {n(-size * .5)} 0 {n(-size)}", stroke=SAGE, width=1.6)]
    for i in range(count):
        t = .16 + .8 * i / count
        items += [ellipse(side * size * .13, -size * t, size * .115, size * .085, "url(#leaf-pale)", f'stroke="{SAGE}" stroke-width=".7" transform="rotate({side * -28} {n(side * size * .13)} {n(-size * t)})"') for side in (-1, 1)]
    return group(items + [ellipse(0, -size, size * .07, size * .1, "url(#leaf-pale)")], x, y, 1, turn)


def lace(x, y, w, h, rx, dot=15):
    """Viền ren trắng quanh một khung ảnh."""
    box = lambda extra: f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="none" {extra}/>'
    return box(f'stroke="#5F86BD" stroke-opacity=".3" stroke-width="{dot + 11}" stroke-linecap="round" stroke-dasharray="0 {dot}"') + box(f'stroke="{WHITE}" stroke-width="{dot + 8}" stroke-linecap="round" stroke-dasharray="0 {dot}"') + box(f'stroke="{WHITE}" stroke-width="{dot - 2}"') + box(f'stroke="{POWDER}" stroke-width="4" stroke-linecap="round" stroke-dasharray="0 {dot}"')


def garden(y, s=1):
    """Luống hoa tràn lên từ mép dưới, bề ngang 390."""
    return "".join([
        leaves(40, y + 40, 96 * s, (-52, -14, 22)), leaves(350, y + 40, 96 * s, (52, 14, -22)), leaves(130, y + 60, 90, (-24, 14), "mint"), leaves(262, y + 60, 90, (24, -14), "mint"),
        bloom("pale", 112, y + 62, 58), bloom("lilac", 284, y + 58, 60, 30), bloom("blue", 26, y + 74, 72, 12), bloom("blue", 366, y + 84, 74, 50),
        leaves(196, y + 170, 90, (-60, 60)), bloom("lilac", 86, y + 158, 74, 70), bloom("pale", 304, y + 162, 76, 20), bloom("blue", 196, y + 150, 84, 0),
        bloom("blue", 14, y + 226, 66, 45), bloom("lilac", 382, y + 232, 62, 10), bloom("pale", 136, y + 238, 62, 80), bloom("blue", 254, y + 244, 66, 33),
    ])


def photo_1(couple):
    frame = "M130 960V470A270 270 0 0 1 670 470V960"
    arch = [(130, 800, 74, "blue"), (120, 660, 62, "pale"), (134, 530, 72, "lilac"), (166, 406, 66, "blue"), (232, 300, 76, "pale"), (330, 222, 68, "lilac"), (440, 206, 80, "blue"), (548, 262, 70, "pale"), (624, 362, 76, "lilac"), (664, 482, 62, "blue"), (676, 600, 70, "pale"), (668, 730, 62, "lilac"), (670, 850, 80, "blue")]
    return [
        f'<defs>{DEFS}{shade("sky", "#CFE3F6", "#F7FBFF")}</defs>', rect(0, 0, W, H, "url(#sky)"), circle(400, 470, 250, "url(#shine)"), *[ellipse(x, y, r * 2.4, r * .7, WHITE, 'opacity=".75"') + circle(x - r * .5, y - r * .4, r * .75, WHITE, 'opacity=".75"') + circle(x + r * .5, y - r * .3, r * .6, WHITE, 'opacity=".75"') for x, y, r in ((90, 150, 44), (720, 120, 40))],
        rect(0, 890, W, 110, "#D9EBE3"), path("M0 890Q400 850 800 890V912H0Z", "#C5E0D5"), path(frame, stroke=WHITE, width=16), ellipse(400, 944, 230, 22, "#3E5F8F", 'opacity=".18"'), couple,
        *[leaves(x, y, r * 1.35, (i * 47 % 90 - 100, i * 31 % 80 + 20), "green" if i % 2 else "mint") for i, (x, y, r, _) in enumerate(arch)], *[bloom(k, x, y, r, i * 27) for i, (x, y, r, k) in enumerate(arch)],
        bloom("pale", 60, 930, 88), bloom("lilac", 176, 966, 62, 20), bloom("blue", 744, 944, 92, 40), bloom("pale", 630, 972, 60, 10), use("bow", 440, 226, 1.05),
    ]


def photo_2():
    lid = path("M214 520L262 262Q266 240 290 240H510Q534 240 538 262L586 520Z", "#7FA3D1", "#5F86BD", 3) + path("M246 506L288 280Q291 268 304 268H496Q509 268 512 280L554 506Z", "#F4F9FE")
    folds = "".join(path(f"M{x} 276Q{x + (x - 400) * .06} 390 {x + (x - 400) * .2} 500", stroke="#D3E4F5", width=5) for x in range(318, 500, 28))
    box = path("M196 520H604L588 720Q586 738 568 738H232Q214 738 212 720Z", "url(#box)", "#5F86BD", 3) + ellipse(400, 520, 204, 34, "#EDF5FC", 'stroke="#5F86BD" stroke-width="3"') + ellipse(400, 526, 150, 20, "#C8DCF0")
    ring = circle(400, 452, 66, "none", 'stroke="#8FA3BA" stroke-width="17"') + circle(400, 452, 66, "none", 'stroke="#E8EFF6" stroke-width="10"') + path("M340 424A66 66 0 0 1 372 392", stroke=WHITE, width=5) + group([path("M-44 -14L-22 -40H22L44 -14L0 36Z", "#E4F2FF", "#7FA3D1", 3), path("M-44 -14H44M-22 -40L-13 -14L0 36L13 -14L22 -40M-13 -14L0 -40L13 -14", stroke="#A5C5E6", width=2.5)], 400, 366, 1.15)
    spark = "".join(path(f"M{x} {y - s}Q{x} {y} {x + s} {y}Q{x} {y} {x} {y + s}Q{x} {y} {x - s} {y}Q{x} {y} {x} {y - s}Z", WHITE) for x, y, s in ((300, 330, 24), (506, 300, 30), (480, 430, 18), (330, 210, 20)))
    return [
        f'<defs>{DEFS}{shade("table", "#EAF3FC", "#BCD6EF")}{shade("box", "#A9C8E9", "#6F97CB")}</defs>', rect(0, 0, W, H, "url(#table)"), circle(400, 380, 330, "url(#shine)"),
        leaves(90, 200, 170, (120, 170, 70), "mint"), leaves(716, 190, 170, (-120, -170, -70)), bloom("lilac", 80, 110, 150), bloom("blue", 262, 60, 104, 30), bloom("pale", 740, 100, 150, 15), bloom("blue", 566, 40, 96, 60),
        ellipse(400, 742, 280, 34, "#3E5F8F", 'opacity=".25"'), lid, folds, box, ring, spark, use("bow", 400, 630, 1.35),
        leaves(150, 860, 170, (-50, 0, 50)), leaves(650, 860, 170, (-50, 0, 50), "mint"), bloom("blue", 90, 860, 146, 20), bloom("pale", 300, 930, 108, 50), bloom("lilac", 510, 940, 104), bloom("blue", 712, 860, 150, 70),
    ]


def photo_3():
    vase = "M318 560C300 610 232 660 232 760C232 860 300 912 400 912S568 860 568 760C568 660 500 610 482 560Z"
    scroll = "".join(f'<g transform="translate({x} {y}) scale({s})">' + path("M0 34C-30 30 -48 6 -36 -14C-26 -30 -4 -22 -8 -6M0 34C30 30 48 6 36 -14C26 -30 4 -22 8 -6M0 34V-34", stroke=DEEP, width=5) + "".join(circle(math.cos(a) * 14, -46 + math.sin(a) * 14, 9, "#A9C8E9") for a in (0, 1.257, 2.513, 3.77, 5.027)) + circle(0, -46, 6, NAVY) + "</g>" for x, y, s in ((400, 780, 1.25), (286, 776, .7), (514, 776, .7)))
    macaron = lambda x, y, c, d: ellipse(x, y + 32, 74, 14, "#3E5F8F", 'opacity=".2"') + path(f"M{x - 62} {y + 6}H{x + 62}Q{x + 62} {y + 34} {x + 40} {y + 34}H{x - 40}Q{x - 62} {y + 34} {x - 62} {y + 6}Z", d) + rect(x - 58, y - 6, 116, 15, WHITE, 7) + path(f"M{x - 64} {y - 6}C{x - 64} {y - 52} {x + 64} {y - 52} {x + 64} {y - 6}Z", c) + path(f"M{x - 38} {y - 26}Q{x - 20} {y - 36} {x} {y - 36}", stroke=WHITE, width=6, extra='opacity=".7"')
    return [
        f'<defs>{DEFS}{shade("wall", "#DCEAF8", "#F5FAFF")}<linearGradient id="china"><stop offset="0" stop-color="#C6D8EB"/><stop offset=".3" stop-color="{WHITE}"/><stop offset=".72" stop-color="#F3F8FD"/><stop offset="1" stop-color="#B7CDE5"/></linearGradient></defs>', rect(0, 0, W, H, "url(#wall)"),
        *[path(f"M{x} 90H{x + 200}V800H{x}Z", stroke=WHITE, width=9) + path(f"M{x + 20} 110H{x + 180}V780H{x + 20}Z", stroke="#C8DCF0", width=3) for x in (40, 300, 560)], rect(0, 868, W, 132, MIST), rect(0, 866, W, 5, POWDER), ellipse(400, 910, 240, 26, "#3E5F8F", 'opacity=".2"'),
        sprig(280, 420, 290, -48), sprig(520, 420, 290, 48), sprig(400, 240, 200, 4), leaves(230, 470, 170, (-90, -130)), leaves(570, 470, 170, (90, 130)), leaves(400, 520, 160, (-160, 160), "mint"),
        bloom("lilac", 286, 256, 108, 10), bloom("pale", 510, 246, 112, 40), bloom("blue", 398, 180, 108, 70), bloom("pale", 212, 390, 104, 20), bloom("lilac", 590, 392, 106, 60), bloom("blue", 330, 440, 122, 5), bloom("pale", 474, 452, 116, 33),
        path(vase, "url(#china)", "#7FA3D1", 3), scroll, path("M312 566Q400 592 488 566M250 690Q400 730 550 690M262 860Q400 900 538 860", stroke=DEEP, width=5), use("bow", 400, 604, 1.0),
        macaron(130, 930, "#A9C8E9", "#94B8E0"), macaron(250, 950, "#C9CDF4", "#B2B8EA"), macaron(670, 936, "#BFE0D6", "#A5CFC2"),
    ]


COUPLE = {"#E6D3AB": "#8FAFD6", "#C9B48C": "#6C8CBA", "#DCC79B": "#83A4CF", "#F0E6CC": "#DCE8F5", "#FFFDF6": WHITE, "#E8705A": "#A2ACE6", "#F2A08C": "#C9DEF5", "#3F6B45": "#6FA08F"}


def hydrangea_scenes(garden_couple):
    return {"cam-tu-cau": (lambda: photo_1(recolor(garden_couple(), COUPLE)), photo_2, photo_3)}
