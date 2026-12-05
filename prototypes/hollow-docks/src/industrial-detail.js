import * as T from 'three';
// Build a reusable instanced architectural kit. All dimensions are local metres.
const unitBox=new T.BoxGeometry(1,1,1),unitTube=new T.CylinderGeometry(.5,.5,1,10);
const materials={
 steel:new T.MeshStandardMaterial({color:0x566061,metalness:.55,roughness:.58}),
 iron:new T.MeshStandardMaterial({color:0x353b3b,metalness:.38,roughness:.82}),
 stone:new T.MeshStandardMaterial({color:0x939088,roughness:.95}),
 paint:new T.MeshStandardMaterial({color:0x998052,metalness:.20,roughness:.78}),
 glass:new T.MeshStandardMaterial({color:0x354c56,metalness:.2,roughness:.28}),
 rust:new T.MeshStandardMaterial({color:0x745343,metalness:.28,roughness:.89}),
};
const stats={buildings:0,cranes:0,containers:0,instances:0,batches:0};
export const industrialStats=()=>({...stats});
function kit(parent){
 const groups=new Map();
 function add(key,shape,pos,scale,q=new T.Quaternion()){
  const k=key+'/'+shape;if(!groups.has(k))groups.set(k,[]);
  groups.get(k).push({pos,scale,q});
 }
 function box(key,x,y,z,w,h,d,rx=0,ry=0,rz=0){add(key,'box',new T.Vector3(x,y,z),new T.Vector3(w,h,d),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)));}
 function beam(key,a,b,w,d=w,round=false){
  const aa=new T.Vector3(...a),bb=new T.Vector3(...b),delta=bb.clone().sub(aa);
  add(key,round?'tube':'box',aa.add(bb).multiplyScalar(.5),new T.Vector3(w,delta.length(),d),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize()));
 }
 function finish(){
  const dummy=new T.Object3D();
  for(const [k,items] of groups){
   const [mat,shape]=k.split('/'),mesh=new T.InstancedMesh(shape==='tube'?unitTube:unitBox,materials[mat],items.length);
   items.forEach((item,i)=>{dummy.position.copy(item.pos);dummy.scale.copy(item.scale);dummy.quaternion.copy(item.q);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);});
   mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);stats.instances+=items.length;stats.batches++;
  }
 }
 return {box,beam,finish};
}
export function detailWarehouse(parent,w,d,h,rise,label){
 const {box,beam,finish}=kit(parent);
 // Foundation course, continuous belt course and framing on all facades.
 for(const side of [-1,1]){
  const z=side*(d/2+.075),x=side*(w/2+.075);
  box('stone',0,.23,z,w,.42,.18);box('stone',x,.23,0,.18,.42,d);
  box('stone',0,h*.48,z,w,.14,.19);box('stone',x,h*.48,0,.19,.14,d);
  for(let xx=-w/2+.35;xx<w/2;xx+=2.8){box('stone',xx,h-.2,z,.28,.36,.22);}
  for(let zz=-d/2+.8;zz<d/2-.45;zz+=3){
   box('stone',x,h*.68,zz,.20,1.28,1.94);box('glass',side*(w/2+.19),h*.68,zz,.08,1.02,1.64);
   for(const dz of [-.54,0,.54])box('iron',side*(w/2+.24),h*.68,zz+dz,.05,1.08,.055);
   box('iron',side*(w/2+.24),h*.68,zz,.05,.06,1.64);
   box('stone',side*(w/2+.21),h*.68-.60,zz,.30,.14,2.0);
  }
 }
 // Personnel entrance, steps, lintel and overhead awning beside loading bay.
 const doorX=w/2-1.3,front=d/2;
 box('stone',doorX,1.16,front+.12,1.25,2.32,.2);
 box('iron',doorX,1.10,front+.24,.96,2.15,.10);box('glass',doorX,1.75,front+.31,.67,.35,.035);
 box('steel',doorX+.33,1.04,front+.34,.12,.045,.045);
 box('stone',doorX,.08,front+.56,1.4,.16,.8);box('stone',doorX,.17,front+.35,1.3,.15,.55);
 box('steel',doorX,2.35,front+.40,1.5,.12,.80);
 for(const dx of [-.58,.58])beam('iron',[doorX+dx,2.03,front+.10],[doorX+dx,2.31,front+.73],.055);
 // Downpipes and roof hardware set above roof rather than intersecting the slope.
 for(const x of [-w/2+.3,w/2-.3]){beam('steel',[x,.2,front+.25],[x,h-.10,front+.25],.10,.10,true);beam('steel',[x,.2,front+.25],[x,.13,front+.48],.10,.10,true);}
 const roofY=h+rise;
 for(const x of [-w*.25,w*.25]){
  box('iron',x,roofY+.11,0,1.05,.22,1.4);
  box('steel',x,roofY+.34,0,.88,.34,1.15);
  for(let i=0;i<6;i++)box('iron',x-.37+i*.148,roofY+.525,0,.045,.035,.98);
 }
 if(label==='CUSTOMS'||label==='PORT AUTHORITY'){
  // Raised observation lantern lends these smaller buildings a distinct silhouette.
  box('stone',0,roofY+.42,0,2.75,.84,1.65);
  box('glass',0,roofY+1.12,0,2.45,.62,1.45);
  for(const x of [-1.1,0,1.1])for(const z of [-.72,.72])box('iron',x,roofY+1.12,z,.06,.72,.06);
  box('steel',0,roofY+1.49,0,2.85,.13,1.8);
 }else{
  beam('steel',[w*.33,roofY,0],[w*.33,roofY+1.15,0],.33,.33,true);
  box('iron',w*.33,roofY+1.18,0,.51,.12,.51);
 }
 finish();stats.buildings++;
}
export function detailContainer(parent){
 const {box,beam,finish}=kit(parent);
 for(const x of [-2.9,2.9])for(const z of [-1.21,1.21]){
  box('steel',x,1.25,z,.13,2.48,.13);
  for(const y of [.10,2.40])box('iron',x,y,z,.22,.18,.20);
 }
 for(const z of [-1.24,1.24])for(const y of [.13,2.39])box('steel',0,y,z,5.75,.10,.095);
 // Hinge and locking-rod assemblies on end doors.
 for(const z of [-.82,.82]){
  beam('steel',[3.04,.20,z],[3.04,2.31,z],.065,.065,true);
  box('steel',3.085,.85,z*.8,.09,.065,.32);
  for(const y of [.30,2.19])box('iron',3.07,y,z,.13,.13,.23);
 }
 box('iron',3.04,1.20,0,.06,2.24,.045);
 box('stone',-1.96,1.98,1.265,.85,.25,.035);
 finish();stats.containers++;
}
export function buildGantry(parent){
 const {box,beam,finish}=kit(parent);
 const legs=[[-2.35,0,-1.45],[2.35,0,-1.45],[-2.35,0,1.45],[2.35,0,1.45]];
 for(const [x,_,z] of legs){
  box('iron',x,.20,z,1,.40,.85);
  for(const dx of [-.16,.16])for(const dz of [-.14,.14])beam('paint',[x+dx,.4,z+dz],[x+dx,9.5,z+dz],.13);
  for(let y=.6;y<9.3;y+=1.45){
   box('steel',x,y,z,.52,.12,.45);
   beam('paint',[x-.23,y,z],[x+.23,y+1.35,z],.10);
   beam('paint',[x,y,z-.21],[x,y+1.35,z+.21],.10);
  }
 }
 for(const z of [-1.45,1.45])for(const y of [8.2,9.6])beam('paint',[-2.6,y,z],[2.6,y,z],.24);
 for(const x of [-2.35,2.35])for(const y of [8.2,9.6])beam('paint',[x,y,-1.65],[x,y,1.65],.22);
 for(const side of [-1,1]){
  const x=side*.36;
  beam('paint',[x,9.8,1.6],[x,9.8,-8.8],.17);
  beam('paint',[x,10.8,1.6],[x,10.8,-8.8],.17);
  for(let z=1.6;z> -8;z-=1.3)beam('paint',[x,9.8,z],[x,10.8,z-1.3],.12);
 }
 for(let z=1.6;z>-8.8;z-=1.3)beam('steel',[-.36,10.8,z],[.36,10.8,z],.12);
 box('iron',0,9.53,-5.6,1.05,.38,.95);box('steel',0,9.72,1.7,1.35,.25,1.5);
 box('glass',0,9.16,1.7,1.05,.86,1.2);box('paint',0,9.65,1.7,1.28,.12,1.4);
 for(const x of [-.30,.30])beam('iron',[x,9.40,-5.6],[x,4.8,-5.6],.045,.045,true);
 box('steel',0,4.78,-5.6,1.2,.18,.45);
 for(const x of [-.48,.48])beam('iron',[x,4.75,-5.6],[x,4.37,-5.6],.09);
 // Stair/ladder and guard rails, purely decorative.
 for(const x of [-2.60,-2.18])beam('steel',[x,.5,1.83],[x,8.2,1.83],.06,.06,true);
 for(let y=.7;y<8.2;y+=.32)beam('steel',[-2.6,y,1.83],[-2.18,y,1.83],.045,.045,true);
 finish();stats.cranes++;
}
