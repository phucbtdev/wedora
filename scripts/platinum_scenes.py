"""Tranh của mẫu Bạch Kim: các lớp trắng uốn lượn xếp sâu dần vào trong, hoa rum và vòng bạch kim.

Mỗi lớp là một tấm trắng khoét lỗ tròn méo; lỗ xoay lệch dần theo độ sâu nên cả tranh như một đường hầm ánh sáng.
"""
import math

from drawing import H, W, circle, ellipse, group, n, path, recolor, rect
from orchid_scenes import BLACK_TIE
from plume_scenes import smooth

INK, MIST, STEEL = "#1D2228", "#E6E9ED", "#8B939D"


def stops(*items):
    return "".join(f'<stop offset="{o}" stop-color="{c}"' + (f' stop-opacity="{a[0]}"' if a else "") + "/>" for o, c, *a in items)


DEFS = "".join([
    f'<linearGradient id="metal" x2="1" y2="1">{stops((0, "#7F8791"), (.2, "#F7F9FB"), (.4, "#A3ABB5"), (.6, "#FFFFFF"), (.8, "#8E96A0"), (1, "#DDE2E7"))}</linearGradient>',
    f'<linearGradient id="sheet" x2=".7" y2="1">{stops((0, "#FFFFFF"), (.55, "#FBFCFD"), (1, "#ECEFF3"))}</linearGradient>',
    f'<linearGradient id="spathe" x2="1" y2=".5">{stops((0, "#DDE2E3"), (.3, "#FFFFFF"), (.7, "#FDFDFB"), (1, "#D9DEDF"))}</linearGradient>',
    f'<linearGradient id="back" x2="0" y2="1">{stops((0, "#FFFFFF"), (.5, "#F3F4F0"), (1, "#C9D2BE"))}</linearGradient>',
    f'<linearGradient id="throat" x2="0" y2="1">{stops((0, "#D4D9CF", .2), (1, "#7F8F68"))}</linearGradient>',
    f'<linearGradient id="stem">{stops((0, "#5E7A4E"), (.4, "#A9C48E"), (1, "#4D6941"))}</linearGradient>',
    f'<linearGradient id="spadix" x2="1">{stops((0, "#D9A63A"), (.5, "#FBE08A"), (1, "#C28B22"))}</linearGradient>',
    f'<radialGradient id="light">{stops((0, "#FFFFFF"), (.5, "#FFFAF0", .95), (1, "#FFEFD8", 0))}</radialGradient>',
    '<filter id="deep" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="5" dy="9" stdDeviation="8" flood-color="#3C4654" flood-opacity=".38"/></filter>',
    '<filter id="near" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="3" dy="6" stdDeviation="5" flood-color="#3C4654" flood-opacity=".28"/></filter>',
    '<filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9"/></filter>',
])


def hole(x, y, r, k, tall=1.18):
    """Lỗ tròn méo của lớp thứ k; k tăng thì hình xoay đi một chút."""
    pts = []
    for i in range(18):
        a = 2 * math.pi * i / 18
        q = r * (1 + .1 * math.sin(2 * a + k * .42 + .6) + .055 * math.sin(3 * a - k * .6) + .02 * math.sin(5 * a + k))
        pts.append((x + math.cos(a) * q, y + math.sin(a) * q * tall))
    # Đường cong khép kín nên điểm đầu cũng phải trơn, khác với `smooth`.
    d, size = f"M{n(pts[0][0])} {n(pts[0][1])}", len(pts)
    for i in range(size):
        (ax, ay), (bx, by), (cx, cy), (ex, ey) = (pts[(i + j) % size] for j in (-1, 0, 1, 2))
        d += f"C{n(bx + (cx - ax) / 6)} {n(by + (cy - ay) / 6)} {n(cx - (ex - bx) / 6)} {n(cy - (ey - by) / 6)} {n(cx)} {n(cy)}"
    return d + "Z"


def tunnel(x, y, radii, w, h, tall=1.18, rims=(1, 4)):
    """Xếp các lớp từ trong ra ngoài. Lớp trong xám lạnh hơn để ra chiều sâu; `rims` là các lớp có mép bạch kim."""
    out = []
    for k, r in reversed(list(enumerate(radii))):
        d = f"M-60 -60H{w + 60}V{h + 60}H-60Z" + hole(x, y, r, k, tall)
        tone = ("url(#sheet)", "#F8FAFB", "#F1F4F7", "#E9EDF2", "#E0E6EC", "#D6DEE6", "#CBD5DF", "#C0CBD7")[min(k, 7)]
        out.append(path(d, tone, extra='fill-rule="evenodd" filter="url(#deep)"') + path(hole(x, y, r, k, tall), stroke="url(#metal)" if k in rims else "#FFFFFF", width=2.6 if k in rims else 1.4))
    return "".join(out)


def calla(x, y, s, turn, flip=1, stem=None):
    """Hoa rum: lá mo cuộn thành phễu, gốc hoa ở gốc toạ độ, hoa hướng lên. `stem` là các điểm của cuống tính từ gốc hoa."""
    body = "".join([
        path("M0 2C-34 -28 -56 -72 -42 -112C-32 -140 4 -146 30 -184C34 -150 66 -126 60 -86C54 -46 28 -18 0 2Z", "url(#back)", "#C3CAD1", .8),
        path("M-38 -100C-30 -120 -8 -128 14 -126C36 -124 52 -108 56 -88C46 -56 20 -34 4 -16C-16 -36 -34 -66 -38 -100Z", "url(#throat)", extra='opacity=".8"'),
        path("M28 -176C24 -150 20 -136 14 -124M34 -150C42 -132 50 -120 54 -100M-36 -116C-26 -130 -8 -138 8 -148", stroke="#CBD2D4", width=1),
        path("M6 -34C4 -62 6 -88 12 -112", stroke="url(#spadix)", width=11), path("M4 -40C3 -64 5 -86 10 -108", stroke="#FFF2BD", width=2.4, extra='stroke-dasharray=".5 4"'),
        path("M0 2C-34 -28 -60 -72 -42 -112C-40 -78 -12 -50 16 -56C36 -60 52 -72 60 -92C62 -46 30 -18 0 2Z", "url(#spathe)", "#C3CAD1", .8),
        path("M-42 -112C-40 -78 -12 -50 16 -56C36 -60 52 -72 60 -92", stroke="#FFFFFF", width=4), path("M-42 -110C-39 -75 -11 -47 17 -53C37 -57 53 -69 60 -89", stroke="url(#metal)", width=1.5),
        path("M-34 -68C-24 -42 -12 -22 0 -6M-14 -48C-10 -32 -4 -18 2 -8M22 -50C18 -34 12 -20 4 -8M44 -60C36 -40 22 -20 6 -6", stroke="#D3D9DD", width=1),
    ])
    stalk = path(stem, stroke="#3F5A35", width=10) + path(stem, stroke="url(#stem)" if "L" not in stem else "#8DAB74", width=7.5) + path(stem, stroke="#D5E4C2", width=1.4) if stem else ""
    return f'<g transform="translate({n(x)} {n(y)})" filter="url(#near)">{stalk}<g transform="rotate({turn}) scale({s * flip:.3f} {s:.3f})">{body}</g></g>'


def halo(x, y, r, w=5):
    """Vòng bạch kim mảnh, có bóng đổ."""
    return circle(x, y, r, "none", f'stroke="url(#metal)" stroke-width="{w}" filter="url(#near)"') + circle(x, y, r - w * .1, "none", 'stroke="#FFFFFF" stroke-width="1" opacity=".8"')


def bouquet():
    """Ba bông rum vươn lên từ góc dưới phải, chừa trống giữa vòng."""
    return "".join([
        calla(306, 286, .9, 22, 1, "M0 0C12 60 44 110 110 160"), calla(168, 360, .84, -30, -1, "M0 0C44 46 130 86 250 92"), calla(246, 366, 1.12, -5, 1, "M0 0C18 40 76 70 170 88"),
    ])


RADII = (200, 181, 162, 144, 127, 111, 96)


def scene():
    return "".join([rect(0, 0, 390, 700, "#C7D1DC"), circle(188, 206, 150, "url(#light)"), tunnel(192, 208, RADII, 390, 700), halo(190, 206, 124), bouquet()])


def sweep(k, base):
    """Mép của một lớp sóng lớn, quét từ trái thấp sang phải cao."""
    pts = [(x, base + 26 * math.sin(x / 390 * math.pi * 1.25 + .5 + k * .32) - x * .07 + k * 2) for x in range(-30, 431, 46)]
    return pts


def waves():
    """Mép dưới của ảnh cưới: bốn lớp trắng uốn lượn chồng nhau."""
    out = []
    for k, base in ((3, 404), (2, 418), (1, 434), (0, 452)):
        pts = sweep(k, base)
        line = f"M{n(pts[0][0])} {n(pts[0][1])}" + smooth(pts)
        out.append(path(line + "V760H-30Z", ("#FFFFFF", "#F8FAFB", "#F0F3F6", "#E6EBF0")[k], extra='filter="url(#up)"') + path(line, stroke="url(#metal)" if k in (0, 3) else "#FFFFFF", width=2.4 if k in (0, 3) else 1.2))
    return "".join(out)


UP = '<filter id="up" x="-10%" y="-20%" width="120%" height="140%"><feDropShadow dx="0" dy="-5" stdDeviation="6" flood-color="#3C4654" flood-opacity=".3"/></filter>'
SPRIG = lambda: calla(336, 408, .62, 10, 1, "M0 0C4 20 26 40 74 52") + calla(286, 430, .52, -22, -1, "M0 0C14 16 54 34 124 40")


def defs(extra=""):
    return f"<defs>{DEFS}{extra}</defs>"


# ---------- Ảnh mẫu ----------
def room(x, y, radii, tall=1.18):
    return rect(0, 0, W, H, "#D3DBE3") + circle(x, y, radii[-1] * 1.7, "url(#light)") + tunnel(x, y, radii, W, H, tall)


def photo_1(couple):
    """Đôi uyên ương đứng trong đường hầm trắng, vòng bạch kim phía sau."""
    return [defs(), room(400, 520, (430, 394, 360, 328, 298, 270), 1.24), halo(400, 430, 236, 9), ellipse(400, 902, 200, 18, "#3C4654", 'opacity=".4" filter="url(#soft)"'), couple, group([calla(150, 150, .95, 8, 1, "M0 0C-6 60 -30 130 -80 220"), calla(70, 190, .8, -18, -1, "M0 0C0 40 -20 110 -60 180")], -30, 560, 1.35), group([calla(0, 0, .95, -10, -1, "M0 0C10 60 30 130 90 220"), calla(74, 50, .76, 16, 1, "M0 0C6 40 20 90 50 170")], 650, 770, 1.35)]


def photo_2():
    """Đôi nhẫn bạch kim đính kim cương trên bệ trắng."""
    def ring(x, y, r, t):
        return f'<g transform="rotate({t} {x} {y})">' + circle(x, y, r, "none", 'stroke="#5F6770" stroke-width="27"') + circle(x, y, r, "none", 'stroke="url(#metal)" stroke-width="23"') + circle(x, y, r + 5, "none", 'stroke="#FFFFFF" stroke-width="2" opacity=".8"') + "</g>"
    gem = group([path("M-44 -12L-24 -42H24L44 -12L0 42Z", "#F4FAFF", "url(#metal)", 3), path("M-44 -12L-24 -42L-13 -12Z", "#C9DDF0"), path("M-13 -12L0 -42L13 -12Z", "#FFFFFF"), path("M13 -12L24 -42L44 -12Z", "#DCE8F6"), path("M-44 -12L0 42L-13 -12Z", "#E6DDF4"), path("M-13 -12H13L0 42Z", "#F8FCFF"), path("M13 -12L0 42L44 -12Z", "#B9CFE6"), path("M-44 -12H44M-24 -42L-13 -12L0 42L13 -12L24 -42M0 -42L-13 -12M0 -42L13 -12", stroke="#8FA3B8", width=1.3)], 472, 352, 1.45, 8)
    star = lambda x, y, s: path(f"M{x} {y - s}Q{x} {y} {x + s} {y}Q{x} {y} {x} {y + s}Q{x} {y} {x - s} {y}Q{x} {y} {x} {y - s}Z", "#FFFFFF")
    return [defs(), room(400, 470, (420, 384, 350, 318, 288), 1.1), ellipse(400, 826, 262, 42, "#3C4654", 'opacity=".4" filter="url(#soft)"'), path("M130 772V842A270 46 0 0 0 670 842V772Z", "url(#sheet)", "#C9D0D8", 1.5), ellipse(400, 772, 270, 46, "#FFFFFF", 'stroke="url(#metal)" stroke-width="5"'), ellipse(390, 768, 170, 20, "#3C4654", 'opacity=".3" filter="url(#soft)"'), ring(316, 626, 128, 0), ring(478, 586, 142, 8), group([gem], 24, 62), star(560, 340, 34), star(430, 300, 18), group([calla(0, 0, 1, 24, 1, "M0 0C-20 40 -70 90 -190 140")], 196, 800, 1.3)]


def photo_3():
    """Bình hoa rum dáng hiện đại."""
    vase = "M330 640C250 690 236 800 300 880C330 910 470 910 500 880C564 800 550 690 470 640C452 628 452 604 460 590H340C348 604 348 628 330 640Z"
    stems = [(400, 250, 1.35, 2, 1, "M0 0C6 120 4 240 0 350"), (270, 330, 1.2, -24, -1, "M0 0C40 80 100 180 116 270"), (530, 320, 1.2, 22, 1, "M0 0C-36 80 -92 180 -112 280"), (340, 440, 1.1, -10, 1, "M0 0C20 50 40 110 48 160"), (474, 450, 1.1, 14, -1, "M0 0C-20 50 -44 100 -56 150")]
    return [defs(), room(400, 430, (440, 402, 366, 332, 300), 1.12), halo(400, 380, 270, 9), ellipse(400, 902, 210, 20, "#3C4654", 'opacity=".45" filter="url(#soft)"'), *[calla(*c) for c in stems], path(vase, "url(#sheet)", "#BFC7D0", 1.5, 'filter="url(#near)"'), path("M452 604C460 636 540 690 536 770C534 830 500 884 460 896C520 830 500 720 430 650Z", "#AEB8C3", extra='opacity=".35"'), path("M290 700C262 760 274 830 310 872", stroke="#FFFFFF", width=12, extra='opacity=".9"'), ellipse(400, 590, 60, 9, "#C9D1D9", 'stroke="url(#metal)" stroke-width="5"')]


def platinum_scenes(garden_couple):
    return {"bach-kim": (lambda: photo_1(recolor(garden_couple(), BLACK_TIE)), photo_2, photo_3)}


def layers():
    """Đường nét của từng lớp cho màn mở thiệp, từ trong ra ngoài; tấm nào cũng rộng quá màn hình."""
    return [f"M-3000 -3000H3400V4000H-3000Z{hole(195, 222, r, k)}" for k, r in reversed(list(enumerate((190, 171, 152, 134, 116, 99))))]
