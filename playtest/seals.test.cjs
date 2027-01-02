/* P08 played through: Mr Wren's study, the deeds vault, and one seal that is in both his pocket and a grave. Every press is one of the two switches. */
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url=process.env.PLAYTEST_URL||'http://127.0.0.1:8765/playtest/',KEY='drowned-hour-opening-v1';
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--mute-audio'],executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
  const errors=[],save={room:5,inventory:['order','phantom','warning','plate'],flags:{phoned:true},visited:[1,2,3,4,5,6,7,8,14]};
  const open=async(options,data=save)=>{const p=await browser.newPage({reducedMotion:'reduce',...options});p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
   await p.goto(url);await p.evaluate(([k,d])=>localStorage.setItem(k,JSON.stringify(d)),[KEY,data]);await p.reload();await p.locator('[data-action=continue]').click();await settle(p);return p};
  const state=p=>p.evaluate(()=>window.__playtestState());
  const settle=p=>p.waitForFunction(()=>{const s=window.__playtestState?.();if(s?.ready&&!s.busy&&!s.moving)return true;document.querySelector('#loading').click();return false},null,{timeout:20000});
  const fits=p=>p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight+2);
  const page=await open({viewport:{width:1366,height:768}});
  const choose=async id=>{const s=await state(page),to=s.options.indexOf(id);assert(to>=0,id+' in '+s.options);for(let n=(to-s.selected+s.options.length)%s.options.length;n>0;n--)await page.keyboard.press('Space');assert.equal((await state(page)).selected,to);await page.keyboard.press('Enter');await settle(page)};
  const talkOn=async()=>{while((await state(page)).menu==='talk')await choose('continue')};
  let shots=0;const shot=(p=page,tag='')=>process.env.SHOTS?p.screenshot({path:process.env.SHOTS+'/'+tag+String(shots++).padStart(2,'0')+'.png'}):null;
  // Two frames on, whatever was pressed has been drawn.
  const pixels=p=>p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(document.querySelector('#actors').toDataURL())))));
  await choose('wrenhouse');assert.equal((await state(page)).room,25);assert(await fits(page));await shot();await choose('wren');await choose('talk');await shot();await talkOn();await choose('wren');await choose('give');await shot();await talkOn();assert((await state(page)).inventory.includes('seal'));
  await choose('studydoor');await choose('square');await choose('vault');assert.equal((await state(page)).room,17);assert(await fits(page));await shot();
  await choose('seals');await choose('compare');assert.equal((await state(page)).menu,'seals');assert(await fits(page));await shot();const looks=[await pixels(page)];
  const changed=async what=>{const now=await pixels(page);assert(!looks.includes(now),what+' shows');looks.push(now);assert(await fits(page));await shot()};
  await choose('wax');await changed('wax');await choose('drop');await changed('the dent');await choose('mark');await choose('back');await choose('mark');await choose('mark-ring');await changed('the mark');await choose('wax');await changed('the mark in wax');assert(!(await state(page)).flags.oneseal);
  // A save made half way keeps the marks.
  await page.reload();await page.locator('[data-action=continue]').click();await settle(page);assert.deepEqual((await state(page)).seals,{dent:true,mark:'ring',old:false});
  await choose('seals');await choose('compare');await choose('old');await changed('the scratch');await choose('wax');assert((await state(page)).flags.oneseal);await changed('the last prints');await talkOn();const s=await state(page);assert.equal(s.menu,'world');assert.equal(s.sealView,null);
  await choose('vaultdoor');assert.equal((await state(page)).room,14);await page.close();

  // Each mark looks different, and one switch can do all of it on a phone.
  const phone=await open({viewport:{width:390,height:844}},{...save,room:17,flags:{lent:true}});await phone.evaluate(()=>localStorage.setItem('drowned-hour-controls-v1',JSON.stringify({one:true,reduced:true})));await phone.reload();await phone.locator('[data-action=continue]').click();await settle(phone);
  const scan=async id=>{await phone.waitForFunction(i=>{const s=window.__playtestState();return !s.busy&&!s.moving&&s.options[s.selected]===i},id,{timeout:40000});await phone.keyboard.press('Enter');await settle(phone)};
  await scan('seals');await scan('compare');await scan('old');await scan('mark');await scan('mark-line');assert(await fits(phone));assert.equal(await phone.evaluate(()=>getComputedStyle(document.querySelector('#speech-caption')).visibility),'hidden','words keep off the picture');await shot(phone,'phone');await scan('wax');while((await state(phone)).menu==='talk')await scan('continue');assert((await state(phone)).flags.oneseal);
  assert.deepEqual(errors,[]);console.log('P08 solved with two switches; every mark and print shows; saves kept; one switch solves it on a phone.');
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
