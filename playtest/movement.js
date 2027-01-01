/* Room staging: native 1672×941 coordinates, independently calibrated sprite sizes. */
(function(root,factory){const api=factory();if(typeof module!=='undefined')module.exports=api;else root.DrownedMovement=api})(globalThis,function(){
'use strict';
const W=1672,H=941,SPRITE={w:208,h:360,ax:104,ay:326,size:.5,walk:12};
function scale(y,farY,nearY,far,near){const t=Math.max(0,Math.min(1,(y-farY)/(nearY-farY)));return far+(near-far)*t}
const obj=(id,name,at,rect,verbs=['look'],face=4)=>({id,name,at,rect,verbs,face});
const exit=(id,name,at,rect,to,face=4)=>({...obj(id,name,at,rect,['walk'],face),to});
// Each spawn/entry is [foot x, foot y, inward atlas direction]; 2=east, 6=west, 7=southwest.
const rooms={
 1:{name:'Arrival Pier',file:'R01-Arrival-Pier.png',spawn:[730,855,2],entries:{2:[1510,790,7],5:[1510,855,6]},bounds:{left:90,right:1570,top:720,bottom:900},calibration:{reference:'Harbour office door',height:241,far:1.53,farY:720,near:2.15,nearY:900},objects:[
  obj('boat','Fishing boat',[250,825],[0,205,385,490]),obj('harbour','Kingsport skyline',[850,795],[545,75,745,530]),exit('office','Harbour office door',[1510,720],[1480,443,107,258],2),exit('town','Street to cable office',[1550,875],[1450,790,222,150],5,2)]},
 2:{name:'Harbour Office',file:'R02-Harbour-Office.png',spawn:[1510,805,6],entries:{1:[1510,805,6]},bounds:{left:100,right:1570,top:775,bottom:897},calibration:{reference:'Open exterior doorway',height:535,far:3.40,farY:775,near:3.85,nearY:897},objects:[
  obj('ledger','Arrival ledger',[650,825],[430,461,380,126]),obj('pew','Church pew',[1110,800],[930,580,350,186]),obj('lamp','Desk lamp',[430,820],[336,360,166,176]),obj('stove','Stove',[236,811],[67,417,170,321],['look'],5),obj('chart','Harbour chart',[1130,807],[941,112,341,270]),exit('pier','Door to arrival pier',[1510,775],[1435,178,216,568],1)]},
 3:{name:'Cable Office Counter',file:'R03-Cable-Office-Counter.png',spawn:[210,838,2],entries:{5:[210,838,2],4:[1450,800,7]},bounds:{left:100,right:1575,top:755,bottom:902},calibration:{reference:'Counter height ~260px; adult ~470px at counter',height:260,far:3.24,farY:755,near:3.80,nearY:902},objects:[
  obj('report','Read fault report',[700,790],[649,480,106,34],['look','take']),obj('mabel','Mabel · speak',[820,790],[840,208,304,296],['talk','look'],3),obj('counterregister','Register, printing by itself',[1490,790],[1185,300,228,214],['look'],5),obj('window','Street window',[390,800],[210,20,360,480],['look'],3),exit('bench','Door to exchange bench',[1450,785],[1394,180,217,313],4),exit('street','Street door',[120,790],[0,165,177,604],5,6)]},
 4:{name:'Exchange Test Bench',file:'R04-Exchange-Test-Bench.png',spawn:[150,815,2],entries:{3:[150,815,2]},bounds:{left:95,right:1540,top:777,bottom:902},calibration:{reference:'Left doorway ~640px; desk perspective',height:640,far:3.85,farY:777,near:4.10,nearY:902},objects:[
  obj('card','Maintenance card',[607,815],[545,478,125,38],['look','take']),obj('benchregister','Test bench',[945,815],[738,273,529,245],['test','look']),obj('map','Cable route map',[505,805],[320,80,548,331]),exit('counter','Door to counter',[130,795],[0,100,230,678],3,6)]},
 5:{name:'Cable Cabinet Lane',file:'R05-Cable-Cabinet-Lane.png',spawn:[1470,860,6],entries:{1:[1470,860,6],3:[180,820,2],6:[960,815,0]},bounds:{left:90,right:1565,top:782,bottom:900},calibration:{reference:'Red cable office doorway ~560px',height:560,far:3.55,farY:782,near:3.90,nearY:900},objects:[
  obj('cabinet','Broken line and paper tag',[565,815],[400,309,290,390],['look']),obj('hill','Hospital on Central Hill',[950,825],[900,145,330,425]),exit('steps','Steps up to the hospital',[960,800],[880,575,225,185],6),exit('cable','Cable office red door',[128,800],[30,190,164,576],3,6),exit('return','Street back to arrival pier',[1550,875],[1435,768,237,172],1,2)]},
 6:{name:'Hospital Reception',file:'R06-Hospital-Reception.png',spawn:[210,820,2],entries:{5:[210,820,2],7:[1500,820,6]},bounds:{left:100,right:1570,top:772,bottom:900},calibration:{reference:'Front door leaf ~540px; counter in front of the wall',height:540,far:2.95,farY:772,near:3.35,nearY:900},objects:[
  obj('counter','Reception counter',[905,815],[390,505,650,240]),obj('radiator6','Radiator',[1296,800],[1160,535,280,200],['valve','look']),obj('plan','Plan of the hospital',[1010,795],[905,265,213,172]),obj('clock6','Clock',[985,795],[930,133,110,112]),exit('inward','Green door',[1530,795],[1475,215,190,520],7,3),exit('front','Front door',[160,790],[15,145,265,585],5,5)]},
 7:{name:'Night Exchange',file:'R07-Hospital-Switchboard.png',spawn:[200,850,2],entries:{6:[200,850,2],8:[1480,850,6]},bounds:{left:100,right:1570,top:822,bottom:905},calibration:{reference:'Green door leaf 530px',height:530,far:2.95,farY:822,near:3.25,nearY:905},objects:[
  obj('ruth','Nurse behind the glass',[660,835],[300,170,345,355],['talk','look'],5),obj('board','Night bell board',[1190,835],[805,275,455,265],['pull','look']),obj('desk7','Switchboard desk',[1290,832],[645,545,715,255],['look'],5),obj('radiator7','Radiator',[330,832],[338,572,265,210],['valve','look'],3),exit('ward','Arch to the ward',[1540,828],[1425,115,247,665],8,3),exit('reception','Green door',[165,828],[20,210,250,570],6,5)]},
 8:{name:'Ward Corridor',file:'R08-Ward-Corridor.png',spawn:[210,820,2],entries:{7:[210,820,2]},bounds:{left:100,right:1490,top:768,bottom:900},calibration:{reference:'Open green door ~435px',height:435,far:2.75,farY:768,near:3.10,nearY:900},objects:[
  obj('widow','Widow, asleep',[690,868],[455,455,170,395],['look'],6),obj('student','Student, asleep',[985,868],[735,425,190,425],['look'],6),obj('fisherman','Fisherman, asleep',[1115,868],[1180,380,180,470],['look'],2),
  obj('jug','Water jug',[735,812],[652,664,76,104],['take','look'],5),obj('stool','Footstool',[985,790],[922,664,120,78],['take','look']),obj('cord','Bed four’s cord',[1420,785],[1392,228,56,215],['take','look']),obj('ring','Gap in the ring',[1275,893],[1190,600,170,300],['fill','look'],4),
  obj('locker','Bedside locker',[1465,785],[1398,446,76,76],['take','look'],5),obj('bed','Bed four',[1160,785],[1205,452,275,190],['push','look'],3),obj('bedaside','Bed four',[1465,785],[1352,455,126,170],['look'],5),obj('gap','Where the bed stood',[1175,785],[1212,600,150,110],['look'],3),obj('desk8','Night desk',[870,800],[795,390,360,355]),obj('radiator8','Radiator',[595,795],[440,535,310,200],['valve','look']),exit('exchange','Door to the exchange',[190,785],[15,160,355,575],7,5)]}
};
for(const r of Object.values(rooms)){const c=r.calibration;r.scale=y=>scale(y,c.farY,c.nearY,c.far,c.near)}
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
function limit(room,x,y){const b=rooms[room].bounds;return [clamp(x,b.left,b.right),clamp(y,b.top,b.bottom)]}
function isFloor(room,x,y){const b=rooms[room].bounds;return x>=b.left&&x<=b.right&&y>=b.top&&y<=b.bottom}
function hit(room,x,y){return rooms[room].objects.find(({rect:[a,b,w,h]})=>x>=a&&x<=a+w&&y>=b&&y<=b+h)}
function facing(dx,dy){return (8+Math.round(Math.atan2(dx,dy)/(Math.PI/4)))%8}
// Facing is authored per arrival in destination-room coordinates, independently of the departure orientation.
function createPlayer(room,from=0){const [x,y,face]=rooms[room].entries[from]||rooms[room].spawn;return {room,x,y,tx:x,ty:y,face,phase:0,moving:false,pending:null}}
function go(player,x,y,action=null){const [tx,ty]=limit(player.room,x,y);const dx=tx-player.x,dy=ty-player.y;player.tx=tx;player.ty=ty;player.pending=action;player.moving=Math.hypot(dx,dy)>.5;if(player.moving)player.face=facing(dx,dy);player.phase=0}
function step(player,dt,reduce=false){const dx=player.tx-player.x,dy=player.ty-player.y,d=Math.hypot(dx,dy),speed=rooms[player.room].scale(player.y)*100;
 if(reduce||!player.moving||d<=Math.max(0,dt)*speed+.5){player.x=player.tx;player.y=player.ty;player.phase=0;player.moving=false;const action=player.pending;player.pending=null;if(action)player.face=action.face??player.face;return action||null}
 player.x+=dx/d*speed*dt;player.y+=dy/d*speed*dt;player.phase+=dt*12;return null}
function frame(p){return {f:p.moving?1+Math.floor(p.phase)%SPRITE.walk:0,d:p.face,scale:rooms[p.room].scale(p.y)}}
return {W,H,SPRITE,rooms,limit,isFloor,hit,facing,createPlayer,go,step,frame}
});
