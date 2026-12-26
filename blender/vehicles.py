# 車輛。轎車、掀背、廂型車、小貨車車頭朝 +x；公車朝 -z。*_paint 由遊戲染色，*_glass 由遊戲給透明材質
from parts import *
from obstacles import text

CARS = {
    'sedan': dict(h=2.2, ax=1.34, roof=(0.2, -1.02, 1.45), low=[(-2.1, 0.3), ('a', -1.34, 0.33, 0.4), ('a', 1.34, 0.33, 0.4), (2.08, 0.3), (2.2, 0.32, 2.21, 0.5), (2.21, 0.72, 2.02, 0.8), (1.5, 0.93, 0.98, 0.96), (-1.45, 0.99), (-2.0, 0.98, -2.12, 0.9), (-2.2, 0.8, -2.19, 0.45), (-2.19, 0.32, -2.1, 0.3)],
                  cab=[(1.02, 0.95), (0.98, 1.0), (0.32, 1.4), (0.1, 1.45), (-0.95, 1.45), (-1.12, 1.41), (-1.62, 0.97)], win=[[(0.8, 1.02), (0.24, 1.37), (-0.28, 1.38), (-0.28, 1.02)], [(-0.38, 1.02), (-0.38, 1.38), (-1.0, 1.37), (-1.32, 1.04)]]),
    'hatch': dict(h=1.92, ax=1.2, roof=(0.28, -1.3, 1.5), low=[(-1.84, 0.3), ('a', -1.2, 0.33, 0.4), ('a', 1.2, 0.33, 0.4), (1.82, 0.3), (1.93, 0.33, 1.93, 0.5), (1.93, 0.76, 1.74, 0.84), (1.35, 0.95, 1.0, 0.98), (-1.72, 1.02), (-1.9, 0.98, -1.92, 0.7), (-1.92, 0.33, -1.84, 0.3)],
                  cab=[(1.06, 0.97), (1.02, 1.02), (0.4, 1.45), (0.18, 1.5), (-1.2, 1.5), (-1.42, 1.46), (-1.82, 1.0)], win=[[(0.84, 1.04), (0.3, 1.42), (-0.22, 1.43), (-0.22, 1.04)], [(-0.32, 1.04), (-0.32, 1.43), (-1.02, 1.42), (-1.14, 1.04)]]),
    'van': dict(h=2.15, ax=1.36, roof=(1.24, -1.98, 1.79), low=[(-2.08, 0.3), ('a', -1.34, 0.33, 0.4), ('a', 1.4, 0.33, 0.4), (2.05, 0.3), (2.16, 0.34, 2.16, 0.55), (2.16, 0.86, 2.02, 0.98), (1.96, 1.06), (-2.08, 1.08), (-2.15, 1.06, -2.15, 0.8), (-2.15, 0.33, -2.08, 0.3)],
                cab=[(2.0, 1.04), (1.96, 1.1), (1.42, 1.72), (1.2, 1.78), (-1.9, 1.8), (-2.06, 1.74), (-2.12, 1.06)], win=[[(1.72, 1.12), (1.34, 1.66), (0.72, 1.68), (0.72, 1.12)], [(0.6, 1.12), (0.6, 1.68), (-0.6, 1.69), (-0.6, 1.12)], [(-0.72, 1.12), (-0.72, 1.69), (-1.86, 1.69), (-1.92, 1.12)]]),
}
GLASS = []


def outline(pts):
    o = []
    for q in pts:
        if q[0] == 'a':
            _, x, y, r = q
            o += [(x + r * math.cos(a), y + r * math.sin(a)) for a in np.linspace(math.pi, 0, 13)]
        elif len(q) == 4:
            a = o[-1]
            o += [((1 - t) ** 2 * a[0] + 2 * t * (1 - t) * q[0] + t * t * q[2], (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * q[1] + t * t * q[3]) for t in (0.33, 0.66, 1)]
        else:
            o.append(tuple(q))
    return o


def slab(name, pts, w, mat, b=0.04, holes=(), z=0, xs=(), ys=(), fn=None, seg=2):
    """側面輪廓往左右擠出；holes 是車窗。fn(x, y, z) → 新的 z"""
    import bmesh
    c = bpy.data.curves.new(name, 'CURVE')
    c.dimensions, c.fill_mode = '2D', 'BOTH'
    for ring_ in [outline(pts)] + [outline(h) for h in holes]:
        s = c.splines.new('POLY')
        s.points.add(len(ring_) - 1)
        for p, (x, y) in zip(s.points, ring_):
            p.co = (x, y, 0, 1)
        s.use_cyclic_u = True
    c.extrude, c.bevel_depth, c.bevel_resolution, c.offset = w / 2 - b, b, seg - 1, -b * 0.8
    o = bpy.data.objects.new(name, c)
    bpy.context.scene.collection.objects.link(o)
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(o)
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4)
    for ax, vals in ((0, xs), (1, ys)):
        for t in vals:
            n = [0, 0, 0]
            n[ax] = 1
            bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=[t * v for v in n], plane_no=n)
    for v in bm.verts:
        x, y, q = v.co
        q += z
        if fn:
            q = fn(x, y, q)
        v.co = P((x, y, q))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    return link(name, me, mat)


def pane(name, pts):
    """玻璃：四邊形或多邊形"""
    return raw(name, pts, [tuple(range(len(pts)))], None, False)


def wheel(x, z, r, w, M, e):
    o = [lathe('ty', [(r * 0.66, -w / 2), (r * 0.92, -w / 2), (r, -w * 0.36), (r, w * 0.36), (r * 0.92, w / 2), (r * 0.66, w / 2)], M['rub'], 28, (x, r, z), 'z')]
    s = e
    o.append(lathe('rm', [(r * 0.68, s * w * 0.5), (r * 0.6, s * w * 0.46), (r * 0.56, s * w * 0.2), (0, s * w * 0.2)], M['steel'], 24, (x, r, z), 'z'))
    for i in range(6):
        a = i * math.pi / 3
        b = box('sp', (r * 0.2, r * 0.5, 0.03), (0, 0, 0), M['steel'], 0.004)
        o.append(put(b, G((x, r, z + s * w * 0.4), rz=a) @ G((0, r * 0.32, 0))))
        o.append(ball('nt', (x + math.cos(a + 0.5) * r * 0.2, r + math.sin(a + 0.5) * r * 0.2, z + s * w * 0.46), 0.012, M['dark'], seg=6))
    o.append(lathe('cp', [(r * 0.16, s * w * 0.4), (r * 0.15, s * w * 0.52), (0, s * w * 0.54)], M['steel'], 14, (x, r, z), 'z'))
    return o


def person(at, hairc, shirt, s=1.0, hat=None):
    """車裡的人影：只有頭髮與肩膀，沒有臉"""
    x, y, z = at
    o = [ball('hd', (x, y, z), 0.11 * s, hairc, (1, 1.15, 0.95), 12), ball('sh', (x, y - 0.32 * s, z), 0.2 * s, shirt, (0.7, 1.0, 1.0), 12), tube('nk', [(x, y - 0.2 * s, z), (x, y - 0.05, z)], 0.05 * s, hairc, 8)]
    if hat:
        o.append(ball('ht', (x, y + 0.045 * s, z), 0.118 * s, hat, (1.05, 0.85, 1.0), 12))
    return o


def mats():
    M = dict(
        paint=m_plain('烤漆白', '#fdfcfa', 0.22, dust='#ece6da'), rub=m_plain('輪胎', '#232326', 0.85, 0.2, 120, dust='#4a4640'), steel=m_steel('鋁圈', '#c6cbcf', 0.28, 0.08), dark=m_plain('暗件', '#232428', 0.6, dust='#48443e'),
        lamp=m_plain('頭燈', '#fbf5e2', 0.12, dust='#e9e3d2'), tail=m_plain('尾燈紅', '#bd2a20', 0.2, dust='#8f1f18'), amber=m_plain('方向燈橘', '#e8922e', 0.2, dust='#c97a22'), plate=m_plain('車牌白', '#f1efe6', 0.5), ink=m_plain('車牌字', '#22252b', 0.8),
        seat=m_plain('椅布', '#8f7a63', 0.9, 0.4, 160, dust='#6f5d4b'), hair=m_plain('髮', '#2b2421', 0.7, dust='#4a3d34'), s1=m_plain('衣1', '#d9d2c2', 0.9), s2=m_plain('衣2', '#7f98a8', 0.9), s3=m_plain('衣3', '#b8786a', 0.9), cap=m_plain('帽', '#c9a24a', 0.8))
    return M


def plate(at, ry, M, t='赴-168', s=1.0):
    o = [box('pl', (0.42 * s, 0.16 * s, 0.014), (0, 0, 0), M['plate'], 0.004), text(t, 0.115 * s, (0, 0, 0.0095), 0, M['ink'])]
    return put([q for q in o if q], G(at, ry))


def make_car(kind, M):
    K = CARS[kind]
    h, W, top, belt = K['h'], 1.74, K['roof'][2], K['cab'][0][1]
    lean = 0.21
    hw = lambda y: 1 - lean * max(0, y - belt) / (top - belt)

    def body(x, y, z):
        t = abs(x) / h
        return z * (1 - 0.13 * t**6) * (1 - 0.045 * max(0, (y - 0.68) / 0.3) ** 2 - 0.05 * max(0, (0.55 - y) / 0.25) ** 2)

    side = lambda x, y, z: z * hw(y)
    xs = [i * 0.36 - h for i in range(1, int(h * 2 / 0.36) + 1)]
    pt = [slab('low', K['low'], W, M['paint'], 0.085, xs=xs, ys=(0.42, 0.55, 0.68, 0.82, 0.92), fn=body, seg=3)]
    for e in (-1, 1):
        pt.append(slab('sd', K['cab'], 0.05, M['paint'], 0.012, K['win'], e * 0.745, fn=side, seg=1))
    r0, r1 = K['roof'][:2]
    pt.append(box('rf', (r0 - r1 + 0.16, 0.07, 1.24), ((r0 + r1) / 2, top + 0.002, 0), M['paint'], 0.03, 3))
    for e in (-1, 1):
        # 前後柱
        a, b = K['cab'][1], K['cab'][2]
        pt.append(tube('ap', [(a[0], a[1], e * 0.72 * hw(a[1])), (b[0], b[1], e * 0.72 * hw(b[1])), (r0, top, e * 0.6)], 0.028, M['paint'], 8, False))
        a, b = K['cab'][6], K['cab'][5]
        pt.append(tube('cp', [(a[0], a[1], e * 0.72 * hw(a[1])), (b[0], b[1], e * 0.72 * hw(b[1])), (r1, top, e * 0.6)], 0.032, M['paint'], 8, False))
        pt.append(box('mr', (0.1, 0.12, 0.18), (K['cab'][0][0] - 0.24, belt + 0.1, e * 0.92), M['paint'], 0.035, 2))
    J = [join(f'{kind}_paint', pt)]
    o = []
    for x in (-K['ax'], K['ax']):
        for e in (-1, 1):
            o += wheel(x, e * 0.765, 0.33, 0.21, M, e)
    o += [box('ub', (h * 2 - 0.7, 0.2, 1.42), (0, 0.32, 0), M['dark'], 0.03)]
    # 內裝：椅背、方向盤、儀表台、駕駛
    fx = 0.05 if kind != 'van' else 0.95
    for e in (-1, 1):
        o += [box('st', (0.12, 0.42, 0.46), (fx - 0.42, belt + 0.02, e * 0.34), M['seat'], 0.04, 2), box('hr', (0.08, 0.14, 0.24), (fx - 0.45, belt + 0.27, e * 0.34), M['seat'], 0.03, 2)]
    o += [box('rs', (0.14, 0.4, 1.12), (fx - 1.12, belt - 0.02, 0), M['seat'], 0.04, 2), box('db', (0.3, 0.1, 1.24), (fx + 0.62, belt + 0.03, 0), M['dark'], 0.03, 2)]
    o.append(ring('sw', (0, 0, 0), 0.17, 0.014, M['dark'], 18, 6))
    put(o[-1], G((fx + 0.36, belt + 0.08, 0.34), 0, 0, 0.4))
    o += person((fx - 0.24, belt + 0.27, 0.34), M['hair'], M['s2' if kind == 'sedan' else 's1'], 1, M['cap'] if kind == 'van' else None)
    if kind == 'hatch':
        o += person((fx - 0.24, belt + 0.25, -0.34), M['hair'], M['s3'], 0.95)
    # 保險桿、水箱罩、燈
    n = 0.87
    nose = max(q[0] for q in outline(K['low']))
    for sgn, q in ((1, h), (-1, -h)):
        o.append(box('bp', (0.1, 0.13, W * n - 0.04), (q - sgn * 0.0, 0.42, 0), M['steel'] if kind == 'sedan' else M['dark'], 0.03, 2))
        for e in (-1, 1):
            o.append(box('be', (0.34, 0.12, 0.05), (q - sgn * 0.2, 0.42, e * 0.8), M['steel'] if kind == 'sedan' else M['dark'], 0.02))
    o.append(box('gr', (0.03, 0.16, 0.72), (nose - 0.004, 0.66, 0), M['dark'], 0.01))
    o += [box('gb', (0.02, 0.012, 0.7), (nose + 0.012, 0.6 + i * 0.03, 0), M['steel'], 0) for i in range(5)]
    for e in (-1, 1):
        o += [put(box('hl', (0.09, 0.17, 0.32), (0, 0, 0), M['lamp'], 0.035, 2), G((nose - 0.034, 0.67, e * 0.55), e * -0.12)), box('fl', (0.05, 0.09, 0.1), (nose - 0.075, 0.66, e * 0.755), M['amber'], 0.015)]
        o.append(ring('hr', (nose + 0.012, 0.67, e * 0.55), 0.068, 0.007, M['steel'], 16, 5))
        if kind == 'sedan':
            for z, w, m in ((0.68, 0.17, 'tail'), (0.52, 0.12, 'amber'), (0.42, 0.07, 'lamp')):
                o.append(box('tl', (0.05, 0.16, w), (-h + 0.02, 0.76, e * z), M[m], 0.016, 2))
        else:
            for y, t, m in ((0.96, 0.14, 'tail'), (0.83, 0.1, 'amber'), (0.73, 0.08, 'lamp')):
                o.append(box('tl', (0.05, t, 0.13), (-h + 0.02, y, e * 0.715), M[m], 0.016, 2))
        # 車門縫、把手、飾條、輪拱
        s = 0.868
        dx = [-0.33, 0.78 if kind != 'van' else 1.45, -1.05 if kind == 'sedan' else -0.95 if kind == 'hatch' else -0.66]
        o += [box('dl', (0.012, 0.5, 0.012), (x, 0.68, e * s), M['dark'], 0) for x in (dx if kind != 'van' else [0.66, 1.62, -0.66])]
        o += [box('ts', (h * 1.05, 0.028, 0.014), (-0.02, 0.6, e * (s + 0.004)), M['dark'], 0), box('ss', (h * 1.08, 0.05, 0.02), (0, 0.33, e * 0.83), M['dark'], 0)]
        o += [box('dh', (0.15, 0.026, 0.026), (x - 0.2, 0.86, e * (s - 0.002)), M['steel'], 0.006) for x in ((0.6, -0.42) if kind != 'van' else (0.95,))]
        for x in (-K['ax'], K['ax']):
            o.append(ring('wa', (x, 0.33, e * 0.842), 0.415, 0.014, M['dark'], 16, 5, 'z', 0, math.pi))
        o.append(box('mg', (0.015, 0.09, 0.14), (K['cab'][0][0] - 0.292, belt + 0.1, e * 0.92), M['steel'], 0))
        a, b = K['cab'][1], K['cab'][2]
        o.append(tube('wp', [(a[0] + 0.01, a[1] + 0.02, e * 0.12 + 0.12), ((a[0] + b[0]) / 2 + 0.03, (a[1] + b[1]) / 2 + 0.01, e * 0.12 + 0.36)], 0.008, M['dark'], 5))
    # 後廂線、後擋除霧線、牌照、排氣管
    o += [box('bl', (0.012, 0.012, 1.3), (-h - 0.004, 0.9 if kind == 'sedan' else 0.62, 0), M['dark'], 0), tube('ex', [(-h + 0.25, 0.27, 0.45), (-h - 0.04, 0.27, 0.45)], 0.03, M['steel'], 10)]
    o += plate((-h - 0.045, 0.6 if kind == 'sedan' else 0.72, 0), -math.pi / 2, M) + plate((h + 0.062, 0.42, 0), math.pi / 2, M, s=0.9)
    a, b = K['cab'][6], K['cab'][5]
    o += [box('df', (0.006, 0.006, 1.05 - i * 0.03), (a[0] + (b[0] - a[0]) * (0.25 + i * 0.13) + 0.02, a[1] + (b[1] - a[1]) * (0.25 + i * 0.13), 0), M['amber'], 0) for i in range(5)]
    o.append(tube('an', [(r0 - 0.1, top + 0.03, 0.5), (r0 - 0.5, top + 0.5, 0.5)], 0.005, M['dark'], 5))
    if kind == 'van':
        for e in (-1, 1):
            o.append(tube('rk', [(1.0, top + 0.09, e * 0.52), (-1.7, top + 0.09, e * 0.52)], 0.016, M['steel'], 8))
        o += [tube('rk', [(x, top + 0.09, -0.52), (x, top + 0.09, 0.52)], 0.014, M['steel'], 8) for x in (0.9, 0.05, -0.8, -1.6)]
    J.append(join(kind, o))
    g = []
    for (a, b) in ((K['cab'][1], K['cab'][2]), (K['cab'][6], K['cab'][5])):
        za, zb = 0.72 * hw(a[1]), 0.7 * hw(b[1])
        g.append(pane('g', [(a[0], a[1], -za), (b[0], b[1], -zb), (b[0], b[1], zb), (a[0], a[1], za)]))
    for e in (-1, 1):
        for w in K['win']:
            g.append(pane('g', [(x, y, e * 0.735 * hw(y)) for x, y in w]))
    GLASS.append(join(f'{kind}_glass', g))
    return J


def make_truck(M):
    blue, bed = m_paint('貨車藍', '#2c66ab', 0.35), m_paint('貨斗', '#8f9397', 0.8)
    cab = [(2.1, 1.05), (2.06, 1.1), (1.76, 1.72), (1.6, 1.78), (0.9, 1.78), (0.82, 1.72), (0.8, 1.05)]
    hw = lambda y: 1 - 0.13 * max(0, y - 1.05) / 0.73
    side = lambda x, y, z: z * hw(y)
    win = [(1.9, 1.14), (1.66, 1.68), (1.0, 1.68), (1.0, 1.14)]
    o = [slab('low', [(0.8, 0.42), ('a', 1.4, 0.33, 0.42), (2.1, 0.36), (2.17, 0.4, 2.18, 0.6), (2.17, 1.0, 2.08, 1.1), (0.8, 1.1)], 1.62, blue, 0.06, xs=(1.2, 1.6, 1.9), ys=(0.6, 0.85), fn=lambda x, y, z: z * (1 - 0.1 * max(0, x - 1.6) ** 2 / 0.3), seg=3)]
    for e in (-1, 1):
        o.append(slab('sd', cab, 0.05, blue, 0.012, [win], e * 0.745, fn=side, seg=1))
        o.append(tube('ap', [(2.06, 1.1, e * 0.73), (1.76, 1.72, e * 0.65), (1.6, 1.78, e * 0.6)], 0.028, blue, 8, False))
        o += [box('mr', (0.05, 0.24, 0.13), (1.98, 1.36, e * 0.95), M['dark'], 0.02, 2), tube('ma', [(1.95, 1.2, e * 0.76), (1.98, 1.25, e * 0.93)], 0.012, M['dark'], 6)]
        o += [box('hl', (0.06, 0.17, 0.3), (2.17, 0.72, e * 0.56), M['lamp'], 0.03, 2), box('fl', (0.05, 0.08, 0.1), (2.15, 0.9, e * 0.68), M['amber'], 0.015), box('dl', (0.012, 0.6, 0.012), (0.93, 0.78, e * 0.812), M['dark'], 0), box('dh', (0.14, 0.03, 0.02), (1.08, 0.95, e * 0.815), M['steel'], 0)]
        o += [ring('wa', (1.4, 0.33, e * 0.8), 0.43, 0.015, M['dark'], 16, 5, 'z', 0, math.pi), box('st', (0.1, 0.4, 0.5), (1.02, 1.14, e * 0.34), M['seat'], 0.04, 2)]
    o += [box('rf', (0.88, 0.07, 1.34), (1.27, 1.79, 0), blue, 0.03, 2), box('bk', (0.05, 0.3, 1.45), (0.82, 1.2, 0), blue, 0), box('gr', (0.03, 0.14, 0.7), (2.185, 0.7, 0), M['dark'], 0.01), box('bp', (0.1, 0.17, 1.58), (2.17, 0.45, 0), M['dark'], 0.03, 2), text('柑仔貨運', 0.13, (2.185, 0.93, 0), math.pi / 2, M['plate'])]
    o += person((1.2, 1.42, 0.34), M['hair'], M['s1'], 1, M['cap'])
    # 車斗
    o += [box('ch', (4.1, 0.16, 0.9), (0, 0.46, 0), M['dark'], 0.02), box('fl', (2.74, 0.06, 1.62), (-0.76, 0.76, 0), bed, 0.008)]
    for e in (-1, 1):
        o.append(box('sd', (2.74, 0.32, 0.045), (-0.76, 0.93, e * 0.81), blue, 0.01))
        o += [box('rb', (0.05, 0.3, 0.03), (-2.0 + i * 0.5, 0.93, e * 0.84), blue, 0.006) for i in range(6)] + [tube('hk', [(-1.9 + i * 0.6, 0.78, e * 0.86), (-1.86 + i * 0.6, 0.72, e * 0.88)], 0.012, M['steel'], 5) for i in range(4)]
        o += [box('tl', (0.05, 0.13, 0.2), (-2.13, 0.6, e * 0.68), M['tail'], 0.015, 2), box('ta', (0.05, 0.13, 0.12), (-2.13, 0.6, e * 0.5), M['amber'], 0.015, 2), box('mf', (0.02, 0.32, 0.26), (-1.75, 0.3, e * 0.74), M['rub'], 0)]
        o += wheel(1.4, e * 0.74, 0.33, 0.21, M, e) + wheel(-1.3, e * 0.74, 0.32, 0.24, M, e)
        o += [tube('gu', [(0.62, 0.8, e * 0.72), (0.62, 1.7, e * 0.72)], 0.024, M['steel'], 8)]
    o += [box('tg', (0.045, 0.32, 1.66), (-2.12, 0.93, 0), blue, 0.01), box('bb', (0.1, 0.12, 1.5), (-2.1, 0.42, 0), M['dark'], 0.02)] + [tube('gu', [(0.62, y, -0.72), (0.62, y, 0.72)], 0.02, M['steel'], 8) for y in (1.05, 1.35, 1.7)]
    o += [text('小心', 0.17, (-2.148, 0.93, 0.5), -math.pi / 2, M['plate']), text('易碎', 0.17, (-2.148, 0.93, -0.5), -math.pi / 2, M['plate'])] + plate((-2.15, 0.6, 0), -math.pi / 2, M, '柑-520')
    R = join('truck', [q for q in o if q])
    zb = 0.7
    g = [pane('g', [(2.06, 1.1, -0.73), (1.76, 1.71, -0.65), (1.76, 1.71, 0.65), (2.06, 1.1, 0.73)])] + [pane('g', [(x, y, e * 0.735 * hw(y)) for x, y in win]) for e in (-1, 1)]
    GLASS.append(join('truck_glass', g))
    # 三種貨
    gas, val = m_paint('瓦斯桶', '#9fa8a2', 0.9), m_plain('閥', '#b5483f', 0.6)
    c0 = []
    for i in range(8):
        x, z = 0.2 - (i // 3) * 0.62, ((i % 3) - 1) * 0.5
        c0 += [lathe('gs', [(0.15, 0.79), (0.2, 0.84), (0.205, 1.0), (0.205, 1.42), (0.17, 1.54), (0.07, 1.6), (0, 1.6)], gas, 20, (x, 0, z)), lathe('gr', [(0.12, 1.55), (0.125, 1.74), (0.11, 1.74), (0.105, 1.55)], gas, 14, (x, 0, z)), ball('gv', (x, 1.65, z), 0.045, val, seg=8), ring('gb', (x, 0.81, z), 0.17, 0.018, M['dark'], 18, 5, 'y')]
    from stall import basket
    cr = [m_plain('菜籃%d' % i, c, 0.45) for i, c in enumerate(('#4f7f95', '#b5544a', '#5f8a70'))]
    vg = [m_plain('菜%d' % i, c, 0.5, 0.2, 60, dust=d) for i, (c, d) in enumerate((('#e08a35', '#c96f28'), ('#7f9f45', '#a9bf6a'), ('#d9b545', '#b98f35')))]
    c1 = []
    for i in range(9):
        x, z = 0.15 - (i // 3) * 0.78, ((i % 3) - 1) * 0.5
        c1 += [box('bk', (0.68, 0.24, 0.46), (x, 0.92, z), cr[i % 3], 0.02)] + [box('br', (0.7, 0.035, 0.48), (x, y, z), cr[i % 3], 0.008) for y in (0.84, 1.03)]
        for q in range(12):
            c1.append(ball('v', (x + ((q % 4) - 1.5) * 0.155, 1.07 + 0.02 * (q % 2), z + ((q // 4) - 1) * 0.145), 0.085, vg[(i * 2 + i // 3) % 3], (1, 0.9, 1), 8))
    card, tp = m_plain('紙板', '#bf9563', 0.92, 0.25, 70, dust='#a67c4c'), m_plain('膠帶', '#d6b986', 0.3)
    c2 = []
    for i, (z, y, x, q) in enumerate([(-0.38, 1.05, 0, 0.62), (0.36, 1.02, 0.1, 0.56), (-0.3, 1.02, 0.85, 0.56), (0.4, 1.05, 0.95, 0.62), (-0.05, 1.55, 0.1, 0.56), (0.1, 1.5, 0.9, 0.5), (0, 1.03, 1.62, 0.5)]):
        b = [box('cb', (q, q * 0.86, q), (0, 0, 0), card, 0.01), box('ct', (q + 0.004, q * 0.862, 0.06), (0, 0.002, 0), tp, 0), text('雜貨', q * 0.27, (-q / 2 - 0.003, -0.06, 0), -math.pi / 2, M['ink'])]
        c2 += put([k for k in b if k], G((-x + 0.2, y, z), ((i * 37) % 10 - 5) * 0.04))
    c2 += [tube('rp', [(0.35, 0.95, -0.8), (-0.4, 1.86, -0.05), (-1.6, 0.95, 0.8)], 0.012, M['cap'], 6), tube('rp', [(0.35, 0.95, 0.8), (-0.4, 1.86, 0.05), (-1.6, 0.95, -0.8)], 0.012, M['cap'], 6)]
    return [R, join('cargo0', c0), join('cargo1', c1), join('cargo2', c2)]


def make_bus(M):
    cream, green, gold = m_plain('公車米', '#eee9dc', 0.3, dust='#d6cbb4'), m_plain('公車綠', '#2f7a6c', 0.3, dust='#4a7f70'), m_plain('公車金', '#d6a94a', 0.35)
    o = []
    # 側板畫在 (z, y) 平面，再轉 90 度。slab 的 x 對應車長
    wins = [[(-3.62 + i * 1.48, 1.62), (-2.3 + i * 1.48, 1.62), (-2.3 + i * 1.48, 2.5), (-3.62 + i * 1.48, 2.5)] for i in range(5)]
    Lw = [(-3.98, 0.42), ('a', -2.4, 0.46, 0.58), ('a', 2.5, 0.46, 0.58), (3.98, 0.42), (3.98, 1.32), (-3.98, 1.32)]
    up = [(-3.98, 1.3), (3.98, 1.3), (3.98, 2.75), (3.9, 2.95), (-3.8, 2.95), (-3.98, 2.75)]
    T = G(ry=math.pi / 2)
    for e in (-1, 1):
        o += put([slab('lw', Lw, 0.07, green, 0.012, z=e * 1.07, seg=1), slab('up', up, 0.07, cream, 0.012, wins, e * 1.065, seg=1)], T)
        o += put([box('gd', (7.98, 0.07, 0.02), (0, 1.31, e * 1.108), gold, 0), box('g2', (7.9, 0.03, 0.016), (0, 1.45, e * 1.1), green, 0), box('rr', (7.6, 0.035, 0.03), (0, 2.62, e * 1.1), M['steel'], 0)], T)
        o += put([ring('wa', (x, 0.46, e * 1.09), 0.6, 0.022, M['dark'], 18, 5, 'z', 0, math.pi) for x in (-2.4, 2.5)], T)
        for w in wins:
            o += put([box('wf', (1.36, 0.03, 0.05), ((w[0][0] + w[1][0]) / 2, y, e * 1.09), M['steel'], 0) for y in (1.61, 2.2, 2.51)] + [box('wf', (0.03, 0.9, 0.05), (x, 2.06, e * 1.09), M['steel'], 0) for x in (w[0][0], w[1][0], (w[0][0] + w[1][0]) / 2)], T)
        for z in (-2.5, 2.4):
            q = wheel(0, e * 0.98, 0.46, 0.28, M, e)
            o += put(q, G((0, 0, z)) @ T)
        o += [box('mr', (0.1, 0.36, 0.2), (e * 1.25, 2.15, -4.12), M['dark'], 0.03, 2), tube('mm', [(e * 1.05, 2.6, -4.0), (e * 1.22, 2.55, -4.15), (e * 1.25, 2.35, -4.12)], 0.02, M['dark'], 6)]
    o += put([box('dr', (0.9, 1.95, 0.02), (3.05, 1.5, -1.11), M['dark'], 0), box('dg', (0.4, 1.7, 0.022), (2.82, 1.55, -1.112), M['s2'], 0), box('dg', (0.4, 1.7, 0.022), (3.28, 1.55, -1.112), M['s2'], 0)], T)
    # 前後面（法線沿 z），車頂、底盤
    front = [[(-0.98, 1.4), (0.98, 1.4), (0.94, 2.5), (-0.94, 2.5)]]
    rear = [[(-0.86, 1.62), (0.86, 1.62), (0.86, 2.44), (-0.86, 2.44)]]
    full = [(-1.08, 0.44), (1.08, 0.44), (1.08, 2.78), (0.98, 2.95), (-0.98, 2.95), (-1.08, 2.78)]
    lowf = [(-1.09, 0.42), (1.09, 0.42), (1.09, 1.3), (-1.09, 1.3)]
    o += [slab('fr', full, 0.07, cream, 0.015, front, -3.98, seg=1), slab('re', full, 0.07, cream, 0.015, rear, 3.98, seg=1), slab('f2', lowf, 0.03, green, 0.006, z=-4.015, seg=1), slab('r2', lowf, 0.03, green, 0.006, z=4.01, seg=1)]
    o += [box('rf', (2.16, 0.1, 7.95), (0, 2.96, 0), cream, 0.05, 3), box('ac', (1.5, 0.2, 2.4), (0, 3.08, -0.6), cream, 0.07, 3), box('ag', (1.3, 0.02, 0.9), (0, 3.185, -0.6), M['dark'], 0), box('hv', (0.9, 0.12, 0.8), (0, 3.05, 1.8), M['dark'], 0.04, 2), box('fl', (2.0, 0.24, 7.7), (0, 0.46, 0), M['dark'], 0.03)]
    # 座椅、拉桿、乘客
    for i in range(7):
        z = -2.4 + i * 0.86
        for e in (-1, 1):
            o.append(box('st', (0.8, 0.62, 0.1), (e * 0.6, 1.62, z), M['s2'], 0.04, 2))
            if (i * 2 + e) % 3 == 0:
                o += person((e * 0.62, 2.0, z - 0.2), M['hair'], M[['s1', 's3', 's2'][i % 3]], 1.05)
    for e in (-1, 1):
        o.append(tube('hb', [(e * 0.3, 2.68, -3), (e * 0.3, 2.68, 3.4)], 0.018, M['steel'], 6))
    o += [tube('pl', [(e * 0.3, 0.6, z), (e * 0.3, 2.9, z)], 0.018, M['steel'], 6) for e in (-1, 1) for z in (-1.2, 1.4)] + person((-0.55, 1.95, -3.1), M['hair'], M['s1'], 1.1, M['cap'])
    # 車尾：引擎蓋百葉、保險桿、牌照；車頭：大燈、雨刷
    o += [box('ep', (1.3, 0.62, 0.02), (0, 1.0, 4.03), cream, 0.01)] + [box('el', (1.14, 0.04, 0.03), (0, 0.78 + i * 0.075, 4.045), M['dark'], 0) for i in range(7)]
    o += [box('bp', (2.14, 0.17, 0.12), (0, 0.5, s * 4.05), M['steel'], 0.04, 2) for s in (-1, 1)] + plate((0, 0.62, 4.115), 0, M, '海-888') + plate((0, 0.62, -4.115), math.pi, M, '海-888')
    for e in (-1, 1):
        o += [box('ra', (0.2, 0.15, 0.05), (e * 0.92, 1.36, 4.03), M['amber'], 0.02, 2), box('rw', (0.2, 0.12, 0.05), (e * 0.92, 0.8, 4.03), M['lamp'], 0.02, 2), box('rt', (0.12, 0.09, 0.05), (e * 0.98, 2.82, 4.0), M['tail'], 0.015), box('fh', (0.34, 0.2, 0.06), (e * 0.78, 0.86, -4.04), M['lamp'], 0.04, 2), box('fa', (0.12, 0.2, 0.05), (e * 1.0, 0.86, -4.03), M['amber'], 0.02)]
        o.append(tube('wp', [(e * 0.1, 1.42, -4.03), (e * 0.62, 1.98, -4.03)], 0.012, M['dark'], 5))
    o += [box('sb', (1.95, 0.34, 0.03), (0, 2.71, 4.012), M['dark'], 0.01), box('sf', (1.7, 0.32, 0.03), (0, 2.71, -4.015), M['dark'], 0.01), text('海水浴場', 0.24, (0, 2.71, -4.034), math.pi, M['cap'])]
    g = [pane('g', [(x, y, -3.985) for x, y in front[0]]), pane('g', [(x, y, 3.985) for x, y in rear[0]])]
    for e in (-1, 1):
        for w in wins:
            g += put([pane('g', [(x, y, e * 1.06) for x, y in w])], T)
    GLASS.append(join('bus_glass', g))
    return [join('bus', [q for q in o if q])]


def make_small(M):
    """腳踏車（+x 向前）、輪子、手推車、外送箱"""
    P_ = M['paint']
    A, B, C, D = (-0.52, 0.33, 0), (-0.1, 0.36, 0), (-0.26, 0.86, 0), (0.4, 0.98, 0)
    f = [tube('ds', [D, (0.24, 0.5, 0), B], 0.026, P_, 12), tube('st', [B, C], 0.022, P_, 12)]
    for e in (-1, 1):
        f += [tube('cs', [(B[0], B[1], e * 0.03), (A[0], A[1], e * 0.055)], 0.013, P_, 8), tube('ss', [(C[0] + 0.01, 0.78, e * 0.025), (A[0], A[1], e * 0.055)], 0.011, P_, 8), tube('fk', [(0.44, 0.74, e * 0.045), (0.5, 0.5, e * 0.05), (0.55, 0.33, e * 0.05)], 0.013, P_, 8)]
    f += [tube('hs', [(0.45, 0.72, 0), (0.37, 1.02, 0)], 0.028, P_, 12)]
    for x, a0, a1 in ((-0.52, 0.5, 2.9), (0.55, 0.45, 2.3)):
        f.append(tube('fd', [(x + math.cos(a) * 0.35, 0.33 + math.sin(a) * 0.35, 0) for a in np.linspace(a0, a1, 9)], 0.03, P_, 8))
    b = [tube('hb', [(0.2, 1.12, -0.27), (0.32, 1.13, -0.22), (0.38, 1.08, 0), (0.32, 1.13, 0.22), (0.2, 1.12, 0.27)], 0.013, M['steel'], 8), box('sd', (0.26, 0.06, 0.17), (-0.27, 0.9, 0), M['dark'], 0.028, 2), box('rk', (0.42, 0.02, 0.13), (-0.56, 0.72, 0), M['steel'], 0)]
    b += [tube('rs', [(-0.52, 0.34, e * 0.06), (-0.6, 0.71, e * 0.06)], 0.008, M['steel'], 5) for e in (-1, 1)] + [tube('gp', [(0.27, 1.125, e * 0.25), (0.15, 1.115, e * 0.28)], 0.019, M['dark'], 8) for e in (-1, 1)]
    b += [ring('cr', (B[0], B[1], 0.045), 0.09, 0.008, M['steel'], 18, 5, 'z'), box('cg', (0.44, 0.1, 0.02), (-0.3, 0.36, 0.06), M['steel'], 0.008), ball('hl', (0.52, 0.9, 0), 0.045, M['lamp'], seg=10), ball('tl', (-0.79, 0.7, 0), 0.03, M['tail'], seg=8), tube('kd', [(-0.45, 0.33, -0.06), (-0.5, 0.02, -0.16)], 0.009, M['steel'], 5)]
    bk = [((0.62 + dx, 0.92, dz), (0.01, 0.24, 0.01)) for dx in (-0.14, -0.07, 0, 0.07, 0.14) for dz in (-0.17, 0.17)] + [((0.62 + dx, 0.92, dz), (0.01, 0.24, 0.01)) for dx in (-0.15, 0.15) for dz in (-0.12, -0.06, 0, 0.06, 0.12)]
    bk += [((0.62, y, dz), (0.31, 0.014, 0.014)) for y in (0.8, 0.92, 1.04) for dz in (-0.17, 0.17)] + [((0.62 + dx, y, 0), (0.014, 0.014, 0.35)) for y in (0.8, 0.92, 1.04) for dx in (-0.15, 0.15)] + [((0.62, 0.8, 0), (0.3, 0.008, 0.34))]
    b.append(bars('bk', bk, M['steel']))
    w = [ring('ty', (0, 0, 0), 0.31, 0.022, M['rub'], 32, 8, 'z'), ring('rm', (0, 0, 0), 0.288, 0.011, M['steel'], 32, 5, 'z'), tube('hb', [(0, 0, -0.04), (0, 0, 0.04)], 0.02, M['steel'], 8)]
    w += [tube('sp', [(0, 0, (i % 2 - 0.5) * 0.05), (math.cos(i * 0.4488) * 0.285, math.sin(i * 0.4488) * 0.285, 0)], 0.003, M['steel'], 4) for i in range(14)]
    card, tp = m_plain('紙板2', '#bf9563', 0.92, 0.25, 70, dust='#a67c4c'), m_plain('膠帶2', '#d6b986', 0.3)
    d = []
    for e in (-1, 1):
        d += [tube('dp', [(0.5, 0.1, e * 0.2), (0.42, 1.2, e * 0.2), (0.34, 1.3, e * 0.17)], 0.018, M['steel'], 8), lathe('dw', [(0.05, -0.03), (0.115, -0.03), (0.12, 0), (0.115, 0.03), (0.05, 0.03)], M['rub'], 18, (0.5, 0.12, e * 0.25), 'z'), lathe('dh', [(0.055, -0.02), (0.055, 0.02), (0, 0.025)], M['steel'], 12, (0.5, 0.12, e * 0.25), 'z')]
    d += [tube('dc', [(0.5 - y * 0.073, y, -0.2), (0.5 - y * 0.073, y, 0.2)], 0.012, M['steel'], 6) for y in (0.4, 0.75, 1.1)] + [tube('dt', [(0.34, 1.3, -0.17), (0.34, 1.3, 0.17)], 0.018, M['steel'], 8), box('dp', (0.36, 0.02, 0.5), (0.68, 0.12, 0), M['steel'], 0.004)]
    for y, q, z, r in ((0.34, 0.42, 0.52, 0.02), (0.72, 0.36, 0.46, -0.05)):
        k = [box('cb', (q, q * 0.92, z), (0, 0, 0), card, 0.01), box('ct', (q + 0.004, q * 0.924, 0.06), (0, 0.002, 0), tp, 0), text('雜貨', 0.13, (0, -0.05, z / 2 + 0.003), 0, M['ink'])]
        d += put([a for a in k if a], G((0.72, y, 0), r))
    t = [box('tb', (0.42, 0.36, 0.4), (0, 0, 0), P_, 0.04, 3), box('tl', (0.44, 0.05, 0.42), (0, 0.1, 0), P_, 0.015, 2), box('tk', (0.1, 0.06, 0.02), (0, 0.06, 0.212), M['steel'], 0.005), box('ts', (0.36, 0.035, 0.012), (0, -0.05, 0.203), M['tail'], 0)]
    return [join('bike_paint', f), join('bike', [q for q in b if q]), join('bikewheel', w), join('dolly', d), join('topbox', t)]


def build():
    M = mats()
    O = []
    for k in CARS:
        O += make_car(k, M)
    return O + make_truck(M) + make_bus(M) + make_small(M)


def assemble(p):
    m = next(iter(p.values())).data.materials[0]
    for g in GLASS:
        g.data.materials.clear()
        g.data.materials.append(m)
        if not g.data.uv_layers:
            g.data.uv_layers.new(name='UVMap')
    for n in ('truck', 'cargo0', 'cargo1', 'cargo2', 'truck_glass'):  # 遊戲裡貨車朝 -z
        put(bpy.data.objects[n], G(ry=math.pi / 2))
    return list(p.values()) + GLASS


BOOST = {'bus': 0.8, 'truck': 0.95, 'bikewheel': 0.8, 'cargo0': 0.7, 'cargo1': 0.7, 'cargo2': 0.8, 'sedan_paint': 0.75, 'hatch_paint': 0.75, 'van_paint': 0.75}
