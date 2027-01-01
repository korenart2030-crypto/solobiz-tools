/* ============================================================
   korenart.kr 자체 정밀 트래커 (tracker.js) — 2026-12-20
   ------------------------------------------------------------
   · D1 무료 한도(일 10만 쓰기)를 아끼기 위해
       page_view 1회 즉시 전송 + 15초 주기/이탈(visibilitychange·pagehide) 1~2회 배치 전송
   · 보내는 것: page_view / stay·exit(stay_sec·max_pct·exit_screen·screen_total)
                ad_render / ad_viewable(50% 이상 면적 1초 이상 실제 노출 = 유효타) / ad_click
                cta_click(buy·affiliate·free_view·email_signup·pickle·referral_copy·share·unlock)
   · 관리자 페이지(/admin)는 추적하지 않음 · 봇/크롤러 제외
   · 서버: Cloudflare Worker POST /api/track
   ============================================================ */
/* 2027-01-01 GA4 5대 동선(kp-funnel.js) 로더 — 다른 로더(master-frame/daily5)와 중복 실행해도 1회만 */
(function(){try{if(window.__kpFunnelJS)return;window.__kpFunnelJS=1;var d=document,s=d.createElement("script");s.async=true;s.src="/assets/js/kp-funnel.js?v=kp-funnel-20270102g";(d.head||d.documentElement).appendChild(s);}catch(e){}})();
(function () {
  "use strict";

  var TRACK_URL = window.KORENART_TRACK_API || "https://korenart-reviews-api.korenart2030.workers.dev/api/track";
  var path = location.pathname || "/";
  if (path.indexOf("/admin") === 0) return;
  if (window.top !== window.self) return;

  var ua = navigator.userAgent || "";
  if (/(googlebot|adsbot|mediapartners|google-inspectiontool|bingbot|bingpreview|msnbot|yandex|duckduckbot|baiduspider|sogou|exabot|facebot|facebookexternalhit|twitterbot|slackbot|slack-imgproxy|discordbot|telegrambot|whatsapp|skypeuripreview|linkedinbot|pinterestbot|embedly|quora link preview|vkshare|applebot|petalbot|semrushbot|ahrefsbot|mj12bot|dataforseo|screaming frog|lighthouse|pagespeed|gtmetrix|pingdom|uptimerobot|python-requests|python-urllib|curl\/|wget\/|go-http-client|libwww-perl|httpclient|scrapy|headlesschrome)/i.test(ua)) return;
  if (typeof navigator.sendBeacon !== "function" && typeof window.fetch !== "function") return;

  /* ---------- 기본 정보 ---------- */
  function randId() {
    try {
      var a = new Uint8Array(12);
      (window.crypto || window.msCrypto).getRandomValues(a);
      var s = "";
      for (var i = 0; i < a.length; i++) s += ("0" + a[i].toString(16)).slice(-2);
      return s;
    } catch (e) {
      return "s" + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
    }
  }
  function getSessionId() {
    try {
      var k = "krt_sid";
      var v = sessionStorage.getItem(k);
      if (v && /^[A-Za-z0-9_-]{6,64}$/.test(v)) return v;
      v = "s" + randId();
      sessionStorage.setItem(k, v);
      return v;
    } catch (e) { return "s" + randId(); }
  }
  function pageLang() {
    var m = /^\/store\/(ko|en|ja|zh|de|fr|es)\//.exec(path) || /^\/store\/p\/(ko|en|ja|zh|de|fr|es)\//.exec(path);
    if (m) return m[1];
    var l = String(document.documentElement.getAttribute("lang") || "").toLowerCase();
    if (l.indexOf("kr") === 0 || l.indexOf("ko") === 0) return "ko";
    if (l.indexOf("ja") === 0) return "ja";
    if (l.indexOf("zh") === 0) return "zh";
    if (l.indexOf("en") === 0) return "en";
    return "";
  }
  function detectDevice() {
    try {
      if (window.matchMedia && window.matchMedia("(max-width: 820px)").matches) return "mobile";
    } catch (e) {}
    if (/Mobi|Android|iPhone|iPad|iPod|Windows Phone|Tablet/i.test(ua)) return "mobile";
    return "pc";
  }
  function slugFromPath(p) {
    var m = /^\/read\/([a-z0-9][a-z0-9-]{1,70})(?:\/|$)/.exec(p);
    if (m) return m[1];
    m = /^\/store\/p\/(?:ko|en|ja|zh|de|fr|es)\/([a-z0-9][a-z0-9-]{1,70})(?:\.html)?$/.exec(p);
    if (m) return m[1];
    if (p.indexOf("/go/en/") === 0) return "go-en";
    if (p.indexOf("/go/zh/") === 0) return "go-zh";
    if (p.indexOf("/go/igo-jp/") === 0) return "go-igo-jp";
    if (p.indexOf("/go/") === 0) return "go-baduk-kr";
    if (p.indexOf("/holdem/en/") === 0) return "poker-holdem-en";
    if (p.indexOf("/holdem/") === 0) return "poker-holdem-kr";
    if (p.indexOf("/petcare/") === 0) return "petcare";
    return "";
  }
  function refInfo() {
    var host = "", url = "";
    var r = document.referrer || "";
    if (r) {
      try {
        var u = new URL(r);
        var h = u.hostname.replace(/^www\./, "").toLowerCase();
        if (h && h !== "" && !/\.korenart\.kr$/.test(h)) { host = h; url = u.href.slice(0, 500); }
      } catch (e) {}
    }
    var utm = "";
    try { utm = (new URLSearchParams(location.search).get("utm_source") || "").trim().slice(0, 80); } catch (e) {}
    return { referrer_host: host, referrer_url: url, utm_source: utm };
  }

  var SLUG = slugFromPath(path);
  var LANG = pageLang();
  var DEVICE = detectDevice();
  var SID = getSessionId();
  var BASE = { session_id: SID, lang: LANG, path: path, book_slug: SLUG, device: DEVICE };
  /* 내부·테스트 접속 하드 제외 플래그 (2026-12-23) — 서버 /api/track 이 이 이벤트를 저장하지 않는다(드롭) */
  var QA_EXCLUDE = false;
  try {
    if (navigator.webdriver === true) QA_EXCLUDE = true;
    if (/(?:^|[?&])qa=1(?:&|#|$)/i.test(location.search || "")) QA_EXCLUDE = true;
    if (localStorage.getItem("kp_qa_exclude") === "1") QA_EXCLUDE = true;
  } catch (e) {}
  if (QA_EXCLUDE) { BASE.qa = 1; if (navigator.webdriver === true) BASE.webdriver = true; }
  var IS_READER = /^\/read\/[a-z0-9-]+\/(?:index\.html)?$/.test(path);

  /* ---------- 전송 ---------- */
  var queue = [];
  var flushing = false;
  function beacon(events) {
    if (!events || !events.length) return;
    var payload = JSON.stringify({ events: events });
    var sent = false;
    try {
      if (navigator.sendBeacon) {
        var blob = new Blob([payload], { type: "text/plain;charset=utf-8" });
        sent = !!navigator.sendBeacon(TRACK_URL, blob);
      }
    } catch (e) { sent = false; }
    if (sent) return;
    try {
      window.fetch(TRACK_URL, {
        method: "POST",
        body: payload,
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        keepalive: true,
        mode: "cors",
        credentials: "omit"
      }).catch(function () {});
    } catch (e) {}
  }
  function push(ev) {
    var o = {};
    for (var k in BASE) o[k] = BASE[k];
    for (var k2 in ev) o[k2] = ev[k2];
    queue.push(o);
    if (queue.length >= 40) flush("stay", false);
  }

  /* ---------- 체류·스크롤·리더 화면 ---------- */
  var t0 = Date.now();
  var activeMs = 0;
  var visibleSince = document.hidden ? 0 : Date.now();
  var maxPct = 0;
  var readerSecs = null;
  var readerChecked = false;

  function activeSec() {
    var ms = activeMs + ((document.hidden || !visibleSince) ? 0 : (Date.now() - visibleSince));
    return Math.max(0, Math.round(ms / 1000));
  }
  function scrollPct() {
    try {
      var doc = document.documentElement, body = document.body;
      var top = window.pageYOffset || doc.scrollTop || (body ? body.scrollTop : 0) || 0;
      var vh = window.innerHeight || doc.clientHeight || 1;
      var dh = Math.max(doc.scrollHeight || 0, body ? body.scrollHeight || 0 : 0, vh);
      if (dh <= vh + 4) return 100;
      return Math.min(100, Math.max(0, Math.round(((top + vh) / dh) * 100)));
    } catch (e) { return 0; }
  }
  function readerState() {
    if (!IS_READER) return null;
    if (!readerChecked) {
      readerChecked = true;
      try {
        var s = document.querySelectorAll("main section.page, section.page[data-idx], main section[data-toc]");
        if (s && s.length >= 2) readerSecs = s;
      } catch (e) { readerSecs = null; }
    }
    if (readerSecs && readerSecs.length) {
      var n = readerSecs.length, reached = 1, vh = window.innerHeight || 800;
      /* 페이지형 리더(.page{display:none} → .page.active 만 표시)는 현재 active 화면 번호를 그대로 사용.
         세로 스크롤형 리더(모든 화면이 보임)는 보이는 마지막 화면까지 번호를 올린다. */
      var hiddenCount = 0, firstVisible = 0, activeIdx = -1;
      for (var i = 0; i < n; i++) {
        var hidden = false;
        try { hidden = getComputedStyle(readerSecs[i]).display === 'none'; } catch (e) {}
        if (hidden) hiddenCount++;
        else {
          if (activeIdx < 0) firstVisible = i;
          if (readerSecs[i].classList && readerSecs[i].classList.contains('active')) activeIdx = i;
        }
      }
      if (hiddenCount > 0) {
        var idx = activeIdx >= 0 ? activeIdx : firstVisible;
        var di = parseInt(readerSecs[idx].getAttribute('data-idx'), 10);
        var num = isFinite(di) ? di + 1 : idx + 1;
        return { screen: Math.max(1, Math.min(n, num)), total: n, paged: true };
      }
      for (var k = 0; k < n; k++) {
        var r = readerSecs[k].getBoundingClientRect();
        if (r.top <= vh * 0.65) reached = k + 1; else break;
      }
      return { screen: reached, total: n, paged: false };
    }
    // 웹툰 등 섹션 표지가 없는 리더 — 뷰포트 높이를 1화면으로 환산
    var doc = document.documentElement;
    var vh2 = window.innerHeight || 800;
    var dh = Math.max(doc.scrollHeight || 0, document.body ? document.body.scrollHeight : 0, vh2);
    var total = Math.min(500, Math.max(1, Math.round(dh / vh2)));
    var top = window.pageYOffset || doc.scrollTop || 0;
    var cur = Math.min(total, Math.max(1, Math.round((top + vh2) / vh2)));
    return { screen: cur, total: total, paged: false };
  }
  function snapshot() {
    var sp = scrollPct();
    var rs = readerState();
    var pct = sp;
    if (rs && rs.total > 0) {
      /* 페이지형 리더는 마지막 무료 화면(예: 34장 중 10장 = 29.4%)에 닿는 순간이 곧 30% 클리프 → 올림 */
      var rp = rs.paged ? Math.ceil((rs.screen / rs.total) * 100) : Math.round((rs.screen / rs.total) * 100);
      if (rp > 100) rp = 100;
      if (rs.paged) pct = rp; else if (rp > pct) pct = rp;
    }
    if (pct > maxPct) maxPct = pct;
    return {
      stay_sec: activeSec(),
      max_pct: maxPct,
      exit_screen: rs ? rs.screen : -1,
      screen_total: rs ? rs.total : 0
    };
  }
  function onScroll() {
    var sp = scrollPct();
    if (sp > maxPct) maxPct = sp;
  }
  try { window.addEventListener("scroll", onScroll, { passive: true }); } catch (e) { window.addEventListener("scroll", onScroll, false); }
  try { window.addEventListener("resize", onScroll, { passive: true }); } catch (e) {}

  /* ---------- flush ---------- */
  var lastFlush = 0;
  var lastExit = 0;
  function flush(kind, useBeacon) {
    if (flushing) return;
    flushing = true;
    try {
      if (kind === "exit") {
        if (Date.now() - lastExit < 1500) kind = "";
        else lastExit = Date.now();
      }
      var batch = [];
      if (kind) {
        var snap = snapshot();
        var se = {};
        for (var k in BASE) se[k] = BASE[k];
        se.event_type = kind;
        for (var s in snap) se[s] = snap[s];
        batch.push(se);
      }
      if (queue.length) {
        for (var i = 0; i < queue.length; i++) batch.push(queue[i]);
        queue = [];
      }
      lastFlush = Date.now();
      if (batch.length) beacon(batch);
    } finally { flushing = false; }
  }

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      if (visibleSince) { activeMs += Date.now() - visibleSince; visibleSince = 0; }
      flush("exit", true);
    } else {
      visibleSince = Date.now();
    }
  });
  window.addEventListener("pagehide", function () {
    if (!document.hidden && visibleSince) { activeMs += Date.now() - visibleSince; visibleSince = 0; }
    flush("exit", true);
  });
  window.addEventListener("pageshow", function () {
    if (!document.hidden) visibleSince = Date.now();
  });
  try {
    setInterval(function () {
      if (!document.hidden && Date.now() - lastFlush >= 14000) flush("stay", false);
    }, 15000);
  } catch (e) {}

  /* ---------- 광고 추적 (ad_render / ad_viewable / ad_click) ---------- */
  var AD_HOST_SEL = ".mz-ad, [data-mz-ad], [data-mz-mid-ad], .mz-midblock__ad";
  var AD_ANY_SEL = ".mz-ad, ins.adsbygoogle, [data-mz-ad], [data-mz-mid-ad], .mz-midblock__ad, iframe[src*='googleads'], iframe[src*='doubleclick']";
  function adHost(el) {
    if (!el || !el.closest) return null;
    return el.closest(AD_HOST_SEL) || (el.matches && el.matches(AD_ANY_SEL) ? el : null);
  }
  function adSlot(host) {
    var s = host.getAttribute("data-mz-ad") || host.getAttribute("data-mz-mid-ad") || "";
    if (!s) s = /mz-ad--top/.test(host.className || "") ? "top-slim" : (/mz-midblock/.test(host.className || "") ? "mid" : "ad");
    return "ad:" + String(s).slice(0, 24);
  }
  var adSeen = [], adState = [];
  function seenIndex(host) { for (var i = 0; i < adSeen.length; i++) if (adSeen[i] === host) return i; return -1; }
  function hasLayout(el) {
    try { return !!(el.getClientRects && el.getClientRects().length) && el.offsetWidth > 0 && el.offsetHeight > 0; } catch (e) { return false; }
  }
  var adIO = null;
  if (typeof IntersectionObserver !== "undefined") {
    try {
      adIO = new IntersectionObserver(function (entries) {
        for (var i = 0; i < entries.length; i++) {
          var en = entries[i], host = en.target, idx = seenIndex(host);
          if (idx < 0) continue;
          var st = adState[idx];
          if (!st) continue;
          if (en.isIntersecting && en.intersectionRatio >= 0.5 && hasLayout(host)) {
            st.ratio = en.intersectionRatio; st.visible = true;
            if (!st.fired && !st.timer) {
              st.timer = setTimeout(function (hostRef, stRef) {
                return function () {
                  stRef.timer = 0;
                  if (stRef.fired || !stRef.visible || document.hidden || !hasLayout(hostRef)) return;
                  var pct = hostRef.getBoundingClientRect ? hostRef.getBoundingClientRect() : null;
                  if (pct && pct.width > 0 && pct.height > 0) {
                    stRef.fired = true;
                    push({ event_type: "ad_viewable", cta_name: adSlot(hostRef) });
                  }
                };
              }(host, st), 1000);
            }
          } else {
            st.visible = false; st.ratio = en.intersectionRatio || 0;
            if (st.timer) { clearTimeout(st.timer); st.timer = 0; }
          }
        }
      }, { threshold: [0, 0.25, 0.5, 0.75, 1] });
    } catch (e) { adIO = null; }
  }
  function scanAds() {
    var nodes;
    try { nodes = document.querySelectorAll(AD_ANY_SEL); } catch (e) { return; }
    for (var i = 0; i < nodes.length; i++) {
      var host = adHost(nodes[i]);
      if (!host) continue;
      if (seenIndex(host) >= 0) continue;
      adSeen.push(host);
      var st = { visible: false, ratio: 0, timer: 0, fired: false };
      adState.push(st);
      if (adIO) { try { adIO.observe(host); } catch (e) {} }
      if (hasLayout(host)) push({ event_type: "ad_render", cta_name: adSlot(host) });
    }
  }
  var scanTimer = 0;
  function scheduleScan() {
    if (scanTimer) return;
    scanTimer = setTimeout(function () { scanTimer = 0; scanAds(); }, 400);
  }
  try {
    var mo = new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        var m = muts[i];
        if (m.type === "childList") { scheduleScan(); return; }
        if (m.type === "attributes" && m.target) { scheduleScan(); return; }
      }
    });
    mo.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["style", "class", "data-mz-state", "data-ad-status"] });
  } catch (e) {}
  scanAds();
  setTimeout(scanAds, 1200);
  setTimeout(scanAds, 3500);

  /* ---------- CTA 클릭 분류 ---------- */
  function pagePriceKrw() {
    try {
      var dp = document.querySelector("[data-price-krw]");
      if (dp) { var v0 = parseInt(dp.getAttribute("data-price-krw"), 10); if (isFinite(v0) && v0 > 0) return v0; }
      var els = document.querySelectorAll('script[type="application/ld+json"]');
      var rate = { KRW: 1, USD: 1450, JPY: 9.5, TWD: 45, EUR: 1570, GBP: 1840, CNY: 200, HKD: 185, CAD: 1050, AUD: 950 };
      for (var i = 0; i < els.length; i++) {
        var j = null;
        try { j = JSON.parse(els[i].textContent || ""); } catch (e) { continue; }
        var cands = [];
        (function walk(o) {
          if (!o || typeof o !== "object") return;
          if (o.offers) {
            var off = Array.isArray(o.offers) ? o.offers : [o.offers];
            for (var k = 0; k < off.length; k++) if (off[k]) cands.push(off[k]);
          }
          if (Array.isArray(o)) for (var z = 0; z < o.length; z++) walk(o[z]);
          else for (var key in o) if (key !== "offers") walk(o[key]);
        })(j);
        for (var c = 0; c < cands.length; c++) {
          var price = parseFloat(String(cands[c].price || cands[c].lowPrice || "").replace(/[^0-9.]/g, ""));
          var cur = String(cands[c].priceCurrency || "KRW").toUpperCase();
          if (isFinite(price) && price > 0) return Math.round(price * (rate[cur] || 1));
        }
      }
      // 본문 첫 "N원" 가격 (상품 히어로)
      var m = /([0-9][0-9,]{2,})\s*원/.exec((document.body ? document.body.innerText : "").slice(0, 4000));
      if (m) { var won = parseInt(m[1].replace(/,/g, ""), 10); if (isFinite(won) && won > 0 && won < 10000000) return won; }
    } catch (e) {}
    return 0;
  }
  var cachedPrice = null;
  function buyValue() { if (cachedPrice === null) cachedPrice = pagePriceKrw(); return cachedPrice || 0; }

  var BUY_HOSTS = ["litt.ly", "payhip.com", "booth.pm", "whop.com", "creem.io", "gumroad.com", "pocketsflow.com", "ko-fi.com", "buymeacoffee.com", "patreon.com", "upaper.kr", "marpple.shop", "kmong.com", "polar.sh", "itch.io", "dlsite.com", "lemonsqueezy.com", "stripe.com"];
  function isBuyHost(h) {
    for (var i = 0; i < BUY_HOSTS.length; i++) if (h === BUY_HOSTS[i] || h.slice(-(BUY_HOSTS[i].length + 1)) === "." + BUY_HOSTS[i]) return true;
    return false;
  }
  function classify(el) {
    var a = el.tagName === "A" ? el : el.closest("a");
    var href = (a && a.getAttribute("href")) || "";
    var abs = "", host = "";
    try { abs = href ? new URL(href, location.href).href : ""; } catch (e) {}
    try { host = abs ? new URL(abs).hostname.replace(/^www\./, "").toLowerCase() : ""; } catch (e) {}
    var txt = ((el.textContent || "") + " " + (el.getAttribute("aria-label") || "") + " " + (el.getAttribute("title") || "") + (a ? " " + (a.textContent || "") + " " + (a.getAttribute("title") || "") + " " + (a.getAttribute("aria-label") || "") : "")).replace(/\s+/g, " ").trim().toLowerCase().slice(0, 240);
    var cls = ((typeof el.className === "string" ? el.className : "") + " " + (a && typeof a.className === "string" ? a.className : "")).toLowerCase();

    // 1) 피클
    if (host.indexOf("pickle") >= 0 || /피클|pickle/.test(txt) || el.hasAttribute("data-mz-pickle-link") || el.closest("[data-mz-pickle], [data-mz-pickle-aux], [data-mz-global-ai], [data-mz-pickle-invite]")) {
      return { name: "pickle" };
    }
    // 2) 이메일 등록(1+1) / 회원 화면
    if (el.hasAttribute("data-mz-gate-email") || el.closest("#mz-gate-email-go, .mz-gate__invite-btn--signup, .mz-gate__offer--mail") || /\/store\/member(?:\/[a-z]{2})?\/?(?:\?|#|$)/.test(path + abs) && /\/store\/member/.test(abs) || /\/store\/members\//.test(abs)) {
      return { name: "email_signup" };
    }
    // 3) 열람권/코드 적용
    if (el.classList.contains("mz-gate__ok") || el.closest(".mz-gate__unlock") || el.id === "mz-gate-credit-cta" || el.closest('[data-km-act="credit-cta"]')) {
      return { name: "unlock" };
    }
    // 4) 제휴 링크 (쿠팡/아마존/추천 도구 카드)
    if (host.indexOf("coupang") >= 0 || host.indexOf("amazon.") >= 0 || host.indexOf("linkprice") >= 0 || el.closest("[data-mz-aff], .mz-aff, [data-mz-partner], .mz-partner, .km-refslot")) {
      return { name: "affiliate" };
    }
    // 5) 구매
    if (el.classList.contains("mz-gate__buy") || el.classList.contains("mz-gate__pass") || cls.indexOf("--buy") >= 0 || el.closest(".pdp-hero__btn--buy") || isBuyHost(host) || /구매|결제하기|buy now|buy this|purchase|購入|购买|買う|checkout|결제 창/.test(txt)) {
      return { name: "buy", value: buyValue() };
    }
    // 6) 공유·추천 복사
    if (el.closest(".mz-share, #mz-gate-invite-share, [data-mz-gate-offer='friend'], [data-mz-invite], [data-mz-invitebar]") || el.hasAttribute("data-mz-invite-btn")) {
      if (/복사|copy|초대|invite|referral|추천|링크/.test(txt) || cls.indexOf("copy") >= 0) return { name: "referral_copy" };
      return { name: "share" };
    }
    // 7) 무료 보기(리더 진입)
    if (el.closest(".pdp-hero__btn--preview") || (a && /\/read\/[a-z0-9-]+/.test(abs) && /무료|미리보기|읽기|read|free|preview|試し読み|無料|免费|試讀/.test(txt))) {
      return { name: "free_view" };
    }
    return null;
  }
  document.addEventListener("click", function (e) {
    try {
      var t = e.target;
      if (!t || !t.closest) return;
      var adEl = t.closest(AD_ANY_SEL);
      if (adEl) {
        var host = adHost(adEl) || adEl;
        push({ event_type: "ad_click", cta_name: adSlot(host) });
        return;
      }
      var el = t.closest("a,button,[role='button'],input[type='submit'],input[type='button'],summary");
      if (!el) return;
      var c = classify(el);
      if (!c) return;
      var ev = { event_type: "cta_click", cta_name: c.name };
      if (c.value) ev.value_krw = c.value;
      push(ev);
    } catch (err) {}
  }, true);

  /* ---------- page_view 1회 즉시 전송 ---------- */
  try {
    var pv = {};
    for (var k in BASE) pv[k] = BASE[k];
    pv.event_type = "page_view";
    var rf = refInfo();
    pv.referrer_host = rf.referrer_host;
    pv.referrer_url = rf.referrer_url;
    pv.utm_source = rf.utm_source;
    beacon([pv]);
    lastFlush = Date.now();
  } catch (e) {}
})();
