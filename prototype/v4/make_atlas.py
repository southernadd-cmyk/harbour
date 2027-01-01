"""Turn the smooth render into pixel art in the rooms' own colours. Usage: ink.py <out> <render> [<render> ...]
Each render holds three bands: lit, depth and material. Every material has a ramp of shades taken from the room and title paintings."""
import sys
import numpy as np
from PIL import Image,ImageFilter
Image.MAX_IMAGE_PIXELS=None
RAMPS={ # material marker: shades from dark to light, and how much of the light range each material uses
 (1,0,0):[(26,18,27),(41,26,32),(59,37,36),(79,50,42),(100,65,49),(128,86,59),(168,117,76)],
 (1,0,.5):[(20,14,22),(33,21,28),(50,31,33),(70,44,39),(94,61,47),(128,86,60)],
 (1,0,1):[(15,10,19),(28,18,25),(48,28,31),(74,43,38)],
 (0,1,0):[(52,19,31),(88,28,36),(124,38,40),(158,56,48)],
 (0,0,1):[(15,14,24),(24,23,36),(35,34,49),(49,49,67),(70,72,92)],
 (1,1,0):[(19,13,21),(42,23,27),(72,37,32),(106,57,42),(148,87,58)],
 (0,1,1):[(66,35,42),(114,63,57),(161,101,81),(205,146,111),(236,188,142)],
 (1,1,1):[(34,20,25),(62,34,29),(94,52,35),(128,74,42),(176,112,60)]}
keys=np.array(list(RAMPS),float)
parts=[]
for f in sys.argv[2:]:
    im=Image.open(f).convert('RGBA');h=im.height//3;W,H=im.width//2,h//2
    lit=im.crop((0,0,im.width,h)).convert('RGBa').resize((W,H),Image.BOX).convert('RGBA')
    d=np.asarray(im.crop((0,h,im.width,2*h)).convert('L').resize((W,H),Image.NEAREST)).astype('float32')
    m=np.asarray(im.crop((0,2*h,im.width,3*h)).convert('RGB').resize((W,H),Image.NEAREST)).astype('float32')/255
    a=np.asarray(lit.getchannel('A'))>=128
    l=np.asarray(lit.convert('RGB').convert('L').filter(ImageFilter.UnsharpMask(radius=2.4,percent=130,threshold=2))).astype('float32')
    parts.append((a,d,m,l))
a,d,m,l=(np.concatenate([p[k] for p in parts]) for k in range(4))
which=np.zeros(a.shape,'uint8');near=np.full(a.shape,9,'float32')
for k,key in enumerate(keys.astype('float32')):
    gap=((m-key)**2).sum(-1);better=gap<near;which[better]=k;near[better]=gap[better]
out=np.zeros(a.shape+(3,),'float32')
for k,ramp in enumerate(RAMPS.values()):
    on=a&(which==k)
    if not on.any():continue
    lo,hi=np.percentile(l[on],[4,98]);t=np.clip((l-lo)/max(1,hi-lo),0,.999)**(1.0 if k==6 else 1.3)
    out[on]=np.array(ramp,float)[(t*len(ramp)).astype(int)][on]
ink=np.zeros_like(a);outline=np.zeros_like(a)
for dy,dx in((0,1),(0,-1),(1,0),(-1,0)):
    nb=np.roll(a,(dy,dx),(0,1));nd=np.roll(d,(dy,dx),(0,1));ink|=a&nb&(nd-d>9);outline|=nb&~a
out[ink]=out[ink]*.25+np.array([12,8,15]);out[outline]=(12,9,17);a=a|outline
z=np.dstack([out,a*255]).astype('uint8');z=Image.fromarray(z);z.save(sys.argv[1],optimize=True);print(z.size,len(z.getcolors(1<<20)),'colours')
