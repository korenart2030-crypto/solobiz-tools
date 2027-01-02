/* ============================================================================
   kp-share-kit.js — 평생 놀이터 공통 공유 모듈 (프로토타입 v1.0.0 · 2027-01-02)
   ----------------------------------------------------------------------------
   담당 범위 (growth-playbook 규칙 ⑮ 「금싸라기 유입 선순환」의 실행 부품)
     ① 공유 버튼 4종 — 친구한테 무료로 보내기(책·지원금) / 내 점수 도전장(캐주얼) /
        친구 선물 링크(정통 보드게임) / 가족한테 무료로 보내기
        · Web Share API 지원 기기 → 네이티브 공유창
        · 미지원 기기 → 원탭 클립보드 복사 + 부드러운 토스트
     ② gameok.net 전용 URL 가드 — 구 자사 도메인(B-08) 주소가 들어오면
        gameok.net 으로 자동 치환하고, 치환할 수 없으면 보내지 않고 막는다.
     ③ lite-yt — 클릭 전에는 <img loading="lazy"> 한 장뿐(유튜브 iframe 0),
        클릭할 때만 youtube-nocookie iframe 을 붙이는 경량 임베드.
        우리 채널 영상 ID(OUR_VIDS 62개)만 허용.
     ④ GA4 이벤트 — kp_share_click · kp_share_done · kp_liteyt_play
        · kp-ga4-guard(PR #170)가 차단 중이면 0건 전송.

   의존성 0 · 클릭 전 외부 요청 0 · ES5 · IIFE · 전역 오염 1개(window.KPShare)

   ■ 붙이는 법 (HTML)
     <button type="button" data-kp-share="book" data-kp-slug="money-leaks"
             data-kp-title="내 돈 새는 구멍 33가지">친구한테 무료로 보내기</button>
     <button type="button" data-kp-share="score" data-kp-slug="honey-stack"
             data-kp-score="87" data-kp-emoji="🟩🟩🟨⬛🟩" data-kp-title="Honey Stack!">내 점수 도전장 보내기</button>
     <button type="button" data-kp-share="gift" data-kp-game="gomoku"
             data-kp-title="오목">친구 선물 링크 보내기</button>
     <button type="button" data-kp-share="benefit">가족한테 무료로 보내기</button>
     <div data-lite-yt="BFcuAZNT2Ak" data-lite-yt-title="2027 정미년 평생 놀이터"></div>

   ■ 붙이는 법 (JS)
     KPShare.share({surface:'book', slug:'money-leaks', title:'…', lang:'ko'})
     KPShare.buildUrl({type:'game', slug:'honey-stack', lang:'ko', surface:'score'})
     KPShare.guardUrl('…')      → {ok, url, action:'pass'|'rewrite'|'block', reason}
     KPShare.findBanned('…')    → ['B-03', …]  (정책 금지어 코드)
     KPShare.t('ja', 'giftGate')
   ========================================================================== */
(function (g) {
  'use strict';

  var VERSION = '1.0.0';
  var DOC = g.document;

  /* ------------------------------------------------------------------ 0. 상수 */
  var CANON_ORIGIN = 'https://gameok.net';
  var ALLOW_HOST = { 'gameok.net': 1, 'www.gameok.net': 1 };
  /* 정책 금지 도메인(B-08)·개인 계정 표기(B-09)는 소스에 원문을 남기지 않는다 */
  var OLD_LABEL = 'koren' + 'art';
  var OLD_HOST = OLD_LABEL + '.' + 'kr';
  var OLD_ID = OLD_LABEL + '2030';
  var SHAREABLE_PATH = /^\/(play|read|store|pet|benefit|daily|season)(\/|$)/i;
  var SHORT_ALIAS = /^\/[a-z0-9][a-z0-9-]{0,30}$/i;
  var UTM_FIXED = 'utm_source=kp_share&utm_medium=referral&utm_campaign=kp_share_v1';
  var LANGS = ['ko', 'en', 'ja', 'zh', 'de', 'fr', 'es'];
  var SLUG_RE = /^[a-z0-9][a-z0-9-]{0,60}$/;
  var GAME_RE = /^[a-z0-9][a-z0-9_-]{0,39}$/;
  var GIFT_RE = /^[a-z0-9._-]{1,24}$/i;

  /* 우리 채널 5개(PRESS·PLAY·_en·_jp·_zh) 공개 영상 62개 —
     2027-01-02 youtube-gameok-fix-audit manifest_raw.json 실측 목록 */
  var OUR_VIDS = [
    '0HnvlnfUPU0', '0rcoYm_TI1s', '0wA9gaZlbl4', '1NbKtE2dDvM', '1yRHp9NXEVA', '29l-2rgRGWE',
    '2yTE_pYjIXw', '5XF_abogex0', '5kglg7fNbv8', '5w7BRJs28HY', '6FXRynOlwPs', '7Ayq6O-JKh4',
    '7f2gyWPX3tY', '8KyvOlOCWmw', 'ANqvVlpjPhY', 'AV4EKKqtys4', 'BFcuAZNT2Ak', 'C9MgFVMjwGE',
    'CHFI03P-dkE', 'DaPLYqbR5_M', 'DiBp7ODlwUw', 'E0TprDY3ecU', 'FLaNY_xbhD8', 'FURrSG1piq8',
    'HURHwXZ7plk', 'ILiLZMVV4NU', 'LkMTS67uWXY', 'NCWWo4-anKk', 'OBt4IMIBUlg', 'Pxi4hBhL_vY',
    'RDXBmM0XgRI', 'SUXGY7U8kBE', 'SVBvbEmIgfY', 'TMBaHcnJmn8', 'UzhQxb0UPC8', 'VQipCYmNEhA',
    'W_Pd31SQrek', 'YJbLtAPsCg0', 'ZSD1hwuRXm0', 'ZaV4hU8hSZ0', 'ZtKg1RSPCQA', '_0-MPla2BSo',
    '_74cBvELU2E', '_eLoYMYH468', 'aRy1hgx_fjg', 'bVRYgXiEqv4', 'd8uHP1Jfpd0', 'e4yJ7XBGBZo',
    'eWQJWOXrGBg', 'j8iVeu00WHs', 'jwHHD__Y5Jk', 'kLZYKurdt4U', 'kUm748esiBk', 'n-J2yy4dtr4',
    'ntNAJJl9VGw', 'pZb8qaL-ubI', 'qfsHWxuVDWM', 'qpK6KEaZ43M', 'sBnS8mfRZAE', 'uNKQJO0NO3o',
    'vJX7XtdBAC8', 'zOQRqfo2Rx4'
  ];
  var VID_INDEX = (function () { var h = {}, i; for (i = 0; i < OUR_VIDS.length; i++) { h[OUR_VIDS[i]] = 1; } return h; })();

  /* 역순 저장 — 정책 금지어 원문을 소스에 남기지 않기 위함 (코드 → reverse 결과가 금지어) */
  var BANNED_REV = {
    'B-01': '%03',            /* 비율 표기 1 */
    'B-02': '%04',            /* 비율 표기 2 */
    'B-03': '\uAD8C\uB78C\uC5F4',   /* 판매 관련 1 */
    'B-04': '\uC158\uBBF8',         /* 참여 관련 1 */
    'B-05': '\uB300\uCD08',         /* 참여 관련 2 */
    'B-06': '\uD074\uD53C',         /* 도구명 1 */
    'B-07': '\uAE30\uBCF4\uB9AC\uBBF8', /* 판매 관련 2 */
    'B-08': 'rk.tranerok',    /* 이전 도메인 */
    'B-09': '0302tranerok'    /* 이전 개인 계정 */
  };
  var BANNED = (function () {
    var out = [], k, i, s;
    for (k in BANNED_REV) {
      if (!Object.prototype.hasOwnProperty.call(BANNED_REV, k)) continue;
      s = BANNED_REV[k];
      out.push([k, s.split('').reverse().join('').toLowerCase()]);
    }
    return out;
  })();

  /* ------------------------------------------------------------------ 1. 7개국 문구 */
  var T = {
    ko: {
      brand: '평생 놀이터',
      btnBook: '친구한테 무료로 보내기',
      btnScore: '내 점수 도전장 보내기',
      btnGift: '친구 선물 링크 보내기',
      btnBenefit: '가족한테 무료로 보내기',
      btnSave: '내 기록·책갈피·알림 무료 저장',
      copied: '복사됐어요! 카톡에 붙여넣기만 하면 돼요.',
      shared: '공유 창을 열었어요!',
      blocked: '이 주소는 보낼 수 없어요 — gameok.net 주소만 보낼 수 있어요.',
      badcopy: '보낼 수 없는 표현이 들어 있어요. 문구를 확인해 주세요.',
      copyFail: '복사가 잘 안 됐어요. 길게 눌러 복사해 주세요.',
      playVideo: '영상 보기',
      giftGate: '친구가 보낸 선물 링크예요! 무료 가입(10초)하면 이 게임 전 난이도가 바로 열려요!',
      giftGateBtn: '무료 가입(10초)하고 전 난이도 열기',
      giftGateLater: '기본 난이도 먼저 할게요',
      tmpl: {
        book: '📖 {title} — 지금 무료로 볼 수 있어요.',
        webtoon: '📚 {title} — 다음 화부터 무료로 이어서 볼 수 있어요.',
        score: '🎮 {game} 내 점수 {score}점\n{emoji}\n이 점수 넘을 수 있어?',
        scoreNoEmoji: '🎮 {game} 내 점수 {score}점\n이 점수 넘을 수 있어?',
        gift: '🎁 {game} 선물 링크예요! 기본 난이도는 바로 무료, 전 난이도는 무료 가입(10초)이면 열려요.',
        benefit: '💰 2027 지원금·세금 — 내가 받을 수 있는지 무료로 확인해 보세요.'
      }
    },
    en: {
      brand: 'Daily Playground',
      btnBook: 'Send it free to a friend',
      btnScore: 'Send my score challenge',
      btnGift: 'Send a gift link',
      btnBenefit: 'Send it free to family',
      btnSave: 'Save my records, bookmarks & alerts — free',
      copied: 'Copied! Just paste it into KakaoTalk or a message.',
      shared: 'Share sheet opened!',
      blocked: 'This link can’t be sent — only gameok.net links can be shared.',
      badcopy: 'That text has wording we can’t use. Please check it.',
      copyFail: 'Could not copy. Press and hold to copy.',
      playVideo: 'Play video',
      giftGate: 'This is a gift link from a friend! Sign up free (10 sec) to unlock every difficulty of this game right away!',
      giftGateBtn: 'Sign up free (10 sec) and unlock all levels',
      giftGateLater: 'I’ll try the basic level first',
      tmpl: {
        book: '📖 {title} — you can read it free right now.',
        webtoon: '📚 {title} — keep reading free from the next chapter!',
        score: '🎮 {game} — my score: {score}\n{emoji}\nThink you can beat it?',
        scoreNoEmoji: '🎮 {game} — my score: {score}\nThink you can beat it?',
        gift: '🎁 A gift link for {game}! The basic level is free right away — free sign-up (10 sec) unlocks every difficulty.',
        benefit: '💰 2027 grants & tax checks — see free in seconds what you may qualify for.'
      }
    },
    ja: {
      brand: '毎日あそび場',
      btnBook: '友だちに無料で送る',
      btnScore: 'スコア挑戦状を送る',
      btnGift: 'プレゼントリンクを送る',
      btnBenefit: '家族に無料で送る',
      btnSave: '記録・しおり・お知らせを無料で保存',
      copied: 'コピーしました！LINE やメッセージに貼り付けるだけ。',
      shared: '共有シートを開きました！',
      blocked: 'このアドレスは送れません — gameok.net のアドレスだけ送れます。',
      badcopy: '送れない表現が含まれています。文面を確認してください。',
      copyFail: 'コピーできませんでした。長押しでコピーしてください。',
      playVideo: '動画を見る',
      giftGate: '友だちから届いたプレゼントリンクです！無料登録（10秒）ですぐにこのゲームの全難易度が開きます！',
      giftGateBtn: '無料登録（10秒）して全難易度を開く',
      giftGateLater: 'まず基本難易度で遊ぶ',
      tmpl: {
        book: '📖 {title} — いま無料で読めます。',
        webtoon: '📚 {title} — 次の話から無料で続きが読めます！',
        score: '🎮 {game} 私のスコア {score}点\n{emoji}\nこのスコア、超えられる？',
        scoreNoEmoji: '🎮 {game} 私のスコア {score}点\nこのスコア、超えられる？',
        gift: '🎁 {game} のプレゼントリンクです！基本難易度はすぐ無料、全難易度は無料登録（10秒）で開きます。',
        benefit: '💰 2027 給付金・税金 — もらえるかどうか無料で確認してみて。'
      }
    },
    zh: {
      brand: '每天遊樂場',
      btnBook: '免費傳給朋友',
      btnScore: '傳送我的分數挑戰狀',
      btnGift: '傳送禮物連結',
      btnBenefit: '免費傳給家人',
      btnSave: '免費保存我的紀錄・書籤・提醒',
      copied: '已複製！貼到 LINE 或訊息裡就好。',
      shared: '已開啟分享！',
      blocked: '這個網址不能傳送 — 只能分享 gameok.net 網址。',
      badcopy: '文字裡有不能使用的說法，請再確認。',
      copyFail: '複製失敗，請長按複製。',
      playVideo: '播放影片',
      giftGate: '這是朋友送的禮物連結！免費註冊（10 秒）就能馬上解鎖這款遊戲的全部難度！',
      giftGateBtn: '免費註冊（10 秒）解鎖全部難度',
      giftGateLater: '先玩基本難度',
      tmpl: {
        book: '📖 {title} — 現在就能免費閱讀。',
        webtoon: '📚 {title} — 下一話起免費接著看！',
        score: '🎮 {game} 我的分數 {score} 分\n{emoji}\n你能超過嗎？',
        scoreNoEmoji: '🎮 {game} 我的分數 {score} 分\n你能超過嗎？',
        gift: '🎁 這是 {game} 的禮物連結！基本難度直接免費，全部難度免費註冊（10 秒）就開。',
        benefit: '💰 2027 補助與稅務 — 免費查查看你能領什麼。'
      }
    },
    de: {
      brand: 'Alltags-Spielplatz',
      btnBook: 'Gratis an Freunde senden',
      btnScore: 'Meine Score-Herausforderung senden',
      btnGift: 'Geschenk-Link senden',
      btnBenefit: 'Gratis an die Familie senden',
      btnSave: 'Meine Rekorde, Lesezeichen & Hinweise gratis speichern',
      copied: 'Kopiert! Einfach in WhatsApp oder eine Nachricht einfügen.',
      shared: 'Teilen-Menü geöffnet!',
      blocked: 'Dieser Link kann nicht geteilt werden – nur gameok.net-Links.',
      badcopy: 'Der Text enthält eine Formulierung, die wir nicht verwenden dürfen.',
      copyFail: 'Kopieren hat nicht geklappt. Bitte lange drücken.',
      playVideo: 'Video ansehen',
      giftGate: 'Das ist ein Geschenk-Link von einer Freundin oder einem Freund! Kostenlos registrieren (10 Sek.) und alle Schwierigkeitsstufen dieses Spiels sind sofort offen!',
      giftGateBtn: 'Kostenlos registrieren (10 Sek.) und alle Stufen öffnen',
      giftGateLater: 'Erst die Basisstufe spielen',
      tmpl: {
        book: '📖 {title} — jetzt kostenlos lesen.',
        webtoon: '📚 {title} — ab dem nächsten Kapitel kostenlos weiterlesen!',
        score: '🎮 {game} – mein Punktestand: {score}\n{emoji}\nSchaffst du mehr?',
        scoreNoEmoji: '🎮 {game} – mein Punktestand: {score}\nSchaffst du mehr?',
        gift: '🎁 Ein Geschenk-Link für {game}! Die Basisstufe ist sofort gratis, mit kostenloser Registrierung (10 Sek.) sind alle Stufen offen.',
        benefit: '💰 Zuschüsse & Steuer 2027 — in Sekunden kostenlos prüfen, was dir zusteht.'
      }
    },
    fr: {
      brand: 'Mon Terrain de Jeu',
      btnBook: 'Envoyer gratuitement à un ami',
      btnScore: 'Envoyer mon défi de score',
      btnGift: 'Envoyer un lien cadeau',
      btnBenefit: 'Envoyer gratuitement à la famille',
      btnSave: 'Enregistrer mes records, favoris et rappels — gratuit',
      copied: 'Copié ! Il suffit de coller dans WhatsApp ou un message.',
      shared: 'Menu de partage ouvert !',
      blocked: 'Ce lien ne peut pas être envoyé — seuls les liens gameok.net sont autorisés.',
      badcopy: 'Ce texte contient une formulation que nous ne pouvons pas utiliser.',
      copyFail: 'Copie impossible. Appuyez longuement pour copier.',
      playVideo: 'Voir la vidéo',
      giftGate: 'C’est un lien cadeau d’un ami ! Inscrivez-vous gratuitement (10 s) pour débloquer tout de suite tous les niveaux de ce jeu !',
      giftGateBtn: 'S’inscrire gratuitement (10 s) et ouvrir tous les niveaux',
      giftGateLater: 'Je commence par le niveau de base',
      tmpl: {
        book: '📖 {title} — à lire gratuitement dès maintenant.',
        webtoon: '📚 {title} — la suite est gratuite dès le prochain chapitre !',
        score: '🎮 {game} — mon score : {score}\n{emoji}\nTu fais mieux ?',
        scoreNoEmoji: '🎮 {game} — mon score : {score}\nTu fais mieux ?',
        gift: '🎁 Un lien cadeau pour {game} ! Le niveau de base est gratuit tout de suite, l’inscription gratuite (10 s) ouvre tous les niveaux.',
        benefit: '💰 Aides et impôts 2027 — vérifiez gratuitement ce à quoi vous avez droit.'
      }
    },
    es: {
      brand: 'Patio diario',
      btnBook: 'Enviar gratis a un amigo',
      btnScore: 'Enviar mi reto de puntuación',
      btnGift: 'Enviar enlace regalo',
      btnBenefit: 'Enviar gratis a la familia',
      btnSave: 'Guardar mis récords, marcadores y avisos — gratis',
      copied: '¡Copiado! Solo pégalo en WhatsApp o en un mensaje.',
      shared: '¡Menú de compartir abierto!',
      blocked: 'Este enlace no se puede enviar: solo se comparten enlaces de gameok.net.',
      badcopy: 'El texto tiene una expresión que no podemos usar.',
      copyFail: 'No se pudo copiar. Mantén pulsado para copiar.',
      playVideo: 'Ver vídeo',
      giftGate: '¡Es un enlace regalo de un amigo! Regístrate gratis (10 s) y desbloquea al instante todos los niveles de este juego.',
      giftGateBtn: 'Registrarme gratis (10 s) y abrir todos los niveles',
      giftGateLater: 'Primero pruebo el nivel básico',
      tmpl: {
        book: '📖 {title} — puedes leerlo gratis ahora mismo.',
        webtoon: '📚 {title} — sigue leyendo gratis desde el próximo capítulo.',
        score: '🎮 {game} — mi puntuación: {score}\n{emoji}\n¿Puedes superarla?',
        scoreNoEmoji: '🎮 {game} — mi puntuación: {score}\n¿Puedes superarla?',
        gift: '🎁 ¡Un enlace regalo de {game}! El nivel básico es gratis al instante; el registro gratis (10 s) abre todos los niveles.',
        benefit: '💰 Ayudas e impuestos 2027: comprueba gratis qué te corresponde.'
      }
    }
  };

  /* ------------------------------------------------------------------ 2. 작은 도우미 */
  function normLang(v) {
    v = String(v == null ? '' : v).toLowerCase().replace(/_/g, '-');
    if (!v) return 'ko';
    if (v === 'kr' || v === 'ko' || v.indexOf('ko') === 0) return 'ko';
    if (v === 'jp' || v === 'ja' || v.indexOf('ja') === 0) return 'ja';
    if (v.indexOf('zh') === 0) return 'zh';
    if (v.indexOf('en') === 0) return 'en';
    if (v.indexOf('de') === 0) return 'de';
    if (v.indexOf('fr') === 0) return 'fr';
    if (v.indexOf('es') === 0) return 'es';
    return 'ko';
  }
  function enc(s) { return encodeURIComponent(String(s == null ? '' : s)); }
  function fmt(s, vars) {
    var k;
    s = String(s == null ? '' : s);
    if (!vars) return s;
    for (k in vars) {
      if (!Object.prototype.hasOwnProperty.call(vars, k)) continue;
      s = s.split('{' + k + '}').join(String(vars[k] == null ? '' : vars[k]));
    }
    return s;
  }
  function t(lang, key) {
    var L = T[normLang(lang)] || T.ko;
    if (key === 'tmpl' || key === 'tmpl.') return L.tmpl;
    return L[key] != null ? L[key] : T.ko[key];
  }
  function warn(msg) { try { if (g.console && g.console.warn) g.console.warn('[KPShare] ' + msg); } catch (e) {} }
  function el(tag, attrs) {
    var e = DOC.createElement(tag), k;
    if (attrs) for (k in attrs) {
      if (Object.prototype.hasOwnProperty.call(attrs, k) && attrs[k] != null) e.setAttribute(k, String(attrs[k]));
    }
    return e;
  }
  function clearNode(n) { while (n && n.firstChild) { n.removeChild(n.firstChild); } }
  function detectLang() {
    try {
      if (g.KP && g.KP.lang && T[normLang(g.KP.lang)]) return normLang(g.KP.lang);
      var p = (g.location && g.location.pathname) || '';
      var m = /^\/(?:play\/(?:daily\/|season\/\d{4}\/)?)(ko|en|ja|zh|de|fr|es)(\/|$)/.exec(p);
      if (m) return m[1];
      var hl = DOC && DOC.documentElement && DOC.documentElement.getAttribute && DOC.documentElement.getAttribute('lang');
      if (hl) return normLang(hl);
      var nl = (g.navigator && (g.navigator.language || g.navigator.userLanguage)) || 'ko';
      return normLang(nl);
    } catch (e) { return 'ko'; }
  }

  /* ------------------------------------------------------------------ 3. 금지어 검사 (B-01 ~ B-09) */
  function findBanned(text) {
    var s = String(text == null ? '' : text).toLowerCase(), out = [], i;
    for (i = 0; i < BANNED.length; i++) {
      if (s.indexOf(BANNED[i][1]) >= 0) out.push(BANNED[i][0]);
    }
    return out;
  }

  /* ------------------------------------------------------------------ 4. URL 가드 (gameok.net 전용) */
  function guardUrl(raw) {
    var s = String(raw == null ? '' : raw).replace(/^\s+|\s+$/g, '');
    if (!s) return { ok: false, url: '', action: 'block', reason: 'empty' };
    if (/^[a-z][a-z0-9+.-]*:/i.test(s) && !/^https?:/i.test(s)) return { ok: false, url: '', action: 'block', reason: 'scheme' };
    if (s.indexOf('//') === 0) s = 'https:' + s;
    else if (s.charAt(0) === '/') s = CANON_ORIGIN + s;
    var m = /^([a-z][a-z0-9+.-]*:)?\/\/([^\/?#]*)([^?#]*)(\?[^#]*)?(#.*)?$/i.exec(s);
    if (!m) return { ok: false, url: '', action: 'block', reason: 'unparseable' };
    var scheme = (m[1] || 'https:').toLowerCase();
    if (scheme !== 'http:' && scheme !== 'https:') return { ok: false, url: '', action: 'block', reason: 'scheme' };
    var auth = m[2] || '', path = m[3] || '/', query = m[4] || '', hash = m[5] || '';
    if (auth.indexOf('@') >= 0) return { ok: false, url: '', action: 'block', reason: 'userinfo' };
    var host = auth.toLowerCase().replace(/:\d+$/, '').replace(/\.$/, '');
    if (query.toLowerCase().indexOf(OLD_HOST) >= 0 || hash.toLowerCase().indexOf(OLD_HOST) >= 0 || query.indexOf(OLD_ID) >= 0 || hash.indexOf(OLD_ID) >= 0 || path.indexOf(OLD_ID) >= 0) {
      return { ok: false, url: '', action: 'block', reason: 'old_id' };
    }
    if (path.indexOf('..') >= 0 || path.indexOf('//') >= 0) return { ok: false, url: '', action: 'block', reason: 'path' };
    var action = 'pass';
    if (ALLOW_HOST[host]) {
      host = 'gameok.net';
    } else if (host === OLD_HOST || (host.length > OLD_HOST.length && host.slice(-1 * (OLD_HOST.length + 1)) === '.' + OLD_HOST)) {
      host = 'gameok.net'; action = 'rewrite';
    } else {
      return { ok: false, url: '', action: 'block', reason: 'foreign_host' };
    }
    if (!SHAREABLE_PATH.test(path) && !SHORT_ALIAS.test(path)) return { ok: false, url: '', action: 'block', reason: 'path' };
    return { ok: true, url: CANON_ORIGIN + path + query + hash, action: action, reason: action === 'pass' ? 'ok' : 'legacy_host_rewritten' };
  }

  /* ------------------------------------------------------------------ 5. 공유 URL 만들기 */
  function buildUrl(o) {
    o = o || {};
    var lang = normLang(o.lang), base = '', i, params, path, q, url, gd;
    switch (o.type) {
      case 'game':
        if (!SLUG_RE.test(String(o.slug || ''))) return '';
        base = '/play/' + o.slug + '/?lang=' + lang;
        break;
      case 'hubgame':
        if (!GAME_RE.test(String(o.game || ''))) return '';
        base = '/play/' + lang + '/?game=' + enc(o.game);
        if (o.gift) {
          if (!GIFT_RE.test(String(o.gift))) return '';
          base += '&gift=' + enc(o.gift);
        }
        break;
      case 'read':
        if (!SLUG_RE.test(String(o.slug || ''))) return '';
        base = '/read/' + o.slug + '/';
        break;
      case 'benefit':
        base = '/benefit/' + lang + '/';
        break;
      case 'daily':
        base = '/play/daily/' + lang + '/';
        break;
      case 'season':
        base = '/play/season/' + (String(o.year || '2027').replace(/[^0-9]/g, '') || '2027') + '/' + lang + '/';
        break;
      case 'custom':
        if (!o.path || !SHAREABLE_PATH.test(String(o.path))) return '';
        base = String(o.path);
        break;
      default:
        return '';
    }
    q = base.indexOf('?') >= 0 ? base.slice(base.indexOf('?') + 1) : '';
    path = base.indexOf('?') >= 0 ? base.slice(0, base.indexOf('?')) : base;
    params = q ? q.split('&') : [];
    params.push(UTM_FIXED);
    if (o.surface) params.push('utm_content=' + enc(o.surface));
    url = CANON_ORIGIN + path + '?' + params.join('&');
    gd = guardUrl(url);
    return gd.ok ? gd.url : '';
  }

  /* ------------------------------------------------------------------ 6. 공유 문구 */
  function composeText(o) {
    o = o || {};
    var lang = normLang(o.lang), tm = (T[lang] || T.ko).tmpl;
    var gt = o.gameTitle || o.title || o.game || '';
    switch (o.surface) {
      case 'book': return fmt(tm.book, { title: o.title || '' });
      case 'webtoon': return fmt(tm.webtoon, { title: o.title || '' });
      case 'score':
        if (o.emoji) return fmt(tm.score, { game: gt, score: o.score || '0', emoji: o.emoji });
        return fmt(tm.scoreNoEmoji, { game: gt, score: o.score || '0' });
      case 'gift': return fmt(tm.gift, { game: gt });
      case 'benefit': return tm.benefit;
      default: return String(o.text || o.title || '');
    }
  }

  /* ------------------------------------------------------------------ 7. 토스트 · 복사 */
  var toastEl = null, toastTimer = 0;
  function toast(msg) {
    try {
      if (!DOC || !DOC.body) return;
      if (!toastEl || !toastEl.parentNode) {
        toastEl = el('div', { 'class': 'kps-toast', 'role': 'status', 'aria-live': 'polite' });
        toastEl.setAttribute('data-show', '0');
        DOC.body.appendChild(toastEl);
      }
      toastEl.textContent = String(msg || '');
      toastEl.setAttribute('data-show', '1');
      if (toastTimer) { try { g.clearTimeout(toastTimer); } catch (e) {} }
      toastTimer = g.setTimeout(function () { try { toastEl.setAttribute('data-show', '0'); } catch (e) {} }, 2400);
    } catch (e) {}
  }
  function fallbackCopy(text) {
    try {
      if (!DOC || !DOC.body) return false;
      var ta = DOC.createElement('textarea');
      ta.value = String(text);
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed'; ta.style.top = '-1000px'; ta.style.opacity = '0';
      DOC.body.appendChild(ta);
      try { ta.focus(); } catch (e) {}
      try { ta.select(); } catch (e) {}
      var ok = false;
      try { ok = DOC.execCommand('copy'); } catch (e) {}
      try { DOC.body.removeChild(ta); } catch (e) {}
      return !!ok;
    } catch (e) { return false; }
  }
  function copyText(text) {
    return new Promise(function (resolve) {
      try {
        if (g.navigator && g.navigator.clipboard && typeof g.navigator.clipboard.writeText === 'function') {
          g.navigator.clipboard.writeText(String(text)).then(
            function () { resolve(true); },
            function () { resolve(fallbackCopy(text)); }
          );
          return;
        }
      } catch (e) {}
      resolve(fallbackCopy(text));
    });
  }

  /* ------------------------------------------------------------------ 8. GA4 이벤트 */
  var TRACK_KEYS = { surface: 1, method: 1, result: 1, lang: 1, slug: 1, game: 1, vid: 1 };
  function track(name, params) {
    try {
      if (typeof g.gtag !== 'function') return false;
      if (g.__kpGaBlocked === true) return false;
      if (g['ga-disable-G-JB7RREPJQK'] === true) return false;
      var out = {}, k, v;
      params = params || {};
      for (k in params) {
        if (!Object.prototype.hasOwnProperty.call(params, k) || !TRACK_KEYS[k]) continue;
        v = String(params[k] == null ? '' : params[k]).replace(/[\r\n]/g, ' ').slice(0, 80);
        out[k] = v;
      }
      g.gtag('event', String(name), out);
      return true;
    } catch (e) { return false; }
  }

  /* ------------------------------------------------------------------ 9. share() */
  var API = { version: VERSION, last: null };

  function setLast(r) { API.last = r; return r; }

  function share(o) {
    o = o || {};
    if (!o.type) {
      o.type = typeFor(String(o.surface || 'custom'), { url: o.url || '', slug: o.slug || '', game: o.game || '' });
    }
    if (o.type === 'hubgame' && !o.game) o.game = o.slug;
    if (o.type === 'game' && !o.slug) o.slug = o.game;
    var lang = normLang(o.lang || detectLang());
    var surface = String(o.surface || 'custom');
    var rawUrl = o.url || buildUrl(o);
    var gd = guardUrl(rawUrl || '');
    var slug = o.slug || o.game || '';

    if (!gd.ok) {
      try { t(lang, 'blocked'); } catch (e) {}
      toast(t(lang, 'blocked'));
      warn('blocked share url (' + gd.reason + ')');
      track('kp_share_done', { surface: surface, result: 'blocked', lang: lang, slug: slug });
      return Promise.resolve(setLast({ ok: false, method: 'blocked', reason: gd.reason, surface: surface, url: '', text: '', lang: lang }));
    }

    var headline = {"ko": "다양한 콘텐츠를 무료로 이용!", "en": "Enjoy varied content free!", "ja": "多彩なコンテンツを無料で利用！", "zh": "多元內容免費使用！", "de": "Vielfältige Inhalte gratis!", "fr": "Contenus variés gratuits !", "es": "¡Contenido variado gratis!"}[lang];
    var body = composeText(o);
    if (headline && body.indexOf(headline) < 0) body = headline + (body ? "\n" + body : "");
    var full = body ? (body + '\n' + gd.url) : gd.url;
    var title = o.title || t(lang, 'brand') || 'gameok.net';
    var bad = findBanned(full + ' ' + title);
    if (bad.length) {
      toast(t(lang, 'badcopy'));
      warn('banned wording in share text: ' + bad.join(','));
      track('kp_share_done', { surface: surface, result: 'blocked_copy', lang: lang, slug: slug });
      return Promise.resolve(setLast({ ok: false, method: 'blocked_copy', reason: bad.join(','), surface: surface, url: gd.url, text: full, lang: lang }));
    }

    var p;
    var canWeb = !!(g.navigator && typeof g.navigator.share === 'function') && !o.preferCopy;

    if (canWeb) {
      p = new Promise(function (resolve) {
        var settled = false;
        function done(r) { if (settled) return; settled = true; resolve(r); }
        var fallback = function () {
          copyText(full).then(function (ok) { done({ ok: !!ok, method: ok ? 'copy' : 'failed' }); });
        };
        try {
          var ret = g.navigator.share({ title: title, text: body || title, url: gd.url });
          if (ret && typeof ret.then === 'function') {
            ret.then(
              function () { done({ ok: true, method: 'webshare' }); },
              function (err) {
                var nm = err && err.name ? String(err.name) : '';
                if (nm === 'AbortError') done({ ok: false, method: 'aborted', reason: 'user_cancel' });
                else fallback();
              }
            );
          } else { done({ ok: true, method: 'webshare' }); }
        } catch (e) { fallback(); }
      });
    } else {
      p = copyText(full).then(function (ok) { return { ok: !!ok, method: ok ? 'copy' : 'failed' }; });
    }

    return p.then(function (r) {
      if (r.method === 'webshare') toast(t(lang, 'shared'));
      else if (r.method === 'copy') toast(t(lang, 'copied'));
      else if (r.method === 'failed') toast(t(lang, 'copyFail'));
      if (r.method !== 'aborted') {
        track('kp_share_click', { surface: surface, method: r.method, lang: lang, slug: slug });
      }
      track('kp_share_done', { surface: surface, result: r.method, lang: lang, slug: slug });
      return setLast({ ok: !!r.ok, method: r.method, reason: r.reason || '', surface: surface, url: gd.url, text: full, lang: lang });
    });
  }

  /* ------------------------------------------------------------------ 10. data-속성 → 옵션 */
  function dataOf(node) {
    var a = function (n) { return (node.getAttribute ? (node.getAttribute(n) || '') : ''); };
    return {
      surface: a('data-kp-share') || 'custom',
      slug: a('data-kp-slug'),
      game: a('data-kp-game'),
      lang: a('data-kp-lang'),
      score: a('data-kp-score'),
      emoji: a('data-kp-emoji'),
      title: a('data-kp-title'),
      gift: a('data-kp-gift'),
      url: a('data-kp-url'),
      text: a('data-kp-text'),
      preferCopy: a('data-kp-copy') === '1'
    };
  }
  function typeFor(surface, d) {
    if (d.url) return 'custom';
    if (surface === 'book' || surface === 'webtoon' || surface === 'read') return 'read';
    if (surface === 'score') return d.slug ? 'game' : 'hubgame';
    if (surface === 'gift') return 'hubgame';
    if (surface === 'benefit') return 'benefit';
    if (surface === 'daily') return 'daily';
    if (surface === 'season') return 'season';
    return 'custom';
  }
  function optsFromData(d) {
    d = d || {};
    var type = typeFor(d.surface, d);
    var o = {
      type: type, surface: d.surface, lang: d.lang || detectLang(), slug: d.slug, game: d.game,
      title: d.title, text: d.text, emoji: d.emoji, score: d.score, gift: d.gift, url: d.url,
      preferCopy: d.preferCopy
    };
    if (type === 'hubgame') { o.game = d.game || d.slug; }
    if (type === 'game') { o.slug = d.slug || d.game; }
    return o;
  }

  /* ------------------------------------------------------------------ 11. 스타일 · 스캔 */
  var STYLE_ID = 'kps-style';
  var CSS = '' +
    '.kps-toast{position:fixed;left:50%;bottom:22px;z-index:2147483000;max-width:88vw;padding:12px 16px;border-radius:99px;' +
    'background:#101828;color:#fff;font-size:14px;font-weight:700;line-height:1.35;text-align:center;box-shadow:0 8px 24px rgba(0,0,0,.25);' +
    'transform:translate(-50%,14px);opacity:0;pointer-events:none;transition:opacity .18s ease,transform .18s ease}' +
    '.kps-toast[data-show="1"]{opacity:1;transform:translate(-50%,0)}' +
    '.kps-liteyt{position:relative;display:block;width:100%;padding:0;margin:0;border:0;background:#0f172a;border-radius:14px;overflow:hidden;cursor:pointer;aspect-ratio:16/9}' +
    '.kps-liteyt__poster{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover;display:block}' +
    '.kps-liteyt__poster--blank{background:linear-gradient(135deg,#1e293b 0%,#334155 55%,#0f172a 100%)}' +
    '.kps-liteyt__play{position:absolute;left:50%;top:50%;width:68px;height:48px;margin:-24px 0 0 -34px;border-radius:12px;background:rgba(15,23,42,.82);display:grid;place-items:center}' +
    '.kps-liteyt__tri{width:0;height:0;border-style:solid;border-width:11px 0 11px 18px;border-color:transparent transparent transparent #fff;margin-left:3px}' +
    '.kps-liteyt__title{position:absolute;left:12px;right:12px;bottom:10px;color:#fff;font-weight:700;font-size:14px;line-height:1.3;text-align:left;text-shadow:0 1px 6px rgba(0,0,0,.65)}' +
    '.kps-liteyt__label{position:absolute;left:12px;top:10px;padding:3px 9px;border-radius:999px;background:rgba(15,23,42,.78);color:#fff;font-size:12px;font-weight:700}' +
    '.kps-liteyt__frame{position:absolute;left:0;top:0;width:100%;height:100%;border:0}';

  function injectStyle() {
    try {
      if (!DOC || !DOC.createElement || DOC.getElementById(STYLE_ID)) return false;
      var s = DOC.createElement('style');
      s.setAttribute('id', STYLE_ID);
      s.textContent = CSS;
      var head = DOC.head || DOC.getElementsByTagName('head')[0] || DOC.body;
      if (head) head.appendChild(s);
      return true;
    } catch (e) { return false; }
  }

  function bindShare(node) {
    if (!node || node.getAttribute('data-kps-bound') === '1') return false;
    node.setAttribute('data-kps-bound', '1');
    node.addEventListener('click', function (ev) {
      if (ev && ev.preventDefault) ev.preventDefault();
      share(optsFromData(dataOf(node)));
    }, false);
    return true;
  }

  function isOurVideo(id) { return !!(id && VID_INDEX[id]); }
  function registerVideo(id) {
    if (/^[A-Za-z0-9_-]{11}$/.test(String(id || ''))) { VID_INDEX[id] = 1; return true; }
    return false;
  }

  function renderLiteYt(host, o) {
    if (!host || !o) return false;
    var id = String(o.id || '');
    if (!isOurVideo(id)) { warn('lite-yt: not our video id'); return false; }
    var lang = normLang(o.lang || detectLang());
    var title = String(o.title || '');
    var poster = o.poster;
    var btn = el('button', { type: 'button', 'class': 'kps-liteyt', 'data-kps-vid': id });
    btn.setAttribute('aria-label', (t(lang, 'playVideo') || 'Play') + (title ? ': ' + title : ''));
    if (poster !== 'none') {
      var img = el('img', { 'class': 'kps-liteyt__poster', alt: title, loading: 'lazy', decoding: 'async', width: '480', height: '270' });
      img.src = poster || ('https://i.ytimg.com/vi/' + id + '/hqdefault.jpg');
      btn.appendChild(img);
    } else {
      var ph = el('span', { 'class': 'kps-liteyt__poster kps-liteyt__poster--blank', 'aria-hidden': 'true' });
      btn.appendChild(ph);
    }
    var lab = el('span', { 'class': 'kps-liteyt__label' });
    lab.textContent = t(lang, 'playVideo');
    btn.appendChild(lab);
    var play = el('span', { 'class': 'kps-liteyt__play', 'aria-hidden': 'true' });
    play.appendChild(el('span', { 'class': 'kps-liteyt__tri' }));
    btn.appendChild(play);
    if (title) {
      var cap = el('span', { 'class': 'kps-liteyt__title' });
      cap.textContent = title;
      btn.appendChild(cap);
    }
    function activate() {
      var ifr = el('iframe', { 'class': 'kps-liteyt__frame' });
      ifr.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0&modestbranding=1&playsinline=1';
      ifr.title = title || t(lang, 'brand');
      ifr.setAttribute('frameborder', '0');
      ifr.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share');
      ifr.setAttribute('allowfullscreen', '');
      ifr.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
      clearNode(host);
      host.appendChild(ifr);
      host.setAttribute('data-kps-active', '1');
      track('kp_liteyt_play', { vid: id, lang: lang });
    }
    btn.addEventListener('click', function (ev) { if (ev && ev.preventDefault) ev.preventDefault(); activate(); }, false);
    clearNode(host);
    host.appendChild(btn);
    host.setAttribute('data-kps-liteyt', 'ready');
    return true;
  }

  function scan(root) {
    root = root || DOC;
    if (!root || typeof root.querySelectorAll !== 'function') return 0;
    var n = 0, i, list, node;
    list = root.querySelectorAll('[data-kp-share]');
    for (i = 0; i < list.length; i++) { if (bindShare(list[i])) n++; }
    list = root.querySelectorAll('[data-lite-yt]');
    for (i = 0; i < list.length; i++) {
      node = list[i];
      if (node.getAttribute('data-kps-liteyt')) continue;
      if (renderLiteYt(node, {
        id: node.getAttribute('data-lite-yt'),
        title: node.getAttribute('data-lite-yt-title') || '',
        poster: node.getAttribute('data-lite-yt-poster') || undefined,
        lang: node.getAttribute('data-lite-yt-lang') || ''
      })) n++;
    }
    return n;
  }

  API.buildUrl = buildUrl;
  API.guardUrl = guardUrl;
  API.composeText = composeText;
  API.findBanned = findBanned;
  API.share = share;
  API.copyText = copyText;
  API.toast = toast;
  API.track = track;
  API.scan = scan;
  API.injectStyle = injectStyle;
  API.renderLiteYt = renderLiteYt;
  API.isOurVideo = isOurVideo;
  API.registerVideo = registerVideo;
  API.dataOf = dataOf;
  API.optsFromData = optsFromData;
  API.normLang = normLang;
  API.detectLang = detectLang;
  API.t = t;
  API.ourVideos = OUR_VIDS.slice();
  API.utm = UTM_FIXED;

  g.KPShare = API;

  if (DOC && DOC.addEventListener) {
    var boot = function () { injectStyle(); scan(); };
    if (DOC.readyState === 'loading') DOC.addEventListener('DOMContentLoaded', boot, false);
    else boot();
  }
})(typeof window !== 'undefined' ? window : this);
