import * as T from 'three';
import {cover,newEncounter,squadMove,squadFire,squadReload,endRound,report,MAX_DEPLOYMENT} from './combat.js';
import {createCharacter,poseCharacter} from './characters.js';

export function createCombatView({scene,people,status,resetCamera,focusBattle,availableSoldiers,project}){
 const $=id=>document.getElementById(id);
 const panel=$('combat-panel'),btn=$('combat'),targets=$('targets'),info=$('combat-info'),log=$('combat-log');
 const props=new T.Group(),actors=new T.Group();props.visible=false;scene.add(props);props.add(actors);
 const crate=new T.BoxGeometry(1.2,.85,1.2),wood=new T.MeshStandardMaterial({color:0x6b5843,roughness:.9});
 for(const c of cover){const m=new T.Mesh(crate,wood);m.position.set(c.x,.425,c.z);m.castShadow=true;m.receiveShadow=true;props.add(m);}
 const ringGeo=new T.RingGeometry(.40,.49,24);
 const friendly=new T.MeshBasicMaterial({color:0x78d6a7,side:T.DoubleSide}),enemy=new T.MeshBasicMaterial({color:0xe2796c,side:T.DoubleSide});
 let state=null,snapshot=[],effects=[],models=[],pins=[];
 const liveCrew=()=>state.units.filter(u=>u.team==='crew'&&u.hp>0);
 function render(){
  if(!state)return;
  const crew=liveCrew(),r=report(state),total=state.units.filter(u=>u.team==='crew').length;
  const ap=crew.reduce((n,u)=>n+u.ap,0),ammo=crew.reduce((n,u)=>n+u.ammo,0);
  info.textContent=state.result?state.result+' · '+r.crewStanding+'/'+total+' standing · '+r.hits+'/'+r.shots+' hits':'Round '+state.round+' · '+crew.length+'/'+total+' soldiers · '+ap+' AP · '+ammo+' ammo';
  log.textContent=state.log.at(-1)||'';
  targets.replaceChildren();
  const canFire=!state.result&&crew.some(u=>u.ap>0&&u.ammo>0);
  for(const v of state.units.filter(v=>v.team==='rival'&&v.hp>0)){
   const b=document.createElement('button');b.textContent=v.name+' · '+v.hp+' HP';b.disabled=!canFire;b.onclick=()=>fire(v.id);targets.append(b);
  }
  $('reload').disabled=!!state.result||!crew.some(u=>u.ap>0&&u.ammo<4);
  $('end-turn').disabled=!!state.result;
  status(state.result?'Practice complete. Return to the district.':'Tap ground to move the squad or a red target to attack.');
 }
 function sync(){
  for(const u of state.units){const p=models[u.id];p.root.position.set(u.x,0,u.z);p.root.visible=u.hp>0;}
  for(const e of state.effects.splice(0)){
   const a=state.units[e.from],b=state.units[e.to];models[e.from].root.rotation.y=Math.atan2(b.x-a.x,b.z-a.z);
   const geo=new T.BufferGeometry().setFromPoints([new T.Vector3(a.x,1.2,a.z),new T.Vector3(b.x+(e.hit?0:.9),1.15,b.z)]);
   const line=new T.Line(geo,new T.LineBasicMaterial({color:e.hit?0xffd8a1:0x9c9c9c,transparent:true}));props.add(line);effects.push({line,time:.45});
  }
  render();
 }
 function start(){
  const available=Math.max(0,Math.floor(availableSoldiers()||0));
  if(!available){status('No available soldiers. Recruit soldiers or recall stationed crew at headquarters.');return;}
  resetCamera();focusBattle();snapshot=people.map(p=>p.root.visible);
  state=newEncounter(Math.min(MAX_DEPLOYMENT,available));people.forEach(p=>{p.target=null;p.root.visible=false;});
  models=state.units.map(u=>{
   const root=new T.Group();actors.add(root);
   const rig=createCharacter(root,u.id,false);
   const ring=new T.Mesh(ringGeo,u.team==='crew'?friendly:enemy);ring.rotation.x=-Math.PI/2;ring.position.y=.035;root.add(ring);
   root.rotation.y=u.team==='crew'?Math.PI:0;
   return {root,rig};
  });
  pins=state.units.filter(u=>u.team==='rival').map(u=>{
   const b=document.createElement('button');b.className='enemy-pin';b.setAttribute('aria-label','Attack '+u.name);b.onclick=()=>fire(u.id);$('battle-pins').append(b);return {id:u.id,b};
  });
  props.visible=true;panel.hidden=false;document.body.classList.add('battle-mode');
  $('view-settings').hidden=true;$('settings-toggle').setAttribute('aria-expanded','false');
  $('settings-toggle').hidden=true;$('interior').disabled=true;btn.textContent='Exit encounter';sync();
 }
 function stop(){
  for(const e of effects){props.remove(e.line);e.line.geometry.dispose();e.line.material.dispose();}effects=[];
  actors.clear();models=[];for(const p of pins)p.b.remove();pins=[];
  people.forEach((p,i)=>{p.root.visible=snapshot[i];p.target=null;});
  state=null;props.visible=false;panel.hidden=true;document.body.classList.remove('battle-mode');$('settings-toggle').hidden=false;$('interior').disabled=false;btn.textContent='Practice combat';resetCamera();status('Returned to Hollow Docks.');
 }
 function fire(id){if(!state)return;if(squadFire(state,id)){sync();}else{status('No soldier can attack. Check remaining action points and ammunition.');}}
 function move(x,z){if(!state)return;if(squadMove(state,x,z)){sync();}else{status('Choose a clear nearby destination for your squad.');}}
 btn.onclick=()=>state?stop():start();
 $('reload').onclick=()=>{if(state&&squadReload(state))sync();};
 $('end-turn').onclick=()=>{if(state&&endRound(state))sync();};
 return {active:()=>!!state,move,render,update(dt,clock){
  for(const e of effects){e.time-=dt;e.line.material.opacity=Math.max(0,e.time/.45);}effects=effects.filter(e=>{if(e.time>0)return true;props.remove(e.line);e.line.geometry.dispose();e.line.material.dispose();return false;});
  if(!state)return;
  for(const m of models)if(m.root.visible)poseCharacter(m.rig,0,false,dt,clock);
  for(const {id,b} of pins){const u=state.units[id],p=project(u.x,2,u.z);b.hidden=u.hp<=0||!!state.result||!p.visible;b.style.left=p.x+'px';b.style.top=p.y+'px';b.textContent=u.name+' · '+u.hp;b.disabled=!liveCrew().some(u=>u.ap>0&&u.ammo>0);}
 },snapshot:()=>state?{...report(state),units:state.units.map(u=>({...u}))}:null};
}
