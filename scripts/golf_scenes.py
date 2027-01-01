"""Tranh của mẫu Đồi Xanh: sân golf màu pastel lúc sáng sớm, cờ hồng phấn trên đồi cỏ sọc.

Cỏ sân golf được cắt thành sọc sáng tối xen kẽ; các sọc chụm về chân trời nên tranh có chiều sâu dù rất ít chi tiết.
"""
import math

from drawing import H, W, circle, curve, ellipse, group, n, path, rect, recolor

IVORY, MINT, SAGE, MOSS, INK = "#FAF9F2", "#DCEADB", "#B9D3B6", "#8FB391", "#26402F"
BLUSH, ROSE, SAND, LAKE, GOLD, WHITE = "#F8DCD3", "#E9A79B", "#F7EBD3", "#CFE4EC", "#B8934E", "#FFFFFF"


def stops(items):
    return "".join(f'<stop offset="{o}" stop-color="{c}"' + (f' stop-opacity="{a[0]}"' if a else "") + "/>" for o, c, *a in items)


def down(name, items):
    return f'<linearGradient id="{name}" x2="0" y2="1">{stops(items)}</linearGradient>'


DEFS = "".join([
    down("dawn", ((0, "#F6D3CB"), (.42, "#FBE9DD"), (.75, "#FBF6E9"), (1, "#EEF4EA"))),
    '<linearGradient id="brass" x2="1" y2="1">' + stops(((0, "#8F6C2E"), (.3, "#EBD39B"), (.5, "#B8934E"), (.72, "#F6E6BC"), (1, "#9A7636"))) + "</linearGradient>",
    '<linearGradient id="silk" x2="1" y2="0">' + stops(((0, "#D98E82"), (.35, "#F6C6BB"), (.6, "#E9A79B"), (1, "#F9D8CF"))) + "</linearGradient>",
    '<radialGradient id="ball" cx=".5" cy=".5" r=".5" fx=".36" fy=".3">' + stops(((.1, WHITE), (.55, "#FBFAF5"), (.85, "#DEE3DA"), (1, "#C3CCC0"))) + "</radialGradient>",
    '<radialGradient id="sun">' + stops(((0, WHITE, .95), (.45, "#FFF6E6", .6), (1, "#FFF6E6", 0))) + "</radialGradient>",
    '<filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>',
])


def turf(name, d, light, dark, eye, top, bottom, left, right, count=15):
    """Mảng cỏ sọc: các sọc toả ra từ điểm `eye` ở phía chân trời, càng gần người xem càng rộng và đậm."""
    (ex, ey), step = eye, (right - left) / count
    bands = "".join(f"M{n(ex)} {n(ey)}L{n(left + i * step)} {n(bottom)}H{n(left + (i + 1) * step)}Z" for i in range(0, count, 2))
    return (f'<defs><clipPath id="{name}c"><path d="{d}"/></clipPath>' + f'<linearGradient id="{name}" gradientUnits="userSpaceOnUse" x1="0" y1="{n(top)}" x2="0" y2="{n(bottom)}">{stops(((0, light), (1, dark)))}</linearGradient></defs>'
            + path(d, f"url(#{name})") + f'<g clip-path="url(#{name}c)">' + path(bands, WHITE, extra='opacity=".26"') + "</g>")


def tree(x, y, r, tone=SAGE, shade=MOSS):
    return "".join([rect(x - r * .06, y - r * .5, r * .12, r * .55, "#B79E83"), ellipse(x, y - r * 1.15, r * .74, r * .92, shade), ellipse(x - r * .12, y - r * 1.24, r * .58, r * .74, tone), ellipse(x - r * .24, y - r * 1.44, r * .28, r * .34, WHITE, 'opacity=".28"')])


def flag(x, y, height, scale=1.0):
    """Cờ golf: cán vàng, lá cờ lụa hồng phấn phất sang phải, lỗ golf ở chân."""
    w, h, t = 92 * scale, 56 * scale, y - height
    cloth = f"M{n(x)} {n(t + 4)}C{n(x + w * .3)} {n(t - h * .16)} {n(x + w * .5)} {n(t + h * .34)} {n(x + w)} {n(t + h * .3)}C{n(x + w * .72)} {n(t + h * .52)} {n(x + w * .34)} {n(t + h * .7)} {n(x)} {n(t + h)}Z"
    heart = f"M0 9C-15 -1 -9 -13 0 -5C9 -13 15 -1 0 9Z"
    return "".join([
        ellipse(x, y, 15 * scale, 4.6 * scale, "#5F8064"), ellipse(x, y + 1.2 * scale, 12.5 * scale, 3.2 * scale, "#3F5E46"),
        path(f"M{n(x)} {n(y)}L{n(x + height * .42)} {n(y + 10 * scale)}", stroke="#5F8064", width=4 * scale, extra='opacity=".3"'),
        rect(x - 1.9 * scale, t, 3.8 * scale, height, "url(#brass)", 1.9 * scale), path(cloth, "url(#silk)"),
        f'<path d="{heart}" fill="{WHITE}" opacity=".9" transform="translate({n(x + w * .29)} {n(t + h * .46)}) scale({1.05 * scale:.2f})"/>', circle(x, t - 2 * scale, 4.6 * scale, "url(#brass)")])


def ball(x, y, r, grounded=True):
    """Bóng golf: lỗ lõm xếp so le, nhỏ và dẹt dần về mép để thấy tròn."""
    pits = []
    for i in range(-6, 7):
        for j in range(-6, 7):
            u, v = (j + (i % 2) * .5) * .168, i * .146
            d = math.hypot(u, v)
            if d < .93:
                pits.append(ellipse(u * r, v * r, r * .055 * math.sqrt(1 - d * d * .85), r * .055, "#D3DACF", 'opacity=".8"'))
    shadow = ellipse(r * .25, r * .92, r * 1.05, r * .3, "#4F6F55", 'opacity=".4"' + (' filter="url(#soft)"' if r > 20 else ""))
    return group([shadow if grounded else "", circle(0, 0, r, "url(#ball)"), *(pits if r > 6 else [])], x, y)


def bunker(x, y, w, h):
    shape = lambda k: f"M{n(x - w * k)} {n(y)}C{n(x - w * k)} {n(y - h * k)} {n(x - w * .3)} {n(y - h * .5 * k)} {n(x)} {n(y - h * .8 * k)}S{n(x + w * k)} {n(y - h * k)} {n(x + w * k)} {n(y + h * .1)}S{n(x + w * .3)} {n(y + h * .9 * k)} {n(x - w * .1)} {n(y + h * .7 * k)}S{n(x - w * k)} {n(y + h * .8 * k)} {n(x - w * k)} {n(y)}Z"
    return path(shape(1), "#DCC9A3") + path(shape(.93), SAND, extra='transform="translate(0 1.5)"')


def course(w, base):
    """Cảnh sân golf rộng 390 đơn vị: trời hồng, đồi xa, hồ và đường cỏ uốn. `base` là chân trời."""
    y = lambda v: n(base + v)
    return "".join([
        rect(0, 0, w, base + 260, "url(#dawn)"), circle(118, base - 62, 150, "url(#sun)"), circle(118, base - 62, 46, WHITE, 'opacity=".85"'),
        path(f"M0 {y(-6)}C50 {y(-40)} 104 {y(-30)} 156 {y(-10)}S270 {y(-54)} 390 {y(-26)}V{y(70)}H0Z", "#DDE6E4"),
        path(f"M0 {y(18)}C80 {y(-14)} 150 {y(6)} 214 {y(10)}S330 {y(-20)} 390 {y(-4)}V{y(90)}H0Z", "#CFE0D2"),
        *[tree(x, base + v, r, "#C9DDC8", "#AECAB0") for x, v, r in ((22, 22, 20), (52, 17, 15), (372, 12, 22), (340, 11, 16))],
        turf("far", f"M0 {y(40)}C70 {y(8)} 170 {y(22)} 250 {y(20)}S350 {y(8)} 390 {y(16)}V{y(260)}H0Z", "#DDECD7", "#A9CBA6", (260, base - 30), base + 10, base + 260, -260, 640, 21),
        path(f"M0 {y(86)}C60 {y(54)} 130 {y(56)} 186 {y(66)}S232 {y(92)} 150 {y(100)}S40 {y(106)} 0 {y(116)}Z", "#A9C9C9"), path(f"M0 {y(89)}C60 {y(58)} 130 {y(60)} 184 {y(69)}S226 {y(90)} 148 {y(97)}S40 {y(103)} 0 {y(113)}Z", LAKE),
        path(f"M20 {y(88)}H78M52 {y(95)}H120M96 {y(75)}H150", stroke=WHITE, width=1.6, extra='opacity=".8"'),
        bunker(322, base + 62, 44, 13),
    ])


def near(crest, edge, w=390, name="near"):
    """Đồi cỏ gần nhất, dốc lên bên phải. `crest` là độ cao đỉnh, `edge` là nơi cỏ dừng."""
    c = lambda v: n(crest + v)
    line = f"M0 {c(64)}C90 {c(44)} 150 {c(8)} 262 {c(0)}S360 {c(10)} {w} {c(18)}"
    return turf(name, f"M0 {c(64)}C90 {c(44)} 150 {c(8)} 262 {c(0)}S360 {c(10)} {w} {c(18)}V{edge}H0Z", "#CBE2C4", "#9DC29C", (250, crest - 90), crest, edge, -420, 800, 19) + path(line, stroke="#F4FAEF", width=1.4, extra='opacity=".55"')


def brim(y, bottom, w=390):
    """Mép giấy ngà viền vàng, lượn như sườn đồi, phủ lên chân đồi cỏ."""
    line = f"M0 {n(y)}C110 {n(y - 34)} 210 {n(y + 26)} {w} {n(y - 12)}"
    return path(f"{line}V{bottom}H0Z", "#6E9473", extra='opacity=".35" filter="url(#soft)" transform="translate(0 -3)"') + path(f"{line}V{bottom}H0Z", IVORY) + path(line, stroke="url(#brass)", width=2.4)


# ---------- Ảnh mẫu ----------
DRESS = {"#E6D3AB": "#C4D8CC", "#C9B48C": "#A9C2B3", "#DCC79B": "#B6CDBF", "#E8705A": ROSE, "#F2A08C": "#F6C6BB", "#FFFDF6": WHITE, "#F0E6CC": "#EEF0E8"}


def wide(items):
    return group(items, 0, 0, W / 390)


def photo_1(couple):
    """Hai người nắm tay đi lên đồi cỏ, cờ golf ở phía trước."""
    return [f"<defs>{DEFS}</defs>", wide([course(390, 226), near(300, 488), flag(306, 322, 168, .8)]), ellipse(410, 906, 210, 20, "#5F8064", 'opacity=".35" filter="url(#soft)"'), couple, ball(690, 872, 17)]


def photo_2():
    """Hai chiếc nhẫn tựa vào bóng golf trên mặt cỏ."""
    ring = lambda x, y, r: circle(x, y, r, "none", 'stroke="#8F6C2E" stroke-width="19"') + circle(x, y - 2, r, "none", 'stroke="url(#brass)" stroke-width="14"')
    gem = group([path("M-34 -10L-18 -32H18L34 -10L0 30Z", "#E4F0F2"), path("M-34 -10H34L0 30ZM-18 -32L-10 -10L0 30L10 -10L18 -32", stroke="#A9C9C9", width=3), path("M-18 -32L-10 -10H-34Z", WHITE)], 548, 548, 1.15)
    return [f"<defs>{DEFS}</defs>", wide([course(390, 168)]), turf("lawn", "M0 560C240 480 560 500 800 590V1000H0Z", "#CBE2C4", "#8FBA90", (420, 250), 500, 1000, -900, 1800, 19),
            ball(330, 636, 186), ellipse(566, 824, 170, 20, "#4F6F55", 'opacity=".4" filter="url(#soft)"'), ring(470, 716, 104), ring(600, 700, 116), group([gem], 52, 6)]


def photo_3():
    """Xe golf cưới buộc bóng bay."""
    wheel = lambda x: circle(x, 800, 56, "#5E7465") + circle(x, 800, 38, IVORY) + circle(x, 800, 30, "none", f'stroke="{GOLD}" stroke-width="5"') + circle(x, 800, 9, GOLD)
    balloon = lambda x, y, r, c: path(f"M{x} {n(y + r * 1.2)}C{n(x + 20)} {n(y + r * 2)} 196 560 176 690", stroke=GOLD, width=2.5) + ellipse(x, y, r, r * 1.2, c) + ellipse(x - r * .34, y - r * .46, r * .2, r * .32, WHITE, 'opacity=".6"')
    cart = [ellipse(430, 856, 300, 20, "#4F6F55", 'opacity=".4" filter="url(#soft)"'), *[balloon(*b) for b in ((96, 330, 52, "#F6C6BB"), (196, 268, 58, "#F9E9C4"), (290, 350, 48, "#CFE4EC"), (148, 430, 44, "#B9D3B6"))],
            rect(232, 452, 11, 250, "url(#brass)"), rect(592, 452, 11, 220, "url(#brass)"), path("M188 458C188 424 212 414 250 414H588C630 414 652 430 656 458Z", WHITE), path("M188 458H656C656 466 652 470 644 470H200C192 470 188 466 188 458Z", ROSE),
            path("M286 640C286 600 296 580 322 580H336C352 580 356 592 356 610V690H286Z", "#F6C6BB"), rect(286, 668, 190, 42, "#E9A79B", 18),
            path("M520 690L556 590", stroke="#5E7465", width=9), path("M534 584L582 600", stroke="#5E7465", width=11),
            path("M140 704C140 690 150 682 166 682H500C520 682 524 664 534 648C546 628 570 624 604 628C672 636 714 668 722 730V790C722 802 714 808 702 808H158C146 808 140 800 140 788Z", "#E5EFE2"),
            path("M140 752H722V790C722 802 714 808 702 808H158C146 808 140 800 140 788Z", "#B9D3B6"), path("M142 752H722", stroke=GOLD, width=3), circle(690, 712, 15, "#FFF6E6", f'stroke="{GOLD}" stroke-width="4"'),
            f'<path d="M0 9C-15 -1 -9 -13 0 -5C9 -13 15 -1 0 9Z" fill="{ROSE}" transform="translate(330 722) scale(2.1)"/>', wheel(262), wheel(612)]
    return [f"<defs>{DEFS}</defs>", wide([course(390, 226)]), turf("lawn", "M0 700C240 610 560 620 800 690V1000H0Z", "#CBE2C4", "#96BE96", (420, 360), 620, 1000, -900, 1800, 19), *cart]


def golf_scenes(garden_couple):
    return {"doi-xanh": (lambda: photo_1(recolor(garden_couple(), DRESS)), photo_2, photo_3)}
