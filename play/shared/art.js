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
    /* p: 'R','H','E','A','K','C','P' 대문자 여부와 side('p'|'a')로 초/한 구분
       — 실제 팔각 나무알: 두께(측면)·나뭇결·상단 하이라이트·양각(음각) 글자 */
    var up = String(p).toUpperCase();
    var isPlayer = side === 'p';
    var glyph;
    if (up === 'K') glyph = isPlayer ? '楚' : '漢';
    else if (up === 'P') glyph = isPlayer ? '卒' : '兵';
    else glyph = JANGGI_HAN[up] || p;
    var size = (up === 'K' || up === 'R' || up === 'C' || up === 'H') ? 0.96 : (up === 'P' ? 0.78 : 0.88);
    var col = isPlayer ? '#0F5A3C' : '#A81C12';      /* 초(楚)=진한 초록 / 한(漢)=붉은 */
    var bg1 = isPlayer ? '#F9E6B6' : '#FBE9C6';
    var bg2 = isPlayer ? '#D9B271' : '#DDB878';
    var gid = 'jg' + (isPlayer ? 'p' : 'a') + up;
    var oct = '32,4 68,4 96,32 96,68 68,96 32,96 4,68 4,32';
    var octIn = '35,11 65,11 89,35 89,65 65,89 35,89 11,65 11,35';
    var s = '<span class="jp jp--' + (isPlayer ? 'p' : 'a') + (up === 'K' ? ' jp--k' : '') + ' jp--' + up + '" style="width:' + Math.round(size * 100) + '%">' +
      '<svg viewBox="0 0 100 100" class="jp-svg" aria-hidden="true">' +
      '<defs>' +
      '<radialGradient id="' + gid + '" cx="34%" cy="28%" r="82%"><stop offset="0" stop-color="#FFF9E8"/><stop offset=".42" stop-color="' + bg1 + '"/><stop offset=".82" stop-color="' + bg2 + '"/><stop offset="1" stop-color="#B98A48"/></radialGradient>' +
      '<linearGradient id="' + gid + 'S" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A6763A"/><stop offset="1" stop-color="#5E3E14"/></linearGradient>' +
      '<linearGradient id="' + gid + 'H" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".85"/><stop offset=".55" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient>' +
      '</defs>' +
      /* 나무알 두께(아래쪽 측면) */
      '<polygon points="32,8 68,8 96,36 96,72 68,100 32,100 4,72 4,36" fill="url(#' + gid + 'S)"/>' +
      /* 팔각 윗면 */
      '<polygon points="32,4 68,4 96,32 96,68 68,96 32,96 4,68 4,32" fill="url(#' + gid + ')" stroke="#6B4A1E" stroke-width="2.6"/>' +
      /* 나뭇결 */
      '<g fill="none" stroke="#B88748" stroke-width=".8" opacity=".5"><path d="M12 34 Q30 28 50 34 T88 34"/><path d="M10 50 Q34 44 52 50 T90 50"/><path d="M12 66 Q30 60 50 66 T88 66"/><path d="M20 24 Q32 20 44 24"/></g>' +
      /* 베벨 하이라이트 */
      '<path d="M8 32 L32 8 L52 8" fill="none" stroke="url(#' + gid + 'H)" stroke-width="3" stroke-linecap="round"/>' +
      /* 음각 테두리 */
      '<polygon points="' + octIn + '" fill="none" stroke="' + col + '" stroke-width="1.9" opacity=".72"/>' +
      '<polygon points="34,9 66,9 91,34 91,66 66,91 34,91 9,66 9,34" fill="none" stroke="#8A5E22" stroke-width=".8" opacity=".45"/>' +
      /* 양각 글자(그림자 + 본 글자) */
      '<text x="50.8" y="70.2" text-anchor="middle" font-size="' + (up === 'K' ? 49 : 47) + '" font-weight="900" fill="#FFFFFF" opacity=".65" style="font-family:\'Batang\',\'Noto Serif KR\',\'Nanum Myeongjo\',serif">' + glyph + '</text>' +
      '<text x="50" y="69" text-anchor="middle" font-size="' + (up === 'K' ? 49 : 47) + '" font-weight="900" fill="' + col + '" stroke="#4A2E0A" stroke-width=".6" class="glyph-trad" style="font-family:\'Batang\',\'Noto Serif KR\',\'Nanum Myeongjo\',serif">' + glyph + '</text>' +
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
     3) 일본 쇼기 — 오각 나무말 (駒) · 두께·나뭇결·양각 글자 실물 질감 (2026-12-21 고도화)
     ===================================================================== */
  var __uid = 0;
  A.shogiPiece = function (glyph, gote, promoted) {
    var u = 'sp' + (++__uid);
    var s = '<span class="spiece ' + (gote ? 'spiece--g' : 'spiece--s') + (promoted ? ' spiece--promo' : '') + '">' +
      '<svg viewBox="0 0 100 110" class="spiece-svg" aria-hidden="true">' +
      '<defs>' +
      '<linearGradient id="' + u + 'F" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF3CF"/><stop offset=".45" stop-color="#F6DCA0"/><stop offset="1" stop-color="#D9AD5C"/></linearGradient>' +
      '<linearGradient id="' + u + 'S" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B98840"/><stop offset="1" stop-color="#6B4214"/></linearGradient>' +
      '<linearGradient id="' + u + 'H" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".9"/><stop offset=".6" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient>' +
      '</defs>' +
      /* 나무말 두께(오른쪽·아래 옆면) */
      '<polygon points="50,8 93,31 93,107 17,107 17,31" fill="url(#' + u + 'S)" stroke="#5A3A12" stroke-width="2"/>' +
      /* 앞면(오각) */
      '<polygon points="50,3 88,26 88,102 12,102 12,26" fill="url(#' + u + 'F)" stroke="#6B4A1E" stroke-width="2.8" stroke-linejoin="round"/>' +
      /* 나뭇결 */
      '<g fill="none" stroke="#C0914A" stroke-width=".8" opacity=".5"><path d="M20 42 Q36 38 50 42 T82 42"/><path d="M19 60 Q38 55 52 60 T83 60"/><path d="M20 78 Q36 74 50 78 T82 78"/><path d="M24 32 Q36 28 48 32"/></g>' +
      /* 베벨 하이라이트 */
      '<path d="M16 28 L48 8" stroke="url(#' + u + 'H)" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      /* 음각 테두리 */
      '<polygon points="50,12 81,31 81,96 19,96 19,31" fill="none" stroke="#9A6E2E" stroke-width="1.3" opacity=".65"/>' +
      '<polygon points="50,15 78,33 78,93 22,93 22,33" fill="none" stroke="#FFF6DC" stroke-width=".8" opacity=".5"/>' +
      /* 양각 글자(그림자 + 본 글자) */
      '<text x="51.4" y="81.2" text-anchor="middle" font-size="50" font-weight="900" fill="#FFFFFF" opacity=".6" class="glyph-trad" style="font-family:\'Hiragino Mincho ProN\',\'Yu Mincho\',\'Noto Serif JP\',serif">' + glyph + '</text>' +
      '<text x="50" y="80" text-anchor="middle" font-size="50" font-weight="900" fill="' + (promoted ? '#C42B20' : '#1E160A') + '" stroke="#5A3A12" stroke-width=".5" class="glyph-trad" style="font-family:\'Hiragino Mincho ProN\',\'Yu Mincho\',\'Noto Serif JP\',serif">' + glyph + '</text>' +
      '</svg></span>';
    return s;
  };

  /* =====================================================================
     4) 상치(중국 장기) — 전통 원형 나무알 + 楚河漢界 보드
     ===================================================================== */
  A.xiangqiPiece = function (glyph, isRed) {
    var col = isRed ? '#C42B20' : '#1B1B1F';
    var u = 'xq' + (++__uid);
    return '<span class="xpiece ' + (isRed ? 'xpiece--r' : 'xpiece--b') + '">' +
      '<svg viewBox="0 0 100 100" class="xpiece-svg" aria-hidden="true">' +
      '<defs>' +
      '<radialGradient id="' + u + '" cx="34%" cy="28%" r="82%"><stop offset="0" stop-color="#FFFBF0"/><stop offset=".45" stop-color="#F8E2B6"/><stop offset=".85" stop-color="#D9B074"/><stop offset="1" stop-color="#A87A42"/></radialGradient>' +
      '<linearGradient id="' + u + 'S" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9A6A32"/><stop offset="1" stop-color="#4A2A0E"/></linearGradient>' +
      '<linearGradient id="' + u + 'H" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".9"/><stop offset=".55" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient>' +
      '</defs>' +
      /* 나무알 두께(아래 옆면) */
      '<circle cx="50" cy="55" r="45" fill="url(#' + u + 'S)" stroke="#3E2408" stroke-width="2"/>' +
      /* 앞면 */
      '<circle cx="50" cy="49" r="45" fill="url(#' + u + ')" stroke="#6B4A1E" stroke-width="2.6"/>' +
      /* 나뭇결 */
      '<g fill="none" stroke="#B98848" stroke-width=".8" opacity=".45"><path d="M12 44 Q50 36 88 44"/><path d="M10 56 Q50 48 90 56"/><path d="M16 68 Q50 61 84 68"/></g>' +
      /* 베벨 하이라이트 */
      '<path d="M13 42 A39 39 0 0 1 44 10" fill="none" stroke="url(#' + u + 'H)" stroke-width="3.4" stroke-linecap="round"/>' +
      /* 음각 이중 테 · 양각 글자 */
      '<circle cx="50" cy="49" r="39.5" fill="none" stroke="' + col + '" stroke-width="2.4" opacity=".8"/>' +
      '<circle cx="50" cy="49" r="35.5" fill="none" stroke="' + col + '" stroke-width=".9" opacity=".45"/>' +
      '<text x="51.6" y="67.6" text-anchor="middle" font-size="47" font-weight="900" fill="#FFFFFF" opacity=".62" class="glyph-trad" style="font-family:\'KaiTi\',\'BiauKai\',\'DFKai-SB\',\'Noto Serif TC\',serif">' + glyph + '</text>' +
      '<text x="50" y="66" text-anchor="middle" font-size="47" font-weight="900" fill="' + col + '" stroke="#3E2408" stroke-width=".5" class="glyph-trad" style="font-family:\'KaiTi\',\'BiauKai\',\'DFKai-SB\',\'Noto Serif TC\',serif">' + glyph + '</text>' +
      '</svg></span>';
  };
  A.xiangqiBoardBg = function () {
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 1000" preserveAspectRatio="none">' +
      '<defs>' +
      '<linearGradient id="xqb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F8E4B4"/><stop offset=".5" stop-color="#EFD199"/><stop offset="1" stop-color="#DDB878"/></linearGradient>' +
      '<radialGradient id="xqv" cx="50%" cy="45%" r="75%"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#5A3A10" stop-opacity=".34"/></radialGradient>' +
      '</defs>' +
      '<rect width="900" height="1000" fill="url(#xqb)"/>' +
      '<g stroke="#D0A55E" stroke-width="3" opacity=".55"><path d="M0 90 Q300 74 900 104"/><path d="M0 210 Q400 190 900 224"/><path d="M0 330 Q300 314 900 344"/><path d="M0 700 Q300 680 900 720"/><path d="M0 840 Q400 820 900 856"/><path d="M0 950 Q300 934 900 964"/></g>' +
      '<rect x="0" y="440" width="900" height="120" fill="#FBF0D2" opacity=".78"/>' +
      '<text x="220" y="520" text-anchor="middle" font-size="62" font-weight="900" fill="#B4552A" opacity=".85" class="glyph-trad" style="font-family:\'KaiTi\',\'DFKai-SB\',serif">楚 河</text>' +
      '<text x="680" y="520" text-anchor="middle" font-size="62" font-weight="900" fill="#B4552A" opacity=".85" class="glyph-trad" style="font-family:\'KaiTi\',\'DFKai-SB\',serif">漢 界</text>' +
      /* 궁성 대각선(위·아래 3×3) */
      '<g stroke="#8A5A22" stroke-width="4" fill="none" opacity=".85">' +
      '<line x1="300" y1="0" x2="600" y2="300"/><line x1="600" y1="0" x2="300" y2="300"/>' +
      '<line x1="300" y1="700" x2="600" y2="1000"/><line x1="600" y1="700" x2="300" y2="1000"/></g>' +
      /* 네 모서리 장식 */
      '<g stroke="#8A5A22" stroke-width="5" fill="none">' +
      '<line x1="0" y1="0" x2="100" y2="100"/><line x1="100" y1="0" x2="0" y2="100"/>' +
      '<line x1="800" y1="0" x2="900" y2="100"/><line x1="900" y1="0" x2="800" y2="100"/>' +
      '<line x1="0" y1="900" x2="100" y2="1000"/><line x1="100" y1="900" x2="0" y2="1000"/>' +
      '<line x1="800" y1="900" x2="900" y2="1000"/><line x1="900" y1="900" x2="800" y2="1000"/></g>' +
      '<rect width="900" height="1000" fill="url(#xqv)"/>' +
      '<rect x="14" y="14" width="872" height="972" fill="none" stroke="#6B3E12" stroke-width="6" opacity=".55" rx="16"/>' +
      '</svg>';
    return 'url("data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s) + '")';
  };
  A.shogiBoardBg = function () {
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 1000" preserveAspectRatio="none">' +
      '<defs>' +
      '<linearGradient id="shb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FBE6B8"/><stop offset=".5" stop-color="#F0D092"/><stop offset="1" stop-color="#D8B06A"/></linearGradient>' +
      '<radialGradient id="shv" cx="50%" cy="45%" r="75%"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#5A3A10" stop-opacity=".32"/></radialGradient>' +
      '</defs>' +
      '<rect width="900" height="1000" fill="url(#shb)"/>' +
      '<g stroke="#D2A55E" stroke-width="3" opacity=".55"><path d="M0 80 Q300 64 900 94"/><path d="M0 210 Q400 190 900 224"/><path d="M0 370 Q300 354 900 384"/><path d="M0 540 Q400 520 900 554"/><path d="M0 700 Q300 684 900 714"/><path d="M0 860 Q400 840 900 874"/><path d="M0 950 Q300 934 900 964"/></g>' +
      /* 星(별) 자리 — 쇼기판 전통 은별 */
      '<g fill="#5A3A12"><circle cx="300" cy="333" r="10"/><circle cx="600" cy="333" r="10"/><circle cx="300" cy="667" r="10"/><circle cx="600" cy="667" r="10"/></g>' +
      '<g fill="#FFF3CE" opacity=".65"><circle cx="297" cy="330" r="3"/><circle cx="597" cy="330" r="3"/><circle cx="297" cy="664" r="3"/><circle cx="597" cy="664" r="3"/></g>' +
      '<rect width="900" height="1000" fill="url(#shv)"/>' +
      '<rect x="14" y="14" width="872" height="972" fill="none" stroke="#6B3E12" stroke-width="6" opacity=".55" rx="16"/>' +
      '</svg>';
    return 'url("data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s) + '")';
  };

  /* =====================================================================
     5) 체스 — 스타운턴 기물 (대리석·상아/흑단 광택 + 입체 음영·조각 디테일) 2026-12-21 고도화
     ===================================================================== */
  A.chessPiece = function (p) {
    var lower = String(p).toLowerCase();
    var white = p === String(p).toUpperCase();
    var stroke = white ? '#5A4A32' : '#050607';
    var u = 'ch' + (++__uid);
    var fill = 'url(#' + u + 'B)', side = 'url(#' + u + 'S)', hi = 'url(#' + u + 'H)', shade = 'url(#' + u + 'D)';
    var body = '', hl = '', det = '';
    if (lower === 'p') {
      det = '<circle cx="50" cy="31" r="12"/><ellipse cx="50" cy="44.5" rx="14" ry="4.4"/><path d="M37 48 Q41 62 31 79 L69 79 Q59 62 63 48 Z"/>';
      hl = '<path d="M40.5 29 Q42 22 49 21" stroke="#FFFFFF" stroke-width="2.6" fill="none" opacity=".75" stroke-linecap="round"/><path d="M39 50 Q37 64 33 76" stroke="#FFFFFF" stroke-width="2" fill="none" opacity=".45" stroke-linecap="round"/>';
    } else if (lower === 'r') {
      det = '<path d="M28 19 L37 19 L37 28 L44.5 28 L44.5 19 L55.5 19 L55.5 28 L63 28 L63 19 L72 19 L72 34 L65 40 L61 44 L64 72 L70 78 L70 86 L30 86 L30 78 L36 72 L39 44 L35 40 L28 34 Z"/>';
      hl = '<path d="M31 22 L31 32" stroke="#FFFFFF" stroke-width="2.4" opacity=".55" stroke-linecap="round"/><path d="M40 46 L44 74" stroke="#FFFFFF" stroke-width="2.2" opacity=".4" stroke-linecap="round"/>';
      body = '<path d="M36 24 L36 32" stroke="' + stroke + '" stroke-width="2.2" opacity=".55"/><path d="M64 24 L64 32" stroke="' + stroke + '" stroke-width="2.2" opacity=".55"/><path d="M38 46 L62 46" stroke="' + stroke + '" stroke-width="2" opacity=".4"/>';
    } else if (lower === 'n') {
      det = '<path d="M33 79 L32 70 Q29 59 35 49 Q40 41 47 38 L43 28 Q48 27 52 31 L48 37 Q50 38 54 37 Q67 41 70 55 Q72 66 64 73 L66 79 Z"/><path d="M43 28 L46 19 Q51 23 52 31 Z"/>';
      hl = '<path d="M41 43 Q46 36 53 35" stroke="#FFFFFF" stroke-width="2.6" fill="none" opacity=".6" stroke-linecap="round"/><path d="M37 66 Q37 56 41 50" stroke="#FFFFFF" stroke-width="2" fill="none" opacity=".4" stroke-linecap="round"/>';
      body = '<circle cx="56" cy="45" r="1.9" fill="' + stroke + '"/><path d="M60 57 Q63 58 64 60" stroke="' + stroke + '" stroke-width="1.6" fill="none" opacity=".65"/><path d="M48 32 Q55 34 58 41" stroke="' + stroke + '" stroke-width="1.8" fill="none" opacity=".5"/>';
    } else if (lower === 'b') {
      det = '<circle cx="50" cy="14" r="5"/><path d="M50 19 Q65 30 63 45 Q61 55 55 59 L37 79 L63 79 Q59 60 56 59 Z"/><path d="M45 59 Q39 55 37 45 Q35 30 50 19 Z"/>';
      hl = '<path d="M44 28 Q40 36 41 45" stroke="#FFFFFF" stroke-width="2.6" fill="none" opacity=".65" stroke-linecap="round"/><path d="M48 62 Q44 70 41 77" stroke="#FFFFFF" stroke-width="2" fill="none" opacity=".4" stroke-linecap="round"/>';
      body = '<path d="M52 28 L46 42" stroke="' + stroke + '" stroke-width="2.4" stroke-linecap="round"/><path d="M42 60 L58 60" stroke="' + stroke + '" stroke-width="2.6" opacity=".7"/>';
    } else if (lower === 'q') {
      det = '<path d="M26 35 L34 52 L39 31 L47 50 L50 25 L53 50 L61 31 L66 52 L74 35 L71 60 L64 79 L36 79 L29 60 Z"/><circle cx="26" cy="31" r="4.4"/><circle cx="39" cy="27" r="4.4"/><circle cx="50" cy="22" r="5"/><circle cx="61" cy="27" r="4.4"/><circle cx="74" cy="31" r="4.4"/>';
      hl = '<path d="M31 37 L35 51" stroke="#FFFFFF" stroke-width="2.2" opacity=".55" stroke-linecap="round"/><path d="M44 28 Q47 24 50 24" stroke="#FFFFFF" stroke-width="2.2" opacity=".65" stroke-linecap="round"/><path d="M38 62 L41 76" stroke="#FFFFFF" stroke-width="2" opacity=".4" stroke-linecap="round"/>';
      body = '<path d="M30 60 L70 60" stroke="' + stroke + '" stroke-width="2.2" opacity=".6"/><path d="M36 64 L64 64" stroke="' + stroke + '" stroke-width="1.4" opacity=".45"/><path d="M34 52 L40 36 M66 52 L60 36" stroke="' + stroke + '" stroke-width="1.5" opacity=".4"/>';
    } else if (lower === 'k') {
      det = '<rect x="47" y="6" width="6" height="18" rx="2"/><rect x="41.5" y="11" width="17" height="5.5" rx="2"/><path d="M30 36 Q42 44 50 32 Q58 44 70 36 L72 58 L64 79 L36 79 L28 58 Z"/>';
      hl = '<path d="M32 40 Q40 45 46 39" stroke="#FFFFFF" stroke-width="2.4" fill="none" opacity=".6" stroke-linecap="round"/><path d="M33 60 L36 75" stroke="#FFFFFF" stroke-width="2" opacity=".4" stroke-linecap="round"/>';
      body = '<path d="M48.5 8 L48.5 21" stroke="#FFFFFF" stroke-width="1.6" opacity=".55"/><path d="M30 58 L70 58" stroke="' + stroke + '" stroke-width="2.2" opacity=".6"/><path d="M34 62 L66 62" stroke="' + stroke + '" stroke-width="1.4" opacity=".45"/><path d="M50 36 L50 52" stroke="' + stroke + '" stroke-width="1.8" opacity=".45"/>';
    }
    var base = '<ellipse cx="50" cy="89" rx="30" ry="6.5" fill="url(#' + u + 'S)" stroke="' + stroke + '" stroke-width="1.6"/>' +
      '<rect x="20" y="78" width="60" height="10" rx="5" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2"/>' +
      '<ellipse cx="50" cy="78" rx="30" ry="6.4" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2"/>' +
      '<path d="M25 76 Q34 71 47 72" stroke="#FFFFFF" stroke-width="2.2" fill="none" opacity=".55" stroke-linecap="round"/>';
    return '<span class="piece ' + (white ? 'piece--w' : 'piece--b') + '">' +
      '<svg viewBox="0 0 100 100" class="piece-svg" aria-hidden="true">' +
      '<defs>' +
      '<linearGradient id="' + u + 'B" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="' + (white ? '#FFFDF6' : '#7C8494') + '"/><stop offset=".38" stop-color="' + (white ? '#F7F0DF' : '#4E5562') + '"/><stop offset=".78" stop-color="' + (white ? '#DFD1B2' : '#23272F') + '"/><stop offset="1" stop-color="' + (white ? '#B59E72' : '#0A0C10') + '"/></linearGradient>' +
      '<linearGradient id="' + u + 'S" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + (white ? '#B49E72' : '#1B1E24') + '"/><stop offset="1" stop-color="' + (white ? '#6B5636' : '#000000') + '"/></linearGradient>' +
      '<linearGradient id="' + u + 'H" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".85"/><stop offset=".6" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="' + u + 'D" x1="0" y1="0" x2="1" y2="0"><stop offset=".45" stop-color="#000000" stop-opacity="0"/><stop offset="1" stop-color="#000000" stop-opacity=".38"/></linearGradient>' +
      '</defs>' +
      '<ellipse cx="50" cy="91" rx="31" ry="5.6" fill="#000000" opacity=".26"/>' +
      base +
      '<g fill="' + fill + '" stroke="' + stroke + '" stroke-width="2.2" stroke-linejoin="round">' + det + '</g>' +
      /* 오른쪽 그늘 · 왼쪽 하이라이트 · 조각 디테일 */
      '<path d="' + (lower === 'p' ? 'M50 19 A12 12 0 0 1 62 31 Q64 40 62 45 Q66 60 69 78 L50 78 Z' : (lower === 'n' ? 'M54 37 Q67 41 70 55 Q72 66 64 73 L66 79 L52 79 L52 40 Z' : (lower === 'r' ? 'M50 19 L55.5 19 L55.5 28 L63 28 L63 19 L72 19 L72 34 L65 40 L61 44 L64 72 L70 78 L70 86 L50 86 Z' : (lower === 'b' ? 'M50 19 Q65 30 63 45 Q61 55 56 59 L63 79 L50 79 Z' : (lower === 'q' ? 'M50 22 L53 50 L61 31 L66 52 L74 35 L71 60 L64 79 L50 79 Z' : 'M50 6 L53 6 L53 24 L58.5 24 L58.5 36 Q58 44 50 44 Z'))))) + '" fill="' + shade + '"/>' +
      hl + body +
      '</svg></span>';
  };

  /* =====================================================================
     5-b) 상아빛 3D 입체 주사위 (야추·백개먼 공용) — 6면 큐브 + 무광 음각 핍
     ===================================================================== */
  A.DIE_PIPS = { 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [0, 2], [2, 0], [2, 2]], 5: [[0, 0], [0, 2], [1, 1], [2, 0], [2, 2]], 6: [[0, 0], [0, 2], [1, 0], [1, 2], [2, 0], [2, 2]] };
  A.dieFace = function (v) {
    var pos = A.DIE_PIPS[v] || [];
    var red = (v === 1 || v === 4);
    var s = '<span class="dieface__pips' + (red ? ' dieface__pips--red' : '') + '">';
    for (var i = 0; i < pos.length; i++) {
      if (v === 1) s += '<i class="diepip diepip--big"></i>';
      else s += '<i class="diepip" style="grid-area:' + (pos[i][0] + 1) + '/' + (pos[i][1] + 1) + '"></i>';
    }
    return s + '</span>';
  };
  /* 큐브 6면: front=1, back=6, right=3, left=4, top=2, bottom=5 (마주보는 면의 합 7) */
  A.dieCube = function () {
    return '<span class="die3d__cube">' +
      '<span class="dieface dieface--front" data-face="1">' + A.dieFace(1) + '</span>' +
      '<span class="dieface dieface--back" data-face="6">' + A.dieFace(6) + '</span>' +
      '<span class="dieface dieface--right" data-face="3">' + A.dieFace(3) + '</span>' +
      '<span class="dieface dieface--left" data-face="4">' + A.dieFace(4) + '</span>' +
      '<span class="dieface dieface--top" data-face="2">' + A.dieFace(2) + '</span>' +
      '<span class="dieface dieface--bottom" data-face="5">' + A.dieFace(5) + '</span>' +
      '</span>';
  };
  /* 값 v가 앞을 보도록 하는 큐브 회전각(deg) */
  A.dieRot = function (v) {
    return ({ 1: [0, 0], 2: [-90, 0], 3: [0, -90], 4: [0, 90], 5: [90, 0], 6: [0, 180] })[v] || [0, 0];
  };
  A.die3DHTML = function (v, extraCls) {
    var r = A.dieRot(v);
    return '<span class="die3d ' + (extraCls || '') + '"><span class="die3d__cube" style="transform:rotateX(' + r[0] + 'deg) rotateY(' + r[1] + 'deg)">' + A.dieCube().replace('<span class="die3d__cube">', '').replace(/<\/span>$/, '') + '</span></span>';
  };

  /* =====================================================================
     6) 마작패 — 상아색 두꺼운 입체 패 (3D 베벨 · 초록/파랑 뒷면 · 萬·筒·索·風牌·三元牌 + 花牌)
     ===================================================================== */
  var MAHJONG_HONOR = ['東', '南', '西', '北', '中', '發', '白'];
  var MAHJONG_NUM = ['一', '二', '三', '四', '五', '六', '七', '八', '九'];
  var PIN_COL = { 1: '#1B6E45', 2: '#1B6E45', 3: '#C8372D', 4: '#1E5A9E', 5: '#1B6E45', 6: '#C8372D', 7: '#1E5A9E', 8: '#1B6E45', 9: '#C8372D' };
  var MJ_SERIF = "font-family:'Songti SC','SimSun','Noto Serif TC','PMingLiU','Batang',serif";
  function mjDot(x, y, r, c) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '"/>' +
      '<circle cx="' + x + '" cy="' + y + '" r="' + (r * 0.64).toFixed(2) + '" fill="#FFFDF2"/>' +
      '<circle cx="' + x + '" cy="' + y + '" r="' + (r * 0.3).toFixed(2) + '" fill="' + c + '"/>' +
      '<circle cx="' + x + '" cy="' + y + '" r="' + (r * 0.11).toFixed(2) + '" fill="#FFFDF2"/>';
  }
  function mjBam(x, y, c) {
    return '<g>' +
      '<rect x="' + (x - 3.5) + '" y="' + (y - 8.5) + '" width="7" height="17" rx="3.4" fill="' + c + '"/>' +
      '<rect x="' + (x - 3.5) + '" y="' + (y - 1) + '" width="7" height="2" fill="#FFF8E0" opacity=".92"/>' +
      '<ellipse cx="' + x + '" cy="' + (y - 8.2) + '" rx="3.4" ry="1.3" fill="#FFF8E0" opacity=".55"/>' +
      '<rect x="' + (x - 1.2) + '" y="' + (y - 7) + '" width="2.4" height="12" rx="1.2" fill="#FFFFFF" opacity=".3"/>' +
      '</g>';
  }
  A.mahjongFace = function (t) {
    /* t: 0..8 萬 / 9..17 筒 / 18..26 索 / 27..33 字牌 / 34..41 花牌 */
    var face = '';
    if (t < 9) { /* 萬子 */
      face = '<text x="30" y="35" text-anchor="middle" font-size="25" font-weight="900" fill="#16305E" class="glyph-trad" style="' + MJ_SERIF + '">' + MAHJONG_NUM[t] + '</text>' +
        '<text x="30" y="69" text-anchor="middle" font-size="29" font-weight="900" fill="#C0241A" class="glyph-trad" style="' + MJ_SERIF + '">萬</text>';
    } else if (t < 18) { /* 筒子 — 동심원(핀즈) */
      var n = t - 8;
      if (n === 1) {
        face = '<circle cx="30" cy="42" r="19" fill="#1B6E45"/>' +
          '<circle cx="30" cy="42" r="15.5" fill="#FFFDF2"/>' +
          '<circle cx="30" cy="42" r="11.5" fill="#C8372D"/>' +
          '<circle cx="30" cy="42" r="7.2" fill="#FFFDF2"/>' +
          '<circle cx="30" cy="42" r="3.6" fill="#1B6E45"/>' +
          '<circle cx="24.5" cy="36.5" r="2" fill="#FFFFFF" opacity=".7"/>';
      } else {
        var col = PIN_COL[n];
        var pos = [[16, 22], [44, 22], [16, 42], [44, 42], [16, 62], [44, 62]];
        if (n === 2) pos = [[30, 25], [30, 59]];
        else if (n === 3) pos = [[17, 21], [30, 42], [43, 63]];
        else if (n === 5) pos = [[16, 22], [44, 22], [30, 42], [16, 62], [44, 62]];
        else if (n === 6) pos = [[16, 20], [44, 20], [16, 42], [44, 42], [16, 64], [44, 64]];
        else if (n === 7) pos = [[16, 18], [44, 18], [30, 30], [16, 44], [44, 44], [16, 66], [44, 66]];
        else if (n === 9) pos = [[16, 20], [30, 20], [44, 20], [16, 42], [30, 42], [44, 42], [16, 64], [30, 64], [44, 64]];
        var rr = n >= 7 ? 6.4 : (n >= 4 ? 7 : 8.2);
        for (var i = 0; i < pos.length; i++) face += mjDot(pos[i][0], pos[i][1], rr, col);
      }
    } else if (t < 27) { /* 索子 — 대나무 */
      var m = t - 17;
      if (m === 1) { /* 一索 = 새(참새) 전통 도안 */
        face = '<path d="M30 13 Q40 19 36 32 Q48 36 44 52 Q38 66 30 72 Q22 66 16 52 Q12 36 24 32 Q20 19 30 13 Z" fill="#1B6E45"/>' +
          '<path d="M30 17 Q33 27 30 39 Q27 27 30 17 Z" fill="#C8372D"/>' +
          '<path d="M22 34 Q18 42 16 52 M38 34 Q42 42 44 52" stroke="#0E4D2E" stroke-width="2.4" fill="none"/>' +
          '<circle cx="30" cy="27" r="2.2" fill="#FFFDF2"/><circle cx="30" cy="27" r="1" fill="#1B2430"/>' +
          '<path d="M30 29 L26 33 L34 33 Z" fill="#E8A020"/>' +
          '<path d="M30 46 L30 68" stroke="#FFF8E0" stroke-width="1.8" opacity=".8"/>';
      } else {
        var bcol = m === 6 ? ['#1B6E45', '#C8372D'] : (m === 9 ? ['#1E5A9E', '#C8372D', '#1B6E45'] : ['#1E5A9E', '#1B6E45']);
        var bpos = [];
        if (m === 2) bpos = [[30, 26], [30, 58]];
        else if (m === 3) bpos = [[18, 22], [30, 42], [42, 62]];
        else if (m === 4) bpos = [[18, 22], [42, 22], [18, 60], [42, 60]];
        else if (m === 5) bpos = [[16, 21], [44, 21], [30, 42], [16, 63], [44, 63]];
        else if (m === 6) bpos = [[17, 20], [43, 20], [17, 42], [43, 42], [17, 64], [43, 64]];
        else if (m === 7) bpos = [[16, 18], [44, 18], [30, 30], [16, 44], [44, 44], [16, 66], [44, 66]];
        else if (m === 8) bpos = [[16, 18], [44, 18], [16, 36], [44, 36], [16, 54], [44, 54], [16, 72], [44, 72]];
        else if (m === 9) bpos = [[16, 20], [30, 20], [44, 20], [16, 42], [30, 42], [44, 42], [16, 64], [30, 64], [44, 64]];
        for (var j = 0; j < bpos.length; j++) face += mjBam(bpos[j][0], bpos[j][1], bcol[j % bcol.length]);
      }
    } else if (t < 34) { /* 字牌 */
      var h = t - 27;
      var hc = h === 4 ? '#C0241A' : (h === 5 ? '#1B6E45' : (h === 6 ? '#1E5A9E' : '#16305E'));
      if (h === 6) { /* 白板: 파란 이중 테두리 */
        face = '<rect x="11" y="14" width="38" height="58" rx="5" fill="none" stroke="#1E5A9E" stroke-width="3.6"/>' +
          '<rect x="16.5" y="19.5" width="27" height="47" rx="3" fill="none" stroke="#1E5A9E" stroke-width="1.4" opacity=".8"/>' +
          '<path d="M16.5 32 L24 19.5 M43.5 32 L36 19.5 M16.5 54 L24 66.5 M43.5 54 L36 66.5" stroke="#1E5A9E" stroke-width="1.2" opacity=".55"/>';
      } else {
        face = '<text x="30" y="59" text-anchor="middle" font-size="42" font-weight="900" fill="' + hc + '" class="glyph-trad" style="' + MJ_SERIF + '">' + MAHJONG_HONOR[h] + '</text>';
      }
    } else { /* 花牌 */
      var f = t - 34;
      var fl = ['春', '夏', '秋', '冬', '梅', '蘭', '菊', '竹'][f % 8];
      var fc = f < 4 ? '#C0241A' : '#1B6E45';
      face = '<text x="30" y="47" text-anchor="middle" font-size="31" font-weight="900" fill="' + fc + '" class="glyph-trad" style="' + MJ_SERIF + '">' + fl + '</text>' +
        '<text x="30" y="69" text-anchor="middle" font-size="12" font-weight="900" fill="#B08A2A">' + (f < 4 ? ['春', '夏', '秋', '冬'][f % 4] : ['梅', '蘭', '菊', '竹'][(f - 4) % 4]) + '</text>';
    }
    return '<svg viewBox="0 0 60 86" class="mj-svg" aria-hidden="true" preserveAspectRatio="xMidYMid meet">' +
      '<defs>' +
      '<linearGradient id="mjFront" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFEF9"/><stop offset=".5" stop-color="#F8F2E0"/><stop offset="1" stop-color="#E7DCBC"/></linearGradient>' +
      '<linearGradient id="mjRim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2E8A62"/><stop offset="1" stop-color="#145A3E"/></linearGradient>' +
      '</defs>' +
      /* 두꺼운 패의 옆면(아래 초록 면) */
      '<rect x="3" y="7" width="55" height="77" rx="7" fill="url(#mjRim)"/>' +
      '<rect x="3" y="4.5" width="55" height="77" rx="7" fill="#E6D9B7"/>' +
      /* 상아색 앞면 */
      '<rect x="2" y="1" width="56" height="78" rx="7" fill="url(#mjFront)" stroke="#CBBE99" stroke-width="1.3"/>' +
      /* 베벨 하이라이트 */
      '<path d="M5.5 71 L5.5 8 Q5.5 4.5 9 4.5 L51 4.5" stroke="#FFFFFF" stroke-width="1.8" fill="none" opacity=".95" stroke-linecap="round"/>' +
      '<path d="M54.5 6 L54.5 72" stroke="#B7A676" stroke-width="1" opacity=".55"/>' +
      /* 함몰 음각 테 */
      '<rect x="6" y="5" width="48" height="70" rx="4.5" fill="none" stroke="rgba(120,100,55,.35)" stroke-width="1"/>' +
      '<rect x="7.2" y="6.2" width="45.6" height="67.6" rx="3.8" fill="none" stroke="rgba(255,255,255,.7)" stroke-width=".8"/>' +
      face + '</svg>';
  };
  A.mahjongBack = function (variant) {
    var blue = variant === 'blue';
    var id = blue ? 'mjBkBlue' : 'mjBkGreen';
    var c1 = blue ? '#3E86C8' : '#2E9A6C', c2 = blue ? '#14406C' : '#0F4D35';
    return '<svg viewBox="0 0 60 86" class="mj-svg mj-svg--back" aria-hidden="true">' +
      '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></linearGradient>' +
      '<pattern id="' + id + 'P" width="9" height="9" patternUnits="userSpaceOnUse"><path d="M0 4.5 L4.5 0 L9 4.5 L4.5 9 Z" fill="none" stroke="rgba(255,255,255,.28)" stroke-width="1"/></pattern></defs>' +
      '<rect x="3" y="7" width="55" height="77" rx="7" fill="#0B3A2A"/>' +
      '<rect x="2" y="1" width="56" height="78" rx="7" fill="url(#' + id + ')"/>' +
      '<rect x="4.5" y="3.5" width="51" height="73" rx="5" fill="url(#' + id + 'P)"/>' +
      '<rect x="6" y="5" width="48" height="70" rx="4.5" fill="none" stroke="rgba(255,255,255,.65)" stroke-width="1.3"/>' +
      '<circle cx="30" cy="40" r="12" fill="none" stroke="#FFE29A" stroke-width="1.6" opacity=".9"/>' +
      '<circle cx="30" cy="40" r="6.5" fill="#FFE29A" opacity=".9"/>' +
      '<path d="M30 4 L30 76 M4 40 L56 40" stroke="rgba(255,255,255,.35)" stroke-width=".8"/>' +
      '</svg>';
  };
  A.mahjongFaceHTML = function (t, cls) {
    return '<span class="mjface ' + (cls || '') + '" data-tile="' + t + '">' + A.mahjongFace(t) + '</span>';
  };

  /* =====================================================================
     7) 트럼프 52장 — 실제 카지노 플레잉 카드 (선명한 ♠♥♦♣ 인덱스 · 궁정 코트 카드 · 격자 뒷면)
     ===================================================================== */
  var SUIT_CH = ['♠', '♥', '♦', '♣'];
  var RANK_CH = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  var PIP_LAYOUT = {
    1: [[50, 70, 1]],
    2: [[50, 40], [50, 100]],
    3: [[50, 36], [50, 70], [50, 104]],
    4: [[34, 40], [66, 40], [34, 100], [66, 100]],
    5: [[34, 40], [66, 40], [50, 70], [34, 100], [66, 100]],
    6: [[34, 36], [66, 36], [34, 70], [66, 70], [34, 104], [66, 104]],
    7: [[34, 36], [66, 36], [50, 53], [34, 70], [66, 70], [34, 104], [66, 104]],
    8: [[34, 36], [66, 36], [50, 53], [34, 70], [66, 70], [50, 87], [34, 104], [66, 104]],
    9: [[34, 34], [66, 34], [34, 58], [66, 58], [50, 46], [50, 70], [34, 94], [66, 94], [50, 106]],
    10: [[34, 32], [66, 32], [50, 43], [34, 54], [66, 54], [34, 86], [66, 86], [50, 97], [34, 108], [66, 108]]
  };
  var CARD_SERIF = "font-family:Georgia,'Times New Roman','Noto Serif',serif";
  function courtHalf(rank, col) {
    /* 한쪽(위) 궁정 코트 도안: 영역 x 24..76, y 18..70 (아래쪽은 180° 회전 대칭) */
    var robe = rank === 12 ? '#B3231C' : (rank === 11 ? '#1E4F8C' : '#5B3A8C');
    var robe2 = rank === 12 ? '#8E1A14' : (rank === 11 ? '#153A6B' : '#452A70');
    var trim = '#D9A63A';
    var hair = rank === 11 ? '#D9A63A' : (rank === 12 ? '#4A3116' : '#6B3A1E');
    var s = '';
    /* 패널 */
    s += '<rect x="24" y="19" width="52" height="51" rx="3" fill="#FCF4DC" stroke="' + trim + '" stroke-width="1.5"/>';
    s += '<rect x="27" y="22" width="46" height="45" rx="2" fill="none" stroke="' + col + '" stroke-width=".7" opacity=".45"/>';
    /* 어깨·예복 */
    s += '<path d="M26 70 L31 55 Q38 46 44 50 L50 58 L56 50 Q62 46 69 55 L74 70 Z" fill="' + robe + '"/>';
    s += '<path d="M31 55 Q38 46 44 50 L50 58 L56 50 Q62 46 69 55" fill="none" stroke="' + trim + '" stroke-width="1.6"/>';
    s += '<path d="M36 62 L42 62 M50 64 L50 70 M58 62 L64 62" stroke="' + trim + '" stroke-width="1.2" opacity=".8"/>';
    s += '<circle cx="50" cy="66" r="2" fill="' + trim + '"/><circle cx="40" cy="66" r="1.5" fill="' + trim + '"/><circle cx="60" cy="66" r="1.5" fill="' + trim + '"/>';
    /* 옷깃 */
    s += '<path d="M43 51 L50 62 L57 51 L53 47 L47 47 Z" fill="#FFFDF4" stroke="' + trim + '" stroke-width="1.2"/>';
    /* 목·얼굴 */
    s += '<rect x="46" y="42" width="8" height="8" fill="#E8C39B"/>';
    s += '<ellipse cx="50" cy="35" rx="9.5" ry="11" fill="#F3D2AC" stroke="#7A5A32" stroke-width="1.2"/>';
    /* 머리카락 */
    s += '<path d="M40 35 Q39 22 50 21 Q61 22 60 35 Q58 27 50 26 Q42 27 40 35 Z" fill="' + hair + '"/>';
    /* 눈·입 */
    s += '<circle cx="46" cy="36" r="1.3" fill="#2A2118"/><circle cx="54" cy="36" r="1.3" fill="#2A2118"/>';
    s += '<path d="M47 41 Q50 43.5 53 41" stroke="#9A3A2A" stroke-width="1.1" fill="none" stroke-linecap="round"/>';
    /* 왕관 — K: 높은 십자관 / Q: 뾰족 보석관 / J: 깃털 모자 */
    if (rank === 12) {
      s += '<path d="M39 25 L41 16 L46 21 L50 13 L54 21 L59 16 L61 25 Z" fill="#E8B836" stroke="#7A4E0E" stroke-width="1.2"/>';
      s += '<rect x="48.6" y="9" width="2.8" height="7" fill="#E8B836" stroke="#7A4E0E" stroke-width=".8"/><rect x="46.5" y="11" width="7" height="2.6" fill="#E8B836" stroke="#7A4E0E" stroke-width=".8"/>';
      s += '<circle cx="50" cy="20" r="1.8" fill="#C0241A"/><circle cx="44" cy="22" r="1.3" fill="#1E5A9E"/><circle cx="56" cy="22" r="1.3" fill="#1B6E45"/>';
      /* 수염 */
      s += '<path d="M45 44 Q50 52 55 44 Q53 48 50 49 Q47 48 45 44 Z" fill="#4A3116"/>';
      /* 검 */
      s += '<path d="M70 24 L76 36" stroke="#9AA3AD" stroke-width="2.4" stroke-linecap="round"/><path d="M68 36 L74 33" stroke="' + trim + '" stroke-width="2"/>';
    } else if (rank === 11) {
      s += '<path d="M38 26 L42 17 L47 23 L50 15 L53 23 L58 17 L62 26 Z" fill="#E8B836" stroke="#7A4E0E" stroke-width="1.2"/>';
      s += '<circle cx="50" cy="21" r="2" fill="#C0241A"/><circle cx="43" cy="23" r="1.3" fill="#1E5A9E"/><circle cx="57" cy="23" r="1.3" fill="#1B6E45"/>';
      /* 부채·꽃 */
      s += '<path d="M68 46 Q74 32 76 26 Q70 36 64 44 Z" fill="#F2A8C0" stroke="#A85A78" stroke-width=".8"/><circle cx="67" cy="45" r="2.2" fill="#F6D743"/>';
      s += '<path d="M40 24 Q34 28 34 36" stroke="' + hair + '" stroke-width="3" fill="none" stroke-linecap="round"/>';
    } else {
      s += '<path d="M36 25 Q50 15 64 25 L60 27 Q50 21 40 27 Z" fill="#2E6B4E" stroke="#18402E" stroke-width="1.1"/>';
      s += '<path d="M62 24 Q72 14 74 20 Q70 22 66 27 Z" fill="#E8A020" stroke="#8A5A10" stroke-width=".9"/>';
      s += '<circle cx="50" cy="23" r="2.2" fill="' + trim + '"/>';
      /* 도끼 · 홀 */
      s += '<path d="M69 20 L71 50" stroke="#8A5A22" stroke-width="2"/><path d="M66 24 Q73 22 75 28 L68 30 Z" fill="#9AA3AD" stroke="#4F5964" stroke-width=".8"/>';
    }
    /* 가슴의 슈트 문양 */
    s += '<text x="50" y="86" text-anchor="middle" font-size="10" fill="#FFFDF4" opacity=".95">' + col + '</text>';
    return s;
  }
  A.playingCard = function (rank, suit) {
    /* rank 0..12 (A..K), suit 0..3 (♠♥♦♣) */
    var red = suit === 1 || suit === 2;
    var col = red ? '#C41E28' : '#161D26';
    var ch = RANK_CH[rank], sc = SUIT_CH[suit];
    var s = '<svg viewBox="0 0 100 140" class="pc-svg" aria-hidden="true" preserveAspectRatio="xMidYMid meet">' +
      '<defs>' +
      '<linearGradient id="pcPaper" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".55" stop-color="#FDFBF3"/><stop offset="1" stop-color="#F0EBDC"/></linearGradient>' +
      '<linearGradient id="pcSheen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".9"/><stop offset=".4" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient>' +
      '</defs>' +
      '<rect x="0.8" y="0.8" width="98.4" height="138.4" rx="8.5" fill="url(#pcPaper)" stroke="#B7AE99" stroke-width="1.6"/>' +
      '<rect x="4" y="4" width="92" height="132" rx="5.5" fill="none" stroke="rgba(150,140,110,.28)" stroke-width=".8"/>' +
      '<path d="M3 30 L3 9 Q3 3 9 3 L30 3" stroke="url(#pcSheen)" stroke-width="2.4" fill="none" opacity=".8"/>';
    /* 좌상단 인덱스 */
    s += '<text x="11" y="22" text-anchor="middle" font-size="' + (ch.length > 1 ? 15 : 19) + '" font-weight="900" fill="' + col + '" style="' + CARD_SERIF + '">' + ch + '</text>' +
      '<text x="11" y="35" text-anchor="middle" font-size="13" fill="' + col + '">' + sc + '</text>';
    /* 우하단 인덱스(180° 회전) */
    s += '<g transform="translate(100,140) rotate(180)"><text x="11" y="22" text-anchor="middle" font-size="' + (ch.length > 1 ? 15 : 19) + '" font-weight="900" fill="' + col + '" style="' + CARD_SERIF + '">' + ch + '</text>' +
      '<text x="11" y="35" text-anchor="middle" font-size="13" fill="' + col + '">' + sc + '</text></g>';
    if (rank >= 10) { /* J / Q / K 궁정 코트 카드 — 상하 180° 대칭 2인 도안 */
      s += '<g>' + courtHalf(rank, col) + '</g>';
      s += '<g transform="translate(100,140) rotate(180)">' + courtHalf(rank, col) + '</g>';
      s += '<line x1="24" y1="69.5" x2="76" y2="69.5" stroke="#D9A63A" stroke-width="1.2"/>';
      s += '<line x1="24" y1="70.5" x2="76" y2="70.5" stroke="#D9A63A" stroke-width="1.2"/>';
    } else if (rank === 0) { /* A — 큰 슈트 + 화려한 링 */
      s += '<circle cx="50" cy="70" r="24" fill="none" stroke="' + col + '" stroke-width="1.2" opacity=".35"/>' +
        '<circle cx="50" cy="70" r="20" fill="none" stroke="' + col + '" stroke-width=".7" opacity=".35"/>' +
        '<text x="50" y="90" text-anchor="middle" font-size="54" fill="' + col + '">' + sc + '</text>';
    } else {
      var lay = PIP_LAYOUT[rank + 1] || [];
      for (var i = 0; i < lay.length; i++) {
        var px = lay[i][0], py = lay[i][1];
        var rot = py > 70 ? ' transform="rotate(180 ' + px + ' ' + py + ')"' : '';
        s += '<text x="' + px + '" y="' + (py + 6.5) + '" text-anchor="middle" font-size="19.5" fill="' + col + '"' + rot + '>' + sc + '</text>';
      }
    }
    s += '</svg>';
    return s;
  };
  A.cardBack = function (kind) {
    var red = kind === 'red';
    var id = red ? 'cbRed' : 'cbBlue';
    var cBg = red ? '#8E1826' : '#164582', cBase = red ? '#B42A3A' : '#2A63AE', cHi = red ? '#F0A6A6' : '#9CCCF4';
    return '<svg viewBox="0 0 100 140" class="pc-svg pc-svg--back" aria-hidden="true" preserveAspectRatio="xMidYMid meet">' +
      '<defs>' +
      '<linearGradient id="' + id + 'G" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + cBase + '"/><stop offset="1" stop-color="' + cBg + '"/></linearGradient>' +
      '<pattern id="' + id + 'P" width="12" height="12" patternUnits="userSpaceOnUse">' +
      '<path d="M0 0 L12 12 M12 0 L0 12" stroke="' + cHi + '" stroke-width="1.4" opacity=".55"/>' +
      '<path d="M6 0 L12 6 L6 12 L0 6 Z" fill="none" stroke="#FFFFFF" stroke-width=".8" opacity=".55"/>' +
      '<circle cx="6" cy="6" r="1.2" fill="#FFFFFF" opacity=".65"/></pattern>' +
      '</defs>' +
      '<rect x="0.8" y="0.8" width="98.4" height="138.4" rx="8.5" fill="#FFFFFF" stroke="#B7AE99" stroke-width="1.6"/>' +
      '<rect x="4.5" y="4.5" width="91" height="131" rx="5.5" fill="url(#' + id + 'G)"/>' +
      '<rect x="4.5" y="4.5" width="91" height="131" rx="5.5" fill="url(#' + id + 'P)"/>' +
      '<rect x="4.5" y="4.5" width="91" height="131" rx="5.5" fill="none" stroke="#FFFFFF" stroke-width="1.5" opacity=".9"/>' +
      '<rect x="8.5" y="8.5" width="83" height="123" rx="3.5" fill="none" stroke="' + cHi + '" stroke-width="1" opacity=".85"/>' +
      '<ellipse cx="50" cy="70" rx="21" ry="27" fill="' + cBg + '" stroke="#FFE29A" stroke-width="1.7"/>' +
      '<ellipse cx="50" cy="70" rx="15.5" ry="21" fill="none" stroke="#FFE29A" stroke-width="1" opacity=".75"/>' +
      '<path d="M50 51 L59 66 L55 86 L45 86 L41 66 Z" fill="#FFE29A"/>' +
      '<circle cx="50" cy="70" r="4.6" fill="' + cBg + '"/><circle cx="50" cy="70" r="2" fill="#FFE29A"/>' +
      '<g fill="#FFE29A" opacity=".9"><circle cx="14" cy="14" r="1.6"/><circle cx="86" cy="14" r="1.6"/><circle cx="14" cy="126" r="1.6"/><circle cx="86" cy="126" r="1.6"/></g>' +
      '</svg>';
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
