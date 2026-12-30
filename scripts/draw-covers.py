"""Vẽ tranh bìa của ba mẫu Gạch Bông, Sóng Biển và Giấy Trắng vào src/templates/<mẫu>/.

Chạy từ thư mục gốc: python3 scripts/draw-covers.py
`art.svg` là tranh đủ, `frame.svg` là phần đặt quanh ảnh cưới.
"""
from pathlib import Path

from drawing import bougainvillea, circle, curve, glow, group, gull, n, palm, path, rect, shade, sprig, tiles, wave
from sample_scenes import BLUSH, BRICK, FLOOR, FUCHSIA, GREENS, INK, OCHRE, PAPER, PINK, SEA, SEA_LIGHT, SEA_MID, SHELL, SUNSET, TEAL, cluster, lotus, shutter

ROOT = Path("src/templates")


def save(name, width, height, items):
    (ROOT / f"{name}.svg").write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="0 0 {width} {height}">{"".join(items)}</svg>\n')


# Gạch Bông: ô cửa vòm giữa hai cánh lá sách, hoa giấy rủ từ trên xuống.
flowers = bougainvillea(cluster(36, 34, 36, 22, 2, 14) + cluster(354, 34, 36, 22, 5, 14) + cluster(130, 18, 38, 12, 9, 12) + cluster(262, 18, 38, 12, 14, 12), (FUCHSIA, PINK), "#8F2350", GREENS)
opening = "M85 404V190C85 124 134 80 195 80S305 124 305 190V404Z"
hole = path(f"M69 416V190C69 114 126 64 195 64S321 114 321 190V416Z{opening}", PAPER, extra='fill-rule="evenodd"') + path("M69 416V190C69 114 126 64 195 64S321 114 321 190V416", stroke=BRICK, width=3)
frame = [shutter(6, 166, 56, 250, 52), shutter(328, 166, 56, 250, 331), hole, rect(56, 410, 278, 13, BRICK, 3), flowers]
view = [path(opening, "url(#dusk)"), circle(195, 232, 84, "url(#sun)"), circle(195, 232, 44, "#F6CE73"), path("M85 312C120 290 160 300 195 306S270 288 305 300V404H85Z", "#8DAE6F"), path("M85 338C130 322 180 338 220 332S285 326 305 330V404H85Z", GREENS[0]),
        path("M85 366C130 358 250 358 305 366V404H85Z", TEAL), gull(150, 176, .7, TEAL), gull(236, 160, .55, TEAL),
        lotus(195, 398, .52), lotus(146, 400, .34, -14), lotus(244, 400, .34, 14)]
save("gach-bong/art", 390, 424, [f'<defs>{shade("dusk", "#F8E3B0", "#F3BE94")}{glow("sun", "#FFF1C9", .9)}</defs>', *view, *frame])
save("gach-bong/frame", 390, 424, frame)
save("gach-bong/tiles", 392, 56, [f"<defs>{FLOOR}</defs>", tiles("gach", 0, 0, 56, 7, 1, "#D8C39A")])


# Sóng Biển: mặt trời chạm biển, các lớp sóng cắt giấy đổ xuống phần chữ.
def sea(y):
    return [wave(y, 9, 190, SEA_LIGHT, 20, 430, 390), wave(y + 26, 10, 220, "#3E979F", 110, 430, 390), wave(y + 54, 11, 240, SEA_MID, 40, 430, 390), wave(y + 84, 12, 260, "#155E6E", 170, 430, 390), wave(y + 114, 12, 280, SEA, 70, 430, 390)]


boat = [path("M4 -92C44 -62 56 -30 58 -8H4Z", "#FFFDF6"), path("M-4 -80C-24 -54 -38 -28 -40 -8H-4Z", SHELL), rect(-2, -98, 4, 98, "#7A4F35", 2), path("M-60 0H68C62 22 48 30 30 30H-32C-48 30 -56 18 -60 0Z", "#FFFDF6"), path("M-57 9H65C62 16 60 19 56 23H-50C-53 19 -55 15 -57 9Z", SEA_MID)]
save("song-bien/art", 390, 430, [
    f'<defs>{shade("sky", "#FFB99A", "#FFF0D2")}{glow("sun", "#FFF6D8", .95)}</defs>', rect(0, 0, 390, 430, "url(#sky)"), circle(195, 252, 190, "url(#sun)"), circle(195, 250, 92, SUNSET),
    *[rect(x, y, w, 5, "#FFF0D2", 2.5, 'opacity=".55"') for x, y, w in [(128, 214, 74), (176, 232, 96), (112, 250, 60)]],
    gull(96, 118, .8, SEA), gull(136, 88, .6, SEA), gull(248, 104, .55, SEA), palm(352, 150, .62, "#7A4F35", SEA), palm(392, 196, .5, "#7A4F35", SEA_MID), *sea(290)[:1], group(boat, 178, 288, .92, -3), *sea(290)[1:]])
save("song-bien/frame", 390, 430, sea(290))

# Giấy Trắng: hai cành lá nét mực uốn vào nhau quanh một vòng tròn phấn.
branches = [sprig(curve((214, 372), (66, 330), (84, 112), 10), 46, INK, 1.6), sprig(curve((176, 372), (324, 330), (306, 112), 10), 46, INK, 1.6)]
rings = [circle(180, 226, 34, "none", f'stroke="{INK}" stroke-width="1.6"'), circle(180, 226, 29, "none", f'stroke="{INK}" stroke-width="1.6"'), circle(212, 226, 34, "none", f'stroke="{INK}" stroke-width="1.6"'), circle(212, 226, 29, "none", f'stroke="{INK}" stroke-width="1.6"')]
save("giay-trang/art", 390, 390, [circle(195, 220, 118, "#F3DFD4"), *branches, *rings])
