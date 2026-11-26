// Tactical battle map layer renderer: calm frontlines (+ previous phase reference), pockets,
// side-coded curved directional arrows with numbered badges, landmarks, and interactive units
(function (root) {
  var SIDE_STYLES = {
    ussr: {
      color: '#ef4444',
      bright: '#fca5a5',
      fill: '#991b1b',
      zoneFill: '#ef4444',
      casing: '#140709',
      badgeBg: '#dc2626',
      badgeBorder: '#fecaca',
      badgeText: '#ffffff',
      defaultLabel: 'СССР'
    },
    allies: {
      color: '#38bdf8',
      bright: '#bae6fd',
      fill: '#1e40af',
      zoneFill: '#38bdf8',
      casing: '#061524',
      badgeBg: '#0284c7',
      badgeBorder: '#bae6fd',
      badgeText: '#ffffff',
      defaultLabel: 'Союзники'
    },
    axis: {
      color: '#f59e0b',
      bright: '#fde68a',
      fill: '#92400e',
      zoneFill: '#f59e0b',
      casing: '#181004',
      badgeBg: '#d97706',
      badgeBorder: '#fef08a',
      badgeText: '#0f172a',
      defaultLabel: 'Ось'
    }
  };

  var MINI_KIND_ICONS = {
    air_strike: '<svg viewBox="0 0 16 16" width="11" height="11" fill="currentColor" aria-hidden="true"><path d="M1.5 8.5l5-1.2L8 2l1.5 5.3 5 1.2-5 1.2L8 14l-1.5-4.3z"/></svg>',
    amphibious: '<svg viewBox="0 0 16 16" width="11" height="11" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M8 2.5v10M5 5.5h6M3.5 9.5a4.5 4.5 0 0 0 9 0"/></svg>',
    airborne: '<svg viewBox="0 0 16 16" width="11" height="11" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 7.5a5.5 5.5 0 0 1 11 0Z"/><path d="M3.5 7.5L8 13.5l4.5-6"/></svg>',
    retreat: '<svg viewBox="0 0 16 16" width="11" height="11" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 4L2.5 7.5 6 11"/><path d="M3 7.5h6.5a3.5 3.5 0 0 1 0 7H8"/></svg>'
  };

  var ARROW_KIND_META = {
    attack: { label: 'Наступление', dashArray: null, weight: 4.5, opacity: 0.96, miniIcon: '' },
    counterattack: { label: 'Контрудар', dashArray: null, weight: 4.5, opacity: 0.96, miniIcon: '' },
    air_strike: { label: 'Авиаудар', dashArray: '11 8', weight: 3.8, opacity: 0.95, miniIcon: MINI_KIND_ICONS.air_strike },
    amphibious: { label: 'Морской десант', dashArray: '13 7', weight: 4.2, opacity: 0.96, miniIcon: MINI_KIND_ICONS.amphibious },
    airborne: { label: 'Воздушный десант', dashArray: '2 8', weight: 3.8, opacity: 0.96, miniIcon: MINI_KIND_ICONS.airborne },
    retreat: { label: 'Отход', dashArray: '7 7', weight: 3.4, opacity: 0.82, miniIcon: MINI_KIND_ICONS.retreat }
  };

  var UNIT_GLYPHS = {
    armor: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="8" width="16" height="8" rx="4"/></svg>',
    infantry: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><line x1="4" y1="6" x2="20" y2="18"/><line x1="20" y1="6" x2="4" y2="18"/></svg>',
    naval: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 4v14M7 9h10M5 14c0 3.5 3.1 6 7 6s7-2.5 7-6"/></svg>',
    air: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12l8-2 2-6 2 6 8 2-8 2-2 6-2-6z"/></svg>',
    airborne: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 11a8 8 0 0 1 16 0Z"/><path d="M4 11l8 8 8-8"/></svg>'
  };

  function escHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function resolveSideLabel(side, tac, useFull) {
    if (tac && tac.sides && tac.sides[side]) {
      return useFull ? (tac.sides[side].label || tac.sides[side].shortLabel) : (tac.sides[side].shortLabel || tac.sides[side].label);
    }
    var st = SIDE_STYLES[side] || SIDE_STYLES.axis;
    return st.defaultLabel;
  }

  function resolveArrowMeta(arr, tac) {
    var side = arr && arr.side;
    if (!side || !SIDE_STYLES[side]) {
      var t = (arr && arr.type) || '';
      if (t === 'ussr_attack') side = 'ussr';
      else if (t === 'allies_attack' || t === 'amphibious' || t === 'airborne') side = 'allies';
      else side = 'axis';
    }
    var kind = arr && arr.kind;
    if (!kind || !ARROW_KIND_META[kind]) {
      var t2 = (arr && arr.type) || '';
      if (t2 in ARROW_KIND_META) kind = t2;
      else kind = 'attack';
    }
    var style = SIDE_STYLES[side] || SIDE_STYLES.axis;
    var kindMeta = ARROW_KIND_META[kind] || ARROW_KIND_META.attack;
    return {
      side: side,
      kind: kind,
      sideLabel: resolveSideLabel(side, tac, false),
      sideFullLabel: resolveSideLabel(side, tac, true),
      kindLabel: kindMeta.label,
      style: style,
      kindMeta: kindMeta
    };
  }

  function smoothPolylineChaikin(coords, iterations) {
    var pts = coords.slice();
    var iters = iterations || 2;
    for (var it = 0; it < iters; it++) {
      if (pts.length < 3) break;
      var next = [pts[0]];
      for (var i = 0; i < pts.length - 1; i++) {
        var p0 = pts[i];
        var p1 = pts[i + 1];
        if (i > 0) {
          next.push([p0[0] * 0.75 + p1[0] * 0.25, p0[1] * 0.75 + p1[1] * 0.25]);
        }
        if (i < pts.length - 2) {
          next.push([p0[0] * 0.25 + p1[0] * 0.75, p0[1] * 0.25 + p1[1] * 0.75]);
        }
      }
      next.push(pts[pts.length - 1]);
      pts = next;
    }
    return pts;
  }

  function buildCurvedTwoPoint(p0, p1, curveFactor) {
    if (!curveFactor || Math.abs(curveFactor) < 0.005) {
      return [p0, p1];
    }
    var midLat = (p0[0] + p1[0]) * 0.5;
    var cosLat = Math.max(0.25, Math.cos(midLat * Math.PI / 180));
    var dx = (p1[1] - p0[1]) * cosLat;
    var dy = p1[0] - p0[0];
    var len = Math.sqrt(dx * dx + dy * dy);
    if (len < 1e-6) return [p0, p1];

    // Right-hand perpendicular in (lon*cosLat, lat) coordinates: (dy, -dx)
    var nx = dy / len;
    var ny = -dx / len;
    var bulge = len * curveFactor;
    var ctrlLat = midLat + ny * bulge;
    var ctrlLon = (p0[1] + p1[1]) * 0.5 + (nx * bulge) / cosLat;

    var steps = 12;
    var out = [];
    for (var s = 0; s <= steps; s++) {
      var t = s / steps;
      var mt = 1 - t;
      out.push([
        mt * mt * p0[0] + 2 * mt * t * ctrlLat + t * t * p1[0],
        mt * mt * p0[1] + 2 * mt * t * ctrlLon + t * t * p1[1]
      ]);
    }
    return out;
  }

  function computePhaseArrowCurves(arrows) {
    if (!arrows || !arrows.length) return [];
    var n = arrows.length;
    var curves = new Array(n);
    var metrics = [];

    for (var i = 0; i < n; i++) {
      var c = arrows[i].coords || [];
      if (c.length < 2) {
        metrics.push(null);
        curves[i] = 0;
        continue;
      }
      var p0 = c[0];
      var p1 = c[c.length - 1];
      var midLat = (p0[0] + p1[0]) * 0.5;
      var cosLat = Math.max(0.25, Math.cos(midLat * Math.PI / 180));
      var dx = (p1[1] - p0[1]) * cosLat;
      var dy = p1[0] - p0[0];
      var len = Math.sqrt(dx * dx + dy * dy);
      metrics.push({
        p0: p0,
        p1: p1,
        rawMx: (p0[1] + p1[1]) * 0.5,
        rawMy: midLat,
        ux: len > 1e-6 ? dx / len : 0,
        uy: len > 1e-6 ? dy / len : 0,
        len: len,
        cosLat: cosLat,
        isTwoPt: c.length === 2
      });
      curves[i] = c.length === 2 ? 0.06 : 0;
    }

    // Separate opposing or closely parallel 2-point arrows in two passes using shared-latitude
    // metric differences (avoids cosLat*lon distortion near antimeridian) and non-crossing bend signs.
    var opposingSign = new Array(n);
    for (var a = 0; a < n; a++) {
      var ma = metrics[a];
      if (!ma || ma.len < 1e-6) continue;
      for (var b = a + 1; b < n; b++) {
        var mb = metrics[b];
        if (!mb || mb.len < 1e-6) continue;
        var avgLen = (ma.len + mb.len) * 0.5;
        var avgCosLat = Math.max(0.25, Math.cos((ma.rawMy + mb.rawMy) * 0.5 * Math.PI / 180));
        var dmx = (ma.rawMx - mb.rawMx) * avgCosLat;
        var dmy = ma.rawMy - mb.rawMy;
        var midDist = Math.sqrt(dmx * dmx + dmy * dmy);
        if (midDist < avgLen * 0.45) {
          var dot = ma.ux * mb.ux + ma.uy * mb.uy;
          if (dot < -0.55) {
            // Bend each arrow away from the other's side when already laterally offset; default to right-hand lanes if collinear
            var rnxA = ma.uy;
            var rnyA = -ma.ux;
            var lateralA = dmx * rnxA + dmy * rnyA;
            var sign;
            if (Math.abs(lateralA) > avgLen * 0.025) {
              sign = lateralA > 0 ? 1 : -1;
            } else {
              sign = opposingSign[a] || opposingSign[b] || 1;
            }
            if (!opposingSign[a]) opposingSign[a] = sign;
            if (!opposingSign[b]) opposingSign[b] = sign;
            if (ma.isTwoPt) curves[a] = opposingSign[a] * 0.18;
            if (mb.isTwoPt) curves[b] = opposingSign[b] * 0.18;
          }
        }
      }
    }

    for (var a2 = 0; a2 < n; a2++) {
      var ma2 = metrics[a2];
      if (!ma2 || ma2.len < 1e-6) continue;
      for (var b2 = a2 + 1; b2 < n; b2++) {
        var mb2 = metrics[b2];
        if (!mb2 || mb2.len < 1e-6) continue;
        var avgLen2 = (ma2.len + mb2.len) * 0.5;
        var avgCosLat2 = Math.max(0.25, Math.cos((ma2.rawMy + mb2.rawMy) * 0.5 * Math.PI / 180));
        var dmx2 = (ma2.rawMx - mb2.rawMx) * avgCosLat2;
        var dmy2 = ma2.rawMy - mb2.rawMy;
        var midDist2 = Math.sqrt(dmx2 * dmx2 + dmy2 * dmy2);
        if (midDist2 < avgLen2 * 0.45) {
          var dot2 = ma2.ux * mb2.ux + ma2.uy * mb2.uy;
          if (dot2 > 0.72) {
            var oppSign = opposingSign[a2] || opposingSign[b2] || 0;
            if (oppSign) {
              // Keep both parallel arrows on their non-crossing side of opposing traffic, split into inner & outer lanes
              var outNx = oppSign * ma2.uy;
              var outNy = oppSign * (-ma2.ux);
              var relOut = dmx2 * outNx + dmy2 * outNy;
              if (relOut >= 0) {
                if (ma2.isTwoPt) curves[a2] = oppSign * 0.25;
                if (mb2.isTwoPt) curves[b2] = oppSign * 0.07;
              } else {
                if (ma2.isTwoPt) curves[a2] = oppSign * 0.07;
                if (mb2.isTwoPt) curves[b2] = oppSign * 0.25;
              }
            } else {
              var rnx2 = ma2.uy;
              var rny2 = -ma2.ux;
              var relRight = dmx2 * rnx2 + dmy2 * rny2;
              if (relRight >= 0) {
                if (ma2.isTwoPt) curves[a2] = 0.14;
                if (mb2.isTwoPt) curves[b2] = -0.14;
              } else {
                if (ma2.isTwoPt) curves[a2] = -0.14;
                if (mb2.isTwoPt) curves[b2] = 0.14;
              }
            }
          }
        }
      }
    }

    var results = [];
    for (var k = 0; k < n; k++) {
      var raw = arrows[k].coords || [];
      if (raw.length === 2) {
        results.push(buildCurvedTwoPoint(raw[0], raw[1], curves[k]));
      } else if (raw.length >= 3) {
        results.push(smoothPolylineChaikin(raw, 2));
      } else {
        results.push(raw);
      }
    }
    return results;
  }

  function intersectRayWithBox(originLat, originLon, dirLat, dirLon, box) {
    var bestT = Infinity;
    var hitLat = originLat;
    var hitLon = originLon;
    var eps = 1e-9;

    function testEdge(t, lat, lon) {
      if (t >= -eps && t < bestT &&
          lat >= box.minLat - 1e-6 && lat <= box.maxLat + 1e-6 &&
          lon >= box.minLon - 1e-6 && lon <= box.maxLon + 1e-6) {
        bestT = Math.max(0, t);
        hitLat = Math.max(box.minLat, Math.min(box.maxLat, lat));
        hitLon = Math.max(box.minLon, Math.min(box.maxLon, lon));
      }
    }

    if (Math.abs(dirLon) > eps) {
      var tMinX = (box.minLon - originLon) / dirLon;
      testEdge(tMinX, originLat + tMinX * dirLat, box.minLon);
      var tMaxX = (box.maxLon - originLon) / dirLon;
      testEdge(tMaxX, originLat + tMaxX * dirLat, box.maxLon);
    }
    if (Math.abs(dirLat) > eps) {
      var tMinY = (box.minLat - originLat) / dirLat;
      testEdge(tMinY, box.minLat, originLon + tMinY * dirLon);
      var tMaxY = (box.maxLat - originLat) / dirLat;
      testEdge(tMaxY, box.maxLat, originLon + tMaxY * dirLon);
    }
    return [hitLat, hitLon];
  }

  function boxPerimeterT(pt, box) {
    var lat = pt[0];
    var lon = pt[1];
    var w = Math.max(1e-9, box.maxLon - box.minLon);
    var h = Math.max(1e-9, box.maxLat - box.minLat);
    var dBot = Math.abs(lat - box.minLat);
    var dRight = Math.abs(lon - box.maxLon);
    var dTop = Math.abs(lat - box.maxLat);
    var dLeft = Math.abs(lon - box.minLon);
    var minD = Math.min(dBot, dRight, dTop, dLeft);
    if (minD === dBot) return Math.max(0, Math.min(1, (lon - box.minLon) / w));
    if (minD === dRight) return 1 + Math.max(0, Math.min(1, (lat - box.minLat) / h));
    if (minD === dTop) return 2 + Math.max(0, Math.min(1, (box.maxLon - lon) / w));
    return 3 + Math.max(0, Math.min(1, (box.maxLat - lat) / h));
  }

  // Splits a generous theater bounding box along an open frontline polyline into leftPoly (left of
  // traversal coords[0]->coords[n-1] in (lon,lat) space) and rightPoly (right of traversal).
  function buildSplitTerritoryPolygons(coords, padLat, padLon) {
    if (!coords || coords.length < 2) return null;
    var pLat = padLat == null ? 8 : padLat;
    var pLon = padLon == null ? 12 : padLon;
    var minLat = Infinity;
    var maxLat = -Infinity;
    var minLon = Infinity;
    var maxLon = -Infinity;
    for (var i = 0; i < coords.length; i++) {
      if (coords[i][0] < minLat) minLat = coords[i][0];
      if (coords[i][0] > maxLat) maxLat = coords[i][0];
      if (coords[i][1] < minLon) minLon = coords[i][1];
      if (coords[i][1] > maxLon) maxLon = coords[i][1];
    }
    var box = {
      minLat: minLat - pLat,
      maxLat: maxLat + pLat,
      minLon: minLon - pLon,
      maxLon: maxLon + pLon
    };

    var first = coords[0];
    var second = coords[1];
    var last = coords[coords.length - 1];
    var prevLast = coords[coords.length - 2];

    var startPt = intersectRayWithBox(first[0], first[1], first[0] - second[0], first[1] - second[1], box);
    var endPt = intersectRayWithBox(last[0], last[1], last[0] - prevLast[0], last[1] - prevLast[1], box);

    var tS = boxPerimeterT(startPt, box);
    var tE = boxPerimeterT(endPt, box);
    var corners = [
      [box.minLat, box.minLon], // t = 0
      [box.minLat, box.maxLon], // t = 1
      [box.maxLat, box.maxLon], // t = 2
      [box.maxLat, box.minLon]  // t = 3
    ];

    var ccwDist = (tS - tE + 4) % 4;
    if (ccwDist < 1e-7) ccwDist = 4;
    var ccwCorners = [];
    for (var c = 0; c < 4; c++) {
      var d = (c - tE + 4) % 4;
      if (d > 1e-6 && d < ccwDist - 1e-6) {
        ccwCorners.push({ d: d, pt: corners[c] });
      }
    }
    ccwCorners.sort(function (a, b) { return a.d - b.d; });

    var cwDist = (tE - tS + 4) % 4;
    if (cwDist < 1e-7) cwDist = 4;
    var cwCorners = [];
    for (var c2 = 0; c2 < 4; c2++) {
      var d2 = (tE - c2 + 4) % 4;
      if (d2 > 1e-6 && d2 < cwDist - 1e-6) {
        cwCorners.push({ d: d2, pt: corners[c2] });
      }
    }
    cwCorners.sort(function (a, b) { return a.d - b.d; });

    var spine = [startPt].concat(coords, [endPt]);
    var leftPoly = spine.slice();
    for (var li = 0; li < ccwCorners.length; li++) leftPoly.push(ccwCorners[li].pt);
    var rightPoly = spine.slice();
    for (var ri = 0; ri < cwCorners.length; ri++) rightPoly.push(cwCorners[ri].pt);

    return { leftPoly: leftPoly, rightPoly: rightPoly, box: box };
  }

  function pointInPolygon(lat, lon, ring) {
    if (!ring || ring.length < 3) return false;
    var inside = false;
    for (var i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      var xi = ring[i][1];
      var yi = ring[i][0];
      var xj = ring[j][1];
      var yj = ring[j][0];
      var intersect = ((yi > lat) !== (yj > lat)) &&
        (lon < ((xj - xi) * (lat - yi)) / ((yj - yi) || 1e-12) + xi);
      if (intersect) inside = !inside;
    }
    return inside;
  }

  function polygonSignedArea(ring) {
    if (!ring || ring.length < 3) return 0;
    var area = 0;
    for (var i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      area += (ring[j][1] * ring[i][0]) - (ring[i][1] * ring[j][0]);
    }
    return area * 0.5;
  }

  function distPointToPolylineDeg(lat, lon, coords) {
    if (!coords || coords.length < 2) return Infinity;
    var cosLat = Math.max(0.25, Math.cos(lat * Math.PI / 180));
    var px = lon * cosLat;
    var py = lat;
    var best = Infinity;
    for (var i = 0; i < coords.length - 1; i++) {
      var ax = coords[i][1] * cosLat;
      var ay = coords[i][0];
      var bx = coords[i + 1][1] * cosLat;
      var by = coords[i + 1][0];
      var dx = bx - ax;
      var dy = by - ay;
      var lenSq = dx * dx + dy * dy;
      var t = lenSq > 1e-12 ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lenSq)) : 0;
      var dist = Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
      if (dist < best) best = dist;
    }
    return best;
  }

  // Offset a screen-space polyline perpendicularly (positive offsetPx => geographic LEFT side of traversal)
  function buildOffsetScreenPolyline(pts, offsetPx) {
    if (!pts || pts.length < 2) return pts || [];
    var segNormals = [];
    for (var i = 0; i < pts.length - 1; i++) {
      var dx = pts[i + 1].x - pts[i].x;
      var dy = pts[i + 1].y - pts[i].y;
      var len = Math.hypot(dx, dy);
      if (len < 1e-5) {
        segNormals.push(segNormals.length ? segNormals[segNormals.length - 1] : { nx: 0, ny: -1 });
      } else {
        // Screen coords have +y DOWN, so geographic LEFT = (+dy, -dx) / len
        segNormals.push({ nx: dy / len, ny: -dx / len });
      }
    }
    var out = [];
    for (var v = 0; v < pts.length; v++) {
      var mx, my, scale;
      if (v === 0) {
        mx = segNormals[0].nx;
        my = segNormals[0].ny;
        scale = offsetPx;
      } else if (v === pts.length - 1) {
        mx = segNormals[segNormals.length - 1].nx;
        my = segNormals[segNormals.length - 1].ny;
        scale = offsetPx;
      } else {
        var n0 = segNormals[v - 1];
        var n1 = segNormals[v];
        var sx = n0.nx + n1.nx;
        var sy = n0.ny + n1.ny;
        var slen = Math.hypot(sx, sy);
        if (slen < 1e-4) {
          mx = n1.nx;
          my = n1.ny;
          scale = offsetPx;
        } else {
          mx = sx / slen;
          my = sy / slen;
          var dot = mx * n1.nx + my * n1.ny;
          var clampedDot = Math.max(0.55, Math.abs(dot));
          scale = offsetPx / clampedDot;
        }
      }
      out.push({ x: pts[v].x + mx * scale, y: pts[v].y + my * scale });
    }
    return out;
  }

  function createTacticalEngine(map, layerGroup) {
    var L = root.L;
    var svgZones = L.svg({ pane: 'paneTacticalZones', padding: 0.6 });
    var svgGhosts = L.svg({ pane: 'paneTacticalGhosts', padding: 0.6 });
    var svgLines = L.svg({ pane: 'paneTacticalLines', padding: 0.6 });

    function shortUnitLabel(unit) {
      if (unit && unit.shortName) return unit.shortName;
      var name = unit && unit.name ? unit.name : '';
      if (!name) return '';
      var idx = name.indexOf('(');
      var base = idx > 4 ? name.slice(0, idx).trim() : name;
      base = base
        .replace(/гвардейская танковая армия/gi, 'гв. ТА')
        .replace(/гвардейские танковые армии/gi, 'гв. ТА')
        .replace(/гвардейская армия/gi, 'гв. А')
        .replace(/танковая группа/gi, 'ТГр')
        .replace(/танковая армия/gi, 'ТА')
        .replace(/ударная армия/gi, 'уд. А')
        .replace(/танковый корпус/gi, 'ТК')
        .replace(/Оперативное соединение/gi, 'Соед.')
        .replace(/воздушно-десантные дивизии/gi, 'ВДД');
      return base.length > 32 ? base.slice(0, 30) + '…' : base;
    }

    var currentTac = null;
    var currentPhase = null;
    var currentOptions = {};
    var zoneRecords = [];
    var frontlineRecords = [];
    var arrowRecords = [];
    var unitRecords = [];
    var dynamicOverlayLayers = [];
    var hoveredArrowIndex = null;
    var hoveredUnitId = null;

    function boxesOverlap(a, b, pad) {
      var p = pad == null ? 3 : pad;
      return !(a[2] + p <= b[0] || a[0] - p >= b[2] || a[3] + p <= b[1] || a[1] - p >= b[3]);
    }

    function overlapArea(a, b) {
      var xO = Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0]));
      var yO = Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
      return xO * yO;
    }

    function getPolylineScreenPts(latlngs) {
      var pts = [];
      for (var i = 0; i < latlngs.length; i++) {
        pts.push(map.latLngToLayerPoint([latlngs[i][0], latlngs[i][1]]));
      }
      return pts;
    }

    function samplePolylineAtFraction(pts, frac) {
      if (!pts.length) return null;
      if (pts.length === 1) return { x: pts[0].x, y: pts[0].y, tx: 1, ty: 0, totalLen: 0 };
      var segLens = [];
      var total = 0;
      for (var i = 0; i < pts.length - 1; i++) {
        var dx = pts[i + 1].x - pts[i].x;
        var dy = pts[i + 1].y - pts[i].y;
        var d = Math.sqrt(dx * dx + dy * dy);
        segLens.push(d);
        total += d;
      }
      if (total < 1e-4) return { x: pts[0].x, y: pts[0].y, tx: 1, ty: 0, totalLen: 0 };
      var target = Math.max(0, Math.min(1, frac)) * total;
      var acc = 0;
      for (var j = 0; j < segLens.length; j++) {
        var seg = segLens[j];
        if (acc + seg >= target || j === segLens.length - 1) {
          var localT = seg > 1e-4 ? Math.max(0, Math.min(1, (target - acc) / seg)) : 0;
          var x = pts[j].x + (pts[j + 1].x - pts[j].x) * localT;
          var y = pts[j].y + (pts[j + 1].y - pts[j].y) * localT;
          var tx = seg > 1e-4 ? (pts[j + 1].x - pts[j].x) / seg : 1;
          var ty = seg > 1e-4 ? (pts[j + 1].y - pts[j].y) / seg : 0;
          return { x: x, y: y, tx: tx, ty: ty, totalLen: total };
        }
        acc += seg;
      }
      var last = pts[pts.length - 1];
      return { x: last.x, y: last.y, tx: 1, ty: 0, totalLen: total };
    }

    function sliceScreenPtsToLength(pts, targetLen) {
      if (!pts || pts.length < 2) return pts || [];
      if (targetLen <= 0) return [pts[0], pts[0]];
      var out = [pts[0]];
      var acc = 0;
      for (var i = 0; i < pts.length - 1; i++) {
        var dx = pts[i + 1].x - pts[i].x;
        var dy = pts[i + 1].y - pts[i].y;
        var seg = Math.sqrt(dx * dx + dy * dy);
        if (acc + seg >= targetLen) {
          var remain = Math.max(0, targetLen - acc);
          var t = seg > 1e-4 ? Math.max(0, Math.min(1, remain / seg)) : 0;
          out.push(L.point(pts[i].x + dx * t, pts[i].y + dy * t));
          return out;
        }
        out.push(pts[i + 1]);
        acc += seg;
      }
      return out;
    }

    function blurMapEventTarget(ev) {
      if (ev && ev.originalEvent && ev.originalEvent.target && typeof ev.originalEvent.target.blur === 'function') {
        ev.originalEvent.target.blur();
      }
    }

    function collectScreenObstaclesInLayerCoords() {
      var obstacles = [];
      var container = map.getContainer();
      if (!container || typeof document === 'undefined') return { obstacles: obstacles, safeBox: null };

      var mapRect = container.getBoundingClientRect();
      var toLayerPt = function (clientX, clientY) {
        return map.containerPointToLayerPoint([clientX - mapRect.left, clientY - mapRect.top]);
      };

      // Mounted unit cards, unit captions, landmark dots & labels
      var domEls = container.querySelectorAll('.tac-unit-card, .tac-unit-caption, .tac-landmark, .tac-landmark-label');
      for (var i = 0; i < domEls.length; i++) {
        var r = domEls[i].getBoundingClientRect();
        if (r.width === 0 && r.height === 0) continue;
        var tl = toLayerPt(r.left, r.top);
        var br = toLayerPt(r.right, r.bottom);
        obstacles.push([tl.x, tl.y, br.x, br.y]);
      }

      // Compute safe unobstructed viewport box in layer coords so badges stay inside readable area
      var topHud = document.querySelector('.hud-top');
      var botBar = document.getElementById('tactical-timeline-bar');
      var sb = document.getElementById('sidebar-panel');
      var zoomCtrl = document.querySelector('.leaflet-top.leaflet-left');

      var minClientX = mapRect.left + (zoomCtrl ? Math.max(54, zoomCtrl.getBoundingClientRect().right - mapRect.left + 8) : 56);
      var maxClientX = mapRect.right - 16;
      if (sb && !sb.classList.contains('is-collapsed')) {
        var sbW = sb.offsetWidth;
        if (sbW > 0 && sbW < mapRect.width * 0.65) {
          var sbRight = typeof window !== 'undefined' ? parseFloat(window.getComputedStyle(sb).right) : 12;
          if (isNaN(sbRight)) sbRight = 12;
          maxClientX = Math.min(maxClientX, mapRect.right - sbW - sbRight - 10);
        }
      }
      var minClientY = topHud ? (topHud.getBoundingClientRect().bottom + 8) : (mapRect.top + 96);
      var maxClientY = botBar && !botBar.classList.contains('is-hidden')
        ? (botBar.getBoundingClientRect().top - 8)
        : (mapRect.bottom - 96);

      var safeTL = toLayerPt(minClientX, minClientY);
      var safeBR = toLayerPt(maxClientX, maxClientY);
      return {
        obstacles: obstacles,
        safeBox: [safeTL.x, safeTL.y, safeBR.x, safeBR.y]
      };
    }

    function applyVisualState() {
      var sideFilter = currentOptions.sideFilter || 'all';
      var reliefOnline = !!currentOptions.reliefOnline;
      var selectedArrowIdx = (currentOptions.selectedArrowIndex !== undefined && currentOptions.selectedArrowIndex !== null)
        ? currentOptions.selectedArrowIndex
        : null;
      var selectedUnitId = currentOptions.selectedUnitId || null;
      var activeArrowIdx = hoveredArrowIndex !== null ? hoveredArrowIndex : selectedArrowIdx;
      var activeUnitId = hoveredUnitId !== null ? hoveredUnitId : selectedUnitId;

      var linkedUnitId = null;
      if (activeArrowIdx !== null && arrowRecords[activeArrowIdx] && arrowRecords[activeArrowIdx].arrow) {
        linkedUnitId = arrowRecords[activeArrowIdx].arrow.unitId || null;
      }

      // Update territorial control zone tint opacity
      var baseZoneOp = reliefOnline ? 0.14 : 0.17;
      var hotZoneOp = reliefOnline ? 0.18 : 0.22;
      for (var z = 0; z < zoneRecords.length; z++) {
        var zRec = zoneRecords[z];
        var zOp = sideFilter === 'all'
          ? baseZoneOp
          : (sideFilter === zRec.side ? hotZoneOp : 0.04);
        if (zRec.poly) zRec.poly.setStyle({ fillOpacity: zOp });
      }

      // Update two-sided frontline edge stripes
      for (var fi = 0; fi < frontlineRecords.length; fi++) {
        var fRec = frontlineRecords[fi];
        if (fRec.leftLayer) {
          var lMatch = sideFilter === 'all' || sideFilter === fRec.leftSide;
          fRec.leftLayer.setStyle({ opacity: lMatch ? 0.94 : 0.26 });
        }
        if (fRec.rightLayer) {
          var rMatch = sideFilter === 'all' || sideFilter === fRec.rightSide;
          fRec.rightLayer.setStyle({ opacity: rMatch ? 0.94 : 0.26 });
        }
      }

      // Update arrows
      for (var i = 0; i < arrowRecords.length; i++) {
        var rec = arrowRecords[i];
        var meta = rec.meta;
        var matchesFilter = sideFilter === 'all' || meta.side === sideFilter;
        var isFocusedArrow = activeArrowIdx === i;
        var isUnitArrow = activeArrowIdx === null && activeUnitId && rec.arrow.unitId === activeUnitId;
        var hasSomeFocus = activeArrowIdx !== null || (activeUnitId !== null && arrowRecords.some(function (r) { return r.arrow.unitId === activeUnitId; }));

        var shaftOpacity = meta.kindMeta.opacity;
        var casingOpacity = 0.86;
        var glowOpacity = 0;
        var shaftWeight = meta.kindMeta.weight;
        var markerOpacity = 1;
        var isHot = isFocusedArrow || isUnitArrow;

        if (!matchesFilter && !isHot) {
          shaftOpacity = 0.16;
          casingOpacity = 0.16;
          markerOpacity = 0.22;
        } else if (isHot) {
          shaftOpacity = 1;
          casingOpacity = 0.96;
          glowOpacity = isFocusedArrow ? 0.52 : 0.42;
          shaftWeight = meta.kindMeta.weight + 1.4;
          markerOpacity = 1;
        } else if (hasSomeFocus) {
          shaftOpacity = 0.26;
          casingOpacity = 0.26;
          markerOpacity = 0.34;
        }

        if (rec.casing) rec.casing.setStyle({ opacity: casingOpacity });
        if (rec.glow) rec.glow.setStyle({ opacity: glowOpacity });
        if (rec.shaft) rec.shaft.setStyle({ opacity: shaftOpacity, weight: shaftWeight });
        if (rec.originDot) rec.originDot.setStyle({ opacity: markerOpacity, fillOpacity: markerOpacity });
        if (rec.leaderCasing) rec.leaderCasing.setStyle({ opacity: markerOpacity * 0.72 });
        if (rec.leaderLine) rec.leaderLine.setStyle({ opacity: markerOpacity * 0.9 });

        if (rec.headMarker) {
          rec.headMarker.setOpacity(markerOpacity);
          var headEl = rec.headMarker.getElement();
          if (headEl) {
            var innerHead = headEl.querySelector('.tac-arrowhead');
            if (innerHead) innerHead.classList.toggle('is-active', !!isHot);
          }
        }
        if (rec.badgeMarker) {
          rec.badgeMarker.setOpacity(markerOpacity);
          rec.badgeMarker.setZIndexOffset(isHot ? 960 : 620);
          var badgeEl = rec.badgeMarker.getElement();
          if (badgeEl) {
            var pill = badgeEl.querySelector('.tac-arrow-badge');
            if (pill) {
              pill.classList.toggle('is-active', !!isHot);
              pill.classList.toggle('is-dimmed', (!matchesFilter && !isHot) || (hasSomeFocus && !isHot));
            }
          }
        }
      }

      // Update units (selection, side filter dimming, linked highlight when hovering/selecting an arrow or hovering unit)
      for (var u = 0; u < unitRecords.length; u++) {
        var uRec = unitRecords[u];
        var uMatches = sideFilter === 'all' || uRec.unit.side === sideFilter;
        var isSel = selectedUnitId && uRec.unit.id === selectedUnitId;
        var isHovUnit = hoveredUnitId && uRec.unit.id === hoveredUnitId;
        var isLinked = (linkedUnitId && uRec.unit.id === linkedUnitId) || isHovUnit;
        var uOpacity = (uMatches || isSel || isLinked) ? 1 : 0.24;
        uRec.marker.setOpacity(uOpacity);
        uRec.marker.setZIndexOffset(isSel ? 900 : (isLinked ? 820 : 500));
        var uEl = uRec.marker.getElement();
        if (uEl) {
          var card = uEl.querySelector('.tac-unit-card');
          var cap = uEl.querySelector('.tac-unit-caption');
          if (card) {
            card.classList.toggle('is-selected', !!isSel);
            card.classList.toggle('is-linked', !!isLinked);
            card.classList.toggle('is-dimmed', !uMatches && !isSel && !isLinked);
          }
          if (cap) {
            cap.classList.toggle('is-selected', !!isSel);
            cap.classList.toggle('is-linked', !!isLinked);
            cap.classList.toggle('is-dimmed', !uMatches && !isSel && !isLinked);
          }
        }
      }
    }

    function updateVisualState(partialOpts) {
      if (!currentPhase) return false;
      var shouldClearHover = false;
      if (partialOpts) {
        if ('sideFilter' in partialOpts) {
          currentOptions.sideFilter = partialOpts.sideFilter;
          shouldClearHover = true;
        }
        if ('selectedUnitId' in partialOpts) {
          currentOptions.selectedUnitId = partialOpts.selectedUnitId;
          shouldClearHover = true;
        }
        if ('selectedArrowIndex' in partialOpts) {
          currentOptions.selectedArrowIndex = partialOpts.selectedArrowIndex;
          shouldClearHover = true;
        }
        if ('reliefOnline' in partialOpts) {
          currentOptions.reliefOnline = !!partialOpts.reliefOnline;
        }
      }
      // Clear transient hover on explicit state change so stale hover never overrides selection/deselection
      if (shouldClearHover) {
        hoveredArrowIndex = null;
        hoveredUnitId = null;
      }
      applyVisualState();
      return true;
    }

    function rebuildArrowOverlays() {
      for (var d = 0; d < dynamicOverlayLayers.length; d++) {
        layerGroup.removeLayer(dynamicOverlayLayers[d]);
      }
      dynamicOverlayLayers = [];
      if (!currentPhase) return;

      // 0. Rebuild screen-space two-sided frontline side stripes so facing color bands stay crisp at every zoom
      for (var fi = 0; fi < frontlineRecords.length; fi++) {
        var fRec = frontlineRecords[fi];
        if (!fRec.leftSide || !fRec.rightSide || !fRec.coords || fRec.coords.length < 2) continue;
        var fPts = getPolylineScreenPts(fRec.coords);
        var leftOffsetLL = buildOffsetScreenPolyline(fPts, 3.0).map(function (p) {
          return map.layerPointToLatLng([p.x, p.y]);
        });
        var rightOffsetLL = buildOffsetScreenPolyline(fPts, -3.0).map(function (p) {
          return map.layerPointToLatLng([p.x, p.y]);
        });
        if (fRec.leftLayer) fRec.leftLayer.setLatLngs(leftOffsetLL);
        if (fRec.rightLayer) fRec.rightLayer.setLatLngs(rightOffsetLL);
      }

      if (!arrowRecords.length) {
        lastOverlayViewKey = getMapViewKey();
        applyVisualState();
        return;
      }

      // Collect unit centers in layer coordinates for arrowhead clearance pullback
      var unitCenters = [];
      if (currentPhase.units) {
        for (var u = 0; u < currentPhase.units.length; u++) {
          unitCenters.push(map.latLngToLayerPoint([currentPhase.units[u].lat, currentPhase.units[u].lon]));
        }
      }

      var obsInfo = collectScreenObstaclesInLayerCoords();
      var obstacles = obsInfo.obstacles.slice();
      var safeBox = obsInfo.safeBox;

      // 1. Place arrowheads first (aligning tip to target without overshooting landmarks/units)
      for (var i = 0; i < arrowRecords.length; i++) {
        var rec = arrowRecords[i];
        rec.leaderCasing = null;
        rec.leaderLine = null;
        var pts = getPolylineScreenPts(rec.curvedCoords);
        rec._screenPts = pts;
        if (pts.length < 2) continue;

        var tipSample = samplePolylineAtFraction(pts, 1.0);
        var totalLen = tipSample.totalLen;
        var tipOffsetPx = Math.min(9, totalLen * 0.28);
        var pullbackPx = tipOffsetPx;

        // If arrow tip terminates right on top of a unit marker, pull arrowhead back cleanly outside the card
        for (var uc = 0; uc < unitCenters.length; uc++) {
          var distToUnit = Math.hypot(tipSample.x - unitCenters[uc].x, tipSample.y - unitCenters[uc].y);
          if (distToUnit < 24 && totalLen > 24) {
            pullbackPx = Math.max(pullbackPx, Math.min(24 - distToUnit + 16, totalLen * 0.42));
            break;
          }
        }

        var headDist = totalLen > 1 ? Math.max(totalLen * 0.52, totalLen - pullbackPx) : totalLen;
        var headFrac = totalLen > 1 ? Math.min(1.0, headDist / totalLen) : 1.0;
        var headSample = samplePolylineAtFraction(pts, headFrac);
        var angleDeg = Math.atan2(headSample.ty, headSample.tx) * (180 / Math.PI);
        var headLatLng = map.layerPointToLatLng([headSample.x, headSample.y]);

        // Trim visual shaft lines so round caps & pulled-back tails never poke out in front of the arrowhead
        var shaftEndDist = Math.max(0, headDist - Math.min(5, headDist * 0.35));
        var trimmedShaftPts = sliceScreenPtsToLength(pts, shaftEndDist);
        var trimmedShaftLL = trimmedShaftPts.map(function (p) { return map.layerPointToLatLng(p); });
        if (rec.glow) rec.glow.setLatLngs(trimmedShaftLL);
        if (rec.casing) rec.casing.setLatLngs(trimmedShaftLL);
        if (rec.shaft) rec.shaft.setLatLngs(trimmedShaftLL);
        var activePts = sliceScreenPtsToLength(pts, headDist);
        rec._activeScreenPts = activePts;
        var hitPts = sliceScreenPtsToLength(pts, Math.min(totalLen, headDist + 8));
        if (rec.hit) {
          rec.hit.setLatLngs(hitPts.map(function (p) { return map.layerPointToLatLng(p); }));
        }

        var headIcon = L.divIcon({
          className: 'tac-arrowhead-wrap',
          iconSize: [24, 24],
          iconAnchor: [12, 12],
          html: '<div class="tac-arrowhead" style="transform:rotate(' + angleDeg.toFixed(1) + 'deg);color:' + rec.meta.style.color + ';">' +
                '<svg viewBox="0 0 24 24" width="24" height="24"><polygon points="2,3 22,12 2,21 7,12" fill="currentColor" stroke="#090f1d" stroke-width="2" stroke-linejoin="round"/></svg></div>'
        });
        var headMarker = L.marker(headLatLng, {
          icon: headIcon,
          pane: 'paneTacticalHeads',
          interactive: false,
          zIndexOffset: 420
        }).addTo(layerGroup);

        rec.headMarker = headMarker;
        dynamicOverlayLayers.push(headMarker);
        obstacles.push([headSample.x - 13, headSample.y - 13, headSample.x + 13, headSample.y + 13]);
      }

      // 2. Place compact numbered faction badges with collision avoidance (+ leader line if displaced)
      var placedBadges = [];
      var fracs = [0.50, 0.42, 0.58, 0.34, 0.66, 0.25, 0.75, 0.82, 0.18, 0.88, 0.12];
      var offsetFracs = [0.50, 0.36, 0.64, 0.80, 0.22];
      var perpOffsets = [16, -16, 28, -28, 42, -42, 58, -58, 76, -76];

      for (var j = 0; j < arrowRecords.length; j++) {
        (function (idx) {
          var rec = arrowRecords[idx];
          var pts = rec._activeScreenPts || rec._screenPts || [];
          if (pts.length < 2) return;
          var meta = rec.meta;
          var hasMini = !!meta.kindMeta.miniIcon;
          var badgeW = hasMini ? 38 : 22;
          var badgeH = 22;

          var candidates = [];
          for (var fi = 0; fi < fracs.length; fi++) {
            var sp = samplePolylineAtFraction(pts, fracs[fi]);
            if (!sp) continue;
            candidates.push({ x: sp.x, y: sp.y, anchorX: sp.x, anchorY: sp.y, dist: 0, penalty: fi * 1.5 });
          }
          // Perpendicular offsets at anchor fractions for short, crowded, or low-zoom arrows
          for (var ofi = 0; ofi < offsetFracs.length; ofi++) {
            var anchor = samplePolylineAtFraction(pts, offsetFracs[ofi]);
            if (!anchor) continue;
            var px = -anchor.ty;
            var py = anchor.tx;
            for (var oi = 0; oi < perpOffsets.length; oi++) {
              var dist = Math.abs(perpOffsets[oi]);
              candidates.push({
                x: anchor.x + px * perpOffsets[oi],
                y: anchor.y + py * perpOffsets[oi],
                anchorX: anchor.x,
                anchorY: anchor.y,
                dist: dist,
                penalty: 12 + ofi * 4 + dist * 0.55
              });
            }
          }

          var best = candidates[0];
          var bestScore = Infinity;

          for (var ci = 0; ci < candidates.length; ci++) {
            var cand = candidates[ci];
            var box = [cand.x - badgeW / 2, cand.y - badgeH / 2, cand.x + badgeW / 2, cand.y + badgeH / 2];
            var score = cand.penalty;
            for (var ob = 0; ob < obstacles.length; ob++) {
              if (boxesOverlap(box, obstacles[ob], 3)) {
                score += 1200 + overlapArea(box, obstacles[ob]) * 5;
              }
            }
            for (var pb = 0; pb < placedBadges.length; pb++) {
              if (boxesOverlap(box, placedBadges[pb], 3)) {
                score += 1400 + overlapArea(box, placedBadges[pb]) * 5;
              }
            }
            if (safeBox) {
              if (box[0] < safeBox[0] || box[2] > safeBox[2] || box[1] < safeBox[1] || box[3] > safeBox[3]) {
                score += 2500;
              }
            }
            if (score < bestScore) {
              bestScore = score;
              best = cand;
            }
          }

          if (!best) return;
          var bestBox = [best.x - badgeW / 2, best.y - badgeH / 2, best.x + badgeW / 2, best.y + badgeH / 2];
          placedBadges.push(bestBox);

          var badgeLatLng = map.layerPointToLatLng([best.x, best.y]);

          // Connect noticeably displaced badges back to their arrow shaft with a subtle leader line
          if (best.dist > 14) {
            var anchorLL = map.layerPointToLatLng([best.anchorX, best.anchorY]);
            var leaderCasing = L.polyline([anchorLL, badgeLatLng], {
              pane: 'paneTacticalLines',
              renderer: svgLines,
              color: '#090f1d',
              weight: 3.2,
              opacity: 0.72,
              dashArray: '3 3',
              interactive: false
            }).addTo(layerGroup);
            var leaderLine = L.polyline([anchorLL, badgeLatLng], {
              pane: 'paneTacticalLines',
              renderer: svgLines,
              color: meta.style.bright,
              weight: 1.4,
              opacity: 0.9,
              dashArray: '3 3',
              interactive: false,
              className: 'tac-badge-leader'
            }).addTo(layerGroup);
            rec.leaderCasing = leaderCasing;
            rec.leaderLine = leaderLine;
            dynamicOverlayLayers.push(leaderCasing);
            dynamicOverlayLayers.push(leaderLine);
          }

          var badgeHtml = '<div class="tac-arrow-badge tac-arrow-badge--' + meta.side + (hasMini ? ' has-icon' : '') + '" ' +
            'data-arrow-idx="' + idx + '" data-arrow-side="' + meta.side + '">' +
            (hasMini ? '<span class="tac-arrow-badge-icon">' + meta.kindMeta.miniIcon + '</span>' : '') +
            '<span class="tac-arrow-badge-num">' + (idx + 1) + '</span>' +
            '</div>';

          var badgeIcon = L.divIcon({
            className: 'tac-arrow-badge-wrap',
            iconSize: [badgeW, badgeH],
            iconAnchor: [badgeW / 2, badgeH / 2],
            html: badgeHtml
          });

          var badgeMarker = L.marker(badgeLatLng, {
            icon: badgeIcon,
            pane: 'paneTacticalBadges',
            zIndexOffset: 620
          }).addTo(layerGroup);

          badgeMarker.bindTooltip(rec.tooltipHtml, {
            direction: 'top',
            offset: [0, -12],
            className: 'ww2-tooltip'
          });
          badgeMarker.on('mouseover', function () {
            setHoverArrow(idx);
            if (currentOptions.onArrowHover) currentOptions.onArrowHover(idx);
          });
          badgeMarker.on('mouseout', function () {
            setHoverArrow(null);
            if (currentOptions.onArrowHover) currentOptions.onArrowHover(null);
          });
          badgeMarker.on('click', function (ev) {
            L.DomEvent.stopPropagation(ev);
            blurMapEventTarget(ev);
            if (currentOptions.onArrowClick) currentOptions.onArrowClick(idx);
          });

          rec.badgeMarker = badgeMarker;
          dynamicOverlayLayers.push(badgeMarker);
        })(j);
      }

      lastOverlayViewKey = getMapViewKey();
      applyVisualState();
    }

    function setHoverArrow(idx) {
      var next = (idx !== null && idx !== undefined && idx >= 0 && idx < arrowRecords.length) ? idx : null;
      if (hoveredArrowIndex === next) return;
      hoveredArrowIndex = next;
      if (next !== null) hoveredUnitId = null;
      applyVisualState();
    }

    function setHoverUnit(unitId) {
      var next = unitId || null;
      if (hoveredUnitId === next) return;
      hoveredUnitId = next;
      if (next !== null) hoveredArrowIndex = null;
      applyVisualState();
    }

    var lastOverlayViewKey = '';

    function getMapViewKey() {
      var c = map.getCenter();
      return map.getZoom() + '|' + c.lat.toFixed(4) + ',' + c.lng.toFixed(4);
    }

    function maybeRebuildArrowOverlays() {
      if (!currentPhase) return;
      var k = getMapViewKey();
      if (k === lastOverlayViewKey) return;
      rebuildArrowOverlays();
    }

    map.on('zoomend', maybeRebuildArrowOverlays);
    map.on('moveend', maybeRebuildArrowOverlays);

    function clear() {
      currentTac = null;
      currentPhase = null;
      currentOptions = {};
      zoneRecords = [];
      frontlineRecords = [];
      arrowRecords = [];
      unitRecords = [];
      dynamicOverlayLayers = [];
      hoveredArrowIndex = null;
      hoveredUnitId = null;
      lastOverlayViewKey = '';
      layerGroup.clearLayers();
    }

    function render(tac, phase, optionsOrSelectedId, legacyOnUnitClick) {
      layerGroup.clearLayers();
      zoneRecords = [];
      frontlineRecords = [];
      arrowRecords = [];
      unitRecords = [];
      dynamicOverlayLayers = [];
      hoveredArrowIndex = null;
      hoveredUnitId = null;
      currentTac = tac;
      currentPhase = phase;

      // Support both new options object and legacy (selectedUnitId, onUnitClick) signature
      var opts = (optionsOrSelectedId && typeof optionsOrSelectedId === 'object')
        ? optionsOrSelectedId
        : { selectedUnitId: optionsOrSelectedId || null, onUnitClick: legacyOnUnitClick || null };
      currentOptions = opts;

      if (!tac || !phase) return;

      // 0a. Territorial Control Zones (subtle per-side shading under rivers so side ownership is unmistakable)
      var zoneInitOp = opts.reliefOnline ? 0.14 : 0.17;
      if (phase.backgroundSide && SIDE_STYLES[phase.backgroundSide]) {
        var bgSt = SIDE_STYLES[phase.backgroundSide];
        var refCenter = (phase.center && phase.center.length === 2) ? phase.center : tac.center;
        var bgBox = [
          [refCenter[0] - 10, refCenter[1] - 14],
          [refCenter[0] - 10, refCenter[1] + 14],
          [refCenter[0] + 10, refCenter[1] + 14],
          [refCenter[0] + 10, refCenter[1] - 14]
        ];
        var bgPoly = L.polygon(bgBox, {
          pane: 'paneTacticalZones',
          renderer: svgZones,
          stroke: false,
          fillColor: bgSt.zoneFill || bgSt.color,
          fillOpacity: zoneInitOp,
          interactive: false,
          className: 'tac-zone tac-zone--' + phase.backgroundSide
        }).addTo(layerGroup);
        zoneRecords.push({ side: phase.backgroundSide, poly: bgPoly });
      } else if (phase.frontlines) {
        for (var zf = 0; zf < phase.frontlines.length; zf++) {
          var zFl = phase.frontlines[zf];
          if (!zFl.leftSide || !zFl.rightSide || zFl.noTerritoryFill) continue;
          var split = buildSplitTerritoryPolygons(zFl.coords, 8, 12);
          if (!split) continue;
          var lSt = SIDE_STYLES[zFl.leftSide] || SIDE_STYLES.ussr;
          var rSt = SIDE_STYLES[zFl.rightSide] || SIDE_STYLES.axis;
          var leftPoly = L.polygon(split.leftPoly, {
            pane: 'paneTacticalZones',
            renderer: svgZones,
            stroke: false,
            fillColor: lSt.zoneFill || lSt.color,
            fillOpacity: zoneInitOp,
            interactive: false,
            className: 'tac-zone tac-zone--' + zFl.leftSide
          }).addTo(layerGroup);
          var rightPoly = L.polygon(split.rightPoly, {
            pane: 'paneTacticalZones',
            renderer: svgZones,
            stroke: false,
            fillColor: rSt.zoneFill || rSt.color,
            fillOpacity: zoneInitOp,
            interactive: false,
            className: 'tac-zone tac-zone--' + zFl.rightSide
          }).addTo(layerGroup);
          zoneRecords.push({ side: zFl.leftSide, poly: leftPoly });
          zoneRecords.push({ side: zFl.rightSide, poly: rightPoly });
          break; // primary open frontline defines the theater split
        }
      }

      // 0b. Previous Phase Frontline & Pocket Ghosts (dark-cased for legibility on both dark offline map & Esri relief)
      if (opts.showPrevFrontline && opts.prevPhase) {
        var prev = opts.prevPhase;
        if (prev.pockets) {
          for (var pp = 0; pp < prev.pockets.length; pp++) {
            var prevPk = prev.pockets[pp];
            L.polygon(prevPk.coords, {
              pane: 'paneTacticalGhosts',
              renderer: svgGhosts,
              color: '#090f1d',
              weight: 3.6,
              opacity: 0.44,
              dashArray: '5 6',
              fill: false,
              interactive: false
            }).addTo(layerGroup);
            var prevPkPoly = L.polygon(prevPk.coords, {
              pane: 'paneTacticalGhosts',
              renderer: svgGhosts,
              color: '#e2e8f0',
              weight: 1.9,
              opacity: 0.62,
              dashArray: '5 6',
              fillColor: '#94a3b8',
              fillOpacity: 0.08,
              className: 'tac-prev-pocket'
            }).addTo(layerGroup);
            prevPkPoly.bindTooltip(
              '<strong>Прошлая фаза (' + escHtml(prev.dateRange) + ')</strong><br>' + escHtml(prevPk.label),
              { sticky: true, className: 'ww2-tooltip' }
            );
          }
        }
        if (prev.frontlines) {
          for (var pf = 0; pf < prev.frontlines.length; pf++) {
            var prevFl = prev.frontlines[pf];
            L.polyline(prevFl.coords, {
              pane: 'paneTacticalGhosts',
              renderer: svgGhosts,
              color: '#090f1d',
              weight: 4.4,
              opacity: 0.52,
              dashArray: '6 7',
              interactive: false
            }).addTo(layerGroup);
            var prevLine = L.polyline(prevFl.coords, {
              pane: 'paneTacticalGhosts',
              renderer: svgGhosts,
              color: '#f1f5f9',
              weight: 2.3,
              opacity: 0.74,
              dashArray: '6 7',
              className: 'tac-prev-frontline'
            }).addTo(layerGroup);
            prevLine.bindTooltip(
              '<strong>Предыдущий рубеж (' + escHtml(prev.dateRange) + ')</strong><br>' + escHtml(prevFl.label || 'Линия фронта прошлой фазы'),
              { sticky: true, className: 'ww2-tooltip' }
            );
          }
        }
      }

      // 1. Pockets (encirclements) — color ring by encircler, tint fill by trapped side (above territory tint)
      if (phase.pockets) {
        for (var p = 0; p < phase.pockets.length; p++) {
          var pk = phase.pockets[p];
          var trappedSide = pk.trappedSide || pk.side || 'axis';
          var encirclerSide = pk.encirclerSide || (trappedSide === 'axis' ? 'ussr' : 'axis');
          var trappedSt = SIDE_STYLES[trappedSide] || SIDE_STYLES.axis;
          var encSt = SIDE_STYLES[encirclerSide] || SIDE_STYLES.ussr;

          // Dark casing behind encirclement ring
          L.polygon(pk.coords, {
            pane: 'paneTacticalGhosts',
            renderer: svgGhosts,
            color: '#090f1d',
            weight: 5.4,
            opacity: 0.78,
            fill: false,
            interactive: false
          }).addTo(layerGroup);

          var poly = L.polygon(pk.coords, {
            pane: 'paneTacticalGhosts',
            renderer: svgGhosts,
            color: encSt.color,
            weight: 2.6,
            dashArray: '7 5',
            fillColor: trappedSt.zoneFill || trappedSt.fill,
            fillOpacity: 0.34,
            className: 'tac-pocket'
          }).addTo(layerGroup);

          poly.bindTooltip(
            '<strong>Котёл: ' + escHtml(pk.label) + '</strong><br>' +
            '<span style="color:' + trappedSt.bright + '">Окружены: ' + escHtml(resolveSideLabel(trappedSide, tac, false)) + '</span> · ' +
            '<span style="color:' + encSt.bright + '">Кольцо: ' + escHtml(resolveSideLabel(encirclerSide, tac, false)) + '</span>',
            { sticky: true, className: 'ww2-tooltip' }
          );
        }
      }

      // 2. Local Frontlines — two-sided cartographic combat boundary (each edge colored by its controlling side)
      if (phase.frontlines) {
        for (var f = 0; f < phase.frontlines.length; f++) {
          var fl = phase.frontlines[f];
          var flSide = (fl.style && SIDE_STYLES[fl.style]) ? fl.style : 'axis';
          var flSt = SIDE_STYLES[flSide];
          var hasTwoSides = !!(fl.leftSide && fl.rightSide && SIDE_STYLES[fl.leftSide] && SIDE_STYLES[fl.rightSide]);

          if (hasTwoSides) {
            var leftSt = SIDE_STYLES[fl.leftSide];
            var rightSt = SIDE_STYLES[fl.rightSide];

            // Outer dark casing behind both side stripes
            L.polyline(fl.coords, {
              pane: 'paneTacticalLines',
              renderer: svgLines,
              color: '#090f1d',
              weight: 10.2,
              opacity: 0.68,
              lineCap: 'round',
              lineJoin: 'round',
              interactive: false
            }).addTo(layerGroup);

            // Facing side stripes (offset in screen-space inside rebuildArrowOverlays)
            var leftStripe = L.polyline(fl.coords, {
              pane: 'paneTacticalLines',
              renderer: svgLines,
              color: leftSt.color,
              weight: 3.4,
              opacity: 0.94,
              lineCap: 'round',
              lineJoin: 'round',
              interactive: false,
              className: 'tac-frontline-side tac-frontline-side--' + fl.leftSide
            }).addTo(layerGroup);

            var rightStripe = L.polyline(fl.coords, {
              pane: 'paneTacticalLines',
              renderer: svgLines,
              color: rightSt.color,
              weight: 3.4,
              opacity: 0.94,
              lineCap: 'round',
              lineJoin: 'round',
              interactive: false,
              className: 'tac-frontline-side tac-frontline-side--' + fl.rightSide
            }).addTo(layerGroup);

            // Center dark-cased neutral seam so the contact line is crisp and distinct from solid attack arrows
            L.polyline(fl.coords, {
              pane: 'paneTacticalLines',
              renderer: svgLines,
              color: '#090f1d',
              weight: 2.6,
              opacity: 0.88,
              lineCap: 'round',
              lineJoin: 'round',
              interactive: false
            }).addTo(layerGroup);

            var centerSeam = L.polyline(fl.coords, {
              pane: 'paneTacticalLines',
              renderer: svgLines,
              color: '#f8fafc',
              weight: 1.4,
              opacity: 0.88,
              dashArray: '6 5',
              lineCap: 'butt',
              interactive: false,
              className: 'tac-frontline tac-frontline--dual'
            }).addTo(layerGroup);

            var flHit = L.polyline(fl.coords, {
              pane: 'paneTacticalLines',
              renderer: svgLines,
              color: '#ffffff',
              weight: 14,
              opacity: 0.001,
              lineCap: 'round',
              lineJoin: 'round'
            }).addTo(layerGroup);

            if (fl.label) {
              flHit.bindTooltip(
                '<strong>Линия фронта</strong> · ' +
                '<span style="color:' + leftSt.bright + '">' + escHtml(resolveSideLabel(fl.leftSide, tac, false)) + '</span> / ' +
                '<span style="color:' + rightSt.bright + '">' + escHtml(resolveSideLabel(fl.rightSide, tac, false)) + '</span><br>' +
                escHtml(fl.label),
                { sticky: true, className: 'ww2-tooltip' }
              );
            }

            frontlineRecords.push({
              fl: fl,
              coords: fl.coords,
              leftSide: fl.leftSide,
              rightSide: fl.rightSide,
              leftLayer: leftStripe,
              rightLayer: rightStripe,
              centerLayer: centerSeam
            });
          } else {
            // Fallback single-color calm frontline
            L.polyline(fl.coords, {
              pane: 'paneTacticalLines',
              renderer: svgLines,
              color: '#090f1d',
              weight: 7.5,
              opacity: 0.80,
              lineCap: 'round',
              lineJoin: 'round',
              interactive: false
            }).addTo(layerGroup);

            var line = L.polyline(fl.coords, {
              pane: 'paneTacticalLines',
              renderer: svgLines,
              color: flSt.color,
              weight: 3.6,
              opacity: 0.94,
              lineCap: 'round',
              lineJoin: 'round',
              className: 'tac-frontline tac-frontline--' + flSide
            }).addTo(layerGroup);

            L.polyline(fl.coords, {
              pane: 'paneTacticalLines',
              renderer: svgLines,
              color: '#f8fafc',
              weight: 1.3,
              opacity: 0.56,
              dashArray: '7 9',
              lineCap: 'butt',
              interactive: false
            }).addTo(layerGroup);

            if (fl.label) {
              line.bindTooltip(
                '<strong>Линия фронта · ' + escHtml(resolveSideLabel(flSide, tac, false)) + '</strong><br>' + escHtml(fl.label),
                { sticky: true, className: 'ww2-tooltip' }
              );
            }
          }
        }
      }

      // 3. Operational Strike Arrows (side-coded colors, smooth curves, opposing separation, interactive highlight)
      if (phase.arrows && phase.arrows.length) {
        var curvedList = computePhaseArrowCurves(phase.arrows);
        for (var a = 0; a < phase.arrows.length; a++) {
          (function (idx) {
            var arr = phase.arrows[idx];
            var curvedCoords = curvedList[idx];
            if (!curvedCoords || curvedCoords.length < 2) return;
            var meta = resolveArrowMeta(arr, tac);
            var st = meta.style;
            var km = meta.kindMeta;

            var tooltipHtml =
              '<div class="tac-tt-head" style="color:' + st.bright + '">' +
                '#' + (idx + 1) + ' · ' + escHtml(meta.sideLabel) + ' — ' + escHtml(meta.kindLabel) +
              '</div>' +
              '<div>' + escHtml(arr.label || '') + '</div>';

            var glowLine = L.polyline(curvedCoords, {
              pane: 'paneTacticalLines',
              renderer: svgLines,
              color: st.bright,
              weight: km.weight + 7,
              opacity: 0,
              lineCap: 'round',
              lineJoin: 'round',
              interactive: false
            }).addTo(layerGroup);

            var casingLine = L.polyline(curvedCoords, {
              pane: 'paneTacticalLines',
              renderer: svgLines,
              color: st.casing,
              weight: km.weight + 4.0,
              opacity: 0.86,
              dashArray: km.dashArray,
              lineCap: 'round',
              lineJoin: 'round',
              interactive: false
            }).addTo(layerGroup);

            var shaftLine = L.polyline(curvedCoords, {
              pane: 'paneTacticalLines',
              renderer: svgLines,
              color: st.color,
              weight: km.weight,
              opacity: km.opacity,
              dashArray: km.dashArray,
              lineCap: 'round',
              lineJoin: 'round',
              interactive: false,
              className: 'tac-arrow-shaft tac-arrow-shaft--' + meta.side
            }).addTo(layerGroup);

            var startPt = curvedCoords[0];
            var originDot = L.circleMarker([startPt[0], startPt[1]], {
              pane: 'paneTacticalLines',
              renderer: svgLines,
              radius: 3.6,
              color: '#090f1d',
              weight: 1.5,
              fillColor: st.color,
              fillOpacity: 1,
              interactive: false
            }).addTo(layerGroup);

            // Wide invisible hit target so clicking/hovering arrows is effortless
            var hitLine = L.polyline(curvedCoords, {
              pane: 'paneTacticalLines',
              renderer: svgLines,
              color: st.color,
              weight: 18,
              opacity: 0.001,
              lineCap: 'round',
              lineJoin: 'round',
              className: 'tac-arrow-hit'
            }).addTo(layerGroup);

            hitLine.bindTooltip(tooltipHtml, { sticky: true, className: 'ww2-tooltip' });
            hitLine.on('mouseover', function () {
              setHoverArrow(idx);
              if (currentOptions.onArrowHover) currentOptions.onArrowHover(idx);
            });
            hitLine.on('mouseout', function () {
              setHoverArrow(null);
              if (currentOptions.onArrowHover) currentOptions.onArrowHover(null);
            });
            hitLine.on('click', function (ev) {
              L.DomEvent.stopPropagation(ev);
              blurMapEventTarget(ev);
              if (currentOptions.onArrowClick) currentOptions.onArrowClick(idx);
            });

            arrowRecords.push({
              index: idx,
              arrow: arr,
              meta: meta,
              curvedCoords: curvedCoords,
              tooltipHtml: tooltipHtml,
              glow: glowLine,
              casing: casingLine,
              shaft: shaftLine,
              originDot: originDot,
              hit: hitLine,
              headMarker: null,
              badgeMarker: null
            });
          })(a);
        }
      }

      // 4. Landmarks (cities, forts, beaches) — in dedicated pane above arrows/heads and below units
      var landmarks = (phase.landmarks && phase.landmarks.length) ? phase.landmarks : tac.landmarks;
      if (landmarks) {
        for (var l = 0; l < landmarks.length; l++) {
          var lm = landmarks[l];
          var lmPos = lm.labelPos || 'right';
          var lmIcon = L.divIcon({
            className: 'tac-landmark-wrap',
            iconSize: [14, 14],
            iconAnchor: [7, 7],
            html: '<div class="tac-landmark tac-landmark--' + (lm.kind || 'city') + '"></div>' +
                  '<div class="tac-landmark-label tac-pos--' + lmPos + '">' + escHtml(lm.name) + '</div>'
          });
          L.marker([lm.lat, lm.lon], {
            icon: lmIcon,
            pane: 'paneTacticalLandmarks',
            interactive: false,
            zIndexOffset: 300
          }).addTo(layerGroup);
        }
      }

      // 5. Clickable Military Units / Fleets — strictly ABOVE frontlines, arrows, arrowheads & landmarks
      if (phase.units) {
        for (var u = 0; u < phase.units.length; u++) {
          (function (unit) {
            var isSelected = unit.id === opts.selectedUnitId;
            var glyph = UNIT_GLYPHS[unit.kind] || UNIT_GLYPHS.infantry;
            var sideClass = 'tac-unit--' + (unit.side || 'axis');
            var selClass = isSelected ? ' is-selected' : '';
            var uPos = unit.labelPos || 'bottom';
            var uSideLabel = resolveSideLabel(unit.side, tac, false);
            var uIcon = L.divIcon({
              className: 'tac-unit-marker',
              iconSize: [34, 24],
              iconAnchor: [17, 12],
              html: '<div class="tac-unit-card ' + sideClass + selClass + '" data-unit-id="' + escHtml(unit.id) + '" data-unit-side="' + escHtml(unit.side) + '">' +
                    '<span class="tac-unit-glyph">' + glyph + '</span>' +
                    '</div>' +
                    '<div class="tac-unit-caption tac-unit-pos--' + uPos + ' ' + sideClass + selClass + '">' + escHtml(shortUnitLabel(unit)) + '</div>'
            });
            var m = L.marker([unit.lat, unit.lon], {
              icon: uIcon,
              pane: 'paneTacticalUnits',
              zIndexOffset: isSelected ? 900 : 500
            }).addTo(layerGroup);
            m.bindTooltip(
              '<strong style="color:' + (SIDE_STYLES[unit.side] ? SIDE_STYLES[unit.side].bright : '#f8fafc') + '">' + escHtml(uSideLabel) + '</strong> · ' +
              '<strong>' + escHtml(unit.name) + '</strong><br>Командующий: ' + escHtml(unit.commander),
              {
                direction: 'top',
                offset: [0, -14],
                className: 'ww2-tooltip'
              }
            );
            m.on('mouseover', function () {
              setHoverUnit(unit.id);
              if (currentOptions.onUnitHover) currentOptions.onUnitHover(unit.id);
            });
            m.on('mouseout', function () {
              setHoverUnit(null);
              if (currentOptions.onUnitHover) currentOptions.onUnitHover(null);
            });
            m.on('click', function (ev) {
              L.DomEvent.stopPropagation(ev);
              blurMapEventTarget(ev);
              if (currentOptions.onUnitClick) currentOptions.onUnitClick(unit);
            });
            unitRecords.push({ unit: unit, marker: m });
          })(phase.units[u]);
        }
      }

      // 6. Build screen-space two-sided frontline bands, arrowheads & collision-avoiding numbered badges
      rebuildArrowOverlays();
    }

    return {
      render: render,
      clear: clear,
      setHoverArrow: setHoverArrow,
      setHoverUnit: setHoverUnit,
      updateVisualState: updateVisualState,
      rebuildArrowOverlays: rebuildArrowOverlays
    };
  }

  var payload = {
    createTacticalEngine: createTacticalEngine,
    resolveArrowMeta: resolveArrowMeta,
    resolveSideLabel: resolveSideLabel,
    computePhaseArrowCurves: computePhaseArrowCurves,
    buildSplitTerritoryPolygons: buildSplitTerritoryPolygons,
    pointInPolygon: pointInPolygon,
    polygonSignedArea: polygonSignedArea,
    distPointToPolylineDeg: distPointToPolylineDeg,
    SIDE_STYLES: SIDE_STYLES,
    ARROW_KIND_META: ARROW_KIND_META,
    MINI_KIND_ICONS: MINI_KIND_ICONS,
    UNIT_GLYPHS: UNIT_GLYPHS
  };
  if (typeof module !== 'undefined' && module.exports) { module.exports = payload; }
  root.WW2_TACTICAL_ENGINE = payload;
})(typeof window !== 'undefined' ? window : globalThis);
