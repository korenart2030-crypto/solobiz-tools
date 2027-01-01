/* ============================================================
   kp-funnel-batch6.js — GA4(G-JB7RREPJQK) 배치6 ⑪ Honey Stack! · ⑫ Mochi Slice! · ⑬ Cookie Pop! 통합 계측 (2027-01-02)
   ------------------------------------------------------------
   · 대상: korenart.kr/play/honey-stack/ · /play/mochi-slice/ · /play/cookie-pop/
   · 배치2 kp-funnel.js · 배치3 kp-funnel-batch3.js · 배치4 kp-funnel-batch4.js ·
     배치5 kp-funnel-boba.js · kp-funnel-neon.js 와 파일이 겹치지 않도록 독립 파일로 분리했다
     (같은 페이지에 다른 kp-funnel 은 로드되지 않는다).
   · 이벤트 이름·파라미터 형태는 kp-funnel.js 와 동일:
       1) kp_game_start       { game_id, lang, entry_src }
       2) kp_game_end         { game_id, lang, outcome }   (win | loss)
       3) kp_next_game_click  { from_path, to_game, lang }  (← 허브 링크 클릭)
   · 안전 원칙
     - 순수 관찰(passive)만: preventDefault/stopPropagation 0 · 게임 코드 0줄 변경
     - typeof window.gtag === "function" 일 때만 전송 → gtag 없으면 조용히 0 (에러 0)
     - 개인정보 0 · 저장 0 · 전송값은 내부 식별자(game_id) · pathname(쿼리 제외) · lang 뿐
   ============================================================ */
(function () {
  "use strict";

  var W = window, D = document;
  if (W.__kpFunnelBatch6Init) return;
  W.__kpFunnelBatch6Init = true;

  var LANG_RE = /^(ko|en|ja|zh|de|fr|es)$/;
  var SEEN = { startId: "", startT: 0, endT: 0 };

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
    try {
      var d = D.documentElement;
      var l = normLang((d && d.getAttribute("lang")) || "");
      if (!l && D.body) l = normLang(D.body.getAttribute("data-lang") || "");
      return l || "unknown";
    } catch (e) { return "unknown"; }
  }
  function pagePath() {
    try { return String(location.pathname || "/").slice(0, 160); } catch (e) { return "/"; }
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
  function cleanId(v) {
    return String(v == null ? "" : v).toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 40);
  }
  function entrySrc() {
    try {
      var q = location.search || "";
      if (/[?&](?:utm_source|utm_campaign|utm_medium)=/i.test(q)) return "portal_cta";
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
  function normOutcome(o) {
    o = String(o || "").toLowerCase();
    if (o === "win") return "win";
    if (o === "loss" || o === "lose") return "loss";
    if (o === "draw") return "draw";
    if (o === "complete") return "complete";
    return "unknown";
  }
  function startGame(id, src) {
    id = cleanId(id) || "unknown";
    var now = Date.now();
    /* 같은 게임의 연속 감지 중복 방지 (종료 감지 시 해제 → 다음 레벨/부활/다시 도전 = 새 시작) */
    if (SEEN.startId === id && (now - SEEN.startT) < 60000) return;
    SEEN.startId = id; SEEN.startT = now;
    send("kp_game_start", { game_id: id, lang: pageLang(), entry_src: src || entrySrc() });
  }
  function endGame(id, outcome) {
    var now = Date.now();
    if (now - SEEN.endT < 1200) return;
    SEEN.endT = now;
    SEEN.startId = "";
    send("kp_game_end", { game_id: cleanId(id) || "unknown", lang: pageLang(), outcome: normOutcome(outcome) });
  }

  /* ---------- ← 허브 / 게임 링크 클릭 분류 (순수 관찰) ---------- */
  function onClick(ev) {
    try {
      if (!ev) return;
      var t = ev.target;
      if (t && t.nodeType !== 1) t = t.parentElement;
      if (!t || !t.closest) return;
      var a = t.closest("a[href]");
      if (!a) return;
      var href = String(a.getAttribute("href") || "");
      if (!href || href.charAt(0) === "#") return;
      var u; try { u = new URL(href, location.href); } catch (e1) { return; }
      var h = u.hostname || "";
      if (!(h === location.hostname || /(^|\.)korenart\.kr$|(^|\.)gameok\.net$/i.test(h))) return;
      var p = u.pathname || "";
      var m = /^\/play(?:\/([^/]+))?/i.exec(p);
      if (!m) return;
      var seg = String(m[1] || "").toLowerCase();
      var dest = (!seg || LANG_RE.test(seg) || seg === "index.html") ? "hub" : cleanId(seg);
      if (!dest) return;
      send("kp_next_game_click", { from_path: pagePath(), to_game: dest, lang: pageLang() });
    } catch (e) {}
  }

  /* ---------- ⑪ Honey Stack! — #titleScreen · #completeCard · #overCard hidden 관찰 ----------
     제목 화면 노출 = title · 클리어 카드 노출 = complete · 게임오버 카드 노출 = over · 셋 다 숨김 = playing
     title→playing = 시작 · playing→complete = 종료(win) · playing→over = 종료(loss)
     complete/over 뒤 playing 복귀(다음 레벨·부활·다시 도전) = 새 시작 (배치3 부활 규칙과 동일) */
  function watchHoney() {
    var ts = D.getElementById("titleScreen");
    var cc = D.getElementById("completeCard");
    var oc = D.getElementById("overCard");
    if (!ts || !cc || !oc || !W.MutationObserver) return;
    function phase() {
      if (!ts.hidden) return "title";
      if (!cc.hidden) return "complete";
      if (!oc.hidden) return "over";
      return "playing";
    }
    var prev = phase();
    function onChange() {
      try {
        var cur = phase();
        if (cur === prev) return;
        if (cur === "playing" && (prev === "title" || prev === "complete" || prev === "over")) startGame("honey-stack", entrySrc());
        else if (cur === "complete" && prev === "playing") endGame("honey-stack", "win");
        else if (cur === "over" && prev === "playing") endGame("honey-stack", "loss");
        prev = cur;
      } catch (e) {}
    }
    try {
      var mo = new MutationObserver(onChange);
      mo.observe(ts, { attributes: true, attributeFilter: ["hidden"] });
      mo.observe(cc, { attributes: true, attributeFilter: ["hidden"] });
      mo.observe(oc, { attributes: true, attributeFilter: ["hidden"] });
    } catch (e) {}
  }

  /* ---------- ⑫ Mochi Slice! — #titleScreen · #overCard · #allClearCard hidden 관찰 ----------
     title→playing = 시작 · playing→over = 종료(loss) · playing→all = 종료(win)
     스테이지 클리어 배너는 모달이 아니라 게임이 이어지므로 새 이벤트 없음(연속 플레이)
     over/all 뒤 playing 복귀(부활·다시 도전) = 새 시작 */
  function watchMochi() {
    var ts = D.getElementById("titleScreen");
    var oc = D.getElementById("overCard");
    var ac = D.getElementById("allClearCard");
    if (!ts || !oc || !ac || !W.MutationObserver) return;
    function phase() {
      if (!ts.hidden) return "title";
      if (!oc.hidden) return "over";
      if (!ac.hidden) return "all";
      return "playing";
    }
    var prev = phase();
    function onChange() {
      try {
        var cur = phase();
        if (cur === prev) return;
        if (cur === "playing" && (prev === "title" || prev === "over" || prev === "all")) startGame("mochi-slice", entrySrc());
        else if (cur === "over" && prev === "playing") endGame("mochi-slice", "loss");
        else if (cur === "all" && prev === "playing") endGame("mochi-slice", "win");
        prev = cur;
      } catch (e) {}
    }
    try {
      var mo = new MutationObserver(onChange);
      mo.observe(ts, { attributes: true, attributeFilter: ["hidden"] });
      mo.observe(oc, { attributes: true, attributeFilter: ["hidden"] });
      mo.observe(ac, { attributes: true, attributeFilter: ["hidden"] });
    } catch (e) {}
  }

  /* ---------- ⑬ Cookie Pop! — #titleScreen · #ovClear · #ovOut class("hide") 관찰 ----------
     제목 화면 노출 = title · 클리어 오버레이 노출 = clear · 이동 소진 오버레이 노출 = out · 그 외 = playing
     (일시정지·광고 오버레이는 playing 유지)
     title→playing = 시작 · playing→clear = 종료(win) · playing→out = 종료(loss)
     clear/out 뒤 playing 복귀(다음 레벨·다시 도전) = 새 시작 */
  function watchCookie() {
    var ts = D.getElementById("titleScreen");
    var cl = D.getElementById("ovClear");
    var ou = D.getElementById("ovOut");
    if (!ts || !cl || !ou || !W.MutationObserver) return;
    function hasHide(el) { return el.classList.contains("hide"); }
    function phase() {
      if (!hasHide(ts)) return "title";
      if (!hasHide(cl)) return "clear";
      if (!hasHide(ou)) return "out";
      return "playing";
    }
    var prev = phase();
    function onChange() {
      try {
        var cur = phase();
        if (cur === prev) return;
        if (cur === "playing" && (prev === "title" || prev === "clear" || prev === "out")) startGame("cookie-pop", entrySrc());
        else if (cur === "clear" && prev === "playing") endGame("cookie-pop", "win");
        else if (cur === "out" && prev === "playing") endGame("cookie-pop", "loss");
        prev = cur;
      } catch (e) {}
    }
    try {
      var mo = new MutationObserver(onChange);
      mo.observe(ts, { attributes: true, attributeFilter: ["class"] });
      mo.observe(cl, { attributes: true, attributeFilter: ["class"] });
      mo.observe(ou, { attributes: true, attributeFilter: ["class"] });
    } catch (e) {}
  }

  function boot() {
    try {
      try { D.addEventListener("click", onClick, { capture: true, passive: true }); } catch (eL) { D.addEventListener("click", onClick, true); }
      var pg = pathGame();
      if (pg === "honey-stack") watchHoney();
      else if (pg === "mochi-slice") watchMochi();
      else if (pg === "cookie-pop") watchCookie();
    } catch (e) {}
  }

  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
