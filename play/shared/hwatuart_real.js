/* GAMEOK REAL — 실물 원판 화투(한국 48장) · 하나후다(일본 48장) 어댑터 (2026-12-21)
   · 원판 이미지: Wikimedia Commons 실물 도안 SVG 세트
       - mode 'ko' → ./hwatu/m{월}_{종류}.svg      (Marcus Richert / Spenĉjo, CC BY-SA 4.0 · 흰 바탕 레이어 보정)
       - mode 'ja' → ./hanafuda/m{월}_{종류}.svg   (Louie Mantia · すけじょ, CC BY-SA 4.0)
   · 기존 KP.hwatuArt API 100% 호환:
       KP.hwatuArt.svg(card, { mode:'ko'|'ja', lang })  → <img class="hwsvg">
       KP.hwatuArt.backSvg() → 카드 뒷면 SVG (기존과 동일한 벡터)
       KP.hwatuArt.seotdaCard(c, i) → 섯다 카드 스펙
       KP.hwatuArt.MONTH_NAMES / KP.hwatuArt.LABELS
   · 파일을 로드만 하면 KP.hwatuArt 가 이 어댑터로 교체됩니다. (원하면 KP.hwatuArtReal.install())
   · 자산 경로는 이 스크립트 옆의 hwatu/ · hanafuda/ 폴더. 배포 시 play/shared/ 에 함께 두면 됩니다.
     (다른 경로면 로드 전에 window.KP_ASSET_BASE='...' 또는 로드 후 KP.hwatuArtReal.setBase('...')) */
(function () {
  'use strict';
  var KP = window.KP = window.KP || {};

  var SELF_SRC = (document.currentScript && document.currentScript.src) || '';
  function dirOf(src) { return String(src || '').replace(/[?#].*$/, '').replace(/\/[^\/]*$/, '') + '/'; }
  var BASE = (typeof window.KP_ASSET_BASE === 'string' && window.KP_ASSET_BASE) ? window.KP_ASSET_BASE.replace(/\/?$/, '/') : dirOf(SELF_SRC);

  var A = {};
  A.version = 'real-2026-12-21';
  A.base = function () { return BASE; };
  A.setBase = function (b) { BASE = String(b || './').replace(/\/?$/, '/'); return BASE; };

  A.MONTH_NAMES = {
    ko: ['송학', '매조', '벚꽃', '흑싸리', '난초', '모란', '홍싸리', '공산', '국진', '단풍', '오동', '비'],
    ja: ['松', '梅', '桜', '藤', '菖蒲', '牡丹', '萩', '芒', '菊', '紅葉', '柳', '桐']
  };
  A.LABELS = {
    ko: { hong: '홍단', cheong: '청단', cho: '초단', bi: '비띠', gwang: '光' },
    ja: { hong: '赤短', cheong: '青短', cho: '短冊', bi: '短冊', gwang: '光' }
  };

  /* 월별 사용 가능한 원판 파일 인덱스 (파일명은 manifest.json 에서 생성) */
  var INDEX = {
    ko: {
      1: { hikari: 'm01_hikari', tanzaku: 'm01_tanzaku', kasu: ['m01_kasu1', 'm01_kasu2'] },
      2: { tane: 'm02_tane', tanzaku: 'm02_tanzaku', kasu: ['m02_kasu1', 'm02_kasu2'] },
      3: { hikari: 'm03_hikari', tanzaku: 'm03_tanzaku', kasu: ['m03_kasu1', 'm03_kasu2'] },
      4: { tane: 'm04_tane', tanzaku: 'm04_tanzaku', kasu: ['m04_kasu1', 'm04_kasu2'] },
      5: { tane: 'm05_tane', tanzaku: 'm05_tanzaku', kasu: ['m05_kasu1', 'm05_kasu2'] },
      6: { tane: 'm06_tane', tanzaku: 'm06_tanzaku', kasu: ['m06_kasu1', 'm06_kasu2'] },
      7: { tane: 'm07_tane', tanzaku: 'm07_tanzaku', kasu: ['m07_kasu1', 'm07_kasu2'] },
      8: { hikari: 'm08_hikari', tane: 'm08_tane', kasu: ['m08_kasu1', 'm08_kasu2'] },
      9: { tane: 'm09_tane', tanzaku: 'm09_tanzaku', kasu: ['m09_kasu1', 'm09_kasu2'] },
      10: { tane: 'm10_tane', tanzaku: 'm10_tanzaku', kasu: ['m10_kasu1', 'm10_kasu2'] },
      11: { hikari: 'm11_hikari', kasu: ['m11_kasu3', 'm11_kasu1', 'm11_kasu2'] },
      12: { hikari: 'm12_hikari', tane: 'm12_tane', tanzaku: 'm12_tanzaku', kasu: ['m12_kasu'] }
    },
    ja: {
      1: { hikari: 'm01_hikari', tanzaku: 'm01_tanzaku', kasu: ['m01_kasu1', 'm01_kasu2'] },
      2: { tane: 'm02_tane', tanzaku: 'm02_tanzaku', kasu: ['m02_kasu1', 'm02_kasu2'] },
      3: { hikari: 'm03_hikari', tanzaku: 'm03_tanzaku', kasu: ['m03_kasu1', 'm03_kasu2'] },
      4: { tane: 'm04_tane', tanzaku: 'm04_tanzaku', kasu: ['m04_kasu1', 'm04_kasu2'] },
      5: { tane: 'm05_tane', tanzaku: 'm05_tanzaku', kasu: ['m05_kasu1', 'm05_kasu2'] },
      6: { tane: 'm06_tane', tanzaku: 'm06_tanzaku', kasu: ['m06_kasu1', 'm06_kasu2'] },
      7: { tane: 'm07_tane', tanzaku: 'm07_tanzaku', kasu: ['m07_kasu1', 'm07_kasu2'] },
      8: { hikari: 'm08_hikari', tane: 'm08_tane', kasu: ['m08_kasu1', 'm08_kasu2'] },
      9: { tane: 'm09_tane', tanzaku: 'm09_tanzaku', kasu: ['m09_kasu1', 'm09_kasu2'] },
      10: { tane: 'm10_tane', tanzaku: 'm10_tanzaku', kasu: ['m10_kasu1', 'm10_kasu2'] },
      11: { hikari: 'm11_hikari', tane: 'm11_tane', tanzaku: 'm11_tanzaku', kasu: ['m11_kasu'] },
      12: { hikari: 'm12_hikari', kasu: ['m12_kasu1', 'm12_kasu2', 'm12_kasu3'] }
    }
  };
  A.INDEX = INDEX;

  function firstKey(idx) {
    if (!idx) return null;
    if (idx.hikari) return idx.hikari;
    if (idx.tane) return idx.tane;
    if (idx.tanzaku) return idx.tanzaku;
    if (idx.kasu && idx.kasu.length) return idx.kasu[0];
    return null;
  }

  /* 카드 스펙 → 원판 파일 키(m01_hikari 등) */
  A.keyFor = function (card, opt) {
    opt = opt || {};
    var mode = (opt.mode === 'ja') ? 'ja' : 'ko';
    var idxMap = INDEX[mode];
    if (!card) return null;
    var m = (+card.m) | 0;
    var idx = idxMap[m];
    if (!idx) return null;
    var kind = card.kind;
    if (kind === 'tane') kind = 'yeol';
    if (kind === 'tanzaku') kind = 'ttang';
    if (kind === 'kasu') kind = 'pi';
    if (kind === 'gwang') return idx.hikari || firstKey(idx);
    if (kind === 'yeol') return idx.tane || firstKey(idx);
    if (kind === 'ttang') return idx.tanzaku || firstKey(idx);
    /* 피 계열 (pi / doublepi / kasu) */
    var kasu = idx.kasu;
    if (!kasu || !kasu.length) return firstKey(idx);
    var v = (card.variant != null) ? (+card.variant | 0) : ((+card.id | 0) || 0);
    if (kind === 'doublepi') {
      /* 한국 11월 doublepi = variant 0 (쌍피 그림이 kasu[0] 로 오도록 INDEX 에서 정렬) */
      return kasu[((v % kasu.length) + kasu.length) % kasu.length];
    }
    v = ((v % kasu.length) + kasu.length) % kasu.length;
    return kasu[v];
  };

  /* 카드 스펙 → 실제 이미지 URL */
  A.srcFor = function (card, opt) {
    opt = opt || {};
    var mode = (opt.mode === 'ja') ? 'ja' : 'ko';
    var key = A.keyFor(card, opt);
    if (!key) return '';
    return BASE + (mode === 'ja' ? 'hanafuda/' : 'hwatu/') + key + '.svg';
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  /* 기존 KP.hwatuArt.svg(card, {mode, lang}) 와 100% 동일한 계약 */
  A.svg = function (card, opt) {
    opt = opt || {};
    var mode = (opt.mode === 'ja') ? 'ja' : 'ko';
    var key = A.keyFor(card, opt);
    var src = key ? (BASE + (mode === 'ja' ? 'hanafuda/' : 'hwatu/') + key + '.svg') : '';
    return '<img class="hwsvg hwsvg--real" src="' + esc(src) + '" alt="" aria-hidden="true" draggable="false"' +
      ' data-hwa-month="' + (card && card.m != null ? esc(card.m) : '') + '"' +
      ' data-hwa-kind="' + (card && card.kind != null ? esc(card.kind) : '') + '"' +
      ' data-hwa-key="' + esc(key || '') + '" data-real="1"' +
      ' style="display:block;width:100%;height:100%;object-fit:contain;-webkit-user-drag:none;user-select:none">';
  };

  /* 카드 뒷면 — 기존 hwatuart.js 와 동일한 벡터(호환) */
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

  A.install = function () { KP.hwatuArt = A; return A; };

  KP.hwatuArtReal = A;
  KP.HWATU_ART_REAL = true;
  /* 로드 즉시 KP.hwatuArt 교체 (hwatuart.js 다음에 로드) */
  KP.hwatuArt = A;
})();
