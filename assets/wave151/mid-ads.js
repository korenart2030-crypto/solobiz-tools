(function(d,w) {
  'use strict';
  if (!d.querySelector('[data-mz-mid-slot]') || !d.querySelector('section.page')) return;
  w.__kpW156Spacing = true;
  var file = new URL('../wave15/js/kp-w156-midcards.js?v=20261225w6', d.currentScript.src);
  var script = d.createElement('script');
  script.src = file.href;
  script.async = false;
  script.onerror = function(){w.__kpW156Spacing = false};
  d.head.appendChild(script);
})(document,window);
/* ============================================================
   Wave 15.4 · #74649 · #75412 — 리더 본문 중간 유효타 광고 렌더러 (mid-ads.js)
   ------------------------------------------------------------
   · 모든 리더 HTML 에 주입된 [data-mz-mid-slot] 슬롯을 활성 화면에 맞춰 보여 준다.
     슬롯 마크업: <div class="mz-adslot mz-mid-slot" data-mz-after-idx="1" hidden>
                    <ins class="adsbygoogle" data-ad-client data-ad-slot ...></ins>
                    <div class="mz-adfallback">…제휴/소장·구독 유도 폴백…</div>
                  </div>
   · #75412 — 폴백 카드는 처음부터 즉시 표시(빈 광고 상자 0). AdSense 가 실제 approved/filled 일 때만 폴백을 숨긴다.
   · #75412 — 활성 화면에 정적 슬롯이 없으면(4쪽 중 3쪽) 그 화면 바로 아래에 같은 폴백 슬롯 1개를 런타임 배치 (빈 화면 0).
   · 무광고 구독(ad_free)·유효 ad_free_until·유료 해제(__kmReaderUnlocked)·잠긴 화면(.mz-off)에서는 0개.
   · 24h 설치 체험(KPAdTrial)은 AdSense 배너(ins)만 숨기고 제휴/소장 폴백 카드는 유지 (Wave 15 원칙 · #74649).
   · 구버전 테스트 잔여 키(폐기)는 해금/광고제거 조건으로 쓰지 않는다 (#74649 · #75412).
   · 승인되면 자동으로 Google 광고가 채워진다 (data-ad-status="filled" → 폴백 숨김).
   ============================================================ */
(function (g) {
  'use strict';
  var d = g.document;
  if (g.__kpV151MidAds) return;
  g.__kpV151MidAds = 1;

  function all(sel, root) { return Array.prototype.slice.call((root || d).querySelectorAll(sel)); }

  /* 무광고 구독자(ad_free===true 또는 유효 ad_free_until)만 광고 0 */
  function isPaidSub() {
    try {
      if (g.KorenartMember && typeof g.KorenartMember.isAdFree === 'function' && g.KorenartMember.isAdFree()) return true;
      var m = null;
      try { var st = (g.KorenartMember && g.KorenartMember.getState) ? g.KorenartMember.getState() : null; m = st && st.member; } catch (e1) {}
      if (!m) { try { m = JSON.parse(g.localStorage.getItem('korenart_member_v1') || 'null'); } catch (e2) { m = null; } }
      if (m) {
        if (m.ad_free === true) return true;
        if (m.ad_free !== false && m.ad_free_until && Date.parse(m.ad_free_until) > Date.now()) return true;
      }
    } catch (e3) {}
    return false;
  }
  /* 24h 설치 체험 — AdSense 배너만 숨기고 제휴·소장 폴백 카드는 유지 */
  function isTrialOn() {
    try {
      var T = g['KPAdTrial'];
      if (T) {
        var fn = T.active;
        if (typeof fn === 'function' && fn.call(T) === true) return true;
      }
    } catch (e4) {}
    try { if (d && d.documentElement && d.documentElement.classList.contains('kp-adfree-trial')) return true; } catch (e5) {}
    return false;
  }
  function isPaidUnlock() {
    try {
      /* 유료 해제(서버 구매 권한 + 광고 미지원 리더)만 — 구버전 테스트 잔여 키는 보지 않는다 */
      if (g.__kmReaderUnlocked === true && g.__kmReaderAdSupported === false) return true;
    } catch (e) {}
    return false;
  }

  function init() {
    try {
      var pages = all('section.page');
      var slots = all('[data-mz-mid-slot]');
      if (pages.length < 2 || !slots.length) return;

      function gone() { return isPaidSub() || isPaidUnlock(); }
      var dynSlot = null, dynFor = -1;
      function removeDyn() { if (dynSlot && dynSlot.parentNode) dynSlot.parentNode.removeChild(dynSlot); dynSlot = null; dynFor = -1; }
      function removeAll() {
        for (var i = 0; i < slots.length; i++) { var s = slots[i]; if (s.parentNode) s.parentNode.removeChild(s); }
        slots = [];
        removeDyn();
      }
      if (gone()) { removeAll(); return; }

      function loadAds() {
        if (d.querySelector('script[src*="adsbygoogle.js"]')) return;
        var sc = d.createElement('script'); sc.async = true; sc.crossOrigin = 'anonymous';
        sc.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + encodeURIComponent('ca-pub-5399070090279363');
        (d.head || d.documentElement).appendChild(sc);
      }

      var filled = {};   /* key -> 1 (1회만 처리) */
      function showSlot(slot) {
        var key = slot.getAttribute('data-mz-after-idx') || '';
        if (slot.hidden) slot.hidden = false;
        slot.removeAttribute('hidden');
        if (filled[key]) return;
        filled[key] = 1;
        var ins = slot.querySelector('ins.adsbygoogle');
        var fb = slot.querySelector('.mz-adfallback');
        /* #75412 — 폴백 카드를 처음부터 즉시 보여 준다(빈 상자 0). 구글이 filled 되면 그때만 숨긴다. */
        if (fb) { fb.hidden = false; fb.removeAttribute('hidden'); fb.style.display = ''; }
        if (isTrialOn()) {
          /* 체험: AdSense 배너만 숨기고 제휴/소장 폴백 카드는 그대로 */
          if (ins) ins.style.display = 'none';
          slot.setAttribute('data-mz-state', 'fallback');
          slot.setAttribute('data-mz-trial', '1');
          return;
        }
        if (!ins) { slot.setAttribute('data-mz-state', 'fallback'); return; }
        slot.setAttribute('data-mz-state', 'fallback');
        loadAds();
        (function (slotEl, adEl, fbEl) {
          var settled = false;
          function settle() {
            if (settled) return;
            var stt = adEl.getAttribute('data-ad-status');
            /* #75412 hotfix (2026-12-25) — AdSense 는 unfilled 응답에도 내부 iframe(높이 0)을 넣는다.
               unfilled 이거나 iframe 이 비가시(높이 0)면 filled 로 오인하지 않고 폴백을 유지한다. */
            var ifr = adEl.querySelector('iframe');
            var ifrVis = !!(ifr && ifr.getBoundingClientRect().height > 10 && g.getComputedStyle(ifr).display !== 'none');
            if (stt === 'filled' || (stt !== 'unfilled' && ifrVis)) {
              settled = true;
              if (fbEl) { fbEl.hidden = true; fbEl.style.display = 'none'; }
              slotEl.setAttribute('data-mz-state', 'filled');
            } else if (stt === 'unfilled') {
              settled = true;
              adEl.style.display = 'none';
              if (fbEl) { fbEl.hidden = false; fbEl.removeAttribute('hidden'); fbEl.style.display = ''; }
              slotEl.setAttribute('data-mz-state', 'fallback');
            }
            /* 아직 응답 없음 → 폴백이 이미 보이고 있으므로 그대로 둔다 (빈 상자 0) */
          }
          if (g.MutationObserver) {
            try { new g.MutationObserver(function () { var s2 = adEl.getAttribute('data-ad-status'); if (s2 === 'filled' || s2 === 'unfilled') settle(); }).observe(adEl, { attributes: true, attributeFilter: ['data-ad-status'] }); } catch (e) {}
          }
          setTimeout(function () {
            try { (g.adsbygoogle = g.adsbygoogle || []).push({}); } catch (e) {}
            setTimeout(settle, 2600);
          }, 80);
        })(slot, ins, fb);
      }
      function hideSlot(slot) { if (!slot.hidden) slot.hidden = true; slot.setAttribute('hidden', ''); }

      /* #75412 — 정적 슬롯이 없는 활성 화면 아래에 같은 폴백 슬롯을 하나 복제해 바로 배치 */
      function ensureDyn(act) {
        if (g.__kpW156Spacing) { removeDyn(); return null; }
        if (dynSlot && dynFor === act && dynSlot.parentNode) return dynSlot;
        removeDyn();
        var proto = slots[0];
        if (!proto || !pages[act] || !pages[act].parentNode) return null;
        var clone = proto.cloneNode(true);
        clone.setAttribute('data-mz-after-idx', 'dyn' + act);
        clone.setAttribute('data-mz-dyn', '1');
        clone.hidden = true;
        clone.setAttribute('hidden', '');
        var ins = clone.querySelector('ins.adsbygoogle');
        if (ins) { ins.removeAttribute('data-ad-status'); try { ins.style.display = ''; } catch (e) {} }
        var fb = clone.querySelector('.mz-adfallback');
        if (fb) { fb.hidden = false; fb.removeAttribute('hidden'); try { fb.style.display = ''; } catch (e2) {} }
        pages[act].parentNode.insertBefore(clone, pages[act].nextSibling);
        dynSlot = clone; dynFor = act;
        return clone;
      }

      function sync() {
        if (gone()) { removeAll(); return; }
        if (!slots.length) return;
        var act = -1;
        for (var i = 0; i < pages.length; i++) {
          if (pages[i].classList.contains('active') || pages[i].classList.contains('cur') || pages[i].classList.contains('on')) { act = i; break; }
        }
        if (act < 0) return;
        var shownHere = 0;
        for (var j = 0; j < slots.length; j++) {
          var slot = slots[j];
          var idx = parseInt(slot.getAttribute('data-mz-after-idx'), 10);
          var locked = pages[idx] && pages[idx].classList.contains('mz-off');
          if (idx === act && !locked) { showSlot(slot); shownHere++; }
          else hideSlot(slot);
        }
        var curLocked = pages[act] && pages[act].classList.contains('mz-off');
        if (!shownHere && !curLocked && !g.__kpW156Spacing) {
          var ds = ensureDyn(act);
          if (ds) showSlot(ds);
        } else if (dynSlot && (dynFor !== act || g.__kpW156Spacing)) {
          removeDyn();
        }
      }

      try { d.addEventListener('km:member', function () { setTimeout(sync, 60); }); } catch (e5) {}
      try { d.addEventListener('kp:tickets-changed', function () { setTimeout(sync, 60); }); } catch (e6) {}
      try {
        if (g.MutationObserver) {
          var mo = new g.MutationObserver(function () { sync(); });
          for (var k = 0; k < pages.length; k++) mo.observe(pages[k], { attributes: true, attributeFilter: ['class'] });
        }
      } catch (e7) {}
      sync();
      try { setInterval(sync, 1800); } catch (e8) {}
    } catch (e) {}
  }

  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', init);
  else init();
  try { g.addEventListener('load', function () { setTimeout(function () { try { d.dispatchEvent(new g.CustomEvent('kp:midads-ready')); } catch (e) {} }, 50); }); } catch (e9) {}
  g.KPV151MidAds = { version: '20261225w6', rescan: function () { try { var f = g.__kpV151MidAds; } catch (e) {} } };
})(window);
