/* sub-cancel-link.js — 7개국 '구독 관리·해지' 링크 (2026-12-23 #64118/#64123 · 2026-12-24 #65948/#65974)
   · 한국(ko)  = 2026-12-28 그로블 철수 → 이메일 요청 mailto:help@korenart.kr (PG 승인 시 GROBLE 값 한 곳 교체)
   · 해외(en/ja/zh/de/fr/es) = Polar 고객 포털(결제 시 이메일 인증 코드) https://polar.sh/solobiz-tools/portal?locale=…
   · 로그인 회원의 sub_source(groble|polar|creem)가 언어 기본값과 다르면 해당 포털로 자동 전환
   · 링크 아래 1줄 안내 노트를 함께 표시 (#65974) */
(function () {
  'use strict';
  var GROBLE = 'mailto:help@korenart.kr?subject=' + encodeURIComponent('구독 관리·해지');
  var POLAR = 'https://polar.sh/solobiz-tools/portal';
  var LOC = { ko: 'ko', en: 'en', ja: 'ja', zh: 'zh-TW', de: 'de', fr: 'fr', es: 'es' };
  var NOTE_GROBLE = {
    ko: '국내 결제 구독의 변경·해지는 이메일(help@korenart.kr)로 요청해 주세요',
    en: 'For Korean payments, email help@korenart.kr to change or cancel your subscription.',
    ja: '韓国国内決済のサブスク変更・解約は help@korenart.kr までメールでご依頼ください',
    zh: '韓國國內付款的訂閱變更・取消，請來信 help@korenart.kr',
    de: 'Für Zahlungen in Korea senden Sie Änderungs- oder Kündigungswünsche per E-Mail an help@korenart.kr.',
    fr: 'Pour les paiements en Corée, écrivez à help@korenart.kr pour modifier ou résilier votre abonnement.',
    es: 'Para los pagos en Corea, escriba a help@korenart.kr para cambiar o cancelar la suscripción.'
  };
  var NOTE_POLAR = {
    ko: '결제할 때 사용한 이메일 주소로 인증 코드를 받아 바로 관리·해지할 수 있어요',
    en: 'Verify with the email address you paid with — no account needed.',
    ja: '決済時のメールアドレスに届く認証コードだけで管理・解約できます',
    zh: '用結帳時的電子郵件地址收取驗證碼即可管理・取消',
    de: 'Mit der E-Mail-Adresse vom Kauf bestätigen – kein Konto nötig.',
    fr: 'Confirmez avec l’e-mail utilisé au paiement — sans compte.',
    es: 'Verifique con el correo que usó al pagar, sin crear cuenta.'
  };
  function pageLang() {
    var m = String(location.pathname || '').match(/\/(ko|en|ja|zh|de|fr|es)(?:\/|$)/i);
    if (m) return m[1].toLowerCase();
    var h = String((document.documentElement && document.documentElement.getAttribute('lang')) || '').toLowerCase();
    return LOC[h] ? h : 'en';
  }
  function apply() {
    var a = document.querySelector('a[data-km-cancel-link]');
    if (!a) return;
    var l = pageLang();
    var src = '';
    try { var m = JSON.parse(localStorage.getItem('korenart_member_v1') || 'null'); src = String((m && m.sub_source) || '').toLowerCase(); } catch (e) {}
    var prov;
    if (src === 'groble') prov = 'groble';
    else if (src === 'polar' || src === 'creem') prov = 'polar';
    else prov = (l === 'ko') ? 'groble' : 'polar';
    var url = (prov === 'groble') ? GROBLE : (POLAR + '?locale=' + LOC[l]);
    a.setAttribute('href', url);
    /* 링크 바로 아래 1줄 안내 노트 */
    var box = a.parentNode;
    if (box) {
      var note = box.querySelector('[data-km-cancel-note]');
      if (!note) {
        note = document.createElement('span');
        note.setAttribute('data-km-cancel-note', '1');
        note.style.cssText = 'display:block;margin-top:3px;font-size:11px;line-height:1.45;color:#9AA09A';
        box.appendChild(note);
      }
      note.textContent = (prov === 'groble' ? NOTE_GROBLE : NOTE_POLAR)[l] || NOTE_POLAR.en;
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply);
  else apply();
  window.addEventListener('storage', apply);
})();
