/* P03 in the browser, from the end of P02, with two-switch emulation; then the water in motion and a phone-sized one-switch check. */
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url=process.env.PLAYTEST_URL||'http://127.0.0.1:8765/playtest/',KEY='drowned-hour-opening-v1';
const save={room:3,inventory:['order','phantom','warning','plate'],flags:{pewSolved:true},visited:[1,2,3,4,5]};
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--mute-audio'],executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
  const errors=[],open=async(options,data)=>{const p=await browser.newPage(options);p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
   await p.goto(url);await p.evaluate(([k,d])=>localStorage.setItem(k,JSON.stringify(d)),[KEY,data]);await p.reload();await p.locator('[data-action=continue]').click();await p.waitForFunction(()=>window.__playtestState?.().ready);return p};
  const page=await open({viewport:{width:1366,height:768},reducedMotion:'reduce'},save),state=()=>page.evaluate(()=>window.__playtestState());
  const fit=async p=>assert(await p.evaluate(()=>{const o=document.querySelector('#overlay'),s=document.querySelector('#scene').getBoundingClientRect();if(document.documentElement.scrollWidth>innerWidth||document.documentElement.scrollHeight>innerHeight+2)return false;if(o.hidden)return true;const b=o.getBoundingClientRect();return o.scrollHeight<=o.clientHeight+1&&b.top>=s.top-1&&b.bottom<=s.bottom+1}),'page and close-up fit');
  const round=async p=>assert(await p.evaluate(()=>{const w=document.querySelector('#water').getBoundingClientRect(),t=document.querySelector('#water-side').getBoundingClientRect();return Math.abs(w.width/w.height-176/144)<.04&&w.right<=t.left+1}),'undistorted glass, beside its words');
  const choose=async id=>{const st=await state(),i=st.options.indexOf(id);assert(i>=0,'missing '+id+' in '+st.options);for(let k=0;k<(i-st.selected+st.options.length)%st.options.length;k++)await page.keyboard.press('Space');await page.keyboard.press('Enter');await page.waitForFunction(()=>!window.__playtestState().moving&&!window.__playtestState().busy)};
  const talkOn=async()=>{while((await state()).menu==='talk')await page.keyboard.press('Enter')};
  const stand=async(id,from,wave)=>{await choose(id);await choose('stand');const s=await state();assert.equal(s.menu,'glass');assert.deepEqual(s.water,{from,wave});assert((await page.locator('#water-text').textContent()).length>10);assert(await page.evaluate(()=>{const c=document.querySelector('#speech-caption'),a=c.getBoundingClientRect();return !c.hidden&&a.height>10&&getComputedStyle(c).visibility==='visible'&&a.bottom<=document.querySelector('#overlay').getBoundingClientRect().top}),'the words are on the picture, above the glass');await fit(page);await round(page)};
  await choose('mabel');await talkOn();await choose('street');assert((await state()).options.includes('steps'));await choose('steps');assert.equal((await state()).room,6);await page.screenshot({path:'hospital-reception.png'});
  await choose('inward');assert.equal((await state()).room,7);await choose('ruth');await choose('talk');assert.equal((await state()).menu,'talk');await page.screenshot({path:'hospital-exchange.png'});await talkOn();
  await choose('board');await choose('pull');assert((await state()).flags.cord);
  await choose('ward');assert.equal((await state()).room,8);await page.screenshot({path:'ward-found.png'});
  await choose('locker');await choose('take');assert((await state()).flags.glass);
  await stand('desk8','left','coarse');await page.screenshot({path:'ward-water.png'});await choose('pickup');
  await stand('radiator8','middle','coarse');await choose('pickup');
  await choose('radiator8');await choose('valve');
  await stand('desk8','right','fine');await choose('pickup');await stand('locker','left','fine');await choose('pickup');await stand('bed','none','none');await choose('pickup');
  await choose('bed');await choose('push');assert.equal((await state()).bell.bed,'aside');assert(!(await state()).options.includes('locker'));await page.screenshot({path:'ward-pushed.png'});
  await page.reload();await page.locator('[data-action=continue]').click();await page.waitForFunction(()=>window.__playtestState?.().ready);assert.equal((await state()).bell.bed,'aside');
  await stand('gap','middle','fine');assert((await state()).flags.found);await choose('continue');await page.keyboard.press('Enter');await page.keyboard.press('Enter');assert.equal((await state()).water.from,'inward');await fit(page);await page.screenshot({path:'ward-bell.png'});
  await talkOn();assert(await page.locator('#overlay').isHidden());assert.equal((await state()).water,null);
  await choose('exchange');await choose('ruth');await choose('talk');for(let i=0;i<5;i++)await page.keyboard.press('Enter');await page.screenshot({path:'hospital-knell.png'});await talkOn();assert((await state()).flags.knell);
  await choose('journal');assert((await page.locator('#overlay').textContent()).includes('place left for me'));
  // P04, straight on: feet on the ward.
  await choose('back');await choose('ruth');await choose('talk');await talkOn();assert((await state()).flags.feet);await choose('ward');await page.screenshot({path:'ward-sleepers.png'});
  const give=async(thing,who)=>{await choose(thing);await choose('take');await choose(who);await choose('give')};
  await give('cord','fisherman');assert(!(await state()).flags.rope);await give('stool','widow');assert(!(await state()).flags.well);assert((await state()).options.includes('cord'));
  await give('jug','widow');await talkOn();await page.reload();await page.locator('[data-action=continue]').click();await page.waitForFunction(()=>window.__playtestState?.().ready);assert((await state()).flags.well);
  await give('stool','student');await talkOn();await give('cord','fisherman');await talkOn();assert.deepEqual((await state()).options.slice(0,2),['ring','exchange']);
  await choose('ring');await choose('fill');await fit(page);await page.screenshot({path:'ward-ring.png'});await talkOn();assert((await state()).flags.ring);assert((await state()).options.includes('desk8'));
  await choose('exchange');await choose('ruth');await choose('talk');await talkOn();assert((await state()).flags.dream);assert.deepEqual(errors,[]);await page.close();

  // The sleepers move, and the ink comes down while they take their places.
  const night=await open({viewport:{width:1366,height:768}},{...save,room:8,flags:{knell:true,well:true,step:true},dream:{carry:'cord'}}),tap=id=>night.locator('[data-option="'+id+'"]').click(),look=()=>night.evaluate(()=>document.querySelector('#actors').toDataURL());
  await night.waitForTimeout(900);const still=await look();await night.waitForTimeout(500);assert.notEqual(await look(),still,'the sleepers move');
  await tap('fisherman');await tap('give');await night.waitForFunction(()=>window.__playtestState().menu==='talk');await tap('continue');await tap('continue');await night.waitForFunction(()=>window.__playtestState().line===2&&!window.__playtestState().busy);await tap('continue');
  await night.waitForFunction(()=>window.__playtestState().options[0]==='ring'||window.__playtestState().line===3);assert((await night.evaluate(()=>window.__playtestState().flags)).rope);assert.deepEqual(errors,[]);await night.close();

  const ready={...save,room:8,flags:{pewSolved:true,called:true,ruth:true,glass:true}};
  const live=await open({viewport:{width:1366,height:768}},ready),press=id=>live.locator('[data-option="'+id+'"]').click();
  await press('desk8');await press('stand');await live.waitForFunction(()=>window.__playtestState().menu==='glass');
  const shot=()=>live.evaluate(()=>document.querySelector('#water').toDataURL());const one=await shot();await live.waitForTimeout(400);assert.notEqual(await shot(),one,'the rings move');await live.close();

  const mob=await open({viewport:{width:390,height:844},reducedMotion:'reduce'},ready);await mob.evaluate(()=>localStorage.setItem('drowned-hour-controls-v1',JSON.stringify({one:true})));await mob.reload();await mob.locator('[data-action=continue]').click();await mob.waitForFunction(()=>window.__playtestState?.().ready);
  const wait=id=>mob.waitForFunction(id=>{const s=window.__playtestState();return s.options[s.selected]===id},id,{timeout:30000,polling:50});
  await wait('desk8');await mob.keyboard.press('Enter');await wait('stand');await mob.keyboard.press('Enter');await mob.waitForFunction(()=>window.__playtestState().menu==='glass');await fit(mob);await round(mob);await mob.screenshot({path:'ward-phone.png'});
  assert.deepEqual(errors,[]);console.log('P03 and P04 solved with two switches; rings, save, knell and notebook checked; water moves; phone-sized one-switch reading fits.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
