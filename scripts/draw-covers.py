"""Vẽ tranh bìa của các mẫu Rượu Vang, Sóng Biển, Giấy Trắng, Cung Điện, Đêm Paris, Ngọc Trai, Cẩm Tú Cầu, Anh Đào, Thiên Nga, Trầu Cau, Tử Đằng và Hồ Điệp vào src/templates/<mẫu>/.

Chạy từ thư mục gốc: python3 scripts/draw-covers.py
`art.svg` là tranh đủ, `frame.svg` là phần đặt quanh ảnh cưới.
"""
from pathlib import Path

import betel_scenes as be
import hydrangea_scenes as hy
import pearl_scenes as pe
import sakura_scenes as sa
import orchid_scenes as orc
import swan_scenes as sw
import wisteria_scenes as wi
from drawing import circle, ellipse, curve, glow, group, gull, leaf, n, palm, path, rect, rose, shade, sprig, wave
from europe_scenes import CHANDELIER_GLOW, DECO_SHADE, GILT, GOLD, GOLD_SHADE, IVORY, burst, chandelier, eiffel, gilt_oval, rays, rose_swag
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
save("song-bien/frame", 390, 420, sea(268))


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


# Cung Điện: gương bầu dục mạ vàng dưới đèn chùm, trên tường ốp gỗ. `frame` là gương ngắn hơn, đặt quanh ảnh cưới.
def boiserie():
    """Đường phào tường, góc lõm."""
    return "".join(path(f"M{i + 34} {i}H{390 - i - 34}A20 20 0 0 0 {390 - i} {i + 34}V{700 - i - 34}A20 20 0 0 0 {390 - i - 34} {700 - i}H{i + 34}A20 20 0 0 0 {i} {700 - i - 34}V{i + 34}A20 20 0 0 0 {i + 34} {i}Z", stroke=c, width=w) for i, c, w in ((12, GOLD, 2.5), (19, "#FFFFFF", 2)))


save("cung-dien/art", 390, 700, [f'<defs>{GOLD_SHADE}{CHANDELIER_GLOW}{glow("light", "#FFFFFF", .9)}</defs>', boiserie(), circle(195, 330, 260, "url(#light)"), gilt_oval(195, 392, 143, 196, IVORY),
    rose_swag([(66, 556), (88, 588), (120, 612), (156, 628), (195, 634), (234, 628), (270, 612), (302, 588), (324, 556)], 24, 3), chandelier(195, 0, 1.12)])
save("cung-dien/frame", 390, 700, [f'<defs>{GOLD_SHADE}</defs>', boiserie(), gilt_oval(195, 238, 126, 164), rose_swag([(84, 364), (108, 392), (144, 410), (195, 418), (246, 410), (282, 392), (306, 364)], 21, 3)])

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

# Cẩm Tú Cầu: hoa tràn lên từ mép dưới, tên ở nửa trên. `frame` là khung ren cho ảnh cưới, hoa thu về hai góc dưới.
hang = [hy.sprig(-8, 40, 150, 122), hy.sprig(30, -14, 130, 158), hy.sprig(398, 40, 150, -122), hy.sprig(360, -14, 130, -158)]
ground = [f'<defs>{hy.DEFS}{shade("air", "#D3E5F7", "#F6FAFE")}</defs>', rect(0, 0, 390, 700, "url(#air)")]
save("cam-tu-cau/art", 390, 700, [*ground, circle(195, 214, 210, "url(#shine)"), *hang, hy.garden(424), hy.use("bow", 195, 456, 1.06)])
save("cam-tu-cau/frame", 390, 700, [f"<defs>{hy.DEFS}</defs>", *hang, hy.lace(48, 294, 294, 368, 34), hy.leaves(40, 640, 84, (-40, 10, 60)), hy.leaves(350, 640, 84, (40, -10, -60), "mint"), hy.bloom("lilac", 20, 594, 44, 20), hy.bloom("blue", 48, 658, 58), hy.bloom("pale", 126, 684, 36, 40), hy.bloom("pale", 372, 590, 42, 10), hy.bloom("blue", 344, 656, 58, 50), hy.bloom("lilac", 268, 686, 34), hy.use("bow", 195, 292, .72)])

# Anh Đào: tên nằm trong vầng trăng trên mặt hồ. `sky` là cảnh nền, `frame` là cành hoa phủ trước ảnh cưới (ảnh thế chỗ vầng trăng).
boughs = [sa.bough([(-14, 250), (24, 170), (22, 96), (70, 52), (140, 34), (206, 44)], 24, 3, .86, 1, 1.3), sa.bough([(24, 130), (60, 116), (92, 124)], 8, 8, .74, 1, 1.2), sa.bough([(404, 6), (344, 34), (296, 28), (262, 12)], 13, 14, .8, 1.1, 1.2), sa.bough([(404, 70), (372, 92), (356, 128)], 8, 19, .74, 1, 1.2)]
low = [sa.bough([(404, 700), (366, 640), (318, 616), (262, 624)], 15, 23, .84, 1.1, 1.3), sa.petals(20, (10, 420, 380, 690), 6, .9)]
save("anh-dao/art", 390, 700, [f'<defs>{sa.DEFS}{shade("sky", "#F7C6D1", "#FFF1F0")}</defs>', rect(0, 0, 390, 700, "url(#sky)"), sa.moon(195, 250, 158), sa.scenery(520), sa.bridge(196, 536, .82), sa.ripples(566, 690, 4), sa.crane(330, 420, .42, -6, -1), sa.crane(284, 452, .3, -2, -1), *boughs, *low])
save("anh-dao/frame", 390, 700, [f"<defs>{sa.DEFS}</defs>", circle(195, 236, 163, "none", f'stroke="{sa.WHITE}" stroke-width="12"'), circle(195, 236, 170, "none", f'stroke="{sa.COPPER}" stroke-width="2"'), *boughs, sa.bough([(404, 470), (366, 420), (330, 396), (286, 392)], 14, 23, .82, 1.1, 1.3), sa.petals(12, (10, 420, 380, 690), 6, .9)])
save("anh-dao/lake", 390, 700, [f'<defs>{shade("sky", "#F7C6D1", "#FFF1F0")}<linearGradient id="mist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{sa.MIST}" stop-opacity="0"/><stop offset=".25" stop-color="{sa.MIST}" stop-opacity=".7"/></linearGradient></defs>', rect(0, 0, 390, 700, "url(#sky)"), sa.scenery(470), rect(0, 390, 390, 310, "url(#mist)")])

# Thiên Nga: gia huy giữa khoảng trắng. `frame` là khung vàng quanh ảnh cưới, gia huy thu nhỏ nằm đè mép dưới của ảnh.
save("thien-nga/art", 390, 700, [f'<defs>{sw.DEFS}{glow("light", "#FFFFFF", 1)}</defs>', rect(0, 0, 390, 700, "#F1F3F6"), circle(195, 250, 330, "url(#light)"), sw.border(14), sw.crest(195, 220, 1.0)])
save("thien-nga/frame", 390, 700, [f'<defs>{sw.DEFS}</defs>', path("M0 0H390V700H0ZM34 34V404H356V34Z", "#FBFBFD", extra='fill-rule="evenodd"'), sw.border(14), path("M34 34H356V404H34Z", stroke="url(#foil)", width=3), path("M34 34H356V404H34Z", stroke=sw.GOLD_DEEP, width=.6), sw.badge(195, 404, .66)])

# Trầu Cau: nửa mặt trống đồng ở đỉnh bìa, buồng cau treo phía trước. `frame` là vòm quanh ảnh cưới, trầu cau thu về hai góc trên.
arch = "M52 424V206A143 143 0 0 1 338 206V424Z"
save("trau-cau/art", 390, 700, [f'<defs>{be.DEFS}{glow("light", "#FFFFFF", .9)}</defs>', be.drum(195, 40, 262, width=1.8), circle(195, 150, 150, "url(#light)"), be.spray(195, 66, 1.12, (-112, 112, -76, 76, -40, 40)), be.bunch(195, 74, 1.1)])
save("trau-cau/frame", 390, 700, [f'<defs>{be.DEFS}</defs>', path(f"M0 0H390V446H0Z{arch}", be.PAPER, extra='fill-rule="evenodd"'), f'<clipPath id="out"><path d="M0 0H390V446H0Z{arch}" clip-rule="evenodd"/></clipPath><g clip-path="url(#out)" opacity=".75">{be.drum(195, 206, 262, width=1.8)}</g>', path(arch, stroke=be.SON, width=9), path(arch, stroke="url(#gilt)", width=3), *[group([be.spray(0, -20, .62, (-70, 70, -28, 28)), be.bunch(0, 0, .62, (1, 3, 4, 4, 3, 1), False)], x, 34) for x in (48, 342)]])
save("trau-cau/drum", 400, 400, [f'<defs>{be.DRUM_DEFS}</defs>', be.drum(200, 200, 197, width=1.8)])

# Tử Đằng: xích đu treo dưới giàn hoa, tên nằm giữa hai dây. `frame` treo ảnh cưới vào đúng chỗ chiếc ghế.
garden = [rect(0, 0, 390, 700, "url(#air)"), circle(195, 330, 210, "url(#sun)"), wi.hills(585, 390, 700), wi.stalks(range(4, 390, 19), 652, .72), ellipse(195, 668, 104, 9, wi.VIOLET, 'opacity=".25"')]
light = f'<defs>{wi.DEFS}{wi.ROPE}{shade("air", "#EDE3FA", "#FDFBFF")}{glow("sun", "#FFFFFF", 1)}</defs>'
save("tu-dang/art", 390, 700, [light, *garden, wi.swing(58, 332, 545, sprays=((462, 1),)), wi.canopy(390, [(14, "long", 1.05), (56, "mid", .95), (98, "short", .95), (142, "short", .8), (184, "short", .62), (226, "short", .7), (268, "short", .85), (308, "mid", .72), (346, "mid", 1), (382, "long", 1.12)]), wi.stalks(range(-4, 400, 17), 704, 1, 2)])
hole = "M40 96H350V436H40Z"
save("tu-dang/frame", 390, 700, [light, f'<clipPath id="out"><path d="M0 0H390V700H0Z{hole}" clip-rule="evenodd"/></clipPath><g clip-path="url(#out)">', *garden[:3], "</g>", wi.rope(64, -10, 92), wi.rope(326, -10, 92), path(hole, stroke="#FFFFFF", width=16), path("M31 87H359V445H31Z", stroke="url(#gilt)", width=2.4), path(hole, stroke="url(#gilt)", width=1.2),
     wi.canopy(390, [(8, "long", .82), (44, "mid", .72), (84, "short", .72), (130, "short", .55), (195, "short", .42), (262, "short", .52), (306, "short", .72), (346, "mid", .74), (384, "long", .88)], .9), group([wi.bouquet(0, 0, .64)], 318, 428)])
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
