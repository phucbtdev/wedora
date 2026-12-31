"""Vẽ tranh bìa của các mẫu Rượu Vang, Gạch Bông, Sóng Biển, Giấy Trắng ba mẫu châu Âu, ba mẫu châu Mỹ Ngọc Trai, Cẩm Tú Cầu và Anh Đào vào src/templates/<mẫu>/.

Chạy từ thư mục gốc: python3 scripts/draw-covers.py
`art.svg` là tranh đủ, `frame.svg` là phần đặt quanh ảnh cưới, `wall.svg` là viên gạch lặp lại.
"""
import math
from pathlib import Path

import america_scenes as us
import hydrangea_scenes as hy
import pearl_scenes as pe
import sakura_scenes as sa
from drawing import bougainvillea, circle, curve, glow, group, gull, leaf, n, palm, path, rect, rose, shade, sprig, tile, wave
from europe_scenes import BLUES, CHANDELIER_GLOW, DECO_SHADE, GILT, GOLD, GOLD_SHADE, IVORY, LEAD, PALE, burst, chandelier, eiffel, gilt_oval, glass_border, glass_window, lancet, rays, rose_swag, rose_window
from sample_scenes import BRICK, FUCHSIA, GREENS, INK, OCHRE, PAPER, PINK, SEA, SEA_LIGHT, SEA_MID, SHELL, TEAL, TEAL_DEEP, cluster, lotus

ROOT = Path("src/templates")


def save(name, width, height, items):
    (ROOT / f"{name}.svg").write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="0 0 {width} {height}">{"".join(items)}</svg>\n')


def tile_wall():
    """Ruột của viên gạch lát tường, bỏ vỏ <symbol> để lặp bằng CSS."""
    symbol = tile("gach", TEAL, "#F0C566", PAPER, BRICK)
    return symbol[symbol.index(">") + 1:symbol.rindex("<")] + path("M0 0H100V100H0Z", stroke=TEAL_DEEP, width=2)


# Gạch Bông: một viên gạch để lát kín tường, hoa giấy phủ hai góc, và hồ sen ở đầu biển hiệu.
(ROOT / "gach-bong/wall.svg").write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100">{tile_wall()}</svg>\n')
save("gach-bong/flowers", 390, 150, [bougainvillea(cluster(30, 34, 42, 30, 2, 17) + cluster(360, 34, 42, 30, 5, 17) + cluster(110, 10, 40, 13, 9, 13) + cluster(280, 10, 40, 13, 14, 13), (FUCHSIA, PINK), "#8F2350", GREENS)])
save("gach-bong/art", 320, 262, [
    f'<defs>{shade("sky", "#F6CE73", "#F2A65E")}<clipPath id="fan"><path d="M28 236A132 132 0 0 1 292 236Z"/></clipPath></defs>',
    path("M18 236A142 142 0 0 1 302 236Z", BRICK), path("M23 236A137 137 0 0 1 297 236Z", OCHRE),
    '<g clip-path="url(#fan)">', rect(0, 90, 320, 150, "url(#sky)"), *[path(f"M160 236L{n(160 + 200 * math.cos(math.radians(a)))} {n(236 - 200 * math.sin(math.radians(a)))}L{n(160 + 200 * math.cos(math.radians(a + 9)))} {n(236 - 200 * math.sin(math.radians(a + 9)))}Z", "#FBE3A6", extra='opacity=".55"') for a in range(0, 180, 18)],
    circle(160, 214, 58, BRICK), path("M0 212Q40 204 80 212T160 212T240 212T320 212V240H0Z", TEAL), path("M0 224Q40 217 80 224T160 224T240 224T320 224V240H0Z", TEAL_DEEP), "</g>",
    lotus(160, 246, .78), lotus(86, 248, .5, -12), lotus(234, 248, .5, 12), gull(102, 156, .6, TEAL_DEEP), gull(222, 146, .7, TEAL_DEEP)])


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

# Kính Màu: ô cửa vòm nhọn, cửa sổ hoa hồng ở trên, tấm kính sáng để ghi tên ở dưới.
save("kinh-mau/art", 390, 700, [f'<defs>{glow("halo", "#7FA8FF", .55)}</defs>', circle(195, 230, 300, "url(#halo)"), path(lancet(195, 8, 374, 690), "#3A3A78"), path(lancet(195, 16, 360, 684), LEAD), glass_window("w", 195, 20, 350, 680, BLUES, 6, 17.5, 25),
    rose_window(195, 226, 146), rect(28, 382, 334, 290, LEAD), glass_border(31, 385, 328, 284, 17), rect(50, 404, 290, 246, PALE)])

# Đêm Paris: tháp mạ vàng giữa tia sáng và pháo hoa; hai tên nằm trên và dưới tháp.
save("dem-paris/art", 390, 400, [f'<defs>{DECO_SHADE}</defs>', eiffel(195, 396, 390), burst(72, 104, 40, GILT), burst(322, 82, 48, "#F3E7CC"), burst(306, 206, 24, GILT), burst(90, 214, 26, "#F3E7CC")])
save("dem-paris/frame", 390, 700, [f'<defs>{DECO_SHADE}</defs>', rays(195, 520, 640, 180, 360, 26, GILT, .13),
    *[path(f"M{i} {i + s}H{i + s}V{i}H{390 - i - s}V{i + s}H{390 - i}V{700 - i - s}H{390 - i - s}V{700 - i}H{i + s}V{700 - i - s}H{i}Z", stroke=c, width=w) for i, s, c, w in ((10, 16, "url(#gilt)", 3), (17, 16, "#8F6C2E", 1.5))]])


# Hollywood: màn ảnh giữa hai cánh màn nhung (ảnh cưới thay cho ngôi sao), bảng đèn ghi tên, thảm đỏ ở chân.
save("hollywood/art", 390, 700, [f'<defs>{us.STAR_SHADE}{glow("spot", "#FFFFFF", .95)}</defs>', rect(0, 0, 390, 700, us.INK), rect(40, 40, 310, 330, "#F4F5F8"), '<clipPath id="screen"><rect x="40" y="40" width="310" height="330"/></clipPath><g clip-path="url(#screen)">', rays(195, 212, 260, 0, 360, 20, us.SILVER, .7), "</g>", circle(195, 212, 130, "url(#spot)"), us.star(195, 218, 112),
    *[us.star(x, y, r, us.GOLD, False, t) for x, y, r, t in [(86, 104, 13, -10), (304, 104, 13, 10), (82, 316, 10, 0), (308, 316, 10, 0)]]])
save("hollywood/curtain", 390, 700, [f'<defs>{us.STAR_SHADE}</defs>', us.curtain(0, 62, 400, 34), us.curtain(390, 62, 400, 34, True), us.valance(390, 84, 4),
    rect(0, 560, 390, 140, "#0E0F14"), path("M120 600H270L352 700H38Z", us.CARPET), path("M126 600L46 700M264 600L344 700", stroke=us.GOLD, width=3), us.rope(34, 632, 92, 612, 26), us.rope(356, 632, 298, 612, 26), *[us.stanchion(x, y, .5) for x, y in [(34, 692), (92, 668), (356, 692), (298, 668)]],
    path("M18 366H372L384 604H6Z", us.CARPET, us.GOLD, 4), rect(36, 388, 318, 194, "#FFFDF6"), us.bulbs(25, 377, 340, 216, 22, 4)])


# Las Vegas: trái tim neon trên đại lộ đêm. `frame` có tim nhỏ hơn và phố thấp hơn, để tên nằm dưới ảnh cưới.
def vegas(y, size, ground, scale, photo):
    return [f'<defs>{glow("haze", us.PINK, .5)}</defs>', *[circle((i * 137 + 20) % 390, (i * 71 + 12) % 420, 1 + i % 3 * .5, "#FFFFFF", 'opacity=".75"') for i in range(34) if not photo or (i * 71 + 12) % 420 > 325], "" if photo else circle(195, y, 230, "url(#haze)"),
        us.strip(ground, scale, 390), rect(0, ground, 390, 700 - ground, "#12062A"), *[path(f"M{x} {ground + 2}L{n(195 + (x - 195) * 1.8)} 700", stroke=c, width=4, extra='opacity=".45"') for x, c in zip(range(15, 390, 60), (us.PINK, us.CYAN, us.LEMON) * 3)],
        us.neon_heart(195, y, size, fill="none" if photo else "#1C0B3A", width=6), us.neon_heart(195, y, size * (1.1 if photo else .92), us.CYAN, width=2.6)]


save("las-vegas/art", 390, 700, vegas(236, 1.82, 664, .52, False))
save("las-vegas/frame", 390, 700, vegas(178, 1.5, 686, .42, True))
(ROOT / "las-vegas/heart.svg").write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="194" height="174" viewBox="-97 -84 194 174" preserveAspectRatio="none"><path d="{us.HEART}"/></svg>\n')


# Miami: mái hiên sọc, đôi hồng hạc trước mặt trời, nhãn trắng ghi tên trên mặt nước. `frame` không có hồng hạc.
def miami(photo):
    birds = [] if photo else [circle(195, 232, 142, "#FFFFFF"), circle(195, 232, 130, us.SUNNY)]
    front = [] if photo else [group([path(us.HEART, us.HOT)], 195, 128, .2), us.flamingo(105, 306, .76), us.flamingo(285, 306, .76, -1)]
    return [*birds, *[us.fan_palm(x, y, r, t, c) for x, y, r, t, c in [(-6, 330, 150, 44, "#28A088"), (396, 330, 150, -44, "#28A088"), (-4, 408, 150, 66, us.PALM), (394, 408, 150, -66, us.PALM), (-8, 120, 104, 118, us.PALM), (398, 120, 104, -118, us.PALM)]],
        us.pool(436, width=390, bottom=700), *front, *[us.hibiscus(x, y, r, c, x) for x, y, r, c in [(28, 446, 34, us.HOT), (362, 446, 34, us.HOT), (24, 674, 30, us.CORAL), (366, 674, 30, us.CORAL)]], us.awning(390, 58, 13)]


save("miami/art", 390, 700, miami(False))
save("miami/frame", 390, 700, miami(True))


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
