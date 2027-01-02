/*!
 * kp-member-next-return.js — 로그인 후 원래 페이지(next)로 자동 복귀 + PIN 로그인 완료 안내 문구 보정 (2027-01-02)
 *
 *  1) /store/member/{lang}/?next=/play/code/{lang}/ 처럼 안전한 동일 출처 next 경로를 받으면
 *     sessionStorage['kp_member_next_v1'] 에 보관하고,
 *     · 이미 로그인 상태(korenart_member_token_v1 존재)면 즉시 next 로 복귀
 *     · 로그인(이메일 매직링크·6자리 PIN·무료 등록 등)으로 토큰이 생기는 순간 자동으로 next 로 복귀
 *     next 는 ^\/(play|store|pet)\/[a-zA-Z0-9_\/-]*$ 만 허용(외부 URL·//·.. 차단).
 *  2) 6자리 PIN 로그인(pin_login) 성공 시 응답에 message 가 없어 pin6-wire.js 가
 *     '번호가 저장됐어요(ok_set)' 토스트를 띄우던 문제를 로그인 완료 문구로 바꾼다.
 */
(function () {
  'use strict';

  /* PR #196 통합 빌드에서 member.fn1.js 의 전역 정의 registrationLabel · registrationSteps 가 빠져
     로그아웃 상태 회원 페이지 renderMemberPage() 가 ReferenceError 로 멈추던 회귀 복구.
     (문구 원문 = 2027-01-01 라이브 member.fn1.js · 7개국 그대로) */
  try {
    if (typeof window.registrationLabel === 'undefined') window.registrationLabel = {"ko":"무료 가입 계속하기","en":"Continue with free sign-up","ja":"無料登録を続ける","zh":"繼續免費註冊","de":"Kostenlos weiter zur Anmeldung","fr":"Poursuivre mon inscription gratuite","es":"Continuar con el registro gratuito"};
    if (typeof window.registrationSteps === 'undefined') window.registrationSteps = {"ko":"이메일과 관심 분야를 입력하고 필수 항목에 동의한 뒤 6자리 PIN을 설정하세요. 이미 가입했다면 아래에서 로그인하세요.","en":"Enter your email, choose your interests and review the required consents. Next, set a 6-digit PIN. Already a member? Sign in below.","ja":"メールアドレスと興味のある分野を入力し、必須項目に同意のうえ、6桁の暗証番号を設定してください。登録済みの方は下からログインできます。","zh":"請填寫電子信箱、選擇感興趣的主題並確認必填的同意事項，接著設定 6 位數密碼。已經註冊了嗎？請在下方登入。","de":"Geben Sie Ihre E-Mail-Adresse an, wählen Sie Ihre Interessen und prüfen Sie die erforderlichen Einwilligungen. Legen Sie anschließend eine sechsstellige PIN fest. Bereits registriert? Melden Sie sich unten an.","fr":"Indiquez votre adresse e-mail, choisissez vos centres d’intérêt et vérifiez les consentements requis. Créez ensuite un code à 6 chiffres. Déjà inscrit ? Connectez-vous ci-dessous.","es":"Introduce tu correo, elige tus intereses y revisa los consentimientos obligatorios. Después, crea un PIN de 6 dígitos. Si ya tienes cuenta, inicia sesión abajo."};
  } catch (eGL) {}
  var KEY = 'kp_member_next_v1';
  var TOK = 'korenart_member_token_v1';
  var SAFE = /^\/(play|store|pet)\/[a-zA-Z0-9_\/-]*$/;

  function clean(v) {
    v = String(v == null ? '' : v).trim();
    if (!v || v.length > 200 || v.indexOf('..') >= 0 || v.indexOf('//') >= 0) return '';
    return SAFE.test(v) ? v : '';
  }

  var next = '';
  try {
    var q = '';
    try { q = new URLSearchParams(location.search).get('next') || ''; } catch (e1) {}
    q = clean(q);
    if (q) { try { sessionStorage.setItem(KEY, q); } catch (e2) {} }
    try { next = clean(sessionStorage.getItem(KEY) || ''); } catch (e3) {}
  } catch (e0) {}

  function token() { try { return localStorage.getItem(TOK) || ''; } catch (e) { return ''; } }
  function go() {
    if (!next || !token()) return false;
    try { sessionStorage.removeItem(KEY); } catch (e) {}
    location.replace(next);
    return true;
  }
  if (go()) return;
  if (next) {
    var n = 0;
    var timer = setInterval(function () { n++; if (go() || n >= 1200) clearInterval(timer); }, 250);
    try { window.addEventListener('kpin6:session', function () { setTimeout(go, 30); }); } catch (e4) {}
    try { document.addEventListener('km:member', function () { setTimeout(go, 30); }); } catch (e5) {}
  }

  /* ── PIN 로그인 성공 토스트 문구 보정 (ok_set → 로그인 완료) ── */
  var OK_SET = {
    ko: '숫자 번호가 안전하게 저장됐어요! 이 폰에선 다음부턴 그냥 바로 자동 로그인돼요.',
    en: 'Your PIN is saved safely! This phone will sign in automatically from now on.',
    ja: '暗証番号を安全に保存しました！この端末では次回から自動でログインします。',
    zh: '數字密碼已安全儲存！這支手機下次起會自動登入。',
    de: 'Ihre PIN wurde sicher gespeichert! Dieses Gerät meldet sich künftig automatisch an.',
    fr: 'Votre code PIN est enregistré en sécurité ! Cet appareil se connectera automatiquement dès maintenant.',
    es: '¡Su PIN se guardó de forma segura! Este teléfono iniciará sesión automáticamente desde ahora.'
  };
  var OK_LOGIN = {
    ko: '로그인이 완료됐어요! 이제 이 폰에선 다음부터 자동으로 로그인돼요.',
    en: 'You are signed in! This phone will sign you in automatically from now on.',
    ja: 'ログインできました！この端末では次回から自動でログインします。',
    zh: '登入成功！這支手機下次起會自動登入。',
    de: 'Du bist angemeldet! Dieses Gerät meldet dich ab jetzt automatisch an.',
    fr: 'Connexion réussie ! Cet appareil te connectera automatiquement la prochaine fois.',
    es: '¡Sesión iniciada! Este teléfono te conectará automáticamente la próxima vez.'
  };
  function pageLang() {
    var h = (document.documentElement.getAttribute('lang') || '').toLowerCase();
    var m = h.match(/^(ko|en|ja|zh|de|fr|es)/);
    return m ? m[1] : 'ko';
  }
  function fixToast() {
    var t = document.getElementById('kpin6-toast');
    if (!t) return;
    var cur = t.textContent || '';
    for (var k in OK_SET) {
      if (Object.prototype.hasOwnProperty.call(OK_SET, k) && cur === OK_SET[k]) {
        t.textContent = OK_LOGIN[pageLang()] || OK_LOGIN.en;
        return;
      }
    }
  }
  try {
    new MutationObserver(fixToast).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  } catch (e6) {}
})();
