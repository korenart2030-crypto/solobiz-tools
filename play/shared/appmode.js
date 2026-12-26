/* KORENART PLAY app=store 모드 (Google Play TWA 앱 전용) — 2026-12-21 r6
   · ?app=store 로 진입하면 sessionStorage/localStorage(kp_app_mode=store)에 유지되어
     다른 언어·하위 경로로 이동해도 앱 모드가 계속 유지된다.
   · 앱 모드(r6) 정책 — Google Play 전체이용가(GRAC 포함 전 세계) 정식 출시용:
       1) 모의 도박·카지노·사행성으로 분류될 수 있는 게임(화투·맞고·고스톱·섯다·포커·블랙잭·바카라·마작·하나후다)을
          목록·검색·추천·하던게임·AI 바로가기·상세·게임뷰에서 완전히 숨긴다.
       2) 인게임 화폐(냥) 배팅·충전 모달·🔥 실전 큰판(천만냥방)을 모두 숨기고 순수 무료 AI 대전만 유지한다.
       3) 외부 결제·구독·유료 스토어 유도·설치 배너·책 열람권 표시를 모두 숨긴다.
       4) 화투/맞고/포커/마작/카지노 문구가 남지 않도록 보이는 문구·제목·분류 라벨을 보드·퍼즐·두뇌 게임용으로 바꾼다.
   · 일반 웹 접속(app=store 없음)에서는 아무것도 바뀌지 않는다. */
(function () {
  'use strict';
  var KEY = 'kp_app_mode';
  var q = null;
  try { q = new URLSearchParams(location.search); } catch (e) {}
  var appParam = q ? (q.get('app') || '') : '';
  // Preserve app restrictions when storage is read-only. Never discard an unverified copy.
  function storeMode(storageName) {
    var storage, legacy = 'gameok' + '_app_mode', previous = false;
    try {
      storage = window[storageName];
      previous = storage.getItem(legacy) === 'store';
      if (previous || appParam === 'store') {
        if (storage.getItem(KEY) !== 'store') storage.setItem(KEY, 'store');
        if (previous && storage.getItem(KEY) === 'store') storage.removeItem(legacy);
      }
      if (appParam === 'web' || appParam === '0') storage.removeItem(KEY);
      return storage.getItem(KEY) === 'store' || previous;
    } catch (_) { return previous; }
  }
  var sessionStore = storeMode('sessionStorage');
  var localStore = storeMode('localStorage');
  var active = appParam === 'store' || (appParam !== 'web' && appParam !== '0' && (sessionStore || localStore));
  window.KP_APP_MODE = active;
  if (!active) return;

  try { document.documentElement.setAttribute('data-app-mode', 'store'); } catch (e) {}
  try { window.KORENART_SUBSCRIBE_URL = ''; } catch (e) {}

  /* ---------- 1) 앱 모드에서 완전히 숨기는 게임 (모의 도박·카지노·화투·마작류) ---------- */
  var BLOCK = {
    hwatu: 1, seotda: 1, blackjack: 1, poker5: 1, baccarat: 1, mahjong: 1, hanafuda: 1, twmahjong: 1, bingo: 1
  };
  var BLOCK_IDS = Object.keys(BLOCK);
  function isBlocked(id) { return !!BLOCK[String(id || '')]; }

  /* ---------- 2) 앱 모드 분류 라벨 (화투·카지노 문구 제거) ---------- */
  var CAT_LABEL = {
    ko: { card: '카드 게임' },
    en: { card: 'Card Games' },
    ja: { card: 'カードゲーム' },
    zh: { card: '紙牌遊戲' },
    de: { card: 'Kartenspiele' },
    fr: { card: 'Jeux de cartes' },
    es: { card: 'Juegos de cartas' }
  };
  function catLabel(cat, lang) {
    var L = CAT_LABEL[lang] || CAT_LABEL.ko;
    return L[cat] || '';
  }

  /* ---------- 3) 앱 모드 문구·제목 (현지어별) ---------- */
  var APPM_TXT = {
    ko: {
      title: '무료 게임·퍼즐 놀이터 | 장기·바둑·오목·윷놀이·스도쿠·낱말 퍼즐 | 무료 이용',
      desc: '어르신도 한눈에 보는 한국 장기, 바둑·오목, 윷놀이, 스도쿠·가로세로 낱말 퍼즐, 숫자야구, 퍼즐까지 무료로 즐기는 놀이터. 매일 바뀌는 ‘오늘의 1문제’와 1분 진단 퀴즈도 있어요.',
      heroSub: '한국 장기·바둑·오목·윷놀이, 스도쿠·가로세로 낱말 퍼즐, 숫자야구, 체스·쇼기까지 한곳에서. 회원가입도 결제도 없이 무료로, 1단계부터 차근차근 즐겨 보세요.',
      chip2: '장기·바둑·오목·윷놀이',
      connect2Ico: '🧩',
      connect2Title: '사천성 (짝 맞추기)',
      connect2Desc: '같은 그림 패 두 장을 두 번 이하로 꺾어 이어 없애요. 6×4부터 10×8까지 16단계.'
    },
    en: {
      title: 'Free Games & Puzzles Playground | Chess, Solitaire, Reversi, Sudoku, Crossword | 100% Free',
      desc: 'Play free with free trial: chess, checkers, Klondike Solitaire, reversi, connect 4, yacht dice, a 5-letter word puzzle and sudoku — plus a new Daily Challenge question every midnight and 1-minute mini quizzes. Easy stages from Stage 1, right in your phone browser.',
      heroSub: 'Klondike Solitaire, Chess, Checkers, Yacht dice, Reversi, Connect 4, our 5-letter word puzzle, Crossword and Sudoku — plus a new Daily Challenge question every midnight and 1-minute mini quizzes. No sign-up, no payment, free, gentle stages starting from Stage 1.',
      chip2: 'Solitaire · Chess · Sudoku',
      connect2Ico: '🧩',
      connect2Title: 'Onet Connect (Tile Pairs)',
      connect2Desc: 'Link two matching tiles with at most two turns. 16 stages from 6×4 up to 10×8.'
    },
    ja: {
      title: '無料ゲーム・パズル広場 | 将棋・囲碁・五目並べ・オセロ・数独・クロスワード | 無料で体験',
      desc: '無料で体験、お年寄りもひと目でわかる大きな画面の広場。将棋・五目並べ・入門碁・オセロ・クロスワード・数独、そして毎日0時に変わる「今日の1問」デイリーチャレンジと1分ミニ診断。',
      heroSub: '将棋・囲碁・五目並べ・オセロ・数独・クロスワードをはじめ、おなじみの遊びを人気順に。会員登録も支払いもなし、無料でステージ1から少しずつ楽しめます。',
      chip2: '将棋・囲碁・五目並べ・オセロ',
      connect2Ico: '🧩',
      connect2Title: '二角取り（牌合わせ）',
      connect2Desc: '同じ牌を2回まで曲がる道でつないで消そう。6×4から10×8まで16ステージ。'
    },
    zh: {
      title: '免費遊戲·益智樂園 | 象棋·圍棋·五子棋·數獨·接龍·成語填字 | 免費體驗 免費',
      desc: '免費體驗 免費、大字牌面長輩一眼看懂的遊戲樂園：五子棋、象棋、成語填字、數獨、接龍，還有每天午夜換一題的「今日一題」每日挑戰與 1 分鐘免費測驗。',
      heroSub: '象棋、圍棋、五子棋、數獨、接龍、成語填字，還有每天午夜換一題的「今日一題」與 1 分鐘免費測驗。免費體驗、免付款、免費，人氣遊戲從第 1 關慢慢玩。',
      chip2: '象棋・圍棋・五子棋・接龍',
      connect2Ico: '🧩',
      connect2Title: '連連看（配對消除）',
      connect2Desc: '把兩張相同牌用不超過兩次轉彎的路線連起來消除。6×4 到 10×8 共 16 關。'
    },
    de: {
      title: "Kostenlose Spiele & Rätsel | Schach, Solitär, Reversi, Sudoku, Kreuzworträtsel | gratis",
      desc: "kostenlos kostenlos testen spielen: Schach, Dame, Klondike-Solitär, Reversi, Vier gewinnt, Yacht-Würfelspiel, Sudoku und ein 5-Buchstaben-Worträtsel – dazu jeden Tag eine neue Frage des Tages. Leichte Stufen ab Stufe 1, direkt im Browser.",
      heroSub: "Klondike-Solitär, Schach, Dame, Yacht-Würfelspiel, Reversi, Vier gewinnt, 5-Buchstaben-Worträtsel, Kreuzworträtsel und Sudoku – dazu jeden Tag eine neue Frage des Tages. Keine Anmeldung, keine Bezahlung, gratis, sanfte Stufen ab Stufe 1.",
      chip2: "Solitär · Schach · Sudoku",
      connect2Ico: "🧩",
      connect2Title: "Onet – Paare verbinden",
      connect2Desc: "Verbinde zwei gleiche Felder mit höchstens zwei Kurven. 16 Stufen von 6×4 bis 10×8."
    },
    fr: {
      title: "Jeux et casse-tête gratuits | Échecs, Solitaire, Reversi, Sudoku, Mots croisés | gratuit",
      desc: "Jouez gratuitement essai gratuit : échecs, dames, Solitaire Klondike, Reversi, Puissance 4, Yacht aux dés, sudoku et un mot mystère de 5 lettres – plus une nouvelle question du jour chaque matin. Des niveaux faciles dès le niveau 1, dans votre navigateur.",
      heroSub: "Solitaire Klondike, échecs, dames, Yacht aux dés, Reversi, Puissance 4, mot mystère de 5 lettres, mots croisés et sudoku – plus une nouvelle question du jour chaque matin. Sans inscription, sans paiement, gratuit, des niveaux doux dès le niveau 1.",
      chip2: "Solitaire · Échecs · Sudoku",
      connect2Ico: "🧩",
      connect2Title: "Onet – associer les paires",
      connect2Desc: "Reliez deux tuiles identiques avec deux virages au plus. 16 niveaux de 6×4 à 10×8."
    },
    es: {
      title: "Juegos y acertijos gratis | Ajedrez, Solitario, Reversi, Sudoku, Crucigrama | gratis",
      desc: "Juega gratis prueba gratis: ajedrez, damas, Solitario Klondike, Reversi, Conecta 4, Yate con dados, sudoku y una palabra misteriosa de 5 letras – además de una nueva pregunta del día cada mañana. Niveles fáciles desde el nivel 1, en tu navegador.",
      heroSub: "Solitario Klondike, ajedrez, damas, Yate con dados, Reversi, Conecta 4, palabra misteriosa de 5 letras, crucigrama y sudoku – además de una nueva pregunta del día cada mañana. Sin registro, sin pago, gratis, niveles suaves desde el nivel 1.",
      chip2: "Solitario · Ajedrez · Sudoku",
      connect2Ico: "🧩",
      connect2Title: "Onet – unir parejas",
      connect2Desc: "Une dos fichas iguales con como máximo dos giros. 16 niveles de 6×4 a 10×8."
    }
  };

  /* 앱 모드 번역 덮어쓰기 (KP.t / KP.u 가 core.js 에서 읽는다) */
  window.GAMEOK_APPM_T = {
    ko: {
      appFreeRefill: '',
      freeMapNote: '🎮 모든 게임 무료 이용 · 광고와 함께 무료로 즐겨요',
      nyangTrialNote: '',
      bigRule1: ''
    },
    en: {
      appFreeRefill: '',
      freeMapNote: '🎮 All games free trial · enjoy free with ads',
      nyangTrialNote: '',
      bigRule1: ''
    },
    ja: {
      appFreeRefill: '',
      freeMapNote: '🎮 すべてのゲーム無料で体験・広告つきで無料で遊べます',
      nyangTrialNote: '',
      bigRule1: ''
    },
    zh: {
      appFreeRefill: '',
      freeMapNote: '🎮 所有遊戲免費體驗 免費 · 看廣告免費玩',
      nyangTrialNote: '',
      bigRule1: ''
    },
    de: {
      appFreeRefill: '',
      freeMapNote: '🎮 Alle Spiele kostenlos kostenlos testen · gratis mit Werbung spielen',
      nyangTrialNote: '',
      bigRule1: ''
    },
    fr: {
      appFreeRefill: '',
      freeMapNote: '🎮 Tous les jeux gratuits essai gratuit · jouez gratuitement avec publicités',
      nyangTrialNote: '',
      bigRule1: ''
    },
    es: {
      appFreeRefill: '',
      freeMapNote: '🎮 Todos los juegos gratis prueba gratis · juega gratis con anuncios',
      nyangTrialNote: '',
      bigRule1: ''
    }
  };
  window.GAMEOK_APPM_UXT = {
    ko: { guideBig: '' },
    en: { guideBig: '' },
    ja: { guideBig: '' },
    zh: { guideBig: '' },
    de: { guideBig: '' },
    fr: { guideBig: '' },
    es: { guideBig: '' }
  };

  /* 깜빡임 방지 — 앱 모드에서 숨길 것은 즉시 CSS 로 차단 */
  var HIDE_SEL = [
    '#hub-library', '#tktbtn', '#gv-library', '#gv-tickets', '#pwa-install-btn', '.topnav__install',
    '.gd-link--lib', '.gd-tickets', '.gd-gcard--duel', '.gd-gcard--big', '.rvhost', '#hub-reviews', '#gv-reviews',
    '.freemap__card--book', '.adfree', '.affslot', '.sf-credit',
    '.sf-adfree', '.sf-links a[href*="korenart.kr/store"]',
    '[data-vip-sub]', '[data-vip-badge]', '[data-vip-link]', '#kp-vip-banner', '[data-hub-big]',
    '[data-allin-sub]', '[data-allin-ticket]', '[data-allin-books]', '[data-nyang-exchange]',
    '[data-nyang-bal]', '[data-big-open]', '[data-big-modal]', '[data-big-picker]', '[data-allin-modal]',
    '[data-big-bar]', '.roombar__note', '.nyangline', '.nyangbadge',
    '[data-pwa-reward]', '[data-ticket-grant]', '[data-ticket-flash]',
    '.ticketpwa', '.ticketchip', '.ticketbox', '.roommodal__vip', '.vipstrip', '.bookcta',
    '[data-duel-start]', '[data-duel-bar]', '.duelwait', '[data-duel-join]',
    /* 🔮 사주·운세 진입점 — 운세 페이지의 외부 상담·스토어 링크가 Play 앱 모드에 노출되지 않게 숨김 */
    '#hub-cat-fortune', '.fortune-slim', '[data-fortune-entry]', '.xstrip', '[data-xentry]', '.ksm-bar', '.ksm-overlay', '.kptabs'
  ];
  BLOCK_IDS.forEach(function (id) {
    HIDE_SEL.push('.gcard[data-game="' + id + '"]');
    HIDE_SEL.push('.aistrip__btn[data-ai-open="' + id + '"]');
  });
  try {
    var st = document.createElement('style');
    st.id = 'gameok-appmode-css';
    st.textContent = 'html[data-app-mode="store"] ' + HIDE_SEL.join(',\nhtml[data-app-mode="store"] ') + ' { display: none !important; }';
    (document.head || document.documentElement).appendChild(st);
  } catch (e) {}

  function curLang() {
    var h = String(document.documentElement.getAttribute('lang') || 'ko').toLowerCase();
    if (/^en/.test(h)) return 'en';
    if (/^ja/.test(h)) return 'ja';
    if (/^zh/.test(h)) return 'zh';
    if (/^de/.test(h)) return 'de';
    if (/^fr/.test(h)) return 'fr';
    if (/^es/.test(h)) return 'es';
    return /^ko/.test(h) ? 'ko' : 'ko';
  }

  /* 언어 전환 링크에도 app=store 유지 */
  function fixLangLinks() {
    if (!active) return;
    try {
      var as = document.querySelectorAll('a[data-set-lang]');
      for (var i = 0; i < as.length; i++) {
        var a = as[i], href = a.getAttribute('href') || '';
        if (!href || href.charAt(0) === '#') continue;
        if (/[?&]app=store(&|$)/.test(href)) continue;
        a.setAttribute('href', href + (href.indexOf('?') >= 0 ? '&' : '?') + 'app=store');
      }
    } catch (e) {}
  }

  function swapCarbon(node, text) { if (node && text) node.textContent = text; }

  /* 앱 모드에서 금지 게임·모의 도박·냥 배팅·외부 결제 요소를 DOM 에서도 제거 */
  function cleanDom() {
    if (!active) return;
    try {
      var L = curLang();
      var T = APPM_TXT[L] || APPM_TXT.ko;

      /* ① 금지 게임 카드·AI 바로가기 제거 (목록·검색·추천·분류 집계에서 빠짐) */
      var selBlock = [];
      BLOCK_IDS.forEach(function (id) {
        selBlock.push('.gcard[data-game="' + id + '"]');
        selBlock.push('.gcard[data-card-id="' + id + '"]');
        selBlock.push('.aistrip__btn[data-ai-open="' + id + '"]');
        selBlock.push('[data-game="' + id + '"]');
      });
      var bl = document.querySelectorAll(selBlock.join(','));
      for (var b = 0; b < bl.length; b++) { if (bl[b].parentNode) bl[b].parentNode.removeChild(bl[b]); }

      /* ② 외부 결제·구독·설치·열람권 요소 제거 */
      var rem = ['hub-library', 'tktbtn', 'gv-library', 'gv-tickets', 'pwa-install-btn', 'kp-vip-banner', 'hub-reviews', 'gv-reviews', 'hub-cat-fortune'];
      for (var i = 0; i < rem.length; i++) {
        var el = document.getElementById(rem[i]);
        if (el && el.parentNode) el.parentNode.removeChild(el);
      }
      var sel = [
        '.fortune-slim', '[data-fortune-entry]', '.xstrip', '[data-xentry]',
        '.freemap__card--book', '.adfree', '.affslot', '.gd-link--lib', '.gd-tickets', '.gd-gcard--duel', '.gd-gcard--big',
        '.sf-adfree', '.sf-credit', '.sf-links a[href*="korenart.kr/store"]',
        '[data-vip-sub]', '[data-vip-badge]', '[data-vip-link]', '[data-hub-big]',
        '[data-allin-sub]', '[data-allin-ticket]', '[data-allin-books]', '[data-nyang-exchange]',
        '[data-nyang-bal]', '[data-big-open]', '[data-big-modal]', '[data-big-picker]', '[data-allin-modal]',
        '[data-big-bar]', '.roombar__note', '.nyangline',
        '[data-pwa-reward]', '[data-ticket-grant]', '[data-ticket-flash]', '[data-ticket-count]', '[data-library-link]',
        '.ticketpwa', '.ticketchip', '.ticketbox', '.roommodal__vip', '.vipstrip', '.bookcta',
        '[data-duel-start]', '[data-duel-bar]', '.duelwait', '[data-duel-join]', '#kp-return-bar', '.ksm-bar', '.ksm-overlay', '.kptabs'
      ];
      var nodes = document.querySelectorAll(sel.join(','));
      for (var j = 0; j < nodes.length; j++) { if (nodes[j].parentNode) nodes[j].parentNode.removeChild(nodes[j]); }
      /* 남아 있는 외부 결제·구독 링크(그로블·korenart 스토어)도 제거 */
      var links = document.querySelectorAll('a[href*="korenart.kr/store"], a[href*="groble.im"]');
      for (var k = 0; k < links.length; k++) { if (links[k].parentNode) links[k].parentNode.removeChild(links[k]); }

      /* ③ 보이는 문구·제목·메타를 전체이용가 보드·퍼즐 문구로 교체 */
      try { document.title = T.title; } catch (e) {}
      var md = document.querySelector('meta[name="description"]'); if (md) md.setAttribute('content', T.desc);
      var ogt = document.querySelector('meta[property="og:title"]'); if (ogt) ogt.setAttribute('content', T.title);
      var ogd = document.querySelector('meta[property="og:description"]'); if (ogd) ogd.setAttribute('content', T.desc);
      swapCarbon(document.querySelector('.hero__sub'), T.heroSub);
      var chips = document.querySelectorAll('.hero__chips .hero__chip');
      if (chips && chips.length > 1) chips[1].textContent = T.chip2;

      /* 분류 탭 라벨(화투·카드·마작 → 카드 게임) */
      var cb = document.querySelector('#hub-cats [data-hub-cat="card"]');
      if (cb) {
        var lbl = catLabel('card', L);
        for (var c1 = 0; c1 < cb.childNodes.length; c1++) {
          if (cb.childNodes[c1].nodeType === 3 && String(cb.childNodes[c1].nodeValue || '').trim()) { cb.childNodes[c1].nodeValue = lbl + ' '; break; }
        }
      }

      /* 사천성(connect2) — 마작패 표기 제거 */
      var c2 = document.querySelector('#hub-games-grid [data-game="connect2"]');
      if (c2) {
        var c2i = c2.querySelector('.gcard__ico'); if (c2i) c2i.textContent = T.connect2Ico;
        var c2t = c2.querySelector('.gcard__title'); if (c2t) c2t.textContent = T.connect2Title;
        var c2d = c2.querySelector('.gcard__desc'); if (c2d) c2d.textContent = T.connect2Desc;
      }

      /* 무료 이용 한눈에 보기 문구 — 게임 전용으로 */
      var note = document.querySelector('.freemap__note');
      if (note && window.GAMEOK_APPM_T) {
        var tr = window.GAMEOK_APPM_T[L] || window.GAMEOK_APPM_T.ko;
        if (tr && tr.freeMapNote) note.textContent = tr.freeMapNote;
      }
      fixLangLinks();
    } catch (e) {}
  }

  window.GameokApp = {
    active: true, KEY: KEY, BLOCK_IDS: BLOCK_IDS, isBlocked: isBlocked, catLabel: catLabel,
    fixLangLinks: fixLangLinks, cleanDom: cleanDom
  };
  try {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', cleanDom);
    else cleanDom();
  } catch (e) {}
  setTimeout(cleanDom, 300);
  setTimeout(cleanDom, 1200);
})();
