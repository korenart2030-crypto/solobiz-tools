/* SoloBiz Tools — four-language storefront runtime */
(function () {
  "use strict";

  var STORE = window.STORE;
  var UI = STORE.ui;
  var LANGS = ["kr", "en", "jp", "cn"];
  var HTML_LANG = { kr: "ko", en: "en", jp: "ja", cn: "zh-Hans" };
  var TITLES = {
    kr: "SoloBiz Tools — 한국어 · English · 日本語 · 中文 4개국어 스토어",
    en: "SoloBiz Tools — one store, four languages",
    jp: "SoloBiz Tools — 4か国語で読めるストア",
    cn: "SoloBiz Tools — 四种语言的商店"
  };

  var state = { lang: "en", cat: "all", q: "", open: null };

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
    return { littly: "Littly", payhip: "Payhip", booth: "BOOTH", whop: "Whop" }[store] || store;
  }
  function storeNote(store) {
    return t("buy_note_" + (store === "littly" ? "littly" : store === "booth" ? "booth" : "payhip"));
  }
  function storeCta(store) {
    return t("buy_on_" + (store === "littly" ? "littly" : store === "booth" ? "booth" : "payhip"));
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
    document.title = TITLES[lang] || TITLES.en;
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
    renderBundles();
    renderChips();
    renderGrid();
    renderStoreLinks();
    if (state.open) openProduct(state.open, true);
    if (!opts || !opts.silent) {
      var url = new URL(location.href);
      if (state.open) url.hash = "#/p/" + state.open; else if (url.hash.indexOf("#/p/") === 0) url.hash = "";
      history.replaceState(null, "", url.toString());
    }
  }

  /* ------------------------------------------------ static blocks */
  function renderStats() {
    var langs = 4;
    $("#stats").innerHTML =
      "<li><b>" + STORE.products.length + "</b>" + esc(t("stat_products")) + "</li>" +
      "<li><b>" + langs + "</b>" + esc(t("stat_langs")) + "</li>" +
      '<li><b>3</b>' + esc(t("stat_stores")) + "</li>";
  }

  function renderBundles() {
    $("#bundlegrid").innerHTML = STORE.bundles.map(function (b, i) {
      return '<article class="bundle' + (i === 0 ? " bundle--accent" : "") + '">' +
        '<div class="bundle__price"><b>$' + b.usd + "</b><small>" + esc(t("bundle_currency")) + "</small></div>" +
        "<h3>" + esc(pick(b.title)) + "</h3>" +
        "<p>" + esc(pick(b.sub)) + "</p>" +
        '<span class="save">' + esc(pick(b.save)) + "</span>" +
        '<a class="btn btn--primary btn--sm" target="_blank" rel="noopener" href="' + b.url + '">' +
        esc(t("bundle_buy")) + "</a>" +
        "</article>";
    }).join("");
  }

  function counts() {
    var map = { all: STORE.products.length };
    STORE.products.forEach(function (p) { map[p.cat] = (map[p.cat] || 0) + 1; });
    return map;
  }

  function renderChips() {
    var c = counts();
    var html = '<button class="chip" role="tab" data-cat="all" aria-selected="' +
      (state.cat === "all") + '">' + esc(t("filter_all")) + "<em>" + c.all + "</em></button>";
    STORE.catOrder.forEach(function (key) {
      if (!c[key]) return;
      html += '<button class="chip" role="tab" data-cat="' + key + '" aria-selected="' +
        (state.cat === key) + '">' + esc(STORE.cats[key][state.lang].label) +
        "<em>" + c[key] + "</em></button>";
    });
    $("#chips").innerHTML = html;
  }

  /* ------------------------------------------------ grid */
  function visibleProducts() {
    var q = state.q.trim().toLowerCase();
    return STORE.products.filter(function (p) {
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
    $("#count").textContent = t("count").replace("{n}", list.length);
    $("#empty").hidden = list.length > 0;
    $("#grid").innerHTML = list.map(function (p) {
      var cover = p.cover[state.lang] || p.cover.en || p.cover.kr || "";
      var big = p.cover["big_" + state.lang] || p.cover.big_en || cover;
      var price = priceFor(p, state.lang);
      return '<button class="card' + (p.kind === 'kit' ? ' card--wide' : '') + '" type="button" data-id="' + p.id + '">' +
        '<span class="card__media"><img loading="lazy" src="' + esc(cover) + '" data-big="' + esc(big) +
        '" alt="' + esc(pick(p.title)) + '">' +
        '<span class="card__cat">' + esc(STORE.cats[p.cat][state.lang].label) + "</span></span>" +
        '<span class="card__body">' +
        '<span class="card__langs">' + langChips(p) + "</span>" +
        '<span class="card__title">' + esc(pick(p.title)) + "</span>" +
        '<span class="card__sub">' + esc(pick(p.sub)) + "</span>" +
        '<span class="card__foot"><span class="card__price">' + esc(price) +
        "<small>" + esc(p.buy[state.lang] ? storeLabel(p.buy[state.lang].store) : "") + "</small></span>" +
        '<span class="card__go">' + esc(t("card_buy")) + "</span></span>" +
        "</span></button>";
    }).join("");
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
    if (currentStore === "littly") {
      buyHtml += '<p class="pd__sub" style="font-size:12.5px;color:var(--muted)">' + esc(t("littly_caveat")) + "</p>";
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
          '<div class="pd__meta">' + metaBits.map(function (m) { return "<span>" + m + "</span>"; }).join("") + "</div>" +
          '<div class="pd__price"><b>' + esc(price) + "</b>" + (priceNote ? "<small>" + esc(priceNote) + "</small>" : "") + "</div>" +
          editionNotice +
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
    if (thumbs) {
      thumbs.addEventListener("click", function (e) {
        var b = e.target.closest("button[data-img]");
        if (!b) return;
        $("#pdMain").src = b.dataset.img;
        $$("#pdThumbs button").forEach(function (x) { x.setAttribute("aria-current", "false"); });
        b.setAttribute("aria-current", "true");
      });
    }
    var url = new URL(location.href);
    url.hash = "#/p/" + id;
    history.replaceState(null, "", url.toString());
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
      ["Whop", STORE.stores.whop]
    ];
    $("#storeLinks").innerHTML = links.map(function (l) {
      return '<li><a target="_blank" rel="noopener" href="' + esc(l[1]) + '">' + esc(l[0]) + "</a></li>";
    }).join("");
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
    if (m) openProduct(m[1]);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
