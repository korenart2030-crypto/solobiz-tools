(() => {
  /* 2026-12-28 PR#103E · #100269 — 원클릭 「의견·오류 제출하기」 인페이지 팝업 (7개국 단일 언어)
     + 게임 오류 찾기 접이식 카드(game-report) 관리. 외부 라이브러리 0 · API $0 · Worker r21 POST /api/feedback */
  const FB_API = 'https://korenart-reviews-api.korenart2030.workers.dev/api/feedback';
  const FB_TXT = {"ko": {"title": "의견·오류 제출하기", "sub": "편하게 적어서 보내 주세요. 확인 후 이메일로 답장드려요.", "logged": "✅ {email}", "loggedNote": "로그인한 계정 이메일로 접수돼요", "emailLabel": "이메일 주소 (답장받을 곳)", "emailPh": "you@example.com", "loginHint": "로그인하면 이메일이 자동으로 들어가요", "loginBtn": "로그인", "msgLabel": "내용", "msgPh": "어떤 점이 불편했는지, 어떤 오류가 났는지 편하게 적어 주세요. (5자 이상)", "mic": "🎤 말로 입력", "micStop": "⏹ 입력 멈추기", "micUnsupported": "이 브라우저는 말로 입력하기를 지원하지 않아요. 위 칸에 직접 적어 주세요.", "micDenied": "마이크 권한이 필요해요. 브라우저에서 허용해 주세요.", "micList": "듣고 있어요… 말씀하세요", "shot": "📷 화면 캡처 첨부 (선택 · 1장)", "shotRemove": "첨부 취소", "shotBig": "사진이 너무 커요. 더 작은 스크린샷을 올려 주세요.", "shotBad": "이미지 파일만 올릴 수 있어요.", "send": "보내기", "sending": "보내는 중…", "errShort": "5자 이상 적어 주세요.", "errEmail": "이메일 주소를 확인해 주세요.", "errNet": "지금 접수 서버에 연결할 수 없어요. 잠시 후 다시 시도하거나 help@korenart.kr 로 보내 주세요.", "thanksT": "🎉 접수 완료!", "thanksS": "소중한 의견 감사합니다. 확인 후 이메일로 답장드려요.", "ticket": "접수 번호: {T}", "close": "닫기", "alt": "또는 이메일로", "meta": "게임 이름·화면 주소·기기 정보는 자동으로 함께 전해져요."}, "en": {"title": "Send Feedback / Report a Bug", "sub": "Write freely and send — we will reply by email.", "logged": "✅ {email}", "loggedNote": "Sent with your logged-in account email", "emailLabel": "Email address (for our reply)", "emailPh": "you@example.com", "loginHint": "Log in and your email is filled in automatically", "loginBtn": "Log in", "msgLabel": "Message", "msgPh": "Tell us what was inconvenient or what went wrong. (at least 5 characters)", "mic": "🎤 Voice input", "micStop": "⏹ Stop", "micUnsupported": "This browser does not support voice input. Please type in the box above.", "micDenied": "Microphone permission is needed. Please allow it in your browser.", "micList": "Listening… speak now", "shot": "📷 Attach a screenshot (optional · 1 image)", "shotRemove": "Remove", "shotBig": "The image is too large. Please try a smaller screenshot.", "shotBad": "Only image files can be attached.", "send": "Send", "sending": "Sending…", "errShort": "Please write at least 5 characters.", "errEmail": "Please check your email address.", "errNet": "Cannot reach the server right now. Try again later or email help@korenart.kr.", "thanksT": "🎉 Received!", "thanksS": "Thank you for your feedback. We will reply by email.", "ticket": "Ticket number: {T}", "close": "Close", "alt": "Or email", "meta": "The game, page address and device are attached automatically."}, "ja": {"title": "ご意見・不具合のご報告", "sub": "お気軽にご記入のうえ送信してください。確認後、メールでご返信します。", "logged": "✅ {email}", "loggedNote": "ログイン中のアカウントのメールで受け付けます", "emailLabel": "メールアドレス（ご返信先）", "emailPh": "you@example.com", "loginHint": "ログインするとメールアドレスが自動で入ります", "loginBtn": "ログイン", "msgLabel": "内容", "msgPh": "気になった点や起きた不具合を自由にお書きください。（5文字以上）", "mic": "🎤 音声入力", "micStop": "⏹ 入力を止める", "micUnsupported": "このブラウザは音声入力に対応していません。上の欄に直接ご記入ください。", "micDenied": "マイクの許可が必要です。ブラウザで許可してください。", "micList": "聞き取っています… 話してください", "shot": "📷 画面キャプチャ添付（任意・1枚）", "shotRemove": "添付をやめる", "shotBig": "画像が大きすぎます。もっと小さいスクリーンショットをお使いください。", "shotBad": "画像ファイルだけ添付できます。", "send": "送信", "sending": "送信中…", "errShort": "5文字以上ご記入ください。", "errEmail": "メールアドレスをご確認ください。", "errNet": "今は受付サーバーに接続できません。しばらくしてから再試行するか、help@korenart.kr へお送りください。", "thanksT": "🎉 受付完了！", "thanksS": "貴重なご意見ありがとうございます。確認後、メールでご返信します。", "ticket": "受付番号: {T}", "close": "閉じる", "alt": "またはメールで", "meta": "ゲーム名・ページのアドレス・端末情報は自動で添えられます。"}, "zh": {"title": "意見・錯誤回報", "sub": "輕鬆寫下再送出即可。確認後會以電子郵件回覆。", "logged": "✅ {email}", "loggedNote": "以登入帳號的信箱接收", "emailLabel": "電子信箱（回覆用）", "emailPh": "you@example.com", "loginHint": "登入後系統會自動填入信箱", "loginBtn": "登入", "msgLabel": "內容", "msgPh": "請寫下哪裡不方便，或发生了什么錯誤。（至少 5 個字）", "mic": "🎤 語音輸入", "micStop": "⏹ 停止輸入", "micUnsupported": "此瀏覽器不支援語音輸入，請直接在上方欄位輸入。", "micDenied": "需要麥克風權限，請在瀏覽器中允許。", "micList": "正在聆聽… 請說", "shot": "📷 附上畫面截圖（選填・1 張）", "shotRemove": "取消附件", "shotBig": "圖片太大，請改用較小的截圖。", "shotBad": "只能附加圖片檔。", "send": "送出", "sending": "送出中…", "errShort": "請至少寫 5 個字。", "errEmail": "請確認電子信箱。", "errNet": "目前無法連接受理伺服器。請稍後再試，或寄到 help@korenart.kr。", "thanksT": "🎉 受理完成！", "thanksS": "感謝您的寶貴意見，確認後會以電子郵件回覆。", "ticket": "受理編號: {T}", "close": "關閉", "alt": "或以電子郵件寄送", "meta": "遊戲名稱、網頁網址與裝置資訊會自動附上。"}, "de": {"title": "Feedback / Fehler melden", "sub": "Schreiben Sie einfach los — wir antworten per E-Mail.", "logged": "✅ {email}", "loggedNote": "Wird mit der E-Mail Ihres angemeldeten Kontos gesendet", "emailLabel": "E-Mail-Adresse (für unsere Antwort)", "emailPh": "you@example.com", "loginHint": "Nach dem Anmelden wird Ihre E-Mail automatisch eingetragen", "loginBtn": "Anmelden", "msgLabel": "Nachricht", "msgPh": "Beschreiben Sie, was gestört hat oder welcher Fehler auftrat. (mindestens 5 Zeichen)", "mic": "🎤 Spracheingabe", "micStop": "⏹ Beenden", "micUnsupported": "Dieser Browser unterstützt keine Spracheingabe. Bitte direkt oben eintippen.", "micDenied": "Mikrofonzugriff erforderlich. Bitte im Browser erlauben.", "micList": "Hört zu… bitte sprechen", "shot": "📷 Screenshot anhängen (optional · 1 Bild)", "shotRemove": "Entfernen", "shotBig": "Das Bild ist zu groß. Bitte einen kleineren Screenshot wählen.", "shotBad": "Nur Bilddateien können angehängt werden.", "send": "Senden", "sending": "Wird gesendet…", "errShort": "Bitte mindestens 5 Zeichen schreiben.", "errEmail": "Bitte E-Mail-Adresse prüfen.", "errNet": "Der Server ist gerade nicht erreichbar. Später erneut versuchen oder an help@korenart.kr schreiben.", "thanksT": "🎉 Eingegangen!", "thanksS": "Danke für Ihr Feedback. Wir antworten per E-Mail.", "ticket": "Ticket-Nummer: {T}", "close": "Schließen", "alt": "Oder per E-Mail", "meta": "Spiel, Seitenadresse und Gerät werden automatisch mitgeschickt."}, "fr": {"title": "Avis / Signaler un bug", "sub": "Écrivez librement puis envoyez — nous répondrons par e-mail.", "logged": "✅ {email}", "loggedNote": "Envoyé avec l’adresse de votre compte connecté", "emailLabel": "Adresse e-mail (pour notre réponse)", "emailPh": "you@example.com", "loginHint": "Connectez-vous et votre e-mail se remplit automatiquement", "loginBtn": "Se connecter", "msgLabel": "Message", "msgPh": "Dites-nous ce qui vous a gêné ou quel problème est survenu. (au moins 5 caractères)", "mic": "🎤 Saisie vocale", "micStop": "⏹ Arrêter", "micUnsupported": "Ce navigateur ne prend pas en charge la saisie vocale. Veuillez écrire dans la case ci-dessus.", "micDenied": "Le microphone doit être autorisé. Veuillez l’autoriser dans votre navigateur.", "micList": "Écoute en cours… parlez", "shot": "📷 Joindre une capture d’écran (facultatif · 1 image)", "shotRemove": "Retirer", "shotBig": "L’image est trop grande. Essayez une capture plus petite.", "shotBad": "Seuls les fichiers image sont acceptés.", "send": "Envoyer", "sending": "Envoi…", "errShort": "Merci d’écrire au moins 5 caractères.", "errEmail": "Veuillez vérifier votre adresse e-mail.", "errNet": "Serveur injoignable pour le moment. Réessayez plus tard ou écrivez à help@korenart.kr.", "thanksT": "🎉 Bien reçu !", "thanksS": "Merci pour votre avis. Nous répondrons par e-mail.", "ticket": "Numéro de ticket : {T}", "close": "Fermer", "alt": "Ou par e-mail", "meta": "Le jeu, l’adresse de la page et l’appareil sont joints automatiquement."}, "es": {"title": "Opiniones / Informar de un error", "sub": "Escribe con calma y envía — te responderemos por correo.", "logged": "✅ {email}", "loggedNote": "Se envía con el correo de tu cuenta conectada", "emailLabel": "Correo electrónico (para responderte)", "emailPh": "you@example.com", "loginHint": "Al iniciar sesión tu correo se rellena automáticamente", "loginBtn": "Iniciar sesión", "msgLabel": "Mensaje", "msgPh": "Cuéntanos qué te resultó incómodo o qué error ocurrió. (al menos 5 caracteres)", "mic": "🎤 Dictado por voz", "micStop": "⏹ Detener", "micUnsupported": "Este navegador no admite dictado por voz. Escribe en el cuadro de arriba.", "micDenied": "Se necesita permiso de micrófono. Permítelo en el navegador.", "micList": "Escuchando… habla ahora", "shot": "📷 Adjuntar captura de pantalla (opcional · 1 imagen)", "shotRemove": "Quitar", "shotBig": "La imagen es demasiado grande. Prueba con una captura más pequeña.", "shotBad": "Solo se pueden adjuntar imágenes.", "send": "Enviar", "sending": "Enviando…", "errShort": "Escribe al menos 5 caracteres.", "errEmail": "Revisa tu correo electrónico.", "errNet": "No se puede conectar con el servidor. Inténtalo más tarde o escribe a help@korenart.kr.", "thanksT": "🎉 ¡Recibido!", "thanksS": "Gracias por tu opinión. Te responderemos por correo.", "ticket": "Número de ticket: {T}", "close": "Cerrar", "alt": "O por correo", "meta": "El juego, la dirección de la página y el dispositivo se adjuntan automáticamente."}};
  const RAW_LANG = String(document.documentElement.getAttribute('lang') || 'ko').toLowerCase();
  const LANG = /^zh/.test(RAW_LANG) ? 'zh' : (/^(ko|en|ja|de|fr|es)/.exec(RAW_LANG) || ['ko'])[1];
  const SPEECH_LANG = { ko: 'ko-KR', en: 'en-US', ja: 'ja-JP', zh: 'zh-TW', de: 'de-DE', fr: 'fr-FR', es: 'es-ES' }[LANG] || 'ko-KR';
  function F() { return FB_TXT[LANG] || FB_TXT.ko; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function readLogin() {
    try {
      var tok = localStorage.getItem('korenart_member_token_v1') || localStorage.getItem('knplay_token_v1') || '';
      var m = null; try { m = JSON.parse(localStorage.getItem('korenart_member_v1') || 'null'); } catch (e0) {}
      var em = (m && m.email) ? String(m.email) : (localStorage.getItem('knplay_member_email_v1') || '');
      return { token: tok, email: em, logged: !!(tok && em) };
    } catch (e) { return { token: '', email: '', logged: false }; }
  }

  /* ---------- 게임 오류 찾기 접이식 카드 (#hub > details.hunt) ---------- */
  const card = document.querySelector('#hub > details.hunt');
  if (card) {
    const hub = card.parentElement;
    const game = document.getElementById('gameview');
    function refresh() {
      const closed = new Date() >= new Date(2027, 1, 1);
      if (closed) {
        const qb = card.querySelector('.quota b'); if (qb && card.dataset.closed) qb.textContent = card.dataset.closed;
        const qs = card.querySelector('.quota span'); if (qs) qs.hidden = closed;
      }
    }
    refresh();
    card.addEventListener('toggle', refresh);
    window.addEventListener('pageshow', refresh);
    if (game) {
      const sync = () => {
        card.hidden = game.getClientRects().length > 0;
        if (card.hidden || hub.hidden) card.open = false;
      };
      const observer = new MutationObserver(sync);
      for (const el of [game, hub, document.body]) observer.observe(el, { attributes: true, attributeFilter: ['hidden', 'class', 'style'] });
      sync();
    }
    function avoidOverlap() {
      const box = card.getBoundingClientRect();
      card.toggleAttribute('data-hunt-away', box.bottom < 0 || box.top > innerHeight);
    }
    card.addEventListener('toggle', () => {
      if (card.open) {
        avoidOverlap();
        window.addEventListener('scroll', avoidOverlap, { passive: true });
        window.addEventListener('resize', avoidOverlap);
      } else {
        window.removeEventListener('scroll', avoidOverlap);
        window.removeEventListener('resize', avoidOverlap);
        card.removeAttribute('data-hunt-away');
      }
    });
  }

  /* ---------- 원클릭 의견·오류 제출 팝업 ---------- */
  var fbOverlay = null, fbRec = null, fbListening = false, fbImageB64 = '', fbBusy = false, fbPrevOverflow = '';
  function fbErr(msg) { var e = document.getElementById('kp-fb-err'); if (e) e.textContent = msg || ''; }
  function closeFeedback() {
    try { if (fbRec && fbListening) fbRec.stop(); } catch (e) {}
    fbListening = false; fbRec = null; fbBusy = false;
    if (fbOverlay && fbOverlay.parentNode) fbOverlay.parentNode.removeChild(fbOverlay);
    fbOverlay = null;
    try { document.documentElement.style.overflow = fbPrevOverflow; } catch (e2) {}
  }
  function stopVoice() {
    fbListening = false;
    try { if (fbRec) fbRec.stop(); } catch (e) {}
    try { fbRec = null; } catch (e2) {}
    var b = document.querySelector('.kp-fb__mic'), m = document.querySelector('[data-kp-fb-micmsg]');
    if (b) { b.classList.remove('is-on'); b.textContent = F().mic; }
    if (m) m.textContent = '';
  }
  function startVoice() {
    var T = F(), msg = document.querySelector('[data-kp-fb-micmsg]');
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { if (msg) msg.textContent = T.micUnsupported; return; }
    var b = document.querySelector('.kp-fb__mic'), ta = document.getElementById('kp-fb-msg');
    if (fbListening) { stopVoice(); return; }
    try {
      fbRec = new SR(); fbRec.lang = SPEECH_LANG; fbRec.continuous = true; fbRec.interimResults = true;
      fbRec.onresult = function (ev) {
        var fin = '', interim = '';
        for (var i = ev.resultIndex || 0; i < ev.results.length; i++) {
          var r = ev.results[i]; var txt = (r[0] && r[0].transcript) || '';
          if (r.isFinal) fin += txt; else interim += txt;
        }
        if (fin && ta) { ta.value = (ta.value ? ta.value.replace(/\s+$/, '') + ' ' : '') + fin.trim(); fbErr(''); }
        if (msg) msg.textContent = interim ? interim : T.micList;
      };
      fbRec.onerror = function (ev) {
        if (msg) msg.textContent = (ev && ev.error === 'not-allowed') ? F().micDenied : F().micUnsupported;
        stopVoice();
      };
      fbRec.onend = function () { if (fbListening) { try { fbRec.start(); } catch (e0) { stopVoice(); } } };
      fbListening = true; fbRec.start();
      if (b) { b.classList.add('is-on'); b.textContent = T.micStop; }
      if (msg) msg.textContent = T.micList;
    } catch (e) { stopVoice(); if (msg) msg.textContent = T.micUnsupported; }
  }
  function readShot(file) {
    var T = F(), info = document.querySelector('[data-kp-fb-shotinfo]');
    fbImageB64 = '';
    if (!file) { if (info) info.textContent = ''; return; }
    if (!/^image\//.test(file.type || '')) { fbErr(T.shotBad); if (info) info.textContent = ''; return; }
    var rd = new FileReader();
    rd.onload = function () {
      var img = new Image();
      img.onload = function () {
        try {
          var cv = document.createElement('canvas');
          var mx = Math.max(img.width, img.height) || 1, sc = Math.min(1, 1280 / mx);
          cv.width = Math.max(1, Math.round(img.width * sc)); cv.height = Math.max(1, Math.round(img.height * sc));
          cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
          var q = 0.72, out = cv.toDataURL('image/jpeg', q);
          while (out.length > 430000 && q > 0.3) { q -= 0.08; out = cv.toDataURL('image/jpeg', q); }
          if (out.length > 430000) { fbErr(T.shotBig); if (info) info.textContent = ''; return; }
          fbImageB64 = out.replace(/^data:image\/[a-z]+;base64,/, '');
          if (info) info.textContent = (file.name || 'image') + ' · ' + Math.round(fbImageB64.length * 0.75 / 1024) + 'KB';
          fbErr('');
        } catch (e) { fbErr(T.shotBig); }
      };
      img.onerror = function () { fbErr(T.shotBad); };
      img.src = rd.result;
    };
    rd.readAsDataURL(file);
  }
  function openFeedback() {
    closeFeedback();
    var T = F();
    try { fbPrevOverflow = document.documentElement.style.overflow || ''; document.documentElement.style.overflow = 'hidden'; } catch (eO) {}
    var ov = document.createElement('div'); ov.id = 'kp-fb-ov'; ov.className = 'kp-fb-ov'; ov.setAttribute('data-kp-feedback-modal', '1');
    ov.innerHTML =
      '<div class="kp-fb" role="dialog" aria-modal="true" aria-labelledby="kp-fb-title">' +
        '<div class="kp-fb__top"><h2 class="kp-fb__h" id="kp-fb-title">' + esc(T.title) + '</h2>' +
          '<button type="button" class="kp-fb__x" data-kp-fb-x="1" aria-label="' + esc(T.close) + '" title="' + esc(T.close) + '">✕</button></div>' +
        '<div class="kp-fb__body" data-kp-fb-form="1">' +
          '<p class="kp-fb__sub">' + esc(T.sub) + '</p>' +
          '<div class="kp-fb__mailrow" data-kp-fb-mailrow="1"></div>' +
          '<label class="kp-fb__lbl" for="kp-fb-msg">' + esc(T.msgLabel) + '</label>' +
          '<textarea id="kp-fb-msg" class="kp-fb__ta" rows="5" maxlength="3000" placeholder="' + esc(T.msgPh) + '"></textarea>' +
          '<div class="kp-fb__microw"><button type="button" class="kp-fb__mic" data-kp-fb-mic="1">' + esc(T.mic) + '</button>' +
            '<span class="kp-fb__micmsg" data-kp-fb-micmsg="1" role="status"></span></div>' +
          '<div class="kp-fb__shotrow"><label class="kp-fb__shot" for="kp-fb-shot">' + esc(T.shot) + '</label>' +
            '<input id="kp-fb-shot" class="kp-fb__file" type="file" accept="image/*" data-kp-fb-file="1">' +
            '<span class="kp-fb__shotinfo" data-kp-fb-shotinfo="1"></span>' +
            '<button type="button" class="kp-fb__shotrm" data-kp-fb-shotrm="1" hidden>' + esc(T.shotRemove) + '</button></div>' +
          '<p class="kp-fb__err" id="kp-fb-err" role="alert"></p>' +
          '<p class="kp-fb__meta">' + esc(T.meta) + '</p>' +
          '<button type="button" class="kp-fb__send" data-kp-fb-send="1">' + esc(T.send) + '</button>' +
          '<p class="kp-fb__alt">' + esc(T.alt) + ' <a href="mailto:help@korenart.kr">help@korenart.kr</a></p>' +
        '</div>' +
        '<div class="kp-fb__done" data-kp-fb-done="1" hidden></div>' +
      '</div>';
    document.body.appendChild(ov);
    fbOverlay = ov;
    /* 이메일 행 — 로그인 상태면 자동 채움(읽기 전용 ✅), 비로그인이면 입력란 + 1탭 로그인 유도 */
    var row = ov.querySelector('[data-kp-fb-mailrow]');
    var lg = readLogin();
    if (lg.logged) {
      row.innerHTML = '<span class="kp-fb__logged" data-kp-fb-logged="1">' + esc(T.logged).replace('{email}', esc(lg.email)) + '</span>' +
                      '<span class="kp-fb__meta">' + esc(T.loggedNote) + '</span>';
    } else {
      row.innerHTML = '<label class="kp-fb__lbl" for="kp-fb-email">' + esc(T.emailLabel) + '</label>' +
                      '<input id="kp-fb-email" class="kp-fb__in" type="email" inputmode="email" autocomplete="email" placeholder="' + esc(T.emailPh) + '" value="' + esc(lg.email || '') + '">' +
                      '<button type="button" class="kp-fb__login" data-kp-fb-login="1">🔑 ' + esc(T.loginHint) + ' · ' + esc(T.loginBtn) + '</button>';
    }
    var mic = ov.querySelector('[data-kp-fb-mic]');
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { mic.hidden = true; var mm0 = ov.querySelector('[data-kp-fb-micmsg]'); if (mm0) mm0.textContent = T.micUnsupported; }
    mic.addEventListener('click', startVoice);
    var fi = ov.querySelector('[data-kp-fb-file]');
    fi.addEventListener('change', function () {
      var f = this.files && this.files[0];
      var rm = ov.querySelector('[data-kp-fb-shotrm]');
      readShot(f);
      if (rm) rm.hidden = !f;
    });
    var rm = ov.querySelector('[data-kp-fb-shotrm]');
    rm.addEventListener('click', function () {
      fbImageB64 = ''; fi.value = ''; rm.hidden = true;
      var info = ov.querySelector('[data-kp-fb-shotinfo]'); if (info) info.textContent = '';
    });
    var loginBtn = ov.querySelector('[data-kp-fb-login]');
    if (loginBtn) loginBtn.addEventListener('click', function () {
      try {
        if (window.KORENART_MASTER_FRAME && typeof window.KORENART_MASTER_FRAME.openAuth === 'function') { window.KORENART_MASTER_FRAME.openAuth('login', { lang: LANG }); return; }
        if (window.KorenartMember && typeof window.KorenartMember.openModal === 'function') { window.KorenartMember.openModal('find', { lang: LANG }); return; }
      } catch (eL) {}
      location.href = 'https://korenart.kr/store/member/' + (LANG === 'ko' ? '' : LANG + '/') + '?open=find';
    });
    ov.querySelector('[data-kp-fb-x]').addEventListener('click', closeFeedback);
    ov.addEventListener('click', function (ev) { if (ev.target === ov) closeFeedback(); });
    ov.querySelector('[data-kp-fb-send]').addEventListener('click', function () { sendFeedback(ov); });
    try { var ta = document.getElementById('kp-fb-msg'); if (ta) ta.focus(); } catch (eF) {}
  }
  function sendFeedback(ov) {
    if (fbBusy) return;
    var T = F();
    var lg = readLogin();
    var ta = document.getElementById('kp-fb-msg');
    var message = String((ta && ta.value) || '').trim();
    var email = '';
    if (lg.logged) email = lg.email;
    else { var ie = document.getElementById('kp-fb-email'); email = String((ie && ie.value) || '').trim(); }
    fbErr('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { fbErr(T.errEmail); try { var ie2 = document.getElementById('kp-fb-email'); if (ie2) ie2.focus(); } catch (e0) {} return; }
    if (message.length < 5) { fbErr(T.errShort); try { if (ta) ta.focus(); } catch (e1) {} return; }
    if (message.length > 3000) message = message.slice(0, 3000);
    var btn = ov.querySelector('[data-kp-fb-send]');
    fbBusy = true; btn.disabled = true; btn.textContent = T.sending;
    var payload = {
      lang: LANG, email: email, message: message,
      page_url: String(location.href).slice(0, 500),
      device_type: (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) || innerWidth < 820 ? 'mobile' : 'pc',
      viewport: innerWidth + 'x' + innerHeight,
      user_agent: String(navigator.userAgent || '').slice(0, 300),
      image_b64: fbImageB64 || '',
      source: 'play_hunt'
    };
    var opt = { method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) };
    if (lg.token) opt.headers.Authorization = 'Bearer ' + lg.token;
    fetch(FB_API, opt).then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j || {} }; }, function () { return { ok: r.ok, j: {} }; }); })
      .then(function (res) {
        fbBusy = false;
        if (res.ok && res.j.ok === true) { showThanks(ov, res.j); return; }
        btn.disabled = false; btn.textContent = T.send;
        fbErr((res.j && res.j.error && res.j.error.code === 'RATE_LIMITED') ? T.errNet : T.errNet);
      })
      .catch(function () { fbBusy = false; btn.disabled = false; btn.textContent = T.send; fbErr(T.errNet); });
  }
  function showThanks(ov, j) {
    var T = F();
    try { stopVoice(); } catch (e) {}
    var form = ov.querySelector('[data-kp-fb-form]'); if (form) form.hidden = true;
    var done = ov.querySelector('[data-kp-fb-done]');
    var no = String((j && (j.ticket_no || j.ticket || j.id)) || '');
    done.innerHTML = '<h3>' + esc(T.thanksT) + '</h3><p>' + esc(T.thanksS) + '</p>' +
      (no ? '<p class="kp-fb__ticket">' + esc(T.ticket).replace('{T}', esc(no)) + '</p>' : '') +
      '<button type="button" class="kp-fb__donebtn" data-kp-fb-x2="1">' + esc(T.close) + '</button>';
    done.hidden = false;
    var b2 = done.querySelector('[data-kp-fb-x2]'); if (b2) b2.addEventListener('click', closeFeedback);
  }
  document.addEventListener('keydown', function (ev) { if (fbOverlay && (ev.key === 'Escape' || ev.key === 'Esc')) closeFeedback(); }, true);
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('[data-kp-feedback-open]') : null;
    if (!t) return;
    e.preventDefault();
    openFeedback();
  }, true);
  window.KP_FEEDBACK = { open: openFeedback, close: closeFeedback };
})();
