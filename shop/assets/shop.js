/* ============================================================
   KORENART SHOP — Phase 1 shared behaviour (7 languages)
   - Search bar: builds the country's #1 mega-mall search URL and
     opens it once via a persistent anchor (target=_blank rel="noopener noreferrer sponsored").
   - Personalization: reads anonymous on-device localStorage interests
     (member interest picks, saved games, last game, start screen, shop clicks)
     and re-orders category pills, category blocks and pick grids.
     Nothing is sent anywhere; no external PII.
   - Language-neutral: all visible copy comes from the per-page #shopConfig JSON.
   ============================================================ */
(function () {
  'use strict';

  function ready(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  }

  ready(function () {
    var cfgEl = document.getElementById('shopConfig');
    var cfg = {};
    if (cfgEl) {
      try { cfg = JSON.parse(cfgEl.textContent || '{}') || {}; } catch (e) { cfg = {}; }
    }
    var ui = cfg.ui || {};
    var labels = cfg.interestLabels || {};
    var defaultOrder = Array.isArray(cfg.defaultOrder) ? cfg.defaultOrder : [];
    var SHOP_CATS = ['fresh', 'daily', 'kitchen', 'tech', 'beauty', 'books', 'pets'];
    var SHOP_KEY = 'korenart_shop_interest_v1';

    /* ---- interest key -> shop categories ---- */
    var MAP = {
      money: ['books'],
      estate: ['kitchen', 'books'],
      exam: ['books'],
      lang: ['books'],
      biz: ['tech', 'books'],
      kit: ['tech'],
      ai: ['tech'],
      book: ['books'],
      comic: ['books'],
      health: ['beauty'],
      living: ['fresh', 'kitchen'],
      fairy: ['books'],
      hobby: ['books'],
      pet: ['pets']
    };

    function lsGet(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
    function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } }
    function jparse(s) { if (!s) return null; try { return JSON.parse(s); } catch (e) { return null; } }
    function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
    function isShopCat(c) { return SHOP_CATS.indexOf(c) >= 0; }

    /* ---------- 1. search bar ---------- */
    var form = document.getElementById('shSearch');
    var input = document.getElementById('shSearchInput');
    var out = document.getElementById('shSearchOut');
    if (form && input && out) {
      form.addEventListener('submit', function (ev) {
        try { ev.preventDefault(); } catch (e) { return; }
        var q = String(input.value || '').replace(/\s+/g, ' ').trim();
        if (!q) { try { input.focus(); } catch (e1) {} return; }
        var base = form.getAttribute('data-search-base') || '';
        var tag = form.getAttribute('data-tag') || '';
        out.href = base + encodeURIComponent(q) + (tag ? ('&' + tag) : '');
        try { out.click(); } catch (e2) {}
      });
    }

    /* ---------- 2. anonymous on-device interest signals ---------- */
    function addScore(scores, key, w) {
      var cats = MAP[key];
      if (!cats) return;
      for (var i = 0; i < cats.length; i++) {
        scores[cats[i]] = (scores[cats[i]] || 0) + w;
      }
    }

    function collect() {
      var scores = {};
      var details = {};
      var mine = null;

      /* a) member interest picks (server-stored list cached in localStorage) */
      var m = jparse(lsGet('korenart_member_v1'));
      if (m && typeof m === 'object') {
        var arr = (m.interests && Array.isArray(m.interests)) ? m.interests
          : ((m.member && Array.isArray(m.member.interests)) ? m.member.interests : []);
        for (var i = 0; i < arr.length; i++) {
          var k = String(arr[i] || '').toLowerCase();
          if (MAP[k]) { addScore(scores, k, 3); details[k] = 1; }
        }
        if (Array.isArray(m.unlocked) && m.unlocked.length) {
          addScore(scores, 'book', 2); details.book = 1;
        }
      }

      /* b) detailed interest picks kept per email on this device */
      var picks = jparse(lsGet('korenart_interests_picks_v1'));
      if (picks && typeof picks === 'object' && !Array.isArray(picks)) {
        for (var em in picks) {
          if (!has(picks, em)) continue;
          var list = picks[em];
          if (!Array.isArray(list)) continue;
          for (var j = 0; j < list.length; j++) {
            var k2 = String(list[j] || '').toLowerCase();
            if (MAP[k2]) { addScore(scores, k2, 3); details[k2] = 1; }
          }
        }
      }

      /* c) saved games (kn_fav_games_v1) and last played game */
      var fav = jparse(lsGet('kn_fav_games_v1'));
      if (Array.isArray(fav) && fav.length) {
        addScore(scores, 'hobby', Math.min(4, fav.length));
        details.hobby = 1;
      }
      var lg = jparse(lsGet('knplay_last_game_v1'));
      if (lg && typeof lg === 'object') {
        addScore(scores, 'hobby', 1);
        details.hobby = 1;
      }

      /* d) books unlocked with free passes on this device */
      if (lsGet('korenart_unlock_v1')) {
        addScore(scores, 'book', 2);
        details.book = 1;
      }

      /* e) app start screen preference (store / play / fortune / shop) */
      var start = lsGet('korenart_start_screen_v1');
      if (start === 'fortune' || start === 'play' || start === 'store') {
        addScore(scores, 'hobby', 1);
        details.hobby = 1;
      }

      /* f) previous anonymous clicks inside this shop tab only */
      mine = jparse(lsGet(SHOP_KEY));
      if (mine && typeof mine === 'object' && !Array.isArray(mine)) {
        var mineN = 0;
        for (var c in mine) {
          if (!has(mine, c) || !isShopCat(c)) continue;
          var v = Number(mine[c]) || 0;
          if (v > 0) {
            scores[c] = (scores[c] || 0) + Math.min(8, v * 2);
            mineN += 1;
          }
        }
        if (!mineN) mine = null;
      } else {
        mine = null;
      }

      var any = false;
      for (var sc in scores) {
        if (has(scores, sc) && scores[sc] > 0) { any = true; break; }
      }
      return { scores: scores, details: details, mine: mine, signal: any };
    }

    /* ---------- 3. re-order helpers ---------- */
    var pills = document.getElementById('shPills');
    var blocks = document.getElementById('shCatBlocks');
    var deals = document.getElementById('shDeals');
    var best = document.getElementById('shBest');
    var foryou = document.getElementById('shForyou');
    var fBadge = document.getElementById('shForyouBadge');
    var fNote = document.getElementById('shForyouNote');
    var fChips = document.getElementById('shForyouChips');
    var fClear = document.getElementById('shForyouClear');

    var initial = {
      deals: deals ? [].slice.call(deals.querySelectorAll('.sh-pick, .sh-pick__a')) : [],
      best: best ? [].slice.call(best.querySelectorAll('.sh-pick, .sh-pick__a')) : []
    };
    /* Normalise pick elements: always the .sh-pick wrapper that carries data-cat */
    function pickNodes(grid) {
      return grid ? [].slice.call(grid.querySelectorAll('.sh-pick[data-cat]')) : [];
    }
    initial.deals = pickNodes(deals);
    initial.best = pickNodes(best);

    function defIdx(cat) {
      var idx = defaultOrder.indexOf(cat);
      return idx < 0 ? 999 : idx;
    }

    function reorder(container, nodes, scores, useDefault) {
      if (!container || !nodes.length) return;
      var wrapped = nodes.map(function (n, i) { return { n: n, i: i }; });
      wrapped.sort(function (a, b) {
        var ca = a.n.getAttribute('data-cat') || '';
        var cb = b.n.getAttribute('data-cat') || '';
        var sa = scores[ca] || 0;
        var sb = scores[cb] || 0;
        if (sb !== sa) return sb - sa;
        if (useDefault) {
          var da = defIdx(ca), db = defIdx(cb);
          if (da !== db) return da - db;
        }
        return a.i - b.i;
      });
      var frag = document.createDocumentFragment();
      for (var i = 0; i < wrapped.length; i++) frag.appendChild(wrapped[i].n);
      container.appendChild(frag);
    }

    function detailWeight(res, key) {
      var cats = MAP[key] || [];
      var total = 0;
      for (var i = 0; i < cats.length; i++) total += (res.scores[cats[i]] || 0);
      return total;
    }

    function markTop(scores) {
      var topCat = '';
      var topScore = 0;
      for (var c in scores) {
        if (has(scores, c) && scores[c] > topScore) { topScore = scores[c]; topCat = c; }
      }
      var cards = document.querySelectorAll('#shDeals .sh-pick, #shBest .sh-pick, #shCatBlocks .sh-pick');
      for (var i = 0; i < cards.length; i++) {
        var card = cards[i];
        var on = !!(topCat && card.getAttribute('data-cat') === topCat);
        if (on) card.classList.add('is-top'); else card.classList.remove('is-top');
        var badge = card.querySelector('[data-sh-interest-badge]');
        if (badge) { if (on) badge.removeAttribute('hidden'); else badge.setAttribute('hidden', ''); }
      }
      var pillsEls = document.querySelectorAll('#shPills .sh-pill');
      for (var j = 0; j < pillsEls.length; j++) {
        var pOn = !!(topCat && pillsEls[j].getAttribute('data-cat') === topCat);
        if (pOn) pillsEls[j].classList.add('is-top'); else pillsEls[j].classList.remove('is-top');
      }
    }

    function apply() {
      var res = collect();
      var scores = res.scores;
      var any = res.signal;

      reorder(pills, pills ? [].slice.call(pills.querySelectorAll('.sh-pill')) : [], scores, true);
      reorder(blocks, blocks ? [].slice.call(blocks.querySelectorAll('.sh-catblock')) : [], scores, true);
      reorder(deals, pickNodes(deals), scores, false);
      reorder(best, pickNodes(best), scores, false);
      markTop(any ? scores : {});

      if (foryou) foryou.setAttribute('data-state', any ? 'personalized' : 'fresh');
      if (fBadge) fBadge.textContent = any ? (ui.matchedBadge || '') : (ui.freshBadge || '');
      if (fNote) fNote.textContent = any ? (ui.signalNote || '') : (ui.freshNote || '');

      if (fChips) {
        fChips.innerHTML = '';
        var keys = [];
        for (var k in res.details) {
          if (has(res.details, k) && labels[k]) keys.push(k);
        }
        keys.sort(function (a, b) { return detailWeight(res, b) - detailWeight(res, a); });
        keys = keys.slice(0, 4);
        if (any && keys.length) {
          for (var i = 0; i < keys.length; i++) {
            var sp = document.createElement('span');
            sp.className = 'sh-foryou__chip';
            sp.setAttribute('data-sh-interest', keys[i]);
            sp.textContent = (ui.interestPrefix || '') + ' ' + labels[keys[i]];
            fChips.appendChild(sp);
          }
          fChips.removeAttribute('hidden');
        } else {
          fChips.setAttribute('hidden', '');
        }
      }
      if (fClear) {
        if (res.mine) fClear.removeAttribute('hidden'); else fClear.setAttribute('hidden', '');
      }
      return res;
    }

    /* ---------- 4. anonymous click memory (local only) ---------- */
    var clickTimer = 0;
    document.addEventListener('click', function (ev) {
      var t = ev.target;
      if (!t || !t.closest) return;
      var a = t.closest('a[data-sh-cat]');
      if (!a) return;
      var cat = a.getAttribute('data-sh-cat');
      if (!isShopCat(cat)) return;
      var mine = jparse(lsGet(SHOP_KEY));
      if (!mine || typeof mine !== 'object' || Array.isArray(mine)) mine = {};
      mine[cat] = Math.min(20, (Number(mine[cat]) || 0) + 1);
      lsSet(SHOP_KEY, JSON.stringify(mine));
      if (clickTimer) clearTimeout(clickTimer);
      clickTimer = setTimeout(apply, 500);
    }, false);

    if (fClear) {
      fClear.addEventListener('click', function () {
        try { localStorage.removeItem(SHOP_KEY); } catch (e) {}
        apply();
        if (fNote && ui.clearDone) fNote.textContent = ui.clearDone;
      });
    }

    window.KorenartShop = { apply: apply, collect: collect, SHOP_KEY: SHOP_KEY };
    apply();
    try { document.documentElement.setAttribute('data-sh-ready', '1'); } catch (e) {}
  });
})();

/* 2026-12-24 v3 — 쇼핑 상단 4탭 글씨 자동 맞춤 (390px 1줄 보장) */
(function () {
  function fit() {
    try {
      var tabs = document.querySelectorAll('#shTabs .kptab');
      if (!tabs.length) return;
      var fs = 15;
      for (var g = 0; g < 24; g++) {
        var ok = true;
        for (var i = 0; i < tabs.length; i++) if (tabs[i].scrollWidth > tabs[i].clientWidth + 1) { ok = false; break; }
        if (ok) break;
        fs -= 0.5; if (fs < 8.5) break;
        for (var j = 0; j < tabs.length; j++) tabs[j].style.setProperty('font-size', fs + 'px', 'important');
      }
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fit);
  else fit();
  try { window.addEventListener('load', fit); window.addEventListener('resize', fit); } catch (e) {}
})();

/* 2026-12-24 v3 (#66736·#66745·#66765 · #67429/#67453) — 쇼핑 클릭 미션: 추천 상품 구경 → 열람권 +1장 (하루 최대 1장)
   · 탭하는 순간 지급하지 않는다: 새 창으로 실제 이동(페이지 숨김) 후 최소 5초 이상 머물렀다 돌아왔을 때만 지급
   · 새 창이 숨김을 일으키지 않는 환경은 최소 8초 체류 후 지급 (타이머 폴백) */
(function () {
  var K = 'knplay_shop_click_day_v1';
  var KPENDING = 'knplay_shop_click_pending_v1';
  var MIN_AWAY_MS = 5000, MIN_FALLBACK_MS = 8000;
  var sawHidden = false;
  function today() { try { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); } catch (e) { return ''; } }
  function usedToday() { try { return localStorage.getItem(K) === today(); } catch (e) { return true; } }
  function readPending() { try { var o = JSON.parse(localStorage.getItem(KPENDING) || 'null'); return (o && o.day === today()) ? o : null; } catch (e) { return null; } }
  function writePending() { try { localStorage.setItem(KPENDING, JSON.stringify({ day: today(), t: Date.now() })); } catch (e) {} }
  function clearPending() { try { localStorage.removeItem(KPENDING); } catch (e) {} }
  function markDone() {
    try {
      var el = document.getElementById('shMission'); if (!el) return;
      el.classList.add('is-done');
      var s = el.querySelector('.sh-mission__s');
      if (s && s.getAttribute('data-done')) s.textContent = s.getAttribute('data-done');
    } catch (e) {}
  }
  function tryGrant() {
    try {
      if (usedToday()) { clearPending(); markDone(); return; }
      var p = readPending(); if (!p) return;
      var away = Date.now() - p.t;
      if (sawHidden ? (away >= MIN_AWAY_MS) : (away >= MIN_FALLBACK_MS)) {
        try { localStorage.setItem(K, today()); } catch (e0) {}
        clearPending();
        if (window.KTlLoop && typeof window.KTlLoop.add === 'function') window.KTlLoop.add(1, 'shop_click');
        markDone();
      }
    } catch (e) {}
  }
  document.addEventListener('click', function (ev) {
    try {
      var t = ev.target; if (!t || !t.closest) return;
      var a = t.closest('a[target="_blank"]'); if (!a) return;
      var href = a.getAttribute('href') || '';
      if (!/coupang\.com|link\.coupang|amazon\.|amzn\.to|shopee\.tw/.test(href)) return;
      if (usedToday()) { markDone(); return; }
      if (!readPending()) writePending();     /* 지급은 하지 않고 '구경 시작'만 기록 */
    } catch (e) {}
  }, true);
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { if (readPending()) sawHidden = true; return; }
    tryGrant();
  });
  setInterval(function () { if (!document.hidden) tryGrant(); }, 1000);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { if (usedToday()) markDone(); });
  else if (usedToday()) markDone();
})();
