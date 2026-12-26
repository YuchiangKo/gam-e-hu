# 共用工具。座標沿用遊戲：x 右、y 上、-z 前；P() 換成 Blender 座標。
import bpy, math, os, random
import numpy as np
from mathutils import Vector, Matrix, Quaternion

BW, BD, BH, BY = 0.96, 1.78, 0.26, 0.74  # 與 src/js/02-route.js 相同
FZ, SZ = -BD / 2 - 1.55, -BD / 2 - 0.55
WHEELS = [(-BW / 2 - 0.16, 0.38, 0.35), (BW / 2 + 0.16, 0.38, 0.35), (0, 0.38, FZ)]
BOSS = (0, 1.02, SZ + 0.04)
P = lambda p: Vector((p[0], -p[2], p[1]))
rng = random.Random(7)
LOD = 'LOD' in os.environ  # 遊戲用的低面數版


def link(name, me, mat=None, smooth=True):
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    if mat:
        me.materials.clear()
        me.materials.append(mat)
    if smooth:
        me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
        me.set_sharp_from_angle(angle=math.radians(50))
    return o


def raw(name, vs, fs, mat=None, smooth=True):
    """頂點用遊戲座標"""
    me = bpy.data.meshes.new(name)
    me.from_pydata([P(v) for v in vs], [], fs)
    me.update()
    return link(name, me, mat, smooth)


def apply(o):
    dg = bpy.context.evaluated_depsgraph_get()
    dg.update()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
    o.modifiers.clear()
    o.data = me
    return o


def join(name, objs, origin=(0, 0, 0)):
    objs = [o for o in objs if o]
    for o in objs:
        if o.modifiers:
            apply(o)
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    if len(objs) > 1:
        bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active
    o.name = o.data.name = name
    c = P(origin)
    o.data.transform(Matrix.Translation(-c))
    o.location = c
    return o


def attr(o, name, vals):
    a = o.data.attributes.get(name) or o.data.attributes.new(name, 'FLOAT_VECTOR', 'POINT')
    a.data.foreach_set('vector', np.asarray(vals, 'f').ravel())


def verts(o):
    a = np.empty(len(o.data.vertices) * 3, 'f')
    o.data.vertices.foreach_get('co', a)
    return a.reshape(-1, 3)


def box(name, size, at, mat, bevel=0.006, seg=2, rot=None, cuts=0, wob=0.0):
    """圓角方塊；附 grain 屬性（x 沿最長邊）供木紋使用。size/at 為遊戲座標"""
    import bmesh
    if LOD:
        seg, cuts = 1, cuts // 3
        if max(size) < 0.06:
            bevel = 0
    s = np.array([size[0], size[2], size[1]], 'f')
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    L = int(np.argmax(s))
    if cuts:
        ed = [e for e in bm.edges if abs((e.verts[0].co - e.verts[1].co)[L]) > 0.5]
        bmesh.ops.subdivide_edges(bm, edges=ed, cuts=cuts, use_grid_fill=True)
    for v in bm.verts:
        v.co = Vector([v.co[i] * s[i] for i in range(3)])
    if bevel:
        ed = [e for e in bm.edges if len(e.link_faces) == 2 and e.calc_face_angle(0) > 0.5]
        bmesh.ops.bevel(bm, geom=ed, offset=min(bevel, min(s) * 0.45), segments=seg, profile=0.6, affect='EDGES')
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    o = link(name, me, mat)
    v = verts(o)
    off = np.array([rng.uniform(-50, 50) for _ in range(3)], 'f')
    order = [L] + [i for i in range(3) if i != L]
    attr(o, 'grain', v[:, order] + off)
    if wob:
        t = v[:, L] * 7 + off[0]
        for k, i in enumerate(order[1:]):
            v[:, i] += wob * np.sin(t * (1 + k * 0.6) + off[k + 1]) * (1 if s[i] > 0.03 else 0.6)
        me.vertices.foreach_set('co', v.ravel())
    if rot:
        me.transform(rot)
    o.location = P(at)
    return o


def smooth_path(pts, n=8):
    """Catmull-Rom"""
    p = [np.array(q, float) for q in pts]
    if len(p) < 3:
        return p
    p = [2 * p[0] - p[1]] + p + [2 * p[-1] - p[-2]]
    out = []
    for i in range(1, len(p) - 2):
        a, b, c, d = p[i - 1 : i + 3]
        for k in range(n):
            t = k / n
            out.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t**3))
    return out + [p[-2]]


def tube(name, pts, r, mat, seg=18, smooth=True, close=False):
    if LOD:
        seg = max(4, int(seg * (0.55 if np.max(r) > 0.012 else 0.4)))
    pts = smooth_path(pts, 4 if LOD else 8) if smooth and len(pts) > 2 else [np.array(q, float) for q in pts]
    if not LOD and len(pts) == 2 and not close and np.linalg.norm(pts[1] - pts[0]) > 0.06:  # 直管加分段，鏽斑才均勻
        L = np.linalg.norm(pts[1] - pts[0])
        ts = np.r_[0, 0.006 / L, np.linspace(0.02 / L, 1 - 0.02 / L, max(2, int(L / 0.08))), 1 - 0.006 / L, 1]
        pts = [pts[0] + (pts[1] - pts[0]) * t for t in ts]
    n = len(pts)
    rs = r if hasattr(r, '__len__') else [r] * n
    if len(rs) != n:
        rs = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(rs)), rs)
    vs, fs, N = [], [], None
    for i in range(n):
        if close:
            t = pts[(i + 1) % n] - pts[i - 1]
        else:
            t = pts[min(i + 1, n - 1)] - pts[max(i - 1, 0)]
        t = t / np.linalg.norm(t)
        if N is None:
            N = np.cross(t, [0.3, 1, 0.2] if abs(t[1]) < 0.9 else [1, 0, 0])
        N = N - t * N.dot(t)
        N /= np.linalg.norm(N)
        B = np.cross(t, N)
        for k in range(seg):
            a = k * 2 * math.pi / seg
            vs.append(pts[i] + (N * math.cos(a) + B * math.sin(a)) * rs[i])
    for i in range(n if close else n - 1):
        j = (i + 1) % n
        for k in range(seg):
            q = (k + 1) % seg
            fs.append((i * seg + k, i * seg + q, j * seg + q, j * seg + k))
    if not close:
        fs += [tuple(range(seg))[::-1], tuple(range((n - 1) * seg, n * seg))]
    o = raw(name, vs, fs, mat)
    fix(o)
    return o


def fix(o):
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(o.data)
    bm.free()


def ring(name, c, R, r, mat, seg=48, rs=10, axis='x', a0=0, a1=2 * math.pi):
    full = a1 - a0 > 6.28
    n = seg if full else seg + 1
    pts = []
    for i in range(n):
        a = a0 + (a1 - a0) * i / seg
        u, v = R * math.cos(a), R * math.sin(a)
        pts.append(np.array(c) + np.array({'x': (0, v, u), 'y': (u, 0, v), 'z': (u, v, 0)}[axis]))
    return tube(name, pts, r, mat, rs, False, full)


def lathe(name, prof, mat, seg=40, at=(0, 0, 0), axis='y', closed=False):
    """prof: [(半徑, 高)]，繞 axis 旋轉"""
    if LOD:
        seg = max(6, int(seg * 0.6))
    vs, fs = [], []
    m = len(prof)
    for i in range(seg):
        a = i * 2 * math.pi / seg
        for r, h in prof:
            u, v = r * math.cos(a), r * math.sin(a)
            q = {'y': (u, h, v), 'x': (h, u, v), 'z': (u, v, h)}[axis]
            vs.append([at[k] + q[k] for k in range(3)])
    for i in range(seg):
        j = (i + 1) % seg
        for k in range(m if closed else m - 1):
            l = (k + 1) % m
            fs.append((i * m + k, j * m + k, j * m + l, i * m + l))
    o = raw(name, vs, fs, mat)
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(o.data)
    bm.free()
    return o


def ball(name, c, r, mat, scale=(1, 1, 1), seg=16):
    if LOD and r < 0.02:
        seg = 8
    prof = [(r * math.sin(t) + 0, -r * math.cos(t)) for t in np.linspace(0, math.pi, seg // 2 + 1)]
    o = lathe(name, prof, mat, seg)
    o.data.transform(Matrix.Diagonal((scale[0], scale[2], scale[1], 1)))
    o.location = P(c)
    return o


# ---------- 材質 ----------
class N:
    """節點小工具"""

    def __init__(s, name):
        s.m = bpy.data.materials.new(name)
        s.m.use_nodes = True
        s.t = s.m.node_tree
        s.b = next(n for n in s.t.nodes if n.type == 'BSDF_PRINCIPLED')

    def n(s, kind, inp={}, **kw):
        o = s.t.nodes.new('ShaderNode' + kind)
        for k, v in kw.items():
            setattr(o, k, v)
        for k, v in inp.items():
            s.set(o.inputs[k], v)
        return o

    def set(s, sock, v):
        if hasattr(v, 'links') or hasattr(v, 'is_output'):
            s.t.links.new(v, sock)
        elif isinstance(v, str):
            sock.default_value = col(v)
        else:
            sock.default_value = v

    def pos(s):
        return s.n('NewGeometry').outputs['Position']

    def attr(s, name):
        return s.n('Attribute', attribute_name=name).outputs['Vector']

    def scale(s, v, k):
        return s.n('VectorMath', {0: v, 1: k}, operation='MULTIPLY').outputs[0]

    def noise(s, v, sc, det=4, rough=0.55, dist=0):
        return s.n('TexNoise', {'Vector': v, 'Scale': sc, 'Detail': det, 'Roughness': rough, 'Distortion': dist}).outputs[0]

    def ramp(s, f, lo, hi):
        return s.n('MapRange', {0: f, 1: lo, 2: hi}).outputs[0]

    def math(s, op, a, b=0.0):
        return s.n('Math', {0: a, 1: b}, operation=op).outputs[0]

    def mix(s, f, a, b):
        o = s.n('Mix', data_type='RGBA')
        s.set(o.inputs[0], f)
        s.set(o.inputs[6], a)
        s.set(o.inputs[7], b)
        return o.outputs[2]

    def edge(s, lo=0.52, hi=0.6):
        if LOD:  # 低面數時頂點太稀，改用倒角法線逐點找邊緣
            g = s.n('NewGeometry').outputs['Normal']
            b = s.n('Bevel', {0: 0.007}, samples=12).outputs[0]
            return s.ramp(s.n('VectorMath', {0: g, 1: b}, operation='DOT_PRODUCT').outputs['Value'], 0.985, 0.86)
        return s.ramp(s.n('NewGeometry').outputs['Pointiness'], lo, hi)

    def ao(s, d=0.08):
        return s.n('AmbientOcclusion', {'Distance': d}, samples=16 if LOD else 6, only_local=LOD).outputs['AO']

    def bump(s, h, st=0.3, d=0.004):
        s.set(s.b.inputs['Normal'], s.n('Bump', {'Height': h, 'Strength': st, 'Distance': d}).outputs[0])

    def out(s, color, rough=0.6, metal=0.0):
        for k, v in (('Base Color', color), ('Roughness', rough), ('Metallic', metal)):
            s.set(s.b.inputs[k], v)
        return s.m


def col(h):
    h = h.lstrip('#')
    f = lambda c: c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return tuple(f(int(h[i : i + 2], 16) / 255) for i in (0, 2, 4)) + (1,)


def dirt(k, c, amount=0.55, d=0.07, tint='#2b2018'):
    f = k.math('MULTIPLY', k.ramp(k.ao(d), 0.75, 0.2), amount)
    return k.mix(f, c, tint)


def m_wood(name, a, b, worn='#c9ab84'):
    k = N(name)
    g = k.attr('grain')
    fine = k.noise(k.scale(g, (3, 60, 60)), 1.6, 6, 0.65, 0.4)
    big = k.noise(k.scale(g, (1.2, 14, 14)), 1.2, 3, 0.5, 1.2)
    tone = k.noise(k.scale(g, (0.02, 0.02, 0.02)), 9, 0)
    c = k.mix(k.ramp(fine, 0.35, 0.68), a, b)
    c = k.mix(k.math('MULTIPLY', k.ramp(big, 0.5, 0.75), 0.55), c, b)
    c = k.mix(k.math('MULTIPLY', k.ramp(tone, 0.35, 0.65), 0.35), c, '#7d6a55')
    w = k.math('MULTIPLY', k.edge(0.51, 0.57), k.ramp(k.noise(g, 14), 0.38, 0.62))
    c = k.mix(k.math('MULTIPLY', w, 0.75), c, worn)
    crack = k.ramp(k.noise(k.scale(g, (1.5, 45, 45)), 1.1, 2), 0.7, 0.74)
    c = k.mix(k.math('MULTIPLY', crack, 0.7), c, '#3a2616')
    k.bump(k.math('SUBTRACT', fine, crack), 0.35, 0.003)
    return k.out(dirt(k, c, 0.6), k.ramp(fine, -0.6, 1.4))


def m_paint(name, c, rust=0.5, chip='#8b9490'):
    k = N(name)
    p = k.pos()
    n1, n2 = k.noise(p, 26, 6, 0.65), k.noise(p, 7, 3)
    base = k.mix(k.math('MULTIPLY', k.ramp(n2, 0.35, 0.7), 0.3), c, '#6d8a78')
    e = k.math('MULTIPLY', k.edge(0.53, 0.6), k.ramp(n1, 0.5, 0.6))
    r = k.math('MULTIPLY', k.ramp(n1, 0.68, 0.72), rust)
    rc = k.mix(k.ramp(k.noise(p, 90), 0.35, 0.65), '#5a2f1a', '#9a5a30')
    x = k.mix(e, base, k.mix(0.55, chip, rc))
    x = k.mix(r, x, rc)
    k.bump(k.math('SUBTRACT', k.math('MULTIPLY', k.noise(p, 60), 0.3), k.math('MAXIMUM', e, r)), 0.3, 0.002)
    return k.out(dirt(k, x, 0.65), k.n('MapRange', {0: k.math('MAXIMUM', e, r), 3: 0.34, 4: 0.8}).outputs[0], 0.0)


def m_steel(name, c='#c9ced2', rough=0.24, rust=0.35):
    k = N(name)
    p = k.pos()
    n1 = k.noise(p, 34, 6, 0.7)
    r = k.math('MULTIPLY', k.ramp(n1, 0.6, 0.7), rust)
    x = k.mix(r, c, '#7b4a2b')
    return k.out(dirt(k, x, 0.5), k.n('MapRange', {0: k.math('ADD', r, k.math('MULTIPLY', n1, 0.3)), 3: rough, 4: 0.75}).outputs[0], k.math('SUBTRACT', 0.9, r))


def m_plain(name, c, rough=0.7, bump=0.0, sc=200, metal=0, dust=None):
    k = N(name)
    p = k.pos()
    x = k.mix(k.math('MULTIPLY', k.ramp(k.noise(p, 9), 0.35, 0.7), 0.25), c, dust or c)
    if bump:
        k.bump(k.noise(p, sc, 3), bump, 0.002)
    return k.out(dirt(k, x, 0.45), rough, metal)


def m_glow(name, c, e=2.0):
    k = N(name)
    k.set(k.b.inputs['Emission Color'], c)
    k.b.inputs['Emission Strength'].default_value = e
    return k.out(c, 0.25)
