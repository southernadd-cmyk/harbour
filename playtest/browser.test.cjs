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
  await page.locator('[data-option=skip]').click();
  await ready();assert.equal((await state()).room,1);await page.locator('#speech-caption').waitFor({state:'visible'});
  const fit=async p=>{await p.evaluate(()=>document.fonts.ready);const layout=await p.evaluate(()=>{const stage=document.querySelector('#scene').getBoundingClientRect(),console=document.querySelector('.console').getBoundingClientRect();return {height:document.documentElement.scrollHeight,viewport:innerHeight,stage:stage.width/stage.height,consoleBottom:console.bottom,font:document.fonts.check('16px "Harbour Pixels"')}});assert(layout.height<=layout.viewport+2,JSON.stringify(layout));assert(layout.consoleBottom<=layout.viewport+2,JSON.stringify(layout));assert(Math.abs(layout.stage-1672/941)<.03,JSON.stringify(layout));assert(layout.font)};
  await fit(page);await page.screenshot({path:'pixel-hud-1366.png'});
  await page.setViewportSize({width:1748,height:775});await fit(page);await page.screenshot({path:'pixel-hud-ultrawide.png'});await page.setViewportSize({width:1366,height:768});

  const atlas=await page.evaluate(async()=>{const i=new Image();i.src='../prototype/output/Edwin-Winter-Coat-Atlas.webp';await i.decode();return [i.naturalWidth,i.naturalHeight]});assert.deepEqual(atlas,[2704,2880]);
  const choose=async id=>{const st=await state();const idx=st.options.indexOf(id);assert(idx>=0,'missing '+id+' in '+st.options);for(let i=0;i<(idx-st.selected+st.options.length)%st.options.length;i++)await page.keyboard.press('Space');await page.keyboard.press('Enter');await page.waitForFunction(()=>!window.__playtestState().moving&&!window.__playtestState().busy,{},{timeout:15000})};
  const talkOn=async()=>{while((await state()).menu==='talk')await page.keyboard.press('Enter')};
  // All five locations through switch emulation, including inward facing.
  const started=Date.now();await choose('office');assert(Date.now()-started>=2050,'intertitle must remain long enough to read');assert.equal((await state()).room,2);assert.equal((await state()).face,6);assert(await page.locator('#loading').isHidden());assert.equal(await page.locator('#loading').evaluate(e=>getComputedStyle(e).animationName),'none');
  await choose('ledger');assert((await state()).flags.harbourLog);
  await choose('pier');assert.equal((await state()).room,1);assert.equal((await state()).face,7);
  await choose('town');assert.equal((await state()).room,5);assert.equal((await state()).face,6);
  await choose('cabinet');assert((await state()).flags.broken);
  await choose('cable');assert.equal((await state()).room,3);assert.equal((await state()).face,2);
  await choose('window');assert((await state()).flags.spire);
  await choose('mabel');assert((await state()).flags.cleared);assert.equal((await state()).menu,'talk');
  await page.setViewportSize({width:1748,height:755});await fit(page);
  const cap=await page.locator('#speech-caption').evaluate(node=>({text:node.textContent,...(()=>{const c=node.querySelector('canvas'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data,seen=new Set();for(let i=0;i<d.length;i+=4)if(d[i+3]===255)seen.add(d.slice(i,i+3).join());return {inks:[...seen],pixel:c.getBoundingClientRect().width/c.width*devicePixelRatio}})(),bounds:node.getBoundingClientRect().toJSON()}));
  assert(cap.text.length<=145,cap.text);assert.deepEqual(cap.inks.sort(),['14,10,18','143,232,207'],'Mabel’s colour and the outline, nothing blurred');assert(Math.abs(cap.pixel-Math.round(cap.pixel))<.01,'whole pixels: '+cap.pixel);assert(cap.bounds.bottom<=755);
  await page.screenshot({path:'readable-dialogue.png'});await page.setViewportSize({width:1366,height:768});
  await talkOn();await choose('bench');assert.equal((await state()).room,4);assert.equal((await state()).face,2);
  // P01: two physical changes, then wait. Unfinished setups draw an objection and cost nothing.
  await choose('benchregister');assert.equal((await state()).menu,'experiment');await fit(page);
  const text=sel=>page.locator(sel).textContent();
  // In a close-up, speech is in the big lettering on the picture, clear of the panel.
  const lettered=words=>page.evaluate(w=>{const c=document.querySelector('#speech-caption'),a=c.getBoundingClientRect();return c.textContent.includes(w)&&!c.hidden&&a.height>10&&getComputedStyle(c).visibility==='visible'&&a.bottom<=document.querySelector('#overlay').getBoundingClientRect().top},words);
  assert.equal(await text('#line-state'),'Red plug in');assert.equal(await text('#paper-state'),'Used strip, marked');
  await page.screenshot({path:'experiment-setup.png'});
  await choose('wait');assert((await state()).flags.checkedAsFound);assert.equal((await state()).menu,'cue');
  await choose('tell');assert((await text('#trial-finding')).includes('both be delighted'));await fit(page);await page.screenshot({path:'experiment-as-found.png'});
  await choose('try-again');await choose('paper');assert.equal(await text('#paper-state'),'Clean strip');await choose('wait');
  assert.equal(await text('#line-state'),'Needle moving');assert.equal(await text('#paper-state'),'Marks on a clean strip');
  await choose('tell');assert((await text('#trial-finding')).includes('crossed wires'));await page.screenshot({path:'experiment-connected.png'});
  assert(!(await state()).flags.tested);assert.deepEqual((await state()).inventory,['order']);
  await choose('try-again');await choose('plug');await choose('wait');
  assert.equal(await text('#line-state'),'Needle still');assert((await state()).flags.tested);assert.equal((await state()).cue,84);
  assert(await lettered('That ought to do it.'));
  await choose('read');assert((await text('#trial-finding')).includes('THAT OUGHT TO DO IT'));assert(await lettered('THAT OUGHT TO DO IT'));await page.screenshot({path:'experiment-isolated.png'});
  await choose('return');assert((await state()).inventory.includes('phantom'));
  await page.reload();
  const saved=()=>page.evaluate(()=>localStorage.getItem('drowned-hour-opening-v1'));
  const proof=await saved();
  await choice(page,'new').click();
  assert(await choice(page,'cancel').evaluate(b=>b===document.activeElement));
  await page.keyboard.press('Enter');assert.equal(await saved(),proof);
  await choice(page,'continue').click();await ready();assert.equal((await state()).room,4);assert((await state()).inventory.includes('phantom'));assert.equal((await state()).cue,84);
  await choose('counter');assert.equal((await state()).face,7);await choose('mabel');assert((await state()).flags.solved);await talkOn();
  assert(await page.locator('#overlay').isHidden(),'nothing covers Mabel after a conversation');
  // P02: every precaution moves the fire; putting the pew in the stove ends it.
  // The warning prints where the player can see it, and only then is it talked about.
  assert.equal((await state()).options[(await state()).selected],'counterregister','the register draws attention to itself');
  await choose('counterregister');assert.equal((await state()).menu,'strip');assert.equal(await page.locator('.printout').getAttribute('aria-label'),'FIRE HARBOUR OFFICE. ONE PEW. DRY.');await fit(page);await page.screenshot({path:'fire-warning.png'});
  await choose('tear');await talkOn();assert((await state()).inventory.includes('warning'));
  await choose('street');await choose('hill');assert((await state()).flags.noSpire);await choose('return');await choose('office');
  await fit(page);await page.screenshot({path:'office-stove.png'});
  const smoking=async()=>(await state()).fire.smoke;
  assert.equal(await smoking(),'stove');await choose('stove');await choose('toggle');assert.equal(await smoking(),'lamp');await page.screenshot({path:'office-lamp.png'});
  await choose('lamp');await choose('toggle');assert.equal(await smoking(),'pew');await page.screenshot({path:'office-pew.png'});
  await choose('pew');await choose('move');assert.equal((await state()).menu,'move');assert(!(await state()).options.includes('pew'));
  await choose('pier');assert.equal((await state()).room,2);assert(!(await state()).flags.burnt);
  await choose('pew');await choose('move');await choose('stove');assert((await state()).flags.burnt);await page.keyboard.press('Enter');await page.keyboard.press('Enter');await page.screenshot({path:'office-fire.png'});await talkOn();
  assert(!(await state()).options.includes('pew'));assert((await state()).inventory.includes('plate'));await page.screenshot({path:'office-after.png'});
  await choose('pier');await choose('town');await choose('cable');await choose('mabel');await talkOn();assert((await state()).flags.pewSolved);
  await page.screenshot({path:'playtest-screenshot.png'});
  await choose('journal');assert.match(await page.locator('#overlay h3').textContent(),/^Findings/);assert((await text('#overlay')).includes('I did not write this'));await page.screenshot({path:'notebook.png'});await choose('back');assert.deepEqual(errors,[]);
  await choose('settings');await page.locator('[data-option=title-screen]').click();
  assert(await choice(page,'continue').isEnabled());
  await choice(page,'continue').click();await ready();assert((await state()).flags.solved);
  await page.reload();await choice(page,'new').click();await choice(page,'replace').click();await page.locator('[data-option=skip]').click();await ready();
  assert.equal((await state()).room,1);assert.deepEqual((await state()).flags,{});
  assert.deepEqual(errors,[]);
  // Normal-motion room movement, sprite layering, and one-shot animation including skip.
  const full=await browser.newPage({viewport:{width:1366,height:768}});await full.goto(url);await choice(full,'new').click();await full.locator('[data-option=skip]').click();await full.waitForFunction(()=>window.__playtestState?.().ready);
  await full.locator('[data-option="office"]').click();
  await full.locator('#loading .threshold-name').waitFor({state:'visible',timeout:15000});
  assert.equal(await full.locator('#loading .threshold-name').textContent(),'Harbour Office');assert(await full.evaluate(()=>window.__playtestState().busy));assert.equal(await full.locator('#scene').getAttribute('aria-busy'),'true');
  await full.waitForTimeout(1100);assert(await full.locator('#loading').isVisible());await full.screenshot({path:'room-intertitle.png'});await full.keyboard.press('Enter');
  await full.waitForFunction(()=>window.__playtestState().room===2&&window.__playtestState().ready&&!window.__playtestState().busy,{},{timeout:15000});
  assert.equal(await full.locator('#scene').getAttribute('aria-busy'),'false');await full.waitForFunction(()=>document.querySelector('#ink').hidden,null,{timeout:5000}); // the ink draws back, and is gone
 assert(await full.locator('#loading').isHidden());
  await full.locator('[data-option="pier"]').click();await full.waitForFunction(()=>window.__playtestState().room===1&&window.__playtestState().ready,{},{timeout:15000});
  await full.evaluate(()=>localStorage.setItem('drowned-hour-opening-v1',JSON.stringify({room:4,position:{x:1088,y:813},inventory:['order','anomaly','teststrip'],flags:{cleared:true,report:true,compared:true,isolated:true}})));
  await full.reload();await choice(full,'continue').click();await full.waitForFunction(()=>window.__playtestState?.().ready);
  await full.locator('[data-option="benchregister"]').click();await full.waitForFunction(()=>window.__playtestState().menu==='experiment');
  const press=id=>full.locator('[data-option="'+id+'"]').click(),during=trial=>full.waitForFunction(t=>window.__playtestState().cuePlaying&&window.__playtestState().trial===t,trial);
  await press('paper');await press('wait');await during('fresh-connected');await full.waitForFunction(()=>document.querySelector('#line-state')?.textContent==='Needle moving');
  await full.waitForFunction(()=>!window.__playtestState().cuePlaying);await press('try-again');await press('plug');await press('wait');await during('fresh-isolated');
  await full.waitForFunction(()=>window.__playtestState().cue>5);assert(await full.locator('.scene.detail').count());await press('skip');assert.equal(await full.evaluate(()=>window.__playtestState().cue),84);await full.screenshot({path:'telegraph-screenshot.png'});
  // Portrait + one-switch: switch alone can select, settings pause reachable, no horizontal overflow.
  const mob=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});await mob.goto(url);
  assert(await mob.evaluate(()=>{const art=document.querySelector('#keyart');return art.naturalHeight>art.naturalWidth&&document.body.scrollHeight<=innerHeight}));
  await choice(mob,'settings').click();
  await choice(mob,'mode').click();await choice(mob,'pause').click();
  await choice(mob,'back').click();
  await mob.keyboard.press('Space'); // Resume without triggering the selected action.
  await mob.waitForFunction(()=>document.querySelector('[data-action=new][data-lit]')!==null,{},{timeout:10000});
  await mob.keyboard.press('Enter');await mob.locator('[data-option=skip]').click();await mob.waitForFunction(()=>window.__playtestState?.().ready);
  assert(await mob.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await fit(mob);
  await mob.locator('[data-option="settings"]').click();await mob.locator('[data-option="scan-pause"]').click();assert(await mob.evaluate(()=>window.__playtestState().paused));
  const before=await mob.evaluate(()=>window.__playtestState().selected);await mob.waitForTimeout(2000);assert.equal(await mob.evaluate(()=>window.__playtestState().selected),before);
  await mob.locator('[data-option="scan-pause"]').click();await mob.locator('[data-option="back"]').click();
  await mob.waitForFunction(()=>{const s=window.__playtestState();return s.options[s.selected]==='office'},{},{timeout:18000});await mob.keyboard.press('Enter');await mob.waitForFunction(()=>window.__playtestState().room===2&&window.__playtestState().ready);
  console.log('Title menu and P01 and P02 solved using two-switch emulation; wrong setups and precautions have consequences; save restored; normal-motion register animation and skip; mobile one-switch entry and pause passed.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
