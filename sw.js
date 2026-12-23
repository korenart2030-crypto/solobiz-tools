/* korenart.kr 통합 PWA Service Worker (2026-12-23 v2)
   · scope '/' — /play/ 는 자체 /play/sw.js(scope /play/)가 담당하므로 건드리지 않는다.
   · 2026-12-23 P0: HTML·CSS·JS·JSON·매니페스트 전부 네트워크 우선(실패 시 캐시).
     실사용 폰 PWA 가 옛 디자인(PDP·sticky 안 됨·버튼 옛것)을 계속 보이던 원인 —
     ① 정적 자산 캐시 우선(같은 URL ?v= 토큰의 옛 응답이 영원히 남음)
     ② fetch(req) 가 브라우저 HTTP 캐시(max-age 4h)의 구버전 CSS/JS 를 다시 물어옴
     → 네트워크 우선 + cache:'no-cache'(ETag 재검증) 로 바꾸고 CACHE 판을 v2 로 올려
       기존 korenart-* 캐시를 activate 에서 즉시 삭제한다.
   · 이미지·폰트·오디오 등 정적 미디어만 stale-while-revalidate(빠른 표시 + 백그라운드 갱신).
   · /play/ 의 gameok-pwa-* 캐시는 같은 오리진이지만 다른 스코프라 절대 건드리지 않는다. */
var CACHE = 'korenart-pwa-v3-20261223r01b';
var CORE = [
  '/manifest.ko.json', '/manifest.en.json', '/manifest.ja.json', '/manifest.zh.json',
  '/manifest.de.json', '/manifest.fr.json', '/manifest.es.json',
  '/assets/favicon.svg',
  '/assets/css/kp-classic-theme.css?v=20261223r01',
  '/store/assets/css/site.fix2.css?v=20261223r01',
  '/store/assets/css/catnav.css?v=20261223r01',
  '/store/assets/css/main-ui.css?v=20261223r01',
  '/store/assets/css/master-frame.css?v=20261223r01',
  '/store/assets/css/member.css?v=20261223r01',
  '/store/assets/css/sub-modal.css?v=20261223r01',
  '/store/assets/js/catnav.js?v=20261223r01',
  '/store/assets/js/master-frame.mf5.js?v=20261223r01b',
  '/store/assets/js/ticket-loop.js?v=20261223r01',
  '/store/assets/js/sub-modal.ub1.js?v=20261223r01b',
  '/__app-start-sync.html',
  '/assets/data/checkout-links.json',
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
      return Promise.all(keys.filter(function (k) { return /^korenart-/.test(k) && k !== CACHE; }).map(function (k) { return caches.delete(k).catch(function () {}); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('message', function (e) {
  var d = e.data;
  try {
    if (d === 'skipWaiting' || d === 'SKIP_WAITING' || (d && d.type === 'SKIP_WAITING')) self.skipWaiting();
    if (d === 'CLEAR_CACHES' || (d && d.type === 'CLEAR_CACHES')) {
      e.waitUntil(caches.keys().then(function (keys) {
        return Promise.all(keys.filter(function (k) { return /^korenart-/.test(k) && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
      }));
    }
  } catch (err) {}
});

function isHtml(req) {
  try {
    if (req.mode === 'navigate') return true;
    var a = req.headers.get('accept') || '';
    return a.indexOf('text/html') !== -1;
  } catch (e) { return false; }
}

/* HTML·CSS·JS·JSON·매니페스트 — 네트워크 우선. 항상 서버(엣지)에 재검증해 최신본을 받는다. */
var NET_FIRST_RE = /\.(?:css|js|json|webmanifest)$/i;

function netFetch(req) {
  /* navigate 요청은 Request+init 복제가 불가능하므로 URL 로 새 요청을 만든다 */
  try {
    if (req.mode === 'navigate') return fetch(new Request(req.url, { cache: 'no-cache', credentials: 'same-origin' }));
    return fetch(req, { cache: 'no-cache' });
  } catch (e) { return fetch(req); }
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (!req || req.method !== 'GET') return;
  var url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) return;
  if (/^\/play(\/|$)/.test(url.pathname)) return;   /* /play/ 는 자체 SW 담당 */
  if (req.headers && req.headers.get('range')) return;   /* 오디오·동영상 부분 요청은 브라우저에 맡긴다 */

  if (isHtml(req) || NET_FIRST_RE.test(url.pathname)) {
    e.respondWith(
      netFetch(req).then(function (res) {
        if (res && res.ok && res.type === 'basic') { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy).catch(function () {}); }); }
        return res;
      }).catch(function () {
        return caches.match(req, { ignoreSearch: true }).then(function (hit) {
          if (hit) return hit;
          if (isHtml(req)) {
            return caches.match('/store/ko/', { ignoreSearch: true }).then(function (h) {
              return h || new Response('Offline', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
            });
          }
          return Response.error();
        });
      })
    );
    return;
  }

  /* 이미지·폰트·오디오 등: 캐시 먼저(빠른 표시) + 뒤에서 네트워크 갱신 */
  e.respondWith(
    caches.match(req).then(function (hit) {
      var net = fetch(req).then(function (res) {
        if (res && res.ok && res.type === 'basic') { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy).catch(function () {}); }); }
        return res;
      }).catch(function () { return hit || Response.error(); });
      if (hit) { try { e.waitUntil(net.catch(function () {})); } catch (err) {} return hit; }
      return net;
    })
  );
});
