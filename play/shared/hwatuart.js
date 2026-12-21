/* GAMEOK v7 — 정통 한국 화투·일본 하나후다 48장 공용 고해상도 SVG 렌더러 v2 (2026-12-21 전면 고도화)
   · 한국 화투(mode 'ko')와 일본 하나후다(mode 'ja')의 전통 구도·색감을 자체 벡터로 재현(저작권 0%).
   · 두꺼운 검정 프레임 + 꽉 찬 원색 배경 + 굵은 먹선의 정통 화투 도안(여백 최소).
   · 1월 송학(광·홍단·피) … 12월 비(광·열끗·비띠·쌍피) / 일본 11월 柳, 12월 桐.
   · 사용: KP.hwatuArt.svg(card, { mode:'ko'|'ja', lang:'ko'|'ja' })  card = {m:1..12, kind:'gwang'|'yeol'|'ttang'|'pi'|'doublepi'|'tane'|'tanzaku'|'kasu', tc, tk, variant, id} */
(function () {
  'use strict';
  var KP = window.KP = window.KP || {};
  var A = KP.hwatuArt = KP.hwatuArt || {};

  var W = 120, H = 180, UID = 0;
  var INK = '#111111';
  var RED = '#D51E1A';
  var DRED = '#8E1010';
  var CREAM = '#FBF2DB';
  var GOLD = '#F2B324';
  var LGOLD = '#FFD860';
  var SERIF = "'Noto Serif CJK KR','Noto Serif KR','Hiragino Mincho ProN',Batang,serif";

  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function c(x, y, r, fill, extra) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '"' + (extra || '') + '/>'; }
  function e(x, y, rx, ry, fill, extra) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + fill + '"' + (extra || '') + '/>'; }
  function p(d, fill, extra) { return '<path d="' + d + '" fill="' + fill + '"' + (extra || '') + '/>'; }
  function l(x1, y1, x2, y2, stroke, w, extra) { return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + stroke + '" stroke-width="' + w + '" stroke-linecap="round"' + (extra || '') + '/>'; }
  function oline(d, stroke, w, extra) { return '<path d="' + d + '" fill="none" stroke="' + stroke + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' + (extra || '') + '/>'; }
  function out(w) { return ' stroke="' + INK + '" stroke-width="' + (w || 2.3) + '" stroke-linejoin="round" stroke-linecap="round"'; }
  function text(x, y, str, size, fill, extra) {
    return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="' + size + '" font-weight="900" fill="' + fill + '" style="font-family:' + SERIF + '"' + (extra || '') + '>' + esc(str) + '</text>';
  }
  function bg(col) { return '<rect x="0" y="0" width="120" height="180" fill="' + col + '"/>'; }
  function branch(d, w, col) { return oline(d, INK, w + 3.8) + oline(d, col || '#3B2412', w); }
  function grassTicks(col) {
    var g = '<g stroke="' + (col || '#1B5A33') + '" stroke-width="2" stroke-linecap="round">';
    [[14, 171], [22, 173], [30, 171], [84, 173], [92, 171], [102, 173]].forEach(function (q) {
      g += '<line x1="' + q[0] + '" y1="' + q[1] + '" x2="' + (q[0] - 3) + '" y2="' + (q[1] - 8) + '"/><line x1="' + q[0] + '" y1="' + q[1] + '" x2="' + (q[0] + 3) + '" y2="' + (q[1] - 7) + '"/>';
    });
    return g + '</g>';
  }

  /* ============================================================
     도안 헬퍼 (굵은 먹선 + 원색)
     ============================================================ */
  function sun(x, y, r) {
    return c(x, y, r + 5, '#FBE0AE') + c(x, y, r, '#E6231B', out(2.6)) + c(x - r * 0.28, y - r * 0.28, r * 0.26, 'rgba(255,255,255,.22)');
  }
  function moon(x, y, r) {
    return c(x, y, r + 7, 'rgba(255,224,130,.42)') + c(x, y, r + 3, '#FFE9A6') + c(x, y, r, '#FFF8DC', out(2.6)) +
      c(x - r * 0.3, y - r * 0.3, r * 0.24, 'rgba(255,255,255,.5)') +
      c(x + r * 0.3, y + r * 0.14, r * 0.2, 'rgba(190,150,60,.24)') + c(x - r * 0.06, y + r * 0.34, r * 0.14, 'rgba(190,150,60,.2)');
  }
  function cloud(x, y, s, col) {
    return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')" opacity=".6">' +
      e(0, 0, 26, 7.5, col || '#E6C574') + e(-14, 5, 16, 5, col || '#E6C574') + e(16, 5, 18, 5, col || '#E6C574') + '</g>';
  }
  /* 소나무 잎 뭉치 (가시 돋친 원색 뭉치) */
  function pineTuft(x, y, s, rot) {
    var g = '<g transform="translate(' + x + ',' + y + ') rotate(' + (rot || 0) + ') scale(' + s + ')">';
    g += p('M0,11 L-7,3 L-21,8 L-16,-3 L-29,-7 L-17,-14 L-23,-25 L-9,-19 L-5,-31 L4,-21 L12,-29 L13,-17 L26,-17 L17,-6 L27,2 L13,4 L8,12 Z', '#0F4F2B', out(2.3));
    g += '<g stroke="#44A45E" stroke-width="1.6" stroke-linecap="round"><line x1="0" y1="0" x2="-18" y2="-1"/><line x1="0" y1="0" x2="-10" y2="-15"/><line x1="0" y1="0" x2="0" y2="-19"/><line x1="0" y1="0" x2="12" y2="-14"/><line x1="0" y1="0" x2="18" y2="-1"/><line x1="0" y1="0" x2="7" y2="8"/><line x1="0" y1="0" x2="-9" y2="7"/></g>';
    g += c(0, 0, 4.2, '#1E7A40', out(1.4));
    g += '</g>';
    return g;
  }
  function crane(x, y, s, flip) {
    var g = '<g transform="translate(' + x + ',' + y + ') scale(' + (flip ? -s : s) + ',' + s + ')">';
    g += oline('M-4,16 L-8,44', INK, 3.6) + oline('M6,16 L8,44', INK, 3.6);
    g += oline('M-14,45 L-2,45', INK, 3.0) + oline('M2,45 L14,45', INK, 3.0);
    g += p('M-16,4 Q-34,4 -44,16 Q-28,16 -10,10 Z', '#1A1A1A', out(2.2));
    g += p('M-24,4 Q-22,-10 -6,-12 Q14,-14 22,0 Q16,14 -2,16 Q-18,16 -24,4 Z', '#FFFDF2', out(2.4));
    g += p('M-14,-6 Q6,-14 20,-4 Q6,2 -14,2 Z', '#FFFDF2', out(2.0));
    g += p('M-18,0 Q-2,-4 10,4 Q-4,8 -18,6 Z', '#1A1A1A', out(1.6));
    g += '<g stroke="#111" stroke-width="1.2"><line x1="-10" y1="-4" x2="8" y2="-4"/><line x1="-8" y1="0" x2="6" y2="0"/></g>';
    g += oline('M16,2 Q30,-6 28,-24', INK, 9.4) + oline('M16,2 Q30,-6 28,-24', '#FFFDF2', 6.4);
    g += c(28, -28, 7.4, '#FFFDF2', out(2.2));
    g += p('M26,-34 Q30,-41 35,-34 Q31,-31 26,-34 Z', '#E02A22', out(1.3));
    g += c(30, -29, 1.5, INK);
    g += p('M35,-28 L47,-25 L35,-22 Z', '#E8A020', out(1.6));
    g += oline('M31,-25 Q34,-20 31,-17', INK, 3.0);
    g += '</g>';
    return g;
  }
  function plumFlower(x, y, r, rot, c1, c2) {
    var g = '<g transform="translate(' + x + ',' + y + ') rotate(' + (rot || 0) + ')">';
    for (var i = 0; i < 5; i++) {
      var a = (i * 72 - 90) * Math.PI / 180;
      var px = Math.cos(a) * r * 0.58, py = Math.sin(a) * r * 0.58;
      g += '<g transform="translate(' + px.toFixed(1) + ',' + py.toFixed(1) + ') rotate(' + (i * 72) + ')">' +
        e(0, -r * 0.24, r * 0.42, r * 0.5, i % 2 ? c1 : c2, out(1.9)) + '</g>';
    }
    g += c(0, 0, r * 0.26, '#FFD24A', out(1.4));
    g += '<g stroke="#7A1F1F" stroke-width="1" stroke-linecap="round"><line x1="0" y1="0" x2="' + (-r * 0.34) + '" y2="' + (-r * 0.34) + '"/><line x1="0" y1="0" x2="' + (r * 0.34) + '" y2="' + (-r * 0.34) + '"/><line x1="0" y1="0" x2="0" y2="' + (r * 0.42) + '"/></g>';
    g += '</g>';
    return g;
  }
  function warbler(x, y, s, flip) {
    var g = '<g transform="translate(' + x + ',' + y + ') scale(' + (flip ? -s : s) + ',' + s + ')">';
    g += p('M-20,2 Q-36,4 -42,12 Q-28,12 -16,8 Z', '#4F5A1E', out(2.0));
    g += oline('M-2,10 L-4,20', INK, 2.4) + oline('M6,10 L8,20', INK, 2.4);
    g += p('M-22,4 Q-20,-12 -2,-14 Q18,-16 26,-2 Q22,12 2,14 Q-14,16 -22,4 Z', '#99A83E', out(2.4));
    g += p('M-18,6 Q-8,-2 8,0 Q16,4 18,12 Q0,16 -18,6 Z', '#F7EBC0', out(1.5));
    g += p('M-12,-8 Q6,-12 16,0 Q2,2 -12,2 Z', '#5C6822', out(2.0));
    g += '<g stroke="#A8B84A" stroke-width="1.1"><line x1="-8" y1="-4" x2="10" y2="-4"/></g>';
    g += c(22, -8, 8.4, '#A8B545', out(2.2));
    g += p('M14,-4 Q22,2 30,-4 Q24,10 14,4 Z', '#F2D441', out(1.2));
    g += oline('M15,-12 L30,-8', INK, 2.6);
    g += c(25, -9, 1.8, INK) + c(25.6, -9.6, 0.6, '#FFFFFF');
    g += p('M30,-8 L40,-5 L30,-2 Z', '#3A3A3A', out(1.6));
    g += '</g>';
    return g;
  }
  function sakuraFlower(x, y, r, rot) {
    var g = '<g transform="translate(' + x + ',' + y + ') rotate(' + (rot || 0) + ')">';
    for (var i = 0; i < 5; i++) {
      g += '<g transform="rotate(' + (i * 72) + ')">' +
        p('M0,-' + (r * 0.2) + ' C-' + (r * 0.62) + ',-' + (r * 0.34) + ' -' + (r * 0.56) + ',-' + r + ' 0,-' + r + ' C' + (r * 0.56) + ',-' + r + ' ' + (r * 0.62) + ',-' + (r * 0.34) + ' 0,-' + (r * 0.2) + ' Z',
          i % 2 ? '#F06A9A' : '#FA8FB4', out(1.8)) +
        p('M-' + (r * 0.13) + ',-' + (r * 0.99) + ' L0,-' + (r * 0.66) + ' L' + (r * 0.13) + ',-' + (r * 0.99) + ' Z', '#D2336C', '') +
        '</g>';
    }
    g += c(0, 0, r * 0.22, '#FFE06A', out(1.4));
    for (var j = 0; j < 5; j++) { var a = j * 72 * Math.PI / 180; g += c((Math.cos(a) * r * 0.34).toFixed(1), (Math.sin(a) * r * 0.34).toFixed(1), (r * 0.07).toFixed(1), '#D2336C'); }
    g += '</g>';
    return g;
  }
  function wisteriaCluster(x, y, s) {
    var rows = [[0, 0, 18, 8.5], [-5, 12, 16, 7.5], [4, 23, 14, 7], [-3, 34, 12, 6], [2, 44, 10, 5.5], [-1, 54, 8, 4.5], [1, 63, 5.5, 3.5]];
    var cols = ['#2B1650', '#5A3596', '#3A2068', '#6B44AE', '#4A2A84', '#7B54BE', '#5A3596'];
    var g = '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')">';
    rows.forEach(function (r, i) {
      var rx = r[2], ry = r[3];
      var d = 'M0,' + (-ry) + ' Q' + rx + ',' + (-ry * 0.2) + ' ' + rx + ',' + (ry * 0.35) + ' Q' + (rx * 0.55) + ',' + (ry * 0.95) + ' 0,' + (ry * 1.25) + ' Q' + (-rx * 0.55) + ',' + (ry * 0.95) + ' ' + (-rx) + ',' + (ry * 0.35) + ' Q' + (-rx) + ',' + (-ry * 0.2) + ' 0,' + (-ry) + ' Z';
      g += '<g transform="translate(' + r[0] + ',' + r[1] + ')">' + p(d, cols[i], out(2.0)) +
        '<ellipse cx="' + (-rx * 0.28) + '" cy="' + (-ry * 0.3) + '" rx="' + (rx * 0.28) + '" ry="' + (ry * 0.3) + '" fill="rgba(255,255,255,.22)"/></g>';
    });
    g += '</g>';
    return g;
  }
  function cuckoo(x, y, s, flip) {
    var g = '<g transform="translate(' + x + ',' + y + ') scale(' + (flip ? -s : s) + ',' + s + ')">';
    g += p('M-14,8 Q-30,20 -40,40 Q-24,32 -8,14 Z', '#4A4438', out(2.2));
    g += p('M-22,4 Q-20,-14 0,-14 Q20,-12 24,4 Q16,16 -2,16 Q-16,16 -22,4 Z', '#6E6454', out(2.4));
    g += p('M-14,6 Q-2,14 14,8 Q8,16 -4,16 Q-12,14 -14,6 Z', '#EADFC4', out(1.5));
    g += '<g stroke="#4A4438" stroke-width="1.4"><line x1="-8" y1="8" x2="-6" y2="15"/><line x1="0" y1="10" x2="1" y2="16"/><line x1="8" y1="9" x2="9" y2="15"/></g>';
    g += p('M-12,-6 Q6,-14 18,0 Q4,4 -12,2 Z', '#4A4438', out(2.0));
    g += c(22, -10, 8, '#756B5A', out(2.2));
    g += c(25, -12, 2, '#F2C63A', out(1)) + c(25.4, -12, 0.9, INK);
    g += p('M29,-11 L39,-8 L29,-6 Z', '#D9B24A', out(1.6));
    g += '</g>';
    return g;
  }
  function iris(x, y, s, rot) {
    var g = '<g transform="translate(' + x + ',' + y + ') rotate(' + (rot || 0) + ') scale(' + s + ')">';
    g += oline('M0,22 Q-3,-6 0,-26', '#0F5A32', 4.2);
    g += p('M-3,-24 Q-30,-42 -35,-22 Q-19,-18 -3,-18 Z', '#4F44CC', out(2.2));
    g += p('M3,-24 Q30,-42 35,-22 Q19,-18 3,-18 Z', '#5C50DA', out(2.2));
    g += p('M0,-30 Q-11,-54 0,-62 Q11,-54 0,-30 Z', '#6E64E8', out(2.2));
    g += p('M-2,-20 Q-24,-6 -18,16 Q-7,4 0,-12 Z', '#3A30A8', out(2.2));
    g += p('M2,-20 Q24,-6 18,16 Q7,4 0,-12 Z', '#3A30A8', out(2.2));
    g += p('M-5,-24 Q0,-14 5,-24 Q0,-18 -5,-24 Z', '#FFD84A', out(1.6));
    g += c(0, -23, 2, '#FFF2B0');
    g += '</g>';
    return g;
  }
  function swordLeaf(x, y, s, rot, col) {
    return '<g transform="translate(' + x + ',' + y + ') rotate(' + (rot || 0) + ') scale(' + s + ')">' +
      p('M0,0 Q-9,-28 -3,-64 Q9,-30 5,0 Z', col || '#0F5A32', out(2.2)) +
      oline('M0,-2 Q1,-30 -1,-56', '#3E9E58', 1.5) + '</g>';
  }
  function peonyLeaf(x, y, r, rot, col) {
    return '<g transform="translate(' + x + ',' + y + ') rotate(' + (rot || 0) + ')">' +
      p('M0,0 Q' + (-r * 0.7) + ',-' + (r * 0.5) + ' ' + (-r * 0.45) + ',-' + (r * 1.05) + ' Q0,-' + (r * 0.8) + ' 0,-' + (r * 0.2) + ' Q0,-' + (r * 0.8) + ' ' + (r * 0.45) + ',-' + (r * 1.05) + ' Q' + (r * 0.7) + ',-' + (r * 0.5) + ' 0,0 Z', col || '#15683A', out(2.2)) +
      oline('M0,0 L0,-' + (r * 0.85), '#4BA865', 1.4) +
      oline('M0,-' + (r * 0.25) + ' L-' + (r * 0.38) + ',-' + (r * 0.8), '#4BA865', 1.2) +
      oline('M0,-' + (r * 0.25) + ' L' + (r * 0.38) + ',-' + (r * 0.8), '#4BA865', 1.2) + '</g>';
  }
  function peony(x, y, r, c1, c2, c3) {
    var g = '<g transform="translate(' + x + ',' + y + ')">';
    for (var i = 0; i < 8; i++) g += '<g transform="rotate(' + (i * 45) + ')">' + e(0, -r * 0.62, r * 0.34, r * 0.44, c1, out(2.2)) + '</g>';
    for (var j = 0; j < 7; j++) g += '<g transform="rotate(' + (j * 51.4 + 20) + ')">' + e(0, -r * 0.42, r * 0.28, r * 0.36, c2, out(2.0)) + '</g>';
    for (var k = 0; k < 5; k++) g += '<g transform="rotate(' + (k * 72 + 8) + ')">' + e(0, -r * 0.22, r * 0.2, r * 0.26, c3, out(1.8)) + '</g>';
    g += c(0, 0, r * 0.22, '#FFD24A', out(1.8));
    g += '<g fill="#8A4A12"><circle cx="0" cy="0" r="2.4"/><circle cx="' + (-r * 0.13) + '" cy="' + (r * 0.08) + '" r="2"/><circle cx="' + (r * 0.13) + '" cy="' + (r * 0.08) + '" r="2"/></g>';
    g += '</g>';
    return g;
  }
  function butterfly(x, y, s, rot) {
    var g = '<g transform="translate(' + x + ',' + y + ') rotate(' + (rot || -12) + ') scale(' + s + ')">';
    g += p('M0,0 Q-30,-30 -38,-12 Q-34,6 -2,6 Z', '#F7C31E', out(2.4));
    g += p('M0,0 Q30,-30 38,-12 Q34,6 2,6 Z', '#F7C31E', out(2.4));
    g += c(-24, -16, 3.4, '#D6261C', out(1.2)) + c(24, -16, 3.4, '#D6261C', out(1.2));
    g += c(-14, -8, 2.6, '#FFF6DC') + c(14, -8, 2.6, '#FFF6DC');
    g += p('M0,4 Q-28,10 -26,26 Q-12,28 -2,10 Z', '#2E63C8', out(2.4));
    g += p('M0,4 Q28,10 26,26 Q12,28 2,10 Z', '#2E63C8', out(2.4));
    g += c(-16, 20, 2.4, '#FFF6DC') + c(16, 20, 2.4, '#FFF6DC');
    g += e(0, 6, 3.2, 11, INK);
    g += c(0, -6, 4.2, INK);
    g += oline('M0,-9 Q-9,-24 -15,-24', INK, 1.8) + oline('M0,-9 Q9,-24 15,-24', INK, 1.8);
    g += c(-15, -24, 1.8, INK) + c(15, -24, 1.8, INK);
    g += '</g>';
    return g;
  }
  function cloverSprig(x, y, s, rot, flip) {
    var g = '<g transform="translate(' + x + ',' + y + ') rotate(' + (rot || 0) + ') scale(' + (flip ? -s : s) + ',' + s + ')">';
    var stems = ['M0,0 Q-8,-30 -30,-52', 'M0,0 Q2,-36 16,-62', 'M0,0 Q14,-26 40,-40'];
    stems.forEach(function (d) { g += oline(d, INK, 6.4) + oline(d, '#1E7A42', 3.2); });
    var bl = [[-30, -52, 1], [-22, -38, 0], [-38, -36, 0], [16, -62, 1], [8, -44, 0], [24, -48, 0], [40, -40, 1], [30, -26, 0], [46, -24, 0], [0, -28, 0]];
    bl.forEach(function (b, i) {
      g += '<g transform="translate(' + b[0] + ',' + b[1] + ') rotate(' + ((i * 37 % 120) - 60) + ')">' +
        e(0, 0, 5.2, 10.5, b[2] ? '#D9244E' : '#F2608C', out(1.9)) +
        '<circle cx="-2" cy="-4" r="2.6" fill="#FF9BB8" stroke="#111" stroke-width="1.1"/>' +
        '<circle cx="2.4" cy="3" r="2.6" fill="#FF9BB8" stroke="#111" stroke-width="1.1"/>' +
        '<circle cx="1" cy="-1" r="2" fill="#FFD24A"/></g>';
    });
    g += peonyLeaf(-14, -18, 11, -70, '#1E7A42') + peonyLeaf(18, -14, 11, 70, '#15683A');
    g += '</g>';
    return g;
  }
  function boar(x, y, s, flip) {
    var g = '<g transform="translate(' + x + ',' + y + ') scale(' + (flip ? -s : s) + ',' + s + ')">';
    /* legs */
    g += oline('M-24,10 L-27,27', INK, 8) + oline('M-24,10 L-27,27', '#2C2826', 4.6);
    g += oline('M-6,12 L-7,28', INK, 8) + oline('M-6,12 L-7,28', '#2C2826', 4.6);
    g += oline('M12,12 L13,28', INK, 8) + oline('M12,12 L13,28', '#2C2826', 4.6);
    g += oline('M26,8 L29,26', INK, 8) + oline('M26,8 L29,26', '#2C2826', 4.6);
    /* body */
    g += p('M-36,2 Q-46,-6 -42,-14 Q-34,-22 -22,-24 Q-4,-36 18,-28 Q38,-20 34,2 Q32,16 16,18 Q-8,20 -30,14 Z', '#231F1E', out(2.8));
    /* bristle ridge */
    g += p('M-8,-33 L-4,-43 L3,-32 L10,-41 L16,-30 L23,-36 L25,-24 Z', '#3A3432', out(1.8));
    /* snout */
    g += p('M-36,-2 Q-56,-8 -58,4 Q-58,16 -38,12 Z', '#3A3432', out(2.6));
    g += c(-52, 4, 1.6, '#0B0B0B');
    /* tusks */
    g += p('M-50,10 Q-57,18 -50,23 Q-46,16 -46,10 Z', '#FFF6DC', out(1.5));
    g += p('M-48,8 Q-60,6 -62,0 Q-52,4 -45,4 Z', '#FFF6DC', out(1.5));
    /* eye */
    g += c(-27, -10, 3.6, '#D6241E', out(1.8)) + c(-27.6, -10.6, 1.1, '#FFF');
    /* ear */
    g += p('M-10,-25 Q-2,-42 9,-31 Q3,-24 -4,-20 Z', '#2C2826', out(2.0));
    /* tail */
    g += oline('M33,-2 Q42,-8 40,-16', INK, 3.2);
    /* belly highlight */
    g += oline('M-28,10 Q-4,16 22,8', 'rgba(255,255,255,.14)', 3);
    g += '</g>';
    return g;
  }
  function blackMountain(peak, col) {
    var y0 = 184;
    var d = 'M-2,' + y0 + ' L-2,' + (peak + 44) + ' Q14,' + (peak + 16) + ' 34,' + peak + ' Q60,' + (peak - 16) + ' 86,' + peak + ' Q106,' + (peak + 16) + ' 122,' + (peak + 44) + ' L122,' + y0 + ' Z';
    var g = p(d, col || '#0B0B0B', ' stroke="#101010" stroke-width="2.6" stroke-linejoin="round"');
    g += oline('M30,' + (peak + 10) + ' Q56,' + (peak - 2) + ' 84,' + (peak + 12), 'rgba(255,255,255,.11)', 3);
    g += oline('M16,' + (peak + 32) + ' Q48,' + (peak + 20) + ' 80,' + (peak + 32), 'rgba(255,255,255,.08)', 4);
    return g;
  }
  function goose(x, y, s, rot, flip) {
    var g = '<g transform="translate(' + x + ',' + y + ') rotate(' + (rot || 0) + ') scale(' + (flip ? -s : s) + ',' + s + ')">';
    g += p('M-8,-2 Q-2,-24 12,-30 Q14,-18 8,-2 Z', '#1A1E22', out(2.2));
    g += p('M-2,-10 Q2,-22 10,-27 Q8,-18 5,-9 Z', '#F5EFDC', out(1.2));
    g += p('M-20,2 Q-10,-6 6,-4 Q18,-2 30,-6 Q22,8 6,8 Q-8,8 -20,2 Z', '#1A1E22', out(2.4));
    g += oline('M16,0 Q30,-8 42,-10', INK, 7.2) + oline('M16,0 Q30,-8 42,-10', '#1A1E22', 4.4);
    g += c(44, -10, 3.6, '#1A1E22', out(1.8));
    g += p('M47,-12 L56,-10 L47,-7 Z', '#E8A020', out(1.4));
    g += c(43.4, -11, 1, '#FFF6DC');
    g += p('M-4,0 Q-14,-6 -26,-2 Q-14,6 -2,5 Z', '#F5EFDC', out(1.8));
    g += '</g>';
    return g;
  }
  function silverGrass(x, y, s, flip, col) {
    /* 억새: y 아래에서 위로 은빛 이삭이 부챗살처럼 퍼진다 */
    var g = '<g transform="translate(' + x + ',' + y + ') scale(' + (flip ? -s : s) + ',' + s + ')">';
    var st = [[-36, -50, -40], [-18, -64, -20], [0, -72, 0], [18, -64, 20], [36, -50, 40]];
    st.forEach(function (q) {
      g += oline('M0,0 Q' + (q[0] * 0.35) + ',' + (q[1] * 0.55) + ' ' + q[0] + ',' + q[1], INK, 5.4) + oline('M0,0 Q' + (q[0] * 0.35) + ',' + (q[1] * 0.55) + ' ' + q[0] + ',' + q[1], '#B08A3A', 2.4);
      g += '<g transform="translate(' + q[0] + ',' + q[1] + ') rotate(' + q[2] + ')">' +
        p('M0,8 Q-9,-4 -8,-22 Q-4,-40 0,-46 Q6,-38 8,-20 Q8,-2 0,8 Z', col || '#F7EBC6', out(2.0)) +
        '<g stroke="#C9B070" stroke-width="1.1" stroke-linecap="round"><line x1="0" y1="2" x2="0" y2="-36"/><line x1="0" y1="-6" x2="-5" y2="-24"/><line x1="0" y1="-10" x2="5" y2="-28"/></g></g>';
    });
    g += '</g>';
    return g;
  }
  function chrys(x, y, r, rot0) {
    var g = '<g transform="translate(' + x + ',' + y + ')">';
    var ns = [14, 10, 6], cols = ['#E8941A', '#F6B624', '#FFD44E'];
    for (var ring = 0; ring < 3; ring++) {
      var n = ns[ring], rr = r * (1 - ring * 0.28);
      for (var i = 0; i < n; i++) {
        var a = (i * 360 / n + ring * 14 + (rot0 || 0)) * Math.PI / 180;
        var px = Math.cos(a) * rr * 0.55, py = Math.sin(a) * rr * 0.55;
        g += '<g transform="translate(' + px.toFixed(1) + ',' + py.toFixed(1) + ') rotate(' + ((a * 180 / Math.PI) + 90).toFixed(0) + ')">' +
          e(0, 0, rr * 0.2, rr * 0.42, cols[ring], out(2.0)) + '</g>';
      }
    }
    g += c(0, 0, r * 0.2, '#8A4A12', out(1.8));
    g += '<g fill="#FFD24A"><circle cx="-2" cy="-2" r="1.6"/><circle cx="3" cy="0" r="1.6"/><circle cx="0" cy="3" r="1.6"/><circle cx="-3" cy="2" r="1.4"/></g>';
    g += '</g>';
    return g;
  }
  function cup(x, y, s) {
    var g = '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')">';
    g += e(0, 28, 36, 9, '#7E1111', out(2.4));
    g += p('M-14,20 L-10,34 L10,34 L14,20 Z', '#B01818', out(2.2));
    g += p('M-32,-6 Q-32,22 0,25 Q32,22 32,-6 Z', '#D51E1A', out(2.8));
    g += e(0, -6, 32, 9.5, '#FFF3C8', out(2.6));
    g += e(0, -6, 23, 5.8, '#F2C64A', out(1.6));
    g += oline('M-18,22 Q0,27 18,22', '#FFD24A', 2.4);
    g += '<text x="0" y="18" text-anchor="middle" font-size="24" font-weight="900" fill="#FFFFFF" stroke="#5A0A0A" stroke-width="0.4" style="font-family:' + SERIF + ';paint-order:stroke">壽</text>';
    g += '</g>';
    return g;
  }
  function mapleLeaf(x, y, r, rot, col) {
    var g = '<g transform="translate(' + x + ',' + y + ') rotate(' + (rot || 0) + ') scale(' + (r / 24) + ')">';
    g += oline('M0,10 Q0,22 -4,32', INK, 5.6) + oline('M0,10 Q0,22 -4,32', '#7A3A18', 2.8);
    g += p('M0,-25 L5,-12 L13,-21 L12,-8 L25,-11 L17,0 L26,9 L11,8 L13,21 L4,13 L0,25 L-4,13 L-13,21 L-11,8 L-26,9 L-17,0 L-25,-11 L-12,-8 L-13,-21 L-5,-12 Z', col || '#D6301C', out(2.4));
    g += '<g stroke="#6B1E0E" stroke-width="1.2" stroke-linecap="round" fill="none"><path d="M0,10 L0,-16"/><path d="M0,4 L-15,-5"/><path d="M0,4 L15,-5"/><path d="M0,8 L-13,14"/><path d="M0,8 L13,14"/></g>';
    g += '</g>';
    return g;
  }
  function deer(x, y, s, flip) {
    var g = '<g transform="translate(' + x + ',' + y + ') scale(' + (flip ? -s : s) + ',' + s + ')">';
    g += oline('M-10,10 L-14,32', INK, 6.2) + oline('M-10,10 L-14,32', '#8A5424', 3.2);
    g += oline('M12,10 L14,32', INK, 6.2) + oline('M12,10 L14,32', '#8A5424', 3.2);
    g += e(-2, 0, 23, 13, '#A86B30', out(2.8));
    g += p('M-20,6 Q0,16 20,6 Q10,14 -6,14 Q-16,12 -20,6 Z', '#E9C98E', out(1.6));
    g += '<g fill="#F8E6BE" stroke="#5A3412" stroke-width="0.9"><circle cx="-10" cy="-4" r="2.6"/><circle cx="0" cy="-6" r="2.6"/><circle cx="10" cy="-2" r="2.6"/><circle cx="4" cy="2" r="2.2"/><circle cx="-6" cy="3" r="2.2"/></g>';
    g += oline('M-16,8 L-18,34', INK, 7.2) + oline('M-16,8 L-18,34', '#A86B30', 4.2);
    g += oline('M14,8 L18,34', INK, 7.2) + oline('M14,8 L18,34', '#A86B30', 4.2);
    g += e(-18, 34, 3.4, 2.2, '#2A1A0E', out(1.4)) + e(18, 34, 3.4, 2.2, '#2A1A0E', out(1.4)) + e(-14, 32, 3.2, 2, '#2A1A0E', out(1.4)) + e(14, 32, 3.2, 2, '#2A1A0E', out(1.4));
    g += p('M14,-8 Q26,-16 30,-30 Q38,-26 34,-8 Q30,2 18,4 Z', '#A86B30', out(2.6));
    g += p('M26,-32 Q40,-38 48,-30 Q52,-22 42,-18 Q30,-18 26,-24 Z', '#B47438', out(2.6));
    g += p('M24,-30 Q16,-40 24,-42 Q30,-36 28,-30 Z', '#A86B30', out(2.0));
    g += c(48, -24, 3.2, '#2A1A0E', out(1.4));
    g += c(37, -28, 2.2, INK) + c(37.6, -28.6, 0.7, '#FFFFFF');
    g += oline('M28,-38 L24,-52 L14,-60', INK, 5.4) + oline('M28,-38 L24,-52 L14,-60', '#5A3412', 2.8);
    g += oline('M25,-47 L32,-58', INK, 4.8) + oline('M25,-47 L32,-58', '#5A3412', 2.4);
    g += oline('M30,-40 L40,-52 L46,-56', INK, 4.8) + oline('M30,-40 L40,-52 L46,-56', '#5A3412', 2.4);
    g += p('M-24,-2 Q-32,-8 -32,0 Q-30,8 -24,4 Z', '#E9C98E', out(2.0));
    g += '</g>';
    return g;
  }
  function paulLeaf(x, y, r, rot, col, vein) {
    var g = '<g transform="translate(' + x + ',' + y + ') rotate(' + (rot || 0) + ') scale(' + (r / 30) + ')">';
    g += p('M0,-30 C9,-30 14,-20 12,-10 C22,-20 32,-14 29,-2 C26,8 16,10 8,7 C9,18 5,27 0,31 C-5,27 -9,18 -8,7 C-16,10 -26,8 -29,-2 C-32,-14 -22,-20 -12,-10 C-14,-20 -9,-30 0,-30 Z', col || '#0F5230', out(2.6));
    g += '<g stroke="' + (vein || '#57B072') + '" stroke-width="1.6" stroke-linecap="round" fill="none"><path d="M0,27 L0,-22"/><path d="M0,4 L-21,-4"/><path d="M0,4 L21,-4"/><path d="M0,-8 L-9,-21"/><path d="M0,-8 L9,-21"/></g>';
    g += '</g>';
    return g;
  }
  function paulFlower(x, y, s, rot) {
    /* 오동꽃: 나팔처럼 벌어진 종모양 꽃 3송이 */
    var g = '<g transform="translate(' + x + ',' + y + ') rotate(' + (rot || 0) + ') scale(' + s + ')">';
    var bells = [[-17, 0, -24], [17, 0, 24], [0, -4, 0]];
    bells.forEach(function (b, i) {
      g += '<g transform="translate(' + b[0] + ',' + b[1] + ') rotate(' + b[2] + ')">' +
        p('M-4,-20 L-4,-6 L-11,-6 Q-16,0 -14,8 Q-12,18 0,18 Q12,18 14,8 Q16,0 11,-6 L4,-6 L4,-20 Z', i === 1 ? '#6E36A8' : '#5C2C92', out(2.2)) +
        e(0, 10, 9.5, 4.2, '#C79BF2', out(1.6)) +
        '<g stroke="#3E1C66" stroke-width="1.3" fill="none"><path d="M-4,-6 Q-2,2 -2,8"/><path d="M4,-6 Q2,2 2,8"/></g>' +
        p('M-5,-20 L5,-20 L5,-12 L-5,-12 Z', '#3E1C66', out(1.4)) + '</g>';
    });
    g += oline('M0,-20 Q0,-30 -4,-36', INK, 4.6) + oline('M0,-20 Q0,-30 -4,-36', '#2E7A3C', 2.2);
    g += '</g>';
    return g;
  }
  function phoenix(x, y, s, flip) {
    var g = '<g transform="translate(' + x + ',' + y + ') scale(' + (flip ? -s : s) + ',' + s + ')">';
    /* 긴 꼬리깃 4장 (아래 왼쪽으로 흘러내림) */
    g += p('M-14,12 Q-44,22 -60,46 Q-42,44 -30,34 Q-24,26 -8,20 Z', '#F2B324', out(2.4));
    g += p('M-10,16 Q-36,34 -46,60 Q-28,50 -18,34 Q-14,26 -4,22 Z', '#D6261C', out(2.4));
    g += p('M-6,18 Q-20,40 -22,64 Q-6,52 4,30 Z', '#1E8A4C', out(2.4));
    g += p('M-2,18 Q-4,42 2,66 Q14,48 10,24 Z', '#2E63C8', out(2.4));
    g += c(-54, 42, 5.4, '#2E63C8', out(1.8)) + c(-54, 42, 2.2, '#FFE27A');
    g += c(-40, 54, 5.4, '#F2B324', out(1.8)) + c(-40, 54, 2.2, '#D6261C');
    g += c(-18, 57, 5, '#D6261C', out(1.8)) + c(-18, 57, 2, '#FFE27A');
    g += c(2, 58, 4.6, '#1E8A4C', out(1.8)) + c(2, 58, 1.8, '#FFE27A');
    /* 왼쪽 날개 (3단 깃: 빨강·금·초록) */
    g += p('M-8,-8 Q-40,-36 -62,-20 Q-48,-8 -38,0 Q-50,8 -58,22 Q-34,18 -6,6 Z', '#D6261C', out(2.6));
    g += p('M-12,-10 Q-38,-28 -54,-19 Q-42,-11 -34,-3 Q-44,5 -50,16 Q-30,12 -10,4 Z', '#F2B324', out(2.0));
    g += p('M-10,-8 Q-30,-20 -42,-17 Q-32,-9 -24,-3 Q-32,3 -38,10 Q-24,8 -10,2 Z', '#1E8A4C', out(1.8));
    /* 오른쪽 날개 */
    g += p('M8,-8 Q38,-40 60,-26 Q50,-12 38,-2 Q50,6 56,20 Q30,16 8,6 Z', '#D6261C', out(2.6));
    g += p('M12,-10 Q36,-30 52,-24 Q42,-14 34,-4 Q42,4 48,14 Q28,12 12,4 Z', '#F2B324', out(2.0));
    g += p('M10,-8 Q28,-22 40,-22 Q32,-12 24,-4 Q32,2 38,10 Q24,8 10,2 Z', '#1E8A4C', out(1.8));
    g += '<g stroke="#8E1616" stroke-width="1.4" fill="none"><path d="M-20,-12 Q-40,-24 -54,-18"/><path d="M-18,0 Q-38,4 -50,14"/><path d="M18,-12 Q36,-26 50,-23"/><path d="M16,0 Q36,4 46,12"/></g>';
    /* 몸통 */
    g += e(0, 8, 22, 16, '#E0201B', out(2.8));
    g += e(0, 12, 12, 9, '#F2B324', out(1.8));
    g += oline('M-14,6 Q0,14 14,6', '#1E8A4C', 2.2);
    /* 목·머리 */
    g += oline('M10,-2 Q18,-24 25,-34', INK, 14) + oline('M10,-2 Q18,-24 25,-34', '#E0201B', 9.5);
    g += oline('M13,0 Q20,-16 25,-28', '#F2B324', 2.2);
    g += c(28, -38, 8.6, '#E0201B', out(2.6));
    g += c(32.5, -35, 3.0, '#FFF6DC');
    g += c(29, -40, 2.0, '#FFFFFF') + c(29.4, -40, 1.0, INK);
    g += oline('M24,-46 Q14,-60 4,-60', INK, 6.4) + oline('M24,-46 Q14,-60 4,-60', '#F2B324', 3.4);
    g += oline('M27,-46 Q28,-62 28,-70', INK, 6.4) + oline('M27,-46 Q28,-62 28,-70', '#F2B324', 3.4);
    g += oline('M31,-46 Q42,-58 50,-58', INK, 6.4) + oline('M31,-46 Q42,-58 50,-58', '#F2B324', 3.4);
    g += p('M36,-40 L50,-35 L36,-31 Z', '#F2B324', out(2.0));
    g += p('M36,-32 L44,-35 L36,-36 Z', '#D6261C', out(1.4));
    g += p('M31,-30 Q27,-22 32,-22 Q35,-25 34,-31 Z', '#F2B324', out(1.4));
    g += '</g>';
    return g;
  }
  function willow(x, y, s, flip) {
    var g = '<g transform="translate(' + x + ',' + y + ') scale(' + (flip ? -s : s) + ',' + s + ')">';
    var strands = [[-4, 50, -3], [-22, 62, 6], [18, 56, -6], [36, 44, -10], [-40, 40, 12], [54, 32, -14]];
    strands.forEach(function (q) {
      var ex = q[0], ey = q[1];
      g += oline('M0,0 Q' + (ex * 0.6) + ',' + (ey * 0.45) + ' ' + ex + ',' + ey, INK, 4.8) + oline('M0,0 Q' + (ex * 0.6) + ',' + (ey * 0.45) + ' ' + ex + ',' + ey, '#2E7A3C', 2.4);
      for (var j = 1; j <= 5; j++) {
        var t = j / 5.4, bx = 2 * (1 - t) * t * (ex * 0.6) + t * t * ex, by = 2 * (1 - t) * t * (ey * 0.45) + t * t * ey;
        var lr = q[2];
        g += '<g transform="translate(' + bx.toFixed(1) + ',' + by.toFixed(1) + ') rotate(' + (j % 2 ? lr : -lr) + ')">' +
          p('M0,0 Q-3.4,-7 0,-13 Q3.4,-7 0,0 Z', j % 2 ? '#3E9B52' : '#2E7A3C', out(1.4)) + '</g>';
      }
    });
    g += '</g>';
    return g;
  }
  function frog(x, y, s, flip) {
    var g = '<g transform="translate(' + x + ',' + y + ') scale(' + (flip ? -s : s) + ',' + s + ')">';
    g += e(0, 2, 17, 11, '#3E9B3E', out(2.4));
    g += e(0, 8, 11, 6, '#E9F2B8', out(1.4));
    g += c(-9, -8, 5.4, '#3E9B3E', out(2.2)) + c(8, -9, 5.4, '#3E9B3E', out(2.2));
    g += c(-9, -8, 2.4, '#FFFFFF') + c(-9, -8, 1.1, INK) + c(8, -9, 2.4, '#FFFFFF') + c(8, -9, 1.1, INK);
    g += p('M-12,10 Q-26,12 -24,20 Q-14,18 -8,14 Z', '#2E7A2E', out(2.0));
    g += p('M12,10 Q26,12 24,20 Q14,18 8,14 Z', '#2E7A2E', out(2.0));
    g += oline('M-4,4 Q0,8 4,4', '#1E5A1E', 1.8);
    g += '</g>';
    return g;
  }
  function swallow(x, y, s, rot, flip) {
    var g = '<g transform="translate(' + x + ',' + y + ') rotate(' + (rot || -8) + ') scale(' + (flip ? -s : s) + ',' + s + ')">';
    g += p('M-16,0 Q-34,-10 -46,-14 Q-32,-2 -22,4 L-40,18 Q-24,12 -12,6 Z', '#1C2A4E', out(2.4));
    g += p('M-18,2 Q-10,-10 6,-8 Q22,-6 28,-2 Q20,10 2,12 Q-10,12 -18,2 Z', '#1C2A4E', out(2.4));
    g += p('M-12,6 Q0,0 20,2 Q10,12 -2,12 Q-10,11 -12,6 Z', '#F7F1DE', out(1.4));
    g += p('M8,-4 Q16,-8 24,-4 Q18,2 8,0 Z', '#D6261C', out(1.4));
    g += c(26, -4, 5.2, '#1C2A4E', out(2.2));
    g += c(28, -5, 1.1, '#FFFFFF');
    g += p('M31,-5 L40,-3 L31,-1 Z', '#2A2A2A', out(1.4));
    g += p('M-2,-6 Q-10,-30 -34,-34 Q-18,-18 -8,-2 Z', '#1C2A4E', out(2.4));
    g += p('M2,-6 Q14,-28 40,-30 Q22,-14 10,-2 Z', '#26365E', out(2.4));
    g += '<g stroke="#5A6E9E" stroke-width="1.1"><line x1="-8" y1="-8" x2="-26" y2="-28"/><line x1="8" y1="-8" x2="28" y2="-25"/></g>';
    g += '</g>';
    return g;
  }
  function rain(col) {
    var pts = [[14, 8, 6, 26], [40, 22, 32, 42], [88, 10, 80, 28], [108, 40, 100, 60], [22, 58, 14, 78], [58, 52, 50, 72], [76, 86, 68, 106], [36, 98, 28, 120], [106, 104, 98, 124], [10, 120, 2, 142], [64, 126, 56, 148], [94, 144, 86, 166]];
    var g = '<g stroke="' + (col || '#6E93B8') + '" stroke-width="2.2" stroke-linecap="round" opacity=".8">';
    pts.forEach(function (q) { g += '<line x1="' + q[0] + '" y1="' + q[1] + '" x2="' + q[2] + '" y2="' + q[3] + '"/>'; });
    return g + '</g>';
  }
  function scholar(x, y, s, robe) {
    /* 붉은 도포에 삿갓·우산 쓴 선비 (비광 / 일본 小野道風) */
    var g = '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')">';
    /* 우산 (먼저 그려 머리 뒤에 세움) */
    g += p('M-40,-38 Q0,-92 40,-38 Q28,-28 0,-32 Q-28,-28 -40,-38 Z', '#2E5FB8', out(2.6));
    g += '<g stroke="#111" stroke-width="1.3" fill="none" opacity=".75"><path d="M0,-60 L-28,-35"/><path d="M0,-60 L-14,-32"/><path d="M0,-60 L0,-32"/><path d="M0,-60 L14,-32"/><path d="M0,-60 L28,-35"/></g>';
    g += c(0, -62, 4.2, '#F2B324', out(1.8));
    g += oline('M10,-28 L14,2', INK, 5.2) + oline('M10,-28 L14,2', '#6E3F1C', 2.4);
    /* 도포 */
    g += p('M-10,-8 Q0,-16 10,-8 L22,42 Q0,50 -22,42 Z', robe || '#C81C1C', out(2.6));
    g += p('M-10,-6 Q-24,4 -22,20 Q-14,20 -8,8 Z', robe || '#C81C1C', out(2.4));
    g += p('M10,-6 Q24,-8 30,-20 Q32,-12 26,-2 Q18,6 8,6 Z', robe || '#C81C1C', out(2.4));
    g += p('M-5,-8 L0,10 L5,-8 Q0,-4 -5,-8 Z', '#FFF6DC', out(1.4));
    g += oline('M-12,4 Q0,10 12,4', '#F2B324', 3.0);
    /* 얼굴 */
    g += c(0, -20, 8, '#F2CBA4', out(2.2));
    g += p('M-4,-15 Q0,-6 4,-15 Q0,-11 -4,-15 Z', '#2A2622', out(1.2));
    g += c(-3, -21, 1.1, INK) + c(3, -21, 1.1, INK);
    /* 삿갓 */
    g += p('M-20,-28 Q0,-46 20,-28 Q10,-24 0,-25 Q-10,-24 -20,-28 Z', '#1E1E1E', out(2.2));
    g += oline('M-18,-28 Q0,-31 18,-28', '#F2B324', 1.6);
    /* 손 */
    g += c(14, 1, 3.4, '#F2CBA4', out(1.6));
    g += '</g>';
    return g;
  }
  function drumSwirl() {
    var g = bg('#D3E2EC');
    function spiral(cx, cy, r, col) {
      var d = 'M' + cx + ',' + (cy - r) + ' A' + r + ',' + r + ' 0 1 1 ' + (cx - r) + ',' + cy + ' A' + (r * 0.72) + ',' + (r * 0.72) + ' 0 1 1 ' + cx + ',' + (cy - r * 0.28) + ' A' + (r * 0.42) + ',' + (r * 0.42) + ' 0 1 1 ' + (cx + r * 0.42) + ',' + cy;
      return oline(d, INK, 9.2) + oline(d, col || '#2E6FC0', 5.0);
    }
    g += spiral(26, 42, 22, '#2E6FC0') + spiral(96, 150, 20, '#3378CC') + spiral(100, 40, 14, '#5C93D8') + spiral(20, 142, 15, '#5C93D8');
    g += c(26, 42, 5, '#FFF6DC', out(1.8)) + c(96, 150, 4.6, '#FFF6DC', out(1.8)) + c(100, 40, 3.4, '#FFF6DC', out(1.4)) + c(20, 142, 3.4, '#FFF6DC', out(1.4));
    /* 북 */
    g += c(60, 94, 35, '#C21818', out(3.0));
    g += c(60, 94, 24, '#FFF3CC', out(2.8));
    /* 태극 무늬 */
    g += p('M60,94 A24,24 0 0 1 60,70 A12,12 0 0 1 60,94 Z', '#D6261C', '');
    g += p('M60,94 A24,24 0 0 1 60,118 A12,12 0 0 1 60,94 Z', '#1E56B0', '');
    g += c(60, 82, 5.6, '#1E56B0') + c(60, 106, 5.6, '#D6261C');
    g += c(60, 94, 24, 'none', ' stroke="#111" stroke-width="2.2"');
    for (var i = 0; i < 12; i++) { var a = i * 30 * Math.PI / 180; g += c((60 + Math.cos(a) * 29.5).toFixed(1), (94 + Math.sin(a) * 29.5).toFixed(1), 2.4, '#FFD860', out(1)); }
    return g;
  }

  /* ============================================================
     12달 × 4장 도안
     ============================================================ */
  function m1(kind, mode, variant) {
    var s = '', sky = '#F6E7C2';
    if (kind === 'gwang') {
      s += bg(sky);
      s += sun(91, 42, 21);
      s += branch('M8,184 Q16,136 30,108 Q44,80 54,56', 8, '#3A2412');
      s += branch('M32,104 Q52,86 76,82', 5, '#3A2412');
      s += branch('M46,74 Q30,58 14,54', 4.5, '#3A2412');
      s += p('M0,166 Q30,154 60,162 Q90,168 120,158 L120,184 L0,184 Z', '#2C7A44', out(2.4));
      s += pineTuft(20, 44, 1.0, -18) + pineTuft(48, 28, 1.05, 6) + pineTuft(74, 52, 0.85, 16) + pineTuft(36, 68, 0.9, 10) + pineTuft(10, 82, 0.82, 22);
      s += crane(62, 122, 1.12, false);
      s += grassTicks();
      return s;
    }
    if (kind === 'ttang') {
      s += bg(sky);
      s += branch('M2,184 Q12,132 26,102 Q40,74 52,50', 8, '#3A2412');
      s += branch('M28,106 Q46,92 72,90', 5, '#3A2412');
      s += p('M0,168 Q26,158 52,166 Q70,170 80,164 L80,184 L0,184 Z', '#2C7A44', out(2.4));
      s += pineTuft(14, 42, 0.95, -16) + pineTuft(40, 26, 0.95, 6) + pineTuft(60, 58, 0.85, 14) + pineTuft(26, 72, 0.95, 8) + pineTuft(52, 104, 0.9, 0) + pineTuft(18, 108, 0.82, 18);
      s += grassTicks();
      return s;
    }
    if (variant % 2 === 0) {
      s += bg(sky);
      s += sun(96, 28, 12);
      s += branch('M14,184 Q26,124 46,92 Q56,72 62,50', 9, '#3A2412');
      s += branch('M46,96 Q70,84 104,84', 5.5, '#3A2412');
      s += branch('M56,70 Q36,54 18,50', 5, '#3A2412');
      s += p('M0,168 Q30,158 60,166 Q90,170 120,160 L120,184 L0,184 Z', '#2C7A44', out(2.4));
      s += pineTuft(24, 44, 1.0, -14) + pineTuft(56, 30, 1.0, 4) + pineTuft(84, 36, 0.9, 12) + pineTuft(78, 70, 1.0, 0) + pineTuft(36, 74, 0.9, 12) + pineTuft(102, 98, 0.8, 16) + pineTuft(58, 118, 1.0, 4);
      s += grassTicks();
    } else {
      s += bg(sky);
      s += sun(22, 28, 13);
      s += branch('M-4,166 Q30,122 62,98 Q88,78 114,64', 9, '#3A2412');
      s += branch('M58,100 Q44,72 46,48', 5, '#3A2412');
      s += branch('M84,82 Q98,96 104,118', 5, '#3A2412');
      s += p('M0,168 Q40,160 120,170 L120,184 L0,184 Z', '#2C7A44', out(2.4));
      s += pineTuft(30, 74, 1.0, -8) + pineTuft(58, 60, 0.95, 8) + pineTuft(88, 56, 0.9, 14) + pineTuft(104, 80, 0.85, 20) + pineTuft(66, 114, 1.0, 4) + pineTuft(96, 124, 0.95, 10) + pineTuft(20, 116, 0.9, -10);
      s += grassTicks();
    }
    return s;
  }

  function m2(kind, mode, variant) {
    var s = '', sky = '#F6DFD6';
    function blossoms(list) {
      var o = '';
      list.forEach(function (q, i) { o += plumFlower(q[0], q[1], q[2], i * 23, i % 2 ? '#D62B55' : '#EE4F7E', i % 2 ? '#EE4F7E' : '#F77DA3'); });
      return o;
    }
    if (kind === 'yeol') {
      s += bg(sky);
      s += branch('M-4,166 Q22,132 46,104 Q72,74 98,42 Q108,30 116,22', 8, '#3A1E12');
      s += branch('M46,104 Q62,104 82,96', 5, '#3A1E12');
      s += branch('M72,72 Q54,52 36,44', 5, '#3A1E12');
      s += blossoms([[20, 134, 11], [10, 94, 12], [42, 70, 12], [68, 40, 11], [98, 34, 13], [112, 24, 10], [88, 88, 11], [34, 44, 11], [64, 16, 9], [108, 66, 9], [58, 122, 9]]);
      s += warbler(60, 104, 1.18, false);
      return s;
    }
    if (kind === 'ttang') {
      s += bg(sky);
      s += branch('M-4,172 Q16,130 34,104 Q52,78 70,54', 8, '#3A1E12');
      s += branch('M34,104 Q52,96 74,94', 5, '#3A1E12');
      s += branch('M52,78 Q34,62 16,56', 5, '#3A1E12');
      s += blossoms([[16, 130, 11], [8, 88, 12], [36, 70, 12], [58, 44, 11], [70, 22, 10], [30, 50, 11], [56, 110, 10], [14, 58, 9], [66, 84, 9], [46, 132, 9]]);
      return s;
    }
    if (variant % 2 === 0) {
      s += bg(sky);
      s += branch('M4,184 Q16,126 34,92 Q50,62 68,36', 9, '#3A1E12');
      s += branch('M34,94 Q60,80 94,78', 5.5, '#3A1E12');
      s += branch('M52,62 Q32,46 14,42', 5, '#3A1E12');
      s += blossoms([[20, 132, 12], [8, 84, 13], [40, 68, 13], [68, 36, 12], [94, 30, 12], [110, 52, 11], [84, 72, 12], [30, 42, 12], [56, 8, 9], [106, 98, 10], [56, 112, 10], [30, 166, 9]]);
    } else {
      s += bg(sky);
      s += branch('M-4,36 Q30,52 56,84 Q80,114 116,150', 9, '#3A1E12');
      s += branch('M56,84 Q74,66 96,58', 5.5, '#3A1E12');
      s += branch('M40,64 Q28,44 26,22', 5, '#3A1E12');
      s += blossoms([[18, 34, 12], [44, 56, 12], [70, 46, 11], [96, 40, 12], [112, 66, 11], [58, 92, 12], [86, 88, 11], [36, 106, 11], [86, 126, 12], [110, 146, 11], [58, 144, 10], [28, 148, 9]]);
    }
    return s;
  }

  function m3(kind, mode, variant) {
    var s = '', sky = '#F7D6E2';
    if (kind === 'gwang') {
      s += bg(sky);
      s += branch('M-4,96 Q24,64 52,52 Q82,38 116,30', 7, '#3A2014');
      s += branch('M40,58 Q24,40 14,24', 5, '#3A2014');
      s += branch('M78,40 Q96,52 110,52', 4.5, '#3A2014');
      s += sakuraFlower(24, 40, 15, 10) + sakuraFlower(52, 24, 15, -6) + sakuraFlower(84, 38, 15, 16) + sakuraFlower(106, 64, 12, 24) + sakuraFlower(12, 78, 12, 0) + sakuraFlower(60, 72, 13, 12) + sakuraFlower(88, 84, 11, -8);
      s += '<g class="hw-curtain">';
      s += '<rect x="6" y="100" width="108" height="76" fill="#C81A1E" stroke="#111" stroke-width="3"/>';
      for (var i = 0; i < 7; i++) s += '<rect x="' + (12 + i * 15) + '" y="112" width="5.5" height="64" fill="#FFF3D6"/>';
      s += '<rect x="6" y="100" width="108" height="13" fill="#F2B324" stroke="#111" stroke-width="2.6"/>';
      s += '<path d="M6,113 Q21,125 36,113 Q51,125 66,113 Q81,125 96,113 Q106,122 114,113" fill="#F2B324" stroke="#111" stroke-width="2.2"/>';
      s += '<rect x="4" y="96" width="7" height="80" rx="2" fill="#1A1A1A"/><rect x="109" y="96" width="7" height="80" rx="2" fill="#1A1A1A"/>';
      s += c(14, 120, 3.4, '#FFD860', out(1.4)) + c(106, 120, 3.4, '#FFD860', out(1.4));
      s += '</g>';
      return s;
    }
    if (kind === 'ttang') {
      s += bg(sky);
      s += branch('M-4,172 Q14,128 34,100 Q52,74 70,50', 8, '#3A2014');
      s += branch('M34,100 Q52,92 74,90', 5, '#3A2014');
      s += branch('M52,76 Q34,60 16,54', 5, '#3A2014');
      s += sakuraFlower(18, 128, 12, 8) + sakuraFlower(10, 84, 12, -4) + sakuraFlower(38, 66, 13, 14) + sakuraFlower(60, 40, 12, -10) + sakuraFlower(68, 18, 10, 6) + sakuraFlower(32, 46, 11, 20) + sakuraFlower(58, 108, 11, 8) + sakuraFlower(16, 56, 9, 0) + sakuraFlower(66, 80, 9, 14);
      return s;
    }
    if (variant % 2 === 0) {
      s += bg(sky);
      s += branch('M2,184 Q18,128 40,96 Q58,70 78,44', 9, '#3A2014');
      s += branch('M40,96 Q66,86 100,86', 5.5, '#3A2014');
      s += branch('M60,66 Q40,50 20,46', 5, '#3A2014');
      s += sakuraFlower(20, 136, 13, 10) + sakuraFlower(8, 86, 13, -6) + sakuraFlower(42, 70, 14, 16) + sakuraFlower(72, 40, 14, -8) + sakuraFlower(96, 32, 13, 10) + sakuraFlower(108, 60, 12, 22) + sakuraFlower(86, 76, 12, 0) + sakuraFlower(30, 42, 12, 18) + sakuraFlower(58, 108, 11, 8) + sakuraFlower(104, 104, 10, 14) + sakuraFlower(32, 168, 9, 0);
    } else {
      s += bg(sky);
      s += branch('M-4,40 Q28,54 54,84 Q82,116 118,148', 9, '#3A2014');
      s += branch('M54,84 Q74,66 98,58', 5.5, '#3A2014');
      s += branch('M38,62 Q26,44 24,22', 5, '#3A2014');
      s += sakuraFlower(18, 34, 13, 8) + sakuraFlower(44, 58, 13, -6) + sakuraFlower(72, 46, 12, 14) + sakuraFlower(98, 40, 13, -10) + sakuraFlower(112, 68, 12, 20) + sakuraFlower(58, 92, 13, 10) + sakuraFlower(88, 92, 12, 0) + sakuraFlower(36, 108, 12, 16) + sakuraFlower(86, 128, 13, -8) + sakuraFlower(110, 148, 12, 12) + sakuraFlower(58, 148, 11, 8) + sakuraFlower(28, 150, 10, 0);
    }
    return s;
  }

  function m4(kind, mode, variant) {
    var s = '', sky = '#E2D8F0';
    if (kind === 'yeol') {
      s += bg(sky);
      s += c(94, 30, 15, '#FFD44E', out(2.4)) + c(100, 25, 12.5, sky, out(2.0));
      s += peonyLeaf(14, 22, 16, 200, '#1E7A45') + peonyLeaf(46, 16, 15, 170, '#176338') + peonyLeaf(80, 16, 14, 150, '#1E7A45');
      s += wisteriaCluster(18, 22, 1.02) + wisteriaCluster(44, 18, 0.92) + wisteriaCluster(70, 22, 0.82);
      s += branch('M-4,142 Q30,124 64,116 Q86,112 104,116', 6, '#3A2412');
      s += cuckoo(56, 104, 1.05, false);
      s += peonyLeaf(18, 168, 20, -32, '#1E7A45') + peonyLeaf(100, 166, 20, 33, '#176338') + peonyLeaf(22, 128, 18, -66, '#176338') + peonyLeaf(96, 142, 17, 58, '#1E7A45');
      return s;
    }
    if (kind === 'ttang') {
      s += bg(sky);
      s += peonyLeaf(14, 22, 16, 200, '#1E7A45') + peonyLeaf(46, 16, 15, 170, '#176338');
      s += wisteriaCluster(16, 22, 1.08) + wisteriaCluster(44, 20, 1.12) + wisteriaCluster(66, 24, 0.9);
      s += peonyLeaf(20, 166, 16, -30, '#1E7A45');
      s += wisteriaCluster(28, 122, 0.78) + wisteriaCluster(60, 112, 0.72);
      return s;
    }
    if (variant % 2 === 0) {
      s += bg(sky);
      s += peonyLeaf(14, 22, 17, 200, '#1E7A45') + peonyLeaf(60, 16, 16, 160, '#176338') + peonyLeaf(108, 24, 16, 140, '#1E7A45');
      s += wisteriaCluster(18, 22, 1.12) + wisteriaCluster(48, 20, 1.18) + wisteriaCluster(80, 22, 1.24) + wisteriaCluster(104, 26, 1.0);
      s += peonyLeaf(30, 168, 17, -30, '#1E7A45') + peonyLeaf(96, 168, 17, 30, '#176338');
      s += wisteriaCluster(62, 124, 0.72);
    } else {
      s += bg(sky);
      s += peonyLeaf(20, 20, 17, 210, '#1E7A45') + peonyLeaf(72, 16, 16, 165, '#176338') + peonyLeaf(110, 28, 15, 140, '#1E7A45');
      s += wisteriaCluster(24, 24, 1.25) + wisteriaCluster(56, 22, 1.3) + wisteriaCluster(92, 24, 1.05);
      s += peonyLeaf(18, 168, 18, -26, '#176338') + peonyLeaf(70, 170, 17, 12, '#1E7A45') + peonyLeaf(104, 166, 16, 34, '#1E7A45');
      s += wisteriaCluster(30, 116, 0.8) + wisteriaCluster(82, 128, 0.72);
    }
    return s;
  }

  function m5(kind, mode, variant) {
    var s = '', sky = '#D8EBE3';
    if (kind === 'yeol') {
      s += bg(sky);
      s += '<rect x="0" y="128" width="120" height="54" fill="#6FA8D8" stroke="#111" stroke-width="2.4"/>';
      s += '<g stroke="#CFE8FA" stroke-width="2.2" fill="none" stroke-linecap="round"><path d="M8,148 Q18,140 28,148 Q38,156 48,148"/><path d="M70,142 Q80,134 90,142 Q100,150 110,142"/><path d="M20,166 Q32,158 44,166 Q56,174 68,166"/><path d="M78,162 Q88,154 98,162 Q106,168 114,162"/></g>';
      /* 난간·다리 목 */
      s += oline('M2,112 Q60,44 118,112', INK, 8.4) + oline('M2,112 Q60,44 118,112', '#D51E1A', 4.4);
      s += oline('M0,136 Q60,70 120,136', INK, 18) + oline('M0,136 Q60,70 120,136', '#D51E1A', 11.5);
      /* 다리 판자 이음선 */
      var ticks = [0.16, 0.3, 0.43, 0.57, 0.7, 0.84];
      ticks.forEach(function (t) {
        var x = 120 * t, y = (1 - t) * (1 - t) * 136 + 2 * (1 - t) * t * 70 + t * t * 136;
        s += l((x - 1).toFixed(1), (y - 5).toFixed(1), (x + 1).toFixed(1), (y + 6).toFixed(1), '#7E1010', 2.4);
      });
      var posts = [[18, 96, 120], [40, 82, 106], [60, 78, 103], [80, 82, 106], [102, 96, 120]];
      posts.forEach(function (q) {
        s += '<rect x="' + (q[0] - 3) + '" y="' + q[1] + '" width="6" height="' + (q[2] - q[1] + 3) + '" rx="1.5" fill="#D51E1A" stroke="#111" stroke-width="2.2"/>' + c(q[0], q[1], 4, '#FFD45C', out(1.6));
      });
      s += swordLeaf(50, 178, 0.95, -12) + swordLeaf(70, 178, 0.9, 14);
      s += iris(22, 146, 1.15, -8) + iris(98, 148, 1.12, 8);
      return s;
    }
    if (kind === 'ttang') {
      s += bg(sky);
      s += p('M0,158 Q30,150 60,158 Q90,166 120,156 L120,184 L0,184 Z', '#2C7A44', out(2.4));
      s += swordLeaf(14, 172, 1.05, -20) + swordLeaf(34, 176, 0.95, 4) + swordLeaf(60, 174, 0.9, 22);
      s += iris(22, 124, 1.22, -8) + iris(54, 86, 1.08, 6) + iris(62, 150, 1.02, 10);
      return s;
    }
    if (variant % 2 === 0) {
      s += bg(sky);
      s += p('M0,158 Q30,150 60,158 Q90,166 120,156 L120,184 L0,184 Z', '#2C7A44', out(2.4));
      s += swordLeaf(12, 174, 1.15, -22) + swordLeaf(36, 176, 1.05, 0) + swordLeaf(100, 176, 1.05, 22) + swordLeaf(78, 176, 0.95, 8);
      s += iris(24, 122, 1.3, -8) + iris(64, 82, 1.18, 4) + iris(96, 126, 1.15, 10) + iris(48, 156, 0.95, -4);
    } else {
      s += bg(sky);
      s += p('M0,158 Q30,150 60,158 Q90,166 120,156 L120,184 L0,184 Z', '#2C7A44', out(2.4));
      s += swordLeaf(16, 176, 1.2, -14) + swordLeaf(62, 178, 1.1, 4) + swordLeaf(104, 176, 1.1, 20);
      s += iris(36, 88, 1.3, 0) + iris(88, 104, 1.22, 8) + iris(28, 148, 1.1, -10) + iris(78, 156, 1.05, 6);
    }
    return s;
  }

  function m6(kind, mode, variant) {
    var s = '', sky = '#FAE5CA';
    if (kind === 'yeol') {
      s += bg(sky);
      s += peonyLeaf(16, 152, 24, -36, '#15683A') + peonyLeaf(104, 152, 24, 36, '#15683A') + peonyLeaf(14, 62, 20, -64, '#1E7A45') + peonyLeaf(106, 70, 20, 60, '#15683A');
      s += peony(40, 116, 30, '#C2183A', '#E0335A', '#F45C82');
      s += peony(88, 60, 22, '#D21C40', '#EC3A62', '#FA6E92');
      s += peony(86, 142, 17, '#C2183A', '#E0335A', '#F45C82');
      s += butterfly(46, 40, 0.92, -14);
      return s;
    }
    if (kind === 'ttang') {
      s += bg(sky);
      s += peonyLeaf(16, 154, 24, -36, '#15683A') + peonyLeaf(70, 168, 22, 26, '#15683A') + peonyLeaf(14, 62, 20, -64, '#1E7A45');
      s += peony(38, 114, 30, '#C2183A', '#E0335A', '#F45C82');
      s += peony(60, 44, 18, '#D21C40', '#EC3A62', '#FA6E92');
      s += peony(28, 162, 13, '#C2183A', '#E0335A', '#F45C82');
      return s;
    }
    if (variant % 2 === 0) {
      s += bg(sky);
      s += peonyLeaf(16, 164, 26, -38, '#15683A') + peonyLeaf(102, 164, 26, 38, '#15683A') + peonyLeaf(14, 54, 22, -66, '#1E7A45') + peonyLeaf(104, 54, 22, 66, '#15683A');
      s += peony(44, 90, 32, '#C2183A', '#E0335A', '#F45C82');
      s += peony(94, 128, 22, '#D21C40', '#EC3A62', '#FA6E92');
      s += peony(22, 146, 17, '#C2183A', '#E0335A', '#F45C82');
    } else {
      s += bg(sky);
      s += peonyLeaf(22, 168, 26, -30, '#15683A') + peonyLeaf(94, 168, 26, 32, '#15683A') + peonyLeaf(20, 48, 22, -62, '#1E7A45') + peonyLeaf(100, 46, 22, 62, '#15683A');
      s += peony(64, 74, 28, '#D21C40', '#EC3A62', '#FA6E92');
      s += peony(32, 128, 24, '#C2183A', '#E0335A', '#F45C82');
      s += peony(94, 132, 20, '#C2183A', '#E0335A', '#F45C82');
    }
    return s;
  }

  function m7(kind, mode, variant) {
    var s = '', sky = '#ECEDC8';
    if (kind === 'yeol') {
      s += bg(sky);
      s += cloverSprig(28, 80, 1.12, -8, false) + cloverSprig(96, 78, 1.08, 12, true);
      s += p('M0,156 Q60,148 120,160 L120,184 L0,184 Z', '#8C9A3E', out(2.4));
      s += boar(72, 130, 1.15, false);
      return s;
    }
    if (kind === 'ttang') {
      s += bg(sky);
      s += p('M0,160 Q40,152 80,160 L80,184 L0,184 Z', '#8C9A3E', out(2.4));
      s += cloverSprig(30, 88, 1.15, -8, false) + cloverSprig(64, 140, 1.0, 10, true) + cloverSprig(48, 168, 0.85, 180, false);
      return s;
    }
    if (variant % 2 === 0) {
      s += bg(sky);
      s += p('M0,158 Q60,150 120,160 L120,184 L0,184 Z', '#8C9A3E', out(2.4));
      s += cloverSprig(32, 104, 1.3, -10, false) + cloverSprig(92, 100, 1.25, 14, true) + cloverSprig(60, 168, 1.12, 180, false);
    } else {
      s += bg(sky);
      s += p('M0,158 Q60,150 120,160 L120,184 L0,184 Z', '#8C9A3E', out(2.4));
      s += cloverSprig(26, 166, 1.22, -14, false) + cloverSprig(96, 166, 1.22, 14, true) + cloverSprig(62, 84, 1.2, 0, false);
      s += cloverSprig(64, 176, 0.8, 180, false);
    }
    return s;
  }

  function m8(kind, mode, variant) {
    var s = '', sky = '#F2DFB4';
    if (kind === 'gwang') {
      s += bg(sky);
      s += cloud(26, 82, 1.0) + cloud(96, 96, 0.8);
      s += moon(60, 52, 30);
      s += blackMountain(116);
      s += grassTicks('#0B0B0B');
      return s;
    }
    if (kind === 'yeol') {
      s += bg(sky);
      s += cloud(20, 72, 0.9) + cloud(98, 34, 0.75);
      s += blackMountain(134);
      s += silverGrass(18, 178, 0.95, false) + silverGrass(102, 178, 0.95, true);
      s += goose(28, 94, 0.86, -6, false) + goose(60, 58, 1.05, -10, false) + goose(94, 88, 0.78, -4, false);
      return s;
    }
    if (variant % 2 === 0) {
      s += bg(sky);
      s += cloud(24, 60, 0.9) + cloud(94, 44, 0.7);
      s += blackMountain(118);
      s += silverGrass(20, 178, 1.12, false) + silverGrass(98, 178, 1.12, true) + silverGrass(58, 180, 1.1, false);
    } else {
      s += bg(sky);
      s += cloud(38, 78, 1.0) + cloud(98, 42, 0.7);
      s += blackMountain(114);
      s += silverGrass(24, 180, 1.05, false) + silverGrass(96, 180, 1.05, true) + silverGrass(60, 182, 0.85, false);
      s += grassTicks('#0B0B0B');
    }
    return s;
  }

  function m9(kind, mode, variant) {
    var s = '', sky = '#F6E7C8';
    if (kind === 'yeol') {
      s += bg(sky);
      s += peonyLeaf(14, 144, 20, -40, '#15683A') + peonyLeaf(104, 148, 20, 40, '#15683A') + peonyLeaf(18, 62, 17, -70, '#1E7A45');
      s += chrys(34, 54, 25, 0) + chrys(92, 76, 21, 12) + chrys(64, 26, 14, 6);
      s += cup(42, 136, 1.05);
      return s;
    }
    if (kind === 'ttang') {
      s += bg(sky);
      s += peonyLeaf(14, 150, 20, -40, '#15683A') + peonyLeaf(62, 168, 18, 24, '#15683A') + peonyLeaf(16, 62, 17, -70, '#1E7A45');
      s += chrys(36, 60, 25, 0) + chrys(56, 112, 19, 12) + chrys(22, 128, 15, 6);
      return s;
    }
    if (variant % 2 === 0) {
      s += bg(sky);
      s += peonyLeaf(14, 158, 22, -40, '#15683A') + peonyLeaf(104, 158, 22, 40, '#15683A') + peonyLeaf(16, 50, 19, -68, '#1E7A45') + peonyLeaf(104, 50, 19, 68, '#15683A');
      s += chrys(42, 84, 30, 0) + chrys(92, 126, 22, 14) + chrys(22, 142, 17, 8);
    } else {
      s += bg(sky);
      s += peonyLeaf(20, 164, 22, -34, '#15683A') + peonyLeaf(98, 164, 22, 34, '#15683A') + peonyLeaf(20, 46, 19, -64, '#1E7A45') + peonyLeaf(100, 46, 19, 64, '#15683A');
      s += chrys(64, 68, 28, 6) + chrys(32, 124, 24, 0) + chrys(96, 130, 21, 14);
    }
    return s;
  }

  function m10(kind, mode, variant) {
    var s = '', sky = '#F5DFBE';
    if (kind === 'yeol') {
      s += bg(sky);
      s += branch('M-4,40 Q24,58 46,86 Q60,104 70,118', 5.5, '#4A2610');
      s += mapleLeaf(28, 38, 22, -16, '#D6301C') + mapleLeaf(72, 30, 20, 14, '#E8681A') + mapleLeaf(104, 56, 17, 30, '#F2A01E') + mapleLeaf(12, 84, 15, -30, '#E8681A') + mapleLeaf(106, 110, 14, 12, '#D6301C');
      s += deer(56, 112, 1.15, false);
      return s;
    }
    if (kind === 'ttang') {
      s += bg(sky);
      s += branch('M-4,44 Q22,60 42,86 Q54,104 62,120', 5.5, '#4A2610');
      s += mapleLeaf(26, 44, 20, -16, '#D6301C') + mapleLeaf(58, 84, 18, 14, '#E8681A') + mapleLeaf(24, 110, 16, -24, '#F2A01E') + mapleLeaf(54, 144, 16, 12, '#D6301C') + mapleLeaf(20, 162, 13, -10, '#E8681A');
      return s;
    }
    if (variant % 2 === 0) {
      s += bg(sky);
      s += branch('M-4,32 Q30,52 58,86 Q84,116 118,148', 6, '#4A2610');
      s += mapleLeaf(24, 40, 22, -18, '#D6301C') + mapleLeaf(62, 34, 22, 12, '#E8681A') + mapleLeaf(98, 52, 19, 28, '#F2A01E') + mapleLeaf(52, 94, 20, -8, '#E8681A') + mapleLeaf(90, 124, 19, 16, '#D6301C') + mapleLeaf(30, 140, 17, -26, '#F2A01E');
    } else {
      s += bg(sky);
      s += branch('M-4,120 Q26,94 54,70 Q86,44 118,34', 6, '#4A2610');
      s += mapleLeaf(22, 150, 20, -12, '#D6301C') + mapleLeaf(54, 130, 20, 10, '#E8681A') + mapleLeaf(28, 86, 19, -28, '#F2A01E') + mapleLeaf(72, 58, 21, 14, '#D6301C') + mapleLeaf(104, 40, 18, 26, '#E8681A') + mapleLeaf(94, 106, 17, 6, '#F2A01E');
    }
    return s;
  }

  function m11(kind, mode, variant) {
    var s = '';
    if (mode === 'ja') {
      /* 일본 11월 柳 */
      if (kind === 'gwang') {
        s += bg('#D3E2EC');
        s += branch('M14,184 Q18,132 26,96 Q32,64 44,34', 11, '#3A2A16');
        s += willow(44, 28, 1.0, false) + willow(70, 42, 0.8, false);
        s += rain('#5E86AE');
        s += scholar(70, 114, 1.1, '#2D7A4B');
        return s;
      }
      if (kind === 'yeol') {
        s += bg('#D3E2EC');
        s += branch('M-4,34 Q22,20 46,18 Q78,16 112,30', 9, '#3A2A16');
        s += willow(34, 24, 1.05, false) + willow(72, 20, 1.0, false) + willow(102, 30, 0.9, false);
        s += rain('#5E86AE');
        s += swallow(60, 104, 1.25, -10, false);
        s += oline('M14,162 Q28,150 42,162 Q56,174 70,162 Q84,150 98,162 Q106,170 112,162', INK, 8) + oline('M14,162 Q28,150 42,162 Q56,174 70,162 Q84,150 98,162 Q106,170 112,162', '#5C93D8', 4.5);
        return s;
      }
      if (kind === 'ttang') {
        s += bg('#D3E2EC');
        s += branch('M2,184 Q10,130 20,96 Q28,66 36,40', 10, '#3A2A16');
        s += willow(32, 34, 0.95, false);
        s += rain('#5E86AE');
        return s;
      }
      /* 11월 카스(雷) — 일본 하나후다 전통 검은 번개패 */
      s += bg('#121A22');
      s += cloud(26, 24, 0.95, '#284056') + cloud(98, 30, 0.8, '#284056');
      s += rain('#3E5E7E');
      s += p('M22,18 L52,68 L34,64 L60,116 L42,110 L66,158 L30,96 L46,100 L20,44 Z', '#FFD43A', out(2.8));
      s += p('M98,26 L82,70 L94,68 L80,112', 'none', ' stroke="#7FB0EA" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" fill="none"');
      s += oline('M14,160 Q32,150 50,160 Q68,170 86,158 Q98,150 108,158', '#3E5E7E', 4);
      return s;
    }
    /* 한국 11월 오동 + 봉황 */
    if (kind === 'gwang') {
      s += bg('#F5E6BC');
      s += cloud(24, 84, 0.9) + cloud(96, 40, 0.8);
      s += paulFlower(24, 30, 0.95, -16) + paulFlower(54, 20, 0.82, 0);
      s += paulLeaf(16, 150, 36, -34, '#0F5230') + paulLeaf(106, 152, 34, 32, '#125C36') + paulLeaf(106, 46, 26, 60, '#0F5230') + paulLeaf(16, 112, 22, -56, '#125C36');
      s += phoenix(58, 98, 1.05, false);
      return s;
    }
    if (kind === 'doublepi') {
      s += bg('#EAD8E8');
      s += paulLeaf(30, 100, 34, -24, '#8A2B5C', '#E0A0C0') + paulLeaf(88, 112, 32, 26, '#6E2350', '#D890B8') + paulLeaf(58, 54, 24, 2, '#9A3468', '#E8B0CC');
      s += paulLeaf(18, 42, 22, -50, '#6E2350', '#D890B8') + paulLeaf(104, 52, 22, 52, '#8A2B5C', '#E0A0C0') + paulLeaf(22, 158, 24, -24, '#8A2B5C', '#E0A0C0') + paulLeaf(98, 162, 22, 22, '#6E2350', '#D890B8');
      s += paulFlower(28, 32, 0.85, -18) + paulFlower(96, 36, 0.82, 18) + paulFlower(62, 132, 0.9, 0);
      s += seal2(94, 154, 14.5);
      return s;
    }
    if (variant % 2 === 0) {
      s += bg('#F4E4B8');
      s += paulLeaf(18, 62, 24, -54, '#125C36') + paulLeaf(104, 66, 24, 54, '#0F5230');
      s += paulLeaf(60, 88, 30, 2, '#0F5230') + paulLeaf(58, 50, 19, 4, '#125C36');
      s += paulLeaf(30, 122, 32, -28, '#125C36') + paulLeaf(92, 126, 32, 28, '#0F5230');
      s += paulLeaf(60, 162, 28, 0, '#125C36') + paulLeaf(18, 160, 22, -34, '#0F5230') + paulLeaf(104, 160, 22, 34, '#125C36');
      s += paulFlower(24, 34, 0.9, -16) + paulFlower(94, 38, 0.88, 18);
    } else {
      s += bg('#F4E4B8');
      s += paulLeaf(20, 76, 28, -44, '#0F5230') + paulLeaf(102, 78, 28, 44, '#125C36');
      s += paulLeaf(60, 110, 30, 4, '#125C36') + paulLeaf(60, 66, 18, 0, '#0F5230');
      s += paulLeaf(30, 146, 28, -30, '#125C36') + paulLeaf(92, 148, 28, 30, '#0F5230');
      s += paulLeaf(60, 170, 22, 0, '#0F5230') + paulLeaf(16, 160, 20, -40, '#125C36') + paulLeaf(104, 162, 20, 40, '#0F5230');
      s += paulFlower(26, 32, 0.88, -20) + paulFlower(62, 24, 0.8, 0) + paulFlower(98, 34, 0.86, 18);
    }
    return s;
  }

  function m12(kind, mode, variant) {
    var s = '';
    if (mode === 'ja') {
      /* 일본 12월 桐 + 봉황 */
      if (kind === 'gwang') {
        s += bg('#F7E9C4');
        s += paulFlower(26, 30, 0.9, -16) + paulFlower(58, 20, 0.8, 0) + paulFlower(92, 30, 0.9, 16);
        s += paulLeaf(20, 150, 32, -32, '#0F5230') + paulLeaf(102, 150, 32, 30, '#125C36');
        s += phoenix(58, 100, 1.05, false);
        return s;
      }
      s += bg('#F5ECD2');
      if (variant % 3 === 0) {
        s += paulLeaf(16, 62, 24, -50, '#0F5230') + paulLeaf(104, 62, 24, 50, '#125C36');
        s += paulLeaf(34, 120, 32, -28, '#125C36') + paulLeaf(88, 122, 32, 28, '#0F5230');
        s += paulLeaf(60, 162, 28, 0, '#125C36') + paulLeaf(20, 160, 22, -32, '#0F5230') + paulLeaf(102, 160, 22, 32, '#125C36');
        s += paulLeaf(60, 88, 27, 2, '#0F5230');
        s += paulFlower(26, 34, 0.88, -16) + paulFlower(96, 36, 0.86, 16);
      } else if (variant % 3 === 1) {
        s += paulLeaf(20, 74, 26, -46, '#125C36') + paulLeaf(102, 76, 26, 46, '#0F5230');
        s += paulLeaf(60, 108, 30, 2, '#0F5230');
        s += paulLeaf(30, 146, 28, -28, '#0F5230') + paulLeaf(92, 148, 28, 28, '#125C36');
        s += paulLeaf(60, 170, 22, 0, '#125C36') + paulLeaf(14, 150, 20, -40, '#125C36') + paulLeaf(106, 152, 20, 40, '#0F5230');
        s += paulFlower(28, 32, 0.86, -20) + paulFlower(60, 24, 0.78, 0) + paulFlower(96, 34, 0.84, 18);
      } else {
        s += paulLeaf(18, 68, 26, -52, '#0F5230') + paulLeaf(102, 68, 26, 52, '#125C36');
        s += paulLeaf(42, 106, 28, -24, '#125C36') + paulLeaf(84, 110, 28, 26, '#0F5230');
        s += paulLeaf(24, 150, 28, -28, '#0F5230') + paulLeaf(96, 152, 28, 30, '#125C36');
        s += paulLeaf(60, 168, 22, 0, '#125C36');
        s += paulFlower(26, 34, 0.86, -18) + paulFlower(66, 26, 0.78, 4) + paulFlower(98, 42, 0.84, 20);
      }
      return s;
    }
    /* 한국 12월 비 : 버드나무 + 비 + 우산 쓴 선비 / 제비 / 비띠 / 쌍피(소용돌이·북) */
    if (kind === 'doublepi') {
      s += drumSwirl();
      s += seal2(94, 34, 14.5);
      return s;
    }
    if (kind === 'gwang') {
      s += bg('#D3E2EC');
      s += e(60, 170, 52, 9, '#A9C8E2', out(2.2));
      s += branch('M14,184 Q18,132 26,96 Q32,64 44,36', 11, '#3A2A16');
      s += branch('M30,84 Q48,62 70,48', 5, '#3A2A16');
      s += willow(44, 30, 1.0, false) + willow(70, 44, 0.8, false);
      s += rain('#5E86AE');
      s += frog(24, 154, 1.05, false);
      s += scholar(70, 114, 1.1, '#C81C1C');
      return s;
    }
    if (kind === 'yeol') {
      s += bg('#D3E2EC');
      s += branch('M-4,34 Q22,20 46,18 Q78,16 112,30', 9, '#3A2A16');
      s += willow(34, 24, 1.05, false) + willow(72, 20, 1.0, false) + willow(102, 30, 0.9, false);
      s += rain('#5E86AE');
      s += swallow(60, 104, 1.25, -10, false);
      s += oline('M14,162 Q28,150 42,162 Q56,174 70,162 Q84,150 98,162 Q106,170 112,162', INK, 8) + oline('M14,162 Q28,150 42,162 Q56,174 70,162 Q84,150 98,162 Q106,170 112,162', '#5C93D8', 4.5);
      return s;
    }
    /* ttang(비띠) */
    s += bg('#D3E2EC');
    s += branch('M2,184 Q10,130 20,96 Q28,66 36,40', 10, '#3A2A16');
    s += branch('M22,92 Q40,74 58,64', 4.5, '#3A2A16');
    s += willow(32, 34, 0.95, false) + willow(58, 52, 0.72, false);
    s += rain('#5E86AE');
    return s;
  }

  var MONTH_NAMES = {
    ko: ['송학', '매조', '벚꽃', '흑싸리', '난초', '모란', '홍싸리', '공산', '국진', '단풍', '오동', '비'],
    ja: ['松', '梅', '桜', '藤', '菖蒲', '牡丹', '萩', '芒', '菊', '紅葉', '柳', '桐']
  };
  var LABELS = {
    ko: { hong: '홍단', cheong: '청단', cho: '초단', bi: '비띠', gwang: '光' },
    ja: { hong: '赤短', cheong: '青短', cho: '短冊', bi: '短冊', gwang: '光' }
  };

  function art(m, kind, mode, variant) {
    if (m === 1) return m1(kind, mode, variant);
    if (m === 2) return m2(kind, mode, variant);
    if (m === 3) return m3(kind, mode, variant);
    if (m === 4) return m4(kind, mode, variant);
    if (m === 5) return m5(kind, mode, variant);
    if (m === 6) return m6(kind, mode, variant);
    if (m === 7) return m7(kind, mode, variant);
    if (m === 8) return m8(kind, mode, variant);
    if (m === 9) return m9(kind, mode, variant);
    if (m === 10) return m10(kind, mode, variant);
    if (m === 11) return m11(kind, mode, variant);
    return m12(kind, mode, variant);
  }

  /* ---------- 띠(탄자쿠) ---------- */
  function ribbon(origKind, card, labels) {
    var tc = card.tc || card.tk || 'hong';
    var txt = '', col = RED, dk = DRED;
    if (origKind === 'ttang') {
      if (tc === 'cheong') { col = '#1E4FA8'; dk = '#12306E'; txt = labels.cheong; }
      else if (tc === 'cho') { col = '#157A45'; dk = '#0B4A2A'; txt = labels.cho; }
      else if (tc === 'bi') { col = '#D51E1A'; dk = '#8E1010'; txt = labels.bi; }
      else { col = '#D51E1A'; dk = '#8E1010'; txt = labels.hong; }
    } else if (origKind === 'tanzaku') {
      var tk = card.tk || 'normal';
      if (tk === 'ao') { col = '#1E4FA8'; dk = '#12306E'; txt = labels.cheong; }
      else if (tk === 'aka') { col = '#D51E1A'; dk = '#8E1010'; txt = labels.hong; }
      else { col = '#E2533C'; dk = '#9E3020'; txt = labels.cho; }
    } else return '';
    var x = 77, y = 14, w = 31, h = 150, cx = x + w / 2;
    var g = '<g class="hw-ribbon">';
    g += '<rect x="' + (x + 2) + '" y="' + (y + 2) + '" width="' + w + '" height="' + h + '" rx="3" fill="rgba(16,12,8,.28)"/>';
    g += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="3" fill="' + col + '" stroke="#111" stroke-width="3"/>';
    g += '<rect x="' + (x + 3.5) + '" y="' + (y + 3.5) + '" width="4" height="' + (h - 7) + '" fill="' + dk + '" opacity=".55"/>';
    g += '<rect x="' + (x + w - 8) + '" y="' + (y + 3.5) + '" width="2.6" height="' + (h - 7) + '" fill="#FFFFFF" opacity=".22"/>';
    g += '<rect x="' + (x + 5) + '" y="' + (y + 6) + '" width="' + (w - 10) + '" height="' + (h - 12) + '" rx="1.5" fill="none" stroke="rgba(255,244,214,.75)" stroke-width="1.2"/>';
    g += '<path d="M' + x + ',' + (y + 22) + ' L' + (x + w) + ',' + (y + 22) + '" stroke="rgba(16,12,8,.45)" stroke-width="1.6"/>';
    g += '<path d="M' + (x + w - 10) + ',' + y + ' L' + (x + w) + ',' + y + ' L' + (x + w) + ',' + (y + 10) + ' Z" fill="rgba(255,255,255,.25)"/>';
    var chars = String(txt).split('');
    for (var i = 0; i < chars.length; i++) {
      var ty = chars.length === 1 ? (y + h / 2 + 8) : (y + 72 + i * 52);
      g += '<text x="' + cx + '" y="' + ty + '" text-anchor="middle" font-size="23" font-weight="900" fill="#FFF7E2" stroke="' + dk + '" stroke-width="0.6" style="font-family:' + SERIF + ';paint-order:stroke" transform="rotate(-3 ' + cx + ' ' + ty + ')">' + esc(chars[i]) + '</text>';
    }
    g += '<circle cx="' + cx + '" cy="' + (y + 38) + '" r="2.2" fill="#FFF7E2" opacity=".85"/><circle cx="' + cx + '" cy="' + (y + h - 22) + '" r="2.2" fill="#FFF7E2" opacity=".85"/>';
    g += '</g>';
    return g;
  }

  function sealGwang() {
    return '<g class="hw-gwang">' + c(99, 151, 14.8, '#FFD45C', out(2.4)) + c(99, 151, 11.4, '#D51E1A', out(1.4)) + text(99, 156, '光', 13.6, '#FFF6DC', '') + '</g>';
  }
  function seal2(x, y, r) {
    return '<g class="hw-double">' + c(x, y, r, '#FFD45C', out(2.6)) + c(x, y, r * 0.78, '#D51E1A', out(1.6)) + text(x, y + r * 0.36, '2', (r * 1.05).toFixed(1), '#FFF6DC', '') + '</g>';
  }

  A.MONTH_NAMES = MONTH_NAMES;
  A.LABELS = LABELS;

  A.svg = function (card, opt) {
    opt = opt || {};
    var mode = opt.mode || 'ko';
    var labels = LABELS[mode] || LABELS.ko;
    var kind = card.kind;
    var m = card.m;
    /* 하나후다 kind 호환: tane=열끗, tanzaku=띠, kasu=피 */
    var akind = kind;
    if (akind === 'tane') akind = 'yeol';
    if (akind === 'tanzaku') akind = 'ttang';
    if (akind === 'kasu') akind = 'pi';
    var variant = (card.variant != null ? card.variant : (card.id || 0)) | 0;
    var uid = 'hwc' + (++UID);
    var body = art(m, akind, mode, variant);
    var rib = (kind === 'ttang' || kind === 'tanzaku') ? ribbon(kind, card, labels) : '';
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" class="hwsvg" preserveAspectRatio="xMidYMid meet" aria-hidden="true" data-hwa-month="' + m + '" data-hwa-kind="' + esc(kind) + '">';
    s += '<defs><clipPath id="' + uid + '"><rect x="4" y="4" width="112" height="172" rx="7"/></clipPath></defs>';
    s += '<rect x="0" y="0" width="120" height="180" rx="10" fill="#FBF2DB"/>';
    s += '<g clip-path="url(#' + uid + ')">' + body + rib + '</g>';
    /* 두꺼운 검정 프레임 */
    s += '<rect x="2.6" y="2.6" width="114.8" height="174.8" rx="8" fill="none" stroke="#111" stroke-width="5.2"/>';
    /* 월 숫자 배지 (작게, 왼쪽 위) */
    s += '<g class="hw-month"><rect x="7.5" y="7.5" width="22" height="18" rx="5" fill="#111" stroke="#FFD45C" stroke-width="1.2"/>' + text(18.5, 21.2, String(m), 12, '#FFF6DC', '') + '</g>';
    /* 광 인장 */
    if (kind === 'gwang') s += sealGwang();
    s += '</svg>';
    return s;
  };

  A.backSvg = function () {
    var petals = '';
    for (var i = 0; i < 5; i++) {
      var a = (i * 72 - 90) * Math.PI / 180;
      petals += '<g transform="translate(' + (Math.cos(a) * 15).toFixed(1) + ',' + (Math.sin(a) * 15).toFixed(1) + ') rotate(' + (i * 72) + ')"><ellipse cx="0" cy="-8" rx="8" ry="11" fill="#D51E1A" stroke="#FFD45C" stroke-width="1.8"/></g>';
    }
    return '<svg viewBox="0 0 120 180" class="hwsvg" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
      '<rect x="0" y="0" width="120" height="180" rx="10" fill="#B3201B"/>' +
      '<rect x="2.6" y="2.6" width="114.8" height="174.8" rx="8" fill="#B3201B" stroke="#111" stroke-width="5.2"/>' +
      '<rect x="9" y="9" width="102" height="162" rx="5" fill="none" stroke="#FFD45C" stroke-width="2" stroke-dasharray="6 4"/>' +
      '<g transform="translate(60,90)"><circle cx="0" cy="0" r="31" fill="#8E1010" stroke="#FFD45C" stroke-width="2.4"/>' + petals +
      '<circle cx="0" cy="0" r="9" fill="#FFD45C" stroke="#111" stroke-width="1.8"/><circle cx="0" cy="0" r="4" fill="#B3201B"/></g>' +
      '<g fill="#FFD45C" opacity=".9"><circle cx="22" cy="22" r="2.4"/><circle cx="98" cy="22" r="2.4"/><circle cx="22" cy="158" r="2.4"/><circle cx="98" cy="158" r="2.4"/></g></svg>';
  };

  /* 섯다 카드 스펙: s=0 그림패(1·3·8월 광, 나머지 열끗), s=1 피 */
  A.seotdaCard = function (c, i) {
    var m = c.m, s = c.s;
    var kind;
    if (s === 0) kind = (m === 1 || m === 3 || m === 8) ? 'gwang' : 'yeol';
    else kind = 'pi';
    var tc = { 1: 'hong', 2: 'hong', 3: 'hong', 4: 'cho', 5: 'cho', 6: 'cheong', 7: 'cho', 9: 'cheong', 10: 'cheong' }[m];
    return { m: m, kind: kind, tc: tc, variant: (i || 0) + s };
  };
})();
