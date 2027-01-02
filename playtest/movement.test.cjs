const {test}=require('node:test'),a=require('node:assert/strict'),M=require('./movement.js'),S=require('./story.js');
const obj=(room,id)=>M.rooms[room].objects.find(x=>x.id===id);
test('all the rooms are connected and every exit has an explicit return route',()=>{const found=new Set([1]),q=[1];while(q.length){const n=q.shift();for(const o of M.rooms[n].objects.filter(o=>o.to)){a(M.rooms[o.to].objects.some(t=>t.to===n),'return route '+o.id);if(!found.has(o.to)){found.add(o.to);q.push(o.to)}}}a.equal(found.size,Object.keys(M.rooms).length-1,'only the old square has no door to it')});
test('every named object has a reachable floor endpoint, rect and per-room calibration',()=>{for(const [n,r] of Object.entries(M.rooms)){a(r.calibration.reference);a(r.scale(r.bounds.bottom)>=r.scale(r.bounds.top));for(const o of r.objects){a(M.isFloor(n,...o.at),o.id);const [x,y,w,h]=o.rect;a(x>=0&&y>=0&&x+w<=M.W&&y+h<=M.H,o.id)}}a(Math.abs(M.rooms[1].scale(720)*145/241-.92)<.02);a(Math.abs(M.rooms[2].scale(775)*145/535-.92)<.02)});
test('eight facings and twelve correctly cycling walk phases; frozen idle',()=>{a.deepEqual([[0,1],[1,1],[1,0],[1,-1],[0,-1],[-1,-1],[-1,0],[-1,1]].map(v=>M.facing(...v)),[0,1,2,3,4,5,6,7]);const p=M.createPlayer(1);p.moving=true;a.deepEqual(Array.from({length:12},(_,i)=>{p.phase=i;return M.frame(p).f}),Array.from({length:12},(_,i)=>i+1));p.phase=12;a.equal(M.frame(p).f,1);p.moving=false;a.equal(M.frame(p).f,0)});
test('movement resolves once, reduced motion directly reaches a clamped target',()=>{const p=M.createPlayer(1),o=obj(1,'office');M.go(p,...o.at,{object:o,verb:'walk'});a.equal(M.step(p,.01),null);let r;for(let i=0;i<1000&&!r;i++)r=M.step(p,.016);a.equal(r.object.to,2);a.equal(M.step(p,0),null);M.go(p,-100,-100);M.step(p,0,true);a.deepEqual([p.x,p.y],[90,720])});

const toBench=()=>{const s=S.fresh();S.act(s,obj(3,'mabel'),'talk');return s};
const warned=()=>{const s=toBench();S.setBench(s,'paper');S.setBench(s,'line');S.runBench(s);S.act(s,obj(3,'mabel'),'talk');S.act(s,obj(3,'mabel'),'talk');return s};
test('P01: paper and plug are independent, and only both changes together give the phantom',()=>{
 const s=S.fresh();a.equal(S.act(s,obj(3,'bench'),'walk').to,undefined);a.equal(S.runBench(s).trial,undefined);
 a(S.act(s,obj(3,'mabel'),'talk').lines.length>1);a.equal(S.act(s,obj(3,'bench'),'walk').to,4);
 a(S.act(s,obj(4,'benchregister'),'test').experiment);a.deepEqual(s.bench,{paper:'old',line:'connected'});
 a.equal(S.runBench(s).trial,'old-connected');
 S.setBench(s,'paper');a.equal(S.runBench(s).trial,'fresh-connected');
 S.setBench(s,'paper');S.setBench(s,'line');a.equal(S.runBench(s).trial,'old-isolated');
 a(!s.flags.tested);a.deepEqual(s.inventory,['order']);
 S.setBench(s,'paper');a.equal(S.runBench(s).trial,'fresh-isolated');a(s.flags.tested);a(s.inventory.includes('phantom'));
 a.equal(S.runBench(s).trial,undefined,'the phantom runs once');a(S.act(s,obj(3,'mabel'),'talk').solved);
});
test('P01: every unfinished setup gets its own objection, and none names the answer',()=>{
 const wrong=Object.entries(S.trials).filter(([id])=>id!=='fresh-isolated');a.equal(wrong.length,3);
 a.equal(new Set(wrong.map(([,t])=>t.objection)).size,3);
 for(const [,t] of wrong)a(!/unplug|pull|clean strip|fresh/i.test(t.objection),t.objection);
});
const office=id=>obj(2,id);
test('P02: whatever is stopped, exactly one possible thing is still smoking, and the pew is never lost',()=>{
 const seen=new Map(),start=warned();a(start.flags.warned);a(start.inventory.includes('warning'));
 const queue=[start];while(queue.length){const s=queue.pop(),key=[s.fire.stove,s.fire.lamp,s.fire.smoke].join();if(seen.has(key))continue;seen.set(key,s);
  a(['stove','lamp','pew'].includes(s.fire.smoke));a(!(s.fire.smoke==='stove'&&s.fire.stove==='shut'),key);a(!(s.fire.smoke==='lamp'&&s.fire.lamp==='off'),key);
  a(!s.flags.burnt);const done=structuredClone(s);for(let n=done.fire.tries;n<2;n++){const early=structuredClone(done);a.match(S.act(early,office('stove'),'bring').text,/came here to stop/);a(!early.flags.burnt);S.act(done,office('chart'),'bring')}S.act(done,office('stove'),'bring');a(done.flags.burnt,'solvable from '+key);
  for(const [id,verb] of [['stove','toggle'],['lamp','toggle'],['pier','bring'],['ledger','bring'],['chart','bring'],['lamp','bring']]){const n=structuredClone(s),r=S.act(n,office(id),verb);a(r.text&&r.text.length<=145,r.text);queue.push(n)}
 }
 a(seen.size>=6,[...seen.keys()].join(' '));
});
test('P02: two ordinary precautions leave the pew smoking by itself',()=>{
 const s=warned();a.equal(s.fire.smoke,'stove');S.act(s,office('stove'),'toggle');a.equal(s.fire.smoke,'lamp');S.act(s,office('lamp'),'toggle');a.equal(s.fire.smoke,'pew');
 const early=S.objective(warned());a.notEqual(S.objective(s),early,'the notebook thinks along with repeated attempts');
});
test('P02: burning the pew makes the message true; the plate, the ending and the save all follow',()=>{
 const s=warned();a(!S.act(s,obj(3,'mabel'),'talk').solved);a(S.verbs(s,office('pew')).includes('move'));
 S.act(s,office('stove'),'toggle');S.act(s,office('lamp'),'toggle');S.act(s,office('stove'),'bring');a(s.inventory.includes('plate'));a(!S.present(s,office('pew')));
 const t=S.sanitise(JSON.parse(JSON.stringify(s)));a(t.flags.burnt);a.deepEqual(t.fire,s.fire);a(S.act(t,obj(3,'mabel'),'talk').solved);a(t.flags.pewSolved);
});
test('P02: nothing in the harbour office is disturbed before the warning',()=>{
 const s=S.fresh();a.deepEqual(S.verbs(s,office('pew')),['look']);S.act(s,office('stove'),'bring');a(!s.flags.burnt);S.act(s,office('stove'),'toggle');a.equal(s.fire.stove,'shut');
 const t=S.sanitise({room:2,flags:{warned:true},fire:{stove:'shut',lamp:'off',smoke:'stove'}});a.equal(t.fire.smoke,'pew','an impossible saved fire is repaired');
});
test('the spire is seen from the office and missing from the lane',()=>{
 const s=S.fresh();const plain=S.act(s,obj(5,'hill'),'look').text;S.act(s,obj(3,'window'),'look');
 a.notEqual(S.act(s,obj(5,'hill'),'look').text,plain);a(/was not/.test(S.act(s,obj(3,'window'),'look').text));
});
test('older saves continue into P02 without losing progress',()=>{
 const s=S.sanitise({inventory:['order','anomaly','teststrip','phantom'],flags:{tested:true,solved:true},room:4,position:{x:600,y:840,face:2}});
 a.deepEqual(s.inventory,['order','phantom']);a.deepEqual(s.position,{x:600,y:840,face:2});a(s.flags.solved);
 a(S.act(s,obj(3,'mabel'),'talk').lines);a(s.inventory.includes('warning'));
 const mid=S.sanitise({inventory:['order'],flags:{cleared:true,checkedConnected:true},room:4});a.deepEqual(mid.bench,{paper:'old',line:'connected'});
});
test('dialogue lines stay short enough for the scene caption',()=>{
 const s=S.fresh(),lines=[];for(let i=0;i<9;i++){const r=S.act(s,obj(3,'mabel'),'talk');lines.push(...(r.lines||[r]).map(l=>l.text));
  if(i===1){S.setBench(s,'paper');S.setBench(s,'line');S.runBench(s)}if(i===5){S.act(s,office('stove'),'toggle');S.act(s,office('lamp'),'toggle');S.act(s,office('stove'),'bring')}}
 a(s.flags.pewSolved);for(const l of lines)a(l.length<=145,l);
});
test('all reachable arrivals face into the destination, not back at the doorway',()=>{
 const inward={1:{2:7,5:6},2:{1:6},3:{4:7,5:2},4:{3:2},5:{1:6,3:2,6:0,14:0,25:7},6:{5:2,7:6},7:{6:2,8:6},8:{7:2},14:{5:6,32:2,20:1,17:1},20:{14:2},17:{14:2},25:{5:2}};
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
   if(exitBack)a.notEqual(p.face,exitBack.face,'arrival is not facing its departure door');
   routes++;
  }
 }
 a.equal(routes,23);
 a.equal(M.createPlayer(1).face,2,'initial pier spawn faces the office');
});

const ward=id=>obj(8,id),called=()=>S.sanitise({room:3,inventory:['order'],flags:{pewSolved:true}});
const withGlass=()=>{const s=called();S.act(s,obj(3,'mabel'),'talk');S.act(s,obj(7,'ruth'),'talk');S.act(s,ward('locker'),'take');return s};
test('P03: the steps appear with the call, and nothing on the ward is disturbed before asking',()=>{
 const s=called();a(!S.present(s,obj(5,'steps')));a(S.act(s,obj(3,'mabel'),'talk').lines);a(S.present(s,obj(5,'steps')));a.equal(S.act(s,obj(5,'steps'),'walk').to,6);
 S.act(s,ward('locker'),'take');a(!s.flags.glass);S.act(s,ward('bed'),'push');a.equal(s.bell.bed,'home');S.act(s,obj(7,'board'),'pull');a(!s.flags.cord);
 S.act(s,obj(7,'ruth'),'talk');S.act(s,ward('bed'),'push');a.equal(s.bell.bed,'home','the glass comes before the bed');
 a(!S.verbs(s,ward('desk8')).includes('stand'));S.act(s,ward('locker'),'take');a(S.verbs(s,ward('desk8')).includes('stand'));
});
test('P03: the rings follow one consistent source in every state, and only the bare boards on a quiet ward give it away',()=>{
 const seen=new Set(),queue=[withGlass()];
 while(queue.length){const s=queue.pop(),b=s.bell,key=[b.pipes[6],b.pipes[7],b.pipes[8],b.bed].join();if(seen.has(key))continue;seen.add(key);
  for(const [id,room] of Object.entries(S.PLACES)){const o=obj(room,id);if(!S.present(s,o))continue;a(S.verbs(s,o).includes('stand'),id);
   const n=structuredClone(s),r=S.act(n,o,'stand'),open=b.pipes[room]==='open';a(r.glass.text.length<=145,r.glass.text);
   a.equal(n.flags.found===true,id==='gap'&&!open,key+' '+id);
   if(id.startsWith('bed'))a.equal(r.glass.from,'none');
   else if(!open&&id!=='gap'){a.equal(r.glass.wave,'fine');a.equal(r.glass.from,id==='locker'?'left':'right')}
   else if(open)a.notEqual(r.glass.wave,'fine','an open valve drowns the bell');
  }
  // Solvable from here.
  const d=structuredClone(s);if(d.bell.bed==='home')S.act(d,ward('bed'),'push');if(d.bell.pipes[8]==='open')S.act(d,ward('radiator8'),'valve');S.act(d,ward('gap'),'stand');a(d.flags.found,key);
  for(const [r,id,verb] of [[6,'radiator6','valve'],[7,'radiator7','valve'],[8,'radiator8','valve'],[8,'bed','push']]){if(!S.present(s,obj(r,id)))continue;const n=structuredClone(s);S.act(n,obj(r,id),verb);queue.push(n)}
 }
 a.equal(seen.size,16);
});
test('P03: the hum outlives the wires; the knell, the notebook and the save follow',()=>{
 const s=withGlass();a(/anyway/.test(S.act(s,obj(7,'board'),'pull').text));const hint=S.objective(s);
 S.act(s,ward('radiator8'),'valve');S.act(s,ward('desk8'),'stand');S.act(s,ward('locker'),'stand');a.notEqual(S.objective(s),hint);
 S.act(s,ward('bed'),'push');const r=S.act(s,ward('gap'),'stand');a.equal(r.lines.length,4);a(!S.verbs(s,ward('desk8')).includes('stand'));
 const t=S.sanitise(JSON.parse(JSON.stringify(s)));a.deepEqual(t.bell,s.bell);a(t.flags.found);
 a(S.act(t,obj(7,'ruth'),'talk').solved);a(t.flags.knell);a(S.journal(t).some(([,n])=>/place left for me/.test(n)));a(/stopped looking/.test(S.act(t,obj(3,'window'),'look').text));
 a.equal(S.sanitise({room:8,flags:{}}).room,3,'a save cannot wake up on the ward uninvited');
 const odd=S.sanitise({room:8,flags:{knell:true}});a(odd.flags.pewSolved&&odd.flags.solved&&odd.bell.bed==='aside');
});
test('P03: every line fits the caption',()=>{
 const check=r=>{for(const l of r.lines||[r])if(l.text)a(l.text.length<=145,l.text)};
 const stages=[called(),withGlass(),S.sanitise({flags:{found:true}}),S.sanitise({flags:{knell:true}})];
 for(const s of stages)for(const [n,room] of Object.entries(M.rooms))if(+n>5)for(const o of room.objects)for(const v of S.verbs(s,o)||[]){const c=structuredClone(s);check(S.act(c,o,v));check(S.act(c,o,v));a(S.objective(c).length<=145,S.objective(c))}
});
test('the fire warning is seen printing, whichever way it is reached',()=>{
 const s=toBench();a(!S.present(s,obj(3,'counterregister')));S.setBench(s,'paper');S.setBench(s,'line');S.runBench(s);S.act(s,obj(3,'mabel'),'talk');a(S.present(s,obj(3,'counterregister')));
 for(const id of ['counterregister','mabel']){const t=structuredClone(s),r=S.act(t,obj(3,id),id==='mabel'?'talk':'look');a(r.strip);a(r.lines.length>1);a(t.flags.warned);a(t.inventory.includes('warning'));
  const again=S.act(t,obj(3,'counterregister'),'look');a(again.strip);a.equal(again.lines.length,1);t.flags.burnt=true;a(!S.present(t,obj(3,'counterregister')))}
});
test('the pixel alphabet can draw every line, and keeps lines within the width',()=>{
 const L=require('./lettering.js'),fs=require('fs'),path=require('path'),src=['story.js','game.js'].map(f=>fs.readFileSync(path.join(__dirname,f),'utf8')).join('');
 for(const m of src.matchAll(/\['(?:Mabel|Edwin|Ruth|)','((?:[^'\\]|\\.)*)'\]|result\('((?:[^'\\]|\\.)*)'/g))for(const c of m[1]??m[2])a(L.knows(c),'no letter for '+c);
 for(const [c,g] of Object.entries(L.glyphs)){a(g.rows.length<=L.ROWS,c);a(new Set(g.rows.filter(Boolean).map(r=>r.length)).size<2,c+' is uneven')}
 const t='Ellis is up at the parish, and he never locks the door. Go. I should like it to be wrong about something.';for(const w of [150,220,400]){const lines=L.wrap(t,w);a.equal(lines.join(' '),t);for(const l of lines)a(L.width(l)<=w,l)}
});
test('every room has its own sound, quiet, and each loop joins its start',()=>{
 const A=require('./ambience.js'),rms=(d,i,n)=>{let s=0;for(let k=i;k<i+n;k++)s+=d[k]*d[k];return Math.sqrt(s/n)};
 for(const name of A.LAYERS){const d=A.render(name),n=A.RATE/4|0;let peak=0;for(const v of d){a(Number.isFinite(v));peak=Math.max(peak,Math.abs(v))}a(peak<.4&&peak>.03,name+' peak '+peak);const parts=[];for(let i=0;i+n<=d.length;i+=n)parts.push(rms(d,i,n));const most=Math.max(...parts);a(parts.filter(v=>v<most*.25).length>parts.length*.3,name+' has quiet in it');a(d.length>A.RATE*10);
  if(name!=='fire')a(Math.abs(parts[0]-parts.at(-1))<most*.15,name+' joins its start');}
 for(let room=1;room<=8;room++)for(const name of Object.keys(A.mix(room,{})))a(A.LAYERS.includes(name));
 a(A.mix(1,{}).waves&&A.mix(5,{}).waves);a(A.mix(2,{stove:'open'}).fire[1]>A.mix(2,{stove:'shut'}).fire[1]*5);a.deepEqual(A.mix(8,{valve:'shut'}),{});a(A.mix(8,{valve:'open'}).pipes);
});
test('the opening: every line can be lettered, is short, and agrees with the story',()=>{
 const {LINES,KNELL,knell}=require('./intro.js'),L=require('./lettering.js');for(const l of LINES){a(l.text.length<=90,l.text);for(const c of l.text)a(L.knows(c),c);a(!l.speaker||l.speaker==='Edwin');a(l.room>=1&&l.room<=8)}
 a.equal(LINES.filter(l=>l.bell).length,1);a.equal(KNELL.length,6,'five for a woman, then one');for(const n of [2,3,4])a.equal(knell(n).length,5+n);a(KNELL[5]-KNELL[4]>1.5*(KNELL[4]-KNELL[3]),'a pause before the last');
 const told=require('fs').readFileSync(require('path').join(__dirname,'story.js'),'utf8');a(/three weeks ago/.test(told),'long enough ago for London to hear of it and for nine days at sea');a(/Five strokes, a pause, then two/.test(told),'the next time it is heard, it is two');const typed=require('fs').readFileSync(require('path').join(__dirname,'intro.js'),'utf8');for(const part of S.items.order.text.split('. ').slice(1))a(typed.includes(part.replace(/\.$/,'')),'the order he is given is the order he carries: '+part);
for(let i=1;i<LINES.length;i++)if(LINES[i].scene!==LINES[i-1].scene)a(!LINES.slice(0,i).some(l=>l.scene===LINES[i].scene),'each scene is shown once');
});
test('ink: no two blots alike; each starts from nothing, is the same on both sides, and covers the whole picture',()=>{
 const I=require('./ink.js'),image={data:new Uint8ClampedArray(I.W*I.H*4)},ctx={putImageData(){}},inked=()=>{let n=0;for(let i=3;i<image.data.length;i+=4)if(image.data[i])n++;return n/(I.W*I.H)},seen=new Set();
 for(const seed of [0,1,2,77,1929,65536,123456789,1073741824,2147483646]){const f=I.field(seed);I.paint(ctx,image,f,0);a.equal(inked(),0);I.paint(ctx,image,f,1);a.equal(inked(),1);
  I.paint(ctx,image,f,.5);const half=inked();a(half>.35&&half<.6,'half way, about half: '+half);let mark='';
  for(let y=0;y<I.H;y+=9)for(let x=0;x<I.HALF;x+=7){a.equal(image.data[(y*I.W+x)*4+3],image.data[(y*I.W+I.W-1-x)*4+3]);mark+=image.data[(y*I.W+x)*4+3]?1:0}seen.add(mark)}
 a.equal(seen.size,9);
});
test('P04: each sleeper wants one thing, the fisherman waits for the others, and nothing can be lost',()=>{
 const at=(s,id)=>({id,name:id,verbs:[]}),start=()=>S.sanitise({room:8,flags:{knell:true}}),give=(s,thing,who)=>{S.act(s,at(s,thing),'take');a.equal(s.dream.carry,thing);return S.act(s,at(s,who),'give')};
 const wants={widow:'jug',student:'stool',fisherman:'cord'};
 for(const who in wants)for(const thing of Object.values(wants))if(wants[who]!==thing){const s=start(),r=give(s,thing,who);a(r.text&&!r.lines);a.equal(s.dream.carry,thing);a.equal(s.dream.tries,1)}
 {const s=start(),r=give(s,'cord','fisherman');a.match(r.text,/others were late/);a(!s.flags.rope);a.equal(s.dream.carry,'cord')}
 // Taking a second thing puts the first one back.
 {const s=start();S.act(s,at(s,'jug'),'take');a(!S.present(s,at(s,'jug')));S.act(s,at(s,'stool'),'take');a(S.present(s,at(s,'jug')));a(!S.present(s,at(s,'stool')))}
 for(const order of [['jug','widow','stool','student'],['stool','student','jug','widow']]){
  const s=start();give(s,order[0],order[1]);give(s,order[2],order[3]);a(s.flags.well&&s.flags.step);
  const said=give(s,'cord','fisherman').lines;a(s.flags.rope);a.equal(said.filter(l=>l.stage==='ring').length,1);a(S.present(s,at(s,'ring')));a(!S.present(s,at(s,'widow')));
  const end=S.act(s,at(s,'ring'),'fill');a(end.lines.some(l=>/Five strokes, a pause, then five/.test(l.text)));a(s.flags.ring);a(!S.present(s,at(s,'ring')));a(S.present(s,at(s,'desk8')));
  const told=S.act(s,at(s,'ruth'),'talk');a(told.solved&&s.flags.dream);for(const l of [...said,...end.lines,...told.lines])a(l.text.length<=145,l.text);
  const kept=S.sanitise(JSON.parse(JSON.stringify(s)));a.deepEqual(kept.flags,s.flags)}
 // A save keeps what is being carried, and cannot carry what has been given.
 {const s=start();S.act(s,at(s,'stool'),'take');a.equal(S.sanitise(JSON.parse(JSON.stringify(s))).dream.carry,'stool');a.equal(S.sanitise({flags:{knell:true,step:true},dream:{carry:'stool'}}).dream.carry,null);a.equal(S.sanitise({dream:{carry:'jug'}}).dream.carry,null)}
});
test('P05: every junction rules out one side, the caller is down the well, and a save keeps the climb',()=>{
 const at=id=>({id,name:id}),start=()=>{const s=S.sanitise({room:3,flags:{knell:true,dream:true}});a(S.act(s,at('mabel'),'talk').lines.length>3);a(s.flags.bellset);return s};
 {const s=S.sanitise({room:5,flags:{dream:true}});a.deepEqual(S.verbs(s,at('cabinet')),['look']);a(!S.act(s,at('cabinet'),'clip').ring)}
 const s=start();a(!S.climb(s,6).ring);a(S.act(s,at('cabinet'),'clip').hill);
 // Halving finds it in four climbs, from the directions alone.
 let low=0,high=S.JUNCTIONS+1;while(high-low>1){const n=(low+high)>>1,r=S.climb(s,n);a(r.ring);if(s.line.tried[n]==='up')low=n;else high=n}
 a.deepEqual([low,high],[7,8]);a(s.line.climbs<=4);a(s.flags.between);
 // Every junction gives a true direction in words, and trying one again changes nothing.
 const all=start();S.act(all,at('cabinet'),'clip');for(let n=1;n<=12;n++){const r=S.climb(all,n);a(r.text.length<=145);if(n!==8)a.match(r.text,n<8?/up|above|higher/i:/below|lower/i)}a.equal(all.line.climbs,12);a.match(S.climb(all,3).text,/same as before/);a.equal(all.line.climbs,12);
 for(const id of ['junction7','junction8','gate','gaslamp']){a(!S.act(s,at(id),'clip').lines);a(!s.flags.answered)}
 const kept=S.sanitise(JSON.parse(JSON.stringify({...s,room:14})));a.equal(kept.room,14);a.deepEqual(kept.line,s.line);a.deepEqual(kept.flags,s.flags);
 const end=S.act(s,at('well'),'clip');a(s.flags.answered);a(end.lines.some(l=>/Five strokes, a pause, then six/.test(l.text)));a.deepEqual(S.verbs(s,at('well')),['look']);
 const told=S.act(s,at('mabel'),'talk');a(told.solved&&s.flags.traced);for(const l of [...end.lines,...told.lines])a(l.text.length<=145);
 a.equal(S.sanitise({room:14,flags:{dream:true}}).room,3);a(S.sanitise({flags:{traced:true}}).flags.knell);
});
test('P04 and P05 are open together, can be solved in either order, and the bell counts what has been solved',()=>{
 const at=id=>({id,name:id}),start=()=>S.sanitise({room:7,flags:{knell:true}}),said=[];
 const ward=(s,part=3)=>{for(const [t,w] of [['jug','widow'],['stool','student'],['cord','fisherman']].slice(0,part)){S.act(s,at(t),'take');said.push(...S.act(s,at(w),'give').lines)}if(part<3)return;const end=S.act(s,at('ring'),'fill').lines;const told=S.act(s,at('ruth'),'talk').lines;said.push(...end,...told);return end.find(l=>/Five strokes/.test(l.text)).text};
 const line=s=>{said.push(...S.act(s,at('mabel'),'talk').lines);S.act(s,at('cabinet'),'clip');for(const n of [6,9,7,8])S.climb(s,n);const end=S.act(s,at('well'),'clip').lines,told=S.act(s,at('mabel'),'talk').lines;said.push(...end,...told);return end.find(l=>/Five strokes/.test(l.text)).text};
 const count=t=>/then (five|six)/.exec(t)[1];
 for(const order of [[ward,line],[line,ward]]){const s=start();said.push(...(order[0]===ward?S.act(s,at('ruth'),'talk').lines:[]));
  const both=S.objective(s,true);a.match(both,/ward|asleep/);a.match(both,/telephoned/);
  a.equal(count(order[0](s)),'five');
  // Wherever he is, the notebook now points at the one that is left.
  for(const room of [3,5,7,8,14]){s.room=room;a.match(S.objective(s),order[0]===ward?/telephoned/:/ward/)}
  a.equal(count(order[1](s)),'six');a(s.flags.dream&&s.flags.traced);a.match(S.objective(s),/Which glass/);a.equal(S.journal(s).length,new Set(S.journal(s).map(([,t])=>t)).size);
  a.deepEqual(S.sanitise(JSON.parse(JSON.stringify(s))).flags,s.flags)}
 // Leaving either half done for the other loses nothing.
 {const s=start();ward(s,1);S.act(s,at('stool'),'take');line(s);a.equal(s.dream.carry,'stool');a(s.flags.well);a.equal(S.sanitise(JSON.parse(JSON.stringify(s))).dream.carry,'stool')}
 a.deepEqual(S.sanitise({room:5,flags:{bellset:true}}).flags.dream,undefined);
 for(const l of said)a(l.text.length<=145,l.text);
});
test('P06: the glass shows the old square, and only lowering it at the well leaves him there',()=>{
 const at=(room,id)=>obj(room,id),start=()=>S.sanitise({room:3,flags:{dream:true,traced:true}}),held=()=>{const s=start();a(S.act(s,at(3,'window'),'take').lines.length>2);a(s.flags.pane);return s},short=t=>a(t.length<=145,t);
 // The pane stays in the window until both of the puzzles before it are done.
 for(const flags of [{dream:true},{traced:true},{}]){const s=S.sanitise({room:3,flags});a.deepEqual(S.verbs(s,at(3,'window')),at(3,'window').verbs);S.act(s,at(3,'window'),'take');a(!s.flags.pane);a(!S.canLook(s));a.equal(S.lower(s).to,undefined)}
 a.deepEqual(S.verbs(start(),at(3,'window')),['look','take']);a.deepEqual(S.verbs(held(),at(3,'window')),['look']);
 // Wherever he lowers it he is back in the square, except at the one thing in both towns.
 for(const id of Object.keys(S.SIGHTS)){const s=held();S.raise(s);short(S.approach(s,id).text);const r=S.lower(s);short(r.text);a.equal(r.to,id==='well'?32:undefined,id);a.equal(!!s.flags.crossed,id==='well')}
 {const s=held();S.raise(s);S.approach(s,'well');S.approach(s,'doors');a.equal(S.lower(s).to,undefined,'walking away from the well counts');S.raise(s);a.equal(S.lower(s).to,undefined,'raising it again starts afresh');S.raise(s);S.approach(s,'well');a.equal(S.lower(s).to,32)}
 {const s=held();a.match(S.objective(s),/in the square/);for(const id of ['doors','tree']){S.raise(s);S.approach(s,id);S.lower(s)}a.match(S.objective(s),/boots and my eyes agree/)}
 // Through to the end of Act I.
 const s=held();S.raise(s);S.approach(s,'well');S.lower(s);a(S.present(s,at(32,'people')));const r=S.act(s,at(32,'front'),'enter');a(r.lines.some(l=>/then seven/.test(l.text)));a.deepEqual(r.lines.filter(l=>l.stage).map(l=>l.stage),['turned','shut']);
 a(s.flags.church);a(!S.present(s,at(32,'people')));a(!S.canLook(s),'the glass is cracked');a.match(S.objective(s),/left of her window/);
 const told=S.act(s,at(3,'mabel'),'talk');a(told.solved);a(s.flags.wren);for(const l of [...r.lines,...told.lines])short(l.text);a.match(S.objective(s),/Mr Wren/);a.match(S.journal(s).at(-1)[1],/lamp out/);
 a.deepEqual(S.sanitise(JSON.parse(JSON.stringify(s))).flags,s.flags);
 a.equal(S.sanitise({room:32,flags:{dream:true,traced:true}}).room,3,'a save cannot wake up in the old square uninvited');a.equal(S.sanitise({room:32,flags:{crossed:true}}).room,32);
 for(const f of [{pane:true},{crossed:true},{church:true},{wren:true}]){const t=S.sanitise({flags:f});short(S.objective(t));a(t.flags.ring&&t.flags.answered);for(const [n,room] of Object.entries(M.rooms))for(const o of room.objects)for(const v of S.verbs(t,o)){const c=structuredClone(t),q=S.act(c,o,v);for(const l of q.lines||[q])if(l.text&&+n>2)short(l.text)}}
});
test('P07: the doorway shows only with the lantern out and the stair door shut, in either order',()=>{
 const at=id=>obj(20,id),start=()=>S.sanitise({room:20,flags:{keane:true}}),short=r=>{for(const l of r.lines||[r])a(l.text.length<=145,l.text);return r};
 {const s=S.sanitise({room:3,flags:{wren:true}});a(!S.present(s,obj(14,'keane')));const r=short(S.act(s,obj(3,'mabel'),'talk'));a.equal(r.ring,'phone');a(r.lines.some(l=>l.speaker==='Wren'));a(s.flags.phoned);a(!S.present(s,obj(14,'cellar')));a(!short(S.act(s,obj(3,'mabel'),'talk')).lines,'he rings once');
  short(S.act(s,obj(14,'keane'),'talk'));a(s.flags.keane);a(S.present(s,obj(14,'cellar')));a(!S.present(s,obj(14,'gate')))}
 // Every state the lantern and the door can be in: the doorway is there in exactly one.
 const seen=new Map(),queue=[start()];
 while(queue.length){const s=queue.pop(),key=s.cellar.lamp+' '+s.cellar.door;if(seen.has(key))continue;seen.set(key,S.cellarView(s));
  const dark=key==='out shut';a.equal(S.present(s,at('arch')),dark,key);a.equal(S.present(s,at('shade')),!dark,key);
  {const c=structuredClone(s);short(S.act(c,at('shade'),'touch'));a(!c.flags.arch,'a shadow is only a wall')}
  for(const id of ['lantern','farlantern','stairdoor'])if(S.present(s,at(id)))for(const v of S.verbs(s,at(id))){const n=structuredClone(s);short(S.act(n,at(id),v));queue.push(n)}}
 a.equal(seen.size,8);a.deepEqual(new Set(seen.values()),new Set(['Left','Right','Near','Door','Dark']));
 for(const order of [['lantern','stairdoor'],['stairdoor','lantern']]){const s=start();for(const id of order)S.act(s,at(id),id==='lantern'?'out':'shut');a.equal(S.cellarView(s),'Dark');
  const r=short(S.act(s,at('arch'),'touch'));a(r.solved);a(r.lines.some(l=>/Five strokes, a pause, then eight/.test(l.text)));a(s.flags.arch);a.match(S.objective(s),/Mr Wren/);a.match(S.journal(s).at(-1)[1],/from the other side/);
  {const t=S.sanitise(JSON.parse(JSON.stringify(s)));a.deepEqual([t.flags,t.cellar,t.room],[s.flags,s.cellar,s.room])}}
 {const s=start();S.act(s,at('lantern'),'carry');a(s.flags.seenLeft&&s.flags.seenRight);a.match(S.objective(s),/does not move/);S.act(s,at('farlantern'),'out');a.match(S.objective(s),/none at all/)}
 a.equal(S.sanitise({room:20,flags:{wren:true}}).room,3,'a save cannot wake up in the cellar uninvited');
 for(const f of [{phoned:true},{keane:true},{arch:true}]){const t=S.sanitise({flags:f});short({text:S.objective(t)});for(const [n,room] of Object.entries(M.rooms))for(const o of room.objects)if(S.present(t,o))for(const v of S.verbs(t,o)){const c=structuredClone(t),q=S.act(c,o,v);if(+n>2)for(const l of q.lines||[q])if(l.text)short({text:l.text})}}
});
test('P08: one mark of each kind, in any order, and then the wax; nothing else settles it',()=>{
 const short=r=>{for(const l of r.lines||[r])a(l.text.length<=145,l.text);return r},start=()=>S.sanitise({room:17,flags:{lent:true}});
 {const s=S.sanitise({room:25,flags:{phoned:true}}),w=obj(25,'wren');a(s.inventory.includes('plate'));a(!S.present(s,obj(14,'vault')));a(S.present(s,obj(5,'wrenhouse')));
  short(S.act(s,w,'talk'));a(s.flags.met&&!s.flags.lent);short(S.act(s,w,'give'));a(s.flags.lent&&s.inventory.includes('seal')&&!s.inventory.includes('plate'));a.equal(s.inventory.length,4);a(S.present(s,obj(14,'vault')));a(!S.verbs(s,w).includes('give'));short(S.act(s,w,'talk'));
  a.deepEqual(S.sanitise(JSON.parse(JSON.stringify(s))).inventory.sort(),[...s.inventory].sort())}
 const acts=[['drop'],['mark','cross'],['mark','ring'],['mark','line'],['old'],['wax']],seen=new Set(),queue=[start()];let solved=0;
 while(queue.length){const s=queue.pop(),key=JSON.stringify([s.seals,!!s.flags.oneseal]);if(seen.has(key))continue;seen.add(key);short({text:S.objective(s)});
  a.equal(!!s.flags.oneseal&&!(s.seals.mark&&s.seals.old),false);
  const back=S.sanitise(JSON.parse(JSON.stringify(s)));a.deepEqual([back.seals,back.room,back.flags],[s.seals,s.room,s.flags]);
  for(const [what,mark] of acts){const n=structuredClone(s),r=short(S.strike(n,what,mark));if(r.solved){solved++;a.equal(what,'wax');a(r.lines.some(l=>/Five strokes, a pause, then eight/.test(l.text)));a.match(r.lines[2].text,s.seals.dent?/Neither/:/have not made yet/)}queue.push(n)}}
 a.equal(solved,6);a.equal(seen.size,22);
 // The bell counts what has been solved, whichever came first, and Mabel has noticed something after the second.
 {const s=S.sanitise({room:17,flags:{lent:true,arch:true}});S.strike(s,'old');S.strike(s,'mark','ring');const r=S.strike(s,'wax');a(r.lines.some(l=>/then nine/.test(l.text)));short({text:S.itemText(s,'seal')});a.match(S.itemText(s,'seal'),/my ring/);
  const m=short(S.act(s,obj(3,'mabel'),'talk'));a.match(m.text,/fours/);a(s.flags.fist);a.match(S.objective(s),/letter/);short(S.act(s,obj(25,'wren'),'talk'));a(s.flags.coat);short(S.act(s,obj(25,'wren'),'talk'))}
 {const s=S.sanitise({room:20,flags:{keane:true,oneseal:true},cellar:{lamp:'out',door:'shut'}});a(S.act(s,obj(20,'arch'),'touch').lines.some(l=>/then nine/.test(l.text)))}
 for(const r of [17,25])a.equal(S.sanitise({room:r,flags:{wren:true}}).room,3);
 for(const f of [{lent:true},{oneseal:true},{coat:true}]){const t=S.sanitise({flags:f});for(const n of [3,5,14,17,25])for(const o of M.rooms[n].objects)if(S.present(t,o))for(const v of S.verbs(t,o)){const q=S.act(structuredClone(t),o,v);for(const l of q.lines||[q])if(l.text)short(l)}}
});
