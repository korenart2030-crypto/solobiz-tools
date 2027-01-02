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
    var SHOP_KEY = ('korenart_shop_interest_v1' + ((document.documentElement.lang || 'ko').slice(0,2).toLowerCase() === 'ko' ? '' : '_' + (document.documentElement.lang || 'ko').slice(0,2).toLowerCase()));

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
        /* WAVE15.5 (#75965) — 공식 link.coupang.com 숏링크 base 에는 쿼리를 붙이지 않는다(깨진 URL 방지) */
        var base = form.getAttribute('data-search-base') || '';
        if (/^https:\/\/link\.coupang\.com\//.test(base)) { out.href = base; try { out.click(); } catch (eGB) {} return; }
        var q = String(input.value || '').replace(/\s+/g, ' ').trim();
        if (!q) { try { input.focus(); } catch (e1) {} return; }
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
      var picks = jparse(lsGet(('korenart_interests_picks_v1' + ((document.documentElement.lang || 'ko').slice(0,2).toLowerCase() === 'ko' ? '' : '_' + (document.documentElement.lang || 'ko').slice(0,2).toLowerCase()))));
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
      var fav = jparse(lsGet(('kn_fav_games_v1' + ((document.documentElement.lang || 'ko').slice(0,2).toLowerCase() === 'ko' ? '' : '_' + (document.documentElement.lang || 'ko').slice(0,2).toLowerCase()))));
      if (Array.isArray(fav) && fav.length) {
        addScore(scores, 'hobby', Math.min(4, fav.length));
        details.hobby = 1;
      }
      var lg = jparse(lsGet(('knplay_last_game_v1' + ((document.documentElement.lang || 'ko').slice(0,2).toLowerCase() === 'ko' ? '' : '_' + (document.documentElement.lang || 'ko').slice(0,2).toLowerCase()))));
      if (lg && typeof lg === 'object') {
        addScore(scores, 'hobby', 1);
        details.hobby = 1;
      }

      /* d) books unlocked with free passes on this device */
      if (lsGet('korenart_buycode_v2')) {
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

      if (blocks) {
        var __w156cards = [].slice.call(blocks.querySelectorAll('[data-w156-card]'));
        for (var __ci = 0; __ci < __w156cards.length; __ci++) {
          var __wcard = __w156cards[__ci];
          var __wg = (__wcard.getAttribute('data-w156-gap') || '').split('-')[0];
          var __wcat = blocks.querySelector('.sh-catblock[data-cat="' + __wg + '"]');
          if (__wcat) blocks.insertBefore(__wcard, __wcat.nextSibling);
        }
      }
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

(function(){
 var copy={"ko": ["오늘의 무료 혜택", "오늘의 무료 혜택 받기", "무료 로그인하고 오늘 혜택 받기", "오늘의 혜택을 받았어요", "내일 다시 받으실 수 있어요", "쇼핑몰 구매·방문과 관계없이 매일 무료 혜택을 드려요.", "잠시 후 다시 시도해 주세요."], "en": ["Today’s free perk", "Claim today’s perk", "Sign in for free to claim today’s perk", "You’ve received today’s perk", "Come back tomorrow", "Get one free perk a day. No store visit or purchase required.", "Please try again later."], "ja": ["今日の無料特典", "今日の特典を受け取る", "無料ログインして今日の特典を受け取る", "今日の特典を受け取りました", "また明日受け取れます", "お店へのアクセスや購入に関係なく、毎日無料特典を受け取れます。", "しばらくしてからお試しください。"], "zh": ["今日免費福利", "領取今天的福利", "免費登入領取今天的福利", "已領取今天的福利", "明天可再領取", "每天可領一份免費福利，無須前往商店或購物。", "請稍後再試。"], "de": ["Ihr kostenloses Tagesextra", "Heute das Extra abholen", "Kostenlos anmelden und Extra abholen", "Sie haben Ihr Tagesextra erhalten", "Morgen gibt es das nächste", "Täglich ein kostenloses Extra, auch ohne Shopbesuch oder Kauf.", "Bitte versuchen Sie es später erneut."], "fr": ["Votre avantage gratuit du jour", "Obtenir l’avantage du jour", "Se connecter gratuitement pour obtenir l’avantage", "Vous avez reçu l’avantage du jour", "Revenez demain", "Un avantage gratuit par jour, sans achat ni visite de boutique.", "Veuillez réessayer plus tard."], "es": ["Tu beneficio gratuito de hoy", "Recibir el beneficio de hoy", "Inicia sesión gratis para recibir el beneficio", "Ya tienes el beneficio de hoy", "Vuelve mañana", "Un beneficio gratis al día, sin comprar ni visitar ninguna tienda.", "Vuelve a intentarlo más tarde."]};;
 var root=document.getElementById('shMission');if(!root)return;
 var t=copy[document.documentElement.lang.slice(0,2)]||copy.en, busy=false,button=root.querySelector('button'),title=root.querySelector('strong'),note=root.querySelector('span');
 function draw(){
   var api=window.KTlLoop, active=api&&api.shopSession(), done=active&&Number(api.shopUsed())===1;
   title.textContent=done?'✅ '+t[3]+' (1/1 · '+t[4]+')':'🎁 '+t[0]+' (0/1)';
   button.hidden=!!done;button.style.display=done?'none':'inline-block';button.disabled=busy;
   button.textContent=active?t[1]:t[2];
 }
 button.onclick=async function(){
   if(busy)return;note.textContent='';
   var api=window.KTlLoop;if(!api){note.textContent=t[6];return;}
   if(!api.shopSession()){api.login();return;}
   busy=true;draw();
   try{var r=await api.shopVisit('daily');if(!r||!r.ok)note.textContent=t[6];}
   catch(_){note.textContent=t[6];}finally{busy=false;draw();}
 };
 ['pageshow','focus','storage','korenart:member','korenart:balance','DOMContentLoaded'].forEach(function(k){window.addEventListener(k,draw);});
 document.addEventListener('kp:tickets-changed',draw);document.addEventListener('visibilitychange',draw);draw();
})();

/* ==== unified-4tab-vault-patch-2026-12-24 : 쇼핑 '내가 자주 찾는 것' + ☆/⭐ 찜 우선 정렬 ====
   · #67709 — 「익명 관심사 / 도서·웹툰·게임·운세 방문 기록」 배너(#shForyou) 제거.
     Store(.ms)·GAMEOK/Fortune(.rfs) 과 100% 동일한 컴팩트 박스(흰 바탕 + 왼쪽 5px #10368B + 얇은 테두리 + 1줄 칩 4칸, 최대 높이 동일).
     들어가는 것은 **쇼핑 상품만**: ① ⭐ 찜한 상품(방문 횟수 많은 순 → 최근 순) → ② 일반 자주 방문 상품(방문 횟수 많은 순 → 최근 순).
   · 상품 카드(article.sh-pick)마다 ☆/⭐ 찜 토글 버튼 1개 (카드 우상단 고정 — 레이아웃 점프 0)
   · 저장: localStorage kn_shop_favs_v1_<lang> · kn_shop_visits_v1_<lang> (완전 익명·이 기기에만)
   · 비어 있을 때도 박스 유지 + 1줄 현지어 안내 (#67141 · #66878 · Rule #34) */
(function () {
  'use strict';
  if (window.__KN_SHOP_FAVS__) return;
  window.__KN_SHOP_FAVS__ = true;

  var L = {
    ko: { title: '☆ 내가 자주 찾는 것', empty: '아직 담은 상품이 없어요', fav: '찜하기', faved: '찜함' },
    en: { title: '☆ My Frequent Picks', empty: 'No products saved yet', fav: 'Add to favorites', faved: 'Favorited' },
    ja: { title: '☆ よく見るもの', empty: 'まだ保存した商品はありません', fav: 'お気に入りに追加', faved: 'お気に入り済み' },
    zh: { title: '☆ 我常看的', empty: '還沒有收藏的商品', fav: '加入最愛', faved: '已加入最愛' },
    de: { title: '☆ Häufig besucht', empty: 'Noch keine Produkte gespeichert', fav: 'Zu Favoriten', faved: 'Favorisiert' },
    fr: { title: '☆ Mes visites fréquentes', empty: 'Aucun produit enregistré', fav: 'Ajouter aux favoris', faved: 'En favori' },
    es: { title: '☆ Mis visitas frecuentes', empty: 'Aún no hay productos guardados', fav: 'Añadir a favoritos', faved: 'En favoritos' }
  };
  var MAX_SHOW = 4;   /* 1줄 4칸 — Store·GAMEOK·Fortune '내가 자주 찾는 것' 과 동일 */
  var lang = 'en';
  var FAV_KEY = '', VIS_KEY = '';

  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function clean(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function readFavs() {
    try {
      var o = JSON.parse(localStorage.getItem(FAV_KEY) || 'null');
      if (Array.isArray(o)) return o.map(String);
      if (o && Array.isArray(o.ids)) return o.ids.map(String);
    } catch (e) {}
    return [];
  }
  function writeFavs(ids) { try { localStorage.setItem(FAV_KEY, JSON.stringify(ids || [])); } catch (e) {} }
  function readVisits() {
    try {
      var o = JSON.parse(localStorage.getItem(VIS_KEY) || 'null');
      if (o && o.items && typeof o.items === 'object' && !Array.isArray(o.items)) return o.items;
      if (o && typeof o === 'object' && !Array.isArray(o)) return o;
    } catch (e) {}
    return {};
  }
  function writeVisits(items) { try { localStorage.setItem(VIS_KEY, JSON.stringify({ v: 1, items: items || {} })); } catch (e) {} }

  function cardInfo(card) {
    try {
      if (!card) return null;
      var a = card.querySelector('a.sh-pick__a') || card.querySelector('a[href]');
      if (!a) return null;
      var href = a.getAttribute('href') || '';
      if (!/^https?:/.test(href)) return null;
      var titleEl = card.querySelector('.sh-pick__title');
      var title = '';
      if (titleEl) {
        var c = titleEl.cloneNode(true);
        var forEl = c.querySelector('.sh-pick__for');
        if (forEl && forEl.parentNode) forEl.parentNode.removeChild(forEl);
        title = clean(c.textContent);
      }
      if (!title) title = clean(a.textContent).slice(0, 60);
      if (!title) return null;
      var cat = card.getAttribute('data-cat') || a.getAttribute('data-sh-cat') || 'x';
      var img = card.querySelector('img.sh-pick__img, img');
      var icoEl = card.querySelector('.sh-pick__ico');
      return {
        id: cat + '|' + title,
        title: title, href: href, cat: cat,
        img: img ? (img.getAttribute('src') || '') : '',
        ico: icoEl ? clean(icoEl.textContent).slice(0, 4) || '🛍️' : '🛍️'
      };
    } catch (e) { return null; }
  }

  function paintStar(btn, on) {
    var T = L[lang] || L.en;
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.setAttribute('aria-label', on ? T.faved : T.fav);
    btn.setAttribute('title', on ? T.faved : T.fav);
    btn.textContent = on ? '⭐' : '☆';
  }

  function toggleFav(id) {
    var favs = readFavs();
    var i = favs.indexOf(id);
    var on;
    if (i >= 0) { favs.splice(i, 1); on = false; } else { favs.push(id); on = true; try{window.korenPet&&window.korenPet.react('shop_wish');}catch(e){} /*W9PET:shop_wish*/ }
    writeFavs(favs);
    var btns = document.querySelectorAll('button[data-sh-fav]');
    for (var k = 0; k < btns.length; k++) if (btns[k].getAttribute('data-sh-fav') === id) paintStar(btns[k], on);
    renderBox();
  }

  function recordVisit(info) {
    try {
      if (!info) return;
      var visits = readVisits();
      var cur = visits[info.id] || { c: 0, t: 0 };
      cur.c = Math.min(9999, (Number(cur.c) || 0) + 1);
      cur.t = Date.now();
      cur.title = info.title; cur.href = info.href; cur.cat = info.cat;
      if (info.img) cur.img = info.img;
      if (info.ico) cur.ico = info.ico;
      visits[info.id] = cur;
      var ks = Object.keys(visits);
      if (ks.length > 80) {
        ks.sort(function (a, b) { return (visits[b].c || 0) - (visits[a].c || 0); });
        var keep = {};
        for (var i = 0; i < 80; i++) keep[ks[i]] = visits[ks[i]];
        visits = keep;
      }
      writeVisits(visits);
      renderBox();
    } catch (e) {}
  }

  function dropInterestBanner() {
    /* #67709 — 「익명 관심사 / 도서·웹툰·게임·운세 방문 기록」 배너(#shForyou)는 쇼핑 '내가 자주 찾는 것' 에 넣지 않는다 */
    try {
      var fy = document.getElementById('shForyou');
      if (fy && fy.parentNode) fy.parentNode.removeChild(fy);
    } catch (e) {}
  }

  function ensureBox() {
    var old = document.getElementById('shFavs');
    if (old) return old;
    var pills0 = document.getElementById('shPills');
    var wrap = pills0 ? pills0.parentNode : (document.querySelector('#shMain .sh-wrap') || document.querySelector('.sh-wrap'));
    if (!wrap) return null;
    var sec = document.createElement('section');
    sec.id = 'shFavs';
    sec.className = 'sh-favs';
    sec.setAttribute('data-sh-favs', '1');
    sec.setAttribute('aria-labelledby', 'shFavsH');
    sec.innerHTML = '<div class="sh-favs__box">' +
      '<div class="sh-favs__head"><b id="shFavsH" class="sh-favs__title"></b></div>' +
      '<p class="sh-favs__empty" id="shFavsEmpty" hidden></p>' +
      '<div class="sh-favs__row" id="shFavsRow" hidden></div>' +
      '</div>';
    var pills = document.getElementById('shPills');
    var navt = document.getElementById('shTabs');
    if (navt && navt.parentNode) navt.parentNode.insertBefore(sec, navt.nextSibling);
    else if (pills && pills.parentNode === wrap) wrap.insertBefore(sec, pills);
    else wrap.insertBefore(sec, wrap.firstChild);
    return sec;
  }

  function renderBox() {
    var sec = ensureBox(); if (!sec) return;
    var T = L[lang] || L.en;
    var hEl = sec.querySelector('.sh-favs__title'); if (hEl) hEl.textContent = T.title;
    var visits = readVisits(), favs = readFavs();
    var items = [];
    for (var id in visits) {
      if (!Object.prototype.hasOwnProperty.call(visits, id)) continue;
      var v = visits[id]; if (!v || !v.href || !v.title) continue;
      items.push({ id: id, c: Number(v.c) || 0, t: Number(v.t) || 0, title: v.title, href: v.href, img: v.img || '', ico: v.ico || '🛍️', fav: favs.indexOf(id) >= 0 });
    }
    /* ① ⭐ 찜한 상품 (방문 횟수 많은 순 → 최근 순) → ② 일반 상품 (방문 횟수 많은 순 → 최근 순) */
    items.sort(function (a, b) {
      if (a.fav !== b.fav) return a.fav ? -1 : 1;
      return (b.c - a.c) || (b.t - a.t);
    });
    items = items.slice(0, MAX_SHOW);
    var row = sec.querySelector('#shFavsRow'), empty = sec.querySelector('#shFavsEmpty');
    if (!items.length) {
      row.innerHTML = ''; row.hidden = true; empty.hidden = false; empty.textContent = T.empty;
      return;
    }
    empty.hidden = true; row.hidden = false;
    var h = '';
    items.forEach(function (it) {
      var badge = it.fav ? '<span class="sh-favs__ico" aria-hidden="true">⭐</span>' : (it.img
        ? '<span class="sh-favs__thumb"><img src="' + esc(it.img) + '" alt="" loading="lazy" decoding="async"></span>'
        : '<span class="sh-favs__ico" aria-hidden="true">' + esc(it.ico) + '</span>');
      h += '<a class="sh-favs__chip' + (it.fav ? ' is-fav' : '') + '" href="' + esc(it.href) + '" target="_blank" rel="noopener noreferrer sponsored" data-fav-link="' + esc(it.id) + '" title="' + esc(it.title) + '">' +
        badge + '<span class="sh-favs__t">' + esc(it.title) + '</span></a>';
    });
    row.innerHTML = h;
  }

  function addCardStars() {
    var T = L[lang] || L.en;
    var favs = readFavs();
    var cards = document.querySelectorAll('article.sh-pick');
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      var ex = card.querySelector('button.sh-fav');
      if (ex && ex.parentNode === card) continue;
      var info = cardInfo(card); if (!info) continue;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sh-fav';
      btn.setAttribute('data-sh-fav', info.id);
      paintStar(btn, favs.indexOf(info.id) >= 0);
      card.insertBefore(btn, card.firstChild);
    }
  }

  function boot() {
    var cfgEl = document.getElementById('shopConfig');
    var cfg = {};
    if (cfgEl) { try { cfg = JSON.parse(cfgEl.textContent || '{}') || {}; } catch (e) { cfg = {}; } }
    lang = String(cfg.lang || (document.body && document.body.getAttribute('data-sh-lang')) || document.documentElement.lang || 'en').toLowerCase().slice(0, 2);
    if (!L[lang]) lang = 'en';
    FAV_KEY = 'kn_shop_favs_v1_' + lang;
    VIS_KEY = 'kn_shop_visits_v1_' + lang;
    dropInterestBanner();
    addCardStars();
    renderBox();
    try { setTimeout(dropInterestBanner, 300); setTimeout(function () { addCardStars(); renderBox(); }, 600); setTimeout(function () { addCardStars(); renderBox(); }, 1600); } catch (e) {}
    document.addEventListener('click', function (ev) {
      try {
        var t = ev.target; if (!t || !t.closest) return;
        var fb = t.closest('button[data-sh-fav]');
        if (fb) {
          try { ev.preventDefault(); ev.stopPropagation(); } catch (e0) {}
          toggleFav(fb.getAttribute('data-sh-fav'));
          return;
        }
        var link = t.closest('a.sh-pick__a, a.sh-favs__chip');
        if (link) {
          var card = link.closest('article.sh-pick');
          var info = card ? cardInfo(card) : null;
          if (!info) {
            var fid = link.getAttribute('data-fav-link') || '';
            var visits = readVisits();
            var v = visits[fid];
            if (fid && v) info = { id: fid, title: v.title, href: v.href, cat: v.cat || 'x', img: v.img || '', ico: v.ico || '🛍️' };
          }
          if (info) recordVisit(info);
        }
      } catch (e) {}
    }, true);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.KNShopFavs = { render: renderBox, toggle: toggleFav };
})();
/* ==== end unified-4tab-vault-patch : shop ==== */
