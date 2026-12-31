/* Opening vertical slice. Authoritative data and deterministic action effects. */
(function(root,factory){const api=factory();if(typeof module!=='undefined')module.exports=api;else root.DrownedStory=api})(globalThis,function(){
'use strict';
const items={
 order:{name:'Work order',icon:'order',text:'From the London cable bureau: investigate a receiver in Kingsport which prints when its line is disconnected. Report to Mabel at the cable office.'},
 anomaly:{name:'Anomalous strip',icon:'anomaly',text:'The strip is marked LINE 7. Its report has no ordinary origin entered.'},
 teststrip:{name:'Engineer’s strip',icon:'teststrip',text:'A clean strip from the exchange test bench, for testing an isolated circuit.'},
 phantom:{name:'Phantom printout',icon:'phantom',text:'The disconnected register printed TEST. The normal test strip remained blank.'}
};
const fresh=()=>({room:1,inventory:['order'],flags:{},visited:[1],position:null});
function sanitise(raw){const state=fresh();if(!raw||typeof raw!=='object')return state; if([1,2,3,4,5].includes(raw.room))state.room=raw.room;
 state.inventory=[...new Set(['order',...(Array.isArray(raw.inventory)?raw.inventory.filter(k=>Object.hasOwn(items,k)):[])])];
 for(const k of ['orderRead','harbourLog','cleared','report','cardRead','compared','isolated','broken','tested','solved'])if(raw.flags?.[k]===true)state.flags[k]=true;
 state.visited=[...new Set([1,state.room,...(Array.isArray(raw.visited)?raw.visited.filter(n=>[1,2,3,4,5].includes(n)):[])])];
 if(raw.position&&Number.isFinite(raw.position.x)&&Number.isFinite(raw.position.y))state.position={x:raw.position.x,y:raw.position.y};
 // Completed tests always restore their physical evidence, even after interruption during animation.
 if(state.flags.tested){for(const i of ['anomaly','teststrip','phantom'])add(state,i)}return state}
function add(s,id){if(!s.inventory.includes(id))s.inventory.push(id)}
function result(text,speaker='Edwin',extra={}){return {text,speaker,...extra}}
function itemText(s,id){if(id==='teststrip'&&s.flags.tested)return 'The ordinary line left this test strip completely blank. The other register printed anyway.';return items[id]?.text||'Nothing to examine.'}
function examineItem(s,id){if(!s.inventory.includes(id))return result('I do not have that.');if(id==='order')s.flags.orderRead=true;return result(itemText(s,id))}
function verbs(s,o){return o.verbs.filter(v=>!(v==='take'&&((o.id==='report'&&s.inventory.includes('anomaly'))||(o.id==='card'&&s.inventory.includes('teststrip')))))}
const flavour={
 boat:'A fishing boat. Its captain appears to have sensibly gone indoors.',
 harbour:'Kingsport. A town apparently built uphill to discourage visitors.',
 stove:'The first piece of equipment here to be doing precisely what it was designed for.',
 chart:'The coastline appears remarkably definite. How comforting.',
 register:'A tape register. A paper strip passes under the striker. The line ought to be dead.',
 benchregister:'The test register should be silent unless the circuit is live.',
 map:'A cable plan. Line 7 runs towards Central Hill.',
 hill:'Central Hill Hospital. I should ascertain why a disconnected cable is chatting before visiting the patients.'
};
function act(s,o,verb,item=null){
 if(!o)return result('There is nothing to investigate there.');
 if(verb==='walk'&&o.to){
  if(o.id==='bench'&&!s.flags.cleared)return result('The exchange is for staff. I should show my work order to Mabel at the grille.');
  return {to:o.to};
 }
 if(verb==='look'){
  switch(o.id){
   case 'ledger':s.flags.harbourLog=true;return result('The ship ledger is independent of the cable network. Ellis has left the arrival record open. I may need it later.');
   case 'report':s.flags.report=true;return result('A blank fault report, with an anomalous strip enclosed. Line 7, received without a recorded source. An intermittent fault. At least they have got the intermittent part right.');
   case 'card':s.flags.cardRead=true;return result('Maintenance card: LINE 7. NORMAL PATH — left red socket. Isolate it before testing. An engineer’s blank test strip is clipped to the card.');
   case 'socket':s.flags.isolated=true;return result('The two paths are independent. The red test socket is the normal path; both meters are idle. The strip belongs at the labelled normal test point.');
   case 'cabinet':s.flags.broken=true;return result('The exposed end is severed. Its tag reads LINE 7 — CENTRAL HILL. The normal cable cannot possibly carry a signal.');
   case 'mabel':return result('A brass service grille. The clerk is working behind the counter.');
   case 'benchregister':return result(s.flags.tested?'The disconnected register has printed TEST. It has no business doing that.':flavour.benchregister);
   default:return result(flavour[o.id]||'A perfectly ordinary object. A rarity around here.');
  }
 }
 if(verb==='take'){
  if(o.id==='report'){s.flags.report=true;add(s,'anomaly');return result('I will keep the anomalous strip with the blank fault report. The line number is seven.')}
  if(o.id==='card'){s.flags.cardRead=true;add(s,'teststrip');return result('An engineer’s blank test strip. I shall try to ruin it in a professionally useful way.')}
  return result('I think it is better left where it is.');
 }
 if(verb==='talk'&&o.id==='mabel'){
  if(s.flags.tested)return complete(s);
  if(!s.flags.cleared){s.flags.cleared=true;return result('Mr Finch? I have your work order. The exchange is through the rear door. The register keeps printing with no connection. I have left the maintenance card on the bench.','Mabel')}
  return result('The report and strip are on the counter. Compare the line number against the maintenance card, then test the ordinary circuit separately.','Mabel')
 }
 if(verb==='use'){
  if(item&&!s.inventory.includes(item))return result('I do not have that item.');
  if(o.id==='mabel'&&item==='order'){s.flags.cleared=true;return result('Mr Finch. Your work order is in order. The exchange is through the rear door.','Mabel')}
  if(o.id==='mabel'&&item==='phantom'&&s.flags.tested)return complete(s);
  if(o.id==='card'&&item==='anomaly'){
   s.flags.report=s.flags.cardRead=s.flags.compared=true;
   return result('The maintenance card and anomalous strip both say Line 7. The normal path is the red test point. I must test that path, not the whole network.');
  }
  if(o.id==='socket'&&item==='teststrip'){
   if(s.flags.tested)return result('The ordinary strip is still blank. The phantom printout is in my satchel.');
   if(!s.flags.compared)return result('Before testing, I should compare the anomalous strip with the maintenance card. Otherwise I would be investigating the wrong line with great precision.');
   if(!s.flags.isolated)return result('I should inspect the two test points first. I need to know which path is the normal circuit.');
   s.flags.tested=true;add(s,'phantom');return result('Normal line isolated. Let us see what happens…','Edwin',{cue:true});
  }
  if(o.id==='socket'&&!item)return result('The labelled point needs an engineer’s test strip. I should take one from the card.');
  if(item==='teststrip'&&o.id==='card')return result('The test strip came from this card. The card tells me which socket to use.');
  return result('That is not going to help with '+o.name.toLowerCase()+'.');
 }
 return result('Nothing useful would come of that.');
}
function complete(s){s.flags.solved=true;return result('The ordinary strip is blank, and the phantom register printed while disconnected. That signal did not come through our normal cable. I will help you trace it.','Mabel',{solved:true})}
function objective(s){
 const f=s.flags;
 if(f.solved)return 'The impossible circuit solved. Mabel will help trace the phantom line.';
 if(f.tested)return 'Return to the counter and show Mabel both test results.';
 if(!f.cleared)return 'Find the cable office and speak to Mabel about your work order.';
 if(!s.inventory.includes('anomaly'))return 'Inspect the fault report and take the anomalous strip.';
 if(!f.compared)return 'Compare the anomalous strip with the maintenance test card.';
 if(!s.inventory.includes('teststrip'))return 'Collect the engineer’s test strip.';
 if(!f.isolated)return 'Examine the independent test points.';
 return 'Use the engineer’s test strip at the labelled normal test point.';
}
function journal(s){
 const entries=[['Assignment','Investigate a disconnected telegraph line.']];
 for(const [f,text] of Object.entries({harbourLog:'The independent harbour ledger can corroborate a later message.',cleared:'Mabel has authorised access to the exchange.',report:'Line 7 appears on the anomalous strip; no source is recorded.',broken:'Line 7’s physical cable is severed near Central Hill.',compared:'The anomalous strip and test card match; red socket is the normal path.',isolated:'Two independent circuits. The meters are idle.',tested:'The normal strip remained blank. The disconnected register printed TEST.',solved:'Mabel confirmed the abnormal signal and agreed to cooperate.'}))if(s.flags[f])entries.push(['Evidence',text]);
 return entries;
}
return {items,fresh,sanitise,verbs,act,itemText,examineItem,objective,journal}
});
