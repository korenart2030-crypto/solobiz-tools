/* ============================================================
   Wave 15 — '구독 혜택 한눈에' 1장 카드 (kp-sub-spotlight.js) · 2026-12-24
   ------------------------------------------------------------
   · 데이터: assets/data/sub-spotlight-7lang.json (sub-modal.ub2.js I18N_DATA 원문 + Wave14 신 명칭)
   · 카드 1장: 2px solid #10368B · 월간/연간 탭 · 실제 지급 혜택 체크리스트 · CTA → 기존 구독 팝업
   · 자동 장착 위치
       store/{lang}            → #passes .bundlegrid 아래
       play/{lang}             → section.adfree 아래
       play/fortune|tarot      → #ad-bottom 아래
       pet/{lang}              → #missionCard 아래
       리더 잠금 팝업 #mz-gate → .mz-gate__head 아래 (열릴 때 1회)
       반려친구 플로팅 패널    → .kphf-panel 안 미니 버튼 → 같은 카드 오버레이
   · 유료 구독자(ad_free===true)에게는 표시하지 않음 (구독 중인데 혜택 카드는 불필요)
   ============================================================ */
(function (g) {
  'use strict';
  if (g.KPV15Spotlight && g.KPV15Spotlight.version) return;

  var VERSION = '2026-12-24-w15';
  var SPOT = {"version":"2026-12-24-w15","source":"play/shared/sub-modal.ub2.js I18N_DATA (2026-12-24a) + Wave14 신 명칭","langs":["ko","en","ja","zh","de","fr","es"],"byLang":{"ko":{"aria":"구독 혜택 한눈에","spotBadge":"👑 구독 혜택 한눈에","spotSub":"실제로 받는 혜택만 그대로 — 한 번 구독으로 전부","title":"광고 없이 전체 구독","sub":"모든 광고를 없애고, 책·웹툰·사주·게임·AI 상담까지 — 한 번 구독으로 전부 광고 없이 무제한으로 이용하세요.","badge":"30% 할인","planMonthly":"월간","planAnnual":"연간","monthlyName":"월간 구독","monthlyPrice":"₩2,900","monthlyPer":"/월","annualName":"연간 구독","annualPrice":"₩24,300","annualPer":"/년","annualNote":"월간 대비 30% 절약 · 월 환산 ₩2,025","monthlyNote":"/월","monthlyCta":"월간으로 시작하기","annualCta":"연간으로 시작하기 (30% 할인)","monthlyBenefitName":"② 월 무광고 구독","annualBenefitName":"③ 연 무광고 구독","monthlyBullets":["📚 책·웹툰 — 광고 없이 전권 웹 무제한 + 소장 PDF 매달 1권","🔮 사주·타로·운세 — 정밀 분석 + A4 인쇄/PDF 광고 없이 무제한 + 내 보관함 영구 저장","🤖 AI 정밀 인생 상담 — 매달 1세션 포함 (₩2,900 상당 · 총 5회 · 부모님·배우자·자녀·친구 사주까지)","🎮 게임 놀이터 — 전 게임 광고 없음 + 매일 자정 +5,000만 냥 자동 충전 (최대 5억 냥) + 올인 시 즉시 +300만 냥","✨ 광고·제휴 배너·미션 유도 0% 클린 화면 — 한 번 구독으로 전부"],"annualBullets":["📚 월 구독 혜택 1년 내내 + 구독 즉시 보너스 1권 + 매달 1권 소장 PDF (연 총 13권)","🔮 사주·타로·운세 정밀 분석 + A4 인쇄/PDF 광고 없이 무제한 + 내 보관함 영구 저장","🤖 AI 정밀 인생 상담 — 구독 즉시 보너스 3세션 + 매달 1세션 = 연 총 15세션 (₩43,500 상당)","🎮 게임 놀이터 — 전 게임 광고 없음 + 매일 자정 +5,000만 냥 (최대 5억 냥) + 올인 즉시 +300만 냥","✨ 광고·제휴 배너·미션 유도 0% 클린 화면 · 언제든 해지"],"monthlyFine":"자동 결제 · 언제든 해지 가능","annualFine":"✨ 광고·제휴 배너·미션 유도 0% 클린 화면 · 언제든 해지","more":"결제 수단·해지는 구독 팝업에서 확인하세요","close":"닫기","open":"구독 혜택 보기"},"en":{"aria":"Subscription benefits at a glance","spotBadge":"👑 Benefits at a glance","spotSub":"Only what you really get — all with one subscription","title":"Go ad-free · everything included","sub":"Remove every ad and enjoy books, webtoons, readings, games and AI consultations — all ad-free and unlimited with one subscription.","badge":"30% OFF","planMonthly":"Monthly","planAnnual":"Annual","monthlyName":"Monthly","monthlyPrice":"$2.99","monthlyPer":"/mo","annualName":"Annual","annualPrice":"$24.99","annualPer":"/yr","annualNote":"Save 30% vs monthly · just $2.08/mo","monthlyNote":"/mo","monthlyCta":"Start monthly","annualCta":"Start annual (save 30%)","monthlyBenefitName":"② Monthly ad-free plan","annualBenefitName":"③ Annual ad-free plan","monthlyBullets":["📚 Books & webtoons — every title, unlimited on the web, ad-free + 1 PDF to keep every month","🔮 Astrology, tarot & readings — in-depth reading + unlimited A4 print/PDF, ad-free + saved forever in My Library","🤖 AI Life Guide — 1 session included every month (worth $2.20 · 7 questions · birth charts, tarot & personal readings for family, partner & friends too)","🎮 Game playground — every game ad-free + +50M Coins automatically at midnight every day (max 500M) + instant +3M at all-in","✨ 0% ads, affiliate banners & mission prompts — a clean screen all round"],"annualBullets":["📚 All monthly benefits all year + 1 bonus book at signup + 1 PDF/EPUB to keep every month (13 a year)","🔮 In-depth astrology, tarot & readings + unlimited A4 print/PDF, ad-free + saved forever in My Library","🤖 AI Life Guide — bonus 3 sessions at signup + 1 every month = 15 sessions a year (worth $33.00)","🎮 Game playground — ad-free + +50M Coins every midnight (max 500M) + instant +3M at all-in","✨ 0% ads, affiliate banners & mission prompts · cancel anytime"],"monthlyFine":"Auto-renews · cancel anytime","annualFine":"✨ 0% ads, affiliate banners & mission prompts · cancel anytime","more":"Payment methods and cancellation are in the subscription popup","close":"Close","open":"See subscription benefits"},"ja":{"aria":"サブスク特典をひと目で","spotBadge":"👑 サブスク特典をひと目で","spotSub":"実際に受け取れる特典だけをそのまま — 一度のサブスクで全部","title":"広告なしで、すべて使い放題","sub":"広告をすべて消して、書籍・ウェブトゥーン・占い・ゲーム・AI鑑定まで — 一度のサブスクですべて広告なし・無制限に。","badge":"30% OFF","planMonthly":"月額","planAnnual":"年額","monthlyName":"月額プラン","monthlyPrice":"¥390","monthlyPer":"/月","annualName":"年額プラン","annualPrice":"¥3,290","annualPer":"/年","annualNote":"月額より30%お得 · 月あたり約¥274","monthlyNote":"/月","monthlyCta":"月額ではじめる","annualCta":"年額ではじめる（30%オフ）","monthlyBenefitName":"② 月額 広告なしプラン","annualBenefitName":"③ 年額 広告なしプラン","monthlyBullets":["📚 書籍・ウェブトゥーン — 全作品を広告なしでウェブ無制限 + 毎月1冊 保存PDF","🔮 占い — 精密鑑定 + A4印刷/PDFが広告なしで無制限 + マイ保管庫に永久保存","🤖 AI 精密 人生相談 — 毎月1セッション付き（¥360相当・全7回・ご家族・ご友人の四柱推命・運勢鑑定にも）","🎮 ゲームパーク — 全ゲーム広告なし + 毎日0時に +5,000万両 自動チャージ（上限5億両）+ オールイン即 +300万両","✨ 広告・提携バナー・ミッション誘導 0%のクリーン画面"],"annualBullets":["📚 月額の特典を1年間 + 購読ですぐボーナス1冊 + 毎月1冊 保存PDF・EPUB（年13冊）","🔮 占いの精密鑑定 + A4印刷/PDFが広告なしで無制限 + マイ保管庫に永久保存","🤖 AI 精密 人生相談 — 購読ですぐボーナス3セッション + 毎月1セッション = 年15セッション（¥5,400相当）","🎮 ゲームパーク — 全ゲーム広告なし + 毎日0時に +5,000万両（上限5億両）+ オールイン即 +300万両","✨ 広告・提携バナー・ミッション誘導 0% · いつでも解約可能"],"monthlyFine":"自動更新 · いつでも解約可能","annualFine":"✨ 広告・提携バナー・ミッション誘導 0% · いつでも解約可能","more":"お支払い方法・解約はサブスクのポップアップで確認できます","close":"閉じる","open":"サブスク特典を見る"},"zh":{"aria":"訂閱權益一目了然","spotBadge":"👑 訂閱權益一目了然","spotSub":"只列實際享有的權益 — 一次訂閱全部擁有","title":"無廣告，全部無限看","sub":"移除所有廣告，電子書、條漫、命理占卜、遊戲到 AI 精密人生諮詢 — 一次訂閱全部無廣告無限使用。","badge":"30% 折扣","planMonthly":"月繳","planAnnual":"年繳","monthlyName":"月繳方案","monthlyPrice":"NT$89","monthlyPer":"/月","annualName":"年繳方案","annualPrice":"NT$749","annualPer":"/年","annualNote":"比月繳省 30% · 換算每月 NT$62","monthlyNote":"/月","monthlyCta":"以月繳開始","annualCta":"以年繳開始（省 30%）","monthlyBenefitName":"② 月繳 無廣告方案","annualBenefitName":"③ 年繳 無廣告方案","monthlyBullets":["📚 電子書・條漫 — 全部作品免廣告網頁無限看 + 每月 1 本可收藏 PDF","🔮 命理占卜 — 精準分析 + A4 列印/PDF 免廣告無限次 + 永久保存於「我的收藏庫」","🤖 AI 精密人生諮詢 — 每月含 1 次（價值 NT$80・共 7 次・家人朋友的八字命盤與運勢也能一起看）","🎮 遊戲樂園 — 全遊戲免廣告 + 每日午夜自動 +5,000萬金幣（上限 5億金幣）+ 全押立即 +300萬金幣","✨ 廣告・聯盟橫幅・任務誘導 0% 乾淨畫面"],"annualBullets":["📚 月繳權益一整年 + 訂閱即送 1 本 + 每月 1 本 PDF・EPUB 收藏（全年 13 本）","🔮 命理精準分析 + A4 列印/PDF 免廣告無限次 + 永久保存於「我的收藏庫」","🤖 AI 精密人生諮詢 — 訂閱即送 3 次 + 每月 1 次 = 全年 15 次（價值 NT$1,200）","🎮 遊戲樂園 — 全遊戲免廣告 + 每日午夜 +5,000萬金幣（上限 5億金幣）+ 全押立即 +300萬金幣","✨ 廣告・聯盟橫幅・任務誘導 0% · 隨時可取消"],"monthlyFine":"自動扣款 · 隨時可取消","annualFine":"✨ 廣告・聯盟橫幅・任務誘導 0% · 隨時可取消","more":"付款方式與取消請在訂閱視窗中確認","close":"關閉","open":"查看訂閱權益"},"de":{"aria":"Abo-Vorteile auf einen Blick","spotBadge":"👑 Abo-Vorteile auf einen Blick","spotSub":"Nur was Sie wirklich erhalten – alles mit einem Abo","title":"Werbefrei – alles inklusive","sub":"Alle Werbung entfernen und E-Books, Webtoons, Horoskope, Spiele und KI-Beratungen nutzen — mit einem Abo alles werbefrei und unbegrenzt.","badge":"30 % sparen","planMonthly":"Monatlich","planAnnual":"Jährlich","monthlyName":"Monatlich","monthlyPrice":"2,99 €","monthlyPer":"/Monat","annualName":"Jährlich","annualPrice":"24,99 €","annualPer":"/Jahr","annualNote":"30 % sparen · nur 2,08 €/Monat","monthlyNote":"/Monat","monthlyCta":"Monatlich starten","annualCta":"Jährlich starten (30 % sparen)","monthlyBenefitName":"② Monatlich werbefrei","annualBenefitName":"③ Jährlich werbefrei","monthlyBullets":["📚 E-Books & Webtoons — alle Titel unbegrenzt im Web, werbefrei + jeden Monat 1 PDF zum Behalten","🔮 Horoskope, Geburtscharts & Kartenlegen — ausführliche Deutung + A4-Druck/PDF unbegrenzt, werbefrei + dauerhaft in „Meine Sammlung“ gespeichert","🤖 KI-Lebensberatung — jeden Monat 1 Sitzung inklusive (2,10 € wert · 7 Fragen · auch Horoskope, Geburtscharts & Kartenlegen für Familie & Freunde)","🎮 Spielplatz — alle Spiele werbefrei + jeden Tag um Mitternacht automatisch +50 Mio. Münzen (max. 500 Mio.) + beim All-in sofort +3 Mio.","✨ 0 % Werbung, Partnerbanner & Missions-Aufforderungen — klare Bildschirme"],"annualBullets":["📚 Alle Monatsvorteile ein Jahr + 1 Bonus-Buch beim Abschluss + jeden Monat 1 PDF/EPUB (13 im Jahr)","🔮 Ausführliche Horoskop- und Tarotdeutung + A4-Druck/PDF unbegrenzt, werbefrei + dauerhaft in „Meine Sammlung“","🤖 KI-Lebensberatung — 3 Bonus-Sitzungen beim Abschluss + 1 pro Monat = 15 Sitzungen im Jahr (31,50 € wert)","🎮 Spielplatz — alle Spiele werbefrei + jeden Tag um Mitternacht +50 Mio. Münzen (max. 500 Mio.) + beim All-in sofort +3 Mio.","✨ 0 % Werbung, Partnerbanner & Missions-Aufforderungen · jederzeit kündbar"],"monthlyFine":"Automatische Verlängerung · jederzeit kündbar","annualFine":"✨ 0 % Werbung, Partnerbanner & Missions-Aufforderungen · jederzeit kündbar","more":"Zahlungsmethoden und Kündigung finden Sie im Abo-Popup","close":"Schließen","open":"Abo-Vorteile ansehen"},"fr":{"aria":"Avantages de l’abonnement en un coup d’œil","spotBadge":"👑 Avantages de l’abonnement en un coup d’œil","spotSub":"Uniquement ce que vous recevez vraiment — tout avec un seul abonnement","title":"Sans publicité, tout est inclus","sub":"Supprimez toute la publicité et profitez des ebooks, webtoons, thèmes, jeux et consultations IA — tout sans pub et sans limite avec un seul abonnement.","badge":"30 % de réduction","planMonthly":"Mensuel","planAnnual":"Annuel","monthlyName":"Mensuel","monthlyPrice":"2,99 €","monthlyPer":"/mois","annualName":"Annuel","annualPrice":"24,99 €","annualPer":"/an","annualNote":"Économisez 30 % · soit 2,08 €/mois","monthlyNote":"/mois","monthlyCta":"Commencer au mensuel","annualCta":"Commencer à l’annuel (30 % d’économie)","monthlyBenefitName":"② Formule mensuelle sans pub","annualBenefitName":"③ Formule annuelle sans pub","monthlyBullets":["📚 Ebooks & webtoons — tous les titres illimités sur le web, sans pub + 1 PDF à garder chaque mois","🔮 Thèmes astraux, tarot & réflexion — lecture approfondie + impression A4/PDF illimitée, sans pub + conservée à vie dans « Ma bibliothèque »","🤖 Conseil IA Vie & Avenir — 1 session incluse chaque mois (valeur 2,10 € · 7 questions · thèmes astraux, tarot & réflexion pour famille, partenaire et amis aussi)","🎮 Aire de jeux — tous les jeux sans pub + +50 M Pièces automatiques chaque minuit (max 500 M) + +3 M immédiats au tapis","✨ 0 % de pub, bandeaux partenaires et missions — écrans épurés"],"annualBullets":["📚 Tous les avantages mensuels pendant un an + 1 livre bonus à l'abonnement + 1 PDF/EPUB chaque mois (13 par an)","🔮 Thèmes astraux et tarot approfondis + impression A4/PDF illimitée, sans pub + conservés à vie dans « Ma bibliothèque »","🤖 Conseil IA Vie & Avenir — 3 sessions bonus à l'abonnement + 1 par mois = 15 sessions par an (valeur 31,50 €)","🎮 Aire de jeux — tous les jeux sans pub + chaque minuit +50 M Pièces (max 500 M) + +3 M immédiats au tapis","✨ 0 % de pub, bandeaux partenaires et missions · résiliable à tout moment"],"monthlyFine":"Renouvellement automatique · résiliable à tout moment","annualFine":"✨ 0 % de pub, bandeaux partenaires et missions · résiliable à tout moment","more":"Moyens de paiement et résiliation : voir la fenêtre d’abonnement","close":"Fermer","open":"Voir les avantages de l’abonnement"},"es":{"aria":"Ventajas de la suscripción de un vistazo","spotBadge":"👑 Ventajas de la suscripción de un vistazo","spotSub":"Solo lo que realmente recibes — todo con una suscripción","title":"Sin anuncios, todo incluido","sub":"Elimina todos los anuncios y disfruta de libros, webtoons, lecturas, juegos y consultas con IA — todo sin anuncios y sin límite con una sola suscripción.","badge":"30 % de descuento","planMonthly":"Mensual","planAnnual":"Anual","monthlyName":"Mensual","monthlyPrice":"2,99 €","monthlyPer":"/mes","annualName":"Anual","annualPrice":"24,99 €","annualPer":"/año","annualNote":"Ahorre un 30 % · solo 2,08 €/mes","monthlyNote":"/mes","monthlyCta":"Empezar mensual","annualCta":"Empezar anual (ahorre 30 %)","monthlyBenefitName":"② Plan mensual sin anuncios","annualBenefitName":"③ Plan anual sin anuncios","monthlyBullets":["📚 Libros y webtoons — todos los títulos ilimitados en web, sin anuncios + 1 PDF para conservar cada mes","🔮 Cartas natales, tarot y lecturas — lectura profunda + impresión A4/PDF ilimitada, sin anuncios + guardada para siempre en «Mi biblioteca»","🤖 Guía IA de Vida — 1 sesión incluida cada mes (valor 2,10 € · 7 preguntas · también cartas natales, tarot y lecturas para familia, pareja y amigos)","🎮 Zona de juegos — todos los juegos sin anuncios + +50 M Monedas automáticas cada medianoche (máx. 500 M) + +3 M al instante en el all-in","✨ 0 % de anuncios, banners de afiliados y misiones — pantallas limpias"],"annualBullets":["📚 Todos los beneficios mensuales durante un año + 1 libro de regalo al suscribirte + 1 PDF/EPUB cada mes (13 al año)","🔮 Lecturas y tarot en profundidad + impresión A4/PDF ilimitada, sin anuncios + guardadas para siempre en «Mi biblioteca»","🤖 Guía IA de Vida — 3 sesiones de regalo al suscribirte + 1 al mes = 15 sesiones al año (valor 31,50 €)","🎮 Zona de juegos — todos los juegos sin anuncios + cada medianoche +50 M Monedas (máx. 500 M) + +3 M al instante en el all-in","✨ 0 % de anuncios, banners de afiliados y misiones · cancela cuando quieras"],"monthlyFine":"Renovación automática · cancela cuando quieras","annualFine":"✨ 0 % de anuncios, banners de afiliados y misiones · cancela cuando quieras","more":"Los métodos de pago y la cancelación están en la ventana de suscripción","close":"Cerrar","open":"Ver ventajas de la suscripción"}}};
  var LANGS = ['ko', 'en', 'ja', 'zh', 'de', 'fr', 'es'];

  function normLang(v) {
    v = String(v || '').toLowerCase();
    if (v.indexOf('zh') === 0) return 'zh';
    v = v.slice(0, 2);
    return LANGS.indexOf(v) >= 0 ? v : '';
  }
  function detectLang() {
    try {
      var m = String(location.pathname || '').match(/\/(ko|en|ja|zh|de|fr|es)(?:\/|\.|$)/i);
      if (m) return m[1].toLowerCase();
      var h = normLang(document.documentElement.getAttribute('lang') || document.documentElement.getAttribute('data-lang'));
      if (h) return h;
    } catch (e) {}
    return 'ko';
  }
  var LANG = detectLang();
  function D() { return (SPOT && SPOT.byLang && SPOT.byLang[LANG]) || (SPOT && SPOT.byLang && SPOT.byLang.ko); }

  function isPaid() {
    try {
      if (g.KPV15 && typeof g.KPV15.isPaid === 'function') return g.KPV15.isPaid();
    } catch (e0) {}
    try {
      if (g.KorenartMember && typeof g.KorenartMember.isAdFree === 'function') { try { if (g.KorenartMember.isAdFree()) return true; } catch (e1) {} }
      var m = null;
      try { m = JSON.parse(localStorage.getItem('korenart_member_v1') || 'null'); } catch (e2) {}
      if (m) {
        if (m.ad_free === true) return true;
        if (m.ad_free !== false && m.ad_free_until) { var t = Date.parse(m.ad_free_until); if (isFinite(t) && t > Date.now()) return true; }
      }
      try { if (localStorage.getItem('korenart_adfree_v1') === '1' || localStorage.getItem('knplay_adfree_v1') === '1') return true; } catch (e3) {}
    } catch (e) {}
    return false;
  }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  /* ---------- 구독 팝업 열기 (기존 sub-modal 우선) ---------- */
  function openSub() {
    try {
      if (g.KORENART_SUB_MODAL && typeof g.KORENART_SUB_MODAL.open === 'function') { g.KORENART_SUB_MODAL.open(); return; }
    } catch (e) {}
    try {
      var mz = g.MONETIZE && g.MONETIZE.adFree && g.MONETIZE.adFree[LANG];
      if (mz && mz.url) { g.location.href = mz.url; return; }
    } catch (e2) {}
    try { g.location.href = '/store/member/'; } catch (e3) {}
  }

  /* ---------- 카드 1장 ---------- */
  function build(opts) {
    opts = opts || {};
    var d = D();
    if (!d) return null;
    var plan = opts.plan === 'annual' ? 'annual' : 'monthly';

    var card = document.createElement('section');
    card.className = 'kp-spot';
    card.setAttribute('data-kp-spot', opts.id || 'card');
    card.setAttribute('role', 'region');
    card.setAttribute('aria-label', d.aria);

    var top = el('div', 'kp-spot__top');
    top.appendChild(el('span', 'kp-spot__badge', d.spotBadge));
    if (d.badge) top.appendChild(el('span', 'kp-spot__disc', d.badge));
    card.appendChild(top);

    var ttl = el('div', 'kp-spot__title', d.title); ttl.setAttribute('role', 'heading'); ttl.setAttribute('aria-level', '3');
    card.appendChild(ttl);
    card.appendChild(el('p', 'kp-spot__sub', d.spotSub));

    var plans = el('div', 'kp-spot__plans');
    plans.setAttribute('role', 'tablist');
    function planBtn(key, name, price, per, withBadge) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'kp-spot__plan' + (key === plan ? ' is-on' : '');
      b.setAttribute('data-kp-plan', key);
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', key === plan ? 'true' : 'false');
      var nm = el('span', 'kp-spot__pname', name + ' ');
      if (withBadge && d.badge) nm.appendChild(el('em', null, d.badge));
      b.appendChild(nm);
      var pr = el('b', 'kp-spot__price', price);
      pr.appendChild(el('small', null, per));
      b.appendChild(pr);
      return b;
    }
    plans.appendChild(planBtn('monthly', d.planMonthly, d.monthlyPrice, d.monthlyPer, false));
    plans.appendChild(planBtn('annual', d.planAnnual, d.annualPrice, d.annualPer, true));
    card.appendChild(plans);

    var note = el('p', 'kp-spot__note', d.annualNote || '');
    card.appendChild(note);

    var list = el('ul', 'kp-spot__list');
    card.appendChild(list);

    var cta = el('button', 'kp-spot__cta');
    cta.type = 'button';
    cta.setAttribute('data-kp-spot-cta', '1');
    card.appendChild(cta);

    var fine = el('p', 'kp-spot__fine');
    card.appendChild(fine);

    function paint(key) {
      plan = key;
      var btns = card.querySelectorAll('.kp-spot__plan');
      for (var i = 0; i < btns.length; i++) {
        var on = btns[i].getAttribute('data-kp-plan') === key;
        btns[i].classList.toggle('is-on', on);
        btns[i].setAttribute('aria-selected', on ? 'true' : 'false');
      }
      var bullets = key === 'annual' ? d.annualBullets : d.monthlyBullets;
      while (list.firstChild) list.removeChild(list.firstChild);
      for (var j = 0; j < (bullets || []).length; j++) {
        if (!bullets[j]) continue;
        list.appendChild(el('li', null, bullets[j]));
      }
      cta.textContent = key === 'annual' ? d.annualCta : d.monthlyCta;
      fine.textContent = (key === 'annual' ? d.annualFine : d.monthlyFine) || '';
      note.textContent = key === 'annual' ? (d.annualNote || '') : '';
    }
    paint(plan);

    card.addEventListener('click', function (ev) {
      var t = ev.target;
      var pb = t && t.closest ? t.closest('[data-kp-plan]') : null;
      if (pb) { paint(pb.getAttribute('data-kp-plan')); return; }
      if (t && t.closest && t.closest('[data-kp-spot-cta]')) { ev.preventDefault(); openSub(); }
    });

    return card;
  }

  /* ---------- 오버레이 (반려친구 패널 미니 버튼) ---------- */
  var ovEl = null;
  function openOverlay() {
    try {
      if (isPaid()) return;
      if (ovEl && ovEl.parentNode) ovEl.parentNode.removeChild(ovEl);
      var d = D();
      ovEl = el('div', 'kp-spot-ov');
      ovEl.setAttribute('role', 'dialog');
      ovEl.setAttribute('aria-modal', 'true');
      ovEl.setAttribute('aria-label', d.aria || 'subscription');
      var box = el('div', 'kp-spot-ov__box');
      var card = build({ id: 'overlay' });
      if (!card) return;
      box.appendChild(card);
      var x = el('button', 'kp-spot-ov__x', d.close || 'Close');
      x.type = 'button';
      box.appendChild(x);
      ovEl.appendChild(box);
      ovEl.addEventListener('click', function (ev) { if (ev.target === ovEl || ev.target === x) closeOverlay(); });
      document.body.appendChild(ovEl);
      try { x.focus({ preventScroll: true }); } catch (e) {}
      document.addEventListener('keydown', escClose);
    } catch (e) {}
  }
  function escClose(ev) { if (ev.key === 'Escape' || ev.key === 'Esc') closeOverlay(); }
  function closeOverlay() {
    try { if (ovEl && ovEl.parentNode) ovEl.parentNode.removeChild(ovEl); } catch (e) {}
    try { document.removeEventListener('keydown', escClose); } catch (e2) {}
    ovEl = null;
  }

  /* ---------- 자동 장착 ---------- */
  function wrapHost(node) {
    var w = el('div', 'kp-spot-wrap');
    w.appendChild(node);
    return w;
  }
  function mountOne(container, id, plan) {
    if (!container || container.querySelector('[data-kp-spot="' + id + '"]')) return;
    var card = build({ id: id, plan: plan || 'monthly' });
    if (!card) return;
    container.appendChild(card);
  }
  function autoMount() {
    if (isPaid()) return;
    var path = String(location.pathname || '');
    try {
      if (/^\/store\/(ko|en|ja|zh|de|fr|es)\/(?:index\.html)?$/.test(path)) {
        if (document.querySelector('[data-kp-spot="store"]')) return;
        var g1 = document.querySelector('#passes .bundlegrid') || document.querySelector('#passes');
        if (g1 && g1.parentNode) { var w = wrapHost(build({ id: 'store' })); g1.parentNode.insertBefore(w, g1.nextSibling); }
        return;
      }
      if (/^\/play\/(ko|en|ja|zh|de|fr|es)\/(?:index\.html)?$/.test(path)) {
        if (document.querySelector('[data-kp-spot="play"]')) return;
        var af = document.querySelector('section.adfree') || document.querySelector('.adfree');
        if (af && af.parentNode) { var w2 = wrapHost(build({ id: 'play' })); af.parentNode.insertBefore(w2, af.nextSibling); }
        return;
      }
      if (/^\/play\/(fortune|tarot)\//.test(path)) {
        if (document.querySelector('[data-kp-spot="fortune"]')) return;
        var ab = document.getElementById('ad-bottom');
        if (ab && ab.parentNode) { var w3 = wrapHost(build({ id: 'fortune' })); ab.parentNode.insertBefore(w3, ab.nextSibling); }
        return;
      }
      if (/^\/pet\//.test(path)) {
        if (document.querySelector('[data-kp-spot="pet"]')) return;
        var mc = document.getElementById('missionCard');
        if (mc && mc.parentNode) { var w4 = el('div', 'kpa-adwrap kp-spot-wrap'); var c4 = build({ id: 'pet' }); if (c4) { w4.appendChild(c4); mc.parentNode.insertBefore(w4, mc.nextSibling); } }
      }
    } catch (e) {}
  }

  /* ---------- 리더 잠금 팝업(#mz-gate) 안 카드 ---------- */
  function gateWatch() {
    function inject() {
      try {
        if (isPaid()) return;
        var gate = document.getElementById('mz-gate');
        if (!gate) return;
        if (gate.querySelector('[data-kp-spot="gate"]')) return;
        if (!(gate.classList.contains('on') || gate.style.display === 'flex')) return;
        var head = gate.querySelector('.mz-gate__head');
        var panel = gate.querySelector('.mz-gate__panel');
        if (!panel) return;
        var card = build({ id: 'gate' });
        if (!card) return;
        if (head && head.parentNode) head.parentNode.insertBefore(card, head.nextSibling); else panel.insertBefore(card, panel.firstChild);
      } catch (e) {}
    }
    try {
      if (g.MutationObserver) {
        new MutationObserver(inject).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style'] });
      }
      setInterval(inject, 1200);
    } catch (e) {}
  }

  /* ---------- 반려친구 플로팅 패널 안 미니 버튼 ---------- */
  function panelWatch() {
    function inject() {
      try {
        if (isPaid()) return;
        var panel = document.querySelector('.kphf-panel');
        if (!panel || panel.querySelector('.kp-spot-mini')) return;
        var d = D();
        var b = el('button', 'kp-spot-mini', d.spotBadge || d.open || '👑');
        b.type = 'button';
        b.setAttribute('data-kp-spot-mini', '1');
        b.addEventListener('click', function (ev) { ev.preventDefault(); ev.stopPropagation(); openOverlay(); });
        panel.appendChild(b);
      } catch (e) {}
    }
    try {
      if (g.MutationObserver) new MutationObserver(inject).observe(document.body, { childList: true, subtree: true });
      setInterval(inject, 1500);
    } catch (e) {}
  }

  g.KPV15Spotlight = {
    version: VERSION,
    lang: LANG,
    data: D,
    build: build,
    open: openOverlay,
    close: closeOverlay,
    autoMount: autoMount,
    openSub: openSub
  };

  function boot() {
    try { autoMount(); } catch (e0) {}
    try { gateWatch(); } catch (e1) {}
    try { panelWatch(); } catch (e2) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  try { g.addEventListener('load', function () { setTimeout(autoMount, 300); }); } catch (eL) {}
})(window);
