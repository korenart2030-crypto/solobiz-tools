/* =====================================================================
   FortuneDiagrams — 보고서용 SVG 도식 (원국 명식 도면 · 오행 레이더 ·
   대운 곡선 · 월별 막대 · 행운 나침반/시계 · 동서양 출생차트 휠)
   모든 좌표는 viewBox 기준 음수 없음. 폰트·겹침은 CSS/검증으로 확인.
   ===================================================================== */
(function (g) {
  'use strict';
  var EL = ['wood', 'fire', 'earth', 'metal', 'water'];
  var EL_FILL = { wood: 'var(--el-wood)', fire: 'var(--el-fire)', earth: 'var(--el-earth)', metal: 'var(--el-metal)', water: 'var(--el-water)' };
  var EL_TXT = { wood: '#FFFFFF', fire: '#FFFFFF', earth: '#2A1E05', metal: '#FFFFFF', water: '#FFFFFF' };
  function r1(n) { return Math.round(n * 10) / 10; }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function polar(cx, cy, r, deg) { var rad = (deg - 90) * Math.PI / 180; return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)]; }

  /* ---------- 1. 사주 원국 명식 도면 ---------- */
  function chartBoard(cp, t, lang) {
    var W = 360, cols = [];
    var xs = [46, 134, 222, 310];
    var out = [];
    out.push('<svg class="svg-board" viewBox="0 0 ' + W + ' 248" role="img" aria-label="' + esc(t.sections.chartTitle) + '" xmlns="http://www.w3.org/2000/svg">');
    for (var i = 0; i < 4; i++) {
      var p = cp.pillars[i], cx = xs[i], left = cx - 42, w = 84;
      var isDay = (i === 2);
      if (p.unknown) {
        out.push('<rect x="' + left + '" y="4" width="' + w + '" height="240" rx="12" fill="var(--soft)" stroke="var(--line2)" stroke-width="1.2" stroke-dasharray="5 4"/>');
        out.push('<text x="' + cx + '" y="24" text-anchor="middle" class="sb-pillar">' + esc(p.label) + '</text>');
        out.push('<text x="' + cx + '" y="40" text-anchor="middle" class="sb-mean">' + esc(p.meaning) + '</text>');
        /* 자물쇠 */
        out.push('<rect x="' + (cx - 15) + '" y="96" width="30" height="24" rx="5" fill="var(--line2)"/>');
        out.push('<path d="M ' + (cx - 8) + ' 96 v -7 a 8 8 0 0 1 16 0 v 7" fill="none" stroke="var(--line2)" stroke-width="4"/>');
        out.push('<circle cx="' + cx + '" cy="107" r="3" fill="var(--panel)"/><rect x="' + (cx - 1.5) + '" y="108" width="3" height="7" fill="var(--panel)"/>');
        out.push('<text x="' + cx + '" y="146" text-anchor="middle" class="sb-lock">' + esc(p.title) + '</text>');
        out.push('<text x="' + cx + '" y="162" text-anchor="middle" class="sb-lock2">' + esc(p.sub) + '</text>');
        out.push('<text x="' + cx + '" y="220" text-anchor="middle" class="sb-plus">＋</text>');
        continue;
      }
      out.push('<rect x="' + left + '" y="4" width="' + w + '" height="240" rx="12" fill="var(--panel)" stroke="' + (isDay ? 'var(--gold2)' : 'var(--line)') + '" stroke-width="' + (isDay ? 2 : 1.2) + '"/>');
      out.push('<text x="' + cx + '" y="22" text-anchor="middle" class="sb-pillar">' + esc(p.label) + '</text>');
      out.push('<text x="' + cx + '" y="37" text-anchor="middle" class="sb-mean">' + esc(p.meaning) + '</text>');
      if (isDay) out.push('<rect x="' + (cx - 21) + '" y="44" width="42" height="14" rx="7" fill="var(--gold2)"/><text x="' + cx + '" y="54.5" text-anchor="middle" class="sb-me">' + esc(t.labels.daymaster) + '</text>');
      /* 천간 */
      var se = EL[p.stemElem], be = EL[p.branchElem];
      out.push('<rect x="' + (cx - 27) + '" y="62" width="54" height="50" rx="10" fill="' + EL_FILL[se] + '"/>');
      out.push('<text x="' + cx + '" y="89" text-anchor="middle" class="sb-char" fill="' + EL_TXT[se] + '">' + esc(p.hanja.charAt(0)) + '</text>');
      out.push('<text x="' + cx + '" y="104" text-anchor="middle" class="sb-el" fill="' + EL_TXT[se] + '">' + esc(p.stemElemName) + '</text>');
      out.push('<text x="' + cx + '" y="126" text-anchor="middle" class="sb-god">' + esc(p.stemGodName) + '</text>');
      /* 지지 */
      out.push('<rect x="' + (cx - 27) + '" y="134" width="54" height="50" rx="10" fill="' + EL_FILL[be] + '"/>');
      out.push('<text x="' + cx + '" y="161" text-anchor="middle" class="sb-char" fill="' + EL_TXT[be] + '">' + esc(p.hanja.charAt(1)) + '</text>');
      out.push('<text x="' + cx + '" y="176" text-anchor="middle" class="sb-el" fill="' + EL_TXT[be] + '">' + esc(p.branchElemName) + '</text>');
      out.push('<text x="' + cx + '" y="199" text-anchor="middle" class="sb-god">' + esc(p.branchGodName) + '</text>');
      out.push('<text x="' + cx + '" y="214" text-anchor="middle" class="sb-stage">' + esc(p.stageName) + '</text>');
      out.push('<text x="' + cx + '" y="232" text-anchor="middle" class="sb-hidden">' + esc(p.hidden.map(function (h) { return h.name; }).join(' ')) + '</text>');
    }
    out.push('</svg>');
    return out.join('');
  }

  /* ---------- 2. 오행 균형 오각형 레이더 ---------- */
  function radar(elements, t, lang) {
    var cx = 170, cy = 152, R = 98;
    var out = [];
    out.push('<svg class="svg-radar" viewBox="0 0 340 320" role="img" aria-label="' + esc(t.sections.elemTitle) + '" xmlns="http://www.w3.org/2000/svg">');
    var ring;
    for (ring = 1; ring <= 4; ring++) {
      var pts = [];
      for (var i = 0; i < 5; i++) { var a = -90 + i * 72, p = polar(cx, cy, R * ring / 4, a); pts.push(r1(p[0]) + ',' + r1(p[1])); }
      out.push('<polygon points="' + pts.join(' ') + '" fill="none" stroke="var(--line)" stroke-width="1"/>');
    }
    for (var i2 = 0; i2 < 5; i2++) {
      var ax = polar(cx, cy, R, i2 * 72);
      out.push('<line x1="' + cx + '" y1="' + cy + '" x2="' + r1(ax[0]) + '" y2="' + r1(ax[1]) + '" stroke="var(--line2)" stroke-width="1"/>');
    }
    /* 데이터 다각형 */
    var dp = [];
    for (var k = 0; k < 5; k++) {
      var ang = k * 72, rr = R * Math.max(2, elements.pct[k]) / 100;
      var pt = polar(cx, cy, rr, ang); dp.push(r1(pt[0]) + ',' + r1(pt[1]));
    }
    out.push('<polygon points="' + dp.join(' ') + '" fill="var(--emerald)" fill-opacity="0.22" stroke="var(--emerald)" stroke-width="2.4" stroke-linejoin="round"/>');
    /* 축별 라벨 + 값 + 용신 강조 (0=목 위, 시계방향: 화→토→금→수) */
    var anchors = ['middle', 'start', 'middle', 'middle', 'end'];
    var lowerAng = [0, 0, 1, 1, 0];
    for (var j = 0; j < 5; j++) {
      var angj = j * 72, lp = polar(cx, cy, R + 26, angj);
      var isY = (j === elements.yongIdx);
      var vp = polar(cx, cy, R * Math.max(2, elements.pct[j]) / 100, angj);
      out.push('<circle cx="' + r1(vp[0]) + '" cy="' + r1(vp[1]) + '" r="' + (isY ? 6.5 : 4.2) + '" fill="' + EL_FILL[EL[j]] + '"' + (isY ? ' stroke="var(--gold)" stroke-width="2.5"' : '') + '/>');
      var ty = lowerAng[j] ? lp[1] + 12 : lp[1] - 4;
      out.push('<text x="' + r1(lp[0]) + '" y="' + r1(ty) + '" text-anchor="' + anchors[j] + '" class="rd-name' + (isY ? ' is-yong' : '') + '">' + esc(elements.shorts[j]) + '</text>');
      out.push('<text x="' + r1(lp[0]) + '" y="' + r1(ty + 15) + '" text-anchor="' + anchors[j] + '" class="rd-val">' + elements.pct[j] + '%</text>');
      if (isY) out.push('<text x="' + r1(lp[0]) + '" y="' + r1(lowerAng[j] ? ty + 30 : ty - 15) + '" text-anchor="' + anchors[j] + '" class="rd-yong">◆ ' + esc(t.yong.title) + '</text>');
    }
    out.push('</svg>');
    return out.join('');
  }

  /* ---------- 3. 10년 대운 흐름 곡선 ---------- */
  function daewoon(life, t, lang) {
    var W = 360, H = 216, L = 16, Rr = 344, top = 26, bot = 170;
    var items = life.daewoonItems || [];
    var n = items.length || 1;
    var out = [];
    var xOf = function (i) { return L + (i + 0.5) / n * (Rr - L); };
    var yOf = function (sc) { return bot - (Math.max(20, Math.min(100, sc)) - 20) / 80 * (bot - top); };
    out.push('<svg class="svg-dae" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(t.sections.daewoonTitle) + '" xmlns="http://www.w3.org/2000/svg">');
    /* 그리드 */
    [40, 60, 80].forEach(function (v) {
      var y = r1(yOf(v));
      out.push('<line x1="' + L + '" y1="' + y + '" x2="' + Rr + '" y2="' + y + '" stroke="var(--line)" stroke-width="1" stroke-dasharray="3 4"/>');
      out.push('<text x="' + (Rr - 2) + '" y="' + r1(y - 3) + '" text-anchor="end" class="dw-grid">' + v + '</text>');
    });
    /* 영역 + 선 */
    var pts = items.map(function (it, i) { return [r1(xOf(i)), r1(yOf(it.score))]; });
    var area = 'M ' + pts[0][0] + ' ' + bot + ' L ' + pts.map(function (p) { return p[0] + ' ' + p[1]; }).join(' L ') + ' L ' + pts[pts.length - 1][0] + ' ' + bot + ' Z';
    out.push('<path d="' + area + '" fill="var(--emerald)" fill-opacity="0.14"/>');
    out.push('<polyline points="' + pts.map(function (p) { return p[0] + ',' + p[1]; }).join(' ') + '" fill="none" stroke="var(--navy)" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>');
    items.forEach(function (it, i) {
      var x = r1(xOf(i)), y = r1(yOf(it.score));
      var fill = EL_FILL[EL[it.branchElem]];
      out.push('<circle cx="' + x + '" cy="' + y + '" r="' + (it.mark === 'peak' ? 6 : 4.4) + '" fill="' + fill + '" stroke="var(--panel)" stroke-width="1.8"/>');
      if (it.mark === 'peak') out.push('<text x="' + x + '" y="' + r1(y - 11) + '" text-anchor="middle" class="dw-mark dw-peak">▲ ' + esc(t.life.peak) + '</text>');
      if (it.mark === 'caution') out.push('<text x="' + x + '" y="' + r1(Math.min(bot - 4, y + 20)) + '" text-anchor="middle" class="dw-mark dw-care">▼ ' + esc(t.life.caution) + '</text>');
      if (it.mark === 'turn') out.push('<text x="' + x + '" y="' + r1(Math.min(bot - 4, y + 20)) + '" text-anchor="middle" class="dw-mark dw-turn">◆ ' + esc(t.life.turn) + '</text>');
      out.push('<text x="' + x + '" y="186" text-anchor="middle" class="dw-age">' + it.startAgeR + t.life.ageUnit + '</text>');
      out.push('<text x="' + x + '" y="199" text-anchor="middle" class="dw-year">' + it.startYear + '</text>');
      out.push('<text x="' + x + '" y="212" text-anchor="middle" class="dw-gz">' + esc(lang === 'en' ? it.hanja : it.gz) + ' ' + it.score + '</text>');
    });
    out.push('</svg>');
    return out.join('');
  }

  /* ---------- 4. 연간 월별 기운 막대 ---------- */
  function monthly(period, t, lang) {
    var W = 360, H = 136, top = 16, bot = 100;
    var months = period.months || [];
    var n = months.length || 1;
    var out = [];
    var bw = Math.min(20, (W - 24) / n - 8);
    out.push('<svg class="svg-month" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(t.sections.monthsTitle.replace('{year}', period.year)) + '" xmlns="http://www.w3.org/2000/svg">');
    months.forEach(function (m, i) {
      var cx = 14 + (i + 0.5) / n * (W - 28);
      var h = Math.max(2, (Math.max(20, m.score) - 20) / 80 * (bot - top));
      var y = bot - h;
      var fill = m.isBest ? 'var(--gold2)' : (m.isCare ? 'var(--warn-soft)' : 'var(--emerald-soft)');
      if (m.calMonth === 12) fill = m.isBest ? 'var(--gold2)' : (m.isCare ? 'var(--warn-soft)' : 'var(--navy-soft)');
      out.push('<rect x="' + r1(cx - bw / 2) + '" y="' + r1(y) + '" width="' + r1(bw) + '" height="' + r1(h) + '" rx="4" fill="' + fill + '"' + (m.isBest ? ' stroke="var(--gold)" stroke-width="1.4"' : '') + '/>');
      out.push('<text x="' + r1(cx) + '" y="' + r1(y - 4) + '" text-anchor="middle" class="mo-score">' + m.score + '</text>');
      out.push('<text x="' + r1(cx) + '" y="' + (bot + 15) + '" text-anchor="middle" class="mo-m">' + m.calMonth + '</text>');
    });
    out.push('</svg>');
    return out.join('');
  }

  /* ---------- 5. 행운 나침반 ---------- */
  function compass(elIdx, t, lang) {
    var cx = 110, cy = 112, R = 78;
    var ang = [90, 180, 225, 270, 0][elIdx];
    var e = t.elements[EL[elIdx]];
    var out = [];
    out.push('<svg class="svg-compass" viewBox="0 0 220 230" role="img" aria-label="' + esc(t.sections.compassTitle) + '" xmlns="http://www.w3.org/2000/svg">');
    out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" fill="var(--soft)" stroke="var(--line2)" stroke-width="1.4"/>');
    out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + (R - 14) + '" fill="none" stroke="var(--line)" stroke-width="1" stroke-dasharray="3 3"/>');
    var i;
    for (i = 0; i < 8; i++) {
      var a = i * 45, p1 = polar(cx, cy, R, a), p2 = polar(cx, cy, R - (i % 2 === 0 ? 12 : 7), a);
      out.push('<line x1="' + r1(p1[0]) + '" y1="' + r1(p1[1]) + '" x2="' + r1(p2[0]) + '" y2="' + r1(p2[1]) + '" stroke="var(--line2)" stroke-width="1.2"/>');
    }
    var dirs = (t.labels && t.labels.compassDirs) ? t.labels.compassDirs : (lang === 'ko' ? ['북', '북동', '동', '남동', '남', '남서', '서', '북서'] : lang === 'ja' ? ['北', '北東', '東', '南東', '南', '南西', '西', '北西'] : lang === 'zh' ? ['北', '東北', '東', '東南', '南', '西南', '西', '西北'] : ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']);
    for (i = 0; i < 8; i++) {
      var lp = polar(cx, cy, R - 20, i * 45);
      out.push('<text x="' + r1(lp[0]) + '" y="' + r1(lp[1] + 3.5) + '" text-anchor="middle" class="cp-dir' + (i * 45 === ang ? ' is-on' : '') + '">' + dirs[i] + '</text>');
    }
    /* 바늘 */
    out.push('<g transform="rotate(' + ang + ' ' + cx + ' ' + cy + ')">');
    out.push('<polygon points="' + cx + ',' + (cy - 54) + ' ' + (cx - 7) + ',' + (cy + 6) + ' ' + cx + ',' + (cy - 2) + ' ' + (cx + 7) + ',' + (cy + 6) + '" fill="var(--gold)"/>');
    out.push('<circle cx="' + cx + '" cy="' + cy + '" r="7" fill="var(--navy)" stroke="var(--gold2)" stroke-width="2"/>');
    out.push('</g>');
    out.push('<text x="' + cx + '" y="' + (cy + R + 26) + '" text-anchor="middle" class="cp-label">' + esc(t.lucky.direction) + ': ' + esc(e.dir) + '</text>');
    out.push('</svg>');
    return out.join('');
  }

  /* ---------- 6. 행운 시계 (12시진) ---------- */
  function clock(today, t, lang) {
    var cx = 120, cy = 122, r1v = 56, r2v = 92;
    var out = [];
    out.push('<svg class="svg-clock" viewBox="0 0 240 244" role="img" aria-label="' + esc(t.sections.luckyHoursTitle) + '" xmlns="http://www.w3.org/2000/svg">');
    for (var b = 0; b < 12; b++) {
      var h = today.hours[b];
      var a0 = b * 30 - 13, a1 = b * 30 + 13;
      var q1 = polar(cx, cy, r2v, a0), q2 = polar(cx, cy, r2v, a1), q3 = polar(cx, cy, r1v, a1), q4 = polar(cx, cy, r1v, a0);
      var d = 'M ' + r1(q1[0]) + ' ' + r1(q1[1]) + ' A ' + r2v + ' ' + r2v + ' 0 0 1 ' + r1(q2[0]) + ' ' + r1(q2[1]) + ' L ' + r1(q3[0]) + ' ' + r1(q3[1]) + ' A ' + r1v + ' ' + r1v + ' 0 0 0 ' + r1(q4[0]) + ' ' + r1(q4[1]) + ' Z';
      var fill = h.isTop ? 'var(--gold2)' : (h.isLow ? 'var(--warn-soft)' : 'var(--soft)');
      out.push('<path d="' + d + '" fill="' + fill + '" stroke="var(--line2)" stroke-width="0.8"/>');
      var lp = polar(cx, cy, (r1v + r2v) / 2, b * 30);
      out.push('<text x="' + r1(lp[0]) + '" y="' + r1(lp[1] + 4.5) + '" text-anchor="middle" class="ck-b' + (h.isTop ? ' is-top' : (h.isLow ? ' is-low' : '')) + '">' + t.labels.sijinShort[b] + '</text>');
    }
    out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + (r1v - 12) + '" fill="var(--panel)" stroke="var(--line)"/>');
    out.push('<text x="' + cx + '" y="' + (cy - 6) + '" text-anchor="middle" class="ck-cap">' + esc(t.lucky.luckyHours) + '</text>');
    out.push('<text x="' + cx + '" y="' + (cy + 16) + '" text-anchor="middle" class="ck-top">' + esc(today.topHours.map(function (h) { return h.label; }).join(' · ')) + '</text>');
    out.push('</svg>');
    return out.join('');
  }

  /* ---------- 7. 동서양 출생차트 휠 ---------- */
  function wheel(cp, t, lang) {
    var cx = 160, cy = 160, ri = 60, ro = 140;
    var glyphs = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓'];
    var zEl = ['fire', 'earth', 'air', 'water', 'fire', 'earth', 'air', 'water', 'fire', 'earth', 'air', 'water'];
    var zColor = { fire: 'var(--el-fire)', earth: 'var(--el-earth)', air: 'var(--el-metal)', water: 'var(--el-water)' };
    var zi = cp.zodiac.idx;
    var out = [];
    out.push('<svg class="svg-wheel" viewBox="0 0 320 320" role="img" aria-label="' + esc(t.sections.wheelTitle) + '" xmlns="http://www.w3.org/2000/svg">');
    out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + (ro + 6) + '" fill="var(--soft)" stroke="var(--line)"/>');
    for (var i = 0; i < 12; i++) {
      var a0 = i * 30 - 90, a1 = a0 + 30;
      var p1 = polar(cx, cy, ro, a0), p2 = polar(cx, cy, ro, a1), p3 = polar(cx, cy, ri, a1), p4 = polar(cx, cy, ri, a0);
      var d = 'M ' + r1(p1[0]) + ' ' + r1(p1[1]) + ' A ' + ro + ' ' + ro + ' 0 0 1 ' + r1(p2[0]) + ' ' + r1(p2[1]) + ' L ' + r1(p3[0]) + ' ' + r1(p3[1]) + ' A ' + ri + ' ' + ri + ' 0 0 0 ' + r1(p4[0]) + ' ' + r1(p4[1]) + ' Z';
      out.push('<path d="' + d + '" fill="' + (i === zi ? 'var(--gold2)' : 'var(--panel)') + '" fill-opacity="' + (i === zi ? '0.55' : '0.7') + '" stroke="var(--line2)" stroke-width="1"/>');
      /* 바깥 띠: 별자리 원소 색 */
      var o1 = polar(cx, cy, ro + 6, a0), o2 = polar(cx, cy, ro + 6, a1);
      out.push('<path d="M ' + r1(o1[0]) + ' ' + r1(o1[1]) + ' A ' + (ro + 6) + ' ' + (ro + 6) + ' 0 0 1 ' + r1(o2[0]) + ' ' + r1(o2[1]) + '" fill="none" stroke="' + zColor[zEl[i]] + '" stroke-width="4.5" stroke-linecap="butt"/>');
      var gp = polar(cx, cy, (ri + ro) / 2, a0 + 15);
      out.push('<text x="' + r1(gp[0]) + '" y="' + r1(gp[1] + 6) + '" text-anchor="middle" class="wh-glyph' + (i === zi ? ' is-on' : '') + '">' + glyphs[i] + '</text>');
    }
    out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + ri + '" fill="var(--panel)" stroke="var(--gold2)" stroke-width="1.6"/>');
    out.push('<text x="' + cx + '" y="' + (cy - 34) + '" text-anchor="middle" class="wh-hubcap">' + esc(t.wheel.center) + '</text>');
    /* 사주 기둥 4개 */
    var labels = ['year', 'month', 'day', 'hour'];
    for (var k = 0; k < 4; k++) {
      var p = cp.pillars[k], bx = cx - 36 + k * 24, by = cy + 4;
      if (p.unknown) {
        out.push('<circle cx="' + bx + '" cy="' + by + '" r="10.5" fill="var(--soft)" stroke="var(--line2)" stroke-dasharray="3 2"/>');
        out.push('<text x="' + bx + '" y="' + (by + 3.5) + '" text-anchor="middle" class="wh-p">?</text>');
      } else {
        var el = EL[p.stemElem];
        out.push('<circle cx="' + bx + '" cy="' + by + '" r="10.5" fill="' + EL_FILL[el] + '"/>');
        out.push('<text x="' + bx + '" y="' + (by + 4) + '" text-anchor="middle" class="wh-p" fill="' + EL_TXT[el] + '">' + esc(p.hanja.charAt(0)) + '</text>');
        var el2 = EL[p.branchElem];
        out.push('<circle cx="' + bx + '" cy="' + (by + 23) + '" r="10.5" fill="' + EL_FILL[el2] + '"/>');
        out.push('<text x="' + bx + '" y="' + (by + 27) + '" text-anchor="middle" class="wh-p" fill="' + EL_TXT[el2] + '">' + esc(p.hanja.charAt(1)) + '</text>');
      }
      out.push('<text x="' + bx + '" y="' + (by - 15) + '" text-anchor="middle" class="wh-lab">' + esc(t.labels.pillarShort[labels[k]]) + '</text>');
    }
    out.push('<text x="' + cx + '" y="' + (cy + 52) + '" text-anchor="middle" class="wh-sun">' + esc(cp.zodiac.name) + '</text>');
    out.push('</svg>');
    return out.join('');
  }

  g.FortuneDiagrams = { chartBoard: chartBoard, radar: radar, daewoon: daewoon, monthly: monthly, compass: compass, clock: clock, wheel: wheel };
})(typeof window !== 'undefined' ? window : globalThis);
