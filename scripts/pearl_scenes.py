"""Tranh của mẫu Ngọc Trai: hoa và giấy trắng nhiều lớp, ngọc trai, nét vàng mảnh.

`pearl_scenes` là ảnh mẫu cho album; các hình còn lại dùng cho bìa ở draw-covers.py.
Mọi thứ đều trắng nên chiều sâu chỉ dựa vào chuyển sắc và bóng, không dùng filter vì điện thoại yếu vẽ chậm.
"""
from drawing import H, W, circle, ellipse, glow, group, n, path, recolor, rect, shade
from europe_scenes import polar

WHITE, MILK, PEARL, MIST, STONE, GOLD, GOLD_LIGHT, GOLD_DEEP = "#FFFFFF", "#FAF8F5", "#EFECE7", "#DDD8D0", "#BDB6AB", "#C6A15B", "#EBD5A3", "#94702F"
DEFS = "".join([
    f'<linearGradient id="petal" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#C9C2B7"/><stop offset=".45" stop-color="#EDE9E3"/><stop offset="1" stop-color="{WHITE}"/></linearGradient>',
    f'<linearGradient id="leaf" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#CFC9BF"/><stop offset="1" stop-color="{WHITE}"/></linearGradient>',
    f'<linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{GOLD_LIGHT}"/><stop offset=".5" stop-color="{GOLD}"/><stop offset="1" stop-color="{GOLD_DEEP}"/></linearGradient>',
    f'<radialGradient id="pearl" cx=".36" cy=".3" r=".75"><stop offset="0" stop-color="{WHITE}"/><stop offset=".45" stop-color="#F6F1EA"/><stop offset=".8" stop-color="#D9D0C6"/><stop offset="1" stop-color="#EDE6DF"/></radialGradient>',
    glow("hush", "#6F675B", .5),
])


def pearl(x, y, r):
    return ellipse(x + r * .25, y + r * .5, r * 1.35, r * 1.2, "url(#hush)", 'opacity=".55"') + circle(x, y, r, "url(#pearl)") + circle(x - r * .34, y - r * .38, r * .2, WHITE)


def pearls(points, r):
    return "".join(pearl(x, y, r * (1.35 if i % 4 == 2 else 1)) for i, (x, y) in enumerate(points))


def swag(x0, y0, x1, y1, sag, count):
    """Các điểm trên một chuỗi ngọc võng xuống."""
    return [(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + sag * 4 * t * (1 - t)) for t in (i / (count - 1) for i in range(count))]


def peony_shape():
    """Mẫu đơn xếp bằng giấy trắng: năm vòng cánh, vòng trong đổ bóng lên vòng ngoài."""
    r, turn = 100, 0
    items = [ellipse(r * .1, r * .16, r * 1.22, r * 1.18, "url(#hush)", 'opacity=".75"')]
    for ring, (size, count) in enumerate([(1, 9), (.83, 8), (.65, 7), (.47, 6), (.3, 5)]):
        s = r * size
        petal = f"M0 0C{n(-s * .5)} {n(-s * .22)} {n(-s * .56)} {n(-s * .86)} {n(-s * .2)} {n(-s * .98)}C{n(-s * .1)} {n(-s * 1.02)} {n(-s * .04)} {n(-s * .96)} 0 {n(-s * .93)}C{n(s * .06)} {n(-s * .98)} {n(s * .14)} {n(-s * 1.02)} {n(s * .24)} {n(-s * .96)}C{n(s * .56)} {n(-s * .82)} {n(s * .48)} {n(-s * .22)} 0 0Z"
        if ring:
            items.append(circle(0, 0, s * 1.16, "url(#hush)", 'opacity=".5"'))
        items += [path(petal, "url(#petal)", "#DAD4CB", max(.5, r * .006), f'transform="rotate({n(turn + ring * 23 + i * 360 / count)})"') for i in range(count)]
    items += [circle(0, 0, r * .16, "url(#hush)")] + [circle(*polar(0, 0, r * d, a), r * .035, "url(#gold)") for d, step in ((.1, 45), (.045, 120)) for a in range(0, 360, step)]
    return "".join(items)


def use(name, x, y, scale, turn=0):
    return f'<use href="#{name}" transform="translate({n(x)} {n(y)}) rotate({n(turn)}) scale({scale:.3f})"/>'


def peony(x, y, r, turn=0):
    return use("peony", x, y, r / 100, turn % 40)


def leaf_shape(fill, rib):
    size = 100
    blade = f"M0 0C{n(size * .34)} {n(-size * .28)} {n(size * .3)} {n(-size * .76)} 0 {n(-size)}C{n(-size * .3)} {n(-size * .76)} {n(-size * .34)} {n(-size * .28)} 0 0Z"
    return group([path(blade, "#6F675B", extra=f'opacity=".13" transform="translate({n(size * .04)} {n(size * .05)})"'), path(blade, fill, "#DAD4CB" if fill != "url(#gold)" else None, .8), path(f"M0 0V{n(-size * .86)}", stroke=rib, width=1.6)])


def paper_leaf(x, y, size, turn, name="white-leaf"):
    return use(name, x, y, size / 100, turn)


def branch(x, y, size, turn, count=5, name="white-leaf", stem=STONE):
    """Nhành lá đối xứng."""
    items = [path(f"M0 0Q{n(size * .06)} {n(-size * .5)} 0 {n(-size)}", stroke=stem, width=max(.9, size * .01))]
    for i in range(count):
        t = .18 + .74 * i / count
        items += [paper_leaf(size * .03, -size * t, size * .34 * (1.1 - t * .5), a, name) for a in (-52, 52)]
    return group(items + [paper_leaf(0, -size * .92, size * .24, 0, name)], x, y, 1, turn)


def gold_branch(x, y, size, turn, count=5):
    return branch(x, y, size, turn, count, "gold-leaf", GOLD)


BASE = DEFS
DEFS += f'<g id="peony">{peony_shape()}</g><g id="white-leaf">{leaf_shape("url(#leaf)", MIST)}</g><g id="gold-leaf">{leaf_shape("url(#gold)", GOLD_LIGHT)}</g>'


def layers(shapes, width, height, rim=GOLD):
    """Các tấm giấy trắng chồng lên nhau, mỗi tấm đổ bóng xuống tấm dưới; tấm trên cùng viền vàng mảnh."""
    fills = [PEARL, "#F5F2EE", MILK, WHITE]
    out = []
    for i, d in enumerate(shapes):
        out += [path(d, "#6F675B", "#6F675B", w, f'opacity="{o}" transform="translate(0 {dy})"') for w, o, dy in ((11, .025, -2), (7, .04, -1.5), (3, .06, -1))]
        out.append(path(d, fills[len(fills) - len(shapes) + i], rim if i == len(shapes) - 1 else None, 1.2))
    return "".join(out)


def pearl_1(couple):
    arch = lambda r, fill, extra="": path(f"M{400 - r} 940V{470}A{r} {r} 0 0 1 {400 + r} 470V940Z", fill, extra=extra)
    return [
        f'<defs>{DEFS}{shade("wall", WHITE, "#E9E5DF")}</defs>', rect(0, 0, W, H, "url(#wall)"), *[arch(r, "#6F675B", 'opacity=".07"') + arch(r - 5, c) for r, c in ((372, MILK), (326, PEARL), (280, "#E3DED7"))], path("M160 940V470A240 240 0 0 1 640 470V940", stroke="url(#gold)", width=5),
        rect(0, 936, W, 64, MILK), ellipse(400, 950, 330, 26, "#6F675B", 'opacity=".16"'), group([recolor(couple, {"#1B0509": "#2B2B30", "#120306": "#1D1D22", "#E3A79C": GOLD, "#F6D9D3": "#E4DFD8", "#FBEDE8": WHITE})], 72, 172, .8),
        branch(110, 330, 190, -40), branch(690, 330, 190, 40), branch(250, 180, 170, -80), branch(550, 180, 170, 80), gold_branch(170, 240, 130, -10), gold_branch(630, 240, 130, 10), peony(400, 130, 100), peony(258, 172, 78, 20), peony(542, 172, 78, 40), peony(152, 280, 74, 10), peony(648, 280, 74, 60),
        branch(80, 900, 170, 24), branch(720, 900, 170, -24), peony(80, 920, 88, 30), peony(720, 920, 88), peony(186, 962, 56, 15), peony(614, 962, 56, 45),
    ]


def pearl_2():
    ring = lambda x, y, r: circle(x + 5, y + 9, r, "none", 'stroke="#6F675B" stroke-width="20" opacity=".16"') + circle(x, y, r, "none", 'stroke="url(#gold)" stroke-width="19"') + circle(x, y, r + 5, "none", f'stroke="{GOLD_LIGHT}" stroke-width="3"')
    diamond = group([ellipse(4, 14, 50, 32, "url(#hush)"), path("M-40 -14L-20 -36H20L40 -14L0 34Z", "#F4F9FC", "#AEBAC2", 3), path("M-40 -14H40M-20 -36L-12 -14L0 34L12 -14L20 -36M-12 -14L0 -36L12 -14", stroke="#C4D0D8", width=2.5)], 330, 486)
    silk = "".join(path(f"M-40 {y}C160 {y - 120} 300 {y + 130} 520 {y - 10}S760 {y - 60} 860 {y - 130}", stroke=c, width=w, extra='opacity=".7"') for y, c, w in ((180, MIST, 40), (300, WHITE, 60), (470, "#E4DFD8", 46), (620, WHITE, 70), (800, MIST, 40), (930, WHITE, 60)))
    return [
        f'<defs>{DEFS}{shade("silk", MILK, "#E6E1DA")}</defs>', rect(0, 0, W, H, "url(#silk)"), silk, branch(630, 330, 270, 38, 6), branch(300, 200, 230, -62), gold_branch(420, 300, 210, -24), gold_branch(720, 330, 190, 8), peony(610, 200, 172, 12), peony(390, 130, 108, 30),
        branch(180, 820, 260, -120, 6), branch(420, 880, 220, 96), gold_branch(330, 780, 200, 60), peony(180, 830, 168, 40), peony(376, 900, 96), ring(330, 602, 112), ring(478, 632, 104), diamond, pearls(swag(560, 800, 800, 640, 60, 13), 11), pearls(swag(-6, 470, 190, 610, 50, 11), 11),
    ]


def pearl_3():
    def tier(y, w, h):
        return rect(400 - w / 2, y, w, h, "url(#cake)", 10) + ellipse(400, y + 5, w / 2, w * .045, WHITE) + pearls([(400 - w / 2 + 8 + i * (w - 16) / round(w / 20), y + h - 4) for i in range(round(w / 20) + 1)], 8)
    lace = "".join(path(f"M{x} 640Q{x + 32} 690 {x + 64} 640", stroke=GOLD, width=3) + circle(x + 32, 676, 5, "url(#gold)") for x in range(208, 590, 64))
    return [
        f'<defs>{DEFS}{shade("wall", WHITE, "#E9E5DF")}<linearGradient id="cake"><stop offset="0" stop-color="#D8D2C9"/><stop offset=".28" stop-color="{WHITE}"/><stop offset=".7" stop-color="#F6F3EF"/><stop offset="1" stop-color="#CFC8BE"/></linearGradient></defs>', rect(0, 0, W, H, "url(#wall)"),
        circle(400, 400, 330, "#6F675B", 'opacity=".06"'), circle(400, 392, 328, MILK), circle(400, 392, 330, "none", 'stroke="url(#gold)" stroke-width="6"'), rect(0, 860, W, 140, MILK), rect(0, 858, W, 4, MIST), ellipse(400, 880, 300, 26, "#6F675B", 'opacity=".2"'), path("M360 800H440L470 876H330Z", "url(#cake)"), ellipse(400, 800, 250, 26, "url(#gold)"), ellipse(400, 793, 250, 24, WHITE),
        tier(610, 384, 184), lace, tier(440, 280, 172), *[path(f"M{x} 456V594", stroke=MIST, width=3) for x in range(280, 540, 20)], tier(300, 184, 142), *[circle(400 + dx, 340 + dy, 4.5, "url(#gold)") for dx in range(-70, 71, 28) for dy in (0, 28, 56)],
        branch(400, 280, 130, -50, 4), branch(400, 280, 130, 50, 4), gold_branch(400, 270, 120, 4), peony(400, 250, 84), peony(500, 450, 72, 30), branch(290, 640, 110, -70, 4), peony(276, 640, 78, 10), peony(200, 730, 54, 50), gold_branch(560, 470, 100, 60, 4), peony(566, 500, 46, 12),
        branch(110, 960, 190, 30), branch(690, 960, 190, -30), peony(100, 940, 98, 20), peony(706, 940, 98, 50), peony(216, 978, 58), peony(590, 978, 58, 33),
    ]


def pearl_scenes(evening):
    return {"ngoc-trai": (lambda: pearl_1(evening()), pearl_2, pearl_3)}
