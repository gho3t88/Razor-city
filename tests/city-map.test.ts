import assert from "node:assert/strict";
import { cityMapOf, completeCityOrder, crewPoint, issueCityOrder, streetRoute, waypointRoute } from "../src/game/city-map";
import { createGame, hit } from "../src/game/logic";
import { useRazor } from "../src/game/store";
import type { GameState } from "../src/game/types";

// Store actions now require durable persistence; provide a real in-memory Storage
// contract instead of relying on Node's missing browser localStorage.
const saved = new Map<string, string>();
let failWrites = false;
Object.assign(globalThis, { localStorage: {
  getItem: (key: string) => saved.get(key) ?? null,
  setItem: (key: string, value: string) => { if (failWrites) throw new Error("Storage full"); saved.set(key, String(value)); },
  removeItem: (key: string) => { if (failWrites) throw new Error("Storage unavailable"); saved.delete(key); },
  clear: () => saved.clear(),
} });

const fresh = () => createGame({ boss: "Test", crew: "Test crew", difficulty: "street", seed: 42 });
const checks: string[] = [];

const game = fresh();
assert.equal(game.cityMap, undefined);
assert.equal(cityMapOf(game).locationId, "hollow");
assert.deepEqual(streetRoute(game, "hollow", "missing"), []);
for (const a of game.districts) for (const b of game.districts) {
  const route = streetRoute(game, a.id, b.id);
  assert.equal(route.length - 1, Math.abs(a.col - b.col) + Math.abs(a.row - b.row));
  for (let i = 1; i < route.length; i++) {
    const p = game.districts.find(d => d.id === route[i - 1])!;
    const n = game.districts.find(d => d.id === route[i])!;
    assert.equal(Math.abs(p.col - n.col) + Math.abs(p.row - n.row), 1);
  }
}
assert.deepEqual(waypointRoute(game, ["blackwater", "sinks"]), ["hollow", "blackwater", "cobra", "sinks"]);
checks.push("Legacy saves initialize at the docks; all district routes use connected streets.");

const travel = issueCityOrder(game, ["blackwater", "sinks"], 0, 1000);
assert.ok(travel.ok);
assert.equal(game.cityMap, undefined, "Ordering must not mutate the source save");
assert.equal(completeCityOrder(travel.state, 1001), null);
const halfway = crewPoint(travel.state, 1450);
assert.ok(halfway.x > crewPoint(travel.state, 1000).x);
const restored = JSON.parse(JSON.stringify(travel.state)) as GameState;
const arrived = completeCityOrder(restored, 999999)!;
assert.ok(arrived.ok);
assert.equal(cityMapOf(arrived.state).locationId, "sinks");
assert.equal(arrived.state.ap, game.ap);
assert.equal(arrived.state.cash, game.cash);
assert.deepEqual(arrived.state.districts, game.districts, "Scouting must not capture or station troops");
assert.equal(completeCityOrder(arrived.state, 999999), null);
checks.push("Waypoint travel survives serialization, costs no moves, and never captures a region.");

assert.equal(issueCityOrder(game, ["lantern"], 1, 1000).ok, false, "Non-border attacks must fail");
assert.equal(issueCityOrder(game, ["iron"], 999, 1000).ok, false);
assert.equal(issueCityOrder(game, ["iron"], NaN, 1000).ok, false);
for (const soldiers of [1, 4, 20]) {
  const source = fresh();
  if (soldiers === 20) source.crewCounts.muscle = 30;
  const attack = issueCityOrder(source, ["iron"], soldiers, 1000);
  assert.ok(attack.ok);
  const order = cityMapOf(attack.state).order!;
  assert.equal(completeCityOrder(attack.state, order.endsAt - 1), null);
  const result = completeCityOrder(attack.state, order.endsAt)!;
  const expected = hit(source, "iron", soldiers);
  assert.ok(result.ok && expected.ok);
  const { cityMap: _map, fightScene: _scene, ...actualGame } = result.state;
  assert.deepEqual(actualGame, expected.state, "Battle must preserve original RNG, losses, heat, AP and ownership");
  assert.equal(result.state.ap, game.ap - 1);
  assert.equal(result.state.districts.find(d => d.id === "iron")?.owner === "player", soldiers === 20);
  assert.equal(completeCityOrder(result.state, order.endsAt + 1), null);
}
const scouted = fresh();
scouted.cityMap = { locationId: "glass", order: null };
const approach = issueCityOrder(scouted, ["iron"], 4, 1000);
assert.ok(approach.ok);
assert.equal(cityMapOf(approach.state).order!.route.slice(0, -1).includes("iron"), false);
checks.push("Ordered battles preserve existing combat results and charge exactly one move.");

useRazor.setState({ game: travel.state });
useRazor.getState().closeWeek();
assert.equal(useRazor.getState().game?.week, 1);
assert.equal(useRazor.getState().game?.phase, "play");
assert.equal(useRazor.getState().grantAdReward(), false);
const bad = issueCityOrder(travel.state, ["glass"]);
assert.equal(bad.ok, false);
checks.push("Active orders block conflicting gameplay, rewards and duplicate movement orders.");

// Simulate reopening after the order's real-time deadline, with audio unavailable.
Object.assign(globalThis, { window: {} });
useRazor.getState().tickCity();
assert.equal(cityMapOf(useRazor.getState().game!).locationId, "sinks");
const completedSave = useRazor.getState().game;
useRazor.getState().tickCity();
assert.equal(useRazor.getState().game, completedSave);
const attack = issueCityOrder(fresh(), ["iron"], 4, 1);
assert.ok(attack.ok);
useRazor.setState({ game: JSON.parse(JSON.stringify(attack.state)) });
useRazor.getState().tickCity();
assert.equal(useRazor.getState().game?.ap, 2);
const completedAttack = useRazor.getState().game;
useRazor.getState().tickCity();
assert.equal(useRazor.getState().game, completedAttack);
checks.push("Reopening completes overdue orders exactly once through the store/save pipeline.");

// Regression: timed ambush fights must finish and clear the pending order exactly once.
const ambushed = fresh();
ambushed.crewCounts.muscle = 8;
ambushed.combat = {
  xp: 0, credits: 0, equipped: "fists", owned: ["fists"],
  wins: 0, losses: 0, escapes: 0, surrenders: 0,
  ambush: { origin: "hollow", destination: "iron", location: "iron", attackers: 2, triggerAt: 1100 },
};
ambushed.cityMap = {
  locationId: "iron", report: "Fighting off the ambush",
  order: { kind: "ambush", route: ["iron", "iron"], startedAt: 1000, arrivesAt: 1000, endsAt: 1200, soldiers: 8 },
};
ambushed.fightScene = {
  id: "ambush-test", kind: "ambush", region: "iron", enemy: "Street attackers",
  allies: 10, enemyPower: 2, playerPower: 10, weapon: "Bare Knuckles", level: 1,
  startedAt: 1000, endsAt: 1200, status: "active", summary: "Fighting", dismissed: false,
};
assert.equal(completeCityOrder(ambushed, 1199), null);
const resolvedAmbush = completeCityOrder(ambushed, 1200)!;
assert.ok(resolvedAmbush.ok);
assert.equal(resolvedAmbush.state.combat?.ambush, null);
assert.notEqual(resolvedAmbush.state.cityMap?.order?.kind, "ambush");
assert.notEqual(resolvedAmbush.state.fightScene?.status, "active");
assert.ok(resolvedAmbush.state.fightScene?.outcome, "Completed ambush must include structured after-action rewards and losses");
assert.equal(resolvedAmbush.state.fightScene!.outcome!.xp, (resolvedAmbush.state.combat?.xp ?? 0) - (ambushed.combat?.xp ?? 0));
assert.equal(resolvedAmbush.state.fightScene!.outcome!.credits, (resolvedAmbush.state.combat?.credits ?? 0) - (ambushed.combat?.credits ?? 0));
assert.equal(resolvedAmbush.state.fightScene!.outcome!.cash, resolvedAmbush.state.cash - ambushed.cash);
assert.equal(resolvedAmbush.state.fightScene!.outcome!.dead + resolvedAmbush.state.fightScene!.outcome!.wounded, ambushed.crewCounts.muscle - resolvedAmbush.state.crewCounts.muscle);
assert.notEqual(completeCityOrder(resolvedAmbush.state, 1201)?.state.cityMap?.order?.kind, "ambush");
checks.push("Timed ambush fights resolve, clear their order, and close the fight report.");

// Failed disk writes must not silently advance a completed order.
const diskOrder = issueCityOrder(fresh(), ["blackwater"], 0, 1);
assert.ok(diskOrder.ok);
useRazor.setState({ game: diskOrder.state });
failWrites = true;
useRazor.getState().tickCity();
assert.ok(useRazor.getState().game?.cityMap?.order, "Failed save must preserve the order for retry");
failWrites = false;
useRazor.getState().tickCity();
assert.equal(useRazor.getState().game?.cityMap?.order, null);
checks.push("Storage failure preserves unfinished orders until a successful retry.");

// Every successful verified reward is credited and persisted, even in the same week.
const rewardGame = fresh();
useRazor.setState({ game: rewardGame, hasSave: true });
assert.equal(useRazor.getState().grantAdReward(), true);
assert.equal(useRazor.getState().grantAdReward(), true);
assert.equal(useRazor.getState().game?.cash, rewardGame.cash + 2000);
failWrites = true;
assert.equal(useRazor.getState().grantAdReward(), false);
assert.equal(useRazor.getState().game?.cash, rewardGame.cash + 2000);
failWrites = false;
checks.push("Repeat ad rewards credit the promised amount; failed persistence cannot credit cash.");

// A failed delete must not make the game claim the save was abandoned.
useRazor.setState({ game: fresh(), hasSave: true });
useRazor.getState().abandon();
assert.ok(useRazor.getState().game, "Unconfirmed deletion must preserve the save");
failWrites = true;
useRazor.getState().abandon(true);
assert.ok(useRazor.getState().game, "Failed deletion must keep the current game");
assert.equal(useRazor.getState().hasSave, true);
failWrites = false;
useRazor.getState().abandon(true);
assert.equal(useRazor.getState().game, null);
assert.equal(useRazor.getState().hasSave, false);
checks.push("Abandoning a game respects storage failures and only clears the save on success.");

// Preserve the actual multi-stop route through a won ambush.
const routeFight = structuredClone(ambushed);
routeFight.crewCounts.muscle = 40;
routeFight.combat!.ambush = { origin: "hollow", destination: "sinks", location: "blackwater", attackers: 2, triggerAt: 1100, remainingRoute: ["blackwater", "cobra", "sinks"] };
const routeOutcome = completeCityOrder(JSON.parse(JSON.stringify(routeFight)), 1200)!;
assert.ok(routeOutcome.ok);
assert.deepEqual(routeOutcome.state.cityMap?.order?.route, ["blackwater", "cobra", "sinks"]);
assert.equal(routeOutcome.state.cityMap?.order?.endsAt, 3000);
assert.equal(issueCityOrder(fresh(), ["hollow"], 0, 1000).ok, false);
checks.push("Ambush victory preserves remaining waypoints after save reload and current-location travel is rejected.");

// Exercise redundant saves and archive restoration, not merely the game reducer.
saved.clear();
useRazor.setState({ game: fresh(), screen: "game", hasSave: true, billingBusy: false });
assert.equal(useRazor.getState().grantAdReward(), true);
const recoveryCash = useRazor.getState().game!.cash;
saved.set("razor-city-save-v1", "{broken");
useRazor.setState({ screen: "start", game: null });
useRazor.getState().continueGame();
assert.equal(useRazor.getState().game?.cash, recoveryCash);
useRazor.getState().abandon(true);
assert.equal(saved.has("razor-city-save-mirror-v1"), false);
useRazor.getState().restoreArchivedSave();
assert.equal(useRazor.getState().hasSave, true);
useRazor.getState().continueGame();
assert.equal(useRazor.getState().game?.cash, recoveryCash);
checks.push("Corrupt primary save falls back to mirror; intentional removal preserves recoverable archive.");

console.log(checks.map(s => `PASS ${s}`).join("\n"));
