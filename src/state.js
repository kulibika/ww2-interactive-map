// Pure application state store and selectors (works in browser file:// and Node.js tests)
(function (root) {
  function createStore(deps) {
    var months = (deps && deps.MONTHS) || (root.WW2_TIMELINE && root.WW2_TIMELINE.MONTHS) || [];
    var factionMeta = (deps && deps.FACTION_META) || (root.WW2_TIMELINE && root.WW2_TIMELINE.FACTION_META) || {};
    var battles = (deps && deps.BATTLES) || (root.WW2_BATTLES && root.WW2_BATTLES.BATTLES) || [];
    var tacticalMap = (deps && deps.TACTICAL_BATTLES) || (root.WW2_TACTICAL && root.WW2_TACTICAL.TACTICAL_BATTLES) || {};
    var tacticalLoader = (deps && deps.loadTacticalBattle) || (root.WW2_TACTICAL && root.WW2_TACTICAL.loadTacticalBattle) || null;
    var openTacticalSeq = 0;

    var monthToIndex = {};
    for (var i = 0; i < months.length; i++) {
      monthToIndex[months[i].month] = i;
    }

    var state = {
      mode: 'global', // 'global' | 'tactical'
      sidebarTab: 'overview', // 'overview' | 'balance'
      monthIndex: 0,
      isPlayingGlobal: false,
      playSpeedMs: 950,
      theaterFilter: 'all',
      searchQuery: '',
      selectedBattleId: null,
      selectedRegionId: null,
      activeTacticalId: null,
      loadingTacticalId: null,
      tacticalPhaseIndex: 0,
      isPlayingTactical: false,
      tacticalPlaySpeedMs: 6000,
      tacticalSideFilter: 'all',
      showPrevFrontline: true,
      selectedUnitId: null,
      selectedArrowIndex: null,
      layers: {
        relief: true,
        frontlines: true,
        rivers: true
      }
    };

    var listeners = [];

    function emit(reason) {
      for (var k = 0; k < listeners.length; k++) {
        listeners[k](state, reason);
      }
    }

    function subscribe(fn) {
      listeners.push(fn);
      return function () {
        listeners = listeners.filter(function (l) { return l !== fn; });
      };
    }

    function clampMonth(idx) {
      if (!months.length) return 0;
      return Math.max(0, Math.min(months.length - 1, idx));
    }

    function getCurrentMonth() {
      return months[state.monthIndex] || null;
    }

    function getFactionMeta(factionId) {
      return factionMeta[factionId] || factionMeta.neutral || { id: 'neutral', label: 'Нейтральные', shortLabel: 'Нейтр.', color: '#9c9278', border: '#bfb59b', fillOpacity: 0.5 };
    }

    function getRegionFactionId(regionId) {
      var m = getCurrentMonth();
      if (!m || !m.factions) return 'neutral';
      return m.factions[regionId] || 'neutral';
    }

    function getActiveBattles() {
      var m = getCurrentMonth();
      if (!m) return [];
      var ym = m.month;
      return battles.filter(function (b) {
        if (b.monthStart > ym || b.monthEnd < ym) return false;
        if (state.theaterFilter !== 'all' && b.theater !== state.theaterFilter) return false;
        return true;
      });
    }

    function searchAllBattles(query) {
      var q = (query || '').trim().toLowerCase();
      return battles.filter(function (b) {
        if (!q) return true;
        return b.title.toLowerCase().indexOf(q) !== -1 ||
               b.theaterRu.toLowerCase().indexOf(q) !== -1 ||
               b.sideA.toLowerCase().indexOf(q) !== -1 ||
               b.sideB.toLowerCase().indexOf(q) !== -1 ||
               (b.commandersA && b.commandersA.toLowerCase().indexOf(q) !== -1) ||
               (b.commandersB && b.commandersB.toLowerCase().indexOf(q) !== -1);
      });
    }

    function getBattleById(id) {
      for (var i = 0; i < battles.length; i++) {
        if (battles[i].id === id) return battles[i];
      }
      return null;
    }

    function getSelectedBattle() {
      return state.selectedBattleId ? getBattleById(state.selectedBattleId) : null;
    }

    function getActiveTactical() {
      return state.activeTacticalId ? (tacticalMap[state.activeTacticalId] || null) : null;
    }

    function getCurrentTacticalPhase() {
      var tac = getActiveTactical();
      if (!tac || !tac.phases || !tac.phases.length) return null;
      var idx = Math.max(0, Math.min(tac.phases.length - 1, state.tacticalPhaseIndex));
      return tac.phases[idx];
    }

    function getPreviousTacticalPhase() {
      var tac = getActiveTactical();
      if (!tac || !tac.phases || state.tacticalPhaseIndex <= 0) return null;
      return tac.phases[state.tacticalPhaseIndex - 1] || null;
    }

    function getSelectedUnit() {
      var phase = getCurrentTacticalPhase();
      if (!phase || !state.selectedUnitId) return null;
      for (var i = 0; i < phase.units.length; i++) {
        if (phase.units[i].id === state.selectedUnitId) return phase.units[i];
      }
      return null;
    }

    function getSelectedArrow() {
      var phase = getCurrentTacticalPhase();
      if (!phase || !phase.arrows || state.selectedArrowIndex === null) return null;
      return phase.arrows[state.selectedArrowIndex] || null;
    }

    function setMonthIndex(idx) {
      var next = clampMonth(idx);
      if (next === state.monthIndex) return;
      state.monthIndex = next;
      // If selected battle is no longer active in the new month, deselect cleanly
      if (state.selectedBattleId) {
        var b = getSelectedBattle();
        var ym = months[next].month;
        if (!b || b.monthStart > ym || b.monthEnd < ym) {
          state.selectedBattleId = null;
        }
      }
      emit('month');
    }

    function setMonthByStr(ym) {
      if (ym in monthToIndex) {
        setMonthIndex(monthToIndex[ym]);
      }
    }

    function stepMonth(delta) {
      setMonthIndex(state.monthIndex + delta);
    }

    function setTheaterFilter(theater) {
      state.theaterFilter = theater || 'all';
      if (state.selectedBattleId) {
        var b = getSelectedBattle();
        if (b && state.theaterFilter !== 'all' && b.theater !== state.theaterFilter) {
          state.selectedBattleId = null;
        }
      }
      emit('filter');
    }

    function setSearchQuery(q) {
      state.searchQuery = q || '';
      emit('search');
    }

    function selectBattle(battleId) {
      state.sidebarTab = 'overview';
      state.selectedBattleId = battleId;
      state.selectedRegionId = null;
      emit('selectBattle');
    }

    function jumpToBattle(battleId) {
      var b = getBattleById(battleId);
      if (!b) return null;
      openTacticalSeq++;
      state.loadingTacticalId = null;
      state.sidebarTab = 'overview';
      if (state.mode === 'tactical') {
        state.mode = 'global';
        state.activeTacticalId = null;
        state.selectedUnitId = null;
        state.selectedArrowIndex = null;
        state.tacticalSideFilter = 'all';
        state.isPlayingTactical = false;
      }
      state.isPlayingGlobal = false;
      if (b.monthStart in monthToIndex) {
        state.monthIndex = monthToIndex[b.monthStart];
      }
      if (state.theaterFilter !== 'all' && state.theaterFilter !== b.theater) {
        state.theaterFilter = 'all';
      }
      state.selectedBattleId = b.id;
      state.selectedRegionId = null;
      emit('jumpToBattle');
      return b;
    }

    function selectRegion(regionId) {
      state.sidebarTab = 'overview';
      state.selectedRegionId = regionId;
      state.selectedBattleId = null;
      emit('selectRegion');
    }

    function clearSelection() {
      state.selectedBattleId = null;
      state.selectedRegionId = null;
      emit('clearSelection');
    }

    function setSidebarTab(tab) {
      var next = tab === 'balance' ? 'balance' : 'overview';
      if (state.sidebarTab === next) return;
      state.sidebarTab = next;
      emit('sidebarTab');
    }

    function enterTactical(tacticalId) {
      var tac = tacticalMap[tacticalId];
      if (!tac) return false;
      state.loadingTacticalId = null;
      state.sidebarTab = 'overview';
      state.isPlayingGlobal = false;
      state.isPlayingTactical = false;
      state.mode = 'tactical';
      state.activeTacticalId = tacticalId;
      state.tacticalPhaseIndex = 0;
      state.tacticalSideFilter = 'all';
      state.selectedUnitId = null;
      state.selectedArrowIndex = null;
      state.selectedRegionId = null;
      if (tac.battleId) {
        var b = getBattleById(tac.battleId);
        if (b) {
          state.selectedBattleId = b.id;
          if (state.theaterFilter !== 'all' && state.theaterFilter !== b.theater) {
            state.theaterFilter = 'all';
          }
          var curYm = months[state.monthIndex] ? months[state.monthIndex].month : '';
          if ((curYm < b.monthStart || curYm > b.monthEnd) && (b.monthStart in monthToIndex)) {
            state.monthIndex = monthToIndex[b.monthStart];
          }
        }
      }
      emit('enterTactical');
      return true;
    }

    function openTactical(tacticalId) {
      if (!tacticalId) return Promise.resolve(false);
      if (tacticalMap[tacticalId]) {
        openTacticalSeq++;
        return Promise.resolve(enterTactical(tacticalId));
      }
      if (typeof tacticalLoader !== 'function') {
        return Promise.resolve(false);
      }
      var seq = ++openTacticalSeq;
      state.loadingTacticalId = tacticalId;
      emit('tacticalLoading');
      return Promise.resolve(tacticalLoader(tacticalId)).then(function (battle) {
        if (battle && battle.id) {
          tacticalMap[battle.id] = battle;
        }
        if (seq !== openTacticalSeq) {
          return false;
        }
        state.loadingTacticalId = null;
        return enterTactical(tacticalId);
      }).catch(function () {
        if (seq === openTacticalSeq) {
          state.loadingTacticalId = null;
          emit('tacticalLoadError');
        }
        return false;
      });
    }

    function exitTactical() {
      openTacticalSeq++;
      state.loadingTacticalId = null;
      if (state.mode !== 'tactical') return;
      state.isPlayingTactical = false;
      state.mode = 'global';
      state.activeTacticalId = null;
      state.tacticalPhaseIndex = 0;
      state.tacticalSideFilter = 'all';
      state.selectedUnitId = null;
      state.selectedArrowIndex = null;
      emit('exitTactical');
    }

    function setTacticalPhase(idx) {
      var tac = getActiveTactical();
      if (!tac || !tac.phases.length) return;
      var next = Math.max(0, Math.min(tac.phases.length - 1, idx));
      state.tacticalPhaseIndex = next;
      state.selectedArrowIndex = null;
      // Preserve unit selection if same id exists in new phase, else clear
      if (state.selectedUnitId) {
        var stillExists = tac.phases[next].units.some(function (u) { return u.id === state.selectedUnitId; });
        if (!stillExists) state.selectedUnitId = null;
      }
      emit('tacticalPhase');
    }

    function selectUnit(unitId) {
      state.selectedUnitId = unitId;
      if (unitId) {
        state.selectedArrowIndex = null;
        if (state.tacticalSideFilter !== 'all') {
          var u = getSelectedUnit();
          if (u && u.side && u.side !== state.tacticalSideFilter) {
            state.tacticalSideFilter = 'all';
          }
        }
      }
      emit('selectUnit');
    }

    function selectArrow(idx) {
      var phase = getCurrentTacticalPhase();
      if (idx === null || idx === undefined || !phase || !phase.arrows || idx < 0 || idx >= phase.arrows.length) {
        if (state.selectedArrowIndex === null) return;
        state.selectedArrowIndex = null;
        emit('selectArrow');
        return;
      }
      if (state.selectedArrowIndex === idx) {
        state.selectedArrowIndex = null;
      } else {
        state.selectedArrowIndex = idx;
        state.selectedUnitId = null;
        var chosenArr = phase.arrows[idx];
        if (state.tacticalSideFilter !== 'all' && chosenArr && chosenArr.side && chosenArr.side !== state.tacticalSideFilter) {
          state.tacticalSideFilter = 'all';
        }
      }
      emit('selectArrow');
    }

    function setTacticalSideFilter(side) {
      var next = side || 'all';
      if (state.tacticalSideFilter === next) return;
      state.tacticalSideFilter = next;
      if (next !== 'all') {
        var arr = getSelectedArrow();
        if (arr && arr.side && arr.side !== next) {
          state.selectedArrowIndex = null;
        }
        var u = getSelectedUnit();
        if (u && u.side !== next) {
          state.selectedUnitId = null;
        }
      }
      emit('tacticalFilter');
    }

    function togglePrevFrontline() {
      state.showPrevFrontline = !state.showPrevFrontline;
      emit('tacticalPrevFrontline');
    }

    function setTacticalPlaySpeed(ms) {
      var clamped = Math.max(1500, Math.min(15000, Number(ms) || 6000));
      state.tacticalPlaySpeedMs = clamped;
      emit('tacticalSpeed');
    }

    function toggleLayer(layerKey) {
      if (layerKey in state.layers) {
        state.layers[layerKey] = !state.layers[layerKey];
        emit('layer:' + layerKey);
      }
    }

    function setPlayingGlobal(val) {
      var next = !!val;
      if (state.isPlayingGlobal === next) return;
      state.isPlayingGlobal = next;
      emit('playGlobal');
    }

    function setPlayingTactical(val) {
      var next = !!val;
      if (state.isPlayingTactical === next) return;
      state.isPlayingTactical = next;
      emit('playTactical');
    }

    function setPlaySpeed(ms) {
      state.playSpeedMs = ms;
      emit('speed');
    }

    return {
      state: state,
      months: months,
      battles: battles,
      tacticalMap: tacticalMap,
      subscribe: subscribe,
      getCurrentMonth: getCurrentMonth,
      getFactionMeta: getFactionMeta,
      getRegionFactionId: getRegionFactionId,
      getActiveBattles: getActiveBattles,
      searchAllBattles: searchAllBattles,
      getBattleById: getBattleById,
      getSelectedBattle: getSelectedBattle,
      getActiveTactical: getActiveTactical,
      getCurrentTacticalPhase: getCurrentTacticalPhase,
      getPreviousTacticalPhase: getPreviousTacticalPhase,
      getSelectedUnit: getSelectedUnit,
      getSelectedArrow: getSelectedArrow,
      setMonthIndex: setMonthIndex,
      setMonthByStr: setMonthByStr,
      stepMonth: stepMonth,
      setTheaterFilter: setTheaterFilter,
      setSearchQuery: setSearchQuery,
      selectBattle: selectBattle,
      jumpToBattle: jumpToBattle,
      selectRegion: selectRegion,
      clearSelection: clearSelection,
      setSidebarTab: setSidebarTab,
      enterTactical: enterTactical,
      openTactical: openTactical,
      exitTactical: exitTactical,
      setTacticalPhase: setTacticalPhase,
      selectUnit: selectUnit,
      selectArrow: selectArrow,
      setTacticalSideFilter: setTacticalSideFilter,
      togglePrevFrontline: togglePrevFrontline,
      setTacticalPlaySpeed: setTacticalPlaySpeed,
      toggleLayer: toggleLayer,
      setPlayingGlobal: setPlayingGlobal,
      setPlayingTactical: setPlayingTactical,
      setPlaySpeed: setPlaySpeed
    };
  }

  var payload = { createStore: createStore };
  if (typeof module !== 'undefined' && module.exports) { module.exports = payload; }
  root.WW2_STATE = payload;
})(typeof window !== 'undefined' ? window : globalThis);
