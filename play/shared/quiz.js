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
      KP.h('button', { class: 'btn btn--primary', type: 'button', 'data-kn-retry': '1', onclick: function () { openQuiz(quiz.id); }, text: KP.t('retryQuiz') }),
      KP.h('button', { class: 'btn btn--ghost', type: 'button', onclick: function () { KP.showHub(); }, text: KP.t('backToList') })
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
          KP.h('button', { class: 'btn btn--primary', type: 'button', 'data-kn-retry': '1', onclick: function () { KP.openBrain(); }, text: KP.t('again') }),
          KP.h('button', { class: 'btn btn--ghost', type: 'button', onclick: function () { KP.showHub(); }, text: KP.t('backToList') })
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
