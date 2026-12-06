import * as T from 'three';
import {ROAD} from './road-layout.js';
export function createStreetDetails(scene){
 const root=new T.Group();root.name='Industrial streetscape';scene.add(root);
 const dummy=new T.Object3D(), batches=new Map();
 const materials={iron:new T.MeshStandardMaterial({color:0x444b4a,metalness:.45,roughness:.67}),stone:new T.MeshStandardMaterial({color:0x929089,roughness:.94}),paint:new T.MeshStandardMaterial({color:0xbdb9a5,roughness:.85}),yellow:new T.MeshStandardMaterial({color:0xc2a34c,roughness:.84}),wood:new T.MeshStandardMaterial({color:0x68503a,roughness:.93}),rust:new T.MeshStandardMaterial({color:0x74574a,roughness:.8}),green:new T.MeshStandardMaterial({color:0x414b35,roughness:1})};
 const geometries={box:new T.BoxGeometry(1,1,1),round:new T.CylinderGeometry(.5,.5,1,12),sphere:new T.IcosahedronGeometry(.5,1)};
 function add(mat,shape,x,y,z,w,h,d,ry=0){const key=mat+'/'+shape;if(!batches.has(key))batches.set(key,[]);batches.get(key).push([x,y,z,w,h,d,ry]);}
 // Street markings, outside the encounter rules: visual only.
 for(const z of [ROAD.lanes[0]+1.65,ROAD.lanes[1]-1.65])for(let x=-34;x<=34;x+=4.7)add('paint','box',x,.021,z,2.1,.009,.075);
 for(const x of [-15.9,15.9])for(let z=-11.4;z<=11.4;z+=.82)add('paint','box',x,.023,z,.72,.009,.30);
 // Concrete bollards, benches, waste bins, signposts, planter boxes.
 for(const side of [-1,1]){
  const z=side*15.8;
  for(let x=-30;x<=30;x+=5){add('iron','round',x,.66,z,.14,.94,.14);add('yellow','round',x,1.04,z,.16,.12,.16);}
  for(const x of [-14,14]){
   add('stone','box',x,.40,z,1.7,.62,.65);add('green','box',x,.72,z,1.55,.13,.54);
   for(let j=0;j<4;j++)add('green','sphere',x-.53+j*.36,.95,z,.55,.52,.6,j*.8);
   const bx=x+2.8;
   for(const dx of [-.56,.56])add('iron','box',bx+dx,.44,z,.09,.54,.40);
   for(let j=0;j<3;j++){add('wood','box',bx,.75,z-.20+j*.17,1.5,.075,.14);add('wood','box',bx,1.0+j*.12,z-.29,1.5,.085,.06);}
   add('iron','round',x-2.3,.61,z,.46,.84,.46);add('rust','round',x-2.3,1.05,z,.50,.08,.50);
  }
  for(const x of [-18,18]){add('iron','round',x,1.22,z,.065,2.05,.065);add('paint','box',x,2.18,z,.48,.52,.08);add('iron','box',x,2.18,z+.05,.35,.06,.025);}
 }
 // Loading-yard chain mesh suggestion: thin crossing metal members, no collision.
 for(const z of [-19.9,21.5])for(const start of [-36,24]){
  for(let i=0;i<5;i++){const x=start+i*2.4;add('iron','round',x,1.10,z,.10,2.2,.10);if(i<4){add('iron','box',x+1.2,2.03,z,2.4,.06,.06);add('iron','box',x+1.2,.32,z,2.4,.06,.06);for(let j=1;j<8;j++)add('iron','box',x+j*.30,1.16,z,.024,1.7,.024);}}
 }
 let instances=0;
 for(const [key,items] of batches){const [mat,shape]=key.split('/');const mesh=new T.InstancedMesh(geometries[shape],materials[mat],items.length);for(let i=0;i<items.length;i++){const [x,y,z,w,h,d,ry]=items[i];dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(0,ry,0);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);}mesh.instanceMatrix.needsUpdate=true;mesh.castShadow=mat!=='paint';mesh.receiveShadow=true;root.add(mesh);instances+=items.length;}
 return {count:instances,batches:batches.size};
}
