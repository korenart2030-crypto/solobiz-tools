/* KORENART PRESS — 「내가 자주 찾는 것」 1줄 바로가기 · 웹스토어 7개국 전용 (2026-12-23 d1)
   · 완전 익명 · 이 브라우저의 localStorage 에만 기록한다. 외부 전송 · 쿠키 · 추적 픽셀 0.
   · 2026-12-23 #63582 — 저장소를 GAMEOK/Fortune 과 하나로 통일:
       공용 키 kn_recent_favs_v2_<lang> 하나에 p:(책·웹툰) · g:(게임) · f:(사주·운세 도구) 를 함께 보관한다.
       예전 Store 전용 키 kn_my_shortcuts_v2_<lang> 의 기록은 첫 로드 때 1회 합친다(더 많이 본 횟수 c · 최신 t 유지, 항목 유실 0).
   · 화면(Store = 책·웹툰 탭)에는 이 탭의 것만 — p:<현재 언어>:<slug> 책·웹툰만 — 보여 준다.
     게임(g:) · 사주 도구(f:) 는 섞지 않는다. 클릭 많은 순(c 내림차순, 같으면 최신 t).
   · 표시: 2회 이상 방문(재방문)한 분에게만, 상단 3탭 바로 아래에 1줄 · 최대 4개.
     이 탭에 보여 줄 항목이 없으면 바를 조용히 숨긴다(hidden).
   · 대분류(s:) 바로가기는 저장·표시하지 않는다.
   · 기존 3탭 · 추천 · 분류(catnav) · 찜 목록은 건드리지 않는다. CSS 파일도 편집하지 않는다
     (스타일은 이 파일이 <style> 로 1회 주입). */
(function () {
  'use strict';
  if (window.__KN_MY_SHORTCUTS__) return;
  window.__KN_MY_SHORTCUTS__ = true;

  var KEY = '';
  var LEGACY_KEY = '';
  var SESS_KEY = 'kn_my_shortcuts_sess_v2';
  var MAX = 3; // Content cards only. Navigation stays in the heading.
  var MIN_VISITS = 2;     /* 2회 이상 방문(재방문)한 분에게만 */
  var MAX_ITEMS = 80;     /* 기억해 두는 항목 상한 */
  var MAX_TITLE = 120;
  var MOUNT_ID = 'my-shortcuts';
  var STYLE_ID = 'my-shortcuts-css';
  /* unified-4tab-vault-patch-2026-12-24 — 책·웹툰 탭 고정 끝 칩 「🗂️ 내 보관함」 (흰 바탕 + 2px #10368B 테두리 + 굵은 #10368B 글씨, korenart.kr 단일 오리진) */
  var VAULT_LABEL = { ko: '내 보관함', en: 'My Library', ja: 'マイ保管庫', zh: '我的收藏庫', de: 'Meine Sammlung', fr: 'Ma bibliothèque', es: 'Mi biblioteca' };
  function vaultHref() { return 'https://korenart.kr/store/vault/' + (LANG === 'ko' ? '' : LANG + '/'); }
  var LANGS = ['ko', 'en', 'ja', 'zh', 'de', 'fr', 'es'];

  /* ---------- 언어 ---------- */
  function normLang(v) {
    v = String(v || '').toLowerCase().replace('_', '-');
    if (/^ko|^kr/.test(v)) return 'ko';
    if (/^ja|^jp/.test(v)) return 'ja';
    if (/^zh|^tw|^hk/.test(v)) return 'zh';
    if (/^en/.test(v)) return 'en';
    if (/^de/.test(v)) return 'de';
    if (/^fr/.test(v)) return 'fr';
    if (/^es/.test(v)) return 'es';
    return '';
  }
  function detectLang() {
    try {
      var m0 = String(location.pathname || '').match(/\/store\/(ko|en|ja|zh|de|fr|es)(?:\/|$)/);
      if (m0) return m0[1];
      var d = document.documentElement || {};
      var l = normLang((d.getAttribute && (d.getAttribute('data-lang') || d.getAttribute('lang'))) || '');
      if (l) return l;
    } catch (e) {}
    return 'en';
  }
  var LANG = detectLang();
  KEY = 'kn_recent_favs_v2_' + LANG;
  LEGACY_KEY = 'kn_my_shortcuts_v2_' + LANG;

  /* ---------- 현지어 문구 ---------- */
  var TITLE = {
    ko: '☆ 내가 자주 찾는 것',
    en: '☆ Recently Viewed',
    ja: '☆ よく見るもの',
    zh: '☆ 我常看的',
    de: '☆ Häufig besucht',
    fr: '☆ Consultés récemment',
    es: '☆ Visitados recientemente'
  };

  /* 2026-12-24 v3 (#66878) — 즐겨찾기가 없어도 늘 보여 주는 따뜻한 1줄 안내 */
  var EMPTY = {
    ko: '아직 담은 책이 없어요',
    en: 'Nothing saved yet',
    ja: 'まだ保存した本はありません',
    zh: '還沒有收藏的書',
    de: 'Noch nichts gespeichert',
    fr: 'Rien d’enregistré',
    es: 'Aún no hay nada guardado'
  };

  /* ---------- 저장소 (공용 키 · p: 책·웹툰) ---------- */
  function blank() { return { v: 3, lang: LANG, visits: 0, items: {} }; }
  function isPKey(k) { return String(k || '').indexOf('p:') === 0; }
  function normP(k, e) {
    var pp = String(k).split(':');
    if (pp[1] && pp[1] !== LANG) return null;
    var c = Math.max(0, Math.floor(Number(e && e.c) || 0));
    if (!c) return null;
    if (e && e.lang && e.lang !== LANG) return null;
    return {
      c: c, t: Number(e && e.t) || 0,
      title: typeof e.title === 'string' ? e.title.slice(0, MAX_TITLE) : (typeof e.n === 'string' ? e.n.slice(0, MAX_TITLE) : ''),
      cover: typeof e.cover === 'string' ? e.cover.slice(0, 240) : '',
      href: typeof e.href === 'string' ? e.href.slice(0, 240) : '',
      kind: (e && e.kind === 'webtoon') ? 'webtoon' : ((e && e.kind === 'book') ? 'book' : ''),
      lang: LANG
    };
  }
  function normOther(k, e) {   /* g: · f: · q: — Play 쪽이 관리하는 항목, 그대로 보존 */
    var c = Math.max(0, Math.floor(Number(e && e.c) || 0));
    if (!c) return null;
    return {
      c: c, t: Number(e && e.t) || 0,
      n: typeof (e && e.n) === 'string' ? e.n.slice(0, 80) : '',
      i: typeof (e && e.i) === 'string' ? e.i.slice(0, 8) : '',
      lang: typeof (e && e.lang) === 'string' ? e.lang.slice(0, 8) : ''
    };
  }
  function absorb(out, e) {
    if (!e || typeof e !== 'object') return;
    if (!out.items[e.id]) { out.items[e.id] = e; return; }
    var t = out.items[e.id];
    /* 1회 합치기 — 더 많이 본 횟수 · 더 최신 시각 유지, 항목은 절대 버리지 않는다 */
    t.c = Math.max(t.c || 0, e.c || 0);
    t.t = Math.max(t.t || 0, e.t || 0);
    for (var f in e) {
      if (f === 'c' || f === 't') continue;
      if ((t[f] === undefined || t[f] === '' || t[f] === null) && e[f] !== undefined) t[f] = e[f];
    }
  }
  var ALLOWED_F = ['summary', 'detail', 'consult', 'today', 'tarot', 'compat', 'community'];
  function load() {
    var out = blank();
    var purged = 0;
    var o = null;
    try { o = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
    if (o && typeof o === 'object') {
      out.visits = Math.max(0, Math.floor(Number(o.visits) || 0));
      var src = (o.items && typeof o.items === 'object') ? o.items : {};
      var ks = Object.keys(src);
      for (var i = 0; i < ks.length; i++) {
        var k = String(ks[i] || ''), e = src[k];
        if (!e || typeof e !== 'object') continue;
        if (k.indexOf('s:') === 0) continue;       /* 대분류 제외 */
        var v = null;
        if (isPKey(k)) v = normP(k, e);
        else if (k.indexOf('f:') === 0) {
          /* #67772 — 자주 찾는 것은 세부 기능 7개만: 포괄 라벨 f:saju 는 저장소에서도 제거 */
          if (ALLOWED_F.indexOf(k.slice(2)) < 0) { purged++; continue; }
          v = normOther(k, e);
        }
        else if (k.indexOf('g:') === 0 || k.indexOf('q:') === 0) v = normOther(k, e);
        if (v) out.items[k] = v;
      }
      if (o.msMerged) out.msMerged = 1;
    }
    if (purged) { try { localStorage.setItem(KEY, JSON.stringify(out)); } catch (eP) {} }
    /* 예전 Store 전용 키(kn_my_shortcuts_v2_<lang>) → 공용 키로 1회 합치기 */
    if (!out.msMerged) {
      try {
        var old2 = JSON.parse(localStorage.getItem(LEGACY_KEY) || 'null');
        if (old2 && old2.items && typeof old2.items === 'object') {
          var ks2 = Object.keys(old2.items);
          for (var j = 0; j < ks2.length; j++) {
            var k2 = String(ks2[j] || ''), e2 = old2.items[k2];
            if (!e2 || typeof e2 !== 'object' || !isPKey(k2)) continue;
            var v2 = normP(k2, e2);
            if (v2) absorb(out, { id: k2, c: v2.c, t: v2.t, title: v2.title, cover: v2.cover, href: v2.href, kind: v2.kind, lang: LANG });
          }
          out.visits = Math.max(out.visits, Math.max(0, Math.floor(Number(old2.visits) || 0)));
          out.msMerged = 1;
          try { localStorage.setItem(KEY, JSON.stringify(out)); } catch (eS) {}
        }
      } catch (e2) {}
    }
    /* 옛 v1(언어 섞임) 기록 중 이 언어 책만 1회 이전 */
    if (!Object.keys(out.items).length && !out.visits) {
      try {
        var old1 = JSON.parse(localStorage.getItem('kn_my_shortcuts_v1') || 'null');
        if (old1 && old1.items && typeof old1.items === 'object') {
          var ks1 = Object.keys(old1.items);
          var added1 = false;
          for (var m = 0; m < ks1.length; m++) {
            var k1 = String(ks1[m] || ''), e1 = old1.items[k1];
            if (!e1 || typeof e1 !== 'object' || !isPKey(k1)) continue;
            var p1 = k1.split(':');
            if (p1[1] !== LANG) continue;
            var v1 = normP(k1, e1);
            if (v1) { absorb(out, { id: k1, c: v1.c, t: v1.t, title: v1.title, cover: v1.cover, href: v1.href, kind: v1.kind, lang: LANG }); added1 = true; }
          }
          if (added1) { out.visits = Math.max(out.visits, Math.max(0, Math.floor(Number(old1.visits) || 0))); }
        }
      } catch (e1) {}
    }
    return out;
  }
  var STATE = load();

  /* #67772 — 폰·PC·PWA 아이콘은 localStorage 가 서로 별개(기기·오리진별)라서, 이메일 로그인 상태면
     자주 찾는 것(kn_recent_favs_v2_<lang>)을 D1 계정과 GET/POST /api/favs 로 합쳐 모든 기기에서 같게 만든다. */
  var K_TOKEN = 'korenart_member_token_v1';
  var SYNC_API = 'https://korenart-reviews-api.korenart2030.workers.dev/api';
  var _syncTimer = 0, _syncing = false, _applyingSync = false;
  function syncToken() { try { return localStorage.getItem(K_TOKEN) || ''; } catch (e) { return ''; } }
  function mergeFavStates(local, remote) {
    var out = { visits: Math.max(Number(local && local.visits) || 0, Number(remote && remote.visits) || 0), items: {} };
    var ks = Object.keys((local && local.items) || {});
    for (var i = 0; i < ks.length; i++) { var e = local.items[ks[i]]; if (e) out.items[ks[i]] = JSON.parse(JSON.stringify(e)); }
    var rk = Object.keys((remote && remote.items) || {});
    for (var j = 0; j < rk.length; j++) {
      var k = rk[j], r = remote.items[k]; if (!r) continue;
      if (k.indexOf('f:') === 0 && ALLOWED_F.indexOf(k.slice(2)) < 0) continue;
      if (!out.items[k]) { out.items[k] = JSON.parse(JSON.stringify(r)); continue; }
      var t = out.items[k];
      t.c = Math.max(Number(t.c) || 0, Number(r.c) || 0);
      t.t = Math.max(Number(t.t) || 0, Number(r.t) || 0);
      for (var f in r) { if (f === 'c' || f === 't') continue; if ((t[f] === undefined || t[f] === '' || t[f] === null) && r[f] !== undefined) t[f] = r[f]; }
    }
    return out;
  }
  function favsSyncNow() {
    var tok = syncToken(); if (!tok || _syncing) return;
    _syncing = true;
    fetch(SYNC_API + '/favs?token=' + encodeURIComponent(tok) + '&lang=' + LANG, { cache: 'no-store', headers: { 'Accept': 'application/json', 'Authorization': 'Bearer ' + tok } })
      .then(function (r) { return r.json().catch(function () { return null; }); })
      .then(function (j) {
        if (j && j.ok && j.state && j.state.items) {
          _applyingSync = true;
          var merged = mergeFavStates(STATE, j.state);
          STATE.items = merged.items; STATE.visits = merged.visits;
          save();
          _applyingSync = false;
          try { render(); } catch (eR) {}
        }
        return fetch(SYNC_API + '/favs', { method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'Authorization': 'Bearer ' + tok }, body: JSON.stringify({ token: tok, lang: LANG, state: { visits: STATE.visits || 0, items: STATE.items } }) });
      })
      .catch(function () {})
      .then(function () { _syncing = false; });
  }
  function scheduleFavsSync() {
    if (_applyingSync) return;
    if (!syncToken()) return;
    try { clearTimeout(_syncTimer); } catch (e) {}
    _syncTimer = setTimeout(favsSyncNow, 1200);
  }

  function save() {
    try {
      var ks = Object.keys(STATE.items);
      if (ks.length > MAX_ITEMS) {
        ks.sort(function (a, b) { return (STATE.items[b].c - STATE.items[a].c) || (STATE.items[b].t - STATE.items[a].t); });
        var keep = {};
        for (var i = 0; i < MAX_ITEMS; i++) keep[ks[i]] = STATE.items[ks[i]];
        STATE.items = keep;
      }
      STATE.v = 3;
      STATE.lang = LANG;
      localStorage.setItem(KEY, JSON.stringify(STATE));
      try { scheduleFavsSync(); } catch (eS) {}
    } catch (e) {}
  }

  /* 재방문(방문 횟수) — 같은 탭 안에서의 새로고침·뒤로가기는 1회 방문으로 센다. */
  function countVisit() {
    try {
      if (sessionStorage.getItem(SESS_KEY) === '1') return;
      sessionStorage.setItem(SESS_KEY, '1');
    } catch (e) {}
    STATE.visits = Math.min(999999, (STATE.visits || 0) + 1);
    save();
  }

  /* ---------- 기록 ---------- */
  function bump(id, title, cover, href, kind, lang) {
    if (!id) return;
    var e = STATE.items[id] || (STATE.items[id] = { c: 0, t: 0, title: '', cover: '', href: '', kind: '', lang: '' });
    e.c = Math.min(9999, (Number(e.c) || 0) + 1);
    e.t = Date.now();
    if (title) e.title = String(title).slice(0, MAX_TITLE);
    if (cover) e.cover = String(cover).slice(0, 240);
    if (href) e.href = String(href).slice(0, 240);
    if (kind) e.kind = kind;
    if (lang) e.lang = lang;
    save();
  }
  function recordProduct(p) {
    if (!p || !p.id) return;
    bump(p.id, p.title, p.cover, p.href, p.kind, p.lang);
  }

  /* ---------- DOM 도우미 ---------- */
  function cleanText(v) { return String(v == null ? '' : v).replace(/\s+/g, ' ').trim(); }
  function up(el, test) {
    while (el && el.nodeType === 1) {
      if (test(el)) return el;
      el = el.parentNode;
    }
    return null;
  }
  function closest(el, sel) {
    try { if (el.closest) return el.closest(sel); } catch (e) {}
    return up(el, function (n) { try { return n.matches && n.matches(sel); } catch (e2) { return false; } });
  }
  function absPath(src) {
    if (!src) return '';
    try {
      var u = new URL(src, location.href);
      if (u.origin !== location.origin) return '';
      return u.pathname + u.search;
    } catch (e) { return ''; }
  }
  function validSlug(s) { return /^[a-z0-9_-]{1,80}$/i.test(String(s || '')); }
  function validLang(s) { return LANGS.indexOf(s) !== -1; }

  function isWebtoonCard(card) {
    try {
      if (!card || !card.getAttribute) return false;
      if (card.hasAttribute && card.hasAttribute('data-comic-genre')) return true;
      var tabs = String(card.getAttribute('data-tabs') || '');
      if (/(?:^|\s)comic(?:\s|$)/i.test(tabs)) return true;
      var cat = card.querySelector ? card.querySelector('.card__cat') : null;
      var ct = cat ? cleanText(cat.textContent) : '';
      if (/^(?:웹툰|webtoon|comics?|マンガ|漫画|漫畫|bande dessinée|bd|webcómics?|cómics?)/i.test(ct)) return true;
      if (/웹툰|webtoon|comic|マンガ|ウェブトゥーン|條漫|漫畫|漫画|bande dessinée|webcómic|cómic/i.test(ct)) return true;
    } catch (e) {}
    return false;
  }

  function productInfo(anchor) {
    try {
      var raw = anchor && anchor.getAttribute ? anchor.getAttribute('href') : '';
      if (!raw) return null;
      var u = new URL(raw, location.href);
      if (u.origin !== location.origin) return null;
      var m = u.pathname.match(/\/p\/(ko|en|ja|zh|de|fr|es)\/([a-z0-9_-]{1,80})\.html$/i);
      if (!m) return null;
      var lang = m[1].toLowerCase();
      var slug = m[2];
      if (!validLang(lang) || !validSlug(slug)) return null;
      if (lang !== LANG) return null;               /* 다른 언어 책은 기록하지 않는다 */
      var card = closest(anchor, '.card, .pcard, .ux-wt, article, li') || anchor;
      var tEl = card.querySelector ? card.querySelector('.card__title, .pcard__t, .ux-wt__t') : null;
      var title = cleanText(tEl ? tEl.textContent : '');
      if (!title) title = cleanText(anchor.textContent).replace(/[→›»]+$/, '').trim();
      if (!title) return null;
      var img = card.querySelector ? (card.querySelector('.card__media img, .pcard__img img, .ux-wt__media img') || card.querySelector('img')) : null;
      var cover = img ? absPath(img.getAttribute('src')) : '';
      var kind = isWebtoonCard(card) ? 'webtoon' : 'book';
      return {
        id: 'p:' + lang + ':' + slug,
        href: '/store/p/' + lang + '/' + slug + '.html',
        title: title.slice(0, MAX_TITLE),
        cover: cover,
        kind: kind,
        lang: lang
      };
    } catch (e) { return null; }
  }

  /* 모든 클릭을 캡처 단계에서 조용히 엿본다 (전파 막지 않음 · 다른 동작에 영향 0) */
  function onClickCapture(ev) {
    try {
      var t = ev.target;
      if (!t) return;
      if (t.nodeType !== 1) t = t.parentNode;
      if (!t || t.nodeType !== 1) return;
      if (up(t, function (n) { return n.id === MOUNT_ID; })) return; /* 우리 바로가기 칩은 자체 처리 */
      var anchor = up(t, function (n) { return n.tagName && n.tagName.toLowerCase() === 'a' && n.getAttribute && n.getAttribute('href'); });
      if (!anchor) return;
      var prod = productInfo(anchor);
      if (prod) { recordProduct(prod); }
    } catch (e) {}
  }

  /* ---------- 화면 ---------- */
  var CSS = [
    '.ms{max-width:1200px;margin:8px auto 0;padding:0 12px;box-sizing:border-box;font-family:inherit}',
    '.ms[hidden]{display:none!important}',
    '.ms *,.ms *::before,.ms *::after{box-sizing:border-box}',
    '.ms__box{background:#FFFFFF;border:1.5px solid #CBD5E1;border-left:5px solid #10368B;border-radius:14px;padding:8px 10px 10px;box-shadow:0 2px 8px rgba(15,23,42,.06)}',
    '.ms__head{display:flex;align-items:center;gap:6px;min-width:0;margin:0 2px 6px}',
    '.ms__title{font-size:clamp(14px,3.6vw,15.5px);font-weight:800;color:#10368B;letter-spacing:-.01em;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.ms__row{display:flex;flex-wrap:nowrap;gap:8px}',
    '.ms__row--solo{justify-content:center}',
    '.ms__row--solo .ms__chip{flex:0 1 calc((100% - 24px) / 4);max-width:calc((100% - 24px) / 4)!important}',
    '.ms__empty{margin:0;padding:10px 6px;text-align:center;font-size:clamp(12.5px,3.2vw,14px);font-weight:700;color:#334155;line-height:1.45;word-break:keep-all;overflow-wrap:anywhere}',
    '.ms__chip{flex:1 1 0;max-width:calc((100% - 24px) / 4);min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-height:56px;padding:6px 5px;margin:0;border:1.5px solid #C5D4EE;border-radius:12px;background:#F3F6FB;color:#10368B!important;text-decoration:none!important;font:inherit;font-weight:800;cursor:pointer;text-align:center;line-height:1.2;-webkit-tap-highlight-color:transparent;transition:background .12s,border-color .12s}',
    '.ms__chip:hover{background:#FFFFFF;border-color:#10368B}',
    '.ms__chip:active{transform:translateY(1px)}',
    '.ms__chip:focus-visible{outline:3px solid #10368B;outline-offset:2px}',
    '.ms__chip--vault{background:#FFFFFF!important;border:2px solid #10368B!important;color:#10368B!important;box-shadow:0 1px 0 rgba(16,54,139,.12)}',
    '.ms__chip--vault .ms__t{color:#10368B!important;font-weight:900}',
    '.ms__thumb{width:24px;height:32px;flex:0 0 auto;display:flex;align-items:center;justify-content:center;border-radius:4px;overflow:hidden;background:#FFFFFF;border:1px solid #CBD5E1}',
    '.ms__thumb img{width:100%;height:100%;object-fit:cover;display:block;border-radius:3px}',
    '.ms__ico{font-size:20px;line-height:1;flex:0 0 auto}',
    '.ms__t{font-size:clamp(11px,2.9vw,13px);font-weight:800;max-width:100%;line-height:1.22;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;text-align:center;word-break:keep-all;overflow-wrap:anywhere;color:#10368B}',
    '@media (min-width:720px){',
    '.ms{padding:0 16px;margin-top:10px}',
    '.ms__box{padding:9px 12px 11px}',
    '.ms__chip{flex-direction:row;gap:10px;min-height:58px;padding:8px 10px}',
    '.ms__thumb{width:28px;height:38px}',
    '.ms__t{text-align:left;font-size:13px}',
    '}',
    '@media (max-width:360px){.ms__row{gap:5px}.ms__chip{max-width:calc((100% - 15px) / 4);min-height:52px;padding:5px 3px;gap:2px}.ms__t{font-size:10.5px}.ms__thumb{width:20px;height:27px}.ms__row--solo .ms__chip{flex-basis:calc((100% - 15px) / 4);max-width:calc((100% - 15px) / 4)!important}}'
  ].join('\n');

  function ensureCss() {
    if (document.getElementById(STYLE_ID)) return;
    try {
      var st = document.createElement('style');
      st.id = STYLE_ID;
      st.textContent = CSS;
      (document.head || document.documentElement).appendChild(st);
    } catch (e) {}
  }

  function mountHost() {
    var old = document.getElementById(MOUNT_ID);
    if (old && old.parentNode) return old;
    try {
      var el = document.createElement('section');
      el.id = MOUNT_ID;
      el.className = 'ms';
      el.setAttribute('data-my-shortcuts', '1');
      el.hidden = true;
      var mpf = document.getElementById('mpf');
      if (mpf && mpf.parentNode) { mpf.parentNode.insertBefore(el, mpf.nextSibling); return el; }
      var main = document.querySelector('main');
      if (main && main.parentNode) { main.parentNode.insertBefore(el, main); return el; }
      if (document.body) document.body.insertBefore(el, document.body.firstChild);
      return el;
    } catch (e) { return null; }
  }

  function itemFromKey(id, own) {
    if (!isPKey(id)) return null;
    var parts = id.split(':');
    var lang = parts[1] || '', slug = parts[2] || '';
    if (lang !== LANG || !validLang(lang) || !validSlug(slug)) return null;
    var title = cleanText(own.title);
    if (!title) return null;
    return {
      id: id,
      kind: own.kind === 'webtoon' ? 'webtoon' : 'book',
      lang: lang,
      title: title,
      href: '/store/p/' + lang + '/' + slug + '.html',
      cover: own.cover || '',
      c: own.c,
      t: own.t || 0
    };
  }

  /* Store(책·웹툰 탭) — 이 탭의 것(p:)만. 클릭 많은 순, 같으면 최신 순. */
  function buildList() {
    var list = [];
    var ids = Object.keys(STATE.items);
    for (var i = 0; i < ids.length; i++) {
      var id = ids[i], own = STATE.items[id];
      if (!own || !(own.c > 0)) continue;
      var it = itemFromKey(id, own);
      if (!it) continue;
      list.push(it);
    }
    list.sort(function (a, b) { return (b.c - a.c) || (b.t - a.t); });
    return list.slice(0, MAX);
  }

  function makeChip(info) {
    var chip = document.createElement('a');
    chip.className = 'ms__chip';
    chip.setAttribute('href', info.href);
    chip.setAttribute('title', info.title);
    chip.setAttribute('data-ms-item', info.id);

    if (info.cover) {
      var th = document.createElement('span');
      th.className = 'ms__thumb';
      var img = document.createElement('img');
      img.setAttribute('alt', '');
      img.setAttribute('loading', 'lazy');
      img.setAttribute('decoding', 'async');
      img.src = info.cover;
      img.addEventListener('error', function () {
        try {
          var fb = document.createElement('span');
          fb.className = 'ms__ico';
          fb.setAttribute('aria-hidden', 'true');
          fb.textContent = info.kind === 'webtoon' ? '🎨' : '📖';
          if (th.parentNode) th.parentNode.replaceChild(fb, th);
        } catch (e) {}
      });
      th.appendChild(img);
      chip.appendChild(th);
    } else {
      var ic2 = document.createElement('span');
      ic2.className = 'ms__ico';
      ic2.setAttribute('aria-hidden', 'true');
      ic2.textContent = info.kind === 'webtoon' ? '🎨' : '📖';
      chip.appendChild(ic2);
    }

    var tt = document.createElement('span');
    tt.className = 'ms__t';
    tt.textContent = info.title;
    chip.appendChild(tt);

    chip.addEventListener('click', function () {
      try { bump(info.id, info.title, info.cover, info.href, info.kind, info.lang); } catch (e) {}
    });
    return chip;
  }

  function makeVaultChip() {
    var a = document.createElement('a');
    a.className = 'ms__chip ms__chip--vault';
    a.setAttribute('href', vaultHref());
    a.setAttribute('data-ms-vault', '1');
    a.setAttribute('title', VAULT_LABEL[LANG] || VAULT_LABEL.en);
    var ic = document.createElement('span'); ic.className = 'ms__ico'; ic.setAttribute('aria-hidden', 'true'); ic.textContent = '🗂️';
    var tt = document.createElement('span'); tt.className = 'ms__t'; tt.textContent = VAULT_LABEL[LANG] || VAULT_LABEL.en;
    a.appendChild(ic); a.appendChild(tt);
    return a;
  }

  function render() {
    try {
      ensureCss();
      var host = document.getElementById(MOUNT_ID) || mountHost();
      if (!host) return;
      var list = buildList();
      /* 2026-12-24 v3 (#66878) — 즐겨찾기가 없어도 박스를 늘 보여 주고, 비면 따뜻한 1줄 안내를 둔다 */
      var box = document.createElement('div');
      box.className = 'ms__box kcx-shortcuts';
      var head = document.createElement('div');
      head.className = 'ms__head';
      var b = document.createElement('b');
      b.className = 'ms__title';
      b.textContent = TITLE[LANG] || TITLE.en;
      head.appendChild(b);
      box.appendChild(head);
      var actions = document.createElement('div');
      actions.className = 'kcx-pillwrap';
      head.appendChild(actions);

      if (!list.length) {
        var em = document.createElement('p');
        em.className = 'ms__empty';
        em.setAttribute('data-ms-empty', '1');
        em.textContent = EMPTY[LANG] || EMPTY.en;
        head.insertBefore(em, actions);
      }
      /* unified-4tab-vault-patch — 내가 본 책·웹툰(최대 3) + 맨 끝 고정 「🗂️ 내 보관함」 칩 */
      var row = document.createElement('div');
      row.className = 'ms__row';
      for (var i = 0; i < list.length; i++) row.appendChild(makeChip(list[i]));
      actions.appendChild(makeVaultChip());
      if (list.length) box.appendChild(row);

      while (host.firstChild) host.removeChild(host.firstChild);
      host.appendChild(box);
      host.setAttribute('aria-label', TITLE[LANG] || TITLE.en);
      host.hidden = false;
    } catch (e) {}
  }

  /* ---------- 시작 ---------- */
  function boot() {
    try {
      ensureCss();
      countVisit();
      mountHost();
      render();
      try { scheduleFavsSync(); } catch (eS0) {}
      try { document.addEventListener('click', onClickCapture, true); } catch (e) {}
    } catch (e) {}
  }
  function ensure() {
    try { if (!document.getElementById(MOUNT_ID)) { mountHost(); render(); } } catch (e) {}
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  try { window.addEventListener('load', ensure); } catch (e) {}
  try { setTimeout(ensure, 400); setTimeout(ensure, 1500); } catch (e) {}
})();
