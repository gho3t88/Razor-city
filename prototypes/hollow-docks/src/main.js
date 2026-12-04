import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {streetTarget,stepToward} from './navigation.js';
import './style.css';
import {createAtmosphere} from './atmosphere.js';
import {createCharacter,poseCharacter} from './characters.js';
import {createCombatView} from './combat-view.js';
import {createInterior} from './interior.js';
import {createTraffic} from './traffic.js';
import {createCampaignView} from './campaign.js';
import {createGuide} from './guide.js';
import {createStreetDetails} from './street-details.js';
import {placeModel,modelStatus} from './authored-models.js';
import {createObjectives} from './objectives.js';
import {applyPhotographicMaterials,pbrStatus} from './materials.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

const $=id=>document.getElementById(id);
let renderer;
try{renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});}
catch(error){$('error').hidden=false;$('error').textContent='This prototype requires WebGL 2. Try a supported browser or device.';throw error;}
$('viewport').append(renderer.domElement);
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
const scene=new T.Scene();scene.background=new T.Color(0x7d9296);scene.fog=new T.FogExp2(0x7d9296,.009);
const camera=new T.PerspectiveCamera(42,1,.1,230);
camera.position.set(48,44,54);
const controls=new OrbitControls(camera,renderer.domElement);controls.target.set(0,0,-4);
controls.enableDamping=true;controls.minDistance=14;controls.maxDistance=98;controls.maxPolarAngle=Math.PI*.47;controls.minPolarAngle=.28;
controls.update();
const hemi=new T.HemisphereLight(0xc7dce8,0x504338,1.8);scene.add(hemi);
const sun=new T.DirectionalLight(0xffd5a3,3.2);sun.position.set(-35,60,25);sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-53,right:53,top:53,bottom:-53,near:1,far:150});
sun.shadow.normalBias=.035;sun.shadow.bias=-.0003;sun.target.position.set(0,0,-4);scene.add(sun,sun.target);
let seed=314159;const rand=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;};
const materials=new Map(),geometries=new Map();
function mat(color,roughness=.84,metalness=0){const key=[color,roughness,metalness].join('/');if(!materials.has(key))materials.set(key,new T.MeshStandardMaterial({color,roughness,metalness}));return materials.get(key);}
function tex(kind,repeatX=1,repeatY=1){
 const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');
 const base={asphalt:'#54585a',concrete:'#92928a',brick:'#70534a',roof:'#555b60',water:'#31535e',metal:'#777c79'}[kind];
 x.fillStyle=base;x.fillRect(0,0,256,256);
 if(kind==='brick'){x.fillStyle='#2d2927';x.fillRect(0,0,256,256);for(let row=0;row<16;row++)for(let col=-1;col<8;col++){let k=75+Math.floor(rand()*40);x.fillStyle='rgb('+Math.round(k*1.18)+','+Math.round(k*.82)+','+Math.round(k*.72)+')';x.fillRect(col*40+(row%2)*20+1,row*16+1,38,14);}}
 if(kind==='roof'||kind==='metal'){for(let i=0;i<256;i+=16){x.fillStyle='#33383b';x.fillRect(i,0,2,256);x.fillStyle='#929797';x.fillRect(i+2,0,1,256);}}
 for(let i=0;i<12000;i++){const v=rand()>.5?255:0;x.fillStyle='rgba('+v+','+v+','+v+','+(rand()*.10)+')';x.fillRect(rand()*256,rand()*256,1+rand()*3,1+rand()*2);}
 if(kind==='asphalt'||kind==='concrete'){for(let i=0;i<40;i++){const a=rand()*256,b=rand()*256,r=8+rand()*38;const stain=x.createRadialGradient(a,b,0,a,b,r);stain.addColorStop(0,'rgba(20,17,12,.12)');stain.addColorStop(1,'rgba(20,17,12,0)');x.fillStyle=stain;x.fillRect(a-r,b-r,r*2,r*2);}for(let i=0;i<9;i++){let a=rand()*256,b=rand()*256;x.strokeStyle='rgba(20,22,20,.22)';x.lineWidth=.6;x.beginPath();x.moveTo(a,b);for(let j=0;j<4;j++){a+=rand()*24-12;b+=rand()*18;x.lineTo(a,b);}x.stroke();}}
 if(kind==='water'){for(let i=0;i<600;i++){x.strokeStyle='rgba(170,210,217,'+(rand()*.16)+')';x.beginPath();let a=rand()*256,b=rand()*256;x.moveTo(a,b);x.lineTo(a+5+rand()*30,b+rand()*2);x.stroke();}}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(repeatX,repeatY);t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return t;
}
const surface=(kind,x,y,roughness=.8,metalness=0)=>new T.MeshStandardMaterial({map:tex(kind,x,y),roughness,metalness});
const brick=surface('brick',4,2),roof=surface('roof',6,3),road=surface('asphalt',10,8,.68),concrete=surface('concrete',6,4),waterMat=surface('water',10,7,.29,.38);
applyPhotographicMaterials({brick,roof,asphalt:road,concrete},renderer);
function cube(parent,w,h,d,x,y,z,m,cast=true){const key=[w,h,d].join('/');if(!geometries.has(key))geometries.set(key,new T.BoxGeometry(w,h,d));const o=new T.Mesh(geometries.get(key),m);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=true;parent.add(o);return o;}
function mesh(parent,geometry,m,x,y,z){const o=new T.Mesh(geometry,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
function rounded(parent,w,h,d,x,y,z,m,r=.08){const key='rounded/'+[w,h,d,r].join('/');if(!geometries.has(key))geometries.set(key,new RoundedBoxGeometry(w,h,d,3,Math.min(r,w/2,h/2,d/2)));return mesh(parent,geometries.get(key),m,x,y,z);}
const group=(x,y,z,parent=scene)=>{const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;};
const steel=mat(0x505b60,.62,.42),dark=mat(0x262b2d),trim=mat(0x858078),glass=mat(0x263e4c,.23,.32),yellow=mat(0xb99b4a),wood=mat(0x776044);
const lit=new T.MeshStandardMaterial({color:0x9a8565,emissive:0xffb86b,emissiveIntensity:.2,roughness:.48});
const ground=cube(scene,80,.4,56,0,-.24,5,road,false);
cube(scene,80,.7,24,0,-.68,-35,waterMat,false);
cube(scene,79,.38,4.5,0,.07,-21,concrete);
cube(scene,80,.8,.4,0,-.1,-23.1,trim);
for(let i=-37;i<=37;i+=5){cube(scene,.6,.7,.6,i,.34,-22.3,steel);}
for(const z of [-15,15]){cube(scene,72,.20,3,0,.1,z,concrete);cube(scene,72,.12,.23,0,.13,z>0?13.6:-13.6,trim);}
for(let x=-35;x<36;x+=5){cube(scene,2.6,.018,.095,x,.016,0,yellow,false);}
for(let i=0;i<28;i++){let x=rand()*33-16.5,z=rand()*23-11.5;cube(scene,.32+rand()*.8,.012,.06,x,.013,z,dark,false);}
function warehouse(x,z,w,d,h,label){
 const g=group(x,0,z);cube(g,w,h,d,0,h/2,0,brick);
 const rise=Math.min(1.25,d*.12),slope=Math.atan2(rise,d/2),length=Math.hypot(d/2+.25,rise);
 for(const side of [-1,1]){const panel=cube(g,w+.5,.16,length,0,h+rise/2,side*d/4,roof);panel.rotation.x=side*slope;}
 const gable=new T.Shape();gable.moveTo(-d/2,0);gable.lineTo(d/2,0);gable.lineTo(0,rise);gable.closePath();
 for(const side of [-1,1]){const end=mesh(g,new T.ShapeGeometry(gable),new T.MeshStandardMaterial({color:0x665349,side:T.DoubleSide,roughness:.9}),side*w/2,h,0);end.rotation.y=Math.PI/2;}
 rounded(g,w+.55,.18,.18,0,h+rise,0,steel,.04);
 for(const side of [-1,1]){rounded(g,w+.5,.16,.18,0,h-.05,side*(d/2+.16),steel,.04);for(const xx of [-w/2+.35,w/2-.35])mesh(g,new T.CylinderGeometry(.055,.055,h,8),steel,xx,h/2,side*(d/2+.18));}
 for(let i=-w/2+.25;i<w/2;i+=2.8)cube(g,.16,h+.1,.24,i,h/2,d/2+.08,trim);
 for(let i=-w/2+1.3;i<w/2-1;i+=2.8){rounded(g,1.88,1.28,.14,i,h*.68,d/2+.12,trim,.04);cube(g,1.65,1.05,.10,i,h*.68,d/2+.21,glass);for(const dx of [-.55,0,.55])cube(g,.055,1.05,.04,i+dx,h*.68,d/2+.28,steel);cube(g,1.65,.055,.04,i,h*.68,d/2+.28,steel);rounded(g,1.98,.15,.34,i,h*.68-.61,d/2+.17,trim,.035);rounded(g,1.98,.14,.28,i,h*.68+.62,d/2+.15,steel,.035);}
 for(let side of [-1,1])for(let i=-d/2+1;i<d/2-1;i+=3){cube(g,.10,1.05,1.7,side*(w/2+.06),h*.68,i,glass);}
 const shutterParts=[cube(g,4.1,3.6,.2,0,1.8,d/2+.15,steel)];
 for(let i=0;i<13;i++)shutterParts.push(cube(g,4.0,.026,.08,0,.25+i*.25,d/2+.29,dark));
 if(label==='HOLLOW FREIGHT'||label==='DOCK 04')placeModel('rollershutter_window_01',g,{z:d/2+.32,width:4.1,replace:shutterParts});
 if(label==='HOLLOW FREIGHT'||label==='CUSTOMS')placeModel('security_camera_02',g,{x:w/2-.7,y:3.6,z:d/2+.38,length:.65});
 cube(g,4.7,.30,1.4,0,3.8,d/2+.56,steel);
 const c=document.createElement('canvas');c.width=512;c.height=96;const ctx=c.getContext('2d');ctx.fillStyle='#272c2d';ctx.fillRect(0,0,512,96);ctx.strokeStyle='#ad9770';ctx.lineWidth=4;ctx.strokeRect(5,5,502,86);ctx.font='bold 39px sans-serif';ctx.fillStyle='#d6c9a6';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,256,48);const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;
 mesh(g,new T.PlaneGeometry(5.3,1),new T.MeshStandardMaterial({map:texture,roughness:.9}),0,4.55,d/2+.31);
 for(let i=0;i<3;i++){cube(g,1.1,.8,1.8,-w/3+i*2.1,h+.55,0,steel);}
 return g;
}
warehouse(-25,-4,12,15,6.5,'HOLLOW FREIGHT');
warehouse(25,-4,12,15,7.3,'DOCK 04');
warehouse(-10,-18,12,5,5.4,'CUSTOMS');
warehouse(12,-18,12,5,4.9,'WAREHOUSE 7');
warehouse(-24,18,13,5,5.7,'REPAIR SHOP');
warehouse(24,18,13,5,5.5,'PORT AUTHORITY');
function container(x,z,rotation,color,y=0){const g=group(x,y,z);g.rotation.y=rotation;const m=mat(color,.72,.25);cube(g,5.8,2.5,2.4,0,1.25,0,m);for(let i=-2.7;i<2.8;i+=.36){for(const side of [-1,1])cube(g,.07,2.3,.055,i,1.25,side*1.23,m);}for(const side of [-1,1]){cube(g,.08,2.25,2.25,side*2.93,1.25,0,m);cube(g,.09,2.2,.055,side*3,1.25,0,dark);}return g;}
for(const [x,z,r,c,y] of [[-22,-14,0,0x7b4739,0],[-22,-14,0,0x526961,2.53],[22,-14,0,0x435d72,0],[22,-14,0,0xa08043,2.53],[-7,17,0,0x66736c,0],[7,17,0,0x864c39,0],[-7,21,0,0x48616a,0]])container(x,z,r,c,y);
function crane(x,z){const g=group(x,0,z);const m=mat(0x97804e,.75,.2);for(const dx of [-2,2]){cube(g,.45,10,.45,dx,5,0,m);cube(g,.9,.45,1.2,dx,.22,0,steel);}cube(g,5.4,.55,.6,0,10.1,0,m);cube(g,.5,.5,10,0,10.1,-4,m);cube(g,1.1,1,1.6,0,9.5,1,glass);cube(g,.06,6,.06,0,7,-8,dark);cube(g,.45,.3,.45,0,4,-8,steel);}
crane(-29,-21);crane(30,-21);
function pallet(x,z){const g=group(x,0,z);for(let i=0;i<5;i++)cube(g,.24,.10,1.2,-.48+i*.24,.23,0,wood);for(let i=-1;i<=1;i++)cube(g,1.2,.16,.17,0,.08,i*.4,wood);cube(g,.78,.66,.78,0,.62,0,mat(0x927754));}
for(let i=0;i<12;i++)pallet(i<6?-18.8:18.8,-10+(i%6)*3.6);
function lamp(x,z){const g=group(x,0,z);mesh(g,new T.CylinderGeometry(.06,.1,5.1,8),steel,0,2.55,0);cube(g,1.1,.13,.16,.48,5.05,0,steel);cube(g,.45,.15,.24,.9,4.96,0,lit);if(Math.abs(x)<=8)placeModel('street_lamp_02',g,{height:5.1,angle:z<0?Math.PI:0,replace:[...g.children]});}
for(let x=-32;x<=32;x+=8){lamp(x,-13.6);lamp(x,13.6);}
const lamps=[];for(const [x,z] of [[-12,-13.5],[12,-13.5],[-12,13.5],[12,13.5]]){const p=new T.PointLight(0xffb36c,0,17,1.8);p.position.set(x,4.7,z);scene.add(p);lamps.push(p);}
function vehicle(x,z,color,truck=false){const g=group(x,.04,z);g.rotation.y=Math.PI/2;const m=mat(color,.44,.32);rounded(g,1.85,.70,4.1,0,.65,0,m,.23);
 const cabinZ=truck?1.0:0,cabinLength=truck?1.5:2.0;
 // Taper the cabin toward the roof for a sloping windshield and side windows.
 const profile=new T.Shape();profile.moveTo(-cabinLength/2,0);profile.lineTo(cabinLength/2,0);profile.lineTo(cabinLength*.30,.62);profile.lineTo(-cabinLength*.32,.62);profile.closePath();
 const cabinGeo=new T.ExtrudeGeometry(profile,{depth:1.54,bevelEnabled:true,bevelSize:.04,bevelThickness:.04,bevelSegments:2,steps:1});
 const cabin=mesh(g,cabinGeo,glass,.77,1.00,cabinZ);cabin.rotation.y=-Math.PI/2;
 // Body-colored roof, pillars and lower window trim.
 rounded(g,1.48,.10,cabinLength*.60,0,1.66,cabinZ,m,.04);
 for(const side of [-1,1]){rounded(g,.075,.60,.10,side*.77,1.30,cabinZ,m,.02);rounded(g,.075,.10,cabinLength,side*.77,1.04,cabinZ,m,.025);rounded(g,.18,.12,.26,side*.98,1.08,cabinZ+.58,m,.05);rounded(g,.018,.045,.15,side*.94,.85,cabinZ-.35,steel,.008);}
 rounded(g,1.78,.17,.18,0,.43,2.04,steel,.06);rounded(g,1.78,.17,.18,0,.43,-2.04,steel,.06);
 rounded(g,.94,.20,.05,0,.60,2.10,dark,.02);
 for(let x=-.39;x<=.40;x+=.13)cube(g,.025,.15,.035,x,.60,2.135,steel);
 if(truck)cube(g,1.86,1.5,2.4,0,1.36,-.95,trim);
 for(let side of [-1,1])for(let z of [-1.25,1.25]){const w=mesh(g,new T.CylinderGeometry(.38,.38,.24,12),dark,side*.89,.38,z);w.rotation.z=Math.PI/2;const rim=mesh(g,new T.CylinderGeometry(.19,.19,.25,10),steel,side*.89,.38,z);rim.rotation.z=Math.PI/2;}
 for(const side of [-1,1]){cube(g,.37,.18,.08,side*.62,.74,2.08,lit);cube(g,.34,.16,.08,side*.62,.75,-2.08,mat(0x923c35));}
 return g;}
vehicle(-10,14.2,0x283e42,true);vehicle(10,14.2,0x573f37);const parked=vehicle(-10,-14.2,0x4e5d65);placeModel('covered_car',parked,{length:4.4,replace:[...parked.children]});
const detailProps=group(0,0,0);for(const [x,z] of [[-17,15.3],[17,-15.3]])placeModel('fire_hydrant',detailProps,{x,z,height:.84});for(const [x,z] of [[-20,5],[20,-7]])placeModel('metal_trash_can',detailProps,{x,z,height:1.1});
const traffic=createTraffic({scene,makeVehicle:vehicle});
const streetDetails=createStreetDetails(scene);
const people=[];const hits=[];let selected=0;
const crewNames=['Switch','Jax','Mina'];
let inspecting=false,combat=null,interior=null;
const focusTarget=new T.Vector3();
function person(name,x,z,index,crew=true){const root=group(x,0,z);const rig=createCharacter(root,index,crew);
 const ring=mesh(root,new T.RingGeometry(.40,.46,32),new T.MeshBasicMaterial({color:0xf0b96c,side:T.DoubleSide,transparent:true,opacity:.9}),0,.018,0);ring.rotation.x=-Math.PI/2;ring.visible=false;ring.castShadow=false;
 const proxy=mesh(root,new T.CapsuleGeometry(.3,1.25,4,8),new T.MeshBasicMaterial({visible:false}),0,.94,0);proxy.castShadow=false;proxy.userData.crew=crew?index:null;if(crew)hits.push(proxy);
 const p={root,name,ring,rig,target:null,phase:rand()*6.28,crew,index,patrolTime:3+rand()*5};people.push(p);return p;
}
person('Switch',-2,3,0);person('Jax',0,4,1);person('Mina',2,3,2);
for(let i=0;i<7;i++)person('Pedestrian '+i,-15+rand()*30,-10+rand()*20,i+3,false);
let squadOpen=false;
function setSquad(open){squadOpen=open;$('crew').hidden=!open;$('squad').setAttribute('aria-expanded',String(open));$('squad').textContent=open?'Hide squad':'Squad controls';choose(selected);}
function choose(i){if(combat?.active()&&combat.snapshot().units[i].hp<=0)return;selected=i;if(inspecting)focusCrew();for(const p of people)p.ring.visible=squadOpen&&p.crew&&p.index===i;for(const b of $('crew').children)b.setAttribute('aria-pressed',String(Number(b.dataset.index)===i));$('selection').textContent=squadOpen?crewNames[i]:'Boss operations';$('status').textContent=squadOpen?'Selected '+crewNames[i]+'. Tap the street to move.':'You are in command. Visit headquarters to manage your operation.';combat?.render();if(interior?.active())$('status').textContent='Inside headquarters. Choose a station.';}
crewNames.forEach((name,i)=>{const b=document.createElement('button');b.textContent=name;b.dataset.index=i;b.onclick=()=>choose(i);$('crew').append(b);});choose(0);
const marker=mesh(scene,new T.RingGeometry(.48,.56,32),new T.MeshBasicMaterial({color:0x90e2b6,side:T.DoubleSide,transparent:true,opacity:.9}),0,.025,0);marker.rotation.x=-Math.PI/2;marker.visible=false;marker.castShadow=false;
const ray=new T.Raycaster(),pointer=new T.Vector2(),plane=new T.Plane(new T.Vector3(0,1,0),0);
let start=null,activePointers=new Set();
renderer.domElement.addEventListener('pointerdown',e=>{activePointers.add(e.pointerId);start=activePointers.size===1?{x:e.clientX,y:e.clientY,id:e.pointerId}:null;});
renderer.domElement.addEventListener('pointercancel',e=>{activePointers.delete(e.pointerId);start=null;});
renderer.domElement.addEventListener('pointerup',e=>{activePointers.delete(e.pointerId);if(!start||start.id!==e.pointerId||Math.hypot(e.clientX-start.x,e.clientY-start.y)>9){start=null;return;}start=null;if(interior?.active())return;const box=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-box.left)/box.width*2-1,-(e.clientY-box.top)/box.height*2+1);ray.setFromCamera(pointer,camera);const hit=ray.intersectObjects(hits,false)[0];if(hit&&squadOpen){choose(hit.object.userData.crew);return;}const v=new T.Vector3();if(!inspecting&&ray.ray.intersectPlane(plane,v)&&Math.abs(v.x)<=17&&Math.abs(v.z)<=12){if(combat?.active()){combat.move(v.x,v.z);return;}if(!squadOpen)return;people[selected].target=streetTarget(v.x,v.z);marker.position.set(v.x,.025,v.z);marker.visible=true;$('status').textContent=crewNames[selected]+' is moving.';}});
const atmosphere=createAtmosphere(scene,road,waterMat);
let night=false,high=true,wet=false;
function sky(){scene.background.setHex(night?(wet?0x101b26:0x111e32):(wet?0x68787d:0x7d9296));scene.fog.color.copy(scene.background);scene.fog.density=wet?.016:.009;hemi.intensity=night?.65:wet?1.3:1.8;sun.intensity=night?.45:wet?1.4:3.2;}
$('weather').onclick=()=>{wet=!wet;atmosphere.setWeather(wet);sky();$('weather').textContent=wet?'Clear':'Rain';$('weather').setAttribute('aria-pressed',String(wet));};
$('night').onclick=()=>{night=!night;atmosphere.setNight(night);sky();sun.color.setHex(night?0x8aaedb:0xffd5a3);lit.emissiveIntensity=night?2.5:.2;for(const l of lamps)l.intensity=night?65:0;$('night').textContent=night?'Day':'Night';};
$('quality').onclick=()=>{high=!high;atmosphere.setQuality(high);renderer.setPixelRatio(Math.min(devicePixelRatio,high?1.5:1));renderer.shadowMap.enabled=high;scene.traverse(o=>{if(o.isMesh&&o.material)o.material.needsUpdate=true;});$('quality').textContent=high?'High':'Low';resize();};
$('rotate').onclick=()=>{const d=camera.position.clone().sub(controls.target);d.applyAxisAngle(new T.Vector3(0,1,0),Math.PI/4);camera.position.copy(controls.target).add(d);controls.update();};
function zoom(f){const d=camera.position.clone().sub(controls.target);d.setLength(T.MathUtils.clamp(d.length()*f,controls.minDistance,controls.maxDistance));camera.position.copy(controls.target).add(d);controls.update();}
$('zoomIn').onclick=()=>zoom(.8);$('zoomOut').onclick=()=>zoom(1.25);
function focusCrew(){
 const p=people[selected];focusTarget.copy(p.root.position).add(new T.Vector3(0,1,0));
 controls.target.copy(focusTarget);const angle=p.root.rotation.y;
 camera.position.copy(focusTarget).add(new T.Vector3(Math.sin(angle)*3.8+Math.cos(angle)*.7,1.15,Math.cos(angle)*3.8-Math.sin(angle)*.7));
 controls.update();
}
function setInspect(value){
 inspecting=value;controls.minDistance=value?2.4:14;controls.maxDistance=value?12:98;controls.minPolarAngle=value?.18:.28;controls.enablePan=!value;
 $('inspect').textContent=value?'District view':'Inspect crew';$('inspect').setAttribute('aria-pressed',String(value));
 if(value){focusCrew();}else{camera.position.set(48,44,54);controls.target.set(0,0,-4);controls.update();}
}
$('inspect').onclick=()=>{if(!combat?.active())setInspect(!inspecting);};
$('reset').onclick=()=>interior?.active()?interior.reset():setInspect(false);
combat=createCombatView({scene,people,select:choose,selected:()=>selected,status:message=>{$('status').textContent=message;},resetCamera:()=>{setInspect(false);marker.visible=false;}});
const campaign=createCampaignView({canAct:()=>!!interior?.active()&&!combat.active()});
interior=createInterior({scene,camera,controls,people,status:message=>{$('status').textContent=message;},selected:()=>selected,resetCamera:()=>{setInspect(false);marker.visible=false;},canEnter:()=>!combat.active(),onStation:id=>campaign.open(id),onExit:()=>campaign.close()});
$('squad').onclick=()=>{if(!combat.active())setSquad(!squadOpen);};
$('combat').addEventListener('click',()=>setSquad(combat.active()));
const openHQ=()=>{if(!combat.active()&&!interior.active())$('interior').click();};
$('hq-pin').onclick=openHQ;
const objectives=createObjectives({campaign,interior,combat,openHQ});
$('settings-toggle').onclick=()=>{const panel=$('view-settings');panel.hidden=!panel.hidden;$('settings-toggle').setAttribute('aria-expanded',String(!panel.hidden));};
const hqAnchor=new T.Vector3(-25,7.8,-4),projected=new T.Vector3();
function updatePin(){
 const pin=$('hq-pin');if(combat.active()||interior.active()||inspecting){pin.hidden=true;return;}
 projected.copy(hqAnchor).project(camera);const x=(projected.x+1)*renderer.domElement.clientWidth/2,y=(1-projected.y)*renderer.domElement.clientHeight/2;
 pin.hidden=projected.z>1||projected.z< -1||x<95||x>renderer.domElement.clientWidth-95||y<100||y>renderer.domElement.clientHeight-100;
 if(!pin.hidden){pin.style.left=x+'px';pin.style.top=y+'px';}
}
const guide=createGuide({enterHQ:()=>{if(!combat.active()&&!interior.active())$('interior').click();}});
setSquad(false);
function resize(){const w=$('viewport').clientWidth,h=$('viewport').clientHeight;renderer.setSize(w,h);camera.aspect=w/Math.max(h,1);camera.updateProjectionMatrix();}
window.addEventListener('resize',resize);resize();
let last=performance.now(),frames=0,elapsed=0;
renderer.setAnimationLoop(now=>{const wallDt=Math.max(0,(now-last)/1000);const dt=Math.min(.05,wallDt);last=now;
 for(const p of people){if(combat.active()||interior.active()){poseCharacter(p.rig,p.phase,false,dt,now/1000);continue;}if(!p.crew){p.patrolTime-=dt;if(p.patrolTime<=0&&!p.target){p.target=streetTarget(rand()*30-15,rand()*20-10);p.patrolTime=7+rand()*8;}}
 if(p.target){const dx=p.target.x-p.root.position.x,dz=p.target.z-p.root.position.z;p.root.rotation.y=Math.atan2(dx,dz);const next=stepToward(p.root.position,p.target,dt*2.2);p.root.position.x=next.x;p.root.position.z=next.z;p.phase+=dt*10;poseCharacter(p.rig,p.phase,true,dt,now/1000);if(next.done){p.target=null;if(p.crew&&p.index===selected){marker.visible=false;$('status').textContent=p.name+' arrived.';}}}
 else{poseCharacter(p.rig,p.phase,false,dt,now/1000);}}
 if(inspecting){const next=people[selected].root.position.clone().add(new T.Vector3(0,1,0));const delta=next.clone().sub(focusTarget);camera.position.add(delta);controls.target.add(delta);focusTarget.copy(next);}
 traffic.update(dt,!combat.active()&&!interior.active());combat.update(dt);atmosphere.update(dt);controls.update();objectives.refresh();updatePin();waterMat.map.offset.x=(now*.000008)%1;renderer.render(scene,camera);frames++;elapsed+=wallDt;if(elapsed>=1){$('metrics').textContent=Math.round(frames/elapsed)+' FPS · '+renderer.info.render.calls+' draws';frames=0;elapsed=0;}
});
window.__hollowDocks={crewPosition:i=>({x:people[i].root.position.x,z:people[i].root.position.z}),screenPoint:(x,z)=>{const p=new T.Vector3(x,0,z).project(camera);const b=renderer.domElement.getBoundingClientRect();return {x:b.left+(p.x+1)*b.width/2,y:b.top+(1-p.y)*b.height/2};},modelState:()=>({...modelStatus}),streetState:()=>({...streetDetails}),artState:()=>({...pbrStatus}),guideState:()=>({open:guide.open(),squadOpen}),campaignState:campaign.snapshot,trafficState:traffic.snapshot,interiorState:interior.snapshot,combatState:combat.snapshot,weatherState:atmosphere.state,inspectState:()=>({inspecting,selected,distance:camera.position.distanceTo(controls.target)}),crewProfile:i=>({...people[i].rig.profile}),sceneReady:true};
