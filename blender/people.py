# 路人零件：不做臉，瀏海、長髮、帽簷把臉遮住，頭微微低著。人面向 +x。
# 手腳的原點就是關節（髖、膝、肩、肘）。顏色偏白，由遊戲把每個人的衣服、髮色、膚色染上去
from parts import *
from boss import ell, cap, smin, smax, step, wave, fold, sdf

TILT = 0.2  # 低頭角度
NECK = (0.0, 1.47, 0)


def cut(name, f, lo, hi, h, mat, tris, smooth=2):
    """雕好後減到指定面數"""
    o = sdf(name, f, lo, hi, h, mat, 1.0, smooth)
    o.data.calc_loop_triangles()
    m = o.modifiers.new('d', 'DECIMATE')
    m.ratio = min(1, 0.65 * tris / len(o.data.loop_triangles))
    o = apply(o)
    attr(o, 'grain', verts(o))
    return o


def nod(o):
    """頭部零件繞脖子往前低"""
    return put(o, G((0.004, NECK[1] - 0.03, 0), rz=-TILT) @ G((-NECK[0], -NECK[1], -NECK[2])))


# ---------- 身體 ----------
def hips(p):
    d = ell(p, (-0.012, 0.9, 0), (0.118, 0.13, 0.158))
    q = (p[0], p[1], np.abs(p[2]))
    d = smin(d, cap(q, (0, 0.88, 0.08), (0, 0.8, 0.085), 0.09, 0.09), 0.05)
    return smax(d, p[1] - 0.99, 0.008) + 0.003 * fold(p[0] * 26, p[1] * 34, p[2] * 22, 3)


def shirt(p):
    x, y, z = p
    q = (x, y, np.abs(z))
    d = ell(p, (-0.004, 1.235, 0), (0.108, 0.17, 0.165))
    d = smin(d, ell(p, (-0.006, 1.03, 0), (0.112, 0.17, 0.158)), 0.09)
    d = smin(d, cap(q, (-0.005, 1.36, 0.02), (-0.004, 1.325, 0.17), 0.05, 0.054), 0.06)
    d = smin(d, cap(p, (-0.004, 1.36, 0), (0.004, 1.42, 0), 0.066, 0.056), 0.035)
    d = smax(d, 0.925 + 0.008 * np.sin(np.arctan2(z, x) * 3) - y, 0.008)
    w = step(y, 1.32, 1.12)
    d += 0.0045 * w * fold(x * 14, y * 26, z * 14, 8) + 0.002 * fold(x * 30, y * 22, z * 26, 5)
    return smax(d, y - 1.418, 0.006)


def collar(p):
    r = np.sqrt((p[0] - 0.003) ** 2 + p[2] ** 2)
    return np.sqrt((r - 0.053) ** 2 + (p[1] - 1.42 + 0.25 * (p[0])) ** 2) - 0.0085


def neck(p):
    return cap(p, (-0.012, 1.36, 0), (0.006, 1.49, 0), 0.056, 0.051)


def skull(p, g=0.0):
    x, y, z = p
    d = ell(p, (-0.008, 1.612, 0), (0.106 + g, 0.112 + g, 0.09 + g))
    return smin(d, ell(p, (0.03, 1.545, 0), (0.066 + g * 0.7, 0.07 + g * 0.6, 0.064 + g * 0.8)), 0.05)


def head(p):  # 只露出下巴與臉頰，沒有五官
    q = (p[0], p[1], np.abs(p[2]))
    ear = smax(ell(q, (-0.008, 1.578, 0.094), (0.02, 0.03, 0.013)), -ell(q, (-0.002, 1.58, 0.106), (0.011, 0.018, 0.009)), 0.004)
    return smin(skull(p), ear, 0.01)


def strands(p, seed):
    x, y, z = p
    a = np.arctan2(z, x)
    return 0.0035 * np.sin(a * 19 + 2.2 * wave(x * 9, y * 9, z * 9, seed)) + 0.002 * np.sin(a * 43 + 3 * wave(x * 12, y * 7, z * 12, seed + 1))


def hair_short(p):
    x, y, z = p
    a = np.arctan2(z, x)
    f = step(x, 0.02, 0.075)  # 前面：瀏海蓋過眼睛
    line = 1.505 + 0.0 * x
    line = line + step(x, -0.05, 0.0) * 0.075 * (1 - f) + f * (0.052 + 0.016 * np.sin(a * 9 + 1) + 0.008 * np.sin(a * 21))
    d = skull(p, 0.02) + 0.006 * f - 0.012 * f * step(y, 1.6, 1.64) - strands(p, 11)
    return smax(d, line - y, 0.008)


def hair_long(p):
    x, y, z = p
    a = np.arctan2(z, x)
    f = step(x, 0.045, 0.08)
    d = skull(p, 0.024) - 0.006 * f
    back = ell(p, (-0.055, 1.47, 0), (0.075, 0.17, 0.108))
    side = cap((x, y, np.abs(z)), (0.03, 1.6, 0.092), (0.028, 1.4, 0.088), 0.026, 0.02)
    d = smin(smin(d, back, 0.05), side, 0.03) - strands(p, 21) * 1.3
    line = 1.335 + 0.012 * np.sin(a * 11) + f * (0.225 + 0.012 * np.sin(a * 9 + 2))
    return smax(d, line - y, 0.01)


def hair_bun(p):
    x, y, z = p
    a = np.arctan2(z, x)
    f = step(x, 0.02, 0.075)
    line = 1.52 + step(x, -0.05, 0.0) * 0.05 * (1 - f) + f * (0.046 + 0.014 * np.cos(a * 5 + 0.6))
    d = smax(skull(p, 0.017) - 0.004 * f - strands(p, 31) * 0.8, line - y, 0.008)
    b = ell(p, (-0.128, 1.655, 0), (0.048, 0.05, 0.052)) - 0.003 * np.sin(np.arctan2(p[1] - 1.655, p[2]) * 6 + x * 60)
    return smin(d, b, 0.018)


def bald_under(p):  # 帽子底下的頭髮：只有鬢角與後腦
    x, y, z = p
    d = skull(p, 0.012) - strands(p, 41) * 0.6
    line = 1.505 + step(x, -0.05, 0.02) * 0.06 + step(x, 0.03, 0.08) * 0.06
    return smax(smax(d, line - y, 0.008), y - 1.665, 0.006)


def cap_hat(p):
    x, y, z = p
    d = skull(p, 0.026)
    d = smax(d, 1.612 - 0.12 * np.maximum(x, 0) - y, 0.008)
    # 帽簷往下壓，遮住上半臉
    r = np.sqrt(((x - 0.09) / 1.25) ** 2 + z**2)
    ym = 1.615 - 0.42 * (x - 0.09) - 2.2 * z**2
    b = np.maximum(r - 0.098, np.abs(y - ym) - 0.006)
    b = np.maximum(b, 0.055 - x)
    d = smin(d, b, 0.012)
    a = np.arctan2(z, x + 0.008)
    seam = np.exp(-((np.abs(np.sin(a * 3)) / 0.05) ** 2)) * step(y, 1.63, 1.66)
    return d + 0.0022 * seam


def bucket(p):
    x, y, z = p
    r = np.sqrt(((x + 0.004) / 1.1) ** 2 + z**2)
    crown = smax(r - (0.118 - 0.16 * (y - 1.64)), y - 1.752, 0.02)
    crown = np.maximum(crown, 1.63 - y)
    br = np.maximum(np.abs(y - (1.632 - 0.62 * (r - 0.11))) - 0.0055, np.maximum(r - 0.198, 0.09 - r))
    return smin(crown, br, 0.012) + 0.002 * fold(x * 20, y * 20, z * 20, 61)


# ---------- 手腳 ----------
def tubey(a, b, r0, r1, amp, seed, bell=0.0, y1=None):
    def f(p):
        d = cap(p, a, b, r0, r1) + amp * fold(p[0] * 24, p[1] * 38, p[2] * 24, seed)
        return smax(d, (b[1] if y1 is None else y1) - p[1], 0.005)
    return f


def forearm(p):
    d = cap(p, (0, 0, 0), (0, -0.1, 0), 0.032, 0.034)
    d = smin(d, cap(p, (0, -0.1, 0), (0, -0.215, 0), 0.034, 0.023), 0.02)
    palm = ell(p, (0.004, -0.265, 0), (0.036, 0.045, 0.018))
    o = smin(d, palm, 0.02)
    for i in range(4):  # 手指微彎
        x = -0.021 + i * 0.0155
        o = smin(o, cap(p, (x, -0.29, 0), (x + 0.012, -0.345 + 0.006 * abs(i - 1.6), 0.0), 0.0088, 0.0072), 0.006)
    return smin(o, cap(p, (0.028, -0.245, 0), (0.054, -0.295, 0.0), 0.0105, 0.0082), 0.01)


def calf(p):
    d = cap(p, (0, 0.0, 0), (0.0, -0.36, 0), 0.046, 0.033)
    return smin(d, ell(p, (-0.018, -0.12, 0), (0.046, 0.1, 0.045)), 0.03)


def shoe(p):
    x, y, z = p
    w = 0.043 + 0.008 * step(x, 0.0, 0.1)
    d = ell(p, (0.105, -0.408, 0), (0.075, 0.036, 0.048))
    d = smin(d, cap(p, (-0.02, -0.4, 0), (0.09, -0.41, 0), 0.043, 0.036), 0.03)
    d = smin(d, cap(p, (0.0, -0.345, 0), (0.0, -0.4, 0), 0.042, 0.043), 0.03)
    d = smax(d, y + 0.348, 0.004)
    return smax(d, -0.425 - y, 0.006)


def sole(p):
    x, y, z = p
    r = np.sqrt((np.maximum(np.abs(x - 0.055) - 0.075, 0)) ** 2 + z**2) - 0.05
    return smax(r, np.abs(y + 0.427) - 0.013, 0.006)


def m_white(name, a, b, rough=0.88, streak=0, bump=0.25):
    k = N(name)
    p = k.attr('grain')
    x = k.mix(k.math('MULTIPLY', k.ramp(k.noise(p, 9, 4), 0.4, 0.75), 0.45), a, b)
    if streak:
        s = k.noise(k.scale(p, (90, 7, 90)), 1, 4, 0.6)
        x = k.mix(k.ramp(s, 0.32, 0.68), b, a)
        k.bump(s, 0.5, 0.004)
    else:
        k.bump(k.math('ADD', k.noise(p, 40, 3), k.math('MULTIPLY', k.noise(p, 700, 1), 0.3)), bump, 0.004)
    return k.out(dirt(k, x, 0.5, 0.045, '#6b6058'), rough)


def build():
    cl, sk, hr = m_white('布', '#fbf9f4', '#dcd6ca'), m_white('膚', '#fdf6f0', '#eedccd', 0.55, 0, 0.1), m_white('髮絲', '#ffffff', '#b9b0a6', 0.5, 1)
    sh, so = m_white('鞋', '#f6f3ee', '#cfc8bc', 0.6), m_white('鞋底', '#fdfcf8', '#d8d2c6', 0.7)
    O = []
    B = ((-0.2, 0.75, -0.26), (0.2, 1.46, 0.26))
    H = ((-0.24, 1.3, -0.17), (0.3, 1.8, 0.17))
    hb = ((-0.24, 1.44, -0.22), (0.26, 1.8, 0.22))
    J = lambda n, o: O.append(join(n, o))
    J('hips', [cut('a', hips, *B, 0.007, cl, 300)])
    J('shirt', [cut('a', shirt, *B, 0.006, cl, 900), cut('b', collar, *B, 0.004, cl, 220)])
    J('head', [cut('a', neck, *H, 0.006, sk, 90), nod(cut('b', head, *H, 0.0045, sk, 420))])
    for n, f, t in (('hair', hair_short, 900), ('long', hair_long, 1000), ('bun', hair_bun, 950), ('under', bald_under, 420)):
        J(n, [nod(cut(n, f, *H, 0.0035, hr, t, 1))])
    J('cap', [nod(cut('c', cap_hat, *hb, 0.0035, cl, 720, 1)), nod(ball('bt', (-0.008, 1.752, 0), 0.01, cl, seg=8))])
    J('bucket', [nod(cut('c', bucket, *hb, 0.0035, cl, 760, 1))])
    # 手腳
    lb, ab = ((-0.13, -0.46, -0.13), (0.2, 0.12, 0.13)), ((-0.1, -0.37, -0.1), (0.1, 0.08, 0.1))
    J('thigh', [cut('a', tubey((0, 0.02, 0), (0, -0.4, 0), 0.087, 0.073, 0.003, 71, y1=-0.43), *lb, 0.006, cl, 260)])
    J('thighS', [cut('a', tubey((0, 0.02, 0), (0, -0.33, 0), 0.09, 0.094, 0.0045, 72), *lb, 0.006, cl, 260)])
    J('thighB', [cut('a', tubey((0, 0.0, 0), (0, -0.4, 0), 0.076, 0.054, 0, 1, y1=-0.44), *lb, 0.007, sk, 160)])
    J('shin', [cut('a', tubey((0, 0.01, 0), (0, -0.33, 0), 0.062, 0.062, 0.003, 73, y1=-0.375), *lb, 0.006, cl, 280)])
    J('shinB', [cut('a', calf, *lb, 0.006, sk, 170)])
    J('shoe', [cut('a', shoe, *lb, 0.0045, sh, 260)])
    J('sole', [cut('a', sole, *lb, 0.005, so, 100)])
    J('sleeve', [cut('a', tubey((0, -0.002, 0), (0, -0.17, 0), 0.055, 0.055, 0.0025, 74), *ab, 0.005, cl, 240)])
    J('sleeveL', [cut('a', tubey((0, -0.002, 0), (0, -0.265, 0), 0.055, 0.047, 0.003, 75, y1=-0.3), *ab, 0.005, cl, 260)])
    J('upper', [cut('a', tubey((0, -0.05, 0), (0, -0.265, 0), 0.041, 0.038, 0, 1, y1=-0.295), *ab, 0.006, sk, 130)])
    J('fore', [cut('a', forearm, *ab, 0.0036, sk, 420, 1)])
    J('foreL', [cut('a', tubey((0, 0.0, 0), (0, -0.2, 0), 0.046, 0.037, 0.003, 76), *ab, 0.005, cl, 200)])
    # 裙子：百褶
    vs, fs, n, m = [], [], 44, 7
    for i in range(m + 1):
        t = i / m
        for j in range(n):
            a = 2 * math.pi * j / n
            r = 0.142 + 0.085 * t**0.8
            r += (0.012 * t + 0.002) * math.cos(j * math.pi) + 0.008 * t * math.sin(3 * a + 1)
            vs.append((r * 0.84 * math.cos(a), 0.99 - 0.48 * t + 0.008 * t * math.sin(2 * a), r * 1.06 * math.sin(a)))
    for i in range(m):
        for j in range(n):
            q = (j + 1) % n
            fs.append((i * n + j, i * n + q, i * n + n + q, i * n + n + j))
    o = raw('sk', vs, fs, cl, False)
    fix(o)
    attr(o, 'grain', verts(o))
    J('skirt', [o])
    # 圍裙、書包、購物袋
    g = lambda o: (attr(o, 'grain', verts(o)), o)[1]
    ap = [[(0.118 + 0.018 * math.sin(t * 3) - 0.75 * z * z + (0.012 * t if t < 0.6 else 0.02), 1.2 - t * 0.6, z * (0.55 if t < 0.25 else 1)) for z in np.linspace(-0.15, 0.15, 7)] for t in np.linspace(0, 1, 9)]
    o = raw('ap', [v for r in ap for v in r], [(i * 7 + j, i * 7 + j + 1, i * 7 + j + 8, i * 7 + j + 7) for i in range(8) for j in range(6)], cl)
    ps = [g(o), g(box('pk', (0.012, 0.13, 0.16), (0.142, 0.84, 0), cl, 0.004))]
    for e in (-1, 1):
        ps.append(g(tube('st', [(0.112, 1.19, e * 0.07), (0.075, 1.4, e * 0.075), (-0.03, 1.425, e * 0.06), (-0.075, 1.4, 0)], 0.008, cl, 6)))
        ps.append(g(tube('sb', [(0.105, 1.0, e * 0.13), (0.0, 1.0, e * 0.172), (-0.112, 1.0, e * 0.05)], 0.008, cl, 6)))
    J('apron', ps)
    ps = [g(box('b', (0.15, 0.36, 0.28), (-0.2, 1.19, 0), cl, 0.05, 3)), g(box('b', (0.07, 0.17, 0.22), (-0.285, 1.1, 0), cl, 0.03, 3)), g(tube('zp', [(-0.21, 1.33, -0.13), (-0.215, 1.372, 0), (-0.21, 1.33, 0.13)], 0.006, sh, 5))]
    for e in (-1, 1):
        ps.append(g(tube('st', [(-0.12, 1.35, e * 0.09), (-0.03, 1.425, e * 0.1), (0.09, 1.34, e * 0.1), (0.1, 1.2, e * 0.105), (0.0, 1.08, e * 0.17), (-0.13, 1.06, e * 0.12)], 0.014, cl, 6)))
    J('pack', ps)
    bag = lambda p: smax(ell(p, (0.02, -0.52, 0), (0.15, 0.15 + 0.03, 0.085)), p[1] + 0.42, 0.01) + 0.006 * fold(p[0] * 16, p[1] * 18, p[2] * 16, 91)
    ps = [cut('bg', bag, (-0.17, -0.74, -0.13), (0.22, -0.38, 0.13), 0.007, cl, 420)]
    for e in (-1, 1):
        ps.append(g(tube('hd', [(-0.06, -0.44, e * 0.035), (0.0, -0.32, 0.012 * e), (0.02, -0.312, 0.01 * e), (0.09, -0.44, e * 0.035)], 0.007, cl, 6)))
    J('tote', ps)
    # 斗笠：和老闆同一種編法，簷更寬、壓低
    from boss import m_hat
    nr, na = 9, 36
    vs, fs, pol = [], [], []
    for i in range(nr + 1):
        u = i / nr
        for j in range(na):
            a = 2 * math.pi * j / na
            vs.append((0.31 * u * math.cos(a) - 0.005, 1.8 - 0.2 * u**1.05, 0.31 * u * math.sin(a)))
            pol.append((j / na, u))
    for i in range(nr):
        for j in range(na):
            q = (j + 1) % na
            fs.append((i * na + j, i * na + q, i * na + na + q, i * na + na + j))
    o = raw('straw', vs, fs, m_hat())
    fix(o)
    uv = o.data.attributes.new('polar', 'FLOAT_VECTOR', 'CORNER')
    for f in o.data.polygons:
        ks = [pol[v][0] for v in f.vertices]
        for li, v in zip(f.loop_indices, f.vertices):
            a = pol[v][0]
            uv.data[li].vector = (a + (1 if max(ks) - min(ks) > 0.5 and a < 0.5 else 0), pol[v][1], 0)
    J('straw', [nod(o), nod(ring('rm', (-0.005, 1.6, 0), 0.308, 0.006, m_plain('笠邊', '#8f6a36', 0.75), 36, 5, 'y'))])
    # 半罩安全帽（騎士）：帽簷加深色鏡片，臉在鏡片後
    hl = lambda p: smax(smax(skull(p, 0.042), 1.575 - 0.25 * np.maximum(p[0], 0) - p[1], 0.01), -skull(p, 0.028), 0.004)
    J('helmet', [nod(cut('h', hl, (-0.2, 1.5, -0.19), (0.24, 1.82, 0.19), 0.0045, sh, 620, 1))])
    vs, fs = [], []
    for i in range(5):
        for j in range(13):
            a = (j / 12 - 0.5) * 2.5
            t = i / 4
            r = 0.142 + 0.012 * math.sin(t * 3)
            vs.append((r * math.cos(a) * 1.0 + 0.002, 1.665 - t * 0.14, r * 0.93 * math.sin(a)))
    fs = [(i * 13 + j, i * 13 + j + 1, i * 13 + j + 14, i * 13 + j + 13) for i in range(4) for j in range(12)]
    v = raw('vs', vs, fs, m_plain('鏡片', '#2b3036', 0.12))
    m2 = v.modifiers.new('s', 'SOLIDIFY')
    m2.thickness = 0.004
    J('visor', [nod(apply(v))])
    return O


BOOST = {'hair': 1.2, 'long': 1.1, 'bun': 1.2, 'cap': 1.2, 'fore': 1.1, 'skirt': 0.9, 'sole': 0.6}
