"""Tranh của mẫu Thiên Nga: gia huy mạ vàng có đôi thiên nga, và ba ảnh mẫu trong khu vườn trắng.

Gia huy vẽ quanh tâm khiên (0, 0); chữ cái trên khiên do bìa tự ghi theo tên hai bạn.
"""
import math

from drawing import H, W, circle, ellipse, glow, group, leaf, n, path, recolor, rect, rose, shade
from europe_scenes import both

WHITE, SNOW, MIST, PLATINUM, SILVER, SLATE = "#FFFFFF", "#F8F9FB", "#EDF0F4", "#DCE1E8", "#B9C2CE", "#7C889B"
NAVY, NAVY_LIGHT, NAVY_DARK, GOLD, GOLD_DEEP = "#1D2B53", "#33488A", "#131C3A", "#C6A052", "#8A6A26"
DEFS = "".join([
    '<linearGradient id="foil" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FBEFC6"/><stop offset=".28" stop-color="#C9A24F"/><stop offset=".5" stop-color="#F7E6B0"/><stop offset=".74" stop-color="#B98F3E"/><stop offset="1" stop-color="#E9CF8C"/></linearGradient>',
    f'<linearGradient id="enamel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{NAVY_LIGHT}"/><stop offset=".5" stop-color="{NAVY}"/><stop offset="1" stop-color="{NAVY_DARK}"/></linearGradient>',
    f'<linearGradient id="down" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{WHITE}"/><stop offset="1" stop-color="#DDE3EB"/></linearGradient>',
])
SHIELD = "M-56 -66C-40 -58 -18 -60 0 -72C18 -60 40 -58 56 -66C54 -44 62 -30 62 -4C62 38 34 62 0 82C-34 62 -62 38 -62 -4C-62 -30 -54 -44 -56 -66Z"


def feather(x, y, length, width, turn, fill="url(#down)", line=GOLD_DEEP, stroke=1.1):
    return path(f"M0 0C{n(-width)} {n(-length * .25)} {n(-width * .9)} {n(-length * .8)} 0 {n(-length)}C{n(width * .9)} {n(-length * .8)} {n(width)} {n(-length * .25)} 0 0Z", fill, line, stroke, f'transform="translate({n(x)} {n(y)}) rotate({n(turn)})"')


def swan(x, y, s, flip=1, raised=True, line=GOLD_DEEP):
    """Thiên nga quay mặt sang phải; `raised` thì giương cánh."""
    neck = "M22 6C52 -2 54 -34 34 -54C14 -76 20 -104 44 -104"
    wing = [feather(-14 - i * 6, 8 + i * 1.5, 92 - i * 7, 11, -18 - i * 13, line=line) for i in range(6)][::-1] + [feather(-8 - i * 5, 8, 52 - i * 4, 9, -8 - i * 14, line=line) for i in range(5)][::-1] if raised else [feather(-2 - i * 5, 14 + i * 2.5, 70 - i * 3, 12, -70 - i * 6, line=line) for i in range(5)][::-1]
    return f'<g transform="translate({n(x)} {n(y)}) scale({s * flip:.3f} {s:.3f})">' + "".join([
        path("M-92 -14C-76 -8 -66 -14 -50 -18C-22 -26 12 -22 30 -2C44 16 30 42 -4 44C-46 46 -78 24 -92 -14Z", "url(#down)", line, 1.4),
        path(neck, stroke=line, width=17.5), path(neck, stroke=WHITE, width=15), path("M13 -4C22 -8 32 0 27 11C20 18 12 12 13 -4Z", WHITE),
        *wing,
        ellipse(48, -104, 14, 10.5, WHITE, f'stroke="{line}" stroke-width="1.3"'), path("M38 -108C30 -106 32 -98 42 -96", WHITE), path("M59 -109C70 -107 78 -101 82 -95C74 -95 64 -95 57 -98Z", "#D98A3A", line, .8), path("M54 -110C58 -113 63 -110 62 -105L56 -101Z", NAVY_DARK), circle(51, -106, 1.8, NAVY_DARK),
    ]) + "</g>"


def crown(x, y, s):
    pearl = lambda px, py, r: circle(px, py, r, WHITE, f'stroke="{GOLD_DEEP}" stroke-width=".9"')
    return group([
        path("M-30 -8C-52 -34 -34 -58 0 -58S52 -34 30 -8", NAVY), path("M-30 -8C-54 -34 -36 -60 0 -60M30 -8C54 -34 36 -60 0 -60M-12 -8C-22 -34 -16 -56 0 -60M12 -8C22 -34 16 -56 0 -60", stroke=GOLD_DEEP, width=6.4), path("M-30 -8C-54 -34 -36 -60 0 -60M30 -8C54 -34 36 -60 0 -60M-12 -8C-22 -34 -16 -56 0 -60M12 -8C22 -34 16 -56 0 -60", stroke="url(#foil)", width=4.4),
        path("M-36 4L-42 -20L-26 -8L-16 -24L-7 -9L0 -27L7 -9L16 -24L26 -8L42 -20L36 4Z", "url(#foil)", GOLD_DEEP, 1.1), path("M-37 2Q0 14 37 2V12Q0 25 -37 12Z", "url(#foil)", GOLD_DEEP, 1.1),
        *[pearl(px, py, 3) for px, py in ((-42, -22), (-16, -26), (0, -29), (16, -26), (42, -20))], *[pearl(px, 9 + 5.5 * (1 - (px / 32) ** 2), 2.1) for px in range(-28, 29, 8)],
        circle(0, -64, 5, "url(#foil)", f'stroke="{GOLD_DEEP}" stroke-width="1"'), path("M0 -86L6 -77L0 -68L-6 -77Z", WHITE, GOLD_DEEP, 1.2),
    ], x, y, s)


def acanthus(points, size):
    """Nhánh nguyệt quế mạ vàng: lá mọc hai bên cành."""
    items = []
    for (x0, y0), (x1, y1) in zip(points, points[1:]):
        a = math.degrees(math.atan2(y1 - y0, x1 - x0)) + 90
        items += [feather(x0, y0, size, size * .24, a - 38, "url(#foil)", GOLD_DEEP, .7), feather(x0, y0, size, size * .24, a + 38, "url(#foil)", GOLD_DEEP, .7)]
    return path("M" + "L".join(f"{n(x)} {n(y)}" for x, y in points), stroke=GOLD_DEEP, width=1.6) + "".join(items) + feather(*points[-1], size, size * .24, a, "url(#foil)", GOLD_DEEP, .7)


def laurel(r, size, start=10, stop=78, count=9):
    arc = [(r * math.sin(math.radians(t)), r * math.cos(math.radians(t))) for t in [start + (stop - start) * i / (count - 1) for i in range(count)]]
    return both([acanthus(arc, size)])


def badge(x, y, s):
    """Khiên và vương miện, dùng riêng khi chỗ hẹp."""
    return group([
        path(SHIELD, "url(#foil)", GOLD_DEEP, 1.2, 'transform="scale(1.1)"'), path(SHIELD, WHITE, extra='transform="scale(1.015)"'), path(SHIELD, "url(#enamel)", extra='transform="scale(.97)"'), path(SHIELD, "none", GOLD, 1.2, 'transform="scale(.89)"'),
        crown(0, -86, 1),
    ], x, y, s)


def crest(x, y, s):
    return group([laurel(112, 23), both([swan(-103, 32, .68)]), badge(0, 0, .84)], x, y, s)


def border(inset, width=390, height=700, notch=20):
    """Khung hai nét, góc lõm."""
    line = lambda i, r, w, c: path(f"M{i + r} {i}H{width - i - r}A{r} {r} 0 0 0 {width - i} {i + r}V{height - i - r}A{r} {r} 0 0 0 {width - i - r} {height - i}H{i + r}A{r} {r} 0 0 0 {i} {height - i - r}V{i + r}A{r} {r} 0 0 0 {i + r} {i}Z", stroke=c, width=w)
    return line(inset, notch, 1.8, "url(#foil)") + line(inset, notch, .5, GOLD_DEEP) + line(inset + 6, notch, .8, GOLD)


# ---------- Ảnh mẫu ----------
def column(x, top, bottom, w):
    return "".join([rect(x - w / 2, top, w, bottom - top, "url(#marble)"), *[rect(x - w / 2 + w * k, top, w * .05, bottom - top, SILVER, 0, 'opacity=".45"') for k in (.2, .4, .6, .8)], rect(x - w * .68, top - 16, w * 1.36, 18, WHITE, 3, f'stroke="{SILVER}" stroke-width="1.5"'), rect(x - w * .68, bottom - 6, w * 1.36, 26, WHITE, 3, f'stroke="{SILVER}" stroke-width="1.5"'),
        both([]) + group([path("M-30 0C-44 -26 -18 -36 -12 -20C-8 -8 -22 -4 -24 -14", stroke=GOLD, width=5), path("M30 0C44 -26 18 -36 12 -20C8 -8 22 -4 24 -14", stroke=GOLD, width=5)], x, top - 12, w / 70)])


MARBLE = f'<linearGradient id="marble"><stop offset="0" stop-color="#D3DAE3"/><stop offset=".35" stop-color="{WHITE}"/><stop offset="1" stop-color="#D9DFE7"/></linearGradient>'


def bush(x, y, r):
    """Khóm hồng trắng, lá bạc."""
    spots = [(x + math.cos(i * 2.4) * r * 1.5 * math.sqrt(i / 17), y + math.sin(i * 2.4) * r * math.sqrt(i / 17)) for i in range(17)]
    greens = "".join(leaf(px, py, r * .52, i * 67, ("#8FA398", "#B4C2B8")[i % 2]) for i, (px, py) in enumerate(spots))
    return greens + "".join(rose(px, py, r * (.27 + .05 * (i % 3)), ("#C9D0DA", "#D8DDE5")[i % 2], WHITE, "#D3D9E2") for i, (px, py) in enumerate(spots))


def photo_1(couple):
    """Hai người trước mái vòm cẩm thạch."""
    return [
        f'<defs>{DEFS}{MARBLE}{glow("sun", WHITE, .95)}{shade("sky", "#CBD8EA", "#F6F8FB")}</defs>', rect(0, 0, W, H, "url(#sky)"), circle(400, 470, 460, "url(#sun)"),
        path("M130 330A270 250 0 0 1 670 330Z", WHITE, SILVER, 3), *[path(f"M{400 + dx} 82Q{400 + dx * 2.6} 180 {400 + dx * 5.2} 330", stroke=PLATINUM, width=3) for dx in (-34, -17, 0, 17, 34)], rect(100, 326, 600, 58, WHITE, 4, f'stroke="{SILVER}" stroke-width="2"'), rect(100, 350, 600, 6, "url(#foil)"),
        rect(394, 40, 12, 50, "url(#foil)"), circle(400, 40, 14, "url(#foil)"), column(170, 420, 850, 58), column(630, 420, 850, 58), column(290, 420, 846, 34), column(510, 420, 846, 34),
        rect(60, 862, 680, 34, WHITE, 0, f'stroke="{SILVER}" stroke-width="2"'), rect(20, 896, 760, 40, SNOW, 0, f'stroke="{SILVER}" stroke-width="2"'), rect(-10, 936, 820, 80, MIST), ellipse(400, 890, 200, 16, SLATE, 'opacity=".25"'), couple, bush(90, 900, 92), bush(710, 900, 92),
    ]


def photo_2():
    """Đôi thiên nga trên hồ, cổ uốn thành hình trái tim."""
    reflect = lambda x, flip: f'<g opacity=".25" transform="translate(0 1352) scale(1 -1)">{swan(x, 640, 2.1, flip, False, SLATE)}</g>'
    return [
        f'<defs>{DEFS}{glow("sun", WHITE, 1)}{shade("sky", "#C6D4E8", "#F9FAFC")}{shade("lake", "#E6EDF6", "#A9BCD6")}</defs>', rect(0, 0, W, 560, "url(#sky)"), circle(400, 400, 420, "url(#sun)"),
        path("M-10 560C80 430 180 500 260 470S420 520 520 460S700 440 810 520V570H-10Z", "#D5DEEA"), path("M-10 566C100 510 200 540 320 520S600 540 810 500V580H-10Z", "#C2CFDF"), rect(0, 560, W, 440, "url(#lake)"),
        *[path(f"M{x - w} {y}Q{x} {y - 5} {x + w} {y}", stroke=WHITE, width=3, extra='opacity=".75"') for x, y, w in [(140, 620, 90), (640, 604, 110), (400, 790, 230), (120, 850, 120), (690, 842, 130), (380, 890, 170), (250, 950, 140), (600, 960, 150)]],
        reflect(232, 1), reflect(568, -1), swan(232, 640, 2.1, 1, False, SLATE), swan(568, 640, 2.1, -1, False, SLATE), crown(400, 250, 1.15), bush(40, 980, 120), bush(760, 980, 120), bush(20, 40, 90), bush(780, 40, 90),
    ]


def photo_3():
    """Cỗ xe trắng mạ vàng."""
    wheel = lambda x, r: circle(x, 800, r, "none", f'stroke="{GOLD_DEEP}" stroke-width="17"') + circle(x, 800, r, "none", 'stroke="url(#foil)" stroke-width="12"') + "".join(path(f"M{x} 800L{n(x + r * math.cos(math.radians(a)))} {n(800 + r * math.sin(math.radians(a)))}", stroke=GOLD, width=6) for a in range(0, 360, 30)) + circle(x, 800, 17, "url(#foil)", f'stroke="{GOLD_DEEP}" stroke-width="2"')
    window = lambda d: path(d, "url(#glass)", GOLD_DEEP, 2) + path(d, "none", "url(#foil)", 7)
    return [
        f'<defs>{DEFS}{MARBLE}{glow("sun", WHITE, 1)}{shade("sky", "#C6D4E8", "#F7F9FC")}{shade("glass", NAVY_LIGHT, NAVY)}</defs>', rect(0, 0, W, H, "url(#sky)"), circle(400, 480, 470, "url(#sun)"),
        *[path(f"M{x} 700V{y}Q{x} {y - 60} {x + 26} {y - 110}Q{x + 52} {y - 60} {x + 52} {y}V700Z", c) for x, y, c in [(-14, 420, "#CFD9E4"), (54, 470, "#DBE3EC"), (694, 470, "#DBE3EC"), (762, 420, "#CFD9E4")]],
        rect(0, 700, W, 300, "#E4E9F0"), path("M0 1000L200 860H640L800 1000Z", WHITE), ellipse(410, 900, 330, 22, SLATE, 'opacity=".28"'),
        path("M120 770C190 690 230 720 270 730H560C620 730 640 690 700 720C740 740 720 786 690 770", stroke=GOLD_DEEP, width=16), path("M120 770C190 690 230 720 270 730H560C620 730 640 690 700 720C740 740 720 786 690 770", stroke="url(#foil)", width=11),
        path("M226 420C216 560 240 690 320 724H510C590 690 614 560 604 420C600 340 540 312 415 312S230 340 226 420Z", "url(#marble)", GOLD_DEEP, 3), path("M208 420C208 326 300 278 415 278S622 326 622 420C560 396 270 396 208 420Z", WHITE, GOLD_DEEP, 3), path("M208 420C270 396 560 396 622 420", stroke="url(#foil)", width=11),
        window("M352 452H478V566C440 580 390 580 352 566Z"), window("M252 456H328V566C300 558 268 540 256 512Z"), window("M578 456H502V566C530 558 562 540 574 512Z"), path("M340 440V722M490 440V722", stroke=GOLD, width=4), group([path(SHIELD, "url(#enamel)", GOLD, 6)], 415, 648, .5),
        path("M356 457C384 480 380 530 356 561ZM474 457C446 480 450 530 474 561Z", WHITE, SILVER, 1.5), crown(415, 268, 1.35), path("M196 590C176 560 176 520 196 500C216 520 216 560 196 590ZM634 590C614 560 614 520 634 500C654 520 654 560 634 590Z", "#FFE9B0", GOLD_DEEP, 4),
        wheel(232, 92), wheel(608, 74), bush(60, 930, 100), bush(750, 940, 100), bush(250, 985, 50), bush(560, 988, 50),
    ]


# Trang phục màu nắng của mẫu Vườn Sớm đổi sang vest xanh hoàng gia và váy trắng
ROYAL_WEAR = {"#C9B48C": "#26366A", "#E6D3AB": NAVY_LIGHT, "#DCC79B": "#2C3E78", "#F0E6CC": "#DDE3EB", "#FFFDF6": WHITE, "#E8705A": "#E9CF8C", "#F2A08C": "#FBF3DA"}


def swan_scenes(garden):
    return {"thien-nga": (lambda: photo_1(group([recolor(garden(), ROYAL_WEAR)], 0, 0)), photo_2, photo_3)}
