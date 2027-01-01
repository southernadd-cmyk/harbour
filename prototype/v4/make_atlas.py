import sys
from PIL import Image,ImageEnhance
i=Image.open('full.png').convert('RGBA');K=4
# Average each 4x4 block, harden the edge, then share 96 colours across the sheet.
p=i.convert('RGBa').resize((i.width//K,i.height//K),Image.BOX).convert('RGBA')
a=p.getchannel('A').point(lambda v:255 if v>=120 else 0);rgb=ImageEnhance.Contrast(ImageEnhance.Brightness(p.convert('RGB')).enhance(1.12)).enhance(1.08)
bg=Image.new('RGB',p.size,(40,32,30));bg.paste(rgb,mask=a);q=bg.quantize(96,method=Image.MAXCOVERAGE,kmeans=4,dither=0).convert('RGB');q.putalpha(a);q=q.copy();z=Image.new('RGBA',q.size,(0,0,0,0));z.paste(q,mask=a);z.save('atlas.png',optimize=True);print(z.size)
for d in range(8):
    b=z.crop((0,180*d,162,180*d+180)).getbbox();print(d,b,end=' ')
v=Image.new('RGBA',(162*7,180*4),(70,74,96,255))
for r,d in enumerate((0,2,4,7)):
    for c,f in enumerate((0,1,3,5,7,9,11)):v.alpha_composite(z.crop((162*f,180*d,162*f+162,180*d+180)),(162*c,180*r))
v.convert('RGB').resize((162*7*3//2,180*4*3//2),0).save('atlas-view.png')
