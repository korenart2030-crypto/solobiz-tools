/* KORENART — 우측 하단 플로팅 ↑(맨 위로) 버튼 (2026-12-24 #67931)
   · 스크롤 400px 이상이면 부드럽게 나타남 · 클릭 시 맨 위로 smooth scroll
   · 기존 버튼(.mz-top / #kn-top / #toTop)이 이미 있는 페이지는 건너뛴다
   · 390px 폰 안전영역(env(safe-area-inset-bottom)) + 하단 고정 바(.bottom/.botbar 등) 위로 비켜 배치 */
(function () {
  'use strict';
  if (window.__knBackToTop || document.getElementById('kn-btt')) return;
  window.__knBackToTop = 1;
  var L = { ko: '맨 위로', en: 'Back to top', ja: 'ページの先頭へ', zh: '回到頂部', de: 'Nach oben', fr: 'Retour en haut', es: 'Volver arriba' };
  function lg() {
    var l = String((document.documentElement && document.documentElement.getAttribute('lang')) || '').toLowerCase().slice(0, 2);
    return L[l] ? l : 'en';
  }
  function busy() {
    try { return !!document.querySelector('.mz-top[data-mz-topbtn], .mz-top, #kn-top, #toTop'); } catch (e) { return false; }
  }
  function mount() {
    if (busy() || document.getElementById('kn-btt') || !document.body) return;
    var st = document.createElement('style');
    st.id = 'kn-btt-css';
    st.textContent =
      '.kn-btt{position:fixed;right:14px;bottom:calc(18px + env(safe-area-inset-bottom,0px));z-index:95;width:46px;height:46px;border-radius:50%;border:1.5px solid #10368B;background:#FFFFFF;color:#10368B;font:900 22px/1 system-ui,-apple-system,sans-serif;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 14px rgba(16,54,139,.26);cursor:pointer;opacity:0;visibility:hidden;transform:translateY(10px);transition:opacity .2s ease,transform .2s ease,visibility .2s;pointer-events:none;-webkit-tap-highlight-color:transparent}'
      + '.kn-btt.is-on{opacity:1;visibility:visible;transform:none;pointer-events:auto}'
      + '.kn-btt:active{transform:translateY(1px)}'
      + '.kn-btt:focus-visible{outline:3px solid #10368B;outline-offset:2px}'
      + '@media (max-width:430px){.kn-btt{right:12px;width:44px;height:44px;font-size:20px}}'
      + 'body:has(> .bottom) .kn-btt,body:has(> .botbar) .kn-btt,body:has(> .gd-enterbar) .kn-btt{bottom:calc(74px + env(safe-area-inset-bottom,0px))}'
      + '@media print{.kn-btt{display:none!important}}';
    (document.head || document.documentElement).appendChild(st);
    var b = document.createElement('button');
    b.id = 'kn-btt'; b.type = 'button'; b.className = 'kn-btt';
    b.setAttribute('aria-label', L[lg()]); b.title = L[lg()];
    b.innerHTML = '<span aria-hidden="true">\u2191</span>';
    document.body.appendChild(b);
    var raf = null;
    function upd() {
      raf = null;
      var y = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0;
      if (y >= 400) b.classList.add('is-on'); else b.classList.remove('is-on');
    }
    function q() { if (!raf) raf = window.setTimeout(upd, 80); }
    window.addEventListener('scroll', q, { passive: true });
    window.addEventListener('resize', q);
    b.addEventListener('click', function () {
      try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, 0); }
    });
    upd();
  }
  function cleanup() {
    /* 다른 스크립트(.mz-top · #kn-top)가 늦게 같은 버튼을 붙이면 내 버튼은 제거(중복 방지) */
    if (!document.getElementById('kn-btt')) return;
    if (document.querySelector('.mz-top, #kn-top, #toTop')) {
      var e = document.getElementById('kn-btt'); if (e && e.parentNode) e.parentNode.removeChild(e);
      var st = document.getElementById('kn-btt-css'); if (st && st.parentNode) st.parentNode.removeChild(st);
    }
  }
  function start() {
    mount();
    /* .mz-top · #kn-top 은 다른 스크립트가 늦게 붙일 수 있으므로 잠시 후 한 번 더 확인 */
    setTimeout(function () { if (!busy() && !document.getElementById('kn-btt')) mount(); }, 700);
    setTimeout(cleanup, 500); setTimeout(cleanup, 1200); setTimeout(cleanup, 2400);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
