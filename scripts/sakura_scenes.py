"""Tranh của mẫu Anh Đào: trăng tròn, núi sương, hồ nước và cành anh đào hồng phấn.

Bông hoa chỉ vẽ một lần rồi dùng lại bằng <use>. Vị trí hoa lấy từ `random` có seed, nên vẽ lại vẫn ra đúng tranh cũ.
"""
import math
import random

from drawing import H, W, circle, ellipse, glow, group, n, path, recolor, rect, shade

WHITE, MIST, BLUSH, PINK, ROSE, WINE, BARK, BARK_LIGHT, COPPER = "#FFFFFF", "#FFF6F7", "#FBDDE3", "#F5B8C6", "#E58CA4", "#A63D62", "#6B4148", "#96656B", "#D9A08F"
TONES = [("#FFFFFF", "#F8C6D2"), ("#FFEFF2", "#F09FB5"), ("#FCD3DC", "#E27D99")]


def use(name, x, y, scale=1, turn=0):
    return f'<use href="#{name}" transform="translate({n(x)} {n(y)}) rotate({n(turn)}) scale({scale:.3f})"/>'


def blossom(i):
    """Hoa năm cánh có khía ở đầu cánh, bán kính 20."""
    light, dark = TONES[i]
    petal = "M0 0C-10 -4 -13 -14 -7 -19C-5 -20.500 -3 -20 -1.500 -18.500L0 -16.500L1.500 -18.500C3 -20 5 -20.500 7 -19C13 -14 10 -4 0 0Z"
    return "".join([
        f'<radialGradient id="bloom{i}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="20"><stop offset="0" stop-color="{WINE}" stop-opacity=".75"/><stop offset=".3" stop-color="{dark}"/><stop offset="1" stop-color="{light}"/></radialGradient>',
        f'<g id="sakura{i}">', *[path(petal, f"url(#bloom{i})", ROSE, .6, f'stroke-opacity=".6" transform="rotate({a})"') for a in range(0, 360, 72)],
        *[path(f"M0 0L{n(math.sin(math.radians(a)) * 8)} {n(-math.cos(math.radians(a)) * 8)}", stroke=WINE, width=.6) + circle(math.sin(math.radians(a)) * 8.5, -math.cos(math.radians(a)) * 8.5, 1.1, "#F6D48A") for a in range(20, 380, 45)], "</g>",
    ])


DEFS = "".join([
    *[blossom(i) for i in range(3)],
    f'<g id="bud">{path("M0 0Q2 6 0 12", stroke=BARK, width=1.6)}{path("M0 12C-7 14 -7 24 0 29C7 24 7 14 0 12Z", ROSE)}{path("M0 14C-3 17 -3 23 0 28", PINK)}</g>',
    f'<g id="fall">{path("M0 -9C-7 -5 -8 4 0 9C8 4 7 -5 2 -9L1 -6Z", PINK, ROSE, .5)}</g>',
    glow("halo", WHITE, .95), glow("dusk", "#8C4A5E", .3),
    f'<radialGradient id="moon" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="{WHITE}"/><stop offset=".6" stop-color="#FFF4F0"/><stop offset="1" stop-color="#FBDCD8"/></radialGradient>',
])


def moon(x, y, r):
    return circle(x, y, r * 1.55, "url(#halo)") + circle(x, y, r, "url(#moon)") + "".join(circle(x + dx * r, y + dy * r, s * r, "#F3C6C8", 'opacity=".2"') for dx, dy, s in ((-.42, -.4, .2), (.44, .46, .24), (.55, -.2, .11), (-.5, .42, .13)))


def bough(points, width, seed, size=1.0, density=1.0, spread=1.0):
    """Cành cây thuôn dần theo các điểm, hoa kết chùm quanh cành và dày hơn ở ngọn."""
    random.seed(seed)
    steps = []
    for (x0, y0), (x1, y1) in zip(points, points[1:]):
        count = max(2, int(math.hypot(x1 - x0, y1 - y0) / 8))
        steps += [(x0 + (x1 - x0) * i / count, y0 + (y1 - y0) * i / count) for i in range(count)]
    steps.append(points[-1])
    # Làm mềm đường gãy: lấy trung bình mỗi điểm với hàng xóm vài lần
    for _ in range(6):
        steps = [steps[0], *[((a[0] + 2 * b[0] + c[0]) / 4, (a[1] + 2 * b[1] + c[1]) / 4) for a, b, c in zip(steps, steps[1:], steps[2:])], steps[-1]]
    total = len(steps) - 1
    left, right = [], []
    for i, (x, y) in enumerate(steps):
        px, py = steps[max(0, i - 1)]
        qx, qy = steps[min(total, i + 1)]
        a = math.atan2(qy - py, qx - px)
        w = width * (1 - i / total) ** .8 / 2 + .5
        left.append((x - math.sin(a) * w, y + math.cos(a) * w))
        right.append((x + math.sin(a) * w, y - math.cos(a) * w))
    wood = path("M" + "L".join(f"{n(x)} {n(y)}" for x, y in left + right[::-1]) + "Z", BARK) + path("M" + "L".join(f"{n(x)} {n(y)}" for x, y in right[: int(total * .85)]), stroke=BARK_LIGHT, width=max(.6, width * .12))
    twigs, flowers = [], []
    for i in range(int(total * .12), total + 1, max(1, int(3.2 / density))):
        x, y = steps[i]
        for _ in range(random.choice((1, 2, 2, 3))):
            a, r = random.uniform(0, math.tau), random.uniform(0, 26) * size * spread
            fx, fy = x + math.cos(a) * r, y + math.sin(a) * r * .8
            if r > 12 * size:
                twigs.append(path(f"M{n(x)} {n(y)}L{n(fx)} {n(fy)}", stroke=BARK, width=max(.7, width * .09)))
            flowers.append((random.random(), use(f"sakura{random.choice((0, 0, 1, 1, 2))}", fx, fy, size * random.uniform(.55, 1.0), random.uniform(0, 72))))
        if random.random() < .22:
            flowers.append((0, use("bud", x, y, size * .75, random.uniform(-50, 50))))
    return "".join(twigs) + wood + "".join(f for _, f in sorted(flowers, key=lambda f: f[0]))


def petals(count, box, seed, size=1.0):
    random.seed(seed)
    x0, y0, x1, y1 = box
    return "".join(use("fall", random.uniform(x0, x1), random.uniform(y0, y1), size * random.uniform(.5, 1), random.uniform(0, 360)) for _ in range(count))


def ridge(y, height, color_top, color_bottom, seed, name, width=390):
    """Một dãy núi mờ dần xuống sương."""
    random.seed(seed)
    count = 7
    xs = [i * width / (count - 1) for i in range(count)]
    ys = [y - height * (random.uniform(.55, 1) if i % 2 else random.uniform(.05, .4)) for i in range(count)]
    d = f"M-4 {n(ys[0])}"
    for x0, y0, x1, y1 in zip(xs, ys, xs[1:], ys[1:]):
        d += f"C{n(x0 + (x1 - x0) * .45)} {n(y0)} {n(x0 + (x1 - x0) * .6)} {n(y1)} {n(x1)} {n(y1)}"
    return f'<linearGradient id="{name}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{color_top}"/><stop offset="1" stop-color="{color_bottom}" stop-opacity="0"/></linearGradient>' + path(d + f"L{width + 4} {n(ys[-1])}V{n(y + height * .5)}H-4Z", f"url(#{name})")


def bridge(x, y, s):
    """Cầu cong sơn hồng đậm, có bóng dưới nước."""
    rail = "M-150 0Q0 -92 150 0"
    posts = "".join(path(f"M{px} {n(-46 * (1 - (px / 150) ** 2))}v-26", stroke=WINE, width=5) + circle(px, -46 * (1 - (px / 150) ** 2) - 29, 4, COPPER) for px in (-140, -100, -60, -20, 20, 60, 100, 140))
    deck = path("M-150 0Q0 -92 150 0V12Q0 -76 -150 12Z", "#C25B7E") + path("M-150 0Q0 -92 150 0", stroke="#F3B3C4", width=2.5)
    legs = "".join(path(f"M{px} {n(-40 * (1 - (px / 150) ** 2) + 6)}V26", stroke="#8E3152", width=6) for px in (-92, -36, 36, 92))
    whole = legs + deck + posts + path("M-146 -24Q0 -116 146 -24", stroke=WINE, width=5) + path("M-146 -12Q0 -104 146 -12", stroke=WINE, width=2.5)
    return f'<g transform="translate({n(x)} {n(y)}) scale({s})"><g transform="translate(0 52) scale(1 -.7)" opacity=".22">{whole}</g>{whole}</g>'


def ripples(y0, y1, seed, count=16, width=390):
    random.seed(seed)
    out = []
    for _ in range(count):
        t = random.random()
        x, y, w = random.uniform(0, width), y0 + (y1 - y0) * t, (18 + 60 * t) * width / 390
        out.append(path(f"M{n(x - w)} {n(y)}Q{n(x)} {n(y - 2 - 2 * t)} {n(x + w)} {n(y)}", stroke=WHITE, width=1 + t, extra='opacity=".6"'))
    return "".join(out)


def crane(x, y, s, turn=0, flip=1):
    """Hạc trắng đang bay."""
    return f'<g transform="translate({n(x)} {n(y)}) rotate({turn}) scale({s * flip:.3f} {s:.3f})">' + "".join([
        path("M-30 6L-84 18M-28 9L-80 26", stroke="#5A3440", width=2.4),
        path("M-6 2C-22 -26 -44 -54 -80 -70C-70 -48 -62 -40 -58 -36C-50 -18 -34 0 -14 10Z", "#F9E4E8", ROSE, .8), path("M-80 -70C-70 -48 -62 -40 -58 -36L-46 -40C-56 -50 -66 -60 -80 -70Z", "#6B4148"),
        path("M-34 8C-20 -4 6 -8 24 0C40 -4 52 -12 66 -20C70 -22 74 -20 72 -16C58 -4 42 8 26 12C6 20 -20 18 -34 8Z", WHITE, ROSE, .8), path("M46 -8C54 -12 60 -17 66 -20C71 -22 74 -20 72 -16C66 -10 58 -4 50 1Z", "#6B4148"), circle(69, -20, 3.4, "#D64560"), path("M72 -19L90 -22L73 -16Z", COPPER),
        path("M2 2C4 -30 20 -66 54 -90C52 -66 50 -56 48 -50C42 -28 30 -6 16 8Z", WHITE, ROSE, .8), path("M54 -90C52 -66 50 -56 48 -50L36 -58C40 -70 46 -80 54 -90Z", "#6B4148"), path("M12 2C16 -20 26 -44 40 -62M22 2C28 -14 36 -32 44 -50", stroke="#F0C3CE", width=1.4),
    ]) + "</g>"


def scenery(horizon, width=390, k=1.0):
    """Núi, sương và mặt hồ phía dưới đường chân trời."""
    return "".join([
        ridge(horizon - 26 * k, 120 * k, "#F4BFCB", "#FBE3E8", 5, "far", width), ridge(horizon - 4 * k, 86 * k, "#E9A0B3", "#FBDDE3", 12, "mid", width), ridge(horizon + 10 * k, 50 * k, "#D88199", "#F8CBD6", 21, "near", width),
        f'<linearGradient id="lake" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF3F4"/><stop offset=".35" stop-color="#FAD5DD"/><stop offset="1" stop-color="#F0A9BC"/></linearGradient>', rect(-4, horizon, width + 8, 1000, "url(#lake)"),
        *[ellipse(x * width, horizon + dy * k, rx * width, 9 * k, WHITE, 'opacity=".55"') for x, dy, rx in ((.2, -6, .34), (.74, 0, .4), (.46, 10, .3))],
    ])


# Áo dài hồng thay cho đỏ sẫm và vàng của mẫu Song Hỷ
AO_DAI = {"#4D0910": "#B9557A", "#35060B": "#A03F64", "#6B1018": "#8E3152", "#A5161D": "#E58CA4", "#FFF1DC": "#FFF3F4", "#F3D3AE": "#F7D0D9", "#D8872F": "#E58CA4", "#E9B44C": "#EBC39A", "#F6CE73": "#F9E3C6", "#C97A26": "#D9A08F"}


def photo_1(couple):
    return [
        f'<defs>{DEFS}{shade("sky", "#F9CFD8", "#FFF4F2")}</defs>', rect(0, 0, W, H, "url(#sky)"), moon(430, 360, 236), scenery(720, W, 2.0), ripples(740, 900, 4, 14, W),
        path("M-10 880Q200 836 400 856T810 846V1010H-10Z", "#E8A6B6"), path("M-10 900Q220 856 420 876T810 866V1010H-10Z", "#F3C1CC"), ellipse(400, 930, 230, 22, "#8C4A5E", 'opacity=".22"'), petals(26, (60, 300, 760, 980), 6, 1.7), couple,
        bough([(-20, 620), (60, 400), (70, 240), (180, 130), (330, 90), (480, 120)], 58, 3, 1.75, .9, 1.5), bough([(66, 330), (150, 270), (250, 260), (310, 300)], 18, 8, 1.5, .9, 1.4), bough([(820, 60), (700, 90), (600, 70), (520, 30)], 26, 14, 1.7, 1, 1.4), bough([(820, 190), (740, 210), (690, 270)], 14, 19, 1.5, 1, 1.4),
    ]


def photo_2():
    """Bộ trà hai chén bên cành hoa."""
    cup = lambda x, y: ellipse(x, y + 92, 98, 18, "#8C4A5E", 'opacity=".22"') + ellipse(x, y + 84, 90, 17, COPPER) + ellipse(x, y + 80, 90, 16, "#FCEBEA") + path(f"M{x - 68} {y}C{x - 66} {y + 56} {x - 36} {y + 82} {x} {y + 82}S{x + 66} {y + 56} {x + 68} {y}Z", "url(#china)", ROSE, 1.5) + ellipse(x, y, 68, 17, WHITE, f'stroke="{COPPER}" stroke-width="4"') + ellipse(x, y + 3, 57, 12, "#E7A877") + ellipse(x - 12, y + 1, 26, 4, WHITE, 'opacity=".5"') + use("sakura1", x + 16, y + 2, .75, 12) + use("sakura1", x - 4, y + 44, 1.1, 20)
    steam = lambda x, y: "".join(path(f"M{x + dx} {y}C{x + dx - 26} {y - 40} {x + dx + 26} {y - 70} {x + dx} {y - 116}", stroke=WHITE, width=8, extra='opacity=".7"') for dx in (-16, 18))
    pot = "".join([
        ellipse(400, 580, 200, 26, "#8C4A5E", 'opacity=".22"'), path("M556 402C650 372 664 500 540 516", stroke="#F3BFCB", width=24), path("M556 402C650 372 664 500 540 516", stroke=WHITE, width=7, extra='opacity=".6"'),
        path("M262 470C206 460 194 400 160 356C150 344 176 336 190 350C222 388 244 396 282 404Z", "url(#china)", ROSE, 1.5), path("M400 344C510 344 566 406 562 470C558 540 500 578 400 578S242 540 238 470C234 406 290 344 400 344Z", "url(#china)", ROSE, 1.5),
        path("M318 358Q400 318 482 358Q400 380 318 358Z", "#FBE0E5", ROSE, 1.5), path("M330 352Q400 384 470 352", stroke=COPPER, width=5), circle(400, 318, 17, COPPER), circle(395, 312, 5, "#F6DCD2"), path("M300 566Q400 596 500 566", stroke=COPPER, width=6),
        path("M300 520C340 500 360 450 420 440C460 434 490 420 510 396", stroke=BARK, width=5), *[use(f"sakura{t}", x, y, s, a) for x, y, s, a, t in ((330, 498, 1.3, 0, 1), (372, 462, 1.5, 30, 0), (424, 442, 1.8, 10, 1), (470, 426, 1.3, 50, 2), (506, 396, 1.1, 20, 0), (404, 482, 1.1, 60, 2), (352, 430, .9, 40, 0))],
    ])
    return [
        f'<defs>{DEFS}{shade("wall", "#FBDDE3", "#FFF5F4")}{shade("table", "#F6C7D1", "#EFAFBF")}<linearGradient id="china"><stop offset="0" stop-color="#F6CFD8"/><stop offset=".32" stop-color="{WHITE}"/><stop offset=".72" stop-color="#FFF6F6"/><stop offset="1" stop-color="#EFB9C6"/></linearGradient></defs>', rect(0, 0, W, H, "url(#wall)"), moon(400, 330, 250),
        rect(0, 560, W, 440, "url(#table)"), rect(0, 558, W, 4, WHITE), path("M60 1000L150 600H650L740 1000Z", "#FFF3F2", 'none'), path("M96 1000L176 616H624L704 1000", stroke=COPPER, width=4), pot, steam(236, 716), steam(566, 716), cup(236, 740), cup(566, 740),
        bough([(-20, 40), (120, 90), (240, 80), (330, 130), (380, 190)], 32, 31, 1.8, 1, 1.4), bough([(820, 20), (720, 100), (640, 120), (580, 190)], 28, 37, 1.8, 1, 1.4), petals(16, (120, 620, 700, 980), 8, 1.8), use("sakura0", 400, 900, 2, 20), use("sakura1", 452, 930, 1.6, 50), use("sakura2", 356, 934, 1.4, 8),
    ]


def photo_3():
    """Thuyền thả đèn trên hồ dưới trăng."""
    lantern = lambda x, y, s: f'<g transform="translate({x} {y}) scale({s})">' + circle(0, 0, 60, "url(#light)") + path("M-20 -22Q-30 0 -20 24H20Q30 0 20 -22Z", "#FFD9A8", "#D98A6E", 1.5) + path("M-7 -22Q-11 0 -7 24M7 -22Q11 0 7 24", stroke="#E9A57F", width=1.5) + rect(-16, -28, 32, 7, WINE, 2) + rect(-16, 22, 32, 7, WINE, 2) + path("M0 29V44M-5 29V38M5 29V38", stroke=WINE, width=2) + "</g>"
    boat = path("M150 730Q400 800 650 716Q620 812 540 822H270Q186 818 150 730Z", "#8E4A58") + path("M150 730Q400 800 650 716L644 736Q400 818 158 752Z", COPPER) + path("M196 776Q400 826 608 762", stroke="#6B4148", width=4) + path("M286 742V590Q400 520 514 590V738", stroke="#6B4148", width=9) + path("M250 600Q400 480 550 600Q400 556 250 600Z", WINE) + path("M250 600Q400 556 550 600", stroke=COPPER, width=5)
    return [
        f'<defs>{DEFS}{glow("light", "#FFE3B8", .95)}{shade("sky", "#EFA9BC", "#FFEDEB")}</defs>', rect(0, 0, W, H, "url(#sky)"), moon(400, 330, 190), scenery(590, W, 2.0), path("M340 640H460V1000H340Z", WHITE, extra='opacity=".18"'),
        crane(214, 300, .95, -8), crane(590, 214, .72, 6, -1), ripples(660, 990, 9, 26, W), ellipse(400, 826, 280, 20, "#8C4A5E", 'opacity=".25"'), boat, lantern(330, 640, 1), lantern(470, 640, 1), lantern(400, 650, .8), *[lantern(x, y, s) for x, y, s in ((90, 850, .8), (700, 830, .85), (210, 930, 1), (600, 940, 1.05), (410, 916, .7))],
        bough([(-20, 210), (80, 150), (170, 150), (250, 90), (300, 30)], 34, 41, 1.8, 1, 1.5), bough([(820, 330), (740, 200), (640, 130), (600, 50)], 36, 47, 1.8, 1, 1.5), petals(30, (40, 260, 780, 980), 10, 1.6),
    ]


def sakura_scenes(song_hy_couple):
    return {"anh-dao": (lambda: photo_1(group([recolor(song_hy_couple(), AO_DAI)], -4, 196, 2.07)), photo_2, photo_3)}
