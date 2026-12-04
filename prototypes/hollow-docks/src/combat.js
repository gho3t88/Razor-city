// Standalone fictional encounter. No changes to campaign saves.
export const cover=[{x:-5,z:0},{x:5,z:0},{x:0,z:-4},{x:-9,z:-5},{x:9,z:5}];
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const alive=u=>u.hp>0;
export const inCover=u=>cover.some(c=>dist(u,c)<1.65);
export const MAX_DEPLOYMENT=12;
export function newEncounter(count=3){
 const n=Math.min(MAX_DEPLOYMENT,Math.max(1,Math.floor(count)||1));
 const units=Array.from({length:n+3},(_,i)=>({id:i,name:i<n?'Soldier '+(i+1):'Rival '+(i-n+1),team:i<n?'crew':'rival',hp:100,ammo:4,ap:2,x:n===3?[-7,0,7][i%3]:i<n?(i%6-2.5)*2.5:[-7,0,7][i-n],z:i<n?7+Math.floor(i/6)*2:-8}));
 return {units,round:1,result:null,log:['Hollow Docks practice encounter started.'],effects:[],shots:0,hits:0};
}
function result(s){if(!s.units.some(u=>u.team==='rival'&&alive(u)))s.result='Victory';else if(!s.units.some(u=>u.team==='crew'&&alive(u)))s.result='Defeat';if(s.result)s.log.push(s.result+' — encounter ended.');}
function invalid(s,u){return s.result||!u||!alive(u)||u.ap<1;}
export function moveUnit(s,id,x,z){
 const u=s.units[id];if(invalid(s,u)||u.team!=='crew'||!Number.isFinite(x)||!Number.isFinite(z)||Math.abs(x)>16||Math.abs(z)>11||dist(u,{x,z})>6||dist(u,{x,z})<.2)return false;
 if(s.units.some(v=>v!==u&&alive(v)&&dist(v,{x,z})<.8)||cover.some(c=>dist(c,{x,z})<.85))return false;
 u.x=x;u.z=z;u.ap--;s.log.push(u.name+' moved.');return true;
}
export function shoot(s,id,targetId,rng=Math.random){
 const u=s.units[id],v=s.units[targetId];if(invalid(s,u)||!v||!alive(v)||u.team===v.team||u.ammo<1||dist(u,v)>23)return false;
 u.ap--;u.ammo--;const chance=inCover(v)?.50:.78;const hit=rng()<chance;const damage=hit?(inCover(v)?24:36):0;v.hp=Math.max(0,v.hp-damage);
 s.effects.push({from:id,to:targetId,hit});if(u.team==='crew'){s.shots++;if(hit)s.hits++;}
 s.log.push(u.name+(hit?' hit ':' missed ')+v.name+(hit?' for '+damage+'.':'.'));if(!alive(v))s.log.push(v.name+' is down.');result(s);return true;
}
export function reload(s,id){const u=s.units[id];if(invalid(s,u)||u.ammo===4)return false;u.ap--;u.ammo=4;s.log.push(u.name+' reloaded.');return true;}
export function endRound(s,rng=Math.random){
 if(s.result)return false;
 for(const u of s.units.filter(u=>u.team==='rival'&&alive(u))){
  u.ap=2;
  while(u.ap>0&&!s.result){
   const target=s.units.filter(v=>v.team==='crew'&&alive(v)).sort((a,b)=>dist(u,a)-dist(u,b))[0];
   if(!target)break;
   if(u.ammo===0)reload(s,u.id);
   else if(!shoot(s,u.id,target.id,rng)){u.ap=0;}
  }
 }
 if(!s.result){s.round++;for(const u of s.units.filter(alive))u.ap=2;s.log.push('Round '+s.round+' — crew turn.');}
 return true;
}
export function report(s){return {result:s.result||'In progress',round:s.round,shots:s.shots,hits:s.hits,crewStanding:s.units.filter(u=>u.team==='crew'&&alive(u)).length,rivalsStanding:s.units.filter(u=>u.team==='rival'&&alive(u)).length};}

export function squadFire(s,target,rng=Math.random){
 let count=0;for(const u of s.units.filter(u=>u.team==='crew'&&alive(u))){if(shoot(s,u.id,target,rng))count++;}return count;
}
export function squadReload(s){let count=0;for(const u of s.units.filter(u=>u.team==='crew'&&alive(u))){if(reload(s,u.id))count++;}return count;}
export function squadMove(s,x,z){
 if(s.result||!Number.isFinite(x)||!Number.isFinite(z))return 0;
 const crew=s.units.filter(u=>u.team==='crew'&&alive(u)&&u.ap>0);
 if(!crew.length)return 0;
 const cx=crew.reduce((a,u)=>a+u.x,0)/crew.length,cz=crew.reduce((a,u)=>a+u.z,0)/crew.length;
 const dx=x-cx,dz=z-cz,d=Math.hypot(dx,dz),factor=Math.min(1,6/Math.max(d,.001));let count=0;
 for(const u of crew)if(moveUnit(s,u.id,u.x+dx*factor,u.z+dz*factor))count++;
 return count;
}
