# 騎樓店面：排出貨架與商品，正面算成兩張圖。Blender -b --factory-startup -P blender/shops.py -- 輸出資料夾
import sys, os
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from parts import *
import render

out = sys.argv[sys.argv.index('--') + 1]
W, H = 5.2, 2.7
PALS = [['#b5483f', '#e2d8c2', '#5f8a70', '#c79a4b', '#56759a', '#d9c7a0', '#8f5f3a', '#d7743a'], ['#8a9aa0', '#c9583c', '#d8b04a', '#3f6f86', '#e4ddcc', '#6b5a48', '#4f7f5f', '#a9adb0']]
for v in (0, 1):
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o)
    q = random.Random(5 + v)
    wood, dk, al = m_wood('架', '#9a7148', '#6f4d30'), m_plain('暗', '#4b3a2c', 0.9), m_plain('鋁', '#c9cbc6', 0.4)
    ms = [m_plain('g%d' % i, c, 0.45, dust='#e9dfca') for i, c in enumerate(PALS[v])]
    lab, gl = m_plain('標', '#efe6d2', 0.6), m_plain('玻璃罐', '#cfdcd6', 0.12)
    box('back', (W, H, 0.05), (0, H / 2, -1.0), m_plain('牆', '#e3d6b8', 0.95), 0)
    box('floor', (W, 0.05, 2), (0, -0.02, 0), m_plain('地', '#a58c74', 0.6), 0)
    for e in (-1, 1):
        box('side', (0.05, H, 2), (e * W / 2, H / 2, 0), m_plain('側', '#c9b894', 0.95), 0)
    box('top', (W, 0.05, 2), (0, H, 0), m_plain('頂', '#d9cfb8', 0.9), 0)
    for k in range(4):
        y = 0.86 + k * 0.42
        box('sh', (W - 0.1, 0.035, 0.42), (0, y, -0.76), wood, 0.004)
        x = -W / 2 + 0.12
        while x < W / 2 - 0.16:
            m, t = q.choice(ms), q.random()
            r = q.uniform(0.035, 0.07)
            n = q.randint(2, 5)
            hh = q.uniform(0.14, 0.31)
            for i in range(n):
                X = x + r
                if X > W / 2 - 0.12:
                    break
                for zz in (-0.62, -0.8):
                    if t < 0.36:
                        box('bx', (r * 1.9, hh, 0.12), (X, y + 0.018 + hh / 2, zz), m, 0.004)
                        if zz > -0.7:
                            box('lb', (r * 1.3, hh * 0.35, 0.004), (X, y + 0.02 + hh * 0.55, zz + 0.062), lab, 0)
                    elif t < 0.62:
                        lathe('cn', [(0, 0), (r, 0), (r, hh * 0.72), (r * 0.9, hh * 0.76), (0, hh * 0.76)], m, 18, (X, y + 0.018, zz))
                        lathe('lb', [(r + 0.002, hh * 0.2), (r + 0.002, hh * 0.5)], lab, 18, (X, y + 0.018, zz))
                    elif t < 0.84:
                        lathe('bt', [(0, 0), (r * 0.8, 0), (r * 0.8, hh * 0.55), (r * 0.3, hh * 0.78), (r * 0.3, hh), (0, hh)], m, 16, (X, y + 0.018, zz))
                        lathe('lb', [(r * 0.8 + 0.002, hh * 0.12), (r * 0.8 + 0.002, hh * 0.42)], lab, 16, (X, y + 0.018, zz))
                    else:
                        lathe('jr', [(0, 0), (r, 0), (r, hh * 0.6), (r * 0.8, hh * 0.68)], gl, 18, (X, y + 0.018, zz))
                        lathe('ld', [(r * 0.85, hh * 0.66), (r * 0.85, hh * 0.78), (0, hh * 0.79)], m, 18, (X, y + 0.018, zz))
                x += r * 2.05
            x += q.uniform(0.01, 0.06)
    # 前方櫃台、麻袋、籃子、吊掛
    for i in range(3):
        x = (i - 1) * 1.68
        if (i + v) % 2 == 0:
            box('ct', (1.3, 0.7, 0.45), (x, 0.35, -0.1), wood, 0.01)
            box('cp', (1.2, 0.5, 0.01), (x, 0.36, 0.13), dk, 0.004)
            for k in range(6):
                r = 0.085
                lathe('jr', [(0, 0), (r, 0), (r, 0.17), (r * 0.8, 0.2)], q.choice(ms), 20, (x - 0.5 + k * 0.2, 0.71, -0.05))
                lathe('ld', [(r * 0.86, 0.19), (r * 0.86, 0.235), (0, 0.24)], ms[0], 20, (x - 0.5 + k * 0.2, 0.71, -0.05))
        else:
            for k in range(3):
                X = x - 0.45 + k * 0.45
                lathe('sk', [(0, 0), (0.17, 0), (0.21, 0.2), (0.19, 0.42), (0.215, 0.47), (0.18, 0.45), (0.17, 0.4), (0, 0.44)], m_plain('麻', '#c9ab78', 0.95, 0.8, 120), 26, (X, 0, 0))
                lathe('rc', [(0.17, 0.41), (0.09, 0.47), (0, 0.49)], q.choice(ms), 24, (X, 0, 0))
    for i in range(9):
        x = -2.3 + i * 0.57 + q.uniform(-0.1, 0.1)
        c = q.choice(ms)
        tube('st', [(x, H, 0.2), (x, H - 0.22, 0.2)], 0.004, dk, 6)
        if (i + v) % 3 == 0:
            ball('lt', (x, H - 0.34, 0.2), 0.13, c, (1, 0.9, 1), 20)
        else:
            box('bg', (0.2, 0.26, 0.05), (x, H - 0.34, 0.2), c, 0.02, 2)
            box('lb', (0.13, 0.1, 0.004), (x, H - 0.34, 0.228), lab, 0)
    # 鋁門框
    for x in (-W / 2 + 0.04, -0.87, 0.87, W / 2 - 0.04):
        box('fr', (0.07, H, 0.06), (x, H / 2, 0.606), al, 0.006)
    box('fr', (W, 0.08, 0.06), (0, H - 0.04, 0.6), al, 0.006)
    box('fr', (W, 0.09, 0.06), (0, 0.045, 0.6), al, 0.006)
    render.stage()
    s = bpy.context.scene
    bpy.data.objects.remove(bpy.data.objects['ground'])
    bpy.data.objects['Sun'].data.energy = 0.0
    next(n for n in s.world.node_tree.nodes if n.type == 'BACKGROUND').inputs[1].default_value = 0.55
    for x in (-1.6, 0, 1.6):
        L = bpy.data.lights.new('T', 'AREA')
        L.shape, L.size, L.size_y, L.energy, L.color = 'RECTANGLE', 1.2, 0.08, 34, (1, 0.93, 0.8)
        o = bpy.data.objects.new('T', L)
        s.collection.objects.link(o)
        o.location = P((x, H - 0.06, -0.1))
    s.view_settings.view_transform, s.view_settings.look, s.view_settings.exposure = 'Standard', 'None', 0
    c = s.camera
    c.data.type, c.data.ortho_scale = 'ORTHO', W
    c.location, c.rotation_euler = P((0, H / 2, 8)), (math.pi / 2, 0, 0)
    s.render.resolution_x, s.render.resolution_y, s.cycles.samples = 1024, round(1024 * H / W), 48
    s.render.image_settings.file_format, s.render.image_settings.quality = 'WEBP', 84
    s.render.use_stamp = False
    s.render.filepath = f'{out}/shop{v}.webp'
    bpy.ops.render.render(write_still=True)
