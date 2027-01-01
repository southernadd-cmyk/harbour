"""Ink the standing figures in the rooms' own colours. Usage: figures.py <who> <render> <out>"""
import sys
import numpy as np
from PIL import Image,ImageFilter
SKIN=[(66,35,42),(114,63,57),(161,101,81),(205,146,111),(236,188,142)]
BRASS=[(74,37,30),(138,80,38),(206,138,52),(250,206,110)]
SHOE=[(15,11,18),(28,19,27),(48,31,35),(78,50,47)]
NAVY=[(12,13,25),(19,23,40),(28,35,58),(40,50,79),(58,71,105),(88,102,136)]
R,G,B,Y,C,M,W=(1,0,0),(0,1,0),(0,0,1),(1,1,0),(0,1,1),(1,0,1),(1,1,1)
FLANNEL=[(62,54,66),(102,91,99),(146,132,131),(188,173,161),(220,205,182)]
RAMPS={
 'widow':{R:[(40,22,36),(63,35,50),(90,51,65),(119,71,80),(150,96,98),(180,126,120)],B:FLANNEL,Y:[(28,18,28),(54,35,46),(84,57,66)],C:SKIN,
  M:[(34,36,52),(54,58,78),(80,86,106),(112,118,134),(146,150,158)],W:[(112,104,110),(156,148,148),(198,190,182)]},
 'student':{R:[(28,13,24),(50,20,32),(76,29,40),(104,41,48),(134,58,58),(162,82,72)],B:FLANNEL,G:[(38,44,66),(60,70,98),(86,98,128),(112,124,150)],Y:SHOE,C:SKIN,
  W:[(58,33,28),(96,58,39),(140,90,54),(184,130,78),(214,166,106)]},
 'fisherman':{R:[(18,24,34),(29,40,52),(43,58,70),(61,79,88),(86,104,108),(116,132,130)],B:FLANNEL,G:[(66,38,42),(98,54,54),(132,76,68),(160,100,84)],Y:[(40,34,42),(70,60,66),(104,90,90)],C:SKIN,
  M:[(37,17,24),(62,26,31),(91,37,37),(124,54,45)],W:[(92,86,96),(140,133,138),(188,180,174),(222,214,200)]}}
who=sys.argv[1];im=Image.open(sys.argv[2]).convert('RGBA');h=im.height//3;W2,H2=im.width//2,h//2;band=lambda k:im.crop((0,k*h,im.width,(k+1)*h))
lit=band(0).convert('RGBa').resize((W2,H2),Image.BOX).convert('RGBA');a=np.asarray(lit.getchannel('A'))>=128
d=np.asarray(band(1).convert('L').resize((W2,H2),Image.NEAREST)).astype('float32');m=np.asarray(band(2).convert('RGB').resize((W2,H2),Image.NEAREST)).astype('float32')/255
l=np.asarray(lit.convert('RGB').convert('L').filter(ImageFilter.UnsharpMask(radius=2.4,percent=130,threshold=2))).astype('float32')
keys=list(RAMPS[who]);which=np.stack([((m-np.array(k,'float32'))**2).sum(-1) for k in keys]).argmin(0);out=np.zeros(a.shape+(3,),'float32')
for k,key in enumerate(keys):
    on=a&(which==k);ramp=RAMPS[who][key]
    if not on.any():print('unused',key);continue
    lo,hi=np.percentile(l[on],[4,98]);t=np.clip((l-lo)/max(1,hi-lo),0,.999)**(1 if key in(C,W) else 1.2);out[on]=np.array(ramp,'float32')[(t*len(ramp)).astype(int)][on]
ink=np.zeros_like(a);edge=np.zeros_like(a)
for dy,dx in((0,1),(0,-1),(1,0),(-1,0)):
    nb=np.roll(a,(dy,dx),(0,1));nd=np.roll(d,(dy,dx),(0,1));ink|=a&nb&(nd-d>9);edge|=nb&~a
out[ink]=out[ink]*.25+np.array([12,8,15]);out[edge]=(12,9,17);a=a|edge
z=Image.fromarray(np.dstack([out,a*255]).astype('uint8'));z.save(sys.argv[3],optimize=True);print(who,z.size,z.getbbox())
