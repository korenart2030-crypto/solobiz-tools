/* ==========================================================================
   KORENART PRESS — PDP 3-highlight page preview lightbox (2026-12-23)
   파일: store/assets/js/pdp-highlights.js
   <script src="../../assets/js/pdp-highlights.js?v=20261223h1" defer></script>
   · 버튼(.pdone__hlbtn) 클릭 → 화면 고정 오버레이(.kp-hlbox)에서 크게 보기
   · 좌우 버튼 · ←/→ 키 · 스와이프 · ESC/바깥 클릭으로 닫기 (7개 언어 라벨)
   · 레이아웃/높이를 건드리지 않는다 (position:fixed 오버레이 · body 스크롤만 잠금)
   · 기존 sub-modal.ub1.js 의 .pdone__thumb 핸들러는 새 마크업에 .pdone__thumb 가
     없으므로 아무 일도 하지 않는다 (그 파일은 건드릴 필요 없음).
   ========================================================================== */
(function () {
  'use strict';
  if (window.__kpHighlightsInit) return;
  window.__kpHighlightsInit = true;

  var L = (document.documentElement.getAttribute('lang') || 'ko').toLowerCase();
  var K = /^zh/.test(L) ? 'zh' : /^ja/.test(L) ? 'ja' : /^de/.test(L) ? 'de'
        : /^fr/.test(L) ? 'fr' : /^es/.test(L) ? 'es' : /^en/.test(L) ? 'en' : 'ko';
  var T = {
    ko: { dlg: '책 속 도해 페이지 크게 보기', close: '닫기', prev: '이전 쪽', next: '다음 쪽' },
    en: { dlg: 'Book diagram pages — enlarged view', close: 'Close', prev: 'Previous page', next: 'Next page' },
    ja: { dlg: '本文の図解ページを大きく見る', close: '閉じる', prev: '前のページ', next: '次のページ' },
    zh: { dlg: '放大檢視書內圖解頁', close: '關閉', prev: '上一頁', next: '下一頁' },
    de: { dlg: 'Buchseiten mit Diagrammen vergrößert ansehen', close: 'Schließen', prev: 'Vorherige Seite', next: 'Nächste Seite' },
    fr: { dlg: 'Agrandir les pages avec schémas du livre', close: 'Fermer', prev: 'Page précédente', next: 'Page suivante' },
    es: { dlg: 'Ampliar las páginas con esquemas del libro', close: 'Cerrar', prev: 'Página anterior', next: 'Página siguiente' }
  }[K] || null;
  if (!T) T = { dlg: 'Preview', close: 'Close', prev: 'Previous', next: 'Next' };

  var box = null, img = null, cap = null, cur = [], idx = 0, lastFocus = null;

  function build() {
    if (box) return;
    box = document.createElement('div');
    box.className = 'kp-hlbox';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', T.dlg);
    box.innerHTML =
      '<button type="button" class="kp-hlbox__btn kp-hlbox__x" aria-label="' + T.close + '">✕</button>' +
      '<button type="button" class="kp-hlbox__btn kp-hlbox__prev" aria-label="' + T.prev + '">‹</button>' +
      '<img class="kp-hlbox__img" alt="">' +
      '<button type="button" class="kp-hlbox__btn kp-hlbox__next" aria-label="' + T.next + '">›</button>' +
      '<p class="kp-hlbox__cap"></p>';
    document.body.appendChild(box);
    img = box.querySelector('.kp-hlbox__img');
    cap = box.querySelector('.kp-hlbox__cap');

    box.addEventListener('click', function (e) { if (e.target === box) closeBox(); });
    box.querySelector('.kp-hlbox__x').addEventListener('click', closeBox);
    box.querySelector('.kp-hlbox__prev').addEventListener('click', function (e) { e.stopPropagation(); go(-1); });
    box.querySelector('.kp-hlbox__next').addEventListener('click', function (e) { e.stopPropagation(); go(1); });

    var sx = null, sy = null;
    box.addEventListener('touchstart', function (e) {
      if (e.touches && e.touches.length === 1) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }
    }, { passive: true });
    box.addEventListener('touchend', function (e) {
      if (sx === null || !e.changedTouches || !e.changedTouches.length) return;
      var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      sx = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) go(dx < 0 ? 1 : -1);
    }, { passive: true });
  }

  function show() {
    var b = cur[idx];
    if (!b) return;
    var src = b.getAttribute('data-kp-hl-src');
    if (!src) { var im = b.querySelector('img'); src = im ? im.getAttribute('src') : ''; }
    img.src = src;
    img.alt = b.getAttribute('data-kp-hl-alt') || b.getAttribute('aria-label') || '';
    var pg = b.getAttribute('data-kp-hl-page') || '';
    var ti = b.getAttribute('data-kp-hl-title') || '';
    cap.textContent = (pg ? pg + ' · ' : '') + ti;
    box.classList.add('is-open');
    document.documentElement.classList.add('kp-hlbox-lock');
    // preload neighbours
    [-1, 1].forEach(function (d) {
      var n = cur[(idx + d + cur.length) % cur.length];
      if (n && n.getAttribute('data-kp-hl-src')) { var p = new Image(); p.src = n.getAttribute('data-kp-hl-src'); }
    });
  }

  function openBox(btn) {
    var grp = (btn.closest && btn.closest('.pdone__hl')) || btn.parentNode;
    cur = Array.prototype.slice.call((grp || document).querySelectorAll('.pdone__hlbtn'));
    idx = 0;
    for (var i = 0; i < cur.length; i++) { if (cur[i] === btn) { idx = i; break; } }
    lastFocus = btn;
    build();
    show();
    var x = box.querySelector('.kp-hlbox__x');
    if (x) { try { x.focus({ preventScroll: true }); } catch (e) { x.focus(); } }
  }

  function closeBox() {
    if (!box) return;
    box.classList.remove('is-open');
    document.documentElement.classList.remove('kp-hlbox-lock');
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (e) {} }
  }

  function go(d) {
    if (!cur.length) return;
    idx = (idx + d + cur.length) % cur.length;
    show();
  }

  document.addEventListener('click', function (ev) {
    var b = ev.target && ev.target.closest ? ev.target.closest('.pdone__hlbtn') : null;
    if (!b) return;
    ev.preventDefault();
    openBox(b);
  });

  document.addEventListener('keydown', function (ev) {
    if (!box || !box.classList.contains('is-open')) return;
    if (ev.key === 'Escape') { closeBox(); }
    else if (ev.key === 'ArrowLeft') { ev.preventDefault(); go(-1); }
    else if (ev.key === 'ArrowRight') { ev.preventDefault(); go(1); }
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();
