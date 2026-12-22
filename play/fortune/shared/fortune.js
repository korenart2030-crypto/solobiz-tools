/* =====================================================================
   FortuneBuilder — 만세력 분석 결과를 4개국어 리포트 데이터로 조립
   (화면 렌더링과 텍스트 생성의 다리 역할. 모든 계산은 브라우저에서만)
   ===================================================================== */
(function (g) {
  'use strict';
  var E = g.FortuneEngine;
  var EXCLUSIVE_KO = ['healthy-meeting-guide'];
  /* 추천 도서 — 게임·사주 유입(50대 이상 시니어 비중 높음)에 맞춘 생활·건강·재테크/세금·노후·가벼운 웹툰만.
     무거운 자격증·IT·사업 키트(bizcalc-kit·job-interview-kit·ai-workflow·creator-kit·career-40-reset·one-line-biz)는 제외. */
  var LIFESTYLE_SLUGS = ['money-leaks', 'etf-dividend-start', 'calm-boundary', 'burnout-reset-21', 'healthy-meeting-guide', 'health-aging', 'deep-sleep-routine', 'blood-test-decoder', 'comic-money-escape'];
  var RELATED = {
    wealth: ['money-leaks', 'etf-dividend-start'],
    business: ['money-leaks', 'calm-boundary'],
    career: ['burnout-reset-21', 'comic-money-escape'],
    study: ['comic-money-escape', 'deep-sleep-routine'],
    marriage: ['calm-boundary', 'healthy-meeting-guide'],
    love: ['calm-boundary', 'comic-money-escape'],
    health: ['health-aging', 'deep-sleep-routine'],
    noble: ['calm-boundary', 'healthy-meeting-guide']
  };
  var LIFE_GROUP = { wealth: 'jaeseong', business: 'jaeseong', career: 'gwanseong', study: 'inseong', marriage: 'gwanseong', love: 'siksang', health: 'bigyeop', noble: 'inseong' };
  var DIR_ANGLE = { N: 0, NE: 45, E: 90, SE: 135, S: 180, SW: 225, W: 270, NW: 315 };
  var ELEM_DIR_ANGLE = [90, 180, 225, 270, 0]; /* wood E, fire S, earth SW(중앙 대용), metal W, water N */

  function T(lang) { return (g.FORTUNE_I18N && (g.FORTUNE_I18N[lang] || g.FORTUNE_I18N.en)) || null; }
  function fill(tpl, vars) {
    if (!tpl) return '';
    return tpl.replace(/\{(\w+)\}/g, function (m, k) { return (vars && vars[k] !== undefined && vars[k] !== null) ? String(vars[k]) : m; });
  }
  function elName(t, idx) { return t.elements[E.ELEM[idx]].name; }
  function elShort(t, idx) { return t.elements[E.ELEM[idx]].short || t.elements[E.ELEM[idx]].name; }

  /* ---------- 표시용 포맷 ---------- */
  function gzMain(t, lang, stem, branch) {
    if (lang === 'ko') return t.labels.gan[stem] + t.labels.zhi[branch];
    if (lang === 'ja') return E.GAN[stem] + E.ZHI[branch];
    if (lang === 'zh') return E.GAN[stem] + E.ZHI[branch];
    return t.labels.gan[stem] + '-' + t.labels.zhi[branch];
  }
  function gzSub(t, lang, stem, branch) {
    if (lang === 'ko') return E.GAN[stem] + E.ZHI[branch];
    if (lang === 'ja') return (t.labels.gan[stem] || '') + '・' + (t.labels.zhi[branch] || '');
    if (lang === 'zh') return (t.labels.pinyin ? t.labels.pinyin.gan[stem] + t.labels.pinyin.zhi[branch] : E.GAN[stem] + E.ZHI[branch]);
    return (t.labels.ganElem ? t.labels.ganElem[stem] + ' ' + t.labels.zhiAnimal[branch] : '');
  }
  function fmtDate(d, t, lang) {
    if (lang === 'en') return (t.monthNamesLong ? t.monthNamesLong[d.m - 1] : d.m) + ' ' + d.d + ', ' + d.y;
    if (lang === 'ko') return d.y + '년 ' + d.m + '월 ' + d.d + '일';
    /* de/fr/es — local date pattern from the dictionary (e.g. de: '{d}. {month} {y}') */
    if (t.dateFormat) return String(t.dateFormat).replace('{d}', d.d).replace('{month}', (t.monthNamesLong ? t.monthNamesLong[d.m - 1] : d.m)).replace('{y}', d.y);
    return d.y + '年' + d.m + '月' + d.d + '日';
  }
  function fmtMonthDay(d, t, lang) {
    if (lang === 'en') return (t.monthNamesShort ? t.monthNamesShort[d.m - 1] : d.m) + ' ' + d.d;
    if (lang === 'ko') return d.m + '월 ' + d.d + '일';
    if (t.dateFormatShort) return String(t.dateFormatShort).replace('{d}', d.d).replace('{month}', (t.monthNamesShort ? t.monthNamesShort[d.m - 1] : d.m));
    return d.m + '月' + d.d + '日';
  }
  function weekdayOf(y, m, d) { return new Date(Date.UTC(y, m - 1, d)).getUTCDay(); }
  function sunSignIndex(m, d) {
    /* 0 양자리 … 9 염소자리, 10 물병자리, 11 물고기자리 */
    var md = m * 100 + d;
    if (md >= 1222 || md <= 119) return 9;
    if (md < 219) return 10;
    if (md < 321) return 11;
    if (md < 420) return 0;
    if (md < 521) return 1;
    if (md < 622) return 2;
    if (md < 723) return 3;
    if (md < 823) return 4;
    if (md < 923) return 5;
    if (md < 1024) return 6;
    if (md < 1123) return 7;
    return 8;
  }

  var WONJIN = { 0: 7, 7: 0, 1: 6, 6: 1, 2: 9, 9: 2, 3: 8, 8: 3, 4: 11, 11: 4, 5: 10, 10: 5 }; /* 원진(怨嗔) 쌍 */
  function isWonjin(a, b) { return WONJIN[a] === b; }
  var NEG_RELS = ['clash', 'hyeong', 'wonjin', 'hclash'];

  function relKeyToDay(t, chart, stem, branch) {
    var dp = chart.pillars[2];
    var br = E.relType(branch, dp.branch);
    if (br && t.why.rel[br]) return br;
    if (isWonjin(branch, dp.branch)) return 'wonjin';
    var sr = E.stemRel(stem, dp.stem);
    if (sr === 'hgap' || sr === 'hclash') return sr;
    /* 다른 기둥과의 관계 */
    for (var i = 0; i < chart.pillars.length; i++) {
      if (i === 2 || !chart.pillars[i]) continue;
      var r = E.relType(branch, chart.pillars[i].branch);
      if (r && r !== 'same' && t.why.rel[r]) return r;
      if (isWonjin(branch, chart.pillars[i].branch)) return 'wonjin';
    }
    return null;
  }
  function relText(t, key) { return key && t.why.rel[key] ? t.why.rel[key] : ''; }

  /* ---------- 1. 원국 · 오행 ---------- */
  function buildChartPart(chart, analysis, t, lang) {
    var isFour = !!chart.pillars[3];
    var labels = ['year', 'month', 'day', 'hour'];
    var pcs = [];
    for (var i = 0; i < 4; i++) {
      var p = chart.pillars[i];
      var lb = t.labels.pillar[labels[i]], mean = t.labels.pillarMeaning[labels[i]];
      if (!p) {
        pcs.push({ key: labels[i], label: lb, meaning: mean, unknown: true, title: t.labels.emptyHour, sub: t.labels.emptyHourSub });
        continue;
      }
      var hid = E.hiddenOf(p.branch);
      pcs.push({
        key: labels[i], label: lb, meaning: mean, unknown: false,
        stem: p.stem, branch: p.branch,
        main: gzMain(t, lang, p.stem, p.branch), sub: gzSub(t, lang, p.stem, p.branch),
        hanja: E.GAN[p.stem] + E.ZHI[p.branch],
        stemElem: E.GAN_ELEM[p.stem], branchElem: E.ZHI_ELEM[p.branch],
        stemElemName: elShort(t, E.GAN_ELEM[p.stem]), branchElemName: elShort(t, E.ZHI_ELEM[p.branch]),
        stemGod: i === 2 ? 'daymaster' : E.tenGod(chart.pillars[2].stem, p.stem),
        stemGodName: i === 2 ? t.labels.daymaster : t.tenGods[E.tenGod(chart.pillars[2].stem, p.stem)].short,
        stemGodFull: i === 2 ? t.labels.daymaster : t.tenGods[E.tenGod(chart.pillars[2].stem, p.stem)].name,
        branchGod: E.tenGod(chart.pillars[2].stem, hid[0].stem),
        branchGodName: t.tenGods[E.tenGod(chart.pillars[2].stem, hid[0].stem)].short,
        branchGodFull: t.tenGods[E.tenGod(chart.pillars[2].stem, hid[0].stem)].name,
        stage: E.twelveStage(chart.pillars[2].stem, p.branch),
        stageName: t.stages[E.twelveStage(chart.pillars[2].stem, p.branch)].name,
        hidden: hid.map(function (h) { return { stem: h.stem, weight: h.weight, elem: E.GAN_ELEM[h.stem], name: (lang === 'ko') ? t.labels.gan[h.stem] : E.GAN[h.stem], full: t.labels.gan[h.stem] + '(' + t.tenGods[E.tenGod(chart.pillars[2].stem, h.stem)].short + ')' }; })
      });
    }
    /* 일주 60갑자 풀이 */
    var dIdx = chart.pillars[2].idx;
    var dayPillar60 = { title: t.pillars60Titles[dIdx] || '', line: t.pillars60Lines[dIdx] || '', name: gzMain(t, lang, chart.pillars[2].stem, chart.pillars[2].branch) };
    /* 서양 별자리 */
    var zi = sunSignIndex(chart.solar.m, chart.solar.d);
    var zodiac = { idx: zi, name: t.zodiac.signs[zi], line: t.zodiac.line[zi], y2027: t.zodiac.y2027 };
    /* 요약 */
    var dm = chart.pillars[2].stem;
    var dmInfo = t.dayMasters[dm];
    var ys = analysis.yongshin;
    var summary = {
      dmTitle: dmInfo.title, dmTrait: dmInfo.trait, dmKeyword: dmInfo.keyword,
      pillar60: dayPillar60,
      strengthName: t.strength[analysis.strength.key].name, strengthLine: t.strength[analysis.strength.key].line,
      strengthIdx: analysis.strength.index, strengthKey: analysis.strength.key,
      yongIdx: ys.yong, hisinIdx: ys.hisin, gisinIdx: ys.gisin, hsuchinIdx: ys.hsuchin, johooIdx: ys.johoo,
      yongName: elName(t, ys.yong), hisinName: elName(t, ys.hisin), gisinName: elName(t, ys.gisin),
      yongShort: elShort(t, ys.yong), hisinShort: elShort(t, ys.hisin), gisinShort: elShort(t, ys.gisin),
      yongRule: t.yongRules[ys.rule] || '',
      johooName: ys.johoo !== null ? elName(t, ys.johoo) : null,
      johooLine: ys.johoo !== null ? t.why.johooExtra.replace('{el}', elShort(t, ys.johoo)) : ''
    };
    return {
      isFour: isFour, mode: isFour ? '4' : '3', pillarcount: isFour ? 8 : 6,
      pillars: pcs, dayPillar60: dayPillar60, zodiac: zodiac, summary: summary,
      elements: {
        pct: analysis.pct, weights: analysis.weights,
        yongIdx: ys.yong, hisinIdx: ys.hisin, gisinIdx: ys.gisin,
        names: E.ELEM.map(function (e) { return t.elements[e].name; }),
        shorts: E.ELEM.map(function (e) { return t.elements[e].short || t.elements[e].name; }),
        hex: E.ELEM.map(function (e) { return t.elements[e].hex; })
      },
      strength: analysis.strength, yongshin: ys,
      relations: (function () {
        var list = analysis.relations.map(function (r) {
          return { kind: r.kind, type: r.type, a: r.a, b: r.b, text: ((t.why.rel && t.why.rel[r.type]) || r.type) };
        });
        for (var a = 0; a < chart.pillars.length; a++) {
          if (!chart.pillars[a]) continue;
          for (var b = a + 1; b < chart.pillars.length; b++) {
            if (!chart.pillars[b]) continue;
            if (isWonjin(chart.pillars[a].branch, chart.pillars[b].branch)) {
              list.push({ kind: 'branch', type: 'wonjin', a: a, b: b, text: ((t.why.rel && t.why.rel.wonjin) || 'wonjin') });
            }
          }
        }
        return list;
      })(),
      groupPct: E.GROUP_KEYS.map(function (k) { return { key: k, name: t.groups[k], pct: Math.round(analysis.groupW[k] / analysis.total * 1000) / 10 }; })
    };
  }

  /* ---------- 2. 기간별 분야 카드 ---------- */
  function badgesFor(t, elIdx) {
    var e = t.elements[E.ELEM[elIdx]];
    return { color: e.colorName, colorHex: e.hex, number: e.nums, direction: e.dir, dirKey: e.dirKey };
  }
  function makeCard(t, lang, dom, score, opts) {
    var tier = E.tierOf(score);
    return {
      key: dom, name: t.domains[dom].name, short: t.domains[dom].short, icon: t.domains[dom].icon, q: t.domains[dom].q,
      score: score, tier: tier, tierName: t.tierNames[tier], tierHint: t.tierHints[tier],
      oneLine: opts.lead + t.oneLine[dom][tier],
      why: opts.why, tips: t.tips[dom][tier], caution: t.caution[dom],
      badges: badgesFor(t, opts.elIdx)
    };
  }
  /* 분야별 행운 포인트 오행: 그 분야의 별(星) 오행을 쓰고, 기신이면 용신으로 대체 */
  function badgeElemFor(analysis, dom) {
    var de = analysis.dayElem, y = analysis.yongshin;
    var map = { wealth: mod(de + 2, 5), business: mod(de + 2, 5), career: mod(de + 3, 5), study: mod(de + 4, 5), marriage: mod(de + 3, 5), love: mod(de + 1, 5), health: de, noble: mod(de + 4, 5) };
    var e = map[dom];
    if (e === y.gisin || e === y.hsuchin) e = y.yong;
    return e;
    function mod(n, m) { return ((n % m) + m) % m; }
  }
  function buildToday(chart, analysis, t, lang, now, topDom) {
    var today = E.kstToday(now);
    var tp = E.dayPillarOfDate(today.y, today.m, today.d);
    var dm = chart.pillars[2].stem;
    var tg = E.tenGod(dm, tp.stem);
    var rk = relKeyToDay(t, chart, tp.stem, tp.branch);
    var rel = relText(t, rk);
    var domains = {}, sum = 0;
    E.DOMAINS.forEach(function (dom) {
      var r = E.scorePillar(analysis, chart, tp.stem, tp.branch, dom);
      sum += r.score;
      var why = fill(t.why.today, {
        gz: gzMain(t, lang, tp.stem, tp.branch), dm: gzMain(t, lang, dm, chart.pillars[2].branch),
        tg: t.tenGods[tg].name + ' ' + t.tenGods[tg].short, rel: rel, tierLine: t.why.tierLine[E.tierOf(r.score)]
      });
      if (analysis.yongshin.johoo !== null && r.score >= 45) why += t.why.johooExtra.replace('{el}', elShort(t, analysis.yongshin.johoo));
      domains[dom] = makeCard(t, lang, dom, r.score, { lead: t.periods.today.lead, why: why, elIdx: badgeElemFor(analysis, dom) });
    });
    var overall = Math.round(sum / E.DOMAINS.length);
    /* 오늘의 행운 시간 12시진 */
    var hours = [];
    for (var b = 0; b < 12; b++) {
      var hs = E.mod(tp.stem * 2 + b, 10);
      var sc = E.scorePillar(analysis, chart, hs, b, topDom).score;
      hours.push({
        branch: b, stem: hs, score: sc, gz: gzMain(t, lang, hs, b),
        label: t.labels.sijinShort[b] + (t.labels.sijinSuffix !== undefined ? t.labels.sijinSuffix : '시'), full: t.labels.sijinNames[b], range: t.labels.hourRanges[b]
      });
    }
    var sorted = hours.slice().sort(function (a, c) { return c.score - a.score; });
    var top = [sorted[0], sorted[1]];
    var low = sorted[sorted.length - 1];
    hours.forEach(function (h) {
      h.isTop = (h === top[0] || h === top[1]);
      h.isLow = (h === low);
    });
    /* 앞으로 14일 조심할 날 */
    var avoid = [];
    var baseOrd = Math.floor(Date.UTC(today.y, today.m - 1, today.d) / 86400000);
    for (var i = 1; i <= 14; i++) {
      var od = baseOrd + i, dt = new Date(od * 86400000);
      var yy = dt.getUTCFullYear(), mm = dt.getUTCMonth() + 1, dd = dt.getUTCDate();
      var dp = E.dayPillarOfDate(yy, mm, dd);
      var r = E.relType(dp.branch, chart.pillars[2].branch);
      var fit = E.elementFit(analysis, E.GAN_ELEM[dp.stem]) + E.elementFit(analysis, E.ZHI_ELEM[dp.branch]);
      var kind = null;
      if (r === 'clash') kind = 'clash';
      else if (fit <= -9 || E.GAN_ELEM[dp.stem] === analysis.yongshin.gisin) kind = 'weak';
      if (kind) avoid.push({ ord: od, y: yy, m: mm, d: dd, kind: kind, gz: gzMain(t, lang, dp.stem, dp.branch), dateStr: fmtMonthDay({ y: yy, m: mm, d: dd }, t, lang), weekday: t.lucky.weekdays[weekdayOf(yy, mm, dd)] });
    }
    avoid.sort(function (a, c) { return (a.kind === 'clash' ? 0 : 1) - (c.kind === 'clash' ? 0 : 1) || a.ord - c.ord; });
    avoid = avoid.slice(0, 4);
    /* 직설 — 오늘 조심할 점 */
    var tb = [];
    if (rk && NEG_RELS.indexOf(rk) >= 0) {
      tb.push({ key: 'todayRel', text: fill(t.blunt.tpl.todayRel, { gz: gzMain(t, lang, tp.stem, tp.branch), rel: t.blunt.relName[rk] }) });
    } else if (overall < 45) {
      tb.push({ key: 'todayWeak', text: fill(t.blunt.tpl.todayWeak, { score: overall }) });
    }
    var lowD = null;
    E.DOMAINS.forEach(function (d) { if (!lowD || domains[d].score < lowD.score) lowD = domains[d]; });
    if (lowD && lowD.score < 46) tb.push({ key: 'low_' + lowD.key, text: fill(t.blunt.tpl.lowDomain, { domain: lowD.name, score: lowD.score, caution: t.caution[lowD.key] }) });
    return {
      key: 'today',
      name: t.periods.today.name,
      date: today, dateStr: fmtDate(today, t, lang),
      pillarGz: gzMain(t, lang, tp.stem, tp.branch), pillarHanja: E.GAN[tp.stem] + E.ZHI[tp.branch],
      tg: tg, relKey: rk,
      overallScore: overall, overallTier: E.tierOf(overall),
      domains: E.DOMAINS.map(function (d) { return domains[d]; }),
      hours: hours, topHours: top, lowHour: low,
      avoid: avoid, blunt: tb,
      yongEl: analysis.yongshin.yong
    };
  }

  function buildYear(chart, analysis, t, lang, year, topDom) {
    var yp = E.yearPillarOf(year), dm = chart.pillars[2].stem;
    var tg = E.tenGod(dm, yp.stem);
    var rk = relKeyToDay(t, chart, yp.stem, yp.branch);
    var rel = relText(t, rk);
    var domains = {}, sum = 0;
    var avgAll = function (stem, branch) {
      var s = 0; E.DOMAINS.forEach(function (d) { s += E.scorePillar(analysis, chart, stem, branch, d).score; }); return s / E.DOMAINS.length;
    };
    E.DOMAINS.forEach(function (dom) {
      var r = E.scorePillar(analysis, chart, yp.stem, yp.branch, dom);
      sum += r.score;
      var tier = E.tierOf(r.score);
      var why = fill(t.why.year, {
        year: year, gz: gzMain(t, lang, yp.stem, yp.branch), dm: gzMain(t, lang, dm, chart.pillars[2].branch),
        tg: t.tenGods[tg].name + ' ' + t.tenGods[tg].short, rel: rel, tierLine: t.why.tierLine[tier]
      });
      if (analysis.yongshin.johoo !== null && r.score >= 45) why += t.why.johooExtra.replace('{el}', elShort(t, analysis.yongshin.johoo));
      domains[dom] = makeCard(t, lang, dom, r.score, { lead: t.periods['y' + year].lead, why: why, elIdx: badgeElemFor(analysis, dom) });
    });
    var overall = Math.round(sum / E.DOMAINS.length);
    /* 월별 기운 */
    var mm = E.annualMonths(year);
    var months = mm.map(function (mo) {
      var sc = Math.round(avgAll(mo.stem, mo.branch) + 8);
      sc = E.clamp(sc, 15, 98);
      var calMonth = mo.k <= 10 ? mo.k + 2 : 1;
      return { k: mo.k, calMonth: calMonth, stem: mo.stem, branch: mo.branch, gz: gzMain(t, lang, mo.stem, mo.branch), score: sc, tier: E.tierOf(sc), label: t.annual.monthNames[calMonth - 1] };
    });
    var sortedM = months.slice().sort(function (a, b) { return b.score - a.score; });
    var best = [sortedM[0], sortedM[1]];
    var care = [sortedM[sortedM.length - 1], sortedM[sortedM.length - 2]];
    months.forEach(function (m) { m.isBest = best.indexOf(m) >= 0; m.isCare = care.indexOf(m) >= 0; });
    var curMonth = null;
    var today = E.kstToday(null);
    if (today.y === year) {
      /* 절기 기준 현재 월: k = calMonth-2 (1월이면 k=11) */
      var k = (today.m >= 2) ? today.m - 2 : 11;
      curMonth = months[k];
    }
    /* 직설 — 이 해에 조심할 점 */
    var yb = [];
    if (rk && NEG_RELS.indexOf(rk) >= 0) {
      yb.push({ key: 'yearRel', text: fill(t.blunt.tpl.yearRel, { year: year, gz: gzMain(t, lang, yp.stem, yp.branch), rel: t.blunt.relName[rk], meaning: t.blunt.relMeaning[rk] }) });
    } else if (overall < 50) {
      var gisInYear = (E.GAN_ELEM[yp.stem] === analysis.yongshin.gisin) || (E.ZHI_ELEM[yp.branch] === analysis.yongshin.gisin);
      var elNote = gisInYear ? fill(t.blunt.tpl.yearGis, { el: elName(t, analysis.yongshin.gisin) }) : t.blunt.tpl.yearNorel;
      yb.push({ key: 'yearLow', text: fill(t.blunt.tpl.yearLow, { year: year, gz: gzMain(t, lang, yp.stem, yp.branch), score: overall, elNote: elNote }) });
    }
    var lowD = null;
    E.DOMAINS.forEach(function (d) { if (!lowD || domains[d].score < lowD.score) lowD = domains[d]; });
    if (lowD && lowD.score < 46) yb.push({ key: 'low_' + lowD.key, text: fill(t.blunt.tpl.lowDomain, { domain: lowD.name, score: lowD.score, caution: t.caution[lowD.key] }) });
    return {
      key: 'y' + year, year: year, name: t.periods['y' + year].name,
      pillarGz: gzMain(t, lang, yp.stem, yp.branch), pillarHanja: E.GAN[yp.stem] + E.ZHI[yp.branch],
      tg: tg, relKey: rk, overallScore: overall, overallTier: E.tierOf(overall),
      domains: E.DOMAINS.map(function (d) { return domains[d]; }),
      months: months, bestMonths: best, careMonths: care, curMonth: curMonth,
      note: year === 2026 ? t.annual.thisYearNote : t.annual.nextYearNote,
      blunt: yb,
      yongEl: analysis.yongshin.yong
    };
  }

  function buildLife(chart, analysis, t, lang, gender) {
    var dm = chart.pillars[2].stem;
    var dw = E.computeDaewoon(chart, gender || 'male');
    var items = dw.list.map(function (d) {
      var sc = E.scoreDaewoon(analysis, chart, d.stem, d.branch);
      return {
        n: d.n, stem: d.stem, branch: d.branch, gz: gzMain(t, lang, d.stem, d.branch), hanja: E.GAN[d.stem] + E.ZHI[d.branch],
        startAge: d.startAge, endAge: d.endAge, startYear: d.startYear,
        startAgeR: Math.round(d.startAge), endAgeR: Math.round(d.endAge),
        sipsong: d.sipsong, sipsongName: t.tenGods[d.sipsong].short, stage: d.stage, stageName: t.stages[d.stage].name,
        stemElem: d.stemElem, branchElem: d.branchElem,
        score: sc, tier: E.tierOf(sc), mark: null
      };
    });
    /* 상승기·전환점·주의기 표시 */
    var peakIdx = -1, lowIdx = -1, maxS = -1, minS = 999;
    items.forEach(function (it, i) { if (it.score > maxS) { maxS = it.score; peakIdx = i; } if (it.score < minS) { minS = it.score; lowIdx = i; } });
    if (items[peakIdx]) items[peakIdx].mark = 'peak';
    if (items[lowIdx] && lowIdx !== peakIdx) items[lowIdx].mark = 'caution';
    for (var i = 1; i < items.length; i++) {
      if (items[i].mark) continue;
      if ((items[i - 1].score < 50 && items[i].score >= 50) || (items[i - 1].score >= 50 && items[i].score < 50)) items[i].mark = 'turn';
    }
    /* 초년·중년·말년 집계 (0-20 / 20-50 / 50+) */
    function avgRange(a, b) {
      var num = 0, den = 0;
      items.forEach(function (it) {
        var s = Math.max(it.startAge, a), e = Math.min(it.endAge, b);
        if (e > s) {
          var w = e - s, sc = it.score;
          /* 대운 후반부로 갈수록 점수를 그대로 쓰되 구간 경계 처리는 가중 평균 */
          num += sc * w; den += w;
        }
      });
      return den > 0 ? Math.round(num / den) : 50;
    }
    var ranges = { early: [0, 20], mid: [20, 40], prime: [40, 60], late: [60, 110] };
    var chapters = {};
    ['early', 'mid', 'prime', 'late'].forEach(function (k) {
      var avg = avgRange(ranges[k][0], ranges[k][1]);
      var ct = avg >= 62 ? 2 : avg >= 47 ? 1 : 0;
      chapters[k] = { key: k, name: t.life.chapters[k], avg: avg, tier: ct, line: t.life.chapterLine[k][ct] };
    });
    /* 자식운: 시주 */
    var child = null;
    var hp = chart.pillars[3];
    if (hp) {
      var cs = E.scorePillar(analysis, chart, hp.stem, hp.branch, 'marriage').score;
      var ct2 = cs >= 62 ? 0 : cs >= 47 ? 1 : 2;
      var htg = E.tenGod(dm, hp.stem), hst = E.twelveStage(dm, hp.branch);
      child = {
        locked: false, score: cs,
        why: fill(t.life.childTpl4, { gz: gzMain(t, lang, hp.stem, hp.branch), tg: t.tenGods[htg].short, stage: t.stages[hst].name, childLine: t.life.childLine[ct2] }),
        details: [t.tenGods[htg].name + ' · ' + t.tenGods[htg].line, t.stages[hst].name + ' · ' + t.stages[hst].line]
      };
    } else {
      child = { locked: true, why: t.life.childLocked };
    }
    /* 분야별 평생 카드 */
    var domains = {};
    var y = analysis.yongshin;
    E.DOMAINS.forEach(function (dom) {
      var sc = E.lifeDomainScore(analysis, chart, dom).score;
      var grp = LIFE_GROUP[dom];
      var share = Math.round(analysis.groupW[grp] / analysis.total * 1000) / 10;
      var why = fill(t.why.life, {
        group: t.groups[grp], share: share,
        extra: '', tierLine: t.why.tierLine[E.tierOf(sc)]
      });
      domains[dom] = makeCard(t, lang, dom, sc, { lead: t.periods.life.lead, why: why, elIdx: badgeElemFor(analysis, dom) });
    });
    var lifeBlunt = [];
    var worst = null;
    items.forEach(function (it) { if (!worst || it.score < worst.score) worst = it; });
    if (worst) lifeBlunt.push({ key: 'daewoonLow', text: fill(t.blunt.tpl.daewoonLow, { ageStart: worst.startAgeR, ageEnd: worst.endAgeR, gz: worst.gz, score: worst.score }) });
    var lowD = null;
    E.DOMAINS.forEach(function (d) { if (!lowD || domains[d].score < lowD.score) lowD = domains[d]; });
    if (lowD) lifeBlunt.push({ key: 'low_' + lowD.key, text: fill(t.blunt.tpl.lowDomain, { domain: lowD.name, score: lowD.score, caution: t.caution[lowD.key] }) });
    return {
      key: 'life', name: t.periods.life.name,
      overallScore: Math.round(E.DOMAINS.reduce(function (a, d) { return a + domains[d].score; }, 0) / E.DOMAINS.length),
      overallTier: E.tierOf(Math.round(E.DOMAINS.reduce(function (a, d) { return a + domains[d].score; }, 0) / E.DOMAINS.length)),
      domains: E.DOMAINS.map(function (d) { return domains[d]; }),
      daewoon: dw, daewoonItems: items, chapters: chapters, child: child,
      blunt: lifeBlunt,
      yongEl: y.yong
    };
  }

  /* ---------- 직설 주의점 (냉정하게 짚는 약점·흉운·누수) ---------- */
  function buildBlunt(chart, analysis, t, lang, cp, today, thisYear, nextYear, life) {
    var B = t.blunt;
    if (!B) return null;
    var items = [];
    var labs = ['year', 'month', 'day', 'hour'];
    function pairName(a, b) { return t.labels.pillar[labs[a]] + '·' + t.labels.pillar[labs[b]]; }
    /* 1) 원국 부정 관계 — 충·형·원진·천간충 최대 2개 */
    var seen = {}; var nSeen = 0;
    for (var ti = 0; ti < NEG_RELS.length && nSeen < 2; ti++) {
      var tp = NEG_RELS[ti];
      for (var i = 0; i < cp.relations.length && nSeen < 2; i++) {
        var rl = cp.relations[i];
        if (rl.type !== tp || seen[tp]) continue;
        seen[tp] = 1; nSeen++;
        items.push({
          key: 'rel_' + tp, icon: '⚡', tag: B.tags.rel,
          title: pairName(rl.a, rl.b) + ' ' + B.relName[tp],
          body: fill(B.tpl.rel, { pair: pairName(rl.a, rl.b), rel: B.relName[tp], meaning: B.relMeaning[tp] })
        });
      }
    }
    /* 2) 용신 부족 / 기신 과다 / 기운 편중 */
    var ys = analysis.yongshin, pct = analysis.pct;
    var yongPct = pct[ys.yong], gisPct = pct[ys.gisin];
    var r1 = function (x) { return Math.round(x * 10) / 10; };
    if (yongPct <= 16) {
      items.push({ key: 'yongWeak', icon: '🪫', tag: B.tags.yong, title: elName(t, ys.yong) + ' ' + r1(yongPct) + '%',
        body: fill(B.tpl.yongWeak, { el: elName(t, ys.yong), pct: r1(yongPct) }) });
    }
    if (gisPct >= 24) {
      items.push({ key: 'gisStrong', icon: '🔥', tag: B.tags.gis, title: elName(t, ys.gisin) + ' ' + r1(gisPct) + '%',
        body: fill(B.tpl.gisStrong, { el: elName(t, ys.gisin), pct: r1(gisPct) }) });
    }
    var maxI = 0; for (var mi = 1; mi < 5; mi++) if (pct[mi] > pct[maxI]) maxI = mi;
    var hasGis = false; for (var q = 0; q < items.length; q++) if (items[q].key === 'gisStrong') hasGis = true;
    if (pct[maxI] >= 36 && !hasGis) {
      items.push({ key: 'excess', icon: '⚖️', tag: B.tags.excess, title: elName(t, maxI) + ' ' + r1(pct[maxI]) + '%',
        body: fill(B.tpl.excess, { el: elName(t, maxI), pct: r1(pct[maxI]), organ: t.elements[E.ELEM[maxI]].organ }) });
    }
    /* 3) 가장 흔들리는 대운 구간 */
    var worst = null;
    life.daewoonItems.forEach(function (it) { if (!worst || it.score < worst.score) worst = it; });
    if (worst) {
      items.push({ key: 'daewoonLow', icon: '📉', tag: B.tags.period, title: worst.startAgeR + '–' + worst.endAgeR + t.life.ageUnit + ' · ' + worst.gz + ' · ' + worst.score,
        body: fill(B.tpl.daewoonLow, { ageStart: worst.startAgeR, ageEnd: worst.endAgeR, gz: worst.gz, score: worst.score }) });
    }
    /* 4) 다음 해(2027)가 약한 해이면 */
    if (nextYear.overallScore < 52 || NEG_RELS.indexOf(nextYear.relKey) >= 0) {
      var yp = E.yearPillarOf(2027);
      var gisInYear = (E.GAN_ELEM[yp.stem] === ys.gisin) || (E.ZHI_ELEM[yp.branch] === ys.gisin);
      var elNote = gisInYear ? fill(B.tpl.yearGis, { el: elName(t, ys.gisin) }) : B.tpl.yearNorel;
      items.push({ key: 'yearLow', icon: '📅', tag: B.tags.year, title: '2027 ' + nextYear.pillarGz + ' · ' + nextYear.overallScore,
        body: fill(B.tpl.yearLow, { year: 2027, gz: nextYear.pillarGz, score: nextYear.overallScore, elNote: elNote }) });
    }
    /* 5) 가장 약한 분야 */
    var lowDom = null;
    life.domains.forEach(function (d) { if (!lowDom || d.score < lowDom.score) lowDom = d; });
    if (lowDom) {
      items.push({ key: 'lowDomain', icon: lowDom.icon, tag: B.tags.weak, title: lowDom.name + ' · ' + lowDom.score,
        body: fill(B.tpl.lowDomain, { domain: lowDom.name, score: lowDom.score, caution: t.caution[lowDom.key] }) });
    }
    return { title: B.title, sub: B.sub, items: items.slice(0, 6), consult: B.consult, boxTitle: B.boxTitle };
  }

  /* ---------- 3. 전체 리포트 ---------- */
  function buildReport(lang, input, optics) {
    var t = T(lang);
    if (!t) return { ok: false, error: 'no_lang' };
    optics = optics || {};
    var chart = E.computePillars({
      y: input.y, m: input.m, d: input.d, hour: input.timeUnknown ? null : input.hour, minute: input.timeUnknown ? 0 : (input.minute || 0),
      tz: (input.tz === undefined || input.tz === null) ? 9 : input.tz, calendar: input.calendar || 'solar', leap: !!input.leap
    });
    if (!chart.ok) return { ok: false, error: chart.error };
    var analysis = E.analyze(chart);
    var now = optics.now ? new Date(optics.now) : new Date();
    var interests = (input.interests || []).filter(function (x) { return E.DOMAINS.indexOf(x) >= 0; });
    var topDom = interests[0] || E.DOMAINS[0];
    var cp = buildChartPart(chart, analysis, t, lang);
    var today = buildToday(chart, analysis, t, lang, now, topDom);
    var thisYear = buildYear(chart, analysis, t, lang, 2026, topDom);
    var nextYear = buildYear(chart, analysis, t, lang, 2027, topDom);
    var life = buildLife(chart, analysis, t, lang, input.gender || 'male');
    var blunt = buildBlunt(chart, analysis, t, lang, cp, today, thisYear, nextYear, life);
    /* 관심 분야 우선 정렬 */
    function orderDomains(list) {
      var chosen = interests.slice(0, 3);
      return list.slice().sort(function (a, b) {
        var ia = chosen.indexOf(a.key), ib = chosen.indexOf(b.key);
        if (ia >= 0 && ib >= 0) return ia - ib;
        if (ia >= 0) return -1;
        if (ib >= 0) return 1;
        return E.DOMAINS.indexOf(a.key) - E.DOMAINS.indexOf(b.key);
      });
    }
    [today, thisYear, nextYear, life].forEach(function (p) { p.domains = orderDomains(p.domains); });
    /* 관련 링크 */
    var relSlugs = [];
    var addSlugs = function (dom) {
      RELATED[dom].forEach(function (s) {
        if (LIFESTYLE_SLUGS.indexOf(s) < 0) return;
        if (EXCLUSIVE_KO.indexOf(s) >= 0 && lang !== 'ko') return;
        if (relSlugs.indexOf(s) < 0) relSlugs.push(s);
      });
    };
    addSlugs(topDom);
    E.DOMAINS.forEach(addSlugs);
    relSlugs = relSlugs.slice(0, 5);
    /* de/fr/es: the store currently has product pages only in ko/en/ja/zh — link the English edition instead of a 404 */
    var SLANG = (lang === 'de' || lang === 'fr' || lang === 'es') ? 'en' : lang;
    var related = relSlugs.map(function (s) {
      return { slug: s, title: t.related.titles[s] || s, url: 'https://korenart.kr/store/p/' + SLANG + '/' + s + '.html' };
    });
    /* 제휴 파트너 (shared/partners.js — 승인된 파트너·실제 서비스만. 미승인 국가는 null) */
    var affiliate = (g.FORTUNE_PARTNERS && g.FORTUNE_PARTNERS[lang]) ? g.FORTUNE_PARTNERS[lang] : null;
    /* 대운 시작 나이 표시 */
    var starAge = chart.pillars[3] ? null : t.threeNote;
    var solarStr = fmtDate(chart.solar, t, lang);
    var lunarStr = chart.lunar ? (t.labels.lunarStr + ' ' + fmtDate({ y: chart.lunar.year, m: chart.lunar.month, d: chart.lunar.day }, t, lang) + (chart.lunar.leap ? ' ' + t.labels.leapTag : '')) : '';
    var hourLabel = chart.unknownTime ? t.labels.timeUnknownLabel : t.labels.hourText.replace('{sijin}', t.labels.sijinShort[chart.pillars[3].branch]).replace('{range}', t.labels.hourRanges[chart.pillars[3].branch]);
    return {
      ok: true, lang: lang, now: now.getTime(),
      input: input, interests: interests, topDomain: topDom,
      chart: chart, analysis: analysis, chartPart: cp,
      solarStr: solarStr, lunarStr: lunarStr, hourLabel: hourLabel,
      birthLine: solarStr + (lunarStr ? ' · ' + lunarStr : '') + ' · ' + hourLabel,
      today: today, thisYear: thisYear, nextYear: nextYear, life: life,
      periods: [today, thisYear, nextYear, life],
      blunt: blunt,
      related: related, affiliate: affiliate
    };
  }

  g.FortuneBuilder = { T: T, fill: fill, buildReport: buildReport, gzMain: gzMain, gzSub: gzSub, fmtDate: fmtDate, fmtMonthDay: fmtMonthDay, elName: elName, elShort: elShort };
})(typeof window !== 'undefined' ? window : globalThis);
