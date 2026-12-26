const GAME = false;
const PREFIX = 'korenart-pwa-';
const CACHE = 'korenart-pwa-v42-20261226localbooks1';
const CORE = [
  '/store/assets/js/reader-zoom.js?v=ka20-51987b0ebc0fae67',
  '/pet/shared/pet-event-bubble.css?v=20261226r13',
  '/pet/shared/pet-event-bubble.js?v=ka20-836ba3e42eabb413',
  '/pet/shared/pet-snacks.js?v=ka20-ffd315fb01f316e6',
  '/manifest.ko.json',
  '/manifest.en.json',
  '/manifest.ja.json',
  '/manifest.zh.json',
  '/manifest.de.json',
  '/manifest.fr.json',
  '/manifest.es.json',
  '/assets/favicon.svg?v=20261223d1',
  '/assets/css/kp-classic-theme.css?v=ka20-f1dcaef07073cca7',
  '/store/assets/css/site.fix2.css?v=ka20-ff31170bcef3d4e0',
  '/store/assets/css/catnav.css?v=ka20-1755290ac71e608d',
  '/store/assets/css/main-ui.css?v=ka20-554b840f7e059ab6',
  '/store/assets/css/master-frame.css?v=ka20-eec96f0790ad6d54',
  '/store/assets/css/member.css?v=ka20-cda68594836191c0',
  '/store/assets/css/sub-modal.css?v=ka20-5c3e41019a109b40',
  '/store/assets/js/catnav.js?v=ka20-25bac8a6c8e1a931',
  '/store/assets/js/master-frame.mf5.js?v=ka20-22d3bdf63231e65e',
  '/store/assets/js/ticket-loop.js?v=ka20-7cf1ea4c5165b7d6',
  '/store/assets/js/sub-modal.ub1.js?v=ka20-ecf94ec17dcac325',
  '/__app-start-sync.html',
  '/store/assets/css/fortune-card.css?v=ka20-156a19074f62955a',
  '/pet/shared/pet-mini-widget.css?v=ka20-460f4dc00fc74f36',
  '/pet/shared/pet-host.css?v=ka20-d8a60eb50522a0af',
  '/assets/css/kp-clean-white-skin.css?v=ka20-086165417cb5d084',
  '/store/assets/js/my-shortcuts.js?v=ka20-8eb05744b0ef5a45',
  '/store/assets/js/email-gate.js?v=ka20-af820a70b82bec96',
  '/assets/js/monetize-config.js?v=ka20-5d4e9f7b29aa36bd',
  '/assets/js/monetize.js?v=ka20-82979a63d7aa74ea',
  '/store/assets/js/member-config.js?v=ka20-5477909e2ab0f137',
  '/store/assets/js/member-data.js?v=ka20-a6f5d135ad8ee5c8',
  '/store/assets/js/member.fn1.js?v=ka20-8833c055adfd6324',
  '/assets/js/back-to-top.js?v=ka20-94f9bfa54095e430',
  '/assets/js/community-pill.js?v=ka20-f5d55a800362fe21',
  '/pet/shared/pet-live-adapter.js?v=ka20-83aaeb85588ac565',
  '/pet/shared/pet-core.js?v=ka20-2217d261fc7a875d',
  '/pet/shared/pet-mini-widget.js?v=ka20-e025848ef1df7e56',
  '/pet/shared/pet-host.js?v=ka20-b39a81bbce484610',
  '/pet/shared/pet-house-floating.css?v=ka20-b6163593663d6b88',
  '/pet/shared/pet-house-floating.js?v=ka20-9d2d47f3f3100e6b',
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
// Precache under the URL actually used by this release. Only reuse public
// same-origin responses when their bytes still match the CORE fingerprint.
const PAGE_REVISIONS = {
  "/store/assets/js/reader-zoom.js": "20261224rz2",
  "/assets/css/kp-classic-theme.css": "20261225w6",
  "/store/assets/css/site.fix2.css": "20261223u2",
  "/store/assets/css/main-ui.css": "20261223u3",
  "/store/assets/css/master-frame.css": "20261224v4",
  "/store/assets/css/member.css": "20261223u4",
  "/store/assets/css/sub-modal.css": "20261224v3",
  "/store/assets/js/master-frame.mf5.js": "20261225w7",
  "/store/assets/js/ticket-loop.js": "20261225w7",
  "/store/assets/js/sub-modal.ub1.js": "r26a1",
  "/store/assets/css/fortune-card.css": "20261223n1",
  "/assets/css/kp-clean-white-skin.css": "20261225w6",
  "/store/assets/js/email-gate.js": "20261224w9",
  "/assets/js/monetize-config.js": "20261225w6",
  "/assets/js/monetize.js": "r26a2",
  "/store/assets/js/member-config.js": "20261223u1",
  "/store/assets/js/member-data.js": "20261224w11",
  "/store/assets/js/member.fn1.js": "r26a2",
  "/assets/js/back-to-top.js": "20261224bt2",
  "/pet/shared/pet-live-adapter.js": "20261225w7",
  "/pet/shared/pet-core.js": "20261225w7",
  "/pet/shared/pet-house-floating.css": "20261225w7",
  "/pet/shared/pet-house-floating.js": "20261225w7"
};
async function matchesCore(response, info, digest) {
  if (!publicResponse(response, info) || !self.crypto || !self.crypto.subtle) return false;
  const data = await response.clone().arrayBuffer();
  const hash = await self.crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hash, 0, 8), b => b.toString(16).padStart(2, '0')).join('') === digest;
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
        const key = new URL(url).searchParams.get('v') || '';
        if (/^ka20-[a-f0-9]{16}$/.test(key) && /[.](css|js)$/.test(info.path)) {
          const version = PAGE_REVISIONS[info.path];
          const target = version ? new Request(new URL(info.path + '?v=' + version, url)) : request;
          const digest = key.slice(5);
          let reused = false;
          for (const source of target === request ? [request] : [target, request]) {
            const old = await caches.match(source);
            if (await matchesCore(old, info, digest)) {
              await remember(target, old, info);
              reused = true;
              break;
            }
          }
          if (reused) continue;
          const fresh = await fetch(request, {cache:'default'});
          if (await matchesCore(fresh, info, digest)) await remember(target, fresh, info);
          continue;
        }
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
      // Old page references reuse these URLs across releases. Revalidate on first miss only.
      const legacy = /(?:pet-event-bubble|pet-snacks|sub-modal[.]ub[12]|consult|member[.]fn1|master-frame[.]mf5|core[.]t5)[.]js$/.test(info.path) || ((info.path === '/assets/css/kp-clean-white-skin.css' || info.path === '/store/assets/js/reader-zoom.js') && !request.url.includes('?v=ka20-')) ||
        /\.js\?v=r26a1$|\/assets\/js\/monetize\.js\?v=r26a2$/.test(request.url);
      const response = await fetch(request, {cache:fast && !legacy?'default':'no-cache'});
      if (response.status >= 500) return fallback(request,info,response);
      write = remember(request,response,info);
      return response;
    } catch (_) { return fallback(request,info); }
  })();
  event.waitUntil(result.then(() => write).catch(() => {}));
  event.respondWith(result);
});
