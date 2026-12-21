/* =====================================================================
   FortuneEngine — 정통 만세력(萬歲曆) · 명리(命理) 계산 엔진 (2026-12-21)
   - 24절기(KST) 기준 연주·월주, 60갑자 일주, 시주(자시~해시)
   - 양력/음력(윤달) 변환(한국 KASI 음력 데이터)
   - 지장간·십성·12운성·오행 비율·신강/신약·용신/희신/기신·대운·세운/월운
   외부 의존성 없음. 모든 계산은 브라우저에서만 수행됩니다.
   ===================================================================== */
(function (g) {
  'use strict';
  var D = g.ASTRO_DATA;
  var GAN = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  var ZHI = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  var GAN_ELEM = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4];          /* 木 火 土 金 水 */
  var ZHI_ELEM = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];     /* 지지 본기 오행 */
  var HIDDEN = [[9], [5, 9, 7], [0, 2, 4], [1], [4, 1, 9], [2, 4, 6], [3, 5], [5, 3, 1], [6, 8, 4], [7], [4, 7, 3], [8, 0]];
  var HID_W = { 1: [1], 2: [0.7, 0.3], 3: [0.6, 0.3, 0.1] };
  var ELEM = ['wood', 'fire', 'earth', 'metal', 'water'];
  var TG = ['bijian', 'jiecai', 'shishen', 'shangguan', 'piancai', 'zhengcai', 'pianguan', 'zhengguan', 'pianyin', 'zhengyin'];
  var TG_GROUP = { bijian: 'bigyeop', jiecai: 'bigyeop', shishen: 'siksang', shangguan: 'siksang', piancai: 'jaeseong', zhengcai: 'jaeseong', pianguan: 'gwanseong', zhengguan: 'gwanseong', pianyin: 'inseong', zhengyin: 'inseong' };
  var GROUP_KEYS = ['bigyeop', 'siksang', 'jaeseong', 'gwanseong', 'inseong'];
  var STAGES = ['jangseng', 'mokyok', 'gwandae', 'geonrok', 'jewang', 'soe', 'byeong', 'sa', 'myo', 'jeol', 'tae', 'yang'];
  var STAGE_START = [11, 6, 2, 9, 2, 9, 5, 0, 8, 3];       /* 甲亥 乙午 丙寅 丁酉 戊寅 己酉 庚巳 辛子 壬申 癸卯 */
  var STAGE_FWD = [1, 0, 1, 0, 1, 0, 1, 0, 1, 0];
  var JIE = [1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23];   /* 소한 입춘 경칩 청명 입하 망종 소서 입추 백로 한로 입동 대설 */
  var DOMAINS = ['wealth', 'business', 'career', 'study', 'marriage', 'love', 'health', 'noble'];
  var EL_CYCLE = { /* element that generates key */ wood: 'water', fire: 'wood', earth: 'fire', metal: 'earth', water: 'metal' };

  /* ---------- 작은 유틸 ---------- */
  function mod(n, m) { return ((n % m) + m) % m; }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function gzIdx(stem, branch) {
    var d = mod(branch - stem, 12);
    var t = mod(5 * (d / 2), 6);
    return stem + 10 * t;
  }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function round1(v) { return Math.round(v * 10) / 10; }
  function hashStr(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function seeded(seed, salt) { var h = hashStr(seed + '|' + salt); return (h % 10000) / 10000; } /* 0..1 */
  function seededInt(seed, salt, lo, hi) { return lo + Math.floor(seeded(seed, salt) * (hi - lo + 1)); }

  /* ---------- 절기(UTC epoch 분) ---------- */
  /* 저장값은 KST 벽시계 기준 분 → 진짜 UTC epoch 분으로 변환해 반환 */
  function termUTC(year, jqIndex) {
    var y0 = D.termYears[0], arr = D.terms[year - y0];
    if (!arr) return null;
    return arr[jqIndex] - 540;
  }
  function jieAround(birthUTC, cy) {
    var prev = null, next = null, prevJ = null, nextJ = null, prevY = null, nextY = null;
    for (var yy = cy - 1; yy <= cy + 1; yy++) {
      for (var k = 0; k < 12; k++) {
        var j = JIE[k], t = termUTC(yy, j);
        if (t === null) continue;
        if (t <= birthUTC) { if (prev === null || t > prev) { prev = t; prevJ = j; prevY = yy; } }
        else if (next === null || t < next) { next = t; nextJ = j; nextY = yy; }
      }
    }
    return { prev: prev, next: next, prevJ: prevJ, nextJ: nextJ, prevY: prevY, nextY: nextY };
  }

  /* ---------- 양력 ↔ 음력 (한국 KASI 데이터) ---------- */
  function ordinalOf(y, m, d) { return Math.floor(Date.UTC(y, m - 1, d) / 86400000); }
  function dateOfOrdinal(ord) { var dt = new Date(ord * 86400000); return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate() }; }
  function solarToLunar(y, m, d) {
    var ord = ordinalOf(y, m, d), L = D.lunar, y0 = D.lunarYears[0];
    var best = -1;
    for (var i = 0; i < L.length; i++) { if (L[i][0][2] <= ord) best = i; else break; }
    if (best < 0) return null;
    var months = L[best], mi = -1;
    for (var k = 0; k < months.length; k++) { if (months[k][2] <= ord) mi = k; else break; }
    if (mi < 0) return null;
    var cur = months[mi];
    var nextStart = (mi + 1 < months.length) ? months[mi + 1][2] : ((best + 1 < L.length) ? L[best + 1][0][2] : cur[2] + 30);
    var len = nextStart - cur[2];
    return { year: y0 + best, month: cur[0], day: ord - cur[2] + 1, leap: !!cur[1], days: len };
  }
  function lunarToSolar(ly, lm, leap, ld) {
    var idx = ly - D.lunarYears[0], L = D.lunar;
    if (idx < 0 || idx >= L.length) return null;
    var months = L[idx], mi = -1;
    for (var k = 0; k < months.length; k++) { if (months[k][0] === lm && !!months[k][1] === !!leap) { mi = k; break; } }
    if (mi < 0) return null;
    var nextStart = (mi + 1 < months.length) ? months[mi + 1][2] : ((idx + 1 < L.length) ? L[idx + 1][0][2] : months[mi][2] + 30);
    var len = nextStart - months[mi][2];
    if (ld < 1 || ld > len) return null;
    return dateOfOrdinal(months[mi][2] + ld - 1);
  }
  function lunarMonthDays(ly, lm, leap) {
    var idx = ly - D.lunarYears[0], L = D.lunar;
    if (idx < 0 || idx >= L.length) return 0;
    var months = L[idx], mi = -1;
    for (var k = 0; k < months.length; k++) { if (months[k][0] === lm && !!months[k][1] === !!leap) { mi = k; break; } }
    if (mi < 0) return 0;
    var nextStart = (mi + 1 < months.length) ? months[mi + 1][2] : ((idx + 1 < L.length) ? L[idx + 1][0][2] : months[mi][2] + 30);
    return nextStart - months[mi][2];
  }
  function lunarLeapMonth(ly) {
    var idx = ly - D.lunarYears[0];
    if (idx < 0 || idx >= D.lunar.length) return 0;
    var ms = D.lunar[idx];
    for (var k = 0; k < ms.length; k++) if (ms[k][1]) return ms[k][0];
    return 0;
  }

  /* ---------- 사주 계산 ---------- */
  function computePillars(inp) {
    var cal = inp.calendar === 'lunar' ? 'lunar' : 'solar';
    var solar;
    if (cal === 'lunar') {
      solar = lunarToSolar(inp.y, inp.m, !!inp.leap, inp.d);
      if (!solar) return { ok: false, error: 'bad_lunar' };
    } else {
      solar = { y: inp.y, m: inp.m, d: inp.d };
    }
    var sOrd = ordinalOf(solar.y, solar.m, solar.d);
    if (sOrd < ordinalOf(1920, 1, 1) || sOrd > ordinalOf(2026, 12, 31)) return { ok: false, error: 'out_of_range' };

    var unknown = (inp.hour === null || inp.hour === undefined || inp.hour === '');
    var hour = unknown ? null : (inp.hour | 0);
    var minute = unknown ? 0 : (inp.minute | 0);
    var tz = (inp.tz === undefined || inp.tz === null) ? 9 : Number(inp.tz);
    /* 절기 경계 판정 시각: 시를 모르면 정오(12:00) 기준 */
    var evalHour = unknown ? 12 : hour, evalMinute = unknown ? 0 : minute;
    var birthUTC = Date.UTC(solar.y, solar.m - 1, solar.d, evalHour, evalMinute) / 60000 - tz * 60;

    /* 연주: 입춘 기준 */
    var lichun = termUTC(solar.y, 3);
    var sajuYear = birthUTC >= lichun ? solar.y : solar.y - 1;
    var yIdx = mod(sajuYear - 4, 60);
    var yearP = { stem: yIdx % 10, branch: yIdx % 12, idx: yIdx };

    /* 월주: 가장 가까운 앞선 '절' */
    var jie = jieAround(birthUTC, solar.y);
    var mBranch = mod((jie.prevJ + 1) / 2, 12);
    var mStem = mod(yearP.stem * 2 + 2 + mod(mBranch - 2, 12), 10);
    var monthP = { stem: mStem, branch: mBranch, idx: gzIdx(mStem, mBranch) };

    /* 일주: 60갑자 (JDN+49)%60, 야자시(23:00~23:59)는 다음 날 일주 */
    var dOrd = sOrd + ((!unknown && hour >= 23) ? 1 : 0);
    var dIdx = mod(dOrd + 2440637, 60);
    var dayP = { stem: dIdx % 10, branch: dIdx % 12, idx: dIdx };

    /* 시주 */
    var hourP = null;
    if (!unknown) {
      var hb = Math.floor(mod(hour + 1, 24) / 2);
      var hs = mod(dayP.stem * 2 + hb, 10);
      hourP = { stem: hs, branch: hb, idx: gzIdx(hs, hb) };
    }

    var lunar = solarToLunar(solar.y, solar.m, solar.d);
    /* 절기 당일 여부(시 미상일 때 안내용) */
    var termDay = false, termDayJq = null;
    for (var j = 0; j < 24; j++) {
      var t = termUTC(solar.y, j);
      if (t === null) continue;
      var kstMin = t + (9 * 60);                 /* 절기 시각의 KST 벽시계(epoch 분) */
      var kstOrd = Math.floor(kstMin / 1440);
      if (kstOrd === sOrd) { termDay = true; termDayJq = j; }
      if (j === 0) { /* 동지(12월)가 다음 해 1월 초에 걸치는 경우는 없음 */ }
    }

    return {
      ok: true,
      calendar: cal,
      solar: solar,
      lunar: lunar,
      unknownTime: unknown,
      hour: hour, minute: minute, tz: tz,
      birthUTC: birthUTC,
      sajuYear: sajuYear,
      termDay: termDay, termDayJq: termDayJq,
      pillars: [yearP, monthP, dayP, hourP],
      prevJie: jie.prev, nextJie: jie.next
    };
  }

  /* ---------- 십성 · 지장간 · 12운성 ---------- */
  function tenGod(dayStem, otherStem) {
    var de = GAN_ELEM[dayStem], se = GAN_ELEM[otherStem];
    var same = (dayStem % 2) === (otherStem % 2);
    var rel = mod(se - de, 5);
    if (rel === 0) return same ? 'bijian' : 'jiecai';
    if (rel === 1) return same ? 'shishen' : 'shangguan';
    if (rel === 2) return same ? 'piancai' : 'zhengcai';
    if (rel === 3) return same ? 'pianguan' : 'zhengguan';
    return same ? 'pianyin' : 'zhengyin';
  }
  function twelveStage(dayStem, branch) {
    var start = STAGE_START[dayStem], fwd = STAGE_FWD[dayStem];
    var k = fwd ? mod(branch - start, 12) : mod(start - branch, 12);
    return STAGES[k];
  }
  function hiddenOf(branch) {
    var hs = HIDDEN[branch], ws = HID_W[hs.length];
    return hs.map(function (s, i) { return { stem: s, weight: ws[i] }; });
  }

  /* ---------- 궁합/관계 ---------- */
  var YUKHAP = { 0: 1, 1: 0, 2: 11, 11: 2, 3: 10, 10: 3, 4: 9, 9: 4, 5: 8, 8: 5, 6: 7, 7: 6 };
  var SAMHAP = { 8: 'water', 0: 'water', 4: 'water', 11: 'wood', 3: 'wood', 7: 'wood', 2: 'fire', 6: 'fire', 10: 'fire', 5: 'metal', 9: 'metal', 1: 'metal' };
  var HYEONG = [[2, 5, 8], [1, 10, 7]];
  function relType(a, b) { /* 지지 관계 */
    if (a === b) return 'same';
    if (mod(a - b, 12) === 6) return 'clash';
    if (YUKHAP[a] === b) return 'combine';
    if (SAMHAP[a] === SAMHAP[b]) return 'samhap';
    for (var i = 0; i < HYEONG.length; i++) if (HYEONG[i].indexOf(a) >= 0 && HYEONG[i].indexOf(b) >= 0) return 'hyeong';
    if ((a === 0 && b === 3) || (a === 3 && b === 0)) return 'hyeong';
    return null;
  }
  function stemRel(a, b) { /* 천간 관계 */
    if (a === b) return 'same';
    if (mod(a - b, 10) === 5) return 'hgap';          /* 甲己 乙庚 丙辛 丁壬 戊癸 */
    if (Math.abs(a - b) === 6) return 'hclash';       /* 甲庚 乙辛 丙壬 丁癸 */
    return null;
  }

  /* ---------- 종합 분석 ---------- */
  function analyze(chart) {
    var P = chart.pillars.filter(function (p) { return !!p; });
    var dm = chart.pillars[2].stem, de = GAN_ELEM[dm];
    var genEl = mod(de + 4, 5);
    var weights = [0, 0, 0, 0, 0];
    var total = 0;
    var charInfo = [];   /* 원국 글자 상세 */
    var pillarNames = ['year', 'month', 'day', 'hour'];
    for (var pi = 0; pi < chart.pillars.length; pi++) {
      var p = chart.pillars[pi];
      if (!p) { charInfo.push(null); continue; }
      var stemEl = GAN_ELEM[p.stem];
      weights[stemEl] += 1; total += 1;
      var hid = hiddenOf(p.branch);
      for (var h = 0; h < hid.length; h++) { weights[GAN_ELEM[hid[h].stem]] += hid[h].weight; total += hid[h].weight; }
      charInfo.push({
        pillar: pillarNames[pi], stem: p.stem, branch: p.branch,
        stemElem: stemEl, branchElem: ZHI_ELEM[p.branch],
        stemGod: pi === 2 ? 'daymaster' : tenGod(dm, p.stem),
        hidden: hid.map(function (x) { return { stem: x.stem, weight: x.weight, god: tenGod(dm, x.stem), elem: GAN_ELEM[x.stem] }; }),
        branchGod: tenGod(dm, hid[0].stem),
        stage: twelveStage(dm, p.branch)
      });
      if (pi < chart.pillars.length - 1) { /* 아무것도 */ }
    }
    /* 십성 묶음 가중치 */
    var groupW = { bigyeop: 0, siksang: 0, jaeseong: 0, gwanseong: 0, inseong: 0 };
    for (var c = 0; c < chart.pillars.length; c++) {
      var pp = chart.pillars[c]; if (!pp) continue;
      if (c === 2) groupW.bigyeop += 1; /* 일간 = 비견 계열 */
      else groupW[TG_GROUP[tenGod(dm, pp.stem)]] += 1;
      var hd = hiddenOf(pp.branch);
      for (var k = 0; k < hd.length; k++) groupW[TG_GROUP[tenGod(dm, hd[k].stem)]] += hd[k].weight;
    }
    /* 오행 비율(%) — 3주는 6글자, 4주는 8글자 기준, 합 100.0 */
    var pcts = weights.map(function (w) { return Math.round(w / total * 1000) / 10; });
    var sum = pcts.reduce(function (a, b) { return a + b; }, 0);
    var diff = Math.round((100 - sum) * 10) / 10;
    if (diff !== 0) {
      var maxI = 0; for (var i = 1; i < 5; i++) if (pcts[i] > pcts[maxI]) maxI = i;
      pcts[maxI] = Math.round((pcts[maxI] + diff) * 10) / 10;
    }

    /* 신강/신약 지수 */
    var supportW = weights[de] + weights[genEl];
    var base = supportW / total * 100;
    var mb = chart.pillars[1].branch, mbElem = ZHI_ELEM[mb];
    var seasonBonus;
    if (mbElem === de) seasonBonus = 16;
    else if (mbElem === genEl) seasonBonus = 10;
    else if (mbElem === mod(de + 1, 5)) seasonBonus = -6;
    else if (mbElem === mod(de + 2, 5)) seasonBonus = -9;
    else seasonBonus = -12;
    var roots = 0;
    for (var b = 0; b < chart.pillars.length; b++) {
      if (b === 1 || !chart.pillars[b]) continue;
      var hb = hiddenOf(chart.pillars[b].branch);
      var hasDe = false, hasGen = false;
      for (var q = 0; q < hb.length; q++) { var el = GAN_ELEM[hb[q].stem]; if (el === de) hasDe = true; else if (el === genEl) hasGen = true; }
      if (hasDe) roots += 3; else if (hasGen) roots += 1;
    }
    /* 월간(월주 천간)이 비겁/인성이면 약간 가산 */
    var msGod = TG_GROUP[tenGod(dm, chart.pillars[1].stem)];
    var stemBonus = (msGod === 'bigyeop') ? 4 : (msGod === 'inseong' ? 3 : 0);
    var strengthIdx = clamp(Math.round(base + seasonBonus + roots + stemBonus), 0, 100);
    var strengthKey = strengthIdx >= 68 ? 'taegang' : strengthIdx >= 55 ? 'singang' : strengthIdx >= 45 ? 'junghwa' : strengthIdx >= 32 ? 'sinnyak' : 'taeyak';
    var strong = strengthIdx >= 55, weak = strengthIdx < 45;

    /* 용신(用神) · 희신 · 기신 */
    var share = weights.map(function (w) { return w / total; });
    var johoo = null;
    if (mb >= 11 || mb <= 1) { if (share[1] < 0.12) johoo = 1; }        /* 겨울 → 火 */
    else if (mb >= 5 && mb <= 7) { if (share[4] < 0.12) johoo = 4; }   /* 여름 → 水 */
    var yong, hisin, gisin, ruleKey;
    if (strong) {
      var cands = [[mod(de + 3, 5), 'gwan'], [mod(de + 1, 5), 'sik'], [mod(de + 2, 5), 'jae']];
      cands.sort(function (a, b) { return share[a[0]] - share[b[0]] || 0; });
      /* 부족한 기운 보충: share가 같으면 관성 > 식상 > 재성 */
      var minShare = share[cands[0][0]];
      var tied = cands.filter(function (x) { return share[x[0]] <= minShare + 0.001; });
      var prio = { gwan: 0, sik: 1, jae: 2 };
      tied.sort(function (a, b) { return prio[a[1]] - prio[b[1]]; });
      yong = tied[0][0]; ruleKey = 'strong_' + tied[0][1];
      /* 희신: 용신을 도와 같은 방향으로 설기·제어하는 기운 (관성→재성, 재성→식상, 식상→재성) */
      hisin = (ruleKey === 'strong_gwan') ? mod(de + 2, 5) : (ruleKey === 'strong_jae') ? mod(de + 1, 5) : mod(de + 2, 5);
      gisin = (share[de] >= share[genEl]) ? de : genEl;      /* 넘치는 비겁·인성 */
    } else if (weak) {
      var inEl = genEl, biEl = de;
      if (share[inEl] >= 0.30) { yong = biEl; ruleKey = 'weak_bi'; }
      else if (share[biEl] < 0.08 && share[inEl] < 0.18) { yong = biEl; ruleKey = 'weak_bi'; }
      else { yong = inEl; ruleKey = 'weak_in'; }
      hisin = (yong === inEl) ? biEl : inEl;                  /* 인성·비겁이 서로를 돕는다 */
      var arr = [mod(de + 1, 5), mod(de + 2, 5), mod(de + 3, 5)].sort(function (a, b) { return share[b] - share[a]; });
      gisin = arr[0];
    } else {
      var ord = [0, 1, 2, 3, 4].sort(function (a, b) { return share[a] - share[b]; });
      yong = ord[0]; ruleKey = 'balance_low';
      hisin = (ord[1] !== undefined) ? ord[1] : mod(yong + 4, 5);
      gisin = ord[4];                                          /* 가장 넘치는 기운 */
    }
    if (johoo !== null && !strong && !weak && johoo !== yong) {
      yong = johoo; ruleKey = 'johoo';
      hisin = mod(yong + 4, 5);
      if (hisin === gisin) hisin = mod(yong + 1, 5);
    }
    if (hisin === gisin) hisin = mod(yong + 4, 5);
    if (hisin === gisin) hisin = mod(yong + 1, 5);
    if (gisin === yong) gisin = mod(yong + 2, 5);
    var hsuchin = mod(gisin + 4, 5);   /* 구신: 기신을 돕는 기운 */
    if (hsuchin === yong || hsuchin === hisin || hsuchin === gisin) hsuchin = null;

    /* 원국 내부 관계 */
    var rels = [];
    for (var a = 0; a < chart.pillars.length; a++) {
      if (!chart.pillars[a]) continue;
      for (var bb = a + 1; bb < chart.pillars.length; bb++) {
        if (!chart.pillars[bb]) continue;
        var sr = stemRel(chart.pillars[a].stem, chart.pillars[bb].stem);
        if (sr === 'hgap' || sr === 'hclash') rels.push({ kind: 'stem', type: sr, a: a, b: bb });
        var br = relType(chart.pillars[a].branch, chart.pillars[bb].branch);
        if (br && br !== 'same') rels.push({ kind: 'branch', type: br, a: a, b: bb });
        else if (br === 'same') rels.push({ kind: 'branch', type: 'same', a: a, b: bb });
      }
    }

    return {
      dayMaster: dm, dayElem: de, genElem: genEl,
      chars: charInfo,
      weights: weights, pct: pcts, total: total,
      groupW: groupW,
      strength: { index: strengthIdx, key: strengthKey, strong: strong, weak: weak, seasonBonus: seasonBonus, roots: roots, base: round1(base) },
      yongshin: { yong: yong, hisin: hisin, gisin: gisin, hsuchin: hsuchin, johoo: johoo, rule: ruleKey },
      relations: rels,
      key: [chart.pillars[0].idx, chart.pillars[1].idx, chart.pillars[2].idx, chart.pillars[3] ? chart.pillars[3].idx : 'x'].join('-')
    };
  }

  /* ---------- 대운 ---------- */
  function computeDaewoon(chart, gender) {
    var ys = chart.pillars[0].stem;
    var yangYear = (ys % 2 === 0);
    var male = (gender === 'male');
    var forward = (yangYear === male);
    var jie = jieAround(chart.birthUTC, chart.solar.y);
    var diffMin = forward ? (jie.next - chart.birthUTC) : (chart.birthUTC - jie.prev);
    var diffDays = diffMin / 1440;
    var startAge = diffDays / 3;                 /* 3일 = 1년 */
    var startYears = Math.floor(startAge);
    var startMonths = Math.round((startAge - startYears) * 12);
    if (startMonths === 12) { startYears += 1; startMonths = 0; }
    var mIdx = chart.pillars[1].idx, dm = chart.pillars[2].stem;
    var list = [];
    for (var i = 1; i <= 10; i++) {
      var idx = mod(mIdx + (forward ? i : -i), 60);
      var stem = idx % 10, branch = idx % 12;
      var sAge = startAge + (i - 1) * 10;
      list.push({
        n: i, idx: idx, stem: stem, branch: branch,
        startAge: sAge, endAge: sAge + 10,
        startYear: Math.round(chart.solar.y + sAge),
        sipsong: tenGod(dm, stem),
        stage: twelveStage(dm, branch),
        stemElem: GAN_ELEM[stem], branchElem: ZHI_ELEM[branch]
      });
    }
    return { forward: forward, startAge: startAge, startYears: startYears, startMonths: startMonths, list: list };
  }

  /* ---------- 연운 · 월운 ---------- */
  function yearPillarOf(year) { var i = mod(year - 4, 60); return { stem: i % 10, branch: i % 12, idx: i, year: year }; }
  function annualMonths(year) {
    var yp = yearPillarOf(year), list = [];
    for (var k = 0; k < 12; k++) {
      var branch = mod(2 + k, 12);
      var stem = mod(yp.stem * 2 + 2 + k, 10);
      var start = k <= 10 ? termUTC(year, 3 + 2 * k) : termUTC(year + 1, 1);
      var end = k <= 9 ? termUTC(year, 5 + 2 * k) : (k === 10 ? termUTC(year + 1, 1) : termUTC(year + 1, 3));
      list.push({ k: k, stem: stem, branch: branch, idx: gzIdx(stem, branch), startUTC: start, endUTC: end });
    }
    return list;
  }
  function dayPillarOfDate(y, m, d) {
    var ord = ordinalOf(y, m, d);
    var idx = mod(ord + 2440637, 60);
    return { stem: idx % 10, branch: idx % 12, idx: idx, y: y, m: m, d: d };
  }
  function kstToday(now) {
    /* now: Date (또는 undefined) → KST 기준 {y,m,d,hour,minute} */
    var t = now ? new Date(now.getTime()) : new Date();
    var k = new Date(t.getTime() + (t.getTimezoneOffset() * 60000) + 9 * 3600000);
    return { y: k.getFullYear(), m: k.getMonth() + 1, d: k.getDate(), hour: k.getHours(), minute: k.getMinutes() };
  }
  function kstDateOfMinute(epochMin) { var k = new Date((epochMin + 540) * 60000); return { y: k.getUTCFullYear(), m: k.getUTCMonth() + 1, d: k.getUTCDate() }; }

  /* ---------- 기운 점수(운세 채점) ----------
     elementFit: 용신/희신/기신 반영, branchRel: 일진·세운 지지와 원국 지지의 관계 */
  function elementFit(analysis, el) {
    var y = analysis.yongshin;
    if (el === y.yong) return 10;
    if (el === y.hisin) return 6;
    if (el === y.gisin) return -9;
    if (y.hsuchin !== null && el === y.hsuchin) return -4;
    return 1;
  }
  var STAGE_SCORE = { jangseng: 4, mokyok: 1, gwandae: 3, geonrok: 5, jewang: 3, soe: -1, byeong: -3, sa: -4, myo: -2, jeol: -4, tae: 0, yang: 1 };
  var DOMAIN_TG = {
    wealth: { zhengcai: 12, piancai: 9, shishen: 6, shangguan: 4, bijian: -5, jiecai: -8, zhengguan: 2, pianguan: 2, zhengyin: 0, pianyin: -2 },
    business: { piancai: 10, shishen: 8, shangguan: 7, pianguan: 6, zhengguan: 5, zhengcai: 5, jiecai: -3, bijian: -2, zhengyin: 1, pianyin: 2 },
    career: { zhengguan: 12, pianguan: 8, zhengyin: 5, pianyin: 4, shishen: 4, shangguan: 2, bijian: -3, jiecai: -5, zhengcai: 2, piancai: 1 },
    study: { zhengyin: 12, pianyin: 9, shishen: 7, zhengguan: 5, shangguan: 3, bijian: 1, jiecai: -3, zhengcai: -2, piancai: -2, pianguan: -1 },
    marriage: { zhengguan: 8, zhengcai: 8, zhengyin: 6, shishen: 4, bijian: 2, jiecai: -6, shangguan: -3, pianguan: -2, piancai: -3, pianyin: -1 },
    love: { shishen: 6, shangguan: 6, zhengcai: 7, piancai: 5, zhengguan: 4, pianguan: 3, zhengyin: 4, pianyin: 2, jiecai: -5, bijian: -2 },
    health: { zhengyin: 6, shishen: 4, zhengguan: 3, bijian: 2, jiecai: -4, shangguan: -2, piancai: -2, zhengcai: -1, pianyin: -3, pianguan: -3 },
    noble: { zhengyin: 9, zhengguan: 7, shishen: 6, shangguan: 3, zhengyin2: 0, pianguan: 4, bijian: 3, jiecai: -4, piancai: -1, zhengcai: 2, pianyin: 3 }
  };
  var DOMAIN_REL = {
    wealth: { clash: -2, combine: 4, samhap: 3, hyeong: -2, same: 1 },
    business: { clash: 4, combine: 3, samhap: 3, hyeong: -1, same: 1 },
    career: { clash: 3, combine: 2, samhap: 2, hyeong: -2, same: 1 },
    study: { clash: -3, combine: 2, samhap: 1, hyeong: -2, same: 0 },
    marriage: { clash: -8, combine: 7, samhap: 3, hyeong: -4, same: 2 },
    love: { clash: -5, combine: 6, samhap: 3, hyeong: -2, same: 1 },
    health: { clash: -5, combine: 2, samhap: 1, hyeong: -4, same: -2 },
    noble: { clash: -1, combine: 5, samhap: 3, hyeong: -2, same: 1 }
  };
  function branchRelationsToChart(chart, branch) {
    var out = { clash: 0, combine: 0, samhap: 0, hyeong: 0, same: 0, clashDay: false, combineDay: false };
    for (var i = 0; i < chart.pillars.length; i++) {
      var p = chart.pillars[i]; if (!p) continue;
      var r = relType(branch, p.branch);
      if (r === 'clash') { out.clash++; if (i === 2) out.clashDay = true; }
      else if (r === 'combine') { out.combine++; if (i === 2) out.combineDay = true; }
      else if (r === 'samhap') out.samhap++;
      else if (r === 'hyeong') out.hyeong++;
      else if (r === 'same') { out.same++; }
    }
    return out;
  }
  /* 한 기둥(천간+지지)의 종합 기운 점수와 분야별 점수 */
  function scorePillar(analysis, chart, stem, branch, domain) {
    var dm = chart.pillars[2].stem;
    var tg = tenGod(dm, stem);
    var rela = branchRelationsToChart(chart, branch);
    var stage = twelveStage(dm, branch);
    var s = 50;
    s += elementFit(analysis, GAN_ELEM[stem]) * 0.9;
    s += elementFit(analysis, ZHI_ELEM[branch]) * 0.9;
    /* 지장간에 용신이 숨어 있으면 보너스 */
    var hid = hiddenOf(branch);
    for (var h = 0; h < hid.length; h++) {
      var he = GAN_ELEM[hid[h].stem];
      if (he === analysis.yongshin.yong) s += 2.5 * hid[h].weight;
      else if (he === analysis.yongshin.hisin) s += 1.5 * hid[h].weight;
      else if (he === analysis.yongshin.gisin) s -= 1.5 * hid[h].weight;
    }
    s += STAGE_SCORE[stage] * 0.9;
    s += (DOMAIN_TG[domain] && DOMAIN_TG[domain][tg]) ? DOMAIN_TG[domain][tg] * 0.85 : 0;
    var dr = DOMAIN_REL[domain] || {};
    s += (dr.clash || 0) * Math.min(rela.clash, 2);
    s += (dr.combine || 0) * Math.min(rela.combine, 2);
    s += (dr.samhap || 0) * Math.min(rela.samhap, 2);
    s += (dr.hyeong || 0) * Math.min(rela.hyeong, 2);
    s += (dr.same || 0) * Math.min(rela.same, 2);
    /* 천간합/충 */
    var sr = stemRel(stem, dm);
    if (sr === 'hgap') s += 2;
    if (sr === 'hclash') s -= 3;
    /* 결정적 개인 보정(±4) */
    s += (seeded(analysis.key, 'p' + stem + '-' + branch + '-' + domain) - 0.5) * 8;
    return { score: clamp(Math.round(s), 12, 97), tg: tg, stage: stage, rela: rela };
  }
  function lifeDomainScore(analysis, chart, domain) {
    var dm = chart.pillars[2].stem, de = GAN_ELEM[dm];
    var gw = analysis.groupW, total = analysis.total;
    var share = function (k) { return gw[k] / total; };
    var s = 50;
    var y = analysis.yongshin, strong = analysis.strength.strong, weak = analysis.strength.weak;
    var star = { wealth: 'jaeseong', business: 'jaeseong', career: 'gwanseong', study: 'inseong', marriage: 'gwanseong', love: 'siksang', health: 'bigyeop', noble: 'inseong' }[domain];
    var st = share(star);
    s += Math.min(st * 55, 22);
    if (domain === 'wealth' || domain === 'business') {
      if (strong && st >= 0.15) s += 8; else if (weak && st >= 0.35) s -= 8;
      if (strong && st < 0.12) s -= 4;
    }
    if (domain === 'career') { if (strong && share('gwanseong') >= 0.18) s += 8; if (weak && share('gwanseong') >= 0.35) s -= 6; }
    if (domain === 'study') { if (share('inseong') >= 0.25) s += 10; if (share('siksang') >= 0.2) s += 4; }
    if (domain === 'marriage' || domain === 'love') {
      var sp = (dm % 2 === 0) ? 'jaeseong' : 'gwanseong';  /* 남→재성(배우자), 여→관성 */
      if (share(sp) >= 0.12 && share(sp) <= 0.4) s += 8; if (share(sp) > 0.45) s -= 4; if (share(sp) < 0.05) s -= 6;
      if (share('bigyeop') > 0.45) s -= 8;
    }
    if (domain === 'health') { if (weak) s -= 4; if (analysis.pct[4] === 0 || analysis.pct[0] === 0) s -= 3; if (Math.max.apply(null, analysis.pct) >= 45) s -= 4; s += 4; }
    if (domain === 'noble') { if (share('inseong') >= 0.2) s += 8; if (share('bigyeop') >= 0.25) s += 4; }
    if (domain === 'wealth' || domain === 'business' || domain === 'career') { if (y.yong === (de + 2) % 5) s += 4; if (y.yong === (de + 3) % 5) s += 3; }
    if (share('bigyeop') > 0.5 && domain !== 'health' && domain !== 'noble') s -= 5;
    s += (seeded(analysis.key, 'life' + domain) - 0.5) * 10;
    return { score: clamp(Math.round(s), 22, 96), tg: star, rela: null, stage: null };
  }
  /* 대운 점수: 그 10년 기둥이 원국에 주는 영향 */
  function scoreDaewoon(analysis, chart, stem, branch) {
    var base = scorePillar(analysis, chart, stem, branch, 'career').score;
    /* 약간 무게중심을 원국 기운에 맞춰 완만하게 */
    return clamp(Math.round(50 + (base - 50) * 0.95 + 6), 18, 96);
  }
  function twelveStageScore(stage) { return STAGE_SCORE[stage] || 0; }

  /* 분야별 한 줄 요약용 등급 */
  function tierOf(score) { return score >= 76 ? 3 : score >= 59 ? 2 : score >= 43 ? 1 : 0; }

  g.FortuneEngine = {
    GAN: GAN, ZHI: ZHI, GAN_ELEM: GAN_ELEM, ZHI_ELEM: ZHI_ELEM, HIDDEN: HIDDEN,
    ELEM: ELEM, TG: TG, TG_GROUP: TG_GROUP, GROUP_KEYS: GROUP_KEYS, STAGES: STAGES, DOMAINS: DOMAINS,
    computePillars: computePillars, analyze: analyze, computeDaewoon: computeDaewoon,
    yearPillarOf: yearPillarOf, annualMonths: annualMonths, dayPillarOfDate: dayPillarOfDate,
    kstToday: kstToday, kstDateOfMinute: kstDateOfMinute,
    solarToLunar: solarToLunar, lunarToSolar: lunarToSolar, lunarMonthDays: lunarMonthDays, lunarLeapMonth: lunarLeapMonth,
    termUTC: termUTC, jieAround: jieAround,
    tenGod: tenGod, twelveStage: twelveStage, hiddenOf: hiddenOf,
    relType: relType, stemRel: stemRel, branchRelationsToChart: branchRelationsToChart,
    elementFit: elementFit, scorePillar: scorePillar, lifeDomainScore: lifeDomainScore, scoreDaewoon: scoreDaewoon,
    tierOf: tierOf, mod: mod, clamp: clamp, hashStr: hashStr, seeded: seeded, seededInt: seededInt, gzIdx: gzIdx, round1: round1
  };
})(typeof window !== 'undefined' ? window : globalThis);
