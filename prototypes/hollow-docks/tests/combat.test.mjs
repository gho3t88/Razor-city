import test from 'node:test';
import assert from 'node:assert/strict';
import {newEncounter,moveUnit,shoot,reload,endRound,report,inCover,squadFire,squadReload,squadMove} from '../src/combat.js';
test('movement spends one AP and rejects invalid moves',()=>{const s=newEncounter();assert.equal(moveUnit(s,0,-7,4),true);assert.equal(s.units[0].ap,1);assert.equal(moveUnit(s,0,99,99),false);assert.equal(s.units[0].ap,1);assert.equal(moveUnit(s,3,-7,-6),false);});
test('cover reduces damage; shooting consumes ammunition and AP',()=>{const s=newEncounter();s.units[3].x=-5;s.units[3].z=1.2;assert.equal(inCover(s.units[3]),true);assert.equal(shoot(s,0,3,()=>0),true);assert.equal(s.units[3].hp,76);assert.equal(s.units[0].ammo,3);assert.equal(s.units[0].ap,1);assert.equal(shoot(s,0,1,()=>0),false);});
test('reload spends AP and replenishes ammo',()=>{const s=newEncounter();assert.equal(reload(s,0),false);s.units[0].ammo=0;assert.equal(reload(s,0),true);assert.equal(s.units[0].ammo,4);assert.equal(s.units[0].ap,1);});
test('enemy turn spends ammo then restores crew AP',()=>{const s=newEncounter();s.units[0].ap=0;assert.equal(endRound(s,()=>.99),true);assert.equal(s.round,2);assert.equal(s.units[0].ap,2);assert.equal(s.units[3].ammo,2);});
test('victory locks subsequent actions and preserves report',()=>{const s=newEncounter();s.units[3].hp=1;s.units[4].hp=0;s.units[5].hp=0;assert.equal(shoot(s,0,3,()=>0),true);assert.equal(s.result,'Victory');assert.equal(endRound(s),false);assert.equal(moveUnit(s,0,-7,5),false);assert.equal(report(s).hits,1);});
test('enemy victory ends turn cleanly',()=>{const s=newEncounter();s.units[0].hp=1;s.units[1].hp=0;s.units[2].hp=0;assert.equal(endRound(s,()=>0),true);assert.equal(s.result,'Defeat');assert.equal(report(s).crewStanding,0);});

test('recruited roster determines deployment size without named characters',()=>{for(const n of [1,4,7,12,40]){const s=newEncounter(n);const crew=s.units.filter(u=>u.team==='crew');assert.equal(crew.length,Math.min(n,12));assert.ok(crew.every(u=>u.name.startsWith('Soldier ')));}});
test('squad command applies to available soldiers and respects action points',()=>{const s=newEncounter(4);assert.ok(squadMove(s,0,4)>0);assert.ok(squadFire(s,4,()=>.99)>0);assert.equal(squadFire(s,5,()=>0),0);assert.equal(squadReload(s),0);});
