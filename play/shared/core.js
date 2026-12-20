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
  KP.ads = { count: 0 };
  KP.renderAd = function (host) {
    if (!host) return;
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
    if (!list.length) return;
    var slots = document.querySelectorAll('[data-mz-aff="auto"]');
    for (var i = 0; i < slots.length; i++) {
      var item = list[(affIdx + i) % list.length];
      KP.clear(slots[i]);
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
    if (KP.cur && KP.cur.cleanup) { try { KP.cur.cleanup(); } catch (e) {} KP.cur.cleanup = null; }
    KP.cur = null;
    document.body.classList.remove('playing');
    gvEl().hidden = true;
    hubEl().hidden = false;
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

  function stageBar() {
    var c = KP.cur, def = c.def, bar = KP.clear(document.getElementById('gv-stagebar'));
    if (!bar) return;
    if (def.stages.length > 1 && def.showStages !== false) {
      bar.appendChild(KP.h('span', { class: 'stagebar__label', text: KP.t('stageLabel') }));
      var cleared = KP.progress.get(c.id);
      for (var i = 0; i < def.stages.length; i++) {
        (function (idx) {
          var locked = KP.gate && KP.gate.isStageLocked(c.id, idx);
          var cls = 'chip' + (idx === c.stage ? ' is-on' : '') + (idx < cleared ? ' is-done' : '') + (locked ? ' is-locked' : '');
          bar.appendChild(KP.h('button', {
            class: cls, type: 'button', 'data-stage': String(idx + 1), 'data-locked': locked ? '1' : null,
            'aria-label': KP.t('stageAria', { n: idx + 1 }) + (locked ? ' · ' + KP.t('lockedTag') : ''),
            onclick: function () { KP.setStage(idx); }
          }, '' + (idx + 1) + (locked ? ' 🔒' : '')));
        })(i);
      }
    }
    if (def.levelKeys && def.levelStages) {
      var lvRow = KP.h('div', { class: 'selrow', style: 'width:100%;justify-content:flex-start;margin:0' }, [
        KP.h('span', { class: 'selrow__label', text: KP.t('levelLabel') })
      ]);
      var curLv = def.stages[c.stage].lv;
      def.levelKeys.forEach(function (k, li) {
        lvRow.appendChild(KP.h('button', {
          class: 'chip' + (li === curLv ? ' is-on' : ''), type: 'button', 'data-level': String(li),
          onclick: function () { KP.setStage(def.levelStages[li]); }
        }, KP.t(k)));
      });
      bar.appendChild(lvRow);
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
      onCleanup: function (fn) { c.cleanup = fn; }
    };
    ctx.refreshAd = function () {
      KP.renderAd(document.getElementById('gv-ad'));
      KP.nextAff();
    };
    try { c.def.render(body, ctx); } catch (e) {
      body.appendChild(KP.h('p', { class: 'statusbar', text: String(e && e.message || e) }));
    }
    KP.track('game_start', { game_id: c.id, stage: c.stage + 1 });
  };

  KP.clearStage = function (ctx, info) {
    info = info || {};
    var c = KP.cur, total = ctx.stageCount;
    var cleared = Math.max(KP.progress.get(ctx.id), Math.min(total, ctx.stage + 1));
    KP.progress.set(ctx.id, Math.min(total - 1, cleared));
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

  /* ---------- 퀴즈·퍼즐처럼 스테이지 프레임 밖의 커스텀 뷰 ---------- */
  KP.enterView = function (title, options) {
    options = options || {};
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
    KP.renderAd(document.getElementById('hub-ad'));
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
