# 路上的障礙物。每件先烘一份貼圖，再於 assemble() 複製拼成整組；座標沿用 src/js/16-obstacles.js
from parts import *
from stall import stool

FONT = '/System/Library/Fonts/STHeiti Medium.ttc'


def text(s, size, at, ry, mat):
    c = bpy.data.curves.new('t', 'FONT')
    c.body, c.size, c.align_x, c.align_y, c.resolution_u = s, size, 'CENTER', 'CENTER', 1
    try:
        c.font = bpy.data.fonts.load(FONT, check_existing=True)
    except RuntimeError:
        return None
    o = bpy.data.objects.new('t', c)
    bpy.context.scene.collection.objects.link(o)
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(o)
    me.transform(Matrix.Rotation(math.pi / 2, 4, 'X'))
    q = link('t', me, mat, False)
    return put(q, G(at, ry))


def wheel(R, r, x, y, z, spokes, rub, st):
    o = [ring('ty', (x, y, z), R, r, rub, 30, 8), ring('rim', (x, y, z), R - r * 1.1, 0.012, st, 30, 6), tube('hub', [(x - 0.05, y, z), (x + 0.05, y, z)], 0.035, st, 12)]
    for i in range(spokes):
        a = i * 2 * math.pi / spokes
        o.append(tube('s', [(x, y, z), (x, y + math.cos(a) * (R - r), z + math.sin(a) * (R - r))], 0.006, st, 5))
    return o


def meta(name, els, mat, res=0.03):
    """els: [(位置, 半徑, 橢圓比例)]，融成一體"""
    mb = bpy.data.metaballs.new(name)
    mb.resolution = mb.render_resolution = res
    mb.threshold = 0.4
    o = bpy.data.objects.new(name, mb)
    bpy.context.scene.collection.objects.link(o)
    for at, r, s in els:
        e = mb.elements.new(type='ELLIPSOID')
        e.co, e.radius = P(at), r
        e.size_x, e.size_y, e.size_z = s[0], s[2], s[1]
    bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(o)
    return link(name, me, mat)


def limb(a, b, r0, r1, n=5):
    return [(tuple(a[k] + (b[k] - a[k]) * i / n for k in range(3)), r0 + (r1 - r0) * i / n, (1, 1, 1)) for i in range(n + 1)]


def slab(name, seed, mat):
    q = random.Random(seed)
    n = 9
    e = [(1 + q.uniform(-0.16, 0.04)) for _ in range(n)]
    pts = [(0.52 * e[i] * math.copysign(abs(math.cos(a)) ** 0.6, math.cos(a)), 0.52 * e[i] * math.copysign(abs(math.sin(a)) ** 0.6, math.sin(a))) for i, a in enumerate(k * 2 * math.pi / n for k in range(n))]
    vs = [(x, -0.5, z) for x, z in pts] + [(x * 1.0, 0.3, z) for x, z in pts] + [(x * 0.94, 0.5 + q.uniform(-0.06, 0.04), z * 0.94) for x, z in pts] + [(0, 0.5, 0)]
    fs = [(i + k * n, (i + 1) % n + k * n, (i + 1) % n + (k + 1) * n, i + (k + 1) * n) for k in range(2) for i in range(n)]
    fs += [(2 * n + i, 2 * n + (i + 1) % n, 3 * n) for i in range(n)]
    o = raw(name, vs, fs, mat, False)
    fix(o)
    return o


def build():
    steel, dark = m_steel('鐵件', '#b9bec2', 0.35, 0.5), m_plain('黑鐵', '#34363b', 0.6, dust='#6a655c')
    rub = m_plain('橡膠', '#26272b', 0.8, 0.3, 160, dust='#57524a')
    org, wht = m_plain('錐橘', '#d9632f', 0.5, 0.15, 90, dust='#b9643f'), m_plain('反光白', '#efeae0', 0.35, dust='#cfc6b4')
    wa, wb = m_wood('舊木A', '#a77a4c', '#7f5a36'), m_wood('舊木B', '#86603c', '#5f4129')
    red, teal = m_plain('紅塑膠', '#cf3327', 0.35, dust='#dd6a58'), m_paint('藍綠漆', '#3f7d78', 0.6)
    terra, glaze = m_plain('陶盆', '#ab6044', 0.85, 0.25, 90, dust='#c9917a'), m_plain('藍釉', '#3c6c86', 0.22, dust='#7ba0b0')
    soil, leaf, leaf2 = m_plain('土', '#3d2d21', 1, 0.8, 80), m_leaf('葉'), m_leaf('葉2', '#4f7440', '#7fa05a')
    O = []
    J = lambda n, o: O.append(join(n, o))
    # 三角錐與連桿
    J('cone', [
        box('b', (0.42, 0.045, 0.42), (0, 0.025, 0), rub, 0.018, 2),
        lathe('k', [(0.185, 0.045), (0.17, 0.07), (0.125, 0.25)], org, 22),
        lathe('w', [(0.127, 0.25), (0.09, 0.4)], wht, 22),
        lathe('k', [(0.088, 0.4), (0.075, 0.45)], org, 22),
        lathe('w', [(0.077, 0.45), (0.063, 0.51)], wht, 22),
        lathe('k', [(0.061, 0.51), (0.034, 0.64), (0.03, 0.665), (0.018, 0.665), (0.018, 0.6)], org, 22),
    ])
    J('rod', [tube('r', [(-0.5 + i / 8, 0, 0), (-0.375 + i / 8, 0, 0)], 0.021, wht if i % 2 else org, 12) for i in range(8)])
    # 人孔圍欄一面、孔口
    tig = m_paint('黃漆', '#e8b52f', 0.35)
    blk = m_plain('黑條', '#26272b', 0.55, dust='#5a5548')
    pn = []
    for y, h in ((0.86, 0.2), (0.5, 0.13)):
        pn.append(box('bd', (1.35, h, 0.035), (0, y, 0.68), tig, 0.006))
        for i in range(-3, 4):
            for e in (-1, 1):
                x, t, z = i * 0.2, h * 0.45, 0.68 + e * 0.0185
                vs = [(x - t - 0.045, y - h * 0.47, z), (x - t + 0.055, y - h * 0.47, z), (x + t + 0.055, y + h * 0.47, z), (x + t - 0.045, y + h * 0.47, z)]
                pn.append(raw('st', [(max(-0.67, min(0.67, a)), b, c) for a, b, c in vs], [(0, 1, 2, 3) if e > 0 else (3, 2, 1, 0)], blk, False))
    for x in (-0.66, 0.66):
        pn += [tube('p', [(x, 0.02, 0.68), (x, 1.02, 0.68)], 0.022, dark, 12), box('ft', (0.07, 0.03, 0.3), (x, 0.015, 0.68), dark, 0.008)]
        pn.append(lathe('lb', [(0.03, 1.0), (0.05, 1.01), (0.05, 1.04), (0.0, 1.045)], dark, 12, (x, 0, 0.68)))
    J('panel', pn)
    pit = m_plain('洞', '#0f1114', 1)
    lad = [ring('rm', (0, 0.025, 0), 0.41, 0.03, dark, 30, 6, 'y'), lathe('hole', [(0.4, 0.02), (0.0, 0.012)], pit, 26)]
    lad += [tube('ld', [(x, 0.03, 0.28), (x, 0.3, 0.33)], 0.013, steel, 8) for x in (-0.11, 0.11)] + [tube('ld', [(-0.11, 0.2, 0.31), (0.11, 0.2, 0.31)], 0.01, steel, 8)]
    J('hub', lad)
    # 紙箱：封好的、開口的
    card, tape, ink = m_plain('紙板', '#bf9563', 0.92, 0.25, 70, dust='#a67c4c'), m_plain('膠帶', '#d6b986', 0.3), m_plain('印字', '#7a3a22', 0.9)
    s, h, d = 0.6, 0.468, 0.51
    bx = [box('c', (s, h, d), (0, 0, 0), card, 0.012, 2), box('t', (0.07, h * 0.4, d + 0.006), (0, h * 0.302, 0), tape, 0), box('t', (0.07, 0.006, d), (0, h / 2, 0), tape, 0)]
    bx += [text('易碎', 0.15, (-0.16, -0.1, d / 2 + 0.003), 0, ink), text('小心輕放', 0.062, (0.17, -0.15, d / 2 + 0.003), 0, ink), text('易碎', 0.15, (0.12, -0.08, -d / 2 - 0.003), math.pi, ink), text('↑↑', 0.17, (s / 2 + 0.003, 0, 0), math.pi / 2, ink)]
    J('carton', bx)
    op = [box('c', (s, 0.012, d), (0, -h / 2, 0), card, 0)]
    for e in (-1, 1):
        op += [box('c', (s, h, 0.012), (0, 0, e * d / 2), card, 0), box('c', (0.012, h, d), (e * s / 2, 0, 0), card, 0)]
        op += [put(box('f', (s, 0.008, 0.22), (0, 0, 0), card, 0), G((0, h / 2 + 0.07, e * (d / 2 + 0.085)), 0, -e * -0.75)), put(box('f', (0.22, 0.008, d), (0, 0, 0), card, 0), G((e * (s / 2 + 0.09), h / 2 + 0.06, 0), 0, 0, e * 0.6))]
    op.append(text('雜貨', 0.17, (0, 0, d / 2 + 0.01), 0, ink))
    for i, (x, z, c) in enumerate(((-0.17, 0.1, red), (0.02, -0.08, teal), (0.17, 0.09, glaze), (-0.12, -0.13, wht))):
        op.append(lathe('jar', [(0.075, -0.1), (0.08, 0.16), (0.05, 0.22), (0.05, 0.26), (0, 0.262)], c, 14, (x, 0, z)))
    J('carton_open', op)
    # 輪胎
    ty = [lathe('ty', [(0.215, -0.09), (0.3, -0.115), (0.41, -0.105), (0.452, -0.075), (0.46, 0), (0.452, 0.075), (0.41, 0.105), (0.3, 0.115), (0.215, 0.09)], rub, 40, axis='x')]
    tb = []
    for i in range(30):
        a = i * 2 * math.pi / 30
        for e in (-1, 1):
            b = box('tr', (0.062, 0.02, 0.05), (0, 0, 0), rub, 0)
            tb.append(put(b, G((0, 0, 0), 0, a + e * 0.05) @ G((e * 0.045, 0.458, 0), e * 0.35)))
    ty += tb + [lathe('rm', [(0.225, -0.085), (0.2, -0.08), (0.185, -0.03), (0.07, -0.02), (0.06, -0.045), (0, -0.045)], steel, 28, axis='x'), lathe('rm', [(0.225, 0.085), (0.2, 0.08), (0.185, 0.03), (0.07, 0.02), (0.06, 0.045), (0, 0.045)], steel, 28, axis='x')]
    for i in range(5):
        a = i * 2 * math.pi / 5
        for e in (-1, 1):
            ty.append(tube('nt', [(e * 0.02, math.cos(a) * 0.115, math.sin(a) * 0.115), (e * 0.04, math.cos(a) * 0.115, math.sin(a) * 0.115)], 0.014, dark, 6))
    J('tire', ty)
    # 盆花兩款
    for n, pm, lm, fc in (('pot_a', terra, leaf, '#d8607a'), ('pot_b', glaze, leaf2, '#e8b34a')):
        fl, ce = m_plain('花' + n, fc, 0.6, dust='#f0c7c0'), m_plain('蕊' + n, '#e9c24a', 0.7)
        q = [lathe('p', [(0.0, 0.0), (0.13, 0.0), (0.14, 0.01), (0.185, 0.235), (0.21, 0.24), (0.213, 0.3), (0.19, 0.302), (0.18, 0.26)], pm, 26), lathe('s', [(0.185, 0.262), (0.0, 0.275)], soil, 16)]
        lf = leafy('lf', 0.27, 150, lm, 0.13, 3 if n == 'pot_a' else 5)
        put(lf, G((0, 0.52, 0)))
        q.append(lf)
        for i in range(5):
            a = i * 2 * math.pi / 5
            q.append(tube('st', [(0, 0.27, 0), (math.cos(a) * 0.07, 0.4, math.sin(a) * 0.07), (math.cos(a) * 0.15, 0.55, math.sin(a) * 0.15)], 0.007, lm, 6))
        for i in range(8):
            a, y = i * 2.4, 0.56 + 0.028 * i
            r = 0.27 * math.sqrt(max(0.05, 1 - ((y - 0.52) / 0.26) ** 2))
            c = (math.cos(a) * r, y, math.sin(a) * r)
            for k in range(5):
                t = k * 1.2566
                q.append(ball('pt', (c[0] + math.cos(t) * 0.03, c[1] + 0.008, c[2] + math.sin(t) * 0.03), 0.026, fl, (1, 0.5, 1), 6))
            q.append(ball('ce', (c[0], c[1] + 0.02, c[2]), 0.014, ce, seg=6))
        J(n, q)
    J('stool', stool(red, (0, 0, 0), 0))
    # 水果攤車
    cart = [box('dk', (1.7, 0.05, 1.05), (0, 0.76, 0), wb, 0.006)]
    for i in range(7):
        cart.append(box('pl', (1.68, 0.02, 0.142), (0, 0.79, (i - 3) * 0.148), wa if i % 2 else wb, 0.004))
    for e in (-1, 1):
        cart += [box('rl', (1.72, 0.13, 0.028), (0, 0.85, e * 0.515), teal, 0.006), box('rl', (0.028, 0.13, 1.03), (e * 0.85, 0.85, 0), teal, 0.006)]
        cart += wheel(0.33, 0.032, e * 0.92, 0.36, 0, 10, rub, steel)
        cart += [tube('hd', [(e * 0.6, 0.76, -0.5), (e * 0.6, 0.78, -0.72), (e * 0.55, 0.88, -0.86)], 0.022, dark, 10), tube('lg', [(e * 0.72, 0.75, 0.42), (e * 0.72, 0.02, 0.42)], 0.02, dark, 10)]
        cart.append(box('ax', (0.05, 0.36, 0.05), (e * 0.7, 0.56, 0), wb, 0.006))
    cart += [tube('hb', [(-0.55, 0.88, -0.86), (0.55, 0.88, -0.86)], 0.02, dark, 10), tube('ax', [(-0.92, 0.36, 0), (0.92, 0.36, 0)], 0.022, steel, 10)]
    cart += [box('dv', (0.018, 0.1, 1.0), ((i - 1) * 0.41, 0.85, 0), wb, 0) for i in range(3)]
    cart += [tube('mt', [(0, 0.8, -0.4), (0, 2.44, -0.4)], 0.019, steel, 12), ball('tp', (0, 2.46, -0.4), 0.034, red, seg=10)]
    J('cart', cart)
    ya, yb = m_plain('傘黃', '#dba943', 0.8, 0.2, 260, dust='#c9a765'), m_plain('傘白', '#ece3cf', 0.8, 0.2, 260, dust='#d3c5a6')
    cv = []
    for i in range(10):
        def f(u, v, i=i):
            a = (i + u) * math.pi / 5
            k = 1 - (u * 2 - 1) ** 2
            t = min(1, v / 0.8)
            dy = max(0, v - 0.8) / 0.2 * (0.075 + 0.02 * math.sin(u * math.pi * 3))
            return (math.sin(a) * 1.15 * t * (1 - 0.03 * k * t), 2.52 - 0.36 * t - 0.04 * k * t - dy, -0.4 + math.cos(a) * 1.15 * t * (1 - 0.03 * k * t))
        cv.append(grid('cv', 3, 5, f, yb if i % 2 else ya))
        a = i * math.pi / 5
        cv.append(tube('rb', [(0, 2.49, -0.4), (math.sin(a) * 1.13, 2.14, -0.4 + math.cos(a) * 1.13)], 0.007, steel, 6))
    J('canopy', cv)
    stem = m_plain('蒂', '#5a4a2a', 0.9)
    for n, c, d, sc in (('orange', '#e8892a', '#f0a84a', (1, 0.93, 1)), ('apple', '#c4352b', '#dba24a', (1, 0.9, 1)), ('guava', '#93b444', '#b9cb6a', (0.95, 1.08, 0.95)), ('lemon', '#efc43c', '#e0a92c', (1.15, 0.85, 0.85))):
        J(n, [ball('f', (0, 0, 0), 0.078, m_plain(n, c, 0.38, 0.12, 180, dust=d), sc, 14), tube('s', [(0, 0.06, 0), (0.004, 0.088, 0.003)], 0.006, stem, 5)])
    # 竹篩、魚、蘿蔔乾
    wv = m_stripe('竹編', 'x', 0.05, [(0, '#d9bd88'), (0.5, '#c4a36a')], 0.85, ('z', 0.05, [(0, '#ffffff'), (0.5, '#d9c39c')]))
    rim = m_wood('竹圈', '#c39c5e', '#9a7440')
    tr = [lathe('tr', [(0, 0.29), (0.5, 0.285), (0.53, 0.3), (0.545, 0.355), (0.565, 0.355), (0.55, 0.28), (0.5, 0.262), (0, 0.262)], wv, 34), ring('r', (0, 0.352, 0), 0.555, 0.014, rim, 34, 6, 'y'), ring('r', (0, 0.285, 0), 0.553, 0.01, rim, 34, 6, 'y')]
    for i in range(3):
        a = i * 2.094 + 0.4
        tr.append(tube('lg', [(math.cos(a) * 0.3, 0.27, math.sin(a) * 0.3), (math.cos(a) * 0.42, 0.0, math.sin(a) * 0.42)], 0.018, wb, 8))
    J('tray', tr)
    fsh, fin = m_plain('魚身', '#b9c2c4', 0.25, 0.3, 240, 0.35, dust='#6f8590'), m_plain('魚鰭', '#8d8f86', 0.5)
    fb = lathe('fb', [(0, -0.15), (0.018, -0.14), (0.035, -0.1), (0.043, -0.05), (0.036, 0.02), (0.016, 0.085), (0.01, 0.1), (0, 0.1)], fsh, 14, axis='x')
    put(fb, G(s=(1, 0.55, 1)))
    tl = [raw('tl', [(0.09, 0.004, 0), (0.155, 0.006, 0.05), (0.135, 0.003, 0), (0.155, 0.006, -0.05)], [(0, 1, 2), (0, 2, 3)], fin, False), raw('fn', [(-0.04, 0.0, 0.04), (0.02, 0.002, 0.066), (0.03, 0, 0.03)], [(0, 1, 2)], fin, False), raw('fn', [(-0.03, 0, -0.04), (0.02, 0.002, -0.062), (0.02, 0, -0.03)], [(2, 1, 0)], fin, False)]
    J('fish1', [fb] + tl)
    J('radish1', [tube('rd', [(-0.075, 0, 0), (-0.02, 0.008, 0.012), (0.035, 0.0, -0.006), (0.08, 0.006, 0.01)], [0.012, 0.024, 0.02, 0.009], m_plain('蘿蔔乾', '#dcbc78', 0.8, 0.6, 70, dust='#b98a45'), 8)])
    # 花紋鐵板
    pm, yl = m_steel('鐵板', '#8f9296', 0.45, 0.9), m_paint('警示邊', '#e0ac30', 0.7)
    pl = [box('pl', (2.1, 0.035, 2.6), (0, 0.03, 0), pm, 0.006)]
    td = []
    for i in range(16):
        for j in range(20):
            t = grid('d', 1, 1, lambda u, v: ((u - 0.5) * 0.085, 0.0 , (v - 0.5) * 0.022), pm, False)
            td.append(put(t, G(((i - 7.5) * 0.118, 0.0505, (j - 9.5) * 0.118), 0.785 if (i + j) % 2 else -0.785)))
    pl += td
    for e in (-1, 1):
        pl += [box('y', (2.1, 0.004, 0.09), (0, 0.0495, e * 1.255), yl, 0), box('y', (0.09, 0.004, 2.42), (e * 1.005, 0.0495, 0), yl, 0)]
        for f in (-1, 1):
            pl.append(lathe('bt', [(0.035, 0.05), (0.03, 0.066), (0, 0.068)], dark, 8, (e * 0.9, 0, f * 1.12)))
    J('plate', pl)
    # 烤番薯桶
    drum, brass = m_paint('桶漆', '#a5473a', 1.0), m_steel('銅圈', '#c9a55a', 0.35, 0.3)
    sp = m_plain('番薯', '#8c4a3a', 0.85, 0.6, 60, dust='#b0704a')
    sv = [lathe('dr', [(0.24, 0.13), (0.275, 0.14), (0.282, 0.3), (0.295, 0.31), (0.283, 0.32), (0.29, 0.5), (0.303, 0.51), (0.291, 0.52), (0.298, 0.73), (0.315, 0.75), (0.298, 0.765), (0.27, 0.755), (0.265, 0.6)], drum, 30), ring('rg', (0, 0.755, 0), 0.305, 0.016, brass, 30, 6, 'y'), lathe('bs', [(0.29, 0.0), (0.29, 0.03), (0.25, 0.05), (0.24, 0.14)], dark, 24)]
    sv += [box('dr', (0.17, 0.12, 0.02), (0, 0.22, 0.279), dark, 0.006), tube('kn', [(-0.04, 0.22, 0.3), (0.04, 0.22, 0.3)], 0.008, brass, 8)]
    for e in (-1, 1):
        sv.append(tube('hd', [(e * 0.295, 0.6, -0.08), (e * 0.36, 0.6, -0.06), (e * 0.36, 0.6, 0.06), (e * 0.295, 0.6, 0.08)], 0.011, brass, 8))
    for i in range(7):
        a = i * 0.72 + 0.3
        b = ball('sp', (0, 0, 0), 0.062, sp, (1.55, 0.85, 0.9), 12)
        sv.append(put(b, G((math.cos(a) * 0.235, 0.795, math.sin(a) * 0.235), -a + 1.35 + 0.2 * (i % 3), 0, 0.15 * (i % 2))))
    J('stove', sv)
    # 碎路面
    asp = N('柏油')
    p = asp.pos()
    c = asp.mix(asp.ramp(asp.noise(p, 45, 6, 0.8), 0.42, 0.62), '#55565a', '#8b8b8c')
    c = asp.mix(asp.math('MULTIPLY', asp.ramp(asp.noise(p, 90, 2), 0.62, 0.68), 0.7), c, '#b5b2aa')
    asp.bump(asp.noise(p, 60, 5, 0.75), 0.9, 0.012)
    asp = asp.out(dirt(asp, c, 0.4), 0.96)
    for i in range(3):
        J(f'slab{i}', [slab('s', 11 + i, asp)])
    # 黑狗：立耳、捲尾
    fur = N('黑毛')
    p = fur.pos()
    c = fur.mix(fur.ramp(fur.noise(fur.scale(p, (150, 40, 150)), 1, 4, 0.7), 0.35, 0.7), '#1a1715', '#2e2723')
    fur.bump(fur.noise(fur.scale(p, (120, 26, 120)), 1, 3), 0.5, 0.004)
    fur = fur.out(c, 0.62)
    tan, nose, coll = m_plain('狗嘴', '#6b4c38', 0.8), m_plain('鼻', '#0c0b0b', 0.25), m_plain('項圈', '#b8382c', 0.5)
    E = [((0, 0.47, 0.17), 0.2, (0.62, 0.78, 0.9)), ((0, 0.47, 0.0), 0.19, (0.58, 0.7, 0.95)), ((0, 0.475, -0.17), 0.19, (0.6, 0.74, 0.85))]
    E += limb((0, 0.53, 0.25), (0, 0.66, 0.36), 0.14, 0.115, 4)
    E += [((0, 0.7, 0.39), 0.15, (0.72, 0.7, 0.82))] + limb((0, 0.675, 0.47), (0, 0.655, 0.58), 0.085, 0.066, 3)
    for e in (-1, 1):
        E += [((e * 0.085, 0.42, 0.22), 0.11, (0.6, 1, 0.8)), ((e * 0.085, 0.42, -0.2), 0.12, (0.6, 1, 0.9))]
    t = [(0, 0.54, -0.3), (0, 0.66, -0.4), (0, 0.76, -0.38), (0, 0.79, -0.29), (0, 0.74, -0.24)]
    for i in range(4):
        E += limb(t[i], t[i + 1], 0.052 - 0.006 * i, 0.046 - 0.006 * i, 4)
    dg = [meta('dg', E, fur, 0.032)]
    for e in (-1, 1):
        vs = [(e * 0.03, 0.765, 0.375), (e * 0.105, 0.735, 0.365), (e * 0.085, 0.875, 0.375), (e * 0.07, 0.76, 0.335)]
        er = raw('er', vs, [(0, 1, 2), (1, 3, 2), (3, 0, 2)], fur, False)
        fix(er)
        dg += [er, ball('ey', (e * 0.045, 0.715, 0.476), 0.0125, nose, seg=8), ball('br', (e * 0.045, 0.742, 0.462), 0.011, tan, seg=6)]
    dg += [ball('ns', (0, 0.67, 0.612), 0.021, nose, (1, 0.8, 0.8), 8), tube('cl', [(math.cos(a) * 0.098, 0.61 - math.sin(a) * 0.066, 0.32 + math.sin(a) * 0.078) for a in np.linspace(0, 6.283, 17)[:-1]], 0.012, coll, 8, False, True)]
    J('dog', dg)
    J('dog_leg', [meta('lg', limb((0, 0.0, 0), (0, -0.16, 0.012), 0.085, 0.058, 4) + limb((0, -0.17, 0.01), (0, -0.31, -0.01), 0.054, 0.046, 4) + [((0, -0.335, 0.022), 0.06, (0.8, 0.55, 1.1))], fur, 0.026)])
    return O


def assemble(p):
    out = []

    def J(n, *it):
        c = []
        for o, m in it:
            c.append(copy(p[o], m))
        out.append(join(n, c))

    I = Matrix()
    C = [(-0.85, 0.75), (0.85, 0.75), (0, -0.85)]
    it = [('cone', G((x, 0, z), i * 0.6)) for i, (x, z) in enumerate(C)]
    for i in range(3):
        a, b = C[i], C[(i + 1) % 3]
        dx, dz = b[0] - a[0], b[1] - a[1]
        it.append(('rod', G(((a[0] + b[0]) / 2, 0.54, (a[1] + b[1]) / 2), math.atan2(-dz, dx), s=(math.hypot(dx, dz), 1, 1))))
    J('ob_cones', *it)
    J('ob_cone', ('cone', I))
    J('ob_fence', ('hub', I), *[('panel', G(ry=i * math.pi / 2)) for i in range(4)])
    bx = [(-0.42, 0.25, 0.1, 0.3, 0.6), (0.32, 0.22, -0.15, -0.4, 0.52), (-0.05, 0.68, 0, 0.8, 0.46), (0.75, 0.17, 0.45, 1.2, 0.38)]
    J('ob_boxes', *[('carton_open' if i == 1 else 'carton', G((x, s * 0.39, z) if i != 2 else (x - 0.3, 0.468 + s * 0.39, z + 0.08), a, s=s / 0.6)) for i, (x, y, z, a, s) in enumerate(bx)])
    J('ob_tire', ('tire', I))
    J('ob_pots', *[(k, G((x, 0.2 if a else 0, z), 0, 0, a)) for k, x, z, a in (('pot_a', -0.5, 0, 1.4), ('pot_b', 0.35, 0.35, -1.3), ('pot_a', 0.15, -0.55, 0))])
    J('ob_chair', ('stool', G((0, -0.03, 0))), ('pot_a', G((0.55, -0.21, 0), 1)))
    fr = [('cart', I), ('canopy', I)]
    for i, n in enumerate(('orange', 'apple', 'guava', 'lemon')):
        X = (i - 1.5) * 0.41
        for k in range(18):
            a, b = k % 3, (k // 3) % 6
            if k < 12:
                q = (X + (a - 1) * 0.128, 0.875, (b - 1.5) * 0.24)
            else:
                q = (X + (a - 1) * 0.11, 0.975, (b - 4.5) * 0.3)
            fr.append((n, G((q[0] + 0.012 * math.sin(k * 5), q[1], q[2] + 0.02 * math.cos(k * 7)), k * 1.3, 0.3 * math.sin(k))))
    J('ob_fruit', *fr)
    TR = [(-0.55, 0.3), (0.5, -0.35)]
    J('ob_trays', *[('tray', G((x, 0, z), i * 1.1)) for i, (x, z) in enumerate(TR)])
    J('ob_fishes', *[('fish1', G((x + math.cos(i * 2.4) * 0.14 * math.sqrt(i), 0.315 + 0.012 * (i % 3), z + math.sin(i * 2.4) * 0.14 * math.sqrt(i)), i * 0.35)) for x, z in TR for i in range(10)])
    J('ob_radish', *[('radish1', G((x + math.cos(i * 2.4) * 0.088 * math.sqrt(i), 0.312 + 0.012 * (i % 2), z + math.sin(i * 2.4) * 0.088 * math.sqrt(i)), i * 1.7)) for x, z in TR for i in range(28)])
    J('ob_plate', ('plate', I))
    J('ob_stove', ('stove', I))
    J('ob_dog', ('dog', I))
    J('ob_dogleg', ('dog_leg', I))
    for i in range(3):
        J(f'ob_slab{i}', (f'slab{i}', I))
    for o in p.values():
        bpy.data.objects.remove(o)
    return out


BOOST = {'plate': 0.55, 'canopy': 0.6, 'panel': 1.1, 'carton': 1.2, 'fish1': 2.2, 'radish1': 1.6, 'dog': 1.4, 'dog_leg': 1.2, 'slab0': 0.7, 'slab1': 0.7, 'slab2': 0.7, 'orange': 1.5, 'apple': 1.5, 'guava': 1.5, 'lemon': 1.5}
