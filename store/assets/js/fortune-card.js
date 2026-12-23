/* ============================================================
   KORENART PRESS — 사주·운세 컴팩트 카드 제어 (2026-12-21)
   · 무료 열람자에게만 노출. 유료 구매자(?unlock= 코드·구매 해제)와
     무광고 구독자(ad_free)에게는 카드를 DOM 에서 0건으로 완전히 제거한다.
   · 책 리더(section.page): 카드가 HTML 에 정적으로 들어 있고 이 스크립트가 숨김만 담당.
   · 웹툰 리더(window.__CME__): 카드가 HTML 에 없으므로 이 스크립트가 주입
     (첫 화면 = #scroll 맨 위 / 20컷마다 = 20·40·60…번째 컷 figure 안 → 잠긴 컷과 같이 숨겨짐).
   ============================================================ */
(function () {
  'use strict';
  var SEL = '[data-fortune-card][data-fc-reader="1"]';

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function readMember() {
    var raw = lsGet('korenart_member_v1');
    if (!raw) return null;
    try { var o = JSON.parse(raw); return (o && typeof o === 'object') ? o : null; } catch (e) { return null; }
  }
  function isAdFree() {
    try {
      if (window.KorenartMember && typeof window.KorenartMember.isAdFree === 'function' && window.KorenartMember.isAdFree()) return true;
    } catch (e) {}
    var m = readMember();
    if (!m) return false;
    if (m.ad_free === true) return true;
    if (m.ad_free === false) return false;
    var t = m.ad_free_until ? Date.parse(m.ad_free_until) : 0;
    return isFinite(t) && t > Date.now();
  }
  function isPaidReader() {
    try { if (window.__kmReaderUnlocked === true && window.__kmReaderAdSupported === false) return true; } catch (e) {}
    try {
      var g = window.KorenartGate;
      if (g && typeof g.isUnlocked === 'function' && g.isUnlocked()) {
        var c = (typeof g.context === 'function') ? g.context() : null;
        return !(c && c.free);
      }
    } catch (e) {}
    try { if (lsGet('korenart_unlock_v1') === '1') return true; } catch (e) {}
    return false;
  }
  /* ::KP_INSTALL_REWARD_20261223:: 24h 광고 없음 체험 — 제휴 사주 카드 숨김 */
  function adFreeTrialOn() { try { return !!(window.KPAdTrial && window.KPAdTrial.active()); } catch (e) { return false; } }
  function shouldHide() { return isAdFree() || isPaidReader() || adFreeTrialOn(); }

  function hide() {
    var n = document.querySelectorAll(SEL);
    for (var i = 0; i < n.length; i++) { if (n[i].parentNode) n[i].parentNode.removeChild(n[i]); }
    try { document.documentElement.classList.add('fc-paid'); } catch (e) {}
    return n.length;
  }

  /* WAVE3-CONSULT (#68466) 외부 제휴 → 자체 AI 정밀 상담 */
  /* 웹툰 리더 주입용 카드 (책 리더의 정적 카드와 같은 문구·같은 클래스)
     2026-12-22 — 광고·제휴 박스(.fc-card, AD 뱃지) 안에는 안내 문구만 두고, 행동 버튼(.fc-cta--outside)은
     박스 바깥·바로 아래에 독립 버튼으로 둔다(광고로 오인해 못 누르는 문제 수정). */
  var CARD = {
    ko: '<div class="fc-wrap" data-fortune-card="1" data-fc-reader="1" data-fc-lang="ko">' +
      '<aside class="fc-card fc-card--dark" aria-label="사주·운세 무료 보기">' +
      '<div class="fc-head"><span class="fc-ico" aria-hidden="true">🔮</span><strong class="fc-title">사주·운세 — 무료 사주팔자·2027 신수</strong></div>' +
      '<p class="fc-desc">생년월일(시)만 넣으면 오늘의 운수 · 2026 올해운 · 2027 신수 · 평생운과 출생차트를 무료로 풀어 드립니다.</p>' +
      '<p class="fc-partner"><b>더 깊은 분석은 자체 <a class=\"fc-partner-link\" href=\"https://korenart.kr/play/fortune/ko/consult/\" rel=\"noopener\">AI 정밀 상담 ↗</a></b> — 정통 명리·타로를 교차 검증하고 질문에 답해 드리는 KORENART 자체 AI 정밀 상담 (₩2,900 · 총 5회 · 72시간 유지 · A4 인쇄/PDF 평생 소장).</p>' +
      '</aside>' +
      '<a class="fc-cta fc-cta--outside" href="https://korenart.kr/play/fortune/ko/" rel="noopener">🔮 내 사주·운세 무료 리포트 먼저 보기 →</a></div>',
    en: '<div class="fc-wrap" data-fortune-card="1" data-fc-reader="1" data-fc-lang="en">' +
      '<aside class="fc-card fc-card--dark" aria-label="Free astrology birth chart">' +
      '<div class="fc-head"><span class="fc-ico" aria-hidden="true">🔮</span><strong class="fc-title">Astrology · Birth Chart &amp; Tarot</strong></div>' +
      '<p class="fc-desc">Enter your birth date (time optional) for a free Western astrology reading: Sun, Moon and Rising signs, your full birth chart, element balance, Life Path number, today\'s horoscope, 2026, 2027 and a lifetime reading across 8 life areas.</p>' +
      '</aside>' +
      '<a class="fc-cta fc-cta--outside" href="https://korenart.kr/play/fortune/en/" rel="noopener">🔮 Open my free birth chart →</a></div>',
    ja: '<div class="fc-wrap" data-fortune-card="1" data-fc-reader="1" data-fc-lang="ja">' +
      '<aside class="fc-card fc-card--dark" aria-label="無料の四柱推命・出生図">' +
      '<div class="fc-head"><span class="fc-ico" aria-hidden="true">🔮</span><strong class="fc-title">占い・開運 — 無料の四柱推命・出生図</strong></div>' +
      '<p class="fc-desc">生年月日（出生時刻は任意）だけで、本格的な四柱推命の命式と西洋の星座・出生図を無料鑑定。今日の運勢・2026年運・2027年運・一生運を、財運・仕事・恋愛・健康など8分野でやさしく。</p>' +
      '</aside>' +
      '<a class="fc-cta fc-cta--outside" href="https://korenart.kr/play/fortune/ja/" rel="noopener">🔮 無料の鑑定書を先に見る →</a></div>',
    zh: '<div class="fc-wrap" data-fortune-card="1" data-fc-reader="1" data-fc-lang="zh">' +
      '<aside class="fc-card fc-card--dark" aria-label="免費八字命盤">' +
      '<div class="fc-head"><span class="fc-ico" aria-hidden="true">🔮</span><strong class="fc-title">命理・占卜 — 免費八字命盤</strong></div>' +
      '<p class="fc-desc">只要輸入出生年月日（時辰可不填），就能免費排出正統八字命盤並結合西洋星座：五行平衡、今日運勢、2026、2027 流年與一生大運，財運、事業、感情、健康等 8 大領域一次看懂。</p>' +
      '</aside>' +
      '<a class="fc-cta fc-cta--outside" href="https://korenart.kr/play/fortune/zh/" rel="noopener">🔮 先看免費命盤報告 →</a></div>',
    de: '<div class="fc-wrap" data-fortune-card="1" data-fc-reader="1" data-fc-lang="de">' +
      '<aside class="fc-card fc-card--dark" aria-label="Kostenlose Astrologie">' +
      '<div class="fc-head"><span class="fc-ico" aria-hidden="true">🔮</span><strong class="fc-title">Astrologie — Geburtshoroskop &amp; Tarot</strong></div>' +
      '<p class="fc-desc">Geburtsdatum (Uhrzeit optional) eingeben und kostenlos lesen: Sonne, Mond, Aszendent, ganzes Geburtshoroskop, Elemente, Lebenszahl, Tageshoroskop, 2026, 2027 und Lebenslesung in 8 Bereichen.</p>' +
      '</aside>' +
      '<a class="fc-cta fc-cta--outside" href="https://korenart.kr/play/fortune/de/" rel="noopener">🔮 Kostenlose Lesung öffnen →</a></div>',
    fr: '<div class="fc-wrap" data-fortune-card="1" data-fc-reader="1" data-fc-lang="fr">' +
      '<aside class="fc-card fc-card--dark" aria-label="Astrologie gratuite">' +
      '<div class="fc-head"><span class="fc-ico" aria-hidden="true">🔮</span><strong class="fc-title">Astrologie — Thème astral &amp; Tarot</strong></div>' +
      '<p class="fc-desc">Entrez votre date de naissance (heure facultative) pour une lecture gratuite : Soleil, Lune, Ascendant, thème natal complet, équilibre des éléments, chemin de vie, horoscope du jour, 2026, 2027 et lecture de vie en 8 domaines.</p>' +
      '</aside>' +
      '<a class="fc-cta fc-cta--outside" href="https://korenart.kr/play/fortune/fr/" rel="noopener">🔮 Ouvrir ma lecture gratuite →</a></div>',
    es: '<div class="fc-wrap" data-fortune-card="1" data-fc-reader="1" data-fc-lang="es">' +
      '<aside class="fc-card fc-card--dark" aria-label="Astrología gratis">' +
      '<div class="fc-head"><span class="fc-ico" aria-hidden="true">🔮</span><strong class="fc-title">Astrología — Carta natal y Tarot</strong></div>' +
      '<p class="fc-desc">Escribe tu fecha de nacimiento (hora opcional) y lee gratis: Sol, Luna, Ascendente, carta natal completa, equilibrio de elementos, camino de vida, horóscopo de hoy, 2026, 2027 y lectura de vida en 8 áreas.</p>' +
      '</aside>' +
      '<a class="fc-cta fc-cta--outside" href="https://korenart.kr/play/fortune/es/" rel="noopener">🔮 Ver mi lectura gratis →</a></div>'
  };
  function detectLang() {
    var l = String((document.documentElement && document.documentElement.getAttribute('lang')) || '').toLowerCase();
    if (/^(ko|kr)/.test(l)) return 'ko';
    if (/^ja/.test(l) || l === 'jp') return 'ja';
    if (/^zh/.test(l)) return 'zh';
    if (/^en/.test(l)) return 'en';
    if (/^de/.test(l)) return 'de';
    if (/^fr/.test(l)) return 'fr';
    if (/^es/.test(l)) return 'es';
    return 'ko';
  }

  function injectWebtoon() {
    var D = window.__CME__;
    if (!D || !D.panels || !D.panels.length) return;
    var sc = document.getElementById('scroll');
    if (!sc) return;
    if (sc.querySelector('[data-fortune-card]')) return;
    var html = CARD[detectLang()] || CARD.ko;
    function make() { var t = document.createElement('div'); t.innerHTML = html; return t.firstChild; }
    var first = make();
    if (first) sc.insertBefore(first, sc.firstChild);
    for (var i = 19; i < D.panels.length; i += 20) {
      var img = sc.querySelector('img[data-i="' + i + '"]');
      if (!img) continue;
      var fig = (img.closest) ? img.closest('figure') : null;
      if (!fig || fig.querySelector('[data-fortune-card]')) continue;
      var card = make();
      if (card) fig.appendChild(card);
    }
    /* 웹툰 리더는 로드 직후 첫 컷 위치로 자동 스크롤(스크롤 앵커)해 맨 위 카드가 화면 밖으로 밀리므로,
       첫 컷 근처(맨 위)에서 시작한 경우에만 카드가 첫 화면에 보이도록 아주 조금 위로 맞춘다. */
    if (first) {
      setTimeout(function () {
        try {
          /* 헤더와 그 아래 고정(sticky) 진행 바까지 합친 아랫단을 구한다 */
          var bars = document.querySelectorAll('header.top, header.topbar, header, .mz-progress');
          var hh = 0;
          for (var bi = 0; bi < bars.length; bi++) {
            var br = bars[bi].getBoundingClientRect();
            if (br.height > 0 && br.width > 0 && br.top < window.innerHeight && br.bottom > hh) hh = Math.round(br.bottom);
          }
          if (!hh) hh = 80;
          var r = first.getBoundingClientRect();
          /* 첫 컷 근처(맨 위)에서 시작해 카드가 헤더 위로 살짝 밀린 경우에만 보정 — 깊이 읽던 위치는 건드리지 않는다 */
          if (r.top < hh && r.bottom > -(r.height + hh + 40)) {
            window.scrollTo(0, Math.max(0, window.scrollY + r.top - hh - 8));
          }
        } catch (e) {}
      }, 80);
    }
  }

  function hookGate() {
    try {
      var g = window.KorenartGate;
      if (g && typeof g.unlock === 'function' && !g.__fcHooked) {
        var orig = g.unlock;
        g.unlock = function () {
          var r = orig.apply(this, arguments);
          try { evaluate(); } catch (e) {}
          return r;
        };
        g.__fcHooked = true;
      }
    } catch (e) {}
  }

  function evaluate() {
    if (shouldHide()) { hide(); return true; }
    try { document.documentElement.classList.remove('fc-paid'); } catch (e) {}
    injectWebtoon();
    return false;
  }

  window.KorenartFortuneCard = { evaluate: evaluate, hide: hide, injectWebtoon: injectWebtoon, isAdFree: isAdFree, isPaidReader: isPaidReader };

  evaluate();
  hookGate();
  document.addEventListener('DOMContentLoaded', function () { hookGate(); evaluate(); });
  document.addEventListener('km:member', function () { hookGate(); evaluate(); });
  document.addEventListener('ksm:ready', function () { evaluate(); });
  document.addEventListener('ksm:open', function () { evaluate(); });
  document.addEventListener('ksm:close', function () { evaluate(); });
  window.addEventListener('pageshow', function () { evaluate(); });
  window.addEventListener('storage', function () { evaluate(); });
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') evaluate(); });
  setTimeout(function () { hookGate(); evaluate(); }, 900);
  setTimeout(function () { hookGate(); evaluate(); }, 2600);
})();
