import bpy,math
from pathlib import Path
from mathutils import Vector,Matrix
root=Path.cwd()
bpy.ops.wm.open_mainfile(filepath=str(root.parent/'mudeater.blend'),use_scripts=False)
scene=bpy.context.scene;rig=bpy.data.objects['Armature'];bpy.context.view_layer.objects.active=rig
for o in list(bpy.data.objects):
 if o.type in {'LIGHT','CAMERA'} or o.name in ['Plane','MHJaw']:
  bpy.data.objects.remove(o,do_unlink=True)
def material(name,color_img,normal_img=None,alpha=False,ao=None):
 m=bpy.data.materials[name];m.use_nodes=True;t=m.node_tree;bs=t.nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.85
 tex=t.nodes.new('ShaderNodeTexImage');tex.image=bpy.data.images[color_img];tex.interpolation='Linear'
 if ao:
  a=t.nodes.new('ShaderNodeTexImage');a.image=bpy.data.images[ao];a.image.colorspace_settings.name='Non-Color'
  mix=t.nodes.new('ShaderNodeMixRGB');mix.blend_type='MULTIPLY';mix.inputs[0].default_value=.6;t.links.new(tex.outputs['Color'],mix.inputs[1]);t.links.new(a.outputs['Color'],mix.inputs[2]);t.links.new(mix.outputs[0],bs.inputs['Base Color'])
 else:t.links.new(tex.outputs['Color'],bs.inputs['Base Color'])
 if alpha:t.links.new(tex.outputs['Alpha'],bs.inputs['Alpha'])
 if normal_img:
  normal=t.nodes.new('ShaderNodeTexImage');normal.image=bpy.data.images[normal_img];normal.image.colorspace_settings.name='Non-Color';normal.interpolation='Linear';nm=t.nodes.new('ShaderNodeNormalMap');nm.inputs['Strength'].default_value=.85;t.links.new(normal.outputs['Color'],nm.inputs['Color']);t.links.new(nm.outputs['Normal'],bs.inputs['Normal'])
material('MmudeaterSkin.001','caucasian-male-young.png.001','Normal')
material('MmudeaterShortsleeveMat','shirt','shirt-normal.png',ao='shirt-AO.png')
material('Bags','Bags','Bags-normal.png',ao='Bags-AO.png')
material('Hair','hair-color.png.001',alpha=True)
for n in ['Body','Eyes','Hair','Cloth1','Cloth2']:
 o=bpy.data.objects[n]
 for p in o.data.polygons:p.use_smooth=True
 if n=='Body':
  sub=o.modifiers.new('Smooth source face','SUBSURF');sub.levels=1;sub.render_levels=1
cam=bpy.data.objects.new('Sprite camera',bpy.data.cameras.new('Sprite camera'));scene.collection.objects.link(cam);cam.location=(0,-52,21.5);target=Vector((0,.8,8.8));cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=21.0;scene.camera=cam
def light(name,loc,energy,color,size):
 o=bpy.data.objects.new(name,bpy.data.lights.new(name,'AREA'));scene.collection.objects.link(o);o.location=loc;o.data.energy=energy;o.data.color=color;o.data.shape='DISK';o.data.size=size;o.rotation_euler=(Vector((0,.8,9))-o.location).to_track_quat('-Z','Y').to_euler()
light('Warm lantern key',(-15,-28,32),12500,(1,.74,.50),7)
light('Cool sea fill',(17,-11,20),4000,(.49,.69,1),10)
light('Gold rim',(-4,22,28),9000,(1,.78,.51),10)
world=bpy.data.worlds.new('Cool dusk ambient');world.use_nodes=True;world.node_tree.nodes['Background'].inputs[0].default_value=(.17,.21,.28,1);world.node_tree.nodes['Background'].inputs[1].default_value=.38;scene.world=world
scene.render.engine='CYCLES';scene.cycles.samples=64;scene.cycles.use_denoising=False;scene.cycles.use_adaptive_sampling=False;scene.cycles.seed=12;scene.cycles.use_animated_seed=False
scene.render.resolution_x=162;scene.render.resolution_y=180;scene.render.resolution_percentage=100;scene.render.film_transparent=True;scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGBA'
scene.render.filter_size=.4;scene.render.threads_mode='FIXED';scene.render.threads=4;scene.view_settings.view_transform='Standard';scene.view_settings.look='None';scene.view_settings.exposure=.15
rig.animation_data.action=bpy.data.actions['Stand'];scene.frame_set(0)
from bpy_extras.object_utils import world_to_camera_view
anchor=world_to_camera_view(scene,cam,Vector((0,.8,0)));print('ANCHOR',anchor.x*162,(1-anchor.y)*180)
bpy.ops.wm.save_as_mainfile(filepath=str(root/'output'/'Mudeater-Original-Clothes.blend'),compress=True)
dirs=['down','down_right','right','up_right','up','up_left','left','down_left'];pivot=Vector((0,.8,0))
for d,name in enumerate(dirs):
 angle=d*math.pi/4;rig.rotation_euler.z=angle;rig.location=pivot-Matrix.Rotation(angle,3,'Z')@pivot
 for f in range(13):
  rig.animation_data.action=bpy.data.actions['Stand' if f==0 else 'Walk.Male.L'];scene.frame_set(0 if f==0 else (f-1)*4)
  scene.render.filepath=str(root/'renders'/f'{name}_{f:02d}.png');bpy.ops.render.render(write_still=True)
