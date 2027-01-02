/* ============================================================================
   korenart.kr — [♡ 보관함에 담기 / ♥ 보관함 담김] 토글 (2026-12-24 unified-4tab-vault-patch)
   · 책/웹툰 상세(PDP) · 웹 리더(/read/…) · 게임 허브 상세 → 통합 4탭 `내 보관함`(/store/vault/) 1·2탭
   · 누르면 이 기기(localStorage kn_vault_items_v1_<lang>)에 즉시 저장.
     이메일 로그인 상태면 D1(/api/vault/items)에도 동기화(엔드포인트 없으면 조용히 로컬만).
   · 로그인 안 한 분에게는 저장 후 "다른 기기에서도 유지돼요" 한 줄 안내만 조용히 보여 준다.
   · 7개국 단일언어(현지어만) · 390px 모바일 우선 · Rule #34 가운데 정렬
   ============================================================================ */
(function (g) {
  'use strict';
  if (g.__KN_VAULT_SAVE__) return;
  g.__KN_VAULT_SAVE__ = true;

  var doc = document;
  var LANGS = ['ko', 'en', 'ja', 'zh', 'de', 'fr', 'es'];
  var K_TOKEN = 'korenart_member_token_v1';
  var K_PREFIX = 'kn_vault_items_v1_';
  var API = String(g.KORENART_REVIEWS_API_BASE || 'https://korenart-reviews-api.korenart2030.workers.dev/api').replace(/\/+$/, '');
  var ORIGIN = 'https://korenart.kr';
  var STYLE_ID = 'kn-vault-save-css';

  var S = {
    ko: { add: '찜하기', saved: '찜함', guide: '찜하기를 누르시면 내 보관함에서 언제든지 열람하실 수 있습니다.', login: '이 기기에 저장됐어요 · 이메일로 로그인하면 다른 기기에서도 보관함이 유지돼요', loginBtn: '이메일로 로그인 →', fail: '저장하지 못했어요. 잠시 후 다시 시도해 주세요.' },
    en: { add: 'Add to Wishlist', saved: 'In Wishlist', guide: 'Tap Add to Wishlist — you can open it anytime in My Vault.', login: 'Saved on this device · sign in with email to keep it on your other devices too', loginBtn: 'Sign in with email →', fail: 'Could not save. Please try again shortly.' },
    ja: { add: 'お気に入り', saved: 'お気に入り済み', guide: 'お気に入りを押すと、マイ保管庫からいつでも閲覧できます。', login: 'この端末に保存しました · メールでログインすると他の端末でも保管庫が保たれます', loginBtn: 'メールでログイン →', fail: '保存できませんでした。しばらくしてから再度お試しください。' },
    zh: { add: '收藏', saved: '已收藏', guide: '按下收藏後，可隨時在「我的保管庫」中閱覽。', login: '已儲存在此裝置 · 用電子郵件登入後，其他裝置也能保有您的保管庫', loginBtn: '用電子郵件登入 →', fail: '無法儲存，請稍後再試。' },
    de: { add: 'Merken', saved: 'Gemerkt', guide: 'Wenn du auf „Merken“ tippst, kannst du es jederzeit in deinem Tresor öffnen.', login: 'Auf diesem Gerät gespeichert · mit E-Mail anmelden, damit der Tresor auf allen Geräten bleibt', loginBtn: 'Mit E-Mail anmelden →', fail: 'Speichern fehlgeschlagen. Bitte gleich noch einmal versuchen.' },
    fr: { add: 'Favoris', saved: 'Dans les favoris', guide: 'Appuie sur « Favoris » pour le retrouver à tout moment dans ton coffre.', login: 'Enregistré sur cet appareil · connectez-vous par e-mail pour garder votre coffre sur tous vos appareils', loginBtn: 'Se connecter par e-mail →', fail: 'Enregistrement impossible. Réessayez dans un instant.' },
    es: { add: 'Favorito', saved: 'En favoritos', guide: 'Pulsa «Favorito» y podrás leerlo cuando quieras en tu baúl.', login: 'Guardado en este dispositivo · inicie sesión con su correo para conservar su baúl en todos sus dispositivos', loginBtn: 'Iniciar sesión con correo →', fail: 'No se pudo guardar. Inténtelo en un momento.' }
  };

  function detectLang() {
    try {
      var m = String(location.pathname || '').match(/\/(ko|en|ja|zh|de|fr|es)(?:\/|\.|$)/);
      if (m) return m[1];
      var hl = String((doc.documentElement && doc.documentElement.getAttribute('lang')) || '').toLowerCase();
      if (hl.indexOf('zh') === 0) return 'zh';
      hl = hl.slice(0, 2);
      if (LANGS.indexOf(hl) >= 0) return hl;
    } catch (e) {}
    return 'ko';
  }
  var LANG = detectLang();
  var D = S[LANG] || S.ko;

  function clean(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }
  function token() { try { return localStorage.getItem(K_TOKEN) || ''; } catch (e) { return ''; } }
  function absPath(u) {
    try {
      var x = new URL(u, location.href);
      if (x.origin !== location.origin && x.hostname !== 'korenart.kr' && x.hostname !== 'www.korenart.kr') return '';
      return ORIGIN + x.pathname + x.search;
    } catch (e) { return ''; }
  }
  function safeSlug(s) { return /^[a-z0-9_-]{1,120}$/i.test(String(s || '')) ? String(s) : ''; }
  function normItem(it) {
    if (!it || typeof it !== 'object' || !safeSlug(it.slug)) return null;
    var kind = String(it.kind || 'book').toLowerCase();
    if (['book', 'webtoon', 'game'].indexOf(kind) < 0) kind = 'book';
    var lang = String(it.lang || LANG).toLowerCase().slice(0, 2);
    if (LANGS.indexOf(lang) < 0) lang = LANG;
    return {
      id: Number(it.id) || 0, kind: kind, slug: String(it.slug), lang: lang,
      title: String(it.title || '').slice(0, 200),
      href: String(it.href || '').slice(0, 300),
      read: String(it.read || '').slice(0, 300),
      play: String(it.play || '').slice(0, 300),
      cover: String(it.cover || '').slice(0, 300),
      ico: String(it.ico || (kind === 'game' ? '🎮' : '')).slice(0, 8),
      created_at: String(it.created_at || '')
    };
  }
  function itemKey(it) { return it.kind + ':' + it.lang + ':' + it.slug; }
  function readLang(l) {
    var out = [];
    try {
      var o = JSON.parse(localStorage.getItem(K_PREFIX + l) || '[]');
      if (Array.isArray(o)) for (var i = 0; i < o.length; i++) { var n = normItem(o[i]); if (n) out.push(n); }
    } catch (e) {}
    return out;
  }
  function writeLang(l, arr) { try { localStorage.setItem(K_PREFIX + l, JSON.stringify(arr || [])); } catch (e) {} }
  function findItem(key) {
    var all = [];
    for (var i = 0; i < LANGS.length; i++) all = all.concat(readLang(LANGS[i]));
    for (var j = 0; j < all.length; j++) if (itemKey(all[j]) === key) return all[j];
    return null;
  }
  function saveItem(it) {
    var arr = readLang(it.lang);
    for (var i = 0; i < arr.length; i++) {
      if (itemKey(arr[i]) === itemKey(it)) {
        arr[i] = Object.assign({}, arr[i], it, { created_at: arr[i].created_at || it.created_at });
        writeLang(it.lang, arr);
        return arr[i];
      }
    }
    arr.unshift(it);
    writeLang(it.lang, arr);
    return it;
  }
  function removeItem(it) {
    var arr = readLang(it.lang), out = [];
    for (var i = 0; i < arr.length; i++) if (itemKey(arr[i]) !== itemKey(it)) out.push(arr[i]);
    writeLang(it.lang, out);
  }
  function apiSync(it, del) {
    var tok = token(); if (!tok) return;
    try {
      fetch(API + '/vault/items', {
        method: del ? 'DELETE' : 'POST', cache: 'no-store',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'Authorization': 'Bearer ' + tok },
        body: JSON.stringify({ token: tok, kind: it.kind, slug: it.slug, lang: it.lang, title: it.title, href: it.href, read: it.read, play: it.play, cover: it.cover, ico: it.ico })
      }).then(function (r) { return r.json().catch(function () { return null; }); }).then(function (j) {
        if (j && j.ok && j.item && j.item.id) {
          it.id = j.item.id;
          saveItem(it);
        }
      }).catch(function () {});
    } catch (e) {}
  }

  function ensureCss() {
    if (doc.getElementById(STYLE_ID)) return;
    try {
      var st = doc.createElement('style');
      st.id = STYLE_ID;
      st.textContent = [
        '.vs-wrap{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;margin:10px auto;max-width:560px;text-align:center;box-sizing:border-box}',
        '.vs-bar{padding:8px 12px}',
        '.vs-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:48px;padding:10px 22px;border-radius:999px;border:2px solid #1E4FBF;background:#1E4FBF;color:#FFFFFF;font:inherit;font-size:16px;font-weight:900;cursor:pointer;line-height:1.25;-webkit-tap-highlight-color:transparent;box-shadow:0 3px 10px rgba(30,79,191,.25)}',
        '.vs-btn:hover{background:#163D96}',
        '.vs-btn:focus-visible{outline:3px solid #1E4FBF;outline-offset:2px}',
        '.vs-btn[aria-pressed="true"]{background:#FFFFFF;color:#1E4FBF;font-weight:900}',
        '.vs-btn__ic{font-size:18px;line-height:1}',
        '.vs-btn:active{transform:translateY(1px)}',
        '.vs-guide{display:block;margin:0;font-size:12.5px;line-height:1.5;font-weight:700;color:#334155;word-break:keep-all;overflow-wrap:anywhere}',
        '.vs-note{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px;margin:0;font-size:12px;line-height:1.5;font-weight:700;color:#3B4A63;word-break:keep-all;overflow-wrap:anywhere}',
        '.vs-note a{color:#10368B;font-weight:900;text-decoration:underline;white-space:nowrap}',
        '@media (max-width:480px){.vs-btn{font-size:15px;min-height:46px;padding:9px 18px}.vs-guide{font-size:12px}.vs-note{font-size:11.5px}}'
      ].join('\n');
      (doc.head || doc.documentElement).appendChild(st);
    } catch (e) {}
  }

  function makeButton(item) {
    ensureCss();
    var wrap = doc.createElement('div');
    wrap.className = 'vs-wrap';
    wrap.setAttribute('data-vs-wrap', '1');
    var btn = doc.createElement('button');
    btn.type = 'button';
    btn.className = 'vs-btn';
    btn.setAttribute('data-vs-toggle', itemKey(item));
    wrap.appendChild(btn);
    var guide = doc.createElement('p');
    guide.className = 'vs-guide';
    guide.textContent = D.guide;
    wrap.appendChild(guide);
    var note = doc.createElement('p');
    note.className = 'vs-note';
    note.hidden = true;
    wrap.appendChild(note);

    function paint() {
      var saved = !!findItem(itemKey(item));
      btn.setAttribute('aria-pressed', saved ? 'true' : 'false');
      btn.innerHTML = '<span class="vs-btn__ic" aria-hidden="true">' + (saved ? '♥' : '♡') + '</span><span>' + (saved ? D.saved : D.add) + '</span>';
      btn.setAttribute('title', saved ? D.saved : D.add);
      return saved;
    }
    btn.addEventListener('click', function () {
      var saved = !!findItem(itemKey(item));
      if (saved) {
        var cur = findItem(itemKey(item));
        removeItem(cur);
        paint();
        note.hidden = true;
        apiSync(cur, true);
      } else {
        item.created_at = new Date().toISOString();
        var out = saveItem(item);
        paint();
        apiSync(out, false);
        if (!token()) {
          note.hidden = false;
          note.innerHTML = '<span>✓ ' + esc(D.login) + '</span><a href="/store/member/' + (LANG === 'ko' ? '' : LANG + '/') + '">' + esc(D.loginBtn) + '</a>';
        } else {
          note.hidden = true;
        }
      }
    });
    paint();
    return wrap;
  }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function insertAfter(anchor, node) {
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(node, anchor.nextSibling);
  }

  /* ---------- 책/웹툰 상세(PDP) ---------- */
  function pdpItem(m) {
    var lang = m[1].toLowerCase(), slug = safeSlug(m[2]);
    if (!slug) return null;
    var h1 = doc.querySelector('.pdone__body h1') || doc.querySelector('h1');
    var title = clean(h1 ? h1.textContent : (doc.title || '')).slice(0, 200);
    var cat = clean((doc.querySelector('.pd__cat') || {}).textContent || '');
    var isComic = /웹툰|webtoon|comic|マンガ|漫画|漫畫|bande dessinée|bd|webcómic|cómic/i.test(cat + ' ' + title);
    var img = doc.querySelector('.pdone__media img') || doc.querySelector('img');
    var cover = img ? absPath(img.getAttribute('src') || '') : '';
    var readA = doc.querySelector('a.pdp-hero__btn--preview[href], a[href*="/read/"]');
    var read = '';
    if (readA) {
      var rh = readA.getAttribute('href') || '';
      var rm = rh.match(/\/read\/([a-z0-9_-]+)\//i);
      if (rm) read = ORIGIN + '/read/' + rm[1] + '/';
    }
    return {
      kind: isComic ? 'webtoon' : 'book', slug: slug, lang: lang, title: title,
      href: ORIGIN + '/store/p/' + lang + '/' + slug + '.html',
      read: read, play: '', cover: cover, ico: '', created_at: ''
    };
  }
  function mountPdp(m) {
    if (doc.querySelector('[data-vs-wrap]')) return;
    var item = pdpItem(m); if (!item) return;
    var wrap = makeButton(item);
    var anchor = doc.querySelector('.pd__price');
    if (anchor && anchor.parentNode) { insertAfter(anchor, wrap); return; }
    var h1 = doc.querySelector('.pdone__body h1');
    if (h1 && h1.parentNode) { insertAfter(h1, wrap); return; }
  }

  /* ---------- 웹 리더(/read/…) ---------- */
  function readerItem(slug) {
    slug = safeSlug(slug); if (!slug) return null;
    var head = doc.querySelector('.coverp h1') || doc.querySelector('h1');
    var title = clean(head ? head.textContent : '').slice(0, 200);
    if (!title) {
      var og = doc.querySelector('meta[property="og:title"]');
      title = clean(og ? og.getAttribute('content') : (doc.title || '')).slice(0, 200);
    }
    var cv = doc.querySelector('img.cv');
    var cover = cv ? absPath(cv.getAttribute('src') || '') : '';
    if (!cover) {
      var ogi = doc.querySelector('meta[property="og:image"]');
      if (ogi) cover = absPath(ogi.getAttribute('content') || '');
    }
    var pdp = '';
    var a = doc.querySelector('a[href*="/store/p/"]');
    if (a) {
      var u = absPath(a.getAttribute('href') || '');
      if (u) pdp = u;
    }
    var isGuide = /guide/i.test(slug);
    var isComic = !isGuide && (/comic|webtoon|manhwa|manga/i.test(slug) || /웹툰|webtoon|ウェブトゥーン|條漫|bande dessinée|webcómic|cómic/i.test(title));
    var kind = isGuide ? 'game' : (isComic ? 'webtoon' : 'book');
    return {
      kind: kind, slug: slug, lang: LANG, title: title,
      href: pdp,
      read: ORIGIN + '/read/' + slug + '/',
      play: isGuide ? (ORIGIN + '/play/' + LANG + '/') : '',
      cover: cover, ico: isGuide ? '🎮' : '', created_at: ''
    };
  }
  function mountReader(slug) {
    if (doc.querySelector('[data-vs-wrap]')) return;
    var item = readerItem(slug); if (!item) return;
    var wrap = makeButton(item);
    wrap.className = 'vs-wrap vs-bar';
    var main = doc.querySelector('main');
    if (main && main.parentNode) main.parentNode.insertBefore(wrap, main);
    else if (doc.body) doc.body.insertBefore(wrap, doc.body.firstChild);
  }

  /* ---------- 게임 허브 상세 ---------- */
  function mountGameDetail(gid) {
    gid = safeSlug(gid); if (!gid) return;
    var titleEl = doc.getElementById('gd-title');
    var body = doc.getElementById('gd-body');
    if (!body) return;
    var title = clean(titleEl ? titleEl.textContent : '');
    if (!title) return;
    var old = body.querySelector('[data-vs-wrap]');
    if (old) old.parentNode.removeChild(old);
    var icoEl = body.querySelector('.gd-hero__ico');
    var ico = icoEl ? clean(icoEl.textContent).slice(0, 4) : '🎮';
    if (!ico) ico = '🎮';
    var item = {
      kind: 'game', slug: gid, lang: LANG, title: title.slice(0, 200),
      href: ORIGIN + '/play/' + LANG + '/#g=' + gid,
      read: '', play: ORIGIN + '/play/' + LANG + '/#g=' + gid,
      cover: '', ico: ico, created_at: ''
    };
    var wrap = makeButton(item);
    wrap.className = 'vs-wrap vs-bar';
    body.insertBefore(wrap, body.firstChild);
  }
  function hookGameHub() {
    if (!doc.getElementById('hub-games-grid')) return;
    function wrapOpen() {
      if (!g.KP || typeof g.KP.openDetail !== 'function' || g.KP.__vsWrapped) return false;
      var orig = g.KP.openDetail;
      g.KP.openDetail = function (id) {
        var r = orig.apply(this, arguments);
        try { setTimeout(function () { mountGameDetail(id); }, 60); } catch (e) {}
        return r;
      };
      g.KP.__vsWrapped = true;
      return true;
    }
    if (!wrapOpen()) {
      var tries = 0;
      var t = setInterval(function () { tries++; if (wrapOpen() || tries > 40) clearInterval(t); }, 150);
    }
    /* #g=<id> 딥링크 — 보관함 [바로 실행] → 게임 상세 바로 열기 */
    try {
      var mh = String(location.hash || '').match(/^#g=([a-z0-9_-]+)/i);
      if (mh) setTimeout(function () {
        try { if (g.KP && typeof g.KP.openDetail === 'function') g.KP.openDetail(mh[1]); } catch (e) {}
      }, 250);
    } catch (e) {}
  }

  function boot() {
    var p = String(location.pathname || '');
    var mPdp = p.match(/\/store\/p\/(ko|en|ja|zh|de|fr|es)\/([a-z0-9_-]+)\.html$/i);
    var mRead = p.match(/^\/read\/([a-z0-9_-]+)\/(?:index\.html)?$/i);
    if (mPdp) { mountPdp(mPdp); return; }
    if (mRead) { mountReader(mRead[1]); return; }
    hookGameHub();
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot);
  else boot();
  try { setTimeout(boot, 500); setTimeout(boot, 1500); } catch (e) {}

  g.KorenartVaultSave = { mountGameDetail: mountGameDetail, lang: LANG };
})(window);
