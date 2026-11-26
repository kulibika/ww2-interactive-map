const test = require('node:test');
const assert = require('node:assert/strict');

const timeline = require('../data/timeline_events.js');
const battlesData = require('../data/battles.js');
const tacticalData = require('../data/tactical_battles.js');
const { createStore } = require('../src/state.js');

function makeStore() {
  return createStore({
    MONTHS: timeline.MONTHS,
    FACTION_META: timeline.FACTION_META,
    BATTLES: battlesData.BATTLES,
    TACTICAL_BATTLES: tacticalData.TACTICAL_BATTLES
  });
}

test('store initializes at 1939-09 and clamps timeline steps', () => {
  const store = makeStore();
  assert.equal(store.state.mode, 'global');
  assert.equal(store.getCurrentMonth().month, '1939-09');

  store.stepMonth(-10);
  assert.equal(store.state.monthIndex, 0);

  store.setMonthIndex(999);
  assert.equal(store.state.monthIndex, 72);
  assert.equal(store.getCurrentMonth().month, '1945-09');
});

test('store filters battles by month and theater and clears inactive selection on month change', () => {
  const store = makeStore();
  store.setMonthByStr('1942-11');
  const active = store.getActiveBattles();
  assert.ok(active.some((b) => b.id === 'stalingrad_1942'));
  assert.ok(active.some((b) => b.id === 'el_alamein_1942'));

  store.selectBattle('stalingrad_1942');
  assert.equal(store.getSelectedBattle().id, 'stalingrad_1942');

  // Filter to mediterranean -> stalingrad should deselect
  store.setTheaterFilter('mediterranean');
  assert.equal(store.state.selectedBattleId, null);
  assert.ok(store.getActiveBattles().every((b) => b.theater === 'mediterranean'));

  // Jump directly to Kursk -> resets filter/mode and sets month to 1943-07
  const jumped = store.jumpToBattle('kursk_1943');
  assert.equal(jumped.id, 'kursk_1943');
  assert.equal(store.getCurrentMonth().month, '1943-07');
  assert.equal(store.state.theaterFilter, 'all');
  assert.equal(store.state.selectedBattleId, 'kursk_1943');
});

test('store handles tactical entry, phase transitions, unit selection, and global exit', () => {
  const store = makeStore();
  assert.equal(store.enterTactical('nonexistent'), false);

  assert.equal(store.enterTactical('stalingrad'), true);
  assert.equal(store.state.mode, 'tactical');
  assert.equal(store.getActiveTactical().id, 'stalingrad');
  assert.equal(store.state.tacticalPhaseIndex, 0);

  const ph0 = store.getCurrentTacticalPhase();
  store.selectUnit(ph0.units[0].id);
  assert.equal(store.getSelectedUnit().id, ph0.units[0].id);

  // Move to phase 2 -> unit selection clears if ID doesn't exist in phase 2
  store.setTacticalPhase(2);
  assert.equal(store.state.tacticalPhaseIndex, 2);
  assert.equal(store.state.selectedUnitId, null);

  // Clamp phase index
  store.setTacticalPhase(99);
  assert.equal(store.state.tacticalPhaseIndex, 3);

  store.exitTactical();
  assert.equal(store.state.mode, 'global');
  assert.equal(store.state.activeTacticalId, null);
  assert.equal(store.state.selectedUnitId, null);
});

test('global search ignores theaterFilter, matches commanders, and enterTactical clears region & incompatible filter', () => {
  const store = makeStore();
  store.setTheaterFilter('pacific');
  // Global search still finds Stalingrad and searches by commander name
  const byTitle = store.searchAllBattles('Сталинград');
  assert.ok(byTitle.some((b) => b.id === 'stalingrad_1942'));
  const byCmd = store.searchAllBattles('Роммель');
  assert.ok(byCmd.some((b) => b.id === 'el_alamein_1942'));

  // Select a region then enter Eastern tactical battle while theaterFilter is 'pacific'
  store.selectRegion('iceland');
  assert.equal(store.state.selectedRegionId, 'iceland');
  assert.equal(store.enterTactical('stalingrad'), true);
  assert.equal(store.state.selectedRegionId, null);
  assert.equal(store.state.theaterFilter, 'all');
  store.exitTactical();
  assert.ok(store.getActiveBattles().some((b) => b.id === 'stalingrad_1942'));
});

test('store manages tactical readability state: prev phase, arrow selection, side filter, prev frontline & speed', () => {
  const store = makeStore();
  assert.equal(store.state.tacticalPlaySpeedMs, 6000);
  assert.equal(store.state.showPrevFrontline, true);
  assert.equal(store.state.tacticalSideFilter, 'all');
  assert.equal(store.state.selectedArrowIndex, null);

  assert.equal(store.enterTactical('stalingrad'), true);
  assert.equal(store.getPreviousTacticalPhase(), null, 'Phase 0 has no previous phase');

  // Advance to Phase 3 (Operation Uranus)
  store.setTacticalPhase(2);
  assert.equal(store.getPreviousTacticalPhase().id, 'stal_p2');

  // Arrow selection toggles cleanly and clears unit selection
  store.selectUnit('st_5ta_3');
  assert.equal(store.state.selectedUnitId, 'st_5ta_3');
  store.selectArrow(2); // Axis arrow (Manstein)
  assert.equal(store.state.selectedArrowIndex, 2);
  assert.equal(store.getSelectedArrow().side, 'axis');
  assert.equal(store.state.selectedUnitId, null);

  // Clicking same arrow toggles it off
  store.selectArrow(2);
  assert.equal(store.state.selectedArrowIndex, null);

  // Out-of-bounds arrow clears safely
  store.selectArrow(2);
  store.selectArrow(99);
  assert.equal(store.state.selectedArrowIndex, null);

  // Side filter clears incompatible selected arrow/unit
  store.selectArrow(2); // axis
  store.setTacticalSideFilter('ussr');
  assert.equal(store.state.tacticalSideFilter, 'ussr');
  assert.equal(store.state.selectedArrowIndex, null, 'Switching to ussr filter must clear axis arrow selection');

  // Explicitly selecting an axis arrow while ussr filter is active resets filter to all
  store.selectArrow(2);
  assert.equal(store.state.selectedArrowIndex, 2);
  assert.equal(store.state.tacticalSideFilter, 'all', 'Selecting filtered-out arrow resets side filter');

  // Explicitly selecting an axis unit while ussr filter is active resets filter to all
  store.setTacticalSideFilter('ussr');
  store.selectUnit('st_manstein_3');
  assert.equal(store.state.selectedUnitId, 'st_manstein_3');
  assert.equal(store.state.tacticalSideFilter, 'all', 'Selecting filtered-out unit resets side filter');

  // Phase change clears arrow selection
  store.selectArrow(0);
  store.setTacticalPhase(3);
  assert.equal(store.state.selectedArrowIndex, null);

  // Previous frontline toggle & speed clamping
  store.togglePrevFrontline();
  assert.equal(store.state.showPrevFrontline, false);
  store.togglePrevFrontline();
  assert.equal(store.state.showPrevFrontline, true);

  store.setTacticalPlaySpeed(500);
  assert.equal(store.state.tacticalPlaySpeedMs, 1500);
  store.setTacticalPlaySpeed(99999);
  assert.equal(store.state.tacticalPlaySpeedMs, 15000);
  store.setTacticalPlaySpeed(3500);
  assert.equal(store.state.tacticalPlaySpeedMs, 3500);

  // Exit resets tactical side filter and arrow selection
  store.setTacticalSideFilter('axis');
  store.exitTactical();
  assert.equal(store.state.tacticalSideFilter, 'all');
  assert.equal(store.state.selectedArrowIndex, null);
});

test('store manages sidebarTab switching and auto-returns to overview on map selections', () => {
  const store = makeStore();
  assert.equal(store.state.sidebarTab, 'overview');

  const reasons = [];
  store.subscribe((_st, reason) => reasons.push(reason));

  store.setSidebarTab('balance');
  assert.equal(store.state.sidebarTab, 'balance');
  assert.deepEqual(reasons, ['sidebarTab']);

  // Changing month stays on balance tab so user can watch forces evolve live
  store.setMonthByStr('1942-11');
  assert.equal(store.state.sidebarTab, 'balance');

  // Selecting a battle, region, or entering tactical returns to overview
  store.selectBattle('stalingrad_1942');
  assert.equal(store.state.sidebarTab, 'overview');

  store.setSidebarTab('balance');
  store.selectRegion('ussr');
  assert.equal(store.state.sidebarTab, 'overview');

  store.setSidebarTab('balance');
  store.enterTactical('stalingrad');
  assert.equal(store.state.sidebarTab, 'overview');
});

test('store openTactical supports async lazy loading, caching, stale-click guard, and error recovery', async () => {
  const loadedMap = {};
  const resolvers = {};
  let loadCalls = 0;

  const store = createStore({
    MONTHS: timeline.MONTHS,
    FACTION_META: timeline.FACTION_META,
    BATTLES: battlesData.BATTLES,
    TACTICAL_BATTLES: loadedMap,
    loadTacticalBattle: (id) => {
      loadCalls++;
      if (id === 'broken') return Promise.reject(new Error('network/file missing'));
      return new Promise((resolve) => {
        resolvers[id] = () => resolve(tacticalData.TACTICAL_BATTLES[id]);
      });
    }
  });

  const events = [];
  store.subscribe((st, reason) => events.push(`${reason}:${st.loadingTacticalId || '-'}:${st.activeTacticalId || '-'}`));

  // Start loading moscow, then click kursk before moscow resolves -> stale moscow must be ignored!
  const pMoscow = store.openTactical('moscow');
  assert.equal(store.state.loadingTacticalId, 'moscow');
  const pKursk = store.openTactical('kursk');
  assert.equal(store.state.loadingTacticalId, 'kursk');

  resolvers.moscow();
  const resMoscow = await pMoscow;
  assert.equal(resMoscow, false, 'stale moscow load must not hijack mode');
  assert.equal(store.state.mode, 'global');

  resolvers.kursk();
  const resKursk = await pKursk;
  assert.equal(resKursk, true);
  assert.equal(store.state.mode, 'tactical');
  assert.equal(store.state.activeTacticalId, 'kursk');
  assert.equal(store.state.loadingTacticalId, null);
  assert.equal(loadCalls, 2);

  // Re-opening cached moscow enters immediately without re-invoking loader
  const resMoscowCached = await store.openTactical('moscow');
  assert.equal(resMoscowCached, true);
  assert.equal(store.state.activeTacticalId, 'moscow');
  assert.equal(loadCalls, 2, 'cached tactical battle must not trigger second load');

  // Error handling clears loadingTacticalId cleanly
  store.exitTactical();
  const resBroken = await store.openTactical('broken');
  assert.equal(resBroken, false);
  assert.equal(store.state.loadingTacticalId, null);
  assert.equal(store.state.mode, 'global');
  assert.ok(events.some((e) => e.startsWith('tacticalLoadError:')));
});
