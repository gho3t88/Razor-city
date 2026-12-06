import * as T from 'three';
import {VISIT_BAYS} from './city-traffic.js';
import {ROAD,clearanceIssues,overlap,laneSweep,circularGap} from './road-layout.js';
// Actual loaded mesh bounds, including every instance in a batch, not just prop origins.
// Calculated on demand after asset loading, not every rendered frame.
export function footprints(root,name,maxHeight=ROAD.vehicleHeight){
 root.updateWorldMatrix(true,true);
 const results=[],m=new T.Matrix4(),combined=new T.Matrix4(),box=new T.Box3();
 function collect(o,world){
  if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
  box.copy(o.geometry.boundingBox).applyMatrix4(world);
  if(box.max.y<=.25||box.min.y>=maxHeight)return;
  results.push({name,minX:box.min.x,maxX:box.max.x,minZ:box.min.z,maxZ:box.max.z});
 }
 root.traverseVisible(o=>{
  if(!o.isMesh)return;
  if(o.isInstancedMesh){for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);combined.multiplyMatrices(o.matrixWorld,m);collect(o,combined);}}
  else collect(o,o.matrixWorld);
 });
 return results;
}
export function checkRoad(obstacles,traffic){
 const geometry=obstacles.flatMap(({root,name})=>footprints(root,name));
 const issues=clearanceIssues(geometry);
 for(const bay of VISIT_BAYS){const path={minX:bay.x-5-ROAD.maxLength/2,maxX:bay.x+5+ROAD.maxLength/2,minZ:ROAD.lanes[1]-ROAD.maxWidth/2,maxZ:bay.z+ROAD.maxWidth/2};for(const f of geometry)if(overlap(path,f))issues.push({name:f.name,bay:bay.x});}
 const cars=traffic.map(c=>{
  const b=footprints(c.o,'moving vehicle');
  const minX=Math.min(...b.map(f=>f.minX)),maxX=Math.max(...b.map(f=>f.maxX)),minZ=Math.min(...b.map(f=>f.minZ)),maxZ=Math.max(...b.map(f=>f.maxZ));
  return {x:c.x,z:c.z,width:maxZ-minZ,length:maxX-minX,offset:(minZ+maxZ)/2-c.z};
 });
 for(const c of cars){
  if(c.width>ROAD.maxWidth+.01||c.length>ROAD.maxLength+.01||Math.abs(c.offset)>.05)issues.push({name:'vehicle dimensions',lane:c.z,width:c.width,length:c.length,offset:c.offset});
 }
 for(let i=0;i<cars.length;i++)for(let j=i+1;j<cars.length;j++)if(cars[i].z===cars[j].z&&circularGap(cars[i].x,cars[j].x)<ROAD.maxLength+ROAD.clearance)issues.push({name:'vehicle spacing',lane:cars[i].z});
 return {checked:geometry.length,vehicles:cars,issues};
}
