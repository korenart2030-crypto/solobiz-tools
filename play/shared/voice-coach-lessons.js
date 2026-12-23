/* GAMEOK — 🎓 음성 코치 배움터 교안 (한국 대표 3종: 고스톱 · 장기 · 바둑) 2026-12-24
   ------------------------------------------------------------------------------
   · 모든 판정·추천은 기존 게임 엔진(KP.logic.hwatu / .janggi / .go)으로 실시간 계산한다. (서버 호출 0)
   · 각 단계(step) 계약:
       say        : 강사가 읽어 주는 말 (큰 자막과 동일)
       hint       : 💡 힌트
       view       : { kind:'hwatu'|'janggi'|'go'|'choice', ... }
       mode       : 'explore' | 'pick' | 'choice' | 'read'
       onTap      : explore 모드에서 탭마다 호출 (sel, api)
       judge      : pick/choice 모드에서 선택마다 호출 (sel, api) -> {ok, say, nextBoard?, capture?, highlight?}
       recos      : (api) -> [{sel, title, pros, cons}]  (엔진이 계산한 추천 1~3곳)
       sol        : Playwright 자동 검증용 정답 (화면에는 안 쓰임)
   ------------------------------------------------------------------------------ */
(function () {
  'use strict';
  var KP = window.KP;
  if (!KP || !KP.voiceCoach) return;

  KP.voiceCoach.defineLessons(function (K, VC) {
    var HW = K.logic && K.logic.hwatu;
    var JG = K.logic && K.logic.janggi;
    var GO = K.logic && K.logic.go;

    /* ============================================================
       공통 도우미
       ============================================================ */
    var deck = null;
    function D() { if (!deck && HW && HW.makeDeck) deck = HW.makeDeck(); return deck || []; }
    function c(m, kind, variant) {
      var arr = D(), i, loose = null;
      for (i = 0; i < arr.length; i++) {
        if (arr[i].m === m && arr[i].kind === kind) {
          if (variant == null || arr[i].variant === variant) return arr[i];
          if (!loose) loose = arr[i];
        }
      }
      return loose;
    }
    function cs(list) { return list.map(function (x) { return c(x[0], x[1], x[2]); }); }
    function concat() { var out = [], i, j; for (i = 0; i < arguments.length; i++) for (j = 0; j < arguments[i].length; j++) out.push(arguments[i][j]); return out; }

    /* ---- 고스톱 ---- */
    function hwSt(view) {
      return { field: (view.field || []).slice(), pHand: (view.hand || []).slice(), aHand: [], pGot: (view.got || []).slice(), aGot: [], decl: { p: [], a: [] }, bombs: { p: 0, a: 0 }, stage: 0 };
    }
    function hwFind(field, month) { return HW.findMatches({ field: field }, month); }
    function hwScore(got) { return HW.scoreOf(got); }
    function hwBestHandIdx(view) {
      /* aiCardScore(AI 시점 손패 평가)를 빌려 — 내 손패 중 "내면 가장 이득인 패" 순위 */
      var ai = { field: view.field || [], aHand: view.hand || [], aGot: view.got || [], pHand: [], pGot: [], decl: { p: [], a: [] }, bombs: { p: 0, a: 0 }, stage: 0 };
      var out = [];
      for (var i = 0; i < (view.hand || []).length; i++) {
        var sc = 0;
        try { sc = HW.aiCardScore(ai, view.hand[i], 0); } catch (e) { sc = 0; }
        out.push({ idx: i, score: sc, card: view.hand[i] });
      }
      out.sort(function (a, b) { return b.score - a.score; });
      return out;
    }
    function hwWhy(cardObj, view) {
      var ms = hwFind(view.field || [], cardObj.m);
      var kind = { gwang: '광', yeol: '열끗', ttang: '띠', pi: '피', doublepi: '쌍피' }[cardObj.kind] || '패';
      if (ms.length) {
        var names = ms.map(function (i) { return { gwang: '광', yeol: '열끗', ttang: '띠', pi: '피', doublepi: '쌍피' }[view.field[i].kind] || '패'; }).join('·');
        return { pros: '바닥의 ' + cardObj.m + '월 ' + names + '와 짝이 맞아 두 장을 가져와요', cons: '없음' };
      }
      return { pros: '짝이 없어 바닥에 버려요', cons: '상대에게 좋은 바닥 패를 줄 수 있어요' };
    }

    /* ---- 장기 ---- */
    var JGV = { r: '차', h: '마', e: '상', a: '사', k: '장', c: '포', p: '졸' };
    function jFlat(rows) {
      var flat = [];
      for (var r = 0; r < 10; r++) {
        var row = String(rows[r] || '.........').replace(/\s/g, '');
        while (row.length < 9) row += '.';
        for (var cc = 0; cc < 9; cc++) { var ch = row.charAt(cc); flat.push(ch === '.' ? '' : ch); }
      }
      return flat;
    }
    function jMoves(flat, side) { return JG.legalMoves(flat, side); }
    function jTop(flat, side, limit) {
      var ms = JG.legalMoves(flat, side), base = JG.evalBoard(flat), opp = side === 'p' ? 'a' : 'p', out = [];
      for (var i = 0; i < ms.length; i++) {
        var nb = JG.applyMove(flat, ms[i]);
        var chk = JG.inCheck(nb, opp);
        out.push({ mv: ms[i], score: (JG.evalBoard(nb) - base) + (chk ? 25 : 0), cap: flat[ms[i].to], chk: chk });
      }
      out.sort(function (a, b) { return b.score - a.score; });
      return out.slice(0, limit);
    }
    function jTopFrom(flat, side, fromSq, limit) {
      var ms = JG.legalMoves(flat, side), base = JG.evalBoard(flat), opp = side === 'p' ? 'a' : 'p', out = [];
      for (var i = 0; i < ms.length; i++) {
        if (ms[i].from !== fromSq) continue;
        var nb = JG.applyMove(flat, ms[i]);
        var chk = JG.inCheck(nb, opp);
        out.push({ mv: ms[i], score: (JG.evalBoard(nb) - base) + (chk ? 25 : 0), cap: flat[ms[i].to], chk: chk });
      }
      out.sort(function (a, b) { return b.score - a.score; });
      return out.slice(0, limit);
    }
    function jWhy(x, flat) {
      var pros = [], cons = [];
      if (x.cap) pros.push('상대 ' + (JGV[x.cap.toLowerCase()] || '기물') + '를 잡아요');
      if (x.chk) pros.push('장군을 걸어요');
      if (x.score > 2 && !pros.length) pros.push('자리를 넓혀요');
      if (x.score <= -30) cons.push('기물을 잃을 수 있어요');
      return { pros: pros.join(', ') || '진형을 단단히 지켜요', cons: cons.join(', ') || '큰 위험 없음' };
    }
    function jCell(flat, sq) { return '(' + (Math.floor(sq / 9) + 1) + '행 ' + ((sq % 9) + 1) + '열)'; }

    /* ---- 바둑 ---- */
    function gFlat(rows, n) {
      var flat = [];
      for (var r = 0; r < n; r++) {
        var row = String(rows[r] || '').replace(/\s/g, '');
        while (row.length < n) row += '.';
        for (var cc = 0; cc < n; cc++) {
          var ch = row.charAt(cc);
          flat.push(ch === 'B' || ch === 'b' ? 1 : (ch === 'W' || ch === 'w' ? 2 : 0));
        }
      }
      return flat;
    }
    function gNearEmpty(flat, n) {
      var pts = [], any = false;
      for (var i = 0; i < n * n; i++) if (flat[i]) { any = true; break; }
      if (!any) { var m = Math.floor(n / 2); return [[m, m], [m - 1, m - 1], [m - 1, m + 1], [m + 1, m - 1], [m + 1, m + 1]]; }
      for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) {
        if (flat[r * n + c]) continue;
        var near = false;
        for (var dr = -2; dr <= 2 && !near; dr++) for (var dc = -2; dc <= 2; dc++) {
          var rr = r + dr, cc = c + dc;
          if (rr >= 0 && rr < n && cc >= 0 && cc < n && flat[rr * n + cc]) { near = true; break; }
        }
        if (near) pts.push([r, c]);
      }
      return pts;
    }
    function gTop(flat, n, p, moveNum, limit) {
      var pts = gNearEmpty(flat, n), out = [];
      for (var i = 0; i < pts.length; i++) {
        var res = GO.scoreFor(flat, n, pts[i][0], pts[i][1], moveNum, p);
        if (res) out.push({ r: pts[i][0], c: pts[i][1], score: res.score, res: res });
      }
      out.sort(function (a, b) { return b.score - a.score; });
      return out.slice(0, limit);
    }
    function gWhy(x, flat, n, p) {
      var res = x.res, pros = [], cons = [];
      if (res.captured > 0) pros.push('상대 돌 ' + res.captured + '개를 따내요');
      /* 이어지는 내 돌이 단수(활로 1)였으면 구제 */
      var nb = [[x.r - 1, x.c], [x.r + 1, x.c], [x.r, x.c - 1], [x.r, x.c + 1]], saved = false;
      for (var i = 0; i < nb.length; i++) {
        var rr = nb[i][0], cc = nb[i][1];
        if (rr < 0 || rr >= n || cc < 0 || cc >= n) continue;
        if (flat[rr * n + cc] === p) { var g = GO.group(flat, n, rr, cc); if (g && g.libCount === 1) saved = true; }
      }
      if (saved) pros.push('위험한 내 돌을 살려요');
      if (res.ownLibs >= 3) pros.push('활로가 ' + res.ownLibs + '개로 넓어져요');
      else if (res.ownLibs === 2) pros.push('활로가 2개로 안전해요');
      else if (res.ownLibs === 1) cons.push('활로가 1개뿐이라 바로 따일 수 있어요');
      return { pros: pros.join(', ') || '자리를 넓혀요', cons: cons.join(', ') || '큰 위험 없음' };
    }
    function gTrueEye(flat, n, r, cc, p) {
      if (flat[r * n + cc] !== 0) return false;
      var nb = [[r - 1, cc], [r + 1, cc], [r, cc - 1], [r, cc + 1]], cnt = 0;
      for (var i = 0; i < nb.length; i++) {
        var rr = nb[i][0], kk = nb[i][1];
        if (rr < 0 || rr >= n || kk < 0 || kk >= n) continue;
        cnt++; if (flat[rr * n + kk] !== p) return false;
      }
      return cnt >= 2;
    }

    /* ============================================================
       고스톱 교안 (6차례)
       ============================================================ */
    var HWATU = {
      name: '고스톱', icon: '🃏',
      lessons: [
        /* ---- 1. 화투 48장 ---- */
        {
          id: 'hwatu-48', icon: '🃏', title: '화투 48장 — 한 달에 네 장', desc: '같은 달 짝 찾기와 광 5장',
          intro: '화투는 한 달에 네 장씩, 열두 달 모두 마흔여덟 장이에요. 같은 달 그림끼리 짝을 이뤄요.',
          steps: [
            {
              mode: 'explore', say: '3월 벚꽃이 네 장 있어요. 한 장씩 눌러서 어떤 패인지 들어 보세요.',
              view: { kind: 'hwatu', field: cs([[3, 'gwang'], [3, 'ttang'], [3, 'pi', 0], [3, 'pi', 1]]), fieldLabel: '3월 벚꽃 네 장 — 눌러 보세요' },
              hint: '네 장을 모두 누르면 다음으로 넘어가요.',
              onTap: function (sel, api) {
                if (sel.group !== 'field') return;
                var card = api.cards().field[sel.idx];
                var k = card.kind;
                api.mark(sel);
                var txt = k === 'gwang' ? '3월 광! 반짝이는 벚꽃 그림이에요. 광은 아주 귀한 패예요.'
                  : k === 'ttang' ? '3월 홍단 띠! 빨간 띠는 1·2·3월을 모으면 홍단 3점이에요.'
                    : '3월 피! 피는 열 장을 모으면 1점부터 세요.';
                var stt = api.state(); stt.foundN = (stt.foundN || {});
                stt.foundN[sel.idx] = 1;
                var n = 0; for (var key in stt.foundN) n++;
                if (n >= 4) api.complete('3월은 이렇게 네 장이에요 — 광, 띠, 피, 피. 열두 달 모두 같은 방법이에요.');
                else api.soft(txt);
              },
              sol: { taps: [{ group: 'field', idx: 0 }, { group: 'field', idx: 1 }, { group: 'field', idx: 2 }, { group: 'field', idx: 3 }] }
            },
            {
              mode: 'explore', say: '광은 모두 다섯 장이에요. 그중 12월 비광은 비를 맞은 특별한 광이에요. 12월 비광을 찾아 눌러 보세요.',
              hint: '맨 오른쪽 패가 12월 비광이에요.',
              view: { kind: 'hwatu', field: cs([[1, 'gwang'], [3, 'gwang'], [8, 'gwang'], [11, 'gwang'], [12, 'gwang']]), fieldLabel: '광 다섯 장' },
              onTap: function (sel, api) {
                if (sel.group !== 'field') return;
                if (sel.idx === 4) {
                  api.mark(sel);
                  api.complete('12월 비광이에요! 광 세 장에 비광이 끼면 3점이 아니라 2점이 돼요. 나머지 네 장은 비 없는 광이에요.');
                } else api.soft(['1월 송학 광이에요.', '3월 벚꽃 광이에요.', '8월 공산 광이에요.', '11월 오동 광이에요.'][sel.idx] + ' 12월 비광을 찾아 보세요.');
              },
              sol: { taps: [{ group: 'field', idx: 4 }] }
            },
            {
              mode: 'choice', say: '화투는 무엇으로 짝을 찾을까요?',
              hint: '같은 달 그림이 붙어 있어요.',
              view: { kind: 'choice', choices: ['같은 달 그림끼리', '숫자가 같아야 해요', '색이 같아야 해요'] },
              judge: function (sel) {
                if (sel.choice === 0) return { ok: true, say: '맞아요! 화투는 같은 달 그림끼리 짝을 이뤄요. 3월 패는 3월 패하고만 맞아요.' };
                return { ok: false, say: '숫자나 색이 아니라 같은 달 그림이 짝이에요.' };
              },
              sol: { choice: 0 }
            }
          ]
        },

        /* ---- 2. 같은 달 맞추기 ---- */
        {
          id: 'hwatu-match', icon: '🎴', title: '같은 달 맞추기 — 내 패와 바닥', desc: '내 손패에서 낼 패 고르기',
          intro: '내 차례에는 손패에서 한 장을 내요. 바닥에 같은 달 패가 있으면 두 장을 가져와요.',
          steps: [
            {
              mode: 'pick', say: '내 손패는 세 장이에요. 바닥에 3월 띠가 있어요. 바닥과 같은 달인 내 손패를 눌러 보세요.',
              hint: '바닥의 3월 띠와 같은 달은 3월이에요.',
              view: { kind: 'hwatu', hand: cs([[3, 'gwang'], [7, 'ttang'], [5, 'pi', 0]]), field: cs([[3, 'ttang'], [8, 'gwang'], [11, 'pi', 0]]) },
              recos: function (api) {
                var stt = api.state(), v = stt.step.view, top = hwBestHandIdx(v).slice(0, 2);
                return top.map(function (x) {
                  var w = hwWhy(x.card, v);
                  return { sel: { group: 'hand', idx: x.idx }, title: '내 손패 ' + (x.idx + 1) + '번째 — ' + { gwang: '광', yeol: '열끗', ttang: '띠', pi: '피' }[x.card.kind], pros: w.pros, cons: w.cons };
                });
              },
              judge: function (sel, api) {
                var v = api.state().step.view;
                if (sel.group !== 'hand') return { ok: false, say: '바닥이 아니라 내 손패에서 낼 패를 골라야 해요.' };
                var card = v.hand[sel.idx];
                var ms = hwFind(v.field, card.m);
                if (ms.length) {
                  var f = v.field[ms[0]];
                  return { ok: true, highlight: [{ group: 'field', idx: ms[0] }], say: (card.m) + '월 패를 내서 바닥의 같은 ' + card.m + '월 패와 함께 가져왔어요! 같은 달은 한꺼번에 두 장을 가져가요.' };
                }
                return { ok: false, say: '그 패는 바닥에 같은 달이 없어서 그냥 버려지게 돼요. 바닥의 3월 띠와 짝이 맞는 패를 찾아 보세요.' };
              },
              sol: { group: 'hand', idx: 0 }
            },
            {
              mode: 'pick', say: '이번엔 내 손에 4월 열끗과 4월 피가 같이 있어요. 바닥에 4월 띠가 있어요. 무엇을 내면 더 좋을까요?',
              hint: '어느 패를 내든 4월 띠를 가져와요. 내가 낸 패도 내 것이 되는 걸 기억해요!',
              view: { kind: 'hwatu', hand: cs([[4, 'yeol'], [4, 'pi', 0], [9, 'pi', 0]]), field: cs([[4, 'ttang'], [9, 'pi', 1], [11, 'pi', 1]]) },
              recos: function (api) {
                var v = api.state().step.view, top = hwBestHandIdx(v).slice(0, 2);
                return top.map(function (x) {
                  var w = hwWhy(x.card, v);
                  return { sel: { group: 'hand', idx: x.idx }, title: '내 손패 ' + (x.idx + 1) + '번째 — ' + { gwang: '광', yeol: '열끗', ttang: '띠', pi: '피' }[x.card.kind], pros: w.pros, cons: w.cons };
                });
              },
              judge: function (sel, api) {
                var v = api.state().step.view;
                if (sel.group !== 'hand') return { ok: false, say: '내 손패에서 낼 패를 골라 주세요.' };
                var card = v.hand[sel.idx];
                if (sel.idx === 0) {
                  var ms = hwFind(v.field, 4);
                  return { ok: true, highlight: [{ group: 'field', idx: ms[0] }], say: '4월 열끗을 내면 바닥의 4월 띠와 함께, 내가 낸 열끗도 내 것이 돼요. 점수가 더 높은 패를 내는 게 좋아요!' };
                }
                if (sel.idx === 1) return { ok: false, say: '4월 피를 내도 4월 띠는 가져오지만, 내가 낸 피는 점수가 낮아요. 열끗을 내면 열끗까지 내 것이 돼요.' };
                return { ok: false, say: '9월 피는 바닥의 9월 피와 짝이 맞지만, 지금은 4월 띠를 가져오는 게 더 커요.' };
              },
              sol: { group: 'hand', idx: 0 }
            },
            {
              mode: 'choice', say: '같은 달 패가 바닥에 두 장 있으면 어느 것을 가져가나요?',
              hint: '점수가 높은 패를 먼저 가져가요.',
              view: { kind: 'choice', choices: ['점수가 더 높은 패', '아무거나 상관없어요'] },
              judge: function (sel) {
                if (sel.choice === 0) return { ok: true, say: '맞아요! 같은 달이 여러 장이면 광·열끗·띠처럼 점수가 높은 패를 먼저 가져가요.' };
                return { ok: false, say: '같은 달이 여러 장이면 점수가 더 높은 패를 먼저 가져가요.' };
              },
              sol: { choice: 0 }
            }
          ]
        },

        /* ---- 3. 점수 세기 ---- */
        {
          id: 'hwatu-score', icon: '🧮', title: '점수 세기 — 광·열끗·띠·피', desc: '7점부터 고/스톱',
          intro: '고스톱 점수는 광, 열끗, 띠, 피를 모아서 세요. 7점부터 고를 부를 수 있어요.',
          steps: [
            {
              mode: 'choice', say: '내가 광 세 장을 모았어요. 비광은 없어요. 몇 점일까요?',
              hint: '광은 세 장부터 점수가 붙어요.',
              view: { kind: 'hwatu', got: cs([[1, 'gwang'], [3, 'gwang'], [8, 'gwang']]), gotLabel: '내가 먹은 패 — 광 세 장' },
              choicesView: true,
              judge: function (sel, api) {
                var got = api.state().step.view.got, t = hwScore(got).total;
                if (sel.choice === t - 1) return { ok: true, say: '광 세 장(비광 없이)은 3점이에요. 비광이 끼면 2점으로 줄어요.' };
                return { ok: false, say: '다시 세어 볼까요? 광 세 장(비광 없이)은 3점이에요.' };
              },
              choices: ['1점', '2점', '3점'],
              sol: { choice: 2 }
            },
            {
              mode: 'choice', say: '이번엔 열끗 다섯 장이에요. 몇 점일까요?',
              hint: '열끗은 다섯 장부터 1점이에요.',
              view: { kind: 'hwatu', got: cs([[2, 'yeol'], [4, 'yeol'], [5, 'yeol'], [6, 'yeol'], [7, 'yeol']]), gotLabel: '내가 먹은 패 — 열끗 다섯 장' },
              choices: ['0점', '1점', '2점'],
              judge: function (sel, api) {
                var t = hwScore(api.state().step.view.got).total;
                if (sel.choice === t) return { ok: true, say: '열끗 다섯 장은 1점이에요. 여섯 장이면 2점, 일곱 장이면 3점이에요.' };
                return { ok: false, say: '열끗은 다섯 장부터 1점이에요. 여섯 장이면 2점이에요.' };
              },
              sol: { choice: 1 }
            },
            {
              mode: 'choice', say: '피를 열 장 모았어요. 몇 점일까요?',
              hint: '피는 열 장부터 1점이에요.',
              view: { kind: 'hwatu', got: cs([[1, 'pi', 0], [2, 'pi', 0], [3, 'pi', 0], [4, 'pi', 0], [5, 'pi', 0], [6, 'pi', 0], [7, 'pi', 0], [9, 'pi', 0], [10, 'pi', 0], [11, 'pi', 0]]), gotLabel: '내가 먹은 패 — 피 열 장' },
              choices: ['0점', '1점', '2점'],
              judge: function (sel, api) {
                var t = hwScore(api.state().step.view.got).total;
                if (sel.choice === t) return { ok: true, say: '피 열 장은 1점이에요. 쌍피는 두 장으로 세어요.' };
                return { ok: false, say: '피는 열 장부터 1점이에요.' };
              },
              sol: { choice: 1 }
            },
            {
              mode: 'choice', say: '이제 한꺼번에 세어 볼까요? 광 세 장, 열끗 다섯 장, 띠 다섯 장, 피 열 장을 모았어요. 모두 몇 점일까요?',
              hint: '광 3점 + 열끗 1점 + 띠 1점 + 피 1점을 더해요.',
              view: { kind: 'hwatu', got: concat(cs([[1, 'gwang'], [3, 'gwang'], [8, 'gwang']]), cs([[2, 'yeol'], [4, 'yeol'], [5, 'yeol'], [6, 'yeol'], [7, 'yeol']]), cs([[1, 'ttang'], [4, 'ttang'], [6, 'ttang'], [9, 'ttang'], [12, 'ttang']]), cs([[1, 'pi', 0], [2, 'pi', 0], [3, 'pi', 0], [4, 'pi', 0], [5, 'pi', 0], [6, 'pi', 0], [7, 'pi', 0], [9, 'pi', 0], [10, 'pi', 0], [11, 'pi', 0]])), gotLabel: '내가 먹은 패 — 광3·열끗5·띠5·피10' },
              choices: ['4점', '6점', '9점'],
              judge: function (sel, api) {
                var t = hwScore(api.state().step.view.got).total;
                if (t === 6 && sel.choice === 1) return { ok: true, say: '정확해요! 광 3점 + 열끗 1점 + 띠 1점 + 피 1점 = 모두 6점이에요. 이렇게 7점부터 고를 부를 수 있어요.' };
                return { ok: false, say: '광 3점, 열끗 1점, 띠 1점, 피 1점을 더하면 모두 6점이에요.' };
              },
              sol: { choice: 1 }
            }
          ]
        },

        /* ---- 4. 고/스톱 ---- */
        {
          id: 'hwatu-gostop', icon: '✋', title: '고(GO)냐 스톱이냐 — 욕심의 타이밍', desc: '엔진 승률로 판단 배우기',
          intro: '7점부터 고를 부를 수 있어요. 고를 부르면 판이 커지고, 스톱을 부르면 지금 점수로 이겨요.',
          steps: [
            {
              mode: 'choice', say: '지금 7점이에요. 남은 패도 넉넉해요. 고를 부르면 판이 커지고, 스톱을 부르면 지금 점수로 이겨요. 어떻게 할까요?',
              hint: 'AI 엔진 계산으로는 지금 고를 부를 확률이 아주 높아요.',
              view: { kind: 'hwatu', got: concat(cs([[1, 'gwang'], [3, 'gwang'], [8, 'gwang']]), cs([[1, 'ttang'], [2, 'ttang'], [3, 'ttang']]), cs([[2, 'yeol'], [4, 'yeol'], [5, 'yeol'], [6, 'yeol'], [7, 'yeol']])), gotLabel: '내가 먹은 패 — 7점' },
              choices: ['🔥 고! (계속 가기)', '✋ 스톱! (지금 이기기)'],
              judge: function (sel, api) {
                var v = api.state().step.view;
                var sc = hwScore(v.got).total;
                var chance = HW.aiGoChance(sc, 0, 9, 0);
                if (sel.choice === 0) return { ok: true, say: '좋아요! 엔진 계산으로도 지금은 고를 부를 확률이 ' + Math.round(chance * 100) + '%로 높아요. 점수가 낮고 남은 패가 많을 때는 욕심내도 좋아요.' };
                return { ok: false, say: '지금 점수 ' + sc + '점은 낮은 편이고 남은 패도 많아요. 엔진 계산으로는 고를 부를 확률이 ' + Math.round(chance * 100) + '%예요. 조금 더 욕심내도 좋아요.' };
              },
              sol: { choice: 0 }
            },
            {
              mode: 'choice', say: '이번엔 12점인데, 벌써 한 번 고를 불렀고 남은 패가 두 장뿐이에요. 계속 갈까요, 여기서 멈출까요?',
              hint: 'AI 엔진 계산으로는 스톱 확률이 높아요.',
              view: { kind: 'hwatu', got: concat(cs([[1, 'gwang'], [3, 'gwang'], [8, 'gwang']]), cs([[2, 'yeol'], [4, 'yeol'], [8, 'yeol'], [5, 'yeol'], [6, 'yeol'], [7, 'yeol']]), cs([[1, 'ttang'], [4, 'ttang'], [6, 'ttang'], [9, 'ttang'], [12, 'ttang']]), cs([[1, 'pi', 0], [2, 'pi', 0], [3, 'pi', 0], [4, 'pi', 0], [5, 'pi', 0], [6, 'pi', 0], [7, 'pi', 0], [9, 'pi', 0], [10, 'pi', 0], [11, 'pi', 0]])), gotLabel: '내가 먹은 패 — 12점' },
              choices: ['🔥 고! (계속 가기)', '✋ 스톱! (지금 이기기)'],
              judge: function (sel, api) {
                var v = api.state().step.view;
                var sc = hwScore(v.got).total;
                var chance = HW.aiGoChance(sc, 1, 2, 0);
                if (sel.choice === 1) return { ok: true, say: '정확해요! 점수 12점에 한 번 고, 남은 패 두 장 — 엔진 계산으로 고를 부를 확률은 ' + Math.round(chance * 100) + '%뿐이에요. 계속 가다 상대가 크게 이기면 그만큼 잃어요. 지금 멈추는 게 좋아요.' };
                return { ok: false, say: '12점에 한 번 고, 남은 패가 두 장뿐이에요. 엔진 계산으로 계속 갈 확률은 ' + Math.round(chance * 100) + '%뿐! 욕심을 내면 상대에게 기회가 가요.' };
              },
              sol: { choice: 1 }
            }
          ]
        },

        /* ---- 5. 족보 ---- */
        {
          id: 'hwatu-combo', icon: '🏆', title: '족보 완성 — 고도리·홍단·청단·초단', desc: '보너스 점수 족보 찾기',
          intro: '같은 종류를 정해진 장수만큼 모으면 보너스 점수가 붙어요. 고도리와 홍단·청단·초단이에요.',
          steps: [
            {
              mode: 'explore', say: '고도리는 2월·4월·8월 열끗 세 장이에요. 고도리 세 장을 모두 눌러 보세요.',
              hint: '5월 열끗은 고도리가 아니에요.',
              view: { kind: 'hwatu', got: cs([[2, 'yeol'], [4, 'yeol'], [5, 'yeol'], [8, 'yeol']]), gotLabel: '내가 먹은 패 — 열끗 네 장' },
              onTap: function (sel, api) {
                if (sel.group !== 'got') return;
                var card = api.cards().got[sel.idx];
                var stt = api.state();
                if (card && card.godori) {
                  api.mark(sel);
                  stt.foundN = stt.foundN || {}; stt.foundN[sel.idx] = 1;
                  var n = 0; for (var k in stt.foundN) n++;
                  if (n >= 3) api.complete('고도리 완성! 2·4·8월 열끗 세 장을 모으면 5점을 더 받아요.');
                  else api.soft(card.m + '월 열끗이에요. 고도리 세 장 중 ' + n + '장 모았어요.');
                } else api.soft('5월 열끗은 고도리가 아니에요. 2·4·8월 열끗을 찾아 보세요.');
              },
              sol: { taps: [{ group: 'got', idx: 0 }, { group: 'got', idx: 1 }, { group: 'got', idx: 3 }] }
            },
            {
              mode: 'explore', say: '홍단은 1·2·3월 빨간 띠 세 장이에요. 홍단 세 장을 모두 눌러 보세요.',
              hint: '빨간 띠만 홍단이에요. 파란 띠는 청단이에요.',
              view: { kind: 'hwatu', got: cs([[1, 'ttang'], [2, 'ttang'], [3, 'ttang'], [6, 'ttang'], [9, 'ttang']]), gotLabel: '내가 먹은 패 — 띠 다섯 장' },
              onTap: function (sel, api) {
                if (sel.group !== 'got') return;
                var card = api.cards().got[sel.idx], stt = api.state();
                if (card && card.tc === 'hong') {
                  api.mark(sel);
                  stt.foundN = stt.foundN || {}; stt.foundN[sel.idx] = 1;
                  var n = 0; for (var k in stt.foundN) n++;
                  if (n >= 3) api.complete('홍단 완성! 1·2·3월 빨간 띠 세 장을 모으면 3점을 더 받아요.');
                  else api.soft(card.m + '월 홍단 띠예요. ' + n + '장 모았어요.');
                } else api.soft(card.m + '월 띠는 파란색이에요. 청단(6·9·10월)이에요. 빨간 띠를 찾아 보세요.');
              },
              sol: { taps: [{ group: 'got', idx: 0 }, { group: 'got', idx: 1 }, { group: 'got', idx: 2 }] }
            },
            {
              mode: 'choice', say: '청단은 몇 월 띠 세 장일까요?',
              hint: '파란 띠는 6월, 9월, 10월이에요.',
              view: { kind: 'choice', choices: ['1·2·3월', '6·9·10월', '4·5·7월'] },
              judge: function (sel) {
                if (sel.choice === 1) return { ok: true, say: '맞아요! 청단은 6·9·10월 파란 띠, 초단은 4·5·7월 초록 띠예요. 각각 3점이에요!' };
                return { ok: false, say: '1·2·3월은 홍단, 4·5·7월은 초단이에요. 청단은 6·9·10월 파란 띠예요.' };
              },
              sol: { choice: 1 }
            }
          ]
        },

        /* ---- 6. 피박·광박 ---- */
        {
          id: 'hwatu-pibak', icon: '🛡️', title: '피박·광박 막는 법', desc: '박(배수)을 피하는 선택',
          intro: '상대가 이길 때 내 피가 적거나 광이 없으면 점수가 두 배로 커져요. 그걸 박이라고 해요.',
          steps: [
            {
              mode: 'pick', say: '상대가 광을 두 장이나 먹었어요. 내가 광을 한 장도 없으면 상대가 이길 때 점수가 두 배! 바닥에 8월 광이 보여요. 같은 달 패를 내서 광을 가져와 막아 보세요.',
              hint: '내 손패의 8월 열끗이 바닥의 8월 광과 짝이 맞아요.',
              view: { kind: 'hwatu', hand: cs([[8, 'yeol'], [4, 'pi', 0], [6, 'ttang']]), field: cs([[8, 'gwang'], [4, 'yeol'], [6, 'pi', 1], [9, 'pi', 1]]) },
              recos: function (api) {
                var v = api.state().step.view, top = hwBestHandIdx(v).slice(0, 2);
                return top.map(function (x) {
                  var w = hwWhy(x.card, v);
                  return { sel: { group: 'hand', idx: x.idx }, title: '내 손패 ' + (x.idx + 1) + '번째 — ' + { gwang: '광', yeol: '열끗', ttang: '띠', pi: '피' }[x.card.kind], pros: w.pros, cons: w.cons };
                });
              },
              judge: function (sel, api) {
                var v = api.state().step.view;
                if (sel.group !== 'hand') return { ok: false, say: '내 손패에서 낼 패를 골라 주세요.' };
                var card = v.hand[sel.idx];
                if (card.m === 8) {
                  var ms = hwFind(v.field, 8);
                  return { ok: true, highlight: [{ group: 'field', idx: ms[0] }], say: '8월 열끗을 내서 바닥의 8월 광을 가져왔어요! 이제 내 광이 한 장 생겼으니 광박 걱정이 없어요.' };
                }
                return { ok: false, say: '그 패도 짝은 맞지만, 8월 광을 가져와야 광박을 막을 수 있어요. 8월 패를 찾아 보세요.' };
              },
              sol: { group: 'hand', idx: 0 }
            },
            {
              mode: 'choice', say: '피박은 내 피가 몇 장 이하일 때 걸릴까요?',
              hint: '2인 고스톱 기준 피 7장 이하예요.',
              view: { kind: 'choice', choices: ['5장 이하', '7장 이하', '10장 이하'] },
              judge: function (sel) {
                if (sel.choice === 1) return { ok: true, say: '맞아요! 2인 고스톱에서 내 피가 7장 이하면, 상대가 이길 때 점수가 두 배(피박)가 돼요. 피를 꾸준히 모아 10장을 넘기면 1점도 받고 박도 피할 수 있어요.' };
                return { ok: false, say: '2인 고스톱에서는 내 피가 7장 이하일 때 피박이에요.' };
              },
              sol: { choice: 1 }
            },
            {
              mode: 'choice', say: '광 3장에 비광이 들어가면 몇 점일까요?',
              hint: '비광이 없는 광 3장은 3점, 비광이 끼면 조금 줄어요.',
              view: { kind: 'choice', choices: ['2점', '3점', '4점'] },
              judge: function (sel) {
                if (sel.choice === 0) return { ok: true, say: '맞아요! 비광이 낀 광 3장은 2점이에요. 비 없는 광 3장은 3점이에요.' };
                return { ok: false, say: '비광이 낀 광 3장은 2점이에요. 비 없는 광 3장은 3점이에요.' };
              },
              sol: { choice: 0 }
            }
          ]
        }
      ]
    };

    /* 화투 객관식 단계는 view.kind 대신 choices 배열을 쓴다 — 런타임이 읽도록 view 로 옮겨 준다 */
    (function () {
      var ls = HWATU.lessons;
      for (var i = 0; i < ls.length; i++) for (var j = 0; j < ls[i].steps.length; j++) {
        var s = ls[i].steps[j];
        if (s.mode === 'choice' && s.choices && (!s.view || s.view.kind !== 'choice')) {
          var gotView = s.view || {};
          gotView.kind = gotView.kind && gotView.kind !== 'hwatu' ? gotView.kind : (gotView.got ? 'hwatu' : 'choice');
          if (gotView.kind === 'hwatu') { gotView.choices = s.choices; gotView.choiceAbove = true; }
          else gotView.choices = s.choices;
          s.view = gotView;
        }
      }
    })();

    /* ============================================================
       장기 교안 (6차례)
       ============================================================ */
    var JG_INIT = [
      'rheakaehr',
      '.........',
      '.c.....c.',
      'p.p.p.p.p',
      '.........',
      '.........',
      'P.P.P.P.P',
      '.C.....C.',
      '.........',
      'RHEAKAEHR'
    ];

    var JANGGI = {
      name: '장기', icon: '♟',
      lessons: [
        {
          id: 'janggi-pieces', icon: '♟', title: '장기판과 기물 이름', desc: '차·마·상·사·장·포·졸',
          intro: '장기판은 9줄 곱하기 10줄, 모두 90칸이에요. 아래쪽 초(빨간 글씨)가 내 편이에요.',
          steps: [
            {
              mode: 'explore', say: '판에서 초의 "마" 두 개를 모두 눌러 보세요.',
              hint: '아래쪽 맨 끝줄, 양옆에서 두 번째 칸에 있어요.',
              view: { kind: 'janggi', board: JG_INIT, side: 'p' },
              onTap: function (sel, api) {
                var flat = api.janggiBoard(), p = flat[sel.sq];
                var stt = api.state(); stt.foundN = stt.foundN || {};
                if (p === 'H') {
                  api.mark({ sq: sel.sq }); stt.foundN[sel.sq] = 1;
                  var n = 0; for (var k in stt.foundN) n++;
                  if (n >= 2) api.complete('마는 여덟 방향으로 가지만, 코 모양의 다리(멱)가 막히면 못 가요.');
                  else api.soft('마 한 개를 찾았어요. 하나 더 찾아보세요.');
                } else if (p) api.soft(JGV[p.toLowerCase()] + '는 마가 아니에요. 초의 마 두 개를 찾아보세요.');
                else api.soft('빈 칸이에요. 초의 마를 눌러 주세요.');
              },
              sol: { taps: [{ sq: [9, 1] }, { sq: [9, 7] }] }
            },
            {
              mode: 'explore', say: '이번엔 초의 "차" 두 개를 모두 눌러 보세요.',
              hint: '아래쪽 맨 끝줄, 양쪽 맨 끝 칸이에요.',
              view: { kind: 'janggi', board: JG_INIT, side: 'p' },
              onTap: function (sel, api) {
                var flat = api.janggiBoard(), p = flat[sel.sq], stt = api.state(); stt.foundN = stt.foundN || {};
                if (p === 'R') {
                  api.mark({ sq: sel.sq }); stt.foundN[sel.sq] = 1;
                  var n = 0; for (var k in stt.foundN) n++;
                  if (n >= 2) api.complete('차는 가로세로로 쭉! 길이 열려 있으면 한 번에 멀리까지 갑니다.');
                  else api.soft('차 한 개를 찾았어요. 반대쪽도 찾아보세요.');
                } else if (p) api.soft(JGV[p.toLowerCase()] + '는 차가 아니에요.');
                else api.soft('빈 칸이에요. 초의 차를 눌러 주세요.');
              },
              sol: { taps: [{ sq: [9, 0] }, { sq: [9, 8] }] }
            },
            {
              mode: 'explore', say: '이번엔 초의 "포" 두 개를 모두 눌러 보세요.',
              hint: '아래쪽에서 두 번째 줄, 양옆으로 두 번째 칸에 있어요.',
              view: { kind: 'janggi', board: JG_INIT, side: 'p' },
              onTap: function (sel, api) {
                var flat = api.janggiBoard(), p = flat[sel.sq], stt = api.state(); stt.foundN = stt.foundN || {};
                if (p === 'C') {
                  api.mark({ sq: sel.sq }); stt.foundN[sel.sq] = 1;
                  var n = 0; for (var k in stt.foundN) n++;
                  if (n >= 2) api.complete('포는 기물 하나를 넘어서 잡아요. 넘을 것이 없으면 못 가요.');
                  else api.soft('포 한 개를 찾았어요. 하나 더 찾아보세요.');
                } else if (p) api.soft(JGV[p.toLowerCase()] + '는 포가 아니에요.');
                else api.soft('빈 칸이에요. 초의 포를 눌러 주세요.');
              },
              sol: { taps: [{ sq: [7, 1] }, { sq: [7, 7] }] }
            },
            {
              mode: 'explore', say: '마지막으로 초의 "장"(왕)을 눌러 보세요.',
              hint: '아래쪽 맨 끝줄 한가운데, 궁성 안에 있어요.',
              view: { kind: 'janggi', board: JG_INIT, side: 'p' },
              onTap: function (sel, api) {
                var flat = api.janggiBoard();
                if (flat[sel.sq] === 'K') { api.mark({ sq: sel.sq }); api.complete('장은 궁성(3×3) 안에서만 움직여요. 장이 잡히거나 갈 곳이 없으면 지는 거예요.'); }
                else api.soft('그곳은 장이 아니에요. 궁성 한가운데의 초를 찾아보세요.');
              },
              sol: { taps: [{ sq: [9, 4] }] }
            }
          ]
        },
        {
          id: 'janggi-horse', icon: '🐴', title: '마의 이동 — 다리(멱)', desc: '팔방 점프와 막힌 다리',
          intro: '마는 한 번에 두 칸 앞으로 가고, 옆으로 한 칸 꺾여요. 이때 "다리(멱)"가 막히면 그 방향으로는 못 가요.',
          steps: [
            {
              mode: 'pick', say: '초의 마가 있어요. 마가 갈 수 있는 곳을 하나 눌러 보세요.',
              hint: '두 칸 앞으로 가고 옆으로 한 칸 꺾인 자리예요.',
              view: { kind: 'janggi', side: 'p', src: [7, 4], board: ['....k....', '.........', '.........', '.........', '.........', '...p.....', '.........', '....H....', '.........', '....K....'] },
              recos: function (api) {
                var flat = api.janggiBoard(), top = jTopFrom(flat, 'p', 7 * 9 + 4, 3);
                return top.map(function (x) { var w = jWhy(x, flat); return { sel: { from: x.mv.from, to: x.mv.to }, title: jCell(flat, x.mv.to) + '로 이동', pros: w.pros, cons: w.cons }; });
              },
              judge: function (sel, api) {
                var flat = api.janggiBoard();
                var ms = jMoves(flat, 'p').filter(function (m) { return m.from === sel.from && m.to === sel.to; });
                if (!ms.length) return { ok: false, say: '그 자리로는 마가 갈 수 없어요. 두 칸 앞으로 가고 옆으로 한 칸 꺾인 곳을 찾아 보세요.' };
                var nb = JG.applyMove(flat, ms[0]);
                var cap = flat[sel.to];
                var say = cap === 'p' ? '상대 병을 잡았어요! 마는 이렇게 코 모양으로 뛰어서 잡아요.' : '좋아요! 마가 한 번 움직였어요. 이렇게 여덟 방향으로 점프할 수 있어요.';
                return { ok: true, say: say, nextBoard: nb };
              },
              sol: { from: [7, 4], to: [6, 2] }
            },
            {
              mode: 'pick', say: '이번엔 마 바로 앞에 내 병이 서 있어요. 앞다리(멱)가 막히면 위쪽 두 곳으로는 못 가요. 그래도 갈 수 있는 곳을 하나 눌러 보세요.',
              hint: '옆이나 뒤쪽으로는 다리가 막히지 않아요.',
              view: { kind: 'janggi', side: 'p', src: [7, 4], board: ['....k....', '.........', '.........', '.........', '.........', '...p.....', '....P....', '....H....', '.........', '....K....'] },
              recos: function (api) {
                var flat = api.janggiBoard(), top = jTopFrom(flat, 'p', 7 * 9 + 4, 3);
                return top.map(function (x) { var w = jWhy(x, flat); return { sel: { from: x.mv.from, to: x.mv.to }, title: jCell(flat, x.mv.to) + '로 이동', pros: w.pros, cons: w.cons }; });
              },
              judge: function (sel, api) {
                var flat = api.janggiBoard();
                var ms = jMoves(flat, 'p').filter(function (m) { return m.from === sel.from && m.to === sel.to; });
                if (!ms.length) return { ok: false, say: '그곳은 앞다리가 막혀서 못 가요. 옆이나 뒤쪽으로 꺾인 자리를 눌러 보세요.' };
                return { ok: true, say: '잘했어요! 앞다리가 막혀도 옆·뒤 방향으로는 갈 수 있어요. 마의 다리는 가고 싶은 방향 바로 옆 칸이에요.', nextBoard: JG.applyMove(flat, ms[0]) };
              },
              sol: { from: [7, 4], to: [8, 2] }
            },
            {
              mode: 'choice', say: '마의 다리(멱)가 막히면 어떻게 될까요?',
              hint: '다리가 막힌 방향으로는 못 가요.',
              view: { kind: 'choice', choices: ['그 방향으로는 못 가요', '건너뛰어 갈 수 있어요'] },
              judge: function (sel) {
                if (sel.choice === 0) return { ok: true, say: '맞아요! 다리가 막힌 방향으로는 못 가요. 마를 놓을 때 다리 칸을 꼭 확인하세요.' };
                return { ok: false, say: '마는 다리가 막히면 그 방향으로는 못 가요.' };
              },
              sol: { choice: 0 }
            }
          ]
        },
        {
          id: 'janggi-cannon', icon: '💣', title: '포는 하나를 넘어요', desc: '포의 이동과 잡기',
          intro: '포는 기물 하나를 넘어서 잡아요. 넘을 것이 없으면 못 가고, 두 개는 넘지 못해요.',
          steps: [
            {
              mode: 'pick', say: '초의 포가 있어요. 상대 차는 초의 병을 하나 넘어 저쪽에 있어요. 포로 상대 차를 잡으려면 어디로 가야 할까요?',
              hint: '포가 병을 하나 넘어 상대 차가 있는 칸으로 가요.',
              view: { kind: 'janggi', side: 'p', src: [7, 4], board: ['....k....', '....h....', '.........', '....r....', '.........', '....P....', '.........', '....C....', '.........', '....K....'] },
              recos: function (api) {
                var flat = api.janggiBoard(), top = jTopFrom(flat, 'p', 7 * 9 + 4, 3);
                return top.map(function (x) { var w = jWhy(x, flat); return { sel: { from: x.mv.from, to: x.mv.to }, title: jCell(flat, x.mv.to) + '로 이동', pros: w.pros, cons: w.cons }; });
              },
              judge: function (sel, api) {
                var flat = api.janggiBoard();
                var ms = jMoves(flat, 'p').filter(function (m) { return m.from === sel.from && m.to === sel.to; });
                if (!ms.length) {
                  if (sel.to === 1 * 9 + 4) return { ok: false, say: '포는 기물을 딱 하나만 넘어요. 차를 넘어서 그 뒤까지는 못 가요.' };
                  return { ok: false, say: '포가 갈 수 없는 자리예요. 하나를 넘어 잡을 수 있는 곳을 찾아 보세요.' };
                }
                var cap = flat[sel.to];
                if (cap === 'r') return { ok: true, say: '상대 차를 잡았어요! 내 병 하나를 넘어서 차를 잡았죠. 포는 이렇게 기물 하나를 넘어서 잡아요.', nextBoard: JG.applyMove(flat, ms[0]) };
                return { ok: false, say: '그곳은 상대 차 바로 앞 빈칸이에요. 차를 잡으려면 차가 있는 칸으로 가야 해요.', allowContinue: true, nextBoard: JG.applyMove(flat, ms[0]) };
              },
              sol: { from: [7, 4], to: [3, 4] }
            },
            {
              mode: 'choice', say: '포가 넘지 못하는 기물은 무엇일까요?',
              hint: '포끼리는 서로 넘지 못해요.',
              view: { kind: 'choice', choices: ['포', '병', '차'] },
              judge: function (sel) {
                if (sel.choice === 0) return { ok: true, say: '맞아요! 포는 포를 넘지 못해요. 그리고 넘을 기물이 하나도 없으면 포는 움직이지 못해요.' };
                return { ok: false, say: '포는 병과 차는 넘어요. 다만 포는 포를 넘지 못해요.' };
              },
              sol: { choice: 0 }
            }
          ]
        },
        {
          id: 'janggi-check', icon: '🚨', title: '장군! 왕을 지켜라', desc: '장군을 막는 세 가지 방법',
          intro: '장이 공격받는 걸 장군이라고 해요. 장군을 막을 때는 길을 막거나, 공격하는 기물을 잡거나, 장을 옮겨요.',
          steps: [
            {
              mode: 'pick', say: '큰일이에요! 상대 차가 초의 장을 위에서 노리고 있어요. 장군이에요. 지금 바로 막아야 해요. 움직일 기물을 누르고, 갈 곳을 눌러 보세요.',
              hint: '초의 차를 가운데 줄로 끌어와 길을 막을 수 있어요. 사가 움직여 막을 수도 있어요.',
              view: { kind: 'janggi', side: 'p', board: ['.........', '.........', '.........', '.........', '.........', '.........', '....r....', '.R.......', '.........', '...AKA...'] },
              recos: function (api) {
                var flat = api.janggiBoard(), ms = jMoves(flat, 'p'), out = [];
                for (var i = 0; i < ms.length && out.length < 3; i++) {
                  out.push({ sel: { from: ms[i].from, to: ms[i].to }, title: jCell(flat, ms[i].from) + ' → ' + jCell(flat, ms[i].to), pros: flat[ms[i].from] === 'R' ? '차로 장군의 길을 막아요' : '사로 장군의 길을 막아요', cons: '없음' });
                }
                return out;
              },
              judge: function (sel, api) {
                var flat = api.janggiBoard();
                var ms = jMoves(flat, 'p').filter(function (m) { return m.from === sel.from && m.to === sel.to; });
                if (!ms.length) return { ok: false, say: '그렇게는 장군이 풀리지 않아요. 장군을 막으려면 길을 막거나, 공격하는 차를 잡거나, 장을 옮겨야 해요.' };
                var moving = flat[sel.from];
                var say = moving === 'R' ? '차를 끌어와 장군의 길을 막았어요! 이렇게 중간에 기물을 세우면 장군이 풀려요.' : '사가 올라가 길을 막았어요! 사는 궁성 안에서 대각선으로 움직여요.';
                return { ok: true, say: say, nextBoard: JG.applyMove(flat, ms[0]) };
              },
              sol: { from: [7, 1], to: [7, 4] }
            }
          ]
        },
        {
          id: 'janggi-mate', icon: '👑', title: '외통수 — 갈 곳 없게 만들기', desc: '차와 마로 이기는 한 수',
          intro: '상대 장이 갈 곳이 없고 공격도 피할 수 없으면 외통수예요. 바로 승리!',
          steps: [
            {
              mode: 'pick', say: '이제 이기는 한 수예요. 상대 장은 궁성 맨 위에 있고, 초의 차와 마 두 개가 지키고 있어요. 차를 움직여 장군을 걸어 보세요 — 상대 장이 갈 곳이 없으면 외통수 승리예요!',
              hint: '차를 상대 장과 같은 세로줄(5번째 칸)로 옮겨 보세요.',
              view: { kind: 'janggi', side: 'p', src: [1, 0], board: ['....k....', 'R........', '..H...H..', '.........', '.........', '.........', '.........', '.........', '.........', '....K....'] },
              recos: function (api) {
                var flat = api.janggiBoard(), top = jTopFrom(flat, 'p', 1 * 9 + 0, 3), out = [];
                for (var i = 0; i < top.length; i++) {
                  var nb0 = JG.applyMove(flat, top[i].mv);
                  if (JG.inCheck(nb0, 'a') && JG.legalMoves(nb0, 'a').length === 0) out.push({ sel: { from: top[i].mv.from, to: top[i].mv.to }, title: jCell(flat, top[i].mv.to) + '로 차 이동', pros: '장군! 상대 장이 갈 곳이 없어요 (외통수)', cons: '없음' });
                }
                return out;
              },
              judge: function (sel, api) {
                var flat = api.janggiBoard();
                var ms = jMoves(flat, 'p').filter(function (m) { return m.from === sel.from && m.to === sel.to; });
                if (!ms.length) return { ok: false, say: '차가 갈 수 없는 자리예요. 상대 장이 있는 세로줄로 옮겨 보세요.' };
                var nb = JG.applyMove(flat, ms[0]);
                var chk = JG.inCheck(nb, 'a'), om = JG.legalMoves(nb, 'a');
                if (chk && om.length === 0) {
                  var say = sel.to === 1 * 9 + 4 ? '차가 옆줄로 내려와 장군! 장이 옆으로 가려 해도 마 두 개가 지키고 있어요. 갈 곳이 없어요 — 외통수 승리예요!' : '차가 맨 위 줄을 장악했어요. 장이 내려가려 해도 마가 지키고 있어요. 이것도 외통수 승리예요!';
                  return { ok: true, say: say, nextBoard: nb };
                }
                return { ok: false, say: '그 자리에서는 아직 장군이 아니거나 장이 도망갈 곳이 있어요. 상대 장과 같은 세로줄로 차를 옮겨 보세요.' };
              },
              sol: { from: [1, 0], to: [1, 4] }
            }
          ]
        },
        {
          id: 'janggi-rook-check', icon: '🏇', title: '차와 포의 활용 — 줄을 지배하라', desc: '차로 장군 걸기와 차의 한계',
          intro: '차는 가로세로 긴 줄을 한 번에 지배해요. 장군을 걸 때도 차 한 대면 충분해요.',
          steps: [
            {
              mode: 'pick', say: '차를 옮겨서 상대 장에게 장군을 걸어 보세요.',
              hint: '상대 장은 5번째 세로줄 위에 있어요. 차를 같은 세로줄로 옮겨요.',
              view: { kind: 'janggi', side: 'p', src: [5, 0], board: ['....k....', '.........', 'c........', '.........', '.........', 'R........', '.........', '.........', '.........', '....K....'] },
              recos: function (api) {
                var flat = api.janggiBoard(), top = jTopFrom(flat, 'p', 5 * 9 + 0, 3), out = [];
                for (var i = 0; i < top.length; i++) {
                  var nb0 = JG.applyMove(flat, top[i].mv);
                  if (JG.inCheck(nb0, 'a')) out.push({ sel: { from: top[i].mv.from, to: top[i].mv.to }, title: jCell(flat, top[i].mv.to) + '로 차 이동', pros: '장군! 차가 한 줄을 장악해요', cons: '없음' });
                }
                return out;
              },
              judge: function (sel, api) {
                var flat = api.janggiBoard();
                var ms = jMoves(flat, 'p').filter(function (m) { return m.from === sel.from && m.to === sel.to; });
                if (!ms.length) return { ok: false, say: '차가 갈 수 없는 자리예요.' };
                var nb = JG.applyMove(flat, ms[0]);
                if (JG.inCheck(nb, 'a')) return { ok: true, say: '장군! 차가 세로줄을 뚫고 장을 공격해요. 차 한 대로 이렇게 한 줄 전체를 지배하는 게 차의 힘이에요.', nextBoard: nb };
                return { ok: false, say: '그 자리에서는 상대 장이 공격받지 않아요. 상대 장과 같은 세로줄로 차를 옮겨 보세요.' };
              },
              sol: { from: [5, 0], to: [5, 4] }
            },
            {
              mode: 'choice', say: '차가 갈 수 없는 곳은 어디일까요?',
              hint: '차는 가로세로로만 갑니다.',
              view: { kind: 'choice', choices: ['대각선', '가로', '세로'] },
              judge: function (sel) {
                if (sel.choice === 0) return { ok: true, say: '맞아요! 차는 가로세로로만 가요. 그래서 마나 상의 대각선 공격에 약할 때가 있어요.' };
                return { ok: false, say: '차는 가로와 세로로 갑니다. 대각선으로는 못 가요.' };
              },
              sol: { choice: 0 }
            }
          ]
        }
      ]
    };

    /* ============================================================
       바둑 교안 (5차례 · 7×7 입문판)
       ============================================================ */
    var BADUK = {
      name: '바둑', icon: '⚫',
      lessons: [
        {
          id: 'go-liberty', icon: '💨', title: '활로 — 숨 쉬는 곳', desc: '돌이 살아 있는 이유',
          intro: '바둑돌은 가로세로로 이어져 숨 쉴 곳이 있어야 살아요. 그 숨 쉴 곳을 활로라고 해요.',
          steps: [
            {
              mode: 'choice', say: '흑돌(●) 주변을 흰돌이 세 곳이나 막았어요. 흑돌의 활로는 모두 몇 곳 남았을까요?',
              hint: '흑돌의 위·왼쪽·오른쪽은 흰돌이 막았어요. 아래쪽을 보세요.',
              view: { kind: 'go', size: 7, board: ['.......', '.......', '...W...', '..WBW..', '.......', '.......', '.......'] },
              choices: ['1곳', '2곳', '3곳'],
              judge: function (sel, api) {
                var b = api.goBoard(), n = api.goSize();
                var libs = GO.group(b, n, 3, 3).libCount;
                if (sel.choice === 0 && libs === 1) return { ok: true, say: '맞아요! 흑돌의 활로는 아래쪽 한 곳뿐이에요. 이렇게 활로가 하나만 남은 걸 "단수"라고 해요.' };
                return { ok: false, say: '흑돌 주변 네 곳 중 세 곳을 흰돌이 막았어요. 활로는 1곳만 남았어요.' };
              },
              sol: { choice: 0 }
            },
            {
              mode: 'choice', say: '활로가 0곳이 되면 어떻게 될까요?',
              hint: '숨 쉴 곳이 없으면 판에서 치워져요.',
              view: { kind: 'choice', choices: ['따내져서 판에서 사라져요', '그대로 남아요', '한 번 더 둘 수 있어요'] },
              judge: function (sel) {
                if (sel.choice === 0) return { ok: true, say: '맞아요! 활로가 0곳이 되면 상대가 그 돌을 따내서 판에서 들어내요. 그래서 활로를 지키는 게 제일 중요해요.' };
                return { ok: false, say: '활로가 0곳이 되면 따내져서 판에서 사라져요.' };
              },
              sol: { choice: 0 }
            }
          ]
        },
        {
          id: 'go-save', icon: '🛟', title: '활로를 늘려라 — 단수 구제', desc: '활로 1곳을 3곳으로',
          intro: '돌이 단수에 몰렸을 때는 바로 붙어서 활로를 늘려 살려요.',
          steps: [
            {
              mode: 'pick', say: '흑돌이 활로 1곳으로 몰렸어요(단수). 한 수 둬서 활로를 늘려 살려 보세요. 활로가 2곳 이상으로 늘면 안전해져요.',
              hint: '위험한 흑돌에 바로 붙어서 아래쪽 빈 곳에 한 수 둬요.',
              view: { kind: 'go', size: 7, board: ['.......', '.......', '...W...', '..WBW..', '.......', '.......', '.......'] },
              recos: function (api) {
                var b = api.goBoard(), n = api.goSize(), top = gTop(b, n, 1, 20, 3), out = [];
                for (var i = 0; i < top.length; i++) { var w = gWhy(top[i], b, n, 1); out.push({ sel: { r: top[i].r, c: top[i].c }, title: '(' + (top[i].r + 1) + ',' + (top[i].c + 1) + ') 자리', pros: w.pros, cons: w.cons }); }
                return out;
              },
              judge: function (sel, api) {
                var b = api.goBoard(), n = api.goSize();
                var sim = GO.simulate(b, n, sel.r, sel.c, 1);
                if (!sim) return { ok: false, say: '그곳에는 둘 수 없어요. 빈 곳을 눌러 주세요.' };
                var g = GO.group(sim.nb, n, 3, 3);
                if (g && g.libCount >= 2) return { ok: true, say: '잘했어요! 흑돌이 ' + g.libCount + '곳의 활로를 얻었어요. 이렇게 위험한 돌에 바로 붙어서 활로를 늘리면 살아요.', nextBoard: sim.nb };
                return { ok: false, say: '그곳은 위험한 흑돌과 이어지지 않아요. 흑돌 바로 옆에 붙어서 활로를 열어 줘야 해요.' };
              },
              sol: { r: 4, c: 3 }
            },
            {
              mode: 'pick', say: '이번엔 반대예요. 상대 흰돌의 활로가 한 곳뿐이에요. 그곳을 막아서 따내 보세요.',
              hint: '흰돌의 아래쪽, 마지막으로 숨 쉬는 자리를 막아요.',
              view: { kind: 'go', size: 7, board: ['.......', '.......', '...B...', '..BWB..', '.......', '.......', '.......'] },
              recos: function (api) {
                var b = api.goBoard(), n = api.goSize(), top = gTop(b, n, 1, 20, 3), out = [];
                for (var i = 0; i < top.length; i++) { var w = gWhy(top[i], b, n, 1); out.push({ sel: { r: top[i].r, c: top[i].c }, title: '(' + (top[i].r + 1) + ',' + (top[i].c + 1) + ') 자리', pros: w.pros, cons: w.cons }); }
                return out;
              },
              judge: function (sel, api) {
                var b = api.goBoard(), n = api.goSize();
                var sim = GO.simulate(b, n, sel.r, sel.c, 1);
                if (!sim) return { ok: false, say: '그곳에는 둘 수 없어요.' };
                if (sim.captured > 0) return { ok: true, say: '따냈어요! 흰돌의 마지막 활로를 막았어요. 상대 돌의 활로가 0이 되면 이렇게 판에서 들어내요. 이게 따내기예요.', nextBoard: sim.nb, capture: sim.capStones, capColor: 2 };
                return { ok: false, say: '아직 흰돌의 활로가 남아 있어요. 흰돌 주변을 잘 살펴보세요.' };
              },
              sol: { r: 4, c: 3 }
            }
          ]
        },
        {
          id: 'go-capture', icon: '🎯', title: '따내기 — 활로를 다 막으면 가져와요', desc: '두 개 한꺼번에 따내기',
          intro: '상대 돌의 활로를 모두 막으면 그 돌들을 판에서 들어내요. 이걸 따내기라고 해요.',
          steps: [
            {
              mode: 'pick', say: '상대 흰돌 두 개가 활로 한 곳으로 몰렸어요. 어디에 두면 두 개를 한꺼번에 따낼 수 있을까요?',
              hint: '흰돌 두 개의 아래쪽, 마지막 숨 쉴 자리를 막아요.',
              view: { kind: 'go', size: 7, board: ['.......', '.......', '...BB..', '..BWWB.', '...B...', '.......', '.......'] },
              recos: function (api) {
                var b = api.goBoard(), n = api.goSize(), top = gTop(b, n, 1, 20, 3), out = [];
                for (var i = 0; i < top.length; i++) { var w = gWhy(top[i], b, n, 1); out.push({ sel: { r: top[i].r, c: top[i].c }, title: '(' + (top[i].r + 1) + ',' + (top[i].c + 1) + ') 자리', pros: w.pros, cons: w.cons }); }
                return out;
              },
              judge: function (sel, api) {
                var b = api.goBoard(), n = api.goSize();
                var sim = GO.simulate(b, n, sel.r, sel.c, 1);
                if (!sim) return { ok: false, say: '그곳에는 둘 수 없어요.' };
                if (sim.captured >= 2) return { ok: true, say: '두 개를 한꺼번에 따냈어요! 상대 돌의 활로를 모두 막으면 이렇게 들어내요. 이게 "따내기"예요.', nextBoard: sim.nb, capture: sim.capStones, capColor: 2 };
                return { ok: false, say: '거기엔 흰돌의 숨 쉴 곳이 남아 있어요. 흰돌 두 개가 마지막으로 숨 쉬는 자리를 찾아보세요.' };
              },
              sol: { r: 4, c: 4 }
            }
          ]
        },
        {
          id: 'go-two-eyes', icon: '👀', title: '두 집 살기 — 한 수만 더', desc: '집 두 곳이면 안 죽어요',
          intro: '빈 곳이 눈 모양으로 두 곳 있으면, 흰돌이 한 곳을 채워도 다른 곳에 숨 쉴 곳이 남아 절대 따낼 수 없어요. 이게 두 집이에요.',
          steps: [
            {
              mode: 'choice', say: '흑돌이 큰 집 안에 빈 곳이 두 군데 있어요. 흰돌이 아무리 쳐도 흑돌이 안 잡히는 이유는 뭘까요?',
              hint: '빈 곳 두 군데가 서로 떨어진 눈 모양이에요.',
              view: { kind: 'go', size: 7, board: ['.BBBBB.', '.B.B.B.', '.BBBBB.', '.......', '.......', '.......', '.......'] },
              choices: ['집(눈)이 두 곳이라서', '돌이 열세 개라서', '상대가 아직 안 쳐서'],
              judge: function (sel) {
                if (sel.choice === 0) return { ok: true, say: '맞아요! 빈 곳이 눈 모양으로 두 곳이면, 흰돌이 한 곳을 채워도 다른 곳에 숨 쉴 곳이 남아 있어서 절대 따낼 수 없어요. 이게 "두 집"이에요.' };
                return { ok: false, say: '돌 수가 많아서가 아니라, 서로 떨어진 집(눈)이 두 곳이라서 안 잡혀요.' };
              },
              sol: { choice: 0 }
            },
            {
              mode: 'pick', say: '흑돌에 지금 눈이 한 곳뿐이에요. 한 수만 더 두면 두 집이 완성돼요. 어디에 둘까요?',
              hint: '오른쪽 벽에 난 빈틈을 막으면 두 번째 눈이 생겨요.',
              view: { kind: 'go', size: 7, board: ['.BBBBB.', '.B.B...', '.BBBBB.', '.......', '.......', '.......', '.......'] },
              recos: function (api) {
                var b = api.goBoard(), n = api.goSize(), pts = gNearEmpty(b, n), out = [];
                for (var i = 0; i < pts.length; i++) {
                  var sim = GO.simulate(b, n, pts[i][0], pts[i][1], 1);
                  if (!sim) continue;
                  var e1 = gTrueEye(sim.nb, n, 1, 2, 1), e2 = gTrueEye(sim.nb, n, 1, 4, 1);
                  if (e1 && e2) out.push({ r: pts[i][0], c: pts[i][1], title: '(' + (pts[i][0] + 1) + ',' + (pts[i][1] + 1) + ') 자리', pros: '두 번째 눈이 생겨 두 집이 완성돼요', cons: '없음' });
                }
                if (!out.length) {
                  var top = gTop(b, n, 1, 20, 3);
                  for (var k = 0; k < top.length; k++) out.push({ sel: { r: top[k].r, c: top[k].c }, title: '(' + (top[k].r + 1) + ',' + (top[k].c + 1) + ') 자리', pros: '자리를 넓혀요', cons: '두 집은 아직 아니에요' });
                  return out;
                }
                return out.map(function (x) { return { sel: { r: x.r, c: x.c }, title: x.title, pros: x.pros, cons: x.cons }; }).slice(0, 3);
              },
              judge: function (sel, api) {
                var b = api.goBoard(), n = api.goSize();
                var sim = GO.simulate(b, n, sel.r, sel.c, 1);
                if (!sim) return { ok: false, say: '그곳에는 둘 수 없어요.' };
                var e1 = gTrueEye(sim.nb, n, 1, 2, 1), e2 = gTrueEye(sim.nb, n, 1, 4, 1);
                if (e1 && e2) return { ok: true, say: '두 집 완성! 이제 왼쪽에도 눈, 오른쪽에도 눈이 있어요. 흰돌이 어느 한쪽을 채워도 다른 곳에 숨 쉴 곳이 남아서 절대 안 잡혀요.', nextBoard: sim.nb };
                return { ok: false, say: '아직 오른쪽이 열려 있어서 두 번째 눈이 되지 않아요. 흑 벽의 빈틈을 찾아 막아 보세요.' };
              },
              sol: { r: 1, c: 5 }
            }
          ]
        },
        {
          id: 'go-two-eyes-why', icon: '🧠', title: '두 집의 원리 — 내 집은 메우지 않아요', desc: '살아 있는 돌의 약속',
          intro: '두 집이 있는 돌은 살아 있어요. 하지만 자기 집을 스스로 다 메우면 죽을 수 있어요.',
          steps: [
            {
              mode: 'choice', say: '두 집이 있는 흑돌이 스스로 자기 집 두 곳을 모두 메우면 어떻게 될까요?',
              hint: '집을 메우면 숨 쉴 곳이 없어져요.',
              view: { kind: 'choice', choices: ['집이 없어져서 잡힐 수 있어요', '더 튼튼해져요', '아무 일도 없어요'] },
              judge: function (sel) {
                if (sel.choice === 0) return { ok: true, say: '맞아요! 두 집이 있어도 스스로 자기 집을 다 메우면 활로가 0곳이 되어 잡힐 수 있어요. 그래서 자기 집은 끝까지 비워 두는 거예요.' };
                return { ok: false, say: '자기 집을 다 메우면 활로가 없어져서 잡힐 수 있어요. 자기 집은 비워 두세요.' };
              },
              sol: { choice: 0 }
            },
            {
              mode: 'choice', say: '상대의 집 안, 활로가 하나도 없는 자리에 돌을 놓을 수 있을까요?',
              hint: '놓자마자 활로가 0이 되는 자리는 둘 수 없어요.',
              view: { kind: 'choice', choices: ['놓을 수 없어요 (자충)', '놓을 수 있어요'] },
              judge: function (sel) {
                if (sel.choice === 0) return { ok: true, say: '맞아요! 놓자마자 활로가 0이 되는 자리는 "자충"이라서 둘 수 없어요. 그래서 두 집이 있으면 상대가 안으로 들어올 수 없어요.' };
                return { ok: false, say: '활로가 없는 자리에 놓으면 자충이 되어 둘 수 없어요.' };
              },
              sol: { choice: 0 }
            }
          ]
        }
      ]
    };

    return { hwatu: HWATU, janggi: JANGGI, go: BADUK };
  });
})();
