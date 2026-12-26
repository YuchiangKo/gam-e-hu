# 三輪車：尺寸、輪子位置與遊戲相同
from common import *


def build():
    wood = m_wood('木板', '#a87b4e', '#7c5230')
    wood2 = m_wood('舊木板', '#8d6540', '#5d3d24', '#b8946a')
    iron = m_paint('綠漆鐵架', '#35564b')
    steel = m_steel('電鍍鐵')
    chain = m_steel('鏈條', '#6d6259', 0.45, 0.8)
    rubber = m_plain('輪胎橡膠', '#232326', 0.82, 0.25, 160, dust='#5a5148')
    seat = m_plain('坐墊皮', '#2a2422', 0.5, 0.35, 260, dust='#4a3c34')
    grip = m_plain('握把', '#9b3a2e', 0.7, 0.2, 200)
    red = m_glow('尾燈', '#ff4a30', 1.2)
    lens = m_glow('頭燈玻璃', '#f6efd6', 0.25)
    bed, fr, wh = [], [], []
    t = lambda pts, r, m=iron, **k: fr.append(tube('t', pts, r, m, **k))

    # ---- 車斗 ----
    for i in range(6):
        w = BW / 6 - 0.012
        bed.append(box('floor', (w, 0.05, BD + 0.05 + rng.uniform(-0.012, 0.012)), (-BW / 2 + BW * (i + 0.5) / 6, BY - 0.028 + rng.uniform(-0.002, 0.002), 0), [wood2, wood][i % 2], 0.006, 2, None, 8, 0.0015))
    for e in (-1, 1):
        for y, h, m in ((0.07, 0.118, wood), (0.2, 0.128, wood2)):
            bed.append(box('side', (0.036, h, BD + 0.1), (e * (BW / 2 + 0.03), BY + y, 0), m, 0.008, 3, None, 10, 0.002))
        bed.append(box('cap', (0.058, 0.024, BD + 0.13), (e * (BW / 2 + 0.03), BY + 0.279, 0), wood, 0.009, 3, None, 10, 0.0015))
    for z, sgn in ((-BD / 2 - 0.03, -1), (BD / 2 + 0.03, 1)):
        for i, h in enumerate((0.086, 0.088, 0.086)):
            bed.append(box('end', (BW + 0.02, h - 0.004, 0.04), (0, BY + 0.043 + i * 0.0885, z), [wood, wood2, wood][i], 0.008, 3, None, 8, 0.0015))
    # 鐵角、立柱、鉚釘
    def rivet(x, y, z, ax):
        fr.append(ball('rivet', (x, y, z), 0.0095, steel, (0.55, 1, 1) if ax == 'x' else (1, 1, 0.55), 10))
    for e in (-1, 1):
        X = e * (BW / 2 + 0.053)
        for z in (-BD / 2 + 0.02, -0.3, 0.3, BD / 2 - 0.02):
            wide = abs(z) > 0.5
            fr.append(box('post', (0.012, 0.35, 0.085 if wide else 0.05), (X, BY + 0.1, z), iron, 0.004, 2))
            for y in (0.06, 0.2):
                rivet(X + e * 0.007, BY + y, z, 'x')
        for z in (-BD / 2 - 0.056, BD / 2 + 0.056):
            fr.append(box('corner', (0.08, BH + 0.045, 0.012), (e * (BW / 2 + 0.018), BY + BH / 2 - 0.005, z), iron, 0.004, 2))
            for y in (0.04, 0.13, 0.22):
                rivet(e * (BW / 2 + 0.012), BY + y, z + math.copysign(0.007, z), 'z')
    # 後擋板插銷與鐵鍊扣
    for e in (-1, 1):
        fr.append(box('hinge', (0.045, 0.2, 0.01), (e * 0.24, BY + 0.075, BD / 2 + 0.055), iron, 0.003, 2))
        for y in (0.0, 0.07, 0.14):
            rivet(e * 0.24, BY + y, BD / 2 + 0.061, 'z')
    # ---- 車斗底架 ----
    for e in (-1, 1):
        t([(e * 0.38, BY - 0.085, -BD / 2 - 0.1), (e * 0.38, BY - 0.085, BD / 2 + 0.02)], 0.03)
        X = e * (BW / 2 - 0.06)
        for k in range(4):  # 葉片彈簧
            L = 0.36 - k * 0.07
            pts = [(X, 0.47 - k * 0.013 + 0.055 * (q / 0.36) ** 2, 0.35 + q) for q in np.linspace(-L, L, 13)]
            o = tube('leaf', pts, 0.0065, chain, 6, False)
            o.data.transform(Matrix.Translation(P((X, 0, 0))) @ Matrix.Diagonal((4, 1, 1, 1)) @ Matrix.Translation(-P((X, 0, 0))))
            fr.append(o)
        for z in (-0.01, 0.71):
            t([(X, 0.525, z), (e * 0.38, BY - 0.085, z)], 0.014)
        fr.append(box('ubolt', (0.07, 0.11, 0.05), (X, 0.425, 0.35), chain, 0.008, 2))
    for z in (-BD / 2 + 0.05, -0.25, 0.35, BD / 2 - 0.04):
        t([(-0.44, BY - 0.075, z), (0.44, BY - 0.075, z)], 0.018)
    t([(-BW / 2 - 0.19, 0.38, 0.35), (BW / 2 + 0.19, 0.38, 0.35)], 0.022, steel)
    # ---- 車架：後叉、斜管、座管、頭管 ----
    bb = (0, 0.46, SZ - 0.2)
    head0, head1 = (0, 0.86, FZ + 0.16), (0, 1.13, FZ + 0.265)
    t([bb, (0, BY - 0.13, -BD / 2 - 0.1), (0, BY - 0.12, -BD / 2 + 0.4)], 0.032)
    t([bb, (0, 0.6, (bb[2] + head0[2]) / 2 - 0.02), (0, 0.9, FZ + 0.18)], 0.03)
    t([bb, (0, 0.95, SZ + 0.02)], 0.028)
    t([(0, 0.94, SZ + 0.018), (0, 0.99, SZ + 0.022)], 0.017, steel)
    t([(0, 0.83, SZ + 0.0), (0, 1.06, FZ + 0.24)], 0.026)
    t([(-0.38, BY - 0.085, -BD / 2 - 0.08), (-0.1, 0.8, SZ + 0.25), (0, 0.84, SZ + 0.03)], 0.018)
    t([(0.38, BY - 0.085, -BD / 2 - 0.08), (0.1, 0.8, SZ + 0.25), (0, 0.84, SZ + 0.03)], 0.018)
    t([head0, head1], 0.038)
    lug = lambda c, r, w=0.008: fr.append(ball('weld', c, r, iron, seg=16))
    for c, r in ((bb, 0.05), ((0, 0.83, SZ), 0.036), ((0, 1.06, FZ + 0.24), 0.043), ((0, 0.9, FZ + 0.18), 0.044)):
        lug(c, r)
    fr.append(tube('bb', [(-0.055, bb[1], bb[2]), (0.055, bb[1], bb[2])], 0.04, steel, 20))
    # ---- 前叉（兩支，夾住前輪）----
    crown = (0, 0.83, FZ + 0.148)
    fr.append(box('crown', (0.16, 0.035, 0.05), crown, iron, 0.012, 3))
    for e in (-1, 1):
        t([(e * 0.07, 0.835, FZ + 0.15), (e * 0.07, 0.6, FZ + 0.07), (e * 0.07, 0.45, FZ + 0.012), (e * 0.07, 0.38, FZ)], [0.021, 0.02, 0.016, 0.013])
        fr.append(tube('nut', [(e * 0.05, 0.38, FZ), (e * 0.1, 0.38, FZ)], 0.017, steel, 6))
    # ---- 龍頭：略往後彎，握把位置不變 ----
    t([head1, (0, 1.2, FZ + 0.3)], 0.022, steel)
    B = FZ + 0.42
    t([(-0.4, 1.235, B + 0.02), (-0.24, 1.24, B), (-0.15, 1.235, B - 0.05), (0, 1.205, FZ + 0.305), (0.15, 1.235, B - 0.05), (0.24, 1.24, B), (0.4, 1.235, B + 0.02)], 0.0145, steel)
    for e in (-1, 1):
        pts = [(e * x, 1.24 - 0.00025 * k, B + 0.0022 * k) for k, x in enumerate(np.linspace(0.255, 0.405, 13))]
        fr.append(tube('grip', pts, [0.0235, 0.02, 0.0225, 0.02, 0.0225, 0.02, 0.0225, 0.02, 0.0225, 0.02, 0.0225, 0.021, 0.025], grip, 16, False))
        t([(e * 0.2, 1.232, B - 0.03), (e * 0.27, 1.215, B - 0.05), (e * 0.37, 1.205, B - 0.045)], 0.006, steel, seg=8)
        t([(e * 0.2, 1.228, B - 0.03), (e * 0.15, 1.225, B - 0.11), (e * 0.085, 1.13, FZ + 0.235), (e * 0.06, 0.98, FZ + 0.2), (e * 0.05, 0.85, FZ + 0.17)], 0.0045, rubber, seg=6)
    # 車鈴、頭燈
    fr.append(lathe('bell', [(0, 0.034), (0.012, 0.033), (0.026, 0.024), (0.033, 0.01), (0.035, 0), (0.031, 0)], steel, 24, (0.12, 1.25, B - 0.045)))
    fr.append(tube('bellstem', [(0.12, 1.235, B - 0.045), (0.12, 1.258, B - 0.045)], 0.007, chain, 8))
    fr.append(lathe('lamp', [(0, 0.075), (0.03, 0.07), (0.055, 0.04), (0.068, 0), (0.073, -0.012), (0.066, -0.016)], steel, 32, (0, 1.06, FZ + 0.13), 'z'))
    fr.append(lathe('lens', [(0, -0.024), (0.035, -0.021), (0.066, -0.01)], lens, 32, (0, 1.06, FZ + 0.13), 'z'))
    t([(0, 1.06, FZ + 0.18), (0, 1.06, FZ + 0.235)], 0.012)
    # ---- 坐墊 ----
    vs, fs = [], []
    prof = [(0, 0.05, 0), (0.12, 0.052, 0), (0.3, 0.06, 0), (0.5, 0.098, 0.002), (0.72, 0.135, 0.008), (0.9, 0.13, 0.014), (1, 0.09, 0.012)]
    rows = [np.array([np.interp(u, [q[0] for q in prof], [q[k] for q in prof]) for k in (1, 2)]) for u in np.linspace(0, 1, 22)]
    M = 24
    for i, (w, hy) in enumerate(rows):
        u = i / 21
        end = min(1, math.sqrt(max(0.0, min(u, 1 - u) * 9 + 0.03)))
        for k in range(M):
            a = 2 * math.pi * k / M
            sx, sy = math.cos(a), math.sin(a)
            x = w * math.copysign(abs(sx) ** 0.75, sx) * end
            y = (0.036 if sy > 0 else 0.03) * math.copysign(abs(sy) ** 0.8, sy) * end + hy - 0.014 * (1 - abs(sx)) * (sy > 0)
            vs.append((x, 1.012 + y, SZ - 0.13 + 0.33 * u))
    for i in range(21):
        for k in range(M):
            q = (k + 1) % M
            fs.append((i * M + k, i * M + q, i * M + M + q, i * M + M + k))
    fs += [tuple(range(M)), tuple(range(21 * M, 22 * M))]
    s = raw('seat', vs, fs, seat)
    fix(s)
    fr.append(s)
    for e in (-1, 1):  # 彈簧
        pts = [(e * 0.07 + 0.021 * math.cos(a), 0.925 + 0.065 * a / 31.4, SZ + 0.13 + 0.021 * math.sin(a)) for a in np.linspace(0, 31.4, 36 if LOD else 80)]
        fr.append(tube('spring', pts, 0.0042, steel, 6, False))
        t([(0, 0.93, SZ + 0.02), (e * 0.07, 0.925, SZ + 0.13)], 0.008, steel, seg=8)
    # ---- 擋泥板（薄殼＋捲邊＋支架）----
    def fender(c, w, R, a0, a1, wd):
        n, m2 = (18, 5) if LOD else (30, 9)
        vs, fs = [], []
        for i in range(n + 1):
            a = a0 + (a1 - a0) * i / n
            for j in range(m2):
                q = -1 + 2 * j / (m2 - 1)
                r = R - 0.022 * abs(q) ** 2.4
                vs.append((c[0] + q * w / 2, c[1] + r * math.sin(a), c[2] + r * math.cos(a)))
        for i in range(n):
            for j in range(m2 - 1):
                fs.append((i * m2 + j, i * m2 + j + 1, i * m2 + m2 + j + 1, i * m2 + m2 + j))
        o = raw('fender', vs, fs, iron)
        fix(o)
        s = o.modifiers.new('s', 'SOLIDIFY')
        s.thickness = 0.005
        fr.append(o)
        for q in (-1, 1):
            fr.append(tube('lip', [(c[0] + q * w / 2, c[1] + (R - 0.022) * math.sin(a), c[2] + (R - 0.022) * math.cos(a)) for a in np.linspace(a0, a1, 31)], 0.0045, iron, 6, False))
            for a in wd:
                fr.append(tube('stay', [(c[0] + q * w * 0.5, c[1] + (R - 0.02) * math.sin(a), c[2] + (R - 0.02) * math.cos(a)), (c[0] + q * 0.065, c[1], c[2])], 0.0045, steel, 6))
    for e in (-1, 1):
        fender((e * (BW / 2 + 0.16), 0.38, 0.35), 0.13, 0.435, -0.25, 2.5, [0.25, 2.2])
    fender((0, 0.38, FZ), 0.105, 0.43, 0.0, 1.9, [0.2])
    # 尾燈、牌照
    for e in (-1, 1):
        fr.append(box('lampbox', (0.15, 0.105, 0.03), (e * 0.36, BY - 0.115, BD / 2 + 0.012), iron, 0.01, 3))
        fr.append(box('tail', (0.125, 0.08, 0.03), (e * 0.36, BY - 0.115, BD / 2 + 0.028), red, 0.012, 3))
    # ---- 鏈條與後齒盤 ----
    def gear(c, r, n, w, m):
        vs = []
        for x in (-w / 2, w / 2):
            for k in range(n * 4):
                rr = r * (1.0 if k % 4 in (0, 3) else 0.93)
                a = 2 * math.pi * k / (n * 4)
                vs.append((c[0] + x, c[1] + rr * math.sin(a), c[2] + rr * math.cos(a)))
            for k in range(n * 4):
                a = 2 * math.pi * k / (n * 4)
                vs.append((c[0] + x, c[1] + r * 0.8 * math.sin(a), c[2] + r * 0.8 * math.cos(a)))
        q, fs = n * 4, []
        for k in range(q):
            l = (k + 1) % q
            fs += [(k, l, q + l, q + k), (2 * q + k, 2 * q + l, 3 * q + l, 3 * q + k), (k, l, 2 * q + l, 2 * q + k), (q + k, q + l, 3 * q + l, 3 * q + k)]
        o = raw('gear', vs, fs, m, False)
        fix(o)
        return o
    r0, r1, X = 0.105, 0.05, 0.06
    c0, c1 = (bb[1], bb[2]), (0.38, 0.35)
    path = [(c0[0] + r0 * math.sin(a), c0[1] + r0 * math.cos(a)) for a in np.linspace(-math.pi / 2, -3 * math.pi / 2, 14)]
    path += [(c1[0] + r1 * math.sin(a), c1[1] + r1 * math.cos(a)) for a in np.linspace(math.pi / 2, -math.pi / 2, 8)]
    path = np.array(path + [path[0]])
    d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(path, axis=0), axis=1))]
    nl = int(d[-1] / 0.034) // 2 * 2
    for i in range(nl):
        q = np.array([np.interp(d[-1] * (i + h) / nl, d, path[:, k]) for h in (0, 1) for k in (0, 1)]).reshape(2, 2)
        mid, v = q.mean(0), q[1] - q[0]
        w = 0.016 if i % 2 else 0.01
        o = box('lk', (w, 0.012, 0.036), (X, mid[0], mid[1]), chain, 0.003, 1, Matrix.Rotation(-math.atan2(v[0], v[1]), 4, 'X'))
        fr.append(o)
    fr.append(gear((X, 0.38, 0.35), r1, 14, 0.006, steel))
    for k in range(3):
        a = k * 2.094
        t([(X, 0.38, 0.35), (X, 0.38 + 0.042 * math.sin(a), 0.35 + 0.042 * math.cos(a))], 0.006, steel, seg=6)

    # ---- 踏板曲柄（獨立零件，之後可跟著踩踏轉）----
    ck = [gear((X, bb[1], bb[2]), r0, 30, 0.006, steel), tube('ax', [(-0.085, bb[1], bb[2]), (0.095, bb[1], bb[2])], 0.014, steel, 12)]
    for k in range(5):
        a = k * 1.257
        ck.append(tube('sp', [(X, bb[1], bb[2]), (X, bb[1] + 0.09 * math.sin(a), bb[2] + 0.09 * math.cos(a))], 0.007, steel, 8))
    for e in (-1, 1):
        z = bb[2] + e * 0.13
        ck.append(tube('arm', [(e * 0.082, bb[1], bb[2]), (e * 0.09, bb[1], z)], [0.014, 0.01], steel, 10))
        ck.append(box('pedal', (0.1, 0.022, 0.075), (e * 0.145, bb[1], z), rubber, 0.006, 2))
        for q in (-1, 1):
            ck.append(box('rail', (0.1, 0.028, 0.008), (e * 0.145, bb[1], z + q * 0.04), steel, 0.003, 1))

    # ---- 輪子（獨立零件，原點在輪軸）----
    wheels = []
    for wi, c in enumerate(WHEELS):
        w = []
        # 胎面：主體＋兩側花紋塊
        prof = [(0.34 + 0.045 * math.cos(a), 0.043 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 10 if LOD else 18, endpoint=False)]
        w.append(lathe('tyre', prof, rubber, 72, c, 'x', True))
        for k in range(54):
            a = k * 2 * math.pi / 54
            for q in (-1, 1):
                th = q * 0.52
                r = 0.34 + 0.0445 * math.cos(th)
                aa = a + (q * 0.029)
                o = box('lug', (0.024, 0.007, 0.02), (0, 0, 0), rubber, 0.002, 1)
                M4 = Matrix.Translation(P(c)) @ Matrix.Rotation(aa, 4, 'X') @ Matrix.Translation((0.0445 * math.sin(th), 0, r)) @ Matrix.Rotation(th, 4, 'Y')
                o.location = (0, 0, 0)
                o.data.transform(M4)
                w.append(o)
        w.append(lathe('rim', [(0.313, -0.026), (0.318, -0.03), (0.302, -0.024), (0.291, -0.012), (0.289, 0), (0.291, 0.012), (0.302, 0.024), (0.318, 0.03), (0.313, 0.026), (0.3, 0.012), (0.3, -0.012)], steel, 72, c, 'x', True))
        w.append(lathe('hub', [(0, -0.062), (0.014, -0.062), (0.014, -0.045), (0.036, -0.043), (0.036, -0.036), (0.02, -0.032), (0.018, 0), (0.02, 0.032), (0.036, 0.036), (0.036, 0.043), (0.014, 0.045), (0.014, 0.062), (0, 0.062)], steel, 24, c, 'x'))
        ns = 32
        for k in range(ns):  # 交叉輻條
            q = 1 if k % 2 else -1
            a = k * 2 * math.pi / ns
            b = a + (0.62 if (k // 2) % 2 else -0.62)
            w.append(tube('spoke', [(c[0] + q * 0.04, c[1] + 0.032 * math.sin(b), c[2] + 0.032 * math.cos(b)), (c[0] + q * 0.004, c[1] + 0.292 * math.sin(a), c[2] + 0.292 * math.cos(a))], 0.0026, steel, 5))
        w.append(tube('valve', [(c[0], c[1] + 0.29, c[2]), (c[0], c[1] + 0.25, c[2])], 0.004, chain, 6))
        wheels.append(join(f'wheel_{"LRF"[wi]}', w, c))
    return [join('cargo_bed', bed), join('frame', fr), join('crank', ck, bb)] + wheels
