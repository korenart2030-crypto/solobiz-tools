/* KORENART PRESS — 메인 분류 탭 + 전체 상품 그리드 필터 + 검색 연동 (2026-12-20 개편)
   정적 언어판(ko/en/ja/zh) 메인의 #maintabs / #catalogGrid / #msearch 를 담당한다.
   - 기본값은 '전체' — 페이지에 들어오면 모든 상품 카드가 바로 보인다.
   - 탭을 누르면 data-tabs 에 해당 분류가 있는 카드만 부드럽게 남긴다.
   - 분류를 누르면 **그 분류의 첫 번째 책 카드 맨 위**로 스크롤한다 — sticky 헤더(.topbar)+분류 탭(#maintabs)
     (+ 만화 장르 바)의 실제 높이를 재서 그 바로 아래 12px 여백에 첫 줄 카드가 딱 걸리게 맞춘다.
     (구독·묶음·광고는 책 목록 아래에 부수적으로 그대로 둔다.)
   - 만화(웹툰) 탭을 고르면 장르 필터 바(#comicGenres)가 나타난다: 전체 · 인생역전 · 로맨스 · 판타지 ·
     스릴러·미스터리 · 생활·실전 (4개국 언어). 카드의 data-comic-genre 로 즉시 거르고, 0개 장르는
     “곧 신작 업데이트 예정” 한 줄을 보여 준다.
   - 검색어를 입력하면 '전체'로 돌아가 전체에서 찾고, 다시 탭을 누르면 검색어 안에서 그 분류만 거른다.
   - 카운트는 페이지에 실제로 들어 있는 카드 수에서 자동 계산한다(고정 숫자 없음). */
(function () {
  "use strict";

  var ORDER = ["all", "deal", "cert", "money", "kit", "book", "comic", "fairy", "free"];
  /* 「전체」 탭 쇼케이스: 분류별 최대 12개 섹션 (특가 deal 은 가격 표시라 분류에서 제외 — 모든 특가 상품은 각 분류에 이미 포함) */
  var SHOW_ORDER = ["cert", "money", "kit", "book", "comic", "fairy", "free"];
  var SHOW_LIMIT = 12;
  var GENRE_ORDER = ["all", "comeback", "romance", "fantasy", "thriller", "life"];

  var L = {
    ko: {
      tabs: { all: "전체", deal: "🔥 특가/입문(990원~)", cert: "자격증/수험", money: "재테크/세금/법률",
              kit: "실무/사업 키트", book: "전자책", comic: "만화(웹툰)", fairy: "동화/어학", free: "무료 체험" },
      genres: { all: "전체", comeback: "인생역전", romance: "로맨스", fantasy: "판타지",
                thriller: "스릴러·미스터리", life: "생활·실전" },
      genreAria: "만화 장르별 보기",
      genreEmpty: "곧 신작 업데이트 예정",
      unit: "종",
      result: function (q, n) { return "‘" + q + "’ 검색 결과 " + n + "종"; },
      nores: "조건에 맞는 상품이 없습니다. 다른 검색어나 분류로 찾아보세요.",
      more: "이 분류 전체 보기 →",
      lead: "분류별로 골라 담았습니다 — 각 분류의 최신 12종까지 먼저 보여 드립니다. 맨 아래 버튼을 누르면 그 분류 전체로 넘어갑니다.",
      note: "최신 {shown}종 먼저 · 전체 {total}종",
      tabsMore: "서적 분류 더보기 ▼", tabsLess: "접기 ▲",
      tabsMoreAria: "서적 분류 더보기", tabsLessAria: "서적 분류 접기"
    },
    en: {
      tabs: { all: "All", deal: "🔥 Deals & starters (from $0.99)", cert: "Exam prep",
              money: "Money · tax · law", kit: "Business tool kits", book: "E-books",
              comic: "Comics & Webtoons", fairy: "Tales & languages", free: "Free samples" },
      genres: { all: "All", comeback: "Comeback", romance: "Romance", fantasy: "Fantasy",
                thriller: "Thriller & Mystery", life: "Life & Practical" },
      genreAria: "Comic genres",
      genreEmpty: "New titles coming soon",
      unit: " titles",
      result: function (q, n) { return "“" + q + "” — " + n + " titles"; },
      nores: "No matching titles. Try another word or category.",
      more: "See all in this category →",
      lead: "Picked by category — each section shows the first 12 titles. Tap the button at the bottom of a section to open the full category.",
      note: "First {shown} shown · {total} in all",
      tabsMore: "More book categories ▼", tabsLess: "Less ▲",
      tabsMoreAria: "More book categories", tabsLessAria: "Collapse categories"
    },
    ja: {
      tabs: { all: "すべて", deal: "🔥 特価・入門(¥200〜)", cert: "資格・試験", money: "お金・税金・法律",
              kit: "実務・事業キット", book: "電子書籍", comic: "漫画・ウェブトゥーン", fairy: "童話・語学", free: "無料お試し" },
      genres: { all: "すべて", comeback: "人生逆転", romance: "ロマンス", fantasy: "ファンタジー",
                thriller: "サスペンス・推理", life: "生活・実用" },
      genreAria: "漫画ジャンル別に見る",
      genreEmpty: "新作を近日公開予定",
      unit: "点",
      result: function (q, n) { return "「" + q + "」の検索結果 " + n + "点"; },
      nores: "条件に合う商品がありません。別の言葉や分類でお試しください。",
      more: "この分類をすべて見る →",
      lead: "分類ごとに並べました — 各分類の最新12点までを先に表示しています。下のボタンでその分類の全商品へ。",
      note: "最新 {shown}点を表示 · 全{total}点",
      tabsMore: "書籍分類一覧 ▼", tabsLess: "閉じる ▲",
      tabsMoreAria: "書籍分類を広げる", tabsLessAria: "書籍分類を閉じる"
    },
    zh: {
      tabs: { all: "全部", deal: "🔥 特價·入門(¥200起)", cert: "資格·考試", money: "理財·稅務·法律",
              kit: "實務·事業工具包", book: "電子書", comic: "漫畫（條漫）", fairy: "童話·外語", free: "免費試讀" },
      genres: { all: "全部", comeback: "逆襲人生", romance: "言情羅曼史", fantasy: "奇幻仙俠",
                thriller: "懸疑推理", life: "生活實戰" },
      genreAria: "漫畫類型",
      genreEmpty: "新作即將上線",
      unit: "件",
      result: function (q, n) { return "“" + q + "” 搜尋結果 " + n + " 件"; },
      nores: "沒有符合條件的商品，換個詞或分類試試。",
      more: "查看此分類全部 →",
      lead: "按分類為您整理 — 每類先顯示最新 12 件，按下方按鈕即可看該分類全部。",
      note: "先顯示 {shown} 件 · 共 {total} 件",
      tabsMore: "更多書籍分類 ▼", tabsLess: "收合 ▲",
      tabsMoreAria: "展開書籍分類", tabsLessAria: "收合書籍分類"
    }
  };

  /* 2026-12-22 — 광고 배너처럼 보이던 '거미줄 1줄 바'는 상단 3탭 네비게이션(📚 책·웹툰 | 🎮 게임 | 🔮 사주·운세, sub-modal.js 가 상단에 그림)으로 대체되어 더 이상 렌더링하지 않는다. */
  var FREE_HUB = {
    ko: { badge: "추천 · 무료 서비스", game: "🎮 무료 게임", luck: "🔮 무료 사주", book: "📖 무료 전자책", aria: "무료 바로가기",
          play: "https://korenart.kr/play/ko/", fortune: "https://korenart.kr/play/fortune/ko/" },
    en: { badge: "FREE · PICKS", game: "🎮 Free Games", luck: "🔮 Free Astrology", book: "📖 Free E-books", aria: "Free shortcuts",
          play: "https://korenart.kr/play/en/", fortune: "https://korenart.kr/play/fortune/en/" },
    ja: { badge: "無料・おすすめ", game: "🎮 無料ゲーム", luck: "🔮 無料占い", book: "📖 無料の電子書籍", aria: "無料ショートカット",
          play: "https://korenart.kr/play/ja/", fortune: "https://korenart.kr/play/fortune/ja/" },
    zh: { badge: "免費・推薦", game: "🎮 免費遊戲", luck: "🔮 免費命理", book: "📖 免費電子書", aria: "免費快捷入口",
          play: "https://korenart.kr/play/zh/", fortune: "https://korenart.kr/play/fortune/zh/" }
  };
  function webstripHtml(l) {
    var F = FREE_HUB[l] || FREE_HUB.ko;
    return '<nav class="webstrip" aria-label="' + F.aria + '">' +
      '<span class="webstrip__badge">' + F.badge + '</span>' +
      '<a class="webstrip__a" href="' + F.play + '">' + F.game + '</a>' +
      '<a class="webstrip__a" href="' + F.fortune + '" rel="noopener">' + F.luck + '</a>' +
      '<a class="webstrip__a" href="#catalog">' + F.book + '</a>' +
      '</nav>';
  }
  /* 카드의 '무료 보기 (광고 있음)' 버튼(span) → 카드 링크(PDP) 대신 무료 열람으로 이동 */
  function bindCardFree() {
    if (window.__cardFreeBound) return; window.__cardFreeBound = 1;
    document.addEventListener("click", function (e) {
      var el = e.target && e.target.closest ? e.target.closest("[data-card-free-href]") : null;
      if (!el) return;
      e.preventDefault(); e.stopPropagation();
      /* W151-73592 — '무료 보기'는 먼저 상세 페이지(PDP)로: 카드 링크(a[href]) 우선, 없을 때만 data-card-free-href */
      var __cardA = el.closest ? el.closest("a[href]") : null;
      var href = (__cardA && __cardA.getAttribute("href")) || el.getAttribute("data-card-free-href");
      if (href) window.location.href = href;
    }, true);
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Enter" && e.key !== " ") return;
      var el = e.target && e.target.closest ? e.target.closest("[data-card-free-href]") : null;
      if (!el) return;
      e.preventDefault(); e.stopPropagation();
      /* W151-73592 — '무료 보기'는 먼저 상세 페이지(PDP)로: 카드 링크(a[href]) 우선, 없을 때만 data-card-free-href */
      var __cardA = el.closest ? el.closest("a[href]") : null;
      var href = (__cardA && __cardA.getAttribute("href")) || el.getAttribute("data-card-free-href");
      if (href) window.location.href = href;
    }, true);
  }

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
    bindCardFree();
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

    var genreBar = document.getElementById("comicGenres");
    var genreEmpty = document.getElementById("comicGenreEmpty");
    if (!genreBar) {
      genreBar = document.createElement("div");
      genreBar.id = "comicGenres";
      genreBar.className = "comic-genres notranslate";
      genreBar.setAttribute("role", "tablist");
      genreBar.setAttribute("translate", "no");
      genreBar.hidden = true;
      grid.parentNode.insertBefore(genreBar, grid);
    }
    if (!genreEmpty) {
      genreEmpty = document.createElement("p");
      genreEmpty.id = "comicGenreEmpty";
      genreEmpty.className = "cgenre-empty notranslate";
      genreEmpty.setAttribute("translate", "no");
      genreEmpty.hidden = true;
      genreBar.parentNode.insertBefore(genreEmpty, genreBar.nextSibling);
    }

    function tabsOf(card) {
      var s = card.getAttribute("data-tabs") || "";
      var t = s ? s.split(/\s+/) : [];
      /* 2026-12-20 — comic 과 book 이 절대 겹치지 않게(전자책 탭에 웹툰 혼입 방지) */
      if (t.indexOf("comic") !== -1) t = t.filter(function (x) { return x !== "book"; });
      return t;
    }
    function genresOf(card) {
      var s = card.getAttribute("data-comic-genre") || "";
      return s ? s.split(/\s+/) : [];
    }
    function isTrial(c) { return c.classList.contains("card--trial") || c.hasAttribute("data-trial"); }
    var counts = { all: cards.filter(function (c) { return !isTrial(c); }).length };
    ORDER.forEach(function (k) {
      if (k === "all") return;
      counts[k] = 0;
      cards.forEach(function (c) { if (tabsOf(c).indexOf(k) !== -1) counts[k]++; });
    });

    /* 만화 장르별 카운트 — 카드의 data-comic-genre 를 그대로 센다 */
    var comicCards = cards.filter(function (c) { return tabsOf(c).indexOf("comic") !== -1; });
    var gcounts = { all: comicCards.length };
    GENRE_ORDER.forEach(function (g) { if (g !== "all") gcounts[g] = 0; });
    comicCards.forEach(function (c) {
      genresOf(c).forEach(function (g) { if (gcounts[g] !== undefined) gcounts[g]++; });
    });

    /* 분류별 쇼케이스 컨테이너 —「전체」 탭(검색어 없음)에서만 보인다 */
    var showcase = document.createElement("div");
    showcase.id = "catShowcase";
    showcase.className = "catshow";
    showcase.hidden = true;
    grid.parentNode.insertBefore(showcase, grid.nextSibling);

    var cur = "all";
    var genre = "all";
    var q = "";
    /* 2026-12-22 모바일(≤720px) 분류 바 1줄 접힘/펼침 — 맨 오른쪽 ▾/▴ 버튼, 분류 클릭 이동 후 자동 접힘 */
    var narrowMq = window.matchMedia ? window.matchMedia("(max-width:720px)") : null;
    var tabsExpanded = false;

    function isNarrow() { return narrowMq ? narrowMq.matches : (window.innerWidth <= 720); }
    function tabButtons() { return Array.prototype.slice.call(nav.querySelectorAll("button[data-tab]")); }

    function buildNav() {
      var html = ORDER.map(function (k) {
        if (k !== "all" && !counts[k]) return "";
        return '<button type="button" class="mtab" role="tab" data-tab="' + k + '" aria-selected="' +
          (cur === k ? "true" : "false") + '">' + T.tabs[k] + "<em>" + counts[k] + "</em></button>";
      }).join("");
      var tgLabel = (T && T.tabsMore) || "서적 분류 더보기 ▼";
      html += '<button type="button" class="mtabs__toggle" data-mtabs-toggle="1" aria-expanded="false" aria-controls="maintabs">' + tgLabel + '</button>';
      nav.innerHTML = html;
      var tg = nav.querySelector(".mtabs__toggle");
      if (tg) {
        tg.setAttribute("aria-label", (T && T.tabsMoreAria) || (lang === "ko" ? "분류 더보기" : lang === "ja" ? "カテゴリを広げる" : lang === "zh" ? "展開分類" : "More categories"));
      }
    }

    function layoutTabs() {
      var btns = tabButtons();
      var toggle = nav.querySelector(".mtabs__toggle");
      if (!toggle) return;
      if (isNarrow()) {
        toggle.style.display = "";
        toggle.textContent = tabsExpanded ? ((T && T.tabsLess) || "접기 ▲") : ((T && T.tabsMore) || "서적 분류 더보기 ▼");
        toggle.setAttribute("aria-label", tabsExpanded ? ((T && T.tabsLessAria) || "서적 분류 접기") : ((T && T.tabsMoreAria) || "서적 분류 더보기"));
        toggle.setAttribute("aria-expanded", tabsExpanded ? "true" : "false");
      } else {
        toggle.style.display = "none";
        btns.forEach(function (b) { b.classList.remove("mtab--off"); });
        nav.classList.remove("is-collapsed", "is-open");
        return;
      }
      if (tabsExpanded) {
        nav.classList.remove("is-collapsed"); nav.classList.add("is-open");
        btns.forEach(function (b) { b.classList.remove("mtab--off"); });
        return;
      }
      nav.classList.remove("is-open"); nav.classList.add("is-collapsed");
      btns.forEach(function (b) { b.classList.remove("mtab--off"); });
      /* 한 줄에 들어가는 만큼만 노출 (토글 버튼 자리 제외) — 활성 탭은 항상 보이게 */
      var cs = window.getComputedStyle(nav);
      var gap = parseFloat(cs.columnGap || cs.gap) || 6;
      var avail = nav.clientWidth - toggle.offsetWidth - gap - 2;
      var widths = btns.map(function (b) { return b.getBoundingClientRect().width; });
      var visible = [], used = 0;
      for (var i = 0; i < btns.length; i++) {
        var add = (visible.length ? gap : 0) + widths[i];
        if (used + add > avail) break;
        visible.push(i); used += add;
      }
      var active = nav.querySelector('button[data-tab][aria-selected="true"]');
      var ai = active ? btns.indexOf(active) : -1;
      if (ai >= 0 && visible.indexOf(ai) === -1) {
        while (visible.length > 1 && used + gap + widths[ai] > avail) {
          var d = visible.pop();
          used -= widths[d] + (visible.length ? gap : 0);
        }
        if (used + (visible.length ? gap : 0) + widths[ai] <= avail) { visible.push(ai); visible.sort(function (a, b) { return a - b; }); }
      }
      btns.forEach(function (b, idx) { if (visible.indexOf(idx) === -1) b.classList.add("mtab--off"); });
    }

    function collapseTabs() { tabsExpanded = false; layoutTabs(); }

    function buildGenres() {
      var G = T.genres || L.ko.genres;
      genreBar.setAttribute("aria-label", T.genreAria || L.ko.genreAria);
      genreBar.innerHTML = GENRE_ORDER.map(function (g) {
        return '<button type="button" class="cgenre" role="tab" data-genre="' + g + '" aria-selected="' +
          (genre === g ? "true" : "false") + '">' + G[g] + "<em>" + (gcounts[g] || 0) + "</em></button>";
      }).join("");
    }

    function syncGenreBar() {
      var show = (cur === "comic");
      if (show && !genreBar.childNodes.length) buildGenres();
      if (genreBar.hidden === show) genreBar.hidden = !show;
      if (genreEmpty && !show) genreEmpty.hidden = true;
      Array.prototype.forEach.call(genreBar.querySelectorAll("button[data-genre]"), function (b) {
        b.setAttribute("aria-selected", b.getAttribute("data-genre") === genre ? "true" : "false");
      });
    }

    function buildShowcase() {
      if (showcase.childNodes.length) return;
      var S = T;
      var html = '<p class="catshow__lead">' + S.lead + '</p>';
      SHOW_ORDER.forEach(function (k) {
        var list = cards.filter(function (c) {
          return !isTrial(c) && tabsOf(c).indexOf(k) !== -1;
        });
        if (!list.length) return;
        var n = list.length;
        var take = list.slice(0, SHOW_LIMIT);
        html += '<section class="catshow__sec" data-shw="' + k + '" aria-labelledby="shw-' + k + '">' +
          '<div class="catshow__head"><h2 class="catshow__title" id="shw-' + k + '">' + T.tabs[k] + '<em>' + n + T.unit + '</em></h2>' +
          '<p class="catshow__note">' + S.note.replace('{shown}', take.length).replace('{total}', n) + '</p></div>' +
          '<div class="catshow__grid">' + take.map(function (c) {
            var k2 = c.cloneNode(true);
            k2.classList.remove("mhide");
            k2.classList.remove("min");
            return k2.outerHTML;
          }).join("") + '</div>' +
          '<button type="button" class="catshow__more" data-tab-open="' + k + '">' + S.more +
          ' <span>' + T.tabs[k] + ' ' + n + T.unit + '</span></button>' +
          '</section>';
      });
      showcase.innerHTML = html;
    }

    function apply(animate) {
      var qq = q.trim().toLowerCase();
      var showAll = (cur === "all") && !qq;
      if (showAll) buildShowcase();
      showcase.hidden = !showAll;
      grid.hidden = showAll;
      var shown = 0;
      cards.forEach(function (c) {
        var ok = (cur === "all") ? !isTrial(c) : (tabsOf(c).indexOf(cur) !== -1);
        if (ok && cur === "comic" && genre !== "all") ok = genresOf(c).indexOf(genre) !== -1;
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
      var gempty = !!(cur === "comic" && genre !== "all" && shown === 0);
      if (emptyEl) emptyEl.hidden = gempty || shown > 0;
      if (genreEmpty) {
        genreEmpty.hidden = !gempty;
        if (gempty) genreEmpty.textContent = T.genreEmpty || L.ko.genreEmpty;
      }
      if (countEl) {
        if (qq) countEl.textContent = T.result(q.trim(), shown);
        else countEl.textContent = T.tabs[cur] + " " + shown + T.unit;
      }
      Array.prototype.forEach.call(nav.querySelectorAll("button[data-tab]"), function (b) {
        b.setAttribute("aria-selected", b.getAttribute("data-tab") === cur ? "true" : "false");
      });
    }

    /* ---- sticky 헤더 높이 측정 + 첫 번째 책 맨 위로 스크롤 ---- */
    function topbarH() {
      return header ? Math.round(header.getBoundingClientRect().height) : 0;
    }
    function stickyExtraH() {
      var h = 0;
      var cs = window.getComputedStyle ? window.getComputedStyle(nav) : null;
      if (cs && (cs.position === "sticky" || cs.position === "fixed")) h += Math.round(nav.getBoundingClientRect().height);
      if (cur === "comic" && genreBar && !genreBar.hidden) {
        var cs2 = window.getComputedStyle ? window.getComputedStyle(genreBar) : null;
        if (cs2 && (cs2.position === "sticky" || cs2.position === "fixed")) h += Math.round(genreBar.getBoundingClientRect().height);
      }
      return h;
    }
    function firstVisibleCard() {
      if (!showcase.hidden) {
        var sc = showcase.querySelector("a.card");
        if (sc) return sc;
      }
      for (var i = 0; i < cards.length; i++) {
        if (!cards[i].classList.contains("mhide")) return cards[i];
      }
      return null;
    }
    /* 카드 등장 애니메이션(translateY 6px)에 흔들리지 않는 레이아웃 기준 문서 위치 */
    function absTop(el) {
      var y = 0, n = el;
      while (n) { y += n.offsetTop || 0; n = n.offsetParent; }
      return y;
    }
    function scrollToFirst(smooth) {
      var target = firstVisibleCard();
      if (!target) target = document.getElementById("catalog");
      if (!target) return;
      var y = Math.round(absTop(target) - topbarH() - stickyExtraH() - 12);
      if (y < 0) y = 0;
      try { window.scrollTo({ top: y, left: 0, behavior: smooth ? "smooth" : "auto" }); }
      catch (e) { window.scrollTo(0, y); }
    }

    function setTab(k, animate) {
      if (ORDER.indexOf(k) === -1) k = "all";
      cur = k;
      if (cur !== "comic") genre = "all";
      syncGenreBar();
      apply(animate !== false);
      syncHdr();
    }

    nav.addEventListener("click", function (e) {
      var tg = e.target && e.target.closest ? e.target.closest("button[data-mtabs-toggle]") : null;
      if (tg) { tabsExpanded = !tabsExpanded; layoutTabs(); syncHdr(); return; }
      var b = e.target && e.target.closest ? e.target.closest("button[data-tab]") : null;
      if (!b) return;
      setTab(b.getAttribute("data-tab"), true);
      /* 분류 클릭으로 이동하면 모바일 분류 바는 다시 1줄 접힘 */
      collapseTabs(); syncHdr();
      scrollToFirst(true);
    });

    genreBar.addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("button[data-genre]") : null;
      if (!b) return;
      genre = b.getAttribute("data-genre") || "all";
      syncGenreBar();
      apply(true);
      collapseTabs(); syncHdr();
    });

    showcase.addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("button[data-tab-open]") : null;
      if (!b) return;
      var k = b.getAttribute("data-tab-open");
      if (ORDER.indexOf(k) === -1) return;
      setTab(k, true);
      collapseTabs(); syncHdr();
      scrollToFirst(true);
    });

    if (search) {
      var timer = null;
      search.addEventListener("input", function () {
        clearTimeout(timer);
        timer = setTimeout(function () {
          q = search.value || "";
          if (q.trim() && cur !== "all") { cur = "all"; genre = "all"; syncGenreBar(); }
          apply(true);
        }, 100);
      });
    }

    /* 뒤로 가기 / 북마크로 들어온 해시(#cert · #biz · #kit · #comic …) → 해당 분류 탭 + 첫 책으로 */
    function goHash(hash) {
      var h = String(hash || "").replace(/^#/, "").split("?")[0].toLowerCase();
      if (!h || h.indexOf("/") === 0) return false;
      var k = HASH_TAB[h];
      if (!k) return false;
      setTab(k, false);
      window.setTimeout(function () { scrollToFirst(false); }, 40);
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
      if (genreBar && !genreBar.hidden) {
        var gh = Math.round(genreBar.getBoundingClientRect().height);
        if (gh > 0) document.documentElement.style.setProperty("--cgenre-h", gh + "px");
      } else {
        document.documentElement.style.setProperty("--cgenre-h", "0px");
      }
    }

    buildNav();
    buildGenres();
    syncGenreBar();
    apply(false);
    syncHdr();
    layoutTabs();
    if (narrowMq) {
      if (narrowMq.addEventListener) narrowMq.addEventListener("change", function () { layoutTabs(); syncHdr(); });
      else if (narrowMq.addListener) narrowMq.addListener(function () { layoutTabs(); syncHdr(); });
    }
    window.addEventListener("resize", function () { layoutTabs(); syncHdr(); });
    window.addEventListener("load", function () { layoutTabs(); syncHdr(); });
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
