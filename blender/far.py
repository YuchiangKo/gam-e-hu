# 遠景：三座山、山城小屋、貨櫃輪、橋式起重機、碼頭、防波堤與燈塔、漁船。y=0 是海平面
from parts import *

SHOPS = ['#b5483c', '#35648f', '#d29a3a', '#5f8f6a', '#c9c4b6', '#8a4f3c']
bump = lambda u, v, a, b, s: np.exp(-((u - a) ** 2 + (v - b) ** 2) * s)


def f0(u, v):  # 與 src/js/04-sky-sea.js、06-street.js 的山形相同
    return (bump(u, v, -0.12, 0, 7) ** 0.8 * 1.02 + bump(u, v, 0.32, 0.1, 9) * 0.6 + bump(u, v, -0.5, 0.05, 14) * 0.34) * (1 + 0.05 * np.sin(u * 13 + v * 9) + 0.03 * np.sin(u * 27 - v * 15)) - 0.09


def fs(sd):
    return lambda u, v: (bump(u, v, sd * 0.3, -0.1, 2.2) * 0.95 + bump(u, v, -sd * 0.35, 0.15, 5) * 0.5) * (1 + 0.07 * np.sin(u * 17 + v * 13)) - 0.16


HILLS = [('hill0', 190, 120, 74, f0, 1.0), ('hill1', 230, 220, 70, fs(-1), 0.55), ('hill2', 250, 200, 92, fs(1), 0.6)]


def vnoise(x, y, seed):
    r = np.random.RandomState(seed).rand(64, 64)
    i, j = np.floor(x).astype(int), np.floor(y).astype(int)
    a, b = x - i, y - j
    a, b = a * a * (3 - 2 * a), b * b * (3 - 2 * b)
    g = lambda p, q: r[p % 64, q % 64]
    return (g(i, j) * (1 - a) + g(i + 1, j) * a) * (1 - b) + (g(i, j + 1) * (1 - a) + g(i + 1, j + 1) * a) * b


def m_forest():
    k = N('山林')
    p = k.pos()
    v = k.n('TexVoronoi', {'Vector': p, 'Scale': 0.42})
    d, tone = v.outputs['Distance'], k.n('SeparateColor', {0: v.outputs['Color']}).outputs[0]
    c = k.mix(tone, '#3f6a3a', '#7f9f52')
    c = k.mix(k.ramp(k.noise(p, 0.035, 4), 0.42, 0.62), c, k.mix(tone, '#2f5a3c', '#5f8a4c'))
    c = k.mix(k.math('MULTIPLY', k.ramp(d, 0.35, 0.85), 0.7), c, '#1f3a28')
    nz = k.n('SeparateXYZ', {0: k.n('NewGeometry').outputs['Normal']}).outputs[2]
    z = k.n('SeparateXYZ', {0: p}).outputs[2]
    st = k.noise(k.scale(p, (0.12, 0.12, 0.6)), 1, 6, 0.7)
    rock = k.mix(k.ramp(st, 0.35, 0.65), '#6f695c', '#a69c86')
    rf = k.math('MAXIMUM', k.math('MULTIPLY', k.ramp(nz, 0.5, 0.36), k.ramp(k.noise(p, 0.09, 3), 0.4, 0.56)), k.ramp(k.math('ADD', z, k.math('MULTIPLY', st, 5)), 5.4, 3.4))
    c = k.mix(rf, c, rock)
    k.bump(k.math('SUBTRACT', 1.0, d), 0.9, 1.6)
    return k.out(c, 0.95)


def hill(name, w, d, h, f, rough, mat):
    nu, nv = 120, 84
    u, v = np.meshgrid(np.linspace(-1, 1, nu + 1), np.linspace(-1, 1, nv + 1))
    base = np.maximum(0, f(u, v))
    x, z = u * w / 2, v * d / 2
    rid = 1 - np.abs(vnoise(x * 0.055 + 9, z * 0.055 + 3, 4) * 2 - 1)
    rid2 = 1 - np.abs(vnoise(x * 0.13 + 5, z * 0.13 + 7, 5) * 2 - 1)
    k = np.clip(base * 5, 0, 1)
    y = base * h * (1 + rough * k * ((rid - 0.6) * 0.2 + (rid2 - 0.6) * 0.09)) - 3
    y += k * (vnoise(x * 0.4, z * 0.4, 6) - 0.4) * 2.2
    vs = np.c_[x.ravel(), y.ravel(), z.ravel()]
    n = nu + 1
    fc = []
    for j in range(nv):
        for i in range(nu):
            q = (j * n + i, (j + 1) * n + i, (j + 1) * n + i + 1, j * n + i + 1)
            if max(vs[a][1] for a in q) > -2.2:
                fc.append(q)
    o = raw(name, vs.tolist(), fc, mat)
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bmesh.ops.delete(bm, geom=[a for a in bm.verts if not a.link_faces], context='VERTS')
    uv = bm.loops.layers.uv.new('UVMap')
    for fa in bm.faces:
        for l in fa.loops:
            l[uv].uv = (l.vert.co.x / w + 0.5, l.vert.co.y / w + 0.5 + l.vert.co.z / w * 0.4)
    bm.to_mesh(o.data)
    bm.free()
    return o


def m_far(name, c, dust='#8f8778', sc=0.5, am=0.4, d=1.2):
    k = N(name)
    p = k.pos()
    s = k.noise(k.scale(p, (1, 1, 0.18)), sc, 5, 0.65)
    return k.out(dirt(k, k.mix(k.math('MULTIPLY', k.ramp(s, 0.45, 0.72), am), c, dust), 0.6, d), 0.75)


SIZE = {}


def build():
    O = []
    J = lambda n, o: O.append(join(n, o))
    forest = m_forest()
    for n, w, d, h, f, r in HILLS:
        O.append(hill(n, w, d, h, f, r, forest))
    wht, steel, dark, glass = m_far('白', '#ece8dc', '#b5a68c'), m_far('鋼', '#a9adad'), m_far('暗', '#3a3d40'), m_far('窗', '#33485a', '#5f7c8c', 0.3, 0.3)
    conc, red = m_far('混凝土', '#b3b0a6', '#7f7a6c', 0.4, 0.6), m_far('紅', '#b9443a', '#8a4a3c')
    cs = [m_far('櫃%d' % i, c, '#6f5a4a', 0.6, 0.35) for i, c in enumerate(SHOPS)]
    # 小屋三款（1×1×1），屋頂另做，顏色由遊戲染
    wall, frame = m_far('屋牆', '#f3f0e8', '#b9ad98', 2.5, 0.5, 0.2), m_far('屋框', '#c9c2b2', d=0.1)
    for h in range(3):
        o = [box('w', (0.96, 1.9, 0.96), (0, -0.45, 0), wall, 0)]
        for e in (-1, 1):
            for fl in range(2):
                y = -0.2 + fl * 0.45
                for q in ((-0.27, 0.24), (0.2, 0.3)) if h != 1 else ((0, 0.62),):
                    o += [box('g', (q[1], 0.22, 0.02), (q[0], y, e * 0.484), glass, 0), box('s', (q[1] + 0.06, 0.03, 0.06), (q[0], y - 0.125, e * 0.49), frame, 0)]
                    o += [box('g', (0.02, 0.22, q[1]), (e * 0.484, y, q[0]), glass, 0), box('s', (0.06, 0.03, q[1] + 0.06), (e * 0.49, y - 0.125, q[0]), frame, 0)]
            if h == 2:
                o.append(box('b', (0.96, 0.05, 0.2), (0, 0.02, e * 0.56), frame, 0))
                o.append(box('b', (0.96, 0.12, 0.02), (0, 0.1, e * 0.65), wall, 0))
        J('house%d' % h, o)
    # 斜屋頂與屋頂水塔
    rt = m_far('屋瓦', '#f4efe8', '#a89c8a', 1.5, 0.5, 0.2)
    g = [raw('r', [(-0.5, -0.5, 0.52), (0.5, -0.5, 0.52), (0.5, 1.6, 0), (-0.5, 1.6, 0), (-0.5, -0.5, -0.52), (0.5, -0.5, -0.52)], [(0, 1, 2, 3), (5, 4, 3, 2), (1, 5, 2), (4, 0, 3), (4, 5, 1, 0)], rt, False)]
    fix(g[0])
    for i in range(9):
        x = -0.48 + i * 0.12
        for e in (-1, 1):
            g.append(raw('l', [(x, -0.4, e * 0.53), (x + 0.03, -0.4, e * 0.53), (x + 0.03, 1.7, 0), (x, 1.7, 0)], [(0, 1, 2, 3)], frame, False))
    J('roof', g)
    # 橋式起重機：四腳、斜撐、桁架大臂、駕駛室、吊具
    pa = m_far('吊車漆', '#f2efe9', '#a99c88', 0.5, 0.35)
    c = []
    B = lambda a, b, r, m=pa: c.append(tube('b', [a, b], r, m, 6, False))
    for x in (-6, 6):
        for z in (-6, 6):
            c.append(box('l', (1.3, 33.5, 1.3), (x, 18, z), pa, 0))
            c.append(box('w', (2.6, 1.6, 1.6), (x, 2, z), dark, 0))
        c.append(box('t', (1.1, 1.3, 13), (x, 13, 0), pa, 0))
        c.append(box('t', (1.1, 1.3, 13), (x, 33.5, 0), pa, 0))
        B((x, 13.5, -6), (x, 33, 6), 0.4)
        B((x, 13.5, 6), (x, 33, -6), 0.4)
    for z in (-6, 6):
        c.append(box('t', (13, 1.2, 1.1), (0, 13, z), pa, 0))
        c.append(box('t', (13, 1.2, 1.1), (0, 33.5, z), pa, 0))
    for z in (-1.5, 1.5):
        c.append(box('bm', (66, 0.55, 0.45), (-14, 34.8, z), pa, 0))
        c.append(box('bm', (66, 0.45, 0.4), (-14, 37, z), pa, 0))
        for i in range(22):
            x = -47 + i * 3
            B((x, 34.8, z), (x + 1.5, 37, z), 0.16)
            B((x + 1.5, 37, z), (x + 3, 34.8, z), 0.16)
    for x in range(-47, 20, 6):
        c.append(box('x', (0.35, 0.35, 3.2), (x, 34.8, 0), pa, 0))
    for z in (-2, 2):
        B((-3, 37, z), (0, 53, 0), 0.5)
        B((6, 34, z * 2), (0, 53, 0), 0.45)
        B((0, 53, 0), (-43, 37, z * 0.7), 0.2)
        B((0, 53, 0), (-24, 37, z * 0.7), 0.2)
        B((0, 53, 0), (18, 37, z * 0.7), 0.2)
    c += [box('mh', (8, 3.4, 4.6), (12, 39, 0), wht, 0), box('cb', (3, 2.4, 2.6), (-24, 32.8, 0), wht, 0), box('cg', (3.05, 1.1, 2.65), (-24, 32.9, 0), glass, 0), box('sp', (2.4, 0.6, 6), (-28, 19, 0), cs[2], 0)]
    for a in (-1, 1):
        for z in (-2, 2):
            B((-28 + a, 34.5, z), (-28 + a, 19.3, z), 0.07, dark)
    J('crane', c)
    # 貨櫃：一般長度，有浪板
    def cont(x, y, z, m, q=6.1):
        r = [box('c', (q, 2.4, 2.45 if q < 7 else 3.2), (x, y, z), m, 0)]
        r.append(bars('v', [((x - q / 2 + 0.3 + i * (q - 0.6) / 8, y, z + e * 1.24), (0.16, 2.1, 0.06)) for e in (1,) for i in range(9)], m))
        return r

    s = []
    # 船身：船首尖、船尾方
    st = [(-39.5, 0.4, 9.2), (-37, 2.2, 8.8), (-33, 4.4, 8.2), (-26, 5.5, 7.6), (0, 5.6, 7.4), (28, 5.6, 7.4), (36, 5.2, 7.7), (37.5, 4.9, 7.7)]
    hv, hf = [], []
    for x, w, t in st:
        k = 1 if x < -30 else 0
        hv += [(x + 3 * k, -0.6, -w * (0.55 if k else 0.92)), (x + 1.2 * k, 2.2, -w * 0.96), (x, t, -w), (x, t, w), (x + 1.2 * k, 2.2, w * 0.96), (x + 3 * k, -0.6, w * (0.55 if k else 0.92))]
    for i in range(len(st) - 1):
        for j in range(5):
            hf.append((i * 6 + j, i * 6 + j + 1, i * 6 + j + 7, i * 6 + j + 6))
    hf += [tuple(range(6)), tuple(range((len(st) - 1) * 6, len(st) * 6))]
    hull = raw('h', hv, hf, m_far('船身', '#8c3530', '#5a3a30', 0.3, 0.5), False)
    fix(hull)
    s.append(hull)
    for e in (-1, 1):
        s += [box('wl', (62, 0.35, 0.1), (3, 6.7, e * 5.66), wht, 0), box('wt', (60, 0.7, 0.1), (4, 0.5, e * 5.5), dark, 0), tube('rl', [(-37, 9.6, e * 2.0), (-32, 9.0, e * 4.5), (-27, 8.6, e * 5.4)], 0.1, wht, 5)]
    for i in range(9):
        for k in range(4):
            for y in range(2 + ((i * 7 + k * 3) % 4)):
                s += cont(-29.5 + i * 6.35, 8.7 + y * 2.5, -4.05 + k * 2.7, cs[(i * 5 + k * 2 + y * 3) % 6])
    s += [box('br', (7, 12, 10), (31.5, 13.4, 0), wht, 0), box('bw', (3.4, 2.4, 14), (29.2, 20.6, 0), wht, 0), box('bg', (3.5, 1.1, 13.4), (29.1, 20.8, 0), glass, 0), box('mt', (0.5, 6, 0.5), (30, 24.5, 0), wht, 0), box('ma', (0.4, 0.4, 5), (30, 25.5, 0), wht, 0)]
    for y in range(4):
        s += [box('w', (0.1, 0.9, 1), (27.95, 10 + y * 2.6, (q - 1.5) * 2.4), glass, 0) for q in range(4)] + [box('w', (1, 0.9, 0.1), (29.6 + q * 1.8, 10 + y * 2.6, 5.05), glass, 0) for q in range(3)]
    s += [lathe('fn', [(1.4, 19), (1.3, 26), (1.0, 26.2), (0, 26)], red, 14, (34, 0, 0)), lathe('fb', [(1.42, 22.4), (1.38, 24)], wht, 14, (34, 0, 0))]
    J('ship', s)
    # 碼頭與貨櫃堆
    p = [box('q', (150, 4.4, 26), (0, 1.4, 0), conc, 0), box('qe', (150, 0.5, 0.8), (0, 3.7, 12.8), m_far('黃邊', '#d9ad3f'), 0)]
    p += [box('fd', (0.9, 2.4, 0.5), (-72 + i * 6, 1.8, 13.1), dark, 0) for i in range(25)]
    for i in range(3):
        for k in range(5):
            for r in range(2):
                for y in range(2 + ((k + i + r) % 3)):
                    p += cont(-56 + i * 36 - 10 + k * 6.4, 4.9 + y * 2.5, -8 + r * 2.9, cs[(k * 3 + y + i + r * 2) % 6])
    for i in range(4):
        p += [box('wh', (15, 8, 9), (-60 + i * 40, 7.6, -20), wht if i % 2 else cs[3], 0), raw('wr', [(-68 + i * 40, 11.6, -15), (-52 + i * 40, 11.6, -15), (-52 + i * 40, 14, -20), (-68 + i * 40, 14, -20)], [(0, 1, 2, 3)], steel, False)]
    for i in range(6):
        p += [tube('lp', [(-70 + i * 28, 3.6, 9), (-70 + i * 28, 17, 9)], 0.22, steel, 6), box('lh', (3, 0.4, 0.8), (-70 + i * 28, 17, 9), wht, 0)]
    J('pier', p)
    # 防波堤：沉箱、消波塊，盡頭是紅白燈塔。原點在燈塔 (27, -352)
    w = []
    for i in range(16):
        q = box('cs', (7, 3.2, 5), (0, 0, 0), conc, 0.15, 1)
        w.append(put(q, G((-1 + i * 6, 0.9, -i * 3.4), 0.5)))
        q = box('pw', (7, 1.1, 1), (0, 0, 0), conc, 0.1, 1)
        w.append(put(q, G((-1 + i * 6 - 0.9, 2.9, -i * 3.4 - 1.7), 0.5)))
        for j in range(3):
            a = Vector((-3.6 + i * 6 + j * 2, 0.4 + 0.5 * (j % 2), -i * 3.4 + 4.3 - j * 1.1))
            for t in range(3):
                n = Vector((rng.uniform(-1, 1), rng.uniform(-1, 1), rng.uniform(-1, 1))).normalized() * 1.4
                w.append(tube('tp', [a - n, a + n], [0.62, 0.45], conc, 6, False))
    for i in range(5):
        w.append(lathe('lt', [(1.3 - i * 0.13, 2.4 + i * 2), (1.17 - i * 0.13, 4.4 + i * 2)], wht if i % 2 == 0 else red, 20))
    w += [lathe('gl', [(1.35, 12.4), (1.35, 12.8), (0.75, 12.8), (0.75, 14.4)], wht, 18), lathe('ln', [(0.6, 12.9), (0.6, 14.4)], m_far('燈', '#ffe9a8', '#ffe9a8'), 14), lathe('dm', [(1.0, 14.4), (0.7, 15.1), (0.15, 15.5), (0.1, 16.4), (0, 16.4)], red, 18), ring('rl', (0, 13.5, 0), 1.35, 0.05, wht, 18, 5, 'y')]
    J('breakwater', w)
    # 漁船：船身可換色，船頭朝 -z
    hs = [(4.8, 1.25, 1.75), (3, 1.5, 1.7), (0, 1.55, 1.75), (-3, 1.35, 2.1), (-5, 0.85, 2.7), (-6.4, 0.12, 3.3)]
    hv, hf = [], []
    for z, wd, t in hs:
        q = max(0, -z - 3) * 0.32
        hv += [(-wd, t, z), (-wd * 0.93, 0.9, z + q), (-wd * 0.5, -0.4, z + q * 1.8), (wd * 0.5, -0.4, z + q * 1.8), (wd * 0.93, 0.9, z + q), (wd, t, z)]
    for i in range(5):
        for j in range(5):
            hf.append((i * 6 + j, i * 6 + j + 1, i * 6 + j + 7, i * 6 + j + 6))
    hf += [tuple(range(6)), tuple(range(30, 36))]
    hull = raw('h', hv, hf, m_far('漁船漆', '#f4f1ea', '#b9a98f', 1.6, 0.4, 0.3), True)
    fix(hull)
    O.append(join('hull', [hull]))
    b = []
    for e in (-1, 1):
        b.append(tube('gw', [(e * 1.27, 1.8, 4.8), (e * 1.57, 1.78, 0), (e * 1.37, 2.15, -3), (e * 0.87, 2.75, -5), (0, 3.4, -6.4)], 0.09, wht, 6))
    b += [box('dk', (2.6, 0.06, 7), (0, 1.45, 1.2), m_far('甲板', '#9f7d57', '#6a5038', 2), 0), box('cb', (1.9, 1.9, 2.5), (0, 2.5, 1.7), wht, 0.08, 1), box('rf', (2.3, 0.14, 3.1), (0, 3.55, 1.6), cs[1], 0.04, 1), box('gf', (1.6, 0.65, 0.05), (0, 2.95, 0.44), glass, 0)]
    b += [box('gs', (1.95, 0.6, 1.7), (0, 2.95, 1.7), glass, 0), box('dr', (0.6, 1.4, 0.05), (0.4, 2.2, 2.97), dark, 0), tube('ms', [(0, 3.6, 1.2), (0, 7.2, 1.2)], 0.06, steel, 6), tube('fm', [(0, 2.0, -3), (0, 5, -3)], 0.06, steel, 6), tube('wr', [(0, 5, -3), (0, 6.6, 1.2)], 0.03, dark, 4), tube('wr', [(0, 6.6, 1.2), (0, 2.6, 4.7)], 0.03, dark, 4)]
    b += [ball('lb', (0.0, 4.86 + 0.3 * i, -2.2 + i * 0.75), 0.16, m_far('集魚燈%d' % i, '#fdf6de', '#efe4c0'), seg=8) for i in range(5)] + [box('bx', (0.9, 0.5, 0.7), (0.4, 1.75, -1.4), cs[2], 0), box('bx', (0.7, 0.4, 0.6), (-0.6, 1.7, -0.7), cs[3], 0)]
    b += [ring('ty', (e * 1.6, 1.1, z), 0.3, 0.12, dark, 12, 6) for e in (-1, 1) for z in (-0.8, 2.4)]
    J('boat', b)
    return O


KEEPUV = {'hill0', 'hill1', 'hill2'}
BOOST = {'hill0': 1.25, 'hill1': 0.8, 'hill2': 0.8, 'crane': 1.6, 'ship': 1.8, 'pier': 0.9, 'breakwater': 1.2, 'boat': 3, 'hull': 3, 'house0': 14, 'house1': 14, 'house2': 14, 'roof': 9}
