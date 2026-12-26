# 老闆：用距離場雕出身體與衣服。座標為遊戲裡 boss 群組的本地座標（y 上、-z 前）
from common import *
import openvdb as vdb

F = np.float32


def grid(lo, hi, h):
    ax = [np.arange(lo[i], hi[i] + h, h, dtype=F) for i in range(3)]
    return np.meshgrid(*ax, indexing='ij')


def ell(p, c, r):
    q = [(p[i] - c[i]) for i in range(3)]
    a = np.sqrt(sum((q[i] / r[i]) ** 2 for i in range(3)))
    b = np.sqrt(sum((q[i] / r[i] ** 2) ** 2 for i in range(3))) + 1e-6
    return a * (a - 1) / b


def cap(p, a, b, r0, r1=None, flat=None):
    r1 = r0 if r1 is None else r1
    d = [b[i] - a[i] for i in range(3)]
    q = [p[i] - a[i] for i in range(3)]
    t = np.clip(sum(q[i] * d[i] for i in range(3)) / sum(x * x for x in d), 0, 1)
    return np.sqrt(sum((q[i] - d[i] * t) ** 2 for i in range(3))) - (r0 + (r1 - r0) * t)


def chain(p, pts, rs, k=0.008):
    o = None
    for i in range(len(pts) - 1):
        d = cap(p, pts[i], pts[i + 1], rs[i], rs[i + 1])
        o = d if o is None else smin(o, d, k)
    return o


def smin(a, b, k):
    h = np.maximum(k - np.abs(a - b), 0) / k
    return np.minimum(a, b) - h * h * k * 0.25


smax = lambda a, b, k: -smin(-a, -b, k)
step = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))


def wave(x, y, z, seed, n=5):
    r = np.random.RandomState(seed)
    o = 0
    for _ in range(n):
        k = r.normal(size=3) * 1.0
        o = o + np.sin(k[0] * x + k[1] * y + k[2] * z + r.uniform(0, 6.3))
    return (o / n**0.5).astype(F)


def fold(x, y, z, seed):
    """尖脊圓谷的布料皺褶，約 -1..1"""
    return 1 - 2 * np.abs(np.tanh(wave(x, y, z, seed) * 1.1))


def sdf(name, f, lo, hi, h, mat, keep=1.0, smooth=2):
    p = grid(lo, hi, h)
    d = f(p).astype(F)
    g = vdb.FloatGrid(4 * h)
    g.copyFromArray(np.clip(d, -4 * h, 4 * h))
    pts, quads = g.convertToQuads(isovalue=0.0)
    pts = pts * h + np.array(lo)
    v = np.c_[pts[:, 0], -pts[:, 2], pts[:, 1]]
    me = bpy.data.meshes.new(name)
    me.from_pydata(v.tolist(), [], quads.tolist())
    me.update()
    o = link(name, me, mat)
    fix(o)
    if smooth:
        m = o.modifiers.new('s', 'SMOOTH')
        m.factor, m.iterations = 0.5, smooth
    if keep < 1:
        m = o.modifiers.new('d', 'DECIMATE')
        m.ratio = keep * 0.45
    return apply(o)


# ---------- 身體 ----------
def torso(p):
    d = ell(p, (0, 0.115, 0.005), (0.178, 0.125, 0.14))
    d = smin(d, ell(p, (0, 0.28, -0.012), (0.16, 0.17, 0.122)), 0.06)
    d = smin(d, ell(p, (0, 0.485, -0.02), (0.172, 0.165, 0.122)), 0.07)
    q = (np.abs(p[0]), p[1], p[2])
    d = smin(d, cap(q, (0, 0.635, -0.01), (0.165, 0.61, -0.012), 0.062, 0.058), 0.05)
    d = smin(d, cap(q, (0.0, 0.735, -0.012), (0.15, 0.645, -0.008), 0.047, 0.04), 0.06)
    d = smin(d, ell(q, (0.09, 0.52, 0.06), (0.075, 0.1, 0.055)), 0.04)  # 肩胛
    groove = np.exp(-((p[0] / 0.018) ** 2)) * step(p[2], 0.02, 0.08) * step(p[1], 0.18, 0.3) * (1 - step(p[1], 0.58, 0.68))
    return d + 0.007 * groove


EYE = (0.0375, 0.886, -0.113)
mouth_y = lambda x: 0.812 + 14 * x**2


def face_tint(o):
    """臉部上色用：x 嘴縫、y 嘴唇、z 腮紅"""
    v = verts(o)
    x, y, z = v[:, 0], v[:, 2], -v[:, 1]
    m, a, f = y - mouth_y(x), np.abs(x), z < -0.05
    line = np.exp(-((m / 0.0023) ** 2)) * (1 - step(a, 0.029, 0.035)) * f
    lip = np.exp(-(((m + 0.001) / 0.0095) ** 4)) * (1 - step(a, 0.017, 0.029)) * f
    ch = np.exp(-((a - 0.05) ** 2 + (y - 0.853) ** 2) / 0.0004) * f + np.exp(-(x**2 + (y - 0.856) ** 2) / 0.0003) * f * 0.8
    attr(o, 'face', np.c_[line, lip, ch])
    return o


def eyes():
    white = m_plain('眼白', '#efe9dd', 0.25)
    iris = m_plain('瞳孔', '#2a1a12', 0.12)
    brow = m_cloth('白眉', '#e4dfd4', '#c4beb2', 500, 0.6)
    out = []
    for e in (-1, 1):
        out.append(ball('eye', (e * EYE[0], EYE[1], EYE[2]), 0.0172, white, seg=20))
        out.append(ball('iris', (e * (EYE[0] - 0.001), EYE[1] + 0.0005, EYE[2] - 0.0115), 0.0072, iris, seg=16))
        pts = [(e * 0.018, 0.9145, -0.1405), (e * 0.034, 0.9185, -0.1375), (e * 0.052, 0.9125, -0.1285), (e * 0.068, 0.898, -0.114)]
        out.append(tube('brow', pts, [0.0042, 0.0068, 0.0066, 0.003], brow, 10))
    # 帽繩跟著頭，結尾斗笠往後掀時才不會離開下巴
    cord = m_plain('綁繩', '#5d4a3a', 0.85, 0.3, 500)
    c = [(-0.118, -0.0, -0.01), (-0.111, -0.12, -0.04), (-0.1, -0.19, -0.05), (-0.066, -0.262, -0.055), (0, -0.299, -0.065), (0.066, -0.262, -0.055), (0.1, -0.19, -0.05), (0.111, -0.12, -0.04), (0.118, -0.0, -0.01)]
    out.append(tube('cord', [(x, y + 1.03, z - 0.02) for x, y, z in c], 0.0035, cord, 6))
    return out


def head(p):
    q = (np.abs(p[0]), p[1], p[2])
    d = ell(p, (0, 0.905, -0.018), (0.108, 0.122, 0.12))
    d = smin(d, ell(p, (0, 0.835, -0.062), (0.078, 0.082, 0.078)), 0.05)
    d = smin(d, cap(p, (0, 0.735, -0.008), (0, 0.84, -0.014), 0.058, 0.055), 0.03)
    x, y, z = p
    d = smin(d, cap(q, (0.014, 0.911, -0.127), (0.056, 0.91, -0.113), 0.011), 0.02)  # 眉骨
    d = smin(d, ell(q, (0.047, 0.855, -0.112), (0.029, 0.021, 0.028)), 0.025)  # 顴骨、笑起來的臉頰
    d = smin(d, ell(p, (0, 0.782, -0.115), (0.03, 0.02, 0.024)), 0.025)  # 下巴
    d = smax(d, -ell(q, (0.038, 0.886, -0.142), (0.024, 0.0135, 0.014)), 0.012)  # 眼窩
    # 眼皮：包住眼球，留一道笑眼
    dx = q[0] - EYE[0]
    lid = np.sqrt(dx**2 + (y - EYE[1]) ** 2 + (z - EYE[2]) ** 2) - 0.0192
    up, lo = 0.0052 - 30 * dx**2, 0.0004 - 13 * dx**2
    gap = np.maximum(np.maximum(y - EYE[1] - up, EYE[1] + lo - y), z - EYE[2])
    d = smax(smin(d, lid, 0.006), -gap, 0.0025)
    # 眼袋、魚尾紋、抬頭紋
    d = d - 0.0028 * np.exp(-(((y - EYE[1] + 0.0155 + 9 * dx**2) / 0.0042) ** 2)) * (1 - step(np.abs(dx), 0.012, 0.021)) * (z < -0.05)
    for k in (-1, 0, 1):
        t = q[0] - 0.061
        c = y - (EYE[1] - 0.001 + k * (0.0045 + 0.42 * t))
        d = d + 0.0024 * np.exp(-((c / 0.0015) ** 2)) * step(t, 0, 0.004) * (1 - step(t, 0.014, 0.022)) * (z < -0.04)
    for h in (0.934, 0.946):
        d = d + 0.002 * np.exp(-(((y - h + 1.2 * x**2) / 0.0019) ** 2)) * (1 - step(q[0], 0.035, 0.055)) * (z < -0.05)
    # 鼻：鼻樑、鼻頭、鼻翼
    d = smin(d, cap(p, (0, 0.893, -0.134), (0, 0.864, -0.155), 0.0085, 0.0115), 0.014)
    d = smin(d, ell(p, (0, 0.857, -0.161), (0.016, 0.0135, 0.0145)), 0.008)
    d = smin(d, ell(q, (0.0165, 0.853, -0.148), (0.0095, 0.009, 0.012)), 0.005)
    # 嘴：上下唇和微笑的嘴縫、法令紋
    m = y - mouth_y(x)
    w = 1 - step(q[0], 0.018, 0.031)
    d = d - w * (0.0018 * np.exp(-(((m - 0.0055) / 0.004) ** 2)) + 0.0044 * np.exp(-(((m + 0.0065) / 0.0055) ** 2))) * (z < -0.05)
    d = d + 0.0046 * np.exp(-((m / 0.0028) ** 2)) * (1 - step(q[0], 0.029, 0.035)) * (z < -0.05)
    fl = q[0] - (0.0235 + 0.42 * (0.856 - y))
    d = d + 0.0042 * np.exp(-((fl / 0.003) ** 2)) * step(y, 0.812, 0.826) * (1 - step(y, 0.848, 0.86)) * (z < -0.05)
    ear = np.maximum(ell(q, (0.11, 0.872, -0.012), (0.014, 0.034, 0.022)), -ell(q, (0.124, 0.876, -0.018), (0.011, 0.02, 0.012)))
    return smin(d, ear, 0.012)


HAND = (0.33, 0.22, -0.612)


def arm(p):
    q = (np.abs(p[0]), p[1], p[2])
    sh, el, wr = (0.2, 0.612, -0.012), (0.292, 0.418, -0.2), (0.326, 0.29, -0.535)
    d = ell(q, (0.19, 0.597, -0.015), (0.058, 0.062, 0.06))
    d = smin(d, cap(q, sh, el, 0.052, 0.04), 0.03)
    d = smin(d, cap(q, (0.226, 0.56, -0.085), (0.268, 0.478, -0.155), 0.036, 0.033), 0.025)
    fa = lambda t: tuple(el[i] + (wr[i] - el[i]) * t for i in range(3))
    d = smin(d, cap(q, el, fa(0.35), 0.039, 0.0425), 0.03)
    d = smin(d, cap(q, fa(0.3), wr, 0.041, 0.0265), 0.03)
    # 手：掌＋四指繞住握把＋拇指
    h = ell(q, (0.331, 0.268, -0.585), (0.046, 0.0215, 0.052))
    h = smin(h, cap(q, wr, (0.33, 0.27, -0.58), 0.026, 0.025), 0.025)
    for i in range(4):
        x = 0.2925 + i * 0.0245
        r = [0.0135, 0.0142, 0.0138, 0.0122][i]
        pts = [(x, HAND[1] + rr * math.sin(math.radians(a)), HAND[2] - rr * math.cos(math.radians(a))) for a, rr in ((98, 0.043), (48, 0.044), (-8, 0.038), (-68, 0.035), (-120, 0.034))]
        h = smin(h, chain(q, pts, [r * 1.08, r * 1.04, r, r * 0.95, r * 0.85]), 0.007)
    h = smin(h, chain(q, [(0.292, 0.262, -0.565), (0.281, 0.222, -0.568), (0.287, 0.186, -0.592), (0.3, 0.177, -0.622)], [0.018, 0.0155, 0.0135, 0.0115]), 0.012)
    return smin(d, h, 0.02)


def vest_d(p):
    """汗衫外表面"""
    x, y, z = p
    d = torso(p) - 0.011
    d = smin(d, ell(p, (0, 0.25, 0.0), (0.184, 0.06, 0.148)), 0.05)  # 塞進褲頭、鼓起的下擺
    th = np.arctan2(x, z)
    warp = 0.5 * wave(th * 2, y * 9, z * 0, 3)
    low = 1 - step(y, 0.24, 0.42)
    f1 = fold(th * 6 + np.sin(y * 9) + warp, y * 7, 0 * z, 11)  # 直向垂褶
    f2 = fold(th * 1.6 + warp, y * 34 + np.abs(th) * 3, 0 * z, 5)  # 腰間橫褶
    f3 = fold(np.abs(x) * 26 + y * 20 + warp, (y - np.abs(x)) * 7, 0 * z, 23)  # 腋下往腰的斜褶
    w = 0.0042 * f1 * (0.45 + low) + 0.0058 * f2 * step(y, 0.17, 0.22) * (1 - step(y, 0.3, 0.42)) + 0.0042 * f3 * step(y, 0.28, 0.4) * (1 - step(y, 0.52, 0.62))
    return d - w


def vest(p):
    d = vest_d(p)
    q = (np.abs(p[0]), p[1], p[2])
    s = np.abs(d + 0.0045) - 0.0045
    s = smax(s, -ell(q, (0.243, 0.6, -0.012), (0.112, 0.13, 0.15)), 0.006)  # 袖洞
    neck = ell(p, (0, 0.79, -0.075), (0.098, 0.13, 0.16))
    s = smax(s, -neck, 0.006)
    # 滾邊
    rim = np.minimum(np.abs(ell(q, (0.243, 0.6, -0.012), (0.112, 0.13, 0.15)) - 0.006), np.abs(neck - 0.006))
    s = s - 0.0018 * np.exp(-((rim / 0.006) ** 2))
    return smax(s, 0.135 - p[1], 0.006)


def shorts(p):
    x, y, z = p
    q = (np.abs(x), y, z)
    d = ell(p, (0, 0.105, 0.005), (0.2, 0.115, 0.162))
    d = smin(d, cap(q, (0.115, 0.09, 0.0), (0.12, 0.075, -0.09), 0.1, 0.092), 0.05)
    th = np.arctan2(x, z)
    f = fold(th * 5 + y * 12, y * 14, z * 12, 31) * 0.005 + fold(q[0] * 24, y * 30, z * 20, 8) * 0.003
    d = d - f * (1 - step(y, 0.15, 0.18))
    rr = np.sqrt((x / 0.193) ** 2 + ((z - 0.002) / 0.157) ** 2)
    d = smin(d, smax((rr - 1) * 0.165, np.abs(y - 0.165) - 0.04, 0.012), 0.03)  # 鬆緊褲頭
    d = smax(d, y - 0.205, 0.008)
    band = np.exp(-(((y - 0.186) / 0.013) ** 4)) * 0.004
    return d - band - 0.0016 * np.sin(th * 60) * np.exp(-(((y - 0.186) / 0.012) ** 4))


def leg_cloth(p):
    x, y, z = p
    a, b = (0, 0.0, 0.0), (0, -0.095, -0.275)
    d = smin(ell(p, a, (0.099, 0.098, 0.098)), cap(p, a, b, 0.096, 0.094), 0.03)
    u = (y * b[1] + z * b[2]) / (b[1] ** 2 + b[2] ** 2)
    f = fold(x * 16, y * 14, u * 11, 17) * 0.006 + fold(x * 9, y * 22 + u * 5, u * 4, 29) * 0.004
    d = d - f * step(u, 0.0, 0.3)
    hem = u - 0.93
    d = smax(d, hem * 0.29, 0.006)
    d = d - 0.0025 * np.exp(-(((u - 0.84) / 0.07) ** 4))
    return smax(d, -np.maximum(cap(p, a, (0, b[1] * 1.3, b[2] * 1.3), 0.084, 0.083), (0.55 - u) * 0.29), 0.004)


def leg_skin(p):
    kn, an = (0, -0.112, -0.312), (0, -0.575, -0.198)
    d = cap(p, (0, -0.04, -0.12), kn, 0.074, 0.056)
    d = smin(d, ell(p, (0, -0.118, -0.33), (0.05, 0.056, 0.046)), 0.03)
    d = smin(d, cap(p, kn, (0, -0.33, -0.255), 0.05, 0.046), 0.03)
    d = smin(d, ell(p, (0, -0.265, -0.232), (0.05, 0.11, 0.053)), 0.035)  # 小腿肚
    d = smin(d, cap(p, (0, -0.32, -0.255), an, 0.043, 0.029), 0.03)
    ft = cap(p, (0, -0.59, -0.175), (0, -0.597, -0.3), 0.031, 0.026)
    ft = smin(ft, ell(p, (0, -0.594, -0.29), (0.046, 0.022, 0.06)), 0.03)
    ft = smin(ft, cap(p, an, (0, -0.585, -0.27), 0.032, 0.022), 0.03)
    q = (np.abs(p[0]), p[1], p[2])
    ft = smin(ft, ell(q, (0.029, -0.568, -0.198), (0.011, 0.014, 0.014)), 0.014)  # 腳踝
    for i, (x, zt, r) in enumerate(((-0.029, -0.372, 0.0145), (-0.008, -0.37, 0.0108), (0.009, -0.362, 0.0102), (0.0245, -0.35, 0.0098), (0.038, -0.334, 0.0092))):
        ft = smin(ft, cap(p, (x, -0.596, -0.32), (x * 1.05, -0.604, zt), r, r), 0.007)
    return smin(d, ft, 0.025)


def sole2d(p):
    w = 0.049 + 0.007 * step(-p[2], 0.2, 0.32)
    zc = np.clip(p[2], -0.342, -0.182)
    return np.sqrt(p[0] ** 2 + (p[2] - zc) ** 2) - w


def slab(y0, y1, grow=0.0):
    return lambda p: smax(sole2d(p) - grow, np.maximum(y0 - p[1], p[1] - y1), 0.005)


def strap(p):
    s = np.abs(leg_skin(p) - 0.0055) - 0.0042
    c = p[2] + 0.3 - 0.35 * (p[1] + 0.6)
    return smax(smax(s, np.abs(c) - 0.03, 0.005), -0.628 - p[1], 0.003)


def towel(p):
    x, y, z = p
    a = np.arctan2(x, z)
    cy = 0.722 + 0.022 * np.cos(a)
    R = 1.0 / np.sqrt((np.sin(a) / 0.093) ** 2 + (np.cos(a) / 0.082) ** 2)
    rr = np.sqrt(x**2 + (z + 0.012) ** 2) - R
    tw = fold(a * 3 + y * 60, y * 25, rr * 40, 41)
    d = np.sqrt((rr * 0.95) ** 2 + ((y - cy) * 0.8) ** 2) - 0.026 - 0.0045 * tw
    cx = 0.088 + (0.72 - y) * 0.09
    v = vest_d(p)
    f = fold(x * 45, y * 7, 0 * z, 43)
    s = np.abs(v - 0.012 - 0.004 * f - 0.008 * step(y, 0.5, 0.66)) - 0.0055
    s = smax(s, np.abs(x - cx) - 0.05 - 0.004 * np.sin(y * 25), 0.006)
    s = smax(s, np.maximum(0.405 + 0.01 * np.sin(x * 40) - y, y - 0.735), 0.006)
    s = smax(s, 0.02 - z, 0.01)
    return smin(d, s, 0.03)


def hair(p):
    x, y, z = p
    d = head(p) - 0.007 - 0.0016 * wave(x * 130, y * 50, z * 130, 51)
    line = 0.805 + 0.03 * step(np.abs(x), 0.05, 0.1) + 1.15 * np.maximum(0.03 - z, 0)
    return smax(d, line - y, 0.01)


# ---------- 材質 ----------
def m_skin():
    k = N('皮膚')
    p = k.pos()
    c = k.mix(k.ramp(k.noise(p, 14, 3), 0.35, 0.7), '#c08052', '#cf9365')
    c = k.mix(k.math('MULTIPLY', k.ramp(k.noise(p, 45, 2), 0.55, 0.75), 0.25), c, '#a85f3e')
    t = k.n('SeparateXYZ', {0: k.attr('face')}).outputs
    c = k.mix(k.math('MULTIPLY', t[2], 0.35), c, '#c0603f')
    c = k.mix(k.math('MULTIPLY', t[1], 0.55), c, '#a8573f')
    c = k.mix(k.math('MULTIPLY', t[0], 0.85), c, '#46201a')
    k.b.inputs['Subsurface Weight'].default_value = 0.12
    k.b.inputs['Subsurface Radius'].default_value = (0.02, 0.008, 0.004)
    k.bump(k.noise(p, 420, 3), 0.18, 0.0012)
    return k.out(dirt(k, c, 0.35, 0.05, '#6b3524'), 0.52)


def m_cloth(name, c, dust, thread=900, bump=0.2):
    k = N(name)
    p = k.pos()
    x = k.mix(k.math('MULTIPLY', k.ramp(k.noise(p, 8, 4), 0.4, 0.75), 0.35), c, dust)
    k.bump(k.math('ADD', k.math('MULTIPLY', k.noise(p, 38, 3, 0.5, 0.8), 1.0), k.math('MULTIPLY', k.noise(p, thread, 1), 0.25)), bump, 0.006)
    k.b.inputs['Sheen Weight'].default_value = 0.15
    return k.out(dirt(k, x, 0.4, 0.05, '#4a4036'), 0.88)


def m_towel():
    k = N('毛巾')
    y = k.n('SeparateXYZ', {0: k.pos()}).outputs[2]
    f = None
    for c in (0.448, 0.468, 0.498):
        w = 0.005 if c != 0.468 else 0.009
        s = k.math('LESS_THAN', k.math('ABSOLUTE', k.math('SUBTRACT', y, BOSS[1] + c)), w)
        f = s if f is None else k.math('MAXIMUM', f, s)
    c = k.mix(f, '#f3f1ea', '#2f74c8')
    k.bump(k.noise(k.pos(), 330, 3, 0.7), 0.7, 0.004)
    k.b.inputs['Sheen Weight'].default_value = 0.4
    return k.out(dirt(k, c, 0.35, 0.04, '#6a6257'), 0.95)


def m_hat():
    k = N('斗笠竹編')
    s = k.n('SeparateXYZ', {0: k.attr('polar')})
    a, r = s.outputs[0], s.outputs[1]
    fr = lambda v, n: k.math('PINGPONG', k.math('MULTIPLY', v, n), 1)
    n = k.noise(k.n('CombineXYZ', {0: k.math('MULTIPLY', a, 90), 1: k.math('MULTIPLY', r, 5)}).outputs[0], 1.5, 4)
    rib = k.ramp(fr(a, 128), 0.12, 0.4)  # 放射狀竹篾
    hoop = k.ramp(fr(r, 40), 0.12, 0.45)  # 同心竹圈
    # 上下交錯
    chk = k.math('PINGPONG', k.math('ADD', k.math('FLOOR', k.math('MULTIPLY', a, 64)), k.math('FLOOR', k.math('MULTIPLY', r, 20))), 1)
    h = k.math('ADD', k.math('MULTIPLY', rib, hoop), k.math('MULTIPLY', chk, 0.35))
    c = k.mix(k.ramp(n, 0.3, 0.72), '#d9ba78', '#b18c4d')
    c = k.mix(k.math('MULTIPLY', chk, 0.22), c, '#96703a')
    c = k.mix(k.math('MULTIPLY', k.math('SUBTRACT', 1, k.math('MULTIPLY', rib, hoop)), 0.6), c, '#5f421f')
    c = k.mix(k.math('MULTIPLY', k.ramp(k.noise(k.pos(), 9, 4), 0.5, 0.75), 0.3), c, '#8a6a3c')
    k.bump(h, 0.55, 0.004)
    return k.out(c, 0.72)


def build_hat():
    m = m_hat()
    band = m_plain('斗笠滾邊', '#8f6a36', 0.75, 0.4, 300)
    nr, na = 40, 128  # 帽面
    vs, fs, pol = [], [], []
    for i in range(nr + 1):
        u = i / nr
        r = 0.355 * u
        for k in range(na):
            a = 2 * math.pi * k / na
            y = 0.108 - 0.205 * (u**1.07) - 0.004 * math.exp(-u * 12) + 0.0035 * u * u * math.sin(3 * a + 1) + 0.0016 * u * math.cos(k * math.pi)
            vs.append((r * math.cos(a), y, r * math.sin(a)))
            pol.append((k / na, u, 0))
    for i in range(nr):
        for k in range(na):
            q = (k + 1) % na
            fs.append((i * na + k, i * na + q, i * na + na + q, i * na + na + k))
    o = raw('hat', vs, fs, m)
    fix(o)
    # 每個面角落存極座標，避免接縫
    uv = o.data.attributes.new('polar', 'FLOAT_VECTOR', 'CORNER')
    for f in o.data.polygons:
        ks = [pol[v][0] for v in f.vertices]
        for li, v in zip(f.loop_indices, f.vertices):
            a = pol[v][0]
            uv.data[li].vector = (a + (1 if max(ks) - min(ks) > 0.5 and a < 0.5 else 0), pol[v][1], 0)
    s = o.modifiers.new('s', 'SOLIDIFY')
    s.thickness, s.offset = 0.006, 0
    ps = [o]
    rim = [(0.354 * math.cos(a), -0.0965 + 0.0035 * math.sin(3 * a + 1), 0.354 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 96, endpoint=False)]
    ps.append(tube('rim', rim, 0.0065, band, 8, False, True))
    ps.append(lathe('tip', [(0, 0.114), (0.014, 0.112), (0.026, 0.103), (0.03, 0.094)], band, 20))
    ps.append(ring('inner', (0, -0.012, 0), 0.128, 0.008, band, 40, 6, 'y'))
    for q in ps:
        q.location += P((0, 1.03, -0.02))
    return join('boss_hat', ps, (0, 1.03, -0.02))


def build():
    sk = m_skin()
    ve = m_cloth('白汗衫', '#efebe0', '#d6cdb8')
    pa = m_cloth('藍短褲', '#3d5a82', '#5b7596', 700, 0.3)
    hr = m_cloth('白髮', '#d6d1c6', '#aaa498', 500, 0.6)
    wh = m_plain('拖鞋白', '#f3f1ea', 0.6, 0.15, 200, dust='#cfc8b8')
    bl = m_plain('拖鞋藍', '#2f74c8', 0.5, 0.15, 200, dust='#4a80bd')
    trunk = lambda p: smax(torso(p), 0.38 - p[1], 0.01)
    body = [
        sdf('torso', trunk, (-0.25, 0.34, -0.2), (0.25, 0.8, 0.2), 0.0055, sk, 0.4),
        sdf('vest', vest, (-0.24, 0.1, -0.2), (0.24, 0.74, 0.21), 0.0035, ve, 0.4, 3),
        sdf('shorts', shorts, (-0.25, -0.05, -0.22), (0.25, 0.23, 0.2), 0.0045, pa, 0.4),
        sdf('towel', towel, (-0.17, 0.37, -0.17), (0.2, 0.82, 0.23), 0.0035, m_towel(), 0.4, 3),
    ]
    for e in (0, 1):  # 兩隻手分開算，節省記憶體
        lo, hi = ((0.12, 0.13, -0.7), (0.42, 0.71, 0.08)) if e else ((-0.42, 0.13, -0.7), (-0.12, 0.71, 0.08))
        body.append(sdf('arm', arm, lo, hi, 0.0036, sk, 0.4))
    hd = join('boss_head', [
        face_tint(sdf('head', head, (-0.14, 0.7, -0.185), (0.14, 1.04, 0.12), 0.0021, sk, 0.8, 2)),
        *eyes(),
        sdf('hair', hair, (-0.15, 0.76, -0.2), (0.15, 1.06, 0.15), 0.004, hr, 0.35),
    ])
    b = join('boss_body', body)
    legs = []
    for x in (-1, 1):
        flip = lambda f: (lambda p: f((p[0] * -x, p[1], p[2])))  # 大腳趾朝內
        L = [
            sdf('skin', flip(leg_skin), (-0.09, -0.645, -0.41), (0.09, 0.02, -0.03), 0.004, sk, 0.4),
            sdf('cloth', flip(leg_cloth), (-0.13, -0.23, -0.34), (0.13, 0.13, 0.13), 0.004, pa, 0.4),
            sdf('sole', flip(slab(-0.632, -0.612)), (-0.07, -0.66, -0.42), (0.07, -0.6, -0.11), 0.003, wh, 0.25),
            sdf('sole2', flip(slab(-0.652, -0.63, 0.001)), (-0.07, -0.67, -0.42), (0.07, -0.61, -0.11), 0.003, bl, 0.25),
            sdf('strap', flip(strap), (-0.08, -0.65, -0.36), (0.08, -0.53, -0.23), 0.0025, bl, 0.35),
        ]
        l = join(f'boss_leg_{"L" if x < 0 else "R"}', L)
        legs.append(l)
        l.location = P((BOSS[0] + x * 0.12, BOSS[1] + 0.1, BOSS[2]))
        l.rotation_euler.x = -x * 0.25  # 預覽用踩踏姿勢，原點仍是遊戲的轉軸
    hat = build_hat()
    for o in (b, hd, hat):
        o.location += P(BOSS)
    return [b, hd, hat] + legs
