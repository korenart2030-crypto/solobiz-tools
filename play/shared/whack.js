/* GAMEOK 5탄(pack2) — 두더지 잡기 아케이드 (3×3 → 4×4 · 45초 타임어택 15단계) 2026-12-21
   2026-12-23 폴리시: ① 더 판진 판 길이 45초 · 단계별 목표 18→28→40+ · 마지막 10초 피버 스피드업 · 황금 두더지 +3 · 폭탄 피하기
                     ② 타격감: 망치 충격파 · 멍든 두더지 프레임 · 점수/콤보 팝 · 살짝 흔들림 · 진동(25ms) · 히트/미스 사운드 · 아이쿠 말풍선(7개국) */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  /* 16단계: 모두 45초 · 목표 18(쉬움) → 28(중간) → 40+(어려움) */
  var STAGES = [
    { s: 3, t: 18, sec: 45, up: 1150, iv: 720, m: 1 }, { s: 3, t: 19, sec: 45, up: 1100, iv: 690, m: 1 },
    { s: 3, t: 20, sec: 45, up: 1060, iv: 660, m: 1 }, { s: 3, t: 21, sec: 45, up: 1020, iv: 640, m: 1 },
    { s: 3, t: 22, sec: 45, up: 980, iv: 620, m: 1 }, { s: 4, t: 24, sec: 45, up: 950, iv: 600, m: 1 },
    { s: 4, t: 26, sec: 45, up: 920, iv: 580, m: 1 }, { s: 4, t: 28, sec: 45, up: 890, iv: 560, m: 2 },
    { s: 4, t: 30, sec: 45, up: 860, iv: 540, m: 2 }, { s: 4, t: 32, sec: 45, up: 830, iv: 520, m: 2 },
    { s: 4, t: 34, sec: 45, up: 800, iv: 500, m: 2 }, { s: 4, t: 36, sec: 45, up: 770, iv: 480, m: 2 },
    { s: 4, t: 38, sec: 45, up: 740, iv: 460, m: 2 }, { s: 4, t: 40, sec: 45, up: 710, iv: 440, m: 3 },
    { s: 4, t: 42, sec: 45, up: 680, iv: 420, m: 3 }, { s: 4, t: 44, sec: 45, up: 650, iv: 400, m: 3 }
  ];
  function makeStage(stage, seed) {
    var c = STAGES[stage], rnd = KP.rng((seed || 1) >>> 0);
    var idx = Math.floor(rnd() * c.s * c.s);
    var star = rnd() < 0.22;
    return { idx: idx, star: star };
  }
  var SAY = {
    ko: ['아이쿠!', '아이고 아파!', '으악!', '아야!'],
    en: ['Ouch!', 'Oof, that hurts!', 'Yeowch!', 'Owie!'],
    ja: ['イタッ!', 'いてて!', 'うわっ!', 'いたっ!'],
    zh: ['哎喲!', '好痛啊!', '哇啊!', '哎呀!'],
    de: ['Autsch!', 'Aua, das tut weh!', 'Uff!', 'Auweia!'],
    fr: ['Aïe !', 'Ouille, ça fait mal !', 'Aïe aïe !', 'Ouch !'],
    es: ['¡Ay!', '¡Ay, qué dolor!', '¡Uf!', '¡Au!']
  };
  var TXT = {
    ko: { fever: '🔥 피버 타임!', combo: '콤보 x{n}!', gold: '황금 두더지! +3', bomb: '앗! 폭탄!', tapAgain: '' },
    en: { fever: '🔥 Fever time!', combo: 'Combo x{n}!', gold: 'Golden mole! +3', bomb: 'Oops! Bomb!' },
    ja: { fever: '🔥 フィーバータイム!', combo: 'コンボ x{n}!', gold: '黄金モグラ! +3', bomb: 'あっ、爆弾!' },
    zh: { fever: '🔥 狂熱時刻!', combo: '連擊 x{n}!', gold: '黃金地鼠! +3', bomb: '哎呀! 炸彈!' },
    de: { fever: '🔥 Fieberzeit!', combo: 'Combo x{n}!', gold: 'Goldmull! +3', bomb: 'Ups! Bombe!' },
    fr: { fever: '🔥 Mode fièvre !', combo: 'Combo x{n} !', gold: 'Taupe dorée ! +3', bomb: 'Oups ! Bombe !' },
    es: { fever: '¡🔥 Hora de fiebre!', combo: '¡Combo x{n}!', gold: '¡Topo dorado! +3', bomb: '¡Uy! ¡Bomba!' }
  };
  function lx() { var l = String(KP.lang || 'ko').toLowerCase(); return TXT[l] || TXT.ko; }
  function langArr(map) { var l = String(KP.lang || 'ko').toLowerCase(); return map[l] || map.ko; }
  KP.logic = KP.logic || {};
  KP.logic.whack = { STAGES: STAGES, makeStage: makeStage };

  KP.register('whack', {
    titleKey: 'g_whack',
    stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage], n = cfg.s * cfg.s;
      var hits = 0, over = false, timers = [], spawnT = 0, live = {}, combo = 0, lastHitAt = 0;
      var feverShown = false;
      var status = KP.h('div', { class: 'statusbar', 'data-wk-status': '1', 'aria-live': 'polite' });
      var scoreChip = KP.h('div', { class: 'v5chip', 'data-wk-hits': '1' });
      var grid = KP.h('div', { class: 'wkboard', 'data-wk-board': '1' });
      grid.style.gridTemplateColumns = 'repeat(' + cfg.s + ', 1fr)';
      var cells = [];
      for (var i = 0; i < n; i++) {
        var b = KP.h('button', { class: 'wkcell', type: 'button', 'data-wk-cell': String(i), 'aria-label': KP.t('wk_holeAria', { n: i + 1 }) });
        b.addEventListener('click', (function (ix) { return function () { hit(ix); }; })(i));
        grid.appendChild(b); cells.push(b);
      }
      var holder = KP.h('div');
      var barHost = KP.h('div', { class: 'v5barhost' });
      var ctrls = KP.h('div', { class: 'ctrls' }, [
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })
      ]);
      root.appendChild(status); root.appendChild(scoreChip); root.appendChild(barHost); root.appendChild(grid); root.appendChild(ctrls); root.appendChild(holder);

      var timer = KP.raceTimer({
        seconds: cfg.sec,
        onTimeout: function () {
          if (over) return;
          over = true; stopAll();
          status.textContent = KP.t('timeUpTitle');
          holder.appendChild(ctx.loseStage({ title: KP.t('timeUpTitle'), sub: KP.t('wk_timeSub', { h: hits, t: cfg.t }) }));
        }
      });
      barHost.appendChild(timer.el);
      ctx.onCleanup(function () { over = true; stopAll(); try { timer.stop(); } catch (e) {} });

      function isFever() { return !over && timer.remaining() <= 10; }
      function stopAll() {
        if (spawnT) { clearTimeout(spawnT); spawnT = 0; }
        timers.forEach(function (t) { clearTimeout(t); }); timers = [];
        cells.forEach(function (c) { c.classList.remove('is-up', 'is-star', 'is-bomb', 'is-dizzy'); c.textContent = ''; });
        live = {};
      }
      function paint() {
        scoreChip.textContent = KP.t('wk_goal', { h: hits, t: cfg.t });
        if (over) return;
        var fv = isFever();
        status.textContent = fv ? (lx().fever + ' · ' + KP.t('wk_status', { h: hits, t: cfg.t })) : KP.t('wk_status', { h: hits, t: cfg.t });
        if (fv) grid.classList.add('is-fever'); else grid.classList.remove('is-fever');
        if (fv && !feverShown) {
          feverShown = true;
          try { if (KP.act && KP.act.show) KP.act.show('🔥', lx().fever, { sfx: 'gogo', ms: 900 }); } catch (eF) {}
        }
      }
      function clearCell(ix) {
        live[ix] = null; delete live[ix];
        var c = cells[ix];
        c.classList.remove('is-up', 'is-star', 'is-bomb', 'is-dizzy');
        c.textContent = '';
      }
      function spawn() {
        if (over) return;
        var free = [];
        for (var i = 0; i < n; i++) if (!live[i]) free.push(i);
        var want = Math.min(cfg.m - Object.keys(live).length, free.length);
        var fv = isFever();
        for (var k = 0; k < want; k++) {
          var pick = Math.floor(Math.random() * free.length);
          var idx = free.splice(pick, 1)[0];
          var roll = Math.random();
          var gold = roll < 0.16;
          var bomb = !gold && roll >= 0.84;
          live[idx] = { gold: gold, bomb: bomb };
          cells[idx].classList.remove('is-dizzy');
          cells[idx].classList.add('is-up');
          cells[idx].classList.toggle('is-star', gold);
          cells[idx].classList.toggle('is-bomb', bomb);
          cells[idx].textContent = bomb ? '💣' : (gold ? '🌟' : '🐹');
          timers.push(setTimeout((function (ii, target) {
            return function () {
              if (over || live[ii] !== target) return;
              clearCell(ii);
            };
          })(idx, live[idx]), Math.round(cfg.up * (fv ? 0.82 : 1) * (bomb ? 0.8 : 1))));
        }
      }
      function scheduleSpawn() {
        if (over) return;
        spawn();
        var fv = isFever();
        spawnT = setTimeout(scheduleSpawn, Math.round(cfg.iv * (fv ? 0.72 : 1)));
      }
      /* 타격 이펙트 — 충격파·망치·+점수 팝·콤보·아이쿠 말풍선 (좌표는 그리드 기준) */
      function fxAt(ix, cls, text, extraCls) {
        try {
          var ci = (typeof ix === 'string') ? Number(String(ix).split(':')[0]) : ix;
          var c = cells[ci];
          var x = c.offsetLeft + c.offsetWidth / 2, y = c.offsetTop + c.offsetHeight / 2;
          if (typeof ix === 'string' && String(ix).indexOf(':pop2') >= 0) y -= 20;
          var el = KP.h('span', { class: cls + (extraCls ? ' ' + extraCls : ''), text: text || '' });
          el.style.left = x + 'px'; el.style.top = y + 'px';
          grid.appendChild(el);
          setTimeout(function () { try { if (el.parentNode) el.parentNode.removeChild(el); } catch (e) {} }, 780);
        } catch (e) {}
      }
      function shake() {
        try {
          grid.classList.remove('is-hitflash'); void grid.offsetWidth; grid.classList.add('is-hitflash');
          setTimeout(function () { try { grid.classList.remove('is-hitflash'); } catch (e0) {} }, 190);
        } catch (e) {}
        try { if (navigator && navigator.vibrate) navigator.vibrate(25); } catch (eVib) {}
      }
      function hit(ix) {
        if (over) return;
        var c = live[ix];
        if (!c) {
          /* 빈 구멍 — 부드러운 미스 사운드만 (허탕 피드백) */
          try { if (KP.sfx) KP.sfx.play('click'); } catch (eM) {}
          return;
        }
        if (c.bomb) {
          clearCell(ix);
          combo = 0; lastHitAt = 0;
          if (hits > 0) hits -= 1;
          try { if (KP.sfx) KP.sfx.play('bad'); } catch (eB) {}
          shake();
          fxAt(ix, 'wk-pop', lx().bomb);
          paint();
          return;
        }
        var wasGold = c.gold;
        delete live[ix];
        /* 멍든 두더지 프레임(잠깐 😵) → 지우기 */
        cells[ix].classList.add('is-dizzy');
        cells[ix].textContent = '😵';
        (function (ii) { timers.push(setTimeout(function () { if (!over && !live[ii]) clearCell(ii); }, 240)); })(ix);
        var now = Date.now();
        if (now - lastHitAt < 1600) combo++; else combo = 1;
        lastHitAt = now;
        var points = wasGold ? 3 : 1;
        hits += points;
        /* 사운드: 단단한 타격음 + 살짝 흔들림 + 진동 */
        try { if (KP.sfx) KP.sfx.play('slap'); } catch (eS) {}
        shake();
        fxAt(ix, 'wk-burst', '');
        fxAt(ix, 'wk-mallet', '🔨');
        var say = langArr(SAY);
        fxAt(ix, 'wk-say', wasGold ? lx().gold : say[Math.floor(Math.random() * say.length)]);
        fxAt(ix + ':pop', 'wk-pop', '+' + points);
        fxAt(ix + ':pop2', 'wk-pop', combo >= 2 ? lx().combo.split('{n}').join(String(combo)) : '', 'wk-pop--combo');
        if (hits >= cfg.t) { win(); return; }
        paint();
        if (hits % 5 === 0 && KP.act && KP.act.show) KP.act.show('🐹', KP.t('wk_good'), { sfx: 'click', ms: 600 });
      }
      function win() {
        if (over) return;
        over = true; timer.stop(); stopAll(); paint();
        status.textContent = KP.t('wk_win');
        if (KP.act && KP.act.show) KP.act.show('🎉', KP.t('wk_win'), { sfx: 'win', speak: KP.t('wk_winSpeak'), ms: 1100 });
        holder.appendChild(ctx.clearStage({ title: KP.t('wk_win'), sub: KP.t('wk_winSub', { h: hits, t: cfg.t }), stars: '★★★' }));
      }
      paint();
      spawnT = setTimeout(scheduleSpawn, 260);
    }
  });
})();
