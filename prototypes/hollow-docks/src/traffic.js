import * as T from 'three';
import {ROAD,wrapRoad} from './road-layout.js';
// Ambient vehicles use the two curb lanes, outside the crew movement corridor.
export function createTraffic({scene,makeVehicle}){
 const root=new T.Group();scene.add(root);
 const cars=[
  {x:-29,z:ROAD.lanes[1],dir:1,speed:3.1,color:0x3d5363},
  {x:4,z:ROAD.lanes[1],dir:1,speed:3.1,color:0x77594a},
  {x:29,z:ROAD.lanes[0],dir:-1,speed:2.7,color:0x58665c},
  {x:-4,z:ROAD.lanes[0],dir:-1,speed:2.7,color:0x605b54}
 ].map((c,i)=>{const o=makeVehicle(c.x,c.z,c.color,false,i%2?'minivan90':'sedan90');root.attach(o);o.rotation.y=c.dir*Math.PI/2;return {...c,o};});
 // Route interval is outside the central playable area. Cars recycle at the ends.
 let running=true;
 function update(dt,active){
  running=!!active;root.visible=running;
  if(!running)return;
  for(const c of cars){c.x=wrapRoad(c.x+c.dir*c.speed*dt);c.o.position.x=c.x;}
 }
 return {update,cars:()=>cars,snapshot:()=>({running,vehicles:cars.map(c=>({x:c.x,z:c.z,dir:c.dir}))})};
}
