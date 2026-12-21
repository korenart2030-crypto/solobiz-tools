/* KORENART PLAY — core (뷰 전환·스테이지·광고/제휴·진행 저장·공용 UI) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP = {};
  KP.lang = window.KP_LANG || 'ko';
  KP.T = window.KP_T || {};
  KP.data = window.KP_DATA || {};
  KP.games = {};

  /* ---------- 기본 유틸 ---------- */
  KP.t = function (k, vars) {
    var s = (KP.T[k] != null) ? KP.T[k] : k;
    if (vars) for (var x in vars) s = s.split('{' + x + '}').join(vars[x]);
    return s;
  };
  KP.track = function (name, params) {
    try {
      if (typeof window.gtag === 'function') {
        var p = params ? Object.assign({}, params) : {};
        p.play_lang = KP.lang;
        window.gtag('event', name, p);
      }
    } catch (e) {}
  };
  KP.rng = function (seed) {
    var a = (seed >>> 0) || 1;
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  };
  KP.shuffle = function (arr, rnd) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(rnd() * (i + 1));
      var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
    }
    return arr;
  };
  KP.h = function (tag, attrs, kids) {
    var el = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      var v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'text') el.textContent = v;
      else if (k === 'html') el.innerHTML = v;
      else if (k === 'style') el.style.cssText = v;
      else if (k.indexOf('on') === 0 && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else if (k === 'disabled' || k === 'hidden' || k === 'selected' || k === 'checked') { if (v) el.setAttribute(k, ''); }
      else el.setAttribute(k, v);
    }
    if (kids != null) {
      (Array.isArray(kids) ? kids : [kids]).forEach(function (c) {
        if (c == null || c === false) return;
        el.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode('' + c) : c);
      });
    }
    return el;
  };
  KP.clear = function (node) { while (node && node.firstChild) node.removeChild(node.firstChild); return node; };

  /* ---------- 진행 저장 ---------- */
  KP.progress = {
    key: function (id) { return 'knplay_' + KP.lang + '_' + id; },
    get: function (id) { try { var v = parseInt(localStorage.getItem(this.key(id)) || '0', 10); return isFinite(v) && v >= 0 ? v : 0; } catch (e) { return 0; } },
    set: function (id, v) { try { localStorage.setItem(this.key(id), String(v)); } catch (e) {} }
  };

  /* ---------- 타임어택 카운트다운 타이머 바 (마지막 5초 째깍 SFX · 시간 초과 콜백) ---------- */
  KP.raceTimer = function (opts) {
    var total = Math.max(1, Number(opts && opts.seconds) || 30);
    var ended = false, lastTickSec = -1, iv = 0, t0 = Date.now();
    var bar = KP.h('div', { class: 'tbar', 'data-kp-tbar': '1', role: 'timer', 'aria-label': 'timer' }, [
      KP.h('div', { class: 'tbar__fill' }),
      KP.h('span', { class: 'tbar__txt' })
    ]);
    var fill = bar.querySelector('.tbar__fill'), txt = bar.querySelector('.tbar__txt');
    function paint(remain) {
      var r = Math.max(0, remain), pct = Math.max(0, Math.min(100, (r / total) * 100));
      fill.style.width = pct.toFixed(1) + '%';
      var s = Math.ceil(r);
      txt.textContent = '⏱ ' + Math.floor(s / 60) + ':' + (s % 60 < 10 ? '0' : '') + (s % 60);
      bar.classList.toggle('is-low', r <= 5.001);
      bar.classList.toggle('is-mid', r > 5.001 && r <= total * 0.4);
      bar.setAttribute('data-remain', String(Math.ceil(r)));
    }
    function stop() { if (ended) return; ended = true; clearInterval(iv); }
    function step() {
      if (ended) return;
      var remain = total - (Date.now() - t0) / 1000;
      if (remain <= 0) {
        paint(0); stop();
        if (KP.sfx) KP.sfx.play('timeup');
        if (opts && opts.onTimeout) { try { opts.onTimeout(); } catch (e) {} }
        return;
      }
      paint(remain);
      var sec = Math.ceil(remain);
      if (remain <= 5.001 && sec !== lastTickSec) { lastTickSec = sec; if (KP.sfx) KP.sfx.play('tick'); }
    }
    paint(total);
    iv = setInterval(step, 100);
    return { el: bar, stop: stop, remaining: function () { return Math.max(0, total - (Date.now() - t0) / 1000); }, total: total };
  };

  /* ---------- 책 열람권: 게임 난이도 그룹(초급·중급·고급·최고난도) 완주 → korenart.kr 서재로 유도 ---------- */
  KP.tickets = (function () {
    var KEY = 'knplay_tickets_v1';
    var REWARD = [1, 1, 3, 3]; /* 초급 +1 · 중급 +1 · 고급 +3 · 최고난도(보너스) +3 */
    function load() {
      var o = null;
      try { o = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { o = null; }
      if (!o || typeof o !== 'object') o = { count: 0, granted: {}, cleared: {} };
      if (!o.granted) o.granted = {};
      if (!o.cleared) o.cleared = {};
      if (!o.count) o.count = 0;
      return o;
    }
    function save(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
    function storeUrl() { return 'https://korenart.kr/store/' + (KP.lang || 'ko') + '/'; }
    /* korenart.kr 스토어와 공용인 책 무료 열람권함(korenart_pickle_bonus_v1)과 동기화 */
    var K_SHARED = 'korenart_pickle_bonus_v1';
    function sharedRemaining() {
      try {
        var o = JSON.parse(localStorage.getItem(K_SHARED) || 'null');
        if (!o) return 0;
        if (typeof o === 'number') return o;
        var cur = Number(o.remaining) || 0;
        if (o.at && (Date.now() - Number(o.at)) > 30 * 24 * 60 * 60 * 1000) cur = 0;
        return Math.max(0, cur);
      } catch (e) { return 0; }
    }
    function addShared(n) {
      try { localStorage.setItem(K_SHARED, JSON.stringify({ remaining: sharedRemaining() + n, at: Date.now() })); } catch (e) {}
    }
    function total() { return Math.max(load().count || 0, sharedRemaining()); }
    function refreshHeader(bump) {
      try {
        if (typeof document === 'undefined') return;
        var n = total();
        var els = document.querySelectorAll('[data-ticket-count]');
        for (var i = 0; i < els.length; i++) {
          els[i].textContent = KP.t('tkHeader', { n: n });
          els[i].classList.toggle('has-tickets', n >= 1); /* 1장 이상이면 반짝이는 하이라이트로 시선 끌기 */
          if (els[i].tagName === 'A') els[i].setAttribute('href', storeUrl());
          if (bump) { els[i].classList.remove('is-bump'); void els[i].offsetWidth; els[i].classList.add('is-bump'); }
        }
      } catch (e) {}
    }
    function isGranted(gameId, g) { return !!load().granted[gameId + ':' + g]; }
    function clearedArr(o, gameId) {
      if (!o.cleared[gameId]) {
        var meta = KP.stageMeta(gameId) || { stages: [] };
        var ttl = meta.stages.length;
        var prog = KP.progress ? KP.progress.get(gameId) : 0; /* 기존 진행 기록 이어받기 */
        var n = Math.min(prog, Math.max(0, ttl - 1));
        var arr = [];
        for (var i = 0; i < n; i++) arr.push(i);
        o.cleared[gameId] = arr;
      }
      return o.cleared[gameId];
    }
    function checkGroup(gameId, stageIdx) {
      var meta = KP.stageMeta(gameId); if (!meta || !meta.stages) return null;
      var st = meta.stages[stageIdx]; if (!st) return null;
      var g = st.g, idxs = [];
      for (var i = 0; i < meta.stages.length; i++) if (meta.stages[i].g === g) idxs.push(i);
      var o = load(), arr = clearedArr(o, gameId);
      if (arr.indexOf(stageIdx) < 0) arr.push(stageIdx);
      var all = idxs.every(function (x) { return arr.indexOf(x) >= 0; });
      save(o);
      if (!all) return null;
      var key = gameId + ':' + g;
      if (o.granted[key]) return null; /* 같은 게임·같은 난이도 그룹은 1회만 */
      var reward = REWARD[g] != null ? REWARD[g] : 0;
      o.granted[key] = { t: Date.now(), r: reward };
      o.count = (o.count || 0) + reward;
      save(o);
      var glabel = (meta.groups[g] && meta.groups[g].label) || '';
      addShared(reward);
      refreshChips(gameId, g);
      refreshHeader(true);
      try { if (KP.track) KP.track('ticket_grant', { game_id: gameId, group: g, reward: reward, total: o.count }); } catch (e) {}
      return { gameId: gameId, g: g, reward: reward, total: o.count, groupLabel: glabel, bonus: g >= 3 };
    }
    function refreshChips(gameId, g) {
      try {
        if (typeof document === 'undefined') return;
        var els = document.querySelectorAll('.ticketchip[data-ticket-game="' + gameId + '"][data-ticket-chip="' + g + '"]');
        for (var i = 0; i < els.length; i++) { els[i].setAttribute('data-ticket-got', '1'); els[i].classList.add('is-got'); els[i].textContent = KP.t('tkChipGot'); }
      } catch (e) {}
    }
    function pwaInstalled() {
      try {
        if (KP.pwa && KP.pwa.isStandalone && KP.pwa.isStandalone()) return true;
        if (KP.pwa && KP.pwa.alreadyInstalled) return !!KP.pwa.alreadyInstalled();
        return localStorage.getItem('knplay_installed_v1') === '1';
      } catch (e) { return false; }
    }
    function pwaBlock(gameId) {
      if (pwaInstalled()) return null;
      return KP.h('div', { class: 'ticketpwa', 'data-ticket-pwa': '1' }, [
        KP.h('p', { class: 'ticketpwa__txt', text: KP.t('tkPwaText') }),
        KP.h('button', { class: 'btn btn--gold ticketpwa__btn', type: 'button', 'data-ticket-install': '1',
          onclick: function () { try { if (KP.track) KP.track('ticket_pwa_install_click', { game_id: gameId || '' }); } catch (e) {} if (KP.pwa && KP.pwa.openModal) KP.pwa.openModal(); } }, KP.t('tkPwaBtn'))
      ]);
    }
    function banner(grant) {
      var title = KP.t(grant.bonus ? 'tkGrantBonus' : 'tkGrantTitle', { group: grant.groupLabel, n: grant.reward });
      return KP.h('div', { class: 'ticketbox' + (grant.bonus ? ' ticketbox--bonus' : ''), 'data-ticket-grant': '1', 'data-ticket-game': grant.gameId, 'data-ticket-group': String(grant.g) }, [
        KP.h('b', { class: 'ticketbox__title', text: title }),
        KP.h('span', { class: 'ticketbox__total', 'data-ticket-total': '1', text: '📚 ' + KP.t('tkGrantTotal', { n: total() }) }),
        KP.h('a', { class: 'btn btn--book ticketbox__cta', href: storeUrl(), target: '_blank', rel: 'noopener', 'data-ticket-cta': '1',
          onclick: function () { try { if (KP.track) KP.track('ticket_cta_click', { game_id: grant.gameId, group: grant.g }); } catch (e) {} } }, KP.t('tkGrantCta')),
        KP.h('small', { class: 'ticketbox__note', text: KP.t('tkGrantNote') }),
        pwaBlock(grant.gameId)
      ].filter(Boolean));
    }
    /* 이메일 등록(+1장) — 통합 회원 DB(korenart.kr Worker)와 같은 토큰·같은 열람권함 사용 */
    function grantEmailSignup(email) {
      var em = String(email || '').trim().toLowerCase();
      var o = load(), key = 'email:' + (em || 'anon');
      if (o.granted[key]) return null;
      o.granted[key] = { t: Date.now(), r: 1, type: 'email' };
      o.count = (o.count || 0) + 1;
      save(o);
      addShared(1);
      refreshHeader(true);
      try {
        var tk = (KP.gate && KP.gate.token) ? KP.gate.token() : '';
        if (tk) fetch('https://korenart-reviews-api.korenart2030.workers.dev/api/member', { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ action: 'play_unlock', token: tk, method: 'email_ticket', game_id: '', lang: KP.lang }) }).catch(function () {});
      } catch (e) {}
      try { if (KP.track) KP.track('ticket_grant', { source: 'email_signup', reward: 1, total: total() }); } catch (e) {}
      return { reward: 1, total: total(), email: em, type: 'email' };
    }
    /* 이메일 등록 보상 플로팅 배너(자동 사라짐) */
    function flash(grant) {
      try {
        var old = document.getElementById('kp-ticket-flash');
        if (old && old.parentNode) old.parentNode.removeChild(old);
        var box = KP.h('div', { id: 'kp-ticket-flash', class: 'ticketbox ticketbox--flash', 'data-ticket-flash': '1', role: 'status' }, [
          KP.h('button', { class: 'ticketbox__x', type: 'button', 'aria-label': KP.t('tkClose'), onclick: function () { if (box.parentNode) box.parentNode.removeChild(box); } }, '✕'),
          KP.h('b', { class: 'ticketbox__title', text: KP.t('tkEmailGrant') }),
          KP.h('span', { class: 'ticketbox__total', text: '📚 ' + KP.t('tkGrantTotal', { n: grant.total }) }),
          KP.h('a', { class: 'btn btn--book ticketbox__cta', href: storeUrl(), target: '_blank', rel: 'noopener', 'data-ticket-cta': '1' }, KP.t('tkGrantCta'))
        ]);
        document.body.appendChild(box);
        setTimeout(function () { if (box.parentNode) box.parentNode.removeChild(box); }, 9000);
        return box;
      } catch (e) { return null; }
    }
    function groupChip(gameId, g) {
      var n = REWARD[g]; if (!n) return null;
      var got = isGranted(gameId, g);
      return KP.h('span', { class: 'ticketchip' + (got ? ' is-got' : ''), 'data-ticket-chip': String(g), 'data-ticket-game': gameId, 'data-ticket-got': got ? '1' : '0',
        text: got ? KP.t('tkChipGot') : KP.t('tkChip', { n: n }) });
    }
    /* 5탄 — 1:1 친선 대결 승리(+1)·친구 초대(+10) 보상 가산 · 열람권 1장 소모(냥 충전) */
    function add(n, tag) {
      n = Math.round(Number(n) || 0); if (n <= 0) return total();
      var o = load(); o.count = (o.count || 0) + n; save(o); addShared(n); refreshHeader(true);
      try { if (KP.track) KP.track('ticket_grant', { source: tag || 'game', reward: n, total: total() }); } catch (e) {}
      return total();
    }
    function spend(n) {
      n = Math.round(Number(n) || 0); if (n <= 0) return true;
      var o = load(), cur = Math.max(0, o.count || 0), sh = sharedRemaining();
      if (Math.max(cur, sh) < n) return false;
      o.count = Math.max(0, cur - n); save(o);
      try { localStorage.setItem(K_SHARED, JSON.stringify({ remaining: Math.max(0, sh - n), at: Date.now() })); } catch (e) {}
      refreshHeader(true);
      try { if (KP.track) KP.track('ticket_spend', { reward: n, total: total() }); } catch (e) {}
      return true;
    }
    return { KEY: KEY, REWARD: REWARD, load: load, total: total, sharedRemaining: sharedRemaining, isGranted: isGranted, checkGroup: checkGroup, banner: banner, groupChip: groupChip, storeUrl: storeUrl, grantEmailSignup: grantEmailSignup, flash: flash, refreshHeader: refreshHeader, pwaInstalled: pwaInstalled, add: add, spend: spend };
  })();

  /* ---------- 전 게임·전 단계 실시간 도전/성공/실패 카운터 (Worker + D1: /api/play/stat · /api/play/stats) ---------- */
  KP.stats = (function () {
    var API = window.KORENART_PLAY_STATS_URL || 'https://korenart-reviews-api.korenart2030.workers.dev/api/play';
    var cache = {}, loaded = false, loading = null;
    function fmtPct(p) { var n = Math.round((Number(p) || 0) * 10) / 10; return (n % 1 === 0) ? String(n) : String(n); }
    function empty() { return { attempts: 0, wins: 0, losses: 0, win_rate: 0 }; }
    function get(g, s0) { var r = cache[g] && cache[g][String(s0 + 1)]; return r || empty(); }
    function put(g, s1, v) {
      cache[g] = cache[g] || {};
      cache[g][String(s1)] = { attempts: +v.attempts || 0, wins: +v.wins || 0, losses: +v.losses || 0,
        win_rate: +v.win_rate || (v.attempts ? Math.round(v.wins / v.attempts * 1000) / 10 : 0) };
    }
    function load(force) {
      if (loaded && !force) return Promise.resolve(cache);
      if (loading && !force) return loading;
      loading = fetch(API + '/stats', { method: 'GET', cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) {
        if (!j || !j.ok || !j.data || !j.data.stats) return cache;
        cache = {};
        var st = j.data.stats;
        for (var g in st) { if (!Object.prototype.hasOwnProperty.call(st, g)) continue; for (var k in st[g]) put(g, k, st[g][k]); }
        loaded = true; loading = null; refreshUI(); return cache;
      }).catch(function () { loading = null; return cache; });
      return loading;
    }
    function record(g, s0, result) {
      if (result !== 'win' && result !== 'loss') return get(g, s0);
      var s1 = s0 + 1, r = get(g, s0);
      var cur = { attempts: r.attempts + 1, wins: r.wins + (result === 'win' ? 1 : 0), losses: r.losses + (result === 'loss' ? 1 : 0) };
      cur.win_rate = cur.attempts ? Math.round(cur.wins / cur.attempts * 1000) / 10 : 0;
      put(g, s1, cur); refreshUI();
      try {
        fetch(API + '/stat', { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ game_id: g, stage: s1, result: result }), keepalive: true })
          .then(function (x) { return x.json(); }).then(function (j) {
            if (j && j.ok && j.data) { put(j.data.game_id || g, j.data.stage || s1, j.data); refreshUI(); }
          }).catch(function () {});
      } catch (e) {}
      if (KP.track) KP.track('stage_result', { game_id: g, stage: s1, result: result });
      return cur;
    }
    function vars(r) { return { a: r.attempts, w: r.wins, l: r.losses, p: fmtPct(r.win_rate) }; }
    function text(g, s0) { var r = get(g, s0); if (!r.attempts) return KP.t('statNone'); return KP.t('statLine', vars(r)); }
    function shortText(g, s0) { var r = get(g, s0); return KP.t('statShort', { a: r.attempts, w: r.wins }); }
    function resultText(g, s0) { return KP.t('statResultLine', vars(get(g, s0))); }
    function setEl(el) {
      var g = el.getAttribute('data-kp-stat'), s0 = parseInt(el.getAttribute('data-kp-stat-stage') || '1', 10) - 1;
      var mode = el.getAttribute('data-kp-stat-mode') || 'line';
      el.textContent = (mode === 'short') ? shortText(g, s0) : ((mode === 'result') ? resultText(g, s0) : text(g, s0));
    }
    function refreshUI() { var els = document.querySelectorAll('[data-kp-stat]'); for (var i = 0; i < els.length; i++) setEl(els[i]); }
    function box(g, s0) {
      var b = KP.h('b', { class: 'resultstats__v', 'data-kp-stat': g, 'data-kp-stat-stage': String(s0 + 1), 'data-kp-stat-mode': 'result', text: resultText(g, s0) });
      return KP.h('div', { class: 'resultstats', 'data-kp-statbox': '1' }, [
        KP.h('small', { class: 'resultstats__t', text: KP.t('statResultTitle') }), b
      ]);
    }
    return { load: load, record: record, get: get, text: text, shortText: shortText, resultText: resultText, refresh: refreshUI, box: box };
  })();

  /* ---------- 무료 잠금해제 게이트 (초반 2스테이지 자유 플레이 → 이메일 / AI 제휴 2단계 선택) ----------
     ① 이메일 미등록: '이메일 1초 등록 → 이 게임 끝까지 무료' + '피클(KO)/글로벌 AI(EN·JA·ZH) 무료 가입 → 전 게임 평생 무료'
     ② 이메일 등록됨(다른 게임에 재진입): 이메일 칸 없이 AI 무료 가입 선택지만
     · 회원 DB는 korenart.kr 스토어와 같은 Worker(/api/member)·같은 토큰 키(korenart_member_token_v1)를 그대로 쓴다.
     · 애드센스와는 완전히 분리: 이 잠금 창 안에는 AdSense 슬롯을 두지 않는다(제휴 추천만). */
  KP.gate = (function () {
    var FREE = 2;
    var K_TOKEN = 'korenart_member_token_v1', K_EMAIL = 'knplay_member_email_v1';
    var K_GAMES = 'knplay_unlocked_games_v1', K_AI = 'knplay_ai_unlocked_v1', K_WAIT = 'knplay_ai_wait_v1';
    var K_PASS = 'knplay_allgames_pass_v1';   /* 설치 보상: 전 게임 10판 프리패스 {left, at} */
    var API = (window.KORENART_MEMBER_API_URL || 'https://korenart-reviews-api.korenart2030.workers.dev/api/member');
    var WAIT_MS = 20000;
    var modal = null, pending = null, aiBtn = null, msg2 = null, listenersOn = false;
    function g(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
    function s(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
    function token() { return g(K_TOKEN) || g('knplay_token_v1'); }
    function email() { return g(K_EMAIL); }
    function isAi() { return g(K_AI) === '1'; }
    function unlockedGames() { try { var a = JSON.parse(g(K_GAMES) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
    function isRegistered() { return !!(token() || email()); }
    function isGameUnlocked(id) { return isAi() || unlockedGames().indexOf(id) >= 0; }
    function passLeft() { try { var o = JSON.parse(g(K_PASS) || '{}'); return Math.max(0, Number(o.left) || 0); } catch (e) { return 0; } }
    function usePass() { var n = passLeft(); if (n <= 0) return 0; n--; s(K_PASS, JSON.stringify({ left: n, at: Date.now() })); return n; }
    function isStageLocked(id, idx) { return idx >= FREE && !isGameUnlocked(id) && passLeft() <= 0; }
    function consumePass(id, idx) {
      if (idx >= FREE && !isGameUnlocked(id) && passLeft() > 0) {
        var n = usePass();
        KP.toast(KP.t('passUsed', { n: n }));
        KP.track('pass_used', { game_id: id, stage: idx + 1, left: n });
      }
    }
    function unlockGame(id) { var a = unlockedGames(); if (a.indexOf(id) < 0) { a.push(id); s(K_GAMES, JSON.stringify(a)); } }
    function unlockAll() { s(K_AI, '1'); try { localStorage.removeItem(K_WAIT); } catch (e) {} }
    /* 서버 DB(korenart.kr Worker members)에도 보상 상태를 남긴다 — 토큰이 있을 때만, 실패해도 로컬은 유지 */
    function persist(method, gameId) {
      var tk = token(); if (!tk) return;
      apiPost('play_unlock', { token: tk, method: method, game_id: gameId || '', lang: KP.lang }).catch(function () {});
    }
    function maskEmail(e) { if (!e || e.indexOf('@') < 0) return e || ''; var p = e.split('@'); return p[0].slice(0, 2) + '***@' + p[1]; }
    function apiPost(action, payload) {
      var body = JSON.stringify(Object.assign({ action: action }, payload || {}));
      return fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: body, redirect: 'follow' })
        .then(function (r) { return r.text(); })
        .then(function (t) { var j = null; try { j = JSON.parse(t); } catch (e) {} if (!j || typeof j !== 'object') throw { code: 'SERVER_ERROR' }; if (j.ok === true) return j.data || {}; throw (j.error || { code: 'SERVER_ERROR' }); });
    }

    function onChange() {
      if (document.visibilityState === 'hidden') return;
      var t = parseInt(g(K_WAIT) || '0', 10);
      if (!t || !modal || isAi()) return;
      var elapsed = Date.now() - t;
      if (elapsed >= WAIT_MS) {
        unlockAll();
        persist('ai_all', pending ? pending.id : '');
        KP.track('gate_unlock', { method: 'ai', partner: (KP.data.aiGate || {}).partner || '', from: pending ? pending.id : '' });
        KP.toast(KP.t('gateAiOk'));
        if (typeof window.__kpOnUnlock === 'function') { try { window.__kpOnUnlock(); } catch (e) {} }
        finish(true);
        if (!isRegistered()) { try { renderKeepBar(); } catch (e) {} if (KP.track) KP.track('keep_bar_view', { cta: 'email-keep' }); }
      } else if (elapsed >= 500 && msg2) {
        msg2.textContent = KP.t('gateAiFast');
      }
    }
    function bindListeners() {
      if (listenersOn) return; listenersOn = true;
      document.addEventListener('visibilitychange', onChange);
      window.addEventListener('focus', onChange);
      window.addEventListener('pageshow', onChange);
    }

    function finish(unlocked) {
      var p = pending; pending = null;
      if (modal && modal.parentNode) modal.parentNode.removeChild(modal);
      modal = null; aiBtn = null; msg2 = null;
      try { document.body.classList.remove('gate-open'); } catch (e) {}
      if (unlocked && p && typeof p.cb === 'function') p.cb();
    }

    function open(gameId, stageIdx, cb) {
      var gate = KP.data.aiGate || { partner: 'AI', url: '#' };
      var partner = gate.partner || 'AI';
      var registered = isRegistered();
      if (modal) finish(false);
      pending = { id: gameId, stage: stageIdx, cb: cb };
      var n = stageIdx + 1;
      var box = KP.h('div', { class: 'gate__box', role: 'dialog', 'aria-modal': 'true' });
      box.appendChild(KP.h('button', { class: 'gate__x', type: 'button', 'aria-label': KP.t('gateClose'), onclick: function () { finish(false); } }, '✕'));
      box.appendChild(KP.h('h2', { class: 'gate__h', text: KP.t(registered ? 'gate2Title' : 'gateH1', { n: n }) }));
      box.appendChild(KP.h('p', { class: 'gate__sub', text: KP.t(registered ? 'gate2Sub' : 'gateSub', { n: n, email: maskEmail(email()), partner: partner }) }));
      if (!registered) {
        /* 1차 관문 — 기본 선택: 이메일 1초 등록 → 지금 하는 이 게임 끝까지 무료 */
        var msg = KP.h('div', { class: 'gate__msg', 'aria-live': 'polite' });
        var input = KP.h('input', { class: 'gate__input', type: 'email', inputmode: 'email', autocomplete: 'email', placeholder: KP.t('gateEmailPlaceholder'), 'aria-label': KP.t('gateEmailPlaceholder') });
        var btn = KP.h('button', { class: 'btn btn--primary gate__mailbtn', type: 'submit' }, KP.t('gateEmailBtn'));
        var form = KP.h('form', { class: 'gate__form', novalidate: 'novalidate' }, [input, btn]);
        var optMail = KP.h('div', { class: 'gate__opt gate__opt--mail' }, [
          KP.h('b', { text: KP.t('gateEmailTitle') }),
          KP.h('small', { class: 'gate__keep', text: KP.t('gateKeepHint') }),
          form, KP.h('small', { class: 'gate__note', text: KP.t('gateEmailNote') }), msg
        ]);
        box.appendChild(optMail);
        box.appendChild(KP.h('div', { class: 'gate__or', text: KP.t('gateOr') }));
        form.addEventListener('submit', function (ev) {
          ev.preventDefault();
          var em = String(input.value || '').trim();
          msg.className = 'gate__msg';
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { msg.textContent = KP.t('gateEmailBad'); input.setAttribute('aria-invalid', 'true'); try { input.focus(); } catch (e) {} return; }
          input.removeAttribute('aria-invalid');
          btn.disabled = true; btn.textContent = KP.t('gateSending');
          apiPost('signup', { email: em, lang: KP.lang, interests: ['hobby', 'book'], consent_newsletter: true, consent_privacy: true })
            .then(function (data) {
              if (data && data.token) { s(K_TOKEN, data.token); s('knplay_token_v1', data.token); }
              s(K_EMAIL, em);
              unlockGame(gameId);
              persist('email', gameId);
              try { if (KP.tickets) { var tg1 = KP.tickets.grantEmailSignup(em); if (tg1) { KP.toast(KP.t('tkEmailGrant')); KP.tickets.flash(tg1); } } } catch (e1) {}
              KP.track('email_signup', { from: 'play-gate', game_id: gameId });
              KP.track('gate_unlock', { method: 'email', game_id: gameId });
              KP.toast(KP.t('gateEmailOk'));
              finish(true);
            })
            .catch(function (e) {
              btn.disabled = false; btn.textContent = KP.t('gateEmailBtn');
              msg.className = 'gate__msg gate__msg--err';
              if (e && e.code === 'EMAIL_EXISTS') {
                msg.textContent = KP.t('gateEmailExists') + ' ';
                var rs = KP.h('button', { class: 'gate__resend', type: 'button', onclick: function () {
                  apiPost('resend_magic_link', { email: em, lang: KP.lang }).then(function () { msg.textContent = KP.t('gateResent'); }).catch(function () { msg.textContent = KP.t('gateEmailErr'); });
                } }, KP.t('gateResend'));
                msg.appendChild(rs);
              } else {
                msg.textContent = KP.t('gateEmailErr');
              }
            });
        });
      } else {
        box.appendChild(KP.h('div', { class: 'gate__known', text: KP.t('gate2EmailLine', { email: maskEmail(email()) }) }));
      }
      /* 두 관문 공통 — AI 제휴 100% 무료 가입 → 전 게임 평생 무료 (애드센스 아님) */
      msg2 = KP.h('div', { class: 'gate__msg', 'aria-live': 'polite' });
      aiBtn = KP.h('a', { class: 'btn btn--gold gate__aibtn', href: gate.url, target: '_blank', rel: 'sponsored noopener', 'data-kn-gate-ai': '1' }, KP.t('gateAiBtn', { partner: partner }));
      aiBtn.addEventListener('click', function () {
        s(K_WAIT, String(Date.now()));
        msg2.textContent = KP.t('gateAiWaitNote');
      });
      box.appendChild(KP.h('div', { class: 'gate__opt gate__opt--ai' }, [
        KP.h('b', { text: KP.t('gateAiTitle', { partner: partner }) }),
        KP.h('p', { class: 'gate__aidesc', text: KP.t('gateAiDesc', { partner: partner }) }),
        aiBtn, msg2
      ]));
      box.appendChild(KP.h('p', { class: 'gate__fm', text: KP.t('freeMapNote') }));
      box.appendChild(KP.h('button', { class: 'btn btn--ghost gate__later', type: 'button', onclick: function () { finish(false); } }, KP.t('gateLater')));
      modal = KP.h('div', { id: 'kp-gate', class: 'gate', 'data-gate-mode': registered ? 'gate2' : 'gate1' }, box);
      modal.addEventListener('click', function (e) { if (e.target === modal) finish(false); });
      document.body.appendChild(modal);
      try { document.body.classList.add('gate-open'); } catch (e) {}
      bindListeners();
      KP.track('gate_view', { game_id: gameId, stage: n, mode: registered ? 'gate2' : 'gate1' });
      if (!registered) { try { input.focus(); } catch (e) {} }
    }

    function syncMe() {
      var tk = token();
      if (!tk || (typeof navigator !== 'undefined' && navigator.onLine === false)) return;
      apiPost('me', { token: tk }).then(function (data) {
        var m = data && data.member;
        if (!m) return;
        if (m.email) s(K_EMAIL, m.email);
        if (m.play_all === true || m.play_all === 1) unlockAll();
        if (m.play_games) {
          var list = Array.isArray(m.play_games) ? m.play_games : String(m.play_games).split(',');
          list.forEach(function (x) { if (x) unlockGame(String(x).trim()); });
        }
      }).catch(function () {});
    }
    /* 다른 도메인(gameok.net ↔ korenart.kr)에서 넘어올 때 ?km_token=... 로 세션을 이어받는다 */
    function absorbToken() {
      try {
        var q = new URLSearchParams(location.search);
        var tk = q.get('km_token') || q.get('token') || '';
        if (tk && /^[A-Za-z0-9_-]{16,128}$/.test(tk)) { s(K_TOKEN, tk); s('knplay_token_v1', tk); }
        if (tk) {
          q.delete('km_token'); q.delete('token');
          var qs = q.toString();
          try { history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '') + location.hash); } catch (e) {}
        }
      } catch (e) {}
    }
    function checkReturn() {
      var t = parseInt(g(K_WAIT) || '0', 10);
      if (t && !isAi() && Date.now() - t >= WAIT_MS) { unlockAll(); }
    }
    /* 평생 무료 혜택을 얻은 뒤(이메일 미등록) → 이메일로 안전하게 보관 유도 창 */
    function openEmailKeep() {
      if (modal) finish(false);
      var box = KP.h('div', { class: 'gate__box', role: 'dialog', 'aria-modal': 'true' });
      box.appendChild(KP.h('button', { class: 'gate__x', type: 'button', 'aria-label': KP.t('gateClose'), onclick: function () { finish(false); } }, '✕'));
      box.appendChild(KP.h('h2', { class: 'gate__h', text: KP.t('gateKeepTitle') }));
      box.appendChild(KP.h('p', { class: 'gate__sub', text: KP.t('gateKeepSub') }));
      var msg = KP.h('div', { class: 'gate__msg', 'aria-live': 'polite' });
      var input = KP.h('input', { class: 'gate__input', type: 'email', inputmode: 'email', autocomplete: 'email', placeholder: KP.t('gateEmailPlaceholder'), 'aria-label': KP.t('gateEmailPlaceholder') });
      var btn = KP.h('button', { class: 'btn btn--primary gate__mailbtn', type: 'submit' }, KP.t('gateKeepBtn'));
      var form = KP.h('form', { class: 'gate__form', novalidate: 'novalidate' }, [input, btn]);
      box.appendChild(KP.h('div', { class: 'gate__opt gate__opt--mail' }, [form, KP.h('small', { class: 'gate__note', text: KP.t('gateEmailNote') }), msg]));
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var em = String(input.value || '').trim();
        msg.className = 'gate__msg';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { msg.textContent = KP.t('gateEmailBad'); input.setAttribute('aria-invalid', 'true'); try { input.focus(); } catch (e) {} return; }
        btn.disabled = true; btn.textContent = KP.t('gateSending');
        apiPost('signup', { email: em, lang: KP.lang, interests: ['hobby', 'book'], consent_newsletter: true, consent_privacy: true })
          .then(function (data) {
            if (data && data.token) { s(K_TOKEN, data.token); s('knplay_token_v1', data.token); }
            s(K_EMAIL, em);
            persist('email_keep', '');
            try { if (KP.tickets) { var tg2 = KP.tickets.grantEmailSignup(em); if (tg2) { KP.toast(KP.t('tkEmailGrant')); KP.tickets.flash(tg2); } } } catch (e2) {}
            KP.track('email_signup', { from: 'keep-bar' });
            KP.toast(KP.t('gateKeepDone'));
            finish(false);
            try { renderKeepBar(); renderUnlockBar(); } catch (e) {}
          })
          .catch(function (e) {
            btn.disabled = false; btn.textContent = KP.t('gateKeepBtn');
            msg.className = 'gate__msg gate__msg--err';
            if (e && e.code === 'EMAIL_EXISTS') {
              msg.textContent = KP.t('gateEmailExists') + ' ';
              msg.appendChild(KP.h('button', { class: 'gate__resend', type: 'button', onclick: function () {
                apiPost('resend_magic_link', { email: em, lang: KP.lang }).then(function () { msg.textContent = KP.t('gateResent'); }).catch(function () { msg.textContent = KP.t('gateEmailErr'); });
              } }, KP.t('gateResend')));
            } else msg.textContent = KP.t('gateEmailErr');
          });
      });
      box.appendChild(KP.h('button', { class: 'btn btn--ghost gate__later', type: 'button', onclick: function () { finish(false); } }, KP.t('gateLater')));
      modal = KP.h('div', { id: 'kp-gate', class: 'gate', 'data-gate-mode': 'keep' }, box);
      modal.addEventListener('click', function (e) { if (e.target === modal) finish(false); });
      document.body.appendChild(modal);
      try { document.body.classList.add('gate-open'); } catch (e) {}
      bindListeners();
      KP.track('keep_modal_view', { method: 'email' });
      try { input.focus(); } catch (e) {}
    }
    return { FREE: FREE, open: open, openEmailKeep: openEmailKeep, absorbToken: absorbToken, finish: finish, isAi: isAi, isRegistered: isRegistered, isStageLocked: isStageLocked, isGameUnlocked: isGameUnlocked, freeStages: function () { return FREE; }, unlockGame: unlockGame, unlockAll: unlockAll, syncMe: syncMe, checkReturn: checkReturn, email: email, token: token, passLeft: passLeft, usePass: usePass, consumePass: consumePass };
  })();

  /* ---------- 광고 (AdSense, 타이머 새로고침 없음 · 사용자 동작으로 뷰 전환할 때만 새 슬롯) ---------- */
  var AD_CLIENT = 'ca-pub-5399070090279363';
  var AD_SLOT = '2322607975';
  function adFreeOn() {
    try {
      if (window.KP_AD_FREE === true) return true;
      if (localStorage.getItem('knplay_adfree_v1') === '1') return true;
      if (localStorage.getItem('korenart_adfree_v1') === '1') return true;
      var u = JSON.parse(localStorage.getItem('korenart_user_v1') || 'null');
      if (u && (u.ad_free === true || u.adFree === true)) return true;
    } catch (e) {}
    return false;
  }
  KP.ads = { count: 0, isAdFree: adFreeOn, setAdFree: function (v) { try { localStorage.setItem('knplay_adfree_v1', v ? '1' : '0'); } catch (e) {} } };
  KP.renderAd = function (host) {
    if (!host) return;
    if (adFreeOn()) { host.style.display = 'none'; KP.clear(host); return; }   /* 유료 구독자(ad_free === true): 광고 100% 숨김 */
    try { if (host.offsetParent === null && window.getComputedStyle(host).display === 'none') return; } catch (e) {}
    host.style.display = '';
    KP.clear(host);
    KP.ads.count++;
    host.setAttribute('data-ad-count', String(KP.ads.count));
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
    var lbl = KP.h('span', { class: 'adlbl', 'aria-hidden': 'true', text: KP.t('adLabel') });
    var ins = document.createElement('ins');
    ins.className = 'adsbygoogle';
    ins.style.display = 'block';
    ins.setAttribute('data-ad-client', AD_CLIENT);
    ins.setAttribute('data-ad-slot', AD_SLOT);
    ins.setAttribute('data-ad-format', 'horizontal');
    ins.setAttribute('data-full-width-responsive', 'false');
    host.appendChild(lbl);
    host.appendChild(ins);
    if (!document.querySelector('script[data-kp-ads="1"]')) {
      var s = document.createElement('script');
      s.async = true;
      s.setAttribute('data-kp-ads', '1');
      s.setAttribute('data-kp-ad-count', String(KP.ads.count));
      s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + encodeURIComponent(AD_CLIENT);
      s.crossOrigin = 'anonymous';
      document.head.appendChild(s);
    }
    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) {}
    setTimeout(function () {
      var st = ins.getAttribute('data-ad-status');
      if (st === 'unfilled') host.style.display = 'none';
    }, 4500);
  };

  /* ---------- 제휴 카드(data-mz-aff="auto") 순환 ---------- */
  var affIdx = 0;
  var AMZ_TAG = { us: 'solo' + 'biztools-20', uk: 'korenart-21', jp: 'korenart-22' };
  function affUrl(item) {
    if (item.amz) {
      var host = item.amz === 'us' ? 'amazon.com' : (item.amz === 'uk' ? 'amazon.co.uk' : 'amazon.co.jp');
      return 'https://www.' + host + '/s?k=' + encodeURIComponent(item.q || '') + '&tag=' + AMZ_TAG[item.amz];
    }
    return item.url || '#';
  }
  function affCard(item) {
    return KP.h('div', { class: 'affbox' }, [
      KP.h('span', { class: 'affbox__tag', text: KP.t('adLabel') }),
      KP.h('a', { href: affUrl(item), target: '_blank', rel: 'sponsored nofollow noopener', 'data-kn-aff': item.id || '1' }, [
        KP.h('b', { text: item.label }),
        KP.h('span', { text: item.note }),
        KP.h('em', { text: item.cta + ' →' })
      ]),
      KP.h('small', { text: KP.t('affDisc') })
    ]);
  }
  KP.renderAff = function () {
    var list = KP.data.aff || [];
    var slots = document.querySelectorAll('[data-mz-aff="auto"]');
    /* ZH(대만)은 제휴 0건 절대 규칙 · ad_free 구독자는 100% 숨김 */
    if (KP.lang === 'zh' || !list.length || adFreeOn()) {
      for (var z = 0; z < slots.length; z++) { KP.clear(slots[z]); slots[z].style.display = 'none'; }
      return;
    }
    for (var i = 0; i < slots.length; i++) {
      var item = list[(affIdx + i) % list.length];
      KP.clear(slots[i]);
      slots[i].style.display = '';
      slots[i].appendChild(affCard(item));
      slots[i].setAttribute('data-aff-idx', String((affIdx + i) % list.length));
    }
  };
  KP.nextAff = function () {
    var list = KP.data.aff || [];
    if (!list.length) return;
    affIdx = (affIdx + 1) % list.length;
    KP.renderAff();
  };

  /* ---------- 한 판이 오래 걸리는 게임: 플레이 화면 하단 자체 제휴 배너 27초 간격 부드러운 로테이션 ---------- */
  var playAffIdx = 0, playAffIv = 0;
  function playAffHost() { return document.getElementById('gv-playaff'); }
  function stopPlayAff() {
    if (playAffIv) { clearInterval(playAffIv); playAffIv = 0; }
    var h = playAffHost();
    if (h) { h.hidden = true; KP.clear(h); h.classList.remove('is-swap'); }
  }
  function paintPlayAff(swap) {
    var list = KP.data.aff || [], h = playAffHost();
    if (!h) return;
    if (KP.lang === 'zh' || !list.length || adFreeOn()) { stopPlayAff(); return; }
    var item = list[playAffIdx % list.length];
    var card = affCard(item);
    card.classList.add('playaff__card');
    var put = function () { KP.clear(h); h.appendChild(card); h.setAttribute('data-aff-idx', String(playAffIdx % list.length)); h.removeAttribute('data-swap'); h.setAttribute('data-aff-id', item.id || ''); h.hidden = false; };
    if (swap) {
      h.classList.add('is-swap');
      setTimeout(function () { put(); h.classList.remove('is-swap'); }, 260);
    } else put();
  }
  KP.startPlayAff = function () {
    stopPlayAff();
    var list = KP.data.aff || [];
    if (KP.lang === 'zh' || !list.length || adFreeOn() || !playAffHost()) return;
    paintPlayAff(false);
    playAffIv = setInterval(function () {
      if (document.hidden) return;
      if (!KP.cur || !KP.cur.def) { stopPlayAff(); return; }
      var l2 = KP.data.aff || []; if (!l2.length) return;
      playAffIdx = (playAffIdx + 1) % l2.length;
      paintPlayAff(true);
      try { if (KP.track) KP.track('play_aff_rotate', { idx: playAffIdx, id: (l2[playAffIdx] || {}).id || '' }); } catch (e) {}
    }, 27000);
  };
  KP.stopPlayAff = stopPlayAff;

  /* ---------- 토스트 ---------- */
  var toastTimer = 0;
  KP.toast = function (msg) {
    var el = document.getElementById('toast');
    if (!el) { el = KP.h('div', { id: 'toast', class: 'toast', role: 'status' }); document.body.appendChild(el); }
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; }, 1900);
  };

  /* ---------- 뷰 전환 ---------- */
  function hubEl() { return document.getElementById('hub'); }
  function gvEl() { return document.getElementById('gameview'); }
  KP.showHub = function () {
    if (KP.duel && KP.duel.leave) { try { KP.duel.leave(true); } catch (e) {} }
    if (KP.room && KP.room.clearBig) { try { KP.room.clearBig(); } catch (e) {} }
    if (KP.cur && KP.cur.cleanup) { try { KP.cur.cleanup(); } catch (e) {} KP.cur.cleanup = null; }
    stopPlayAff();
    KP.cur = null;
    document.body.classList.remove('playing');
    gvEl().hidden = true;
    hubEl().hidden = false;
    try { if (window.KP.room && KP.room.renderHubVip) KP.room.renderHubVip(); } catch (e) {}
    try { window.scrollTo(0, 0); } catch (e) {}
    KP.renderAff();
    renderKeepBar(); renderUnlockBar();
    if (KP.reviews && KP.reviews.set) KP.reviews.set('gameok-hub');
  };
  function enterGameView() {
    document.body.classList.add('playing');
    hubEl().hidden = true;
    gvEl().hidden = false;
    try { window.scrollTo(0, 0); } catch (e) {}
  }

  /* ---------- 게임(보드·퍼즐) 스테이지 프레임 ---------- */
  KP.register = function (id, def) { KP.games[id] = def; };
  KP.cur = null;

  KP.setStage = function (n) {
    var c = KP.cur; if (!c || !c.def) return;
    var total = c.def.stages.length;
    if (n < 0) n = 0; if (n > total - 1) n = total - 1;
    if (KP.gate && KP.gate.isStageLocked(c.id, n)) {
      /* 초반 자유 스테이지 이후 → 2단계 선택형 무료 잠금해제 관문 */
      KP.gate.open(c.id, n, function () { KP.setStage(n); });
      return;
    }
    if (KP.gate) KP.gate.consumePass(c.id, n);
    c.stage = n;
    try {
      if (window.innerWidth < 700) {
        var tb = document.querySelector('.stagetable__body'), tg = document.querySelector('[data-kn-table-toggle]');
        if (tb && !tb.hidden) { tb.hidden = true; if (tg) { tg.textContent = KP.t('stageTableShow'); tg.setAttribute('aria-expanded', 'false'); } }
      }
    } catch (e) {}
    var done = KP.progress.get(c.id);
    if (n + 1 > done) KP.progress.set(c.id, Math.min(total - 1, n + 1));
    KP.renderAd(document.getElementById('gv-ad'));
    KP.nextAff();
    KP.renderGame();
  };
  KP.openGame = function (id, stageOpt) {
    var def = KP.games[id];
    if (!def) return;
    var saved = KP.progress.get(id);
    var total = def.stages.length;
    var st = (stageOpt != null) ? stageOpt : Math.min(saved, total - 1);
    if (st < 0 || st >= total) st = 0;
    if (KP.gate && KP.gate.isStageLocked(id, st)) st = Math.min(st, KP.gate.freeStages() - 1);
    KP.cur = { id: id, def: def, stage: st, cleanup: null };
    enterGameView();
    KP.renderAd(document.getElementById('gv-ad'));
    KP.nextAff();
    KP.track('game_open', { game_id: id });
    KP.renderGame();
    if (KP.reviews && KP.reviews.set) KP.reviews.set('gameok-' + (GAME_SLUG[id] || id));
  };

  /* 단계 이름: stageMeta(4개국 현지어)에서 — 급수·단·레이팅·칭호 */
  KP.stageMeta = function (id) { return ((KP.data.stageMeta || {})[id]) || null; };
  KP.stageLabel = function (id, idx) {
    var m = KP.stageMeta(id); if (!m || !m.stages[idx]) return '';
    return m.stages[idx].label;
  };
  KP.stageName = function (id, idx) {
    var m = KP.stageMeta(id); if (!m || !m.stages[idx]) return '';
    var st = m.stages[idx]; return st.label + (st.sub ? ' · ' + st.sub : '');
  };

  /* 난이도 그룹 테이블(초급·중급·고급·최고난도) + 단계별 실시간 도전/성공/실패 카운터 */
  KP.stageTable = function (gameId, curStage, onPick, clearedMax) {
    var meta = KP.stageMeta(gameId);
    var host = KP.h('div', { class: 'stagetable', 'data-stage-table': gameId });
    if (!meta) return host;
    var body = KP.h('div', { class: 'stagetable__body' });
    var cur = meta.stages[curStage] || meta.stages[0] || { label: '' };
    var toggle = KP.h('button', { class: 'stagetable__toggle', type: 'button', 'aria-expanded': 'true', 'data-kn-table-toggle': '1' }, KP.t('stageTableHide'));
    toggle.addEventListener('click', function () {
      var hidden = body.hidden = !body.hidden;
      toggle.textContent = hidden ? KP.t('stageTableShow') : KP.t('stageTableHide');
      toggle.setAttribute('aria-expanded', hidden ? 'false' : 'true');
    });
    host.appendChild(KP.h('div', { class: 'stagetable__head' }, [
      KP.h('span', { class: 'stagetable__title', text: KP.t('stageTableTitle') }),
      KP.h('span', { class: 'stagetable__cur', 'data-stage-current': '1', text: cur.label + (cur.sub ? ' · ' + cur.sub : '') }),
      toggle
    ]));
    meta.groups.forEach(function (g, gi) {
      var grp = KP.h('div', { class: 'stgroup', 'data-group': String(gi) });
      grp.appendChild(KP.h('div', { class: 'stgroup__head' }, [KP.h('b', { text: g.label }), KP.h('small', { text: g.sub }), (KP.tickets ? KP.tickets.groupChip(gameId, gi) : null)].filter(Boolean)));
      var cells = KP.h('div', { class: 'stgroup__cells' });
      meta.stages.forEach(function (st, idx) {
        if (st.g !== gi) return;
        var locked = !!(KP.gate && KP.gate.isStageLocked(gameId, idx));
        var cls = 'stcell' + (idx === curStage ? ' is-on' : '') + (clearedMax != null && idx <= clearedMax ? ' is-done' : '') + (locked ? ' is-locked' : '');
        var btn = KP.h('button', {
          class: cls, type: 'button', 'data-stage': String(idx + 1), 'data-locked': locked ? '1' : null,
          'aria-label': KP.t('stageAria', { n: idx + 1 }) + ' · ' + st.label + (locked ? ' · ' + KP.t('lockedTag') : ''),
          onclick: function () { if (onPick) onPick(idx); }
        }, [
          KP.h('b', { class: 'stcell__label', text: st.label }),
          st.sub ? KP.h('small', { class: 'stcell__sub', text: st.sub }) : null,
          KP.h('small', { class: 'stcell__stat', 'data-kp-stat': gameId, 'data-kp-stat-stage': String(idx + 1), 'data-kp-stat-mode': 'short', text: KP.stats ? KP.stats.shortText(gameId, idx) : '' }),
          locked ? KP.h('span', { class: 'stcell__lock', 'aria-hidden': 'true', text: '🔒' }) : null
        ]);
        cells.appendChild(btn);
      });
      grp.appendChild(cells);
      body.appendChild(grp);
    });
    host.appendChild(body);
    /* 모바일에서는 단계 표를 접어 두어 게임판이 첫 화면에 바로 보이게 한다 */
    try { if (typeof window !== 'undefined' && window.innerWidth < 700) { body.hidden = true; toggle.textContent = KP.t('stageTableShow'); toggle.setAttribute('aria-expanded', 'false'); } } catch (e) {}
    return host;
  };

  function stageBar() {
    var c = KP.cur, def = c.def, bar = KP.clear(document.getElementById('gv-stagebar'));
    if (!bar) return;
    if (window.KP.duel && KP.duel.active && KP.duel.active()) { bar.appendChild(KP.duel.statusEl()); return; }
    if (def.showStages !== false) {
      var meta = KP.stageMeta(c.id);
      var total = (meta && meta.stages.length) || def.stages.length;
      if (total > 1) {
        var cleared = KP.progress.get(c.id);
        bar.appendChild(KP.stageTable(c.id, c.stage, function (idx) { KP.setStage(idx); }, cleared - 1));
      }
    }
  }

  KP.renderGame = function () {
    var c = KP.cur; if (!c || !c.def) return;
    if (c.cleanup) { try { c.cleanup(); } catch (e) {} c.cleanup = null; }
    document.getElementById('gv-title').textContent = KP.t(c.def.titleKey);
    stageBar();
    var body = KP.clear(document.getElementById('gv-body'));
    var ctx = {
      id: c.id, stage: c.stage, stageCount: c.def.stages.length,
      nextStage: function () { KP.setStage(c.stage + 1); },
      restart: function () { KP.setStage(c.stage); },
      setStage: function (n) { KP.setStage(n); },
      clearStage: function (info) { return KP.clearStage(ctx, info); },
      track: KP.track,
      toast: KP.toast,
      onCleanup: function (fn) { c.cleanup = fn; },
      duel: (window.KP.duel && KP.duel.ctx) ? KP.duel.ctx(c) : null,
      statsBox: function () { return (KP.stats && c.def) ? KP.stats.box(c.id, c.stage) : null; },
      recordResult: function (kind) { if (KP.stats) KP.stats.record(c.id, c.stage, kind === 'win' ? 'win' : 'loss'); },
      loseStage: function (info) {
        info = info || {};
        if (KP.stats) KP.stats.record(c.id, c.stage, 'loss');
        try { KP.renderAd(document.getElementById('gv-ad')); } catch (e0) {}
        if (KP.sfx) KP.sfx.play('lose');
        var kids = [KP.h('h3', { text: info.title || KP.t('loseTitle') })];
        if (info.sub) kids.push(KP.h('p', { text: info.sub }));
        if (info.extra) kids.push(info.extra);
        if (KP.stats) kids.push(KP.stats.box(c.id, c.stage));
        kids.push(KP.h('div', { class: 'ctrls' }, [
          KP.h('button', { class: 'btn btn--primary', type: 'button', 'data-kn-again': '1', onclick: function () { ctx.restart(); } }, KP.t('again')),
          (ctx.stage < ctx.stageCount - 1) ? KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-next': '1', onclick: function () { ctx.setStage(ctx.stage + 1); } }, KP.t('nextRound')) : null
        ].filter(Boolean)));
        var loseBox = KP.h('div', { class: 'result' }, kids);
        try { if (window.KP.room && KP.room.settleBig) KP.room.settleBig(ctx, 'loss', info, loseBox); } catch (e1) {}
        try { if (window.KP.duel && KP.duel.waitingResult) KP.duel.waitingResult(ctx, loseBox, 'loss'); } catch (e2) {}
        try { if (window.KP.room && KP.room.afterRoundCheck) KP.room.afterRoundCheck(ctx); } catch (e3) {}
        return loseBox;
      }
    };
    ctx.refreshAd = function () {
      KP.renderAd(document.getElementById('gv-ad'));
      KP.nextAff();
    };
    try { c.def.render(body, ctx); } catch (e) {
      body.appendChild(KP.h('p', { class: 'statusbar', text: String(e && e.message || e) }));
    }
    try { KP.renderAd(document.getElementById('gv-ad-top')); } catch (e) {}
    try { KP.startPlayAff(); } catch (e) {}
    try { if (window.KP.room && KP.room.renderBar) KP.room.renderBar(c.id); } catch (e) {}
    KP.track('game_start', { game_id: c.id, stage: c.stage + 1 });
  };

  KP.clearStage = function (ctx, info) {
    info = info || {};
    var c = KP.cur, total = ctx.stageCount;
    var cleared = Math.max(KP.progress.get(ctx.id), Math.min(total, ctx.stage + 1));
    KP.progress.set(ctx.id, Math.min(total - 1, cleared));
    if (KP.stats) KP.stats.record(ctx.id, ctx.stage, 'win');
    var ticketGrant = null;
    try { if (KP.tickets) ticketGrant = KP.tickets.checkGroup(ctx.id, ctx.stage); } catch (e) {}
    if (KP.sfx) KP.sfx.play('win');
    KP.track('stage_clear', Object.assign({ game_id: ctx.id, stage: ctx.stage + 1 }, info.params || {}));
    if (KP.pwa && KP.pwa.onRoundComplete) { try { KP.pwa.onRoundComplete(); } catch (e) {} }
    var last = ctx.stage >= total - 1;
    var box = KP.h('div', { class: 'result', role: 'status' }, [
      info.stars ? KP.h('div', { class: 'stars', text: info.stars }) : null,
      KP.h('h3', { text: info.title || KP.t('winTitle') }),
      info.sub ? KP.h('p', { html: info.sub }) : null,
      KP.h('div', { class: 'ctrls' }, [
        (!last) ? KP.h('button', { class: 'btn btn--primary', type: 'button', 'data-kn-next': '1', onclick: function () { KP.setStage(ctx.stage + 1); } }, KP.t('nextRound')) : null,
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-again': '1', onclick: function () { KP.setStage(ctx.stage); } }, KP.t('again'))
      ].filter(Boolean))
    ]);
    if (last && info.lastSub) {
      box.insertBefore(KP.h('p', { html: info.lastSub }), box.querySelector('.ctrls'));
    }
    if (ticketGrant && KP.tickets) box.insertBefore(KP.tickets.banner(ticketGrant), box.querySelector('.resultstats') || box.querySelector('.ctrls'));
    if (KP.stats) box.insertBefore(KP.stats.box(ctx.id, ctx.stage), box.querySelector('.ctrls'));
    try { if (window.KP.room && KP.room.settleBig) KP.room.settleBig(ctx, 'win', info, box); } catch (e1) {}
    try { if (window.KP.duel && KP.duel.waitingResult) KP.duel.waitingResult(ctx, box, 'win'); } catch (e2) {}
    try { if (window.KP.room && KP.room.afterRoundCheck) KP.room.afterRoundCheck(ctx); } catch (e3) {}
    try { KP.renderAd(document.getElementById('gv-ad')); } catch (e) {}
    return box;
  };

  /* ---------- 책 CTA (결과 화면 → 정식 교재·열람권 무료 보기) ---------- */
  KP.bookCta = function (book, opts) {
    if (!book) return null;
    opts = opts || {};
    var memberUrl = book.memberUrl || ('https://korenart.kr/store/member/?lang=' + KP.lang);
    return KP.h('div', { class: 'bookcta' }, [
      KP.h('div', { class: 'bookcta__kicker', text: opts.kicker || KP.t('bookKicker') }),
      KP.h('b', { text: book.title }),
      KP.h('p', { text: book.desc }),
      KP.h('div', { class: 'bookcta__btns' }, [
        KP.h('a', { class: 'btn btn--book', href: book.url, target: '_blank', rel: 'noopener', 'data-book-key': book.key || 'book', onclick: function () { KP.track('book_click', { book_id: book.key || 'book', from: opts.from || 'result' }); } }, KP.t('bookOpen')),
        KP.h('a', { class: 'btn btn--ghost', href: memberUrl, target: '_blank', rel: 'noopener', 'data-book-key': (book.key || 'book') + '_ticket', onclick: function () { KP.track('book_click', { book_id: (book.key || 'book') + '_ticket', from: opts.from || 'result' }); } }, KP.t('bookTicket'))
      ])
    ]);
  };

  /* ---------- 보드 그리드 공용 헬퍼 ---------- */
  KP.board = function (opts) {
    var cols = opts.cols, rows = opts.rows || opts.cols;
    var el = KP.h('div', { class: 'board ' + (opts.cls || ''), role: 'grid' });
    el.style.gridTemplateColumns = 'repeat(' + cols + ', 1fr)';
    if (rows !== cols) {
      el.style.aspectRatio = cols + ' / ' + rows;
      el.style.width = 'min(96vw, 500px, calc((100dvh - 250px) * ' + (cols / rows).toFixed(3) + '))';
    }
    var cells = [];
    for (var r = 0; r < rows; r++) {
      var row = [];
      for (var c = 0; c < cols; c++) {
        var at = { type: 'button', class: 'cell', 'data-r': String(r), 'data-c': String(c), 'aria-label': (r + 1) + ',' + (c + 1) };
        var st = '';
        if (c === cols - 1) st += 'border-right:0;';
        if (r === rows - 1) st += 'border-bottom:0;';
        if (st) at.style = st;
        var b = KP.h('button', at);
        if (opts.onCell) b.addEventListener('click', (function (rr, cc) { return function () { opts.onCell(rr, cc); }; })(r, c));
        el.appendChild(b); row.push(b);
      }
      cells.push(row);
    }
    var wrap = KP.h('div', { class: 'boardwrap' }, el);
    return { el: el, wrap: wrap, cells: cells, cols: cols, rows: rows };
  };

  /* ---------- 교차점 보드(오목·바둑) — 선과 선이 만나는 교차점에 돌을 놓는 정통 판 ---------- */
  KP.starPoints = function (n) {
    if (n === 19) return [[3, 3], [3, 9], [3, 15], [9, 3], [9, 9], [9, 15], [15, 3], [15, 9], [15, 15]];
    if (n === 15) return [[3, 3], [3, 11], [11, 3], [11, 11], [7, 7]];
    if (n === 13) return [[3, 3], [3, 9], [9, 3], [9, 9], [6, 6]];
    if (n === 9) return [[2, 2], [2, 6], [6, 2], [6, 6], [4, 4]];
    if (n === 7) return [[3, 3]];
    if (n === 5) return [[2, 2]];
    return [[Math.floor(n / 2), Math.floor(n / 2)]];
  };
  KP.intersectBoard = function (opts) {
    var n = opts.cols, cls = opts.cls || '';
    var wrap = KP.h('div', { class: 'boardwrap' });
    var el = KP.h('div', { class: 'board iboard ' + cls, role: 'grid' });
    var pad = 6.5, span = 100 - pad * 2, step = span / (n - 1);
    var svg = '<svg class="iboard__svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">';
    for (var i = 0; i < n; i++) {
      var p = (pad + i * step).toFixed(3);
      var sw = (i === 0 || i === n - 1) ? 0.42 : 0.26;
      svg += '<line x1="' + pad + '" y1="' + p + '" x2="' + (100 - pad) + '" y2="' + p + '" stroke="#7A5A2A" stroke-width="' + sw + '"/>';
      svg += '<line x1="' + p + '" y1="' + pad + '" x2="' + p + '" y2="' + (100 - pad) + '" stroke="#7A5A2A" stroke-width="' + sw + '"/>';
    }
    KP.starPoints(n).forEach(function (sp) {
      var x = (pad + sp[1] * step).toFixed(3), y = (pad + sp[0] * step).toFixed(3);
      svg += '<circle cx="' + x + '" cy="' + y + '" r="1.15" fill="#6B4A1E"/>';
    });
    svg += '</svg>';
    el.innerHTML = svg;
    var size = (100 / n) * 0.95;
    var cells = [];
    for (var r = 0; r < n; r++) {
      var row = [];
      for (var c = 0; c < n; c++) {
        var b = KP.h('button', { type: 'button', class: 'cell', 'data-r': String(r), 'data-c': String(c), 'aria-label': (r + 1) + ',' + (c + 1) });
        b.style.left = (pad + c * step) + '%';
        b.style.top = (pad + r * step) + '%';
        b.style.width = size + '%';
        b.style.height = size + '%';
        if (opts.onCell) b.addEventListener('click', (function (rr, cc) { return function () { opts.onCell(rr, cc); }; })(r, c));
        el.appendChild(b); row.push(b);
      }
      cells.push(row);
    }
    wrap.appendChild(el);
    return { el: el, wrap: wrap, cells: cells, cols: n, rows: n };
  };

  /* ---------- 퀴즈·퍼즐처럼 스테이지 프레임 밖의 커스텀 뷰 ---------- */
  KP.enterView = function (title, options) {
    options = options || {};
    stopPlayAff();
    enterGameView();
    if (KP.cur && KP.cur.cleanup) { try { KP.cur.cleanup(); } catch (e) {} }
    KP.cur = { id: options.id || 'view', def: null, stage: 0, cleanup: null };
    document.getElementById('gv-title').textContent = title;
    KP.clear(document.getElementById('gv-stagebar'));
    var body = KP.clear(document.getElementById('gv-body'));
    KP.renderAd(document.getElementById('gv-ad'));
    KP.nextAff();
    if (KP.reviews && KP.reviews.set) KP.reviews.set(options.reviewSlug || 'gameok-hub');
    return body;
  };
  KP.setCleanup = function (fn) { if (KP.cur) KP.cur.cleanup = fn; };

  /* ---------- 테마 토글 ---------- */
  function setTheme(mode) {
    try {
      if (mode) { document.documentElement.setAttribute('data-theme', mode); localStorage.setItem('knplay_theme', mode); }
      else document.documentElement.removeAttribute('data-theme');
      var b = document.getElementById('themebtn');
      if (b) b.textContent = (mode === 'dark') ? '☀️' : '🌙';
    } catch (e) {}
  }
  function isDark() {
    var th = document.documentElement.getAttribute('data-theme');
    if (th) return th === 'dark';
    try { return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches; } catch (e) { return false; }
  }

  /* ---------- 100종 허브 탐색: 카테고리·검색·정렬 (모바일 한눈에) ---------- */
  var hubInited = false;
  function initHubTools() {
    if (hubInited) return;
    var tools = document.getElementById('hub-tools'); if (!tools) return;
    hubInited = true;
    var gGrid = document.getElementById('hub-games-grid'), qGrid = document.getElementById('hub-quiz-grid');
    var quizSec = document.getElementById('sec-quiz');
    var search = document.getElementById('hub-search'), clear = document.getElementById('hub-search-clear');
    var sortBtn = document.getElementById('hub-sort'), countEl = document.getElementById('hub-count'), empty = document.getElementById('hub-empty');
    var catBtns = Array.prototype.slice.call(document.querySelectorAll('[data-hub-cat]'));
    var state = { cat: 'all', q: '', sort: 'pop' };
    function allCards() { return Array.prototype.slice.call(document.querySelectorAll('#hub-games-grid .gcard, #hub-quiz-grid .gcard')); }
    allCards().forEach(function (c, i) { c.setAttribute('data-pop', String(i)); });
    function counts() {
      var n = { all: 0, quiz: 0 };
      allCards().forEach(function (c) { var cat = c.getAttribute('data-cat') || ''; if (cat === 'quiz') n.quiz++; else { n.all++; n[cat] = (n[cat] || 0) + 1; } });
      return n;
    }
    function paintCounts() {
      var n = counts();
      var els = document.querySelectorAll('[data-cat-n]');
      for (var i = 0; i < els.length; i++) { var k = els[i].getAttribute('data-cat-n'); els[i].textContent = String(k === 'all' ? (n.all + (n.quiz ? 1 : 0)) : (n[k] || 0)); }
    }
    function sortGrid(grid) {
      if (!grid) return;
      var ch = Array.prototype.slice.call(grid.children);
      ch.sort(function (a, b) {
        if (state.sort === 'name') {
          var ta = (a.querySelector('.gcard__title') || a).textContent, tb = (b.querySelector('.gcard__title') || b).textContent;
          try { return ta.localeCompare(tb, KP.lang); } catch (e) { return ta < tb ? -1 : 1; }
        }
        return (+a.getAttribute('data-pop') || 0) - (+b.getAttribute('data-pop') || 0);
      });
      ch.forEach(function (c) { grid.appendChild(c); });
    }
    function apply() {
      var q = state.q.trim().toLowerCase();
      sortGrid(gGrid); sortGrid(qGrid);
      var list = allCards();
      for (var i = 0; i < list.length; i++) {
        var c = list[i], cat = c.getAttribute('data-cat') || '';
        var okCat = state.cat === 'all' || (state.cat === 'quiz' ? cat === 'quiz' : cat === state.cat);
        var hay = (c.textContent || '').toLowerCase();
        var okQ = !q || hay.indexOf(q) >= 0;
        var show = okCat && okQ;
        c.hidden = !show;
      }
      var qVis = false, qs = qGrid ? qGrid.querySelectorAll('.gcard') : [];
      for (var j = 0; j < qs.length; j++) if (!qs[j].hidden) { qVis = true; break; }
      if (quizSec) quizSec.hidden = !qVis;
      var shown;
      if (state.cat === 'quiz') { shown = 0; for (var k = 0; k < qs.length; k++) if (!qs[k].hidden) shown++; }
      else {
        shown = gGrid ? gGrid.querySelectorAll('.gcard:not([hidden])').length : 0;
        var b = document.querySelector('#hub-quiz-grid .gcard[data-quiz="brain"]');
        if (b && !b.hidden && state.cat === 'all') shown++;
      }
      if (countEl) countEl.textContent = KP.t('hubCount', { n: shown });
      if (empty) empty.hidden = shown > 0 || (state.cat === 'all' && qVis);
      if (clear) clear.hidden = !state.q;
    }
    catBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        state.cat = b.getAttribute('data-hub-cat') || 'all';
        catBtns.forEach(function (x) { var on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-selected', on ? 'true' : 'false'); });
        apply();
      });
    });
    if (search) search.addEventListener('input', function () { state.q = search.value || ''; apply(); });
    if (clear) clear.addEventListener('click', function () { if (search) { search.value = ''; state.q = ''; apply(); try { search.focus(); } catch (e) {} } });
    if (sortBtn) sortBtn.addEventListener('click', function () {
      state.sort = state.sort === 'pop' ? 'name' : 'pop';
      sortBtn.setAttribute('data-hub-sort', state.sort);
      sortBtn.textContent = KP.t(state.sort === 'pop' ? 'hubSortPop' : 'hubSortName');
      apply();
    });
    paintCounts(); apply();
  }

  /* ---------- 부트 ---------- */
  KP.boot = function () {
    try {
      var saved = localStorage.getItem('knplay_theme');
      if (saved === 'dark' || saved === 'light') setTheme(saved);
    } catch (e) {}
    var tb = document.getElementById('themebtn');
    if (tb) {
      tb.textContent = isDark() ? '☀️' : '🌙';
      tb.addEventListener('click', function () { setTheme(isDark() ? 'light' : 'dark'); });
    }
    try { if (KP.tickets) KP.tickets.refreshHeader(); } catch (e) {}
    document.querySelectorAll('[data-game]').forEach(function (b) {
      b.addEventListener('click', function () { KP.openGame(b.getAttribute('data-game')); });
    });
    document.querySelectorAll('[data-quiz]').forEach(function (b) {
      b.addEventListener('click', function () {
        var qid = b.getAttribute('data-quiz');
        if (qid === 'brain' && KP.openBrain) KP.openBrain();
        else if (KP.openQuiz) KP.openQuiz(qid);
      });
    });
    var back = document.getElementById('gv-back');
    if (back) back.addEventListener('click', function () { KP.showHub(); });
    KP.renderAff();
    if (KP.stats) KP.stats.load();
    KP.renderAd(document.getElementById('hub-ad'));
    KP.renderAd(document.getElementById('hub-ad-top'));
    try {
      setInterval(function () { if (!document.hidden && !document.body.classList.contains('playing')) KP.nextAff(); }, 15000);
    } catch (e) {}
    /* 무료 잠금해제 상태 표시 · 서버(회원 DB) 동기화 · 새 탭 복귀 감지 */
    if (KP.gate) {
      KP.gate.absorbToken();
      KP.gate.checkReturn();
      KP.gate.syncMe();
      renderUnlockBar(); renderKeepBar();
      if (KP.reviews && KP.reviews.set) KP.reviews.set('gameok-hub');
      window.__kpOnUnlock = function () {
        renderUnlockBar();
        if (KP.cur && KP.cur.def) { KP.renderAd(document.getElementById('gv-ad')); KP.nextAff(); KP.renderGame(); }
      };
    }
    try { initHubTools(); } catch (e) {}
    try { if (window.KP.duel && KP.duel.boot) KP.duel.boot(); } catch (e) {}
    try { if (window.KP.room && KP.room.renderHubVip) KP.room.renderHubVip(); } catch (e) {}
    try { if (KP.nyang) KP.nyang.refresh(); } catch (e) {}
  };
  KP.refreshKeepBar = function () { try { renderKeepBar(); renderUnlockBar(); } catch (e) {} };
  var GAME_SLUG = { gomoku: 'omok', go: 'baduk', chess: 'chess', checkers: 'checkers', wordle: 'wordle', shogi: 'shogi', xiangqi: 'xiangqi', mahjong: 'mahjong', crossword: 'crossword', sudoku: 'sudoku' };
  function renderKeepBar() {
    var show = !!(KP.gate && KP.gate.isAi() && !KP.gate.isRegistered());
    document.querySelectorAll('[data-keepbar]').forEach(function (host) {
      KP.clear(host);
      host.hidden = !show;
      if (!show) return;
      var btn = KP.h('button', { class: 'btn btn--gold btn--sm keepbar__btn', type: 'button', 'data-kn-keep': '1', onclick: function () { KP.gate.openEmailKeep(); } }, KP.t('gateKeepBtn'));
      host.appendChild(KP.h('div', { class: 'keepbar' }, [KP.h('span', { class: 'keepbar__txt', text: KP.t('keepBar') }), btn]));
    });
  }
  function renderUnlockBar() {
    var host = document.getElementById('unlockbar');
    if (!host || !KP.gate) return;
    KP.clear(host);
    if (KP.gate.isAi()) { host.appendChild(KP.h('div', { class: 'unlockbar unlockbar--all', text: KP.t('unlockedAllBadge') })); host.hidden = false; }
    else if (KP.gate.isRegistered()) { host.appendChild(KP.h('div', { class: 'unlockbar', text: KP.t('unlockedGameBadge') })); host.hidden = false; }
    else host.hidden = true;
  }
})();
