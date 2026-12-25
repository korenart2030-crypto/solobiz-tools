const GAME = false;
const PREFIX = 'korenart-pwa-';
const CACHE = 'korenart-pwa-v21-20261226s16';
const CORE = [
  '/pet/shared/pet-event-bubble.css?v=20261226r13',
  '/pet/shared/pet-event-bubble.js?v=20261226s16',
  '/pet/shared/pet-snacks.js?v=20261226s16',
  '/manifest.ko.json',
  '/manifest.en.json',
  '/manifest.ja.json',
  '/manifest.zh.json',
  '/manifest.de.json',
  '/manifest.fr.json',
  '/manifest.es.json',
  '/assets/favicon.svg?v=20261223d1',
  '/assets/css/kp-classic-theme.css?v=20261226r13',
  '/store/assets/css/site.fix2.css?v=20261223u2',
  '/store/assets/css/catnav.css?v=20261224w11',
  '/store/assets/css/main-ui.css?v=20261223u3',
  '/store/assets/css/master-frame.css?v=20261226r13',
  '/store/assets/css/member.css?v=20261223u4',
  '/store/assets/css/sub-modal.css?v=20261224v3',
  '/store/assets/js/catnav.js?v=20261225w6',
  '/store/assets/js/master-frame.mf5.js?v=20261226s16',
  '/store/assets/js/ticket-loop.js?v=20261226r13',
  '/store/assets/js/sub-modal.ub1.js?v=20261225w7',
  '/__app-start-sync.html',
  '/store/assets/css/fortune-card.css?v=20261223n1',
  '/pet/shared/pet-mini-widget.css?v=20261224w12',
  '/pet/shared/pet-host.css?v=20261224w12',
  '/assets/css/kp-clean-white-skin.css?v=20261225w6',
  '/store/assets/js/my-shortcuts.js?v=20261225w8',
  '/store/assets/js/email-gate.js?v=20261224w9',
  '/assets/js/monetize-config.js?v=20261225w6',
  '/assets/js/monetize.js?v=20261225w7',
  '/store/assets/js/member-config.js?v=20261223u1',
  '/store/assets/js/member-data.js?v=20261224w11',
  '/store/assets/js/member.fn1.js?v=20261226r13',
  '/assets/js/back-to-top.js?v=20261224bt2',
  '/assets/js/community-pill.js?v=20261225w8',
  '/pet/shared/pet-live-adapter.js?v=20261225w7',
  '/pet/shared/pet-core.js?v=20261225w7',
  '/pet/shared/pet-mini-widget.js?v=20261224w10',
  '/pet/shared/pet-host.js?v=20261224w10',
  '/pet/shared/pet-house-floating.css?v=20261225w7',
  '/pet/shared/pet-house-floating.js?v=20261226s16',
  '/store/ko/index.html',
  '/store/en/index.html',
  '/store/ja/index.html',
  '/store/zh/index.html',
  '/store/de/index.html',
  '/store/fr/index.html',
  '/store/es/index.html'
];

const STATIC = /\.(?:m?js|css|json|webmanifest|woff2?|ttf|otf|svg|avif|webp|png|jpe?g|ico|gif|mp3|wav|ogg|m4a)$/i;
const EXCLUDED = /\/(?:api|admin|auth|account|session|orders?|checkout|payments?|pay|billing|webhooks?|purchases?|receipts?|refunds?|single-products)(?:[./_-]|$)/i;

function classify(request) {
  if (!request || request.method !== 'GET' || request.cache === 'no-store' ||
      request.cache === 'only-if-cached' || request.headers.has('range') ||
      request.headers.has('authorization') || request.headers.has('x-member-token') ||
      request.headers.has('x-consult-token')) return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  let path;
  try { path = decodeURIComponent(url.pathname); } catch (_) { return; }
  if (EXCLUDED.test(path) || /[%\\]/.test(path)) return;
  const asset = STATIC.test(path);
  const page = !asset && (request.mode === 'navigate' || /\.html?$/i.test(path) ||
      (request.headers.get('accept') || '').includes('text/html'));
  if (!asset && !(page && /(?:\/|\.html?)$/i.test(path))) return;
  if (page && /^\/play(?:\/|$)/.test(path) !== GAME) return;
  for (const [key, value] of url.searchParams) {
    if (!/^(?:v|ver|version)$/.test(key) || !/^[\w.-]{1,64}$/.test(value)) return { transient: true };
  }
  return { page, path };
}

function purgeOld() {
  return caches.keys().then(keys => Promise.all(keys.filter(key =>
    key !== CACHE && key.startsWith(PREFIX) && /^v\d+(?:-|$)/.test(key.slice(PREFIX.length))
  ).map(key => caches.delete(key).catch(() => false))));
}

function publicResponse(response, info) {
  if (!response || response.status !== 200 || response.type !== 'basic' || response.redirected ||
      /(?:no-store|private)/i.test(response.headers.get('cache-control') || '') ||
      /(?:\*|authorization|cookie|x-member-token|x-consult-token)/i.test(response.headers.get('vary') || '')) return false;
  const mime = response.headers.get('content-type') || '';
  return info.page ? /text\/html/i.test(mime) : !/text\/html/i.test(mime);
}

async function remember(request, response, info) {
  try {
    if (!publicResponse(response, info)) return;
    const copy = response.clone();
    const cache = await caches.open(CACHE);
    await cache.put(request, copy);
  } catch (_) {}
}

async function fallback(request, info, failure) {
  try {
    const cache = await caches.open(CACHE);
    let hit = await cache.match(request);
    if (!hit && info.page && info.path.endsWith('/')) hit = await cache.match(info.path + 'index.html');
    if (!hit && !info.page) hit = await cache.match(request, { ignoreSearch: true });
    if (hit) return hit;
  } catch (_) {}
  return failure || (info.page ? new Response('Offline', { status: 503,
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' }
  }) : Response.error());
}

self.addEventListener('install', event => {
  event.waitUntil(Promise.all(CORE.map(async path => {
    try {
      const request = new Request(new URL(path, self.location.href), { cache: 'reload', headers: { Accept: /\/$|\.html$/.test(path) ? 'text/html' : '*/*' } });
      const info = classify(request);
      if (info && !info.transient) await remember(request, await fetch(request), info);
    } catch (_) {}
  })).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(purgeOld().catch(() => {}).then(() => self.clients.claim()));
});

self.addEventListener('message', event => {
  const type = event.data && (event.data.type || event.data);
  if (type === 'skipWaiting' || type === 'SKIP_WAITING') event.waitUntil(self.skipWaiting());
  if (type === 'CLEAR_CACHES') event.waitUntil(purgeOld());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const info = classify(request);
  if (!info) return;
  if (info.transient) {
    event.respondWith(fetch(request, { cache: 'no-store' }));
    return;
  }
  const network = Promise.resolve().then(() => fetch(request, { cache: 'no-cache' }));
  event.waitUntil(network.then(response => remember(request, response, info)).catch(() => {}));
  event.respondWith(network.then(response => response.status >= 500 ?
    fallback(request, info, response) : response, () => fallback(request, info)));
});
