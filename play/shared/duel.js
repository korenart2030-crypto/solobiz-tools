/* GAMEOK 5탄 — 냥 게임머니 · 1:1 친선 대결(대기 중 AI 연속 진행·즉시 1:1 전환) · 🔥 고수 큰판(천만냥방) · 이번 판 나가기 예약 · 하던 게임 복귀 2026-12-21
   · 정책: 1:1 친선 대결 = 승자 독서 열람권 +1장 · 하루 최대 2장 · 진 사람 손실 0 · 보상 상한 후에도 무제한
   · 냥은 게임 안에서만 쓰는 게임머니 (1,000만 냥 = 10M Coins = 1,000万両 = 1,000萬兩)
   · 1:1 인간 대전은 AI 밸런스 보정 없음 — 방 시드(crypto 난수) 기반 공정 셔플 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  function appMode() { return !!(KP.appMode || window.GAMEOK_APP_MODE === true); }
  function appBlocked(id) { try { return !!(appMode() && window.GameokApp && window.GameokApp.isBlocked && window.GameokApp.isBlocked(String(id || ''))); } catch (e) { return false; } }
  function nyangMode() { try { return (KP.nyang && KP.nyang.mode) ? KP.nyang.mode() : 'big'; } catch (e) { return 'big'; } }
  var API = window.KORENART_DUEL_API_URL || 'https://korenart-reviews-api.korenart2030.workers.dev/api/duel';
  var MEMBER_API = window.KORENART_MEMBER_API_URL || 'https://korenart-reviews-api.korenart2030.workers.dev/api/member';
  var DUEL_GAMES = ['gomoku', 'go', 'janggi', 'chess', 'shogi', 'xiangqi', 'othello', 'connect4', 'checkers'];
  /* 🔥 실전 큰판 — 각 나라 대표 정통 승부 종목 전체에 적용 (언어별 대표 종목 우선) */
  var BIG_BY_LANG = {
    ko: ['hwatu', 'janggi', 'go', 'gomoku', 'shogi', 'xiangqi', 'chess', 'othello', 'connect4', 'checkers', 'hanafuda'],
    ja: ['hanafuda', 'shogi', 'go', 'gomoku', 'janggi', 'xiangqi', 'chess', 'othello', 'connect4', 'checkers', 'hwatu'],
    en: ['chess', 'yacht', 'othello', 'connect4', 'checkers', 'gomoku', 'go', 'janggi', 'shogi', 'xiangqi', 'hwatu'],
    zh: ['twmahjong', 'xiangqi', 'gomoku', 'checkers', 'othello', 'connect4', 'chess', 'go', 'janggi', 'shogi', 'hwatu']
  };
  var BIG_GAMES = ['hwatu', 'hanafuda', 'twmahjong', 'janggi', 'shogi', 'xiangqi', 'chess', 'checkers', 'go', 'gomoku', 'othello', 'connect4', 'yacht'];
  /* 2026-12-24 KORENART-GAME-ECON-20261224 — 골든 이코노미 (E1~E3 패치 반영 · 단일 상수 소스 = DIFF_MULT):
     · 기본 판돈 150 (150만 냥 상당) — 화투·하나후다만 점당 20 (7점 기준 140)
     · 난이도 배수 DIFF_MULT: 입문 0.5× · 초급 1× · 중급 2.5× · 고급 5× · 초고수 10×
       → 고정 판돈 75 / 150 / 375 / 750 / 1,500만 냥 (화투·하나후다 7점 기준 70 / 140 / 350 / 700 / 1,400만 냥)
     · 입장 최소 잔고(minStake) = 판돈 전액 · 승리 지급 = 판돈×0.9 · 패배 차감 = 판돈 (보상/패배 대칭 · 손익분기 52.6%) */
  var STAKE = {
    hwatu: { perPoint: 20 }, hanafuda: { perPoint: 20 }, twmahjong: { fixed: 150 },
    janggi: { fixed: 150 }, shogi: { fixed: 150 }, xiangqi: { fixed: 150 }, chess: { fixed: 150 }, go: { fixed: 150 },
    gomoku: { fixed: 150 }, othello: { fixed: 150 }, connect4: { fixed: 150 }, checkers: { fixed: 150 }, yacht: { fixed: 150 }
  };
  var DIFF_MULT = [0.5, 1, 2.5, 5, 10];   /* 2026-12-24 — 입문 0.5× · 초급 1× · 중급 2.5× · 고급 5× · 초고수 10× (단일 상수 소스: 판돈 계산·모달 판돈표 모두 여기서 파생) */
  function bigList() { return BIG_BY_LANG[KP.lang] || BIG_GAMES; }
  var BIG_PAYOUT_NUM = 9, BIG_PAYOUT_DEN = 10; /* 큰판 승리 지급률 90% → 기대값 음수(수수료 10%) */
  var K_UID = 'knplay_duel_uid_v1', K_REF = 'knplay_myref_v1', K_RETURN = 'knplay_return_game_v1', K_LEAVE = 'knplay_leave_after_v1';

  function ls(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function setLs(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function jget(k) { try { return JSON.parse(ls(k) || 'null'); } catch (e) { return null; } }
  function jset(k, o) { try { localStorage.setItem(k, JSON.stringify(o)); } catch (e) {} }
  function rndHex(n) { var s = ''; try { var a = new Uint8Array(n); (window.crypto || window.msCrypto).getRandomValues(a); for (var i = 0; i < n; i++) s += (a[i] < 16 ? '0' : '') + a[i].toString(16); } catch (e) { for (var j = 0; j < n * 2; j++) s += Math.floor(Math.random() * 16).toString(16); } return s; }
  function uid() { var u = ls(K_UID); if (!/^[a-f0-9]{16,32}$/.test(u)) { u = rndHex(10); setLs(K_UID, u); } return u; }
  function myRef() { var r = ls(K_REF); if (!/^G[A-Z0-9]{6}$/.test(r)) { var al = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = 'G'; for (var i = 0; i < 6; i++) s += al.charAt(parseInt(rndHex(1), 16) % al.length); r = s; setLs(K_REF, r); } return r; }
  function num(v) { var n = Number(v); return isFinite(n) ? n : 0; }

  /* ============================================================
  /* KP.nyang — 🪙 게임머니 지갑은 shared/nyang.js 에서 먼저 정의한다 (nyang.js → duel.js 순서로 로드). */
  if (!KP.nyang) return;

  /* ============================================================
     KP.room — 고수 큰판(천만냥방) · 이번 판 치고 나가기 예약 · 하던 게임 복귀
     ============================================================ */
  KP.room = (function () {
    var big = null, leaveAfter = false, modal = null, allInEl = null;
    try { leaveAfter = ls(K_LEAVE) === '1'; } catch (e) {}
    function bigActive() { return !!big; }
    function bigFor(id) { return !!big && !big.automatic && big.gameId === id; }
    function bigAllowed(id) { if (appMode()) return false; return !!(KP.games && KP.games[id]); /* 🔥 실전 큰판 — 모든 게임 공용 */ }
    function stakeCfg(id) { return STAKE[id] || { fixed: 150 }; }
    function fixedStake(id) { var c = stakeCfg(id); return c.fixed || (c.perPoint * 7); }
    function curStage(id) {
      try { if (KP.cur && KP.cur.id === id) return Number(KP.cur.stage) || 0; } catch (e0) {}
      try { if (KP.progress) return Number(KP.progress.get(id)) || 0; } catch (e1) {}
      return 0;
    }
    /* 난이도 배수 — 단계의 난이도 그룹(g 0..4)을 KP.gate.stageGroup 에서 읽는다 */
    function diffMult(id, stageIdx) {
      try {
        var g = (KP.gate && KP.gate.stageGroup) ? KP.gate.stageGroup(id, Number(stageIdx) || 0) : 0;
        return DIFF_MULT[g] != null ? DIFF_MULT[g] : 1;
      } catch (e) { return 1; }
    }
    /* 기본 판돈(배수 전) */
    function stakeOf(id, info) {
      var c = stakeCfg(id);
      if (c.perPoint) {
        var pts = info && info.nyang && info.nyang.score ? Math.abs(num(info.nyang.score)) : 7;
        return Math.max(c.perPoint * 2, Math.round(pts * c.perPoint));
      }
      return c.fixed;
    }
    /* 실제 판돈 = 기본 판돈 × 난이도 배수 */
    function stakeOfStage(id, info, stageIdx) {
      var st = (stageIdx == null) ? curStage(id) : stageIdx;
      var base = stakeOf(id, info);
      return Math.max(1, Math.round(base * diffMult(id, st)));
    }
    function minStake(id, stageIdx) {
      var st = (stageIdx == null) ? curStage(id) : stageIdx;
      /* KORENART-GAME-ECON-20261224 E1 — 입장 최소 잔고 = 판돈 전액(기본 판돈 × 난이도 배수).
         종전 '기본 판돈의 절반'(stake/2)은 패배 정산 min(잔고, 판돈) 과 겹쳐, 잔고를 최소치 근처로 맞추면
         손익분기 승률이 35.7%까지 떨어지는 양수 EV 익스플로잇(중급 EV +0.2×판돈)이었다. */
      var base = Math.max(1, Math.round(fixedStake(id)));
      return Math.max(1, Math.round(base * diffMult(id, st)));
    }

    function groupStakeInfo(gameId, groupIdx) {
      var g = Math.max(0, Math.min(4, Number(groupIdx) || 0));
      var c = stakeCfg(gameId);
      var mult = DIFF_MULT[g] != null ? DIFF_MULT[g] : 1;
      var base = Math.max(1, Math.round(fixedStake(gameId)));
      var min = Math.max(1, Math.round(base * mult));
      return { g: g, mult: mult, perPoint: !!c.perPoint, perPointUnit: c.perPoint ? Math.max(1, Math.round(c.perPoint * mult)) : 0, stake: min, minStake: min };
    }
    function firstStageOfGroup(gameId, g) {
      try {
        var m = (KP.stageMeta && KP.stageMeta(gameId)) || null;
        if (m && m.stages) for (var i = 0; i < m.stages.length; i++) if ((Number(m.stages[i].g) || 0) === Number(g)) return i;
      } catch (e0) {}
      return 0;
    }
    function highestAffordable(gameId) {
      if (appMode()) return null;
      try {
        var bal = KP.nyang.bal();
        for (var g = 4; g >= 0; g--) {
          var inf = groupStakeInfo(gameId, g);
          if (bal >= inf.minStake) {
            var m = (KP.stageMeta && KP.stageMeta(gameId)) || null;
            var label = (m && m.groups && m.groups[g] && m.groups[g].label) || '';
            return { g: g, stage: firstStageOfGroup(gameId, g), label: label, stake: inf.minStake, perPoint: inf.perPoint, perPointUnit: inf.perPointUnit };
          }
        }
      } catch (e1) {}
      return null;
    }
    function saveReturn(gameId, stage, mode) {
      var o = { game: gameId || '', stage: stage || 0, mode: mode || 'big', at: Date.now() };
      jset(K_RETURN, o);
      return o;
    }
    function readReturn() {
      try {
        var q = new URLSearchParams(location.search);
        var rg = q.get('return_game') || q.get('returnGame') || '';
        if (rg && /^[a-z0-9_]{2,24}$/.test(rg)) return appBlocked(rg) ? null : { game: rg, fromUrl: true };
      } catch (e) {}
      var o = jget(K_RETURN);
      if (o && o.game) return appBlocked(o.game) ? null : o;
      return null;
    }
    function clearReturn() { try { localStorage.removeItem(K_RETURN); } catch (e) {} }
    function booksUrl(gameId) { return 'https://korenart.kr/store/' + (KP.lang || 'ko') + '/?return_game=' + encodeURIComponent(gameId || ''); }

    /* 👑 ad_free === true 유료 구독자(VIP): 3시간마다 +500 자동 충전 (최대 2,000) — 열람권 적립·소모 없음 */
    function vipAutoRefill(gameId) {
      if (appMode()) {
        /* 앱 모드: 게임머니는 무료 — 최소 판돈 미만이면 1,000만 냥 무료 자동 충전 */
        var min0 = gameId ? minStake(gameId) : 1;
        if (KP.nyang.bal() >= min0) return false;
        KP.nyang.add(1000);
        KP.nyang.refresh();
        try { KP.toast(KP.t('appFreeRefill')); } catch (e) {}
        return true;
      }
      if (!KP.nyang.isVip || !KP.nyang.isVip()) return false;
      var added = 0;
      try { added = KP.nyang.vipRefill ? KP.nyang.vipRefill() : 0; } catch (e0) {}
      return added > 0;
    }
    function fmtCountdown(ms) {
      var s = Math.max(0, Math.ceil((Number(ms) || 0) / 1000));
      var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), ss = s % 60;
      function p2(n) { return (n < 10 ? '0' : '') + n; }
      return h > 0 ? (h + ':' + p2(m) + ':' + p2(ss)) : (m + ':' + p2(ss));
    }
    /* 👑 VIP 전용 올인 화면 (광고 0 · 열람권 적립/소모 없음):
       다음 3시간 +500 자동 충전 카운트다운 + '👑 친구에게 나눠 주기 → 게임머니 +500' (열람권 아님!) */
    function openVipAllIn(gameId, stage, mode) {
      closeAllIn();
      /* 2026-12-24 #67267 — 거짓 올인 방지(표시 직전 재확인) */
      try {
        KP.nyang.ensure();
        var balV = KP.nyang.bal();
        var minV = gameId ? (minStake(gameId, stage) || 1) : 1;
        if (balV > 0 && balV >= minV) {
          try { if (KP.track) KP.track('allin_false_alarm_skipped', { game_id: gameId || '', bal: balV, min: minV, mode: mode || 'vip' }); } catch (eT1) {}
          if (big && big.gameId === gameId) { try { KP.renderGame(); } catch (eR2) {} }
          try { renderBar(KP.cur && KP.cur.id); } catch (eR3) {}
          return;
        }
      } catch (eCk2) {}
      if (appMode()) return;
      try { if (KP.nyang.setReturnGame && gameId) KP.nyang.setReturnGame(gameId); } catch (eSG) {}
      var box = KP.h('div', { class: 'roommodal roommodal--allin roommodal--vip', role: 'dialog', 'aria-modal': 'true', 'data-allin-modal': '1', 'data-vip-allin': '1' });

      var __vB = KP.nyang.bal(), __vM = gameId ? (minStake(gameId, stage) || 1) : 1, __vS = __vB > 0;
      box.setAttribute('data-allin-kind', __vS ? 'short' : 'allin');
      if (__vS) {
        box.appendChild(KP.h('h2', { class: 'roommodal__h', 'data-allin-title': 'short', text: KP.t('shortStakeTitle') }));
        var __vAff = highestAffordable(gameId);
        if (__vAff) { var __vGo = KP.h('button', { class: 'btn btn--primary', type: 'button', 'data-short-play-lower': '1', 'data-short-stage': String(__vAff.stage), onclick: function () { clearInterval(iv); closeAllIn(); KP.openGame(gameId, __vAff.stage); } }, KP.t('shortStakePlayLower', { label: __vAff.label, stake: KP.nyang.fmt(__vAff.stake) })); box.appendChild(__vGo); }
      } else {
        box.appendChild(KP.h('h2', { class: 'roommodal__h', 'data-allin-title': 'allin', text: KP.t('allInTitle') }));
      }
      box.appendChild(KP.h('div', { class: 'roommodal__vip', 'data-vip-badge': '1', text: '👑 ' + KP.t('vipBadge') }));
      if (__vS) box.appendChild(KP.h('p', { class: 'roommodal__sub', 'data-allin-sub': 'short', text: KP.t('shortStakeSub', { bal: KP.nyang.fmt(__vB), min: KP.nyang.fmt(__vM), diff: KP.nyang.fmt(Math.max(0, __vM - __vB)) }) }));
      box.appendChild(KP.h('div', { class: 'roommodal__bal', 'data-nyang-bal': '1', text: KP.t('nyangBalance', { n: KP.nyang.fmt(KP.nyang.bal()) }) }));
      var cd = KP.h('p', { class: 'roommodal__sub', 'data-vip-countdown': '1', text: KP.t('vipNextRefill', { t: fmtCountdown(KP.nyang.vipNextMs ? KP.nyang.vipNextMs() : 0) }) });
      box.appendChild(cd);
      var iv = setInterval(function () {
        try { if (!document.body.contains(cd)) { clearInterval(iv); return; } cd.textContent = KP.t('vipNextRefill', { t: fmtCountdown(KP.nyang.vipNextMs ? KP.nyang.vipNextMs() : 0) }); } catch (e) {}
      }, 1000);
      var row = KP.h('div', { class: 'roommodal__btns' });
      function vipShareLabel() { var lf = KP.nyang.vipShareLeftToday ? KP.nyang.vipShareLeftToday() : 0; return KP.t('vipShareGive', { n: KP.nyang.fmt(500) }) + ' · ' + KP.t('vipShareLeft', { n: lf }); }
      var vsh = KP.h('button', { class: 'btn btn--gold', type: 'button', 'data-allin-vip-share': '1', onclick: function () {
        var g = KP.nyang.vipShareBonus ? KP.nyang.vipShareBonus() : 0;
        try {
          vsh.textContent = vipShareLabel(); vsh.disabled = (KP.nyang.vipShareLeftToday ? KP.nyang.vipShareLeftToday() : 0) <= 0 ? true : false;
          if (g > 0) { var be = box.querySelector('[data-nyang-bal]'); if (be) be.textContent = KP.t('nyangBalance', { n: KP.nyang.fmt(KP.nyang.bal()) }); if (KP.nyang.bal() >= minStake(gameId)) { clearInterval(iv); closeAllIn(); if (big && big.gameId === gameId) KP.renderGame(); } }
        } catch (e) {}
      } }, vipShareLabel());
      if ((KP.nyang.vipShareLeftToday ? KP.nyang.vipShareLeftToday() : 0) <= 0) vsh.disabled = true;
      row.appendChild(KP.h('button', { class: 'btn btn--gold allin-vip-instant', type: 'button', 'data-allin-vip-instant': '1', onclick: function () {
        var g = KP.nyang.vipInstantTopUp ? KP.nyang.vipInstantTopUp() : 0;
        try { if (g > 0) { clearInterval(iv); closeAllIn(); if (big && big.gameId === gameId) KP.renderGame(); } } catch (e) {}
      } }, KP.t('vipInstant')));
      row.appendChild(vsh);
      row.appendChild(KP.h('button', { class: 'btn btn--ghost', type: 'button', onclick: function () { clearInterval(iv); closeAllIn(); exitBig(); } }, KP.t('bigClose')));
      box.appendChild(row);
      allInEl = KP.h('div', { id: 'kp-allin-modal', class: 'roommodal-back' }, box);
      document.body.appendChild(allInEl);
      try { if (KP.nyang.bal() === 0 && !(window.korenPetBubble && window.korenPetBubble.inline) && KP.voice && KP.voice.callout) KP.voice.callout('allin', 'me', { text: KP.t('calloutAllin') }); } catch (eV) {}
      return box;
    }
    function closeModal() { if (modal && modal.parentNode) modal.parentNode.removeChild(modal); modal = null; }
    function closeAllIn() { if (allInEl && allInEl.parentNode) allInEl.parentNode.removeChild(allInEl); allInEl = null; }

    function openBigModal(gameId) {
      if (appMode()) return; /* 앱 모드: 냥 게임머니·큰판(모의 도박 화폐 배팅) 숨김 — 순수 무료 AI 대전만 */
      var en = KP.nyang.ensure();
      if (en.granted) KP.toast(KP.t('bigTrialGrant'));
      KP.nyang.refresh();
      closeModal();
      var box = KP.h('div', { class: 'roommodal', role: 'dialog', 'aria-modal': 'true', 'data-big-modal': '1' });
      box.appendChild(KP.h('button', { class: 'roommodal__x', type: 'button', 'aria-label': KP.t('bigClose'), onclick: closeModal }, '✕'));
      box.appendChild(KP.h('h2', { class: 'roommodal__h', text: KP.t('bigTitle') }));
      box.appendChild(KP.h('p', { class: 'roommodal__sub', text: KP.t('bigSub') }));
      box.appendChild(KP.h('div', { class: 'roommodal__bal', 'data-nyang-bal': '1', text: KP.t('nyangBalance', { n: KP.nyang.fmt(KP.nyang.bal()) }) }));
      if (KP.nyang.isVip()) box.appendChild(KP.h('div', { class: 'roommodal__vip', 'data-vip-badge': '1', text: KP.t('vipBadge') + ' · ' + KP.t('subPerks') }));
      var cfg = stakeCfg(gameId);
      box.appendChild(KP.h('div', { class: 'roommodal__stake', text: cfg.perPoint ? KP.t('bigStake', { n: KP.nyang.fmt(cfg.perPoint) }) : KP.t('bigStakeFixed', { n: KP.nyang.fmt(cfg.fixed) }) }));
      try {
        var baseF = fixedStake(gameId);
        /* KORENART-GAME-ECON-20261224 E2 — 모달 판돈표를 실제 차감(stakeOfStage)과 같은 DIFF_MULT 단일 소스에서 계산 (불일치 0) */
        var stakeVals = DIFF_MULT.map(function (m) { return KP.nyang.fmt(Math.max(1, Math.round(baseF * m))); });
        box.appendChild(KP.h('p', { class: 'roommodal__note', 'data-stake-diff': '1', 'data-stake-source': 'DIFF_MULT', 'data-stake-base': String(baseF), text: KP.t('bigStakeDiff', {
          a: stakeVals[0], b: stakeVals[1], c: stakeVals[2], d: stakeVals[3], e: stakeVals[4] }) }));
      } catch (eSD) {}
      box.appendChild(KP.h('p', { class: 'roommodal__rule', text: KP.t('bigRule1') }));
      box.appendChild(KP.h('p', { class: 'roommodal__rule', text: KP.t('bigRule2') }));
      box.appendChild(vipStripEl());
      var row = KP.h('div', { class: 'roommodal__btns' });
      var startBtn = KP.h('button', { class: 'btn btn--gold', type: 'button', 'data-big-start': '1', onclick: function () { closeModal(); startBig(gameId); } }, KP.t('bigStart'));
      var exBtn = KP.h('button', { class: 'btn btn--book', type: 'button', 'data-nyang-exchange': '1', onclick: async function () {
        if (exBtn.getAttribute('data-kp-busy') === '1') return;
        try { exBtn.setAttribute('data-kp-busy', '1'); exBtn.disabled = true; setTimeout(function () { try { exBtn.removeAttribute('data-kp-busy'); exBtn.disabled = false; } catch (eBg) {} }, 800); } catch (eBg0) {}
        if (await KP.nyang.exchangeTicket()) { if (!window.KPTicketPet && !(window.KPGameExchange && KPGameExchange.shown && KPGameExchange.shown('to_nyang'))) KP.toast(KP.t('nyangExchangeOk')); KP.nyang.refresh(); box.querySelector('[data-nyang-bal]').textContent = KP.t('nyangBalance', { n: KP.nyang.fmt(KP.nyang.bal()) }); if (KP.flashTickets) KP.flashTickets(); }
        else if (!window.KPGameExchange) KP.toast(KP.t('nyangNoTicket'));
      } }, KP.t('nyangExchange'));
      row.appendChild(startBtn); if (!appMode()) row.appendChild(exBtn);
      box.appendChild(row);
      box.appendChild(KP.h('p', { class: 'roommodal__note', text: KP.t('nyangTrialNote') }));
      /* KORENART-GAME-ECON-20261224 — 확정 환율 안내: 열람권 1장 → 1,000만 냥 / 2,000만 냥 → 열람권 1장(하루 1장) */
      try {
        box.appendChild(KP.h('p', { class: 'roommodal__note', 'data-nyang-sell-note': '1', text: KP.t('nyangSellNote', {
          n: KP.nyang.fmt(KP.nyang.SELL_UNITS || 2000), u: KP.nyang.fmt(KP.nyang.PASS_UNITS || 1000), c: KP.nyang.SELL_DAILY_CAP || 1 }) }));
      } catch (eSN) {}
      box.appendChild(KP.h('button', { class: 'btn btn--ghost roommodal__close', type: 'button', onclick: closeModal }, KP.t('bigClose')));
      modal = KP.h('div', { id: 'kp-room-modal', class: 'roommodal-back' }, box);
      modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
      document.body.appendChild(modal);
    }
    function openBigPicker() {
      if (appMode()) return;
      KP.nyang.ensure();
      closeModal();
      var box = KP.h('div', { class: 'roommodal roommodal--picker', role: 'dialog', 'aria-modal': 'true', 'data-big-picker': '1' });
      box.appendChild(KP.h('button', { class: 'roommodal__x', type: 'button', 'aria-label': KP.t('bigClose'), onclick: closeModal }, '✕'));
      box.appendChild(KP.h('h2', { class: 'roommodal__h', text: KP.t('bigTitle') }));
      box.appendChild(KP.h('p', { class: 'roommodal__sub', text: KP.t('bigSub') }));
      box.appendChild(KP.h('div', { class: 'roommodal__bal', 'data-nyang-bal': '1', text: KP.t('nyangBalance', { n: KP.nyang.fmt(KP.nyang.bal()) }) }));
      if (KP.nyang.isVip()) box.appendChild(KP.h('div', { class: 'roommodal__vip', text: KP.t('vipBadge') + ' · ' + KP.t('subPerks') }));
      box.appendChild(vipStripEl());
      var grid = KP.h('div', { class: 'bigpick' });
      var ids = Object.keys(KP.games || {});
      var order = bigList().concat(ids.filter(function (x) { return bigList().indexOf(x) < 0; }));
      order.forEach(function (gid) {
        if (!KP.games[gid]) return;
        grid.appendChild(KP.h('button', { class: 'bigpick__item', type: 'button', 'data-big-pick': gid, onclick: function () { closeModal(); openBigModal(gid); } }, [
          KP.h('span', { class: 'bigpick__ico', text: (KP.games[gid].icon || '🎮') }),
          KP.h('span', { class: 'bigpick__t', text: KP.t(KP.games[gid].titleKey) })
        ]));
      });
      box.appendChild(grid);
      box.appendChild(KP.h('button', { class: 'btn btn--ghost roommodal__close', type: 'button', onclick: closeModal }, KP.t('bigClose')));
      modal = KP.h('div', { id: 'kp-room-modal', class: 'roommodal-back' }, box);
      modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
      document.body.appendChild(modal);
    }
    function startBig(gameId) {
      if (appMode()) return;
      KP.nyang.ensure();
      if (KP.nyang.bal() < minStake(gameId)) { vipAutoRefill(gameId); if (KP.nyang.bal() < minStake(gameId)) { openAllIn(gameId, 0, 'big'); return; } }
      big = { gameId: gameId, rounds: 0 };
      if (KP.cur && KP.cur.id === gameId && KP.cur.def) { KP.renderGame(); }
      else KP.openGame(gameId);
      KP.toast(KP.t('bigTitle'));
    }
    function exitBig() { big = null; KP.exitGame(); }
    function clearBig() { big = null; }
    function shortStakePerks() {
      var copy = {
        "ko": "잔액이 부족하면 열람권으로 충전한 뒤 이어갈 수 있어요. 구독하면 매일 자정에 최대 5,000만 냥을 더 받아요. 보유 한도는 5억 냥이에요.",
        "en": "Use a book pass to top up and keep playing. Subscribers receive up to 50 million coins at midnight, with a balance limit of 500 million.",
        "ja": "閲覧券で補充してゲームを続けられます。定期購読なら毎日午前0時に最大5,000万両が加算されます。保有上限は5億両です。",
        "zh": "可用閱讀券補充金幣後繼續遊戲。訂閱後每天午夜最多補充 5,000 萬金幣，持有上限為 5 億。",
        "de": "Mit einem Lesepass kannst du dein Guthaben aufladen und weiterspielen. Im Abo erhältst du um Mitternacht bis zu 50 Mio. Münzen. Das Guthaben ist auf 500 Mio. begrenzt.",
        "fr": "Utilisez un pass de lecture pour recharger votre solde et poursuivre la partie. Avec l’abonnement, vous recevez jusqu’à 50 millions de pièces à minuit, dans la limite de 500 millions.",
        "es": "Usa un pase de lectura para recargar y seguir jugando. Con la suscripción recibes hasta 50 millones de monedas a medianoche, con un saldo máximo de 500 millones."
      };
      return copy[KP.lang] || copy.en;
    }
    function openAllIn(gameId, stage, mode) {
      closeAllIn();
      if (appMode()) return; /* 앱 모드: 충전·올인 모달 없음 */
      /* 2026-12-24 #67267 — '거짓 올인' 방지: 띄우기 직전에 실제 잔고·최소 판돈을 다시 확인한다.
         잔고가 최소 판돈 이상이면 올인 팝업을 띄우지 않고 조용히 게임을 이어 간다. */
      try {
        KP.nyang.ensure();
        var balNow = KP.nyang.bal();
        var minNow = gameId ? (minStake(gameId, stage) || 1) : 1;
        if (balNow > 0 && balNow >= minNow) {
          try { if (KP.track) KP.track('allin_false_alarm_skipped', { game_id: gameId || '', bal: balNow, min: minNow, mode: mode || '' }); } catch (eT0) {}
          if (big && big.gameId === gameId) { try { KP.renderGame(); } catch (eR0) {} }
          try { renderBar(KP.cur && KP.cur.id); } catch (eR1) {}
          return;
        }
      } catch (eCk) {}
      if (vipAutoRefill(gameId) && KP.nyang.bal() >= minStake(gameId)) { if (big && big.gameId === gameId) KP.renderGame(); return; }
      /* 👑 VIP(무광고 구독): 광고 0 · 열람권 적립/소모 없음 — 전용 카운트다운 + 나눠주기(+500 게임머니) 화면 */
      if (KP.nyang.isVip && KP.nyang.isVip() && KP.nyang.bal() < minStake(gameId)) { openVipAllIn(gameId, stage, mode); return; }
      var tks = KP.nyang.tickets();
      try { if (KP.nyang.setReturnGame && gameId) KP.nyang.setReturnGame(gameId); } catch (eSG2) {}

      var __balA = KP.nyang.bal(), __minA = gameId ? (minStake(gameId, stage) || 1) : 1;
      var __shortA = __balA > 0;
      var box = KP.h('div', { class: 'roommodal roommodal--allin', role: 'dialog', 'aria-modal': 'true', 'data-allin-modal': '1', 'data-allin-kind': __shortA ? 'short' : 'allin' });
      if (__shortA) {
        box.appendChild(KP.h('h2', { class: 'roommodal__h', 'data-allin-title': 'short', text: KP.t('shortStakeTitle') }));
        box.appendChild(KP.h('p', { class: 'roommodal__sub', 'data-allin-sub': 'short', text: KP.t('shortStakeSub', { bal: KP.nyang.fmt(__balA), min: KP.nyang.fmt(__minA), diff: KP.nyang.fmt(Math.max(0, __minA - __balA)) }) }));
        var __affA = highestAffordable(gameId);
        if (__affA) box.appendChild(KP.h('button', { class: 'btn btn--primary', type: 'button', 'data-short-play-lower': '1', 'data-short-stage': String(__affA.stage), onclick: function () {
          try { KP.track && KP.track('short_stake_play_lower', { game_id: gameId || '', stage: __affA.stage, g: __affA.g }); } catch (eS0) {}
          closeAllIn(); KP.openGame(gameId, __affA.stage);
        } }, KP.t('shortStakePlayLower', { label: __affA.label, stake: KP.nyang.fmt(__affA.stake) + (__affA.perPoint ? ' · ' + KP.t('shortStakePerPoint', { p: KP.nyang.fmt(__affA.perPointUnit) }) : '') })));
      } else {
        box.appendChild(KP.h('h2', { class: 'roommodal__h', 'data-allin-title': 'allin', text: KP.t('allInTitle') }));
        box.appendChild(KP.h('p', { class: 'roommodal__sub', 'data-allin-sub': 'allin', text: KP.t('allInSub') }));
      }
      box.appendChild(KP.h('div', { class: 'roommodal__bal', 'data-nyang-bal': '1', text: KP.t('nyangBalance', { n: KP.nyang.fmt(__balA) }) }));
      /* 2026-12-22 — 열람권 0장이면 다음 할 일 한 단계 카드 먼저 */
      try { if (tks < 1 && KP.nyang.funnelCard) box.appendChild(KP.nyang.funnelCard()); } catch (eFC2) {}
      /* ::KP_INSTALL_REWARD_20261223:: 3단계 퍼널 ① PWA 바탕화면 추가 3종 보상 CTA — 티켓 0장이면 funnelCard 안에 이미 포함, tks>=1 일 때만 단독 */
      try { if (tks >= 1 && window.KPInstallReward && KPInstallReward.cta) { var ircA = KPInstallReward.cta('game'); if (ircA) box.appendChild(ircA); } } catch (eIRA) {}
      var row = KP.h('div', { class: 'roommodal__btns' });
      /* ① 열람권 1장 → 1,000만 냥 충전 */
      row.appendChild(KP.h('button', { class: 'btn ' + (tks >= 1 ? 'btn--gold' : 'btn--ghost'), type: 'button', 'data-allin-ticket': '1', 'data-has-ticket': tks >= 1 ? '1' : '0', onclick: async function () {
        if (await KP.nyang.exchangeTicket()) {
          if (!window.KPTicketPet && !(window.KPGameExchange && KPGameExchange.shown && KPGameExchange.shown('to_nyang'))) KP.toast(KP.t('nyangExchangeOk')); closeAllIn();
          if (KP.nyang.bal() < __minA) openAllIn(gameId,stage,mode);
          else if (!KP.cur || KP.cur.id !== gameId) KP.openGame(gameId,stage);
          else if (KP._curGameEnded) KP.renderGame();
          else renderBar(gameId);
          KP.nyang.refresh();
        } else if (!window.KPGameExchange) KP.toast(KP.t('nyangNoTicket'));
      } }, KP.t('allInTicket')));
      /* ② 📚 책 읽고 열람권 모아오기 — 하던 게임 저장 후 이동 */
      var goBooks = KP.h('button', { class: 'btn ' + (tks >= 1 ? 'btn--ghost' : 'btn--book'), type: 'button', 'data-allin-books': '1', onclick: function () {
        saveReturn(gameId, stage || 0, mode || 'big');
        try { if (KP.nyang.markNeedCharge) KP.nyang.markNeedCharge(); } catch (eMC2) {}
        KP.toast(KP.t('allInBooksSaved'));
        try { KP.track && KP.track('allin_books_click', { game_id: gameId || '' }); } catch (e) {}
        setTimeout(function () { location.href = booksUrl(gameId); }, 350);
      } }, KP.t('allInBooks'));
      row.appendChild(goBooks);
      /* ::KP_INSTALL_REWARD_20261223:: ② 친구 초대(상시 · 한도 명시) — 티켓 0장이면 funnelCard 가 ①②③ 를 모두 담당하므로 tks>=1 일 때만 */
      if (tks >= 1) {
        var invB = KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-allin-invite': '1', onclick: function () {
          try { if (window.KTlLoop && KTlLoop.share) KTlLoop.share(); } catch (e0) {}
        } }, (function () { try { if (window.KTlLoop && KTlLoop.t) { var sv = KTlLoop.t('shareT'); if (sv) return sv; } } catch (e) {} return '💌'; })());
        row.appendChild(invB);
      }
      /* ③ ✨ 광고 없음 구독 — 어디서든 똑같은 통합 sub-modal 팝업 (없으면 구독 주소로 이동) */
      var goSub = KP.h('button', { class: 'btn btn--vip', type: 'button', 'data-allin-sub': '1', onclick: function () {
        try { KP.track && KP.track('allin_sub_click', { game_id: gameId || '' }); } catch (e) {}
        if (window.KPSub && window.KPSub.open && window.KPSub.open()) return;
        saveReturn(gameId, stage || 0, mode || 'big');
        location.href = KP.nyang.subUrl();
      } }, __shortA ? KP.t('vipGo') : KP.t('allInSubBtn'));
      row.appendChild(goSub);
      box.appendChild(row);
      box.appendChild(KP.h('p', { class: 'roommodal__perks', text: __shortA ? shortStakePerks() : '👑 ' + KP.t('subPerks') }));
      box.appendChild(KP.h('button', { class: 'btn btn--ghost roommodal__close', type: 'button', onclick: function () { closeAllIn(); exitBig(); } }, KP.t('bigExit')));
      allInEl = KP.h('div', { id: 'kp-allin-modal', class: 'roommodal-back' }, box);
      document.body.appendChild(allInEl);
      try { if (KP.nyang.bal() === 0 && !(window.korenPetBubble && window.korenPetBubble.inline) && KP.voice && KP.voice.callout) KP.voice.callout('allin', 'me', { text: KP.t('calloutAllin') }); } catch (eV) {}
    }
    function closeResultBox(box) {
      try { if (box && box.__kpResCloseFn) { box.__kpResCloseFn(); return; } } catch (e) {}
      try { if (box && box.parentNode) box.parentNode.removeChild(box); } catch (e2) {}
    }
    /* ---------- 올인(잔고 소진/부족) 패배 연출 — 결과 화면 '먼저' 보여주고, 그 안에서 충전·열람권·닫기 선택 ---------- */
    function fillVipBrokeBox(box, gameId, stage, mode) {
      if (!box) return null;
      if (box.getAttribute && box.getAttribute('data-allin-defeat') === '1') return box.querySelector('[data-allin-defeat-panel]');
      try { box.setAttribute('data-allin-defeat', '1'); box.setAttribute('data-vip-defeat', '1'); } catch (e0) {}
      try { if (KP.nyang.setReturnGame && gameId) KP.nyang.setReturnGame(gameId); } catch (eSG) {}
      var ctrls = box.querySelector('.ctrls');
      if (ctrls) { var olds = ctrls.querySelectorAll('button, a'); for (var i = 0; i < olds.length; i++) { var ob = olds[i]; if (ob.getAttribute('data-result-close')) continue; ob.hidden = true; try { ob.style.display = 'none'; } catch (eS) {} } }
      var panel = KP.h('div', { class: 'allinbox allinbox--vip', 'data-allin-defeat-panel': '1', 'data-vip-defeat-panel': '1', 'data-allin-kind': (KP.nyang.bal() > 0 ? 'short' : 'allin'), role: 'alert' });
      panel.appendChild(KP.h('b', { class: 'allinbox__tag', text: (KP.nyang.bal() > 0 ? ('💰 ' + KP.t('shortStakeTitle')) : ('🪙 ' + KP.t('calloutAllin'))) }));
      if (KP.nyang.bal() > 0) panel.appendChild(KP.h('p', { class: 'allinbox__title', text: KP.t('shortStakeSub', { bal: KP.nyang.fmt(KP.nyang.bal()), min: KP.nyang.fmt(gameId ? (minStake(gameId, stage) || 1) : 1), diff: KP.nyang.fmt(Math.max(0, (gameId ? (minStake(gameId, stage) || 1) : 1) - KP.nyang.bal())) }) }));
      panel.appendChild(KP.h('div', { class: 'roommodal__vip', 'data-vip-badge': '1', text: '👑 ' + KP.t('vipBadge') }));
      panel.appendChild(KP.h('div', { class: 'allinbox__bal', 'data-nyang-bal': '1', 'data-allin-bal': '1', text: KP.t('nyangBalance', { n: KP.nyang.fmt(KP.nyang.bal()) }) }));
      var cd = KP.h('p', { class: 'allinbox__sub', 'data-vip-countdown': '1', text: KP.t('vipNextRefill', { t: fmtCountdown(KP.nyang.vipNextMs ? KP.nyang.vipNextMs() : 0) }) });
      panel.appendChild(cd);
      var iv = setInterval(function () { try { if (!document.body.contains(cd)) { clearInterval(iv); return; } cd.textContent = KP.t('vipNextRefill', { t: fmtCountdown(KP.nyang.vipNextMs ? KP.nyang.vipNextMs() : 0) }); } catch (e) {} }, 1000);
      var btns = KP.h('div', { class: 'allinbox__btns' });
      function vipShareLabel2() { var lf = KP.nyang.vipShareLeftToday ? KP.nyang.vipShareLeftToday() : 0; return KP.t('vipShareGive', { n: KP.nyang.fmt(500) }) + ' · ' + KP.t('vipShareLeft', { n: lf }); }
      var vsh2 = KP.h('button', { class: 'btn btn--gold allinbox__btn', type: 'button', 'data-allin-vip-share': '1', onclick: function () {
        KP.nyang.vipShareBonus && KP.nyang.vipShareBonus();
        try {
          vsh2.textContent = vipShareLabel2(); vsh2.disabled = (KP.nyang.vipShareLeftToday ? KP.nyang.vipShareLeftToday() : 0) <= 0 ? true : false;
          var be = panel.querySelector('[data-allin-bal]'); if (be) be.textContent = KP.t('nyangBalance', { n: KP.nyang.fmt(KP.nyang.bal()) }); if (KP.nyang.bal() >= minStake(gameId, stage)) { closeResultBox(box); if (big && big.gameId === gameId) KP.renderGame(); }
        } catch (e) {}
      } }, vipShareLabel2());
      if ((KP.nyang.vipShareLeftToday ? KP.nyang.vipShareLeftToday() : 0) <= 0) vsh2.disabled = true;
      btns.appendChild(KP.h('button', { class: 'btn btn--gold allin-vip-instant allinbox__btn', type: 'button', 'data-allin-vip-instant': '1', onclick: function () {
        var g = KP.nyang.vipInstantTopUp ? KP.nyang.vipInstantTopUp() : 0;
        try { if (g > 0) { closeResultBox(box); if (big && big.gameId === gameId) KP.renderGame(); } } catch (e) {}
      } }, KP.t('vipInstant')));
      btns.appendChild(vsh2);
      panel.appendChild(btns);
      if (ctrls) box.insertBefore(panel, ctrls); else box.appendChild(panel);
      try { KP.track && KP.track('vip_allin_defeat_shown', { game_id: gameId || '' }); } catch (eT) {}
      return panel;
    }
    function fillBrokeBox(box, gameId, stage, mode) {
      if (!box) return null;
      if (KP.nyang.isVip && KP.nyang.isVip()) return fillVipBrokeBox(box, gameId, stage, mode);
      if (box.getAttribute && box.getAttribute('data-allin-defeat') === '1') return box.querySelector('[data-allin-defeat-panel]');
      try { box.setAttribute('data-allin-defeat', '1'); } catch (e0) {}
      var bal = KP.nyang.bal(), tks = KP.nyang.tickets();
      /* 2026-12-22 — 하던 게임으로 돌아가기 카드용: {id,현지어 이름,아이콘} 세션 저장 */
      try { if (KP.nyang.setReturnGame && gameId) KP.nyang.setReturnGame(gameId); } catch (eSG) {}
      var ctrls = box.querySelector('.ctrls');
      /* 잔고 부족 상태에서는 [다시 시작]·[다음 판]을 숨김 — 충전 없이 버티지진 못하게 */
      if (ctrls) {
        var olds = ctrls.querySelectorAll('button, a');
        for (var i = 0; i < olds.length; i++) {
          var ob = olds[i];
          if (ob.getAttribute('data-result-close') || ob.getAttribute('data-allin-ticket') || ob.getAttribute('data-allin-books')) continue;
          ob.hidden = true;
          try { ob.style.display = 'none'; } catch (eS) {}
          try { ob.setAttribute('data-allin-hidden', '1'); } catch (eS2) {}
        }
      }

      var __dS = bal > 0, __dMin = gameId ? (minStake(gameId, stage) || 1) : 1;
      var panel = KP.h('div', { class: 'allinbox', 'data-allin-defeat-panel': '1', 'data-allin-kind': __dS ? 'short' : 'allin', role: 'alert' });
      panel.appendChild(KP.h('b', { class: 'allinbox__tag', text: __dS ? ('💰 ' + KP.t('shortStakeTitle')) : ('🪙 ' + KP.t('calloutAllin')) }));
      if (__dS) {
        panel.appendChild(KP.h('p', { class: 'allinbox__title', text: KP.t('shortStakeSub', { bal: KP.nyang.fmt(bal), min: KP.nyang.fmt(__dMin), diff: KP.nyang.fmt(Math.max(0, __dMin - bal)) }) }));
        var __dAff = highestAffordable(gameId);
        if (__dAff) panel.appendChild(KP.h('button', { class: 'btn btn--primary allinbox__btn', type: 'button', 'data-short-play-lower': '1', 'data-short-stage': String(__dAff.stage), onclick: function () { closeResultBox(box); KP.openGame(gameId, __dAff.stage); } }, KP.t('shortStakePlayLower', { label: __dAff.label, stake: KP.nyang.fmt(__dAff.stake) })));
      } else {
        panel.appendChild(KP.h('p', { class: 'allinbox__title', text: KP.t('allInDefeatTitle') }));
        panel.appendChild(KP.h('p', { class: 'allinbox__sub', text: KP.t('allInDefeatSub', { n: KP.nyang.fmt(bal) }) }));
      }
      panel.appendChild(KP.h('div', { class: 'allinbox__bal', 'data-nyang-bal': '1', 'data-allin-bal': '1', text: KP.t('nyangBalance', { n: KP.nyang.fmt(bal) }) }));
      /* 2026-12-22 — 패배·0냥 안내를 먼저 보여준 뒤, 바로 아래에 '다음 할 일' 한 단계 카드 (열람권 0장일 때) */
      try { if (tks < 1 && KP.nyang.funnelCard) panel.appendChild(KP.nyang.funnelCard()); } catch (eFC) {}
      /* ::KP_INSTALL_REWARD_20261223:: 3단계 퍼널 ① PWA 바탕화면 추가 3종 보상 CTA (tks>=1 일 때만 단독) */
      try { if (tks >= 1 && window.KPInstallReward && KPInstallReward.cta) { var ircB = KPInstallReward.cta('game'); if (ircB) panel.appendChild(ircB); } } catch (eIRB2) {}
      var btns = KP.h('div', { class: 'allinbox__btns' });
      /* ① 열람권 1장 → 1,000만 냥 충전 */
      var tBtn = KP.h('button', { class: 'btn ' + (tks >= 1 ? 'btn--gold' : 'btn--ghost') + ' allinbox__btn', type: 'button', 'data-allin-ticket': '1', 'data-has-ticket': tks >= 1 ? '1' : '0' }, KP.t('allInTicket'));
      tBtn.addEventListener('click', async function () {
        if (await KP.nyang.exchangeTicket()) {
          if (!window.KPTicketPet && !(window.KPGameExchange && KPGameExchange.shown && KPGameExchange.shown('to_nyang'))) KP.toast(KP.t('nyangExchangeOk'));
          KP.nyang.refresh();
          try { if (KP.flashTickets) KP.flashTickets(); } catch (e1) {}
          closeResultBox(box);
          try { if (big && big.gameId === gameId) KP.renderGame(); } catch (e2) {}
        } else {
          if (!window.KPGameExchange) KP.toast(KP.t('nyangNoTicket'));
          try { panel.setAttribute('data-allin-nope', '1'); } catch (e3) {}
        }
      });
      /* ② 📚 책 읽고 열람권 모아오기 — 하던 게임 저장 후 이동 */
      var bBtn = KP.h('button', { class: 'btn ' + (tks >= 1 ? 'btn--ghost' : 'btn--book') + ' allinbox__btn', type: 'button', 'data-allin-books': '1' }, KP.t('allInBooks'));
      bBtn.addEventListener('click', function () {
        saveReturn(gameId, stage || 0, mode || 'big');
        try { if (KP.nyang.markNeedCharge) KP.nyang.markNeedCharge(); } catch (eMC) {}
        KP.toast(KP.t('allInBooksSaved'));
        try { KP.track && KP.track('allin_books_click', { game_id: gameId || '' }); } catch (e1) {}
        setTimeout(function () { location.href = booksUrl(gameId); }, 350);
      });
      btns.appendChild(tBtn); btns.appendChild(bBtn);
      /* ::KP_INSTALL_REWARD_20261223:: ② 친구 초대 · ③ 광고 없음 구독(통합 sub-modal) — tks>=1 일 때만 (0장이면 funnelCard 가 담당) */
      if (tks >= 1) {
        try {
          var invB2 = KP.h('button', { class: 'btn btn--ghost allinbox__btn', type: 'button', 'data-allin-invite': '1', onclick: function () {
            try { if (window.KTlLoop && KTlLoop.share) KTlLoop.share(); } catch (e0) {}
          } }, (function () { try { if (window.KTlLoop && KTlLoop.t) { var sv = KTlLoop.t('shareT'); if (sv) return sv; } } catch (e) {} return '💌'; })());
          btns.appendChild(invB2);
          var subB2 = KP.h('button', { class: 'btn btn--vip allinbox__btn', type: 'button', 'data-allin-sub': '1', onclick: function () {
            try { KP.track && KP.track('allin_sub_click', { game_id: gameId || '' }); } catch (e1) {}
            if (window.KPSub && window.KPSub.open && window.KPSub.open()) return;
            saveReturn(gameId, stage || 0, mode || 'big'); location.href = KP.nyang.subUrl();
          } }, __dS ? KP.t('vipGo') : KP.t('allInSubBtn'));
          btns.appendChild(subB2);
        } catch (eB2) {}
      }
      panel.appendChild(btns);
      if (ctrls) box.insertBefore(panel, ctrls); else box.appendChild(panel);
      /* 찰진 '올인' 외침 + 내 쪽(아래) 배지 */
      try { if (KP.nyang.bal() === 0 && KP.voice && KP.voice.callout) KP.voice.callout('allin', 'me', { text: KP.t('calloutAllin') }); } catch (eV) {}
      try { KP.track && KP.track('allin_defeat_shown', { game_id: gameId || '', bal: bal }); } catch (eT) {}
      return panel;
    }
    function settleBig(ctx, outcome, info, box) {
      if (!big || big.gameId !== ctx.id) return false;
      var stage0 = (ctx && ctx.stage != null) ? ctx.stage : curStage(ctx.id);
      var stake = stakeOfStage(ctx.id, info, stage0);
      /* KORENART-GAME-ECON-20261224 E1 — 보상·패배 대칭: 실제 적용 판돈 = min(잔고, 판돈).
         (입장 조건 minStake = 판돈 전액과 함께, 화투·하나후다에서 판돈이 잔고를 넘어도 승패 손익이 같은 기준이 된다) */
      var effStake = Math.min(KP.nyang.bal(), stake);
      var delta, payout = 0;
      if (outcome === 'win') {
        payout = effStake > 0 ? Math.max(1, Math.floor(effStake * BIG_PAYOUT_NUM / BIG_PAYOUT_DEN)) : 0;
        if (payout > 0) { KP.nyang.add(payout); delta = payout; } else delta = 0;
      } else if (outcome === 'loss') {
        var loss = Math.min(KP.nyang.bal(), effStake);
        KP.nyang.sub(loss); delta = -loss;
      } else delta = 0;
      big.rounds++;
      var line = KP.h('div', { class: 'nyangline', 'data-nyang-delta': String(delta) }, [
        KP.h('b', { class: delta > 0 ? 'nyang-pos' : (delta < 0 ? 'nyang-neg' : ''), text: delta > 0 ? KP.t('nyangWin', { n: KP.nyang.fmt(Math.abs(delta)) }) : (delta < 0 ? KP.t('nyangLose', { n: KP.nyang.fmt(Math.abs(delta)) }) : KP.t('drawTitle')) }),
        KP.h('span', { text: ' · ' + KP.t('nyangBalance', { n: KP.nyang.fmt(KP.nyang.bal()) }) })
      ]);
      if (info && info.nyang && info.nyang.mult > 1) line.appendChild(KP.h('span', { class: 'nyang-mult', text: ' ' + KP.t('nyangMult', { m: info.nyang.mult }) }));
      if (box) { var ctr = box.querySelector('.ctrls'); if (ctr) { box.insertBefore(line, ctr); box.insertBefore(vipStripEl(), ctr); } else box.appendChild(line); }
      KP.nyang.refresh();
      /* 잔고 소진(올인)·다음 판 부족: 별도 모달로 바로 튕기지 않고 결과 화면 안에서 패배+올인 연출을 먼저 보여준다 */
      if (outcome !== 'draw' && KP.nyang.bal() < minStake(ctx.id, stage0)) {
        if (box) fillBrokeBox(box, ctx.id, stage0, 'big');
        else setTimeout(function () { openAllIn(ctx.id, stage0, 'big'); }, 500);
      }
      return true;
    }
    function setLeaveAfter(v) {
      leaveAfter = !!v; setLs(K_LEAVE, leaveAfter ? '1' : '0');
      if (leaveAfter) KP.toast(KP.t('duelLeaveAfterOn')); else KP.toast(KP.t('bigExit'));
      renderBar(KP.cur && KP.cur.id);
    }
    function toggleLeaveAfter() { setLeaveAfter(!leaveAfter); }
    function afterRoundCheck(ctx) {
      /* [이번 판 치고 나가기] — 현재 판이 끝나면 결과 확인 후 자동으로 팝업을 닫고 허브로 돌아간다 */
      if (!leaveAfter || !ctx) return;
      if (big && big.gameId === ctx.id) {
        KP.toast(KP.t('duelLeftAfter'));
        setTimeout(function () { if (leaveAfter) { big = null; leaveAfter = false; setLs(K_LEAVE, '0'); KP.exitGame(); } }, 1700);
      } else if (KP.duel && KP.duel.waitingNow && KP.duel.waitingNow() && KP.duel.waitingGame() === ctx.id) {
        setTimeout(function () { if (leaveAfter) { leaveAfter = false; setLs(K_LEAVE, '0'); KP.duel.leave(); KP.exitGame(); } }, 1500);
      } else {

        KP.toast(KP.t('duelLeftAfter'));
        setTimeout(function () { if (leaveAfter) { leaveAfter = false; setLs(K_LEAVE, '0'); KP.exitGame(); } }, 1800);
      }
    }
    function vipStripEl() {
      if (appMode()) return KP.h('span', { hidden: '', 'data-app-hidden': '1' });
      if (KP.nyang.isVip()) return KP.h('div', { class: 'vipstrip is-vip', 'data-vip-badge': '1', text: '👑 ' + KP.t('vipBadge') + ' · ' + KP.t('subPerks') });
      return KP.h('div', { class: 'vipstrip', 'data-vip-sub': '1' }, [
        KP.h('span', { class: 'vipstrip__txt', text: KP.t('vipBanner') }),
        KP.h('a', { class: 'btn btn--vip btn--sm', href: KP.nyang.subUrl(), target: '_blank', rel: 'noopener', 'data-vip-link': '1', onclick: function () { try { KP.track && KP.track('vip_banner_click', { where: 'strip' }); } catch (e) {} } }, KP.t('vipGo'))
      ]);
    }
    function renderHubVip() {
      if (appMode()) return; /* 앱 모드: 🔥 실전 큰판 배너 없음 */
      try {
        var hub = document.getElementById('hub'); if (!hub) return;
        var old = document.getElementById('kp-vip-banner'); if (old && old.parentNode) old.parentNode.removeChild(old);
        var hubKids = [
          KP.h('div', { class: 'vipbanner__row' }, [
            KP.h('button', { class: 'btn btn--gold vipbanner__big', type: 'button', 'data-hub-big': '1', onclick: function () { openBigPicker(); } }, '🔥 ' + KP.t('bigTitle').replace('🔥 ', '') + ' · ' + KP.t('bigAllGames'))
          ]),
          KP.h('div', { class: 'nyangbar', 'data-nyang-bar': '1' }, [nyangChipEl(), nyangExchBtn()])
        ];
        if (!appMode()) hubKids.push(vipStripEl());
        var el = KP.h('div', { id: 'kp-vip-banner', class: 'vipbanner', 'data-vip-banner': '1' }, hubKids);
        hub.insertBefore(el, hub.firstChild);
      } catch (e) {}
    }
    function nyangChipEl() {
      return KP.h('span', { class: 'roombar__bal nyangchip', 'data-nyang-chip': '1' }, [
        KP.h('span', { 'aria-hidden': 'true', text: '🪙 ' }),
        KP.h('span', { 'data-nyang-amt': '1', text: KP.nyang.fmt(KP.nyang.bal()) })
      ]);
    }
    function nyangExchBtn(gameId) {
      return KP.h('button', { class: 'btn btn--book btn--sm roombar__exch', type: 'button', 'data-nyang-exchange': '1', title: KP.t('nyangExchange'), onclick: function () { KP.nyang.openExchange(gameId || ''); } }, KP.t('nyangExchangeShort'));
    }
    function leaveAfterToggleBtn() {
      return KP.h('button', { class: 'btn btn--sm roombar__toggle' + (leaveAfter ? ' is-armed' : ''), type: 'button', 'data-leave-after': leaveAfter ? '1' : '0',
        onclick: function () { toggleLeaveAfter(); } }, leaveAfter ? KP.t('duelLeaveAfterOn') : KP.t('duelLeaveAfter'));
    }
    function renderBar(gameId) {
      try {
        var host = document.getElementById('gv-roombar');
        if (!host) return;
        KP.clear(host);
        if (KP.duel && KP.duel.active && KP.duel.active()) { host.appendChild(KP.duel.barEl()); host.hidden = false; return; }
        if (!gameId) { host.hidden = true; return; }
        /* window.KP_NYANG_MODE = 'all' (B안): 일반 게임도 자동으로 실전 배팅(판돈 차감·승리 지급) 적용 */
        if (nyangMode() === 'all' && !big && !appMode() && KP.games[gameId]) {
          big = { gameId: gameId, rounds: 0, automatic: true };
          var stAll = (KP.cur && KP.cur.id === gameId) ? KP.cur.stage : 0;
          if (KP.nyang.bal() < minStake(gameId, stAll)) {
            setTimeout(function () { if (big && big.gameId === gameId && KP.nyang.bal() < minStake(gameId, stAll)) openAllIn(gameId, stAll, 'all'); }, 250);
          }
        }
        var canDuel = !appMode() && DUEL_GAMES.indexOf(gameId) >= 0, canBig = bigAllowed(gameId);
        host.hidden = false;
        if (!canDuel && !canBig) {
          /* 2026-12-24 — 상단바 정리: 모든 게임에 이미 우상단 빨간 [✕ 닫기]가 있으므로 중복 [이번 판 나가기] 버튼 제거 */
          host.hidden = true;
          return;
        }
        if (big && big.gameId === gameId) {
          var bk = [
            KP.h('span', { class: 'roombar__label', text: KP.t('bigRound', { r: big.rounds + 1, n: KP.nyang.fmt(KP.nyang.bal()) }), 'data-nyang-bal-room': '1' })
          ];
          if (canDuel && nyangMode() === 'all') bk.push(KP.h('button', { class: 'btn btn--primary btn--sm roombar__duel', type: 'button', 'data-duel-start': '1', onclick: function () { KP.duel.start(gameId); } }, KP.t('duelBtn')));
          bk.push(nyangExchBtn(gameId));
          /* 2026-12-24 — 중복 [이번 판 나가기]·[큰판 나가기] 상단바 버튼 제거 (우상단 ✕ 닫기로 통일) */
          host.appendChild(KP.h('div', { class: 'roombar roombar--big', 'data-big-bar': '1' }, bk));
          return;
        }
        var kids = [];
        if (canDuel) kids.push(KP.h('button', { class: 'btn btn--primary btn--sm roombar__duel', type: 'button', 'data-duel-start': '1', onclick: function () { KP.duel.start(gameId); } }, KP.t('duelBtn')));
        if (canBig) kids.push(KP.h('button', { class: 'btn btn--gold btn--sm roombar__big', type: 'button', 'data-big-open': '1', onclick: function () { openBigModal(gameId); } }, KP.t('bigBtn')));
        kids.push(nyangChipEl());
        kids.push(nyangExchBtn(gameId));
        kids.push(leaveAfterToggleBtn());
        host.appendChild(KP.h('div', { class: 'roombar' }, kids));
        host.appendChild(KP.h('p', { class: 'roombar__note', text: KP.t('bigMini') }));
      } catch (e) {}
    }
    KP.nyang.onChange(function () { renderBar(KP.cur && KP.cur.id); });
    return { bigActive: bigActive, bigFor: bigFor, bigAllowed: bigAllowed, bigList: bigList, openBigPicker: openBigPicker, renderHubVip: renderHubVip, vipStripEl: vipStripEl, bigState: function () { return big; }, startBig: startBig, exitBig: exitBig, clearBig: clearBig, openBigModal: openBigModal,
      settleBig: settleBig, openAllIn: openAllIn, fillBrokeBox: fillBrokeBox, openVipAllIn: openVipAllIn, vipAutoRefill: vipAutoRefill, toggleLeaveAfter: toggleLeaveAfter, leaveAfter: function () { return leaveAfter; },
      setLeaveAfter: setLeaveAfter, afterRoundCheck: afterRoundCheck, renderBar: renderBar, stakeOf: stakeOf, fixedStake: fixedStake, minStake: minStake, groupStakeInfo: groupStakeInfo, highestAffordable: highestAffordable, firstStageOfGroup: firstStageOfGroup,
      saveReturn: saveReturn, readReturn: readReturn, clearReturn: clearReturn, booksUrl: booksUrl, DUEL_GAMES: DUEL_GAMES, BIG_GAMES: BIG_GAMES, STAKE: STAKE, DIFF_MULT: DIFF_MULT, diffMult: diffMult, stakeOfStage: stakeOfStage, stakeBase: stakeOf };
  })();

  /* ============================================================
     KP.duel — 1:1 친선 대결 (AI 대기 → 상대 입장 즉시 전환 · AI 연속 자동 진행)
     ============================================================ */
  KP.arena = KP.room;  /* 공용 🔥 실전 큰판 엔진 (모든 게임 적용) */
  KP.duel = (function () {
    var room = null;       /* {code, token, seat(1|2), gameId, seed, moves[], status} */
    var waitInfo = null;   /* {code, token, gameId, link} */
    var pollIv = 0, waitPanel = null, handler = null, autoNextT = 0, enteredShown = false, moveChain = Promise.resolve();

    function apiPost(path, body) {
      return fetch(API + path, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body || {}) })
        .then(function (r) { return r.json(); }).then(function (j) {
          if (j && j.ok === true) return j.data || {};
          var e = (j && j.error) || { code: 'SERVER_ERROR' }; e.data = j && j.error ? j.error : null; throw e;
        });
    }
    function apiGet(path) {
      return fetch(API + path, { method: 'GET', cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) {
        if (j && j.ok === true) return j.data || {};
        throw (j && j.error) || { code: 'SERVER_ERROR' };
      });
    }
    function isActive(gameId) { return !!(room && room.status === 'playing' && (!gameId || room.gameId === gameId)); }
    function active() { return !!(room && room.status === 'playing'); }
    function waitingNow() { return !!(waitInfo && room && room.status === 'waiting'); }
    function waitingGame() { return waitInfo ? waitInfo.gameId : ''; }
    function inviteLink(code) {
      var base = location.origin + location.pathname;
      return base + '?ref=' + encodeURIComponent(myRef()) + '&duel=' + encodeURIComponent(code);
    }
    function stopPoll() { if (pollIv) { clearInterval(pollIv); pollIv = 0; } }
    function closeWaitPanel() { if (waitPanel && waitPanel.parentNode) waitPanel.parentNode.removeChild(waitPanel); waitPanel = null; }

    function showWaitPanel() {
      closeWaitPanel();
      var link = waitInfo.link;
      var box = KP.h('div', { class: 'duelwait', 'data-duel-wait': '1', role: 'status' });
      box.appendChild(KP.h('div', { class: 'duelwait__head' }, [
        KP.h('b', { text: KP.t('duelNote') }),
        KP.h('button', { class: 'duelwait__x', type: 'button', 'aria-label': KP.t('duelCancel'), onclick: function () { cancelWaiting(); } }, '✕')
      ]));
      box.appendChild(KP.h('div', { class: 'duelwait__code', 'data-duel-code': '1', text: KP.t('duelRoomCode', { code: waitInfo.code }) }));
      box.appendChild(KP.h('div', { class: 'duelwait__status', text: KP.t('duelWaitingStatus') }));
      box.appendChild(KP.h('div', { class: 'duelwait__status duelwait__status--sub', text: KP.t('duelWaiting') }));
      var linkRow = KP.h('div', { class: 'duelwait__btns' });
      linkRow.appendChild(KP.h('button', { class: 'btn btn--primary btn--sm', type: 'button', 'data-duel-copy': '1', onclick: function () {
        KP.copyText(link, function () { KP.toast(KP.t('duelLinkCopied')); });
      } }, KP.t('duelCopy')));
      var shareBtn = KP.h('button', { class: 'btn btn--ghost btn--sm', type: 'button', 'data-duel-share': '1', onclick: function () {
        var txt = KP.t('duelShareText') + ' ' + link;
        if (navigator.share) { try { navigator.share({ title: 'GAMEOK', text: txt, url: link }).catch(function () {}); return; } catch (e) {} }
        KP.copyText(txt, function () { KP.toast(KP.t('duelLinkCopied')); });
      } }, KP.t('duelShare'));
      linkRow.appendChild(shareBtn);
      linkRow.appendChild(KP.h('button', { class: 'btn btn--ghost btn--sm', type: 'button', 'data-duel-cancel': '1', onclick: function () { cancelWaiting(); } }, KP.t('duelCancel')));
      box.appendChild(linkRow);
      box.appendChild(KP.h('a', { class: 'duelwait__link', href: link, text: link, 'data-duel-link': '1' }));
      document.body.appendChild(box);
      waitPanel = box;
    }
    function cancelWaiting() {
      if (!waitInfo) return;
      var w = waitInfo;
      stopPoll(); closeWaitPanel(); waitInfo = null;
      try { apiPost('/leave', { code: w.code, token: w.token }).catch(function () {}); } catch (e) {}
      if (room && room.status === 'waiting') room = null;
      KP.toast(KP.t('duelCancelled'));
      if (KP.cur) KP.renderGame();
    }

    function start(gameId) {
      if (!gameId || appMode()) return;
      if (room) leave(true);
      if (KP.nyang && KP.nyang.ensure) KP.nyang.ensure();
      apiPost('/create', { game_id: gameId, lang: KP.lang, uid: uid(), ref: myRef(), email: (KP.gate && KP.gate.email) ? KP.gate.email() : '' })
        .then(function (d) {
          var link = inviteLink(d.code);
          room = { code: d.code, token: d.host_token, seat: 1, gameId: d.game_id || gameId, seed: d.seed || 0, moves: [], status: 'waiting' };
          waitInfo = { code: d.code, token: d.host_token, gameId: room.gameId, link: link };
          enteredShown = false;
          KP.copyText(link, function () { KP.toast(KP.t('duelLinkCopied')); });
          showWaitPanel();
          if (KP.cur && KP.cur.id === gameId && KP.cur.def) { KP.renderGame(); } else { KP.openGame(gameId); }
          startPoll();
          try { KP.track && KP.track('duel_create', { game_id: gameId }); } catch (e) {}
        }).catch(function (e) { KP.toast(KP.t('duelJoinErr')); });
    }
    function startPoll() {
      stopPoll();
      pollIv = setInterval(pollOnce, 1500);
    }
    function pollOnce() {
      if (!room || document.hidden) return;
      var r = room.code, t = room.token;
      apiGet('/state?code=' + encodeURIComponent(r) + '&token=' + encodeURIComponent(t)).then(function (d) {
        if (!room || room.code !== r) return;
        if (d.host_invite_reward && d.host_invite_reward > 0 && room.seat === 1) {
          var n = Number(d.host_invite_reward) || 0;
          if (n > 0) {
            if (window.KPTicketLedger) window.KPTicketLedger.refresh();
            apiPost('/ack', { code: r, token: t, kind: 'invite' }).catch(function () {});
          }
        }
        if (room.status === 'waiting' && d.status === 'playing') {
          room.status = 'playing'; room.moves = d.moves || []; closeWaitPanel(); waitInfo = null;
          if (KP.cur && KP.cur.id === room.gameId && KP.cur.def) { KP.renderGame(); } else { KP.openGame(room.gameId); }
          showEntered();
          try { KP.track && KP.track('duel_entered', { game_id: room.gameId }); } catch (e) {}
          return;
        }
        if (d.status === 'cancelled' || d.status === 'expired') {
          var wasWaiting = room.status === 'waiting';
          stopPoll(); closeWaitPanel(); waitInfo = null; room = null;
          KP.toast(KP.t(d.status === 'expired' ? 'duelExpired' : 'duelCancelled'));
          if (wasWaiting && KP.cur) KP.renderGame();
          return;
        }
        if (room.status === 'playing' && (d.status === 'playing' || d.status === 'finished')) {
          var mv = Array.isArray(d.moves) ? d.moves : [];
          if (mv.length !== room.moves.length) {
            room.moves = mv;
            if (handler) { try { handler(mv); } catch (e) {} }
          }
        }
      }).catch(function () {});
    }
    function showEntered() {
      if (enteredShown) return; enteredShown = true;
      try { KP.sfx.play('gogo'); KP.sfx.speak(KP.t('duelEntered')); } catch (e) {}
      if (KP.act && KP.act.show) KP.act.show('🔔', KP.t('duelEntered'), { sub: KP.t('duelEnteredSub'), sfx: 'stop', speak: KP.t('duelEntered'), ms: 2200 });
      var old = document.getElementById('kp-duel-entered');
      if (old && old.parentNode) old.parentNode.removeChild(old);
      var b = KP.h('div', { id: 'kp-duel-entered', class: 'duelentered', 'data-duel-entered': '1', role: 'status' }, [
        KP.h('b', { text: KP.t('duelEntered') }),
        KP.h('span', { text: KP.t('duelEnteredSub') })
      ]);
      document.body.appendChild(b);
      setTimeout(function () { if (b.parentNode) b.parentNode.removeChild(b); }, 3200);
    }
    /* 모듈 공통 계약: ctx.duel = KP.duel.ctx(ctx) */
    function ctx(c) {
      if (!isActive(c.id)) return null;
      return {
        active: true, seat: room.seat, seed: room.seed, moves: room.moves.slice(),
        code: room.code, gameId: room.gameId,
        send: function (move) { return sendMove(move); },
        watch: function (fn) { handler = fn; },
        finish: function (result, info) { return finishDuel(result, info); },
        myTurn: function (movesCount) { return (movesCount % 2 === 0) === (room.seat === 1); },
        t: KP.t
      };
    }
    function sendMove(move) {
      if (!room || room.status !== 'playing') return;
      var seq = room.moves.length;
      room.moves.push({ seq: seq, by: room.seat === 1 ? 'host' : 'guest', m: move });
      moveChain = apiPost('/move', { code: room.code, token: room.token, seq: seq, move: move }).then(function () {
        try { KP.track && KP.track('duel_move', { game_id: room.gameId }); } catch (e) {}
      }).catch(function (e) {
        if (e && e.code === 'OUT_OF_SYNC' && e.data && Array.isArray(e.data.moves)) {
          room.moves = e.data.moves;
          if (handler) { try { handler(room.moves); } catch (e2) {} }
        }
      });
      return seq;
    }
    function barEl() {
      var cb = KP.h('div', { class: 'roombar roombar--duel', 'data-duel-bar': '1' }, [
        KP.h('span', { class: 'roombar__label', text: '🤝 ' + KP.t('duelSeat', { me: KP.t('duelYou'), rival: KP.t('duelRival') }) }),
        KP.h('span', { class: 'roombar__code', text: KP.t('duelRoomCode', { code: room.code }) }),
        KP.h('span', { class: 'roombar__bal', text: KP.t('nyangBalance', { n: KP.nyang.fmt(KP.nyang.bal()) }) }),
        KP.h('button', { class: 'btn btn--book btn--sm roombar__exch', type: 'button', 'data-nyang-exchange': '1', title: KP.t('nyangExchange'), onclick: function () { KP.nyang.openExchange(); } }, KP.t('nyangExchangeShort')),
        KP.h('button', { class: 'btn btn--ghost btn--sm', type: 'button', 'data-duel-leave': '1', onclick: function () { leave(); KP.exitGame(); } }, KP.t('duelHome'))
      ]);
      return cb;
    }
    function statusEl() {
      return KP.h('div', { class: 'duelstatus', 'data-duel-statusbar': '1' }, [
        KP.h('b', { text: '🤝 ' + KP.t('duelGameNote', { game: KP.t(KP.cur && KP.cur.def ? KP.cur.def.titleKey : 'duelBtn') }) })
      ]);
    }
    function finishDuel(result, info) {
      if (!room || room.finishing) return Promise.resolve(null);
      var finishing = room;
      finishing.finishing = true;
      var r = room.code, t = room.token, seat = room.seat, gameId = room.gameId, stage = KP.cur ? KP.cur.stage : 0;
      stopPoll();
      /* 마지막 수 POST가 끝난 뒤에 결과 POST (최종 수가 상대에게 전달되도록 순서 보장) */
      return Promise.resolve().then(function () { return moveChain; }).then(function () {
        return apiPost('/result', { code: r, token: t, result: result, uid: uid() });
      }).then(function (d) {
        if (room !== finishing) return null;
        if (d.your_result === 'win' || d.your_result === 'loss' || d.your_result === 'draw') result = d.your_result;
        var stake = (KP.room.stakeOfStage ? KP.room.stakeOfStage(gameId, info, stage) : KP.room.stakeOf(gameId, info));
        var delta = 0;
        if (result === 'win') { delta = stake; KP.nyang.add(stake); }
        else if (result === 'loss') { delta = -Math.min(KP.nyang.bal(), stake); KP.nyang.sub(Math.abs(delta)); }
        var reward = Number(d.reward) || 0;
        if (reward > 0 && window.KPTicketLedger) window.KPTicketLedger.refresh();
        var daily = d.daily || { used: 0, cap: 2 };
        var box = KP.h('div', { class: 'result duelresult', 'data-duel-result': result, role: 'status' });
        box.appendChild(KP.h('h3', { text: result === 'win' ? KP.t('duelYouWin') : (result === 'draw' ? KP.t('duelDraw') : KP.t('duelYouLose')) }));
        if (result === 'loss') box.appendChild(KP.h('p', { text: KP.t('duelLoseNoLoss') }));
        box.appendChild(KP.h('p', { class: 'duelresult__daily', text: KP.t('duelDaily', { u: daily.used }) }));
        box.appendChild(KP.h('div', { class: 'nyangline', 'data-nyang-delta': String(delta) }, [
          KP.h('b', { class: delta > 0 ? 'nyang-pos' : (delta < 0 ? 'nyang-neg' : ''), text: delta > 0 ? KP.t('nyangWin', { n: KP.nyang.fmt(delta) }) : (delta < 0 ? KP.t('nyangLose', { n: KP.nyang.fmt(-delta) }) : KP.t('drawTitle')) }),
          KP.h('span', { text: ' · ' + KP.t('nyangBalance', { n: KP.nyang.fmt(KP.nyang.bal()) }) })
        ]));
        box.appendChild(KP.room.vipStripEl());
        box.appendChild(KP.h('div', { class: 'ctrls' }, [
          KP.h('button', { class: 'btn btn--primary', type: 'button', 'data-duel-again': '1', onclick: function () { var g = gameId; leave(true); start(g); } }, KP.t('duelAgain')),
          KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-duel-home': '1', onclick: function () { leave(); KP.exitGame(); } }, KP.t('duelHome'))
        ]));
        if (KP.cur && KP.cur.def) {
          var holder = document.getElementById('gv-body');
          if (holder) holder.appendChild(box);
        }
        if (result !== 'draw' && KP.nyang.bal() < KP.room.minStake(gameId, stage)) { try { KP.room.fillBrokeBox(box, gameId, stage, 'duel'); } catch (eB) {} }
        KP.nyang.refresh();
        room = null; handler = null; enteredShown = false;
        KP.room.afterRoundCheck({ id: gameId, stage: stage });
        try { KP.track && KP.track('duel_result', { game_id: gameId, result: result, reward: reward }); } catch (e) {}
        return d;
      }).catch(function () { if (room === finishing) room = null; return null; });
    }
    function waitingResult(c, box, outcome) {
      /* 대기 중 AI 한 판 종료 → 2초 카운트 후 같은 스테이지 다음 AI 판 자동 시작 (친구 입장 시 즉시 1:1 전환) */
      if (!waitingNow() || waitInfo.gameId !== c.id) return false;
      var ctr = box.querySelector('.ctrls');
      if (!ctr) return false;
      KP.clear(ctr);
      var note = KP.h('div', { class: 'duelauto', 'data-duel-auto': '1' }, [
        KP.h('b', { text: KP.t('duelAutoNext') }),
        KP.h('button', { class: 'btn btn--primary btn--sm', type: 'button', 'data-duel-next-now': '1', onclick: function () { clearTimeout(autoNextT); if (waitingNow() && KP.cur && KP.cur.id === c.id) KP.setStage(KP.cur.stage); } }, KP.t('duelAutoNextBtn'))
      ]);
      ctr.appendChild(note);
      clearTimeout(autoNextT);
      autoNextT = setTimeout(function () {
        if (waitingNow() && KP.cur && KP.cur.id === c.id) { KP.setStage(KP.cur.stage); }
      }, 2000);
      return true;
    }
    function leave(silent) {
      stopPoll(); clearTimeout(autoNextT); closeWaitPanel();
      var r = room; room = null; waitInfo = null; handler = null; enteredShown = false;
      if (r && r.status === 'waiting') { try { apiPost('/leave', { code: r.code, token: r.token }).catch(function () {}); } catch (e) {} }
      if (KP.cur && KP.cur.def && KP.cur.id && DUEL_GAMES.indexOf(KP.cur.id) >= 0) { try { KP.room.renderBar(KP.cur.id); } catch (e) {} }
      if (!silent) { try { KP.track && KP.track('duel_leave', {}); } catch (e) {} }
    }

    /* ---------- 초대 링크로 들어온 친구: 이메일 1초 등록 → 즉시 1:1 입장 ---------- */
    var joinEl = null;
    function absorbLink() {
      var q;
      try { q = new URLSearchParams(location.search); } catch (e) { return false; }
      var code = (q.get('duel') || '').toUpperCase();
      if (!/^[A-Z0-9]{6}$/.test(code)) return false;
      var ref = (q.get('ref') || '').toUpperCase();
      var g = q.get('g') || '';
      openJoinModal(code, ref, g);
      return true;
    }
    function closeJoin() { if (joinEl && joinEl.parentNode) joinEl.parentNode.removeChild(joinEl); joinEl = null; }
    function openJoinModal(code, ref, g) {
      closeJoin();
      var registered = !!(KP.gate && KP.gate.isRegistered && KP.gate.isRegistered());
      var box = KP.h('div', { class: 'roommodal roommodal--join', role: 'dialog', 'aria-modal': 'true', 'data-duel-join': '1' });
      box.appendChild(KP.h('button', { class: 'roommodal__x', type: 'button', 'aria-label': KP.t('duelJoinCancel'), onclick: function () { closeJoin(); stripDuelParams(); } }, '✕'));
      box.appendChild(KP.h('h2', { class: 'roommodal__h', text: KP.t('duelJoinTitle') }));
      if (g && KP.games[g]) box.appendChild(KP.h('div', { class: 'roommodal__game', text: '🎮 ' + KP.t(KP.games[g].titleKey) }));
      box.appendChild(KP.h('p', { class: 'roommodal__sub', text: KP.t('duelJoinSub') }));
      box.appendChild(KP.h('p', { class: 'roommodal__rule', text: KP.t('duelNote') }));
      box.appendChild(KP.h('p', { class: 'roommodal__rule', text: KP.t('duelPolicy') }));
      var msg = KP.h('div', { class: 'roommodal__msg', 'aria-live': 'polite' });
      var emailInput = null;
      if (!registered) {
        box.appendChild(KP.h('b', { class: 'roommodal__lead', text: KP.t('duelJoinEmailTitle') }));
        emailInput = KP.h('input', { class: 'gate__input roommodal__input', type: 'email', inputmode: 'email', autocomplete: 'email', placeholder: KP.t('duelJoinEmailPh'), 'aria-label': KP.t('duelJoinEmailPh'), 'data-duel-email': '1' });
        box.appendChild(emailInput);
      }
      var joinBtn = KP.h('button', { class: 'btn btn--primary', type: 'button', 'data-duel-join-btn': '1' }, registered ? KP.t('duelJoinBtn') : KP.t('duelJoinEmailTitle').slice(0, 0) + KP.t('duelJoinBtn'));
      box.appendChild(joinBtn);
      box.appendChild(msg);
      box.appendChild(KP.h('button', { class: 'btn btn--ghost roommodal__close', type: 'button', onclick: function () { closeJoin(); stripDuelParams(); } }, KP.t('duelJoinCancel')));
      joinEl = KP.h('div', { id: 'kp-duel-join', class: 'roommodal-back' }, box);
      document.body.appendChild(joinEl);
      if (emailInput) { try { emailInput.focus(); } catch (e) {} }
      joinBtn.addEventListener('click', function () {
        msg.textContent = KP.t('duelJoining');
        var em = emailInput ? String(emailInput.value || '').trim() : (KP.gate && KP.gate.email ? KP.gate.email() : '');
        var p = Promise.resolve();
        if (emailInput) {
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { msg.textContent = KP.t('duelJoinBadEmail'); return; }
          p = fetch(MEMBER_API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify({ action: 'signup', referred_by:window.KPInviteCode?window.KPInviteCode():'', email: em, lang: KP.lang, interests: ['hobby', 'book'], consent_newsletter: true, consent_privacy: true }) })
            .then(function (r) { return r.json(); }).then(function (j) {
              if (j && j.ok && j.data && j.data.token) { try { localStorage.setItem('korenart_member_token_v1', j.data.token); localStorage.setItem('knplay_token_v1', j.data.token); localStorage.setItem('knplay_member_email_v1', em); } catch (e) {} }
              try { if (KP.gate && KP.gate.unlockGame) KP.gate.unlockGame(g || 'gomoku'); } catch (e) {}
              try { if (KP.tickets && KP.tickets.grantEmailSignup) { var tg = KP.tickets.grantEmailSignup(em); if (tg) { KP.toast(KP.t('tkEmailGrant')); KP.tickets.flash(tg); } } } catch (e) {}
            }).catch(function () { /* 이미 등록 등은 입장을 막지 않는다 */ });
        }
        p.then(function () {
          return apiPost('/join', { code: code, uid: uid(), ref: ref, email: em, lang: KP.lang });
        }).then(function (d) {
          room = { code: d.code, token: d.guest_token, seat: 2, gameId: d.game_id, seed: d.seed || 0, moves: d.moves || [], status: 'playing' };
          enteredShown = true; closeJoin(); stripDuelParams();
          if (WaitForGameOpen(d)) { /* open game in duel mode */ }
          startPoll();
          try { KP.track && KP.track('duel_join', { game_id: room.gameId }); } catch (e) {}
        }).catch(function (e) {
          var map = { ROOM_NOT_FOUND: 'duelJoinErr', ROOM_CLOSED: 'duelExpired', ROOM_EXPIRED: 'duelExpired', ROOM_FULL: 'duelJoinErr', SELF_JOIN: 'duelJoinErr' };
          msg.textContent = KP.t(map[e && e.code] || 'duelJoinErr');
        });
      });
    }
    function WaitForGameOpen(d) {
      var gid = d.game_id;
      if (KP.games[gid]) { KP.openGame(gid); }
      KP.toast(KP.t('duelGameNote', { game: KP.games[gid] ? KP.t(KP.games[gid].titleKey) : gid }));
      return true;
    }
    function stripDuelParams() {
      try {
        var q = new URLSearchParams(location.search);
        q.delete('duel'); q.delete('ref'); q.delete('g');
        var qs = q.toString();
        history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '') + location.hash);
      } catch (e) {}
    }
    function boot() {
      if (appMode()) { try { stripDuelParams(); } catch (e) {} return; }
      if (absorbLink()) return;
      /* 하던 게임 복귀 표시 */
      var rg = null;
      try { var q = new URLSearchParams(location.search); rg = q.get('return_game') || q.get('returnGame') || ''; } catch (e) {}
      if (rg && KP.games[rg]) { showReturnBar(rg); stripReturnParam(); KP.room.clearReturn(); }
      else {
        var saved = KP.room.readReturn();
        if (saved && saved.game && KP.games[saved.game]) showReturnBar(saved.game);
      }
    }
    function stripReturnParam() {
      try { var q = new URLSearchParams(location.search); q.delete('return_game'); q.delete('returnGame'); var qs = q.toString(); history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '') + location.hash); } catch (e) {}
    }
    function showReturnBar(gameId) {
      /* 모바일 우측 가장자리 작은 세로형 뱃지 + 은은한 반짝임 (본문 가림 최소 · 접기/펼치기 없음) */
      var old = document.getElementById('kp-return-bar');
      if (old && old.parentNode) old.parentNode.removeChild(old);
      var gname = KP.games[gameId] ? KP.t(KP.games[gameId].titleKey) : gameId;
      var bar = KP.h('button', { id: 'kp-return-bar', class: 'returnbadge', type: 'button', 'data-return-bar': '1', 'data-game': gameId, 'aria-label': KP.t('returnBarTitle') + ' — ' + KP.t('returnBarSub', { game: gname }), title: KP.t('returnBarSub', { game: gname }) });
      bar.appendChild(KP.h('span', { class: 'returnbadge__ico', 'aria-hidden': 'true', text: '🎮' }));
      var parts = String(KP.t('returnBadge')).split(' ');
      var txt = KP.h('span', { class: 'returnbadge__txt', 'aria-hidden': 'true' });
      for (var pi = 0; pi < parts.length; pi++) txt.appendChild(KP.h('span', { class: 'returnbadge__line', text: parts[pi] }));
      bar.appendChild(txt);
      bar.addEventListener('click', function () {
        var el = document.getElementById('kp-return-bar'); if (el && el.parentNode) el.parentNode.removeChild(el);
        KP.room.clearReturn();
        KP.toast(KP.t('returnResumed'));
        KP.openGame(gameId);
      });
      document.body.appendChild(bar);
    }
    return { start: start, leave: leave, active: active, isActive: isActive, ctx: ctx, waitingNow: waitingNow, waitingGame: waitingGame,
      waitingResult: waitingResult, barEl: barEl, statusEl: statusEl, sendMove: sendMove, finish: finishDuel, boot: boot,
      absorbLink: absorbLink, uid: uid, myRef: myRef, DUEL_GAMES: DUEL_GAMES, cancelWaiting: cancelWaiting };
  })();

  /* ---------- 부트 시 자동 실행 ---------- */
  if (!appMode()) { try { KP.nyang.ensure(); } catch (e) {} }
  try { document.addEventListener('DOMContentLoaded', function () { try { KP.duel.boot(); } catch (e) {} }); } catch (e) {}
  if (document.readyState === 'complete' || document.readyState === 'interactive') { setTimeout(function () { try { KP.duel.boot(); } catch (e) {} }, 0); }
})();
