/* P06 played through: the pane from the window, the old square seen through it, and the church doors. Every press is one of the two switches. */
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url=process.env.PLAYTEST_URL||'http://127.0.0.1:8765/playtest/',KEY='drowned-hour-opening-v1';
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--mute-audio'],executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
  const errors=[],save={room:3,inventory:['order','phantom','warning','plate'],flags:{dream:true,traced:true},visited:[1,2,3,4,5,6,7,8,14]};
  const open=async(options,data=save)=>{const p=await browser.newPage({reducedMotion:'reduce',...options});p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
   await p.goto(url);await p.evaluate(([k,d])=>localStorage.setItem(k,JSON.stringify(d)),[KEY,data]);await p.reload();await p.locator('[data-action=continue]').click();await settle(p);return p};
  const state=p=>p.evaluate(()=>window.__playtestState());
  const settle=p=>p.waitForFunction(()=>{const s=window.__playtestState?.();if(s?.ready&&!s.busy&&!s.moving)return true;document.querySelector('#loading').click();return false},null,{timeout:20000});
  const fits=p=>p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight+2);
  const page=await open({viewport:{width:1366,height:768}});
  const choose=async id=>{const s=await state(page),to=s.options.indexOf(id);assert(to>=0,id+' in '+s.options);for(let n=(to-s.selected+s.options.length)%s.options.length;n>0;n--)await page.keyboard.press('Space');assert.equal((await state(page)).selected,to);await page.keyboard.press('Enter');await settle(page)};
  const talkOn=async()=>{while((await state(page)).menu==='talk')await choose('continue')};
  await choose('window');await choose('take');await talkOn();assert((await state(page)).flags.pane);await choose('street');await choose('square');
  await choose('raise');assert.equal((await state(page)).menu,'pane');assert(await fits(page));await page.screenshot({path:'glass-held.png'});
  for(const id of ['doors','line','tree','sea']){await choose(id);assert.equal((await state(page)).pane.at,id);await choose('lower');const s=await state(page);assert.equal(s.room,14);assert.equal(s.menu,'world');assert(!s.flags.crossed,id);await choose('raise')}
  // A save made while he is looking through it loses nothing.
  await page.reload();await page.locator('[data-action=continue]').click();await settle(page);assert.equal((await state(page)).pane.tries,4);await choose('raise');
  await choose('well');await choose('lower');assert.equal((await state(page)).room,32);assert.equal((await state(page)).scene,'Open');assert(await fits(page));
  // Back through the well and in again, before anything has happened.
  await choose('back');assert.equal((await state(page)).room,14);await choose('raise');await choose('well');await choose('lower');
  const view=()=>page.evaluate(()=>['background','actors'].map(id=>document.getElementById(id).toDataURL()).join());
  await choose('people');await choose('talk');await choose('front');await choose('enter');const scenes=[];let last=await view();
  while((await state(page)).menu==='talk'){const s=(await state(page)).scene;if(scenes.at(-1)!==s){scenes.push(s);const now=await view();if(scenes.length>1)assert.notEqual(now,last,s+' looks different');last=now;if(s==='Turned')await page.screenshot({path:'glass-turned.png'})}await choose('continue')}
  assert.deepEqual(scenes,['Open','Turned','Shut']);assert((await state(page)).flags.church);assert(!(await state(page)).options.includes('people'));
  await page.reload();await page.locator('[data-action=continue]').click();await settle(page);assert.equal((await state(page)).scene,'Shut');
  await choose('back');assert(!(await state(page)).options.includes('raise'));await choose('lane');await choose('cable');await choose('mabel');await talkOn();assert((await state(page)).flags.wren);await page.close();

  // On a phone, one switch can reach everything in the glass, and the snow moves.
  const phone=await open({viewport:{width:390,height:844},reducedMotion:'no-preference'},{...save,room:14,flags:{pane:true}});await phone.evaluate(()=>localStorage.setItem('drowned-hour-controls-v1',JSON.stringify({one:true})));await phone.reload();await phone.locator('[data-action=continue]').click();await settle(phone);
  assert.equal((await state(phone)).options[0],'raise');await phone.waitForFunction(()=>{const s=window.__playtestState();return s.options[s.selected]==='raise'},null,{timeout:40000});await phone.keyboard.press('Enter');assert.equal((await state(phone)).menu,'pane');assert(await fits(phone));
  const look=()=>phone.evaluate(()=>document.querySelector('#actors').toDataURL()),before=await look();await phone.waitForTimeout(400);assert.notEqual(await look(),before);
  await phone.waitForFunction(()=>{const s=window.__playtestState();return s.options[s.selected]==='well'},null,{timeout:20000});await phone.keyboard.press('Enter');await phone.waitForFunction(()=>{const s=window.__playtestState();return s.options[s.selected]==='lower'},null,{timeout:20000});await phone.keyboard.press('Enter');
  await phone.waitForFunction(()=>{const s=window.__playtestState();if(s.room===32&&s.ready)return true;document.querySelector('#loading').click();return false},null,{timeout:20000});assert(await fits(phone));
  assert.deepEqual(errors,[]);console.log('P06 solved with two switches; the glass, the turn and the shut doors are all seen; saves kept; one switch crosses on a phone.');
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
