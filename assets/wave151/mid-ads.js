(function (w, d) {
  'use strict';
  if (w.__kpV151MidAds) return;
  var pages = Array.from(d.querySelectorAll('section.page'));
  var slots = Array.from(d.querySelectorAll('[data-mz-mid-slot]'));
  if (!pages.length || !slots.length) return;
  w.__kpV151MidAds = 1;
  var ads = new Map();
  var occupied = new Set();
  // PR #99 P0-1 MID_ADS_CADENCE_CAP: never on the first content page (n <= 1),
  // keep the even-page ceiling (at most 1 ad per 2 pages) and require at least
  // 1,500 visible characters since the previous mid-ad.
  var MIN_CHARS = 1500;
  var FIRST_AD_AFTER_N = 1;
  var lastAdIdx = -1;
  var charsCache = [];
  // Keep one template per reader; mount only on a visible content page.
  // slots[0] stays in the DOM (hidden, never registered) as the clone template and
  // as the [data-mz-mid-slot] marker that monetize.js checks to skip its own toggle ads.
  var template = slots[0].cloneNode(true);
  slots.forEach(function (slot, k) {
    if (k > 0) slot.remove();
  });
  slots[0].hidden = true;
  // Never leave an unfilled <ins class="adsbygoogle"> in the DOM: adsbygoogle.push({}) fills the first
  // unfilled ins in document order, so the kept marker slot must be empty of its ins (the clone in
  // `template` still carries one).
  var keptIns = slots[0].querySelector('ins.adsbygoogle');
  if (keptIns) keptIns.remove();
  function pageChars(i) {
    if (charsCache[i] !== undefined) return charsCache[i];
    var count = 0;
    var page = pages[i];
    if (page) {
      var walker = d.createTreeWalker(page, 4, {
        acceptNode: function (node) {
          var el = node.parentNode;
          while (el && el !== page) {
            var tag = el.nodeName;
            if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT' || tag === 'TEMPLATE') return 2;
            el = el.parentNode;
          }
          return 1;
        }
      });
      var tn;
      while ((tn = walker.nextNode())) count += String(tn.nodeValue || '').replace(/\s+/g, '').length;
    }
    charsCache[i] = count;
    return count;
  }
  function eligible(page, idx) {
    if (!page || page.id === 'cover') return false;
    if (idx === undefined) idx = pages.indexOf(page);
    var n = Number(page.dataset.n) || idx;
    if (!(n > FIRST_AD_AFTER_N)) return false;
    if (n % 2 !== 0) return false;
    var acc = 0;
    for (var k = lastAdIdx + 1; k <= idx; k++) acc += pageChars(k);
    return acc >= MIN_CHARS;
  }
  function register(slot) {
    var ad = slot.querySelector('ins.adsbygoogle');
    if (ad) ad.remove();
    slot.hidden = true;
    var i = Number(slot.dataset.mzAfterIdx);
    if (!pages[i] || occupied.has(i)) return;
    occupied.add(i);
    if (slot.previousElementSibling !== pages[i]) pages[i].after(slot);
    ads.set(i, { slot:slot, ad:ad, fallback:slot.querySelector('.mz-adfallback') });
  }
  function paid() {
    if (w.KPDisplay && w.KPDisplay.paid()) return true;
    if (w.__kmReaderUnlocked && w.__kmReaderAdSupported === false) return true;
    try {
      var api = w.KorenartMember;
      if (api && api.isAdFree && api.isAdFree()) return true;
      var m = JSON.parse(w.localStorage.getItem('korenart_member_v1') || 'null');
      return !!(m && (m.ad_free === true || (m.ad_free !== false && Date.parse(m.ad_free_until) > Date.now())));
    } catch (e) { return false; }
  }
  function trial() {
    return d.documentElement.classList.contains('kp-adfree-trial') || !!(w.KPAdTrial && w.KPAdTrial.active());
  }
  function update() {
    var off = paid();
    var current = pages.findIndex(function (p) { return p.matches('.active,.cur,.on') && !p.classList.contains('mz-off'); });
    var page = pages[current];
    if (!off && page && !ads.has(current) && eligible(page, current)) {
      var next = template.cloneNode(true);
      next.dataset.mzAfterIdx = String(current);
      register(next);
      if (current > lastAdIdx) lastAdIdx = current;
    }
    ads.forEach(function (item, i) {
      var slot = item.slot;
      slot.hidden = off || current !== i || (slot.dataset.mzState==='fallback'&&!slot.querySelector('a[href],button,iframe'));
      if (off) {
        item.ready = false;
        if (slot.__cancelAd) slot.__cancelAd();
        if (item.ad && item.ad.isConnected) item.ad.remove();
        return;
      }
      if (slot.hidden || item.ready) return;
      item.ready = true;
      var fb = item.fallback;
      function show(filled) {
        if (fb) fb.hidden = filled;
        if (!filled && w.KPReaderFallback) w.KPReaderFallback(slot,i);
        var label = slot.querySelector(':scope > .mz-adlabel');
        if (filled && !label) {
          label = d.createElement('span');
          label.className = 'mz-adlabel';
          var lang = (d.documentElement.lang || 'ko').slice(0,2).toLowerCase();
          label.textContent = ({ko:'광고',en:'Advertisement',ja:'広告',zh:'廣告',de:'Anzeige',fr:'Publicité',es:'Publicidad'})[lang] || 'Advertisement';
          slot.prepend(label);
        }
        if (label) label.hidden = !filled;
        slot.dataset.mzState = filled ? 'filled' : 'fallback';
        if(!filled && !slot.querySelector('a[href],button,iframe'))slot.hidden=true;
      }
      slot.style.setProperty('scroll-margin-bottom','100px');
      slot.style.setProperty('margin-bottom','108px','important');
      show(false);

      if (trial() || !item.ad || !w.KPDisplay) return;
      w.KPDisplay.request(slot, item.ad, function () { return paid() || trial(); }, show);
    });
  }
  var observer = new MutationObserver(update);
  pages.forEach(function (page) { observer.observe(page, {attributes:true, attributeFilter:['class']}); });
  ['km:member','km:reader-unlocked','kp:tickets-changed'].forEach(function (name) { d.addEventListener(name,update); });
  w.addEventListener('storage',update);
  w.addEventListener('pageshow',update);
  w.KPV151MidAds = {rescan:update};
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded',update);
  else setTimeout(update,0);
  var script = d.createElement('script');
  script.src = new URL('../wave15/js/kp-w156-midcards.js?v=ka20-ae27f8e2fa8b82b3', d.currentScript.src).href;
  d.head.appendChild(script);
})(window, document);