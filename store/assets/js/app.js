/* KORENART PRESS — four-language storefront runtime */
(function () {
  "use strict";

  var STORE = window.STORE;
  var UI = STORE.ui;
  var LANGS = ["kr", "en", "jp", "cn"];
  var HTML_LANG = { kr: "ko", en: "en", jp: "ja", cn: "zh-Hant" };
  var META = {
    kr: {
      title: "전체 581종 · 한국어 188종 · 웹 바로보기 301종 — KORENART PRESS | 가입 없이 무료 열람 → 이메일 +1장 · 미션 +5장 · 전하기 +1장 · 친구 가입 +3장",
      desc: "전체 581종(한국어 188종 · 웹 바로보기 301종) — 실무 키트·전자책·명작 동화·생활회화·자격증 수험서·취미. 가입 없이 무료 열람 → 이메일 +1장 · 미션 +5장 · 전하기 +1장 · 친구 가입 +3장. 무료 7종(0원)은 회원가입 없이 바로. 런칭 특가 2,900원부터."
    },
    en: {
      title: "All 581 titles · Korean 188 · Web-readable 301 | KORENART PRESS — Free reading with no sign-up → Email +1 · Mission +5 · Share +1 · Friend signup +3",
      desc: "All 581 titles across 7 languages (Korean 188 · Web-readable 301): business kits, practical e-books, audio fairy tales, exam prep and hobby titles. Free reading with no sign-up → Email +1 · Mission +5 · Share +1 · Friend signup +3. 7 free samples at $0; paid titles from $2.99."
    },
    jp: {
      title: "全体581点 · 韓国語188点 · ウェブで読める301点 | KORENART PRESS — 登録なしで無料閲覧 → メール +1枚 · ミッション +5枚 · シェア +1枚 · 友だち登録 +3枚",
      desc: "全体581点（韓国語188点・ウェブで読める301点）— 実務キット・電子書籍・名作童話・会話・資格対策・趣味。登録なしで無料閲覧 → メール +1枚 · ミッション +5枚 · シェア +1枚 · 友だち登録 +3枚。無料7点（0円）もすぐ、有料は¥300台から。"
    },
    cn: {
      title: "全站581件 · 韓語188件 · 網頁直接看301件 | KORENART PRESS — 免註冊免費閱讀 → 電子郵件 +1 張 · 任務 +5 張 · 分享 +1 張 · 好友註冊 +3 張",
      desc: "全站581件（韓語188件・網頁直接看301件）：實務工具包、實用電子書、有聲童話、資格考試與興趣資料。免註冊免費閱讀 → 電子郵件 +1 張 · 任務 +5 張 · 分享 +1 張 · 好友註冊 +3 張。3 份免費試讀 $0，付費商品 $2.99 起。"
    }
  };

  var TAB_ORDER = ["all", "deal", "cert", "money", "kit", "book", "comic", "fairy", "free"];
  var TABS = {
    kr: { all: "전체", deal: "🔥 특가/입문(990원~)", cert: "자격증/수험", money: "재테크/세금/법률",
          kit: "실무/사업 키트", book: "전자책", comic: "만화(웹툰)", fairy: "동화/어학", free: "무료 체험", unit: "종" },
    en: { all: "All", deal: "🔥 Deals & starters (from $0.99)", cert: "Exam prep", money: "Money · tax · law",
          kit: "Business tool kits", book: "E-books", comic: "Comics & Webtoons", fairy: "Tales & languages", free: "Free samples", unit: " titles" },
    jp: { all: "すべて", deal: "🔥 特価・入門(¥200〜)", cert: "資格・試験", money: "お金・税金・法律",
          kit: "実務・事業キット", book: "電子書籍", comic: "漫画・ウェブトゥーン", fairy: "童話・語学", free: "無料お試し", unit: "点" },
    cn: { all: "全部", deal: "🔥 特價·入門(¥200起)", cert: "資格·考試", money: "理財·稅務·法律",
          kit: "實務·事業工具包", book: "電子書", comic: "漫畫（條漫）", fairy: "童話·外語", free: "免費試讀", unit: " 件" }
  };
  var GENRE_ORDER = ["all", "comeback", "romance", "fantasy", "thriller", "life"];
  var SHOW_ORDER = ["cert", "money", "kit", "book", "comic", "fairy", "free"];
  var SHOW_LIMIT = 12;
  var SHOWCASE = {
    kr: { more: "이 분류 전체 보기 →",
          lead: "분류별로 골라 담았습니다 — 각 분류의 최신 12종까지 먼저 보여 드립니다. 맨 아래 버튼을 누르면 그 분류 전체로 넘어갑니다.",
          note: "최신 {shown}종 먼저 · 전체 {total}종" },
    en: { more: "See all in this category →",
          lead: "Picked by category — each section shows the first 12 titles. Tap the button at the bottom of a section to open the full category.",
          note: "First {shown} shown · {total} in all" },
    jp: { more: "この分類をすべて見る →",
          lead: "分類ごとに並べました — 各分類の最新12点までを先に表示しています。下のボタンでその分類の全商品へ。",
          note: "最新 {shown}点を表示 · 全{total}点" },
    cn: { more: "查看此分類全部 →",
          lead: "按分類為您整理 — 每類先顯示最新 12 件，按下方按鈕即可看該分類全部。",
          note: "先顯示 {shown} 件 · 共 {total} 件" }
  };
  var GENRES = {
    kr: { all: "전체", comeback: "인생역전", romance: "로맨스", fantasy: "판타지", thriller: "스릴러·미스터리", life: "생활·실전",
          aria: "만화 장르별 보기", empty: "곧 신작 업데이트 예정" },
    en: { all: "All", comeback: "Comeback", romance: "Romance", fantasy: "Fantasy", thriller: "Thriller & Mystery", life: "Life & Practical",
          aria: "Comic genres", empty: "New titles coming soon" },
    jp: { all: "すべて", comeback: "人生逆転", romance: "ロマンス", fantasy: "ファンタジー", thriller: "サスペンス・推理", life: "生活・実用",
          aria: "漫画ジャンル別に見る", empty: "新作を近日公開予定" },
    cn: { all: "全部", comeback: "逆襲人生", romance: "言情羅曼史", fantasy: "奇幻仙俠", thriller: "懸疑推理", life: "生活實戰",
          aria: "漫畫類型", empty: "新作即將上線" }
  };
  var STATIC_POOL = { ko: [], en: [], ja: [], zh: [] };
  var staticReady = false;

  var state = { lang: "en", tab: "all", genre: "all", q: "", open: null };
  var CARD_LBL = {
    kr: { free: '<b class="cb__t">무료 보기</b><small class="cb__s">(광고 있음)</small>', buy: '<b class="cb__t">구매하기</b><small class="cb__s">(광고 없음)</small>' },
    en: { free: '<b class="cb__t">Read Free</b><small class="cb__s">(with ads)</small>', buy: '<b class="cb__t">Buy Now</b><small class="cb__s">(ad-free)</small>' },
    jp: { free: '<b class="cb__t">無料で見る</b><small class="cb__s">(広告あり)</small>', buy: '<b class="cb__t">購入する</b><small class="cb__s">(広告なし)</small>' },
    cn: { free: '<b class="cb__t">免費閱讀</b><small class="cb__s">(含廣告)</small>', buy: '<b class="cb__t">購買</b><small class="cb__s">(無廣告)</small>' }
  };

  /* ------------------------------------------------ helpers */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function t(key) { return (UI[state.lang] && UI[state.lang][key]) || UI.en[key] || key; }
  function pick(obj) {
    if (!obj) return "";
    return obj[state.lang] || obj.en || obj.kr || "";
  }
  function storeLabel(store) {
    return { littly: "Littly", payhip: "Payhip", booth: "BOOTH", whop: "Whop", pocketsflow: "Pocketsflow", free: "" }[store] || store;
  }
  function storeNote(store) {
    return (UI[state.lang] && UI[state.lang]["buy_note_" + store]) || UI.en["buy_note_" + store] || t("buy_note_payhip");
  }
  function storeCta(store) {
    return (UI[state.lang] && UI[state.lang]["buy_on_" + store]) || UI.en["buy_on_" + store] || t("buy_on_payhip");
  }
  function priceFor(p, lang) {
    var price = p.price || {};
    if (price[lang]) return price[lang];
    if (lang === "jp" && p.buy && p.buy.jp && p.buy.jp.store === "payhip") return price.en || "";
    return price.en || price.kr || "";
  }
  function langChips(p) {
    return LANGS.map(function (l) {
      var on = p.langs.indexOf(l) !== -1;
      return '<span class="tag' + (on ? " tag--on" : "") + '">' + l.toUpperCase() + "</span>";
    }).join("");
  }
  function kwChips(p, n) {
    var kws = (p.kw && (p.kw[state.lang] || p.kw.en)) || [];
    return kws.slice(0, n || 3).map(function (k) {
      return '<span class="kwchip">' + esc(k) + "</span>";
    }).join("");
  }
  function langsText(p) {
    return p.langs.map(function (l) { return STORE.langName[l]; }).join(" · ");
  }


  /* ------------------------------------------------ static pool (자격증·어학·신규 분야 정적 카드) */
  var LANG_SEG2 = { kr: "ko", en: "en", jp: "ja", cn: "zh" };
  function collectStatic() {
    if (staticReady) return;
    staticReady = true;
    $$("#staticPool a.card[data-lang]").forEach(function (a) {
      var lg = a.getAttribute("data-lang");
      if (!STATIC_POOL[lg]) return;
      var seen = false;
      STATIC_POOL[lg].forEach(function (x) { if (x.href === a.getAttribute("href")) seen = true; });
      if (seen) return;
      STATIC_POOL[lg].push({
        href: a.getAttribute("href"),
        html: a.outerHTML,
        tabs: (a.getAttribute("data-tabs") || "").split(/\s+/).filter(Boolean),
        genres: (a.getAttribute("data-comic-genre") || "").split(/\s+/).filter(Boolean),
        text: (a.textContent || "").toLowerCase()
      });
    });
  }
  function currentStatic() { return STATIC_POOL[LANG_SEG2[state.lang]] || []; }
  function tabsOfProduct(p) {
    var t;
    if (p.tabs && p.tabs.length) t = p.tabs.slice();
    else if (p.cat === "comic") t = ["comic"];
    else if (p.cat === "free") t = ["free"];
    else if (p.cat === "kit" || p.cat === "hitkit") t = ["kit"];
    else if (p.cat === "fairy" || p.cat === "conv") t = ["fairy"];
    else t = ["book"];
    /* 2026-12-20 — 웹툰(comic) 카드에 book 이 겹쳐 '전자책' 탭에 만화가 섞이던 버그 방지 */
    if (t.indexOf("comic") !== -1) t = t.filter(function (x) { return x !== "book"; });
    return t;
  }
  function productHay(p) {
    var hay = [p.id];
    LANGS.forEach(function (l) {
      if (p.title && p.title[l]) hay.push(p.title[l]);
      if (p.sub && p.sub[l]) hay.push(p.sub[l]);
      if (p.hook && p.hook[l]) hay.push(p.hook[l]);
      if (p.inside && p.inside[l]) hay.push(p.inside[l].join(" "));
    });
    return hay.join(" ").toLowerCase();
  }

  /* ------------------------------------------------ language */
  /* 언어 버튼은 이 페이지의 문구를 번역으로 갈아끼우는 대신, 각 나라 원어민 전용 스토어 페이지로 이동한다.
     (/store/ko/ · /store/en/ · /store/ja/ · /store/zh/) — 아래 setLang은 ?lang= · ?q= · #/p/ 딥링크 · 봇 등
     리다이렉트 없이 이 동적 페이지를 그려야 할 때만 쓰인다. */
  var LANG_SEG_PAGE = { kr: "ko", en: "en", jp: "ja", cn: "zh" };
  function queryLang() {
    var raw = null;
    try { raw = new URLSearchParams(location.search).get("lang"); } catch (e) {}
    if (!raw) return null;
    var l = String(raw).toLowerCase().replace(/_/g, "-");
    if (l === "ko" || l === "kr") return "kr";
    if (l === "ja" || l === "jp") return "jp";
    if (l === "zh" || l === "cn" || l.indexOf("zh-") === 0) return "cn";
    if (l === "en" || l.indexOf("en-") === 0) return "en";
    return null;
  }
  function detectLang() {
    var q = queryLang();
    if (q) return q;
    var saved = null;
    try { saved = localStorage.getItem("solobiz.lang"); } catch (e) {}
    if (saved && LANGS.indexOf(saved) !== -1) return saved;
    var list = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || "en"];
    for (var i = 0; i < list.length; i++) {
      var l = String(list[i] || "").toLowerCase().replace(/_/g, "-");
      if (l === "ko" || l.indexOf("ko-") === 0) return "kr";
      if (l === "ja" || l.indexOf("ja-") === 0) return "jp";
      if (l === "zh" || l.indexOf("zh-") === 0) {
        if (l === "zh" || l.indexOf("hant") !== -1 || /-(tw|hk|mo)(-|$)/.test(l)) return "cn";
        continue;
      }
      if (l === "en" || l.indexOf("en-") === 0) return "en";
    }
    return "en";
  }
  function gotoLangPage(lang) {
    var seg = LANG_SEG_PAGE[lang] || "en";
    location.href = "/store/" + seg + "/";
  }

  function setLang(lang, opts) {
    if (LANGS.indexOf(lang) === -1) return;
    state.lang = lang;
    try { localStorage.setItem("solobiz.lang", lang); } catch (e) {}
    document.documentElement.setAttribute("lang", HTML_LANG[lang]);
    renderPasses();
    $$("[data-kr-only]").forEach(function (el) { el.style.display = (state.lang === "kr") ? "" : "none"; });
    var m = META[lang] || META.en;
    document.title = m.title;
    [["meta[name=description]", m.desc],
     ["meta[property='og:title']", m.title],
     ["meta[property='og:description']", m.desc]].forEach(function (pair) {
      var el = document.querySelector(pair[0]);
      if (el) el.setAttribute("content", pair[1]);
    });
    $$(".lang").forEach(function (b) {
      b.setAttribute("aria-pressed", b.dataset.lang === lang ? "true" : "false");
    });
    $$("[data-i18n]").forEach(function (el) {
      var key = el.dataset.i18n;
      if (key === "offer_short") { el.textContent = STORE.offer[lang] || STORE.offer.en; return; }
      el.textContent = t(key);
    });
    var ph = $("#search");
    if (ph) ph.setAttribute("placeholder", t("search_ph"));
    renderStats();
    renderTop();
    renderTop3();
    renderFree();
    renderBundles();
    renderChips();
    renderGenreBar();
    renderGrid();
    renderStoreLinks();
    if (state.open) openProduct(state.open, true);
    try { document.dispatchEvent(new CustomEvent("solobiz:lang", { detail: { lang: lang } })); } catch (e) {}
    if (!opts || !opts.silent) {
      var url = new URL(location.href);
      if (state.open) url.hash = "#/p/" + state.open; else if (url.hash.indexOf("#/p/") === 0) url.hash = "";
      history.replaceState(null, "", url.toString());
    }
  }

  /* ------------------------------------------------ static blocks */
  /* 정적 카드 섹션(#cert·#career·#new-kit)을 현재 언어 판만 남기고 거른다.
     한국어면 p/ko/ 책만, English면 p/en/ 책만 — 그 언어 책이 없는 섹션은 통째로 숨긴다. */
  var LANG_SEG = { kr: "ko", en: "en", jp: "ja", cn: "zh" };
  function filterStatic() {
    var seg = LANG_SEG[state.lang] || "ko";
    $$("[data-lang-section]").forEach(function (sec) {
      var shown = 0;
      $$("a.card[data-lang]", sec).forEach(function (a) {
        var on = a.getAttribute("data-lang") === seg;
        a.classList.toggle("lang-hide", !on);
        if (on) a.removeAttribute("hidden"); else a.setAttribute("hidden", "");
        if (on) shown++;
      });
      sec.classList.toggle("lang-hide", shown === 0);
    });
  }

  /* 정적 섹션의 머리말 — 한국어는 HTML 원문 그대로, 다른 언어는 그 언어 책만 있는 짧은 머리말로 바꿔 끼운다 */
  var HEADS = {
    en: {
      cert: {
        badge: "NEW · 7 English exam sets",
        h2: "🎓 2027 exam prep — CompTIA A+ 220-1201 · CompTIA A+ 220-1202 · CompTIA Security+ SY0-801 · CompTIA Network+ N10-009 · AWS CLF-C02 · AWS SAA-C03 · AWS AIF-C01",
        p: "Each set is a study-guide PDF plus a practice test that runs in any browser — no install, no account — at US$4.99. The Korean and Japanese exam sets switch with the language buttons above.",
        note: "Free cheat sheets and 15-question practice test samples for these exams are on the <a href=\"free/\">free page</a>."
      }
    },
    cn: {
      career: {
        badge: "NEW · 中文圈 語言·考試 1 號",
        h2: "🎧 語言·考試 — 2027 多益 TOEIC 850+ 金色證書實戰（繁體中文版）",
        p: "繁體中文講解、英文練題的多益 850 備考組合：A4 本冊 PDF 63 頁＋A5 大字版 143 頁＋EPUB＋離線 HTML 閱讀器＋英文原聲 MP3 37 軌＋離線模擬考 100 題，定價 US$14.99 → 上市優惠 US$4.99（約 NT$160）。手機・平板・電腦全裝置皆可讀。韓語·英語·日語的考試資料與此卡一起切換語言按鈕即可看到。",
        note: "這套教材的 15 題 模擬考 體驗版與考前速記表可在<a href=\"free/\">免費頁</a>直接下載。"
      }
    },
    jp: {
      cert: {
        badge: "NEW · 日本語 3点",
        h2: "🎓 2027 資格対策 — 基本情報技術者（FE）・危険物取扱者 乙種4類（乙4）・ITパスポート",
        p: "公式の出題範囲に合わせたテキストPDFと、インストール不要でブラウザだけで解けるオフライン模擬試験。各¥500。韓国語・英語の資格対策は上の言語ボタンで切り替わります。",
        note: "これらの試験の無料チートシートと模擬試験 15問のお試しは<a href=\"free/\">無料ページ</a>で受け取れます。"
      }
    }
  };
  var headOrig = {};
  function renderStaticHeads() {
    $$("[data-lang-section]").forEach(function (sec) {
      var head = sec.querySelector(".sectionhead");
      if (!head) return;
      var note = sec.querySelector(".launchnote");
      if (!headOrig[sec.id]) headOrig[sec.id] = { head: head.innerHTML, note: note ? note.innerHTML : null };
      var pack = (state.lang !== "kr" && HEADS[state.lang]) ? HEADS[state.lang][sec.id] : null;
      if (!pack) {
        head.innerHTML = headOrig[sec.id].head;
        if (note && headOrig[sec.id].note !== null) note.innerHTML = headOrig[sec.id].note;
        return;
      }
      head.innerHTML = '<span class="launchtag">' + pack.badge + "</span><h2>" + pack.h2 + "</h2><p>" + pack.p + "</p>";
      if (note && pack.note) note.innerHTML = pack.note;
    });
  }

  function renderStats() {
    var langs = 4;
    var n = STORE.products.length + currentStatic().length;
    $("#stats").innerHTML =
      "<li><b>" + n + "</b>" + esc(t("stat_products")) + "</li>" +
      "<li><b>" + langs + "</b>" + esc(t("stat_langs")) + "</li>" +
      "<li><b>5</b>" + esc(t("stat_stores")) + "</li>";
  }

  function renderBundles() {
    var bg = $("#bundlegrid");
    if (!bg) return;   /* 묶음팩 섹션은 2026-12-20 판매 옵션 단순화(단독 결제·월간·연간)로 제거됨 */
    bg.innerHTML = STORE.bundles.map(function (b, i) {
      return '<article class="bundle' + (i === 0 ? " bundle--accent" : "") + '">' +
        '<div class="bundle__price"><b>' + (b.krw ? esc(b.krw) : "$" + b.usd) + "</b><small>$" + b.usd + " USD \u00b7 Payhip</small></div>" +
        "<h3>" + esc(pick(b.title)) + "</h3>" +
        "<p>" + esc(pick(b.sub)) + "</p>" +
        '<span class="save">' + esc(pick(b.save)) + "</span>" +
        '<a class="btn btn--primary btn--sm" target="_blank" rel="noopener" href="' + b.url + '">' +
        esc(t("bundle_buy")) + "</a>" +
        "</article>";
    }).join("");
  }

  /* 구독(#passes) — 한국어판은 HTML에 그대로 있고(색인용), 다른 언어는 아래 문안으로 바꿔 끼운다.
     수량: 구독 도서관 180종(유료 전권, members/library-data.js 기준) — 카탈로그 + 정적 카드 전부 포함. */
  var passesOrig = null;
  var PASSES = {"en":"<div class=\"sectionhead\"><h2>How it works — read free, go ad-free, play</h2><p>Everything grouped by what it does: ① free reading &amp; keeping, ② ad-free reading (subscription or single purchase), ③ the GAMEOK playground.</p></div>\n<div class=\"bundlegrid uxhub\">\n<article class=\"bundle uxblk uxblk--free\" id=\"free-guide\"><span class=\"save save--soft\">① Free reading &amp; keeping</span>\n<h3>Free email sign-up: 1 book free · share with a friend: +1 (max 2/day) · friend signup: +3 more</h3><p>Sign up with your email to open one book free and keep your passes in your account for good. Send your link to a friend → +1 free book each time (max 2 a day); your friend signs up by email → +3 more.</p>\n<a class=\"btn btn--primary btn--sm\" href=\"/store/member/en/\">📩 Sign up free &amp; pick 1 book</a></article>\n<article class=\"bundle bundle--accent uxblk uxblk--sub\" id=\"adfree-sub\"><span class=\"save\">② Ad-free reading</span>\n<div class=\"bundle__price\"><b>$2.99<small>/mo</small></b><small>USD · monthly · Polar · Apple Pay · Google Pay · card</small></div>\n<h3>Ad-free monthly — every ad and AI mission removed</h3><p>100% of display ads and AI missions removed across the site · every book opens with no lock · unlimited web &amp; app · 1 e-book PDF & EPUB to keep each month (annual: 1 bonus right away + 1 every month) · cancel anytime.</p>\n<a class=\"btn btn--primary btn--sm\" rel=\"noopener\" target=\"_blank\" href=\"https://buy.polar.sh/polar_cl_6jAmt1eT2QlJoNCVTv3pDW6QeST0rcAgorGG61ed4GH\">Subscribe — $2.99/month</a>\n<a class=\"btn btn--ghost btn--sm\" rel=\"noopener\" href=\"https://payhip.com/KorenartTools\">Single titles on Payhip (USD)</a></article>\n<article class=\"bundle uxblk uxblk--play\" id=\"gameok\"><span class=\"save save--soft\">③ GAMEOK Playground</span>\n<h3>🎮 GAMEOK — 100% free games &amp; puzzles</h3><p>No sign-up: gomoku, sudoku and 1-minute quizzes. Play in the browser, or install it on your home screen and keep it free.</p>\n<a class=\"btn btn--primary btn--sm\" rel=\"noopener\" target=\"_blank\" href=\"https://korenart.kr/play/en/\">Open the playground →</a></article>\n</div>\n<p class=\"subnote\">There are four ways to pay — <b>ad-free monthly subscription ($2.99/mo · Polar · Apple Pay · Google Pay · card) · single-product checkout on Payhip (USD) · Whop annual pass ($39.00) · Whop monthly pass ($6.99)</b>. Every one of the 180 paid titles is in the passes, with no exception for future releases. <a href=\"https://payhip.com/KorenartTools\" rel=\"noopener\">Single titles on Payhip →</a> · <a href=\"https://whop.com/solobiz-tools/all-83-titles-annual-pass\" rel=\"noopener\">Whop annual pass →</a> · <a href=\"https://whop.com/solobiz-tools/monthly-drip-pass\" rel=\"noopener\">Whop monthly pass →</a></p>\n<p class=\"refundnote refundnote--full\"><b>No-refund notice</b>The annual pass opens all 180 paid titles the moment payment clears. No refund is available after payment once the files are viewed or downloaded, so please check the 4 free samples and the detail pages before you buy. The ad-free monthly subscription ($2.99/mo) and the monthly pass ($6.99/mo) can be cancelled any time.</p>","jp":"<div class=\"sectionhead\"><h2>ご利用案内 — 無料で読む・広告なしで読む・ひろば</h2><p>同じ機能ごとに一か所へまとめました。① 無料閲覧・保管 ② 広告なしで読む（月額サブスク・単品購入）③ GAMEOK ひろば。</p></div>\n<div class=\"bundlegrid uxhub\">\n<article class=\"bundle uxblk uxblk--free\" id=\"free-guide\"><span class=\"save save--soft\">① 無料閲覧・ずっと保管</span>\n<h3>メール登録で1冊無料 ＋ 友だちに送るたび＋1枚(1日最大2枚)・友だち登録で＋3枚</h3><p>メールを登録するだけで今すぐ1冊無料。友だちに送るたびに1枚ふえ（1日最大2枚）、友だちがメール登録（登録完了）するとさらに3枚ふえます。</p>\n<a class=\"btn btn--primary btn--sm\" href=\"/store/member/ja/\">💌 メール登録して1冊無料</a></article>\n<article class=\"bundle bundle--accent uxblk uxblk--sub\" id=\"adfree-sub\"><span class=\"save\">② 広告なしで読む</span>\n<div class=\"bundle__price\"><b>¥390<small>/月</small></b><small>JPY · 月額 · Polar · Apple Pay・Google Pay・カード</small></div>\n<h3>広告なし月額プラン — 広告とAIミッションをすべて解除</h3><p>サイト全体のディスプレイ広告とAIミッションを100%解除 · すべての本をロックなしで閲覧 · Web・アプリ無制限 · 毎月1冊の電子書籍 PDF・EPUB を保存ダウンロード（年額は登録直後ボーナス1冊＋毎月1冊） · いつでも解約可能。</p>\n<a class=\"btn btn--primary btn--sm\" rel=\"noopener\" target=\"_blank\" href=\"https://buy.polar.sh/polar_cl_6jAmt1eT2QlJoNCVTv3pDW6QeST0rcAgorGG61ed4GH\">月額サブスクに登録（¥390/月）</a>\n<a class=\"btn btn--ghost btn--sm\" rel=\"noopener\" href=\"https://solobiztools.booth.pm/\">単品購入は BOOTH で（¥・1回払い）</a></article>\n<article class=\"bundle uxblk uxblk--play\" id=\"gameok\"><span class=\"save save--soft\">③ GAMEOK ひろば</span>\n<h3>🎮 GAMEOK — 100% 無料ゲーム・パズル</h3><p>登録なしで五目並べ・数独・1分診断クイズ。ブラウザですぐ遊べて、ホーム画面に追加すればアプリのように無料で使えます。</p>\n<a class=\"btn btn--primary btn--sm\" rel=\"noopener\" target=\"_blank\" href=\"https://korenart.kr/play/ja/\">ひろばを開く →</a></article>\n</div>\n<p class=\"subnote\">お支払いは <b>広告なし月額サブスク（¥390/月・Polar・Apple Pay／Google Pay／カード）</b>と<b>BOOTH 単品購入（¥・日本国内決済）</b>の2通りです。月額プランはいつでも解約できます。</p>\n<p class=\"refundnote refundnote--full\"><b>返金について</b>デジタル商品の特性上、決済および閲覧・ダウンロード後の返金はできません。購入前に無料の試し読み・無料体験版で内容をご確認ください。</p>","cn":"<div class=\"sectionhead\"><h2>使用說明 — 免費閱讀 · 無廣告閱讀 · 遊樂場</h2><p>同類功能集中在一處：① 免費閱讀·永久保存 ② 無廣告閱讀（月費訂閱·單品買斷）③ GAMEOK 遊樂場。</p></div>\n<div class=\"bundlegrid uxhub\">\n<article class=\"bundle uxblk uxblk--free\" id=\"free-guide\"><span class=\"save save--soft\">① 免費閱讀·永久保存</span>\n<h3>填信箱免費 1 本 ＋ 傳給朋友多 1 張(每天最多 2 張)·朋友註冊再送 3 本</h3><p>用電子郵件註冊即可免費打開 1 本並永久保存。每傳一次多 1 張（每天最多 2 張），朋友完成電子郵件註冊再送 3 本。</p>\n<a class=\"btn btn--primary btn--sm\" href=\"/store/member/zh/\">💌 填信箱，免費領 1 本</a></article>\n<article class=\"bundle bundle--accent uxblk uxblk--sub\" id=\"adfree-sub\"><span class=\"save\">② 無廣告閱讀</span>\n<div class=\"bundle__price\"><b>US$2.99<small>/月</small></b><small>USD · 月費 · Polar · Apple Pay・Google Pay・信用卡</small></div>\n<h3>無廣告月費方案 — 移除全站廣告與 AI 任務</h3><p>100% 移除全站顯示廣告與 AI 任務 · 所有書籍免鎖定閱讀 · 網頁與 App 無限使用 · 每月可下載保存 1 本電子書 PDF・EPUB（年繳：訂閱即送 1 本＋每月 1 本） · 隨時取消。</p>\n<a class=\"btn btn--primary btn--sm\" rel=\"noopener\" target=\"_blank\" href=\"https://buy.polar.sh/polar_cl_6jAmt1eT2QlJoNCVTv3pDW6QeST0rcAgorGG61ed4GH\">訂閱無廣告月費方案（US$2.99/月）</a>\n<a class=\"btn btn--ghost btn--sm\" rel=\"noopener\" href=\"https://payhip.com/KorenartTools\">單本購買在 Payhip（USD・一次付清）</a></article>\n<article class=\"bundle uxblk uxblk--play\" id=\"gameok\"><span class=\"save save--soft\">③ GAMEOK 遊樂場</span>\n<h3>🎮 GAMEOK — 100% 免費遊戲·益智</h3><p>免註冊：五子棋、數獨、1 分鐘診斷測驗。瀏覽器直接玩，加到主畫面就能像 App 一樣免費使用。</p>\n<a class=\"btn btn--primary btn--sm\" rel=\"noopener\" target=\"_blank\" href=\"https://korenart.kr/play/zh/\">開啟遊樂場 →</a></article>\n</div>\n<p class=\"subnote\">付款方式有 <b>無廣告月費訂閱（US$2.99/月・Polar・Apple Pay／Google Pay／信用卡）</b>與<b>單品購買（Payhip・USD）</b>。月費方案可隨時取消。</p>\n<p class=\"refundnote refundnote--full\"><b>退款說明</b>數位商品一經付款與瀏覽／下載後恕不退款，購買前請先用免費試閱與免費體驗版確認內容。</p>"};
  function renderPasses() {
    var sec = $("#passes");
    if (!sec) return;
    var wrap = sec.querySelector(".wrap") || sec;
    if (passesOrig === null) passesOrig = wrap.innerHTML;
    /* 2026-12-21 — 4개국 모두 같은 3블록 허브(① 무료 열람·보관 ② 광고 없이 보기 ③ GAMEOK 놀이터) 구조 그대로 교체 */
    wrap.innerHTML = (state.lang === "kr") ? passesOrig : (PASSES[state.lang] || PASSES.en);
  }

  function renderChips() {
    var box = $("#chips");
    if (!box) return;
    var T = TABS[state.lang] || TABS.en;
    var prods = STORE.products;
    var stat = currentStatic();
    var counts = { all: prods.length + stat.length };
    TAB_ORDER.forEach(function (k) {
      if (k === "all") return;
      counts[k] = 0;
      prods.forEach(function (p) { if (tabsOfProduct(p).indexOf(k) !== -1) counts[k]++; });
      stat.forEach(function (c) { if (c.tabs.indexOf(k) !== -1) counts[k]++; });
    });
    box.hidden = false;
    box.innerHTML = TAB_ORDER.filter(function (k) { return k === "all" || counts[k] > 0; }).map(function (k) {
      return '<button class="chip" role="tab" data-tab="' + k + '" aria-selected="' + (state.tab === k) +
        '">' + esc(T[k]) + "<em>" + counts[k] + "</em></button>";
    }).join("");
  }

  /* 만화(웹툰) 세부 장르 필터 바 — 만화 탭일 때만 보인다. 카드의 data-comic-genre 로 즉시 거른다. */
  function renderGenreBar() {
    var box = $("#comicGenres");
    if (!box) return;
    var G = GENRES[state.lang] || GENRES.en;
    var show = (state.tab === "comic");
    box.hidden = !show;
    var em = $("#comicGenreEmpty");
    if (!show) { if (em) em.hidden = true; return; }
    var comic = currentStatic().filter(function (c) { return c.tabs.indexOf("comic") !== -1; });
    var counts = { all: comic.length };
    GENRE_ORDER.forEach(function (g) { if (g !== "all") counts[g] = 0; });
    comic.forEach(function (c) {
      (c.genres || []).forEach(function (g) { if (counts[g] !== undefined) counts[g]++; });
    });
    box.setAttribute("aria-label", G.aria || "");
    box.innerHTML = GENRE_ORDER.map(function (g) {
      return '<button type="button" class="cgenre" role="tab" data-genre="' + g + '" aria-selected="' +
        (state.genre === g ? "true" : "false") + '">' + esc(G[g]) + "<em>" + (counts[g] || 0) + "</em></button>";
    }).join("");
  }

  /* 분류/장르를 고르면 그 분류의 첫 번째 책 카드 맨 위로 — sticky 헤더(.topbar)+툴바+장르 바 아래 12px */
  function rootStickyH() {
    var h = 0;
    var hd = $(".topbar");
    if (hd) h += Math.round(hd.getBoundingClientRect().height);
    var tb = $(".toolbar");
    if (tb) {
      var cs = window.getComputedStyle ? window.getComputedStyle(tb) : null;
      if (cs && (cs.position === "sticky" || cs.position === "fixed")) h += Math.round(tb.getBoundingClientRect().height);
    }
    var gb = $("#comicGenres");
    if (gb && !gb.hidden) {
      var cs2 = window.getComputedStyle ? window.getComputedStyle(gb) : null;
      if (cs2 && (cs2.position === "sticky" || cs2.position === "fixed")) h += Math.round(gb.getBoundingClientRect().height);
    }
    return h;
  }
  function scrollToFirstCard(smooth) {
    var sc0 = document.getElementById("catShowcase");
    var first = (sc0 && !sc0.hidden) ? sc0.querySelector("a.card") : $("#grid a.card");
    if (!first) return;
    var ay = 0, n = first;
    while (n) { ay += n.offsetTop || 0; n = n.offsetParent; }
    var y = Math.round(ay - rootStickyH() - 12);
    if (y < 0) y = 0;
    try { window.scrollTo({ top: y, left: 0, behavior: smooth ? "smooth" : "auto" }); }
    catch (e) { window.scrollTo(0, y); }
  }

  /* 옛 catnav 호환(사용하지 않음) */
  window.solobizSetGroup = function () {};

  function visibleDynamic() {
    var q = state.q.trim().toLowerCase();
    return STORE.products.filter(function (p) {
      if (state.tab !== "all" && tabsOfProduct(p).indexOf(state.tab) === -1) return false;
      if (!q) return true;
      return productHay(p).indexOf(q) !== -1;
    });
  }
  function visibleStatic() {
    var q = state.q.trim().toLowerCase();
    return currentStatic().filter(function (c) {
      if (state.tab !== "all" && c.tabs.indexOf(state.tab) === -1) return false;
      if (state.tab === "comic" && state.genre !== "all" && (c.genres || []).indexOf(state.genre) === -1) return false;
      if (!q) return true;
      return c.text.indexOf(q) !== -1;
    });
  }

  function renderGrid() {
    var dyn = visibleDynamic();
    var stat = visibleStatic();
    var total = dyn.length + stat.length;
    var T = TABS[state.lang] || TABS.en;
    var q = state.q.trim();
    var countTxt = q ? ("\u201c" + q + "\u201d \u2014 " + total + T.unit) : (T[state.tab] + " " + total + T.unit);
    $("#count").textContent = countTxt;
    var gempty = !!(state.tab === "comic" && state.genre !== "all" && total === 0 && !q);
    $("#empty").hidden = gempty || total > 0;
    var ge = $("#comicGenreEmpty");
    if (ge) {
      ge.hidden = !gempty;
      if (gempty) ge.textContent = (GENRES[state.lang] || GENRES.en).empty;
    }
    var grid = $("#grid");
    var sc = document.getElementById("catShowcase");
    if (!sc) {
      sc = document.createElement("div");
      sc.id = "catShowcase";
      sc.className = "catshow";
      sc.hidden = true;
      grid.parentNode.insertBefore(sc, grid.nextSibling);
    }
    var showAll = (state.tab === "all") && !q;
    if (showAll) {
      var S = SHOWCASE[state.lang] || SHOWCASE.en;
      var allDyn = STORE.products;
      var allStat = currentStatic();
      var html = '<p class="catshow__lead">' + esc(S.lead) + '</p>';
      SHOW_ORDER.forEach(function (k) {
        var items = [];
        allDyn.forEach(function (p) { if (tabsOfProduct(p).indexOf(k) !== -1) items.push(cardHtml(p)); });
        allStat.forEach(function (c) { if (c.tabs.indexOf(k) !== -1) items.push(c.html); });
        if (!items.length) return;
        var n2 = items.length, take = items.slice(0, SHOW_LIMIT);
        html += '<section class="catshow__sec" data-shw="' + k + '" aria-labelledby="shw-' + k + '">' +
          '<div class="catshow__head"><h2 class="catshow__title" id="shw-' + k + '">' + esc(T[k]) + '<em>' + n2 + esc(T.unit) + '</em></h2>' +
          '<p class="catshow__note">' + esc(S.note.replace("{shown}", take.length).replace("{total}", n2)) + '</p></div>' +
          '<div class="catshow__grid">' + take.join("") + '</div>' +
          '<button type="button" class="catshow__more" data-tab-open="' + k + '">' + esc(S.more) +
          ' <span>' + esc(T[k]) + ' ' + n2 + esc(T.unit) + '</span></button>' +
          '</section>';
      });
      sc.innerHTML = html;
      sc.hidden = false;
      grid.hidden = true;
      return;
    }
    sc.hidden = true;
    grid.hidden = false;
    grid.innerHTML = dyn.map(cardHtml).join("") + stat.map(function (c) { return c.html; }).join("");
  }

  function detailHref(p) {
    /* 카드 표지·제목을 누르면 곧바로 상품 상세 페이지로 이동 (언어별 상세가 없으면 상품의 대표 언어 상세로) */
    var plat = { kr: "ko", en: "en", jp: "ja", cn: "zh" };
    var ls = p.langs || [];
    var l = state.lang;
    if (ls.indexOf(l) < 0) l = ls.indexOf("en") >= 0 ? "en" : (ls[0] || "kr");
    return "p/" + (plat[l] || "ko") + "/" + p.id + ".html";
  }
  function cardHtml(p) {
    var cover = p.cover[state.lang] || p.cover.en || p.cover.kr || "";
    var big = p.cover["big_" + state.lang] || p.cover.big_en || cover;
    var price = priceFor(p, state.lang);
    var isFree = p.cat === "free";
    var was = p.list_price ? (p.list_price[state.lang] || p.list_price.en || "") : "";
    var launch = !!p.launch;
    return '<a class="card' + (p.kind === 'kit' ? ' card--wide' : '') + (isFree ? ' card--free' : '') +
      (launch ? ' card--launch' : '') +
      '" href="' + detailHref(p) + '" data-id="' + p.id + '">' +
      '<span class="card__media"><img loading="lazy" src="' + esc(cover) + '" data-big="' + esc(big) +
      '" alt="' + esc(pick(p.title)) + '">' +
      '<span class="card__adflag' + (isFree ? ' card__adflag--free' : '') + '">' + esc(t(isFree ? "adfree_free" : "adfree_paid")) + "</span>" +
      '<span class="card__cat">' + esc(STORE.cats[p.cat][state.lang].label) + "</span>" +
      (isFree ? '<span class="badge-free">' + esc(t("free_badge")) + '</span>' : '') +
      (launch ? '<span class="badge-launch">' + esc(t("launch_badge")) + '</span>' : '') + '</span>' +
      '<span class="card__body">' +
      '<span class="card__langs">' + langChips(p) + "</span>" +
      '<span class="card__title">' + esc(pick(p.title)) + "</span>" +
      '<span class="card__sub">' + esc(pick(p.sub)) + "</span>" +
      '<span class="kwrow">' + kwChips(p, 2) + "</span>" +
      '<span class="card__foot"><span class="card__price">' +
      (was ? '<s class="price-was">' + esc(was) + '</s> ' : '') + esc(price) +
      "<small>" + esc(p.buy[state.lang] ? storeLabel(p.buy[state.lang].store) : (isFree ? t("free_badge") : "")) + "</small></span>" +
      "</span>" +
      '<span class="card__actions"><span class="card__btn card__btn--free" role="link" tabindex="0" data-card-free-href="https://korenart.kr/read/' + esc(p.id) + '/">' + (CARD_LBL[state.lang] || CARD_LBL.en).free + '</span>' +
      '<span class="card__btn card__btn--buy">' + (CARD_LBL[state.lang] || CARD_LBL.en).buy + "</span></span>" +
      "</span></a>";
  }


  /* ---------- 대표 3종 (메인 최상단, 2026-12-19) ---------- */
  var TOP3 = {
    kr: { h: "🔥 지금 가장 많이 찾는 대표 3종",
      small: "먼저 팔리는 셋 — 표지를 누르면 미리보기까지 바로",
      note: "유료 책은 배너 광고 없음 · 무료 책은 무료 · 광고 포함",
      items: [
        { slug: "ko/jeonse-defense-kr", cover: "jeonse-defense-kr-400x640-v2.webp", t: "2027 임대차·전세사기 방어·보증금 반환 실전 키트", s: "약 276쪽 (60화면) · 등기부 3분 해독·공시가격 126% 깡통전세·특약 15선·보증금 반환 72시간", p: "<s class=\"price-was\">정가 ₩24,000</s>₩4,900", free: false },
        { slug: "ko/kr-yearend-tax", cover: "kr-yearend-tax-400x640-v2.webp", t: "2027 연말정산·종합소득세·13월의 월급 절세 마스터 키트", s: "환급액 시뮬레이터 + 공제 50선 체크리스트 — 같은 연봉 148만원 vs 0원의 차이", p: "<s class=\"price-was\">정가 ₩24,000</s>₩4,900", free: false },
        { slug: "ko/toeic-850-free", cover: "toeic-850-free-kr-card-v2.webp?v=20261224w8", t: "TOEIC 850+ 실전 핵심 총정리 — 상시 무료판", s: "도표·도해 200개 · 패러프레이징 100쌍 · 하프테스트 100문항 · 듣기 MP3 35개 · 실전 모의고사 100문항 — 기간 제한 없는 상시 무료", p: "₩0", free: true }
      ] },
    en: { h: "🔥 The Top 3 Most-Wanted Right Now",
      small: "The first three to sell — tap a cover to see inside previews.",
      note: "Paid books: Ad-free · Free books: Free · Ad-supported",
      items: [
        { slug: "en/us-credit-mortgage", cover: "us-credit-mortgage-400x640-v2.webp?v=20261224w8", t: "US Credit Score 800+, Debt Payoff & Mortgage Mastery Kit", s: "Debt Avalanche/Snowball + Mortgage Refinance Calculator — 2027 English edition", p: "<s class=\"price-was\">List $19.99</s>$4.99", free: false },
        { slug: "en/us-freelancer-tax", cover: "us-freelancer-tax-400x640-v2.webp", t: "US Freelancer, 1099 & LLC Tax Deductions + Bookkeeping Kit", s: "Quarterly Tax Estimator + LLC vs S-Corp Calculator — 2027 English edition", p: "<s class=\"price-was\">List $19.99</s>$4.99", free: false },
        { slug: "en/ai-workflow", cover: "ai-workflow-en-card-v2.webp", t: "AI Workflow Automation — 12 ChatGPT & Excel Workflows", s: "Not prompts — procedures that finish: 4 rules and 12 workflows you can run tomorrow", p: "<s class=\"price-was\">List US$9.99</s>US$3.99", free: false }
      ] },
    jp: { h: "🔥 いま最も売れている代表3点",
      small: "先に売れる3点 — 表紙を押すと中身のプレビューが開きます。",
      note: "有料の本は広告なし・無料の本は無料・広告あり",
      items: [
        { slug: "ja/jp-tax-nisa-ja", cover: "jp-tax-nisa-ja-400x640-v2.webp", t: "新NISA・iDeCo・ふるさと納税・副業確定申告 節税マスターキット", s: "控除限度額シミュレーター ＆ 節税診断ツール — 2027 日本語版", p: "<s class=\"price-was\">定価 ¥2,980</s>¥780", free: false },
        { slug: "ja/jp-akiya-auction", cover: "jp-akiya-auction-ja-400x640-v2.webp?v=20261224w8", t: "2027 空き家・競売・低価格戸建て 実戦攻略キット", s: "全国の空き家900万戸 — 0円〜100万円物件の見分け方・競売の3つの数字", p: "<s class=\"price-was\">定価 ¥2,980</s>¥780", free: false },
        { slug: "ja/cert-boki-jp", cover: "cert-boki-jp-400x640-v2.webp", t: "2027 日商簿記 3級・2級 一発合格・実践キット", s: "100問模擬試験＋頻出仕訳60問＋計算機5種＋暗記MP3 15トラック", p: "<s class=\"price-was\">定価 ¥3,200</s>¥780", free: false }
      ] },
    cn: { h: "🔥 現在最熱賣的代表三款",
      small: "最熱賣三款 — 點封面即可看實物預覽。",
      note: "付費書：無廣告 · 免費書：免費・含廣告",
      items: [
        { slug: "zh/tw-etf-cashflow", cover: "tw-etf-cashflow-400x640-v2.webp?v=20261224w8", t: "2027 台灣 ETF 定期定額・股息節稅・退休現金流 實戰套件", s: "約 284 頁 (60 畫面) · 8.5% 合併計稅·二代健保 2 萬元門檻·100 題實戰診斷", p: "<s class=\"price-was\">原價 US$19.99</s>US$4.99", free: false },
        { slug: "zh/tw-labor-tax-zh", cover: "tw-labor-tax-zh-400x640-v2.webp", t: "2027 台灣勞保・勞退・退休金與綜合所得稅節稅實戰套件", s: "約 232 頁 (60 畫面) · 勞保年金 A/B 式·勞退 6% 自提·115 年度綜所稅·100 題實戰診斷", p: "<s class=\"price-was\">原價 US$19.99</s>US$4.99", free: false },
        { slug: "zh/tw-foreclosure", cover: "tw-foreclosure-zh-400x640-v2.webp", t: "2027 台灣法拍屋・低總價老屋 實戰攻略套件", s: "約 244 頁 (60 畫面) · 554萬宅老屋·一拍減價 20%·總投入 7 層·空置 20% 壓力測試·24 項風險檢核·100 題實戰診斷", p: "<s class=\"price-was\">原價 US$19.99</s>US$4.99", free: false }
      ] }
  };

  function renderTop3() {
    var box = $("#top3grid");
    if (!box) return;
    var T = TOP3[state.lang] || TOP3.kr;
    var h = $("#top3h");
    if (h) h.innerHTML = esc(T.h) + "<small>" + esc(T.small) + "</small>";
    var n = $("#top3note");
    if (n) n.textContent = T.note;
    box.innerHTML = T.items.map(function (it, i) {
      var ad = it.free ? '<span class="pcard__ad pcard__ad--free">' + esc(t("adfree_free")) + "</span>"
                       : '<span class="pcard__ad">' + esc(t("adfree_paid")) + "</span>";
      return '<a class="pcard" href="p/' + it.slug + '.html">' +
        '<span class="pcard__img"><img loading="lazy" src="assets/covers/' + it.cover + '" alt="' + esc(it.t) + '"></span>' +
        '<span class="pcard__b"><span class="pcard__rank">TOP ' + (i + 1) + "</span>" +
        '<span class="pcard__t">' + esc(it.t) + "</span>" +
        '<span class="pcard__s">' + esc(it.s) + "</span>" +
        '<span class="pcard__p">' + it.p + ad + "</span></span></a>";
    }).join("");
  }

  function renderTop() {
    var box = $("#topgrid");
    if (!box) return;
    var ids = STORE.top || [];
    var rows = ids.map(function (id) {
      return STORE.products.filter(function (p) { return p.id === id; })[0];
    }).filter(Boolean);
    box.innerHTML = '<ol class="topstrip">' + rows.map(function (p, i) {
      var price = priceFor(p, state.lang);
      var was = p.list_price ? (p.list_price[state.lang] || p.list_price.en || "") : "";
      return '<li><a href="#/p/' + esc(p.id) + '"><span class="no">' + (i + 1) + '</span>' +
        '<span class="t">' + esc(pick(p.title)) + '</span>' +
        '<span class="p">' + (was ? '<s>' + esc(was) + '</s>' : '') + esc(price) + '</span></a></li>';
    }).join("") + '</ol>';
  }

  function renderFree() {
    var box = $("#freegrid");
    if (!box) return;
    box.innerHTML = STORE.products.filter(function (p) { return p.cat === "free"; }).map(cardHtml).join("");
  }

  /* ------------------------------------------------ modal */
  function openProduct(id, keepScroll) {
    var p = STORE.products.filter(function (x) { return x.id === id; })[0];
    if (!p) return;
    state.open = id;
    var lang = state.lang;
    var cover = p.cover[lang] || p.cover.en || p.cover.kr || "";
    var big = p.cover["big_" + lang] || p.cover.big_en || cover;
    var previews = (p.previews && (p.previews[lang] || p.previews.en)) || [];
    var gallery = [big].concat(previews);
    var hasEdition = p.langs.indexOf(lang) !== -1;
    var price = priceFor(p, lang);
    var priceNote = p.price_note ? pick(p.price_note) : "";

    /* 2026-12-19 — 언어별 결제처 원칙: 현재 언어판의 현지 결제처만 표시(타국 결제처 혼입 0) */
    var buyRows = [];
    if (hasEdition && p.buy[lang]) {
      buyRows = [{ lang: lang, store: p.buy[lang].store, url: p.buy[lang].url, price: priceFor(p, lang) }];
    }
    var currentStore = buyRows[0] ? buyRows[0].store : null;

    var buyHtml = buyRows.map(function (r, i) {
      return '<a class="buylink' + (i === 0 ? " buylink--main" : "") + '" target="_blank" rel="noopener" href="' +
        esc(r.url) + '">' +
        '<span class="buylink__store"><b>' + esc(storeCta(r.store)) + "</b><small>" +
        esc(storeNote(r.store)) + "</small></span>" +
        '<span class="buylink__price">' + esc(r.price) + "</span></a>";
    }).join("");
    if (currentStore === "littly" && p.buy[lang] &&
        String(p.buy[lang].url).replace(/\/$/, "") === String(STORE.stores.littly).replace(/\/$/, "")) {
      buyHtml += '<p class="pd__sub" style="font-size:12.5px;color:var(--muted)">' + esc(t("littly_caveat")) + "</p>";
    }

    if (p.view) {
      var vu = p.view[lang] || p.view.en || p.view.kr;
      if (vu) buyHtml = '<a class="buylink buylink--main" rel="noopener" href="' + esc(vu) + '">' +
        '<span class="buylink__store"><b>' + esc(t("view_now")) + "</b><small>" + esc(t("view_note")) +
        "</small></span><span class=\"buylink__price\">" + esc(t("free_badge")) + "</span></a>" + buyHtml;
    }
    var inside = (p.inside && (p.inside[lang] || p.inside.en)) || [];
    var editionNotice = "";
    if (!hasEdition) {
      editionNotice = '<div class="notice">' +
        esc((STORE.editionNote[lang] || STORE.editionNote.en).replace("{langs}", langsText(p))) +
        "</div>";
    }

    var metaBits = [];
    if (p.spec) metaBits.push(esc(pick(p.spec)));
    metaBits.push(esc(t("editions") + ": " + langsText(p)));
    if (p.langs.length === 4) metaBits.push(esc(t("all_langs")));

    var freeHtml = "";    if (p.free) {
      var dl = LANGS.map(function (l) {
        if (!p.free[l]) return "";
        return '<a class="dlbtn" rel="noopener" href="' + esc(p.free[l]) + '">' +
          '<b>' + esc(STORE.langLabel[l]) + '</b><small>ZIP · ' + esc((p.freeSize || {})[l] || "") + "</small></a>";
      }).join("");
      freeHtml = '<div class="freedl"><h3>' + esc(t("free_dl_title")) + '</h3><div class="freedl__grid">' + dl +
        "</div><p>" + esc(t("free_dl_note")) + "</p></div>";
      if (p.paid && p.paid.length) {
        var rows = p.paid.map(function (id) {
          var t2 = STORE.products.filter(function (x) { return x.id === id; })[0];
          if (!t2) return "";
          return '<li><a href="#/p/' + id + '">' + esc(pick(t2.title)) + "</a> <span>" +
            esc(priceFor(t2, lang)) + "</span></li>";
        }).join("");
        freeHtml += '<div class="paidnext"><h3>' + esc(t("free_paid_title")) + "</h3><ul>" + rows + "</ul></div>";
      }
    }

    var sampleHtml = "";
    if (p.sample) {
      var sl = LANGS.filter(function (l) { return p.sample[l]; });
      var cur = p.sample[lang] ? lang : sl[0];
      var sbtns = sl.length > 1 ? '<div class="smp__langs">' + sl.map(function (l) {
        return '<button type="button" class="smpbtn' + (l === cur ? " smpbtn--on" : "") +
          '" data-smp="' + esc(p.sample[l]) + '">' + esc(STORE.langLabel[l]) + '</button>';
      }).join("") + "</div>" : "";
      sampleHtml = '<div class="smp" id="pdSample"><h3>' + esc(t("sample_title")) + '</h3>' +
        '<p class="smp__sub">' + esc(t("sample_note")) + '</p>' +
        '<audio id="pdAudio" controls preload="metadata" src="' + esc(p.sample[cur]) + '"></audio>' +
        sbtns +
        '<p class="smp__more"><a href="' + esc(STORE.samplesIndex || "samples/index.html") + '">' +
        esc(t("sample_all")) + " →</a></p></div>";
    }

    var wasPrice = p.list_price ? (p.list_price[lang] || p.list_price.en || "") : "";

    var html =
      '<div class="pd">' +
        '<div class="pd__gallery">' +
          '<div class="pd__main"><img id="pdMain" src="' + esc(gallery[0]) + '" alt="' + esc(pick(p.title)) + '"></div>' +
          (gallery.length > 1 ? '<p class="pd__cap">' + esc(t("modal_preview")) + '</p><div class="pd__thumbs" id="pdThumbs">' + gallery.map(function (g, i) {
            return '<button type="button" data-img="' + esc(g) + '" aria-current="' + (i === 0) + '"><img loading="lazy" src="' + esc(g) + '" alt=""></button>';
          }).join("") + "</div>" : "") +
        "</div>" +
        '<div class="pd__head">' +
          '<div class="pd__cat">' + esc(STORE.cats[p.cat][lang].label) + " · " + esc(STORE.cats[p.cat][lang].blurb) + "</div>" +
          '<h2 id="mTitle">' + esc(pick(p.title)) + "</h2>" +
          '<p class="pd__sub">' + esc(pick(p.sub)) + "</p>" +
          '<div class="kwrow">' + kwChips(p, 4) + "</div>" +
          '<div class="pd__meta">' + metaBits.map(function (m) { return "<span>" + m + "</span>"; }).join("") + "</div>" +
          '<div class="pd__price">' +
          (p.launch ? '<span class="badge-launch">' + esc(t("launch_badge")) + '</span> ' : '') +
          (wasPrice ? '<s class="price-was">' + esc(wasPrice) + '</s> ' : '') +
          '<b>' + esc(price) + "</b>" + (priceNote ? "<small>" + esc(priceNote) + "</small>" : "") + "</div>" +
          editionNotice +
          sampleHtml +
          freeHtml +
          '<div class="section"><h3><i>1</i>' + esc(t("modal_s1")) + "</h3><p>" + esc(pick(p.hook)) + "</p></div>" +
          '<div class="section"><h3><i>2</i>' + esc(t("modal_s2")) + "</h3><p>" + esc((STORE.why[p.cat] || STORE.why.kit)[lang] || (STORE.why[p.cat] || STORE.why.kit).en) + "</p></div>" +
          '<div class="section"><h3><i>3</i>' + esc(t("modal_s3")) + "</h3><ul class='inside'>" +
          inside.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></div>" +
          '<div class="section"><h3><i>4</i>' + esc(t("modal_s4")) + "</h3><p>" + esc((STORE.who[p.cat] || STORE.who.kit)[lang] || (STORE.who[p.cat] || STORE.who.kit).en) + "</p></div>" +
          '<div class="section"><h3><i>5</i>' + esc(t("modal_s5")) + "</h3><p>" + esc(STORE.offer[lang] || STORE.offer.en) + "</p>" +
          '<div class="buybox">' + buyHtml + "</div></div>" +
        "</div>" +
      "</div>";

    $("#modalBody").innerHTML = html;
    var modal = $("#modal");
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    if (!keepScroll) $(".modal__panel").scrollTop = 0;
    var thumbs = $("#pdThumbs");
    var smp = $("#pdSample");
    if (smp) {
      smp.addEventListener("click", function (e) {
        var b = e.target.closest("button[data-smp]");
        if (!b) return;
        var audio = $("#pdAudio");
        if (!audio) return;
        audio.src = b.getAttribute("data-smp");
        $$("#pdSample .smpbtn").forEach(function (x) {
          x.classList.toggle("smpbtn--on", x === b);
        });
        var pr = audio.play();
        if (pr && pr.catch) pr.catch(function () {});
      });
    }
    if (thumbs) {
      thumbs.addEventListener("click", function (e) {
        var b = e.target.closest("button[data-img]");
        if (!b) return;
        $("#pdMain").src = b.dataset.img;
        $$("#pdThumbs button").forEach(function (x) { x.setAttribute("aria-current", "false"); });
        b.setAttribute("aria-current", "true");
      });
    }
    injectProductJsonLd(p, lang, price);
    var url = new URL(location.href);
    url.hash = "#/p/" + id;
    history.replaceState(null, "", url.toString());
  }

  function injectProductJsonLd(p, lang, price) {
    var offers = [];
    var seen = {};
    LANGS.forEach(function (l) {
      var b = p.buy[l];
      if (!b || seen[b.store]) return;
      seen[b.store] = true;
      var cur = b.store === "littly" ? "KRW" : b.store === "booth" ? "JPY" : "USD";
      var num = String(priceFor(p, l)).replace(/[^0-9.]/g, "");
      if (!num) return;
      offers.push({ "@type": "Offer", price: num, priceCurrency: cur, url: b.url,
        availability: "https://schema.org/InStock",
        seller: { "@type": "Organization", name: "KORENART PRESS" } });
    });
    var data = {
      "@context": "https://schema.org", "@type": "Product",
      name: pick(p.title), description: (p.seoDesc && p.seoDesc[lang]) || pick(p.sub),
      image: [new URL(p.cover["big_" + lang] || p.cover.big_en || p.cover.en, location.href).href],
      url: location.href.split("#")[0] + "#/p/" + p.id,
      inLanguage: HTML_LANG[lang], keywords: ((p.kw || {})[lang] || []).join(", "),
      brand: { "@type": "Brand", name: "KORENART PRESS" }, offers: offers
    };
    var el = document.getElementById("pdJsonLd");
    if (!el) {
      el = document.createElement("script");
      el.type = "application/ld+json";
      el.id = "pdJsonLd";
      document.head.appendChild(el);
    }
    el.textContent = JSON.stringify(data);
  }

  function injectListJsonLd() {
    var seg = { kr: "ko", en: "en", jp: "ja", cn: "zh" };
    var items = STORE.products.map(function (p, i) {
      return { "@type": "ListItem", position: i + 1,
        url: "https://korenart.kr/store/p/" + seg[state.lang] + "/" + p.id + ".html",
        name: p.title[state.lang] || p.title.en };
    });
    var el = document.createElement("script");
    el.type = "application/ld+json";
    el.textContent = JSON.stringify({ "@context": "https://schema.org", "@type": "ItemList",
      numberOfItems: items.length, itemListElement: items });
    document.head.appendChild(el);
  }

  function closeModal() {
    $("#modal").hidden = true;
    document.body.style.overflow = "";
    state.open = null;
    var url = new URL(location.href);
    if (url.hash.indexOf("#/p/") === 0) url.hash = "";
    history.replaceState(null, "", url.toString());
  }

  /* ------------------------------------------------ footer */
  function renderStoreLinks() {
    var all = [
      ["Littly", STORE.stores.littly],
      ["Payhip", STORE.stores.payhip],
      ["BOOTH", STORE.stores.booth],
      ["Pocketsflow", STORE.stores.pocketsflow || "https://solobiztools.pocketsflow.com/"],
      ["Whop", STORE.stores.whop]
    ];
    /* 국가별 국내 결제 전용 — kr=리틀리(원화) · jp=BOOTH(¥) · cn=Payhip(USD 글로벌 카드 1개) · en=전체 유지 */
    var links = state.lang === "kr" ? all.filter(function (l) { return l[0] === "Littly"; })
      : state.lang === "jp" ? all.filter(function (l) { return l[0] === "BOOTH"; })
      : state.lang === "cn" ? all.filter(function (l) { return l[0] === "Payhip"; })
      : all;
    $("#storeLinks").innerHTML = links.map(function (l) {
      return '<li><a target="_blank" rel="noopener" href="' + esc(l[1]) + '">' + esc(l[0]) + "</a></li>";
    }).join("");
    var pages = { kr: "ko", en: "en", jp: "ja", cn: "zh" };
    var lp = $("#listPages");
    if (lp) {
      lp.innerHTML = '<li><a href="' + pages[state.lang] + '/">' +
        esc({ kr: "전체 상품 목록 페이지", en: "All products (static page)", jp: "全商品リスト", cn: "全部商品列表" }[state.lang]) +
        "</a></li>";
    }
    $("#footerContact").innerHTML = esc(t("footer_contact")) + ': <a href="mailto:korenart2030@gmail.com">korenart2030@gmail.com</a>';
  }

  /* ------------------------------------------------ events */
  function bind() {
    $("#langbar").addEventListener("click", function (e) {
      var b = e.target.closest("[data-lang]");
      if (!b) return;
      /* <a href="ko/"> 같은 언어 전용 페이지 링크는 브라우저 기본 이동을 그대로 둔다. */
      if (b.tagName === "A" && b.getAttribute("href")) return;
      gotoLangPage(b.dataset.lang);
    });
    $("#chips").addEventListener("click", function (e) {
      var b = e.target.closest("button[data-tab]");
      if (!b) return;
      state.tab = b.dataset.tab;
      if (state.tab !== "comic") state.genre = "all";
      renderChips();
      renderGenreBar();
      renderGrid();
      scrollToFirstCard(true);
    });
    var gbox = $("#comicGenres");
    if (gbox) gbox.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-genre]");
      if (!b) return;
      state.genre = b.getAttribute("data-genre") || "all";
      renderGenreBar();
      renderGrid();
    });
    $$("[data-tabjump]").forEach(function (a) {
      a.addEventListener("click", function () {
        var k = a.getAttribute("data-tabjump") || "all";
        if (TAB_ORDER.indexOf(k) === -1) k = "all";
        state.tab = k;
        if (state.tab !== "comic") state.genre = "all";
        renderChips();
        renderGenreBar();
        renderGrid();
        scrollToFirstCard(true);
      });
    });
    var search = $("#search");
    var timer = null;
    search.addEventListener("input", function () {
      clearTimeout(timer);
      timer = setTimeout(function () {
        state.q = search.value || "";
        if (state.q.trim() && state.tab !== "all") { state.tab = "all"; renderChips(); }
        renderGrid();
      }, 120);
    });
    /* 카드는 <a href="p/{lang}/{id}.html"> — 표지·제목·카드 어디를 눌러도 상세 페이지로 바로 이동한다.
       (예전 모달은 #/p/{id} 딥링크로만 연다) */
    document.addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("#catShowcase button[data-tab-open]") : null;
      if (!b) return;
      e.preventDefault();
      var k = b.getAttribute("data-tab-open");
      if (TAB_ORDER.indexOf(k) === -1) return;
      state.tab = k;
      if (state.tab !== "comic") state.genre = "all";
      renderChips();
      renderGenreBar();
      renderGrid();
      scrollToFirstCard(true);
    });
    $("#grid").addEventListener("click", function (e) {
      var card = e.target.closest(".card");
      if (card && card.dataset.id && card.tagName !== "A" && !card.getAttribute("href")) { e.preventDefault(); openProduct(card.dataset.id); }
    });
    var fg = $("#freegrid");
    if (fg) fg.addEventListener("click", function (e) {
      var card = e.target.closest(".card");
      if (card && card.tagName !== "A" && !card.getAttribute("href")) openProduct(card.dataset.id);
    });
    var tg = $("#topgrid");
    if (tg) tg.addEventListener("click", function (e) {
      var card = e.target.closest(".card");
      if (card) openProduct(card.dataset.id);
    });
    $("#modal").addEventListener("click", function (e) {
      if (e.target.closest("[data-close]")) closeModal();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !$("#modal").hidden) closeModal();
    });
    $("#brand").addEventListener("click", function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    window.addEventListener("hashchange", function () {
      var m = /^#\/p\/(.+)$/.exec(location.hash);
      if (m) openProduct(m[1]); else if (!$("#modal").hidden) closeModal();
    });
  }

  /* ------------------------------------------------ boot */
  function syncHdr() {
    var hd = $(".topbar");
    if (!hd) return;
    var h = Math.round(hd.getBoundingClientRect().height);
    if (h > 0) document.documentElement.style.setProperty("--hdr", h + "px");
    var tb = $(".toolbar");
    var th = 0;
    if (tb) {
      var cs = window.getComputedStyle ? window.getComputedStyle(tb) : null;
      if (cs && (cs.position === "sticky" || cs.position === "fixed")) th = Math.round(tb.getBoundingClientRect().height);
    }
    document.documentElement.style.setProperty("--toolbar-h", th + "px");
  }

  function boot() {
    bind();
    collectStatic();
    var m = /^#\/p\/(.+)$/.exec(location.hash);
    setLang(detectLang(), { silent: true });
    injectListJsonLd();
    var q = new URLSearchParams(location.search).get("q");
    if (q) {
      state.q = q;
      var box = $("#search");
      if (box) box.value = q;
      renderGrid();
    }
    if (m) openProduct(m[1]);
    syncHdr();
    window.addEventListener("resize", syncHdr);
    window.addEventListener("load", syncHdr);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();

  /* 2026-12-21 — 카드의 '무료 보기 (광고 있음)' 버튼: 카드 링크(PDP) 대신 무료 열람/체험으로 이동 */
  (function () {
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
  })();
})();
