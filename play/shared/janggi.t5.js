/* KORENART PLAY — 한국 장기 (9×10 · 楚/漢 · 15급~1급 → 초단·고단 16단계 · 급수별 AI) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP;
  /* 2026-12-25 RB-P3-02 — AI 응수 setTimeout 가드: 세션 토큰 + 나가기(onCleanup) 시 전 타이머 해제 (유령 응수 0) */
  var __kpSess = 0;
  var W = 9, H = 10;
  /* 초급 15급~12급 · 중급 10급~5급 · 고급 4급~1급 · 최고난도 초단·고단 */
  var STAGES = [
    { lv: 0 }, { lv: 0 }, { lv: 1 }, { lv: 1 },
    { lv: 2 }, { lv: 2 }, { lv: 3 }, { lv: 3 }, { lv: 4 }, { lv: 4 },
    { lv: 5 }, { lv: 5 }, { lv: 6 }, { lv: 6 },
    { lv: 7 }, { lv: 8 }
  ];
  var VAL = { r: 90, c: 45, h: 45, e: 40, a: 20, k: 1000, p: 15 };
  /* 한국어 페이지 순도(한자 0) 규칙에 따라 기물 이름은 한글 표기 */
  var GLYPH = {
    R: '차', H: '마', E: '상', A: '사', K: '초', C: '포', P: '졸',
    r: '차', h: '마', e: '상', a: '사', k: '한', c: '포', p: '병'
  };
  var DEPTH = [0, 1, 1, 2, 2, 2, 2, 3, 3];   /* 골든 밸런스: 최고 난이도 과도한 수읽기 완화 */
  var SEARCH_DEADLINE = 0;

  function initBoard() {
    var rows = [
      'rheakaehr', '.........', '.c.....c.', 'p.p.p.p.p', '.........',
      '.........', 'P.P.P.P.P', '.C.....C.', '.........', 'RHEAKAEHR'
    ];
    var bd = [];
    for (var r = 0; r < H; r++) for (var c = 0; c < W; c++) { var ch = rows[r][c]; bd.push(ch === '.' ? '' : ch); }
    return bd;
  }
  /* 2027-01-01 Wave 14 (#123640) — 빅장: 양쪽에 궁(장군)만 남아 더 이상 잡을 수 없는 상태 */
  function onlyKings(bd) {
    var n = 0;
    for (var i = 0; i < bd.length; i++) {
      var p = bd[i]; if (!p) continue;
      if (p !== 'K' && p !== 'k') return false;
      n++;
    }
    return n === 2;
  }
  var BIGJANG_SUB = {
    ko: '빅장 — 양쪽에 장군만 남아 더 이상 잡을 수 없어요',
    en: 'Bigjang — only the two kings remain, so no piece can be captured',
    ja: '大將同士のみが残り、取れる駒がないため引き分けです',
    zh: '只剩兩邊的將，已無法再吃子，和棋',
    de: 'Nur noch die beiden Generäle stehen – nichts mehr zu schlagen, Remis',
    fr: 'Il ne reste que les deux généraux – plus rien à capturer, nulle',
    es: 'Solo quedan los dos generales – ya no se puede capturar nada, tablas'
  };
  function sideOf(p) { return p ? (p === p.toUpperCase() ? 'p' : 'a') : ''; }
  function inPalace(r, c, side) { return c >= 3 && c <= 5 && (side === 'p' ? (r >= 7 && r <= 9) : (r >= 0 && r <= 2)); }
  function inOwnHalf(r, side) { return side === 'p' ? r >= 5 : r <= 4; }
  function crossedRiver(r, side) { return side === 'p' ? r <= 4 : r >= 5; }
  function isOwn(p, side) { return p && sideOf(p) === side; }
  function otherSide(side) { return side === 'p' ? 'a' : 'p'; }
  /* 궁성 대각선(X) 위의 점인지 — 네 모서리와 중앙만 대각선으로 움직일 수 있다(변의 가운데는 대각선 없음) */
  function onPalaceX(r, c) {
    if (c < 3 || c > 5) return false;
    if (r >= 0 && r <= 2) return (r === 1) === (c === 4);
    if (r >= 7 && r <= 9) return (r === 8) === (c === 4);
    return false;
  }
  /* 지금 점이 어느 궁성 안인지 — 위(0~2행, 한)·아래(7~9행, 초) */
  function palaceOf(r, c) {
    if (c < 3 || c > 5) return '';
    if (r >= 0 && r <= 2) return 'a';
    if (r >= 7 && r <= 9) return 'p';
    return '';
  }

  function genPseudo(bd, side) {
    var out = [];
    for (var i = 0; i < W * H; i++) {
      var p = bd[i]; if (!p || sideOf(p) !== side) continue;
      var r = Math.floor(i / W), c = i % W, t = p.toUpperCase();
      var push = function (rr, cc) {
        if (rr < 0 || rr >= H || cc < 0 || cc >= W) return;
        var q = bd[rr * W + cc];
        if (!q || sideOf(q) !== side) out.push({ from: i, to: rr * W + cc });
      };
      var pal = palaceOf(r, c), dg = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
      if (t === 'R') {
        var rd = [[-1, 0], [1, 0], [0, -1], [0, 1]];
        for (var d = 0; d < 4; d++) {
          var rr = r + rd[d][0], cc = c + rd[d][1];
          while (rr >= 0 && rr < H && cc >= 0 && cc < W) {
            var q = bd[rr * W + cc];
            if (!q) out.push({ from: i, to: rr * W + cc });
            else { if (sideOf(q) !== side) out.push({ from: i, to: rr * W + cc }); break; }
            rr += rd[d][0]; cc += rd[d][1];
          }
        }
        /* 한국 장기 車: 궁성 안에서는 대각선(X) 선을 따라서도 달린다(자기·상대 궁성 모두) */
        if (pal && onPalaceX(r, c)) {
          for (var d1 = 0; d1 < 4; d1++) {
            var r1 = r + dg[d1][0], c1 = c + dg[d1][1];
            while (palaceOf(r1, c1) === pal) {
              var q1 = bd[r1 * W + c1];
              if (!q1) out.push({ from: i, to: r1 * W + c1 });
              else { if (sideOf(q1) !== side) out.push({ from: i, to: r1 * W + c1 }); break; }
              r1 += dg[d1][0]; c1 += dg[d1][1];
            }
          }
        }
      } else if (t === 'H') {
        /* 한국 장기 馬: 곧게 한 칸(멱) → 대각선 한 칸. 멱이 막히면 그 방향으로는 못 간다 */
        var hd = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
        for (var h = 0; h < 8; h++) {
          var hr = r + hd[h][0], hc = c + hd[h][1];
          if (hr < 0 || hr >= H || hc < 0 || hc >= W) continue;
          var legR = r + (Math.abs(hd[h][0]) === 2 ? (hd[h][0] > 0 ? 1 : -1) : 0);
          var legC = c + (Math.abs(hd[h][1]) === 2 ? (hd[h][1] > 0 ? 1 : -1) : 0);
          if (bd[legR * W + legC]) continue;      /* 멱 막힘 */
          push(hr, hc);
        }
      } else if (t === 'E') {
        /* 한국 장기 象: 곧게 한 칸 → 같은 방향 대각선 두 칸. 지나는 두 점이 모두 비어야 한다. 강 없음(판 어디든) */
        var ed = [[-2, -3], [-2, 3], [2, -3], [2, 3], [-3, -2], [-3, 2], [3, -2], [3, 2]];
        for (var e = 0; e < 8; e++) {
          var dr = ed[e][0], dc = ed[e][1], rr2 = r + dr, cc2 = c + dc;
          if (rr2 < 0 || rr2 >= H || cc2 < 0 || cc2 >= W) continue;
          var sr = dr > 0 ? 1 : -1, sc = dc > 0 ? 1 : -1;
          var m1r, m1c, m2r, m2c;
          if (Math.abs(dr) === 3) { m1r = r + sr; m1c = c; m2r = r + 2 * sr; m2c = c + sc; }
          else { m1r = r; m1c = c + sc; m2r = r + sr; m2c = c + 2 * sc; }
          if (bd[m1r * W + m1c] || bd[m2r * W + m2c]) continue;   /* 멱 막힘 */
          push(rr2, cc2);
        }
      } else if (t === 'A' || t === 'K') {
        /* 궁·사: 궁성 선을 따라 가로·세로 한 칸 + (궁성 대각선 위의 점에서는) 대각선 한 칸 */
        var kd = [[-1, 0], [1, 0], [0, -1], [0, 1]];
        if (onPalaceX(r, c)) kd = kd.concat(dg);
        for (var k = 0; k < kd.length; k++) {
          var kr = r + kd[k][0], kc = c + kd[k][1];
          if (inPalace(kr, kc, side)) push(kr, kc);
        }
      } else if (t === 'C') {
        /* 包: 정확히 한 개의 기물(포 제외)을 넘어서만 이동·포획. 다른 包는 넘지도 잡지도 못한다 */
        var cd = [[-1, 0], [1, 0], [0, -1], [0, 1]];
        for (var c4 = 0; c4 < 4; c4++) {
          var cr = r + cd[c4][0], cc4 = c + cd[c4][1], screen = null;
          while (cr >= 0 && cr < H && cc4 >= 0 && cc4 < W) {
            var q4 = bd[cr * W + cc4];
            if (q4) { screen = q4; break; }
            cr += cd[c4][0]; cc4 += cd[c4][1];
          }
          if (!screen || screen.toUpperCase() === 'C') continue;
          cr += cd[c4][0]; cc4 += cd[c4][1];
          while (cr >= 0 && cr < H && cc4 >= 0 && cc4 < W) {
            var q5 = bd[cr * W + cc4];
            if (!q5) out.push({ from: i, to: cr * W + cc4 });
            else { if (sideOf(q5) !== side && q5.toUpperCase() !== 'C') out.push({ from: i, to: cr * W + cc4 }); break; }
            cr += cd[c4][0]; cc4 += cd[c4][1];
          }
        }
        /* 包의 궁성 대각선: 궁성 대각선 위에 다리(기물 하나)가 있으면 대각선으로도 넘어간다 */
        if (pal && onPalaceX(r, c)) {
          for (var d2 = 0; d2 < 4; d2++) {
            var r2 = r + dg[d2][0], c2 = c + dg[d2][1], scr2 = null;
            while (palaceOf(r2, c2) === pal) {
              var q6 = bd[r2 * W + c2];
              if (q6) { scr2 = q6; break; }
              r2 += dg[d2][0]; c2 += dg[d2][1];
            }
            if (!scr2 || scr2.toUpperCase() === 'C') continue;
            r2 += dg[d2][0]; c2 += dg[d2][1];
            while (palaceOf(r2, c2) === pal) {
              var q7 = bd[r2 * W + c2];
              if (!q7) out.push({ from: i, to: r2 * W + c2 });
              else { if (sideOf(q7) !== side && q7.toUpperCase() !== 'C') out.push({ from: i, to: r2 * W + c2 }); break; }
              r2 += dg[d2][0]; c2 += dg[d2][1];
            }
          }
        }
      } else if (t === 'P') {
        /* 졸·병: 처음부터 항상 앞 1칸 + 왼쪽 1칸 + 오른쪽 1칸(뒤로는 못 감). 상대 궁성 안에서는 대각선 전진 1칸도 가능 */
        var fwd = side === 'p' ? -1 : 1;
        push(r + fwd, c);
        push(r, c - 1); push(r, c + 1);
        if (inPalace(r, c, otherSide(side)) && onPalaceX(r, c)) {
          for (var p2 = 0; p2 < 4; p2++) {
            if (dg[p2][0] !== fwd) continue;      /* 대각선으로도 뒤로는 못 간다 */
            var pr = r + dg[p2][0], pc = c + dg[p2][1];
            if (inPalace(pr, pc, otherSide(side))) push(pr, pc);
          }
        }
      }
    }
    return out;
  }
  function applyMove(bd, mv) {
    var nb = bd.slice();
    nb[mv.to] = nb[mv.from]; nb[mv.from] = '';
    return nb;
  }
  function kingSq(bd, side) {
    var k = side === 'p' ? 'K' : 'k';
    for (var i = 0; i < W * H; i++) if (bd[i] === k) return i;
    return -1;
  }
  function facingKings(bd) {
    var pk = -1, ak = -1;
    for (var i = 0; i < W * H; i++) { if (bd[i] === 'K') pk = i; if (bd[i] === 'k') ak = i; }
    if (pk < 0 || ak < 0) return false;
    if (pk % W !== ak % W) return false;
    var c = pk % W, r1 = Math.floor(pk / W), r2 = Math.floor(ak / W);
    for (var r = Math.min(r1, r2) + 1; r < Math.max(r1, r2); r++) if (bd[r * W + c]) return false;
    return true;
  }
  function inCheck(bd, side) {
    var ks = kingSq(bd, side);
    if (ks < 0) return true;
    /* 2026-12-23 #63109 — 한국 장기의 빅장(궁끼리 마주보기)은 장군이 아니다(궁끼리 서로 잡을 수 없다).
       facingKings 를 장군으로 보면 그 세로줄을 열는 합법 수가 전부 막힌다 → 제외. */
    var opp = side === 'p' ? 'a' : 'p';
    var ps = genPseudo(bd, opp);
    for (var i = 0; i < ps.length; i++) if (ps[i].to === ks) return true;
    return false;
  }
  function legalMoves(bd, side) {
    var ps = genPseudo(bd, side), out = [];
    for (var i = 0; i < ps.length; i++) {
      var nb = applyMove(bd, ps[i]);
      if (!inCheck(nb, side)) out.push(ps[i]);
    }
    return out;
  }
  function evalBoard(bd) {
    var s = 0;
    for (var i = 0; i < W * H; i++) {
      var p = bd[i]; if (!p) continue;
      var t = p.toLowerCase(), sd = sideOf(p), r = Math.floor(i / W), c = i % W;
      var v = VAL[t];
      if (t === 'p') { v += crossedRiver(r, sd) ? 9 : 0; v += sd === 'p' ? (6 - r) : (r - 3); }
      if (t === 'p' && inPalace(r, c, otherSide(sd))) v += 12;
      if (t === 'h' || t === 'r' || t === 'c') v += (4 - Math.abs(c - 4));
      if (t === 'e' || t === 'a') v += inPalace(r, c, sd) || inOwnHalf(r, sd) ? 2 : 0;
      s += sd === 'p' ? v : -v;
    }
    return s;
  }
  function search(bd, side, depth, alpha, beta) {
    if (SEARCH_DEADLINE && Date.now() > SEARCH_DEADLINE) return evalBoard(bd);
    var ms = legalMoves(bd, side);
    if (!ms.length) return side === 'p' ? (-90000 - depth) : (90000 + depth);
    if (depth <= 0) return evalBoard(bd);
    ms.sort(function (a, b) {
      var ca = bd[a.to] ? VAL[bd[a.to].toLowerCase()] : 0, cb = bd[b.to] ? VAL[bd[b.to].toLowerCase()] : 0;
      return cb - ca;
    });
    var i, sc;
    if (side === 'p') {
      var best = -Infinity;
      for (i = 0; i < ms.length; i++) {
        sc = search(applyMove(bd, ms[i]), 'a', depth - 1, alpha, beta);
        if (sc > best) best = sc;
        if (best > alpha) alpha = best;
        if (alpha >= beta) break;
      }
      return best;
    }
    var best2 = Infinity;
    for (i = 0; i < ms.length; i++) {
      sc = search(applyMove(bd, ms[i]), 'p', depth - 1, alpha, beta);
      if (sc < best2) best2 = sc;
      if (best2 < beta) beta = best2;
      if (alpha >= beta) break;
    }
    return best2;
  }
  function aiMove(bd, lv, rnd) {
    var ms = legalMoves(bd, 'a');
    if (!ms.length) return null;
    if (lv <= 0) {
      if (rnd && rnd() < 0.35) return ms[Math.floor(rnd() * ms.length)];
      /* 1수 보기(입문): 가장 좋아 보이는 수 */
      var scored0 = ms.map(function (mv) {
        var nb = applyMove(bd, mv);
        return { mv: mv, sc: search(nb, 'p', 0, -Infinity, Infinity) + (rnd ? (rnd() - 0.5) * 30 : 0) };
      });
      scored0.sort(function (a, b) { return a.sc - b.sc; });
      return scored0[Math.min(scored0.length - 1, Math.floor((rnd ? rnd() : 0) * Math.min(3, scored0.length)))].mv;
    }
    var depth = DEPTH[Math.min(DEPTH.length - 1, lv)];
    var noise = lv <= 2 ? 20 : (lv <= 4 ? 10 : (lv <= 6 ? 5 : 6));
    /* 반복 심화 + 시간 상한(최고난이도도 오래 멈추지 않게) — 완료된 깊이의 최선수 유지 */
    var budget = lv >= 7 ? 1100 : (lv >= 5 ? 400 : 0);
    var t0 = Date.now();
    var order = ms.slice(), bestMv = order[0];
    for (var d = 1; d <= depth; d++) {
      var scored = [], aborted = false;
      for (var i = 0; i < order.length; i++) {
        if (budget && Date.now() - t0 > budget) { aborted = true; break; }
        var mv = order[i];
        SEARCH_DEADLINE = budget ? (t0 + budget) : 0;
        var sc = search(applyMove(bd, mv), 'p', d - 1, -Infinity, Infinity);
        SEARCH_DEADLINE = 0;
        scored.push({ mv: mv, sc: sc + (rnd ? (rnd() - 0.5) * noise : 0) });
      }
      if (!scored.length || scored.length < order.length) break;
      scored.sort(function (a, b) { return a.sc - b.sc; });
      order = scored.map(function (x) { return x.mv; });
      bestMv = order[0];
      if (lv <= 2 || d >= depth) break;
    }
    if (lv <= 2) return order[Math.min(order.length - 1, Math.floor((rnd ? rnd() : 0) * Math.min(2, order.length)))];
    return bestMv;
  }

  KP.logic = KP.logic || {};
  KP.logic.janggi = { initBoard: initBoard, genPseudo: genPseudo, legalMoves: legalMoves, applyMove: applyMove, inCheck: inCheck, evalBoard: evalBoard, aiMove: aiMove, onlyKings: onlyKings, STAGES: STAGES, W: W, H: H };

  /* ---------- 장기판: 9줄×10줄 교차점 + 초/한 궁성 사선 X + 팔각 나무 장기알 ---------- */
  var JX0 = 100, JY0 = 100, JSTEP_X = 87.5, JSTEP_Y = 88.8889; /* viewBox 900×1000 */
  function janggiBoardSvg() {
    var s = '<svg viewBox="0 0 900 1000" class="jgboard__svg" preserveAspectRatio="xMidYMid meet" aria-hidden="true">';
    s += '<defs><linearGradient id="jgwood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F1D6A0"/><stop offset=".5" stop-color="#E7C385"/><stop offset="1" stop-color="#D6AB68"/></linearGradient></defs>';
    s += '<rect x="0" y="0" width="900" height="1000" rx="26" fill="url(#jgwood)"/>';
    s += '<g stroke="#C99A55" stroke-width="3" opacity=".55" fill="none">' +
      '<path d="M0 150 Q260 120 520 160 T900 140"/><path d="M0 360 Q300 330 560 370 T900 350"/>' +
      '<path d="M0 590 Q240 560 520 600 T900 580"/><path d="M0 800 Q320 770 600 810 T900 790"/>' +
      '<path d="M40 0 Q20 300 50 600 T30 1000" opacity=".5"/><path d="M860 0 Q880 260 850 560 T870 1000" opacity=".5"/></g>';
    /* 바깥 테두리 */
    s += '<rect x="66" y="66" width="768" height="868" rx="8" fill="none" stroke="#7A4E1E" stroke-width="7"/>';
    s += '<rect x="80" y="80" width="740" height="840" rx="4" fill="none" stroke="#9A6A2E" stroke-width="2.5"/>';
    /* 세로선 9줄 */
    s += '<g stroke="#5E3D16" stroke-linecap="square">';
    for (var c = 0; c < 9; c++) {
      var x = JX0 + c * JSTEP_X;
      s += '<line x1="' + x + '" y1="' + JY0 + '" x2="' + x + '" y2="' + (JY0 + 9 * JSTEP_Y) + '" stroke-width="' + ((c === 0 || c === 8) ? 5.5 : 3.6) + '"/>';
    }
    for (var r = 0; r < 10; r++) {
      var y = JY0 + r * JSTEP_Y;
      s += '<line x1="' + JX0 + '" y1="' + y + '" x2="' + (JX0 + 8 * JSTEP_X) + '" y2="' + y + '" stroke-width="' + ((r === 0 || r === 9) ? 5.5 : 3.6) + '"/>';
    }
    s += '</g>';
    /* 궁성 사선 X (위: 0~2행, 아래: 7~9행, 3~5열) */
    var p = function (cc, rr) { return (JX0 + cc * JSTEP_X) + ',' + (JY0 + rr * JSTEP_Y); };
    s += '<g stroke="#8A3A16" stroke-width="4" opacity=".85">' +
      '<line x1="' + (JX0 + 3 * JSTEP_X) + '" y1="' + (JY0 + 0 * JSTEP_Y) + '" x2="' + (JX0 + 5 * JSTEP_X) + '" y2="' + (JY0 + 2 * JSTEP_Y) + '"/>' +
      '<line x1="' + (JX0 + 5 * JSTEP_X) + '" y1="' + (JY0 + 0 * JSTEP_Y) + '" x2="' + (JX0 + 3 * JSTEP_X) + '" y2="' + (JY0 + 2 * JSTEP_Y) + '"/>' +
      '<line x1="' + (JX0 + 3 * JSTEP_X) + '" y1="' + (JY0 + 7 * JSTEP_Y) + '" x2="' + (JX0 + 5 * JSTEP_X) + '" y2="' + (JY0 + 9 * JSTEP_Y) + '"/>' +
      '<line x1="' + (JX0 + 5 * JSTEP_X) + '" y1="' + (JY0 + 7 * JSTEP_Y) + '" x2="' + (JX0 + 3 * JSTEP_X) + '" y2="' + (JY0 + 9 * JSTEP_Y) + '"/></g>';
    /* 초(楚)·한(漢) 표시 */
    s += '<text x="846" y="150" font-size="42" font-weight="900" fill="#9A2A18" opacity=".8" style="font-family:\'Batang\',\'Noto Serif KR\',serif">漢</text>';
    s += '<text x="846" y="900" font-size="42" font-weight="900" fill="#7A4E1E" opacity=".8" style="font-family:\'Batang\',\'Noto Serif KR\',serif">楚</text>';
    s += '</svg>';
    return s;
  }

  KP.register('janggi', {
    titleKey: 'g_janggi',
    stages: STAGES,
    render: function (root, ctx) {
      /* 2026-12-25 RB-P3-02 — 이 판의 세션 토큰. onCleanup 이 타이머 전부 해제 + 세션 무효화 */
      var __sess = ++__kpSess, __alive = true, __tids = [];
      function __t(fn, ms) { var id = setTimeout(function () { if (!__alive || __sess !== __kpSess) return; fn(); }, ms); __tids.push(id); return id; }
      if (ctx.onCleanup) ctx.onCleanup(function () { __alive = false; for (var i = 0; i < __tids.length; i++) clearTimeout(__tids[i]); __tids.length = 0; });
      var D = ctx.duel || null;
      var st = STAGES[ctx.stage], lv = st.lv;
      if (window.KP.room && KP.room.bigFor && KP.room.bigFor('janggi')) lv = 8;
      var mySide = D ? (D.seat === 1 ? 'p' : 'a') : 'p', applied = D ? (D.moves || []).length : 0;
      var stName = D ? KP.t('duelNote') : (KP.stageName('janggi', ctx.stage) || KP.t('lv' + lv));
      var rnd = KP.rng(6701 + ctx.stage * 53);
      var bd = initBoard(), turn = 'p', over = false, busy = false, sel = -1, myMoves = [], lastFrom = -1, lastTo = -1;
      /* 무승부: 같은 국면 3회 반복(repetition) 또는 120수 연속 캡처 없음 */
      var posCount = {}, quietMoves = 0;
      function posKey() { return bd.join(',') + '|' + turn; }
      posCount[posKey()] = 1;
      function notePos(captured) {
        if (onlyKings(bd)) { drawGame(BIGJANG_SUB[KP.lang] || BIGJANG_SUB.en); return true; }
        quietMoves = captured ? 0 : quietMoves + 1;
        var k = posKey();
        posCount[k] = (posCount[k] || 0) + 1;
        if (posCount[k] >= 3 || quietMoves >= 120) { drawGame(); return true; }
        return false;
      }
      function addGuideBtn(box) {
        try {
          var g = (KP.guideBookLink && KP.guideBookLink('janggi', 'gd-guidebook--result'));
          if (!g || !box) return;
          var cs = box.querySelector('.ctrls') || null;
          if (cs) box.insertBefore(g, cs); else box.appendChild(g);
        } catch (e) {}
      }
      function drawGame(msg) {
        over = true; busy = false;
        if (D) { statusText(KP.t('duelDraw')); paint(); D.finish('draw', {}); return; }
        statusText(KP.t('drawTitle'));
        var dbox = ctx.draw({ title: KP.t('drawTitle'), sub: msg || KP.t('v6_draw') });
        addGuideBtn(dbox);
        holder.appendChild(dbox);
      }
      var capMine = [], capOpp = [];   /* 내가 잡은 상대 기물(아래 트레이) · 상대가 잡은 내 기물(위 트레이) */
      var status = KP.h('div', { class: 'statusbar', 'aria-live': 'polite', 'data-jg-status': '1' });
      var holder = KP.h('div');
      var boardEl = KP.h('div', { class: 'jgboard', 'data-jg-board': '1', role: 'grid', 'aria-label': '장기판 9줄 × 10줄 교차점' });
      boardEl.innerHTML = janggiBoardSvg();
      var pts = [];
      for (var r0 = 0; r0 < H; r0++) {
        var row = [];
        for (var c0 = 0; c0 < W; c0++) {
          var sq0 = r0 * W + c0;
          var b = KP.h('button', { type: 'button', class: 'jgpt', 'data-r': String(r0), 'data-c': String(c0), 'data-jg-sq': String(sq0),
            'data-jg-x': (JX0 + c0 * JSTEP_X).toFixed(1), 'data-jg-y': (JY0 + r0 * JSTEP_Y).toFixed(1),
            'aria-label': (r0 + 1) + '행 ' + (c0 + 1) + '열 교차점' });
          b.style.left = ((JX0 + c0 * JSTEP_X) / 900 * 100).toFixed(4) + '%';
          b.style.top = ((JY0 + r0 * JSTEP_Y) / 1000 * 100).toFixed(4) + '%';
          b.addEventListener('click', (function (rr, cc) { return function () { onCell(rr, cc); }; })(r0, c0));
          boardEl.appendChild(b);
          row.push(b);
        }
        pts.push(row);
      }
      var boardWrap = KP.h('div', { class: 'boardwrap jgwrap' }, [boardEl]);
      /* 2026-12-22 — 사석(획득 기물) 트레이: 위 = 상대가 잡은 내 기물 · 아래 = 내가 잡은 상대 기물 */
      var TRAY_LB = {
        ko: ['🤖 상대가 잡음', '🙋 내가 잡음'], en: ['🤖 Captured by AI', '🙋 Captured by you'],
        ja: ['🤖 相手が取った駒', '🙋 自分が取った駒'], zh: ['🤖 對手吃掉', '🙋 我吃掉'],
        de: ['🤖 Vom Gegner geschlagen', '🙋 Von dir geschlagen'], fr: ['🤖 Pris par l’adversaire', '🙋 Pris par vous'],
        es: ['🤖 Comidas por la IA', '🙋 Comidas por ti']
      }[KP.lang] || ['🤖 Captured by AI', '🙋 Captured by you'];
      var trayOpp = KP.h('div', { class: 'jgtray jgtray--opp', 'data-jg-tray': 'opp', 'aria-label': TRAY_LB[0] });
      var trayMine = KP.h('div', { class: 'jgtray jgtray--mine', 'data-jg-tray': 'mine', 'aria-label': TRAY_LB[1] });
      var ctrls = KP.h('div', { class: 'ctrls' }, [
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })
      ]);
      root.appendChild(status);
      root.appendChild(trayOpp);
      root.appendChild(boardWrap);
      root.appendChild(trayMine);
      root.appendChild(ctrls);
      root.appendChild(holder);
      function paintTrays() {
        function fill(tray, arr, lb) {
          KP.clear(tray);
          tray.appendChild(KP.h('span', { class: 'jgtray__lb', text: lb }));
          var show = arr.slice(-11);
          show.forEach(function (pp) {
            tray.appendChild(KP.h('span', { class: 'jgcap jgcap--' + (sideOf(pp) === 'p' ? 'p' : 'a'), text: GLYPH[pp] || pp }));
          });
          if (arr.length > 11) tray.appendChild(KP.h('span', { class: 'jgcap jgcap--more', text: '+' + (arr.length - 11) }));
          if (!arr.length) tray.appendChild(KP.h('span', { class: 'jgtray__empty', text: '—' }));
        }
        fill(trayOpp, capOpp, TRAY_LB[0]); fill(trayMine, capMine, TRAY_LB[1]);
      }
      /* 잡힌 기물: 공중으로 살짝 뜨며(scale+그림자) 잡은 쪽 트레이로 날아가 쌓인다 */
      function capFx(to, html, piece) {
        try {
          var cell = pts[Math.floor(to / W)][to % W]; if (!cell) return;
          var who = sideOf(piece) === 'a' ? 'mine' : 'opp';
          var tray = who === 'mine' ? trayMine : trayOpp;
          cell.classList.remove('is-capflash'); void cell.offsetWidth; cell.classList.add('is-capflash');
          __t(function () { try { cell.classList.remove('is-capflash'); } catch (e0) {} }, 520);
          var r = cell.getBoundingClientRect(), tr = tray.getBoundingClientRect();
          var g = document.createElement('div');
          g.className = 'jgcapfly'; g.setAttribute('aria-hidden', 'true');
          g.style.left = r.left + 'px'; g.style.top = r.top + 'px'; g.style.width = r.width + 'px'; g.style.height = r.height + 'px';
          g.innerHTML = html || '';
          var tx = (tr.left + tr.width / 2) - (r.left + r.width / 2);
          var ty = (tr.top + tr.height / 2) - (r.top + r.height / 2);
          g.style.setProperty('--tx', Math.round(tx) + 'px');
          g.style.setProperty('--ty', Math.round(ty) + 'px');
          document.body.appendChild(g);
          __t(function () {
            if (g.parentNode) g.parentNode.removeChild(g);
            if (who === 'mine') capMine.push(piece); else capOpp.push(piece);
            paintTrays();
            var lastCap = (who === 'mine' ? trayMine : trayOpp).querySelectorAll('.jgcap');
            var el = lastCap[lastCap.length - 1]; if (el) { el.classList.add('is-new'); __t(function () { try { el.classList.remove('is-new'); } catch (e1) {} }, 420); }
          }, 520);
        } catch (e) {}
      }
      paint(); paintTrays(); statusText();

      function paint() {
        for (var i = 0; i < W * H; i++) {
          var r = Math.floor(i / W), c = i % W, cell = pts[r][c], p = bd[i];
          KP.clear(cell);
          cell.className = 'jgpt';
          if (p) cell.innerHTML = (KP.art && KP.art.janggiPiece) ? KP.art.janggiPiece(p, sideOf(p) === 'p' ? 'p' : 'a') : (GLYPH[p] || p);
          if (i === lastTo) cell.classList.add('is-lastto');
          if (i === lastFrom) cell.classList.add('is-lastfrom');
        }
        if (sel >= 0) {
          var s = pts[Math.floor(sel / W)][sel % W]; if (s) s.classList.add('is-sel');
          for (var j = 0; j < myMoves.length; j++) {
            if (myMoves[j].from !== sel) continue;
            var tgt = myMoves[j].to, tc = pts[Math.floor(tgt / W)][tgt % W];
            tc.classList.add(bd[tgt] ? 'is-cap' : 'is-move');
          }
        } else if (!over && !busy && (D ? turn === mySide : turn === 'p')) {
          /* 2026-12-23 — 골드 힌트: 내 차례에 움직일 수 있는 기물에 골드 링 */
          try {
            var lmJ = legalMoves(bd, turn), seenJ = {};
            for (var jj = 0; jj < lmJ.length; jj++) {
              var fqJ = lmJ[jj].from;
              if (!seenJ[fqJ]) { seenJ[fqJ] = 1; pts[Math.floor(fqJ / W)][fqJ % W].classList.add('is-pickable'); }
            }
          } catch (ePKJ) {}
        }
      }
      function other(s) { return s === 'p' ? 'a' : 'p'; }
      function statusText(extra) {
        if (over) { status.textContent = extra || ''; return; }
        if (D) {
          if (turn === mySide) status.textContent = KP.t('duelMyTurn') + (inCheck(bd, mySide) ? ' · ' + KP.t('jgCheck') : '');
          else status.textContent = KP.t('duelOppTurn');
          return;
        }
        if (turn === 'p') {
          status.textContent = KP.t('jgTurn', { lv: stName }) + (inCheck(bd, 'p') ? ' · ' + KP.t('jgCheck') : '');
        } else status.textContent = KP.t('aiThinking');
      }
      function onCell(r, c) {
        if (over || busy) return;
        var side = D ? mySide : 'p';
        if (turn !== side) return;
        var sq = r * W + c, p = bd[sq];
        if (sel >= 0) {
          for (var i = 0; i < myMoves.length; i++) {
            if (myMoves[i].from === sel && myMoves[i].to === sq) { play(myMoves[i]); return; }
          }
        }
        if (isOwn(p, side)) {
          var all = legalMoves(bd, side);
          var fromThis = all.filter(function (m) { return m.from === sq; });
          if (!fromThis.length) { sel = -1; myMoves = []; ctx.toast(KP.t('jgIllegal')); }
          else { sel = sq; myMoves = all; }
          paint();
        } else { sel = -1; myMoves = []; paint(); }
      }
      function duelFinish(winner) {
        over = true; busy = false;
        statusText(winner === mySide ? KP.t('duelYouWin') : KP.t('duelYouLose'));
        D.finish(winner === mySide ? 'win' : 'loss', {});
      }
      /* 장군! / 멍군! / 외통수! — 2026-12-22 찰진 한국어 음성 + 피아 위치 배지(나=아래·상대=위) */
      var JV_KEY = { jcheck: 'janggun', jmungun: 'meonggun', jouitongsu: 'oetongsu' };
      function jvoice(kind, emoji, text, side) {
        var vk = JV_KEY[kind] || '';
        var who = (side === 'opp') ? 'opp' : 'me';
        var voiced = false;
        try { if (KP.voice && KP.voice.callout && vk) voiced = KP.voice.callout(vk, who, { text: text, ms: 1450, ko: true }); } catch (eV) {}
        if (!voiced) {
          try { if (KP.sfx && KP.sfx.speakClip) KP.sfx.speakClip(kind); } catch (e) {}
          if (KP.act) KP.act.show(emoji, text, { sfx: kind === 'jcheck' ? 'check' : 'click' });
        }
        /* 2026-12-22 장군·멍군·외통수 — 판 전체가 붉게 번쩍이며 흔들리는 시각 강조 */
        try {
          var jb = root.querySelector('.jgboard') || document.querySelector('.jgboard');
          if (jb) {
            jb.classList.remove('is-jcheck'); void jb.offsetWidth; jb.classList.add('is-jcheck');
            __t(function () { try { jb.classList.remove('is-jcheck'); } catch (e) {} }, 1200);
          }
        } catch (e) {}
      }
      function fly(ms) { try { if (ms && ms.from != null) KP.flyMove(pts[Math.floor(ms.to / W)][ms.to % W], Math.floor(ms.from / W), ms.from % W, Math.floor(ms.to / W), ms.to % W); } catch (e) {} }
      function play(mv) {
        var wasCheckMe = inCheck(bd, turn);   /* 이번 수 전에 내가 장군을 받고 있었는지 */
        var capP = bd[mv.to] || '', capPhtml = '';
        if (capP) { var cc0 = pts[Math.floor(mv.to / W)][mv.to % W]; capPhtml = cc0 ? cc0.innerHTML : ''; }
        bd = applyMove(bd, mv); lastFrom = mv.from; lastTo = mv.to; sel = -1; myMoves = [];
        turn = other(turn);
        if (KP.sfx) KP.sfx.play(capP ? 'capture' : 'piece');
        paint(); fly(mv);
        if (capP) capFx(mv.to, capPhtml, capP);
        if (D) {
          D.send({ from: mv.from, to: mv.to }); applied++;
          if (inCheck(bd, turn)) jvoice('jcheck', '☝️', '장군!', 'me');
          else if (wasCheckMe) jvoice('jmungun', '🛡️', '멍군!', 'me');
          if (kingSq(bd, turn) < 0 || !legalMoves(bd, turn).length) { jvoice('jouitongsu', '👑', '외통수!', 'me'); duelFinish(mySide); return; }
          if (notePos(!!capP)) return;
          statusText();
          return;
        }
        if (inCheck(bd, 'a')) jvoice('jcheck', '☝️', '장군!', 'me');
        else if (wasCheckMe) jvoice('jmungun', '🛡️', '멍군!', 'me');
        var opp = legalMoves(bd, 'a');
        if (!opp.length || kingSq(bd, 'a') < 0) { winGame(); return; }
        if (notePos(!!capP)) return;   /* 반복 3회·120수 무진전 → 무승부 */
        busy = true; statusText();
        __t(function () {
          var wasCheckA = inCheck(bd, 'a');   /* AI가 장군을 피하는 수인지 */
          var ai = aiMove(bd, lv, rnd);
          busy = false;
          if (!ai) { winGame(); return; }
          var capA = bd[ai.to] || '', capAhtml = '';
          if (capA) { var cca = pts[Math.floor(ai.to / W)][ai.to % W]; capAhtml = cca ? cca.innerHTML : ''; }
          bd = applyMove(bd, ai); lastFrom = ai.from; lastTo = ai.to;
          turn = 'p';
          if (KP.sfx) KP.sfx.play(capA ? 'capture' : 'piece');
          paint(); fly(ai);
          if (capA) capFx(ai.to, capAhtml, capA);
          if (inCheck(bd, 'p')) jvoice('jcheck', '☝️', '장군!', 'opp');
          else if (wasCheckA) jvoice('jmungun', '🛡️', '멍군!', 'opp');
          var mine = legalMoves(bd, 'p');
          if (!mine.length || kingSq(bd, 'p') < 0) { loseGame(); return; }
          if (notePos(!!capA)) return;   /* 반복 3회·120수 무진전 → 무승부 */
          statusText();
        }, 700);
      }
      function winGame() {
        over = true; busy = false; statusText(KP.t('jgWin'));
        jvoice('jouitongsu', '👑', '외통수!', 'me');
        var wbox = ctx.clearStage({ title: KP.t('jgWin'), sub: KP.t('jgWinSub', { lv: stName }), stars: '★★★' });
        addGuideBtn(wbox);
        holder.appendChild(wbox);
      }
      function loseGame() {
        over = true; busy = false; statusText(KP.t('jgLoseTitle'));
        jvoice('jouitongsu', '😵', '외통수!', 'opp');
        var lbox = ctx.loseStage({ title: KP.t('jgLoseTitle'), sub: KP.t('jgLoseSub') });
        addGuideBtn(lbox);
        holder.appendChild(lbox);
      }
      function replayMove(mv, animate) {
        if (!mv || !legalMoves(bd, turn).some(function (m) { return m.from === mv.from && m.to === mv.to; })) return;
        var mover = turn, cap = bd[mv.to], cell = pts[Math.floor(mv.to / W)][mv.to % W];
        var capHtml = cap && cell ? cell.innerHTML : '';
        bd = applyMove(bd, mv); lastFrom = mv.from; lastTo = mv.to;
        turn = other(mover); sel = -1; myMoves = [];
        if (animate) {
          if (KP.sfx) KP.sfx.play(cap ? 'capture' : 'piece');
          fly(mv);
          if (cap) capFx(mv.to, capHtml, cap);
          if (inCheck(bd, turn)) jvoice('jcheck', '☝️', '장군!', mover === mySide ? 'me' : 'opp');
          paint();
        } else if (cap) {
          (mover === mySide ? capMine : capOpp).push(cap);
        }
        if (kingSq(bd, turn) < 0 || !legalMoves(bd, turn).length) { paint(); duelFinish(mover); return; }
        notePos(!!cap);
      }
      if (D) {
        (D.moves || []).forEach(function (it) { if (!over) replayMove(it.m, false); });
        if (over) return;
        applied = (D.moves || []).length;
        D.watch(function (moves) {
          if (over) return;
          while (applied < moves.length) {
            replayMove(moves[applied++].m, true);
            if (over) return;
          }
          paint(); statusText();
        });
        paint(); statusText();
      }
    }
  });
})();
