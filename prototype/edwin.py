import bpy, math, os, sys
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
from math import sin,cos,pi,sqrt,atan2,acos
from pathlib import Path
ROOT=Path(os.getcwd())
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
# Source 3D rig: joint empties with rigidly skinned stylised mesh parts. Units in metres.
def srgb_to_lin(x):return x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4
def mat(name,hexv):
 rgb=[int(hexv[i:i+2],16)/255 for i in (0,2,4)]
 m=bpy.data.materials.new(name); m.diffuse_color=(*[srgb_to_lin(x) for x in rgb],1)
 m.use_nodes=True
 bs=m.node_tree.nodes.get('Principled BSDF');bs.inputs['Base Color'].default_value=m.diffuse_color;bs.inputs['Roughness'].default_value=.88
 return m
coat=mat('Tobacco wool topcoat','A0774F');coat_dark=mat('Topcoat lapels','51382C');coat_light=mat('Tweed seam','C39B6C')
pants=mat('Charcoal slate trousers','486174');pants_dark=mat('Trousers creases','313B3E')
skin=mat('Warm ivory skin','E0AE87');skin_dark=mat('Facial detail','9C6049');hair=mat('Chestnut hair and moustache','31221D')
shoes=mat('Oxblood shoes','50362E');soles=mat('Leather soles','292E2C')
hat=mat('Dark taupe felt hat','70583D');hatband=mat('Charcoal hat band','3B392F')
shirt=mat('Cream linen','E8D6AA');tie=mat('Burgundy tie','A53D32');vest=mat('Waistcoat','576468');bags=mat('Leather satchel','795437');bagstrap=mat('Dark satchel strap','46362C');brass=mat('Brass fastenings','C09C57');eye=mat('Eyes','302B27')
def empty(name,pos,parent=None):
 o=bpy.data.objects.new(name,None);scene.collection.objects.link(o);o.parent=parent;o.location=pos;o.empty_display_size=.07;return o
root=empty('EDWIN_FINCH_ROOT',(0,0,0)); body=empty('Hips_body_bob',(0,0,.88),root)
def assign(o,name,loc,parent,material):
 o.name=name;o.parent=parent;o.location=loc
 if material:o.data.materials.append(material)
 return o
def cube(name,loc,dim,parent,m,bevel=.012,rot=None):
 bpy.ops.mesh.primitive_cube_add(size=1)
 o=bpy.context.object;o.dimensions=dim;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 assign(o,name,loc,parent,m)
 if bevel: mod=o.modifiers.new('Soft tailored edges','BEVEL');mod.width=bevel;mod.segments=1;mod=o.modifiers.new('Weighted normals','WEIGHTED_NORMAL')
 if rot:o.rotation_euler=rot
 return o
def ellipsoid(name,loc,scale,parent,m,rot=None):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=12,ring_count=8,radius=1)
 o=bpy.context.object;assign(o,name,loc,parent,m);o.scale=scale
 if rot:o.rotation_euler=rot
 return o
def loft(name,loc,rings,parent,m,n=8):
 # rings bottom to top: (z, half-x, half-y, offset-y)
 v=[];faces=[]
 for z,rx,ry,cy in rings:
  for i in range(n):
   t=(i+.5)*2*pi/n;v.append((rx*cos(t),cy+ry*sin(t),z))
 faces.append(tuple(reversed(range(n))))
 for j in range(len(rings)-1):
  for i in range(n):faces.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
 faces.append(tuple(range((len(rings)-1)*n,len(rings)*n)))
 me=bpy.data.meshes.new(name);me.from_pydata(v,[],faces);me.update()
 o=bpy.data.objects.new(name,me);scene.collection.objects.link(o);return assign(o,name,loc,parent,m)
def panel(name,points,parent,m):
 me=bpy.data.meshes.new(name);me.from_pydata(points,[],[tuple(range(len(points)))]);me.update()
 o=bpy.data.objects.new(name,me);scene.collection.objects.link(o);return assign(o,name,(0,0,0),parent,m)
# The body is centred at hip height; all coordinates below relative to it.
torso=empty('Torso',(0,0,0),body)
loft('Tailored wool coat',(0,0,0),[(-.13,.215,.14,.013),(.04,.20,.14,.01),(.25,.166,.13,.005),(.45,.259,.145,0),(.52,.242,.133,0),(.57,.15,.10,0)],torso,coat,n=12)
loft('Charcoal hips',(0,0,0),[(-.10,.165,.119,0),(.05,.172,.13,0),(.10,.15,.10,0)],torso,pants)
# shirt and vest front. Two angular lapels, a tiny tie and buttons at native sprite resolution.
panel('Waistcoat front',[(-.12,-.147,.16),(.12,-.147,.16),(.105,-.149,.49),(-.105,-.149,.49)],torso,vest)
panel('Shirt triangle',[(-.086,-.157,.53),(.086,-.157,.53),(0,-.159,.31)],torso,shirt)
panel('Tie',[(-.022,-.164,.49),(.022,-.164,.49),(.035,-.164,.34),(0,-.169,.29),(-.035,-.164,.34)],torso,tie)
panel('Left lapel',[(-.19,-.152,.51),(-.079,-.16,.54),(-.017,-.157,.28),(-.118,-.157,.36)],torso,coat_dark)
panel('Right lapel',[(.19,-.152,.51),(.079,-.16,.54),(.017,-.157,.28),(.118,-.157,.36)],torso,coat_dark)
for z in (.15,.04,-.04):ellipsoid('Coat button',(0,-.148,z),(.017,.013,.017),torso,brass)
# Sculpted lower coat skirts, rear vent and angular fabric folds.
for sign in (-1,1):
 panel('Flared front skirt',[(sign*.025,-.144,.04),(sign*.205,-.10,.04),(sign*.227,-.103,-.215),(sign*.085,-.155,-.245),(sign*.024,-.148,-.17)],torso,coat)
 panel('Skirt side',[(sign*.205,-.10,.04),(sign*.217,.105,.035),(sign*.23,.108,-.212),(sign*.227,-.103,-.215)],torso,coat)
 panel('Rear skirt',[(sign*.03,.135,.04),(sign*.217,.105,.035),(sign*.23,.108,-.212),(sign*.04,.155,-.24)],torso,coat_dark if sign<0 else coat)
 panel('Coat fold highlight',[(sign*.18,-.116,.015),(sign*.19,-.118,-.155),(sign*.17,-.124,-.197)],torso,coat_light)
 panel('Pocket welt',[(sign*.07,-.152,.04),(sign*.174,-.132,.078),(sign*.177,-.131,.049),(sign*.074,-.153,.01)],torso,coat_dark)
 panel('Shoulder seam',[(sign*.165,-.125,.50),(sign*.244,-.096,.46),(sign*.24,-.106,.44),(sign*.168,-.139,.48)],torso,coat_light)
 panel('Turned coat collar',[(sign*.065,-.105,.55),(sign*.155,-.04,.57),(sign*.175,-.112,.50),(sign*.085,-.16,.54)],torso,coat_dark)
# Satchel and diagonal strap stand out as a working engineer.
cube('Satchel',(-.25,.065,.02),(.25,.23,.29),torso,bags,.025)
cube('Satchel flap',(-.25,-.064,.085),(.225,.035,.15),torso,bagstrap,.01)
cube('Satchel clasp',(-.25,-.09,.048),(.055,.025,.045),torso,brass,.006)
panel('Diagonal strap',[(.17,-.163,.48),(.205,-.16,.51),(-.20,-.17,-.03),(-.24,-.155,-.012)],torso,bagstrap)
# Head silhouette. Front is -Y.
neck=loft('Neck',(0,0,.54),[(0,.068,.064,0),(.105,.071,.066,0)],torso,skin)
head=empty('Head',(0,0,.72),torso)
# Angular sculpted head, prominent nose, cheek planes and visible brows.
loft('Face planes',(0,-.016,0),[(-.168,.065,.075,-.027),(-.127,.105,.10,-.018),(-.041,.143,.123,-.012),(.052,.148,.116,0),(.124,.121,.091,.012),(.164,.075,.064,.018)],head,skin,n=12)
ellipsoid('Back and side hair',(0,.051,.051),(.146,.107,.137),head,hair)
for sign in (-1,1):
 ellipsoid('Ear',(sign*.145,-.008,-.022),(.028,.025,.049),head,skin)
 ellipsoid('Sideburn',(sign*.132,-.055,.007),(.022,.023,.066),head,hair)
 ellipsoid('Cheek plane',(sign*.089,-.115,-.043),(.053,.029,.045),head,skin_dark)
 ellipsoid('Upper cheek highlight',(sign*.083,-.134,-.022),(.035,.012,.018),head,skin)
# A long nose with a pronounced bridge; eyes sit outside the face mesh.
loft('Nose bridge',(0,-.133,0),[(-.053,.038,.040,-.021),(-.02,.029,.044,-.027),(.053,.017,.016,.0)],head,skin,n=8)
ellipsoid('Nose tip',(0,-.19,-.037),(.037,.029,.024),head,skin)
ellipsoid('Nose shadow',(0,-.172,-.052),(.036,.022,.010),head,skin_dark)
for sign in (-1,1):
 x=sign*.059
 ellipsoid('Eye socket',(x,-.131,.028),(.037,.024,.026),head,skin_dark)
 ellipsoid('Eye white',(x,-.152,.031),(.027,.010,.014),head,shirt)
 ellipsoid('Pupil',(x+sign*-.004,-.163,.03),(.013,.006,.014),head,eye)
 cube('Brows',(x,-.148,.059),(.075,.020,.020),head,hair,.004,rot=(0,sign*.10,0))
 ellipsoid('Moustache wing',(sign*.028,-.157,-.076),(.045,.018,.018),head,hair,rot=(0,sign*.18,0))
 ellipsoid('Mouth line',(sign*.014,-.139,-.104),(.024,.009,.006),head,skin_dark)
ellipsoid('Chin',(0,-.111,-.137),(.061,.031,.024),head,skin)
# Felt hat with broad brim and distinguishable creased crown.
loft('Fedora brim',(0,0,.128),[(-.014,.23,.198,0),(0,.24,.208,0),(.022,.216,.191,0)],head,hat,n=12)
loft('Fedora crown',(0,0,.148),[(0,.145,.128,0),(.078,.135,.118,.005),(.16,.108,.091,.012)],head,hat,n=10)
loft('Fedora band',(0,0,.151),[(0,.15,.132,0),(.029,.149,.13,0)],head,hatband,n=12)
cube('Hat crease',(0,.008,.307),(.13,.043,.018),head,hatband,.006)
# Hierarchical joint rig (rigid mesh objects rather than imported asset)
arms=[]
for sign in [-1,1]:
 shoulder=empty(('L' if sign<0 else 'R')+'_shoulder',(sign*.209,.003,.45),torso)
 loft('Coat upper sleeve',(0,0,0),[(-.30,.068,.071,0),(-.08,.087,.087,0),(.025,.091,.085,0)],shoulder,coat)
 elbow=empty(('L' if sign<0 else 'R')+'_elbow',(0,0,-.30),shoulder)
 loft('Coat forearm',(0,0,0),[(-.246,.057,.060,0),(-.04,.071,.069,0),(.013,.073,.071,0)],elbow,coat)
 panel('Sleeve seam',[(-.03,-.061,-.03),(-.02,-.052,-.225),(-.013,-.055,-.228)],elbow,coat_light)
 cube('Cuff strap',(0,-.03,-.215),(.12,.07,.044),elbow,coat_dark,.007)
 cube('Linen cuff',(0,0,-.255),(.11,.107,.047),elbow,shirt,.008)
 ellipsoid('Hand',(0,-.002,-.305),(.05,.039,.062),elbow,skin)
 ellipsoid('Thumb',(sign*-.04,-.025,-.302),(.023,.023,.036),elbow,skin_dark)
 shoulder.rotation_euler.y=sign*-.09
 arms.append((sign,shoulder,elbow))
legs=[]
for sign in [-1,1]:
 hip=empty(('L' if sign<0 else 'R')+'_hip',(sign*.105,0,-.045),body)
 loft('Trouser upper leg',(0,0,0),[(-.388,.078,.077,0),(-.07,.098,.098,0),(.025,.10,.098,0)],hip,pants)
 knee=empty(('L' if sign<0 else 'R')+'_knee',(0,0,-.39),hip)
 loft('Trouser lower leg',(0,0,0),[(-.37,.055,.064,0),(-.07,.077,.079,0),(.018,.079,.078,0)],knee,pants)
 foot=empty(('L' if sign<0 else 'R')+'_ankle',(0,0,-.37),knee)
 cube('Polished shoe',(0,-.072,-.024),(.119,.245,.107),foot,shoes,.018)
 panel('Trouser crease',[(-.014,-.076,-.02),(.002,-.067,-.342),(.014,-.066,-.34)],knee,pants_dark)
 cube('Shoe sole',(0,-.074,-.080),(.12,.244,.023),foot,soles,.004)
 legs.append((sign,hip,knee,foot))
# A true two-segment IK walk. The walk is in place; foot target travels back while planted.
L1,L2=.39,.37
def pose(t,idle=False):
 phase=2*pi*t
 body.location.z=.893 if idle else .851+.006*cos(2*phase)
 torso.rotation_euler=(.045 if not idle else 0,0,0)
 head.rotation_euler=(0,.012*sin(phase),-.027*sin(phase))
 for sign,hip,knee,foot in legs:
  q=(t+(0 if sign<0 else .5))%1
  if idle: y=0; lift=0
  elif q<.57: y=-.23+.46*q/.57;lift=0
  else:
   u=(q-.57)/.43;y=.23-.46*u;lift=.095*sin(pi*u)
  z=.091+lift; dy=y;dz=z-(body.location.z+hip.location.z)
  d=sqrt(dy*dy+dz*dz);d=min(d,L1+L2-.001)
  theta=atan2(dy,-dz);c=max(-1,min(1,(L1*L1+d*d-L2*L2)/(2*L1*d)))
  a=theta-acos(c)
  ky=L1*sin(a);kz=-L1*cos(a)
  lower=atan2(dy-ky,-(dz-kz))
  hip.rotation_euler=(a,0,0);knee.rotation_euler=(lower-a,0,0);foot.rotation_euler=(-lower,0,0)
 for sign,sh,el in arms:
  sh.rotation_euler.x=(0.04 if idle else (sign*.47*cos(phase)+.045))
  el.rotation_euler.x=(-.17 if idle else -.25-.15*max(0,sign*cos(phase)))
  sh.rotation_euler.y=sign*-.095
def keyframe(frame,t,idle=False):
 pose(t,idle)
 body.keyframe_insert('location',frame=frame);torso.keyframe_insert('rotation_euler',frame=frame);head.keyframe_insert('rotation_euler',frame=frame)
 for sh in arms:
  for joint in sh[1:]:joint.keyframe_insert('rotation_euler',frame=frame)
 for lg in legs:
  for joint in lg[1:]:joint.keyframe_insert('rotation_euler',frame=frame)
keyframe(0,0,True)
for i in range(9):keyframe(i+1,i/8)
scene.frame_start=1;scene.frame_end=9;scene.render.fps=12
# Orthodox camera projects feet to a stable anchor, no perspective changes.
bpy.ops.object.camera_add(location=(0,-6,2.73))
camera=bpy.context.object;camera.name='Orthographic sprite camera';target=Vector((0,0,.96));camera.rotation_euler=(target-camera.location).to_track_quat('-Z','Y').to_euler();camera.data.type='ORTHO';camera.data.ortho_scale=2.5;scene.camera=camera
def light(name,pos,power,color,size):
 bpy.ops.object.light_add(type='AREA',location=pos)
 o=bpy.context.object;o.name=name;o.data.energy=power;o.data.color=color;o.data.shape='DISK';o.data.size=size;o.rotation_euler=(Vector((0,0,.9))-o.location).to_track_quat('-Z','Y').to_euler()
light('Amber key',(-3,-4,5),390,(1,.79,.56),2.5)
light('Blue harbour fill',(3,-2,3),200,(.61,.77,1),3)
light('Warm rim',(2,3,4),330,(1,.82,.61),2.5)
world=bpy.data.worlds.new('Low ambient');scene.world=world;world.use_nodes=True;world.node_tree.nodes['Background'].inputs[0].default_value=(.19,.23,.26,1);world.node_tree.nodes['Background'].inputs[1].default_value=.33
scene.render.engine='CYCLES';scene.cycles.samples=64;scene.cycles.use_denoising=False;scene.cycles.use_adaptive_sampling=False
scene.render.resolution_x=108;scene.render.resolution_y=120;scene.render.resolution_percentage=100
scene.render.film_transparent=True;scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGBA'
scene.view_settings.view_transform='Standard';scene.view_settings.look='None';scene.view_settings.exposure=-.15
scene.render.threads_mode='FIXED';scene.render.threads=4
scene.frame_set(0)
bpy.context.view_layer.update()
v=world_to_camera_view(scene,camera,Vector((0,0,0)))
print('SPRITE_ANCHOR',v.x*108,(1-v.y)*120,flush=True)
scene.render.filepath=str(ROOT/'renders'/'front-idle.png')
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'output'/'Edwin-Finch-Rig.blend'))
bpy.ops.render.render(write_still=True)
