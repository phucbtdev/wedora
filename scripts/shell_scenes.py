"""Tranh của mẫu Minh Châu: một vỏ sò trắng xà cừ và một viên ngọc trai lớn.

Chỉ có hai hình, nên độ sang nằm ở ánh sáng: mỗi gân sò một mặt sáng một mặt tối, xà cừ ngả hồng, kem rồi xanh rất nhạt.
"""
import math

from drawing import H, W, circle, ellipse, group, n, path, rect, recolor

WHITE, PEARL, MIST, INK, ROSE, ROSE_LIGHT, SHADOW = "#FFFFFF", "#FBF8F6", "#EDE4E0", "#33292A", "#B98470", "#EBC8B8", "#8D7470"


def stops(items):
    return "".join(f'<stop offset="{o}" stop-color="{c}"' + (f' stop-opacity="{a[0]}"' if a else "") + "/>" for o, c, *a in items)


DEFS = "".join([
    '<linearGradient id="rosy" x2="1" y2="1">' + stops(((0, "#9F6754"), (.3, "#F0CDBE"), (.5, "#BF8874"), (.72, "#F8E0D5"), (1, "#A8705C"))) + "</linearGradient>",
    '<radialGradient id="ball" cx=".5" cy=".5" r=".5" fx=".36" fy=".3">' + stops(((.08, WHITE), (.3, "#FFFBF9"), (.56, "#F5E8E3"), (.78, "#E0CECB"), (.94, "#C8B6B8"), (1, "#D6C7C7"))) + "</radialGradient>",
    '<radialGradient id="glint">' + stops(((0, WHITE, 1), (.5, WHITE, .85), (1, WHITE, 0))) + "</radialGradient>",
    '<filter id="haze" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter>',
])


def pearl(x, y, r):
    """Ngọc trai: bóng đổ mềm, thân ngả hồng xám và một đốm sáng."""
    return group([ellipse(r * .12, r * .78, r * .95, r * .5, SHADOW, 'opacity=".5" filter="url(#haze)"') if r > 14 else "", circle(0, 0, r, "url(#ball)"), ellipse(-r * .34, -r * .4, r * .3, r * .22, "url(#glint)", f'transform="rotate(-38 {n(-r * .34)} {n(-r * .4)})"')], x, y)


def shell(x, y, reach, spread=82, ribs=13, hub=0, name="s", gold=1.6, side=.64):
    """Vỏ sò xoè lên từ gốc (x, y). `reach` là độ dài gân giữa, gân hai bên ngắn dần theo `side`."""
    step = math.radians(2 * spread / ribs)
    at = lambda a, r: (x + math.sin(a) * r, y - math.cos(a) * r)
    length = lambda a: reach * (side + (1 - side) * max(0, math.cos(a * 90 / spread)) ** .8)
    defs, lit, rim = [], [], ""
    for i in range(ribs):
        a0 = -math.radians(spread) + step * i
        a1, mid = a0 + step, a0 + step / 2
        (x0, y0), (x1, y1) = at(a0, length(a0)), at(a1, length(a1))
        (h0, k0), (h1, k1) = at(a0, hub), at(a1, hub)
        bulge = math.hypot(x1 - x0, y1 - y0) * .58
        arc = f"A{n(bulge)} {n(bulge)} 0 0 1 {n(x1)} {n(y1)}"
        m = length(mid) * .7
        (gx0, gy0), (gx1, gy1) = at(a0, m), at(a1, m)
        defs.append(f'<linearGradient id="{name}{i}" gradientUnits="userSpaceOnUse" x1="{n(gx0)}" y1="{n(gy0)}" x2="{n(gx1)}" y2="{n(gy1)}">' + stops(((0, "#CDBBB8"), (.16, "#EFE5E1"), (.45, WHITE), (.72, "#F8F1EE"), (1, "#D5C5C2"))) + "</linearGradient>")
        d = f"M{n(h0)} {n(k0)}L{n(x0)} {n(y0)}{arc}L{n(h1)} {n(k1)}Z"
        lit.append(path(d, f"url(#{name}{i})"))
        rim += (f"M{n(x0)} {n(y0)}" if not i else "") + arc
    outline = f"M{n(at(-math.radians(spread), hub)[0])} {n(at(-math.radians(spread), hub)[1])}L" + rim[1:] + f"L{n(at(math.radians(spread), hub)[0])} {n(at(math.radians(spread), hub)[1])}Z"
    sheen = f'<radialGradient id="{name}x" gradientUnits="userSpaceOnUse" cx="{n(x)}" cy="{n(y)}" r="{n(reach * 1.02)}">' + stops(((0, "#A88983", .62), (.2, "#DDBFB6", .42), (.42, "#FBE9E1", .3), (.62, "#DCE7EA", .34), (.8, "#FBE3DB", .36), (1, WHITE, .1))) + "</radialGradient>"
    return f'<defs>{"".join(defs)}{sheen}</defs>' + path(outline, SHADOW, extra='opacity=".28" filter="url(#haze)" transform="translate(4 10)"') + "".join(lit) + path(outline, f"url(#{name}x)") + (path(rim, stroke="url(#rosy)", width=gold) if gold else "")


def air(w, h):
    """Nền trắng hồng rất nhạt, sáng dần xuống chân."""
    return f'<defs><linearGradient id="air" x2="0" y2="1">' + stops(((0, "#EFE5E1"), (.55, "#F8F3F0"), (1, PEARL))) + "</linearGradient></defs>" + rect(0, 0, w, h, "url(#air)")


# ---------- Ảnh mẫu ----------
DRESS = {"#E6D3AB": "#4B3F41", "#C9B48C": INK, "#DCC79B": "#3F3436", "#E8705A": "#F0CDBE", "#F2A08C": WHITE, "#FFFDF6": WHITE, "#F0E6CC": "#EDE0DB"}


def photo_1(couple):
    """Hai người đứng trước một vỏ sò lớn."""
    return [f"<defs>{DEFS}</defs>", air(W, H), shell(400, 880, 760, 72, 13, gold=3), ellipse(400, 902, 250, 20, SHADOW, 'opacity=".4"'), couple]


def photo_2():
    """Nhẫn ngọc trai trong vỏ sò."""
    band = ellipse(6, 20, 112, 104, "none", f'stroke="{SHADOW}" stroke-width="16" opacity=".4" filter="url(#haze)"') + ellipse(0, 0, 112, 108, "none", 'stroke="#8F5A48" stroke-width="17"') + ellipse(0, -2, 112, 108, "none", 'stroke="url(#rosy)" stroke-width="12"')
    return [f"<defs>{DEFS}</defs>", air(W, H), shell(400, 900, 700, 80, 15, gold=3), group([band], 400, 690), pearl(400, 562, 62)]


def photo_3():
    """Một chuỗi ngọc lớn dần về giữa."""
    beads, a, r = [(400, 520, 33)], 0, 33
    while a < 1.5:
        # Hạt sau chạm hạt trước, nên góc tính theo tổng hai bán kính
        small = max(14, r - 1.7)
        a += (r + small + 1) / math.hypot(262 * math.cos(a), 470 * math.sin(a))
        r = small
        beads += [(400 + s * 262 * math.sin(a), 50 + 470 * math.cos(a), r) for s in (1, -1)]
    return [f"<defs>{DEFS}</defs>", air(W, H), path("M0 800C240 700 560 880 800 740V1000H0Z", "#EADCD6"), path("M0 800C240 700 560 880 800 740", stroke="url(#rosy)", width=3), *[pearl(*b) for b in beads], path("M400 552V590", stroke="url(#rosy)", width=6), pearl(400, 656, 68)]


def shell_scenes(garden_couple):
    return {"minh-chau": (lambda: photo_1(recolor(garden_couple(), DRESS)), photo_2, photo_3)}
