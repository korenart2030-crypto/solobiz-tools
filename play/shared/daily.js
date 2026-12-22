/* GAMEOK — 오늘의 1문제 데일리 챌린지 (클라이언트 로컬 날짜 YYYY-MM-DD 시드 · 4개국 현지 맞춤 · 연속 기록 · 원클릭 공유) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var D = KP.data.daily || { ui: {}, questions: [] };
  var UI = D.ui || {};
  var QS = D.questions || [];
  var KEY = 'knplay_daily_v1_' + KP.lang;

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function dateStr(d) { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parseDate(s) {
    var p = String(s || '').split('-');
    if (p.length !== 3) return new Date(NaN);
    return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
  }
  function prevDate(s) {
    var d = parseDate(s); if (isNaN(d.getTime())) return '';
    d.setDate(d.getDate() - 1); return dateStr(d);
  }
  function hash(s) {
    var h = 2166136261 >>> 0;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return h >>> 0;
  }
  /* 날짜 시드: 날짜 고유 번호(일수) × 7(문제 수와 서로소) + 월 솔트 → 64문제를 64일 주기로 골고루,
     연속 이틀은 절대 같은 문제가 나오지 않는다. (클라이언트 로컬 날짜 YYYY-MM-DD 기준) */
  function idxFor(date) {
    var n = QS.length; if (!n) return 0;
    var d = parseDate(date);
    var dayNum = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
    var salt = hash('gameok-daily-seed-v2') % n;   /* 고정 솔트 → 64일 주기, 연속 이틀 중복 없음 */
    return (((dayNum * 7 + salt) % n) + n) % n;
  }
  function qForDate(date) { return QS.length ? QS[idxFor(date)] : null; }

  function load() {
    try {
      var o = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (!o || typeof o !== 'object') o = {};
      if (!o.answered || typeof o.answered !== 'object') o.answered = {};
      o.streak = Math.max(0, Number(o.streak) || 0);
      o.best = Math.max(0, Number(o.best) || 0);
      return o;
    } catch (e) { return { last: '', streak: 0, best: 0, answered: {} }; }
  }
  function save(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  function effectiveStreak(o, today) {
    if (!o || !o.last) return 0;
    if (o.last === today || o.last === prevDate(today)) return o.streak || 0;
    return 0;
  }
  /* 순수 함수: date 에 정답/오답 기록 → 새 상태 */
  function applyAnswer(state, date, ok) {
    var o = JSON.parse(JSON.stringify(state || {}));
    if (!o.answered) o.answered = {};
    var today = date;
    if (o.answered[today]) return o;            /* 하루 1번만 */
    o.answered[today] = { ok: !!ok, at: Date.now() };
    var keys = Object.keys(o.answered).sort();
    if (keys.length > 40) keys.slice(0, keys.length - 40).forEach(function (k) { delete o.answered[k]; });
    if (o.last === prevDate(today)) o.streak = (o.streak || 0) + 1;
    else if (o.last !== today) o.streak = 1;
    o.last = today;
    var isNew = (o.streak || 0) > (o.best || 0);
    if (isNew) o.best = o.streak;
    o._newRecord = isNew;
    return o;
  }

  KP.logic = KP.logic || {};
  KP.logic.daily = {
    dateStr: dateStr, prevDate: prevDate, hash: hash, idxFor: idxFor, qForDate: qForDate,
    load: load, save: save, applyAnswer: applyAnswer, effectiveStreak: effectiveStreak,
    count: function () { return QS.length; }
  };

  function tpl(k, vars) {
    var s = UI[k] != null ? UI[k] : k;
    if (vars) for (var x in vars) s = s.split('{' + x + '}').join(vars[x]);
    return s;
  }

  function updateHub() {
    var card = document.getElementById('daily-card');
    if (!card) return;
    var today = dateStr();
    var st = load();
    var done = !!st.answered[today];
    var badge = document.getElementById('daily-card-badge');
    if (badge) {
      KP.clear(badge);
      badge.appendChild(KP.h('span', { class: 'dailycard__cta', text: done ? (UI.done || '✓') : (UI.hubCta || '→') }));
      badge.appendChild(KP.h('span', { class: 'dailycard__streak', text: tpl('streak', { n: effectiveStreak(st, today) }) }));
    }
    card.setAttribute('data-daily-done', done ? '1' : '0');
    var sub = card.querySelector('.dailycard__sub');
    if (sub) sub.textContent = UI.hubSub || '';
  }

  function renderAnswered(root, q, date, st, pick, justNow) {
    var o = QS[idxFor(date)]; var ok = !!(st.answered[date] && st.answered[date].ok);
    var chosen = (st.answered[date] && typeof st.answered[date].pick === 'number') ? st.answered[date].pick : ((typeof pick === 'number' && pick >= 0) ? pick : -1);
    var opts = root.querySelectorAll('.dailyopt');
    for (var i = 0; i < opts.length; i++) {
      opts[i].disabled = true;
      if (i === q.ans) opts[i].classList.add('is-right');
      else if (i === chosen) opts[i].classList.add('is-wrong');
      opts[i].setAttribute('aria-pressed', i === chosen ? 'true' : 'false');
    }
    var res = root.querySelector('.daily__slot');
    if (!res) return;
    KP.clear(res);
    var box = KP.h('div', { class: 'daily__res', 'data-daily-result': ok ? 'ok' : 'no', 'data-daily-correct': String(q.ans) }, [
      KP.h('b', { class: 'daily__verdict', text: ok ? (UI.correct || '🎉') : tpl('wrong', { opt: q.opts[q.ans] }) }),
      KP.h('div', { class: 'daily__explain' }, [KP.h('span', { class: 'daily__exlabel', text: (UI.explain || '') + ' · ' }), KP.h('span', { text: q.exp })]),
      KP.h('div', { class: 'daily__streakline', 'data-daily-saved': '1', text: justNow ? (st._newRecord ? tpl('newRecord', { n: st.best }) : tpl('streakSaved', { n: st.streak })) : tpl('streak', { n: effectiveStreak(st, date) }) })
    ]);
    res.appendChild(box);
    var shareHead = KP.h('div', { class: 'daily__sharehead', text: UI.shareTitle || 'Share' });
    var shareText = tpl('shareText', { date: date }) + ' ' + q.q + ' → ' + q.opts[q.ans];
    var link = location.origin + location.pathname.replace(/index\.html$/, '') + '?daily=' + date;
    var sb = KP.shareBar ? KP.shareBar({ link: link, text: shareText, ui: UI }) : null;
    if (sb) { res.appendChild(shareHead); res.appendChild(sb); }
    res.appendChild(KP.h('p', { class: 'daily__tomorrow', text: UI.tomorrow || '' }));
    var back = KP.h('button', { class: 'btn btn--ghost daily__back', type: 'button', 'data-daily-back': '1' }, UI.backHub || '←');
    back.addEventListener('click', function () { KP.showHub(); });
    res.appendChild(back);
  }

  function openDaily() {
    var today = dateStr();
    var q = qForDate(today);
    if (!q) return;
    var root = KP.enterView(KP.t('g_daily'), { id: 'daily', reviewSlug: 'gameok-daily' });
    var st = load();
    var done = !!st.answered[today];
    KP.track('daily_open', { date: today, already: done ? 1 : 0 });

    var box = KP.h('div', { class: 'daily', 'data-daily-view': '1', 'data-daily-date': today });
    var streakNow = effectiveStreak(st, today);
    var head = KP.h('div', { class: 'daily__head' }, [
      KP.h('div', { class: 'daily__eyebrow', text: (UI.eyebrow || '') + ' · ' + today }),
      KP.h('div', { class: 'daily__stats' }, [
        KP.h('span', { class: 'daily__chip daily__chip--streak', 'data-daily-streak': String(streakNow), text: tpl('streak', { n: streakNow }) }),
        KP.h('span', { class: 'daily__chip', 'data-daily-best': String(st.best || 0), text: tpl('best', { n: st.best || 0 }) })
      ])
    ]);
    box.appendChild(head);
    box.appendChild(KP.h('p', { class: 'daily__lead', text: streakNow > 0 ? tpl('streakNow', { n: streakNow }) : (UI.streakStart || '') }));
    box.appendChild(KP.h('div', { class: 'daily__label', text: UI.pick || '' }));
    box.appendChild(KP.h('h2', { class: 'daily__q', 'data-daily-q': '1', text: q.q }));
    var optsEl = KP.h('div', { class: 'daily__opts' });
    q.opts.forEach(function (opt, i) {
      var b = KP.h('button', { class: 'dailyopt', type: 'button', 'data-opt': String(i) }, [
        KP.h('span', { class: 'dailyopt__num', text: String(i + 1) }), KP.h('span', { class: 'dailyopt__txt', text: opt })
      ]);
      b.addEventListener('click', function () {
        if (done) return;
        var ok = i === q.ans;
        st = applyAnswer(st, today, ok);
        st.answered[today].pick = i;
        save(st);
        done = true;
        KP.track('daily_answer', { date: today, correct: ok ? 1 : 0, streak: st.streak });
        var streakEl = box.querySelector('[data-daily-streak]');
        if (streakEl) { streakEl.textContent = tpl('streak', { n: st.streak }); streakEl.setAttribute('data-daily-streak', String(st.streak)); }
        var bestEl = box.querySelector('[data-daily-best]');
        if (bestEl) { bestEl.textContent = tpl('best', { n: st.best | 0 }); bestEl.setAttribute('data-daily-best', String(st.best || 0)); }
        renderAnswered(box, q, today, st, i, true);
        updateHub();
      });
      optsEl.appendChild(b);
    });
    box.appendChild(optsEl);
    box.appendChild(KP.h('div', { class: 'daily__slot' }));
    root.appendChild(box);
    if (done) renderAnswered(box, q, today, st, -1, false);
  }

  KP.openDaily = openDaily;
  KP.daily = { updateHub: updateHub, open: openDaily };

  function bind() {
    document.querySelectorAll('[data-daily]').forEach(function (b) {
      b.addEventListener('click', function () { openDaily(); });
    });
    updateHub();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind);
  else bind();
})();
