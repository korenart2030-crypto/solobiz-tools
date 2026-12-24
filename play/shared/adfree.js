/* KORENART play 공용 — 무광고 판정·광고 즉시 거둠 (2026-12-24 #70116)
   · 무광고 구독: korenart_member_v1.ad_free === true 또는 ad_free_until 이 미래
   · 기존 키: korenart_adfree_v1 · knplay_adfree_v1 · korenart_user_v1.ad_free / adFree · window.KP_AD_FREE · KP.ads.isAdFree()
   · 24시간 설치 보상 체험(KPAdTrial.active() · html.kp-adfree-trial) · 앱 모드(GAMEOK_APP_MODE)
   · 무광고면 html.kn-adfree 를 붙이고 화면의 .ad-slot · ins.adsbygoogle 을 거두며, .ad-slot 을 품은 .adbox 는 숨긴다. */
(function (g) {
  'use strict';
  function ls(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function jget(k) { try { return JSON.parse(ls(k) || 'null'); } catch (e) { return null; } }
  function memberAdFree() {
    var m = jget('korenart_member_v1');
    if (m) {
      if (m.ad_free === true) return true;
      if (m.ad_free_until) { var t = Date.parse(m.ad_free_until); if (isFinite(t) && t > new Date().getTime()) return true; }
    }
    return false;
  }
  function isAdFree() {
    try {
      if (g.KP_AD_FREE === true) return true;
      if (ls('korenart_adfree_v1') === '1' || ls('knplay_adfree_v1') === '1') return true;
      if (memberAdFree()) return true;
      var u = jget('korenart_user_v1');
      if (u && (u.ad_free === true || u.adFree === true)) return true;
      if (g.KP && g.KP.ads && typeof g.KP.ads.isAdFree === 'function' && g.KP.ads.isAdFree()) return true;
      if (g.KPAdTrial && typeof g.KPAdTrial.active === 'function' && g.KPAdTrial.active()) return true;
      var d = g.document;
      if (d && d.documentElement && d.documentElement.classList && d.documentElement.classList.contains('kp-adfree-trial')) return true;
      if (g.GAMEOK_APP_MODE === true || g.KP_APP_MODE === true) return true;
    } catch (e) { }
    return false;
  }
  function sweep() {
    if (!isAdFree()) return;
    var d = g.document; if (!d) return;
    try { d.documentElement.classList.add('kn-adfree'); } catch (e0) { }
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
      d0.addEventListener('km:member', sweep);
      g.addEventListener('storage', function (ev) { if (ev && /adfree|member|ad_free/i.test(ev.key || '')) sweep(); });
      if (d0.readyState === 'loading') d0.addEventListener('DOMContentLoaded', sweep); else sweep();
    }
  } catch (e4) { }
  g.KNAdFree = { isAdFree: isAdFree, memberAdFree: memberAdFree, sweep: sweep };
})(window);
