/* KORENART PRESS · GAMEOK — 「내가 자주 찾는 것」 1줄 바로가기 (2026-12-23 u1)
   · 완전 익명: 이 브라우저의 localStorage 에만 기록한다. 외부 전송 · 쿠키 · 추적 픽셀 0.
   · 2026-12-23 u1 — Store(my-shortcuts.js) 와 100% 같은 모양·색·크기 (.ms 와 동일 CSS).
     GAMEOK · Fortune · Store 3곳 모두 이 컴포넌트를 쓴다.
   · 언어 격리: 저장 키가 언어별로 분리된다 (kn_recent_favs_v2_<ko|en|ja|zh|de|fr|es>).
     다른 언어에서 기록한 항목은 절대 섞이지 않으며, 예전 섞인 키(kn_recent_favs_v1)는 버린다.
   · 표시: 2회 이상 방문한 분에게만, 상단 3탭 바로 아래 1줄 · 최대 4개(클릭 많은 순). */
(function () {
  'use strict';
  if (window.__KN_RECENT_FAVS__) return;
  window.__KN_RECENT_FAVS__ = true;

  var MAX = 4;
  var MIN_VISITS = 2;
  var MAX_ITEMS = 80;
  var MOUNT_ID = 'recent-favs';
  var STYLE_ID = 'recent-favs-css';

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
      var m0 = String(location.pathname || '').match(/\/(ko|en|ja|zh|de|fr|es)(?:\/|\.|$)/);
      if (m0) return m0[1];
      var d = document.documentElement || {};
      var l = normLang((d.getAttribute && (d.getAttribute('data-lang') || d.getAttribute('lang'))) || '');
      if (l) return l;
    } catch (e) {}
    return 'en';
  }
  var LANG = detectLang();
  var KEY = 'kn_recent_favs_v2_' + LANG;
  var HOST = String(location.hostname || '').toLowerCase();
  var IS_GAMEOK = /(^|\.)gameok\.net$/.test(HOST);
  function isInApp() {
    try {
      if (window.GAMEOK_APP_MODE === true) return true;
      if (document.documentElement.getAttribute('data-app-mode') === 'store') return true;
      if (/(?:[?&])(?:app=1|fromapp=1|appmode=1|app=store)(?:&|$)/.test(location.search || '')) return true;
      if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) return true;
      if (window.navigator && window.navigator.standalone === true) return true;
    } catch (e) {}
    return false;
  }
  var INAPP = isInApp();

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
    books: { ico: '📚', t: { ko: '책·웹툰', en: 'Books·Webtoons', ja: '本・漫画', zh: '書籍·條漫', de: 'Bücher·Comics', fr: 'Livres·Webtoons', es: 'Libros·Webtoons' } },
    game: { ico: '🎮', t: { ko: '게임', en: 'Games', ja: 'ゲーム', zh: '遊戲', de: 'Spiele', fr: 'Jeux', es: 'Juegos' } },
    fortune: { ico: '🔮', t: { ko: '사주·운세', en: 'Astrology', ja: '占い・運勢', zh: '命理・運勢', de: 'Astrologie', fr: 'Thème astral', es: 'Astrología' } },
    tarot: { ico: '🃏', t: { ko: '타로·꿈해몽', en: 'Tarot·Dreams', ja: 'タロット・夢占い', zh: '塔羅·解夢', de: 'Tarot·Traumdeutung', fr: 'Tarot·Rêves', es: 'Tarot·Sueños' } },
    brain: { ico: '🧠', t: { ko: '두뇌 나이', en: 'Brain Age', ja: '脳年齢', zh: '腦年齡', de: 'Gehirnalter', fr: 'Âge cérébral', es: 'Edad cerebral' } },
    benefit: { ico: '💰', t: { ko: '숨은 지원금', en: 'Hidden Benefits', ja: '給付・還付金', zh: '隱藏補助金', de: 'Förderungen', fr: 'Aides cachées', es: 'Ayudas ocultas' } },
    shop: { ico: '🛒', t: { ko: '쇼핑', en: 'Shopping', ja: 'ショッピング', zh: '購物', de: 'Einkaufen', fr: 'Achats', es: 'Compras' } },
    community: { ico: '💬', t: { ko: '커뮤니티', en: 'Community', ja: 'コミュニティ', zh: '社群', de: 'Community', fr: 'Communauté', es: 'Comunidad' } }
  };

  function kaUrl(path) {
    var u = (IS_GAMEOK ? 'https://korenart.kr' : '') + path;
    if (IS_GAMEOK && INAPP) u += '?app=1';
    return u;
  }
  function svcUrl(svc) {
    var lg = LANG;
    if (svc === 'books') return kaUrl('/store/' + lg + '/');
    if (svc === 'shop') return kaUrl('/shop/' + lg + '/');
    if (svc === 'community') return kaUrl('/community/' + lg + '/');
    if (svc === 'game') return IS_GAMEOK ? (INAPP ? 'https://korenart.kr/play/' + lg + '/?app=1' : '/' + lg + '/') : '/play/' + lg + '/';
    if (IS_GAMEOK) {
      if (INAPP) return 'https://korenart.kr/play/' + svc + '/' + lg + '/?app=1';
      return '/' + svc + '/' + lg + '/';
    }
    return '/play/' + svc + '/' + lg + '/';
  }

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      /* 2026-12-23 u3 — 예전에 쌓아 둔 「내가 자주 찾는 것」(v1, 언어 섞임)을 잃지 않도록
         현재 언어 키로 1회 이전한다. 서비스·게임·퀴즈만 옮기고(제목은 현재 페이지 DOM 에서 현지어로 다시 읽음)
         다른 언어로 적힌 옛 제목은 버린다. */
      if (!raw) {
        var old = null;
        try { old = JSON.parse(localStorage.getItem('kn_recent_favs_v1') || 'null'); } catch (e1) {}
        if (old && old.items && typeof old.items === 'object') {
          var src1 = old.items, out1 = { v: 2, lang: LANG, visits: Math.max(0, Math.floor(Number(old.visits) || 0)), items: {} };
          var ks1 = Object.keys(src1);
          for (var j = 0; j < ks1.length; j++) {
            var k1 = String(ks1[j] || ''), e1 = src1[k1];
            if (!e1 || typeof e1 !== 'object') continue;
            var c1 = Math.max(0, Math.floor(Number(e1.c) || 0));
            if (!c1) continue;
            if (k1.indexOf('s:') === 0) out1.items[k1] = { c: c1, t: Number(e1.t) || 0, n: '', i: '' };
            else if (k1.indexOf('g:') === 0 || k1.indexOf('q:') === 0) out1.items[k1] = { c: c1, t: Number(e1.t) || 0, n: '', i: typeof e1.i === 'string' ? e1.i.slice(0, 8) : '' };
          }
          if (Object.keys(out1.items).length || out1.visits) { try { localStorage.setItem(KEY, JSON.stringify(out1)); } catch (e2) {} return out1; }
        }
      }
      var o = raw ? JSON.parse(raw) : null;
      var out = { v: 2, lang: LANG, visits: 0, items: {} };
      if (!o || typeof o !== 'object') return out;
      out.visits = Math.max(0, Math.floor(Number(o.visits) || 0));
      var src = (o.items && typeof o.items === 'object') ? o.items : {};
      var ks = Object.keys(src);
      for (var i = 0; i < ks.length; i++) {
        var e = src[ks[i]];
        if (!e || typeof e !== 'object') continue;
        if (e.lang && e.lang !== LANG) continue;   /* 다른 언어 항목은 버린다 */
        var c = Math.max(0, Math.floor(Number(e.c) || 0));
        if (!c) continue;
        out.items[ks[i]] = {
          c: c, t: Number(e.t) || 0,
          n: typeof e.n === 'string' ? e.n.slice(0, 80) : '',
          i: typeof e.i === 'string' ? e.i.slice(0, 8) : ''
        };
      }
      return out;
    } catch (e) { return { v: 2, lang: LANG, visits: 0, items: {} }; }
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
      STATE.lang = LANG;
      localStorage.setItem(KEY, JSON.stringify(STATE));
    } catch (e) {}
  }
  var STATE = load();

  function bump(id, name, ico) {
    if (!id) return;
    var e = STATE.items[id] || (STATE.items[id] = { c: 0, t: 0, n: '', i: '' });
    e.c = Math.min(9999, (Number(e.c) || 0) + 1);
    e.t = Date.now();
    if (name) e.n = String(name).slice(0, 80);
    if (ico) e.i = String(ico).slice(0, 8);
    e.lang = LANG;
  }

  function txt(el) { try { return el ? String(el.textContent || '').replace(/\s+/g, ' ').trim() : ''; } catch (e) { return ''; } }
  function safeId(v) { v = String(v || ''); return /^[a-z0-9_-]{1,40}$/i.test(v) ? v : ''; }
  function cardOf(gameId) {
    var id = safeId(gameId);
    if (!id) return null;
    try { return document.querySelector('.gcard[data-game="' + id + '"]'); } catch (e) { return null; }
  }
  function quizOf(qid) {
    var id = safeId(qid);
    if (!id) return null;
    try { return document.querySelector('.gcard[data-quiz="' + id + '"]'); } catch (e) { return null; }
  }
  function svcFromHref(href) {
    var h = String(href || '');
    if (!h) return '';
    if (/^(?:https?:)?\/\//i.test(h)) {
      try {
        var u = new URL(h, location.href);
        var host = String(u.hostname || '').toLowerCase();
        if (!/(^|\.)korenart\.kr$/.test(host) && !/(^|\.)gameok\.net$/.test(host)) return '';
        h = u.pathname;
      } catch (e) { return ''; }
    }
    var m = h.match(/\/(store|shop|community|fortune|tarot|brain|benefit)\//);
    if (!m) return '';
    /* 다른 언어 경로는 절대 기록/연결하지 않는다 */
    var lm = h.match(/\/(ko|en|ja|zh|de|fr|es)(?:\/|$)/);
    if (lm && lm[1] !== LANG) return '';
    return m[1] === 'store' ? 'books' : m[1];
  }
  function upAttr(el, attr) {
    while (el && el.nodeType === 1) {
      if (el.getAttribute(attr) !== null) return el;
      el = el.parentNode;
    }
    return null;
  }
  function upId(el, id) {
    while (el && el.nodeType === 1) {
      if (el.id === id) return el;
      el = el.parentNode;
    }
    return null;
  }

  function recordGame(gameId, srcEl) {
    var id = safeId(gameId);
    if (!id) return;
    var card = cardOf(id);
    var name = card ? txt(card.querySelector('.gcard__title')) : '';
    var ico = card ? txt(card.querySelector('.gcard__ico')) : '';
    if (!name && srcEl) name = txt(srcEl).replace(/^[^\w\u3131-\uD7A3\u4e00-\u9fff]+\s*/, '').slice(0, 40);
    bump('g:' + id, name, ico);
    save(); render(); boostFrequent();
  }
  function recordQuiz(qid, srcEl) {
    var id = safeId(qid);
    if (!id) return;
    var card = quizOf(id) || srcEl;
    var name = card ? txt(card.querySelector ? card.querySelector('.gcard__title') : null) : '';
    var ico = card ? txt(card.querySelector ? card.querySelector('.gcard__ico') : null) : '';
    bump('q:' + id, name, ico);
    save(); render(); boostFrequent();
  }
  function recordSvc(svc) {
    var def = SVC[svc];
    if (!def) return;
    bump('s:' + svc, def.t[LANG] || def.t.en, def.ico);
    save(); render();
  }

  function onClickCapture(ev) {
    try {
      var t = ev.target;
      if (!t) return;
      if (t.nodeType !== 1) t = t.parentNode;
      if (!t || t.nodeType !== 1) return;
      if (upId(t, MOUNT_ID)) return;
      var g = upAttr(t, 'data-game');
      if (g) { recordGame(g.getAttribute('data-game'), g); return; }
      var a = upAttr(t, 'data-ai-open');
      if (a) { recordGame(a.getAttribute('data-ai-open'), a); return; }
      var q = upAttr(t, 'data-quiz');
      if (q) { recordQuiz(q.getAttribute('data-quiz'), q); return; }
      var link = upAttr(t, 'href');
      if (link && link.tagName && link.tagName.toLowerCase() === 'a') {
        var svc = svcFromHref(link.getAttribute('href'));
        if (svc) recordSvc(svc);
      }
    } catch (e) {}
  }

  /* Store(my-shortcuts.js .ms) 와 100% 동일한 CSS — 색·테두리·라운드·패딩·글씨 크기·칩 모양 */
  var CSS = [
    '.rfs{max-width:1200px;margin:8px auto 0;padding:0 12px;box-sizing:border-box;font-family:inherit}',
    '.rfs[hidden]{display:none!important}',
    '.rfs *,.rfs *::before,.rfs *::after{box-sizing:border-box}',
    '.rfs__box{background:#FFFFFF;border:1.5px solid #CBD5E1;border-left:5px solid #10368B;border-radius:14px;padding:8px 10px 10px;box-shadow:0 2px 8px rgba(15,23,42,.06)}',
    '.rfs__head{display:flex;align-items:center;gap:6px;min-width:0;margin:0 2px 6px}',
    '.rfs__title{font-size:clamp(14px,3.6vw,15.5px);font-weight:800;color:#10368B;letter-spacing:-.01em;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.rfs__row{display:flex;flex-wrap:nowrap;gap:8px}',
    '.rfs__chip{flex:1 1 0;max-width:calc((100% - 24px) / 4);min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-height:56px;padding:6px 5px;margin:0;border:1.5px solid #C5D4EE;border-radius:12px;background:#F3F6FB;color:#10368B!important;text-decoration:none!important;font:inherit;font-weight:800;cursor:pointer;text-align:center;line-height:1.2;-webkit-tap-highlight-color:transparent;transition:background .12s,border-color .12s}',
    '.rfs__chip:hover{background:#FFFFFF;border-color:#10368B}',
    '.rfs__chip:active{transform:translateY(1px)}',
    '.rfs__chip:focus-visible{outline:3px solid #10368B;outline-offset:2px}',
    '.rfs__ico{font-size:20px;line-height:1;flex:0 0 auto}',
    '.rfs__t{font-size:clamp(11px,2.9vw,13px);font-weight:800;max-width:100%;line-height:1.22;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;text-align:center;word-break:keep-all;overflow-wrap:anywhere;color:#10368B}',
    '@media (min-width:720px){',
    '.rfs{padding:0 16px;margin-top:10px}',
    '.rfs__box{padding:9px 12px 11px}',
    '.rfs__chip{flex-direction:row;gap:10px;min-height:58px;padding:8px 10px}',
    '.rfs__t{text-align:left;font-size:13px}',
    '}',
    '@media (max-width:360px){.rfs__row{gap:5px}.rfs__chip{max-width:calc((100% - 15px) / 4);min-height:52px;padding:5px 3px;gap:2px}.rfs__t{font-size:10.5px}}'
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
      el.className = 'rfs';
      el.setAttribute('data-recent-favs', '1');
      el.hidden = true;
      var mpf = document.getElementById('mpf');
      if (mpf && mpf.parentNode) { mpf.parentNode.insertBefore(el, mpf.nextSibling); return el; }
      var tabs = document.querySelector('nav.kptabs, .kptabs');
      if (tabs && tabs.parentNode) { tabs.parentNode.insertBefore(el, tabs.nextSibling); return el; }
      var main = document.getElementById('hub') || document.querySelector('main');
      if (main && main.parentNode) { main.parentNode.insertBefore(el, main); return el; }
      var hero = document.querySelector('header.hero, .hero');
      if (hero && hero.parentNode) { hero.parentNode.insertBefore(el, hero); return el; }
      if (document.body) document.body.insertBefore(el, document.body.firstChild);
    } catch (e) { return null; }
    return null;
  }

  function itemInfo(id) {
    var e = STATE.items[id];
    if (id.indexOf('g:') === 0) {
      var gid = id.slice(2);
      var card = cardOf(gid);
      var title = card ? txt(card.querySelector('.gcard__title')) : '';
      var ico = card ? txt(card.querySelector('.gcard__ico')) : '';
      if (!title && e && e.n) title = e.n;
      if (!title) return null;
      return { kind: 'game', id: gid, ico: ico || (e && e.i) || '🎮', title: title };
    }
    if (id.indexOf('q:') === 0) {
      var qid = id.slice(2);
      var qc = quizOf(qid);
      var qtitle = qc ? txt(qc.querySelector('.gcard__title')) : '';
      var qico = qc ? txt(qc.querySelector('.gcard__ico')) : '';
      if (!qtitle && e && e.n) qtitle = e.n;
      if (!qtitle) return null;
      return { kind: 'quiz', id: qid, ico: qico || (e && e.i) || '📝', title: qtitle };
    }
    if (id.indexOf('s:') === 0) {
      var svc = id.slice(2);
      var def = SVC[svc];
      if (!def) return null;
      return { kind: 'svc', id: svc, ico: def.ico, title: def.t[LANG] || def.t.en, href: svcUrl(svc) };
    }
    return null;
  }

  function openItem(info) {
    try {
      if (info.kind === 'game') {
        if (window.KP && typeof window.KP.openDetail === 'function') { window.KP.openDetail(info.id); return; }
        var card = cardOf(info.id);
        if (card) card.click();
      } else if (info.kind === 'quiz') {
        var qc = quizOf(info.id);
        if (qc) qc.click();
      }
    } catch (e) {}
  }

  function render() {
    try {
      ensureCss();
      var host = document.getElementById(MOUNT_ID) || mountHost();
      if (!host) return;
      var list = [];
      if ((STATE.visits || 0) >= MIN_VISITS) {
        var ids = Object.keys(STATE.items);
        for (var i = 0; i < ids.length; i++) {
          var info = itemInfo(ids[i]);
          if (!info) continue;
          info.c = STATE.items[ids[i]].c;
          info.t = STATE.items[ids[i]].t;
          list.push(info);
        }
        list.sort(function (a, b) { return (b.c - a.c) || (b.t - a.t); });
        list = list.slice(0, MAX);
      }
      if (!list.length) { host.hidden = true; while (host.firstChild) host.removeChild(host.firstChild); return; }

      var box = document.createElement('div');
      box.className = 'rfs__box';
      var head = document.createElement('div');
      head.className = 'rfs__head';
      var b = document.createElement('b');
      b.className = 'rfs__title';
      b.textContent = TITLE[LANG] || TITLE.en;
      head.appendChild(b);
      box.appendChild(head);

      var row = document.createElement('div');
      row.className = 'rfs__row';

      list.forEach(function (info) {
        var chip;
        if (info.kind === 'svc') {
          chip = document.createElement('a');
          chip.className = 'rfs__chip';
          chip.setAttribute('href', info.href);
          chip.setAttribute('data-rfs-svc', info.id);
          chip.addEventListener('click', function () { bump('s:' + info.id, info.title, info.ico); save(); });
        } else {
          chip = document.createElement('button');
          chip.type = 'button';
          chip.className = 'rfs__chip';
          chip.setAttribute('data-rfs-item', (info.kind === 'game' ? 'g:' : 'q:') + info.id);
          chip.addEventListener('click', function () {
            bump((info.kind === 'game' ? 'g:' : 'q:') + info.id, info.title, info.ico);
            save(); render(); openItem(info);
          });
        }
        chip.setAttribute('title', info.title);
        var ic = document.createElement('span');
        ic.className = 'rfs__ico';
        ic.setAttribute('aria-hidden', 'true');
        ic.textContent = info.ico;
        var tt = document.createElement('span');
        tt.className = 'rfs__t';
        tt.textContent = info.title;
        chip.appendChild(ic);
        chip.appendChild(tt);
        row.appendChild(chip);
      });
      box.appendChild(row);

      while (host.firstChild) host.removeChild(host.firstChild);
      host.appendChild(box);
      host.setAttribute('aria-label', TITLE[LANG] || TITLE.en);
      host.hidden = false;
    } catch (e) {}
  }

  function boostFrequent() {
    try {
      var gc = {}, qc = {}, k;
      for (k in STATE.items) {
        if (k.indexOf('g:') === 0) gc[k.slice(2)] = STATE.items[k].c || 0;
        else if (k.indexOf('q:') === 0) qc[k.slice(2)] = STATE.items[k].c || 0;
      }
      var cards = document.querySelectorAll('#hub-games-grid .gcard[data-game]');
      for (var i = 0; i < cards.length; i++) {
        var c = cards[i], id = c.getAttribute('data-game');
        if (!c.getAttribute('data-pop0')) c.setAttribute('data-pop0', c.getAttribute('data-pop') || String(i));
        var n = gc[id] || 0, base = parseInt(c.getAttribute('data-pop0'), 10) || i;
        c.setAttribute('data-pop', n > 0 ? String(-n) : String(base));
      }
      var qs = document.querySelectorAll('#hub-quiz-grid .gcard[data-quiz]');
      for (var j = 0; j < qs.length; j++) {
        var q = qs[j], qid = q.getAttribute('data-quiz');
        if (!q.getAttribute('data-pop0')) q.setAttribute('data-pop0', q.getAttribute('data-pop') || String(j));
        var qn = qc[qid] || 0, qb = parseInt(q.getAttribute('data-pop0'), 10) || j;
        q.setAttribute('data-pop', qn > 0 ? String(-qn) : String(qb));
      }
      if (typeof window.__kpHubApply === 'function') window.__kpHubApply();
    } catch (e) {}
  }

  function boot() {
    try {
      ensureCss();
      STATE.visits = Math.min(999999, (STATE.visits || 0) + 1);
      save();
      mountHost();
      render();
      boostFrequent();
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
