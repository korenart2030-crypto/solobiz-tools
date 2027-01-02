/* ══════════════════════════════════════════════════════════════════════════
   kp-pet-nudge.js — 반려친구(강아지) 애교 말풍선 + 이메일 1칸 뉴스레터 신청
   ──────────────────────────────────────────────────────────────────────────
   · 우상단 반려친구 개집(#kphFloat) **옆**에 작은 말풍선 1개 (중앙 팝업 0 · 화면 가림 최소)
   · 문구 6종 로테이션 (배고픔 / 입양·키우기 / 새 소식 / 1분 퀴즈 / 관심 분야 / 이메일 1칸)
   · × 닫기 → 3일간 조용히 (localStorage) · 하루 1회만 등장 · 스크롤 따라 위치 재계산
   · 탭 → 작은 슬라이드 시트: 이메일 1칸 + 동의 1개 + 관심 분야 칩 5개(선택) + [받기]
     (비밀번호 0 · 이름 0 · 전화번호 0 · "언제든 1초 해지" 1줄)
   · 더블 옵트인: 서버가 확인 메일 발송 → 메일의 [확인] 1번 → 이후 월요일 3줄 소식
   · 의존성 0 · 단일 파일(스타일 자체 주입) · 7개국 문구(ko·en·ja·zh-Hant·de·fr·es)
   · 이 파일은 페이지 수정 없이 <script> 1줄로 붙는다. (기존 개집 스크립트와 충돌 0)
   ══════════════════════════════════════════════════════════════════════════ */
(function (w, d) {
  'use strict';
  if (w.KPPetNudge && w.KPPetNudge.__v) return;

  var SCRIPT = d.currentScript || (function () {
    var s = d.querySelectorAll('script[src*="kp-pet-nudge"]');
    return s.length ? s[s.length - 1] : null;
  })();
  function attr(name, dflt) {
    try { return (SCRIPT && SCRIPT.getAttribute(name)) || dflt; } catch (e) { return dflt; }
  }

  var VERSION = '20270102c';
  var NS = 'kpn';
  var IDB = 'kpPetNudge';
  var IDS = 'kpNudgeSheet';
  var API = String(attr('data-api', 'https://korenart-reviews-api.korenart2030.workers.dev/api/'));
  if (API.charAt(API.length - 1) !== '/') API += '/';
  var SOURCE = String(attr('data-source', 'pet-nudge'));
  var DELAY = Math.max(0, parseInt(attr('data-delay', '4500'), 10) || 0);
  var FORCE = String(attr('data-force', '')) === '1' ||
    /(?:^|[?&#])kpnudge=1(?:$|[&#])/.test(String(location.search + location.hash));
  var LS = 'kpnudge_';
  var TOPICS = ['grants', 'study', 'games', 'life', 'biz'];

  /* ── 1. 문구 (7개국) ───────────────────────────────────────────────────── */
  var TX = {
    ko: {
      lines: [
        '배고파요… 밥 좀 주세요 🐶',
        '저 입양해서 폰·PC에서 같이 키우실래요? 🏠',
        '관심 있는 새 소식, 제가 매일 아침 물어 올게요! 📰',
        '심심해요! 오늘 1분 퀴즈 한 판 어때요? ✨',
        '원하시는 분야만 쏙 골라 보내 드릴게요! 💌',
        '꼬르륵… 이메일 1칸만 주시면 밥 저장하고 월요일 3줄 소식 물어 올게요! 🐶'
      ],
      closeBubble: '3일 동안 조용히',
      title: '월요일 3줄 소식, 이메일 1칸이면 돼요',
      sub: '비밀번호도 이름도 필요 없어요. 메일함에서 [확인] 한 번만 눌러 주세요.',
      emailLabel: '이메일',
      consent: '뉴스레터 수신에 동의해요 (확인 메일 1번, 언제든 1초 해지)',
      topicsLabel: '관심 분야 (선택 안 해도 돼요)',
      submit: '받기',
      sending: '보내는 중…',
      unsubNote: '언제든 1초 해지',
      doneTitle: '📮 확인 메일을 보냈어요',
      doneBody: '메일함에서 [확인] 버튼을 한 번만 눌러 주세요. 스팸함도 한 번 봐 주세요.',
      doneNote: '받은 메일 아래 [해지]를 누르면 바로 끝나요.',
      errEmail: '이메일 주소를 다시 확인해 주세요.',
      errConsent: '동의에 먼저 체크해 주세요.',
      errNet: '지금은 연결이 잠깐 안 되네요. 잠시 뒤 다시 시도해 주세요.',
      errSoon: '지금은 신청 접수를 준비 중이에요. 곧 오픈하면 바로 받을 수 있어요 🙏',
      close: '닫기',
      topics: { grants: '지원금·세금', study: '자격증·공부', games: '게임·퍼즐', life: '건강·운세', biz: '사업·부업' }
    },
    en: {
      lines: [
        'I am hungry… could you spare a bite? 🐶',
        'Want to adopt me and keep me on your phone and PC? 🏠',
        'I will bring you the news you care about every morning! 📰',
        'I am bored! Up for today’s one-minute quiz? ✨',
        'Pick the topics you like — I will only bring those! 💌',
        'One little email box is all I need — I will save my food and bring you three lines every Monday! 🐶'
      ],
      closeBubble: 'Quiet for 3 days',
      title: 'Three lines every Monday — one email box is enough',
      sub: 'No password, no name. Just press [Confirm] once in your inbox.',
      emailLabel: 'Email',
      consent: 'I agree to receive the newsletter (one confirmation email, unsubscribe in one second)',
      topicsLabel: 'Topics you like (optional)',
      submit: 'Send me news',
      sending: 'Sending…',
      unsubNote: 'Unsubscribe in one second, anytime',
      doneTitle: '📮 Confirmation email sent',
      doneBody: 'Please press [Confirm] once in your inbox. Have a look in spam too.',
      doneNote: 'The [unsubscribe] link at the bottom of every mail ends it right away.',
      errEmail: 'Please check the email address.',
      errConsent: 'Please tick the consent box first.',
      errNet: 'The connection hiccupped. Please try again in a moment.',
      errSoon: 'Sign-ups are almost ready. We are opening in just a moment — please check back soon 🙏',
      close: 'Close',
      topics: { grants: 'Grants & tax', study: 'Certificates & study', games: 'Games & puzzles', life: 'Health & fortune', biz: 'Business & side income' }
    },
    ja: {
      lines: [
        'おなかすいた…ごはん、少しだけもらえますか？🐶',
        'わたしを飼って、スマホとパソコンで一緒に育てませんか？🏠',
        '気になるニュースを、毎朝わたしが取りに行きます！📰',
        'ひまだよ〜！今日の1分クイズ、1回どうですか？✨',
        '好きな分野だけ、えらんで届けられます！💌',
        'メール1行だけでOK。ごはんを貯めて、月曜に3行のお知らせを持ってきます！🐶'
      ],
      closeBubble: '3日間は静かにします',
      title: '月曜の3行ニュース、メール1行でOK',
      sub: 'パスワードも名前もいりません。メールで［確認］を1回押すだけです。',
      emailLabel: 'メールアドレス',
      consent: 'ニュースレターの受信に同意します（確認メール1通・いつでも1秒で解除）',
      topicsLabel: '興味のある分野（えらばなくてもOK）',
      submit: '受け取る',
      sending: '送信中…',
      unsubNote: 'いつでも1秒で解除',
      doneTitle: '📮 確認メールを送りました',
      doneBody: 'メールの［確認］ボタンを1回押してください。迷惑メールフォルダもご確認ください。',
      doneNote: '届いたメール下の［解除］を押せばすぐ終わります。',
      errEmail: 'メールアドレスをもう一度ご確認ください。',
      errConsent: '先に同意にチェックしてください。',
      errNet: 'いま接続が少し不安定です。少しあとでお試しください。',
      errSoon: 'いま申込みの準備中です。もうすぐオープンしますので、少しあとでどうぞ 🙏',
      close: '閉じる',
      topics: { grants: '補助金・税金', study: '資格・勉強', games: 'ゲーム・パズル', life: '健康・占い', biz: '仕事・副業' }
    },
    zh: {
      lines: [
        '肚子餓了…可以分我一口嗎？🐶',
        '要不要領養我，在手機和電腦上一起養？🏠',
        '你關心的新消息，我每天早上幫你叼回來！📰',
        '好無聊喔！今天來玩一局一分鐘小測驗？✨',
        '只挑你喜歡的領域，我來幫你送！💌',
        '只要一個電子郵件欄位，我就能存好飼料，週一叼三行消息給你！🐶'
      ],
      closeBubble: '安靜 3 天',
      title: '週一三行消息，一個電子郵件欄位就夠',
      sub: '不用密碼、不用姓名。只要在信箱按一次［確認］。',
      emailLabel: '電子郵件',
      consent: '我同意接收電子報（一封確認信，隨時一秒退訂）',
      topicsLabel: '感興趣的領域（可不選）',
      submit: '接收',
      sending: '傳送中…',
      unsubNote: '隨時一秒退訂',
      doneTitle: '📮 已寄出確認信',
      doneBody: '請在信箱按一次［確認］按鈕，也看一下垃圾郵件匣。',
      doneNote: '信件下方的［退訂］按下去就立刻結束。',
      errEmail: '請再確認一次電子郵件地址。',
      errConsent: '請先勾選同意。',
      errNet: '現在連線不太順，請稍後再試一次。',
      errSoon: '目前在準備申請接收，馬上就開放，請稍後再來 🙏',
      close: '關閉',
      topics: { grants: '補助與稅務', study: '證照與學習', games: '遊戲與解謎', life: '健康與運勢', biz: '生意與副業' }
    },
    de: {
      lines: [
        'Ich hab Hunger … gibst du mir einen Happen? 🐶',
        'Willst du mich adoptieren und auf Handy und PC großziehen? 🏠',
        'Ich bringe dir jeden Morgen die News, die dich interessieren! 📰',
        'Mir ist langweilig! Machst du das 1-Minuten-Quiz von heute? ✨',
        'Sag mir, was dich interessiert – ich schicke nur das! 💌',
        'Ein einziges E-Mail-Feld genügt – ich sammle Futter und bringe dir montags drei Zeilen! 🐶'
      ],
      closeBubble: '3 Tage still',
      title: 'Drei Zeilen am Montag – ein E-Mail-Feld genügt',
      sub: 'Kein Passwort, kein Name. Einmal im Postfach auf [Bestätigen] tippen.',
      emailLabel: 'E-Mail',
      consent: 'Ich möchte den Newsletter erhalten (eine Bestätigungsmail, jederzeit in einer Sekunde abbestellbar)',
      topicsLabel: 'Deine Themen (optional)',
      submit: 'Abonnieren',
      sending: 'Wird gesendet …',
      unsubNote: 'Jederzeit in einer Sekunde abbestellbar',
      doneTitle: '📮 Bestätigungsmail ist raus',
      doneBody: 'Bitte einmal im Postfach auf [Bestätigen] tippen. Schau auch im Spam-Ordner.',
      doneNote: 'Der [abbestellen]-Link unten in jeder Mail beendet es sofort.',
      errEmail: 'Bitte prüfe die E-Mail-Adresse.',
      errConsent: 'Bitte zuerst die Einwilligung ankreuzen.',
      errNet: 'Die Verbindung hakt gerade. Bitte gleich noch einmal versuchen.',
      errSoon: 'Die Anmeldung wird gerade vorbereitet. Gleich ist sie offen – schau bald wieder vorbei 🙏',
      close: 'Schließen',
      topics: { grants: 'Zuschüsse & Steuern', study: 'Abschlüsse & Lernen', games: 'Spiele & Rätsel', life: 'Gesundheit & Horoskop', biz: 'Business & Nebenjob' }
    },
    fr: {
      lines: [
        'J’ai faim… vous me donnez une petite bouchée ? 🐶',
        'Vous m’adoptez et on me nourrit sur téléphone et PC ? 🏠',
        'Je vous apporte chaque matin les nouvelles qui vous intéressent ! 📰',
        'Je m’ennuie ! On fait le quiz d’une minute du jour ? ✨',
        'Choisissez vos thèmes, je n’envoie que ceux-là ! 💌',
        'Une seule case e-mail suffit — je garde mes croquettes et je vous apporte trois lignes le lundi ! 🐶'
      ],
      closeBubble: 'Silence pendant 3 jours',
      title: 'Trois lignes le lundi — une case e-mail suffit',
      sub: 'Ni mot de passe ni nom. Un seul appui sur [Confirmer] dans votre boîte.',
      emailLabel: 'E-mail',
      consent: 'J’accepte de recevoir la lettre d’information (un e-mail de confirmation, désinscription en une seconde)',
      topicsLabel: 'Vos thèmes (facultatif)',
      submit: 'Recevoir',
      sending: 'Envoi…',
      unsubNote: 'Désinscription en une seconde, à tout moment',
      doneTitle: '📮 E-mail de confirmation envoyé',
      doneBody: 'Appuyez une fois sur [Confirmer] dans votre boîte. Regardez aussi les indésirables.',
      doneNote: 'Le lien [se désinscrire] en bas de chaque e-mail arrête tout aussitôt.',
      errEmail: 'Vérifiez l’adresse e-mail.',
      errConsent: 'Cochez d’abord le consentement.',
      errNet: 'La connexion hésite. Réessayez dans un instant.',
      errSoon: 'L’inscription est en préparation. Elle ouvrira très bientôt – revenez dans un instant 🙏',
      close: 'Fermer',
      topics: { grants: 'Aides & impôts', study: 'Diplômes & études', games: 'Jeux & énigmes', life: 'Santé & astro', biz: 'Business & compléments' }
    },
    es: {
      lines: [
        'Tengo hambre… ¿me das un bocadito? 🐶',
        '¿Me adoptas y me cuidas en el móvil y en el PC? 🏠',
        'Cada mañana te traigo las noticias que te interesan. 📰',
        '¡Me aburro! ¿Jugamos al quiz de un minuto de hoy? ✨',
        'Elige solo los temas que te gusten y te envío esos. 💌',
        'Solo un hueco para el correo: guardo mi comida y los lunes te traigo tres líneas. 🐶'
      ],
      closeBubble: 'Silencio durante 3 días',
      title: 'Tres líneas los lunes: solo un correo',
      sub: 'Sin contraseña y sin nombre. Pulsa [Confirmar] una vez en tu buzón.',
      emailLabel: 'Correo',
      consent: 'Acepto recibir el boletín (un correo de confirmación, baja en un segundo cuando quieras)',
      topicsLabel: 'Tus temas (opcional)',
      submit: 'Recibir',
      sending: 'Enviando…',
      unsubNote: 'Baja en un segundo, cuando quieras',
      doneTitle: '📮 Correo de confirmación enviado',
      doneBody: 'Pulsa [Confirmar] una vez en tu buzón. Mira también el spam.',
      doneNote: 'El enlace [darse de baja] del final de cada correo lo termina al momento.',
      errEmail: 'Revisa la dirección de correo.',
      errConsent: 'Marca antes el consentimiento.',
      errNet: 'La conexión falla un momento. Inténtalo otra vez en un rato.',
      errSoon: 'La inscripción se está preparando. Abriremos muy pronto: vuelve en un momento 🙏',
      close: 'Cerrar',
      topics: { grants: 'Ayudas e impuestos', study: 'Certificados y estudio', games: 'Juegos y puzles', life: 'Salud y fortuna', biz: 'Negocio y extras' }
    }
  };

  /* ── 2. 언어 판별 ─────────────────────────────────────────────────────── */
  function detectLang() {
    var forced = attr('data-lang', '');
    if (forced && TX[forced]) return forced;
    var p = String(location.pathname || '');
    if (/zh-(hant|tw|hk)/i.test(p)) return 'zh';
    var m = p.match(/\/(ko|en|ja|zh|de|fr|es)(?:\/|$)/i);
    if (m) return m[1].toLowerCase();
    var h = String((d.documentElement && d.documentElement.getAttribute('lang')) || 'ko').toLowerCase();
    if (h.indexOf('zh') === 0) return 'zh';
    h = h.slice(0, 2);
    return TX[h] ? h : 'ko';
  }
  var LANG = detectLang();
  var T = TX[LANG];

  /* ── 3. 유틸 ─────────────────────────────────────────────────────────── */
  function lsGet(k) { try { return w.localStorage.getItem(LS + k); } catch (e) { return null; } }
  function lsSet(k, v) { try { w.localStorage.setItem(LS + k, String(v)); } catch (e) {} }
  function nowMs() { return Date.now(); }
  function todayKey() {
    var t = new Date(nowMs() + 9 * 3600e3);
    return t.getUTCFullYear() + '-' + ('0' + (t.getUTCMonth() + 1)).slice(-2) + '-' + ('0' + t.getUTCDate()).slice(-2);
  }
  function dayNum() { return Math.floor((nowMs() + 9 * 3600e3) / 864e5); }
  function ev(name, params) {
    try { if (typeof w.gtag === 'function' && !w.__kpGaBlocked) w.gtag('event', name, params || {}); } catch (e) {}
  }
  function isAuto() { try { return !!navigator.webdriver; } catch (e) { return false; } }
  function reduced() {
    try { return !!(w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; }
  }
  function houseEl() {
    return d.querySelector('#kphFloat .kphf-house') || d.querySelector('.kphf-house') ||
      d.querySelector('[data-kp-pet-house]');
  }
  function isVisible(el) {
    if (!el) return false;
    try {
      var cs = w.getComputedStyle(el);
      if (!cs || cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) return false;
      var r = el.getBoundingClientRect();
      return r.width > 1 && r.height > 1;
    } catch (e) { return false; }
  }
  function blockedNow() {
    if (d.body && d.body.classList && d.body.classList.contains('playing')) return true;
    // 자기 자신의 시트(#kpNudgeSheet, hidden + aria-modal)는 막힘으로 세지 않는다 → :not([hidden]) 필수
    // 부모가 display:none 인 껍데기 모달(.km-dialog 등 · 0×0)은 실제로 보일 때만 막힘으로 센다.
    var els = d.querySelectorAll('#kp-snacks[open],#kpb-intro,#gameview:not([hidden]).active,.roommodal-back:not([hidden]),[aria-modal="true"]:not([hidden])');
    for (var i = 0; i < els.length; i++) { if (isVisible(els[i])) return true; }
    return false;
  }

  /* ── 4. 스타일 (1회 주입) ─────────────────────────────────────────────── */
  var CSS = [
    'html body #' + IDB + '{position:fixed;z-index:9989;box-sizing:border-box;display:block;max-width:min(240px,calc(100vw - 20px));',
    'padding:9px 34px 10px 12px;background:#FFFFFF;color:#0F172A;border:1px solid #E2E8F0;border-radius:14px;',
    'box-shadow:0 10px 26px rgba(15,23,42,.18);font:600 13px/1.45 "Pretendard Variable",Pretendard,-apple-system,"Segoe UI",Roboto,"Malgun Gothic",sans-serif;',
    'letter-spacing:-.01em;word-break:keep-all;overflow-wrap:anywhere;text-align:left;cursor:pointer;',
    '-webkit-tap-highlight-color:transparent;transform-origin:top right;}',
    'html body #' + IDB + '[hidden]{display:none!important;}',
    'html body #' + IDB + ' .kpn-tail{position:absolute;top:-6px;width:12px;height:12px;background:#FFFFFF;',
    'border-left:1px solid #E2E8F0;border-top:1px solid #E2E8F0;transform:rotate(45deg);border-top-left-radius:3px;}',
    'html body #' + IDB + ' .kpn-txt{display:block;pointer-events:none;}',
    'html body #' + IDB + ' .kpn-x{position:absolute;top:3px;right:3px;width:26px;height:26px;padding:0;margin:0;',
    'display:inline-flex;align-items:center;justify-content:center;border:0;border-radius:50%;background:transparent;',
    'color:#64748B;font:400 16px/1 system-ui,sans-serif;cursor:pointer;}',
    'html body #' + IDB + ' .kpn-x:hover{background:#F1F5F9;color:#0F172A;}',
    'html body #' + IDB + ' .kpn-x:focus-visible{outline:2px solid #10368B;outline-offset:1px;}',
    'html body #' + IDB + ':focus-visible{outline:2px solid #10368B;outline-offset:2px;}',
    /* 2027-01-02 미세 보정 — 좁은 화면(≤520px)에서 개집 바로 아래에 더 컴팩트하게 (제목·탭 안 가림) */
    '@media (max-width:520px){',
    'html body #' + IDB + '{padding:7px 30px 8px 11px;border-radius:13px;',
    'font:600 12.5px/1.42 "Pretendard Variable",Pretendard,-apple-system,"Segoe UI",Roboto,"Malgun Gothic",sans-serif;}',
    'html body #' + IDB + ' .kpn-x{top:1px;right:1px;width:26px;height:26px;}',
    '}',
    '@media (prefers-reduced-motion: no-preference){',
    'html body #' + IDB + '.kpn-in{animation:kpnPop .26s cubic-bezier(.2,.9,.3,1.12) both;}',
    '@keyframes kpnPop{from{opacity:0;transform:scale(.86) translateY(-4px)}to{opacity:1;transform:none}}}',
    'html body .kpn-scrim{position:fixed;inset:0;z-index:9996;background:rgba(15,23,42,.42);opacity:0;transition:opacity .2s ease;}',
    'html body .kpn-scrim.kpn-on{opacity:1;}',
    'html body .kpn-scrim[hidden]{display:none!important;}',
    'html body #' + IDS + '{position:fixed;left:0;right:0;bottom:0;z-index:9997;box-sizing:border-box;',
    'max-height:78dvh;overflow-y:auto;overscroll-behavior:contain;padding:8px 16px calc(14px + env(safe-area-inset-bottom,0px));',
    'background:#FFFFFF;color:#0F172A;border-radius:18px 18px 0 0;box-shadow:0 -12px 34px rgba(15,23,42,.22);',
    'font:500 14px/1.5 "Pretendard Variable",Pretendard,-apple-system,"Segoe UI",Roboto,"Malgun Gothic",sans-serif;',
    'letter-spacing:-.01em;word-break:keep-all;text-align:left;transform:translateY(102%);transition:transform .26s cubic-bezier(.2,.9,.3,1);}',
    'html body #' + IDS + '.kpn-on{transform:none;}',
    'html body #' + IDS + '[hidden]{display:none!important;}',
    '@media (min-width:560px){html body #' + IDS + '{left:auto;right:16px;width:420px;bottom:16px;border-radius:18px;}}',
    'html body #' + IDS + ' .kpn-grip{width:42px;height:4px;border-radius:2px;background:#CBD5E1;margin:2px auto 10px;}',
    'html body #' + IDS + ' .kpn-h{display:flex;align-items:flex-start;gap:8px;margin:0 0 4px;}',
    'html body #' + IDS + ' .kpn-h b{font-size:16px;font-weight:900;line-height:1.35;flex:1 1 auto;}',
    'html body #' + IDS + ' .kpn-sx{flex:0 0 auto;width:34px;height:34px;margin:-4px -6px 0 0;border:0;border-radius:50%;background:#F1F5F9;',
    'color:#475569;font:400 18px/1 system-ui,sans-serif;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;}',
    'html body #' + IDS + ' .kpn-sub{margin:0 0 12px;font-size:12.5px;color:#475569;line-height:1.45;}',
    'html body #' + IDS + ' label.kpn-lb{display:block;font-size:12.5px;font-weight:800;color:#334155;margin:0 0 5px;}',
    'html body #' + IDS + ' input[type=email]{width:100%;box-sizing:border-box;height:46px;padding:0 12px;font:600 16px/1.2 inherit;',
    'color:#0F172A;background:#F8FAFC;border:1.5px solid #CBD5E1;border-radius:12px;-webkit-appearance:none;}',
    'html body #' + IDS + ' input[type=email]:focus{outline:0;border-color:#10368B;background:#FFFFFF;box-shadow:0 0 0 3px rgba(16,54,139,.12);}',
    'html body #' + IDS + ' .kpn-topics{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 2px;}',
    'html body #' + IDS + ' .kpn-chip{min-height:38px;padding:0 12px;border-radius:999px;border:1.5px solid #CBD5E1;background:#FFFFFF;',
    'color:#334155;font:700 13px/1 inherit;cursor:pointer;display:inline-flex;align-items:center;-webkit-tap-highlight-color:transparent;}',
    'html body #' + IDS + ' .kpn-chip[aria-pressed="true"]{background:#10368B;border-color:#10368B;color:#FFFFFF;}',
    'html body #' + IDS + ' .kpn-chip:focus-visible{outline:2px solid #10368B;outline-offset:2px;}',
    'html body #' + IDS + ' .kpn-consent{display:flex;align-items:flex-start;gap:9px;margin:14px 0 4px;font-size:12.5px;line-height:1.45;color:#334155;cursor:pointer;}',
    'html body #' + IDS + ' .kpn-consent input{flex:0 0 auto;width:22px;height:22px;margin:0;accent-color:#10368B;}',
    'html body #' + IDS + ' .kpn-go{width:100%;min-height:50px;margin:12px 0 0;border:0;border-radius:14px;background:#10368B;color:#FFFFFF;',
    'font:900 16px/1.2 inherit;cursor:pointer;-webkit-tap-highlight-color:transparent;}',
    'html body #' + IDS + ' .kpn-go:disabled{background:#CBD5E1;color:#64748B;cursor:default;}',
    'html body #' + IDS + ' .kpn-meta{margin:9px 0 0;font-size:11.5px;color:#64748B;text-align:center;line-height:1.4;}',
    'html body #' + IDS + ' .kpn-msg{min-height:18px;margin:8px 0 0;font-size:12.5px;font-weight:700;color:#B91C1C;}',
    'html body #' + IDS + ' .kpn-msg[hidden]{display:none!important;}',
    'html body #' + IDS + ' .kpn-done{padding:4px 0 2px;}',
    'html body #' + IDS + ' .kpn-done b{display:block;font-size:16px;font-weight:900;margin:0 0 6px;}',
    'html body #' + IDS + ' .kpn-done p{margin:0 0 8px;font-size:13px;color:#334155;line-height:1.5;}',
    'html body #' + IDS + ' .kpn-done small{display:block;font-size:11.5px;color:#64748B;}',
    '@media (prefers-reduced-motion: reduce){html body #' + IDB + ',html body #' + IDS + ',html body .kpn-scrim{animation:none!important;transition:none!important;}',
    'html body #' + IDS + '{transform:none;}}'
  ].join('\n');

  function injectCSS() {
    if (d.getElementById('kpn-nudge-css')) return;
    var st = d.createElement('style');
    st.id = 'kpn-nudge-css';
    st.textContent = CSS;
    (d.head || d.documentElement).appendChild(st);
  }

  /* ── 5. 엘리먼트 ─────────────────────────────────────────────────────── */
  var bubble = null, sheet = null, scrim = null, tail = null;
  var state = { open: false, shown: false, submitted: false, timer: 0, scrollBound: false, _rtimer: 0 };
  var picked = {};

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function chip(label, key) {
    return '<button type="button" class="kpn-chip" data-topic="' + key + '" aria-pressed="false">' + label + '</button>';
  }

  function build() {
    if (bubble) return;
    bubble = d.getElementById(IDB);
    if (!bubble) {
      bubble = d.createElement('div');
      bubble.id = IDB;
      bubble.setAttribute('role', 'button');
      bubble.setAttribute('tabindex', '0');
      bubble.setAttribute('aria-live', 'polite');
      bubble.hidden = true;
      tail = d.createElement('i'); tail.className = 'kpn-tail'; tail.setAttribute('aria-hidden', 'true');
      var tEl = d.createElement('span'); tEl.className = 'kpn-txt';
      var x = d.createElement('button');
      x.type = 'button'; x.className = 'kpn-x'; x.setAttribute('aria-label', T.closeBubble);
      x.innerHTML = '&times;';
      bubble.appendChild(tail); bubble.appendChild(tEl); bubble.appendChild(x);
      (d.body || d.documentElement).appendChild(bubble);
      x.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        hideForDays(3); ev('kp_nudge_close', { lang: LANG });
      });
      bubble.addEventListener('click', function (e) {
        if (e.target && e.target.className && String(e.target.className).indexOf('kpn-x') >= 0) return;
        open();
      });
      bubble.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
      });
    }
    if (!scrim) {
      scrim = d.createElement('div');
      scrim.className = 'kpn-scrim'; scrim.hidden = true;
      scrim.addEventListener('click', close);
      (d.body || d.documentElement).appendChild(scrim);
    }
    if (!sheet) {
      sheet = d.createElement('div');
      sheet.id = IDS;
      sheet.setAttribute('role', 'dialog');
      sheet.setAttribute('aria-modal', 'true');
      sheet.setAttribute('aria-label', T.title);
      sheet.hidden = true;
      (d.body || d.documentElement).appendChild(sheet);
      renderSheet();
    }
  }

  function renderSheet() {
    sheet.innerHTML =
      '<div class="kpn-grip" aria-hidden="true"></div>' +
      '<div id="kpnBody">' +
      '<div class="kpn-h"><b>' + esc(T.title) + '</b>' +
      '<button type="button" class="kpn-sx" aria-label="' + esc(T.close) + '">&times;</button></div>' +
      '<p class="kpn-sub">' + esc(T.sub) + '</p>' +
      '<label class="kpn-lb" for="kpnEmail">' + esc(T.emailLabel) + '</label>' +
      '<input id="kpnEmail" type="email" inputmode="email" autocomplete="email" spellcheck="false" placeholder="you@example.com" maxlength="254">' +
      '<label class="kpn-lb" for="kpnTopics" style="margin-top:14px">' + esc(T.topicsLabel) + '</label>' +
      '<div class="kpn-topics" id="kpnTopics">' +
      chip(esc(T.topics.grants), 'grants') + chip(esc(T.topics.study), 'study') + chip(esc(T.topics.games), 'games') +
      chip(esc(T.topics.life), 'life') + chip(esc(T.topics.biz), 'biz') +
      '</div>' +
      '<label class="kpn-consent" for="kpnOk"><input id="kpnOk" type="checkbox">' +
      '<span>' + esc(T.consent) + '</span></label>' +
      '<p class="kpn-msg" id="kpnMsg" hidden></p>' +
      '<button type="button" class="kpn-go" id="kpnGo" disabled>' + esc(T.submit) + '</button>' +
      '<p class="kpn-meta">' + esc(T.unsubNote) + '</p>' +
      '</div>';
    var go = sheet.querySelector('#kpnGo');
    var mail = sheet.querySelector('#kpnEmail');
    var ok = sheet.querySelector('#kpnOk');
    sheet.querySelector('.kpn-sx').addEventListener('click', close);
    sheet.querySelector('#kpnTopics').addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('.kpn-chip') : null;
      if (!b) return;
      var k = b.getAttribute('data-topic');
      var on = b.getAttribute('aria-pressed') === 'true';
      b.setAttribute('aria-pressed', on ? 'false' : 'true');
      if (on) delete picked[k]; else picked[k] = 1;
      syncGo();
    });
    mail.addEventListener('input', syncGo);
    ok.addEventListener('change', syncGo);
    go.addEventListener('click', submit);
    sheet.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      if (e.key === 'Tab') {
        var f = sheet.querySelectorAll('button,input,select,textarea,a[href]');
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && d.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && d.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    function syncGo() {
      var v = String(mail.value || '').trim();
      var okMail = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(v) && v.length <= 254;
      go.disabled = !(okMail && ok.checked);
    }
  }

  function setMsg(t) {
    var m = sheet && sheet.querySelector('#kpnMsg');
    if (!m) return;
    if (!t) { m.hidden = true; m.textContent = ''; return; }
    m.hidden = false; m.textContent = t;
  }

  /* ── 6. 문구 로테이션 ───────────────────────────────────────────────── */
  function pickLine() {
    var lines = T.lines;
    var n = parseInt(lsGet('shown') || '0', 10) || 0;
    var i = ((dayNum() % lines.length) + n) % lines.length;
    lsSet('shown', n + 1);
    return { text: lines[i], index: i };
  }

  /* ── 7. 위치 (개집 바로 아래 · 핵심 제목·탭 안 가리게) ────────────────
     · 개집(＋무료 배지) 오른쪽 선에 맞춘 오른쪽 정렬 · 글자 길이에 맞춘 폭(최대 240px) · 아래 8px
     · 바로 아래에 페이지 글자·버튼·그림이 걸리면: ① 문서 흐름의 바로 아래 블록을 말풍선 높이만큼
       내려 자리를 비켜 주고(새 공간 확보) ② 그래도 걸리면 폭을 한 단계씩 줄여(최소 96px) 빈 곳에 맞춘다
     · 스크롤 때는 맞춰 둔 폭 그대로 개집만 따라가고, 리사이즈 때 다시 맞춘다 */
  var MAXW = 240, MINW = 96, fitW = 0;

  function inkAt(el, x, y) {
    try {
      var tag = el.tagName;
      if (tag === 'IMG' || tag === 'SVG' || tag === 'CANVAS' || tag === 'VIDEO' || tag === 'PICTURE' ||
          tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
      var n = el.firstChild;
      while (n) {
        if (n.nodeType === 3 && /\S/.test(n.nodeValue || '')) {
          var rg = d.createRange();
          rg.selectNodeContents(n);
          var rects = rg.getClientRects();
          for (var i = 0; i < rects.length; i++) {
            var q = rects[i];
            if (x >= q.left - 1 && x <= q.right + 1 && y >= q.top - 1 && y <= q.bottom + 1) return true;
          }
        }
        n = n.nextSibling;
      }
    } catch (e) {}
    return false;
  }

  /* 그 지점에 글자·그림·조작 요소가 실제로 있는지 (블록 박스 전체가 아니라 글자 영역 기준) */
  function coveredAt(x, y) {
    var stack;
    try { stack = d.elementsFromPoint(x, y); } catch (e) { return false; }
    for (var i = 0; i < stack.length; i++) {
      var el = stack[i];
      if (el === bubble || (bubble && bubble.contains(el))) continue;
      if (el === d.documentElement || el === d.body) return false;
      if (el.id === 'kphFloat' || (el.closest && el.closest('#kphFloat'))) continue;
      var tg = el.tagName;
      if (tg === 'A' || tg === 'BUTTON' || tg === 'SUMMARY' || tg === 'LABEL' ||
          el.getAttribute('role') === 'button' || el.getAttribute('role') === 'link') return true;
      if (inkAt(el, x, y)) return true;
    }
    return false;
  }

  function inkHits(rect) {
    var cols = Math.max(2, Math.min(12, Math.ceil(rect.width / 20)));
    var rows = Math.max(2, Math.min(6, Math.ceil(rect.height / 13)));
    for (var i = 0; i < cols; i++) {
      for (var j = 0; j < rows; j++) {
        var x = rect.left + 2 + (rect.width - 4) * (i / (cols - 1));
        var y = rect.top + 2 + (rect.height - 4) * (j / (rows - 1));
        if (coveredAt(x, y)) return true;
      }
    }
    return false;
  }

  function anchor() {
    var h = houseEl();
    if (!h) return null;
    var r = h.getBoundingClientRect();
    if (!r || r.width < 8 || r.bottom <= 0 || r.top > w.innerHeight * 0.72) return null;
    var bottom = r.bottom;
    var tk = d.querySelector('#kphFloat .kphf-ticket');
    if (tk) {
      var tr = tk.getBoundingClientRect();
      if (tr && tr.width > 8 && tr.bottom > bottom && tr.bottom < w.innerHeight * 0.6) bottom = tr.bottom;
    }
    var vw = w.innerWidth || d.documentElement.clientWidth || 360;
    return { r: r, vw: vw, right: Math.round(r.right), top: Math.round(bottom + 8), maxW: Math.min(MAXW, vw - 16) };
  }

  function place() {
    if (!bubble || bubble.hidden) return;
    var a = anchor();
    if (!a) { bubble.hidden = true; return; }
    var wpx = fitW || a.maxW;
    bubble.style.width = 'auto';
    bubble.style.maxWidth = Math.round(wpx) + 'px';
    bubble.style.left = 'auto';
    bubble.style.right = Math.max(4, a.vw - a.right) + 'px';
    bubble.style.top = a.top + 'px';
    var br = bubble.getBoundingClientRect();
    var bw = br.width || wpx;
    var cx = a.r.left + a.r.width / 2 - br.left;
    if (tail) tail.style.left = Math.max(12, Math.min(bw - 24, Math.round(cx - 6))) + 'px';
  }

  /* 개집 아래 자리에 무언가 걸리면:
     ① 문서 흐름의 바로 아래 블록을 말풍선 높이만큼 내려 자리를 비켜 주고,
     ② 그래도 걸리면 폭을 줄여 빈 곳에 맞춘다 (표시 직후 1회 · 리사이즈 때) */
  var spacer = null;
  function unspacer() {
    if (spacer && spacer.parentNode) spacer.parentNode.removeChild(spacer);
    spacer = null;
  }
  function pushTarget() {
    try {
      var head = d.querySelector('body > #mpf');
      if (!head) return null;
      var el = head.nextElementSibling;
      while (el && /^(SCRIPT|STYLE|LINK|NOSCRIPT|TEMPLATE)$/.test(el.tagName)) el = el.nextElementSibling;
      if (!el) return null;
      var hr = head.getBoundingClientRect(), er = el.getBoundingClientRect();
      if (!er || er.height < 1 || er.top < hr.bottom - 4 || er.top > hr.bottom + 60) return null;
      return el;
    } catch (e) { return null; }
  }

  function fitPlace() {
    fitW = 0; unspacer();
    if (!bubble || bubble.hidden) return;
    var a = anchor();
    if (!a) { bubble.hidden = true; return; }
    place();
    var br = bubble.getBoundingClientRect();
    if (br.width < 10 || br.height < 10) return;
    if (!inkHits(br)) return;
    var tgt = pushTarget();
    if (tgt) {
      var need = Math.ceil(br.bottom + 8 - tgt.getBoundingClientRect().top);
      if (need > 0) {
        spacer = d.createElement('div');
        spacer.id = 'kpn-push';
        spacer.setAttribute('aria-hidden', 'true');
        spacer.style.cssText = 'height:' + need + 'px;margin:0;padding:0;border:0;width:100%;pointer-events:none';
        tgt.parentNode.insertBefore(spacer, tgt);
        if (!inkHits(bubble.getBoundingClientRect())) return;
        unspacer();
      }
    }
    var w = a.maxW;
    for (var k = 0; k < 9; k++) {
      fitW = w;
      place();
      br = bubble.getBoundingClientRect();
      if (br.width < 10 || br.height < 10) break;
      if (!inkHits(br)) break;
      if (w <= MINW) break;
      w = Math.floor(Math.min(w, br.width) * 0.88);
      if (w < MINW) w = MINW;
    }
  }

  function onScroll() {
    if (!state.shown) return;
    if (state._raf) return;
    state._raf = 1;
    (w.requestAnimationFrame || function (f) { setTimeout(f, 60); })(function () { state._raf = 0; place(); });
  }

  function onResize() {
    if (!state.shown) return;
    if (state._rtimer) clearTimeout(state._rtimer);
    state._rtimer = setTimeout(function () { state._rtimer = 0; fitPlace(); }, 140);
  }

  /* ── 8. 표시/숨김 ───────────────────────────────────────────────────── */
  function show(force) {
    build();
    if (state.open) return false;
    if (!force) {
      if (isAuto() && !FORCE) return false;
      if (blockedNow()) return false;
      if (!houseEl()) return false;
      var hu = parseInt(lsGet('hide_until') || '0', 10) || 0;
      if (hu > nowMs()) return false;
      if (lsGet('done') === '1') return false;
      if (lsGet('last') === todayKey()) return false;
    }
    var l = pickLine();
    var te = bubble.querySelector('.kpn-txt');
    te.setAttribute('data-line', l.text);
    te.textContent = l.text;
    bubble.hidden = false;
    bubble.classList.remove('kpn-in');
    state.shown = true;
    fitPlace();
    if (!reduced()) {
      void bubble.offsetWidth;
      bubble.classList.add('kpn-in');
    }
    if (!force) lsSet('last', todayKey());
    if (!state.scrollBound) {
      state.scrollBound = true;
      w.addEventListener('scroll', onScroll, { passive: true });
      w.addEventListener('resize', onResize, { passive: true });
    }
    ev('kp_nudge_view', { lang: LANG, line: l.index });
    return true;
  }

  function hideForDays(n) {
    lsSet('hide_until', nowMs() + n * 864e5);
    if (bubble) bubble.hidden = true;
    unspacer();
    state.shown = false;
  }

  function open() {
    build();
    if (!bubble || bubble.hidden) return;
    state.open = true;
    bubble.hidden = true;
    unspacer();
    scrim.hidden = false;
    sheet.hidden = false;
    state._prevFocus = d.activeElement;
    state._prevOverflow = d.body.style.overflow;
    d.body.style.overflow = 'hidden';
    scrim.classList.add('kpn-on');
    sheet.classList.add('kpn-on');
    try {
      var m = sheet.querySelector('#kpnEmail');
      var saved = lsGet('email');
      if (m && saved) m.value = saved;
      if (m) setTimeout(function () { try { m.focus(); } catch (e) {} }, 240);
    } catch (e) {}
    ev('kp_nudge_open', { lang: LANG });
  }

  function close() {
    if (!state.open) return;
    state.open = false;
    if (sheet) {
      sheet.classList.remove('kpn-on');
      scrim.classList.remove('kpn-on');
      var hide = function () {
        if (state.open) return;
        sheet.hidden = true; scrim.hidden = true;
      };
      if (reduced()) hide(); else setTimeout(hide, 260);
    }
    try { d.body.style.overflow = state._prevOverflow || ''; } catch (e) {}
    if (!state.submitted) lsSet('last', todayKey());
    try { if (state._prevFocus && state._prevFocus.focus) state._prevFocus.focus(); } catch (e) {}
  }

  /* ── 9. 전송 ───────────────────────────────────────────────────────── */
  function topicsList() {
    var out = [];
    for (var i = 0; i < TOPICS.length; i++) if (picked[TOPICS[i]]) out.push(TOPICS[i]);
    return out;
  }

  function submit() {
    var mail = sheet.querySelector('#kpnEmail');
    var ok = sheet.querySelector('#kpnOk');
    var go = sheet.querySelector('#kpnGo');
    var email = String(mail.value || '').trim();
    if (!/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(email) || email.length > 254) { setMsg(T.errEmail); mail.focus(); return; }
    if (!ok.checked) { setMsg(T.errConsent); ok.focus(); return; }
    setMsg('');
    go.disabled = true;
    go.textContent = T.sending;
    var payload = {
      email: email,
      lang: LANG,
      source: SOURCE,
      consent: true,
      consent_ad: false,
      topics: topicsList(),
      consent_version: '2027-01-02.pet-nudge.v1'
    };
    ev('kp_nl_submit', { lang: LANG, topics: payload.topics.length });
    lsSet('email', email);
    var ctrl = null, to = 0;
    try {
      if (w.AbortController) { ctrl = new w.AbortController(); to = setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, 9000); }
    } catch (e) {}

    fetch(API + 'nl/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      credentials: 'omit',
      mode: 'cors',
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) { return { status: r.status, body: j }; });
    }).then(function (res) {
      if (to) clearTimeout(to);
      var b = res.body || {};
      if (res.status === 200 && b && b.ok) { done(); return; }
      if (b && b.error && b.error.code === 'INVALID_EMAIL') { fail(T.errEmail); return; }
      if (res.status === 404 || res.status === 410 || res.status >= 500 ||
          (b && b.error && (b.error.code === 'NOT_FOUND' || b.error.code === 'NOT_IMPLEMENTED'))) { fail(T.errSoon); return; }
      fail(T.errNet);
    }).catch(function () {
      if (to) clearTimeout(to);
      fail(T.errNet);
    });

    function fail(msg) {
      go.disabled = false;
      go.textContent = T.submit;
      setMsg(msg || T.errNet);
      ev('kp_nl_error', { lang: LANG });
    }
    function done() {
      state.submitted = true;
      lsSet('done', '1');
      lsSet('last', todayKey());
      var body = sheet.querySelector('#kpnBody');
      body.innerHTML =
        '<div class="kpn-h"><b>' + esc(T.doneTitle) + '</b>' +
        '<button type="button" class="kpn-sx" aria-label="' + esc(T.close) + '">&times;</button></div>' +
        '<div class="kpn-done"><p>' + esc(T.doneBody) + '</p><small>' + esc(T.doneNote) + '</small></div>' +
        '<button type="button" class="kpn-go" id="kpnClose2">' + esc(T.close) + '</button>';
      body.querySelector('.kpn-sx').addEventListener('click', close);
      body.querySelector('#kpnClose2').addEventListener('click', close);
      try { body.querySelector('#kpnClose2').focus(); } catch (e) {}
      ev('kp_nl_ok', { lang: LANG });
    }
  }

  /* ── 10. 자동 표시 예약 ─────────────────────────────────────────────── */
  function schedule() {
    build();
    if (state.timer) return;
    if (isAuto() && !FORCE) return;
    if (lsGet('done') === '1') return;
    if ((parseInt(lsGet('hide_until') || '0', 10) || 0) > nowMs()) return;
    if (lsGet('last') === todayKey() && !FORCE) return;
    state.timer = setTimeout(function () { state.timer = 0; autoShow(0); }, DELAY);
  }

  /* 자동 표시 직전 점검: 첫 방문 인사(#kpb-intro)나 개집 로딩처럼 잠깐 막힌 경우
     포기하지 않고 사라진 뒤 다시 시도한다(최대 12회 · 1.2초 간격). */
  function autoShow(n) {
    if (state.open || state.timer) return;
    if (!blockedNow() && houseEl()) { show(); return; }
    if ((n || 0) < 12 && lsGet('done') !== '1') {
      state.timer = setTimeout(function () { state.timer = 0; autoShow((n || 0) + 1); }, 1200);
    }
  }

  function boot() {
    injectCSS();
    build();
    schedule();
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();

  w.KPPetNudge = {
    __v: VERSION,
    lang: LANG,
    api: API,
    topics: TOPICS,
    lines: T.lines.slice(),
    show: function () { return show(false); },
    forceShow: function () { return show(true); },
    open: open,
    close: close,
    hide: hideForDays,
    reset: function () {
      ['hide_until', 'done', 'last', 'shown', 'email'].forEach(function (k) {
        try { w.localStorage.removeItem(LS + k); } catch (e) {}
      });
      picked = {};
      state.submitted = false;
      if (bubble) bubble.hidden = true;
      unspacer();
    },
    _pick: pickLine
  };
})(window, document);
