(() => {
'use strict';
const M=DrownedMovement,S=DrownedStory,el=id=>document.getElementById(id),stage=el('scene'),backgroundCanvas=el('background'),actors=el('actors'),ctx=actors.getContext('2d'),caption=el('speech-caption'),dialogue=el('dialogue'),loading=el('loading'),label=el('hotspot-label'),overlay=el('overlay');
const SAVE='drowned-hour-opening-v1',PREF='drowned-hour-controls-v1';
function read(key){try{return JSON.parse(localStorage.getItem(key))}catch{return null}}
function write(key,v){try{localStorage.setItem(key,JSON.stringify(v))}catch{}}
let state=S.sanitise(read(SAVE)),prefs=read(PREF)||{};
let one=!!prefs.one,voice=!!prefs.voice,reduced=typeof prefs.reduced==='boolean'?prefs.reduced:matchMedia('(prefers-reduced-motion: reduce)').matches;
let room=state.room,player=M.createPlayer(room),bg=null,busy=true,ready=false,menu='world',options=[],selected=0,object=null,chosenItem=null,activeCue=0,cuePlaying=false;
let trial=null,trialElapsed=0,thresholdSkip=null;
let previous=0,sceneTime=0,scanClock=0,paused=false,speechToken=0,speechTimeout=null,readingLine=false,holder=new Set(),loadToken=0,lastFocusSpeech=0;
const sheet=new Image();
const mabel=new Image();mabel.src='data:image/png;base64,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';
function save(){state.room=room;state.position={x:player.x,y:player.y,face:player.face};write(SAVE,state)}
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
function say(text,speaker='Edwin',spoken=true){dialogue.textContent=(speaker?speaker+': ':'')+text;dialogue.dataset.summary=speaker?speaker+' · dialogue above':'Dialogue above';caption.textContent=spoken?text:'';caption.dataset.speaker=speaker||'';caption.hidden=!spoken;updateCaption();if(spoken)speak(text,true)}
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
 overlay.hidden=true;overlay.classList.toggle('instrument-panel',['experiment','cue'].includes(menu));stage.classList.toggle('detail',['experiment','cue'].includes(menu));options=[];
 const olist=M.rooms[room].objects;
 if(menu==='world'){
  options=olist.map(o=>action(o.id,o.name,()=>chooseObject(o),'actions',o.rect));
  options.push(...state.inventory.map(id=>action('item-'+id,S.items[id].name,()=>itemMenu(id),'inventory')));
  options.push(action('journal','Notebook',()=>{menu='journal';selected=0;refresh()},'utility'),action('settings','Settings',()=>{menu='settings';selected=0;refresh()},'utility'));
 }else if(menu==='object'){
  const o=object;options=S.verbs(state,o).map(v=>action(v,({look:'Look at',take:'Take',use:'Use',talk:'Talk to',walk:'Walk to',test:'Conduct experiment'})[v],()=>v==='use'?apply(o,'use',null):apply(o,v,null),'actions',o.rect));
  if(state.inventory.length&&!['mabel','report','card','socket','benchregister'].includes(o.id))options.push(action('use-item','Use an item…',()=>{menu='pick-item';selected=0;refresh()},'actions',o.rect));
  options.push(action('back','Back',()=>goWorld(o.id)));
 }else if(menu==='item'){
  options=[action('examine-item','Examine '+S.items[chosenItem].name,()=>{const r=S.examineItem(state,chosenItem);say(r.text,r.speaker);save();}),action('use-item','Use '+S.items[chosenItem].name,()=>{menu='target';object=null;selected=0;refresh()}),action('back','Back',()=>goWorld('item-'+chosenItem))];
 }else if(menu==='pick-item'){
  options=state.inventory.map(id=>action('item-'+id,S.items[id].name,()=>{chosenItem=id;apply(object,'use',id)},'inventory',object.rect));options.push(action('back','Back',()=>{menu='object';selected=0;refresh()}));
 }else if(menu==='target'){
  options=olist.map(o=>action(o.id,o.name,()=>apply(o,'use',chosenItem),'actions',o.rect));options.push(action('back','Cancel use',()=>goWorld('item-'+chosenItem)));
 }else if(menu==='experiment'){
  buildInstruments(false);
  options=S.experiments.map(choice=>action(choice.id,choice.name,()=>runExperiment(choice.id)));
  options.push(action('back','Back to room',()=>leaveExperiment()));
 }else if(menu==='journal'){
  overlay.hidden=false;overlay.replaceChildren();const h=document.createElement('h2');h.textContent=state.flags.solved?'THE IMPOSSIBLE CIRCUIT · SOLVED':'Field notebook';overlay.append(h);const next=document.createElement('p');next.textContent=state.flags.solved?'Mabel will help trace the phantom line.':S.objective(state);overlay.append(next);
  const notes=S.journal(state),assignment=notes.find(([kind])=>kind==='Assignment');
  if(assignment){const p=document.createElement('p');p.textContent='Assignment: '+assignment[1];overlay.append(p)}
  const findings=notes.filter(([kind])=>kind==='Evidence');if(findings.length){const title=document.createElement('h3');title.textContent='Findings';overlay.append(title);const list=document.createElement('ul');list.className='findings';for(const [,note] of findings){const li=document.createElement('li');li.textContent=note;list.append(li)}overlay.append(list)}
  options=[...(voice?[action('read-findings','Read notebook',()=>speak([next.textContent,assignment?.[1],...findings.map(([,note])=>note)].filter(Boolean).join(' '),true))]:[]),action('back','Back to room',()=>goWorld('journal'))];
 }else if(menu==='settings'){
  options=[action('mode',one?'Use two switches':'Use one switch',()=>{one=!one;paused=false;savePrefs();refresh('mode');say(one?'One-switch mode.':'Two-switch mode.',null,false)}),action('motion',reduced?'Enable animation':'Reduce motion',()=>{reduced=!reduced;savePrefs();if(reduced)bg?.still(activeCue);refresh('motion');say(reduced?'Reduced motion enabled.':'Animation enabled.',null,false)}),action('voice',voice?'Turn speech off':'Turn speech on',()=>{voice=!voice;if(!voice){++speechToken;clearTimeout(speechTimeout);readingLine=false;try{speechSynthesis.cancel()}catch{}}savePrefs();refresh('voice');say(voice?'Speech enabled.':'Speech disabled.',null,false)}),...(one?[action('scan-pause',paused?'Resume scanning':'Pause scanning',()=>togglePause())]:[]),action('title-screen','Title screen',returnToTitle),action('restart','Start again…',()=>{menu='restart';selected=0;refresh()}),action('back','Back to room',()=>goWorld('settings'))];
 }else if(menu==='restart'){
  options=[action('cancel','Keep my progress',()=>{menu='settings';selected=0;refresh()}),action('confirm','Start a new game',()=>{state=S.fresh();loadRoom(1,0,false)})];
 }else if(menu==='cue'){
  buildInstruments(true);
  options=cuePlaying?[action('skip','Show result now',finishCue)]:[...(trial?.id!=='isolated'?[action('try-again','Try another setup',()=>openExperiment())]:[]),action('return','Return to room',()=>leaveExperiment())];
 }
 if(focus){const n=options.findIndex(o=>o.id===focus);selected=n<0?0:n}
 selected=Math.max(0,Math.min(selected,options.length-1));scanClock=0;
 const actions=el('choices'),utility=el('utility'),inventory=el('inventory');actions.replaceChildren();utility.replaceChildren();inventory.replaceChildren();
 options.forEach((opt,i)=>{if(opt.group==='inventory')return;(opt.group==='utility'?utility:actions).append(addButton(opt,i))});
 for(const id of state.inventory){const i=options.findIndex(o=>o.id==='item-'+id&&o.group==='inventory');const b=i>=0?addButton(options[i],i):document.createElement('button');b.innerHTML=icon(S.items[id].icon);const name=document.createElement('span');name.textContent=S.items[id].name;b.append(name);b.setAttribute('aria-label',S.items[id].name);if(i<0){b.disabled=busy||player.moving||['cue','experiment'].includes(menu);b.onclick=()=>itemMenu(id)}inventory.append(b)}
 for(let i=state.inventory.length;i<4;i++){const slot=document.createElement('div');slot.className='slot';slot.textContent='·';slot.setAttribute('aria-hidden','true');inventory.append(slot)}
 if(menu!=='world'){for(const [name,fn] of [['Notebook',()=>{menu='journal';selected=0;refresh()}],['Settings',()=>{menu='settings';selected=0;refresh()}]]){const b=document.createElement('button');b.textContent=name;b.disabled=busy||player.moving||['cue','experiment'].includes(menu);b.onclick=fn;utility.append(b)}}
 el('inventory-count').textContent=state.inventory.length+' / 4';el('action-title').textContent=({world:'Explore',object:object?.name,item:'Satchel item','pick-item':'Choose item',target:'Use item on…',journal:'Notebook',settings:'Accessibility',restart:'New game?',cue:'Test register',experiment:'Choose experiment'})[menu];
 el('mode-indicator').textContent=one?'ONE SWITCH':'TWO SWITCHES';el('hint').textContent=one?'Wait for the highlight, then press your switch to choose.':'Next switch moves the highlight · Select switch chooses.';
 el('next').hidden=one;el('pause').hidden=!one;el('pause').textContent=paused?'Resume scanning':'Pause scanning';el('select').disabled=busy||player.moving;el('next').disabled=busy||player.moving;showSelection(false)
}
function showSelection(announce=true){
 for(const b of document.querySelectorAll('[data-option]'))b.setAttribute('aria-pressed',String(b.dataset.option===options[selected]?.id));
 const selection=options[selected],text=selection?.name||'';if(menu==='experiment')previewSetup(selection?.id);
 el('prompt-mode').textContent=({world:'EXPLORE',object:'ACTION',target:'USE',item:'SATCHEL','pick-item':'WITH ITEM',journal:'NOTEBOOK',settings:'OPTIONS',restart:'RESTART',cue:'TEST',experiment:'EXPERIMENT'})[menu]||'';
 el('sentence').textContent=menu==='target'?('Use '+S.items[chosenItem].name+' on '+text):menu==='object'?(text+' · '+object.name):text;
 label.textContent=menu==='world'||menu==='target'?text:object?.name||'';label.hidden=busy||player.moving||!label.textContent||!selection?.rect;
 if(announce&&performance.now()-lastFocusSpeech>100){lastFocusSpeech=performance.now();speak(el('sentence').textContent)}
}
function next(){if(busy||player.moving)return;selected=(selected+1)%options.length;scanClock=0;showSelection()}
function select(){if(busy){thresholdSkip?.();return}if(player.moving)return;scanClock=0;options[selected]?.run()}
function chooseObject(o){if(o.to){apply(o,'walk',null);return}if(o.id==='mabel'){apply(o,'talk',null);return}if(o.id==='socket'||o.id==='benchregister'){apply(o,'test',null);return}const verbs=S.verbs(state,o);if(verbs.length===1&&verbs[0]==='look'){apply(o,'look',null);return}object=o;chosenItem=null;menu='object';selected=0;refresh()}
function itemMenu(id){if(busy||player.moving||['cue','experiment'].includes(menu))return;chosenItem=id;object=null;menu='item';selected=0;refresh()}
function apply(o,verb,item){if(busy||player.moving)return;M.go(player,...o.at,{object:o,verb,item,face:o.face});menu='world';caption.hidden=true;label.hidden=true;dialogue.textContent='Edwin is walking…';refresh(o.id);
 if(reduced||!player.moving){const a=M.step(player,0,reduced);if(a)finish(a)}}
function finish(a){const r=S.act(state,a.object,a.verb,a.item);if(r.to){loadRoom(r.to,room,false);return}
 save();if(r.experiment){object=null;chosenItem=null;openExperiment();return}
 if(r.cue){startCue(r);return}
 goWorld(a.object.id);say(r.text,r.speaker);
 if(r.solved){menu='journal';selected=0;refresh();say(r.text,r.speaker)}
}
function buildInstruments(resultView){
 overlay.hidden=false;overlay.replaceChildren();
 const heading=document.createElement('h2');heading.textContent=resultView?(cuePlaying?'RUNNING EXPERIMENT':'OBSERVATION'):'TEST BENCH';overlay.append(heading);
 const goal=document.createElement('p');goal.className='test-goal';goal.textContent=resultView?(cuePlaying?trial.start:trial.result):'Can new marks appear without an incoming signal?';overlay.append(goal);
 const board=document.createElement('div');board.className='instrument-grid';
 board.innerHTML='<section class="meter-unit"><h3>INCOMING LINE</h3><svg class="signal-gauge" viewBox="0 0 96 60" aria-hidden="true" shape-rendering="crispEdges"><path fill="#17131b" stroke="#bd8c50" stroke-width="2" d="M3 3H93V57H3Z"/><path fill="#e0c49b" stroke="#8b593b" stroke-width="3" d="M11 11H85V46H11Z"/><path fill="none" stroke="#62462e" stroke-width="2" d="M18 40L23 27L33 19L48 15L63 19L73 27L78 40"/><path stroke="#63432d" stroke-width="2" d="M20 38l5 2M28 23l4 5M48 16v6M68 23l-4 5M76 38l-5 2"/><path id="meter-needle" d="M48 40V18" stroke="#973a31" stroke-width="3" transform="rotate(-55 48 40)"/><path fill="#684332" d="M44 36h8v8h-8z"/><path id="signal-lamp" fill="#442324" stroke="#dfab6d" d="M43 48h10v5H43Z"/></svg><strong id="line-state"></strong></section><section class="paper-unit"><h3>REGISTER STRIP</h3><div class="strip-pair"><div><span>BEFORE</span><div class="telegraph-strip"><i id="before-ink" class="telegraph-marks"></i></div></div><div><span id="after-label">AFTER</span><div class="telegraph-strip"><i id="after-ink" class="telegraph-marks"></i></div></div></div><strong id="paper-state"></strong></section>';
 overlay.append(board);
 const conclusion=document.createElement('p');conclusion.id='trial-finding';conclusion.textContent=resultView?(cuePlaying?'Watch the line and the paper.':trial.finding):'Rule out old marks and crossed wires.';overlay.append(conclusion);
 if(resultView)paintTrial(cuePlaying?0:1);else previewSetup(options[selected]?.id||S.experiments[0].id);
}
function setup(id){return S.experiments.find(c=>c.id===id)||null}
function setInstruments(c,progress=null){
 const line=el('line-state'),paper=el('paper-state'),before=el('before-ink'),after=el('after-ink'),needle=el('meter-needle'),lamp=el('signal-lamp');
 if(!line||!paper||!c)return;
 const old=c.paper==='old',connected=c.line==='connected',running=progress!==null,finished=running&&progress>=1;
 const signal=running&&connected&&progress>.24,newMarks=running&&!old?Math.max(0,Math.min(1,(progress-.25)/.5)):0;
 before.style.width=old?'100%':'0%';after.style.width=running?(old?'100%':Math.round(newMarks*100)+'%'):'0%';el('after-label').textContent=running?'AFTER':'NOT TESTED';
 const angle=signal?(finished?38:Math.round(30+12*Math.sin(progress*34))):-55;
 needle.setAttribute('transform','rotate('+angle+' 48 40)');lamp.setAttribute('fill',signal?'#f6b557':'#442324');
 const lineText=!running?(connected?'Connected':'Isolated'):(signal?'Signal detected':connected?'Monitoring…':'No incoming signal');
 const paperText=!running?(old?'Already marked':'Fresh and blank'):old?'Marks unchanged':finished?'New marks appeared':'Watching paper…';if(line.textContent!==lineText)line.textContent=lineText;if(paper.textContent!==paperText)paper.textContent=paperText;
}
function previewSetup(id){const c=setup(id);if(c)setInstruments(c)}
function paintTrial(progress){if(trial)setInstruments(trial,Math.max(0,Math.min(1,progress)))}
function openExperiment(){trial=null;cuePlaying=false;activeCue=state.flags.tested?Kingsport.registerFrames:0;bg?.still(activeCue);menu='experiment';selected=0;refresh();say('Can new marks appear without an incoming signal? Choose a setup.',null,false);dialogue.dataset.summary='Choose a setup';if(voice)speak('Can new marks appear without an incoming signal? Choose a setup.',true)}
function runExperiment(id){const r=S.experiment(state,id);save();if(r.trial){startCue(r);return}say(r.text,r.speaker,false)}
function startCue(r){trial=setup(r.trial)||setup('isolated');trialElapsed=0;menu='cue';object=null;chosenItem=null;selected=0;activeCue=trial.id==='isolated'?1:0;cuePlaying=!reduced;refresh();say(r.text,r.speaker,false);dialogue.dataset.summary='Experiment running';if(voice)speak(r.text,true);if(reduced)finishCue()}
function finishCue(){if(!trial)return;cuePlaying=false;activeCue=trial.id==='isolated'?Kingsport.registerFrames:trial.id==='old-paper'?17:0;bg?.still(activeCue);refresh(trial.id==='isolated'?'return':'try-again');paintTrial(1);say(trial.result+' '+trial.finding,null,false);dialogue.dataset.summary='Observation recorded';if(voice)speak(trial.result+' '+trial.finding,true);save()}
function leaveExperiment(){cuePlaying=false;trial=null;activeCue=state.flags.tested?Kingsport.registerFrames:0;bg?.still(activeCue);goWorld('benchregister');say(state.flags.tested?'I should tell Mabel what happened.':'I can return to the test bench at any time.',null,false);save()}
const pauseFor=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function intertitle(n){
 const card=document.createElement('div');card.className='threshold-card';
 const chapter=document.createElement('span');chapter.className='threshold-kicker';chapter.textContent='Kingsport · Winter 1929';chapter.setAttribute('aria-hidden','true');
 const heading=document.createElement('strong');heading.className='threshold-name';heading.textContent=M.rooms[n].name;
 const ornament=document.createElement('span');ornament.className='threshold-ornament';ornament.setAttribute('aria-hidden','true');
 const hint=document.createElement('span');hint.className='threshold-hint';hint.textContent='Select switch to continue';hint.setAttribute('aria-hidden','true');card.append(chapter,heading,ornament,hint);loading.replaceChildren(card);loading.className='room-transition'+(reduced?' instant':'');loading.hidden=false;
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
async function loadRoom(n,from=0,restore=false){
 const token=++loadToken;busy=true;ready=false;cuePlaying=false;caption.hidden=true;cancelSpeech();const began=intertitle(n);menu='world';refresh();
 try{
  await sheet.decode();if(n===3)await mabel.decode();if(!reduced)await pauseFor(Math.max(0,180-(performance.now()-began)));if(sheet.naturalWidth!==2106||sheet.naturalHeight!==1440)throw Error('Sprite atlas size mismatch');
  const b=await Kingsport.load(backgroundCanvas,n,'../assets/backgrounds/art/'+M.rooms[n].file);if(token!==loadToken)return;
  await holdIntertitle(began,token);
  if(token!==loadToken)return;
  room=n;bg=b;player=M.createPlayer(n,from);if(restore&&state.position){[player.x,player.y]=M.limit(room,state.position.x,state.position.y);player.tx=player.x;player.ty=player.y;if(Number.isInteger(state.position.face)&&state.position.face>=0&&state.position.face<=7)player.face=state.position.face}
  if(!state.visited.includes(room))state.visited.push(room);sceneTime=0;activeCue=room===4&&state.flags.tested?Kingsport.registerFrames:0;el('location').textContent=M.rooms[n].name;bg.still(activeCue);draw(true);
  if(!reduced){loading.classList.add('reveal');await pauseFor(220)}
  if(token!==loadToken)return;loading.hidden=true;stage.setAttribute('aria-busy','false');busy=false;ready=true;goWorld();save();
  const introductions={1:'A charming place. I shall be charmed rather more indoors.',2:'Warmth, a ledger, and no reply to my greeting. Progress of a sort.',3:'The cable office. At least there is a counter for dealing with the inexplicable.',4:'A test bench. Something here ought to obey the laws of physics.',5:'Central Hill looks rather imposing from down here.'};
  say(restore&&state.flags.solved?'The impossible circuit is solved. I should consult my notebook.':introductions[n]);
 }catch(e){if(token!==loadToken)return;loading.className='room-transition instant';loading.textContent='Unable to load the room. Reload to try again.';stage.setAttribute('aria-busy','false');dialogue.textContent='Unable to load the room.';console.error(e)}
}
function draw(duringTransition=false){
 ctx.clearRect(0,0,M.W,M.H);if((!ready&&!duringTransition)||menu==='cue')return;const {f,d,scale}=M.frame(player),x=Math.round(player.x),y=Math.round(player.y);ctx.imageSmoothingEnabled=false;
 if(room===3&&mabel.complete&&mabel.naturalWidth)ctx.drawImage(mabel,936,319,109,182);
 const rect=options[selected]?.rect;if(!player.moving&&!busy&&rect&&['world','object','pick-item','target'].includes(menu)){const [rx,ry,rw,rh]=rect;ctx.save();ctx.lineWidth=5;ctx.strokeStyle='#21180f';ctx.strokeRect(rx-2,ry-2,rw+4,rh+4);ctx.lineWidth=3;ctx.strokeStyle='#ffdfa0';ctx.setLineDash([18,10]);ctx.strokeRect(rx,ry,rw,rh);ctx.restore()}
 ctx.fillStyle='rgba(15,16,21,.38)';ctx.beginPath();ctx.ellipse(x,y,20*scale,4*scale,0,0,Math.PI*2);ctx.fill();
 const a=M.SPRITE;ctx.drawImage(sheet,a.w*f,a.h*d,a.w,a.h,Math.round(x-a.ax*scale),Math.round(y-a.ay*scale),Math.round(a.w*scale),Math.round(a.h*scale))
}
function tick(now){if(titleScreen.visible){requestAnimationFrame(tick);return;}const dt=Math.min(.08,Math.max(0,(now-previous)/1000||0));previous=now;
 if(ready&&!document.hidden){
  if(cuePlaying&&trial){
   trialElapsed+=dt;const duration=trial.id==='isolated'?Kingsport.registerFrames/12:1.8;const progress=Math.min(1,trialElapsed/duration);
   activeCue=trial.id==='isolated'?Math.min(Kingsport.registerFrames,trialElapsed*12):trial.id==='old-paper'?Math.min(17,trialElapsed*12):0;
   paintTrial(progress);if(progress>=1)finishCue()
  }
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
window.__playtestState=()=>({room,ready,busy,selected,one,reduced,menu,paused,moving:player.moving,x:player.x,y:player.y,face:player.face,inventory:[...state.inventory],flags:{...state.flags},cue:activeCue,cuePlaying,trial:trial?.id||null,options:options.map(o=>o.id)});
menu='title';titleScreen.open();requestAnimationFrame(tick);
})();
