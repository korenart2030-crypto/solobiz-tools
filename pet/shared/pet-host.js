/* pet-host.js — Wave 9 호스트 페이지(store/play/fortune/consult/shop) 통합 보조
 *   1) 미니 위젯 도킹: 호스트 페이지 머리글(통합 상단바 #mpf · 탭바)과 겹치지 않도록
 *      후보 자리들을 실제 박스로 재어 '보이는 조작 요소와 겹침 0' 인 첫 자리에 붙인다.
 *      (inline top/right/bottom/left + kpw-dk-{tl,tr,bl,br} 방향 클래스 — pet-host.css)
 *   2) #pet-entry 진입 칩: 반려친구가 아직 없을 때만 보이고, 입양되면 미니 위젯이 진입점이 된다.
 *   전부 try/catch — 실패해도 페이지 동작에 영향 0.
 */
(function (global) {
  'use strict';
  if (global.__kpPetHost) return;
  global.__kpPetHost = true;

  function P(top, right, bottom, left, cls, mid) {
    return { top: top, right: right, bottom: bottom, left: left, cls: cls, mid: !!mid };
  }
  /* 후보: 이름 · 위치 · 말풍선/팝 방향 클래스. 위에서부터 '겹침 0' 첫 자리 채택. */
  var CANDS = [
    ['tr8',    P('8px',   '8px',  'auto',  'auto',  'kpw-dk-tr')],
    ['tr64',   P('64px',  '8px',  'auto',  'auto',  'kpw-dk-tr')],
    ['tr120',  P('120px', '8px',  'auto',  'auto',  'kpw-dk-tr')],
    ['tl8',    P('8px',   'auto', 'auto',  '8px',   'kpw-dk-tl')],
    ['tl64',   P('64px',  'auto', 'auto',  '8px',   'kpw-dk-tl')],
    ['tl120',  P('120px', 'auto', 'auto',  '8px',   'kpw-dk-tl')],
    ['bl12',   P('auto',  'auto', '12px',  '8px',   'kpw-dk-bl')],
    ['bl64',   P('auto',  'auto', '64px',  '8px',   'kpw-dk-bl')],
    ['bl110',  P('auto',  'auto', '110px', '8px',   'kpw-dk-bl')],
    ['bl160',  P('auto',  'auto', '160px', '8px',   'kpw-dk-bl')],
    ['bl210',  P('auto',  'auto', '210px', '8px',   'kpw-dk-bl')],
    ['br12',   P('auto',  '8px',  '12px',  'auto',  'kpw-dk-br')],
    ['br64',   P('auto',  '8px',  '64px',  'auto',  'kpw-dk-br')],
    ['br110',  P('auto',  '8px',  '110px', 'auto',  'kpw-dk-br')],
    ['br160',  P('auto',  '8px',  '160px', 'auto',  'kpw-dk-br')],
    ['br210',  P('auto',  '8px',  '210px', 'auto',  'kpw-dk-br')],
    ['mr-mid', P('50%',   '8px',  'auto',  'auto',  'kpw-dk-tr', true)],
    ['ml-mid', P('50%',   'auto', 'auto',  '8px',   'kpw-dk-tl', true)]
  ];
  var DIRS = ['kpw-dk-tl', 'kpw-dk-tr', 'kpw-dk-bl', 'kpw-dk-br'];
  var SEL = 'a[href],button,input,select,textarea,summary,[role="button"],[onclick]';
  var tmr = null;

  function overlap(a, b) {
    return !(a.right <= b.left + 0.5 || a.left >= b.right - 0.5 || a.bottom <= b.top + 0.5 || a.top >= b.bottom - 0.5);
  }
  function isShown(el) {
    try {
      var cs = global.getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') return false;
      if (cs.pointerEvents === 'none') return false;
      var r = el.getBoundingClientRect();
      return r.width >= 2 && r.height >= 2;
    } catch (e) { return false; }
  }
  /* 겹치면 안 되는 '머리글·내비 조작 요소'(critical) vs 일반 본문 링크(other) 구분 */
  function isCritical(el) {
    try {
      if (el.closest && el.closest('#mpf, #shTabs, .kptabs, .topnav, .sh-quick, header, nav, .topbar')) return true;
      var p = el; var n = 0;
      while (p && p !== document.body && n < 6) {
        if (global.getComputedStyle(p).position === 'fixed') return true;
        p = p.parentElement; n++;
      }
    } catch (e) {}
    return false;
  }
  function blockers(root, r) {
    var crit = 0, other = 0, out = [];
    var els = document.querySelectorAll(SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (root.contains(el)) continue;
      if (el.closest && el.closest('#korenPetWidget')) continue;
      if (el.closest && el.closest('[data-kpet-wrap]')) continue;
      if (!isShown(el)) continue;
      var er = el.getBoundingClientRect();
      if (overlap(r, er)) {
        if (isCritical(el)) crit++; else other++;
        if (out.length < 4) out.push({ tag: el.tagName, cls: String(el.className || '').slice(0, 40), r: [Math.round(er.left), Math.round(er.top), Math.round(er.width), Math.round(er.height)] });
      }
    }
    return { crit: crit, other: other, out: out };
  }

  function apply(root, c) {
    root.style.top = c.top; root.style.right = c.right; root.style.bottom = c.bottom; root.style.left = c.left;
    for (var i = 0; i < DIRS.length; i++) root.classList.remove(DIRS[i]);
    root.classList.add(c.cls);
    root.classList.toggle('kpw-dk-mid', !!c.mid);
  }

  var lastDock = '';
  function dock() {
    try {
      var root = document.getElementById('korenPetWidget');
      if (!root) return null;
      if (global.getComputedStyle(root).display === 'none') { lastDock = ''; return null; }
      var vw = global.innerWidth || document.documentElement.clientWidth;
      var vh = global.innerHeight || document.documentElement.clientHeight;
      var chosen = null, chosenName = '', tried = [], best = null, bestScore = [99, 99], bestName = '';
      for (var i = 0; i < CANDS.length; i++) {
        var name = CANDS[i][0], c = CANDS[i][1];
        apply(root, c);
        var r = root.getBoundingClientRect();
        var inView = r.left >= 0 && r.top >= 0 && r.right <= vw + 0.5 && r.bottom <= vh + 0.5;
        var b = inView ? blockers(root, r) : { crit: 99, other: 99 };
        tried.push({ dock: name, ok: b.crit === 0 && b.other === 0, crit: b.crit, other: b.other, rect: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)] });
        if ((b.crit < bestScore[0]) || (b.crit === bestScore[0] && b.other < bestScore[1])) {
          best = c; bestName = name; bestScore = [b.crit, b.other];
        }
        if (b.crit === 0 && b.other === 0) { chosen = c; chosenName = name; break; }
      }
      if (!chosen) { chosen = best || CANDS[0][1]; chosenName = bestName || CANDS[0][0]; }
      apply(root, chosen);
      root.setAttribute('data-pet-dock', chosenName);
      lastDock = chosenName;
      return { dock: chosenName, crit: bestScore[0], other: bestScore[1], tried: tried };
    } catch (e) { return null; }
  }

  function syncEntry() {
    try {
      var wrap = document.querySelector('[data-kpet-wrap]');
      if (!wrap) return;
      var s = null;
      try { s = (global.korenPetCore && typeof global.korenPetCore.load === 'function') ? global.korenPetCore.load() : null; } catch (e) {}
      var hasPet = !!(s && s.kind);
      if (hasPet) wrap.setAttribute('hidden', '');
      else wrap.removeAttribute('hidden');
    } catch (e2) {}
  }

  function refresh() { syncEntry(); dock(); }
  function schedule() {
    if (tmr) clearTimeout(tmr);
    tmr = setTimeout(function () { tmr = null; refresh(); }, 120);
  }

  var booted = false;
  function boot() {
    if (booted) return; booted = true;
    refresh();
    var ts = [200, 600, 1200, 2000, 3200, 5000];
    for (var i = 0; i < ts.length; i++) { try { setTimeout(refresh, ts[i]); } catch (e) {} }
    /* 런타임 주입(#mpf·탭바·보관함 박스)이 생기거나 사라지면 다시 도킹 */
    try {
      if (global.MutationObserver && document.body) {
        var mo = new global.MutationObserver(function () { schedule(); });
        mo.observe(document.body, { childList: true, subtree: true });
      }
    } catch (eM) {}
    /* 스크롤로 아래 콘텐츠가 바뀌어도 도킹 후보는 고정 — 스크롤 이벤트에는 반응하지 않는다 */
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  try { global.addEventListener('resize', schedule); } catch (e1) {}
  try { global.addEventListener('korenpet:state', schedule); } catch (e2) {}
  try { global.addEventListener('korenpet:react', function () { setTimeout(function () { dock(); }, 300); }); } catch (e3) {}
  try { global.addEventListener('storage', schedule); } catch (e4) {}
  try { global.addEventListener('load', schedule); } catch (e5) {}

  global.korenPetHost = {
    version: 'wave9-2',
    dock: dock,
    syncEntry: syncEntry,
    refresh: refresh,
    lastDock: function () { return lastDock; }
  };
})(window);
