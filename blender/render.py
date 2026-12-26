# 預覽用燈光與相機：python 參數 -- 角度名稱 取樣數
from common import *


def stage():
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    p = bpy.context.preferences.addons['cycles'].preferences
    p.compute_device_type = 'METAL'
    p.get_devices()
    for d in p.devices:
        d.use = True
    s.cycles.device = 'GPU'
    s.cycles.use_denoising = True
    s.view_settings.view_transform = 'AgX'
    s.view_settings.look = 'AgX - Medium High Contrast'
    s.view_settings.exposure = 0.15
    w = s.world or bpy.data.worlds.new('W')
    s.world = w
    w.use_nodes = True
    bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND')
    bg.inputs[0].default_value = col('#b9d3e6')
    bg.inputs[1].default_value = 0.75
    L = bpy.data.lights.new('Sun', 'SUN')
    L.energy, L.angle, L.color = 4.2, 0.02, (1, 0.88, 0.74)
    o = bpy.data.objects.new('Sun', L)
    s.collection.objects.link(o)
    o.rotation_euler = P((0.33, 0.62, 0.4)).to_track_quat('Z', 'Y').to_euler()  # 與遊戲主光同方向
    k = N('路面')
    q = k.pos()
    k.bump(k.noise(q, 120), 0.4, 0.004)
    g = raw('ground', [(-30, -0.005, -30), (30, -0.005, -30), (30, -0.005, 30), (-30, -0.005, 30)], [(3, 2, 1, 0)], k.out(k.mix(k.noise(q, 60, 5), '#77716a', '#96908a'), 0.9), False)
    fix(g)
    c = bpy.data.cameras.new('Cam')
    o = bpy.data.objects.new('Cam', c)
    s.collection.objects.link(o)
    s.camera = o


VIEWS = {  # 相機位置、看向、焦距、寬高
    'back': ((-0.55, 1.75, 4.6), (0, 0.86, -0.6), 50, 1100, 1200),
    'game': ((-1.35, 2.2, 3.9), (-0.05, 0.88, -0.6), 48, 1200, 1100),
    'side': ((6.9, 1.4, -0.75), (0, 1.0, -0.75), 54, 1600, 950),
    'front': ((2.6, 1.7, -5.4), (0, 0.95, -1.0), 50, 1200, 1100),
    'boss': ((0.9, 1.95, 0.55), (0, 1.42, -1.55), 50, 1100, 1200),
    'face': ((0.4, 1.8, -2.75), (0, 1.9, -1.5), 88, 1100, 1000),
    'hands': ((1.0, 1.75, -2.75), (0.1, 1.3, -1.8), 50, 1200, 1000),
    'feet': ((1.5, 0.9, -0.9), (0.05, 0.6, -1.6), 50, 1100, 1000),
    'detail': ((-1.7, 1.25, 2.3), (-0.25, 0.65, 0.5), 50, 1200, 1000),
}


def shoot(name, out, samples=64, pct=100):
    s = bpy.context.scene
    a, b, f, w, h = VIEWS[name]
    # 臉部特寫改從前方打光，等於結尾老闆轉身面向鏡頭時的受光
    sun = (-0.4, 0.2, -0.7) if name == 'face' else (0.33, 0.62, 0.4)
    bpy.data.objects['Sun'].rotation_euler = P(sun).to_track_quat('Z', 'Y').to_euler()
    s.camera.location = P(a)
    s.camera.rotation_euler = (P(b) - P(a)).to_track_quat('-Z', 'Y').to_euler()
    s.camera.data.lens = f
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = w, h, pct
    s.cycles.samples = samples
    s.render.filepath = f'{out}/{name}.png'
    bpy.ops.render.render(write_still=True)
