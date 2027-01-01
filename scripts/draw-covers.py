"""Vẽ tranh bìa của các mẫu Rượu Vang, Sóng Biển, Giấy Trắng, Cung Điện, Đêm Paris, Ngọc Trai, Cẩm Tú Cầu, Anh Đào, Thiên Nga, Trầu Cau, Tử Đằng, Hồ Điệp, Phượng Hoàng, Mộc Lan, Phụng Vũ, Minh Châu, Đồi Xanh, Long Phụng, Lục Bảo và Bạch Kim vào src/templates/<mẫu>/.

Chạy từ thư mục gốc: python3 scripts/draw-covers.py
`art.svg` là tranh đủ, `frame.svg` là phần phủ lên ảnh cưới (Song Hỷ, Vườn Sớm và Đêm Paris cũng có). Ảnh luôn tràn hết bề ngang
và cao khoảng hai phần ba bìa; mỗi mẫu cắt mép ảnh theo một đường riêng.
"""
import json
from pathlib import Path

import betel_scenes as be
import hydrangea_scenes as hy
import pearl_scenes as pe
import sakura_scenes as sa
import magnolia_scenes as mg
import orchid_scenes as orc
import plume_scenes as pv
import shell_scenes as sh
import golf_scenes as gf
import enamel_scenes as en
import emerald_scenes as em
import platinum_scenes as pt
import phoenix_scenes as ph
import swan_scenes as sw
import wisteria_scenes as wi
from drawing import circle, double_joy, ellipse, curve, flower, glow, group, gull, leaf, n, palm, path, rect, rose, shade, sprig, wave
from europe_scenes import CHANDELIER_GLOW, DECO_SHADE, GILT, GOLD, GOLD_SHADE, IVORY, burst, chandelier, eiffel, gilt_oval, rays, rose_swag, scroll, shell
from sample_scenes import INK, SEA, SEA_LIGHT, SEA_MID, SHELL

ROOT = Path("src/templates")


def save(name, width, height, items):
    (ROOT / f"{name}.svg").write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="0 0 {width} {height}">{"".join(items)}</svg>\n')


# Sóng Biển: mặt trời lớn, thuyền buồm và các lớp sóng cắt giấy. Trời để trong suốt cho nền của bìa.
def sea(y):
    return [wave(y, 10, 190, SEA_LIGHT, 20, 420, 390), wave(y + 24, 11, 220, "#3E979F", 110, 420, 390), wave(y + 50, 12, 240, SEA_MID, 40, 420, 390), wave(y + 78, 13, 260, "#155E6E", 170, 420, 390), wave(y + 106, 13, 280, SEA, 70, 420, 390)]


boat = [path("M4 -92C44 -62 56 -30 58 -8H4Z", "#FFFDF6"), path("M-4 -80C-24 -54 -38 -28 -40 -8H-4Z", SHELL), rect(-2, -98, 4, 98, "#7A4F35", 2), path("M-60 0H68C62 22 48 30 30 30H-32C-48 30 -56 18 -60 0Z", "#FFFDF6"), path("M-57 9H65C62 16 60 19 56 23H-50C-53 19 -55 15 -57 9Z", SEA_MID)]
save("song-bien/art", 390, 420, [
    f'<defs>{glow("sun", "#FFF6D8", .95)}{shade("disc", "#FF8463", "#FFC08F")}</defs>', circle(195, 176, 195, "url(#sun)"), circle(195, 172, 138, "url(#disc)"),
    *[rect(x, y, w, 7, "#FFF0D2", 3.5, 'opacity=".6"') for x, y, w in [(76, 118, 120), (190, 142, 150), (52, 168, 96), (236, 190, 110)]],
    gull(70, 60, .9, SEA), gull(118, 34, .6, SEA), gull(318, 48, .7, SEA), palm(356, 110, .72, "#7A4F35", SEA), palm(30, 176, .5, "#7A4F35", SEA_MID, -6), *sea(268)[:1], group(boat, 190, 266, 1.35, -3), *sea(268)[1:]])


# Giấy Trắng: bó hoa nét mực trên những mảng màu đất nung.
def ink_bloom(x, y, r, fill, layers=4):
    rings = []
    for k in range(layers):
        size, count = r * (1 - .23 * k), 9 - k
        rings += [path(f"M0 0C{n(-size * .52)} {n(-size * .3)} {n(-size * .46)} {n(-size * .95)} {n(-size * .08)} {n(-size * .94)}Q0 {n(-size * .84)} {n(size * .1)} {n(-size * .96)}C{n(size * .48)} {n(-size * .92)} {n(size * .5)} {n(-size * .3)} 0 0Z", fill[k % len(fill)], INK, 1.8, f'transform="rotate({n(360 / count * i + k * 17)})"') for i in range(count)]
    return group([*rings, circle(0, 0, r * .13, INK)], x, y)


PAPER = "#FAF0DC"
stems = [sprig(curve((200, 250), (90, 190), (28, 40), 7), 50, INK, 1.8, PAPER), sprig(curve((200, 250), (300, 190), (372, 60), 7), 50, INK, 1.8, PAPER), sprig(curve((200, 250), (190, 120), (214, 14), 6), 42, INK, 1.8, PAPER), sprig(curve((200, 260), (90, 290), (18, 250), 5), 44, INK, 1.8, PAPER), sprig(curve((200, 260), (310, 300), (374, 262), 5), 44, INK, 1.8, PAPER)]
save("giay-trang/art", 390, 350, [path("M52 196C26 96 128 34 222 52C330 62 378 150 338 238C300 322 214 336 146 314C92 298 64 262 52 196Z", "#E7B196"), circle(300, 96, 58, "#C96F4A"), *stems,
    ink_bloom(196, 206, 98, ("#FAF7F2", "#F6E3D8", "#EBC2AC", "#C96F4A")), ink_bloom(86, 232, 56, ("#C96F4A", "#DD9A7B", "#F3D9CB"), 3), ink_bloom(308, 222, 52, ("#F6E3D8", "#EBC2AC", "#C96F4A"), 3)])


# Rượu Vang: hai chiếc nhẫn dưới dây đèn, chỗ giao nhau cài hoa hồng.
RINGS = """<circle cx="282" cy="196" r="150" fill="#651A2E"/><circle cx="282" cy="196" r="150" fill="none" stroke="#E3A79C" stroke-width="8"/><circle cx="282" cy="196" r="138" fill="none" stroke="#8E3A4B" stroke-width="3"/><circle cx="124" cy="286" r="118" fill="none" stroke="#E3A79C" stroke-width="8"/><circle cx="124" cy="286" r="107" fill="none" stroke="#8E3A4B" stroke-width="3"/><path d="M160 109A150 150 0 0 1 270 46.500" fill="none" stroke="#FBEDE8" stroke-width="8" stroke-linecap="round"/><path d="M14 243A118 118 0 0 1 112 168.600" fill="none" stroke="#FBEDE8" stroke-width="8" stroke-linecap="round"/>"""
WIRE = curve((-10, 34), (190, 150), (400, 20), 11)
roses = [(214, 398, 30), (262, 384, 25), (172, 424, 23), (238, 428, 21), (292, 412, 17), (138, 402, 15)]
save("ruou-vang/art", 390, 700, [f'<defs>{glow("bulb", "#F6CE73", .75)}</defs>', RINGS,
    path("M-10 34Q190 150 400 20", stroke="#E3A79C", width=1.5), *[circle(x, y + 9, 24, "url(#bulb)") + circle(x, y + 9, 5, "#FFE9B8") for x, y in WIRE[1:-1]],
    group([*[leaf(x, y, 40, t, c) for x, y, t, c in [(150, 420, -100, "#3F6B45"), (165, 400, -60, "#6F9A5B"), (290, 395, 60, "#3F6B45"), (300, 415, 105, "#6F9A5B"), (235, 440, 165, "#3F6B45"), (190, 440, 205, "#6F9A5B"), (240, 372, 10, "#3F6B45")]],
    *[rose(x, y, r, *c) for (x, y, r), c in zip(roses, [("#8E2F45", "#C25A6B", "#F6D9D3"), ("#C97F78", "#F0BDB2", "#FBEDE8"), ("#C97F78", "#F0BDB2", "#FBEDE8"), ("#8E2F45", "#A94055", "#F6D9D3"), ("#8E2F45", "#C25A6B", "#F6D9D3"), ("#8E2F45", "#A94055", "#F6D9D3")])]], 66, -84)])


# Cung Điện: gương bầu dục mạ vàng dưới đèn chùm, trên tường ốp gỗ.
def boiserie():
    """Đường phào tường, góc lõm."""
    return "".join(path(f"M{i + 34} {i}H{390 - i - 34}A20 20 0 0 0 {390 - i} {i + 34}V{700 - i - 34}A20 20 0 0 0 {390 - i - 34} {700 - i}H{i + 34}A20 20 0 0 0 {i} {700 - i - 34}V{i + 34}A20 20 0 0 0 {i + 34} {i}Z", stroke=c, width=w) for i, c, w in ((12, GOLD, 2.5), (19, "#FFFFFF", 2)))


save("cung-dien/art", 390, 700, [f'<defs>{GOLD_SHADE}{CHANDELIER_GLOW}{glow("light", "#FFFFFF", .9)}</defs>', boiserie(), circle(195, 330, 260, "url(#light)"), gilt_oval(195, 392, 143, 196, IVORY),
    rose_swag([(66, 556), (88, 588), (120, 612), (156, 628), (195, 634), (234, 628), (270, 612), (302, 588), (324, 556)], 24, 3), chandelier(195, 0, 1.12)])

# Đêm Paris: tháp mạ vàng giữa tia sáng và pháo hoa; hai tên nằm trên và dưới tháp.
save("dem-paris/art", 390, 400, [f'<defs>{DECO_SHADE}</defs>', eiffel(195, 396, 390), burst(72, 104, 40, GILT), burst(322, 82, 48, "#F3E7CC"), burst(306, 206, 24, GILT), burst(90, 214, 26, "#F3E7CC")])
save("dem-paris/frame", 390, 700, [f'<defs>{DECO_SHADE}</defs>', rays(195, 520, 640, 180, 360, 26, GILT, .13),
    *[path(f"M{i} {i + s}H{i + s}V{i}H{390 - i - s}V{i + s}H{390 - i}V{700 - i - s}H{390 - i - s}V{700 - i}H{i + s}V{700 - i - s}H{i}Z", stroke=c, width=w) for i, s, c, w in ((10, 16, "url(#gilt)", 3), (17, 16, "#8F6C2E", 1.5))]])


# Ngọc Trai: `art` là hoa giấy trong vòng vàng (ảnh cưới thế chỗ), `frame` là các lớp giấy trắng phía dưới, nơi ghi tên.
sheets = [f"M-9 {y}C{70 + i * 10} {y - 42} {130 + i * 15} {y + 28} {214 + i * 16} {y + 6}S{340 + i * 6} {y - 56} 399 {y - 20}V712H-9Z" for i, y in enumerate((372, 402, 436))]
paper = [pe.layers(sheets, 390, 700), pe.pearls([(195, 672)], 7), path("M70 672H176M214 672H320", stroke=pe.GOLD, width=1.2)]
save("ngoc-trai/frame", 390, 700, [f'<defs>{pe.DEFS}</defs>', *paper[:1], pe.branch(330, 400, 96, -66), pe.gold_branch(300, 420, 80, -88), pe.branch(60, 400, 80, 62), pe.peony(346, 396, 50, 12), pe.peony(290, 424, 28, 30), pe.peony(34, 412, 40, 22), pe.pearls(pe.swag(74, 408, 262, 424, 10, 17), 4), *paper[1:]])
save("ngoc-trai/art", 390, 700, [f'<defs>{pe.DEFS}{shade("wall", "#FFFFFF", "#E7E2DB")}</defs>', rect(0, 0, 390, 700, "url(#wall)"), *[circle(195, 214, r, "#6F675B", 'opacity=".05"') + circle(195, 211, r, c) for r, c in ((178, "#FAF8F5"), (150, "#F3F0EC"))], circle(195, 211, 163, "none", 'stroke="url(#gold)" stroke-width="2.4"'),
    pe.branch(120, 190, 150, -34, 6), pe.branch(270, 170, 150, 30, 6), pe.branch(110, 300, 130, -84), pe.branch(290, 280, 130, 82), pe.gold_branch(196, 130, 104, 2), pe.gold_branch(80, 260, 92, -58), pe.gold_branch(318, 240, 92, 54), pe.gold_branch(300, 330, 90, 118),
    pe.peony(262, 164, 62, 24), pe.peony(118, 190, 54, 40), pe.peony(190, 256, 98, 8), pe.peony(294, 300, 52, 15), pe.peony(92, 312, 48, 5), pe.pearls(pe.swag(34, 170, 150, 372, 26, 15), 4.6), pe.pearls(pe.swag(240, 372, 372, 214, 34, 13), 4.6), *paper])

# Cẩm Tú Cầu: hoa tràn lên từ mép dưới, tên ở nửa trên.
hang = [hy.sprig(-8, 40, 150, 122), hy.sprig(30, -14, 130, 158), hy.sprig(398, 40, 150, -122), hy.sprig(360, -14, 130, -158)]
ground = [f'<defs>{hy.DEFS}{shade("air", "#D3E5F7", "#F6FAFE")}</defs>', rect(0, 0, 390, 700, "url(#air)")]
save("cam-tu-cau/art", 390, 700, [*ground, circle(195, 214, 210, "url(#shine)"), *hang, hy.garden(424), hy.use("bow", 195, 456, 1.06)])

# Anh Đào: tên nằm trong vầng trăng trên mặt hồ.
boughs = [sa.bough([(-14, 250), (24, 170), (22, 96), (70, 52), (140, 34), (206, 44)], 24, 3, .86, 1, 1.3), sa.bough([(24, 130), (60, 116), (92, 124)], 8, 8, .74, 1, 1.2), sa.bough([(404, 6), (344, 34), (296, 28), (262, 12)], 13, 14, .8, 1.1, 1.2), sa.bough([(404, 70), (372, 92), (356, 128)], 8, 19, .74, 1, 1.2)]
low = [sa.bough([(404, 700), (366, 640), (318, 616), (262, 624)], 15, 23, .84, 1.1, 1.3), sa.petals(20, (10, 420, 380, 690), 6, .9)]
save("anh-dao/art", 390, 700, [f'<defs>{sa.DEFS}{shade("sky", "#F7C6D1", "#FFF1F0")}</defs>', rect(0, 0, 390, 700, "url(#sky)"), sa.moon(195, 250, 158), sa.scenery(520), sa.bridge(196, 536, .82), sa.ripples(566, 690, 4), sa.crane(330, 420, .42, -6, -1), sa.crane(284, 452, .3, -2, -1), *boughs, *low])

# Thiên Nga: gia huy giữa khoảng trắng.
save("thien-nga/art", 390, 700, [f'<defs>{sw.DEFS}{glow("light", "#FFFFFF", 1)}</defs>', rect(0, 0, 390, 700, "#F1F3F6"), circle(195, 250, 330, "url(#light)"), sw.border(14), sw.crest(195, 220, 1.0)])

# Trầu Cau: nửa mặt trống đồng ở đỉnh bìa, buồng cau treo phía trước.
save("trau-cau/art", 390, 700, [f'<defs>{be.DEFS}{glow("light", "#FFFFFF", .9)}</defs>', be.drum(195, 40, 262, width=1.8), circle(195, 150, 150, "url(#light)"), be.spray(195, 66, 1.12, (-112, 112, -76, 76, -40, 40)), be.bunch(195, 74, 1.1)])
save("trau-cau/drum", 400, 400, [f'<defs>{be.DRUM_DEFS}</defs>', be.drum(200, 200, 197, width=1.8)])

# Tử Đằng: xích đu treo dưới giàn hoa, tên nằm giữa hai dây.
garden = [rect(0, 0, 390, 700, "url(#air)"), circle(195, 330, 210, "url(#sun)"), wi.hills(585, 390, 700), wi.stalks(range(4, 390, 19), 652, .72), ellipse(195, 668, 104, 9, wi.VIOLET, 'opacity=".25"')]
light = f'<defs>{wi.DEFS}{wi.ROPE}{shade("air", "#EDE3FA", "#FDFBFF")}{glow("sun", "#FFFFFF", 1)}</defs>'
save("tu-dang/art", 390, 700, [light, *garden, wi.swing(58, 332, 545, sprays=((462, 1),)), wi.canopy(390, [(14, "long", 1.05), (56, "mid", .95), (98, "short", .95), (142, "short", .8), (184, "short", .62), (226, "short", .7), (268, "short", .85), (308, "mid", .72), (346, "mid", 1), (382, "long", 1.12)]), wi.stalks(range(-4, 400, 17), 704, 1, 2)])
save("tu-dang/raceme", 100, 260, [f"<defs>{wi.DEFS}</defs>", wi.use("frond", 40, 0, .8, 30), wi.use("frond", 60, 0, .8, -30), wi.use("long", 50, 10, 1.05)])

# Hồ Điệp: phiến cẩm thạch vỡ chéo, đường vỡ gắn vàng, cành lan rủ từ góc phải. `frame` để trống chỗ phiến đá cho ảnh cưới.
crack = "0 436L46 418L84 430L138 392L176 402L232 362L262 374L322 330L390 306"
stone = f'<defs>{orc.DEFS}{orc.stone_defs()}</defs>'
shard = f'<clipPath id="slab"><path d="M0 0V{crack}V0Z"/></clipPath>'
gilded = path(f"M{crack}", stroke="url(#gilt)", width=5) + path("M138 392L150 424L142 446M262 374L280 402L276 420M46 418L40 446", stroke="url(#gilt)", width=1.4)
bough = orc.spray((400, 20), (300, -20), (120, 40), (66, 330), [(.1, 0, 34, .92, 12), (.3, 20, 34, .98, -10), (.42, -34, 6, .88, 10), (.55, 28, 26, .92, 14), (.66, -26, 10, .8, -12), (.78, 20, 12, .7, 8)], orc.BUDS, .92)
low = orc.spray((410, 210), (380, 190), (330, 250), (300, 330), [(.1, -16, 20, .8, -8), (.5, 22, 18, .72, 12)], orc.BUDS, .8)
save("ho-diep/art", 390, 700, [stone, shard, rect(0, 0, 390, 700, "#FFFFFF"), path(f"M{crack}V326L322 350L262 394L232 382L176 422L138 412L84 450L46 438L0 456Z", "#6E675C", extra='opacity=".28" filter="url(#mist)"'), f'<g clip-path="url(#slab)">{orc.marble(390, 440, 4, 3, 9, .8)}</g>', gilded, bough, low])
save("ho-diep/frame", 390, 700, [stone, path(f"M{crack}V700H0Z", "#FFFFFF"), gilded, orc.spray((412, 420), (384, 340), (300, 286), (200, 352), [(.12, -6, 4, .74, 12), (.36, 12, 10, .8, -10), (.58, -10, 14, .7, 8)], orc.BUDS, .8)])
save("ho-diep/slab", 390, 844, [stone, orc.marble(390, 844, 9, 3, 11, 1)])
save("ho-diep/bough", 320, 260, [f"<defs>{orc.DEFS}</defs>", orc.spray((330, 30), (250, -10), (110, 30), (44, 226), [(.08, 0, 40, .9, 10), (.3, 6, 30, .96, -10), (.5, -20, 26, .86, 10), (.68, 14, 22, .74, -8)], orc.BUDS, .9)])


# ---------- Khung ảnh cưới: phần phủ lên ảnh, để ảnh tràn hết bề ngang ----------
def panel(edge, fill, *lines):
    """Mảng ghi tên bên dưới ảnh, mép trên theo đường `edge`, viền bằng các nét (màu, độ dày)."""
    return path(f"{edge}V700H0Z", fill) + "".join(path(edge, stroke=c, width=w) for c, w in lines)


both = lambda items: "".join(items) + f'<g transform="translate(390 0) scale(-1 1)">{"".join(items)}</g>'


# Song Hỷ: mép mây cuộn, chữ hỷ thếp vàng ở giữa, đèn lồng hai góc trên.
def lantern(x, y, s):
    return group([path("M0 -90V-34M0 34V62", stroke="#E9B44C", width=2.4), ellipse(0, 0, 38, 33, "#C4232B", 'stroke="#8E1219" stroke-width="1.5"'), ellipse(0, 0, 22, 33, "none", 'stroke="#E9B44C" stroke-width="1.6"'), path("M0 -33V33", stroke="#E9B44C", width=1.6), rect(-16, -40, 32, 9, "#E9B44C", 3), rect(-16, 31, 32, 9, "#E9B44C", 3), circle(0, 50, 5, "#E9B44C"), *[path(f"M{i * 3} 56L{i * 4.5} 94", stroke="#E9B44C", width=2.2) for i in (-2, -1, 0, 1, 2)]], x, y, s)


cloud = "M0 434H62C62 410 98 408 100 430C108 398 150 396 154 424C160 404 176 396 195 396C214 396 230 404 236 424C240 396 282 398 290 430C292 408 328 410 328 434H390"
save("song-hy/frame", 390, 700, [lantern(38, 60, .8), lantern(352, 60, .8), panel(cloud, "#7E0D14", ("#5E070D", 10), ("#E9B44C", 5)), group([path(cloud, stroke="#E9B44C", width=1.3)], 0, 11),
    circle(195, 440, 42, "#7E0D14"), circle(195, 440, 38, "#E9B44C"), circle(195, 440, 33, "none", 'stroke="#A5161D" stroke-width="1.5"'), double_joy(195, 440, .5, "#A5161D", 7)])


# Vườn Sớm: hai dây lá ôm mép ảnh, bên dưới là đồi cỏ và hoa.
def vine(points, size):
    d = f"M{n(points[0][0])} {n(points[0][1])}" + "".join(f"L{n(x)} {n(y)}" for x, y in points[1:])
    return path(d, stroke="#3F6B45", width=2.5) + "".join(leaf(x, y, size * (1 - .3 * i / len(points)), t, c) for i, (x, y) in enumerate(points) for t, c in ((150, "#3F6B45"), (215, "#7FA06A")))


meadow = "M0 420C70 408 130 452 215 446S340 404 390 418"
save("vuon-som/frame", 390, 700, [both([vine(curve((150, -6), (20, 10), (10, 210), 9), 36), flower(24, 26, 26, "#E8705A", "#F6CE73", 10), flower(72, 10, 18, "#F2A08C", "#F6CE73", 30), flower(8, 78, 17, "#F2A08C", "#F6CE73")]),
    panel("M0 404C80 380 150 436 240 424S350 392 390 396", "#7FA06A"), panel("M0 416C74 398 136 446 220 438S344 398 390 408", "#A9C38C"), panel(meadow, "#DDE9CB"),
    *[path(f"M{x} {y}Q{x + 2} {y - 12} {x + t} {y - 26}", stroke="#3F6B45", width=2) + flower(x + t, y - 30, r, c, "#F6CE73", t * 5) for x, y, t, r, c in ((26, 432, -4, 15, "#E8705A"), (52, 432, 5, 11, "#FFFDF6"), (80, 440, -2, 13, "#F2A08C"), (312, 434, 3, 11, "#FFFDF6"), (338, 430, -5, 15, "#E8705A"), (366, 430, 4, 12, "#F2A08C"))]])

# Sóng Biển: các lớp sóng dâng lên chân ảnh, tán dừa che góc trên.
save("song-bien/frame", 390, 700, [group([path("M0 0C40 -46 110 -52 158 0C112 -22 60 -18 0 0Z", c, extra=f'transform="rotate({t}) scale({k} 1.2)"') for t, k, c in ((172, 1.05, SEA_MID), (150, 1.1, SEA), (128, 1, SEA_MID), (108, .95, SEA), (88, .8, SEA_MID))], 398, -6), gull(52, 56, .9, "#FFFDF6"), gull(96, 34, .6, "#FFFDF6"), *[wave(y, 11, length, c, shift, 700, 390) for y, length, c, shift in ((404, 190, "#FFFDF6", 26), (410, 190, SEA_LIGHT, 20), (428, 220, "#3E979F", 110), (446, 240, SEA_MID, 40), (464, 260, "#155E6E", 170), (484, 280, "#0E4A5A", 70))]])

# Giấy Trắng: ảnh tràn trang như bìa tạp chí, bông hoa nét mực cài ở mép dưới.
save("giay-trang/frame", 390, 700, [sprig(curve((342, 414), (302, 384), (278, 346), 4), 34, INK, 1.8, PAPER), sprig(curve((342, 414), (374, 374), (386, 324), 4), 34, INK, 1.8, PAPER), ink_bloom(340, 418, 48, ("#FAF7F2", "#F6E3D8", "#EBC2AC", "#C96F4A")), ink_bloom(384, 382, 25, ("#C96F4A", "#DD9A7B", "#F3D9CB"), 3)])

# Cung Điện: đường phào uốn kiểu rococo, vỏ sò và dây hoa hồng ở giữa.
rococo = "M0 408C34 408 40 446 84 446C128 446 134 414 195 414C256 414 262 446 306 446C350 446 356 408 390 408"
save("cung-dien/frame", 390, 700, [f"<defs>{GOLD_SHADE}</defs>", both([scroll(-4, 10, .9, 34), scroll(10, -4, .9, 56, -1)]), panel(rococo, "#CFE0E9", ("#94702B", 13), ("url(#gold)", 10), ("#FFF6DC", 1.5)), both([scroll(188, 420, .8, 188, -1), scroll(20, 430, .62, 20)]),
    rose_swag([(146, 434), (168, 444), (195, 448), (222, 444), (244, 434)], 14, 3), shell(195, 424, .86), path("M14 500V666A20 20 0 0 1 34 686H356A20 20 0 0 1 376 666V500", stroke=GOLD, width=2), path("M21 500V662A20 20 0 0 1 38 679H352A20 20 0 0 1 369 662V500", stroke="#FFFFFF", width=2)])

# Đêm Paris: mép bậc thang kiểu Art Deco, tháp nhỏ trong quạt tia sáng.
steps = "M0 356H22V382H46V406H74V428H128V446H262V428H316V406H344V382H368V356H390"
save("dem-paris/photo", 390, 700, [f'<defs>{DECO_SHADE}{shade("night", "#0B2A24", "#14130F")}</defs>', panel(steps, "url(#night)"), path(steps, stroke="url(#gilt)", width=4), group([path(steps, stroke="#8F6C2E", width=1.4)], 0, 9),
    path("M133 452A62 62 0 0 1 257 452Z", "#0B2A24", "url(#gilt)", 3), rays(195, 452, 58, 180, 360, 12, GILT, .45), eiffel(195, 452, 92), path("M120 452H270", stroke="url(#gilt)", width=4),
    path("M10 420V674H26V690H364V674H380V420M17 426V667H33V683H357V667H373V426", stroke="url(#gilt)", width=1.8)])

# Cẩm Tú Cầu: tên ở trên, ảnh tràn xuống tận chân bìa; mép vải ren có nơ và hoa.
hem = [(x, 246 + 14 * ((x - 195) / 195) ** 2) for x in range(-6, 400, 20)]
save("cam-tu-cau/frame", 390, 700, [f'<defs>{hy.DEFS}{shade("air", "#D3E5F7", "#F6FAFE")}</defs>', *[circle(x, y + 6, 14, "#5F86BD", 'opacity=".25"') for x, y in hem], *[circle(x, y, 14, "#FFFFFF") for x, y in hem], path("M0 0H390V258Q195 232 0 258Z", "url(#air)"), *[circle(x, y + 3, 3, "#94BDE6") for x, y in hem], path("M0 251Q195 225 390 251", stroke="#FFFFFF", width=5), *hang,
    hy.leaves(24, 262, 62, (60, 120, 170)), hy.leaves(366, 262, 62, (-60, -120, -170), "mint"), hy.bloom("lilac", 58, 262, 28, 20), hy.bloom("blue", 14, 262, 44), hy.bloom("pale", 332, 262, 28, 40), hy.bloom("blue", 376, 262, 44, 50), hy.use("bow", 195, 256, .66),
    hy.bloom("pale", 6, 690, 46, 10), hy.bloom("blue", 60, 706, 34), hy.bloom("lilac", 384, 690, 46), hy.bloom("pale", 330, 708, 32, 30)])

# Anh Đào: mép ảnh cong như vành trăng soi xuống hồ, cành hoa phủ hai góc.
arc = "M0 386Q195 520 390 386"
save("anh-dao/frame", 390, 700, [f'<defs>{sa.DEFS}{shade("lake", "#FBDDE3", "#FFF4F3")}</defs>', panel(arc, "url(#lake)", (sa.WHITE, 12)), group([path(arc, stroke=sa.COPPER, width=1.8)], 0, 11), *boughs, sa.bough([(404, 470), (366, 428), (330, 414), (292, 420)], 14, 23, .82, 1.1, 1.3), sa.petals(14, (10, 470, 380, 690), 6, .9)])

# Thiên Nga: mép chữ V như cờ hiệu, gia huy và đôi thiên nga ở mũi.
pennant = "M0 378L195 436L390 378"
save("thien-nga/frame", 390, 700, [f'<defs>{sw.DEFS}</defs>', panel(pennant, "#FBFBFD", (sw.NAVY, 12), ("url(#foil)", 5)), group([path(pennant, stroke=sw.GOLD, width=1.2)], 0, 13), f'<clipPath id="low"><path d="M0 394L195 452L390 394V700H0Z"/></clipPath><g clip-path="url(#low)">{sw.border(14)}</g>', both([sw.swan(98, 431, .5)]), sw.badge(195, 410, .58)])

# Trầu Cau: mặt trống đồng nhô lên như vầng mặt trời dưới chân ảnh, buồng cau hai góc trên.
save("trau-cau/frame", 390, 700, [f'<defs>{be.DEFS}</defs>', circle(195, 706, 322, be.SON), circle(195, 706, 316, be.PAPER), be.drum(195, 706, 314, width=2), circle(195, 706, 258, be.PAPER), circle(195, 706, 258, "none", 'stroke="url(#gilt)" stroke-width="2"'),
    *[group([be.spray(0, -20, .6, (-70, 70, -28, 28)), be.bunch(0, 0, .6, (1, 3, 4, 4, 3, 1), False)], x, 30) for x in (38, 352)]])

# Tử Đằng: hoa rủ từ mép trên xuống ảnh, bên dưới là sườn đồi oải hương dốc về một phía.
slope = "M0 398C90 398 150 456 250 452S350 430 390 432"
save("tu-dang/frame", 390, 700, [light, wi.canopy(390, [(8, "long", .8), (44, "mid", .72), (84, "short", .72), (130, "short", .5), (195, "short", .36), (262, "short", .48), (306, "short", .7), (346, "mid", .74), (384, "long", .86)], .9),
    wi.stalks(range(2, 150, 13), 440, .95, 1), panel(slope, "url(#air)", ("#FFFFFF", 9), ("url(#gilt)", 2)), wi.hills(640, 390, 700), group([wi.bouquet(0, 0, .72)], 300, 440)])

# Phượng Hoàng: đôi phượng chầu chữ hỷ, đuôi ôm xuống khóm mẫu đơn. Có ảnh cưới thì phượng thu nhỏ, đậu hai bên chữ hỷ ở mép ảnh.
silk = f"<defs>{ph.DEFS}{ph.HALO}{ph.COINS}{ph.BIRDS}</defs>"


def fret(top=14, bottom=686):
    """Khung vàng hai nét, góc hồi văn."""
    corner = lambda x, y, sx, sy: f'<path d="M0 46V0H46M12 46V12H34V24H24V34H12" fill="none" stroke="url(#gold2)" stroke-width="2" transform="translate({x} {y}) scale({sx} {sy})"/>'
    return path(f"M60 {top}H330M376 {top + 46}V{bottom - 46}M330 {bottom}H60M14 {bottom - 46}V{top + 46}", stroke=ph.GOLD, width=1.6) + corner(14, top, 1, 1) + corner(376, top, -1, 1) + corner(14, bottom, 1, -1) + corner(376, bottom, -1, -1)


peonies = ph.bouquet([(195, 366, 48, 0), (138, 386, 31, 20), (252, 386, 31, 50)], [(112, 370, .5, -64), (278, 370, .5, 64), (195, 322, .4, 0)])
save("phuong-hoang/art", 390, 700, [silk, ph.brocade(390, 700), circle(195, 160, 230, "url(#halo)", 'opacity=".5"'), fret(), ph.pair(86, 172, .8), ph.seal(195, 136, 46), group([peonies], 0, -8)])
save("phuong-hoang/gate", 390, 844, [silk, ph.brocade(390, 844), circle(195, 200, 250, "url(#halo)", 'opacity=".6"'), ph.pair(86, 214, .8), ph.seal(195, 178, 46), group([peonies], 0, 30)])
ogee = "M0 446C70 446 150 442 195 392C240 442 320 446 390 446"
bird = f'<g id="bird">{ph.phoenix(ph.TRAIL)}</g>'
save("phuong-hoang/frame", 390, 700, [f"<defs>{ph.DEFS}{ph.HALO}{ph.COINS}{bird}<clipPath id=\"low\"><path d=\"{ogee}V700H0Z\"/></clipPath></defs>", f'<g clip-path="url(#low)">{ph.brocade(390, 700)}{fret(400)}</g>', path(ogee, stroke=ph.NIGHT, width=9), path(ogee, stroke="url(#gold)", width=5), group([path(ogee, stroke=ph.GOLD, width=1.2)], 0, 10),
    both([ph.use("bird", 106, 420, .46), ph.bouquet([(8, 446, 30, 10), (44, 460, 18, 40)], [(30, 420, .36, 30)])]), ph.seal(195, 424, 34)])

# Mộc Lan: một đoá hoa tựa vòng vàng trên lụa, mép lụa là một đường cong dài. Có ảnh cưới thì đoá hoa nằm ở góc trái mép ảnh.
satin = f"<defs>{mg.DEFS}{mg.silk_defs()}</defs>"
hem = "M0 404C110 462 262 470 390 410"
hemline = path(hem, stroke="url(#gilt)", width=4) + group([path(hem, stroke=mg.GOLD, width=1)], 0, 9)
save("moc-lan/art", 390, 700, [satin, mg.silk(390, 480), mg.ring(205, 196, 146, 5), mg.spray(158, 266, 112), path(f"{hem}V700H0Z", mg.IVORY), hemline])
save("moc-lan/frame", 390, 700, [satin, path(f"{hem}V700H0Z", mg.IVORY), hemline, mg.spray(46, 436, 58)])
save("moc-lan/silk", 390, 844, [f"<defs>{mg.silk_defs()}</defs>", mg.silk(390, 844)])
save("moc-lan/wreath", 340, 360, [f"<defs>{mg.DEFS}</defs>", mg.ring(184, 156, 134, 5), mg.spray(140, 216, 92)])

# Phụng Vũ: một con phượng với dải đuôi dài trên nền đỏ mận. Có ảnh cưới thì ba dải đuôi chính là đường cắt mép ảnh.
save("phung-vu/art", 390, 700, [f"<defs>{pv.defs()}{pv.linear('fade', ((0, '#4A081300'), (1, pv.WINE)), 'x2=\"0\" y2=\"1\"')}</defs>", pv.velvet(390, 700), rect(0, 470, 390, 230, "url(#fade)"), pv.use(200, 164, .86)])
save("phung-vu/frame", 390, 700, [f"<defs>{pv.defs(pv.TRAIL)}</defs>", pv.brim(318, 386, .6, 390, 700), pv.use(318, 386, .6)])
save("phung-vu/bird", 360, 510, [f"<defs>{pv.defs()}</defs>", pv.use(174, 174, .92)])
save("phung-vu/quill", 200, 200, [f"<defs>{pv.DEFS}</defs>", pv.plume([(210, 176), (120, 176), (44, 128), (30, 52)], 9, 11), pv.plume([(210, 150), (146, 148), (92, 112), (82, 56)], 8, 9), pv.plume([(210, 126), (168, 122), (136, 98), (130, 62)], 7, 7.5)])

# Minh Châu: một vỏ sò xà cừ với viên ngọc ở gốc. Có ảnh cưới thì vành vỏ sò rất lớn là mép dưới của ảnh, ngọc nằm giữa vành.
save("minh-chau/art", 390, 700, [f"<defs>{sh.DEFS}</defs>", sh.air(390, 700), sh.shell(195, 414, 352, 76, 13), sh.pearl(195, 404, 42)])
rest = f'<defs><linearGradient id="rest" x2="0" y2="1">{sh.stops(((0, sh.PEARL, 0), (1, sh.PEARL, 1)))}</linearGradient></defs>' + rect(0, 440, 390, 90, "url(#rest)") + rect(0, 529, 390, 171, sh.PEARL)
save("minh-chau/frame", 390, 700, [f"<defs>{sh.DEFS}</defs>", sh.shell(195, 1100, 680, 23.2, 11, side=.96), rest, sh.pearl(195, 426, 21)])
save("minh-chau/valve", 390, 400, [f"<defs>{sh.DEFS}</defs>", rect(0, 0, 390, 400, "#F4ECE8"), sh.shell(195, 404, 620, 90, 17, gold=0, side=1)])
save("minh-chau/fan", 390, 300, [sh.shell(195, 420, 560, 90, 19, gold=0, side=1)])

# Đồi Xanh: sân golf pastel. Có ảnh cưới thì sườn đồi cỏ sọc là mép dưới của ảnh, cờ hồng đứng sát mép phải.
save("doi-xanh/art", 390, 700, [f"<defs>{gf.DEFS}</defs>", gf.course(390, 214), gf.near(318, 500), gf.flag(262, 352, 250, 1.1), gf.ball(206, 378, 9), gf.brim(470, 700)])
save("doi-xanh/frame", 390, 700, [f"<defs>{gf.DEFS}</defs>", gf.near(396, 500), gf.flag(330, 416, 150, .56), gf.ball(290, 430, 6.5), gf.brim(474, 700)])
save("doi-xanh/hill", 390, 420, [f"<defs>{gf.DEFS}</defs>", gf.near(14, 420)])
save("doi-xanh/pin", 130, 270, [f"<defs>{gf.DEFS}</defs>", gf.flag(20, 256, 240, 1.1)])
save("doi-xanh/ball", 120, 120, [f"<defs>{gf.DEFS}</defs>", gf.ball(60, 60, 58, False)])

# Long Phụng: rồng phượng pháp lam ôm vầng nhật. Có ảnh cưới thì dải mây men màu là mép dưới của ảnh, rồng phượng nhỏ đứng hai góc.
save("long-phung/pair", 390, 480, [f"<defs>{en.DEFS}</defs>", en.scene()])
save("long-phung/frame", 390, 500, [f"<defs>{en.DEFS}</defs>", en.bank(440, 390, 700, f'<g transform="translate(-4 268) scale(.45)">{en.dragon()}</g>' + en.bird(350, 376, .36), False)])
save("long-phung/weave", 30, 18, [f'<g opacity=".17">{en.weave()}</g>'])
save("long-phung/fret", 130, 130, [f"<defs>{en.DEFS}</defs>", *en.fret()])
save("long-phung/spine", 58, 160, [f"<defs>{en.DEFS}</defs>", *en.spine()])
save("long-phung/clouds", 390, 62, [f"<defs>{en.DEFS}</defs>", en.bank(32, 390, 62, "", False)])

# Lục Bảo: khung ngọc cắt giác và lan trắng trên đá malachite. Có ảnh cưới thì ảnh được cắt vát hai góc dưới như đáy viên ngọc.
save("luc-bao/stone", 390, 700, [em.defs(f'<linearGradient id="dusk" x2="0" y2="1">{em.stops((.5, em.NIGHT, 0), (.72, em.NIGHT, .62), (1, em.NIGHT))}</linearGradient>'), em.malachite(390, 700), rect(0, 0, 390, 700, "url(#dusk)")])
save("luc-bao/art", 390, 500, [em.defs(), em.scene()])
save("luc-bao/frame", 390, 500, [em.defs(), em.sill(), em.corner()])
save("luc-bao/cut", 306, 388, [em.defs(), em.facets(2, 2, 302, 384, 78, 1, (0, 15, 34), "url(#well)")])
save("luc-bao/cascade", 390, 400, [em.defs(), em.blade(392, 20, .9, 214), em.blade(372, -6, .8, 176), em.cascade()])
save("luc-bao/corner", 190, 268, [em.defs(), f'<g transform="translate(0 -250)">{em.corner()}</g>'])
save("luc-bao/stud", 200, 84, [em.defs(), em.jewel(4, 4, 192, 76, 24, ("url(#gem)", "#0B5B42", "#0E6B4E", "#084936"), .035)])

# Bạch Kim: những lớp trắng uốn lượn xếp sâu dần và hoa rum. Có ảnh cưới thì bốn lớp sóng trắng là mép dưới của ảnh.
save("bach-kim/art", 390, 700, [pt.defs(f'<linearGradient id="fade" x2="0" y2="1">{pt.stops((0, "#FFFFFF", 0), (1, "#FFFFFF"))}</linearGradient>'), pt.scene(), rect(0, 470, 390, 230.5, "url(#fade)")])
save("bach-kim/frame", 390, 700, [pt.defs(pt.UP), pt.waves(), pt.SPRIG()])
save("bach-kim/bouquet", 390, 480, [pt.defs(), pt.halo(190, 206, 124), pt.bouquet()])
Path("src/templates/bach-kim/layers.json").write_text(json.dumps(pt.layers(), indent=2) + "\n")
