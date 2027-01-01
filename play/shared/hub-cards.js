/* ============================================================
   hub-cards.js — 게임 허브 상단 좌·우 2장 카드 전환 + 캐주얼·퍼즐 그리드
   (W17HUB2CARD · 2027-01-01)
   - 왼쪽 카드(전통 보드게임) = 기본 선택. 기존 허브(aistrip + 보드게임 그리드) 그대로.
   - 오른쪽 카드(인기 캐주얼·퍼즐) = 누르면 즉시 캐주얼 신작 그리드 표시 (스크롤 0번).
   - ?tab=casual 로 캐주얼 탭을 바로 열 수 있다.
   - 캐주얼 목록은 play/shared/casual-catalog.json 한 곳만 고치면 늘어난다.
   - 읽기 전용 UI: 기존 클릭 · 게임 · 광고 · kp-funnel 동작은 건드리지 않는다.
   ============================================================ */
(function () {
  'use strict';
  var W = window, D = document;
  var hub = D.getElementById('hub');
  if (!hub) return;

  var LANGS = ['ko', 'en', 'ja', 'zh', 'de', 'fr', 'es'];
  var cards = [].slice.call(hub.querySelectorAll('.hcc__card[data-hubtab-btn]'));
  if (!cards.length) return;
  var grid = D.getElementById('hub-casual-grid');
  var lang = (grid && grid.getAttribute('data-casual-lang')) || D.documentElement.lang || 'ko';
  lang = String(lang).toLowerCase().slice(0, 2);
  if (LANGS.indexOf(lang) < 0) lang = 'en';

  function normTab(t) { return t === 'casual' ? 'casual' : 'classic'; }

  function setTab(t, syncUrl) {
    t = normTab(t);
    hub.setAttribute('data-hubtab', t);
    for (var i = 0; i < cards.length; i++) {
      var on = cards[i].getAttribute('data-hubtab-btn') === t;
      cards[i].setAttribute('aria-selected', on ? 'true' : 'false');
      cards[i].classList.toggle('is-on', on);
    }
    if (syncUrl) {
      try {
        var u = new W.URL(W.location.href);
        if (t === 'casual') u.searchParams.set('tab', 'casual');
        else u.searchParams.delete('tab');
        W.history.replaceState(W.history.state, '', u.pathname + u.search + u.hash);
      } catch (e) {}
    }
  }

  /* 스크롤 0번으로 즉시 — html{scroll-behavior:smooth} 를 피해 instant 로 */
  function toTop() {
    try { W.scrollTo({ top: 0, left: 0, behavior: 'instant' }); }
    catch (e) { try { W.scrollTo(0, 0); } catch (e2) {} }
  }

  for (var c = 0; c < cards.length; c++) {
    cards[c].addEventListener('click', function () {
      var t = this.getAttribute('data-hubtab-btn');
      setTab(t, true);
      toTop();
    });
    cards[c].addEventListener('keydown', function (ev) {
      var k = ev && ev.key;
      if (k !== 'ArrowLeft' && k !== 'ArrowRight') return;
      var idx = cards.indexOf(this);
      var next = cards[(idx + (k === 'ArrowRight' ? 1 : cards.length - 1)) % cards.length];
      if (next) { next.focus(); var nt = next.getAttribute('data-hubtab-btn'); setTab(nt, true); toTop(); }
    });
  }

  /* ---------- 캐주얼·퍼즐 신작 그리드 (casual-catalog.json 1곳만 수정) ---------- */
  function pick(obj) {
    if (!obj) return '';
    if (typeof obj === 'string') return obj;
    return obj[lang] || obj.en || obj.ko || '';
  }
  function setCount(n) {
    var els = D.querySelectorAll('[data-hcas-count]');
    for (var i = 0; i < els.length; i++) els[i].textContent = String(n);
  }
  function setNames(list) {
    var el = hub.querySelector('[data-hcc-names="casual"]');
    if (!el) return;
    var names = [];
    for (var i = 0; i < list.length && i < 3; i++) {
      var nm = pick(list[i] && list[i].title) || (list[i] && list[i].id) || '';
      if (nm) names.push(nm);
    }
    if (!names.length) return;
    el.textContent = names.join(' · ') + (list.length > 3 ? ' +' + (list.length - 3) : '');
  }
  function render(list, ui) {
    if (!grid || !list || !list.length) return;
    while (grid.firstChild) grid.removeChild(grid.firstChild);
    var count = 0;
    for (var i = 0; i < list.length; i++) {
      var g = list[i];
      if (!g || !g.id || !g.href) continue;
      var a = D.createElement('a');
      a.className = 'hcas__card';
      a.setAttribute('href', String(g.href).replace('{lang}', lang));
      a.setAttribute('data-casual-id', g.id);

      var thumb = D.createElement('span');
      thumb.className = 'hcas__thumb';
      var img = D.createElement('img');
      img.setAttribute('src', String(g.cover || ''));
      img.setAttribute('alt', '');
      img.setAttribute('width', '1280');
      img.setAttribute('height', '720');
      img.setAttribute('loading', 'lazy');
      img.setAttribute('decoding', 'async');
      thumb.appendChild(img);
      a.appendChild(thumb);

      var body = D.createElement('span');
      body.className = 'hcas__body';
      /* 2027-01-01 배지 미세 수리: 신작 배지를 썸네일 위가 아니라 본문 첫 줄(제목 바로 위)에 둔다 → 썸네일 제목·로고와 0px 겹침 */
      var tag = pick(g.tag);
      if (tag) {
        var tg = D.createElement('span');
        tg.className = 'hcas__tag';
        tg.textContent = tag;
        body.appendChild(tg);
      }
      var nm = D.createElement('b');
      nm.className = 'hcas__name';
      nm.textContent = pick(g.title) || g.id;
      body.appendChild(nm);
      var ds = D.createElement('span');
      ds.className = 'hcas__desc';
      ds.textContent = pick(g.desc);
      body.appendChild(ds);
      var cta = D.createElement('span');
      cta.className = 'hcas__cta';
      cta.textContent = pick(ui && ui.play) || '→';
      body.appendChild(cta);

      a.appendChild(body);
      grid.appendChild(a);
      count++;
    }
    if (count) { setCount(count); setNames(list); }
  }

  if (grid && W.fetch) {
    try {
      W.fetch('../shared/casual-catalog.json?w17=20270101a', { cache: 'no-cache' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) { if (j && j.games && j.games.length) render(j.games, j.ui); })
        .catch(function () {});
    } catch (e) {}
  }

  /* ---------- 첫 상태: ?tab=casual 이면 캐주얼 탭으로 바로 열기 ---------- */
  var q = '';
  try { q = new W.URLSearchParams(W.location.search).get('tab') || ''; }
  catch (e) { var m = /[?&]tab=([a-z]+)/i.exec(W.location.search || ''); q = m ? m[1] : ''; }
  setTab(q.toLowerCase() === 'casual' ? 'casual' : 'classic', false);

  /* 테스트 · 확장용 (읽기 전용 핸들) */
  W.KP_HUB_TABS = {
    set: function (t) { setTab(t, false); },
    get: function () { return hub.getAttribute('data-hubtab'); }
  };
})();
