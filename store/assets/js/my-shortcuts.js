/* KORENART PRESS — 「내가 자주 찾는 것」 1줄 바로가기 · 웹스토어 7개국 전용 (2026-12-23)
   · 완전 익명 · 이 브라우저의 localStorage(kn_my_shortcuts_v1)에만 기록한다.
     외부 전송 · 쿠키 · 추적 픽셀 0. 서버로 아무것도 보내지 않는다.
   · 기록 대상:
       1) 책·웹툰 상품 카드 클릭  → p:{lang}:{slug}  (제목·표지·PDP 주소)
       2) 서비스 바로가기 클릭     → s:books / s:game / s:fortune / s:tarot / s:brain / s:benefit / s:shop / s:community
     (플레이 허브의 recent-favs.js 가 같은 도메인 localStorage(kn_recent_favs_v1)에 남긴
      서비스·게임 기록은 읽기만 해서 합산한다 — 그쪽 데이터는 건드리지 않는다.)
   · 표시: 2회 이상 방문(재방문)한 분에게만, 상단 3탭 바로 아래에 1줄 · 최대 4개(클릭 많은 순).
     처음 온 분 화면에는 아무것도 그리지 않는다(hidden = 레이아웃 이동 0 · 가짜 항목 0).
   · 기존 3탭 · 추천 · 분류(catnav) · 찜 목록은 건드리지 않는다. CSS 파일도 편집하지 않는다
     (스타일은 이 파일이 <style> 로 1회 주입). */
(function () {
  'use strict';
  if (window.__KN_MY_SHORTCUTS__) return;
  window.__KN_MY_SHORTCUTS__ = true;

  var KEY = '';
  var PLAY_KEY = '';
  var SESS_KEY = 'kn_my_shortcuts_sess_v2';
  var MAX = 4;            /* 1줄 최대 바로가기 수 */
  var MIN_VISITS = 2;     /* 2회 이상 방문(재방문)한 분에게만 */
  var MAX_ITEMS = 80;     /* 기억해 두는 항목 상한 */
  var MAX_TITLE = 120;
  var MOUNT_ID = 'my-shortcuts';
  var STYLE_ID = 'my-shortcuts-css';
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
      /* 2026-12-23 u1 — 현재 URL 경로 언어가 항상 1순위 (언어 고정 원칙) */
      var m0 = String(location.pathname || '').match(/\/store\/(ko|en|ja|zh|de|fr|es)(?:\/|$)/);
      if (m0) return m0[1];
      var d = document.documentElement || {};
      var l = normLang((d.getAttribute && (d.getAttribute('data-lang') || d.getAttribute('lang'))) || '');
      if (l) return l;
    } catch (e) {}
    return 'en';
  }
  var LANG = detectLang();
  KEY = 'kn_my_shortcuts_v2_' + LANG;
  PLAY_KEY = 'kn_recent_favs_v2_' + LANG;

  /* ---------- 현지어 문구 (7개국 100% 현지어 · 타국 언어 0) ---------- */
  var TITLE = {
    ko: '⭐ 내가 자주 찾는 것',
    en: '⭐ My Frequent Picks',
    ja: '⭐ よく見るもの',
    zh: '⭐ 我常看的',
    de: '⭐ Häufig besucht',
    fr: '⭐ Mes visites fréquentes',
    es: '⭐ Mis visitas frecuentes'
  };
  var SVC = {
    books: {
      ico: '📚',
      t: { ko: '책·웹툰', en: 'Books·Webtoons', ja: '本・ウェブトゥーン', zh: '書籍·條漫', de: 'Bücher·Webtoons', fr: 'Livres·Webtoons', es: 'Libros·Webtoons' },
      p: { ko: '/store/', en: '/store/', ja: '/store/', zh: '/store/', de: '/store/', fr: '/store/', es: '/store/' }
    },
    game: {
      ico: '🎮',
      t: { ko: '게임', en: 'Games', ja: 'ゲーム', zh: '遊戲', de: 'Spiele', fr: 'Jeux', es: 'Juegos' },
      p: { ko: '/play/', en: '/play/', ja: '/play/', zh: '/play/', de: '/play/', fr: '/play/', es: '/play/' }
    },
    fortune: {
      ico: '🔮',
      t: { ko: '사주·운세', en: 'Astrology', ja: '占い・運勢', zh: '命理・運勢', de: 'Astrologie', fr: 'Thème astral', es: 'Astrología' },
      p: { ko: '/play/fortune/', en: '/play/fortune/', ja: '/play/fortune/', zh: '/play/fortune/', de: '/play/fortune/', fr: '/play/fortune/', es: '/play/fortune/' }
    },
    tarot: {
      ico: '🃏',
      t: { ko: '타로·꿈해몽', en: 'Tarot·Dreams', ja: 'タロット・夢占い', zh: '塔羅·解夢', de: 'Tarot·Traumdeutung', fr: 'Tarot·Rêves', es: 'Tarot·Sueños' },
      p: { ko: '/play/tarot/', en: '/play/tarot/', ja: '/play/tarot/', zh: '/play/tarot/', de: '/play/tarot/', fr: '/play/tarot/', es: '/play/tarot/' }
    },
    brain: {
      ico: '🧠',
      t: { ko: '두뇌 나이', en: 'Brain Age', ja: '脳年齢', zh: '腦年齡', de: 'Gehirnalter', fr: 'Âge cérébral', es: 'Edad cerebral' },
      p: { ko: '/play/brain/', en: '/play/brain/', ja: '/play/brain/', zh: '/play/brain/', de: '/play/brain/', fr: '/play/brain/', es: '/play/brain/' }
    },
    benefit: {
      ico: '💰',
      t: { ko: '숨은 지원금', en: 'Hidden Benefits', ja: '給付・還付金', zh: '隱藏補助金', de: 'Förderungen', fr: 'Aides cachées', es: 'Ayudas ocultas' },
      p: { ko: '/play/benefit/', en: '/play/benefit/', ja: '/play/benefit/', zh: '/play/benefit/', de: '/play/benefit/', fr: '/play/benefit/', es: '/play/benefit/' }
    },
    shop: {
      ico: '🛒',
      t: { ko: '쇼핑', en: 'Shopping', ja: 'ショッピング', zh: '購物', de: 'Einkaufen', fr: 'Achats', es: 'Compras' },
      p: { ko: '/shop/', en: '/shop/', ja: '/shop/', zh: '/shop/', de: '/shop/', fr: '/shop/', es: '/shop/' }
    },
    community: {
      ico: '💬',
      t: { ko: '커뮤니티', en: 'Community', ja: 'コミュニティ', zh: '社群', de: 'Community', fr: 'Communauté', es: 'Comunidad' },
      p: { ko: '/community/', en: '/community/', ja: '/community/', zh: '/community/', de: '/community/', fr: '/community/', es: '/community/' }
    }
  };
  function svcLabel(svc) {
    var def = SVC[svc];
    return def ? (def.t[LANG] || def.t.en) : '';
  }
  function svcUrl(svc) {
    var def = SVC[svc];
    if (!def) return '';
    return (def.p[LANG] || def.p.en) + LANG + '/';
  }

  /* ---------- 저장소 ---------- */
  function blank() { return { v: 1, visits: 0, items: {} }; }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      /* 2026-12-23 u3 — 예전 v1(언어 섞임) 기록 중 이 언어에 맞는 것만 새 언어별 키로 1회 이전 */
      if (!raw) {
        var old = null;
        try { old = JSON.parse(localStorage.getItem('kn_my_shortcuts_v1') || 'null'); } catch (e1) {}
        if (old && old.items && typeof old.items === 'object') {
          var out0 = blank();
          out0.visits = Math.max(0, Math.floor(Number(old.visits) || 0));
          var ks0 = Object.keys(old.items);
          for (var j = 0; j < ks0.length; j++) {
            var k0 = String(ks0[j] || ''), e0 = old.items[k0];
            if (!e0 || typeof e0 !== 'object') continue;
            var c0 = Math.max(0, Math.floor(Number(e0.c) || 0));
            if (!c0) continue;
            if (k0.indexOf('p:') === 0) {
              var p0 = k0.split(':');
              if (p0[1] !== LANG) continue;
              if (e0.lang && e0.lang !== LANG) continue;
              out0.items[k0] = { c: c0, t: Number(e0.t) || 0, title: typeof e0.title === 'string' ? e0.title.slice(0, MAX_TITLE) : '', cover: typeof e0.cover === 'string' ? e0.cover.slice(0, 240) : '', href: typeof e0.href === 'string' ? e0.href.slice(0, 240) : '', kind: (e0.kind === 'webtoon' ? 'webtoon' : (e0.kind === 'book' ? 'book' : '')), lang: LANG };
            } else if (k0.indexOf('s:') === 0) {
              out0.items[k0] = { c: c0, t: Number(e0.t) || 0, title: '', cover: '', href: '', kind: '', lang: '' };
            }
          }
          if (Object.keys(out0.items).length || out0.visits) { try { localStorage.setItem(KEY, JSON.stringify(out0)); } catch (e2) {} return out0; }
        }
      }
      var o = raw ? JSON.parse(raw) : null;
      var out = blank();
      if (!o || typeof o !== 'object') return out;
      out.visits = Math.max(0, Math.floor(Number(o.visits) || 0));
      var src = (o.items && typeof o.items === 'object') ? o.items : {};
      var ks = Object.keys(src);
      for (var i = 0; i < ks.length; i++) {
        var k = String(ks[i] || '');
        if (!/^(p|s):/.test(k)) continue;
        var e = src[k];
        if (!e || typeof e !== 'object') continue;
        if (k.indexOf('p:') === 0) {
          var pp = k.split(':');
          if (pp[1] && pp[1] !== LANG) continue;    /* 다른 언어 책은 절대 섞지 않는다 */
        }
        if (e.lang && e.lang !== LANG) continue;
        var c = Math.max(0, Math.floor(Number(e.c) || 0));
        if (!c) continue;
        out.items[k] = {
          c: c,
          t: Number(e.t) || 0,
          title: typeof e.title === 'string' ? e.title.slice(0, MAX_TITLE) : '',
          cover: typeof e.cover === 'string' ? e.cover.slice(0, 240) : '',
          href: typeof e.href === 'string' ? e.href.slice(0, 240) : '',
          kind: (e.kind === 'webtoon' ? 'webtoon' : (e.kind === 'book' ? 'book' : '')),
          lang: typeof e.lang === 'string' ? e.lang.slice(0, 8) : ''
        };
      }
      return out;
    } catch (e) { return blank(); }
  }
  var STATE = load();

  function save() {
    try {
      var ks = Object.keys(STATE.items);
      if (ks.length > MAX_ITEMS) {
        ks.sort(function (a, b) { return (STATE.items[b].c - STATE.items[a].c) || (STATE.items[b].t - STATE.items[a].t); });
        var keep = {};
        for (var i = 0; i < MAX_ITEMS; i++) keep[ks[i]] = STATE.items[ks[i]];
        STATE.items = keep;
      }
      localStorage.setItem(KEY, JSON.stringify(STATE));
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
  function recordService(svc) {
    if (!SVC[svc]) return;
    bump('s:' + svc, '', '', '', '', '');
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

  function serviceFromHref(anchor) {
    try {
      var raw = anchor && anchor.getAttribute ? anchor.getAttribute('href') : '';
      if (!raw || /^(?:mailto:|tel:|javascript:|#)/i.test(raw)) return '';
      var u = new URL(raw, location.href);
      var host = String(u.hostname || '').toLowerCase();
      var p = u.pathname || '';
      if (u.origin !== location.origin) {
        /* 게임오케이 운세 허브(gameok.net/fortune/{lang}/) → 사주·운세 */
        if (/(^|\.)gameok\.net$/.test(host) && /^\/fortune\//.test(p)) return 'fortune';
        return '';
      }
      if (/^\/play\/fortune\//.test(p)) return 'fortune';
      if (/^\/play\/tarot\//.test(p)) return 'tarot';
      if (/^\/play\/brain\//.test(p)) return 'brain';
      if (/^\/play\/benefit\//.test(p)) return 'benefit';
      if (/^\/play\/(?:ko|en|ja|zh|de|fr|es)?\/?$/.test(p) || p === '/play') return 'game';
      if (/^\/shop\//.test(p)) return 'shop';
      if (/^\/community\//.test(p)) return 'community';
      if (/^\/store\/(?:ko|en|ja|zh|de|fr|es)?\/?$/.test(p) || p === '/store') {
        /* 상단 3탭의 '책·웹툰'(kptab)만 서비스 클릭으로 센다 — 로고·언어 전환 링크는 제외 */
        var cls = String(anchor.className || '');
        if (/(?:^|\s)kptab(?:\s|$)/.test(cls)) return 'books';
      }
    } catch (e) {}
    return '';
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
      if (prod) { recordProduct(prod); return; }
      var svc = serviceFromHref(anchor);
      if (svc) recordService(svc);
    } catch (e) {}
  }

  /* ---------- 플레이 허브 기록(읽기 전용 합산) ---------- */
  function playMerged() {
    var out = {};
    try {
      var raw = localStorage.getItem(PLAY_KEY);
      if (!raw) return out;
      var o = JSON.parse(raw);
      var items = (o && o.items && typeof o.items === 'object') ? o.items : {};
      var ks = Object.keys(items);
      for (var i = 0; i < ks.length; i++) {
        var k = String(ks[i] || '');
        var e = items[k];
        var c = Math.max(0, Math.floor(Number(e && e.c) || 0));
        if (!c) continue;
        if (k.indexOf('s:') === 0) {
          var svc = k.slice(2);
          if (SVC[svc]) out[svc] = (out[svc] || 0) + c;
        } else if (k.indexOf('g:') === 0 || k.indexOf('q:') === 0) {
          out.game = (out.game || 0) + c;
        }
      }
    } catch (e) {}
    return out;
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
    '.ms__chip{flex:1 1 0;max-width:calc((100% - 24px) / 4);min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-height:56px;padding:6px 5px;margin:0;border:1.5px solid #C5D4EE;border-radius:12px;background:#F3F6FB;color:#10368B!important;text-decoration:none!important;font:inherit;font-weight:800;cursor:pointer;text-align:center;line-height:1.2;-webkit-tap-highlight-color:transparent;transition:background .12s,border-color .12s}',
    '.ms__chip:hover{background:#FFFFFF;border-color:#10368B}',
    '.ms__chip:active{transform:translateY(1px)}',
    '.ms__chip:focus-visible{outline:3px solid #10368B;outline-offset:2px}',
    '.ms__thumb{width:24px;height:32px;flex:0 0 auto;display:flex;align-items:center;justify-content:center;border-radius:4px;overflow:hidden;background:#FFFFFF;border:1px solid #CBD5E1}',
    '.ms__thumb img{width:100%;height:100%;object-fit:cover;display:block;border-radius:3px}',
    '.ms__ico{font-size:20px;line-height:1;flex:0 0 auto}',
    '.ms__t{font-size:clamp(11px,2.9vw,13px);font-weight:800;max-width:100%;line-height:1.22;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;text-align:center;word-break:keep-all;overflow-wrap:anywhere;color:#10368B}',
    '.ms__sub{font-size:10.5px;font-weight:600;color:#64748B;line-height:1.1;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '@media (min-width:720px){',
    '.ms{padding:0 16px;margin-top:10px}',
    '.ms__box{padding:9px 12px 11px}',
    '.ms__chip{flex-direction:row;gap:10px;min-height:58px;padding:8px 10px}',
    '.ms__thumb{width:28px;height:38px}',
    '.ms__t{text-align:left;font-size:13px}',
    '}',
    '@media (max-width:360px){.ms__row{gap:5px}.ms__chip{max-width:calc((100% - 15px) / 4);min-height:52px;padding:5px 3px;gap:2px}.ms__t{font-size:10.5px}.ms__thumb{width:20px;height:27px}}'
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
    if (id.indexOf('p:') === 0) {
      var parts = id.split(':');
      var lang = parts[1] || '', slug = parts[2] || '';
      if (!validLang(lang) || !validSlug(slug)) return null;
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
    if (id.indexOf('s:') === 0) {
      var svc = id.slice(2);
      if (!SVC[svc]) return null;
      return {
        id: id,
        kind: 'svc',
        svc: svc,
        ico: SVC[svc].ico,
        title: svcLabel(svc),
        href: svcUrl(svc),
        c: own.c,
        t: own.t || 0
      };
    }
    return null;
  }

  function buildList() {
    var map = {};
    var ids = Object.keys(STATE.items);
    for (var i = 0; i < ids.length; i++) {
      var id = ids[i];
      var own = STATE.items[id];
      if (!own || !(own.c > 0)) continue;
      var it = itemFromKey(id, own);
      if (!it) continue;
      if (it.kind !== 'svc' && it.lang && it.lang !== LANG) continue;
      if (it.kind !== 'svc' && it.href && it.href.indexOf('/store/p/' + LANG + '/') !== 0) continue;
      map[id] = it;
    }
    /* 플레이 허브(같은 도메인)의 서비스·게임 클릭 기록을 읽기 전용으로 합산 */
    var play = playMerged();
    for (var svc in play) {
      if (!Object.prototype.hasOwnProperty.call(play, svc)) continue;
      if (!SVC[svc]) continue;
      var addC = play[svc];
      if (!(addC > 0)) continue;
      var mid = 's:' + svc;
      if (map[mid]) { map[mid].c += addC; }
      else {
        map[mid] = {
          id: mid, kind: 'svc', svc: svc, ico: SVC[svc].ico,
          title: svcLabel(svc), href: svcUrl(svc), c: addC, t: 0
        };
      }
    }
    var list = [];
    for (var k in map) if (Object.prototype.hasOwnProperty.call(map, k)) list.push(map[k]);
    list.sort(function (a, b) { return (b.c - a.c) || (b.t - a.t); });
    return list.slice(0, MAX);
  }

  function makeChip(info) {
    var chip = document.createElement('a');
    chip.className = 'ms__chip';
    chip.setAttribute('href', info.href);
    chip.setAttribute('title', info.title);
    chip.setAttribute('data-ms-item', info.id);

    if (info.kind === 'svc') {
      var ic = document.createElement('span');
      ic.className = 'ms__ico';
      ic.setAttribute('aria-hidden', 'true');
      ic.textContent = info.ico;
      chip.appendChild(ic);
    } else if (info.cover) {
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
      try {
        if (info.kind === 'svc') bump('s:' + info.svc, '', '', '', '', '');
        else bump(info.id, info.title, info.cover, info.href, info.kind, info.lang);
      } catch (e) {}
    });
    return chip;
  }

  function render() {
    try {
      ensureCss();
      var host = document.getElementById(MOUNT_ID) || mountHost();
      if (!host) return;
      var list = [];
      if ((STATE.visits || 0) >= MIN_VISITS) list = buildList();
      if (!list.length) {
        host.hidden = true;
        while (host.firstChild) host.removeChild(host.firstChild);
        return;
      }
      var box = document.createElement('div');
      box.className = 'ms__box';
      var head = document.createElement('div');
      head.className = 'ms__head';
      var b = document.createElement('b');
      b.className = 'ms__title';
      b.textContent = TITLE[LANG] || TITLE.en;
      head.appendChild(b);
      box.appendChild(head);

      var row = document.createElement('div');
      row.className = 'ms__row';
      for (var i = 0; i < list.length; i++) row.appendChild(makeChip(list[i]));
      box.appendChild(row);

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
