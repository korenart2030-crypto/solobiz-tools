const GAME = false;
const PREFIX = 'korenart-pwa-';
const CACHE = 'korenart-pwa-v26-20261226account24';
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
  '/assets/css/kp-classic-theme.css?v=ka20-f1dcaef07073cca7',
  '/store/assets/css/site.fix2.css?v=ka20-2aef9b4a112e0e68',
  '/store/assets/css/catnav.css?v=ka20-1755290ac71e608d',
  '/store/assets/css/main-ui.css?v=ka20-554b840f7e059ab6',
  '/store/assets/css/master-frame.css?v=ka20-eec96f0790ad6d54',
  '/store/assets/css/member.css?v=ka20-c4c30bea1b57fe91',
  '/store/assets/css/sub-modal.css?v=ka20-5c3e41019a109b40',
  '/store/assets/js/catnav.js?v=ka20-25bac8a6c8e1a931',
  '/store/assets/js/master-frame.mf5.js?v=ka20-b721fd840af2709c',
  '/store/assets/js/ticket-loop.js?v=ka20-c40d3eef6e11184d',
  '/store/assets/js/sub-modal.ub1.js?v=ka20-2225154263690a41',
  '/__app-start-sync.html',
  '/store/assets/css/fortune-card.css?v=ka20-156a19074f62955a',
  '/pet/shared/pet-mini-widget.css?v=ka20-460f4dc00fc74f36',
  '/pet/shared/pet-host.css?v=ka20-d8a60eb50522a0af',
  '/assets/css/kp-clean-white-skin.css?v=ka20-3ad6d9139f6c3fdb',
  '/store/assets/js/my-shortcuts.js?v=ka20-8eb05744b0ef5a45',
  '/store/assets/js/email-gate.js?v=ka20-41ae552a79b5cb20',
  '/assets/js/monetize-config.js?v=ka20-14ed0b133990a67d',
  '/assets/js/monetize.js?v=ka20-39f359b91e4bd2a9',
  '/store/assets/js/member-config.js?v=ka20-5477909e2ab0f137',
  '/store/assets/js/member-data.js?v=ka20-32afab5a48012439',
  '/store/assets/js/member.fn1.js?v=ka20-57cff5de7be751fa',
  '/assets/js/back-to-top.js?v=ka20-94f9bfa54095e430',
  '/assets/js/community-pill.js?v=ka20-f5d55a800362fe21',
  '/pet/shared/pet-live-adapter.js?v=ka20-83aaeb85588ac565',
  '/pet/shared/pet-core.js?v=ka20-2217d261fc7a875d',
  '/pet/shared/pet-mini-widget.js?v=ka20-e025848ef1df7e56',
  '/pet/shared/pet-host.js?v=ka20-b39a81bbce484610',
  '/pet/shared/pet-house-floating.css?v=ka20-b6163593663d6b88',
  '/pet/shared/pet-house-floating.js?v=ka20-c6504b0a8ba34052',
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

// Only public, explicitly versioned assets share the fast path. HTML and data stay live.
function revisioned(request, info) {
  return !info.page && /\.(?:css|m?js|woff2?|svg|avif|webp|png|jpe?g|mp3)$/i.test(info.path) &&
    /^\?v=[a-zA-Z0-9_.-]{4,64}$/.test(new URL(request.url).search);
}
async function warm() {
  const paths = Array.from(new Set(CORE.map(path => new URL(path, self.location.href).href)));
  async function next() {
    while (paths.length) {
      const url = paths.shift();
      try {
        const request = new Request(url, {priority:'low',headers:{Accept:/\/$|\.html$/.test(url)?'text/html':'*/*'}});
        const info = classify(request);
        if (!info || info.transient) continue;
        const response = await fetch(request,{cache:revisioned(request,info)?'default':'no-cache'});
        await remember(request,response,info);
      } catch (_) {}
    }
  }
  await Promise.all(Array.from({length:4},next));
}
self.addEventListener('install', event => {
  event.waitUntil(warm().then(() => self.skipWaiting()));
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
  // Match the complete URL within this deployment. Never reuse a different revision online.
  const fast = revisioned(request,info) && request.cache !== 'reload' && request.cache !== 'no-cache';
  let write;
  const result = (async () => {
    if (fast) {
      try {
        const hit = await caches.match(request, {cacheName:CACHE});
        if (hit && publicResponse(hit,info)) return hit;
      } catch (_) {}
    }
    try {
      const response = await fetch(request, {cache:fast?'default':'no-cache'});
      if (response.status >= 500) return fallback(request,info,response);
      write = remember(request,response,info);
      return response;
    } catch (_) { return fallback(request,info); }
  })();
  event.waitUntil(result.then(() => write).catch(() => {}));
  event.respondWith(result);
});
