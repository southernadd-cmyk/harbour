from PIL import Image, ImageDraw, ImageFont
from pathlib import Path
import numpy as np,json,math,base64,io
p=Path.cwd();out=p/'output';dirs=['down','down_right','right','up_right','up','up_left','left','down_left'];raw=[Image.open(p/'renders'/f'{d}_{f:02d}.png').convert('RGBA') for d in dirs for f in range(9)]
# A fixed palette for every frame avoids colour shifts; binary alpha gives a clean classic sprite edge.
rgb=np.concatenate([np.asarray(i)[np.asarray(i)[:,:,3]>=128,:3] for i in raw])
sample=Image.fromarray(rgb.reshape((-1,1,3)).astype('uint8')).resize((1,len(rgb)))
palette=sample.quantize(colors=47,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE)
pal=Image.new('P',(1,1));pal.putpalette(palette.getpalette())
frames=[]
for i in raw:
 arr=np.asarray(i).copy()
 q=i.convert('RGB').quantize(palette=pal,dither=Image.Dither.NONE).convert('RGB')
 o=Image.fromarray(np.dstack([np.asarray(q),np.where(arr[:,:,3]>=128,255,0).astype('uint8')]),'RGBA')
 # keep a stable 108x120 bounding canvas, never crop each frame separately.
 # One dark pixel only where an opaque neighbour exists; stabilise the silhouette in the dark room.
 alpha=np.asarray(o)[:,:,3]>0
 from scipy.ndimage import binary_dilation
 edge=binary_dilation(alpha,structure=np.array([[0,1,0],[1,1,1],[0,1,0]])) & ~alpha
 buf=np.asarray(o).copy();buf[edge]=[47,43,34,255]
 o=Image.fromarray(buf,'RGBA')
 frames.append(o)
sheet=Image.new('RGBA',(108*9,120*8))
for idx,img in enumerate(frames):sheet.paste(img,((idx%9)*108,(idx//9)*120))
sheet.save(out/'Edwin-Finch-48colour-Sprite-Sheet.png')
# Separate numbered PNG sequences suitable for AGS import.
for i,d in enumerate(dirs):
 folder=out/'sprites'/d;folder.mkdir(parents=True,exist_ok=True)
 for f in range(9):frames[i*9+f].save(folder/f'{f:02d}.png')
room=Image.open(p/'room-original.png').convert('RGB').resize((320,200),Image.Resampling.LANCZOS)
room=room.quantize(colors=128,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE).convert('RGB')
room.save(out/'Kingsport-Telegraph-Office-320x200.png')
# Montage of front, three-quarter, and side frames at an integer zoom.
mont=Image.new('RGB',(108*9,120*8),(26,37,43));mont.paste(sheet,(0,0),sheet);mont.resize((108*9*2,120*8*2),Image.Resampling.NEAREST).save(p/'sheet-preview.png')
# Real scene composite with stable foot pivot at (54,104).
def compose(x,y,d,f,scale=1.0):
 b=room.convert('RGBA')
 spr=frames[dirs.index(d)*9+f]
 if scale!=1:
  spr=spr.resize((round(108*scale),round(120*scale)),Image.Resampling.NEAREST)
 anchor=(round(54*scale),round(104*scale))
 # subtle dithered contact shadow at the foot position.
 shadow=Image.new('RGBA',b.size);draw=ImageDraw.Draw(shadow)
 draw.ellipse((round(x-15*scale),round(y-3*scale),round(x+15*scale),round(y+2*scale)),fill=(14,19,20,88))
 b.alpha_composite(shadow)
 b.alpha_composite(spr,(round(x-anchor[0]),round(y-anchor[1])))
 return b
# Native 320x200 and integer-scaled static preview.
compose(158,174,'down_right',0,.96).convert('RGB').save(out/'Kingsport-Room-With-Edwin.png')
compose(158,174,'down_right',0,.96).convert('RGB').resize((960,600),Image.Resampling.NEAREST).save(p/'room-preview.png')
# 6s motion study, normal walking speed 55px/s; 12 sprite frames/sec, 24 movement updates/sec.
# Position and direction are independent, actual rig-generated cycle used.
timeline=[]
def hold(x,y,d,dur):
 for j in range(round(dur*24)):timeline.append(compose(x,y,d,0, .85+(y-150)*.004))
def walk(a,b,d,dur):
 for n in range(round(dur*24)):
  t=n/(max(1,round(dur*24)-1)); x=a[0]+(b[0]-a[0])*t;y=a[1]+(b[1]-a[1])*t
  f=1+int(n*10/24)%8;timeline.append(compose(x,y,d,f,.85+(y-150)*.004))
hold(56,176,'right',.45)
walk((56,176),(177,176),'right',3.55)
hold(177,176,'up',.35)
walk((177,176),(224,156),'up_right',1.5)
hold(224,156,'down_left',.35)
walk((224,156),(122,183),'down_left',3.1)
hold(122,183,'down',.65)
# Scale 3x, stable GIF palette - room + character <= 176 + blends.
imgs=[i.convert('RGB').resize((960,600),Image.Resampling.NEAREST) for i in timeline]
# avoid huge GIF by reducing to 12 FPS but retaining movement. No audio.
imgs=imgs[::2]
gpal=imgs[0].quantize(colors=224,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE)
gimgs=[i.quantize(palette=gpal,dither=Image.Dither.NONE) for i in imgs]
gimgs[0].save(out/'Edwin-Walking-Through-Kingsport.gif',save_all=True,append_images=gimgs[1:],duration=83,loop=0,disposal=1,optimize=True)
# Single offline self-contained HTML visual demo. Embedded generated background + pixel sprite sheet.
def enc(path):return 'data:image/png;base64,'+base64.b64encode(Path(path).read_bytes()).decode()
html='''<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>The Drowned Hour | Visual proof</title>
<style>
:root{color-scheme:dark;font-family:Georgia,serif;background:#101a20;color:#eee3c6}*{box-sizing:border-box}body{margin:0;display:grid;place-items:center;min-height:100vh;padding:14px}.wrap{width:min(100%,1020px);border:1px solid #867052;background:#17232a;padding:14px;border-radius:7px;box-shadow:0 16px 60px #000a}.head{display:flex;justify-content:space-between;align-items:flex-end;margin:0 0 12px;gap:12px}h1{font-size:clamp(20px,4vw,34px);letter-spacing:.06em;margin:0;color:#e5c786}small{color:#9cadad}.badge{font:700 .7rem system-ui;color:#d9bd88;letter-spacing:.08em}.stage{display:block;width:100%;height:auto;aspect-ratio:8/5;image-rendering:pixelated;border:2px solid #8c6b46;background:#111}button{border:2px solid #7d7869;background:#21343a;color:#f6e8cc;border-radius:5px;padding:.55em .7em;font:600 15px system-ui;cursor:pointer;min-height:44px}button.sel,button:focus-visible{outline:3px solid #f7d56b;outline-offset:2px;background:#455158;color:white}button:disabled{opacity:.55}.choices{display:grid;grid-template-columns:repeat(4,1fr);gap:7px;margin-top:10px}.controls{display:flex;gap:7px;flex-wrap:wrap;margin-top:8px}#message{padding:10px 0 2px;font-size:clamp(15px,2vw,20px);min-height:3.1em;line-height:1.3}.guide{font:14px system-ui;color:#b9c5c3;margin-top:12px}.tiny{font-size:12px;color:#b6bdba}@media(max-width:560px){.wrap{padding:7px}.choices{grid-template-columns:repeat(2,1fr)}.head{flex-direction:column;align-items:flex-start}.guide{font-size:12px}}@media(prefers-reduced-motion:reduce){*{scroll-behavior:auto}}
</style><main class="wrap"><header class="head"><div><p class="badge">1929 • KINGSPORT</p><h1>THE DROWNED HOUR</h1><small>Visual prototype · telegraph office</small></div><div class="badge">3D RIG → 2D PIXELS</div></header>
<canvas id="stage" class="stage" width="320" height="200" aria-label="Edwin Finch in an atmospheric telegraph office, use the named destinations below to walk."></canvas><div id="message" role="status" aria-live="polite">Edwin: The fault report neglected to mention the atmosphere.</div>
<div class="choices" id="choices"><button data-i="0">Window</button><button data-i="1">Telegraph desk</button><button data-i="2">Filing cabinet</button><button data-i="3">Doorway</button></div>
<div class="controls"><button id="mode">Mode: two switches</button><button id="next">Next</button><button id="choose">Select</button><button id="motion">Motion: full</button><button id="reset">Reset</button></div>
<div class="guide" id="help">Next switch moves; Select switch chooses. Mouse/touch: select a destination or click the floor. No time limit.</div><p class="tiny">Separate visual movement proof. Not yet running the AGS/ScummVM engine; no Hub integration.</p></main>
<script>
const cv=document.getElementById('stage'),ctx=cv.getContext('2d'),room=new Image(),sheet=new Image();room.src="ROOM_SRC";sheet.src="SHEET_SRC";
const items=[{x:62,y:170,name:'Window',line:'Edwin: A harbour, a fog, and a very persuasive case for indoor employment.'},{x:169,y:174,name:'Telegraph desk',line:'Edwin: A perfectly ordinary machine, apart from its habit of ignoring the calendar.'},{x:245,y:153,name:'Filing cabinet',line:'Edwin: Five drawers. I should think there is at least one form for an unexplained phenomenon.'},{x:295,y:170,name:'Doorway',line:'Edwin: A door. How reassuringly conventional.'}];
const buttons=[...document.querySelectorAll('[data-i]')],msg=document.getElementById('message');
let x=55,y=178,tx=x,ty=y,face=2,phase=0,last=0,lastStep=0,moving=false,arrived='',index=0,auto=false,reduce=matchMedia('(prefers-reduced-motion:reduce)').matches,scanTimer=null;
function show(){buttons.forEach((b,i)=>{b.classList.toggle('sel',i===index);b.setAttribute('aria-pressed',String(i===index))})}show();
function next(){index=(index+1)%items.length;show()}
function choose(){go(items[index])}
function go(i){tx=i.x;ty=i.y;arrived=i.line||''; moving=Math.hypot(tx-x,ty-y)>1; if(!moving&&arrived)msg.textContent=arrived;if(moving){let a=Math.atan2(tx-x,ty-y);face=Math.round(a/(Math.PI/4));face=(face+8)%8;msg.textContent='Edwin is walking…'}if(reduce){x=tx;y=ty;moving=false;if(arrived)msg.textContent=arrived;}}
function render(now){let dt=Math.min(.05,(now-last)/1000||0);last=now;
if(moving){const dx=tx-x,dy=ty-y,dist=Math.hypot(dx,dy),speed=34;if(dist<=speed*dt+.5){x=tx;y=ty;moving=false;phase=0;if(arrived)msg.textContent=arrived;}else{x+=dx/dist*speed*dt;y+=dy/dist*speed*dt;phase+=dt*10;}}
if(room.complete&&room.naturalWidth){ctx.imageSmoothingEnabled=false;ctx.drawImage(room,0,0,320,200);
if(sheet.complete&&sheet.naturalWidth){let scale=.85+(y-150)*.004,w=Math.round(108*scale),h=Math.round(120*scale),f=moving?1+(Math.floor(phase)%8):0,ax=Math.round(54*scale),ay=Math.round(104*scale);ctx.fillStyle='rgba(12,18,19,.28)';ctx.beginPath();ctx.ellipse(Math.round(x),Math.round(y),15*scale,2.5*scale,0,0,2*Math.PI);ctx.fill();ctx.drawImage(sheet,108*f,120*face,108,120,Math.round(x-ax),Math.round(y-ay),w,h);}}
requestAnimationFrame(render);}requestAnimationFrame(render);
buttons.forEach((b,i)=>b.addEventListener('click',()=>{index=i;show();choose()}));
document.getElementById('next').onclick=next; document.getElementById('choose').onclick=choose;
function updateMode(){document.getElementById('mode').textContent='Mode: '+(auto?'one switch':'two switches');document.getElementById('help').textContent=auto?'Wait for the highlight, then press your switch to choose. Mouse/touch also works.':'Next switch moves; Select switch chooses. Mouse/touch: select a destination or click the floor. No time limit.';clearInterval(scanTimer);if(auto)scanTimer=setInterval(()=>{if(!moving&&!document.hidden)next()},1800)}
document.getElementById('mode').onclick=()=>{auto=!auto;updateMode()};updateMode();
function syncMotion(){document.getElementById('motion').textContent='Motion: '+(reduce?'reduced':'full')}syncMotion();document.getElementById('motion').onclick=()=>{reduce=!reduce;if(reduce&&moving){x=tx;y=ty;moving=false;phase=0;msg.textContent=arrived||'Edwin is there.'}syncMotion()};
document.getElementById('reset').onclick=()=>{x=tx=55;y=ty=178;moving=false;face=2;phase=0;index=0;show();msg.textContent='Edwin: The fault report neglected to mention the atmosphere.'};
cv.addEventListener('click',e=>{const r=cv.getBoundingClientRect();let sx=(e.clientX-r.left)*320/r.width,sy=(e.clientY-r.top)*200/r.height; if(sy>=148)go({x:Math.max(42,Math.min(300,sx)),y:Math.max(151,Math.min(188,sy)),line:''})});
window.addEventListener('keydown',e=>{if(e.repeat)return;if(e.key===' '||e.key==='Enter'){e.preventDefault();if(e.key===' '&&!auto)next();else choose()}});
window.__proofState=()=>({x,y,tx,ty,face,moving,index,auto,reduce,loaded:room.complete&&sheet.complete&&room.naturalWidth>0&&sheet.naturalWidth>0});
</script></html>'''
html=html.replace('ROOM_SRC',enc(out/'Kingsport-Telegraph-Office-320x200.png')).replace('SHEET_SRC',enc(out/'Edwin-Finch-48colour-Sprite-Sheet.png'))
(out/'The-Drowned-Hour-Visual-Prototype.html').write_text(html)
meta={'frame_size':[108,120],'anchor':[54,104],'palette_colors':48,'directions':dirs,'frames_per_direction':9,'frame_0':'idle','frames_1_to_8':'walk','native_background':[320,200],'scene_scale_multiplier':1.0,'source':'Original model created in Blender 4.3; hierarchical articulated rigid-body rig, bespoke Cycles renders. Original background concept generated with image tool and quantized to 128 colors. No imported model, no game assets reused.','note':'Visual proof only, not AGS or ScummVM runtime.'}
(out/'sprite-metadata.json').write_text(json.dumps(meta,indent=2))
print('Sheet:',sheet.size,'GIF frames:',len(gimgs),'HTML bytes:',len(html))
