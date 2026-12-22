/* =====================================================================
   WESTERN ENGINE — genuine Sun · Moon · Rising · planets · houses ·
   numerology · transits · Saturn Return (2026-12-23)
   - Pure browser computation, no network.
   - Sun/Moon: Meeus low-precision series (Sun < 0.01°, Moon < 0.15°).
   - Mercury..Neptune: Schlyter low-precision elements (≤ 0.3°).
   - Ascendant/Midheaven: standard sidereal-time formula, whole-sign houses.
   - Numerology: Life Path (master numbers 11/22/33), Personal Year/Month.
   ===================================================================== */
(function (g) {
  'use strict';
  var D2R = Math.PI / 180, R2D = 180 / Math.PI;
  var SIGNS = ['aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo', 'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces'];
  var ELEMENTS = ['fire', 'earth', 'air', 'water'];
  var MODALITIES = ['cardinal', 'fixed', 'mutable'];
  var PLANET_KEYS = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];

  function mod(n, m) { return ((n % m) + m) % m; }
  function norm360(x) { return mod(x, 360); }
  function norm180(x) { x = mod(x, 360); return x > 180 ? x - 360 : x; }
  function rad(d) { return d * D2R; }
  function deg(r) { return r * R2D; }
  function round(x, n) { var p = Math.pow(10, n == null ? 2 : n); return Math.round(x * p) / p; }

  function jdFromUTC(ms) { return ms / 86400000 + 2440587.5; }
  function jdFromLocal(y, m, d, hour, minute, tz) {
    var ms = Date.UTC(y, m - 1, d, hour, minute) - tz * 3600000;
    return jdFromUTC(ms);
  }

  /* ---------- Sun (Meeus 25.2) ---------- */
  function sunLon(jd) {
    var T = (jd - 2451545.0) / 36525.0;
    var L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
    var M = 357.52911 + 35999.05029 * T - 0.0001537 * T * T;
    var C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(rad(M))
      + (0.019993 - 0.000101 * T) * Math.sin(rad(2 * M))
      + 0.000289 * Math.sin(rad(3 * M));
    var Om = 125.04 - 1934.136 * T;
    return norm360(L0 + C - 0.00569 - 0.00478 * Math.sin(rad(Om)));
  }

  /* ---------- Moon (Meeus 47.A truncated — 60 terms) ---------- */
  var MOON_TERMS = [
    [6288774, 0, 0, 1, 0], [1274027, 2, 0, -1, 0], [658314, 2, 0, 0, 0], [213618, 0, 0, 2, 0],
    [-185116, 0, 1, 0, 0], [-114332, 0, 0, 0, 2], [58793, 2, 0, -2, 0], [57066, 2, -1, -1, 0],
    [53322, 2, 0, 1, 0], [45758, 2, -1, 0, 0], [-40923, 0, 1, -1, 0], [-34720, 1, 0, 0, 0],
    [-30383, 0, 1, 1, 0], [15327, 2, 0, 0, -2], [-12528, 0, 0, 1, 2], [10980, 0, 0, 1, -2],
    [10675, 4, 0, -1, 0], [10034, 0, 0, 3, 0], [8548, 4, 0, -2, 0], [-7888, 2, 1, -1, 0],
    [-6766, 2, 1, 0, 0], [-5163, 1, 0, -1, 0], [4987, 1, 1, 0, 0], [4036, 2, -1, 1, 0],
    [3994, 2, 0, 2, 0], [3861, 4, 0, 0, 0], [3665, 2, 0, -3, 0], [-2689, 0, 1, -2, 0],
    [-2602, 2, 0, -1, 2], [2390, 2, -1, -2, 0], [-2348, 1, 0, 1, 0], [2236, 2, -2, 0, 0],
    [-2120, 0, 1, 2, 0], [-2069, 0, 2, 0, 0], [2048, 2, -2, -1, 0], [-1773, 2, 0, 1, -2],
    [-1595, 2, 0, 0, 2], [1215, 4, -1, -1, 0], [-1110, 0, 0, 2, 2], [-892, 3, 0, -1, 0],
    [-810, 2, 1, 1, 0], [759, 4, -1, -2, 0], [-713, 0, 2, -1, 0], [-700, 2, 2, -1, 0],
    [691, 2, 1, -2, 0], [596, 2, -1, 0, -2], [549, 4, 0, 1, 0], [537, 0, 0, 4, 0],
    [520, 4, -1, 0, 0], [-487, 1, 0, -2, 0], [-399, 2, 1, 0, -2], [-381, 0, 0, 2, -2],
    [351, 1, 1, 1, 0], [-340, 3, 0, -2, 0], [330, 4, 0, -3, 0], [327, 2, -1, 2, 0],
    [-323, 0, 2, 1, 0], [299, 2, 1, 2, 0]
  ];
  function moonLon(jd) {
    var T = (jd - 2451545.0) / 36525.0;
    var Lp = 218.3164477 + 481267.88123421 * T - 0.0015786 * T * T + T * T * T / 538841 - Math.pow(T, 4) / 65194000;
    var D = 297.8501921 + 445267.1114034 * T - 0.0018819 * T * T + T * T * T / 545868 - Math.pow(T, 4) / 113065000;
    var M = 357.5291092 + 35999.0502909 * T - 0.0001536 * T * T + T * T * T / 24490000;
    var Mp = 134.9633964 + 477198.8675055 * T + 0.0087414 * T * T + T * T * T / 69699 - Math.pow(T, 4) / 14712000;
    var F = 93.2720950 + 483202.0175233 * T - 0.0036539 * T * T - T * T * T / 3526000 + Math.pow(T, 4) / 863310000;
    var E = 1 - 0.002516 * T - 0.0000074 * T * T;
    var s = 0;
    for (var i = 0; i < MOON_TERMS.length; i++) {
      var c = MOON_TERMS[i];
      var a = c[1] * D + c[2] * M + c[3] * Mp + c[4] * F;
      var coef = c[2] === 0 ? 1 : (c[2] === 1 || c[2] === -1 ? E : E * E);
      s += c[0] * coef * Math.sin(rad(a));
    }
    return norm360(Lp + s / 1e6);
  }

  /* ---------- Schlyter low-precision planets ---------- */
  var ELEM = {
    sun: [0, 0, 282.9404, 4.70935E-5, 1.0, 0.016709, -1.151E-9, 356.0470, 0.9856002585],
    mercury: [48.3313, 3.24587E-5, 29.1241, 1.01444E-5, 0.387098, 0.205635, 5.59E-10, 168.6562, 4.0923344368, 7.0047, 5.00E-8],
    venus: [76.6799, 2.46590E-5, 54.8910, 1.38374E-5, 0.723330, 0.006773, -1.302E-9, 48.0052, 1.6021302244, 3.3946, 2.75E-8],
    mars: [49.5574, 2.11081E-5, 286.5016, 2.92961E-5, 1.523688, 0.093405, 2.516E-9, 18.6021, 0.5240207766, 1.8497, -1.78E-8],
    jupiter: [100.4542, 2.76854E-5, 273.8777, 1.64505E-5, 5.20256, 0.048498, 4.469E-9, 19.8950, 0.0830853001, 1.3030, -1.557E-7],
    saturn: [113.6634, 2.38980E-5, 339.3939, 2.97661E-5, 9.55475, 0.055546, -9.499E-9, 316.9670, 0.0334442282, 2.4886, -1.081E-7],
    uranus: [74.0005, 1.3978E-5, 96.6612, 3.0565E-5, 19.18171, 0.047318, 7.45E-9, 142.5905, 0.011725806, 0.7733, 1.9E-8],
    neptune: [131.7806, 3.0173E-5, 272.8461, -6.027E-6, 30.05826, 0.008606, 2.15E-9, 260.2471, 0.005995147, 1.7700, -2.55E-7]
  };
  function solveKepler(M, e) {
    var m = rad(mod(M, 360));
    var E = m + e * Math.sin(m) * (1 + e * Math.cos(m));
    for (var i = 0; i < 12; i++) {
      var dE = (E - e * Math.sin(E) - m) / (1 - e * Math.cos(E));
      E -= dE;
      if (Math.abs(dE) < 1e-10) break;
    }
    return E;
  }
  function sunXY(jd) {
    var d = jd - 2451543.5, E0 = ELEM.sun;
    var w = E0[2] + E0[3] * d, a = E0[4], e = E0[5] + E0[6] * d, M = E0[7] + E0[8] * d;
    var E = solveKepler(M, e);
    var xv = a * (Math.cos(E) - e), yv = a * Math.sqrt(1 - e * e) * Math.sin(E);
    var v = Math.atan2(yv, xv), r = Math.hypot(xv, yv);
    return [r * Math.cos(v + rad(w)), r * Math.sin(v + rad(w))];
  }
  function planetLon(jd, key) {
    if (key === 'sun') return sunLon(jd);
    if (key === 'moon') return moonLon(jd);
    if (key === 'pluto') {
      var dp = jd - 2451543.5;
      var Np = rad(110.30347), ip = rad(17.14175), wp = rad(224.06676 - 110.30347);
      var ap = 39.48168677, ep = 0.24880766, Mp = 14.53 + 0.0039757 * dp;
      var Ep = solveKepler(Mp, ep);
      var xvp = ap * (Math.cos(Ep) - ep), yvp = ap * Math.sqrt(1 - ep * ep) * Math.sin(Ep);
      var vp = Math.atan2(yvp, xvp), rp = Math.hypot(xvp, yvp);
      var xhp = rp * (Math.cos(Np) * Math.cos(vp + wp) - Math.sin(Np) * Math.sin(vp + wp) * Math.cos(ip));
      var yhp = rp * (Math.sin(Np) * Math.cos(vp + wp) + Math.cos(Np) * Math.sin(vp + wp) * Math.cos(ip));
      var sxy = sunXY(jd);
      return norm360(deg(Math.atan2(yhp + sxy[1], xhp + sxy[0])));
    }
    var e0 = ELEM[key], d = jd - 2451543.5;
    var N = rad(e0[0] + e0[1] * d);
    var i = rad(e0[9] + e0[10] * d);
    var w = rad(e0[2] + e0[3] * d);
    var a = e0[4], e = e0[5] + e0[6] * d, M = e0[7] + e0[8] * d;
    var E = solveKepler(M, e);
    var xv = a * (Math.cos(E) - e), yv = a * Math.sqrt(1 - e * e) * Math.sin(E);
    var v = Math.atan2(yv, xv), r = Math.hypot(xv, yv);
    var xh = r * (Math.cos(N) * Math.cos(v + w) - Math.sin(N) * Math.sin(v + w) * Math.cos(i));
    var yh = r * (Math.sin(N) * Math.cos(v + w) + Math.cos(N) * Math.sin(v + w) * Math.cos(i));
    var sxy = sunXY(jd);
    return norm360(deg(Math.atan2(yh + sxy[1], xh + sxy[0])));
  }

  /* ---------- Sidereal time · Ascendant · MC ---------- */
  function gmst(jd) {
    var T = (jd - 2451545.0) / 36525.0;
    return norm360(280.46061837 + 360.98564736629 * (jd - 2451545.0) + 0.000387933 * T * T - T * T * T / 38710000.0);
  }
  function obliquity(jd) {
    var T = (jd - 2451545.0) / 36525.0;
    return 23.439291 - 0.0130042 * T;
  }
  function ascMc(jd, lat, lon) {
    var lst = norm360(gmst(jd) + lon);
    var eps = rad(obliquity(jd));
    var th = rad(lst), phi = rad(lat);
    var asc = norm360(deg(Math.atan2(Math.cos(th), -(Math.sin(th) * Math.cos(eps) + Math.tan(phi) * Math.sin(eps)))));
    var mc = norm360(deg(Math.atan2(Math.sin(th), Math.cos(th) * Math.cos(eps))));
    return { asc: asc, mc: mc, lst: lst };
  }

  /* ---------- sign helpers ---------- */
  function signOf(lon) { return Math.floor(norm360(lon) / 30) % 12; }
  function degInSign(lon) { return norm360(lon) % 30; }
  function elemOfSign(s) { return ELEMENTS[s % 4]; }
  function modOfSign(s) { return MODALITIES[s % 3]; }
  function elemRel(a, b) {
    if (a === b) return 'same';
    var pair = [a, b].sort().join('|');
    if (pair === 'air|fire' || pair === 'earth|water') return 'easy';
    if (pair === 'fire|water' || pair === 'air|earth') return 'tense';
    return 'dynamic';
  }

  /* ---------- Aspects ---------- */
  var ASPECTS = [
    { key: 'conjunction', angle: 0, orb: 8 },
    { key: 'opposition', angle: 180, orb: 8 },
    { key: 'trine', angle: 120, orb: 8 },
    { key: 'square', angle: 90, orb: 7 },
    { key: 'sextile', angle: 60, orb: 5 }
  ];
  function aspectBetween(lonA, lonB, orbs) {
    var d = Math.abs(norm180(lonA - lonB));
    var best = null;
    for (var i = 0; i < ASPECTS.length; i++) {
      var a = ASPECTS[i];
      var orb = Math.abs(d - a.angle);
      var allow = (orbs && orbs[a.key] != null) ? orbs[a.key] : a.orb;
      if (orb <= allow && (!best || orb < best.orb)) best = { key: a.key, orb: orb };
    }
    return best;
  }

  /* ---------- Numerology ---------- */
  function sumDigits(n) { n = Math.abs(Math.floor(n)); var s = 0; while (n > 0) { s += n % 10; n = Math.floor(n / 10); } return s; }
  function reduceMaster(n) {
    while (n > 9 && n !== 11 && n !== 22 && n !== 33) {
      var s = sumDigits(n);
      if (s === n) break;
      n = s;
    }
    return n;
  }
  function reduce9(n) { while (n > 9) { n = sumDigits(n); } return n; }
  function lifePath(y, m, d) { return reduceMaster(sumDigits(m) + sumDigits(d) + sumDigits(y)); }
  function birthdayNumber(d) { return reduceMaster(d); }
  function personalYear(y, m, d, year) { return reduce9(sumDigits(m) + sumDigits(d) + sumDigits(year)); }
  function personalMonth(py, month) { return reduce9(py + sumDigits(month)); }

  /* ---------- Moon phase scan ---------- */
  function findPhase(fromJd, targetDeg, maxDays) {
    var prev = norm360(moonLon(fromJd) - sunLon(fromJd));
    var step = 0.25;
    for (var t = step; t <= (maxDays || 40); t += step) {
      var jd = fromJd + t;
      var cur = norm360(moonLon(jd) - sunLon(jd));
      var dPrev = norm180(cur - prev);
      var rel = norm180(cur - targetDeg);
      var relPrev = norm180(prev - targetDeg);
      // crossing when rel changes sign across 0 in forward direction
      if (relPrev < 0 && relPrev + dPrev >= 0 || (relPrev > 0 && relPrev + dPrev < 0)) {
        var frac = -relPrev / (dPrev || 1e-9);
        return jd - step + step * frac;
      }
      prev = cur;
    }
    return null;
  }
  function jdToDate(jd) { return new Date((jd - 2440587.5) * 86400000); }

  /* ---------- Saturn Return scan ---------- */
  function saturnReturns(birthJd, natalSatLon) {
    var clusters = [];
    var cur = null;
    var prevDiff = null, prevJd = null;
    var maxDays = 62 * 365.25;
    for (var day = 0; day <= maxDays; day += 2) {
      var jd = birthJd + day;
      var lon = planetLon(jd, 'saturn');
      var diff = norm180(lon - natalSatLon);
      if (Math.abs(diff) <= 1.25) {
        if (!cur) cur = { start: jd, end: jd, exact: [] };
        else cur.end = jd;
        if (prevDiff !== null && prevJd !== null && cur && prevJd >= (cur.start - 4)) {
          if ((prevDiff < 0 && diff >= 0) || (prevDiff > 0 && diff <= 0)) {
            var frac = Math.abs(prevDiff) / (Math.abs(prevDiff) + Math.abs(diff) || 1e-9);
            cur.exact.push(prevJd + (jd - prevJd) * frac);
          }
        }
      } else if (cur && day - (cur.end - birthJd) > 120) {
        clusters.push(cur); cur = null;
      }
      prevDiff = diff; prevJd = jd;
    }
    if (cur) clusters.push(cur);
    // merge clusters within 200 days
    var merged = [];
    for (var i = 0; i < clusters.length; i++) {
      var c = clusters[i];
      if (merged.length && (c.start - merged[merged.length - 1].end) < 200) {
        var last = merged[merged.length - 1];
        last.end = c.end; last.exact = last.exact.concat(c.exact);
      } else merged.push({ start: c.start, end: c.end, exact: c.exact.slice() });
    }
    var out = [];
    for (var k = 0; k < merged.length; k++) {
      var cl = merged[k];
      var midAge = ((cl.start + cl.end) / 2 - birthJd) / 365.25;
      if (midAge < 20) continue;
      out.push({
        pass: out.length + 1,
        start: jdToDate(cl.start), end: jdToDate(cl.end),
        exact: cl.exact.map(function (x) { return jdToDate(x); }),
        age: round(midAge, 1)
      });
      if (out.length >= 2) break;
    }
    return out;
  }

  /* ---------- Main analyse ---------- */
  function analyze(input, nowOverride) {
    var y = input.y | 0, m = input.m | 0, d = input.d | 0;
    var timeKnown = !input.timeUnknown && input.hour != null;
    var hour = timeKnown ? (input.hour | 0) : 12;
    var minute = timeKnown ? (input.minute | 0) : 0;
    var tzStd = Number(input.tz);
    if (!isFinite(tzStd)) tzStd = 0;
    var tzEff = tzStd + (input.dst ? 1 : 0);
    var lat = (input.lat != null && isFinite(input.lat)) ? Number(input.lat) : null;
    var lon = (input.lon != null && isFinite(input.lon)) ? Number(input.lon) : null;
    var hasGeo = lat !== null && lon !== null;

    var jd = jdFromLocal(y, m, d, hour, minute, tzEff);
    var hasTime = timeKnown && hasGeo;

    var points = {};
    for (var i = 0; i < PLANET_KEYS.length; i++) {
      var k = PLANET_KEYS[i];
      var pl = planetLon(jd, k);
      points[k] = { key: k, lon: pl, sign: signOf(pl), deg: degInSign(pl) };
    }
    // retrograde for planets (mercury..pluto)
    for (var r = 2; r < PLANET_KEYS.length; r++) {
      var kk = PLANET_KEYS[r];
      if (kk === 'sun' || kk === 'moon') continue;
      var l1 = planetLon(jd, kk), l2 = planetLon(jd + 1, kk);
      points[kk].retro = norm180(l2 - l1) < 0;
    }

    var ascInfo = hasTime ? ascMc(jd, lat, lon) : null;
    var asc = ascInfo ? { lon: ascInfo.asc, sign: signOf(ascInfo.asc), deg: degInSign(ascInfo.asc) } : null;
    var mc = ascInfo ? { lon: ascInfo.mc, sign: signOf(ascInfo.mc), deg: degInSign(ascInfo.mc) } : null;

    // houses (whole sign)
    if (asc) {
      for (var pk in points) {
        if (Object.prototype.hasOwnProperty.call(points, pk)) {
          points[pk].house = mod(points[pk].sign - asc.sign, 12) + 1;
        }
      }
    }

    // unknown-time cusp checks
    var sunCusp = null, moonAlt = null;
    if (!timeKnown) {
      var jdStart = jdFromLocal(y, m, d, 0, 0, tzEff);
      var jdEnd = jdFromLocal(y, m, d, 23, 59, tzEff);
      var s0 = signOf(sunLon(jdStart)), s1 = signOf(sunLon(jdEnd));
      if (s0 !== s1) sunCusp = { a: s0, b: s1 };
      var m0 = signOf(moonLon(jdStart)), m1 = signOf(moonLon(jdEnd));
      if (m0 !== m1) moonAlt = { a: m0, b: m1 };
    } else {
      var jd0 = jdFromLocal(y, m, d, 0, 0, tzEff);
      var jd1 = jdFromLocal(y, m, d, 23, 59, tzEff);
      if (signOf(sunLon(jd0)) !== signOf(sunLon(jd1))) sunCusp = { a: signOf(sunLon(jd0)), b: signOf(sunLon(jd1)) };
    }

    // element & modality balance
    var weights = { fire: 0, earth: 0, air: 0, water: 0 };
    var modW = { cardinal: 0, fixed: 0, mutable: 0 };
    function addW(el, mm, w) { weights[el] += w; modW[mm] += w; }
    addW(elemOfSign(points.sun.sign), modOfSign(points.sun.sign), 3);
    addW(elemOfSign(points.moon.sign), modOfSign(points.moon.sign), 3);
    if (asc) addW(elemOfSign(asc.sign), modOfSign(asc.sign), 3);
    addW(elemOfSign(points.mercury.sign), modOfSign(points.mercury.sign), 1.5);
    addW(elemOfSign(points.venus.sign), modOfSign(points.venus.sign), 1.5);
    addW(elemOfSign(points.mars.sign), modOfSign(points.mars.sign), 1.5);
    addW(elemOfSign(points.jupiter.sign), modOfSign(points.jupiter.sign), 1);
    addW(elemOfSign(points.saturn.sign), modOfSign(points.saturn.sign), 1);
    addW(elemOfSign(points.uranus.sign), modOfSign(points.uranus.sign), 0.5);
    addW(elemOfSign(points.neptune.sign), modOfSign(points.neptune.sign), 0.5);
    addW(elemOfSign(points.pluto.sign), modOfSign(points.pluto.sign), 0.5);
    var totW = weights.fire + weights.earth + weights.air + weights.water;
    var elPct = {};
    for (var ei = 0; ei < ELEMENTS.length; ei++) elPct[ELEMENTS[ei]] = Math.round(weights[ELEMENTS[ei]] / totW * 100);
    // fix rounding to sum 100
    var sumEl = elPct.fire + elPct.earth + elPct.air + elPct.water;
    if (sumEl !== 100) {
      var topEl = ELEMENTS[0];
      for (var e2 = 1; e2 < ELEMENTS.length; e2++) if (elPct[ELEMENTS[e2]] > elPct[topEl]) topEl = ELEMENTS[e2];
      elPct[topEl] += (100 - sumEl);
    }
    var domEl = ELEMENTS[0], lowEl = ELEMENTS[0];
    for (var e3 = 1; e3 < ELEMENTS.length; e3++) {
      if (weights[ELEMENTS[e3]] > weights[domEl]) domEl = ELEMENTS[e3];
      if (weights[ELEMENTS[e3]] < weights[lowEl]) lowEl = ELEMENTS[e3];
    }
    var totM = modW.cardinal + modW.fixed + modW.mutable;
    var modPct = {
      cardinal: Math.round(modW.cardinal / totM * 100),
      fixed: Math.round(modW.fixed / totM * 100),
      mutable: Math.round(modW.mutable / totM * 100)
    };

    // aspects between natal points
    var natalKeys = PLANET_KEYS.slice();
    var natalLons = {};
    for (var nk = 0; nk < natalKeys.length; nk++) natalLons[natalKeys[nk]] = points[natalKeys[nk]].lon;
    if (asc) natalLons.asc = asc.lon;
    var aspectList = [];
    var allKeys = Object.keys(natalLons);
    for (var ai = 0; ai < allKeys.length; ai++) {
      for (var bi = ai + 1; bi < allKeys.length; bi++) {
        var ka = allKeys[ai], kb = allKeys[bi];
        var asp = aspectBetween(natalLons[ka], natalLons[kb]);
        if (asp) aspectList.push({ a: ka, b: kb, type: asp.key, orb: round(asp.orb, 1) });
      }
    }
    aspectList.sort(function (x, z) { return x.orb - z.orb; });
    // keep most meaningful: exclude outer-to-outer and limit
    function isCore(k) { return k === 'sun' || k === 'moon' || k === 'venus' || k === 'mars' || k === 'mercury' || k === 'asc'; }
    var keyAspects = aspectList.filter(function (as) { return isCore(as.a) || isCore(as.b); }).slice(0, 8);

    // numerology
    var lp = lifePath(y, m, d);
    var bday = birthdayNumber(d);
    var py2026 = personalYear(y, m, d, 2026);
    var py2027 = personalYear(y, m, d, 2027);

    // now / transits
    var now = nowOverride ? new Date(nowOverride) : new Date();
    var nowJd = jdFromUTC(now.getTime());
    var trLongs = {};
    var trKeys = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn'];
    for (var ti = 0; ti < trKeys.length; ti++) trLongs[trKeys[ti]] = planetLon(nowJd, trKeys[ti]);
    var trMoon = { lon: trLongs.moon, sign: signOf(trLongs.moon), deg: degInSign(trLongs.moon) };
    var trSun = { lon: trLongs.sun, sign: signOf(trLongs.sun), deg: degInSign(trLongs.sun) };
    if (asc) {
      trMoon.house = mod(trMoon.sign - asc.sign, 12) + 1;
      trSun.house = mod(trSun.sign - asc.sign, 12) + 1;
    }
    var transitAspects = [];
    var targets = ['sun', 'moon', 'venus', 'mars', 'mercury'];
    if (asc) targets.push('asc');
    var trPriority = { sun: 0, mars: 0.4, venus: 0.4, mercury: 0.8, jupiter: 0.8, saturn: 0.8, moon: 1.2 };
    for (var t1 = 0; t1 < trKeys.length; t1++) {
      var tk = trKeys[t1];
      for (var t2 = 0; t2 < targets.length; t2++) {
        var tg = targets[t2];
        var orbAllow = (tk === 'sun' || tk === 'mars' || tk === 'venus') ? 6 : (tk === 'moon' ? 5 : 4);
        var aspT = aspectBetween(trLongs[tk], natalLons[tg], {
          conjunction: orbAllow, opposition: orbAllow, trine: orbAllow - 1, square: orbAllow - 1, sextile: orbAllow - 2
        });
        if (aspT) transitAspects.push({ t: tk, n: tg, type: aspT.key, orb: round(aspT.orb, 1), score: aspT.orb + (trPriority[tk] || 1) });
      }
    }
    transitAspects.sort(function (a, b) { return a.score - b.score; });
    // de-duplicate by transiting planet (keep strongest 1-2 per planet)
    var picked = [], seenT = {};
    for (var pa = 0; pa < transitAspects.length; pa++) {
      var ta = transitAspects[pa];
      if ((seenT[ta.t] || 0) >= 1 && picked.length >= 3) continue;
      picked.push(ta); seenT[ta.t] = (seenT[ta.t] || 0) + 1;
      if (picked.length >= 4) break;
    }
    var nextNew = findPhase(nowJd, 0, 40);
    var nextFull = findPhase(nowJd, 180, 40);
    var mercNow = planetLon(nowJd, 'mercury'), mercNext = planetLon(nowJd + 1, 'mercury');
    var mercRetro = norm180(mercNext - mercNow) < 0;

    // this month
    var curYear = now.getUTCFullYear(), curMonth = now.getUTCMonth() + 1;
    var pyCur = personalYear(y, m, d, curYear);
    var pMonth = personalMonth(pyCur, curMonth);
    var sunTrSign = trSun.sign;

    // quarters: 2026 Q4 + 2027 Q1..Q4
    var qDefs = [{ y: 2026, q: 4 }, { y: 2027, q: 1 }, { y: 2027, q: 2 }, { y: 2027, q: 3 }, { y: 2027, q: 4 }];
    var quarters = [];
    for (var qi = 0; qi < qDefs.length; qi++) {
      var qy = qDefs[qi].y, qn = qDefs[qi].q;
      var startM = (qn - 1) * 3 + 1;
      var midMs = Date.UTC(qy, startM, 15, 12, 0);
      var qJd = jdFromUTC(midMs);
      var qJup = planetLon(qJd, 'jupiter'), qSat = planetLon(qJd, 'saturn');
      var qJSign = signOf(qJup), qSSign = signOf(qSat);
      var jEl = elemOfSign(qJSign), sEl = elemOfSign(qSSign);
      var sunEl = elemOfSign(points.sun.sign);
      var relJ = elemRel(jEl, sunEl);
      var tone = (relJ === 'same' || relJ === 'easy') ? 'supportive' : (relJ === 'tense' ? 'challenging' : 'neutral');
      quarters.push({
        year: qy, q: qn, startMonth: startM,
        birthdayQuarter: (m >= startM && m <= startM + 2) && true,
        jupiterSign: qJSign, jupiterHouse: asc ? (mod(qJSign - asc.sign, 12) + 1) : null,
        saturnSign: qSSign, saturnHouse: asc ? (mod(qSSign - asc.sign, 12) + 1) : null,
        tone: tone,
        personalYear: personalYear(y, m, d, qy)
      });
    }

    // Saturn returns
    var satReturns = saturnReturns(jdFromLocal(y, m, d, 12, 0, tzEff), points.saturn.lon);

    // life-path & personal years
    var report = {
      ok: true,
      input: { y: y, m: m, d: d, hour: timeKnown ? hour : null, minute: timeKnown ? minute : null, timeKnown: timeKnown, dst: !!input.dst, tz: tzEff, lat: lat, lon: lon, hasGeo: hasGeo, city: input.city || '' },
      jd: jd,
      points: points,
      asc: asc, mc: mc, hasTime: hasTime, hasGeo: hasGeo,
      sunCusp: sunCusp, moonAlt: moonAlt,
      elements: elPct, modalities: modPct, domEl: domEl, lowEl: lowEl,
      aspects: keyAspects,
      numerology: {
        lifePath: lp, birthday: bday, py2026: py2026, py2027: py2027,
        personalYear: pyCur, personalMonth: pMonth, month: curMonth
      },
      today: {
        date: now.toISOString(), moon: trMoon, sun: trSun,
        aspects: picked, nextNew: nextNew ? jdToDate(nextNew) : null,
        nextFull: nextFull ? jdToDate(nextFull) : null, mercRetro: mercRetro
      },
      quarters: quarters,
      saturnReturns: satReturns,
      saturnNatal: { sign: points.saturn.sign, deg: points.saturn.deg }
    };

    // Eastern Four Pillars bonus (reuse existing shared engine when available)
    if (g.FortuneEngine && g.FortuneEngine.computePillars) {
      try {
        if (y >= 1920 && y <= 2026) {
          var chart = g.FortuneEngine.computePillars({
            y: y, m: m, d: d,
            hour: timeKnown ? (input.hour | 0) : null,
            minute: timeKnown ? (input.minute | 0) : 0,
            tz: tzEff, calendar: 'solar'
          });
          if (chart && chart.ok) {
            var an = g.FortuneEngine.analyze(chart);
            report.eastern = { ok: true, chart: chart, analysis: an };
          } else report.eastern = { ok: false, reason: 'compute' };
        } else report.eastern = { ok: false, reason: 'range' };
      } catch (e) { report.eastern = { ok: false, reason: 'error' }; }
    } else {
      report.eastern = { ok: false, reason: 'noengine' };
    }
    return report;
  }

  g.WESTERN_ENGINE = {
    analyze: analyze,
    sunLon: sunLon, moonLon: moonLon, planetLon: planetLon,
    ascMc: ascMc, gmst: gmst,
    signOf: signOf, degInSign: degInSign, elemOfSign: elemOfSign, modOfSign: modOfSign,
    lifePath: lifePath, birthdayNumber: birthdayNumber,
    personalYear: personalYear, personalMonth: personalMonth,
    SIGNS: SIGNS, ELEMENTS: ELEMENTS, MODALITIES: MODALITIES, PLANET_KEYS: PLANET_KEYS
  };
})(typeof window !== 'undefined' ? window : globalThis);
