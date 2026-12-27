(function (g) {
  'use strict';
  function ls(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function jget(k) { try { return JSON.parse(ls(k) || 'null'); } catch (e) { return null; } }
  function memberAdFree() {
    var m = jget('korenart_member_v1');
    if (m) {
      if (m.ad_free === true) return true;
      if (m.ad_free !== false && m.ad_free_until) { var t = Date.parse(m.ad_free_until); if (isFinite(t) && t > new Date().getTime()) return true; }
    }
    return false;
  }
  function isAdFree() {
    try {
      if (g.KorenartMember && g.KorenartMember.isAdFree && g.KorenartMember.isAdFree()) return true;
      if (g.KP_AD_FREE === true) return true;
      if (ls('korenart_adfree_v1') === '1' || ls('knplay_adfree_v1') === '1') return true;
      if (memberAdFree()) return true;
      var u = jget('korenart_user_v1');
      if (u && (u.ad_free === true || u.adFree === true)) return true;
      if (g.KP && g.KP.ads && typeof g.KP.ads.isAdFree === 'function' && g.KP.ads.isAdFree()) return true;
      if (g.GAMEOK_APP_MODE === true || g.KP_APP_MODE === true) return true;
    } catch (e) { }
    return false;
  }
  function sweep() {
    var paid = isAdFree();
    g.document.documentElement.classList.toggle('kn-adfree',paid);
    if (!paid) return;
    var d = g.document; if (!d) return;
    d.querySelectorAll('.affbox,.kp-adbox,.kp-spot,.fc-partner').forEach(function (n) {n.remove();});
    var live = d.getElementById('gv-playaff');
    if (live) live.hidden = true;
    try {
      var hosts = d.querySelectorAll('.ad-slot');
      for (var i = 0; i < hosts.length; i++) {
        var h = hosts[i];
        h.setAttribute('data-mz-state', 'collapsed');
        try { h.innerHTML = ''; } catch (e1) { }
        h.style.display = 'none';
        try { var bx = h.closest ? h.closest('.adbox') : null; if (bx) bx.style.display = 'none'; } catch (e2) { }
      }
      var inses = d.querySelectorAll('ins.adsbygoogle');
      for (var j = 0; j < inses.length; j++) { if (inses[j].parentNode) inses[j].parentNode.removeChild(inses[j]); }
    } catch (e3) { }
  }
  try {
    var d0 = g.document;
    if (d0) {
      var style = d0.createElement('style');
      style.textContent = 'html.kn-adfree body :is(.affbox,.kp-adbox,.kp-spot,.fc-partner,.affslot,.ad-slot,.adbox:has(.ad-slot),#gv-playaff){display:none!important}';
      d0.head.appendChild(style);
      d0.addEventListener('km:member', sweep);
      g.addEventListener('pageshow',sweep);
      g.addEventListener('storage', function (ev) { if (!ev.key || /adfree|member|ad_free/i.test(ev.key)) sweep(); });
      if (d0.readyState === 'loading') d0.addEventListener('DOMContentLoaded', sweep); else sweep();
    }
  } catch (e4) { }
  g.KNAdFree = { isAdFree: isAdFree, memberAdFree: memberAdFree, sweep: sweep };
})(window);

(function(d){
  if(!/^\/play\/(?:brain|talk|benefit)\/(?:ko|en|ja|zh|de|fr|es)\//.test(location.pathname))return;
  function load(){
    if(window.KPInline||window.KNAdFree.isAdFree())return;
    var script=d.createElement('script');
    script.src='/assets/wave15/js/kp-valid-ad.js?v=ka20-c5b34e1f909118df';
    d.head.appendChild(script);
  }
  if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',load);else load();
})(document);
