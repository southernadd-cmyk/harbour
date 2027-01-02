(() => {
'use strict';
const Sound=HarbourSound,M=DrownedMovement,S=DrownedStory,el=id=>document.getElementById(id),stage=el('scene'),backgroundCanvas=el('background'),actors=el('actors'),ctx=actors.getContext('2d'),caption=el('speech-caption'),dialogue=el('dialogue'),loading=el('loading'),label=el('hotspot-label'),overlay=el('overlay');
const SAVE='drowned-hour-opening-v1',PREF='drowned-hour-controls-v1';
function read(key){try{return JSON.parse(localStorage.getItem(key))}catch{return null}}
function write(key,v){try{localStorage.setItem(key,JSON.stringify(v))}catch{}}
let state=S.sanitise(read(SAVE)),prefs=read(PREF)||{};
// The characters are silent until every recording has been checked. Set this to true to bring their voices and the setting back.
const VOICED=false;
// talk: characters' voices, on unless turned off. voice: reads buttons and the notebook aloud.
let one=!!prefs.one,talk=prefs.talk!==false,voice=!!prefs.voice,reduced=typeof prefs.reduced==='boolean'?prefs.reduced:matchMedia('(prefers-reduced-motion: reduce)').matches;
let sound=['all','effects','off'].includes(prefs.sound)?prefs.sound:'all';Sound.set(sound);
const SOUNDS={all:'effects',effects:'off',off:'all'},SOUND_NAMES={all:'On',effects:'No music',off:'Off'};
let room=state.room,player=M.createPlayer(room),bg=null,busy=true,ready=false,menu='world',options=[],selected=0,object=null,chosenItem=null,activeCue=0,cuePlaying=false;
let trial=null,trialElapsed=0,thresholdSkip=null,lines=[],lineIndex=0,talkFocus=null,remark='',spoke=false;
let previous=0,sceneTime=0,scanClock=0,paused=false,speechToken=0,speechTimeout=null,readingLine=false,holder=new Set(),loadToken=0,lastFocusSpeech=0;
const recorded=VOICED&&window.DROWNED_VOICES||{},actor=new Audio();
const sheet=new Image();
const mabel=new Image();mabel.src='data:image/png;base64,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';
const wardProps=new Image();const sleepers=new Image();const hillside=new Image();const windowOut=new Image();
const oldTown={Open:new Image(),Turned:new Image(),Shut:new Image()},cellar={Left:new Image(),Right:new Image(),Near:new Image(),Door:new Image(),Dark:new Image()},keane=new Image(),wren=new Image(),study={Study:new Image()},vault={seals:new Image(),old:new Image()};
/* Each place asks for its own pictures, and they are fetched ahead: the opening while the title is up, the next rooms while he is in this one. */
const ART='../assets/backgrounds/art/',ATLAS='../prototype/output/Edwin-Winter-Coat-Atlas.webp',OPENING={backgrounds:ART,title:'title/kingsport.webp',edwin:ATLAS};
const extras=n=>n===25?[[study.Study,ART+'R25-Wren-Study.webp'],[wren,'art/wren.png']]:n===17?[[vault.seals,ART+'vault-seals.webp'],[vault.old,'art/old-seal.png']]:n===20?Object.entries(cellar).map(([k,i])=>[i,ART+'R20-Cellar-'+k+'.webp']):n===14&&state.flags.wren?[[keane,'art/keane.png']]:n===3?[[windowOut,'art/window-out.png']]:n===5?[[hillside,ART+M.rooms[1].file]]:n===8?[[wardProps,'art/ward-props.png'],[sleepers,'art/sleepers.png']]:n===32||n===14&&S.canLook(state)?Object.entries(oldTown).map(([k,i])=>[i,ART+'R32-Old-Square-'+k+'.webp']):[];
const fetched={},fetchAhead=urls=>{for(const url of urls)if(!fetched[url])(fetched[url]=new Image()).src=url},picturesFor=n=>[ART+M.rooms[n].file,...extras(n).map(([,url])=>url)];
const load=([image,url])=>{if(!image.src)image.src=url;return image.decode()};
function save(){state.room=room;state.position={x:player.x,y:player.y,face:player.face};write(SAVE,state)}
function savePrefs(){write(PREF,{one,talk,voice,reduced,sound})}
function cancelSpeech(){
 ++speechToken;clearTimeout(speechTimeout);readingLine=false;Sound.duck(false);
 actor.pause();try{window.speechSynthesis?.cancel()}catch{}
}
const titleScreen=window.HarbourTitle({
 get reading(){return readingLine},
 voiced:VOICED,
 get prefs(){return {one,talk,voice,reduced,sound}},
 soundName:()=>SOUND_NAMES[sound],nextSound:()=>SOUNDS[sound],
 setPrefs(changes){({one,talk,voice,reduced,sound}={one,talk,voice,reduced,sound,...changes});Sound.set(sound);savePrefs()},
 saved(){
  const data=read(SAVE);
  return data && Number.isInteger(data.room) && M.rooms[data.room] && Array.isArray(data.inventory)
   && data.inventory.includes('order') && data.flags && typeof data.flags==='object' && !Array.isArray(data.flags) ? data : null;
 },
 start(data){
  if(data)Sound.title(false);state=S.sanitise(data);paused=false;previous=0;scanClock=0;holder.clear();
  if(!sheet.src)sheet.src=ATLAS;dialogue.textContent='';dialogue.dataset.summary='';
  if(data)loadRoom(state.room,0,true);else opening();
 },
 cancelSpeech,readButton:text=>speak(text,true,voice)
});
function returnToTitle(){
 save();cancelSpeech();cuePlaying=false;Sound.quiet();++loadToken;ready=false;busy=true;paused=false;previous=0;
 scanClock=0;holder.clear();object=null;chosenItem=null;options=[];menu='title';
 titleScreen.open();
}
// Characters' lines are recordings; button names, and any line without one, use the browser's voice.
function speak(text,line=false,wanted=line&&VOICED?talk:voice){
 const file=line&&recorded[text];if(!wanted||!file&&!('speechSynthesis' in window))return;if(readingLine&&!line)return;
 cancelSpeech();readingLine=line;Sound.duck(true);if(!file){readAloud(text);return}
 const token=speechToken,mine=f=>()=>{if(token===speechToken)f()},instead=mine(()=>{cancelSpeech();readingLine=true;Sound.duck(true);readAloud(text)});
 // If the recording can't start within four seconds, the browser reads the line instead.
 speechTimeout=setTimeout(instead,4000);actor.onplaying=mine(()=>{clearTimeout(speechTimeout);speechTimeout=setTimeout(mine(spokenOut),20000)});actor.onended=mine(spokenOut);actor.onerror=instead;
 actor.src='voices/'+file+'.mp3';actor.play().catch(instead);
}
function readAloud(text){const token=speechToken,done=()=>{if(token===speechToken)spokenOut()};try{const u=new SpeechSynthesisUtterance(text);u.lang='en-GB';u.onend=done;u.onerror=done;speechSynthesis.speak(u);speechTimeout=setTimeout(done,Math.max(12000,text.length*115))}catch{done()}}
function spokenOut(){readingLine=false;scanClock=0;clearTimeout(speechTimeout);Sound.duck(false)}
function say(text,speaker='Edwin',spoken=true){dialogue.textContent=(speaker?speaker+': ':'')+text;dialogue.dataset.summary=speaker?speaker+' · dialogue above':'Dialogue above';captionText.textContent=spoken?text:'';caption.dataset.speaker=speaker||'';caption.hidden=!spoken;updateCaption();if(spoken)speak(text,true)}
// Each speaker has a colour of their own. The narrator has the top of the picture.
const INK={Edwin:0xffdf7a,Mabel:0x8fe8cf,Ruth:0xd6e2ff,Widow:0xe8c4d8,Student:0xffc49a,Fisherman:0xb4d8e4,Voice:0x9fe6d0,Wren:0xd9c7f2,Keane:0xe6b98a},captionText=document.createElement('span'),lettering=document.createElement('canvas');let lettered='';caption.replaceChildren(captionText,lettering);
/* One pixel of lettering is always a whole number of screen pixels, so the edges stay sharp at any size. */
function letter(w){const dpr=devicePixelRatio||1,k=Math.max(Math.ceil(1.4*dpr),Math.round(w/400*dpr))/dpr,who=caption.dataset.speaker,key=[captionText.textContent,who,k,w].join('|');if(key===lettered)return;lettered=key;
 const {W,H}=HarbourLettering.draw(lettering,captionText.textContent,INK[who]??0xf4ead6,Math.floor(Math.min(w-16,Math.max(w*.56,320))/k)-4);lettering.style.width=W*k+'px';lettering.style.height=H*k+'px'}
/* In a close-up the words go on the picture above the panel, and the panel does not repeat them. If there is no room above it, they stay in the panel. */
function closeUp(text,speaker){captionText.textContent=text;caption.dataset.speaker=(speaker||'').split(',')[0];caption.hidden=!speaker;updateCaption()}
let placed={};
function abovePanel(){const words=caption.hidden?'':captionText.textContent,panel=overlay.hidden||!overlay.classList.contains('instrument-panel')?null:overlay.firstChild,w=stage.clientWidth,h=stage.clientHeight;
 if(placed.words!==words||placed.panel!==panel||placed.w!==w||placed.h!==h){placed={words,panel,w,h,top:null,visibility:''};
  if(panel){const copies=[...overlay.querySelectorAll('#trial-finding,#water-text,.test-goal')];for(const c of copies)c.hidden=!!words&&c.textContent.endsWith(words);
   if(words){const gap=overlay.offsetTop-caption.offsetHeight;if(gap<6){placed.visibility='hidden';for(const c of copies)c.hidden=false}else placed.top=Math.round(Math.min(18,gap/2))+'px'}}}
 caption.style.visibility=placed.visibility;if(placed.top)caption.style.top=placed.top}
function updateCaption(){if(caption.hidden||!ready&&!film){label.style.visibility='';abovePanel();return}const {scale}=M.frame(player),w=stage.clientWidth,h=stage.clientHeight;letter(w);const cw=caption.offsetWidth,ch=caption.offsetHeight;
 const at={Mabel:1000,Ruth:474,Voice:1370,Wren:room===25?1160:1000,Keane:room===20?300:602,...sleeperAt()}[caption.dataset.speaker],speaking=!!at;const aside=BENCH.includes(menu)||!!water||menu==='hill'||menu==='pane'||sealView||room===32&&menu==='talk'||film||!caption.dataset.speaker;const x=aside?w/2:(speaking?at/M.W*w:player.x/M.W*w);const y=film?h-ch-Math.round(h*.04):aside?18:speaking?Math.max(4,({Mabel:300,Wren:room===25?375:300,Ruth:290,Keane:room===20?230:510}[caption.dataset.speaker]||400)/M.H*h-ch):Math.max(4,(player.y-150*scale)/M.H*h-ch-4);
 caption.style.left=Math.round(Math.max(8,Math.min(w-cw-8,x-cw/2)))+'px';caption.style.top=Math.round(y)+'px';abovePanel();
 // The name of a thing gives way to speech.
 const a=caption.getBoundingClientRect(),b=label.getBoundingClientRect();label.style.visibility=!label.hidden&&a.left<b.right+6&&a.right>b.left-6&&a.top<b.bottom+4&&a.bottom>b.top-4?'hidden':''}
let sealView=null,marking=false; // the two seals, close up: 'seals', or 'wax' while the prints are showing
function goWorld(focus){sealView=null;menu='world';object=null;chosenItem=null;selected=0;refresh(focus)}
const BENCH=['experiment','cue','glass','strip'],CLOSED=['seals','pane','hill','opening','cue','experiment','talk','move','glass','strip'];
let waterTick=-1,water=null,waterText='',afterWater=null; // the glass close-up: which rings, what Edwin says, what follows
const action=(id,name,run,group='actions',rect=null)=>({id,name,run,group,rect});
const icon=type=>{
 const colors={order:['#e8d6a6','#915536'],anomaly:['#d8be83','#764b37'],teststrip:['#f2e8c4','#807359'],phantom:['#ebce83','#9d4d36'],warning:['#ebce83','#a33b2b'],plate:['#d9a441','#6b4420'],seal:['#d9a441','#6b4420']}[type]||['#d9cba5','#83643f'];
 const [paper,mark]=colors;
 const marks=type==='seal'?'':type==='plate'?'<path d="M7 14h18v2H7zm2 4h14v2H9z" fill="#6b4420"/>':type==='warning'?'<path d="M15 6h2v3h2v4h2v7h-2v3h-6v-3h-2v-7h2v-3h2z" fill="#b5442c"/><path d="M15 14h2v6h-2z" fill="#ffd16f"/>':type==='order'?'<path d="M8 10h16v2H8zm0 4h13v2H8zm0 4h11v2H8z" fill="#705936"/><path d="M20 22h7v7h-7z" fill="#9c3428"/>':type==='phantom'?'<path d="M11 6h2v2h-2zm0 4h7v2h-7zm0 4h2v2h-2zm0 4h8v2h-8zm0 4h3v2h-3z" fill="#604638"/>':type==='teststrip'?'<path d="M10 5h12v2H10z" fill="#a68c61"/>':'<path d="M10 7h8v2h-8zm0 4h3v2h-3zm0 5h8v2h-8zm0 5h4v2h-4z" fill="#6c5134"/>';
 const body=type==='seal'?'<path d="M12 3h8v6h-2v9h4v4h3v7H7v-7h3v-4h4V9h-2z" fill="'+paper+'" stroke="'+mark+'"/>':type==='plate'?'<path d="M3 9h26v15H3z" fill="'+paper+'" stroke="'+mark+'"/>':type==='order'?'<path d="M5 2h19l5 5v23H5z" fill="'+paper+'" stroke="'+mark+'"/><path d="M24 2v6h5z" fill="#ae8955"/>':'<path d="M8 2h16v28H8z" fill="'+paper+'" stroke="'+mark+'"/><path d="M8 2h2v28H8z" fill="#ba9d67"/>';
 return '<svg viewBox="0 0 32 32" aria-hidden="true" shape-rendering="crispEdges">'+body+marks+'</svg>'
};
function addButton(option,i){const b=document.createElement('button');b.dataset.option=option.id;b.textContent=option.name;b.disabled=busy||player.moving;b.setAttribute('aria-pressed',String(i===selected));b.onclick=()=>{if(busy||player.moving)return;selected=i;showSelection(false);select()};return b}
function refresh(focus){
 document.body.classList.toggle('at-opening',menu==='opening');el('adventure').toggleAttribute('data-under',room===20||!!sealView);
 if(ready)Sound.room(room,{stove:state.fire.stove,valve:state.bell.pipes[room]});
 const close=BENCH.includes(menu)||menu==='talk'&&!!water;overlay.hidden=true;overlay.classList.toggle('instrument-panel',close);stage.classList.toggle('detail',close&&!water&&menu!=='strip');options=[];
 const olist=M.rooms[room].objects.filter(o=>S.present(state,o));
 if(menu==='world'){
  options=olist.map(o=>action(o.id,o.name,()=>chooseObject(o),'actions',o.rect));if(room===14&&S.canLook(state))options.unshift(action('raise','Hold up the glass',raiseGlass));
  options.push(...state.inventory.map(id=>action('item-'+id,S.items[id].name,()=>itemMenu(id),'inventory')));
  options.push(action('journal','Notebook',()=>{menu='journal';notePages=[];selected=0;refresh()},'utility'),action('settings','Settings',()=>{menu='settings';selected=0;refresh()},'utility'));
 }else if(menu==='object'){
  const o=object;options=S.verbs(state,o).map(v=>action(v,({look:'Look at',take:'Take',use:'Use',talk:'Talk to',walk:'Walk to',test:'Conduct experiment',move:'Move',stand:'Stand the glass on',push:'Push aside',pull:'Pull out bed four’s cord ·',enter:'Go up to the front, at',touch:'Touch',carry:state.cellar.lamp==='right'?'Hang on the pillar: the':'Stand beyond the coal: the',up:'Turn up',down:'Turn down',out:'Put out',light:'Light',shut:'Ask Keane to shut',open:'Ask Keane to open',compare:'Put Mr Wren’s seal beside',give:room===25?'Give the brass plate back to':'Give the '+(S.THINGS[state.dream.carry]?.name||'')+' to',fill:'Stand in',clip:'Clip the bell-set to',valve:state.bell.pipes[S.PLACES[o.id]]==='open'?'Shut the valve on':'Open the valve on',toggle:o.id==='stove'?(state.fire.stove==='open'?'Shut the door of':'Open the door of'):(state.fire.lamp==='on'?'Switch off':'Switch on')})[v],()=>v==='move'?startMove():v==='use'?apply(o,'use',null):apply(o,v,null),'actions',o.rect));
  if(room<6&&state.inventory.length&&!['mabel','report','card','ledger','socket','benchregister','stove','lamp','pew'].includes(o.id))options.push(action('use-item','Use an item…',()=>{menu='pick-item';selected=0;refresh()},'actions',o.rect));
  options.push(action('back','Back',()=>goWorld(o.id)));
 }else if(menu==='item'){
  options=[action('examine-item','Examine '+S.items[chosenItem].name,()=>{const r=S.examineItem(state,chosenItem);say(r.text,r.speaker);save();}),action('use-item','Use '+S.items[chosenItem].name,()=>{menu='target';object=null;selected=0;refresh()}),action('back','Back',()=>goWorld('item-'+chosenItem))];
 }else if(menu==='pick-item'){
  options=state.inventory.map(id=>action('item-'+id,S.items[id].name,()=>{chosenItem=id;apply(object,'use',id)},'inventory',object.rect));options.push(action('back','Back',()=>{menu='object';selected=0;refresh()}));
 }else if(menu==='target'){
  options=olist.map(o=>action(o.id,o.name,()=>apply(o,'use',chosenItem),'actions',o.rect));options.push(action('back','Cancel use',()=>goWorld('item-'+chosenItem)));
 }else if(menu==='experiment'){
  buildInstruments(false);
  options=[action('paper',state.bench.paper==='old'?'Fit a clean strip':'Put the used strip back',()=>changeBench('paper')),action('plug',state.bench.line==='connected'?'Pull the red plug':'Push the red plug in',()=>changeBench('line')),action('wait','Sit back and wait',runTrial),action('back','Back to room',()=>leaveExperiment())];
 }else if(menu==='talk'){
  if(water)buildWater();
  options=[action('continue','Go on',nextLine)];
 }else if(menu==='opening'){
  options=film?[action('continue','Go on',nextScene),action('skip','Skip the opening',endOpening)]:[];
 }else if(menu==='glass'){
  buildWater();
  options=[afterWater?action('continue','Go on',afterWater):action('pickup','Pick the glass up',()=>{const id=talkFocus;water=null;goWorld(id);say(S.objective(state),null,false);dialogue.dataset.summary=M.rooms[room].name})];
 }else if(menu==='strip'){
  buildStrip();
  options=[strip.printing?action('skip','Show it all now',stripDone):strip.rest.length?action('tear','Tear it off',()=>startTalk(strip.rest,strip.focus)):action('back','Back to room',()=>{goWorld(strip.focus);say(S.objective(state),null,false);dialogue.dataset.summary=M.rooms[room].name})];
 }else if(menu==='move'){
  options=[...olist.filter(o=>o.id!=='pew').map(o=>action(o.id,o.name,()=>apply(o,'bring',null),'actions',o.rect)),action('back','Leave it where it is',()=>goWorld('pew'))];
 }else if(menu==='hill'){
  options=[...(state.flags.between?[action('square','Go to the square',()=>loadRoom(14,5))]:[]),...HILL.map(([x,y],i)=>action('j'+(i+1),'Junction '+(i+1),()=>tryJunction(i+1),'actions',[x-45,y-72,90,90])),action('back','Back to the lane',()=>{goWorld('cabinet');say(S.objective(state),null,false);dialogue.dataset.summary=M.rooms[room].name})];
 }else if(menu==='seals'){
  const k=state.seals,rub=(id,name,what,mark)=>action(id,name,()=>strikeSeal(what,mark));
  options=marking?[...Object.keys(S.MARKS).map(m=>rub('mark-'+m,'A '+m,'mark',m)),action('back','Not yet',()=>{marking=false;selected=0;refresh('mark')})]
   :[...(k.dent?[]:[rub('drop','Drop Mr Wren’s seal','drop')]),...(k.mark?[]:[action('mark','Scratch Mr Wren’s seal',()=>{marking=true;selected=0;refresh()})]),...(k.old?[]:[rub('old','Scratch the old seal','old')]),rub('wax','Press both in wax','wax'),action('back','Step back',()=>{goWorld('seals');say(S.objective(state),null,false);dialogue.dataset.summary=M.rooms[room].name})];
 }else if(menu==='pane'){
  options=[...Object.entries(S.SIGHTS).map(([id,{name}])=>action(id,name,()=>goTowards(id),'actions',through(SIGHT_AT[id].old))),action('lower','Lower the glass',lowerGlass)];
 }else if(menu==='journal'){
  overlay.hidden=false;overlay.replaceChildren();const h=document.createElement('h2');h.textContent='Field notebook';const next=document.createElement('p');next.textContent=S.objective(state,true);
  const title=document.createElement('h3'),list=document.createElement('ul');title.textContent='Findings';list.className='findings';overlay.append(h,next,title,list);
  // Nobody has to scroll: a page holds as many notes as fit. It opens at the newest, and turns back towards the first.
  const notes=S.journal(state).map(([kind,note])=>kind==='Assignment'?'Assignment: '+note:note),end=notePages.at(-1)??notes.length;let from=end;
  while(from>0){const li=document.createElement('li');li.textContent=notes[from-1];list.prepend(li);if(overlay.scrollHeight>overlay.clientHeight+1&&from<end){li.remove();break}from--}
  if(end<notes.length||from>0)title.textContent='Findings '+(from+1)+' to '+end+' of '+notes.length;
  options=[...(from>0?[action('earlier','Earlier notes',()=>{notePages.push(from);refresh('earlier')})]:[]),...(notePages.length?[action('later','Later notes',()=>{notePages.pop();refresh('later')})]:[]),...(voice?[action('read-findings','Read notebook',()=>speak([next.textContent,...notes.slice(from,end)].join(' '),true,voice))]:[]),action('back','Back to room',()=>goWorld('journal'))];
 }else if(menu==='settings'){
  options=[action('mode',one?'Use two switches':'Use one switch',()=>{one=!one;paused=false;savePrefs();refresh('mode');say(one?'One-switch mode.':'Two-switch mode.',null,false)}),action('motion',reduced?'Enable animation':'Reduce motion',()=>{reduced=!reduced;savePrefs();if(reduced)bg?.still(activeCue);refresh('motion');say(reduced?'Reduced motion enabled.':'Animation enabled.',null,false)}),...(VOICED?[action('talk',talk?'Turn voices off':'Turn voices on',()=>{talk=!talk;cancelSpeech();savePrefs();refresh('talk');say(talk?'Character voices on.':'Character voices off.',null,false)})]:[]),action('voice',voice?'Stop reading buttons':'Read buttons aloud',()=>{voice=!voice;cancelSpeech();savePrefs();refresh('voice');say(voice?'Buttons are read aloud.':'Buttons are not read aloud.',null,false)}),action('sound','Sound: '+SOUND_NAMES[sound].toLowerCase(),()=>{sound=SOUNDS[sound];Sound.set(sound);savePrefs();refresh('sound');say({all:'Sound and title music on.',effects:'Title music off. Other sounds on.',off:'All sound off, apart from voices.'}[sound],null,false)}),...(one?[action('scan-pause',paused?'Resume scanning':'Pause scanning',()=>togglePause())]:[]),action('title-screen','Title screen',returnToTitle),action('restart','Start again…',()=>{menu='restart';selected=0;refresh()}),action('back','Back to room',()=>goWorld('settings'))];
 }else if(menu==='restart'){
  options=[action('cancel','Keep my progress',()=>{menu='settings';selected=0;refresh()}),action('confirm','Start a new game',()=>{state=S.fresh();opening()})];
 }else if(menu==='cue'){
  buildInstruments(true);
  options=cuePlaying?[action('skip','Show result now',finishCue)]
   :trial.id===PHANTOM?(spoke?[action('return','Back to room',()=>leaveExperiment())]:[action('read','Read the strip',readStrip)])
   :[...(spoke?[]:[action('tell','Call it through to Mabel',tellMabel)]),action('try-again','Change something',()=>openExperiment()),action('return','Back to room',()=>leaveExperiment())];
 }
 if(focus){const n=options.findIndex(o=>o.id===focus);selected=n<0?0:n}
 selected=Math.max(0,Math.min(selected,options.length-1));scanClock=0;
 const actions=el('choices'),utility=el('utility'),inventory=el('inventory');actions.replaceChildren();utility.replaceChildren();inventory.replaceChildren();
 options.forEach((opt,i)=>{if(opt.group==='inventory')return;(opt.group==='utility'?utility:actions).append(addButton(opt,i))});
 for(const id of state.inventory){const i=options.findIndex(o=>o.id==='item-'+id&&o.group==='inventory');const b=i>=0?addButton(options[i],i):document.createElement('button');b.innerHTML=icon(S.items[id].icon);const name=document.createElement('span');name.textContent=S.items[id].name;b.append(name);b.setAttribute('aria-label',S.items[id].name);if(i<0){b.disabled=busy||player.moving||CLOSED.includes(menu);b.onclick=()=>itemMenu(id)}inventory.append(b)}
 for(let i=state.inventory.length;i<4;i++){const slot=document.createElement('div');slot.className='slot';slot.textContent='·';slot.setAttribute('aria-hidden','true');inventory.append(slot)}
 if(menu!=='world'){for(const [name,fn] of [['Notebook',()=>{menu='journal';notePages=[];selected=0;refresh()}],['Settings',()=>{menu='settings';selected=0;refresh()}]]){const b=document.createElement('button');b.textContent=name;b.disabled=busy||player.moving||CLOSED.includes(menu);b.onclick=fn;utility.append(b)}}
 el('inventory-count').textContent=state.inventory.length+' / 4';el('action-title').textContent=({world:'Explore',object:object?.name,item:'Satchel item','pick-item':'Choose item',target:'Use item on…',journal:'Notebook',settings:'Accessibility',restart:'New game?',cue:'Test bench',experiment:'Test bench',talk:water?'Glass of water':'Conversation',move:'Move the pew to…',seals:marking?'What shall I scratch?':'The two seals',glass:'Glass of water',strip:'The register',hill:'Line 7, Central Hill',pane:'Through the glass: go to…',opening:'The story begins'})[menu];
 el('mode-indicator').textContent=one?'ONE SWITCH':'TWO SWITCHES';el('hint').textContent=one?'Wait for the highlight, then press your switch to choose.':'Next switch moves the highlight · Select switch chooses.';
 el('next').hidden=one;el('pause').hidden=!one;el('pause').textContent=paused?'Resume scanning':'Pause scanning';el('select').disabled=busy||player.moving;el('next').disabled=busy||player.moving;showSelection(false)
}
function showSelection(announce=true){
 for(const b of document.querySelectorAll('[data-option]'))b.setAttribute('aria-pressed',String(b.dataset.option===options[selected]?.id));
 const selection=options[selected],text=selection?.name||'';
 el('prompt-mode').textContent=({world:'EXPLORE',object:'ACTION',target:'USE',item:'SATCHEL','pick-item':'WITH ITEM',journal:'NOTEBOOK',settings:'OPTIONS',restart:'RESTART',cue:'BENCH',experiment:'BENCH',talk:'TALK',move:'MOVE',glass:'WATER',strip:'REGISTER',hill:'CLIMB TO',seals:'CLOSE UP',pane:'THROUGH THE GLASS',opening:'STORY'})[menu]||'';
 el('sentence').textContent=menu==='target'?('Use '+S.items[chosenItem].name+' on '+text):menu==='move'?(selection?.rect?'Pew to: '+text:text):menu==='object'?(text+' · '+object.name):text;
 label.textContent=['world','target','move','hill','pane'].includes(menu)?text:object?.name||'';label.hidden=busy||player.moving||!label.textContent||!selection?.rect;
 if(announce&&performance.now()-lastFocusSpeech>100){lastFocusSpeech=performance.now();speak(el('sentence').textContent)}
}
function next(){if(busy||player.moving)return;selected=(selected+1)%options.length;scanClock=0;showSelection()}
function select(){if(busy){thresholdSkip?.();return}if(player.moving)return;scanClock=0;options[selected]?.run()}
function chooseObject(o){if(o.to){apply(o,'walk',null);return}if(o.id==='mabel'){apply(o,'talk',null);return}if(o.id==='socket'||o.id==='benchregister'){apply(o,'test',null);return}const verbs=S.verbs(state,o);if(verbs.length===1&&verbs[0]==='look'){apply(o,'look',null);return}object=o;chosenItem=null;menu='object';selected=0;refresh()}
function itemMenu(id){if(busy||player.moving||CLOSED.includes(menu))return;chosenItem=id;object=null;menu='item';selected=0;refresh()}
function apply(o,verb,item){if(busy||player.moving)return;const far=Math.hypot(o.at[0]-player.x,o.at[1]-player.y)>40;M.go(player,...o.at,{object:o,verb,item,face:o.face});menu='world';caption.hidden=true;label.hidden=true;dialogue.textContent='Edwin is walking…';refresh(o.id);
 if(reduced||!player.moving){if(far)for(const n of [0,1])footstep(n,n*.34);const a=M.step(player,0,reduced);if(a)finish(a)}}
function footstep(foot,delay=0){Sound.step(room,player.x/M.W,M.frame(player).scale/M.rooms[room].scale(M.rooms[room].bounds.bottom),foot,delay)}
// A foot lands on the fourth and tenth of the twelve walking frames.
const landed=phase=>Math.floor((phase+3)/6);
function finish(a){const r=S.act(state,a.object,a.verb,a.item);if(r.to){loadRoom(r.to,room,false);return}
 if(r.ring)Sound.trill(r.ring==='cut');clipped=a.verb==='clip'&&room===14?a.object.rect:null;
 save();if(r.hill){hillAt=null;object=null;chosenItem=null;menu='hill';selected=0;refresh(state.flags.between?'square':null);say(r.text,r.speaker);return}
 if(r.seals){object=null;chosenItem=null;menu='seals';sealView='seals';marking=false;selected=0;refresh();say(r.text,r.speaker);return}
 if(r.at){const [x,y,face]=r.at;Object.assign(player,{x,y,tx:x,ty:y,face});for(const k of [0,1,2])footstep(k&1,k*.26);save()} // he carries it there
 if(r.strip){showStrip(r.lines,a.object.id);return}if(r.glass){showWater(r,a.object.id);return}if(r.lines){startTalk(r.lines,a.object.id);return}
 if(r.experiment){object=null;chosenItem=null;openExperiment();return}
 goWorld(r.at&&state.cellar.lamp==='right'?'farlantern':a.object.id==='farlantern'?'lantern':a.object.id);say(r.text,r.speaker);
}
/* P05. The hill, seen from the harbour: Line 7's junctions, which way each of them rang, and Edwin's lantern going up and down between them. */
const HILL=[[800,850],[975,800],[1120,690],[1350,640],[1180,560],[880,490],[985,372],[1082,362],[1265,405],[1420,420],[1560,350],[1475,186]];
let hillAt=null,clipped=null,notePages=[];
/* P06. Through the glass the whole view is the old square, drawn so that its well stands exactly on today's.
   old: where each thing is in that painting. now: where walking towards it leaves him in today's square. */
const GLASS={x:408,y:156,k:.711},through=([x,y,w,h])=>[GLASS.x+x*GLASS.k,GLASS.y+y*GLASS.k,w*GLASS.k,h*GLASS.k];
const SIGHT_AT={doors:{old:[765,510,118,130],now:[1040,808,4]},line:{old:[490,600,372,280],now:[850,862,5]},tree:{old:[14,60,250,680],now:[465,803,4]},sea:{old:[1540,425,118,128],now:[1560,815,3]},well:{old:[1176,345,354,522],now:[1190,815,2]}};
function raiseGlass(){const r=S.raise(state);save();menu='pane';object=null;chosenItem=null;selected=0;refresh();say(r.text,r.speaker)}
function goTowards(id){const r=S.approach(state,id),[x,y,face]=SIGHT_AT[id].now;Object.assign(player,{x,y,tx:x,ty:y,face});for(const k of [0,1,2])footstep(k&1,k*.26);save();refresh(id);say(r.text,r.speaker)}
function lowerGlass(){const r=S.lower(state);save();if(r.to){loadRoom(r.to,14);return}goWorld('raise');say(r.text,r.speaker)}
const flakes=(x,y,w,h,n)=>{const t=reduced?0:sceneTime;for(let i=0;i<n;i++){const v=(i*.6180339+t*(.03+(i%5)*.007))%1,u=(i*.754877+Math.sin(t*.4+i)*.008+v*.05)%1;ctx.globalAlpha=.6;px('#e6ecfa',x+3*Math.round(u*w/3),y+3*Math.round(v*h/3),i%4?3:6,i%4?3:6)}ctx.globalAlpha=1};
function drawGlass(){
 const [x,y,w,h]=through([0,0,M.W,M.H]).map(Math.round);ctx.fillStyle='rgba(8,7,20,.62)';ctx.fillRect(0,0,M.W,M.H);
 ctx.imageSmoothingEnabled=true;ctx.drawImage(oldTown.Open,x,y,w,h);ctx.imageSmoothingEnabled=false;ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();flakes(x,y,w,h,60);
 // Frost round the rim of the pane, thicker in the corners, and the light sliding across it.
 ctx.fillStyle='rgba(214,232,255,.07)';for(const [a,b] of [[250,70],[350,24]]){ctx.beginPath();ctx.moveTo(x+a+h*.5,y);ctx.lineTo(x+a+b+h*.5,y);ctx.lineTo(x+a+b,y+h);ctx.lineTo(x+a,y+h);ctx.fill()}
 const rime=(n,at)=>{for(let i=0;i<n;i+=6){const q=Math.abs(i/n-.5)*2,r=Math.abs(Math.sin(i*12.9898+n)*43758.5453)%1,d=3*Math.round(1+(2+9*q**5)*r);at(i,d,r)}};
 rime(w,(i,d,r)=>{px(r>.5?'#dcebff':'#a9c2e6',x+i,y,6,d);px(r<.5?'#dcebff':'#a9c2e6',x+i,y+h-d,6,d)});rime(h,(i,d,r)=>{px(r>.5?'#dcebff':'#a9c2e6',x,y+i,d,6);px(r<.5?'#dcebff':'#a9c2e6',x+w-d,y+i,d,6)});ctx.restore();
 for(const [c,e,t] of [['#0b0a16',9,6],['#9fb9dc',3,3]]){px(c,x-e,y-e,w+2*e,t);px(c,x-e,y+h+e-t,w+2*e,t);px(c,x-e,y-e,t,h+2*e);px(c,x+w+e-t,y-e,t,h+2*e)}
 const at=state.pane.at;if(at){const [a,b,c]=through(SIGHT_AT[at].old),cx=3*Math.round((a+c/2)/3),top=Math.max(y+12,b-36);for(let v=0;v<9;v++)px('#0b0a16',cx-3*(8-v)-6,top+v*3-3,6*(8-v)+12,9);for(let v=0;v<8;v++)px('#ffd16f',cx-3*(7-v)-3,top+v*3,6*(7-v)+6,3)}
}
// What he has under his arm: one pane, and afterwards a crack from corner to corner.
function carriedPane(x,y,k){const w=3*Math.round(23*k/3),h=3*Math.round(33*k/3),a=3*Math.round((x-w/2)/3),b=3*Math.round(y/3);px('#101225',a-3,b-3,w+6,h+6);px('#9fb9dc',a,b,w,h);px('#4c6796',a+3,b+3,w-6,h-6);for(let v=0;v<h-12;v+=3)px('#86a6d2',a+w-12-3*Math.round(v*.5*w/h/3),b+6+v,6,3);if(state.flags.church)for(let v=3;v<h-3;v+=3)px('#eef5ff',a+3*Math.round(v/h*w/3)+(v%9?0:3),b+v,3,3)}
/* The old square is three paintings: they are going in; he turns round; the doors are shut. */
/* The cellar is one room under five lights. */
const cellarScene=()=>room===20&&menu==='talk'&&staged==='before'?'Door':S.cellarView(state);
function cellarLight(){const at={Left:[291,345],Near:[291,345],Right:[1622,655]}[cellarScene()];if(!at||reduced)return;const [x,y]=at,r=330,k=.055+.02*Math.sin(sceneTime*7.1)+.016*Math.sin(sceneTime*17.3),g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(255,176,74,'+k*2.4+')');g.addColorStop(1,'rgba(255,150,50,0)');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)}
/* P08. Where a dent and a mark belong on each seal in the close-up, and where its print goes. */
const SEAL_AT=[{rim:[318,690],mark:[504,664],wax:[150,800]},{rim:[982,690],mark:[1168,664],wax:[1522,800]}];
function strikeSeal(what,mark){const r=S.strike(state,what,mark);marking=false;sealView=what==='wax'?'wax':'seals';save();if(r.lines){startTalk(r.lines,'seals');return}selected=0;refresh(what==='wax'?'wax':null);say(r.text,r.speaker)}
const SHAPES={cross:[[0,0],[-1,-1],[1,-1],[-1,1],[1,1],[-2,-2],[2,-2],[-2,2],[2,2],[-3,-3],[3,-3],[-3,3],[3,3]],ring:[[-1,-3],[0,-3],[1,-3],[-2,-2],[2,-2],[-3,-1],[3,-1],[-3,0],[3,0],[-3,1],[3,1],[-2,2],[2,2],[-1,3],[0,3],[1,3]],line:[[-3,2],[-2,1],[-1,1],[0,0],[1,-1],[2,-1],[3,-2]],scratch:[[-2,-1],[-1,0],[0,0],[1,1],[2,1]]};
const shape=(name,x,y,s,light,dark)=>{for(const [u,v] of SHAPES[name])px(dark,x+u*s,y+v*s+Math.round(s*.6),s,s);for(const [u,v] of SHAPES[name])px(light,x+u*s,y+v*s,s,s)};
function drawSeals(){const k=state.seals,s=8;ctx.drawImage(vault.seals,0,0,M.W,M.H);
 SEAL_AT.forEach(({rim:[x,y],mark:[a,b],wax:[c,d]},old)=>{
  if(old||k.dent){for(const [u,v,w,h] of [[0,-16,8,8],[0,-8,16,8],[0,0,24,8],[0,8,16,8],[0,16,8,8]])px('#0a0b10',x+u,y+v,w,h);px(old?'#5d5748':'#ffe9a8',x+24,y,4,8);px(old?'#4d483e':'#ffe9a8',x+16,y+8,4,8)}
  if(old&&!k.mark){for(let i=0;i<46;i++){const u=Math.abs(Math.sin(i*12.9+3)*43758.5)%1,v=Math.abs(Math.sin(i*78.2+1)*12543.1)%1;px(i%3?'#2a2119':'#3b3023',a-34+8*Math.round(u*8),b-26+8*Math.round(v*6),8,8)}}
  if(k.mark)shape(k.mark,a,b,s,old?'#6d6553':'#fff3c4',old?'#17161a':'#5d3a12');
  if(old&&k.old)shape('scratch',a+74,b-6,s,'#ffe2a0','#17161a');
  if(sealView==='wax'){const R=88;for(let v=-R;v<=R;v+=8)for(let u=-R;u<=R;u+=8){const q=Math.hypot(u,v);if(q>R||(old||k.dent)&&u<-R+30&&Math.abs(v)<14)continue;px(q>R-12?'#6f1519':q>R-28?'#b8322f':q>R-36?'#7d191c':'#a32628',c+u,d+v,8,8)}
   if(k.mark)shape(k.mark,c,d,s,'#5a0f14','#d2544a');else if(old)for(const [u,v] of [[-8,-8],[0,-8],[0,0],[8,0],[-16,0],[8,8]])px('#861c20',c+u,d+v,8,8);if(old&&k.old)shape('scratch',c+44,d-40,8,'#3d070b','#e8766a')}
 })}
function wrenAtHome(){if(!wren.naturalWidth)return [];return standing(wren,1160,760,25,player.x<1100?7:player.x<1220?0:1)}
function standing(image,x,y,n,d){const k=M.rooms[n].scale(y)*.5,{w,h,ax,ay}=M.SPRITE;
 return [[y,()=>{ctx.fillStyle='rgba(15,16,21,.38)';ctx.beginPath();ctx.ellipse(x,y,40*k,8*k,0,0,Math.PI*2);ctx.fill();ctx.drawImage(image,w*d,0,w,h,Math.round(x-ax*k),Math.round(y-ay*k),Math.round(w*k),Math.round(h*k))}]]}
function keaneAtGate(){if(!state.flags.phoned||!keane.naturalWidth)return [];return standing(keane,602,798,14,player.x<542?7:player.x<662?0:1)}
function oldScene(){return !state.flags.church?'Open':menu==='talk'&&staged?{before:'Open',turned:'Turned',shut:'Shut'}[staged]:'Shut'}
async function oldSquare(views=oldTown,scene=oldScene){await Promise.all(Object.values(views).map(i=>i.decode()));backgroundCanvas.width=M.W;backgroundCanvas.height=M.H;const c=backgroundCanvas.getContext('2d');let was='';const paint=()=>{const now=scene();if(now!==was)c.drawImage(views[was=now],0,0,M.W,M.H)};return {draw:paint,still:paint}}
function tryJunction(n){const r=S.climb(state,n);if(r.ring)Sound.trill();if(!reduced)for(const k of [0,1,2])footstep(k&1,k*.2);save();refresh(r.ring&&state.flags.between?'square':'j'+n);say(r.text,r.speaker)}
const GLYPH={0:[7,5,5,5,7],1:[2,6,2,2,7],2:[7,1,7,4,7],3:[7,1,7,1,7],4:[5,5,7,1,1],5:[7,4,7,1,7],6:[7,4,7,5,7],7:[7,1,1,1,1],8:[7,5,7,5,7],9:[7,5,7,1,7]};
function drawHill(){
 ctx.drawImage(hillside,386,20,910,512,0,0,M.W,M.H);ctx.fillStyle='rgba(14,12,34,.34)';ctx.fillRect(0,0,M.W,M.H);
 const at=state.line.at,foot=n=>n?HILL[n-1]:[650,905],goal=foot(at);
 // The wire, sagging between its poles.
 for(let i=0;i<HILL.length;i++){const [a,b]=i?HILL[i-1]:[640,900],[c,d]=HILL[i],n=Math.ceil(Math.hypot(c-a,d-b)/5);for(let k=0;k<=n;k++){const u=k/n;px('#0c0a16',3*Math.round((a+(c-a)*u)/3),3*Math.round((b-48+(d-b)*u+14*4*u*(1-u)*Math.min(1,n/30))/3),6,3)}}
 if(!hillAt||reduced)hillAt=[...goal];else{const dx=goal[0]-hillAt[0],dy=goal[1]-hillAt[1],r=Math.hypot(dx,dy),go=Math.min(r,11);if(r>.5){hillAt[0]+=dx/r*go;hillAt[1]+=dy/r*go}}
 HILL.forEach(([x,y],i)=>{
  const n=i+1,side=state.line.tried[n],row=String(n),w=row.length*24+6;
  px('#0c0a16',x-6,y-57,12,57);px('#5b3a2c',x-3,y-54,6,54);px('#0c0a16',x-21,y-51,42,9);px('#8a5a3c',x-18,y-48,36,3);px('#cfc9d2',x-18,y-54,6,6);px('#cfc9d2',x+12,y-54,6,6);
  px('#0c0a16',x-w/2-3,y-39,w+6,42);px(side?'#5a4f66':'#e9dcb8',x-w/2,y-36,w,36);
  [...row].forEach((c,k)=>GLYPH[c].forEach((bits,v)=>{for(let u=0;u<3;u++)if(bits>>(2-u)&1)px(side?'#f1e8f4':'#2a1a22',x-w/2+6+k*24+u*6,y-33+v*6,6,6)}));
  if(side){const up=side==='up',top=up?y-96:y+9;for(let v=0;v<7;v++){const h=up?v:6-v;px('#0c0a16',x-3*h-6,top+v*3,6*h+12,6)}for(let v=0;v<7;v++){const h=up?v:6-v;px('#ffd16f',x-3*h-3,top+v*3+(up?3:0),6*h+6,3)}}
 });
 const [x,y]=hillAt.map((v,i)=>3*Math.round(v/3)+(i?0:12));glow(x+27,y-21,110,'#ffb45a',.55);px('#0c0a16',x+18,y-33,18,33);px('#5c3526',x+21,y-24,12,15);px('#c99678',x+21,y-30,12,6);px('#1a1118',x+15,y-36,24,6);px('#231a2b',x+21,y-9,12,9);px('#ffe7a3',x+39,y-18,6,9);
 if(!reduced)for(let i=0;i<70;i++){const v=(i*.6180339+sceneTime*(.035+(i%5)*.008))%1,u=(i*.754877+Math.sin(sceneTime*.4+i)*.008+v*.06)%1;ctx.globalAlpha=.55;px('#dfe6f5',3*Math.round(u*M.W/3),3*Math.round(v*M.H/3),i%4?3:6,i%4?3:6)}ctx.globalAlpha=1;
}
// In the square: a junction on the pole and another on the wall, and the lead from the bell-set to whatever he last clipped it to.
function junctionBox(x,y){px('#0f0d18',x,y,54,72);px('#2f463f',x+3,y+3,48,66);px('#4d6a5a',x+3,y+3,48,3);px('#3b564a',x+3,y+6,24,60);px('#22332f',x+45,y+6,6,63);px('#22332f',x+3,y+63,48,6);
 for(const [a,b] of [[6,9],[42,9],[6,57],[42,57]])px('#86987f',x+a,y+b,3,3);for(const [a,b,w] of [[9,48,9],[30,12,6],[12,54,6]])px('#7a4a2c',x+a,y+b,w,3);px('#14101a',x+12,y+15,30,27);px('#d9c9a0',x+15,y+18,24,21);px('#c9973f',x+36,y+48,6,9);px('#aeb8d8',x-3,y-3,60,6);px('#e7ecf8',x,y-6,51,6);px('#e7ecf8',x+9,y-9,27,3)}
function squareProps(){junctionBox(1530,554);px('#0f0d18',1110,660,15,39);px('#9c5a35',1113,660,9,39);junctionBox(1091,590);const seven=GLYPH[7],eight=GLYPH[8];for(const [g,x,y] of [[seven,1551,575],[eight,1112,611]])g.forEach((bits,v)=>{for(let u=0;u<3;u++)if(bits>>(2-u)&1)px('#2a1a22',x+u*4,y+v*3,4,3)})}
function bellset(x,y,k){const bx=3*Math.round((x+16*k)/3),by=3*Math.round((y-165*k)/3);
 if(clipped&&!player.moving){const [a,b,w]=clipped,tx=a+w/2,ty=b+(w>200?12:50);for(let i=0;i<=60;i++){const u=i/60;const wx=3*Math.round((bx+12+(tx-bx-12)*u)/3),wy=3*Math.round((by+6+(ty-by-6)*u+38*4*u*(1-u))/3);px('#1a0d14',wx,wy+3,6,3);px(i%4?'#b5523f':'#e08a62',wx,wy,6,3)}px('#d9a441',tx-6,ty-3,12,9)}
 // Two brass gongs on the lid with a hammer between them, and the earpiece hung on the side.
 px('#15101a',bx-3,by,42,42);px('#5a3523',bx,by+3,36,36);px('#8d5a36',bx,by+3,36,3);px('#3f2419',bx,by+30,36,3);px('#3f2419',bx+30,by+6,6,33);
 for(const g of [0,21]){px('#15101a',bx+g-3,by-12,21,15);px('#a8742c',bx+g,by-9,15,9);px('#e0b45c',bx+g+3,by-9,9,3);px('#fff0b8',bx+g+3,by-6,3,3)}px('#cfc9d2',bx+16,by-9,3,12);
 px('#15101a',bx+36,by+6,12,27);px('#2c2733',bx+39,by+9,6,21);px('#6d6678',bx+39,by+9,3,6)}
function buildInstruments(resultView){
 overlay.hidden=false;overlay.replaceChildren();
 const heading=document.createElement('h2');heading.textContent='TEST BENCH';overlay.append(heading);
 const goal=document.createElement('p');goal.className='test-goal';goal.textContent=resultView?(cuePlaying?'':trial.result):'What is making it print?';overlay.append(goal);
 const board=document.createElement('div');board.className='instrument-grid';
 board.innerHTML='<section class="meter-unit"><h3>INCOMING LINE</h3><svg class="signal-gauge" viewBox="0 0 96 60" aria-hidden="true" shape-rendering="crispEdges"><path fill="#17131b" stroke="#bd8c50" stroke-width="2" d="M3 3H93V57H3Z"/><path fill="#e0c49b" stroke="#8b593b" stroke-width="3" d="M11 11H85V46H11Z"/><path fill="none" stroke="#62462e" stroke-width="2" d="M18 40L23 27L33 19L48 15L63 19L73 27L78 40"/><path stroke="#63432d" stroke-width="2" d="M20 38l5 2M28 23l4 5M48 16v6M68 23l-4 5M76 38l-5 2"/><path id="meter-needle" d="M48 40V18" stroke="#973a31" stroke-width="3" transform="rotate(-55 48 40)"/><path fill="#684332" d="M44 36h8v8h-8z"/><path id="signal-lamp" fill="#442324" stroke="#dfab6d" d="M43 48h10v5H43Z"/></svg><strong id="line-state"></strong></section><section class="paper-unit"><h3>REGISTER STRIP</h3><div class="strip-pair"><div><span>BEFORE</span><div class="telegraph-strip"><i id="before-ink" class="telegraph-marks"></i></div></div><div><span id="after-label">AFTER</span><div class="telegraph-strip"><i id="after-ink" class="telegraph-marks"></i></div></div></div><strong id="paper-state"></strong></section>';
 overlay.append(board);
 const conclusion=document.createElement('p');conclusion.id='trial-finding';conclusion.textContent=remark;overlay.append(conclusion);
 if(resultView)paintTrial(cuePlaying?0:1);else setInstruments(state.bench);
}
function setInstruments(c,progress=null){
 const line=el('line-state'),paper=el('paper-state'),before=el('before-ink'),after=el('after-ink'),needle=el('meter-needle'),lamp=el('signal-lamp');
 if(!line||!paper||!c)return;
 const old=c.paper==='old',connected=c.line==='connected',running=progress!==null,finished=running&&progress>=1;
 const signal=running&&connected&&progress>.24,newMarks=running&&!old?Math.max(0,Math.min(1,(progress-.25)/.5)):0;
 before.style.width=old?'100%':'0%';after.style.width=running?(old?'100%':Math.round(newMarks*100)+'%'):'0%';el('after-label').textContent=running?'AFTER':'NOT RUN YET';
 const angle=signal?(finished?38:Math.round(30+12*Math.sin(progress*34))):-55;
 needle.setAttribute('transform','rotate('+angle+' 48 40)');lamp.setAttribute('fill',signal?'#f6b557':'#442324');
 const lineText=!running?(connected?'Red plug in':'Red plug out'):(signal?'Needle moving':connected?'Needle still…':'Needle still');
 const paperText=!running?(old?'Used strip, marked':'Clean strip'):old?'Marked, as before':newMarks>0?'Marks on a clean strip':'Clean strip';if(line.textContent!==lineText)line.textContent=lineText;if(paper.textContent!==paperText)paper.textContent=paperText;
}
function paintTrial(progress){if(trial)setInstruments(trial,Math.max(0,Math.min(1,progress)))}
const PHANTOM='fresh-isolated';
function openExperiment(){trial=null;spoke=false;remark='';cuePlaying=false;activeCue=state.flags.tested?Kingsport.registerFrames:0;bg?.still(activeCue);menu='experiment';selected=0;refresh();say('What is making it print?',null,false);dialogue.dataset.summary='What is making it print?';speak('What is making it print?',true)}
function note(r){remark=(r.speaker?r.speaker+': ':'')+r.text;const line=el('trial-finding');if(line)line.textContent=remark;say(r.text,r.speaker,false);closeUp(r.text,r.speaker);dialogue.dataset.summary=r.speaker||'Test bench';speak(r.text,true)}
function changeBench(part){const r=S.setBench(state,part);save();refresh(part==='line'?'plug':'paper');note(r)}
function runTrial(){
 const r=S.runBench(state);if(!r.trial){note(r);return}
 save();const [paper,line]=r.trial.split('-');trial={id:r.trial,paper,line,...S.trials[r.trial]};
 trialElapsed=0;spoke=false;remark='';menu='cue';object=null;chosenItem=null;selected=0;activeCue=0;cuePlaying=!reduced;refresh();
 say(trial.id===PHANTOM?'The room is very quiet.':r.text,null,false);dialogue.dataset.summary='Waiting';
 if(reduced)finishCue()}
function finishCue(){if(!trial)return;cuePlaying=false;Sound.quiet();activeCue=trial.id===PHANTOM?Kingsport.registerFrames:0;bg?.still(activeCue);
 const said=!!remark;remark=trial.id===PHANTOM?'Edwin: That ought to do it.':'';refresh(trial.id===PHANTOM?'read':'tell');paintTrial(1);
 const line=(trial.id===PHANTOM?'That ought to do it. ':'')+trial.result;say(line,'Edwin',false);closeUp(trial.id===PHANTOM?'That ought to do it.':trial.result,'Edwin');dialogue.dataset.summary='The register has stopped';speak(said?trial.result:line,true);save()}
function tellMabel(){spoke=true;refresh('try-again');paintTrial(1);note({speaker:'Mabel, through the door',text:trial.objection})}
function readStrip(){spoke=true;refresh('return');paintTrial(1);note({speaker:'Edwin',text:trial.reading})}
/* The glass, from above. Direction and pace are always given in words as well. */
function showWater(r,focus){water=r.glass;waterText=r.glass.text;talkFocus=focus;afterWater=r.lines?()=>{afterWater=null;startTalk(r.lines,focus,true)}:null;object=null;chosenItem=null;menu='glass';selected=0;refresh();sayWater('Edwin',waterText)}
function sayWater(speaker,text){say(text,speaker,false);closeUp(text,speaker);dialogue.dataset.summary='Glass of water';speak(text,true)}
function buildWater(){
 overlay.hidden=false;overlay.replaceChildren();const heading=document.createElement('h2');heading.textContent='GLASS OF WATER';
 const board=document.createElement('div');board.className='water-grid';const c=document.createElement('canvas');c.id='water';c.width=176;c.height=144;c.setAttribute('aria-hidden','true');
 const side=document.createElement('div'),label=document.createElement('strong'),p=document.createElement('p');label.id='water-side';label.textContent=water.label;p.id='water-text';p.textContent=waterText;side.append(label,p);board.append(c,side);overlay.append(heading,board);drawWater();
}
const SURFACE={counter:'wood',desk7:'wood',desk8:'wood',locker:'wood',bed:'cloth',bedaside:'cloth',gap:'boards'};
/* What the glass is standing on, one colour per pixel. */
function underGlass(kind,x,y){
 const n=((x*73856093^y*19349663)>>>4)%16/16,streak=(((x>>4)*31+y*17)%23)/23;
 if(kind==='iron'){const rib=Math.abs((x+4)%28-14)/14,v=.42+.75*(1-rib*rib)+n*.05;return [92*v,90*v,98*v]}
 if(kind==='cloth'){const v=.8+.12*Math.sin((x+y*.5)*.07)+(((x+y)&3)?0:.07)+n*.06;return [58*v,84*v,122*v]}
 if(kind==='boards'){const seam=y%22<2,v=seam?.35:.72+.3*streak+n*.08;return [74*v,50*v,46*v]}
 const v=y%30<1?.5:.74+.3*streak+n*.07;return [132*v,66*v,40*v];
}
/* A tumbler on whatever he stood it on, seen from above and in front. Light comes from the upper left,
   so a ring shows as a lit slope and a shaded one. Drawn small and scaled up to sit with the painting. */
function drawWater(){
 const c=el('water');if(!c||!water)return;const W=176,H=144,g=c.getContext('2d'),im=g.createImageData(W,H),d=im.data,t=reduced?.4:Math.floor(sceneTime*12)/12;
 const kind=SURFACE[talkFocus]||'iron',cx=86,rimY=43,rx=60,ry=29,topY=51,wx=56,wy=26,baseY=117,bx=43,by=15;
 const sx={left:-1.9,right:1.9}[water.from]||0,dir=water.from==='inward'?1:-1,mix=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k];
 const slope=(r,length,pace,size)=>size*Math.cos((r/length+dir*t*pace)*Math.PI*2);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const ground=(X,Y)=>{let k=underGlass(kind,X,Y);const sh=((X-cx-26)/(bx+30))**2+((Y-baseY-3)/(by+7))**2;if(sh<1)k=mix(k,[14,9,18],.6*(1-sh*sh));return k};
  let col=ground(x,y);const v=Math.hypot((x-88)/112,(y-76)/96);col=mix(col,[18,13,22],Math.max(0,Math.min(.85,(v-.55)*1.5)));
  const u=(x-cx)/wx,w=(y-topY)/wy,R=Math.hypot(u,w),rim=Math.hypot((x-cx)/rx,(y-rimY)/ry),f=(y-topY)/(baseY-topY),half=rx+(bx-rx)*Math.max(0,f);
  const base=Math.hypot((x-cx)/bx,(y-baseY)/by),body=(y>=topY&&y<=baseY&&Math.abs(x-cx)<=half)||(y>baseY&&base<=1);
  if(body&&R>1){ // water and glass below the surface
   const e=(x-cx)/half,edge=Math.abs(e);col=mix(ground(cx+(x-cx)*.72|0,y+4),[74,120,126],.42);
   col=mix(col,[20,34,46],.55*edge**5);if(y>baseY-7&&base>.62)col=mix(col,[172,202,204],.34);
   if(e>-.86&&e<-.74&&f<.86)col=mix(col,[236,244,238],.62);else if(e>-.68&&e<-.64&&f>.1&&f<.7)col=mix(col,[226,238,236],.3);
   if(e>.8&&e<.87&&f>.08&&f<.8)col=mix(col,[255,214,150],.42);if(edge>.965||(y>baseY&&base>.93))col=mix(col,[196,218,220],.55);
  }
  if(rim<=1&&R>1)col=mix(col,[150,176,184],y<rimY?.2:.3); // the dry glass above the water
  if(R<=1){
   const r=Math.hypot(u-sx,w),ux=r?(u-sx)/r:0,uy=r?w/r:0,cr=R?u/R:0,cw=R?w/R:0;let gx=0,gy=0;
   const add=(q,a,b)=>{gx+=q*a;gy+=q*b};
   if(water.wave==='coarse'||water.wave==='tangled')add(slope(r,.36,1.1,1),ux,uy);
   if(water.wave==='fine')add(slope(r,.21,.55,.62)*Math.min(1,r*5),ux,uy);
   if(water.wave==='tangled')add(slope(R,.17,.55,.5)*Math.min(1,R*5),cr,cw);
   const lit=Math.round((-gx*.8-gy*.62)*4)/4;
   col=mix(ground(cx+(x-cx)*.8+gx*5|0,y+34+gy*4|0),[44,84,96],.66);
   col=lit>0?mix(col,[186,222,220],.52*lit):mix(col,[10,24,40],-.6*lit);
   const a=u+.34+gx*.16,b=w+.42+gy*.2;if(Math.abs(a)<.25&&Math.abs(b)<.17&&Math.abs(a)>.02)col=mix(col,[244,240,216],.62); // the window, bent by the rings
   if(R>.955)col=mix(col,[196,220,220],w>0?.6:.32);
  }
  if(rim<=1.012&&rim>.965)col=mix(col,y>rimY||x<cx-20?[240,247,242]:[178,204,208],.82);
  const k=(y*W+x)*4;for(let n=0;n<3;n++)d[k+n]=Math.round(col[n]/9)*9;d[k+3]=255;
 }
 g.putImageData(im,0,0);
}
/* The counter's register prints the warning while the player watches. Then Mabel reads it aloud. */
const WARNING=['FIRE HARBOUR OFFICE','ONE PEW','DRY'],CODE={A:'.-',B:'-...',C:'-.-.',D:'-..',E:'.',F:'..-.',H:'....',I:'..',N:'-.',O:'---',P:'.--.',R:'.-.',U:'..-',W:'.--',Y:'-.--'},DOT=.03;
// When each letter starts and ends, and when the key is down, in seconds.
const printed=(()=>{let at=20;const letters=[],down=[];for(const row of WARNING){for(const c of row){if(c===' '){at+=4;continue}const from=at;for(const m of CODE[c]){const n=m==='.'?1:3;down.push([at*DOT,(at+n)*DOT]);at+=n+1}letters.push([from*DOT,at*DOT]);at+=2}at+=9}return {letters,down,end:(at-6)*DOT}})();
let strip=null,feedFrom=null;
function showStrip(said,focus){strip={at:0,printing:!reduced,said:said[0],rest:said.slice(1),focus};object=null;chosenItem=null;menu='strip';selected=0;refresh();if(reduced)stripDone();else{say('The register is printing by itself.',null,false);dialogue.dataset.summary='The register is printing by itself'}}
function stripDone(){strip.printing=false;Sound.quiet();refresh();say(strip.said.text,strip.said.speaker,false);closeUp(strip.said.text,strip.said.speaker);dialogue.dataset.summary=strip.said.speaker+' reads it aloud';speak(strip.said.text,true)}
function buildStrip(){
 overlay.hidden=false;overlay.replaceChildren();const heading=document.createElement('h2');heading.textContent='THE REGISTER';
 const paper=document.createElement('div');paper.className='printout';paper.setAttribute('role','img');
 for(const row of WARNING){const p=document.createElement('p');for(const word of row.split(' ')){const w=document.createElement('span');w.className='word';for(const c of word){const cell=document.createElement('span'),marks=document.createElement('i'),letter=document.createElement('b');cell.className='letter';for(const m of CODE[c]){const mark=document.createElement('u');if(m==='-')mark.className='dash';marks.append(mark)}letter.textContent=c;cell.append(marks,letter);w.append(cell)}p.append(w)}paper.append(p)}
 overlay.append(heading,paper);paintStrip();
}
function paintStrip(){const paper=overlay.querySelector('.printout');if(!paper)return;const all=!strip.printing;paper.setAttribute('aria-label',all?WARNING.join('. ')+'.':'A paper strip, printing');
 paper.querySelectorAll('.letter').forEach((cell,i)=>{const [from,to]=printed.letters[i],marks=cell.querySelectorAll('u'),n=all?marks.length:Math.ceil(marks.length*Math.max(0,Math.min(1,(strip.at-from)/(to-from))));marks.forEach((m,k)=>m.classList.toggle('on',k<n));cell.classList.toggle('read',all||strip.at>=to)})}
// In the room it feeds paper for seven seconds, rests for five, and starts again.
function counterRegister(){
 const going=S.restarted(state)&&!(menu==='talk'&&!state.flags.warned);if(!going){if(activeCue)Sound.quiet();activeCue=0;feedFrom=null;return}
 if(feedFrom===null||sceneTime<feedFrom)feedFrom=sceneTime;const t=(sceneTime-feedFrom)%12;activeCue=reduced?Kingsport.registerFrames:Math.min(Kingsport.registerFrames,t*12);
 if(menu==='strip')return;if(menu==='world'&&!reduced)Sound.morse(t-(24+54*12/128)/12,54*5/128/12);else Sound.quiet()}
function leaveExperiment(){cuePlaying=false;trial=null;spoke=false;activeCue=state.flags.tested?Kingsport.registerFrames:0;bg?.still(activeCue);goWorld('benchregister');say(state.flags.tested?'I should tell Mabel. I am not certain what I shall tell her.':'It can wait. It seems to be good at that.');save()}
/* Conversations: one short line at a time. The last line stays up once control returns to the room. */
let staged=null; // the sleepers keep their old places until the line that moves them
function startTalk(list,focus,overWater=false){staged=list.some(l=>l.stage)?'before':null;if(!overWater)water=null;lines=list;lineIndex=0;talkFocus=focus;menu='talk';object=null;chosenItem=null;selected=0;showLine()}
// When the story says the bell tolls, it does, with as many strokes as it says.
function toll(text){const m=/bell.*five strokes, a pause, then (two|three|four|five|six|seven|eight|nine|ten|eleven)/i.exec(text);if(m)Sound.bell(HarbourIntro.knell({two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11}[m[1]]),/\b(Under|Behind)/.test(text))}
function showLine(){const {speaker,text}=lines[lineIndex];if(!speaker)toll(text);if(lineIndex===lines.length-1){water=null;goWorld(room===3&&S.restarted(state)&&!state.flags.warned?'counterregister':talkFocus)}
 else if(water){waterText=(speaker?speaker+': ':'')+text;if(lineIndex===2)water={from:'inward',wave:'fine',label:'From the rim, inwards'};refresh();sayWater(speaker,text);return}
 else refresh();say(text,speaker)}
function nextLine(){const stage=lines[lineIndex+1].stage;lineIndex++;
 if(!stage||reduced||room===32||room===20){if(stage)staged=stage;showLine();return}
 busy=true;caption.hidden=true;cancelSpeech();refresh();const token=loadToken;ink.cover(600).then(()=>{if(token!==loadToken)return;staged=stage;draw();ink.reveal(750);busy=false;showLine()})}
function startMove(){menu='move';object=null;chosenItem=null;selected=0;refresh();say('It is lighter than it looks. Where to?')}
const ink=HarbourInk.on(el('ink'));
const pauseFor=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function intertitle(n){
 const card=document.createElement('div');card.className='threshold-card';
 const chapter=document.createElement('span');chapter.className='threshold-kicker';chapter.textContent=n===32?'Kingsport':'Kingsport · Winter 1929';chapter.setAttribute('aria-hidden','true');
 const heading=document.createElement('strong');heading.className='threshold-name';heading.textContent=M.rooms[n].name;
 const ornament=document.createElement('span');ornament.className='threshold-ornament';ornament.setAttribute('aria-hidden','true');
 const hint=document.createElement('span');hint.className='threshold-hint';hint.textContent='Select switch to continue';hint.setAttribute('aria-hidden','true');card.append(chapter,heading,ornament,hint);loading.replaceChildren(card);loading.className='room-transition'+(reduced?' instant':' inked');loading.hidden=false;
 stage.setAttribute('aria-busy','true');return performance.now();
}
function holdIntertitle(began,token){
 const remaining=Math.max(0,2300-(performance.now()-began));
 if(!remaining)return Promise.resolve();
 return new Promise(resolve=>{
  let timer;const finish=()=>{clearTimeout(timer);if(thresholdSkip===finish)thresholdSkip=null;loading.classList.remove('ready-to-skip');el('select').disabled=true;resolve()};
  thresholdSkip=finish;loading.classList.add('ready-to-skip');el('select').disabled=false;timer=setTimeout(finish,remaining);
 });
}
loading.addEventListener('click',()=>thresholdSkip?.());
/* The opening runs on the scene's own canvas, and its two choices are ordinary buttons, so switches work as they do everywhere. */
let film=null;
async function opening(){
 const token=++loadToken;busy=true;ready=false;cuePlaying=false;water=null;caption.hidden=true;cancelSpeech();menu='opening';film=null;refresh();Sound.title(true); // the theme plays on until he lands
 loading.className='room-transition instant';loading.textContent='Kingsport';loading.hidden=false;
 try{const art=await HarbourIntro.load(OPENING);if(token!==loadToken)return;
  film={art,line:-1,shown:0,turning:false,scene:0,since:0};if(reduced)ink.clear();else ink.full();loading.hidden=true;stage.setAttribute('aria-busy','false');busy=false;nextScene()
 }catch(e){if(token!==loadToken)return;console.error(e);endOpening()} // the story can start without its opening
}
/* Between places the ink comes down over the old picture, and the next line waits until it is down. A press meanwhile is not taken for another line. */
function nextScene(){const L=HarbourIntro.LINES,reel=film;if(film.turning)return;const was=L[film.line],now=L[++film.line];if(!now){endOpening();return}
 if(reduced||was&&was.scene===now.scene){sceneLine(was,now);return}
 if(!was){sceneLine(was,now);ink.reveal();return}
 film.turning=true;caption.hidden=true;cancelSpeech();selected=0;refresh();ink.cover().then(()=>{if(film!==reel)return;film.turning=false;sceneLine(was,now);ink.reveal()})}
function sceneLine(was,now){film.shown=film.line;
 film.since=0;if(!was||was.scene!==now.scene){film.scene=0;Sound.quiet();Sound.bell();Sound.room(now.room,{})}if(now.bell)Sound.bell(HarbourIntro.KNELL);
 selected=0;refresh();paintFilm();say(now.text,now.speaker||'')}
function endOpening(){film=null;Sound.bell();Sound.title(false);Sound.quiet();cancelSpeech();caption.hidden=true;dialogue.textContent='';document.body.classList.remove('at-opening');loadRoom(1)}
function paintFilm(){HarbourIntro.draw(ctx,film.art,film.shown,film.scene,film.since,reduced)}
function runFilm(dt){film.scene+=dt;film.since+=dt;const s=HarbourIntro.LINES[film.shown].scene;
 if(film.turning)paintFilm();else if(!reduced){paintFilm();if(s==='register')Sound.morse(film.scene-(24+54*12/128)/12,54*5/128/12);else if(s==='stopped'&&HarbourIntro.LINES[film.line-1].scene===s)Sound.quiet();else if(s==='stopped')Sound.morse(film.scene%2.6-.4,.15)}
 if(one&&!paused&&!readingLine){scanClock+=dt;if(scanClock>=1.8)next()}updateCaption()}
async function loadRoom(n,from=0,restore=false){
 const token=++loadToken;busy=true;ready=false;cuePlaying=false;water=null;caption.hidden=true;cancelSpeech();const began=intertitle(n);if(reduced)ink.clear();else if(restore)ink.full();const inked=reduced||restore?null:ink.cover();menu='world';refresh();
 try{
  await sheet.decode();if(n===3)await mabel.decode();await Promise.all(extras(n).map(load));await inked;if(token!==loadToken)return;if(sheet.naturalWidth!==M.SPRITE.w*(M.SPRITE.walk+1)||sheet.naturalHeight!==M.SPRITE.h*8)throw Error('Sprite atlas size mismatch');
  const b=n===32?await oldSquare():n===20?await oldSquare(cellar,cellarScene):n===25?await oldSquare(study,()=>'Study'):await Kingsport.load(backgroundCanvas,n,ART+M.rooms[n].file);if(token!==loadToken)return;
  await holdIntertitle(began,token);
  if(token!==loadToken)return;
  room=n;bg=b;player=M.createPlayer(n,from);if(restore&&state.position){[player.x,player.y]=M.limit(room,state.position.x,state.position.y);player.tx=player.x;player.ty=player.y;if(Number.isInteger(state.position.face)&&state.position.face>=0&&state.position.face<=7)player.face=state.position.face}
  const firstVisit=!state.visited.includes(room)||(room===1&&!from&&!restore);if(!state.visited.includes(room))state.visited.push(room);sceneTime=0;activeCue=room===4&&state.flags.tested?Kingsport.registerFrames:0;Sound.quiet();el('location').textContent=M.rooms[n].name;el('location').previousElementSibling.textContent=state.flags.phoned?'CHAPTER II':'CHAPTER I';el('adventure').dataset.room=n;bg.still(activeCue);draw(true);
  if(!reduced){loading.classList.add('reveal');ink.reveal();await pauseFor(450)} // he can be moved while the last of the ink draws back
  if(token!==loadToken)return;loading.hidden=true;stage.setAttribute('aria-busy','false');busy=false;ready=true;goWorld();save();for(const o of M.rooms[n].objects)if(o.to)fetchAhead(picturesFor(o.to));
  const introductions={1:'A charming place. I shall be charmed rather more indoors.',2:'A stove, a ledger, a church pew, and nobody at all.',3:'The cable office. At least there is a counter for dealing with the inexplicable.',4:'One bench, one register, one red plug. Something here ought to obey the laws of physics.',5:'Central Hill looks rather imposing from down here.',6:'The hospital. Carbolic, floor polish, and nobody at the counter.',7:'Somebody is moving about behind the frosted glass.',8:'Seven people asleep, and one empty bed.',14:'Junction seven, junction eight, and nobody in between.',17:'A great many locks, and behind them a great deal of paper.',25:'A warm room, a locked desk, and a long clean patch where something used to be.',20:'A boiler, a heap of coal, and a wall a good deal older than either.',32:'I have lowered the glass. It has not gone away.'};
  if(restore)say(S.objective(state),null,false);else if(firstVisit)say(introductions[n]);else if(n===14&&from===32&&state.flags.church)say('One square, one hospital, and one pane of glass, cracked from corner to corner.');else say(S.objective(state),null,false);
  dialogue.dataset.summary=M.rooms[n].name;if(firstVisit&&!restore)dialogue.dataset.summary='Edwin · dialogue above';
 }catch(e){if(token!==loadToken)return;loading.className='room-transition instant';loading.textContent='Unable to load the room. Reload to try again.';stage.setAttribute('aria-busy','false');dialogue.textContent='Unable to load the room.';console.error(e)}
}
/* Ellis's clock reads half past five; the cable office clock is painted at half past six. */
function harbourClock(){
 const cx=857,cy=169;ctx.save();ctx.lineCap='square';
 ctx.strokeStyle='#d9ba9b';ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(cx+4,cy-3);ctx.lineTo(cx+28,cy-24);ctx.stroke();
 ctx.fillStyle='#0b1020';const hand=(deg,length,w)=>{const a=deg*Math.PI/180;for(let r=0;r<=length;r++)ctx.fillRect(Math.round(cx+Math.sin(a)*r-w/2),Math.round(cy-Math.cos(a)*r-w/2),w,w)};
 hand(165,20,5);hand(180,29,3);ctx.fillRect(cx-4,cy-4,8,8);ctx.fillStyle='#e0a040';ctx.fillRect(cx-2,cy-2,3,3);ctx.restore()
}
/* P02 in the room: the pew, whatever is smoking, the lamp and the fire. Drawn in 3px blocks to sit with the painting.
   Motion is slow and never flashes; reduced motion holds one frame. */
const px=(colour,x,y,w,h)=>{ctx.fillStyle=colour;ctx.fillRect(Math.round(x),Math.round(y),w,h)};
function drawPew(x,y){
 px('rgba(8,6,14,.45)',x-6,y+168,354,12);
 px('#1b0f12',x,y+12,342,96);px('#6b3f22',x+6,y+18,330,84);
 for(let i=0;i<5;i++){px('#7d4c29',x+15+i*63,y+27,54,66);px('#935d33',x+15+i*63,y+27,54,3);px('#4a2918',x+15+i*63,y+90,54,3);px('#8a552e',x+27+i*63,y+39,3,42);px('#5d351d',x+48+i*63,y+45,3,36)}
 px('#1b0f12',x-6,y,354,18);px('#a56a39',x,y+3,342,9);px('#c58648',x,y+3,342,3);
 px('#1b0f12',x-6,y+102,354,24);px('#94592f',x,y+105,342,12);px('#b87a43',x,y+105,342,3);px('#57311b',x,y+117,342,6);
 px('#24130f',x+18,y+126,306,30);
 for(const side of [x-12,x+324]){px('#1b0f12',side,y-9,30,183);px('#7a4826',side+3,y-6,24,177);px('#a56a39',side+3,y-6,6,177);px('#4a2918',side+21,y-6,6,177);px('#c58648',side+3,y-6,24,3)}
 px('#1b0f12',x+150,y+21,42,15);px('#c9973f',x+153,y+24,36,9);px('#f0cd76',x+153,y+24,36,3);
}
function smoke(x,y,n=20){const t=reduced?3:sceneTime;for(let i=0;i<n;i++){const v=(t*.13+i/n)%1,size=12+3*Math.floor(v*11);ctx.globalAlpha=.6*Math.min(1,v*9)*(1-v)**.8;
 const sx=3*Math.round((x+Math.sin(v*5+i*2.4)*(6+30*v)-size/2)/3),sy=3*Math.round((y-v*250)/3);px(i%3?'#a29cab':'#cfc9d2',sx+3,sy,size-6,size);px(i%3?'#a29cab':'#cfc9d2',sx,sy+3,size,size-6)}ctx.globalAlpha=1}
function glow(x,y,r,colour,a){const g=ctx.createRadialGradient(x,y,8,x,y,r);g.addColorStop(0,colour);g.addColorStop(1,'rgba(0,0,0,0)');ctx.save();ctx.globalAlpha=a;ctx.globalCompositeOperation='screen';ctx.fillStyle=g;ctx.fillRect(0,0,M.W,M.H);ctx.restore()}
function harbourFire(){
 const f=state.fire,live=S.burning(state),t=reduced?0:sceneTime,burningNow=state.flags.burnt&&menu==='talk'&&lineIndex>0;
 if(!state.flags.burnt)drawPew(938,588);
 else{px('rgba(12,8,14,.4)',926,756,366,6);px('rgba(12,8,14,.3)',950,762,318,3)}
 if(f.stove==='shut'){px('#130f18',108,540,99,81);px('#3a2f3c',114,546,87,69);px('#56465a',114,546,87,6);px('#221a26',126,561,63,39);px('#8b7a86',192,573,9,18)}
 if(f.lamp==='off'){px('#17352c',384,429,117,15);ctx.fillStyle='rgba(9,10,28,.46)';ctx.fillRect(0,0,M.W,M.H)}
 if(live){
  if(f.smoke==='stove'){glow(160,590,260,'#ff8a3a',.5);for(let i=0;i<7;i++){const v=(t*.35+i/7)%1;px(i%2?'#ffd16f':'#ff8b3c',3*Math.round((205+v*330)/3),3*Math.round((600+v*140-Math.sin(v*Math.PI)*(60+i*9))/3),6,6)}smoke(215,600)}
  if(f.smoke==='lamp')smoke(440,392);
  if(f.smoke==='pew'){for(const x of [1000,1110,1220])smoke(x,594,12);glow(1110,680,220,'#ff7a35',.3)}
 }
 if(burningNow){glow(158,585,980,'#fff3dc',.72+.1*Math.sin(t*1.3));px('#fff8ea',120,549,75,60)}
}
/* P04 in the ward. Each row of the sheet is one sleeper: the action, then holding what they wanted, then standing in the ring. */
const SLEEPER={w:240,h:390,ax:120,ay:356,
 widow:{row:0,beats:[6,2,2,2,2,2,2,2,3,3,2,3,4,8],at:[520,838],ring:[955,842]},
 student:{row:1,beats:[6,2,2,2,2,3,5,4,3,2,2,2,5],at:[800,838],ring:[1120,775]},
 fisherman:{row:2,beats:[5,2,2,2,2,2,5,2,2,2,2],at:[1300,838],ring:[1455,842]},
 // where the fisherman's upper hand is in each frame, from his feet, at the sheet's own size
 hand:[[-18,-300],[-31,-292],[-45,-274],[-60,-248],[-65,-222],[-74,-196],[-68,-170],[-63,-200],[-59,-233],[-51,-267],[-40,-290],[-35,-284]]};
// 'mime' while they are wandering; 'ring' once the last of them has his rope; 'none' when they are back in bed.
function sleeping(){if(!state.flags.knell)return 'none';const talking=menu==='talk'||busy&&staged==='before';
 if(talking&&staged)return staged==='before'?(state.flags.ring?'ring':'mime'):staged==='gone'?'none':'ring';
 return state.flags.ring?'none':state.flags.rope?'ring':'mime'}
function sleeperAt(){if(room!==8)return {};const r=sleeping()==='ring';return {Widow:SLEEPER.widow[r?'ring':'at'][0],Student:SLEEPER.student[r?'ring':'at'][0],Fisherman:SLEEPER.fisherman[r?'ring':'at'][0]}}
function thing(id,x,y){
 if(id==='jug'){
  // Half-widths from the rim down, in threes: a lip, a neck, a belly and a foot.
  const W=[7,7,5,5,5,6,7,8,9,10,11,11,12,12,12,12,12,11,11,10,10,10],top=y-3*W.length;
  for(const [a,b,w,h] of [[9,3,21,6],[27,6,6,12],[33,15,6,21],[27,33,6,9],[21,39,9,6]])px('#15111c',x+a+9,top+b,w,h);
  for(const [a,b,w,h] of [[12,3,15,3],[27,9,3,9],[33,18,3,15],[27,33,3,6]])px('#b9b6ba',x+a+9,top+b,w,h);
  W.forEach((w,n)=>{const v=top+3*n;px('#15111c',x-3*w-3,v,6*w+6,3);px(n===0||n>19?'#34548a':'#cfcbc8',x-3*w,v,6*w,3);if(n&&n<20){px('#f4efe3',x-3*w+6,v,6,3);px('#a7a5ae',x+3*w-12,v,6,3);px('#7d7c8a',x+3*w-6,v,6,3)}});
  px('#15111c',x-18,top-3,39,3);px('#15111c',x-30,top,9,6);px('#cfcbc8',x-27,top+3,9,3);px('#15111c',x-18,y,39,3);px('#8fc4dc',x-12,top,24,3)}
 if(id==='stool'){px('#15111c',x-48,y-45,96,18);px('#15111c',x-42,y-30,18,30);px('#15111c',x+24,y-30,18,30);px('#a5683a',x-45,y-42,90,6);px('#7a4826',x-45,y-36,90,6);px('#7a4826',x-39,y-27,12,24);px('#5a331c',x+27,y-27,12,24);px('#5a331c',x-24,y-18,48,6)}
 if(id==='cord'){for(const [a,b] of [[0,0],[6,9],[0,18]]){px('#3c141c',x-24+a,y-45+b,48-2*a,6);px('#a8434a',x-21+a,y-45+b,42-2*a,3)}px('#15111c',x-6,y-24,15,24);px('#d9a441',x-3,y-21,9,18)}
}
function hangingCord(){px('#3c141c',1416,234,9,162);px('#a8434a',1419,234,3,162);for(let y=240;y<390;y+=12)px('#d47a72',1419,y,3,3);px('#15111c',1410,393,21,39);px('#d9a441',1413,396,15,33);px('#f0cd76',1413,396,3,33)}
function sleeper(who,pose){
 const c=SLEEPER[who],[x,y]=c[pose==='ring'?'ring':'at'],k=M.rooms[8].scale(y)*M.SPRITE.size,held=pose==='mime'&&state.flags[S.THINGS[S.SLEEPERS[who]].flag]&&!(who==='fisherman'&&staged!=='before'),n=c.beats.length;let f=pose==='ring'?n+1:held?n:0;
 const pulling=who==='fisherman'&&(held||pose==='ring'&&menu==='talk'&&state.flags.ring);
 if(pulling||pose==='mime'&&!held){let t=reduced?-1:Math.floor(sceneTime*9)+c.row*17,total=c.beats.reduce((a,b)=>a+b);t=t<0?-1:t%total;if(t<0)f={widow:2,student:6,fisherman:0}[who];else for(f=0;t>=c.beats[f];f++)t-=c.beats[f]}
 else if(who==='fisherman'&&pose==='ring')f=n;
 ctx.fillStyle='rgba(15,16,21,.38)';ctx.beginPath();ctx.ellipse(x,y,21*k*2,4*k*2,0,0,Math.PI*2);ctx.fill();
 if(who==='widow'&&state.flags.well)thing('jug',x+(pose==='ring'?-78:96),y+6);if(who==='student'&&state.flags.step&&pose==='mime')thing('stool',x+84,y+3);
 if(who==='fisherman'&&(held||pose==='ring')){const [hx,hy]=SLEEPER.hand[f]||SLEEPER.hand[11],ax=x-54*k,bx=x+hx*k,by=y+hy*k;for(let v=66;v<by+84;v+=3){const u=v<by?ax+(bx-ax)*(v-66)/(by-66):bx;px('#3c141c',u-3,v,9,3);px(v%12?'#a8434a':'#d47a72',u,v,3,3)}px('#15111c',bx-9,by+81,21,33);px('#d9a441',bx-6,by+84,15,27)}
 ctx.drawImage(sleepers,SLEEPER.w*f,SLEEPER.h*c.row,SLEEPER.w,SLEEPER.h,Math.round(x-SLEEPER.ax*k),Math.round(y-SLEEPER.ay*k),Math.round(SLEEPER.w*k),Math.round(SLEEPER.h*k));
}
function dreamers(){
 const pose=sleeping(),d=state.dream;if(pose!=='ring'&&!(state.flags.rope&&pose==='mime')&&d.carry!=='cord'&&!state.flags.rope)hangingCord();
 if(pose==='none'){if(state.flags.ring){thing('stool',975,738)}return []}
 if(!state.flags.well&&d.carry!=='jug')thing('jug',687,764);if(!state.flags.step&&d.carry!=='stool'||pose==='ring')thing('stool',975,738);
 return ['widow','student','fisherman'].map(who=>[SLEEPER[who][pose==='ring'?'ring':'at'][1],()=>sleeper(who,pose)]);
}
/* P03 in the rooms: whatever is humming shivers; the bed rolls aside; Ruth is a shape on the frosted glass. */
function shiver(x,y,w){const t=reduced?1:Math.floor(sceneTime*5);for(let i=0;i<3;i++){const on=(t+i)%3;ctx.globalAlpha=.45+.22*on;for(let k=0;k<3;k++)px('#fff3d4',x+(i*w/3)+k*Math.round(w/9)+3*((t+i)%2),y-9-6*on-(k%2?6:0),Math.max(6,Math.round(w/9)-3),k%2?3:6)}ctx.globalAlpha=1}
function hospital(){
 const f=state.flags,b=state.bell,ringing=!f.found;
 if(room===8){const cut=(i,x)=>ctx.drawImage(wardProps,285*i,0,285,292,x,448,285,292);
  if(b.bed==='aside'){cut(0,1200);if(f.glass)cut(2,1200);ctx.save();ctx.beginPath();ctx.rect(1200,448,280,292);ctx.clip();cut(1,1350);ctx.restore()}else if(f.glass)cut(2,1200);
  if(f.found){px('#0b0d16',1275,640,30,33);px('#9fc3d2',1278,640,24,30);px('#38627a',1281,649,18,18);px('#dff1f6',1281,643,3,24);px('#d8ecf2',1278,637,24,3)}
  if(ringing&&b.bed==='home'){if(!f.glass)shiver(1420,455,48);shiver(1216,644,36)}}
 if(b.pipes[room]==='open')shiver(...({6:[1185,533,230],7:[365,570,215],8:[470,533,250]})[room]);
 if(room===7)ruthShade();
}
function ruthShade(){
 const sat=state.flags.knell&&!(menu==='talk'&&lineIndex<4),t=reduced?0:sceneTime,cx=474+(sat?0:3*Math.round(1.4*Math.sin(t*.5))),top=sat?355:300;
 const half=y=>y<9?0:y<21?15:y<27?18:y<57?15-Math.abs(y-42)*.25:y<66?6:y<78?12+(y-66)*1.6:y<138?31-(y-78)*.13:y<150?24:24+(y-150)*.16;
 for(let y=top;y<492;y+=3){const h=half(y-top);if(h<=0)continue;for(let x=Math.round((cx-h-3)/3)*3;x<=cx+h+3;x+=3){if(x<342||x>604||(x>=423&&x<=435)||(x>=510&&x<=524))continue;
  const edge=Math.abs(x-cx)-h,grain=((x*7+y*13)%17)/17,white=y-top<21;ctx.globalAlpha=(edge>0?.3:edge>-4?.6:.86)*(.78+.3*grain);px(white?'#c9b79c':'#2a1d26',x,y,3,3)}}
 ctx.globalAlpha=1}
// Edwin's colours come from the room paintings; each room's own light then tints him slightly.
const LIGHT={32:'#d5dcff',1:'#f8f5ff',2:'#ffe6e6',3:'#ffedee',4:'#ffe0e0',14:'#e4e4ff',17:'#e6ecff',25:'#ffe2cc',5:'#ecedff',6:'#ffefe3',7:'#ffede0',8:'#fff8f1'},frame=document.createElement('canvas'),fc=frame.getContext('2d');frame.width=M.SPRITE.w;frame.height=M.SPRITE.h;
function lit(f,d){const {w,h}=M.SPRITE,put=mode=>{fc.globalCompositeOperation=mode;fc.drawImage(sheet,w*f,h*d,w,h,0,0,w,h)};fc.globalCompositeOperation='source-over';fc.clearRect(0,0,w,h);put('source-over');fc.globalCompositeOperation='multiply';fc.fillStyle=room===20?{Door:'#7d8db4',Dark:'#6f93cf'}[cellarScene()]||'#ffdcb4':LIGHT[room];fc.fillRect(0,0,w,h);put('destination-in');return frame}
function outline(){const rect=options[selected]?.rect;if(!player.moving&&!busy&&rect&&['world','object','pick-item','target','move','hill','pane'].includes(menu)){const [rx,ry,rw,rh]=rect;ctx.save();ctx.lineWidth=5;ctx.strokeStyle='#21180f';ctx.strokeRect(rx-2,ry-2,rw+4,rh+4);ctx.lineWidth=3;ctx.strokeStyle='#ffdfa0';ctx.setLineDash([18,10]);ctx.strokeRect(rx,ry,rw,rh);ctx.restore()}}
function draw(duringTransition=false){
 ctx.clearRect(0,0,M.W,M.H);if((!ready&&!duringTransition)||menu==='cue')return;const {f,d,scale}=M.frame(player),x=Math.round(player.x),y=Math.round(player.y);ctx.imageSmoothingEnabled=false;
 if(room===5&&menu==='hill'){drawHill();outline();return}
 if(sealView&&(menu==='seals'||menu==='talk')){drawSeals();return}
 if(room===17)ctx.drawImage(vault.old,566,456);
 if(room===14)squareProps();if(menu==='pane'){drawGlass();outline();return}
 // He is a long way off. The view moves in when he turns.
 const near=room===32&&oldScene()==='Turned';if(near){ctx.save();ctx.scale(2,2);ctx.translate(-430,-375);ctx.drawImage(oldTown.Turned,0,0,M.W,M.H)}
 if(room===32)flakes(0,0,M.W,M.H,80);
 if(room===3&&state.flags.pane&&windowOut.complete)ctx.drawImage(windowOut,410,70);
 if(room===2){harbourClock();harbourFire()}
 if(room===20)cellarLight();
 if(room>5)hospital();
 if(room===3&&mabel.complete&&mabel.naturalWidth)ctx.drawImage(mabel,890,313,200,188);
 outline();
 const edwin=()=>{const holding=state.flags.pane&&!state.flags.wren,hold=()=>carriedPane(x+[8,10,11,10,0,-10,-11,-10][d]*scale,y-88*scale,scale);if(holding&&d>=3&&d<=5)hold();ctx.fillStyle='rgba(15,16,21,.38)';ctx.beginPath();ctx.ellipse(x,y,20*scale,4*scale,0,0,Math.PI*2);ctx.fill();
 const a=M.SPRITE,k=scale*a.size;ctx.drawImage(lit(f,d),Math.round(x-a.ax*k),Math.round(y-a.ay*k),Math.round(a.w*k),Math.round(a.h*k));
 if(holding&&(d<3||d>5))hold();if(room===8&&state.dream.carry)thing(state.dream.carry,x+[-12,48,60,48,0,-48,-60,-48][d],y-56*scale);
 if(state.flags.bellset&&!state.flags.traced&&(room===5||room===14)&&menu!=='hill')bellset(x,y,scale*.5)};
 // Whoever is nearer is drawn later.
 for(const [,paint] of [...(room===8?dreamers():room===14?keaneAtGate():room===25?wrenAtHome():[]),[y,edwin]].sort((a,b)=>a[0]-b[0]))paint();if(near)ctx.restore()
}
function tick(now){if(titleScreen.visible){requestAnimationFrame(tick);return;}const dt=Math.min(.08,Math.max(0,(now-previous)/1000||0));previous=now;
 if(film&&menu==='opening'&&!document.hidden)runFilm(dt);
 if(ready&&!document.hidden){
  if(cuePlaying&&trial){
   trialElapsed+=dt;const duration=trial.id===PHANTOM?Kingsport.registerFrames/12:1.8;const progress=Math.min(1,trialElapsed/duration);
   activeCue=trial.id===PHANTOM?Math.min(Kingsport.registerFrames,trialElapsed*12):0;
   if(trial.id===PHANTOM&&!remark&&progress>.55)note({speaker:'Edwin',text:'That ought to do it.'});
   // The striker's marks start twelve pixels into the feed, five pixels to a dot.
   if(trial.id===PHANTOM)Sound.morse(trialElapsed-(24+54*12/128)/12,54*5/128/12);else Sound.morse(trialElapsed-.3,.12);
   paintTrial(progress);if(progress>=1)finishCue()
  }
  if(room===3)counterRegister();
  if(menu==='strip'&&strip.printing){strip.at+=dt;Sound.key(printed.down.some(([a,b])=>strip.at>=a&&strip.at<b));paintStrip();if(strip.at>=printed.end)stripDone()}
  if(!reduced){sceneTime+=dt;bg.draw(sceneTime,activeCue)}else bg.still(activeCue);
  if(player.moving){const before=player.phase,a=M.step(player,dt,reduced);if(player.moving?landed(player.phase)>landed(before):before>1)footstep(landed(before)&1);if(a)finish(a);else if(!player.moving){save();refresh()}}
  else if(one&&!paused&&!busy&&!readingLine){scanClock+=dt;if(scanClock>=1.8)next()}
  if(water&&waterTick!==Math.floor(sceneTime*12)){waterTick=Math.floor(sceneTime*12);drawWater()}draw();updateCaption()
 }
 requestAnimationFrame(tick)
}
function hitObject(x,y){return M.rooms[room].objects.find(o=>{const [a,b,w,h]=o.rect;return S.present(state,o)&&x>=a&&x<=a+w&&y>=b&&y<=b+h})||null}
function togglePause(){paused=!paused;scanClock=0;refresh(menu==='settings'?'scan-pause':null);say(paused?'Scanning paused.':'Scanning resumed.',null,false)}
el('next').onclick=next;el('select').onclick=select;el('pause').onclick=togglePause;
actors.addEventListener('click',e=>{if(busy||player.moving||!['world','target','object','move','hill','pane'].includes(menu))return;const b=actors.getBoundingClientRect(),x=(e.clientX-b.left)*M.W/b.width,y=(e.clientY-b.top)*M.H/b.height,o=hitObject(x,y);
 if(menu==='hill'||menu==='pane'){const i=options.findIndex(({rect})=>rect&&x>=rect[0]&&x<=rect[0]+rect[2]&&y>=rect[1]&&y<=rect[1]+rect[3]);if(i>=0){selected=i;select()}return}
 if(o){if(menu==='move'){if(o.id!=='pew')apply(o,'bring',null)}else if(menu==='target')apply(o,'use',chosenItem);else chooseObject(o)}else if(menu==='world'&&M.isFloor(room,x,y)){M.go(player,x,y);caption.hidden=true;label.hidden=true;refresh();if(reduced){M.step(player,0,true);save();refresh()}}});
actors.addEventListener('contextmenu',e=>{e.preventDefault();if(busy||player.moving||menu!=='world')return;const b=actors.getBoundingClientRect(),o=hitObject((e.clientX-b.left)*M.W/b.width,(e.clientY-b.top)*M.H/b.height);if(o&&!o.to)apply(o,'look',null)});
window.addEventListener('keydown',e=>{if(titleScreen.visible||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||![' ','Enter'].includes(e.key))return;e.preventDefault();if(e.repeat||holder.has(e.key))return;holder.add(e.key);if(e.key===' '&&!one)next();else select()});
window.addEventListener('keyup',e=>holder.delete(e.key));window.addEventListener('blur',()=>holder.clear());document.addEventListener('visibilitychange',()=>{previous=0;holder.clear();scanClock=0});
{const ahead=()=>{const data=titleScreen.visible&&read(SAVE);if(titleScreen.visible)fetchAhead([ATLAS,...(data&&M.rooms[data.room]?picturesFor(data.room):[...HarbourIntro.pictures(OPENING),ART+M.rooms[1].file])])};if(document.readyState==='complete')ahead();else addEventListener('load',ahead)}
window.__playtestState=()=>({room,ready,busy,selected,one,reduced,menu,paused,moving:player.moving,x:player.x,y:player.y,face:player.face,inventory:[...state.inventory],flags:{...state.flags},cue:activeCue,cuePlaying,trial:trial?.id||null,options:options.map(o=>o.id),bench:{...state.bench},fire:{...state.fire},bell:JSON.parse(JSON.stringify(state.bell)),water:water?{from:water.from,wave:water.wave}:null,junctions:{...state.line.tried},pane:{...state.pane},scene:room===32?oldScene():room===20?cellarScene():null,cellar:{...state.cellar},seals:{...state.seals},sealView,line:menu==='talk'?lineIndex:menu==='opening'?film?.line??null:null,sound:Sound.state()});
menu='title';titleScreen.open();requestAnimationFrame(tick);
})();
