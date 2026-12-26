(function (w, d) {
  'use strict';
  if (w.__kpV151MidAds) return;
  var pages = Array.from(d.querySelectorAll('section.page'));
  var slots = Array.from(d.querySelectorAll('[data-mz-mid-slot]'));
  if (!pages.length || !slots.length) return;
  w.__kpV151MidAds = 1;
  var ads = new Map();
  var occupied = new Set();
  // Keep one template per reader; mount only on a visible content page.
  var template = slots[0].cloneNode(true);
  slots.forEach(function (slot) {
    var page = pages[Number(slot.dataset.mzAfterIdx)];
    if (!page || !eligible(page)) { slot.remove(); return; }
    register(slot);
  });
  function eligible(page) {
    var n = Number(page.dataset.n) || pages.indexOf(page);
    return page.id !== 'cover' && (n === 1 || (n > 0 && n % 2 === 0));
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
    if (!off && page && eligible(page) && !ads.has(current)) {
      var next = template.cloneNode(true);
      next.dataset.mzAfterIdx = String(current);
      register(next);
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
  script.src = new URL('../wave15/js/kp-w156-midcards.js' + new URL(d.currentScript.src).search, d.currentScript.src).href;
  d.head.appendChild(script);
})(window, document);