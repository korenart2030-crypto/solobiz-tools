/* KORENART PRESS — 상단 대분류(category) 바
   어느 스토어 페이지에서든 헤더 바로 아래에 대분류 탭을 붙이고,
   대분류를 고르면 그 대분류 섹션만 남기고 나머지는 숨긴다. '전체'면 모두 다시 보인다.
   정적 페이지(ko/en/ja/zh)는 h2.cathead 블록을, 동적 스토어(index.html)는 #store 그리드를 걸러 낸다. */
(function () {
  "use strict";

  var L = {
    ko: { all: "전체", cert: "🎓 자격증·공무원", lang: "🎧 어학·취업", ebook: "📘 돈·재테크·전자책",
          kit: "🛠 실무 웹툴·키트", life: "🐾 생활·반려동물·건강", hobby: "🎴 취미·마인드스포츠",
          fairy: "🧒 4개국어 동화·오디오북",
          free: "🎁 무료 체험판", passes: "💎 월·연간 구독",
          aria: "상품 대분류" },
    en: { all: "All", cert: "🎓 Exam prep + Practice Test", lang: "🎧 Language & jobs", ebook: "📘 Money · investing · e-books",
          kit: "🧰 Tool kits", life: "🐾 Life · pets · health", hobby: "🎴 Hobby & mind sports",
          fairy: "🎧 Tales & audio",
          free: "🎁 Free samples", passes: "💎 Passes",
          aria: "Product categories" },
    ja: { all: "すべて", cert: "🎓 2027 資格+模擬試験", lang: "🎧 語学・就職", ebook: "📘 お金・投資・電子書籍",
          kit: "🧰 実務ツールキット", life: "🐾 生活・ペット・健康", hobby: "🎴 趣味・マインドスポーツ",
          fairy: "🎧 童話・オーディオ",
          free: "🎁 無料お試し", passes: "💎 サブスク",
          aria: "商品カテゴリ" },
    zh: { all: "全部", cert: "🎓 2027 資格考試+模擬考", lang: "🎧 外語·就業", ebook: "📘 理財·投資·電子書",
          kit: "🧰 實務工具包", life: "🐾 生活·寵物·健康", hobby: "🎴 興趣·智力運動",
          fairy: "🎧 童話·有聲書",
          free: "🎁 免費試讀", passes: "💎 會員訂閱",
          aria: "商品分類" }
  };

  /* 확정 순서 — 잘 팔리는 대분류부터: 자격증·공무원 → 어학·취업 → 전자책 → 실무 키트 → 생활·반려동물·건강 → 동화·오디오북 → 무료 → 구독 */
  var ORDER = ["all", "cert", "lang", "ebook", "kit", "life", "hobby", "fairy", "free", "passes"];

  /* 대분류 → 스토어 내부 소분류(cathead id / catalog cat) */
  var GROUP_CATS = {
    free: ["free"],
    lang: ["conv", "toeic"],
    ebook: ["biz", "hitbook", "new"],
    kit: ["kit", "hitkit", "new-kit"],
    life: ["health"],
    hobby: ["hobby"],
    fairy: ["fairy"]
  };

  /* 대분류 하나를 누르면 함께 보여 줄 그룹 — 🐾 생활(#life)은 취미(바둑·홀덤)도 같이 보여 준다 */
  var CAT_GROUPS = {
    life: ["life", "hobby"]
  };

  var ID_GROUP = {
    free: "free", sample: "free", samples: "free",
    cert: "cert", certs: "cert", civil: "cert",
    lang: "lang", career: "lang", toeic: "lang", ncs: "lang", langjob: "lang", conv: "lang",
    ebook: "ebook", biz: "ebook", hitbook: "ebook", new: "ebook", book: "ebook", books: "ebook",
    ebooks: "ebook", guide: "ebook", guides: "ebook",
    kit: "kit", hitkit: "kit", "new-kit": "kit",
    life: "life", health: "life", food: "life", pet: "life", care: "life",
    hobby: "hobby", go: "hobby", igo: "hobby", baduk: "hobby", holdem: "hobby", poker: "hobby",
    fairy: "fairy", fairytale: "fairy", audio: "fairy",
    passes: "passes", pass: "passes", subscription: "passes"
  };

  function groupOfId(id) {
    id = String(id || "").toLowerCase();
    if (!id) return null;   /* id 없는 부수 섹션은 어느 분류에도 묶지 않는다(첫 책으로 오인 방지) */
    if (ID_GROUP[id]) return ID_GROUP[id];
    if (/cert|exam|cbt|civil/.test(id)) return "cert";
    if (/career|toeic|ncs|lang|conv/.test(id)) return "lang";
    if (/kit|tool/.test(id)) return "kit";
    if (/health|pet|life|food/.test(id)) return "life";
    if (/hobby|poker|holdem|baduk|^go$/.test(id)) return "hobby";
    if (/fairy|audio|story|tale/.test(id)) return "fairy";
    if (/free|sample/.test(id)) return "free";
    if (/pass|subscri/.test(id)) return "passes";
    if (/book|biz|new|guide|read|ebook/.test(id)) return "ebook";
    if (window.console && console.warn) console.warn("[catnav] unknown section id:", id);
    return "ebook";
  }

  var state = { cat: "all", loc: "ko", units: [], dyn: false, bar: null, header: null };

  /* ------------------------------------------------ helpers */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function each(list, fn) { Array.prototype.forEach.call(list, fn); }
  function detectLoc() {
    var l = String(document.documentElement.getAttribute("lang") || "ko").toLowerCase();
    if (l.indexOf("zh") === 0) return "zh";
    if (l.indexOf("ja") === 0) return "ja";
    if (l.indexOf("en") === 0) return "en";
    return "ko";
  }
  function t(key) { return (L[state.loc] || L.ko)[key] || L.ko[key] || key; }
  function headerHeight() {
    return state.header ? state.header.getBoundingClientRect().height : 0;
  }

  /* ------------------------------------------------ units (what gets filtered) */
  function buildUnits() {
    state.units = [];
    var main = document.querySelector("main");
    if (!main) return;
    each(main.children, function (sec) {
      if (sec.tagName !== "SECTION") return;
      var id = String(sec.id || "").toLowerCase();
      if (sec.classList.contains("hero") || sec.classList.contains("partner") || id === "partner") return;
      if (sec.classList.contains("store")) { buildStore(sec); return; }
      var g = null;
      if (id === "free" || sec.classList.contains("freeshow")) g = "free";
      else if (id === "passes") g = "passes";
      else if (sec.classList.contains("bundles")) g = (id === "passes") ? "passes" : "secondary";
      else if (id === "top" || sec.classList.contains("top5") && !id) g = "featured";
      else if (id) g = groupOfId(id);
      state.units.push({ el: sec, group: g, kind: "section" });
    });
  }

  function buildStore(sec) {
    var hasBlocks = !!sec.querySelector("h2.cathead");
    if (!hasBlocks) {
      /* 동적 스토어: #store 그리드를 app.js 그룹 필터로 넘긴다 */
      state.dyn = true;
      state.units.push({ el: sec, group: "store", kind: "section" });
      return;
    }
    var wrap = sec.querySelector(".wrap") || sec;
    var cur = null;
    each(wrap.children, function (el) {
      if (el.tagName === "H2" && el.classList.contains("cathead")) {
        cur = { kind: "block", els: [el], group: groupOfId(el.id), id: el.id };
        state.units.push(cur);
      } else if (cur) {
        cur.els.push(el);
      }
    });
    state.units.push({ el: sec, group: "store-static", kind: "container" });
  }

  function hideEl(el, hide) {
    if (!el) return;
    if (hide) el.classList.add("catnav-hide");
    else el.classList.remove("catnav-hide");
  }
  function setUnit(u, show) {
    if (u.kind === "block") each(u.els, function (el) { hideEl(el, !show); });
    else hideEl(u.el, !show);
  }
  function isHidden(el) { return !!(el && el.classList.contains("catnav-hide")); }

  /* ------------------------------------------------ counts */
  function countHrefs(els, acc) {
    each(els, function (el) {
      each(el.querySelectorAll("a.card[href]"), function (a) {
        var h = a.getAttribute("href");
        if (!h) return;
        if (a.classList && (a.classList.contains("card--trial") || a.getAttribute("data-trial"))) return;
        acc[h] = 1;
      });
    });
  }
  function visibleCount(sel) {
    var n = 0;
    /* app.js filterStatic()이 현재 언어판이 아닌 정적 카드에 lang-hide를 붙인다 */
    each(document.querySelectorAll(sel), function (el) {
      if (!el.classList.contains("lang-hide")) n++;
    });
    return n;
  }
  function computeCounts() {
    var c = { all: 0, cert: 0, lang: 0, ebook: 0, kit: 0, life: 0, hobby: 0, fairy: 0, free: 0, passes: 0 };
    var prods = (state.dyn && window.STORE && window.STORE.products) ? window.STORE.products : null;
    if (prods) {
      ["free", "lang", "ebook", "kit", "life", "hobby", "fairy"].forEach(function (g) {
        var cats = (GROUP_CATS[g] || []).slice();
        /* 🐾 생활은 취미(바둑·홀덤)까지 함께 보여 주므로 숫자도 함께 센다 */
        if (CAT_GROUPS[g]) CAT_GROUPS[g].forEach(function (g2) {
          (GROUP_CATS[g2] || []).forEach(function (c2) { if (cats.indexOf(c2) === -1) cats.push(c2); });
        });
        c[g] = prods.filter(function (p) { return cats.indexOf(p.cat) !== -1; }).length;
      });
      /* 정적 카드는 지금 언어판만 센다(한국어면 p/ko/ 책만, English면 p/en/ 책만) */
      c.cert = visibleCount("#cert .grid a.card:not(.card--trial)");
      var nLang = visibleCount("#lang .grid a.card:not(.card--trial)") + visibleCount("#career .grid a.card:not(.card--trial)");
      c.lang += nLang;
      var newkit = visibleCount("#new-kit .grid a.card:not(.card--trial)");
      c.kit += newkit;
      c.passes = document.querySelectorAll("#passes .bundle").length;
      /* '전체'는 실제 보이는 상품 카드만 — 구독은 상품 수에 넣지 않는다 */
      c.all = prods.length + c.cert + nLang + newkit;
      return c;
    }
    var byGroup = {};
    state.units.forEach(function (u) {
      if (!u.group || u.group === "featured" || u.group === "store-static" || u.group === "store") return;
      var els = (u.kind === "block") ? u.els : [u.el];
      byGroup[u.group] = (byGroup[u.group] || []).concat(els);
    });
    var allSet = {};
    ORDER.forEach(function (g) {
      if (g === "all" || !byGroup[g]) return;
      if (g === "passes") {
        var n = 0;
        each(byGroup[g], function (el) { n += el.querySelectorAll(".bundle").length; });
        c[g] = n;
        return;
      }
      var set = {};
      countHrefs(byGroup[g], set);
      if (CAT_GROUPS[g]) CAT_GROUPS[g].forEach(function (g2) { countHrefs(byGroup[g2] || [], set); });
      Object.keys(set).forEach(function (k) { allSet[k] = 1; });
      c[g] = Object.keys(set).length;
    });
    c.all = Object.keys(allSet).length;
    return c;
  }

  /* ------------------------------------------------ bar */
  function buildBar() {
    if (!state.bar) return;
    var counts = computeCounts();
    var html = ORDER.map(function (cat) {
      var n = counts[cat] || 0;
      if (cat !== "all" && !n) return "";
      return '<button type="button" class="catnav__btn" data-cat="' + cat + '" aria-pressed="' +
        (state.cat === cat ? "true" : "false") + '">' + esc(t(cat)) +
        '<em>' + n + "</em></button>";
    }).join("");
    state.bar.innerHTML = html;
    if (state.nav) state.nav.setAttribute("aria-label", t("aria"));
    if (state.cat !== "all" && !counts[state.cat]) { state.cat = "all"; apply(false); }
  }

  function mountBar() {
    state.header = document.querySelector(".topbar") || document.querySelector("header");
    var nav = document.createElement("nav");
    nav.className = "catnav";
    nav.setAttribute("aria-label", t("aria"));
    nav.innerHTML = '<div class="catnav__inner"></div>';
    var row = nav.querySelector(".catnav__inner");
    row.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest("button[data-cat]") : null;
      if (!b) return;
      var cat = b.getAttribute("data-cat");
      state.cat = (cat === state.cat && cat !== "all") ? "all" : cat;
      apply(true);
      var on = state.bar.querySelector('button[data-cat="' + state.cat + '"]');
      if (on && on.scrollIntoView) {
        try { on.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" }); } catch (err) {}
      }
    });
    if (state.header && state.header.parentNode) state.header.appendChild(nav);
    else document.body.insertBefore(nav, document.body.firstChild);
    state.nav = nav;
    state.bar = row;
  }

  /* ------------------------------------------------ filtering */
  function apply(scroll) {
    var cat = state.cat;
    var dynGroup = null;
    state.units.forEach(function (u) {
      if (u.group === null) { setUnit(u, true); return; }
      if (u.group === "featured") { setUnit(u, cat === "all"); return; }
      if (u.group === "store-static") return;
      if (u.group === "store") {
        var cats = GROUP_CATS[cat] || [];
        if (CAT_GROUPS[cat]) {
          cats = cats.slice();
          CAT_GROUPS[cat].forEach(function (g) {
            (GROUP_CATS[g] || []).forEach(function (c2) { if (cats.indexOf(c2) === -1) cats.push(c2); });
          });
        }
        /* 무료는 #free 섹션이 따로 있으니 스토어 그리드는 숨긴다(중복 방지) */
        var show = (cat === "all") || (cats.length > 0 && cat !== "free" && cat !== "cert" && cat !== "lang");
        setUnit(u, show);
        if (show) dynGroup = (cat === "all") ? null : cats;
        return;
      }
      /* 동적 스토어의 '전체' 는 무료 섹션(#free)을 따로 보여 주므로, 무료 카드가 그리드에 한 번 더 나오지 않게 한다 */
      if (state.dyn && cat === "all" && u.group === "free") { setUnit(u, false); return; }
      var extra = CAT_GROUPS[cat];
      setUnit(u, cat === "all" || u.group === cat || (!!extra && extra.indexOf(u.group) !== -1));
    });
    state.units.forEach(function (u) {
      if (u.group !== "store-static") return;
      var any = state.units.some(function (b) { return b.kind === "block" && !isHidden(b.els[0]); });
      setUnit(u, any);
    });
    if (state.dyn && typeof window.solobizSetGroup === "function") window.solobizSetGroup(dynGroup);
    each(state.bar ? state.bar.children : [], function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-cat") === state.cat ? "true" : "false");
    });
    if (scroll) doScroll();
  }

  /* 광고·구독(#passes)·묶음팩 같은 부수 섹션인지 */
  function isSecondaryEl(el) {
    if (!el) return true;
    if (el.id === "passes") return true;
    if (el.classList && (el.classList.contains("bundles") || el.classList.contains("mz-slot") || el.classList.contains("mz-topstrip") || el.classList.contains("partner"))) return true;
    if (el.querySelector && el.querySelector(".mz-slot")) return true;
    return false;
  }

  /* 해당 분류에서 '실제 첫 번째 책'이 시작되는 요소 — h2.cathead(제목) 또는 첫 a.card */
  function firstBookElOf(u) {
    var els = (u.kind === "block") ? u.els : [u.el];
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el || isHidden(el) || isSecondaryEl(el)) continue;
      if (el.classList && el.classList.contains("cathead")) return el;
      var head = el.querySelector ? el.querySelector("h2.cathead") : null;
      if (head && !isHidden(head)) return head;
      var card = el.querySelector ? el.querySelector("a.card") : null;
      if (card && !isHidden(card)) return card;
      return el;
    }
    return null;
  }

  function firstVisibleUnitEl() {
    for (var i = 0; i < state.units.length; i++) {
      var u = state.units[i];
      if (!u.group || u.group === "featured" || u.group === "store-static" || u.group === "secondary" || u.group === "passes") continue;
      var el = firstBookElOf(u);
      if (el) return el;
    }
    return null;
  }

  /* sticky 헤더(.topbar + 펼쳐진 .catnav)의 실제 높이 — 그 바로 아래 12px 여백에 첫 책이 걸리게 */
  function stickyHeaderH() {
    var h = headerHeight();
    var nav = document.querySelector(".catnav");
    if (nav) {
      var cs = window.getComputedStyle ? window.getComputedStyle(nav) : null;
      var insideHeader = state.header && state.header.contains(nav);
      if (insideHeader || (cs && (cs.position === "sticky" || cs.position === "fixed"))) {
        h += Math.round(nav.getBoundingClientRect().height);
      }
    }
    return h;
  }

  function scrollToEl(el) {
    if (!el) return;
    var y = Math.round(window.scrollY + el.getBoundingClientRect().top - stickyHeaderH() - 12);
    if (y < 0) y = 0;
    try { window.scrollTo({ top: y, left: 0, behavior: "smooth" }); }
    catch (e) { window.scrollTo(0, y); }
  }

  function doScroll() {
    if (state.cat === "all") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    scrollToEl(firstVisibleUnitEl());
  }

  /* ------------------------------------------------ anchors keep working */
  function unitForEl(el) {
    for (var i = 0; i < state.units.length; i++) {
      var u = state.units[i];
      if (u.kind === "block") { if (u.els.indexOf(el) !== -1) return u; }
      else if (u.el === el) return u;
    }
    return null;
  }
  function groupOfElement(el) {
    var node = el;
    while (node && node !== document.body) {
      var u = unitForEl(node);
      if (u) return u.group;
      node = node.parentElement;
    }
    return null;
  }
  function targetCat(g) {
    return (!g || g === "store" || g === "store-static" || g === "featured") ? "all" : g;
  }
  function reveal(el) {
    var g = groupOfElement(el);
    var want = targetCat(g);
    if (state.cat !== want) { state.cat = want; apply(false); }
  }

  /* URL 해시(#kit·#biz·#fairy·#free·#cert·#career·#bundles …) → catnav 대분류 */
  var HASH_CAT = {
    free: "free", sample: "free", samples: "free",
    cert: "cert", certs: "cert", civil: "cert",
    lang: "lang", career: "lang", toeic: "lang", ncs: "lang", langjob: "lang", conv: "lang",
    ebook: "ebook", biz: "ebook", hitbook: "ebook", new: "ebook", book: "ebook", books: "ebook",
    ebooks: "ebook", guide: "ebook", guides: "ebook",
    kit: "kit", hitkit: "kit", "new-kit": "kit",
    life: "life", health: "life", food: "life", pet: "life",
    hobby: "hobby", go: "hobby", baduk: "hobby", holdem: "hobby", poker: "hobby",
    fairy: "fairy", fairytale: "fairy", audio: "fairy",
    passes: "passes", pass: "passes", subscription: "passes"
  };
  function catForHash(hash) {
    var h = String(hash || "").replace(/^#/, "").split("?")[0].toLowerCase();
    if (!h || h.indexOf("/") === 0) return null;
    if (HASH_CAT[h]) return HASH_CAT[h];
    if (/^(kit|hitkit|biz|hitbook|health|fairy|conv|new|new-kit|ebook|life|lang)$/.test(h)) return groupOfId(h);
    return null;
  }
  /* 해시로 대분류를 정하고 그 카테고리만 보이게 한 뒤, 해당 위치로 스크롤한다 */
  function goHash(hash, scroll) {
    var h = String(hash || "").replace(/^#/, "");
    if (!h || h.indexOf("#/") === 0) return false;
    var el = document.getElementById(decodeURIComponent(h));
    var hc = catForHash(hash);
    if (hc) {
      if (state.cat !== hc) { state.cat = hc; apply(false); }
      var target = el || firstVisibleUnitEl();
      if (scroll && target) scrollToEl(target);
      return true;
    }
    if (el && groupOfElement(el)) {
      reveal(el);
      if (scroll) {
        window.setTimeout(function () {
          var r = el.getBoundingClientRect();
          if (Math.abs(r.top - headerHeight() - 12) > 80) scrollToEl(el);
        }, 700);
      }
      return true;
    }
    return false;
  }

  function bindAnchors() {
    document.addEventListener("click", function (e) {
      if (e.defaultPrevented) return;
      var a = e.target && e.target.closest ? e.target.closest('a[href^="#"]') : null;
      if (!a) return;
      var href = a.getAttribute("href") || "";
      if (href.length < 2 || href.indexOf("#/") === 0) return;
      if (!goHash(href, true)) return;
      e.preventDefault();
      try { history.replaceState(null, "", href); } catch (err) {}
    }, true);
    window.addEventListener("hashchange", function () {
      var h = location.hash || "";
      if (h.indexOf("#/") === 0) return;
      if (h.length < 2) {
        /* 뒤로 가기로 해시가 사라지면 전체 보기로 되돌린다 */
        if (state.cat !== "all") { state.cat = "all"; apply(false); }
        return;
      }
      goHash(h, true);
    });
  }

  /* ------------------------------------------------ header height (sticky toolbar offset) */
  function syncHeaderHeight() {
    if (!state.header) return;
    var h = Math.round(state.header.getBoundingClientRect().height);
    if (h > 0) document.documentElement.style.setProperty("--hdr", h + "px");
  }

  /* 모바일 가로 스크롤 힌트: 끝까지 스크롤하면 오른쪽 페이드를 끎 */
  function syncFade() {
    if (!state.bar) return;
    var el = state.bar;
    var atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
    el.classList.toggle("is-end", atEnd);
    el.classList.toggle("is-start", el.scrollLeft <= 2);
  }

  function observeLang() {
    state.loc = detectLoc();
    if (!window.MutationObserver) return;
    new MutationObserver(function () {
      var loc = detectLoc();
      if (loc === state.loc) return;
      state.loc = loc;
      buildBar();
      syncHeaderHeight();
    }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  }

  /* ------------------------------------------------ boot */
  function init() {
    state.loc = detectLoc();
    mountBar();
    buildUnits();
    buildBar();
    apply(false);
    bindAnchors();
    observeLang();
    syncHeaderHeight();
    window.addEventListener("load", function () { buildBar(); apply(false); syncHeaderHeight(); });
    window.addEventListener("resize", function () { syncHeaderHeight(); syncFade(); });
    if (state.bar) {
      state.bar.addEventListener("scroll", syncFade, { passive: true });
      syncFade();
    }
    if (window.ResizeObserver && state.header) {
      new ResizeObserver(syncHeaderHeight).observe(state.header);
    }
    /* 주소에 앵커가 붙어 들어온 경우(#kit·#biz·#fairy·#career 등) — 그 대분류만 단독으로 보이게 필터하고 스크롤 */
    if (location.hash.length > 1 && location.hash.indexOf("#/") !== 0) {
      goHash(location.hash, false);
      window.setTimeout(function () { goHash(location.hash, true); }, 60);
    }
    /* 동적 그리드가 늦게 채워지는 경우(언어 전환 등) 대비 */
    window.setTimeout(function () { buildBar(); syncHeaderHeight(); }, 500);
    document.addEventListener("solobiz:lang", function () { buildBar(); apply(false); syncHeaderHeight(); });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { window.setTimeout(init, 0); });
  } else {
    window.setTimeout(init, 0);
  }
})();
