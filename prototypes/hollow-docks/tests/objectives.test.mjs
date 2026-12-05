import test from 'node:test';import assert from 'node:assert/strict';import {nextObjective} from '../src/objectives.js';
const game={phase:'play',week:1,cash:15400,ap:3,stash:{dust:16},hollow:{owner:'player',stationDealers:1,cameras:0}};
test('initial guidance leads to affordable defense upgrade',()=>assert.equal(nextObjective(game).station,'planning'));
test('no dealers directs to station assignment',()=>assert.match(nextObjective({...game,hollow:{...game.hollow,stationDealers:0}}).title,/dealer/i));
test('empty inventory directs to storage',()=>assert.equal(nextObjective({...game,stash:{dust:0}}).station,'storage'));
test('completed upgrade directs to weekly income',()=>assert.equal(nextObjective({...game,hollow:{...game.hollow,cameras:1}}).station,'office'));
test('week summary and events always direct to office',()=>{assert.equal(nextObjective({...game,phase:'summary'}).station,'office');assert.equal(nextObjective({...game,phase:'event'}).station,'office');});
