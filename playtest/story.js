/* Opening vertical slice. Evidence-led experiment, not an inventory checklist. */
(function(root,factory){const api=factory();if(typeof module!=='undefined')module.exports=api;else root.DrownedStory=api})(globalThis,function(){
'use strict';
const items={
 order:{name:'Work order',icon:'order',text:'From the London cable bureau: investigate a receiver in Kingsport which prints when its line is disconnected. Report to Mabel at the cable office.'},
 anomaly:{name:'Anomalous strip',icon:'anomaly',text:'The strip is marked LINE 7. Its report has no ordinary origin entered.'},
 teststrip:{name:'Engineer’s strip',icon:'teststrip',text:'A clean strip from the exchange test bench, for testing an isolated circuit.'},
 phantom:{name:'Phantom printout',icon:'phantom',text:'The isolated register printed TEST on fresh paper. The normal line’s monitoring strip remained blank.'}
};
const experiments=[
 {id:'connected',name:'Fresh paper · line connected',detail:'Replace the paper, but leave the incoming network attached.'},
 {id:'old-paper',name:'Old paper · line disconnected',detail:'Separate the register from the network without replacing the roll.'},
 {id:'isolated',name:'Fresh paper · line disconnected',detail:'Replace the paper and isolate the incoming network. Watch both registers.'}
];
const fresh=()=>({room:1,inventory:['order'],flags:{},visited:[1],position:null});
function sanitise(raw){const state=fresh();if(!raw||typeof raw!=='object')return state;if([1,2,3,4,5].includes(raw.room))state.room=raw.room;
 state.inventory=[...new Set(['order',...(Array.isArray(raw.inventory)?raw.inventory.filter(k=>Object.hasOwn(items,k)):[])])];
 for(const k of ['orderRead','harbourLog','cleared','report','cardRead','compared','isolated','broken','tested','solved','checkedConnected','checkedOldPaper'])if(raw.flags?.[k]===true)state.flags[k]=true;
 state.visited=[...new Set([1,state.room,...(Array.isArray(raw.visited)?raw.visited.filter(n=>[1,2,3,4,5].includes(n)):[])])];
 if(raw.position&&Number.isFinite(raw.position.x)&&Number.isFinite(raw.position.y))state.position={x:raw.position.x,y:raw.position.y,...(Number.isInteger(raw.position.face)&&raw.position.face>=0&&raw.position.face<=7?{face:raw.position.face}:{})};
 if(state.flags.tested||state.flags.solved){state.flags.tested=true;for(const i of ['teststrip','phantom'])add(state,i)}return state}
function add(s,id){if(!s.inventory.includes(id))s.inventory.push(id)}
function result(text,speaker='Edwin',extra={}){return {text,speaker,...extra}}
function itemText(s,id){if(id==='teststrip'&&s.flags.tested)return 'The ordinary line left this monitoring strip completely blank. The isolated register printed anyway.';return items[id]?.text||'Nothing to examine.'}
function examineItem(s,id){if(!s.inventory.includes(id))return result('I do not have that.');if(id==='order')s.flags.orderRead=true;return result(itemText(s,id))}
function verbs(s,o){if(o.id==='report'||o.id==='card')return ['look'];if(o.id==='mabel')return ['talk','look'];if(o.id==='socket'||o.id==='benchregister')return ['test','look'];return o.verbs}
const flavour={
 boat:'A fishing boat. Its captain appears to have sensibly gone indoors.',
 harbour:'Kingsport. A town apparently built uphill to discourage visitors.',
 stove:'The first piece of equipment here to be doing precisely what it was designed for.',
 chart:'The coastline appears remarkably definite. How comforting.',
 register:'A tape register. With the cable disconnected it ought to print precisely nothing.',
 map:'A cable plan. Line 7 runs towards Central Hill.',
 hill:'Central Hill Hospital. I should ascertain why a disconnected cable is chatting before visiting the patients.'
};
function act(s,o,verb,item=null){
 if(!o)return result('There is nothing to investigate there.');
 if(verb==='walk'&&o.to){
  if(o.id==='bench'&&!s.flags.cleared)return result('The exchange is for staff. I should speak to Mabel at the counter.');
  return {to:o.to};
 }
 if(verb==='look'){
  switch(o.id){
   case 'ledger':s.flags.harbourLog=true;return result('The ship ledger is independent of the cable network. Ellis has left the arrival record open. I may need it later.');
   case 'report':s.flags.report=true;return result('Line 7. No source recorded. The first report was dismissed as an old strip caught in the feed. Another clerk blamed a crossed cable. Neither explanation has been tested.');
   case 'card':s.flags.cardRead=true;return result('Maintenance card: the red socket monitors the incoming network. The ivory socket connects the separate register. A strip can be marked by a previous transmission; disconnecting the red path separates the register from incoming signals.');
   case 'socket':case 'benchregister':return result(s.flags.tested?'The isolated register printed on fresh paper even though the normal line was silent.':'Two independent circuits: a red incoming-line monitor and a separate register on the ivory socket. Old paper may carry marks from an earlier message.');
   case 'cabinet':s.flags.broken=true;return result('The exposed end is severed. Its tag reads LINE 7 — CENTRAL HILL. A cross-connection elsewhere might still account for the message.');
   case 'mabel':return result('Mabel looks as though she has been explaining the same fault since breakfast.');
   default:return result(flavour[o.id]||'A perfectly ordinary object. A rarity around here.');
  }
 }
 if(verb==='talk'&&o.id==='mabel'){
  if(s.flags.tested)return complete(s);
  if(!s.flags.cleared){s.flags.cleared=true;return result('Mr Finch? Thank goodness. Line 7 printed a message after the cable was cut. The inspector says it is an old strip caught in the feed; the foreman says a crossed cable. I would dearly like one of them to be right. The bench is through the rear door.','Mabel')}
  return result('Old paper or a crossed cable. We need a test that rules out both, not another opinion. I have quite enough of those.','Mabel')
 }
 if(verb==='test'&&(o.id==='socket'||o.id==='benchregister')){
  if(s.flags.tested)return result('We have our result. I should take it to Mabel.');
  return result('The incoming-line monitor is red. The separate register is ivory. Old paper could already contain marks. Which experiment will distinguish a fresh message from an old strip or a stray signal?','Edwin',{experiment:true});
 }
 // Legacy saved items and ordinary item-on-object interaction remain valid, but never mandatory.
 if(verb==='use'){
  if(item&&!s.inventory.includes(item))return result('I do not have that item.');
  if(o.id==='mabel'&&item==='order')return act(s,o,'talk');
  if(o.id==='mabel'&&item==='phantom'&&s.flags.tested)return complete(s);
  if(o.id==='socket'||o.id==='benchregister')return act(s,o,'test');
  if(o.id==='card'&&item==='anomaly')return act(s,o,'look');
  return result('That is not going to help with '+o.name.toLowerCase()+'.');
 }
 return result('Nothing useful would come of that.');
}
function experiment(s,id){
 if(s.flags.tested)return result('We already have our result.');
 if(!s.flags.cleared)return result('I should speak to Mabel first.');
 if(id==='connected'){s.flags.checkedConnected=true;return result('Fresh marks appear. That rules out old paper, but the register is still attached to the network. A crossed cable remains possible.','Edwin',{retry:true})}
 if(id==='old-paper'){s.flags.checkedOldPaper=true;return result('The line monitor is silent. But the old strip has marks on it already. I cannot tell whether they are new.','Edwin',{retry:true})}
 if(id==='isolated'){s.flags.tested=true;add(s,'teststrip');add(s,'phantom');return result('Fresh paper loaded. Incoming line isolated. Both instruments silent. Now we wait…','Edwin',{cue:true})}
 return result('No test was selected.');
}
function complete(s){s.flags.solved=true;return result('Fresh marks, no incoming signal. So neither the old strip nor the crossed cable explains it. Well. I shall have to file it under Something Else. You have my cooperation, Mr Finch.','Mabel',{solved:true})}
function objective(s){const f=s.flags;if(f.solved)return 'The impossible circuit solved. Mabel will help trace the phantom line.';if(f.tested)return 'Tell Mabel what happened at the test bench.';if(!f.cleared)return 'Find the cable office and ask Mabel about Line 7.';return 'Find an experiment that can distinguish a fresh message from old paper or an ordinary network signal.'}
function journal(s){
 const entries=[['Assignment','Investigate a disconnected telegraph line.']];
 for(const [f,text] of Object.entries({harbourLog:'The independent harbour ledger can corroborate a later message.',cleared:'Two explanations: marks left on old paper, or a stray signal from the network.',report:'The fault report records Line 7 with no source.',broken:'Line 7 is physically severed near Central Hill.',cardRead:'Red monitors the network; ivory is the separate register.',checkedConnected:'Fresh paper printed with the network attached; a stray signal remains possible.',checkedOldPaper:'Line silent, but old marks cannot establish when they were printed.',tested:'Fresh paper printed TEST while the incoming line was isolated. The network monitor remained blank.',solved:'Mabel confirmed that neither ordinary explanation fits and agreed to cooperate.'}))if(s.flags[f])entries.push(['Evidence',text]);
 return entries;
}
return {items,experiments,fresh,sanitise,verbs,act,experiment,itemText,examineItem,objective,journal}
});
