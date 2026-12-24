/* ============================================================
   Wave 15.1 · #73581(실폰 7491) — 리더 본문 중간 유효타 광고 렌더러 (mid-ads.js) · 2026-12-24
   ------------------------------------------------------------
   · 모든 리더 HTML 에 4화면마다 1곳씩 정적으로 주입된 [data-mz-mid-slot] 슬롯을 활성 화면에 맞춰 보여 준다.
     슬롯 마크업: <div class="mz-adslot mz-mid-slot" data-mz-after-idx="3" hidden>
                    <ins class="adsbygoogle" data-ad-client data-ad-slot ...></ins>
                    <div class="mz-adfallback">…제휴/소장·구독 유도 폴백…</div>
                  </div>
   · 슬롯이 처음 보일 때 AdSense 를 1회 push. unfilled(승인 전·미충전)면 ins 를 접고 폴백 카드만 (빈 공백 상자 0).
   · 무광고 구독(ad_free)·유료 해제(korenart_unlock_v1)·24h 체험(KPAdTrial)·잠긴 화면(.mz-off)에서는 0개.
   · 승인되면 자동으로 Google 광고가 채워진다 (data-ad-status="filled" → 폴백 숨김).
   ============================================================ */
(function (g) {
  'use strict';
  var d = g.document;
  if (g.__kpV151MidAds) return;
  g.__kpV151MidAds = 1;

  function all(sel, root) { return Array.prototype.slice.call((root || d).querySelectorAll(sel)); }

  function isAdFree() {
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
    try { if (g.KPAdTrial && typeof g.KPAdTrial.active === 'function' && g.KPAdTrial.active()) return true; } catch (e4) {}
    return false;
  }
  function isPaidUnlock() {
    try {
      if (g.localStorage.getItem('korenart_unlock_v1') === '1') return true;
      if (g.__kmReaderUnlocked === true && g.__kmReaderAdSupported === false) return true;
    } catch (e) {}
    return false;
  }

  function init() {
    try {
      var pages = all('section.page');
      var slots = all('[data-mz-mid-slot]');
      if (pages.length < 2 || !slots.length) return;

      function gone() { return isAdFree() || isPaidUnlock(); }
      function removeAll() { for (var i = 0; i < slots.length; i++) { var s = slots[i]; if (s.parentNode) s.parentNode.removeChild(s); } slots = []; }
      if (gone()) { removeAll(); return; }

      function loadAds() {
        if (d.querySelector('script[src*="adsbygoogle.js"]')) return;
        var sc = d.createElement('script'); sc.async = true; sc.crossOrigin = 'anonymous';
        sc.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + encodeURIComponent('ca-pub-5399070090279363');
        (d.head || d.documentElement).appendChild(sc);
      }

      var filled = {};   /* idx -> 1 (push 완료) */
      function showSlot(slot) {
        var idx = slot.getAttribute('data-mz-after-idx') || '';
        if (slot.hidden) slot.hidden = false;
        slot.removeAttribute('hidden');
        if (filled[idx]) return;
        filled[idx] = 1;
        var ins = slot.querySelector('ins.adsbygoogle');
        var fb = slot.querySelector('.mz-adfallback');
        if (!ins) return;
        slot.setAttribute('data-mz-state', 'loading');
        loadAds();
        (function (slotEl, adEl, fbEl) {
          var settled = false;
          function settle() {
            if (settled) return; settled = true;
            var stt = adEl.getAttribute('data-ad-status');
            if (stt === 'filled' || adEl.querySelector('iframe')) {
              if (fbEl) { fbEl.hidden = true; fbEl.style.display = 'none'; }
              slotEl.setAttribute('data-mz-state', 'filled');
            } else {
              adEl.style.display = 'none';
              if (fbEl) { fbEl.hidden = false; fbEl.removeAttribute('hidden'); fbEl.style.display = ''; }
              slotEl.setAttribute('data-mz-state', 'fallback');
            }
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

      function sync() {
        if (gone()) { removeAll(); return; }
        if (!slots.length) return;
        var act = -1;
        for (var i = 0; i < pages.length; i++) {
          if (pages[i].classList.contains('active') || pages[i].classList.contains('cur') || pages[i].classList.contains('on')) { act = i; break; }
        }
        if (act < 0) return;
        for (var j = 0; j < slots.length; j++) {
          var slot = slots[j];
          var idx = parseInt(slot.getAttribute('data-mz-after-idx'), 10);
          var locked = pages[idx] && pages[idx].classList.contains('mz-off');
          if (idx === act && !locked) showSlot(slot);
          else hideSlot(slot);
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
  g.KPV151MidAds = { version: '20261224w152', rescan: function () { try { var f = g.__kpV151MidAds; } catch (e) {} } };
})(window);
