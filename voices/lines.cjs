// Every line a character speaks, found by trying everything in many random states. Usage: node lines.cjs <playtest folder> <out.json>
const fs=require('fs'),path=require('path'),[dir,out]=process.argv.slice(2),S=require(path.resolve(dir,'story.js')),src=fs.readFileSync(path.join(dir,'story.js'),'utf8'),game=fs.readFileSync(path.join(dir,'game.js'),'utf8');
let seed=1929;const rnd=()=>(seed=(seed*1103515245+12345)%2147483648)/2147483648,pick=a=>a[Math.floor(rnd()*a.length)];
const lines=new Map(),add=(who,text)=>{if(text)lines.set((who||'Narrator')+'|'+text,{who:who||'Narrator',text})};
const take=r=>{if(!r)return;if(r.lines)r.lines.forEach(l=>add(l.speaker,l.text));else if(r.text)add(r.speaker,r.text)};
const ids=[...new Set([...[...src.matchAll(/case '([a-z0-9]+)'/g)].map(m=>m[1]),...Object.keys(S.PLACES),'boat','harbour','chart','map','pew','stove','lamp','ledger','pier','wall','mabel','ruth','socket','benchregister','board','bench'])];
const verbs=['look','toggle','bring','stand','valve','push','take','pull','talk','test','walk'];
const flags=[...src.match(/const FLAGS=\[(.*?)\]/)[1].matchAll(/'(\w+)'/g)].map(m=>m[1]);
for(let n=0;n<4000;n++){
 const base=S.fresh();base.room=pick([1,2,3,4,5,6,7,8]);const p=rnd();for(const f of flags)if(rnd()<p)base.flags[f]=true;
 base.fire={stove:pick(['open','shut']),lamp:pick(['on','off']),smoke:pick(['stove','lamp','pew']),tries:pick([0,3])};base.bell.bed=pick(['home','aside']);for(const r of [6,7,8])base.bell.pipes[r]=pick(['open','shut']);base.bench={paper:pick(['old','fresh']),line:pick(['connected','isolated'])};base.inventory=Object.keys(S.items);
 const go=f=>{const s=structuredClone(base);try{take(f(s))}catch(e){console.error(e.message)}};
 for(const k of Object.keys(S.items))go(s=>S.examineItem(s,k));for(const x of ['paper','line'])go(s=>S.setBench(s,x));go(S.runBench);
 for(let k=0;k<60;k++){const id=pick(ids),verb=pick(verbs);go(s=>S.act(s,{id,name:id,verbs:[],...(verb==='walk'?{to:4}:{})},verb))}
}
for(const t of Object.values(S.trials)){add('Edwin',t.result);add('Mabel',t.objection);add('Edwin',t.reading)}
const intro=game.match(/introductions=(\{[\s\S]*?\});?\n?/)||game.match(/introductions=(\[[\s\S]*?\])/);if(intro)for(const t of Object.values(Function('return '+intro[1])()))add('Edwin',t);
// Lines the game itself gives Edwin.
add('Edwin','That ought to do it. '+S.trials['fresh-isolated'].result);
for(const t of ['I should tell Mabel. I am not certain what I shall tell her.','It is lighter than it looks. Where to?','What is making it print?','It can wait. It seems to be good at that.'])if(game.includes(t))add('Edwin',t);
const all=[...lines.values()],joined=all.map(l=>l.text).join('\n'),seen=s=>joined.includes(s);
const body=src.slice(src.indexOf('const trials'),src.indexOf('function objective'));
const missed=[...body.matchAll(/'([^'\n]{14,})'/g)].map(m=>m[1]).filter(s=>/[ ]/.test(s)&&!seen(s));
console.log('not met:',missed);const c={};for(const l of all){c[l.who]??=[0,0];c[l.who][0]++;c[l.who][1]+=l.text.length}console.log(c);
fs.writeFileSync(out,JSON.stringify(all.sort((a,b)=>a.who<b.who?-1:a.who>b.who?1:a.text<b.text?-1:1),null,1))
