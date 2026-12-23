/* korenart.kr 통합 PWA Service Worker (2026-12-22)
   · scope '/' — /play/ 는 자체 /play/sw.js(scope /play/)가 담당하므로 건드리지 않는다.
   · HTML(페이지)은 네트워크 우선 → 실패 시 캐시 → 그래도 없으면 언어별 스토어 홈.
   · 정적 자산(js/css/아이콘/매니페스트)은 캐시 우선 + 백그라운드 갱신.
   · 캐시 판을 올리면(아래 CACHE 문자열) 기존 캐시를 모두 삭제한다. */
var CACHE = 'korenart-pwa-v1-20261223dv2sky1';
var CORE = [
  '/manifest.ko.json', '/manifest.en.json', '/manifest.ja.json', '/manifest.zh.json',
  '/assets/favicon.svg',
  '/store/assets/css/sub-modal.css?v=20261222ub1',
  '/store/assets/css/master-frame.css?v=20261223tl1',
  '/store/assets/js/master-frame.mf5.js?v=20261223tl1',
  '/store/assets/js/ticket-loop.js?v=20261223tl1',
  '/__app-start-sync.html',
  '/store/assets/js/sub-modal.ub1.js?v=20261222ub1',
  '/store/assets/data/checkout-links.json',
  '/assets/data/single-products.json'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      return Promise.all(CORE.map(function (u) {
        return c.add(new Request(u, { cache: 'reload' })).catch(function () {});
      }));
    }).then(function () { return self.skipWaiting(); }).catch(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return /^korenart-pwa-/.test(k) && k !== CACHE; }).map(function (k) { return caches.delete(k).catch(function () {}); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('message', function (e) {
  if (e.data === 'skipWaiting') { try { self.skipWaiting(); } catch (err) {} }
});

function isHtml(req) {
  try {
    if (req.mode === 'navigate') return true;
    var a = req.headers.get('accept') || '';
    return a.indexOf('text/html') !== -1;
  } catch (e) { return false; }
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (!req || req.method !== 'GET') return;
  var url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) return;
  if (/^\/play(\/|$)/.test(url.pathname)) return;   /* /play/ 는 자체 SW 담당 */

  if (isHtml(req)) {
    e.respondWith(
      fetch(req).then(function (res) {
        if (res && res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy).catch(function () {}); }); }
        return res;
      }).catch(function () {
        return caches.match(req, { ignoreSearch: true }).then(function (hit) {
          if (hit) return hit;
          return caches.match('/store/ko/').then(function () { return new Response('Offline', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }); });
        });
      })
    );
    return;
  }

  e.respondWith(
    caches.match(req).then(function (hit) {
      var net = fetch(req).then(function (res) {
        if (res && res.ok && res.type === 'basic') { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy).catch(function () {}); }); }
        return res;
      }).catch(function () { return hit || Response.error(); });
      return hit || net;
    })
  );
});
