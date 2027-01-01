/* ============================================================
   kp-ga4-guard.js — GA4(G-JB7RREPJQK) 내부·본인·자동화 원천 차단 (2027-01-02 · PR #170)
   ------------------------------------------------------------
   · 이 파일은 모든 GA4 탑재 HTML 의 gtag 스니펫 "앞"에서 동기 실행된다.
   · ?kp_internal=1  → localStorage('kp_internal'='1') + cookie('kp_internal=1') 저장
                       → 이 브라우저의 모든 페이지에서 GA4 전송 차단 + 2초 토스트
   · ?kp_internal=0  → 저장 해제(다음 페이지부터 정상 집계 재개)
   · 자동화·봇 원천 차단: navigator.webdriver === true / 봇 UA / localhost·127.0.0.1 / file:
   · 차단 방법(다중 방어):
       1) window['ga-disable-G-JB7RREPJQK'] = true
       2) gtag.js 로더 <script> 제거(전송 자체를 안 함) + window.gtag no-op
       3) fetch / navigator.sendBeacon / XMLHttpRequest 의 g/collect·google-analytics.com 전송 차단
       4) kp-funnel*.js 는 window.__kpGaBlocked === true 를 보고 조용히 0 (send() 앞 체크)
   · 일반 사용자: 아무것도 하지 않음 (DOM·요청·px 영향 0)
   ============================================================ */
(function () {
  "use strict";

  var W = window, D = document;
  var GA_ID = "G-JB7RREPJQK";
  var LS_KEY = "kp_internal";
  var CK_KEY = "kp_internal";

  if (W.__kpGaGuardInit) return;
  W.__kpGaGuardInit = true;

  /* ---------- 저장소 도우미 ---------- */
  function lsGet() { try { return W.localStorage.getItem(LS_KEY) || ""; } catch (e) { return ""; } }
  function lsSet(v) { try { W.localStorage.setItem(LS_KEY, v); } catch (e) {} }
  function lsDel() { try { W.localStorage.removeItem(LS_KEY); } catch (e) {} }
  function ckGet() {
    try {
      var m = D.cookie.match(/(?:^|;\s*)kp_internal=([^;]*)/);
      return m ? decodeURIComponent(m[1] || "") : "";
    } catch (e) { return ""; }
  }
  function ckSet(v) {
    try { D.cookie = CK_KEY + "=" + v + "; path=/; max-age=31536000; SameSite=Lax"; } catch (e) {}
  }
  function ckDel() {
    try { D.cookie = CK_KEY + "=; path=/; max-age=0; SameSite=Lax"; } catch (e) {}
  }

  /* ---------- 1) ?kp_internal=1 / 0 처리 ---------- */
  var param = "";
  try {
    var mm = /[?&]kp_internal=([^&#]*)/i.exec(W.location.search || "");
    if (mm) param = decodeURIComponent(String(mm[1] || "")).toLowerCase();
  } catch (e) {}

  var paramOn = (param === "1" || param === "true" || param === "on");
  var paramOff = (param === "0" || param === "false" || param === "off");

  if (paramOn) { lsSet("1"); ckSet("1"); }
  else if (paramOff) { lsDel(); ckDel(); }

  var internal = false;
  try { internal = (lsGet() === "1") || (ckGet() === "1"); } catch (e) {}

  /* ---------- 2) 자동화·봇·로컬 환경 탐지 ---------- */
  var auto = false, autoWhy = "";
  try {
    if (navigator.webdriver === true) { auto = true; autoWhy = "webdriver"; }
  } catch (e) {}
  try {
    var ua = String(navigator.userAgent || "");
    if (!auto && /HeadlessChrome|Playwright|Puppeteer|PhantomJS|Selenium|bot|crawl|spider|slurp|facebookexternalhit|Bytespider|GPTBot|ClaudeBot|Googlebot|Bingbot|YandexBot/i.test(ua)) {
      auto = true; autoWhy = "ua";
    }
  } catch (e) {}
  try {
    var host = String(W.location.hostname || "").toLowerCase();
    if (!auto && (host === "localhost" || host === "127.0.0.1" || W.location.protocol === "file:")) {
      auto = true; autoWhy = "local";
    }
  } catch (e) {}

  var blocked = !!(internal || auto);
  W.__kpGaBlocked = blocked;   /* kp-funnel*.js 가 이 값을 먼저 확인 */
  W.__kpGaInternal = internal;

  function log(msg) {
    try { if (W.console && console.info) console.info("[KP-GA] " + msg); } catch (e) {}
  }

  if (!blocked) {
    if (paramOff) log("집계 제외 모드 OFF — GA4(" + GA_ID + ") 정상 집계 재개");
    return; /* 일반 사용자: 아무것도 건드리지 않음 */
  }

  /* ---------- 3) GA4 전송 차단 (다중 방어) ---------- */
  try { W["ga-disable-" + GA_ID] = true; } catch (e) {}

  function isGaCollect(u) {
    try {
      u = String(u || "");
      if (!u) return false;
      if (u.indexOf("google-analytics.com/") >= 0) return true;
      if (u.indexOf("analytics.google.com/g/collect") >= 0) return true;
      if (u.indexOf("googletagmanager.com/g/collect") >= 0) return true;
      if (/\/g\/collect(?:\?|&|$)/i.test(u)) return true;
      if (/\/j\/collect(?:\?|&|$)/i.test(u)) return true;
      return false;
    } catch (e) { return false; }
  }

  /* 3-a) fetch 차단 */
  try {
    if (typeof W.fetch === "function" && !W.fetch.__kpGaGuard) {
      var ofetch = W.fetch;
      var wfetch = function (input, init) {
        var u = "";
        try { u = (typeof input === "string") ? input : (input && input.url) || String(input || ""); } catch (e) {}
        if (isGaCollect(u)) {
          try { return Promise.resolve(new Response(null, { status: 204, statusText: "No Content" })); }
          catch (e2) { return Promise.resolve({ ok: true, status: 204, redirected: false, headers: {} }); }
        }
        return ofetch.apply(this, arguments);
      };
      wfetch.__kpGaGuard = true;
      try { W.fetch = wfetch; } catch (e) {}
    }
  } catch (e) {}

  /* 3-b) navigator.sendBeacon 차단 */
  try {
    if (typeof navigator.sendBeacon === "function" && !navigator.sendBeacon.__kpGaGuard) {
      var obeacon = navigator.sendBeacon;
      var wbeacon = function (url, data) {
        if (isGaCollect(url)) return true; /* 전송한 척만 하고 실제 전송 0 */
        return obeacon.call(navigator, url, data);
      };
      wbeacon.__kpGaGuard = true;
      try { navigator.sendBeacon = wbeacon; } catch (e) { try { Object.defineProperty(navigator, "sendBeacon", { value: wbeacon, configurable: true, writable: true }); } catch (e2) {} }
    }
  } catch (e) {}

  /* 3-c) XMLHttpRequest 차단 */
  try {
    var XP = W.XMLHttpRequest && W.XMLHttpRequest.prototype;
    if (XP && !XP.__kpGaGuard) {
      var xopen = XP.open, xsend = XP.send;
      XP.open = function (method, url) {
        try { this.__kpGaBlocked = isGaCollect(url); } catch (e) {}
        return xopen.apply(this, arguments);
      };
      XP.send = function () {
        if (this.__kpGaBlocked) return;
        return xsend.apply(this, arguments);
      };
      XP.__kpGaGuard = true;
    }
  } catch (e) {}

  /* 3-d) gtag.js 로더 <script> 제거 + gtag no-op */
  function killGtagScripts() {
    var removed = 0;
    try {
      var ss = D.querySelectorAll ? D.querySelectorAll('script[src*="googletagmanager.com/gtag/js"]') : [];
      for (var i = 0; i < ss.length; i++) {
        try { var n = ss[i]; if (n && n.parentNode) { n.parentNode.removeChild(n); removed++; } } catch (e) {}
      }
    } catch (e) {}
    return removed;
  }
  function muteGtag() {
    try { W.gtag = function () {}; } catch (e) {}
  }

  muteGtag();
  killGtagScripts();

  /* 파서가 곧바로 넣는 gtag <script> 도 실행 전에 잡아낸다(머리 영역만 관찰) */
  try {
    if (typeof W.MutationObserver === "function") {
      var mo = new W.MutationObserver(function () {
        if (killGtagScripts() > 0) { try { mo.disconnect(); } catch (e) {} }
      });
      var headEl = D.head || D.documentElement;
      if (headEl) mo.observe(headEl, { childList: true, subtree: true });
      setTimeout(function () { try { mo.disconnect(); } catch (e) {} }, 8000);
    }
  } catch (e) {}

  /* 3-e) 파싱이 끝나면 gtag(인라인 스니펫이 다시 선언한 함수)를 no-op으로 덮는다 */
  function finalize() {
    killGtagScripts();
    muteGtag();
    try { W["ga-disable-" + GA_ID] = true; } catch (e) {}
  }
  try {
    if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", finalize);
    else finalize();
    W.addEventListener("load", finalize);
  } catch (e) {}

  /* ---------- 4) 내부 모드 표시: 콘솔 + 2초 토스트(일반 사용자 0px) ---------- */
  if (internal) {
    log("집계 제외 모드 ON — GA4(" + GA_ID + ") 전송 차단 (해제: ?kp_internal=0)");
  } else {
    log("자동화/봇 환경(" + autoWhy + ") 감지 — GA4(" + GA_ID + ") 전송 차단");
  }

  function showToast() {
    try {
      if (!internal) return;
      if (D.getElementById("kp-internal-toast")) return;
      var el = D.createElement("div");
      el.id = "kp-internal-toast";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      el.textContent = "집계 제외 모드 ON";
      el.style.cssText = "position:fixed;right:12px;bottom:12px;z-index:2147483647;padding:6px 10px;border-radius:8px;background:rgba(17,24,39,.86);color:#fff;font:600 12px/1.25 system-ui,-apple-system,'Apple SD Gothic Neo','Malgun Gothic',sans-serif;letter-spacing:.01em;box-shadow:0 2px 8px rgba(0,0,0,.18);pointer-events:none;user-select:none;-webkit-user-select:none;opacity:0;transition:opacity .25s ease;white-space:nowrap;max-width:calc(100vw - 24px);";
      var parent = D.body || D.documentElement;
      if (!parent) return;
      parent.appendChild(el);
      try { void el.offsetWidth; } catch (e) {}
      el.style.opacity = "1";
      setTimeout(function () {
        try { el.style.opacity = "0"; } catch (e) {}
        setTimeout(function () { try { if (el.parentNode) el.parentNode.removeChild(el); } catch (e) {} }, 350);
      }, 2000);
    } catch (e) {}
  }

  if (internal) {
    try {
      if (D.readyState === "loading") {
        D.addEventListener("DOMContentLoaded", showToast);
      } else {
        showToast();
      }
    } catch (e) {}
  }
})();
