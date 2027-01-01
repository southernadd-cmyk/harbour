/* Recordings and the lines they belong to. A new line without a recording is only reported: the browser reads it meanwhile. */
const {test}=require('node:test'),a=require('node:assert/strict'),fs=require('fs'),path=require('path'),S=require('./story.js');
const at=f=>path.join(__dirname,f),src=fs.readFileSync(at('story.js'),'utf8'),game=fs.readFileSync(at('game.js'),'utf8'),window={};
new Function('window',fs.readFileSync(at('voices.js'),'utf8'))(window);const voices=window.DROWNED_VOICES;
test('every recording named exists, and none is left over',()=>{
 const named=new Set(Object.values(voices).map(f=>f+'.mp3')),kept=fs.readdirSync(at('voices')).filter(f=>f.endsWith('.mp3'));
 a.deepEqual([...named].filter(f=>!kept.includes(f)),[]);a.deepEqual(kept.filter(f=>!named.has(f)),[]);a.equal(named.size,Object.keys(voices).length);
});
test('lines spoken in the story have recordings',t=>{
 // Try everything in many random states, and collect what is said.
 let seed=1929;const rnd=()=>(seed=(seed*1103515245+12345)%2147483648)/2147483648,pick=x=>x[Math.floor(rnd()*x.length)],said=new Set();
 const hear=r=>{for(const l of r?.lines||[r])if(l?.text)said.add(l.text)};
 const ids=[...new Set([...[...src.matchAll(/case '([a-z0-9]+)'/g)].map(m=>m[1]),...Object.keys(S.PLACES),'boat','harbour','chart','map','pew','stove','lamp','ledger','mabel','ruth','benchregister','board'])];
 const verbs=['look','toggle','bring','stand','valve','push','take','pull','talk','test','walk'],flags=[...src.match(/const FLAGS=\[(.*?)\]/)[1].matchAll(/'(\w+)'/g)].map(m=>m[1]);
 for(let n=0;n<1500;n++){
  const base=S.fresh(),p=rnd();base.room=1+Math.floor(rnd()*8);for(const f of flags)if(rnd()<p)base.flags[f]=true;
  base.fire={stove:pick(['open','shut']),lamp:pick(['on','off']),smoke:pick(['stove','lamp','pew']),tries:pick([0,3])};base.bell.bed=pick(['home','aside']);for(const r of [6,7,8])base.bell.pipes[r]=pick(['open','shut']);
  base.bench={paper:pick(['old','fresh']),line:pick(['connected','isolated'])};base.inventory=Object.keys(S.items);
  const go=f=>{const s=structuredClone(base);hear(f(s))};
  for(const k of Object.keys(S.items))go(s=>S.examineItem(s,k));for(const x of ['paper','line'])go(s=>S.setBench(s,x));
  for(let k=0;k<30;k++){const id=pick(ids),verb=pick(verbs);go(s=>S.act(s,{id,name:id,verbs:[],...(verb==='walk'?{to:4}:{})},verb))}
 }
 for(const x of Object.values(S.trials))for(const l of [x.result,x.objection,x.reading])if(l)said.add(l);
 const intro=game.match(/introductions=(\{[\s\S]*?\}|\[[\s\S]*?\])/);for(const l of Object.values(Function('return '+intro[1])()))said.add(l);
 const without=[...said].filter(l=>!voices[l]);a(said.size>100);if(without.length)t.diagnostic('No recording yet: '+without.join(' | '));
 // Most of them must still match, or the index and the script have drifted apart.
 a(without.length<said.size*.5,without.length+' of '+said.size+' lines have no recording');
});
