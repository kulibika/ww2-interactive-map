// Manifest & lazy <script> loader for detailed tactical battles (100% file:// offline compatible, no XHR/HTTP)
(function (root) {
  var TACTICAL_MANIFEST = {
    moscow: 'data/tactical/moscow.js',
    stalingrad: 'data/tactical/stalingrad.js',
    kursk: 'data/tactical/kursk.js',
    midway: 'data/tactical/midway.js',
    normandy: 'data/tactical/normandy.js',
    berlin: 'data/tactical/berlin.js'
  };

  var existing = (root.WW2_TACTICAL && root.WW2_TACTICAL.TACTICAL_BATTLES) || {};
  var TACTICAL_BATTLES = existing;
  var inFlight = {};

  function hasTactical(id) {
    return !!(id && Object.prototype.hasOwnProperty.call(TACTICAL_MANIFEST, id));
  }

  function isLoaded(id) {
    return !!(id && TACTICAL_BATTLES[id]);
  }

  function loadTacticalBattle(id) {
    if (!hasTactical(id)) {
      return Promise.reject(new Error('Unknown tactical battle: ' + id));
    }
    if (TACTICAL_BATTLES[id]) {
      return Promise.resolve(TACTICAL_BATTLES[id]);
    }
    if (inFlight[id]) {
      return inFlight[id];
    }

    // Node.js fallback (unit tests)
    if (typeof document === 'undefined') {
      if (typeof require === 'function') {
        try {
          var loaded = require('./tactical/' + id + '.js');
          if (loaded && loaded.id) {
            TACTICAL_BATTLES[loaded.id] = loaded;
          }
          return Promise.resolve(TACTICAL_BATTLES[id] || loaded);
        } catch (err) {
          return Promise.reject(err);
        }
      }
      return Promise.reject(new Error('No script loader available for tactical battle: ' + id));
    }

    // Browser file:// compatible <script> injection (no XHR/HTTP, no CORS errors)
    inFlight[id] = new Promise(function (resolve, reject) {
      var script = document.createElement('script');
      script.src = TACTICAL_MANIFEST[id];
      script.async = true;
      script.setAttribute('data-tactical-script', id);

      script.onload = function () {
        delete inFlight[id];
        var battle = TACTICAL_BATTLES[id];
        if (battle) {
          resolve(battle);
        } else {
          reject(new Error('Tactical battle script loaded without registering: ' + id));
        }
      };

      script.onerror = function () {
        delete inFlight[id];
        if (script.parentNode) script.parentNode.removeChild(script);
        reject(new Error('Failed to load tactical script: ' + TACTICAL_MANIFEST[id]));
      };

      (document.head || document.documentElement).appendChild(script);
    });

    return inFlight[id];
  }

  // In Node.js tests (no DOM), eagerly populate TACTICAL_BATTLES from the split modules for synchronous inspection
  if (typeof document === 'undefined' && typeof module !== 'undefined' && typeof require === 'function') {
    var ids = Object.keys(TACTICAL_MANIFEST);
    for (var i = 0; i < ids.length; i++) {
      var bid = ids[i];
      if (!TACTICAL_BATTLES[bid]) {
        var mod = require('./tactical/' + bid + '.js');
        if (mod && mod.id) TACTICAL_BATTLES[mod.id] = mod;
      }
    }
  }

  var payload = {
    TACTICAL_MANIFEST: TACTICAL_MANIFEST,
    TACTICAL_BATTLES: TACTICAL_BATTLES,
    hasTactical: hasTactical,
    isLoaded: isLoaded,
    loadTacticalBattle: loadTacticalBattle
  };

  if (typeof module !== 'undefined' && module.exports) { module.exports = payload; }
  root.WW2_TACTICAL = payload;
})(typeof window !== 'undefined' ? window : globalThis);
