/* Real sprite animation and walk-to-object logic, independent of input and rendering. */
(function(root,factory){const api=factory();if(typeof module!=='undefined')module.exports=api;else root.DrownedMovement=api})(globalThis,function(){
'use strict';
const W=1672,H=941;
const rooms={
 1:{name:'Arrival Pier',spawn:[730,855],returnSpawn:[1480,790],bounds:{left:90,right:1570,top:754,bottom:897},scale:y=>2.65+(y-754)*.004,
   objects:[
    {id:'boat',name:'Look at the fishing boat',at:[250,825],rect:[0,205,385,490],face:4,line:'Edwin: A fishing boat. Its captain appears to have sensibly gone indoors.'},
    {id:'harbour',name:'Look across Kingsport',at:[850,795],rect:[545,75,745,530],face:4,line:'Edwin: Kingsport. A town which seems to have been built uphill to discourage visitors.'},
    {id:'office',name:'Use the harbour office door',at:[1510,754],rect:[1480,443,107,258],face:4,to:2}
   ]},
 2:{name:'Harbour Office',spawn:[1510,805],bounds:{left:100,right:1570,top:775,bottom:897},scale:y=>3.85+(y-775)*.003,
   objects:[
    {id:'ledger',name:'Examine the arrival ledger',at:[650,825],rect:[430,461,380,126],face:4,line:'Edwin: A blank line for my arrival. A promising beginning to an administrative career.'},
    {id:'stove',name:'Look at the stove',at:[236,811],rect:[67,417,170,321],face:5,line:'Edwin: The first piece of equipment in Kingsport to be doing precisely what it was designed for.'},
    {id:'chart',name:'Examine the harbour chart',at:[1130,807],rect:[941,112,341,270],face:4,line:'Edwin: The coastline appears remarkably definite. How comforting.'},
    {id:'pier',name:'Use the door to the pier',at:[1510,775],rect:[1435,178,216,568],face:4,to:1}
   ]}
};
function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
function limit(room,x,y){const b=rooms[room].bounds;return [clamp(x,b.left,b.right),clamp(y,b.top,b.bottom)]}
function isFloor(room,x,y){const b=rooms[room].bounds;return x>=b.left&&x<=b.right&&y>=b.top&&y<=b.bottom}
function hit(room,x,y){return rooms[room].objects.find(({rect:[a,b,w,h]})=>x>=a&&x<=a+w&&y>=b&&y<=b+h)}
function facing(dx,dy){return (8+Math.round(Math.atan2(dx,dy)/(Math.PI/4)))%8}
function createPlayer(room,returning=false){
 const [x,y]=returning&&rooms[room].returnSpawn?rooms[room].returnSpawn:rooms[room].spawn;
 return {room,x,y,tx:x,ty:y,face:room===1?2:6,phase:0,moving:false,pending:null}
}
function go(player,x,y,object=null){
 const [tx,ty]=limit(player.room,x,y); const dx=tx-player.x,dy=ty-player.y;
 player.tx=tx;player.ty=ty;player.pending=object;player.moving=Math.hypot(dx,dy)>0.5;
 if(player.moving)player.face=facing(dx,dy);player.phase=0
}
function step(player,dt,reduce=false){
 const dx=player.tx-player.x,dy=player.ty-player.y,d=Math.hypot(dx,dy),speed=rooms[player.room].scale(player.y)*88;
 if(reduce||!player.moving||d<=Math.max(0,dt)*speed+.5){
   player.x=player.tx;player.y=player.ty;player.phase=0;player.moving=false;
   const action=player.pending;player.pending=null;
   if(action)player.face=action.face??player.face;
   return action||null
 }
 player.x+=dx/d*speed*dt;player.y+=dy/d*speed*dt;player.phase+=dt*10;
 return null
}
function frame(p){return {f:p.moving?1+Math.floor(p.phase)%8:0,d:p.face,scale:rooms[p.room].scale(p.y)}}
return {W,H,rooms,limit,isFloor,hit,facing,createPlayer,go,step,frame}
});
