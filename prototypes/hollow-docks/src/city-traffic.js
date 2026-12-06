import {ROAD,wrapRoad} from './road-layout.js';
export const VISITS=[
 {x:-10,dir:1,business:'Repair Shop',kind:'customer',wait:6,bay:true},
 {x:10,dir:1,business:'Port Authority',kind:'delivery',wait:9,bay:true},
 {x:12,dir:-1,business:'Warehouse 7',kind:'delivery',wait:8,bay:false},
 {x:-10,dir:-1,business:'Customs',kind:'inspection',wait:5,bay:false}
];
export const VISIT_BAYS=VISITS.filter(v=>v.bay).map(v=>({x:v.x,z:ROAD.parkZ}));
const STEP=.05, GAP=ROAD.maxLength+1.2, SPAN=ROAD.limit*2;
const ahead=(a,b,dir)=>((dir*(b-a))%SPAN+SPAN)%SPAN;
const ease=t=>t*t*(3-2*t);
export function createCityTraffic(){
 const cars=VISITS.map((v,i)=>({id:i,x:[-29,4,29,-4][i],z:ROAD.lanes[v.dir===1?1:0],lane:ROAD.lanes[v.dir===1?1:0],dir:v.dir,speed:v.dir===1?3.1:2.7,visit:v,phase:'approach',remaining:0,visits:0}));
 const activity=[];let clock=0,acc=0;
 function emit(c,text){activity.unshift({time:Math.floor(clock),business:c.visit.business,text});if(activity.length>12)activity.pop();}
 function tick(dt){
  clock+=dt;
  const before=cars.map(c=>({id:c.id,x:c.x,dir:c.dir}));
  for(const c of cars){
   const v=c.visit;
   if(c.phase==='service'){
    c.remaining-=dt;
    if(c.remaining<=0){c.phase='depart';c.visits++;emit(c,v.kind==='delivery'?'Delivery completed':v.kind==='inspection'?'Inspection completed':'Customer visit completed');}
    continue;
   }
   const nearest=Math.min(SPAN,...before.filter(p=>p.id!==c.id&&p.dir===c.dir).map(p=>ahead(c.x,p.x,c.dir)));
   const step=Math.min(c.speed*dt,Math.max(0,nearest-GAP));
   if(c.phase==='approach'){
    const distance=ahead(c.x,v.x,c.dir);
    if(distance<=step+.00001){
     c.x=v.x;c.z=v.bay?ROAD.parkZ:c.lane;c.phase='service';c.remaining=v.wait;
     emit(c,v.kind==='delivery'?'Unloading delivery':v.kind==='inspection'?'Vehicle inspection':'Customer arrived');
    }else{
     c.x=wrapRoad(c.x+c.dir*step);
     if(v.bay){const left=ahead(c.x,v.x,c.dir);c.z=c.lane+(ROAD.parkZ-c.lane)*ease(Math.max(0,1-left/5));}
    }
   }else{
    c.x=wrapRoad(c.x+c.dir*step);
    const since=ahead(v.x,c.x,c.dir);
    if(v.bay)c.z=ROAD.parkZ+(c.lane-ROAD.parkZ)*ease(Math.min(1,since/5));
    if(since>=6){c.z=c.lane;c.phase='approach';}
   }
  }
 }
 function update(dt){acc+=Math.min(.25,Math.max(0,dt));while(acc+1e-9>=STEP){tick(STEP);acc-=STEP;}}
 return {cars,update,snapshot:()=>({clock,vehicles:cars.map(c=>({id:c.id,x:c.x,z:c.z,lane:c.lane,dir:c.dir,phase:c.phase,destination:c.visit.business,kind:c.visit.kind,visits:c.visits,remaining:Math.max(0,c.remaining)})),activity:activity.map(a=>({...a})),completed:cars.reduce((n,c)=>n+c.visits,0)})};
}
