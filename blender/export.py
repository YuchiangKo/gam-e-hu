# 產生遊戲用模型：低面數 + 貼圖。先跑 build.py boss boss.blend，再：
# LOD=1 Blender -b --factory-startup -P blender/export.py -- trike 暫存資料夾
#       （攤位、障礙物、街景：把 trike 換成 stall、obstacles、street）
#       Blender -b --factory-startup -P blender/export.py -- boss 暫存資料夾 boss.blend
import sys, os
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from common import *

kind, tmp, *rest = sys.argv[sys.argv.index('--') + 1 :]
for o in list(bpy.data.objects):
    bpy.data.objects.remove(o)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
pr = bpy.context.preferences.addons['cycles'].preferences
pr.compute_device_type = 'METAL'
pr.get_devices()
for d in pr.devices:
    d.use = True
sc.cycles.device = 'GPU'
sc.cycles.samples = 4
sc.cycles.use_denoising = False


def pick(objs, active=None):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = active or objs[0]


KEEPUV = set()


def unwrap(objs, boost={}):
    for o in objs:
        own = o.name in KEEPUV  # 已自備 UV，只調密度
        while o.data.uv_layers and not own:
            o.data.uv_layers.remove(o.data.uv_layers[0])
        if not own:
            o.data.uv_layers.new(name='UVMap')
            pick([o])
            bpy.ops.object.mode_set(mode='EDIT')
            bpy.ops.mesh.select_all(action='SELECT')
            bpy.ops.uv.smart_project(angle_limit=math.radians(62), island_margin=0)
            bpy.ops.uv.average_islands_scale()
            bpy.ops.object.mode_set(mode='OBJECT')
        # 換算成「每公尺多少 UV」，各零件密度一致，再依 boost 加權
        n = len(o.data.loops)
        uv = np.empty(n * 2, 'f')
        o.data.uv_layers[0].data.foreach_get('uv', uv)
        uv = uv.reshape(-1, 2)
        o.data.calc_loop_triangles()
        t = np.array([l.loops for l in o.data.loop_triangles])
        A = sum(l.area for l in o.data.loop_triangles)
        a, b = uv[t[:, 1]] - uv[t[:, 0]], uv[t[:, 2]] - uv[t[:, 0]]
        U = 0.5 * np.abs(a[:, 0] * b[:, 1] - a[:, 1] * b[:, 0]).sum()
        uv *= math.sqrt(A / U) * boost.get(o.name, 1)
        o.data.uv_layers[0].data.foreach_set('uv', uv.ravel())
    pick(objs)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.select_all(action='SELECT')
    bpy.ops.uv.pack_islands(rotate=True, margin=0.0015, margin_method='FRACTION')
    bpy.ops.object.mode_set(mode='OBJECT')


def image(name, n, data):
    i = bpy.data.images.new(name, n, n, alpha=False)
    if data:
        i.colorspace_settings.name = 'Non-Color'
    return i


def emit(mats, sock):
    """把某個輸入接到發光，好直接烘出數值"""
    for m in mats:
        t = m.node_tree
        b = next(n for n in t.nodes if n.type == 'BSDF_PRINCIPLED')
        out = next(n for n in t.nodes if n.type == 'OUTPUT_MATERIAL')
        e = t.nodes.get('EM') or t.nodes.new('ShaderNodeEmission')
        e.name = 'EM'
        if sock is None:
            t.links.new(b.outputs[0], out.inputs[0])
            continue
        s = b.inputs[sock]
        for l in list(e.inputs[0].links):
            t.links.remove(l)
        if s.is_linked:
            t.links.new(s.links[0].from_socket, e.inputs[0])
        else:
            v = s.default_value
            e.inputs[0].default_value = tuple(v) if hasattr(v, '__len__') else (v, v, v, 1)
        t.links.new(e.outputs[0], out.inputs[0])


def bake(pairs, img, typ):
    """pairs: [(低模, 高模或 None)]"""
    for lo, hi in pairs:
        for m in lo.data.materials:
            t = m.node_tree
            n = t.nodes.get('BK') or t.nodes.new('ShaderNodeTexImage')
            n.name, n.image = 'BK', img
            t.nodes.active = n
        pick([lo] + ([hi] if hi else []), lo)
        kw = dict(use_selected_to_active=True, cage_extrusion=0.0035, max_ray_distance=0.012) if hi else {}
        bpy.ops.object.bake(type=typ, margin=6, use_clear=False, **kw)


def px(i):
    a = np.empty(len(i.pixels), 'f')
    i.pixels.foreach_get(a)
    return a.reshape(-1, 4)


def material(name, maps):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    t = m.node_tree
    b = next(n for n in t.nodes if n.type == 'BSDF_PRINCIPLED')
    tx = {}
    for k, i in maps.items():
        tx[k] = t.nodes.new('ShaderNodeTexImage')
        tx[k].image = i
    t.links.new(tx['color'].outputs[0], b.inputs['Base Color'])
    s = t.nodes.new('ShaderNodeSeparateColor')
    t.links.new(tx['orm'].outputs[0], s.inputs[0])
    t.links.new(s.outputs[1], b.inputs['Roughness'])
    t.links.new(s.outputs[2], b.inputs['Metallic'])
    n = t.nodes.new('ShaderNodeNormalMap')
    t.links.new(tx['normal'].outputs[0], n.inputs['Color'])
    t.links.new(n.outputs[0], b.inputs['Normal'])
    return m


def bake_set(name, pairs, size):
    src = {m for lo, hi in pairs for m in (hi or lo).data.materials}
    maps = {}
    for key, sock, n in (('color', 'Base Color', size), ('rough', 'Roughness', 1024), ('metal', 'Metallic', 1024)):
        emit(src, sock)
        maps[key] = image(f'{name}_{key}', n, key != 'color')
        bake(pairs, maps[key], 'EMIT')
    emit(src, None)
    nm = image(f'{name}_normal', 1024 if name == 'trike' else 2048, True)
    nm.pixels.foreach_set(np.tile(np.array([0.5, 0.5, 1, 1], 'f'), nm.size[0] ** 2))
    bake(pairs, nm, 'NORMAL')
    r, me = px(maps['rough']), px(maps['metal'])
    orm = image(f'{name}_orm', 1024, True)
    r[:, 0], r[:, 2], r[:, 3] = 1, me[:, 0], 1
    orm.pixels.foreach_set(r.ravel())
    orm.scale(512, 512)
    if name != 'trike':
        nm.scale(1024, 1024)
    m = material(name, {'color': maps['color'], 'orm': orm, 'normal': nm})
    for i in (maps['color'], orm, nm):
        i.filepath_raw, i.file_format = f'{tmp}/{i.name}.png', 'PNG'
        i.save()
    for lo, _ in pairs:
        lo.data.materials.clear()
        lo.data.materials.append(m)
        lo.data.polygons.foreach_set('material_index', [0] * len(lo.data.polygons))
        for a in list(lo.data.attributes):
            if a.name in ('grain', 'polar', 'face'):
                lo.data.attributes.remove(a)


if kind == 'trike':
    import tricycle
    ob = {o.name: o for o in tricycle.build()}
    for n in ('wheel_R', 'wheel_F'):
        bpy.data.objects.remove(ob.pop(n))
    ob['wheel_L'].name = 'wheel'
    ob['wheel_L'].location = ob['crank'].location = (0, 0, 0)
    lows = list(ob.values())
    unwrap(lows, {'cargo_bed': 1.5, 'crank': 0.7})
    bake_set('trike', [(o, None) for o in lows], 2048)
elif kind != 'boss':  # stall、obstacles、street、far、plants、vehicles、people
    import importlib
    mod = importlib.import_module(kind)
    lows = mod.build()
    KEEPUV |= getattr(mod, 'KEEPUV', set())
    unwrap(lows, mod.BOOST)
    bake_set(kind, [(o, None) for o in lows], getattr(mod, 'TEX', 2048))
    if hasattr(mod, 'assemble'):
        lows = mod.assemble({o.name: o for o in lows})
else:
    with bpy.data.libraries.load(rest[0]) as (src, dst):
        dst.objects = src.objects
    hi = {o.name: o for o in dst.objects}
    bpy.data.objects.remove(hi.pop('boss_leg_R'))
    lows, pairs = [], []
    for n, k in (('boss_body', 17000), ('boss_head', 9000), ('boss_leg_L', 5500), ('boss_hat', 2600)):
        h = hi[n]
        sc.collection.objects.link(h)
        h.location, h.rotation_euler = P(BOSS), (0, 0, 0)  # 材質用世界座標，先放回原位再烘
        l = h.copy()
        l.data = h.data.copy()
        l.name = n.replace('_L', '') + '_low'
        sc.collection.objects.link(l)
        l.data.calc_loop_triangles()
        d = l.modifiers.new('d', 'DECIMATE')
        d.ratio = k / len(l.data.loop_triangles)
        apply(l)
        l.data.materials.clear()
        dm = bpy.data.materials.new('tmp')
        dm.use_nodes = True
        l.data.materials.append(dm)
        l.data.polygons.foreach_set('material_index', [0] * len(l.data.polygons))
        l.data.polygons.foreach_set('use_smooth', [True] * len(l.data.polygons))
        lows.append(l)
        pairs.append((l, h))
    unwrap(lows, {'boss_head_low': 1.9, 'boss_hat_low': 1.1})
    bake_set('boss', pairs, 2048)
    for l, h in pairs:
        bpy.data.objects.remove(h)
        l.name, l.location = l.name.replace('_low', ''), (0, 0, 0)
for o in lows:
    o.data.name = o.name
    o.data.calc_loop_triangles()
    print('TRI', o.name, len(o.data.loop_triangles))
if 'KEEP' in os.environ:
    bpy.ops.wm.save_as_mainfile(filepath=f'{tmp}/{kind}.blend')
pick(lows)
bpy.ops.export_scene.gltf(
    filepath=f'{tmp}/{kind}.glb', export_format='GLB', use_selection=True, export_yup=True, export_attributes=False,
    export_image_format='WEBP', export_image_quality=82, export_animations=False,
    export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=7,
    export_draco_position_quantization=14, export_draco_normal_quantization=10, export_draco_texcoord_quantization=13,
)
print('SIZE', os.path.getsize(f'{tmp}/{kind}.glb'))
