/* SoloBiz Tools — 메인 분류 탭 + 전체 상품 그리드 필터 + 검색 연동 (2026-12-18 대개편)
   정적 언어판(ko/en/ja/zh) 메인의 #maintabs / #catalogGrid / #msearch 를 담당한다.
   - 기본값은 '전체' — 페이지에 들어오면 모든 상품 카드가 바로 보인다.
   - 탭을 누르면 data-tabs 에 해당 분류가 있는 카드만 부드럽게 남긴다.
   - 검색어를 입력하면 '전체'로 돌아가 전체에서 찾고, 다시 탭을 누르면 검색어 안에서 그 분류만 거른다.
   - 카운트는 페이지에 실제로 들어 있는 카드 수에서 자동 계산한다(고정 숫자 없음). */
(function () {
  "use strict";

  var ORDER = ["all", "deal", "cert", "money", "kit", "book", "comic", "fairy", "free"];

  var L = {
    ko: {
      tabs: { all: "전체", deal: "🔥 특가/입문(990원~)", cert: "자격증/수험", money: "재테크/세금/법률",
              kit: "실무/사업 키트", book: "전자책", comic: "만화(웹툰)", fairy: "동화/어학", free: "무료 체험" },
      unit: "종",
      result: function (q, n) { return "‘" + q + "’ 검색 결과 " + n + "종"; },
      nores: "조건에 맞는 상품이 없습니다. 다른 검색어나 분류로 찾아보세요."
    },
    en: {
      tabs: { all: "All", deal: "🔥 Deals & starters (from $0.99)", cert: "Exam prep",
              money: "Money · tax · law", kit: "Business tool kits", book: "E-books",
              comic: "Comics & Webtoons", fairy: "Tales & languages", free: "Free samples" },
      unit: " titles",
      result: function (q, n) { return "“" + q + "” — " + n + " titles"; },
      nores: "No matching titles. Try another word or category."
    },
    ja: {
      tabs: { all: "すべて", deal: "🔥 特価・入門(¥200〜)", cert: "資格・試験", money: "お金・税金・法律",
              kit: "実務・事業キット", book: "電子書籍", comic: "漫画・ウェブトゥーン", fairy: "童話・語学", free: "無料お試し" },
      unit: "点",
      result: function (q, n) { return "「" + q + "」の検索結果 " + n + "点"; },
      nores: "条件に合う商品がありません。別の言葉や分類でお試しください。"
    },
    zh: {
      tabs: { all: "全部", deal: "🔥 特價·入門(¥200起)", cert: "資格·考試", money: "理財·稅務·法律",
              kit: "實務·事業工具包", book: "電子書", comic: "漫畫（條漫）", fairy: "童話·外語", free: "免費試讀" },
      unit: "件",
      result: function (q, n) { return "“" + q + "” 搜尋結果 " + n + " 件"; },
      nores: "沒有符合條件的商品，換個詞或分類試試。"
    }
  };

  var HASH_TAB = {
    cert: "cert", certs: "cert", civil: "cert",
    career: "fairy", lang: "fairy", toeic: "fairy", ncs: "fairy", langjob: "fairy", conv: "fairy",
    biz: "book", hitbook: "book", new: "book", ebook: "book", ebooks: "book", book: "book", books: "book",
    health: "book", hobby: "book", life: "book",
    comic: "comic", comics: "comic", webtoon: "comic", webtoons: "comic", manga: "comic", cartoon: "comic",
    kit: "kit", hitkit: "kit", "new-kit": "kit",
    fairy: "fairy", fairytale: "fairy", audio: "fairy",
    free: "free", sample: "free", samples: "free"
  };

  function loc() {
    var l = String(document.documentElement.getAttribute("lang") || "ko").toLowerCase();
    if (l.indexOf("zh") === 0) return "zh";
    if (l.indexOf("ja") === 0) return "ja";
    if (l.indexOf("en") === 0) return "en";
    return "ko";
  }

  function boot() {
    var nav = document.getElementById("maintabs");
    var grid = document.getElementById("catalogGrid");
    if (!nav || !grid) return;
    var lang = loc();
    var T = L[lang] || L.ko;
    var search = document.getElementById("msearch");
    var countEl = document.getElementById("mcount");
    var emptyEl = document.getElementById("mempty");
    var cards = Array.prototype.slice.call(grid.querySelectorAll("a.card"));
    var header = document.querySelector(".topbar") || document.querySelector("header");

    function tabsOf(card) {
      var s = card.getAttribute("data-tabs") || "";
      return s ? s.split(/\s+/) : [];
    }
    function isTrial(c) { return c.classList.contains("card--trial") || c.hasAttribute("data-trial"); }
    var counts = { all: cards.filter(function (c) { return !isTrial(c); }).length };
    ORDER.forEach(function (k) {
      if (k === "all") return;
      counts[k] = 0;
      cards.forEach(function (c) { if (tabsOf(c).indexOf(k) !== -1) counts[k]++; });
    });

    var cur = "all";
    var q = "";

    function buildNav() {
      var html = ORDER.map(function (k) {
        if (k !== "all" && !counts[k]) return "";
        return '<button type="button" class="mtab" role="tab" data-tab="' + k + '" aria-selected="' +
          (cur === k ? "true" : "false") + '">' + T.tabs[k] + "<em>" + counts[k] + "</em></button>";
      }).join("");
      nav.innerHTML = html;
    }

    function apply(animate) {
      var qq = q.trim().toLowerCase();
      var shown = 0;
      cards.forEach(function (c) {
        var ok = (cur === "all") ? !isTrial(c) : (tabsOf(c).indexOf(cur) !== -1);
        if (ok && qq) ok = c.textContent.toLowerCase().indexOf(qq) !== -1;
        if (ok) {
          c.classList.remove("mhide");
          if (animate) {
            c.classList.remove("min");
            /* reflow so the animation replays */
            void c.offsetWidth;
            c.classList.add("min");
          }
          shown++;
        } else {
          c.classList.add("mhide");
          c.classList.remove("min");
        }
      });
      if (emptyEl) emptyEl.hidden = shown > 0;
      if (countEl) {
        if (qq) countEl.textContent = T.result(q.trim(), shown);
        else countEl.textContent = T.tabs[cur] + " " + shown + T.unit;
      }
      Array.prototype.forEach.call(nav.querySelectorAll("button[data-tab]"), function (b) {
        b.setAttribute("aria-selected", b.getAttribute("data-tab") === cur ? "true" : "false");
      });
    }

    function setTab(k, animate) {
      if (ORDER.indexOf(k) === -1) k = "all";
      cur = k;
      apply(animate !== false);
      var on = nav.querySelector('button[data-tab="' + k + '"]');
      if (on && on.scrollIntoView) {
        try { on.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" }); } catch (e) {}
      }
    }

    nav.addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("button[data-tab]") : null;
      if (!b) return;
      setTab(b.getAttribute("data-tab"), true);
    });

    if (search) {
      var timer = null;
      search.addEventListener("input", function () {
        clearTimeout(timer);
        timer = setTimeout(function () {
          q = search.value || "";
          if (q.trim() && cur !== "all") { cur = "all"; }
          apply(true);
        }, 100);
      });
    }

    /* 뒤로 가기 / 북마크로 들어온 해시(#cert · #biz · #kit · #fairy …) → 해당 분류 탭 */
    function goHash(hash) {
      var h = String(hash || "").replace(/^#/, "").split("?")[0].toLowerCase();
      if (!h || h.indexOf("/") === 0) return false;
      var k = HASH_TAB[h];
      if (!k) return false;
      setTab(k, false);
      var cat = document.getElementById("catalog");
      if (cat) {
        try { cat.scrollIntoView({ behavior: "smooth", block: "start" }); }
        catch (e) { window.scrollTo(0, cat.getBoundingClientRect().top + window.pageYOffset - headerH() - 10); }
      }
      return true;
    }

    function headerH() {
      return header ? Math.round(header.getBoundingClientRect().height) : 0;
    }
    function syncHdr() {
      var h = headerH();
      if (h > 0) document.documentElement.style.setProperty("--hdr", h + "px");
      /* 2026-12-19: 분류 탭이 여러 줄로 접히면 그 높이만큼 앵커 여백을 늘린다 */
      var mh = Math.round(nav.getBoundingClientRect().height);
      if (mh > 0) document.documentElement.style.setProperty("--mtabs-h", mh + "px");
    }

    buildNav();
    apply(false);
    syncHdr();
    window.addEventListener("resize", syncHdr);
    window.addEventListener("load", syncHdr);
    window.addEventListener("hashchange", function () { goHash(location.hash); });
    if (location.hash.length > 1) {
      var mapped = goHash(location.hash);
      if (mapped) {
        window.setTimeout(function () { goHash(location.hash); }, 80);
      } else if (location.hash === "#catalog") {
        /* 기본 동작 유지 */
      }
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { window.setTimeout(boot, 0); });
  } else {
    window.setTimeout(boot, 0);
  }
})();
