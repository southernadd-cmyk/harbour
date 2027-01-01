/* The quick check on every change: the title starts a game, all ten rooms open, and one switch works on a phone.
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
  for(const room of [1,2,3,4,5,6,7,8,14,32]){
   await page.evaluate(([k,room])=>{const s=JSON.parse(localStorage.getItem(k));localStorage.setItem(k,JSON.stringify({...s,room,position:null,flags:room===32?{crossed:true}:room===14?{between:true}:room>5?{pewSolved:true,called:true}:s.flags}))},[KEY,room]);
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
  assert.deepEqual(errors,[]);
  console.log('Smoke: new game, saved game, all ten rooms, and one-switch scanning on a phone.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
