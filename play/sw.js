const GAME = true;
const PREFIX = 'gameok-pwa-';
const CACHE = 'gameok-pwa-v23-20261226p18';
const CORE = [
  '/pet/shared/pet-event-bubble.css?v=20261226r13',
  '/pet/shared/pet-event-bubble.js?v=20261226s16',
  '/pet/shared/pet-snacks.js?v=20261226s16',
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
  './tarot/shared/tarot.css',
  './tarot/shared/sub-modal.css',
  './tarot/shared/meta.js',
  './tarot/shared/cards.js',
  './tarot/shared/config.js',
  './tarot/shared/partners.js',
  './tarot/shared/app.js',
  './tarot/shared/sub-modal.ub2.js',
  './de/manifest.webmanifest',
  './fr/manifest.webmanifest',
  './es/manifest.webmanifest',
  './privacy.html',
  './account-deletion.html',
  '/play/shared/adfree.js?v=20261225w6',
  '/play/shared/ticket-loop.js?v=20261226r13',
  '/play/shared/play.css?v=20261226g14',
  '/play/shared/master-frame.css?v=20261226r13',
  '/play/shared/master-frame.mf5.js?v=20261226s16',
  './__app-start-sync.html',
  '/play/shared/lang.js?v=20261223u8',
  '/play/shared/appmode.js?v=20261223u1',
  '/play/shared/exit-guard.js?v=20261225w6',
  '/play/shared/core.t5.js?v=20261226p18',
  '/play/shared/art.js?v=20261223u1',
  '/play/shared/art_real.js?v=20261223u1',
  '/play/shared/sfx.js?v=20261223u1',
  '/play/shared/voice.js?v=20261223u1',
  '/play/shared/share.js?v=20261223u1',
  '/play/shared/daily.js?v=20261223u1',
  '/play/shared/sub-modal.css?v=20261224v3',
  '/play/shared/sub-modal.ub2.js?v=20261225w6',
  './shared/kptabs.js',
  '/play/shared/real_textures.css?v=20261223u1',
  '/play/shared/real_boards.js?v=20261226g14',
  './shared/textures/wood_go.webp',
  './shared/textures/wood_chess_light.webp',
  './shared/textures/wood_chess_dark.webp',
  './shared/textures/felt_green.webp',
  './shared/textures/wood_table.webp',
  './shared/textures/paper_grid.webp',
  '/play/shared/hwatuart.js?v=20261223u1',
  '/play/shared/hwatuart_real.js?v=20261223u1',
  '/play/shared/hwatu.js?v=20261226g14',
  '/play/shared/hanafuda.js?v=20261225w7',
  '/play/shared/solitaire.js?v=20261226g14',
  '/play/shared/twmahjong.t5.js?v=20261225w7',
  '/play/shared/gomoku.t5.js?v=20261225w7',
  '/play/shared/go.t5.js?v=20261225w7',
  '/play/shared/janggi.t5.js?v=20261225w7',
  '/play/shared/chess.t5.js?v=20261225w7',
  '/play/shared/checkers.js?v=20261226g14',
  '/play/shared/shogi.t5.js?v=20261225w7',
  '/play/shared/xiangqi.t5.js?v=20261225w7',
  '/play/shared/mahjong.js?v=20261223u1',
  '/play/shared/crossword.js?v=20261223u1',
  '/play/shared/sudoku.js?v=20261223u1',
  '/play/shared/wordle.js?v=20261223u1',
  '/play/shared/quiz.js?v=20261223u1',
  '/play/shared/reviews.mf3.js?v=20261224rv1',
  '/play/shared/pwa.js?v=20261225w7',
  '/play/shared/nyang.js?v=20261225w7',
  '/play/shared/duel.js?v=20261225w7',
  '/play/shared/yutnori.t5.js?v=20261226y17',
  '/play/shared/v6util.js?v=20261223u1',
  '/play/shared/yacht.js?v=20261225w7',
  '/play/shared/g2048.js?v=20261223u1',
  '/play/shared/minesweeper.js?v=20261223ux1',
  '/play/shared/bulls.js?v=20261223u1',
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
  '/assets/css/kp-classic-theme.css?v=20261226r13',
  '/pet/shared/pet-mini-widget.css?v=20261224w12',
  '/pet/shared/pet-host.css?v=20261224w12',
  '/assets/css/kp-clean-white-skin.css?v=20261225w6',
  '/assets/js/back-to-top.js?v=20261224bt2',
  '/assets/js/community-pill.js?v=20261225w8',
  '/pet/shared/pet-live-adapter.js?v=20261225w7',
  '/pet/shared/pet-core.js?v=20261225w7',
  '/pet/shared/pet-mini-widget.js?v=20261224w10',
  '/pet/shared/pet-host.js?v=20261224w10',
  '/pet/shared/pet-house-floating.css?v=20261225w7',
  '/pet/shared/pet-house-floating.js?v=20261226s16'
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
