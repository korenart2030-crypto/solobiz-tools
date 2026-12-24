/* GAMEOK v7 Service Worker — 7개국 놀이터 오프라인 캐시 (2026-12-23 v2)
   · v2: 캐시 이름(v2-20261223sw1)을 새로 올려 기존 gameok-* 캐시를 activate 에서 즉시 삭제.
   · HTML·CSS·JS 전부 네트워크 우선 + cache:'no-cache'(ETag 재검증) — 오프라인일 때만 캐시로 대신한다.
   · 같은 오리진의 korenart-pwa-* 캐시(korenart.kr/play/ 에서는 루트 SW 와 같은 오리진)는 건드리지 않는다. */
var CACHE = 'gameok-pwa-v9-20261224w17';
var CORE = [
  './', './index.html', './ko/index.html', './en/index.html', './ja/index.html', './zh/index.html', './de/index.html', './fr/index.html', './es/index.html', './brain/index.html', './brain/ko/index.html', './brain/en/index.html', './brain/ja/index.html', './brain/zh/index.html', './brain/de/index.html', './brain/fr/index.html', './brain/es/index.html', './benefit/index.html', './benefit/ko/index.html', './benefit/en/index.html', './benefit/ja/index.html', './benefit/zh/index.html', './benefit/de/index.html', './benefit/fr/index.html', './benefit/es/index.html', './tarot/index.html', './tarot/ko/index.html', './tarot/en/index.html', './tarot/ja/index.html', './tarot/zh/index.html', './tarot/de/index.html', './tarot/fr/index.html', './tarot/es/index.html', './tarot/privacy.html', './tarot/shared/tarot.css', './tarot/shared/sub-modal.css', './tarot/shared/meta.js', './tarot/shared/cards.js', './tarot/shared/config.js', './tarot/shared/partners.js', './tarot/shared/app.js', './tarot/shared/sub-modal.js', './tarot/shared/sub-modal.ub2.js', './de/manifest.webmanifest', './fr/manifest.webmanifest', './es/manifest.webmanifest', './privacy.html', './account-deletion.html',
  './shared/adfree.js?v=20261224w151', './shared/ticket-loop.js?v=20261224w151', './shared/play.css', './shared/master-frame.css', './shared/master-frame.mf5.js?v=20261224w151', './__app-start-sync.html', './shared/lang.js', './shared/appmode.js', './shared/exit-guard.js', './shared/core.t5.js', './shared/art.js', './shared/art_real.js', './shared/sfx.js', './shared/voice.js?v=20261223u1', './shared/share.js', './shared/daily.js', './shared/sub-modal.js?v=20261223t4', './shared/sub-modal.css?v=20261223t4', './shared/sub-modal.ub2.js?v=20261224w151', './shared/kptabs.js',
  './shared/real_textures.css', './shared/real_boards.js',
  './shared/textures/wood_go.webp', './shared/textures/wood_chess_light.webp', './shared/textures/wood_chess_dark.webp', './shared/textures/felt_green.webp', './shared/textures/wood_table.webp', './shared/textures/paper_grid.webp',
  './shared/hwatuart.js', './shared/hwatuart_real.js', './shared/hwatu.js', './shared/hanafuda.js', './shared/solitaire.js', './shared/twmahjong.t5.js',
  './shared/gomoku.t5.js', './shared/go.t5.js', './shared/janggi.t5.js', './shared/chess.t5.js',
  './shared/checkers.js', './shared/shogi.t5.js', './shared/xiangqi.t5.js', './shared/mahjong.js',
  './shared/crossword.js', './shared/sudoku.js', './shared/wordle.js', './shared/quiz.js',
  './shared/reviews.mf3.js', './shared/pwa.js', './shared/nyang.js', './shared/duel.js', './shared/yutnori.t5.js', './shared/v6util.js',
  './shared/yacht.js', './shared/g2048.js', './shared/minesweeper.js', './shared/bulls.js',
  './shared/sfx/assa.mp3', './shared/sfx/cheongdan.mp3', './shared/sfx/chodan.mp3', './shared/sfx/gobak.mp3', './shared/sfx/godori.mp3', './shared/sfx/gwangbak.mp3', './shared/sfx/hanpan.mp3', './shared/sfx/hongdan.mp3', './shared/sfx/hundeul.mp3', './shared/sfx/janggi-check.mp3', './shared/sfx/janggi-mungun.mp3', './shared/sfx/janggi-ouitongsu.mp3', './shared/sfx/jjak.mp3', './shared/sfx/jjok.mp3', './shared/sfx/pansweep.mp3', './shared/sfx/pibak.mp3', './shared/sfx/po-go.mp3', './shared/sfx/poktan.mp3', './shared/sfx/ppeok.mp3', './shared/sfx/ssaetda.mp3', './shared/sfx/sseu-ri-go.mp3', './shared/sfx/sseuksseuk.mp3', './shared/sfx/stop.mp3', './shared/sfx/ttadak.mp3', './shared/sfx/tu-go.mp3', './shared/sfx/won-go.mp3', './shared/sfx/yut-back.mp3', './shared/sfx/yut-bonus.mp3', './shared/sfx/yut-catch.mp3', './shared/sfx/yut-do.mp3', './shared/sfx/yut-finish.mp3', './shared/sfx/yut-gae.mp3', './shared/sfx/yut-geol.mp3', './shared/sfx/yut-mo.mp3', './shared/sfx/yut-up.mp3', './shared/sfx/yut-yut.mp3',
  './shared/sfx/go_place.mp3', './shared/sfx/janggi_move.mp3', './shared/sfx/janggi_capture.mp3', './shared/sfx/yut_throw.mp3', './shared/sfx/yut_move.mp3', './shared/sfx/dice_roll.mp3', './shared/sfx/dice_shake.mp3', './shared/sfx/dice_land.mp3', './shared/sfx/card_shuffle.mp3', './shared/sfx/card_flip.mp3', './shared/sfx/chip_bet.mp3', './shared/sfx/tile_snap.mp3', './shared/sfx/tile_shuffle.mp3', './shared/sfx/chess_move.mp3', './shared/sfx/win_fanfare.mp3', './shared/sfx/wood_click.mp3', './shared/sfx/paper_click.mp3', './shared/sfx/wrong_buzz.mp3', './shared/sfx/lose_sting.mp3',
  './shared/icons/icon.svg', './shared/icons/icon-192.png', './shared/icons/icon-512.png',
  './shared/icons/icon-maskable-512.png', './shared/icons/apple-touch-icon.png'
];

self.addEventListener('install', function (e) {
  /* 새 서비스 워커는 곧바로 대기 상태를 건너뛰고 활성화한다(구버전 캐시 고착 방지) */
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      return Promise.all(CORE.map(function (u) {
        return c.add(new Request(u, { cache: 'reload' })).catch(function () {});
      }));
    }).then(function () { return self.skipWaiting(); }).catch(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  /* 현재 버전(CACHE)만 남기고 구버전 gameok-* 캐시를 즉시 삭제하고 클라이언트를 장악한다.
     (korenart.kr/play/ 처럼 같은 오리진에 루트 PWA 캐시(korenart-*)가 있으면 그건 남긴다) */
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k).catch(function () {}); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('message', function (e) {
  try {
    if (e.data === 'SKIP_WAITING' || (e.data && e.data.type === 'SKIP_WAITING')) self.skipWaiting();
    if (e.data === 'CLEAR_CACHES' || (e.data && e.data.type === 'CLEAR_CACHES')) {
      e.waitUntil(caches.keys().then(function (keys) { return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); })); }));
    }
  } catch (err) {}
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) return;
  var scopePath = new URL('./', self.location.href).pathname;
  if (url.pathname.indexOf(scopePath) !== 0) return;
  function netFetch() {
    /* navigate 요청은 Request+init 복제가 불가능하므로 URL 로 새 요청(ETag 재검증) */
    try {
      if (req.mode === 'navigate') return fetch(new Request(req.url, { cache: 'no-cache', credentials: 'same-origin' }));
      return fetch(req, { cache: 'no-cache' });
    } catch (e) { return fetch(req); }
  }
  if (req.mode === 'navigate') {
    /* 페이지(HTML): 네트워크 우선 → 최신 언어 선택기·리다이렉트 스크립트 보장, 오프라인 시 캐시 */
    e.respondWith(
      netFetch().then(function (res) {
        if (res && res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy).catch(function () {}); }); }
        return res;
      }).catch(function () {
        return caches.match(req, { ignoreSearch: true }).then(function (r) { return r || caches.match('./index.html'); });
      })
    );
    return;
  }
  /* 정적 자산(JS/CSS/이미지): 네트워크 우선 + 성공 시 캐시 갱신 → 구버전 자산 잔존 방지 */
  e.respondWith(
    netFetch().then(function (res) {
      if (res && res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy).catch(function () {}); }); }
      return res;
    }).catch(function () {
      return caches.match(req).then(function (hit) { return hit || caches.match(req, { ignoreSearch: true }); });
    })
  );
});
