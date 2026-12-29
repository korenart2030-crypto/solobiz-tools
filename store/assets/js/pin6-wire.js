/*!
 * pin6-wire.js — KORENART 6자리 간편 번호(PIN) + 기기 자동 로그인 프론트 연결 모듈
 * 2026-12-24 Wave 12 · Worker `korenart-reviews-api` 의 pin_* / device_* 액션과 연결한다.
 *
 *  · 화면: 화면 중앙 대형 3×4 숫자판(OS 키보드 미사용) · 큰 ● ● ● ● ● ● 표시
 *  · 방금 누른 마지막 1자리만 0.7초 숫자로 보였다가 ● 로 전환 · [👁 숫자 보기 / 가리기] 토글
 *  · 5회 연속 오류 → 서버가 준 lock_until 로 10분 카운트다운(로컬 시계로 우회 불가)
 *  · 금지 번호는 123456 · 654321 딱 2개(서버 검증) — 생일·전화번호 등 모두 허용
 *  · "기기 자동 로그인": pin_set / pin_login / device_login 성공 시 받은 device_token 을
 *    localStorage['korenart_pin6_device_v1'] 에 저장 → 다음 로그인 시 이메일과 서버 응답 대조
 *  · ★ 기기 한도 숫자는 UI 어디에도 표시하지 않는다(서버 내부 규칙 전용).
 *  · 문구는 7개국 단일 현지어(규칙 #31) — 페이지 언어를 따라간다.
 *
 *  연결 지점(적용 스크립트 apply_pin6_member_patch.py):
 *    1) member.js 가 이 파일과 pin6-wire.css 를 동적으로 불러온다.
 *    2) setSession / doLogout / 가입 성공 지점에 KorenartPin6.onSession / onLogout / promptSetPin 1줄씩.
 *    3) 로그인(회원 찾기) 화면에 [6자리 간편 번호로 로그인] 버튼(data-kpin6="login") 1개.
 */
(function (w, d) {
  "use strict";
  var API = (w.KORENART_MEMBER_API_URL || "https://korenart-reviews-api.korenart2030.workers.dev/api/member");
  var LS_DEVICE = "korenart_pin6_device_v1";
  var LS_DEVICE_ID = "korenart_pin6_device_id_v1";
  var LEN = 6;
  var REVEAL_MS = 700;
  var BANNED = ["123456", "654321"];

  var I18N = {
    ko: {
      login_cta: "6자리 간편 번호로 로그인", login_title: "6자리 간편 번호로 로그인", login_sub: "이메일과 6자리 간편 번호만 넣으면 바로 로그인돼요.",
      set_title: "6자리 간편 번호 정하기", set_sub: "은행 앱처럼 기억하기 쉬운 숫자 6자리만 정해 주세요! 이 폰에선 다음부터 자동으로 열려요!",
      change_title: "6자리 간편 번호 바꾸기", change_cur: "지금 쓰는 6자리 번호를 입력해 주세요.", change_new: "새로 쓸 6자리 번호를 입력해 주세요.", change_confirm: "새 6자리 번호를 한 번 더 입력해 주세요.",
      reset_title: "6자리 간편 번호 다시 정하기", reset_sub: "새로 쓸 6자리 번호를 정해 주세요.",
      verify_title: "이메일 확인", verify_ok: "이메일 확인이 끝났어요. 다시 로그인해 주세요.",
      email_label: "이메일 주소", email_ph: "you@example.com",
      note_secure: "입력하신 번호는 원문 없이 암호화되어 안전하게 저장돼요.",
      reveal: "👁 숫자 보기", hide: "🙈 숫자 가리기", del: "← 지우기", clear: "전체 지우기", close: "닫기",
      forgot: "번호가 기억나지 않아요", forgot_sent: "입력하신 메일함으로 재설정 링크를 보냈어요! (스팸함도 확인해 주세요)",
      lock_countdown: "{m}분 {s}초 후에 다시 시도할 수 있어요.", minutes: "분", seconds: "초",
      devices_title: "내 기기", devices_sub: "본인 기기에서 안전하게 이어서 쓰실 수 있어요.", device_current: "이 기기", device_revoke: "해제", device_last: "마지막 사용",
      pin_mismatch: "두 번 입력한 번호가 달라요. 다시 입력해 주세요.", need_email: "이메일 주소를 먼저 넣어 주세요.",
      banned_hint: "123456·654321 은 쓸 수 없어요. 다른 6자리를 정해 주세요.", working: "확인 중…",
      ok_set: "숫자 번호가 안전하게 저장됐어요! 이 폰에선 다음부턴 그냥 바로 자동 로그인돼요.",
      net_err: "지금은 연결이 잠시 불안정해요. 잠시 후 다시 시도해 주세요.", revoked: "해제했어요."
    },
    en: {
      login_cta: "Sign in with 6-digit PIN", login_title: "Sign in with your 6-digit PIN", login_sub: "Just enter your email and your 6-digit PIN.",
      set_title: "Set your 6-digit PIN", set_sub: "Choose 6 digits that are easy to remember, like a bank app! This phone will open automatically from now on!",
      change_title: "Change your 6-digit PIN", change_cur: "Enter your current 6-digit PIN.", change_new: "Enter a new 6-digit PIN.", change_confirm: "Enter the new 6-digit PIN once more.",
      reset_title: "Set a new 6-digit PIN", reset_sub: "Choose the new 6-digit PIN.",
      verify_title: "Email confirmation", verify_ok: "Email confirmed. Please sign in again.",
      email_label: "Email address", email_ph: "you@example.com",
      note_secure: "Your PIN is stored encrypted — never in plain text.",
      reveal: "👁 Show digits", hide: "🙈 Hide digits", del: "← Delete", clear: "Clear all", close: "Close",
      forgot: "I forgot my PIN", forgot_sent: "We sent a reset link to your inbox! (Please check spam too)",
      lock_countdown: "You can try again in {m} min {s} sec.", minutes: "min", seconds: "sec",
      devices_title: "My devices", devices_sub: "Pick up safely on your own devices.", device_current: "This device", device_revoke: "Remove", device_last: "Last used",
      pin_mismatch: "The two entries do not match. Please try again.", need_email: "Please enter your email address first.",
      banned_hint: "123456 and 654321 cannot be used. Please choose another 6 digits.", working: "Checking…",
      ok_set: "Your PIN is saved safely! This phone will sign in automatically from now on.",
      net_err: "The connection is briefly unstable. Please try again shortly.", revoked: "Removed."
    },
    ja: {
      login_cta: "6桁の暗証番号でログイン", login_title: "6桁の暗証番号でログイン", login_sub: "メールアドレスと6桁の暗証番号だけでログインできます。",
      set_title: "6桁の暗証番号を決める", set_sub: "銀行アプリのように覚えやすい数字6桁だけ決めてください！この端末では次回から自動で開きます！",
      change_title: "6桁の暗証番号を変更", change_cur: "現在の6桁の暗証番号を入力してください。", change_new: "新しい6桁の暗証番号を入力してください。", change_confirm: "新しい6桁の暗証番号をもう一度入力してください。",
      reset_title: "6桁の暗証番号を再設定", reset_sub: "新しい6桁の暗証番号を決めてください。",
      verify_title: "メールの確認", verify_ok: "メールの確認が完了しました。もう一度ログインしてください。",
      email_label: "メールアドレス", email_ph: "you@example.com",
      note_secure: "入力した番号は原文のまま保存されず、暗号化して安全に保存されます。",
      reveal: "👁 数字を表示", hide: "🙈 数字を隠す", del: "← 1字消す", clear: "全部消す", close: "閉じる",
      forgot: "番号を忘れた", forgot_sent: "ご入力のメールアドレスに再設定リンクを送りました！（迷惑メールフォルダもご確認ください）",
      lock_countdown: "あと{m}分{s}秒で試せます。", minutes: "分", seconds: "秒",
      devices_title: "マイ端末", devices_sub: "ご本人の端末で安全に続けて使えます。", device_current: "この端末", device_revoke: "解除", device_last: "最終使用",
      pin_mismatch: "2回の入力が一致しません。もう一度入力してください。", need_email: "先にメールアドレスを入力してください。",
      banned_hint: "123456・654321 は使えません。別の6桁を決めてください。", working: "確認中…",
      ok_set: "暗証番号を安全に保存しました！この端末では次回から自動でログインします。",
      net_err: "接続が一時的に不安定です。しばらくしてからもう一度お試しください。", revoked: "解除しました。"
    },
    zh: {
      login_cta: "以6位數簡易密碼登入", login_title: "以6位數簡易密碼登入", login_sub: "只要輸入電子郵件與6位數簡易密碼即可登入。",
      set_title: "設定6位數簡易密碼", set_sub: "像銀行App一樣，設定6個好記的數字！這支手機下次起會自動開啟！",
      change_title: "變更6位數簡易密碼", change_cur: "請輸入目前的6位數密碼。", change_new: "請輸入新的6位數密碼。", change_confirm: "請再輸入一次新的6位數密碼。",
      reset_title: "重新設定6位數簡易密碼", reset_sub: "請設定新的6位數密碼。",
      verify_title: "電子郵件確認", verify_ok: "電子郵件確認完成，請重新登入。",
      email_label: "電子郵件地址", email_ph: "you@example.com",
      note_secure: "輸入的號碼不會以原文儲存，會加密安全保存。",
      reveal: "👁 顯示數字", hide: "🙈 隱藏數字", del: "← 刪除一字", clear: "全部清除", close: "關閉",
      forgot: "忘記密碼了", forgot_sent: "已寄出重設連結至您的信箱！（也請檢查垃圾郵件）",
      lock_countdown: "{m}分{s}秒後可再試。", minutes: "分", seconds: "秒",
      devices_title: "我的裝置", devices_sub: "在您本人的裝置上安全接續使用。", device_current: "此裝置", device_revoke: "解除", device_last: "最後使用",
      pin_mismatch: "兩次輸入的號碼不同，請重新輸入。", need_email: "請先輸入電子郵件地址。",
      banned_hint: "123456、654321 無法使用，請設定其他6位數字。", working: "確認中…",
      ok_set: "數字密碼已安全儲存！這支手機下次起會自動登入。",
      net_err: "目前連線暫時不穩，請稍後再試。", revoked: "已解除。"
    },
    de: {
      login_cta: "Mit 6-stelliger PIN anmelden", login_title: "Mit 6-stelliger PIN anmelden", login_sub: "E-Mail und 6-stellige PIN genügen.",
      set_title: "6-stellige PIN festlegen", set_sub: "Wählen Sie 6 gut merkbare Ziffern wie bei einer Bank-App! Dieses Gerät öffnet sich künftig automatisch!",
      change_title: "6-stellige PIN ändern", change_cur: "Geben Sie Ihre aktuelle 6-stellige PIN ein.", change_new: "Geben Sie eine neue 6-stellige PIN ein.", change_confirm: "Geben Sie die neue 6-stellige PIN noch einmal ein.",
      reset_title: "Neue 6-stellige PIN festlegen", reset_sub: "Wählen Sie die neue 6-stellige PIN.",
      verify_title: "E-Mail-Bestätigung", verify_ok: "E-Mail bestätigt. Bitte melden Sie sich erneut an.",
      email_label: "E-Mail-Adresse", email_ph: "you@example.com",
      note_secure: "Ihre PIN wird verschlüsselt und nie im Klartext gespeichert.",
      reveal: "👁 Ziffern zeigen", hide: "🙈 Ziffern verbergen", del: "← Löschen", clear: "Alles löschen", close: "Schließen",
      forgot: "PIN vergessen", forgot_sent: "Wir haben einen Link zum Zurücksetzen an Ihr Postfach gesendet! (Bitte auch den Spam-Ordner prüfen)",
      lock_countdown: "Erneut versuchen in {m} Min. {s} Sek.", minutes: "Min.", seconds: "Sek.",
      devices_title: "Meine Geräte", devices_sub: "Sicher auf Ihren eigenen Geräten weiternutzen.", device_current: "Dieses Gerät", device_revoke: "Entfernen", device_last: "Zuletzt verwendet",
      pin_mismatch: "Die Eingaben stimmen nicht überein. Bitte erneut eingeben.", need_email: "Bitte zuerst die E-Mail-Adresse eingeben.",
      banned_hint: "123456 und 654321 sind nicht erlaubt. Bitte andere 6 Ziffern wählen.", working: "Prüfung…",
      ok_set: "Ihre PIN wurde sicher gespeichert! Dieses Gerät meldet sich künftig automatisch an.",
      net_err: "Die Verbindung ist kurzzeitig instabil. Bitte gleich noch einmal versuchen.", revoked: "Entfernt."
    },
    fr: {
      login_cta: "Se connecter avec le code PIN à 6 chiffres", login_title: "Se connecter avec le code PIN à 6 chiffres", login_sub: "Votre e-mail et votre code PIN à 6 chiffres suffisent.",
      set_title: "Définir le code PIN à 6 chiffres", set_sub: "Choisissez 6 chiffres faciles à retenir, comme une appli bancaire ! Cet appareil s’ouvrira automatiquement dès la prochaine fois !",
      change_title: "Modifier le code PIN à 6 chiffres", change_cur: "Saisissez votre code PIN actuel.", change_new: "Saisissez un nouveau code PIN à 6 chiffres.", change_confirm: "Saisissez encore une fois le nouveau code PIN.",
      reset_title: "Définir un nouveau code PIN", reset_sub: "Choisissez le nouveau code PIN à 6 chiffres.",
      verify_title: "Confirmation par e-mail", verify_ok: "E-mail confirmé. Veuillez vous reconnecter.",
      email_label: "Adresse e-mail", email_ph: "you@example.com",
      note_secure: "Votre code est chiffré et jamais conservé en clair.",
      reveal: "👁 Voir les chiffres", hide: "🙈 Masquer les chiffres", del: "← Effacer", clear: "Tout effacer", close: "Fermer",
      forgot: "Code PIN oublié", forgot_sent: "Nous avons envoyé un lien de réinitialisation dans votre boîte de réception ! (Vérifiez aussi les spams)",
      lock_countdown: "Nouvel essai possible dans {m} min {s} s.", minutes: "min", seconds: "s",
      devices_title: "Mes appareils", devices_sub: "Reprenez en toute sécurité sur vos propres appareils.", device_current: "Cet appareil", device_revoke: "Retirer", device_last: "Dernière utilisation",
      pin_mismatch: "Les deux saisies ne correspondent pas. Veuillez réessayer.", need_email: "Veuillez d’abord saisir votre adresse e-mail.",
      banned_hint: "123456 et 654321 ne sont pas autorisés. Choisissez 6 autres chiffres.", working: "Vérification…",
      ok_set: "Votre code PIN est enregistré en sécurité ! Cet appareil se connectera automatiquement dès maintenant.",
      net_err: "La connexion est momentanément instable. Veuillez réessayer dans un instant.", revoked: "Retiré."
    },
    es: {
      login_cta: "Iniciar sesión con PIN de 6 dígitos", login_title: "Iniciar sesión con PIN de 6 dígitos", login_sub: "Solo su correo y su PIN de 6 dígitos.",
      set_title: "Defina su PIN de 6 dígitos", set_sub: "¡Elija 6 dígitos fáciles de recordar, como en una app bancaria! ¡Este teléfono se abrirá automáticamente desde la próxima vez!",
      change_title: "Cambiar el PIN de 6 dígitos", change_cur: "Introduzca su PIN actual de 6 dígitos.", change_new: "Introduzca un nuevo PIN de 6 dígitos.", change_confirm: "Introduzca de nuevo el nuevo PIN de 6 dígitos.",
      reset_title: "Definir un nuevo PIN de 6 dígitos", reset_sub: "Elija el nuevo PIN de 6 dígitos.",
      verify_title: "Confirmación por correo", verify_ok: "Correo confirmado. Inicie sesión de nuevo.",
      email_label: "Correo electrónico", email_ph: "you@example.com",
      note_secure: "Su PIN se guarda cifrado y nunca en texto plano.",
      reveal: "👁 Ver dígitos", hide: "🙈 Ocultar dígitos", del: "← Borrar", clear: "Borrar todo", close: "Cerrar",
      forgot: "Olvidé mi PIN", forgot_sent: "¡Enviamos un enlace de restablecimiento a su bandeja de entrada! (Revise también el correo no deseado)",
      lock_countdown: "Podrá intentarlo en {m} min {s} s.", minutes: "min", seconds: "s",
      devices_title: "Mis dispositivos", devices_sub: "Continúe de forma segura en sus propios dispositivos.", device_current: "Este dispositivo", device_revoke: "Quitar", device_last: "Último uso",
      pin_mismatch: "Las dos entradas no coinciden. Inténtelo de nuevo.", need_email: "Introduzca primero su correo electrónico.",
      banned_hint: "No se pueden usar 123456 ni 654321. Elija otros 6 dígitos.", working: "Comprobando…",
      ok_set: "¡Su PIN se guardó de forma segura! Este teléfono iniciará sesión automáticamente desde ahora.",
      net_err: "La conexión está momentáneamente inestable. Inténtelo de nuevo en un momento.", revoked: "Quitado."
    }
  };

  function normLang(v) {
    var s = String(v || "").toLowerCase();
    if (s === "kr" || s === "ko" || s.indexOf("ko") === 0) return "ko";
    if (s.indexOf("en") === 0) return "en";
    if (s.indexOf("ja") === 0 || s === "jp") return "ja";
    if (s.indexOf("zh") === 0 || s === "cn" || s === "tw") return "zh";
    if (s.indexOf("de") === 0) return "de";
    if (s.indexOf("fr") === 0) return "fr";
    if (s.indexOf("es") === 0) return "es";
    return "";
  }
  function pageLang() {
    try {
      var m = location.pathname.match(/\/store\/(ko|en|ja|zh|de|fr|es)(\/|$)/);
      if (m) return m[1];
      var pl = location.pathname.match(/\/(ko|en|ja|zh|de|fr|es)\//);
      if (pl) return pl[1];
      var h = normLang(d.documentElement.getAttribute("lang") || "");
      if (h) return h;
      var q = normLang((location.search.match(/[?&]lang=([a-z-]+)/i) || [])[1] || "");
      if (q) return q;
    } catch (e) {}
    return "ko";
  }
  function T(key, lg) {
    var l = normLang(lg) || pageLang();
    var t = I18N[l] || I18N.ko;
    return t[key] !== undefined ? t[key] : (I18N.ko[key] || key);
  }
  function esc(s) {
    return String(s === undefined || s === null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  /* ── API ── */
  function api(action, payload) {
    var body = JSON.stringify(Object.assign({ action: action }, payload || {}));
    return fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: body, redirect: "follow" })
      .then(function (r) { return r.text(); })
      .then(function (tx) {
        var j = null; try { j = JSON.parse(tx); } catch (e) {}
        if (j && j.ok === true) return j.data || {};
        throw (j && j.error) || { code: "SERVER_ERROR", message: T("net_err") };
      }, function () { throw { code: "NETWORK", message: T("net_err") }; });
  }

  /* ── 기기 토큰 저장(localStorage) ── */
  function lsGet(k) { try { return w.localStorage.getItem(k) || ""; } catch (e) { return ""; } }
  function lsSet(k, v) { try { w.localStorage.setItem(k, v); } catch (e) {} }
  function lsDel(k) { try { w.localStorage.removeItem(k); } catch (e) {} }
  function getDeviceToken() { return lsGet(LS_DEVICE); }
  function saveDevice(tok, id) { if (tok) { lsDel(LS_DEVICE+"_email"); lsSet(LS_DEVICE, tok); } if (id) lsSet(LS_DEVICE_ID, id); }
  function clearDevice() { lsDel(LS_DEVICE); lsDel(LS_DEVICE_ID); lsDel(LS_DEVICE+"_email"); }

  function memberApi() { return w.KorenartMember || null; }
  function isLoggedIn() { var M = memberApi(); try { var st = M && M.getState ? M.getState() : null; return !!(st && st.loggedIn); } catch (e) { return false; } }

  /* ── PIN 0번 자동 로그인 ── */
  function autoLogin() {
    // Only refresh a current session. A signed-out visitor must enter the email first.
    return Promise.resolve(isLoggedIn());
  }

  function onSession(token, member) {
    /* setSession 직후 — device_token 은 pin_set / pin_login / device_login 응답에서만 저장한다 */
    if (!token) return;
    try { w.dispatchEvent(new CustomEvent("kpin6:session", { detail: { token: token, member: member || null } })); } catch (e) {}
  }
  function onLogout() {
    // member.fn1 revokes the session. Only explicit device removal revokes trust.
    ++loginAttempt;
    closeOv();
  }

  /* ── 공통 UI: 오버레이 ── */
  var OV = null, CLEANUP = null, returnTo = null;
  function dismissPin(ev) {
    if (!OV || ev.key !== "Escape" || ev.isComposing) return;
    ev.preventDefault();
    ev.stopPropagation();
    closeOv();
  }
  function closeOv() {
    d.removeEventListener("keydown", dismissPin, true);
    var previous = returnTo;
    returnTo = null;
    try { if (CLEANUP) CLEANUP(); } catch (e) {}
    CLEANUP = null;
    if (OV && OV.parentNode) OV.parentNode.removeChild(OV);
    OV = null;
    if (previous && !previous.matches("input,textarea") && previous.isConnected && !previous.disabled && previous.getClientRects().length) {
      try { previous.focus({ preventScroll: true }); } catch (e) { previous.focus(); }
    }
  }
  function makeOv(inner) {
    closeOv();
    returnTo = d.activeElement;
    if (returnTo && returnTo.closest && returnTo.closest("#mpf-auth-ov")) {
      returnTo = d.querySelector("#mpf [data-mpf=login]");
    }
    var ov = d.createElement("div");
    ov.id = "kpin6-ov";
    ov.className = "kpin6-ov";
    ov.setAttribute("role", "dialog");
    ov.setAttribute("aria-modal", "true");
    ov.innerHTML = '<div class="kpin6-card">' + inner + "</div>";
    ov.addEventListener("click", function (ev) { if (ev.target === ov) closeOv(); });
    d.body.appendChild(ov);
    OV = ov;
    var close = ov.querySelector(".kpin6-x");
    if (close) {
      ["width", "height", "min-width", "min-height"].forEach(function (property) {
        close.style.setProperty(property, "44px", "important");
      });
      close.style.setProperty("box-sizing", "border-box", "important");
    }
    d.addEventListener("keydown", dismissPin, true);
    return ov;
  }
  function toast(msg) {
    try {
      var el = d.getElementById("kpin6-toast");
      if (!el) { el = d.createElement("div"); el.id = "kpin6-toast"; el.className = "kpin6-toast"; el.setAttribute("role", "status"); d.body.appendChild(el); }
      el.textContent = msg;
      el.classList.add("is-on");
      var __tt = function () { el.classList.remove("is-on"); }; __tt.__kpKeepAlive = true;  /* W151-KEEPALIVE */
      setTimeout(__tt, 4200);
    } catch (e) {}
  }

  /* ── 6자리 숫자판 모달 ──
     opts: { mode: "login"|"set"|"change"|"reset", token, email, resetToken, verifyToken, lang, onDone } */

  function finishLogin(data, opts) {
    if (!data || !data.token || lsGet('korenart_member_token_v1') !== data.token) return;
    var frame = w.KORENART_MASTER_FRAME, member = memberApi();
    if (d.getElementById('mpf-auth-ov') && frame && frame.closeAuth) frame.closeAuth();
    if (d.querySelector('#km-overlay:not([hidden])') && member && member.close) member.close();
    if (frame && frame.refresh) frame.refresh();
    var match = location.pathname.match(/^\/store\/member\/(?:(en|ja|zh|de|fr|es|ko)\/)?(?:index\.html)?$/);
    if (!match || location.hash || location.search || d.querySelector('dialog[open],.ksm-open,#cCheckoutModal:not([hidden])')) return;
    try { if (sessionStorage.getItem('kp_snack_return_v1')) return; } catch (_) {}
    location.replace('/store/vault/'+(match[1] && match[1]!=='ko'?match[1]+'/':''));
  }
  var loginAttempt = 0;
  function openPad(opts) {
    opts=opts||{};
    var seq=++loginAttempt, email=String(opts.email||'').trim().toLowerCase();
    if(opts.mode==="login" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){
      var lg=normLang(opts.lang)||pageLang();
      var next={ko:"계속",en:"Continue",ja:"次へ",zh:"繼續",de:"Weiter",fr:"Continuer",es:"Continuar"};
      var entry=makeOv('<button type="button" class="kpin6-x" aria-label="'+esc(T("close",lg))+'">×</button><form><label class="kpin6-title" for="kp-login-email">'+esc(T("email_label",lg))+'</label><input required type="email" autocomplete="email" class="kpin6-email" id="kp-login-email"><button class="kpin6-eye">'+next[lg]+'</button></form>');
      entry.querySelector("button").onclick=closeOv;
      entry.querySelector("form").onsubmit=function(e){
        e.preventDefault();
        var field=entry.querySelector("input");
        opts.email=field.value.trim();
        field.blur();closeOv();openPad(opts);
      };
      return;
    }
    if(d.activeElement && d.activeElement.matches("input,textarea"))d.activeElement.blur();
    var dt=getDeviceToken(), session=lsGet("korenart_member_token_v1");
    if(opts.mode!=="login" || (lsGet(LS_DEVICE+"_email") && lsGet(LS_DEVICE+"_email")!==email) || !dt || !email || !email.includes("@"))return showPinPad(opts);
    var ctrl=new AbortController();
    var end=setTimeout(function(){ctrl.abort();},9000);
    function current(){return seq===loginAttempt && dt===getDeviceToken() && lsGet("korenart_member_token_v1")===session;}
    fetch(API,{method:"POST",cache:"no-store",credentials:"omit",redirect:"error",signal:ctrl.signal,
      headers:{"Content-Type":"text/plain;charset=utf-8"},
      body:JSON.stringify({action:"device_login",email:email,device_token:dt,lang:normLang(opts.lang)||pageLang()})
    }).then(function(r){if(!r.ok)throw Error();return r.json();}).then(function(j){
      if(!current())return;
      var data=j.ok===true&&j.data;
      if(!data||!data.token||!data.member||String(data.member.email||"").trim().toLowerCase()!==email)return showPinPad(opts);
      if(!opts.onDone && !memberApi())return showPinPad(opts);
      lsSet(LS_DEVICE+"_email",email);
      if(memberApi())memberApi().setSession(data.token,data.member);
      if(opts.onDone)opts.onDone(data);
      finishLogin(data,opts);
    }).catch(function(){if(current())showPinPad(opts);}).finally(function(){clearTimeout(end);});
  }
  (function(){var st=document.createElement('style');st.textContent="      .kpin6-remember{min-height:44px;padding:4px 2px;box-sizing:border-box}\n      .kpin6-remember input{appearance:auto;-webkit-appearance:checkbox;width:20px!important;height:20px!important}\n      .kpin6-pad-open .kpin6-pad,.kpin6-pad-open .kpin6-msg{user-select:none}";document.head.appendChild(st);})();
  var REMEMBER_TXT = {
    ko: { label: '내 기기로 기억하기', note: '공용 PC에서는 체크를 풀어 주세요.', forget: '이 기기 기억 해제', forgotten: '이 기기 기억을 해제했어요.' },
    en: { label: 'Remember this device', note: 'On a shared computer, uncheck this.', forget: 'Forget this device', forgotten: 'This device is no longer remembered.' },
    ja: { label: 'この端末を記憶する', note: '共用のPCではチェックを外してください。', forget: 'この端末の記憶を解除', forgotten: 'この端末の記憶を解除しました。' },
    zh: { label: '記住這台裝置', note: '公用電腦請取消勾選。', forget: '解除記住這台裝置', forgotten: '已解除記住這台裝置。' },
    de: { label: 'Dieses Gerät merken', note: 'Auf gemeinsam genutzten Computern bitte abwählen.', forget: 'Dieses Gerät nicht mehr merken', forgotten: 'Dieses Gerät wird nicht mehr gemerkt.' },
    fr: { label: 'Mémoriser cet appareil', note: 'Sur un ordinateur partagé, décochez cette case.', forget: 'Oublier cet appareil', forgotten: 'Cet appareil n’est plus mémorisé.' },
    es: { label: 'Recordar este dispositivo', note: 'En un ordenador compartido, desmarca esta casilla.', forget: 'Olvidar este dispositivo', forgotten: 'Este dispositivo ya no se recuerda.' }
  };
  function forgetThisDevice() {
    var dt = getDeviceToken(), em = lsGet(LS_DEVICE + "_email"), lg = pageLang();
    var p = dt ? api("trusted_revoke", { device_token: dt, email: em, lang: lg }).catch(function () { return null; }) : Promise.resolve(null);
    lsDel(LS_DEVICE); lsDel(LS_DEVICE + "_email"); lsDel(LS_DEVICE_ID);
    try { toast((REMEMBER_TXT[lg] || REMEMBER_TXT.ko).forgotten); } catch (e) {}
    return p;
  }
  function showPinPad(opts) {
    opts = opts || {};
    var mode = opts.mode || "login";
    var lg = normLang(opts.lang) || pageLang();
    var buf = "", curPin = "", stage = 0, reveal = false, busy = false, lockedUntil = 0, lockTimer = null;
    var title = T(mode === "set" ? "set_title" : mode === "change" ? "change_title" : mode === "reset" ? "reset_title" : "login_title", lg);
    var sub = T(mode === "set" ? "set_sub" : mode === "reset" ? "reset_sub" : mode === "login" ? "login_sub" : "change_cur", lg);
    var emailVal = opts.email || "";
    var html =
      '<button type="button" class="kpin6-x" data-k="close" aria-label="' + esc(T("close", lg)) + '">×</button>' +
      '<h2 class="kpin6-title">' + esc(title) + "</h2>" +
      '<p class="kpin6-sub" id="kpin6-sub">' + esc(sub) + "</p>" +
      (mode === "login" ? '<label class="kpin6-lbl" for="kpin6-email">' + esc(T("email_label", lg)) + '</label>' +
        '<input readonly id="kpin6-email" class="kpin6-email" type="email" inputmode="email" autocomplete="email" placeholder="' + esc(T("email_ph", lg)) + '" value="' + esc(emailVal) + '">' : "") +
      (mode === "login" ? '<label class="kpin6-remember" style="display:flex;align-items:center;gap:8px;margin:10px 2px 2px;font-size:13.5px;font-weight:700;color:#10368B;cursor:pointer"><input type="checkbox" id="kpin6-remember" data-k="remember" checked style="width:20px;height:20px;margin:0;accent-color:#1D4ED8"><span>' + esc(REMEMBER_TXT[lg].label) + '</span></label>' +
        '<p class="kpin6-remember-note" style="margin:2px 2px 8px;font-size:12px;line-height:1.45;color:#64748B">' + esc(REMEMBER_TXT[lg].note) + '</p>' : "") +
      '<div class="kpin6-dots" id="kpin6-dots" aria-live="polite">' + dotsHtml(0, "", lg) + "</div>" +
      '<div class="kpin6-tools">' +
        '<button type="button" class="kpin6-eye" data-k="eye" aria-pressed="false">' + esc(T("reveal", lg)) + "</button>" +
      "</div>" +
      '<p class="kpin6-msg" id="kpin6-msg" role="alert" aria-live="polite"></p>' +
      '<div class="kpin6-pad" id="kpin6-pad">' +
        "123456789".split("").map(function (n) { return '<button type="button" class="kpin6-key" data-k="d" data-v="' + n + '">' + n + "</button>"; }).join("") +
        '<button type="button" class="kpin6-key kpin6-key--fn" data-k="del">' + esc(T("del", lg)) + "</button>" +
        '<button type="button" class="kpin6-key" data-k="d" data-v="0">0</button>' +
        '<button type="button" class="kpin6-key kpin6-key--fn" data-k="clr">' + esc(T("clear", lg)) + "</button>" +
      "</div>" +
      (mode === "login" && getDeviceToken() ? '<button type="button" class="kpin6-link" data-k="forgetdevice" style="min-height:44px">' + esc((REMEMBER_TXT[lg] || REMEMBER_TXT.ko).forget) + '</button>' : "") +
      (mode === "login" ? '<button type="button" class="kpin6-link" data-k="forgot">' + esc(T("forgot", lg)) + "</button>" : "") +
      '<p class="kpin6-note">' + esc(T("note_secure", lg)) + "</p>";

    var ov = makeOv(html);
    ov.classList.add("kp-pad-open");
    ov.dataset.mode=mode;
    function $(sel) { return ov.querySelector(sel); }
    var dotsEl = $("#kpin6-dots"), msgEl = $("#kpin6-msg"), subEl = $("#kpin6-sub"), eyeEl = $("#kpin6-eye") || ov.querySelector('[data-k="eye"]');
    var padEl = $("#kpin6-pad");

    function dotsHtml(n, shown, l) {
      var out = "";
      for (var i = 0; i < LEN; i++) {
        if (i < n) out += '<span class="kpin6-dot is-filled">' + (i === n - 1 && shown ? esc(shown) : "●") + "</span>";
        else out += '<span class="kpin6-dot"></span>';
      }
      return out;
    }
    var revealTimer = null;
    function paint(showLast) {
      var lastDigit = showLast ? (reveal || showLast === true ? buf.charAt(buf.length - 1) : "") : "";
      if (reveal) {
        var out = "";
        for (var i = 0; i < LEN; i++) out += '<span class="kpin6-dot' + (i < buf.length ? " is-filled" : "") + '">' + (i < buf.length ? esc(buf.charAt(i)) : "") + "</span>";
        dotsEl.innerHTML = out;
      } else {
        dotsEl.innerHTML = dotsHtml(buf.length, lastDigit, lg);
      }
    }
    function setMsg(t, tone) { msgEl.textContent = t || ""; msgEl.setAttribute("data-tone", tone || "err"); }
    function setBusy(b) { busy = b; padEl.classList.toggle("is-busy", !!b); }

    function press(d) {
      if (busy) return;
      if (lockedUntil && Date.now() < lockedUntil) return;
      if (buf.length >= LEN) return;
      buf += d;
      paint(true);
      if (revealTimer) clearTimeout(revealTimer);
      if (!reveal) {
        var lenAt = buf.length;
        var __rv = function () { if (buf.length === lenAt && !reveal) paint(false); }; __rv.__kpKeepAlive = true;  /* W151-KEEPALIVE */
        revealTimer = setTimeout(__rv, REVEAL_MS);
      }
      if (buf.length === LEN) { var __sm = function () { if(OV===ov && buf.length===LEN)submit(); }; __sm.__kpKeepAlive = true; setTimeout(__sm, reveal ? 60 : 260); }  /* W151-KEEPALIVE — core.js 모달 일시정지 가드에 막혀 PIN 제출이 멈추던 것 */
    }
    function back() { if (busy) return; buf = buf.slice(0, -1); paint(false); }
    function clearAll() { if (busy) return; buf = ""; paint(false); }

    function startLock(until, baseMsg) {
      lockedUntil = until || 0;
      if (lockTimer) clearInterval(lockTimer);
      function tick() {
        var left = lockedUntil - Date.now();
        if (left <= 0) { clearInterval(lockTimer); lockTimer = null; lockedUntil = 0; setMsg(""); return; }
        var m = Math.floor(left / 60000), s = Math.floor((left % 60000) / 1000);
        setMsg((baseMsg ? baseMsg + " " : "") + T("lock_countdown", lg).replace("{m}", m).replace("{s}", s), "lock");
      }
      tick();
      try { tick.__kpKeepAlive = true; } catch (eKA) {}  /* W151-KEEPALIVE */
      lockTimer = setInterval(tick, 1000);
    }

    function submit() {
      if (busy) return;
      var pin = buf;
      if (mode === "login") {
        var em = ($("#kpin6-email") || {}).value || "";
        em = String(em).trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { setMsg(T("need_email", lg)); buf = ""; paint(false); return; }
        setBusy(true); setMsg(T("working", lg), "info");
        var pending=loginAttempt;
        var __remEl = ov.querySelector('#kpin6-remember');
    var __remember = __remEl ? !!__remEl.checked : true;   /* 기본 ON */
    api("pin_login", { email: em, pin: pin, lang: lg, remember_device: __remember }).then(function (data) {
          completeLogin(data, __remember);
        }).catch(function (err) {
          if (!current()) return;
          var code = String(err.code || '').toUpperCase();
          if (['EMAIL_NOT_REGISTERED','MEMBER_NOT_FOUND','EMAIL_NOT_FOUND','NOT_REGISTERED','PIN_NOT_SET','NOT_SET'].indexOf(code)<0) return handleErr(err);
          var known = err.registered === true || err.member_exists === true;
          var missing = err.registered === false || err.member_exists === false || !/^(PIN_)?NOT_SET$/.test(code);
          var copy = {
            ko:['아직 가입되지 않은 이메일이에요.','방금 누르신 6자리 번호로 바로 무료 등록할까요?','바로 무료 등록하기','개인정보 처리 및 주간 뉴스레터(광고 포함) 수신에 동의합니다.','가입된 이메일이에요. 아래 번호 재설정을 이용해 주세요.','새 이메일이라면'],
            en:['This email isn’t registered yet.','Sign up free with the PIN you just entered?','Sign up free now','I agree to personal data processing and weekly emails including ads.','This email is registered. Use the PIN reset option below.','For a new email address:'],
            ja:['まだ登録されていないメールアドレスです。','今入力した6桁の番号で無料登録しますか？','今すぐ無料登録','個人情報の取り扱いと広告を含む週刊メールの受信に同意します。','登録済みです。下の暗証番号の再設定をご利用ください。','新しいメールアドレスの場合、'],
            zh:['這個電子郵件地址尚未註冊。','要用剛才輸入的六位數密碼免費註冊嗎？','立即免費註冊','我同意個人資料處理及接收每週電子報（含廣告）。','此信箱已註冊。請使用下方的密碼重設功能。','若是新的電子郵件地址，'],
            de:['Diese E-Mail-Adresse ist noch nicht registriert.','Mit der eingegebenen PIN kostenlos registrieren?','Jetzt kostenlos registrieren','Ich stimme der Datenverarbeitung und dem wöchentlichen Newsletter mit Werbung zu.','Diese Adresse ist registriert. Bitte setzen Sie unten Ihre PIN zurück.','Für eine neue E-Mail-Adresse:'],
            fr:['Cette adresse n’est pas encore inscrite.','Voulez-vous vous inscrire gratuitement avec le code saisi ?','S’inscrire gratuitement','J’accepte le traitement des données et la lettre hebdomadaire avec publicité.','Adresse déjà inscrite. Réinitialisez votre code ci-dessous.','Pour une nouvelle adresse :'],
            es:['Este correo aún no está registrado.','¿Quieres registrarte gratis con el código que acabas de introducir?','Registrarme gratis','Acepto el tratamiento de datos y recibir el boletín semanal con publicidad.','Este correo ya está registrado. Restablece el código abajo.','Si es un correo nuevo:']
          }[lg];
          if (known) return handleErr({message:copy[4]});
          clearTimeout(revealTimer); buf = ''; paint(false);
          setMsg('', 'info');
          var box = d.createElement('div');
          box.style.cssText='grid-column:1/-1;max-height:100%;overflow:auto;text-align:left;font-size:15px;line-height:1.4';
          box.innerHTML='<strong>'+esc(copy[missing?0:5])+' '+esc(copy[1])+'</strong><label style="display:block;margin:10px 0"><input type="checkbox" style="width:20px;height:20px;vertical-align:middle"> '+esc(copy[3])+'</label><button type="button" class="kpin6-register" disabled style="display:block;width:100%;min-height:46px;background:#10368b;color:white;border-radius:10px;font-weight:bold">'+esc(copy[2])+'</button>';
          var yes = box.querySelector('input'), signup = box.querySelector('button');
          var emailInput = ov.querySelector('#kpin6-email');
          var oldPad = padEl;
          var parent = oldPad.parentNode;
          var panel = d.createElement('div'); panel.className = 'kpin6-pad';
          panel.style.display='block'; panel.appendChild(box);
          parent.replaceChild(panel,oldPad);
          function restore(){
            if(panel.parentNode) parent.replaceChild(oldPad,panel);
            emailInput.removeEventListener('input', cancel);
            pin=''; setBusy(false);
          }
          function cancel(){restore();setMsg('');}
          emailInput.addEventListener('input',cancel);
          yes.onchange=function(){signup.disabled=!yes.checked;};
          signup.onclick=function(){
            if(!current() || !pin || !yes.checked || signup.disabled)return;
            signup.disabled=true;yes.disabled=true;
            var remember=__remEl ? __remEl.checked : true;
            var payload={email:em,lang:lg,interests:['book'],consent_privacy:true,consent_newsletter:true};
            var ref=w.KPInviteCode && w.KPInviteCode(); if(ref)payload.referred_by=ref;
            setMsg(T('working',lg),'info');
            api('signup',payload).then(function(account){
              if(!current())return;
              if(!account.token)throw {code:'SERVER_ERROR'};
              lsDel('korenart_ref_v1');lsDel('korenart_ref_code_v1');
              return api('pin_set',{token:account.token,pin:pin,lang:lg,remember_device:remember}).then(function(saved){
                pin='';
                if(!current())return;
                completeLogin(Object.assign({},account,saved,{token:account.token}),remember);
              },function(){
                pin='';
                if(current())promptSetPin(account.token,lg);
              });
            }).catch(function(e){
              if(!current())return;
              restore();
              handleErr(e.code==='EMAIL_EXISTS'?{message:copy[4]}:e);
            });
          };
        });
        function current(){return OV===ov && pending===loginAttempt && ov.querySelector('#kpin6-email').value.trim()===em;}
        function completeLogin(data,remember){
          if(!current())return;
          setBusy(false);
          if (remember && data.device_token) { saveDevice(data.device_token,data.device_id); lsSet(LS_DEVICE+'_email',em.toLowerCase()); }
          else clearDevice();
          try { memberApi().setSession(data.token, data.member); } catch (e) {}
          toast(data.message || T("ok_set", lg));
          closeOv();
          if (opts.onDone) opts.onDone(data);
          finishLogin(data,opts);
        }
        return;
      }
      if (mode === "set") {
        setBusy(true); setMsg(T("working", lg), "info");
        api("pin_set", { token: opts.token || (memberApi().getState().token), pin: pin, lang: lg }).then(function (data) {
          setBusy(false);
          saveDevice(data.device_token, data.device_id);
          toast(data.message || T("ok_set", lg));
          closeOv();
          try { if (memberApi() && memberApi().refreshAll) memberApi().refreshAll(); } catch (e) {}
          if (opts.onDone) opts.onDone(data);
        }).catch(handleErr);
        return;
      }
      if (mode === "change") {
        if (stage === 0) { curPin = pin; buf = ""; stage = 1; subEl.textContent = T("change_new", lg); setMsg(""); paint(false); return; }
        if (stage === 1) { curPin = curPin + "|" + pin; buf = ""; stage = 2; subEl.textContent = T("change_confirm", lg); setMsg(""); paint(false); return; }
        var parts = curPin.split("|");
        if (parts[1] !== pin) { buf = ""; stage = 1; curPin = parts[0]; subEl.textContent = T("change_new", lg); setMsg(T("pin_mismatch", lg)); paint(false); return; }
        setBusy(true); setMsg(T("working", lg), "info");
        api("pin_change", { token: opts.token || (memberApi().getState().token), current_pin: parts[0], new_pin: pin, lang: lg }).then(function (data) {
          setBusy(false); toast(data.message || ""); closeOv();
          if (opts.onDone) opts.onDone(data);
        }).catch(function (err) {
          if (err && (err.code === "PIN_WRONG" || err.code === "PIN_INVALID")) { stage = 0; curPin = ""; subEl.textContent = T("change_cur", lg); }
          handleErr(err);
        });
        return;
      }
      if (mode === "reset") {
        setBusy(true); setMsg(T("working", lg), "info");
        api("pin_reset_confirm", { reset_token: opts.resetToken, new_pin: pin, lang: lg }).then(function (data) {
          setBusy(false); toast(data.message || ""); closeOv();
          if (opts.onDone) opts.onDone(data);
          if (w.KorenartMember && w.KorenartMember.openFind) { try { w.KorenartMember.openFind({ lang: lg }); } catch (e) {} }
        }).catch(handleErr);
      }
    }

    function handleErr(err) {
      setBusy(false);
      err = err || {};
      buf = ""; paint(false);
      if (err.code === "PIN_LOCKED" && err.lock_until) { startLock(Number(err.lock_until), err.message || ""); return; }
      if (err.code === "PIN_BANNED") { setMsg(err.message || T("banned_hint", lg)); return; }
      if (err.code === "PIN_WRONG") { setMsg((err.message || "") + (err.attempts_left ? " (" + err.attempts_left + ")" : "")); return; }
      setMsg(err.message || T("net_err", lg));
    }

    ov.addEventListener("click", function (ev) {
      var t = ev.target && ev.target.closest ? ev.target.closest("[data-k]") : null;
      if (!t) return;
      var k = t.getAttribute("data-k");
      if (k === "close") { closeOv(); return; }
      if (k === "d") { press(t.getAttribute("data-v")); return; }
      if (k === "del") { back(); return; }
      if (k === "clr") { clearAll(); return; }
      if (k === "eye") {
        reveal = !reveal;
        eyeEl.setAttribute("aria-pressed", reveal ? "true" : "false");
        eyeEl.textContent = T(reveal ? "hide" : "reveal", lg);
        paint(false);
        return;
      }
      if(k==="forgetdevice"){forgetThisDevice();closeOv();return;}
      if (k === "forgot") {
        var em2 = String((($("#kpin6-email") || {}).value) || "").trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em2)) { setMsg(T("need_email", lg)); return; }
        api("pin_reset_request", { email: em2, lang: lg }).then(function (data) {
          setMsg(data.message || T("forgot_sent", lg), "ok");
        }).catch(function (err) { setMsg((err && err.message) || T("net_err", lg)); });
      }
    });
    CLEANUP = function () { if (lockTimer) clearInterval(lockTimer); if (revealTimer) clearTimeout(revealTimer); };
    paint(false);

  }

  /* ── 모드별 진입점 ── */
  function openLogin(ctx) { ctx = ctx || {}; openPad({ mode: "login", email: ctx.email || "", lang: ctx.lang }); }
  function promptSetPin(token, lang) { openPad({ mode: "set", token: token, lang: lang }); }
  function openChangePin(token, lang) { openPad({ mode: "change", token: token, lang: lang }); }
  function openReset(resetToken, lang) { openPad({ mode: "reset", resetToken: resetToken, lang: lang }); }
  function verifyConfirm(vtok, lang) {
    return api("pin_verify_confirm", { verify_token: vtok, lang: lang || pageLang() }).then(function (data) {
      toast((data && data.message) || T("verify_ok", lang));
      return data;
    }).catch(function (err) { toast((err && err.message) || T("net_err", lang)); throw err; });
  }

  /* ── 내 기기 목록(한도 숫자 없음) ── */
  function openDevices(lang) {
    var M = memberApi(); var st = M && M.getState ? M.getState() : {};
    if (!st || !st.token) return openLogin({ lang: lang });
    var lg = lang || pageLang();
    api("device_list", { token: st.token, device_token: getDeviceToken(), lang: lg }).then(function (data) {
      var devs = data.devices || [];
      var rows = devs.map(function (x) {
        var dstr = x.last_used_at ? new Date(x.last_used_at).toLocaleDateString() : "";
        return '<div class="kpin6-dev' + (x.current ? " is-cur" : "") + '"><div class="kpin6-dev__m"><b>' + esc(x.label || "Device") + "</b>" +
          (x.current ? ' <span class="kpin6-dev__tag">' + esc(T("device_current", lg)) + "</span>" : "") +
          '<span class="kpin6-dev__d">' + esc(T("device_last", lg)) + " " + esc(dstr) + "</span></div>" +
          (x.current ? "" : '<button type="button" class="kpin6-dev__x" data-rv="' + esc(x.device_id) + '">' + esc(T("device_revoke", lg)) + "</button>") + "</div>";
      }).join("");
      var ov = makeOv('<button type="button" class="kpin6-x" data-k="close" aria-label="' + esc(T("close", lg)) + '">×</button>' +
        '<h2 class="kpin6-title">' + esc(T("devices_title", lg)) + '</h2><p class="kpin6-sub">' + esc(T("devices_sub", lg)) + "</p>" +
        '<div class="kpin6-devs">' + (rows || "") + "</div>");
      ov.addEventListener("click", function (ev) {
        if (ev.target && ev.target.getAttribute && ev.target.getAttribute("data-k") === "close") { closeOv(); return; }
        var id = ev.target && ev.target.getAttribute ? ev.target.getAttribute("data-rv") : null;
        if (!id) return;
        api("device_revoke", { token: st.token, device_id: id, lang: lg }).then(function () { toast(T("revoked", lg)); openDevices(lg); }).catch(function (err) { toast((err && err.message) || T("net_err", lg)); });
      });
    }).catch(function (err) { toast((err && err.message) || T("net_err", lg)); });
  }

  /* ── URL 파라미터: ?pin_reset= / ?pin_verify= ── */
  function handleUrlToken() {
    var sp;
    try { sp = new URLSearchParams(location.search); } catch (e) { return false; }
    var rt = sp.get("pin_reset");
    if (rt) { openReset(rt, pageLang()); return true; }
    var vt = sp.get("pin_verify");
    if (vt) {
      var lg = pageLang();
      makeOv('<button type="button" class="kpin6-x" data-k="close" aria-label="' + esc(T("close", lg)) + '">×</button>' +
        '<h2 class="kpin6-title">' + esc(T("verify_title", lg)) + '</h2><p class="kpin6-sub">' + esc(T("working", lg)) + "</p>");
      api("pin_verify_confirm", { verify_token: vt, lang: lg }).then(function (data) {
        var ov = OV; if (ov) { var s = ov.querySelector(".kpin6-sub"); if (s) s.textContent = (data && data.message) || T("verify_ok", lg); }
        toast((data && data.message) || T("verify_ok", lg));
        try { var u = location.href.replace(/([?&])pin_verify=[^&]*&?/, "$1").replace(/[?&]$/, ""); history.replaceState(null, "", u); } catch (e) {}
        var __cv = function () { closeOv(); var __ol = function () { openLogin({ lang: lg }); }; __ol.__kpKeepAlive = true; setTimeout(__ol, 200); }; __cv.__kpKeepAlive = true; setTimeout(__cv, 1200);  /* W151-KEEPALIVE */
      }).catch(function (err) {
        var ov = OV; if (ov) { var s = ov.querySelector(".kpin6-sub"); if (s) s.textContent = (err && err.message) || T("net_err", lg); }
      });
      return true;
    }
    return false;
  }

  /* ── 전역 위임 클릭: [data-kpin6="login"] 등 ── */
  function onDocClick(ev) {
    var t = ev.target && ev.target.closest ? ev.target.closest("[data-kpin6]") : null;
    if (!t) return;
    var act = t.getAttribute("data-kpin6");
    if (act === "login") { ev.preventDefault(); openLogin({}); }
    else if (act === "change") { ev.preventDefault(); openChangePin(); }
    else if (act === "devices") { ev.preventDefault(); openDevices(); }
  }

  var booted = false;
  function boot() {
    if (booted) return;
    booted = true;
    try { d.addEventListener("click", onDocClick, true); } catch (e) {}
    /* URL 파라미터가 있으면 로그인 모달보다 먼저 처리 */
    handleUrlToken();
  }
  var __bt = function () { boot(); }; __bt.__kpKeepAlive = true;  /* W151-KEEPALIVE */
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", function () { setTimeout(__bt, 300); });
  else setTimeout(__bt, 300);

  w.KorenartPin6 = {
    forgetThisDevice: forgetThisDevice,
    version: "2026-12-24-pin6-wire-v1",
    api: api,
    t: T,
    lang: pageLang,
    autoLogin: autoLogin,
    onSession: onSession,
    onLogout: onLogout,
    getDeviceToken: getDeviceToken,
    saveDevice: saveDevice,
    clearDevice: clearDevice,
    boot: boot,
    openPad: openPad,
    openLogin: openLogin,
    promptSetPin: promptSetPin,
    openChangePin: openChangePin,
    openReset: openReset,
    openDevices: openDevices,
    verifyConfirm: verifyConfirm,
    close: closeOv,
    banned: BANNED,
    deviceStorageKey: LS_DEVICE
  };
})(window, document);
