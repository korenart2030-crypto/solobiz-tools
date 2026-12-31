/* KORENART PRESS · GAMEOK — 「내가 자주 찾는 것」 1줄 바로가기 (2026-12-23 d1)
   · 완전 익명: 이 브라우저의 localStorage 에만 기록한다. 외부 전송 · 쿠키 · 추적 픽셀 0.
   · 2026-12-23 #63582 — 저장소를 Store(my-shortcuts.js) 와 하나로 통일:
       공용 키 kn_recent_favs_v2_<lang> 하나에 p:(책·웹툰) · g:(게임) · f:(사주·운세 도구) 를 함께 보관.
       예전 Store 전용 키 kn_my_shortcuts_v2_<lang> 의 기록은 첫 로드 때 1회 합친다(더 많이 본 횟수 c · 최신 t 유지, 유실 0).
       옛 v1(언어 섞임) 키(kn_recent_favs_v1)도 이 언어 것만 1회 옮긴다.
   · 화면은 탭별로 그 탭의 것만 보여 준다(섞지 않는다):
       GAMEOK 게임 허브(/play/<lang>/, gameok.net /<lang>/)  → g:(실제 게임)만
       사주·운세 도구(/fortune/ · /tarot/ · /brain/ · /benefit/) → f:(사주·타로·꿈해몽·두뇌 나이·지원금)만
       Store(책·웹툰, my-shortcuts.js)                          → p:(책·웹툰)만
     정렬은 클릭 많은 순(c 내림차순, 같으면 최신 t) · 최대 4개. 그 탭에 보여 줄 항목이 없으면 바를 숨긴다.
     대분류(s:) 바로가기는 저장·표시하지 않는다.
   · 표시: 2회 이상 방문한 분에게만, 상단 3탭 바로 아래 1줄.
   · Store(my-shortcuts.js .ms) 와 100% 같은 모양·색·크기 (.rfs 와 동일 CSS). */
(function () {
  'use strict';
  if (window.__KN_RECENT_FAVS__) return;
  window.__KN_RECENT_FAVS__ = true;

  var MAX = 3; // Content cards only. Navigation stays in the heading.
  var MIN_VISITS = 2;
  var MAX_ITEMS = 80;
  var MOUNT_ID = 'recent-favs';
  var STYLE_ID = 'recent-favs-css';
  var LANGS = ['ko', 'en', 'ja', 'zh', 'de', 'fr', 'es'];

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
  var LEGACY_STORE_KEY = 'kn_my_shortcuts_v2_' + LANG;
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

  /* 이 페이지가 3탭 중 어느 탭인가 — 'game' 이면 g:, 'fortune' 이면 f: 만 보여 준다 */
  function tabMode() {
    try {
      var p = String(location.pathname || '');
      if (/\/(fortune|tarot|brain|benefit)(\/|$)/.test(p)) return 'fortune';
      return 'game';
    } catch (e) { return 'game'; }
  }
  var MODE = tabMode();

  var TITLE = {
    ko: '☆ 내가 자주 찾는 것',
    en: '☆ Recently Viewed',
    ja: '☆ よく見るもの',
    zh: '☆ 我常看的',
    de: '☆ Häufig besucht',
    fr: '☆ Consultés récemment',
    es: '☆ Visitados recientemente'
  };
  /* 2026-12-24 — 사주·운세 탭 고정 「🗂️ 내 보관함」 칩 (흰 배경 + 2px #10368B 테두리 + 굵은 #10368B 글씨) → 통합 2탭 /store/vault/ */
  var VAULT_LABEL = { ko: '내 보관함', en: 'My Library', ja: 'マイ保管庫', zh: '我的收藏庫', de: 'Meine Sammlung', fr: 'Ma bibliothèque', es: 'Mi biblioteca' };
  function isFortuneCtx() { try { return /\/fortune\//.test(String(location.pathname || '')); } catch (e) { return false; } }
  function vaultHref() { return 'https://korenart.kr/store/vault/' + (LANG === 'ko' ? '' : LANG + '/'); }

  /* 2026-12-24 v3 (#66878) — 즐겨찾기가 없어도 늘 보여 주는 따뜻한 1줄 안내 (게임 / 사주·운세) */
  var EMPTY = {
    game: {
      ko: '아직 담은 게임이 없어요',
      en: 'No games saved yet',
      ja: 'まだ保存したゲームはありません',
      zh: '還沒有收藏的遊戲',
      de: 'Noch keine Spiele gespeichert',
      fr: 'Aucun jeu enregistré',
      es: 'Aún no hay juegos guardados'
    },
    fortune: {
      ko: '아직 담은 운세 도구가 없어요',
      en: 'No readings saved yet',
      ja: 'まだ保存した占いツールはありません',
      zh: '還沒有收藏的命理工具',
      de: 'Noch keine Horoskop-Tools gespeichert',
      fr: 'Aucun outil enregistré',
      es: 'Aún no hay herramientas guardadas'
    }
  };

  /* unified-4tab-vault-patch-2026-12-24 — 사주·운세 탭 '내가 자주 찾는 것' 은 세부 기능만 기록·노출한다.
     상단 탭과 겹치는 포괄 라벨 「사주·운세」 는 절대 기록/표시하지 않는다 (#67152).
     요약 보기 · 정밀 분석 보기 · AI 정밀 인생 상담 · 오늘의 운세 · 타로 · 궁합 · 커뮤니티 (7개국 현지어 · Rule #35 korenart.kr 단일 오리진) */
  var FT = {
    summary: { ico: '📄', u: 'fortune', t: { ko: '요약 보기', en: 'Summary', ja: '要約を見る', zh: '查看摘要', de: 'Zusammenfassung', fr: 'Résumé', es: 'Resumen' } },
    detail: { ico: '🔍', u: 'fortune', t: { ko: '정밀 분석 보기', en: 'Detailed reading', ja: '詳細鑑定を見る', zh: '查看詳細解讀', de: 'Ausführliche Deutung', fr: 'Lecture détaillée', es: 'Lectura detallada' } },
    consult: { ico: '🤖', u: 'consult', t: { ko: 'AI 정밀 인생 리포트', en: 'AI Life Guide', ja: 'AI 精密 自己分析レポート', zh: 'AI 精密自我探索報告', de: 'KI-Reflexionsbericht', fr: 'Rapport IA de Réflexion', es: 'Guía IA de Vida' } },
    today: { ico: '🌞', u: 'today', t: { ko: '오늘의 운세', en: "Today's Fortune", ja: '今日の運勢', zh: '今日運勢', de: 'Tageshoroskop', fr: 'Horoscope du jour', es: 'Horóscopo de hoy' } },
    tarot: { ico: '🃏', u: 'tarot', t: { ko: '타로', en: 'Tarot', ja: 'タロット', zh: '塔羅', de: 'Tarot', fr: 'Tarot', es: 'Tarot' } },
    compat: { ico: '💞', u: 'partner', t: { ko: '궁합', en: 'Compatibility', ja: '相性', zh: '合盤', de: 'Kompatibilität', fr: 'Compatibilité', es: 'Compatibilidad' } },
    community: { ico: '💬', u: 'community', t: { ko: '커뮤니티', en: 'Community', ja: 'コミュニティ', zh: '社群', de: 'Community', fr: 'Communauté', es: 'Comunidad' } }
  };
  /* Rule #35 — 모든 내부 바로가기는 korenart.kr 단일 오리진 절대 주소 */
  var KR = 'https://korenart.kr';
  function toolUrl(fid) {
    var d = FT[fid]; if (!d) return KR + '/play/' + LANG + '/';
    if (d.u === 'consult') return KR + '/play/fortune/' + LANG + '/consult/';
    if (d.u === 'tarot') return KR + '/play/tarot/' + LANG + '/';
    if (d.u === 'today') return KR + '/play/fortune/' + LANG + '/#panel-today';
    if (d.u === 'partner') return KR + '/play/fortune/' + LANG + '/#sec-partner';
    if (d.u === 'community') return KR + '/community/' + LANG + '/?cat=fortune';
    return KR + '/play/fortune/' + LANG + '/';
  }
  function ftLabel(fid) { var d = FT[fid]; return d ? (d.t[LANG] || d.t.en) : ''; }
  function ftIco(fid) { var d = FT[fid]; return d ? d.ico : '🔮'; }

  function blank() { return { v: 3, lang: LANG, visits: 0, items: {} }; }
  function normGQF(k, e) {
    var c = Math.max(0, Math.floor(Number(e && e.c) || 0));
    if (!c) return null;
    if (e && e.lang && e.lang !== LANG) return null;
    return {
      c: c, t: Number(e && e.t) || 0,
      n: typeof (e && e.n) === 'string' ? e.n.slice(0, 80) : '',
      i: typeof (e && e.i) === 'string' ? e.i.slice(0, 8) : '',
      lang: LANG
    };
  }
  function normP(k, e) {
    var pp = String(k).split(':');
    if (pp[1] && pp[1] !== LANG) return null;
    var c = Math.max(0, Math.floor(Number(e && e.c) || 0));
    if (!c) return null;
    if (e && e.lang && e.lang !== LANG) return null;
    return {
      c: c, t: Number(e && e.t) || 0,
      title: typeof e.title === 'string' ? e.title.slice(0, 120) : (typeof e.n === 'string' ? e.n.slice(0, 120) : ''),
      cover: typeof e.cover === 'string' ? e.cover.slice(0, 240) : '',
      href: typeof e.href === 'string' ? e.href.slice(0, 240) : '',
      kind: (e && e.kind === 'webtoon') ? 'webtoon' : ((e && e.kind === 'book') ? 'book' : ''),
      lang: LANG
    };
  }
  function absorb(out, id, e) {
    if (!e) return;
    if (!out.items[id]) { out.items[id] = e; return; }
    var t = out.items[id];
    t.c = Math.max(t.c || 0, e.c || 0);
    t.t = Math.max(t.t || 0, e.t || 0);
    for (var f in e) {
      if (f === 'c' || f === 't') continue;
      if ((t[f] === undefined || t[f] === '' || t[f] === null) && e[f] !== undefined) t[f] = e[f];
    }
  }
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
        if (k.indexOf('s:') === 0) continue;         /* 대분류 제외 */
        var v = null;
        if (k.indexOf('f:') === 0) {
          /* #67772 — 자주 찾는 것은 세부 기능 7개만: 포괄 라벨 f:saju 는 저장소에서도 제거 */
          if (!FT[k.slice(2)]) { purged++; continue; }
          v = normGQF(k, e);
        }
        else if (k.indexOf('g:') === 0 || k.indexOf('q:') === 0) v = normGQF(k, e);
        else if (k.indexOf('p:') === 0) v = normP(k, e);
        if (v) out.items[k] = v;
      }
      if (o.msMerged) out.msMerged = 1;
    }
    if (purged) { try { localStorage.setItem(KEY, JSON.stringify(out)); } catch (eP) {} }
    /* 예전 Store 전용 키 → 공용 키로 1회 합치기 (책·웹툰 p: 항목 유실 0) */
    if (!out.msMerged) {
      try {
        var old2 = JSON.parse(localStorage.getItem(LEGACY_STORE_KEY) || 'null');
        if (old2 && old2.items && typeof old2.items === 'object') {
          var ks2 = Object.keys(old2.items);
          for (var j = 0; j < ks2.length; j++) {
            var k2 = String(ks2[j] || ''), e2 = old2.items[k2];
            if (!e2 || typeof e2 !== 'object' || k2.indexOf('p:') !== 0) continue;
            var v2 = normP(k2, e2);
            if (v2) absorb(out, k2, v2);
          }
          out.visits = Math.max(out.visits, Math.max(0, Math.floor(Number(old2.visits) || 0)));
          out.msMerged = 1;
          try { localStorage.setItem(KEY, JSON.stringify(out)); } catch (eS) {}
        }
      } catch (e2) {}
    }
    /* 옛 v1(언어 섞임) 기록 — 게임·퀴즈만 이 언어 키로 1회 이전 */
    if (!Object.keys(out.items).length && !out.visits) {
      try {
        var old1 = JSON.parse(localStorage.getItem('kn_recent_favs_v1') || 'null');
        if (old1 && old1.items && typeof old1.items === 'object') {
          var src1 = old1.items, added = false;
          var ks1 = Object.keys(src1);
          for (var m = 0; m < ks1.length; m++) {
            var k1 = String(ks1[m] || ''), e1 = src1[k1];
            if (!e1 || typeof e1 !== 'object') continue;
            var c1 = Math.max(0, Math.floor(Number(e1.c) || 0));
            if (!c1) continue;
            if (k1.indexOf('g:') === 0 || k1.indexOf('q:') === 0 || k1.indexOf('f:') === 0) {
              absorb(out, k1, { c: c1, t: Number(e1.t) || 0, n: '', i: typeof e1.i === 'string' ? e1.i.slice(0, 8) : '', lang: LANG });
              added = true;
            }
          }
          if (added) { out.visits = Math.max(out.visits, Math.max(0, Math.floor(Number(old1.visits) || 0))); }
        }
      } catch (e1) {}
    }
    return out;
  }
  var STATE = load();

  /* #67772 — 폰·PC·PWA 아이콘은 localStorage 가 기기·오리진별로 따로 놀므로, 이메일 로그인 상태면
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
      if (k.indexOf('f:') === 0 && !FT[k.slice(2)]) continue;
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
          try { render(); boostFrequent(); } catch (eR) {}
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

  function bump(id, name, ico) {
    if (!id) return;
    var e = STATE.items[id] || (STATE.items[id] = { c: 0, t: 0, n: '', i: '' });
    e.c = Math.min(9999, (Number(e.c) || 0) + 1);
    e.t = Date.now();
    if (name) e.n = String(name).slice(0, 80);
    if (ico) e.i = String(ico).slice(0, 8);
    e.lang = LANG;
    save();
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
    render(); boostFrequent();
  }
  function recordQuiz(qid, srcEl) {
    var id = safeId(qid);
    if (!id) return;
    var card = quizOf(id) || srcEl;
    var name = card && card.querySelector ? txt(card.querySelector('.gcard__title')) : '';
    var ico = card && card.querySelector ? txt(card.querySelector('.gcard__ico')) : '';
    bump('q:' + id, name, ico);
    render(); boostFrequent();
  }
  function recordFTool(fid) {
    if (!FT[fid]) return;
    bump('f:' + fid, ftLabel(fid), ftIco(fid));
    render();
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
      /* unified-4tab-vault-patch — 사주·운세 탭 세부 기능 기록 (요약/정밀/AI상담/오늘의운세/타로/궁합/커뮤니티만) */
      if (t.closest) {
        if (t.closest('.cm-promo, a[href*="/community/"]')) { recordFTool('community'); return; }
        if (t.closest('[data-consult-feature], .ac-feature__btn, .ac-promo, a[href*="consult"]')) { recordFTool('consult'); return; }
        if (t.closest('#fx-unlock-btn, [data-fx="unlock"]')) { recordFTool('detail'); return; }
        if (t.closest('a.toc__btn[href="#panel-today"]')) { recordFTool('today'); return; }
        if (t.closest('#sec-partner a, #aff-cta, a.toc__btn[href="#sec-partner"]')) { recordFTool('compat'); return; }
        var tt = t.closest('.tooltab[data-tool]');
        if (tt && tt.getAttribute('data-tool') === 'tarot') { recordFTool('tarot'); return; }
      }
      /* 허브의 운세 도구 링크(data-xentry·data-fortune-entry)는 도착 페이지에서 1회 기록되므로 여기서는 세지 않는다(중복 카운트 방지) */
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
    '.rfs__empty{margin:0;padding:10px 6px;text-align:center;font-size:clamp(12.5px,3.2vw,14px);font-weight:700;color:#334155;line-height:1.45;word-break:keep-all;overflow-wrap:anywhere}',
    '.rfs__row--solo{justify-content:center}',
    '.rfs__row--solo .rfs__chip{flex:0 1 calc((100% - 24px) / 4);max-width:calc((100% - 24px) / 4)}',
    '.rfs__chip{flex:1 1 0;max-width:calc((100% - 24px) / 4);min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-height:56px;padding:6px 5px;margin:0;border:1.5px solid #C5D4EE;border-radius:12px;background:#F3F6FB;color:#10368B!important;text-decoration:none!important;font:inherit;font-weight:800;cursor:pointer;text-align:center;line-height:1.2;-webkit-tap-highlight-color:transparent;transition:background .12s,border-color .12s}',
    '.rfs__chip:hover{background:#FFFFFF;border-color:#10368B}',
    '.rfs__chip--vault{background:#FFFFFF!important;border:2px solid #10368B!important;color:#10368B!important;box-shadow:0 1px 0 rgba(16,54,139,.12);}',
    '.rfs__chip--vault .rfs__t{color:#10368B!important;font-weight:900;}',

    '@media (max-width:430px){.rfs__chip--vault .rfs__t{-webkit-line-clamp:3;font-size:10.5px;letter-spacing:-.02em}}',

    '@media (max-width:600px){.rfs__empty{padding-right:56px}}',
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
    '@media (max-width:360px){.rfs__row{gap:5px}.rfs__chip{max-width:calc((100% - 15px) / 4);min-height:52px;padding:5px 3px;gap:2px}.rfs__t{font-size:10.5px}.rfs__row--solo .rfs__chip{flex-basis:calc((100% - 15px) / 4);max-width:calc((100% - 15px) / 4)}}'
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

  /* 탭별로 그 탭의 것만 — GAMEOK 은 g:, 사주·운세는 f: (섞지 않는다) */
  function itemInfo(id) {
    var e = STATE.items[id];
    if (!e || !(e.c > 0)) return null;
    if (MODE === 'game') {
      if (id.indexOf('g:') !== 0) return null;
      var gid = id.slice(2);
      var card = cardOf(gid);
      var title = card ? txt(card.querySelector('.gcard__title')) : '';
      var ico = card ? txt(card.querySelector('.gcard__ico')) : '';
      if (!title && e.n) title = e.n;
      if (!title) return null;
      return { kind: 'game', id: gid, ico: ico || e.i || '🎮', title: title, c: e.c, t: e.t };
    }
    if (MODE === 'fortune') {
      if (id.indexOf('f:') !== 0) return null;
      var fid = id.slice(2);
      if (!FT[fid]) return null;
      return { kind: 'ftool', id: fid, ico: ftIco(fid), title: ftLabel(fid), href: toolUrl(fid), c: e.c, t: e.t };
    }
    return null;
  }

  function openItem(info) {
    try {
      if (info.kind === 'game') {
        if (window.KP && typeof window.KP.openDetail === 'function') { window.KP.openDetail(info.id); return; }
        var card = cardOf(info.id);
        if (card) card.click();
      }
    } catch (e) {}
  }

  function render() {
    try {
      ensureCss();
      var host = document.getElementById(MOUNT_ID) || mountHost();
      if (!host) return;
      var list = [];
      var ids = Object.keys(STATE.items);
      for (var i = 0; i < ids.length; i++) {
        var info = itemInfo(ids[i]);
        if (info) list.push(info);
      }
      list.sort(function (a, b) { return (b.c - a.c) || (b.t - a.t); });
      list = list.slice(0, MAX);
      /* unified-4tab-vault-patch — 게임·사주·운세 탭 모두 맨 끝 고정 「🗂️ 내 보관함」 칩 노출 */
      var vault = true;
      /* 2026-12-24 v3 (#66878) — 즐겨찾기가 없어도(게임·운세 모두) 박스를 늘 보여 주고, 비면 따뜻한 1줄 안내 */

      var box = document.createElement('div');
      box.className = 'rfs__box kcx-shortcuts';
      var head = document.createElement('div');
      head.className = 'rfs__head';
      var b = document.createElement('b');
      b.className = 'rfs__title';
      b.textContent = TITLE[LANG] || TITLE.en;
      head.appendChild(b);
      box.appendChild(head);
      var actions = document.createElement('div');
      actions.className = 'kcx-pillwrap';
      head.appendChild(actions);

      var row = document.createElement('div');
      row.className = 'rfs__row';

      list.forEach(function (info) {
        var chip;
        if (info.kind === 'ftool') {
          chip = document.createElement('a');
          chip.className = 'rfs__chip';
          chip.setAttribute('href', info.href);
          chip.setAttribute('data-rfs-item', 'f:' + info.id);
          chip.addEventListener('click', function () {
            bump('f:' + info.id, info.title, info.ico); render();
          });
        } else {
          chip = document.createElement('button');
          chip.type = 'button';
          chip.className = 'rfs__chip';
          chip.setAttribute('data-rfs-item', 'g:' + info.id);
          chip.addEventListener('click', function () {
            bump('g:' + info.id, info.title, info.ico);
            render(); openItem(info);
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
      /* 2026-12-24 — '내가 자주 찾는 것' 맨 끝에 고정 「🗂️ 내 보관함」 칩 (통합 2탭 /store/vault/) */
      if (vault) {
        var vc = document.createElement('a');
        vc.className = 'rfs__chip rfs__chip--vault';
        vc.setAttribute('href', vaultHref());
        vc.setAttribute('data-rfs-vault', '1');
        vc.setAttribute('title', VAULT_LABEL[LANG] || VAULT_LABEL.en);
        var vic = document.createElement('span'); vic.className = 'rfs__ico'; vic.setAttribute('aria-hidden', 'true'); vic.textContent = '🗂️';
        var vtt = document.createElement('span'); vtt.className = 'rfs__t'; vtt.textContent = VAULT_LABEL[LANG] || VAULT_LABEL.en;
        vc.appendChild(vic); vc.appendChild(vtt);
        actions.appendChild(vc);
      }
      if (!list.length) {
        var em = document.createElement('p');
        em.className = 'rfs__empty';
        em.setAttribute('data-rfs-empty', '1');
        em.textContent = ((EMPTY[MODE] || EMPTY.game)[LANG]) || EMPTY.game.en;
        head.insertBefore(em, actions);
      }
      if (row.childNodes.length) box.appendChild(row);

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

  /* 사주·운세 세부 도구 페이지를 실제로 열면 그 도구를 1회 사용으로 기록 */
  function recordCurrentTool() {
    try {
      var p = String(location.pathname || '');
      /* unified-4tab-vault-patch — 포괄 라벨(사주·운세)·두뇌·지원금은 기록하지 않는다. 세부 기능만 */
      if (/\/tarot(\/|$)/.test(p)) { if ((location.hash || '') !== '#dream') recordFTool('tarot'); }
      else if (/\/fortune\/[a-z]{2}\/consult(\/|$)/.test(p)) recordFTool('consult');
      else if (/\/consult(\/|$)/.test(p) && /\/fortune\//.test(p)) recordFTool('consult');
      else if (/\/community(\/|$)/.test(p)) recordFTool('community');
    } catch (e) {}
  }

  /* unified-4tab-vault-patch — 요약 보기(무료 결과 표시) · 정밀 분석(fx:unlock) 을 실제 행동에만 기록 */
  function hookFortuneActions() {
    try {
      var f = document.getElementById('fortune-form');
      if (f && !f.getAttribute('data-rf-hooked')) {
        f.setAttribute('data-rf-hooked', '1');
        f.addEventListener('submit', function () {
          setTimeout(function () {
            var r = document.getElementById('report');
            if (r && !r.hidden && r.childNodes && r.childNodes.length) { recordFTool('summary'); render(); }
          }, 900);
        });
      }
      if (!window.__rfFxHooked) {
        window.__rfFxHooked = true;
        document.addEventListener('fx:unlock', function () { recordFTool('detail'); render(); });
      }
    } catch (e) {}
  }

  function boot() {
    try {
      ensureCss();
      STATE.visits = Math.min(999999, (STATE.visits || 0) + 1);
      save();
      mountHost();
      recordCurrentTool();
      hookFortuneActions();
      render();
      boostFrequent();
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

  /* unified-4tab-vault-patch — 게임 허브에서 [♡ 보관함에 담기] 토글(vault-save.js) 로드 */
  try {
    if (/^\/(?:play\/)?(ko|en|ja|zh|de|fr|es)\/(?:index\.html)?$/.test(String(location.pathname || ''))) {
      if (!window.__KN_VAULT_SAVE__ && !document.getElementById('kn-vault-save-js')) {
        var _vs = document.createElement('script');
        _vs.id = 'kn-vault-save-js';
        _vs.src = 'https://korenart.kr/store/assets/js/vault-save.js?v=20261224uf1';
        _vs.defer = true;
        (document.head || document.documentElement).appendChild(_vs);
      }
    }
  } catch (e) {}
  /* == unified-4tab-vault-patch end == */
})();
