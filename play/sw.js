/* GAMEOK+ Service Worker — 4개국 놀이터 오프라인 캐시 (2026-12-21)
   · 범위(scope): 이 파일이 있는 폴더(/play/ 또는 gameok.net 루트의 /play/) 전체
   · 같은 출처의 GET 정적 파일만 캐시. GA4·AdSense·Worker API 등 외부 요청은 건드리지 않는다. */
var CACHE = 'gameok-pwa-v5-20261221';
var CORE = [
  './', './index.html', './ko/index.html', './en/index.html', './ja/index.html', './zh/index.html',
  './shared/play.css', './shared/core.js', './shared/share.js', './shared/daily.js',
  './shared/hwatu.js', './shared/hanafuda.js', './shared/solitaire.js', './shared/twmahjong.js',
  './shared/gomoku.js', './shared/go.js', './shared/janggi.js', './shared/chess.js',
  './shared/checkers.js', './shared/shogi.js', './shared/xiangqi.js', './shared/mahjong.js',
  './shared/crossword.js', './shared/sudoku.js', './shared/wordle.js', './shared/quiz.js',
  './shared/reviews.js', './shared/pwa.js',
  './shared/duel.js', './shared/art.js', './shared/sfx.js', './shared/g2048.js', './shared/othello.js', './shared/connect2.js', './shared/memory.js', './shared/minesweeper.js', './shared/blockpuzzle.js', './shared/connect4.js', './shared/slide15.js', './shared/bulls.js', './shared/pipes.js', './shared/flow.js', './shared/hanoi.js', './shared/nonogram.js', './shared/peg.js', './shared/mathsprint.js', './shared/brick.js',
  './shared/whack.js', './shared/stroop.js', './shared/oddone.js', './shared/flashmem.js', './shared/wordmatch.js', './shared/trivia.js', './shared/tetris.js', './shared/snake.js', './shared/ballsort.js', './shared/hex.js', './shared/freecell.js', './shared/spider.js', './shared/numrummy.js', './shared/yacht.js', './shared/bingo.js', './shared/sudokux.js', './shared/wordscramble.js', './shared/maze.js',
  './shared/icons/icon.svg', './shared/icons/icon-192.png', './shared/icons/icon-512.png',
  './shared/icons/icon-maskable-512.png', './shared/icons/apple-touch-icon.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      return Promise.all(CORE.map(function (u) {
        return c.add(new Request(u, { cache: 'reload' })).catch(function () {});
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE && k.indexOf('gameok-pwa-') === 0; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) return;
  var scopePath = new URL('./', self.location.href).pathname;
  if (url.pathname.indexOf(scopePath) !== 0) return;
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then(function (res) {
        if (res && res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); }
        return res;
      }).catch(function () {
        return caches.match(req, { ignoreSearch: true }).then(function (r) { return r || caches.match('./index.html'); });
      })
    );
    return;
  }
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (res && res.ok && res.type === 'basic') { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); }
        return res;
      });
    })
  );
});
