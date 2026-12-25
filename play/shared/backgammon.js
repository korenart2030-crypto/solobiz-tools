/* GAMEOK v6(pack3) — 백개먼 (12칸 레이스 · 주사위 2개 · AI · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var AI_LV = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8];
  var STAGES = [];
  for (var i = 0; i < 16; i++) STAGES.push({ lv: AI_LV[i] });
  var N = 12;
  function newState() { var me = new Array(N).fill(0), ai = new Array(N).fill(0); me[11] = 2; me[10] = 3; ai[0] = 2; ai[1] = 3; return { me: me, ai: ai, offMe: 0, offAi: 0 }; }
  function clone(s) { return { me: s.me.slice(), ai: s.ai.slice(), offMe: s.offMe, offAi: s.offAi }; }
  function allHome(s, side) {
    var arr = side === 'me' ? s.me : s.ai;
    if (side === 'me') { for (var i = 6; i < N; i++) if (arr[i]) return false; return true; }
    for (var j = 0; j < 6; j++) if (arr[j]) return false; return true;
  }
  function legalMoves(s, side, die) {
    var arr = side === 'me' ? s.me : s.ai, opp = side === 'me' ? s.ai : s.me;
    var out = [], home = allHome(s, side);
    for (var i = 0; i < N; i++) {
      if (!arr[i]) continue;
      if (side === 'me') {
        var t = i - die;
        if (t >= 0) { if (opp[t] < 2) out.push({ from: i, to: t, die: die }); }
        else if (home) {
          if (die === i + 1) out.push({ from: i, to: -1, die: die });
          else if (die > i + 1) {
            var higher = false; for (var k = i + 1; k <= 5; k++) if (arr[k]) higher = true;
            if (!higher) out.push({ from: i, to: -1, die: die });
          }
        }
      } else {
        var t2 = i + die;
        if (t2 < N) { if (opp[t2] < 2) out.push({ from: i, to: t2, die: die }); }
        else if (home) {
          var need = N - i;
          if (die === need) out.push({ from: i, to: N, die: die });
          else if (die > need) {
            var lower = false; for (var k2 = 6; k2 < i; k2++) if (arr[k2]) lower = true;
            if (!lower) out.push({ from: i, to: N, die: die });
          }
        }
      }
    }
    return out;
  }
  function applyMove(s, side, mv) {
    var n = clone(s);
    if (side === 'me') {
      n.me[mv.from]--; if (mv.to < 0) n.offMe++; else n.me[mv.to]++;
    } else {
      n.ai[mv.from]--; if (mv.to >= N) n.offAi++; else n.ai[mv.to]++;
    }
    return n;
  }
  function pipCount(s, side) {
    var arr = side === 'me' ? s.me : s.ai, sum = 0;
    for (var i = 0; i < N; i++) if (arr[i]) sum += arr[i] * (side === 'me' ? (i + 1) : (N - i));
    return sum;
  }
  function aiTurn(s, dice, lv, side) {
    side = side || 'ai';
    var sc = clone(s), left = dice.slice(), moves = [];
    var guard = 0;
    while (left.length && guard++ < 8) {
      var best = null, bestVal = -1e9;
      for (var d = 0; d < left.length; d++) {
        var ms = legalMoves(sc, side, left[d]);
        for (var m = 0; m < ms.length; m++) {
          var t = applyMove(sc, side, ms[m]);
          var val = -pipCount(t, side) * 2 + (side === 'ai' ? t.offAi : t.offMe) * 14;
          if (lv <= 2) val += Math.random() * 5;
          else if (lv <= 4) val += Math.random() * 2.5;
          else val += Math.random() * 2.0;   /* 골든 밸런스: 최고 난이도 변동폭 확대(16% 목표) */
          if (val > bestVal) { bestVal = val; best = { mv: ms[m], di: d }; }
        }
      }
      if (!best) break;
      sc = applyMove(sc, side, best.mv); left.splice(best.di, 1); moves.push(best.mv);
    }
    return { st: sc, moves: moves };
  }
  KP.logic = KP.logic || {};
  KP.logic.backgammon = { STAGES: STAGES, newState: newState, clone: clone, legalMoves: legalMoves, applyMove: applyMove, pipCount: pipCount, aiTurn: aiTurn, allHome: allHome, N: N };

  KP.register('backgammon', {
    titleKey: 'g_backgammon', stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage], lv = cfg.lv;
      var rnd = KP.rng(67000 + ctx.stage * 163 + 29);
      var S = newState();
      var dice = [], left = [], over = false, busy = false, turn = 'me', timer = 0, selected = -1;
      var status = KP.h('div', { class: 'statusbar v6status', 'data-bg-status': '1' });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-bg-chip': '1' });
      var msg = KP.v6.msg();
      var topRow = KP.h('div', { class: 'v6row', 'data-bg-ai': '1' });
      var botRow = KP.h('div', { class: 'v6row', 'data-bg-me': '1' });
      var diceRow = KP.h('div', { class: 'v6row', 'data-bg-dice': '1' });
      var moveRow = KP.h('div', { class: 'v6row', 'data-bg-moves': '1' });
      var rollBtn = KP.v6.btn(KP.t('bkg_roll'), 'btn--primary', { 'data-bg-roll': '1' }, function () { roll(); });
      var doneBtn = KP.v6.btn(KP.t('bkg_done'), 'btn--ghost', { 'data-bg-done': '1' }, function () { endPlayerTurn(); });
      var hintBtn = KP.v6.btn(KP.t('v6_hint'), 'btn--gold', { 'data-bkg-hint': '1' }, function () { hintMove(); });
      var holder = KP.h('div');
      var raceNote = KP.h('p', { class: 'v5hint', 'data-bg-race-note': '1', text: ({ ko: "12칸 레이스 변형 — 히트·바·더블링 큐브 없이 먼저 5개 모두 홈인하면 승리", en: "12-point race. Bear off all 5 checkers first to win. No hitting, bar or doubling cube.", ja: "12マスのレース。先に5個の駒をすべてゴールさせれば勝ち。ヒット・バー・ダブリングキューブはありません。", zh: "12 格競速，先將 5 枚棋子全部移出棋盤者獲勝。無吃子、待入區或倍數骰。", de: "Rennen über 12 Felder. Wer zuerst alle 5 Steine ausspielt, gewinnt. Ohne Schlagen, Bar und Dopplerwürfel.", fr: "Course sur 12 cases. Sortez vos 5 pions avant votre adversaire. Sans frappe, barre ni dé doubleur.", es: "Carrera de 12 casillas. Gana quien saque primero sus 5 fichas. Sin capturas, barra ni dado de doblar." }[KP.lang || 'ko']) });
      var wrap = KP.h('div', { class: 'v6wrap' }, [raceNote, topRow, diceRow, botRow, moveRow, KP.h('div', { class: 'v6row' }, [rollBtn, doneBtn, hintBtn]), msg, holder]);
      root.appendChild(status); root.appendChild(chip); root.appendChild(wrap);
      ctx.onCleanup(function () { over = true; clearTimeout(timer); });

      function paintPts(row, side) {
        row.innerHTML = '';
        var arr = side === 'me' ? S.me : S.ai;
        var order = [];
        if (side === 'me') { for (var i = N - 1; i >= 0; i--) order.push(i); }
        else { for (var j = 0; j < N; j++) order.push(j); }
        order.forEach(function (i) {
          var v = arr[i];
          var b = KP.h('button', { class: 'v6cell' + (v && side === 'ai' ? ' is-dark' : (v ? ' is-done' : '')), type: 'button', 'data-bg-pt': side + i }, [KP.h('b', { text: v ? String(v) : '' }), KP.h('small', { text: side === 'me' ? (i + 1) : (N - i) })]);
          b.style.width = '26px'; b.style.height = '34px'; b.style.aspectRatio = 'auto'; b.style.fontSize = '13px';
          var canMove = side === 'me' && v > 0 && turn === 'me' && !busy && !over && left.some(function (d) {
            return legalMoves(S, 'me', d).some(function (mv) { return mv.from === i; });
          });
          b.disabled = !canMove;
          if (canMove) {
            b.classList.add('is-hit');
            b.setAttribute('aria-pressed', String(selected === i));
            if (selected === i) b.classList.add('is-sel');
            b.addEventListener('click', function () { pickFrom(i); });
          }
          row.appendChild(b);
        });
      }
      function paint() {
        chip.textContent = KP.t('bkg_chip', { me: pipCount(S, 'me') + S.offMe * 0, ai: pipCount(S, 'ai') }) + ' · off ' + S.offMe + ':' + S.offAi;
        status.textContent = busy ? KP.t('v6_aiTurn') : KP.t('bkg_status', { d: left.join(', ') || '-' });
        paintPts(topRow, 'ai'); paintPts(botRow, 'me');
        diceRow.innerHTML = '';
        dice.forEach(function (d) {
          var c = KP.h('div', { class: 'v6card bgdiecard', 'data-bg-die': String(d) });
          if (KP.art && KP.art.die3DHTML) c.innerHTML = KP.art.die3DHTML(d, 'die3d--sm');
          else c.textContent = String(d);
          diceRow.appendChild(c);
        });
        moveRow.innerHTML = '';
        if (turn === 'me' && !busy && !over && left.length) {
          var opts = [];
          left.forEach(function (d, di) {
            if (left.indexOf(d) !== di) return;
            legalMoves(S, 'me', d).forEach(function (mv) {
              if (selected < 0 || mv.from === selected) opts.push({ mv: mv, di: di });
            });
          });
          if (!opts.length) { KP.v6.setMsg(msg, KP.t('bkg_noMove')); }
          opts.slice(0, 12).forEach(function (o) {
            var label = o.mv.to < 0 ? ((o.mv.from + 1) + '→' + KP.t('bkg_off')) : ((o.mv.from + 1) + '→' + (o.mv.to + 1));
            moveRow.appendChild(KP.v6.btn(label + ' · ' + o.mv.die, 'v6btn btn--sm', { 'data-bg-mv': o.di + ':' + o.mv.from + ':' + o.mv.to }, function () { doPlayerMove(o.di, o.mv); }));
          });
        }
        rollBtn.disabled = turn !== 'me' || busy || over || left.length > 0;
        /* 턴 넘기기는 남은 주사위로 합법 이동이 전혀 없을 때만 허용(주사위 남기고 넘기기 차단) */
        var anyLegal = left.some(function (d) { return legalMoves(S, 'me', d).length > 0; });
        doneBtn.disabled = turn !== 'me' || busy || over || !left.length || anyLegal;
        hintBtn.disabled = turn !== 'me' || busy || over;
      }
      function roll() {
        if (over || turn !== 'me' || busy || left.length) return;
        var d1 = 1 + Math.floor(rnd() * 6), d2 = 1 + Math.floor(rnd() * 6);
        dice = [d1, d2]; left = d1 === d2 ? [d1, d1, d1, d1] : [d1, d2];
        KP.v6.sfx('dice');
        if (KP.sfx) KP.sfx.play('cup');
        var any = left.some(function (d) { return legalMoves(S, 'me', d).length > 0; });
        KP.v6.setMsg(msg, any ? KP.t('bkg_pick') : KP.t('bkg_noMove'));
        paint();
        if (!any) endPlayerTurn();
      }
      function pickFrom(i) {
        if (over || turn !== 'me' || busy || !left.length) return;
        selected = selected === i ? -1 : i;
        paint();
        KP.v6.setMsg(msg, KP.t(selected < 0 ? 'bkg_pick' : 'bkg_to'));
      }
      function hintMove() {
        if (over || turn !== 'me' || busy) return;
        if (!left.length) roll();
        if (busy || over || !left.length) return;
        var mv = aiTurn(S, left, 8, 'me').moves[0];
        if (!mv) return;
        selected = mv.from;
        paint();
        var step = left.indexOf(mv.die) + ':' + mv.from + ':' + mv.to;
        var option = moveRow.querySelector('[data-bg-mv="' + step + '"]');
        if (option) {
          option.classList.add('is-hint');
          KP.v6.setMsg(msg, '💡 ' + option.textContent);
        }
      }
      function doPlayerMove(di, mv) {
        if (over || turn !== 'me' || busy || left[di] !== mv.die) return;
        if (!legalMoves(S, 'me', mv.die).some(function (m) { return m.from === mv.from && m.to === mv.to; })) return;
        S = applyMove(S, 'me', mv);
        selected = -1;
        left.splice(di, 1);
        KP.v6.sfx('piece');
        if (S.offMe >= 5) { finish(true); return; }
        if (!left.some(function (d) { return legalMoves(S, 'me', d).length > 0; })) {
          endPlayerTurn();
          return;
        }
        KP.v6.setMsg(msg, KP.t('bkg_pick'));
        paint();
      }
      function endPlayerTurn() {
        if (over || turn !== 'me' || busy) return;
        if (left.some(function (d) { return legalMoves(S, 'me', d).length > 0; })) return;
        turn = 'ai'; busy = true; selected = -1;
        KP.v6.setMsg(msg, left.length ? KP.t('bkg_noMove') : '');
        left = [];
        paint();
        timer = setTimeout(aiTurnFn, 760);
      }
      function aiTurnFn() {
        if (over) return;
        var d1 = 1 + Math.floor(rnd() * 6), d2 = 1 + Math.floor(rnd() * 6);
        var ds = d1 === d2 ? [d1, d1, d1, d1] : [d1, d2];
        dice = ds;
        var res = KP.logic.backgammon.aiTurn(S, ds, lv);
        S = res.st; KP.v6.sfx('piece'); paint();
        if (S.offAi >= 5) { finish(false); return; }
        turn = 'me'; busy = false; dice = []; left = []; KP.v6.setMsg(msg, ''); paint();
      }
      function finish(win) {
        over = true; busy = false; paint();
        if (win) { status.textContent = KP.t('bkg_win'); KP.v6.win(holder, ctx, { title: KP.t('bkg_win'), subKey: 'bkg_winSub', vars: { lv: 'AI ' + lv }, speak: KP.t('bkg_win') }); }
        else { status.textContent = KP.t('v6_loseTitle'); KP.v6.lose(holder, ctx, { title: KP.t('v6_loseTitle'), subKey: 'bkg_loseSub' }); }
        KP.logic.backgammon.live = { win: !!win, offMe: S.offMe, offAi: S.offAi };
      }
      paint();
    }
  });
})();
