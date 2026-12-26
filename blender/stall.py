# 海邊攤位。位置與高度沿用 src/js/10-stall.js（貨物會擺在籃子上，不能改）
from parts import *

TOP = [(0, '#2f5f8f'), (0.32, '#e6e0d2'), (0.38, '#b23a35'), (0.70, '#e6e0d2'), (0.76, '#3f7f5a'), (0.94, '#e6e0d2')]


def basket(x, y, z, h, m, paper):
    W, D, T = 0.68, 0.42, 0.012
    it = []
    for e in (-1, 1):
        for i in range(17):
            it.append(((x - W / 2 + W * i / 16, y + h / 2, z + e * D / 2), (0.014, h - 0.02, T)))
        for i in range(1, 11):
            it.append(((x + e * W / 2, y + h / 2, z - D / 2 + D * i / 11), (T, h - 0.02, 0.014)))
        for t, w in ((0.04, 0.07), (0.36, 0.026), (0.68, 0.026)):
            it.append(((x, y + h * t + 0.012, z + e * D / 2), (W, w, T * 1.5)))
            it.append(((x + e * W / 2, y + h * t + 0.012, z), (T * 1.5, w, D)))
    o = [bars('b', it, m)]
    # 上緣翻邊、四角立柱、把手
    for e in (-1, 1):
        o.append(box('r', (0.735, 0.05, 0.034), (x, y + h - 0.003, z + e * 0.215), m, 0.01))
        o.append(box('r', (0.034, 0.05, 0.44), (x + e * 0.35, y + h - 0.003, z), m, 0.01))
        for f in (-1, 1):
            o.append(box('c', (0.04, h - 0.03, 0.04), (x + e * 0.33, y + h / 2 - 0.01, z + f * 0.2), m, 0.012))
        o.append(tube('h', [(x + e * 0.365, y + h - 0.01, z - 0.07), (x + e * 0.375, y + h - 0.075, z - 0.05), (x + e * 0.375, y + h - 0.075, z + 0.05), (x + e * 0.365, y + h - 0.01, z + 0.07)], 0.009, m, 10))
    q = [rng.uniform(0, 6) for _ in range(4)]

    def f(u, v):
        X, Z = (u - 0.5) * 0.66, (v - 0.5) * 0.4
        w = 0.010 * math.sin(X * 19 + q[0] + Z * 9) + 0.007 * math.sin(Z * 31 + q[1] - X * 13) + 0.005 * math.sin((X + Z) * 47 + q[2])
        lip = max(0, abs(v - 0.5) * 2 - 0.82) / 0.18
        return (x + X, y + h - 0.004 + w * (1 - lip) + lip * 0.028, z + Z * (1 + 0.04 * lip))

    o.append(grid('news', 14, 10, f, paper))
    return o


def crate(at, ry, a, b):
    o = []
    for k in range(3):
        for e in (-1, 1):
            o.append(box('p', (0.62, 0.088, 0.016), (0, 0.06 + k * 0.115, e * 0.2), a if (k + e) % 2 else b, 0.004, wob=0.002, cuts=3))
            o.append(box('p', (0.016, 0.088, 0.4), (e * 0.31, 0.06 + k * 0.115, 0), b if (k + e) % 2 else a, 0.004))
    for e in (-1, 1):
        for f in (-1, 1):
            o.append(box('c', (0.036, 0.36, 0.036), (e * 0.288, 0.18, f * 0.178), b, 0.004))
    for i in range(5):
        o.append(box('f', (0.6, 0.012, 0.07), (0, 0.02, (i - 2) * 0.078), a, 0))
    return put(o, G(at, ry))


def stool(m, at, ry):
    """紅色塑膠椅，原點在椅子中央"""
    o = [box('t', (0.3, 0.026, 0.3), (0, 0.168, 0), m, 0.012)]
    for e in (-1, 1):
        o += [box('k', (0.288, 0.055, 0.012), (0, 0.14, e * 0.142), m, 0.004), box('k', (0.012, 0.055, 0.288), (e * 0.142, 0.14, 0), m, 0.004)]
        o += [box('k', (0.3, 0.026, 0.012), (0, -0.05, e * 0.152), m, 0.003), box('k', (0.012, 0.026, 0.3), (e * 0.152, -0.05, 0), m, 0.003)]
        o += [box('g', (0.2, 0.004, 0.012), (0, 0.182, e * 0.07), m, 0), box('g', (0.012, 0.004, 0.2), (e * 0.07, 0.182, 0), m, 0)]
        for f in (-1, 1):
            o.append(tube('l', [(e * 0.128, 0.16, f * 0.128), (e * 0.158, -0.178, f * 0.158)], [0.019, 0.026], m, 9))
    o.append(ring('h', (0, 0.182, 0), 0.03, 0.005, m, 14, 5, 'y'))
    return put(o, G(at, ry))


def build():
    steel = m_steel('不鏽鋼', '#c4c8ca', 0.3, 0.25)
    wa, wb = m_wood('木條A', '#b48a58', '#94703f'), m_wood('木條B', '#94683c', '#6f4a28')
    blue, red, green = (m_plain(n, c, 0.42, 0, dust=d) for n, c, d in (('藍籃', '#4f7f95', '#7fa2ae'), ('紅籃', '#b5544a', '#cf857a'), ('綠籃', '#5f8a70', '#8dab93')))
    paper = m_stripe('報紙', 'z', 0.021, [(0, '#e6dfcf'), (0.42, '#a19a8c')], 0.95, ('x', 0.15, [(0, '#ffffff'), (0.9, '#ece6d8')]), weave=60)
    o = []
    for x, a, b in ((-0.72, blue, red), (0, red, green), (0.72, blue, blue)):
        o += basket(x, 0, 0.45, 0.42, a, paper) + basket(x, 0.78, -0.41, 0.36, b, paper)
    # 折疊桌
    o.append(box('table', (2.25, 0.034, 1.0), (0, 0.765, -0.18), steel, 0.01))
    for x in (-1.02, 1.02):
        for e in (-1, 1):
            o.append(tube('leg', [(x, 0.75, -0.18 + e * 0.42), (x * 0.95, 0.01, -0.18 - e * 0.42)], 0.018, steel, 12))
            o.append(ball('foot', (x * 0.95, 0.014, -0.18 - e * 0.42), 0.024, blue, (1, 0.7, 1), 8))
        o.append(tube('br', [(x * 0.975, 0.3, -0.4), (x * 0.975, 0.3, 0.04)], 0.011, steel, 8))
    # 格紋桌巾、前垂布
    ging = m_stripe('桌巾', 'x', 0.075, [(0, '#ece4d2'), (0.62, '#cf7d70')], 0.75, ('z', 0.075, [(0, '#ffffff'), (0.62, '#e2a89c')]))
    o.append(box('cloth', (2.4, 0.016, 1.12), (0, 0.789, -0.17), ging, 0.007, 1))
    nyl = m_stripe('帆布條', 'x', 0.37, TOP, 0.6)
    pl = lambda x: math.sin(x * 21) * 0.028 + math.sin(x * 37 + 1) * 0.012

    def skirt(u, v):
        x = (u - 0.5) * 2.42
        y = 0.79 - v * 0.42 - abs(math.sin(x * 10.5)) * 0.018 * v
        return (x, y, 0.392 + min(v * 6, 1) * 0.008 + pl(x) * v)

    o.append(grid('skirt', 84, 5, skirt, nyl))
    for e in (-1, 1):
        o.append(grid('side', 26, 3, lambda u, v: (e * (1.202 + 0.015 * v * math.sin(u * 30 + e)), 0.79 - v * (0.2 + 0.05 * math.sin(u * 3.1)), -0.72 + u * 1.11), ging))
    # 保麗龍箱、封箱膠帶、電子秤
    foam, tape = m_plain('保麗龍', '#eceae2', 0.92, 0.5, 260, dust='#cfc8b6'), m_plain('膠帶', '#b98d55', 0.3)
    o.append(box('foam', (0.72, 0.42, 0.46), (1.62, 0.21, -0.42), foam, 0.03, 2))
    o.append(box('lid', (0.75, 0.075, 0.49), (1.62, 0.45, -0.42), foam, 0.02, 2))
    o.append(box('tape', (0.055, 0.3, 0.505), (1.42, 0.345, -0.42), tape, 0))
    cream = m_plain('秤', '#e4e0d3', 0.45)
    o += [box('sc', (0.34, 0.1, 0.3), (1.62, 0.54, -0.42), cream, 0.025, 2), box('pan', (0.37, 0.014, 0.31), (1.62, 0.612, -0.42), steel, 0.005)]
    o += [box('scr', (0.23, 0.07, 0.008), (1.62, 0.545, -0.2715), m_plain('秤面', '#2b3a33', 0.4), 0)]
    o.append(lathe('bowl', [(0.0, 0.622), (0.09, 0.624), (0.125, 0.645), (0.13, 0.65), (0.12, 0.642), (0.088, 0.628), (0, 0.627)], steel, 30, (1.62, 0, -0.42)))
    # 紅塑膠椅
    o += stool(m_plain('紅椅', '#cf3327', 0.35, dust='#dd6a58'), (1.55, 0.2, 0.5), 0.4)
    # 木箱與椰子
    o += crate((-1.62, 0, -0.12), 0.14, wa, wb) + crate((-1.58, 0.37, -0.16), -0.1, wb, wa)
    cut = m_plain('椰肉', '#e9dfbf', 0.8)
    for i, (x, z, c) in enumerate(((-0.17, -0.07, '#7f9a4a'), (0.03, 0.08, '#8fa552'), (0.2, -0.06, '#76903f'), (-0.18, 0.1, '#94a85c'))):
        m = m_plain(f'椰子{i}', c, 0.55, 0.15, 60, dust='#a99a5a')
        a = (-1.58 + x, 0.7, -0.16 + z)
        o.append(lathe('coco', [(0, -0.115), (0.05, -0.105), (0.095, -0.05), (0.108, 0.01), (0.095, 0.065), (0.055, 0.108), (0.05, 0.112)], m, 24, a))
        o.append(lathe('cut', [(0.052, 0.105), (0.047, 0.119), (0, 0.121)], cut, 16, a))
        o.append(tube('straw', [(a[0], 0.8, a[2]), (a[0] + 0.03, 0.9, a[2] + 0.01), (a[0] + 0.065, 0.925, a[2] + 0.02)], 0.005, red, 8))
    # 紅白塑膠袋
    bag = m_stripe('紅白袋', 'x', 0.052, [(0, '#f3ebe6'), (0.5, '#d9564c')], 0.4)
    for i in range(5):
        def f(u, v, i=i):
            w = 1 if v < 0.28 else 1
            s = 0.45 + 0.8 * 0.55 * min(1, v / 0.28) if v < 0.28 else 1
            x = (u - 0.5) * 0.26 * min(1, s) + math.sin(v * 7 + i) * 0.012
            return (-1.2 + x, 0.83 - i * 0.012 - v * 0.42, 0.16 - i * 0.045 + math.sin(u * 9 + i * 1.7) * 0.018 + math.sin(v * 9 + i) * 0.014)
        o.append(grid('bag', 8, 9, f, bag))
    o.append(ring('hook', (-1.17, 0.84, 0.08), 0.04, 0.007, steel, 14, 6, 'z'))
    # 掛燈泡的竹竿
    bam = m_wood('竹竿', '#c9a864', '#a98645', '#e0c890')
    for x in (-1.35, 1.75):
        p = tube('pole', [(x, -0.05, -0.05), (x, 1.92, -0.05)], 0.021, bam, 14)
        attr(p, 'grain', verts(p)[:, [2, 0, 1]])
        o.append(p)
        for y in (0.3, 0.72, 1.1, 1.5):
            o.append(ring('node', (x, y, -0.05), 0.021, 0.004, bam, 12, 4, 'y'))
    main = join('stall_main', o)
    # 大傘：八片布，邊緣下垂
    A, B = m_plain('傘紅', '#b5483f', 0.8, 0.2, 260, dust='#cb7466'), m_plain('傘米', '#ece5d6', 0.8, 0.2, 260, dust='#d3c5a6')
    u = []
    for i in range(16):
        a0 = i * math.pi / 8

        def f(s, t, a0=a0):
            a = a0 + s * math.pi / 8
            k = ((a / (math.pi / 4)) % 1) * 2 - 1  # 傘骨之間布面內凹
            sag = (1 - k * k) * 0.055
            if t <= 0.8:
                r = t / 0.8
                return (math.sin(a) * 1.7 * r * (1 - sag * 0.5 * r), 2.7 - 0.5 * r**1.12 - sag * r, math.cos(a) * 1.7 * r * (1 - sag * 0.5 * r))
            d = (t - 0.8) / 0.2
            r = 1.7 * (1 - sag * 0.5) + 0.03 * d
            return (math.sin(a) * r, 2.2 - sag - d * (0.12 + 0.05 * abs(math.sin(a * 8))), math.cos(a) * r)

        u.append(grid('pan', 4, 10, f, B if i % 2 else A))
    for i in range(8):
        a = i * math.pi / 4
        s, c = math.sin(a), math.cos(a)
        u += [tube('rib', [(0, 2.66, 0), (s * 0.85, 2.44, c * 0.85), (s * 1.68, 2.185, c * 1.68)], 0.009, steel, 8), tube('st', [(0, 2.08, 0), (s * 0.9, 2.41, c * 0.9)], 0.007, steel, 8)]
    u += [tube('mast', [(0, -0.1, 0), (0, 2.76, 0)], 0.026, steel, 16), ball('tip', (0, 2.77, 0), 0.045, wb, seg=12), lathe('hub', [(0.03, 2.03), (0.045, 2.05), (0.045, 2.11), (0.03, 2.13)], steel, 14)]
    sack = m_plain('沙包', '#8d9a86', 0.95, 0.4, 200, dust='#b3a783')
    for k, (x, z, r) in enumerate(((0.2, 0.02, 0.2), (-0.2, 0.04, -0.3), (0.0, 0.03, 1.4))):
        b = box('sack', (0.42, 0.15, 0.27), (0, 0, 0), sack, 0.06, 3)
        put(b, G((x, 0.05 + (0.12 if k == 2 else 0), z), r))
        u.append(b)
    um = join('stall_umbrella', u)
    put(um, G((0.35, 0, -0.85), 0, 0.1, 0.09))
    # 地上的藍白紅帆布
    t = m_stripe('地布', 'x', 2.15, [(0, '#3d6f9f'), (1 / 6, '#e8e3d4'), (2 / 6, '#3d6f9f'), (3 / 6, '#e8e3d4'), (4 / 6, '#b8483f'), (5 / 6, '#e8e3d4')], 0.75, sand=0.75)

    def f(a, b):
        x, z = (a - 0.5) * 4.3, (b - 0.5) * 2.5
        e = max(abs(a - 0.5), abs(b - 0.5)) * 2
        y = 0.02 + (math.sin(x * 5 + z * 3) * 0.5 + math.sin(x * 11 - z * 7) * 0.3) * 0.011 + (0.02 * math.sin(x * 9 + z * 13) if e > 0.93 else 0)
        return (0.1 + x + 0.03 * math.sin(z * 5), y, -0.05 + z + 0.03 * math.sin(x * 4))

    tarp = join('stall_tarp', [grid('tarp', 56, 34, f, t)])
    return [main, um, tarp]


BOOST = {'stall_umbrella': 0.5, 'stall_tarp': 0.4}
