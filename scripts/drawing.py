"""Các nét vẽ SVG cơ bản, dùng chung khi vẽ ảnh mẫu."""
import math

W, H = 800, 1000


def n(x):
    return f"{x:.1f}".rstrip("0").rstrip(".")


def rect(x, y, w, h, fill, rx=0, extra=""):
    return f'<rect x="{n(x)}" y="{n(y)}" width="{n(w)}" height="{n(h)}" rx="{n(rx)}" fill="{fill}" {extra}/>'


def circle(x, y, r, fill, extra=""):
    return f'<circle cx="{n(x)}" cy="{n(y)}" r="{n(r)}" fill="{fill}" {extra}/>'


def ellipse(x, y, rx, ry, fill, extra=""):
    return f'<ellipse cx="{n(x)}" cy="{n(y)}" rx="{n(rx)}" ry="{n(ry)}" fill="{fill}" {extra}/>'


def path(d, fill="none", stroke=None, width=0, extra=""):
    line = f'stroke="{stroke}" stroke-width="{n(width)}" stroke-linecap="round" stroke-linejoin="round"' if stroke else ""
    return f'<path d="{d}" fill="{fill}" {line} {extra}/>'


def group(items, x=0, y=0, scale=1, rotate=0):
    return f'<g transform="translate({n(x)} {n(y)}) rotate({n(rotate)}) scale({scale:.3f})">{"".join(items)}</g>'


def flower(x, y, r, petal, heart, turn=0, petals=5):
    items = [f'<ellipse cx="0" cy="{n(-r * .62)}" rx="{n(r * .4)}" ry="{n(r * .5)}" fill="{petal}" transform="rotate({n(360 / petals * i)})"/>' for i in range(petals)]
    return group([*items, circle(0, 0, r * .26, heart)], x, y, 1, turn)


def rose(x, y, r, dark, mid, light):
    return "".join([
        circle(x, y, r, dark), circle(x - r * .12, y - r * .12, r * .76, mid),
        path(f"M{n(x - r * .5)} {n(y)}A{n(r * .5)} {n(r * .5)} 0 0 1 {n(x + r * .42)} {n(y - r * .22)}M{n(x + r * .5)} {n(y + r * .08)}A{n(r * .5)} {n(r * .5)} 0 0 1 {n(x - r * .28)} {n(y + r * .42)}", stroke=dark, width=r * .13),
        circle(x, y, r * .2, light),
    ])


def leaf(x, y, size, turn, fill):
    return path(f"M0 0C{n(size * .32)} {n(-size * .3)} {n(size * .3)} {n(-size * .75)} 0 {n(-size)}C{n(-size * .3)} {n(-size * .75)} {n(-size * .32)} {n(-size * .3)} 0 0Z", fill, extra=f'transform="translate({n(x)} {n(y)}) rotate({n(turn)})"')


def double_joy(x, y, scale, color, width=5):
    d = "M22 2V24M3 10H41M8 23H36M11 31H33V42H11ZM14 46L17 53M30 46L27 53M9 65H35V86H9ZM70 2V24M51 10H89M56 23H84M59 31H81V42H59ZM62 46L65 53M78 46L75 53M57 65H83V86H57ZM0 57H92"
    return f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{width}" transform="translate({n(x - 46 * scale)} {n(y - 44 * scale)}) scale({scale})"/>'


def glow(name, color, opacity=.55):
    return f'<radialGradient id="{name}"><stop offset="0" stop-color="{color}" stop-opacity="{opacity}"/><stop offset="1" stop-color="{color}" stop-opacity="0"/></radialGradient>'


def shade(name, top, bottom):
    return f'<linearGradient id="{name}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{top}"/><stop offset="1" stop-color="{bottom}"/></linearGradient>'


def recolor(svg, colors):
    """Đổi màu một hình đã vẽ, để dùng lại ở mẫu khác."""
    for old, new in colors.items():
        svg = svg.replace(old, new)
    return svg


def tile(name, ground, corner, petal, dot):
    """Viên gạch bông 100×100: bốn góc ghép lại thành vòng tròn, giữa là hoa bốn cánh."""
    corners = "".join(circle(x, y, 40, corner) + circle(x, y, 28, ground) + circle(x, y, 17, dot) + circle(x, y, 7, corner) for x in (0, 100) for y in (0, 100))
    petals = "".join(path("M50 50C38 38 36 24 50 10C64 24 62 38 50 50Z", petal, extra=f'transform="rotate({t} 50 50)"') for t in (0, 90, 180, 270))
    buds = "".join(path("M50 44C46 38 46 33 50 27C54 33 54 38 50 44Z", dot, extra=f'transform="rotate({t} 50 50)"') for t in (45, 135, 225, 315))
    return f'<symbol id="{name}" viewBox="0 0 100 100">{rect(0, 0, 100, 100, ground)}{corners}{petals}{buds}{circle(50, 50, 9, corner)}{circle(50, 50, 4, ground)}</symbol>'


def tiles(name, x, y, size, columns, rows, line):
    items = [f'<use href="#{name}" x="{n(x + size * c)}" y="{n(y + size * r)}" width="{n(size)}" height="{n(size)}"/>' for r in range(rows) for c in range(columns)]
    grid = "".join(f"M{n(x + size * c)} {n(y)}v{n(size * rows)}" for c in range(columns + 1)) + "".join(f"M{n(x)} {n(y + size * r)}h{n(size * columns)}" for r in range(rows + 1))
    return "".join(items) + path(grid, stroke=line, width=1.5)


def wave(y, height, length, color, shift=0, bottom=1000, width=800):
    """Dải sóng cắt giấy, đổ kín xuống tới `bottom`."""
    x = -length + shift
    d = f"M{n(x)} {n(y)}"
    while x < width + length:
        d += f"q{n(length / 4)} {n(-height)} {n(length / 2)} 0t{n(length / 2)} 0"
        x += length
    return path(f"{d}V{n(bottom)}H{n(-length)}Z", color)


def gull(x, y, s, color):
    return path(f"M{n(x - 26 * s)} {n(y - 6 * s)}Q{n(x - 12 * s)} {n(y - 20 * s)} {n(x)} {n(y)}Q{n(x + 12 * s)} {n(y - 20 * s)} {n(x + 26 * s)} {n(y - 6 * s)}", stroke=color, width=4 * s)


def palm(x, y, s, trunk, green, turn=0):
    fronds = "".join(path("M0 0C40 -46 110 -52 158 0C112 -22 60 -18 0 0Z", green, extra=f'transform="rotate({t}) scale({f} 1)"') for t, f in [(-20, 1), (24, .9), (62, .8), (-66, .8), (-108, .85), (160, .95), (196, 1), (112, .7)])
    return group([path("M-9 0C4 120 -6 250 -34 360H4C22 250 22 110 9 0Z", trunk), fronds, circle(-8, 10, 11, trunk), circle(10, 12, 11, trunk)], x, y, s, turn)


def sprig(points, size, ink, width=3, fill="none"):
    """Cành lá nét mực: lá chỉ có viền."""
    d = f"M{n(points[0][0])} {n(points[0][1])}" + "".join(f"L{n(x)} {n(y)}" for x, y in points[1:])
    items = [path(d, stroke=ink, width=width)]
    for i in range(1, len(points)):
        (x0, y0), (x1, y1) = points[i - 1], points[i]
        turn = math.degrees(math.atan2(y1 - y0, x1 - x0)) + 90
        for side in ((-48, 48) if i < len(points) - 1 else (-48, 0, 48)):
            k = size * (1 - .35 * i / len(points))
            items.append(path(f"M0 0C{n(k * .34)} {n(-k * .3)} {n(k * .28)} {n(-k * .75)} 0 {n(-k)}C{n(-k * .28)} {n(-k * .75)} {n(-k * .34)} {n(-k * .3)} 0 0ZM0 0V{n(-k * .72)}", fill, ink, width, f'transform="translate({n(x1)} {n(y1)}) rotate({n(turn + side)})"'))
    return "".join(items)


def curve(p0, p1, p2, steps):
    """Các điểm trên một đường cong bậc hai."""
    return [tuple((1 - t) ** 2 * a + 2 * t * (1 - t) * b + t * t * c for a, b, c in zip(p0, p1, p2)) for t in (i / steps for i in range(steps + 1))]


def paper_flower(x, y, r, petal, vein, turn=0):
    """Hoa giấy: ba cánh mỏng, nhuỵ trắng."""
    return group([path(f"M0 0C{n(-r * .8)} {n(-r * .3)} {n(-r * .5)} {n(-r)} 0 {n(-r * 1.15)}C{n(r * .5)} {n(-r)} {n(r * .8)} {n(-r * .3)} 0 0ZM0 0V{n(-r * .8)}", petal, vein, r * .06, f'transform="rotate({t})"') for t in (0, 120, 240)] + [circle(0, 0, r * .16, "#FFF6E0")], x, y, 1, turn)


def bougainvillea(spots, colors, vein, green):
    """Chùm hoa giấy theo danh sách (x, y, cỡ); lá nằm dưới hoa."""
    leaves = "".join(leaf(x, y, r * 1.7, (i * 67) % 360, green[i % len(green)]) for i, (x, y, r) in enumerate(spots))
    return leaves + "".join(paper_flower(x, y, r, colors[i % len(colors)], vein, (i * 41) % 120) for i, (x, y, r) in enumerate(spots))
