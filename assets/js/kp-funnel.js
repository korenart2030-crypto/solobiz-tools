/* ============================================================
   kp-funnel.js — GA4(G-JB7RREPJQK) 5대 핵심 동선 이벤트 (2027-01-01)
   ------------------------------------------------------------
   · 목적: korenart.kr 안에서 이용자가 어디서 끊기고 어디서 많이 노는지
     GA4 탐색 보고서에서 바로 보이도록 5개 핵심 이벤트만 조용히 전송한다.
       1) kp_game_start        — 게임 진입/시작 버튼 클릭 · 독립 게임 페이지 시작 (고양이 카페 · 말랑 만두 · Bolt Pop! · Jelly Blocks!)
       2) kp_game_end          — 게임 종료/결과 모달 노출 감지 (DOM 관찰만)
       3) kp_next_game_click   — 결과창·상단·하단에서 다른 게임/오늘의 5칸/반려친구/운세로 이동
       4) kp_webtoon_next_ep   — /read/* 리더에서 다음 컷·다음 화·다음 책·허브 추천 클릭
          (+ 보강) kp_read_75   — /read/* 리더 스크롤 75% 도달 1회
       4-b) kp_read_start · kp_read_depth(10/25/50/75/90/100) · kp_read_leave · kp_read_cta
          — /read/** 전자책·웹툰 정밀 완독·이탈 계측 (2027-01-02)
       5) kp_subscribe_click   — 구독 버튼(polar.sh · pocketsflow · paypal · 구독 CTA) 클릭
       (+ 보너스) kp_campaign_land — UTM(exp_* / portal_endcta) 도착 세션당 1회
   · 안전 원칙
     - 순수 관찰(passive)만: preventDefault/stopPropagation 0 · 클릭/링크/게임 동작 차단 0
     - typeof window.gtag === "function" 일 때만 전송 → gtag 없으면 조용히 0 (에러 0)
     - 개인정보 0: 이메일·이름·자유 텍스트·IP 등 수집/전송 0
       (전송값 = 내부 식별자(game_id/slug/provider/action) · pathname만(쿼리 제외) · lang · utm_*)
     - 기존 화면/UX/광고/게임 로직 0줄 변경
   ============================================================ */
(function () {
  "use strict";

  var W = window, D = document;
  if (W.__kpFunnelInit) return;
  W.__kpFunnelInit = true;

  var LANG_RE = /^(ko|en|ja|zh|de|fr|es)$/;
  var HUB_RE = /^\/play\/(?:(?:ko|en|ja|zh|de|fr|es)\/)?(?:index\.html)?$/;
  var READ_RE = /^\/read\/([a-z0-9][a-z0-9-]*)/i;
  var CAMP_KEY = "kp_camp_land_v1";
  var SEEN = { start: { id: "", t: 0 }, end: 0, played: false, lastPick: "", endedThisPage: false, read75: false };

  /* ---------- 값 정규화 · 수집(화이트리스트) ---------- */
  function normLang(v) {
    v = String(v == null ? "" : v).toLowerCase().replace(/_/g, "-");
    if (!v) return "";
    if (v === "kr") return "ko";
    if (v === "jp") return "ja";
    if (v.indexOf("zh") === 0) return "zh";
    var p = v.slice(0, 2);
    return LANG_RE.test(p) ? p : "";
  }
  function pageLang() {
    var l = "";
    try {
      var m = /^\/(?:play|store|pet)\/(?:[a-z0-9-]+\/)?(ko|en|ja|zh|de|fr|es)(?:\/|$)/i.exec(location.pathname || "");
      if (m) return m[1].toLowerCase();
      l = normLang(W.KP_LANG) || normLang(W.KP && W.KP.lang) || normLang(W.__CME__ && W.__CME__.lang) || normLang(W.DAILY5 && W.DAILY5.lang);
      if (!l) {
        var d = D.documentElement;
        l = normLang((d && (d.getAttribute("lang") || d.getAttribute("data-lang"))) || "");
        if (!l && D.body) l = normLang(D.body.getAttribute("data-lang") || "");
      }
    } catch (e) {}
    return l || "unknown";
  }
  function pagePath() {
    try { return String(location.pathname || "/").slice(0, 160); } catch (e) { return "/"; }
  }
  function readSlug() {
    try { var m = READ_RE.exec(location.pathname || ""); if (m) return m[1].toLowerCase(); } catch (e) {}
    try { if (W.__CME__ && W.__CME__.slug) return String(W.__CME__.slug).toLowerCase().slice(0, 60); } catch (e) {}
    return "";
  }
  function isHub() {
    try { return HUB_RE.test(location.pathname || ""); } catch (e) { return false; }
  }
  function pathGame() {
    var p = "";
    try { p = location.pathname || ""; } catch (e) {}
    var m = /^\/play\/([a-z0-9][a-z0-9-]*)\/?/i.exec(p);
    if (!m) return "";
    var s = m[1].toLowerCase();
    if (LANG_RE.test(s) || s === "index.html") return "";
    return s;
  }
  function urlGame() {
    try {
      var g = new URLSearchParams(location.search || "").get("game");
      return g ? String(g).toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 32) : "";
    } catch (e) { return ""; }
  }
  function cleanId(v) {
    return String(v == null ? "" : v).toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 40);
  }
  function send(name, params) {
    try {
      if (typeof W.gtag !== "function") return false;
      if (W.__kpGaBlocked === true || W["ga-disable-G-JB7RREPJQK"] === true) return false;
      var out = {}, p = params || {}, k, v;
      for (k in p) {
        if (!Object.prototype.hasOwnProperty.call(p, k)) continue;
        v = p[k];
        if (v === null || v === undefined) continue;
        if (typeof v === "number") { if (isFinite(v)) out[k] = v; }
        else if (typeof v === "boolean") out[k] = v;
        else out[k] = String(v).replace(/[\r\n\t]+/g, " ").slice(0, 100);
      }
      W.gtag("event", name, out);
      return true;
    } catch (e) { return false; }
  }

  /* ---------- 진입 경로(entry_src) ---------- */
  function entrySrc() {
    try {
      var q = location.search || "";
      if (/[?&](?:utm_source|utm_campaign|utm_medium)=/i.test(q)) return "portal_cta";
      if (isHub()) return "hub";
      var ref = D.referrer || "";
      if (ref) {
        var rh = ""; try { rh = new URL(ref, location.href).host; } catch (e1) {}
        if (!rh || rh === location.host) {
          if (/\/play\//.test(ref)) return "hub";
          return "direct";
        }
        return "portal_cta";
      }
    } catch (e) {}
    return "direct";
  }

  /* ---------- 보너스: UTM 도착(세션 당 1회) ---------- */
  function campaignLand() {
    try {
      var q = new URLSearchParams(location.search || "");
      var us = q.get("utm_source") || "", uc = q.get("utm_campaign") || "", um = q.get("utm_medium") || "";
      if (!us && !uc) return;
      var seen = ""; try { seen = sessionStorage.getItem(CAMP_KEY) || ""; } catch (eS) {}
      if (seen) return;
      try { sessionStorage.setItem(CAMP_KEY, "1"); } catch (eS2) {}
      send("kp_campaign_land", { utm_source: us.slice(0, 80), utm_campaign: uc.slice(0, 80), utm_medium: um.slice(0, 40), page_path: pagePath(), lang: pageLang() });
    } catch (e) {}
  }

  /* ---------- 1) kp_game_start ---------- */
  function startGame(id, src) {
    id = cleanId(id) || "unknown";
    var now = Date.now();
    /* 같은 게임의 '카드 클릭 → 시작 버튼 → 게임뷰 노출' 연속 감지 중복 방지 (종료 감지 시 해제) */
    if (SEEN.start.id === id && (now - SEEN.start.t) < 60000) return;
    SEEN.start = { id: id, t: now };
    SEEN.played = true;
    SEEN.endedThisPage = false;
    send("kp_game_start", { game_id: id, lang: pageLang(), entry_src: src || entrySrc() });
  }

  /* ---------- 2) kp_game_end ---------- */
  function normOutcome(o) {
    o = String(o || "").toLowerCase();
    if (o === "win") return "win";
    if (o === "loss" || o === "lose") return "loss";
    if (o === "draw") return "draw";
    if (o === "complete") return "complete";
    return "unknown";
  }
  function endGame(id, outcome) {
    var now = Date.now();
    if (now - SEEN.end < 1200) return;
    SEEN.end = now;
    SEEN.endedThisPage = true;
    SEEN.start.id = ""; /* 다음 판/다시 하기 = 새 시작으로 집계 */
    id = cleanId(id) || SEEN.start.lastPick || "unknown";
    send("kp_game_end", { game_id: id, lang: pageLang(), outcome: normOutcome(outcome) });
  }
  function hubOutcome() {
    try {
      var gv = D.getElementById("gameview") || D;
      var els = gv.querySelectorAll(".result--modal, .result");
      for (var i = els.length - 1; i >= 0; i--) {
        var el = els[i];
        if (el.hidden) continue;
        var k = el.getAttribute && el.getAttribute("data-result-kind");
        if (k) return k;
        if (el.className && String(el.className).indexOf("result--celebrate") >= 0) return "win";
      }
    } catch (e) {}
    return "unknown";
  }
  function watchAttr(el, attrs, cb) {
    if (!el || !W.MutationObserver) return;
    try { new MutationObserver(cb).observe(el, { attributes: true, attributeFilter: attrs }); } catch (e) {}
  }

  /* ---------- 3·4) 클릭 분류 ---------- */
  var START_SEL = "[data-game],[data-ai-open],[data-open],[data-fav-open],[data-rec-open],[data-gd-enter],[data-kn-again],[data-kp-over-again],[data-kn-next],[data-kp-over-result]";
  var KSM_SUB_RE = /^(?:bar-btn|start-btn|start-sub|buy-sub|plan-monthly|plan-annual|plan-single|single-buy|start-pick-|start-open-)/;

  function detectSubscribe(el) {
    try {
      if (!el || !el.closest) return "";
      /* (a) 결제 제공자 직링크 */
      var a = el.closest("a[href]");
      if (a) {
        var href = String(a.getAttribute("href") || "");
        var abs = ""; try { abs = new URL(href, location.href).href; } catch (e0) {}
        if (/polar\.sh/i.test(abs)) return "polar";
        if (/pocketsflow\.com/i.test(abs)) return "pocketsflow";
        if (/paypal\.(?:com|me)/i.test(abs)) return "paypal";
        if (/gumroad\.com|whop\.com|creem\.io/i.test(abs)) return "pocketsflow";
        if (/(?:^|\/)#?(?:adfree-sub|subscribe)\b|#adfree-sub/i.test(href) || /\/subscription(?:-|\/|$)/i.test(abs)) return "internal";
      }
      /* (b) 구독 모달 · 구독 스포트라이트 · PDP 구독 CTA */
      if (el.closest(".pdp-hero__cta--sub")) return "internal";
      if (el.closest("[data-kp-spot-cta]")) return "internal";
      if (el.closest("[data-subscribe],[data-kp-sub-cta],#adfree-sub .ksm-btn")) return "internal";
      var ksm = el.closest("[data-ksm]");
      if (ksm) {
        var kv = String(ksm.getAttribute("data-ksm") || "");
        if (KSM_SUB_RE.test(kv)) return "internal";
      }
      /* (c) 구독 문구 버튼(모달·구독 카드 안에서만 — 오탐 최소화) */
      var ctl = el.closest("a,button,[role='button']");
      if (ctl && ctl.closest(".ksm-dialog,.ksm-bar,[data-kp-spot],[data-sub-modal],.kp-w156-card")) {
        var txt = String(ctl.textContent || "").replace(/\s+/g, " ").slice(0, 80);
        if (/구독|subscribe|サブスク|订阅|abonn|suscrib|monthly|annual|요금제/i.test(txt)) return "internal";
      }
    } catch (e) {}
    return "";
  }

  function detectReaderAction(el) {
    try {
      if (!readSlug() || !el || !el.closest) return "";
      var cur = readSlug();
      var a = el.closest("a[href]");
      if (a) {
        var href = String(a.getAttribute("href") || "");
        var p = ""; try { p = new URL(href, location.href).pathname || ""; } catch (e0) {}
        var rm = /^\/read\/([a-z0-9][a-z0-9-]*)/i.exec(p);
        if (rm) { if (rm[1].toLowerCase() !== cur) return "next_book"; }
        if (/^\/(?:play|pet)(?:\/|$)/i.test(p)) return "hub_rec";
      }
      if (el.id === "next" || (el.closest && el.closest("#next"))) return "next_cut";
      var ctl = el.closest("button,[role='button'],a");
      if (ctl) {
        var txt = String(ctl.textContent || "").replace(/\s+/g, " ").trim().slice(0, 40);
        if (/(다음\s*(화|장|책|컷|편)|next\s*(episode|chapter|book)|次へ|下一页|nächste|suivant|siguiente)/i.test(txt)) return "next_ep";
        var rel = ctl.getAttribute && ctl.getAttribute("rel");
        if (rel && /\bnext\b/i.test(rel)) return "next_ep";
        if (ctl.getAttribute && (ctl.getAttribute("data-next") || ctl.getAttribute("data-reader-next") || ctl.getAttribute("data-ep-next"))) return "next_ep";
      }
    } catch (e) {}
    return "";
  }

  function destGameFrom(el) {
    try {
      if (!el || !el.getAttribute) return "";
      var attrs = ["data-game", "data-ai-open", "data-open", "data-fav-open", "data-rec-open", "data-to-game", "data-next-game"];
      for (var i = 0; i < attrs.length; i++) {
        var v = el.getAttribute(attrs[i]);
        if (v) return cleanId(v);
      }
      var a = el.closest ? el.closest("a[href]") : null;
      if (!a) return "";
      var href = String(a.getAttribute("href") || "");
      if (!href || href.charAt(0) === "#") return "";
      var u; try { u = new URL(href, location.href); } catch (e1) { return ""; }
      var h = u.hostname || "";
      if (!(h === location.hostname || /(^|\.)korenart\.kr$|(^|\.)gameok\.net$/i.test(h))) return "";
      var p = u.pathname || "";
      if (/^\/pet(?:\/|$)/i.test(p)) return "pet";
      var m = /^\/play(?:\/([^/]+))?/i.exec(p);
      if (m) {
        var seg = String(m[1] || "").toLowerCase();
        if (!seg || LANG_RE.test(seg)) {
          var g = ""; try { g = (u.searchParams.get("game") || "").toLowerCase(); } catch (e2) {}
          return cleanId(g) || "hub";
        }
        if (seg === "index.html") return "hub";
        return cleanId(seg);
      }
    } catch (e) {}
    return "";
  }

  function startIdFrom(el) {
    try {
      if (!el || !el.getAttribute) return "";
      var attrs = ["data-game", "data-ai-open", "data-open", "data-fav-open", "data-rec-open"];
      for (var i = 0; i < attrs.length; i++) {
        var v = el.getAttribute(attrs[i]);
        if (v) return cleanId(v);
      }
      if (el.hasAttribute("data-gd-enter") || el.hasAttribute("data-kn-again") || el.hasAttribute("data-kp-over-again") || el.hasAttribute("data-kn-next")) {
        var kid = cleanId(W.KP && W.KP.cur && W.KP.cur.id) || cleanId(SEEN.lastPick) || urlGame() || pathGame();
        if (kid) return kid;
      }
      var eid = String(el.id || "");
      var pg = pathGame();
      if ((eid === "btnPlay" || eid === "btnAgain" || eid === "btnRevive") && pg === "cat-cafe-defender") return "cat-cafe-defender";
    } catch (e) {}
    return "";
  }

  function currentCtx() {
    if (isHub()) return "hub";
    return pathGame() || "";
  }

  /* ---------- 클릭 리스너 (순수 관찰 · passive, preventDefault 0) ---------- */
  function onClick(ev) {
    try {
      if (!ev) return;
      var t = ev.target;
      if (t && t.nodeType !== 1) t = t.parentElement;
      if (!t || !t.closest) return;
      var el = t.closest("a,button,[role='button'],[data-game],[data-ai-open],[data-open],[data-gd-enter],[data-fav-open],[data-rec-open],[data-kp-spot-cta],[data-ksm]") || t;

      /* 5) 구독 */
      var prov = detectSubscribe(el);
      if (prov) {
        send("kp_subscribe_click", { provider: prov, lang: pageLang(), page_path: pagePath() });
        return;
      }

      /* 4) 웹툰/전자책 리더 다음 동작 */
      if (readSlug()) {
        var ra = detectReaderAction(el);
        if (ra) send("kp_webtoon_next_ep", { slug: readSlug(), lang: pageLang(), action: ra });
      }

      /* 1) 시작 · 3) 다음 게임 */
      var startEl = el.closest ? el.closest(START_SEL) : null;
      var sid = startEl ? startIdFrom(startEl) : "";
      var dest = destGameFrom(el);
      var hadPlayed = SEEN.played || !!SEEN.start.id || SEEN.endedThisPage;

      if (dest && dest !== currentCtx()) {
        var isEntryCard = !!(startEl && sid && (startEl.hasAttribute("data-game") || startEl.hasAttribute("data-ai-open") || startEl.hasAttribute("data-open") || startEl.hasAttribute("data-fav-open") || startEl.hasAttribute("data-rec-open")));
        if (!isEntryCard || hadPlayed) {
          send("kp_next_game_click", { from_path: pagePath(), to_game: dest, lang: pageLang() });
        }
      }
      if (sid) {
        SEEN.lastPick = sid;
        startGame(sid, entrySrc());
      }
    } catch (e) {}
  }

  /* ---------- 스크롤 75% (kp_read_75, 선택 보강) ---------- */
  function onScroll() {
    if (SEEN.read75 || !readSlug()) return;
    try {
      var de = D.documentElement, b = D.body || de;
      var top = W.pageYOffset || de.scrollTop || (b && b.scrollTop) || 0;
      var vh = W.innerHeight || de.clientHeight || 0;
      var sh = Math.max(de.scrollHeight || 0, (b && b.scrollHeight) || 0);
      var denom = sh - vh;
      if (denom <= 0) return;
      if ((top / denom) >= 0.75) {
        SEEN.read75 = true;
        send("kp_read_75", { slug: readSlug(), lang: pageLang(), pct: 75 });
      }
    } catch (e) {}
  }

  /* ---------- /read/** 전자책·웹툰 정밀 완독/이탈 계측 ----------
     kp_read_start   : 리더 진입 1회 — book_id·lang·kind(book|webtoon)·total_sections
     kp_read_depth   : 진행률 10·25·50·75·90·100% 각 1회 — pct·active_sec(탭 보이는 시간만)·section_idx
     kp_read_leave   : 탭 숨김(visibilitychange hidden)·pagehide — max_pct·active_sec·last_section·completed
                       (GA4 transport_type:'beacon' · 같은 상태 중복 전송 방지)
     kp_read_cta     : 리더에서 다음 책·게임·PDF 소장·스토어·뉴스레터로 나가는 링크 클릭
     · 순수 관찰(passive)만 — 화면/동작/스크롤 로직 변경 0
     · kp-ga4-guard.js 차단 환경(__kpGaBlocked / ga-disable)에서는 아예 초기화하지 않아 전송 0
     · 개인정보 0: 경로 slug·언어·숫자 카운터만 (쿼리·이메일·자유 텍스트 0) */
  var RD = null;
  var RD_SELS = ["section.page", "section.sec", "main section[data-idx]", "main section[data-toc]", "main > section"];

  function isReaderPage() {
    try {
      var p = location.pathname || "";
      if (!/^\/read\/[a-z0-9]/i.test(p)) return false;
      if (/^\/read\/(?:index\.html)?\/?$/i.test(p)) return false;
      return !!readSlug();
    } catch (e) { return false; }
  }

  function rdBuild() {
    try {
      var cme = W.__CME__;
      if (cme && cme.panels && cme.panels.length) {
        return { kind: "webtoon", webtoon: true, total: cme.panels.length, els: null, paged: false };
      }
    } catch (e) {}
    var els = [], sel = "";
    for (var s = 0; s < RD_SELS.length; s++) {
      try {
        var q = D.querySelectorAll(RD_SELS[s]);
        if (q && q.length >= 2) { els = Array.prototype.slice.call(q); sel = RD_SELS[s]; break; }
      } catch (e) {}
    }
    if (!els.length) return { kind: "book", webtoon: false, total: 0, els: [], paged: false, sel: "" };
    var paged = false;
    try {
      for (var i = 0; i < Math.min(els.length, 5); i++) {
        var cs = W.getComputedStyle ? W.getComputedStyle(els[i]) : null;
        if (cs && cs.display === "none") { paged = true; break; }
      }
    } catch (e) {}
    return { kind: "book", webtoon: false, total: els.length, els: els, paged: paged, sel: sel };
  }

  function rdWebtoonPos(rd) {
    var total = rd.total, idx = 1;
    try {
      var b = D.body;
      var pageMode = !!(b && b.classList && b.classList.contains("page"));
      var pager = D.getElementById("pager");
      if (pageMode && pager && pager.clientWidth > 0) {
        var slides = pager.querySelectorAll(".slide");
        if (slides && slides.length) {
          var sl = Math.max(0, Math.min(slides.length - 1, Math.round(pager.scrollLeft / pager.clientWidth)));
          var cur = slides[sl];
          var ds = cur && cur.getAttribute ? cur.getAttribute("data-s") : "";
          if (ds === "cta") idx = total;
          else {
            var G = 1;
            try { var f = slides[0] ? slides[0].querySelectorAll("img").length : 1; if (f > 0) G = f; } catch (eG) {}
            idx = Math.min(total, Math.max(1, sl * G + 1));
          }
          return { idx: idx, pct: Math.round((idx / total) * 100) };
        }
      }
      var sc = D.getElementById("scroll") || D;
      var figs = sc.querySelectorAll("figure");
      var best = 0, mid = 110;
      try {
        var head = D.querySelector("header.top, header");
        mid = ((head && head.offsetHeight) || 80) + 30;
      } catch (eH) {}
      if (figs && figs.length) {
        for (var i = 0; i < figs.length && i < total; i++) {
          var r = figs[i].getBoundingClientRect();
          if (r.top <= mid) best = i;
        }
      }
      var de = D.documentElement;
      var topY = W.pageYOffset || de.scrollTop || 0;
      var vh = W.innerHeight || de.clientHeight || 1;
      var dh = Math.max(de.scrollHeight || 0, (D.body && D.body.scrollHeight) || 0, vh);
      if (W.scrollY < 40 && topY < 40) best = 0;
      if (topY + vh >= dh - 4) best = total - 1;
      idx = Math.max(1, Math.min(total, best + 1));
      return { idx: idx, pct: Math.round((idx / total) * 100) };
    } catch (e) {}
    return { idx: idx, pct: Math.round((idx / total) * 100) };
  }

  function rdBookPos(rd) {
    var total = rd.total || 1, idx = 1, pct = 0, els = rd.els || [];
    try {
      if (rd.paged) {
        var act = -1;
        for (var i = 0; i < els.length; i++) {
          var cl = els[i].classList;
          if (cl && (cl.contains("active") || cl.contains("on") || cl.contains("cur") || cl.contains("is-on"))) { act = i; break; }
        }
        if (act < 0) {
          for (var k = 0; k < els.length; k++) {
            var disp = "";
            try { disp = W.getComputedStyle(els[k]).display; } catch (eD) {}
            if (disp !== "none") { act = k; break; }
          }
        }
        if (act < 0) return null;
        idx = act + 1;
        return { idx: idx, pct: Math.round((idx / total) * 100) };
      }
      var de = D.documentElement, b = D.body || de;
      var top = W.pageYOffset || de.scrollTop || (b && b.scrollTop) || 0;
      var vh = W.innerHeight || de.clientHeight || 1;
      var dh = Math.max(de.scrollHeight || 0, (b && b.scrollHeight) || 0, vh);
      var denom = dh - vh;
      var sp = denom <= 4 ? 100 : Math.max(0, Math.min(100, Math.floor((top / denom) * 100)));
      if (top + vh >= dh - 2) sp = 100;
      var reached = 0;
      if (els.length) {
        for (var j = 0; j < els.length; j++) {
          var r = els[j].getBoundingClientRect();
          if (r.top <= vh * 0.65) reached = j; else break;
        }
        if (sp >= 100) reached = total - 1;
        idx = Math.min(total, reached + 1);
      } else {
        idx = Math.max(1, Math.min(total, Math.round((sp / 100) * (total - 1)) + 1));
      }
      return { idx: idx, pct: sp };
    } catch (e) {}
    return { idx: idx, pct: pct };
  }

  function rdActiveSec() {
    if (!RD) return 0;
    var ms = RD.activeMs + ((D.hidden || !RD.visSince) ? 0 : (Date.now() - RD.visSince));
    return Math.max(0, Math.round(ms / 1000));
  }

  function rdUpdate() {
    if (!RD) return;
    try {
      if (!RD.total || (!RD.built.webtoon && (!RD.built.els || !RD.built.els.length))) {
        var b2 = rdBuild();
        if (b2.total) { RD.built = b2; RD.total = b2.total; RD.kind = b2.kind; }
      }
      var total = RD.total || 1;
      var pos = RD.built.webtoon ? rdWebtoonPos(RD.built) : rdBookPos(RD.built);
      if (!pos || !isFinite(pos.idx)) return;
      var pct = Math.max(0, Math.min(100, Math.round(pos.pct)));
      if (pos.idx > 0) RD.lastIdx = Math.max(1, Math.min(total, pos.idx));
      if (pct > RD.maxPct) RD.maxPct = pct;
      if (pct >= 100 || RD.lastIdx >= total) { RD.maxPct = Math.max(RD.maxPct, 100); RD.done = true; }
      if (!RD.started) {
        RD.started = true;
        send("kp_read_start", { book_id: RD.book, lang: RD.lang, kind: RD.kind, total_sections: total });
      }
      for (var i = 0; i < RD.thresholds.length; i++) {
        var t = RD.thresholds[i];
        if (!RD.fired[t] && RD.maxPct >= t) {
          RD.fired[t] = true;
          send("kp_read_depth", { book_id: RD.book, lang: RD.lang, kind: RD.kind, pct: t, active_sec: rdActiveSec(), section_idx: RD.lastIdx, total_sections: total });
        }
      }
    } catch (e) {}
  }

  function rdLeave(reason) {
    if (!RD) return;
    try {
      rdUpdate();
      var a = rdActiveSec();
      var total = RD.total || 1;
      var sig = RD.maxPct + "|" + RD.lastIdx + "|" + (RD.done ? 1 : 0) + "|" + a;
      var now = Date.now();
      if (now - RD.lastLeaveT < 1200) return;
      if (sig === RD.lastLeaveSig && now - RD.lastLeaveT < 30000) return;
      RD.lastLeaveSig = sig; RD.lastLeaveT = now; RD.leaveN++;
      send("kp_read_leave", {
        book_id: RD.book, lang: RD.lang, kind: RD.kind,
        max_pct: RD.maxPct, active_sec: a, last_section: RD.lastIdx,
        total_sections: total, completed: RD.done ? 1 : 0,
        leave_reason: reason, leave_n: RD.leaveN,
        transport_type: "beacon"
      });
    } catch (e) {}
  }

  function rdCtaClass(el) {
    try {
      if (!el || !el.closest) return null;
      var a = el.closest("a[href]");
      var ctl = a || el.closest("button,[role='button'],input[type='submit']");
      if (!ctl) return null;
      var href = a ? String(a.getAttribute("href") || "") : "";
      var host = "", path = "";
      if (href) {
        if (/^(?:#|javascript:)/i.test(href)) return null;
        try { var u = new URL(href, location.href); host = (u.hostname || "").toLowerCase(); path = u.pathname || ""; } catch (eU) { return null; }
      }
      var txt = String((ctl.textContent || "") + " " + ((ctl.getAttribute && (ctl.getAttribute("aria-label") || ctl.getAttribute("title"))) || "")).replace(/\s+/g, " ").trim().toLowerCase().slice(0, 120);
      var sameHost = (host === String(location.hostname || "").toLowerCase()) || /(^|\.)korenart\.kr$/.test(host);
      var type = "", dest = "";
      if (a && sameHost) {
        var m = /^\/read\/([a-z0-9][a-z0-9-]*)/i.exec(path);
        if (m && m[1].toLowerCase() !== readSlug()) { type = "next_book"; dest = m[1].toLowerCase(); }
        if (!type && /^\/play(?:\/|$)/i.test(path)) { type = "game"; dest = path; }
        if (!type && /^\/store\/p\//i.test(path)) { type = "pdf"; dest = path; }
        if (!type && /^\/store(?:\/|$)/i.test(path)) { type = "store"; dest = path; }
        if (!type && /^\/read\/?$/i.test(path)) { type = "next_book"; dest = "/read/"; }
        if (!type && /(?:newsletter|subscribe|mailing)/i.test(path)) { type = "newsletter"; dest = path; }
      } else if (a && /(^|\.)gameok\.net$/i.test(host)) {
        type = "game"; dest = path || "/";
      } else if (a && /(?:newsletter|substack|mailchimp|buttondown|beehiiv)/i.test(host + path + " " + txt)) {
        type = "newsletter"; dest = host + path;
      }
      if (!type && /(?:뉴스레터|newsletter|이메일\s*구독|email updates|mailing list)/i.test(txt)) {
        type = "newsletter"; dest = path || host || "button";
      }
      if (!type) return null;
      return { type: type, dest: String(dest || "").slice(0, 90) };
    } catch (e) { return null; }
  }

  function initReadDepth() {
    if (RD || !isReaderPage()) return;
    /* 차단 환경(내부·자동화·봇)은 초기화 자체를 하지 않는다 — 리스너·타이머·전송 0 */
    if (W.__kpGaBlocked === true || W["ga-disable-G-JB7RREPJQK"] === true) return;
    var rd = rdBuild();
    var total = rd.total;
    if (!total) {
      try {
        var de = D.documentElement, vh = W.innerHeight || de.clientHeight || 800;
        var dh = Math.max(de.scrollHeight || 0, (D.body && D.body.scrollHeight) || 0, vh);
        total = Math.max(1, Math.min(500, Math.round(dh / vh)));
      } catch (e) { total = 1; }
    }
    RD = {
      built: rd, total: total, kind: rd.kind, book: readSlug(), lang: pageLang(),
      started: false, activeMs: 0, visSince: D.hidden ? 0 : Date.now(),
      maxPct: 0, lastIdx: 1, done: false, fired: {}, thresholds: [10, 25, 50, 75, 90, 100],
      leaveN: 0, lastLeaveSig: "", lastLeaveT: 0, timer: 0
    };
    try {
      D.addEventListener("visibilitychange", function () {
        if (!RD) return;
        if (D.hidden) {
          if (RD.visSince) { RD.activeMs += Date.now() - RD.visSince; RD.visSince = 0; }
          rdLeave("hidden");
        } else {
          RD.visSince = Date.now();
          rdUpdate();
        }
      });
      W.addEventListener("pagehide", function () {
        if (!RD) return;
        if (!D.hidden && RD.visSince) { RD.activeMs += Date.now() - RD.visSince; RD.visSince = 0; }
        rdLeave("pagehide");
      });
      W.addEventListener("pageshow", function () { if (RD && !D.hidden) RD.visSince = Date.now(); });
    } catch (e) {}
    try { D.addEventListener("scroll", rdUpdate, { capture: true, passive: true }); } catch (e) { try { W.addEventListener("scroll", rdUpdate); } catch (e2) {} }
    try { W.addEventListener("resize", rdUpdate, { passive: true }); } catch (e) {}
    try { D.addEventListener("click", function () { setTimeout(rdUpdate, 0); }, true); } catch (e) {}
    try { D.addEventListener("keyup", function () { setTimeout(rdUpdate, 0); }, true); } catch (e) {}
    /* 페이지 넘김 함수(window.show/__show) 감싸기 — 반환값·인자 그대로 */
    try {
      var wrapShow = function (name) {
        var orig = W[name];
        if (typeof orig !== "function" || orig.__kpRd) return;
        var wrapped = function () { var r = orig.apply(this, arguments); try { setTimeout(rdUpdate, 0); } catch (e) {} return r; };
        wrapped.__kpRd = 1;
        try { W[name] = wrapped; } catch (e) {}
      };
      wrapShow("show"); wrapShow("__show");
    } catch (e) {}
    /* 리더 → 다음 책·게임·PDF 소장·스토어·뉴스레터 클릭 */
    try {
      D.addEventListener("click", function (ev) {
        try {
          if (!RD) return;
          var t = ev.target;
          if (t && t.nodeType !== 1) t = t.parentElement;
          if (!t || !t.closest) return;
          var c = rdCtaClass(t);
          if (!c) return;
          rdUpdate();
          send("kp_read_cta", { book_id: RD.book, lang: RD.lang, kind: RD.kind, cta: c.type, dest: c.dest, pct: RD.maxPct, section_idx: RD.lastIdx, active_sec: rdActiveSec() });
        } catch (e) {}
      }, { capture: true, passive: true });
    } catch (e) {}
    try { RD.timer = setInterval(rdUpdate, 700); } catch (e) {}
    rdUpdate();
  }

  /* ---------- 부트 ---------- */
  function boot() {
    try {
      campaignLand();

      /* 클릭 · 스크롤: 순수 관찰만 */
      try { D.addEventListener("click", onClick, { capture: true, passive: true }); } catch (eL) { D.addEventListener("click", onClick, true); }
      if (readSlug()) {
        try { W.addEventListener("scroll", onScroll, { passive: true }); } catch (eS0) { W.addEventListener("scroll", onScroll); }
        setTimeout(onScroll, 400);
        initReadDepth();
      }

      /* 2) 종료 감지 — 허브: body[data-kp-game-ended="1"] · #gameview 노출 */
      var body = D.body;
      if (body) {
        watchAttr(body, ["data-kp-game-ended"], function () {
          try {
            if (body.getAttribute("data-kp-game-ended") === "1") {
              var gid = cleanId(W.KP && W.KP.cur && W.KP.cur.id) || cleanId(SEEN.lastPick) || pathGame() || "unknown";
              endGame(gid, hubOutcome());
            }
          } catch (e) {}
        });
      }
      var gv = D.getElementById("gameview");
      if (gv) {
        watchAttr(gv, ["hidden"], function () {
          try {
            if (!gv.hidden) {
              var g2 = cleanId(W.KP && W.KP.cur && W.KP.cur.id) || cleanId(SEEN.lastPick) || urlGame() || "unknown";
              startGame(g2, entrySrc());
            }
          } catch (e) {}
        });
      }

      /* 2) 종료 감지 — 고양이 카페 디펜더(#overOverlay) · 시작(#titleOverlay / #btnPlay) — 이 페이지에서만 */
      var pg0 = pathGame();
      var ov = D.getElementById("overOverlay");
      if (ov && pg0 === "cat-cafe-defender") {
        watchAttr(ov, ["class"], function () {
          try { if (String(ov.className).indexOf("hidden") < 0) endGame("cat-cafe-defender", "loss"); } catch (e) {}
        });
      }
      var to = D.getElementById("titleOverlay");
      if (to && pg0 === "cat-cafe-defender") {
        watchAttr(to, ["class"], function () {
          try { if (String(to.className).indexOf("hidden") >= 0) startGame("cat-cafe-defender", entrySrc()); } catch (e) {}
        });
      }

      /* 2) 말랑 만두 찜통 — #titleOverlay 가 hidden 되면 시작 · #overOverlay 노출=종료(loss) · 게임오버 숨김(이어하기·처음부터)=새 시작 */
      if (pg0 === "dumpling-steamer") {
        var dsTitle = D.getElementById("titleOverlay");
        if (dsTitle) {
          watchAttr(dsTitle, ["class"], function () {
            try { if (String(dsTitle.className).indexOf("hidden") >= 0) startGame("dumpling-steamer", entrySrc()); } catch (e) {}
          });
        }
        var dsOver = D.getElementById("overOverlay");
        if (dsOver) {
          var dsPrevHidden = String(dsOver.className).indexOf("hidden") >= 0;
          watchAttr(dsOver, ["class"], function () {
            try {
              var dsHidden = String(dsOver.className).indexOf("hidden") >= 0;
              if (dsPrevHidden && !dsHidden) endGame("dumpling-steamer", "loss");
              else if (!dsPrevHidden && dsHidden) startGame("dumpling-steamer", entrySrc());
              dsPrevHidden = dsHidden;
            } catch (e) {}
          });
        }
      }

      /* 2) Bolt Pop! — body[data-state]: playing 진입=시작 · over 진입=종료(loss) (paused 복귀·광고 취소 복귀는 제외) */
      if (pg0 === "bolt-pop") {
        var bpBody = D.body;
        if (bpBody) {
          var bpPrev = String(bpBody.getAttribute("data-state") || "");
          if (W.MutationObserver) {
            try {
              new MutationObserver(function () {
                try {
                  var cur = String(bpBody.getAttribute("data-state") || "");
                  if (cur === bpPrev) return;
                  if (cur === "playing" && bpPrev !== "paused") startGame("bolt-pop", entrySrc());
                  else if (cur === "over" && bpPrev === "playing") endGame("bolt-pop", "loss");
                  bpPrev = cur;
                } catch (e) {}
              }).observe(bpBody, { attributes: true, attributeFilter: ["data-state"] });
            } catch (e) {}
          }
        }
      }

      /* 2) Jelly Blocks! — #titleOverlay hidden=시작 · #gameoverOverlay 노출=종료(loss) · 게임오버 숨김(다시 시작·폭탄 이어하기)=새 시작 */
      if (pg0 === "jelly-blocks") {
        var jbTitle = D.getElementById("titleOverlay");
        if (jbTitle) {
          watchAttr(jbTitle, ["class"], function () {
            try { if (String(jbTitle.className).indexOf("hidden") >= 0) startGame("jelly-blocks", entrySrc()); } catch (e) {}
          });
        }
        var jbOver = D.getElementById("gameoverOverlay");
        if (jbOver) {
          var jbPrevHidden = String(jbOver.className).indexOf("hidden") >= 0;
          watchAttr(jbOver, ["class"], function () {
            try {
              var isHidden = String(jbOver.className).indexOf("hidden") >= 0;
              if (jbPrevHidden && !isHidden) endGame("jelly-blocks", "loss");
              else if (!jbPrevHidden && isHidden) startGame("jelly-blocks", entrySrc());
              jbPrevHidden = isHidden;
            } catch (e) {}
          });
        }
      }

      /* 2) 종료 감지 — 오늘의 5칸(#d5-result 노출) · 시작(페이지 진입) */
      var d5r = D.getElementById("d5-result");
      if (d5r) {
        watchAttr(d5r, ["hidden"], function () {
          try {
            if (!d5r.hidden) {
              var sc = (D.getElementById("d5-score") || {}).textContent || "";
              endGame("daily", /^\s*5\s*\/\s*5/.test(sc) ? "win" : "complete");
            }
          } catch (e) {}
        });
      }
      var pg = pathGame();
      if (pg === "daily") startGame("daily", entrySrc());
      else if (isHub()) {
        var ug = urlGame();
        if (ug) startGame(ug, entrySrc());
      }
    } catch (e) {}
  }

  if (D.readyState === "loading") {
    D.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
