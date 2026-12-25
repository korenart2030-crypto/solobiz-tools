/* ============================================================================
   GAMEOK real boards — C등급 보드게임 실물 그래픽 보강 모듈 (2026-12-22)
   work/real-art-pack-2026-12-22/patch_preview/real_boards.js
   ----------------------------------------------------------------------------
   · dist/shared/real_boards.js 로 배포. 게임 스크립트들 뒤, KP.boot() 앞에서 로드.
   · KP.register 로 등록된 게임 정의의 render() 를 감싸(wrap) 렌더 직후 보강한다:
       1) 도미노(dominoes)   — 숫자 칸 → 점(pip) 박힌 상아 도미노 패 (3×3 pip)
       2) 백개먼(backgammon) — 숫자 격자 → 월넛/펠트 보드 + 24 삼각 포인트 + 원목/상아 말
       3) 체커(checkers)     — CSS 원형 → 조각된 나무 체커알(적목·흑단, 음각 링)
       4) 다트(darts)        — 다트판 SVG(20섹터·더블/트리플 링·불) + 클릭 선택
       5) 볼링(bowling)      — 레인·거터·10핀 SVG (🎳⚪ 텍스트 대체)
       6) 컬링(curling)      — 아이스 시트·하우스(링)·스톤 SVG
       7) 쇼기·상치          — art.js data-URI 판 SVG(격자·별·楚河漢界)를
                               실물 wood_go 질감 위에 다시 얹음
       8) 전함(battleship)   — cssText 덮어쓰기로 풀린 grid-template-columns 복구
   · 텍스처: real_boards.js 와 같은 폴더의 textures/*.webp (CC0 1.0, LICENSES.md)
   · 모든 보강은 실패해도 원래 게임이 그대로 동작하도록 try/catch 로 격리한다.
   ========================================================================== */
(function () {
  'use strict';
  var KP = window.KP;
  if (!KP || !KP.games) return;

  /* ---------- 텍스처 기준 경로 (shared/real_boards.js → shared/textures/) ---------- */
  var BASE = (function () {
    try {
      var s = document.currentScript && document.currentScript.src;
      if (!s) {
        var ts = document.getElementsByTagName('script');
        for (var i = ts.length - 1; i >= 0; i--) {
          if (/real_boards\.js/.test(ts[i].src || '')) { s = ts[i].src; break; }
        }
      }
      return String(s || '').replace(/real_boards\.js(\?.*)?$/, '') + 'textures/';
    } catch (e) { return 'textures/'; }
  })();
  function T(name) { return 'url("' + BASE + name + '")'; }
  function svgURL(svg) {
    return 'url("data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg) + '")';
  }

  /* ==========================================================================
     A. SVG 그래픽 생성기
     ========================================================================== */

  /* ---- A-1. 도미노 pip 패 (1~9) ---- */
  var PIP_POS = {
    1: [[50, 50]],
    2: [[24, 24], [76, 76]],
    3: [[24, 24], [50, 50], [76, 76]],
    4: [[24, 24], [76, 24], [24, 76], [76, 76]],
    5: [[24, 24], [76, 24], [50, 50], [24, 76], [76, 76]],
    6: [[24, 22], [76, 22], [24, 50], [76, 50], [24, 78], [76, 78]],
    7: [[24, 20], [76, 20], [24, 50], [50, 50], [76, 50], [24, 80], [76, 80]],
    8: [[24, 20], [50, 20], [76, 20], [24, 50], [76, 50], [24, 80], [50, 80], [76, 80]],
    9: [[24, 20], [50, 20], [76, 20], [24, 50], [50, 50], [76, 50], [24, 80], [50, 80], [76, 80]]
  };
  function dominoTileSVG(n) {
    n = Math.max(0, Math.min(9, Number(n) || 0));
    var pips = '';
    var pts = PIP_POS[n] || [];
    for (var i = 0; i < pts.length; i++) {
      pips += '<circle cx="' + pts[i][0] + '" cy="' + (pts[i][1] + 1.6) + '" r="7.6" fill="#B7A47E" opacity=".55"/>' +
              '<circle cx="' + pts[i][0] + '" cy="' + pts[i][1] + '" r="7.3" fill="#231A12"/>' +
              '<circle cx="' + (pts[i][0] - 2.1) + '" cy="' + (pts[i][1] - 2.3) + '" r="2.0" fill="rgba(255,255,255,.28)"/>';
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" class="rt-pip-svg" aria-hidden="true">' +
      '<defs>' +
        '<linearGradient id="dti" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0" stop-color="#FFFEF8"/><stop offset=".55" stop-color="#F5EDD8"/><stop offset="1" stop-color="#DFD0AE"/>' +
        '</linearGradient>' +
      '</defs>' +
      '<rect x="3.5" y="3.5" width="93" height="93" rx="13" fill="url(#dti)" stroke="#B29C72" stroke-width="2.6"/>' +
      '<rect x="9" y="9" width="82" height="82" rx="9" fill="none" stroke="#CDBB95" stroke-width="1.5" opacity=".85"/>' +
      '<path d="M13 10.5 H87" stroke="rgba(255,255,255,.85)" stroke-width="1.6" stroke-linecap="round"/>' +
      pips +
      '</svg>';
  }

  /* ---- A-2. 나무 체커알 ---- */
  function checkerSVG(kind) {
    var c = kind === 'r'
      ? { hi: '#F4967C', mid: '#C13A2A', lo: '#7C1C12', edge: '#450D07', ring: 'rgba(70,8,4,.62)', ringHi: 'rgba(255,190,160,.36)' }
      : { hi: '#75706A', mid: '#302C29', lo: '#141211', edge: '#050505', ring: 'rgba(0,0,0,.62)', ringHi: 'rgba(255,255,255,.20)' };
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">' +
      '<defs><radialGradient id="g" cx="36%" cy="30%" r="78%">' +
        '<stop offset="0" stop-color="' + c.hi + '"/><stop offset=".38" stop-color="' + c.mid + '"/>' +
        '<stop offset=".8" stop-color="' + c.lo + '"/><stop offset="1" stop-color="' + c.edge + '"/>' +
      '</radialGradient></defs>' +
      '<circle cx="50" cy="55" r="45" fill="rgba(0,0,0,.38)"/>' +
      '<circle cx="50" cy="50" r="45" fill="url(#g)" stroke="' + c.edge + '" stroke-width="2"/>' +
      '<circle cx="50" cy="50" r="36" fill="none" stroke="' + c.ring + '" stroke-width="2.6"/>' +
      '<circle cx="50" cy="50" r="34" fill="none" stroke="' + c.ringHi + '" stroke-width="1.2"/>' +
      '<circle cx="50" cy="50" r="22" fill="none" stroke="' + c.ring + '" stroke-width="2"/>' +
      '<circle cx="50" cy="50" r="20.4" fill="none" stroke="' + c.ringHi + '" stroke-width="1"/>' +
      '<ellipse cx="38" cy="29" rx="15" ry="7.5" fill="rgba(255,255,255,.22)" transform="rotate(-28 38 30)"/>' +
      '</svg>';
  }

  /* ---- A-3. 다트판 (정통 20섹터 · 더블/트리플 · 불) ---- */
  var DART_ORDER = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
  function polar(cx, cy, r, deg) {
    var a = (deg - 90) * Math.PI / 180;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  }
  function annSec(cx, cy, r0, r1, a0, a1) {
    var p0 = polar(cx, cy, r1, a0), p1 = polar(cx, cy, r1, a1), p2 = polar(cx, cy, r0, a1), p3 = polar(cx, cy, r0, a0);
    var large = (a1 - a0) > 180 ? 1 : 0;
    return 'M' + p0[0].toFixed(2) + ' ' + p0[1].toFixed(2) +
      'A' + r1 + ' ' + r1 + ' 0 ' + large + ' 1 ' + p1[0].toFixed(2) + ' ' + p1[1].toFixed(2) +
      'L' + p2[0].toFixed(2) + ' ' + p2[1].toFixed(2) +
      'A' + r0 + ' ' + r0 + ' 0 ' + large + ' 0 ' + p3[0].toFixed(2) + ' ' + p3[1].toFixed(2) + 'Z';
  }
  function dartboardSVG() {
    var cx = 110, cy = 110, R = 92;
    var f = R / 170;
    var rBi = 6.35 * f, rBo = 15.9 * f, rTi = 99 * f, rTo = 107 * f, rDi = 162 * f, rDo = 170 * f;
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 220" class="rt-dart-svg" role="img" aria-label="dartboard">';
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="106" fill="#2A2118"/>';
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="104" fill="none" stroke="#6B5232" stroke-width="2.6"/>';
    for (var i = 0; i < 20; i++) {
      var n = DART_ORDER[i], a0 = i * 18 - 9, a1 = i * 18 + 9;
      var body = (i % 2 === 0) ? '#221E1B' : '#EFE2C0';
      var ringC = (i % 2 === 0) ? '#C8281E' : '#1E7A46';
      s += '<path d="' + annSec(cx, cy, rBo, rTi, a0, a1) + '" fill="' + body + '" stroke="rgba(240,232,210,.55)" stroke-width=".6" data-rt-dnum="' + n + '" data-rt-dmult="1"/>';
      s += '<path d="' + annSec(cx, cy, rTi, rTo, a0, a1) + '" fill="' + ringC + '" stroke="rgba(240,232,210,.55)" stroke-width=".6" data-rt-dnum="' + n + '" data-rt-dmult="3"/>';
      s += '<path d="' + annSec(cx, cy, rTo, rDi, a0, a1) + '" fill="' + body + '" stroke="rgba(240,232,210,.55)" stroke-width=".6" data-rt-dnum="' + n + '" data-rt-dmult="1"/>';
      s += '<path d="' + annSec(cx, cy, rDi, rDo, a0, a1) + '" fill="' + ringC + '" stroke="rgba(240,232,210,.55)" stroke-width=".6" data-rt-dnum="' + n + '" data-rt-dmult="2"/>';
      var lp = polar(cx, cy, 98.6, i * 18);
      s += '<text x="' + lp[0].toFixed(1) + '" y="' + (lp[1] + 3.4).toFixed(1) + '" text-anchor="middle" font-size="10.5" font-weight="900" fill="#F5ECD2" font-family="Arial,Helvetica,sans-serif">' + n + '</text>';
    }
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + rBo.toFixed(2) + '" fill="#1E7A46" stroke="rgba(240,232,210,.55)" stroke-width=".6" data-rt-dnum="25" data-rt-dmult="1"/>';
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + rBi.toFixed(2) + '" fill="#C8281E" stroke="rgba(240,232,210,.55)" stroke-width=".6" data-rt-dnum="25" data-rt-dmult="2"/>';
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" fill="none" stroke="#6B5232" stroke-width="3"/>';
    s += '</svg>';
    return s;
  }

  /* ---- A-4. 볼링 레인 + 10핀 ---- */
  function bowlingLaneSVG() {
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 150" class="rt-bowl-svg" role="img" aria-label="bowling lane">';
    s += '<defs>' +
      '<linearGradient id="lane" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E9C48A"/><stop offset="1" stop-color="#C99552"/></linearGradient>' +
      '<linearGradient id="gut" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3A2A18"/><stop offset=".5" stop-color="#6B5232"/><stop offset="1" stop-color="#3A2A18"/></linearGradient>' +
      '<radialGradient id="pin" cx="38%" cy="30%" r="75%"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".7" stop-color="#F1EEE6"/><stop offset="1" stop-color="#B9B2A2"/></radialGradient>' +
      '</defs>';
    s += '<rect x="0" y="0" width="220" height="150" rx="12" fill="#1C140C"/>';
    // 거터 (좌우)
    s += '<path d="M12 150 L58 6 L70 6 L40 150 Z" fill="url(#gut)"/>';
    s += '<path d="M208 150 L162 6 L150 6 L180 150 Z" fill="url(#gut)"/>';
    // 레인 (원목 판자)
    s += '<path d="M40 150 L70 6 L150 6 L180 150 Z" fill="url(#lane)"/>';
    for (var k = 1; k < 10; k++) {
      var xb = 40 + k * 14, xt = 70 + k * 8;
      s += '<line x1="' + xb + '" y1="150" x2="' + xt + '" y2="6" stroke="rgba(105,70,30,.38)" stroke-width="1"/>';
    }
    // 파울 라인 · 화살표
    s += '<line x1="36" y1="138" x2="184" y2="138" stroke="#B3261A" stroke-width="3"/>';
    for (var a = 0; a < 7; a++) {
      var ax = 62 + a * 16 + (a - 3) * 0.6, ay = 100 - Math.abs(a - 3) * 2.4;
      s += '<path d="M' + ax + ' ' + ay + ' l5 9 l-10 0 z" fill="rgba(105,70,30,.55)"/>';
    }
    // 핀 10개 (정삼각형 배치)
    var rows = [[-27, -9, 9, 27], [-18, 0, 18], [-9, 9], [0]];
    var py = 30;
    for (var r = 0; r < rows.length; r++) {
      for (var q = 0; q < rows[r].length; q++) {
        var px = 110 + rows[r][q] * 0.95, yy = py + r * 7.5 - (r === 3 ? 2 : 0);
        var sc = .85 + r * .05;
        s += '<g class="bw-pin">';
        s += '<ellipse cx="' + px + '" cy="' + (yy + 8) + '" rx="7" ry="2.6" fill="rgba(0,0,0,.35)"/>';
        s += '<path d="M' + (px - 2.6 * sc) + ' ' + (yy + 8) + ' C' + (px - 7 * sc) + ' ' + (yy + 2) + ', ' + (px - 4.4 * sc) + ' ' + (yy - 2) + ', ' + (px - 3.4 * sc) + ' ' + (yy - 5) + ' C' + (px - 6 * sc) + ' ' + (yy - 8) + ', ' + (px + 6 * sc) + ' ' + (yy - 8) + ', ' + (px + 3.4 * sc) + ' ' + (yy - 5) + ' C' + (px + 4.4 * sc) + ' ' + (yy - 2) + ', ' + (px + 7 * sc) + ' ' + (yy + 2) + ', ' + (px + 2.6 * sc) + ' ' + (yy + 8) + ' Z" fill="url(#pin)" stroke="#8F8776" stroke-width=".7"/>';
        s += '<path d="M' + (px - 3.2 * sc) + ' ' + (yy - 3.2) + ' Q' + px + ' ' + (yy - 2.2) + ' ' + (px + 3.2 * sc) + ' ' + (yy - 3.2) + '" stroke="#C8281E" stroke-width="1.5" fill="none"/>';
        s += '<path d="M' + (px - 2.8 * sc) + ' ' + (yy - 5.4) + ' Q' + px + ' ' + (yy - 4.6) + ' ' + (px + 2.8 * sc) + ' ' + (yy - 5.4) + '" stroke="#C8281E" stroke-width="1.2" fill="none"/></g>';
      }
    }
    // 볼링공 (앞쪽 아래)
    s += '<g class="bw-ball"><circle cx="150" cy="128" r="11" fill="url(#pin)" opacity="0"/>';
    s += '<circle cx="152" cy="126" r="12" fill="#1F3B63"/>';
    s += '<circle cx="148" cy="121" r="3.8" fill="rgba(255,255,255,.28)"/>';
    s += '<circle cx="147" cy="122" r="1.3" fill="#0B1A2E"/><circle cx="152" cy="119.5" r="1.3" fill="#0B1A2E"/><circle cx="153.5" cy="124" r="1.3" fill="#0B1A2E"/></g>';
    s += '</svg>';
    return s;
  }

  /* ---- A-5. 컬링 시트 + 하우스 + 스톤 ---- */
  function curlingSheetSVG() {
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 170" class="rt-curl-svg" role="img" aria-label="curling sheet">';
    s += '<defs>' +
      '<linearGradient id="ice" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F2FAFD"/><stop offset=".5" stop-color="#DDEEF5"/><stop offset="1" stop-color="#C4DEEA"/></linearGradient>' +
      '<radialGradient id="st" cx="36%" cy="30%" r="78%"><stop offset="0" stop-color="#B9BEC4"/><stop offset=".55" stop-color="#7F868E"/><stop offset="1" stop-color="#4E555C"/></radialGradient>' +
      '</defs>';
    s += '<rect x="2" y="2" width="296" height="166" rx="14" fill="url(#ice)" stroke="#8FB2C2" stroke-width="2.4"/>';
    // 빙판 결
    for (var i = 0; i < 7; i++) s += '<line x1="' + (16 + i * 44) + '" y1="10" x2="' + (36 + i * 44) + '" y2="160" stroke="rgba(255,255,255,.55)" stroke-width="2"/>';
    // 센터라인 · 호그라인 · 백라인
    s += '<line x1="12" y1="85" x2="288" y2="85" stroke="#3A6E8E" stroke-width="1.6" opacity=".75"/>';
    s += '<line x1="44" y1="12" x2="44" y2="158" stroke="#C8281E" stroke-width="3"/>';
    s += '<line x1="62" y1="12" x2="62" y2="158" stroke="#3A6E8E" stroke-width="1.2" opacity=".55"/>';
    // 하우스 (링: 파랑·흰·빨강·흰·파랑 버튼)
    var hx = 214, hy = 85;
    s += '<circle cx="' + hx + '" cy="' + hy + '" r="56" fill="#1F5FA8" stroke="#0E3E74" stroke-width="1.4"/>';
    s += '<circle cx="' + hx + '" cy="' + hy + '" r="42" fill="#F6FAFC"/>';
    s += '<circle cx="' + hx + '" cy="' + hy + '" r="29" fill="#C8281E" stroke="#8E1A12" stroke-width="1"/>';
    s += '<circle cx="' + hx + '" cy="' + hy + '" r="16" fill="#F6FAFC"/>';
    s += '<circle cx="' + hx + '" cy="' + hy + '" r="6.5" fill="#1F5FA8"/>';
    // 스톤 2개 (빨강·노랑 손잡이)
    function stone(x, y, col, dark) {
      return '<circle cx="' + (x + 1.6) + '" cy="' + (y + 3) + '" r="13" fill="rgba(0,0,0,.28)"/>' +
        '<circle cx="' + x + '" cy="' + y + '" r="13" fill="url(#st)" stroke="#2E3439" stroke-width="1.2"/>' +
        '<circle cx="' + x + '" cy="' + y + '" r="6.6" fill="' + col + '" stroke="' + dark + '" stroke-width="1"/>' +
        '<circle cx="' + (x - 1.6) + '" cy="' + (y - 1.6) + '" r="2.2" fill="rgba(255,255,255,.4)"/>' +
        '<path d="M' + (x - 9) + ' ' + (y - 3.4) + ' A9.6 9.6 0 0 1 ' + (x - 1.6) + ' ' + (y - 9.4) + '" stroke="rgba(255,255,255,.65)" stroke-width="1.6" fill="none"/>';
    }
    s += '<g class="cl-stone cl-me">' + stone(hx, hy, '#D6281E', '#8E1A12') + '</g>';
    s += '<g class="cl-stone cl-ai">' + stone(hx, hy, '#F2C230', '#A47E10') + '</g>';
    // 해크 (출발점)
    s += '<path d="M22 76 h12 v18 h-12 z" fill="#5C6B73" stroke="#2E3439" stroke-width="1.4"/>';
    s += '</svg>';
    return s;
  }

  /* ==========================================================================
     B. 주입 스타일 (C 게임 전용 — 텍스처는 절대 URL BASE 사용)
     ========================================================================== */
  var CSS = '';

  /* B-1. 도미노 */
  CSS += '' +
    '/* 도미노 — 목재 테이블 + 상아 pip 패 */\n' +
    '#gv-body:has([data-dm-grid]) .v6grid{background-color:#241609 !important;background-image:linear-gradient(160deg,rgba(255,230,190,.10),rgba(0,0,0,.36)),' + T('wood_table.webp') + ' !important;' +
      'background-size:auto, 360px 360px !important;background-position:center !important;background-repeat:no-repeat, repeat !important;' +
      'padding:8px !important;gap:4px !important;border:0 !important;border-radius:16px !important;' +
      'box-shadow:0 0 0 2px #160D05, 0 14px 28px -12px rgba(0,0,0,.65), inset 0 0 20px rgba(0,0,0,.55) !important;}\n' +
    '.v6cell[data-rt-domino="1"]{background:transparent !important;border:0 !important;box-shadow:none !important;border-radius:13px !important;padding:0 !important;overflow:visible !important;}\n' +
    '.v6cell[data-rt-domino="1"] .rt-pip-svg{display:block;width:100%;height:100%;filter:drop-shadow(0 2px 2px rgba(0,0,0,.5));transition:transform .08s ease}\n' +
    '.v6cell[data-rt-domino="1"]:active .rt-pip-svg{transform:scale(.95)}\n' +
    '.v6cell[data-rt-domino="1"].is-sel{box-shadow:0 0 0 3px #FFD34A, 0 0 14px rgba(255,211,74,.75) !important;z-index:2}\n' +
    '.v6cell[data-rt-domino="1"].is-hit{box-shadow:0 0 0 3px #FFE29A, 0 0 12px rgba(255,226,154,.55) !important}\n' +
    '.v6cell[data-rt-domino="1"].is-done{box-shadow:0 0 0 3px #35D08A, 0 0 12px rgba(53,208,138,.5) !important;}\n';

  /* B-2. 백개먼 */
  CSS += '' +
    '/* 백개먼 — 월넛/펠트 보드 · 24 삼각 포인트 · 원목/상아 말 */\n' +
    '#gv-body:has([data-bg-pt]) .v6wrap{background-color:#241609 !important;' +
      'background-image:linear-gradient(160deg,rgba(255,230,190,.10),rgba(0,0,0,.34)),' + T('wood_table.webp') + ' !important;' +
      'background-size:auto, 340px 340px !important;background-repeat:no-repeat, repeat !important;background-position:center !important;' +
      'padding:10px 8px 12px !important;border-radius:16px !important;gap:6px !important;box-sizing:border-box !important;' +
      'box-shadow:0 0 0 2px #160D05, 0 14px 30px -12px rgba(0,0,0,.68), inset 0 0 0 2px rgba(255,220,160,.18), inset 0 0 22px rgba(0,0,0,.55) !important;}\n' +
    '#gv-body:has([data-bg-pt]) [data-bg-ai], #gv-body:has([data-bg-pt]) [data-bg-me]{' +
      'display:grid !important;grid-template-columns:repeat(12, minmax(0,1fr)) !important;grid-template-rows:100% !important;align-items:stretch !important;align-content:stretch !important;gap:0 !important;' +
      'width:100% !important;aspect-ratio:12 / 3.35 !important;padding:0 !important;margin:0 !important;' +
      'background-color:#18643F !important;' +
      'background-image:linear-gradient(90deg, transparent 0 calc(50% - 5px), #2A1708 calc(50% - 5px) calc(50% + 5px), transparent calc(50% + 5px) 100%),' +
        'radial-gradient(120% 120% at 30% 20%, rgba(255,255,255,.10), rgba(255,255,255,0) 46%, rgba(0,0,0,.30) 100%),' + T('felt_green.webp') + ' !important;' +
      'background-size:auto, auto, 190px 190px !important;background-repeat:no-repeat, no-repeat, repeat !important;background-position:center !important;' +
      'border-radius:9px !important;overflow:hidden !important;' +
      'box-shadow:0 0 0 2px #3A2410, inset 0 0 16px rgba(0,0,0,.5) !important;}\n' +
    '#gv-body:has([data-bg-pt]) .v6cell[data-bg-pt]{' +
      'width:auto !important;height:auto !important;aspect-ratio:auto !important;min-width:0 !important;min-height:0 !important;' +
      'font-size:0 !important;line-height:1 !important;border:0 !important;border-radius:0 !important;padding:0 !important;' +
      'display:flex !important;flex-direction:column;align-items:center;box-shadow:none !important;position:relative;}\n' +
    '#gv-body [data-bg-ai] > .v6cell[data-bg-pt]{justify-content:flex-start;clip-path:polygon(0 0, 100% 0, 50% 100%);}\n' +
    '#gv-body [data-bg-me] > .v6cell[data-bg-pt]{justify-content:flex-end;clip-path:polygon(50% 0, 100% 100%, 0 100%);}\n' +
    '#gv-body [data-bg-ai] > .v6cell[data-bg-pt]:nth-child(odd){background:linear-gradient(180deg,#F6E6C4,#E2C58E) !important}\n' +
    '#gv-body [data-bg-ai] > .v6cell[data-bg-pt]:nth-child(even){background:linear-gradient(180deg,#B0592F,#8A3C1C) !important}\n' +
    '#gv-body [data-bg-me] > .v6cell[data-bg-pt]:nth-child(odd){background:linear-gradient(0deg,#E2C58E,#F6E6C4) !important}\n' +
    '#gv-body [data-bg-me] > .v6cell[data-bg-pt]:nth-child(even){background:linear-gradient(0deg,#8A3C1C,#B0592F) !important}\n' +
    '#gv-body:has([data-bg-pt]) .v6cell[data-bg-pt] small{display:none !important}\n' +
    '#gv-body:has([data-bg-pt]) .v6cell[data-bg-pt] b{' +
      'display:flex;align-items:center;justify-content:center;width:76%;aspect-ratio:1/1;border-radius:50%;' +
      'margin:7% 0 0;font-size:clamp(10px,3vw,14px) !important;font-weight:900;line-height:1;box-sizing:border-box;z-index:2;}\n' +
    '#gv-body [data-bg-me] > .v6cell[data-bg-pt] b{margin:0 0 7%}\n' +
    '#gv-body:has([data-bg-pt]) .v6cell[data-bg-pt] b:empty{display:none}\n' +
    '#gv-body [data-bg-ai] > .v6cell[data-bg-pt] b{color:#FFE7B8;border:1.5px solid #0E0804;' +
      'background:radial-gradient(circle at 34% 28%, #7A6150 0 8%, #4A3423 30%, #2A1A10 72%, #140C06 100%);' +
      'box-shadow:0 2px 3px rgba(0,0,0,.6), inset 0 0 0 2px rgba(255,220,170,.16), inset -2px -3px 6px rgba(0,0,0,.55);}\n' +
    '#gv-body [data-bg-me] > .v6cell[data-bg-pt] b{color:#4A3216;border:1.5px solid #6B4E28;' +
      'background:radial-gradient(circle at 34% 28%, #FFFFFF 0 10%, #F6EBD2 36%, #D9C29A 74%, #A88A5C 100%);' +
      'box-shadow:0 2px 3px rgba(0,0,0,.5), inset 0 0 0 2px rgba(255,255,255,.6), inset -2px -3px 5px rgba(120,95,50,.45);}\n' +
    '#gv-body:has([data-bg-pt]) .v6cell.is-sel{outline:3px solid #FFD34A !important;outline-offset:-3px !important;filter:brightness(1.12)}\n' +
    '#gv-body:has([data-bg-pt]) [data-bg-dice] .v6card{background:rgba(0,0,0,.28) !important;border-color:rgba(255,230,180,.35) !important;box-shadow:inset 0 0 10px rgba(0,0,0,.4)}\n';

  /* B-3. 체커 나무알 */
  CSS += '' +
    '/* 체커 — 조각된 나무 체커알 */\n' +
    '.checker{border:0 !important;box-shadow:none !important;background-color:transparent !important;background-repeat:no-repeat !important;background-position:center !important;background-size:104% 104% !important;}\n' +
    '.checker--r{background-image:' + svgURL(checkerSVG('r')) + ' !important}\n' +
    '.checker--b{background-image:' + svgURL(checkerSVG('b')) + ' !important}\n' +
    '.checker--king::after{color:#FFE9A6;text-shadow:0 1px 2px rgba(0,0,0,.7)}\n';

  /* B-4. 다트판 */
  CSS += '' +
    '/* 다트판 */\n' +
    '.rt-dartboard{width:min(88vw, 330px, calc(100dvh - 470px));min-width:230px;margin:4px auto 2px;filter:drop-shadow(0 10px 16px rgba(40,25,5,.45));}\n' +
    '.rt-dart-svg{display:block;width:100%;height:auto}\n' +
    '.rt-dart-svg path{cursor:pointer;transition:filter .1s}\n' +
    '.rt-dart-svg path:hover{filter:brightness(1.22)}\n' +
    '.rt-dart-svg path.is-numsel{filter:brightness(1.28) saturate(1.1)}\n' +
    '.rt-dart-svg path.is-sel{stroke:#FFE29A !important;stroke-width:1.8 !important;filter:brightness(1.35)}\n';

  /* B-5. 볼링 레인 */
  CSS += '' +
    '/* 볼링 레인 */\n' +
    '#gv-body:has([data-bw-pins]) [data-bw-pins]{display:none !important}\n' +
    '.rt-bowl-lane{width:min(88vw, 340px);margin:2px auto 4px;filter:drop-shadow(0 10px 16px rgba(40,25,5,.4));}\n' +
    '.rt-bowl-svg{display:block;width:100%;height:auto}\n';

  /* B-6. 컬링 시트 */
  CSS += '' +
    '/* 컬링 시트 */\n' +
    '.rt-curling-sheet{width:min(90vw, 340px);margin:4px auto 2px;filter:drop-shadow(0 10px 16px rgba(30,60,80,.35));}\n' +
    '.rt-curl-svg{display:block;width:100%;height:auto}\n';

  function injectStyle() {
    try {
      if (document.getElementById('rt-boards-style')) return;
      var st = document.createElement('style');
      st.id = 'rt-boards-style';
      st.textContent = CSS;
      (document.head || document.documentElement).appendChild(st);
    } catch (e) {}
  }

  /* ==========================================================================
     C. 게임별 보강 함수 (orig.render 직후 실행)
     ========================================================================== */
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  /* C-1. 도미노: 숫자 → pip 패 */
  function enhDominoes(root) {
    var cells = root.querySelectorAll('[data-dm-cell]');
    for (var i = 0; i < cells.length; i++) {
      var c = cells[i];
      if (c.getAttribute('data-rt-domino') === '1') continue;
      var n = parseInt(c.textContent, 10);
      if (!(n >= 1 && n <= 9)) continue;
      c.setAttribute('data-rt-domino', '1');
      c.classList.add('rt-domino');
      c.innerHTML = dominoTileSVG(n);
      try { c.setAttribute('aria-label', c.getAttribute('aria-label') || ('domino ' + n)); } catch (e) {}
    }
  }

  /* C-2. 체커: (CSS 가 처리 — 여기서는 아무 것도 안 해도 됨. 향후 aria 보강 여지만 둠) */
  function enhCheckers(root) { /* CSS 전용 */ }

  /* C-3. 다트: 다트판 삽입 + 클릭 선택 + 선택 하이라이트 */
  function enhDarts(root) {
    if (root.querySelector('.rt-dartboard')) return;
    var rem = root.querySelector('[data-dt-rem]');
    if (!rem || !rem.parentNode) return;
    var box = el('div', 'rt-dartboard', dartboardSVG());
    rem.parentNode.insertBefore(box, rem.nextSibling);
    var numsRow = root.querySelector('[data-dt-nums]');
    var multRow = root.querySelector('[data-dt-mults]');
    var mo = null;
    function sync() {
      var selN = '', selM = '';
      var i, b;
      if (numsRow) {
        var nb = numsRow.children;
        for (i = 0; i < nb.length; i++) if (nb[i].classList.contains('btn--primary')) selN = nb[i].getAttribute('data-dt-num') || '';
      }
      if (multRow) {
        var mb = multRow.children;
        for (i = 0; i < mb.length; i++) if (mb[i].classList.contains('btn--primary')) selM = mb[i].getAttribute('data-dt-mult') || '';
      }
      var ps = box.querySelectorAll('[data-rt-dnum]');
      for (i = 0; i < ps.length; i++) {
        var sameN = ps[i].getAttribute('data-rt-dnum') === selN;
        var sameM = (ps[i].getAttribute('data-rt-dmult') || '1') === (selM || '1');
        ps[i].classList.toggle('is-numsel', !!sameN);
        ps[i].classList.toggle('is-sel', !!sameN && sameM);
      }
    }
    try {
      var ps = box.querySelectorAll('[data-rt-dnum]');
      for (var k = 0; k < ps.length; k++) {
        ps[k].addEventListener('click', function (ev) {
          var p = ev.currentTarget;
          var n = p.getAttribute('data-rt-dnum'), m = p.getAttribute('data-rt-dmult') || '1';
          var nb2 = numsRow && numsRow.querySelector('[data-dt-num="' + n + '"]');
          if (nb2) nb2.click();
          var mb2 = multRow && multRow.querySelector('[data-dt-mult="' + m + '"]');
          if (mb2) mb2.click();
          sync();
        });
      }
      if (window.MutationObserver) {
        mo = new MutationObserver(sync);
        if (numsRow) mo.observe(numsRow, { subtree: true, attributes: true, attributeFilter: ['class'] });
        if (multRow) mo.observe(multRow, { subtree: true, attributes: true, attributeFilter: ['class'] });
      }
    } catch (e) {}
    sync();
  }

  /* C-4. 볼링: 레인 SVG 삽입 */
  function enhBowling(root) {
    if (root.querySelector('.rt-bowl-lane')) return;
    var pins = root.querySelector('[data-bw-pins]');
    if (!pins || !pins.parentNode) return;
    var lane = el('div', 'rt-bowl-lane', bowlingLaneSVG());
    lane.querySelector('svg').setAttribute('aria-label', KP.t('g_bowling'));
    pins.parentNode.insertBefore(lane, pins.nextSibling);
  }

  /* C-5. 컬링: 시트 SVG 삽입 */
  function enhCurling(root) {
    if (root.querySelector('.rt-curling-sheet')) return;
    var cond = root.querySelector('[data-cl-cond]');
    if (!cond || !cond.parentNode) return;
    var sheet = el('div', 'rt-curling-sheet', curlingSheetSVG());
    sheet.querySelector('svg').setAttribute('aria-label', KP.t('g_curling'));
    cond.parentNode.insertBefore(sheet, cond.nextSibling);
  }

  /* C-6. 쇼기·상치: SVG 판(격자·별·楚河漢界)을 wood_go 질감 위에 다시 얹기 */
  function enhBoardBg(root) {
    var els = root.querySelectorAll('.board--shogi, .board--xiangqi');
    for (var i = 0; i < els.length; i++) {
      var e = els[i];
      if (e.getAttribute('data-rt-bg') === '1') continue;
      var bg = e.style.backgroundImage || '';
      var m = bg.match(/url\("data:image\/svg\+xml;charset=utf-8,([^"]+)"\)/);
      if (!m) continue;
      try {
        var svg = decodeURIComponent(m[1]);
        svg = svg.replace(/fill="url\(#(?:shb|xqb)\)"/g, 'fill="none"');
        if (svg.indexOf('fill="none"') < 0) continue;
        e.style.setProperty('background-image',
          'url("data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg) + '"), ' +
          'linear-gradient(150deg, rgba(255,247,224,.24) 0%, rgba(255,255,255,0) 46%, rgba(84,50,12,.16) 100%), ' +
          'url("' + BASE + 'wood_go.webp")', 'important');
        e.style.setProperty('background-size', '100% 100%, auto, 300px 300px', 'important');
        e.style.setProperty('background-position', 'center, center, center', 'important');
        e.style.setProperty('background-repeat', 'no-repeat, no-repeat, repeat', 'important');
        e.setAttribute('data-rt-bg', '1');
      } catch (err) {}
    }
  }

  /* C-7. 전함: battleship.js 가 gridTemplateColumns 를 cssText 로 덮어써 1열로 풀린 것을 복구 */
  function enhBattleship(root) {
    var grids = root.querySelectorAll('[data-bs-target], [data-bs-own]');
    for (var i = 0; i < grids.length; i++) {
      var g = grids[i];
      var n = Math.sqrt(g.children.length) | 0;
      if (n < 2) continue;
      var cs = window.getComputedStyle ? getComputedStyle(g).gridTemplateColumns : '';
      var cols = cs ? cs.split(' ').length : 0;
      if (cols !== n) g.style.gridTemplateColumns = 'repeat(' + n + ', minmax(0, 1fr))';
    }
  }

  /* ==========================================================================
     D. 게임 등록 래핑
     ========================================================================== */
  var HOOKS = {
    dominoes: enhDominoes,
    checkers: enhCheckers,
    darts: enhDarts,
    bowling: enhBowling,
    curling: enhCurling,
    shogi: enhBoardBg,
    xiangqi: enhBoardBg,
    battleship: enhBattleship
  };

  function wrap(id) {
    var def = KP.games[id];
    if (!def || typeof def.render !== 'function' || def.__rtBoards) return false;
    var hook = HOOKS[id];
    if (!hook) return false;
    var orig = def.render;
    def.render = function (root, ctx) {
      var r = orig.apply(this, arguments);
      try { hook(root, ctx); } catch (e) { if (window.console && console.warn) console.warn('[real_boards]', id, e && e.message); }
      return r;
    };
    def.__rtBoards = 1;
    return true;
  }

  function wrapAll() {
    var done = [];
    for (var id in HOOKS) { try { if (wrap(id)) done.push(id); } catch (e) {} }
    return done;
  }

  injectStyle();
  var wrapped = wrapAll();

  /* KP.register 이후에 게임이 더 등록되어도 잡히도록 register 를 감싸 둔다 */
  try {
    if (typeof KP.register === 'function' && !KP.register.__rtWrapped) {
      var origReg = KP.register;
      var reg2 = function (id, def) {
        var r = origReg.apply(this, arguments);
        try { if (HOOKS[id]) wrap(id); } catch (e) {}
        return r;
      };
      reg2.__rtWrapped = 1;
      KP.register = reg2;
    }
  } catch (e) {}

  window.KP.realBoards = {
    base: BASE,
    hooks: Object.keys(HOOKS),
    wrapped: wrapped,
    svg: { dominoTile: dominoTileSVG, checker: checkerSVG, dartboard: dartboardSVG, bowlingLane: bowlingLaneSVG, curlingSheet: curlingSheetSVG }
  };
})();
