/* GAMEOK — 🎓 음성 코치 배움터 (한국 대표 3종: 고스톱 · 장기 · 바둑) 2026-12-24
   ------------------------------------------------------------------------------
   · 서버 API 비용 ₩0원: Web Speech TTS(speechSynthesis, ko-KR, 기본 0.85배속) + 기존 게임 엔진(KP.logic.*)
   · 어르신·초보자용: 큰 자막(role=status), 큰 버튼, 차분한 정적 강조(무한 깜빡임 0)
   · 진입: KP.voiceCoach.open('hwatu'|'janggi'|'go')  ·  URL ?vc=hwatu|janggi|go
   · 듀얼 버튼 훅: [📖 공략집 보기] ↔ [🎓 음성 배움터] — 놀이터의 모든 공략집 링크 옆에 자동으로 쌍을 맞춰 준다.
   · 교안 데이터: voice-coach-lessons.js (KP.voiceCoach.defineLessons(factory))
   ------------------------------------------------------------------------------ */
(function () {
  'use strict';
  var KP = window.KP = window.KP || {};
  if (KP.voiceCoach) return;

  var META = {
    hwatu: { name: '고스톱', icon: '🃏', guide: 'https://korenart.kr/read/gostop-guide-kr/', pairLabel: '📖 공략집 보기' },
    janggi: { name: '장기', icon: '♟', guide: 'https://korenart.kr/read/janggi-guide-kr/', pairLabel: '📖 공략집 보기' },
    go: { name: '바둑', icon: '⚫', guide: 'https://korenart.kr/read/baduk-guide-kr/', pairLabel: '📖 공략집 보기' }
  };
  var GAME_IDS = ['hwatu', 'janggi', 'go'];
  var RATE_SLOW = 0.85, RATE_NORMAL = 1.0;
  var PREF_SOUND = 'kp_vc_sound', PREF_RATE = 'kp_vc_rate', PREF_DONE = 'kp_vc_done_v1';

  /* ---------- 환경 설정(로컬 저장) ---------- */
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  var prefs = {
    sound: lsGet(PREF_SOUND) === '1',
    rate: (parseFloat(lsGet(PREF_RATE)) >= 0.98) ? RATE_NORMAL : RATE_SLOW
  };
  function doneSet() { try { var o = JSON.parse(lsGet(PREF_DONE) || '{}'); return (o && typeof o === 'object') ? o : {}; } catch (e) { return {}; } }
  function doneHas(game, id) { var o = doneSet(); return !!(o[game] && o[game].indexOf(id) >= 0); }
  function doneAdd(game, id) {
    var o = doneSet(); o[game] = o[game] || [];
    if (o[game].indexOf(id) < 0) o[game].push(id);
    lsSet(PREF_DONE, JSON.stringify(o));
  }

  /* ---------- 🔊 Web Speech TTS ---------- */
  var synth = (typeof window !== 'undefined' && 'speechSynthesis' in window) ? window.speechSynthesis : null;
  var koVoice = null;
  function pickKoVoice() {
    if (!synth || !synth.getVoices) return null;
    var vs = [];
    try { vs = synth.getVoices() || []; } catch (e) {}
    if (!vs.length) return null;
    var ko = [], i;
    for (i = 0; i < vs.length; i++) if (vs[i].localService === true && /^ko([-_]|$)/i.test(vs[i].lang || '')) ko.push(vs[i]);
    if (!ko.length) return null;
    for (var j = 0; j < ko.length; j++) if (ko[j].default) return ko[j];
    return ko[0];
  }
  if (synth) {
    koVoice = pickKoVoice();
    try { synth.addEventListener('voiceschanged', function () { koVoice = pickKoVoice(); syncTools(); }); } catch (e) {}
  }
  function ttsSupported() { return !!(synth && typeof window.SpeechSynthesisUtterance === 'function'); }
  function ttsStop() { try { if (synth && synth.cancel) synth.cancel(); } catch (e) {} }
  function ttsSpeak(text) {
    if (!text || !ttsSupported() || !prefs.sound) return false;
    try { synth.cancel(); } catch (e0) {}
    try {
      var u = new window.SpeechSynthesisUtterance(String(text));
      u.lang = 'ko-KR';
      if (!koVoice) koVoice = pickKoVoice();
      if (!koVoice) { syncTools(); return false; }
      u.voice = koVoice;
      u.rate = prefs.rate;          /* 기본 0.85배 — 어르신 맞춤 천천히 */
      u.pitch = 1.0;
      u.volume = 1;
      synth.speak(u);
      return true;
    } catch (e) { return false; }
  }

  /* ---------- 교안 팩토리 ---------- */
  var lessonFactory = null, lessons = null;
  function defineLessons(fn) { if (typeof fn === 'function') { lessonFactory = fn; lessons = null; } }
  function ensureLessons() {
    if (lessons) return lessons;
    if (lessonFactory) {
      try { lessons = lessonFactory(KP, VC) || {}; } catch (e) { try { console.error('[vc] lesson factory', e); } catch (e2) {} lessons = {}; }
    }
    return lessons || {};
  }
  function gameLessons(g) { var L = ensureLessons()[g]; return (L && L.lessons) ? L.lessons : []; }

  /* ---------- 상태 ---------- */
  var root = null, ui = {};
  var curGame = 'hwatu', curLesson = -1, curStep = -1;
  var st = null;
  var timers = [];
  function later(fn, ms) { var id = setTimeout(function () { try { fn(); } catch (e) {} }, ms); timers.push(id); return id; }
  function clearTimers() { for (var i = 0; i < timers.length; i++) clearTimeout(timers[i]); timers = []; }

  var HW = function () { return (KP.logic && KP.logic.hwatu) || null; };
  var JG = function () { return (KP.logic && KP.logic.janggi) || null; };
  var GO = function () { return (KP.logic && KP.logic.go) || null; };
  var _deck = null;
  function deck() { if (_deck) return _deck; try { _deck = HW() && HW().makeDeck ? HW().makeDeck() : []; } catch (e) { _deck = []; } return _deck; }
  function resolveCard(x) {
    if (x && typeof x === 'object' && x.id != null && x.m != null) return x;
    var arr = deck(), i;
    if (x && typeof x === 'object') {
      for (i = 0; i < arr.length; i++) if (arr[i].m === x.m && arr[i].kind === x.kind && (x.variant == null || arr[i].variant === x.variant)) return arr[i];
    }
    return { id: -1, m: (x && x.m) || 1, kind: (x && x.kind) || 'pi', variant: 0 };
  }
  function cardName(c) {
    var mn = ['1월 송학', '2월 매조', '3월 벚꽃', '4월 흑싸리', '5월 난초', '6월 모란', '7월 홍싸리', '8월 공산', '9월 국진', '10월 단풍', '11월 오동', '12월 비'];
    var kn = { gwang: '광', yeol: '열끗', ttang: '띠', pi: '피', doublepi: '쌍피' }[c.kind] || '피';
    return (mn[c.m - 1] || (c.m + '월')) + ' ' + kn;
  }
  function cardSvg(c) {
    try { if (KP.hwatuArt && KP.hwatuArt.svg) return KP.hwatuArt.svg(c, { mode: 'ko', lang: 'ko' }); } catch (e) {}
    return '<span style="font-weight:900;font-size:14px;padding:4px;display:block;text-align:center">' + cardName(c) + '</span>';
  }
  var JGLYPH = { R: '차', H: '마', E: '상', A: '사', K: '초', C: '포', P: '졸', r: '차', h: '마', e: '상', a: '사', k: '한', c: '포', p: '병' };
  function h(tag, attrs, kids) {
    var el = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      if (k === 'class') el.className = attrs[k];
      else if (k === 'text') el.textContent = attrs[k];
      else if (k === 'html') el.innerHTML = attrs[k];
      else if (attrs[k] != null && attrs[k] !== false) el.setAttribute(k, attrs[k]);
    }
    if (kids) for (var i = 0; i < kids.length; i++) if (kids[i]) el.appendChild(kids[i]);
    return el;
  }

  /* ---------- 템플릿 ---------- */
  var TPL =
    '<div class="vc-panel" role="document">' +
      '<header class="vc-head">' +
        '<div class="vc-head__top">' +
          '<span class="vc-title" id="vc-title">🎓 음성 코치 배움터 <small style="font-size:12.5px;font-weight:800;opacity:.85">한국 대표 3종</small></span>' +
          '<div class="vc-head__tools">' +
            '<button class="vc-tool" type="button" data-vc="sound" aria-pressed="false">🔇 기기 음성 끔</button>' +
            '<button class="vc-tool" type="button" data-vc="rate">🐢 느리게 0.85배</button>' +
            '<button class="vc-tool vc-close" type="button" data-vc="close" aria-label="배움터 닫기">✕</button>' +
          '</div>' +
        '</div>' +
        '<nav class="vc-tabs" role="tablist" aria-label="게임 고르기">' +
          '<button class="vc-tab" type="button" role="tab" data-vc="tab" data-game="hwatu">🃏 고스톱</button>' +
          '<button class="vc-tab" type="button" role="tab" data-vc="tab" data-game="janggi">♟ 장기</button>' +
          '<button class="vc-tab" type="button" role="tab" data-vc="tab" data-game="go">⚫ 바둑</button>' +
        '</nav>' +
        '<div class="vc-crumb">' +
          '<button class="vc-back" type="button" data-vc="back" hidden>← 차례 목록</button>' +
          '<span class="vc-stepno" data-vc="stepno"></span>' +
        '</div>' +
      '</header>' +
      '<main class="vc-body">' +
        '<p class="vc-ttsnote" data-vc="ttsnote" hidden>기기에서 한국어 음성을 사용할 수 없어요. 큰 글씨 자막으로 안내해 드릴게요.</p>' +
        '<section class="vc-list" data-vc="list" aria-label="배울 차례 목록"></section>' +
        '<section class="vc-stage" data-vc="stage" hidden>' +
          '<h2 class="vc-lesson__title" data-vc="ltitle"></h2>' +
          '<div class="vc-subtitle" role="status" aria-live="polite" data-vc="sub"></div>' +
          '<div class="vc-prompt" data-vc="prompt"></div>' +
          '<div class="vc-board" data-vc="board"></div>' +
          '<div class="vc-reco" data-vc="reco" aria-label="AI 추천 자리"></div>' +
          '<div class="vc-feedback" role="status" aria-live="polite" data-vc="fb"></div>' +
          '<div class="vc-actions" data-vc="actions">' +
            '<button class="vc-btn" type="button" data-vc="replay">🔊 다시 듣기</button>' +
            '<button class="vc-btn" type="button" data-vc="hint" hidden>💡 힌트</button>' +
            '<button class="vc-btn vc-btn--next" type="button" data-vc="next" disabled>다음 →</button>' +
          '</div>' +
        '</section>' +
      '</main>' +
    '</div>';

  function ensureRoot() {
    if (root) return root;
    root = document.createElement('div');
    root.id = 'vc-root';
    root.className = 'vc-root';
    root.setAttribute('hidden', '');
    root.setAttribute('role', 'dialog');
    /* aria-modal 은 의도적으로 넣지 않는다 — core.t5.js 의 전역 모달 일시정지 가드(anyModalOpen)가
       [role="dialog"][aria-modal="true"] 를 '게임 타이머를 멈추는 모달'로 보기 때문. 배움터 안의 느린 연출 타이머와
       ?vc= 자동 열림 타이머가 멈추지 않게 한다. (role=dialog · aria-labelledby 는 유지) */
    root.setAttribute('aria-labelledby', 'vc-title');
    root.innerHTML = TPL;
    document.body.appendChild(root);
    var q = function (sel) { return root.querySelector(sel); };
    ui = {
      sound: q('[data-vc="sound"]'), rate: q('[data-vc="rate"]'), close: q('[data-vc="close"]'),
      tabs: root.querySelectorAll('[data-vc="tab"]'), back: q('[data-vc="back"]'), stepno: q('[data-vc="stepno"]'),
      list: q('[data-vc="list"]'), stage: q('[data-vc="stage"]'), ltitle: q('[data-vc="ltitle"]'),
      sub: q('[data-vc="sub"]'), prompt: q('[data-vc="prompt"]'), board: q('[data-vc="board"]'),
      reco: q('[data-vc="reco"]'), fb: q('[data-vc="fb"]'), actions: q('[data-vc="actions"]'),
      replay: q('[data-vc="replay"]'), hint: q('[data-vc="hint"]'), next: q('[data-vc="next"]'),
      ttsnote: q('[data-vc="ttsnote"]')
    };
    root.addEventListener('click', function (ev) {
      var t = ev.target && ev.target.closest ? ev.target.closest('[data-vc]') : null;
      if (!t) return;
      var act = t.getAttribute('data-vc');
      if (act === 'close') close();
      else if (act === 'sound') toggleSound();
      else if (act === 'rate') toggleRate();
      else if (act === 'tab') switchGame(t.getAttribute('data-game'));
      else if (act === 'back') showList();
      else if (act === 'replay') replay();
      else if (act === 'hint') playHint();
      else if (act === 'next') nextStep();
      else if (act === 'done-list') showList();
      else if (act === 'done-again') startLesson(curLesson);
      else if (act === 'done-play') {
        var g = curGame; close();
        try { if (KP.openDetail) KP.openDetail(g); else if (KP.openGame) KP.openGame(g, 0); } catch (e) {}
      }
      else if (act === 'done-guide') try { if (KP.track) KP.track('guide_book_click', { game_id: curGame, from: 'voice_coach_done' }); } catch (e) {}
    });
    syncTools();
    if (!ttsSupported()) ui.ttsnote.hidden = false;
    return root;
  }

  function syncTools() {
    if (!ui || !ui.sound) return;
    var available = !!koVoice && ttsSupported();
    if (ui.ttsnote) ui.ttsnote.hidden = available;
    ui.sound.disabled = !available;
    ui.rate.disabled = !available;
    ui.sound.textContent = prefs.sound && available ? '🔊 기기 음성 켬' : '🔇 기기 음성 끔';
    ui.sound.setAttribute('aria-pressed', prefs.sound && available ? 'true' : 'false');
    ui.rate.textContent = prefs.rate >= 0.98 ? '🗣 보통 1.0배' : '🐢 느리게 0.85배';
    ui.tabs.forEach ? null : null;
    for (var i = 0; i < ui.tabs.length; i++) {
      var on = ui.tabs[i].getAttribute('data-game') === curGame;
      ui.tabs[i].classList.toggle('is-on', on);
      ui.tabs[i].setAttribute('aria-selected', on ? 'true' : 'false');
    }
  }

  function toggleSound() {
    prefs.sound = !prefs.sound; lsSet(PREF_SOUND, prefs.sound ? '1' : '0');
    syncTools();
    if (prefs.sound) { ttsStop(); ttsSpeak('소리를 켰어요. 제가 천천히 읽어 드릴게요.'); }
    else ttsStop();
  }
  function toggleRate() {
    prefs.rate = prefs.rate >= 0.98 ? RATE_SLOW : RATE_NORMAL;
    lsSet(PREF_RATE, String(prefs.rate));
    syncTools();
    ttsStop();
    ttsSpeak(prefs.rate >= 0.98 ? '보통 속도로 읽어 드릴게요.' : '천천히, 느리게 읽어 드릴게요.');
  }

  /* ---------- 열기 / 닫기 ---------- */
  function open(gameId, opts) {
    if (!META[gameId]) gameId = 'hwatu';
    ensureRoot();
    curGame = gameId; curLesson = -1; curStep = -1;
    root.removeAttribute('hidden');
    try { document.body.classList.add('vc-open'); } catch (e) {}
    syncTools();
    showList(true);
    try { if (KP.track) KP.track('vc_open', { game_id: gameId, from: (opts && opts.from) || '' }); } catch (e2) {}
  }
  function close() {
    if (!root || root.hasAttribute('hidden')) return;
    clearTimers(); ttsStop();
    root.setAttribute('hidden', '');
    try { document.body.classList.remove('vc-open'); } catch (e) {}
    curLesson = -1; curStep = -1; st = null;
  }
  function switchGame(g) {
    if (!META[g] || g === curGame) return;
    curGame = g; curLesson = -1; curStep = -1;
    syncTools(); showList(true);
  }

  /* ---------- 목록 ---------- */
  function showList(speakWelcome) {
    clearTimers(); ttsStop(); st = null; curLesson = -1; curStep = -1;
    ui.stage.hidden = true; ui.list.hidden = false;
    ui.back.hidden = true; ui.stepno.textContent = ''; ui.list.innerHTML = '';
    var ls = gameLessons(curGame);
    ui.list.appendChild(h('p', { class: 'vc-list__lead', text: META[curGame].icon + ' ' + META[curGame].name + ' 음성 배움터 — 큰 글씨 자막과 다정한 음성으로, 한 단계씩 눌러 가며 배워요.' }));
    for (var i = 0; i < ls.length; i++) {
      (function (idx) {
        var l = ls[idx];
        var done = doneHas(curGame, l.id);
        var btn = h('button', { class: 'vc-lcard' + (done ? ' is-done' : ''), type: 'button', 'data-lesson': String(idx), 'data-vc-lesson': l.id },
          [
            h('span', { class: 'vc-lcard__no', text: done ? '✓' : String(idx + 1) }),
            h('span', { class: 'vc-lcard__tx' }, [
              h('span', { class: 'vc-lcard__t', text: (l.icon ? l.icon + ' ' : '') + l.title }),
              h('span', { class: 'vc-lcard__s', text: (l.desc || '') + (l.steps ? ' · ' + l.steps.length + '단계' : '') })
            ]),
            h('span', { class: 'vc-lcard__go', text: '▶', 'aria-hidden': 'true' })
          ]);
        btn.addEventListener('click', function () { startLesson(idx); });
        ui.list.appendChild(btn);
      })(i);
    }
    if (speakWelcome) {
      var first = '🎓 ' + META[curGame].name + ' 음성 코치 배움터예요. 배우고 싶은 차례를 눌러 주세요.';
      setSub(first); ttsSpeak(first);
      setPrompt('');
    }
  }

  function startLesson(i) {
    var ls = gameLessons(curGame);
    if (i < 0 || i >= ls.length) return;
    curLesson = i; curStep = 0;
    ui.list.hidden = true; ui.stage.hidden = false; ui.back.hidden = false;
    var lesson = ls[i];
    ui.ltitle.textContent = (lesson.icon ? lesson.icon + ' ' : '') + lesson.title;
    ui.stage.setAttribute('data-lesson', lesson.id);
    showStep(0, lesson.intro);
  }

  /* ---------- 단계 렌더 ---------- */
  function setSub(text) { ui.sub.textContent = text || ''; }
  function setPrompt(text) { ui.prompt.textContent = text || ''; }
  function feedback(text, kind) {
    if (!text) { ui.fb.className = 'vc-feedback'; ui.fb.textContent = ''; return; }
    ui.fb.className = 'vc-feedback is-on ' + (kind === 'ok' ? 'is-ok' : 'is-warn');
    ui.fb.textContent = text;
  }
  function setNext(enabled) { ui.next.disabled = !enabled; }
  function speakAndSub(text) { if (text) { setSub(text); ttsSpeak(text); } }

  function showStep(n, preSay) {
    var ls = gameLessons(curGame), lesson = ls[curLesson];
    if (!lesson) return;
    curStep = n;
    var step = lesson.steps[n];
    clearTimers(); ttsStop();
    ui.stepno.textContent = (n + 1) + ' / ' + lesson.steps.length + ' 단계';
    setPrompt(''); feedback(''); setNext(false);
    ui.hint.hidden = !step.hint;
    ui.next.textContent = (n + 1 >= lesson.steps.length) ? '🎉 다 배웠어요' : '다음 →';
    ui.next.hidden = false;
    ui.actions.hidden = false;
    st = {
      step: step, idx: n, done: false, wrong: {}, recos: [],
      elCards: { hand: [], field: [], got: [] }, jboard: null, jsel: null, jcells: null,
      gsize: 7, gboard: null, gcells: {}, cards: {}
    };
    try { var bdEl = root.querySelector('.vc-body'); if (bdEl) bdEl.scrollTop = 0; } catch (eScroll) {}
    buildView(step);
    setSub(step.say || '');
    if (step.hint) { /* hint button visible */ }
    if (step.mode === 'read') { st.done = true; setNext(true); }
    ttsSpeak(preSay || step.say || '');
    if (typeof step.onEnter === 'function') { try { step.onEnter(api); } catch (e) {} }
  }

  function api() { return API; }
  var API = {
    say: function (text) { speakAndSub(text); },
    complete: function (text) {
      if (!st || st.done) return;
      st.done = true; if (text) { setSub(text); ttsSpeak(text); feedback(text, 'ok'); } setNext(true);
    },
    soft: function (text) { if (text) { setSub(text); ttsSpeak(text); feedback(text, 'warn'); } },
    mark: function (sel) { addFound(sel); },
    game: function () { return curGame; },
    state: function () { return st; },
    cards: function () { return st ? st.cards : {}; },
    janggiBoard: function () { return st ? st.jboard : null; },
    goBoard: function () { return st ? st.gboard : null; },
    goSize: function () { return st ? st.gsize : 7; },
    setJanggiBoard: function (flat) { if (!st) return; st.jboard = flat; redrawJanggi(); },
    setGoBoard: function (flat) { if (!st) return; st.gboard = flat; redrawGo(); },
    later: later
  };

  /* ---------- 보드 그리기 ---------- */
  function buildView(step) {
    ui.board.innerHTML = ''; ui.reco.innerHTML = '';
    var view = step.view || {};
    var kind = view.kind || curGame;
    if (kind === 'hwatu') buildHwatu(step, view);
    else if (kind === 'janggi') buildJanggi(step, view);
    else if (kind === 'go') buildGo(step, view);
    else if (kind === 'choice') buildChoice(step, view);
    var choices = view.choices || step.choices || null;
    if (choices && choices.length && kind !== 'choice') buildChoice(step, { choices: choices });
    buildRecos(step);
  }

  function buildHwatu(step, view) {
    var groups = [['hand', '내 손패 — 누를 수 있어요'], ['field', '바닥'], ['got', '내가 먹은 패']];
    for (var gi = 0; gi < groups.length; gi++) {
      var g = groups[gi][0], list = view[g];
      if (!list) continue;
      var row = h('div', { class: 'vc-boardrow', 'data-vc-row': g });
      row.appendChild(h('span', { class: 'vc-boardrow__lb', text: (g === 'hand' && view.handLabel) || (g === 'field' && view.fieldLabel) || (g === 'got' && view.gotLabel) || groups[gi][1] }));
      var cards = h('div', { class: 'vc-cards' });
      st.cards[g] = [];
      for (var i = 0; i < list.length; i++) {
        (function (grp, idx, spec) {
          var c = resolveCard(spec);
          st.cards[grp].push(c);
          var interactive = step.mode !== 'read' && (grp !== 'got' || step.mode === 'explore');
          var el = document.createElement(interactive ? 'button' : 'div');
          if (interactive) el.type = 'button';
          el.className = 'vc-hcard' + (grp === 'got' ? ' is-got' : '');
          el.setAttribute('data-group', grp); el.setAttribute('data-idx', String(idx));
          el.setAttribute('aria-label', (grp === 'hand' ? '내 손패 ' : grp === 'field' ? '바닥 ' : '') + cardName(c));
          el.innerHTML = cardSvg(c);
          if (interactive) el.addEventListener('click', function () { onSelect({ group: grp, idx: idx, card: c }); });
          cards.appendChild(el);
          st.elCards[grp][idx] = el;
        })(g, i, list[i]);
      }
      row.appendChild(cards);
      ui.board.appendChild(row);
    }
  }

  function jParse(rows) {
    var flat = [];
    for (var r = 0; r < 10; r++) {
      var row = String(rows[r] || '.........').replace(/\s/g, '');
      while (row.length < 9) row += '.';
      for (var c = 0; c < 9; c++) { var ch = row.charAt(c); flat.push(ch === '.' ? '' : ch); }
    }
    return flat;
  }
  function buildJanggi(step, view) {
    st.jboard = jParse(view.board);
    st.jsel = (view.src && view.src.length === 2) ? (view.src[0] * 9 + view.src[1]) : null;
    var wrap = h('div', { class: 'vc-jgwrap' });
    var board = h('div', { class: 'vc-jgboard', role: 'grid', 'aria-label': '장기판 9줄 × 10줄' });
    st.jcells = [];
    for (var r = 0; r < 10; r++) for (var c = 0; c < 9; c++) {
      (function (r2, c2) {
        var sq = r2 * 9 + c2;
        var cell = h('button', { class: 'vc-jcell', type: 'button', 'data-sq': String(sq), 'data-r': String(r2), 'data-c': String(c2), 'aria-label': (r2 + 1) + '행 ' + (c2 + 1) + '열' + (st.jboard[sq] ? ' ' + (JGLYPH[st.jboard[sq]] || st.jboard[sq]) : '') });
        cell.addEventListener('click', function () { onJanggiCell(sq); });
        st.jcells[sq] = cell;
        board.appendChild(cell);
      })(r, c);
    }
    wrap.appendChild(board);
    ui.board.appendChild(wrap);
    redrawJanggi();
    if (step.mode !== 'explore' && st.jsel != null) paintJTargets();
  }
  function redrawJanggi() {
    if (!st || !st.jcells) return;
    for (var sq = 0; sq < 90; sq++) {
      var cell = st.jcells[sq]; if (!cell) continue;
      var p = st.jboard[sq];
      var old = cell.querySelector('.vc-jp'); if (old) cell.removeChild(old);
      if (p) {
        cell.appendChild(h('span', { class: 'vc-jp vc-jp--' + (p === p.toUpperCase() ? 'p' : 'a'), text: JGLYPH[p] || p }));
      }
      cell.setAttribute('aria-label', (Math.floor(sq / 9) + 1) + '행 ' + ((sq % 9) + 1) + '열' + (p ? ' ' + (JGLYPH[p] || p) : ''));
    }
  }
  function jLegalFrom(sq) {
    try {
      var ms = JG().legalMoves(st.jboard, (st.step.view && st.step.view.side) || 'p');
      var out = [];
      for (var i = 0; i < ms.length; i++) if (ms[i].from === sq) out.push(ms[i].to);
      return out;
    } catch (e) { return []; }
  }
  function paintJTargets() {
    if (!st || !st.jcells) return;
    for (var sq = 0; sq < 90; sq++) if (st.jcells[sq]) st.jcells[sq].classList.remove('is-target', 'is-sel');
    if (st.jsel == null) return;
    if (st.jcells[st.jsel]) st.jcells[st.jsel].classList.add('is-sel');
    var tg = jLegalFrom(st.jsel);
    for (var i = 0; i < tg.length; i++) if (st.jcells[tg[i]]) st.jcells[tg[i]].classList.add('is-target');
  }
  function onJanggiCell(sq) {
    if (!st) return;
    var step = st.step;
    if (step.mode === 'explore' || step.mode === 'read') { onSelect({ sq: sq, p: st.jboard[sq] }); return; }
    if (st.done) return;
    var side = (step.view && step.view.side) || 'p';
    var p = st.jboard[sq];
    if (st.jsel == null) {
      if (p && (p === p.toUpperCase() ? 'p' : 'a') === side) { st.jsel = sq; paintJTargets(); }
      else { API.soft('먼저 움직일 내 기물을 눌러 주세요.'); }
      return;
    }
    if (p && (p === p.toUpperCase() ? 'p' : 'a') === side) { st.jsel = sq; paintJTargets(); return; }
    if (sq === st.jsel) { st.jsel = null; paintJTargets(); return; }
    var from = st.jsel;
    onSelect({ from: from, to: sq });
  }

  function gParse(rows, size) {
    var flat = [];
    for (var r = 0; r < size; r++) {
      var row = String(rows[r] || '').replace(/\s/g, '');
      while (row.length < size) row += '.';
      for (var c = 0; c < size; c++) {
        var ch = row.charAt(c);
        flat.push(ch === 'B' || ch === 'b' || ch === '1' ? 1 : (ch === 'W' || ch === 'w' || ch === '2' ? 2 : 0));
      }
    }
    return flat;
  }
  function buildGo(step, view) {
    var n = view.size || 7;
    st.gsize = n;
    st.gboard = gParse(view.board, n);
    st.gcells = {};
    var wrap = h('div', { class: 'vc-gowrap' });
    var board = h('div', { class: 'vc-goboard', role: 'grid', 'aria-label': '바둑판 ' + n + '×' + n });
    board.style.setProperty('--vc-n', String(n));
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) {
      (function (r2, c2) {
        var cell = h('button', { class: 'vc-gcell', type: 'button', 'data-r': String(r2), 'data-c': String(c2), 'aria-label': (r2 + 1) + '행 ' + (c2 + 1) + '열 ' + (st.gboard[r2 * n + c2] === 1 ? '흑돌' : st.gboard[r2 * n + c2] === 2 ? '백돌' : '빈 곳') });
        cell.addEventListener('click', function () { onGoCell(r2, c2); });
        st.gcells[r2 + ',' + c2] = cell;
        board.appendChild(cell);
      })(r, c);
    }
    wrap.appendChild(board);
    ui.board.appendChild(wrap);
    redrawGo();
  }
  function redrawGo() {
    if (!st || !st.gcells) return;
    var n = st.gsize;
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) {
      var cell = st.gcells[r + ',' + c]; if (!cell) continue;
      var old = cell.querySelector('.vc-stone'); if (old) cell.removeChild(old);
      var v = st.gboard[r * n + c];
      if (v) cell.appendChild(h('span', { class: 'vc-stone vc-stone--' + (v === 1 ? 'b' : 'w') }));
      cell.setAttribute('aria-label', (r + 1) + '행 ' + (c + 1) + '열 ' + (v === 1 ? '흑돌' : v === 2 ? '백돌' : '빈 곳'));
    }
  }
  function onGoCell(r, c) {
    if (!st || st.done) return;
    var step = st.step;
    if (step.mode === 'explore' || step.mode === 'read') { onSelect({ r: r, c: c }); return; }
    var v = st.gboard[r * st.gsize + c];
    if (v) { API.soft('그곳에는 이미 돌이 있어요. 빈 곳을 눌러 주세요.'); return; }
    onSelect({ r: r, c: c });
  }

  function buildChoice(step, view) {
    var wrap = h('div', { class: 'vc-choices' });
    for (var i = 0; i < (view.choices || []).length; i++) {
      (function (idx) {
        var ch = view.choices[idx];
        var label = typeof ch === 'string' ? ch : (ch.label || '');
        var btn = h('button', { class: 'vc-choice', type: 'button', 'data-choice': String(idx), text: label });
        btn.addEventListener('click', function () { onSelect({ choice: idx }); });
        wrap.appendChild(btn);
      })(i);
    }
    ui.board.appendChild(wrap);
  }

  /* ---------- 추천 자리 ---------- */
  function buildRecos(step) {
    st.recos = [];
    if (typeof step.recos === 'function') {
      try { st.recos = step.recos(API) || []; } catch (e) { st.recos = []; }
    } else if (step.recos && step.recos.length) st.recos = step.recos;
    if (!st.recos.length) return;
    ui.reco.innerHTML = '';
    ui.reco.appendChild(h('span', { class: 'vc-reco__lb', text: '🔎 엔진이 계산한 추천 자리 — 편한 곳을 눌러 보세요' }));
    for (var i = 0; i < st.recos.length; i++) {
      var rec = st.recos[i];
      var it = h('div', { class: 'vc-reco__it', 'data-vc-reco': String(i) }, [
        h('b', { text: String(i + 1) }),
        h('span', {}, [
          h('span', { text: rec.title || '' }),
          (rec.pros || rec.cons) ? h('small', { text: [(rec.pros ? '이득: ' + rec.pros : ''), (rec.cons ? '위험: ' + rec.cons : '')].filter(Boolean).join(' · ') }) : null
        ])
      ]);
      ui.reco.appendChild(it);
      applyRecoBadge(rec.sel, i + 1);
    }
  }
  function applyRecoBadge(sel, rank) {
    if (!sel) return;
    var el = null;
    if (sel.group != null && sel.idx != null) el = st.elCards[sel.group] && st.elCards[sel.group][sel.idx];
    else if (sel.to != null) el = null;
    else if (sel.r != null && sel.c != null) el = st.gcells[sel.r + ',' + sel.c];
    if (sel.from != null && sel.to != null && st.jcells) {
      var toSq = Array.isArray(sel.to) ? sel.to[0] * 9 + sel.to[1] : sel.to;
      el = st.jcells[toSq];
    }
    if (!el) return;
    el.classList.add('is-reco');
    if (el.querySelector('.vc-rank')) return;
    var badge = h('span', { class: 'vc-rank' + (el.classList.contains('vc-jcell') || el.classList.contains('vc-gcell') ? ' vc-rank--cell' : ''), text: String(rank) });
    el.appendChild(badge);
  }
  function topRecoText() {
    if (!st || !st.recos || !st.recos.length) return '추천한 자리로';
    var r = st.recos[0];
    return '추천 ' + (r.title || '') + (r.pros ? ' (' + r.pros + ')' : '') + '로';
  }

  /* ---------- 선택 처리 ---------- */
  function selKey(sel) {
    if (!sel) return '';
    if (sel.group != null) return sel.group + ':' + sel.idx;
    if (sel.from != null) return sel.from + '>' + sel.to;
    if (sel.r != null) return sel.r + ',' + sel.c;
    if (sel.choice != null) return 'c' + sel.choice;
    if (sel.sq != null) return 's' + sel.sq;
    return '';
  }
  function addFound(sel) {
    if (!sel) return;
    var el = null;
    if (sel.group != null && sel.idx != null) el = st.elCards[sel.group] && st.elCards[sel.group][sel.idx];
    else if (sel.from != null && sel.to != null && st.jcells) {
      var toSq = Array.isArray(sel.to) ? sel.to[0] * 9 + sel.to[1] : sel.to;
      el = st.jcells[toSq];
    }
    else if (sel.sq != null && st.jcells) el = st.jcells[sel.sq];
    else if (sel.r != null && sel.c != null) el = st.gcells[sel.r + ',' + sel.c];
    else if (sel.choice != null) el = ui.board.querySelector('.vc-choice[data-choice="' + sel.choice + '"]');
    if (!el) return;
    el.classList.remove('is-wrong');
    el.classList.add('is-found');
    if (!el.querySelector('.vc-foundmark')) {
      var mk = h('span', { class: 'vc-foundmark', text: '✓', 'aria-hidden': 'true' });
      el.appendChild(mk);
    }
  }
  function markWrong(sel) {
    if (!sel) return;
    var el = null;
    if (sel.group != null && sel.idx != null) el = st.elCards[sel.group] && st.elCards[sel.group][sel.idx];
    else if (sel.from != null && sel.to != null && st.jcells) {
      var toSq = Array.isArray(sel.to) ? sel.to[0] * 9 + sel.to[1] : sel.to;
      el = st.jcells[toSq];
    }
    else if (sel.sql != null) el = null;
    else if (sel.r != null && sel.c != null) el = st.gcells[sel.r + ',' + sel.c];
    else if (sel.choice != null) el = ui.board.querySelector('.vc-choice[data-choice="' + sel.choice + '"]');
    if (el) { el.classList.remove('is-found'); el.classList.add('is-wrong'); }
  }

  function onSelect(sel) {
    if (!st) return;
    var step = st.step;
    if (step.mode === 'explore' && typeof step.onTap === 'function') {
      try { step.onTap(sel, API); } catch (e) { try { console.error('[vc] onTap', e); } catch (e2) {} }
      return;
    }
    if (st.done) return;
    handleJudge(sel);
  }

  function handleJudge(sel) {
    var step = st.step;
    var res;
    try { res = step.judge ? step.judge(sel, API) : { ok: false, say: '이 단계는 정해진 버튼이 없어요.' }; }
    catch (e) { try { console.error('[vc] judge', e); } catch (e2) {} res = { ok: false, say: '잠시 문제가 생겼어요. 다시 한 번 눌러 주세요.' }; }
    if (!res || res.ignore) return;
    if (res.ok) { applyResult(res, sel); return; }
    var key = selKey(sel);
    st.wrong[key] = (st.wrong[key] || 0) + 1;
    markWrong(sel);
    if (st.wrong[key] === 1) {
      var why = res.say || '그곳은 지금 배우는 자리와 달라요.';
      feedback(why, 'warn');
      speakAndSub('그 자리는 이런 위험이 있어요. ' + why + ' 대신 ' + topRecoText() + ' 두면 이득이에요!');
      return;
    }
    /* 강제 차단 아님 — 사용자가 직접 두겠다고 한 경우: 결과를 그대로 보여 주고 계속 설명 */
    if (res.allowContinue === false) { feedback(res.say || '다시 한 번 생각해 보세요.', 'warn'); speakAndSub(res.say || '다시 한 번 생각해 보세요.'); return; }
    st.done = true;
    applyVisual(res, sel);
    var s2 = res.say2 || res.say || '그대로 두고 계속 설명해 드릴게요.';
    feedback(s2, 'warn'); speakAndSub(s2); setNext(true);
  }

  function applyResult(res, sel) {
    st.done = true;
    applyVisual(res, sel);
    if (res.highlight && res.highlight.length) for (var i = 0; i < res.highlight.length; i++) addFound(res.highlight[i]);
    if (res.say) { feedback(res.say, 'ok'); speakAndSub(res.say); }
    setNext(true);
  }

  function applyVisual(res, sel) {
    if (!res) return;
    if (sel) {
      if (sel.from != null && sel.to != null && res.nextBoard && JG()) {
        /* 장기: 엔진으로 합법 확인 후 실제로 옮긴다 */
        addFound({ from: sel.from, to: sel.to });
        st.jboard = res.nextBoard; redrawJanggi();
        if (st.jcells) { st.jcells[sel.from] && st.jcells[sel.from].classList.remove('is-sel', 'is-target'); }
        st.jsel = null;
      } else if (sel.r != null && res.nextBoard && GO()) {
        addFound(sel);
        st.gboard = res.nextBoard;
        redrawGoAnim(res, sel);
      } else addFound(sel);
    }
    if (res.highlight && res.highlight.length) for (var i = 0; i < res.highlight.length; i++) addFound(res.highlight[i]);
    if (res.extraFound && res.extraFound.length) for (var j = 0; j < res.extraFound.length; j++) addFound(res.extraFound[j]);
  }

  function redrawGoAnim(res, sel) {
    /* 느리고 뚜렷한 따내기 연출: 방금 놓은 돌은 금빛 테두리, 따인 돌은 0.6초에 걸쳐 사라진다 */
    var n = st.gsize;
    redrawGo();
    var cell = sel && st.gcells[sel.r + ',' + sel.c];
    if (cell) { var sp = cell.querySelector('.vc-stone'); if (sp) sp.classList.add('is-new'); }
    if (res.capture && res.capture.length) {
      var colorCls = 'vc-stone--' + (res.capColor === 1 ? 'b' : 'w');
      var ghosts = [];
      for (var i = 0; i < res.capture.length; i++) {
        var p = res.capture[i];
        var gc = st.gcells[p[0] + ',' + p[1]];
        if (!gc) continue;
        var g = h('span', { class: 'vc-stone ' + colorCls });
        gc.appendChild(g); ghosts.push(g);
      }
      requestAnimationFrame(function () {
        setTimeout(function () { for (var k = 0; k < ghosts.length; k++) ghosts[k].classList.add('is-captured'); }, 60);
      });
      later(function () { for (var k2 = 0; k2 < ghosts.length; k2++) if (ghosts[k2].parentNode) ghosts[k2].parentNode.removeChild(ghosts[k2]); }, 720);
    }
    later(function () { if (cell) { var s2 = cell.querySelector('.vc-stone'); if (s2) s2.classList.remove('is-new'); } }, 1400);
  }

  /* ---------- 버튼 동작 ---------- */
  function replay() {
    var text = (st && st.step && (ui.fb.textContent || ui.sub.textContent)) || ui.sub.textContent;
    if (!text) return;
    ttsStop(); ttsSpeak(text);
  }
  function playHint() {
    if (!st || !st.step) return;
    var text = st.step.hint || '추천한 자리를 다시 한 번 살펴보세요.';
    setSub(text); feedback(text, 'warn'); ttsSpeak(text);
  }
  function nextStep() {
    if (!st) return;
    if (ui.next.disabled) return;
    var ls = gameLessons(curGame), lesson = ls[curLesson];
    if (curStep + 1 < lesson.steps.length) { showStep(curStep + 1); return; }
    finishLesson();
  }

  function finishLesson() {
    var ls = gameLessons(curGame), lesson = ls[curLesson];
    clearTimers(); ttsStop();
    if (lesson) doneAdd(curGame, lesson.id);
    ui.board.innerHTML = ''; ui.reco.innerHTML = ''; ui.prompt.textContent = ''; ui.hint.hidden = true;
    ui.actions.hidden = true; feedback(''); setSub('');
    ui.stepno.textContent = '완료';
    var done = h('div', { class: 'vc-done' }, [
      h('div', { class: 'vc-done__big', text: '🎉', 'aria-hidden': 'true' }),
      h('div', { class: 'vc-done__t', text: '다 배웠어요!' }),
      h('div', { class: 'vc-done__s', text: '“' + (lesson ? lesson.title : '') + '” — 잘하셨어요. 이제 실제 게임에서 한 번 써 먹어 볼까요?' }),
      h('div', { class: 'vc-done__btns' }, [
        h('button', { class: 'vc-btn vc-btn--next', type: 'button', 'data-vc': 'done-again', text: '↻ 이 차례 다시 배우기' }),
        h('button', { class: 'vc-btn', type: 'button', 'data-vc': 'done-list', text: '← 다른 차례 보기' }),
        h('a', { class: 'vc-btn vc-btn--link', href: META[curGame].guide, target: '_blank', rel: 'noopener', 'data-vc': 'done-guide', text: '📖 공략집 보기' }),
        h('button', { class: 'vc-btn vc-btn--link', type: 'button', 'data-vc': 'done-play', text: '🎮 실제 게임에서 해 보기' })
      ])
    ]);
    ui.board.appendChild(done);
    var say = '잘하셨어요! ' + (lesson ? lesson.title : '') + ' 차례를 다 배웠어요. 이제 실제 게임에서 써 먹어 볼까요?';
    setSub(say); ttsSpeak(say);
    st = null;
  }

  /* ---------- 놀이터 훅: 스트립 + 듀얼 버튼 ---------- */
  function injectStrip() {
    if (!document.body || document.querySelector('[data-vc-strip]')) return;
    var anchor = document.querySelector('[data-ai-strip]');
    if (!anchor || !anchor.parentNode) return;
    var sec = h('section', { class: 'vcstrip', 'data-vc-strip': '1', 'aria-label': '🎓 음성 코치 배움터 — 자막과 기기 음성으로 배워요' });
    sec.appendChild(h('span', { class: 'vcstrip__label', text: '🎓 음성 코치 배움터 — 말로 듣고 따라 하며 배워요 (처음이면 여기서!)' }));
    var row = h('div', { class: 'vcstrip__row' });
    var items = [['hwatu', '🃏 고스톱 배움터'], ['janggi', '♟ 장기 배움터'], ['go', '⚫ 바둑 배움터']];
    for (var i = 0; i < items.length; i++) {
      (function (g, label) {
        var b = h('button', { class: 'vcstrip__btn', type: 'button', 'data-vc-open': g, text: label });
        b.addEventListener('click', function (ev) { ev.stopPropagation(); open(g, { from: 'hub_strip' }); });
        row.appendChild(b);
      })(items[i][0], items[i][1]);
    }
    sec.appendChild(row);
    anchor.parentNode.insertBefore(sec, anchor.nextSibling);
  }

  function pairGuideLinks() {
    if (!document.body) return;
    var links = document.body.querySelectorAll('a.gd-guidebook, a[data-guide-book], a.gd-learneasy[data-guide-live], a[data-learn-easy][data-guide-live]');
    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      if (a.closest && a.closest('.vc-dual')) continue;
      var gid = a.getAttribute('data-guide-book') || a.getAttribute('data-learn-easy') || '';
      if (!META[gid]) continue;
      var wrap = document.createElement('span');
      wrap.className = 'vc-dual';
      wrap.setAttribute('data-vc-dual', gid);
      if (a.parentNode) a.parentNode.insertBefore(wrap, a);
      wrap.appendChild(a);
      try { if (!/📖\s*공략집 보기/.test(a.textContent || '')) { a.setAttribute('title', a.textContent); a.textContent = META[gid].pairLabel; } } catch (e) {}
      var btn = h('button', { class: 'vc-pair-btn', type: 'button', 'data-vc-open': gid, text: '🎓 음성 배움터' });
      (function (game) { btn.addEventListener('click', function (ev) { ev.preventDefault(); ev.stopPropagation(); open(game, { from: 'guide_pair' }); }); })(gid);
      wrap.appendChild(btn);
    }
  }

  var moScheduled = false;
  function watch() {
    if (typeof MutationObserver === 'undefined' || !document.body) return;
    try {
      var mo = new MutationObserver(function () {
        if (moScheduled) return; moScheduled = true;
        setTimeout(function () { moScheduled = false; injectStrip(); pairGuideLinks(); }, 90);
      });
      mo.observe(document.body, { childList: true, subtree: true });
    } catch (e) {}
  }

  /* ---------- 공개 API ---------- */
  var VC = {
    open: open, close: close, speak: function (t) { speakAndSub(t); }, stop: ttsStop,
    defineLessons: defineLessons, enhance: function () { injectStrip(); pairGuideLinks(); },
    isOpen: function () { return !!(root && !root.hasAttribute('hidden')); },
    meta: META
  };
  KP.voiceCoach = VC;

  /* 테스트(Playwright)용 읽기 전용 도우미 — 사용자 화면에는 쓰이지 않는다 */
  VC._test = {
    current: function () {
      var ls = gameLessons(curGame), lesson = ls[curLesson];
      return { game: curGame, lesson: curLesson, step: curStep, isOpen: VC.isOpen(),
        lessonId: lesson ? lesson.id : null, title: lesson ? lesson.title : null,
        steps: lesson ? lesson.steps.length : 0,
        sol: (st && st.step) ? (st.step.sol || null) : null,
        mode: (st && st.step) ? (st.step.mode || '') : '', done: st ? !!st.done : false,
        recos: st ? (st.recos || []).length : 0, nextDisabled: ui.next ? ui.next.disabled : true,
        sub: ui.sub ? ui.sub.textContent : '', fb: ui.fb ? ui.fb.textContent : '' };
    },
    lessons: function () {
      var out = {}, L = ensureLessons(), ids = GAME_IDS;
      for (var i = 0; i < ids.length; i++) {
        var g = L[ids[i]];
        out[ids[i]] = (g && g.lessons) ? g.lessons.map(function (l) { return { id: l.id, title: l.title, steps: l.steps.length }; }) : [];
      }
      return out;
    }
  };

  /* ---------- 부팅 ---------- */
  function boot() {
    if (typeof document === 'undefined') return;
    try { injectStrip(); pairGuideLinks(); watch(); } catch (e) {}
    try {
      var q = new URLSearchParams(location.search);
      var v = String(q.get('vc') || '').toLowerCase();
      if (META[v]) {
        var from = q.get('vc_from') || 'url';
        setTimeout(function () { open(v, { from: from }); }, 240);
      }
    } catch (e2) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('pagehide', function () { ttsStop(); });
})();
