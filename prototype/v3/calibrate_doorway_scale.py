from PIL import Image, ImageDraw
from pathlib import Path
import json,math
root=Path.cwd();out=root/'output'
atlas=Image.open(out/'Mudeater-Original-Clothes-96colour-Atlas.png').convert('RGBA')
art=root.parent.parent.parent/'harbour-playtest/assets/backgrounds/art'
W,H=162,180;AX,AY=81,163
rooms={
 'R01':{'label':'Arrival Pier','file':'R01-Arrival-Pier.png','reference':'Office door opening','door_height_px':241,'door_baseline_y':720,'reference_scale':1.53,'near_y':900,'near_scale':2.15,'door_position':[1510,720],'foreground_position':[880,846]},
 'R02':{'label':'Harbour Office','file':'R02-Harbour-Office.png','reference':'Open exterior doorway','door_height_px':535,'door_baseline_y':775,'reference_scale':3.40,'near_y':897,'near_scale':3.85,'door_position':[1510,775],'foreground_position':[880,846]}}
for r in rooms.values():r['bg']=Image.open(art/r['file']).convert('RGBA')
def scale_at(room,y):
 d=rooms[room];t=max(0,min(1,(y-d['door_baseline_y'])/(d['near_y']-d['door_baseline_y'])));return d['reference_scale']+(d['near_scale']-d['reference_scale'])*t
def pose(d=1,f=0):return atlas.crop((W*f,H*d,W*(f+1),H*(d+1)))
def scene(room,x,y,d=1,f=0,scale=None):
 b=rooms[room]['bg'].copy();s=scale_at(room,y) if scale is None else scale
 layer=Image.new('RGBA',b.size);dr=ImageDraw.Draw(layer);dr.ellipse((x-20*s,y-4*s,x+20*s,y+4*s),fill=(15,16,21,82));b.alpha_composite(layer)
 im=pose(d,f).resize((round(W*s),round(H*s)),Image.Resampling.NEAREST);b.alpha_composite(im,(round(x-AX*s),round(y-AY*s)));return b.convert('RGB')
def compose_pair(a,b,lab1,lab2,name):
 c=Image.new('RGB',(1672,520),'#182633');c.paste(a.resize((836,470),Image.Resampling.NEAREST),(0,0));c.paste(b.resize((836,470),Image.Resampling.NEAREST),(836,0));d=ImageDraw.Draw(c);d.text((418,493),lab1,fill='white',anchor='mm');d.text((1254,493),lab2,fill='white',anchor='mm');c.save(out/name)
# Beside doorway and slightly in foreground; sprite and door share local floor perspective.
compose_pair(scene('R01',1435,720,1),scene('R02',1410,775,1),'R01 · 241 px doorway · 222 px character','R02 · 535 px doorway · 493 px character','Doorway-Scale-Two-Rooms.png')
old_scale=(3.85+(846-775)*.003)*.75
compose_pair(scene('R02',880,846,1,scale=old_scale),scene('R02',880,846,1),'PREVIOUS SCALE','CALIBRATED OFFICE SCALE','Office-Scale-Before-After.png')
frames=[scene('R02',350+900*i/71,846,2,1+i%12).resize((836,470),Image.Resampling.NEAREST) for i in range(72)]
pal=frames[0].quantize(colors=240,method=Image.Quantize.MEDIANCUT);frames=[f.quantize(palette=pal,dither=Image.Dither.NONE) for f in frames];frames[0].save(out/'Mudeater-Calibrated-Office-Walk.gif',save_all=True,append_images=frames[1:],duration=83,loop=0,optimize=True)
for r in rooms.values():del r['bg']
(out/'room-scale-calibration.json').write_text(json.dumps({'sprite':'Mudeater original clothes','cell':[W,H],'anchor':[AX,AY],'room_scales':rooms},indent=2))
for k,v in rooms.items():
 h=pose().getbbox()[3]-pose().getbbox()[1]; print(k,'door px',v['door_height_px'],'sprite visible px',round(h*v['reference_scale']),'ratio',round(h*v['reference_scale']/v['door_height_px'],2))
