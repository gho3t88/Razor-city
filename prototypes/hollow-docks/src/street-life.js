// Deterministic street activity in the central clear pedestrian corridor.
// Frontage meeting points are abstract staging areas, not building interiors.
import {stepToward} from './navigation.js';
export const BUSINESSES=[
 {id:'freight',name:'Hollow Freight',x:-14,z:-5,station:'planning',description:'Headquarters and territory operations.'},
 {id:'dock',name:'Dock 04',x:14,z:-5,station:'storage',description:'Cargo and inventory operations.'},
 {id:'customs',name:'Customs',x:-10,z:-8,station:'office',description:'Review the district records at HQ.'},
 {id:'warehouse',name:'Warehouse 7',x:12,z:-8,station:'storage',description:'Manage stock through the existing district market.'},
 {id:'repair',name:'Repair Shop',x:-12,z:8,station:'lounge',description:'Review crew readiness back at headquarters.'},
 {id:'port',name:'Port Authority',x:12,z:8,station:'office',description:'Review finances and weekly results at HQ.'}
];
const PLANS=[
 ['customer','repair','freight',1.55],['worker','warehouse','dock',1.45],
 ['worker','dock','port',1.6],['customer','port','repair',1.5],
 ['worker','customs','warehouse',1.55],['rival','freight','dock',1.65],
 ['rival','dock','customs',1.65]
];
export function createStreetLife(){
 const businesses=BUSINESSES.map(b=>({...b,visits:0,patrols:0}));
 const byId=id=>businesses.find(b=>b.id===id);
 const agents=PLANS.map(([role,a,b,speed],id)=>({id,role,route:[a,b],index:0,destination:a,x:-12+id*4,z:0,speed,phase:'walking',remaining:0,completed:0}));
 const events=[];let clock=0;
 function emit(a,b){events.unshift({time:Math.floor(clock),role:a.role,business:b.name,text:a.role==='rival'?'Rival scout observed':a.role==='worker'?'Worker arrived':'Customer arrived'});if(events.length>20)events.pop();}
 function update(dt,active=true){
  if(!active||!Number.isFinite(dt)||dt<=0)return;
  dt=Math.min(dt,.1);clock+=dt;
  for(const a of agents){
   if(a.phase==='visiting'){
    a.remaining-=dt;
    if(a.remaining<=0){a.index=(a.index+1)%a.route.length;a.destination=a.route[a.index];a.phase='walking';}
    continue;
   }
   const b=byId(a.destination);
   const next=stepToward(a,b,a.speed*dt);
   a.x=next.x;a.z=next.z;
   if(next.done){a.phase='visiting';a.remaining=a.role==='worker'?7:a.role==='rival'?3:5;a.completed++;if(a.role==='rival')b.patrols++;else b.visits++;emit(a,b);}
  }
 }
 return {update,snapshot:()=>({clock,agents:agents.map(a=>({...a,route:[...a.route]})),businesses:businesses.map(b=>({...b})),events:events.map(e=>({...e}))})};
}
