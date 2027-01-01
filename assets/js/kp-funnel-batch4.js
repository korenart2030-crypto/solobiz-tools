/* ============================================================
   kp-funnel-batch4.js — GA4(G-JB7RREPJQK) 배치4 전용 계측 (2027-01-01)
   ------------------------------------------------------------
   · 대상: korenart.kr/play/flow-glow/ · /play/cozy-lot-escape/
   · 배치2 패치가 수정하는 assets/js/kp-funnel.js 와 파일이 겹치지 않도록
     독립 파일로 분리했다(같은 페이지에 kp-funnel.js 는 로드되지 않는다).
   · 이벤트 이름·파라미터 형태는 kp-funnel.js 와 동일:
       1) kp_game_start       { game_id, lang, entry_src }
       2) kp_game_end         { game_id, lang, outcome }   (win)
       3) kp_next_game_click  { from_path, to_game, lang }  (← 허브 링크 클릭)
   · 두 게임 모두 게임오버(패배) 상태가 없는 장르다(Flow Glow: 막힘 없음 ·
     Cozy Lot Escape: 막힘 없음) → kp_game_end 는 클리어(win)만 발생한다.
   · 안전 원칙
     - 순수 관찰(passive)만: preventDefault/stopPropagation 0 · 게임 코드 0줄 변경
     - typeof window.gtag === "function" 일 때만 전송 → gtag 없으면 조용히 0 (에러 0)
     - 개인정보 0 · 저장 0 · 전송값은 내부 식별자(game_id) · pathname(쿼리 제외) · lang 뿐
   ============================================================ */
(function () {
  "use strict";

  var W = window, D = document;
  if (W.__kpFunnelBatch4Init) return;
  W.__kpFunnelBatch4Init = true;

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
    /* 같은 게임의 연속 감지 중복 방지 (종료 감지 시 해제 → 다음 레벨/다시 하기·처음부터 = 새 시작) */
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

  /* ---------- Flow Glow! — body[data-state] 관찰 ----------
     title→playing = 시작 · playing→clear = 종료(win)
     paused 복귀(계속하기)·광고(ad) 복귀는 새 이벤트 없음 · clear 뒤 playing 복귀(다음 레벨·다시 하기·처음부터) = 새 시작
     (일시정지 카드의 '다시 하기'는 paused→ad→playing 경로라 새 시작으로 세지 않는다 — 배치2·3 과 같은 규칙) */
  function watchFlow() {
    var body = D.body;
    if (!body || !W.MutationObserver) return;
    try {
      new MutationObserver(function (recs) {
        try {
          for (var i = 0; i < recs.length; i++) {
            var from = recs[i].oldValue;
            var to = (i + 1 < recs.length) ? recs[i + 1].oldValue : String(body.getAttribute("data-state") || "");
            if (from === to) continue;
            if (to === "playing" && from !== "paused" && from !== "ad") startGame("flow-glow", entrySrc());
            else if (to === "clear" && from === "playing") endGame("flow-glow", "win");
          }
        } catch (e) {}
      }).observe(body, { attributes: true, attributeFilter: ["data-state"], attributeOldValue: true });
    } catch (e) {}
  }

  /* ---------- Cozy Lot Escape! — #titleScreen · #completeCard hidden 관찰 ----------
     제목 화면 숨김 = 시작 · 클리어 완료 카드 노출 = 종료(win) · 카드가 모두 숨겨지면(다음 레벨·처음부터) = 새 시작 */
  function watchCozyLot() {
    var ts = D.getElementById("titleScreen");
    var cc = D.getElementById("completeCard");
    if (!ts || !cc || !W.MutationObserver) return;
    function phase() {
      if (!ts.hidden) return "title";
      if (!cc.hidden) return "complete";
      return "playing";
    }
    var prev = phase();
    function onChange() {
      try {
        var cur = phase();
        if (cur === prev) return;
        if (cur === "playing" && (prev === "title" || prev === "complete")) startGame("cozy-lot-escape", entrySrc());
        else if (cur === "complete" && prev === "playing") endGame("cozy-lot-escape", "win");
        prev = cur;
      } catch (e) {}
    }
    try {
      var mo = new MutationObserver(onChange);
      mo.observe(ts, { attributes: true, attributeFilter: ["hidden"] });
      mo.observe(cc, { attributes: true, attributeFilter: ["hidden"] });
    } catch (e) {}
  }

  function boot() {
    try {
      try { D.addEventListener("click", onClick, { capture: true, passive: true }); } catch (eL) { D.addEventListener("click", onClick, true); }
      var pg = pathGame();
      if (pg === "flow-glow") watchFlow();
      else if (pg === "cozy-lot-escape") watchCozyLot();
    } catch (e) {}
  }

  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
