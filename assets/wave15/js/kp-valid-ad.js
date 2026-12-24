/* ============================================================
   Wave 15 — 유효타 광고·제휴 슬롯 엔진 (kp-valid-ad.js) · 2026-12-24
   ------------------------------------------------------------
   1) 스토어 목록: #top3 아래 1곳 + #catShowcase 분류 2블록마다 + (탭 선택 시) #catalogGrid 8번째 카드 뒤 1곳
   2) 미채움 AdSense 폴백: shop/community(.mz-adslot) · fortune/tarot(.ad-slot) · play(.ad-slot)
      → AdSense 가 unfilled/빈칸이면 같은 자리에 "현지 승인 제휴 카드"로 대체 (빈칸 0%)
   3) 설치 보상 24h 체험: AdSense 배너만 숨기고 제휴 카드는 유지 (체험 ≠ 유료 구독)
   4) 유료 구독자(ad_free===true 또는 ad_free_until>now): 0% — 아무것도 그리지 않음 (html.mz-adfree CSS 도 숨김)
   · 승인 제휴만: ko=쿠팡(AF2713959)+링크프라이스, en/ja/zh=Amazon(tag)+Klook+CJ, de/fr/es=CJ 3종
   · 7개국 단일 현지어. 랜덤 0%.
   · 전부 try/catch — 실패해도 페이지 동작에 영향 0.
   ============================================================ */
(function (g) {
  'use strict';
  if (g.KPV15 && g.KPV15.version) return;

  var VERSION = '2026-12-24-w15';
  var LANGS = ['ko', 'en', 'ja', 'zh', 'de', 'fr', 'es'];
  var AFF = {"version":"2026-12-24-w15","langs":["ko","en","ja","zh","de","fr","es"],"ko":{"tag":"제휴 추천","cta":"자세히 보기 →","ctx":{"store":[{"t":"예스이십사","d":"도서·문화 쇼핑몰","cta":"예스24에서 보기","url":"http://app.ac/xjpvPUa03","prog":"linkprice"},{"t":"인터넷교보문고","d":"도서·문화 쇼핑몰","cta":"교보문고에서 보기","url":"http://app.ac/IqDHCF273","prog":"linkprice"},{"t":"12자리 계산기","d":"쿠팡 — 12자리 계산기","cta":"쿠팡에서 찾기","url":"https://www.coupang.com/np/search?q=12%EC%9E%90%EB%A6%AC%20%EA%B3%84%EC%82%B0%EA%B8%B0&lptag=AF2713959","prog":"coupang"}],"play":[{"t":"쿠팡 보드게임·퍼즐","d":"쿠팡 — 보드게임","cta":"쿠팡에서 찾기","url":"https://www.coupang.com/np/search?q=%EB%B3%B4%EB%93%9C%EA%B2%8C%EC%9E%84&lptag=AF2713959","prog":"coupang"},{"t":"인터넷교보문고","d":"퍼즐·수험서·도서 쇼핑몰","cta":"교보문고에서 보기","url":"http://app.ac/IqDHCF273","prog":"linkprice"},{"t":"예스이십사","d":"도서·문화 쇼핑몰","cta":"예스24에서 보기","url":"http://app.ac/xjpvPUa03","prog":"linkprice"}],"life":[{"t":"아로마 디퓨저","d":"쿠팡 — 아로마 디퓨저","cta":"쿠팡에서 찾기","url":"https://www.coupang.com/np/search?q=%EC%95%84%EB%A1%9C%EB%A7%88%20%EB%94%94%ED%93%A8%EC%A0%80&lptag=AF2713959","prog":"coupang"},{"t":"만년필 노트","d":"쿠팡 — 만년필 노트","cta":"쿠팡에서 찾기","url":"https://www.coupang.com/np/search?q=%EB%A7%8C%EB%85%84%ED%95%84%20%EB%85%B8%ED%8A%B8&lptag=AF2713959","prog":"coupang"},{"t":"클룩","d":"항공·액티비티·호텔 예약","cta":"클룩에서 보기","url":"http://app.ac/YEwNIJS33","prog":"linkprice"}],"storeDisc":"쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다. 이 페이지에는 제휴마케팅 광고가 포함되어 있으며, 구매 시 일정 수수료를 제공받습니다.","playDisc":"쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다. 이 페이지에는 제휴마케팅 광고가 포함되어 있으며, 구매 시 일정 수수료를 제공받습니다.","lifeDisc":"쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다. 이 페이지에는 제휴마케팅 광고가 포함되어 있으며, 구매 시 일정 수수료를 제공받습니다."},"storeDisc":"쿠팡 파트너스·제휴 마케팅 활동의 일환으로, 구매 시 일정액의 수수료를 제공받습니다.","playDisc":"쿠팡 파트너스·제휴 마케팅 활동의 일환으로, 구매 시 일정액의 수수료를 제공받습니다.","lifeDisc":"쿠팡 파트너스·제휴 마케팅 활동의 일환으로, 구매 시 일정액의 수수료를 제공받습니다."},"en":{"tag":"PARTNER PICK","cta":"View details →","ctx":{"store":[{"t":"12-digit calculator","d":"Amazon — 12-digit calculator","cta":"Browse on Amazon","url":"https://www.amazon.com/s?k=12%20digit%20calculator&tag=solobiztools-20","prog":"amazon"},{"t":"Wireless mouse","d":"Amazon — Wireless mouse","cta":"Browse on Amazon","url":"https://www.amazon.com/s?k=wireless%20mouse&tag=solobiztools-20","prog":"amazon"},{"t":"Klook","d":"Tours, activities and hotels","cta":"View on Klook","url":"http://app.ac/jAVzMb553","prog":"linkprice"}],"play":[{"t":"12-digit calculator","d":"Amazon — 12-digit calculator","cta":"Browse on Amazon","url":"https://www.amazon.com/s?k=12%20digit%20calculator&tag=solobiztools-20","prog":"amazon"},{"t":"Wireless mouse","d":"Amazon — Wireless mouse","cta":"Browse on Amazon","url":"https://www.amazon.com/s?k=wireless%20mouse&tag=solobiztools-20","prog":"amazon"},{"t":"Klook","d":"Tours, activities and hotels","cta":"View on Klook","url":"http://app.ac/jAVzMb553","prog":"linkprice"}],"life":[{"t":"12-digit calculator","d":"Amazon — 12-digit calculator","cta":"Browse on Amazon","url":"https://www.amazon.com/s?k=12%20digit%20calculator&tag=solobiztools-20","prog":"amazon"},{"t":"NordVPN","d":"Fast, private browsing · 30-day money-back guarantee","cta":"View details →","url":"https://www.kqzyfj.com/click-101966186-13756265","prog":"cj"},{"t":"CorelDRAW Graphics Suite 2026","d":"Pro graphic design for Windows, Mac & Web","cta":"View details →","url":"https://www.tkqlhce.com/click-101966186-17254962","prog":"cj"}],"storeDisc":"As an Amazon Associate we earn from qualifying purchases. This page contains affiliate marketing; we earn a commission from qualifying purchases.","playDisc":"As an Amazon Associate we earn from qualifying purchases. This page contains affiliate marketing; we earn a commission from qualifying purchases.","lifeDisc":"As an Amazon Associate we earn from qualifying purchases. This page contains affiliate marketing; we earn a commission from qualifying purchases."},"storeDisc":"As an Amazon Associate and affiliate partner, we earn from qualifying purchases.","playDisc":"As an Amazon Associate and affiliate partner, we earn from qualifying purchases.","lifeDisc":"As an Amazon Associate and affiliate partner, we earn from qualifying purchases."},"ja":{"tag":"提携おすすめ","cta":"詳しく見る →","ctx":{"store":[{"t":"電卓 12桁","d":"Amazon — 電卓 12桁","cta":"Amazonで探す","url":"https://www.amazon.co.jp/s?language=ja_JP&k=%E9%9B%BB%E5%8D%93%2012%E6%A1%81&tag=korenart-22","prog":"amazon"},{"t":"ワイヤレスマウス","d":"Amazon — ワイヤレスマウス","cta":"Amazonで探す","url":"https://www.amazon.co.jp/s?language=ja_JP&k=%E3%83%AF%E3%82%A4%E3%83%A4%E3%83%AC%E3%82%B9%20%E3%83%9E%E3%82%A6%E3%82%B9&tag=korenart-22","prog":"amazon"},{"t":"Klook","d":"アクティビティ・ホテル・ツアー予約","cta":"Klookで見る","url":"http://app.ac/hEwNPjS23","prog":"linkprice"}],"play":[{"t":"電卓 12桁","d":"Amazon — 電卓 12桁","cta":"Amazonで探す","url":"https://www.amazon.co.jp/s?language=ja_JP&k=%E9%9B%BB%E5%8D%93%2012%E6%A1%81&tag=korenart-22","prog":"amazon"},{"t":"ワイヤレスマウス","d":"Amazon — ワイヤレスマウス","cta":"Amazonで探す","url":"https://www.amazon.co.jp/s?language=ja_JP&k=%E3%83%AF%E3%82%A4%E3%83%A4%E3%83%AC%E3%82%B9%20%E3%83%9E%E3%82%A6%E3%82%B9&tag=korenart-22","prog":"amazon"},{"t":"Klook","d":"アクティビティ・ホテル・ツアー予約","cta":"Klookで見る","url":"http://app.ac/hEwNPjS23","prog":"linkprice"}],"life":[{"t":"電卓 12桁","d":"Amazon — 電卓 12桁","cta":"Amazonで探す","url":"https://www.amazon.co.jp/s?language=ja_JP&k=%E9%9B%BB%E5%8D%93%2012%E6%A1%81&tag=korenart-22","prog":"amazon"},{"t":"NordVPN","d":"高速・安全なVPN · 30日間返金保証","cta":"詳しく見る →","url":"https://go.nordvpn.net/aff_c?aff_id=2495&offer_id=312&url_id=2633","prog":"cj"},{"t":"CorelDRAW Graphics Suite 2026","d":"Windows・Mac・Web対応のグラフィックデザインソフト","cta":"詳しく見る →","url":"https://www.tkqlhce.com/click-101966186-17254962","prog":"cj"}],"storeDisc":"※ Amazonのアソシエイトとして、KORENART PRESSは適格販売により収入を得ています。 このページはアフィリエイト広告を含み、適格な購入によりコミッションを受け取ります。","playDisc":"※ Amazonのアソシエイトとして、KORENART PRESSは適格販売により収入を得ています。 このページはアフィリエイト広告を含み、適格な購入によりコミッションを受け取ります。","lifeDisc":"※ Amazonのアソシエイトとして、KORENART PRESSは適格販売により収入を得ています。 このページはアフィリエイト広告を含み、適格な購入によりコミッションを受け取ります。"},"storeDisc":"Amazonのアソシエイトおよびアフィリエイトプログラムの一員として、適格販売により収入を得ています。","playDisc":"Amazonのアソシエイトおよびアフィリエイトプログラムの一員として、適格販売により収入を得ています。","lifeDisc":"Amazonのアソシエイトおよびアフィリエイトプログラムの一員として、適格販売により収入を得ています。"},"zh":{"tag":"聯盟推薦","cta":"查看詳情 →","ctx":{"store":[{"t":"12位計算器","d":"Amazon — 12位計算器","cta":"在 Amazon 查看","url":"https://www.amazon.com/s?k=12%20digit%20calculator&tag=solobiztools-20","prog":"amazon"},{"t":"無線滑鼠","d":"Amazon — 無線滑鼠","cta":"在 Amazon 查看","url":"https://www.amazon.com/s?k=wireless%20mouse&tag=solobiztools-20","prog":"amazon"},{"t":"Klook","d":"當地行程·體驗·飯店預訂","cta":"在 Klook 查看","url":"http://app.ac/LEwNPbS73","prog":"linkprice"}],"play":[{"t":"12位計算器","d":"Amazon — 12位計算器","cta":"在 Amazon 查看","url":"https://www.amazon.com/s?k=12%20digit%20calculator&tag=solobiztools-20","prog":"amazon"},{"t":"無線滑鼠","d":"Amazon — 無線滑鼠","cta":"在 Amazon 查看","url":"https://www.amazon.com/s?k=wireless%20mouse&tag=solobiztools-20","prog":"amazon"},{"t":"Klook","d":"當地行程·體驗·飯店預訂","cta":"在 Klook 查看","url":"http://app.ac/LEwNPbS73","prog":"linkprice"}],"life":[{"t":"12位計算器","d":"Amazon — 12位計算器","cta":"在 Amazon 查看","url":"https://www.amazon.com/s?k=12%20digit%20calculator&tag=solobiztools-20","prog":"amazon"},{"t":"NordVPN","d":"高速安全的 VPN · 30 天退款保證","cta":"查看詳情 →","url":"https://go.nordvpn.net/aff_c?aff_id=2495&offer_id=312&url_id=2664","prog":"cj"},{"t":"CorelDRAW Graphics Suite 2026","d":"支援 Windows、Mac 與 Web 的專業繪圖設計軟體","cta":"查看詳情 →","url":"https://www.tkqlhce.com/click-101966186-17254962","prog":"cj"}],"storeDisc":"作為 Amazon Associates 成員，我們會從符合條件的購買中獲得佣金。 本頁面包含聯盟行銷廣告，符合條件的購買將使我們獲得佣金。","playDisc":"作為 Amazon Associates 成員，我們會從符合條件的購買中獲得佣金。 本頁面包含聯盟行銷廣告，符合條件的購買將使我們獲得佣金。","lifeDisc":"作為 Amazon Associates 成員，我們會從符合條件的購買中獲得佣金。 本頁面包含聯盟行銷廣告，符合條件的購買將使我們獲得佣金。"},"storeDisc":"作為 Amazon Associates 及聯盟行銷夥伴，我們會從符合條件的購買中獲得佣金。","playDisc":"作為 Amazon Associates 及聯盟行銷夥伴，我們會從符合條件的購買中獲得佣金。","lifeDisc":"作為 Amazon Associates 及聯盟行銷夥伴，我們會從符合條件的購買中獲得佣金。"},"de":{"tag":"PARTNER-EMPFEHLUNG","cta":"Mehr erfahren →","ctx":{"store":[{"t":"NordVPN","d":"Schnelles, sicheres Surfen · 30 Tage Geld-zurück-Garantie","cta":"Mehr erfahren →","url":"https://www.tkqlhce.com/click-101966186-13481868","prog":"cj"},{"t":"CorelDRAW Graphics Suite 2026","d":"Professionelle Grafiksoftware für Windows, Mac & Web","cta":"Mehr erfahren →","url":"https://www.tkqlhce.com/click-101966186-17254474","prog":"cj"},{"t":"Rocket Languages","d":"Koreanisch, Japanisch, Spanisch & mehr · Online-Sprachkurse","cta":"Mehr erfahren →","url":"https://www.dpbolvw.net/click-101966186-15467038","prog":"cj"}],"play":[{"t":"NordVPN","d":"Schnelles, sicheres Surfen · 30 Tage Geld-zurück-Garantie","cta":"Mehr erfahren →","url":"https://www.tkqlhce.com/click-101966186-13481868","prog":"cj"},{"t":"CorelDRAW Graphics Suite 2026","d":"Professionelle Grafiksoftware für Windows, Mac & Web","cta":"Mehr erfahren →","url":"https://www.tkqlhce.com/click-101966186-17254474","prog":"cj"},{"t":"Rocket Languages","d":"Koreanisch, Japanisch, Spanisch & mehr · Online-Sprachkurse","cta":"Mehr erfahren →","url":"https://www.dpbolvw.net/click-101966186-15467038","prog":"cj"}],"life":[{"t":"NordVPN","d":"Schnelles, sicheres Surfen · 30 Tage Geld-zurück-Garantie","cta":"Mehr erfahren →","url":"https://www.tkqlhce.com/click-101966186-13481868","prog":"cj"},{"t":"CorelDRAW Graphics Suite 2026","d":"Professionelle Grafiksoftware für Windows, Mac & Web","cta":"Mehr erfahren →","url":"https://www.tkqlhce.com/click-101966186-17254474","prog":"cj"},{"t":"Rocket Languages","d":"Koreanisch, Japanisch, Spanisch & mehr · Online-Sprachkurse","cta":"Mehr erfahren →","url":"https://www.dpbolvw.net/click-101966186-15467038","prog":"cj"}],"storeDisc":"Diese Seite enthält Affiliate-Links (Werbung). Bei einem Kauf über diese Links erhalten wir eine Provision.","playDisc":"Diese Seite enthält Affiliate-Links (Werbung). Bei einem Kauf über diese Links erhalten wir eine Provision.","lifeDisc":"Diese Seite enthält Affiliate-Links (Werbung). Bei einem Kauf über diese Links erhalten wir eine Provision."}},"fr":{"tag":"SÉLECTION PARTENAIRE","cta":"En savoir plus →","ctx":{"store":[{"t":"NordVPN","d":"Navigation rapide et sécurisée · garantie 30 jours","cta":"En savoir plus →","url":"https://www.tkqlhce.com/click-101966186-12814529","prog":"cj"},{"t":"CorelDRAW Graphics Suite 2026","d":"Logiciel de design professionnel pour Windows, Mac et Web","cta":"En savoir plus →","url":"https://www.tkqlhce.com/click-101966186-17254962","prog":"cj"},{"t":"Rocket Languages","d":"Coréen, japonais, espagnol et plus · cours de langues en ligne","cta":"En savoir plus →","url":"https://www.dpbolvw.net/click-101966186-15467038","prog":"cj"}],"play":[{"t":"NordVPN","d":"Navigation rapide et sécurisée · garantie 30 jours","cta":"En savoir plus →","url":"https://www.tkqlhce.com/click-101966186-12814529","prog":"cj"},{"t":"CorelDRAW Graphics Suite 2026","d":"Logiciel de design professionnel pour Windows, Mac et Web","cta":"En savoir plus →","url":"https://www.tkqlhce.com/click-101966186-17254962","prog":"cj"},{"t":"Rocket Languages","d":"Coréen, japonais, espagnol et plus · cours de langues en ligne","cta":"En savoir plus →","url":"https://www.dpbolvw.net/click-101966186-15467038","prog":"cj"}],"life":[{"t":"NordVPN","d":"Navigation rapide et sécurisée · garantie 30 jours","cta":"En savoir plus →","url":"https://www.tkqlhce.com/click-101966186-12814529","prog":"cj"},{"t":"CorelDRAW Graphics Suite 2026","d":"Logiciel de design professionnel pour Windows, Mac et Web","cta":"En savoir plus →","url":"https://www.tkqlhce.com/click-101966186-17254962","prog":"cj"},{"t":"Rocket Languages","d":"Coréen, japonais, espagnol et plus · cours de langues en ligne","cta":"En savoir plus →","url":"https://www.dpbolvw.net/click-101966186-15467038","prog":"cj"}],"storeDisc":"Cette page contient des liens d'affiliation (publicité). Nous recevons une commission en cas d'achat via ces liens.","playDisc":"Cette page contient des liens d'affiliation (publicité). Nous recevons une commission en cas d'achat via ces liens.","lifeDisc":"Cette page contient des liens d'affiliation (publicité). Nous recevons une commission en cas d'achat via ces liens."}},"es":{"tag":"SELECCIÓN DE SOCIOS","cta":"Ver más →","ctx":{"store":[{"t":"NordVPN","d":"Navegación rápida y segura · garantía de 30 días","cta":"Ver más →","url":"https://go.nordvpn.net/aff_c?aff_id=2495&offer_id=314&url_id=9349","prog":"cj"},{"t":"CorelDRAW Graphics Suite 2026","d":"Software de diseño profesional para Windows, Mac y Web","cta":"Ver más →","url":"https://www.tkqlhce.com/click-101966186-17254962","prog":"cj"},{"t":"Rocket Languages","d":"Coreano, japonés, español y más · cursos de idiomas en línea","cta":"Ver más →","url":"https://www.dpbolvw.net/click-101966186-15467038","prog":"cj"}],"play":[{"t":"NordVPN","d":"Navegación rápida y segura · garantía de 30 días","cta":"Ver más →","url":"https://go.nordvpn.net/aff_c?aff_id=2495&offer_id=314&url_id=9349","prog":"cj"},{"t":"CorelDRAW Graphics Suite 2026","d":"Software de diseño profesional para Windows, Mac y Web","cta":"Ver más →","url":"https://www.tkqlhce.com/click-101966186-17254962","prog":"cj"},{"t":"Rocket Languages","d":"Coreano, japonés, español y más · cursos de idiomas en línea","cta":"Ver más →","url":"https://www.dpbolvw.net/click-101966186-15467038","prog":"cj"}],"life":[{"t":"NordVPN","d":"Navegación rápida y segura · garantía de 30 días","cta":"Ver más →","url":"https://go.nordvpn.net/aff_c?aff_id=2495&offer_id=314&url_id=9349","prog":"cj"},{"t":"CorelDRAW Graphics Suite 2026","d":"Software de diseño profesional para Windows, Mac y Web","cta":"Ver más →","url":"https://www.tkqlhce.com/click-101966186-17254962","prog":"cj"},{"t":"Rocket Languages","d":"Coreano, japonés, español y más · cursos de idiomas en línea","cta":"Ver más →","url":"https://www.dpbolvw.net/click-101966186-15467038","prog":"cj"}],"storeDisc":"Esta página contiene enlaces de afiliado (publicidad). Recibimos una comisión si compras a través de ellos.","playDisc":"Esta página contiene enlaces de afiliado (publicidad). Recibimos una comisión si compras a través de ellos.","lifeDisc":"Esta página contiene enlaces de afiliado (publicidad). Recibimos una comisión si compras a través de ellos."}}};
  var CLIENT = 'ca-pub-5399070090279363';
  var SLOT = '2322607975';
  var FALLBACK_MS = 2400;   /* AdSense 미채움 판정 대기 */

  var TXT = {
    ko: { ad: '광고' }, en: { ad: 'AD' }, ja: { ad: '広告' }, zh: { ad: '廣告' },
    de: { ad: 'ANZEIGE' }, fr: { ad: 'PUB' }, es: { ad: 'ANUNCIO' }
  };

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
  var T = TXT[LANG] || TXT.en;
  var L = (AFF && AFF[LANG]) || (AFF && AFF.ko);

  /* ---------- 상태: paid / trial / free ---------- */
  function isPaid() {
    try {
      if (g.KorenartMember && typeof g.KorenartMember.isAdFree === 'function') {
        try { if (g.KorenartMember.isAdFree()) return true; } catch (e0) {}
      }
      var m = null;
      try {
        var st = (g.KorenartMember && g.KorenartMember.getState) ? g.KorenartMember.getState() : null;
        m = st && st.member;
      } catch (e1) {}
      if (!m) { try { m = JSON.parse(localStorage.getItem('korenart_member_v1') || 'null'); } catch (e2) { m = null; } }
      if (m) {
        if (m.ad_free === true) return true;
        if (m.ad_free !== false && m.ad_free_until) {
          var t = Date.parse(m.ad_free_until);
          if (isFinite(t) && t > Date.now()) return true;
        }
      }
      try {
        if (localStorage.getItem('korenart_adfree_v1') === '1' || localStorage.getItem('knplay_adfree_v1') === '1') return true;
      } catch (e3) {}
      try {
        var u = JSON.parse(localStorage.getItem('korenart_user_v1') || 'null');
        if (u && (u.ad_free === true || u.adFree === true)) return true;
      } catch (e4) {}
    } catch (e) {}
    return false;
  }
  function isTrial() {
    if (isPaid()) return false;
    try {
      if (g.KPAdTrial && typeof g.KPAdTrial.active === 'function' && g.KPAdTrial.active()) return true;
    } catch (e) {}
    try { if (document.documentElement.classList.contains('kp-adfree-trial')) return true; } catch (e2) {}
    return false;
  }
  function state() { return isPaid() ? 'paid' : (isTrial() ? 'trial' : 'free'); }

  /* ---------- 유틸 ---------- */
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function visible(node) {
    try {
      if (!node) return false;
      var r = node.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    } catch (e) { return false; }
  }
  function ancestorHidden(node) {
    try {
      var p = node && node.parentElement;
      while (p && p !== document.body) {
        if (p.hidden) return true;
        var cs = g.getComputedStyle ? g.getComputedStyle(p) : null;
        if (cs && (cs.display === 'none' || cs.visibility === 'hidden')) return true;
        p = p.parentElement;
      }
    } catch (e) {}
    return false;
  }
  function insertAfter(ref, node) {
    if (ref && ref.parentNode) ref.parentNode.insertBefore(node, ref.nextSibling);
  }
  function schedule(fn) {
    if (g.requestAnimationFrame) g.requestAnimationFrame(function () { setTimeout(fn, 0); });
    else setTimeout(fn, 16);
  }
  function debounce(fn, ms) {
    var t = 0;
    return function () { if (t) clearTimeout(t); t = setTimeout(fn, ms || 150); };
  }
  function ensureAdsScript() {
    try {
      if (document.querySelector('script[src*="adsbygoogle.js"]')) return;
      var s = document.createElement('script');
      s.async = true;
      s.setAttribute('data-kp-v15-ads', '1');
      s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + encodeURIComponent(CLIENT);
      s.crossOrigin = 'anonymous';
      document.head.appendChild(s);
    } catch (e) {}
  }

  /* ---------- 제휴 카드 ---------- */
  function pickAff(ctx) {
    try {
      var c = L && L.ctx;
      var list = (c && c[ctx]) || (c && c.store) || [];
      return list.slice(0, 3);
    } catch (e) { return []; }
  }
  function discFor(ctx) {
    try { return (L.ctx && L.ctx[ctx + 'Disc']) || ''; } catch (e) { return ''; }
  }
  function affCard(it) {
    var a = document.createElement('a');
    a.className = 'kp-affcard';
    a.href = it.url;
    a.target = '_blank';
    a.rel = 'sponsored nofollow noopener';
    a.setAttribute('data-kp-aff', it.prog || '1');
    a.appendChild(el('span', 'kp-affcard__tag', L.tag || T.ad));
    a.appendChild(el('b', 'kp-affcard__t', it.t));
    if (it.d) a.appendChild(el('span', 'kp-affcard__d', it.d));
    a.appendChild(el('span', 'kp-affcard__cta', it.cta || L.cta || '→'));
    return a;
  }

  function fillAff(box, ctx) {
    var wrap = box.querySelector('.kp-adbox__aff');
    if (!wrap) return;
    while (wrap.firstChild) wrap.removeChild(wrap.firstChild);
    var list = pickAff(ctx);
    for (var i = 0; i < list.length; i++) wrap.appendChild(affCard(list[i]));
    var d = box.querySelector('.kp-adbox__disc');
    if (d) d.textContent = discFor(ctx);
  }

  /* ---------- AdSense 1개 + 폴백 ---------- */
  function mountAdsense(box) {
    var ad = box.querySelector('.kp-adbox__ad');
    if (!ad) return;
    ensureAdsScript();
    var ins = document.createElement('ins');
    ins.className = 'adsbygoogle';
    ins.style.display = 'block';
    ins.setAttribute('data-ad-client', CLIENT);
    ins.setAttribute('data-ad-slot', SLOT);
    ins.setAttribute('data-ad-format', 'auto');
    ins.setAttribute('data-full-width-responsive', 'true');
    ad.appendChild(ins);
    try { (g.adsbygoogle = g.adsbygoogle || []).push({}); } catch (e) {}

    var settled = false;
    function fallback() {
      if (settled) return; settled = true;
      box.setAttribute('data-kp-fallback', '1');
    }
    function filled() {
      if (settled) return; settled = true;
      box.setAttribute('data-kp-fallback', '0');
    }
    try {
      if (g.MutationObserver) {
        new MutationObserver(function () {
          var st = ins.getAttribute('data-ad-status');
          if (st === 'filled') filled();
          else if (st === 'unfilled') fallback();
        }).observe(ins, { attributes: true, attributeFilter: ['data-ad-status'] });
      }
    } catch (eM) {}
    setTimeout(function () {
      if (settled) return;
      var st = ins.getAttribute('data-ad-status');
      if (st === 'filled' || (ins.querySelector && ins.querySelector('iframe'))) filled();
      else fallback();
    }, FALLBACK_MS);
  }

  /* ---------- 광고 박스 생성 ---------- */
  function buildBox(id, ctx, opts) {
    opts = opts || {};
    if (state() === 'paid') return null;
    var existing = document.querySelector('[data-kp-adbox="' + id + '"]');
    if (existing) return existing;
    var box = document.createElement('div');
    box.className = 'kp-adbox' + (opts.affOnly ? ' kp-adbox--affonly' : '');
    box.setAttribute('data-kp-adbox', id);
    box.setAttribute('role', 'complementary');
    box.setAttribute('aria-label', T.ad);
    var lbl = el('span', 'kp-adbox__lbl', T.ad);
    lbl.setAttribute('aria-hidden', 'true');
    box.appendChild(lbl);

    var ad = el('div', 'kp-adbox__ad');
    box.appendChild(ad);
    var aff = el('div', 'kp-adbox__aff');
    box.appendChild(aff);
    var disc = el('span', 'kp-adbox__disc');
    box.appendChild(disc);
    fillAff(box, ctx);

    box.setAttribute('data-kp-fallback', '0');
    if (opts.affOnly || state() === 'trial') {
      box.setAttribute('data-kp-fallback', '1');
    } else {
      mountAdsense(box);
    }
    return box;
  }

  /* ---------- 기존 AdSense 슬롯(shop/community/fortune/tarot/play) 미채움 → 제휴 폴백 ---------- */
  function playHasVisibleAff() {
    var a = document.querySelectorAll('.affbox');
    for (var i = 0; i < a.length; i++) { if (visible(a[i])) return true; }
    return false;
  }
  function watchSlot(host, ctx, key) {
    if (!host || host.__kpv15w) return;
    host.__kpv15w = 1;
    var affBoxId = 'aff-for-' + key;
    function affOnly() {
      if (state() === 'paid') return;
      if (document.querySelector('[data-kp-adbox="' + affBoxId + '"]')) return;
      if (KIND === 'play' && LANG === 'zh') return;   /* play 허브 ZH 제휴 0건 규칙 유지 (CJ 풀 사용 여부는 결정 필요) */
      if (KIND === 'play' && playHasVisibleAff()) return;
      /* fortune/tarot 의 ad-slot 은 #gameview 안이 아님. play 게임뷰 슬롯은 위에서 제외 */
      var box = buildBox(affBoxId, ctx, { affOnly: true });
      if (!box) return;
      try { host.style.display = 'none'; } catch (e0) {}
      host.setAttribute('data-kp-state', 'replaced-by-aff');
      insertAfter(host, box);
    }
    function check() {
      if (document.querySelector('[data-kp-adbox="' + affBoxId + '"]')) return;
      var ins = host.querySelector('ins.adsbygoogle');
      var st = ins ? ins.getAttribute('data-ad-status') : '';
      var filled = st === 'filled' || (ins && ins.querySelector && ins.querySelector('iframe'));
      if (filled) return;
      var ds = host.getAttribute('data-mz-state');
      if (st === 'unfilled' || ds === 'collapsed') { affOnly(); return; }
      /* 상위 컨테이너는 보이는데 광고 자리만 숨겨졌거나(shop/community kp-adslot-hide) 비어 있으면 폴백 */
      if (!ancestorHidden(host) && (visible(host) || ins)) { affOnly(); return; }
    }
    try {
      if (g.MutationObserver) {
        new MutationObserver(check).observe(host, {
          childList: true, subtree: true, attributes: true,
          attributeFilter: ['data-ad-status', 'data-mz-state', 'style', 'class']
        });
      }
    } catch (eM) {}
    setTimeout(check, FALLBACK_MS + 200);
    setTimeout(check, 6000);
  }

  /* ---------- 스토어 목록 ---------- */
  function initStore() {
    /* 1) #top3 아래 — 첫 화면 근처 첫 유효타 */
    try {
      var t3 = document.getElementById('top3');
      if (t3 && !document.querySelector('[data-kp-adbox="top3"]')) {
        var b = buildBox('top3', 'store');
        if (b) insertAfter(t3, b);
      }
    } catch (e0) {}

    /* 2) #catShowcase 분류 2블록마다 */
    var sig = '';
    function decorateShowcase() {
      var sc = document.getElementById('catShowcase');
      if (!sc) return;
      var secs = [];
      var ch = sc.children;
      for (var i = 0; i < ch.length; i++) {
        if (ch[i].classList && ch[i].classList.contains('catshow__sec')) secs.push(ch[i]);
      }
      var nsig = secs.length + ':' + (secs[0] ? (secs[0].getAttribute('data-shw') || '') : '');
      if (!sig) sig = nsig;
      if (nsig === sig && sc.querySelector('[data-kp-adbox^="show-"]')) return;
      sig = nsig;
      var olds = sc.querySelectorAll('[data-kp-adbox^="show-"]');
      for (var j = 0; j < olds.length; j++) { if (olds[j].parentNode) olds[j].parentNode.removeChild(olds[j]); }
      if (secs.length < 2) return;
      var n = 0;
      for (var k = 0; k < secs.length; k++) {
        if ((k + 1) % 2 === 0 && k !== secs.length - 1) {
          n++;
          var box = buildBox('show-' + n, 'store');
          if (box) insertAfter(secs[k], box);
        }
      }
    }
    function attachShowcase() {
      var sc = document.getElementById('catShowcase');
      if (!sc) return false;
      if (sc.__kpv15) { decorateShowcase(); return true; }
      sc.__kpv15 = 1;
      decorateShowcase();
      try {
        new MutationObserver(function () { schedule(decorateShowcase); }).observe(sc, { childList: true });
      } catch (e) {}
      return true;
    }
    if (!attachShowcase()) {
      try {
        var mo = new MutationObserver(function () { if (attachShowcase()) { try { mo.disconnect(); } catch (e) {} } });
        mo.observe(document.body, { childList: true, subtree: true });
        setTimeout(function () { try { mo.disconnect(); } catch (e) {} attachShowcase(); }, 9000);
      } catch (e1) {}
    }

    /* 3) 분류 탭 선택 시 #catalogGrid (보일 때만) 8번째 카드 뒤 1곳 */
    var decorateGrid = debounce(function () {
      var grid = document.getElementById('catalogGrid');
      if (!grid) return;
      var prev = document.querySelector('[data-kp-adbox="grid"]');
      var gridHidden = grid.hidden || !visible(grid);
      if (gridHidden) {
        if (prev && prev.parentNode) prev.parentNode.removeChild(prev);
        return;
      }
      var cards = [];
      var c = grid.children;
      for (var i = 0; i < c.length; i++) {
        if (c[i].classList && c[i].classList.contains('card') && !c[i].classList.contains('mhide')) cards.push(c[i]);
      }
      if (cards.length < 9) {
        if (prev && prev.parentNode) prev.parentNode.removeChild(prev);
        return;
      }
      var anchor = cards[7];
      var box = prev && prev.parentNode === grid ? prev : buildBox('grid', 'store');
      if (!box) return;
      if (anchor.nextSibling !== box) grid.insertBefore(box, anchor.nextSibling);
    }, 140);
    try {
      var grid = document.getElementById('catalogGrid');
      if (grid) {
        new MutationObserver(decorateGrid).observe(grid, { attributes: true, subtree: true, attributeFilter: ['class'] });
      }
      var show = document.getElementById('catShowcase');
      if (show) new MutationObserver(decorateGrid).observe(show, { attributes: true, attributeFilter: ['hidden'] });
      decorateGrid();
    } catch (e2) {}
  }

  /* ---------- 사주·운세: 입력 화면에는 app.js 가 아직 광고를 그리지 않는다 → 상단 1곳 먼저 ---------- */
  function initFortune() {
    try {
      if (document.querySelector('[data-kp-adbox="fortune-top"]')) return;
      var fc = document.getElementById('form-card');
      if (fc && fc.parentNode) {
        var b = buildBox('fortune-top', 'life');
        if (b) insertAfter(fc, b);
      }
    } catch (e) {}
  }

  /* ---------- 반려친구 방 ---------- */
  function initPet() {
    try {
      var ad = document.getElementById('adoptView');
      if (ad && !document.querySelector('[data-kp-adbox="pet-top"]')) {
        var w1 = el('div', 'kpa-adwrap');
        var b1 = buildBox('pet-top', 'life');
        if (b1) { w1.appendChild(b1); insertAfter(ad, w1); }
      }
    } catch (e0) {}
    try {
      var cta = document.getElementById('ctaCard');
      if (cta && !document.querySelector('[data-kp-adbox="pet-room"]')) {
        var w2 = el('div', 'kpa-adwrap');
        var b2 = buildBox('pet-room', 'life');
        if (b2) { w2.appendChild(b2); insertAfter(cta, w2); }
      }
    } catch (e1) {}
  }

  /* ---------- 페이지 판별 & 부트 ---------- */
  function kindOf(path) {
    if (/^\/store\/(ko|en|ja|zh|de|fr|es)\/(?:index\.html)?$/.test(path)) return 'store';
    if (/^\/play\/(ko|en|ja|zh|de|fr|es)\/(?:index\.html)?$/.test(path)) return 'play';
    if (/^\/play\/fortune\//.test(path)) return 'fortune';
    if (/^\/play\/tarot\//.test(path)) return 'tarot';
    if (/^\/shop\//.test(path)) return 'shop';
    if (/^\/community\//.test(path)) return 'community';
    if (/^\/pet\//.test(path)) return 'pet';
    return 'other';
  }
  var KIND = kindOf(String(location.pathname || ''));

  function initSlotFallback() {
    var ctx = (KIND === 'fortune' || KIND === 'tarot') ? 'life' : 'life';
    var slots = document.querySelectorAll('.mz-adslot');
    for (var i = 0; i < slots.length; i++) {
      if (slots[i].closest && slots[i].closest('.kp-adbox')) continue;
      watchSlot(slots[i], ctx, 'mz' + i);
    }
    var as = document.querySelectorAll('.ad-slot');
    for (var j = 0; j < as.length; j++) {
      if (as[j].closest && as[j].closest('.kp-adbox')) continue;
      watchSlot(as[j], ctx, 'as' + j);
    }
  }

  function boot() {
    try {
      if (state() === 'paid') { document.documentElement.classList.add('kpv15-paid'); return; }
      if (state() === 'trial') { document.documentElement.classList.add('kpv15-trial'); }
    } catch (e0) {}
    try { if (KIND === 'store') initStore(); } catch (e1) {}
    try { if (KIND === 'fortune') initFortune(); } catch (e4) {}
    try { if (KIND === 'pet') initPet(); } catch (e2) {}
    try { if (KIND === 'shop' || KIND === 'community' || KIND === 'fortune' || KIND === 'tarot' || KIND === 'play') initSlotFallback(); } catch (e3) {}
  }

  g.KPV15 = {
    version: VERSION,
    lang: LANG,
    kind: KIND,
    isPlay: KIND === 'play',
    state: state,
    isPaid: isPaid,
    isTrial: isTrial,
    buildBox: buildBox,
    initStore: initStore,
    initFortune: initFortune,
    initPet: initPet,
    initSlotFallback: initSlotFallback,
    refresh: function () { boot(); }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  try { g.addEventListener('load', function () { setTimeout(boot, 60); }); } catch (eL) {}
  try { document.addEventListener('km:member', function () { if (state() === 'paid') { try { document.documentElement.classList.add('kpv15-paid'); } catch (e) {} } }); } catch (eM) {}
})(window);
