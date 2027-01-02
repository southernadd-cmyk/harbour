/* Act I story state. P01: a hands-on bench. P02: a fire that will not be prevented.
   P03: a bell nobody is ringing, found with a glass of water. */
(function(root,factory){const api=factory();if(typeof module!=='undefined')module.exports=api;else root.DrownedStory=api})(globalThis,function(){
'use strict';
const items={
 order:{name:'Work order',icon:'order',text:'London cable bureau. A receiver in Kingsport prints when its line is disconnected. Kindly make it stop. Report to Mabel.'},
 phantom:{name:'Phantom printout',icon:'phantom',text:'THAT OUGHT TO DO IT. My words. The register had them first.'},
 warning:{name:'Fire warning',icon:'warning',text:'FIRE HARBOUR OFFICE. ONE PEW. DRY. It came before there was any fire to report.'},
 plate:{name:'Brass pew plate',icon:'plate',text:'WREN. RESERVED. It came out of the fire quite cold.'},
 seal:{name:'Mr Wren’s seal',icon:'seal',text:'A brass seal, on loan. Mr Wren says it is perfect. He did not say what it was for.'}
};
const FLAGS=['orderRead','harbourLog','cleared','report','cardRead','compared','isolated','broken','tested','solved','checkedConnected','checkedOldPaper','checkedAsFound','spire','noSpire','warned','burnt','pewSolved','called','ruth','cord','glass','found','knell','feet','well','step','rope','ring','dream','bellset','climb','between','answered','traced','pane','crossed','church','wren','phoned','keane','seenLeft','seenRight','arch','met','lent','oneseal','coat','fist'];
const ROOMS=[1,2,3,4,5,6,7,8,14,17,20,25,32];

/* P01. The bench starts as the staff left it. Paper and plug are independent; nothing states what a setup proves. */
const benchStart=()=>({paper:'old',line:'connected'});
const trials={
 'old-connected':{flag:'checkedAsFound',result:'The needle jumped. The register ran. There are marks on the strip, as there were before.',
  objection:'Old paper and a live line? The inspector and the foreman will both be delighted.'},
 'fresh-connected':{flag:'checkedConnected',result:'The needle jumped. New marks on the clean strip.',
  objection:'With the line in? The foreman will say crossed wires, and go home.'},
 'old-isolated':{flag:'checkedOldPaper',result:'The needle never moved. The register ran. There are marks on the strip, as there were before.',
  objection:'On that paper? The inspector will say those marks were there already.'},
 'fresh-isolated':{flag:'tested',result:'The needle never moved. New marks on the clean strip.',
  reading:'THAT OUGHT TO DO IT. The marks began before I opened my mouth.'}
};
const trialId=bench=>bench.paper+'-'+bench.line;

/* P02. The message will come true. Stop the fire in one place and it moves to another; the player
   can only choose where it burns. Exactly one thing is smoking from the warning until the pew is burnt. */
const fireStart=()=>({stove:'open',lamp:'on',smoke:'stove',tries:0});
const burning=s=>!!s.flags.warned&&!s.flags.burnt;
function moveSmoke(s){const f=s.fire;f.tries++;f.smoke=f.smoke!=='stove'&&f.stove==='open'?'stove':f.smoke!=='lamp'&&f.lamp==='on'?'lamp':'pew'}
function toggle(s,id){
 const f=s.fire,key=id==='stove'?'stove':'lamp',was=f.smoke;
 f[key]=key==='stove'?(f.stove==='open'?'shut':'open'):(f.lamp==='on'?'off':'on');
 const stopped=f[key]==='shut'||f[key]==='off';
 if(!burning(s))return result(key==='stove'?(stopped?'Shut. It sulks audibly.':'Open. Warmer already.'):(stopped?'Off. The window seems a good deal closer in the dark.':'On. Better.'));
 if(stopped&&was===key){moveSmoke(s);
  return result({stove:'That settles the lamp. The stove has begun spitting sparks at the floor.',lamp:'That settles the stove. Now the lamp is smoking.',pew:'Nothing lit, nothing hot. The pew has begun to smoke by itself.'}[f.smoke])}
 if(was==='pew')return result('The pew goes on smoking. It does not seem to be in any hurry.');
 return result(stopped?'One less thing to burn. It has not stopped the smoke.':'I am not sure that was helpful.');
}
function movePew(s,to){
 if(!burning(s))return result('It is not mine to rearrange.');
 // He came to stop a fire. He has to find out that he cannot before he will light one.
 if(to==='stove'&&s.fire.tries<2)return result('Burn it? I came here to stop a fire, not to start one.');
 if(to==='stove'){s.flags.burnt=true;s.fire.stove='open';add(s,'plate');return talk([
  ['Edwin','If there must be a fire, it can have one where I put it.'],
  ['','The pegs slide out as though they had been waiting. The pew goes into the stove, a plank at a time.'],
  ['','It burns white, and without a sound. Nothing else in the room is smoking now.'],
  ['Edwin','Fire. Harbour office. One pew. Dry.'],
  ['','Something is left in the ash. A brass plate: WREN. RESERVED.']])}
 s.fire.tries++;
 if(to==='pier'){s.fire.smoke='pew';return result('It weighs nothing until it reaches the door. Then it will not move an inch, and the boards beneath it start to smoke.')}
 if(to==='ledger'||to==='lamp')return result('Closer to the paper and the lamp. I believe I am helping it. Back against the wall.');
 return result('No better there. The smoke follows it across the room, and back again.');
}

/* P03. A glass of water shows which way a tremor comes. Rings run away from whatever makes them.
   Radiators hum and drown the bell while their valves are open. The bell is under bed four:
   the desk hears it on one side, the locker on the other, and the mattress swallows it. */
const PLACES={counter:6,radiator6:6,desk7:7,radiator7:7,desk8:8,radiator8:8,locker:8,bed:8,bedaside:8,gap:8};
const bellStart=()=>({pipes:{6:'open',7:'open',8:'open'},bed:'home',readings:0,seen:{}});
const canStand=(s,id)=>!!s.flags.glass&&!s.flags.found&&Object.hasOwn(PLACES,id);
function reading(s,id){
 const room=PLACES[id],humming=s.bell.pipes[room]==='open';
 if(id==='bed'||id==='bedaside')return {from:'none',wave:'none',label:'Still',text:'Not a tremor. The mattress swallows it.'};
 if(humming){
  if(id.startsWith('radiator'))return {from:'middle',wave:'coarse',label:'From the middle',text:'Quick, coarse rings, from the middle out to the rim. I am standing it on the thing that makes them.'};
  const side=room===6?'right':'left';
  if(id==='gap')return {from:side,wave:'tangled',label:'From the '+side+', and…',text:'The radiator’s rings, from the left. There is something finer tangled up in them. I cannot make it out.'};
  return {from:side,wave:'coarse',label:'From the '+side,text:'Quick, coarse rings, running in from the '+side+'. That is the radiator.'};
 }
 if(id==='gap')return {from:'middle',wave:'fine',label:'From the middle',text:'Slow, fine rings. No side at all. They start in the middle.',found:true};
 const side=id==='locker'?'left':'right';
 return {from:side,wave:'fine',label:'From the '+side,text:(room===8?'Slow, fine rings':'Slow rings, almost too fine to see')+', running in from the '+side+'.'};
}
function stand(s,id){
 if(!canStand(s,id))return result('Nothing useful would come of that.');
 const r=reading(s,id);s.bell.readings=Math.min(99,s.bell.readings+1);
 if(r.wave==='fine'&&PLACES[id]===8)s.bell.seen[r.from]=true;
 if(r.wave!=='fine'||!r.found)return result(r.text,'Edwin',{glass:r});
 s.flags.found=true;
 return talk([
  ['Edwin','It is not beside me. It is underneath.'],
  ['','Under the boards, a bell. Five strokes, a pause, then four. Every glass on the ward rings with it.'],
  ['','The rings stop. Then they start again at the rim, and run inwards.'],
  ['Edwin','I think it has noticed the glass.']],{glass:r});
}
function valve(s,id){
 const room=PLACES[id],p=s.bell.pipes,open=p[room]==='open';p[room]=open?'shut':'open';
 return result(open?'The pipe knocks twice and goes quiet. I had stopped noticing how loud it was.':'The pipe knocks, fills, and begins to hum again.');
}
function pushBed(s){
 if(!s.flags.ruth)return result('I had better ask somebody before I start moving the furniture.');
 if(!s.flags.glass)return result('The castors are rattling by themselves. I should like to know why before I move it.');
 s.bell.bed='aside';return result('It rolls aside at a touch. That is one request dealt with.');
}

/* P04. Three patients who have never met are asleep on their feet, each using something that is not there.
   Hand each of them the missing thing. The fisherman goes last: he will not pull until the others are ready. */
const SLEEPERS={widow:'jug',student:'stool',fisherman:'cord'};
const THINGS={jug:{flag:'well',name:'jug',take:'Cold water, to the brim. I shall try not to wear it.',look:'An enamel jug, filled to the brim.'},
 stool:{flag:'step',name:'footstool',take:'One footstool. It is the most sensible thing I have been asked to carry all week.',look:'A footstool, for nurses with high shelves.'},
 cord:{flag:'rope',name:'bell cord',take:'Bed four’s cord. It comes away in my hand, as though it had been waiting to be asked.',look:'The cord for bed four’s bell. It is no longer attached to anything I can explain.'}};
// The knell is five strokes and then one more for everything solved, in whichever order that was.
const stroke=s=>s.flags.ring&&s.flags.answered?'six':'five';
const dreamStart=()=>({carry:null,tries:0});
const asleep=s=>!!s.flags.knell&&!s.flags.ring;
const WRONG={
 widow:{stool:'She leans over it, and goes on looking for the bottom.',cord:'She draws it up, hand over hand, all of it. Then she feels the end. It is dry.'},
 student:{jug:'He is very careful to step over it. Then he goes on feeling for something to step on.',cord:'He lets it fall across his shoe. It is not his hands that are looking for something.'},
 fisherman:{jug:'He looks straight over it. Whatever he wants, it is above him.',stool:'He stands on it, and reaches just as far as before. It is not height he is short of.',cord:'He pulls it once, and waits. Then he looks along the corridor, left and right, as though the others were late.'}};
function give(s,id){
 const d=s.dream,thing=d.carry;if(!asleep(s)||s.flags.rope||!thing)return result('I have nothing to give.');
 if(SLEEPERS[id]!==thing||id==='fisherman'&&!(s.flags.well&&s.flags.step)){d.tries=Math.min(99,d.tries+1);return result(s.flags[THINGS[SLEEPERS[id]].flag]?'That one has what they wanted.':WRONG[id][thing])}
 d.carry=null;s.flags[THINGS[thing].flag]=true;
 if(id==='widow')return talk([['','She takes it in both hands, and drinks. The hauling stops.'],['Widow','There. It was always cold, that well.'],...(s.flags.answered?[['Edwin','I believe we have met.']]:[])]);
 if(id==='student')return talk([['','His foot comes down on it, and stays down.'],['Student','There it is. The step up to the door.']]);
 return talk([['','He takes the cord and pulls. It goes taut, as though the other end were fastened to something.'],['Fisherman','That’s her.'],
  ['','All three turn, without looking, and walk. When they stop, they are standing in a ring.','ring'],['Edwin','Not quite a ring. There is a gap.']]);
}
function fillGap(s){
 if(!asleep(s)||!s.flags.rope)return result('There is nowhere in particular to stand.');
 s.flags.ring=true;return talk([
  ['','They close their eyes. The fisherman pulls.'],
  ['','Under the floor, the bell. Five strokes, a pause, then '+stroke(s)+'.'],
  ['Edwin','I have been asking who rings it. I handed him the rope.'],
  ['Student','I had never seen this street before last week.'],
  ['Edwin','Nor had I.'],
  ['Widow','You were at the front, dear.'],
  ['','One after another, they turn and go back to bed.','gone']]);
}

/* P05. Something is calling on the cut end of Line 7. Clipped on at a junction, the bell-set rings from the side the call
   comes from, so each junction rules out everything on its other side. The caller is between seven and eight: down the well. */
const JUNCTIONS=12,CALLER=7.5;
const lineStart=()=>({tried:{},climbs:0,at:0});
const sideOf=n=>n<CALLER?'up':'down';
const HEARD={up:['From further up.','Up again.','Above me. Naturally.','Higher.'],down:['From below. I have come too far.','Below me. Down again.','Lower. I walked straight past it.','From below.']};
function climb(s,n){
 const l=s.line;if(!s.flags.climb||s.flags.answered||!(n>=1&&n<=JUNCTIONS))return result('Nothing useful would come of that.');
 const side=sideOf(n),again=l.tried[n],count=Object.values(l.tried).filter(v=>v===side).length;
 l.tried[n]=side;l.at=n;if(!again)l.climbs=Math.min(99,l.climbs+1);
 let text=again?'The same as before. '+(side==='up'?'From above.':'From below.')
  :n===JUNCTIONS?'From below. There is nothing above this one but weather.'
  :n===1?'From further up. I had hoped it might be nearer.'
  :l.climbs===5?(side==='up'?'Above. So it is not at any of the junctions below me, either.':'Below. So it is not at any of the junctions above me, either.')
  :HEARD[side][count%4];
 if(l.tried[7]&&l.tried[8]&&!s.flags.between){s.flags.between=true;text='Seven rings from above. Eight rings from below. They are on opposite sides of the same square.'}
 return result(text,'Edwin',{ring:true});
}
function clip(s,id){
 const f=s.flags;if(!f.bellset)return result('I have nothing to clip to it.');
 if(f.answered)return result('I would rather not ring it again.');
 if(id==='cabinet'){const first=!f.climb;f.climb=true;s.line.at=0;return result(first?'It rings the moment I clip on, and not before. From up the hill.':'Still ringing. Still from up the hill.','Edwin',{ring:true,hill:true})}
 if(id==='junction7')return result('It rings from the hill side. That is towards junction eight.','Edwin',{ring:true});
 if(id==='junction8')return result('It rings from the harbour side. That is towards junction seven.','Edwin',{ring:true});
 if(id==='gaslamp')return result('Nothing. The gas company is not involved.');
 if(id==='gate')return result('Nothing. It is only a gate, and has very little to say.');
 if(id!=='well')return result('Nothing useful would come of that.');
 f.answered=true;return talk([
  ['','The bell stops, halfway through a ring. That is what a bell does when somebody answers.'],
  ['Edwin','Hello?'],
  ['Voice','There you are. You have been ringing all night.'],
  ['Edwin','I thought you were ringing me.'],
  ['Voice','We all thought that, at first.'],
  ['','Under the grating, a long way down, the bell. Five strokes, a pause, then '+stroke(s)+'.'],
  ['Edwin','I can hear it twice. Once in the earpiece, and once under my boots.']],{ring:'cut'});
}

/* P06. The spire is in one pane of Mabel's window and nowhere else. Held up in the square, the glass shows the old town.
   His eyes are there and his boots are not, so walking to what it shows brings him up against what is really in the way.
   Only the well stands in both. Lower the glass at the well, and the old town is still there. */
const SIGHTS={
 doors:{name:'Church doors',text:'Eleven paces to the church doors. At the twelfth, I have walked into a wall.'},
 line:{name:'The people going in',text:'I am standing among them. I put out a hand, and there is nobody. Only the outline in the paving, underfoot.'},
 tree:{name:'Old tree',text:'An old tree, quite bare. I lean on it, and it is an iron gate.'},
 sea:{name:'Open harbour',text:'The harbour, and not a wire in sight. I have walked into a telegraph pole. I shall not be mentioning it at the office.'},
 well:{name:'Well',text:'Cold stone in the glass. Cold stone under my hand. It is the first thing tonight to agree with itself.'}};
const paneStart=()=>({at:null,tries:0});
const canLook=s=>!!s.flags.pane&&!s.flags.church;
function raise(s){if(!canLook(s))return result('I have nothing to hold up.');s.pane.at=null;
 return result(s.pane.tries?'There it is again. It has not moved an inch. Nor, apparently, have I.':'No hospital. No lamp, no wires. A church, with its doors open, and people going in.')}
function approach(s,id){if(!canLook(s)||!Object.hasOwn(SIGHTS,id))return result('Nothing useful would come of that.');s.pane.at=id;return result(SIGHTS[id].text)}
function lower(s){
 if(!canLook(s))return result('I have nothing to lower.');const at=s.pane.at;
 if(at==='well'){s.flags.crossed=true;s.pane.at=null;return result('I have lowered the glass. It has not gone away.','Edwin',{to:32})}
 s.pane.tries=Math.min(99,s.pane.tries+1);s.pane.at=null;
 if(!at)return result('The hospital again. I have not moved, and neither has it.');
 return result(s.pane.tries>1?'The hospital again. My eyes were there. My boots were here all along.':{doors:'The hospital wall. I seem to have been trying to enter it by force.',line:'The square, and nobody in it. There are no footprints but mine.',tree:'The iron gate. It is still locked, and still polite about it.',sea:'The telegraph pole. We have met.'}[at]);
}
function church(s){
 if(s.flags.church)return result('Shut. I knocked. It was not the sort of silence one knocks at twice.');
 s.flags.church=true;return talk([
  ['','They go in one at a time. Nobody speaks. It is a bitter night, and nobody’s breath shows.'],
  ['Edwin','I was told that I was at the front.'],
  ['','The man in the doorway turns round.','turned'],
  ['Edwin','That is my hat.'],
  ['','He looks at the glass, and at the well behind me. Then he goes in, and the others go in after him.'],
  ['','The doors shut. Under the snow, the bell. Five strokes, a pause, then seven.','shut'],
  ['Edwin','Footprints, up to the doors. None coming back. One set of them is my size.']]);
}

/* P07. Under the hospital there is an arch that only shows where there is no light at all. By the lantern it is a shadow, and it is
   the one shadow that does not move with the lantern. More light fades it; putting the lantern out sharpens it, but Keane is
   holding the door open at the top of the steps. With both gone, the wall has a doorway in it. */
const cellarStart=()=>({lamp:'left',door:'open'});
const cellarView=s=>s.cellar.lamp!=='out'?{left:'Left',right:'Right',up:'Near'}[s.cellar.lamp]:s.cellar.door==='open'?'Door':'Dark';
const inDark=s=>cellarView(s)==='Dark';
const seeShadow=s=>{if(s.cellar.lamp==='left')s.flags.seenLeft=true;if(s.cellar.lamp==='right')s.flags.seenRight=true};
function lantern(s,verb){const c=s.cellar;
 if(verb==='carry'){seeShadow(s);c.lamp=c.lamp==='right'?'left':'right';const both=s.flags.seenLeft&&s.flags.seenRight;seeShadow(s);
  return result(both?'They all change sides again. The arch stays where it is.':'Every shadow in the place has changed sides. Except that one.','Edwin',{at:c.lamp==='right'?[1490,790,7]:[430,775,2]})}
 if(verb==='up'){c.lamp='up';return result('More light, and less arch. It does not seem to care for being looked at.')}
 if(verb==='down'){c.lamp='left';return result('Lower, and there it is again. I have known people like that.')}
 if(verb==='light'){const was=inDark(s);c.lamp='left';return result(was?'A wall. A perfectly good wall, with a shadow on it.':'Lit, and back on its hook. Keane need never know.')}
 const dark=c.door==='shut',back=c.lamp==='right'?{at:[430,775,5]}:{};c.lamp='out';
 return dark?talk([['','The lantern goes out. In the wall, a line of cold light stands up by itself.'],['Edwin','I see. It was not the dark that was hiding it.']],back):result((back.at?'Back on its hook, and out.':'Out.')+' I can still see my hand. I can see the arch a good deal better.','Edwin',back);
}
function stairDoor(s,verb){const c=s.cellar;
 if(verb==='open'){c.door='open';return result('There. I can see you again. I prefer it.','Keane')}
 const ask=[['Keane','Shut it? With you in there?'],['Edwin','If you would be so kind.']];c.door='shut';
 return c.lamp==='out'?talk([...ask,['Keane','In the dark.'],['Edwin','That is rather the idea.'],['','The door closes. In the wall, a line of cold light stands up by itself.','dark'],['Edwin','I see. It was not the dark that was hiding it.']])
  :talk([...ask,['Keane','Knock if you want anything.'],['Edwin','Much the same as before. I have only shut out Keane.']]);
}
// Solved puzzles of the second act, in whatever order: the bell has struck seven already.
const SECOND=['arch','oneseal'],COUNT=['seven','eight','nine','ten','eleven'];
const tolled=s=>COUNT[SECOND.filter(k=>s.flags[k]).length];
function arch(s){
 if(s.flags.arch)return result('Cold, and an edge to it. I have not put my hand any further in than that.');
 s.flags.arch=true;const n=tolled(s);return talk([
  ['Edwin','Cold stone, and an edge. My hand goes round the corner. I am standing in a doorway.'],
  ['Edwin','A round hole beside it, the size of a seal. A hook, for a lamp.'],
  ['Edwin','And a hollow, worn by knocking. I can feel it through the gap. It is on the other side.'],
  ['','Behind the wall, the bell. Five strokes, a pause, then '+n+'.'],
  ['Keane','Did you hear that?'],
  ['Edwin','What did it sound like to you?'],
  ['Keane',n[0].toUpperCase()+n.slice(1)+'. I have been here twenty years, and it has never got past one.']],{solved:true});
}
function keane(s){const f=s.flags;
 if(f.arch)return result('I have put the lamp back. I would rather you did not tell me how you found it.','Keane');
 if(f.keane)return result('Mind the steps. They are older than they look, and they look it.','Keane');
 f.keane=true;return talk([
  ['Edwin','I am told there is a boiler.'],
  ['Keane','There is a boiler. It is only the cellar there isn’t.'],
  ['Edwin','Where do you keep it?'],
  ['Keane','In the cellar.'],
  ['Edwin','Might I see what is behind it?'],
  ['Keane','A wall. There is a lamp lit at the bottom. I have never once let it go out.'],
  ['Edwin','Why not?'],
  ['Keane','I was asked not to.']]);
}

/* P08. Two seals: Mr Wren's, and the one out of a stranger's grave. They are one seal. Whatever is done to Mr Wren's was done to the
   other a long time ago; what is done to the other goes no further. It takes a mark of each kind, and then the wax, to show it. */
const MARKS={cross:'cross',ring:'ring',line:'line'};
const sealStart=()=>({dent:false,mark:null,old:false});
const canCompare=s=>!!s.flags.lent&&!s.flags.oneseal;
function strike(s,what,mark=null){const k=s.seals;if(!canCompare(s))return result('I have done enough to it for one night.');
 if(what==='drop'){if(k.dent)return result('Once was an experiment. Twice would be a habit.');k.dent=true;
  return result('It has landed on its rim, and has a dent. So has the other. The other had it when I came in.')}
 if(what==='mark'){if(k.mark||!Object.hasOwn(MARKS,mark))return result('One mark is quite enough to explain to Mr Wren.');k.mark=mark;
  return result('A '+mark+', quite fresh. The dirt has come away from the old one, and there is my '+mark+', worn almost smooth.')}
 if(what==='old'){if(k.old)return result('It has been through enough.');k.old=true;
  return result('A fresh scratch on the old one. I look at Mr Wren’s. Nothing. I go on looking, and it goes on being nothing.')}
 return wax(s);
}
function wax(s){const {dent,mark,old}=s.seals;
 if(mark&&old){s.flags.oneseal=true;return talk([
  ['Edwin','What I did to Mr Wren’s is in both prints. What I did to the other is in one.'],
  ['Edwin','A copy would not do that. It only goes one way. It goes the way time does.'],
  ['Edwin',dent?'Neither of them is a copy. It is one seal, and that is the far end of it.':'It is one seal. And there is a dent in the far end of it, which I have not made yet.'],
  ['Edwin','It was buried in the winter of 1760. So somebody is going to have to take it there.'],
  ['','Under the flagstones, the bell. Five strokes, a pause, then '+tolled(s)+'.'],
  ['Edwin','I shall be a good deal more careful with this one.']],{solved:true})}
 if(mark)return result('My '+mark+' is in both prints, and I only made it once. I have not tried it the other way about.');
 if(dent)return result(old?'My dent is in both prints. My scratch is in one. And the old one has a mark I have not accounted for.':'The same dent in both prints. I only made one of them. And the old one has a mark I have not accounted for.');
 if(old)return result('The same seal twice, but for a dent, a smudge, and my scratch. So far I have proved that I can scratch things.');
 return result('The same seal twice, line for line, but for a dent in the rim and a smudge. One of them has had a harder life.');
}
function wren(s,verb){const f=s.flags;
 if(verb==='give'&&!f.lent){f.met=f.lent=true;s.inventory=s.inventory.map(i=>i==='plate'?'seal':i);return talk([
  ['Edwin','I believe this is yours.'],
  ['Wren','Our pew. It was here at breakfast.'],
  ['Edwin','It was in the harbour by four. I am afraid that after that it was in a stove.'],
  ['Wren','Did it burn well?'],
  ['Edwin','Very.'],
  ['Wren','Good. It was always a cold church.'],
  ['Wren','They moved the churchyard, too. One grave had no name. A stranger, from the winter of 1760. A good coat, and a brass seal.'],
  ['Wren','A bad copy of mine. They keep it in the deeds vault, across the square. Take mine, Mr Finch, and tell me I am right.']])}
 if(f.oneseal&&!f.coat){f.coat=true;return talk([
  ['Edwin','It is not a copy. There is only the one seal.'],
  ['Wren','Then somebody takes it back.'],
  ['Edwin','Somebody in a good coat.'],
  ['Wren','I have one upstairs. I have been keeping it for best.']])}
 if(!f.met){f.met=true;return talk([
  ['Edwin','Mr Wren. You knew my name.'],
  ['Wren','I was told to expect it.'],
  ['Edwin','Told by whom?'],
  ['Wren','That is the letter I am waiting for. You have something of mine, I think.']])}
 if(!f.lent)return result('There was a pew along that wall at breakfast. You have a look of knowing about it.','Wren');
 if(f.arch)return result('A doorway? Yes. I looked for it for years. I always took a good lamp.','Wren');
 return result(f.oneseal?'It has not come yet. It is never late. I am only early.':'The vault is across from the hospital. Tell them I paid for the door.','Wren');
}

const fresh=()=>({room:1,inventory:['order'],flags:{},visited:[1],position:null,bench:benchStart(),fire:fireStart(),bell:bellStart(),dream:dreamStart(),line:lineStart(),pane:paneStart(),cellar:cellarStart(),seals:sealStart()});
function sanitise(raw){const state=fresh();if(!raw||typeof raw!=='object')return state;if(ROOMS.includes(raw.room))state.room=raw.room;
 // Strips carried by older saves are folded into the phantom printout.
 state.inventory=[...new Set(['order',...(Array.isArray(raw.inventory)?raw.inventory.filter(k=>Object.hasOwn(items,k)):[])])];
 for(const k of FLAGS)if(raw.flags?.[k]===true)state.flags[k]=true;
 state.visited=[...new Set([1,state.room,...(Array.isArray(raw.visited)?raw.visited.filter(n=>ROOMS.includes(n)):[])])];
 if(raw.position&&Number.isFinite(raw.position.x)&&Number.isFinite(raw.position.y))state.position={x:raw.position.x,y:raw.position.y,...(Number.isInteger(raw.position.face)&&raw.position.face>=0&&raw.position.face<=7?{face:raw.position.face}:{})};
 if(['old','fresh'].includes(raw.bench?.paper))state.bench.paper=raw.bench.paper;
 if(['connected','isolated'].includes(raw.bench?.line))state.bench.line=raw.bench.line;
 const f=state.flags;
 if(f.coat)f.oneseal=true;
 if(f.oneseal)f.lent=true;
 if(f.lent)f.met=true;
 if(f.met)f.phoned=true;
 {const k=raw.seals||{};if(f.lent){state.seals.dent=k.dent===true;state.seals.old=k.old===true;if(Object.hasOwn(MARKS,k.mark||''))state.seals.mark=k.mark;if(f.oneseal){state.seals.old=true;state.seals.mark??='cross'}}}
 if(f.arch||f.seenLeft||f.seenRight)f.keane=true;
 if(f.keane)f.phoned=true;
 if(f.phoned)f.wren=true;
 if(['left','right','up','out'].includes(raw.cellar?.lamp))state.cellar.lamp=raw.cellar.lamp;if(raw.cellar?.door==='shut')state.cellar.door='shut';
 if(f.wren)f.church=true;
 if(f.church)f.crossed=true;
 if(f.crossed)f.pane=true;
 if(f.pane)f.dream=f.traced=true;
 if(Object.hasOwn(SIGHTS,raw.pane?.at||''))state.pane.at=raw.pane.at;if(Number.isInteger(raw.pane?.tries)&&raw.pane.tries>0)state.pane.tries=Math.min(99,raw.pane.tries);
 if(f.traced)f.answered=true;
 if(f.answered)f.between=true;
 for(let n=1;n<=JUNCTIONS;n++)if(raw.line?.tried?.[n])state.line.tried[n]=sideOf(n);
 if(f.between)state.line.tried[7]='up',state.line.tried[8]='down';
 state.line.climbs=Object.keys(state.line.tried).length;if(Number.isInteger(raw.line?.at)&&state.line.tried[raw.line.at])state.line.at=raw.line.at;
 if(state.line.climbs)f.climb=true;
 if(f.climb)f.bellset=true;
 if(f.bellset)f.knell=true;
 if(f.dream)f.ring=true;
 if(f.ring)f.rope=true;
 if(f.rope)f.well=f.step=true;
 if(f.well||f.step||f.feet)f.knell=true;
 const carry=raw.dream?.carry;if(f.knell&&!f.rope&&Object.hasOwn(THINGS,carry||'')&&!f[THINGS[carry].flag])state.dream.carry=carry;
 if(Number.isInteger(raw.dream?.tries)&&raw.dream.tries>0)state.dream.tries=Math.min(99,raw.dream.tries);
 if(f.knell)f.found=true;
 if(f.found)f.glass=true;
 if(f.glass||f.cord)f.ruth=true;
 if(f.ruth)f.called=true;
 if(f.called)f.pewSolved=true;
 if(state.room>5&&!f.called||state.room===14&&!f.between||state.room===32&&!f.crossed||state.room===20&&!f.keane||state.room===25&&!f.phoned||state.room===17&&!f.lent){state.room=3;state.position=null}
 for(const n of [6,7,8])if(['open','shut'].includes(raw.bell?.pipes?.[n]))state.bell.pipes[n]=raw.bell.pipes[n];
 if(f.glass&&raw.bell?.bed==='aside'||f.found)state.bell.bed='aside';
 if(f.found)state.bell.pipes[8]='shut';
 if(Number.isInteger(raw.bell?.readings)&&raw.bell.readings>0)state.bell.readings=Math.min(99,raw.bell.readings);
 for(const k of ['left','right','middle'])if(raw.bell?.seen?.[k]===true)state.bell.seen[k]=true;
 if(state.flags.solved)state.flags.tested=true;
 if(state.flags.tested){state.flags.cleared=true;state.bench={paper:'fresh',line:'isolated'};add(state,'phantom')}
 if(state.flags.pewSolved)state.flags.solved=true;
 if(state.flags.burnt||state.flags.pewSolved)state.flags.warned=state.flags.burnt=true;
 if(state.flags.warned){state.flags.tested=state.flags.solved=state.flags.cleared=true;add(state,'phantom');add(state,'warning')}
 if(state.flags.burnt)add(state,state.flags.lent?'seal':'plate');state.inventory=state.inventory.filter(i=>i!==(state.flags.lent?'plate':'seal'));
 if(['open','shut'].includes(raw.fire?.stove))state.fire.stove=raw.fire.stove;
 if(['on','off'].includes(raw.fire?.lamp))state.fire.lamp=raw.fire.lamp;
 if(['stove','lamp','pew'].includes(raw.fire?.smoke))state.fire.smoke=raw.fire.smoke;
 if(state.fire.smoke==='stove'&&state.fire.stove==='shut'||state.fire.smoke==='lamp'&&state.fire.lamp==='off')state.fire.smoke='pew';
 if(Number.isInteger(raw.fire?.tries)&&raw.fire.tries>0)state.fire.tries=Math.min(99,raw.fire.tries);
 return state}
function add(s,id){if(!s.inventory.includes(id))s.inventory.push(id)}
function result(text,speaker='Edwin',extra={}){return {text,speaker,...extra}}
// stage: how the room is set from this line on.
function talk(lines,extra={}){return {lines:lines.map(([speaker,text,stage])=>({speaker,text,...(stage?{stage}:{})})),...extra}}
function itemText(s,id){const m=s.seals?.mark;if(id==='seal'&&s.flags.oneseal)return 'A brass seal, with my '+m+' on it. The same one is on a table in the deeds vault. I do not care to think about it for long.';return items[id]?.text||'Nothing to examine.'}
function examineItem(s,id){if(!s.inventory.includes(id))return result('I do not have that.');if(id==='order')s.flags.orderRead=true;return result(itemText(s,id))}
const CLIPS=['cabinet','junction7','junction8','well','gate','gaslamp'];
function verbs(s,o){if(CLIPS.includes(o.id))return s.flags.bellset&&!s.flags.answered?['clip','look']:['look'];
 if(o.id==='window'&&bothDone(s)&&!s.flags.pane)return ['look','take'];if(o.id==='front')return ['enter','look'];
 if(o.id==='wren')return s.flags.lent?['talk','look']:['give','talk','look'];if(o.id==='seals')return canCompare(s)?['compare','look']:['look'];
 if(o.id==='lantern'||o.id==='farlantern')return {left:['carry','up','out','look'],right:['carry','out','look'],up:['down','out','look'],out:['light','look']}[s.cellar.lamp];if(o.id==='stairdoor')return [s.cellar.door==='open'?'shut':'open','look'];
 if(o.id==='report'||o.id==='card'||o.id==='ledger')return ['look'];if(o.id==='stove'||o.id==='lamp')return ['toggle','look'];if(o.id==='pew')return burning(s)?['move','look']:['look'];
 if(Object.hasOwn(PLACES,o.id)){const own=o.id==='locker'&&s.flags.glass?['look']:o.verbs;return canStand(s,o.id)?['stand',...own]:own}
 if(Object.hasOwn(SLEEPERS,o.id))return s.dream.carry?['give','look']:['look'];if(Object.hasOwn(THINGS,o.id))return ['take','look'];if(o.id==='ring')return ['fill','look'];
 if(o.id==='ruth')return ['talk','look'];if(o.id==='mabel')return ['talk','look'];if(o.id==='socket'||o.id==='benchregister')return ['test','look'];return o.verbs}
// Once Mabel has heard about the strip, the counter's register prints the fire warning, over and over, until there has been a fire.
const restarted=s=>!!s.flags.solved&&!s.flags.burnt;
const bothDone=s=>!!s.flags.dream&&!!s.flags.traced;
const present=(s,o)=>{const aside=s.bell.bed==='aside',up=asleep(s);
 if(Object.hasOwn(SLEEPERS,o.id))return up&&!s.flags.rope;if(Object.hasOwn(THINGS,o.id))return up&&!s.flags[THINGS[o.id].flag]&&s.dream.carry!==o.id;if(o.id==='ring')return up&&!!s.flags.rope;
 if(up&&['desk8','radiator8','bed','bedaside','locker','gap'].includes(o.id))return false; // nobody looks at the furniture
 if(o.id==='junction7'||o.id==='junction8')return !s.flags.wren;if(o.id==='gate')return !s.flags.keane;
 return ({wrenhouse:!!s.flags.phoned,vault:!!s.flags.lent,lantern:s.cellar.lamp!=='right',farlantern:s.cellar.lamp==='right',keane:!!s.flags.phoned,cellar:!!s.flags.keane,shade:!inDark(s),arch:inDark(s),people:!s.flags.church,pew:!s.flags.burnt,counterregister:restarted(s),steps:!!s.flags.called,square:!!s.flags.between,bed:!aside,locker:!aside,bedaside:aside,gap:aside})[o.id]??true};
const flavour={
 boat:'A fishing boat. Its captain appears to have sensibly gone indoors.',
 harbour:'Kingsport. A town apparently built uphill to discourage visitors.',
 chart:'The coastline appears remarkably definite. How comforting.',
 map:'A cable plan. Line 7 runs up to Central Hill, and stops there.'
};
function act(s,o,verb,item=null){
 if(!o)return result('There is nothing to investigate there.');
 if(o.id==='counterregister'&&restarted(s))return warning(s);
 if(verb==='walk'&&o.to){
  if(o.id==='bench'&&!s.flags.cleared)return result('The exchange is for staff. I should speak to Mabel at the counter.');
  return {to:o.to};
 }
 if(verb==='look'){
  switch(o.id){
   case 'ledger':s.flags.harbourLog=true;return result('“4:00. Margaret Ann in. One church pew, taken up at the harbour mouth. Dry. Gone to ask the parish whose it is. — Ellis.”');
   case 'boat':return result(s.flags.harbourLog?'Margaret Ann. There is snow on every inch of her deck, except for one long, narrow patch.':flavour.boat);
   case 'stove':if(burning(s)&&s.fire.smoke==='stove')return result('The door has dropped open. It is spitting sparks across the boards, all in one direction.');
    return result(s.flags.burnt?'White ash. It is not warm.':'The first piece of equipment here to be doing precisely what it was designed for.');
   case 'lamp':return result(burning(s)&&s.fire.smoke==='lamp'?'Smoke from the shade. The bulb is cold.':'A good lamp. Ellis reads late, or worries late.');
   case 'pew':return result(burning(s)?(s.fire.smoke==='pew'?'It is smoking gently, from inside the grain. Whatever I do, it comes back to this.':'Everything in here that sparks is sparking towards it.'):'A church pew, against the wall. It was in the sea this afternoon. It is perfectly dry.');
   case 'report':s.flags.report=true;return result('Inspector: “Old marks on old paper.” Foreman: “Crossed wires.” Neither has troubled the machine by testing it.');
   case 'card':s.flags.cardRead=true;return result('“RED PLUG: incoming line. IVORY: this register only.” And underneath: “Change paper when used.” Nobody has.');
   case 'socket':case 'benchregister':return result(s.flags.tested?'It is quiet now. I find I would rather it were not looking at me.':'The paper is used and the red plug is in. Just as they left it.');
   case 'cabinet':s.flags.broken=true;if(s.flags.answered)return result('Quiet, now. I suppose the call was taken.');if(s.flags.knell)return result('Cut clean through, and tagged. The end that goes up the hill is trembling.');return result('LINE 7. CENTRAL HILL. Cut clean through, and tagged. Nothing can come down this.');
   case 'window':if(s.flags.pane)return result(s.flags.church?'One pane short. The hill looks better without it.':'The hill, through the gap. No spire. I have that under my arm.');
    if(bothDone(s))return result('The spire is in that one pane, and nowhere else in Kingsport. The putty is loose.');if(s.flags.knell)return result('I have stopped looking out of that window.');{const again=s.flags.noSpire;s.flags.spire=true;return result(again?'The spire is still there. From the lane, it was not.':'A handsome spire, up on the hill.')}
   case 'hill':if(s.flags.spire){s.flags.noSpire=true;return result('Central Hill Hospital. No spire. I must have had the wrong angle.')}
    return result('Central Hill Hospital. The largest building in town, and the only one nobody has mentioned.');
   case 'counter':return result(s.flags.found?'The little brass bell has stopped trembling. It looks embarrassed.':'A form, a pen, a little brass bell. The bell is trembling.');
   case 'plan':return result('Three floors, two wings, and no cellar on this side. They have been careful to say so.');
   case 'clock6':return result('Twenty past four. Kingsport does not keep the time so much as collect it.');
   case 'radiator6':case 'radiator7':case 'radiator8':return result(s.bell.pipes[PLACES[o.id]]==='open'?'It hums. One can feel it in the teeth.':'Quiet, and cooling.');
   case 'widow':return result(s.flags.well?'Water runs through her fingers, and she lets it. She has stopped hauling.':'Down, and up again, hand over hand. Whatever it is, it is heavy, and it is not here.');
   case 'student':return result(s.flags.step?'One foot up on the stool. He looks like a man waiting for a door to open.':'He lifts one foot, finds nothing under it, and puts it back. Then he tries again.');
   case 'fisherman':return result('Both arms up, then down with all his weight. I have only ever seen that done on a Sunday.');
   case 'jug':case 'stool':case 'cord':return result(THINGS[o.id].look);
   case 'ring':return result('A gap, about one engineer wide.');
   case 'ruth':return result('Somebody in a cap, moving very quietly about behind the frosted glass.');
   case 'board':return result(s.flags.found?'Every flap is up. Nobody is ringing.':'One little flap for each bed. Number four keeps dropping by itself.');
   case 'desk7':return result('The night ledger. Bed four, every few minutes. Nobody has written down what it wanted.');
   case 'desk8':return result(s.flags.found?'The ink has gone flat again.':'A blotter, a pen, an inkwell. There are rings in the ink.');
   case 'locker':return result(s.flags.glass?'A jug of water, shivering.':'Water, for a patient who is not there. The surface is shivering.');
   case 'bed':return result('Made up fresh, and empty. The castors are rattling against the boards.');
   case 'bedaside':return result('It has stopped rattling, now that it is over there.');
   case 'gap':if(bothDone(s)&&!s.flags.pane)return result('A glass. It shows me what is underneath. I do not think it is the glass I was told to bring.');return result(s.flags.found?'I have left the glass where it is. I would sooner know.':'The boards are paler here. They are also, very slightly, moving.');
   case 'well':return result(s.flags.answered?'The grating is still shut. I checked. Twice.':s.flags.dream?'A well, with an iron grating over it. So there is one.':'A well, with an iron grating over it, and no bucket. Nobody has drawn water here for years.');
   case 'wren':return result('Seventy, I should say, and dressed for company. I do not think he means me.');
   case 'patch':return result('A clean patch, eight feet long. Something stood here for some twenty years, and left this morning.');
   case 'studydesk':return result('One drawer, locked. He moves his hand to it whenever I look at it.');
   case 'grate':return result('A very small fire, and a great deal of ash. He has been burning paper.');
   case 'deeds':return result('“Churchyard, removal of. One grave, no name. A stranger, winter of 1760. Good coat. Brass seal, bent at the rim.”');
   case 'drawers':return result('Everything anybody in Kingsport has ever owned. It is in better order than they are.');
   case 'seals':return result(s.flags.oneseal?'It looks a hundred and sixty-nine years older than the one in my satchel. It is.':'The seal from the grave. Black, and worn, with a dent in its rim, and a mark under the dirt that I cannot make out.');
   case 'keane':return result(s.flags.keane?'He is looking at the gate, in case it shuts.':'A large man in a red hat, standing in front of a locked gate. He has the air of being the lock.');
   case 'lantern':case 'farlantern':return result(s.cellar.lamp==='out'?'Out, and still warm.':'A good brass lantern. The handle is worn quite flat. Somebody has been filling it for a very long time.');
   case 'shade':{seeShadow(s);return result({Left:'The shadow of an arch. I have looked round twice for the arch.',Right:'The shadow of an arch, still. The lantern has moved. It has not.',Near:'One can hardly make it out. The lantern is doing its best, which seems to be the trouble.',Door:'Darker than the dark round it. There is still some light from somewhere, and it does not like it.'}[cellarView(s)])}
   case 'arch':return result('A pointed arch, and a line of light down the middle. It is not lighting anything up so much as letting it be seen.');
   case 'line7':return result('Line 7. Down the well, through the ceiling, and into a solid wall. I admire its determination.');
   case 'boiler':return result('It is hot, and it hums. Seven people are asleep above it, and nobody up there believes in it.');
   case 'stairdoor':return result(s.cellar.door==='open'?'Keane, holding the door open for me with a lamp in his hand. It is most considerate of him, and rather bright.':'Shut. I can hear him breathing on the other side of it.');
   case 'people':return result('Dark coats, and their backs to me. They have been waiting a long time, and do not mind.');
   case 'front':return result(s.flags.church?'Shut. There is snow on the handles.':'Firelight, and a great many people sitting very still. There is a man in the doorway.');
   case 'houses':return result('Lamps in the windows, and smoke from the chimneys. Nobody has ever drawn a curtain here.');
   case 'junction7':return result('Junction seven. The cable comes down the pole, and goes under the paving.');
   case 'junction8':return result('Junction eight. The cable comes up out of the paving, and goes on round the hospital.');
   case 'gate':return result('Locked, and polite about it.');
   case 'gaslamp':return result('A gas lamp. The only thing on this hill that has not surprised me.');
   case 'footprint':return result('The outline of a building, in the paving. Long and narrow. Somebody took the church away and kept the edges.');
   case 'frontdoor':return result('The front of the hospital. Engineers are sent round by the side.');
   case 'mabel':return result('Mabel looks as though she has been explaining the same fault since breakfast.');
   default:return result(flavour[o.id]||'A perfectly ordinary object. A rarity around here.');
  }
 }
 if(o.id==='keane')return keane(s);if(o.id==='wren')return wren(s,verb);
 if(o.id==='seals'&&verb==='compare')return result('Mr Wren’s on the left. On the right, the bad copy, with a dent in its rim, and a mark I cannot make out for dirt.','Edwin',{seals:true});
if(o.id==='lantern'||o.id==='farlantern')return lantern(s,verb);if(o.id==='stairdoor')return stairDoor(s,verb);if(o.id==='arch')return arch(s);
 if(o.id==='shade'){seeShadow(s);return result('Stone, and quite flat. It is a wall. It is only the shadow that thinks otherwise.')}
 if(verb==='enter'&&o.id==='front')return church(s);
 if(verb==='talk'&&o.id==='people')return result('Good evening. No? No. I might as well be weather.');
 if(verb==='take'&&o.id==='window'&&bothDone(s)&&!s.flags.pane){s.flags.pane=true;return talk([
  ['','The pane lifts out in one piece. Behind it there is a hill, and no spire.'],
  ['Mabel','That is my window.'],
  ['Edwin','One pane of it. The spire is in the glass. It is not on the hill.'],
  ['Mabel','Then bring it back when you have finished with it. That draught is coming from somewhere, and it is not the street.']])}
 if(verb==='clip'&&CLIPS.includes(o.id))return clip(s,o.id);
 if(verb==='toggle'&&(o.id==='stove'||o.id==='lamp'))return toggle(s,o.id);
 if(verb==='bring')return movePew(s,o.id);
 if(verb==='stand')return stand(s,o.id);
 if(verb==='give')return give(s,o.id);
 if(verb==='fill')return fillGap(s);
 if(verb==='take'&&Object.hasOwn(THINGS,o.id)){if(!asleep(s))return result('I had better leave that where it is.');s.dream.carry=o.id;return result(THINGS[o.id].take)}
 if(verb==='valve'&&o.id.startsWith('radiator'))return valve(s,o.id);
 if(verb==='push'&&o.id==='bed')return pushBed(s);
 if(verb==='take'&&o.id==='locker'){
  if(!s.flags.ruth)return result('I had better ask somebody before I start borrowing things.');
  if(s.flags.glass)return result('I have the glass already.');
  s.flags.glass=true;return result('It will not go in the satchel. I have tried that before. I shall carry it.');
 }
 if(verb==='pull'&&o.id==='board'){
  if(s.flags.found)return result('Nobody is ringing.');
  if(!s.flags.ruth)return result('Somebody is working behind the glass. I should ask before I pull anything out.');
  s.flags.cord=true;return result('Bed four’s cord is out. The flap for bed four drops anyway. So it is not the wires. It never is.');
 }
 if(verb==='talk'&&o.id==='ruth')return ruth(s);
 if(verb==='talk'&&o.id==='mabel')return mabel(s);
 if(verb==='test'&&(o.id==='socket'||o.id==='benchregister')){
  if(s.flags.tested)return result('It is quiet now. I should tell Mabel, while it stays that way.');
  return result('What is making it print?','Edwin',{experiment:true});
 }
 if(verb==='use'){
  if(item&&!s.inventory.includes(item))return result('I do not have that item.');
  if(o.id==='mabel'&&item)return mabel(s);
  if(o.id==='socket'||o.id==='benchregister')return act(s,o,'test');
  return result('That is not going to help with '+o.name.toLowerCase()+'.');
 }
 return result('Nothing useful would come of that.');
}
/* The player sees it print: the first line is Mabel reading the strip aloud, and the rest follows once it is torn off. */
function warning(s){
 const first=!s.flags.warned,strip=['Mabel','FIRE HARBOUR OFFICE. ONE PEW. DRY.'];
 if(!first)return talk([strip],{strip:true});
 s.flags.warned=true;s.fire=fireStart();add(s,'warning');
 return talk([strip,
  ['Edwin','Is there a fire at the harbour office?'],
  ['Mabel','I can see the roof from here. No. There is not.'],
  ['Edwin','Then there is still time to make it wrong.'],
  ['Mabel','Ellis is up at the parish, and he never locks the door. Go. I should like it to be wrong about something.']],{strip:true});
}
function mabel(s){
 const f=s.flags;
 if(!f.cleared){f.cleared=true;return talk([
  ['Mabel','Line 7. They cut the cable three weeks ago. It has printed every day since.'],
  ['Mabel','The inspector says it is old marks on old paper. The foreman says crossed wires. Neither stayed to watch.'],
  ['Edwin','And you?'],
  ['Mabel','I say it stops, or I do. The bench is through the rear door.']])}
 if(!f.tested)return result('Old paper, says the inspector. Crossed wires, says the foreman. Bring me something neither of them can say.','Mabel');
 if(!f.solved){f.solved=true;return talk([
  ['Mabel','Clean paper, and the line out?'],
  ['Edwin','And it still printed. It printed what I was about to say.'],
  ['Mabel','I shall file it under Something Else.'],
  ['','Up on the hill, a bell. Five strokes, a pause, then two.'],
  ['Mabel','There is no bell on the hill. And that is the register, starting again.']],{solved:true})}
 if(!f.warned)return warning(s);
 if(!f.burnt)return result(s.fire.tries?'It has printed the same line again. It seems quite sure of itself.':'Why are you still here? Harbour office. Along the pier.','Mabel');
 if(!f.pewSolved){f.pewSolved=true;return talk([
  ['Mabel','The harbour windows went white. You said you would stop it.'],
  ['Edwin','I did stop it. That was how.'],
  ['Mabel','I logged that message at twenty past six. When did you light the thing?'],
  ['Edwin','Half past five, by Ellis’s clock.'],
  ['Mabel','Then one of them is an hour out. Not mine. I set it at noon, by the wire.'],
  ['Edwin','Which wire?'],
  ['','Neither of them looks at the register. Up on the hill, the bell: five strokes, a pause, then three.']],{solved:true})}
 if(!f.called){f.called=true;return talk([
  ['Mabel','That was the hospital. Their night bell will not stop. They would like an engineer.'],
  ['Edwin','I am a telegraph engineer.'],
  ['Mabel','I said so. They said you would do. The steps are at the end of the lane.']])}
 if(f.knell&&!f.bellset){f.bellset=true;return talk([
  ['Mabel',f.ring?'Five, was it? I have stopped writing it down. This is something else.':'Four, was it? I had it down as three. Never mind that. This is something else.'],
  ['Mabel','The cabinet in the lane is ringing. Line 7.'],
  ['Edwin','Line 7 is cut.'],
  ['Mabel','Our end is. It is the other end that is ringing. There are twelve junctions between here and the top of the hill.'],
  ['Mabel','Take the bell-set. Clip it on, and it rings from whichever side they are calling.'],
  ['Edwin','And if I answer?'],
  ['Mabel','Nobody has ever answered Line 7. Do let me know.']])}
 if(f.answered&&!f.traced){f.traced=true;return talk([
  ['Mabel','Well? Where does it end?'],
  ['Edwin','Yes.'],
  ['Mabel','Yes what?'],
  ['Edwin','A well. In the square. The line goes down it.'],
  ['Mabel','Nobody runs a telegraph line down a well.'],
  ['Edwin','Somebody did. Somebody else picked it up, and told me that I was the one ringing.'],
  ['Mabel','And were you?'],
  ['Edwin','It never rang until I clipped on. Not once.']],{solved:true})}
 if(f.church&&!f.wren){f.wren=true;return talk([
  ['Mabel','That was a whole pane when you took it.'],
  ['Edwin','There is a church in the square. It has a congregation.'],
  ['Mabel','There was a church. They pulled it down, and sold the pews for firewood.'],
  ['Edwin','All of them?'],
  ['Mabel','All but one. Mr Wren would not part with his.'],
  ['Edwin','One pew. Dry.'],
  ['Mabel','He telephones every evening, to ask whether there is anything on Line 7. I tell him it is cut.'],
  ['Edwin','And what does he say?'],
  ['Mabel','That he can wait.']],{solved:true})}
 if(f.wren&&!f.phoned){f.phoned=true;return talk([
  ['','The telephone rings.'],
  ['Mabel','That will be him. He has never once been late. You take it.'],
  ['Wren','Is there anything on Line 7?'],
  ['Edwin','There is a church on it.'],
  ['','For a moment there is nothing but the wire.'],
  ['Wren','You are not the young lady.'],
  ['Edwin','No.'],
  ['Wren','Then it is tonight. Come to the house. I am waiting for a letter.'],
  ['Edwin','At this time of night?'],
  ['Wren','It is the one on the lane with a light in it. And somebody, Mr Finch, ought to look behind the hospital’s boiler.'],
  ['Edwin','The plan does not show a boiler.'],
  ['Mabel','He has rung off.'],
  ['Edwin','I do not believe I told him my name.']],{ring:'phone'})}
 if(tolled(s)!=='seven'&&tolled(s)!=='eight'){f.fist=true;return result('Whoever is on Line 7 sends a little like you. He hurries his fours.','Mabel')}
 if(f.arch)return result('So there is a cellar. I shall have to practise looking surprised.','Mabel');
 if(f.phoned)return result('The radiators up there are always hot. I suppose I never asked what with.','Mabel');
 if(f.pane)return result('Do bring it back. I had grown used to having a church.','Mabel');
 if(f.traced)return result(f.ring?'Six. I had not even asked.':'Five. I have stopped writing it down.','Mabel');
 if(f.bellset)return result('Start at the cabinet in the lane. If it rings from above, go up. I believe that is the whole of the training.','Mabel');
 return result('I have stopped the clock. It seemed the polite thing to do.','Mabel');
}
function ruth(s){
 const f=s.flags;
 if(!f.ruth){f.ruth=true;return talk([
  ['Ruth','You are the engineer? Quietly, please. I have seven asleep.'],
  ['Ruth','It is bed four. It has rung every few minutes since supper.'],
  ['Edwin','And what does bed four want?'],
  ['Ruth','Nothing. Bed four is empty. It has been empty since Sunday.']])}
 if(!f.found)return result(!f.cord&&!f.glass?'It has gone again. Even the water by that bed shivers when it rings.':f.glass?'What are you doing with that glass? No. Do not tell me, if it is helping.':'If it is not the wires, Mr Finch, then something is shaking it.','Ruth');
 if(!f.knell){f.knell=true;return talk([
  ['Ruth','They all rang. Every glass on the ward. What is it?'],
  ['Edwin','A bell. Under bed four.'],
  ['Ruth','There is nothing under bed four. There is no cellar on this side.'],
  ['Edwin','Five strokes, a pause, and then four.'],
  ['','Behind the frosted glass, she sits down.'],
  ['Ruth','That is a knell. Five for a woman. Then one for every year of her age.'],
  ['Edwin','It was three, this evening.'],
  ['Ruth','Then you miscounted. The dead do not have birthdays, Mr Finch.']],{solved:true})}
 if(!f.feet&&!f.ring){f.feet=true;return talk([
  ['Ruth','Listen. There are feet on the ward.'],
  ['Edwin','I thought you had seven asleep.'],
  ['Ruth','I have. Three of them are standing up.'],
  ['Ruth','A widow from Water Street, a student from Arkham, and a fisherman. They have never met.'],
  ['Ruth','Do not wake them, Mr Finch. Find out what they want.'],
  ...(f.bellset?[]:[['Ruth','And your cable office has telephoned. Something is ringing that should not be. I said that made two of us.']])])}
 if(!f.ring)return result('Are they still up? Gently, then. Whatever they are doing, they mean it.','Ruth');
 if(!f.dream){f.dream=true;return talk([
  ['Ruth','All asleep, and all lying down. What did they want?'],
  ['Edwin','A well, a step and a bell rope. They were all in the same street.'],
  ['Ruth','Which street?'],
  ['Edwin','I do not know. They seem to think I walk at the front of it.'],
  ['Ruth','Then I should sleep with my boots on, if I were you.']],{solved:true})}
 if(!f.bellset)return result('Your cable office has telephoned again. I said you were popular tonight.','Ruth');
 return result('Seven asleep, and seven lying down. I have started counting both.','Ruth');
}
/* Bench controls. Changing the setup never prints; only waiting does. */
function setBench(s,part){
 if(s.flags.tested)return result('It has had its say.');
 if(!s.flags.cleared)return result('I should speak to Mabel first.');
 if(part==='paper'){s.bench.paper=s.bench.paper==='old'?'fresh':'old';return result(s.bench.paper==='fresh'?'A clean strip. Not a mark on it.':'The used strip goes back in, marks and all.')}
 if(part==='line'){s.bench.line=s.bench.line==='connected'?'isolated':'connected';return result(s.bench.line==='isolated'?'Red plug out. Nothing is coming in from anywhere.':'Red plug in. The register can hear the town again.')}
 return result('Nothing useful would come of that.');
}
function runBench(s){
 if(s.flags.tested)return result('It has had its say.');
 if(!s.flags.cleared)return result('I should speak to Mabel first.');
 const id=trialId(s.bench),t=trials[id];s.flags[t.flag]=true;if(id==='fresh-isolated')add(s,'phantom');
 return result(id==='fresh-isolated'?'That ought to do it.':'Now we wait.','Edwin',{trial:id});
}
/* Once the knell has been told, two things are open at once: the feet on the ward (P04) and the call on Line 7 (P05). */
function wardThread(s){const f=s.flags;
 if(f.dream)return null;
 if(f.ring)return 'Tell the nurse they have gone back to bed.';
 if(f.rope)return 'They are standing in a ring, with a gap in it.';
 if(f.well&&f.step)return 'Two of them have what they wanted. The fisherman is still reaching.';
 if(f.feet||f.well||f.step)return s.dream.tries>=3?'They do not want waking. Each of them is missing something, and it is somewhere on this ward.':'Three people are asleep on their feet, and busy. What are they doing?';
 return 'There are feet on the ward. The nurse has heard them too.';
}
function lineThread(s){const f=s.flags;
 if(f.traced)return null;
 if(f.answered)return 'Tell Mabel where Line 7 ends.';
 if(f.between)return 'Seven says it is further on. Eight says I have passed it.';
 if(f.climb)return s.line.climbs>=4?'Every junction I try rules out all the others on one side of it.':'Somebody up the hill is calling on Line 7. Find out where from.';
 if(f.bellset)return 'Clip the bell-set to the cut cable in the lane.';
 return 'The cable office has telephoned the hospital. Mabel wants me.';
}
function sealThread(s){const f=s.flags,k=s.seals;
 if(f.oneseal)return null;
 if(k.mark&&k.old)return 'I have marked both seals. I should like to see them side by side in wax.';
 if(k.mark||k.dent||k.old)return 'What I do to one seal is not always done to the other. I should like to know which way it goes.';
 if(f.lent)return 'Mr Wren’s seal, and a bad copy of it, in the deeds vault across the square. He would like to be told he is right.';
 return 'Mr Wren’s house is on the lane. I have a brass plate of his, and some explaining to do.';
}
function cellarThread(s){const f=s.flags;
 if(f.arch)return null;
 if(f.keane)return s.cellar.lamp==='out'?'The less light there is, the more arch. I should like to see it with none at all.':f.seenLeft&&f.seenRight?'One shadow does not move with the lantern. I cannot find what is casting it.':'Behind the boiler there is a wall, and on the wall there is a shadow. I should like to know what of.';
 return 'I am to look behind a boiler, in a hospital with no cellar. I might try the iron gate in the square.';
}
// In a room, the thread that belongs there, or the other once it is done. The notebook asks for both.
function objective(s,both=false){const f=s.flags;
 if(f.knell){const ward=wardThread(s),line=lineThread(s);
  if(f.phoned){const seal=sealThread(s),cellar=cellarThread(s);if(!seal&&!cellar)return 'There is a doorway, and there is one seal. Mr Wren is still waiting for his letter.';if(both)return [seal,cellar].filter(Boolean).join(' ');return s.room===20||s.room===14&&!f.lent?cellar||seal:seal||cellar}
  if(f.wren)return 'Mr Wren telephones every evening about a line that is cut. I should like to be there when he does.';
  if(f.church)return 'I ought to take Mabel what is left of her window.';
  if(f.crossed)return 'I lowered the glass, and the church stayed. They are still going in.';
  if(f.pane)return s.pane.tries>1?'Wherever I lower it, I am where my boots are. I want a place where my boots and my eyes agree.':'A pane of glass with a church in it. I should like to hold it up in the square.';
  if(!ward&&!line)return 'Three strangers dreamed of a well, and Line 7 goes down one. I was told to bring the glass. Which glass?';
  if(both)return [ward,line].filter(Boolean).join(' ');
  return s.room>=6&&s.room<=8?ward||line:line||ward}
 if(f.found)return 'Tell the nurse what is under bed four.';
 if(f.glass){const b=s.bell;
  if(b.bed==='aside')return b.pipes[8]==='open'?'The bed is out of the way. Now the only noise in here is the heating.':'Stand the glass where the bed was.';
  if(b.seen.left&&b.seen.right)return 'At the desk the rings come from the right. By the locker, from the left.';
  if(b.readings>=3&&b.pipes[8]==='open')return 'The radiators hum loudly enough to drown anything else.';
  return 'Rings run away from whatever makes them. Stand the glass on things, and see.'}
 if(f.ruth)return 'Bed four is ringing, and bed four is empty. Something is shaking the bell.';
 if(f.called)return 'The hospital’s night bell will not stop. The steps are at the end of the lane.';
 if(f.pewSolved)return 'Mabel’s telephone is ringing.';
 if(f.burnt)return 'Tell Mabel there has been a fire after all.';
 if(f.warned)return s.fire.tries>=5?'It says there will be a fire. It does not say it must be a bad one.':s.fire.tries>=2?'Each time I stop the fire in one place, it starts in another.':'The register says the harbour office will burn. Make it wrong.';
 if(f.solved)return 'The register on the counter has started again, all by itself. See what it prints.';
 if(f.tested)return 'Tell Mabel what the register did.';
 if(!f.cleared)return 'Find the cable office and ask Mabel about Line 7.';
 return 'Find out what is making the register print.'}
function journal(s){
 const f=s.flags,entries=[['Assignment','A telegraph register prints with its line disconnected. Make it stop.']];
 const note=(on,text)=>{if(on)entries.push(['Evidence',text])};
 note(f.cleared,'The inspector blames old marks on old paper. The foreman blames crossed wires.');
 note(f.broken,'Line 7 is cut clean through, in the lane.');
 note(f.tested,'Clean paper, red plug out. It printed THAT OUGHT TO DO IT, and then I said so.');
 note(f.noSpire,'There is a church spire on the hill, seen from the cable office. There is none, seen from the lane.');
 note(f.warned,'The register reported a fire at the harbour office before there was one.');
 note(f.burnt,'I could not prevent the fire. I could choose where it burned.');
 note(f.burnt,'The pew belonged to a family called Wren.');
 note(f.pewSolved,'The two office clocks are exactly an hour apart. Mabel sets hers by the wire.');
 note(f.ruth,'The hospital’s night bell rings for bed four. Bed four is empty.');
 note(f.cord,'I pulled out bed four’s cord. It still rang.');
 note(f.found,'There is a bell under the ward, where the plan shows no cellar.');
 note(f.knell,'Five strokes for a woman, then her age. Two, then three, now four.');
 note(f.pewSolved,'Bed four has asked to be moved. (My handwriting. I did not write this.)');
 note(f.knell,'There is a place left for me in the ring. (My handwriting again.)');
 note(f.feet,'Three patients are walking in their sleep. They have never met.');
 note(f.well,'The widow was drawing water from a well.');
 note(f.step,'The student was looking for the step up to a door.');
 note(f.ring,'The fisherman had a bell rope, once I had given him one. The bell struck once more than before.');
 note(f.dream,f.answered?'The well is still there. Start from the well. (My handwriting. I had only just come from it.)':'The well is still there. Start from the well. (My handwriting. I do not know of any well.)');
 note(f.bellset,'Somebody is calling on the cut end of Line 7.');
 note(f.between,'The call comes from between junctions seven and eight, in the square.');
 note(f.answered,'Line 7 goes down the well. Somebody answered it. The bell struck once more than before.');
 note(f.traced,'The line only ever rang when I clipped on to it.');
 note(f.traced,'Bring the glass with you. (My handwriting. I do not know which glass.)');
 note(f.pane,'The spire is in one pane of Mabel’s window, and not on the hill.');
 note(f.crossed,'Two towns stand in one square. The well is the only thing in both.');
 note(f.church,'The man at the church door was wearing my hat. The bell struck seven.');
 note(f.wren,'The church was pulled down. Mr Wren kept one pew. He telephones about Line 7 every evening.');
 note(f.wren,'It is easier to see with the lamp out. (My handwriting. The lamp was on.)');
 note(f.phoned,'Mr Wren knew my name. He is waiting for a letter.');
 note(f.keane,'There is a cellar after all. Its lamp has never been let out.');
 note(f.seenLeft&&f.seenRight,'One shadow in the cellar stays where it is, wherever the lantern goes.');
 note(f.arch,'In the dark, the shadow is a doorway. My own light was hiding it. The bell struck once more than before.');
 note(f.arch,'It is open already, from the other side. (My handwriting. I had not thought of that.)');
 note(f.lent,'Mr Wren’s pew was in his study at breakfast. He has lent me his seal.');
 note(f.oneseal,'There is one seal. What I do to Mr Wren’s has already happened to the other. It does not go the other way.');
 note(f.coat,'Somebody has to take the seal back to 1760. Mr Wren has a coat.');
 note(f.oneseal,'It was a good coat. (My handwriting. I never saw it.)');
 note(f.fist,'Mabel says that whoever is on Line 7 sends a little like me. He hurries his fours.');
 return entries;
}
return {MARKS,strike,canCompare,cellarView,SIGHTS,canLook,raise,approach,lower,JUNCTIONS,sideOf,climb,SLEEPERS,THINGS,asleep,PLACES,canStand,reading,items,trials,trialId,present,restarted,burning,fresh,sanitise,verbs,act,setBench,runBench,itemText,examineItem,objective,journal}
});
