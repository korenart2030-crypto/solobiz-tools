const GAME = false;
const PREFIX = 'korenart-pwa-';
const CACHE = 'korenart-pwa-v110-20270102readdepth1';
const CORE = [
  '/store/assets/js/reader-zoom.js?v=ka20-7a9830b59c6f2a06',
  '/pet/shared/pet-event-bubble.css?v=20261226r13',
  '/pet/shared/pet-event-bubble.js?v=ka20-7092de184760ab24',
  '/pet/shared/pet-sound.js?v=ka20-efc729d41db58448',
  '/pet/shared/pet-snacks.js?v=ka20-688df4f208695075',
  '/play/shared/nyang-shop.js?v=ka20-245c6680bc9db711',
  '/manifest.ko.json?v=20261223d1',
  '/manifest.en.json?v=20261223d1',
  '/manifest.ja.json?v=20261223d1',
  '/manifest.zh.json?v=20261223d1',
  '/manifest.de.json?v=20261223d1',
  '/manifest.fr.json?v=20261223d1',
  '/manifest.es.json?v=20261223d1',
  '/assets/favicon.svg?v=20261223d1',
  '/assets/css/kp-classic-theme.css?v=ka20-3d7ef1dbbe6543af',
  '/store/assets/css/site.fix2.css?v=ka20-a971774429d73090',
  '/store/assets/css/bookstore-badges.css?v=ka20-06ef3df95b4b0a9b',
  '/store/assets/css/catnav.css?v=ka20-1755290ac71e608d',
  '/store/assets/css/main-ui.css?v=ka20-2e2902470807fe78',
  '/store/assets/css/master-frame.css?v=ka20-db3ad50cece133c7',
  '/store/assets/css/member.css?v=ka20-74afd2711ad39766',
  '/store/assets/css/sub-modal.css?v=ka20-a2dbaa5630840fab',
  '/store/assets/js/catnav.js?v=ka20-25bac8a6c8e1a931',
  '/store/assets/js/master-frame.mf5.js?v=ka20-9f5d12e91f2c4fbb',
  '/store/assets/js/ticket-loop.js?v=ka20-e0f92edb8d74cd82',
  '/store/assets/js/sub-modal.ub1.js?v=ka20-0699bf17a87fb94a',
  '/__app-start-sync.html',
  '/store/assets/css/fortune-card.css?v=ka20-156a19074f62955a',
  '/pet/shared/pet-mini-widget.css?v=ka20-460f4dc00fc74f36',
  '/pet/shared/pet-host.css?v=ka20-d8a60eb50522a0af',
  '/assets/css/kp-clean-white-skin.css?v=ka20-31682883a03a8c88',
  '/store/assets/js/my-shortcuts.js?v=ka20-8eb05744b0ef5a45',
  '/store/assets/js/email-gate.js?v=ka20-77715d6fbb5972d1',
  '/assets/js/monetize-config.js?v=ka20-8a904f14d7d636f9',
  '/assets/js/monetize.js?v=ka20-c81a4ec898ab8250',
  '/store/assets/js/member-config.js?v=ka20-f20e0b670985e947',
  '/store/assets/js/member-data.js?v=ka20-c5f2b7215cd8312a',
  '/store/assets/js/member.fn1.js?v=ka20-204e033ea93df052',
  '/assets/js/back-to-top.js?v=ka20-94f9bfa54095e430',
  '/assets/js/community-pill.js?v=ka20-f5d55a800362fe21',
  '/pet/shared/pet-live-adapter.js?v=ka20-031fa41a04f3697c',
  '/pet/shared/pet-core.js?v=ka20-dfe2ebe69e39f6af',
  '/pet/shared/pet-mini-widget.js?v=ka20-e025848ef1df7e56',
  '/pet/shared/pet-host.js?v=ka20-b39a81bbce484610',
  '/pet/shared/pet-house-floating.css?v=ka20-7080f758e940a66b',
  '/pet/shared/pet-house-floating.js?v=ka20-96c49dd2f8e081c0',
  '/assets/js/kp-funnel.js?v=ka20-6f8c012fb2b600ca',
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
  const launch = {app:/^(?:1|store)$/,fromapp:/^1$/,appmode:/^1$/,lang:/^(?:ko|en|ja|zh|de|fr|es)$/,start:/^(?:store|fortune|game)$/};
  for (const [key, value] of url.searchParams) {
    if (page && Object.prototype.hasOwnProperty.call(launch,key) && launch[key].test(value) && url.searchParams.getAll(key).length === 1) continue;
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
    await cache.put(info.page ? new URL(request.url).pathname : request, copy);
  } catch (_) {}
}

async function fallback(request, info, failure) {
  try {
    const cache = await caches.open(CACHE);
    let hit = await cache.match(request);
    if (!hit && info.page) hit = await cache.match(new URL(request.url).pathname);
    if (!hit && info.page && info.path.endsWith('/')) hit = await cache.match(info.path + 'index.html');
    if (!hit && info.page && info.path === '/') {
      const q = new URL(request.url).searchParams;
      const l = q.get('lang');
      if (q.get('app')==='1' && /^(ko|en|ja|zh|de|fr|es)$/.test(l)) hit = await cache.match('/store/'+l+'/index.html');
    }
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
  "/play/shared/core.t5.js": "ka20-bb3e5bc525e0dad7",
  "/play/shared/nyang.js": "ka20-7fb987c4cb3fb6a5",
  "/shop/assets/shop.js": "ka20-661e0873292d6722",
  "/pet/shared/pet-snacks.js": "ka20-688df4f208695075",
  "/pet/shared/pet-snack-celebrate.js": "ka20-ad2e5f4c2499cf9e",
  "/play/shared/ticket-loop.js": "ka20-9fb85026aa447115",
  "/play/fortune/shared/app.js": "ka20-b416965e86bff30d",
  "/play/fortune/en/app.js": "ka20-b50fd2cf359d8ad8",
  "/play/fortune/de/app.js": "ka20-b50fd2cf359d8ad8",
  "/play/fortune/fr/app.js": "ka20-b50fd2cf359d8ad8",
  "/play/fortune/es/app.js": "ka20-0e722d0ae38558df",
  "/play/tarot/shared/app.js": "ka20-e80e75b3af2548b5",
  "/play/shared/master-frame.mf5.js": "ka20-be1494c2ed633463",
  "/pet/shared/pet-event-bubble.js": "ka20-7092de184760ab24",
  "/pet/shared/pet-sound.js": "ka20-efc729d41db58448",
  "/assets/js/kp-nl-gift.js": "ka20-4137e7e0f0538be5",
  "/store/assets/js/pin6-wire.js": "ka20-aa6dfab0c3fbf4c8",
  "/store/assets/js/pin6-wire.css": "ka20-9b0dbc16eab3c9cc",
  "/play/fortune/shared/consult-promo.js": "ka20-9ecd615fb8a79ef8",
  "/play/shared/share.js": "ka20-cfe3194d156bdba8",
  "/store/assets/js/vault.js": "ka20-05d0fce7683537c2",
  "/assets/wave15/js/kp-w156-midcards.js": "ka20-ae27f8e2fa8b82b3",
  "/store/assets/js/reader-zoom.js": "ka20-7a9830b59c6f2a06",
  "/assets/css/kp-classic-theme.css": "ka20-3d7ef1dbbe6543af",
  "/store/assets/css/site.fix2.css": "ka20-a971774429d73090",
  "/store/assets/css/bookstore-badges.css": "ka20-06ef3df95b4b0a9b",
  "/store/assets/css/catnav.css": "ka20-1755290ac71e608d",
  "/store/assets/css/main-ui.css": "ka20-2e2902470807fe78",
  "/store/assets/css/master-frame.css": "ka20-db3ad50cece133c7",
  "/store/assets/css/member.css": "ka20-74afd2711ad39766",
  "/store/assets/css/sub-modal.css": "ka20-a2dbaa5630840fab",
  "/store/assets/js/catnav.js": "ka20-25bac8a6c8e1a931",
  "/store/assets/js/master-frame.mf5.js": "ka20-9f5d12e91f2c4fbb",
  "/store/assets/js/ticket-loop.js": "ka20-e0f92edb8d74cd82",
  "/play/shared/nyang-shop.js": "ka20-245c6680bc9db711",
  "/store/assets/js/sub-modal.ub1.js": "ka20-0699bf17a87fb94a",
  "/store/assets/css/fortune-card.css": "ka20-156a19074f62955a",
  "/pet/shared/pet-mini-widget.css": "ka20-460f4dc00fc74f36",
  "/pet/shared/pet-host.css": "ka20-d8a60eb50522a0af",
  "/assets/css/kp-clean-white-skin.css": "ka20-31682883a03a8c88",
  "/store/assets/js/my-shortcuts.js": "ka20-8eb05744b0ef5a45",
  "/store/assets/js/email-gate.js": "ka20-77715d6fbb5972d1",
  "/assets/js/monetize-config.js": "ka20-8a904f14d7d636f9",
  "/assets/js/kp-funnel.js": "ka20-6f8c012fb2b600ca",
  "/assets/js/monetize.js": "ka20-c81a4ec898ab8250",
  "/assets/house-line.css": "ka20-2360441fd424fa3f",
  "/assets/house-line.js": "ka20-32fcfc070f954fb6",
  "/store/assets/js/member-config.js": "ka20-f20e0b670985e947",
  "/store/assets/js/member-data.js": "ka20-c5f2b7215cd8312a",
  "/store/assets/js/member.fn1.js": "ka20-204e033ea93df052",
  "/assets/js/back-to-top.js": "ka20-94f9bfa54095e430",
  "/assets/js/community-pill.js": "ka20-f5d55a800362fe21",
  "/pet/shared/pet-live-adapter.js": "ka20-031fa41a04f3697c",
  "/pet/shared/pet-core.js": "ka20-dfe2ebe69e39f6af",
  "/pet/shared/pet-mini-widget.js": "ka20-e025848ef1df7e56",
  "/pet/shared/pet-host.js": "ka20-b39a81bbce484610",
  "/pet/shared/pet-house-floating.css": "ka20-7080f758e940a66b",
  "/pet/shared/pet-house-floating.js": "ka20-96c49dd2f8e081c0",
  "/assets/wave15/js/kp-valid-ad.js": "ka20-ef990cdfc7ce3a27",
  "/play/shared/game-report.js": "ka20-17c52368a7dc8841",
  "/play/shared/sub-modal.ub2.js": "ka20-eb6b74e635b344cd",
  "/play/benefit/shared/sub-modal.ub2.js": "ka20-f4da9daa3d88db3c",
  "/play/brain/shared/sub-modal.ub2.js": "ka20-f4da9daa3d88db3c",
  "/play/fortune/shared/sub-modal.ub2.js": "ka20-e2f52c6802520938",
  "/play/talk/shared/sub-modal.ub2.js": "ka20-f4da9daa3d88db3c",
  "/play/tarot/shared/sub-modal.ub2.js": "ka20-f4da9daa3d88db3c",
  "/assets/wave15/js/kp-sub-spotlight.js": "ka20-53c57194c0960b24",
  "/play/fortune/shared/consult-i18n/ko.js": "ka20-e4ff70d17aeca24d",
  "/play/fortune/shared/consult-i18n/en.js": "ka20-744a949ad95638d3",
  "/play/fortune/shared/consult-i18n/ja.js": "ka20-5dc5764472fce436",
  "/play/fortune/shared/consult-i18n/zh.js": "ka20-12610e6054c7be6a",
  "/play/fortune/shared/consult-i18n/de.js": "ka20-c2f88893acc26274",
  "/play/fortune/shared/consult-i18n/fr.js": "ka20-0d2a3af96129db80",
  "/play/fortune/shared/consult-i18n/es.js": "ka20-78c59bd1413bbb63",
  "/play/fortune/shared/consult.js": "ka20-1f4ae830169e5b22",
  "/store/assets/js/app.js": "ka20-570ca86b73de259f",
  "/pet/shared/pet-app.js": "ka20-301ee411d9dbcde7",
  "/pet/shared/i18n/en.js": "ka20-a49bd9c9d64b0d42",
  "/pet/shared/i18n/ja.js": "ka20-820a4bcdb47cbe5b",
  "/pet/shared/i18n/zh.js": "ka20-fbd6b91b5894b3d4",
  "/pet/shared/i18n/de.js": "ka20-2f59fee62ebd90a3",
  "/pet/shared/i18n/fr.js": "ka20-d65c6370ed85580e",
  "/pet/shared/i18n/es.js": "ka20-57faac7f6bc6113c",
  "/assets/wave151/mid-ads.js": "ka20-e1812a6184f0f96e"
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
        const response = await fetch(request,{cache:'no-cache'});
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
  let request = event.request;
  const info = classify(request);
  if (!info) return;
  if (info.transient) {
    event.respondWith(fetch(request, { cache: 'no-store' }));
    return;
  }
  // Match the complete URL within this deployment. Never reuse a different revision online.
  // Only static scripts. Old documents must request this release's exact script URL.
  const rev = PAGE_REVISIONS[info.path];
  if (!info.page && /\.(?:js|css)$/.test(info.path) && /^ka20-[a-f0-9]{16}$/.test(rev || '')) {
    const url = new URL(request.url);
    if (!url.search || /^\?v=[\w.-]+$/.test(url.search)) {
      const key = '?v=' + rev;
      if (url.search !== key) {
        url.search = key;
        request = new Request(url.href, request);
      }
    }
  }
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
      const legacy = (!!rev && !rev.startsWith('ka20-')) || /(?:pet-event-bubble|pet-snacks|sub-modal[.]ub[12]|consult|member[.]fn1|master-frame[.]mf5|core[.]t5)[.]js$/.test(info.path) || ((info.path === '/assets/css/kp-clean-white-skin.css' || info.path === '/store/assets/js/reader-zoom.js') && !request.url.includes('?v=ka20-')) ||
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
