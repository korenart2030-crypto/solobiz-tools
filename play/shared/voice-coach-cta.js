/* GAMEOK — 🎓 음성 배움터 듀얼 버튼 훅 (스토어 카드용 · 가벼운 단독 스크립트) 2026-12-24
   · 스토어 목록 카드에서 공략집 "무료 보기" 를 안내하는 카드에는 나란히 [🎓 음성 배움터] 버튼을 붙인다.
   · 공략집을 안내하는 모든 곳에 [📖 공략집 보기] ↔ [🎓 음성 배움터] 두 버튼을 나란히 두는 원칙. */
(function () {
  'use strict';
  if (window.__vcCtaHooked) return;
  window.__vcCtaHooked = true;
  var MAP = [
    ['gostop-guide-kr', 'hwatu'],
    ['janggi-guide-kr', 'janggi'],
    ['baduk-guide-kr', 'go']
  ];
  function hrefFor(g) { return 'https://korenart.kr/play/ko/?vc=' + g + '&vc_from=storecard'; }
  function run() {
    if (document.querySelector('[data-vc-store-card]')) return;
    var nodes = document.querySelectorAll('[data-card-free-href]');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i], href = el.getAttribute('data-card-free-href') || '', gid = null;
      for (var k = 0; k < MAP.length; k++) if (href.indexOf(MAP[k][0]) >= 0) gid = MAP[k][1];
      if (!gid) continue;
      var host = el.closest ? el.closest('.card__actions') || el.parentNode : el.parentNode;
      if (!host || host.querySelector('[data-vc-store-card]')) continue;
      var a = document.createElement('button');
      a.type = 'button';
      a.className = 'vc-mini-btn';
      a.setAttribute('data-vc-store-card', gid);
      a.setAttribute('data-vc-href', hrefFor(gid));
      a.textContent = '🎓 음성 배움터';
      a.addEventListener('click', function (ev) { ev.stopPropagation(); ev.preventDefault(); window.location.href = this.getAttribute('data-vc-href'); });
      host.appendChild(a);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
  try {
    var mo = new MutationObserver(function () { setTimeout(run, 80); });
    if (document.body) mo.observe(document.body, { childList: true, subtree: true });
  } catch (e) {}
})();
