const GAME = true;
const PREFIX = 'korenart-play-pwa-';
const CACHE = 'korenart-play-pwa-v101-20270102freeweb2';
const CORE = [
  '/play/shared/games-2d21acc04bac4f50.js?v=ka20-2d21acc04bac4f50',
  '/play/shared/games-3f9054ce5ea56725.js?v=ka20-3f9054ce5ea56725',
  '/pet/shared/pet-event-bubble.css?v=20261226r13',
  '/pet/shared/pet-event-bubble.js?v=ka20-7092de184760ab24',
  '/pet/shared/pet-sound.js?v=ka20-efc729d41db58448',
  '/pet/shared/pet-snacks.js?v=ka20-688df4f208695075',
  '/play/shared/nyang-shop.js?v=ka20-245c6680bc9db711',
  './',
  './index.html',
  './ko/index.html',
  './en/index.html',
  './ja/index.html',
  './zh/index.html',
  './de/index.html',
  './fr/index.html',
  './es/index.html',
  './brain/index.html',
  './brain/ko/index.html',
  './brain/en/index.html',
  './brain/ja/index.html',
  './brain/zh/index.html',
  './brain/de/index.html',
  './brain/fr/index.html',
  './brain/es/index.html',
  './benefit/index.html',
  './benefit/ko/index.html',
  './benefit/en/index.html',
  './benefit/ja/index.html',
  './benefit/zh/index.html',
  './benefit/de/index.html',
  './benefit/fr/index.html',
  './benefit/es/index.html',
  './tarot/index.html',
  './tarot/ko/index.html',
  './tarot/en/index.html',
  './tarot/ja/index.html',
  './tarot/zh/index.html',
  './tarot/de/index.html',
  './tarot/fr/index.html',
  './tarot/es/index.html',
  './tarot/privacy.html',
  './tarot/shared/tarot.css?v=20261224fa1',
  './tarot/shared/sub-modal.css?v=ka20-caa3beddf276ec1b',
  './tarot/shared/meta.js?v=20261223u1',
  './tarot/shared/cards.js?v=20261223u1',
  './tarot/shared/config.js?v=20261223u1',
  './tarot/shared/partners.js?v=ka20-5801ad48407b9eb7',
  './tarot/shared/app.js?v=ka20-e80e75b3af2548b5',
  './tarot/shared/sub-modal.ub2.js?v=ka20-f4da9daa3d88db3c',
  './privacy.html',
  './account-deletion.html',
  '/play/shared/adfree.js?v=ka20-806eadaa2e53f1d7',
  '/play/shared/ticket-loop.js?v=ka20-9fb85026aa447115',
  '/play/shared/play.css?v=ka20-af8a4ab8655ef3c7',
  '/play/shared/master-frame.css?v=ka20-ab87bcaa1ac66612',
  '/play/shared/master-frame.mf5.js?v=ka20-be1494c2ed633463',
  './__app-start-sync.html',
  '/play/shared/lang.js?v=ka20-1bb819d785f0ebf0',
  '/play/shared/appmode.js?v=ka20-7aa965a893014020',
  '/play/shared/exit-guard.js?v=ka20-fe3ec1ce5d99c34a',
  '/play/shared/core.t5.js?v=ka20-bb3e5bc525e0dad7',
  '/play/shared/art.js?v=ka20-dd11432836409681',
  '/play/shared/art_real.js?v=ka20-6cb21911c7b56182',
  '/play/shared/sfx.js?v=ka20-7b1f24ea3a4e7a90',
  '/play/shared/voice.js?v=ka20-d929778288c7f69a',
  '/play/shared/share.js?v=ka20-cfe3194d156bdba8',
  '/play/shared/daily.js?v=ka20-ca4a2b3ba8e7f102',
  '/play/shared/sub-modal.css?v=ka20-866ac39ec4ed46e7',
  '/play/shared/sub-modal.ub2.js?v=ka20-eb6b74e635b344cd',
  './shared/kptabs.js',
  '/play/shared/real_textures.css?v=ka20-8bdd53c38ed590ff',
  '/play/shared/real_boards.js?v=ka20-034cdffb3af4fb93',
  './shared/textures/wood_go.webp',
  './shared/textures/wood_chess_light.webp',
  './shared/textures/wood_chess_dark.webp',
  './shared/textures/felt_green.webp',
  './shared/textures/wood_table.webp',
  './shared/textures/paper_grid.webp',
  '/play/shared/hwatuart.js?v=ka20-60da1269ed6795cd',
  '/play/shared/hwatuart_real.js?v=ka20-7cbb16d5f6ab55c2',
  '/play/shared/games-a7ee73cc349be166.js?v=ka20-6ba193e972c68c06',
  '/play/shared/games-34cc9e20ca81bed2.js?v=ka20-249eef580ddca256',
  '/play/shared/games-afd9a675334d328e.js?v=ka20-afd9a675334d328e',
  '/play/shared/reviews.mf3.js?v=ka20-8410d4e1d15083cf',
  '/play/shared/pwa.js?v=ka20-a4ff223bc31c4eff',
  '/play/shared/nyang.js?v=ka20-7fb987c4cb3fb6a5',
  '/play/shared/duel.js?v=ka20-cfd517ff2955f97d',
  '/play/shared/games-af71837c1d61f346.js?v=ka20-c29b80fc0a76d573',
  '/play/shared/games-8f94d28b0416a532.js?v=ka20-8f94d28b0416a532',
  './shared/sfx/assa.mp3',
  './shared/sfx/cheongdan.mp3',
  './shared/sfx/chodan.mp3',
  './shared/sfx/gobak.mp3',
  './shared/sfx/godori.mp3',
  './shared/sfx/gwangbak.mp3',
  './shared/sfx/hanpan.mp3',
  './shared/sfx/hongdan.mp3',
  './shared/sfx/hundeul.mp3',
  './shared/sfx/janggi-check.mp3',
  './shared/sfx/janggi-mungun.mp3',
  './shared/sfx/janggi-ouitongsu.mp3',
  './shared/sfx/jjak.mp3',
  './shared/sfx/jjok.mp3',
  './shared/sfx/pansweep.mp3',
  './shared/sfx/pibak.mp3',
  './shared/sfx/po-go.mp3',
  './shared/sfx/poktan.mp3',
  './shared/sfx/ppeok.mp3',
  './shared/sfx/ssaetda.mp3',
  './shared/sfx/sseu-ri-go.mp3',
  './shared/sfx/sseuksseuk.mp3',
  './shared/sfx/stop.mp3',
  './shared/sfx/ttadak.mp3',
  './shared/sfx/tu-go.mp3',
  './shared/sfx/won-go.mp3',
  './shared/sfx/yut-back.mp3',
  './shared/sfx/yut-bonus.mp3',
  './shared/sfx/yut-catch.mp3',
  './shared/sfx/yut-do.mp3',
  './shared/sfx/yut-finish.mp3',
  './shared/sfx/yut-gae.mp3',
  './shared/sfx/yut-geol.mp3',
  './shared/sfx/yut-mo.mp3',
  './shared/sfx/yut-up.mp3',
  './shared/sfx/yut-yut.mp3',
  './shared/sfx/go_place.mp3',
  './shared/sfx/janggi_move.mp3',
  './shared/sfx/janggi_capture.mp3',
  './shared/sfx/yut_throw.mp3',
  './shared/sfx/yut_move.mp3',
  './shared/sfx/dice_roll.mp3',
  './shared/sfx/dice_shake.mp3',
  './shared/sfx/dice_land.mp3',
  './shared/sfx/card_shuffle.mp3',
  './shared/sfx/card_flip.mp3',
  './shared/sfx/chip_bet.mp3',
  './shared/sfx/tile_snap.mp3',
  './shared/sfx/tile_shuffle.mp3',
  './shared/sfx/chess_move.mp3',
  './shared/sfx/win_fanfare.mp3',
  './shared/sfx/wood_click.mp3',
  './shared/sfx/paper_click.mp3',
  './shared/sfx/wrong_buzz.mp3',
  './shared/sfx/lose_sting.mp3',
  './shared/icons/icon.svg',
  './shared/icons/icon-192.png',
  './shared/icons/icon-512.png',
  './shared/icons/icon-maskable-512.png',
  './shared/icons/apple-touch-icon.png',
  '/assets/css/kp-classic-theme.css?v=ka20-3d7ef1dbbe6543af',
  '/pet/shared/pet-mini-widget.css?v=ka20-460f4dc00fc74f36',
  '/pet/shared/pet-host.css?v=ka20-d8a60eb50522a0af',
  '/assets/css/kp-clean-white-skin.css?v=ka20-31682883a03a8c88',
  '/assets/js/back-to-top.js?v=ka20-94f9bfa54095e430',
  '/assets/js/community-pill.js?v=ka20-f5d55a800362fe21',
  '/pet/shared/pet-live-adapter.js?v=ka20-031fa41a04f3697c',
  '/pet/shared/pet-core.js?v=ka20-dfe2ebe69e39f6af',
  '/pet/shared/pet-mini-widget.js?v=ka20-e025848ef1df7e56',
  '/pet/shared/pet-host.js?v=ka20-b39a81bbce484610',
  '/pet/shared/pet-house-floating.css?v=ka20-7080f758e940a66b',
  '/pet/shared/pet-house-floating.js?v=ka20-96c49dd2f8e081c0'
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
    key.startsWith('gameok-pwa-') || key !== CACHE && key.startsWith(PREFIX) && /^v\d+(?:-|$)/.test(key.slice(PREFIX.length))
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
  "/shop/assets/shop.js": "ka20-661e0873292d6722",
  "/pet/shared/pet-snacks.js": "ka20-688df4f208695075",
  "/pet/shared/pet-snack-celebrate.js": "ka20-ad2e5f4c2499cf9e",
  "/store/assets/js/ticket-loop.js": "ka20-e0f92edb8d74cd82",
  "/play/fortune/shared/app.js": "ka20-b416965e86bff30d",
  "/play/fortune/en/app.js": "ka20-b50fd2cf359d8ad8",
  "/play/fortune/de/app.js": "ka20-b50fd2cf359d8ad8",
  "/play/fortune/fr/app.js": "ka20-b50fd2cf359d8ad8",
  "/play/fortune/es/app.js": "ka20-0e722d0ae38558df",
  "/store/assets/js/master-frame.mf5.js": "ka20-9f5d12e91f2c4fbb",
  "/pet/shared/pet-event-bubble.js": "ka20-7092de184760ab24",
  "/pet/shared/pet-sound.js": "ka20-efc729d41db58448",
  "/assets/js/kp-nl-gift.js": "ka20-4137e7e0f0538be5",
  "/store/assets/js/reader-zoom.js": "ka20-7a9830b59c6f2a06",
  "/store/assets/js/pin6-wire.js": "ka20-aa6dfab0c3fbf4c8",
  "/store/assets/js/pin6-wire.css": "ka20-9b0dbc16eab3c9cc",
  "/play/fortune/shared/consult-promo.js": "ka20-9ecd615fb8a79ef8",
  "/store/assets/js/vault.js": "ka20-05d0fce7683537c2",
  "/assets/wave15/js/kp-w156-midcards.js": "ka20-ae27f8e2fa8b82b3",
  "/play/shared/games-2d21acc04bac4f50.js": "ka20-2d21acc04bac4f50",
  "/play/shared/games-3f9054ce5ea56725.js": "ka20-3f9054ce5ea56725",
  "/play/tarot/shared/tarot.css": "20261224fa1",
  "/play/tarot/shared/sub-modal.css": "ka20-caa3beddf276ec1b",
  "/play/tarot/shared/meta.js": "20261223u1",
  "/play/tarot/shared/cards.js": "20261223u1",
  "/play/tarot/shared/config.js": "20261223u1",
  "/play/tarot/shared/partners.js": "ka20-5801ad48407b9eb7",
  "/play/tarot/shared/app.js": "ka20-e80e75b3af2548b5",
  "/play/tarot/shared/sub-modal.ub2.js": "ka20-f4da9daa3d88db3c",
  "/play/shared/adfree.js": "ka20-806eadaa2e53f1d7",
  "/play/shared/ticket-loop.js": "ka20-9fb85026aa447115",
  "/play/shared/nyang-shop.js": "ka20-245c6680bc9db711",
  "/play/shared/play.css": "ka20-af8a4ab8655ef3c7",
  "/play/shared/master-frame.css": "ka20-ab87bcaa1ac66612",
  "/play/shared/master-frame.mf5.js": "ka20-be1494c2ed633463",
  "/play/shared/lang.js": "ka20-1bb819d785f0ebf0",
  "/play/shared/appmode.js": "ka20-7aa965a893014020",
  "/play/shared/exit-guard.js": "ka20-fe3ec1ce5d99c34a",
  "/play/shared/core.t5.js": "ka20-bb3e5bc525e0dad7",
  "/play/shared/art.js": "ka20-dd11432836409681",
  "/play/shared/art_real.js": "ka20-6cb21911c7b56182",
  "/play/shared/sfx.js": "ka20-7b1f24ea3a4e7a90",
  "/play/shared/voice.js": "ka20-d929778288c7f69a",
  "/play/shared/share.js": "ka20-cfe3194d156bdba8",
  "/play/shared/daily.js": "ka20-ca4a2b3ba8e7f102",
  "/play/shared/sub-modal.css": "ka20-866ac39ec4ed46e7",
  "/play/shared/sub-modal.ub2.js": "ka20-eb6b74e635b344cd",
  "/play/shared/real_textures.css": "ka20-8bdd53c38ed590ff",
  "/play/shared/real_boards.js": "ka20-034cdffb3af4fb93",
  "/play/shared/hwatuart.js": "ka20-60da1269ed6795cd",
  "/play/shared/hwatuart_real.js": "ka20-7cbb16d5f6ab55c2",
  "/play/shared/games-a7ee73cc349be166.js": "ka20-6ba193e972c68c06",
  "/play/shared/games-34cc9e20ca81bed2.js": "ka20-249eef580ddca256",
  "/play/shared/games-afd9a675334d328e.js": "ka20-afd9a675334d328e",
  "/play/shared/reviews.mf3.js": "ka20-8410d4e1d15083cf",
  "/play/shared/pwa.js": "ka20-a4ff223bc31c4eff",
  "/play/shared/nyang.js": "ka20-7fb987c4cb3fb6a5",
  "/play/shared/duel.js": "ka20-cfd517ff2955f97d",
  "/play/shared/games-af71837c1d61f346.js": "ka20-c29b80fc0a76d573",
  "/play/shared/games-8f94d28b0416a532.js": "ka20-8f94d28b0416a532",
  "/assets/css/kp-classic-theme.css": "ka20-3d7ef1dbbe6543af",
  "/pet/shared/pet-mini-widget.css": "ka20-460f4dc00fc74f36",
  "/pet/shared/pet-host.css": "ka20-d8a60eb50522a0af",
  "/assets/css/kp-clean-white-skin.css": "ka20-31682883a03a8c88",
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
  "/store/assets/js/sub-modal.ub1.js": "ka20-0699bf17a87fb94a",
  "/play/benefit/shared/sub-modal.ub2.js": "ka20-f4da9daa3d88db3c",
  "/play/brain/shared/sub-modal.ub2.js": "ka20-f4da9daa3d88db3c",
  "/play/fortune/shared/sub-modal.ub2.js": "ka20-e2f52c6802520938",
  "/play/talk/shared/sub-modal.ub2.js": "ka20-f4da9daa3d88db3c",
  "/assets/wave15/js/kp-sub-spotlight.js": "ka20-53c57194c0960b24",
  "/assets/js/monetize-config.js": "ka20-8a904f14d7d636f9",
  "/assets/js/monetize.js": "ka20-c81a4ec898ab8250",
  "/assets/house-line.css": "ka20-2360441fd424fa3f",
  "/assets/house-line.js": "ka20-32fcfc070f954fb6",
  "/play/fortune/shared/consult-i18n/ko.js": "ka20-e4ff70d17aeca24d",
  "/play/fortune/shared/consult-i18n/en.js": "ka20-744a949ad95638d3",
  "/play/fortune/shared/consult-i18n/ja.js": "ka20-5dc5764472fce436",
  "/play/fortune/shared/consult-i18n/zh.js": "ka20-12610e6054c7be6a",
  "/play/fortune/shared/consult-i18n/de.js": "ka20-c2f88893acc26274",
  "/play/fortune/shared/consult-i18n/fr.js": "ka20-0d2a3af96129db80",
  "/play/fortune/shared/consult-i18n/es.js": "ka20-78c59bd1413bbb63",
  "/play/fortune/shared/consult.js": "ka20-1f4ae830169e5b22",
  "/store/assets/js/app.js": "ka20-570ca86b73de259f",
  "/store/assets/js/member.fn1.js": "ka20-204e033ea93df052",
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
      const legacy = (!!rev && !rev.startsWith('ka20-')) || /(?:pet-event-bubble|pet-snacks|sub-modal[.]ub[12]|consult|member[.]fn1|master-frame[.]mf5|core[.]t5)[.]js$/.test(info.path) || false;
      const response = await fetch(request, {cache:fast && !legacy?'default':'no-cache'});
      if (response.status >= 500) return fallback(request,info,response);
      write = remember(request,response,info);
      return response;
    } catch (_) { return fallback(request,info); }
  })();
  event.waitUntil(result.then(() => write).catch(() => {}));
  event.respondWith(result);
});
