
;/* battleship.js */
/* GAMEOK v6(pack3) — 배틀쉽 함대 격침 (6×6 → 10×10 · AI 함대 · 탄약 제한 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var SIZES = [6, 6, 6, 6, 8, 8, 8, 8, 9, 9, 9, 9, 10, 10, 10, 10];
  var SHIPS = [3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 6, 6, 6, 6];
  var AI_LV = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8];
  var STAGES = [];
  for (var i = 0; i < 16; i++) STAGES.push({ n: SIZES[i], k: SHIPS[i], lv: AI_LV[i] });
  function fleet(k) {
    return { 3: [3, 3, 2], 4: [4, 3, 3, 2], 5: [4, 3, 3, 2, 2], 6: [5, 4, 3, 3, 2, 2] }[k] || [2, 2];
  }
  function placeFleet(n, k, rnd) {
    var sizes = fleet(k), grid = new Array(n * n); for (var i = 0; i < n * n; i++) grid[i] = -1; // -1 empty, ship id otherwise
    var ships = [];
    for (var s = 0; s < sizes.length; s++) {
      var len = sizes[s], placed = false, guard = 0;
      while (!placed && guard++ < 500) {
        var horiz = rnd() < 0.5;
        var r = Math.floor(rnd() * n), c = Math.floor(rnd() * n);
        if (horiz ? c + len > n : r + len > n) continue;
        var ok = true;
        for (var j = 0; j < len; j++) {
          var rr = r + (horiz ? 0 : j), cc = c + (horiz ? j : 0);
          if (grid[rr * n + cc] !== -1) { ok = false; break; }
        }
        if (!ok) continue;
        var cells = [];
        for (var t = 0; t < len; t++) {
          var r2 = r + (horiz ? 0 : t), c2 = c + (horiz ? t : 0);
          grid[r2 * n + c2] = s; cells.push(r2 * n + c2);
        }
        ships.push({ cells: cells, hits: 0, len: len }); placed = true;
      }
      if (!placed) return null;
    }
    return { grid: grid, ships: ships };
  }
  KP.logic = KP.logic || {};
  KP.logic.battleship = { STAGES: STAGES, fleet: fleet, placeFleet: placeFleet };

  KP.register('battleship', {
    titleKey: 'g_battleship', stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage], n = cfg.n, k = cfg.k, lv = cfg.lv;
      var salt = (Date.now() ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0;
      var rnd = KP.rng(salt + ctx.stage * 151 + 19);
      var aiFleet = placeFleet(n, k, rnd), myFleet = placeFleet(n, k, rnd);
      var ammo = Math.floor(n * n * 0.72) + k * 4;
      var shots = 0, hits = 0, misses = 0, aiHits = 0, over = false;
      var aiState = new Array(n * n); for (var i = 0; i < n * n; i++) aiState[i] = 0; // 0 unknown,1 miss,2 hit
      var myState = new Array(n * n); for (var j = 0; j < n * n; j++) myState[j] = 0;
      var aiHunt = [];
      var status = KP.h('div', { class: 'statusbar v6status', 'data-bs-status': '1' });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-bs-chip': '1' });
      var msg = KP.v6.msg();
      var target = KP.h('div', { class: 'v6grid', 'data-bs-target': '1' });
      var own = KP.h('div', { class: 'v6grid', 'data-bs-own': '1' });
      var holder = KP.h('div');
      target.style.gridTemplateColumns = 'repeat(' + n + ', minmax(0, 1fr))';
      own.style.gridTemplateColumns = 'repeat(' + n + ', minmax(0, 1fr))';
      var sizeCss = 'width:min(94vw,' + (n <= 8 ? 420 : (n === 9 ? 440 : 460)) + 'px)';
      target.style.cssText = sizeCss; own.style.cssText = sizeCss;
      var tCells = [];
      for (var p = 0; p < n * n; p++) {
        (function (idx) {
          var b = KP.h('button', { class: 'v6cell', type: 'button', 'data-bs-cell': String(idx), 'aria-label': (Math.floor(idx / n) + 1) + ',' + (idx % n + 1) });
          b.addEventListener('click', function () { shoot(idx); });
          target.appendChild(b); tCells.push(b);
        })(p);
      }
      var oCells = [];
      for (var q = 0; q < n * n; q++) {
        var c0 = KP.h('div', { class: 'v6cell', 'data-bs-owncell': String(q) });
        own.appendChild(c0); oCells.push(c0);
      }
      var wrap = KP.h('div', { class: 'v6wrap' });
      wrap.appendChild(KP.h('div', { class: 'v6status', text: '🎯 ' + KP.t('v6_ai') }));
      wrap.appendChild(target);
      wrap.appendChild(KP.h('div', { class: 'v6status', text: '🛡️ ' + KP.t('v6_you') }));
      wrap.appendChild(own);
      root.appendChild(status); root.appendChild(chip); root.appendChild(msg); root.appendChild(wrap); root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });

      function aliveShips(f) { var c = 0; for (var i = 0; i < f.ships.length; i++) if (f.ships[i].hits < f.ships[i].len) c++; return c; }
      function paint() {
        KP.logic.battleship.live = { n: n, grid: aiFleet.grid.slice(), over: over };
        status.textContent = KP.t('bt_status', { n: n, k: aliveShips(aiFleet) });
        chip.textContent = KP.t('bt_chip', { h: hits, m: misses, a: ammo });
        for (var i = 0; i < n * n; i++) {
          var s = aiState[i];
          tCells[i].textContent = s === 1 ? '·' : (s === 2 ? '💥' : '');
          tCells[i].className = 'v6cell' + (s === 1 ? ' is-miss' : (s === 2 ? ' is-hit' : ''));
          var ms = myState[i];
          var isShip = myFleet.grid[i] >= 0;
          oCells[i].textContent = ms === 2 ? '🔥' : (ms === 1 ? '·' : (isShip ? '🚢' : ''));
          oCells[i].className = 'v6cell' + (ms === 2 ? ' is-hit' : (ms === 1 ? ' is-miss' : (isShip ? ' is-done' : '')));
        }
      }
      var aiBusy = false; /* AI 사격 대기 동안 연속 입력 차단 */
      function shoot(idx) {
        if (over || aiBusy || aiState[idx] !== 0) return;
        ammo--; shots++;
        var sid = aiFleet.grid[idx];
        if (sid >= 0) {
          var ship = aiFleet.ships[sid]; ship.hits++;
          aiState[idx] = 2; hits++;
          if (ship.hits >= ship.len) { KP.v6.setMsg(msg, KP.t('bt_sink')); KP.v6.sfx('win'); }
          else { KP.v6.setMsg(msg, KP.t('bt_hit')); KP.v6.sfx('stone'); }
        } else { aiState[idx] = 1; misses++; KP.v6.setMsg(msg, KP.t('bt_miss')); KP.v6.sfx('click'); }
        paint();
        if (aliveShips(aiFleet) === 0) { finish(true); return; }
        if (ammo <= 0) { finish(false); return; }
        // AI shot
        aiBusy = true;
        setTimeout(function () { aiBusy = false; aiShoot(); }, 700);
      }
      function aiShoot() {
        if (over) return;
        var pick = -1;
        if (aiHunt.length && lv >= 3 && Math.random() < 0.55 + lv * 0.05) pick = aiHunt.shift();
        if (pick < 0 || myState[pick] !== 0) {
          var cands = [];
          for (var i = 0; i < n * n; i++) if (myState[i] === 0) cands.push(i);
          if (!cands.length) return;
          pick = cands[rndInt(cands.length)];
        }
        var sid = myFleet.grid[pick];
        if (sid >= 0) {
          aiHits++;
          myFleet.ships[sid].hits++; myState[pick] = 2;
          // push neighbors for hunting
          var r = Math.floor(pick / n), c = pick % n;
          [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
            var rr = r + d[0], cc = c + d[1];
            if (rr >= 0 && cc >= 0 && rr < n && cc < n && myState[rr * n + cc] === 0) aiHunt.push(rr * n + cc);
          });
        } else myState[pick] = 1;
        paint();
        if (aliveShips(myFleet) === 0) { finish(false, true); return; }
        if (ammo <= 0) { finish(false); return; }
      }
      function rndInt(m) { return Math.floor(rnd() * m); }
      function finish(win, aiWon) {
        over = true;
        if (win) {
          status.textContent = KP.t('bt_win');
          KP.v6.win(holder, ctx, { title: KP.t('bt_win'), subKey: 'bt_winSub', vars: { n: n, s: shots }, speak: KP.t('bt_win') });
        } else {
          status.textContent = KP.t('bt_loseTitle');
          KP.v6.lose(holder, ctx, { title: KP.t('bt_loseTitle'), subKey: 'bt_loseSub', vars: { k: aliveShips(aiFleet) } });
        }
        KP.logic.battleship.live = { win: !!win, shots: shots, over: true };
      }
      paint();
    }
  });
})();


;/* backgammon.js */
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


;/* mancala.t5.js */
/* GAMEOK v6(pack3) — 만칼라 (씨앗 나눔 · 한 번 더 · AI 미니맥스 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var PITS = [4, 4, 4, 4, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6];
  var AI_LV = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8];
  var STAGES = [];
  for (var i = 0; i < 16; i++) STAGES.push({ p: PITS[i], lv: AI_LV[i], stones: i < 4 ? 3 : 4 });

  function init(P, stones) { var me = [], ai = []; for (var i = 0; i < P; i++) { me.push(stones); ai.push(stones); } return { P: P, me: me, ai: ai, sm: 0, sa: 0, turn: 'me' }; }
  function clone(s) { return { P: s.P, me: s.me.slice(), ai: s.ai.slice(), sm: s.sm, sa: s.sa, turn: s.turn }; }
  /* sow: returns extraTurn(bool), captured count */
  function sow(st, side, pit) {
    var P = st.P, bins = [];
    for (var i = 0; i < P; i++) bins.push({ t: side, i: i });
    bins.push({ t: side === 'me' ? 'sm' : 'sa' });
    for (var j = 0; j < P; j++) bins.push({ t: side === 'me' ? 'ai' : 'me', i: j });
    bins.push({ t: side === 'me' ? 'sa' : 'sm' });
    var arr = side === 'me' ? st.me : st.ai;
    var stones = arr[pit]; if (stones <= 0) return { extra: false, cap: 0 };
    arr[pit] = 0;
    var pos = pit; var last = -1; var cap = 0;
    var skipIdx = bins.length - 1; // 상대 진영 저장고(항상 마지막 칸)는 건너뜀
    var myStoreIdx = side === 'me' ? P : null;
    var firstLand = true;
    while (stones > 0) {
      pos = (pos + 1) % bins.length;
      if (pos === skipIdx) continue;
      // skip opponent store for side 'ai' handled by skipIdx; for 'me' myStoreIdx is P (not skip)
      var b = bins[pos];
      if (b.t === 'sm') st.sm++; else if (b.t === 'sa') st.sa++; else if (b.t === 'me') st.me[b.i]++; else st.ai[b.i]++;
      stones--; last = pos;
    }
    var lb = bins[last];
    var extra = (side === 'me' && lb.t === 'sm') || (side === 'ai' && lb.t === 'sa');
    // capture: last in own pit that was empty before landing (and not the starting pit)
    if (!extra && lb.t === side && lb.i !== pit) {
      var ownArr = side === 'me' ? st.me : st.ai;
      var oppArr = side === 'me' ? st.ai : st.me;
      if (ownArr[lb.i] === 1) {
        var oppI = P - 1 - lb.i;
        var take = 1 + oppArr[oppI];
        oppArr[oppI] = 0; ownArr[lb.i] = 0;
        if (side === 'me') st.sm += take; else st.sa += take;
        cap = take;
      }
    }
    return { extra: extra, cap: cap, last: lb };
  }
  function over(st) {
    var meEmpty = st.me.every(function (v) { return v === 0; });
    var aiEmpty = st.ai.every(function (v) { return v === 0; });
    return meEmpty || aiEmpty;
  }
  function sweep(st) {
    for (var i = 0; i < st.P; i++) { st.sm += st.me[i]; st.me[i] = 0; st.sa += st.ai[i]; st.ai[i] = 0; }
  }
  function evalState(st) { return (st.sm - st.sa) * 10 + st.me.reduce(function (a, v) { return a + v; }, 0) * 0.4 - st.ai.reduce(function (a, v) { return a + v; }, 0) * 0.4; }
  function bestMove(st, side, depth, alpha, beta, nodes) {
    if (nodes.n > 24000) return { pit: -1, val: evalState(st) };
    nodes.n++;
    var arr = side === 'me' ? st.me : st.ai;
    var moves = []; for (var i = 0; i < st.P; i++) if (arr[i] > 0) moves.push(i);
    if (!moves.length) { return { pit: -1, val: evalState(st) }; }
    if (depth <= 0) {
      // greedy: pick move with best immediate heuristic
      var best = moves[0], bv = -1e9;
      for (var k = 0; k < moves.length; k++) {
        var t = clone(st); var r = sow(t, side, moves[k]);
        var v = (side === 'me' ? 1 : -1) * evalState(t) + (r.extra ? 5 : 0) + r.cap * 3;
        if (v > bv) { bv = v; best = moves[k]; }
      }
      return { pit: best, val: bv };
    }
    var maximizing = side === 'me';
    var bestPit = moves[0], bestVal = maximizing ? -1e12 : 1e12;
    for (var m = 0; m < moves.length; m++) {
      var c = clone(st); var rr = sow(c, side, moves[m]);
      var val;
      if (over(c)) { sweep(c); val = evalState(c); }
      else if (rr.extra) val = bestMove(c, side, depth - 1, alpha, beta, nodes).val;
      else val = bestMove(c, side === 'me' ? 'ai' : 'me', depth - 1, alpha, beta, nodes).val;
      if (maximizing) { if (val > bestVal) { bestVal = val; bestPit = moves[m]; } if (bestVal > alpha) alpha = bestVal; }
      else { if (val < bestVal) { bestVal = val; bestPit = moves[m]; } if (bestVal < beta) beta = bestVal; }
      if (beta <= alpha) break;
    }
    return { pit: bestPit, val: bestVal };
  }
  KP.logic = KP.logic || {};
  KP.logic.mancala = { STAGES: STAGES, init: init, clone: clone, sow: sow, over: over, sweep: sweep, evalState: evalState, bestMove: bestMove };

  KP.register('mancala', {
    titleKey: 'g_mancala', stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage];
      var rnd = KP.rng(66000 + ctx.stage * 157 + 23);
      var st = init(cfg.p, cfg.stones);
      var P = cfg.p, over_ = false, busy = false, hintPit = -1;
      var status = KP.h('div', { class: 'statusbar v6status', 'data-mc-status': '1', text: KP.t('mc_status') });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-mc-chip': '1' });
      var msg = KP.v6.msg();
      var board = KP.h('div', { class: 'v6wrap' });
      var aiRow = KP.h('div', { class: 'v6hand', 'data-mc-ai': '1' });
      var midRow = KP.h('div', { class: 'v6row', 'data-mc-mid': '1' });
      var meRow = KP.h('div', { class: 'v6hand', 'data-mc-me': '1' });
      var holder = KP.h('div');
      board.appendChild(aiRow); board.appendChild(midRow); board.appendChild(meRow);
      var hintBtn = KP.v6.btn(KP.t('v6_hint'), 'btn--gold', { 'data-mc-hint': '1' }, function () {
        if (over_ || busy || st.turn !== 'me') return;
        /* 가이드만 표시 — 추천 밭을 반짝 강조하고 씨앗은 사용자가 고른다 */
        var nodes = { n: 0 };
        var mv = bestMove(st, 'me', 4, -1e12, 1e12, nodes).pit;
        if (mv < 0 || st.me[mv] <= 0) { for (var k = 0; k < P; k++) if (st.me[k] > 0) { mv = k; break; } }
        if (mv >= 0) { hintPit = mv; KP.v6.sfx('gogo'); paint(); KP.v6.setMsg(msg, '💡 ' + KP.t('v6_hint')); }
      });
      root.appendChild(status); root.appendChild(chip); root.appendChild(msg); root.appendChild(board); root.appendChild(KP.h('div', { class: 'v6row' }, [hintBtn, KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })])); root.appendChild(holder);
      ctx.onCleanup(function () { over_ = true; });

      function pitBtn(side, i) {
        var v = side === 'me' ? st.me[i] : st.ai[i];
        var b = KP.h('button', { class: 'v6cell' + (side === 'me' && i === hintPit ? ' is-hint' : ''), type: 'button', 'data-mc-pit': side + i, 'aria-label': side + ' ' + i },
          [KP.h('b', { text: String(v) }), KP.h('small', { text: side === 'me' ? '▲' : '▼' })]);
        b.style.width = '48px'; b.style.height = '48px'; b.style.aspectRatio = 'auto'; b.style.fontSize = '18px';
        b.disabled = side !== 'me' || !v || busy || over_ || st.turn !== 'me';
        if (!b.disabled) b.addEventListener('click', function () { playerMove(i); });
        return b;
      }
      function paint() {
        chip.textContent = KP.t('mc_chip', { me: st.sm, ai: st.sa });
        aiRow.innerHTML = ''; meRow.innerHTML = ''; midRow.innerHTML = '';
        midRow.appendChild(KP.h('div', { class: 'v6chip', 'data-mc-store': 'ai', text: '▼ ' + st.sa }));
        midRow.appendChild(KP.h('div', { class: 'v6chip', 'data-mc-store': 'me', text: '▲ ' + st.sm }));
        // AI pits displayed reversed so the board mirrors
        for (var i = P - 1; i >= 0; i--) aiRow.appendChild(pitBtn('ai', i));
        for (var j = 0; j < P; j++) meRow.appendChild(pitBtn('me', j));
        hintBtn.disabled = busy || over_;
        status.textContent = busy ? KP.t('v6_aiTurn') : KP.t('mc_status');
      }
      function playerMove(i) {
        if (over_ || busy || st.turn !== 'me' || st.me[i] <= 0) return;
        hintPit = -1;
        var r = sow(st, 'me', i);
        KP.v6.sfx('tile');
        if (r.extra) KP.v6.setMsg(msg, KP.t('mc_extra'));
        else if (r.cap) KP.v6.setMsg(msg, '+' + r.cap);
        else KP.v6.setMsg(msg, '');
        paint();
        if (checkEnd()) return;
        if (r.extra) { st.turn = 'me'; status.textContent = KP.t('mc_status'); paint(); return; }
        st.turn = 'ai'; busy = true; paint();
        setTimeout(aiMove, 700);
      }
      function aiMove() {
        if (over_) return;
        var lv = cfg.lv;
        var depth = lv <= 2 ? 0 : (lv <= 4 ? 2 : (lv <= 6 ? 3 : 4));   /* 골든 밸런스 */
        var nodes = { n: 0 };
        var pick = -1;
        if (lv <= 2 && Math.random() < 0.35) {
          var opts = []; for (var i = 0; i < P; i++) if (st.ai[i] > 0) opts.push(i);
          pick = opts.length ? opts[Math.floor(rnd() * opts.length)] : -1;
        } else {
          pick = bestMove(st, 'ai', depth, -1e12, 1e12, nodes).pit;
          if (pick < 0 || st.ai[pick] <= 0) { for (var k = 0; k < P; k++) if (st.ai[k] > 0) { pick = k; break; } }
        }
        if (pick < 0) { busy = false; st.turn = 'me'; paint(); return; }
        var r = sow(st, 'ai', pick);
        KP.v6.sfx('tile'); paint();
        if (checkEnd()) return;
        if (r.extra) { setTimeout(aiMove, 700); return; }
        st.turn = 'me'; busy = false; paint();
      }
      function checkEnd() {
        if (!over(st)) return false;
        sweep(st); paint();
        finish(); return true;
      }
      function finish() {
        over_ = true;
        busy = false;
        hintBtn.disabled = true;
        if (st.sm === st.sa) {
          status.textContent = KP.t('drawTitle');
          holder.appendChild(ctx.draw({ title: KP.t('drawTitle'), sub: KP.t('mc_drawSub', { me: st.sm, ai: st.sa }) }));
        } else if (st.sm > st.sa) {
          status.textContent = KP.t('mc_win');
          KP.v6.win(holder, ctx, { title: KP.t('mc_win'), subKey: 'mc_winSub', vars: { me: st.sm, ai: st.sa }, speak: KP.t('mc_win') });
        } else {
          status.textContent = KP.t('v6_loseTitle');
          KP.v6.lose(holder, ctx, { title: KP.t('v6_loseTitle'), subKey: 'mc_loseSub', vars: { me: st.sm, ai: st.sa } });
        }
        KP.logic.mancala.live = { me: st.sm, ai: st.sa };
      }
      paint();
    }
  });
})();


;/* morris9.t5.js */
/* GAMEOK v6(pack3) — 나인멘스모리스 (배치·이동·날기 · 3×3 줄 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var AI_LV = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8];
  var STAGES = [];
  for (var i = 0; i < 16; i++) STAGES.push({ lv: AI_LV[i] });
  var POS = [[0, 0], [0, 3], [0, 6], [1, 1], [1, 3], [1, 5], [2, 2], [2, 3], [2, 4], [3, 0], [3, 1], [3, 2], [3, 4], [3, 5], [3, 6], [4, 2], [4, 3], [4, 4], [5, 1], [5, 3], [5, 5], [6, 0], [6, 3], [6, 6]];
  var ADJ = [[1, 9], [0, 2, 4], [1, 14], [4, 10], [1, 3, 5, 7], [4, 13], [7, 11], [4, 6, 8], [7, 12], [0, 10, 21],
    [3, 9, 11, 18], [6, 10, 15], [8, 13, 17], [5, 12, 14, 20], [2, 13, 23], [11, 16], [15, 17, 19], [12, 16, 20], [10, 19], [16, 18, 20, 22], [13, 17, 19], [9, 22], [19, 21, 23], [14, 22]];
  var MILLS = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [9, 10, 11], [12, 13, 14], [15, 16, 17], [18, 19, 20], [21, 22, 23],
    [0, 9, 21], [3, 10, 18], [6, 11, 15], [1, 4, 7], [16, 19, 22], [8, 12, 17], [5, 13, 20], [2, 14, 23]];
  function newState() { return { b: new Array(24).fill(0), placed: [0, 0], on: [0, 0], turn: 1, phase: 'place', sel: -1, remove: 0 }; } // 1 = me(black), 2 = ai(white)
  function millsOf(b, p) { var out = []; for (var i = 0; i < MILLS.length; i++) { var m = MILLS[i]; if (b[m[0]] === p && b[m[1]] === p && b[m[2]] === p) out.push(m); } return out; }
  function inMill(b, p, idx) { for (var i = 0; i < MILLS.length; i++) { var m = MILLS[i]; if (m.indexOf(idx) >= 0 && b[m[0]] === p && b[m[1]] === p && b[m[2]] === p) return true; } return false; }
  function countOn(b, p) { var c = 0; for (var i = 0; i < 24; i++) if (b[i] === p) c++; return c; }
  function canRemove(b, me, idx) {
    var p = me === 1 ? 2 : 1;
    if (b[idx] !== p) return false;
    if (!inMill(b, p, idx)) return true;
    // can remove from mill only if all opponent pieces are in mills
    for (var i = 0; i < 24; i++) if (b[i] === p && !inMill(b, p, i)) return false;
    return true;
  }
  function hasMove(s, p) {
    if (s.phase === 'place') {
      if (s.placed[p - 1] < 9) { for (var i = 0; i < 24; i++) if (s.b[i] === 0) return true; }
      return false;
    }
    var flying = countOn(s.b, p) <= 3;
    for (var k = 0; k < 24; k++) {
      if (s.b[k] !== p) continue;
      if (flying) { for (var j = 0; j < 24; j++) if (s.b[j] === 0) return true; }
      else for (var a = 0; a < ADJ[k].length; a++) if (s.b[ADJ[k][a]] === 0) return true;
    }
    return false;
  }
  function evalBoard(s, p) {
    var opp = p === 1 ? 2 : 1;
    var sc = (countOn(s.b, p) - countOn(s.b, opp)) * 12;
    var mm = 0, om = 0;
    for (var i = 0; i < MILLS.length; i++) {
      var m = MILLS[i], c1 = 0, c2 = 0;
      for (var k = 0; k < 3; k++) { if (s.b[m[k]] === p) c1++; else if (s.b[m[k]] === opp) c2++; }
      if (c1 === 3) mm++; else if (c1 === 2 && c2 === 0) sc += 4;
      if (c2 === 3) om++; else if (c2 === 2 && c1 === 0) sc -= 4;
    }
    var mob = 0, omob = 0;
    for (var t = 0; t < 24; t++) {
      if (s.b[t] === p) for (var a = 0; a < ADJ[t].length; a++) if (s.b[ADJ[t][a]] === 0) mob++;
      if (s.b[t] === opp) for (var a2 = 0; a2 < ADJ[t].length; a2++) if (s.b[ADJ[t][a2]] === 0) omob++;
    }
    return sc + mm * 18 - om * 18 + (mob - omob) * 1.2;
  }
  function legalMoves(s, p) {
    var out = [];
    if (s.phase === 'place') {
      if (s.placed[p - 1] >= 9) return out;
      for (var i = 0; i < 24; i++) if (s.b[i] === 0) out.push({ from: -1, to: i });
      return out;
    }
    var flying = countOn(s.b, p) <= 3;
    for (var k = 0; k < 24; k++) {
      if (s.b[k] !== p) continue;
      if (flying) { for (var j = 0; j < 24; j++) if (s.b[j] === 0) out.push({ from: k, to: j }); }
      else for (var a = 0; a < ADJ[k].length; a++) if (s.b[ADJ[k][a]] === 0) out.push({ from: k, to: ADJ[k][a] });
    }
    return out;
  }
  function applyMove(s, p, mv) {
    var n = { b: s.b.slice(), placed: s.placed.slice(), on: s.on.slice(), turn: s.turn, phase: s.phase, sel: -1, remove: 0 };
    if (mv.from < 0) { n.b[mv.to] = p; n.placed[p - 1]++; n.on[p - 1]++; }
    else { n.b[mv.from] = 0; n.b[mv.to] = p; }
    var formed = inMill(n.b, p, mv.to);
    if (n.phase === 'place' && n.placed[0] === 9 && n.placed[1] === 9) { n.phase = 'move'; }
    return { st: n, formed: formed };
  }
  function aiBestRemove(s, p) {
    var opp = p === 1 ? 2 : 1, best = -1, bv = -1e9;
    for (var i = 0; i < 24; i++) {
      if (!canRemove(s.b, p, i)) continue;
      var t = { b: s.b.slice() }; t.b[i] = 0;
      var v = evalBoard({ b: t.b, placed: s.placed, on: s.on }, p);
      if (v > bv) { bv = v; best = i; }
    }
    return best;
  }
  /* 전체 수읽기 미니맥스(알파-베타) — 밀 형성·더블밀·제거를 포함, 상대 최선 응수까지 본다 */
  function searchBest(s, p, depth, alpha, beta) {
    var opp = p === 1 ? 2 : 1;
    var ms = legalMoves(s, p);
    if (!ms.length) return { score: s.phase === 'place' ? 0 : -100000 - depth };
    if (depth <= 0) return { score: evalBoard(s, p) };
    var scored = [];
    for (var i = 0; i < ms.length; i++) {
      var res = applyMove(s, p, ms[i]);
      var st2 = res.st, formed = res.formed;
      if (formed) {
        var rm = aiBestRemove(st2, p);
        if (rm >= 0) {
          st2 = { b: st2.b.slice(), placed: st2.placed.slice(), on: st2.on.slice(), turn: st2.turn, phase: st2.phase, sel: -1, remove: 0 };
          st2.b[rm] = 0;
        }
      }
      scored.push({ st: st2, formed: formed });
    }
    scored.sort(function (a, b) { return (b.formed ? 1 : 0) - (a.formed ? 1 : 0); });
    var best = -1e9;
    for (var k = 0; k < scored.length; k++) {
      var v = -searchBest(scored[k].st, opp, depth - 1, -beta, -alpha).score;
      if (v > best) best = v;
      if (best > alpha) alpha = best;
      if (alpha >= beta) break;
    }
    return { score: best };
  }
  function aiChoose(s, p, lv) {
    var moves = legalMoves(s, p);
    if (!moves.length) return null;
    if (lv >= 5) {
      var depth = lv <= 6 ? 2 : (lv <= 7 ? 2 : 3);   /* 골든 밸런스 */
      var opp = p === 1 ? 2 : 1;
      var bestMv = moves[0], bestVal = -1e9, alpha = -1e9, beta = 1e9;
      /* 1수순 평가로 정렬한 뒤 전체 수읽기 */
      var order = moves.map(function (mv) {
        var res = applyMove(s, p, mv), st2 = res.st;
        if (res.formed) { var rm = aiBestRemove(st2, p); if (rm >= 0) st2.b[rm] = 0; }
        return { mv: mv, st: st2, val: evalBoard(st2, p) };
      });
      order.sort(function (a, b) { return b.val - a.val; });
      for (var i = 0; i < order.length; i++) {
        var v = -searchBest(order[i].st, opp, depth - 1, -beta, -alpha).score;
        
        v += (Math.random() - 0.5) * 1.6;   /* 골든 밸런스: 변동폭 확대 */
        if (v > bestVal) { bestVal = v; bestMv = order[i].mv; }
        if (bestVal > alpha) alpha = bestVal;
      }
      return bestMv;
    }
    var scored = moves.map(function (mv) {
      var res = applyMove(s, p, mv), st2 = res.st, val;
      if (res.formed) {
        var rm = aiBestRemove(st2, p);
        if (rm >= 0) st2.b[rm] = 0;
        val = evalBoard(st2, p) + 12;
      } else val = evalBoard(st2, p);
      return { mv: mv, val: val };
    });
    scored.sort(function (a, b) { return b.val - a.val; });
    var noise = lv <= 2 ? 0.75 : (lv <= 4 ? 0.4 : 0.15);
    if (lv <= 2 && Math.random() < 0.45) return scored[Math.floor(Math.random() * scored.length)].mv;
    if (Math.random() < noise) return scored[Math.min(scored.length - 1, 1 + Math.floor(Math.random() * 2))].mv;
    return scored[0].mv;
  }
  KP.logic = KP.logic || {};
  KP.logic.morris9 = { STAGES: STAGES, POS: POS, ADJ: ADJ, MILLS: MILLS, newState: newState, millsOf: millsOf, inMill: inMill, canRemove: canRemove,
    hasMove: hasMove, legalMoves: legalMoves, applyMove: applyMove, evalBoard: evalBoard, aiChoose: aiChoose, aiBestRemove: aiBestRemove, countOn: countOn };

  KP.register('morris9', {
    titleKey: 'g_morris9', stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage], lv = cfg.lv;
      var S = newState();
      var over = false, busy = false;
      var hintMv = null, hintRm = -1;
      /* 무승부: 같은 국면 3회 반복 */
      var posCount = {};
      function posKey() { return S.b.join(',') + '|' + S.phase + '|' + S.turn + '|' + S.on[0] + ',' + S.on[1]; }
      posCount[posKey()] = 1;
      function notePos() { var k = posKey(); posCount[k] = (posCount[k] || 0) + 1; return posCount[k] >= 3; }
      function drawGame() {
        over = true; busy = false;
        status.textContent = KP.t('drawTitle');
        holder.appendChild(ctx.draw({ title: KP.t('drawTitle'), sub: KP.t('v6_draw') }));
        KP.logic.morris9.live = { win: false, draw: true };
      }
      var status = KP.h('div', { class: 'statusbar v6status', 'data-mr-status': '1' });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-mr-chip': '1' });
      var msg = KP.v6.msg();
      var grid = KP.h('div', { class: 'v6grid', 'data-mr-board': '1' });
      grid.style.cssText = 'grid-template-columns:repeat(7,1fr);width:min(94vw,400px);gap:2px;padding:5px';
      var cells = [];
      for (var i = 0; i < 49; i++) {
        var r = Math.floor(i / 7), c = i % 7, pi = -1;
        for (var k = 0; k < 24; k++) if (POS[k][0] === r && POS[k][1] === c) { pi = k; break; }
        var cell = KP.h('button', { class: 'v6cell' + (pi < 0 ? ' is-off' : ''), type: 'button', 'data-mr-pt': pi >= 0 ? String(pi) : '', 'aria-label': pi >= 0 ? (pi + 1) + '' : '' });
        if (pi < 0) { cell.disabled = true; cell.tabIndex = -1; cell.setAttribute('aria-hidden', 'true'); }
        if (pi >= 0) cell.addEventListener('click', (function (idx) { return function () { click(idx); }; })(pi));
        grid.appendChild(cell); cells.push(cell);
      }
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(chip); root.appendChild(msg); root.appendChild(grid);
      root.appendChild(KP.h('div', { class: 'v6row' }, [KP.v6.btn(KP.t('v6_hint'), 'btn--gold', { 'data-mr-hint': '1' }, function () { hintMove(); }), KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })]));
      root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });

      function hintMove() {
        if (over || busy) return;
        /* 가이드만 표시 — 추천 수를 대신 두거나 상대 말을 대신 지우지 않는다 */
        if (S.remove) {
          var rm = aiBestRemove(S, 1);
          if (rm >= 0) { hintRm = rm; KP.v6.sfx('gogo'); paint(); KP.v6.setMsg(msg, '💡 ' + KP.t('mr_formed')); }
          return;
        }
        var mv = aiChoose(S, 1, 8);
        if (!mv) { if (S.phase === 'move') finish(false); return; }
        hintMv = mv; KP.v6.sfx('gogo'); paint(); KP.v6.setMsg(msg, '💡 ' + KP.t('v6_hint'));
      }

      function phaseName() { return KP.t(S.phase === 'place' ? 'mr_phase1' : (KP.logic.morris9.countOn(S.b, 1) <= 3 || KP.logic.morris9.countOn(S.b, 2) <= 3 ? 'mr_phase3' : 'mr_phase2')); }
      function paint() {
        chip.textContent = KP.t('mr_chip', { me: S.on[0], ai: S.on[1], p: S.placed[0] });
        var ptxt = S.remove ? KP.t('mr_formed') : KP.t('mr_status', { phase: phaseName() });
        status.textContent = busy ? KP.t('v6_aiTurn') : ptxt;
        var actions = !busy && !over && !S.remove ? legalMoves(S, 1) : [];
        for (var i = 0; i < 49; i++) {
          var pi = -1; var rr = Math.floor(i / 7), cc = i % 7;
          for (var k = 0; k < 24; k++) if (POS[k][0] === rr && POS[k][1] === cc) { pi = k; break; }
          if (pi < 0) { cells[i].disabled = true; continue; }
          var v = S.b[pi];
          var isHint = (pi === hintRm) || (hintMv && (hintMv.to === pi || hintMv.from === pi));
          cells[i].textContent = v === 1 ? '⚫' : (v === 2 ? '⚪' : (isHint ? '★' : ''));
          var canSelect = actions.some(function (m) { return m.from === pi; });
          var canLand = S.remove ? !busy && !over && canRemove(S.b, 1, pi) :
            actions.some(function (m) { return m.from === S.sel && m.to === pi; });
          cells[i].disabled = !(canSelect || canLand || pi === S.sel);
          cells[i].className = 'v6cell' + (v === 1 ? ' is-dark' : '') + (S.sel === pi ? ' is-sel' : '') +
            (canLand ? (S.phase === 'place' && !S.remove ? ' is-move' : ' is-hit') : '') +
            (canSelect ? ' is-pickable' : '') + (isHint ? ' is-hint' : '');
        }
      }
      function finish(win, reason) {
        over = true;
        if (win) { status.textContent = KP.t('mr_win'); KP.v6.win(holder, ctx, { title: KP.t('mr_win'), subKey: 'mr_winSub', vars: { lv: 'AI ' + lv }, speak: KP.t('mr_win') }); }
        else { status.textContent = KP.t('v6_loseTitle'); KP.v6.lose(holder, ctx, { title: KP.t('v6_loseTitle'), subKey: 'mr_loseSub' }); }
        KP.logic.morris9.live = { win: !!win };
      }
      function checkEnd(next) {
        if (S.phase !== 'move') return false;
        if (KP.logic.morris9.countOn(S.b, 1) < 3) { finish(false); return true; }
        if (KP.logic.morris9.countOn(S.b, 2) < 3) { finish(true); return true; }
        if (!hasMove(S, next)) { finish(next === 2); return true; }
        return false;
      }
      function click(pi) {
        if (over || busy) return;
        hintMv = null; hintRm = -1;
        if (S.remove) {
          if (!canRemove(S.b, 1, pi)) { KP.v6.setMsg(msg, KP.t('v6_wrong'), true); return; }
          S.b[pi] = 0; S.on[1]--; S.remove = 0; KP.v6.sfx('piece');
          paint(); afterMeAction(); return;
        }
        if (S.b[pi] === 2) { KP.v6.setMsg(msg, KP.t('v6_wrong'), true); return; }
        if (S.phase === 'place') {
          if (S.b[pi] !== 0) return;
          var res = applyMove(S, 1, { from: -1, to: pi });
          S = res.st; KP.v6.sfx('piece');
          if (res.formed) { S.remove = 1; KP.v6.sfx('gogo'); paint(); return; }
          paint(); afterMeAction(); return;
        }
        // move phase
        if (S.sel < 0) {
          if (S.b[pi] !== 1) return;
          S.sel = pi; KP.v6.sfx('click'); paint();
          status.textContent = KP.t('mr_to'); return;
        }
        if (S.sel === pi) { S.sel = -1; paint(); return; }
        if (S.b[pi] !== 0) { if (S.b[pi] === 1) { S.sel = pi; paint(); } return; }
        var flying = KP.logic.morris9.countOn(S.b, 1) <= 3;
        var ok = flying || ADJ[S.sel].indexOf(pi) >= 0;
        if (!ok) { KP.v6.setMsg(msg, KP.t('mr_to'), true); return; }
        var from = S.sel; S.sel = -1;
        var res2 = applyMove(S, 1, { from: from, to: pi });
        S = res2.st; KP.v6.sfx('piece');
        if (res2.formed) { S.remove = 1; KP.v6.sfx('gogo'); paint(); return; }
        paint(); afterMeAction();
      }
      function afterMeAction() {
        if (S.remove) return;
        S.turn = 2;
        if (checkEnd(S.turn)) return;
        if (S.phase === 'move' && notePos()) { drawGame(); return; }
        busy = true; paint();
        setTimeout(aiTurn, 700);
      }
      function aiTurn() {
        if (over) return;
        var mv = aiChoose(S, 2, lv);
        if (!mv) { busy = false; finish(true); return; }
        var res = applyMove(S, 2, mv);
        S = res.st; KP.v6.sfx('piece');
        if (res.formed) {
          var rm = aiBestRemove(S, 2);
          if (rm >= 0) { S.b[rm] = 0; S.on[0]--; KP.v6.setMsg(msg, KP.t('mr_aiRemoved'), true); }
        }
        paint();
        S.turn = 1;
        if (checkEnd(S.turn)) return;
        if (S.phase === 'move' && notePos()) { drawGame(); return; }
        busy = false; paint();
      }
      paint();
    }
  });
})();


;/* hearts.t5.js */
/* GAMEOK v6(pack3) — 하트 카드 게임 (4인 트릭 · 3 AI · 달 쏘기 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  /* 2026-12-22 Wave 2 — 피아 방향성 콜아웃(나=아래 · 상대 AI=위) */
  function vc(who, key, extra, opts) { try { if (KP.voice && KP.voice.game) return KP.voice.game(who, key, extra, opts); } catch (e) {} return false; }
  var GOALS = [20, 20, 24, 24, 28, 28, 32, 32, 36, 36, 40, 40, 45, 45, 50, 55];
  var AI_LV = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8];
  var STAGES = [];
  for (var i = 0; i < 16; i++) STAGES.push({ goal: GOALS[i], lv: AI_LV[i] });
  var SUITS = ['♣', '♦', '♠', '♥'], RNAMES = ['', '', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
  function makeDeck(rnd) { var d = []; for (var s = 0; s < 4; s++) for (var r = 2; r <= 14; r++) d.push({ s: s, r: r }); return KP.shuffle(d, rnd); }
  function pts(c) { return c.s === 3 ? 1 : ((c.s === 2 && c.r === 12) ? 13 : 0); }
  function newState() { return { hands: [[], [], [], []], scores: [0, 0, 0, 0], trick: [], led: -1, leader: 0, turn: 0, heartsBroken: false, phase: 'pass', passed: [], roundPts: [0, 0, 0, 0], trickNo: 0, passDir: 1, played: [] }; }
  function sortHand(h) { var so = [0, 1, 2, 3]; return h.slice().sort(function (a, b) { var d = so.indexOf(a.s) - so.indexOf(b.s); return d ? d : a.r - b.r; }); }
  function legalCards(st, p) {
    var h = st.hands[p]; if (!h.length) return [];
    var firstTrick = !st.trickNo; /* 라운드 첫 트릭: 2♣ 리드 강제 + 하트·Q♠ 버리기 금지 */
    if (st.trick.length === 0) {
      if (firstTrick) {
        var two = h.filter(function (c) { return c.s === 0 && c.r === 2; });
        if (two.length) return two;
      }
      if (!st.heartsBroken) {
        var nonH = h.filter(function (c) { return c.s !== 3; });
        if (nonH.length) return nonH;
      }
      return h.slice();
    }
    var led = st.led, follow = h.filter(function (c) { return c.s === led; });
    if (follow.length) return follow;
    if (firstTrick) {
      /* 첫 트릭에서는 같은 무늬가 없어도 하트나 Q♠를 버릴 수 없다 */
      var safe = h.filter(function (c) { return c.s !== 3 && !(c.s === 2 && c.r === 12); });
      if (safe.length) return safe;
    }
    return h.slice();
  }
  function aiPlay(st, p, lv) {
    var legal = legalCards(st, p); if (!legal.length) return null;
    var trick = st.trick;
    function ptsOf(c) { return pts(c); }
    var trickPts = 0, qsInTrick = false, maxLed = -1;
    trick.forEach(function (t) { trickPts += ptsOf(t.c); if (t.c.s === 2 && t.c.r === 12) qsInTrick = true; if (t.c.s === st.led) maxLed = Math.max(maxLed, t.c.r); });
    /* 카드 카운팅 — 이미 나온 카드(st.played)와 내 손패로 남은 카드를 파악 */
    var seen = {};
    (st.played || []).forEach(function (c) { seen[c.s + ':' + c.r] = 1; });
    st.hands[p].forEach(function (c) { seen[c.s + ':' + c.r] = 1; });
    var led = st.led;
    function leftAbove(suit, rank) { var n = 0; for (var r = rank + 1; r <= 14; r++) if (!seen[suit + ':' + r]) n++; return n; }
    var qsLeft = !seen['2:12'];
    var unknown = Math.max(1, 52 - (st.played ? st.played.length : 0) - st.hands[p].length);
    var lastToPlay = (trick.length === 3);
    var pick = legal[0], bestVal = -1e9;
    for (var i = 0; i < legal.length; i++) {
      var c = legal[i], val;
      var isQS = (c.s === 2 && c.r === 12), isHeart = (c.s === 3);
      if (trick.length === 0) {
        /* 선(리드): 낮은 카드로 안전하게, 하트·Q스페이드·고위 카드는 꺼림 */
        val = -c.r * 1.0 - (isHeart ? 8 : 0) - (isQS ? 14 : 0);
        if (c.s === 2 && c.r >= 12) val -= 3; /* 스페이드 고위 카드 리드 자제(Q♠ 유도 위험) */
      } else {
        var following = (c.s === led);
        var wins = following && (c.r > maxLed);
        if (wins) {
          /* 이 트릭을 가져갈 위험 — 나보다 높은 같은 무늬 미확인 카드 수로 추정, 마지막 순서는 확정 */
          var take = trickPts + ptsOf(c);
          var risk;
          if (lastToPlay) risk = 1;
          else {
            var above = leftAbove(led, c.r);
            risk = Math.min(0.95, 0.12 + 0.88 * (above / unknown));
            if (trick.length === 2) risk = Math.max(risk, 0.3);
          }
          var danger = take > 0 ? take : (qsLeft ? 2.2 : 0.35);
          val = -danger * (0.75 + risk * 1.6) - c.r * 0.12;
          /* 달 쏘기: 내가 이미 벌점을 많이 모았으면 남은 하트를 쓸어담는 것도 가치 */
          if ((st.roundPts[p] || 0) >= 14) val += take * 0.8;
        } else if (following) {
          /* 같은 무늬로 따라가되 이기지 않을 때: 높은 카드를 털어내는 것이 좋다 */
          val = c.r * 0.3;
        } else {
          /* 무늬가 없을 때(버리기): Q♠·하트를 먼저 턴다 */
          val = -c.r * 0.1;
          if (isQS) val += qsLeft ? 30 : 6;
          else if (isHeart) val += 4 + c.r * 0.25;
          else val -= 2;
        }
      }
      if (lv <= 2) val += Math.random() * 14;
      else if (lv <= 4) val += Math.random() * 7;
      else if (lv <= 6) val += Math.random() * 3;
      else if (lv <= 7) val += Math.random() * 1.2;
      else val += Math.random() * 0.8;   
      /* 2026-12-23 — AI마다 라운드 성향(안전~적극?)을 살짝 달리해 매 판 수가 달라진다 */
      var mood = (st.aiMood || (st.aiMood = [Math.random(), Math.random(), Math.random(), Math.random()]));
      if (lv >= 5) val += (mood[p] - 0.5) * (2.2 / Math.max(1, lv - 3));
      if (val > bestVal) { bestVal = val; pick = c; }
    }
    return pick;
  }
  function removeCard(hand, card) { for (var i = 0; i < hand.length; i++) if (hand[i].s === card.s && hand[i].r === card.r) { hand.splice(i, 1); return true; } return false; }
  KP.logic = KP.logic || {};
  KP.logic.hearts = { STAGES: STAGES, makeDeck: makeDeck, pts: pts, newState: newState, legalCards: legalCards, aiPlay: aiPlay, removeCard: removeCard, sortHand: sortHand };

  KP.register('hearts', {
    titleKey: 'g_hearts', stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage], lv = cfg.lv, goal = cfg.goal;
      var rnd = KP.rng(69000 + ctx.stage * 173 + 37);
      var S = newState();
      var over = false, busy = false, roundNo = 0, dealAnim = true, dealSeq = 0, trickAnim = false;
      var status = KP.h('div', { class: 'statusbar v6status', 'data-ht-status': '1' });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-ht-chip': '1' });
      var msg = KP.v6.msg();
      var aiRow = KP.h('div', { class: 'v6row', 'data-ht-ai': '1' });
      var trickRow = KP.h('div', { class: 'v6hand', 'data-ht-trick': '1' });
      var meRow = KP.h('div', { class: 'v6hand', 'data-ht-me': '1' });
      var passBtn = KP.v6.btn(KP.t('ht_passBtn'), 'btn--primary', { 'data-ht-passbtn': '1' }, function () { doPass(); });
      var holder = KP.h('div');
      var wrap = KP.h('div', { class: 'v6wrap' }, [aiRow, trickRow, meRow, passBtn, msg]);
      var hintBtn = KP.v6.btn(KP.t('v6_hint'), 'btn--gold', { 'data-ht-hint': '1' }, function () {
        if (over || busy) return;
        if (S.phase === 'pass') {
          pickAiPass(0).forEach(function (c) {
            if (S.passed.length < 3 && !S.passed.some(function (a) { return a.s === c.s && a.r === c.r; })) S.passed.push(c);
          });
          if (S.passed.length === 3) doPass();
          return;
        }
        if (S.turn === 0 && S.phase === 'play' && S.trick.length < 4 && S.hands[0].length > 0) {
          var c = aiPlay(S, 0, 8);
          if (c) { KP.v6.sfx('gogo'); playCard(0, c); }
        }
      });
      root.appendChild(status); root.appendChild(chip); root.appendChild(wrap); root.appendChild(KP.h('div', { class: 'v6row' }, [hintBtn, KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })])); root.appendChild(holder);
      var pending = new Set();
      function later(fn, delay) {
        var wait = KP.pieceTime ? Math.max(delay, KP.pieceTime(delay)) : delay;
        var timer = setTimeout(function () { pending.delete(timer); fn(); }, wait);
        pending.add(timer);
      }
      ctx.onCleanup(function () { over = true; pending.forEach(function (t) { clearTimeout(t); }); pending.clear(); });

      var HT_SUIT_MAP = [3, 2, 0, 1]; /* ♣♦♠♥ → art(♠♥♦♣) */
      function cardEl(c, opts) {
        opts = opts || {};
        var red = c.s === 1 || c.s === 3;
        var el = KP.h('button', { class: 'v6card v6card--art' + (red ? ' v6card--red' : '') + (opts.sel ? ' is-sel' : ''), type: 'button', 'data-ht-card': c.s + ':' + c.r, 'data-ht-ix': opts.ix != null ? String(opts.ix) : '', 'aria-label': RNAMES[c.r] + SUITS[c.s] });
        if (KP.art && KP.art.playingCard) el.innerHTML = KP.art.playingCard(c.r === 14 ? 0 : c.r - 1, HT_SUIT_MAP[c.s]);
        else el.innerHTML = '<b>' + RNAMES[c.r] + '</b><small>' + SUITS[c.s] + '</small>';
        if (opts.onClick) el.addEventListener('click', opts.onClick);
        if (opts.disabled) el.disabled = true;
        return el;
      }
      function paint() {
        hintBtn.disabled = over || busy || (S.phase !== 'pass' && (S.turn !== 0 || !S.hands[0].length));
        chip.textContent = KP.t('ht_chip', { h: S.roundPts[0], s: S.scores[0], a: Math.max(S.scores[1], S.scores[2], S.scores[3]) });
        aiRow.innerHTML = '';
        for (var p = 1; p <= 3; p++) aiRow.appendChild(KP.h('div', { class: 'v6chip', text: 'P' + (p + 1) + ' · ' + S.scores[p] + ' · 🂠' + S.hands[p].length }));
        trickRow.innerHTML = '';
        S.trick.forEach(function (t, ti) { var el = cardEl(t.c, { disabled: true }); if (trickAnim && ti === S.trick.length - 1) el.classList.add('is-deal'); el.appendChild(KP.h('small', { text: 'P' + (t.p + 1), style: 'display:block;font-size:9px' })); trickRow.appendChild(el); });
        trickAnim = false;
        meRow.innerHTML = ''; dealSeq = 0;
        var legal = (S.phase === 'play' && S.turn === 0 && !busy) ? legalCards(S, 0) : [];
        var hand = sortHand(S.hands[0]);
        hand.forEach(function (c, ix) {
          var isSel = S.phase === 'pass' && S.passed.some(function (x) { return x.s === c.s && x.r === c.r; });
          var canClick = (S.phase === 'pass' && !busy && (isSel || S.passed.length < 3)) || (S.phase === 'play' && S.turn === 0 && !busy && legal.some(function (x) { return x.s === c.s && x.r === c.r; }));
          var el = cardEl(c, { ix: ix, sel: isSel, disabled: !canClick, onClick: function () { clickCard(c); } });
          /* 2026-12-23 — 골드 힌트: 지금 낼 수 있는 (합법) 손패를 따뜻한 골드 테두리로 강조 */
          if (canClick && S.phase === 'play') {
            el.classList.add('kp-gold-legal');
            if (legal.length === hand.length) el.classList.add('kp-gold-legal--dim');
          }
          if (S.phase === 'pass') el.setAttribute('aria-pressed', String(isSel));
          if (dealAnim) { el.classList.add('is-deal'); el.style.setProperty('--d', (dealSeq++ * 32) + 'ms'); }
          meRow.appendChild(el);
        });
        if (S.phase === 'pass') {
          status.textContent = KP.t('ht_pass');
          passBtn.style.display = ''; passBtn.style.visibility = ''; passBtn.disabled = S.passed.length !== 3 || busy;
          passBtn.textContent = KP.t('ht_passBtn') + ' (' + S.passed.length + '/3)';
        } else {
          /* 2026-12-22 Wave 2 — 패스 단계가 끝나도 버튼 자리를 비워 테이블 높이 고정(Δh 0) */
          passBtn.style.display = ''; passBtn.style.visibility = 'hidden'; passBtn.disabled = true;
          status.textContent = busy ? KP.t('v6_aiTurn') : (S.turn === 0 ? KP.t('ht_status') : KP.t('v6_aiTurn'));
        }
        if (dealAnim && KP.v6 && KP.v6.sfx) KP.v6.sfx('card');
        dealAnim = false;
      }
      function newRound() {
        if (over) return;
        roundNo++;
        var deck = makeDeck(KP.rng(69000 + ctx.stage * 173 + roundNo * 41 + 5));
        for (var p = 0; p < 4; p++) S.hands[p] = sortHand(deck.slice(p * 13, p * 13 + 13));
        S.trick = []; S.led = -1; S.heartsBroken = false; S.roundPts = [0, 0, 0, 0]; S.phase = 'pass'; S.passed = []; dealAnim = true;
        S.trickNo = 0; S.played = [];
        /* 패스 방향 회전: 좌(+1) → 우(-1) → 마주보기(+2) → 패스 없음(0) */
        S.passDir = [1, -1, 2, 0][(roundNo - 1) % 4];
        S.leader = rnd() < 0.25 ? 0 : 1 + Math.floor(rnd() * 3);
        S.turn = S.leader; busy = false;
        KP.v6.setMsg(msg, '');
        if (S.passDir === 0) { beginPlay(); return; }
        paint();
      }
      function clickCard(c) {
        if (over || busy) return;
        if (S.phase === 'pass') {
          var at = -1;
          S.passed.forEach(function (x, i) { if (x.s === c.s && x.r === c.r) at = i; });
          if (at >= 0) S.passed.splice(at, 1);
          else if (S.passed.length < 3) S.passed.push(c);
          KP.v6.sfx('card'); paint(); return;
        }
        if (S.phase === 'play' && S.turn === 0) {
          var legal = legalCards(S, 0);
          if (!legal.some(function (x) { return x.s === c.s && x.r === c.r; })) {
            KP.v6.setMsg(msg, S.trick.length === 0 && !S.heartsBroken ? KP.t('ht_cantLead') : KP.t('ht_follow'), true); return;
          }
          playCard(0, c); return;
        }
      }
      function beginPlay() {
        S.passed = []; S.phase = 'play'; KP.v6.sfx('card');
        /* 리드: 2♣ 소지자가 먼저 */
        var starter = 0;
        for (var z = 0; z < 4; z++) if (S.hands[z].some(function (c) { return c.s === 0 && c.r === 2; })) starter = z;
        S.leader = starter; S.turn = starter; busy = false; paint();
        if (S.turn !== 0) { busy = true; paint(); later(aiStep, 620); }
      }
      function doPass() {
        if (S.passed.length !== 3 || busy) return;
        var dir = S.passDir == null ? 1 : S.passDir;
        if (dir === 0) { beginPlay(); return; }
        var passing = S.hands.map(function (h) { return h.slice(); });
        for (var p = 0; p < 4; p++) {
          var give = p === 0 ? S.passed.slice() : pickAiPass(p);
          give.forEach(function (c) { removeCard(passing[p], c); passing[(p + dir + 4) % 4].push(c); });
        }
        for (var q = 0; q < 4; q++) S.hands[q] = sortHand(passing[q]);
        beginPlay();
      }
      function pickAiPass(p) {
        var h = S.hands[p].slice().sort(function (a, b) { return (b.r + (b.s === 3 ? 30 : 0) + ((b.s === 2 && b.r === 12) ? 60 : 0)) - (a.r + (a.s === 3 ? 30 : 0) + ((a.s === 2 && a.r === 12) ? 60 : 0)); });
        return h.slice(0, 3);
      }
      function playCard(p, c) {
        if (over || S.trick.length >= 4) return;
        removeCard(S.hands[p], c); S.trick.push({ p: p, c: c }); trickAnim = true;
        if (!S.played) S.played = []; S.played.push(c);
        if (S.trick.length === 1) S.led = c.s;
        if (c.s === 3) S.heartsBroken = true;
        KP.v6.sfx('card');
        paint();
        if (S.trick.length === 4) { busy = true; paint(); later(resolveTrick, 680); return; }
        S.turn = (p + 1) % 4;
        if (S.turn !== 0) { busy = true; paint(); later(aiStep, 600); }
        else { busy = false; paint(); }
      }
      function aiStep() {
        if (over) return;
        if (S.turn === 0) { busy = false; paint(); return; }
        var c = aiPlay(S, S.turn, lv);
        if (!c) { S.turn = (S.turn + 1) % 4; later(aiStep, 650); return; }
        playCard(S.turn, c);
      }
      function resolveTrick() {
        var win = 0, best = -1;
        S.trick.forEach(function (t) { if (t.c.s === S.led && t.c.r > best) { best = t.c.r; win = t.p; } });
        var gained = 0; S.trick.forEach(function (t) { gained += pts(t.c); });
        S.roundPts[win] += gained;
        if (S.trick.some(function (t) { return pts(t.c) > 0; })) KP.v6.setMsg(msg, 'P' + (win + 1) + ' +' + gained);
        if (gained > 0) vc(win === 0 ? 'me' : 'opp', 'trick', '', { ms: 1350, sub: '+' + gained + ' ♥ · P' + (win + 1) });
        S.trick = []; S.led = -1; S.leader = win; S.turn = win; S.trickNo = (S.trickNo || 0) + 1;
        paint();
        if (S.hands[0].length === 0 && S.hands[1].length === 0) { later(endRound, 650); return; }
        if (S.turn !== 0) { busy = true; paint(); later(aiStep, 600); }
        else { busy = false; paint(); }
      }
      function endRound() {
        // shoot the moon
        var shooter = -1;
        for (var p = 0; p < 4; p++) if (S.roundPts[p] === 26) shooter = p;
        if (shooter >= 0) {
          for (var q = 0; q < 4; q++) S.scores[q] += (q === shooter ? 0 : 26);
          if (shooter === 0) KP.v6.setMsg(msg, KP.t('ht_moon'));
          vc(shooter === 0 ? 'me' : 'opp', 'moon', '', { ms: 1400, text: KP.t('ht_moon') });
        } else {
          for (var k = 0; k < 4; k++) S.scores[k] += S.roundPts[k];
        }
        paint();
        var maxScore = Math.max.apply(null, S.scores);
        if (maxScore >= goal) { finish(); return; }
        later(newRound, 320);
      }
      function finish() {
        over = true; hintBtn.disabled = true;
        var mine = S.scores[0];
        var others = S.scores.slice(1);
        /* 최저점이 승리 — 최고점(꼴찌)만 탈락. 최저점 동점은 공동 승리, 전원 동점은 패 처리 */
        var minS = Math.min.apply(null, S.scores), maxS = Math.max.apply(null, S.scores);
        var win = (minS < maxS) && (mine === minS);
        if (win) {
          status.textContent = KP.t('ht_win');
          KP.v6.win(holder, ctx, { title: KP.t('ht_win'), subKey: 'ht_winSub', vars: { me: mine, ai: Math.min.apply(null, others) }, speak: KP.t('ht_win') });
          vc('me', 'win', '', { ms: 1500, sub: KP.t('ht_winSub', {me:mine,ai:Math.min.apply(null, others)}) });
        } else {
          status.textContent = KP.t('v6_loseTitle');
          KP.v6.lose(holder, ctx, { title: KP.t('v6_loseTitle'), subKey: 'ht_loseSub', vars: { me: mine, ai: Math.min.apply(null, others) } });
          vc('opp', 'lose', '', { ms: 1500, sub: KP.t('ht_loseSub', {me:mine,ai:Math.min.apply(null, others)}) });
        }
        KP.logic.hearts.live = { scores: S.scores.slice(), win: win };
      }
      newRound();
    }
  });
})();


;/* chinesecheckers.t5.js */
/* GAMEOK v6(pack3) — 차이니즈체커 (육각 별판 121칸 · 점프 이동 · AI · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var AI_LV = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8];
  var STAGES = [];
  for (var i = 0; i < 16; i++) STAGES.push({ lv: AI_LV[i] });
  var DIRS = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]]; /* 60° 간격 순서 */
  function key(q, r) { return q + ',' + r; }
  function buildBoard() {
    /* 육각별 121칸: 중심 육각(반지름 4, 61칸) + 각 변에 붙은 6개 삼각 캠프(각 10칸) — 큐브 좌표로 정확히 생성 */
    var cells = [], index = {};
    function addCube(x, y) { var q = x, r = y, k = key(q, r); if (index[k] == null) { index[k] = cells.length; cells.push({ q: q, r: r }); } }
    for (var x = -4; x <= 4; x++) for (var y = -4; y <= 4; y++) { var z = -x - y; if (Math.abs(z) <= 4) addCube(x, y); }
    var corners = [];
    for (var a = 0; a < 3; a++) for (var sg = -1; sg <= 1; sg += 2) {
      var camp = [];
      for (var u = 1; u <= 4; u++) for (var v = 1; v <= 4; v++) {
        var kk = u + v; if (kk < 5 || kk > 8) continue;
        var co = [0, 0, 0]; co[a] = sg * kk;
        var others = [0, 1, 2].filter(function (w) { return w !== a; });
        co[others[0]] = -sg * u; co[others[1]] = -sg * v;
        addCube(co[0], co[1]); camp.push(key(co[0], co[1]));
      }
      corners.push(camp);
    }
    corners = corners.map(function (c) { return c.map(function (k) { return index[k]; }); });
    return { cells: cells, index: index, corners: corners };
  }
  var B = buildBoard();
  var NB = B.cells.map(function (c) { return DIRS.map(function (d) { var k = key(c.q + d[0], c.r + d[1]); return B.index[k] != null ? B.index[k] : -1; }); });
  function hexDist(a, b) { var dq = a.q - b.q, dr = a.r - b.r; return (Math.abs(dq) + Math.abs(dr) + Math.abs(dq + dr)) / 2; }
  function newState() {
    var b = new Array(B.cells.length).fill(0); // 1 me (bottom camp = corners[4]??), 2 ai
    // bottom camp: pick corner with max r
    var camps = B.corners.map(function (c, i) { var sr = 0; c.forEach(function (x) { sr += B.cells[x].r; }); return { i: i, sr: sr }; });
    camps.sort(function (a, b) { return b.sr - a.sr; });
    var myCamp = B.corners[camps[0].i], aiCamp = B.corners[camps[camps.length - 1].i];
    myCamp.forEach(function (x) { b[x] = 1; }); aiCamp.forEach(function (x) { b[x] = 2; });
    return { b: b, myCamp: myCamp, aiCamp: aiCamp, turn: 1 };
  }
  function reachable(b, from) {
    var seen = {}; var out = [];
    // jumps BFS
    var q = [from]; seen[from] = 2;
    while (q.length) {
      var cur = q.shift();
      for (var d = 0; d < 6; d++) {
        var mid = NB[cur][d]; if (mid < 0) continue;
        var land = NB[mid][d]; if (land < 0) continue; /* 점프는 같은 직선 방향으로 착지 */
        if (b[mid] !== 0 && b[land] === 0 && !seen[land]) { seen[land] = 1; out.push(land); q.push(land); }
      }
    }
    // single steps
    for (var s = 0; s < 6; s++) { var n = NB[from][s]; if (n >= 0 && b[n] === 0 && !seen[n]) { seen[n] = 1; out.push(n); } }
    return out;
  }
  function evalFor(st, side) {
    /* side 관점: 내 말이 골인 캠프에 가까울수록 +, 상대 말이 멀수록 +(방해) */
    var bb = st.b, goalMe = side === 2 ? st.myCamp : st.aiCamp, goalOpp = side === 2 ? st.aiCamp : st.myCamp;
    var ds = 0, doo = 0, i, k;
    for (i = 0; i < bb.length; i++) {
      if (bb[i] === side) {
        var bd = 99;
        for (k = 0; k < goalMe.length; k++) { var d = hexDist(B.cells[i], B.cells[goalMe[k]]); if (d < bd) bd = d; }
        ds += bd;
      } else if (bb[i] === 3 - side) {
        var bd2 = 99;
        for (k = 0; k < goalOpp.length; k++) { var d2 = hexDist(B.cells[i], B.cells[goalOpp[k]]); if (d2 < bd2) bd2 = d2; }
        doo += bd2;
      }
    }
    return doo * 0.8 - ds;
  }
  function orderedMoves(st, side, limit) {
    var b = st.b, out = [];
    for (var i = 0; i < b.length; i++) {
      if (b[i] !== side) continue;
      var rs = reachable(b, i);
      for (var k = 0; k < rs.length; k++) {
        var mv = { from: i, to: rs[k] };
        b[i] = 0; b[mv.to] = side; mv.s = evalFor(st, side); b[mv.to] = 0; b[i] = side;
        out.push(mv);
      }
    }
    out.sort(function (a, c) { return c.s - a.s; });
    if (limit && out.length > limit) out.length = limit;
    return out;
  }
  function searchCC(st, side, depth, alpha, beta, side0) {
    var ms = orderedMoves(st, side, depth >= 2 ? 12 : 0);
    if (!ms.length || depth <= 0) return evalFor(st, side0);
    var maximizing = (side === side0);
    var best = maximizing ? -1e9 : 1e9;
    for (var i = 0; i < ms.length; i++) {
      var mv = ms[i], b = st.b;
      var oldFrom = b[mv.from];
      b[mv.from] = 0; b[mv.to] = side;
      var v = searchCC(st, 3 - side, depth - 1, alpha, beta, side0);
      b[mv.from] = oldFrom; b[mv.to] = 0;
      if (maximizing) { if (v > best) best = v; if (best > alpha) alpha = best; }
      else { if (v < best) best = v; if (best < beta) beta = best; }
      if (alpha >= beta) break;
    }
    return best;
  }
  function aiMove(st, lv, rnd, side) {
    side = side || 2;
    var rndf = rnd || function () { return 0.5; };
    /* 2~3수 미니맥스(차단·점프 체인 포함) + 시드 rnd 노이즈(고난도는 0) */
    var depth = lv <= 2 ? 1 : (lv <= 5 ? 1 : 2);   /* 골든 밸런스: 초고수 3수→2수 */
    var cands = orderedMoves(st, side, depth >= 3 ? 14 : 0);
    if (!cands.length) return null;
    var best = null, bestVal = -1e9, b = st.b;
    for (var ci = 0; ci < cands.length; ci++) {
      var m = cands[ci];
      b[m.from] = 0; b[m.to] = side;
      var v = (depth <= 1) ? evalFor(st, side) : searchCC(st, 3 - side, depth - 1, -1e9, 1e9, side);
      b[m.to] = 0; b[m.from] = side;
      var noise = lv <= 2 ? rndf() * 3 : (lv <= 4 ? rndf() * 1.2 : (lv <= 6 ? rndf() * 0.5 : rndf() * 0.5));
      v += noise;
      if (v > bestVal) { bestVal = v; best = m; }
    }
    return best;
  }
  function inCamp(st, side) { /* side의 말이 반대편 골인 캠프를 모두 채웠는지 */
    var camp = side === 'me' ? st.aiCamp : st.myCamp, p = side === 'me' ? 1 : 2;
    for (var i = 0; i < camp.length; i++) if (st.b[camp[i]] !== p) return false;
    return true;
  }
  KP.logic = KP.logic || {};
  KP.logic.chinesecheckers = { STAGES: STAGES, B: B, NB: NB, DIRS: DIRS, newState: newState, reachable: reachable, aiMove: aiMove, hexDist: hexDist, inCamp: inCamp, evalFor: evalFor };

  KP.register('chinesecheckers', {
    titleKey: 'g_chinesecheckers', stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage], lv = cfg.lv;
      var rnd = KP.rng(68000 + ctx.stage * 167 + 31);
      var S = newState();
      var over = false, busy = false, sel = -1, moves = 0, hintTo = -1;
      var status = KP.h('div', { class: 'statusbar v6status', 'data-cc-status': '1' });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-cc-chip': '1' });
      var msg = KP.v6.msg();
      var W = 340;
      var xs = B.cells.map(function (c) { return c.q + c.r * 0.5; }), ys = B.cells.map(function (c) { return c.r * 0.866; });
      var minx = Math.min.apply(null, xs), maxx = Math.max.apply(null, xs), miny = Math.min.apply(null, ys), maxy = Math.max.apply(null, ys);
      var size = Math.min((W - 8) / (maxx - minx + 1.15), 380 / (maxy - miny + 1.35));
      var board = KP.h('div', { class: 'v6board', 'data-cc-board': '1' });
      board.style.cssText = 'position:relative;width:' + Math.round(W) + 'px;height:' + Math.round(340) + 'px;margin:0 auto;max-width:96vw';
      var cells = [];
      B.cells.forEach(function (c, i) {
        var x = (c.q + c.r * 0.5 - minx + 0.1) * size, y = (c.r * 0.866 - miny + 0.1) * size;
        var b = KP.h('button', { class: 'v6cell', type: 'button', 'data-cc-cell': String(i) });
        b.style.cssText = 'position:absolute;left:' + x.toFixed(1) + 'px;top:' + y.toFixed(1) + 'px;width:' + (size * 0.94).toFixed(1) + 'px;height:' + (size * 0.94).toFixed(1) + 'px;aspect-ratio:auto;border-radius:50%;font-size:' + (size * 0.5).toFixed(0) + 'px';
        b.addEventListener('click', (function (ix) { return function () { click(ix); }; })(i));
        board.appendChild(b); cells.push(b);
      });
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(chip); root.appendChild(msg); root.appendChild(board);
      root.appendChild(KP.h('div', { class: 'v6row' }, [KP.v6.btn(KP.t('v6_hint'), 'btn--gold', { 'data-cc-hint': '1' }, function () {
        if (over || busy) return;
        /* 가이드만 표시 — 추천 이동(출발→도착)을 강조하고 이동은 사용자가 한다 */
        var mv = aiMove(S, 8, rnd, 1);
        if (mv) { hintTo = mv.to; sel = mv.from; KP.v6.sfx('gogo'); paint(); KP.v6.setMsg(msg, '💡 ' + KP.t('v6_hint')); }
      }), KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })]));
      root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });

      function paint() {
        var home = 0;
        for (var k = 0; k < S.aiCamp.length; k++) if (S.b[S.aiCamp[k]] === 1) home++;
        chip.textContent = KP.t('cc_chip', { m: moves, h: home, t: S.aiCamp.length });
        status.textContent = busy ? KP.t('v6_aiTurn') : KP.t('cc_status');
        var hi = {};
        if (sel >= 0) reachable(S.b, sel).forEach(function (x) { hi[x] = 1; });
        for (var i = 0; i < S.b.length; i++) {
          var v = S.b[i];
          cells[i].textContent = v === 1 ? '●' : (v === 2 ? '○' : '');
          cells[i].className = 'v6cell' + (v === 1 ? ' is-done' : (v === 2 ? ' is-dark' : '')) + (i === sel ? ' is-sel' : '') + (hi[i] ? ' is-hit' : '') + (i === hintTo ? ' is-hint' : '');
        }
      }
      function click(i) {
        if (over || busy) return;
        hintTo = -1;
        if (sel >= 0 && i !== sel && S.b[i] === 0 && reachable(S.b, sel).indexOf(i) >= 0) {
          S.b[sel] = 0; S.b[i] = 1; sel = -1; moves++; KP.v6.sfx('piece'); paint();
          if (inCamp(S, 'me')) { finish(true); return; }
          busy = true; paint(); setTimeout(aiFn, 680); return;
        }
        if (S.b[i] === 1) { sel = (sel === i ? -1 : i); KP.v6.sfx('click'); paint(); return; }
        sel = -1; paint();
      }
      function aiFn() {
        if (over) return;
        var mv = aiMove(S, lv, rnd);
        if (mv) { S.b[mv.from] = 0; S.b[mv.to] = 2; KP.v6.sfx('piece'); }
        paint();
        if (inCamp(S, 'ai')) { finish(false); return; }
        busy = false; paint();
      }
      function finish(win) {
        over = true;
        if (win) { status.textContent = KP.t('cc_win'); KP.v6.win(holder, ctx, { title: KP.t('cc_win'), subKey: 'cc_winSub', vars: { lv: 'AI ' + lv }, speak: KP.t('cc_win') }); }
        else { status.textContent = KP.t('v6_loseTitle'); KP.v6.lose(holder, ctx, { title: KP.t('v6_loseTitle'), subKey: 'cc_loseSub' }); }
        KP.logic.chinesecheckers.live = { win: !!win, moves: moves };
      }
      paint();
    }
  });
})();


;/* reversix.t5.js */
/* GAMEOK v6(pack3) — 리버시X (6×6 변형 오델로 · AI · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  /* 2026-12-22 Wave 2 — 피아 방향성 콜아웃(나=아래 · 상대/AI=위) */
  function vc(who, key, extra, opts) { try { if (KP.voice && KP.voice.game) return KP.voice.game(who, key, extra, opts); } catch (e) {} return false; }
  var AI_LV = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8];
  var STAGES = [];
  for (var i = 0; i < 16; i++) STAGES.push({ n: 6, lv: AI_LV[i] });
  var N = 6;
  var D = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
  function newBoard() { var b = new Array(N * N).fill(0); b[2 * N + 2] = 1; b[2 * N + 3] = 2; b[3 * N + 2] = 2; b[3 * N + 3] = 1; return b; }
  function flips(b, p, idx) {
    var r = Math.floor(idx / N), c = idx % N; if (b[idx] !== 0) return [];
    var out = [];
    for (var d = 0; d < 8; d++) {
      var rr = r + D[d][0], cc = c + D[d][1], line = [];
      while (rr >= 0 && cc >= 0 && rr < N && cc < N && b[rr * N + cc] === 3 - p) { line.push(rr * N + cc); rr += D[d][0]; cc += D[d][1]; }
      if (line.length && rr >= 0 && cc >= 0 && rr < N && cc < N && b[rr * N + cc] === p) out = out.concat(line);
    }
    return out;
  }
  function legal(b, p) { var out = []; for (var i = 0; i < N * N; i++) if (flips(b, p, i).length) out.push(i); return out; }
  function apply(b, p, idx) { var n = b.slice(); var f = flips(n, p, idx); n[idx] = p; f.forEach(function (x) { n[x] = p; }); return n; }
  function score(b, p) { var c = 0; for (var i = 0; i < b.length; i++) if (b[i] === p) c++; return c; }
  var W = []; for (var i = 0; i < N * N; i++) { var r = Math.floor(i / N), c = i % N; W.push((r === 0 || r === N - 1) && (c === 0 || c === N - 1) ? 8 : ((r === 0 || r === N - 1 || c === 0 || c === N - 1) ? 3 : 1)); }
  function minimax(b, p, depth, alpha, beta) {
    var ms = legal(b, p);
    if (!ms.length) {
      if (!legal(b, 3 - p).length) return score(b, p) - score(b, 3 - p);
      return -minimax(b, 3 - p, depth, -beta, -alpha);
    }
    if (depth <= 0) {
      var s = 0; for (var i = 0; i < b.length; i++) s += (b[i] === p ? 1 : (b[i] === 3 - p ? -1 : 0)) * W[i];
      return s;
    }
    var best = -1e9;
    ms.sort(function (a, c) { return W[c] - W[a]; });
    for (var k = 0; k < ms.length; k++) {
      var nb = apply(b, p, ms[k]);
      var v = -minimax(nb, 3 - p, depth - 1, -beta, -alpha);
      if (v > best) best = v;
      if (best > alpha) alpha = best;
      if (beta <= alpha) break;
    }
    return best;
  }
  function aiPick(b, p, lv) {
    var ms = legal(b, p); if (!ms.length) return -1;
    var depth = lv <= 1 ? 0 : (lv <= 3 ? 1 : (lv <= 5 ? 2 : 3));   /* 골든 밸런스: 초고수도 3수(기존 5수) */
    var best = ms[0], bv = -1e9;
    var order = ms.slice(); if (lv <= 3) order.sort(function () { return Math.random() - 0.5; });
    for (var k = 0; k < order.length; k++) {
      var nb = apply(b, p, order[k]);
      var v = -minimax(nb, 3 - p, depth, -1e9, 1e9) + (lv <= 2 ? Math.random() * 4 : (lv <= 5 ? Math.random() * 1.5 : Math.random() * 0.8));
      if (v > bv) { bv = v; best = order[k]; }
    }
    return best;
  }
  KP.logic = KP.logic || {};
  KP.logic.reversix = { STAGES: STAGES, N: N, newBoard: newBoard, flips: flips, legal: legal, apply: apply, aiPick: aiPick, score: score };

  KP.register('reversix', {
    titleKey: 'g_reversix', stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage], lv = cfg.lv;
      var b = newBoard();
      var over = false, busy = false, passShown = false, hintCell = -1;
      var status = KP.h('div', { class: 'statusbar v6status', 'data-rx-status': '1', text: KP.t('rx_turn') });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-rx-chip': '1' });
      var msg = KP.v6.msg();
      var grid = KP.h('div', { class: 'v6grid', 'data-rx-board': '1' });
      grid.style.cssText = 'grid-template-columns:repeat(6,1fr);width:min(92vw,360px)';
      var cells = [];
      for (var i = 0; i < N * N; i++) {
        (function (idx) {
          var cell = KP.h('button', { class: 'v6cell', type: 'button', 'data-rx-cell': String(idx), 'aria-label': (Math.floor(idx / N) + 1) + ',' + (idx % N + 1) });
          cell.addEventListener('click', function () { click(idx); });
          grid.appendChild(cell); cells.push(cell);
        })(i);
      }
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(chip); root.appendChild(msg); root.appendChild(grid);
      root.appendChild(KP.h('div', { class: 'v6row' }, [KP.v6.btn(KP.t('v6_hint'), 'btn--gold', { 'data-rx-hint': '1' }, function () {
        if (over || busy || passShown) return;
        /* 가이드만 표시 — 추천 수를 미리 두지 않고 칸만 반짝 강조한다 */
        var pick = aiPick(b, 1, 8);
        if (pick >= 0) { hintCell = pick; KP.v6.sfx('gogo'); paint(); }
      }), KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })]));
      root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });

      function paint() {
        chip.textContent = KP.t('rx_chip', { b: score(b, 1), w: score(b, 2) });
        var legalMe = legal(b, 1);
        for (var i = 0; i < N * N; i++) {
          var v = b[i];
          var isHint = (i === hintCell && v === 0 && legalMe.indexOf(i) >= 0);
          cells[i].textContent = v === 1 ? '⚫' : (v === 2 ? '⚪' : (isHint ? '★' : (legalMe.indexOf(i) >= 0 && !busy && !over && !passShown ? '·' : '')));
          cells[i].className = 'v6cell' + (v === 1 ? ' is-dark' : (v === 2 ? ' is-done' : '')) + (legalMe.indexOf(i) >= 0 && !busy && !over && !passShown && v === 0 ? ' is-hit' : '') + (isHint && !busy && !over && !passShown ? ' is-hint' : '');
        }
      }
      function click(idx) {
        if (over || busy || passShown) return;
        var nf = flips(b, 1, idx).length;
        if (b[idx] !== 0 || !nf) { KP.v6.sfx('click'); return; }
        hintCell = -1;
        b = apply(b, 1, idx); KP.v6.sfx('stone'); paint();
        vc('me', 'flip', nf > 1 ? ' ×' + nf : '', { ms: 1200 });
        if (legal(b, 2).length) { busy = true; status.textContent = KP.t('rx_aiTurn'); setTimeout(aiFn, 680); }
        else if (legal(b, 1).length) { KP.v6.setMsg(msg, KP.t('oth_pass') || ''); vc('opp', 'pass', '', { ms: 1200 }); paint(); }
        else finish();
      }
      function aiFn() {
        if (over) return;
        var pick = aiPick(b, 2, lv);
        var nf2 = pick >= 0 ? flips(b, 2, pick).length : 0;
        if (pick >= 0) { b = apply(b, 2, pick); KP.v6.sfx('stone'); }
        paint();
        if (nf2 > 0) vc('opp', 'flip', nf2 > 1 ? ' ×' + nf2 : '', { ms: 1200 });
        busy = false;
        stepTurn();
      }
      /* 플레이어가 둘 수 없으면 패스 공지 후 AI가 둘 수 있는 만큼 연속으로 둔다(패스 1회로 끝내지 않는다) */
      function stepTurn() {
        if (over) return;
        if (legal(b, 1).length) { status.textContent = KP.t('rx_turn'); paint(); return; }
        if (legal(b, 2).length) {
          passShown = true; status.textContent = KP.t('rx_aiTurn'); vc('me', 'pass', '', { ms: 1200 }); paint();
          setTimeout(function () {
            if (over) return;
            var p2 = aiPick(b, 2, lv);
            var nfP = p2 >= 0 ? flips(b, 2, p2).length : 0;
            if (p2 >= 0) b = apply(b, 2, p2);
            passShown = false; paint();
            if (nfP > 0) vc('opp', 'flip', nfP > 1 ? ' ×' + nfP : '', { ms: 1200 });
            stepTurn();
          }, 700);
          return;
        }
        finish();
      }
      function finish() {
        over = true;
        var sb = score(b, 1), sw = score(b, 2);
        if (sb > sw) {
          status.textContent = KP.t('rx_win');
          KP.v6.win(holder, ctx, { title: KP.t('rx_win'), subKey: 'rx_winSub', vars: { b: sb, w: sw }, speak: KP.t('rx_win') });
          vc('me', 'win', '', { ms: 1500, sub: KP.t('rx_chip', { b: sb, w: sw }) });
        } else if (sb === sw) {
          status.textContent = KP.t('drawTitle');
          holder.appendChild(ctx.draw({ title: KP.t('drawTitle'), sub: KP.t('v6_draw') }));
          vc('me', 'draw', '', { ms: 1400, sub: KP.t('rx_chip', { b: sb, w: sw }) });
        } else {
          status.textContent = KP.t('v6_loseTitle');
          KP.v6.lose(holder, ctx, { title: KP.t('v6_loseTitle'), subKey: 'rx_loseSub', vars: { b: sb, w: sw } });
          vc('opp', 'lose', '', { ms: 1500, sub: KP.t('rx_chip', { b: sb, w: sw }) });
        }
        KP.logic.reversix.live = { b: sb, w: sw, win: sb > sw };
      }
      paint();
    }
  });
})();


;/* kenken.js */
/* GAMEOK v6(pack3) — 켄켄 KenKen (4×4 → 6×6 · 유일해 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ n: i });
  function puz() { var a = (KP.data && KP.data.v6puz && KP.data.v6puz.kenken) || []; return a; }
  function cageOk(cg, vals) {
    var v = cg.cells.map(function (c) { return vals[c]; });
    if (v.some(function (x) { return !x; })) return null;
    if (cg.op === '=') return v[0] === cg.val;
    if (cg.op === '+') return v.reduce(function (a, b) { return a + b; }, 0) === cg.val;
    if (cg.op === '*') return v.reduce(function (a, b) { return a * b; }, 1) === cg.val;
    if (cg.op === '-') return Math.abs(v[0] - v[1]) === cg.val;
    if (cg.op === '/') return Math.max(v[0], v[1]) === Math.min(v[0], v[1]) * cg.val;
    return true;
  }
  function conflicts(n, vals) {
    var bad = {};
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) {
      var i = r * n + c; if (!vals[i]) continue;
      for (var k = 0; k < n; k++) {
        if (k !== c && vals[r * n + k] === vals[i]) { bad[i] = 1; bad[r * n + k] = 1; }
        if (k !== r && vals[k * n + c] === vals[i]) { bad[i] = 1; bad[k * n + c] = 1; }
      }
    }
    return bad;
  }
  KP.logic = KP.logic || {};
  KP.logic.kenken = { STAGES: STAGES, puz: puz, cageOk: cageOk, conflicts: conflicts };

  KP.register('kenken', {
    titleKey: 'g_kenken', stages: STAGES,
    render: function (root, ctx) {
      var P = puz()[ctx.stage]; if (!P) { root.appendChild(KP.h('p', { class: 'statusbar', text: '—' })); return; }
      var n = P.n, vals = new Array(n * n).fill(0), fixed = new Array(n * n).fill(false), sel = -1, solved = false;
      var cellCage = new Array(n * n).fill(-1), head = {};
      P.cages.forEach(function (cg, ci) { cg.cells.forEach(function (x) { cellCage[x] = ci; }); var m = Math.min.apply(null, cg.cells); head[m] = ci; });
      var status = KP.h('div', { class: 'statusbar v6status', 'data-kk-status': '1', text: KP.t('kk_prompt', { s: n }) });
      var grid = KP.h('div', { class: 'v6grid', 'data-kk-grid': '1' });
      grid.style.cssText = 'grid-template-columns:repeat(' + n + ',1fr);width:min(92vw,' + (n === 6 ? 360 : 320) + 'px)';
      var cells = [], valEls = [];
      for (var i = 0; i < n * n; i++) {
        var b = KP.h('button', { class: 'v6cell', type: 'button', 'data-kk-cell': String(i) });
        if (head[i] != null) { var cg = P.cages[head[i]]; b.appendChild(KP.h('span', { class: 'v6cell__corner', text: cg.op === '=' ? String(cg.val) : (cg.val + cg.op) })); }
        var vs = KP.h('span', { text: '', style: 'font-size:inherit;font-weight:900;color:#123329' });
        b.appendChild(vs); valEls.push(vs);
        b.addEventListener('click', (function (ii) { return function () { if (solved) return; sel = ii; KP.v6.sfx('click'); paint(); }; })(i));
        grid.appendChild(b); cells.push(b);
      }
      var pad = KP.h('div', { class: 'v6row', 'data-kk-pad': '1' });
      for (var d = 1; d <= n; d++) (function (dd) {
        pad.appendChild(KP.v6.btn(String(dd), 'btn--ghost', { 'data-kk-num': String(dd) }, function () { input(dd); }));
      })(d);
      pad.appendChild(KP.v6.btn('⌫', 'btn--ghost', { 'data-kk-num': '0' }, function () { input(0); }));
      var hintBtn = KP.v6.btn(KP.t('v6_hint'), 'btn--ghost', { 'data-kn-hint': '1' }, function () { hint(); });
      var againBtn = KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); });
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(grid); root.appendChild(pad); root.appendChild(KP.h('div', { class: 'v6row' }, [hintBtn, againBtn])); root.appendChild(holder);
      ctx.onCleanup(function () { solved = true; });

      function paint() {
        var bad = conflicts(n, vals);
        for (var i = 0; i < n * n; i++) {
          var b = cells[i];
          valEls[i].textContent = vals[i] ? String(vals[i]) : '';
          b.className = 'v6cell' + (i === sel ? ' is-sel' : '') + (fixed[i] ? ' is-given' : '') + (bad[i] ? ' is-bad' : '');
        }
        KP.logic.kenken.live = { vals: vals.slice(), sel: sel, solved: solved };
      }
      function input(v) {
        if (solved) return;
        if (sel < 0) { KP.v6.toast(KP.t('kk_pick')); return; }
        if (fixed[sel]) return;
        vals[sel] = v; KP.v6.sfx('tile'); paint(); check();
      }
      function check() {
        if (vals.some(function (x) { return !x; })) return;
        var bad = conflicts(n, vals); if (Object.keys(bad).length) return;
        for (var ci = 0; ci < P.cages.length; ci++) if (cageOk(P.cages[ci], vals) !== true) return;
        solved = true;
        status.textContent = KP.t('kk_win');
        KP.v6.win(holder, ctx, { title: KP.t('kk_win'), subKey: 'kk_winSub', vars: { s: n }, speak: KP.t('kk_win') });
      }
      function hint() {
        if (solved) return;
        for (var i = 0; i < n * n; i++) if (vals[i] !== P.sol[i]) { vals[i] = P.sol[i]; fixed[i] = true; sel = i; break; }
        KP.v6.sfx('gogo'); paint(); check();
      }
      paint();
    }
  });
})();


;/* kakuro.js */
/* GAMEOK v6(pack3) — 카쿠로 (가로세로 합 · 4×4→7×7 유일해 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ n: i });
  function puz() { return (KP.data && KP.data.v6puz && KP.data.v6puz.kakuro) || []; }
  function runCheck(P, vals) {
    var w = P.w, h = P.h, cells = P.cells;
    for (var r = 0; r < h; r++) for (var c = 0; c < w; c++) {
      var idx = r * w + c; if (cells[idx].w) continue;
      if (c === 0 || cells[idx - 1].w) {
        var sum = 0, seen = {};
        for (var cc = c; cc < w && !cells[r * w + cc].w; cc++) { var v = vals[r * w + cc]; if (v) { if (seen[v]) return false; seen[v] = 1; sum += v; } }
        var hint = cells[idx - 1] ? cells[idx - 1].rh : 0;
        if (hint && sum > hint) return false;
      }
      if (r === 0 || cells[idx - w].w) {
        var sum2 = 0, seen2 = {};
        for (var rr = r; rr < h && !cells[rr * w + c].w; rr++) { var v2 = vals[rr * w + c]; if (v2) { if (seen2[v2]) return false; seen2[v2] = 1; sum2 += v2; } }
        var hint2 = cells[idx - w] ? cells[idx - w].dh : 0;
        if (hint2 && sum2 > hint2) return false;
      }
    }
    return true;
  }
  function complete(P, vals) {
    var w = P.w, h = P.h, cells = P.cells;
    for (var i = 0; i < cells.length; i++) if (!cells[i].w && !vals[i]) return false;
    for (var r = 0; r < h; r++) {
      var c = 0;
      while (c < w) {
        if (cells[r * w + c].w) { c++; continue; }
        var st = c; while (c < w && !cells[r * w + c].w) c++;
        var sum = 0, seen = {};
        for (var k = st; k < c; k++) { var v = vals[r * w + k]; if (seen[v]) return false; seen[v] = 1; sum += v; }
        if (sum !== cells[r * w + st - 1].rh) return false;
      }
    }
    for (var cc = 0; cc < w; cc++) {
      var r0 = 0;
      while (r0 < h) {
        if (cells[r0 * w + cc].w) { r0++; continue; }
        var s0 = r0; while (r0 < h && !cells[r0 * w + cc].w) r0++;
        var sum2 = 0, seen2 = {};
        for (var q = s0; q < r0; q++) { var v2 = vals[q * w + cc]; if (seen2[v2]) return false; seen2[v2] = 1; sum2 += v2; }
        if (sum2 !== cells[(s0 - 1) * w + cc].dh) return false;
      }
    }
    return true;
  }
  KP.logic = KP.logic || {};
  KP.logic.kakuro = { STAGES: STAGES, puz: puz, runCheck: runCheck, complete: complete };

  KP.register('kakuro', {
    titleKey: 'g_kakuro', stages: STAGES,
    render: function (root, ctx) {
      var P = puz()[ctx.stage]; if (!P) { root.appendChild(KP.h('p', { class: 'statusbar', text: '—' })); return; }
      var w = P.w, h = P.h;
      var vals = new Array(w * h).fill(0), sel = -1, solved = false;
      var fixed = P.givens.slice();
      for (var gi = 0; gi < w * h; gi++) if (fixed[gi]) vals[gi] = fixed[gi];
      var status = KP.h('div', { class: 'statusbar v6status', 'data-kr-status': '1', text: KP.t('kr_prompt') });
      var grid = KP.h('div', { class: 'v6grid', 'data-kr-grid': '1' });
      grid.style.cssText = 'grid-template-columns:repeat(' + w + ',1fr);width:min(92vw,' + (w <= 5 ? 300 : (w === 6 ? 340 : 372)) + 'px)';
      var cells = [];
      for (var i = 0; i < w * h; i++) {
        var d = P.cells[i];
        if (d.w) {
          var wall = KP.h('div', { class: 'v6cell is-dark', 'data-kr-wall': String(i) });
          wall.style.aspectRatio = '1/1'; wall.style.fontSize = '10px'; wall.style.flexDirection = 'column'; wall.style.gap = '1px';
          if (d.rh) wall.appendChild(KP.h('span', { class: 'v6cell__corner', text: '→' + d.rh }));
          if (d.dh) wall.appendChild(KP.h('span', { text: '↓' + d.dh }));
          grid.appendChild(wall); cells.push(wall);
        } else {
          (function (idx) {
            var b = KP.h('button', { class: 'v6cell', type: 'button', 'data-kr-cell': String(idx) });
            b.addEventListener('click', function () { if (solved) return; sel = idx; KP.v6.sfx('click'); paint(); });
            grid.appendChild(b); cells.push(b);
          })(i);
        }
      }
      var pad = KP.h('div', { class: 'v6row', 'data-kr-pad': '1' });
      for (var dd = 1; dd <= 9; dd++) (function (dnum) { pad.appendChild(KP.v6.btn(String(dnum), 'btn--ghost', { 'data-kr-num': String(dnum) }, function () { input(dnum); })); })(dd);
      pad.appendChild(KP.v6.btn('⌫', 'btn--ghost', { 'data-kr-num': '0' }, function () { input(0); }));
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(grid); root.appendChild(pad);
      root.appendChild(KP.h('div', { class: 'v6row' }, [KP.v6.btn(KP.t('v6_hint'), 'btn--ghost', { 'data-kn-hint': '1' }, hint), KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })]));
      root.appendChild(holder);
      ctx.onCleanup(function () { solved = true; });
      function paint() {
        for (var i = 0; i < w * h; i++) {
          if (P.cells[i].w) continue;
          var b = cells[i];
          b.textContent = vals[i] ? String(vals[i]) : '';
          b.className = 'v6cell' + (i === sel ? ' is-sel' : '') + (fixed[i] ? ' is-given' : '');
        }
        KP.logic.kakuro.live = { vals: vals.slice(), sel: sel, solved: solved };
      }
      function input(v) {
        if (solved) return;
        if (sel < 0 || P.cells[sel].w) { KP.v6.toast(KP.t('kr_pick')); return; }
        if (fixed[sel]) return;
        vals[sel] = v; KP.v6.sfx('tile'); paint();
        if (complete(P, vals)) {
          solved = true; status.textContent = KP.t('kr_win');
          KP.v6.win(holder, ctx, { title: KP.t('kr_win'), subKey: 'kr_winSub', vars: { s: w }, speak: KP.t('kr_win') });
        }
      }
      function hint() {
        if (solved) return;
        for (var i = 0; i < w * h; i++) if (!P.cells[i].w && vals[i] !== P.sol[i]) { vals[i] = P.sol[i]; fixed[i] = P.sol[i]; sel = i; break; }
        KP.v6.sfx('gogo'); paint();
        if (complete(P, vals)) {
          solved = true; status.textContent = KP.t('kr_win');
          KP.v6.win(holder, ctx, { title: KP.t('kr_win'), subKey: 'kr_winSub', vars: { s: w }, speak: KP.t('kr_win') });
        }
      }
      paint();
    }
  });
})();


;/* slitherlink.js */
/* GAMEOK v6(pack3) — 슬리더링크 (단일 고리 · 5×5→7×7 유일해 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ n: i });
  function puz() { return (KP.data && KP.data.v6puz && KP.data.v6puz.slitherlink) || []; }
  function cluesOf(n, H, V) {
    var out = [];
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) { var k = 0; if (H[r][c]) k++; if (H[r + 1][c]) k++; if (V[r][c]) k++; if (V[r][c + 1]) k++; out.push(k); }
    return out;
  }
  function loopOk(n, H, V) {
    var deg = {};
    function bump(k) { deg[k] = (deg[k] || 0) + 1; }
    for (var r = 0; r <= n; r++) for (var c = 0; c < n; c++) if (H[r][c]) { bump(r + ',' + c); bump(r + ',' + (c + 1)); }
    for (var r2 = 0; r2 < n; r2++) for (var c2 = 0; c2 <= n; c2++) if (V[r2][c2]) { bump(r2 + ',' + c2); bump((r2 + 1) + ',' + c2); }
    var keys = Object.keys(deg);
    if (!keys.length) return false;
    for (var i = 0; i < keys.length; i++) if (deg[keys[i]] !== 2) return false;
    var seen = {}; var st = [keys[0]]; seen[keys[0]] = 1;
    while (st.length) {
      var parts = st.pop().split(','), r3 = +parts[0], c3 = +parts[1];
      var nb = [];
      if (c3 < n && H[r3][c3]) nb.push(r3 + ',' + (c3 + 1));
      if (c3 > 0 && H[r3][c3 - 1]) nb.push(r3 + ',' + (c3 - 1));
      if (r3 < n && V[r3][c3]) nb.push((r3 + 1) + ',' + c3);
      if (r3 > 0 && V[r3 - 1][c3]) nb.push((r3 - 1) + ',' + c3);
      nb.forEach(function (k) { if (!seen[k]) { seen[k] = 1; st.push(k); } });
    }
    return Object.keys(seen).length === keys.length;
  }
  function solved(P, H, V) {
    var cl = cluesOf(P.n, H, V);
    for (var i = 0; i < cl.length; i++) if (P.clues[i] >= 0 && cl[i] !== P.clues[i]) return false;
    return loopOk(P.n, H, V);
  }
  KP.logic = KP.logic || {};
  KP.logic.slitherlink = { STAGES: STAGES, puz: puz, cluesOf: cluesOf, loopOk: loopOk, solved: solved };

  KP.register('slitherlink', {
    titleKey: 'g_slitherlink', stages: STAGES,
    render: function (root, ctx) {
      var P = puz()[ctx.stage]; if (!P) { root.appendChild(KP.h('p', { class: 'statusbar', text: '—' })); return; }
      var n = P.n, over = false;
      var H = [], V = [];
      for (var r = 0; r <= n; r++) { H.push(new Array(n).fill(0)); }
      for (var r2 = 0; r2 < n; r2++) { V.push(new Array(n + 1).fill(0)); }
      var status = KP.h('div', { class: 'statusbar v6status', 'data-sl-status': '1', text: KP.t('sln_prompt') });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-sl-chip': '1' });
      var msg = KP.v6.msg();
      var grid = KP.h('div', { class: 'v6grid', 'data-sl-grid': '1' });
      var dim = 2 * n + 1, px = n <= 5 ? 320 : (n === 6 ? 350 : 366);
      grid.style.cssText = 'grid-template-columns:repeat(' + dim + ',minmax(0,1fr));width:min(92vw,' + px + 'px);box-sizing:border-box;gap:0;padding:6px;background:#FFFFFF';
      var hEls = {}, vEls = {};
      for (var rr = 0; rr < dim; rr++) for (var cc = 0; cc < dim; cc++) {
        if (rr % 2 === 0 && cc % 2 === 0) {
          var dot = KP.h('div', { class: 'sl-dot' }); dot.style.cssText = 'display:flex;align-items:center;justify-content:center;aspect-ratio:1/1;min-width:0;min-height:0;font-size:10px;color:#123329;overflow:hidden'; dot.textContent = '●'; grid.appendChild(dot);
        } else if (rr % 2 === 0 && cc % 2 === 1) {
          var r3 = rr / 2, c3 = (cc - 1) / 2;
          (function (r4, c4) {
            var b = KP.h('button', { type: 'button', class: 'sl-h', 'data-sl-h': r4 + ',' + c4 });
            b.style.cssText = 'border:0;padding:0;background:transparent;cursor:pointer;min-width:0;min-height:0;width:100%;height:100%;display:flex;align-items:center;justify-content:center';
            b.appendChild(KP.h('span', { style: 'display:block;width:100%;height:clamp(3px,4px,6px);border-radius:3px;background:#D5E3DD' }));
            b.addEventListener('click', function () { if (over) return; H[r4][c4] = H[r4][c4] ? 0 : 1; KP.v6.sfx('click'); paint(); });
            grid.appendChild(b); hEls[r4 + ',' + c4] = b;
          })(r3, c3);
        } else if (rr % 2 === 1 && cc % 2 === 0) {
          var r5 = (rr - 1) / 2, c5 = cc / 2;
          (function (r4, c4) {
            var b = KP.h('button', { type: 'button', class: 'sl-v', 'data-sl-v': r4 + ',' + c4 });
            b.style.cssText = 'border:0;padding:0;background:transparent;cursor:pointer;min-width:0;min-height:0;width:100%;height:100%;display:flex;align-items:center;justify-content:center';
            b.appendChild(KP.h('span', { style: 'display:block;height:100%;width:clamp(3px,4px,6px);border-radius:3px;background:#D5E3DD' }));
            b.addEventListener('click', function () { if (over) return; V[r4][c4] = V[r4][c4] ? 0 : 1; KP.v6.sfx('click'); paint(); });
            grid.appendChild(b); vEls[r4 + ',' + c4] = b;
          })(r5, c5);
        } else {
          var r6 = (rr - 1) / 2, c6 = (cc - 1) / 2, clue = P.clues[r6 * n + c6];
          var cd = KP.h('div', { class: 'sl-clue', 'data-sl-clue': String(r6 * n + c6), text: clue >= 0 ? String(clue) : '' });
          cd.style.cssText = 'display:flex;align-items:center;justify-content:center;aspect-ratio:1/1;min-width:0;min-height:0;font-weight:900;font-size:clamp(12px,3.6vw,20px);color:#123329;background:#EEF3FB;border-radius:6px';
          grid.appendChild(cd);
        }
      }
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(chip); root.appendChild(msg); root.appendChild(grid);
      root.appendChild(KP.h('div', { class: 'v6row' }, [KP.v6.btn(KP.t('v6_hint'), 'btn--ghost', { 'data-kn-hint': '1' }, hint), KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })]));
      root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });
      function paint() {
        var cnt = 0;
        for (var k in hEls) { var parts = k.split(','), on = H[+parts[0]][+parts[1]]; hEls[k].firstChild.style.background = on ? '#0E7C66' : '#D5E3DD'; if (on) cnt++; }
        for (var k2 in vEls) { var p2 = k2.split(','), on2 = V[+p2[0]][+p2[1]]; vEls[k2].firstChild.style.background = on2 ? '#0E7C66' : '#D5E3DD'; if (on2) cnt++; }
        chip.textContent = KP.t('sln_chip', { e: cnt });
        KP.logic.slitherlink.live = { H: H.map(function (x) { return x.slice(); }), V: V.map(function (x) { return x.slice(); }), solved: over };
        if (!over && solved(P, H, V)) {
          over = true; status.textContent = KP.t('sln_win');
          KP.v6.win(holder, ctx, { title: KP.t('sln_win'), subKey: 'sln_winSub', vars: { s: n }, speak: KP.t('sln_win') });
        }
      }
      function hint() {
        if (over) return;
        // find a cell whose surrounding edges don't match solution & apply solution edges for it
        for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) {
          if (H[r][c] !== P.solH[r][c] || H[r + 1][c] !== P.solH[r + 1][c] || V[r][c] !== P.solV[r][c] || V[r][c + 1] !== P.solV[r][c + 1]) {
            H[r][c] = P.solH[r][c]; H[r + 1][c] = P.solH[r + 1][c]; V[r][c] = P.solV[r][c]; V[r][c + 1] = P.solV[r][c + 1];
            KP.v6.sfx('gogo'); paint(); return;
          }
        }
      }
      paint();
    }
  });
})();


;/* hitori.js */
/* GAMEOK v6(pack3) — 히토리 (5×5→7×7 유일해 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ n: i });
  function puz() { return (KP.data && KP.data.v6puz && KP.data.v6puz.hitori) || []; }
  function isSolved(P, blk) {
    var n = P.n, g = P.grid;
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) {
      var i = r * n + c;
      if (blk[i]) {
        if ((c + 1 < n && blk[i + 1]) || (r + 1 < n && blk[i + n])) return false;
      } else {
        for (var cc = 0; cc < n; cc++) if (cc !== c && !blk[r * n + cc] && g[r * n + cc] === g[i]) return false;
        for (var rr = 0; rr < n; rr++) if (rr !== r && !blk[rr * n + c] && g[rr * n + c] === g[i]) return false;
      }
    }
    // white connected
    var first = -1; for (var k = 0; k < n * n; k++) if (!blk[k]) { first = k; break; }
    if (first < 0) return false;
    var seen = {}; seen[first] = 1; var st = [first], cnt = 0;
    while (st.length) {
      var x = st.pop(); cnt++; var xr = Math.floor(x / n), xc = x % n;
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
        var rr2 = xr + d[0], cc2 = xc + d[1];
        if (rr2 >= 0 && cc2 >= 0 && rr2 < n && cc2 < n) { var j = rr2 * n + cc2; if (!blk[j] && !seen[j]) { seen[j] = 1; st.push(j); } }
      });
    }
    var whites = 0; for (var t = 0; t < n * n; t++) if (!blk[t]) whites++;
    return cnt === whites;
  }
  KP.logic = KP.logic || {};
  KP.logic.hitori = { STAGES: STAGES, puz: puz, isSolved: isSolved };

  KP.register('hitori', {
    titleKey: 'g_hitori', stages: STAGES,
    render: function (root, ctx) {
      var P = puz()[ctx.stage]; if (!P) { root.appendChild(KP.h('p', { class: 'statusbar', text: '—' })); return; }
      var n = P.n, blk = new Array(n * n).fill(0), over = false, init = false;
      var status = KP.h('div', { class: 'statusbar v6status', 'data-hi-status': '1', text: KP.t('hi_prompt') });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-hi-chip': '1' });
      var msg = KP.v6.msg();
      var grid = KP.h('div', { class: 'v6grid', 'data-hi-grid': '1' });
      grid.style.cssText = 'grid-template-columns:repeat(' + n + ',1fr);width:min(92vw,' + (n === 7 ? 356 : 336) + 'px)';
      var cells = [];
      for (var i = 0; i < n * n; i++) {
        (function (idx) {
          var b = KP.h('button', { class: 'v6cell', type: 'button', 'data-hi-cell': String(idx), text: String(P.grid[idx]) });
          b.addEventListener('click', function () { if (over) return; blk[idx] = blk[idx] ? 0 : 1; KP.v6.sfx('tile'); paint(); });
          grid.appendChild(b); cells.push(b);
        })(i);
      }
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(chip); root.appendChild(msg); root.appendChild(grid);
      root.appendChild(KP.h('div', { class: 'v6row' }, [KP.v6.btn(KP.t('v6_hint'), 'btn--ghost', { 'data-kn-hint': '1' }, hint), KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })]));
      root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });
      function paint() {
        var cnt = 0;
        for (var i = 0; i < n * n; i++) { cells[i].className = 'v6cell' + (blk[i] ? ' is-dark' : ''); if (blk[i]) cnt++; }
        chip.textContent = KP.t('hi_chip', { b: cnt });
        KP.logic.hitori.live = { blk: blk.slice(), solved: over };
        if (!over && isSolved(P, blk)) {
          over = true; status.textContent = KP.t('hi_win');
          KP.v6.win(holder, ctx, { title: KP.t('hi_win'), subKey: 'hi_winSub', vars: { s: n }, speak: KP.t('hi_win') });
        }
      }
      function hint() {
        if (over) return;
        var sol = {}; P.black.forEach(function (x) { sol[x] = 1; });
        for (var i = 0; i < n * n; i++) if (!!blk[i] !== !!sol[i]) { blk[i] = sol[i] ? 1 : 0; KP.v6.sfx('gogo'); paint(); return; }
      }
      paint();
    }
  });
})();


;/* nurikabe.js */
/* GAMEOK v6(pack3) — 누리카베 (5×5→7×7 유일해 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ n: i });
  function puz() { return (KP.data && KP.data.v6puz && KP.data.v6puz.nurikabe) || []; }
  function check(P, st) {
    var n = P.n, i;
    for (i = 0; i < n * n; i++) if (!st[i]) return false;
    // islands: connected size == clue, one clue each
    var seen = {};
    for (i = 0; i < n * n; i++) {
      if (st[i] !== 1 || seen[i]) continue;
      var stack = [i], cells = 0, clues = 0; seen[i] = 1;
      while (stack.length) {
        var x = stack.pop(); cells++;
        if (P.clues[x]) clues = P.clues[x];
        var xr = Math.floor(x / n), xc = x % n;
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
          var rr = xr + d[0], cc = xc + d[1];
          if (rr >= 0 && cc >= 0 && rr < n && cc < n) { var j = rr * n + cc; if (st[j] === 1 && !seen[j]) { seen[j] = 1; stack.push(j); } }
        });
      }
      if (!clues || cells !== clues) return false;
    }
    // every clue cell is island
    for (i = 0; i < n * n; i++) if (P.clues[i] && st[i] !== 1) return false;
    // no 2x2 water & water connected
    for (var r = 0; r < n - 1; r++) for (var c = 0; c < n - 1; c++) {
      if (st[r * n + c] === 2 && st[r * n + c + 1] === 2 && st[(r + 1) * n + c] === 2 && st[(r + 1) * n + c + 1] === 2) return false;
    }
    var first = -1; for (i = 0; i < n * n; i++) if (st[i] === 2) { first = i; break; }
    if (first < 0) return false;
    var ws = { }; ws[first] = 1; var wst = [first], wcnt = 0, total = 0;
    for (i = 0; i < n * n; i++) if (st[i] === 2) total++;
    while (wst.length) {
      var y = wst.pop(); wcnt++; var yr = Math.floor(y / n), yc = y % n;
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
        var rr2 = yr + d[0], cc2 = yc + d[1];
        if (rr2 >= 0 && cc2 >= 0 && rr2 < n && cc2 < n) { var j2 = rr2 * n + cc2; if (st[j2] === 2 && !ws[j2]) { ws[j2] = 1; wst.push(j2); } }
      });
    }
    return wcnt === total;
  }
  KP.logic = KP.logic || {};
  KP.logic.nurikabe = { STAGES: STAGES, puz: puz, check: check };

  KP.register('nurikabe', {
    titleKey: 'g_nurikabe', stages: STAGES,
    render: function (root, ctx) {
      var P = puz()[ctx.stage]; if (!P) { root.appendChild(KP.h('p', { class: 'statusbar', text: '—' })); return; }
      var n = P.n, st = new Array(n * n).fill(0), over = false;
      for (var i = 0; i < n * n; i++) if (P.clues[i]) st[i] = 1;
      var status = KP.h('div', { class: 'statusbar v6status', 'data-nk-status': '1', text: KP.t('nk_prompt') });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-nk-chip': '1' });
      var msg = KP.v6.msg();
      var grid = KP.h('div', { class: 'v6grid', 'data-nk-grid': '1' });
      grid.style.cssText = 'grid-template-columns:repeat(' + n + ',1fr);width:min(92vw,' + (n === 7 ? 356 : 336) + 'px)';
      var cells = [];
      for (var k = 0; k < n * n; k++) {
        (function (idx) {
          var b = KP.h('button', { class: 'v6cell', type: 'button', 'data-nk-cell': String(idx) });
          if (P.clues[idx]) { b.appendChild(KP.h('b', { text: String(P.clues[idx]) })); b.appendChild(KP.h('span', { text: '' })); }
          else b.appendChild(KP.h('span', { text: '' }));
          b.addEventListener('click', function () {
            if (over || P.clues[idx]) return;
            st[idx] = (st[idx] + 1) % 3; KP.v6.sfx('tile'); paint();
          });
          grid.appendChild(b); cells.push(b);
        })(k);
      }
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(chip); root.appendChild(msg); root.appendChild(grid);
      root.appendChild(KP.h('div', { class: 'v6row' }, [KP.v6.btn(KP.t('v6_hint'), 'btn--ghost', { 'data-kn-hint': '1' }, hint), KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })]));
      root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });
      function paint() {
        var ic = 0, wc = 0;
        for (var i = 0; i < n * n; i++) {
          var v = st[i];
          if (v === 1) ic++; if (v === 2) wc++;
          cells[i].className = 'v6cell' + (v === 1 ? ' is-done' : (v === 2 ? ' is-dark' : ''));
          if (P.clues[i]) cells[i].children[1].textContent = '';
          else cells[i].firstChild.textContent = v === 1 ? '🏝' : (v === 2 ? '' : '');
        }
        chip.textContent = KP.t('nk_chip', { i: ic, w: wc });
        KP.logic.nurikabe.live = { st: st.slice(), solved: over };
        if (!over && check(P, st)) {
          over = true; status.textContent = KP.t('nk_win');
          KP.v6.win(holder, ctx, { title: KP.t('nk_win'), subKey: 'nk_winSub', vars: { s: n }, speak: KP.t('nk_win') });
        }
      }
      function hint() {
        if (over) return;
        for (var i = 0; i < n * n; i++) {
          var want = P.sol[i] > 0 ? 1 : 2;
          if (st[i] !== want) { st[i] = want; KP.v6.sfx('gogo'); paint(); return; }
        }
      }
      paint();
    }
  });
})();


;/* futoshiki.js */
/* GAMEOK v6(pack3) — 후토시키 (부등호 퍼즐 · 4×4→6×6 유일해 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ n: i });
  function puz() { return (KP.data && KP.data.v6puz && KP.data.v6puz.futoshiki) || []; }
  function validAll(P, vals) {
    var n = P.n;
    for (var r = 0; r < n; r++) { var s = {}; for (var c = 0; c < n; c++) { var v = vals[r * n + c]; if (!v) continue; if (s[v]) return false; s[v] = 1; } }
    for (var c2 = 0; c2 < n; c2++) { var s2 = {}; for (var r2 = 0; r2 < n; r2++) { var v2 = vals[r2 * n + c2]; if (!v2) continue; if (s2[v2]) return false; s2[v2] = 1; } }
    for (var k = 0; k < P.ineq.length; k++) { var a = P.ineq[k][0], b = P.ineq[k][1]; if (vals[a] && vals[b] && !(vals[a] < vals[b])) return false; }
    return true;
  }
  KP.logic = KP.logic || {};
  KP.logic.futoshiki = { STAGES: STAGES, puz: puz, validAll: validAll };

  KP.register('futoshiki', {
    titleKey: 'g_futoshiki', stages: STAGES,
    render: function (root, ctx) {
      var P = puz()[ctx.stage]; if (!P) { root.appendChild(KP.h('p', { class: 'statusbar', text: '—' })); return; }
      var n = P.n, vals = P.givens.slice(), fixed = P.givens.map(function (v) { return !!v; }), sel = -1, solved = false;
      var rel = {};
      P.ineq.forEach(function (ab) {
        var a = ab[0], b = ab[1];
        if (Math.floor(a / n) === Math.floor(b / n)) {
          var left = a < b ? a : b, right = a < b ? b : a;
          rel['h' + left] = (left === a) ? '<' : '>';
        } else {
          var top = a < b ? a : b, bot = a < b ? b : a;
          rel['v' + top] = (top === a) ? '^' : 'v';
        }
      });
      var status = KP.h('div', { class: 'statusbar v6status', 'data-fu-status': '1', text: KP.t('fu_prompt', { s: n }) });
      var grid = KP.h('div', { class: 'v6grid', 'data-fu-grid': '1' });
      grid.style.cssText = 'grid-template-columns:repeat(' + n + ',1fr);width:min(92vw,' + (n === 6 ? 360 : 320) + 'px);gap:6px';
      var cells = [];
      for (var i = 0; i < n * n; i++) {
        (function (idx) {
          var b = KP.h('button', { class: 'v6cell', type: 'button', 'data-fu-cell': String(idx) });
          if (rel['h' + idx]) b.appendChild(KP.h('span', { style: 'position:absolute;right:1px;top:50%;transform:translateY(-50%);font-size:11px;color:#CA6F1E', text: rel['h' + idx] }));
          if (rel['v' + idx]) b.appendChild(KP.h('span', { style: 'position:absolute;left:50%;bottom:0;transform:translateX(-50%);font-size:10px;color:#CA6F1E', text: rel['v' + idx] }));
          b.appendChild(KP.h('span', { text: '' }));
          b.addEventListener('click', function () { if (solved) return; sel = idx; KP.v6.sfx('click'); paint(); });
          grid.appendChild(b); cells.push(b);
        })(i);
      }
      var pad = KP.h('div', { class: 'v6row', 'data-fu-pad': '1' });
      for (var d = 1; d <= n; d++) (function (dd) { pad.appendChild(KP.v6.btn(String(dd), 'btn--ghost', { 'data-fu-num': String(dd) }, function () { input(dd); })); })(d);
      pad.appendChild(KP.v6.btn('⌫', 'btn--ghost', { 'data-fu-num': '0' }, function () { input(0); }));
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(grid); root.appendChild(pad);
      root.appendChild(KP.h('div', { class: 'v6row' }, [KP.v6.btn(KP.t('v6_hint'), 'btn--ghost', { 'data-kn-hint': '1' }, hint), KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })]));
      root.appendChild(holder);
      ctx.onCleanup(function () { solved = true; });
      function paint() {
        for (var i = 0; i < n * n; i++) {
          cells[i].lastChild.textContent = vals[i] ? String(vals[i]) : '';
          cells[i].className = 'v6cell' + (i === sel ? ' is-sel' : '') + (fixed[i] ? ' is-given' : '') + (!validAll(P, vals) && vals[i] ? ' is-bad' : '');
        }
        KP.logic.futoshiki.live = { vals: vals.slice(), sel: sel, solved: solved };
      }
      function input(v) {
        if (solved) return;
        if (sel < 0) { KP.v6.toast(KP.t('fu_pick')); return; }
        if (fixed[sel]) return;
        vals[sel] = v; KP.v6.sfx('tile'); paint();
        if (vals.every(function (x) { return x > 0; }) && validAll(P, vals)) {
          solved = true; status.textContent = KP.t('fu_win');
          KP.v6.win(holder, ctx, { title: KP.t('fu_win'), subKey: 'fu_winSub', vars: { s: n }, speak: KP.t('fu_win') });
        }
      }
      function hint() {
        if (solved) return;
        for (var i = 0; i < n * n; i++) if (vals[i] !== P.sol[i]) { vals[i] = P.sol[i]; fixed[i] = true; sel = i; break; }
        KP.v6.sfx('gogo'); paint();
        if (vals.every(function (x) { return x > 0; }) && validAll(P, vals)) {
          solved = true; status.textContent = KP.t('fu_win');
          KP.v6.win(holder, ctx, { title: KP.t('fu_win'), subKey: 'fu_winSub', vars: { s: n }, speak: KP.t('fu_win') });
        }
      }
      paint();
    }
  });
})();


;/* takuzu.js */
/* GAMEOK v6(pack3) — 바이너리 Takuzu (4×4 → 8×8 유일해 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ n: i });
  function puz() { return (KP.data && KP.data.v6puz && KP.data.v6puz.takuzu) || []; }
  function lineOk(v) { var n = v.length, h = n / 2, c1 = 0, c2 = 0; for (var i = 0; i < n; i++) { if (!v[i]) continue; if (v[i] === 1) c1++; else c2++; } if (c1 > h || c2 > h) return false; for (var k = 0; k < n - 2; k++) if (v[k] && v[k] === v[k + 1] && v[k] === v[k + 2]) return false; return true; }
  function validAll(P, vals) {
    var n = P.n, rows = [], cols = [];
    for (var r = 0; r < n; r++) {
      var row = vals.slice(r * n, r * n + n); if (!lineOk(row)) return false;
      if (row.every(function (x) { return x > 0; })) { if (row.filter(function (x) { return x === 1; }).length !== n / 2) return false; var key = row.join(''); if (rows.indexOf(key) >= 0) return false; rows.push(key); }
    }
    for (var c = 0; c < n; c++) {
      var col = []; for (var rr = 0; rr < n; rr++) col.push(vals[rr * n + c]);
      if (!lineOk(col)) return false;
      if (col.every(function (x) { return x > 0; })) { if (col.filter(function (x) { return x === 1; }).length !== n / 2) return false; var key2 = col.join(''); if (cols.indexOf(key2) >= 0) return false; cols.push(key2); }
    }
    return true;
  }
  KP.logic = KP.logic || {};
  KP.logic.takuzu = { STAGES: STAGES, puz: puz, validAll: validAll, lineOk: lineOk };

  KP.register('takuzu', {
    titleKey: 'g_takuzu', stages: STAGES,
    render: function (root, ctx) {
      var P = puz()[ctx.stage]; if (!P) { root.appendChild(KP.h('p', { class: 'statusbar', text: '—' })); return; }
      var n = P.n, vals = P.givens.slice(), fixed = P.givens.map(function (v) { return v > 0; }), solved = false;
      var status = KP.h('div', { class: 'statusbar v6status', 'data-tz-status': '1', text: KP.t('tz_prompt', { s: n }) });
      var grid = KP.h('div', { class: 'v6grid', 'data-tz-grid': '1' });
      grid.style.cssText = 'grid-template-columns:repeat(' + n + ',1fr);width:min(92vw,' + (n === 8 ? 356 : 320) + 'px)';
      var cells = [];
      for (var i = 0; i < n * n; i++) {
        (function (idx) {
          var b = KP.h('button', { class: 'v6cell', type: 'button', 'data-tz-cell': String(idx), text: vals[idx] === 1 ? '0' : (vals[idx] === 2 ? '1' : '') });
          b.addEventListener('click', function () { cycle(idx); });
          grid.appendChild(b); cells.push(b);
        })(i);
      }
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(grid);
      root.appendChild(KP.h('div', { class: 'v6row' }, [KP.v6.btn(KP.t('v6_hint'), 'btn--ghost', { 'data-kn-hint': '1' }, hint), KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })]));
      root.appendChild(holder);
      ctx.onCleanup(function () { solved = true; });
      function paint() {
        for (var i = 0; i < n * n; i++) {
          cells[i].textContent = vals[i] === 1 ? '0' : (vals[i] === 2 ? '1' : '');
          cells[i].className = 'v6cell' + (vals[i] ? ' is-sel' : '') + (fixed[i] ? ' is-given' : '');
        }
        KP.logic.takuzu.live = { vals: vals.slice(), solved: solved };
      }
      function cycle(idx) {
        if (solved || fixed[idx]) return;
        vals[idx] = (vals[idx] + 1) % 3; KP.v6.sfx('tile'); paint();
        if (validAll(P, vals) && vals.every(function (x) { return x > 0; })) {
          solved = true; status.textContent = KP.t('tz_win');
          KP.v6.win(holder, ctx, { title: KP.t('tz_win'), subKey: 'tz_winSub', vars: { s: n }, speak: KP.t('tz_win') });
        }
      }
      function hint() {
        if (solved) return;
        for (var i = 0; i < n * n; i++) if (vals[i] !== P.sol[i]) { vals[i] = P.sol[i]; fixed[i] = true; break; }
        KP.v6.sfx('gogo'); paint();
        if (validAll(P, vals) && vals.every(function (x) { return x > 0; })) {
          solved = true; status.textContent = KP.t('tz_win');
          KP.v6.win(holder, ctx, { title: KP.t('tz_win'), subKey: 'tz_winSub', vars: { s: n }, speak: KP.t('tz_win') });
        }
      }
      paint();
    }
  });
})();


;/* magicsq.js */
/* GAMEOK v6(pack3) — 마방진 3×3→5×5 (모든 줄의 합이 같게 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ n: i });
  function puz() { return (KP.data && KP.data.v6puz && KP.data.v6puz.magicsq) || []; }
  function isMagic(P, vals) {
    var n = P.n, tot = n * n;
    if (vals.some(function (v) { return !v; })) return false;
    var seen = {};
    for (var i = 0; i < vals.length; i++) { if (vals[i] < 1 || vals[i] > tot || seen[vals[i]]) return false; seen[vals[i]] = 1; }
    for (var r = 0; r < n; r++) { var s = 0; for (var c = 0; c < n; c++) s += vals[r * n + c]; if (s !== P.magic) return false; }
    for (var c2 = 0; c2 < n; c2++) { var s2 = 0; for (var r2 = 0; r2 < n; r2++) s2 += vals[r2 * n + c2]; if (s2 !== P.magic) return false; }
    var d1 = 0, d2 = 0; for (var k = 0; k < n; k++) { d1 += vals[k * n + k]; d2 += vals[k * n + (n - 1 - k)]; }
    return d1 === P.magic && d2 === P.magic;
  }
  KP.logic = KP.logic || {};
  KP.logic.magicsq = { STAGES: STAGES, puz: puz, isMagic: isMagic };

  KP.register('magicsq', {
    titleKey: 'g_magicsq', stages: STAGES,
    render: function (root, ctx) {
      var P = puz()[ctx.stage]; if (!P) { root.appendChild(KP.h('p', { class: 'statusbar', text: '—' })); return; }
      var n = P.n, tot = n * n, vals = P.givens.slice(), fixed = P.givens.map(function (v) { return !!v; }), sel = -1, solved = false;
      var status = KP.h('div', { class: 'statusbar v6status', 'data-mq-status': '1', text: KP.t('mq_prompt', { s: n, m: P.magic }) });
      var grid = KP.h('div', { class: 'v6grid', 'data-mq-grid': '1' });
      grid.style.cssText = 'grid-template-columns:repeat(' + n + ',1fr);width:min(92vw,' + (n === 5 ? 340 : (n === 4 ? 320 : 280)) + 'px)';
      var cells = [];
      for (var i = 0; i < n * n; i++) {
        (function (idx) {
          var b = KP.h('button', { class: 'v6cell', type: 'button', 'data-mq-cell': String(idx), text: vals[idx] ? String(vals[idx]) : '' });
          b.addEventListener('click', function () { if (solved) return; sel = idx; KP.v6.sfx('click'); paint(); });
          grid.appendChild(b); cells.push(b);
        })(i);
      }
      var pad = KP.h('div', { class: 'v6row', 'data-mq-pad': '1' });
      for (var d = 1; d <= tot; d++) (function (dd) { pad.appendChild(KP.v6.btn(String(dd), 'btn--ghost', { 'data-mq-num': String(dd) }, function () { input(dd); })); })(d);
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(grid); root.appendChild(pad);
      root.appendChild(KP.h('div', { class: 'v6row' }, [KP.v6.btn(KP.t('v6_hint'), 'btn--ghost', { 'data-kn-hint': '1' }, hint), KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })]));
      root.appendChild(holder);
      ctx.onCleanup(function () { solved = true; });
      function paint() {
        for (var i = 0; i < n * n; i++) { cells[i].textContent = vals[i] ? String(vals[i]) : ''; cells[i].className = 'v6cell' + (i === sel ? ' is-sel' : '') + (fixed[i] ? ' is-given' : ''); }
        KP.logic.magicsq.live = { vals: vals.slice(), sel: sel, solved: solved };
      }
      function check() {
        if (isMagic(P, vals)) {
          solved = true; status.textContent = KP.t('mq_win');
          KP.v6.win(holder, ctx, { title: KP.t('mq_win'), subKey: 'mq_winSub', vars: { s: n, m: P.magic }, speak: KP.t('mq_win') });
          return true;
        }
        return false;
      }
      function input(v) {
        if (solved) return;
        if (sel < 0 || fixed[sel]) { if (sel < 0) KP.v6.toast(KP.t('v6_tapCell')); return; }
        vals[sel] = v; KP.v6.sfx('tile'); paint(); check();
      }
      function hint() {
        if (solved) return;
        for (var i = 0; i < n * n; i++) if (vals[i] !== P.sol[i]) { vals[i] = P.sol[i]; fixed[i] = true; sel = i; break; }
        KP.v6.sfx('gogo'); paint(); check();
      }
      paint();
    }
  });
})();


;/* game24.js */
/* GAMEOK v6(pack3) — 24게임 (4개 숫자 사칙연산 · 3문제/단계 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ n: i });
  function puz() { return (KP.data && KP.data.v6puz && KP.data.v6puz.game24) || []; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function mk(n, d) { if (d < 0) { n = -n; d = -d; } var g = gcd(n, d); return { n: n / g, d: d / g }; }
  function calc(a, b, op) {
    if (op === '+') return mk(a.n * b.d + b.n * a.d, a.d * b.d);
    if (op === '-') return mk(a.n * b.d - b.n * a.d, a.d * b.d);
    if (op === '*') return mk(a.n * b.n, a.d * b.d);
    if (op === '/') { if (b.n === 0) return null; return mk(a.n * b.d, a.d * b.n); }
    return null;
  }
  function solve(nums, limit) {
    var res = [];
    limit = limit || 1;
    function rec(items, steps) {
      if (res.length >= limit) return;
      if (items.length === 1) { if (items[0].n === 24 && items[0].d === 1) res.push(steps.slice()); return; }
      for (var i = 0; i < items.length; i++) for (var j = 0; j < items.length; j++) {
        if (i === j) continue;
        var ops = ['+', '-', '*', '/'];
        for (var o = 0; o < 4; o++) {
          var v = calc(items[i], items[j], ops[o]); if (!v) continue;
          if ((ops[o] === '+' || ops[o] === '*') && i > j) continue;
          var rest = []; for (var k = 0; k < items.length; k++) if (k !== i && k !== j) rest.push(items[k]);
          // new item appended at index i' = rest.length
          rest.push(v);
          rec(rest, steps.concat([{ a: i, b: j, op: ops[o], ni: rest.length - 1 }]));
          if (res.length >= limit) return;
        }
      }
    }
    rec(nums.map(function (v) { return mk(v, 1); }), []);
    return res[0] || null;
  }
  KP.logic = KP.logic || {};
  KP.logic.game24 = { STAGES: STAGES, puz: puz, solve: solve, calc: calc, mk: mk };

  KP.register('game24', {
    titleKey: 'g_game24', stages: STAGES,
    render: function (root, ctx) {
      var P = puz()[ctx.stage]; if (!P) { root.appendChild(KP.h('p', { class: 'statusbar', text: '—' })); return; }
      var qNo = 0, over = false;
      var status = KP.h('div', { class: 'statusbar v6status', 'data-g24-status': '1', text: KP.t('g24_prompt') });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-g24-chip': '1' });
      var msg = KP.v6.msg();
      var numsRow = KP.h('div', { class: 'v6row', 'data-g24-nums': '1' });
      var opsRow = KP.h('div', { class: 'v6row', 'data-g24-ops': '1' });
      var holder = KP.h('div');
      var items = [], history = [], selA = -1, selOp = null, solvedNow = false;
      ['+', '-', '×', '÷'].forEach(function (sym) {
        var op = { '×': '*', '÷': '/' }[sym] || sym;
        opsRow.appendChild(KP.v6.btn(sym, 'btn--ghost', { 'data-g24-op': op }, function () { pickOp(op); }));
      });
      root.appendChild(status); root.appendChild(chip); root.appendChild(msg); root.appendChild(numsRow); root.appendChild(opsRow);
      root.appendChild(KP.h('div', { class: 'v6row' }, [KP.v6.btn(KP.t('g24_undo'), 'btn--ghost', { 'data-g24-undo': '1' }, undo), KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })]));
      root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });

      function loadPuzzle() {
        var pz = P.puzzles[qNo];
        items = pz.nums.map(function (v) { return mk(v, 1); });
        history = []; selA = -1; selOp = null; solvedNow = false;
        KP.v6.setMsg(msg, KP.t('g24_prompt'));
        paint();
      }
      function show(v) { return v.d === 1 ? String(v.n) : (v.n + '/' + v.d); }
      function paint() {
        chip.textContent = KP.t('g24_chip', { n: items.length });
        numsRow.innerHTML = '';
        items.forEach(function (v, i) {
          var b = KP.v6.btn(show(v), i === selA ? 'btn--gold' : 'btn--ghost', { 'data-g24-num': String(i) }, function () { pickNum(i); });
          b.style.fontSize = '20px'; b.style.minWidth = '56px';
          numsRow.appendChild(b);
        });
        KP.logic.game24.live = { items: items.map(function (v) { return { n: v.n, d: v.d }; }), selA: selA, selOp: selOp, qNo: qNo, solved: over };
      }
      function pickNum(i) {
        if (over || solvedNow) return;
        if (selA < 0) { selA = i; KP.v6.sfx('click'); paint(); return; }
        if (selOp == null) { selA = i; paint(); return; }
        if (i === selA) { selA = -1; paint(); return; }
        var v = calc(items[selA], items[i], selOp);
        if (!v) { KP.v6.setMsg(msg, KP.t('v6_wrong'), true); return; }
        history.push(items.slice());
        var next = [];
        for (var k = 0; k < items.length; k++) if (k !== selA && k !== i) next.push(items[k]);
        next.push(v);
        items = next; selA = -1; selOp = null; KP.v6.sfx('bounce'); paint();
        if (items.length === 1 && items[0].n === 24 && items[0].d === 1) {
          solvedNow = true; KP.v6.sfx('win');
          if (qNo + 1 < P.puzzles.length) {
            KP.v6.setMsg(msg, KP.t('v6_good'));
            setTimeout(function () { if (over) return; qNo++; loadPuzzle(); }, 700);
          } else {
            over = true;
            KP.v6.win(holder, ctx, { title: KP.t('g24_win'), subKey: 'g24_winSub', vars: { n: qNo + 1 }, speak: KP.t('g24_win') });
          }
        }
      }
      function pickOp(op) { if (over || solvedNow) return; if (selA < 0) { KP.v6.setMsg(msg, KP.t('g24_pickOp')); return; } selOp = op; KP.v6.sfx('click'); paint(); }
      function undo() { if (over || solvedNow) return; if (!history.length) return; items = history.pop(); selA = -1; selOp = null; KP.v6.sfx('click'); paint(); }
      loadPuzzle();
    }
  });
})();


;/* eqmaker.js */
/* GAMEOK v6(pack3) — 수식 만들기 (연산 넣어 목표 숫자 만들기 · 3문제/단계 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ n: i });
  function puz() { return (KP.data && KP.data.v6puz && KP.data.v6puz.eqmaker) || []; }
  function evalOps(nums, ops) {
    // Keep fractions exact across products and quotients.
    var sumN = 0, sumD = 1, n = nums[0], d = 1;
    for (var i = 0; i < ops.length; i++) {
      var op = ops[i], v = nums[i + 1];
      if (op === '*') n *= v;
      else if (op === '/') {
        if (v === 0) return { val: NaN };
        d *= v;
      } else if (op === '+' || op === '-') {
        sumN = sumN * d + n * sumD; sumD *= d;
        n = op === '+' ? v : -v; d = 1;
      } else return { val: NaN };
    }
    return { val: (sumN * d + n * sumD) / (sumD * d) };
  }
  var SYM = { '+': '+', '-': '−', '*': '×', '/': '÷' };
  var ORDER = ['+', '-', '*', '/'];
  KP.logic = KP.logic || {};
  KP.logic.eqmaker = { STAGES: STAGES, puz: puz, evalOps: evalOps };

  KP.register('eqmaker', {
    titleKey: 'g_eqmaker', stages: STAGES,
    render: function (root, ctx) {
      var P = puz()[ctx.stage]; if (!P) { root.appendChild(KP.h('p', { class: 'statusbar', text: '—' })); return; }
      var qNo = 0, over = false, locked = false, ops = [], nums = [];
      var status = KP.h('div', { class: 'statusbar v6status', 'data-eq-status': '1' });
      var msg = KP.v6.msg();
      var row = KP.h('div', { class: 'v6row', 'data-eq-row': '1' });
      var checkBtn = KP.v6.btn(KP.t('eq_check'), 'btn--primary', { 'data-eq-check': '1' }, function () { checkEq(); });
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(row); root.appendChild(KP.h('div', { class: 'v6row' }, [checkBtn, KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })]));
      root.appendChild(msg); root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });
      function load() {
        locked = false; checkBtn.disabled = false;
        var pz = P.puzzles[qNo];
        nums = pz.nums.slice(); ops = new Array(nums.length - 1).fill('+');
        status.textContent = KP.t('eq_prompt', { t: pz.target });
        KP.v6.setMsg(msg, '');
        paint();
      }
      function paint() {
        row.innerHTML = '';
        nums.forEach(function (n, i) {
          row.appendChild(KP.h('div', { class: 'v6chip', 'data-eq-num': String(i), text: String(n), style: 'font-size:19px;min-width:40px;justify-content:center' }));
          if (i < nums.length - 1) {
            (function (ix) {
              var b = KP.v6.btn(SYM[ops[ix]], 'btn--gold', { 'data-eq-slot': String(ix) }, function () {
                if (over || locked) return; ops[ix] = ORDER[(ORDER.indexOf(ops[ix]) + 1) % 4]; KP.v6.sfx('click'); paint();
              });
              b.style.minWidth = '44px'; b.style.fontSize = '19px';
              row.appendChild(b);
            })(i);
          }
        });
        KP.logic.eqmaker.live = { nums: nums.slice(), ops: ops.slice(), qNo: qNo, solved: over };
      }
      function checkEq() {
        if (over || locked) return;
        var pz = P.puzzles[qNo];
        var r = evalOps(nums, ops);
        if (r.val === pz.target) {
          locked = true; checkBtn.disabled = true;
          KP.v6.sfx('win'); KP.v6.setMsg(msg, KP.t('v6_good'));
          if (qNo + 1 < P.puzzles.length) { setTimeout(function () { if (!over) { qNo++; load(); } }, 650); }
          else { over = true; KP.v6.win(holder, ctx, { title: KP.t('eq_win'), subKey: 'eq_winSub', vars: { t: pz.target }, speak: KP.t('eq_win') }); }
        } else { KP.v6.sfx('click'); KP.v6.setMsg(msg, KP.t('eq_bad', { t: pz.target }), true); }
      }
      load();
    }
  });
})();


;/* primes.js */
/* GAMEOK v6(pack3) — 소수 찾기 (4×4 → 7×7 · 합성수 함정 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var SIZES = [4, 4, 4, 4, 4, 4, 5, 5, 5, 5, 6, 6, 6, 6, 7, 7];
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ s: SIZES[i] });
  function puz() { return (KP.data && KP.data.v6puz && KP.data.v6puz.primes) || []; }
  function isPrime(v) { if (v < 2) return false; if (v % 2 === 0) return v === 2; for (var d = 3; d * d <= v; d += 2) if (v % d === 0) return false; return true; }
  KP.logic = KP.logic || {};
  KP.logic.primes = { STAGES: STAGES, puz: puz, isPrime: isPrime };

  KP.register('primes', {
    titleKey: 'g_primes', stages: STAGES,
    render: function (root, ctx) {
      var P = puz()[ctx.stage]; if (!P) { root.appendChild(KP.h('p', { class: 'statusbar', text: '—' })); return; }
      var s = P.s, total = P.prime.reduce(function (a, b) { return a + b; }, 0);
      var found = {}, lives = 3, over = false;
      var status = KP.h('div', { class: 'statusbar v6status', 'data-pr-status': '1', text: KP.t('prm_prompt') });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-pr-chip': '1' });
      var msg = KP.v6.msg();
      var grid = KP.h('div', { class: 'v6grid', 'data-pr-grid': '1' });
      grid.style.cssText = 'grid-template-columns:repeat(' + s + ',1fr);width:min(92vw,' + (s <= 5 ? 320 : (s === 6 ? 348 : 360)) + 'px)';
      var cells = [];
      for (var i = 0; i < s * s; i++) {
        (function (idx) {
          var b = KP.h('button', { class: 'v6cell', type: 'button', 'data-pr-cell': String(idx), text: String(P.nums[idx]) });
          b.addEventListener('click', function () { tap(idx); });
          grid.appendChild(b); cells.push(b);
        })(i);
      }
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(chip); root.appendChild(msg); root.appendChild(grid);
      root.appendChild(KP.h('div', { class: 'v6row' }, [KP.v6.btn(KP.t('v6_hint'), 'btn--ghost', { 'data-kn-hint': '1' }, hint), KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })]));
      root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });

      function countFound() { var c = 0; for (var k in found) if (found[k] === 1) c++; return c; }
      function paint() {
        chip.textContent = KP.t('prm_chip', { f: countFound(), t: total, l: lives });
        for (var i = 0; i < s * s; i++) {
          cells[i].className = 'v6cell' + (found[i] === 1 ? ' is-done' : '') + (found[i] === 2 ? ' is-bad' : '');
          cells[i].textContent = found[i] === 2 ? '✗' : (found[i] ? '✓' : String(P.nums[i]));
        }
        KP.logic.primes.live = { found: countFound(), lives: lives, over: over };
      }
      function tap(idx) {
        if (over || found[idx]) return;
        if (P.prime[idx]) {
          found[idx] = 1; KP.v6.sfx('gogo');
          if (countFound() === total) {
            over = true; paint(); status.textContent = KP.t('prm_win');
            KP.v6.win(holder, ctx, { title: KP.t('prm_win'), subKey: 'prm_winSub', vars: { t: total }, speak: KP.t('prm_win') });
            return;
          }
        } else {
          found[idx] = 2; lives--; KP.v6.sfx('lose');
          if (lives <= 0) {
            over = true; paint(); status.textContent = KP.t('prm_loseTitle');
            KP.v6.lose(holder, ctx, { title: KP.t('prm_loseTitle'), subKey: 'prm_loseSub', vars: { f: countFound(), t: total } });
            return;
          }
        }
        paint();
      }
      function hint() {
        if (over) return;
        for (var i = 0; i < s * s; i++) if (P.prime[i] && !found[i]) { found[i] = 1; break; }
        KP.v6.sfx('gogo');
        if (countFound() === total) {
          over = true; paint(); status.textContent = KP.t('prm_win');
          KP.v6.win(holder, ctx, { title: KP.t('prm_win'), subKey: 'prm_winSub', vars: { t: total }, speak: KP.t('prm_win') });
          return;
        }
        paint();
      }
      paint();
    }
  });
})();


;/* fracscale.js */
/* GAMEOK v6(pack3) — 분수 저울 (분수 비교·등식 · 3문제/단계 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ n: i });
  function puz() { return (KP.data && KP.data.v6puz && KP.data.v6puz.fracscale) || []; }
  KP.logic = KP.logic || {};
  KP.logic.fracscale = { STAGES: STAGES, puz: puz };

  KP.register('fracscale', {
    titleKey: 'g_fracscale', stages: STAGES,
    render: function (root, ctx) {
      var P = puz()[ctx.stage]; if (!P) { root.appendChild(KP.h('p', { class: 'statusbar', text: '—' })); return; }
      var qNo = 0, over = false, done = false;
      var status = KP.h('div', { class: 'statusbar v6status', 'data-fs-status': '1', text: KP.t('fs_prompt') });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-fs-chip': '1' });
      var msg = KP.v6.msg();
      var qBox = KP.h('div', { class: 'v6chip', 'data-fs-q': '1', style: 'font-size:24px;padding:12px 20px' });
      var optsBox = KP.h('div', { class: 'v6opts', 'data-fs-opts': '1' });
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(chip); root.appendChild(qBox); root.appendChild(optsBox); root.appendChild(msg); root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });

      function fracTxt(f) { return f[0] + '/' + f[1]; }
      function paint() {
        var q = P.qs[qNo];
        chip.textContent = KP.t('fs_chip', { i: qNo + 1, n: P.qs.length });
        if (q.kind === 'cmp') qBox.textContent = KP.t('fs_cmp', { l: fracTxt(q.l), r: fracTxt(q.r) });
        else qBox.textContent = '? / ' + q.l[1] + ' = ' + fracTxt(q.r);
        optsBox.innerHTML = '';
        q.opts.forEach(function (o, i) {
          var b = KP.h('button', { class: 'v6opt', type: 'button', 'data-fs-opt': String(i), text: String(o) });
          b.addEventListener('click', function () { answer(i, b); });
          optsBox.appendChild(b);
        });
        KP.logic.fracscale.live = { qNo: qNo, solved: over };
      }
      function answer(i, btn) {
        if (over || done) return;
        var q = P.qs[qNo];
        if (i === q.a) {
          done = true; btn.classList.add('is-ok'); KP.v6.sfx('gogo'); KP.v6.setMsg(msg, KP.t('v6_good'));
          if (qNo + 1 < P.qs.length) { qNo++; setTimeout(function () { if (over) return; done = false; KP.v6.setMsg(msg, ''); paint(); }, 620); }
          else { over = true; status.textContent = KP.t('fs_win'); KP.v6.win(holder, ctx, { title: KP.t('fs_win'), subKey: 'fs_winSub', vars: { n: P.qs.length }, speak: KP.t('fs_win') }); }
        } else {
          btn.classList.add('is-bad'); KP.v6.sfx('click'); KP.v6.setMsg(msg, KP.t('v6_wrong'), true);
        }
      }
      paint();
    }
  });
})();


;/* dominoes.js */
/* GAMEOK v6(pack3) — 도미노 합 퍼즐 (인접 두 칸 합 = 목표 · 4×4→6×8 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ n: i });
  function puz() { return (KP.data && KP.data.v6puz && KP.data.v6puz.dominoes) || []; }
  KP.logic = KP.logic || {};
  KP.logic.dominoes = { STAGES: STAGES, puz: puz };

  KP.register('dominoes', {
    titleKey: 'g_dominoes', stages: STAGES,
    render: function (root, ctx) {
      var P = puz()[ctx.stage]; if (!P) { root.appendChild(KP.h('p', { class: 'statusbar', text: '—' })); return; }
      var w = P.w, h = P.h, target = P.target, total = w * h / 2;
      var cover = new Array(w * h).fill(-1), pairs = [], sel = -1, over = false;
      var status = KP.h('div', { class: 'statusbar v6status', 'data-dm-status': '1', text: KP.t('dm_prompt', { t: target }) });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-dm-chip': '1' });
      var msg = KP.v6.msg();
      var grid = KP.h('div', { class: 'v6grid', 'data-dm-grid': '1' });
      grid.style.cssText = 'grid-template-columns:repeat(' + w + ',1fr);width:min(94vw,' + (w <= 4 ? 300 : (w === 6 ? 360 : 372)) + 'px);gap:2px';
      var cells = [];
      for (var i = 0; i < w * h; i++) {
        (function (idx) {
          var b = KP.h('button', { class: 'v6cell', type: 'button', 'data-dm-cell': String(idx), text: String(P.grid[idx]) });
          b.addEventListener('click', function () { tap(idx); });
          grid.appendChild(b); cells.push(b);
        })(i);
      }
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(chip); root.appendChild(msg); root.appendChild(grid);
      var undo = KP.v6.btn(KP.t('undo'), 'btn--ghost', { 'data-dm-undo': '1' }, function () { removePair(pairs.length - 1); });
      root.appendChild(KP.h('div', { class: 'v6row' }, [undo, KP.v6.btn(KP.t('v6_hint'), 'btn--ghost', { 'data-kn-hint': '1' }, hint), KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })]));
      root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });

      function adj(a, b) { var ra = Math.floor(a / w), ca = a % w, rb = Math.floor(b / w), cb = b % w; return Math.abs(ra - rb) + Math.abs(ca - cb) === 1; }
      function removePair(id) {
        if (over || id < 0) return;
        pairs.splice(id, 1); sel = -1; cover.fill(-1);
        pairs.forEach(function (pair, i) { cover[pair[0]] = 2 * i; cover[pair[1]] = 2 * i + 1; });
        KP.v6.setMsg(msg, ''); paint();
      }
      function paint() {
        undo.disabled = over || !pairs.length;
        chip.textContent = KP.t('dm_chip', { p: pairs.length, n: total, t: target });
        for (var i = 0; i < w * h; i++) {
          cells[i].className = 'v6cell' + (cover[i] >= 0 ? (cover[i] % 2 ? ' is-done' : ' is-hit') : '') + (i === sel ? ' is-sel' : '');
        }
        KP.logic.dominoes.live = { pairs: pairs.length, sel: sel, over: over };
      }
      function tap(idx) {
        if (over) return;
        if (cover[idx] >= 0) { removePair(Math.floor(cover[idx] / 2)); KP.v6.sfx('click'); return; }
        if (sel < 0) { sel = idx; KP.v6.sfx('click'); paint(); return; }
        if (sel === idx) { sel = -1; paint(); return; }
        if (adj(sel, idx) && P.grid[sel] + P.grid[idx] === target) {
          var id = pairs.length; cover[sel] = id * 2; cover[idx] = id * 2 + 1; pairs.push([sel, idx]);
          sel = -1; KP.v6.sfx('tile'); KP.v6.setMsg(msg, KP.t('v6_good')); paint();
          if (pairs.length === total) {
            over = true; paint(); status.textContent = KP.t('dm_win');
            KP.v6.win(holder, ctx, { title: KP.t('dm_win'), subKey: 'dm_winSub', vars: { n: total }, speak: KP.t('dm_win') });
          }
          return;
        }
        KP.v6.sfx('click'); KP.v6.setMsg(msg, KP.t('dm_bad', { t: target }), true);
        sel = idx; paint();
      }
      function hint() {
        if (over) return;
        for (var k = 0; k < P.sol.length; k++) {
          var a = P.sol[k][0], b = P.sol[k][1];
          if (cover[a] < 0 || cover[b] < 0) {
            if (cover[a] >= 0) removePair(Math.floor(cover[a] / 2));
            if (cover[b] >= 0) removePair(Math.floor(cover[b] / 2));
            var id = pairs.length; cover[a] = id * 2; cover[b] = id * 2 + 1; pairs.push([a, b]); sel = -1;
            KP.v6.sfx('gogo'); paint();
            if (pairs.length === total) {
              over = true; paint(); status.textContent = KP.t('dm_win');
              KP.v6.win(holder, ctx, { title: KP.t('dm_win'), subKey: 'dm_winSub', vars: { n: total }, speak: KP.t('dm_win') });
            }
            return;
          }
        }
      }
      paint();
    }
  });
})();


;/* tetravex.js */
/* GAMEOK v6(pack3) — 테트라벡스 (2×2 → 3×3 유일해 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ n: i });
  function puz() { return (KP.data && KP.data.v6puz && KP.data.v6puz.tetravex) || []; }
  function allMatch(P, placement) {
    var n = P.n, tiles = P.tiles;
    for (var pos = 0; pos < n * n; pos++) {
      if (placement[pos] == null || placement.indexOf(placement[pos]) !== pos || !tiles[placement[pos]]) return false;
      var r = Math.floor(pos / n), c = pos % n, t = tiles[placement[pos]].t;
      if (r > 0 && tiles[placement[pos - n]].t[2] !== t[0]) return false;
      if (c > 0 && tiles[placement[pos - 1]].t[1] !== t[3]) return false;
    }
    return true;
  }
  KP.logic = KP.logic || {};
  KP.logic.tetravex = { STAGES: STAGES, puz: puz, allMatch: allMatch };

  KP.register('tetravex', {
    titleKey: 'g_tetravex', stages: STAGES,
    render: function (root, ctx) {
      var P = puz()[ctx.stage]; if (!P) { root.appendChild(KP.h('p', { class: 'statusbar', text: '—' })); return; }
      var n = P.n, over = false, sel = null;
      var placement = new Array(n * n).fill(null), inTray = {};
      P.tiles.forEach(function (t) { inTray[t.id] = 1; });
      var status = KP.h('div', { class: 'statusbar v6status', 'data-tx-status': '1', text: KP.t('tx_prompt') });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-tx-chip': '1' });
      var msg = KP.v6.msg();
      var board = KP.h('div', { class: 'v6grid', 'data-tx-board': '1' });
      var cs = n === 3 ? 104 : 130;
      board.style.cssText = 'grid-template-columns:repeat(' + n + ',' + cs + 'px);width:auto;max-width:94vw;gap:4px';
      var tray = KP.h('div', { class: 'v6row', 'data-tx-tray': '1' });
      var holder = KP.h('div');

      function tileFace(t, small) {
        var box = KP.h('div');
        box.style.cssText = 'position:relative;width:100%;height:100%;display:flex;align-items:center;justify-content:center';
        var sz = small ? '10px' : '13px';
        var st = 'position:absolute;font-weight:900;color:#123329;font-size:' + sz;
        box.appendChild(KP.h('span', { text: String(t[0]), style: st + ';top:1px;left:50%;transform:translateX(-50%)' }));
        box.appendChild(KP.h('span', { text: String(t[1]), style: st + ';right:4px;top:50%;transform:translateY(-50%)' }));
        box.appendChild(KP.h('span', { text: String(t[2]), style: st + ';bottom:1px;left:50%;transform:translateX(-50%)' }));
        box.appendChild(KP.h('span', { text: String(t[3]), style: st + ';left:4px;top:50%;transform:translateY(-50%)' }));
        return box;
      }
      var bCells = [];
      for (var i = 0; i < n * n; i++) {
        (function (pos) {
          var b = KP.h('button', { type: 'button', class: 'v6cell', 'data-tx-cell': String(pos) });
          b.style.cssText = 'aspect-ratio:auto;height:' + cs + 'px;position:relative;background:#F7FBF9';
          b.addEventListener('click', function () { cellClick(pos); });
          board.appendChild(b); bCells.push(b);
        })(i);
      }
      var tBtns = {};
      P.tiles.forEach(function (t) {
        var b = KP.h('button', { type: 'button', class: 'v6cell', 'data-tx-tile': String(t.id) });
        b.style.cssText = 'width:66px;height:66px;aspect-ratio:auto;background:#FFF9E9;border-color:#C9951F';
        b.appendChild(tileFace(t.t, true));
        b.addEventListener('click', function () { if (over || !inTray[t.id]) return; sel = (sel === t.id ? null : t.id); KP.v6.sfx('click'); paint(); });
        tray.appendChild(b); tBtns[t.id] = b;
      });
      root.appendChild(status); root.appendChild(chip); root.appendChild(msg); root.appendChild(board); root.appendChild(tray);
      root.appendChild(KP.h('div', { class: 'v6row' }, [KP.v6.btn(KP.t('v6_hint'), 'btn--ghost', { 'data-kn-hint': '1' }, hint), KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })]));
      root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });

      function paint() {
        var placed = 0;
        for (var pos = 0; pos < n * n; pos++) {
          var b = bCells[pos];
          b.innerHTML = '';
          var tid = placement[pos];
          if (tid != null) { b.appendChild(tileFace(P.tiles[tid].t, false)); b.style.background = '#E8F6EF'; placed++; }
          else b.style.background = '#F7FBF9';
          b.className = 'v6cell' + (placement[pos] != null ? ' is-done' : '');
        }
        for (var k in tBtns) tBtns[k].style.display = inTray[k] ? '' : 'none';
        chip.textContent = KP.t('tx_chip', { p: placed, n: n * n });
        KP.logic.tetravex.live = { placement: placement.slice(), solved: over };
      }
      function cellClick(pos) {
        if (over) return;
        if (placement[pos] != null) { // take back
          inTray[placement[pos]] = 1; placement[pos] = null; KP.v6.sfx('click'); paint(); return;
        }
        if (sel == null) { KP.v6.setMsg(msg, KP.t('v6_pick'), true); return; }
        placement[pos] = sel; inTray[sel] = 0; sel = null; KP.v6.sfx('tile'); paint();
        if (placement.every(function (x) { return x != null; })) {
          if (allMatch(P, placement)) {
            over = true; paint(); status.textContent = KP.t('tx_win');
            KP.v6.win(holder, ctx, { title: KP.t('tx_win'), subKey: 'tx_winSub', vars: { n: n * n }, speak: KP.t('tx_win') });
          } else {
            KP.v6.sfx('lose'); KP.v6.setMsg(msg, KP.t('tx_bad'), true);
          }
        }
      }
      function hint() {
        if (over) return;
        for (var pos = 0; pos < n * n; pos++) {
          var want = P.sol[pos];
          if (placement[pos] !== want) {
            var old = placement.indexOf(want);
            if (old >= 0) placement[old] = null;
            if (placement[pos] != null) inTray[placement[pos]] = 1;
            placement[pos] = want; inTray[want] = 0; sel = null;
            KP.v6.sfx('gogo'); paint();
            if (placement.every(function (x) { return x != null; }) && allMatch(P, placement)) {
              over = true; paint(); status.textContent = KP.t('tx_win');
              KP.v6.win(holder, ctx, { title: KP.t('tx_win'), subKey: 'tx_winSub', vars: { n: n * n }, speak: KP.t('tx_win') });
            }
            return;
          }
        }
      }
      paint();
    }
  });
})();


;/* hangman.js */
/* GAMEOK v6(pack3) — 행맨 (낱말 맞히기 · 4개국 어휘 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var CH = [9, 9, 9, 8, 8, 8, 8, 7, 7, 7, 6, 6, 6, 5, 5, 5];
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ ch: CH[i] });
  function data() { return (KP.data && KP.data.v6banks && KP.data.v6banks.hangman) || { stages: [] }; }
  function poolFor(stage, idx) {
    // letters of word + decoy chars from other stage words (deterministic-ish)
    var st = data().stages, word = st[idx].w, chars = Array.from(word), set = {};
    chars.forEach(function (c) { set[c] = 1; });
    var decoys = [];
    for (var k = 1; k < st.length && decoys.length < 6; k++) {
      var other = Array.from(st[(idx + k * 3) % st.length].w);
      for (var j = other.length - 1; j >= 0 && decoys.length < 6; j--) if (!set[other[j]] && decoys.indexOf(other[j]) < 0) decoys.push(other[j]);
    }
    var all = Object.keys(set).concat(decoys);
    return all;
  }
  KP.logic = KP.logic || {};
  KP.logic.hangman = { STAGES: STAGES, data: data, poolFor: poolFor };

  KP.register('hangman', {
    titleKey: 'g_hangman', stages: STAGES,
    render: function (root, ctx) {
      var S = data().stages[ctx.stage]; if (!S) { root.appendChild(KP.h('p', { class: 'statusbar', text: '—' })); return; }
      var word = S.w, chars = Array.from(word), n = chars.length;
      var revealed = new Array(n).fill(false), used = {}, chances = STAGES[ctx.stage].ch, over = false;
      var status = KP.h('div', { class: 'statusbar v6status', 'data-hm-status': '1', text: KP.t('hm_prompt', { h: S.h }) });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-hm-chip': '1' });
      var msg = KP.v6.msg();
      var wordRow = KP.h('div', { class: 'v6hand', 'data-hm-word': '1' });
      var poolRow = KP.h('div', { class: 'v6row', 'data-hm-pool': '1' });
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(chip); root.appendChild(msg); root.appendChild(wordRow); root.appendChild(poolRow);
      root.appendChild(KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); }));
      root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });
      var pool = KP.v6.shuffle(poolFor(ctx.stage, ctx.stage));

      function paint() {
        chip.textContent = KP.t('hm_chip', { l: chances });
        wordRow.innerHTML = '';
        chars.forEach(function (c, i) {
          var bx = KP.h('div', { class: 'v6cell' + (revealed[i] ? ' is-done' : ''), 'data-hm-box': String(i) });
          bx.style.cssText = 'width:42px;height:52px;aspect-ratio:auto;font-size:22px';
          bx.textContent = revealed[i] ? c : '＿';
          wordRow.appendChild(bx);
        });
        poolRow.innerHTML = '';
        pool.forEach(function (c) {
          var b = KP.v6.btn(c, used[c] === 'ok' ? 'btn--green' : (used[c] === 'bad' ? 'v6btn btn--ghost' : 'btn--ghost'), { 'data-hm-letter': c }, function () { guess(c); });
          if (used[c] === 'bad') b.disabled = true;
          if (over || used[c] === 'ok') b.disabled = true;
          poolRow.appendChild(b);
        });
        KP.logic.hangman.live = { chances: chances, revealed: revealed.slice(), over: over };
      }
      function guess(c) {
        if (over || used[c]) return;
        if (chars.indexOf(c) >= 0) {
          used[c] = 'ok'; chars.forEach(function (x, i) { if (x === c) revealed[i] = true; }); KP.v6.sfx('gogo');
          KP.v6.setMsg(msg, KP.t('v6_good'));
          if (revealed.every(function (x) { return x; })) {
            over = true; paint(); status.textContent = KP.t('hm_win');
            KP.v6.win(holder, ctx, { title: KP.t('hm_win'), subKey: 'hm_winSub', vars: { l: chances, w: word }, speak: KP.t('hm_win') });
            return;
          }
        } else {
          used[c] = 'bad'; chances--; KP.v6.sfx('click'); KP.v6.setMsg(msg, KP.t('hm_wrong') + ' (' + chances + ')', true);
          if (chances <= 0) {
            over = true; paint(); status.textContent = KP.t('hm_loseTitle');
            KP.v6.lose(holder, ctx, { title: KP.t('hm_loseTitle'), subKey: 'hm_loseSub', vars: { w: word } });
            return;
          }
        }
        paint();
      }
      paint();
    }
  });
})();


;/* wordsearch.js */
/* GAMEOK v6(pack3) — 워드서치 (6×6 → 12×12 · 낱말 찾기 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ n: i });
  function data() { return (KP.data && KP.data.v6banks && KP.data.v6banks.wordsearch) || { stages: [] }; }
  function lineCells(sr, sc, er, ec) {
    var dr = Math.sign(er - sr), dc = Math.sign(ec - sc);
    if (sr !== er && sc !== ec && Math.abs(er - sr) !== Math.abs(ec - sc)) return null;
    var out = [], r = sr, c = sc, guard = 0;
    while (guard++ < 30) { out.push([r, c]); if (r === er && c === ec) break; r += dr; c += dc; }
    return out;
  }
  KP.logic = KP.logic || {};
  KP.logic.wordsearch = { STAGES: STAGES, data: data, lineCells: lineCells };

  KP.register('wordsearch', {
    titleKey: 'g_wordsearch', stages: STAGES,
    render: function (root, ctx) {
      var S = data().stages[ctx.stage]; if (!S) { root.appendChild(KP.h('p', { class: 'statusbar', text: '—' })); return; }
      var size = S.size, g = S.grid.map(function (row) { return Array.from(row); });
      var words = S.words, found = new Array(words.length).fill(false), sel = null, over = false;
      var foundCell = {};
      var status = KP.h('div', { class: 'statusbar v6status', 'data-w6s-status': '1', text: KP.t('w6s_prompt', { s: size, n: words.length }) });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-w6s-chip': '1' });
      var msg = KP.v6.msg();
      var grid = KP.h('div', { class: 'v6grid', 'data-w6s-grid': '1' });
      grid.style.cssText = 'grid-template-columns:repeat(' + size + ',1fr);width:min(94vw,' + (size <= 8 ? 348 : (size <= 10 ? 364 : 372)) + 'px);gap:2px';
      var cells = [];
      for (var r = 0; r < size; r++) for (var c = 0; c < size; c++) {
        (function (rr, cc) {
          var idx = rr * size + cc;
          var b = KP.h('button', { type: 'button', class: 'v6cell', 'data-w6s-cell': String(idx), text: g[rr][cc] });
          b.style.fontSize = size >= 10 ? 'clamp(11px,3.2vw,16px)' : '';
          b.addEventListener('click', function () { tap(rr, cc); });
          grid.appendChild(b); cells.push(b);
        })(r, c);
      }
      var wordList = KP.h('div', { class: 'v6row', 'data-w6s-words': '1' });
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(chip); root.appendChild(msg); root.appendChild(grid); root.appendChild(wordList);
      root.appendChild(KP.h('div', { class: 'v6row' }, [KP.v6.btn(KP.t('v6_hint'), 'btn--ghost', { 'data-kn-hint': '1' }, hint), KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })]));
      root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });
      function paint() {
        var f = 0;
        for (var i = 0; i < found.length; i++) if (found[i]) f++;
        chip.textContent = KP.t('w6s_chip', { f: f, n: words.length });
        for (var k = 0; k < cells.length; k++) cells[k].className = 'v6cell' + (foundCell[k] ? ' is-done' : '') + (sel === k ? ' is-sel' : '');
        wordList.innerHTML = '';
        words.forEach(function (w, i) { wordList.appendChild(KP.h('span', { class: 'v6chip', style: 'text-decoration:' + (found[i] ? 'line-through' : 'none'), text: w.w })); });
        KP.logic.wordsearch.live = { found: found.slice(), sel: sel, over: over };
      }
      function tap(r, c) {
        if (over) return;
        var idx = r * size + c;
        if (sel == null) { sel = idx; KP.v6.sfx('click'); paint(); return; }
        if (sel === idx) { sel = null; paint(); return; }
        var sr = Math.floor(sel / size), sc = sel % size;
        var line = lineCells(sr, sc, r, c);
        var hit = -1;
        if (line) {
          var str = line.map(function (p) { return g[p[0]][p[1]]; }).join('');
          var rev = line.map(function (p) { return g[p[0]][p[1]]; }).reverse().join('');
          for (var i = 0; i < words.length; i++) {
            if (found[i]) continue;
            if (words[i].w === str || words[i].w === rev) { hit = i; break; }
          }
        }
        if (hit >= 0) {
          found[hit] = true;
          line.forEach(function (p) { foundCell[p[0] * size + p[1]] = 1; });
          sel = null; KP.v6.sfx('gogo'); KP.v6.setMsg(msg, KP.t('w6s_found')); paint();
          if (found.every(function (x) { return x; })) {
            over = true; status.textContent = KP.t('w6s_win');
            KP.v6.win(holder, ctx, { title: KP.t('w6s_win'), subKey: 'w6s_winSub', vars: { n: words.length }, speak: KP.t('w6s_win') });
          }
        } else {
          sel = idx; KP.v6.sfx('click'); paint();
        }
      }
      function hint() {
        if (over) return;
        for (var i = 0; i < words.length; i++) {
          if (found[i]) continue;
          var w = words[i];
          foundCell[w.r * size + w.c] = 2;
          for (var k = 0; k < cells.length; k++) if (foundCell[k] === 2) cells[k].classList.add('is-hit');
          KP.v6.sfx('gogo'); KP.v6.setMsg(msg, KP.t('w6s_hint'));
          return;
        }
      }
      paint();
    }
  });
})();


;/* chosung.js */
/* GAMEOK v6(pack3) — 초성·첫글자 퀴즈 (4개국 어휘 · 3문제/단계 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ n: i });
  function data() { return (KP.data && KP.data.v6banks && KP.data.v6banks.chosung) || { stages: [] }; }
  KP.logic = KP.logic || {};
  KP.logic.chosung = { STAGES: STAGES, data: data };

  KP.register('chosung', {
    titleKey: 'g_chosung', stages: STAGES,
    render: function (root, ctx) {
      var S = data().stages[ctx.stage]; if (!S) { root.appendChild(KP.h('p', { class: 'statusbar', text: '—' })); return; }
      var qs = S.qs, qi = 0, locked = false, over = false;
      var status = KP.h('div', { class: 'statusbar v6status', 'data-cs-status': '1', text: KP.t('cs_prompt') });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-cs-chip': '1' });
      var msg = KP.v6.msg();
      var qBox = KP.h('div', { class: 'v6chip', 'data-cs-q': '1', style: 'font-size:26px;padding:12px 20px' });
      var hBox = KP.h('div', { class: 'v6note', 'data-cs-hint': '1' });
      var opts = KP.h('div', { class: 'v6opts', 'data-cs-opts': '1' });
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(chip); root.appendChild(qBox); root.appendChild(hBox); root.appendChild(opts); root.appendChild(msg); root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });
      function paint() {
        var q = qs[qi];
        chip.textContent = KP.t('cs_chip', { i: qi + 1, n: qs.length });
        qBox.textContent = q.q;
        hBox.textContent = '💡 ' + q.h;
        opts.innerHTML = '';
        q.opts.forEach(function (o, i) {
          var b = KP.h('button', { class: 'v6opt', type: 'button', 'data-cs-opt': String(i), text: o });
          b.addEventListener('click', function () { pick(i, b); });
          opts.appendChild(b);
        });
        KP.logic.chosung.live = { qi: qi, a: q.a, solved: over };
      }
      function pick(i, btn) {
        if (over || locked) return;
        var q = qs[qi];
        if (i === q.a) {
          locked = true; btn.classList.add('is-ok'); KP.v6.sfx('gogo'); KP.v6.setMsg(msg, KP.t('v6_good'));
          if (qi + 1 < qs.length) { qi++; setTimeout(function () { if (over) return; locked = false; KP.v6.setMsg(msg, ''); paint(); }, 560); }
          else { over = true; status.textContent = KP.t('cs_win'); KP.v6.win(holder, ctx, { title: KP.t('cs_win'), subKey: 'cs_winSub', vars: { n: qs.length }, speak: KP.t('cs_win') }); }
        } else { btn.classList.add('is-bad'); KP.v6.sfx('click'); KP.v6.setMsg(msg, KP.t('v6_wrong'), true); }
      }
      paint();
    }
  });
})();


;/* busu.js */
/* GAMEOK v6(pack3) — 부수·어원 퀴즈 (4개국 교양 어휘 · 3문제/단계 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ n: i });
  function data() { return (KP.data && KP.data.v6banks && KP.data.v6banks.busu) || { stages: [], title: '' }; }
  KP.logic = KP.logic || {};
  KP.logic.busu = { STAGES: STAGES, data: data };

  KP.register('busu', {
    titleKey: 'g_busu', stages: STAGES,
    render: function (root, ctx) {
      var D = data(), S = D.stages[ctx.stage]; if (!S) { root.appendChild(KP.h('p', { class: 'statusbar', text: '—' })); return; }
      var qs = S.qs, qi = 0, locked = false, over = false;
      var status = KP.h('div', { class: 'statusbar v6status', 'data-bu-status': '1', text: D.title || KP.t('bu_prompt', { q: '' }) });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-bu-chip': '1' });
      var msg = KP.v6.msg();
      var qBox = KP.h('div', { class: 'v6chip', 'data-bu-q': '1', style: 'font-size:30px;padding:12px 22px' });
      var opts = KP.h('div', { class: 'v6opts', 'data-bu-opts': '1' });
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(chip); root.appendChild(qBox); root.appendChild(opts); root.appendChild(msg); root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });
      function paint() {
        var q = qs[qi];
        chip.textContent = KP.t('bu_chip', { i: qi + 1, n: qs.length });
        qBox.textContent = KP.t('bu_prompt', { q: q.q });
        opts.innerHTML = '';
        q.opts.forEach(function (o, i) {
          var b = KP.h('button', { class: 'v6opt', type: 'button', 'data-bu-opt': String(i), text: o });
          b.addEventListener('click', function () { pick(i, b); });
          opts.appendChild(b);
        });
        KP.logic.busu.live = { qi: qi, a: q.a, solved: over };
      }
      function pick(i, btn) {
        if (over || locked) return;
        var q = qs[qi];
        if (i === q.a) {
          locked = true; btn.classList.add('is-ok'); KP.v6.sfx('gogo'); KP.v6.setMsg(msg, KP.t('v6_good'));
          if (qi + 1 < qs.length) { qi++; setTimeout(function () { if (over) return; locked = false; KP.v6.setMsg(msg, ''); paint(); }, 560); }
          else { over = true; status.textContent = KP.t('bu_win'); KP.v6.win(holder, ctx, { title: KP.t('bu_win'), subKey: 'bu_winSub', vars: { n: qs.length }, speak: KP.t('bu_win') }); }
        } else { btn.classList.add('is-bad'); KP.v6.sfx('click'); KP.v6.setMsg(msg, KP.t('v6_wrong'), true); }
      }
      paint();
    }
  });
})();


;/* engquiz.js */
/* GAMEOK v6(pack3) — 영단어·어휘 퀴즈 (4개국 현지어 · 2문제/단계 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ n: i });
  function data() { return (KP.data && KP.data.v6banks && KP.data.v6banks.engquiz) || { stages: [] }; }
  KP.logic = KP.logic || {};
  KP.logic.engquiz = { STAGES: STAGES, data: data };

  KP.register('engquiz', {
    titleKey: 'g_engquiz', stages: STAGES,
    render: function (root, ctx) {
      var S = data().stages[ctx.stage]; if (!S) { root.appendChild(KP.h('p', { class: 'statusbar', text: '—' })); return; }
      var qs = S.qs, qi = 0, locked = false, over = false;
      var status = KP.h('div', { class: 'statusbar v6status', 'data-eqz-status': '1', text: KP.t('eqz_prompt', { q: '' }) });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-eqz-chip': '1' });
      var msg = KP.v6.msg();
      var qBox = KP.h('div', { class: 'v6chip', 'data-eqz-q': '1', style: 'font-size:27px;padding:12px 22px' });
      var opts = KP.h('div', { class: 'v6opts', 'data-eqz-opts': '1' });
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(chip); root.appendChild(qBox); root.appendChild(opts); root.appendChild(msg); root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });
      function paint() {
        var q = qs[qi];
        chip.textContent = KP.t('eqz_chip', { i: qi + 1, n: qs.length });
        qBox.textContent = KP.t('eqz_prompt', { q: q.q });
        opts.innerHTML = '';
        q.opts.forEach(function (o, i) {
          var b = KP.h('button', { class: 'v6opt', type: 'button', 'data-eqz-opt': String(i), text: o });
          b.addEventListener('click', function () { pick(i, b); });
          opts.appendChild(b);
        });
        KP.logic.engquiz.live = { qi: qi, a: q.a, solved: over };
      }
      function pick(i, btn) {
        if (over || locked) return;
        var q = qs[qi];
        if (i === q.a) {
          locked = true; btn.classList.add('is-ok'); KP.v6.sfx('gogo'); KP.v6.setMsg(msg, KP.t('v6_good'));
          if (qi + 1 < qs.length) { qi++; setTimeout(function () { if (over) return; locked = false; KP.v6.setMsg(msg, ''); paint(); }, 560); }
          else { over = true; status.textContent = KP.t('eqz_win'); KP.v6.win(holder, ctx, { title: KP.t('eqz_win'), subKey: 'eqz_winSub', vars: { n: qs.length }, speak: KP.t('eqz_win') }); }
        } else { btn.classList.add('is-bad'); KP.v6.sfx('click'); KP.v6.setMsg(msg, KP.t('v6_wrong'), true); }
      }
      paint();
    }
  });
})();


;/* idiommatch.js */
/* GAMEOK v6(pack3) — 고전어·사자성어 짝맞추기 (4~8쌍 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ n: i });
  function data() { return (KP.data && KP.data.v6banks && KP.data.v6banks.idiommatch) || { stages: [] }; }
  KP.logic = KP.logic || {};
  KP.logic.idiommatch = { STAGES: STAGES, data: data };

  KP.register('idiommatch', {
    titleKey: 'g_idiommatch', stages: STAGES,
    render: function (root, ctx) {
      var S = data().stages[ctx.stage]; if (!S) { root.appendChild(KP.h('p', { class: 'statusbar', text: '—' })); return; }
      var left = S.left, right = S.right.slice();
      // deterministic shuffle right column
      var rnd = KP.rng(72000 + ctx.stage * 181 + 43);
      for (var i = right.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = right[i]; right[i] = right[j]; right[j] = t; }
      var matched = {}, selL = -1, selR = -1, over = false, wrong = 0;
      var status = KP.h('div', { class: 'statusbar v6status', 'data-im-status': '1', text: KP.t('im_prompt') });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-im-chip': '1' });
      var msg = KP.v6.msg();
      var lBox = KP.h('div', { class: 'v6opts', 'data-im-left': '1', style: 'grid-template-columns:1fr;max-width:440px' });
      var rBox = KP.h('div', { class: 'v6opts', 'data-im-right': '1', style: 'grid-template-columns:1fr;max-width:440px' });
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(chip); root.appendChild(msg);
      root.appendChild(KP.h('div', { class: 'v6row', style: 'align-items:flex-start;gap:8px;flex-wrap:nowrap' }, [lBox, rBox]));
      root.appendChild(KP.h('div', { class: 'v6row' }, [KP.v6.btn(KP.t('v6_again'), 'btn--ghost', { 'data-kn-restart': '1' }, function () { ctx.restart(); })]));
      root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });
      function paint() {
        var m = 0; for (var k in matched) if (matched[k]) m++;
        chip.textContent = KP.t('im_chip', { m: m, n: left.length });
        lBox.innerHTML = ''; rBox.innerHTML = '';
        left.forEach(function (x, ix) {
          var b = KP.h('button', { class: 'v6opt' + (matched[x.k] ? ' is-ok' : (selL === ix ? ' is-on' : '')), type: 'button', 'data-im-l': String(ix), text: x.t });
          b.addEventListener('click', function () { if (over || matched[x.k]) return; selL = ix; KP.v6.sfx('click'); tryMatch(); paint(); });
          lBox.appendChild(b);
        });
        right.forEach(function (x, ix) {
          var b = KP.h('button', { class: 'v6opt' + (matched[x.k] ? ' is-ok' : (selR === ix ? ' is-on' : '')), type: 'button', 'data-im-r': String(ix), text: x.t });
          b.addEventListener('click', function () { if (over || matched[x.k]) return; selR = ix; KP.v6.sfx('click'); tryMatch(); paint(); });
          rBox.appendChild(b);
        });
        KP.logic.idiommatch.live = { matched: Object.keys(matched).length, over: over };
      }
      function tryMatch() {
        if (selL < 0 || selR < 0) return;
        var kl = left[selL].k, kr = right[selR].k;
        if (kl === kr) {
          matched[kl] = 1; selL = -1; selR = -1; KP.v6.sfx('gogo'); KP.v6.setMsg(msg, KP.t('v6_good'));
          var m = 0; for (var k in matched) if (matched[k]) m++;
          if (m === left.length) {
            over = true; status.textContent = KP.t('im_win');
            KP.v6.win(holder, ctx, { title: KP.t('im_win'), subKey: 'im_winSub', vars: { n: left.length }, speak: KP.t('im_win') });
          }
        } else { wrong++; selL = -1; selR = -1; KP.v6.sfx('click'); KP.v6.setMsg(msg, KP.t('v6_wrong'), true); }
      }
      paint();
    }
  });
})();


;/* wordfill.js */
/* GAMEOK v6(pack3) — 문장 빈칸 완성 (문맥에 맞는 낱말 고르기 · 2문제/단계 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ n: i });
  function data() { return (KP.data && KP.data.v6banks && KP.data.v6banks.wordfill) || { stages: [] }; }
  KP.logic = KP.logic || {};
  KP.logic.wordfill = { STAGES: STAGES, data: data };

  KP.register('wordfill', {
    titleKey: 'g_wordfill', stages: STAGES,
    render: function (root, ctx) {
      var S = data().stages[ctx.stage]; if (!S) { root.appendChild(KP.h('p', { class: 'statusbar', text: '—' })); return; }
      var qs = S.qs, qi = 0, locked = false, over = false;
      var status = KP.h('div', { class: 'statusbar v6status', 'data-wf-status': '1', text: KP.t('wf_prompt') });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-wf-chip': '1' });
      var msg = KP.v6.msg();
      var qBox = KP.h('div', { class: 'v6chip', 'data-wf-q': '1', style: 'font-size:17px;padding:13px 16px;line-height:1.5;text-align:center;max-width:480px' });
      var opts = KP.h('div', { class: 'v6opts', 'data-wf-opts': '1' });
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(chip); root.appendChild(qBox); root.appendChild(opts); root.appendChild(msg); root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });
      function paint() {
        var q = qs[qi];
        chip.textContent = KP.t('wf_chip', { i: qi + 1, n: qs.length });
        qBox.textContent = q.s;
        opts.innerHTML = '';
        q.opts.forEach(function (o, i) {
          var b = KP.h('button', { class: 'v6opt', type: 'button', 'data-wf-opt': String(i), text: o });
          b.addEventListener('click', function () { pick(i, b); });
          opts.appendChild(b);
        });
        KP.logic.wordfill.live = { qi: qi, a: q.a, solved: over };
      }
      function pick(i, btn) {
        if (over || locked) return;
        var q = qs[qi];
        if (i === q.a) {
          locked = true; btn.classList.add('is-ok'); KP.v6.sfx('gogo'); KP.v6.setMsg(msg, KP.t('v6_good'));
          if (qi + 1 < qs.length) { qi++; setTimeout(function () { if (over) return; locked = false; KP.v6.setMsg(msg, ''); paint(); }, 560); }
          else { over = true; status.textContent = KP.t('wf_win'); KP.v6.win(holder, ctx, { title: KP.t('wf_win'), subKey: 'wf_winSub', vars: { n: qs.length }, speak: KP.t('wf_win') }); }
        } else { btn.classList.add('is-bad'); KP.v6.sfx('click'); KP.v6.setMsg(msg, KP.t('v6_wrong'), true); }
      }
      paint();
    }
  });
})();


;/* wordchain.js */
/* GAMEOK v6(pack3) — 끝말잇기 AI (4개국 현지어 낱말 사슬 · 목숨 3 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ lives: 3 });
  function data() { return (KP.data && KP.data.v6banks && KP.data.v6banks.wordchain) || { stages: [] }; }
  function isChained(a, b) {
    var A = Array.from(a), B = Array.from(b);
    if (!A.length || !B.length) return false;
    return A[A.length - 1].toLowerCase() === B[0].toLowerCase();
  }
  KP.logic = KP.logic || {};
  KP.logic.wordchain = { STAGES: STAGES, data: data, isChained: isChained };

  KP.register('wordchain', {
    titleKey: 'g_wordchain', stages: STAGES,
    render: function (root, ctx) {
      var S = data().stages[ctx.stage]; if (!S) { root.appendChild(KP.h('p', { class: 'statusbar', text: '—' })); return; }
      var seq = S.seq, decoys = S.decoys, pos = 0, lives = 3, over = false, locked = false;
      var rnd = KP.rng(73000 + ctx.stage * 191 + 47);
      var status = KP.h('div', { class: 'statusbar v6status', 'data-wc-status': '1' });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-wc-chip': '1' });
      var msg = KP.v6.msg();
      var chainBox = KP.h('div', { class: 'v6row', 'data-wc-chain': '1' });
      var opts = KP.h('div', { class: 'v6opts', 'data-wc-opts': '1' });
      var holder = KP.h('div');
      root.appendChild(status); root.appendChild(chip); root.appendChild(chainBox); root.appendChild(opts); root.appendChild(msg); root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });

      function paint() {
        chip.textContent = KP.t('wc_chip', { l: lives, n: seq.length - 1 });
        chainBox.innerHTML = '';
        for (var i = 0; i <= pos; i++) chainBox.appendChild(KP.h('span', { class: 'v6chip', style: 'background:' + (i % 2 ? '#FFE29A' : '#E8F3EF') + ';color:#123329;font-size:15px', text: seq[i] }));
        opts.innerHTML = '';
        if (pos >= seq.length - 1) {
          status.textContent = KP.t('wc_done');
          over = true;
          KP.v6.win(holder, ctx, { title: KP.t('wc_win'), subKey: 'wc_winSub', vars: { n: seq.length, l: lives }, speak: KP.t('wc_win') });
          return;
        }
        var need = seq[pos + 1];
        var cand = [need];
        var lastCh = seq[pos].slice(-1).toLowerCase();
        var pool = decoys.filter(function (d) { return seq.indexOf(d) < 0 && d !== need && d.slice(0, 1).toLowerCase() !== lastCh; });
        if (pool.length < 3) pool = pool.concat(decoys.filter(function (d) { return pool.indexOf(d) < 0 && seq.indexOf(d) < 0 && d !== need; }));
        for (var k = pool.length - 1; k > 0; k--) { var j = Math.floor(rnd() * (k + 1)); var t = pool[k]; pool[k] = pool[j]; pool[j] = t; }
        pool.slice(0, 3).forEach(function (d) { cand.push(d); });
        for (var m = cand.length - 1; m > 0; m--) { var j2 = Math.floor(rnd() * (m + 1)); var t2 = cand[m]; cand[m] = cand[j2]; cand[j2] = t2; }
        status.textContent = KP.t('wc_prompt', { w: seq[pos] });
        cand.forEach(function (c, i) {
          var b = KP.h('button', { class: 'v6opt', type: 'button', 'data-wc-opt': String(i), text: c });
          b.addEventListener('click', function () { pick(c, b); });
          opts.appendChild(b);
        });
        KP.logic.wordchain.live = { pos: pos, lives: lives, seq: seq.slice(), next: need, over: over };
      }
      function pick(word, btn) {
        if (over || locked) return;
        var need = seq[pos + 1];
        if (word === need && isChained(seq[pos], word)) {
          pos++;
          KP.v6.sfx('gogo'); KP.v6.setMsg(msg, KP.t('v6_good'));
          // AI가 다음 말을 이어 놓음
          if (pos < seq.length - 1) { pos++; locked = true; paint(); setTimeout(function () { if (over) return; locked = false; KP.v6.sfx('tile'); paint(); }, 520); return; }
          paint(); return;
        }
        // 틀렸지만 끝글자가 이어지면 통과? → 오답은 목숨 -1
        btn.classList.add('is-bad'); lives--; KP.v6.sfx('click');
        KP.v6.setMsg(msg, isChained(seq[pos], word) ? KP.t('wc_wrong') : KP.t('wc_notChain'), true);
        chip.textContent = KP.t('wc_chip', { l: lives, n: seq.length - 1 });
        if (lives <= 0) {
          over = true; status.textContent = KP.t('wc_loseTitle');
          KP.v6.lose(holder, ctx, { title: KP.t('wc_loseTitle'), subKey: 'wc_loseSub', vars: { n: pos } });
        }
      }
      paint();
    }
  });
})();


;/* typing.js */
/* GAMEOK v6(pack3) — 타자 스피드 (4개국 문장 정확히 치기 · 16단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var STAGES = []; for (var i = 0; i < 16; i++) STAGES.push({ n: i });
  function data() { return (KP.data && KP.data.v6banks && KP.data.v6banks.typing) || { stages: [] }; }
  KP.logic = KP.logic || {};
  KP.logic.typing = { STAGES: STAGES, data: data };

  KP.register('typing', {
    titleKey: 'g_typing', stages: STAGES,
    render: function (root, ctx) {
      var S = data().stages[ctx.stage]; if (!S) { root.appendChild(KP.h('p', { class: 'statusbar', text: '—' })); return; }
      var text = S.text, chars = Array.from(text), over = false, started = 0, timerId = null, modalBase = 0;
      var status = KP.h('div', { class: 'statusbar v6status', 'data-ty-status': '1', text: KP.t('ty_prompt') });
      var chip = KP.h('div', { class: 'v5chip v6chip', 'data-ty-chip': '1' });
      var msg = KP.v6.msg();
      var target = KP.h('div', { 'data-ty-text': '1' });
      target.style.cssText = 'font-size:20px;font-weight:900;line-height:1.9;letter-spacing:1px;background:#FFFFFF;border:2px solid #123329;border-radius:14px;padding:12px 14px;max-width:520px;width:100%;text-align:center;word-break:break-word';
      var input = KP.h('input', { type: 'text', class: 'v6btn', 'data-ty-input': '1', placeholder: KP.t('ty_placeholder'), inputmode: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' });
      input.style.cssText = 'width:100%;max-width:520px;font-size:18px;padding:12px;text-align:center;font-weight:800;border:2px solid #0E7C66;border-radius:14px;background:#FFFDF5;color:#123329';
      var bar = KP.h('div', { class: 'v6timer' }, [KP.h('div', { class: 'v6timer__fill', style: 'width:0%' })]);
      var holder = KP.h('div');
      var wrap = KP.h('div', { class: 'v6wrap' }, [target, bar, input, msg, holder]);
      root.appendChild(status); root.appendChild(chip); root.appendChild(wrap);
      ctx.onCleanup(function () { over = true; if (timerId) clearInterval(timerId); });

      function paint() {
        var val = Array.from(input.value || '');
        target.innerHTML = '';
        chars.forEach(function (c, i) {
          var sp = KP.h('span', { text: c === ' ' ? '␣' : c });
          sp.style.color = i < val.length ? (val[i] === c ? '#1E8449' : '#C0392B') : '#123329';
          if (i < val.length && val[i] !== c) sp.style.background = '#FDE2DE';
          target.appendChild(sp);
        });
        var correct = 0; for (var i = 0; i < Math.min(val.length, chars.length); i++) if (val[i] === chars[i]) correct++;
        var pct = Math.round(correct / Math.max(chars.length, val.length, 1) * 100);
        bar.firstChild.style.width = pct + '%';
        /* KORENART-GAMEPAUSE-20261224 — 모달이 열려 있던 시간은 타자 속도 계산에서 뺀다 */
        var modalShift = (window.KP && KP.modalPausedMs) ? (KP.modalPausedMs() - modalBase) : 0;
        var secs = started ? Math.round((Date.now() - modalShift - started) / 100) / 10 : 0;
        chip.textContent = KP.t('ty_chip', { p: pct, s: secs });
        KP.logic.typing.live = { len: val.length, pct: pct, over: over };
        return pct;
      }
      function update(e) {
        if (over) return;
        if (!started) { started = Date.now(); try { if (window.KP && KP.modalPausedMs) modalBase = KP.modalPausedMs(); } catch (eMB) {} timerId = setInterval(function () { if (!over) paint(); }, 100); }
        var pct = paint();
        if (!e.isComposing && (input.value || '') === text) {
          over = true; if (timerId) clearInterval(timerId);
          var modalShiftW = (window.KP && KP.modalPausedMs) ? (KP.modalPausedMs() - modalBase) : 0;
          var secs = Math.round((Date.now() - modalShiftW - started) / 100) / 10;
          status.textContent = KP.t('ty_win');
          KP.v6.win(holder, ctx, { title: KP.t('ty_win'), subKey: 'ty_winSub', vars: { p: pct, s: secs }, speak: KP.t('ty_win') });
        }
      }
      input.addEventListener('input', update);
      input.addEventListener('compositionend', update);
      paint();
      setTimeout(function () { try { input.focus(); } catch (e) {} }, 60);
    }
  });
})();

