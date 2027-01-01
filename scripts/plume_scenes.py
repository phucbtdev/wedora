"""Tranh của mẫu Phụng Vũ: một con phượng thếp vàng, đuôi là vài dải lông dài uốn theo một đường cong.

Mẫu này cố ý ít nét: mỗi chiếc lông chỉ là một dải thuôn hai đầu, không có vảy hay tia lông. Dáng bay phải tự nói lên tất cả.
"""
import math

from drawing import H, W, circle, ellipse, group, n, path, rect

WINE, VELVET, NIGHT, IVORY = "#4A0813", "#6E1020", "#2C040A", "#F7EFE4"
GOLD, GOLD_LIGHT, SHADOW = "#D2A351", "#FBEBC2", "#5E3408"


def linear(name, stops, box="x2='1' y2='1'"):
    return f"<linearGradient id='{name}' {box}>" + "".join(f"<stop offset='{o}' stop-color='{c}'/>" for o, c in stops) + "</linearGradient>"


DEFS = "".join([
    linear("foil", ((0, "#A97A33"), (.22, "#F3D693"), (.45, "#C3913F"), (.68, "#FBEBC2"), (1, "#B98736"))),
    linear("foil2", ((0, "#F6DEA0"), (.5, "#B98638"), (1, "#F0D08A"))),
    linear("dim", ((0, "#8F6328"), (.5, "#C79849"), (1, "#7C5320"))),
    '<filter id="blur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="7"/></filter>',
])


def along(points, steps=18):
    """Điểm và hướng dọc theo đường cong mềm đi qua mọi điểm cho trước (Catmull-Rom)."""
    p = [points[0], *points, points[-1]]
    out = []
    for i in range(1, len(p) - 2):
        for k in range(steps + (i == len(p) - 3)):
            t = k / steps
            at, go = [], []
            for a, b, c, d in zip(p[i - 1], p[i], p[i + 1], p[i + 2]):
                at.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
                go.append(.5 * ((c - a) + 2 * (2 * a - 5 * b + 4 * c - d) * t + 3 * (3 * b - a - 3 * c + d) * t * t))
            size = math.hypot(*go) or 1
            out.append((*at, go[0] / size, go[1] / size))
    return out


def smooth(points):
    """Nối các điểm đã dày bằng đường bậc hai, gọn hơn hẳn so với đoạn thẳng mà không thấy góc."""
    mid = lambda a, b: f"{n((a[0] + b[0]) / 2)} {n((a[1] + b[1]) / 2)}"
    return "".join(f"Q{n(a[0])} {n(a[1])} {mid(a, b)}" for a, b in zip(points, points[1:])) + f"L{n(points[-1][0])} {n(points[-1][1])}"


def ribbon(points, width, fill="url(#foil)", peak=.5, root=.12, spine=True, steps=10):
    """Dải thuôn: hẹp ở gốc, rộng nhất ở `peak`, nhọn ở ngọn. Một nửa tối hơn để thấy sống lông."""
    pts = along(points, steps)
    left, right = [], []
    for k, (x, y, dx, dy) in enumerate(pts):
        t = k / (len(pts) - 1)
        w = width * (root + (1 - root) * math.sin(math.pi / 2 * min(1, t / peak)) if t < peak else math.cos(math.pi / 2 * (t - peak) / (1 - peak)) ** .8 if t < 1 else 0)
        left.append((x - dy * w, y + dx * w))
        right.append((x + dy * w, y - dx * w))
    line = [(x, y) for x, y, *_ in pts]
    start = lambda q: f"M{n(q[0][0])} {n(q[0][1])}"
    out = path(start(left) + smooth(left) + smooth(right[::-1]) + "Z", fill)
    if spine:
        out += path(start(left) + smooth(left) + smooth(line[::-1]) + "Z", SHADOW, extra='opacity=".42"')
    return out


def eye(x, y, r, turn=0):
    """Mắt lông công ở đầu đuôi."""
    drop = lambda s: f"M0 {n(-1.9 * s)}C{n(1.2 * s)} {n(-.9 * s)} {n(1.15 * s)} {n(.9 * s)} 0 {n(s)}C{n(-1.15 * s)} {n(.9 * s)} {n(-1.2 * s)} {n(-.9 * s)} 0 {n(-1.9 * s)}Z"
    return group([path(drop(r), "url(#foil2)"), path(drop(r * .66), VELVET), path(drop(r * .34), GOLD_LIGHT)], x, y, 1, turn)


def plume(points, width, r):
    """Dải đuôi dài có mắt ở ngọn."""
    x, y, dx, dy = along(points)[-1]
    return ribbon(points, width, peak=.62, steps=12) + eye(x, y, r, math.degrees(math.atan2(dy, dx)) + 90)


def wing(a0, a1, count, r0, r1, width, curl, fill="url(#foil)", x=0, y=0):
    """Cánh gồm vài chiếc lông lớn, mỗi chiếc uốn nhẹ về phía ngọn."""
    out = []
    for i in range(count):
        k = i / (count - 1)
        a, r = math.radians(a0 + (a1 - a0) * k), r0 + (r1 - r0) * k
        b, c = a - math.radians(curl), a + math.radians(curl * .25)
        out.append(ribbon([(x, y), (x + math.cos(b) * r * .5, y + math.sin(b) * r * .5), (x + math.cos(c) * r, y + math.sin(c) * r)], width * (.72 + .28 * k), fill, .6, .2))
    return "".join(out)


BODY = "M66 -106C57 -108 50 -101 50 -91C50 -76 50 -62 38 -46C24 -28 -6 -18 -22 8C-32 26 -38 44 -46 62C-22 56 10 44 32 18C50 -4 50 -28 58 -52C63 -66 73 -78 75 -91C76 -99 73 -104 66 -106Z"
SHADE = "M75 -91C73 -78 63 -66 58 -52C50 -28 50 -4 32 18C10 44 -22 56 -46 62C-20 46 6 32 22 8C38 -16 42 -36 51 -58C56 -70 66 -80 75 -91Z"


def phoenix(tails):
    """Phượng bay lên về bên phải; vai ở gốc toạ độ. Mỗi dải đuôi là (các điểm, bề rộng, cỡ mắt)."""
    crest = "".join(ribbon([(58, -102), (45 - k * 4, -122 + k * 5), (22 - k * 6, -132 + k * 15)], 2.8, "url(#foil2)", .6, .2, False) + circle(22 - k * 6, -132 + k * 15, 2.6, GOLD_LIGHT) for k in range(3))
    return "".join([
        wing(-36, 4, 5, 104, 138, 11, -18, "url(#dim)", 20, -12),
        *[plume([(-26, 34), *points], w, r) for points, w, r in tails],
        crest, path(BODY, "url(#foil)"), path(SHADE, SHADOW, extra='opacity=".38"'),
        wing(-176, -104, 7, 96, 178, 14, 20, "url(#foil)", 4, -6), wing(-196, -128, 5, 52, 84, 10, 18, "url(#foil2)", 8, -4),
        path("M73 -101C81 -102 89 -97 93 -88C87 -91 80 -92 74 -91Z", GOLD_LIGHT), path("M58 -95Q64 -100 70 -95Q64 -92 58 -95Z", NIGHT), path("M55 -97Q63 -104 72 -99", stroke=NIGHT, width=1, extra='opacity=".55"'),
    ])


def velvet_defs():
    return '<radialGradient id="velvet" cx=".62" cy=".2" r=".95"><stop offset="0" stop-color="#8C1A2C"/><stop offset=".42" stop-color="#5E0D1B"/><stop offset="1" stop-color="#38050E"/></radialGradient>'


def velvet(w, h):
    return rect(0, 0, w, h, "url(#velvet)")


def use(x, y, s, turn=0, flip=1, name="phoenix"):
    return f'<use href="#{name}" transform="translate({n(x)} {n(y)}) rotate({n(turn)}) scale({s * flip:.3f} {s:.3f})"/>'


# Đuôi vẽ một đường cong lớn: xuôi xuống trái, vòng sang phải rồi cuộn lên
SWEEP = [([(-96, 96), (-122, 186), (-50, 270), (76, 284), (176, 232)], 10, 10), ([(-112, 78), (-166, 176), (-104, 290), (40, 332), (160, 306)], 10, 10), ([(-76, 98), (-82, 170), (-10, 222), (86, 212), (150, 160)], 8.5, 8.5)]
# Đuôi xuôi dài ra khỏi mép trái; dải trên cùng cũng là đường cắt mép ảnh cưới
HEM = [(-100, 64), (-203, 92), (-350, 62), (-540, -46)]
TRAIL = [([(-104, 84), (-212, 124), (-366, 98), (-560, -4)], 8, 0), (HEM, 9, 0)]


def brim(x, y, s, w, h):
    """Phần nền dưới ảnh cưới, mép trên chạy đúng theo dải đuôi `HEM` của con phượng đặt ở (x, y)."""
    line = [(x + a * s, y + b * s) for a, b, *_ in along([(190, -56), (90, 2), (-26, 34), *HEM], 8)]
    return path(f"M{n(line[0][0])} {n(line[0][1])}" + smooth(line) + f"V{h}H{w + 40}Z", WINE)


def defs(tails=SWEEP):
    return DEFS + velvet_defs() + f'<g id="phoenix">{phoenix(tails)}</g>'


# ---------- Ảnh mẫu ----------
def photo_1(couple):
    """Cô dâu chú rể áo dài, phượng bay vòng phía sau."""
    return [f"<defs>{defs()}</defs>", velvet(W, H), use(430, 318, 1.72), group([couple], 62, 290, 1.72)]


def photo_2():
    """Trâm phượng đặt trên lụa ngà."""
    pin = "".join([ribbon([(-2, -40), (-40, 190), (-20, 400), (30, 560)], 9, "url(#foil)", .1, .6), use(18, -66, 1.06, 8, 1, "perched"), *[path(f"M{x} {y}V{y + h}", stroke=GOLD, width=2) + circle(x, y + h + 9, 9, "url(#pearl)") for x, y, h in ((-34, 6, 92), (-12, 18, 128), (12, 18, 104))]])
    short = phoenix([([(-70, 70), (-110, 110), (-160, 112)], 8, 8), ([(-62, 86), (-84, 140), (-132, 164)], 8, 8), ([(-76, 50), (-130, 62), (-176, 40)], 7, 7)])
    return [f'<defs>{DEFS}{velvet_defs()}<g id="perched">{short}</g><radialGradient id="pearl" cx=".35" cy=".3"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#D9C6AE"/></radialGradient><linearGradient id="silk" x2="1" y2="1"><stop offset="0" stop-color="#FFFBF4"/><stop offset="1" stop-color="#E6D5BD"/></linearGradient></defs>', rect(0, 0, W, H, "url(#silk)"), path("M0 640C220 560 520 700 800 560V1000H0Z", "url(#velvet)"), path("M0 640C220 560 520 700 800 560", stroke="url(#foil)", width=6), group([pin], 408, 372, 1.24, 16)]


def photo_3():
    """Bánh cưới ba tầng, một dải lông vàng quấn quanh."""
    tier = lambda y, w, h: rect(400 - w / 2, y, w, h, "url(#cake)", 8) + rect(400 - w / 2, y + h - 12, w, 12, "url(#foil)")
    return [f'<defs>{defs()}<linearGradient id="cake"><stop offset="0" stop-color="#E5D3BB"/><stop offset=".35" stop-color="#FFFCF6"/><stop offset="1" stop-color="#D9C3A6"/></linearGradient></defs>', velvet(W, H), rect(0, 850, W, 150, NIGHT, 0, 'opacity=".55"'), ellipse(400, 862, 260, 20, NIGHT, 'opacity=".6"'), rect(190, 838, 420, 18, "url(#foil)", 9), tier(640, 350, 198), tier(470, 252, 170), tier(330, 166, 140), plume([(640, 862), (500, 800), (262, 664), (400, 560), (510, 476), (404, 402), (330, 326), (420, 236), (470, 150)], 15, 19)]


def plume_scenes(red_couple):
    dress = {"#4D0910": "#D9BC84", "#35060B": "#B8955A", "#6B1018": "#EBD5A6", "#E9B44C": "#A97A33"}
    couple = red_couple
    for old, new in dress.items():
        couple = couple.replace(old, new)
    return {"phung-vu": (lambda: photo_1(couple), photo_2, photo_3)}
