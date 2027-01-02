/* The quick check on every change: the title starts a game, all the rooms open, and one switch works on a phone.
   The puzzles themselves are played through by browser.test.cjs and ward.test.cjs. */
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url=process.env.PLAYTEST_URL||'http://127.0.0.1:8765/playtest/',KEY='drowned-hour-opening-v1';
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--mute-audio'],executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
  const errors=[],open=async options=>{const p=await browser.newPage({reducedMotion:'reduce',...options});p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{const size=+r.headers()['content-length'];if(size>6e5)errors.push('too big: '+size+' '+r.url())});p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});await p.goto(url);return p};
  const state=p=>p.evaluate(()=>window.__playtestState()),ready=(p,room)=>p.waitForFunction(n=>{const s=window.__playtestState?.();if(s?.ready&&s.room===n)return true;document.querySelector('#loading').click();return false},room,{timeout:20000});
  const fits=p=>p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight+2);
  const page=await open({viewport:{width:1366,height:768}});
  // The characters stay silent while their recordings are being checked: no recording, no browser voice, no setting.
  const heard=[];page.on('request',r=>{if(/\/voices\/.*mp3/.test(r.url()))heard.push(r.url().split('/').pop())});
  await page.evaluate(()=>{window.__spoken=[];if(window.speechSynthesis)speechSynthesis.speak=u=>window.__spoken.push(u.text)});
  await page.locator('[data-action=settings]').click();assert.equal(await page.locator('[data-action=talk]').count(),0);assert.equal(await page.locator('[data-action=voice]').count(),1);assert(await page.locator('#title-credits').isHidden());await page.locator('[data-action=back]').click();
  // The opening: each line waits for a press, is lettered into the picture, and leads to the pier.
  // Nothing is said while the opening loads, and no picture is big enough to keep a player waiting.
  await page.evaluate(()=>{window.__early=[];const look=()=>{if(window.__playtestState().line===0)return;const said=document.querySelector('#dialogue').textContent;if(said)window.__early.push(said);requestAnimationFrame(look)};look()});
  await page.locator('[data-action=new]').click();await page.waitForFunction(()=>window.__playtestState().line===0,null,{timeout:20000});
  assert.deepEqual(await page.evaluate(()=>window.__early),[]);
  for(let n=0,seen=new Set();n<12;n++){const s=await state(page);assert.equal(s.line,n);assert.deepEqual(s.options,['continue','skip']);assert(await fits(page));const said=await page.locator('#speech-caption span').textContent();assert(said&&!seen.has(said));seen.add(said);assert(await page.locator('#speech-caption canvas').isVisible());await page.keyboard.press('Enter')}
  await ready(page,1);
  const first=(await state(page)).selected;await page.keyboard.press('Space');assert.equal((await state(page)).selected,first+1);assert(await fits(page));
  // An action, its answer, and a saved game.
  await page.locator('[data-option=office]').click();await ready(page,2);await page.locator('[data-option=ledger]').click();assert((await state(page)).flags.harbourLog);
  assert.deepEqual(heard,[]);assert.deepEqual(await page.evaluate(()=>window.__spoken),[]);
  await page.locator('[data-option=settings]').click();assert.equal(await page.locator('#choices [data-option=talk]').count(),0);await page.locator('[data-option=back]').click();
  for(const room of [1,2,3,4,5,6,7,8,14,17,20,25,32]){
   await page.evaluate(([k,room])=>{const s=JSON.parse(localStorage.getItem(k));localStorage.setItem(k,JSON.stringify({...s,room,position:null,flags:room===32?{crossed:true}:room===20?{keane:true}:room===17?{lent:true}:room===25?{phoned:true}:room===14?{between:true}:room>5?{pewSolved:true,called:true}:s.flags}))},[KEY,room]);
   await page.reload();await page.locator('[data-action=continue]').click();await ready(page,room);
   const s=await state(page);assert(s.options.length>=3,'choices in room '+room);assert(await fits(page),'room '+room+' fits');
   assert(await page.evaluate(()=>{const c=document.querySelector('#background'),d=c.getContext('2d').getImageData(c.width>>1,c.height>>1,40,40).data;return new Set(d).size>4}),'room '+room+' is painted');
  }
  const phone=await open({viewport:{width:390,height:844}});
  await phone.locator('[data-action=settings]').click();await phone.locator('[data-action=mode]').click();await phone.locator('[data-action=back]').click();
  // One switch can skip the opening: wait for the highlight to reach it, then press.
  await phone.locator('[data-action=new]').click();await phone.waitForFunction(()=>window.__playtestState().line===0,null,{timeout:20000});assert(await fits(phone));
  await phone.waitForFunction(()=>{const s=window.__playtestState();return s.options[s.selected]==='skip'},null,{timeout:10000});await phone.keyboard.press('Enter');await ready(phone,1);assert(await fits(phone));
  const was=(await state(phone)).selected;await phone.waitForFunction(n=>window.__playtestState().selected!==n,was,{timeout:15000});
  // Upright, down to a small phone: nothing scrolls and no name in the satchel is broken.
  for(const [width,height] of [[390,844],[360,640]])for(const [room,flags] of [[3,{wren:true}],[14,{pane:true}],[5,{wren:true}],[7,{wren:true}]]){await phone.setViewportSize({width,height});await phone.evaluate(([k,d])=>localStorage.setItem(k,JSON.stringify(d)),[KEY,{room,flags,inventory:['order','phantom','warning','plate'],visited:[1,2,3,4,5,6,7,8,14]}]);await phone.reload();await phone.locator('[data-action=continue]').click();await ready(phone,room);if(room===14){assert(await fits(phone),'the square fits '+width+'x'+height);await phone.locator('#choices [data-option=raise]').click()}
   assert(await fits(phone),'room '+room+' fits '+width+'x'+height);
   // Phones have fonts of their own: a wide one must fit as well.
   await phone.addStyleTag({content:'#dialogue,#hint{font-family:Verdana,"DejaVu Sans",sans-serif!important}'});assert(await fits(phone),'room '+room+' fits '+width+'x'+height+' in a wide font');assert.deepEqual(await phone.evaluate(()=>[...document.querySelectorAll('#inventory button')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.textContent)),[])}
  await phone.close();await page.close();
  // A phone on its side: the picture is at least half the width, nothing scrolls or spills, and no word is broken across lines.
  const side=await open({viewport:{width:844,height:390}});side.setDefaultTimeout(8000);
  const sideways=async(name,reopen)=>{for(const [width,height] of [[844,390],[740,360],[932,430]]){
   await side.setViewportSize({width,height});if(reopen)await reopen();await side.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
   assert.deepEqual(await side.evaluate(()=>{
    const wrong=[],box=e=>e.getBoundingClientRect(),shown=e=>box(e).width>1&&getComputedStyle(e).visibility!=='hidden',inside=(a,b)=>a.left>=b.left-1&&a.right<=b.right+1&&a.top>=b.top-1&&a.bottom<=b.bottom+1;
    const d=document.documentElement,page={left:0,top:0,right:innerWidth,bottom:innerHeight},scene=box(document.querySelector('#scene')),caption=document.querySelector('#speech-caption'),overlay=document.querySelector('#overlay');
    if(d.scrollWidth>innerWidth||d.scrollHeight>innerHeight)wrong.push('the page scrolls');
    if(scene.width<innerWidth/2||!inside(scene,page))wrong.push('picture '+scene.width+' wide');
    if(shown(caption)&&!inside(box(caption),scene))wrong.push('caption leaves the picture');
    if(!overlay.hidden&&(overlay.scrollHeight>overlay.clientHeight+1||overlay.scrollWidth>overlay.clientWidth+1||!inside(box(overlay),scene)))wrong.push('close-up '+overlay.scrollHeight+' in '+overlay.clientHeight);
    for(const e of document.querySelectorAll('#adventure button,#adventure h1,#adventure .satchel h2,#location,#sentence,#prompt-mode,#mode-indicator,#dialogue,#hint,#hotspot-label,#overlay h2,#overlay h3,#overlay p,#overlay li,#overlay strong')){
     if(!shown(e))continue;const text=e.textContent.trim();
     if(!inside(box(e),page)||e.clientWidth&&(e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+3))wrong.push('spills: '+text);
     const walk=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);for(let t;t=walk.nextNode();)for(const w of t.data.matchAll(/[\p{L}\p{N}’]+/gu)){const r=document.createRange();r.setStart(t,w.index);r.setEnd(t,w.index+w[0].length);if(new Set([...r.getClientRects()].map(q=>Math.round(q.top))).size>1)wrong.push('broken word: '+w[0])}
    }
    return wrong}),[],name+' at '+width+'x'+height)}};
  const visit=async(room,inventory,flags)=>{await side.evaluate(([k,d])=>localStorage.setItem(k,JSON.stringify(d)),[KEY,{room,inventory,flags,visited:[1,2,3,4,5,6,7,8]}]);await side.reload();await side.locator('[data-action=continue]').click();await ready(side,room)};
  const pick=async(...ids)=>{for(const id of ids){await side.locator('.console [data-option='+id+']').click();await side.waitForFunction(()=>!window.__playtestState().busy&&!window.__playtestState().moving)}};
  const all=['order','phantom','warning','plate'];
  await visit(3,all,{knell:true});await sideways('the counter');await pick('settings','mode');await sideways('settings');await pick('mode','back','journal');await sideways('the notebook',()=>pick('back','journal'));await pick('back','mabel');
  while((await state(side)).menu==='talk'){await sideways('a conversation');await pick('continue')}
  await pick('street','cabinet','clip','j6','j7','j8');assert.equal((await state(side)).options.length,14);await sideways('the hill');
  await visit(8,all,{pewSolved:true,called:true,ruth:true,cord:true,glass:true});await pick('locker','stand');assert.equal((await state(side)).menu,'glass');await sideways('the glass of water');
  await visit(4,['order'],{cleared:true});await pick('benchregister');await sideways('the test bench');await pick('wait');await sideways('a result');await pick('tell');await sideways('what Mabel says');
  await visit(14,all,{pane:true});await sideways('the square');await pick('raise');await sideways('the pane of glass');assert.equal(await side.evaluate(()=>getComputedStyle(document.querySelector('#speech-caption')).visibility),'hidden','his words do not cover the view');for(const id of ['doors','line','tree','sea','well']){await pick(id);await sideways('the glass at '+id)}
  await visit(25,all,{phoned:true});await sideways('the study');await visit(17,all,{lent:true});await pick('seals','compare');await sideways('the seals');await pick('wax');await sideways('the wax');
  await visit(20,all,{keane:true});await sideways('the cellar');await pick('lantern','out','stairdoor','shut');while((await state(side)).menu==='talk'){await sideways('the door shutting');await pick('continue')}
  await visit(32,all,{crossed:true});await sideways('the old square');await pick('front','enter');while((await state(side)).menu==='talk'){await sideways('the church doors');await pick('continue')}
  await visit(3,all,{wren:true});await pick('journal');await sideways('the full notebook',()=>pick('back','journal'));
  assert.deepEqual(errors,[]);
  console.log('Smoke: new game, saved game, all the rooms, one-switch scanning on a phone, and a phone on its side.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
