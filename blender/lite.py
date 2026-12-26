# 遠處用的低面數零件：讀 models/ 裡做好的街景與植物，減面後存成 models/lite.glb（沿用原本的貼圖）
# Blender -b --factory-startup -P blender/lite.py
import bpy, bmesh, os, random

HERE = os.path.dirname(os.path.abspath(__file__))
M = os.path.join(HERE, '..', 'models')
random.seed(7)
# 零件：目標面數
STREET = dict(frame=44, awn=44, tank=60, pot=44, shut=30, util=60, xfmr=44, ac=60, scoot=150, scoot_rest=110)
# 葉子一片一片獨立：只留幾分之一，再放大補滿
PLANTS = dict(leaf=0.3, flow=0.3, crown=0.3, tree=0.4)
for o in list(bpy.data.objects):
    bpy.data.objects.remove(o)
for f in ('street', 'plants'):
    bpy.ops.import_scene.gltf(filepath=os.path.join(M, f + '.glb'))
keep = []
for o in list(bpy.data.objects):
    n = o.name
    if o.type != 'MESH' or (n not in STREET and n not in PLANTS):
        bpy.data.objects.remove(o)
        continue
    bm = bmesh.new()
    bm.from_mesh(o.data)
    if n in PLANTS:
        seen, isl = set(), []
        for f in bm.faces:
            if f in seen:
                continue
            st, L = [f], []
            seen.add(f)
            while st:
                a = st.pop()
                L.append(a)
                for e in a.edges:
                    for b in e.link_faces:
                        if b not in seen:
                            seen.add(b)
                            st.append(b)
            isl.append(L)
        big = [L for L in isl if len(L) > 12]
        small = [L for L in isl if len(L) <= 12]
        random.shuffle(small)
        k = PLANTS[n]
        cut = small[int(len(small) * k) :]
        for L in small[: int(len(small) * k)]:
            vs = {v for f in L for v in f.verts}
            c = sum((v.co for v in vs), next(iter(vs)).co * 0) / len(vs)
            for v in vs:
                v.co = c + (v.co - c) * (1 / k) ** 0.42
        bmesh.ops.delete(bm, geom=[f for L in cut for f in L], context='FACES')
        print('LITE', n, 'islands', len(isl), 'big', [len(L) for L in big])
    else:
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4)
    bm.to_mesh(o.data)
    bm.free()
    o.data.calc_loop_triangles()
    was = len(o.data.loop_triangles)
    if n in STREET:
        d = o.modifiers.new('d', 'DECIMATE')
        d.ratio = min(1, STREET[n] / was)
        d.use_collapse_triangulate = True
        bpy.context.view_layer.objects.active = o
        o.select_set(True)
        bpy.ops.object.modifier_apply(modifier='d')
        for p in o.data.polygons:
            p.use_smooth = True
        try:
            o.data.set_sharp_from_angle(angle=0.7)
        except Exception as e:
            print(e)
    o.data.calc_loop_triangles()
    print('LITE', n, was, '->', len(o.data.loop_triangles), 'size', [round(v, 2) for v in o.dimensions])
    o.data.materials.clear()
    keep.append(o)
bpy.ops.object.select_all(action='DESELECT')
for o in keep:
    o.select_set(True)
bpy.ops.export_scene.gltf(
    filepath=os.path.join(M, 'lite.glb'),
    use_selection=True,
    export_draco_mesh_compression_enable=True,
    export_draco_mesh_compression_level=6,
    export_materials='NONE',
    export_animations=False,
)
