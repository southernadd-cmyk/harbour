/* P07 played through: the telephone, Keane, and the doorway that only shows in the dark. Every press is one of the two switches. */
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url=process.env.PLAYTEST_URL||'http://127.0.0.1:8765/playtest/',KEY='drowned-hour-opening-v1';
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--mute-audio'],executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
  const errors=[],save={room:3,inventory:['order','phantom','warning','plate'],flags:{wren:true},visited:[1,2,3,4,5,6,7,8,14]};
  const open=async(options,data=save)=>{const p=await browser.newPage({reducedMotion:'reduce',...options});p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
   await p.goto(url);await p.evaluate(([k,d])=>localStorage.setItem(k,JSON.stringify(d)),[KEY,data]);await p.reload();await p.locator('[data-action=continue]').click();await settle(p);return p};
  const state=p=>p.evaluate(()=>window.__playtestState());
  const settle=p=>p.waitForFunction(()=>{const s=window.__playtestState?.();if(s?.ready&&!s.busy&&!s.moving)return true;document.querySelector('#loading').click();return false},null,{timeout:20000});
  const fits=p=>p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight+2);
  const page=await open({viewport:{width:1366,height:768}});
  const choose=async id=>{const s=await state(page),to=s.options.indexOf(id);assert(to>=0,id+' in '+s.options);for(let n=(to-s.selected+s.options.length)%s.options.length;n>0;n--)await page.keyboard.press('Space');assert.equal((await state(page)).selected,to);await page.keyboard.press('Enter');await settle(page)};
  const talkOn=async()=>{while((await state(page)).menu==='talk')await choose('continue')};
  let shots=0;const shot=()=>process.env.SHOTS?page.screenshot({path:process.env.SHOTS+'/'+String(shots++).padStart(2,'0')+'.png'}):null;
  await choose('mabel');while((await state(page)).menu==='talk'){await shot();await choose('continue')}assert((await state(page)).flags.phoned);assert((await state(page)).sound);
  await choose('street');await choose('square');assert(!(await state(page)).options.includes('cellar'));await shot();await choose('keane');await choose('talk');await shot();await talkOn();await choose('cellar');assert.equal((await state(page)).room,20);assert.equal(await page.locator('.loc span').textContent(),'CHAPTER II');assert(await fits(page));await shot();
  const view=()=>page.evaluate(()=>document.getElementById('background').toDataURL()),looks=[];
  const see=async scene=>{assert.equal((await state(page)).scene,scene);assert(await fits(page));const now=await view();assert(!looks.includes(now),scene+' looks different');looks.push(now);await shot()};
  await choose('shade');await choose('look');await see('Left');await choose('lantern');await choose('up');await see('Near');await choose('lantern');await choose('down');
  await choose('lantern');await choose('carry');await see('Right');await choose('farlantern');await choose('out');await see('Door');assert(!(await state(page)).options.includes('arch'));
  // A save made half way keeps the lantern where it was.
  await page.reload();await page.locator('[data-action=continue]').click();await settle(page);assert.deepEqual((await state(page)).cellar,{lamp:'out',door:'open'});
  await choose('stairdoor');await choose('shut');const scenes=new Set();while((await state(page)).menu==='talk'){scenes.add((await state(page)).scene);await choose('continue')}assert(scenes.has('Door'));await see('Dark');
  // Lighting it again hides the doorway, and nothing is lost.
  await choose('lantern');await choose('light');assert((await state(page)).options.includes('shade'));await choose('lantern');await choose('out');await talkOn();
  await choose('arch');await choose('touch');await shot();await talkOn();assert((await state(page)).flags.arch);await choose('up');await shot();assert.equal((await state(page)).room,14);await page.close();

  // On a phone, one switch can do it, and the lamp flickers.
  const phone=await open({viewport:{width:390,height:844},reducedMotion:'no-preference'},{...save,room:20,flags:{keane:true},cellar:{lamp:'left',door:'shut'}});await phone.evaluate(()=>localStorage.setItem('drowned-hour-controls-v1',JSON.stringify({one:true})));await phone.reload();await phone.locator('[data-action=continue]').click();await settle(phone);assert(await fits(phone));
  const look=()=>phone.evaluate(()=>document.querySelector('#actors').toDataURL()),before=await look();await phone.waitForTimeout(400);assert.notEqual(await look(),before);
  const scan=async id=>{await phone.waitForFunction(i=>{const s=window.__playtestState();return !s.busy&&!s.moving&&s.options[s.selected]===i},id,{timeout:40000});await phone.keyboard.press('Enter');await settle(phone)};
  await scan('lantern');await scan('out');while((await state(phone)).menu==='talk')await scan('continue');assert.equal((await state(phone)).scene,'Dark');assert.equal(await phone.evaluate(()=>getComputedStyle(document.querySelector('#speech-caption')).visibility),'hidden','words keep off the picture');assert.match(await phone.locator('#dialogue').textContent(),/hiding it/);await scan('arch');await scan('touch');assert((await state(phone)).flags.arch);assert(await fits(phone));
  assert.deepEqual(errors,[]);console.log('P07 solved with two switches; five lights all look different; saves kept; one switch solves it on a phone.');
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
