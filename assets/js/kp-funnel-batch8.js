/* ============================================================
   kp-funnel-batch8.js — GA4(G-JB7RREPJQK) 배치8 ⑮ Dice Glow! · ⑯ Stack Café! 계측 (2027-01-02)
   ------------------------------------------------------------
   · 대상: korenart.kr/play/dice-glow/ · korenart.kr/play/stack-cafe/
   · 배치2 kp-funnel.js · 배치3 kp-funnel-batch3.js · 배치4 kp-funnel-batch4.js ·
     배치5 kp-funnel-boba.js · kp-funnel-neon.js · 배치6 kp-funnel-batch6.js ·
     배치7 kp-funnel-batch7.js 와 파일이 겹치지 않도록 독립 파일로 분리했다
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
  if (W.__kpFunnelBatch8Init) return;
  W.__kpFunnelBatch8Init = true;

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

  function hasHide(el) { return el.classList.contains("hide"); }

  /* ---------- ⑮ Dice Glow! — #titleScreen · #playScreen · #ovClear · #ovOut · #ovPause class("hide") 관찰 ----------
     #titleScreen 노출 = title · #ovClear 노출 = clear · #ovOut 노출 = out · #ovPause 노출 = paused · 그 외 = playing
     title→playing = 시작 · playing→clear = 종료(win) · playing→out = 종료(loss)
     clear/out 뒤 playing 복귀(다음 스테이지·다시 도전·광고 부활) = 새 시작 */
  function watchDiceGlow() {
    var ts = D.getElementById("titleScreen");
    var ps = D.getElementById("playScreen");
    var cl = D.getElementById("ovClear");
    var ou = D.getElementById("ovOut");
    var pa = D.getElementById("ovPause");
    if (!ts || !ps || !cl || !ou || !pa || !W.MutationObserver) return;
    function phase() {
      if (!hasHide(ts)) return "title";
      if (!hasHide(cl)) return "clear";
      if (!hasHide(ou)) return "out";
      if (!hasHide(pa)) return "paused";
      return "playing";
    }
    var prev = phase();
    function onChange() {
      try {
        var cur = phase();
        if (cur === prev) return;
        if (cur === "playing" && (prev === "title" || prev === "clear" || prev === "out")) startGame("dice-glow", entrySrc());
        else if (cur === "clear" && prev === "playing") endGame("dice-glow", "win");
        else if (cur === "out" && prev === "playing") endGame("dice-glow", "loss");
        prev = cur;
      } catch (e) {}
    }
    try {
      var mo = new MutationObserver(onChange);
      [ts, ps, cl, ou, pa].forEach(function (el) { mo.observe(el, { attributes: true, attributeFilter: ["class"] }); });
    } catch (e) {}
  }

  /* ---------- ⑯ Stack Café! — #titleScreen · #playScreen · #ovOver · #ovPause class("hide") 관찰 ----------
     #titleScreen 노출 = title · #ovOver 노출 = over · #ovPause 노출 = paused · 그 외 = playing
     title→playing = 시작 · playing→over = 종료(loss, 끝없는 쌓기라 win 없음)
     over 뒤 playing 복귀(광고 이어 쌓기·다시 쌓기) = 새 시작 */
  function watchStackCafe() {
    var ts = D.getElementById("titleScreen");
    var ps = D.getElementById("playScreen");
    var ov = D.getElementById("ovOver");
    var pa = D.getElementById("ovPause");
    if (!ts || !ps || !ov || !pa || !W.MutationObserver) return;
    function phase() {
      if (!hasHide(ts)) return "title";
      if (!hasHide(ov)) return "over";
      if (!hasHide(pa)) return "paused";
      return "playing";
    }
    var prev = phase();
    function onChange() {
      try {
        var cur = phase();
        if (cur === prev) return;
        if (cur === "playing" && (prev === "title" || prev === "over")) startGame("stack-cafe", entrySrc());
        else if (cur === "over" && prev === "playing") endGame("stack-cafe", "loss");
        prev = cur;
      } catch (e) {}
    }
    try {
      var mo = new MutationObserver(onChange);
      [ts, ps, ov, pa].forEach(function (el) { mo.observe(el, { attributes: true, attributeFilter: ["class"] }); });
    } catch (e) {}
  }

  function boot() {
    try {
      try { D.addEventListener("click", onClick, { capture: true, passive: true }); } catch (eL) { D.addEventListener("click", onClick, true); }
      var pg = pathGame();
      if (pg === "dice-glow") watchDiceGlow();
      else if (pg === "stack-cafe") watchStackCafe();
    } catch (e) {}
  }

  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
