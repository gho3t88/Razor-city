import test from 'node:test';
import assert from 'node:assert/strict';
import {createStreetLife,BUSINESSES} from '../src/street-life.js';
test('agents complete meaningful business visits and rival observations',()=>{
 const s=createStreetLife();for(let i=0;i<2400;i++)s.update(.05);
 const state=s.snapshot();assert.equal(state.agents.length,7);
 assert.ok(state.agents.every(a=>a.completed>0&&BUSINESSES.some(b=>b.id===a.destination)));
 assert.ok(state.businesses.every(b=>b.visits+b.patrols>0));
 assert.ok(state.events.some(e=>e.role==='rival'));
 assert.ok(state.events.length<=20);
 assert.ok(state.agents.every(a=>Math.abs(a.x)<=14&&Math.abs(a.z)<=8));
});
test('simulation pauses, rejects bad delta, and snapshots cannot mutate internal state',()=>{
 const s=createStreetLife(),before=s.snapshot();s.update(.1,false);s.update(NaN);s.update(-1);assert.deepEqual(s.snapshot(),before);
 const copy=s.snapshot();copy.agents[0].route[0]='wrong';copy.businesses[0].visits=999;assert.deepEqual(s.snapshot(),before);
});
