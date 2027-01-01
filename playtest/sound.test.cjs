/* The theme, footsteps, Morse and sound settings, measured from what reaches the speakers. Runs muted. */
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url=process.env.PLAYTEST_URL||'http://127.0.0.1:8765/playtest/',KEY='drowned-hour-opening-v1';
const tap=()=>{const connect=AudioNode.prototype.connect;AudioNode.prototype.connect=function(to,...rest){
 if(to instanceof AudioDestinationNode&&!window.__meter){const a=this.context.createAnalyser();a.fftSize=2048;window.__meter=a;window.__ctx=this.context;connect.call(this,a);
  const d=new Float32Array(2048);window.__heard=[];setInterval(()=>{a.getFloatTimeDomainData(d);let p=0;for(const v of d)p=Math.max(p,Math.abs(v));window.__heard.push([Math.round(performance.now()),p])},20)}
 return connect.call(this,to,...rest)}};
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--mute-audio'],executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
  const errors=[],open=async(options,data)=>{const p=await browser.newPage(options);await p.addInitScript(tap);p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
   await p.goto(url);if(data)await p.evaluate(([k,d])=>localStorage.setItem(k,JSON.stringify(d)),[KEY,data]);await p.reload();return p};
  const sound=p=>p.evaluate(()=>HarbourSound.state()),peak=(p,ms)=>p.evaluate(ms=>Math.max(0,...window.__heard.filter(([t])=>t>performance.now()-ms).map(([,v])=>v)),ms);
  const fits=p=>p.evaluate(()=>{const nav=document.querySelector('#title-choices'),cover=document.querySelector('.cover').getBoundingClientRect(),b=[...nav.children].map(x=>x.getBoundingClientRect());return b.every((r,i)=>r.height>=20&&r.bottom<=Math.min(innerHeight,cover.bottom)+1&&r.right<=innerWidth&&(!i||r.top>=b[i-1].bottom-1))});
  const pick=async(p,id)=>{for(let i=0;i<9;i++){if(await p.evaluate(id=>document.querySelector('[data-action][data-lit]')?.dataset.action===id,id))return p.keyboard.press('Enter');await p.keyboard.press('Space')}throw Error('cannot reach '+id)};
  const save={room:4,inventory:['order'],flags:{cleared:true},visited:[1,3,4],position:{x:1300,y:850,face:6}};
  const page=await open({viewport:{width:1366,height:768}},save),state=()=>page.evaluate(()=>window.__playtestState());
  // The first press starts the theme.
  await page.keyboard.press('Space');await page.waitForFunction(()=>HarbourSound.state().at>1,{},{timeout:15000});const soft=(await sound(page)).gain;assert(soft>.01&&soft<.16,'it comes up from nothing: '+soft);await page.waitForFunction(()=>HarbourSound.state().gain>.34,{},{timeout:9000});
  const loud=await peak(page,900);assert(loud>.05&&loud<.98,'theme audible and not clipping: '+loud);
  // The repeat: the music at the end of the loop is the music at its start.
  const seam=await page.evaluate(async()=>{const c=new OfflineAudioContext(1,48000,48000),a=await c.decodeAudioData(await(await fetch('audio/title-loop.mp3')).arrayBuffer()),d=a.getChannelData(0),s=12000,e=Math.round((.25+28.854)*48000);let p=0,q=0,r=0;for(let i=-4000;i<4000;i++){const u=d[s+i],v=d[e+i];p+=u*v;q+=u*u;r+=v*v}return {match:p/Math.sqrt(q*r),seconds:a.duration}});
  assert(seam.match>.9&&seam.seconds>29.3,'seamless repeat: '+JSON.stringify(seam));
  // All three sound levels by switch, and the choice is kept.
  await pick(page,'settings');assert(await fits(page));await page.screenshot({path:'title-sound.png'});
  await pick(page,'sound');await page.waitForFunction(()=>!HarbourSound.state().theme);assert.equal((await sound(page)).level,'effects');
  await pick(page,'sound');assert.equal((await sound(page)).level,'off');await page.waitForFunction(()=>!HarbourSound.state().running);
  await pick(page,'sound');await page.waitForFunction(()=>HarbourSound.state().theme&&HarbourSound.state().gain>.2);
  await pick(page,'back');await pick(page,'continue');await page.waitForTimeout(600);
  assert((await sound(page)).theme,'the theme falls away, not cut off');await page.waitForFunction(()=>window.__playtestState().ready);await page.waitForFunction(()=>!HarbourSound.state().theme,{},{timeout:9000});
  // Footsteps: two for each twelve frames of walking, and none once he stops.
  const choose=async id=>{const s=await state(),i=s.options.indexOf(id);assert(i>=0,'missing '+id+' in '+s.options);for(let k=0;k<(i-s.selected+s.options.length)%s.options.length;k++)await page.keyboard.press('Space');await page.keyboard.press('Enter')};
  const box=await page.locator('#actors').boundingBox(),t0=Date.now();await page.mouse.click(box.x+box.width*.3,box.y+box.height*.91);
  await page.waitForFunction(()=>window.__playtestState().moving);await page.waitForFunction(()=>!window.__playtestState().moving,{},{timeout:20000});
  const walked=(Date.now()-t0)/1000,steps=(await sound(page)).steps;assert.equal((await sound(page)).floor,'boards');assert(Math.abs(steps-walked*2)<=2.5,steps+' steps in '+walked+' s');
  const stepPeak=await peak(page,walked*1000);assert(stepPeak>.05&&stepPeak<.98,'steps audible: '+stepPeak);
  await page.waitForTimeout(500);assert.equal((await sound(page)).steps,steps);
  // Morse: three marks for IT, short, short, long, silent afterwards; skipping stops the note.
  await choose('benchregister');await page.waitForFunction(()=>window.__playtestState().menu==='experiment',{},{timeout:20000});
  const strike=async()=>{const s=await state();for(const id of [...(s.bench.paper==='old'?['paper']:[]),...(s.bench.line==='connected'?['plug']:[])])await choose(id);
   await page.evaluate(()=>{window.__keys=[];let was=false;window.__watch=setInterval(()=>{const k=HarbourSound.state().keyed;if(k!==was){was=k;window.__keys.push(performance.now())}},4)});await choose('wait')};
  await strike();await page.waitForFunction(()=>!window.__playtestState().cuePlaying&&window.__playtestState().menu==='cue',{},{timeout:15000});
  const keys=await page.evaluate(()=>{clearInterval(window.__watch);return window.__keys});assert.equal(keys.length,6,'three marks');
  const [a,b,c]=[keys[1]-keys[0],keys[3]-keys[2],keys[5]-keys[4]];assert(c>a*2&&c>b*2,'dot dot dash: '+[a,b,c].map(Math.round));assert.equal((await sound(page)).keyed,false);
  // Each place has its sound: waves on the pier, and a stove that is muffled by its door. All of it stops with the title screen.
  const quiet=async(id,data)=>{const p=await open({viewport:{width:1366,height:768},reducedMotion:'reduce'},data);await p.keyboard.press('Space');await p.locator('[data-action=settings]').click();await p.locator('[data-action=sound]').click();await p.locator('[data-action=back]').click();await p.locator('[data-action=continue]').click();await p.waitForFunction(id=>(HarbourSound.state().air[id]||0)>.3,id,{timeout:20000});await p.waitForTimeout(1500);return p};
  const pier=await quiet('waves',{room:1,inventory:['order'],flags:{},visited:[1]});await pier.waitForFunction(()=>Math.max(0,...window.__heard.slice(-40).map(([,v])=>v))>.01,null,{timeout:25000});const sea=await peak(pier,1200);assert(sea<.3,'waves, quietly: '+sea);await pier.close();
  const office=await quiet('fire',{room:2,inventory:['order'],flags:{},visited:[1,2]}),open1=(await sound(office)).air.fire;await office.locator('#choices [data-option=stove]').click();await office.locator('#choices [data-option=toggle]').click();
  await office.waitForFunction(v=>HarbourSound.state().air.fire<v*.7,open1);assert((await sound(office)).air.fire>.3,'shut in, not out');
  await office.evaluate(()=>HarbourSound.title(true));await office.waitForFunction(()=>!Object.keys(HarbourSound.state().air).length,null,{timeout:9000});await office.close();
  // The theme plays on through the opening, with the knell: five strokes, then one, and falls away at the pier.
  const film=await open({viewport:{width:1366,height:768},reducedMotion:'reduce'});await film.keyboard.press('Space');await film.waitForFunction(()=>HarbourSound.state().theme);await film.locator('[data-action=new]').click();await film.waitForFunction(()=>window.__playtestState().line===0);
  for(let n=0;n<11;n++)await film.keyboard.press('Enter');await film.waitForFunction(()=>HarbourSound.state().theme&&HarbourSound.state().gain>.3,null,{timeout:12000});assert.equal(await film.evaluate(()=>window.__playtestState().line),11,'theme over the opening');assert.equal((await sound(film)).bells,6);
  await film.keyboard.press('Enter');await film.waitForFunction(()=>!HarbourSound.state().theme,null,{timeout:9000});await film.close();
  // The knell in the story has one more stroke each time: two by Mabel's counter, then three.
  for(const [flags,years] of [[{cleared:true,tested:true},2],[{cleared:true,tested:true,solved:true,warned:true,burnt:true},3]]){
   const office=await quiet('pipes',{room:3,inventory:['order'],flags,visited:[1,2,3,4]});await office.locator('#choices [data-option=mabel]').click();
   for(let n=0;n<12&&(await office.evaluate(()=>window.__playtestState().menu))==='talk';n++){await office.locator('[data-option=continue]').click();await office.waitForTimeout(150)}
   assert.equal((await sound(office)).bells,5+years);await office.close()}
  // Sound off in the game's own settings, and remembered.
  const mob=await open({viewport:{width:390,height:844},reducedMotion:'reduce'},save);await mob.keyboard.press('Space');
  await mob.locator('[data-action=settings]').click();await mob.locator('[data-action=mode]').click();assert.equal(await mob.locator('#title-choices button').count(),6);assert(await fits(mob));await mob.screenshot({path:'title-sound-phone.png'});
  await mob.locator('[data-action=back]').click();await mob.locator('[data-action=continue]').click();await mob.waitForFunction(()=>window.__playtestState().ready);
  await mob.locator('[data-option=settings]').click();assert(await mob.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight+2));await mob.screenshot({path:'game-sound-phone.png'});
  await mob.locator('[data-option=sound]').click();await mob.locator('[data-option=sound]').click();assert.equal((await sound(mob)).level,'off');await mob.reload();await mob.keyboard.press('Space');await mob.waitForTimeout(300);
  assert.deepEqual([(await sound(mob)).level,(await sound(mob)).theme,(await sound(mob)).running],['off',false,false]);
  assert.deepEqual(errors,[]);
  console.log('Theme starts on the first press and fades into the game; steps match his feet ('+steps+' in '+walked.toFixed(1)+' s); Morse spells IT; sound settings work by switch and are kept. Peaks: theme '+loud.toFixed(2)+', steps '+stepPeak.toFixed(2)+'.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
