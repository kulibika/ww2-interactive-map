const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const worldData = require('../data/world_1939.js');
const citiesData = require('../data/cities.js');
const timeline = require('../data/timeline_events.js');
const battlesData = require('../data/battles.js');
const tacticalData = require('../data/tactical_battles.js');
const forcesBalance = require('../data/forces_balance.js');
const tacticalEngineMod = require('../src/tactical_engine.js');

test('index.html uses local scripts only and contains no fetch() calls', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  assert.ok(!/type=["']module["']/.test(html), 'must not use ES modules so file:// works without CORS');
  assert.ok(!/https?:\/\//i.test(html), 'index.html must not depend on external CDNs');
  const appFiles = ['state.js', 'map_engine.js', 'tactical_engine.js', 'ui.js', 'app.js'];
  for (const f of appFiles) {
    const code = fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8');
    assert.ok(!/\bfetch\s*\(/.test(code), `${f} must not call fetch()`);
  }
  const dataFiles = ['tactical_battles.js', 'forces_balance.js'];
  for (const df of dataFiles) {
    const code = fs.readFileSync(path.join(__dirname, '..', 'data', df), 'utf8');
    assert.ok(!/\bfetch\s*\(/.test(code), `data/${df} must not call fetch()`);
  }
  const manifest = tacticalData.TACTICAL_MANIFEST;
  assert.deepEqual(Object.keys(manifest).sort(), ['berlin', 'kursk', 'midway', 'moscow', 'normandy', 'stalingrad']);
  for (const [id, relPath] of Object.entries(manifest)) {
    const full = path.join(__dirname, '..', relPath);
    assert.ok(fs.existsSync(full), `missing split tactical script for ${id}: ${relPath}`);
    const code = fs.readFileSync(full, 'utf8');
    assert.ok(!/\bfetch\s*\(/.test(code), `${relPath} must not call fetch()`);
    assert.ok(code.includes('TACTICAL_BATTLES[BATTLE.id]'), `${relPath} must register itself onto WW2_TACTICAL.TACTICAL_BATTLES`);
  }
});

test('WORLD_1939 GeoJSON has valid 1939 countries, rivers, and clipped occupation zones', () => {
  const features = worldData.WORLD_1939.features;
  assert.ok(features.length >= 165, `expected >=165 features, got ${features.length}`);

  const ids = new Set();
  for (const f of features) {
    assert.equal(f.type, 'Feature');
    assert.ok(f.properties && f.properties.id, 'feature missing id');
    assert.ok(f.properties.nameRu, `feature ${f.properties.id} missing nameRu`);
    assert.ok(!ids.has(f.properties.id), `duplicate feature id: ${f.properties.id}`);
    ids.add(f.properties.id);
    assert.ok(['Polygon', 'MultiPolygon'].includes(f.geometry.type));
    assert.ok(f.geometry.coordinates.length > 0);
  }

  // Key 1939 splits must exist
  for (const keyId of ['germany', 'austria', 'bohemia_moravia', 'slovakia', 'poland_west', 'poland_east', 'france_north', 'france_vichy', 'italy_north', 'italy_south', 'iceland', 'greenland', 'manchukuo', 'korea', 'taiwan', 'burma']) {
    assert.ok(ids.has(keyId), `missing historical region: ${keyId}`);
  }

  assert.ok(worldData.RIVERS.features.length >= 30, 'should embed major world rivers');
  assert.equal(Object.keys(worldData.EAST_OCC_ZONES).length, 43, 'expected 43 monthly East Front clipped polygons (1941-06..1944-12)');
  assert.equal(Object.keys(worldData.SOVIET_1945_ZONES).length, 4, 'expected 4 monthly 1945 Soviet Central Europe polygons');
});

test('TIMELINE covers exact 73 months (1939-09..1945-09) and maps all 173 country IDs', () => {
  const months = timeline.MONTHS;
  assert.equal(months.length, 73, 'WW2 timeline must be exactly 73 months');
  assert.equal(months[0].month, '1939-09');
  assert.equal(months[72].month, '1945-09');

  // Verify strict monthly sequence
  let y = 1939;
  let m = 9;
  for (let i = 0; i < 73; i++) {
    const expected = `${y}-${String(m).padStart(2, '0')}`;
    assert.equal(months[i].month, expected);
    assert.ok(months[i].label.length > 4);
    assert.ok(months[i].summary.length > 20);
    m++;
    if (m > 12) {
      m = 1;
      y++;
    }
  }

  const featureIds = worldData.WORLD_1939.features.map((f) => f.properties.id);
  const validFactions = new Set(Object.keys(timeline.FACTION_META));
  for (const mo of months) {
    for (const id of featureIds) {
      const f = mo.factions[id];
      assert.ok(f, `month ${mo.month} missing faction for ${id}`);
      assert.ok(validFactions.has(f), `invalid faction ${f} for ${id} at ${mo.month}`);
    }
  }

  // Spot-check key historical territorial shifts
  const byYm = Object.fromEntries(months.map((x) => [x.month, x]));
  assert.equal(byYm['1939-09'].factions.poland_west, 'allies');
  assert.equal(byYm['1939-10'].factions.poland_west, 'axis_occupied');
  assert.equal(byYm['1939-10'].factions.poland_east, 'ussr_prewar');
  assert.equal(byYm['1940-06'].factions.france_north, 'axis_occupied');
  assert.equal(byYm['1940-06'].factions.france_vichy, 'vichy');
  assert.equal(byYm['1939-09'].factions.iceland, 'neutral');
  assert.equal(byYm['1940-05'].factions.iceland, 'allies');
  assert.equal(byYm['1941-06'].factions.ussr, 'ussr');
  assert.equal(byYm['1941-12'].factions.united_states, 'allies');
  assert.equal(byYm['1942-11'].factions.france_vichy, 'axis_occupied');
  assert.equal(byYm['1943-09'].factions.italy_south, 'allies');
  assert.equal(byYm['1943-09'].factions.italy_north, 'axis');
  assert.equal(byYm['1944-08'].factions.france_north, 'allies');
  assert.equal(byYm['1945-05'].factions.germany, 'allies_occupied');
  assert.equal(byYm['1945-09'].factions.japan, 'allies_occupied');

  // Finland must remain neutral during Winter War (no artificial battle-only recoloring)
  assert.equal(byYm['1939-09'].factions.finland, 'neutral');
  assert.equal(byYm['1939-12'].factions.finland, 'neutral');
  assert.equal(byYm['1940-02'].factions.finland, 'neutral');
  assert.equal(byYm['1940-03'].factions.finland, 'neutral');
  assert.equal(byYm['1941-06'].factions.finland, 'axis');
  assert.equal(byYm['1944-09'].factions.finland, 'allies');

  // No country should temporarily switch away from neutral and revert back to neutral for a battle
  for (const id of featureIds) {
    let sawNonNeutral = false;
    for (const mo of months) {
      const f = mo.factions[id];
      if (f !== 'neutral') {
        sawNonNeutral = true;
      } else if (sawNonNeutral) {
        assert.fail(`country ${id} reverted to neutral at ${mo.month} (possible artificial battle-only recoloring)`);
      }
    }
  }

  // Global frontlines must be removed across all 73 months
  for (const mo of months) {
    assert.deepEqual(mo.frontlines, [], `global frontlines should be empty at ${mo.month}`);
  }

  // Non-military monthly events must cover all 73 months with valid categories & valid region links
  const validCategories = new Set(Object.keys(timeline.EVENT_CATEGORY_META || {}));
  assert.deepEqual([...validCategories].sort(), ['alliance', 'diplomacy', 'economy', 'politics', 'society']);
  const featureIdSet = new Set(featureIds);
  let totalEvents = 0;
  for (const mo of months) {
    assert.ok(Array.isArray(mo.events) && mo.events.length >= 2, `month ${mo.month} should have >=2 non-military events`);
    totalEvents += mo.events.length;
    for (const ev of mo.events) {
      assert.ok(ev.date && ev.date.length >= 3, `event missing date in ${mo.month}`);
      assert.ok(validCategories.has(ev.category), `invalid event category ${ev.category} in ${mo.month}`);
      assert.ok(ev.title && ev.title.length >= 10, `event title too short in ${mo.month}: ${ev.title}`);
      assert.ok(ev.detail && ev.detail.length >= 25, `event detail too short in ${mo.month}: ${ev.title}`);
      if (ev.regionIds) {
        assert.ok(Array.isArray(ev.regionIds), `regionIds must be array in ${mo.month}`);
        for (const rid of ev.regionIds) {
          assert.ok(featureIdSet.has(rid), `event in ${mo.month} references unknown regionId ${rid}`);
        }
      }
    }
  }
  assert.ok(totalEvents >= 180, `expected >=180 non-military events across 73 months, got ${totalEvents}`);

  // Spot-check key alliance & diplomatic milestones synchronized with map transitions
  assert.ok(byYm['1940-09'].events.some((e) => e.category === 'alliance' && /Тройственный пакт/i.test(e.title)));
  assert.ok(byYm['1940-11'].events.some((e) => e.category === 'alliance' && e.regionIds.includes('hungary') && e.regionIds.includes('romania')));
  assert.ok(byYm['1941-03'].events.some((e) => e.category === 'alliance' && e.regionIds.includes('bulgaria')));
  assert.ok(byYm['1941-03'].events.some((e) => e.category === 'economy' && /ленд-лиз/i.test(e.title)));
  assert.ok(byYm['1942-01'].events.some((e) => e.category === 'alliance' && /Объединённых Наций/i.test(e.title)));
  assert.ok(byYm['1943-11'].events.some((e) => e.category === 'diplomacy' && /Тегеранская/i.test(e.title)));
  assert.ok(byYm['1944-08'].events.some((e) => e.category === 'alliance' && e.regionIds.includes('romania')));
  assert.ok(byYm['1944-09'].events.some((e) => e.category === 'alliance' && e.regionIds.includes('finland')));
  assert.ok(byYm['1945-02'].events.some((e) => e.category === 'alliance' && e.regionIds.includes('turkey')));
  assert.ok(byYm['1945-06'].events.some((e) => e.category === 'diplomacy' && /Устав/i.test(e.title)));
});

test('ALWAYS_VISIBLE_CITIES defines capitals and 2 key cities for major powers', () => {
  const cities = citiesData.ALWAYS_VISIBLE_CITIES;
  assert.ok(Array.isArray(cities) && cities.length >= 45);
  const ids = new Set();
  const featureIds = new Set(worldData.WORLD_1939.features.map((f) => f.properties.id));
  for (const c of cities) {
    assert.ok(c.id && !ids.has(c.id), `duplicate or missing city id: ${c.id}`);
    ids.add(c.id);
    assert.ok(c.name && c.countryId && c.countryRu);
    assert.ok(featureIds.has(c.countryId), `city ${c.id} references unknown region ${c.countryId}`);
    assert.ok(c.lat >= -70 && c.lat <= 80 && c.lon >= -180 && c.lon <= 180);
  }
  const majorGroups = [
    'СССР', 'Германия', 'Великобритания', 'Франция', 'Италия', 'Польша',
    'США', 'Японская империя', 'Китайская Республика', 'Канада',
    'Австралия', 'Британская Индия', 'Бразилия', 'Испания', 'Турция'
  ];
  for (const country of majorGroups) {
    const grp = cities.filter((c) => c.countryRu === country && c.tier <= 2);
    assert.equal(grp.length, 3, `${country} should have 1 capital + 2 key cities`);
    assert.equal(grp.filter((c) => c.isCapital).length, 1, `${country} should have 1 capital`);
  }
});

test('BATTLES dataset is complete, spans all theaters & all 73 months, and links 6 tactical battles', () => {
  const battles = battlesData.BATTLES;
  assert.ok(battles.length >= 40, `expected >= 40 battles, got ${battles.length}`);

  const ids = new Set();
  const tacticalLinked = [];
  const validBattleFactions = new Set(['allies', 'ussr', 'axis', 'china', 'vichy', 'neutral']);
  for (const b of battles) {
    assert.ok(!ids.has(b.id), `duplicate battle id: ${b.id}`);
    ids.add(b.id);
    assert.ok(b.title && b.dates && b.sideA && b.sideB);
    assert.ok(validBattleFactions.has(b.sideAFaction), `invalid sideAFaction in ${b.id}: ${b.sideAFaction}`);
    assert.ok(validBattleFactions.has(b.sideBFaction), `invalid sideBFaction in ${b.id}: ${b.sideBFaction}`);
    assert.ok(b.commandersA && b.commandersB && b.forcesA && b.forcesB && b.casualtiesA && b.casualtiesB);
    assert.ok(b.outcome && b.summary);
    assert.ok(b.monthStart >= '1939-09' && b.monthEnd <= '1945-09' && b.monthStart <= b.monthEnd);
    assert.ok(b.lat >= -70 && b.lat <= 80 && b.lon >= -180 && b.lon <= 180);
    assert.ok(Array.isArray(b.cities), `battle ${b.id} must have cities array`);
    const cityNames = new Set();
    for (const c of b.cities) {
      assert.ok(c.name && typeof c.lat === 'number' && typeof c.lon === 'number', `invalid city in ${b.id}`);
      assert.ok(!cityNames.has(c.name), `duplicate city ${c.name} in ${b.id}`);
      cityNames.add(c.name);
      assert.ok(c.lat >= -70 && c.lat <= 80 && c.lon >= -180 && c.lon <= 180);
    }
    if (b.hasTactical) tacticalLinked.push(b);
  }

  const byId = Object.fromEntries(battles.map((b) => [b.id, b]));
  assert.equal(byId.winter_war_1939.sideBFaction, 'neutral');
  assert.equal(byId.iran_1941.sideBFaction, 'neutral');
  assert.equal(byId.mers_el_kebir_1940.sideBFaction, 'vichy');

  assert.equal(tacticalLinked.length, 6, 'expected exactly 6 tactical battles');
  for (const tb of tacticalLinked) {
    assert.ok(tacticalData.TACTICAL_BATTLES[tb.tacticalId], `missing tactical entry for ${tb.tacticalId}`);
  }

  // Every month should have at least 1 active battle
  for (const m of timeline.MONTHS) {
    const active = battles.filter((b) => b.monthStart <= m.month && b.monthEnd >= m.month);
    assert.ok(active.length >= 1, `month ${m.month} has zero active battles`);
  }
});

test('TACTICAL_BATTLES have valid phases, sides, units, typed arrows, pockets, frontlines, and continuous antimeridian coords', () => {
  const tacMap = tacticalData.TACTICAL_BATTLES;
  const keys = Object.keys(tacMap);
  assert.deepEqual(keys.sort(), ['berlin', 'kursk', 'midway', 'moscow', 'normandy', 'stalingrad']);
  const validKinds = new Set(Object.keys(tacticalEngineMod.ARROW_KIND_META));
  const validInitiatives = new Set(['ussr', 'allies', 'axis', 'contested']);

  for (const key of keys) {
    const tac = tacMap[key];
    assert.ok(Array.isArray(tac.center) && tac.center.length === 2);
    assert.ok(tac.zoom >= 5 && tac.zoom <= 11);
    assert.ok(tac.sides && Object.keys(tac.sides).length === 2, `${key} must define 2 sides`);
    for (const [sk, sv] of Object.entries(tac.sides)) {
      assert.ok(['ussr', 'allies', 'axis'].includes(sk), `${key} invalid side key ${sk}`);
      assert.ok(sv.label && sv.shortLabel, `${key} side ${sk} missing labels`);
    }
    assert.ok(tac.phases.length >= 4, `${key} should have >=4 phases`);
    for (const ph of tac.phases) {
      assert.ok(ph.id && ph.title && ph.shortTitle && ph.dateRange && ph.summary);
      assert.ok(validInitiatives.has(ph.initiative), `${ph.id} invalid initiative ${ph.initiative}`);
      assert.ok(ph.initiativeLabel, `${ph.id} missing initiativeLabel`);
      assert.ok(ph.units.length >= 3, `${ph.id} should have >=3 clickable units`);
      assert.ok(ph.arrows.length >= 1, `${ph.id} should have operational arrows`);
      const unitById = new Map();
      for (const u of ph.units) {
        assert.ok(u.id && u.name && u.commander && u.strength && u.mission);
        assert.ok(['ussr', 'allies', 'axis'].includes(u.side));
        assert.ok(tac.sides[u.side], `${ph.id} unit ${u.id} side ${u.side} not in battle sides`);
        assert.ok(Math.abs(u.lon - tac.center[1]) < 15, `unit ${u.id} lon (${u.lon}) too far from battle center (${tac.center[1]}) — possible antimeridian bug!`);
        unitById.set(u.id, u);
      }
      for (const arr of ph.arrows) {
        assert.ok(arr.coords.length >= 2);
        assert.ok(arr.side && tac.sides[arr.side], `${ph.id} arrow "${arr.label}" missing/invalid side`);
        assert.ok(arr.kind && validKinds.has(arr.kind), `${ph.id} arrow "${arr.label}" invalid kind ${arr.kind}`);
        assert.ok(arr.unitId && unitById.has(arr.unitId), `${ph.id} arrow "${arr.label}" missing valid unitId`);
        assert.equal(unitById.get(arr.unitId).side, arr.side, `${ph.id} arrow "${arr.label}" side must match linked unit`);
        for (const pt of arr.coords) {
          assert.ok(Math.abs(pt[1] - tac.center[1]) < 15, `arrow ${arr.label} pt lon (${pt[1]}) too far from center (${tac.center[1]})`);
        }
      }
      for (const pk of (ph.pockets || [])) {
        assert.ok(pk.trappedSide && tac.sides[pk.trappedSide], `${ph.id} pocket "${pk.label}" invalid trappedSide`);
        assert.ok(pk.encirclerSide && tac.sides[pk.encirclerSide], `${ph.id} pocket "${pk.label}" invalid encirclerSide`);
        assert.notEqual(pk.trappedSide, pk.encirclerSide, `${ph.id} pocket "${pk.label}" trappedSide and encirclerSide must differ`);
      }
      const lms = (ph.landmarks && ph.landmarks.length) ? ph.landmarks : (tac.landmarks || []);
      for (const lm of lms) {
        assert.ok(lm.name && typeof lm.lat === 'number' && typeof lm.lon === 'number', `${ph.id} invalid landmark`);
        assert.ok(Math.abs(lm.lon - tac.center[1]) < 15, `landmark ${lm.name} lon (${lm.lon}) too far from center (${tac.center[1]})`);
      }
    }
  }
});

test('tactical_engine resolves faction-coded arrow styles and separates opposing/parallel curves', () => {
  const midway = tacticalData.TACTICAL_BATTLES.midway;
  const p3 = midway.phases[2];
  const usStrike = tacticalEngineMod.resolveArrowMeta(p3.arrows[0], midway);
  const jpStrike = tacticalEngineMod.resolveArrowMeta(p3.arrows[2], midway);
  assert.equal(usStrike.side, 'allies');
  assert.equal(usStrike.sideLabel, 'США');
  assert.equal(usStrike.style.color, '#38bdf8');
  assert.equal(usStrike.kind, 'air_strike');
  assert.equal(jpStrike.side, 'axis');
  assert.equal(jpStrike.sideLabel, 'Япония');
  assert.equal(jpStrike.style.color, '#f59e0b');
  assert.equal(jpStrike.kind, 'air_strike');
  assert.notEqual(usStrike.style.color, jpStrike.style.color, 'Opposing air strikes must use distinct faction colors');

  // Midway Phase 3 has 2 parallel US strikes + 1 opposing Japanese strike: all 3 midpoints must separate cleanly WITHOUT crossing
  const mwCurves = tacticalEngineMod.computePhaseArrowCurves(p3.arrows);
  assert.equal(mwCurves.length, 3);
  const mid = (pts) => pts[Math.floor(pts.length / 2)];
  const d01 = Math.hypot(mid(mwCurves[0])[0] - mid(mwCurves[1])[0], mid(mwCurves[0])[1] - mid(mwCurves[1])[1]);
  const d02 = Math.hypot(mid(mwCurves[0])[0] - mid(mwCurves[2])[0], mid(mwCurves[0])[1] - mid(mwCurves[2])[1]);
  const d12 = Math.hypot(mid(mwCurves[1])[0] - mid(mwCurves[2])[0], mid(mwCurves[1])[1] - mid(mwCurves[2])[1]);
  assert.ok(d01 > 0.15 && d02 > 0.45 && d12 > 0.30, `Midway P3 curves should separate cleanly, got d01=${d01.toFixed(3)}, d02=${d02.toFixed(3)}, d12=${d12.toFixed(3)}`);
  assert.ok(mid(mwCurves[2])[0] > mid(mwCurves[1])[0] && mid(mwCurves[1])[0] > mid(mwCurves[0])[0],
    `Midway P3 Hiryu counterstrike (${mid(mwCurves[2])[0].toFixed(3)}) must stay north of US dive-bomber arcs (${mid(mwCurves[1])[0].toFixed(3)}, ${mid(mwCurves[0])[0].toFixed(3)}) without crossing`);

  // Stalingrad Phase 3 opposing arrows (Manstein vs 2nd Guards) must separate perpendicularly much wider than straight lines
  const stalP3 = tacticalData.TACTICAL_BATTLES.stalingrad.phases[2];
  const stCurves = tacticalEngineMod.computePhaseArrowCurves(stalP3.arrows);
  const a2 = stalP3.arrows[2].coords;
  const a3 = stalP3.arrows[3].coords;
  const dx = a2[1][1] - a2[0][1];
  const dy = a2[1][0] - a2[0][0];
  const segLen = Math.hypot(dx, dy);
  const nx = dy / segLen;
  const ny = -dx / segLen;
  const rawMid = (coords) => [(coords[0][0] + coords[coords.length - 1][0]) / 2, (coords[0][1] + coords[coords.length - 1][1]) / 2];
  const m2r = rawMid(a2);
  const m3r = rawMid(a3);
  const m2c = mid(stCurves[2]);
  const m3c = mid(stCurves[3]);
  const perpRaw = Math.abs((m2r[1] - m3r[1]) * nx + (m2r[0] - m3r[0]) * ny);
  const perpCurved = Math.abs((m2c[1] - m3c[1]) * nx + (m2c[0] - m3c[0]) * ny);
  assert.ok(perpCurved > perpRaw * 3 && perpCurved > 0.1,
    `Opposing arrows in Stalingrad P3 must separate perpendicularly (curved ${perpCurved.toFixed(3)} vs straight ${perpRaw.toFixed(3)})`);
});

test('ALL 24 tactical phases place every unit strictly on its own side of the frontline (or inside its own pocket)', () => {
  const tacMap = tacticalData.TACTICAL_BATTLES;
  const {
    buildSplitTerritoryPolygons,
    pointInPolygon,
    polygonSignedArea,
    distPointToPolylineDeg
  } = tacticalEngineMod;

  for (const [battleId, tac] of Object.entries(tacMap)) {
    for (const ph of tac.phases) {
      let split = null;
      let primaryFl = null;
      if (ph.frontlines && ph.frontlines.length) {
        primaryFl = ph.frontlines[0];
        assert.ok(primaryFl.leftSide && primaryFl.rightSide, `${battleId}/${ph.id} frontline must declare leftSide and rightSide`);
        assert.notEqual(primaryFl.leftSide, primaryFl.rightSide, `${battleId}/${ph.id} leftSide and rightSide must differ`);
        assert.ok(tac.sides[primaryFl.leftSide] && tac.sides[primaryFl.rightSide], `${battleId}/${ph.id} frontline sides must belong to battle`);
        split = buildSplitTerritoryPolygons(primaryFl.coords, 8, 12);
        assert.ok(split, `${battleId}/${ph.id} failed to build split polygons`);
        const leftArea = polygonSignedArea(split.leftPoly);
        const rightArea = polygonSignedArea(split.rightPoly);
        assert.ok(leftArea > 0, `${battleId}/${ph.id} leftPoly should be CCW (+area), got ${leftArea}`);
        assert.ok(rightArea < 0, `${battleId}/${ph.id} rightPoly should be CW (-area), got ${rightArea}`);
        const boxArea = (split.box.maxLon - split.box.minLon) * (split.box.maxLat - split.box.minLat);
        const sumArea = Math.abs(leftArea) + Math.abs(rightArea);
        assert.ok(Math.abs(sumArea - boxArea) / boxArea < 0.01,
          `${battleId}/${ph.id} split polygons must partition bounding box cleanly (sum=${sumArea.toFixed(2)} vs box=${boxArea.toFixed(2)})`);
        // Verify neither split polygon self-intersects (catches ray-crossing bowties)
        const cross = (o, a, b) => (a[1] - o[1]) * (b[0] - o[0]) - (a[0] - o[0]) * (b[1] - o[1]);
        const segsCross = (p1, p2, p3, p4) => {
          const d1 = cross(p3, p4, p1);
          const d2 = cross(p3, p4, p2);
          const d3 = cross(p1, p2, p3);
          const d4 = cross(p1, p2, p4);
          return ((d1 > 1e-9 && d2 < -1e-9) || (d1 < -1e-9 && d2 > 1e-9)) &&
                 ((d3 > 1e-9 && d4 < -1e-9) || (d3 < -1e-9 && d4 > 1e-9));
        };
        for (const [pname, ring] of [['leftPoly', split.leftPoly], ['rightPoly', split.rightPoly]]) {
          const m = ring.length;
          for (let i = 0; i < m; i++) {
            for (let j = i + 2; j < m; j++) {
              if (i === 0 && j === m - 1) continue;
              assert.equal(segsCross(ring[i], ring[(i + 1) % m], ring[j], ring[(j + 1) % m]), false,
                `${battleId}/${ph.id} ${pname} self-intersects between edges ${i} and ${j}`);
            }
          }
        }
      } else {
        assert.ok(ph.backgroundSide && tac.sides[ph.backgroundSide], `${battleId}/${ph.id} without open frontline must define valid backgroundSide`);
      }

      const minClearanceDeg = (ph.zoom || tac.zoom) >= 11 ? 0.005 : ((ph.zoom || tac.zoom) >= 9 ? 0.025 : 0.05);

      for (const u of ph.units) {
        let pocketHit = null;
        for (const pk of (ph.pockets || [])) {
          if (pointInPolygon(u.lat, u.lon, pk.coords)) {
            pocketHit = pk;
            break;
          }
        }
        let actualSide = null;
        if (pocketHit) {
          actualSide = pocketHit.trappedSide;
        } else if (ph.backgroundSide) {
          actualSide = ph.backgroundSide;
        } else if (split) {
          if (pointInPolygon(u.lat, u.lon, split.leftPoly)) actualSide = primaryFl.leftSide;
          else if (pointInPolygon(u.lat, u.lon, split.rightPoly)) actualSide = primaryFl.rightSide;
        }
        assert.equal(actualSide, u.side,
          `${battleId}/${ph.id} unit ${u.id} (${u.name}, side=${u.side}) is geometrically on ${actualSide} side!`);

        if (!pocketHit && primaryFl) {
          const d = distPointToPolylineDeg(u.lat, u.lon, primaryFl.coords);
          assert.ok(d >= minClearanceDeg,
            `${battleId}/${ph.id} unit ${u.id} sits too close to frontline (dist=${d.toFixed(4)}° < ${minClearanceDeg}°)`);
        }
      }
    }
  }

  // Historical city-side regression assertions for Kursk (Orel salient in P1 & P2 -> liberated in P3; Kharkov/Belgorod in P4)
  const ku = tacMap.kursk;
  const sideOfPoint = (ph, lat, lon) => {
    const fl = ph.frontlines[0];
    const sp = buildSplitTerritoryPolygons(fl.coords, 8, 12);
    return pointInPolygon(lat, lon, sp.leftPoly) ? fl.leftSide : fl.rightSide;
  };
  // Orel (52.967, 36.069), Kursk (51.737, 36.187), Ponyri (52.313, 36.3), Belgorod (50.595, 36.587), Kharkov (49.993, 36.23)
  assert.equal(sideOfPoint(ku.phases[0], 52.967, 36.069), 'axis', 'Kursk P1: Orel must be inside German salient');
  assert.equal(sideOfPoint(ku.phases[0], 51.737, 36.187), 'ussr', 'Kursk P1: Kursk must be USSR');
  assert.equal(sideOfPoint(ku.phases[0], 52.313, 36.300), 'ussr', 'Kursk P1: Ponyri must be USSR');
  assert.equal(sideOfPoint(ku.phases[0], 50.595, 36.587), 'axis', 'Kursk P1: Belgorod must be Axis');
  assert.equal(sideOfPoint(ku.phases[1], 52.967, 36.069), 'axis', 'Kursk P2: Orel must remain inside German salient so P3 ghost matches');
  assert.equal(sideOfPoint(ku.phases[2], 52.967, 36.069), 'ussr', 'Kursk P3: Orel must be liberated (USSR) by Aug 18');
  assert.equal(sideOfPoint(ku.phases[3], 50.595, 36.587), 'ussr', 'Kursk P4: Belgorod must be liberated (USSR)');
  assert.equal(sideOfPoint(ku.phases[3], 49.993, 36.230), 'ussr', 'Kursk P4: Kharkov must be liberated (USSR)');

  // Normandy D-Day P1: Cherbourg still German; P2: Cherbourg Allied
  const nm = tacMap.normandy;
  assert.equal(sideOfPoint(nm.phases[0], 49.633, -1.622), 'axis', 'Normandy P1: Cherbourg must remain German on June 6');
  assert.equal(sideOfPoint(nm.phases[1], 49.633, -1.622), 'allies', 'Normandy P2: Cherbourg must be Allied by July');
});

test('FORCES_BALANCE computes conserved spherical land areas and valid military metrics for all 73 months', () => {
  const byYm = {};
  for (const m of timeline.MONTHS) {
    const bal = forcesBalance.getMonthBalance(m, worldData);
    assert.ok(bal, `missing balance for ${m.month}`);
    byYm[m.month] = bal;

    // Total mapped land area must be ~132.77M km² and strictly conserved across all buckets
    assert.ok(bal.totalLandKm2 > 130_000_000 && bal.totalLandKm2 < 136_000_000,
      `unexpected totalLandKm2 at ${m.month}: ${bal.totalLandKm2}`);
    const bucketSum = bal.sides.allies.areaKm2 + bal.sides.ussr.areaKm2 + bal.sides.china.areaKm2 +
      bal.sides.axis.areaKm2 + bal.vichyAreaKm2 + bal.neutralAreaKm2;
    assert.ok(Math.abs(bucketSum - bal.totalLandKm2) <= 10,
      `land area conservation violated at ${m.month}: sum=${bucketSum} vs total=${bal.totalLandKm2}`);

    // All military metrics must be non-negative finite integers
    for (const sk of ['allies', 'ussr', 'china', 'axis']) {
      const s = bal.sides[sk];
      assert.ok(Number.isFinite(s.areaKm2) && s.areaKm2 >= 0, `${m.month}/${sk} invalid areaKm2`);
      assert.ok(Number.isFinite(s.troopsK) && s.troopsK >= 0, `${m.month}/${sk} invalid troopsK`);
      assert.ok(Number.isFinite(s.tanks) && s.tanks >= 0, `${m.month}/${sk} invalid tanks`);
      assert.ok(Number.isFinite(s.aircraft) && s.aircraft >= 0, `${m.month}/${sk} invalid aircraft`);
      assert.ok(Number.isFinite(s.warships) && s.warships >= 0, `${m.month}/${sk} invalid warships`);
      assert.ok(s.powersNote && s.powersNote.length >= 8, `${m.month}/${sk} missing powersNote`);
    }

    // USSR prewar flag flips cleanly on 1941-06
    assert.equal(bal.ussrPrewar, m.month < '1941-06');
    assert.equal(bal.coalition.includesUssr, m.month >= '1941-06');
  }

  // Key historical inflection checks
  assert.ok(byYm['1940-07'].vichyAreaKm2 > 10_000_000, 'July 1940 must reflect Vichy territories');
  assert.ok(byYm['1941-12'].sides.allies.troopsK > byYm['1941-11'].sides.allies.troopsK + 1500, 'US entry must boost Allied troops in Dec 1941');
  assert.ok(byYm['1941-12'].sides.allies.aircraft > byYm['1941-11'].sides.allies.aircraft * 1.8, 'US entry must boost Allied aircraft in Dec 1941');
  assert.ok(byYm['1942-11'].sides.axis.areaKm2 > 14_000_000, 'Nov 1942 Axis territorial peak > 14M km²');
  assert.ok(byYm['1945-05'].sides.axis.troopsK < byYm['1945-04'].sides.axis.troopsK - 3500, 'German capitulation in May 1945 must slash Axis troops');
  assert.equal(byYm['1945-09'].sides.axis.areaKm2, 0, 'Sept 1945 Axis controlled area must be 0');
  assert.equal(byYm['1945-09'].sides.axis.troopsK, 0, 'Sept 1945 Axis troops must be 0');
  assert.equal(byYm['1945-09'].sides.axis.tanks, 0, 'Sept 1945 Axis tanks must be 0');
  assert.equal(byYm['1945-09'].sides.axis.aircraft, 0, 'Sept 1945 Axis aircraft must be 0');
  assert.equal(byYm['1945-09'].sides.axis.warships, 0, 'Sept 1945 Axis warships must be 0');
});
