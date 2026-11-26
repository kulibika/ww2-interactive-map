// Monthly Balance of Forces (1939-09 to 1945-09):
// 1. Live spherical land-area computation from WORLD_1939 + monthly occupation zones (100% synced with map colors)
// 2. Historical active military strength (troops, tanks/SPGs, combat aircraft, major warships & submarines)
// Pure local UMD script — 100% file:// offline compatible, no XHR/HTTP
(function (root) {
  var EARTH_RADIUS_KM = 6371.0088;
  var DEG_TO_RAD = Math.PI / 180;

  // Exact WGS84 spherical polygon excess area in km²
  function ringAreaKm2(ring) {
    if (!ring || ring.length < 3) return 0;
    var sum = 0;
    var n = ring.length;
    for (var i = 0; i < n; i++) {
      var p1 = ring[i];
      var p2 = ring[(i + 1) % n];
      sum += (p2[0] - p1[0]) * DEG_TO_RAD * (2 + Math.sin(p1[1] * DEG_TO_RAD) + Math.sin(p2[1] * DEG_TO_RAD));
    }
    return Math.abs(sum * EARTH_RADIUS_KM * EARTH_RADIUS_KM / 2);
  }

  function polygonAreaKm2(coords) {
    if (!coords || !coords.length) return 0;
    var a = ringAreaKm2(coords[0]);
    for (var i = 1; i < coords.length; i++) {
      a -= ringAreaKm2(coords[i]);
    }
    return a > 0 ? a : 0;
  }

  function geometryAreaKm2(geom) {
    if (!geom) return 0;
    if (geom.type === 'Polygon') return polygonAreaKm2(geom.coordinates);
    if (geom.type === 'MultiPolygon') {
      var total = 0;
      for (var i = 0; i < geom.coordinates.length; i++) {
        total += polygonAreaKm2(geom.coordinates[i]);
      }
      return total;
    }
    if (geom.type === 'GeometryCollection' && geom.geometries) {
      var gc = 0;
      for (var j = 0; j < geom.geometries.length; j++) {
        gc += geometryAreaKm2(geom.geometries[j]);
      }
      return gc;
    }
    return 0;
  }

  var ALLIED_OCC_BY_MONTH = {
    '1943-07': 'sicily_1943_07',
    '1944-06': 'normandy_1944_06',
    '1944-07': 'normandy_1944_07',
    '1945-02': 'germany_1945_02',
    '1945-03': 'germany_1945_03',
    '1945-04': 'germany_1945_04'
  };

  // Precomputed geometry area cache keyed to worldData object
  var cachedWorldRef = null;
  var cachedFeatureAreas = null;
  var cachedTotalLandKm2 = 0;
  var cachedZoneAreas = null;

  function ensureAreaCache(worldData) {
    if (!worldData || !worldData.WORLD_1939) return null;
    if (cachedWorldRef === worldData && cachedFeatureAreas) {
      return {
        features: cachedFeatureAreas,
        totalLandKm2: cachedTotalLandKm2,
        zones: cachedZoneAreas
      };
    }
    var fMap = {};
    var sum = 0;
    var feats = worldData.WORLD_1939.features || [];
    for (var i = 0; i < feats.length; i++) {
      var id = feats[i].properties && feats[i].properties.id;
      if (!id) continue;
      var area = geometryAreaKm2(feats[i].geometry);
      fMap[id] = area;
      sum += area;
    }

    var zones = { east: {}, soviet1945: {}, china: {}, allied: {} };
    var k, ks;
    if (worldData.EAST_OCC_ZONES) {
      ks = Object.keys(worldData.EAST_OCC_ZONES);
      for (k = 0; k < ks.length; k++) zones.east[ks[k]] = geometryAreaKm2(worldData.EAST_OCC_ZONES[ks[k]]);
    }
    if (worldData.SOVIET_1945_ZONES) {
      ks = Object.keys(worldData.SOVIET_1945_ZONES);
      for (k = 0; k < ks.length; k++) zones.soviet1945[ks[k]] = geometryAreaKm2(worldData.SOVIET_1945_ZONES[ks[k]]);
    }
    if (worldData.CHINA_OCC_ZONES) {
      ks = Object.keys(worldData.CHINA_OCC_ZONES);
      for (k = 0; k < ks.length; k++) zones.china[ks[k]] = geometryAreaKm2(worldData.CHINA_OCC_ZONES[ks[k]]);
    }
    if (worldData.ALLIED_OCC_ZONES) {
      ks = Object.keys(worldData.ALLIED_OCC_ZONES);
      for (k = 0; k < ks.length; k++) zones.allied[ks[k]] = geometryAreaKm2(worldData.ALLIED_OCC_ZONES[ks[k]]);
    }

    cachedWorldRef = worldData;
    cachedFeatureAreas = fMap;
    cachedTotalLandKm2 = sum;
    cachedZoneAreas = zones;
    return { features: fMap, totalLandKm2: sum, zones: zones };
  }

  // Compute land areas (km² & %) strictly matching rendered political polygons + occupation zones
  function computeMonthTerritoryAreas(monthObj, worldData) {
    var wd = worldData || root.WW2_WORLD_DATA;
    var cache = ensureAreaCache(wd);
    var out = {
      totalKm2: cache ? cache.totalLandKm2 : 0,
      alliesKm2: 0,
      ussrKm2: 0,
      chinaKm2: 0,
      axisKm2: 0,
      vichyKm2: 0,
      neutralKm2: 0
    };
    if (!cache || !monthObj || !monthObj.factions) return out;

    var factions = monthObj.factions;
    var ids = Object.keys(cache.features);
    for (var i = 0; i < ids.length; i++) {
      var id = ids[i];
      var a = cache.features[id];
      var fac = factions[id] || 'neutral';
      if (fac === 'allies' || fac === 'allies_occupied') {
        out.alliesKm2 += a;
      } else if (fac === 'ussr' || fac === 'ussr_prewar') {
        out.ussrKm2 += a;
      } else if (fac === 'china') {
        out.chinaKm2 += a;
      } else if (fac === 'axis' || fac === 'axis_occupied') {
        out.axisKm2 += a;
      } else if (fac === 'vichy') {
        out.vichyKm2 += a;
      } else {
        out.neutralKm2 += a;
      }
    }

    var ym = monthObj.month;
    var z;
    if (cache.zones.east[ym]) {
      z = Math.min(out.ussrKm2, cache.zones.east[ym]);
      out.ussrKm2 -= z;
      out.axisKm2 += z;
    }
    if (cache.zones.soviet1945[ym]) {
      z = Math.min(out.axisKm2, cache.zones.soviet1945[ym]);
      out.axisKm2 -= z;
      out.ussrKm2 += z;
    }
    if (ym < '1945-09') {
      var czKey = ym >= '1944-05' ? 'ichigo' : 'base';
      if (cache.zones.china[czKey]) {
        z = Math.min(out.chinaKm2, cache.zones.china[czKey]);
        out.chinaKm2 -= z;
        out.axisKm2 += z;
      }
    }
    var alKey = ALLIED_OCC_BY_MONTH[ym];
    if (alKey && cache.zones.allied[alKey]) {
      z = Math.min(out.axisKm2, cache.zones.allied[alKey]);
      out.axisKm2 -= z;
      out.alliesKm2 += z;
    }
    return out;
  }

  // Historical anchor snapshots (troopsK = thousands of active uniformed personnel;
  // tanks = combat & reserve tanks/SPGs; aircraft = combat aircraft; warships = capital ships, carriers, cruisers, destroyers & subs)
  var FORCE_ANCHORS = [
    {
      ym: '1939-09',
      allies: { troopsK: 6900, tanks: 5200, aircraft: 6800, warships: 520 },
      ussr:   { troopsK: 2400, tanks: 19000, aircraft: 12500, warships: 235 },
      axis:   { troopsK: 6500, tanks: 5900, aircraft: 9400, warships: 490 },
      china:  { troopsK: 3100, tanks: 120, aircraft: 320, warships: 10 }
    },
    {
      ym: '1940-05',
      allies: { troopsK: 7300, tanks: 5800, aircraft: 7600, warships: 535 },
      ussr:   { troopsK: 3600, tanks: 21000, aircraft: 15000, warships: 260 },
      axis:   { troopsK: 7500, tanks: 6500, aircraft: 10600, warships: 510 },
      china:  { troopsK: 3400, tanks: 130, aircraft: 310, warships: 10 }
    },
    {
      ym: '1940-06',
      allies: { troopsK: 3800, tanks: 2400, aircraft: 5000, warships: 410 },
      ussr:   { troopsK: 3900, tanks: 21400, aircraft: 15800, warships: 265 },
      axis:   { troopsK: 9200, tanks: 6600, aircraft: 11000, warships: 515 },
      china:  { troopsK: 3450, tanks: 130, aircraft: 300, warships: 10 }
    },
    {
      ym: '1940-07',
      allies: { troopsK: 2550, tanks: 1400, aircraft: 4200, warships: 355 },
      ussr:   { troopsK: 4100, tanks: 21600, aircraft: 16200, warships: 268 },
      axis:   { troopsK: 9500, tanks: 6800, aircraft: 11200, warships: 520 },
      china:  { troopsK: 3500, tanks: 130, aircraft: 300, warships: 10 }
    },
    {
      ym: '1941-05',
      allies: { troopsK: 3900, tanks: 3800, aircraft: 7800, warships: 395 },
      ussr:   { troopsK: 5100, tanks: 23100, aircraft: 19500, warships: 282 },
      axis:   { troopsK: 11800, tanks: 8400, aircraft: 12800, warships: 560 },
      china:  { troopsK: 3780, tanks: 140, aircraft: 280, warships: 10 }
    },
    {
      ym: '1941-06',
      allies: { troopsK: 4000, tanks: 4100, aircraft: 8200, warships: 400 },
      ussr:   { troopsK: 5500, tanks: 23100, aircraft: 20000, warships: 285 },
      axis:   { troopsK: 13500, tanks: 9200, aircraft: 13800, warships: 570 },
      china:  { troopsK: 3800, tanks: 140, aircraft: 280, warships: 10 }
    },
    {
      ym: '1941-11',
      allies: { troopsK: 4400, tanks: 6200, aircraft: 10500, warships: 430 },
      ussr:   { troopsK: 7500, tanks: 7500, aircraft: 10500, warships: 245 },
      axis:   { troopsK: 14400, tanks: 8300, aircraft: 13900, warships: 625 },
      china:  { troopsK: 3980, tanks: 140, aircraft: 260, warships: 10 }
    },
    {
      ym: '1941-12',
      allies: { troopsK: 6600, tanks: 9800, aircraft: 21500, warships: 820 },
      ussr:   { troopsK: 8000, tanks: 7700, aircraft: 12000, warships: 240 },
      axis:   { troopsK: 14900, tanks: 8100, aircraft: 14200, warships: 640 },
      china:  { troopsK: 4000, tanks: 150, aircraft: 260, warships: 10 }
    },
    {
      ym: '1942-06',
      allies: { troopsK: 9200, tanks: 16500, aircraft: 33000, warships: 890 },
      ussr:   { troopsK: 10900, tanks: 13500, aircraft: 18500, warships: 230 },
      axis:   { troopsK: 16100, tanks: 9800, aircraft: 15600, warships: 700 },
      china:  { troopsK: 4200, tanks: 170, aircraft: 320, warships: 10 }
    },
    {
      ym: '1942-11',
      allies: { troopsK: 11800, tanks: 24000, aircraft: 46000, warships: 980 },
      ussr:   { troopsK: 10600, tanks: 16500, aircraft: 22000, warships: 220 },
      axis:   { troopsK: 16600, tanks: 11200, aircraft: 16200, warships: 750 },
      china:  { troopsK: 4400, tanks: 190, aircraft: 380, warships: 10 }
    },
    {
      ym: '1943-07',
      allies: { troopsK: 15200, tanks: 35000, aircraft: 68000, warships: 1240 },
      ussr:   { troopsK: 11500, tanks: 22000, aircraft: 29000, warships: 212 },
      axis:   { troopsK: 16400, tanks: 13600, aircraft: 18200, warships: 760 },
      china:  { troopsK: 4650, tanks: 240, aircraft: 480, warships: 10 }
    },
    {
      ym: '1943-08',
      allies: { troopsK: 15500, tanks: 36500, aircraft: 71000, warships: 1270 },
      ussr:   { troopsK: 11450, tanks: 21700, aircraft: 30000, warships: 211 },
      axis:   { troopsK: 16200, tanks: 13400, aircraft: 18000, warships: 745 },
      china:  { troopsK: 4680, tanks: 250, aircraft: 500, warships: 10 }
    },
    {
      ym: '1943-09',
      allies: { troopsK: 15900, tanks: 38000, aircraft: 74000, warships: 1340 },
      ussr:   { troopsK: 11400, tanks: 21500, aircraft: 31000, warships: 210 },
      axis:   { troopsK: 14200, tanks: 11800, aircraft: 15400, warships: 635 },
      china:  { troopsK: 4700, tanks: 260, aircraft: 520, warships: 10 }
    },
    {
      ym: '1944-06',
      allies: { troopsK: 18400, tanks: 48000, aircraft: 102000, warships: 1620 },
      ussr:   { troopsK: 11300, tanks: 28500, aircraft: 40000, warships: 215 },
      axis:   { troopsK: 14600, tanks: 14800, aircraft: 18500, warships: 610 },
      china:  { troopsK: 5000, tanks: 320, aircraft: 680, warships: 11 }
    },
    {
      ym: '1944-08',
      allies: { troopsK: 18700, tanks: 49500, aircraft: 106000, warships: 1700 },
      ussr:   { troopsK: 11320, tanks: 30000, aircraft: 42000, warships: 217 },
      axis:   { troopsK: 14300, tanks: 14400, aircraft: 18200, warships: 590 },
      china:  { troopsK: 5080, tanks: 340, aircraft: 740, warships: 11 }
    },
    {
      ym: '1944-09',
      allies: { troopsK: 18900, tanks: 50200, aircraft: 108000, warships: 1740 },
      ussr:   { troopsK: 11350, tanks: 30800, aircraft: 43000, warships: 218 },
      axis:   { troopsK: 13200, tanks: 13200, aircraft: 17200, warships: 565 },
      china:  { troopsK: 5120, tanks: 350, aircraft: 770, warships: 11 }
    },
    {
      ym: '1944-12',
      allies: { troopsK: 19200, tanks: 52000, aircraft: 112000, warships: 1810 },
      ussr:   { troopsK: 11400, tanks: 33000, aircraft: 45500, warships: 222 },
      axis:   { troopsK: 12800, tanks: 12100, aircraft: 16200, warships: 520 },
      china:  { troopsK: 5200, tanks: 380, aircraft: 830, warships: 11 }
    },
    {
      ym: '1945-04',
      allies: { troopsK: 19600, tanks: 54000, aircraft: 115000, warships: 1920 },
      ussr:   { troopsK: 11365, tanks: 35200, aircraft: 47300, warships: 225 },
      axis:   { troopsK: 11600, tanks: 8500, aircraft: 13400, warships: 420 },
      china:  { troopsK: 5300, tanks: 410, aircraft: 900, warships: 12 }
    },
    {
      ym: '1945-05',
      allies: { troopsK: 19500, tanks: 53500, aircraft: 114000, warships: 1930 },
      ussr:   { troopsK: 11365, tanks: 35200, aircraft: 47300, warships: 226 },
      axis:   { troopsK: 6900, tanks: 3100, aircraft: 9800, warships: 90 },
      china:  { troopsK: 5400, tanks: 420, aircraft: 920, warships: 12 }
    },
    {
      ym: '1945-08',
      allies: { troopsK: 18600, tanks: 51000, aircraft: 108000, warships: 1960 },
      ussr:   { troopsK: 11100, tanks: 34500, aircraft: 46000, warships: 228 },
      axis:   { troopsK: 7100, tanks: 2600, aircraft: 10500, warships: 75 },
      china:  { troopsK: 5600, tanks: 450, aircraft: 950, warships: 12 }
    },
    {
      ym: '1945-09',
      allies: { troopsK: 17200, tanks: 49000, aircraft: 102000, warships: 1950 },
      ussr:   { troopsK: 10500, tanks: 34000, aircraft: 45000, warships: 230 },
      axis:   { troopsK: 0, tanks: 0, aircraft: 0, warships: 0 },
      china:  { troopsK: 5600, tanks: 450, aircraft: 950, warships: 12 }
    }
  ];

  function ymToIndex(ym) {
    var parts = String(ym || '1939-09').split('-');
    var y = parseInt(parts[0], 10) || 1939;
    var m = parseInt(parts[1], 10) || 9;
    return (y - 1939) * 12 + (m - 9);
  }

  var ANCHOR_INDEXED = FORCE_ANCHORS.map(function (a) {
    return { idx: ymToIndex(a.ym), data: a };
  });

  function lerpMetric(a, b, t) {
    return Math.round(a + (b - a) * t);
  }

  function interpolateSide(s1, s2, t) {
    return {
      troopsK: lerpMetric(s1.troopsK, s2.troopsK, t),
      tanks: lerpMetric(s1.tanks, s2.tanks, t),
      aircraft: lerpMetric(s1.aircraft, s2.aircraft, t),
      warships: lerpMetric(s1.warships, s2.warships, t)
    };
  }

  function getInterpolatedForces(ym) {
    var idx = ymToIndex(ym);
    if (idx <= ANCHOR_INDEXED[0].idx) {
      return interpolateSideSet(ANCHOR_INDEXED[0].data, ANCHOR_INDEXED[0].data, 0);
    }
    var last = ANCHOR_INDEXED[ANCHOR_INDEXED.length - 1];
    if (idx >= last.idx) {
      return interpolateSideSet(last.data, last.data, 0);
    }
    for (var i = 0; i < ANCHOR_INDEXED.length - 1; i++) {
      var cur = ANCHOR_INDEXED[i];
      var nxt = ANCHOR_INDEXED[i + 1];
      if (idx >= cur.idx && idx <= nxt.idx) {
        var span = nxt.idx - cur.idx;
        var t = span > 0 ? (idx - cur.idx) / span : 0;
        return interpolateSideSet(cur.data, nxt.data, t);
      }
    }
    return interpolateSideSet(last.data, last.data, 0);
  }

  function interpolateSideSet(a, b, t) {
    return {
      allies: interpolateSide(a.allies, b.allies, t),
      ussr: interpolateSide(a.ussr, b.ussr, t),
      axis: interpolateSide(a.axis, b.axis, t),
      china: interpolateSide(a.china, b.china, t)
    };
  }

  function describePowers(ym) {
    var alliesNote;
    if (ym <= '1939-09') alliesNote = 'Великобритания, Франция, Польша, Содружество';
    else if (ym <= '1940-06') alliesNote = 'Великобритания, Франция, Содружество, Бельгия, Нидерланды';
    else if (ym < '1941-12') alliesNote = 'Британская империя, Свободная Франция, союзные силы в изгнании';
    else if (ym < '1943-09') alliesNote = 'США, Британская империя, Свободная Франция, Канада, Австралия';
    else alliesNote = 'США, Британская империя, Франция, Канада, Австралия, союзники';

    var ussrNote = ym < '1941-06'
      ? 'РККА и ВМФ (до вступления в войну с Германией; Монголия)'
      : 'РККА и ВМФ СССР (в составе Антигитлеровской коалиции)';

    var axisNote;
    if (ym < '1940-06') axisNote = 'Германия, Япония, Италия (мобилизация), Словакия';
    else if (ym < '1941-06') axisNote = 'Германия, Италия, Япония, европейские сателлиты';
    else if (ym < '1943-09') axisNote = 'Германия, Италия, Япония, Румыния, Венгрия, Финляндия';
    else if (ym < '1944-09') axisNote = 'Германия, Япония, Румыния, Венгрия, Финляндия';
    else if (ym < '1945-05') axisNote = 'Германия, Япония (Венгрия до весны 1945)';
    else if (ym < '1945-09') axisNote = 'Японская империя (после капитуляции Германии 8.05.1945)';
    else axisNote = 'Капитуляция всех держав «Оси» (2.09.1945)';

    var chinaNote = ym < '1945-09'
      ? 'Китайская Республика (НРА и партизанские силы против Японии)'
      : 'Китайская Республика (полное освобождение территории)';

    return {
      allies: alliesNote,
      ussr: ussrNote,
      axis: axisNote,
      china: chinaNote
    };
  }

  function getMonthBalance(monthObj, worldData) {
    if (!monthObj) return null;
    var ym = monthObj.month;
    var ussrPrewar = ym < '1941-06';
    var areas = computeMonthTerritoryAreas(monthObj, worldData);
    var forces = getInterpolatedForces(ym);
    var notes = describePowers(ym);
    var totArea = areas.totalKm2 || 1;

    function buildSide(key, label, shortLabel, color, areaKm2, forceObj, note) {
      return {
        id: key,
        label: label,
        shortLabel: shortLabel,
        color: color,
        areaKm2: Math.round(areaKm2),
        areaPct: (areaKm2 / totArea) * 100,
        troopsK: forceObj.troopsK,
        tanks: forceObj.tanks,
        aircraft: forceObj.aircraft,
        warships: forceObj.warships,
        powersNote: note
      };
    }

    var sides = {
      allies: buildSide('allies', 'Союзники (Запад и Содружество)', 'Союзники', '#2c6da8', areas.alliesKm2, forces.allies, notes.allies),
      ussr: buildSide(
        'ussr',
        ussrPrewar ? 'СССР (до VI.1941)' : 'СССР (РККА и ВМФ)',
        ussrPrewar ? 'СССР (до VI.41)' : 'СССР',
        ussrPrewar ? '#9c4135' : '#c23b2b',
        areas.ussrKm2,
        forces.ussr,
        notes.ussr
      ),
      china: buildSide('china', 'Китайская Республика', 'Китай', '#2a8579', areas.chinaKm2, forces.china, notes.china),
      axis: buildSide('axis', 'Страны «Оси» и союзники', 'Блок «Оси»', '#d97706', areas.axisKm2, forces.axis, notes.axis)
    };

    var includeUssrInCoalition = !ussrPrewar;
    var coalition = {
      label: includeUssrInCoalition ? 'Антигитлеровская коалиция' : 'Союзники и Китай',
      includesUssr: includeUssrInCoalition,
      areaKm2: sides.allies.areaKm2 + sides.china.areaKm2 + (includeUssrInCoalition ? sides.ussr.areaKm2 : 0),
      troopsK: sides.allies.troopsK + sides.china.troopsK + (includeUssrInCoalition ? sides.ussr.troopsK : 0),
      tanks: sides.allies.tanks + sides.china.tanks + (includeUssrInCoalition ? sides.ussr.tanks : 0),
      aircraft: sides.allies.aircraft + sides.china.aircraft + (includeUssrInCoalition ? sides.ussr.aircraft : 0),
      warships: sides.allies.warships + sides.china.warships + (includeUssrInCoalition ? sides.ussr.warships : 0)
    };
    coalition.areaPct = (coalition.areaKm2 / totArea) * 100;

    return {
      month: ym,
      label: monthObj.label,
      phaseTag: monthObj.phaseTag,
      ussrPrewar: ussrPrewar,
      totalLandKm2: Math.round(areas.totalKm2),
      vichyAreaKm2: Math.round(areas.vichyKm2),
      vichyAreaPct: (areas.vichyKm2 / totArea) * 100,
      neutralAreaKm2: Math.round(areas.neutralKm2),
      neutralAreaPct: (areas.neutralKm2 / totArea) * 100,
      sides: sides,
      coalition: coalition,
      axis: sides.axis
    };
  }

  var payload = {
    FORCE_ANCHORS: FORCE_ANCHORS,
    geometryAreaKm2: geometryAreaKm2,
    computeMonthTerritoryAreas: computeMonthTerritoryAreas,
    getMonthBalance: getMonthBalance
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = payload;
  }
  root.WW2_FORCES_BALANCE = payload;
})(typeof window !== 'undefined' ? window : globalThis);
