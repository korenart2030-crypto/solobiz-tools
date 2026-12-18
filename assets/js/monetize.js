/* ============================================================
   korenart.kr 수익화 렌더러 (monetize.js)
   ------------------------------------------------------------
   · 광고 자리  : <div data-mz-ad="in-article"></div>  (공개 페이지만)
   · 도구 카드  : <div data-mz-aff="auto"></div>       (책·상품 상세 끝)
   설정은 assets/js/monetize-config.js 한 곳에서만 바꿉니다.
   ============================================================ */
(function () {
  "use strict";
  var M = window.MONETIZE || {};
  var path = location.pathname;
  var qs = new URLSearchParams(location.search);
  var DBG = qs.get("mz") === "debug";   /* ?mz=debug 로 상태를 눈으로 확인 */

  /* ---------- 페이지 성격 판정 ---------- */
  /* 목록 페이지는 URL에 언어가 없을 수 있으므로 <html lang> → 없으면 ko */
  function pageLang() {
    var l = (document.documentElement.getAttribute("lang") || "").toLowerCase();
    var m = l.match(/^(ko|en|ja|zh)/);
    return m ? m[1] : "ko";
  }
  function ctx() {
    var c = { lang: "ko", slug: "", topic: "", page: "other", adsAllowed: false, affAllowed: false };
    var m;

    if (path.indexOf("/store/members") === 0) { c.page = "members"; return c; }

    if ((m = path.match(/^\/store\/p\/(ko|en|ja|zh)\/([a-z0-9-]+?)(?:\.html)?$/))) {
      c.lang = m[1]; c.slug = m[2]; c.page = "product";
      c.adsAllowed = true; c.affAllowed = true;       /* 공개 상품 소개 페이지 */
      return c;
    }
    /* 언어별 목록 — 상단 광고 + 상단 추천 도구 바 */
    if ((m = path.match(/^\/store\/(ko|en|ja|zh)\/(?:index\.html)?$/))) {
      c.lang = m[1]; c.page = "list"; c.topic = "default";
      c.adsAllowed = true; c.affAllowed = true;
      return c;
    }
    /* 루트·무료·샘플·가이드 목록 — 언어는 <html lang>, 주제는 범용(default) */
    if (/^\/store\/(free|samples|guides\/[a-z]{2})?\/?(?:index\.html)?$/.test(path) || path === "/store") {
      c.page = "list"; c.lang = pageLang(); c.topic = "default";
      c.adsAllowed = true; c.affAllowed = true;
      return c;
    }
    if ((m = path.match(/^\/read\/([a-z0-9-]+)\/(?:index\.html)?$/))) {
      c.slug = m[1]; c.page = "read";
      /* 리더는 URL에 언어가 없으므로 <html lang>을 따른다 — 일본어·영어·중문 리더에서
         한국어 쿠팡 링크가 나오지 않게 ja/en/zh는 해당 언어 설정(Amazon.co.jp 등)만 쓴다 */
      c.lang = pageLang();
      /* 무료 3종만 광고 허용 — 유료 본품 리더와 회원 도서관에는 절대 넣지 않습니다 */
      c.adsAllowed = /^free-/.test(m[1]);
      c.affAllowed = !/^free-/.test(m[1]);            /* 유료 본품 끝 = 도구 카드만 */
      return c;
    }
    return c;
  }
  var C = ctx();

  /* ---------- 공통 유틸 ---------- */
  function loadScript(src, attrs) {
    var s = document.createElement("script");
    s.async = true; s.src = src;
    if (attrs) for (var k in attrs) s.setAttribute(k, attrs[k]);
    document.head.appendChild(s);
  }
  function text(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function ready(fn) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn);
    else fn();
  }

  /* ---------- 1. 스타일 (한 번만 주입) ---------- */
  var CSS = [
    ".mz-ad{max-width:900px;margin:26px auto;padding:0 16px;text-align:center;line-height:0}",
    ".mz-ad ins{display:block}",
    ".mz-aff{margin:22px 0 6px;padding:11px 14px;border:1px solid rgba(128,120,105,.30);border-radius:10px;",
    "  background:rgba(128,120,105,.055);font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Noto Sans KR',sans-serif;",
    "  font-size:12.5px;line-height:1.6;color:inherit;opacity:.92}",
    ".mz-aff__h{font-weight:800;letter-spacing:-.01em;margin:0 0 3px;font-size:12.5px;opacity:.85}",
    ".mz-aff__row{margin:0}",
    ".mz-aff a{color:inherit;text-decoration:none;border-bottom:1px dotted rgba(128,120,105,.55);font-weight:600}",
    ".mz-aff a:hover{border-bottom-style:solid}",
    ".mz-aff__sep{opacity:.45;margin:0 6px}",
    ".mz-aff__note{display:block;margin-top:3px;font-size:11px;opacity:.6;font-weight:400}",
    "body.dark .mz-aff{border-color:rgba(210,205,190,.32);background:rgba(210,205,190,.07)}",
    /* 목록 페이지 상단 1줄 컴팩트 바 */
    ".mz-aff--top{display:flex;flex-wrap:wrap;align-items:baseline;gap:1px 9px;max-width:1180px;margin:12px auto 16px;",
    "  padding:7px 13px;border:1px solid rgba(128,120,105,.22);border-radius:8px;background:rgba(128,120,105,.045);",
    "  font-size:12px;line-height:1.55;opacity:.9}",
    ".mz-aff--top .mz-aff__h{margin:0;font-size:12px;font-weight:800;opacity:.8;white-space:nowrap}",
    ".mz-aff--top .mz-aff__row{margin:0;flex:1 1 auto;min-width:0}",
    ".mz-aff--top .mz-aff__note{display:inline;margin:0;font-size:10.5px;opacity:.55}",
    ".mz-aff--top .mz-aff__sep{margin:0 4px}",
    "body.dark .mz-aff--top{border-color:rgba(210,205,190,.28);background:rgba(210,205,190,.06)}",
    "@media print{.mz-ad,.mz-aff{display:none!important}}",
    "@media (max-width:520px){.mz-aff{font-size:12px;padding:10px 12px}",
    "  .mz-aff--top{font-size:11.5px;padding:6px 10px;gap:0 7px;margin:10px auto 13px}",
    "  .mz-aff--top .mz-aff__h{font-size:11.5px}.mz-aff--top .mz-aff__note{font-size:10px;display:block;width:100%}}"
  ].join("");
  function injectCss() {
    if (document.getElementById("mz-css")) return;
    var st = document.createElement("style");
    st.id = "mz-css"; st.textContent = CSS;
    document.head.appendChild(st);
  }

  /* ---------- 2. 애드센스 ---------- */
  function mountAds() {
    var nodes = [].slice.call(document.querySelectorAll("[data-mz-ad]"));
    if (!nodes.length) return;
    var cfg = M.adsense || {};
    var client = (cfg.client || "").trim();
    var slots = cfg.slots || {};

    /* 공개 페이지가 아니거나 게시자 ID 가 없으면 자리를 통째로 지운다(빈 박스 0) */
    if (!C.adsAllowed || !/^ca-pub-\d+$/.test(client)) {
      nodes.forEach(function (n) { n.parentNode && n.parentNode.removeChild(n); });
      return;
    }
    if (!document.querySelector('script[src*="adsbygoogle.js"]')) {
      loadScript("https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" +
        encodeURIComponent(client), { crossorigin: "anonymous" });
    }
    nodes.forEach(function (node) {
      var key = node.getAttribute("data-mz-ad") || "in-article";
      var slot = (slots[key] || "").trim();
      if (!slot) { node.parentNode && node.parentNode.removeChild(node); return; }  /* 광고 단위 미입력 → 숨김 */
      node.className = (node.className ? node.className + " " : "") + "mz-ad";
      var ins = document.createElement("ins");
      ins.className = "adsbygoogle";
      ins.style.display = "block";
      ins.setAttribute("data-ad-client", client);
      ins.setAttribute("data-ad-slot", slot);
      ins.setAttribute("data-ad-format", "auto");
      ins.setAttribute("data-full-width-responsive", "true");
      node.appendChild(ins);
      try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) {}
      /* 광고가 안 채워지면(unfilled) 곧바로 자리를 접는다 — 빈 공간이 남지 않게 */
      (function () {
        var closed = false;
        function collapse() {
          if (closed) return; closed = true;
          node.style.display = "none";
        }
        function check() {
          if (ins.getAttribute("data-ad-status") === "unfilled") collapse();
        }
        if (window.MutationObserver) {
          new MutationObserver(check).observe(ins, { attributes: true, attributeFilter: ["data-ad-status"] });
        }
        setTimeout(function () {
          if (ins.getAttribute("data-ad-status") === "unfilled" || !ins.querySelector("iframe")) collapse();
        }, 4000);
      })();
    });
  }

  /* ---------- 3. 주제별 도구 카드 ---------- */
  function topicOf(slug) {
    var rules = M.topics || [];
    for (var i = 0; i < rules.length; i++) {
      var r = rules[i];
      if (!r || !r.re) return r && r.topic;
      try { if (new RegExp(r.re).test(slug)) return r.topic; } catch (e) {}
    }
    return "business";
  }
  function buildLinks(topic) {
    var lang = C.lang;
    var items = ((M.tools || {})[lang] || {})[topic] || [];
    var out = [];
    var cAf = ((M.coupang || {}).afId || "").trim();
    var usTag = ((M.amazon || {}).usTag || "").trim();
    var jpTag = ((M.amazon || {}).jpTag || "").trim();

    items.forEach(function (it) {
      if (!it || !it.q) return;
      var url, paid = false;
      if (lang === "ko") {
        url = "https://www.coupang.com/np/search?q=" + encodeURIComponent(it.q);
        if (/^AF[0-9A-Za-z]+$/.test(cAf)) { url += "&lptag=" + encodeURIComponent(cAf); paid = true; }
      } else if (lang === "ja") {
        url = "https://www.amazon.co.jp/s?k=" + encodeURIComponent(it.q);
        if (jpTag) { url += "&tag=" + encodeURIComponent(jpTag); paid = true; }
      } else {
        url = "https://www.amazon.com/s?k=" + encodeURIComponent(it.q);
        if (usTag) { url += "&tag=" + encodeURIComponent(usTag); paid = true; }
      }
      out.push({ label: it.label, url: url, paid: paid, store: lang === "ko" ? "쿠팡" : (lang === "ja" ? "Amazon.co.jp" : "Amazon.com") });
    });
    return out;
  }
  function buildReferrals(topic) {
    var out = [];
    var groups = [];
    if (C.lang === "en") groups.push((((M.saas || {})[topic]) || []).concat(((M.saas || {}).all) || []));
    if (C.lang === "ja") groups.push(M.jpTools || []);
    if (C.lang === "ko" || C.lang === "zh") groups.push([]);
    groups.forEach(function (list) {
      (list || []).forEach(function (r) {
        if (r && r.url && /^https?:\/\//.test(r.url)) out.push(r);
      });
    });
    return out;
  }
  function mountAff() {
    var nodes = [].slice.call(document.querySelectorAll("[data-mz-aff]"));
    if (!nodes.length) return;
    if (!C.affAllowed || (!C.slug && !C.topic)) {
      nodes.forEach(function (n) { n.parentNode && n.parentNode.removeChild(n); });
      return;
    }
    var topic = C.topic || topicOf(C.slug);
    var links = buildLinks(topic);
    var refs = buildReferrals(topic);
    if (!links.length && !refs.length) {
      nodes.forEach(function (n) { n.parentNode && n.parentNode.removeChild(n); });
      return;
    }

    var heads = {
      ko: "이 자료와 함께 쓰면 좋은 도구",
      en: "Tools that go with this",
      ja: "この資料と一緒に使う道具",
      zh: "配套实用工具"
    };
    var notes = {
      ko: "쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.",
      en: "As an Amazon Associate we earn from qualifying purchases.",
      ja: "Amazonのアソシエイトとして、適格販売により収入を得ています。",
      zh: "作为 Amazon Associates 成员，我们会从符合条件的购买中获得佣金。"
    };
    var refWord = { ko: "추천 툴", en: "tool", ja: "ツール", zh: "工具" };

    nodes.forEach(function (node) {
      var top = node.getAttribute("data-mz-aff") === "top";   /* 목록 상단 1줄 바 */
      var payCount = 0;
      var wrap = text("div", top ? "mz-aff mz-aff--top" : "mz-aff");
      wrap.appendChild(text(top ? "span" : "p", "mz-aff__h", heads[C.lang] || heads.ko));

      var row = text(top ? "span" : "p", "mz-aff__row");
      function addLink(label, url, paid, store) {
        var a = document.createElement("a");
        a.href = url; a.target = "_blank"; a.rel = paid ? "noopener sponsored" : "noopener";
        a.textContent = label;
        if (store) a.title = store;
        if (paid) payCount++;
        row.appendChild(a);
      }
      links.forEach(function (l, i) {
        if (i) row.appendChild(text("span", "mz-aff__sep", "·"));
        if (!i && top) row.appendChild(document.createTextNode(" "));
        addLink(l.label, l.url, l.paid, l.store);
      });
      refs.forEach(function (r) {
        if (row.childNodes.length) row.appendChild(text("span", "mz-aff__sep", "·"));
        addLink((r.label || "Tool") + " (" + (refWord[C.lang] || "tool") + ")", r.url, true, "");
      });
      wrap.appendChild(row);
      if (payCount) {
        var note = text("span", "mz-aff__note", (top ? "" : "") + (notes[C.lang] || notes.ko));
        wrap.appendChild(note);
      }

      node.parentNode.replaceChild(wrap, node);
    });
  }

  /* ---------- 실행 ---------- */
  ready(function () {
    try {
      if (DBG) document.documentElement.setAttribute("data-mz", JSON.stringify({ page: C.page, lang: C.lang, slug: C.slug, ads: C.adsAllowed, aff: C.affAllowed, topic: C.topic || (C.slug ? topicOf(C.slug) : "") }));
      injectCss();
      mountAds();
      mountAff();
    } catch (e) { if (window.console && console.warn) console.warn("monetize:", e); }
  });
})();
