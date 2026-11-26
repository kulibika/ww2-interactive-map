// UI Controller: HUD, timeline bars (global 73-month & tactical phases), tactical key/filters,
// two-way arrow breakdown, sidebar cards, battle search & dynamic legend
(function (root) {
  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  var KIND_LABELS = {
    armor: 'Танковые / мех. войска',
    infantry: 'Общевойсковая армия / пехота',
    naval: 'Военно-морское соединение',
    air: 'Авиационная группа',
    airborne: 'Воздушно-десантные войска'
  };

  var SIDE_LABELS = {
    ussr: 'СССР (РККА)',
    allies: 'Союзники',
    axis: 'Страны Оси',
    china: 'Китайская Республика'
  };

  var DEFAULT_EVENT_CATEGORIES = {
    alliance: { id: 'alliance', label: 'Союзы и блоки', shortLabel: 'Союзы' },
    diplomacy: { id: 'diplomacy', label: 'Дипломатия и договоры', shortLabel: 'Дипломатия' },
    politics: { id: 'politics', label: 'Политика и власть', shortLabel: 'Политика' },
    economy: { id: 'economy', label: 'Экономика и тыл', shortLabel: 'Экономика и тыл' },
    society: { id: 'society', label: 'Общество и наука', shortLabel: 'Общество и наука' }
  };

  var TACTICAL_SPEED_PRESETS = [6000, 3500, 9000];

  function formatTacticalSpeed(ms) {
    var sec = ms / 1000;
    return (Math.round(sec * 10) % 10 === 0 ? String(Math.round(sec)) : sec.toFixed(1)) + ' с';
  }

  var MILESTONES = [
    { month: '1939-09', text: 'IX.39', major: true },
    { month: '1940-06', text: 'VI.40', major: false },
    { month: '1941-06', text: 'VI.41', major: true },
    { month: '1941-12', text: 'XII.41', major: false },
    { month: '1942-11', text: 'XI.42', major: true },
    { month: '1943-07', text: 'VII.43', major: false },
    { month: '1944-06', text: 'VI.44', major: true },
    { month: '1945-05', text: 'V.45', major: false },
    { month: '1945-09', text: 'IX.45', major: true }
  ];

  function createUI(store, mapEngine) {
    var tacMetaMod = root.WW2_TACTICAL_ENGINE || {};
    var SIDE_STYLES = tacMetaMod.SIDE_STYLES || {
      ussr: { color: '#ef4444', bright: '#fca5a5', fill: '#991b1b', badgeBg: '#dc2626', badgeBorder: '#fecaca', badgeText: '#ffffff' },
      allies: { color: '#38bdf8', bright: '#bae6fd', fill: '#1e40af', badgeBg: '#0284c7', badgeBorder: '#bae6fd', badgeText: '#ffffff' },
      axis: { color: '#f59e0b', bright: '#fde68a', fill: '#92400e', badgeBg: '#d97706', badgeBorder: '#fef08a', badgeText: '#0f172a' }
    };
    var UNIT_GLYPHS = tacMetaMod.UNIT_GLYPHS || {};
    var MINI_KIND_ICONS = tacMetaMod.MINI_KIND_ICONS || {};

    function resolveSideLabel(side, tac, useFull) {
      if (tacMetaMod.resolveSideLabel) {
        return tacMetaMod.resolveSideLabel(side, tac, useFull);
      }
      if (tac && tac.sides && tac.sides[side]) {
        return useFull ? (tac.sides[side].label || tac.sides[side].shortLabel) : (tac.sides[side].shortLabel || tac.sides[side].label);
      }
      return SIDE_LABELS[side] || side;
    }

    function resolveArrowMeta(arr, tac) {
      if (tacMetaMod.resolveArrowMeta) {
        return tacMetaMod.resolveArrowMeta(arr, tac);
      }
      var side = (arr && arr.side) || 'axis';
      var st = SIDE_STYLES[side] || SIDE_STYLES.axis;
      return {
        side: side,
        kind: (arr && arr.kind) || 'attack',
        sideLabel: resolveSideLabel(side, tac, false),
        sideFullLabel: resolveSideLabel(side, tac, true),
        kindLabel: 'Наступление',
        style: st,
        kindMeta: { label: 'Наступление', miniIcon: '' }
      };
    }

    var worldFeaturesById = {};
    var worldFeatures = (root.WW2_WORLD_DATA && root.WW2_WORLD_DATA.WORLD_1939 && root.WW2_WORLD_DATA.WORLD_1939.features) || [];
    for (var i = 0; i < worldFeatures.length; i++) {
      worldFeaturesById[worldFeatures[i].properties.id] = worldFeatures[i].properties;
    }
    var eventCatMeta = (root.WW2_TIMELINE && root.WW2_TIMELINE.EVENT_CATEGORY_META) || DEFAULT_EVENT_CATEGORIES;

    function renderMonthEventsHTML(events, excludeRegionId) {
      if (!events || !events.length) return '';
      var out = '<div class="month-events-list">';
      for (var ei = 0; ei < events.length; ei++) {
        var ev = events[ei];
        var catKey = (ev.category && eventCatMeta[ev.category]) ? ev.category : 'diplomacy';
        var catInfo = eventCatMeta[catKey] || { shortLabel: 'Событие' };
        out += '<div class="month-event-card month-event-card--' + esc(catKey) + '" data-event-category="' + esc(catKey) + '">' +
          '<div class="month-event-meta">' +
            '<span class="event-cat-pill event-cat-pill--' + esc(catKey) + '">' + esc(catInfo.shortLabel) + '</span>' +
            (ev.date ? '<span class="month-event-date">' + esc(ev.date) + '</span>' : '') +
          '</div>' +
          '<div class="month-event-title">' + esc(ev.title) + '</div>' +
          '<div class="month-event-detail">' + esc(ev.detail) + '</div>';

        if (Array.isArray(ev.regionIds) && ev.regionIds.length) {
          var chips = '';
          for (var ri = 0; ri < ev.regionIds.length; ri++) {
            var rid = ev.regionIds[ri];
            if (excludeRegionId && rid === excludeRegionId) continue;
            var rProps = worldFeaturesById[rid];
            if (!rProps) continue;
            chips += '<button type="button" class="event-region-chip" data-select-region="' + esc(rid) + '" title="Показать регион на карте">' +
              esc(rProps.nameRu) +
              '</button>';
          }
          if (chips) {
            out += '<div class="month-event-regions">' + chips + '</div>';
          }
        }
        out += '</div>';
      }
      out += '</div>';
      return out;
    }

    function wireEventRegionChips() {
      var rChips = elSidebarBody.querySelectorAll('[data-select-region]');
      for (var rc = 0; rc < rChips.length; rc++) {
        rChips[rc].addEventListener('click', function () {
          var rid = this.getAttribute('data-select-region');
          if (!rid) return;
          store.selectRegion(rid);
          if (mapEngine && mapEngine.flyToRegion) {
            mapEngine.flyToRegion(rid);
          }
        });
      }
    }

    // DOM elements
    var elMonthLabel = document.getElementById('hud-month-label');
    var elPhaseTag = document.getElementById('hud-phase-tag');
    var elGlobalBar = document.getElementById('global-timeline-bar');
    var elTacticalBar = document.getElementById('tactical-timeline-bar');
    var elSlider = document.getElementById('global-slider');
    var elMilestones = document.getElementById('timeline-milestones');
    var elTickerText = document.getElementById('timeline-ticker-text');
    var elPlayGlobalBtn = document.getElementById('btn-play-global');
    var elSpeedBtn = document.getElementById('btn-speed-global');
    var elPrevMonthBtn = document.getElementById('btn-prev-month');
    var elNextMonthBtn = document.getElementById('btn-next-month');

    var elTacTitle = document.getElementById('tac-bar-title');
    var elTacSteps = document.getElementById('tac-phase-steps');
    var elTacPlayBtn = document.getElementById('btn-play-tactical');
    var elTacSpeedBtn = document.getElementById('btn-speed-tactical');
    var elTacPrevBtn = document.getElementById('btn-prev-phase');
    var elTacNextBtn = document.getElementById('btn-next-phase');
    var elExitTacBtn = document.getElementById('btn-exit-tactical');

    var elSidebar = document.getElementById('sidebar-panel');
    var elSidebarBody = document.getElementById('sidebar-body');
    var elSidebarTabs = document.getElementById('sidebar-tabs');
    var elSidebarTabBtns = document.querySelectorAll('[data-sidebar-tab]');
    var elSidebarTacTitle = document.getElementById('sidebar-tac-title');
    var elSidebarToggle = document.getElementById('btn-toggle-sidebar');

    var elTheaterCluster = document.getElementById('hud-theater-cluster');
    var elTacticalKey = document.getElementById('hud-tactical-key');
    var elTheaterBtns = document.querySelectorAll('[data-theater]');
    var elLayerRelief = document.getElementById('btn-layer-relief');
    var elLayerFronts = document.getElementById('btn-layer-frontlines');
    var elLayerRivers = document.getElementById('btn-layer-rivers');
    var elLegendBtn = document.getElementById('btn-toggle-legend');
    var elLegendBox = document.getElementById('legend-popover');
    var elLegendTitle = document.getElementById('legend-title');
    var elLegendItems = document.getElementById('legend-items');

    var elSearchInput = document.getElementById('battle-search-input');
    var elSearchResults = document.getElementById('battle-search-results');
    var elTacQuickBtns = document.querySelectorAll('[data-jump-tac]');

    var elAppShell = document.getElementById('app-shell');
    var elHudTop = document.querySelector('.hud-top');

    var lastLegendKey = null;
    var lastTacStepsKey = null;
    var lastTacHudKey = null;
    var resizeOverlayTimer = null;

    function updateLayoutInsets() {
      if (!elAppShell || !elHudTop) return;
      var hudH = Math.ceil(elHudTop.getBoundingClientRect().height);
      var activeBar = store.state.mode === 'tactical' ? elTacticalBar : elGlobalBar;
      var barH = activeBar ? Math.ceil(activeBar.getBoundingClientRect().height) : 88;
      elAppShell.style.setProperty('--hud-top-offset', (hudH + 18) + 'px');
      elAppShell.style.setProperty('--bar-bottom-offset', (barH + 18) + 'px');
    }

    if (typeof ResizeObserver !== 'undefined') {
      var ro = new ResizeObserver(updateLayoutInsets);
      if (elHudTop) ro.observe(elHudTop);
      if (elGlobalBar) ro.observe(elGlobalBar);
      if (elTacticalBar) ro.observe(elTacticalBar);
    }
    window.addEventListener('resize', function () {
      updateLayoutInsets();
      if (store.state.mode === 'tactical' && mapEngine.rebuildTacticalOverlays) {
        if (resizeOverlayTimer) clearTimeout(resizeOverlayTimer);
        resizeOverlayTimer = setTimeout(function () {
          mapEngine.rebuildTacticalOverlays();
        }, 120);
      }
    });

    if (window.innerWidth <= 720 && elSidebar && !elSidebar.classList.contains('is-collapsed')) {
      elSidebar.classList.add('is-collapsed');
      elSidebarToggle.classList.remove('is-active');
      elSidebarToggle.textContent = '◀ Сводка';
    }

    // Dynamic Legend: switches cleanly between Global and Tactical modes
    function renderLegend() {
      var isTac = store.state.mode === 'tactical';
      var tac = isTac ? store.getActiveTactical() : null;
      var key = isTac && tac ? ('tac:' + tac.id) : 'global';
      if (key === lastLegendKey) return;
      lastLegendKey = key;

      if (isTac && tac) {
        if (elLegendTitle) elLegendTitle.textContent = 'Обозначения тактической карты';
        var sidesObj = tac.sides || {
          ussr: { label: 'СССР (РККА)', shortLabel: 'СССР' },
          axis: { label: 'Вермахт (Ось)', shortLabel: 'Вермахт' }
        };
        var sideKeys = Object.keys(sidesObj);
        var primarySideSt = SIDE_STYLES[sideKeys[0]] || SIDE_STYLES.ussr;
        var secondarySideSt = SIDE_STYLES[sideKeys[1]] || SIDE_STYLES.axis;
        var tHtml = '<div class="legend-section-head">Стороны сражения (единый цвет для войск, стрел и фронта)</div>';
        for (var s = 0; s < sideKeys.length; s++) {
          var sk = sideKeys[s];
          var st = SIDE_STYLES[sk] || SIDE_STYLES.axis;
          tHtml += '<div class="legend-row">' +
            '<span class="legend-swatch" style="background:' + st.color + ';border-color:' + st.badgeBorder + '"></span>' +
            '<span class="legend-label">' + esc(sidesObj[sk].label || sidesObj[sk].shortLabel) + '</span>' +
            '</div>';
        }
        tHtml += '<div class="legend-divider"></div>' +
          '<div class="legend-section-head">Рубежи, зоны контроля и окружения</div>' +
          '<div class="legend-row"><span class="legend-line legend-line--frontline" style="background:linear-gradient(180deg, ' + primarySideSt.color + ' 0 38%, #090f1d 38% 45%, #f8fafc 45% 55%, #090f1d 55% 62%, ' + secondarySideSt.color + ' 62% 100%)"></span><span class="legend-label">Двусторонняя линия фронта (цвет края и лёгкая заливка = сторона)</span></div>' +
          '<div class="legend-row"><span class="legend-line legend-line--prev-frontline"></span><span class="legend-label">Предыдущий рубеж (начало фазы / прошлая фаза)</span></div>' +
          '<div class="legend-row"><span class="legend-swatch legend-swatch--pocket" style="background:' + secondarySideSt.fill + ';border-color:' + primarySideSt.color + '"></span><span class="legend-label">Котёл / окружение (цвет кольца — кто окружил)</span></div>' +
          '<div class="legend-divider"></div>' +
          '<div class="legend-section-head">Тип манёвра (рисунок и значок; цвет = сторона)</div>' +
          '<div class="legend-row"><span class="legend-line legend-line--attack"></span><span class="legend-label">Наступление / контрудар</span></div>' +
          '<div class="legend-row"><span class="legend-line legend-line--air"></span><span class="legend-mini-icon">' + (MINI_KIND_ICONS.air_strike || '') + '</span><span class="legend-label">Авиаудар (штрих + самолёт)</span></div>' +
          '<div class="legend-row"><span class="legend-line legend-line--amphibious"></span><span class="legend-mini-icon">' + (MINI_KIND_ICONS.amphibious || '') + '</span><span class="legend-label">Морской десант (штрих + якорь)</span></div>' +
          '<div class="legend-row"><span class="legend-line legend-line--airborne"></span><span class="legend-mini-icon">' + (MINI_KIND_ICONS.airborne || '') + '</span><span class="legend-label">Воздушный десант (пунктир + парашют)</span></div>' +
          '<div class="legend-row"><span class="legend-line legend-line--retreat"></span><span class="legend-mini-icon">' + (MINI_KIND_ICONS.retreat || '') + '</span><span class="legend-label">Отход / перегруппировка</span></div>' +
          '<div class="legend-row"><span class="legend-badge-sample" style="background:' + primarySideSt.badgeBg + ';border-color:' + primarySideSt.badgeBorder + ';color:' + (primarySideSt.badgeText || '#ffffff') + '">1</span><span class="legend-label">Номер манёвра в сводке фазы (нажмите для фокуса)</span></div>' +
          '<div class="legend-divider"></div>' +
          '<div class="legend-section-head">Типы соединений</div>';

        var kindOrder = ['armor', 'infantry', 'naval', 'air', 'airborne'];
        for (var ki = 0; ki < kindOrder.length; ki++) {
          var kk = kindOrder[ki];
          tHtml += '<div class="legend-row">' +
            '<span class="legend-unit-glyph">' + (UNIT_GLYPHS[kk] || '') + '</span>' +
            '<span class="legend-label">' + esc(KIND_LABELS[kk]) + '</span>' +
            '</div>';
        }
        elLegendItems.innerHTML = tHtml;
        return;
      }

      if (elLegendTitle) elLegendTitle.textContent = 'Условные обозначения';
      var order = ['allies', 'ussr', 'ussr_prewar', 'china', 'axis', 'axis_occupied', 'vichy', 'allies_occupied', 'neutral'];
      var html = '';
      for (var k = 0; k < order.length; k++) {
        var fm = store.getFactionMeta(order[k]);
        html += '<div class="legend-row">' +
          '<span class="legend-swatch" style="background:' + fm.color + ';border-color:' + fm.border + '"></span>' +
          '<span class="legend-label">' + esc(fm.label) + '</span>' +
          '</div>';
      }
      html += '<div class="legend-divider"></div>' +
        '<div class="legend-row"><span class="legend-pin legend-pin--tac">★</span><span class="legend-label">Ключевая битва с тактическим режимом (6)</span></div>' +
        '<div class="legend-row"><span class="legend-pin legend-pin--std">⚔</span><span class="legend-label">Сражение месяца</span></div>' +
        '<div class="legend-row"><span class="legend-city-dot legend-city-dot--capital"></span><span class="legend-label">Столица государства</span></div>' +
        '<div class="legend-row"><span class="legend-city-dot legend-city-dot--major"></span><span class="legend-label">Важный город основной страны</span></div>' +
        '<div class="legend-row"><span class="legend-city-dot legend-city-dot--conflict"></span><span class="legend-label">Город выбранного конфликта</span></div>';
      elLegendItems.innerHTML = html;
    }
    renderLegend();

    // Build global timeline milestone ticks
    function renderMilestones() {
      var monthIndexMap = {};
      for (var i = 0; i < store.months.length; i++) {
        monthIndexMap[store.months[i].month] = i;
      }
      var html = '';
      for (var j = 0; j < MILESTONES.length; j++) {
        var ms = MILESTONES[j];
        var idx = monthIndexMap[ms.month];
        var pct = (idx / (store.months.length - 1)) * 100;
        html += '<button type="button" class="milestone-tick' + (ms.major ? '' : ' milestone-tick--minor') + '" data-month-idx="' + idx + '" style="left:' + pct.toFixed(2) + '%">' +
          esc(ms.text) + '</button>';
      }
      elMilestones.innerHTML = html;
      var ticks = elMilestones.querySelectorAll('.milestone-tick');
      for (var t = 0; t < ticks.length; t++) {
        ticks[t].addEventListener('click', function () {
          store.setPlayingGlobal(false);
          store.setMonthIndex(parseInt(this.getAttribute('data-month-idx'), 10));
        });
      }
    }
    renderMilestones();

    // Timers for playback (avoid resetting interval on unrelated state emits)
    var globalTimer = null;
    var globalTimerKey = null;
    var tacticalTimer = null;
    var tacticalTimerKey = null;

    function syncPlaybackTimers() {
      var nextGlobalKey = (store.state.isPlayingGlobal && store.state.mode === 'global')
        ? String(store.state.playSpeedMs)
        : null;
      if (nextGlobalKey !== globalTimerKey) {
        if (globalTimer) {
          clearInterval(globalTimer);
          globalTimer = null;
        }
        globalTimerKey = nextGlobalKey;
        if (nextGlobalKey !== null) {
          globalTimer = setInterval(function () {
            if (store.state.monthIndex >= store.months.length - 1) {
              store.setPlayingGlobal(false);
            } else {
              store.stepMonth(1);
            }
          }, store.state.playSpeedMs);
        }
      }

      var nextTacKey = (store.state.isPlayingTactical && store.state.mode === 'tactical')
        ? String(store.state.tacticalPlaySpeedMs)
        : null;
      if (nextTacKey !== tacticalTimerKey) {
        if (tacticalTimer) {
          clearInterval(tacticalTimer);
          tacticalTimer = null;
        }
        tacticalTimerKey = nextTacKey;
        if (nextTacKey !== null) {
          tacticalTimer = setInterval(function () {
            var tac = store.getActiveTactical();
            if (!tac || store.state.tacticalPhaseIndex >= tac.phases.length - 1) {
              store.setPlayingTactical(false);
            } else {
              store.setTacticalPhase(store.state.tacticalPhaseIndex + 1);
            }
          }, store.state.tacticalPlaySpeedMs);
        }
      }
    }

    function renderSearchDropdown() {
      var q = store.state.searchQuery;
      var qNorm = String(q || '').trim().toLowerCase();
      if (!q && document.activeElement !== elSearchInput) {
        elSearchResults.classList.add('is-hidden');
        return;
      }
      if (qNorm === 'автор') {
        elSearchResults.innerHTML =
          '<div class="search-author-card" data-search-author="1">' +
            '<div class="search-author-kicker">Автор проекта</div>' +
            '<div class="search-author-name">Малахов Никита Андреевич</div>' +
            '<div class="search-author-meta">10А 2026</div>' +
          '</div>';
        elSearchResults.classList.remove('is-hidden');
        return;
      }
      var matches = store.searchAllBattles(q).slice(0, 14);
      if (!matches.length) {
        elSearchResults.innerHTML = '<div class="search-empty">Сражения не найдены</div>';
      } else {
        var html = '';
        for (var i = 0; i < matches.length; i++) {
          var b = matches[i];
          html += '<button type="button" class="search-result-item" data-jump-battle="' + esc(b.id) + '">' +
            '<span class="search-res-title">' + (b.hasTactical ? '★ ' : '') + esc(b.title) + '</span>' +
            '<span class="search-res-meta">' + esc(b.dates) + ' · ' + esc(b.theaterRu) + '</span>' +
            '</button>';
        }
        elSearchResults.innerHTML = html;
      }
      elSearchResults.classList.remove('is-hidden');

      var items = elSearchResults.querySelectorAll('[data-jump-battle]');
      for (var k = 0; k < items.length; k++) {
        items[k].addEventListener('click', function () {
          var bid = this.getAttribute('data-jump-battle');
          elSearchResults.classList.add('is-hidden');
          elSearchInput.blur();
          store.jumpToBattle(bid);
        });
      }
    }

    function renderBattleSummaryHTML(b, isInTactical) {
      var html = '<div class="card-section' + (isInTactical ? ' card-section--tactical' : '') + '">';
      html += '<div class="card-badges">' +
        '<span class="badge badge--theater">' + esc(b.theaterRu) + '</span>' +
        '<span class="badge badge--dates">' + esc(b.dates) + '</span>' +
        '</div>';
      html += '<h2 class="card-title">' + esc(b.title) + '</h2>';

      if (b.hasTactical && !isInTactical) {
        var isLoadingTac = store.state.loadingTacticalId === b.tacticalId;
        html += '<button type="button" id="btn-enter-tactical" class="btn-tactical-enter' + (isLoadingTac ? ' is-loading' : '') + '" data-tactical-id="' + esc(b.tacticalId) + '"' + (isLoadingTac ? ' disabled' : '') + '>' +
          (isLoadingTac ? '⏳ Загрузка тактической карты...' : '★ Открыть тактический режим (войска, удары, фазы)') +
          '</button>';
      } else if (isInTactical) {
        html += '<button type="button" id="btn-sidebar-exit-tac" class="btn-secondary-full">' +
          '← Вернуться к глобальной карте мира' +
          '</button>';
      }

      html += '<div class="versus-grid">' +
        '<div class="versus-col versus-col--' + esc(b.sideAFaction) + '">' +
          '<div class="versus-kicker">Сторона А</div>' +
          '<div class="versus-name">' + esc(b.sideA) + '</div>' +
        '</div>' +
        '<div class="versus-col versus-col--' + esc(b.sideBFaction) + '">' +
          '<div class="versus-kicker">Сторона Б</div>' +
          '<div class="versus-name">' + esc(b.sideB) + '</div>' +
        '</div>' +
      '</div>';

      html += '<div class="detail-block">' +
        '<div class="detail-row"><span class="detail-label">Командующие (А):</span><span class="detail-val">' + esc(b.commandersA) + '</span></div>' +
        '<div class="detail-row"><span class="detail-label">Командующие (Б):</span><span class="detail-val">' + esc(b.commandersB) + '</span></div>' +
      '</div>';

      html += '<div class="detail-block">' +
        '<div class="detail-row"><span class="detail-label">Силы сторон (А):</span><span class="detail-val">' + esc(b.forcesA) + '</span></div>' +
        '<div class="detail-row"><span class="detail-label">Силы сторон (Б):</span><span class="detail-val">' + esc(b.forcesB) + '</span></div>' +
      '</div>';

      html += '<div class="detail-block detail-block--casualties">' +
        '<div class="detail-row"><span class="detail-label">Потери (А):</span><span class="detail-val">' + esc(b.casualtiesA) + '</span></div>' +
        '<div class="detail-row"><span class="detail-label">Потери (Б):</span><span class="detail-val">' + esc(b.casualtiesB) + '</span></div>' +
      '</div>';

      html += '<div class="outcome-box">' +
        '<div class="outcome-title">Итог сражения</div>' +
        '<div class="outcome-text">' + esc(b.outcome) + '</div>' +
      '</div>';

      html += '<p class="card-summary">' + esc(b.summary) + '</p>';

      if (!isInTactical) {
        html += '<button type="button" id="btn-back-month-overview" class="btn-ghost-full">← К обзору месяца</button>';
      }
      html += '</div>';
      return html;
    }

    function syncSidebarArrowHover(hoverIdx) {
      if (!elSidebarBody) return;
      var rows = elSidebarBody.querySelectorAll('.tac-arrow-item[data-arrow-idx]');
      for (var i = 0; i < rows.length; i++) {
        var rIdx = parseInt(rows[i].getAttribute('data-arrow-idx'), 10);
        rows[i].classList.toggle('is-hovered', hoverIdx !== null && hoverIdx === rIdx);
      }
    }

    function syncSidebarUnitHover(unitId) {
      if (!elSidebarBody) return;
      var btns = elSidebarBody.querySelectorAll('.tac-unit-list-btn[data-select-unit]');
      for (var i = 0; i < btns.length; i++) {
        var uid = btns[i].getAttribute('data-select-unit');
        btns[i].classList.toggle('is-hovered', !!unitId && uid === unitId);
      }
    }

    if (mapEngine && mapEngine.setOnTacticalArrowHover) {
      mapEngine.setOnTacticalArrowHover(syncSidebarArrowHover);
    }
    if (mapEngine && mapEngine.setOnTacticalUnitHover) {
      mapEngine.setOnTacticalUnitHover(syncSidebarUnitHover);
    }

    function clearTacticalMapHover() {
      if (mapEngine && mapEngine.setTacticalHoverArrow) mapEngine.setTacticalHoverArrow(null);
      if (mapEngine && mapEngine.setTacticalHoverUnit) mapEngine.setTacticalHoverUnit(null);
    }

    function formatIntRu(n) {
      var val = Math.round(Number(n) || 0);
      return String(val).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0');
    }

    function formatTroopsRu(troopsK) {
      var k = Math.round(Number(troopsK) || 0);
      if (k <= 0) return '0';
      if (k >= 1000) return (k / 1000).toFixed(1).replace('.', ',') + '\u00A0млн';
      return formatIntRu(k) + '\u00A0тыс.';
    }

    function formatAreaRu(km2) {
      var a = Number(km2) || 0;
      if (a <= 0) return '0';
      return (a / 1e6).toFixed(1).replace('.', ',') + '\u00A0млн\u00A0км²';
    }

    function formatPctRu(pct) {
      var p = Number(pct) || 0;
      if (p <= 0) return '0%';
      if (p >= 9.95) return Math.round(p) + '%';
      return p.toFixed(1).replace('.', ',') + '%';
    }

    function renderStackedBarCard(title, subtitle, segments, totalVal, formatValFn, metricKey) {
      var denom = totalVal > 0 ? totalVal : 1;
      var barHtml = '<div class="balance-bar">';
      var legHtml = '<div class="balance-bar-legend">';
      for (var i = 0; i < segments.length; i++) {
        var seg = segments[i];
        if (!seg || seg.val <= 0) continue;
        var pct = (seg.val / denom) * 100;
        barHtml += '<div class="balance-bar-seg" style="width:' + pct.toFixed(2) + '%;background:' + seg.color + '" title="' +
          esc(seg.label + ': ' + formatValFn(seg.val) + ' (' + formatPctRu(pct) + ')') + '"></div>';
        legHtml += '<div class="balance-bar-leg-item">' +
          '<span class="balance-dot" style="background:' + seg.color + '"></span>' +
          '<span class="balance-leg-name">' + esc(seg.shortLabel) + '</span>' +
          '<span class="balance-leg-val">' + esc(formatValFn(seg.val)) + '</span>' +
          '</div>';
      }
      barHtml += '</div>';
      legHtml += '</div>';
      return '<div class="balance-metric-card" data-balance-metric="' + esc(metricKey) + '">' +
        '<div class="balance-metric-head">' +
          '<span class="balance-metric-title">' + esc(title) + '</span>' +
          '<span class="balance-metric-sub">' + esc(subtitle) + '</span>' +
        '</div>' +
        barHtml +
        legHtml +
      '</div>';
    }

    function renderBalanceTabHTML(curMonth) {
      var fb = root.WW2_FORCES_BALANCE;
      if (!curMonth || !fb || !fb.getMonthBalance) {
        return '<div class="card-section"><div class="empty-note">Данные о состоянии сторон недоступны.</div></div>';
      }
      var bal = fb.getMonthBalance(curMonth, root.WW2_WORLD_DATA);
      if (!bal) return '';

      var sAllies = bal.sides.allies;
      var sUssr = bal.sides.ussr;
      var sChina = bal.sides.china;
      var sAxis = bal.sides.axis;
      var co = bal.coalition;

      var html = '<div class="card-section balance-section" data-balance-month="' + esc(bal.month) + '">' +
        '<div class="card-badges">' +
          '<span class="badge badge--dates">' + esc(bal.label) + '</span>' +
          '<span class="badge badge--theater">' + esc(bal.phaseTag) + '</span>' +
        '</div>' +
        '<h2 class="card-title">Состояние сторон</h2>';

      if (bal.ussrPrewar) {
        html += '<div class="balance-prewar-note">До 22 июня 1941 г. СССР не входил в Антигитлеровскую коалицию и показан в графиках отдельной полосой.</div>';
      }

      // Headline Coalition vs Axis summary grid
      html += '<div class="balance-summary-grid">' +
        '<div class="balance-summary-card balance-summary-card--coalition">' +
          '<div class="balance-sum-kicker">' + esc(co.label) + '</div>' +
          '<div class="balance-sum-main">' + esc(formatTroopsRu(co.troopsK)) + ' <span>чел.</span></div>' +
          '<div class="balance-sum-rows">' +
            '<div><span>Территория:</span><strong>' + esc(formatAreaRu(co.areaKm2)) + ' (' + esc(formatPctRu(co.areaPct)) + ')</strong></div>' +
            '<div><span>Танки и САУ:</span><strong>' + esc(formatIntRu(co.tanks)) + '</strong></div>' +
            '<div><span>Самолёты:</span><strong>' + esc(formatIntRu(co.aircraft)) + '</strong></div>' +
            '<div><span>Корабли и ПЛ:</span><strong>' + esc(formatIntRu(co.warships)) + '</strong></div>' +
          '</div>' +
        '</div>' +
        '<div class="balance-summary-card balance-summary-card--axis">' +
          '<div class="balance-sum-kicker">Блок «Оси»</div>' +
          '<div class="balance-sum-main">' + (sAxis.troopsK > 0 ? esc(formatTroopsRu(sAxis.troopsK)) + ' <span>чел.</span>' : '0 <span>капитуляция</span>') + '</div>' +
          '<div class="balance-sum-rows">' +
            '<div><span>Территория:</span><strong>' + esc(formatAreaRu(sAxis.areaKm2)) + ' (' + esc(formatPctRu(sAxis.areaPct)) + ')</strong></div>' +
            '<div><span>Танки и САУ:</span><strong>' + esc(formatIntRu(sAxis.tanks)) + '</strong></div>' +
            '<div><span>Самолёты:</span><strong>' + esc(formatIntRu(sAxis.aircraft)) + '</strong></div>' +
            '<div><span>Корабли и ПЛ:</span><strong>' + esc(formatIntRu(sAxis.warships)) + '</strong></div>' +
          '</div>' +
        '</div>' +
      '</div>';

      // 5 Stacked Ratio Bars (Area + Troops + Tanks + Aircraft + Warships)
      var areaSegs = [
        { label: sAllies.label, shortLabel: sAllies.shortLabel, val: sAllies.areaKm2, color: sAllies.color },
        { label: sUssr.label, shortLabel: sUssr.shortLabel, val: sUssr.areaKm2, color: sUssr.color },
        { label: sChina.label, shortLabel: sChina.shortLabel, val: sChina.areaKm2, color: sChina.color },
        { label: sAxis.label, shortLabel: 'Ось', val: sAxis.areaKm2, color: '#d97706' }
      ];
      if (bal.vichyAreaKm2 > 0) {
        areaSegs.push({ label: 'Режим Виши', shortLabel: 'Виши', val: bal.vichyAreaKm2, color: '#735970' });
      }
      if (bal.neutralAreaKm2 > 0) {
        areaSegs.push({ label: 'Нейтральные', shortLabel: 'Нейтр.', val: bal.neutralAreaKm2, color: '#8a826c' });
      }
      html += renderStackedBarCard(
        'Площадь территорий',
        'Суша карты: ' + formatAreaRu(bal.totalLandKm2),
        areaSegs,
        bal.totalLandKm2,
        formatAreaRu,
        'area'
      );

      var totTroops = sAllies.troopsK + sUssr.troopsK + sChina.troopsK + sAxis.troopsK;
      html += renderStackedBarCard(
        'Численность войск',
        'Всего: ' + formatTroopsRu(totTroops) + ' чел.',
        [
          { label: sAllies.label, shortLabel: sAllies.shortLabel, val: sAllies.troopsK, color: sAllies.color },
          { label: sUssr.label, shortLabel: sUssr.shortLabel, val: sUssr.troopsK, color: sUssr.color },
          { label: sChina.label, shortLabel: sChina.shortLabel, val: sChina.troopsK, color: sChina.color },
          { label: sAxis.label, shortLabel: 'Ось', val: sAxis.troopsK, color: '#d97706' }
        ],
        totTroops,
        formatTroopsRu,
        'troops'
      );

      var totTanks = sAllies.tanks + sUssr.tanks + sChina.tanks + sAxis.tanks;
      html += renderStackedBarCard(
        'Танки и САУ',
        'Всего: ' + formatIntRu(totTanks) + ' ед.',
        [
          { label: sAllies.label, shortLabel: sAllies.shortLabel, val: sAllies.tanks, color: sAllies.color },
          { label: sUssr.label, shortLabel: sUssr.shortLabel, val: sUssr.tanks, color: sUssr.color },
          { label: sChina.label, shortLabel: sChina.shortLabel, val: sChina.tanks, color: sChina.color },
          { label: sAxis.label, shortLabel: 'Ось', val: sAxis.tanks, color: '#d97706' }
        ],
        totTanks,
        formatIntRu,
        'tanks'
      );

      var totAir = sAllies.aircraft + sUssr.aircraft + sChina.aircraft + sAxis.aircraft;
      html += renderStackedBarCard(
        'Боевые самолёты',
        'Всего: ' + formatIntRu(totAir) + ' ед.',
        [
          { label: sAllies.label, shortLabel: sAllies.shortLabel, val: sAllies.aircraft, color: sAllies.color },
          { label: sUssr.label, shortLabel: sUssr.shortLabel, val: sUssr.aircraft, color: sUssr.color },
          { label: sChina.label, shortLabel: sChina.shortLabel, val: sChina.aircraft, color: sChina.color },
          { label: sAxis.label, shortLabel: 'Ось', val: sAxis.aircraft, color: '#d97706' }
        ],
        totAir,
        formatIntRu,
        'aircraft'
      );

      var totShips = sAllies.warships + sUssr.warships + sChina.warships + sAxis.warships;
      html += renderStackedBarCard(
        'Крупные корабли и ПЛ',
        'Всего: ' + formatIntRu(totShips) + ' ед.',
        [
          { label: sAllies.label, shortLabel: sAllies.shortLabel, val: sAllies.warships, color: sAllies.color },
          { label: sUssr.label, shortLabel: sUssr.shortLabel, val: sUssr.warships, color: sUssr.color },
          { label: sChina.label, shortLabel: sChina.shortLabel, val: sChina.warships, color: sChina.color },
          { label: sAxis.label, shortLabel: 'Ось', val: sAxis.warships, color: '#d97706' }
        ],
        totShips,
        formatIntRu,
        'warships'
      );

      // Detailed breakdown cards per side
      html += '<div class="tac-units-heading">Детализация по сторонам:</div><div class="balance-sides-list">';
      var sideOrder = [sAllies, sUssr, sAxis, sChina];
      for (var si = 0; si < sideOrder.length; si++) {
        var sd = sideOrder[si];
        html += '<div class="balance-side-card" style="border-left-color:' + sd.color + '" data-balance-side="' + esc(sd.id) + '">' +
          '<div class="balance-side-head">' +
            '<span class="balance-side-name">' + esc(sd.label) + '</span>' +
            '<span class="balance-side-pct">' + esc(formatPctRu(sd.areaPct)) + ' суши</span>' +
          '</div>' +
          '<div class="balance-side-note">' + esc(sd.powersNote) + '</div>' +
          '<div class="balance-side-stats">' +
            '<div class="balance-stat"><span>Войска</span><strong>' + esc(formatTroopsRu(sd.troopsK)) + '</strong></div>' +
            '<div class="balance-stat"><span>Площадь</span><strong>' + esc(formatAreaRu(sd.areaKm2)) + '</strong></div>' +
            '<div class="balance-stat"><span>Танки/САУ</span><strong>' + esc(formatIntRu(sd.tanks)) + '</strong></div>' +
            '<div class="balance-stat"><span>Самолёты</span><strong>' + esc(formatIntRu(sd.aircraft)) + '</strong></div>' +
            '<div class="balance-stat"><span>Корабли/ПЛ</span><strong>' + esc(formatIntRu(sd.warships)) + '</strong></div>' +
          '</div>' +
        '</div>';
      }
      html += '</div>';

      html += '<div class="balance-footnote">' +
        'Нейтральные страны: ' + esc(formatAreaRu(bal.neutralAreaKm2)) + ' (' + esc(formatPctRu(bal.neutralAreaPct)) + ')' +
        (bal.vichyAreaKm2 > 0 ? ' · Виши: ' + esc(formatAreaRu(bal.vichyAreaKm2)) + ' (' + esc(formatPctRu(bal.vichyAreaPct)) + ')' : '') +
        '. Площадь рассчитана сферически по полигонам карты и зонам оккупации; численность войск и техники — оценка действующих вооружённых сил на месяц.' +
      '</div>';

      html += '</div>';
      return html;
    }

    // GLOBAL MODE SIDEBAR
    function renderGlobalSidebar(reason) {
      var curMonth = store.getCurrentMonth();
      if (store.state.sidebarTab === 'balance') {
        elSidebarBody.innerHTML = renderBalanceTabHTML(curMonth);
        if (reason === 'sidebarTab') {
          elSidebarBody.scrollTop = 0;
        }
        return true;
      }
      return false;
    }

    function renderSidebar(reason) {
      if (reason === 'selectArrow' || reason === 'selectUnit' || reason === 'tacticalFilter' ||
          reason === 'tacticalPhase' || reason === 'enterTactical' || reason === 'exitTactical') {
        clearTacticalMapHover();
      }
      var preserveScroll = (reason === 'selectArrow' || reason === 'tacticalFilter' || reason === 'tacticalPrevFrontline')
        ? elSidebarBody.scrollTop
        : null;

      if (store.state.mode === 'tactical') {
        var tac = store.getActiveTactical();
        var phase = store.getCurrentTacticalPhase();
        var prevPhase = store.getPreviousTacticalPhase();
        var unit = store.getSelectedUnit();
        var battle = store.getSelectedBattle();

        if (unit && tac && phase) {
          var uSide = resolveSideLabel(unit.side, tac, true);
          var uKind = KIND_LABELS[unit.kind] || unit.kind;
          var unitArrows = [];
          if (phase.arrows) {
            for (var ua = 0; ua < phase.arrows.length; ua++) {
              if (phase.arrows[ua].unitId === unit.id) {
                unitArrows.push({ idx: ua, arrow: phase.arrows[ua], meta: resolveArrowMeta(phase.arrows[ua], tac) });
              }
            }
          }

          var uHtml = '<div class="card-section">' +
            '<div class="card-badges">' +
              '<span class="badge badge--side-' + esc(unit.side) + '">' + esc(uSide) + '</span>' +
              '<span class="badge badge--dates">' + esc(uKind) + '</span>' +
            '</div>' +
            '<h2 class="card-title">' + esc(unit.name) + '</h2>' +
            '<div class="detail-block">' +
              '<div class="detail-row"><span class="detail-label">Командующий:</span><span class="detail-val">' + esc(unit.commander) + '</span></div>' +
              '<div class="detail-row"><span class="detail-label">Численность и состав:</span><span class="detail-val">' + esc(unit.strength) + '</span></div>' +
            '</div>' +
            '<div class="outcome-box">' +
              '<div class="outcome-title">Боевая задача и действия в фазе</div>' +
              '<div class="outcome-text">' + esc(unit.mission) + '</div>' +
            '</div>';

          if (unitArrows.length) {
            uHtml += '<div class="tac-units-heading">Стрелы этого соединения на карте (' + unitArrows.length + '):</div>' +
              '<div class="tac-arrows-list">';
            for (var uai = 0; uai < unitArrows.length; uai++) {
              var item = unitArrows[uai];
              var km = item.meta.kindMeta || {};
              uHtml += '<button type="button" class="tac-arrow-item tac-arrow-item--' + esc(item.meta.side) + '" data-focus-unit-arrow="' + item.idx + '">' +
                '<span class="tac-arrow-num-pill tac-arrow-badge--' + esc(item.meta.side) + (km.miniIcon ? ' has-icon' : '') + '">' +
                  (km.miniIcon ? '<span class="tac-arrow-badge-icon">' + km.miniIcon + '</span>' : '') +
                  '<span>' + (item.idx + 1) + '</span>' +
                '</span>' +
                '<span class="tac-arrow-body">' +
                  '<span class="tac-arrow-meta">' +
                    '<span class="tac-arrow-side tac-arrow-side--' + esc(item.meta.side) + '">' + esc(item.meta.sideLabel) + '</span>' +
                    '<span class="tac-arrow-kind">' + esc(item.meta.kindLabel) + '</span>' +
                  '</span>' +
                  '<span class="tac-arrow-desc">' + esc(item.arrow.label) + '</span>' +
                '</span>' +
              '</button>';
            }
            uHtml += '</div>';
          }

          uHtml += '<button type="button" id="btn-back-tac-overview" class="btn-ghost-full">← Назад к фазе и соединениям</button>' +
            '</div>';
          elSidebarBody.innerHTML = uHtml;
          elSidebarBody.scrollTop = 0;

          document.getElementById('btn-back-tac-overview').addEventListener('click', function () {
            store.selectUnit(null);
          });
          var uaBtns = elSidebarBody.querySelectorAll('[data-focus-unit-arrow]');
          for (var ub = 0; ub < uaBtns.length; ub++) {
            uaBtns[ub].addEventListener('mouseenter', function () {
              mapEngine.setTacticalHoverArrow(parseInt(this.getAttribute('data-focus-unit-arrow'), 10));
            });
            uaBtns[ub].addEventListener('mouseleave', function () {
              mapEngine.setTacticalHoverArrow(null);
            });
            uaBtns[ub].addEventListener('click', function () {
              var aIdx = parseInt(this.getAttribute('data-focus-unit-arrow'), 10);
              clearTacticalMapHover();
              store.selectArrow(aIdx);
            });
          }
          return;
        }

        var tHtml = '<div class="card-section">';
        if (tac && phase) {
          var initKey = phase.initiative || 'contested';
          var sideFilter = store.state.tacticalSideFilter || 'all';
          var selArrowIdx = store.state.selectedArrowIndex;

          var unitsById = {};
          for (var um = 0; um < phase.units.length; um++) {
            unitsById[phase.units[um].id] = phase.units[um];
          }

          tHtml += '<div class="card-badges">' +
            '<span class="badge badge--tac">Тактический режим</span>' +
            '<span class="badge badge--dates">' + esc(phase.dateRange) + '</span>' +
            (phase.initiativeLabel
              ? '<span class="badge badge--init-' + esc(initKey) + '">' + esc(phase.initiativeLabel) + '</span>'
              : '') +
            '</div>' +
            '<h2 class="card-title">' + esc(tac.title) + '</h2>' +
            '<div class="tac-phase-box tac-phase-box--' + esc(initKey) + '">' +
              '<div class="tac-phase-title">' + esc(phase.title) + '</div>' +
              '<p class="tac-phase-summary">' + esc(phase.summary) + '</p>' +
              (prevPhase && store.state.showPrevFrontline
                ? '<div class="tac-prev-hint">Серый пунктир — рубеж начала фазы (' + esc(prevPhase.dateRange) + '); цветная линия и зоны — итог текущей фазы.</div>'
                : '') +
            '</div>';

          // Section 1: Numbered operational arrows breakdown synced 1:1 with map badges
          if (phase.arrows && phase.arrows.length) {
            tHtml += '<div class="tac-units-heading">Направления ударов и манёвры (' + phase.arrows.length + ') — наведите или нажмите:</div>' +
              '<div class="tac-arrows-list">';
            for (var ai = 0; ai < phase.arrows.length; ai++) {
              var arr = phase.arrows[ai];
              var am = resolveArrowMeta(arr, tac);
              var akm = am.kindMeta || {};
              var isSelArr = selArrowIdx === ai;
              var isDimArr = sideFilter !== 'all' && am.side !== sideFilter && !isSelArr;
              var linkedUnit = arr.unitId ? unitsById[arr.unitId] : null;

              tHtml += '<div class="tac-arrow-item tac-arrow-item--' + esc(am.side) +
                (isSelArr ? ' is-selected' : '') + (isDimArr ? ' is-dimmed' : '') +
                '" role="button" tabindex="0" data-arrow-idx="' + ai + '" data-arrow-side="' + esc(am.side) + '">' +
                '<span class="tac-arrow-num-pill tac-arrow-badge--' + esc(am.side) + (akm.miniIcon ? ' has-icon' : '') + '">' +
                  (akm.miniIcon ? '<span class="tac-arrow-badge-icon">' + akm.miniIcon + '</span>' : '') +
                  '<span>' + (ai + 1) + '</span>' +
                '</span>' +
                '<div class="tac-arrow-body">' +
                  '<div class="tac-arrow-meta">' +
                    '<span class="tac-arrow-side tac-arrow-side--' + esc(am.side) + '">' + esc(am.sideLabel) + '</span>' +
                    '<span class="tac-arrow-kind">' + esc(am.kindLabel) + '</span>' +
                  '</div>' +
                  '<div class="tac-arrow-desc">' + esc(arr.label) + '</div>' +
                  (linkedUnit ? '<div class="tac-arrow-unit-sub">' + esc(linkedUnit.shortName || linkedUnit.name) + '</div>' : '') +
                  (isSelArr && linkedUnit
                    ? '<button type="button" class="tac-arrow-unit-btn" data-open-unit="' + esc(linkedUnit.id) + '">Карточка соединения →</button>'
                    : '') +
                '</div>' +
              '</div>';
            }
            tHtml += '</div>';
          }

          // Section 2: Units grouped by side so ownership is unmistakable
          tHtml += '<div class="tac-units-heading">Соединения и флоты на карте (по сторонам):</div>';
          var sideOrder = tac.sides ? Object.keys(tac.sides) : ['ussr', 'allies', 'axis'];
          for (var si = 0; si < sideOrder.length; si++) {
            var sideKey = sideOrder[si];
            var sideUnits = [];
            for (var u = 0; u < phase.units.length; u++) {
              if (phase.units[u].side === sideKey) sideUnits.push(phase.units[u]);
            }
            if (!sideUnits.length) continue;
            var groupDim = sideFilter !== 'all' && sideFilter !== sideKey;
            tHtml += '<div class="tac-side-group' + (groupDim ? ' is-dimmed' : '') + '">' +
              '<div class="tac-side-group-head">' +
                '<span class="side-dot side-dot--' + esc(sideKey) + '"></span>' +
                '<span>' + esc(resolveSideLabel(sideKey, tac, true)) + '</span>' +
                '<span class="tac-side-count">' + sideUnits.length + '</span>' +
              '</div>' +
              '<div class="tac-units-list">';
            for (var su = 0; su < sideUnits.length; su++) {
              var uu = sideUnits[su];
              tHtml += '<button type="button" class="tac-unit-list-btn tac-unit-list-btn--' + esc(uu.side) + '" data-select-unit="' + esc(uu.id) + '">' +
                '<span class="tac-list-name">' + esc(uu.name) + '</span>' +
                '<span class="tac-list-cmd">' + esc(uu.commander) + '</span>' +
                '</button>';
            }
            tHtml += '</div></div>';
          }
        }
        tHtml += '</div>';

        if (battle) {
          tHtml += '<div class="sidebar-divider"></div>' + renderBattleSummaryHTML(battle, true);
        }

        elSidebarBody.innerHTML = tHtml;
        if (preserveScroll !== null) {
          elSidebarBody.scrollTop = preserveScroll;
        } else if (reason === 'enterTactical' || reason === 'tacticalPhase' || reason === 'selectUnit') {
          elSidebarBody.scrollTop = 0;
        }
        if (reason === 'selectArrow' && store.state.selectedArrowIndex !== null) {
          var selRow = elSidebarBody.querySelector('.tac-arrow-item.is-selected');
          if (selRow) {
            var sbRect = elSidebarBody.getBoundingClientRect();
            var rowRect = selRow.getBoundingClientRect();
            if (rowRect.top < sbRect.top + 6) {
              elSidebarBody.scrollTop += (rowRect.top - sbRect.top) - 10;
            } else if (rowRect.bottom > sbRect.bottom - 6) {
              elSidebarBody.scrollTop += (rowRect.bottom - sbRect.bottom) + 10;
            }
          }
        }

        // Wire arrow rows (two-way hover & click selection)
        var arrRows = elSidebarBody.querySelectorAll('.tac-arrow-item[data-arrow-idx]');
        for (var ar = 0; ar < arrRows.length; ar++) {
          arrRows[ar].addEventListener('mouseenter', function () {
            var idx = parseInt(this.getAttribute('data-arrow-idx'), 10);
            syncSidebarArrowHover(idx);
            mapEngine.setTacticalHoverArrow(idx);
          });
          arrRows[ar].addEventListener('mouseleave', function () {
            syncSidebarArrowHover(null);
            mapEngine.setTacticalHoverArrow(null);
          });
          arrRows[ar].addEventListener('click', function () {
            var idx = parseInt(this.getAttribute('data-arrow-idx'), 10);
            clearTacticalMapHover();
            store.selectArrow(idx);
          });
          arrRows[ar].addEventListener('keydown', function (ev) {
            if (ev.key === 'Enter' || ev.key === ' ') {
              ev.preventDefault();
              var idx = parseInt(this.getAttribute('data-arrow-idx'), 10);
              clearTacticalMapHover();
              store.selectArrow(idx);
            }
          });
        }

        var openUnitBtns = elSidebarBody.querySelectorAll('[data-open-unit]');
        for (var ou = 0; ou < openUnitBtns.length; ou++) {
          openUnitBtns[ou].addEventListener('click', function (ev) {
            ev.stopPropagation();
            clearTacticalMapHover();
            store.selectUnit(this.getAttribute('data-open-unit'));
          });
        }

        var uBtns = elSidebarBody.querySelectorAll('[data-select-unit]');
        for (var k = 0; k < uBtns.length; k++) {
          uBtns[k].addEventListener('mouseenter', function () {
            var uid = this.getAttribute('data-select-unit');
            syncSidebarUnitHover(uid);
            if (mapEngine.setTacticalHoverUnit) mapEngine.setTacticalHoverUnit(uid);
          });
          uBtns[k].addEventListener('mouseleave', function () {
            syncSidebarUnitHover(null);
            if (mapEngine.setTacticalHoverUnit) mapEngine.setTacticalHoverUnit(null);
          });
          uBtns[k].addEventListener('click', function () {
            clearTacticalMapHover();
            store.selectUnit(this.getAttribute('data-select-unit'));
          });
        }
        var exitBtn2 = document.getElementById('btn-sidebar-exit-tac');
        if (exitBtn2) {
          exitBtn2.addEventListener('click', function () {
            store.exitTactical();
          });
        }
        return;
      }

      // GLOBAL MODE SIDEBAR
      if (renderGlobalSidebar(reason)) {
        return;
      }

      var selectedBattle = store.getSelectedBattle();
      if (selectedBattle) {
        elSidebarBody.innerHTML = renderBattleSummaryHTML(selectedBattle, false);
        var enterBtn = document.getElementById('btn-enter-tactical');
        if (enterBtn) {
          enterBtn.addEventListener('click', function () {
            store.openTactical(this.getAttribute('data-tactical-id'));
          });
        }
        var backBtn = document.getElementById('btn-back-month-overview');
        if (backBtn) {
          backBtn.addEventListener('click', function () {
            store.clearSelection();
          });
        }
        return;
      }

      var curMonth = store.getCurrentMonth();
      if (store.state.selectedRegionId) {
        var props = worldFeaturesById[store.state.selectedRegionId];
        var fid = store.getRegionFactionId(store.state.selectedRegionId);
        var fmeta = store.getFactionMeta(fid);
        if (props) {
          var baseFid = (store.months[0] && store.months[0].factions && store.months[0].factions[store.state.selectedRegionId]) || 'neutral';
          var baseMeta = store.getFactionMeta(baseFid);
          var regionEvents = [];
          if (curMonth && Array.isArray(curMonth.events)) {
            for (var re = 0; re < curMonth.events.length; re++) {
              var rev = curMonth.events[re];
              if (Array.isArray(rev.regionIds) && rev.regionIds.indexOf(store.state.selectedRegionId) !== -1) {
                regionEvents.push(rev);
              }
            }
          }
          var rHtml = '<div class="card-section">' +
            '<div class="card-badges">' +
              '<span class="badge badge--dates">' + esc(curMonth.label) + '</span>' +
              '<span class="badge" style="background:' + fmeta.color + ';border-color:' + fmeta.border + '">' + esc(fmeta.shortLabel) + '</span>' +
            '</div>' +
            '<h2 class="card-title">' + esc(props.nameRu) + '</h2>' +
            '<div class="detail-block">' +
              '<div class="detail-row"><span class="detail-label">Статус на сентябрь 1939 г.:</span><span class="detail-val">' + esc(baseMeta.label) + '</span></div>' +
              '<div class="detail-row"><span class="detail-label">Контроль (' + esc(curMonth.label) + '):</span><span class="detail-val">' + esc(fmeta.label) + '</span></div>' +
            '</div>' +
            '<p class="card-summary">' + esc(curMonth.summary) + '</p>' +
            (regionEvents.length
              ? '<div class="tac-units-heading">События месяца в регионе (' + regionEvents.length + '):</div>' +
                renderMonthEventsHTML(regionEvents, store.state.selectedRegionId)
              : '') +
            '<button type="button" id="btn-back-month-overview" class="btn-ghost-full">← К обзору месяца</button>' +
            '</div>';
          elSidebarBody.innerHTML = rHtml;
          if (reason === 'selectRegion' || reason === 'month') elSidebarBody.scrollTop = 0;
          wireEventRegionChips();
          document.getElementById('btn-back-month-overview').addEventListener('click', function () {
            store.clearSelection();
          });
          return;
        }
      }

      // Default Month Overview: Summary + Non-Military Events + Active Battles
      var activeBattles = store.getActiveBattles();
      var monthEvents = (curMonth && Array.isArray(curMonth.events)) ? curMonth.events : [];
      var mHtml = '<div class="card-section">' +
        '<div class="card-badges">' +
          '<span class="badge badge--dates">' + esc(curMonth.label) + '</span>' +
          '<span class="badge badge--theater">' + esc(curMonth.phaseTag) + '</span>' +
        '</div>' +
        '<h2 class="card-title">Сводка месяца</h2>' +
        '<p class="card-summary">' + esc(curMonth.summary) + '</p>';

      if (monthEvents.length) {
        mHtml += '<div class="tac-units-heading">Политика, союзы и тыл (' + monthEvents.length + '):</div>' +
          renderMonthEventsHTML(monthEvents, null);
      }

      mHtml += '<div class="tac-units-heading">Активные сражения (' + activeBattles.length + '):</div>';

      if (!activeBattles.length) {
        mHtml += '<div class="empty-note">Нет сражений для выбранного фильтра ТВД в этом месяце.</div>';
      } else {
        mHtml += '<div class="battle-list">';
        for (var j = 0; j < activeBattles.length; j++) {
          var ab = activeBattles[j];
          mHtml += '<button type="button" class="battle-list-item' + (ab.hasTactical ? ' is-tactical' : '') + '" data-select-battle="' + esc(ab.id) + '">' +
            '<div class="bl-top">' +
              '<span class="bl-title">' + (ab.hasTactical ? '★ ' : '') + esc(ab.title) + '</span>' +
            '</div>' +
            '<div class="bl-meta">' + esc(ab.dates) + ' · ' + esc(ab.theaterRu) + '</div>' +
            (ab.hasTactical ? '<div class="bl-tac-hint">Доступна детальная тактическая карта</div>' : '') +
            '</button>';
        }
        mHtml += '</div>';
      }
      mHtml += '</div>';
      elSidebarBody.innerHTML = mHtml;
      if (reason === 'month' || reason === 'clearSelection' || reason === 'exitTactical') {
        elSidebarBody.scrollTop = 0;
      }

      wireEventRegionChips();

      var bBtns = elSidebarBody.querySelectorAll('[data-select-battle]');
      for (var bIdx = 0; bIdx < bBtns.length; bIdx++) {
        bBtns[bIdx].addEventListener('click', function () {
          var bid = this.getAttribute('data-select-battle');
          var bObj = store.getBattleById(bid);
          store.selectBattle(bid);
          if (bObj) {
            mapEngine.flyToPoint(bObj.lat, bObj.lon, bObj.theater === 'pacific' ? 4 : 5);
          }
        });
      }
    }

    function renderTacticalHudKey(tac) {
      if (!elTacticalKey || !tac) return;
      var hudKey = tac.id + '|' + store.state.tacticalSideFilter + '|' +
        (store.state.showPrevFrontline ? '1' : '0') + '|' +
        (store.state.tacticalPhaseIndex > 0 ? 'hasPrev' : 'p0');
      if (hudKey === lastTacHudKey) return;
      lastTacHudKey = hudKey;

      var sidesObj = tac.sides || {
        ussr: { label: 'СССР (РККА)', shortLabel: 'СССР' },
        axis: { label: 'Вермахт (Ось)', shortLabel: 'Вермахт' }
      };
      var sideKeys = Object.keys(sidesObj);
      var activeFilter = store.state.tacticalSideFilter || 'all';
      var hasPrev = store.state.tacticalPhaseIndex > 0;

      var html = '<span class="tac-key-label">Стороны:</span>' +
        '<button type="button" class="chip-btn chip-btn--tac-side' + (activeFilter === 'all' ? ' is-active' : '') + '" data-tac-side-filter="all">Все</button>';

      for (var i = 0; i < sideKeys.length; i++) {
        var sk = sideKeys[i];
        var shortName = sidesObj[sk].shortLabel || sidesObj[sk].label;
        var isAct = activeFilter === sk;
        html += '<button type="button" class="chip-btn chip-btn--tac-side chip-btn--side-' + esc(sk) + (isAct ? ' is-active' : '') + '" data-tac-side-filter="' + esc(sk) + '" title="Показать преимущественно ' + esc(sidesObj[sk].label || shortName) + '">' +
          '<span class="side-dot side-dot--' + esc(sk) + '"></span>' +
          esc(shortName) +
          '</button>';
      }

      html += '<div class="hud-divider"></div>' +
        '<button type="button" id="btn-toggle-prev-frontline" class="chip-btn' +
        (store.state.showPrevFrontline ? ' is-active' : '') +
        (!hasPrev ? ' is-phase-first' : '') +
        '" title="' + (hasPrev ? 'Показать/скрыть линию фронта прошлой фазы пунктиром' : 'Предыдущий рубеж отображается начиная с фазы 2') + '">' +
        'Прошлый рубеж' +
        '</button>';

      elTacticalKey.innerHTML = html;

      var sideBtns = elTacticalKey.querySelectorAll('[data-tac-side-filter]');
      for (var b = 0; b < sideBtns.length; b++) {
        sideBtns[b].addEventListener('click', function () {
          store.setTacticalSideFilter(this.getAttribute('data-tac-side-filter'));
        });
      }
      var prevBtn = document.getElementById('btn-toggle-prev-frontline');
      if (prevBtn) {
        prevBtn.addEventListener('click', function () {
          store.togglePrevFrontline();
        });
      }
    }

    function renderChrome() {
      var curMonth = store.getCurrentMonth();
      var isTac = store.state.mode === 'tactical';
      var tac = isTac ? store.getActiveTactical() : null;
      var phase = isTac ? store.getCurrentTacticalPhase() : null;

      if (isTac && tac && phase) {
        elMonthLabel.textContent = phase.dateRange;
        elPhaseTag.textContent = phase.initiativeLabel || tac.title;
      } else if (curMonth) {
        elMonthLabel.textContent = curMonth.label;
        elPhaseTag.textContent = curMonth.phaseTag;
      }

      if (curMonth) {
        elSlider.value = String(store.state.monthIndex);
        elTickerText.textContent = curMonth.summary;
      }

      // Play/pause buttons & speed
      elPlayGlobalBtn.textContent = store.state.isPlayingGlobal ? '⏸ Пауза' : '▶ Пуск';
      elSpeedBtn.textContent = store.state.playSpeedMs <= 500 ? '2×' : '1×';

      // Theater filters active class
      for (var i = 0; i < elTheaterBtns.length; i++) {
        var t = elTheaterBtns[i].getAttribute('data-theater');
        elTheaterBtns[i].classList.toggle('is-active', t === store.state.theaterFilter);
      }

      // Layer buttons (hide global-only Occupation toggle in tactical mode)
      elLayerRelief.classList.toggle('is-active', store.state.layers.relief);
      elLayerFronts.classList.toggle('is-active', store.state.layers.frontlines);
      elLayerFronts.classList.toggle('is-hidden', isTac);
      elLayerRivers.classList.toggle('is-active', store.state.layers.rivers);

      // Mode switch between global HUD/timeline and tactical HUD/phase timeline
      if (isTac && tac) {
        if (elTheaterCluster) elTheaterCluster.classList.add('is-hidden');
        if (elTacticalKey) {
          elTacticalKey.classList.remove('is-hidden');
          renderTacticalHudKey(tac);
        }
        elGlobalBar.classList.add('is-hidden');
        elTacticalBar.classList.remove('is-hidden');

        elTacTitle.textContent = tac.title + ' (' + tac.dates + ')';
        elTacPlayBtn.textContent = store.state.isPlayingTactical ? '⏸ Пауза' : '▶ Автоход';
        elTacPlayBtn.classList.toggle('is-active', store.state.isPlayingTactical);
        if (elTacSpeedBtn) {
          var spdLabel = formatTacticalSpeed(store.state.tacticalPlaySpeedMs);
          elTacSpeedBtn.textContent = spdLabel;
          elTacSpeedBtn.title = 'Скорость автохода: ' + spdLabel + ' на фазу (нажмите для смены)';
        }
        elTacPrevBtn.disabled = store.state.tacticalPhaseIndex <= 0;
        elTacNextBtn.disabled = store.state.tacticalPhaseIndex >= tac.phases.length - 1;

        var stepsKey = tac.id + '|' + store.state.tacticalPhaseIndex + '|' +
          (store.state.isPlayingTactical ? '1' : '0') + '|' + store.state.tacticalPlaySpeedMs;
        if (stepsKey !== lastTacStepsKey) {
          lastTacStepsKey = stepsKey;
          var tacSideKeys = tac.sides ? Object.keys(tac.sides) : ['ussr', 'axis'];
          var cSideA = (SIDE_STYLES[tacSideKeys[0]] || SIDE_STYLES.ussr).color;
          var cSideB = (SIDE_STYLES[tacSideKeys[1]] || SIDE_STYLES.axis).color;
          var stepsHtml = '';
          for (var p = 0; p < tac.phases.length; p++) {
            var ph = tac.phases[p];
            var isCur = p === store.state.tacticalPhaseIndex;
            var isPlayingCur = isCur && store.state.isPlayingTactical;
            var initKey = ph.initiative || 'contested';
            var initCls = 'tac-step-dot--' + initKey;
            var dotStyle = initKey === 'contested'
              ? ' style="background:linear-gradient(135deg, ' + cSideB + ' 50%, ' + cSideA + ' 50%)"'
              : '';
            var stepLabel = ph.shortTitle ? ((p + 1) + '. ' + ph.shortTitle) : ('Фаза ' + (p + 1));
            stepsHtml += '<button type="button" class="tac-step-btn' + (isCur ? ' is-active' : '') + (isPlayingCur ? ' is-playing' : '') +
              '" data-tac-phase="' + p + '" style="--tac-step-ms:' + store.state.tacticalPlaySpeedMs + 'ms">' +
              '<span class="tac-step-head">' +
                '<span class="tac-step-dot ' + initCls + '"' + dotStyle + '></span>' +
                '<span class="tac-step-num">' + esc(stepLabel) + '</span>' +
              '</span>' +
              '<span class="tac-step-date">' + esc(ph.dateRange) + '</span>' +
              '<span class="tac-step-progress"></span>' +
              '</button>';
          }
          elTacSteps.innerHTML = stepsHtml;
          var btns = elTacSteps.querySelectorAll('[data-tac-phase]');
          for (var b = 0; b < btns.length; b++) {
            btns[b].addEventListener('click', function () {
              store.setPlayingTactical(false);
              store.setTacticalPhase(parseInt(this.getAttribute('data-tac-phase'), 10));
            });
          }
        }
      } else {
        if (elTheaterCluster) elTheaterCluster.classList.remove('is-hidden');
        if (elTacticalKey) elTacticalKey.classList.add('is-hidden');
        lastTacHudKey = null;
        lastTacStepsKey = null;
        elTacticalBar.classList.add('is-hidden');
        elGlobalBar.classList.remove('is-hidden');
      }

      // Highlight quick tactical jump pills if matching (or loading via lazy <script> injection)
      for (var q = 0; q < elTacQuickBtns.length; q++) {
        var tid = elTacQuickBtns[q].getAttribute('data-jump-tac');
        elTacQuickBtns[q].classList.toggle('is-active', store.state.activeTacticalId === tid);
        elTacQuickBtns[q].classList.toggle('is-loading', store.state.loadingTacticalId === tid);
      }

      // Sidebar header tabs (global mode) vs static title (tactical mode)
      if (elSidebarTabs && elSidebarTacTitle) {
        elSidebarTabs.classList.toggle('is-hidden', isTac);
        elSidebarTacTitle.classList.toggle('is-hidden', !isTac);
      }
      for (var stIdx = 0; stIdx < elSidebarTabBtns.length; stIdx++) {
        var tabName = elSidebarTabBtns[stIdx].getAttribute('data-sidebar-tab');
        var isTabActive = tabName === store.state.sidebarTab;
        elSidebarTabBtns[stIdx].classList.toggle('is-active', isTabActive);
        elSidebarTabBtns[stIdx].setAttribute('aria-selected', isTabActive ? 'true' : 'false');
      }

      renderLegend();
    }

    // Wire DOM event listeners
    elSlider.max = String(Math.max(0, store.months.length - 1));
    function onSliderChange() {
      var nextVal = parseInt(elSlider.value, 10);
      store.setPlayingGlobal(false);
      store.setMonthIndex(nextVal);
    }
    elSlider.addEventListener('input', onSliderChange);
    elSlider.addEventListener('change', onSliderChange);
    elPrevMonthBtn.addEventListener('click', function () {
      store.setPlayingGlobal(false);
      store.stepMonth(-1);
    });
    elNextMonthBtn.addEventListener('click', function () {
      store.setPlayingGlobal(false);
      store.stepMonth(1);
    });
    elPlayGlobalBtn.addEventListener('click', function () {
      if (store.state.monthIndex >= store.months.length - 1 && !store.state.isPlayingGlobal) {
        store.setMonthIndex(0);
      }
      store.setPlayingGlobal(!store.state.isPlayingGlobal);
    });
    elSpeedBtn.addEventListener('click', function () {
      store.setPlaySpeed(store.state.playSpeedMs <= 500 ? 950 : 450);
    });

    elExitTacBtn.addEventListener('click', function () {
      store.exitTactical();
    });
    elTacPrevBtn.addEventListener('click', function () {
      store.setPlayingTactical(false);
      store.setTacticalPhase(store.state.tacticalPhaseIndex - 1);
    });
    elTacNextBtn.addEventListener('click', function () {
      store.setPlayingTactical(false);
      store.setTacticalPhase(store.state.tacticalPhaseIndex + 1);
    });
    elTacPlayBtn.addEventListener('click', function () {
      var tac = store.getActiveTactical();
      if (tac && store.state.tacticalPhaseIndex >= tac.phases.length - 1 && !store.state.isPlayingTactical) {
        store.setTacticalPhase(0);
      }
      store.setPlayingTactical(!store.state.isPlayingTactical);
    });
    if (elTacSpeedBtn) {
      elTacSpeedBtn.addEventListener('click', function () {
        var cur = store.state.tacticalPlaySpeedMs;
        var idx = TACTICAL_SPEED_PRESETS.indexOf(cur);
        var next = TACTICAL_SPEED_PRESETS[(idx + 1) % TACTICAL_SPEED_PRESETS.length];
        store.setTacticalPlaySpeed(next);
      });
    }

    for (var tb = 0; tb < elTheaterBtns.length; tb++) {
      elTheaterBtns[tb].addEventListener('click', function () {
        store.setTheaterFilter(this.getAttribute('data-theater'));
      });
    }

    for (var sbi = 0; sbi < elSidebarTabBtns.length; sbi++) {
      elSidebarTabBtns[sbi].addEventListener('click', function () {
        var tab = this.getAttribute('data-sidebar-tab');
        store.setSidebarTab(tab);
      });
    }

    elLayerRelief.addEventListener('click', function () { store.toggleLayer('relief'); });
    elLayerFronts.addEventListener('click', function () { store.toggleLayer('frontlines'); });
    elLayerRivers.addEventListener('click', function () { store.toggleLayer('rivers'); });

    elLegendBtn.addEventListener('click', function () {
      elLegendBox.classList.toggle('is-hidden');
      elLegendBtn.classList.toggle('is-active', !elLegendBox.classList.contains('is-hidden'));
    });

    elSidebarToggle.addEventListener('click', function () {
      elSidebar.classList.toggle('is-collapsed');
      var open = !elSidebar.classList.contains('is-collapsed');
      elSidebarToggle.classList.toggle('is-active', open);
      elSidebarToggle.textContent = open ? 'Скрыть ▸' : '◀ Сводка';
      if (store.state.mode === 'tactical' && mapEngine.rebuildTacticalOverlays) {
        mapEngine.rebuildTacticalOverlays();
      }
    });

    elSearchInput.addEventListener('focus', function () {
      renderSearchDropdown();
    });
    elSearchInput.addEventListener('input', function () {
      store.setSearchQuery(this.value);
      renderSearchDropdown();
    });
    document.addEventListener('click', function (ev) {
      if (!elSearchResults.contains(ev.target) && ev.target !== elSearchInput) {
        elSearchResults.classList.add('is-hidden');
      }
    });

    for (var qb = 0; qb < elTacQuickBtns.length; qb++) {
      elTacQuickBtns[qb].addEventListener('click', function () {
        var tid = this.getAttribute('data-jump-tac');
        store.openTactical(tid);
      });
    }

    // Keyboard shortcuts: Left / Right arrow to scrub timeline or tactical phases; Esc to exit tactical
    document.addEventListener('keydown', function (ev) {
      if (ev.target && (ev.target.tagName === 'INPUT' || ev.target.tagName === 'TEXTAREA')) return;
      if (ev.key === 'ArrowLeft') {
        if (store.state.mode === 'tactical') {
          store.setPlayingTactical(false);
          store.setTacticalPhase(store.state.tacticalPhaseIndex - 1);
        } else {
          store.setPlayingGlobal(false);
          store.stepMonth(-1);
        }
      } else if (ev.key === 'ArrowRight') {
        if (store.state.mode === 'tactical') {
          store.setPlayingTactical(false);
          store.setTacticalPhase(store.state.tacticalPhaseIndex + 1);
        } else {
          store.setPlayingGlobal(false);
          store.stepMonth(1);
        }
      } else if (ev.key === 'Escape' && store.state.mode === 'tactical') {
        store.exitTactical();
      }
    });

    // Subscribe UI & Map to store (render DOM before mapEngine.sync so camera padding reads updated UI bars/sidebar)
    store.subscribe(function (_state, reason) {
      var sidebarJustOpened = false;
      if (reason === 'selectBattle' || reason === 'jumpToBattle' || reason === 'selectRegion' ||
          reason === 'enterTactical' || reason === 'sidebarTab' ||
          (reason === 'selectUnit' && store.state.selectedUnitId) ||
          (reason === 'selectArrow' && store.state.selectedArrowIndex !== null)) {
        if (elSidebar.classList.contains('is-collapsed')) {
          elSidebar.classList.remove('is-collapsed');
          elSidebarToggle.classList.add('is-active');
          elSidebarToggle.textContent = 'Скрыть ▸';
          sidebarJustOpened = true;
        }
      }
      renderChrome();
      renderSidebar(reason);
      updateLayoutInsets();
      mapEngine.sync(reason);
      if (sidebarJustOpened && store.state.mode === 'tactical' && mapEngine.rebuildTacticalOverlays) {
        mapEngine.rebuildTacticalOverlays();
      }
      syncPlaybackTimers();
    });

    // Initial render
    renderChrome();
    renderSidebar('init');
    updateLayoutInsets();
  }

  var payload = { createUI: createUI };
  if (typeof module !== 'undefined' && module.exports) { module.exports = payload; }
  root.WW2_UI = payload;
})(typeof window !== 'undefined' ? window : globalThis);
