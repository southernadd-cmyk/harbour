"""Draws puzzle-map.svg, the one-page overview in PUZZLE-MAP.md.
   python design/puzzle_map.py <folder of game pictures P01.png, P02.png ...>   (needs Pillow)
   A puzzle with a picture is drawn as built. Puzzles side by side are open at the same time."""
import base64,io,sys
from html import escape
from pathlib import Path
from PIL import Image
# id: title, what the player works out, what it brings to the puzzle that needs it, where its picture is cropped
P={
 'P01':('The impossible circuit','It printed what Edwin was about to say',None,70),
 'P02':('One pew, dry','The fire must happen. Choose where',None,250),
 'P03':('The bell with no tower','It is underneath',None,230),
 'P04':('Three strangers, one dream','They are using things that are not here','a well in the old street',270),
 'P05':('The orphaned line','The caller is down the well','the same well, in today’s square',60),
 'P06':('The two Kingsports','Only the well is in both towns',None,249),
 'P07':('The light that casts nothing','Put out every light','the arch, and the lamp',40),
 'P08':('The surveyor’s seal','There is only one seal','the seal that turns it',390),
 'P09':('A letter in the wrong hand','Nobody brings the letters','“Bring the engineer”',0),
 'P10':('The wrong side of the door','Do it all in reverse',None,0),
 'P11':('The voice on the line','It knows what will one day be learned','the trick that clears the ward',0),
 'P12':('The street that folds','Go where the footprints came from',None,0),
 'P13':('The family table','Count yourself, and sit down','the way down to the stairs',0),
 'P14':('The place beneath the sea','Which stair comes back up?',None,0),
 'P15':('Clear the ward','Do not ask. Pass round the tea','an empty ward',0),
 'P16':('One place in two times','Make the sign that was always there','both sides, at once',0),
 'P17':('The last message','Obey it, with the least harm',None,0),
 'P18':('The drowned hour','Edwin sends the messages',None,0)}
# Each level: the act it begins, if any, then puzzle and column. None in a puzzle's place carries the one above straight down.
LEVELS=[
 (('Act I','A fault on the line'),[('P01',0),('P02',1),('P03',2)]),
 (None,[('P04',.5),('P05',1.5)]),
 (None,[('P06',1)]),
 (('Act II','What Wren has been told'),[('P07',0),('P08',1),('P09',2)]),
 (None,[('P10',1)]),
 (('Act III','The hour itself'),[('P11',.5),('P12',1.5)]),
 ('chain',[(None,.5),('P13',1.5)]),
 (None,[('P14',1)]),
 (('Act IV','The drowned hour'),[('P15',.5),('P16',1.5)]),
 (None,[('P17',1)]),
 ('chain',[('P18',1)])]
ENDS=[('Seal','Mabel cuts the line'),('Observe','Nobody ever replies'),('Cross','Edwin goes to find Alice')]
W,CW,GAP,X0=1200,344,54,30
GOLD,BLUE,INK,PAPER='#f0c766','#7fa4cf','#14111f','#f4ead6'
def wrap(t,n):
    out=['']
    for w in t.split():
        if len(out[-1])+len(w)+1>n and out[-1]:out.append('')
        out[-1]=(out[-1]+' '+w).strip()
    return out
def main(folder):
    o=[];built=lambda p:bool(p) and (folder/f'{p}.png').exists();mid=lambda c:int(X0+c*(CW+GAP)+CW/2)
    def text(x,y,s,size,fill=PAPER,weight=400,anchor='start'):o.append(f'<text x="{x}" y="{y}" font-size="{size}" fill="{fill}" font-weight="{weight}" text-anchor="{anchor}">{escape(s)}</text>')
    def path(d,gold,head=False):o.append(f'<path d="{d}" fill="none" stroke="{GOLD if gold else BLUE}" stroke-width="5" stroke-linejoin="round"'+(f' marker-end="url(#{"g" if gold else "b"})"' if head else '')+'/>')
    def join(src,dst,top,bus,foot,gold):
        xs=[x for x,_ in src];
        for x,b in src:path(f'M{x} {b+3}V{bus}',gold)
        if min(xs+dst)!=max(xs+dst):path(f'M{min(xs+dst)-2} {bus}H{max(xs+dst)+2}',gold)
        for x in dst:path(f'M{x} {bus}V{foot-10}',gold,True)
    y=92;src=[];gold=True
    for n,(act,row) in enumerate(LEVELS):
        chain=act=='chain';gap=46 if chain else 104 if act else 72
        top=y
        if isinstance(act,tuple):
            text(X0,y+(30 if n else 22),act[0],30,GOLD,700);text(X0+len(act[0])*16+20,y+(30 if n else 22),act[1],25)
        y+=gap if n else 52
        bus=y-36;h=272 if any(built(p) for p,_ in row) else 118;now=[]
        if src:
            if chain:
                for (x,b),(p,c) in zip(src,row):
                    path(f'M{x} {b+3}V{y-10 if p else y+h}',gold,bool(p))
            else:join(src,[mid(c) for _,c in row][-1:] if n==0 else [mid(c) for _,c in row],top,bus,y,gold)
        for i,(p,c) in enumerate(row):
            if not p:now.append((mid(c),y+h-3));continue
            title,idea,brings,crop=P[p];x=mid(c)-CW//2;b=built(p);line=GOLD if b else BLUE;hh=h if b else 118
            o.append(f'<rect x="{x}" y="{y}" width="{CW}" height="{hh}" rx="8" fill="{"#2b2030" if b else "#1e2a3f"}" stroke="{line}" stroke-width="3"/>');ty=y
            if b:
                im=Image.open(folder/f'{p}.png').convert('RGB');ch=round(im.width*140/(CW-6));t=min(crop,im.height-ch);im=im.crop((0,t,im.width,t+ch)).resize(((CW-6)*2,280),Image.LANCZOS)
                buf=io.BytesIO();im.save(buf,'JPEG',quality=72,optimize=True);o.append(f'<image x="{x+3}" y="{y+3}" width="{CW-6}" height="140" href="data:image/jpeg;base64,{base64.b64encode(buf.getvalue()).decode()}"/>');ty=y+142
            o.append(f'<rect x="{x+10}" y="{y-14}" width="58" height="28" rx="6" fill="{line}"/>');text(x+39,y+7,p,19,INK,700,'middle')
            text(x+14,ty+(36 if not b else 30),title,17,PAPER,700);lines=wrap(idea,34)
            for k,l in enumerate(lines):text(x+14,ty+(62 if not b else 56)+k*22,l,16)
            if brings:text(x+14,y+hh-13,'Brings: '+brings,15,line)
            now.append((mid(c),y+hh))
        if n==0:
            for i in range(2):path(f'M{mid(i)+CW//2+3} {y+h//2}H{mid(i+1)-CW//2-11}',True,True)
            now=now[-1:]
        gold=any(built(p) for p,_ in row);src=now;y+=h
    join(src,[mid(c) for c in range(3)],y,y+32,y+68,False);y+=68
    for c,(end,what) in enumerate(ENDS):
        x=mid(c);o.append(f'<rect x="{x-140}" y="{y}" width="280" height="76" rx="38" fill="#4a2b45" stroke="#e2b2cf" stroke-width="3"/>');text(x,y+33,end,21,PAPER,700,'middle');text(x,y+58,what,16,PAPER,400,'middle')
    H=y+76+30
    head=[f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" font-family="Verdana, DejaVu Sans, sans-serif" role="img" aria-labelledby="t d"><title id="t">The Drowned Hour: puzzle map</title><desc id="d">Eighteen puzzles in four acts. Puzzles side by side are open at the same time. The same order is written out below the picture.</desc>',
     '<defs>'+''.join(f'<marker id="{i}" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10z" fill="{c}"/></marker>' for i,c in (('g',GOLD),('b',BLUE)))+'</defs>',
     f'<rect width="{W}" height="{H}" fill="{INK}"/><text x="{X0}" y="56" font-size="36" font-weight="700" fill="{PAPER}">The Drowned Hour</text>']
    for i,(c,t) in enumerate(((GOLD,'Built'),(BLUE,'Planned'))):head.append(f'<rect x="{930+i*120}" y="36" width="22" height="22" rx="4" fill="{c}"/><text x="{960+i*120}" y="54" font-size="19" fill="{PAPER}">{t}</text>')
    (Path(__file__).parent/'puzzle-map.svg').write_text('\n'.join(head+o)+'\n</svg>\n',encoding='utf8',newline='\n')
main(Path(sys.argv[1]))
