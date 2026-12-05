import test from 'node:test';
import assert from 'node:assert/strict';
import {createCityTraffic} from '../src/city-traffic.js';
import {ROAD,circularGap} from '../src/road-layout.js';
test('traffic visits businesses, waits, departs, and resumes its route',()=>{
 const sim=createCityTraffic(),seen=new Set();
 for(let i=0;i<4800;i++){sim.update(.05);for(const c of sim.cars){seen.add(c.id+':'+c.phase);if(c.phase==='service'){assert.equal(c.x,c.visit.x);assert.equal(c.z,c.visit.bay?ROAD.parkZ:c.lane);}}}
 for(const c of sim.cars){assert.ok(c.visits>=2,JSON.stringify(c));for(const phase of ['approach','service','depart'])assert.ok(seen.has(c.id+':'+phase));}
 assert.ok(sim.snapshot().activity.length<=12);
});
test('same-direction traffic keeps a safe gap during visits and wrapping',()=>{
 const sim=createCityTraffic();
 for(let i=0;i<4800;i++){sim.update(.05);for(let a=0;a<4;a++)for(let b=a+1;b<4;b++){const x=sim.cars[a],y=sim.cars[b];if(x.dir===y.dir)assert.ok(circularGap(x.x,y.x)>=ROAD.maxLength+.9);}}
});
