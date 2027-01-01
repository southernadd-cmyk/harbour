// Keyframes, and how many frames to take getting to each. Limbs: [forwards, up, outwards] for the upper part, then the lower.
const fs=require('fs'),both=a=>({la:a,ra:a}),mix=(a,b,k)=>{const o={};for(const n of new Set([...Object.keys(a),...Object.keys(b)])){const x=a[n],y=b[n];o[n]=Array.isArray(x)?x.map((v,i)=>v+(y[i]-v)*k):x+(y-x)*k}return o};
const L=[0,-1,.05,-.03,-1,.02],BEND=[.22,-1,.07,-.3,-1,.03];
const K={
 widow:{file:'elderly_woman.glb',height:132,dir:2,ring:2,keys:[
  [1,{lean:6,head:10,...both([.25,-1,.14,.9,-.35,-.1]),ll:L,rl:L}],
  [2,{lean:46,head:22,...both([.55,-1,.08,.3,-1,-.05]),ll:BEND,rl:BEND}],
  [1,{lean:38,head:22,la:[.1,-1,.12,1,.25,-.1],ra:[.6,-1,.08,.3,-1,-.05],ll:BEND,rl:BEND}],
  [2,{lean:32,head:20,la:[.6,-1,.08,.35,-1,-.05],ra:[.1,-1,.12,1,.3,-.1],ll:BEND,rl:BEND}],
  [2,{lean:20,head:18,la:[.1,-1,.12,1,.3,-.1],ra:[.5,-1,.08,.5,-1,-.05],ll:L,rl:L}],
  [2,{lean:8,head:14,...both([.3,-1,.08,1,.25,-.32]),ll:L,rl:L}],
  [2,{lean:4,head:6,...both([.8,-.5,.06,-.05,1,-.28]),ll:L,rl:L}],
  [2,{lean:0,head:-8,...both([.85,-.35,.06,-.15,1,-.28]),ll:L,rl:L}]],
  rest:{lean:6,head:16,...both([.3,-1,.08,1,.3,-.32]),ll:L,rl:L}},
 student:{file:'stylized_male_character.glb',height:142,dir:2,ring:0,keys:[
  [1,{lean:2,head:16,...both([0,-1,.17,.2,-1,.06]),ll:L,rl:L}],
  [3,{lean:3,head:24,...both([.05,-1,.24,.3,-1,.1]),ll:[.95,-.5,.05,-.35,-1,.02],rl:L}],
  [2,{lean:7,head:28,...both([.1,-1,.3,.35,-1,.14]),ll:[.95,-.55,.05,.18,-1,.02],rl:L}],
  [2,{lean:9,head:30,...both([.1,-1,.34,.35,-1,.18]),ll:[.8,-.8,.05,.1,-1,.02],rl:L}],
  [2,{lean:7,head:28,...both([.1,-1,.3,.35,-1,.14]),ll:[.95,-.55,.05,.1,-1,.02],rl:L}],
  [3,{lean:2,head:18,...both([0,-1,.17,.2,-1,.06]),ll:L,rl:L}]],
  rest:{lean:4,head:4,...both([0,-1,.17,.2,-1,.06]),ll:[.8,-.72,.05,-.02,-1,.02],rl:L}},
 fisherman:{file:'survivalist_character.glb',height:146,dir:6,ring:6,keys:[
  [1,{lean:-4,head:-24,la:[.3,1,.1,.02,1,-.08],ra:[.42,1,.1,.1,1,-.08],ll:L,rl:L}],
  [2,{lean:0,head:-18,la:[.95,.35,.1,.1,1,-.08],ra:[1,.2,.1,.1,1,-.08],ll:L,rl:L}],
  [2,{lean:10,head:-4,la:[.7,-.75,.1,.6,.8,-.1],ra:[.7,-.8,.1,.75,.65,-.1],ll:BEND,rl:BEND}],
  [2,{lean:20,head:8,la:[.25,-1,.12,.95,-.3,-.12],ra:[.3,-1,.12,.9,-.45,-.12],ll:[.4,-1,.08,-.5,-1,.03],rl:[.4,-1,.08,-.5,-1,.03]}],
  [2,{lean:8,head:-6,la:[.8,-.4,.1,.35,1,-.08],ra:[.25,-1,.12,.95,-.2,-.12],ll:L,rl:L}],
  [2,{lean:0,head:-20,la:[.5,.9,.1,.05,1,-.08],ra:[.9,.1,.1,.2,1,-.08],ll:L,rl:L}]],
  rest:{lean:-2,head:-16,la:[.6,.6,.1,.05,1,-.08],ra:[.8,.25,.1,.1,1,-.08],ll:L,rl:L}}};
for(const [who,c] of Object.entries(K)){const f=[];c.keys.forEach(([n,k],i)=>{const was=c.keys[i-1]?.[1]||k;for(let t=1;t<=n;t++)f.push({dir:c.dir,...mix(was,k,t/n)})});
 const loop=f.length;f.push({dir:c.dir,...c.rest},{dir:c.ring,lean:0,head:8,la:[0,-1,.17,.14,-1,.05],ra:[0,-1,.17,.14,-1,.05],ll:L,rl:L});
 fs.writeFileSync('m-'+who+'.json',JSON.stringify({who,file:c.file,height:c.height,frames:f}));console.log(who,loop,'+2')}
