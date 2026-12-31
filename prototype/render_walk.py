import bpy, math, os
from pathlib import Path
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector
root=Path(os.getcwd())
bpy.ops.wm.open_mainfile(filepath=str(root/'output/Edwin-Finch-Rig.blend'))
scene=bpy.context.scene; cam=scene.camera
cam.data.ortho_scale=2.5
scene.cycles.samples=64;scene.cycles.seed=7;scene.cycles.use_animated_seed=False
hero=bpy.data.objects['EDWIN_FINCH_ROOT']
scene.frame_set(0);hero.rotation_euler.z=0
bpy.context.view_layer.update()
v=world_to_camera_view(scene,cam,Vector((0,0,0)))
print('ANCHOR',v.x*108,(1-v.y)*120,flush=True)
bpy.ops.wm.save_as_mainfile(filepath=str(root/'output/Edwin-Finch-Rig.blend'))
directions=['down','down_right','right','up_right','up','up_left','left','down_left']
for idx,d in enumerate(directions):
 for f in range(9):
  scene.frame_set(f);hero.rotation_euler.z=idx*math.pi/4
  scene.render.filepath=str(root/'renders'/f'{d}_{f:02d}.png')
  bpy.ops.render.render(write_still=True)
print('RENDERED 72 PNGS',flush=True)
