"""Tranh của mẫu Long Phụng: rồng và phượng ôm vầng nhật, vẽ theo lối pháp lam Huế.

Pháp lam là men màu đổ vào từng ô ngăn bằng sợi kim loại, nên mọi mảng ở đây đều có viền vàng mảnh: vảy rồng, lông phượng, mây.
"""
import math

from drawing import H, W, circle, double_joy, ellipse, group, n, path, rect
from plume_scenes import along, smooth

RUBY, WINE, NIGHT, CREAM = "#8E1020", "#5B0712", "#33030A", "#FFF1D6"
JADE, TEAL, DEEP, MINT, CORAL, WIRE = "#2C9C88", "#15717A", "#0E4A57", "#A5DCCB", "#E2483F", "#F0CC7C"


def stops(items):
    return "".join(f'<stop offset="{o}" stop-color="{c}"' + (f' stop-opacity="{a[0]}"' if a else "") + "/>" for o, c, *a in items)


def grad(name, items, box='x2="1" y2="1"'):
    return f'<linearGradient id="{name}" {box}>{stops(items)}</linearGradient>'


DEFS = "".join([
    grad("gold", ((0, "#A8752B"), (.24, "#F8DF9C"), (.46, "#C8943F"), (.7, "#FFF0C6"), (1, "#B27F32"))),
    grad("jade", ((0, "#4FC0A4"), (.5, JADE), (1, TEAL))), grad("teal", ((0, "#2A95A0"), (1, DEEP))), grad("fire", ((0, "#F7794F"), (.5, CORAL), (1, "#A91526"))),
    grad("pearl", ((0, "#FFFFFF"), (.5, CREAM), (1, "#F0CFA0"))), grad("mint", ((0, "#D9F3E6"), (1, "#7CC5B6"))),
    '<radialGradient id="lacquer" cx=".5" cy=".33" r=".8">' + stops(((0, "#C4243A"), (.34, "#9A1426"), (.7, "#660915"), (1, WINE))) + "</radialGradient>",
    '<radialGradient id="halo">' + stops(((0, "#FFD98A", .6), (.55, "#F5A95A", .2), (1, "#F5A95A", 0))) + "</radialGradient>",
    '<filter id="lift" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter>',
])


def outline(points, width, steps=14):
    """Hai mép của một dải có bề rộng đổi theo `width(t)`, kèm đường giữa."""
    pts = along(points, steps)
    left, right, line = [], [], []
    for k, (x, y, dx, dy) in enumerate(pts):
        t = k / (len(pts) - 1)
        w = width(t)
        left.append((x + dy * w, y - dx * w))
        right.append((x - dy * w, y + dx * w))
        line.append((x, y, dx, dy, w, t))
    return left, right, line


def closed(a, b):
    return f"M{n(a[0][0])} {n(a[0][1])}" + smooth(a) + smooth(b[::-1]) + "Z"


def flame(points, width, fill="url(#fire)", wire=.9, steps=7):
    """Ngọn lửa, bờm, râu: gốc rộng, ngọn nhọn."""
    a, b, _ = outline(points, lambda t: width * (1 - t) ** .7 * (.55 + .45 * min(1, t * 4)), steps)
    return path(closed(a, b), fill, "url(#gold)", wire)


def feather(points, width, fill, inner=None, wire=.9, barbs=7, steps=4):
    """Lông cánh: mép men màu, lõi sáng hơn, sống lông và tia lông vàng."""
    shape = lambda k: outline(points, lambda t: width * k * (.35 + .65 * math.sin(math.pi / 2 * min(1, t / .6))) * (1 - max(0, (t - .72) / .28) ** 2.4), steps)
    a, b, line = shape(1)
    out = path(closed(a, b), fill, "url(#gold)", wire)
    if inner:
        c, d, _ = shape(.56)
        out += path(closed(c[:-2], d[:-2]), inner)
    spine = f"M{n(line[0][0])} {n(line[0][1])}" + smooth([p[:2] for p in line])
    for i in range(1, barbs + 1):
        x, y, dx, dy, w, _ = line[round(i / (barbs + 1.4) * (len(line) - 1))]
        for s in (1, -1):
            spine += f"M{n(x)} {n(y)}L{n(x + dx * w * .6 + s * dy * w * .6)} {n(y + dy * w * .6 - s * dx * w * .6)}"
    return out + path(spine, stroke="url(#gold)", width=wire * .72)


def eye(x, y, r, turn):
    """Mắt lông ở ngọn đuôi phượng: bốn lớp men lồng nhau."""
    drop = lambda s: f"M0 {n(-2 * s)}C{n(1.25 * s)} {n(-.9 * s)} {n(1.2 * s)} {n(.95 * s)} 0 {n(s)}C{n(-1.2 * s)} {n(.95 * s)} {n(-1.25 * s)} {n(-.9 * s)} 0 {n(-2 * s)}Z"
    return group([path(drop(r), "url(#gold)"), path(drop(r * .84), "url(#teal)"), path(drop(r * .6), "url(#mint)"), path(drop(r * .42), "url(#fire)"), circle(0, 0, r * .17, CREAM)], x, y, 1, turn)


def plume(points, width, fill="url(#jade)", inner="url(#mint)", tip=9):
    """Đuôi phượng: dải dài có tia lông dày hai bên và mắt lông ở ngọn."""
    a, b, line = outline(points, lambda t: width * (.3 + .7 * math.sin(math.pi / 2 * min(1, t / .5))) * (1 - .45 * max(0, t - .6) / .4), 9)
    c, d, _ = outline(points, lambda t: width * .34, 9)
    barbs = "".join(f"M{n(x)} {n(y)}L{n(x + dx * w * .8 + s * dy * w * .92)} {n(y + dy * w * .8 - s * dx * w * .92)}" for x, y, dx, dy, w, _ in line[1:-1] for s in (1, -1))
    x, y, dx, dy, *_ = line[-1]
    return path(closed(a, b), fill, "url(#gold)", 1.1) + path(barbs, stroke=WIRE, width=.7, extra='opacity=".85"') + path(closed(c, d), inner) + path(f"M{n(line[0][0])} {n(line[0][1])}" + smooth([p[:2] for p in line]), stroke="url(#gold)", width=1.1) + eye(x, y, tip, math.degrees(math.atan2(dy, dx)) + 90)


# ---------- Rồng ----------
def dragon_head():
    """Đầu rồng nhìn sang phải, gốc toạ độ ở gáy: trán cao, mũi sư tử hếch, bờm lửa."""
    hair = [(-26, -34, 4, "url(#teal)"), (30, 44, -12, "url(#teal)"), (-20, -18, 14, "url(#fire)"), (22, 32, 4, "url(#fire)"), (-10, -6, 20, "url(#jade)"), (14, 20, 14, "url(#jade)"), (2, 6, 24, "url(#fire)")]
    mane = "".join(flame([(0, y0), (-24, y0 + b * .5 - 3), (-48 - r, y0 + b * .9), (-70 - r, y0 + b - 12)], 9, f, 1.1) for y0, b, r, f in hair)
    horns = "".join([flame([(6, -30), (-8, -50), (-32, -60), (-60, -56)], 5.4, "url(#pearl)", 1.1), flame([(-16, -54), (-24, -68), (-40, -76)], 3.6, "url(#pearl)", 1), flame([(18, -34), (12, -56), (-6, -74), (-30, -82)], 5, "url(#pearl)", 1.1), flame([(4, -65), (6, -80), (-3, -92)], 3.2, "url(#pearl)", 1)])
    beard = "".join(flame([(x, 26), (x - 2, 40), (x - 12, 50 + l * .5), (x - 8, 60 + l)], 4.6, f, .9) for x, l, f in ((4, 2, "url(#teal)"), (15, 10, "url(#fire)"), (27, 14, "url(#jade)"), (39, 6, "url(#teal)"), (50, -4, "url(#jade)")))
    ruff = "".join(flame([(math.cos(math.radians(a)) * 15 + 2, math.sin(math.radians(a)) * 22), (math.cos(math.radians(a)) * 24 + 1, math.sin(math.radians(a)) * 29 - 2), (math.cos(math.radians(a)) * 35, math.sin(math.radians(a)) * 33 - 7)], 6, "url(#mint)", 1) for a in (232, 206, 180, 154, 128))
    swirl = lambda x, y, r, flip=1: f"M{n(x - flip * r)} {n(y + r * .5)}C{n(x - flip * r * 1.1)} {n(y - r)} {n(x + flip * r)} {n(y - r * 1.1)} {n(x + flip * r)} {n(y)}C{n(x + flip * r)} {n(y + r * .8)} {n(x - flip * r * .3)} {n(y + r * .7)} {n(x - flip * r * .2)} {n(y)}"
    return "".join([
        mane, horns, beard,
        path("M14 13C30 6 46 -1 66 -5L62 16C46 21 30 25 14 24Z", "#4A0610"), path("M20 18C32 13 42 14 50 8C56 3 66 2 74 8C66 8 60 12 55 16C45 22 32 22 20 18Z", "url(#fire)", WIRE, .7),
        path("M-16 -14C-10 -33 8 -42 23 -36C32 -33 35 -26 41 -26C47 -26 50 -37 61 -39C74 -41 83 -30 79 -19C77 -10 71 -6 63 -5C52 -3 42 1 33 7C27 11 23 15 17 16C4 17 -10 12 -16 4Z", "url(#jade)", "url(#gold)", 1.7),
        path("M-16 2C-4 12 6 17 18 16C30 21 44 20 55 15C63 11 69 16 66 23C56 33 34 36 16 33C2 30 -10 24 -16 16Z", "url(#jade)", "url(#gold)", 1.7),
        path("M32 8L35 15.500L40 4ZM44 2.500L47.500 10L51.500 -.5ZM57 -3.500L62.500 10L66 -5.200ZM26 20.500L28.500 13.500L32 20.500ZM38 20L41 12.500L45 19ZM52 16L55 4.500L60 14Z", "#FFFFFF", WIRE, .5),
        path(swirl(67, -24, 7) + swirl(8, 4, 7.5, -1) + "M46 -20C40 -17 34 -16 28 -10M50 -14C43 -11 37 -9 31 -3M26 27C38 30 48 28 58 23M-8 22C0 27 8 29 16 29", stroke="url(#gold)", width=1.4), ruff,
        path("M12 -18C18 -28 30 -28 38 -18C30 -12 20 -11 12 -18Z", "#FFF8E2", "url(#gold)", 1.5), circle(26, -19.500, 5, "url(#gold)"), circle(27, -19.500, 2.9, NIGHT), circle(28.2, -20.800, .9, "#FFFFFF"),
        flame([(41, -21), (30, -35), (12, -40), (-10, -36), (-24, -44)], 7.5, "url(#fire)", 1.2), flame([(34, -27), (20, -34), (6, -34)], 3, "url(#pearl)", .7),
        path("M74 -12C96 -20 112 -4 106 14C102 28 86 30 86 44M70 -8C90 -4 94 14 82 24", stroke="url(#gold)", width=2.2),
    ])


def claw(x, y, turn, s=1.0, flip=1):
    """Chân rồng: đùi có vảy, lửa ở khuỷu, bốn móng."""
    talons = "".join(flame([(0, 30), (a * .6, 40 + b * .4), (a, 42 + b), (a * 1.1 - 3, 48 + b)], 3.6, "url(#pearl)", .8) for a, b in ((-15, 2), (-5, 9), (7, 9), (17, 1)))
    limb, other, _ = outline([(-6, -12), (8, 6), (3, 22), (0, 33)], lambda t: 8.5 - 4.4 * t, 6)
    return f'<g transform="translate({n(x)} {n(y)}) rotate({n(turn)}) scale({s * flip:.2f} {s:.2f})">' + flame([(8, 8), (22, 4), (34, -8)], 5, "url(#fire)", .9) + flame([(6, 14), (20, 16), (30, 10)], 4, "url(#fire)", .9) + talons + path(closed(limb, other), "url(#jade)", "url(#gold)", 1.2) + path("M2 2A6 6 0 0 0 13 3M1 11A5 5 0 0 0 11 12M-1 19A5 5 0 0 0 8 20", stroke=WIRE, width=.8) + circle(0, 33, 5.4, "url(#jade)", 'stroke="url(#gold)" stroke-width="1.1"') + "</g>"


def dragon_body(points, width, tail=True, even=False):
    """Thân rồng: vảy men ngọc ở lưng, đốt bụng màu ngà ở phía trong, vây lửa chạy dọc sống lưng. Điểm đầu là chót đuôi."""
    size = lambda t: width if even else width * (.12 + .88 * math.sin(math.pi / 2 * min(1, t / .55)) ** .9) * (1 - .18 * max(0, t - .8) / .2)
    a, b, line = outline(points, size, 14)
    gap, last, row, due = 0, line[0], 0, 0
    fins = scales = plates = lit = ""
    for p in line[1:]:
        gap += math.hypot(p[0] - last[0], p[1] - last[1])
        last = p
        x, y, dx, dy, w, t = p
        if gap < due:
            continue
        due, row = gap + max(2.6, w * .36), row + 1
        at = lambda u, v: (x + dy * w * u + dx * v, y - dx * w * u + dy * v)
        rows = (.78, .38, -.02) if row % 2 else (.98, .58, .18)
        for k, u in enumerate(rows):
            r = w * .2
            p0, p1, tip = at(u + .2, r * .9), at(u - .2, r * .9), at(u, -r * 1.25)
            c0, c1 = at(u + .24, -r * .5), at(u - .24, -r * .5)
            d = f"M{n(p0[0])} {n(p0[1])}Q{n(c0[0])} {n(c0[1])} {n(tip[0])} {n(tip[1])}Q{n(c1[0])} {n(c1[1])} {n(p1[0])} {n(p1[1])}"
            scales += d
            if (row + k) % 3 == 0:
                lit += d
        q0, q1, qc = at(-.3, 0), at(-1, 0), at(-.68, -w * .28)
        plates += f"M{n(q0[0])} {n(q0[1])}Q{n(qc[0])} {n(qc[1])} {n(q1[0])} {n(q1[1])}"
        if row % 3 == 0 and .06 < t < .97:
            f0, f1, top, mid = at(.9, w * .5), at(.9, -w * .5), at(1.95, -w * .85), at(1.5, w * .1)
            fins += f"M{n(f0[0])} {n(f0[1])}Q{n(mid[0])} {n(mid[1])} {n(top[0])} {n(top[1])}Q{n(at(1.25, -w * .5)[0])} {n(at(1.25, -w * .5)[1])} {n(f1[0])} {n(f1[1])}Z"
    belly = [(x - dy * w * .3, y + dx * w * .3) for x, y, dx, dy, w, _ in line]
    x, y, dx, dy, *_ = line[0]
    back = math.degrees(math.atan2(-dy, -dx))
    tuft = "".join(flame([(0, 0), (16, s * 7), (30, s * 15 + 2), (42 - abs(s) * 6, s * 17 - 6)], 5.5, f, 1) for s, f in ((1.3, "url(#teal)"), (-1.3, "url(#teal)"), (.6, "url(#fire)"), (-.7, "url(#fire)"), (0, "url(#pearl)")))
    body = closed(a, b)
    return "".join([group([tuft], x, y, .9, back) if tail else "", path(fins, "url(#fire)", "url(#gold)", .9), path(body, "url(#jade)"), path(lit, MINT, extra='opacity=".75"'), path(scales, stroke=WIRE, width=.8),
                    path(closed(belly, b), "url(#pearl)"), path(plates, stroke="#B98335", width=.9), path(f"M{n(belly[0][0])} {n(belly[0][1])}" + smooth(belly), stroke="url(#gold)", width=1.1), path(closed([(x + dy * w * .62, y - dx * w * .62) for x, y, dx, dy, w, _ in line], a), DEEP, extra='opacity=".28"'), path(body, stroke="url(#gold)", width=1.6)])


# Thân uốn quanh vầng nhật từ đáy sang trái rồi lên đỉnh
COIL = [(150, 366), (104, 384), (62, 352), (72, 306), (40, 268), (26, 214), (62, 176), (58, 130), (92, 96), (136, 104)]


def dragon():
    return "".join([claw(66, 332, 68, .78), claw(36, 204, 96, .8), claw(74, 302, -62, .9, -1), claw(74, 146, -34, .95, -1), dragon_body(COIL, 16), f'<g transform="translate(134 102) rotate(14) scale(.86)">{dragon_head()}</g>'])


# ---------- Phượng ----------
def fan(a0, a1, count, r0, r1, width, curl, fill, inner, x=0, y=0, barbs=7):
    out = []
    for i in range(count):
        k = i / (count - 1)
        a, r = math.radians(a0 + (a1 - a0) * k), r0 + (r1 - r0) * math.sin(math.pi * (.18 + .62 * k))
        b, c = a - math.radians(curl), a + math.radians(curl * .3)
        out.append(feather([(x, y), (x + math.cos(b) * r * .5, y + math.sin(b) * r * .5), (x + math.cos(c) * r, y + math.sin(c) * r)], width, fill, inner, .9, barbs))
    return "".join(out)


NECK = "M60 -104C49 -106 42 -98 43 -87C45 -71 44 -58 33 -43C20 -26 -4 -15 -18 8C-28 26 -32 42 -36 58C-12 54 16 42 34 18C50 -4 50 -28 56 -52C60 -66 70 -76 72 -89C73 -98 68 -103 60 -104Z"


def phoenix(tails):
    """Phượng bay nhìn sang phải, vai ở gốc toạ độ."""
    rows = ""
    for j in range(22):
        for i in range(-8, 12):
            x, y = i * 9 + (j % 2) * 4.5, 62 - j * 7.6
            rows += f"M{n(x - 4.5)} {n(y - 3)}Q{n(x - 3)} {n(y + 4)} {n(x)} {n(y + 5)}Q{n(x + 3)} {n(y + 4)} {n(x + 4.5)} {n(y - 3)}"
    crest = "".join(flame([(54, -100), (44 - k * 4, -122 + k * 4), (22 - k * 7, -136 + k * 13), (4 - k * 6, -132 + k * 19)], 4.6, f, .9) + circle(4 - k * 6, -132 + k * 19, 3, "url(#pearl)", 'stroke="url(#gold)" stroke-width=".8"') for k, f in enumerate(("url(#fire)", "url(#teal)", "url(#fire)")))
    return "".join([
        fan(-96, -50, 6, 96, 150, 11, -14, "url(#teal)", "url(#jade)", 14, -22), fan(-92, -52, 5, 60, 92, 8, -12, "url(#fire)", "url(#pearl)", 14, -22, 4),
        *[plume([(-22, 36), *points], w, f, i, r) for points, w, r, f, i in tails], crest,
        f'<clipPath id="neck"><path d="{NECK}"/></clipPath>', path(NECK, "url(#fire)"), f'<g clip-path="url(#neck)">' + path("M60 -104C50 -80 52 -60 42 -40C28 -12 2 4 -36 58L60 60L90 -60Z", "#F9B26B", extra='opacity=".7"') + path(rows, stroke=WIRE, width=.9) + "</g>", path(NECK, stroke="url(#gold)", width=1.7),
        fan(-178, -96, 9, 84, 168, 13, 18, "url(#fire)", "url(#pearl)", 2, -6, 9), fan(-184, -104, 8, 58, 112, 10.5, 16, "url(#teal)", "url(#mint)", 4, -4, 6), fan(-190, -112, 7, 34, 62, 8.5, 14, "url(#jade)", "url(#pearl)", 6, -2, 4),
        path("M69 -99C79 -101 89 -95 93 -84C86 -88 78 -89 71 -88Z", "url(#gold)", "#8A5A1C", .7), path("M66 -88C70 -80 76 -78 75 -70C68 -72 63 -78 62 -86Z", "url(#fire)", "url(#gold)", .9),
        ellipse(60, -94, 5.6, 4.4, "#FFFFFF", 'stroke="url(#gold)" stroke-width="1"'), circle(61.6, -94, 2.5, NIGHT), circle(62.3, -95, .8, "#FFFFFF"), path("M52 -99Q60 -105 69 -99", stroke="url(#gold)", width=1.5),
    ])


# Năm dải đuôi: xuôi xuống rồi cùng lượn về giữa đáy tranh, lồng vào nhau như cánh quạt
SWEEP = [([(-84, 78), (-100, 140), (-76, 206), (-10, 250), (110, 250), (196, 214)], 8.5, 11, "url(#teal)", "url(#mint)"), ([(-74, 86), (-88, 146), (-52, 196), (24, 222), (120, 204)], 8.5, 10.5, "url(#fire)", "url(#pearl)"),
         ([(-60, 94), (-62, 142), (-22, 176), (40, 186), (100, 164)], 8, 9.5, "url(#jade)", "url(#mint)"), ([(-44, 92), (-34, 124), (4, 146), (54, 136)], 7, 8.5, "url(#fire)", "url(#pearl)")]


# ---------- Mây, vầng nhật ----------
def cloud(x, y, s, fill="url(#pearl)", flip=1, turn=0):
    """Mây ngũ sắc: ba vòng xoắn chụm, đuôi kéo dài."""
    d = "M-54 16C-40 18 -36 8 -28 8C-34 -6 -22 -18 -10 -12C-8 -30 22 -32 24 -12C38 -18 50 -4 42 8C52 8 60 14 74 14C58 24 -34 26 -54 16Z"
    curls = "M-22 10C-26 0 -16 -8 -10 -2C-7 2 -12 6 -15 3M0 10C-8 -6 2 -20 12 -14C19 -9 13 1 7 -3M28 10C24 0 32 -10 38 -2C40 3 35 6 32 3"
    return f'<g transform="translate({n(x)} {n(y)}) rotate({n(turn)}) scale({s * flip:.2f} {s:.2f})">' + path(d, fill, "url(#gold)", 1.5) + path(curls, stroke="url(#gold)", width=1.5) + "</g>"


def sun(x, y, r, joy=True):
    """Vầng nhật: vòng men có hoa văn hồi, giữa là chữ song hỷ vàng."""
    marks = "".join(path("M-4.500 3V-3H4V2H-1V-.5", stroke=WIRE, width=1, extra=f'transform="rotate({n(a)}) translate(0 {n(-r * .865)})"') for a in range(0, 360, 15))
    beads = "".join(circle(math.cos(math.radians(a)) * r * .7, math.sin(math.radians(a)) * r * .7, r * .022, CREAM) for a in range(0, 360, 10))
    return group([circle(0, 0, r * 1.9, "url(#halo)"), circle(0, 0, r, "url(#gold)"), circle(0, 0, r * .965, DEEP), marks, circle(0, 0, r * .77, "url(#gold)"), circle(0, 0, r * .745, "#A81628"), beads, circle(0, 0, r * .645, "url(#gold)"), circle(0, 0, r * .625, "url(#lacquer)"), double_joy(0, 0, r * .0092, "#FBE3A6", 6) if joy else ""], x, y)


def lacquer(w, h):
    """Nền sơn son có vân mây chìm."""
    return f'<defs><pattern id="weave" width="30" height="18" patternUnits="userSpaceOnUse">{weave()}</pattern></defs>' + rect(0, 0, w, h, "url(#lacquer)") + rect(0, 0, w, h, "url(#weave)", 0, 'opacity=".14"')


def weave():
    return path("".join(f"M{n(x - r)} {y}A{r} {r} 0 0 1 {n(x + r)} {y}" for x, y in ((15, 9), (0, 18), (30, 18), (15, 27)) for r in (15, 9.5, 4)), stroke=WIRE, width=.6)


def bird(x, y, s):
    return f'<g transform="translate({n(x)} {n(y)}) scale({-s:.3f} {s:.3f})">{phoenix(SWEEP)}</g>'


def scene():
    """Cả cảnh, rộng 390: rồng bên trái, phượng bên phải, vầng nhật ở giữa."""
    return "".join([cloud(350, 60, .66, "url(#mint)", -1), cloud(44, 48, .6, "url(#pearl)"), sun(198, 232, 62), cloud(352, 392, .7, "url(#pearl)", -1), dragon(), bird(302, 284, .69), cloud(40, 436, .78, "url(#pearl)"), cloud(118, 452, .56, "url(#mint)")])


def bank(y, w, h, between="", ground=True):
    """Dải mây men màu chạy ngang, phía dưới là nền sơn son."""
    back = [(20, -12, .9, "url(#mint)", 1), (150, -2, .82, "url(#mint)", -1), (262, -4, .86, "url(#mint)", 1), (372, -12, .9, "url(#mint)", -1)]
    front = [(-6, 10, 1.05, "url(#pearl)", 1), (92, 12, .92, "url(#pearl)", 1), (204, 12, 1, "url(#pearl)", -1), (306, 12, .94, "url(#pearl)", -1), (396, 10, 1, "url(#pearl)", -1)]
    return "".join(cloud(x, y + dy, k, f, t) for x, dy, k, f, t in back) + between + f'<clipPath id="below"><path d="M0 {y + 1}H{w}V{h}H0Z"/></clipPath><g clip-path="url(#below)">{rect(0, y, w, h, WINE)}</g>' * ground + "".join(cloud(x, y + dy, k, f, t) for x, dy, k, f, t in front)


def fret():
    """Khung hồi văn 130 x 130 để cắt thành viền co giãn: góc 26, mỗi cạnh ba nhịp 26."""
    key = lambda x, y, turn: path("M-10 6V-5H8V4H-4V0H3", stroke="url(#gold)", width=1.7, extra=f'transform="translate({x} {y}) rotate({turn})"')
    side = [key(39 + 26 * i, 13, 0) + key(39 + 26 * i, 117, 180) + key(13, 39 + 26 * i, -90) + key(117, 39 + 26 * i, 90) for i in range(3)]
    corner = "".join(f'<g transform="translate({x} {y})">' + circle(0, 0, 10.5, "url(#gold)") + circle(0, 0, 9, "url(#fire)") + "".join(ellipse(0, -5, 2.2, 3.4, CREAM, f'transform="rotate({a})"') for a in range(0, 360, 60)) + circle(0, 0, 2.2, "url(#gold)") + "</g>" for x in (13, 117) for y in (13, 117))
    return [rect(0, 0, 130, 130, "url(#gold)"), rect(2, 2, 126, 126, DEEP), rect(23, 23, 84, 84, "url(#gold)"), rect(25, 25, 80, 80, "#8A1223"), *side, corner]


def spine():
    """Một nhịp thân rồng cao 160, lặp dọc được: hai đầu cùng vị trí và cùng hướng."""
    wavy = [(24 + 11 * math.sin(2 * math.pi * y / 160), y) for y in range(-40, 201, 10)]
    return [dragon_body(wavy, 11, False, True)]


# ---------- Ảnh mẫu ----------
def wide(items):
    return group(items, 0, 0, W / 390)


def photo_1(couple):
    """Cô dâu chú rể áo dài trước vầng nhật, rồng phượng hai bên."""
    return [f"<defs>{DEFS}</defs>", lacquer(W, H), wide([cloud(350, 60, .66, "url(#mint)", -1), cloud(44, 48, .6, "url(#pearl)"), sun(198, 190, 78), dragon(), bird(312, 284, .69)]), ellipse(400, 985, 300, 30, NIGHT, 'opacity=".5" filter="url(#lift)"'), group([couple], -112, 150, 2.5), wide([bank(462, 390, 500, "", False)])]


def photo_2():
    """Đôi nhẫn đặt trên đĩa pháp lam."""
    ring = lambda x, y, r: circle(x, y, r, "none", 'stroke="#7A5118" stroke-width="22"') + circle(x, y - 2, r, "none", 'stroke="url(#gold)" stroke-width="17"')
    gem = group([path("M-34 -10L-18 -32H18L34 -10L0 30Z", "url(#mint)"), path("M-34 -10H34L0 30ZM-18 -32L-10 -10L0 30L10 -10L18 -32", stroke="url(#gold)", width=2.5)], 486, 378, 1.3)
    petals = "".join(f'<g transform="rotate({a})">' + feather([(0, -262), (0, -300), (0, -352)], 40, "url(#jade)" if i % 2 else "url(#fire)", "url(#mint)" if i % 2 else "url(#pearl)", 2, 5) + "</g>" for i, a in enumerate(range(0, 360, 20)))
    return [f"<defs>{DEFS}</defs>", lacquer(W, H), ellipse(400, 880, 330, 50, NIGHT, 'opacity=".6" filter="url(#lift)"'), circle(400, 500, 372, "url(#gold)"), circle(400, 500, 364, DEEP), group([petals], 400, 500), sun(400, 500, 262, False), ring(330, 520, 108), ring(486, 520, 108), gem, wide([cloud(44, 448, .9), cloud(346, 452, .9, "url(#pearl)", -1)])]


def photo_3():
    """Bình pháp lam cắm mẫu đơn."""
    bloom = lambda x, y, r: group([*[ellipse(0, -r * .62, r * .46, r * .5, c, f'stroke="url(#gold)" stroke-width="2.5" transform="rotate({a + t}) scale({k})"') for k, c, t in ((1, "#C42337", 0), (.74, "#E2483F", 22), (.5, "#F58B68", 0)) for a in range(0, 360, 45)], circle(0, 0, r * .17, "url(#gold)")], x, y)
    green = "".join(feather([(400, 470), (400 + math.cos(math.radians(a)) * 160, 400 + math.sin(math.radians(a)) * 160), (400 + math.cos(math.radians(a)) * 300, 400 + math.sin(math.radians(a)) * 270)], 46, "url(#teal)" if i % 2 else "url(#jade)", None, 2, 8) for i, a in enumerate(range(-176, 1, 22)))
    vase = "M330 500H470C466 540 462 560 500 600C560 664 566 760 510 850C496 876 490 890 492 906H308C310 890 304 876 290 850C234 760 240 664 300 600C338 560 334 540 330 500Z"
    scales = "".join(f"M{x - 20 + (j % 2) * 20} {590 + j * 24}a20 20 0 0 0 40 0" for j in range(12) for x in range(220, 600, 40))
    return [f'<defs>{DEFS}<clipPath id="vase"><path d="{vase}"/></clipPath></defs>', lacquer(W, H), circle(400, 360, 420, "url(#halo)"), ellipse(400, 912, 220, 26, NIGHT, 'opacity=".6" filter="url(#lift)"'), green, *[bloom(*b) for b in ((262, 330, 96), (540, 330, 96), (400, 220, 104), (320, 452, 84), (484, 452, 84), (400, 372, 112))],
            path(vase, "url(#teal)"), f'<g clip-path="url(#vase)">' + path(scales, stroke=WIRE, width=2.4, extra='opacity=".7"') + rect(220, 556, 360, 20, "url(#fire)") + rect(220, 856, 360, 60, "url(#fire)") + path("M500 600C560 664 566 760 510 850L492 906H440C520 800 520 680 450 600Z", NIGHT, extra='opacity=".25"') + "</g>", path(vase, stroke="url(#gold)", width=6), path("M322 500H478", stroke="url(#gold)", width=14), path("M300 906H500", stroke="url(#gold)", width=14), sun(400, 720, 78), wide([cloud(40, 458, .84), cloud(352, 462, .84, "url(#mint)", -1)])]


def enamel_scenes(red_couple):
    return {"long-phung": (lambda: photo_1(red_couple), photo_2, photo_3)}
