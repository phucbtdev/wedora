"""Tranh của mẫu Hồ Điệp: cẩm thạch trắng vân vàng và cành lan hồ điệp trắng.

Bông lan chỉ vẽ một lần cho mỗi dáng rồi dùng lại bằng <use>. Vân đá sinh từ số ngẫu nhiên có hạt cố định nên vẽ lại vẫn y hệt.
"""
import math
import random

from drawing import H, W, circle, ellipse, glow, group, n, path, recolor, rect, shade

WHITE, PEARL, FOG, STONE, GOLD, GOLD_DEEP, INK = "#FFFFFF", "#F7F6F4", "#E9E7E4", "#CFCBC6", "#C9A24E", "#8A6A2C", "#2A2723"
STEM, STEM_DARK, LEAF, LEAF_DARK = "#8FA06B", "#5F7046", "#5E8261", "#2F4F3B"


def use(name, x, y, scale=1, turn=0, flip=1):
    return f'<use href="#{name}" transform="translate({n(x)} {n(y)}) rotate({n(turn)}) scale({scale * flip:.3f} {scale:.3f})"/>'


SIDE = "M4 2C10 -22 34 -46 62 -42C88 -38 94 -10 80 12C66 32 30 26 4 6Z"
SEPAL = "M0 0C-20 -16 -26 -48 -12 -66C-6 -74 6 -74 12 -66C26 -48 20 -16 0 0Z"
SIDE_VEINS = "M10 2C30 -14 50 -28 74 -30M10 4C34 -4 58 -10 86 -10M12 6C34 8 54 10 76 10"
DEFS = "".join([
    '<radialGradient id="petal" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="92"><stop offset="0" stop-color="#E3E4D6"/><stop offset=".22" stop-color="#F1EFEA"/><stop offset=".62" stop-color="#FFFFFF"/><stop offset="1" stop-color="#EEEBE8"/></radialGradient>',
    '<radialGradient id="sepal" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="76"><stop offset="0" stop-color="#D3D6C2"/><stop offset=".5" stop-color="#EDEBE7"/><stop offset="1" stop-color="#FBFAF8"/></radialGradient>',
    f'<linearGradient id="gilt" x2="1" y2="1"><stop stop-color="#F1DDA6"/><stop offset=".35" stop-color="{GOLD}"/><stop offset=".55" stop-color="#F4E3B4"/><stop offset="1" stop-color="#A47C31"/></linearGradient>',
    '<filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5"/></filter>',
    # Bông nở nhìn thẳng, bán kính khoảng 90
    '<g id="orchid">', ellipse(8, 14, 78, 60, "#6E675C", 'opacity=".2" filter="url(#soft)"'),
    *[path(SEPAL, "url(#sepal)", STONE, .9, f'transform="rotate({a})"') + path("M0 -8V-60M-4 -14C-10 -30 -10 -46 -6 -58M4 -14C10 -30 10 -46 6 -58", stroke="#D9D5CF", width=.7, extra=f'transform="rotate({a})"') for a in (0, 128, 232)],
    *[f'<g transform="scale({s} 1)">{path(SIDE, "url(#petal)", STONE, .9)}{path(SIDE_VEINS, stroke="#DEDAD5", width=.8)}</g>' for s in (1, -1)],
    path("M-4 6C-18 4 -24 16 -17 26C-12 24 -8 18 -4 14ZM4 6C18 4 24 16 17 26C12 24 8 18 4 14Z", "#F3D98B", GOLD_DEEP, .8), path("M0 10C-9 16 -12 32 0 46C12 32 9 16 0 10Z", "#EBC763", GOLD_DEEP, .8), path("M-1 45Q-8 54 -14 50M1 45Q8 54 14 50", stroke="#D3A94A", width=1.4),
    path("M-3 18L-4 28M0 17V32M3 18L4 28", stroke="#B4722E", width=1.1), ellipse(0, 4, 7.5, 8.5, WHITE, f'stroke="{STONE}" stroke-width=".8"'), ellipse(0, 7, 3.4, 3, "#E9C96F"), "</g>",
    # Nụ
    '<g id="bud">', path("M0 -20C14 -16 17 6 0 20C-17 6 -14 -16 0 -20Z", "url(#sepal)", STONE, .9), path("M0 -18C5 -4 4 8 0 18M-7 -10C-8 2 -5 10 -2 16", stroke="#CDD1BA", width=1), "</g>",
])


def marble(w, h, seed, gold=3, grey=9, k=1.0):
    """Đá cẩm thạch: vân xám nhoè chạy chéo, vài mạch vàng mảnh có nhánh."""
    rnd = random.Random(seed)

    def vein(x, y, angle, steps, length):
        pts = [(x, y)]
        for _ in range(steps):
            angle += rnd.uniform(-.55, .55)
            angle = max(.25, min(1.35, angle))
            x, y = x + math.cos(angle) * length * rnd.uniform(.5, 1.4), y + math.sin(angle) * length * rnd.uniform(.5, 1.4)
            pts.append((x, y))
        return pts

    line = lambda pts: "M" + "L".join(f"{n(px)} {n(py)}" for px, py in pts)
    out = [rect(0, 0, w, h, "url(#stone)")]
    for i in range(grey):
        pts = vein(rnd.uniform(-w * .5, w * .9), rnd.uniform(-h * .3, h * .5), .85, 14, h / 11)
        out.append(path(line(pts), stroke="#B9B5B0", width=rnd.uniform(5, 20) * k, extra=f'opacity="{rnd.uniform(.12, .3):.2f}" filter="url(#mist)"'))
        out.append(path(line(pts), stroke="#A8A39D", width=rnd.uniform(.5, 1.3) * k, extra=f'opacity="{rnd.uniform(.3, .55):.2f}"'))
    for i in range(gold):
        pts = vein(w * (i + .1) / gold - w * .25, -10, .95, 16, h / 13)
        out.append(path(line(pts), stroke="url(#gilt)", width=rnd.uniform(1.1, 2.2) * k))
        for j in (3, 6, 9):
            px, py = pts[j]
            out.append(path(line(vein(px, py, rnd.choice((.3, 1.3)), 4, h / 26)), stroke="url(#gilt)", width=.8 * k))
    return "".join(out)


def stone_defs(k=1):
    return f'<linearGradient id="stone" x2="1" y2="1"><stop stop-color="#FFFFFF"/><stop offset=".5" stop-color="#F3F1EE"/><stop offset="1" stop-color="#FCFBFA"/></linearGradient><filter id="mist" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="{n(7 * k)}"/></filter>'


def quad(p0, p1, p2, p3, t):
    u = 1 - t
    return tuple(u ** 3 * a + 3 * u * u * t * b + 3 * u * t * t * c + t ** 3 * d for a, b, c, d in zip(p0, p1, p2, p3))


def spray(p0, p1, p2, p3, blooms, buds, s):
    """Cành lan uốn theo đường cong; bông gần gốc to, về ngọn nhỏ dần rồi thành nụ."""
    stem = path(f"M{p0[0]} {p0[1]}C{p1[0]} {p1[1]} {p2[0]} {p2[1]} {p3[0]} {p3[1]}", stroke=STEM_DARK, width=5.5 * s) + path(f"M{p0[0]} {p0[1]}C{p1[0]} {p1[1]} {p2[0]} {p2[1]} {p3[0]} {p3[1]}", stroke=STEM, width=3 * s)
    behind, front = [], []
    for t, dx, dy, k, turn in blooms:
        x, y = quad(p0, p1, p2, p3, t)
        behind.append(path(f"M{n(x)} {n(y)}Q{n(x + dx * .3 * s)} {n(y + dy * .8 * s)} {n(x + dx * s)} {n(y + dy * s)}", stroke=STEM, width=2.6 * s))
        front.append(use("orchid", x + dx * s, y + dy * s, k * s, turn, 1 if turn < 0 else -1))
    for t, dx, dy, k, turn in buds:
        x, y = quad(p0, p1, p2, p3, t)
        behind.append(path(f"M{n(x)} {n(y)}L{n(x + dx * s)} {n(y + dy * s)}", stroke=STEM, width=2 * s))
        front.append(use("bud", x + dx * s, y + dy * s, k * s, turn))
    return "".join([stem, *behind, *front])


BUDS = [(1, 2, 10, .55, 10), (.955, -14, 12, .7, 25), (.9, 12, 16, .85, -20)]


def blade(d, turn, x, y, s):
    return group([path(d, LEAF, LEAF_DARK, 1.4), path("M0 0C-10 -50 -8 -100 14 -150", stroke="#A9C3A0", width=2.4, extra='opacity=".7"')], x, y, s, turn)


BLADE = "M0 0C-46 -36 -50 -110 16 -168C44 -112 42 -44 0 0Z"


# ---------- Ảnh mẫu ----------
BLACK_TIE = {"#E6D3AB": "#35322E", "#C9B48C": "#211F1C", "#DCC79B": "#2B2825", "#E8705A": WHITE, "#F2A08C": "#F1DDA6", "#FFFDF6": WHITE, "#F0E6CC": "#E7E3DE"}


def photo_1(couple):
    """Sảnh cẩm thạch, hai cành lan rủ hai bên."""
    return [
        f'<defs>{DEFS}{stone_defs(1.6)}{glow("sun", WHITE, .95)}{shade("floor", "#F4F2EF", "#D9D5D0")}</defs>', marble(W, H, 11, 3, 10, 1.7), path("M190 820V360A210 210 0 0 1 610 360V820Z", WHITE, "url(#gilt)", 7, 'fill-opacity=".72"'), path("M212 820V360A188 188 0 0 1 588 360V820", stroke="url(#gilt)", width=2), circle(400, 480, 260, "url(#sun)"),
        rect(0, 818, W, 182, "url(#floor)"), rect(0, 814, W, 6, "url(#gilt)"), ellipse(400, 902, 190, 18, INK, 'opacity=".2"'), couple,
        *[f'<g transform="{t}">' + spray((-30, 40), (120, -20), (210, 120), (170, 470), [(.12, 0, 20, 1.15, -8), (.3, 26, 26, 1.2, 14), (.47, -34, 20, 1.1, -14), (.62, 26, 14, 1, 12), (.76, -20, 16, .85, -10)], BUDS, 1) + "</g>" for t in ("", "translate(800 0) scale(-1 1)")],
    ]


def photo_2():
    """Chậu lan trên bệ đá."""
    pot = path("M-92 0C-88 92 -54 130 0 130S88 92 92 0Z", WHITE, STONE, 2) + path("M-60 14C-54 76 -36 104 -18 114", stroke="#E1DDD8", width=9) + ellipse(0, 0, 92, 15, "#EFECE8", 'stroke="url(#gilt)" stroke-width="5"') + path("M-30 24L8 58L-6 82L34 118M8 58L52 46L74 60", stroke="url(#gilt)", width=2.4)
    return [
        f'<defs>{DEFS}{stone_defs(1.6)}{glow("sun", WHITE, 1)}{shade("wall", "#EFEDEA", "#FFFFFF")}</defs>', rect(0, 0, W, H, "url(#wall)"), circle(400, 400, 330, "none", 'stroke="url(#gilt)" stroke-width="5"'), circle(400, 400, 312, "url(#sun)"),
        f'<clipPath id="slab"><path d="M130 850H670V1000H130Z"/></clipPath><g clip-path="url(#slab)"><g transform="translate(0 200)">{marble(W, H, 5, 4, 8, 1.6)}</g></g>', rect(118, 838, 564, 20, WHITE, 3, 'stroke="url(#gilt)" stroke-width="3"'),
        blade(BLADE, -72, 388, 716, 1.15), blade(BLADE, 68, 412, 716, 1.2), blade(BLADE, -38, 392, 712, .9), blade(BLADE, 34, 410, 712, .85),
        spray((396, 700), (330, 420), (190, 90), (96, 420), [(.36, 34, 14, .95, 10), (.5, -34, 20, 1.05, -12), (.62, 30, 34, 1, 14), (.74, -18, 30, .9, -8), (.84, 24, 26, .75, 10)], BUDS, 1.1),
        spray((406, 700), (470, 340), (610, 10), (706, 400), [(.34, -30, 6, 1, -10), (.48, 36, 16, 1.1, 12), (.6, -30, 36, 1.05, -14), (.72, 22, 34, .95, 10), (.83, -22, 26, .78, -8)], BUDS, 1.1),
        ellipse(400, 842, 110, 9, INK, 'opacity=".2"'), group([pot], 400, 710),
    ]


def photo_3():
    """Bánh cưới bốn tầng, vân vàng và hoa lan."""
    tiers = [(400, 712, 214, 150), (400, 566, 164, 146), (400, 430, 118, 136), (400, 312, 76, 118)]
    out = []
    for i, (x, y, r, h) in enumerate(tiers):
        e = r * .13
        body = f"M{x - r} {y}V{y + h}A{r} {n(e)} 0 0 0 {x + r} {y + h}V{y}Z"
        out.append(f'<clipPath id="tier{i}"><path d="{body}"/></clipPath>' + path(body, "url(#cake)") + (f'<g clip-path="url(#tier{i})"><g transform="translate(0 {y - 200}) scale(1 .6)">{marble(W, H, 21 + i, 4, 7, 1.5)}</g><rect x="{x - r}" y="{y}" width="{2 * r}" height="{h + 40}" fill="url(#cake)" opacity=".55"/></g>' if i % 2 == 0 else "".join(path(f"M{x - r + 8 + j * (2 * r - 16) / 12:.1f} {y + 6}V{y + h + e * .7:.1f}", stroke="#DEDAD4", width=3) for j in range(13))))
        out += [ellipse(x, y, r, e, "#FFFFFF", f'stroke="{FOG}" stroke-width="2"'), path(f"M{x - r} {y + h - 3}A{r} {n(e)} 0 0 0 {x + r} {y + h - 3}", stroke="url(#gilt)", width=6)]
    return [
        f'<defs>{DEFS}{stone_defs(1.6)}{glow("sun", WHITE, 1)}{shade("wall", "#E9E6E2", "#FBFAF8")}<linearGradient id="cake"><stop stop-color="#DAD6D1"/><stop offset=".3" stop-color="#FFFFFF"/><stop offset=".65" stop-color="#FAF8F6"/><stop offset="1" stop-color="#D5D0CA"/></linearGradient></defs>', rect(0, 0, W, H, "url(#wall)"), circle(400, 460, 420, "url(#sun)"),
        path("M0 890H800V1000H0Z", "#F1EEEA"), rect(0, 886, W, 5, "url(#gilt)"), ellipse(400, 912, 290, 34, INK, 'opacity=".16"'), ellipse(400, 890, 276, 38, "#FFFFFF", 'stroke="url(#gilt)" stroke-width="6"'), *out,
        *[use("orchid", x, y, k, t, f) for x, y, k, t, f in ((352, 262, .62, -18, 1), (414, 236, .8, 6, 1), (466, 292, .6, 22, -1), (500, 398, .78, 14, -1), (546, 462, .92, -8, 1), (476, 486, .66, 30, 1), (292, 640, .9, -12, 1), (232, 706, .98, 10, -1), (330, 716, .68, -26, 1), (226, 792, .7, 16, 1))], *[use("bud", x, y, k, t) for x, y, k, t in ((588, 520, .8, 150), (560, 536, .7, 170), (182, 834, .8, 200), (160, 800, .7, 220), (322, 222, .7, -50))],
    ]


def orchid_scenes(garden_couple):
    return {"ho-diep": (lambda: photo_1(recolor(garden_couple(), BLACK_TIE)), photo_2, photo_3)}
