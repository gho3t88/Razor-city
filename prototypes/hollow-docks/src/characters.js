import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

const profiles=[
 {name:'Switch',height:1.73,width:.94,skin:0x9e7055,coat:0x24252b,shirt:0x702d39,pants:0x303039,hair:0x201c1b,style:'braids'},
 {name:'Jax',height:1.88,width:1.19,skin:0x805740,coat:0x414b3d,shirt:0x292f2b,pants:0x2c3331,hair:0x211c19,style:'crop'},
 {name:'Mina',height:1.69,width:.91,skin:0xb88a70,coat:0x4b545e,shirt:0xb4a69a,pants:0x2c3039,hair:0x35251e,style:'bob'},
 {name:'Civilian',height:1.76,width:1,skin:0xa37c62,coat:0x696357,shirt:0x454e51,pants:0x30343b,hair:0x282420,style:'crop'}
];
export const characterProfiles=profiles.map(p=>({...p}));
const mats=new Map(),geo=new Map();
function material(color,roughness=.88,metalness=0){const key=[color,roughness,metalness].join(':');if(!mats.has(key))mats.set(key,new T.MeshStandardMaterial({color,roughness,metalness}));return mats.get(key);}
function geometry(key,make){if(!geo.has(key))geo.set(key,make());return geo.get(key);}
const sphere=geometry('sphere',()=>new T.SphereGeometry(1,20,14));
const box=geometry('box',()=>new RoundedBoxGeometry(1,1,1,2,.10));
function part(parent,g,m,x,y,z,sx=1,sy=1,sz=1){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
function oval(p,m,x,y,z,a,b,c){return part(p,sphere,m,x,y,z,a,b,c);}
function block(p,m,x,y,z,a,b,c){return part(p,box,m,x,y,z,a,b,c);}
function joint(p,x,y,z){const g=new T.Group();g.position.set(x,y,z);p.add(g);return g;}
function taper(p,m,x,y,z,top,bottom,length,depth=1){const g=geometry('cyl'+[top,bottom,length].join(':'),()=>new T.LatheGeometry([[0,-.5],[bottom*.90,-.5],[bottom,-.45],[bottom*.94,-.29],[(bottom+top)*.52,-.08],[top*.96,.19],[top,.40],[top*.87,.50],[0,.50]].map(([r,y])=>new T.Vector2(r,y*length)),18));return part(p,g,m,x,y,z,1,1,depth);}
// Loft a rounded torso from rings; no visible sphere/cylinder joins on the jacket.
function torsoGeometry(){return geometry('torso',()=>{const rings=[[0,.115,.083],[.08,.145,.088],[.23,.155,.095],[.38,.195,.102],[.48,.185,.087],[.53,.095,.06]];const vertices=[],indices=[],n=24;for(const [y,w,d] of rings)for(let i=0;i<n;i++){const a=i*2*Math.PI/n;vertices.push(Math.cos(a)*w,y,Math.sin(a)*d);}for(let r=0;r<rings.length-1;r++)for(let i=0;i<n;i++){const a=r*n+i,b=r*n+(i+1)%n,c=b+n,d=a+n;indices.push(a,d,b,b,d,c);}for(let i=1;i<n-1;i++){indices.push(0,i,i+1);const a=(rings.length-1)*n;indices.push(a,a+i+1,a+i);}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(indices);g.computeVertexNormals();return g;});}
export function createCharacter(root,index,crew=true){
 const profile=profiles[crew?index:3];const body=joint(root,0,0,0);body.scale.set(profile.width*profile.height/1.8,profile.height/1.8,profile.width*profile.height/1.8);
 const skin=material(profile.skin,.68),coat=material(profile.coat),shirt=material(profile.shirt),pants=material(profile.pants),hair=material(profile.hair),boot=material(0x222427,.73),sole=material(0x17191a),zip=material(0x9d9c93,.42,.65),eye=material(0x2c2421),white=material(0xc7bdb0),lip=material(0x86554c);
 const pelvis=joint(body,0,.91,0);oval(pelvis,pants,0,.005,0,.153,.114,.097);
 const upper=joint(body,0,.94,0);part(upper,torsoGeometry(),coat,0,0,0);
 block(upper,shirt,0,.29,.099,.10,.37,.018);
 block(upper,zip,0,.20,.115,.009,.31,.008);
 for(const side of [-1,1]){
  const lapel=block(upper,coat,side*.06,.408,.097,.075,.17,.018);lapel.rotation.z=side*.30;
  block(upper,coat,side*.10,.135,.092,.075,.065,.021);
  block(upper,zip,side*.10,.164,.108,.061,.006,.005);
 }
 block(upper,boot,0,.03,.097,.26,.041,.015);block(upper,zip,0,.03,.111,.055,.034,.015);
 taper(upper,skin,0,.56,0,.058,.067,.12,.95);
 const head=joint(upper,0,.67,0);
 oval(head,skin,0,0,0,.099,.132,.092);oval(head,skin,0,-.055,.013,.083,.071,.077);for(const side of [-1,1])oval(head,skin,side*.049,-.022,.054,.047,.049,.038);
 for(const side of [-1,1]){
  oval(head,skin,side*.103,-.012,-.004,.021,.039,.022);
  if(crew){oval(head,white,side*.042,.015,.084,.026,.010,.010);oval(head,eye,side*.042,.015,.093,.010,.010,.004);const brow=block(head,hair,side*.042,.037,.087,.047,.008,.008);brow.rotation.z=side*.09;}
 }
 oval(head,skin,0,-.017,.093,.020,.035,.030);
 if(crew)oval(head,lip,0,-.059,.083,.036,.007,.010);
 oval(head,hair,0,.065,-.017,.108,.080,.094);
 if(profile.style==='braids'){
   for(const side of [-1,1])for(let i=0;i<3;i++){const braid=joint(head,side*(.081+i*.009),.045,-.038-i*.023);braid.rotation.z=side*.13;for(let j=0;j<6;j++)oval(braid,hair,0,-j*.033,0,.017,.025,.018);oval(braid,shirt,0,-.19,0,.019,.012,.019);}
   block(upper,shirt,-.135,.345,.076,.067,.027,.016);
 }else if(profile.style==='bob'){
   for(const side of [-1,1])oval(head,hair,side*.087,-.019,-.028,.038,.115,.073);
   oval(head,hair,0,-.043,-.062,.095,.107,.049);
   for(const side of [-1,1])oval(head,zip,side*.106,-.036,.012,.011,.016,.011);
 }else if(crew){
   oval(head,hair,0,.086,-.003,.096,.044,.090);
   oval(head,material(0x392a23),0,-.079,.038,.073,.043,.059);
   for(const side of [-1,1]){block(upper,shirt,side*.097,.29,.105,.095,.14,.035);block(upper,coat,side*.097,.365,.119,.10,.032,.022);}
 }
 const legs=[],knees=[],ankles=[],arms=[],elbows=[];
 for(const side of [-1,1]){
  const hip=joint(body,side*.082,.91,0);legs.push(hip);
  taper(hip,pants,0,-.18,0,.079,.059,.37,1.05);oval(hip,pants,0,-.025,0,.081,.095,.082);
  const knee=joint(hip,0,-.37,0);knees.push(knee);
  oval(knee,pants,0,0,0,.060,.063,.059);taper(knee,pants,0,-.157,0,.060,.047,.32,.98);
  const ankle=joint(knee,0,-.32,0);ankles.push(ankle);
  oval(ankle,boot,0,-.075,.045,.068,.086,.127);block(ankle,sole,0,-.145,.045,.135,.035,.238);
  const shoulder=joint(upper,side*.19,.44,0);shoulder.rotation.z=side*.10;arms.push(shoulder);
  oval(shoulder,coat,0,-.04,0,.083,.103,.077);taper(shoulder,coat,0,-.145,0,.076,.055,.28);
  const elbow=joint(shoulder,0,-.28,0);elbows.push(elbow);oval(elbow,coat,0,0,0,.056,.059,.057);
  taper(elbow,coat,0,-.105,0,.056,.043,.22);taper(elbow,shirt,0,-.205,0,.045,.044,.046);
  oval(elbow,skin,0,-.257,.007,.041,.061,.025);oval(elbow,skin,-side*.035,-.25,.026,.020,.036,.019);
 }
 // Civilians use the same articulated rig with less facial detail.
 return {body,upper,head,legs,knees,ankles,arms,elbows,profile};
}
export function poseCharacter(rig,phase,moving,dt,clock,speed=1){
 const mix=1-Math.exp(-12*dt);const blend=(a,b)=>a+(b-a)*mix;
 for(let i=0;i<2;i++){
  const wave=Math.sin(phase+i*Math.PI);const bend=Math.max(0,-wave);
  rig.legs[i].rotation.x=blend(rig.legs[i].rotation.x,moving?wave*.51:0);
  rig.knees[i].rotation.x=blend(rig.knees[i].rotation.x,moving?bend*.68:0);
  rig.ankles[i].rotation.x=blend(rig.ankles[i].rotation.x,moving?-bend*.20:0);
  rig.arms[i].rotation.x=blend(rig.arms[i].rotation.x,moving?-wave*.33:0);
  rig.elbows[i].rotation.x=blend(rig.elbows[i].rotation.x,moving?-.18-Math.max(0,wave)*.22:-.09);
 }
 rig.body.position.y=blend(rig.body.position.y,moving?Math.abs(Math.sin(phase))*.028:Math.sin(clock*2)*.004);
 rig.upper.rotation.y=blend(rig.upper.rotation.y,moving?Math.sin(phase)*.07:Math.sin(clock*.7)*.015);
 rig.upper.rotation.x=blend(rig.upper.rotation.x,moving?-.025*speed:0);
 rig.head.rotation.y=blend(rig.head.rotation.y,moving?-Math.sin(phase)*.035:Math.sin(clock*.53)*.07);
}
