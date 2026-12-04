import {createGame,isGameState,playerBlocks,netWorth,freeMuscle,freeDealers,recruit,setStation,endWeek,continueReport,resolveChoice,money} from '@/game/logic';
import {PRODUCTS,PRODUCT_IDS} from '@/game/content';
import {tradeRegion,regionMarket} from '@/game/region-economy';
import {upgradeTerritory,territoryCost} from '@/game/territory';
import {treatWounded,TREATMENT_COST} from '@/game/medical';

// Never write to the production game's save, mirror, legacy or billing keys.
export const SAVE_KEY='razor-city-2-prototype-campaign-v1';
export function createCampaign(storage=localStorage){
 let state=null,error='';
 try{
  const raw=storage.getItem(SAVE_KEY);
  if(raw===null){const fresh=createGame({boss:'Reyes',crew:'Hollow Kings',difficulty:'street'});storage.setItem(SAVE_KEY,JSON.stringify(fresh));state=fresh;}
  else {const data=JSON.parse(raw);if(!isGameState(data)||!data.stash||!data.crewCounts||!Number.isFinite(data.week))throw Error('Invalid experimental save.');state=data;}
 }catch(e){error='Cannot open experimental campaign. Existing data was not overwritten.';}
 function commit(result){
  if(!state)return false;
  if(!result.ok){error=result.error;return false;}
  try{storage.setItem(SAVE_KEY,JSON.stringify(result.state));state=result.state;error='';return true;}
  catch{error='Could not save this action. No changes applied.';return false;}
 }
 function run(action){
  if(!state)return false;
  try{return commit(action(state));}catch{error='Action unavailable. Previous save kept.';return false;}
 }
 return {state:()=>state,error:()=>error,run};
}
export function createCampaignView({canAct}){
 const $=id=>document.getElementById(id),campaign=createCampaign();
 const panel=$('campaign-panel'),body=$('campaign-actions'),notice=$('campaign-notice'),header=$('campaign-summary');
 let station=null;
 const text=(tag,value,parent)=>{const e=document.createElement(tag);e.textContent=value;parent.append(e);return e;};
 function action(label,fn,disabled=false){
  const b=text('button',label,body);b.type='button';b.disabled=disabled||!canAct();b.onclick=()=>{if(!canAct())return;campaign.run(fn);render();};return b;
 }
 function render(){
  const g=campaign.state();body.replaceChildren();notice.textContent=campaign.error();
  if(!g){header.textContent='Campaign unavailable';return;}
  header.textContent='Week '+g.week+' · '+money(g.cash)+' · '+g.ap+'/'+g.maxAp+' moves · '+playerBlocks(g).length+(playerBlocks(g).length===1?' block':' blocks');
  if(!station)return;
  const h=g.districts.find(d=>d.id==='hollow');
  const play=g.phase==='play';
  text('p',g.crew+' · Heat '+Math.round(g.heat)+' · Respect '+Math.round(g.respect),body);
  if(g.phase==='event'&&g.pending){
   text('h3',g.pending.title,body);text('p',g.pending.body,body);
   for(const o of g.pending.options)action(o.label+' — '+o.detail,s=>resolveChoice(s,o.id));
   return;
  }
  if(g.phase==='summary'){
   text('h3','Week '+(g.report?.closedWeek??g.week)+' results',body);
   if(g.report){text('p','Cash: '+money(g.report.cashBefore)+' → '+money(g.report.cashAfter),body);for(const l of g.report.lines.slice(0,8))text('p',l.text,body);}
   action('Open next week',continueReport);return;
  }
  if(!play){text('p',g.ending||'Campaign complete.',body);return;}
  if(station==='storage'){
   const market=regionMarket(g,'hollow');
   for(const id of PRODUCT_IDS){
    const q=market.products[id];
    text('p',PRODUCTS[id].name+': '+g.stash[id]+' units · Buy '+money(q.buy)+' / Sell '+money(q.sell),body);
    action('Buy 1 '+PRODUCTS[id].name,s=>tradeRegion(s,'hollow',id,1,'buy'),q.supply<1||g.cash<q.buy);
    action('Sell 1 '+PRODUCTS[id].name,s=>tradeRegion(s,'hollow',id,1,'sell'),g.stash[id]<1||q.buyers<1);
   }
  }else if(station==='planning'){
   text('p','Hollow Docks: '+(h.owner==='player'?'Controlled':h.owner)+' · Defense '+h.defense,body);
   text('p','Stationed soldiers '+h.stationMuscle+' · Dealers '+h.stationDealers,body);
   action('Station soldier',s=>setStation(s,'hollow','muscle',h.stationMuscle+1),h.owner!=='player'||freeMuscle(g)<1);
   action('Recall soldier',s=>setStation(s,'hollow','muscle',h.stationMuscle-1),h.owner!=='player'||h.stationMuscle<1);
   action('Station dealer',s=>setStation(s,'hollow','dealers',h.stationDealers+1),h.owner!=='player'||freeDealers(g)<1);
   action('Recall dealer',s=>setStation(s,'hollow','dealers',h.stationDealers-1),h.owner!=='player'||h.stationDealers<1);
   for(const kind of ['cameras','barracks']){const level=h[kind]??0,cost=territoryCost(kind,level);action('Upgrade '+kind+' · '+money(cost),s=>upgradeTerritory(s,'hollow',kind),h.owner!=='player'||level>=3||g.ap<1||g.cash<cost);}
  }else if(station==='lounge'){
   text('p','Active soldiers '+g.crewCounts.muscle+' · Dealers '+g.crewCounts.dealers+' · Wounded '+(g.wounded?.count??0),body);
   action('Recruit soldier · $700',s=>recruit(s,'muscle'),g.cash<700||g.ap<1);
   action('Recruit dealer · $1,500',s=>recruit(s,'dealers'),g.cash<1500||g.ap<1);
   action('Treat wounded · '+money(TREATMENT_COST),s=>treatWounded(s,1),!g.wounded?.count||g.cash<TREATMENT_COST);
  }else if(station==='office'){
   text('p','Net worth '+money(netWorth(g))+' · Earned '+money(g.stats.earned)+' · Spent '+money(g.stats.spent),body);
   const close=text('button','Close week',body);close.disabled=!canAct();close.onclick=()=>{if(canAct()&&window.confirm('Close the current week?')){campaign.run(endWeek);render();}};
   for(const line of g.log.slice(0,4))text('p',line.text,body);
  }
 }
 function open(id){station=id;panel.hidden=false;render();}
 function close(){station=null;panel.hidden=true;render();}
 render();return {open,close,render,snapshot:()=>{const g=campaign.state();return g?{week:g.week,phase:g.phase,cash:g.cash,ap:g.ap,stash:{...g.stash},crewCounts:{...g.crewCounts},availableSoldiers:freeMuscle(g),hollow:{...g.districts.find(d=>d.id==='hollow')}}:null;}};
}
