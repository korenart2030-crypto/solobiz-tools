
;/* sudoku.js */
/* KORENART PLAY — 스도쿠/数独/數獨 (4×4 → 6×6 → 9×9, 단계별 · 유일해 보장) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP;
  var STAGES = [
    { s: 4, br: 2, bc: 2, rm: 6 }, { s: 4, br: 2, bc: 2, rm: 7 }, { s: 4, br: 2, bc: 2, rm: 8 }, { s: 4, br: 2, bc: 2, rm: 9 },
    { s: 6, br: 2, bc: 3, rm: 12 }, { s: 6, br: 2, bc: 3, rm: 14 }, { s: 6, br: 2, bc: 3, rm: 16 }, { s: 6, br: 2, bc: 3, rm: 17 }, { s: 6, br: 2, bc: 3, rm: 18 }, { s: 6, br: 2, bc: 3, rm: 19 },
    { s: 9, br: 3, bc: 3, rm: 40 }, { s: 9, br: 3, bc: 3, rm: 44 }, { s: 9, br: 3, bc: 3, rm: 48 }, { s: 9, br: 3, bc: 3, rm: 51 },
    { s: 9, br: 3, bc: 3, rm: 53 }, { s: 9, br: 3, bc: 3, rm: 55 }, { s: 9, br: 3, bc: 3, rm: 57 },
    { s: 9, br: 3, bc: 3, rm: 64, seed: 7923 }, { s: 9, br: 3, bc: 3, rm: 64, seed: 7220 }, { s: 9, br: 3, bc: 3, rm: 64, seed: 7627 }
  ];

  function candMask(g, s, br, bc, idx) {
    var r = Math.floor(idx / s), c = idx % s, used = 0, i;
    for (i = 0; i < s; i++) { if (g[r * s + i]) used |= 1 << g[r * s + i]; if (g[i * s + c]) used |= 1 << g[i * s + c]; }
    var r0 = Math.floor(r / br) * br, c0 = Math.floor(c / bc) * bc;
    for (var rr = r0; rr < r0 + br; rr++) for (var cc = c0; cc < c0 + bc; cc++) if (g[rr * s + cc]) used |= 1 << g[rr * s + cc];
    var mask = 0;
    for (var d = 1; d <= s; d++) if (!(used & (1 << d))) mask |= 1 << d;
    return mask;
  }
  function countSolutions(g, s, br, bc, limit) {
    var best = -1, bestMask = 0, bestCount = 99, i;
    for (i = 0; i < s * s; i++) {
      if (g[i]) continue;
      var m = candMask(g, s, br, bc, i);
      var cnt = 0, mm = m; while (mm) { if (mm & 1) cnt++; mm >>= 1; }
      if (cnt === 0) return 0;
      if (cnt < bestCount) { bestCount = cnt; best = i; bestMask = m; if (cnt === 1) break; }
    }
    if (best < 0) return 1;
    var total = 0;
    for (var d = 1; d <= s; d++) {
      if (!(bestMask & (1 << d))) continue;
      g[best] = d;
      total += countSolutions(g, s, br, bc, limit - total);
      g[best] = 0;
      if (total >= limit) break;
    }
    return total;
  }
  function fillGrid(s, br, bc, rnd) {
    var g = new Array(s * s); for (var i = 0; i < s * s; i++) g[i] = 0;
    (function rec() {
      var best = -1, bestMask = 0, bestCount = 99;
      for (var i2 = 0; i2 < s * s; i2++) {
        if (g[i2]) continue;
        var m = candMask(g, s, br, bc, i2), cnt = 0, mm = m; while (mm) { if (mm & 1) cnt++; mm >>= 1; }
        if (cnt === 0) return false;
        if (cnt < bestCount) { bestCount = cnt; best = i2; bestMask = m; }
      }
      if (best < 0) return true;
      var digits = [];
      for (var d = 1; d <= s; d++) if (bestMask & (1 << d)) digits.push(d);
      KP.shuffle(digits, rnd);
      for (var k = 0; k < digits.length; k++) {
        g[best] = digits[k];
        if (rec()) return true;
        g[best] = 0;
      }
      return false;
    })();
    return g;
  }
  function makePuzzle(stage, seed) {
    var cfg = STAGES[stage], s = cfg.s, br = cfg.br, bc = cfg.bc;
    var rnd = KP.rng(seed || (3100 + stage * 211));
    var sol = fillGrid(s, br, bc, rnd);
    var puzzle = sol.slice();
    var order = []; for (var i = 0; i < s * s; i++) order.push(i);
    KP.shuffle(order, rnd);
    var removed = 0;
    for (var k = 0; k < order.length && removed < cfg.rm; k++) {
      var idx = order[k], v = puzzle[idx];
      if (!v) continue;
      puzzle[idx] = 0;
      if (countSolutions(puzzle.slice(), s, br, bc, 2) === 1) removed++;
      else puzzle[idx] = v;
    }
    return { puzzle: puzzle, sol: sol, removed: removed };
  }

  KP.logic = KP.logic || {};
  KP.logic.sudoku = { makePuzzle: makePuzzle, countSolutions: countSolutions, candMask: candMask, STAGES: STAGES };

  KP.register('sudoku', {
    titleKey: 'g_sudoku',
    stages: STAGES,
    render: function (root, ctx) {
      var cfg = STAGES[ctx.stage], s = cfg.s, br = cfg.br, bc = cfg.bc;
      var gen = makePuzzle(ctx.stage, cfg.seed);
      var puzzle = gen.puzzle, sol = gen.sol;
      var val = puzzle.slice();
      var given = puzzle.map(function (v) { return !!v; });
      var fixed = puzzle.map(function (v) { return !!v; });
      var sel = -1, solved = false, combo = 0, prevCorrect = false, prevIdx = -1;
      var status = KP.h('div', { class: 'statusbar', 'aria-live': 'polite', text: KP.t('sudPrompt', { s: s }) });
      var gridEl = KP.h('div', { class: 'sudgrid' });
      gridEl.style.gridTemplateColumns = 'repeat(' + s + ', 1fr)';
      gridEl.style.gridTemplateRows = 'repeat(' + s + ', 1fr)';
      var cells = [];
      for (var r = 0; r < s; r++) for (var c = 0; c < s; c++) {
        var idx = r * s + c;
        var cls = 'sudcell';
        if ((c + 1) % bc === 0 && c !== s - 1) cls += ' br';
        if ((r + 1) % br === 0 && r !== s - 1) cls += ' bb';
        if (c === s - 1) cls += ' br-last';
        if (r === s - 1) cls += ' bb-last';
        var b = KP.h('button', { class: cls, type: 'button', 'data-idx': String(idx) }, '');
        b.style.setProperty('--i', String(idx));
        b.addEventListener('click', (function (ii) { return function () { onCell(ii); }; })(idx));
        gridEl.appendChild(b); cells.push(b);
      }
      var numRow = KP.h('div', { class: 'numrow' });
      for (var d = 1; d <= s; d++) {
        (function (dd) {
          numRow.appendChild(KP.h('button', { class: 'numbtn', type: 'button', 'data-num': String(dd), onclick: function () { input(dd); } }, '' + dd));
        })(d);
      }
      numRow.appendChild(KP.h('button', { class: 'numbtn numbtn--erase', type: 'button', 'data-num': '0', onclick: function () { input(0); } }, KP.t('erase')));
      var ctrls = KP.h('div', { class: 'ctrls' }, [
        KP.h('button', { class: 'btn btn--ghost btn--sm', type: 'button', 'data-kn-hint': '1', onclick: hint }, KP.t('hint')),
        KP.h('button', { class: 'btn btn--ghost btn--sm', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); } }, KP.t('again'))
      ]);
      var holder = KP.h('div');
      root.appendChild(status);
      root.appendChild(gridEl);
      root.appendChild(numRow);
      root.appendChild(ctrls);
      root.appendChild(holder);
      paint();

      function conflicts() {
        var bad = {};
        for (var i = 0; i < s * s; i++) { if (!val[i]) continue; }
        for (var i2 = 0; i2 < s * s; i2++) {
          if (!val[i2]) continue;
          var r2 = Math.floor(i2 / s), c2 = i2 % s, v = val[i2];
          for (var j = i2 + 1; j < s * s; j++) {
            if (val[j] !== v) continue;
            var r3 = Math.floor(j / s), c3 = j % s;
            var sameBox = Math.floor(r2 / br) === Math.floor(r3 / br) && Math.floor(c2 / bc) === Math.floor(c3 / bc);
            if (r2 === r3 || c2 === c3 || sameBox) { bad[i2] = 1; bad[j] = 1; }
          }
        }
        return bad;
      }
      function paint() {
        var bad = conflicts();
        var selVal = (sel >= 0) ? val[sel] : 0;
        var sr = sel >= 0 ? Math.floor(sel / s) : -1, sc = sel >= 0 ? sel % s : -1;
        for (var i = 0; i < s * s; i++) {
          var b = cells[i];
          b.textContent = val[i] ? ('' + val[i]) : '';
          b.classList.toggle('is-given', given[i] || fixed[i]);
          b.classList.toggle('is-sel', i === sel);
          b.classList.toggle('is-bad', !!bad[i]);
          var r = Math.floor(i / s), c = i % s;
          var sameBox = sel >= 0 && Math.floor(r / br) === Math.floor(sr / br) && Math.floor(c / bc) === Math.floor(sc / bc);
          b.classList.toggle('is-peer', sel >= 0 && i !== sel && (r === sr || c === sc || sameBox));
          b.classList.toggle('is-same', selVal > 0 && i !== sel && val[i] === selVal);
          if (!given[i] && !fixed[i]) {
            b.classList.toggle('is-correct', !!val[i] && val[i] === sol[i]);
            b.classList.toggle('is-wrong', !!val[i] && val[i] !== sol[i]);
          } else { b.classList.remove('is-wrong', 'is-correct'); b.classList.toggle('is-hint', fixed[i] && !given[i]); }
        }
      }
      function onCell(idx) {
        if (solved) return;
        if (KP.sfx) KP.sfx.play('click');
        sel = idx; paint();
      }
      function input(d) {
        if (solved) return;
        if (sel < 0 || given[sel] || fixed[sel]) { status.textContent = KP.t('sudPick'); if (KP.sfx) KP.sfx.play('bad'); return; }
        if (KP.sfx) KP.sfx.play('key');
        val[sel] = d;
        var b = cells[sel];
        b.classList.remove('is-pop'); void b.offsetWidth; if (d) b.classList.add('is-pop');
        if (d === 0) { combo = 0; prevCorrect = false; if (KP.sfx) KP.sfx.play('paper'); }
        else if (d === sol[sel]) {
          combo = (prevCorrect && prevIdx !== sel) ? combo + 1 : 1;
          prevIdx = sel; prevCorrect = true;
          if (KP.sfx) KP.sfx.play(combo >= 2 ? 'combo' : 'ok');
          if (combo >= 2 && KP.act && KP.act.show) KP.act.show('🔥', '×' + combo, { ms: 800 });
        } else {
          combo = 0; prevCorrect = false; prevIdx = sel;
          if (KP.sfx) KP.sfx.play('bad');
        }
        paint();
        checkDone();
      }
      function checkDone() {
        for (var i = 0; i < s * s; i++) if (!val[i] || val[i] !== sol[i]) return;
        solved = true;
        status.textContent = KP.t('sudSolved');
        gridEl.classList.add('is-solved');
        KP.track('puzzle_solved', { game_id: 'sudoku', stage: ctx.stage + 1 });
        holder.appendChild(ctx.clearStage({ title: KP.t('sudSolved'), sub: KP.t('sudSolvedSub', { s: s }), stars: '★★★' }));
      }
      function hint() {
        if (solved) return;
        var target = (sel >= 0 && !given[sel] && !fixed[sel] && val[sel] !== sol[sel]) ? sel : -1;
        if (target < 0) { for (var i = 0; i < s * s; i++) if (val[i] !== sol[i]) { target = i; break; } }
        if (target < 0) return;
        if (KP.sfx) KP.sfx.play('ok');
        val[target] = sol[target];
        fixed[target] = true;
        sel = target;
        var hb = cells[target]; if (hb) { hb.classList.remove('is-pop'); void hb.offsetWidth; hb.classList.add('is-pop', 'is-hint'); }
        paint(); checkDone();
      }
    }
  });
})();


;/* wordle.js */
/* KORENART PLAY — 낱말 퍼즐 (워들) · 7개국 현지어 2026-12-22
   · ko: 3음절 한글 낱말 (뜻 힌트 + 글자판에서 골라 만들기)
   · ja: 4글자 히라가나 낱말 (뜻 힌트 + 글자판)
   · zh: 4글자 번체 중국어 단어·성어 (뜻 힌트 + 글자판)
   · en/de/fr/es: 5글자 라틴 문자 낱말 (화면 자판 QWERTY + 실제 키보드)
   각 언어 현지 글자만 사용 — 다른 언어 낱말이 섞이지 않는다. */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var TRIES_BY_STAGE = [6,6,6,6,6,6,6,6,6,6,5,5,5,5,4,4];
  var L10N = ['ko','en','ja','zh','de','fr','es'];
  function u(s) { return String(s || '').toUpperCase(); }

  var DATA = {"ko":{"script":"pool","len":3,"words":[{"w":"가로등","h":"밤길을 밝히는 등"},{"w":"갈비탕","h":"갈비를 넣고 끓인 국"},{"w":"감자탕","h":"돼지 등뼈와 감자를 넣은 탕"},{"w":"강아지","h":"어린 개"},{"w":"개나리","h":"봄에 노랗게 피는 꽃"},{"w":"거미줄","h":"거미가 치는 줄"},{"w":"고구마","h":"달콤한 뿌리 채소"},{"w":"고양이","h":"쥐를 잡는 동물"},{"w":"고추장","h":"매콤한 한국의 장"},{"w":"공기밥","h":"공기에 담은 밥"},{"w":"기차역","h":"기차가 서는 곳"},{"w":"꼬리표","h":"물건에 붙는 표"},{"w":"꽃다발","h":"꽃을 묶은 다발"},{"w":"꿀단지","h":"꿀이 담긴 단지"},{"w":"나뭇잎","h":"나무에 달린 잎"},{"w":"낚싯대","h":"낚시할 때 쓰는 대"},{"w":"노을빛","h":"해 질 무렵 하늘의 빛"},{"w":"놀이터","h":"마음껏 노는 곳"},{"w":"눈사람","h":"눈으로 만든 사람"},{"w":"눈싸움","h":"눈덩이를 던지며 노는 놀이"},{"w":"다람쥐","h":"도토리를 좋아하는 동물"},{"w":"단풍잎","h":"가을에 붉어지는 잎"},{"w":"달걀찜","h":"달걀로 쪄 낸 반찬"},{"w":"대나무","h":"속이 빈 키 큰 식물"},{"w":"도깨비","h":"옛이야기에 나오는 괴물"},{"w":"돌다리","h":"돌로 만든 다리"},{"w":"된장국","h":"된장으로 끓인 국"},{"w":"등굣길","h":"학교에 가는 길"},{"w":"딸기잼","h":"딸기로 만든 잼"},{"w":"뜨개질","h":"실로 옷감을 짜는 일"},{"w":"마늘빵","h":"마늘이 들어간 빵"},{"w":"만두국","h":"만두를 넣은 국"},{"w":"망원경","h":"멀리 보는 기구"},{"w":"모래성","h":"모래로 쌓은 성"},{"w":"목도리","h":"겨울에 목에 두르는 것"},{"w":"무지개","h":"비 온 뒤 하늘에 뜨는 일곱 빛"},{"w":"미술관","h":"그림을 전시하는 곳"},{"w":"바닷가","h":"바다에 닿은 땅"},{"w":"박물관","h":"유물을 전시하는 곳"},{"w":"반딧불","h":"여름밤에 반짝이는 빛"},{"w":"발자국","h":"걸어간 자국"},{"w":"백설탕","h":"하얗고 단 설탕"},{"w":"벚꽃잎","h":"벚꽃의 잎"},{"w":"보리밥","h":"보리로 지은 밥"},{"w":"부침개","h":"밀가루 반죽을 부친 음식"},{"w":"붕어빵","h":"붕어 모양으로 구운 빵"},{"w":"비빔밥","h":"여러 재료를 비벼 먹는 밥"},{"w":"빨래터","h":"빨래하는 곳"},{"w":"사다리","h":"오르내리는 기구"},{"w":"사랑방","h":"손님을 맞는 방"},{"w":"산딸기","h":"산에서 나는 딸기"},{"w":"삼거리","h":"세 길이 만나는 곳"},{"w":"소방서","h":"불을 끄는 곳"},{"w":"송아지","h":"어린 소"},{"w":"시금치","h":"초록 잎 채소"},{"w":"시냇물","h":"시내를 흐르는 물"},{"w":"신호등","h":"불빛으로 교통을 알리는 등"},{"w":"아침밥","h":"아침에 먹는 밥"},{"w":"아파트","h":"여러 가구가 사는 건물"},{"w":"앞치마","h":"옷을 보호하는 천"},{"w":"야구장","h":"야구를 하는 곳"},{"w":"얼음물","h":"얼음을 넣은 물"},{"w":"여름밤","h":"여름의 밤"},{"w":"연필통","h":"연필을 꽂아 두는 통"},{"w":"영화관","h":"영화를 보는 곳"},{"w":"옷걸이","h":"옷을 거는 것"},{"w":"우체국","h":"편지를 보내는 곳"},{"w":"운동장","h":"운동하는 곳"},{"w":"윷놀이","h":"윷을 던지며 하는 놀이"},{"w":"이슬비","h":"가늘게 내리는 비"},{"w":"이삿짐","h":"이사할 때 옮기는 짐"},{"w":"인절미","h":"콩고물을 묻힌 떡"},{"w":"자전거","h":"바퀴 두 개로 타는 탈것"},{"w":"잔디밭","h":"잔디가 깔린 곳"},{"w":"장독대","h":"장독을 두는 곳"},{"w":"장미꽃","h":"장미에 피는 꽃"},{"w":"재봉틀","h":"옷을 꿰매는 기계"},{"w":"저녁밥","h":"저녁에 먹는 밥"},{"w":"저수지","h":"물을 모아 두는 곳"},{"w":"정류장","h":"버스가 서는 곳"},{"w":"종이컵","h":"종이로 만든 컵"},{"w":"주전자","h":"물을 끓이는 그릇"},{"w":"줄넘기","h":"줄을 넘으며 하는 놀이"},{"w":"진달래","h":"봄에 피는 분홍 꽃"},{"w":"참기름","h":"참깨로 짠 기름"},{"w":"책가방","h":"책을 넣는 가방"},{"w":"책꽂이","h":"책을 꽂아 두는 곳"},{"w":"체육관","h":"실내에서 운동하는 곳"},{"w":"초콜릿","h":"달콤한 갈색 과자"},{"w":"축구공","h":"축구할 때 차는 공"},{"w":"컴퓨터","h":"계산과 작업을 하는 기계"},{"w":"컵라면","h":"컵에 담긴 라면"},{"w":"콩나물","h":"콩에서 길러 낸 나물"},{"w":"콧노래","h":"코로 흥얼거리는 노래"},{"w":"토끼풀","h":"토끼가 즐겨 먹는 풀"},{"w":"편의점","h":"밤늦게도 문 여는 가게"},{"w":"하늘색","h":"맑은 하늘의 빛깔"},{"w":"한겨울","h":"겨울이 한창인 때"},{"w":"할머니","h":"아버지나 어머니의 어머니"},{"w":"호박죽","h":"호박을 으깨 끓인 죽"},{"w":"휴지통","h":"휴지를 버리는 통"}]},"ja":{"script":"pool","len":4,"words":[{"w":"あさがお","h":"朝に咲く花"},{"w":"あじさい","h":"梅雨のころに咲く花"},{"w":"あめだま","h":"甘いお菓子"},{"w":"いなずま","h":"雨の日に光る稲妻"},{"w":"いのしし","h":"山にすむ動物"},{"w":"うぐいす","h":"春に美しく鳴く鳥"},{"w":"えんぴつ","h":"書くための文房具"},{"w":"おおかみ","h":"遠吠えする動物"},{"w":"おにぎり","h":"にぎったご飯"},{"w":"おまつり","h":"神様を祝う行事"},{"w":"かなづち","h":"釘を打つ道具"},{"w":"かんづめ","h":"缶に入った保存食"},{"w":"くつした","h":"足にはくもの"},{"w":"けんだま","h":"玉を皿にのせる遊び"},{"w":"こうもり","h":"夜に飛ぶ動物"},{"w":"こくばん","h":"教室にある板"},{"w":"こめつぶ","h":"お米の粒"},{"w":"さかみち","h":"坂になった道"},{"w":"さむらい","h":"昔の日本の武士"},{"w":"たなばた","h":"七夕の行事"},{"w":"てぶくろ","h":"手にはめるもの"},{"w":"ながぐつ","h":"長い靴"},{"w":"にわとり","h":"卵を産む鳥"},{"w":"のりもの","h":"乗るもの"},{"w":"はなびら","h":"花の一枚ずつ"},{"w":"はみがき","h":"歯をみがくこと"},{"w":"ひこうき","h":"空を飛ぶ乗り物"},{"w":"ひまわり","h":"夏に咲く大きな花"},{"w":"ふうせん","h":"空に浮かぶ風船"},{"w":"ほしぞら","h":"星が広がる夜空"},{"w":"まとあて","h":"的に当てる遊び"},{"w":"まんげつ","h":"満月"},{"w":"みずうみ","h":"湖"},{"w":"やきいも","h":"焼いたさつまいも"},{"w":"やきそば","h":"麺を焼いた料理"},{"w":"ゆうやけ","h":"夕方の赤い空"},{"w":"ろうそく","h":"火をともすもの"},{"w":"わたあめ","h":"綿のようにふわふわのお菓子"},{"w":"にじます","h":"川にすむ魚"},{"w":"みかづき","h":"三日月"},{"w":"くだもの","h":"果物"},{"w":"おりがみ","h":"紙を折って作る遊び"},{"w":"あまぐも","h":"雨の日に広がる雲"},{"w":"うみかぜ","h":"海から吹く風"},{"w":"かみなり","h":"雷"},{"w":"かわうそ","h":"川にすむ動物"},{"w":"きつつき","h":"木をつつく鳥"},{"w":"しらゆき","h":"白い雪"},{"w":"すいせん","h":"冬から春に咲く花"},{"w":"すずむし","h":"秋に鳴く虫"},{"w":"そよかぜ","h":"やさしく吹く風"},{"w":"どんぐり","h":"どんぐりの実"},{"w":"なつかぜ","h":"夏に吹く風"},{"w":"なみのり","h":"波に乗ること"},{"w":"はるかぜ","h":"春に吹く風"},{"w":"ひぐらし","h":"夕方に鳴く虫"},{"w":"ふゆかぜ","h":"冬に吹く風"},{"w":"みずたま","h":"水のしずく"},{"w":"みなもと","h":"川の始まり"},{"w":"むらさき","h":"紫の色"},{"w":"りんどう","h":"秋に咲く花"},{"w":"いちょう","h":"秋に黄色くなる木"},{"w":"うめぼし","h":"梅を塩漬けにした食べ物"},{"w":"きんぎょ","h":"金魚"},{"w":"たこやき","h":"たこ入りの丸い食べ物"},{"w":"でんしゃ","h":"線路を走る乗り物"},{"w":"にんじん","h":"オレンジ色の野菜"},{"w":"ふじさん","h":"日本一高い山"},{"w":"べんとう","h":"箱に入れた食事"},{"w":"まめまき","h":"節分の行事"}]},"zh":{"script":"pool","len":4,"words":[{"w":"一心一意","h":"專心一致，沒有別的想法"},{"w":"三心二意","h":"猶豫不決，拿不定主意"},{"w":"五顏六色","h":"色彩繽紛，顏色很多"},{"w":"千辛萬苦","h":"經歷了許多艱難辛苦"},{"w":"半信半疑","h":"有點相信又有點懷疑"},{"w":"四面八方","h":"東南西北各個方向"},{"w":"自言自語","h":"自己跟自己說話"},{"w":"名副其實","h":"名稱和實際相符"},{"w":"一舉兩得","h":"做一件事得到兩種好處"},{"w":"馬馬虎虎","h":"做事草率不認真"},{"w":"井底之蛙","h":"見識短淺的人"},{"w":"對牛彈琴","h":"對不懂的人講道理"},{"w":"心想事成","h":"心裡想的都能實現"},{"w":"一帆風順","h":"做事順利沒有阻礙"},{"w":"好事多磨","h":"好事情常要經過波折"},{"w":"雨過天晴","h":"壞事過去情況好轉"},{"w":"水落石出","h":"真相完全顯露出來"},{"w":"一石二鳥","h":"做一件事達成兩個目的"},{"w":"青出於藍","h":"學生勝過老師"},{"w":"畫蛇添足","h":"多此一舉反而不好"},{"w":"守株待兔","h":"死守經驗妄想不勞而獲"},{"w":"拔苗助長","h":"急於求成反而壞事"},{"w":"掩耳盜鈴","h":"自己欺騙自己"},{"w":"亡羊補牢","h":"發生錯誤後及時補救"},{"w":"朝三暮四","h":"反覆無常經常改變主意"},{"w":"胸有成竹","h":"心裡已經有把握"},{"w":"一鳴驚人","h":"一下子做出驚人成績"},{"w":"臥薪嘗膽","h":"忍辱負重發憤圖強"},{"w":"破釜沉舟","h":"下定決心不留退路"},{"w":"雪中送炭","h":"在別人困難時給予幫助"},{"w":"錦上添花","h":"讓美好的事物更加美好"},{"w":"畫龍點睛","h":"關鍵處加上一筆更生動"},{"w":"水滴石穿","h":"堅持不懈就能成功"},{"w":"磨杵成針","h":"只要有恆心就能成功"},{"w":"愚公移山","h":"堅持努力不怕困難"},{"w":"聞雞起舞","h":"早起努力勤奮練功"},{"w":"懸梁刺股","h":"刻苦學習"},{"w":"鑿壁偷光","h":"家貧仍刻苦讀書"},{"w":"熟能生巧","h":"熟練了就能找到訣竅"},{"w":"精益求精","h":"已經很好還要更好"},{"w":"持之以恆","h":"長久堅持下去"},{"w":"全力以赴","h":"用盡全力去做"},{"w":"情不自禁","h":"感情激動控制不住"},{"w":"迫不及待","h":"急得等不了"},{"w":"層出不窮","h":"接連出現沒有窮盡"},{"w":"川流不息","h":"人車像流水一樣不斷"},{"w":"無影無蹤","h":"消失得完全看不見"},{"w":"五光十色","h":"色彩鮮豔花樣繁多"},{"w":"十全十美","h":"各方面都很完美"},{"w":"大開眼界","h":"看到前所未見的事物"},{"w":"回味無窮","h":"事後越想越有滋味"},{"w":"和顏悅色","h":"態度和氣臉色喜悅"},{"w":"興高采烈","h":"興致高昂非常高興"},{"w":"手舞足蹈","h":"高興得手腳都動起來"},{"w":"目瞪口呆","h":"驚訝得發呆"},{"w":"輕而易舉","h":"事情很容易做到"},{"w":"千方百計","h":"想盡一切辦法"},{"w":"大街小巷","h":"城市裡大小街巷"},{"w":"人山人海","h":"人非常非常多"},{"w":"有條不紊","h":"有條理不混亂"},{"w":"日月如梭","h":"時間過得很快"},{"w":"春暖花開","h":"春天溫暖百花開放"},{"w":"秋高氣爽","h":"秋天天空高遠清爽"},{"w":"鳥語花香","h":"鳥鳴花香景色美好"},{"w":"風和日麗","h":"微風和煦陽光燦爛"},{"w":"晴空萬里","h":"天空晴朗沒有雲"},{"w":"山明水秀","h":"山水風景優美"},{"w":"國泰民安","h":"國家太平人民安樂"},{"w":"萬事如意","h":"所有事情都稱心如意"},{"w":"步步高升","h":"地位或成績不斷上升"},{"w":"歲歲平安","h":"年年平安"},{"w":"一團和氣","h":"大家和睦相處"},{"w":"助人為樂","h":"把幫助別人當作快樂"},{"w":"實事求是","h":"按照事實辦事"},{"w":"無私奉獻","h":"毫無私心地付出"},{"w":"大公無私","h":"非常公正不偏袒"},{"w":"同舟共濟","h":"共同克服困難"}]},"en":{"script":"latin","words":["APPLE","HOUSE","WATER","HAPPY","MUSIC","LIGHT","DREAM","GREEN","SMILE","HEART","WORLD","TIGER","OCEAN","PIANO","BRAVE","QUILT","ABOUT","ABOVE","AFTER","AGAIN","ALONE","ALONG","ARGUE","BEACH","BELOW","BENCH","BIRTH","BLAZE","BLOOM","BRAIN","BREAD","BRICK","BRING","BROWN","BUILD","CABLE","CANDY","CARRY","CHAIR","CLOUD","COAST","COUNT","CRAFT","CROWD","CROWN","DANCE","DRIVE","EARTH","ENJOY","EVERY","FIELD","FLAME","FLOOR","FRESH","FRONT","FRUIT","FUNNY","GLASS","GLOBE","GRACE","GRAIN","GRAPE","GRASS","GREAT","GROUP","GUIDE","HEAVY","HONEY","HORSE","IMAGE","ISSUE","JUICE","KNIFE","LAUGH","LEARN","LUCKY","LUNCH","MAGIC","MARCH","MEDAL","MONEY","MONTH","MOUSE","NIGHT","NOBLE","OFFER","ORDER","OTHER","PAINT","PAPER","PARTY","PEACE","PHONE","PLACE","PLANE","PLANT","PLATE","POINT","POWER","PRICE","PRIDE","PRINT","PRIZE","PROUD","QUICK","QUIET","RADIO","RIVER","ROUND","SAUCE","SCALE","SCORE","SHARE","SHARP","SHEEP","SHEET","SHELL","SHINE","SHIRT","SHORE","SIGHT","SILLY","SNAKE","SORRY","SOUND","SOUTH","SPACE","SPEAK","SPEED","SPICE","SPOON","SPORT","STAIR","STAND","START","STATE","STEAM","STEEL","STICK","STONE","STORM","STORY","STUDY","SUGAR","SUNNY","TABLE","TASTE","TEACH","THANK","THING","THINK","THREE","TIRED","TODAY","TOOTH","TOUCH","TOWER","TRACK","TRAIN","TREAT","TREND","TRIAL","TRUST","TRUTH","UNCLE","UNDER","UNITY","VALUE","VOICE","WATCH","WHEEL","WHERE","WHITE","WHOLE","WRITE","YOUNG","ZEBRA"],"allowed":["ABOUT","ABOVE","AFTER","AGAIN","ALONE","ALONG","APPLE","ARGUE","BEACH","BELOW","BENCH","BIRTH","BLAZE","BLOOM","BRAIN","BRAVE","BREAD","BRICK","BRING","BROWN","BUILD","CABLE","CANDY","CARRY","CHAIR","CLOUD","COAST","COUNT","CRAFT","CROWD","CROWN","DANCE","DREAM","DRIVE","EARTH","ENJOY","EVERY","FIELD","FLAME","FLOOR","FRESH","FRONT","FRUIT","FUNNY","GLASS","GLOBE","GRACE","GRAIN","GRAPE","GRASS","GREAT","GREEN","GROUP","GUIDE","HAPPY","HEART","HEAVY","HONEY","HORSE","HOUSE","IMAGE","ISSUE","JUICE","KNIFE","LAUGH","LEARN","LIGHT","LUCKY","LUNCH","MAGIC","MARCH","MEDAL","MONEY","MONTH","MOUSE","MUSIC","NIGHT","NOBLE","OCEAN","OFFER","ORDER","OTHER","PAINT","PAPER","PARTY","PEACE","PHONE","PIANO","PLACE","PLANE","PLANT","PLATE","POINT","POWER","PRICE","PRIDE","PRINT","PRIZE","PROUD","QUICK","QUIET","QUILT","RADIO","RIVER","ROUND","SAUCE","SCALE","SCORE","SHARE","SHARP","SHEEP","SHEET","SHELL","SHINE","SHIRT","SHORE","SIGHT","SILLY","SMILE","SNAKE","SORRY","SOUND","SOUTH","SPACE","SPEAK","SPEED","SPICE","SPOON","SPORT","STAIR","STAND","START","STATE","STEAM","STEEL","STICK","STONE","STORM","STORY","STUDY","SUGAR","SUNNY","TABLE","TASTE","TEACH","THANK","THING","THINK","THREE","TIGER","TIRED","TODAY","TOOTH","TOUCH","TOWER","TRACK","TRAIN","TREAT","TREND","TRIAL","TRUST","TRUTH","UNCLE","UNDER","UNITY","VALUE","VOICE","WATCH","WATER","WHEEL","WHERE","WHITE","WHOLE","WORLD","WRITE","YOUNG","ZEBRA"]},"de":{"script":"latin","words":["STERN","BLUME","WOLKE","KRONE","VATER","TAFEL","ONKEL","STUBE","STADT","INSEL","REGEN","LEBEN","TIGER","FLUSS","WIESE","ERNTE","ABEND","ANDER","APFEL","BESEN","BIRNE","BODEN","BOGEN","BREIT","BRIEF","DAMPF","EIMER","EISEN","FADEN","FALKE","FARBE","FEDER","FEUER","FISCH","FOLGE","FRAGE","FRIED","FROST","GABEL","GEBEN","GEIST","GERNE","GLEIS","GROSS","GRUBE","HAARE","HAFEN","HEBEL","HEUTE","HONIG","JAHRE","KABEL","KAMEL","KAMPF","KARTE","KATZE","KEGEL","KETTE","KISTE","KLEID","KLEIN","KNALL","KRAFT","KRANZ","KREIS","KREUZ","KUGEL","KUNST","KURVE","LAMPE","LAUNE","LEHRE","LEISE","LILIE","LINDE","LINIE","MACHT","MAGEN","MALER","MARKT","MASKE","MAUER","MEILE","MENGE","METAL","MILCH","MINZE","MITTE","NACHT","NADEL","NAGEL","NEBEL","OFFEN","OLIVE","OPFER","OSTEN","PARTY","PFEIL","PFERD","PLATZ","PUNKT","RAUCH","REGEL","REIHE","REISE","RINDE","RUHIG","RUNDE","SAMEN","SAUER","SCHAF","SCHAL","SCHUH","SEIFE","SEITE","SENSE","SPIEL","SPORT","STAAT","STALL","STAMM","STAND","STARK","STAUB","STEIN","STICH","STOFF","STOLZ","STROM","STUHL","TAUBE","TEICH","TISCH","TORTE","TRAUM","TREUE","VOGEL","WAAGE","WAGEN","WEICH","WEISS","WOCHE"],"allowed":["ABEND","ANDER","APFEL","BESEN","BIRNE","BLUME","BODEN","BOGEN","BREIT","BRIEF","DAMPF","EIMER","EISEN","ERNTE","FADEN","FALKE","FARBE","FEDER","FEUER","FISCH","FLUSS","FOLGE","FRAGE","FRIED","FROST","GABEL","GEBEN","GEIST","GERNE","GLEIS","GROSS","GRUBE","HAARE","HAFEN","HEBEL","HEUTE","HONIG","INSEL","JAHRE","KABEL","KAMEL","KAMPF","KARTE","KATZE","KEGEL","KETTE","KISTE","KLEID","KLEIN","KNALL","KRAFT","KRANZ","KREIS","KREUZ","KRONE","KUGEL","KUNST","KURVE","LAMPE","LAUNE","LEBEN","LEHRE","LEISE","LILIE","LINDE","LINIE","MACHT","MAGEN","MALER","MARKT","MASKE","MAUER","MEILE","MENGE","METAL","MILCH","MINZE","MITTE","NACHT","NADEL","NAGEL","NEBEL","OFFEN","OLIVE","ONKEL","OPFER","OSTEN","PARTY","PFEIL","PFERD","PLATZ","PUNKT","RAUCH","REGEL","REGEN","REIHE","REISE","RINDE","RUHIG","RUNDE","SAMEN","SAUER","SCHAF","SCHAL","SCHUH","SEIFE","SEITE","SENSE","SPIEL","SPORT","STAAT","STADT","STALL","STAMM","STAND","STARK","STAUB","STEIN","STERN","STICH","STOFF","STOLZ","STROM","STUBE","STUHL","TAFEL","TAUBE","TEICH","TIGER","TISCH","TORTE","TRAUM","TREUE","VATER","VOGEL","WAAGE","WAGEN","WEICH","WEISS","WIESE","WOCHE","WOLKE"]},"fr":{"script":"latin","words":["ARBRE","LIVRE","CHIEN","FLEUR","TABLE","CHAIR","PORTE","VILLE","TERRE","NEIGE","TRAIN","POMME","TEMPS","MONDE","ROUTE","PLAGE","ABORD","AIGLE","AIMER","AMOUR","ANNEE","APRES","AVION","BALAI","BARBE","BELLE","BERGE","BISON","BLANC","BLEUE","BOIRE","BOULE","BRAVE","BRUME","CABLE","CALME","CARTE","CAUSE","CHAMP","CHANT","CHAUD","CHOSE","CONTE","CORDE","CORPS","COUPE","COURS","COURT","CRAIE","CRIER","DANSE","DEBUT","DEGRE","DENTS","DINER","DOIGT","DOUZE","DROIT","ECLAT","ECOLE","ECRAN","ENFER","ENNUI","ENVIE","ESSAI","ETAGE","ETUDE","EXACT","FABLE","FARCE","FAUTE","FERME","FIGUE","FILET","FILLE","FINIR","FOIRE","FORCE","FORET","FORME","FORTE","FOULE","FRAIS","FRANC","FROID","FRUIT","FUMEE","GARDE","GEANT","GENOU","GIVRE","GLACE","GRAND","GUIDE","HAUTE","HERBE","HEURE","HIVER","HOMME","HOTEL","HUILE","IMAGE","JAUNE","JOLIE","JOUER","JUGER","JUSTE","LAINE","LAMPE","LANCE","LARGE","LARME","LAVER","LEGER","LEVER","LIGNE","LOUPE","LUNDI","LUTTE","MAGIE","MAIRE","MALIN","MAMAN","MARDI","MARIN","MATIN","MERLE","MIEUX","MILLE","MINCE","MORAL","MUSEE","NUAGE","OBJET","OCEAN","OMBRE","ONCLE","ORAGE","ORDRE","ORGUE","OUTIL","PATIN","PAYER","PEINE","PERDU","PERLE","PETIT","PHARE","PIANO","PIECE","PINCE","PLACE","PLUIE","PLUME","POCHE","POEME","POINT","POIRE","POSTE","POULE","PUITS","QUART","QUEUE","RAYON","REINE","REPAS","RESTE","REVER","RICHE","ROCHE","ROUGE","RUBAN","SALLE","SALON","SANTE","SAVON","SCENE","SERIE","SIEGE","SINGE","SOMME","SOUCI","SOUPE","SPORT","STADE","STYLO","SUCRE","TACHE","TAPIS","TARTE","TENIR","TIGRE","TOILE","TROIS","TRONE","USAGE","VACHE","VAGUE","VENIR","VERRE","VESTE","VETIR","VIEUX","VIVRE","VOILE","VOLER","ZEBRE"],"allowed":["ABORD","AIGLE","AIMER","AMOUR","ANNEE","APRES","ARBRE","AVION","BALAI","BARBE","BELLE","BERGE","BISON","BLANC","BLEUE","BOIRE","BOULE","BRAVE","BRUME","CABLE","CALME","CARTE","CAUSE","CHAIR","CHAMP","CHANT","CHAUD","CHIEN","CHOSE","CONTE","CORDE","CORPS","COUPE","COURS","COURT","CRAIE","CRIER","DANSE","DEBUT","DEGRE","DENTS","DINER","DOIGT","DOUZE","DROIT","ECLAT","ECOLE","ECRAN","ENFER","ENNUI","ENVIE","ESSAI","ETAGE","ETUDE","EXACT","FABLE","FARCE","FAUTE","FERME","FIGUE","FILET","FILLE","FINIR","FLEUR","FOIRE","FORCE","FORET","FORME","FORTE","FOULE","FRAIS","FRANC","FROID","FRUIT","FUMEE","GARDE","GEANT","GENOU","GIVRE","GLACE","GRAND","GUIDE","HAUTE","HERBE","HEURE","HIVER","HOMME","HOTEL","HUILE","IMAGE","JAUNE","JOLIE","JOUER","JUGER","JUSTE","LAINE","LAMPE","LANCE","LARGE","LARME","LAVER","LEGER","LEVER","LIGNE","LIVRE","LOUPE","LUNDI","LUTTE","MAGIE","MAIRE","MALIN","MAMAN","MARDI","MARIN","MATIN","MERLE","MIEUX","MILLE","MINCE","MONDE","MORAL","MUSEE","NEIGE","NUAGE","OBJET","OCEAN","OMBRE","ONCLE","ORAGE","ORDRE","ORGUE","OUTIL","PATIN","PAYER","PEINE","PERDU","PERLE","PETIT","PHARE","PIANO","PIECE","PINCE","PLACE","PLAGE","PLUIE","PLUME","POCHE","POEME","POINT","POIRE","POMME","PORTE","POSTE","POULE","PUITS","QUART","QUEUE","RAYON","REINE","REPAS","RESTE","REVER","RICHE","ROCHE","ROUGE","ROUTE","RUBAN","SALLE","SALON","SANTE","SAVON","SCENE","SERIE","SIEGE","SINGE","SOMME","SOUCI","SOUPE","SPORT","STADE","STYLO","SUCRE","TABLE","TACHE","TAPIS","TARTE","TEMPS","TENIR","TERRE","TIGRE","TOILE","TRAIN","TROIS","TRONE","USAGE","VACHE","VAGUE","VENIR","VERRE","VESTE","VETIR","VIEUX","VILLE","VIVRE","VOILE","VOLER","ZEBRE"]},"es":{"script":"latin","words":["PERRO","LIBRO","CIELO","NOCHE","PLAYA","FUEGO","AMIGO","VERDE","NEGRO","CALLE","MUNDO","VIAJE","CAMPO","MONTE","LECHE","QUESO","ABEJA","ABRIL","AGUJA","ALTAR","ANCHO","ANGEL","ANTES","ARBOL","ARENA","ARROZ","AVION","BAJAR","BALON","BANCO","BARCO","BARRO","BASTA","BELLO","BESAR","BICHO","BOLSA","BOMBA","BORDE","BOTON","BRAZO","BUENO","BURRO","CABRA","CAJON","CALOR","CALVO","CANAL","CANTO","CARGO","CARNE","CARTA","CASCO","CAUSA","CAZAR","CEDER","CENAR","CERCA","CERDO","CESTO","CINCO","CIRCO","CLARO","CLASE","COBRE","COCER","COCHE","COLOR","COMER","COPIA","CORTE","COSTA","CREMA","CULPA","DEJAR","DIANA","DICHA","DISCO","DOBLE","DOLOR","DONDE","DUCHA","DULCE","ENERO","ENTRE","EPOCA","ERRAR","EXITO","FACIL","FALDA","FALSO","FALTA","FECHA","FELIZ","FERIA","FINCA","FLOTA","FRESA","FRUTA","FUERA","FURIA","GALLO","GANAR","GANSO","GARRA","GENTE","GIRAR","GLOBO","GOLPE","GORDO","GRANO","GRITO","GRUPO","GUAPO","GUSTO","HACER","HEROE","HIELO","HONGO","HORNO","HUESO","HUEVO","JABON","JAMON","JARRA","JOVEN","JUGAR","JUNIO","JUNTO","JUSTO","LANZA","LARGO","LIDER","LIMON","LINDO","LISTA","LLAMA","LLAVE","LLENO","LUCHA","LUEGO","LUGAR","LUNES","MADRE","MAGIA","MANGO","MARCA","MARCO","MAREA","MARTE","MARZO","MATAR","MEDIA","MEDIO","MEJOR","MELON","MENOR","MENOS","MENTE","METAL","METRO","MIEDO","MIRAR","MISMO","MITAD","MORIR","MOSCA","MOTOR","MOVER","MUJER","MUSEO","NARIZ","NAVIO","NIEVE","NIVEL","NUEVO","NUNCA","OESTE","ORDEN","OREJA","OVEJA","PADRE","PANEL","PANZA","PAPEL","PARED","PARTE","PASAR","PASEO","PASTA","PATIO","PAUSA","PECHO","PESCA","PIEZA","PISTA","PLANO","PLATA","PLATO","PLAZA","POBRE","PODER","POEMA","POLVO","PONER","PRIMO","PULSO","PUNTO","QUIEN","REGLA","REINA","RELOJ","REMAR","RESTO","RITMO","ROBLE","ROMBO","RONDA","RUBIO","RUIDO","SABER","SABIO","SABOR","SACAR","SALIR","SALSA","SALTO","SALUD","SANTO","SELLO","SELVA","SERIE","SERIO","SIETE","SIGLO","SILLA","SOBRE","SONAR","SORDO","SUBIR","SUCIO","SUDOR","SUELO","TABLA","TANTO","TARDE","TARTA","TECHO","TIGRE","TINTA","TIRAR","TOCAR","TODOS","TOMAR","TRAGO","TRATO","TRIBU","TRIGO","TROZO","TRUCO","TURNO","TUTOR","UNICO","UNIDO","VACIO","VALER","VALLE","VAPOR","VENIR","VENTA","VERBO","VIDEO","VILLA","VIRUS","VISTA","VIVIR","VOLAR","VUELO","YEGUA","ZORRO"],"allowed":["ABEJA","ABRIL","AGUJA","ALTAR","AMIGO","ANCHO","ANGEL","ANTES","ARBOL","ARENA","ARROZ","AVION","BAJAR","BALON","BANCO","BARCO","BARRO","BASTA","BELLO","BESAR","BICHO","BOLSA","BOMBA","BORDE","BOTON","BRAZO","BUENO","BURRO","CABRA","CAJON","CALLE","CALOR","CALVO","CAMPO","CANAL","CANTO","CARGO","CARNE","CARTA","CASCO","CAUSA","CAZAR","CEDER","CENAR","CERCA","CERDO","CESTO","CIELO","CINCO","CIRCO","CLARO","CLASE","COBRE","COCER","COCHE","COLOR","COMER","COPIA","CORTE","COSTA","CREMA","CULPA","DEJAR","DIANA","DICHA","DISCO","DOBLE","DOLOR","DONDE","DUCHA","DULCE","ENERO","ENTRE","EPOCA","ERRAR","EXITO","FACIL","FALDA","FALSO","FALTA","FECHA","FELIZ","FERIA","FINCA","FLOTA","FRESA","FRUTA","FUEGO","FUERA","FURIA","GALLO","GANAR","GANSO","GARRA","GENTE","GIRAR","GLOBO","GOLPE","GORDO","GRANO","GRITO","GRUPO","GUAPO","GUSTO","HACER","HEROE","HIELO","HONGO","HORNO","HUESO","HUEVO","JABON","JAMON","JARRA","JOVEN","JUGAR","JUNIO","JUNTO","JUSTO","LANZA","LARGO","LECHE","LIBRO","LIDER","LIMON","LINDO","LISTA","LLAMA","LLAVE","LLENO","LUCHA","LUEGO","LUGAR","LUNES","MADRE","MAGIA","MANGO","MARCA","MARCO","MAREA","MARTE","MARZO","MATAR","MEDIA","MEDIO","MEJOR","MELON","MENOR","MENOS","MENTE","METAL","METRO","MIEDO","MIRAR","MISMO","MITAD","MONTE","MORIR","MOSCA","MOTOR","MOVER","MUJER","MUNDO","MUSEO","NARIZ","NAVIO","NEGRO","NIEVE","NIVEL","NOCHE","NUEVO","NUNCA","OESTE","ORDEN","OREJA","OVEJA","PADRE","PANEL","PANZA","PAPEL","PARED","PARTE","PASAR","PASEO","PASTA","PATIO","PAUSA","PECHO","PERRO","PESCA","PIEZA","PISTA","PLANO","PLATA","PLATO","PLAYA","PLAZA","POBRE","PODER","POEMA","POLVO","PONER","PRIMO","PULSO","PUNTO","QUESO","QUIEN","REGLA","REINA","RELOJ","REMAR","RESTO","RITMO","ROBLE","ROMBO","RONDA","RUBIO","RUIDO","SABER","SABIO","SABOR","SACAR","SALIR","SALSA","SALTO","SALUD","SANTO","SELLO","SELVA","SERIE","SERIO","SIETE","SIGLO","SILLA","SOBRE","SONAR","SORDO","SUBIR","SUCIO","SUDOR","SUELO","TABLA","TANTO","TARDE","TARTA","TECHO","TIGRE","TINTA","TIRAR","TOCAR","TODOS","TOMAR","TRAGO","TRATO","TRIBU","TRIGO","TROZO","TRUCO","TURNO","TUTOR","UNICO","UNIDO","VACIO","VALER","VALLE","VAPOR","VENIR","VENTA","VERBO","VERDE","VIAJE","VIDEO","VILLA","VIRUS","VISTA","VIVIR","VOLAR","VUELO","YEGUA","ZORRO"]}};

  function pack() {
    var l = KP.lang || 'ko';
    if (L10N.indexOf(l) < 0) l = 'en';
    return DATA[l] || DATA.en;
  }
  function stagesOf() {
    var d = pack(), out = [];
    for (var i = 0; i < 16; i++) {
      var it = d.words[i % d.words.length];
      out.push({ w: it && it.w ? it.w : it });
    }
    return out;
  }

  function evaluate(guess, answer) {
    var n = answer.length, res = [], used = [], i, j;
    for (i = 0; i < n; i++) used[i] = false;
    for (i = 0; i < n; i++) { if (guess[i] === answer[i]) { res[i] = 'c'; used[i] = true; } }
    for (i = 0; i < n; i++) {
      if (res[i]) continue;
      for (j = 0; j < n; j++) {
        if (!used[j] && answer[j] === guess[i]) { res[i] = 'y'; used[j] = true; break; }
      }
      if (!res[i]) res[i] = 'x';
    }
    return res;
  }

  KP.logic = KP.logic || {};
  KP.logic.wordle = { evaluate: evaluate, DATA: DATA, pack: pack, stages: stagesOf };

  KP.register('wordle', {
    titleKey: 'g_wordle',
    stages: stagesOf(),
    render: function (root, ctx) {
      var D = pack();
      var ROWS = TRIES_BY_STAGE[Math.min(ctx.stage, TRIES_BY_STAGE.length - 1)] || 6;
      var item = D.words[ctx.stage % D.words.length] || D.words[0];
      var answer = u(item && item.w ? item.w : item);
      var clue = (item && item.h) ? String(item.h) : '';
      var poolMode = (D.script === 'pool');
      var chars = Array.from(answer), LEN = chars.length;
      var allowed = {};
      if (!poolMode) {
        (D.allowed || []).forEach(function (w) { allowed[u(w)] = 1; });
        (D.words || []).forEach(function (w) { var x = w && w.w ? w.w : w; allowed[u(x)] = 1; });
        allowed[answer] = 1;
      }
      var guesses = [], pools = [], over = false, cur = '', curIdx = [];
      var keyState = {};

      var status = KP.h('div', { class: 'statusbar', 'aria-live': 'polite', text: KP.t('wdIntro') });
      var wrap = KP.h('div', { class: 'wwrap' });
      var clueEl = KP.h('div', { class: 'wshint', 'data-wd-clue': '1', style: 'display:' + (clue ? 'block' : 'none'), text: clue ? '💡 ' + KP.t('wdClue', { h: clue }) : '' });
      var rowsEl = KP.h('div', { class: 'wrows' });
      var tileRows;
      cols(LEN, rowsEl);
      var hintEl = KP.h('div', { 'data-wd-hint': '1', style: 'text-align:center;font-size:14.5px;font-weight:800;color:var(--muted);min-height:22px;margin:2px 0' });
      var kb = KP.h('div', { class: 'kb' });
      var poolEl = KP.h('div', { class: 'wspool', 'data-wd-pool': '1' });
      var keyEls = {};
      var holder = KP.h('div');

      function cols(n, host) {
        KP.clear(host);
        tileRows = [];
        host.style.width = 'min(100%, ' + Math.min(320, n * 62 + (n - 1) * 5) + 'px)';
        for (var r = 0; r < ROWS; r++) {
          var row = KP.h('div', { class: 'wrow' });
          row.style.gridTemplateColumns = 'repeat(' + n + ',1fr)';
          var tiles = [];
          for (var c = 0; c < n; c++) { var t = KP.h('div', { class: 'wtile' }); row.appendChild(t); tiles.push(t); }
          host.appendChild(row); tileRows.push(tiles);
        }
      }

      var ctrls = KP.h('div', { class: 'ctrls' });
      ctrls.appendChild(KP.h('button', { class: 'btn btn--ghost btn--sm', type: 'button', 'data-kn-hint': '1', onclick: hint }, KP.t('hint')));
      if (poolMode) ctrls.appendChild(KP.h('button', { class: 'btn btn--ghost btn--sm', type: 'button', 'data-wd-back': '1', onclick: function () { backspace(); } }, KP.t('wdBack')));
      ctrls.appendChild(KP.h('button', { class: 'btn btn--ghost btn--sm', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); } }, KP.t('again')));

      wrap.appendChild(clueEl);
      wrap.appendChild(rowsEl);
      wrap.appendChild(hintEl);
      if (poolMode) { wrap.appendChild(poolEl); } else { wrap.appendChild(kb); }
      wrap.appendChild(ctrls);
      wrap.appendChild(holder);
      root.appendChild(status);
      root.appendChild(wrap);

      /* ---------- 글자판 (ko/ja/zh) : 정답 글자 + 방해 글자 ---------- */
      if (poolMode) {
        var rnd = KP.rng(71000 + ctx.stage * 53 + LEN * 7);
        var tiles = chars.slice(); /* 정답 글자(중복 포함) */
        var inAns = {}; chars.forEach(function (c2) { inAns[c2] = 1; });
        var decoys = [];
        var others = (D.words || []).filter(function (x) { return (x.w || x) !== answer; });
        for (var oi = 0; oi < others.length && decoys.length < 6; oi++) {
          var ow = Array.from(u(others[oi].w || others[oi]));
          for (var oj = 0; oj < ow.length && decoys.length < 6; oj++) {
            var dc = ow[oj];
            if (inAns[dc]) continue;      /* 정답에 없는 글자만 방해 글자로 */
            if (decoys.indexOf(dc) >= 0) continue;
            decoys.push(dc);
          }
        }
        decoys = decoys.slice(0, 6);
        tiles = tiles.concat(decoys);
        for (var ti = tiles.length - 1; ti > 0; ti--) { var tj = Math.floor(rnd() * (ti + 1)); var tt = tiles[ti]; tiles[ti] = tiles[tj]; tiles[tj] = tt; }
        pools = tiles.map(function (ch) { return { ch: ch, used: false }; });
        pools.forEach(function (p, i) {
          var b = KP.h('button', { class: 'wsletter', type: 'button', 'data-wd-tile': String(i), 'data-wd-ch': p.ch, text: p.ch });
          b.addEventListener('click', function () { tapTile(i); });
          poolEl.appendChild(b);
        });
      }

      function tapTile(i) {
        if (over) return;
        var p = pools[i]; if (!p || p.used) return;
        if (curIdx.length >= LEN) return;
        p.used = true; curIdx.push(i); cur += p.ch;
        if (KP.sfx) { try { KP.sfx.play('click'); } catch (e) {} }
        paint();
        if (cur.length === LEN) submit();
      }
      function backspace() {
        if (over || !curIdx.length) return;
        var i = curIdx.pop(); if (pools[i]) pools[i].used = false;
        cur = cur.slice(0, -1);
        paint();
      }

      function makeKey(label, key, wide) {
        var b = KP.h('button', { class: 'key' + (wide ? ' key--wide' : ''), type: 'button', 'data-key': key }, label);
        b.addEventListener('click', function () { press(key); });
        if (key.length === 1) keyEls[key] = b;
        return b;
      }
      if (!poolMode) {
        var layout = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
        layout.forEach(function (lineStr, li) {
          var line = KP.h('div', { class: 'kbrow' });
          if (li === 2) line.appendChild(makeKey('ENTER', 'Enter', true));
          lineStr.split('').forEach(function (ch) { line.appendChild(makeKey(ch, ch)); });
          if (li === 2) line.appendChild(makeKey('⌫', 'Backspace', true));
          kb.appendChild(line);
        });
      }

      function paint() {
        for (var r = 0; r < ROWS; r++) {
          for (var c = 0; c < LEN; c++) {
            var t = tileRows[r][c];
            t.className = 'wtile';
            var ch = '';
            if (r < guesses.length) { ch = guesses[r].word[c]; t.classList.add('is-' + guesses[r].res[c]); }
            else if (r === guesses.length) { ch = cur[c] || ''; if (c === cur.length) t.classList.add('is-cur'); }
            t.textContent = ch;
          }
        }
        if (poolMode) {
          try {
            var bs = poolEl.querySelectorAll('[data-wd-tile]');
            for (var i2 = 0; i2 < bs.length; i2++) bs[i2].classList.toggle('is-used', !!pools[i2].used);
          } catch (e) {}
        } else {
          for (var k in keyState) { if (keyEls[k]) keyEls[k].className = 'key is-' + keyState[k]; }
        }
      }
      function press(key) {
        if (over) return;
        if (key === 'Enter') { submit(); return; }
        if (key === 'Backspace') { cur = cur.slice(0, -1); paint(); return; }
        if (/^[A-Za-z]$/.test(key) && cur.length < LEN) { cur += key.toUpperCase(); paint(); }
      }
      function submit() {
        if (over) return;
        if (cur.length < LEN) { status.textContent = KP.t('wdShort'); return; }
        if (!poolMode && !allowed[cur]) { status.textContent = KP.t('wdNotInList'); if (ctx.toast) ctx.toast(KP.t('wdNotInList')); return; }
        var res = evaluate(cur, answer);
        guesses.push({ word: cur, res: res });
        for (var i = 0; i < LEN; i++) {
          var ch = cur[i], st = res[i];
          var rank = { x: 0, y: 1, c: 2 };
          if (keyState[ch] === undefined || rank[st] > rank[keyState[ch]]) keyState[ch] = st;
        }
        var won = cur === answer;
        cur = ''; curIdx = [];
        if (poolMode) pools.forEach(function (p) { p.used = false; });
        paint();
        if (won) {
          over = true;
          status.textContent = KP.t('wdWin');
          KP.track('puzzle_solved', { game_id: 'wordle', stage: ctx.stage + 1, tries: guesses.length, lang: KP.lang });
          holder.appendChild(ctx.clearStage({ title: KP.t('wdWin'), sub: KP.t('wdWinSub', { w: answer, n: guesses.length }), stars: guesses.length <= 2 ? '★★★' : (guesses.length <= 4 ? '★★☆' : '★☆☆') }));
        } else if (guesses.length >= ROWS) {
          over = true;
          status.textContent = KP.t('wdLose');
          holder.appendChild(ctx.loseStage({ title: KP.t('wdLose'), sub: KP.t('wdLoseSub', { w: answer }) }));
        } else {
          status.textContent = KP.t('wdTryAgain');
        }
      }
      function hint() {
        if (over) return;
        var pos = -1;
        for (var i = 0; i < LEN; i++) { if (!cur[i]) { pos = i; break; } }
        if (pos < 0) pos = Math.floor(Math.random() * LEN);
        hintEl.textContent = KP.t('wdHint', { pos: pos + 1, ch: answer[pos] });
      }
      function onKey(e) {
        if (poolMode) return;
        if (!document.getElementById('gameview') || document.getElementById('gameview').hidden) return;
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (e.key === 'Enter' || e.key === 'Backspace') { e.preventDefault(); press(e.key); }
        else if (/^[a-zA-Z]$/.test(e.key)) press(e.key);
      }
      document.addEventListener('keydown', onKey);
      ctx.onCleanup(function () { document.removeEventListener('keydown', onKey); });
      paint();
      KP.logic.wordle.live = { answer: answer, pool: poolMode, langs: poolMode ? pools.map(function (p) { return p.ch; }) : null, len: LEN };
    }
  });
})();


;/* quiz.js */
/* KORENART PLAY — 무료 1분 진단·퀴즈 + 두뇌 패턴·논리 퍼즐 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP;
  var LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
  var state = { quiz: null, idx: 0, score: 0, correct: 0, answers: [] };

  function findQuiz(id) {
    var list = KP.data.quizzes || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function progressBar(cur, total) {
    return KP.h('div', { class: 'prog' }, [
      KP.h('div', { class: 'prog__bar' }, KP.h('div', { class: 'prog__fill', style: 'width:' + Math.round(cur / total * 100) + '%' })),
      KP.h('div', { class: 'prog__txt', text: KP.t('qProgress', { n: cur, total: total }) })
    ]);
  }
  function stars(n, of) { of = of || 5; var s = ''; for (var i = 0; i < of; i++) s += i < n ? '★' : '☆'; return s; }

  function openQuiz(qid) {
    var quiz = findQuiz(qid);
    if (!quiz) return;
    state = { quiz: quiz, idx: 0, score: 0, correct: 0, answers: [] };
    var body = KP.enterView(quiz.title, { id: 'quiz-' + qid, reviewSlug: 'gameok-quiz-' + qid });
    KP.track('quiz_start', { quiz_id: qid });
    renderQuestion(body);
  }

  function renderQuestion(body) {
    var quiz = state.quiz, qs = quiz.questions, i = state.idx, q = qs[i], n = qs.length;
    KP.clear(body);
    var wrap = KP.h('div', { class: 'quizwrap' });
    wrap.appendChild(progressBar(i + 1, n));
    var card = KP.h('div', { class: 'qcard' });
    card.appendChild(KP.h('span', { class: 'qtag', text: quiz.tag || KP.t('freeTag') }));
    card.appendChild(KP.h('h2', { class: 'qtext', text: q.q }));
    var opts = KP.h('div', { class: 'opts' });
    var chosen = -1, weighted = !!q.scores;
    q.opts.forEach(function (o, oi) {
      var b = KP.h('button', { class: 'opt', type: 'button', 'data-opt': String(oi) }, [
        KP.h('b', { text: LETTERS[oi] || String(oi + 1) }),
        KP.h('span', { text: o })
      ]);
      b.addEventListener('click', function () { if (chosen >= 0) return; chosen = oi; answer(oi); });
      opts.appendChild(b);
    });
    card.appendChild(opts);
    wrap.appendChild(card);
    body.appendChild(wrap);
    try { window.scrollTo(0, 0); } catch (e) {}

    function answer(oi) {
      var btns = opts.querySelectorAll('.opt');
      var correct = !weighted && oi === q.a;
      state.answers.push({ idx: i, oi: oi, correct: correct });
      if (weighted) state.score += (q.scores[oi] || 0);
      else { if (correct) { state.score++; state.correct++; } }
      for (var bi = 0; bi < btns.length; bi++) {
        btns[bi].disabled = true;
        if (weighted) btns[bi].classList.add(bi === oi ? 'is-right' : 'is-dim');
        else if (bi === q.a) btns[bi].classList.add('is-right');
        else if (bi === oi) btns[bi].classList.add('is-wrong');
        else btns[bi].classList.add('is-dim');
      }
      var expText = weighted ? ((q.exps && q.exps[oi]) || q.exp) : q.exp;
      var exps = KP.h('div', { class: 'exps' }, [
        KP.h('b', { text: weighted ? KP.t('qChosen') : (correct ? KP.t('qCorrect') : KP.t('qWrong')) }),
        KP.h('span', { text: expText })
      ]);
      card.appendChild(exps);
      var isLast = i >= n - 1;
      var next = KP.h('button', { class: 'btn btn--primary', type: 'button', 'data-kn-nextq': '1' }, isLast ? KP.t('seeResult') : KP.t('nextQuestion'));
      next.addEventListener('click', function () {
        KP.renderAd(document.getElementById('gv-ad'));
        KP.nextAff();
        if (isLast) renderResult(body);
        else { state.idx++; renderQuestion(body); }
      });
      card.appendChild(KP.h('div', { class: 'qnext' }, next));
    }
  }

  function renderResult(body) {
    var quiz = state.quiz, qs = quiz.questions, n = qs.length;
    var weighted = !!qs[0].scores;
    var max = 0;
    if (weighted) qs.forEach(function (q) { var m = 0; q.scores.forEach(function (s) { if (s > m) m = s; }); max += m; });
    var grades = quiz.grades || [];
    var g = grades[0] || { title: '', text: '' };
    for (var i = 0; i < grades.length; i++) if (state.score >= grades[i].min) g = grades[i];
    KP.track('quiz_complete', { quiz_id: quiz.id, score: state.score, total: weighted ? max : n });
    if (KP.pwa && KP.pwa.onRoundComplete) { try { KP.pwa.onRoundComplete(); } catch (e) {} }

    KP.clear(body);
    var wrap = KP.h('div', { class: 'quizwrap' });
    var card = KP.h('div', { class: 'qcard', style: 'text-align:center' });
    card.appendChild(KP.h('span', { class: 'qtag', text: quiz.tag || KP.t('freeTag') }));
    if (weighted) {
      card.appendChild(KP.h('div', { class: 'scorebig', text: g.title }));
      if (g.stars) card.appendChild(KP.h('div', { class: 'stars', text: g.stars }));
      card.appendChild(KP.h('p', { style: 'font-size:16px;margin:6px 0 0', text: g.text }));
      card.appendChild(KP.h('p', { style: 'font-size:13.5px;color:var(--muted);margin-top:6px', text: KP.t('qScoreWeighted', { s: state.score, max: max }) }));
    } else {
      card.appendChild(KP.h('div', { class: 'scorebig', text: state.correct + ' / ' + n }));
      card.appendChild(KP.h('div', { class: 'stars', text: stars(Math.round(state.correct / n * 5)) }));
      card.appendChild(KP.h('h3', { style: 'margin:6px 0 2px;font-size:clamp(20px,5.4vw,26px)', text: g.title }));
      card.appendChild(KP.h('p', { style: 'margin:0;color:var(--muted);font-size:15.5px', text: g.text }));
    }
    wrap.appendChild(card);

    var holder = KP.h('div');
    (quiz.books || []).forEach(function (bk) {
      var cta = KP.bookCta(bk, { from: 'quiz-' + quiz.id, kicker: bk.kicker || KP.t('bookKicker') });
      if (cta) holder.appendChild(cta);
    });
    wrap.appendChild(holder);

    wrap.appendChild(KP.h('div', { class: 'ctrls' }, [
      KP.h('button', { class: 'btn btn--primary', type: 'button', 'data-kn-retry': '1', onclick: function () { openQuiz(quiz.id); }, text: KP.t('retryQuiz') })
    ]));
    if (quiz.shareNote) wrap.appendChild(KP.h('p', { style: 'text-align:center;font-size:13px;color:var(--muted);margin:8px 4px 0', text: quiz.shareNote }));
    body.appendChild(wrap);
    try { window.scrollTo(0, 0); } catch (e) {}
  }

  KP.openQuiz = openQuiz;

  /* ---------- 두뇌 패턴·논리 퍼즐 (스테이지별 2문제) ---------- */
  var brain = { stage: 0, item: 0, answered: 0, correct: 0, stageCorrect: 0, totalCorrect: 0, totalAnswered: 0 };

  function brainBar(stage) {
    var bar = KP.clear(document.getElementById('gv-stagebar'));
    var br = KP.data.brain; if (!bar || !br) return;
    var cleared = KP.progress.get('brain');
    bar.appendChild(KP.stageTable('brain', stage, function (idx) { goBrainStage(idx); }, cleared - 1));
  }
  function goBrainStage(idx, cb) {
    if (KP.gate && KP.gate.isStageLocked('brain', idx)) {
      KP.gate.open('brain', idx, function () {
        brain.stage = idx; brain.item = 0; brain.stageCorrect = 0; brain.answered = 0;
        KP.renderAd(document.getElementById('gv-ad')); KP.nextAff(); renderBrain();
      });
      return;
    }
    brain.stage = idx; brain.item = 0; brain.stageCorrect = 0; brain.answered = 0;
    if (cb) cb(); else renderBrain();
  }

  KP.openBrain = function () {
    var br = KP.data.brain;
    if (!br) return;
    brain = { stage: 0, item: 0, answered: 0, correct: 0, stageCorrect: 0, totalCorrect: 0, totalAnswered: 0 };
    KP.enterView(br.title, { id: 'brain', reviewSlug: 'gameok-brain' });
    KP.track('quiz_start', { quiz_id: 'brain' });
    renderBrain();
  };

  function renderBrain() {
    var br = KP.data.brain, st = br.stages[brain.stage], it = st.items[brain.item];
    var body = KP.clear(document.getElementById('gv-body'));
    brainBar(brain.stage);
    document.getElementById('gv-title').textContent = br.title;
    var wrap = KP.h('div', { class: 'quizwrap' });
    var n = st.items.length;
    wrap.appendChild(progressBar(brain.item + 1, n));
    var card = KP.h('div', { class: 'qcard' });
    var _bm = KP.stageMeta('brain'); var _bl = (_bm && _bm.stages[brain.stage]) ? _bm.stages[brain.stage].label : (brain.stage + 1);
    card.appendChild(KP.h('span', { class: 'qtag', text: KP.t('brainTag', { s: _bl }) }));
    card.appendChild(KP.h('h2', { class: 'qtext', style: 'text-align:center;letter-spacing:.04em;font-size:clamp(20px,5.8vw,27px)', text: it.q }));
    var opts = KP.h('div', { class: 'opts' });
    var done = false;
    it.opts.forEach(function (o, oi) {
      var b = KP.h('button', { class: 'opt', type: 'button', 'data-opt': String(oi) }, [
        KP.h('b', { text: LETTERS[oi] || String(oi + 1) }),
        KP.h('span', { text: o })
      ]);
      b.addEventListener('click', function () {
        if (done) return; done = true;
        var ok = oi === it.a;
        brain.answered++; brain.totalAnswered++;
        brain.stageCorrect += ok ? 1 : 0; brain.totalCorrect += ok ? 1 : 0;
        var btns = opts.querySelectorAll('.opt');
        for (var bi = 0; bi < btns.length; bi++) {
          btns[bi].disabled = true;
          if (bi === it.a) btns[bi].classList.add('is-right');
          else if (bi === oi) btns[bi].classList.add('is-wrong');
          else btns[bi].classList.add('is-dim');
        }
        card.appendChild(KP.h('div', { class: 'exps' }, [
          KP.h('b', { text: ok ? KP.t('qCorrect') : KP.t('qWrong') }),
          KP.h('span', { text: it.exp })
        ]));
        var last = brain.item >= n - 1;
        var btn = KP.h('button', { class: 'btn btn--primary', type: 'button', 'data-kn-nextq': '1' }, last ? KP.t('seeResult') : KP.t('nextQuestion'));
        btn.addEventListener('click', function () {
          KP.renderAd(document.getElementById('gv-ad'));
          KP.nextAff();
          if (!last) { brain.item++; renderBrain(); }
          else stageResult(body);
        });
        card.appendChild(KP.h('div', { class: 'qnext' }, btn));
      });
      opts.appendChild(b);
    });
    card.appendChild(opts);
    wrap.appendChild(card);
    body.appendChild(wrap);
    try { window.scrollTo(0, 0); } catch (e) {}
  }

  function stageResult(body) {
    var br = KP.data.brain, lastStage = brain.stage >= br.stages.length - 1;
    var n = br.stages[brain.stage].items.length;
    var got = brain.stageCorrect;
    brain.stageCorrect = 0; brain.item = 0;
    var cleared = Math.max(KP.progress.get('brain'), Math.min(br.stages.length - 1, brain.stage + 1));
    KP.progress.set('brain', cleared);
    if (KP.stats) KP.stats.record('brain', brain.stage, got >= Math.ceil(n / 2) ? 'win' : 'loss');
    try{window.korenPet&&window.korenPet.react(got >= Math.ceil(n / 2) ? 'game_win' : 'game_lose');}catch(e){} /*W9PET:brain_result*/
    KP.track('stage_clear', { game_id: 'brain', stage: brain.stage + 1, correct: got, total: n });
    if (KP.pwa && KP.pwa.onRoundComplete) { try { KP.pwa.onRoundComplete(); } catch (e) {} }

    KP.clear(body);
    var wrap = KP.h('div', { class: 'quizwrap' });
    var card = KP.h('div', { class: 'qcard', style: 'text-align:center' });
    card.appendChild(KP.h('div', { class: 'stars', text: stars(got, n) }));
    var _bm2 = KP.stageMeta('brain'); var _bl2 = (_bm2 && _bm2.stages[brain.stage]) ? _bm2.stages[brain.stage].label : (brain.stage + 1);
    card.appendChild(KP.h('h3', { style: 'margin:6px 0 2px;font-size:clamp(20px,5.4vw,26px)', text: KP.t('brainStageDone', { s: _bl2 }) }));
    card.appendChild(KP.h('p', { style: 'margin:0;color:var(--muted);font-size:15.5px', text: KP.t('brainStageScore', { got: got, total: n }) }));
    if (KP.stats) card.appendChild(KP.stats.box('brain', brain.stage));
    wrap.appendChild(card);

    if (lastStage) {
      wrap.appendChild(KP.h('div', { class: 'result' }, [
        KP.h('div', { class: 'stars', text: stars(Math.round(brain.totalCorrect / Math.max(1, brain.totalAnswered) * 5)) }),
        KP.h('h3', { text: KP.t('brainAllDone') }),
        KP.h('p', { text: KP.t('brainAllScore', { got: brain.totalCorrect, total: brain.totalAnswered }) }),
        KP.h('div', { class: 'ctrls' }, [
          KP.h('button', { class: 'btn btn--primary', type: 'button', 'data-kn-retry': '1', onclick: function () { KP.openBrain(); }, text: KP.t('again') })
        ])
      ]));
      KP.track('quiz_complete', { quiz_id: 'brain', score: brain.totalCorrect, total: brain.totalAnswered });
      var storeCta = KP.bookCta(KP.data.brain.cta, { from: 'brain', kicker: KP.t('moreKicker') });
      if (storeCta) wrap.appendChild(storeCta);
    } else {
      wrap.appendChild(KP.h('div', { class: 'ctrls' }, [
        KP.h('button', { class: 'btn btn--primary', type: 'button', 'data-kn-next': '1', onclick: function () { goBrainStage(brain.stage + 1, function () { KP.renderAd(document.getElementById('gv-ad')); KP.nextAff(); renderBrain(); }); }, text: KP.t('nextRound') }),
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-again': '1', onclick: function () { brain.item = 0; renderBrain(); }, text: KP.t('againStage') })
      ]));
    }
    body.appendChild(wrap);
    try { window.scrollTo(0, 0); } catch (e) {}
  }
})();

