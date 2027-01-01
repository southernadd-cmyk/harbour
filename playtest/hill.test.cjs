/* P05 played through before P04, which is open at the same time: the call on the cut line, the climb, and the well. Every press is one of the two switches. */
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url=process.env.PLAYTEST_URL||'http://127.0.0.1:8765/playtest/',KEY='drowned-hour-opening-v1';
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--mute-audio'],executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
  const errors=[],save={room:3,inventory:['order','phantom','warning','plate'],flags:{knell:true},visited:[1,2,3,4,5,6,7,8]};
  const open=async(options,data=save)=>{const p=await browser.newPage({reducedMotion:'reduce',...options});p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
   await p.goto(url);await p.evaluate(([k,d])=>localStorage.setItem(k,JSON.stringify(d)),[KEY,data]);await p.reload();await p.locator('[data-action=continue]').click();await settle(p);return p};
  const state=p=>p.evaluate(()=>window.__playtestState());
  const settle=p=>p.waitForFunction(()=>{const s=window.__playtestState?.();if(s?.ready&&!s.busy&&!s.moving)return true;document.querySelector('#loading').click();return false},null,{timeout:20000});
  const fits=p=>p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.documentElement.scrollHeight<=innerHeight+2);
  const page=await open({viewport:{width:1366,height:768}});
  const choose=async id=>{const s=await state(page),to=s.options.indexOf(id);assert(to>=0,id+' in '+s.options);for(let n=(to-s.selected+s.options.length)%s.options.length;n>0;n--)await page.keyboard.press('Space');assert.equal((await state(page)).selected,to);await page.keyboard.press('Enter');await settle(page)};
  const talkOn=async()=>{while((await state(page)).menu==='talk')await choose('continue')};
  await choose('mabel');await talkOn();assert((await state(page)).flags.bellset);await choose('street');assert(!(await state(page)).options.includes('square'));
  await choose('cabinet');await choose('clip');assert.equal((await state(page)).menu,'hill');assert(await fits(page));assert.equal((await state(page)).options.length,13);
  await choose('j6');await choose('j9');assert.deepEqual((await state(page)).junctions,{6:'up',9:'down'});
  // Leaving the hill, and the game, loses nothing.
  await choose('back');await page.reload();await page.locator('[data-action=continue]').click();await settle(page);await choose('cabinet');await choose('clip');assert.deepEqual((await state(page)).junctions,{6:'up',9:'down'});
  await choose('j7');assert(!(await state(page)).options.includes('square'));await choose('j8');assert.equal((await state(page)).options[0],'square');assert(await fits(page));await page.screenshot({path:'hill-climb.png'});
  await choose('square');assert.equal((await state(page)).room,14);assert(await fits(page));
  for(const id of ['junction7','junction8','gate','gaslamp']){await choose(id);await choose('clip');assert(!(await state(page)).flags.answered,id)}
  await choose('well');await choose('clip');await page.screenshot({path:'hill-well.png'});assert.equal((await state(page)).menu,'talk');await talkOn();assert((await state(page)).flags.answered);
  await choose('lane');assert((await state(page)).options.includes('square'));await choose('cable');await choose('mabel');await talkOn();assert((await state(page)).flags.traced);await choose('journal');assert((await page.locator('#overlay').textContent()).includes('Bring the glass'));assert((await page.locator('#overlay').textContent()).includes('feet on the ward'));await page.close();

  // With animation on, the lantern walks between junctions. On a phone, one switch can reach them all.
  const night=await open({viewport:{width:1366,height:768},reducedMotion:'no-preference'},{...save,room:5,flags:{bellset:true}}),look=()=>night.evaluate(()=>document.querySelector('#actors').toDataURL());
  await night.locator('[data-option=cabinet]').click();await settle(night);await night.locator('[data-option=clip]').click();await night.waitForFunction(()=>window.__playtestState().menu==='hill');
  await night.locator('[data-option=j6]').click();const before=await look();await night.waitForTimeout(400);assert.notEqual(await look(),before,'the lantern moves');await night.close();
  const phone=await open({viewport:{width:390,height:844}},{...save,room:5,flags:{bellset:true}});await phone.evaluate(()=>localStorage.setItem('drowned-hour-controls-v1',JSON.stringify({one:true,reduced:true})));await phone.reload();await phone.locator('[data-action=continue]').click();await settle(phone);
  await phone.locator('[data-option=cabinet]').click();await settle(phone);await phone.locator('[data-option=clip]').click();await settle(phone);assert(await fits(phone));await phone.waitForFunction(()=>{const s=window.__playtestState();return s.options[s.selected]==='j3'},null,{timeout:12000});await phone.keyboard.press('Enter');assert.deepEqual((await state(phone)).junctions,{3:'up'});await phone.screenshot({path:'hill-phone.png'});
  // The notebook turns its pages with the switches: every note is on a page that fits, and it opens at the newest.
  for(const viewport of [{width:1366,height:768},{width:390,height:844},{width:1024,height:768}]){
   const p=await open({viewport},{...save,flags:{traced:true,dream:true,noSpire:true,broken:true,cord:true,feet:true}}),seen=[],want=await p.evaluate(()=>DrownedStory.journal(DrownedStory.sanitise(JSON.parse(localStorage.getItem('drowned-hour-opening-v1')))).map(([,n])=>n));
   await p.locator('[data-option=journal]').click();let pages=0;
   for(;;){const page=await p.evaluate(()=>{const o=document.querySelector('#overlay');return {notes:[...o.querySelectorAll('li')].map(l=>l.textContent),fits:o.scrollHeight<=o.clientHeight+1}});assert(page.fits,'page '+pages+' fits at '+viewport.width);assert(page.notes.length);seen.unshift(...page.notes);if(!pages++)assert(page.notes.at(-1).includes('Bring the glass'));if(pages===1)await p.screenshot({path:'notes-'+viewport.width+'.png'});if(!(await state(p)).options.includes('earlier'))break;await p.locator('[data-option=earlier]').click()}
   assert(pages>1);assert.deepEqual(seen.map(n=>n.replace(/^Assignment: /,'')),want);for(let n=1;n<pages;n++)await p.locator('[data-option=later]').click();assert(!(await state(p)).options.includes('later'));await p.close()}
  assert.deepEqual(errors,[]);console.log('P05 solved with two switches; the climb is kept in a save; the lantern moves; a phone with one switch fits.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
