"""Tranh của ba mẫu châu Âu: Cung Điện (rococo), Kính Màu (gothic) và Đêm Paris (art deco).

`europe_scenes` là ảnh mẫu cho album, chạy qua draw-sample-photos.py; các hình còn lại dùng cho bìa ở draw-covers.py.
"""
import math
import random

from drawing import H, W, circle, ellipse, flower, glow, group, leaf, n, path, recolor, rect, rose, shade


def polar(cx, cy, r, a):
    return cx + r * math.cos(math.radians(a)), cy + r * math.sin(math.radians(a))


def both(items):
    """Vẽ một nửa rồi lật sang nửa kia."""
    half = "".join(items)
    return f'{half}<g transform="scale(-1 1)">{half}</g>'


# ---------- Cung Điện ----------
SKY, SKY_LIGHT, IVORY, ROYAL, GOLD, GOLD_LIGHT, GOLD_DEEP, BLUSH, ROSE = "#C6DAE6", "#E3EEF3", "#FBF6EA", "#233F6B", "#C9A24F", "#F0D998", "#94702B", "#F3CDC8", "#D98C92"
GOLD_SHADE = '<linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F6E6B4"/><stop offset=".35" stop-color="#CDA652"/><stop offset=".6" stop-color="#F0D998"/><stop offset="1" stop-color="#A67E33"/></linearGradient>'


def scroll(x, y, s, turn=0, flip=1):
    """Dây lá cuốn mạ vàng, hướng sang phải."""
    d = "M0 0C26 -30 66 -30 82 -6C94 14 76 34 58 26C44 19 48 2 62 6"
    items = [path(d, stroke=GOLD_DEEP, width=9), path(d, stroke="url(#gold)", width=6), circle(62, 7, 5, "url(#gold)")]
    items += [path("M0 0C5 -16 18 -22 30 -20C26 -8 14 0 0 0Z", "url(#gold)", GOLD_DEEP, 1, f'transform="translate({px} {py}) rotate({t}) scale({k})"') for px, py, t, k in [(14, -14, -36, 1), (40, -26, -14, .9), (70, -19, 34, .8), (24, -20, 62, .7)]]
    return f'<g transform="translate({n(x)} {n(y)}) rotate({n(turn)}) scale({s} {s * flip})">{"".join(items)}</g>'


def shell(x, y, s):
    """Vỏ sò trên đỉnh khung."""
    ribs = "".join(path(f"M0 0C{n(-11)} -20 {n(-10)} -44 0 -54C10 -44 11 -20 0 0Z", "url(#gold)", GOLD_DEEP, 1.5, f'transform="rotate({t})"') for t in (-66, 66, -44, 44, -22, 22, 0))
    return group([ribs, circle(0, 0, 10, "url(#gold)", f'stroke="{GOLD_DEEP}" stroke-width="1.5"')], x, y, s)


def rose_swag(points, size, seed):
    random.seed(seed)
    greens = "".join(leaf(x, y, size * 1.7, random.uniform(0, 360), random.choice(["#7F9C86", "#A9BFA5"])) for x, y in points for _ in range(2))
    colors = [(ROSE, BLUSH, IVORY), ("#E9B9B4", "#FBE7E2", "#FFFFFF"), ("#C46F7A", ROSE, BLUSH)]
    return greens + "".join(rose(x, y, size * (1 - abs(i - len(points) / 2) / len(points) * .7), *colors[i % 3]) for i, (x, y) in enumerate(points))


def gilt_oval(cx, cy, rx, ry, fill=None):
    """Khung gương bầu dục mạ vàng, viền hạt ngọc và dây lá cuốn."""
    beads = "".join(circle(cx + (rx + 1) * math.cos(a), cy + (ry + 1) * math.sin(a), 2.6, IVORY) for a in (math.tau * i / 72 for i in range(72)))
    ring = lambda grow, color, width: ellipse(cx, cy, rx + grow, ry + grow, "none", f'stroke="{color}" stroke-width="{width}"')
    corner = both([scroll(6, -ry - 8, .82, 14), scroll(rx * .72, -ry * .74, .56, 48), scroll(rx + 10, -36, .5, 78), scroll(6, ry + 8, .82, -14, -1), scroll(rx * .72, ry * .74, .56, -48, -1), scroll(rx + 10, 36, .5, -78, -1)])
    return "".join([ellipse(cx, cy, rx, ry, fill) if fill else "", group([corner], cx, cy), ring(6, GOLD_DEEP, 17), ring(6, "url(#gold)", 14), ring(-2, GOLD_DEEP, 1.5), beads, shell(cx, cy - ry - 4, .8)])


def chandelier(x, y, s):
    """Đèn chùm pha lê; (x, y) là đầu dây treo."""
    drop = lambda px, py, k=1: path(f"M{n(px)} {n(py)}l{n(4 * k)} {n(9 * k)}l{n(-4 * k)} {n(7 * k)}l{n(-4 * k)} {n(-7 * k)}z", "#FFFFFF", "#A9C4D3", .8)
    def arm(reach, base, top):
        items = [path(f"M0 {base}C{n(reach * .4)} {base + 34} {n(reach * .9)} {base + 26} {reach} {top + 24}", stroke=GOLD_DEEP, width=6), path(f"M0 {base}C{n(reach * .4)} {base + 34} {n(reach * .9)} {base + 26} {reach} {top + 24}", stroke="url(#gold)", width=4),
                 circle(reach, top - 14, 26, "url(#flame)"), rect(reach - 4, top - 4, 8, 24, IVORY), path(f"M{reach} {top - 20}c7 9 5 16 0 16s-7 -7 0 -16z", "#F5B642"), path(f"M{reach - 12} {top + 19}H{reach + 12}L{reach + 5} {top + 28}H{reach - 5}Z", "url(#gold)", GOLD_DEEP, 1), drop(reach, top + 30)]
        items += [drop(reach * f, base + 34 * math.sin(math.pi * f) ** .8 + 4, .8) for f in (.35, .6, .8)]
        return items
    pearls = [circle(reach * t, 44 + (base - 44) * t + 26 * math.sin(math.pi * t), 2.2, "#FFFFFF", 'stroke="#A9C4D3" stroke-width=".6"') for reach, base in ((70, 96), (112, 128)) for t in (i / 12 for i in range(1, 12))]
    return group([path("M0 0V40", stroke=GOLD, width=3), both([*pearls, *arm(114, 122, 96), *arm(70, 104, 72), *arm(34, 118, 104)]),
                  path("M-9 38H9L14 60C20 74 8 82 8 96C22 104 20 128 0 138C-20 128 -22 104 -8 96C-8 82 -20 74 -14 60Z", "url(#gold)", GOLD_DEEP, 1.5), drop(0, 140, 1.7)], x, y, s)


CHANDELIER_GLOW = glow("flame", "#FFE9A8", .95)


def palace(y, s):
    """Mặt tiền cung điện, chân ở y."""
    window = lambda x, top, h: path(f"M{x - 13} {top + h}V{top + 13}A13 13 0 0 1 {x + 13} {top + 13}V{top + h}Z", "#7FA3BC", GOLD, 3)
    wing = [rect(110, -170, 250, 170, IVORY), rect(104, -182, 262, 14, "#E7DCC2"), path("M112 -182L126 -232H348L360 -182Z", "#6F8FA8"), rect(104, -92, 262, 7, "#E7DCC2"), *[window(x, -156, 54) for x in (142, 188, 234, 280, 326)], *[window(x, -72, 72) for x in (142, 188, 234, 280, 326)], *[path(f"M{x - 13} -196V-212A13 13 0 0 1 {x + 13} -212V-196Z", IVORY, GOLD, 3) for x in (165, 234, 303)]]
    center = [rect(-112, -206, 224, 206, "#FFFBF0"), path("M-124 -206H124L0 -274Z", IVORY, GOLD, 5), shell(0, -212, .6), path("M-70 -262C-70 -340 70 -340 70 -262Z", "#6F8FA8"), rect(-7, -362, 14, 44, GOLD, 5), circle(0, -368, 9, GOLD_LIGHT),
              *[rect(x - 6, -200, 12, 200, "#E7DCC2") for x in (-104, -62, 62, 104)], *[window(x, -186, 72) for x in (-84, -30, 30, 84)], *[window(x, -84, 84) for x in (-84, 84)], path("M-34 0V-70A34 34 0 0 1 34 -70V0Z", "#5E8099", GOLD, 5), path("M0 -102V0", stroke=GOLD, width=3)]
    return group([both(wing), *center], 400, y, s)


def topiary(x, y, s):
    return group([path("M-24 0H24L18 44H-18Z", IVORY, GOLD, 3), rect(-4, -40, 8, 44, "#7A5B40"), circle(0, -62, 34, "#6E9276"), circle(0, -118, 25, "#7FA386"), circle(0, -158, 16, "#93B496"), *[circle(a, b, 4, BLUSH) for a, b in [(-16, -70), (12, -50), (8, -124), (-8, -108)]]], x, y, s)


def cung_dien_1(couple):
    hedge = lambda flip: group([path("M0 0C90 -30 210 -20 300 20L340 190H0Z", "#8FB094"), path("M0 70C90 40 230 60 320 96L400 260H0Z", "#6E9276")], 800 if flip else 0, 640, 1).replace("scale(1.000)", "scale(-1 1)" if flip else "scale(1)")
    return [
        f'<defs>{GOLD_SHADE}{glow("sun", "#FFF3CF", .9)}{shade("sky", SKY, "#FBEBDD")}</defs>', rect(0, 0, W, H, "url(#sky)"), circle(400, 400, 380, "url(#sun)"),
        *[ellipse(x, y, r, r * .3, "#FFFFFF", 'opacity=".7"') for x, y, r in [(130, 150, 120), (210, 130, 90), (640, 210, 130), (560, 226, 80)]],
        palace(640, .98), rect(0, 640, W, 360, "#A9C3A2"), path("M330 640H470L640 1000H160Z", "#F3E7CF"), hedge(False), hedge(True), topiary(210, 700, 1.1), topiary(590, 700, 1.1), topiary(90, 830, 1.7), topiary(710, 830, 1.7),
        group([recolor(couple, {"#E6D3AB": ROYAL, "#C9B48C": "#1A3054", "#DCC79B": "#2C4D80", "#F2A08C": GOLD_LIGHT})], 20, 26, .96),
    ]


def cung_dien_2():
    wheel = lambda x, r: "".join([circle(x, 800 - r, r, "none", f'stroke="{GOLD_DEEP}" stroke-width="15"'), circle(x, 800 - r, r, "none", f'stroke="{GOLD_LIGHT}" stroke-width="8"'), *[path(f"M{x} {800 - r}L{n(polar(x, 0, r, a)[0])} {n(800 - r + polar(0, 0, r, a)[1])}", stroke=GOLD, width=5) for a in range(0, 360, 30)], circle(x, 800 - r, 17, GOLD_LIGHT, f'stroke="{GOLD_DEEP}" stroke-width="4"')])
    body = [path("M-176 20C-206 -90 -160 -196 0 -200C160 -196 206 -90 176 20C140 84 60 96 0 96S-140 84 -176 20Z", IVORY, GOLD, 9), path("M-62 88V-96A62 62 0 0 1 62 -96V88", ROYAL, GOLD, 7), path("M-48 -20V-96A48 48 0 0 1 48 -96V-20Z", "#BFD9E6"), path("M-48 -140C-20 -120 -30 -60 -48 -40ZM48 -140C20 -120 30 -60 48 -40Z", BLUSH), circle(44, 30, 6, GOLD_LIGHT),
            *[path("M-34 -40V-100A34 34 0 0 1 34 -100V-40Z", "#BFD9E6", GOLD, 6, f'transform="translate({x} 0)"') for x in (-114, 114)], both([scroll(78, 36, .9, 0), scroll(10, -206, 1, 8)]), group([path("M-46 0L-58 -48L-28 -24L0 -64L28 -24L58 -48L46 0Z", "url(#gold)", GOLD_DEEP, 3), *[circle(x, y, 8, GOLD_LIGHT) for x, y in [(-58, -52), (0, -70), (58, -52)]]], 0, -214, 1)]
    roses = [(120 + i * 70, 930 + 14 * math.sin(i * 1.7)) for i in range(9)]
    return [
        f'<defs>{GOLD_SHADE}{glow("sun", "#FFF6DC", .95)}{shade("sky", SKY_LIGHT, SKY)}</defs>', rect(0, 0, W, H, "url(#sky)"), circle(400, 430, 390, "url(#sun)"), circle(400, 430, 336, "none", f'stroke="{GOLD}" stroke-width="3"'), circle(400, 430, 322, "none", f'stroke="{GOLD_LIGHT}" stroke-width="8"'),
        path("M0 740C160 690 620 690 800 740V1000H0Z", "#A9C3A2"), path("M0 800H800V1000H0Z", "#F3E7CF"), ellipse(400, 806, 330, 22, "#D9C9A6"), topiary(74, 770, 1.7), topiary(726, 770, 1.7),
        path("M168 716C250 760 540 764 640 706C670 690 660 660 636 666", stroke=GOLD_DEEP, width=17), path("M168 716C250 760 540 764 640 706C670 690 660 660 636 666", stroke=GOLD_LIGHT, width=9), group(body, 400, 610, 1.12), wheel(224, 92), wheel(590, 74),
        rose_swag(roses, 44, 7),
    ]


def cung_dien_3():
    arch = lambda x: "".join([path(f"M{x - 74} 700V300A74 74 0 0 1 {x + 74} 300V700Z", "#A9CBDD", GOLD, 11), path(f"M{x - 60} 690V300A60 60 0 0 1 {x - 6} 242V690Z", "#DDEEF5", extra='opacity=".7"'), path(f"M{x} 226V700M{x - 74} 420H{x + 74}M{x - 74} 560H{x + 74}", stroke=GOLD, width=5), shell(x, 236, .62)])
    pillar = lambda x: rect(x - 17, 190, 34, 520, IVORY) + rect(x - 17, 190, 34, 520, "none", 0, f'stroke="{GOLD}" stroke-width="3"') + rect(x - 24, 176, 48, 18, "url(#gold)", 3) + rect(x - 24, 700, 48, 18, "url(#gold)", 3)
    floor = "".join(path(f"M{n(400 + (x - 400) * .5)} 730L{x} 1000H{x + 160}L{n(400 + (x - 240) * .5)} 730Z", "#E9D9B8") for x in range(-560, 1400, 320))
    tables = group([ellipse(0, 0, 200, 34, IVORY), path("M-200 0C-190 90 -210 170 -230 230H230C210 170 190 90 200 0C120 46 -120 46 -200 0Z", "#FFFDF6"), *[path(f"M{x} 26C{x - 6} 90 {x - 12} 160 {x - 14} 226", stroke="#E3D8C0", width=4) for x in (-130, -60, 10, 80, 150)], path("M-200 4C-150 64 -90 64 -50 30C-10 74 50 74 76 28C110 66 170 56 200 4", stroke=GOLD, width=5), rose_swag([(-150, -10), (-104, -28), (-56, -40), (0, -46), (56, -40), (104, -28), (150, -10)], 36, 5)], 400, 800, 1)
    return [
        f'<defs>{GOLD_SHADE}{CHANDELIER_GLOW}{glow("sun", "#FFF1C9", .8)}{shade("wall", "#E7F0F4", SKY)}</defs>', rect(0, 0, W, H, "url(#wall)"), rect(0, 0, W, 92, IVORY), rect(0, 92, W, 9, "url(#gold)"), "".join(scroll(x, 60, .62) for x in range(20, 800, 110)),
        arch(134), arch(400), arch(666), *[pillar(x) for x in (18, 267, 533, 782)], rect(0, 716, W, 16, "url(#gold)"), rect(0, 730, W, 270, "#F7EDD8"), floor, circle(400, 330, 300, "url(#sun)"),
        chandelier(400, 0, 2.5), tables,
    ]


# ---------- Kính Màu ----------
NIGHT, LEAD, RUBY, SAPPHIRE, EMERALD, AMBER, VIOLET, PALE = "#14143A", "#0B0B20", "#B3193F", "#2459B8", "#0F8466", "#F2B441", "#7A35A0", "#F8EFD8"
JEWELS = (RUBY, SAPPHIRE, AMBER, EMERALD, VIOLET)
BLUES = ("#1B3F8F", "#2459B8", "#17306F", "#3B78CF", "#4B2A8C", "#1D4C9E")


def sector(cx, cy, r0, r1, a0, a1, fill, width=3):
    (x0, y0), (x1, y1), (x2, y2), (x3, y3) = polar(cx, cy, r0, a0), polar(cx, cy, r1, a0), polar(cx, cy, r1, a1), polar(cx, cy, r0, a1)
    return path(f"M{n(x0)} {n(y0)}L{n(x1)} {n(y1)}A{n(r1)} {n(r1)} 0 0 1 {n(x2)} {n(y2)}L{n(x3)} {n(y3)}A{n(r0)} {n(r0)} 0 0 0 {n(x0)} {n(y0)}Z", fill, LEAD, width)


def rose_window(cx, cy, r, line=3):
    """Cửa sổ hoa hồng: vòng ngoài, vòng hoa tròn, mười hai cánh nhọn và nhuỵ."""
    k = r / 150
    items = [circle(cx, cy, r, LEAD)]
    items += [sector(cx, cy, 128 * k, 148 * k, i * 10, i * 10 + 10, (RUBY, AMBER, SAPPHIRE, AMBER)[i % 4], line) for i in range(36)]
    items += [sector(cx, cy, 58 * k, 128 * k, i * 30 - 15, i * 30 + 15, BLUES[i % 2], line) for i in range(12)]
    petal = f"M0 0C{n(-26 * k)} {n(-44 * k)} {n(-22 * k)} {n(-84 * k)} 0 {n(-112 * k)}C{n(22 * k)} {n(-84 * k)} {n(26 * k)} {n(-44 * k)} 0 0Z"
    items += [path(petal, (RUBY, VIOLET)[i % 2], LEAD, line, f'transform="translate({n(cx)} {n(cy)}) rotate({i * 30})"') for i in range(12)]
    items += [path(f"M0 {n(-52 * k)}C{n(-10 * k)} {n(-66 * k)} {n(-9 * k)} {n(-84 * k)} 0 {n(-98 * k)}C{n(9 * k)} {n(-84 * k)} {n(10 * k)} {n(-66 * k)} 0 {n(-52 * k)}Z", ("#E8476B", "#A866CC")[i % 2], extra=f'transform="translate({n(cx)} {n(cy)}) rotate({i * 30})"') for i in range(12)]
    for i in range(12):
        x, y = polar(cx, cy, 111 * k, i * 30 - 75)
        items += [circle(x, y, 13 * k, EMERALD, f'stroke="{LEAD}" stroke-width="{line}"'), circle(x, y, 5.5 * k, AMBER)]
    items += [circle(cx, cy, 44 * k, AMBER, f'stroke="{LEAD}" stroke-width="{line}"'), *[sector(cx, cy, 16 * k, 44 * k, i * 45, i * 45 + 45, ("#FFD983", "#E99A2C")[i % 2], line * .8) for i in range(8)], circle(cx, cy, 16 * k, RUBY, f'stroke="{LEAD}" stroke-width="{line}"')]
    return "".join(items)


def lancet(cx, top, width, bottom):
    """Đường viền cửa vòm nhọn."""
    spring = top + width * .866
    return f"M{n(cx - width / 2)} {n(bottom)}V{n(spring)}A{n(width)} {n(width)} 0 0 1 {n(cx)} {n(top)}A{n(width)} {n(width)} 0 0 1 {n(cx + width / 2)} {n(spring)}V{n(bottom)}Z"


def lattice(x, y, w, h, dx, dy, colors, seed, line=2.5):
    """Ô kính hình thoi phủ kín một vùng."""
    random.seed(seed)
    return "".join(path(f"M{n(px)} {n(py - dy)}L{n(px + dx)} {n(py)}L{n(px)} {n(py + dy)}L{n(px - dx)} {n(py)}Z", random.choice(colors), LEAD, line)
                   for r in range(int(h / dy) + 2) for c in range(int(w / dx / 2) + 2) for px, py in [(x + c * 2 * dx + (r % 2) * dx, y + r * dy)])


def glass_window(name, cx, top, width, bottom, colors, seed, dx=22, dy=32, line=2.5):
    d = lancet(cx, top, width, bottom)
    return f'<clipPath id="{name}"><path d="{d}"/></clipPath><g clip-path="url(#{name})">{lattice(cx - width / 2, top, width, bottom - top, dx, dy, colors, seed, line)}</g>'


def glass_border(x, y, w, h, t, line=2.5):
    """Viền ô kính nhiều màu quanh một khung chữ nhật."""
    items, columns, rows = [], round(w / (t * 1.6)), round(h / (t * 1.6))
    for i in range(columns):
        items += [rect(x + w * i / columns, yy, w / columns, t, JEWELS[(i + j) % 5], 0, f'stroke="{LEAD}" stroke-width="{line}"') for j, yy in ((0, y), (2, y + h - t))]
    for i in range(rows):
        items += [rect(xx, y + h * i / rows, t, h / rows, JEWELS[(i * 2 + j) % 5], 0, f'stroke="{LEAD}" stroke-width="{line}"') for j, xx in ((1, x), (3, x + w - t))]
    return "".join(items) + "".join(rect(a - t * .1, b - t * .1, t * 1.2, t * 1.2, AMBER, 0, f'stroke="{LEAD}" stroke-width="{line}"') for a in (x, x + w - t) for b in (y, y + h - t))


def candle(x, y, h, w=22):
    return circle(x, y - h - 22, w * 3.6, "url(#flame)") + rect(x - w / 2, y - h, w, h, PALE, 3) + rect(x + w * .14, y - h, w * .36, h, "#DCCBA4", 3) + path(f"M{n(x)} {n(y - h - w * 1.9)}c{n(w * .6)} {n(w * .9)} {n(w * .4)} {n(w * 1.6)} 0 {n(w * 1.6)}s{n(-w * .6)} {n(-w * .7)} 0 {n(-w * 1.6)}z", "#FFD36B")


def kinh_mau_1(couple):
    light = "".join(path(f"M{x} 866H{x + 60}L{x + d + 130} 1000H{x + d - 40}Z", c, extra='opacity=".28"') for x, d, c in [(170, -150, RUBY), (270, -80, AMBER), (370, -10, SAPPHIRE), (470, 60, EMERALD), (560, 130, VIOLET)])
    return [
        f'<defs>{glow("flame", "#FFE09A", .8)}{glow("halo", "#9CC2FF", .5)}{shade("wall", "#26265C", NIGHT)}</defs>', rect(0, 0, W, H, "url(#wall)"), circle(400, 380, 460, "url(#halo)"),
        path(lancet(400, 44, 580, 860), LEAD, "#3A3A78", 44), path(lancet(400, 44, 580, 860), LEAD, LEAD, 14), glass_window("big", 400, 44, 580, 860, BLUES, 4, 32, 46, 4), rose_window(400, 330, 210, 5),
        rect(0, 860, W, 140, "#1D1D4A"), light, rect(0, 856, W, 10, "#3A3A78"),
        group([recolor(couple, {"#3A1712": "#5A2A1A", "#1B0509": "#0E0E28", "#120306": "#08081A"})], -12, 20, 1.03), candle(70, 950, 130, 26), candle(124, 966, 80, 24), candle(730, 950, 130, 26), candle(676, 966, 80, 24),
    ]


def kinh_mau_2():
    random.seed(12)
    stars = "".join(circle(random.uniform(0, 800), random.uniform(0, 520), random.uniform(1.5, 4), "#FFF0C9", f'opacity="{random.uniform(.4, 1):.1f}"') for _ in range(70))
    stone, dark = "#4A4A8C", "#36366F"
    slit = lambda x, top, w, bottom, i: path(lancet(x, top, w, bottom), JEWELS[i % 5], AMBER, 4)
    tower = [rect(-74, -440, 148, 440, stone), rect(30, -440, 44, 440, dark), path("M-86 -440H86L0 -700Z", "#2A2A60"), path("M0 -700L86 -440H26Z", "#20204E"), path("M0 -748C3 -730 8 -725 26 -722C8 -719 3 -714 0 -696C-3 -714 -8 -719 -26 -722C-8 -725 -3 -730 0 -748Z", AMBER), slit(-30, -410, 40, -290, 0), slit(28, -410, 40, -290, 2), slit(-30, -230, 40, -90, 1), slit(28, -230, 40, -90, 3), rect(-86, -452, 172, 16, "#6464A8"), rect(-80, -262, 160, 12, "#6464A8")]
    nave = [path("M-150 0V-330L0 -480L150 -330V0Z", "#55559A"), path("M-150 -330L0 -480L150 -330", stroke="#7C7CC0", width=12), rose_window(0, -290, 84, 3), path(lancet(0, -178, 116, 0), LEAD, AMBER, 7), path(lancet(0, -158, 92, 0), "#8E4B1F"), path("M0 -150V0", stroke=LEAD, width=5), slit(-108, -150, 42, -30, 4), slit(108, -150, 42, -30, 1)]
    return [
        f'<defs>{glow("flame", "#FFE09A", .8)}{glow("moon", "#FFF3CF", .8)}{shade("sky", "#10103A", "#5B3B8C")}</defs>', rect(0, 0, W, H, "url(#sky)"), stars, circle(400, 330, 340, "url(#moon)"), circle(400, 300, 176, "#FFF1CC"), circle(350, 260, 26, "#F0DDAC"), circle(450, 340, 36, "#F0DDAC"),
        path("M0 830C180 740 620 740 800 830V1000H0Z", "#1C1C4C"), group(tower, 190, 860), group(tower, 610, 860), group(nave, 400, 860, 1.06), path("M340 858H460L620 1000H180Z", "#8A6AA8"), path("M0 880C120 850 260 860 330 900L200 1000H0ZM800 880C680 850 540 860 470 900L600 1000H800Z", "#14143A"),
        *[candle(x, y, 40, 16) for x, y in [(300, 920), (500, 920), (250, 966), (550, 966)]], *[flower(x, y, 17, c, AMBER, x % 60) for x, y, c in [(60, 930, "#E8476B"), (130, 960, "#A866CC"), (90, 980, PALE), (740, 930, "#E8476B"), (670, 960, "#A866CC"), (710, 984, PALE)]],
    ]


def kinh_mau_3():
    holder = [path("M-190 -150C-190 -60 -60 -70 0 -40C60 -70 190 -60 190 -150M-100 -190C-100 -110 -40 -100 0 -80C40 -100 100 -110 100 -190", stroke="#8C5E1D", width=20), path("M-190 -150C-190 -60 -60 -70 0 -40C60 -70 190 -60 190 -150M-100 -190C-100 -110 -40 -100 0 -80C40 -100 100 -110 100 -190", stroke=AMBER, width=11), path("M-12 -230H12V160C12 190 70 190 80 214H-80C-70 190 -12 190 -12 160Z", AMBER, "#8C5E1D", 4), circle(0, -40, 24, RUBY, 'stroke="#8C5E1D" stroke-width="5"'), circle(0, 60, 17, SAPPHIRE, 'stroke="#8C5E1D" stroke-width="5"'),
              *[path(f"M{x - 32} {y}H{x + 32}L{x + 14} {y + 24}H{x - 14}Z", AMBER, "#8C5E1D", 4) for x, y in [(-190, -170), (-100, -212), (0, -252), (100, -212), (190, -170)]], *[candle(x, y, h, 26) for x, y, h in [(-190, -170, 110), (-100, -212, 130), (0, -252, 150), (100, -212, 130), (190, -170, 110)]]]
    red, violet, pale = ("#7E1230", "#D9365B", "#FFC9C9"), ("#4B2070", "#9A57C4", "#E9D2F5"), ("#CDB98A", PALE, "#FFFFFF")
    spots = [(90, 890, 66, red), (210, 920, 58, violet), (330, 900, 50, pale), (470, 900, 50, red), (590, 920, 58, pale), (710, 890, 66, violet), (30, 960, 50, pale), (400, 956, 56, violet), (770, 966, 50, red)]
    return [
        f'<defs>{glow("flame", "#FFE09A", .75)}{shade("wall", "#2A2A66", NIGHT)}</defs>', rect(0, 0, W, H, "url(#wall)"),
        *[path(lancet(x, 60 if x == 400 else 170, 250 if x == 400 else 196, 800), LEAD, "#4A4A8C", 14) for x in (150, 400, 650)], glass_window("a", 150, 180, 180, 800, (RUBY, "#D9365B", "#8E1737", AMBER), 3, 24, 34, 3.5), glass_window("b", 650, 180, 180, 800, (EMERALD, "#2FAE88", "#0B5E4A", AMBER), 8, 24, 34, 3.5), glass_window("c", 400, 72, 230, 800, BLUES, 5, 24, 34, 3.5), rose_window(400, 270, 86, 3),
        rect(0, 800, W, 200, "#3B2450"), rect(0, 796, W, 12, AMBER), group(holder, 400, 630), "".join(leaf(x + d, y, r * 1.7, t, c) for x, y, r, _ in spots for d, t, c in [(-20, -60, "#0F6B52"), (20, 60, "#2B8A66")]), *[rose(x, y, r, *c) for x, y, r, c in spots],
    ]


# ---------- Đêm Paris ----------
BLACK, GILT, CHAMPAGNE, BRONZE, JADE = "#14130F", "#E6C67F", "#F3E7CC", "#8F6C2E", "#1E5A49"
DECO_SHADE = f'<linearGradient id="gilt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF2C9"/><stop offset=".5" stop-color="{GILT}"/><stop offset="1" stop-color="#B58A3C"/></linearGradient>'


def rays(cx, cy, r, a0, a1, count, color, opacity=1):
    """Tia nắng xoè đều, cách nhau một khoảng trống."""
    step = (a1 - a0) / count
    d = "".join(f"M{n(cx)} {n(cy)}L{n(polar(cx, cy, r, a0 + step * i)[0])} {n(polar(cx, cy, r, a0 + step * i)[1])}L{n(polar(cx, cy, r, a0 + step * (i + .5))[0])} {n(polar(cx, cy, r, a0 + step * (i + .5))[1])}Z" for i in range(count))
    return path(d, color, extra=f'opacity="{opacity}"')


def eiffel(x, y, h, color="url(#gilt)", back=BLACK):
    """Tháp Eiffel nét mạ vàng; (x, y) là giữa chân tháp."""
    half = lambda t: h * (.012 + .25 * t ** 2.5)
    top = lambda t: -h * .93 * (1 - t)
    steps = [i / 24 for i in range(25)]
    outer = "M" + "L".join(f"{n(-half(t))} {n(top(t))}" for t in steps) + "L" + "L".join(f"{n(half(t))} {n(top(t))}" for t in reversed(steps)) + "Z"
    hollow = lambda t0, t1, rim: "M" + "L".join(f"{n(-half(t) * rim)} {n(top(t))}" for t in (t0, (t0 + t1) / 2, t1)) + "L" + "L".join(f"{n(half(t) * rim)} {n(top(t))}" for t in (t1, (t0 + t1) / 2, t0)) + "Z"
    w = h * .006
    items = [path(outer, color)]
    levels = [.2 + .055 * i for i in range(8)]
    items += [path(hollow(a + .006, b - .004, .72), back) + path(f"M{n(-half(a) * .72)} {n(top(a))}L{n(half(b) * .72)} {n(top(b))}M{n(half(a) * .72)} {n(top(a))}L{n(-half(b) * .72)} {n(top(b))}", stroke=color, width=w) for a, b in zip(levels, levels[1:])]
    # Hai tầng dưới: hai chân tách nhau, mỗi chân đan chéo.
    for t0, t1, k in ((.66, .8, 2), (.83, 1, 3)):
        items.append(path(f"M{n(-half(t0) * .34)} {n(top(t0) + h * .012)}H{n(half(t0) * .34)}L{n(half(t1) * .5)} {n(top(t1))}H{n(-half(t1) * .5)}Z", back))
        for i in range(k):
            a, b = t0 + (t1 - t0) * i / k, t0 + (t1 - t0) * (i + 1) / k
            for side in (-1, 1):
                xs = [side * half(t) * f for t in (a, b) for f in (.9, .5)]
                items.append(path(f"M{n(xs[0])} {n(top(a))}L{n(xs[3])} {n(top(b))}M{n(xs[1])} {n(top(a))}L{n(xs[2])} {n(top(b))}", stroke=back, width=w * 1.1))
    items.append(path(f"M{n(-half(1) * .5)} 0C{n(-half(.9) * .5)} {n(-h * .1)} {n(half(.9) * .5)} {n(-h * .1)} {n(half(1) * .5)} 0", stroke=color, width=w * 2.2))
    for t, grow in ((.18, 1.9), (.63, 1.24), (.81, 1.14)):
        items.append(rect(-half(t) * grow, top(t) - h * .008, half(t) * grow * 2, h * .024, color, 1))
    items += [rect(-h * .005, -h, h * .01, h * .09, color), circle(0, -h, h * .011, "#FFF2C9")]
    return group(items, x, y)


def burst(x, y, r, color):
    return group([path(f"M{n(polar(0, 0, r * (.3 if i % 2 else .18), a)[0])} {n(polar(0, 0, r * (.3 if i % 2 else .18), a)[1])}L{n(polar(0, 0, r * (.72 if i % 2 else 1), a)[0])} {n(polar(0, 0, r * (.72 if i % 2 else 1), a)[1])}", stroke=color, width=max(1.4, r * .035)) for i, a in enumerate(range(0, 360, 15))] + [circle(*polar(0, 0, r * 1.1, a), max(1.6, r * .035), color) for a in range(0, 360, 30)], x, y)


def skyline(y, seed, color, light=GILT):
    """Dãy nhà mái Paris."""
    random.seed(seed)
    items, x = [], -20
    while x < 820:
        w, h = random.uniform(70, 120), random.uniform(90, 170)
        items += [path(f"M{n(x)} {y}V{n(y - h)}L{n(x + 10)} {n(y - h - 40)}H{n(x + w - 10)}L{n(x + w)} {n(y - h)}V{y}Z", color), rect(x + w * .7, y - h - 66, 13, 30, color)]
        items += [rect(x + 12 + i * 24, y - h + 14 + j * 36, 11, 19, light, 5, f'opacity="{random.choice([.25, .85, .85])}"') for i in range(int((w - 14) / 24)) for j in range(int(h / 36))]
        x += w
    return "".join(items)


def deco_sky():
    return [f'<defs>{DECO_SHADE}{glow("lamp", "#FFE9B0", .85)}{shade("night", "#0D1B1C", "#2C4A3F")}</defs>', rect(0, 0, W, H, "url(#night)")]


def dem_paris_1(couple):
    dress = recolor(couple, {"#FBEDE8": "#F6E2B3", "#F6D9D3": "#DDBB74", "#E3A79C": "#B58A3C", "#3A1712": "#2A1A12"})
    return [
        *deco_sky(), rays(400, 700, 900, 180, 360, 20, GILT, .13), circle(400, 470, 330, "none", f'stroke="{BRONZE}" stroke-width="3"'), burst(150, 180, 92, GILT), burst(650, 150, 108, CHAMPAGNE), burst(610, 330, 58, GILT), burst(210, 350, 50, CHAMPAGNE),
        eiffel(400, 860, 800, back="#1B302C"), skyline(880, 6, "#0C1615"), rect(0, 876, W, 124, "#0A0F0E"), rect(0, 876, W, 6, GILT), path("M0 900H800M0 916H800", stroke=BRONZE, width=2),
        f'<g transform="translate(800 24) scale(-1 1)">{dress}</g>', *[circle(x, 700, 70, "url(#lamp)") + rect(x - 5, 712, 10, 250, "#0A0F0E") + rect(x - 5, 712, 10, 250, GILT, 0, 'opacity=".5"') + path(f"M{x - 22} 712L{x - 15} 672H{x + 15}L{x + 22} 712Z", "#FFE9B0", GILT, 4) for x in (76, 724)],
    ]


def dem_paris_2():
    wheel = lambda x: circle(x, 800, 74, "#0A0A08") + circle(x, 800, 74, "none", f'stroke="{CHAMPAGNE}" stroke-width="13"') + "".join(path(f"M{x} 800L{n(polar(x, 800, 58, a)[0])} {n(polar(x, 800, 58, a)[1])}", stroke=GILT, width=4) for a in range(0, 360, 24)) + circle(x, 800, 17, "url(#gilt)")
    car = [path("M96 800C70 690 160 660 250 664L330 540C340 526 350 522 370 522H560C584 522 596 536 602 556L628 664C706 668 744 700 736 800Z", "#123F35"), path("M96 800C70 690 160 660 250 664H628C706 668 744 700 736 800H700C690 700 520 700 514 800H290C282 690 130 690 126 800Z", JADE), path("M264 664L338 552C344 544 350 542 360 542H440V664ZM462 542H556C570 542 578 548 582 560L606 664H462Z", "#F6DFA0"), path("M70 742H760M250 664H630", stroke=GILT, width=8), rect(470, 690, 40, 8, GILT, 4),
           circle(116, 700, 30, "url(#gilt)", f'stroke="{BRONZE}" stroke-width="5"'), circle(100, 700, 90, "url(#lamp)"), path("M118 802C120 680 296 680 298 802M514 802C516 680 694 680 696 802", stroke="url(#gilt)", width=17), wheel(208), wheel(606), rect(40, 772, 90, 17, "url(#gilt)", 8), rect(690, 772, 80, 17, "url(#gilt)", 8)]
    veil = [path("M596 522C660 500 690 540 740 520C770 510 790 530 830 516", stroke=CHAMPAGNE, width=9), rose(584, 520, 28, "#8C3A3A", "#C96A60", CHAMPAGNE), rose(552, 510, 22, BRONZE, GILT, CHAMPAGNE), rose(616, 526, 20, BRONZE, GILT, CHAMPAGNE)]
    return [
        *deco_sky(), rays(400, 640, 900, 180, 360, 24, GILT, .16), circle(400, 420, 250, "none", f'stroke="{GILT}" stroke-width="5"'), circle(400, 420, 234, "none", f'stroke="{BRONZE}" stroke-width="2"'), eiffel(400, 640, 540, back="#1B302C"), burst(130, 150, 80, CHAMPAGNE), burst(680, 170, 96, GILT), skyline(690, 14, "#0C1615"),
        rect(0, 690, W, 310, "#0F1412"), rect(0, 690, W, 5, GILT), rect(0, 868, W, 132, "#1A211D"), *[rect(x, 926, 110, 13, GILT, 3) for x in range(-40, 800, 180)], ellipse(400, 872, 360, 14, "#060807"), *car, *veil,
    ]


def dem_paris_3():
    def coupe(x, y):
        return group([path("M-44 -70C-44 -34 -14 -26 0 -26S44 -34 44 -70Z", "#FFFFFF", extra='opacity=".2"'), path("M-42 -62C-38 -36 -14 -30 0 -30S38 -36 42 -62Z", "url(#gilt)"), ellipse(0, -62, 42, 5, "#FFF2C9"), path("M-44 -70C-44 -34 -14 -26 0 -26S44 -34 44 -70M0 -26V0M-24 2H24", stroke=CHAMPAGNE, width=4), ellipse(0, -70, 44, 5, "none", f'stroke="{CHAMPAGNE}" stroke-width="3"'), *[circle(a, b, 2.6, "#FFFFFF") for a, b in [(-18, -50), (4, -42), (20, -54)]]], x, y)
    tower = "".join(coupe(400 + (c - (4 - r) / 2) * 96, 840 - r * 74) for r in range(5) for c in range(5 - r))
    pour = path("M412 392C404 420 400 440 400 478", stroke="#FFF2C9", width=8)
    bottle = group([path("M-30 -150H30V20C30 50 14 62 14 92V150H-14V92C-14 62 -30 50 -30 20Z", "#1E5A49", GILT, 4), rect(-15, 104, 30, 52, "url(#gilt)", 3), rect(-30, -96, 60, 74, CHAMPAGNE), path("M-16 -58L0 -80L16 -58L0 -36Z", BRONZE)], 498, 288, 1.1, 42)
    fan = lambda x, flip: group([rays(0, 0, 210, -90, 0, 9, "url(#gilt)"), *[path(f"M0 {-r}A{r} {r} 0 0 1 {r} 0", stroke=GILT, width=5) for r in (70, 140, 214)]], x, 1000, 1).replace("scale(1.000)", f"scale({flip} 1)")
    return [
        *deco_sky(), rays(400, 840, 1000, 180, 360, 26, GILT, .14), *[path(f"M{x} 0V{h}M{800 - x} 0V{h}", stroke=GILT, width=5) for x, h in ((20, 760), (38, 640), (56, 520))], circle(400, 560, 400, "url(#lamp)"), burst(150, 200, 90, GILT), burst(660, 130, 76, CHAMPAGNE), burst(250, 400, 46, CHAMPAGNE),
        rect(0, 846, W, 154, "#0F1412"), rect(0, 844, W, 7, "url(#gilt)"), pour, tower, bottle, fan(0, 1), fan(800, -1), rose(400, 930, 50, "#8C3A3A", "#C96A60", CHAMPAGNE), rose(330, 946, 38, BRONZE, GILT, CHAMPAGNE), rose(470, 946, 38, BRONZE, GILT, CHAMPAGNE),
    ]


def europe_scenes(evening, garden):
    return {
        "cung-dien": (lambda: cung_dien_1(garden()), cung_dien_2, cung_dien_3),
        "kinh-mau": (lambda: kinh_mau_1(evening()), kinh_mau_2, kinh_mau_3),
        "dem-paris": (lambda: dem_paris_1(evening()), dem_paris_2, dem_paris_3),
    }
