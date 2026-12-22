/* GAMEOK — 4개국 한 줄 리뷰·별점 위젯 (korenart.kr reviews.js · Worker D1 /api/reviews 와 같은 구조·같은 API) 2026-12-21
   · GET  {API}/reviews?slug=gameok-hub&limit=3&offset=0 → {ok, reviews:[], average_rating, review_count, has_more}
   · POST {API}/reviews  {slug, lang, rating, nickname, comment} → {ok, review, summary, message}
   · 슬러그: gameok-hub · gameok-omok · gameok-baduk · gameok-chess · gameok-checkers · gameok-wordle ·
             gameok-shogi · gameok-xiangqi · gameok-mahjong · gameok-crossword · gameok-sudoku · gameok-brain · gameok-quiz-{id} */
(function () {
  'use strict';
  var KP = window.KP;
  if (!KP) return;
  var API = (window.KORENART_REVIEWS_API_BASE || 'https://korenart-reviews-api.korenart2030.workers.dev/api').replace(/\/+$/, '');
  var LIMIT = 3;
  /* 앱 모드(?app=store) 현지화: 현재 언어(KP.lang)로 쓰인 리뷰만 보여 준다 (타국어 혼용 0%) */
  function appMode() { try { return !!(KP.appMode || window.GAMEOK_APP_MODE === true); } catch (e) { return false; } }
  function langMatch(r) {
    var l = String((r && r.lang) || '').toLowerCase();
    var k = String(KP.lang || 'ko').toLowerCase();
    if (!l) return false;
    return l === k || l.indexOf(k) === 0 || (k === 'zh' && l.indexOf('zh') === 0);
  }
  function localSummary(list) {
    if (!list.length) return { average_rating: 0, review_count: 0 };
    var s = 0; for (var i = 0; i < list.length; i++) s += Number(list[i].rating) || 0;
    return { average_rating: Math.round((s / list.length) * 10) / 10, review_count: list.length };
  }
  var cur = { slug: '', box: null, list: [], summary: { average_rating: 0, review_count: 0 }, offset: 0, hasMore: false, rating: 0, loading: false, submitting: false };
  /* 2026-12-22 — 리뷰란 제목 옆에 '출판과 개발에 반영' 안내 (7개국) */
  var RV_TITLE = {
    ko: '리뷰 (출판과 개발에 반영하겠습니다)',
    en: 'Reviews (Used to improve our books & games)',
    ja: 'レビュー（出版・開発の改善に反映します）',
    zh: '評論（將反映於出版與開發改進）',
    de: 'Bewertungen (Fließt in Bücher & Spiele ein)',
    fr: 'Avis (Pris en compte pour nos livres et jeux)',
    es: 'Reseñas (Lo aplicamos en libros y juegos)'
  };
  function rvTitle() { return RV_TITLE[String(KP.lang || 'ko').toLowerCase()] || KP.t('rvTitle'); }

  function safeHtml(s) { return String(s == null ? '' : s).replace(/</g, '&lt;'); }
  function starsText(n) { var t = ''; for (var i = 1; i <= 5; i++) t += i <= Math.round(n) ? '★' : '☆'; return t; }
  function hostFor(slug) {
    return slug === 'gameok-hub' ? document.getElementById('hub-reviews') : document.getElementById('gv-reviews');
  }
  function fmtDate(s) {
    try {
      var d = new Date(s); if (isNaN(d.getTime())) return '';
      var y = d.getFullYear(), m = ('0' + (d.getMonth() + 1)).slice(-2), dd = ('0' + d.getDate()).slice(-2);
      return y + '.' + m + '.' + dd;
    } catch (e) { return ''; }
  }

  function set(slug) {
    if (!slug) return;
    /* 앱 모드(?app=store): 리뷰(사용자 텍스트 공유) 위젯을 표시하지 않는다 — 전체이용가·현지어 혼용 0% */
    if (appMode()) {
      try {
        var h1 = document.getElementById('hub-reviews'), h2 = document.getElementById('gv-reviews');
        if (h1) KP.clear(h1); if (h2) KP.clear(h2);
      } catch (e) {}
      return;
    }
    if (cur.slug === slug && cur.box && cur.box.isConnected && cur.box.getAttribute('data-rv-slug') === slug) return;
    var host = hostFor(slug);
    if (!host) return;
    var other = slug === 'gameok-hub' ? document.getElementById('gv-reviews') : document.getElementById('hub-reviews');
    if (other && other !== host) KP.clear(other);
    cur = { slug: slug, box: null, list: [], summary: { average_rating: 0, review_count: 0 }, offset: 0, hasMore: false, rating: 0, loading: false, submitting: false };
    render(host, slug);
  }

  function render(host, slug) {
    KP.clear(host);
    var box = KP.h('section', { class: 'rvbox', 'data-rv-slug': slug, 'data-rv-state': 'loading', 'aria-label': rvTitle() });
    cur.box = box;
    var sum = KP.h('div', { class: 'rvbox__summary', 'data-rv-summary': '1' });
    box.appendChild(KP.h('div', { class: 'rvbox__head' }, [
      KP.h('b', { class: 'rvbox__title', text: rvTitle() }),
      KP.h('span', { class: 'rvbox__sub', text: KP.t('rvSub') })
    ]));
    box.appendChild(sum);

    var starRow = KP.h('div', { class: 'rvstars' });
    var starEls = [];
    for (var i = 1; i <= 5; i++) {
      (function (v) {
        var b = KP.h('button', { class: 'rvstar', type: 'button', 'data-rv-star': String(v), 'aria-label': KP.t('rvStar', { n: v }) }, '★');
        b.addEventListener('click', function () { cur.rating = v; paintStars(); });
        starEls.push(b); starRow.appendChild(b);
      })(i);
    }
    var ta = KP.h('textarea', { class: 'rvbox__text', rows: '2', maxlength: '300', placeholder: KP.t('rvPlaceholder'), 'aria-label': KP.t('rvPlaceholder') });
    var nick = KP.h('input', { class: 'rvbox__nick', type: 'text', maxlength: '24', placeholder: KP.t('rvNick'), 'aria-label': KP.t('rvNick') });
    var submit = KP.h('button', { class: 'btn btn--primary btn--sm rvbox__submit', type: 'submit' }, KP.t('rvSubmit'));
    var msg = KP.h('div', { class: 'rvbox__msg', 'aria-live': 'polite', 'data-rv-msg': '1' });
    var form = KP.h('form', { class: 'rvform' }, [starRow, ta, KP.h('div', { class: 'rvform__row' }, [nick, submit]), msg]);
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (cur.submitting) return;
      var comment = String(ta.value || '').trim(), nickname = String(nick.value || '').trim();
      msg.className = 'rvbox__msg';
      if (!cur.rating) { msg.textContent = KP.t('rvErrRating'); return; }
      if (comment.length < 2) { msg.textContent = KP.t('rvErrShort'); try { ta.focus(); } catch (e) {} return; }
      var ratingSent = cur.rating;
      cur.submitting = true; submit.disabled = true; submit.textContent = KP.t('rvSending');
      fetch(API + '/reviews', { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ slug: slug, lang: KP.lang, rating: cur.rating, nickname: nickname, comment: comment }) })
        .then(function (r) { return r.text(); })
        .then(function (t) {
          var j = null; try { j = JSON.parse(t); } catch (e) {}
          cur.submitting = false; submit.disabled = false; submit.textContent = KP.t('rvSubmit');
          if (j && j.ok === true) {
            box.setAttribute('data-rv-state', 'ready');
            msg.className = 'rvbox__msg rvbox__msg--ok';
            msg.textContent = j.message || KP.t('rvThanks');
            if (j.review) { if (!appMode() || langMatch(j.review)) cur.list.unshift(j.review); cur.offset = cur.list.length; paintList(); }
            if (appMode()) { cur.summary = localSummary(cur.list); }
            else if (j.summary) { cur.summary = { average_rating: Number(j.summary.average_rating) || 0, review_count: Number(j.summary.review_count) || 0 }; }
            paintSummary();
            ta.value = ''; nick.value = ''; cur.rating = 0; paintStars();
            if (KP.track) KP.track('review_submit', { slug: slug, rating: ratingSent });
          } else {
            var code = j && j.error ? j.error.code : '';
            msg.className = 'rvbox__msg rvbox__msg--err';
            msg.textContent = code === 'INVALID_RATING' ? KP.t('rvErrRating') : (code === 'INVALID_COMMENT' ? KP.t('rvErrShort') : KP.t('rvErr'));
          }
        })
        .catch(function () {
          cur.submitting = false; submit.disabled = false; submit.textContent = KP.t('rvSubmit');
          msg.className = 'rvbox__msg rvbox__msg--err';
          msg.textContent = KP.t('rvErrNet');
        });
    });
    box.appendChild(form);
    var empty = KP.h('div', { class: 'rvbox__empty', text: KP.t('rvEmpty') });
    var list = KP.h('ul', { class: 'rvlist' });
    var more = KP.h('button', { class: 'btn btn--ghost btn--sm rvbox__more', type: 'button', onclick: function () { load(false); } }, KP.t('rvMore'));
    box.appendChild(empty); box.appendChild(list); box.appendChild(more);
    host.appendChild(box);

    function paintStars() { for (var k = 0; k < 5; k++) starEls[k].classList.toggle('is-on', k < cur.rating); }
    function paintSummary() {
      var s = cur.summary, n = s.review_count || cur.list.length;
      KP.clear(sum);
      if (!n) { sum.hidden = true; return; }
      sum.hidden = false;
      sum.appendChild(KP.h('span', { class: 'rvbox__avg', text: '★ ' + (Number(s.average_rating) || 0).toFixed(1) }));
      sum.appendChild(KP.h('span', { class: 'rvbox__unit', text: KP.t('rvAvg') + ' · ' + KP.t('rvCount', { n: n }) }));
    }
    function itemEl(r) {
      var rt = Number(r.rating) || 0;
      var who = (r.nickname || '') ? String(r.nickname) : '';
      return KP.h('li', { class: 'rvitem' }, [
        KP.h('div', { class: 'rvitem__top' }, [
          KP.h('span', { class: 'rvitem__stars', 'aria-label': KP.t('rvStar', { n: rt }), text: starsText(rt) }),
          who ? KP.h('span', { class: 'rvitem__nick', text: who }) : null,
          KP.h('time', { class: 'rvitem__date', text: fmtDate(r.created_at) })
        ].filter(Boolean)),
        KP.h('p', { class: 'rvitem__text', html: safeHtml(r.comment) })
      ]);
    }
    function paintList() {
      KP.clear(list);
      if (!cur.list.length) { empty.hidden = false; return; }
      empty.hidden = true;
      for (var k = 0; k < cur.list.length; k++) list.appendChild(itemEl(cur.list[k]));
    }
    function offline() {
      box.setAttribute('data-rv-state', 'offline');
      empty.hidden = false; more.hidden = true;
    }
    function load(reset) {
      if (cur.loading) return;
      cur.loading = true;
      var url = API + '/reviews?slug=' + encodeURIComponent(slug) + '&limit=' + LIMIT + '&offset=' + (reset ? 0 : cur.offset);
      fetch(url, { method: 'GET', headers: { Accept: 'application/json' } })
        .then(function (r) { return r.text().then(function (t) { return { ok: r.ok, json: (function () { try { return JSON.parse(t); } catch (e) { return null; } })() }; }); })
        .then(function (res) {
          cur.loading = false;
          if (!res.ok || !res.json || res.json.ok !== true) { offline(); return; }
          box.setAttribute('data-rv-state', 'ready');
          var items = res.json.reviews || [];
          if (appMode()) items = items.filter(langMatch);
          cur.list = reset ? items.slice() : cur.list.concat(items);
          cur.offset = cur.list.length;
          if (appMode()) {
            cur.summary = localSummary(cur.list);
            cur.hasMore = false;
          } else {
            cur.summary = { average_rating: Number(res.json.average_rating) || 0, review_count: Number(res.json.review_count) || 0 };
            cur.hasMore = !!res.json.has_more;
          }
          paintSummary(); paintList();
          more.hidden = !cur.hasMore;
        })
        .catch(function () { cur.loading = false; offline(); });
    }
    paintStars(); paintSummary(); paintList();
    load(true);
  }

  KP.reviews = { set: set, get slug() { return cur.slug; } };
})();
