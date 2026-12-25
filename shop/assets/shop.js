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

(function () {
  'use strict';
  var key = 'shop.visit.pending', current, popup, watcher, retry;
  var original, lastSession, initialized = false;
  function session() {
    try { return window.KTlLoop.shopSession() || ''; } catch (_) { return ''; }
  }
  function used() {
    try { return Number(window.KTlLoop.shopUsed()) === 1; } catch (_) { return false; }
  }
  function show(state) {
    var el = document.getElementById('shMission');
    var line = el && el.querySelector('.sh-mission__s');
    if (!line) return;
    if (original == null) original = line.textContent;
    var value = line.getAttribute('data-' + state) || original;
    if (line.textContent !== value) line.textContent = value;
    el.classList.toggle('is-done', state === 'done');
  }
  function save() {
    try {
      if (current && current.attempt) sessionStorage.setItem(key, JSON.stringify(current));
      else sessionStorage.removeItem(key);
    } catch (_) {}
  }
  function finish(state) {
    clearTimeout(retry); clearInterval(watcher);
    current = popup = null;
    save(); show(state);
  }
  function valid(v) {
    if (!v || v !== current) return false;
    if (v.session !== session() || Date.now() - v.opened > 1800000) {
      finish('idle'); return false;
    }
    return true;
  }
  function request(v, phase) {
    if (!valid(v)) return;
    var call;
    try { call = window.KTlLoop.shopVisit(phase, v.attempt); }
    catch (_) { finish('error'); return; }
    Promise.resolve(call).then(function (r) {
      if (!valid(v)) return;
      if (r && r.ok && (r.already === true || (phase === 'claim' && r.granted === 1))) {
        finish('done'); return;
      }
      if (r && r.ok && phase === 'start' && typeof r.attempt === 'string' && r.attempt) {
        v.attempt = r.attempt; save();
        if (v.back) request(v, 'claim');
        return;
      }
      if (phase === 'claim' && r && r.error === 'TOO_EARLY' && v.retries < 2) {
        v.retries++; save();
        retry = setTimeout(function () { request(v, phase); }, Math.max(100, Number(r.retry_after_ms) || 300));
        return;
      }
      finish(r && r.error === 'LOGIN_REQUIRED' ? 'login' : 'error');
    }, function () { if (valid(v)) finish('error'); });
  }
  function leave() {
    if (!current || current.left || current.back) return;
    current.left = Date.now(); save();
  }
  function returned() {
    var v = current;
    if (!v || v.back || !v.left || document.hidden || !valid(v)) return;
    if (Date.now() - v.left < 3000) { finish('idle'); return; }
    v.back = Date.now(); clearInterval(watcher); popup = null; save();
    if (v.attempt) request(v, 'claim');
  }
  function watch() {
    clearInterval(watcher);
    watcher = setInterval(function () {
      var v = current;
      if (!valid(v) || v.back) return;
      if (!v.left && Date.now() - v.opened > 8000) { finish('idle'); return; }
      if (popup && popup.closed && !document.hidden && document.hasFocus()) {
        if (v.left) returned(); else finish('idle');
      }
    }, 300);
  }
  function refresh() {
    var id = session();
    if (current && current.session !== id) finish('idle');
    if (id && used()) finish('done');
    else if (lastSession !== id || document.querySelector('#shMission.is-done')) show('idle');
    lastSession = id;
  }
  function init() {
    if (initialized) return;
    initialized = true;
    guideChoices();
    var saved;
    try { saved = JSON.parse(sessionStorage.getItem(key)); } catch (_) {}
    refresh();
    if (current || !saved || !saved.attempt || !saved.left || !saved.session ||
        saved.session !== session() || used() || Date.now() - saved.opened > 1800000) { save(); return; }
    current = saved;
    if (saved.back) request(saved, 'claim');
    else if (!document.hidden && document.hasFocus()) returned();
    else watch();
  }
  // The reading pass belongs to this local guide. Outbound links never trigger the reward.
  var copy = {"ko":{"title":"구매 전 확인할 점","select":"카테고리나 상품 선택","preview":"미리보기","close":"닫고 돌아가기","check":"비교할 때","line":"이메일로 로그인하고 아래에서 상품이나 분류를 골라 이 사이트 미리보기를 3초 이상 본 뒤 돌아오세요. 외부몰 방문이나 구매 없이 열람권 1장을 드려요.","login":"먼저 이메일로 로그인해 주세요. 외부몰을 방문하거나 구매할 필요는 없어요.","tips":{"beauty":"용량이 다르면 10mL당 가격을 비교해 보세요. 전성분과 개봉 후 사용 기간도 확인하세요.","books":"제목이 같아도 개정판과 구판은 내용이 다를 수 있어요. ISBN과 발행일을 대조하고 부록이 포함되는지 확인하세요.","daily":"묶음 수보다 한 팩에 몇 개가 들었는지 먼저 확인하세요. 총수량으로 가격을 나누면 개당 비용을 비교하기 쉬워요.","fresh":"포장 무게를 뺀 내용량을 기준으로 100g당 가격을 비교하세요. 냉장·냉동 여부와 받는 날까지의 보관 조건도 확인하세요.","kitchen":"놓을 공간의 가로·세로·높이를 먼저 재세요. 손잡이를 포함한 크기와 뚜껑을 열 때 필요한 공간도 살펴보세요.","pets":"반려동물의 몸무게와 가슴둘레를 재고 제품별 사이즈표를 확인하세요. 같은 M 사이즈라도 브랜드마다 기준이 달라요.","tech":"기기의 정확한 모델명과 연결 단자 규격을 확인하세요. 단자 모양이 같아도 충전 전력이나 전송 속도는 다를 수 있어요.","all":"옵션별 규격과 기본 구성품을 나란히 비교하세요. 배송비를 더한 총액과 반품 비용도 확인하세요."}},"en":{"title":"What to check before buying","select":"Choose a category or product","preview":"Preview","close":"Close and return","check":"How to compare","line":"Sign in with your email and choose a product or category below. View the preview on this site for at least 3 seconds, then return to get 1 reading pass. No store visit or purchase is needed.","login":"Sign in with your email first. You don’t need to visit another store or buy anything.","tips":{"beauty":"Compare prices per fluid ounce or per 10 mL using the same unit for both products. Check the ingredient list and how long the product lasts after opening.","books":"Match the ISBN and edition to the book you need. Check whether the price includes any workbooks or online access codes.","daily":"Multiply the packs in a bundle by the items in each pack. Divide the price by that total to compare costs per item.","fresh":"Compare prices by net weight using the same unit, such as a pound. Check whether the food arrives chilled or frozen and how it should be stored.","kitchen":"Measure the available width, depth and height. Allow extra room for handles and for the lid or door to open fully.","pets":"Check your pet’s weight and chest measurement against the size chart for that item. A medium in one brand may fit differently in another.","tech":"Match the exact device model and connector type. Ports that look alike can support different charging speeds and data transfer rates.","all":"Check the dimensions and what comes in the box for each option. Compare the total price including shipping and check who pays for returns."}},"ja":{"title":"購入前のチェックポイント","select":"カテゴリーまたは商品を選ぶ","preview":"プレビュー","close":"閉じて戻る","check":"比較のコツ","line":"メールアドレスでログインし、下から商品かカテゴリーを選んでください。このサイト内のプレビューを3秒以上見てから戻ると、閲覧チケットが1枚もらえます。外部の通販サイトへのアクセスも購入も不要です。","login":"まずメールアドレスでログインしてください。外部の通販サイトへのアクセスも購入も不要です。","tips":{"beauty":"容量が違うときは、10mLあたりの価格で比べましょう。全成分表示と開封後の使用期限も確認してください。","books":"同じ書名でも改訂版と旧版では内容が異なる場合があります。ISBNと発行日を照らし合わせ、付録の有無も確認しましょう。","daily":"まとめ買いでは、1袋の入数に袋の数を掛けて総数を出します。価格を総数で割ると、1個あたりの値段を比べられます。","fresh":"包装を除いた内容量から100gあたりの値段を比べましょう。冷蔵品か冷凍品かを確かめ、届いた後の保存方法も確認してください。","kitchen":"置き場所の幅、奥行き、高さを測りましょう。取っ手を含めた外寸と、ふたや扉を開けるスペースも確認してください。","pets":"ペットの体重と胴回りを測り、商品ごとのサイズ表に照らし合わせましょう。同じMサイズでもメーカーによって寸法が異なります。","tech":"使っている機器の型番と端子の規格を確認しましょう。端子の形が同じでも、充電時の電力やデータ転送速度が異なる場合があります。","all":"選択肢ごとにサイズと付属品を比べましょう。送料込みの合計金額と、返品時の送料負担も確認してください。"}},"zh":{"title":"購買前先確認","select":"選擇分類或商品","preview":"預覽","close":"關閉並返回","check":"比較小技巧","line":"請用電子郵件登入，在下方選擇商品或分類。在本站預覽至少 3 秒後返回，即可獲得 1 張閱讀券。無須前往外部商城，也不用購買。","login":"請先用電子郵件登入。無須前往外部商城，也不用購買。","tips":{"beauty":"容量不同時，可以換算成每 10 毫升的價格來比較。也別忘了查看全成分標示和開封後的使用期限。","books":"同名書籍的新版和舊版可能有不同內容。請核對 ISBN、版次和出版日期，並確認是否附贈練習本或數位教材。","daily":"先用每包的數量乘以包數，算出整組的總數量。再用總價除以總數量，就能比較每件的單價。","fresh":"用不含包裝的淨重換算每 100 公克的價格。再確認商品是冷藏還是冷凍配送，以及收到後的保存方式。","kitchen":"先量好擺放位置的寬度、深度和高度。記得把把手算進去，也要預留開蓋或開門的空間。","pets":"先量好毛孩的體重和胸圍，再對照商品的尺寸表。不同品牌即使都標示 M 號，實際尺寸也可能不同。","tech":"先核對裝置的完整型號和連接埠規格。即使接頭外觀相同，支援的充電功率和資料傳輸速度也可能不同。","all":"先比較各選項的規格和隨附配件。再確認含運總價，以及退貨時由誰負擔運費。"}},"de":{"title":"Vor dem Kauf prüfen","select":"Kategorie oder Produkt auswählen","preview":"Vorschau","close":"Schließen und zurück","check":"Tipps zum Vergleichen","line":"Melde dich mit deiner E-Mail-Adresse an und wähle unten ein Produkt oder eine Kategorie. Sieh dir hier die Vorschau mindestens 3 Sekunden an und kehre dann zurück. Dafür erhältst du einen Lesepass. Du musst keinen externen Shop besuchen und nichts kaufen.","login":"Melde dich zuerst mit deiner E-Mail-Adresse an. Du musst keinen externen Shop besuchen und nichts kaufen.","tips":{"beauty":"Vergleiche bei verschiedenen Füllmengen den Preis pro 100 ml. Achte auch auf die Inhaltsstoffe und die Haltbarkeit nach dem Öffnen.","books":"Prüfe anhand von ISBN und Auflage, ob es die gewünschte Ausgabe ist. Sieh nach, ob ein Arbeitsheft oder ein Zugangscode im Preis enthalten ist.","daily":"Multipliziere die Stückzahl je Packung mit der Anzahl der Packungen. Teile den Gesamtpreis durch die Gesamtstückzahl, um die Stückpreise zu vergleichen.","fresh":"Vergleiche den Kilopreis anhand des Nettogewichts. Prüfe, ob die Ware gekühlt oder tiefgefroren geliefert wird und wie du sie lagern sollst.","kitchen":"Miss Breite, Tiefe und Höhe des Stellplatzes aus. Plane auch Platz für Griffe und zum Öffnen von Deckeln oder Türen ein.","pets":"Vergleiche Gewicht und Brustumfang deines Tiers mit der Größentabelle des jeweiligen Produkts. Größe M kann je nach Marke unterschiedlich ausfallen.","tech":"Prüfe die genaue Modellnummer deines Geräts und den Anschlussstandard. Gleich aussehende Anschlüsse können sich bei Ladeleistung und Datenübertragung unterscheiden.","all":"Vergleiche Maße und Lieferumfang der einzelnen Varianten. Prüfe den Gesamtpreis inklusive Versand und die Kosten einer Rücksendung."}},"fr":{"title":"À vérifier avant l’achat","select":"Choisir une catégorie ou un produit","preview":"Aperçu","close":"Fermer et revenir","check":"Conseils pour comparer","line":"Connectez-vous avec votre adresse e-mail et choisissez un produit ou une catégorie ci-dessous. Consultez l’aperçu sur ce site pendant au moins 3 secondes, puis revenez pour recevoir un pass de lecture. Aucune visite sur un site marchand ni aucun achat ne sont nécessaires.","login":"Connectez-vous d’abord avec votre adresse e-mail. Vous n’avez pas besoin de visiter un site marchand ni d’acheter quoi que ce soit.","tips":{"beauty":"Pour comparer des flacons de tailles différentes, regardez le prix pour 100 ml. Vérifiez aussi la liste des ingrédients et la durée de conservation après ouverture.","books":"Vérifiez l’ISBN et la date de publication pour retrouver la bonne édition. Regardez si le cahier d’exercices ou le code d’accès en ligne est compris dans le prix.","daily":"Multipliez le nombre d’articles par paquet par le nombre de paquets du lot. Divisez le prix du lot par ce total pour comparer les prix à l’unité.","fresh":"Comparez les prix au kilo à partir du poids net. Vérifiez si les produits sont livrés frais ou surgelés et comment les conserver à réception.","kitchen":"Mesurez la largeur, la profondeur et la hauteur de l’espace disponible. Prévoyez de la place pour les poignées et pour ouvrir le couvercle ou la porte.","pets":"Comparez le poids et le tour de poitrine de votre animal au guide des tailles du produit. Les dimensions d’une taille M peuvent varier selon la marque.","tech":"Vérifiez la référence exacte de votre appareil et le type de connecteur. Des prises identiques en apparence peuvent offrir des puissances de charge et des débits différents.","all":"Comparez les dimensions et les accessoires fournis pour chaque modèle. Vérifiez le prix total avec la livraison et les frais de retour éventuels."}},"es":{"title":"Qué revisar antes de comprar","select":"Elegir una categoría o un producto","preview":"Vista previa","close":"Cerrar y volver","check":"Consejos para comparar","line":"Inicia sesión con tu correo y elige un producto o una categoría abajo. Consulta la vista previa en este sitio durante al menos 3 segundos y vuelve para recibir un pase de lectura. No hace falta visitar otra tienda ni comprar nada.","login":"Primero inicia sesión con tu correo electrónico. No hace falta visitar otra tienda ni comprar nada.","tips":{"beauty":"Si los envases tienen distinta capacidad, compara el precio por cada 100 ml. Revisa los ingredientes y cuánto tiempo se conserva el producto una vez abierto.","books":"Comprueba el ISBN y la fecha de publicación para elegir la edición que buscas. Revisa si el precio incluye el cuaderno de ejercicios o el código de acceso en línea.","daily":"Multiplica las unidades de cada paquete por el número de paquetes del lote. Divide el precio total entre esa cantidad para comparar el coste por unidad.","fresh":"Compara el precio por kilo a partir del peso neto. Comprueba si los alimentos llegan refrigerados o congelados y cómo debes conservarlos al recibirlos.","kitchen":"Mide el ancho, el fondo y la altura del espacio disponible. Deja sitio para las asas y para abrir del todo la tapa o la puerta.","pets":"Compara el peso y el contorno del pecho de tu mascota con la tabla de tallas del producto. Las medidas de una talla M pueden variar según la marca.","tech":"Comprueba el modelo exacto del dispositivo y el tipo de conector. Aunque dos puertos parezcan iguales, la potencia de carga y la velocidad de transferencia pueden variar.","all":"Compara las medidas y los accesorios incluidos en cada opción. Revisa el importe total con los gastos de envío y quién paga la devolución."}}};
  var words = copy[(document.documentElement.lang || 'ko').slice(0,2)] || copy.en;
  function make(doc, tag, txt) {
    var el = doc.createElement(tag);
    if (txt) el.textContent = txt;
    return el;
  }
  function drawGuide(win, item) {
    win.opener = null;
    var doc = win.document;
    doc.documentElement.lang = document.documentElement.lang;
    doc.title = item.title + ' · KORENART';
    var view = make(doc, 'meta');
    view.name = 'viewport'; view.content = 'width=device-width,initial-scale=1';
    doc.head.append(view,make(doc,'style',
      '*{box-sizing:border-box}body{margin:0;background:#f4f7fb;color:#11284e;font:16px/1.65 system-ui,sans-serif;padding:clamp(12px,4vw,30px)}'+
      'main{max-width:510px;margin:auto;border:1px solid #d6dfed;border-radius:22px;background:white;padding:clamp(16px,5vw,28px);box-shadow:0 8px 32px #18385d0a}'+
      'header{font-weight:800;letter-spacing:.05em;color:#153983;font-size:15px}canvas{display:block;width:100%;height:clamp(118px,25vh,235px);border-radius:13px;object-fit:cover;margin:14px 0}'+
      'h1{font-size:clamp(21px,5vw,26px);line-height:1.32;overflow-wrap:anywhere}h2{font-size:17px;margin:0 0 5px;color:#994208}section{padding:16px;background:#fff6e7;border-radius:16px;word-break:keep-all;overflow-wrap:anywhere}'+
      'p{margin:0}footer{font-size:14px;margin-top:14px;color:#455776}button{display:block;width:100%;min-height:48px;margin-top:18px;border:0;border-radius:12px;background:#123f8a;color:white;font:700 16px/1.4 system-ui;padding:12px;cursor:pointer}'));
    var main = make(doc,'main'), info = make(doc,'section');
    main.append(make(doc,'header','KORENART'),make(doc,'h1',item.title));
    if (item.image) {
      var source = item.image;
      var picture = make(doc,'canvas');
      picture.setAttribute('aria-hidden','true');
      function showPhoto() {
        if (win.closed || !source.naturalWidth || !source.naturalHeight) return;
        picture.width = source.naturalWidth;
        picture.height = source.naturalHeight;
        var ctx = picture.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(source,0,0);
        main.insertBefore(picture, info.parentNode ? info : null);
      }
      if (source.complete) showPhoto();
      else {
        source.loading = 'eager';
        source.addEventListener('load',showPhoto,{once:true});
      }
    }
    info.append(make(doc,'h2',words.title),make(doc,'p',words.tips[item.cat] || words.tips.all));
    main.appendChild(info);
    if (item.cat !== 'all') main.appendChild(make(doc,'footer',words.tips.all));
    var close = make(doc,'button',words.close);
    close.type = 'button'; close.onclick = function () { win.close(); };
    main.appendChild(close);
    doc.body.replaceChildren(main);
  }
  function preview(item) {
    refresh();
    var id = session(), win, v;
    if (current && popup && !popup.closed) { popup.focus(); return; }
    var eligible = id && !used() && !current && typeof window.KTlLoop.shopVisit === 'function';
    if (eligible) v = current = {session:id, opened:Date.now(), left:0, back:0, retries:0};
    try {
      win = window.open('about:blank', '_blank');
      if (!win || win.closed) { if (v) finish('idle'); return; }
      drawGuide(win,item);
    } catch (_) {
      if (win) win.close();
      if (v) finish('idle');
      return;
    }
    if (!id) show('login');
    if (!v) return;
    popup = win;
    show('idle'); watch(); request(v, 'start');
  }
  function guideChoices() {
    var d = document, panel = d.getElementById('shMission');
    if (!panel || panel.querySelector('.sh-guide')) return;
    var items = [], control = make(d,'div'), select = make(d,'select');
    control.className = 'sh-guide';
    select.setAttribute('aria-label', words.select);
    function trigger(item) {
      var button = make(d,'button',words.preview);
      button.type = 'button'; button.className = 'sh-preview';
      if (item) button.setAttribute('aria-label',words.preview+' · '+item.title);
      button.addEventListener('click',function (ev) {
        if (ev.isTrusted) preview(item || items[select.selectedIndex]);
      });
      return button;
    }
    d.querySelectorAll('.sh-catblock,.sh-pick').forEach(function (box) {
      var label = box.querySelector('.sh-catblock__head h3,.sh-pick__title');
      if (!label) return;
      var title = label.cloneNode(true);
      title.querySelectorAll('[aria-hidden],.sh-pick__for').forEach(function (n) { n.remove(); });
      var img = box.querySelector('.sh-catblock__img,.sh-pick__img');
      var src = img && new URL(img.src);
      var item = {title:title.textContent.trim(),cat:box.dataset.cat || 'all',
        image:src && src.origin===location.origin && src.pathname.indexOf('/shop/assets/img/')===0 ? img : null};
      if (!item.title) return;
      items.push(item);
      select.appendChild(make(d,'option',item.title));
      var link = trigger(item);
      if (box.matches('.sh-pick')) { box.classList.add('has-guide'); box.appendChild(link); }
      else {
        var desc=box.querySelector('.sh-catblock__blurb');
        if (desc) desc.after(link);
      }
    });
    if (!items.length) return;
    control.append(select,trigger(null)); panel.appendChild(control);
  }

  document.addEventListener('visibilitychange', function () { if (document.hidden) leave(); else returned(); });
  window.addEventListener('blur', leave);
  window.addEventListener('focus', function () { refresh(); returned(); });
  window.addEventListener('pageshow', function () { refresh(); if (document.hasFocus()) returned(); });
  document.addEventListener('km:member', refresh);
  document.addEventListener('kp:tickets-changed', refresh);
  window.addEventListener('storage', refresh);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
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
