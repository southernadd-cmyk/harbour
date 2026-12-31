(() => {
'use strict';
const M=DrownedMovement,S=DrownedStory,el=id=>document.getElementById(id),stage=el('scene'),backgroundCanvas=el('background'),actors=el('actors'),ctx=actors.getContext('2d'),caption=el('speech-caption'),dialogue=el('dialogue'),loading=el('loading'),label=el('hotspot-label'),overlay=el('overlay');
const SAVE='drowned-hour-opening-v1',PREF='drowned-hour-controls-v1';
function read(key){try{return JSON.parse(localStorage.getItem(key))}catch{return null}}
function write(key,v){try{localStorage.setItem(key,JSON.stringify(v))}catch{}}
let state=S.sanitise(read(SAVE)),prefs=read(PREF)||{};
let one=!!prefs.one,voice=!!prefs.voice,reduced=typeof prefs.reduced==='boolean'?prefs.reduced:matchMedia('(prefers-reduced-motion: reduce)').matches;
let room=state.room,player=M.createPlayer(room),bg=null,busy=true,ready=false,menu='world',options=[],selected=0,object=null,chosenItem=null,activeCue=0,cuePlaying=false;
let previous=0,sceneTime=0,scanClock=0,paused=false,speechToken=0,speechTimeout=null,readingLine=false,holder=new Set(),loadToken=0,lastFocusSpeech=0;
const sheet=new Image();
function save(){state.room=room;state.position={x:player.x,y:player.y};write(SAVE,state)}
function savePrefs(){write(PREF,{one,voice,reduced})}
function cancelSpeech(){
 ++speechToken;clearTimeout(speechTimeout);readingLine=false;
 try{window.speechSynthesis?.cancel()}catch{}
}
const titleScreen=window.HarbourTitle({
 get reading(){return readingLine},
 get prefs(){return {one,voice,reduced}},
 setPrefs(changes){({one,voice,reduced}={one,voice,reduced,...changes});savePrefs()},
 saved(){
  const data=read(SAVE);
  return data && Number.isInteger(data.room) && M.rooms[data.room] && Array.isArray(data.inventory)
   && data.inventory.includes('order') && data.flags && typeof data.flags==='object' && !Array.isArray(data.flags) ? data : null;
 },
 start(data){
  state=S.sanitise(data);paused=false;previous=0;scanClock=0;holder.clear();
  if(!sheet.src)sheet.src='../prototype/output/Mudeater-Original-Clothes-96colour-Atlas.png';
  loadRoom(state.room,0,!!data);
 },
 cancelSpeech,speak
});
function returnToTitle(){
 save();cancelSpeech();++loadToken;ready=false;busy=true;paused=false;previous=0;
 scanClock=0;holder.clear();object=null;chosenItem=null;options=[];menu='title';
 titleScreen.open();
}
function speak(text,line=false){if(!voice||!('speechSynthesis' in window))return;if(readingLine&&!line)return;const token=++speechToken;clearTimeout(speechTimeout);readingLine=line;const done=()=>{if(token!==speechToken)return;readingLine=false;scanClock=0;clearTimeout(speechTimeout)};try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='en-GB';u.onend=done;u.onerror=done;speechSynthesis.speak(u);speechTimeout=setTimeout(done,Math.max(12000,text.length*115))}catch{done()}}
function say(text,speaker='Edwin',spoken=true){dialogue.textContent=(speaker?speaker+': ':'')+text;caption.textContent=spoken?text:'';caption.dataset.speaker=speaker||'';caption.hidden=!spoken;updateCaption();if(spoken)speak(text,true)}
function updateCaption(){if(caption.hidden||!ready)return;const {scale}=M.frame(player),w=stage.clientWidth,h=stage.clientHeight,cw=caption.offsetWidth,ch=caption.offsetHeight;
 const speaking=caption.dataset.speaker==='Mabel';const x=menu==='cue'?w/2:(speaking?1000/M.W*w:player.x/M.W*w);const y=menu==='cue'?18:speaking?Math.max(8,165/M.H*h-ch):Math.max(8,(player.y-145*scale)/M.H*h-ch-10);
 caption.style.left=Math.round(Math.max(8,Math.min(w-cw-8,x-cw/2)))+'px';caption.style.top=Math.round(y)+'px'}
function goWorld(focus){menu='world';object=null;chosenItem=null;selected=0;refresh(focus)}
const action=(id,name,run,group='actions',rect=null)=>({id,name,run,group,rect});
const icon=type=>{
 const colors={order:['#e8d6a6','#915536'],anomaly:['#d8be83','#764b37'],teststrip:['#f2e8c4','#807359'],phantom:['#ebce83','#9d4d36']}[type]||['#d9cba5','#83643f'];
 const [paper,mark]=colors;
 const marks=type==='order'?'<path d="M8 10h16v2H8zm0 4h13v2H8zm0 4h11v2H8z" fill="#705936"/><path d="M20 22h7v7h-7z" fill="#9c3428"/>':type==='phantom'?'<path d="M11 6h2v2h-2zm0 4h7v2h-7zm0 4h2v2h-2zm0 4h8v2h-8zm0 4h3v2h-3z" fill="#604638"/>':type==='teststrip'?'<path d="M10 5h12v2H10z" fill="#a68c61"/>':'<path d="M10 7h8v2h-8zm0 4h3v2h-3zm0 5h8v2h-8zm0 5h4v2h-4z" fill="#6c5134"/>';
 const body=type==='order'?'<path d="M5 2h19l5 5v23H5z" fill="'+paper+'" stroke="'+mark+'"/><path d="M24 2v6h5z" fill="#ae8955"/>':'<path d="M8 2h16v28H8z" fill="'+paper+'" stroke="'+mark+'"/><path d="M8 2h2v28H8z" fill="#ba9d67"/>';
 return '<svg viewBox="0 0 32 32" aria-hidden="true" shape-rendering="crispEdges">'+body+marks+'</svg>'
};
function addButton(option,i){const b=document.createElement('button');b.dataset.option=option.id;b.textContent=option.name;b.disabled=busy||player.moving;b.setAttribute('aria-pressed',String(i===selected));b.onclick=()=>{if(busy||player.moving)return;selected=i;showSelection(false);select()};return b}
function refresh(focus){
 overlay.hidden=true;stage.classList.toggle('detail',menu==='cue');options=[];
 const olist=M.rooms[room].objects;
 if(menu==='world'){
  options=olist.map(o=>action(o.id,o.name,()=>chooseObject(o),'actions',o.rect));
  options.push(...state.inventory.map(id=>action('item-'+id,S.items[id].name,()=>itemMenu(id),'inventory')));
  options.push(action('journal','Notebook',()=>{menu='journal';selected=0;refresh()},'utility'),action('settings','Settings',()=>{menu='settings';selected=0;refresh()},'utility'));
 }else if(menu==='object'){
  const o=object;options=S.verbs(state,o).map(v=>action(v,({look:'Look at',take:'Take',use:'Use',talk:'Talk to',walk:'Walk to'})[v],()=>v==='use'?apply(o,'use',null):apply(o,v,null),'actions',o.rect));
  if(state.inventory.length)options.push(action('use-item','Use an item…',()=>{menu='pick-item';selected=0;refresh()},'actions',o.rect));
  options.push(action('back','Back',()=>goWorld(o.id)));
 }else if(menu==='item'){
  options=[action('examine-item','Examine '+S.items[chosenItem].name,()=>{const r=S.examineItem(state,chosenItem);say(r.text,r.speaker);save();}),action('use-item','Use '+S.items[chosenItem].name,()=>{menu='target';object=null;selected=0;refresh()}),action('back','Back',()=>goWorld('item-'+chosenItem))];
 }else if(menu==='pick-item'){
  options=state.inventory.map(id=>action('item-'+id,S.items[id].name,()=>{chosenItem=id;apply(object,'use',id)},'inventory',object.rect));options.push(action('back','Back',()=>{menu='object';selected=0;refresh()}));
 }else if(menu==='target'){
  options=olist.map(o=>action(o.id,o.name,()=>apply(o,'use',chosenItem),'actions',o.rect));options.push(action('back','Cancel use',()=>goWorld('item-'+chosenItem)));
 }else if(menu==='journal'){
  overlay.hidden=false;overlay.replaceChildren();const h=document.createElement('h2');h.textContent=state.flags.solved?'THE IMPOSSIBLE CIRCUIT · SOLVED':'Field notebook';overlay.append(h);const next=document.createElement('p');next.textContent=S.objective(state);overlay.append(next);
  for(const [kind,note] of S.journal(state)){const p=document.createElement('p');p.className='evidence';p.textContent=kind+': '+note;overlay.append(p)}
  options=[action('back','Back to room',()=>goWorld('journal'))];
 }else if(menu==='settings'){
  options=[action('mode',one?'Use two switches':'Use one switch',()=>{one=!one;paused=false;savePrefs();refresh('mode');say(one?'One-switch mode.':'Two-switch mode.',null,false)}),action('motion',reduced?'Enable animation':'Reduce motion',()=>{reduced=!reduced;savePrefs();if(reduced)bg?.still(activeCue);refresh('motion');say(reduced?'Reduced motion enabled.':'Animation enabled.',null,false)}),action('voice',voice?'Turn speech off':'Turn speech on',()=>{voice=!voice;if(!voice){++speechToken;clearTimeout(speechTimeout);readingLine=false;try{speechSynthesis.cancel()}catch{}}savePrefs();refresh('voice');say(voice?'Speech enabled.':'Speech disabled.',null,false)}),...(one?[action('scan-pause',paused?'Resume scanning':'Pause scanning',()=>togglePause())]:[]),action('title-screen','Title screen',returnToTitle),action('restart','Start again…',()=>{menu='restart';selected=0;refresh()}),action('back','Back to room',()=>goWorld('settings'))];
 }else if(menu==='restart'){
  options=[action('cancel','Keep my progress',()=>{menu='settings';selected=0;refresh()}),action('confirm','Start a new game',()=>{state=S.fresh();loadRoom(1,0,false)})];
 }else if(menu==='cue'){
  options=cuePlaying?[action('skip','Show result now',finishCue)]:[action('return','Return to room',()=>{goWorld('benchregister');say('The normal strip is blank. The disconnected register printed TEST. I should show both to Mabel.')})];
 }
 if(focus){const n=options.findIndex(o=>o.id===focus);selected=n<0?0:n}
 selected=Math.max(0,Math.min(selected,options.length-1));scanClock=0;
 const actions=el('choices'),utility=el('utility'),inventory=el('inventory');actions.replaceChildren();utility.replaceChildren();inventory.replaceChildren();
 options.forEach((opt,i)=>{if(opt.group==='inventory')return;(opt.group==='utility'?utility:actions).append(addButton(opt,i))});
 for(const id of state.inventory){const i=options.findIndex(o=>o.id==='item-'+id&&o.group==='inventory');const b=i>=0?addButton(options[i],i):document.createElement('button');b.innerHTML=icon(S.items[id].icon);const name=document.createElement('span');name.textContent=S.items[id].name;b.append(name);b.setAttribute('aria-label',S.items[id].name);if(i<0){b.disabled=busy||player.moving||menu==='cue';b.onclick=()=>itemMenu(id)}inventory.append(b)}
 for(let i=state.inventory.length;i<4;i++){const slot=document.createElement('div');slot.className='slot';slot.textContent='·';slot.setAttribute('aria-hidden','true');inventory.append(slot)}
 if(menu!=='world'){for(const [name,fn] of [['Notebook',()=>{menu='journal';selected=0;refresh()}],['Settings',()=>{menu='settings';selected=0;refresh()}]]){const b=document.createElement('button');b.textContent=name;b.disabled=busy||player.moving||menu==='cue';b.onclick=fn;utility.append(b)}}
 el('inventory-count').textContent=state.inventory.length+' / 4';el('action-title').textContent=({world:'Explore',object:object?.name,item:'Satchel item','pick-item':'Choose item',target:'Use item on…',journal:'Notebook',settings:'Accessibility',restart:'New game?',cue:'Test register'})[menu];
 el('mode-indicator').textContent=one?'ONE SWITCH':'TWO SWITCHES';el('hint').textContent=one?'Wait for the highlight, then press your switch to choose.':'Next switch moves the highlight · Select switch chooses.';
 el('next').hidden=one;el('pause').hidden=!one;el('pause').textContent=paused?'Resume scanning':'Pause scanning';el('select').disabled=busy||player.moving;el('next').disabled=busy||player.moving;showSelection(false)
}
function showSelection(announce=true){
 for(const b of document.querySelectorAll('[data-option]'))b.setAttribute('aria-pressed',String(b.dataset.option===options[selected]?.id));
 const selection=options[selected],text=selection?.name||'';
 el('prompt-mode').textContent=({world:'EXPLORE',object:'ACTION',target:'USE',item:'SATCHEL','pick-item':'WITH ITEM',journal:'NOTEBOOK',settings:'OPTIONS',restart:'RESTART',cue:'TEST'})[menu]||'';
 el('sentence').textContent=menu==='target'?('Use '+S.items[chosenItem].name+' on '+text):menu==='object'?(text+' · '+object.name):text;
 label.textContent=menu==='world'||menu==='target'?text:object?.name||'';label.hidden=busy||player.moving||!label.textContent||!selection?.rect;
 if(announce&&performance.now()-lastFocusSpeech>100){lastFocusSpeech=performance.now();speak(el('sentence').textContent)}
}
function next(){if(busy||player.moving)return;selected=(selected+1)%options.length;scanClock=0;showSelection()}
function select(){if(busy||player.moving)return;scanClock=0;options[selected]?.run()}
function chooseObject(o){if(o.to){apply(o,'walk',null);return}object=o;chosenItem=null;menu='object';selected=0;refresh()}
function itemMenu(id){if(busy||player.moving||menu==='cue')return;chosenItem=id;object=null;menu='item';selected=0;refresh()}
function apply(o,verb,item){if(busy||player.moving)return;M.go(player,...o.at,{object:o,verb,item,face:o.face});menu='world';caption.hidden=true;label.hidden=true;dialogue.textContent='Edwin is walking…';refresh(o.id);
 if(reduced||!player.moving){const a=M.step(player,0,reduced);if(a)finish(a)}}
function finish(a){const r=S.act(state,a.object,a.verb,a.item);if(r.to){loadRoom(r.to,room,false);return}
 save();if(r.cue){menu='cue';object=null;chosenItem=null;selected=0;activeCue=1;cuePlaying=!reduced;refresh();say(r.text,r.speaker);if(reduced)finishCue();return}
 goWorld(a.object.id);say(r.text,r.speaker);
 if(r.solved){menu='journal';selected=0;refresh();say(r.text,r.speaker)}
}
function finishCue(){cuePlaying=false;activeCue=Kingsport.registerFrames;bg?.still(activeCue);refresh('return');say('The normal strip is blank. The disconnected register printed TEST. I have both pieces of evidence.');save()}
async function loadRoom(n,from=0,restore=false){
 const token=++loadToken;busy=true;ready=false;cuePlaying=false;caption.hidden=true;loading.hidden=false;loading.textContent='Entering '+M.rooms[n].name+'…';menu='world';refresh();
 try{
  await sheet.decode();if(sheet.naturalWidth!==2106||sheet.naturalHeight!==1440)throw Error('Sprite atlas size mismatch');
  const b=await Kingsport.load(backgroundCanvas,n,'../assets/backgrounds/art/'+M.rooms[n].file);if(token!==loadToken)return;
  room=n;bg=b;player=M.createPlayer(n,from);if(restore&&state.position){[player.x,player.y]=M.limit(room,state.position.x,state.position.y);player.tx=player.x;player.ty=player.y}
  if(!state.visited.includes(room))state.visited.push(room);sceneTime=0;activeCue=room===4&&state.flags.tested?Kingsport.registerFrames:0;busy=false;ready=true;loading.hidden=true;el('location').textContent=M.rooms[n].name;bg.still(activeCue);goWorld();save();
  const introductions={1:'A charming place. I shall be charmed rather more indoors.',2:'Warmth, a ledger, and no reply to my greeting. Progress of a sort.',3:'The cable office. At least there is a counter for dealing with the inexplicable.',4:'A test bench. Something here ought to obey the laws of physics.',5:'Central Hill looks rather imposing from down here.'};
  say(restore&&state.flags.solved?'The impossible circuit is solved. I should consult my notebook.':introductions[n]);
 }catch(e){if(token!==loadToken)return;loading.textContent='Unable to load the room. Reload to try again.';dialogue.textContent='Unable to load the room.';console.error(e)}
}
function draw(){
 ctx.clearRect(0,0,M.W,M.H);if(!ready||menu==='cue')return;const {f,d,scale}=M.frame(player),x=Math.round(player.x),y=Math.round(player.y);ctx.imageSmoothingEnabled=false;
 const rect=options[selected]?.rect;if(!player.moving&&!busy&&rect&&['world','object','pick-item','target'].includes(menu)){const [rx,ry,rw,rh]=rect;ctx.save();ctx.lineWidth=5;ctx.strokeStyle='#21180f';ctx.strokeRect(rx-2,ry-2,rw+4,rh+4);ctx.lineWidth=3;ctx.strokeStyle='#ffdfa0';ctx.setLineDash([18,10]);ctx.strokeRect(rx,ry,rw,rh);ctx.restore()}
 ctx.fillStyle='rgba(15,16,21,.38)';ctx.beginPath();ctx.ellipse(x,y,20*scale,4*scale,0,0,Math.PI*2);ctx.fill();
 const a=M.SPRITE;ctx.drawImage(sheet,a.w*f,a.h*d,a.w,a.h,Math.round(x-a.ax*scale),Math.round(y-a.ay*scale),Math.round(a.w*scale),Math.round(a.h*scale))
}
function tick(now){if(titleScreen.visible){requestAnimationFrame(tick);return;}const dt=Math.min(.08,Math.max(0,(now-previous)/1000||0));previous=now;
 if(ready&&!document.hidden){
  if(cuePlaying){activeCue=Math.min(Kingsport.registerFrames,activeCue+dt*12);if(activeCue>=Kingsport.registerFrames)finishCue()}
  if(!reduced){sceneTime+=dt;bg.draw(sceneTime,activeCue)}else bg.still(activeCue);
  if(player.moving){const a=M.step(player,dt,reduced);if(a)finish(a);else if(!player.moving){save();refresh()}}
  else if(one&&!paused&&!busy&&!readingLine){scanClock+=dt;if(scanClock>=1.8)next()}
  draw();updateCaption()
 }
 requestAnimationFrame(tick)
}
function togglePause(){paused=!paused;scanClock=0;refresh(menu==='settings'?'scan-pause':null);say(paused?'Scanning paused.':'Scanning resumed.',null,false)}
el('next').onclick=next;el('select').onclick=select;el('pause').onclick=togglePause;
actors.addEventListener('click',e=>{if(busy||player.moving||!['world','target','object'].includes(menu))return;const b=actors.getBoundingClientRect(),x=(e.clientX-b.left)*M.W/b.width,y=(e.clientY-b.top)*M.H/b.height,o=M.hit(room,x,y);
 if(o){if(menu==='target')apply(o,'use',chosenItem);else chooseObject(o)}else if(menu==='world'&&M.isFloor(room,x,y)){M.go(player,x,y);caption.hidden=true;label.hidden=true;refresh();if(reduced){M.step(player,0,true);save();refresh()}}});
actors.addEventListener('contextmenu',e=>{e.preventDefault();if(busy||player.moving||menu!=='world')return;const b=actors.getBoundingClientRect(),o=M.hit(room,(e.clientX-b.left)*M.W/b.width,(e.clientY-b.top)*M.H/b.height);if(o&&!o.to)apply(o,'look',null)});
window.addEventListener('keydown',e=>{if(titleScreen.visible||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||![' ','Enter'].includes(e.key))return;e.preventDefault();if(e.repeat||holder.has(e.key))return;holder.add(e.key);if(e.key===' '&&!one)next();else select()});
window.addEventListener('keyup',e=>holder.delete(e.key));window.addEventListener('blur',()=>holder.clear());document.addEventListener('visibilitychange',()=>{previous=0;holder.clear();scanClock=0});
window.__playtestState=()=>({room,ready,busy,selected,one,reduced,menu,paused,moving:player.moving,x:player.x,y:player.y,face:player.face,inventory:[...state.inventory],flags:{...state.flags},cue:activeCue,cuePlaying,options:options.map(o=>o.id)});
menu='title';titleScreen.open();requestAnimationFrame(tick);
})();
