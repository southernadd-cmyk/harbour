(() => {
'use strict';
const M=DrownedMovement, backgroundCanvas=document.getElementById('background'), actors=document.getElementById('actors'),ctx=actors.getContext('2d');
const el=id=>document.getElementById(id),choices=el('choices'),dialogue=el('dialogue'),label=el('hotspot-label'),loading=el('loading'),caption=el('speech-caption'),scene=el('scene');
const sheet=new Image();sheet.src='../prototype/output/Edwin-Finch-48colour-Sprite-Sheet.png';
const backgrounds={1:'../assets/backgrounds/art/R01-Arrival-Pier.png',2:'../assets/backgrounds/art/R02-Harbour-Office.png'};
let player=M.createPlayer(1),background=null,options=[],selected=0,room=1,menu='room',busy=true,ready=false,paused=false,one=false,voice=false,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let previous=0,sceneTime=0,scanClock=0,lastFocusSpeech=0,transition=0,holder=new Set(),lastLoad=null,readingLine=false,speechToken=0,speechTimeout=null;
function speak(text,spokenLine=false){
 if(!voice||!('speechSynthesis' in window))return;
 if(readingLine&&!spokenLine)return; // Scanning labels cannot cut off a line of dialogue.
 const token=++speechToken;clearTimeout(speechTimeout);readingLine=spokenLine;
 const done=()=>{if(token!==speechToken)return;readingLine=false;scanClock=0;clearTimeout(speechTimeout)};
 try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='en-GB';u.onend=done;u.onerror=done;speechSynthesis.speak(u);speechTimeout=setTimeout(done,Math.max(12000,text.length*115))}catch{done()}
}
function updateCaption(){
 if(caption.hidden||!ready)return;
 const {scale}=M.frame(player),w=scene.clientWidth,h=scene.clientHeight,cw=caption.offsetWidth,ch=caption.offsetHeight;
 const x=Math.max(8,Math.min(w-cw-8,player.x/M.W*w-cw/2));
 const head=(player.y-91*scale)/M.H*h;
 caption.style.left=Math.round(x)+'px';caption.style.top=Math.max(8,Math.round(head-ch-10))+'px';
}
function say(t){
 dialogue.textContent=t;const line=t.startsWith('Edwin: ');
 caption.textContent=line?t.slice(7):'';caption.hidden=!line;
 if(line)updateCaption();speak(line?caption.textContent:t,line);
}
function refreshOptions(){
 options=menu==='settings'?[
  {name:one?'Use two switches':'Use one switch',run:()=>{one=!one;paused=false;refreshOptions();say(one?'One-switch mode.':'Two-switch mode.');}},
  {name:reduced?'Enable animation':'Reduce motion',run:()=>{reduced=!reduced;if(reduced)background?.still();refreshOptions();say(reduced?'Reduced motion enabled.':'Animation enabled.');}},
  {name:voice?'Turn speech off':'Turn speech on',run:()=>{voice=!voice;if(!voice){++speechToken;clearTimeout(speechTimeout);readingLine=false;try{speechSynthesis.cancel()}catch{}}refreshOptions();say(voice?'Speech enabled.':'Speech disabled.');}},
  {name:'Back to room',run:()=>{menu='room';selected=M.rooms[room].objects.length;refreshOptions();}}
 ]:[...M.rooms[room].objects.map(o=>({...o,run:()=>use(o)})),{name:'Accessibility settings',run:()=>{menu='settings';selected=0;refreshOptions()}}];
 selected=Math.min(selected,options.length-1);scanClock=0;
 choices.replaceChildren(...options.map((o,i)=>{const b=document.createElement('button');b.textContent=o.name;b.disabled=busy;b.onclick=()=>{if(busy)return;selected=i;showSelection(false);select()};return b}));
 el('hint').textContent=one?'Wait for the highlight, then press your switch to choose.':'Next switch moves the highlight. Select switch chooses.';
 el('next').hidden=one;el('pause').hidden=!one;el('pause').textContent=paused?'Resume scanning':'Pause scanning';
 el('select').disabled=busy;el('next').disabled=busy;showSelection(false);
}
function showSelection(announce=true){
 [...choices.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===selected)));
 label.textContent=busy?'':options[selected]?.name||'';label.hidden=busy||!label.textContent;
 if(announce&&performance.now()-lastFocusSpeech>100){lastFocusSpeech=performance.now();speak(options[selected]?.name||'')}
}
function next(){if(busy||player.moving)return;selected=(selected+1)%options.length;scanClock=0;showSelection()}
function select(){if(busy||player.moving)return;scanClock=0;options[selected]?.run()}
function use(o){
 if(busy||player.moving)return; M.go(player,...o.at,o);label.hidden=true;say('Edwin is walking…');
 if(reduced||!player.moving)finish(M.step(player,0,reduced));
}
function finish(action){if(!action)return;if(action.to){loadRoom(action.to);return}say(action.line);showSelection(false)}
async function loadRoom(n,reset=false){
 const token=++transition;busy=true;ready=false;caption.hidden=true;lastLoad=n;loading.hidden=false;loading.textContent='Entering '+M.rooms[n].name+'…';refreshOptions();
 try{
   await sheet.decode();const bg=await Kingsport.load(backgroundCanvas,n,backgrounds[n]);if(token!==transition)return;
   const prev=room;room=n;background=bg;player=M.createPlayer(n,!reset&&prev===2&&n===1);sceneTime=0;scanClock=0;selected=0;menu='room';busy=false;ready=true;loading.hidden=true;el('location').textContent=M.rooms[n].name;refreshOptions();
   background.still();
   say(n===1?(reset?'Edwin: A charming place. I shall be charmed rather more indoors.':'Edwin: Bracing. A polite way to describe this weather.'):'Edwin: Warmth, a ledger, and no reply to my greeting. Progress of a sort.');
 }catch(e){if(token!==transition)return;loading.textContent='The room could not load. Reload the page to try again.';say('Unable to load the room. Reload to retry.');console.error(e)}
}
function draw(){
 ctx.clearRect(0,0,M.W,M.H);if(!ready)return;
 const {f,d,scale}=M.frame(player),x=Math.round(player.x),y=Math.round(player.y);
 ctx.imageSmoothingEnabled=false;
 // Highlight the world object first; Edwin and his contact shadow occlude it.
 if(!player.moving&&!busy&&menu==='room'&&options[selected]?.rect){
  const [rx,ry,rw,rh]=options[selected].rect;ctx.save();ctx.lineWidth=5;ctx.strokeStyle='#21180f';ctx.strokeRect(rx-2,ry-2,rw+4,rh+4);ctx.lineWidth=3;ctx.strokeStyle='#ffdfa0';ctx.setLineDash([18,10]);ctx.strokeRect(rx,ry,rw,rh);ctx.restore();
 }
 ctx.fillStyle='rgba(15,16,21,.38)';ctx.beginPath();ctx.ellipse(x,y,17*scale,4*scale,0,0,Math.PI*2);ctx.fill();
 ctx.drawImage(sheet,108*f,120*d,108,120,Math.round(x-54*scale),Math.round(y-104*scale),Math.round(108*scale),Math.round(120*scale));
}
function tick(now){
 const dt=Math.min(.08,Math.max(0,(now-previous)/1000||0));previous=now;
 if(ready&&!document.hidden){
  if(!reduced){sceneTime+=dt;background.draw(sceneTime)}
  if(player.moving){const action=M.step(player,dt,reduced);if(action)finish(action);else if(!player.moving)showSelection(false)}
  else if(one&&!paused&&!busy&&!readingLine){scanClock+=dt;if(scanClock>=1.8)next()}
  draw();updateCaption()
 }
 requestAnimationFrame(tick)
}
function togglePause(){paused=!paused;scanClock=0;refreshOptions();say(paused?'Scanning paused.':'Scanning resumed.')}
el('next').onclick=next;el('select').onclick=select;el('pause').onclick=togglePause;
actors.addEventListener('click',e=>{if(busy||player.moving||menu!=='room')return;const r=actors.getBoundingClientRect(),x=(e.clientX-r.left)*M.W/r.width,y=(e.clientY-r.top)*M.H/r.height;const o=M.hit(room,x,y);if(o){selected=options.findIndex(a=>a.id===o.id);showSelection(false);use(o)}else if(M.isFloor(room,x,y)){M.go(player,x,y);label.hidden=true;caption.hidden=true;if(reduced){M.step(player,0,true);showSelection(false)}}});
window.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||![' ','Enter'].includes(e.key))return;e.preventDefault();if(e.repeat||holder.has(e.key))return;holder.add(e.key);if(e.key===' '&&!one)next();else select()});
window.addEventListener('keyup',e=>holder.delete(e.key));window.addEventListener('blur',()=>holder.clear());document.addEventListener('visibilitychange',()=>{previous=0;holder.clear();scanClock=0});
window.__playtestState=()=>({room,ready,busy,selected,one,reduced,menu,paused,moving:player.moving,x:player.x,y:player.y,face:player.face,options:options.map(o=>o.name)});
refreshOptions();requestAnimationFrame(tick);loadRoom(1,true);
})();
