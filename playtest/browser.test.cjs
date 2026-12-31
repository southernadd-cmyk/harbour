const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url=process.env.PLAYTEST_URL||'http://127.0.0.1:8765/playtest/';
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined});
 try{
  const page=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'});const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error('PAGE ERROR',e.message)});page.on('console',m=>{if(m.type()==='error')console.error('BROWSER ERROR',m.text())});page.on('response',r=>{if(r.status()>=400)console.error('HTTP',r.status(),r.url())});page.on('requestfailed',r=>console.error('REQUEST FAILED',r.url(),r.failure()?.errorText));await page.goto(url);const state=()=>page.evaluate(()=>window.__playtestState());const ready=async()=>{try{await page.waitForFunction(()=>window.__playtestState?.().ready&&!window.__playtestState().busy)}catch(e){console.error('INITIAL STATE',await page.evaluate(()=>({state:window.__playtestState?.(),body:document.body.innerText})));await page.screenshot({path:'playtest-screenshot.png'});throw e}};
  const choice=(p,id)=>p.locator('[data-action="'+id+'"]');
  assert.deepEqual(await page.locator('#title-choices button').allTextContents(),['Start New Game','Continue Game','Settings','Back to Hub']);
  assert(await choice(page,'continue').isDisabled());
  assert.equal(await page.evaluate(()=>localStorage.getItem('drowned-hour-opening-v1')),null);
  await page.keyboard.press('Space'); // Next skips unavailable Continue.
  await page.keyboard.press('Enter');
  assert(await choice(page,'motion').isVisible());
  await page.keyboard.press('Escape');
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('Enter');
  await ready();assert.equal((await state()).room,1);await page.locator('#speech-caption').waitFor({state:'visible'});
  const fit=async p=>{await p.evaluate(()=>document.fonts.ready);const layout=await p.evaluate(()=>{const stage=document.querySelector('#scene').getBoundingClientRect(),console=document.querySelector('.console').getBoundingClientRect();return {height:document.documentElement.scrollHeight,viewport:innerHeight,stage:stage.width/stage.height,consoleBottom:console.bottom,font:document.fonts.check('16px "Harbour Pixels"')}});assert(layout.height<=layout.viewport+2,JSON.stringify(layout));assert(layout.consoleBottom<=layout.viewport+2,JSON.stringify(layout));assert(Math.abs(layout.stage-1672/941)<.03,JSON.stringify(layout));assert(layout.font)};
  await fit(page);await page.screenshot({path:'pixel-hud-1366.png'});
  await page.setViewportSize({width:1748,height:775});await fit(page);await page.screenshot({path:'pixel-hud-ultrawide.png'});await page.setViewportSize({width:1366,height:768});

  const atlas=await page.evaluate(async()=>{const i=new Image();i.src='../prototype/output/Mudeater-Original-Clothes-96colour-Atlas.png';await i.decode();return [i.naturalWidth,i.naturalHeight]});assert.deepEqual(atlas,[2106,1440]);
  const choose=async id=>{const st=await state();const idx=st.options.indexOf(id);assert(idx>=0,'missing '+id+' in '+st.options);for(let i=0;i<(idx-st.selected+st.options.length)%st.options.length;i++)await page.keyboard.press('Space');await page.keyboard.press('Enter');await page.waitForFunction(()=>!window.__playtestState().moving&&!window.__playtestState().busy,{},{timeout:15000})};
  // All five locations through switch emulation, including inward facing.
  const started=Date.now();await choose('office');assert(Date.now()-started>=2050,'intertitle must remain long enough to read');assert.equal((await state()).room,2);assert.equal((await state()).face,6);assert(await page.locator('#loading').isHidden());assert.equal(await page.locator('#loading').evaluate(e=>getComputedStyle(e).animationName),'none');
  await choose('ledger');assert((await state()).flags.harbourLog);
  await choose('pier');assert.equal((await state()).room,1);assert.equal((await state()).face,7);
  await choose('town');assert.equal((await state()).room,5);assert.equal((await state()).face,6);
  await choose('cabinet');assert((await state()).flags.broken);
  await choose('cable');assert.equal((await state()).room,3);assert.equal((await state()).face,2);
  await choose('mabel');assert((await state()).flags.cleared);
  await page.setViewportSize({width:1748,height:755});await fit(page);
  const cap=await page.locator('#speech-caption').evaluate(node=>({text:node.textContent,color:getComputedStyle(node).color,bg:getComputedStyle(node).backgroundColor,bounds:node.getBoundingClientRect().toJSON()}));
  assert(cap.text.length<=145,cap.text);assert.equal(cap.color,'rgb(255, 246, 229)');assert.equal(cap.bg,'rgb(17, 20, 31)');assert(cap.bounds.bottom<=755);
  await page.screenshot({path:'readable-dialogue.png'});await page.setViewportSize({width:1366,height:768});
  await choose('bench');assert.equal((await state()).room,4);assert.equal((await state()).face,2);
  // One selection opens experiment; each alternative is informative, never consumes inventory.
  await choose('benchregister');assert.equal((await state()).menu,'experiment');await fit(page);
  assert.equal(await page.locator('#line-state').textContent(),'Connected');assert.equal(await page.locator('.instrument-grid h3').first().evaluate(e=>getComputedStyle(e).color),'rgb(240, 204, 140)');assert.equal(await page.locator('#paper-state').textContent(),'Fresh and blank');
  assert((await page.locator('#test-goal, .test-goal').textContent()).includes('new marks'));
  await page.screenshot({path:'experiment-setup.png'});
  await choose('connected');assert((await state()).flags.checkedConnected);assert(!(await state()).flags.tested);assert.equal((await state()).menu,'cue');
  assert.equal(await page.locator('#line-state').textContent(),'Signal detected');assert.equal(await page.locator('#paper-state').textContent(),'New marks appeared');assert((await page.locator('#trial-finding').textContent()).includes('crossed wire'));await page.screenshot({path:'experiment-connected.png'});
  await choose('try-again');assert.equal((await state()).menu,'experiment');
  await choose('old-paper');assert((await state()).flags.checkedOldPaper);assert(!(await state()).flags.tested);assert.equal((await state()).menu,'cue');
  assert.equal(await page.locator('#line-state').textContent(),'No incoming signal');assert.equal(await page.locator('#paper-state').textContent(),'Marks unchanged');assert((await page.locator('#trial-finding').textContent()).includes('when the marks'));await page.screenshot({path:'experiment-old-paper.png'});
  assert.deepEqual((await state()).inventory,['order']);await choose('try-again');
  await choose('isolated');assert.equal(await page.locator('#line-state').textContent(),'No incoming signal');assert.equal(await page.locator('#paper-state').textContent(),'New marks appeared');assert((await page.locator('#trial-finding').textContent()).includes('Both ordinary explanations'));await page.screenshot({path:'experiment-isolated.png'});assert((await state()).flags.tested);assert((await state()).inventory.includes('phantom'));assert.equal((await state()).cuePlaying,false);assert.equal((await state()).cue,84);
  await choose('return');assert((await state()).flags.tested);
  await page.reload();
  const saved=()=>page.evaluate(()=>localStorage.getItem('drowned-hour-opening-v1'));
  const proof=await saved();
  await choice(page,'new').click();
  assert(await choice(page,'cancel').evaluate(b=>b===document.activeElement));
  await page.keyboard.press('Enter');assert.equal(await saved(),proof);
  await choice(page,'continue').click();await ready();assert.equal((await state()).room,4);assert((await state()).inventory.includes('phantom'));assert.equal((await state()).cue,84);
  await choose('counter');assert.equal((await state()).face,7);await choose('mabel');assert((await state()).flags.solved);assert((await page.locator('#overlay').textContent()).includes('SOLVED'));assert.equal(await page.locator('#overlay h3').textContent(),'Findings');assert(!(await page.locator('#overlay').textContent()).includes('Evidence:'));assert((await page.locator('#overlay li').count())>=4);
  await choose('back');await page.screenshot({path:'playtest-screenshot.png'});assert.deepEqual(errors,[]);
  await choose('settings');await page.locator('[data-option=title-screen]').click();
  assert(await choice(page,'continue').isEnabled());
  await choice(page,'continue').click();await ready();assert((await state()).flags.solved);
  await page.reload();await choice(page,'new').click();await choice(page,'replace').click();await ready();
  assert.equal((await state()).room,1);assert.deepEqual((await state()).flags,{});
  assert.deepEqual(errors,[]);
  // Normal-motion room movement, sprite layering, and one-shot animation including skip.
  const full=await browser.newPage({viewport:{width:1366,height:768}});await full.goto(url);await choice(full,'new').click();await full.waitForFunction(()=>window.__playtestState?.().ready);
  await full.locator('[data-option="office"]').click();
  await full.locator('#loading .threshold-name').waitFor({state:'visible',timeout:15000});
  assert.equal(await full.locator('#loading .threshold-name').textContent(),'Harbour Office');assert(await full.evaluate(()=>window.__playtestState().busy));assert.equal(await full.locator('#scene').getAttribute('aria-busy'),'true');
  await full.waitForTimeout(1100);assert(await full.locator('#loading').isVisible());await full.screenshot({path:'room-intertitle.png'});await full.keyboard.press('Enter');
  await full.waitForFunction(()=>window.__playtestState().room===2&&window.__playtestState().ready&&!window.__playtestState().busy,{},{timeout:15000});
  assert.equal(await full.locator('#scene').getAttribute('aria-busy'),'false');assert(await full.locator('#loading').isHidden());
  await full.locator('[data-option="pier"]').click();await full.waitForFunction(()=>window.__playtestState().room===1&&window.__playtestState().ready,{},{timeout:15000});
  await full.evaluate(()=>localStorage.setItem('drowned-hour-opening-v1',JSON.stringify({room:4,position:{x:1088,y:813},inventory:['order','anomaly','teststrip'],flags:{cleared:true,report:true,compared:true,isolated:true}})));
  await full.reload();await choice(full,'continue').click();await full.waitForFunction(()=>window.__playtestState?.().ready);
  await full.locator('[data-option="benchregister"]').click();await full.waitForFunction(()=>window.__playtestState().menu==='experiment');
  await full.locator('[data-option="connected"]').click();await full.waitForFunction(()=>window.__playtestState().cuePlaying&&window.__playtestState().trial==='connected');await full.waitForFunction(()=>document.querySelector('#line-state')?.textContent==='Signal detected');
  await full.waitForFunction(()=>!window.__playtestState().cuePlaying);await full.locator('[data-option="try-again"]').click();await full.locator('[data-option="old-paper"]').click();await full.waitForFunction(()=>window.__playtestState().cuePlaying&&window.__playtestState().trial==='old-paper');
  await full.locator('[data-option="skip"]').click();assert.equal(await full.locator('#paper-state').textContent(),'Marks unchanged');await full.locator('[data-option="try-again"]').click();await full.locator('[data-option="isolated"]').click();await full.waitForFunction(()=>window.__playtestState().cuePlaying);
  await full.waitForFunction(()=>window.__playtestState().cue>5);assert(await full.locator('.scene.detail').count());await full.locator('[data-option="skip"]').click();assert.equal(await full.evaluate(()=>window.__playtestState().cue),84);await full.screenshot({path:'telegraph-screenshot.png'});
  // Portrait + one-switch: switch alone can select, settings pause reachable, no horizontal overflow.
  const mob=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});await mob.goto(url);
  assert(await mob.evaluate(()=>{const art=document.querySelector('#keyart');return art.naturalHeight>art.naturalWidth&&document.body.scrollHeight<=innerHeight}));
  await choice(mob,'settings').click();
  await choice(mob,'mode').click();await choice(mob,'pause').click();
  await choice(mob,'back').click();
  await mob.keyboard.press('Space'); // Resume without triggering the selected action.
  await mob.waitForFunction(()=>document.querySelector('[data-action=new][data-lit]')!==null,{},{timeout:10000});
  await mob.keyboard.press('Enter');await mob.waitForFunction(()=>window.__playtestState?.().ready);
  assert(await mob.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await fit(mob);
  await mob.locator('[data-option="settings"]').click();await mob.locator('[data-option="scan-pause"]').click();assert(await mob.evaluate(()=>window.__playtestState().paused));
  const before=await mob.evaluate(()=>window.__playtestState().selected);await mob.waitForTimeout(2000);assert.equal(await mob.evaluate(()=>window.__playtestState().selected),before);
  await mob.locator('[data-option="scan-pause"]').click();await mob.locator('[data-option="back"]').click();
  await mob.waitForFunction(()=>{const s=window.__playtestState();return s.options[s.selected]==='office'},{},{timeout:18000});await mob.keyboard.press('Enter');await mob.waitForFunction(()=>window.__playtestState().room===2&&window.__playtestState().ready);
  console.log('Title menu and five-room deduction solved using two-switch emulation; safe alternative experiments; save restored; normal-motion register animation and skip; mobile one-switch entry and pause passed.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
