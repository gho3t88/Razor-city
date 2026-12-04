import * as T from 'three';
import {cover,newEncounter,moveUnit,shoot,reload,endRound,report,inCover} from './combat.js';

export function createCombatView({scene,people,select,selected,status,resetCamera}){
 const $=id=>document.getElementById(id);
 const panel=$('combat-panel'),btn=$('combat'),targets=$('targets'),info=$('combat-info'),log=$('combat-log');
 const props=new T.Group();props.visible=false;scene.add(props);
 const crate=new T.BoxGeometry(1.2,.85,1.2),wood=new T.MeshStandardMaterial({color:0x6b5843,roughness:.9});
 for(const c of cover){const m=new T.Mesh(crate,wood);m.position.set(c.x,.425,c.z);m.castShadow=true;m.receiveShadow=true;props.add(m);}
 const rings=[];for(let i=0;i<6;i++){const ring=new T.Mesh(new T.RingGeometry(.45,.52,32),new T.MeshBasicMaterial({color:i<3?0x78d6a7:0xe2796c,side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;props.add(ring);rings.push(ring);}
 let state=null,snapshot=[],effects=[];
 function render(){
  if(!state)return;
  const u=state.units[selected()];const r=report(state);
  info.textContent=state.result?state.result+' · '+r.crewStanding+'/3 crew standing · '+r.hits+'/'+r.shots+' hits': 'Round '+state.round+' · '+u.name+' · HP '+u.hp+' · Ammo '+u.ammo+' · AP '+u.ap+(inCover(u)?' · Cover':'');
  log.textContent=state.log.slice(-3).join(' | ');
  targets.replaceChildren();
  for(const v of state.units.filter(v=>v.team==='rival'&&v.hp>0)){
   const b=document.createElement('button');b.textContent=v.name+' · '+v.hp+' HP';b.disabled=!!state.result||u.hp<=0||u.ap<1||u.ammo<1;b.onclick=()=>fire(v.id);targets.append(b);
  }
  $('reload').disabled=!!state.result||u.hp<=0||u.ap<1||u.ammo===4;
  $('end-turn').disabled=!!state.result;
  for(const [i,b] of Array.from($('crew').children).entries())b.disabled=state.units[i].hp<=0;
  status(state.result?'Encounter complete. Exit to return to the district.':'Tap the street to move (1 AP), or select a rival to attack.');
 }
 function sync(){
  for(const u of state.units){const p=people[u.id];p.root.position.set(u.x,0,u.z);p.root.visible=u.hp>0;p.target=null;rings[u.id].position.set(u.x,.035,u.z);rings[u.id].visible=u.hp>0;}
  for(const e of state.effects.splice(0)){
   const a=state.units[e.from],b=state.units[e.to];people[e.from].root.rotation.y=Math.atan2(b.x-a.x,b.z-a.z);
   const geo=new T.BufferGeometry().setFromPoints([new T.Vector3(a.x,1.2,a.z),new T.Vector3(b.x+(e.hit?0:.9),1.15,b.z)]);
   const line=new T.Line(geo,new T.LineBasicMaterial({color:e.hit?0xffd8a1:0x9c9c9c,transparent:true}));props.add(line);effects.push({line,time:.45});
  }
  if(state.units[selected()].hp<=0){const next=state.units.find(u=>u.team==='crew'&&u.hp>0);if(next)select(next.id);}
  render();
 }
 function start(){
  resetCamera();snapshot=people.map(p=>({position:p.root.position.clone(),rotation:p.root.rotation.y,visible:p.root.visible}));
  state=newEncounter();people.forEach((p,i)=>{p.target=null;if(i>=6)p.root.visible=false;});props.visible=true;panel.hidden=false;btn.textContent='Exit encounter';select(0);sync();
 }
 function stop(){
  for(const e of effects){props.remove(e.line);e.line.geometry.dispose();e.line.material.dispose();}effects=[];
  people.forEach((p,i)=>{p.root.position.copy(snapshot[i].position);p.root.rotation.y=snapshot[i].rotation;p.root.visible=snapshot[i].visible;p.target=null;});
  state=null;props.visible=false;panel.hidden=true;btn.textContent='Combat demo';for(const b of $('crew').children)b.disabled=false;select(0);
 }
 function fire(id){if(!state)return;if(shoot(state,selected(),id)){sync();}else{status('Attack unavailable. Check range, ammo and action points.');}}
 function move(x,z){if(!state)return;if(moveUnit(state,selected(),x,z)){sync();}else{status('Move unavailable. Choose a nearby empty space within 6 meters.');}}
 btn.onclick=()=>state?stop():start();
 $('reload').onclick=()=>{if(state&&reload(state,selected()))sync();};
 $('end-turn').onclick=()=>{if(state&&endRound(state))sync();};
 return {active:()=>!!state,move,render,update(dt){for(const e of effects){e.time-=dt;e.line.material.opacity=Math.max(0,e.time/.45);}effects=effects.filter(e=>{if(e.time>0)return true;props.remove(e.line);e.line.geometry.dispose();e.line.material.dispose();return false;});},snapshot:()=>state?{...report(state),units:state.units.map(u=>({...u}))}:null};
}
