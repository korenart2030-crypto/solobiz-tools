/* SoloBiz Tools — four-language storefront runtime */
(function () {
  "use strict";

  var STORE = window.STORE;
  var UI = STORE.ui;
  var LANGS = ["kr", "en", "jp", "cn"];
  var HTML_LANG = { kr: "ko", en: "en", jp: "ja", cn: "zh-Hans" };
  var META = {
    kr: {
      title: "실무 키트·전자책·4개국어 동화·자격증·어학·취업 139종 — SoloBiz Tools | 유료 전권 런칭 특가 2,900원부터 · 무료 5종 0원 · 1인 사업자 계산기·AI 글쓰기 부업·혈당 관리",
      desc: "런칭 특가 — 유료 전권 2,900원부터, 정가에서 최대 60% 내렸습니다. 15초 미리 듣기 샘플과 무료 5종(0원)도 바로. 1인 사업자 계산기·프리랜서 단가 계산부터 AI 글쓰기 부업·혈당·혈액검사·재테크 전자책, 카페 원가·구독 절약 오프라인 키트, 4개국어(한국어·영어·일본어·중국어) 오디오 동화, 자격증 수험서 27종·어학·취업 3종·신규 분야 5종까지 총 139종."
    },
    en: {
      title: "five free kits + paid titles (139 in all): 34 business kits, 39 e-books, 4-language fairy tales, 27 exam-prep sets, 4 new-category kits & 3 language-job sets — SoloBiz Tools | every title from $2.99",
      desc: "All paid titles are at launch prices from $2.99 — up to 60% off list. Listen to 15-second samples first, and take three complete samples for $0. 139 products, real prices at Littly, Payhip, BOOTH, Pocketsflow and Whop."
    },
    jp: {
      title: "無料5点＋実務キット・電子書籍・4か国語の童話・資格・語学就職 139点 — SoloBiz Tools | 有料全点が発売記念価格 ¥300台から",
      desc: "有料全点すべてを発売記念価格で（最大60%OFF）。15秒の試聴サンプルと無料5点（0円）もすぐ。フリーランスや1人事業者の計算ツール、AIライティング副業・血液検査・家計・健康・料理の電子書籍、4か国語のオーディオ童話、資格対策27点・語学就職2点まで139点。"
    },
    cn: {
      title: "免费 5 份＋实务工具·电子书·四语童话·资格考试·语言就业 139 件 — SoloBiz Tools | 134 款全部发售特价 $2.99 起",
      desc: "134 款付费商品全部发售特价 $2.99 起（最多低 60%），并可先听 15 秒试听、领三份 $0 免费试读。另有自由职业与一人公司的离线计算工具、AI 写作·血检解读·理财·健康·料理电子书，以及四语配音童话、27 份资格考试资料与 2 份语言就业资料，共 139 件。"
    }
  };

  var state = { lang: "en", cat: "all", q: "", open: null, group: null };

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

  /* ------------------------------------------------ language */
  function detectLang() {
    var saved = null;
    try { saved = localStorage.getItem("solobiz.lang"); } catch (e) {}
    if (saved && LANGS.indexOf(saved) !== -1) return saved;
    var list = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || "en"];
    for (var i = 0; i < list.length; i++) {
      var l = String(list[i]).toLowerCase();
      if (l.indexOf("ko") === 0) return "kr";
      if (l.indexOf("ja") === 0) return "jp";
      if (l.indexOf("zh") === 0) return "cn";
      if (l.indexOf("en") === 0) return "en";
    }
    return "en";
  }

  function setLang(lang, opts) {
    if (LANGS.indexOf(lang) === -1) return;
    state.lang = lang;
    try { localStorage.setItem("solobiz.lang", lang); } catch (e) {}
    document.documentElement.setAttribute("lang", HTML_LANG[lang]);
    filterStatic();
    renderStaticHeads();
    renderPasses();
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
    renderFree();
    renderBundles();
    renderChips();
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
        p: "Each set is a study-guide PDF plus an offline CBT that runs in any browser — no install, no account — at US$4.99. The Korean and Japanese exam sets switch with the language buttons above.",
        note: "Free cheat sheets and 15-question CBT samples for these exams are on the <a href=\"free/\">free page</a>."
      }
    },
    cn: {
      career: {
        badge: "NEW · 中文圈 語言·考試 1 號",
        h2: "🎧 語言·考試 — 2027 多益 TOEIC 850+ 金色證書實戰（繁體中文版）",
        p: "繁體中文講解、英文練題的多益 850 備考組合：A4 本冊 PDF 63 頁＋A5 大字版 143 頁＋EPUB＋離線 HTML 閱讀器＋英文原聲 MP3 37 軌＋離線 CBT 100 題，定價 US$14.99 → 上市優惠 US$4.99（約 NT$160）。手機・平板・電腦全裝置皆可讀。韓語·英語·日語的考試資料與此卡一起切換語言按鈕即可看到。",
        note: "這套教材的 15 題 CBT 體驗版與考前速記表可在<a href=\"free/\">免費頁</a>直接下載。"
      }
    },
    jp: {
      cert: {
        badge: "NEW · 日本語 3点",
        h2: "🎓 2027 資格対策 — 基本情報技術者（FE）・危険物取扱者 乙種4類（乙4）・ITパスポート",
        p: "公式の出題範囲に合わせたテキストPDFと、インストール不要でブラウザだけで解けるオフラインCBT。各¥500。韓国語・英語の資格対策は上の言語ボタンで切り替わります。",
        note: "これらの試験の無料チートシートとCBT 15問のお試しは<a href=\"free/\">無料ページ</a>で受け取れます。"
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
    /* 자격증·어학·신규 분야 수험서는 카탈로그 밖 정적 카드로 들어 있으므로 함께 센다(언어판 전체 = 127종) */
    var certs = document.querySelectorAll("#cert .grid a.card, #career .grid a.card, #new-kit .grid a.card").length;
    $("#stats").innerHTML =
      "<li><b>" + (STORE.products.length + certs) + "</b>" + esc(t("stat_products")) + "</li>" +
      "<li><b>" + langs + "</b>" + esc(t("stat_langs")) + "</li>" +
      "<li><b>5</b>" + esc(t("stat_stores")) + "</li>";
  }

  function renderBundles() {
    $("#bundlegrid").innerHTML = STORE.bundles.map(function (b, i) {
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
     수량: 스토어 전체 127종 = 카탈로그 86종 + 수험서·어학 정적 카드 32종, 패스에는 유료 전권 전부(자격증·어학·취업 수험서 포함)가 들어간다. */
  var passesOrig = null;
  var PASSES = {
    en: '<div class="sectionhead"><h2>Start with a pass — $6.99/month \u00b7 $39/year</h2>' +
      '<p>You do not have to buy everything at once: the annual pass unlocks all paid titles of the 127 in the store \u2014 business kits, e-books, four-language fairy tales and phrasebook, Korean, Japanese and global certification exam books, language and career exam sets \u2014 plus a year of new releases, or the monthly pass that opens ten titles every month.</p></div>' +
      '<div class="bundlegrid">' +
      '<article class="bundle bundle--accent"><span class="save">Recommended \u00b7 all paid titles today</span>' +
      '<div class="bundle__price"><b>$39.00</b><small>USD \u00b7 yearly \u00b7 Whop</small></div>' +
      '<h3>Annual All-Access Pass \u2014 all paid titles + 1 year of new releases</h3><p>Instantly: 34 business kits, 38 e-books, 11 four-language audio fairy tales, the four-language phrasebook, 27 certification exam books (17 Korean, 3 Japanese, 7 global) and 5 new releases. English, Korean, Japanese, Chinese. PC and mobile, every new title free with the same code for a year.</p>' +
      '<p class="refundnote"><b>All sales final</b>Because every paid title unlocks instantly, andstantly, no refund is available once payment is made and the files are viewed or downloaded.</p>' +
      '<a class="btn btn--primary btn--sm" rel="noopener" href="https://whop.com/solobiz-tools/all-83-titles-annual-pass">Start the annual pass ($39/yr)</a></article>' +
      '<article class="bundle"><span class="save save--soft">Light start</span>' +
      '<div class="bundle__price"><b>$6.99</b><small>USD \u00b7 monthly \u00b7 Whop</small></div>' +
      '<h3>Monthly Drip Pass \u2014 10 titles now, 10 more every month</h3><p>Get ten core kits and books today, then a new batch of ten opens in your library every month. Cancel any time.</p>' +
      '<a class="btn btn--ghost btn--sm" rel="noopener" href="https://whop.com/solobiz-tools/monthly-drip-pass">Start the monthly pass ($6.99/mo)</a></article>' +
      '</div><p class="subnote">Every one of the paid titles is in the pass \u2014 certification, language and career exam books included, with no exception for future releases. The 5 bundles and single purchases stay as they are.</p>' +
      '<p class="refundnote refundnote--full"><b>No-refund notice</b>The annual pass opens every paid title the moment payment clears. No refund is available after payment once the files are viewed or downloaded, so please check the 3 free samples and the detail pages before you buy. The monthly pass ($6.99/mo) can be cancelled any time.</p>',
    jp: '<div class="sectionhead"><h2>パスで始める — 月$6.99・年$39</h2>' +
      '<p>全部を一度に買わなくても大丈夫。ストア全127点のうち無料3点を除く有料全点すべて(実務キット・電子書・4言語童話・会話・韓国/日本/海外の資格対策・語学就職対策)と1年分の新作を解放する年間パス、または毎月10点が開く月額パス。</p></div>' +
      '<div class="bundlegrid">' +
      '<article class="bundle bundle--accent"><span class="save">おすすめ・有料全点を今すぐ</span>' +
      '<div class="bundle__price"><b>$39.00</b><small>USD · 年額 · Whop</small></div>' +
      '<h3>年間オールアクセスパス — 有料全点すべて + 1年間の新作込み</h3><p>決済と同時にキット33種・電子書38冊・4言語オーディオ童話11編・会話1種・資格対策27点(韓国17・日本3・海外7)・新分野5点のすべて。英語・韓国語・日本語・中国語、PC・スマホ対応、新作は同じコードで無料。</p>' +
      '<p class="refundnote"><b>返金不可</b>デジタル全点が即時提供される商品の特性上、決済および閲覧・ダウンロード後の返金はできません。</p>' +
      '<a class="btn btn--primary btn--sm" rel="noopener" href="https://whop.com/solobiz-tools/all-83-titles-annual-pass">年間パスを始める($39/年)</a></article>' +
      '<article class="bundle"><span class="save save--soft">気軽に開始</span>' +
      '<div class="bundle__price"><b>$6.99</b><small>USD · 月額 · Whop</small></div>' +
      '<h3>月額ドリップパス — 初月10点、毎月10点追加</h3><p>初月に代表キットと電子書10点をすぐに受け取り、毎月新しい10点がライブラリに追加されます。いつでも解約可能。</p>' +
      '<a class="btn btn--ghost btn--sm" rel="noopener" href="https://whop.com/solobiz-tools/monthly-drip-pass">月額パスを始める($6.99/月)</a></article>' +
      '</div><p class="subnote">有料全点はすべてパスに含まれます。資格・語学・就職対策も、これからの新作も例外ありません。セット商品5種と単品購入はこれまでどおりです。</p>' +
      '<p class="refundnote refundnote--full"><b>返金について</b>年間オールアクセスパスは決済と同時にデジタル全点が開く商品です。決済および閲覧・ダウンロード後は返金できませんので、購入前に無料サンプル3点と各詳細ページで内容をご確認ください。月額パス($6.99/月)はいつでも解約できます。</p>',
    cn: '<div class="sectionhead"><h2>用通行证开始 — 每月 $6.99・每年 $39</h2>' +
      '<p>不必一次买齐:商城全部 127 项中,除 3 项免费外,全部付费内容(实务工具包·电子书·四语童话·会话·韩国/日本/海外资格教材·语言就业考试)全部包含在年度通行证内,并免费获得一年新作;也可选择每月开放 10 项的月订阅。</p></div>' +
      '<div class="bundlegrid">' +
      '<article class="bundle bundle--accent"><span class="save">推荐・全部付费内容立即全部</span>' +
      '<div class="bundle__price"><b>$39.00</b><small>USD · 年付 · Whop</small></div>' +
      '<h3>年度全能通行证 — 全部付费内容全部 + 一年新作</h3><p>付款即得:33 套工具包、38 本电子书、11 篇四语有声童话、四语会话 1 种、27 项资格教材(韩国 17·日本 3·海外 7)、5 项新领域。英文·韩文·日文·中文,手机与电脑,新作以同一代码免费获取。</p>' +
      '<p class="refundnote"><b>恕不退款</b>数字全套全部项即时解锁,一旦付款并于访问或下载之后,恕不退款。</p>' +
      '<a class="btn btn--primary btn--sm" rel="noopener" href="https://whop.com/solobiz-tools/all-83-titles-annual-pass">开始年度通行证($39/年)</a></article>' +
      '<article class="bundle"><span class="save save--soft">轻量开始</span>' +
      '<div class="bundle__price"><b>$6.99</b><small>USD · 月付 · Whop</small></div>' +
      '<h3>月度滴灌通行证 — 首月 10 项,每月再 10 项</h3><p>首月立即获得 10 项核心工具与电子书,之后每月新增 10 项进入你的资料库。随时取消。</p>' +
      '<a class="btn btn--ghost btn--sm" rel="noopener" href="https://whop.com/solobiz-tools/monthly-drip-pass">开始月度通行证($6.99/月)</a></article>' +
      '</div><p class="subnote">全部付费内容全部包含在通行证内,资格证与语言就业考试也不例外,今后新作同样包含。5 种套装与单品购买保持不变。</p>' +
      '<p class="refundnote refundnote--full"><b>退款说明</b>年度通行证在付款后即解锁全部数字内容。付款后一经访问或下载,恕不退款,请在购买前先通过 3 项免费试读和详情页确认内容。月度通行证($6.99/月)可随时取消。</p>'
  };
  function renderPasses() {
    var sec = $("#passes");
    if (!sec) return;
    var wrap = sec.querySelector(".wrap") || sec;
    if (passesOrig === null) passesOrig = wrap.innerHTML;
    wrap.innerHTML = (state.lang === "kr") ? passesOrig : (PASSES[state.lang] || PASSES.en);
  }

  function counts() {
    var map = { all: STORE.products.length };
    STORE.products.forEach(function (p) { map[p.cat] = (map[p.cat] || 0) + 1; });
    return map;
  }

  function renderChips() {
    var box = $("#chips");
    if (!box) return;
    var base = state.group
      ? STORE.products.filter(function (p) { return state.group.indexOf(p.cat) !== -1; })
      : STORE.products;
    var c = { all: base.length };
    base.forEach(function (p) { c[p.cat] = (c[p.cat] || 0) + 1; });
    var keys = STORE.catOrder.filter(function (key) {
      if (state.group && state.group.indexOf(key) === -1) return false;
      return !!c[key];
    });
    function chip(key) {
      return '<button class="chip' + (key === "free" ? " chip--free" : "") + '" role="tab" data-cat="' + key + '" aria-selected="' +
        (state.cat === key) + '">' + esc(STORE.cats[key][state.lang].label) +
        "<em>" + c[key] + "</em></button>";
    }
    if (state.group) {
      /* 상단 catnav 대분류로 이미 걸러진 상태 — 같은 뜻의 '전체' 탭을 되풀이하지 않는다.
         소분류가 하나뿐이면 탭바 자체를 숨긴다. */
      if (keys.length <= 1) { box.innerHTML = ""; box.hidden = true; return; }
      box.hidden = false;
      box.innerHTML = keys.map(chip).join("");
      return;
    }
    box.hidden = false;
    box.innerHTML = '<button class="chip" role="tab" data-cat="all" aria-selected="' +
      (state.cat === "all") + '">' + esc(t("filter_all")) + "<em>" + c.all + "</em></button>" +
      keys.map(chip).join("");
  }

  /* 상단 대분류 바(catnav.js)가 여러 소분류를 묶어 그리드를 걸러 낼 때 쓴다 */
  window.solobizSetGroup = function (cats) {
    state.group = (cats && cats.length) ? cats.slice() : null;
    state.cat = "all";
    renderChips();
    renderGrid();
  };

  /* ------------------------------------------------ grid */
  function visibleProducts() {
    var q = state.q.trim().toLowerCase();
    return STORE.products.filter(function (p) {
      if (state.group && state.group.indexOf(p.cat) === -1) return false;
      if (state.cat !== "all" && p.cat !== state.cat) return false;
      if (!q) return true;
      var hay = [p.id];
      LANGS.forEach(function (l) {
        if (p.title && p.title[l]) hay.push(p.title[l]);
        if (p.sub && p.sub[l]) hay.push(p.sub[l]);
        if (p.hook && p.hook[l]) hay.push(p.hook[l]);
        if (p.inside && p.inside[l]) hay.push(p.inside[l].join(" "));
      });
      return hay.join(" ").toLowerCase().indexOf(q) !== -1;
    });
  }

  function renderGrid() {
    var list = visibleProducts();
    var countTxt = t("count").replace("{n}", list.length);
    if (state.cat === "all" && !state.q.trim() && !state.group) countTxt += t("count_note");
    $("#count").textContent = countTxt;
    $("#empty").hidden = list.length > 0;
    $("#grid").innerHTML = list.map(cardHtml).join("");
  }

  function cardHtml(p) {
    var cover = p.cover[state.lang] || p.cover.en || p.cover.kr || "";
    var big = p.cover["big_" + state.lang] || p.cover.big_en || cover;
    var price = priceFor(p, state.lang);
    var isFree = p.cat === "free";
    var was = p.list_price ? (p.list_price[state.lang] || p.list_price.en || "") : "";
    var launch = !!p.launch;
    return '<button class="card' + (p.kind === 'kit' ? ' card--wide' : '') + (isFree ? ' card--free' : '') +
      (launch ? ' card--launch' : '') +
      '" type="button" data-id="' + p.id + '">' +
      '<span class="card__media"><img loading="lazy" src="' + esc(cover) + '" data-big="' + esc(big) +
      '" alt="' + esc(pick(p.title)) + '">' +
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
      '<span class="card__go">' + esc(isFree ? t("free_section_cta") : t("card_buy")) + "</span></span>" +
      "</span></button>";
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

    var buyRows = LANGS.map(function (l) {
      var b = p.buy[l];
      if (!b) return null;
      return { lang: l, store: b.store, url: b.url, price: priceFor(p, l) };
    }).filter(Boolean);
    // keep one row per storefront, current language first
    var seen = {};
    buyRows = buyRows.filter(function (r) {
      if (seen[r.store]) return false;
      seen[r.store] = true;
      return true;
    });
    var currentStore = p.buy[lang] ? p.buy[lang].store : (buyRows[0] && buyRows[0].store);
    buyRows.sort(function (a, b) {
      return (b.store === currentStore ? 1 : 0) - (a.store === currentStore ? 1 : 0);
    });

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
      if (vu) buyHtml = '<a class="buylink buylink--main" target="_blank" rel="noopener" href="' + esc(vu) + '">' +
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
        return '<a class="dlbtn" target="_blank" rel="noopener" href="' + esc(p.free[l]) + '">' +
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
        seller: { "@type": "Organization", name: "SoloBiz Tools" } });
    });
    var data = {
      "@context": "https://schema.org", "@type": "Product",
      name: pick(p.title), description: (p.seoDesc && p.seoDesc[lang]) || pick(p.sub),
      image: [new URL(p.cover["big_" + lang] || p.cover.big_en || p.cover.en, location.href).href],
      url: location.href.split("#")[0] + "#/p/" + p.id,
      inLanguage: HTML_LANG[lang], keywords: ((p.kw || {})[lang] || []).join(", "),
      brand: { "@type": "Brand", name: "SoloBiz Tools" }, offers: offers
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
    var links = [
      ["Littly", STORE.stores.littly],
      ["Payhip", STORE.stores.payhip],
      ["BOOTH", STORE.stores.booth],
      ["Pocketsflow", STORE.stores.pocketsflow || "https://solobiztools.pocketsflow.com/"],
      ["Whop", STORE.stores.whop]
    ];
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
      var b = e.target.closest("button[data-lang]");
      if (b) setLang(b.dataset.lang);
    });
    $("#chips").addEventListener("click", function (e) {
      var b = e.target.closest("button[data-cat]");
      if (!b) return;
      state.cat = b.dataset.cat;
      renderChips();
      renderGrid();
    });
    var search = $("#search");
    var timer = null;
    search.addEventListener("input", function () {
      clearTimeout(timer);
      timer = setTimeout(function () {
        state.q = search.value || "";
        renderGrid();
      }, 120);
    });
    $("#grid").addEventListener("click", function (e) {
      var card = e.target.closest(".card");
      if (card) openProduct(card.dataset.id);
    });
    var fg = $("#freegrid");
    if (fg) fg.addEventListener("click", function (e) {
      var card = e.target.closest(".card");
      if (card) openProduct(card.dataset.id);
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
  function boot() {
    bind();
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
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
