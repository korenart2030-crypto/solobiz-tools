/* GAMEOK — 🪙 게임머니(냥) 지갑 · 실전 배팅 모드 · 열람권 환전 2026-12-22
   ------------------------------------------------------------------
   · 내부 단위 1 = 1만(10,000). 1,000 = 1,000만 냥 = 10M Coins = 1,000万両
     = 1,000萬金幣 = 10 Mio. Münzen = 10 M Pièces = 10 M Monedas = 📚 책 열람권 1장
   · window.KP_NYANG_MODE:
       'big' (기본 A안) — 일반 AI 연습 대전은 100% 무료, 🔥 큰판(고수 큰판)에서만 배팅
       'all' (B안)      — 모든 게임에 배팅 적용 (window.KP_NYANG_MODE = 'all' 한 줄로 전환)
   · 첫 방문 1,000(=1,000만 냥) 무료 지급 → 바로 큰판 체험 가능
   · 열람권 1장 → 1,000 충전 (KP.tickets.spend(1) — korenart.kr 서재와 공용 열람권함)
   · 앱 모드(GAMEOK_APP_MODE)에서는 배팅·충전 요소를 전부 숨긴다.
*/
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  function appMode() { try { return !!(KP.appMode || window.GAMEOK_APP_MODE === true); } catch (e) { return false; } }
  function ls(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function jget(k) { try { return JSON.parse(ls(k) || 'null'); } catch (e) { return null; } }
  function jset(k, o) { try { localStorage.setItem(k, JSON.stringify(o)); } catch (e) {} }
  function num(v) { var n = Number(v); return isFinite(n) ? n : 0; }

  var K_NYANG = 'knplay_nyang_v2', K_OLD = 'knplay_nyang_v1';
  var STARTER = 1000;     /* 첫 방문 지급 = 1,000만 냥 (큰판에서 바로 10~20판 체험) */
  var PASS_UNITS = 1000;  /* 열람권 1장 → 1,000만 냥 */

  /* 언어별 게임머니 표기 — ko 냥 · en Coins · ja 両 · zh 金幣 · de Münzen · fr Pièces · es Monedas */
  var CUR = {
    ko: function (v) { return v === 0 ? '0냥' : v.toLocaleString('en-US') + '만 냥'; },
    en: function (v) { if (v === 0) return '0 Coins'; var m = Math.round(v / 100 * 100) / 100; return m.toString() + 'M Coins'; },
    ja: function (v) { return v === 0 ? '0両' : v.toLocaleString('en-US') + '万両'; },
    zh: function (v) { return v === 0 ? '0金幣' : v.toLocaleString('en-US') + '萬金幣'; },
    de: function (v) { var c = v * 10000; if (c >= 1000000) return (Math.round(c / 10000) / 100).toLocaleString('de-DE') + ' Mio. Münzen'; return c.toLocaleString('de-DE') + ' Münzen'; },
    fr: function (v) { var c = v * 10000; if (c >= 1000000) return (Math.round(c / 10000) / 100).toLocaleString('fr-FR') + ' M Pièces'; return c.toLocaleString('fr-FR') + ' Pièces'; },
    es: function (v) { var c = v * 10000; if (c >= 1000000) return (Math.round(c / 10000) / 100).toLocaleString('es-ES') + ' M Monedas'; return c.toLocaleString('es-ES') + ' Monedas'; }
  };

  function mode() {
    var m = '';
    try { m = String(window.KP_NYANG_MODE || 'big').toLowerCase(); } catch (e) {}
    return (m === 'all') ? 'all' : 'big';
  }

  KP.nyang = (function () {
    var listeners = [];
    var exchEl = null;

    function load() {
      var raw = jget(K_NYANG);
      var o = (raw && typeof raw === 'object') ? raw : null;
      if (!o) {
        /* v1(첫 지급 500) → v2(첫 지급 1,000) 승계:
           · v1 첫 지급분(500)을 아직 그대로 들고 있을 때만 새 첫 지급(1,000)으로 올리고,
           · 이미 쓴 잔고(0 포함 — 올인!)는 절대 되살리지 않고 그대로 승계한다. */
        var old = jget(K_OLD);
        if (old && typeof old === 'object' && old.init) {
          var ob = Math.max(0, Math.round(num(old.bal)));
          o = { bal: (ob === 500 ? STARTER : ob), init: true, at: Date.now(), v: 2, mig: 2 };
          jset(K_NYANG, o);
        } else {
          o = { bal: 0, init: false, at: Date.now(), v: 2 };
        }
      } else {
        /* 2026-12-22 1회 보정: 첫 v2 이전 로직이 'v1에서 이미 쓴 잔고(0 포함)'를 1,000으로 되살린 문제 되돌림 */
        if (o.v === 2 && o.mig == null) {
          var old2 = jget(K_OLD);
          if (old2 && typeof old2 === 'object' && old2.init) {
            var ob2 = Math.max(0, Math.round(num(old2.bal)));
            if (ob2 < 500 && num(o.bal) === STARTER) o.bal = ob2;
          }
          o.mig = 2; save(o);
        }
        /* 저장된 기록이 있으면 첫 체험 지급을 다시 주지 않는다 — 0냥은 반드시 0냥으로 유지 */
        o.init = true;
      }
      if (typeof o.bal !== 'number' || !isFinite(o.bal) || o.bal < 0) o.bal = 0;
      return o;
    }
    function save(o) { o.at = Date.now(); o.v = 2; jset(K_NYANG, o); }

    function ensure() {
      var o = load();
      if (!o.init) { o.init = true; o.bal = STARTER; save(o); refresh(); return { granted: true, bal: o.bal }; }
      return { granted: false, bal: o.bal };
    }
    function bal() { ensure(); return load().bal; }
    function setBal(n) { var o = load(); o.init = true; o.bal = Math.max(0, Math.round(num(n))); save(o); fire(); return o.bal; }
    function add(n) { return setBal(bal() + Math.round(num(n))); }
    function sub(n) { return setBal(bal() - Math.round(num(n))); }

    function fmt(n) {
      var v = Math.round(num(n));
      var f = CUR[KP.lang] || CUR.ko;
      try { return f(v); } catch (e) { return v.toLocaleString('en-US') + '만 냥'; }
    }
    function fmtShort(n) { return fmt(n); }

    function tickets() { return (KP.tickets && KP.tickets.total) ? KP.tickets.total() : 0; }
    function isVip() { if (appMode()) return false; try { return !!(window.KP.ads && KP.ads.isAdFree && KP.ads.isAdFree()); } catch (e) { return false; } }
    function subUrl() { if (appMode()) return '#'; try { return window.KORENART_SUBSCRIBE_URL || ('https://korenart.kr/store/' + (KP.lang || 'ko') + '/?subscribe=1'); } catch (e) { return 'https://korenart.kr/store/'; } }
    function storeUrl() {
      try { if (KP.tickets && KP.tickets.storeUrl) return KP.tickets.storeUrl(); } catch (e) {}
      return 'https://korenart.kr/store/' + ((KP.lang === 'de' || KP.lang === 'fr' || KP.lang === 'es') ? 'en' : (KP.lang || 'ko')) + '/';
    }

    function exchangeTicket() {
      if (!KP.tickets || !KP.tickets.spend) return false;
      if (tickets() < 1) return false;
      if (!KP.tickets.spend(1)) return false;
      add(PASS_UNITS);
      try { if (KP.track) KP.track('nyang_exchange', { units: PASS_UNITS, bal: bal(), lang: KP.lang }); } catch (e) {}
      try { if (KP.tickets.refreshHeader) KP.tickets.refreshHeader(true); } catch (e2) {}
      return true;
    }

    function refresh() {
      try {
        var v = bal();
        var els = document.querySelectorAll('[data-nyang-bal]');
        for (var i = 0; i < els.length; i++) els[i].textContent = KP.t('nyangBalance', { n: fmt(v) });
        var amt = document.querySelectorAll('[data-nyang-amt]');
        for (var j = 0; j < amt.length; j++) amt[j].textContent = fmt(v);
        var tks = document.querySelectorAll('[data-nyang-tickets]');
        for (var k = 0; k < tks.length; k++) tks[k].textContent = String(tickets());
      } catch (e) {}
    }
    function fire() { refresh(); for (var i = 0; i < listeners.length; i++) { try { listeners[i](); } catch (e) {} } }
    function onChange(fn) { listeners.push(fn); }

    /* ---------- 🎫 열람권 → 게임머니 교환 모달 (게임 안·로비 어디서든) ---------- */
    function closeExchange() { if (exchEl && exchEl.parentNode) exchEl.parentNode.removeChild(exchEl); exchEl = null; }
    function openExchange() {
      if (appMode()) return;
      closeExchange();
      ensure();
      var tks = tickets();
      var box = KP.h('div', { class: 'roommodal roommodal--exchange', role: 'dialog', 'aria-modal': 'true', 'data-nyang-exchange-modal': '1' });
      box.appendChild(KP.h('button', { class: 'roommodal__x', type: 'button', 'aria-label': KP.t('bigClose'), onclick: closeExchange }, '✕'));
      box.appendChild(KP.h('h2', { class: 'roommodal__h', text: KP.t('nyangExchangeTitle') }));
      var balEl = KP.h('div', { class: 'roommodal__bal', 'data-nyang-exchange-bal': '1', text: KP.t('nyangBalance', { n: fmt(bal()) }) });
      box.appendChild(balEl);
      var tkLine = KP.h('div', { class: 'roommodal__tk', 'data-nyang-exchange-tk': '1', text: KP.t('nyangTicketCount', { n: tks }) });
      box.appendChild(tkLine);
      box.appendChild(KP.h('p', { class: 'roommodal__sub', text: KP.t('nyangExchangeNote') }));
      var row = KP.h('div', { class: 'roommodal__btns' });
      /* 2026-12-22 — 열람권 0장 안내: 모달 뒤(z-index 99)에 가려 안 보이던 토스트와 별개로,
         교환 버튼 바로 아래에 눈에 띄는 경고 박스(role=alert)로도 반드시 보이게 한다. */
      var msgEl = KP.h('div', { class: 'roommodal__msg roommodal__err' + (tks < 1 ? ' is-on' : ''), role: 'alert', 'aria-live': 'assertive', 'data-nyang-exchange-msg': '1', text: tks < 1 ? '⚠️ ' + KP.t('nyangNoTicket') : '' });
      var exBtn = KP.h('button', { class: 'btn ' + (tks >= 1 ? 'btn--gold' : 'btn--ghost'), type: 'button', 'data-nyang-exchange': '1', 'data-has-ticket': tks >= 1 ? '1' : '0', onclick: function () {
        if (exchangeTicket()) {
          KP.toast(KP.t('nyangExchangeOk'));
          var n2 = tickets();
          balEl.textContent = KP.t('nyangBalance', { n: fmt(bal()) });
          tkLine.textContent = KP.t('nyangTicketCount', { n: n2 });
          msgEl.textContent = ''; msgEl.className = 'roommodal__msg roommodal__err';
          exBtn.className = 'btn ' + (n2 >= 1 ? 'btn--gold' : 'btn--ghost');
          exBtn.setAttribute('data-has-ticket', n2 >= 1 ? '1' : '0');
          refresh();
        } else {
          /* 열람권이 없을 때: 토스트(최상위 z-index) + 모달 안 경고 박스를 동시에 표시 */
          KP.toast(KP.t('nyangNoTicket'));
          msgEl.textContent = '⚠️ ' + KP.t('nyangNoTicket');
          msgEl.className = 'roommodal__msg roommodal__err is-on';
          try { msgEl.classList.remove('is-nope'); void msgEl.offsetWidth; msgEl.classList.add('is-nope'); } catch (eS) {}
          try { exBtn.setAttribute('data-nope', '1'); exBtn.setAttribute('aria-describedby', 'kp-nyx-msg'); } catch (eA) {}
          try { var tk2 = tickets(); tkLine.textContent = KP.t('nyangTicketCount', { n: tk2 }); } catch (eT) {}
        }
      } }, KP.t('nyangExchange'));
      row.appendChild(exBtn);
      try { msgEl.setAttribute('id', 'kp-nyx-msg'); } catch (eI) {}
      row.appendChild(msgEl);
      row.appendChild(KP.h('a', { class: 'btn btn--book', href: storeUrl(), target: '_blank', rel: 'noopener', 'data-nyang-books': '1' }, KP.t('allInBooks')));
      box.appendChild(row);
      box.appendChild(KP.h('button', { class: 'btn btn--ghost roommodal__close', type: 'button', onclick: closeExchange }, KP.t('bigClose')));
      exchEl = KP.h('div', { id: 'kp-nyang-exchange', class: 'roommodal-back' }, box);
      exchEl.addEventListener('click', function (e) { if (e.target === exchEl) closeExchange(); });
      document.body.appendChild(exchEl);
      try { if (KP.track) KP.track('nyang_exchange_open', { lang: KP.lang, tickets: tks }); } catch (e) {}
    }

    return { KEY: K_NYANG, STARTER: STARTER, PASS_UNITS: PASS_UNITS, mode: mode,
      load: load, ensure: ensure, bal: bal, setBal: setBal, add: add, sub: sub, fmt: fmt, fmtShort: fmtShort,
      tickets: tickets, isVip: isVip, subUrl: subUrl, storeUrl: storeUrl, exchangeTicket: exchangeTicket,
      refresh: refresh, onChange: onChange, openExchange: openExchange, closeExchange: closeExchange };
  })();
})();
