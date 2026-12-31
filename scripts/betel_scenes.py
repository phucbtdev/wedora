"""Tranh của mẫu Trầu Cau: mặt trống đồng, buồng cau, lá trầu và mâm quả sơn son.

Hình lặp nhiều (quả cau, lá trầu, chim Lạc) chỉ vẽ một lần rồi dùng lại bằng <use>.
"""
import math

from drawing import H, W, circle, double_joy, ellipse, glow, group, n, path, recolor, rect, shade

PAPER, CREAM, SAND, GOLD, GOLD_DEEP, GOLD_LIGHT = "#FBF5E8", "#F4E8CF", "#E6D3AE", "#C39A4A", "#8A6526", "#F0D79A"
SON, SON_DARK, SON_LIGHT, THEN = "#A8281C", "#75160F", "#CF4A36", "#2B1512"
LEAF, LEAF_DARK, LEAF_LIGHT = "#4F7F3C", "#2C5429", "#8DB463"
HEART = "M0 -28C-9 -47 -46 -50 -50 -14C-53 18 -20 44 0 72C20 44 53 18 50 -14C46 -50 9 -47 0 -28Z"
VEINS = "M0 -30Q-3 20 0 68M0 -22C-18 -30 -34 -22 -42 -6M0 -14C-20 -14 -34 2 -38 18M0 -2C-14 4 -22 20 -24 36M0 -22C18 -30 34 -22 42 -6M0 -14C20 -14 34 2 38 18M0 -2C14 4 22 20 24 36"


def use(name, x, y, scale=1, turn=0, flip=1):
    return f'<use href="#{name}" transform="translate({n(x)} {n(y)}) rotate({n(turn)}) scale({scale * flip:.3f} {scale:.3f})"/>'


def leaf_symbol(name, light, mid, dark):
    return "".join([
        f'<linearGradient id="{name}-fill" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{light}"/><stop offset=".5" stop-color="{mid}"/><stop offset="1" stop-color="{dark}"/></linearGradient>',
        f'<g id="{name}">', path("M0 -28Q4 -48 -2 -62", stroke=dark, width=4), path(HEART, f"url(#{name}-fill)", dark, 1), path("M0 -28C9 -47 46 -50 50 -14C53 18 20 44 0 72Q3 20 0 -28Z", dark, extra='opacity=".22"'), path(VEINS, stroke=light, width=1.5, extra='opacity=".75"'), "</g>",
    ])


# Chim Lạc bay ngang, mỏ dài hướng sang phải
BIRD = "M46 -1L20 -5C14 -10 6 -9 2 -5L-8 -4C-14 -14 -22 -22 -34 -26C-30 -16 -26 -10 -20 -4L-46 -2L-24 2L-44 8L-18 5C-22 12 -24 18 -34 24C-20 22 -12 14 -6 6L8 5C14 5 18 2 21 0ZM10 -8C4 -14 -4 -16 -12 -15C-6 -12 -2 -9 2 -6Z"
DRUM_DEFS = "".join([
    f'<path id="lac" d="{BIRD}"/>',
    f'<linearGradient id="gilt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{GOLD_LIGHT}"/><stop offset=".3" stop-color="{GOLD}"/><stop offset=".55" stop-color="#E9CC87"/><stop offset="1" stop-color="#A87E34"/></linearGradient>',
])
DEFS = "".join([
    leaf_symbol("betel", LEAF_LIGHT, LEAF, LEAF_DARK), leaf_symbol("betel2", "#A9C878", "#6B9A4A", "#3E6B33"),
    '<radialGradient id="nut" cx=".35" cy=".45" r=".75"><stop offset="0" stop-color="#C9DC8B"/><stop offset=".45" stop-color="#86AE55"/><stop offset="1" stop-color="#3F6A33"/></radialGradient>',
    '<g id="areca">', ellipse(0, 24, 14, 20, "url(#nut)", 'stroke="#3A6230" stroke-width=".8"'), path("M-9 9C-11 2 -5 -2 0 -2S11 2 9 9C5 13 3 9 0 13C-3 9 -5 13 -9 9Z", "#D9C27A", "#8F7434", .8), path("M-7 20Q-9 28 -5 35", stroke="#F1F6CF", width=2.4, extra='opacity=".7"'), circle(0, 44, 1.6, "#5E4A22"), "</g>",
    DRUM_DEFS,
    f'<linearGradient id="son" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="{SON_DARK}"/><stop offset=".3" stop-color="{SON_LIGHT}"/><stop offset=".6" stop-color="{SON}"/><stop offset="1" stop-color="{SON_DARK}"/></linearGradient>',
])


def drum(x, y, r, color="url(#gilt)", birds=14, width=1.4):
    """Mặt trống đồng Đông Sơn, bán kính r: ngôi sao mười bốn cánh, vành răng cưa, vòng tròn chấm và đàn chim Lạc."""
    at = lambda radius, a: (radius * math.sin(math.radians(a)), -radius * math.cos(math.radians(a)))
    star = "M" + "L".join(f"{n(px)} {n(py)}" for i in range(28) for px, py in [at(r * (.25 if i % 2 == 0 else .09), i * 180 / 14)]) + "Z"
    rings = "".join(circle(0, 0, r * k, "none", f'stroke="{color}" stroke-width="{n(width * w)}"') for k, w in ((.28, 1), (.31, .6), (.39, .6), (.42, 1), (.5, .6), (.53, 1), (.79, 1), (.82, .6), (.9, .6), (.93, 1), (1, 1.8)))
    teeth = lambda r0, r1, count: "".join(f"M{n(a[0])} {n(a[1])}L{n(b[0])} {n(b[1])}L{n(c[0])} {n(c[1])}Z" for i in range(count) for a, b, c in [(at(r0, i * 360 / count), at(r1, (i + .5) * 360 / count), at(r0, (i + 1) * 360 / count))])
    dots = "".join(circle(*at(r * .46, i * 10), r * .021, "none", f'stroke="{color}" stroke-width="{n(width * .7)}"') + circle(*at(r * .46, i * 10), r * .007, color) for i in range(36))
    flock = "".join(use("lac", *at(r * .66, i * 360 / birds), r * .0031, i * 360 / birds) for i in range(birds))
    return group([path(star, color), rings, path(teeth(r * .32, r * .38, 48), color), dots, f'<g fill="{color}">{flock}</g>', path(teeth(r * .83, r * .89, 90), color)], x, y)


def bunch(x, y, s, rows=(2, 4, 5, 6, 5, 4, 3, 1), tag=True):
    """Buồng cau treo, cuống ở trên; dán chữ hỷ đỏ như lễ ăn hỏi."""
    strands, nuts = [], []
    for r, count in enumerate(rows):
        for i in range(count):
            px = (i - (count - 1) / 2) * 25 + (3 if r % 2 else -3)
            py = 30 + r * 25 + abs(i - (count - 1) / 2) ** 2 * -1.6
            strands.append(path(f"M0 -14Q{n(px * .9)} {n(py * .25)} {n(px)} {n(py)}", stroke="#A9B765", width=2.6))
            nuts.append(use("areca", px, py, .98, -px * .16))
    label = [circle(0, 132, 27, SON, f'stroke="{GOLD_LIGHT}" stroke-width="1.6"'), double_joy(0, 132, .4, GOLD_LIGHT, 5.5)] if tag else []
    return group([*strands, path("M-6 -74C-4 -40 -6 -20 0 -6C6 -20 6 -40 7 -74Z", "#8FA552", "#5E7434", 1.2), *nuts, *label], x, y, s)


def spray(x, y, s, turns, second=True):
    """Nhiều lá trầu xoè từ một điểm."""
    return group([f'<g transform="rotate({t})">{use("betel2" if second and i % 2 else "betel", 0, 62 + 6 * (i % 2), 1)}</g>' for i, t in enumerate(turns)], x, y, s)


def casket(x, y, w, h, lid=True):
    """Quả sơn son thếp vàng: thân tròn, nắp vòm có núm."""
    e = w * .13
    body = path(f"M{n(-w / 2)} 0V{n(h)}A{n(w / 2)} {n(e)} 0 0 0 {n(w / 2)} {n(h)}V0Z", "url(#son)", GOLD_DEEP, 2)
    bands = "".join(path(f"M{n(-w / 2)} {n(h * k)}A{n(w / 2)} {n(e)} 0 0 0 {n(w / 2)} {n(h * k)}", stroke="url(#gilt)", width=t) for k, t in ((.12, 5), (.9, 9)))
    motif = "".join(use("lac", math.sin(math.radians(a)) * w * .47, h * .52 + math.cos(math.radians(a)) * e, w * .0024 * max(.45, math.cos(math.radians(a)))) for a in (-52, 0, 52))
    top = [path(f"M{n(-w * .53)} 0C{n(-w * .5)} {n(-h * .62)} {n(-w * .16)} {n(-h * .72)} 0 {n(-h * .74)}S{n(w * .5)} {n(-h * .62)} {n(w * .53)} 0A{n(w * .53)} {n(e)} 0 0 1 {n(-w * .53)} 0Z", "url(#son)", GOLD_DEEP, 2), path(f"M{n(-w * .53)} 0A{n(w * .53)} {n(e)} 0 0 0 {n(w * .53)} 0", stroke="url(#gilt)", width=9),
           path(f"M{n(-w * .4)} {n(-h * .36)}A{n(w * .4)} {n(e * .8)} 0 0 0 {n(w * .4)} {n(-h * .36)}", stroke="url(#gilt)", width=4), ellipse(0, -h * .76, w * .1, w * .04, "url(#gilt)", f'stroke="{GOLD_DEEP}" stroke-width="1.5"'), circle(0, -h * .9, w * .06, "url(#gilt)", f'stroke="{GOLD_DEEP}" stroke-width="1.5"')] if lid else [ellipse(0, 0, w / 2, e, SON_DARK, f'stroke="{GOLD}" stroke-width="5"')]
    return group([body, bands, f'<g fill="url(#gilt)">{motif}</g>', *top], x, y)


# ---------- Ảnh mẫu ----------
def photo_1(couple):
    return [
        f'<defs>{DEFS}{glow("light", "#FFFFFF", .9)}{shade("wall", "#FBF3E0", "#EAD8B2")}</defs>', rect(0, 0, W, H, "url(#wall)"), circle(400, 470, 440, "url(#light)"), drum(400, 470, 352, "url(#gilt)", 14, 3),
        couple, *[group([spray(0, -24, 1.0, (-62, 62, -24, 24)), bunch(0, 0, 1.05)], x, 66, 1.05) for x in (112, 688)], rect(0, 0, W, 22, THEN), rect(0, 20, W, 8, "url(#gilt)"),
    ]


def photo_2():
    """Mâm quả ngày ăn hỏi."""
    return [
        f'<defs>{DEFS}{glow("light", "#FFFFFF", .95)}{shade("wall", "#FBF3E0", "#EAD8B2")}{shade("cloth", "#B93324", "#7E1A12")}</defs>', rect(0, 0, W, H, "url(#wall)"), circle(400, 380, 420, "url(#light)"), drum(400, 330, 290, "url(#gilt)", 14, 2.6),
        path("M0 700Q400 660 800 700V1000H0Z", "url(#cloth)"), path("M0 700Q400 660 800 700", stroke="url(#gilt)", width=12), *[path(f"M{x} {730 + abs(x - 400) * .02}Q{x + d} 870 {x + d * 1.4} 1000", stroke=SON_DARK, width=7, extra='opacity=".4"') for x, d in ((90, -30), (230, 16), (330, -10), (470, 14), (590, -14), (710, 28))],
        *[ellipse(x, y, r, r * .16, "#4A0D08", 'opacity=".35"') for x, y, r in ((400, 662, 190), (180, 832, 170), (620, 832, 170))],
        casket(400, 516, 300, 130), casket(180, 700, 270, 118), casket(620, 700, 270, 118), spray(400, 852, 1.15, (-98, 98, -58, 58, -20, 20)), bunch(400, 800, .92, (1, 3, 4, 4, 3, 2), False),
    ]


def quid(x, y, s, turn=0):
    """Miếng trầu têm cánh phượng."""
    return group([path("M0 50C-34 40 -48 4 -40 -30C-20 -22 -8 -8 0 6C8 -8 20 -22 40 -30C48 4 34 40 0 50Z", "url(#betel-fill)", LEAF_DARK, 1.4), path("M-40 -30C-52 -46 -50 -64 -34 -78C-34 -56 -22 -36 0 6C22 -36 34 -56 34 -78C50 -64 52 -46 40 -30C30 -8 14 6 0 24C-14 6 -30 -8 -40 -30Z", "url(#betel2-fill)", LEAF_DARK, 1.2), path("M-31 -58L-22 -44M-37 -46L-27 -34M31 -58L22 -44M37 -46L27 -34", stroke=LEAF_DARK, width=1.6), path("M-15 28Q0 36 15 28L12 42Q0 48 -12 42Z", SON, GOLD, 1.4), circle(0, 14, 5, "#F6E7B8", f'stroke="{GOLD_DEEP}" stroke-width="1"')], x, y, s, turn)


def photo_3():
    """Khay trầu têm cánh phượng và bình vôi."""
    half = lambda x, y, t: group([ellipse(0, 0, 25, 31, "#6F9A49", 'stroke="#3A6230" stroke-width="2"'), ellipse(0, 0, 19, 24, "#F4E6C2"), ellipse(0, 2, 11, 14, "#B5673F"), path("M-6 -2Q0 6 6 -2M-5 6Q0 12 5 6", stroke="#F4E6C2", width=1.8)], x, y, 1, t)
    pot = [ellipse(0, 122, 118, 18, THEN, 'opacity=".25"'), path("M-86 -52C-96 -196 96 -196 86 -52", stroke="#DDE3DA", width=22), path("M-86 -52C-96 -196 96 -196 86 -52", stroke="#FFFFFF", width=9), path("M0 -96C74 -96 116 -44 112 18C108 78 66 120 0 120S-108 78 -112 18C-116 -44 -74 -96 0 -96Z", "url(#china)", "#8FA3AE", 2), circle(34, -46, 21, "#4B3A34", 'stroke="#FFFFFF" stroke-width="9"'),
           *[path(d, stroke="#2F5D88", width=4) for d in ("M-70 34C-50 0 -22 0 -10 28S38 62 66 26", "M-88 74Q0 104 88 74")], use("lac", -38, -26, .8), path("M-30 30q-10 -18 4 -26M8 42q16 -14 26 2", stroke="#2F5D88", width=3)]
    return [
        f'<defs>{DEFS}{glow("light", "#FFFFFF", .95)}{shade("wall", "#FBF3E0", "#EAD8B2")}<linearGradient id="china"><stop offset="0" stop-color="#C9D5D6"/><stop offset=".35" stop-color="#FFFFFF"/><stop offset="1" stop-color="#C3D0D3"/></linearGradient></defs>', rect(0, 0, W, H, "url(#wall)"), drum(400, 60, 380, "url(#gilt)", 14, 2.6), circle(400, 520, 420, "url(#light)"),
        ellipse(400, 760, 368, 176, THEN, 'opacity=".25"'), ellipse(400, 736, 366, 172, SON_DARK), ellipse(400, 722, 366, 172, "url(#son)", 'stroke="url(#gilt)" stroke-width="10"'), ellipse(400, 726, 316, 140, THEN), ellipse(400, 726, 304, 132, "none", f'stroke="{GOLD}" stroke-width="2.5"'),
        f'<g fill="#2F5D88">{group(pot, 236, 560, .98)}</g>', spray(566, 560, 1.0, (-104, 104, -60, 60, 0)), *[quid(x, y, s, t) for x, y, s, t in ((468, 680, .95, -14), (568, 668, .95, 4), (420, 780, 1.05, -8), (530, 784, 1.1, 6), (632, 758, 1, 16))], half(300, 792, -20), half(246, 754, 16), half(350, 834, 34),
        bunch(690, 60, .9, (1, 3, 4, 4, 3, 2), False), spray(690, 40, .8, (-70, 70, -30, 30)),
    ]


# Áo dài của mẫu Song Hỷ đổi sang xanh cổ vịt và đỏ son, bó hoa đổi thành sen hồng
AO_DAI = {"#4D0910": "#23504C", "#35060B": "#173936", "#6B1018": "#2F6660", "#A5161D": "#EBA3AE", "#FFF1DC": "#B8301F", "#F3D3AE": "#8C1D14"}


def betel_scenes(song_hy_couple):
    return {"trau-cau": (lambda: photo_1(group([recolor(song_hy_couple(), AO_DAI)], -4, 212, 2.07)), photo_2, photo_3)}
