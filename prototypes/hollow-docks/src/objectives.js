// Guidance is derived from the real campaign state, never awarded separately.
export function nextObjective(g){
 if(!g)return {title:'Campaign unavailable',body:'Open the guide for help.',station:null};
 if(g.phase==='event')return {title:'Resolve the current event',body:'Review the decision in your office.',station:'office'};
 if(g.phase==='summary')return {title:'Review weekly results',body:'Open the next week when you are ready.',station:'office'};
 if(g.phase!=='play')return {title:'Campaign complete',body:'Review your operation.',station:'office'};
 const h=g.hollow;
 if(!h||h.owner!=='player')return {title:'Review your territory',body:'Check your operation at the planning table.',station:'planning'};
 if(g.week===1){
  if(h.stationDealers<1)return {title:'Put a dealer to work',body:'Assign a dealer at the planning table for weekly income.',station:'planning'};
  if(!Object.values(g.stash).some(n=>n>0))return {title:'Stock the business',body:'Buy inventory in storage to supply your dealers.',station:'storage'};
  if(!h.cameras&&g.ap>0&&g.cash>=1500)return {title:'Secure Hollow Docks',body:'Upgrade cameras at the planning table for $1,500.',station:'planning'};
  return {title:'Collect your first weekly income',body:'Close the week in your office and review the results.',station:'office'};
 }
 return {title:'Grow your operation',body:'Keep dealers supplied, protect the docks and review weekly earnings.',station:'planning'};
}
export function createObjectives({campaign,interior,combat,openHQ}){
 const $=id=>document.getElementById(id);
 let last='';
 function refresh(){
  const o=nextObjective(campaign.snapshot()),active=interior.active(),fighting=combat.active();
  const key=JSON.stringify([o,active,fighting]);if(key===last)return;last=key;
  $('objective-title').textContent=fighting?'Practice encounter':o.title;
  $('objective-body').textContent=fighting?'Use your squad’s action points. Practice battles do not change campaign progress.':o.body;
  $('objective-go').hidden=fighting||!o.station;
  $('objective-go').textContent=active?'Go to objective':'Open objective';
 }
 $('objective-go').onclick=()=>{const o=nextObjective(campaign.snapshot());if(!o.station||combat.active())return;if(!interior.active())openHQ();if(interior.active())interior.visit(o.station);refresh();};
 refresh();return {refresh};
}
