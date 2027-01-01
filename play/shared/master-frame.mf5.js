(function(){var key='korenart_ref_v1',code=(new URLSearchParams(location.search).get('ref')||'').trim().toUpperCase();if(!/^[A-Z0-9-]{4,20}$/.test(code)||code==='FRIEND')code='';try{if(code)localStorage.setItem(key,JSON.stringify({code:code,at:Date.now()}))}catch(_){}window.KPInviteCode=function(){try{var o=JSON.parse(localStorage.getItem(key)||'null');return o&&Date.now()-o.at<7200000&&/^[A-Z0-9-]{4,20}$/.test(o.code)&&o.code!=='FRIEND'?o.code:''}catch(_){return code}}})();
/* ============================================================
   KORENART PRESS · GAMEOK — 통합 마스터 프레임 (공용 헤더) 2026-12-22
   korenart.kr · gameok.net · korenart.kr/play/ 1픽셀 쌍둥이 헤더
     Row1  KP 배지 + KORENART PRESS  |  한국어 · English · 日本語 · 中文 · 🌐 기타 ▾ (Deutsch·Français·Español)
     Row2  [ 📚 책·웹툰 ] [ 🎮 게임 ] [ 🔮 사주·운세 ]  (머무는 탭만 남색 #10368B + 흰 굵은 글씨)
     Row3  비로그인: 로그인 · 무료 등록 · 📱 시작 화면  /  로그인: 🎫 열람권 N장 · 내 구독/계정 · 로그아웃 · 📱 시작 화면
   · 📱 시작 화면 팝업: 📚 책·웹툰 먼저 열기 / 🎮 게임 먼저 열기 / 🔮 사주·운세 먼저 열기 + 📲 바탕화면에 바로가기 추가
     (standalone 앱이면 '바탕화면에 바로가기 추가' 자동 숨김)
   · 시작 화면 선택은 localStorage(korenart_start_screen_v1) + URL ?start= + 도메인 간 동기화(iframe) 로 통일
   · 책 리더(/read/)에는 마운트하지 않는다 (본문 화면 내부 제외)
   ============================================================ */
(function () {
  'use strict';
  /* 2026-12-22 — 설치 프롬프트(beforeinstallprompt)를 놓치지 않도록 스크립트 최상단에서 즉시 리스너 등록.
     어느 스크립트(pwa.js 등)보다 먼저 걸려도 window.__kpDeferredPrompt 에 보관해 설치 버튼에서 바로 prompt() 한다. */
  try {
    if (!('__kpDeferredPrompt' in window)) window.__kpDeferredPrompt = null;
    window.addEventListener('beforeinstallprompt', function (e) {
      try { e.preventDefault(); } catch (e1) {}
      window.__kpDeferredPrompt = e;
    });
    window.addEventListener('appinstalled', function () { window.__kpDeferredPrompt = null; try { localStorage.setItem('kp_pwa_installed_v1', '1'); } catch (e2) {} try { if (typeof window.__mpfApplyInstall === 'function') window.__mpfApplyInstall(); } catch (e3) {} });
  } catch (e0) {}
  if (window.KORENART_MASTER_FRAME) return;
  try {
    if (document.documentElement.getAttribute('data-app-mode') === 'store' || window.GAMEOK_APP_MODE === true) return;
  } catch (e) {}
  var path = String(location.pathname || '/');
  if (/^\/read(\/|$)/.test(path)) return;
  if (window.__mpfSkip === true) return;

  var HOST = String(location.hostname || '').toLowerCase();
  var IS_GAMEOK = /(^|\.)gameok\.net$/.test(HOST);
  var IS_PLAY = /^\/play(\/|$)/.test(path);
  var KA = 'https://' + 'korenart' + '.kr';
  var GK = 'https://' + 'gameok' + '.net';
  var K_START = 'korenart_start_screen_v1';
  var K_FROMAPP = 'korenart_from_app_v1';
  var VERSION = '2026-12-23ui2';
  /* 2026-12-22 — 기기·브라우저 판별 (설치 버튼: 안드로이드 비크롬 → intent:// 로 크롬 자동 실행) */
  var UA = '';
  try { UA = navigator.userAgent || ''; } catch (e0) {}
  var IS_ANDROID = /Android/i.test(UA);
  var IS_INAPP_UA = /SamsungBrowser|NAVER|KAKAOTALK|Daum|Instagram|FBAN|FBAV|Line|wv\)/i.test(UA);
  var IS_ANDROID_NONCHROME = IS_ANDROID && (!/Chrome\/\d+/i.test(UA) || IS_INAPP_UA);
  /* 2026-12-22 — 단일 도메인(korenart.kr) 무주소창 통합 PWA: ?install=1 로 들어오면 설치 모달을 바로 연다 */
  var INSTALL_INTENT = /(?:[?&])install=1(?:&|$)/.test(location.search || '');
  function normStartVal(v) { return v === 'game' ? 'play' : v; }

  /* ---------- i18n (7개국) ---------- */
  var L = {
    ko: { more: '🌐 기타', login: '로그인', signup: '무료 등록', logout: '로그아웃', myacct: '내 구독/계정',
      tickets: '🎫 {N}장', vip: '👑 VIP 무제한', start: '📱 시작 화면 설정', installGo: '잠시 후 통합 앱 설치 화면으로 이동합니다.',
      tabs: ['📚 책·웹툰', '🎮 게임', '🔮 사주·운세', '🛍 쇼핑'], tabsAria: ['책·웹툰 보기', '게임 놀이터', '사주·운세 보기', '쇼핑 보기'],
      startTitle: '📱 앱 시작 화면 설정', startSub: '홈 화면 앱을 열 때 어느 화면을 먼저 보여 줄지 고르세요. 언제든 바꿀 수 있습니다.',
      optStore: ['📚 책·웹툰 먼저 열기', '전자책·수험서·웹툰·웹툴'], optPlay: ['🎮 게임 먼저 열기', '무료 게임 100종 놀이터'], optFortune: ['🔮 사주·운세 먼저 열기', '사주·타로·두뇌 나이·지원금'],
      openNow: '지금 바로 열기 →', setThis: '이걸로 설정', current: '✓ 지금 설정됨',
      saved: '✓ 저장되었습니다 — 다음에 앱을 열 때 이 화면으로 시작합니다.', note: '앱(홈 화면 바로가기)을 새로 열 때 적용됩니다. 지금 열려 있는 화면은 그대로예요.',
      install: '📲 바탕화면에 바로가기 추가', installNote: '바탕화면에 바로가기를 추가하면 주소창 없이 넓게 쓸 수 있어요. 이미 추가했다면 이 버튼은 보이지 않습니다.',
      guide: '크롬 메뉴(⋮) → ‘앱 설치’ 또는 ‘홈 화면에 추가’를 누르면 바탕화면에 바로가기가 생깁니다. 아이폰 사파리는 아래 공유 버튼 → ‘홈 화면에 추가’를 누르세요.', close: '닫기', reinstallHint: '아이콘을 지우셨다면 여기서 다시 설치' },
    en: { more: '🌐 More', login: 'Log in', signup: 'Free sign-up', logout: 'Log out', myacct: 'My plan',
      tickets: '🎫 {N}', vip: '👑 VIP Unlimited', start: '📱 Start Screen Settings', installGo: 'Opening the app install screen…',
      tabs: ['📚 Books·Webtoons', '🎮 Games', '🔮 Astrology', '🛍 Shop'], tabsAria: ['Books & webtoons', 'Games', 'Astrology & birth chart', 'Shop & picks'],
      startTitle: '📱 App start screen', startSub: 'Choose which screen opens first when you launch the home-screen app. You can change it anytime.',
      optStore: ['📚 Books & webtoons first', 'E-books, exam prep, webtoons, web tools'], optPlay: ['🎮 Games first', '100 free games playground'], optFortune: ['🔮 Astrology first', 'Birth chart, tarot, brain age, benefits'],
      openNow: 'Open now →', setThis: 'Use this', current: '✓ Currently set',
      saved: '✓ Saved — the app will open on this screen next time.', note: 'Applies next time you open the home-screen app. Your current screen stays as it is.',
      install: '📲 Add shortcut to Home screen', installNote: 'Add it to your Home screen for a wider view without the address bar. If already added, this button is hidden.',
      guide: 'In Chrome, tap menu (⋮) → “Install app” or “Add to Home screen”. On iPhone Safari, tap Share → “Add to Home Screen”.', close: 'Close', reinstallHint: 'Deleted the icon? Reinstall here' },
    ja: { more: '🌐 その他', login: 'ログイン', signup: '無料登録', logout: 'ログアウト', myacct: 'マイページ',
      tickets: '🎫 {N}枚', vip: '👑 VIP 無制限', start: '📱 起動画面の設定', installGo: '統合アプリのインストール画面へ移動します。',
      tabs: ['📚 本・漫画', '🎮 ゲーム', '🔮 占い・運勢', '🛍 ショッピング'], tabsAria: ['本・漫画（ウェブトゥーン）', 'ゲーム', '占い・運勢', 'ショッピング'],
      startTitle: '📱 アプリの起動画面', startSub: 'ホーム画面のアプリを開いたときに、最初に表示する画面を選べます。いつでも変更できます。',
      optStore: ['📚 本・ウェブトゥーンを先に開く', '電子書籍・問題集・ウェブトゥーン・Webツール'], optPlay: ['🎮 ゲームを先に開く', '無料ゲーム100種の広場'], optFortune: ['🔮 占い・運勢を先に開く', '四柱・タロット・脳年齢・支援金'],
      openNow: '今すぐ開く →', setThis: 'これに設定', current: '✓ 現在の設定',
      saved: '✓ 保存しました — 次にアプリを開くとこの画面から始まります。', note: 'ホーム画面のアプリを次に開いたときから適用されます。今表示中の画面はそのままです。',
      install: '📲 ホーム画面にショートカットを追加', installNote: 'ホーム画面に追加すると、アドレスバーなしの広い画面で使えます。追加済みならこのボタンは表示されません。',
      guide: 'Chrome はメニュー(⋮) →「アプリをインストール」または「ホーム画面に追加」。iPhone Safari は共有ボタン →「ホーム画面に追加」を押してください。', close: '閉じる', reinstallHint: 'アイコンを削除した方はこちらから再インストール' },
    zh: { more: '🌐 其他', login: '登入', signup: '免費註冊', logout: '登出', myacct: '我的訂閱・帳戶',
      tickets: '🎫 {N}張', vip: '👑 VIP 無限', start: '📱 啟動畫面設定', installGo: '正在前往 整合應用程式安裝畫面…',
      tabs: ['📚 書籍・條漫', '🎮 遊戲', '🔮 命理・運勢', '🛍 購物'], tabsAria: ['書籍・條漫', '遊戲', '命理・運勢', '購物'],
      startTitle: '📱 應用程式啟動畫面', startSub: '選擇從主畫面開啟應用程式時，先顯示哪個畫面。隨時都能更改。',
      optStore: ['📚 先開書籍・條漫', '電子書・考試教材・條漫・網頁工具'], optPlay: ['🎮 先開遊戲', '100 款免費遊戲樂園'], optFortune: ['🔮 先開命理・運勢', '四柱・塔羅・腦齡・補助金'],
      openNow: '立即開啟 →', setThis: '設為這個', current: '✓ 目前設定',
      saved: '✓ 已儲存 — 下次開啟應用程式時會從這個畫面開始。', note: '從下次開啟主畫面應用程式起生效。目前畫面不會改變。',
      install: '📲 加到主畫面捷徑', installNote: '加到主畫面後，沒有網址列，畫面更寬敞。若已加入，此按鈕不會顯示。',
      guide: 'Chrome 請點選單(⋮) →「安裝應用程式」或「加到主畫面」。iPhone Safari 請點分享 →「加到主畫面」。', close: '關閉', reinstallHint: '刪除了圖示嗎？到這裡重新安裝' },
    de: { more: '🌐 Weitere', login: 'Anmelden', signup: 'Kostenlos anmelden', logout: 'Abmelden', myacct: 'Abo / Konto',
      tickets: '🎫 {N}', vip: '👑 VIP Unbegrenzt', start: '📱 Startbildschirm', installGo: 'Sie werden zum Installationsbildschirm der App weitergeleitet …',
      tabs: ['📚 Bücher·Comics', '🎮 Spiele', '🔮 Astrologie', '🛍 Shopping'], tabsAria: ['Bücher & Comics (Webtoons)', 'Spiele', 'Astrologie', 'Shopping & Angebote'],
      startTitle: '📱 Startbildschirm der App', startSub: 'Wählen Sie, welcher Bildschirm beim Öffnen der Homescreen-App zuerst erscheint. Jederzeit änderbar.',
      optStore: ['📚 Zuerst Bücher & Webtoons', 'E-Books, Prüfungsvorbereitung, Webtoons, Web-Tools'], optPlay: ['🎮 Zuerst Spiele', 'Spielplatz mit 100 kostenlosen Spielen'], optFortune: ['🔮 Zuerst Astrologie', 'Geburtshoroskop, Tarot, Gehirnalter, Förderungen'],
      openNow: 'Jetzt öffnen →', setThis: 'So einstellen', current: '✓ Aktuell eingestellt',
      saved: '✓ Gespeichert — die App startet nächstes Mal mit diesem Bildschirm.', note: 'Gilt beim nächsten Öffnen der Homescreen-App. Der aktuelle Bildschirm bleibt unverändert.',
      install: '📲 Zum Startbildschirm hinzufügen', installNote: 'Als Startbildschirm-Verknüpfung nutzen Sie die App ohne Adressleiste. Wenn bereits hinzugefügt, wird dieser Knopf ausgeblendet.',
      guide: 'In Chrome: Menü (⋮) → „App installieren“ oder „Zum Startbildschirm hinzufügen“. Auf dem iPhone in Safari: Teilen → „Zum Home-Bildschirm“.', close: 'Schließen', reinstallHint: 'Symbol gelöscht? Hier neu installieren' },
    fr: { more: '🌐 Autres', login: 'Connexion', signup: 'Inscription gratuite', logout: 'Déconnexion', myacct: 'Mon compte',
      tickets: '🎫 {N}', vip: '👑 VIP Illimité', start: "📱 Écran de démarrage", installGo: "Ouverture de l'écran d'installation de l'app …",
      tabs: ['📚 Livres·Webtoons', '🎮 Jeux', '🔮 Thème astral', '🛍 Boutique'], tabsAria: ['Livres & webtoons', 'Jeux', 'Thème astral', 'Boutique'],
      startTitle: "📱 Écran de démarrage de l'app", startSub: "Choisissez l'écran affiché en premier à l'ouverture de l'app depuis l'écran d'accueil. Modifiable à tout moment.",
      optStore: ["📚 Livres et webtoons d'abord", 'ebooks, préparation d’examens, webtoons, outils web'], optPlay: ['🎮 Jeux d’abord', '100 jeux gratuits'], optFortune: ['🔮 Thème astral d’abord', 'Thème astral, tarot, âge cérébral, aides'],
      openNow: 'Ouvrir maintenant →', setThis: 'Choisir', current: '✓ Défini actuellement',
      saved: "✓ Enregistré — l'app s'ouvrira sur cet écran la prochaine fois.", note: "S'applique à la prochaine ouverture de l'app depuis l'écran d'accueil. L'écran actuel ne change pas.",
      install: "📲 Ajouter à l'écran d'accueil", installNote: "Ajoutez-le à l'écran d'accueil pour profiter d'un écran plus large, sans barre d'adresse. S'il est déjà ajouté, ce bouton reste masqué.",
      guide: "Dans Chrome : menu (⋮) → « Installer l'application » ou « Ajouter à l'écran d'accueil ». Sur iPhone Safari : Partager → « Sur l'écran d'accueil ».", close: 'Fermer', reinstallHint: 'Icône supprimée ? Réinstaller ici' },
    es: { more: '🌐 Otros', login: 'Iniciar sesión', signup: 'Registro gratis', logout: 'Cerrar sesión', myacct: 'Mi cuenta',
      tickets: '🎫 {N}', vip: '👑 VIP Ilimitado', start: '📱 Pantalla de inicio', installGo: 'Abriendo la pantalla de instalación de la app …',
      tabs: ['📚 Libros·Webtoons', '🎮 Juegos', '🔮 Astrología', '🛍 Tienda'], tabsAria: ['Libros & webtoons', 'Juegos', 'Astrología', 'Tienda'],
      startTitle: '📱 Pantalla de inicio de la app', startSub: 'Elige qué pantalla se muestra primero al abrir la app desde la pantalla principal. Puedes cambiarla cuando quieras.',
      optStore: ['📚 Primero libros y webtoons', 'ebooks, guías de examen, webtoons, herramientas web'], optPlay: ['🎮 Primero juegos', '100 juegos gratis'], optFortune: ['🔮 Primero astrología', 'Carta natal, tarot, edad cerebral, ayudas'],
      openNow: 'Abrir ahora →', setThis: 'Usar esta', current: '✓ Configurado ahora',
      saved: '✓ Guardado — la app se abrirá en esta pantalla la próxima vez.', note: 'Se aplica la próxima vez que abras la app desde la pantalla principal. La pantalla actual no cambia.',
      install: '📲 Añadir a pantalla de inicio', installNote: 'Añádelo a la pantalla de inicio para usar la app sin barra de direcciones. Si ya está añadido, este botón no se muestra.',
      guide: 'En Chrome: menú (⋮) → «Instalar aplicación» o «Añadir a pantalla de inicio». En iPhone Safari: Compartir → «Añadir a pantalla de inicio».', close: 'Cerrar', reinstallHint: '¿Borraste el icono? Instalar de nuevo aquí' }
  };
  var LANGS = ['ko', 'en', 'ja', 'zh', 'de', 'fr', 'es'];
  var MAIN4 = ['ko', 'en', 'ja', 'zh'];
  var NATIVE = { ko: '한국어', en: 'English', ja: '日本語', zh: '中文', de: 'Deutsch', fr: 'Français', es: 'Español' };
  /* 2026-12-24 #66002 — 재설치 라벨·2단계 설치 안내 문구 (7개국) */
  var INSTALL_X = {"ko": {"reinstallHint": "아이콘을 지웠다면 다시 추가하는 방법", "guideTitle": "바탕화면에 바로가기 추가하는 방법 (3단계)", "gStep1": "오른쪽 위 ⋮ 메뉴 누르기", "gStep2": "‘홈 화면에 추가’ 또는 ‘앱 설치’ 누르기", "gIphone": "아이폰 사파리: 아래 공유 버튼(□↑) → ‘홈 화면에 추가’", "gWhy": "크롬은 설치 팝업을 이미 한 번 닫았거나 이미 설치된 상태면 자동 팝업을 다시 띄우지 않아요. 그래서 위 메뉴에서 직접 추가해야 합니다.", "gStep0": "먼저 Chrome 브라우저로 열어 주세요", "gStep0sub": "인앱 브라우저라면 ⋮ → 다른 브라우저로 열기", "gStep3": "‘추가’를 누르면 끝!"}, "en": {"reinstallHint": "Deleted the icon? How to add it again", "guideTitle": "How to add the Home screen shortcut (3 steps)", "gStep1": "Tap the ⋮ menu (top right)", "gStep2": "Tap “Add to Home screen” or “Install app”", "gIphone": "iPhone Safari: Share button (□↑) → “Add to Home Screen”", "gWhy": "Chrome won’t show the install popup again once you’ve dismissed it or the app is already installed — so add it manually from the menu above.", "gStep0": "First, open this page in Chrome", "gStep0sub": "In an in-app browser: ⋮ → Open in browser", "gStep3": "Tap “Add” — done!"}, "ja": {"reinstallHint": "アイコンを削除した方は再追加の方法", "guideTitle": "ホーム画面にショートカットを追加する方法（3ステップ）", "gStep1": "右上の ⋮ メニューを押す", "gStep2": "「ホーム画面に追加」または「アプリをインストール」を押す", "gIphone": "iPhone Safari：共有ボタン（□↑）→「ホーム画面に追加」", "gWhy": "Chrome はインストールのポップアップを一度閉じた後や、すでにインストール済みの場合は自動で再表示しません。上のメニューから直接追加してください。", "gStep0": "まず Chrome ブラウザで開いてください", "gStep0sub": "アプリ内ブラウザの場合は ⋮ →「他のブラウザで開く」", "gStep3": "「追加」を押せば完了！"}, "zh": {"reinstallHint": "刪除了圖示嗎？再次加入的方法", "guideTitle": "如何加到主畫面捷徑（3 步驟）", "gStep1": "點右上角 ⋮ 選單", "gStep2": "點「加到主畫面」或「安裝應用程式」", "gIphone": "iPhone Safari：分享按鈕（□↑）→「加到主畫面」", "gWhy": "Chrome 在您關閉過安裝提示或已安裝時，不會再次自動顯示提示，請從上方選單手動加入。", "gStep0": "請先用 Chrome 瀏覽器開啟", "gStep0sub": "在 App 內建瀏覽器時：⋮ →「在其他瀏覽器開啟」", "gStep3": "點「新增」即完成！"}, "de": {"reinstallHint": "Symbol gelöscht? So fügen Sie es wieder hinzu", "guideTitle": "Startbildschirm-Verknüpfung hinzufügen (3 Schritte)", "gStep1": "Oben rechts auf ⋮ tippen", "gStep2": "„Zum Startbildschirm hinzufügen“ oder „App installieren“ tippen", "gIphone": "iPhone Safari: Teilen-Button (□↑) → „Zum Home-Bildschirm“", "gWhy": "Chrome zeigt das Installations-Fenster nicht noch einmal, wenn Sie es schon geschlossen haben oder die App bereits installiert ist – fügen Sie sie daher manuell über das Menü oben hinzu.", "gStep0": "Bitte zuerst in Chrome öffnen", "gStep0sub": "Im In-App-Browser: ⋮ → Im Browser öffnen", "gStep3": "„Hinzufügen“ tippen – fertig!"}, "fr": {"reinstallHint": "Icône supprimée ? Comment l’ajouter à nouveau", "guideTitle": "Ajouter le raccourci à l’écran d’accueil (3 étapes)", "gStep1": "Touchez le menu ⋮ (en haut à droite)", "gStep2": "Touchez « Ajouter à l’écran d’accueil » ou « Installer l’application »", "gIphone": "iPhone Safari : bouton Partager (□↑) → « Sur l’écran d’accueil »", "gWhy": "Chrome n’affiche plus la fenêtre d’installation après l’avoir fermée ou si l’application est déjà installée — ajoutez-la manuellement via le menu ci-dessus.", "gStep0": "Ouvrez d’abord cette page dans Chrome", "gStep0sub": "Dans un navigateur intégré : ⋮ → Ouvrir dans le navigateur", "gStep3": "Touchez « Ajouter » — terminé !"}, "es": {"reinstallHint": "¿Borraste el icono? Cómo añadirlo de nuevo", "guideTitle": "Añadir el acceso a la pantalla de inicio (3 pasos)", "gStep1": "Pulsa el menú ⋮ (arriba a la derecha)", "gStep2": "Pulsa «Añadir a pantalla de inicio» o «Instalar aplicación»", "gIphone": "iPhone Safari: botón Compartir (□↑) → «Añadir a pantalla de inicio»", "gWhy": "Chrome no vuelve a mostrar la ventana de instalación si ya la cerraste o si la app ya está instalada: añádela manualmente desde el menú de arriba.", "gStep0": "Abre primero esta página en Chrome", "gStep0sub": "En un navegador integrado: ⋮ → Abrir en el navegador", "gStep3": "Pulsa «Añadir» — ¡listo!"}};
  LANGS.forEach(function (k) { if (L[k] && INSTALL_X[k]) for (var kk in INSTALL_X[k]) L[k][kk] = INSTALL_X[k][kk]; });

  /* 2026-12-23 — 탭·버튼 앞의 작은 장식 이모지(📚🎮🔮🌐📱🎫👑🛍️💬👤 등)는 표시에서만 제거(글자만 또렷하게). 기능 기호(→ ▾ ★ ✕)는 유지 */
  function stripIco(s) {
    return String(s == null ? '' : s).replace(/^[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{2190}-\u{21FF}\u{FE0F}\u{200D}]+\s*/u, '');
  }

  function normLang(v) {
    v = String(v || '').toLowerCase().replace(/_/g, '-');
    if (!v) return '';
    if (/^ko|^kr/.test(v)) return 'ko';
    if (/^ja|^jp/.test(v)) return 'ja';
    if (/^zh|^tw|^hk|^cn/.test(v)) return 'zh';
    if (/^en/.test(v)) return 'en';
    if (/^de/.test(v)) return 'de';
    if (/^fr/.test(v)) return 'fr';
    if (/^es/.test(v)) return 'es';
    return '';
  }
  /* 2026-12-23 u1 — P0 언어 고정: 현재 URL 경로 언어(/ko/ …)가 항상 1순위, 다음 <html lang>.
     ?lang= · localStorage(knplay_lang_v1) 는 경로에 언어가 없을 때만(루트) 참고한다.
     → 상단 언어 버튼을 누르기 전에는 어디로 가도 다른 언어로 바뀌지 않는다. */
  function detectLang() {
    var p = path.replace(/^\/play(?=\/)/, '');
    var m = p.match(/\/(ko|en|ja|zh|de|fr|es)(?:\/|\.|$)/i);
    if (m) return normLang(m[1]);
    var h = '';
    try { h = normLang(document.documentElement.getAttribute('lang') || document.documentElement.getAttribute('data-lang')); } catch (e) {}
    if (h) return h;
    var q = '';
    try { q = normLang(new URLSearchParams(location.search).get('lang')); } catch (e) {}
    if (q) return q;
    var st = '';
    try { st = normLang(localStorage.getItem('knplay_lang_v1')); } catch (e) {}
    if (st) return st;
    return 'en';
  }
  var LANG = detectLang();
  try { localStorage.setItem('knplay_lang_v1', LANG); } catch (e0) {}
  var T = L[LANG] || L.en;
  /* 2026-12-23 ui2 — 모바일 한 줄 헤더용 짧은 라벨(전체 라벨은 데스크톱·aria-label 에 유지) */
  var TS = {
    ko: { login: '로그인', signup: '가입', logout: '로그아웃', myacct: '내 계정', start: '앱 설정' },
    en: { login: 'Log in', signup: 'Sign up', logout: 'Log out', myacct: 'Account', start: 'Start' },
    ja: { login: 'ログイン', signup: '無料登録', logout: 'ログアウト', myacct: 'マイページ', start: '起動' },
    zh: { login: '登入', signup: '免費註冊', logout: '登出', myacct: '帳戶', start: '啟動' },
    de: { login: 'Login', signup: 'Registrieren', logout: 'Abmelden', myacct: 'Konto', start: 'Start' },
    fr: { login: 'Connexion', signup: 'Inscription', logout: 'Déconnexion', myacct: 'Compte', start: 'Démarrer' },
    es: { login: 'Entrar', signup: 'Registro', logout: 'Salir', myacct: 'Cuenta', start: 'Inicio' }
  };
  var TSX = TS[LANG] || TS.en;
  /* 2026-12-23 UX 감사 ①-4 — /store/{de,fr,es}/ 도 각자 있으므로 de·fr·es 를 en 으로 떨어뜨리지 않는다 (책 탭·브랜드·회원 링크·앱 시작 모두 현지 언어 유지) */
  var S4 = LANG;

  /* ---------- 페이지 종류 / 활성 탭 (2026-12-23 — pageshow·bfcache 복귀·popstate 때마다 location.pathname 기준으로 다시 계산) ---------- */
  function computePageInfo() {
    var pathNow = String(location.pathname || '/');
    var isPlayNow = /^\/play(\/|$)/.test(pathNow);
    var page = 'store', active = 'books';
    if (IS_GAMEOK || isPlayNow) {
      var p = pathNow.replace(/^\/play(?=\/)/, '');
      if (/^\/(fortune|tarot|brain|benefit)(\/|$)/.test(p)) {
        page = p.split('/')[1]; active = 'fortune';
      } else {
        page = 'hub'; active = 'games';
      }
    } else {
      if (/^\/store\/p\//.test(pathNow)) page = 'pdp';
      else if (/^\/store\/member/.test(pathNow)) page = 'member';
      else if (/^\/store\/guides/.test(pathNow)) page = 'guide';
      else if (/^\/store\/free/.test(pathNow)) page = 'free';
      else if (/^\/store\/samples/.test(pathNow)) page = 'samples';
      else if (/^\/store\//.test(pathNow)) page = 'store';
      else if (/^\/shop(\/|$)/.test(pathNow)) page = 'shop';
      else page = 'store';
      active = (page === 'shop') ? 'shop' : 'books';
    }
    return { page: page, active: active };
  }
  var PAGE_INFO = computePageInfo();
  var PAGE = PAGE_INFO.page;
  var ACTIVE = PAGE_INFO.active;
  /* location.pathname 으로 3탭 활성 빨간불을 다시 맞춘다 — pageshow(bfcache 포함)·popstate에서 호출 */
  function syncActiveTabs() {
    var inf = computePageInfo();
    PAGE = inf.page; ACTIVE = inf.active;
    try { document.documentElement.setAttribute('data-mpf-page', PAGE); } catch (e) {}
    var root = document.getElementById('mpf');
    if (root) { try { root.setAttribute('data-mpf-page', PAGE); } catch (e) {} }
    var tabs = document.querySelectorAll('#mpf-tabs .kptab[data-kptab]');
    for (var i = 0; i < tabs.length; i++) {
      var on = tabs[i].getAttribute('data-kptab') === ACTIVE;
      if (on) tabs[i].classList.add('kptab--on'); else tabs[i].classList.remove('kptab--on');
      if (on) tabs[i].setAttribute('aria-current', 'page'); else tabs[i].removeAttribute('aria-current');
    }
    try { if (window.KORENART_MASTER_FRAME) { window.KORENART_MASTER_FRAME.active = ACTIVE; window.KORENART_MASTER_FRAME.page = PAGE; } } catch (e) {}
  }

  function isStandalone() {
    try {
      var mq = window.matchMedia;
      if (mq && (mq('(display-mode: standalone)').matches || mq('(display-mode: fullscreen)').matches || mq('(display-mode: minimal-ui)').matches || mq('(display-mode: window-controls-overlay)').matches)) return true;
    } catch (e) {}
    try { if (navigator.standalone === true) return true; } catch (e) {}
    return false;
  }
  function fromAppUrl() {
    try {
      if (/(?:[?&])(?:app=1|fromapp=1|appmode=1)(?:&|$)/.test(location.search || '')) return true;
      if (/(?:^|#|&)app=1(?:&|$)/.test(location.hash || '')) return true;
    } catch (e) {}
    return false;
  }
  var STANDALONE = isStandalone();
  var INAPP = STANDALONE || fromAppUrl();
  if (fromAppUrl()) { try { sessionStorage.setItem(K_FROMAPP, '1'); } catch (e) {} }
  try { if (sessionStorage.getItem(K_FROMAPP) === '1' || sessionStorage.getItem('knplay_from_app_v1') === '1') INAPP = true; } catch (e) {}

  function lsGet(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  /* ---------- 외부(광고·제휴·AI) 링크 안전 처리 — 2026-12-22 PWA 버그 수정
     standalone 앱(바탕화면 설치)에서 외부 링크를 누르면 앱 창 자체가 외부 페이지로 바뀌고 닫으면 앱이 통째로 꺼지던 문제.
     STANDALONE 또는 ?app=1 모드에서는 외부 도메인(http/https, 현재 호스트·korenart.kr·gameok.net 이외) 링크를
     반드시 preventDefault + window.open(..., '_blank', 'noopener,noreferrer') 로 별도 창(외부 브라우저)에서 연다. */
  function isExternalHttpHref(a) {
    try {
      var raw = (a && a.getAttribute && (a.getAttribute('href') || '')) || '';
      if (!raw || raw.charAt(0) === '#' || /^(mailto:|tel:|sms:|javascript:|intent:)/i.test(raw)) return '';
      var u = new URL(raw, location.href);
      if (!/^https?:$/i.test(u.protocol)) return '';
      var h = String(u.hostname || '').toLowerCase();
      var cur = String(location.hostname || '').toLowerCase();
      if (h === cur) return '';
      if (/(^|\.)korenart\.kr$/.test(h) || /(^|\.)gameok\.net$/.test(h)) return '';
      return u.href;
    } catch (e) { return ''; }
  }
  function inStandaloneOrAppMode() {
    try {
      if (STANDALONE || INAPP || window.GAMEOK_APP_MODE === true) return true;
      if (/(?:[?&])(?:app=1|fromapp=1|appmode=1)(?:&|$)/.test(location.search || '')) return true;
      if (/(?:^|#|&)app=1(?:&|$)/.test(location.hash || '')) return true;
    } catch (e) {}
    return false;
  }
  /* 2026-12-23 #5 — 설치 앱(PWA)에서 자사(korenart.kr · gameok.net) 링크가 target="_blank" 로 새 창(앱 탭)을
     쌓아 '종료'를 눌러도 아래 창이 또 보이던 문제. 내부 링크는 항상 같은 창에서 이동한다(외부 제휴·결제·SNS만 _blank 유지). */
  function internalHrefOf(a) {
    try {
      var raw = (a && a.getAttribute && (a.getAttribute('href') || '')) || '';
      if (!raw || raw.charAt(0) === '#' || /^(mailto:|tel:|sms:|javascript:|intent:)/i.test(raw)) return '';
      var u = new URL(raw, location.href);
      if (!/^https?:$/i.test(u.protocol)) return '';
      var h = String(u.hostname || '').toLowerCase();
      if (/(^|\.)korenart\.kr$/.test(h) || /(^|\.)gameok\.net$/.test(h)) return u.href;
    } catch (e) {}
    return '';
  }
  function stripInternalBlankTargets(root) {
    try {
      var scope = root && root.querySelectorAll ? root : document;
      var els = scope.querySelectorAll('a[href][target]');
      for (var i = 0; i < els.length; i++) {
        var a = els[i];
        var tgt = String(a.getAttribute('target') || '').toLowerCase();
        if (tgt !== '_blank') continue;
        if (internalHrefOf(a)) a.removeAttribute('target');
      }
    } catch (e) {}
  }
  var BLANK_SEL = 'a[data-mz-pickle-link],a[data-mz-global-ai],a[data-pickle-link],a[data-global-ai]';
  function ensureBlankRel(a) {
    try {
      if (!a || !a.setAttribute) return;
      a.setAttribute('target', '_blank');
      var rel = String(a.getAttribute('rel') || '');
      if (!/(^|\s)noopener(\s|$)/i.test(rel)) rel = (rel ? rel + ' ' : '') + 'noopener';
      if (!/(^|\s)noreferrer(\s|$)/i.test(rel)) rel = (rel ? rel + ' ' : '') + 'noreferrer';
      a.setAttribute('rel', rel);
    } catch (e) {}
  }
  function hardenBlankLinks(root) {
    try {
      var scope = root && root.querySelectorAll ? root : document;
      var els = scope.querySelectorAll(BLANK_SEL);
      for (var i = 0; i < els.length; i++) ensureBlankRel(els[i]);
      stripInternalBlankTargets(scope);
    } catch (e) {}
  }
  var kpExtOpening = 0;   /* 2026-12-22 P0 재진입 가드 */
  function onGlobalDocClick(ev) {
    try {
      if (!ev || ev.defaultPrevented) return;
      var t = ev.target;
      var a = (t && t.closest) ? t.closest('a[href]') : null;
      if (!a) return;
      if (a.matches && a.matches(BLANK_SEL)) ensureBlankRel(a);
      /* 내부 링크에 남은 target=_blank 는 같은 창에서 이동시킨다 */
      if (String(a.getAttribute('target') || '').toLowerCase() === '_blank' && internalHrefOf(a)) {
        a.removeAttribute('target');
        var iu = internalHrefOf(a);
        if (iu) { ev.preventDefault(); location.assign(iu); return; }
      }
      var ext = isExternalHttpHref(a);
      if (!ext) return;
      if (!inStandaloneOrAppMode()) return;   /* 일반 브라우저 탭에서는 기본 동작(새 탭) 유지 */
      ev.preventDefault();
      /* 2026-12-22 P0: 'noopener' 로 window.open() 하면 스펙상 반환이 항상 null 이라 예전 if(!w) 대체 경로(합성 <a> f.click())가
         캡처 리스너로 다시 들어와 무한 재귀(끝없는 새 탭 → 브라우저 크래시)를 일으켰다. 대체 경로를 완전히 제거하고 1회만 연다. */
      if (kpExtOpening) return;                  /* 재진입(합성 클릭·연타) 시 중복 창 열기 차단 */
      if (a.getAttribute && a.getAttribute('data-kp-ext-opened') === '1') return;
      try { a.setAttribute('data-kp-ext-opened', '1'); } catch (e1) {}
      kpExtOpening = 1;
      try { window.open(ext, '_blank', location.pathname.indexOf('/shop/') === 0 ? 'noopener,noreferrer' : 'noopener,noreferrer,popup=yes,location=no,menubar=no,toolbar=no,status=no,resizable=yes,scrollbars=yes,width=560,height=760'); } catch (e0) {}
      setTimeout(function () { kpExtOpening = 0; }, 150);
      setTimeout(function () { try { a.removeAttribute('data-kp-ext-opened'); } catch (e2) {} }, 800);
    } catch (e) {}
  }
  try { document.addEventListener('click', onGlobalDocClick, true); } catch (e) {}
  // Handle only unclaimed, user-activated external links after the payment and mission handlers.
  window.addEventListener('click', function (ev) {
    if (ev.defaultPrevented || ev.button || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey || location.pathname.indexOf('/shop/')===0) return;
    var a=ev.target.closest && ev.target.closest('a[target="_blank"][href]');
    if(!a || a.hasAttribute('download') || a.closest('[data-shop], .adsbygoogle, [data-mz-ad]') || a.relList.contains('sponsored')) return;
    var url=isExternalHttpHref(a);
    if(!url)return;
    ev.preventDefault();
    window.open(url,'_blank','noopener,noreferrer,popup=yes,location=no,menubar=no,toolbar=no,status=no,resizable=yes,scrollbars=yes,width=560,height=760');
  });
  try {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { hardenBlankLinks(); });
    else hardenBlankLinks();
    if (window.MutationObserver) {
      var moT = null;
      var mo = new MutationObserver(function (muts) {
        if (moT) return;
        moT = setTimeout(function () { moT = null; hardenBlankLinks(); }, 250);
      });
      mo.observe(document.documentElement, { childList: true, subtree: true });
    }
  } catch (e) {}
  function getStartScreen() { var v = lsGet(K_START); return (v === 'store' || v === 'play' || v === 'fortune') ? v : ''; }
  function defaultScreen() { return IS_GAMEOK ? 'play' : 'store'; }
  function curScreen() { return getStartScreen() || defaultScreen(); }

  /* URL ?start= 동기화 (도메인 간 링크에 실려 온 값; start=game 은 play 와 같은 뜻) */
  try {
    var sp0 = normStartVal(new URLSearchParams(location.search).get('start'));
    if (sp0 === 'store' || sp0 === 'play' || sp0 === 'fortune') lsSet(K_START, sp0);
  } catch (e) {}

  /* ---------- 앱(홈 화면 아이콘)으로 새로 열린 순간: 시작 화면 설정을 따른다 ---------- */
  (function () {
    if (!INAPP) return;
    var nt = 'navigate';
    try { var ne = performance.getEntriesByType && performance.getEntriesByType('navigation'); nt = (ne && ne[0] && ne[0].type) || 'navigate'; } catch (e) {}
    var isLaunch = (nt === 'navigate') && !document.referrer;
    if (!isLaunch) return;
    var pref = getStartScreen();
    if (!pref) return;
    /* gameok.net 허브가 첫 화면이면: 책·웹툰/사주·운세 시작 선택 시 korenart.kr 해당 화면으로 */
    if (IS_GAMEOK && /^\/(ko|en|ja|zh|de|fr|es)\/?$/.test(path)) {
      if (pref === 'store') { location.replace(KA + '/store/' + S4 + '/?app=1&start=store'); return; }
      if (pref === 'fortune') { location.replace(KA + '/play/fortune/' + LANG + '/?app=1&start=fortune'); return; }
    }
  })();

  /* ---------- URL helpers ---------- */
  function appQuery(base) {
    var q = [];
    if (INAPP) q.push('app=1');
    var pref = getStartScreen();
    if (pref && INAPP) q.push('start=' + pref);
    if (!q.length) return base;
    return base + (base.indexOf('?') >= 0 ? '&' : '?') + q.join('&');
  }
  /* 2026-12-22 — 앱 안(standalone/?app=1)에서는 3탭 모두 korenart.kr 내부 경로만 (주소창 0px 유지).
     일반 웹 브라우저에서 gameok.net 은 기존처럼 gameok.net 경로를 그대로 쓴다. */
  /* 2026-12-23 Rule #30 — 탭 이동 URL 에 항상 ?lang=<lang> 을 붙인다. (홈화면 앱에서 남아 있던 localStorage(knplay_lang_v1)로 해외 언어판으로 튕기던 버그) */
  function storeHome() { return (IS_GAMEOK ? (KA + '/store/' + S4 + '/') : ('/store/' + S4 + '/')) + '?lang=' + S4; }
  /* Rule #35 — gameok.net 에서도 내부 이동은 korenart.kr/play 로 */
  function gamesHome() { return (IS_GAMEOK ? KA : '') + '/play/' + LANG + '/?lang=' + LANG; }
  /* 2026-12-22 EU — fortune/{de,fr,es}/ now exists → every language keeps its own fortune page */
  function fortuneHome() { return (IS_GAMEOK ? KA : '') + '/play/fortune/' + LANG + '/?lang=' + LANG; }
  function shopHome() { return (IS_GAMEOK ? KA : '') + '/shop/' + LANG + '/'; }
  function memberUrl(t) { return '/store/member/' + (t === 'ko' ? '' : String(t || 'ko') + '/'); }
  function memberHome() { return (IS_GAMEOK ? KA : '') + memberUrl(S4); }

  /* 2026-12-22 — 언어 전환 링크에는 ?lang=<t> 를 반드시 붙인다.
     (안 붙이면 각 언어 페이지 <head> 의 즉시 리다이렉트가 브라우저 언어(예: ko-KR)를 보고 곧바로 /play/ko/ 로 되돌려 버림)
     · 앱(app=1 · standalone) 안에서는 appQuery() 가 app=1(·start=)을 그대로 보존한다. */
  function langHref(t) {
    var main = MAIN4.indexOf(t) >= 0;
    var base = '';
    var consult = path.match(/^\/(?:play\/)?fortune\/([a-z]{2})\/consult(?:\/(?:index\.html)?)?$/);
    if ((IS_GAMEOK || IS_PLAY) && consult && LANGS.indexOf(consult[1]) >= 0) {
      base = (IS_GAMEOK ? KA : '') + '/play/fortune/' + t + '/consult/';
    } else if (IS_GAMEOK) {
      /* Rule #35 — gameok.net 언어 전환도 korenart.kr/play 로 */
      var p = path.replace(/^\/play(?=\/)/, '');
      var m = p.match(/^\/(fortune|tarot|brain|benefit)(\/|$)/);
      if (m) {
        var tool = m[1];
        base = KA + '/play/' + tool + '/' + t + '/';
      } else base = KA + '/play/' + t + '/';
    } else if (IS_PLAY) {
      var p2 = path.replace(/^\/play(?=\/)/, '');
      var m2 = p2.match(/^\/(fortune|tarot|brain|benefit)(\/|$)/);
      if (m2) {
        var tool2 = m2[1];
        base = '/play/' + tool2 + '/' + t + '/';
      } else base = '/play/' + t + '/';
    } else if (PAGE === 'member') {
      base = '/store/member/' + (t === 'ko' ? '' : t + '/');
    } else if (PAGE === 'shop') {
      base = '/shop/' + t + '/';
    } else {
      base = '/store/' + t + '/';
    }
    if (base.indexOf('lang=') < 0) base += (base.indexOf('?') >= 0 ? '&' : '?') + 'lang=' + t;
    return appQuery(base);
  }
  /* 2026-12-22 — 언어 버튼([data-mpf-lang-btn])을 누르면 선택 언어를 저장한다(리다이렉트 스크립트의 자동 감지보다 우선) */
  function rememberLang(t) {
    try { localStorage.setItem('knplay_lang_v1', t); } catch (e) {}
  }

  /* ---------- DOM helpers ---------- */
  function el(tag, attrs, text) {
    var n = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      if (!Object.prototype.hasOwnProperty.call(attrs, k)) continue;
      if (k === 'class') n.className = attrs[k];
      else if (k === 'text') n.textContent = attrs[k];
      else n.setAttribute(k, attrs[k]);
    }
    if (text !== undefined && text !== null) n.textContent = String(text);
    return n;
  }
  /* 전체 라벨(데스크톱)과 짧은 라벨(모바일 ≤600px)을 한 버튼에 넣는다 — CSS 가 화면 폭에 따라 하나만 보여 준다 */
  function setLbl(node, label, shortLabel) {
    var full = stripIco(label);
    if (!shortLabel) { node.textContent = full; return; }
    var sShort = stripIco(shortLabel);
    if (sShort === full) { node.textContent = full; return; }
    node.setAttribute('aria-label', full);
    node.textContent = '';
    var a = document.createElement('span'); a.className = 'mpf-lbl-f'; a.textContent = full;
    var b = document.createElement('span'); b.className = 'mpf-lbl-s'; b.textContent = sShort;
    node.appendChild(a); node.appendChild(b);
  }

  /* ---------- 헤더 마운트 ---------- */
  var MODAL = { ov: null, open: false, saved: '', bypassInstalled: false };
  var RELATED_INSTALLED = false;
  var deferredInstall = null;
  try {
    window.addEventListener('beforeinstallprompt', function (e) { try { e.preventDefault(); } catch (e1) {} deferredInstall = e; window.__kpDeferredPrompt = e; });
  } catch (e) {}
  try {
    window.addEventListener('appinstalled', function () {
      deferredInstall = null; window.__kpDeferredPrompt = null;
      MODAL.bypassInstalled = false;
      try { localStorage.setItem('kp_pwa_installed_v1', '1'); } catch (e0) {}
      applyInstallVisibility();
    });
  } catch (e) {}
  /* 설치 감지: localStorage 기록 또는 navigator.getInstalledRelatedApps() */
  function checkRelatedApps() {
    try {
      if (!navigator.getInstalledRelatedApps || typeof navigator.getInstalledRelatedApps !== 'function') return;
      var pr = navigator.getInstalledRelatedApps();
      if (pr && typeof pr.then === 'function') {
        pr.then(function (apps) {
          if (apps && apps.length > 0) {
            RELATED_INSTALLED = true;
            try { localStorage.setItem('kp_pwa_installed_v1', '1'); } catch (e0) {}
            applyInstallVisibility();
          }
        }).catch(function () {});
      }
    } catch (e) {}
  }
  var __mpfUl = false;
  function isInstalledFlag() {
    if (MODAL.bypassInstalled) return false;
    if (lsGet('kp_pwa_installed_v1') === '1') return true;
    return RELATED_INSTALLED;
  }
  function getDeferredPrompt() {
    try { if (window.__kpDeferredPrompt && typeof window.__kpDeferredPrompt.prompt === 'function') return window.__kpDeferredPrompt; } catch (e0) {}
    if (deferredInstall && typeof deferredInstall.prompt === 'function') return deferredInstall;
    return null;
  }

  function openStart() {
    ensureModal();
    MODAL.saved = '';
    renderModal();
    MODAL.ov.hidden = false;
    MODAL.open = true;
    document.documentElement.style.overflow = 'hidden';
    try { var x = MODAL.ov.querySelector('.mpf-dlg__x'); if (x) x.focus(); } catch (e) {}
  }
  function closeStart() {
    if (!MODAL.ov) return;
    MODAL.ov.hidden = true;
    MODAL.open = false;
    document.documentElement.style.overflow = '';
  }
  function ensureModal() {
    if (MODAL.ov && MODAL.ov.parentNode) return;
    var ov = el('div', { class: 'mpf-ov', id: 'mpf-start-ov', 'data-mpf': 'start-ov', hidden: 'hidden' });
    ov.addEventListener('click', function (ev) { if (ev.target === ov) closeStart(); });
    document.body.appendChild(ov);
    MODAL.ov = ov;
  }
  function optionRow(key, title, sub, href) {
    var cur = curScreen() === key;
    var card = el('div', { class: 'mpf-opt' + (cur ? ' is-on' : ''), 'data-mpf': 'opt-' + key, 'data-on': cur ? '1' : '0' });
    card.appendChild(el('div', { class: 'mpf-opt__t' }, title));
    card.appendChild(el('div', { class: 'mpf-opt__s' }, sub));
    var row = el('div', { class: 'mpf-opt__row' });
    if (cur) row.appendChild(el('span', { class: 'mpf-opt__now', 'data-mpf': 'now-' + key }, T.current));
    else {
      var sb = el('button', { type: 'button', class: 'mpf-ubtn mpf-ubtn--signup mpf-ubtn--sm', 'data-mpf': 'set-' + key }, T.setThis);
      sb.addEventListener('click', function () { setStartScreen(key); });
      row.appendChild(sb);
    }
    var a = el('a', { class: 'mpf-ubtn mpf-ubtn--sm', href: appQuery(href), 'data-mpf': 'open-' + key }, T.openNow);
    a.addEventListener('click', function (ev) { if (INAPP) { ev.preventDefault(); location.replace(appQuery(href)); } });
    row.appendChild(a);
    card.appendChild(row);
    return card;
  }
  /* KM-CANCEL-LINK-HELPER-START */
  /* 2026-12-24 #65948/#65974/#65991 — 구독 관리·해지: 1단계 안내 팝업 + 실제 구독자 주문조회 URL
     · 한국 = 2026-12-28 그로블 철수 → 이메일 요청 mailto:help@korenart.kr (PG 승인 시 CANCEL_LINK_GROBLE 값 한 곳 교체)
     · 해외 Polar   = 고객 포털 https://polar.sh/solobiz-tools/portal (결제 시 이메일로 인증 코드) */
  var CANCEL_LINK_LABEL = {"ko": "구독 관리·해지", "en": "Manage / cancel subscription", "ja": "サブスクリプションの管理・解約", "zh": "管理・取消訂閱", "de": "Abo verwalten · kündigen", "fr": "Gérer · résilier l’abonnement", "es": "Gestionar · cancelar suscripción"};
  var CANCEL_LINK_GROBLE = 'mailto:help@korenart.kr?subject=' + encodeURIComponent('구독 관리·해지');
  var CANCEL_LINK_POLAR = 'https://polar.sh/solobiz-tools/portal';
  var CANCEL_LINK_POLAR_LOCALE = {"ko": "ko", "en": "en", "ja": "ja", "zh": "zh-TW", "de": "de", "fr": "fr", "es": "es"};
  var CANCEL_GUIDE = {"groble": {"ko": {"note": "국내 결제 구독의 변경·해지는 이메일로 요청해 주세요", "title": "구독 관리·해지 안내", "body": "국내 결제 구독의 변경·해지는 이메일 help@korenart.kr 로 요청해 주세요. 가입하신 이메일 주소와 함께 해지·변경할 내용을 적어 보내시면 확인 후 처리해 드립니다.", "steps": ["help@korenart.kr 로 이메일을 보내 주세요.", "가입한 이메일 주소와 해지·변경할 내용을 적어 주세요.", "확인 후 처리 결과를 회신해 드립니다."], "btn": "이메일로 해지 요청하기 →"}, "en": {"note": "Email us to change or cancel a Korean payment subscription.", "title": "Manage / cancel your subscription", "body": "For Korean payment subscriptions, email help@korenart.kr. Include the email address you signed up with and what you would like to change or cancel, and we will handle it after checking.", "steps": ["Email help@korenart.kr.", "Include your sign-up email and what you want to change or cancel.", "We will confirm and reply with the result."], "btn": "Email a cancellation request →"}, "ja": {"note": "韓国国内決済のサブスク変更・解約はメールでご依頼ください", "title": "サブスクリプションの管理・解約", "body": "韓国国内決済のサブスクリプションの変更・解約は help@korenart.kr までメールでご依頼ください。ご登録のメールアドレスと変更・解約したい内容を添えてお送りいただければ、確認のうえ対応いたします。", "steps": ["help@korenart.kr へメールを送ります。", "登録メールアドレスと変更・解約したい内容を書きます。", "確認後、結果をご返信します。"], "btn": "メールで解約を依頼する →"}, "zh": {"note": "韓國國內付款的訂閱變更・取消，請來信申請", "title": "管理・取消訂閱", "body": "韓國國內付款的訂閱變更・取消，請來信 help@korenart.kr。附上註冊時使用的電子郵件與想變更、取消的內容，我們確認後會為您處理。", "steps": ["寄信至 help@korenart.kr。", "寫下註冊電子郵件與要變更・取消的內容。", "我們確認後回覆處理結果。"], "btn": "來信申請取消 →"}, "de": {"note": "Änderungen oder Kündigungen bei Zahlung in Korea bitte per E-Mail anfragen.", "title": "Abo verwalten · kündigen", "body": "Für Abos mit Zahlung in Korea schicken Sie bitte eine E-Mail an help@korenart.kr. Nennen Sie die bei der Anmeldung verwendete E-Mail-Adresse und was Sie ändern oder kündigen möchten – wir prüfen es und erledigen es für Sie.", "steps": ["Schicken Sie eine E-Mail an help@korenart.kr.", "Nennen Sie Ihre Anmelde-E-Mail und Ihren Änderungs- oder Kündigungswunsch.", "Wir prüfen dies und antworten mit dem Ergebnis."], "btn": "Kündigung per E-Mail anfragen →"}, "fr": {"note": "Pour changer ou résilier un abonnement payé en Corée, écrivez par e-mail.", "title": "Gérer · résilier l’abonnement", "body": "Pour les abonnements payés en Corée, écrivez à help@korenart.kr. Indiquez l’adresse e-mail utilisée à l’inscription et ce que vous souhaitez modifier ou résilier : nous vérifions et traitons votre demande.", "steps": ["Envoyez un e-mail à help@korenart.kr.", "Indiquez votre e-mail d’inscription et votre demande de modification ou de résiliation.", "Nous vérifions et vous répondons avec le résultat."], "btn": "Demander la résiliation par e-mail →"}, "es": {"note": "Para cambiar o cancelar una suscripción pagada en Corea, escribe por correo.", "title": "Gestionar · cancelar suscripción", "body": "Para las suscripciones pagadas en Corea, escribe a help@korenart.kr. Indica el correo electrónico con el que te registraste y qué deseas cambiar o cancelar; lo revisaremos y lo gestionaremos.", "steps": ["Envía un correo a help@korenart.kr.", "Indica tu correo de registro y tu solicitud de cambio o cancelación.", "Lo revisaremos y responderemos con el resultado."], "btn": "Solicitar la cancelación por correo →"}}, "polar": {"ko": {"note": "결제할 때 사용한 이메일 주소로 인증 코드를 받아 바로 관리·해지할 수 있어요", "title": "구독 관리·해지 안내", "body": "결제할 때 사용한 이메일 주소로 인증 코드를 받아 바로 구독을 관리·해지할 수 있어요.", "steps": ["'Polar 포털로 이동'을 누르세요.", "결제할 때 사용한 이메일 주소를 입력하고 인증 코드를 받으세요.", "받은 코드를 입력하면 내 구독을 관리·해지할 수 있어요."], "btn": "Polar 포털로 이동 →"}, "en": {"note": "Verify with the email address you paid with — no account needed.", "title": "Manage / cancel your subscription", "body": "Get a verification code at the email address you used at checkout to manage or cancel your subscription right away.", "steps": ["Tap “Go to the Polar portal”.", "Enter the email address you used at checkout and request a code.", "Enter the code to open your subscription and manage or cancel it."], "btn": "Go to the Polar portal →"}, "ja": {"note": "決済時のメールアドレスに届く認証コードだけで管理・解約できます", "title": "サブスクリプションの管理・解約", "body": "決済時に使用したメールアドレスに認証コードが届き、それで認証するとすぐにサブスクリプションを管理・解約できます。", "steps": ["「Polar ポータルへ移動」を押します。", "決済時に使ったメールアドレスを入力して認証コードを受け取ります。", "コードを入力するとサブスクリプションを管理・解約できます。"], "btn": "Polar ポータルへ移動 →"}, "zh": {"note": "用結帳時的電子郵件地址收取驗證碼即可管理・取消", "title": "管理・取消訂閱", "body": "用結帳時的電子郵件地址收取驗證碼，完成驗證後即可直接管理或取消訂閱。", "steps": ["點按「前往 Polar 入口」。", "輸入結帳時的電子郵件地址並取得驗證碼。", "輸入驗證碼後即可管理或取消訂閱。"], "btn": "前往 Polar 入口 →"}, "de": {"note": "Mit der E-Mail-Adresse vom Kauf bestätigen – kein Konto nötig.", "title": "Abo verwalten · kündigen", "body": "Fordern Sie einen Bestätigungscode an die E-Mail-Adresse an, die Sie beim Kauf verwendet haben, und verwalten oder kündigen Sie Ihr Abo sofort.", "steps": ["„Zum Polar-Portal“ antippen.", "Die beim Kauf verwendete E-Mail-Adresse eingeben und einen Code anfordern.", "Code eingeben und das Abo verwalten oder kündigen."], "btn": "Zum Polar-Portal →"}, "fr": {"note": "Confirmez avec l’e-mail utilisé au paiement — sans compte.", "title": "Gérer · résilier l’abonnement", "body": "Recevez un code de vérification à l’adresse e-mail utilisée lors de l’achat pour gérer ou résilier votre abonnement immédiatement.", "steps": ["Appuyez sur « Aller au portail Polar ».", "Saisissez l’adresse e-mail utilisée lors de l’achat et demandez un code.", "Saisissez le code pour gérer ou résilier votre abonnement."], "btn": "Aller au portail Polar →"}, "es": {"note": "Verifica con el correo que usaste al pagar, sin crear cuenta.", "title": "Gestionar · cancelar suscripción", "body": "Recibe un código de verificación en el correo que usaste al pagar para gestionar o cancelar tu suscripción al instante.", "steps": ["Pulsa «Ir al portal de Polar».", "Escribe el correo usado al pagar y solicita un código.", "Introduce el código para gestionar o cancelar la suscripción."], "btn": "Ir al portal de Polar →"}}};
  function cancelProvider(lang) {
    var l = CANCEL_LINK_POLAR_LOCALE[lang] ? lang : 'en';
    var src = '';
    try { var _cm = JSON.parse(lsGet('korenart_member_v1') || 'null'); src = String((_cm && _cm.sub_source) || '').toLowerCase(); } catch (e) {}
    if (src === 'groble') return 'groble';
    if (src === 'polar' || src === 'creem') return 'polar';
    return l === 'ko' ? 'groble' : 'polar';
  }
  function cancelLinkUrl(lang) {
    var l = CANCEL_LINK_POLAR_LOCALE[lang] ? lang : 'en';
    if (cancelProvider(lang) === 'groble') return CANCEL_LINK_GROBLE;
    return CANCEL_LINK_POLAR + '?locale=' + CANCEL_LINK_POLAR_LOCALE[l];
  }
  function cancelGuide(prov, lang) {
    var g = CANCEL_GUIDE[prov] || CANCEL_GUIDE.polar;
    return g[lang] || g.en || CANCEL_GUIDE.polar.en;
  }
  function ensureCancelStyle() {
    try {
      if (document.getElementById('mpf-cancel-style')) return;
      var st = document.createElement('style'); st.id = 'mpf-cancel-style';
      st.textContent =
        '.mpf-c-ov{position:fixed;inset:0;z-index:2147483600;background:rgba(8,14,30,.58);display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box}' +
        '.mpf-c-box{position:relative;width:100%;max-width:420px;max-height:86vh;overflow:auto;background:#FFFDF8;color:#15170F;border-radius:18px;padding:20px 16px 12px;box-shadow:0 18px 50px rgba(0,0,0,.4);text-align:left;box-sizing:border-box;font-family:inherit}' +
        '.mpf-c-title{margin:0 30px 8px 0;font-size:18px;font-weight:900;color:#10368B;line-height:1.35;word-break:keep-all}' +
        '.mpf-c-body{margin:0 0 10px;font-size:14.5px;line-height:1.6;font-weight:600;word-break:keep-all;overflow-wrap:anywhere}' +
        '.mpf-c-steps{margin:0 0 14px;padding:0;list-style:none;display:flex;flex-direction:column;gap:6px}' +
        '.mpf-c-steps li{display:flex;gap:8px;align-items:flex-start;font-size:13.5px;line-height:1.5;font-weight:700;background:#F4EFE2;border-radius:10px;padding:8px 10px;word-break:keep-all;overflow-wrap:anywhere}' +
        '.mpf-c-steps li i{flex:none;display:inline-grid;place-items:center;width:20px;height:20px;border-radius:999px;background:#10368B;color:#fff;font-style:normal;font-size:11.5px;font-weight:900;margin-top:1px}' +
        '.mpf-c-go{display:flex;align-items:center;justify-content:center;width:100%;min-height:52px;border-radius:13px;background:#10368B;color:#FFFFFF !important;font-weight:900;font-size:16px;text-decoration:none;padding:8px 12px;text-align:center;box-sizing:border-box;line-height:1.3}' +
        '.mpf-c-xl{display:block;margin:8px auto 0;background:none;border:0;color:#6C6F63;font-size:13px;font-weight:800;text-decoration:underline;cursor:pointer;padding:6px 10px}' +
        '.mpf-c-x{position:absolute;top:8px;right:8px;width:40px;height:40px;border-radius:999px;border:0;background:#EFEADC;color:#3B4A63;font-size:20px;font-weight:900;cursor:pointer;line-height:1}';
      (document.head || document.documentElement).appendChild(st);
    } catch (e) {}
  }
  function closeCancelGuide() { var o = document.getElementById('mpf-cancel-ov'); if (o && o.parentNode) o.parentNode.removeChild(o); }
  function openCancelGuide() {
    ensureCancelStyle(); closeCancelGuide();
    var prov = cancelProvider(LANG);
    var G = cancelGuide(prov, LANG);
    var T0 = L[LANG] || L.ko;
    var ov = el('div', { id: 'mpf-cancel-ov', class: 'mpf-c-ov', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'mpf-c-title', 'data-mpf': 'cancel-guide', 'data-provider': prov });
    var box = el('div', { class: 'mpf-c-box' });
    var x = el('button', { type: 'button', class: 'mpf-c-x', 'aria-label': T0.close || 'close', 'data-mpf': 'cancel-guide-close' }, '×');
    x.addEventListener('click', closeCancelGuide);
    box.appendChild(x);
    box.appendChild(el('h3', { class: 'mpf-c-title', id: 'mpf-c-title', 'data-mpf': 'cancel-guide-title' }, G.title));
    box.appendChild(el('p', { class: 'mpf-c-body', 'data-mpf': 'cancel-guide-body' }, G.body));
    var ol = el('ol', { class: 'mpf-c-steps' });
    G.steps.forEach(function (st, i) {
      var li = el('li');
      li.appendChild(el('i', { 'aria-hidden': 'true' }, String(i + 1)));
      li.appendChild(el('span', null, st));
      ol.appendChild(li);
    });
    box.appendChild(ol);
    var url = cancelLinkUrl(LANG);
    var go = el('a', { class: 'mpf-c-go', href: url, target: '_blank', rel: 'noopener', 'data-mpf': 'cancel-go' }, G.btn);
    box.appendChild(go);
    var xl = el('button', { type: 'button', class: 'mpf-c-xl', 'data-mpf': 'cancel-guide-close2' }, T0.close || 'Close');
    xl.addEventListener('click', closeCancelGuide);
    box.appendChild(xl);
    ov.appendChild(box);
    ov.addEventListener('click', function (ev) { if (ev.target === ov) closeCancelGuide(); });
    document.body.appendChild(ov);
    try {
      var kd = function (ev) { if (ev.key === 'Escape') { document.removeEventListener('keydown', kd, true); closeCancelGuide(); } };
      document.addEventListener('keydown', kd, true);
    } catch (e) {}
  }
  /* KM-CANCEL-LINK-HELPER-END */
  function renderModal() {
    if (!MODAL.ov) return;
    MODAL.ov.innerHTML = '';
    var dlg = el('div', { class: 'mpf-dlg', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'mpf-start-title' });
    var x = el('button', { type: 'button', class: 'mpf-dlg__x', 'data-mpf': 'start-close', 'aria-label': T.close }, '×');
    x.addEventListener('click', closeStart);
    dlg.appendChild(x);
    dlg.appendChild(el('h2', { class: 'mpf-dlg__title', id: 'mpf-start-title' }, T.startTitle));
    dlg.appendChild(el('p', { class: 'mpf-dlg__sub' }, T.startSub));
    var opts = el('div', { class: 'mpf-opts' });
    opts.appendChild(optionRow('store', T.optStore[0], T.optStore[1], storeHome()));
    opts.appendChild(optionRow('play', T.optPlay[0], T.optPlay[1], gamesHome()));
    opts.appendChild(optionRow('fortune', T.optFortune[0], T.optFortune[1], fortuneHome()));
    dlg.appendChild(opts);
    var msg = el('p', { class: 'mpf-msg', 'data-mpf': 'start-saved', hidden: 'hidden' }, T.saved);
    dlg.appendChild(msg);
    dlg.appendChild(el('p', { class: 'mpf-note', 'data-mpf': 'start-note' }, T.note));
    var ib = el('button', { type: 'button', class: 'mpf-install', 'data-mpf': 'install' }, T.install);
    ib.addEventListener('click', onInstallClick);
    dlg.appendChild(ib);
    dlg.appendChild(el('p', { class: 'mpf-note', 'data-mpf': 'install-note' }, T.installNote));
    var ig = el('p', { class: 'mpf-note', 'data-mpf': 'install-go' }, T.installGo);
    if (!IS_GAMEOK) ig.hidden = true;
    dlg.appendChild(ig);
    var g = el('div', { class: 'mpf-guide', 'data-mpf': 'install-guide', hidden: 'hidden' }, T.guide);
    try { ensureGuideStyle(); g.innerHTML = installGuideHtml(); } catch (eG) {}
    dlg.appendChild(g);
    /* 설치됨으로 숨어 있을 때만 보이는 아주 작은 보조 링크 — 아이콘을 지운 사용자가 다시 설치할 길 (standalone 앱 모드에서는 완전 숨김) */
    var rl = el('button', { type: 'button', class: 'mpf-reinstall', 'data-mpf': 'reinstall', hidden: 'hidden' }, T.reinstallHint || 'Reinstall');
    rl.addEventListener('click', function () { MODAL.bypassInstalled = true; applyInstallVisibility(); onInstallClick(true); });
    dlg.appendChild(rl);
    /* KM-CANCEL-LINK-UI-START */
    /* 앱 설정 모달 맨 아래 — 작은 회색 구독 관리·해지 링크 1개 */
    try {
      var _clw = el('p', { class: 'mpf-cancel', 'data-mpf': 'cancel-wrap', style: 'margin:14px auto 0;text-align:center;font-size:11.5px;line-height:1.45' });
      var _clb = el('button', { type: 'button', 'data-mpf': 'cancel-link', style: 'background:none;border:0;padding:4px 8px;color:#8A8F8A;text-decoration:underline;font-weight:600;font-size:12px;cursor:pointer;line-height:1.4;font-family:inherit' }, CANCEL_LINK_LABEL[LANG] || CANCEL_LINK_LABEL.en);
      _clb.addEventListener('click', function (ev) { ev.preventDefault(); ev.stopPropagation(); openCancelGuide(); });
      _clw.appendChild(_clb);
      _clw.appendChild(el('span', { 'data-mpf': 'cancel-note', style: 'display:block;margin-top:2px;color:#9AA09A;font-size:11px;line-height:1.45' }, cancelGuide(cancelProvider(LANG), LANG).note));
      dlg.appendChild(_clw);
    } catch (e) {}
    /* KM-CANCEL-LINK-UI-END */
    MODAL.ov.appendChild(dlg);
    if (MODAL.saved) { msg.hidden = false; }
    applyInstallVisibility();
  }
  function ensureInstallStyle() {
    try {
      if (document.getElementById('mpf-install-style')) return;
      var st = document.createElement('style'); st.id = 'mpf-install-style';
      st.textContent = '.mpf-reinstall{display:block;margin:10px auto 0;padding:2px 6px;background:none;border:0;color:#8a8f8a;font-size:11.5px;line-height:1.4;text-decoration:underline;cursor:pointer;text-align:center;font-weight:500}' +
        '.mpf-reinstall[hidden]{display:none!important}';
      (document.head || document.documentElement).appendChild(st);
    } catch (e) {}
  }
  function applyInstallVisibility() {
    if (!MODAL.ov) return;
    ensureInstallStyle();
    var ib = MODAL.ov.querySelector('[data-mpf="install"]');
    var note = MODAL.ov.querySelector('[data-mpf="install-note"]');
    var rl = MODAL.ov.querySelector('[data-mpf="reinstall"]');
    var hardHide = STANDALONE || INAPP || window.GAMEOK_APP_MODE === true;   /* standalone 앱 모드: 버튼·보조 링크 모두 숨김 */
    var installed = !hardHide && isInstalledFlag();
    var hide = hardHide || installed;
    if (ib) ib.hidden = !!hide;
    if (note) note.hidden = !!hide;
    if (rl) rl.hidden = !(installed && !hardHide);
  }
  try { window.__mpfApplyInstall = applyInstallVisibility; } catch (e) {}
  checkRelatedApps();
  function installPickStart() {
    var v = curScreen();
    if (v !== 'store' && v !== 'play' && v !== 'fortune') v = IS_GAMEOK ? 'play' : 'store';
    return v;
  }
  /* 안드로이드에서 크롬이 아닌 브라우저(네이버·카톡·다음·인스타·삼성인터넷 등) → 크롬 앱을 즉시 자동 실행하는 intent://
     크롬에서 ?install=1 이 열리면 마스터 프레임이 시작 화면 모달을 자동으로 띄우고, 그 안의 설치 버튼이 네이티브 설치 창을 연다. */
  function installIntentUrl() {
    var hostName = IS_GAMEOK ? 'korenart.kr' : String(location.host || '');
    var st = installPickStart();
    return 'intent://' + hostName + '/?install=1&start=' + encodeURIComponent(st) + '&lang=' + encodeURIComponent(LANG) +
      '#Intent;scheme=https;package=com.android.chrome;end';
  }
  function installBtnEl() { return MODAL.ov && MODAL.ov.querySelector('[data-mpf="install"]'); }
  function setInstallBtnLabel(txt) {
    var ib = installBtnEl();
    if (!ib) return;
    if (!ib.getAttribute('data-label0')) ib.setAttribute('data-label0', ib.textContent || '');
    ib.textContent = txt || ib.getAttribute('data-label0');
  }
  /* 마지막 수단 안내 — 모달 안에서 눈에 띄는 강조 카드로 바로 보이게 (scrollIntoView) */
  /* 2026-12-24 #66002 — 설치 안내 카드: 다시 눌러도 사라졌다 깜빡이지 않게 · 스크롤+강조 펄스 · 2단계 아이콘 + 이유 한 줄 */
  function ensureGuideStyle() {
    try {
      if (document.getElementById('mpf-guide-style')) return;
      var st = document.createElement('style'); st.id = 'mpf-guide-style';
      st.textContent =
        '.mpf-guide[hidden]{display:none !important}' +
        '.mpf-guide{display:block;margin-top:10px;padding:12px 13px;border-radius:12px;background:#FFF4D6;border:2px solid #C2410C;box-shadow:0 6px 18px rgba(194,65,12,.18);font-size:13.5px;line-height:1.5;color:#5A3A0B}' +
        '.mpf-g__h{font-weight:900;font-size:14px;margin-bottom:7px;word-break:keep-all}' +
        '.mpf-g__steps{list-style:none;margin:0 0 8px;padding:0;display:flex;flex-direction:column;gap:6px}' +
        '.mpf-g__steps li{display:flex;align-items:center;gap:8px;background:#FFFBEF;border:1px solid #E7C27A;border-radius:10px;padding:7px 9px;font-weight:800;word-break:keep-all}' +
        '.mpf-g__ico{flex:none;display:inline-grid;place-items:center;width:28px;height:28px;border-radius:8px;background:#5A3A0B;color:#FFF4D6;font-size:15px;font-weight:900;line-height:1}' +
        '.mpf-g__ip{margin:0 0 6px;font-weight:700;font-size:12.5px;color:#7A5A1E;word-break:keep-all}' +
        '.mpf-g__why{margin:0;font-weight:600;font-size:12px;line-height:1.5;color:#8A6A2E;word-break:keep-all;border-top:1px dashed #E7C27A;padding-top:6px}' +
        '.mpf-g__zero{margin:0 0 8px;display:flex;flex-direction:column;gap:2px;background:#FFF0D0;border:1px solid #E7C27A;border-radius:10px;padding:7px 9px;font-size:13px;line-height:1.4}' +
        '.mpf-g__zero b{font-weight:900;color:#7A4A00}' +
        '.mpf-g__zero small{font-weight:700;font-size:11.5px;color:#8A6A2E}' +
        '.mpf-guide.is-pulse{animation:mpfgPulse .85s ease 2}' +
        '@keyframes mpfgPulse{0%,100%{box-shadow:0 6px 18px rgba(194,65,12,.18)}50%{box-shadow:0 0 0 5px rgba(194,65,12,.35),0 6px 18px rgba(194,65,12,.25)}}';
      (document.head || document.documentElement).appendChild(st);
    } catch (e) {}
  }
  function installGuideHtml() {
    return '<div class="mpf-g__h">📲 ' + (T.guideTitle || '') + '</div>' +
      (T.gStep0 ? '<p class="mpf-g__zero"><b>' + T.gStep0 + '</b>' + (T.gStep0sub ? '<small>' + T.gStep0sub + '</small>' : '') + '</p>' : '') +
      '<ol class="mpf-g__steps">' +
        '<li><span class="mpf-g__ico" aria-hidden="true">⋮</span><span>' + (T.gStep1 || '') + '</span></li>' +
        '<li><span class="mpf-g__ico" aria-hidden="true">＋</span><span>' + (T.gStep2 || '') + '</span></li>' +
        '<li><span class="mpf-g__ico" aria-hidden="true">✓</span><span>' + (T.gStep3 || '') + '</span></li>' +
      '</ol>' +
      (T.gIphone ? '<p class="mpf-g__ip">' + T.gIphone + '</p>' : '');
  }
  function showInstallGuide(msg, opt) {
    var g = MODAL.ov && MODAL.ov.querySelector('[data-mpf="install-guide"]');
    if (!g) return;
    ensureGuideStyle();
    g.hidden = false;
    g.style.display = 'block';
    if (msg) g.textContent = msg; else g.innerHTML = installGuideHtml();
    try { g.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { try { g.scrollIntoView(true); } catch (e1) {} }
    try { g.classList.remove('is-pulse'); void g.offsetWidth; g.classList.add('is-pulse'); } catch (e2) {}
  }
  function hideInstallGuide() {
    var g = MODAL.ov && MODAL.ov.querySelector('[data-mpf="install-guide"]');
    if (g) g.hidden = true;
  }
  function runNativePrompt(dp) {
    try {
      hideInstallGuide();
      setInstallBtnLabel('⏳ 설치 창 여는 중…');
      var p = dp.prompt();
      function clearPrompt() { window.__kpDeferredPrompt = null; deferredInstall = null; setInstallBtnLabel(); }
      if (dp.userChoice && dp.userChoice.then) {
        dp.userChoice.then(clearPrompt).catch(clearPrompt);
      } else {
        clearPrompt();
      }
      if (p && p.catch) p.catch(function () { setInstallBtnLabel(); });
    } catch (e) {
      setInstallBtnLabel();
      showInstallGuide();
    }
  }
  function onInstallClick(fromReinstall) {
    /* 2026-12-24 #66002 — 안내 카드를 먼저 숨겼다 다시 띄우지 않는다(깜빡임 제거). 네이티브 프롬프트를 실제로 열 때만 숨김(runNativePrompt) */
    /* 1) 안드로이드에서 크롬이 아닌 모든 브라우저 → 안내글 없이 즉시 크롬 앱 자동 실행(intent://) */
    if (IS_ANDROID_NONCHROME) {
      var intent = installIntentUrl();
      try { location.href = intent; } catch (e) {}
      /* 크롬이 열리지 않고 페이지가 그대로 남은 경우에만 1.4초 뒤 최소 안내 */
      setTimeout(function () { try { if (document.visibilityState !== 'hidden') showInstallGuide(); } catch (e) {} }, 1400);
      return;
    }
    /* 2) gameok.net — 통합 PWA 설치 화면(korenart.kr/?install=1)으로 이동 */
    if (IS_GAMEOK) {
      try { location.href = KA + '/?install=1&start=' + encodeURIComponent(installPickStart()) + '&lang=' + encodeURIComponent(LANG); } catch (e) {}
      return;
    }
    /* 3) 크롬 — beforeinstallprompt 를 잡았으면 즉시 네이티브 설치 팝업 */
    var dp = getDeferredPrompt();
    if (dp) { runNativePrompt(dp); return; }
    /* 3-b) 2026-12-24 #66002 — 재설치 버튼: 네이티브 프롬프트가 없으면 400ms 기다리지 말고 바로 2단계 안내 카드 */
    if (fromReinstall) { showInstallGuide(); return; }
    /* 4) 아직 안 잡힌 크롬 — SW ready 후 최대 400ms 기다려 늦게 오는 beforeinstallprompt 도 잡아 prompt() 실행 */
    setInstallBtnLabel('⏳ 설치 창 준비 중…');
    var settled = false, started = Date.now();
    function onLate(e) { try { e.preventDefault(); } catch (e0) {} window.__kpDeferredPrompt = e; deferredInstall = e; }
    try { window.addEventListener('beforeinstallprompt', onLate); } catch (e) {}
    function finishWait() {
      if (settled) return;
      settled = true;
      try { window.removeEventListener('beforeinstallprompt', onLate); } catch (e) {}
      var late = getDeferredPrompt();
      if (late) { runNativePrompt(late); return; }
      setInstallBtnLabel();
      /* 정말 크롬 정책상 prompt() 가 막힌 상태(이미 설치됨 등)일 때만 눈에 띄는 안내 */
      showInstallGuide();
    }
    function pollPrompt() {
      if (settled) return;
      if (getDeferredPrompt() || Date.now() - started >= 400) { finishWait(); return; }
      setTimeout(pollPrompt, 60);
    }
    try {
      if (navigator.serviceWorker && navigator.serviceWorker.ready && navigator.serviceWorker.ready.then) {
        navigator.serviceWorker.ready.then(function () { setTimeout(pollPrompt, 0); }).catch(function () { pollPrompt(); });
        setTimeout(pollPrompt, 80);
      } else {
        pollPrompt();
      }
    } catch (e) { pollPrompt(); }
  }
  function setStartScreen(v) {
    if (v !== 'store' && v !== 'play' && v !== 'fortune') return;
    lsSet(K_START, v);
    MODAL.saved = v;
    renderModal();
    refresh();
  }
  /* ---------- 로그인 상태 / 열람권 ---------- */
  function num(v) { var n = Number(v); return isFinite(n) ? n : 0; }
  function memberState() {
    var logged = !!lsGet('korenart_member_token_v1');
    return { logged: logged, credits: logged && window.KPTicketLedger ? window.KPTicketLedger.total() : 0 };
  }
  function fmtTickets(n) { return String(T.tickets).replace('{N}', String(n)); }

  var utilEl = null;
  function restoreControl(control) {
    if (!control || control === document.body) return;
    if (!control.isConnected && utilEl) {
      var kind = control.getAttribute('data-mpf');
      if (!kind) return;
      control = Array.from(utilEl.querySelectorAll('[data-mpf]')).find(function (b) {
        return b.getAttribute('data-mpf') === kind;
      });
    }
    if (control && !control.disabled && control.getClientRects().length) {
      try { control.focus({ preventScroll: true }); } catch (e) { control.focus(); }
    }
  }
  function renderUtil() {
    if (!utilEl) return;
    var st = memberState();
    var tl = window.KTlLoop;
    var tbt = tl ? tl.badgeText() : (tl && tl.isVip && tl.isVip() ? T.vip : fmtTickets(st.credits));
    tbt = String(tbt == null ? '' : tbt).replace(/^(?:🎫|👑)\s*/u, '');
    var oldBadge = utilEl.querySelector('[data-mpf=tickets]');
    if (!st.logged && oldBadge && utilEl.querySelector('[data-mpf=signup]') && utilEl.querySelector('[data-mpf=login]')) {
      if (oldBadge.textContent !== tbt) setLbl(oldBadge, tbt);
      oldBadge.classList.toggle('is-vip', !!(tl && tl.isVip && tl.isVip()));
      return;
    }
    var focusedControl = utilEl.contains(document.activeElement) ? document.activeElement : null;
    utilEl.innerHTML = '';
    function addBtn(cls, label, attrs, shortLabel) {
      var b = el('button', Object.assign({ type: 'button', class: 'mpf-ubtn ' + (cls || '') }, attrs || {}));
      setLbl(b, label, shortLabel);
      utilEl.appendChild(b);
      return b;
    }
    function addLink(cls, label, href, attrs, shortLabel) {
      var a = el('a', Object.assign({ class: 'mpf-ubtn ' + (cls || ''), href: href }, attrs || {}));
      setLbl(a, label, shortLabel);
      utilEl.appendChild(a);
      return a;
    }
    /* 🎫 무료 열람권 N장 (또는 👑 VIP 무제한) — 로그인 여부와 관계없이 항상 표시 (body.playing 게임 플레이 중에만 CSS 로 숨김) */
    var badge = addBtn('mpf-ubtn--ticket' + ((tl && tl.isVip && tl.isVip()) ? ' is-vip' : ''), tbt, { 'data-mpf': 'tickets', 'data-ktl-badge': '1' });
    badge.addEventListener('click', function () { if (window.KTlLoop && KTlLoop.openModal) { try { KTlLoop.openModal(); } catch (e) {} } else { location.href = memberHome(); } });
    if (st.logged) {
      /* 내 구독/계정 */
      addLink('', T.myacct, memberHome(), { 'data-mpf': 'account' }, TSX.myacct);
      /* 로그아웃 */
      if (IS_GAMEOK) {
        var lo = addBtn('', T.logout, { 'data-mpf': 'logout' }, TSX.logout);
        lo.addEventListener('click', function () { doLogout(); });
      } else {
        var delegatedLogout = addBtn('', T.logout, { 'data-km-act': 'logout', 'data-mpf': 'logout' }, TSX.logout);
        delegatedLogout.addEventListener('click', function (ev) {
          if (window.KorenartMember) return;
          ev.preventDefault();
          ev.stopPropagation();
          doLogout();
        });
      }
    } else {
      /* 2026-12-23 u1 — 로그인·무료등록은 페이지 이동 없이 제자리 팝업(앱 설정과 동일)으로 연다 — 3대 서비스 공통 */
      var loginBtn = addBtn('', T.login, { 'data-mpf': 'login' }, TSX.login);
      loginBtn.addEventListener('click', function (ev) { try { ev.preventDefault(); } catch (e) {} openAuth('login', { opener: ev.currentTarget }); });
      var signupBtn = addBtn('mpf-ubtn--signup', T.signup, { 'data-mpf': 'signup' }, TSX.signup);
      signupBtn.addEventListener('click', function (ev) { try { ev.preventDefault(); } catch (e) {} openAuth('signup', { opener: ev.currentTarget }); });
    }
    var sb = addBtn('mpf-ubtn--start', T.start, { 'data-mpf': 'start' }, TSX.start);
    sb.addEventListener('click', openStart);
    restoreControl(focusedControl);
    if (INAPP) {
      /* 앱 안에서는 반대 도메인 링크도 history 를 쌓지 않고 교체 이동 */
      utilEl.querySelectorAll('a[href]').forEach(function (a) {
        var h = a.getAttribute('href') || '';
        var cross = (IS_GAMEOK && /korenart\.kr/.test(h)) || (!IS_GAMEOK && /gameok\.net/.test(h));
        if (cross) {
          a.setAttribute('href', appQuery(h));
          a.addEventListener('click', function (ev) { ev.preventDefault(); location.replace(a.getAttribute('href')); });
        }
      });
    }
  }
  /* ══════════ 2026-12-23 u1 — 오렌지 미션 배너 + 로그인/무료등록 팝업 (3대 서비스 공통) ══════════ */
  var MISSION = {
    ko: { aria: '이메일 무료 등록', label: "이메일로 무료 가입", ph: 'you@example.com', btn: "무료 가입 계속하기", note: "등록 후 6자리 PIN을 설정하세요.", ok: "로그인 후 내 계정에서 열람권 잔액을 확인하세요.", emailErr: '올바른 이메일 주소를 입력해 주세요.', err: '잠시 후 다시 시도해 주세요.' },
    en: { aria: 'Free email sign-up', label: "Free email sign-up", ph: 'you@example.com', btn: "Continue with free sign-up", note: "Set a 6-digit PIN after signing up.", ok: "Sign in to check your pass balance in your account.", emailErr: 'Please enter a valid email address.', err: 'Please try again in a moment.' },
    ja: { aria: 'メールで無料登録', label: "メールで無料登録", ph: 'you@example.com', btn: "無料登録を続ける", note: "登録後、6桁の暗証番号を設定してください。", ok: "ログイン後、マイアカウントで閲覧券の残数を確認できます。", emailErr: '正しいメールアドレスを入力してください。', err: 'しばらくしてからもう一度お試しください。' },
    zh: { aria: '電子郵件免費註冊', label: "使用電子信箱免費註冊", ph: 'you@example.com', btn: "繼續免費註冊", note: "註冊後請設定 6 位數密碼。", ok: "登入後即可在「我的帳號」查看剩餘閱覽券。", emailErr: '請輸入正確的電子郵件地址。', err: '請稍後再試一次。' },
    de: { aria: 'Newsletter', label: "Kostenlos per E-Mail registrieren", ph: 'name@example.com', btn: "Kostenlos weiter zur Anmeldung", note: "Legen Sie nach der Registrierung eine sechsstellige PIN fest.", ok: "Nach der Anmeldung sehen Sie Ihre Lesepässe in Ihrem Konto.", emailErr: 'Bitte geben Sie eine gültige E-Mail-Adresse ein.', err: 'Bitte versuchen Sie es gleich noch einmal.' },
    fr: { aria: 'Newsletter', label: "Inscription gratuite par e-mail", ph: 'name@example.com', btn: "Poursuivre mon inscription gratuite", note: "Créez un code à 6 chiffres après votre inscription.", ok: "Connectez-vous pour consulter votre solde de pass dans votre compte.", emailErr: 'Veuillez saisir une adresse e-mail valide.', err: 'Merci de réessayer dans un instant.' },
    es: { aria: 'Newsletter', label: "Registro gratuito por correo", ph: 'name@example.com', btn: "Continuar con el registro gratuito", note: "Crea un PIN de 6 dígitos al registrarte.", ok: "Inicia sesión para consultar tus pases disponibles en tu cuenta.", emailErr: 'Introduce una dirección de correo válida.', err: 'Inténtalo de nuevo en un momento.' }
  };
  var AUTH = {
    ko: { loginT: '로그인', loginS: '이메일을 넣고 [다음 · 6자리 번호 입력]을 누르면 6자리 간편 번호 숫자판이 열려요. 이 기기에서는 다음부터 자동으로 로그인됩니다.', signupT: '무료 등록', signupS: "등록 후 6자리 PIN을 설정하세요.", email: '이메일', loginB: '다음 · 6자리 번호 입력', signupB: '무료 등록하기', close: '닫기', sentLogin: '✓ 6자리 간편 번호를 입력해 주세요.', sentSignup: '✓ 등록 완료 — 이제 6자리 간편 번호를 정해 주세요.', emailExists: '이미 가입된 이메일이에요 — 6자리 간편 번호로 바로 로그인해 주세요!', forgotLink: '번호를 잊으셨나요? 이메일 인증코드로 재설정', forgotSent: '✓ 인증코드를 메일로 보냈어요 — 메일의 코드로 6자리 번호를 다시 정할 수 있어요.', busy: '처리 중…', need: '이메일 주소를 입력해 주세요.', cons: '개인정보 처리방침과 주 1회 뉴스레터 수신에 동의합니다. 뉴스레터는 언제든 해지할 수 있습니다.' },
    en: { loginT: 'Log in', loginS: 'Enter your email and tap [Next · 6-digit code] — the 6-digit quick PIN pad opens. On this device you’ll be signed in automatically next time.', signupT: 'Free sign-up', signupS: "Set a 6-digit PIN after signing up.", email: 'Email', loginB: 'Next · enter 6-digit code', signupB: 'Sign up free', close: 'Close', sentLogin: '✓ Please enter your 6-digit quick PIN.', sentSignup: '✓ Signed up — now set your 6-digit quick PIN.', emailExists: 'This email is already registered — log in right away with your 6-digit quick PIN!', forgotLink: 'Forgot your PIN? Reset it with an email verification code', forgotSent: '✓ We sent a verification code by email — use it to set a new 6-digit PIN.', busy: 'Working…', need: 'Please enter your email address.', cons: 'I agree to the privacy policy and the weekly newsletter. I can unsubscribe at any time.' },
    ja: { loginT: 'ログイン', loginS: 'メールアドレスを入れて［次へ・6桁の暗証番号入力］を押すと、6桁の暗証番号パッドが開きます。この端末では次回から自動でログインされます。', signupT: '無料登録', signupS: "登録後、6桁の暗証番号を設定してください。", email: 'メールアドレス', loginB: '次へ・6桁の暗証番号入力', signupB: '無料登録する', close: '閉じる', sentLogin: '✓ 6桁の暗証番号を入力してください。', sentSignup: '✓ 登録完了 — 続けて6桁の暗証番号を決めてください。', emailExists: 'すでに登録済みのメールアドレスです — 6桁の暗証番号ですぐログインできます！', forgotLink: '暗証番号を忘れた方 — メール認証コードで再設定', forgotSent: '✓ 認証コードをメールで送りました — メールのコードで6桁の番号を決め直せます。', busy: '処理中…', need: 'メールアドレスを入力してください。', cons: 'プライバシーポリシーと週1回のメール配信に同意します。配信はいつでも停止できます。' },
    zh: { loginT: '登入', loginS: '輸入電子郵件並按［下一步・輸入 6 位數簡易密碼］，就會打開 6 位數密碼鍵盤。在這台裝置下次起會自動登入。', signupT: '免費註冊', signupS: "註冊後請設定 6 位數密碼。", email: '電子郵件', loginB: '下一步・輸入 6 位數密碼', signupB: '免費註冊', close: '關閉', sentLogin: '✓ 請輸入 6 位數簡易密碼。', sentSignup: '✓ 註冊完成 — 接著請設定 6 位數簡易密碼。', emailExists: '這個電子郵件已經註冊過了 — 請用 6 位數簡易密碼直接登入！', forgotLink: '忘記密碼了嗎？用電子郵件驗證碼重新設定', forgotSent: '✓ 驗證碼已寄到信箱 — 用信中的驗證碼即可重新設定 6 位數密碼。', busy: '處理中…', need: '請輸入電子郵件地址。', cons: '我同意隱私權政策並訂閱每週電子報。我可以隨時取消訂閱。' },
    de: { loginT: 'Anmelden', loginS: 'E-Mail eingeben und auf [Weiter · 6-stellige PIN eingeben] tippen – das 6-stellige PIN-Tastenfeld öffnet sich. Auf diesem Gerät bleiben Sie ab dem nächsten Mal automatisch angemeldet.', signupT: 'Kostenlos anmelden', signupS: "Legen Sie nach der Registrierung eine sechsstellige PIN fest.", email: 'E-Mail', loginB: 'Weiter · 6-stellige PIN eingeben', signupB: 'Kostenlos anmelden', close: 'Schließen', sentLogin: '✓ Bitte geben Sie Ihre 6-stellige PIN ein.', sentSignup: '✓ Registriert — legen Sie jetzt Ihre 6-stellige PIN fest.', emailExists: 'Diese E-Mail ist bereits registriert – melden Sie sich sofort mit Ihrer 6-stelligen PIN an!', forgotLink: 'PIN vergessen? Mit einem E-Mail-Bestätigungscode zurücksetzen', forgotSent: '✓ Wir haben einen Bestätigungscode per E-Mail gesendet – damit legen Sie eine neue 6-stellige PIN fest.', busy: 'Wird verarbeitet…', need: 'Bitte geben Sie Ihre E-Mail-Adresse ein.', cons: 'Ich stimme der Datenschutzerklärung und dem wöchentlichen Newsletter zu. Ich kann ihn jederzeit abbestellen.' },
    fr: { loginT: 'Connexion', loginS: 'Saisissez votre e-mail et touchez [Suivant · code à 6 chiffres] : le pavé du code PIN à 6 chiffres s’ouvre. Sur cet appareil, vous serez connecté(e) automatiquement la prochaine fois.', signupT: 'Inscription gratuite', signupS: "Créez un code à 6 chiffres après votre inscription.", email: 'E-mail', loginB: 'Suivant · saisir le code à 6 chiffres', signupB: 'S’inscrire gratuitement', close: 'Fermer', sentLogin: '✓ Veuillez saisir votre code PIN à 6 chiffres.', sentSignup: '✓ Inscription terminée — choisissez maintenant votre code PIN à 6 chiffres.', emailExists: 'Cet e-mail est déjà inscrit — connectez-vous tout de suite avec votre code PIN à 6 chiffres !', forgotLink: 'Code PIN oublié ? Réinitialisez-le avec un code de vérification par e-mail', forgotSent: '✓ Nous avons envoyé un code de vérification par e-mail — utilisez-le pour choisir un nouveau code PIN à 6 chiffres.', busy: 'Traitement…', need: 'Veuillez saisir votre adresse e-mail.', cons: 'J’accepte la politique de confidentialité et la lettre hebdomadaire. Je peux me désabonner à tout moment.' },
    es: { loginT: 'Entrar', loginS: 'Escribe tu correo y pulsa [Siguiente · código de 6 dígitos]: se abre el teclado del PIN de 6 dígitos. En este dispositivo entrarás automáticamente la próxima vez.', signupT: 'Registro gratis', signupS: "Crea un PIN de 6 dígitos al registrarte.", email: 'Correo', loginB: 'Siguiente · escribir código de 6 dígitos', signupB: 'Registrarme gratis', close: 'Cerrar', sentLogin: '✓ Escribe tu PIN de 6 dígitos.', sentSignup: '✓ Registro completado — ahora elige tu PIN de 6 dígitos.', emailExists: 'Este correo ya está registrado — ¡inicia sesión al instante con tu PIN de 6 dígitos!', forgotLink: '¿Olvidaste tu PIN? Restablécelo con un código de verificación por correo', forgotSent: '✓ Enviamos un código de verificación a tu correo: úsalo para elegir un nuevo PIN de 6 dígitos.', busy: 'Procesando…', need: 'Escribe tu dirección de correo.', cons: 'Acepto la política de privacidad y el boletín semanal. Puedo cancelar la suscripción en cualquier momento.' }
  };
  var AUTH_API = 'https://korenart-reviews-api.korenart2030.workers.dev/api/member';
  function authT() { return AUTH[LANG] || AUTH.en; }
  function missionT() { return MISSION[LANG] || MISSION.en; }

  /* 오렌지 미션 배너 — Store 허브에는 정적으로 이미 있고, GAMEOK 허브·Fortune 에는 없으므로 같은 마크업을 주입 */
  function injectMission() {
    try {
      if (PAGE !== 'hub' && PAGE !== 'fortune') return;   /* Store 허브는 HTML 에 있음 */
      if (document.getElementById('km-hero-form')) return;
      var hero = document.querySelector('header.hero');
      if (!hero || !hero.parentNode) return;
      var m = missionT();
      var t = authT();
      var sec = document.createElement('section');
      sec.className = 'km-hero-form';
      sec.id = 'km-hero-form';
      sec.setAttribute('data-km-hero-form', '1');
      sec.setAttribute('data-km-lang', LANG);
      sec.setAttribute('aria-label', m.aria);
      sec.innerHTML = '<div class="wrap">' +
        '<form class="kmhf" id="km-hero-form-el" novalidate>' +
        '<label class="kmhf__label" for="km-hero-email">' + m.label + '</label>' +
        '<div class="kmhf__row">' +
        '<input id="km-hero-email" class="kmhf__input" type="email" name="email" inputmode="email" autocomplete="email" placeholder="' + m.ph + '" aria-label="' + m.email + '">' +
        '<button type="submit" class="kmhf__btn" id="km-hero-submit">' + m.btn + '</button>' +
        '</div>' +
        '<p class="kmhf__note">' + m.note + '</p>' +
        '<p class="kmhf__msg" id="km-hero-msg" data-km-msg="1" role="alert" aria-live="polite"></p>' +
        '</form></div>';
      hero.parentNode.insertBefore(sec, hero.nextSibling);
      var form = sec.querySelector('form');
      form.addEventListener('submit', function (ev) {
        if (window.KorenartMember) return;   /* Store 의 member 스크립트가 처리 */
        ev.preventDefault();
        var inp = form.querySelector('input[type=email]');
        var msg = form.querySelector('[data-km-msg]');
        var btn = form.querySelector('button[type=submit]');
        var email = ((inp && inp.value) || '').trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { if (msg) { msg.setAttribute('data-km-tone', 'err'); msg.textContent = m.emailErr; } try { inp.focus(); } catch (e) {} return; }
        if (btn) { btn.disabled = true; btn.textContent = t.busy; }
        if (btn) { btn.disabled = false; btn.textContent = m.btn; }
        openAuth('signup',{email:email});
      });
    } catch (e) {}
  }

  function apiPost(action, payload) {
    return new Promise(function (resolve, reject) {
      try {
        var body = JSON.stringify(Object.assign({ action: action }, payload || {}));
        fetch(AUTH_API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: body, redirect: 'follow' })
          .then(function (r) { return r.text(); })
          .then(function (tx) {
            var j = null; try { j = JSON.parse(tx); } catch (e) {}
            if (j && j.ok === true) resolve(j.data || {});
            else reject((j && j.error) || { code: 'SERVER_ERROR' });
          }).catch(function () { reject({ code: 'NETWORK' }); });
      } catch (e) { reject({ code: 'NETWORK' }); }
    });
  }
  function saveSession(token, member, email) {
    try { if (token) localStorage.setItem('korenart_member_token_v1', token); } catch (e) {}
    try { if (member) localStorage.setItem('korenart_member_v1', JSON.stringify(member)); } catch (e) {}
    try { if (email || (member && member.email)) localStorage.setItem('knplay_member_email_v1', email || member.email); } catch (e) {}
  }

  /* 로그인 / 무료등록 — 앱 설정과 같은 제자리 팝업 */
  var AUTH_OV = null, previousFocus = null;
  function closeAuth() {
    try { if (AUTH_OV && AUTH_OV.parentNode) AUTH_OV.parentNode.removeChild(AUTH_OV); } catch (e) {}
    AUTH_OV = null;
    restoreControl(previousFocus);
    previousFocus = null;
    try { document.removeEventListener('keydown', authEsc, true); } catch (e) {}
  }
  function authEsc(ev) {
    if (ev.key === 'Tab' && AUTH_OV) {
      var nodes = Array.from(AUTH_OV.querySelectorAll('button:not([disabled]),input:not([disabled]),a[href]')).filter(function (el) {return el.getClientRects().length;});
      var next = ev.shiftKey ? nodes[nodes.length - 1] : nodes[0];
      if (next && ((!ev.shiftKey && document.activeElement === nodes[nodes.length - 1]) || (ev.shiftKey && document.activeElement === nodes[0]))) {
        ev.preventDefault(); next.focus();
      }
    }
    if (ev.key === 'Escape') { try { ev.stopPropagation(); } catch (e) {} closeAuth(); } }

  /* 2026-12-24 Wave 15.1 #73098 — 6자리 PIN 설정 안내를 앱 설정(무료 등록) 팝업에서도 자연 연결: pin6-wire 모듈 로더 */
  var __pin6Wait = [], __pin6Loading = false;
  function ensurePin6(cb) {
    try {
      if (window.KorenartPin6 && typeof window.KorenartPin6.openPad === 'function') { cb(); return; }
      __pin6Wait.push(cb);
      if (__pin6Loading) return;
      __pin6Loading = true;
      var base = (location.hostname && location.hostname.indexOf('gameok') >= 0) ? 'https://korenart.kr' : '';
      var v = '?v=20261225w6';
      if (!document.getElementById('kpin6-css')) {
        var l = document.createElement('link'); l.id = 'kpin6-css'; l.rel = 'stylesheet';
        l.href = base + '/store/assets/js/pin6-wire.css' + v;
        (document.head || document.documentElement).appendChild(l);
      }
      var done = function () { __pin6Loading = false; var q = __pin6Wait.slice(); __pin6Wait = []; for (var i = 0; i < q.length; i++) { try { q[i](); } catch (e) {} } };
      var sc = document.getElementById('kpin6-js');
      if (!sc) {
        sc = document.createElement('script'); sc.id = 'kpin6-js'; sc.src = base + '/store/assets/js/pin6-wire.js?v=ka20-aa6dfab0c3fbf4c8'; sc.async = true;
        sc.addEventListener('load', function () { setTimeout(done, 120); });
        sc.addEventListener('error', function () { setTimeout(done, 60); });
        document.head.appendChild(sc);
      } else {
        sc.addEventListener('load', function () { setTimeout(done, 120); });
        setTimeout(done, 1800);
      }
    } catch (e) { try { cb(); } catch (e2) {} }
  }
  /* W151_73098 */
  function openAuth(view, opts) { /* KPB_WAVE11 */
    try {
      closeAuth();
      var t = authT();
      var signup = view === 'signup';
      opts = opts || {};
      var presetEmail = String(opts.email || '').trim();
      var bubbleKey = opts.bubbleKey || 'login_guide';
      var ov = document.createElement('div');
      previousFocus = opts.opener || document.activeElement;
      ov.id = 'mpf-auth-ov';
      ov.setAttribute('aria-labelledby','mpf-auth-title');
      ov.setAttribute('role', 'dialog');
      ov.setAttribute('aria-modal', 'true');
      ov.style.cssText = 'position:fixed;inset:0;z-index:100001;background:rgba(15,23,42,.58);display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;';
      var card = document.createElement('div');
      card.style.cssText = 'position:relative;width:100%;max-width:380px;max-height:86vh;overflow:auto;background:#FFFFFF;border-radius:18px;padding:20px 18px 18px;box-shadow:0 18px 50px rgba(0,0,0,.32);font-family:inherit;color:#10368B;box-sizing:border-box;';
      card.innerHTML =
        '<button type="button" data-mpf-auth="close" aria-label="' + t.close + '" style="position:absolute;top:10px;right:12px;width:34px;height:34px;border:0;border-radius:999px;background:#EEF3FB;color:#10368B;font-size:20px;font-weight:700;line-height:1;cursor:pointer;">×</button>' +
        '<div id="mpf-auth-bubble" data-kpb-host="auth" style="margin:0 0 12px;"></div>' +
        '<h2 id="mpf-auth-title" style="margin:0 0 6px;font-size:20px;font-weight:800;color:#10368B;letter-spacing:-.01em;">' + (signup ? t.signupT : t.loginT) + '</h2>' +
        '<p style="margin:0 0 14px;font-size:14px;font-weight:500;line-height:1.45;color:#475569;">' + (signup ? t.signupS : t.loginS) + '</p>' +
        '<form id="mpf-auth-form" novalidate>' +
        '<label for="mpf-auth-email" style="display:block;margin:0 0 5px;font-size:13px;font-weight:600;color:#10368B;">' + t.email + '</label>' +
        '<input id="mpf-auth-email" type="email" inputmode="email" autocomplete="email" placeholder="you@example.com" style="width:100%;box-sizing:border-box;min-height:46px;padding:10px 12px;border:1.5px solid #C5D4EE;border-radius:12px;background:#F3F6FB;color:#1F2937;font:inherit;font-size:16px;">' +
        (signup ? '<label class="mpf-consent"><input type="checkbox" id="mpf-consent" required><span>' + t.cons + '</span></label>' : '') +
        '<p id="mpf-auth-msg" role="alert" aria-live="polite" style="margin:8px 0 0;font-size:13px;font-weight:600;line-height:1.4;min-height:18px;color:#B3261E;"></p>' +
        '<button type="submit" id="mpf-auth-submit" style="margin-top:10px;width:100%;min-height:48px;padding:10px 14px;border:0;border-radius:12px;background:#10368B;color:#FFFFFF;font:inherit;font-size:16px;font-weight:700;cursor:pointer;">' + (signup ? t.signupB : t.loginB) + '</button>' +
        (!signup ? '<button type="button" id="mpf-auth-forgot" style="margin-top:8px;width:100%;min-height:36px;padding:6px 4px;border:0;border-radius:8px;background:transparent;color:#475569;font:inherit;font-size:12.5px;font-weight:600;line-height:1.45;text-decoration:underline;cursor:pointer;">' + t.forgotLink + '</button>' : '') +
        '</form>';
      ov.appendChild(card);
      document.body.appendChild(ov);
      AUTH_OV = ov;
      document.addEventListener('keydown', authEsc, true);
      ov.addEventListener('click', function (ev) { if (ev.target === ov) closeAuth(); });
      card.querySelector('[data-mpf-auth="close"]').addEventListener('click', closeAuth);
      var form = card.querySelector('#mpf-auth-form');
      var inp = card.querySelector('#mpf-auth-email');
      var msg = card.querySelector('#mpf-auth-msg');
      var btn = card.querySelector('#mpf-auth-submit');
      var fg = card.querySelector('#mpf-auth-forgot');
      if (fg) fg.addEventListener('click', function (ev) {
        ev.preventDefault();
        var emF = (inp.value || '').trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emF)) { msg.style.color = '#B3261E'; msg.setAttribute('data-tone', 'err'); msg.textContent = t.need; try { inp.focus(); } catch (e) {} return; }
        msg.style.color = '#475569'; msg.setAttribute('data-tone', 'info'); msg.textContent = t.busy;
        apiPost('pin_reset_request', { email: emF, lang: LANG }).then(function (dF) {
          msg.style.color = '#0E7A5F'; msg.setAttribute('data-tone', 'ok');
          msg.textContent = (dF && dF.message) || t.forgotSent || t.sentLogin;
        }).catch(function (errF) {
          msg.style.color = '#B3261E'; msg.setAttribute('data-tone', 'err'); msg.textContent = (errF && errF.message) || missionT().err || t.need;
        });
      });
      if (presetEmail) { try { inp.value = presetEmail; } catch (ePe) {} }
      try { if (window.korenPetBubble && korenPetBubble.inline) korenPetBubble.inline(card.querySelector('[data-kpb-host]'), bubbleKey); } catch (eKb1) {}
      try { if (window.korenPet && korenPet.say) korenPet.say(bubbleKey); } catch (eKb2) {}
      setTimeout(function () { try { inp.focus(); } catch (e) {} }, 60);
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var email = (inp.value || '').trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { msg.style.color = '#B3261E'; msg.setAttribute('data-tone', 'err'); msg.textContent = t.need;  /* W151_73098 */ try { inp.focus(); } catch (e) {} return; }
        if (btn.disabled) return;
        var consent=card.querySelector('#mpf-consent');
        if (signup && (!consent || !consent.checked)) {
          msg.setAttribute('data-tone','err'); msg.style.color='#b3261e'; msg.textContent=t.cons;
          if(consent) consent.focus();
          return;
        }
        msg.style.color = '#475569'; msg.setAttribute('data-tone', 'info'); msg.textContent = t.busy;
        btn.disabled = true;

        if (!signup) {
          var goPin = function () {
            btn.disabled = false;
            msg.style.color = '#0E7A5F'; msg.setAttribute('data-tone', 'ok');
            msg.textContent = t.sentLogin || '';
            var __openPad = function () {
              try {
                if (window.KorenartPin6 && typeof window.KorenartPin6.openPad === 'function') {
                  window.KorenartPin6.openPad({ mode: 'login', email: email, lang: LANG, onDone: function (data) {
                    if (!data || !data.token) return;
                    if (lsGet('korenart_member_token_v1') !== data.token) {
                      saveSession(data.token, data.member, email);
                      refresh();
                      if (window.KTlLoop && KTlLoop.refresh) KTlLoop.refresh();
                      document.dispatchEvent(new CustomEvent('km:member'));
                    }
                    document.dispatchEvent(new CustomEvent('kp:pin-login-complete'));
                  } });
                  closeAuth();
                  return true;
                }
              } catch (eP1) {}
              return false;
            };
            ensurePin6(function () {
              if (!__openPad()) { msg.style.color = '#B3261E'; msg.setAttribute('data-tone', 'err'); msg.textContent = missionT().err || t.need; }
            });
          };
          goPin();
          return;
        }
        var action = 'signup';
        var payload = { email: email, lang: LANG };
        if (signup) { payload.consent_newsletter = consent.checked; payload.consent_privacy = consent.checked; payload.interests = ['book']; var refCode=window.KPInviteCode();if(refCode)payload.referred_by=refCode; } /* KPB_HOTFIX_73098 */
        apiPost(action, payload).then(function (data) {
          btn.disabled = false;
          if (data && data.token) { try{if(action==="signup"){localStorage.removeItem("korenart_ref_v1");localStorage.removeItem("korenart_ref_code_v1")}}catch(_){}
            saveSession(data.token, data.member, email);
            msg.style.color = '#0E7A5F'; msg.setAttribute('data-tone', 'ok'); msg.textContent = t.sentSignup;  /* W151_73098 */
            refresh();
            try { if (window.KTlLoop && KTlLoop.refresh) KTlLoop.refresh(); } catch (e) {}
            try { document.dispatchEvent(new CustomEvent('km:member')); } catch (e) {}
            try { var b = document.getElementById('km-hero-form'); if (b) b.style.display = 'none'; } catch (e) {}
            try { if (window.korenPet && korenPet.say) korenPet.say('signup_done'); sessionStorage.setItem(('korenart_pet_bubble_pending_v1' + '_' + LANG), 'signup_done'); } catch (eKbS) {}
            /* 2026-12-24 Wave 15.1 #73098 — 성공: 초록 문구 → 6자리 PIN 설정 안내로 자연 연결 → 닫고 새로고침.
               · data-tone="ok" 로 CSS !important 빨간색 덮어쓰기 방지
               · core.js 모달 일시정지 가드(200ms↑)에 걸려 영원히 닫히지 않던 타이머 → __kpKeepAlive 로 가드 우회 */
            var __kpinTok = data.token;
            var __kpinGo = function () {
              closeAuth();
              var __openPad = function () {
                try {
                  if (window.KorenartPin6 && typeof window.KorenartPin6.openPad === 'function') {
                    window.KorenartPin6.openPad({ mode: 'set', token: __kpinTok, lang: LANG, onDone: function () { try { location.reload(); } catch (e) {} } });
                    return true;
                  }
                } catch (eP6) {}
                return false;
              };
              if (__openPad()) return;
              ensurePin6(function () {
                if (__openPad()) return;
                try { location.reload(); } catch (e) {}
              });
            };
            __kpinGo.__kpKeepAlive = true;
            setTimeout(__kpinGo, 500);
          } else if (!signup && data && data.registered === false) {
            /* 2026-12-24 Wave 11 #71486 — 미가입 이메일: 방금 입력한 이메일 그대로 [무료등록] 화면으로 자동 전환 */
            try { openAuth('signup', { email: email, bubbleKey: 'login_unregistered' }); } catch (eSw) {}
            return;
          } else {
            msg.style.color = '#0E7A5F'; msg.setAttribute('data-tone', 'ok'); msg.textContent = signup ? ((data && data.message) || t.sentSignup) : t.sentLogin;  /* W151_73098 */
            try { if (!signup && window.korenPet && korenPet.say) korenPet.say('login_sent'); } catch (eKbL) {}
            try { if (signup && window.korenPet && korenPet.say) korenPet.say('signup_done'); } catch (eKbD) {}
            try { var b2 = document.getElementById('km-hero-form'); if (signup && b2) b2.style.display = 'none'; } catch (e) {}
            refresh();
          }
        }).catch(function (err) {
          btn.disabled = false;
          msg.style.color = '#B3261E'; msg.setAttribute('data-tone', 'err');  /* W151_73098 */
          var code = err && err.code;
          if (code === 'EMAIL_EXISTS') { msg.style.color = '#0E7A5F'; msg.setAttribute('data-tone', 'ok'); msg.textContent = t.emailExists || t.sentLogin; try { openAuth('login', { email: (inp.value || '').trim(), bubbleKey: 'login_guide' }); } catch (eAE2) {} }
          else if (code === 'INVALID_EMAIL') msg.textContent = (missionT().emailErr || t.need);
          else if (code === 'RATE_LIMITED') msg.textContent = ({ko:'잠시 후 다시 시도해 주세요.',en:'Please try again later.',ja:'しばらくしてからもう一度お試しください。',zh:'請稍後再試。',de:'Bitte versuchen Sie es später erneut.',fr:'Veuillez réessayer plus tard.',es:'Vuelve a intentarlo más tarde.'})[LANG] || T.error;
          else msg.textContent = (err && err.message) || missionT().err || t.need; /* KPB_HOTFIX_73098 */
        });
      });
    } catch (e) {}
  }

  /* 2026-12-24 Wave 11 #71518 — 전 이벤트 반려친구 말풍선 모듈 로더(공통 1모듈 · 1회) */
  function ensurePetBubble() {
    try {
      var base = (IS_GAMEOK ? KA : '') + '/pet/shared/';
      if (!document.getElementById('kpb-css')) {
        var l = document.createElement('link'); l.id = 'kpb-css'; l.rel = 'stylesheet'; l.href = base + 'pet-event-bubble.css?v=20261226r13';
        (document.head || document.documentElement).appendChild(l);
      }
      if (!window.korenPetBubble && !document.getElementById('kpb-js')) {
        var s = document.createElement('script'); s.id = 'kpb-js'; s.src = base + 'pet-event-bubble.js?v=20261226s16'; s.defer = true;
        document.head.appendChild(s);
      }
    } catch (eKb) {}
  }
  function doLogout() {
    try {
      var tk = lsGet('korenart_member_token_v1');
      if (tk) {
        fetch('https://korenart-reviews-api.korenart2030.workers.dev/api/member?action=logout', {
          method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          keepalive: true, body: JSON.stringify({ action: 'logout', token: tk }) }).catch(function () {});
      }
    } catch (e) {}
    try { localStorage.removeItem('korenart_member_token_v1'); localStorage.removeItem('korenart_member_v1'); localStorage.removeItem('knplay_member_email_v1'); localStorage.removeItem('knplay_token_v1'); } catch (e) {}
    try { try { document.cookie = 'korenart_member_token_v1=; Path=/; Max-Age=0; SameSite=Lax'; } catch (e0) {} } catch (e) {}
    try {
      if (window.KorenartMember && window.KorenartMember.clearSession) window.KorenartMember.clearSession();
      else document.dispatchEvent(new CustomEvent('km:member'));
    } catch (e) {}
    refresh();
    try { sessionStorage.setItem(('korenart_pet_bubble_pending_v1' + '_' + LANG), 'logout'); } catch (_) {}
    try { location.reload(); } catch (e) {}
  }
  function refresh() { try { renderUtil(); } catch (e) {} }


  /* 2026-12-24 v3 — 4탭(책·웹툰|게임|사주·운세|쇼핑)이 390px 에서도 1줄에 꽉 차도록 글씨 자동 맞춤 */
  function fitTabs() {
    try {
      var root = document.getElementById('mpf');
      var tabs = root && root.querySelectorAll('#mpf-tabs .kptab');
      if (!root || !tabs || !tabs.length) return;
      var fs = 17;
      root.style.setProperty('--kptab-fs', fs + 'px', 'important');
      for (var g = 0; g < 28; g++) {
        var ok = true;
        for (var i = 0; i < tabs.length; i++) {
          if (tabs[i].scrollWidth > tabs[i].clientWidth + 1) { ok = false; break; }
          /* 2026-12-25 Wave 15.3 (육안검수) — fr 전용: 중앙정렬 텍스트가 좌우 테두리에 닿지 않도록 글씨 실폭 기준 여유 4px 이상 확보(390 실측 5px).
             다른 6개국은 위 scrollWidth 조건만 그대로라 계산 결과 변화 0. */
          if (LANG === 'fr' || LANG === 'en' || LANG === 'es' || LANG === 'de') {
            try {
              var rg = document.createRange(); rg.selectNodeContents(tabs[i]);
              if (rg.getBoundingClientRect().width > tabs[i].clientWidth - 4) { ok = false; break; }
            } catch (eRg) {}
          }
        }
        if (ok) break;
        fs -= 0.5;
        if (fs < 9) break;
        root.style.setProperty('--kptab-fs', fs + 'px', 'important');
      }
    } catch (e) {}
  }

  function mount() {
    try {
      var prebuilt = document.getElementById('mpf');
      if (prebuilt && !prebuilt.hasAttribute('data-static')) return;
      try { ensurePetBubble(); } catch (eKb0) {}
      /* 구 헤더 흔적 정리 (혹시 먼저 마운트된 경우) */
      var oldTabs = document.querySelectorAll('nav.kptabs[data-kp-tabs]:not(#mpf-tabs), .ksm-bar');
      for (var i = 0; i < oldTabs.length; i++) {
        if (oldTabs[i].parentNode) oldTabs[i].parentNode.removeChild(oldTabs[i]);
      }
      document.documentElement.classList.add('mpf-on');
      try { document.documentElement.setAttribute('data-mpf-page', PAGE); } catch (e) {}

      var root = el('div', { id: 'mpf', 'data-mpf': 'root', 'data-mpf-page': PAGE, 'data-mpf-lang': LANG });

      /* Row 1 (ui2 — 로고 왼쪽 + 우측 버튼 가로 한 줄, 390px 모바일도 줄바꿈 없음) */
      var r1 = el('div', { class: 'mpf-row1', 'data-mpf': 'row1' });
      /* 2026-12-23 ui2 — 한 단어 KORENART 워드마크 3종 (global / ja / zh): 균등 자간, 정자 0°, #10368B */
      var LOGO_KIND = LANG === 'ja' ? 'ja' : (LANG === 'zh' ? 'zh' : 'global');
      var LOGO_H = LOGO_KIND === 'ja' ? '185' : (LOGO_KIND === 'zh' ? '189' : '104');
      var brand = el('a', { class: 'mpf-brand mpf-brand--logo', href: appQuery(storeHome()), 'aria-label': 'KORENART' });
      var kpMark = el('span', { class: 'mpf-kp', 'aria-hidden': 'true' });
      kpMark.appendChild(el('img', { class: 'mpf-kp__img mpf-kp__img--' + LOGO_KIND, src: (IS_GAMEOK ? GK : KA) + '/assets/brand/korenart-wordmark-' + LOGO_KIND + '.svg?v=20261223u1', alt: 'KORENART', width: '934', height: LOGO_H, decoding: 'async' }));
      brand.appendChild(kpMark);
      brand.appendChild(el('span', { class: 'mpf-brandtx' }, 'KORENART'));
      brand.addEventListener('click', function (ev) { if (INAPP) { ev.preventDefault(); location.replace(appQuery(storeHome())); } });
      r1.appendChild(brand);
      var rightEl = el('div', { class: 'mpf-right', 'data-mpf': 'right' });
      var lang = el('div', { class: 'mpf-lang', 'data-mpf': 'lang', role: 'navigation', 'aria-label': ({ ko: '언어', en: 'Language', ja: '言語', zh: '語言', de: 'Sprache', fr: 'Langue', es: 'Idioma' })[LANG] || 'Language' });
      MAIN4.forEach(function (t) {
        var a = el('a', { class: 'mpf-lang__a' + (t === LANG ? ' is-on' : ''), href: langHref(t), hreflang: t, lang: t, 'data-mpf-lang-btn': t }, NATIVE[t]);
        if (t === LANG) a.setAttribute('aria-current', 'true');
        a.addEventListener('click', function () { rememberLang(t); });
        lang.appendChild(a);
      });
      var moreWrap = el('span', { style: 'position:relative;display:inline-flex' });
      var moreBtn = el('button', { type: 'button', class: 'mpf-lang__more', 'data-mpf': 'lang-more', 'aria-haspopup': 'true', 'aria-expanded': 'false', 'aria-controls': 'mpf-lang-menu' }, (MAIN4.indexOf(LANG) < 0 ? NATIVE[LANG] : stripIco(T.more)) + ' ▾');
      var menu = el('span', { class: 'mpf-lang__menu', id: 'mpf-lang-menu', role: 'menu', hidden: 'hidden' });
      ['de', 'fr', 'es'].forEach(function (t) {
        var a = el('a', { class: t === LANG ? 'is-on' : '', href: langHref(t), role: 'menuitem', hreflang: t, lang: t, 'data-mpf-lang-btn': t }, NATIVE[t]);
        if (t === LANG) a.setAttribute('aria-current', 'true');
        a.addEventListener('click', function () { rememberLang(t); });
        menu.appendChild(a);
      });
      moreBtn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        var open = menu.hidden;
        menu.hidden = !open;
        moreBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      document.addEventListener('click', function () { if (!menu.hidden) { menu.hidden = true; moreBtn.setAttribute('aria-expanded', 'false'); } });
      document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && !menu.hidden) { menu.hidden = true; moreBtn.setAttribute('aria-expanded', 'false'); } if (ev.key === 'Escape' && MODAL.open) closeStart(); });
      moreWrap.appendChild(moreBtn); moreWrap.appendChild(menu);
      lang.appendChild(moreWrap);
      rightEl.appendChild(lang);

      /* 2026-12-23 ui2 — 모바일(≤900px) 컴팩트 언어 메뉴: 현재 언어 1버튼 + 7개국 목록 */
      var mlang = el('div', { class: 'mpf-langm', 'data-mpf': 'langm' });
      var mlangBtn = el('button', { type: 'button', class: 'mpf-langm__btn', 'data-mpf': 'langm-btn', 'aria-haspopup': 'true', 'aria-expanded': 'false', 'aria-controls': 'mpf-langm-menu', 'aria-label': lang.getAttribute('aria-label') + ': ' + NATIVE[LANG] });
      mlangBtn.appendChild(el('span', {class:'mpf-language-code'}, LANG.toUpperCase() + ' ▾'));
      mlangBtn.appendChild(el('span', {class:'mpf-language-name'}, NATIVE[LANG] + ' ▾'));
      var mlangMenu = el('span', { class: 'mpf-langm__menu', id: 'mpf-langm-menu', role: 'menu', hidden: 'hidden' });
      LANGS.forEach(function (t) {
        var ma = el('a', { class: t === LANG ? 'is-on' : '', href: langHref(t), role: 'menuitem', hreflang: t, lang: t, 'data-mpf-lang-btn': t }, NATIVE[t]);
        if (t === LANG) ma.setAttribute('aria-current', 'true');
        ma.addEventListener('click', function () { rememberLang(t); });
        mlangMenu.appendChild(ma);
      });
      mlangBtn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        var open = mlangMenu.hidden;
        mlangMenu.hidden = !open;
        mlangBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      document.addEventListener('click', function () { if (!mlangMenu.hidden) { mlangMenu.hidden = true; mlangBtn.setAttribute('aria-expanded', 'false'); } });
      document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && !mlangMenu.hidden) { mlangMenu.hidden = true; mlangBtn.setAttribute('aria-expanded', 'false'); } });
      mlang.appendChild(mlangBtn); mlang.appendChild(mlangMenu);
      rightEl.appendChild(mlang);

      /* Row 1 우측 — 유틸 버튼(열람권·로그인/무료등록·시작 화면) */
      utilEl = el('div', { class: 'mpf-util', 'data-mpf': 'util' });
      rightEl.appendChild(utilEl);
      r1.appendChild(rightEl);
      root.appendChild(r1);

      /* Row 2 — 3탭 */
      var nav = el('nav', { class: 'kptabs', id: 'mpf-tabs', 'data-kp-tabs': '1', 'data-mpf': 'tabs', 'aria-label': 'KORENART' });
      var track = el('div', { class: 'kptabs__track' });
      function addTab(key, href, label, aria, on) {
        var a = el('a', { class: 'kptab' + (on ? ' kptab--on' : ''), 'data-kptab': key, href: appQuery(href), 'aria-label': aria }, stripIco(label));
        var full = a.textContent;
        var compact = {en:['Books','Games','Chart','Shop'],de:['Bücher','Spiele','Sterne','Shop'],fr:['Livres','Jeux','Thème astral','Boutique'],es:['Libros','Juegos','Carta natal','Tienda'],ja:['本・漫画','ゲーム','占い・運勢','買い物']}[LANG];
        var col = track.children.length;
        var name = document.createElement('span');name.className='mpf-tab-name';
        name.textContent=full.replace(/([·・])/g,'$1\u200b');
        a.textContent='';a.appendChild(name);
        if(compact){var shortName=document.createElement('span');shortName.className='mpf-tab-short';shortName.textContent=compact[col]||full;a.appendChild(shortName);}
        if (on) a.setAttribute('aria-current', 'page');
        if (INAPP) a.addEventListener('click', function (ev) { ev.preventDefault(); location.replace(appQuery(href)); });
        track.appendChild(a);
      }
      addTab('books', storeHome(), T.tabs[0], T.tabsAria[0], ACTIVE === 'books');
      addTab('games', gamesHome(), T.tabs[1], T.tabsAria[1], ACTIVE === 'games');
      addTab('fortune', fortuneHome(), T.tabs[2], T.tabsAria[2], ACTIVE === 'fortune');
      addTab('shop', shopHome(), T.tabs[3], T.tabsAria[3], ACTIVE === 'shop');
      nav.appendChild(track);
      root.appendChild(nav);

      var host = document.body || document.documentElement;
      var focused = prebuilt && prebuilt.contains(document.activeElement) ? document.activeElement : null;
      if (prebuilt) prebuilt.replaceWith(root);
      else host.insertBefore(root, host.firstChild);
      document.documentElement.classList.remove('mpf-pending');
      if (focused) {
        var links = root.querySelectorAll('a');
        for (var k = 0; k < links.length; k++) {
          if (links[k].href === focused.href && links[k].className === focused.className) {
            links[k].focus({preventScroll:true}); break;
          }
        }
      }
      try { syncActiveTabs(); } catch (e) {}
      try { fitTabs(); setTimeout(fitTabs, 80); setTimeout(fitTabs, 400); } catch (e) {}
      try { window.addEventListener('resize', function () { try { fitTabs(); } catch (e) {} }); } catch (e) {}
      renderUtil();
      try { injectMission(); } catch (e) {}

      /* 로그인 상태·열람권 갱신 */
      document.addEventListener('km:member', refresh);
      document.addEventListener('kp:tickets-changed', refresh);
      window.addEventListener('storage', function (ev) { if (!ev.key || ev.key === 'korenart_member_token_v1' || ev.key === 'korenart_member_v1') refresh(); });
      window.addEventListener('pageshow', function () { try { syncActiveTabs(); } catch (e) {} refresh(); });
      window.addEventListener('popstate', function () { try { syncActiveTabs(); } catch (e) {} });
      setInterval(refresh, 2500);

      /* 2026-12-22 — korenart.kr(및 /play/ 미러)에서는 scope "/" 루트 서비스워커를 항상 등록해
         어느 페이지에서 설치해도 같은 단일 PWA(scope "/")가 되게 한다. */
      try {
        if (!IS_GAMEOK && 'serviceWorker' in navigator) {
          navigator.serviceWorker.register('/sw.js?v=20261225w7', { scope: '/', updateViaCache: 'none' }).then(function (reg) { try { reg.update().catch(function () { /* A cached page can remain available while offline. */ }); } catch (e) {} }).catch(function () {});
        }
      } catch (e) {}
      /* ?install=1 로 들어오면(korenart.kr) 시작 화면 설정 모달을 바로 열어 설치 버튼을 보여 준다 */
      if (INSTALL_INTENT && !INAPP) {
        try { setTimeout(function () { try { if (!MODAL.open) openStart(); } catch (e) {} }, 260); } catch (e) {}
      }
      /* 카드 표지 위 캡슐이 배지 옆에서 너무 좁아지면(56px 미만) 숨긴다 — 탭·검색 전환 뒤에도 다시 계산 */
      try {
        fitCardCats();
        setTimeout(fitCardCats, 500);
        window.addEventListener('resize', function () { try { fitCardCats(); } catch (e) {} });
        document.addEventListener('click', function () { setTimeout(fitCardCats, 60); }, true);
        document.addEventListener('input', function () { setTimeout(fitCardCats, 60); }, true);
      } catch (e) {}
    } catch (e) { if (window.console && console.warn) console.warn('master-frame:', e); }
  }

  function fitCardCats() {
    try {
      var medias = document.querySelectorAll('.card__media');
      for (var i = 0; i < medias.length; i++) {
        var m = medias[i];
        var cat = m.querySelector('.card__cat');
        if (!cat) continue;
        if (m.className.indexOf('mpf-cat-tight') >= 0) m.classList.remove('mpf-cat-tight');
        if (!m.querySelector('.badge-launch,.badge-free')) continue;
        var w = cat.clientWidth;
        if (w <= 0) continue;   /* 화면에 숨겨진 카드(미선택 탭·검색 제외) */
        if (w < 56) m.classList.add('mpf-cat-tight');
      }
    } catch (e) {}
  }

  window.KORENART_MASTER_FRAME = {
    version: VERSION, lang: LANG, page: PAGE, active: ACTIVE, inApp: INAPP, standalone: STANDALONE,
    openStart: openStart, closeStart: closeStart, openAuth: openAuth, closeAuth: closeAuth, injectMission: injectMission, getStartScreen: getStartScreen, curScreen: curScreen,
    setStartScreen: setStartScreen, refresh: refresh,
    installIntentUrl: installIntentUrl, onInstallClick: onInstallClick, fitCardCats: fitCardCats
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();

(function(){
  'use strict';
  var root=document.documentElement;
  if (root.dataset.mpfPage==='shop'||location.pathname.indexOf('/shop/')===0) return;
  var groups='#mpf,#mpf-auth-ov,.mpf-modal,#my-shortcuts,#recent-favs,.hero,.vipstrip,.vcstrip,.aistrip,.nyangbar,.roommodal,.gate__box,#kp-vip-banner,.kp-spot,.kp-spot-ov,.km-modal,.km-dialog,.km-mcard,.kmf,.km-uxhub,.ac-feature,.kp-w156-card,.km-share-end,.sec__lead,.sectionhead,.kcx-pillwrap,.gv-top,.gv-body button,.gd-rulebox,.result,.km-banner,.kp-adbox,.km-hero-form,.mz-gate,.kphf-panel,.kpb-toast,.ac-hub,.km-credit-sub,.submodal,.km-hint,.km-note,.km-invite,.bookcard .cta,.hub-tools,.sec__title,.kpb-intro__text';
  var ignore='script,style,pre,code,textarea,input,select,svg,canvas,[contenteditable],.kpb-avatar,.kp-companion,.gv-body [data-card],.gameboard,.gd-board,.kphf-face,[data-ad-status],ins';
  var prefix=/^(\s*)(?:(?:[⭐🌟🎮🎲🧩📘📖📚📗📕📙📝🎁📩📧📨💌🔊🔉🔔📢📣📱📌💡💬🗂🎓🏆🔥🚀🎉🎊🪙🎫🎟👑💎💰🛒🌈🎯✨✉💳🔑🔓🔒📂🧠🐶🐱🏅🎤🔍✅🙌💪😺🥳👉📍🎙💸💝🌱🧡💞⚡🪄🔮🤝🗓💵🤖🎧🎵☆]\uFE0F?)\s*)+(?=[^\s])/u;
  function clean(n) {
    var parent=n.parentElement;
    if(!parent||parent.closest(ignore))return;
    var txt=n.nodeValue;
    if(!txt||!prefix.test(txt))return;
    var next=txt.replace(prefix,'$1');
    if(next.trim().length>1&&parent.closest(groups)) n.nodeValue=next;
  }
  function scan(el){
    if(!el || el.nodeType!==1 || el.matches(ignore))return;
    var w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
    for(var t=w.nextNode();t;t=w.nextNode()) clean(t);
  }
  function attach(){
    if(!document.body||root.dataset.copyReady)return;
    root.dataset.copyReady='1';
    document.querySelectorAll(groups).forEach(scan);
    var observer=new MutationObserver(function(records) {
      records.forEach(function(m) {
        for(var i=0;i<m.addedNodes.length;i++){
          var e=m.addedNodes[i];
          if(e.nodeType===3){clean(e);continue}
          if(e.nodeType!==1||e.matches(ignore))continue;
          if(e.closest(groups))scan(e);
          else if(e.childElementCount&&!e.closest('.gv-body,#hub-games-grid,.page'))e.querySelectorAll(groups).forEach(scan);
        }
      });
    });
    observer.observe(document.body,{subtree:true,childList:true});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',attach,{once:true});
  else attach();
})();


(function(){if(document.getElementById('kp-mobile-spacing'))return;var style=document.createElement('style');style.id='kp-mobile-spacing';style.textContent="@media(max-width:460px){html[lang^=ja] #mpf #mpf-tabs .kptab:last-child .mpf-tab-name{display:none}html[lang^=ja] #mpf #mpf-tabs .kptab:last-child .mpf-tab-short{display:block}}#mpf .mpf-tab-short{display:none}@media(max-width:600px){html body:has(#kphFloat) > #mpf #mpf-tabs .kptabs__track a.kptab{font-size:clamp(12px,3.28vw,15px)!important;line-height:1.15!important;padding-inline:0!important}html body:has(#kphFloat) > #mpf #mpf-tabs .kptabs__track a.kptab,html body:has(#kphFloat) > #mpf #mpf-tabs .kptabs__track a.kptab span{word-break:keep-all!important;overflow-wrap:normal!important;hyphens:none!important;white-space:normal!important;text-align:center;min-width:0}}@media(max-width:379px){#mpf .kptab:has(.mpf-tab-short) .mpf-tab-name{display:none}#mpf .kptab .mpf-tab-short{display:block}}"+"html body:has(#kphFloat) #maintabs.mtabs.is-collapsed{padding-block:2px!important;margin-block:0!important;min-height:0!important}\n@media(max-width:600px){\nhtml body:has(#kphFloat) > #mpf .mpf-row1 :is(.mpf-right,.mpf-util){gap:6px!important}\nhtml body:has(#kphFloat) > #mpf .mpf-row1 :is(.mpf-ubtn,.mpf-langm__btn){min-height:44px!important;min-width:44px!important;max-width:none!important;padding:0 4px!important;white-space:nowrap!important;flex-shrink:0!important;font-size:13px!important}\nhtml body:has(#kphFloat) > #mpf .mpf-row1 .mpf-lbl-s{white-space:nowrap!important;font-size:inherit!important}\n}\n@media(max-width:375px){\nhtml body:has(#kphFloat) > #mpf .mpf-row1 .mpf-langm__btn{font-size:0!important;width:44px!important}\nhtml body:has(#kphFloat) > #mpf .mpf-row1 .mpf-langm__btn:before{content:attr(data-short);font-size:13px!important}\n}\n@media(max-width:375px){html body:has(#kphFloat) > #mpf .mpf-row1 :is(.mpf-right,.mpf-util){gap:5px!important}html body:has(#kphFloat) > #mpf .mpf-row1 .mpf-ubtn{padding-inline:2px!important;font-size:12px!important}}\n@media(max-width:375px){html:is([lang^=fr],[lang^=de],[lang^=ja],[lang^=zh],[lang^=es],[lang^=en]) body:has(#kphFloat) > #mpf .mpf-row1 .mpf-brand .mpf-kp{display:none!important}html:is([lang^=fr],[lang^=de],[lang^=ja],[lang^=zh],[lang^=es],[lang^=en]) body:has(#kphFloat) > #mpf .mpf-row1 .mpf-brand:before{content:\"K\";font:900 19px/1 sans-serif;color:#10368b}html[lang^=fr] body:has(#kphFloat) > #mpf .mpf-row1 :is(.mpf-util,.mpf-right){gap:4px!important}html[lang^=fr] body:has(#kphFloat) > #mpf .mpf-row1 .mpf-ubtn{padding-inline:1px!important}}\n@media(max-width:450px){html:is([lang^=fr],[lang^=de]) body:has(#kphFloat) > #mpf .mpf-row1 .mpf-langm__btn{font-size:0!important;width:44px!important}html:is([lang^=fr],[lang^=de]) body:has(#kphFloat) > #mpf .mpf-row1 .mpf-langm__btn:before{content:attr(data-short);font-size:13px!important}html:is([lang^=fr],[lang^=de]) body:has(#kphFloat) > #mpf .mpf-row1 .mpf-ubtn--start .mpf-lbl-s{display:none!important}html:is([lang^=fr],[lang^=de]) body:has(#kphFloat) > #mpf .mpf-row1 .mpf-ubtn--start:before{content:\"⚙\";font-size:22px}}";
style.textContent += `
html body:has(#mpf :is(#mpf-lang-menu,#mpf-langm-menu):not([hidden])) #kpb-intro{opacity:0!important;pointer-events:none!important}
html body:has(#mpf :is(#mpf-lang-menu,#mpf-langm-menu):not([hidden])) #kpb-intro *{pointer-events:none!important}
html body #mpf#mpf :is(#mpf-langm-menu,#mpf-lang-menu):not([hidden]){background:#fff!important;opacity:1!important}
@media(max-width:380px){html body #mpf#mpf #mpf-langm-menu:not([hidden]){left:8px!important;transform:none!important;width:min(240px,calc(100vw - 84px))!important}}
/* Keep the wordmark, language text and pet in separate columns. */
html body:has(> #mpf) #kphFloat.kphf:not([data-lf-dock]) {
 position:fixed!important;top:max(5px,env(safe-area-inset-top,0px))!important;
 right:calc(10px + env(safe-area-inset-right,0px))!important;left:auto!important;bottom:auto!important;
 transition:none!important;overflow-anchor:none;
}
#mpf .mpf-language-code{display:none}
@media(max-width:1100px){
 html body #mpf#mpf#mpf#mpf .mpf-row1 .mpf-brand{flex:1 1 0%!important;min-width:0!important;max-width:150px!important;padding:0!important}
 html body #mpf#mpf#mpf#mpf .mpf-row1 .mpf-brand::before,html body #mpf#mpf#mpf#mpf .mpf-row1 .mpf-langm__btn::before{content:none!important}
 html body #mpf#mpf#mpf#mpf .mpf-row1 .mpf-brand .mpf-kp{display:flex!important;width:100%!important;min-width:0!important;max-width:100%!important}
 html body #mpf#mpf#mpf#mpf .mpf-row1 .mpf-brand .mpf-kp .mpf-kp__img{width:100%!important;max-width:100%!important;height:auto!important;max-height:28px!important;object-fit:contain!important;object-position:left center!important}
 html body #mpf#mpf#mpf#mpf .mpf-row1 .mpf-langm__btn{font-size:13px!important;color:#10368b!important;line-height:1.15!important;white-space:nowrap!important}
}
@media(max-width:480px){
 html body #mpf#mpf#mpf#mpf .mpf-row1 .mpf-langm__btn{width:44px!important;padding-inline:1px!important;font-size:12px!important}
 html body #mpf#mpf#mpf#mpf .mpf-row1 .mpf-language-code{display:inline}
 html body #mpf#mpf#mpf#mpf .mpf-row1 .mpf-language-name{display:none}
}
@media(max-width:375px){
 html body #mpf#mpf#mpf#mpf .mpf-row1,html body #mpf#mpf#mpf#mpf .mpf-row1 .mpf-util,html body #mpf#mpf#mpf#mpf .mpf-row1 .mpf-right{gap:2px!important}
 html body #mpf#mpf#mpf#mpf .mpf-row1 .mpf-util .mpf-ubtn,html body #mpf#mpf#mpf#mpf .mpf-row1 .mpf-langm__btn{min-width:38px!important;padding-inline:1px!important}
 html body #mpf#mpf#mpf#mpf .mpf-row1 .mpf-langm__btn{width:38px!important}
}
`;document.head.appendChild(style);})();

/* 2027-01-01 GA4 5대 동선(kp-funnel.js) 로더 — 다른 로더(tracker/daily5)와 중복 실행해도 1회만 */
(function(){try{if(window.__kpFunnelJS)return;window.__kpFunnelJS=1;var d=document,s=d.createElement("script");s.async=true;s.src="/assets/js/kp-funnel.js?v=kp-funnel-20270102g";(d.head||d.documentElement).appendChild(s);}catch(e){}})();
