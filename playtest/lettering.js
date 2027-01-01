/* Speech as part of the picture: an alphabet drawn in pixels for this game, outlined, with no box.
   Every letter is ten rows: eight above the line and two below. Strokes are drawn one pixel wide and thickened sideways. */
(function(root,factory){const api=factory();if(typeof module!=='undefined')module.exports=api;else root.HarbourLettering=api})(globalThis,function(){
'use strict';
const ROWS=10,G={};
const put=(top,text)=>{for(const line of text.trim().split('\n')){const [c,...rows]=line.trim().split(/\s+/);G[c]={w:rows[0].length,rows:[...Array(top).fill(''),...rows]}}};
put(0,`
A .###. #...# #...# #...# ##### #...# #...# #...#
B ####. #...# #...# ####. #...# #...# #...# ####.
C .###. #...# #.... #.... #.... #.... #...# .###.
D ####. #...# #...# #...# #...# #...# #...# ####.
E ##### #.... #.... ####. #.... #.... #.... #####
F ##### #.... #.... ####. #.... #.... #.... #....
G .#### #.... #.... #.... #..## #...# #...# .###.
H #...# #...# #...# ##### #...# #...# #...# #...#
I ### .#. .#. .#. .#. .#. .#. ###
J ..### ....# ....# ....# ....# #...# #...# .###.
K #...# #...# #..#. ###.. #..#. #...# #...# #...#
L #.... #.... #.... #.... #.... #.... #.... #####
M #.....# ##...## #.#.#.# #..#..# #.....# #.....# #.....# #.....#
N #....# ##...# ##...# #.#..# #..#.# #...## #...## #....#
O .###. #...# #...# #...# #...# #...# #...# .###.
P ####. #...# #...# #...# ####. #.... #.... #....
Q .###. #...# #...# #...# #...# #...# #..#. .##.#
R ####. #...# #...# #...# ####. #..#. #...# #...#
S .###. #...# #.... .##.. ...#. ....# #...# .###.
T ##### ..#.. ..#.. ..#.. ..#.. ..#.. ..#.. ..#..
U #...# #...# #...# #...# #...# #...# #...# .###.
V #...# #...# #...# #...# #...# .#.#. .#.#. ..#..
W #.....# #.....# #.....# #.....# #..#..# #..#..# #.#.#.# .#...#.
X #...# #...# .#.#. ..#.. ..#.. .#.#. #...# #...#
Y #...# #...# #...# .#.#. ..#.. ..#.. ..#.. ..#..
Z ##### ....# ...#. ..#.. ..#.. .#... #.... #####
b #.... #.... #.##. ##..# #...# #...# #...# ####.
d ....# ....# .##.# #..## #...# #...# #...# .####
f ..## .#.. #### .#.. .#.. .#.. .#.. .#..
h #.... #.... #.##. ##..# #...# #...# #...# #...#
i # . # # # # # #
k #.... #.... #...# #..#. ###.. #..#. #...# #...#
l # # # # # # # #
t .#.. .#.. #### .#.. .#.. .#.. .#.. ..##
0 .###. #...# #...# #...# #...# #...# #...# .###.
1 .#. ##. .#. .#. .#. .#. .#. ###
2 .###. #...# ....# ...#. ..#.. .#... #.... #####
3 .###. #...# ....# ..##. ....# ....# #...# .###.
4 ...#. ..##. .#.#. #..#. ##### ...#. ...#. ...#.
5 ##### #.... #.... ####. ....# ....# #...# .###.
6 .###. #.... #.... ####. #...# #...# #...# .###.
7 ##### ....# ....# ...#. ..#.. ..#.. ..#.. ..#..
8 .###. #...# #...# .###. #...# #...# #...# .###.
9 .###. #...# #...# #...# .#### ....# ....# .###.
! # # # # # . # #
? .###. #...# ....# ...#. ..#.. ..... ..#.. ..#..
' # # #
’ # # #
‘ # # #
" #..# #..# #..#
“ #..# #..# #..#
” #..# #..# #..#
( ..# .#. #.. #.. #.. #.. .#. ..#
) #.. .#. ..# ..# ..# ..# .#. #..
/ ....# ....# ...#. ..#.. ..#.. .#... #.... #....
& .##.. #..#. #..#. .##.. #.#.# #..#. #..#. .##.#
£ ..##. .#..# .#... ####. .#... .#... .#... #####
é ..#.. .#... .###. #...# ##### #.... #...# .###.
`);
put(2,`
a .###. ....# .#### #...# #..## .##.#
c .###. #...# #.... #.... #...# .###.
e .###. #...# ##### #.... #...# .###.
g .##.# #..## #...# #...# .#### ....# #...# .###.
m #.#.##. ##.##.# #..#..# #..#..# #..#..# #..#..#
n #.##. ##..# #...# #...# #...# #...#
o .###. #...# #...# #...# #...# .###.
p #.##. ##..# #...# #...# ####. #.... #.... #....
q .##.# #..## #...# #...# .#### ....# ....# ....#
r #.## ##.. #... #... #... #...
s .#### #.... .##.. ...#. ....# ####.
u #...# #...# #...# #...# #..## .##.#
v #...# #...# #...# .#.#. .#.#. ..#..
w #.....# #.....# #..#..# #..#..# #.#.#.# .#...#.
x #...# .#.#. ..#.. ..#.. .#.#. #...#
y #...# #...# #...# #...# .#### ....# #...# .###.
z ##### ...#. ..#.. .#... #.... #####
j ..# ... ..# ..# ..# ..# #.# .#.
: # # . . # #
; .# .# .. .. .# .# #.
- .... .... ####
– ..... ..... #####
— ....... ....... #######
· . . # #
`);
// A dot for j sits above the small letters.
G.j={w:3,rows:['..#','','..#','..#','..#','..#','..#','..#','#.#','.#.']};
G['.']={w:1,rows:['','','','','','','#','#']};G[',']={w:2,rows:['','','','','','','.#','.#','#.']};
G['…']={w:7,rows:['','','','','','','#..#..#','#..#..#']};G[' ']={w:2,rows:[]};
const glyph=c=>G[c]||G['?'],knows=c=>!!G[c],advance=c=>glyph(c).w+2; // one for the thicker stroke, one between letters
const width=t=>[...t].reduce((n,c)=>n+advance(c),0)-(t?1:0);
/* As few lines as will fit, then as even as they can be made. */
function wrap(text,max){
 const words=text.split(/\s+/).filter(Boolean),fill=limit=>{const out=[];let line='';for(const w of words){const next=line?line+' '+w:w;if(line&&width(next)>limit){out.push(line);line=w}else line=next}if(line)out.push(line);return out};
 const best=fill(max);if(best.length<2)return best;let low=Math.max(...words.map(width)),high=max;while(low<high){const mid=low+high>>1;if(fill(mid).length<=best.length&&Math.max(...fill(mid).map(width))<=max)high=mid;else low=mid+1}return fill(low)}
/* Draws the lines centred on a canvas of its own small pixels; CSS enlarges it by a whole number. Plain is ink on paper, with no outline. */
function draw(canvas,text,colour,max,plain=false){
 const lines=wrap(text,max),W=Math.max(...lines.map(width))+4,LINE=ROWS+2,H=lines.length*LINE+3,on=new Uint8Array(W*H);
 lines.forEach((line,n)=>{let x=2+Math.floor((W-4-width(line))/2);for(const c of line){const g=glyph(c);g.rows.forEach((row,y)=>{for(let i=0;i<row.length;i++)if(row[i]==='#')for(const k of [0,1])on[(2+n*LINE+y)*W+x+i+k]=1});x+=advance(c)}});
 canvas.width=W;canvas.height=H;const g=canvas.getContext('2d'),im=g.createImageData(W,H),near=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&on[y*W+x],rgb=n=>[n>>16,n>>8&255,n&255],ink=rgb(colour);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=(y*W+x)*4;let c=null,a=255;
  if(near(x,y))c=ink;
  else if(!plain){let edge=false;for(let j=-1;j<2&&!edge;j++)for(let i=-1;i<2;i++)if(near(x+i,y+j)){edge=true;break}
   if(edge)c=[14,10,18];else{for(let j=-2;j<3&&!c;j++)for(let i=-2;i<3;i++)if(near(x+i,y+j)){c=[14,10,18];a=200;break}}}
  if(c){im.data[k]=c[0];im.data[k+1]=c[1];im.data[k+2]=c[2];im.data[k+3]=a}}
 g.putImageData(im,0,0);return {W,H,lines}}
return {draw,wrap,width,knows,glyphs:G,ROWS}});
