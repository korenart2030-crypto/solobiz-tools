/* GAMEOK REAL — 실물 원판 트럼프 · 마작패 · 체스 기물 어댑터 (2026-12-21)
   · 원판 이미지: Wikimedia Commons 실물 도안 SVG 세트
       - ./cards/{suit}_{rank}.svg, joker_red.svg, joker_black.svg, back_red.svg
           AustinGabriel64 · Trocche100, CC0 1.0 (Public Domain Dedication)
       - ./mahjong/{wan1..9,pin1..9,sou1..9,z_*,f_*}.svg  (42종)
           Shizhao / Unicode Mahjong Tiles, Public domain
       - ./chess/{w,b}{k,q,r,b,n,p}.svg  (Staunton 12종)
           Cburnett, CC BY-SA 3.0
   · 기존 KP.art API 호환:
       KP.art.playingCard(rank, suit)   rank 0..12 (A..K), suit 0..3 (♠♥♦♣)
       KP.art.cardBack(kind)
       KP.art.joker(color)              'red' | 'black' (신규)
       KP.art.mahjongFace(t)            t 0..41 (萬0-8, 筒9-17, 索18-26, 字27-33, 花34-41)
       KP.art.mahjongBack(variant)
       KP.art.mahjongFaceHTML(t, cls)
       KP.art.chessPiece(p)             'K'..'P'=백, 'k'..'p'=흑
   · 파일을 로드만 하면 KP.art 의 해당 메서드가 이 어댑터로 교체됩니다(장기·쇼기·상치·주사위 등은 그대로 유지). */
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

  var SUIT_FILE = ['spades', 'hearts', 'diamonds', 'clubs'];
  var RANK_FILE = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function img(cls, rel, attrs, alt) {
    return '<img class="' + cls + '" src="' + esc(BASE + rel) + '" alt="' + esc(alt || '') + '" draggable="false"' + (attrs || '') +
      ' style="display:block;width:100%;height:100%;object-fit:contain;-webkit-user-drag:none;user-select:none">';
  }

  /* ---------------- 트럼프 52장 + 조커 + 뒷면 ---------------- */
  A.playingCardFile = function (rank, suit) {
    var r = (+rank | 0) % 13; if (r < 0) r += 13;
    var s = (+suit | 0) % 4; if (s < 0) s += 4;
    return 'cards/' + SUIT_FILE[s] + '_' + RANK_FILE[r] + '.svg';
  };
  /* rank 0..12 (A..K), suit 0..3 (♠ ♥ ♦ ♣) — 기존 art.js 와 동일 */
  A.playingCard = function (rank, suit) {
    var rel = A.playingCardFile(rank, suit);
    return img('pc-svg pc-svg--real', rel, ' data-real="1"', RANK_FILE[((+rank | 0) % 13 + 13) % 13] + '');
  };
  A.cardBack = function (kind) {
    return img('pc-svg pc-svg--back pc-svg--real', 'cards/back_red.svg', ' data-real="1" data-back="red"', 'card back');
  };
  A.joker = function (color) {
    var black = String(color || '').toLowerCase().indexOf('black') >= 0 || String(color || '').toLowerCase().indexOf('b') === 0;
    return img('pc-svg pc-svg--real pc-svg--joker', 'cards/' + (black ? 'joker_black' : 'joker_red') + '.svg', ' data-real="1"', 'Joker');
  };

  /* ---------------- 마작패 42종 ---------------- */
  var HONOR_FILES = ['z_east', 'z_south', 'z_west', 'z_north', 'z_red', 'z_green', 'z_white'];
  var FLOWER_FILES = ['f_spring', 'f_summer', 'f_autumn', 'f_winter', 'f_mei', 'f_lan', 'f_ju', 'f_zhu'];
  A.mahjongFile = function (t) {
    t = +t | 0;
    if (t < 9) return 'mahjong/wan' + (t + 1) + '.svg';
    if (t < 18) return 'mahjong/pin' + (t - 8) + '.svg';
    if (t < 27) return 'mahjong/sou' + (t - 17) + '.svg';
    if (t < 34) return 'mahjong/' + HONOR_FILES[(t - 27) % 7] + '.svg';
    return 'mahjong/' + FLOWER_FILES[((t - 34) % 8 + 8) % 8] + '.svg';
  };
  A.mahjongFace = function (t) {
    return img('mj-svg mj-svg--real', A.mahjongFile(t), ' data-real="1" data-tile="' + (+t | 0) + '"', '');
  };

  var UID = 0;
  A.mahjongBack = function (variant) {
    var blue = variant === 'blue';
    var u = 'mjRealBk' + (++UID);
    var c1 = blue ? '#3E86C8' : '#2E9A6C', c2 = blue ? '#14406C' : '#0F4D35';
    return '<svg viewBox="0 0 60 86" class="mj-svg mj-svg--back mj-svg--real" aria-hidden="true">' +
      '<defs><linearGradient id="' + u + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></linearGradient>' +
      '<pattern id="' + u + 'P" width="9" height="9" patternUnits="userSpaceOnUse"><path d="M0 4.5 L4.5 0 L9 4.5 L4.5 9 Z" fill="none" stroke="rgba(255,255,255,.28)" stroke-width="1"/></pattern></defs>' +
      '<rect x="3" y="7" width="55" height="77" rx="7" fill="#0B3A2A"/>' +
      '<rect x="2" y="1" width="56" height="78" rx="7" fill="url(#' + u + ')"/>' +
      '<rect x="4.5" y="3.5" width="51" height="73" rx="5" fill="url(#' + u + 'P)"/>' +
      '<rect x="6" y="5" width="48" height="70" rx="4.5" fill="none" stroke="rgba(255,255,255,.65)" stroke-width="1.3"/>' +
      '<circle cx="30" cy="40" r="12" fill="none" stroke="#FFE29A" stroke-width="1.6" opacity=".9"/>' +
      '<circle cx="30" cy="40" r="6.5" fill="#FFE29A" opacity=".9"/>' +
      '<path d="M30 4 L30 76 M4 40 L56 40" stroke="rgba(255,255,255,.35)" stroke-width=".8"/>' +
      '</svg>';
  };
  A.mahjongFaceHTML = function (t, cls) {
    return '<span class="mjface ' + (cls || '') + '" data-tile="' + t + '">' + A.mahjongFace(t) + '</span>';
  };

  /* ---------------- 체스 12종 (Staunton) ---------------- */
  A.chessKey = function (p) {
    var s = String(p == null ? '' : p);
    var lower = s.toLowerCase();
    if ('kqrbnp'.indexOf(lower) < 0) return null;
    var white = s === s.toUpperCase();
    return (white ? 'w' : 'b') + lower;
  };
  A.chessPiece = function (p) {
    var key = A.chessKey(p);
    var white = String(p) === String(p).toUpperCase();
    if (!key) return '';
    return '<span class="piece ' + (white ? 'piece--w' : 'piece--b') + ' piece--real">' +
      img('piece-svg piece-svg--real', 'chess/' + key + '.svg', ' data-real="1" data-piece="' + esc(key) + '"', String(p)) +
      '</span>';
  };

  /* 기존 art.js 의 wafuCard 자리 호환(실제로는 hwatuArtReal 로 위임) */
  A.wafuCard = function (c, opt) {
    if (KP.hwatuArtReal && KP.hwatuArtReal.svg) return KP.hwatuArtReal.svg(c, opt);
    if (KP.hwatuArt && KP.hwatuArt.svg) return KP.hwatuArt.svg(c, opt);
    return '';
  };

  A.install = function () {
    KP.art = KP.art || {};
    var K = KP.art;
    K.playingCard = A.playingCard;
    K.cardBack = A.cardBack;
    K.joker = A.joker;
    K.mahjongFace = A.mahjongFace;
    K.mahjongBack = A.mahjongBack;
    K.mahjongFaceHTML = A.mahjongFaceHTML;
    K.chessPiece = A.chessPiece;
    if (typeof K.wafuCard === 'function') K.wafuCard = A.wafuCard;
    K.REAL = true;
    return K;
  };

  KP.artReal = A;
  KP.ART_REAL = true;
  A.install();
})();
