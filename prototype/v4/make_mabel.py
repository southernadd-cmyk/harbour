"""Mabel in the room's own colours. Usage: ink_mabel.py <render> <out>"""
import sys
import numpy as np
from PIL import Image,ImageFilter
im=Image.open(sys.argv[1]).convert('RGBA');h=im.height//3;W,H=im.width//4,h//4
band=lambda k:im.crop((0,k*h,im.width,(k+1)*h))
lit=band(0).convert('RGBa').resize((W,H),Image.BOX).convert('RGBA');a=np.asarray(lit.getchannel('A'))>=128
d=np.asarray(band(1).convert('L').resize((W,H),Image.NEAREST)).astype(float);c=np.asarray(band(2).convert('RGBa').resize((W,H),Image.BOX).convert('RGB')).astype(float)
l=np.asarray(lit.convert('RGB').convert('L').filter(ImageFilter.UnsharpMask(radius=2,percent=130,threshold=2))).astype(float)
R,G,B=c[...,0],c[...,1],c[...,2];L=c@np.array([.3,.59,.11]);y=np.mgrid[:H,:W][0]
skin=(R-B>28)&(L>95);scarf=(R-G>32)&~skin;hair=~skin&~scarf&(L<72)&(R>=B-2)&(y<H*.42);knit=~(skin|scarf|hair)
RAMPS=[(skin,[(92,49,48),(142,82,68),(186,118,92),(220,163,124),(243,204,160)]),(scarf,[(20,36,38),(30,56,54),(46,82,72),(74,114,92)]),
 (hair,[(33,15,22),(58,24,27),(88,37,31),(122,54,36),(160,80,46)]),(knit,[(56,38,42),(90,62,55),(126,92,72),(162,125,92),(194,159,117),(222,193,149)])]
out=np.zeros(a.shape+(3,))
for on,ramp in RAMPS:
    on=on&a
    if on.any():
        lo,hi=np.percentile(l[on],[4,97]);t=np.clip((l-lo)/max(1,hi-lo),0,.999);out[on]=np.array(ramp,float)[(t*len(ramp)).astype(int)][on]
spec=a&(y<H*.42)&~hair&(L<105)&~scarf&~knit;out[spec]=(58,28,30)
ink=np.zeros_like(a);edge=np.zeros_like(a)
for dy,dx in((0,1),(0,-1),(1,0),(-1,0)):
    nb=np.roll(a,(dy,dx),(0,1));nd=np.roll(d,(dy,dx),(0,1));ink|=a&nb&(nd-d>9);edge|=nb&~a
ink[-1]=ink[0]=edge[0]=edge[-1]=False
out[ink]=out[ink]*.3+np.array([14,8,13]);out[edge]=(12,9,17);a=a|edge
z=Image.fromarray(np.dstack([out,a*255]).astype('uint8'));z.save(sys.argv[2],optimize=True);print(z.size,z.getbbox())
