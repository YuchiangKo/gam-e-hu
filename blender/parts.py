# 攤位、障礙物、街景共用的小零件
from common import *


def grid(name, nu, nv, f, mat, smooth=True):
    """f(u, v) → 遊戲座標，u、v 介於 0～1"""
    vs = [f(i / nu, j / nv) for j in range(nv + 1) for i in range(nu + 1)]
    n = nu + 1
    fs = [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(nv) for i in range(nu)]
    return raw(name, vs, fs, mat, smooth)


def bars(name, items, mat):
    """很多根細方條合成一個網格。items: [(中心, 尺寸)]"""
    vs, fs = [], []
    for c, s in items:
        b = len(vs)
        for x in (-1, 1):
            for y in (-1, 1):
                for z in (-1, 1):
                    vs.append((c[0] + x * s[0] / 2, c[1] + y * s[1] / 2, c[2] + z * s[2] / 2))
        fs += [tuple(b + i for i in q) for q in ((0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3))]
    o = raw(name, vs, fs, mat, False)
    fix(o)
    return o


def G(at=(0, 0, 0), ry=0, rx=0, rz=0, s=1):
    """遊戲座標的擺放：先 rz、rx 再 ry"""
    s = s if hasattr(s, '__len__') else (s, s, s)
    R = Matrix.Rotation(ry, 4, 'Z') @ Matrix.Rotation(rx, 4, 'X') @ Matrix.Rotation(-rz, 4, 'Y')
    return Matrix.Translation(P(at)) @ R @ Matrix.Diagonal((s[0], s[2], s[1], 1))


def put(objs, m):
    for o in objs if isinstance(objs, (list, tuple)) else [objs]:
        if o.modifiers:
            apply(o)
        o.data.transform(m @ o.matrix_basis)
        o.matrix_basis = Matrix()
        if m.determinant() < 0:
            o.data.flip_normals()
    return objs


def copy(o, m=Matrix()):
    c = o.copy()
    c.data = o.data.copy()
    bpy.context.scene.collection.objects.link(c)
    return put(c, m)


def m_stripe(name, axis, period, stops, rough=0.7, cross=None, sand=0.0, weave=120):
    """stops: [(起點 0～1, 顏色)]；cross 再疊另一方向的條紋"""
    k = N(name)
    p = k.pos()
    xyz = k.n('SeparateXYZ', {0: p}).outputs

    def band(ax, per, st):
        r = k.n('ValToRGB')
        r.color_ramp.interpolation = 'CONSTANT'
        e = r.color_ramp.elements
        while len(e) < len(st):
            e.new(0.5)
        for q, (t, c) in zip(e, st):
            q.position, q.color = t, col(c)
        k.set(r.inputs[0], k.math('FRACT', k.math('ADD', k.math('DIVIDE', xyz['xzy'.index(ax)], per), 50)))
        return r.outputs[0]

    c = band(axis, period, stops)
    if cross:
        o = k.n('Mix', data_type='RGBA', blend_type='MULTIPLY')
        k.set(o.inputs[0], 1.0)
        k.set(o.inputs[6], c)
        k.set(o.inputs[7], band(*cross))
        c = o.outputs[2]
    c = k.mix(k.math('MULTIPLY', k.ramp(k.noise(p, 5, 5), 0.4, 0.75), 0.22), c, '#8f8068')
    if sand:
        c = k.mix(k.math('MULTIPLY', k.ramp(k.noise(p, 2.2, 8, 0.7), 0.5, 0.66), sand), c, '#d6bd8c')
    k.bump(k.noise(p, weave, 2), 0.15, 0.001)
    return k.out(dirt(k, c, 0.5, 0.05), rough)


def leafy(name, r, n, mat, size=0.09, seed=1, flat=0.9, up=0.35):
    """一叢葉子：每片兩個折面"""
    q = random.Random(seed)
    vs, fs = [], []
    for i in range(n):
        y = 1 - 1.65 * (i + 0.5) / n
        a, w = i * 2.39996 + q.uniform(-0.3, 0.3), math.sqrt(max(0, 1 - y * y))
        d = Vector((math.cos(a) * w, y, math.sin(a) * w))
        c = d * r * q.uniform(0.55, 1.0)
        c.y *= flat
        t = (d + Vector((q.uniform(-0.6, 0.6), up, q.uniform(-0.6, 0.6)))).normalized()
        s = t.cross(Vector((q.uniform(-1, 1), q.uniform(-0.3, 1), q.uniform(-1, 1)))).normalized()
        nrm = s.cross(t)
        L = size * q.uniform(0.75, 1.3)
        b = len(vs)
        vs += [c, c + t * L * 0.45 + s * L * 0.3 + nrm * L * 0.08, c + t * L - nrm * L * 0.12, c + t * L * 0.45 - s * L * 0.3 + nrm * L * 0.08]
        fs += [(b, b + 1, b + 2), (b, b + 2, b + 3)]
    o = raw(name, vs, fs, mat, False)
    return o


def m_leaf(name, a='#5f7f3c', b='#8fa955', deep='#33491f'):
    k = N(name)
    p = k.pos()
    c = k.mix(k.ramp(k.noise(p, 14, 2), 0.35, 0.65), a, b)
    c = k.mix(k.math('MULTIPLY', k.ramp(k.n('VectorMath', {0: p}, operation='LENGTH').outputs['Value'], 0.24, 0.1), 0.0), c, deep)
    return k.out(c, 0.55)
