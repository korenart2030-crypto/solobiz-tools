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

  /* ---------- 부트 ---------- */
  function boot() {
    try {
      campaignLand();

      /* 클릭 · 스크롤: 순수 관찰만 */
      try { D.addEventListener("click", onClick, { capture: true, passive: true }); } catch (eL) { D.addEventListener("click", onClick, true); }
      if (readSlug()) {
        try { W.addEventListener("scroll", onScroll, { passive: true }); } catch (eS0) { W.addEventListener("scroll", onScroll); }
        setTimeout(onScroll, 400);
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
