# 用法：Blender -b --factory-startup -P blender/build.py -- 部位(trike|boss) 輸出.blend
#       Blender -b --factory-startup -P blender/build.py -- render 輸出資料夾 取樣數 百分比 角度,角度 a.blend b.blend…
#       Blender -b --factory-startup -P blender/build.py -- merge 輸出.blend a.blend b.blend…
import sys, os
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from common import *

mode, *a = sys.argv[sys.argv.index('--') + 1 :]
for o in list(bpy.data.objects):
    bpy.data.objects.remove(o)


def load(files):
    for f in files:
        with bpy.data.libraries.load(f) as (src, dst):
            dst.objects = src.objects
        for o in dst.objects:
            bpy.context.scene.collection.objects.link(o)
    c = bpy.data.objects.get('crank')
    if c:
        c.rotation_euler.x = math.radians(25)  # 預覽用踩踏姿勢


if mode in ('trike', 'boss'):
    if mode == 'trike':
        import tricycle as m
    else:
        import boss as m
    for o in m.build():
        o.data.calc_loop_triangles()
        print('TRI', o.name, len(o.data.loop_triangles))
    bpy.ops.wm.save_as_mainfile(filepath=a[0], compress=True)
else:
    import render
    load(a[1:] if mode == 'merge' else a[4:])
    render.stage()
    if mode == 'merge':
        bpy.ops.wm.save_as_mainfile(filepath=a[0], compress=True)
    else:
        for v in a[3].split(','):
            render.shoot(v, a[0], int(a[1]), int(a[2]))
