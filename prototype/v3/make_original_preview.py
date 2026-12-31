from pathlib import Path
from PIL import Image,ImageDraw
import numpy as np, json
from scipy.ndimage import binary_dilation,maximum_filter
root=Path.cwd();out=root/'output';W,H=162,180;anchor=(81,163)
dirs=['down','down_right','right','up_right','up','up_left','left','down_left']
# Apply the same pixel-art conversion as the redesigned Edwin, to compare the clothes fairly.
def prep(img):
 a=np.array(img.convert('RGBA'),dtype=np.uint8);mask=a[:,:,3]>=128
 rgb=a[:,:,:3].astype(float)/255;lum=.2126*rgb[:,:,0]+.7152*rgb[:,:,1]+.0722*rgb[:,:,2]
 covered=np.where(mask,lum,-1.);localmax=maximum_filter(covered,size=3);edge=np.maximum(0,localmax-lum);darken=np.clip(edge*1.15,0,.24)
 col=np.clip((rgb-.45)*1.28+.45,0,1);col=np.clip(lum[:,:,None]+(col-lum[:,:,None])*1.12,0,1);col=np.clip(col*(1-darken[:,:,None]),0,1);col[:,:,0]=np.clip(col[:,:,0]+.016*mask,0,1)
 rgb=(col*255).round().astype('uint8');outline=binary_dilation(mask,structure=np.array([[0,1,0],[1,1,1],[0,1,0]]))&~mask
 return rgb,mask,outline
prepared=[prep(Image.open(f'renders/{dr}_{j:02}.png')) for dr in dirs for j in range(13)]
pixels=np.concatenate([rgb[m] for rgb,m,_ in prepared]);palim=Image.fromarray(pixels.reshape((-1,1,3))).quantize(colors=95,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE);pal=Image.new('P',(1,1));pal.putpalette(palim.getpalette())
sprites=[]
for rgb,mask,edge in prepared:
 buf=np.asarray(Image.fromarray(rgb).quantize(palette=pal,dither=Image.Dither.NONE).convert('RGB')).copy();buf[edge]=(40,27,31);a=np.dstack([buf,np.where(mask|edge,255,0).astype('uint8')]);a[~(mask|edge),:3]=0;sprites.append(Image.fromarray(a,'RGBA'))
atlas=Image.new('RGBA',(13*W,8*H))
for i,im in enumerate(sprites):atlas.paste(im,((i%13)*W,(i//13)*H))
atlas.save(out/'Mudeater-Original-Clothes-96colour-Atlas.png',optimize=True)
bg=Image.open(root.parent.parent.parent/'harbour-playtest/assets/backgrounds/art/R02-Harbour-Office.png').convert('RGBA');y=846;actual_scale=(3.85+(y-775)*.003)*.75
def compose(x,y,d,f):
 b=bg.copy();shadow=Image.new('RGBA',b.size);dr=ImageDraw.Draw(shadow);dr.ellipse((x-20*actual_scale,y-4*actual_scale,x+20*actual_scale,y+4*actual_scale),fill=(15,16,21,80));b.alpha_composite(shadow);im=sprites[d*13+f].resize((round(W*actual_scale),round(H*actual_scale)),Image.Resampling.NEAREST);b.alpha_composite(im,(round(x-anchor[0]*actual_scale),round(y-anchor[1]*actual_scale)));return b
new=compose(880,y,1,0)
new.convert('RGB').save(out/'Mudeater-Original-Clothes-In-Office.png')
old=Image.open(root.parent/'output/Edwin-V3-In-Harbour-Office.png')
comp=Image.new('RGB',(1672,520),'#182633');comp.paste(old.resize((836,470),Image.Resampling.NEAREST),(0,0));comp.paste(new.resize((836,470),Image.Resampling.NEAREST),(836,0));d=ImageDraw.Draw(comp);d.text((418,493),'TAILORED V3',fill='white',anchor='mm');d.text((1254,493),'ORIGINAL CLOTHES · TALLER',fill='white',anchor='mm');comp.save(out/'Mudeater-Clothing-Comparison.png')
frames=[compose(350+900*i/71,y,2,1+i%12).convert('RGB').resize((836,470),Image.Resampling.NEAREST) for i in range(72)]
gp=frames[0].quantize(colors=240,method=Image.Quantize.MEDIANCUT);frames=[f.quantize(palette=gp,dither=Image.Dither.NONE) for f in frames];frames[0].save(out/'Mudeater-Original-Clothes-Walk.gif',save_all=True,append_images=frames[1:],duration=83,loop=0,optimize=True)
sheet=Image.new('RGB',(W*2*4,H*2+35),'#182633');dr=ImageDraw.Draw(sheet)
for j,d in enumerate([0,1,2,4]):
 im=sprites[d*13].resize((W*2,H*2),Image.Resampling.NEAREST);sheet.paste(im,(W*2*j,0),im);dr.text((W*2*j+W,H*2+15),['FRONT','THREE-QUARTER','PROFILE','BACK'][j],fill='#f0cc9d',anchor='mm')
sheet.save(out/'Mudeater-Original-Clothes-Turnaround.png')
print('104 original-clothing poses rendered, atlas',atlas.size)
