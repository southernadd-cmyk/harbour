const {test}=require('node:test'),a=require('node:assert/strict'),M=require('./movement.js'),S=require('./story.js');
const obj=(room,id)=>M.rooms[room].objects.find(x=>x.id===id);
test('all five rooms are connected and every exit has an explicit return route',()=>{const found=new Set([1]),q=[1];while(q.length){const n=q.shift();for(const o of M.rooms[n].objects.filter(o=>o.to)){a(M.rooms[o.to].objects.some(t=>t.to===n),'return route '+o.id);if(!found.has(o.to)){found.add(o.to);q.push(o.to)}}}a.equal(found.size,5)});
test('every named object has a reachable floor endpoint, rect and per-room calibration',()=>{for(const [n,r] of Object.entries(M.rooms)){a(r.calibration.reference);a(r.scale(r.bounds.bottom)>=r.scale(r.bounds.top));for(const o of r.objects){a(M.isFloor(n,...o.at),o.id);const [x,y,w,h]=o.rect;a(x>=0&&y>=0&&x+w<=M.W&&y+h<=M.H,o.id)}}a(Math.abs(M.rooms[1].scale(720)*145/241-.92)<.02);a(Math.abs(M.rooms[2].scale(775)*145/535-.92)<.02)});
test('eight facings and twelve correctly cycling walk phases; frozen idle',()=>{a.deepEqual([[0,1],[1,1],[1,0],[1,-1],[0,-1],[-1,-1],[-1,0],[-1,1]].map(v=>M.facing(...v)),[0,1,2,3,4,5,6,7]);const p=M.createPlayer(1);p.moving=true;a.deepEqual(Array.from({length:12},(_,i)=>{p.phase=i;return M.frame(p).f}),Array.from({length:12},(_,i)=>i+1));p.phase=12;a.equal(M.frame(p).f,1);p.moving=false;a.equal(M.frame(p).f,0)});
test('movement resolves once, reduced motion directly reaches a clamped target',()=>{const p=M.createPlayer(1),o=obj(1,'office');M.go(p,...o.at,{object:o,verb:'walk'});a.equal(M.step(p,.01),null);let r;for(let i=0;i<1000&&!r;i++)r=M.step(p,.016);a.equal(r.object.to,2);a.equal(M.step(p,0),null);M.go(p,-100,-100);M.step(p,0,true);a.deepEqual([p.x,p.y],[90,720])});

test('both hypotheses must be eliminated; experiments are reversible and no inventory ritual is required',()=>{
 const s=S.fresh();a.deepEqual(s.inventory,['order']);a.equal(S.act(s,obj(3,'bench'),'walk').to,undefined);
 S.act(s,obj(3,'mabel'),'talk');a.equal(S.act(s,obj(3,'bench'),'walk').to,4);
 a(S.act(s,obj(4,'benchregister'),'test').experiment);
 for(const id of ['connected','old-paper']){const r=S.experiment(s,id);a(r.retry);a(!r.cue);a(!s.flags.tested);a.deepEqual(s.inventory,['order'])}
 a(S.experiment(s,'isolated').cue);a(s.flags.tested);a(s.inventory.includes('phantom'));a(!S.experiment(s,'isolated').cue);
 a.equal(s.inventory.filter(x=>x==='phantom').length,1);a(S.act(s,obj(3,'mabel'),'talk').solved);
});
test('the correct experiment succeeds first time without any optional clue clicks',()=>{
 const s=S.fresh();S.act(s,obj(3,'mabel'),'talk');a(S.act(s,obj(4,'benchregister'),'test').experiment);a(S.experiment(s,'isolated').cue);
 a(!s.flags.report&&!s.flags.cardRead&&!s.flags.broken);a(S.act(s,obj(3,'mabel'),'talk').solved);
});
test('old saves and findings survive reload; experiment completion is idempotent',()=>{
 const s=S.sanitise({inventory:['order','anomaly','teststrip'],flags:{tested:true,compared:true},room:4,position:{x:600,y:840,face:2}});
 a(s.inventory.includes('phantom'));a.deepEqual(s.position,{x:600,y:840,face:2});a(S.act(s,obj(3,'mabel'),'talk').solved);
 a(S.sanitise(JSON.parse(JSON.stringify(s))).flags.solved);
});
test('all reachable arrivals face into the destination, not back at the doorway',()=>{
 const inward={1:{2:7,5:6},2:{1:6},3:{4:7,5:2},4:{3:2},5:{1:6,3:2}};
 let routes=0;
 for(const [from,room] of Object.entries(M.rooms)){
  for(const door of room.objects.filter(o=>o.to)){
   const dest=door.to,p=M.createPlayer(dest,+from);
   a.equal(p.face,inward[dest][from],`${from} -> ${dest}`);
   a.equal(M.frame(p).d,p.face);
   a.equal(p.moving,false);
   a(M.isFloor(dest,p.x,p.y),'entry foot position is walkable');
   const [x,y,face]=M.rooms[dest].entries[from];a.deepEqual([p.x,p.y,p.face],[x,y,face]);
   const exitBack=M.rooms[dest].objects.find(o=>o.to===+from);
   a.notEqual(p.face,exitBack.face,'arrival is not facing its departure door');
   routes++;
  }
 }
 a.equal(routes,8);
 a.equal(M.createPlayer(1).face,2,'initial pier spawn faces the office');
});
