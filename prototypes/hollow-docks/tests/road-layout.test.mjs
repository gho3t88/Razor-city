import test from 'node:test';
import assert from 'node:assert/strict';
import {ROAD,lampSlots,parkingSlots,wrapRoad,laneSweep,overlap,clearanceIssues,circularGap} from '../src/road-layout.js';
const footprint=(name,x,z,width,length)=>({name,minX:x-length/2,maxX:x+length/2,minZ:z-width/2,maxZ:z+width/2});
test('entire swept lane maintains lamp and parked car clearance',()=>{
 const objects=[...lampSlots.map(({x,z})=>footprint('lamp',x,z,.8,.8)),...parkingSlots.map(({x,z})=>footprint('parked car',x,z,ROAD.maxWidth,ROAD.maxLength))];
 assert.deepEqual(clearanceIssues(objects),[]);
});
test('the original curb lane and lamp overlap is detected',()=>{
 assert.equal(overlap(laneSweep(12.65),footprint('old lamp',0,13.6,.3,.3)),true);
 assert.deepEqual(clearanceIssues([footprint('misplaced lamp',0,10.5,.4,.4)]),[{name:'misplaced lamp',lane:10.5}]);
});
test('wrap preserves spacing and overshoot in both directions',()=>{
 assert.ok(Math.abs(wrapRoad(36.4)+35.6)<1e-8);
 assert.ok(Math.abs(wrapRoad(-36.4)-35.6)<1e-8);
 assert.equal(circularGap(35,-35),2);
 for(let i=0;i<5000;i++){const a=wrapRoad(-29+i*.137),b=wrapRoad(4+i*.137);assert.ok(Math.abs(circularGap(a,b)-33)<1e-7);}
});
