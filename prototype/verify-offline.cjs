const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('output/The-Drowned-Hour-Visual-Prototype.html','utf8'); const js=html.match(/<script>([\s\S]*?)<\/script>/)[1];
class El{constructor(){this.listeners={};this.classList={toggle(){}};this.dataset={};this.textContent=''}addEventListener(n,fn){this.listeners[n]=fn}setAttribute(){}getBoundingClientRect(){return {left:0,top:0,width:320,height:200}}getContext(){return {drawImage(){},beginPath(){},ellipse(){},fill(){}}}}
const elements=Object.fromEntries(['stage','message','next','choose','mode','motion','reset','help'].map(n=>[n,new El()]));const buttons=Array.from({length:4},(_,i)=>Object.assign(new El(),{dataset:{i}}));
let raf,scan;const listeners={};const window={addEventListener(n,fn){listeners[n]=fn}};
const context={window,Image:class{constructor(){this.complete=true;this.naturalWidth=320}},document:{getElementById:n=>elements[n],querySelectorAll:()=>buttons,hidden:false},matchMedia:()=>({matches:false}),requestAnimationFrame:fn=>{raf=fn},setInterval:fn=>{scan=fn;return 1},clearInterval:()=>{},Math};
vm.runInNewContext(js,context);const state=()=>window.__proofState();assert.equal(state().loaded,true);
const press=key=>listeners.keydown({key,preventDefault(){},repeat:false});press(' ');assert.equal(state().index,1);press('Enter');assert.equal(state().moving,true);
for(let time=16;time<5500;time+=16)raf(time);assert.equal(state().x,169);assert.equal(state().moving,false);assert.match(elements.message.textContent,/ordinary machine/);
elements.motion.onclick();assert.equal(state().reduce,true);buttons[2].listeners.click();assert.equal(state().x,245);assert.equal(state().moving,false);
elements.mode.onclick();assert.equal(state().auto,true);scan();assert.equal(state().index,3);press('Enter');assert.equal(state().x,295);
elements.reset.onclick();assert.equal(state().x,55);assert.equal(state().index,0);
console.log('Offline JS logic passed: image assumptions, emulated selection events, frame-driven walking, reduced motion, auto scan and reset. Not a browser test.');
