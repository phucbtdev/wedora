"""Tranh của ba mẫu châu Mỹ: Hollywood, Las Vegas và Miami.

`america_scenes` là ảnh mẫu cho album, chạy qua draw-sample-photos.py; các hình còn lại dùng cho bìa ở draw-covers.py.
"""
import math
import random

from drawing import H, W, circle, ellipse, flower, glow, group, gull, n, palm, path, recolor, rect, rose, shade, wave
from europe_scenes import burst, polar, rays

# ---------- Hollywood ----------
INK, SILVER, SATIN, CARPET, CARPET_DARK, GOLD, GOLD_LIGHT, GOLD_DEEP, CREAM = "#16171D", "#C9CCD6", "#E6E7EC", "#B0122B", "#6E0A1B", "#E2AE45", "#FFE2A0", "#9C6E1E", "#FFF6E4"
STAR_SHADE = f'<linearGradient id="star" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF3CC"/><stop offset=".5" stop-color="{GOLD}"/><stop offset="1" stop-color="{GOLD_DEEP}"/></linearGradient>'


def star(x, y, r, fill="url(#star)", facets=True, turn=0):
    """Ngôi sao năm cánh, mỗi cánh một nửa sáng một nửa tối."""
    points = [polar(0, 0, r if i % 2 == 0 else r * .4, -90 + i * 36) for i in range(10)]
    items = [path("M" + "L".join(f"{n(a)} {n(b)}" for a, b in points) + "Z", fill, fill if fill[0] == "#" else GOLD_DEEP, r * .03)]
    if facets:
        items += [path(f"M0 0L{n(points[i][0])} {n(points[i][1])}L{n(points[i + 1][0])} {n(points[i + 1][1])}Z", GOLD_DEEP, extra='opacity=".42"') for i in range(0, 10, 2)]
    return group(items, x, y, 1, turn)


def curtain(x, width, height, sway, flip=False):
    """Một cánh màn nhung vén về phía ngoài; `sway` là độ loe ở đầu màn."""
    folds = 6
    edge = lambda f: f"M{n(width * f + sway * f)} 0C{n((width + sway * .7) * f)} {n(height * .4)} {n(width * f * .62)} {n(height * .62)} {n(width * f * .7)} {n(height)}"
    body = [path(edge(1) + "H0V0Z", CARPET)]
    body += [path(edge((i + .5) / folds), stroke=CARPET_DARK if i % 2 else "#D32A44", width=width * .06) for i in range(folds)]
    body += [path(edge(1), stroke=GOLD, width=4)]
    return f'<g transform="translate({n(x)} 0) scale({-1 if flip else 1} 1)">{"".join(body)}</g>'


def valance(width, height, count):
    """Diềm màn phía trên, có tua vàng."""
    w = width / count
    swag = lambda y, k, c: "".join(path(f"M{n(w * i)} 0V{n(y)}Q{n(w * (i + .5))} {n(y + k)} {n(w * (i + 1))} {n(y)}V0Z", c) for i in range(count))
    lines = "".join(path(f"M{n(w * i)} {n(height * f)}Q{n(w * (i + .5))} {n(height * (f + .75))} {n(w * (i + 1))} {n(height * f)}", stroke=CARPET_DARK, width=2.5) for i in range(count) for f in (.1, .28))
    tassels = "".join(rect(w * i - 4, height * .4, 8, height * .5, GOLD, 4) + circle(w * i, height * .42, 7, GOLD_LIGHT) for i in range(1, count))
    return swag(height * .52, height * .98, GOLD) + swag(height * .47, height * .94, CARPET) + lines + tassels


def bulbs(x, y, w, h, gap, r, light=GOLD_LIGHT):
    """Dãy bóng đèn tròn quanh một khung chữ nhật."""
    nx, ny = round(w / gap), round(h / gap)
    spots = [(x + w * i / nx, yy) for i in range(nx + 1) for yy in (y, y + h)] + [(xx, y + h * i / ny) for i in range(1, ny) for xx in (x, x + w)]
    return "".join(circle(a, b, r * 1.9, light, 'opacity=".28"') + circle(a, b, r, light if i % 2 else "#FFFFFF") for i, (a, b) in enumerate(spots))


def beam(x, y, length, angle, spread, opacity=.2):
    """Luồng đèn pha chiếu lên trời."""
    a, b = polar(x, y, length, angle - spread), polar(x, y, length, angle + spread)
    return path(f"M{n(x)} {n(y)}L{n(a[0])} {n(a[1])}L{n(b[0])} {n(b[1])}Z", "#FFF6D6", extra=f'opacity="{opacity}"')


def stanchion(x, y, s):
    return group([ellipse(0, 0, 26, 7, GOLD_DEEP), rect(-5, -118, 10, 118, "url(#star)"), circle(0, -124, 12, "url(#star)"), rect(-9, -108, 18, 9, GOLD_LIGHT, 3)], x, y, s)


def rope(x0, y0, x1, y1, sag):
    d = f"M{n(x0)} {n(y0)}Q{n((x0 + x1) / 2)} {n((y0 + y1) / 2 + sag)} {n(x1)} {n(y1)}"
    return path(d, stroke=CARPET_DARK, width=15) + path(d, stroke=CARPET, width=9)


def reel(x, y, r, turn=0):
    holes = "".join(circle(*polar(0, 0, r * .58, a), r * .2, INK) for a in range(0, 360, 60))
    return group([circle(0, 0, r, SILVER, f'stroke="#6F7380" stroke-width="{n(r * .07)}"'), circle(0, 0, r * .88, "none", f'stroke="#F4F5F8" stroke-width="{n(r * .03)}"'), holes, circle(0, 0, r * .16, GOLD, f'stroke="{GOLD_DEEP}" stroke-width="3"')], x, y, 1, turn)


def hollywood_1(couple):
    return [
        f'<defs>{STAR_SHADE}{glow("spot", "#FFF6D6", .85)}{shade("back", "#2B2D38", INK)}</defs>', rect(0, 0, W, H, "url(#back)"), *[beam(x, 900, 1100, a, 7, .13) for x, a in ((130, -62), (270, -80), (530, -100), (670, -118))],
        star(400, 250, 190), circle(400, 520, 330, "url(#spot)"), *[star(x, y, r, GOLD_LIGHT, False, t) for x, y, r, t in [(236, 150, 18, 10), (566, 140, 22, -10), (214, 330, 14, 0), (592, 320, 16, 20)]],
        rect(0, 846, W, 154, "#0E0F14"), path("M250 846H550L760 1000H40Z", CARPET), path("M264 846L74 1000M536 846L726 1000", stroke=GOLD, width=6),
        curtain(0, 210, 1000, 90), curtain(800, 210, 1000, 90, True), valance(800, 170, 5),
        recolor(couple, {"#FBEDE8": "#FFFFFF", "#F6D9D3": "#DADDE6", "#E3A79C": GOLD, "#1B0509": "#0B0C10", "#120306": "#050609"}), rope(98, 846, 218, 806, 60), rope(702, 846, 582, 806, 60), *[stanchion(x, y, s) for x, y, s in [(98, 974, 1.1), (218, 930, 1), (702, 974, 1.1), (582, 930, 1)]],
    ]


def hollywood_2():
    chevrons = "".join(path(f"M{x} 0H{x + 44}L{x + 14} 54H{x - 30}Z", "#F4F5F8") for x in range(10, 460, 88))
    clapper = [rect(-220, -20, 440, 300, INK, 10, f'stroke="{SILVER}" stroke-width="5"'), f'<g transform="translate(-220 -20)"><clipPath id="clapA"><rect width="440" height="54"/></clipPath><g clip-path="url(#clapA)">{rect(0, 0, 440, 54, INK)}{chevrons}</g></g>', f'<g transform="translate(-220 -26) rotate(-15) translate(0 -54)"><g clip-path="url(#clapA)">{rect(0, 0, 440, 54, INK)}{chevrons}</g></g>', circle(-206, -24, 11, GOLD),
               path("M-196 104H196M-196 184H196M-60 104V184M70 104V184", stroke=SILVER, width=4), path("M0 246C-30 226 -28 200 -12 199C-4 199 -1 204 0 210C1 204 4 199 12 199C28 200 30 226 0 246Z", CARPET), star(-128, 146, 28), star(134, 146, 28), path("M-40 146H48", stroke=GOLD, width=7)]
    camera = [path("M-30 130L-130 420M0 130V430M30 130L130 420", stroke="#5A5E6B", width=17), rect(-130, -10, 260, 150, "#2F323D", 14, f'stroke="{SILVER}" stroke-width="5"'), path("M130 26L214 -8V138L130 104Z", "#5A5E6B", SILVER, 5), rect(210, -20, 18, 170, SILVER, 6), rect(-100, 24, 96, 20, GOLD, 6), circle(60, 66, 30, INK, f'stroke="{GOLD}" stroke-width="7"'), reel(-74, -80, 76, 12), reel(80, -100, 94, 30)]
    film = path("M-20 560C140 470 200 640 380 590S640 470 830 560", stroke=INK, width=92) + path("M-20 526C140 436 200 606 380 556S640 436 830 526M-20 594C140 504 200 674 380 624S640 504 830 594", stroke=CREAM, width=12, extra='stroke-dasharray="1 26"')
    return [
        f'<defs>{STAR_SHADE}{glow("spot", "#FFFFFF", .9)}{shade("back", "#F2F3F6", SILVER)}</defs>', rect(0, 0, W, H, "url(#back)"), rays(400, 400, 900, 0, 360, 22, "#FFFFFF", .5), circle(400, 380, 330, CARPET), circle(400, 380, 306, "none", f'stroke="{GOLD_LIGHT}" stroke-width="5"'),
        film, group(camera, 390, 330, 1.16), group(clapper, 420, 700, 1.02, -5), rose(120, 900, 60, CARPET_DARK, CARPET, "#F2A0AA"), rose(212, 940, 46, SILVER, "#FFFFFF", GOLD_LIGHT), rose(690, 960, 52, CARPET_DARK, CARPET, "#F2A0AA"), star(90, 180, 46, turn=-12), star(706, 150, 58, turn=14),
    ]


def hollywood_3():
    sign = [path("M-60 0H60V-420H-60Z", CARPET, GOLD, 7), path("M-60 -420L0 -480L60 -420Z", GOLD), *[star(0, y, 36) for y in (-356, -262, -168, -74)], bulbs(-48, -408, 96, 396, 33, 6)]
    canopy = [path("M-300 0L-340 130H340L300 0Z", CARPET, GOLD, 7), rect(-300, 22, 600, 88, "#FFFDF6"), path("M0 100C-46 72 -42 38 -18 36C-6 36 -2 44 0 52C2 44 6 36 18 36C42 38 46 72 0 100Z", CARPET), *[path(f"M{x} {y}H{x + w}", stroke=INK, width=11) for x, y, w in [(-262, 50, 170), (-240, 84, 126), (92, 50, 170), (114, 84, 126)]], bulbs(-318, 6, 636, 122, 36, 7)]
    doors = "".join(rect(x, 700, 92, 176, "#FFE9B0", 4, f'stroke="{GOLD}" stroke-width="7"') + path(f"M{x + 46} 700V876", stroke=GOLD, width=5) for x in (188, 354, 520))
    return [
        f'<defs>{STAR_SHADE}{glow("spot", "#FFE9B0", .8)}{shade("back", "#1B2140", "#5A3558")}</defs>', rect(0, 0, W, H, "url(#back)"), beam(90, 900, 1200, -66, 6, .22), beam(710, 900, 1200, -114, 6, .22), beam(240, 900, 1200, -96, 4, .14), beam(560, 900, 1200, -84, 4, .14), *[star(x, y, r, "#FFFFFF", False) for x, y, r in [(90, 90, 7), (210, 200, 5), (620, 80, 8), (720, 230, 5), (560, 220, 4), (130, 330, 5)]],
        rect(110, 420, 580, 460, "#3A2A44"), path("M110 420H690L640 350H160Z", "#4C3858"), *[rect(x, 440, 38, 440, "#4C3858") for x in (124, 300, 462, 638)], rect(0, 876, W, 124, "#17141F"), circle(400, 780, 300, "url(#spot)"), doors, path("M330 876H470L590 1000H210Z", CARPET), path("M330 876L210 1000M470 876L590 1000", stroke=GOLD, width=6),
        group(sign, 400, 580, 1.02), group(canopy, 400, 560, 1.06), rope(150, 860, 262, 836, 40), rope(650, 860, 538, 836, 40), *[stanchion(x, y, .9) for x, y in [(150, 972), (262, 946), (650, 972), (538, 946)]],
    ]


# ---------- Las Vegas ----------
NIGHT, GRAPE, PINK, CYAN, LEMON, LILAC = "#1C0B3A", "#3A1470", "#FF4FA8", "#4FE8FF", "#FFD84F", "#B58CFF"
HEART = "M0 90C-120 10 -110 -80 -52 -84C-22 -86 -6 -66 0 -48C6 -66 22 -86 52 -84C110 -80 120 10 0 90Z"


def neon(d, color, width=5, extra=""):
    """Ống đèn neon: hai lớp quầng và lõi sáng."""
    return path(d, stroke=color, width=width * 4.5, extra=f'opacity=".16" {extra}') + path(d, stroke=color, width=width * 2.4, extra=f'opacity=".34" {extra}') + path(d, stroke=color, width=width, extra=extra) + path(d, stroke="#FFFFFF", width=width * .36, extra=f'opacity=".9" {extra}')


def ring(x, y, r):
    return f"M{n(x - r)} {n(y)}A{n(r)} {n(r)} 0 1 1 {n(x + r)} {n(y)}A{n(r)} {n(r)} 0 1 1 {n(x - r)} {n(y)}Z"


def neon_heart(x, y, s, color=PINK, fill="none", width=5):
    return group([path(HEART, fill) if fill != "none" else "", neon(HEART, color, width / s)], x, y, s)


def ferris(x, y, r):
    """Vòng quay lớn, tâm ở (x, y)."""
    spokes = "".join(f"M{n(x)} {n(y)}L{n(polar(x, y, r, a)[0])} {n(polar(x, y, r, a)[1])}" for a in range(0, 360, 30))
    cabins = "".join(circle(*polar(x, y, r, a), r * .085, (PINK, LEMON, CYAN)[i % 3]) for i, a in enumerate(range(0, 360, 20)))
    return path(f"M{n(x)} {n(y)}L{n(x - r * .6)} {n(y + r * 1.3)}M{n(x)} {n(y)}L{n(x + r * .6)} {n(y + r * 1.3)}", stroke=LILAC, width=r * .05) + path(spokes, stroke=LILAC, width=r * .018, extra='opacity=".7"') + neon(ring(x, y, r), CYAN, r * .035) + neon(ring(x, y, r * .82), PINK, r * .02) + cabins


def strip(y, s, width=800):
    """Đại lộ về đêm: các khách sạn với đường viền neon, chân ở y."""
    tower = lambda x, w, h, c: rect(x, -h, w, h, "#2A1158") + neon(f"M{x} 0V{-h}H{x + w}V0", c, 3) + "".join(rect(x + 9 + i * 15, -h + 14 + j * 21, 7, 10, (LEMON, "#FFF6D6", PINK)[(i * 3 + j * 5) % 3], 1, f'opacity="{(.9, .35, .75, .2)[(i * 7 + j * 3) % 4]}"') for i in range(int((w - 10) / 15)) for j in range(int((h - 16) / 21)))
    pyramid = path("M-66 0L20 -130L106 0Z", "#24104C") + neon("M-66 0L20 -130L106 0", LEMON, 3) + "".join(path(f"M{n(20 - 86 * f)} {n(-130 + 130 * f)}H{n(20 + 86 * f)}", stroke=LEMON, width=1.4, extra='opacity=".6"') for f in (.25, .45, .65, .85))
    needle = path("M-9 0L-4 -250H4L9 0Z", "#3A1470") + neon("M-9 0L-4 -250M9 0L4 -250", CYAN, 2.5) + path("M-30 -250H30L20 -228H-20ZM-20 -254H20L10 -272H-10Z", PINK) + neon("M0 -272V-318", LEMON, 2.5)
    items = [group([needle], 300, 0), group([pyramid], 620, 0), tower(-20, 84, 176, PINK), tower(70, 62, 236, CYAN), tower(140, 92, 150, LEMON), tower(352, 74, 206, PINK), tower(434, 62, 156, CYAN), tower(504, 56, 224, LILAC), tower(738, 80, 190, PINK)]
    return group(items, (width - 800 * s) / 2, y, s) + rect(0, y - 1, width, 4, PINK)


def las_vegas_1(couple):
    random.seed(3)
    return [
        f'<defs>{glow("haze", PINK, .55)}{shade("sky", "#140728", "#5A1A7C")}</defs>', rect(0, 0, W, H, "url(#sky)"), *[circle(random.uniform(0, 800), random.uniform(0, 500), random.uniform(1.4, 3.6), "#FFFFFF", 'opacity=".8"') for _ in range(60)], circle(400, 420, 420, "url(#haze)"),
        strip(840, 1), neon_heart(400, 390, 3.5, width=11), neon_heart(400, 384, 3.05, CYAN, width=5), rect(0, 840, W, 160, "#12062A"), *[path(f"M{x} 844L{n(400 + (x - 400) * 1.9)} 1000", stroke=c, width=8, extra='opacity=".4"') for x, c in zip(range(40, 800, 120), (PINK, CYAN, LEMON, PINK, CYAN, LEMON, PINK))],
        recolor(couple, {"#1B0509": "#0F0A2A", "#120306": "#090619", "#E3A79C": PINK}), burst(120, 150, 80, LEMON), burst(690, 130, 90, CYAN),
    ]


def las_vegas_2():
    jets = "".join(path(f"M{x} 850Q{n(x + d * .5)} {n(850 - h * 1.5)} {x + d} 850", stroke=c, width=5, extra='opacity=".75"') + circle(x + d / 2, 850 - h * .76, 7, "#FFFFFF") for i, x in enumerate(range(70, 720, 54)) for d, h, c in [(70 if i % 2 else -70, 190 + 90 * math.sin(i * .55), (CYAN, "#C9F6FF")[i % 2])])
    return [
        f'<defs>{glow("haze", CYAN, .4)}{glow("rose", PINK, .5)}{shade("sky", "#140728", "#6A1F86")}</defs>', rect(0, 0, W, H, "url(#sky)"), circle(560, 330, 380, "url(#rose)"), burst(130, 170, 104, LEMON), burst(300, 90, 60, PINK), burst(690, 110, 74, CYAN), ferris(560, 370, 210), strip(780, 1.02),
        rect(0, 778, W, 222, "#1B1454"), circle(400, 860, 360, "url(#haze)"), ellipse(400, 872, 390, 60, "#2C5BC7"), ellipse(400, 866, 372, 50, "#3D8FE0"), jets, ellipse(400, 880, 300, 24, "#9BE8FF", 'opacity=".5"'), rect(0, 940, W, 60, "#12062A"), *[palm(x, 740, .72, "#0E0522", c, t) for x, c, t in ((60, "#1E8C7A", 4), (744, "#1E8C7A", -6))],
    ]


def las_vegas_3():
    def card(x, y, turn, color, crown):
        heart = lambda px, py, s, t=0: group([path(HEART, color)], px, py, s, t)
        pip = [heart(-100, -160, .22), heart(100, 160, .22, 180), path("M-108 -134H-92M108 134H92", stroke=color, width=7)]
        return group([rect(-142, -204, 284, 408, "#FFFFFF", 24, f'stroke="{LEMON}" stroke-width="6"'), rect(-76, -164, 152, 328, "none", 8, f'stroke="{color}" stroke-width="4"'), heart(0, 34, .64), group(crown, 0, -76), *pip], x, y, 1, turn)
    king = [path("M-50 34L-56 -22L-26 4L0 -40L26 4L56 -22L50 34Z", LEMON, "#9C6E1E", 4), circle(0, -46, 8, PINK), circle(-58, -26, 6, CYAN), circle(58, -26, 6, CYAN)]
    queen = [path("M-46 34C-60 10 -56 -14 -34 -10C-40 -34 -12 -40 0 -18C12 -40 40 -34 34 -10C56 -14 60 10 46 34Z", LEMON, "#9C6E1E", 4), circle(0, -30, 8, PINK), circle(-36, -18, 6, CYAN), circle(36, -18, 6, CYAN)]
    chip = lambda x, y, r, c: circle(x, y, r, c) + "".join(path(f"M{n(polar(x, y, r * .8, a)[0])} {n(polar(x, y, r * .8, a)[1])}L{n(polar(x, y, r * .97, a)[0])} {n(polar(x, y, r * .97, a)[1])}", stroke="#FFFFFF", width=r * .26) for a in range(0, 360, 45)) + circle(x, y, r * .62, "#FFFFFF") + circle(x, y, r * .54, c) + group([path(HEART, "#FFFFFF")], x, y, r * .0036)
    wedding_ring = lambda x, y, r: circle(x, y, r, "none", f'stroke="#9C6E1E" stroke-width="22"') + circle(x, y, r, "none", f'stroke="{LEMON}" stroke-width="15"') + circle(x, y, r + 3, "none", 'stroke="#FFF6D6" stroke-width="3"')
    return [
        f'<defs>{glow("haze", PINK, .6)}{shade("felt", "#4A1480", "#1E0A42")}</defs>', rect(0, 0, W, H, "url(#felt)"), rays(400, 460, 900, 0, 360, 24, PINK, .13), circle(400, 460, 420, "url(#haze)"), neon(ring(400, 440, 340), CYAN, 8), neon(ring(400, 440, 366), PINK, 5),
        card(282, 420, -12, "#D81E5B", king), card(518, 420, 12, "#D81E5B", queen), wedding_ring(366, 700, 62), wedding_ring(438, 714, 56), path("M330 622L366 596L402 622L366 654Z", "#C9F6FF", "#FFFFFF", 4),
        *[chip(x, y, r, c) for x, y, r, c in [(120, 800, 66, "#D81E5B"), (210, 890, 76, "#1787A8"), (84, 930, 60, "#7A35D0"), (670, 810, 70, "#1787A8"), (600, 910, 74, "#7A35D0"), (730, 930, 62, "#D81E5B")]], *[flower(x, y, 22, "#FFFFFF", LEMON, x % 60) for x, y in [(340, 900), (400, 930), (462, 896)]],
    ]


# ---------- Miami ----------
BLUSH, CORAL, HOT, MINT, AQUA, LAGOON, SAND, PALM, SUNNY = "#FFD0DA", "#FF8FA3", "#E8457E", "#BFEFE1", "#6FD6CF", "#2FA9AE", "#FFF1DC", "#1F8A74", "#FFE29A"


def flamingo(x, y, s, flip=1):
    """Hồng hạc nhìn sang phải; (x, y) là giữa thân."""
    neck = "M46 2C112 -4 116 -72 74 -100C36 -126 34 -184 74 -194"
    return f'<g transform="translate({n(x)} {n(y)}) scale({s * flip} {s})">' + "".join([
        path("M-6 44L-10 128L-2 214M22 42L30 124L18 214", stroke=HOT, width=6), path("M-2 214H18M18 214H40", stroke=HOT, width=5),
        path(neck, stroke=HOT, width=29), path(neck, stroke=CORAL, width=24),
        path("M-108 -34C-70 -62 10 -58 54 -24C82 0 60 46 12 52C-38 58 -78 34 -88 6L-126 8L-102 -12L-132 -22Z", CORAL), path("M-98 -28C-52 -50 0 -44 30 -16C6 26 -52 24 -84 2Z", "#FFB3C1"), path("M-86 -14C-46 -26 -14 -22 14 -8M-76 0C-44 -8 -22 -6 0 4", stroke=HOT, width=4),
        circle(78, -190, 21, CORAL), path("M92 -202C122 -200 128 -174 114 -152C110 -166 102 -174 88 -176Z", "#FFF1DC"), path("M118 -178C124 -168 120 -158 114 -152C112 -160 108 -166 104 -170Z", "#2B2B33"), circle(84, -194, 4.5, "#2B2B33"), circle(85.5, -195.5, 1.6, "#FFFFFF"),
    ]) + "</g>"


def awning(width, height, count, colors=(HOT, "#FFFFFF")):
    """Mái hiên sọc, mép dưới uốn tròn."""
    w = width / count
    return "".join(path(f"M{n(w * i)} 0H{n(w * (i + 1))}V{n(height - w / 2)}A{n(w / 2)} {n(w / 2)} 0 0 1 {n(w * i)} {n(height - w / 2)}Z", colors[i % 2]) for i in range(count)) + rect(0, height - w / 2 - 7, width, 4, "#4A1532", 0, 'opacity=".12"')


def fan_palm(x, y, r, turn, color=PALM, vein="#7CCBB4"):
    """Lá cọ xoè."""
    blades = "".join(path(f"M0 0C{n(-r * .1)} {n(-r * .4)} {n(-r * .08)} {n(-r * .8)} 0 {n(-r * (1 - abs(a) / 260))}C{n(r * .08)} {n(-r * .8)} {n(r * .1)} {n(-r * .4)} 0 0Z", color, vein, max(.8, r * .008), f'transform="rotate({a})"') for a in range(-80, 81, 16))
    return group([blades], x, y, 1, turn)


def hibiscus(x, y, r, color=HOT, turn=0):
    return group([path(f"M0 0C{n(-r * .7)} {n(-r * .2)} {n(-r * .7)} {n(-r)} {n(-r * .12)} {n(-r)}C{n(r * .1)} {n(-r * .92)} {n(r * .7)} {n(-r)} {n(r * .36)} {n(-r * .3)}Z", color, "#FFFFFF", r * .03, f'transform="rotate({a})"') for a in range(0, 360, 72)] + [circle(0, 0, r * .2, "#8E1650"), path(f"M0 0L{n(r * .5)} {n(-r * .42)}", stroke=SUNNY, width=r * .1), circle(r * .52, -r * .44, r * .09, "#FFB02E")], x, y, 1, turn)


def pool(y, colors=(AQUA, "#4FC3C4", LAGOON), width=800, bottom=1000):
    return "".join(wave(y + i * 44, 8, 150 + i * 30, c, i * 50, bottom, width) for i, c in enumerate(colors))


def miami_1(couple):
    return [
        f'<defs>{glow("sun", "#FFF6D6", .95)}{shade("sky", "#FFB3C7", SAND)}</defs>', rect(0, 0, W, H, "url(#sky)"), circle(400, 430, 430, "url(#sun)"), circle(400, 430, 236, SUNNY), *[rect(150, y, 500, h, "#FFC2C9") for y, h in ((500, 7), (536, 11), (576, 15))], gull(190, 230, 1, HOT), gull(262, 180, .7, HOT), gull(610, 210, .8, HOT),
        pool(620), path("M0 800C200 770 600 770 800 800V1000H0Z", SAND), path("M0 830C200 800 600 800 800 830", stroke="#FFFFFF", width=9), palm(110, 330, 1.7, "#B5654A", PALM, -4), palm(700, 380, 1.5, "#B5654A", "#28A088", 5),
        recolor(couple, {"#E6D3AB": "#FFFFFF", "#C9B48C": "#E3D5C6", "#DCC79B": "#F1E8DE", "#F2A08C": HOT, "#E8705A": HOT}), *[hibiscus(x, y, r, c, x) for x, y, r, c in [(70, 940, 52, HOT), (166, 966, 40, CORAL), (730, 940, 52, CORAL), (640, 970, 40, HOT)]],
    ]


def miami_2():
    float_ring = [ellipse(0, 0, 130, 46, HOT), ellipse(0, -4, 130, 44, CORAL), *[path(f"M{n(130 * math.cos(math.radians(a)))} {n(-4 + 44 * math.sin(math.radians(a)))}L{n(66 * math.cos(math.radians(a)))} {n(-8 + 20 * math.sin(math.radians(a)))}", stroke="#FFFFFF", width=17) for a in range(20, 380, 60)], ellipse(0, -8, 62, 19, "#4FC3C4")]
    return [
        f'<defs>{glow("sun", "#FFFFFF", .9)}{shade("sky", MINT, "#FFE3E8")}</defs>', rect(0, 0, W, H, "url(#sky)"), circle(400, 380, 330, "url(#sun)"), circle(400, 390, 280, "#FFFFFF"), circle(400, 390, 258, SUNNY), *[fan_palm(x, y, r, t, c) for x, y, r, t, c in [(-10, 600, 320, 38, "#28A088"), (810, 600, 320, -38, "#28A088"), (0, 700, 260, 60, PALM), (800, 700, 260, -60, PALM)]],
        pool(660), flamingo(232, 540, 1.42), flamingo(568, 540, 1.42, -1), group([path(HEART, HOT)], 400, 196, .4), *[ellipse(x, 846, 70, 9, "#FFFFFF", 'opacity=".6"') for x in (246, 554)], group(float_ring, 400, 930, 1.05), *[hibiscus(x, y, r, c, x) for x, y, r, c in [(70, 930, 56, HOT), (730, 930, 56, HOT), (150, 980, 38, CORAL), (650, 980, 38, CORAL)]],
        awning(800, 104, 10),
    ]


def miami_3():
    window = lambda x, y: rect(x, y, 70, 54, "#5CB9C9", 6, 'stroke="#FFFFFF" stroke-width="7"') + path(f"M{x - 12} {y - 12}H{x + 82}", stroke=HOT, width=8)
    hotel = [rect(130, 250, 540, 470, "#FFB9C8"), rect(130, 250, 540, 16, "#FFFFFF"), path("M300 720V170C300 120 350 90 400 90S500 120 500 170V720Z", "#FFFFFF"), path("M322 720V176C322 138 360 112 400 112S478 138 478 176V720Z", MINT), *[path(f"M{x} 140V430", stroke=AQUA, width=7) for x in (360, 387, 413, 440)], *[window(x, y) for x in (154, 576) for y in (310, 420, 530)], *[rect(130, y, 170, 9, "#FFFFFF") + rect(500, y, 170, 9, "#FFFFFF") for y in (392, 502, 612)], group([path(HEART, HOT)], 400, 500, .52), rect(348, 590, 104, 130, "#5CB9C9", 8, 'stroke="#FFFFFF" stroke-width="8"'), path("M400 590V720", stroke="#FFFFFF", width=6)]
    def drink(x, y, color, garnish):
        return group([path("M-58 -150H58L30 0H-30Z", color, extra='opacity=".92"'), path("M-58 -150H58L30 0H-30Z", stroke="#FFFFFF", width=6), ellipse(0, -150, 58, 9, "#FFFFFF", 'opacity=".7"'), path("M8 -150L38 -240", stroke=HOT, width=9), circle(-46, -160, 30, garnish), circle(-46, -160, 21, "#FFF1C4"), path("M-46 -181V-139M-67 -160H-25", stroke=garnish, width=4)], x, y)
    umbrella = group([path("M0 0L34 130", stroke="#B5654A", width=6), *[path(f"M0 -6L{n(-86 + i * 28.7)} {n(24 - 10 * math.sin(math.pi * i / 6))}L{n(-86 + (i + 1) * 28.7)} {n(24 - 10 * math.sin(math.pi * (i + 1) / 6))}Z", (HOT, "#FFFFFF")[i % 2]) for i in range(6)]], 430, 672, 1.2, -14)
    return [
        f'<defs>{glow("sun", "#FFFFFF", .8)}{shade("sky", "#8FDDE0", "#FFE9DC")}</defs>', rect(0, 0, W, H, "url(#sky)"), circle(400, 240, 360, "url(#sun)"), *[ellipse(x, y, r, r * .3, "#FFFFFF", 'opacity=".85"') for x, y, r in [(110, 140, 90), (180, 122, 60), (690, 170, 80)]], *hotel, palm(70, 330, 1.4, "#B5654A", PALM, -3), palm(742, 360, 1.3, "#B5654A", "#28A088", 4),
        rect(0, 716, W, 60, "#FFE3E8"), rect(0, 770, W, 230, "#FFFFFF"), *[path(f"M{x} 770L{n(400 + (x - 400) * 1.7)} 1000H{n(400 + (x + 60 - 400) * 1.7)}L{x + 60} 770Z", CORAL) for x in range(-160, 960, 120)], ellipse(400, 926, 210, 20, "#4A1532", 'opacity=".16"'), umbrella, drink(300, 926, "#FF9A5A", "#FF7A2E"), drink(490, 926, "#FF6F9C", "#9CCB3B"),
        *[hibiscus(x, y, r, c, x) for x, y, r, c in [(110, 910, 62, HOT), (200, 956, 42, SUNNY), (690, 910, 62, HOT), (606, 960, 42, SUNNY)]],
    ]


def america_scenes(evening, garden):
    return {
        "hollywood": (lambda: hollywood_1(evening()), hollywood_2, hollywood_3),
        "las-vegas": (lambda: las_vegas_1(evening()), las_vegas_2, las_vegas_3),
        "miami": (lambda: miami_1(garden()), miami_2, miami_3),
    }
