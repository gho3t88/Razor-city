import * as T from 'three';
import {createCityTraffic} from './city-traffic.js';
export function createTraffic({scene,makeVehicle}){
 const root=new T.Group();scene.add(root);
 const sim=createCityTraffic(),colors=[0x3d5363,0x77594a,0x58665c,0x605b54];
 const cars=sim.cars.map((c,i)=>{const o=makeVehicle(c.x,c.z,colors[i],false,i%2?'minivan90':'sedan90');root.attach(o);o.rotation.y=c.dir*Math.PI/2;return Object.assign(c,{o});});
 let running=true;
 function update(dt,active){running=!!active;root.visible=running;if(!running)return;sim.update(dt);for(const c of cars){c.o.position.x=c.x;c.o.position.z=c.z;}}
 return {update,cars:()=>cars,snapshot:()=>({running,...sim.snapshot()})};
}
