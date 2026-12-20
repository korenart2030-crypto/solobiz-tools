/* GAMEOK 4탄 — 정통 비주얼 SVG 아트 라이브러리 (저작권 0% · 전부 자체 벡터 창작)
   · 화투/하나후다 48장 정통 도안 (송학·매조·벚꽃·흑싸리·난초·모란·홍싸리·공산·국진·단풍·오동/柳·비/桐)
   · 장기 팔각 나무알 · 쇼기 오각 나무말 · 상치 원형 나무알 · 체스 스타운턴 기물 · 마작패(萬筒索字)
   · 트럼프 52장 (J/Q/K 궁정 도안) · 보드 배경(궁성 대각선·楚河漢界·나뭇결)                          */
(function () {
  'use strict';
  var KP = window.KP = window.KP || {};
  var A = KP.art = {};

  /* =====================================================================
     1) 화투 / 하나후다 48장 — 정통 도안
     ===================================================================== */
  var MOTIF = {
    ko: { 1: 'pine', 2: 'plum', 3: 'cherry', 4: 'wisteria', 5: 'iris', 6: 'peony', 7: 'bushclover', 8: 'pampas', 9: 'chrys', 10: 'maple', 11: 'paulownia', 12: 'willow' },
    ja: { 1: 'pine', 2: 'plum', 3: 'cherry', 4: 'wisteria', 5: 'iris', 6: 'peony', 7: 'bushclover', 8: 'pampas', 9: 'chrys', 10: 'maple', 11: 'willow', 12: 'paulownia' }
  };
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function g12(x, y, r, fill, extra) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '"' + (extra || '') + '/>'; }
  function blossom(x, y, r, c1, c2) {
    var s = '';
    for (var i = 0; i < 5; i++) {
      var a = (-90 + i * 72) * Math.PI / 180;
      s += g12(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.78, c1);
    }
    return s + g12(x, y, r * 0.42, c2 || '#FFE27A');
  }
  function mapleLeaf(x, y, s, c) {
    return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')" fill="' + c + '">' +
      '<polygon points="0,-18 5,-7 15,-11 9,0 18,4 7,7 9,17 0,11 -9,17 -7,7 -18,4 -9,0 -15,-11 -5,-7"/>' +
      '<rect x="-1.2" y="14" width="2.4" height="12" fill="#7A4A2A"/></g>';
  }
  function pineBase() {
    var s = '<path d="M28 108 C34 82 42 66 58 44" fill="none" stroke="#7A4A2A" stroke-width="6" stroke-linecap="round"/>';
    s += '<path d="M40 78 C34 74 28 74 22 76" fill="none" stroke="#7A4A2A" stroke-width="3.4" stroke-linecap="round"/>';
    s += '<ellipse cx="34" cy="62" rx="22" ry="10" fill="#1F8A55"/>';
    s += '<ellipse cx="64" cy="46" rx="22" ry="10" fill="#1F8A55"/>';
    s += '<ellipse cx="56" cy="70" rx="26" ry="11" fill="#249A60"/>';
    s += '<ellipse cx="40" cy="56" rx="16" ry="5" fill="#3FB47A" opacity=".75"/>';
    s += '<ellipse cx="64" cy="40" rx="15" ry="4.5" fill="#3FB47A" opacity=".75"/>';
    s += '<ellipse cx="58" cy="64" rx="18" ry="4.5" fill="#3FB47A" opacity=".75"/>';
    return s;
  }
  function crane(x, y, sc) {
    return '<g transform="translate(' + x + ',' + y + ') scale(' + sc + ')">' +
      '<path d="M-16 6 Q0 -6 16 2 Q8 12 -6 12 Z" fill="#FFFDF4" stroke="#2B2B2B" stroke-width="1.4"/>' +
      '<path d="M6 2 Q16 -10 18 -22 Q20 -24 22 -22 Q20 -10 14 4 Z" fill="#FFFDF4" stroke="#2B2B2B" stroke-width="1.3"/>' +
      '<path d="M14 -22 Q22 -28 26 -22 Q20 -18 14 -22 Z" fill="#2B2B2B"/>' +
      g12(20, -24, 2.2, '#D64545') +
      '<polygon points="24,-22 32,-20 24,-18" fill="#F2B23A"/>' +
      '<path d="M-16 6 L-28 2 L-22 10 L-30 14 L-14 12 Z" fill="#2B2B2B"/>' +
      '<path d="M-2 12 L-4 26 M6 12 L8 26" stroke="#6B5A3A" stroke-width="1.6" stroke-linecap="round"/>' +
      '</g>';
  }
  function motifBase(motif) {
    var s = '';
    if (motif === 'pine') {
      s += pineBase();
    } else if (motif === 'plum') {
      s += '<path d="M8 98 Q34 74 54 60 Q72 50 94 44" fill="none" stroke="#5A3A28" stroke-width="4.4" stroke-linecap="round"/>';
      s += '<path d="M46 65 Q52 46 44 30" fill="none" stroke="#5A3A28" stroke-width="3" stroke-linecap="round"/>';
      s += blossom(30, 76, 9, '#E8577A', '#FFE27A') + blossom(52, 54, 10, '#F06A8A', '#FFE27A');
      s += blossom(74, 46, 9, '#E8577A', '#FFE27A') + blossom(44, 34, 7, '#F58FA7', '#FFE27A');
      s += g12(62, 74, 4.2, '#F58FA7') + g12(84, 62, 3.6, '#F58FA7');
    } else if (motif === 'cherry') {
      s += '<path d="M6 92 Q34 70 52 56 Q70 46 96 40" fill="none" stroke="#5A3A28" stroke-width="4.2" stroke-linecap="round"/>';
      s += '<path d="M40 64 Q46 50 38 34" fill="none" stroke="#5A3A28" stroke-width="2.8" stroke-linecap="round"/>';
      s += blossom(28, 72, 11, '#F7A8C4', '#D64545') + blossom(52, 54, 12, '#FBD3E1', '#D64545');
      s += blossom(74, 46, 10, '#F7A8C4', '#D64545') + blossom(44, 36, 9, '#FBD3E1', '#D64545');
      s += g12(62, 72, 4.5, '#F7A8C4') + g12(86, 58, 4, '#FBD3E1');
    } else if (motif === 'wisteria') {
      s += '<path d="M8 18 Q50 6 92 18" fill="none" stroke="#2E6B3E" stroke-width="4.4" stroke-linecap="round"/>';
      s += '<g fill="#2E8A55"><ellipse cx="18" cy="26" rx="12" ry="6" transform="rotate(-24 18 26)"/>' +
        '<ellipse cx="82" cy="26" rx="12" ry="6" transform="rotate(24 82 26)"/></g>';
      var cols = ['#3D2F66', '#57469A', '#7A68C4'];
      for (var c = 0; c < 3; c++) {
        var cx = [30, 50, 70][c];
        for (var i = 0; i < 7; i++) {
          s += '<ellipse cx="' + (cx + Math.sin(i * 0.9) * 3) + '" cy="' + (28 + i * 9.5) + '" rx="' + (9 - i * 0.7) + '" ry="4.6" fill="' + cols[i % 3] + '"/>';
        }
      }
    } else if (motif === 'iris') {
      s += '<path d="M46 110 Q40 74 36 34 M52 110 Q54 74 58 30 M60 110 Q70 80 80 46 M40 110 Q28 84 20 60" fill="none" stroke="#2E7A4B" stroke-width="5" stroke-linecap="round"/>';
      var fl = function (x, y, sc) {
        return '<g transform="translate(' + x + ',' + y + ') scale(' + sc + ')">' +
          '<ellipse cx="0" cy="-10" rx="6" ry="11" fill="#5B6BD6"/><ellipse cx="-10" cy="2" rx="10" ry="6" fill="#7C8AE6" transform="rotate(-24 -10 2)"/>' +
          '<ellipse cx="10" cy="2" rx="10" ry="6" fill="#7C8AE6" transform="rotate(24 10 2)"/>' +
          '<ellipse cx="0" cy="8" rx="6" ry="8" fill="#4A58C2"/><path d="M0 -4 L0 8" stroke="#F6D743" stroke-width="2.4" stroke-linecap="round"/></g>';
      };
      s += fl(34, 44, 1) + fl(64, 40, 1.1) + fl(78, 60, 0.8);
    } else if (motif === 'peony') {
      s += '<g fill="#2E8A55"><ellipse cx="20" cy="74" rx="18" ry="8" transform="rotate(-28 20 74)"/>' +
        '<ellipse cx="80" cy="74" rx="18" ry="8" transform="rotate(28 80 74)"/><ellipse cx="50" cy="92" rx="20" ry="8"/></g>';
      s += g12(50, 58, 22, '#E8577A') + g12(38, 52, 16, '#F06A8A') + g12(62, 52, 16, '#F06A8A') +
        g12(50, 44, 15, '#F58FA7') + g12(50, 58, 12, '#FBD3E1') + g12(50, 58, 6, '#F6D743');
      s += '<path d="M30 62 Q36 54 44 58 M70 62 Q64 54 56 58" stroke="#C8375A" stroke-width="1.6" fill="none"/>';
    } else if (motif === 'bushclover') {
      s += '<path d="M22 110 Q30 70 52 34 M50 110 Q52 70 50 30 M78 110 Q70 72 46 40" fill="none" stroke="#398A4E" stroke-width="3.6" stroke-linecap="round"/>';
      var pts = [[52, 34], [42, 46], [60, 46], [36, 58], [50, 58], [64, 58], [30, 70], [44, 72], [58, 72], [72, 70], [36, 84], [52, 84], [68, 84], [46, 96], [60, 96]];
      for (var q = 0; q < pts.length; q++) s += g12(pts[q][0], pts[q][1], 4.6, q % 2 ? '#F06A8A' : '#E8577A');
    } else if (motif === 'pampas') {
      s += '<path d="M18 110 Q26 76 20 40 M36 110 Q40 76 36 36 M54 110 Q58 76 62 32 M72 110 Q76 78 82 44 M86 110 Q86 84 90 60" fill="none" stroke="#7E9A5E" stroke-width="3.6" stroke-linecap="round"/>';
      s += '<g stroke="#E4D8B0" stroke-width="4" stroke-linecap="round" fill="none">' +
        '<path d="M20 40 Q14 28 18 16 M36 36 Q32 24 38 12 M62 32 Q60 20 66 10 M82 44 Q80 34 86 26"/></g>';
      s += '<g stroke="#B9C79C" stroke-width="1.6" fill="none"><path d="M14 110 Q24 84 14 56"/><path d="M64 110 Q72 84 68 56"/></g>';
    } else if (motif === 'chrys') {
      s += '<g stroke="#2E8A55" stroke-width="4" fill="none"><path d="M52 108 Q46 84 40 62"/><path d="M56 108 Q70 88 78 70"/></g>';
      s += '<g fill="#2E8A55"><ellipse cx="24" cy="80" rx="14" ry="6" transform="rotate(-26 24 80)"/><ellipse cx="82" cy="88" rx="14" ry="6" transform="rotate(22 82 88)"/></g>';
      var ch = function (x, y, r) {
        var g = g12(x, y, r, '#F6C93A');
        for (var i = 0; i < 10; i++) { var a = i * 36 * Math.PI / 180; g += g12(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.34, i % 2 ? '#FFF6D0' : '#FFE27A'); }
        return g + g12(x, y, r * 0.3, '#E49A1E');
      };
      s += ch(40, 56, 19) + ch(74, 68, 15);
    } else if (motif === 'maple') {
      s += '<path d="M6 96 Q34 70 52 56 Q72 46 96 40" fill="none" stroke="#6B4326" stroke-width="4.2" stroke-linecap="round"/>';
      s += mapleLeaf(34, 62, 1.25, '#E4582B') + mapleLeaf(64, 44, 1.1, '#F28C28') + mapleLeaf(80, 66, 0.95, '#C8372D') + mapleLeaf(44, 84, 0.8, '#F2B23A');
    } else if (motif === 'paulownia') {
      s += '<path d="M50 110 Q48 74 52 34" fill="none" stroke="#4E6B3A" stroke-width="5" stroke-linecap="round"/>';
      s += '<g fill="#2E8A55"><ellipse cx="28" cy="72" rx="20" ry="9" transform="rotate(-28 28 72)"/><ellipse cx="72" cy="72" rx="20" ry="9" transform="rotate(28 72 72)"/></g>';
      s += '<g fill="#3FA56A"><ellipse cx="32" cy="70" rx="13" ry="5" transform="rotate(-28 32 70)"/><ellipse cx="68" cy="70" rx="13" ry="5" transform="rotate(28 68 70)"/></g>';
      s += '<g fill="#8C6BD6"><ellipse cx="36" cy="40" rx="6" ry="9"/><ellipse cx="50" cy="30" rx="6" ry="9"/><ellipse cx="64" cy="40" rx="6" ry="9"/></g>';
      s += '<g fill="#B79AEA"><ellipse cx="43" cy="34" rx="4" ry="6"/><ellipse cx="57" cy="34" rx="4" ry="6"/></g>';
    } else if (motif === 'willow') {
      s += '<path d="M8 14 Q50 4 92 14" fill="none" stroke="#4E7A3E" stroke-width="4.4" stroke-linecap="round"/>';
      s += '<g stroke="#4E8A4A" stroke-width="2.4" fill="none" stroke-linecap="round">' +
        '<path d="M20 14 Q14 44 22 78"/><path d="M34 12 Q30 46 36 86"/><path d="M50 10 Q46 44 52 82"/>' +
        '<path d="M66 12 Q70 46 64 86"/><path d="M82 14 Q86 46 78 76"/></g>';
      s += '<g fill="#7FB36A"><ellipse cx="18" cy="34" rx="2.4" ry="5" transform="rotate(-20 18 34)"/><ellipse cx="28" cy="46" rx="2.4" ry="5" transform="rotate(20 28 46)"/>' +
        '<ellipse cx="44" cy="36" rx="2.4" ry="5" transform="rotate(-16 44 36)"/><ellipse cx="58" cy="48" rx="2.4" ry="5" transform="rotate(18 58 48)"/>' +
        '<ellipse cx="72" cy="38" rx="2.4" ry="5" transform="rotate(-18 72 38)"/><ellipse cx="84" cy="52" rx="2.4" ry="5" transform="rotate(16 84 52)"/></g>';
      s += '<g stroke="#6FA8DC" stroke-width="1.8" stroke-linecap="round"><line x1="12" y1="42" x2="8" y2="54"/><line x1="30" y1="62" x2="26" y2="74"/>' +
        '<line x1="48" y1="40" x2="44" y2="52"/><line x1="70" y1="64" x2="66" y2="76"/><line x1="90" y1="44" x2="86" y2="56"/></g>';
    }
    return s;
  }
  function motifExtra(motif, kind, tc, tk) {
    var s = '';
    if (motif === 'pine' && kind === 'gwang') {
      s += g12(72, 30, 12, '#E4493A') + crane(56, 68, 0.82);
    }
    if (motif === 'plum' && (kind === 'yeol' || kind === 'tane')) {
      s += '<g transform="translate(64,50)">' +
        '<ellipse cx="0" cy="0" rx="13" ry="9" fill="#8B9A4B"/><ellipse cx="2" cy="4" rx="9" ry="5" fill="#F2EAC8"/>' +
        '<ellipse cx="-6" cy="-2" rx="7" ry="4" fill="#6E7C38" transform="rotate(-24 -6 -2)"/>' +
        g12(10, -6, 5.4, '#A2AF58') + g12(13, -7, 1.4, '#1C1C1C') +
        '<polygon points="16,-6 23,-4 16,-2" fill="#E8A020"/><ellipse cx="11" cy="0" rx="3.4" ry="2.2" fill="#F6D743"/>' +
        '<path d="M-12 2 L-24 8 L-20 0 Z" fill="#6E7C38"/></g>';
    }
    if (motif === 'cherry' && kind === 'gwang') {
      s += '<g><rect x="4" y="4" width="92" height="24" rx="4" fill="#2B2B33"/>';
      for (var i = 0; i < 6; i++) s += '<rect x="' + (8 + i * 15) + '" y="4" width="7.5" height="24" fill="#C8372D"/>';
      s += '<rect x="4" y="25" width="92" height="4" fill="#FFF6D8"/>' +
        '<path d="M6 29 h10 l-5 12z M50 29 h10 l-5 12z M84 29 h10 l-5 12z" fill="#FFF6D8"/></g>';
    }
    if (motif === 'wisteria' && (kind === 'yeol' || kind === 'tane')) {
      s += g12(24, 30, 8, '#FFF3C4') + '<path d="M24 22 A8 8 0 1 0 24 38 A6 6 0 1 1 24 22Z" fill="#FFF9E9"/>';
      s += '<g transform="translate(66,78)"><path d="M-18 4 Q-4 -8 14 -2 Q22 2 16 8 Q0 14 -14 12 Z" fill="#4F6D8A"/>' +
        '<path d="M-18 4 Q-26 -4 -30 2 L-18 8 Z" fill="#3D5872"/><path d="M16 8 L30 14 L14 12 Z" fill="#3D5872"/>' +
        '<path d="M-14 12 Q-4 18 8 14" fill="none" stroke="#FFF6D8" stroke-width="2"/>' + g12(12, -1, 1.8, '#F6D743') + '</g>';
    }
    if (motif === 'iris' && (kind === 'yeol' || kind === 'tane')) {
      s += '<g transform="translate(0,58)"><rect x="6" y="26" width="88" height="5" rx="2" fill="#C98A3E"/>' +
        '<polygon points="6,26 20,14 32,26" fill="#D9A052"/><polygon points="32,26 46,16 58,26" fill="#C98A3E"/>' +
        '<polygon points="58,26 72,14 86,26" fill="#D9A052"/><rect x="10" y="34" width="80" height="4" rx="2" fill="#6FA8DC" opacity=".6"/></g>';
    }
    if (motif === 'peony' && (kind === 'yeol' || kind === 'tane')) {
      s += '<g transform="translate(70,32)"><ellipse cx="-6" cy="0" rx="9" ry="7" fill="#3FA7D6" transform="rotate(-24 -6 0)"/>' +
        '<ellipse cx="6" cy="0" rx="9" ry="7" fill="#5BC0E8" transform="rotate(24 6 0)"/>' +
        '<ellipse cx="-4" cy="8" rx="6" ry="5" fill="#2E86B8" transform="rotate(-16 -4 8)"/><ellipse cx="4" cy="8" rx="6" ry="5" fill="#3FA7D6" transform="rotate(16 4 8)"/>' +
        '<rect x="-1.2" y="-6" width="2.4" height="18" rx="1.2" fill="#3B2E1E"/></g>';
      s += '<g transform="translate(28,36) scale(.8)"><ellipse cx="-6" cy="0" rx="9" ry="7" fill="#F2B23A" transform="rotate(-24 -6 0)"/>' +
        '<ellipse cx="6" cy="0" rx="9" ry="7" fill="#F6C93A" transform="rotate(24 6 0)"/>' +
        '<ellipse cx="-4" cy="8" rx="6" ry="5" fill="#E49A1E" transform="rotate(-16 -4 8)"/><ellipse cx="4" cy="8" rx="6" ry="5" fill="#F2B23A" transform="rotate(16 4 8)"/>' +
        '<rect x="-1.2" y="-6" width="2.4" height="18" rx="1.2" fill="#3B2E1E"/></g>';
    }
    if (motif === 'bushclover' && (kind === 'yeol' || kind === 'tane')) {
      s += '<g transform="translate(60,82)"><ellipse cx="0" cy="0" rx="22" ry="13" fill="#8A5A35"/>' +
        '<ellipse cx="14" cy="4" rx="10" ry="7" fill="#9B6A44"/>' +
        '<ellipse cx="-4" cy="-6" rx="14" ry="4" fill="#6B4326"/>' +
        '<path d="M-20 8 l-4 8 M-8 11 l0 8 M8 11 l0 8 M20 8 l4 8" stroke="#6B4326" stroke-width="4" stroke-linecap="round"/>' +
        '<path d="M22 2 q6 4 2 10" stroke="#FFF6D8" stroke-width="2.6" fill="none" stroke-linecap="round"/>' +
        '<circle cx="15" cy="2" r="1.6" fill="#1C1C1C"/><path d="M-22 -2 q-6 -4 -8 2" stroke="#6B4326" stroke-width="2.4" fill="none"/></g>';
    }
    if (motif === 'pampas' && kind === 'gwang') {
      s += '<rect x="4" y="4" width="92" height="58" rx="5" fill="#C8372D"/>' +
        g12(64, 34, 21, '#FFF3C4') + g12(64, 34, 24, 'rgba(255,255,255,.16)') +
        '<path d="M4 96 Q28 78 50 84 Q74 74 96 94 L96 112 L4 112 Z" fill="#1F1F24"/>';
    }
    if (motif === 'pampas' && (kind === 'yeol' || kind === 'tane')) {
      s += '<g stroke="#2B2B33" stroke-width="3" fill="none" stroke-linecap="round">' +
        '<path d="M34 30 q6 -6 12 0 q6 -6 12 0"/><path d="M52 20 q5 -5 10 0 q5 -5 10 0"/><path d="M22 22 q4 -4 8 0 q4 -4 8 0"/></g>';
    }
    if (motif === 'chrys' && (kind === 'yeol' || kind === 'tane')) {
      s += '<g transform="translate(52,80)">' +
        '<path d="M-22 -2 Q-20 12 0 14 Q20 12 22 -2 Z" fill="#C8372D" stroke="#8A1F1A" stroke-width="1.6"/>' +
        '<rect x="-22" y="-6" width="44" height="6" rx="3" fill="#E8A020"/>' +
        '<text x="0" y="9" text-anchor="middle" font-size="11" font-weight="900" fill="#FFF6D8" class="glyph-trad">壽</text></g>';
    }
    if (motif === 'maple' && (kind === 'yeol' || kind === 'tane')) {
      s += '<g transform="translate(58,78)"><ellipse cx="0" cy="0" rx="20" ry="12" fill="#A0672F"/>' +
        '<ellipse cx="-14" cy="-10" rx="8" ry="7" fill="#A0672F"/>' +
        '<path d="M-18 -14 q-2 -10 -8 -12 M-12 -16 q0 -10 6 -14 M-8 -16 q4 -8 12 -8" stroke="#6B4326" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
        '<ellipse cx="14" cy="4" rx="8" ry="5" fill="#D9A066"/>' +
        '<circle cx="10" cy="2" r="1.6" fill="#1C1C1C"/>' +
        '<path d="M-14 10 l-2 10 M-4 12 l0 10 M8 12 l0 10 M18 8 l2 10" stroke="#6B4326" stroke-width="4" stroke-linecap="round"/>' +
        '<circle cx="-2" cy="-4" r="2" fill="#FFF6D8"/><circle cx="6" cy="-6" r="1.8" fill="#FFF6D8"/></g>';
      s += mapleLeaf(22, 44, 0.75, '#E4582B');
    }
    if (motif === 'paulownia' && kind === 'gwang') {
      s += '<g transform="translate(58,44)">' +
        '<path d="M-10 18 Q0 -8 14 -26 Q18 -28 18 -22 Q10 -8 4 18 Z" fill="#E8A020" stroke="#9A6B12" stroke-width="1.4"/>' +
        '<path d="M2 2 Q20 -10 30 4 Q18 8 8 14 Z" fill="#D64545"/><path d="M2 10 Q18 6 24 20 Q10 18 0 18 Z" fill="#F2B23A"/>' +
        g12(12, -22, 4.6, '#D64545') + g12(15, -23, 1.4, '#1C1C1C') +
        '<polygon points="18,-22 26,-20 18,-17" fill="#F6D743"/>' +
        '<path d="M-12 18 Q-26 30 -20 40 M-16 18 Q-30 22 -34 32 M-8 18 Q-14 32 -6 40" stroke="#D64545" stroke-width="3.4" fill="none" stroke-linecap="round"/>' +
        g12(-20, 40, 2.4, '#F6D743') + g12(-34, 32, 2.2, '#F6D743') + g12(-6, 40, 2.2, '#F6D743') +
        '</g>';
    }
    if (motif === 'willow' && kind === 'gwang') {
      s += '<g transform="translate(50,74)">' +
        '<path d="M-26 -18 Q0 -40 26 -18 Z" fill="#C8372D" stroke="#8A1F1A" stroke-width="1.6"/>' +
        '<path d="M0 -34 L0 26" stroke="#6B4326" stroke-width="2.6"/>' +
        '<path d="M-12 26 L-12 -6 Q0 -18 12 -6 L12 26 Z" fill="#2E7A4B"/>' +
        '<path d="M-6 26 L-6 -10 L6 -10 L6 26 Z" fill="#F2B23A"/>' +
        g12(0, -14, 6, '#F2C4A6') + '<path d="M-6 -17 Q0 -24 6 -17 Z" fill="#2B2B33"/>' +
        '<path d="M-18 26 L18 26" stroke="#3B2E1E" stroke-width="2.4"/></g>';
    }
    if (motif === 'willow' && (kind === 'yeol' || kind === 'tane')) {
      s += '<g transform="translate(64,56)"><path d="M-14 0 Q0 -8 14 -2 Q6 8 -8 6 Z" fill="#2B3440"/>' +
        '<path d="M-12 0 L-28 -8 L-20 2 L-30 8 L-12 6 Z" fill="#2B3440"/>' +
        '<path d="M-4 4 Q0 8 6 4" stroke="#FFF6D8" stroke-width="2" fill="none"/>' +
        g12(10, -4, 1.8, '#1C1C1C') + '<ellipse cx="10" cy="-1" rx="3" ry="1.6" fill="#D64545"/>' +
        '<polygon points="15,-3 22,-2 15,0" fill="#E8A020"/></g>';
    }
    if (motif === 'willow' && kind === 'kasu') { /* 11월 카스 = 번개(뇌신) 카드 */
      s += '<rect x="4" y="4" width="92" height="104" rx="5" fill="#1F1F24"/>' +
        '<path d="M18 10 L28 44 L16 40 L30 78 L22 70 L40 104 L60 104 L74 70 L66 78 L80 40 L68 44 L78 10 Z" fill="#C8372D" opacity=".9"/>' +
        g12(50, 62, 16, '#3B2E1E') + g12(50, 62, 11, '#E8A020') +
        '<path d="M30 20 L40 40 L30 46 L42 64" stroke="#F6D743" stroke-width="3" fill="none" stroke-linecap="round"/>' +
        '<path d="M70 20 L60 40 L70 46 L58 64" stroke="#F6D743" stroke-width="3" fill="none" stroke-linecap="round"/>';
    }
    if (motif === 'willow' && kind === 'doublepi') { /* 12월 비 쌍피 = 지옥문(나생문) */
      s += '<rect x="4" y="4" width="92" height="104" rx="5" fill="#1B1B20"/>' +
        '<path d="M22 108 L22 34 Q50 10 78 34 L78 108" fill="none" stroke="#C8372D" stroke-width="6"/>' +
        '<path d="M22 36 L78 36" stroke="#C8372D" stroke-width="6"/>' +
        '<path d="M34 108 L34 44 M66 108 L66 44" stroke="#6B1F1F" stroke-width="4"/>' +
        '<path d="M46 18 L54 40 L44 52 L58 78 L48 92" stroke="#F6D743" stroke-width="2.6" fill="none" stroke-linecap="round"/>' +
        '<path d="M62 14 L58 30 L68 38" stroke="#F6D743" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
    }
    if (motif === 'willow' && kind === 'ttang') {
      /* 12월 비띠 — 아래 띠 영역에 '비' 표시 (ribbon() 에서 색·문구 처리) */
    }
    return s;
  }

  function ribbonLabel(opt, kind, tc, tk) {
    var ui = opt.ui || {};
    if (kind === 'ttang') return { col: tc === 'cheong' ? '#2456A6' : (tc === 'bi' ? '#3E6B80' : '#C83737'), txt: (ui.ttangNames || {})[tc] || '' };
    if (kind === 'tanzaku') return { col: tk === 'ao' ? '#2456A6' : '#C83737', txt: ((ui.tanzakuNames || {})[tk]) || '' };
    return null;
  }

  A.wafuCard = function (c, opt) {
    opt = opt || {};
    var mode = opt.mode || 'ko';
    var ui = opt.ui || {};
    var motif = MOTIF[mode][c.m] || 'pine';
    var kind = c.kind;
    var tc = c.tc || (c.m === 12 ? 'bi' : 'hong');
    var tk = c.tk || 'normal';
    var isBright = kind === 'gwang';
    var s = '<svg viewBox="0 0 100 150" class="wafu-svg" aria-hidden="true" preserveAspectRatio="xMidYMid meet">';
    /* 종이 바탕 (전통 아이보리) + 테두리 */
    if (motif === 'willow' && kind === 'doublepi' || motif === 'willow' && kind === 'kasu' && mode === 'ja') {
      s += '<rect x="1" y="1" width="98" height="148" rx="9" fill="#26262C" stroke="#17171B" stroke-width="2"/>';
    } else {
      s += '<rect x="1" y="1" width="98" height="148" rx="9" fill="#FFFCF0" stroke="#3B2E1E" stroke-width="1.8"/>';
      s += '<rect x="4.5" y="4.5" width="91" height="141" rx="6" fill="none" stroke="rgba(150,110,50,.28)" stroke-width="0.8"/>';
      /* 계절 색 띠(얇은 상단 포인트) */
      var accent = { pine: '#1F8A55', plum: '#E8577A', cherry: '#F7A8C4', wisteria: '#57469A', iris: '#5B6BD6', peony: '#E8577A', bushclover: '#E8577A', pampas: '#C8372D', chrys: '#F6C93A', maple: '#E4582B', paulownia: '#8C6BD6', willow: '#4E8A4A' }[motif];
      s += '<rect x="1" y="1" width="98" height="6" rx="3" fill="' + accent + '" opacity=".85"/>';
    }
    /* 그림 */
    s += motifBase(motif);
    s += motifExtra(motif, kind, tc, tk);
    /* 띠 */
    var rb = ribbonLabel(opt, kind, tc, tk);
    if (rb) {
      s += '<g><rect x="0" y="108" width="100" height="30" fill="' + rb.col + '"/>' +
        '<rect x="0" y="108" width="100" height="2.4" fill="rgba(255,255,255,.45)"/>' +
        (kind === 'ttang' && tc === 'cho' ? '<rect x="0" y="134" width="100" height="4" fill="#2E8A55"/>' : '') +
        '<text x="50" y="128.5" text-anchor="middle" font-size="14" font-weight="900" fill="#FFF7E0">' + esc(rb.txt) + '</text></g>';
    }
    /* 월 배지 (왼쪽 위) */
    var mlabel = mode === 'ja' ? ((ui.months || [])[c.m - 1] || c.m) : (c.m + ((ui.monthUnit) || '월'));
    s += '<rect x="5" y="8" width="' + (mode === 'ja' ? 15 : 22) + '" height="15" rx="6" fill="#10322B" opacity=".92"/>' +
      '<text x="' + (mode === 'ja' ? 12.5 : 16) + '" y="19.5" text-anchor="middle" font-size="' + (mode === 'ja' ? 10.5 : 9.5) + '" font-weight="900" fill="#FFF6DD">' + esc(mlabel) + '</text>';
    /* 종류 배지 */
    if (isBright) {
      s += '<circle cx="82" cy="21" r="12.5" fill="#FFD75E" stroke="#9A6B12" stroke-width="1.8"/>' +
        '<circle cx="82" cy="21" r="9.4" fill="none" stroke="#B8860B" stroke-width="1"/>' +
        '<text x="82" y="25.6" text-anchor="middle" font-size="12.5" font-weight="900" fill="#5A3600" class="glyph-trad">光</text>';
    } else if (kind === 'yeol' || kind === 'tane') {
      s += '<rect x="64" y="8" width="31" height="15" rx="7.5" fill="#D64545" stroke="#FFF7E0" stroke-width="1.4"/>' +
        '<text x="79.5" y="19.4" text-anchor="middle" font-size="10" font-weight="900" fill="#FFF7E0">' + esc((ui.kindNames || {})[kind] || '') + '</text>';
    } else if (kind === 'pi' || kind === 'kasu' || kind === 'doublepi') {
      var pl = (ui.kindNames || {})[kind] || '';
      var dark = (motif === 'willow' && kind === 'doublepi' || motif === 'willow' && kind === 'kasu' && mode === 'ja');
      s += '<circle cx="82" cy="132" r="11.5" fill="' + (dark ? '#FFF6D8' : 'rgba(255,247,224,.94)') + '" stroke="' + (dark ? '#F6D743' : '#D9B45A') + '" stroke-width="1.4"/>' +
        '<text x="82" y="136.6" text-anchor="middle" font-size="' + (pl.length > 1 ? 8.6 : 11) + '" font-weight="900" fill="#B42318">' + esc(pl) + '</text>';
    }
    s += '</svg>';
    return s;
  };

  /* =====================================================================
     2) 한국 장기 — 팔각 나무 장기알 + 나뭇결 말판·궁성 대각선
     ===================================================================== */
  var JANGGI_HAN = { R: '車', H: '馬', E: '象', A: '士', C: '包' };
  A.janggiPiece = function (p, side) {
    /* p: 'R','H','E','A','K','C','P' 대문자 여부와 side('p'|'a')로 초/한 구분 */
    var up = String(p).toUpperCase();
    var isPlayer = side === 'p';
    var glyph;
    if (up === 'K') glyph = isPlayer ? '楚' : '漢';
    else if (up === 'P') glyph = isPlayer ? '卒' : '兵';
    else glyph = JANGGI_HAN[up] || p;
    var size = (up === 'K' || up === 'R' || up === 'C' || up === 'H') ? 0.96 : (up === 'P' ? 0.78 : 0.88);
    var col = isPlayer ? '#17694A' : '#B42318';      /* 초(楚)=진한 초록 / 한(漢)=붉은 */
    var bg1 = isPlayer ? '#F6E3B4' : '#F8E6C2';
    var bg2 = isPlayer ? '#E2BE7C' : '#E6C583';
    var gid = 'jg' + (isPlayer ? 'p' : 'a') + up;
    var s = '<span class="jp jp--' + (isPlayer ? 'p' : 'a') + (up === 'K' ? ' jp--k' : '') + ' jp--' + up + '" style="width:' + Math.round(size * 100) + '%">' +
      '<svg viewBox="0 0 100 100" class="jp-svg" aria-hidden="true">' +
      '<defs><radialGradient id="' + gid + '" cx="36%" cy="30%" r="80%"><stop offset="0" stop-color="#FFF6DE"/><stop offset=".55" stop-color="' + bg1 + '"/><stop offset="1" stop-color="' + bg2 + '"/></radialGradient></defs>' +
      '<polygon points="32,6 68,6 94,32 94,68 68,94 32,94 6,68 6,32" fill="url(#' + gid + ')" stroke="#6B4A1E" stroke-width="3.4"/>' +
      '<polygon points="35,13 65,13 87,35 87,65 65,87 35,87 13,65 13,35" fill="none" stroke="' + col + '" stroke-width="1.8" opacity=".7"/>' +
      '<text x="50" y="69" text-anchor="middle" font-size="' + (up === 'K' ? 50 : 48) + '" font-weight="900" fill="' + col + '" class="glyph-trad" style="font-family:\'Batang\',\'Noto Serif KR\',\'Nanum Myeongjo\',serif">' + glyph + '</text>' +
      '</svg></span>';
    return s;
  };
  A.janggiBoardBg = function () {
    /* 9×10 나무결 말판 + 궁성 대각선(위·아래 3×3) + 중앙 楚/漢 표시 */
    var W = 90, H = 100;
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 1000" preserveAspectRatio="none">' +
      '<rect width="900" height="1000" fill="#F2D9A4"/>' +
      '<g stroke="#DDBF83" stroke-width="3" opacity=".6">' +
      '<path d="M0 120 Q300 100 900 140"/><path d="M0 330 Q400 300 900 350"/><path d="M0 560 Q300 540 900 580"/>' +
      '<path d="M0 780 Q400 760 900 800"/><path d="M0 930 Q300 910 900 940"/></g>' +
      '<g stroke="#8A5A22" stroke-width="5" fill="none">' +
      '<line x1="0" y1="0" x2="100" y2="100"/><line x1="100" y1="0" x2="0" y2="100"/>' +
      '<line x1="0" y1="900" x2="100" y2="1000"/><line x1="100" y1="900" x2="0" y2="1000"/>' +
      '<line x1="800" y1="0" x2="900" y2="100"/><line x1="900" y1="0" x2="800" y2="100"/>' +
      '<line x1="800" y1="900" x2="900" y2="1000"/><line x1="900" y1="900" x2="800" y2="1000"/>' +
      '</g></svg>';
    return 'url("data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s) + '")';
  };

  /* =====================================================================
     3) 일본 쇼기 — 오각 나무말 (駒)
     ===================================================================== */
  A.shogiPiece = function (glyph, gote, promoted) {
    var s = '<span class="spiece ' + (gote ? 'spiece--g' : 'spiece--s') + (promoted ? ' spiece--promo' : '') + '">' +
      '<svg viewBox="0 0 100 110" class="spiece-svg" aria-hidden="true">' +
      '<defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FBE7B4"/><stop offset="1" stop-color="#E3B96A"/></linearGradient></defs>' +
      '<polygon points="50,3 88,26 88,104 12,104 12,26" fill="url(#sk)" stroke="#7A5A2A" stroke-width="3.2"/>' +
      '<polygon points="50,11 81,31 81,97 19,97 19,31" fill="none" stroke="#A87E3C" stroke-width="1.2" opacity=".7"/>' +
      '<text x="50" y="80" text-anchor="middle" font-size="50" font-weight="900" fill="' + (promoted ? '#C42B20' : '#221A0C') + '" class="glyph-trad" style="font-family:\'Hiragino Mincho ProN\',\'Yu Mincho\',\'Noto Serif JP\',serif">' + glyph + '</text>' +
      '</svg></span>';
    return s;
  };

  /* =====================================================================
     4) 상치(중국 장기) — 전통 원형 나무알 + 楚河漢界 보드
     ===================================================================== */
  A.xiangqiPiece = function (glyph, isRed) {
    var col = isRed ? '#C42B20' : '#1B1B1F';
    return '<span class="xpiece ' + (isRed ? 'xpiece--r' : 'xpiece--b') + '">' +
      '<svg viewBox="0 0 100 100" class="xpiece-svg" aria-hidden="true">' +
      '<defs><radialGradient id="xq' + (isRed ? 'r' : 'b') + '" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#FFF8E8"/><stop offset=".6" stop-color="#F3DDB0"/><stop offset="1" stop-color="#D9B77A"/></radialGradient></defs>' +
      '<circle cx="50" cy="50" r="46" fill="url(#xq' + (isRed ? 'r' : 'b') + ')" stroke="#7A5A2A" stroke-width="3"/>' +
      '<circle cx="50" cy="50" r="38" fill="none" stroke="' + col + '" stroke-width="2.4"/>' +
      '<text x="50" y="68" text-anchor="middle" font-size="50" font-weight="900" fill="' + col + '" class="glyph-trad" style="font-family:\'KaiTi\',\'BiauKai\',\'DFKai-SB\',\'Noto Serif TC\',serif">' + glyph + '</text>' +
      '</svg></span>';
  };
  A.xiangqiBoardBg = function () {
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 1000" preserveAspectRatio="none">' +
      '<rect width="900" height="1000" fill="#F4DCA8"/>' +
      '<g stroke="#DDBF83" stroke-width="3" opacity=".55"><path d="M0 150 Q300 130 900 170"/><path d="M0 420 Q400 390 900 440"/><path d="M0 700 Q300 680 900 720"/><path d="M0 900 Q400 880 900 910"/></g>' +
      '<rect x="0" y="440" width="900" height="120" fill="#F9EBC8" opacity=".7"/>' +
      '<text x="220" y="520" text-anchor="middle" font-size="62" font-weight="900" fill="#B4552A" opacity=".85" class="glyph-trad" style="font-family:\'KaiTi\',\'DFKai-SB\',serif">楚 河</text>' +
      '<text x="680" y="520" text-anchor="middle" font-size="62" font-weight="900" fill="#B4552A" opacity=".85" class="glyph-trad" style="font-family:\'KaiTi\',\'DFKai-SB\',serif">漢 界</text>' +
      '<g stroke="#8A5A22" stroke-width="5" fill="none">' +
      '<line x1="0" y1="0" x2="100" y2="100"/><line x1="100" y1="0" x2="0" y2="100"/>' +
      '<line x1="800" y1="0" x2="900" y2="100"/><line x1="900" y1="0" x2="800" y2="100"/>' +
      '<line x1="0" y1="900" x2="100" y2="1000"/><line x1="100" y1="900" x2="0" y2="1000"/>' +
      '<line x1="800" y1="900" x2="900" y2="1000"/><line x1="900" y1="900" x2="800" y2="1000"/></g>' +
      '</svg>';
    return 'url("data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s) + '")';
  };
  A.shogiBoardBg = function () {
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 1000" preserveAspectRatio="none">' +
      '<rect width="900" height="1000" fill="#F3D9A2"/>' +
      '<g stroke="#DDBF83" stroke-width="3" opacity=".6"><path d="M0 130 Q300 110 900 150"/><path d="M0 380 Q400 350 900 400"/><path d="M0 630 Q300 610 900 650"/><path d="M0 860 Q400 840 900 870"/></g>' +
      '<g fill="#6B4A1E"><circle cx="300" cy="333" r="9"/><circle cx="600" cy="333" r="9"/><circle cx="300" cy="667" r="9"/><circle cx="600" cy="667" r="9"/></g>' +
      '</svg>';
    return 'url("data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s) + '")';
  };

  /* =====================================================================
     5) 체스 — 스타운턴 기물 실루엣
     ===================================================================== */
  A.chessPiece = function (p) {
    var lower = String(p).toLowerCase();
    var white = p === String(p).toUpperCase();
    var fill = white ? 'url(#cw)' : 'url(#cb)';
    var stroke = white ? '#2B2B33' : '#0E0F12';
    var gid = white ? 'cw' : 'cb';
    var body = '';
    if (lower === 'p') {
      body = '<circle cx="50" cy="34" r="14"/><path d="M36 48 Q50 42 64 48 L70 76 Q50 86 30 76 Z"/><rect x="24" y="78" width="52" height="12" rx="4"/>';
    } else if (lower === 'r') {
      body = '<path d="M28 24 L36 24 L36 34 L44 34 L44 24 L56 24 L56 34 L64 34 L64 24 L72 24 L72 44 L64 52 L66 78 L78 84 L78 92 L22 92 L22 84 L34 78 L36 52 L28 44 Z"/>';
    } else if (lower === 'n') {
      body = '<path d="M34 92 L32 76 Q30 60 42 48 L38 40 Q48 34 58 40 Q72 44 74 60 Q76 76 68 84 L70 92 Z"/><path d="M44 46 Q52 40 60 46" fill="none" stroke="' + stroke + '" stroke-width="2"/>';
    } else if (lower === 'b') {
      body = '<path d="M50 14 Q62 26 62 40 Q62 52 54 58 L62 78 L74 84 L74 92 L26 92 L26 84 L38 78 L46 58 Q38 52 38 40 Q38 26 50 14 Z"/><circle cx="50" cy="16" r="5"/><path d="M44 72 L56 72" stroke="' + stroke + '" stroke-width="4"/>';
    } else if (lower === 'q') {
      body = '<path d="M24 34 L32 56 L40 30 L50 54 L60 30 L68 56 L76 34 L72 64 L62 80 L68 88 L68 93 L32 93 L32 88 L38 80 L28 64 Z"/><circle cx="24" cy="30" r="5"/><circle cx="40" cy="26" r="5"/><circle cx="60" cy="26" r="5"/><circle cx="76" cy="30" r="5"/><circle cx="50" cy="22" r="5"/>';
    } else if (lower === 'k') {
      body = '<rect x="46" y="8" width="8" height="20" rx="2"/><rect x="40" y="14" width="20" height="7" rx="2"/><path d="M30 44 Q44 58 56 42 Q64 36 70 44 L74 64 L62 80 L68 88 L68 93 L32 93 L32 88 L38 80 L26 64 Z"/>';
    }
    return '<span class="piece ' + (white ? 'piece--w' : 'piece--b') + '">' +
      '<svg viewBox="0 0 100 100" class="piece-svg" aria-hidden="true">' +
      '<defs>' +
      '<linearGradient id="cw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFEF8"/><stop offset=".55" stop-color="#F3ECDC"/><stop offset="1" stop-color="#CDBFA0"/></linearGradient>' +
      '<linearGradient id="cb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5A5F6A"/><stop offset=".5" stop-color="#2C3038"/><stop offset="1" stop-color="#101216"/></linearGradient>' +
      '</defs>' +
      '<g fill="' + fill + '" stroke="' + stroke + '" stroke-width="2.4" stroke-linejoin="round">' + body + '</g>' +
      '</svg></span>';
  };

  /* =====================================================================
     6) 마작패 — 상아색 입체 패 (萬·筒·索·風牌·三元牌 + 花牌)
     ===================================================================== */
  var MAHJONG_HONOR = ['東', '南', '西', '北', '中', '發', '白'];
  var MAHJONG_NUM = ['一', '二', '三', '四', '五', '六', '七', '八', '九'];
  var PIN_COL = { 1: '#2E5FA3', 2: '#1E7A4B', 3: '#C8372D', 4: '#2E5FA3', 5: '#1E7A4B', 6: '#C8372D', 7: '#2E5FA3', 8: '#1E7A4B', 9: '#C8372D' };
  A.mahjongFace = function (t) {
    /* t: 0..8 萬 / 9..17 筒 / 18..26 索 / 27..33 字牌 / 34..41 花牌 */
    var face = '';
    if (t < 9) {
      face = '<text x="30" y="38" text-anchor="middle" font-size="26" font-weight="900" fill="#1B3A6B" class="glyph-trad">' + MAHJONG_NUM[t] + '</text>' +
        '<text x="30" y="70" text-anchor="middle" font-size="27" font-weight="900" fill="#C42B20" class="glyph-trad">萬</text>';
    } else if (t < 18) {
      var n = t - 8, col = PIN_COL[n];
      if (n === 1) face = '<circle cx="30" cy="42" r="17" fill="none" stroke="#1E7A4B" stroke-width="5"/><circle cx="30" cy="42" r="7" fill="#C8372D"/>';
      else {
        var pos = [[30, 58], [16, 26], [44, 26], [16, 62], [44, 62], [16, 20], [44, 20], [16, 42], [44, 42]];
        if (n === 2) pos = [[30, 24], [30, 60]];
        else if (n === 3) pos = [[18, 20], [30, 42], [42, 64]];
        else if (n === 4) pos = [[18, 24], [42, 24], [18, 60], [42, 60]];
        else if (n === 5) pos = [[16, 20], [44, 20], [30, 42], [16, 64], [44, 64]];
        for (var i = 0; i < n; i++) face += '<circle cx="' + pos[i][0] + '" cy="' + pos[i][1] + '" r="6" fill="' + col + '"/><circle cx="' + pos[i][0] + '" cy="' + pos[i][1] + '" r="2.4" fill="#FFF6D8"/>';
      }
    } else if (t < 27) {
      var m = t - 17;
      if (m === 1) {
        face = '<path d="M30 16 Q40 24 38 40 Q46 46 42 64 Q34 72 30 80 Q26 72 18 64 Q14 46 22 40 Q20 24 30 16 Z" fill="#1E7A4B"/>' +
          '<path d="M30 26 L30 74" stroke="#FFF6D8" stroke-width="2.4"/>' +
          '<path d="M14 44 Q22 38 30 44 M46 44 Q38 38 30 44" stroke="#C8372D" stroke-width="3" fill="none"/>';
      } else {
        var cols = m === 6 ? ['#1E7A4B', '#C8372D'] : (m === 9 ? ['#2E5FA3', '#C8372D', '#1E7A4B'] : ['#2E5FA3', '#1E7A4B']);
        var rows = m <= 3 ? m : (m === 9 ? 3 : Math.ceil(m / 2));
        var colsN = m === 9 ? 3 : (m === 1 ? 1 : 2);
        var idx = 0;
        for (var r = 0; r < rows; r++) for (var c = 0; c < colsN; c++) {
          if (idx >= m) break;
          var bx = 30 + (c - (colsN - 1) / 2) * 17, by = 22 + r * (44 / Math.max(1, rows - 1 || 1)) * (rows > 1 ? 1 : 0.5) + (rows === 1 ? 12 : 0);
          if (m === 3) { bx = [20, 40, 30][idx]; by = [20, 26, 44][idx]; }
          if (m === 4) { bx = [18, 42, 18, 42][idx]; by = [22, 22, 58, 58][idx]; }
          if (m === 5) { bx = [16, 44, 30, 16, 44][idx]; by = [20, 20, 42, 64, 64][idx]; }
          if (m === 6) { bx = [17, 43, 17, 43, 17, 43][idx]; by = [20, 20, 42, 42, 64, 64][idx]; }
          if (m === 7) { bx = [16, 44, 16, 44, 30, 30, 30][idx]; by = [18, 18, 38, 38, 28, 50, 70][idx]; }
          if (m === 8) { bx = [16, 44, 16, 44, 16, 44, 16, 44][idx]; by = [18, 18, 36, 36, 54, 54, 72, 72][idx]; }
          face += '<rect x="' + (bx - 3.4) + '" y="' + (by - 7) + '" width="6.8" height="14" rx="3" fill="' + cols[idx % cols.length] + '"/>' +
            '<rect x="' + (bx - 3.4) + '" y="' + (by - 1) + '" width="6.8" height="2.4" fill="#FFF6D8" opacity=".8"/>';
          idx++;
        }
      }
    } else if (t < 34) {
      var h = t - 27;
      var hc = h === 4 ? '#C42B20' : (h === 5 ? '#1E7A4B' : (h === 6 ? '#2E5FA3' : '#1B3A6B'));
      if (h === 6) face = '<rect x="12" y="14" width="36" height="56" rx="4" fill="none" stroke="#2E5FA3" stroke-width="4"/>';
      else face = '<text x="30" y="58" text-anchor="middle" font-size="40" font-weight="900" fill="' + hc + '" class="glyph-trad">' + MAHJONG_HONOR[h] + '</text>';
    } else {
      var f = t - 34;
      var fl = ['春', '夏', '秋', '冬', '梅', '蘭', '菊', '竹'][f % 8];
      var fc = f < 4 ? '#C8372D' : '#1E7A4B';
      face = '<text x="30" y="58" text-anchor="middle" font-size="38" font-weight="900" fill="' + fc + '" class="glyph-trad">' + fl + '</text>';
    }
    return '<svg viewBox="0 0 60 84" class="mj-svg" aria-hidden="true">' +
      '<defs><linearGradient id="mji" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFEF7"/><stop offset=".62" stop-color="#F6EFDA"/><stop offset="1" stop-color="#DFD3B2"/></linearGradient></defs>' +
      '<rect x="1.5" y="4" width="57" height="79" rx="7" fill="#B8A573"/>' +
      '<rect x="1.5" y="1" width="57" height="78" rx="7" fill="url(#mji)" stroke="#C9B991" stroke-width="1.6"/>' +
      '<rect x="5" y="5" width="50" height="70" rx="4" fill="none" stroke="rgba(140,120,70,.35)" stroke-width="1"/>' +
      face + '</svg>';
  };
  A.mahjongFaceHTML = function (t, cls) {
    var nm = t < 9 ? '萬' : '';
    return '<span class="mjface ' + (cls || '') + '" data-tile="' + t + '">' + A.mahjongFace(t) + '</span>';
  };

  /* =====================================================================
     7) 트럼프 52장 — J/Q/K 궁정 도안 + 핍 배치
     ===================================================================== */
  var SUIT_CH = ['♠', '♥', '♦', '♣'];
  var RANK_CH = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  var PIP_LAYOUT = {
    1: [[50, 50, 1.5]],
    2: [[50, 28], [50, 72]],
    3: [[50, 26], [50, 50], [50, 74]],
    4: [[32, 28], [68, 28], [32, 72], [68, 72]],
    5: [[32, 28], [68, 28], [50, 50], [32, 72], [68, 72]],
    6: [[32, 26], [68, 26], [32, 50], [68, 50], [32, 74], [68, 74]],
    7: [[32, 24], [68, 24], [50, 37], [32, 50], [68, 50], [32, 74], [68, 74]],
    8: [[32, 24], [68, 24], [50, 37], [32, 50], [68, 50], [50, 62], [32, 75], [68, 75]],
    9: [[32, 22], [68, 22], [32, 43], [68, 43], [50, 32], [50, 54], [32, 65], [68, 65], [50, 76]],
    10: [[32, 22], [68, 22], [50, 33], [32, 44], [68, 44], [32, 56], [68, 56], [50, 67], [32, 76], [68, 76]]
  };
  A.playingCard = function (rank, suit) {
    /* rank 0..12 (A..K), suit 0..3 (♠♥♦♣) */
    var red = suit === 1 || suit === 2;
    var col = red ? '#C8202A' : '#1B2430';
    var ch = RANK_CH[rank], sc = SUIT_CH[suit];
    var s = '<svg viewBox="0 0 100 140" class="pc-svg" aria-hidden="true">' +
      '<rect x="1" y="1" width="98" height="138" rx="8" fill="#FFFEF8" stroke="#B9AE93" stroke-width="2"/>' +
      '<text x="11" y="20" font-size="19" font-weight="900" fill="' + col + '" style="font-family:Georgia,\'Times New Roman\',serif">' + ch + '</text>' +
      '<text x="11" y="35" font-size="14" fill="' + col + '">' + sc + '</text>' +
      '<g transform="translate(100,140) rotate(180)"><text x="11" y="20" font-size="19" font-weight="900" fill="' + col + '" style="font-family:Georgia,\'Times New Roman\',serif">' + ch + '</text>' +
      '<text x="11" y="35" font-size="14" fill="' + col + '">' + sc + '</text></g>';
    if (rank >= 10) { /* J / Q / K 궁정 도안 */
      var royal = rank === 12 ? '#B8860B' : (rank === 11 ? '#2E5FA3' : '#8A3FA0');
      s += '<rect x="22" y="26" width="56" height="88" rx="5" fill="#FBF0CC" stroke="' + royal + '" stroke-width="2.4"/>' +
        '<path d="M26 98 Q50 84 74 98 L74 110 L26 110 Z" fill="' + royal + '" opacity=".85"/>' +
        '<path d="M34 92 L50 62 L66 92 Z" fill="' + (rank === 12 ? '#C8372D' : (rank === 11 ? '#1E7A4B' : '#C8202A')) + '"/>' +
        '<circle cx="50" cy="52" r="13" fill="#F6D9B8" stroke="#6B4A1E" stroke-width="1.6"/>' +
        '<path d="M36 44 L42 30 L50 40 L58 30 L64 44 Z" fill="' + royal + '" stroke="#5A3A00" stroke-width="1.4"/>' +
        '<circle cx="50" cy="31" r="3" fill="#F6D743"/><circle cx="44" cy="50" r="1.6" fill="#221A0C"/><circle cx="56" cy="50" r="1.6" fill="#221A0C"/>' +
        '<path d="M46 58 Q50 62 54 58" stroke="#8A3D2A" stroke-width="1.6" fill="none"/>' +
        '<text x="50" y="78" text-anchor="middle" font-size="14" font-weight="900" fill="#FFF6D8">' + ch + '</text>' +
        '<text x="50" y="42" text-anchor="middle" font-size="15" font-weight="900" fill="' + col + '">' + sc + '</text>';
    } else if (rank === 0) {
      s += '<text x="50" y="92" text-anchor="middle" font-size="58" fill="' + col + '">' + sc + '</text>' +
        '<circle cx="50" cy="70" r="12" fill="none" stroke="' + col + '" stroke-width="2" opacity=".5"/>';
    } else {
      var lay = PIP_LAYOUT[rank + 1] || [];
      for (var i = 0; i < lay.length; i++) {
        var big = lay[i][2];
        s += '<text x="' + lay[i][0] + '" y="' + (lay[i][1] + (big ? 20 : 6)) + '" text-anchor="middle" font-size="' + (big ? 44 : 19) + '" fill="' + col + '">' + sc + '</text>';
      }
    }
    s += '</svg>';
    return s;
  };
  A.cardBack = function () {
    return '<svg viewBox="0 0 100 140" class="pc-svg" aria-hidden="true">' +
      '<rect x="1" y="1" width="98" height="138" rx="8" fill="#1B5A8C" stroke="#0F3D63" stroke-width="2"/>' +
      '<rect x="6" y="6" width="88" height="128" rx="5" fill="none" stroke="#9AD4F2" stroke-width="1.4" stroke-dasharray="4 3"/>' +
      '<path d="M50 24 L70 44 L70 70 Q50 98 30 70 L30 44 Z" fill="#2E86C8" stroke="#BFE6FA" stroke-width="1.8"/>' +
      '<circle cx="50" cy="58" r="9" fill="#FFE29A"/>' +
      '<g fill="#B8E4FA" opacity=".85"><circle cx="20" cy="20" r="3"/><circle cx="80" cy="20" r="3"/><circle cx="20" cy="120" r="3"/><circle cx="80" cy="120" r="3"/></g></svg>';
  };

  /* 공통 래퍼 — 보드 배경 적용 헬퍼 */
  A.applyBoardBg = function (boardEl, kind) {
    try {
      if (kind === 'janggi') { boardEl.style.backgroundImage = A.janggiBoardBg(); boardEl.style.backgroundSize = '100% 100%'; }
      else if (kind === 'xiangqi') { boardEl.style.backgroundImage = A.xiangqiBoardBg(); boardEl.style.backgroundSize = '100% 100%'; }
      else if (kind === 'shogi') { boardEl.style.backgroundImage = A.shogiBoardBg(); boardEl.style.backgroundSize = '100% 100%'; }
    } catch (e) {}
  };
})();
