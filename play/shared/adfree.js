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
  /* PR #103S — localStorage 옛 캐시만 믿지 않고 로그인 토큰이 있으면 action=me 즉시 조회로 무광고 상태 동기화 */
  function memberToken() { return ls('korenart_member_token_v1') || ls('knplay_token_v1'); }
  var __lastMe = 0, __meBusy = false;
  function syncFromServer(force) {
    try {
      var tk = memberToken();
      if (!tk || __meBusy) return;
      var now = Date.now();
      if (!force && __lastMe && now - __lastMe < 1500) return;
      __lastMe = now; __meBusy = true;
      var url = String(g.KORENART_MEMBER_API_URL || 'https://korenart-reviews-api.korenart2030.workers.dev/api/member');
      var done = function () { __meBusy = false; };
      fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'me', token: tk }), redirect: 'follow' })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          done();
          if (!j || j.ok !== true || !j.data || !j.data.member) return;
          var m = j.data.member;
          try { if (memberToken() === tk) localStorage.setItem('korenart_member_v1', JSON.stringify(m)); } catch (e1) { }
          sweep();
          try { if (g.KorenartMember && typeof g.KorenartMember.setSession === 'function') g.KorenartMember.setSession(tk, m); } catch (e2) { }
          try { g.document.dispatchEvent(new CustomEvent('km:member', { detail: { member: m, token: tk } })); } catch (e3) { }
          try { g.document.dispatchEvent(new CustomEvent('kp:adfree')); } catch (e4) { }
        }).catch(function () { done(); });
    } catch (e) { __meBusy = false; }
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
      /* PR #103S — 구독자(ad_free)에게 구독 유도 CTA·배너 100% 숨김 (7개국) */
      d.querySelectorAll('section.adfree,.kp-spot-wrap,[data-kp-spot],.vipstrip:not(.is-vip),[data-vip-sub],[data-vip-link],.btn--vip,[data-allin-sub],[data-nyang-sub],[data-kp-hub-sub]').forEach(function (n) { n.remove(); });
      d.querySelectorAll('[data-ksm="bar-btn"]').forEach(function (b) {
        var tx = (b.textContent || '').replace(/\s+/g, ' ').trim();
        if (/구독\s*관리|관리|訂閱管理|管理訂閱|サブスク管理|Manage|Verwalten|Gérer|Gestionar/i.test(tx)) { try { b.style.removeProperty('display'); } catch (e0) {} return; }
        b.style.setProperty('display', 'none', 'important');
      });
    } catch (e3) { }
  }
  try {
    var d0 = g.document;
    if (d0) {
      var style = d0.createElement('style');
      style.textContent = 'html.kn-adfree body :is(.affbox,.kp-adbox,.kp-spot,.fc-partner,.affslot,.ad-slot,.adbox:has(.ad-slot),#gv-playaff,section.adfree,.kp-spot-wrap,[data-kp-spot],[data-vip-sub],.vipstrip:not(.is-vip),[data-allin-sub],[data-nyang-sub],[data-kp-hub-sub]){display:none!important}';
      d0.head.appendChild(style);
      d0.addEventListener('km:member', sweep);
      g.addEventListener('pageshow', function (ev) { sweep(); syncFromServer(!!(ev && ev.persisted)); });
      g.addEventListener('storage', function (ev) { if (!ev.key || /adfree|member|ad_free/i.test(ev.key)) sweep(); });
      if (d0.readyState === 'loading') d0.addEventListener('DOMContentLoaded', function () { sweep(); syncFromServer(false); }); else { sweep(); syncFromServer(false); }
    }
  } catch (e4) { }
  g.KNAdFree = { isAdFree: isAdFree, memberAdFree: memberAdFree, sweep: sweep, syncFromServer: syncFromServer };
})(window);

(function(d){
  if(!/^\/play\/(?:brain|talk|benefit)\/(?:ko|en|ja|zh|de|fr|es)\//.test(location.pathname))return;
  function load(){
    if(window.KPInline||window.KNAdFree.isAdFree())return;
    var script=d.createElement('script');
    script.src='/assets/wave15/js/kp-valid-ad.js?v=ka20-13c6e6025aa954b5';
    d.head.appendChild(script);
  }
  if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',load);else load();
})(document);
