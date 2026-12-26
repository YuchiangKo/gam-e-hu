# 盆栽、樹、椰子葉。顏色偏白，由遊戲染色；flow 是九重葛，自帶顏色
from parts import *


def m_tone(name, a, b, dark, r0, r1):
    k = N(name)
    p = k.pos()
    r = k.n('VectorMath', {0: p}, operation='LENGTH').outputs['Value']
    c = k.mix(k.ramp(k.noise(p, 3.5, 3), 0.35, 0.66), a, b)
    c = k.mix(k.ramp(k.noise(k.attr('grain'), 1, 1), 0.3, 0.7), c, b)
    z = k.n('SeparateXYZ', {0: p}).outputs[2]
    f = k.math('SUBTRACT', k.ramp(r, r0, r1), k.math('MULTIPLY', k.ramp(z, 0.1, -0.8), 0.45))
    return k.out(k.mix(f, dark, c), 0.7)


def leaves(name, n, r0, r1, size, mat, seed, lump=0.12, slim=0.3):
    """每片葉六個點：中脈凹、葉尖下垂"""
    q = random.Random(seed)
    vs, fs, gr = [], [], []
    for i in range(n):
        y = 1 - 2 * (i + 0.5) / n
        a = i * 2.39996
        w = math.sqrt(1 - y * y)
        d = Vector((math.cos(a) * w, y, math.sin(a) * w))
        k = 1 + lump * math.sin(d.x * 5 + d.y * 3) * math.cos(d.z * 5 - d.y * 2)
        c = d * q.uniform(r0, r1) * k
        t = (d * q.uniform(0.35, 1.0) + Vector((q.uniform(-1, 1), q.uniform(-0.5, 0.7), q.uniform(-1, 1))) * 0.8).normalized()
        s = t.cross(d + Vector((q.uniform(-0.5, 0.5), q.uniform(-0.5, 0.5), q.uniform(-0.5, 0.5)))).normalized()
        m = s.cross(t)
        L = size * q.uniform(0.7, 1.25)
        b = len(vs)
        vs += [c, c + t * L * 0.42 + s * L * slim + m * L * 0.07, c + t * L * 0.5, c + t * L * 0.42 - s * L * slim + m * L * 0.07, c + t * L - m * L * 0.16]
        fs += [(b, b + 1, b + 2), (b, b + 2, b + 3), (b + 1, b + 4, b + 2), (b + 2, b + 4, b + 3)]
        gr += [(i * 7.3, 0, 0)] * 5
    o = raw(name, vs, fs, mat, True)
    attr(o, 'grain', gr)
    return o


def core(r, mat, seg=10):
    o = ball('core', (0, 0, 0), r, mat, seg=seg)
    attr(o, 'grain', np.zeros((len(o.data.vertices), 3)))
    return o


def build():
    O = []
    J = lambda n, o: O.append(join(n, o))
    lt = m_tone('葉白', '#cfd2c0', '#fbfaea', '#76806a', 0.5, 0.95)
    J('leaf', [core(0.7, lt), leaves('l', 105, 0.62, 0.95, 0.52, lt, 1)])
    J('tree', [core(0.8, lt, 8), leaves('l', 105, 0.68, 1.02, 0.42, lt, 2, 0.2, 0.34)])
    J('crown', [core(0.72, lt), leaves('l', 230, 0.62, 1.02, 0.33, lt, 3, 0.18, 0.32)])
    gn, pk = m_tone('葉綠', '#5f7a42', '#8fa65c', '#2f4227', 0.5, 0.95), m_tone('九重葛', '#c9608f', '#ee9fbd', '#8a3f68', 0.45, 0.95)
    J('flow', [core(0.66, gn), leaves('l', 50, 0.6, 0.9, 0.5, gn, 4), leaves('f', 80, 0.76, 1.02, 0.3, pk, 5, 0.12, 0.42)])
    # 椰子葉：中脈下垂、兩側羽葉。沿 -z 伸出，長 3.4
    k = N('椰葉')
    p = k.pos()
    c = k.mix(k.ramp(k.noise(p, 5, 3), 0.35, 0.65), '#d5d8c0', '#fdfbe6')
    pm = k.out(k.mix(k.ramp(k.n('SeparateXYZ', {0: p}).outputs[1], 0.0, 0.7), '#8c8c68', c), 0.6)
    mid = lambda t: Vector((0, 0.9 * math.sin(t * 2) - 1.9 * t * t, -3.4 * t))
    vs, fs = [], []
    for i in range(1, 19):
        t = i / 18.5
        a = mid(t)
        L = 0.95 * math.sin(math.pi * min(1, 0.16 + t * 0.86)) ** 0.7 + 0.08
        for e in (-1, 1):
            b = len(vs)
            tip = a + Vector((e * L * 0.72, -0.34 * L - 0.1 * t, -L * 0.62))
            m = a.lerp(tip, 0.45) + Vector((0, 0.06, 0))
            vs += [a + Vector((0, 0, 0.045)), a - Vector((0, 0, 0.045)), m - Vector((0, 0.02, 0.06)), m + Vector((0, 0.02, 0.05)), tip]
            fs += [(b, b + 1, b + 2, b + 3) if e > 0 else (b + 3, b + 2, b + 1, b), (b + 3, b + 2, b + 4) if e > 0 else (b + 4, b + 2, b + 3)]
    lf = raw('lf', vs, fs, pm, False)
    J('palm', [lf, tube('rb', [tuple(mid(t)) for t in (0, 0.25, 0.5, 0.75, 1)], [0.045, 0.012], pm, 5)])
    return O


def assemble(p):
    """法線改成由中心向外，整叢受光才柔和"""
    for n, o in p.items():
        me = o.data
        v = verts(o)
        if n == 'palm':
            continue
        nr = np.empty(len(v) * 3, 'f')
        me.vertices.foreach_get('normal', nr)
        nr = nr.reshape(-1, 3)
        d = v / np.linalg.norm(v, axis=1, keepdims=True)
        nr *= np.sign((nr * d).sum(1, keepdims=True) + 1e-6)
        m = d * 0.7 + nr * 0.45 + np.array([0, 0, 0.25])
        m /= np.linalg.norm(m, axis=1, keepdims=True)
        me.normals_split_custom_set_from_vertices(m.tolist())
    return list(p.values())


BOOST = {'tree': 0.7, 'palm': 0.6}
TEX = 1024
