/* ============================================================================
   korenart.kr — 통합 보관함 `내 보관함` 4탭 (2026-12-24 unified-4tab-vault-patch)
   1. [📚 내 책·웹툰]  — [♡ 보관함에 담기] 로 담은 책·웹툰 (기기 즉시 저장 + 이메일 로그인 시 D1 동기화)
   2. [🎮 내 게임]     — [♡ 보관함에 담기] 로 담은 게임·공략집 + 1탭 바로 실행
   3. [🔮 내 사주·타로] — 열람권 3장 해금 정밀 분석 · D1 보관 · 추가 비용 0원 (기존 유지)
   4. [🤖 내 AI 상담]   — GET /api/consult/my-sessions — 글·도표·R2 캐시 mp3 평생 재열람 (기존 유지)
   · 인증: 기존 회원 이메일 로그인 토큰(localStorage korenart_member_token_v1)
   · 7개국 단일언어(현지어만) · 390px 모바일 우선
   ============================================================================ */
(function (g) {
  'use strict';
  var doc = document;
  var API = String(g.KORENART_REVIEWS_API_BASE || 'https://korenart-reviews-api.korenart2030.workers.dev/api').replace(/\/+$/, '');
  var K_TOKEN = 'korenart_member_token_v1';
  var K_CONSULT = 'korenart_consult_session_v1';
  var K_REPLAY = 'fx_replay_v1';
  var K_ITEMS_PREFIX = 'kn_vault_items_v1_';
  var LANGS = ['ko', 'en', 'ja', 'zh', 'de', 'fr', 'es'];

  var LANG = (function () {
    var hl = String((doc.documentElement && doc.documentElement.getAttribute('lang')) || 'ko').toLowerCase();
    if (hl.indexOf('zh') === 0) return 'zh';
    hl = hl.slice(0, 2);
    return LANGS.indexOf(hl) >= 0 ? hl : 'ko';
  })();
  K_CONSULT += '_' + LANG;
  K_REPLAY += '_' + LANG;
  function vaultPath(l) { return '/store/vault/' + (l === 'ko' ? '' : l + '/'); }
  function consultPath(l) { return '/play/fortune/' + l + '/consult/'; }
  function fortunePath(l) { return '/play/fortune/' + l + '/'; }
  function playPath(l) { return '/play/' + l + '/'; }

  var T = {
    ko: {
      h1: '📚 내 보관함', lead: "내 책과 웹툰, 게임 기록, 사주·타로 결과와 AI 상담을 한곳에서 확인하세요.",
      tabBooks: '내 책·웹툰', tabGames: '내 게임', tabFortune: '내 사주·타로', tabConsult: '내 AI 상담',
      booksLead: '♡ 보관함에 담은 책·웹툰을 여기서 바로 이어 보고, 구매·소장 정보를 다시 확인할 수 있어요.',
      booksEmptyTitle: '아직 담은 책·웹툰이 없어요', booksEmptyDesc: '책·웹툰 상세나 리더에서 [♡ 보관함에 담기]를 누르면 이곳에 바로 보관됩니다.',
      booksGo: '책·웹툰 보러 가기 →',
      gamesLead: '♡ 보관함에 담은 게임을 여기서 한 번에 실행하고 다시 찾을 수 있어요.',
      gamesEmptyTitle: '아직 담은 게임이 없어요', gamesEmptyDesc: '게임 상세 화면에서 [♡ 보관함에 담기]를 누르면 이곳에 바로 보관됩니다.',
      gamesGo: '게임 놀이터 가기 →',
      kindBook: '책', kindWebtoon: '웹툰', kindGame: '게임',
      openRead: '이어 보기 →', openDetail: '상세·구매 →', openPlay: '바로 실행 →', remove: '빼기',
      removeConfirm: '이 보관함에서 뺄까요?', savedOn: '보관일',
      syncGuest: '이 기기에 저장되어 있어요. 이메일로 로그인하면 다른 기기에서도 내 보관함을 그대로 볼 수 있어요.',
      syncLogin: '이메일로 로그인 →', syncLocalOnly: '기기에 저장됨 · 로그인하면 다른 기기에서도 유지돼요',
      loginTitle: '이메일로 로그인하면 내 보관함이 열려요', loginDesc: '사주·타로와 AI 상담 보관함은 이메일 계정에 저장됩니다. 로그인 후 이 페이지로 돌아오면 바로 보입니다.',
      loginBtn: '이메일로 로그인 →',
      fortuneLead: '열람권 3장으로 연 정밀 분석은 이 계정에 보관됩니다. [다시 보기]를 누르면 추가 차감 없이 그대로 다시 열려요.',
      fortuneEmptyTitle: '아직 보관된 사주·타로가 없어요', fortuneEmptyDesc: '사주·운세에서 열람권 3장으로 정밀 분석을 열면 이곳에 자동으로 보관됩니다.',
      fortuneGo: '사주·운세 보러 가기 →', view: '다시 보기', del: '삭제', delConfirm: '이 보관함에서 삭제할까요? 되돌릴 수 없어요.',
      kindEast: '사주·명리', kindWest: '서양 점성술', savedOnF: '보관일',
      consultLead: '결제한 AI 정밀 인생 상담의 대화·도표·음성(캐시)을 다시 볼 수 있어요. 72시간이 지나도 읽기는 그대로 유지됩니다.',
      consultEmptyTitle: '아직 보관된 AI 상담이 없어요', consultEmptyDesc: 'AI 정밀 인생 상담을 시작하면 이메일 로그인 후 이곳에 보관됩니다.',
      consultGo: 'AI 정밀 인생 상담 보러 가기 →', openConsult: '대화 다시 보기',
      topics: { love: '애정·연애', money: '재물·금전', career: '일·진로', general: '종합 상담' },
      metaQ: '대화 {n}개', metaTts: '음성 있음', metaExpired: '질문 기간 종료 · 다시 보기 가능', metaRemain: '남은 질문 {n}회',
      loadFail: '목록을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.', loading: '불러오는 중…', count: '{n}건'
    },
    en: {
      h1: '📚 My Vault', lead: "Find your books, webtoons, game records, readings and AI consultations in one place.",
      tabBooks: 'My Books & Webtoons', tabGames: 'My Games', tabFortune: 'My Saju · Tarot', tabConsult: 'My AI Consultations',
      booksLead: 'Continue your saved books & webtoons right here, and check purchase details again.',
      booksEmptyTitle: 'No saved books or webtoons yet', booksEmptyDesc: 'Tap [♡ Save to Vault] on a book page or in the reader and it will appear here right away.',
      booksGo: 'Browse Books & Webtoons →',
      gamesLead: 'Launch the games you saved to your vault in one tap.',
      gamesEmptyTitle: 'No saved games yet', gamesEmptyDesc: 'Tap [♡ Save to Vault] on a game detail page and it will appear here right away.',
      gamesGo: 'Go to Game Playground →',
      kindBook: 'Book', kindWebtoon: 'Webtoon', kindGame: 'Game',
      openRead: 'Continue →', openDetail: 'Details & Buy →', openPlay: 'Play now →', remove: 'Remove',
      removeConfirm: 'Remove this item from your vault?', savedOn: 'Saved',
      syncGuest: 'Saved on this device. Sign in with email and your Vault appears on your other devices too.',
      syncLogin: 'Sign in with email →', syncLocalOnly: 'Saved on this device · sign in to keep it on every device',
      loginTitle: 'Sign in with your email to open My Vault', loginDesc: 'Your Saju · Tarot and AI Consultation vaults are stored permanently with your email account. Sign in and come back to this page.',
      loginBtn: 'Sign in with email →',
      fortuneLead: 'Readings unlocked with 3 tickets are stored with your account. Tap [View again] to reopen them with no extra charge.',
      fortuneEmptyTitle: 'No saved Saju · Tarot readings yet', fortuneEmptyDesc: 'When you open a detailed reading with 3 tickets on the Fortune page, it is saved here automatically for life.',
      fortuneGo: 'Go to Fortune →', view: 'View again', del: 'Delete', delConfirm: 'Delete this item from your vault? This cannot be undone.',
      kindEast: 'Saju · Four Pillars', kindWest: 'Western Astrology', savedOnF: 'Saved',
      consultLead: 'Revisit the chat, charts and cached audio of your paid AI Life Guide — reading stays available after 72 hours.',
      consultEmptyTitle: 'No saved AI Consultations yet', consultEmptyDesc: 'Once you start an AI Life Guide and sign in with email, it is kept here for life.',
      consultGo: 'Go to AI Consultation →', openConsult: 'Reopen chat',
      topics: { love: 'Love & relationships', money: 'Money & wealth', career: 'Work & career', general: 'General reading' },
      metaQ: '{n} messages', metaTts: 'Audio available', metaExpired: 'Question window ended · still viewable', metaRemain: '{n} questions left',
      loadFail: 'Could not load the list. Please try again shortly.', loading: 'Loading…', count: '{n} items'
    },
    ja: {
      h1: '📚 マイ保管庫', lead: "本やウェブトゥーン、ゲームの記録、四柱推命・タロットの鑑定結果、AI相談の履歴をまとめて確認できます。",
      tabBooks: '本・ウェブトゥーン', tabGames: 'マイゲーム', tabFortune: '四柱・タロット', tabConsult: 'AI 相談',
      booksLead: '保管庫に保存した本・ウェブトゥーンをここから続きを読めます。購入情報ももう一度確認できます。',
      booksEmptyTitle: 'まだ保存した本・ウェブトゥーンはありません', booksEmptyDesc: '本の詳細やリーダーで［♡ 保管庫に保存］を押すと、ここにすぐ保存されます。',
      booksGo: '本・ウェブトゥーンを見る →',
      gamesLead: '保管庫に保存したゲームをここからワンタップで起動できます。',
      gamesEmptyTitle: 'まだ保存したゲームはありません', gamesEmptyDesc: 'ゲーム詳細で［♡ 保管庫に保存］を押すと、ここにすぐ保存されます。',
      gamesGo: 'ゲーム広場へ →',
      kindBook: '本', kindWebtoon: 'ウェブトゥーン', kindGame: 'ゲーム',
      openRead: '続きを読む →', openDetail: '詳細・購入 →', openPlay: '今すぐプレイ →', remove: '外す',
      removeConfirm: 'この保管庫から外しますか？', savedOn: '保存日',
      syncGuest: 'この端末に保存されています。メールでログインすると、他の端末でも保管庫をそのまま見られます。',
      syncLogin: 'メールでログイン →', syncLocalOnly: 'この端末に保存済み · ログインで他の端末にも',
      loginTitle: 'メールでログインすると保管庫が開きます', loginDesc: '四柱・タロットとAI相談の保管庫はメールアカウントに保存されます。ログイン後、このページに戻ってください。',
      loginBtn: 'メールでログイン →',
      fortuneLead: '閲覧券3枚で開いた詳細鑑定はこのアカウントに保存されます。[もう一度見る]を押すと、追加消費なしでそのまま開きます。',
      fortuneEmptyTitle: 'まだ保存された四柱・タロットはありません', fortuneEmptyDesc: '占いページで閲覧券3枚を使って詳細鑑定を開くと、ここに自動で保存されます。',
      fortuneGo: '四柱・占いを見る →', view: 'もう一度見る', del: '削除', delConfirm: 'この保管庫から削除しますか？元に戻せません。',
      kindEast: '四柱推命', kindWest: '西洋占星術', savedOnF: '保存日',
      consultLead: '購入したAI 精密 人生相談の会話・図表・音声（キャッシュ）を見返せます。72時間を過ぎても閲覧はそのままです。',
      consultEmptyTitle: 'まだ保存されたAI相談はありません', consultEmptyDesc: 'AI 精密 人生相談を始めてメールでログインすると、ここに一生保存されます。',
      consultGo: 'AI 精密 人生相談を見る →', openConsult: '会話を見返す',
      topics: { love: '恋愛', money: '金運', career: '仕事・進路', general: '総合相談' },
      metaQ: '会話 {n}件', metaTts: '音声あり', metaExpired: '質問期間終了・閲覧可能', metaRemain: '残り質問 {n}回',
      loadFail: '一覧を読み込めませんでした。しばらくしてから再度お試しください。', loading: '読み込み中…', count: '{n}件'
    },
    zh: {
      h1: '📚 我的保管庫', lead: "在這裡查看書籍、網漫、遊戲紀錄、八字與塔羅解析，以及 AI 諮詢紀錄。",
      tabBooks: '書籍・條漫', tabGames: '我的遊戲', tabFortune: '命理・塔羅', tabConsult: '我的 AI 諮詢',
      booksLead: '從這裡繼續閱讀已收藏的書籍・條漫，也能再次查看購買與收藏資訊。',
      booksEmptyTitle: '尚未收藏書籍・條漫', booksEmptyDesc: '在書籍詳細頁或閱讀器按下［♡ 收藏到保管庫］，就會立即出現在這裡。',
      booksGo: '前往書籍・條漫 →',
      gamesLead: '一鍵啟動已收藏到保管庫的遊戲。',
      gamesEmptyTitle: '尚未收藏遊戲', gamesEmptyDesc: '在遊戲詳細頁按下［♡ 收藏到保管庫］，就會立即出現在這裡。',
      gamesGo: '前往遊戲樂園 →',
      kindBook: '書籍', kindWebtoon: '條漫', kindGame: '遊戲',
      openRead: '繼續閱讀 →', openDetail: '詳細・購買 →', openPlay: '立即遊玩 →', remove: '移除',
      removeConfirm: '要從保管庫移除嗎？', savedOn: '收藏日',
      syncGuest: '已儲存在此裝置。用電子郵件登入後，其他裝置也能看到您的保管庫。',
      syncLogin: '用電子郵件登入 →', syncLocalOnly: '已存此裝置 · 登入後跨裝置同步',
      loginTitle: '用電子郵件登入即可開啟我的保管庫', loginDesc: '命理・塔羅與 AI 諮詢保管庫會永久儲存在您的電子郵件帳號中。登入後回到此頁即可查看。',
      loginBtn: '用電子郵件登入 →',
      fortuneLead: '以 3 張閱覽券開啟的詳細解讀會永久儲存在此帳號。按 [再次查看] 即可不扣券原樣重開。',
      fortuneEmptyTitle: '尚未保存命理・塔羅結果', fortuneEmptyDesc: '在命理・運勢頁以 3 張閱覽券開啟詳細解讀後，會自動保存在這裡。',
      fortuneGo: '前往命理・運勢 →', view: '再次查看', del: '刪除', delConfirm: '要從這個保管庫刪除嗎？無法復原。',
      kindEast: '八字命理', kindWest: '西洋占星', savedOnF: '保存日',
      consultLead: '已購買的 AI 精密人生諮詢對話、圖表與語音（快取）可終身重看。72 小時後仍可照常閱讀。',
      consultEmptyTitle: '尚未保存 AI 諮詢', consultEmptyDesc: '開始 AI 精密人生諮詢並以電子郵件登入後，將終身保存在這裡。',
      consultGo: '前往 AI 精密人生諮詢 →', openConsult: '重開對話',
      topics: { love: '感情・戀愛', money: '財運・金錢', career: '工作・職涯', general: '綜合諮詢' },
      metaQ: '對話 {n} 則', metaTts: '有語音', metaExpired: '提問期間結束・仍可查看', metaRemain: '剩餘提問 {n} 次',
      loadFail: '無法載入清單，請稍後再試。', loading: '載入中…', count: '{n} 筆'
    },
    de: {
      h1: '📚 Mein Tresor', lead: "Hier finden Sie Ihre Bücher, Webtoons, Spielstände, Horoskope, Tarotdeutungen und KI-Beratungen.",
      tabBooks: 'Meine Bücher & Webtoons', tabGames: 'Meine Spiele', tabFortune: 'Saju · Tarot', tabConsult: 'Meine KI-Beratungen',
      booksLead: 'Lesen Sie Ihre gespeicherten Bücher & Webtoons hier weiter und sehen Sie sich die Kaufangaben erneut an.',
      booksEmptyTitle: 'Noch keine Bücher oder Webtoons gespeichert', booksEmptyDesc: 'Tippen Sie auf einer Buchseite oder im Reader auf [♡ In den Tresor], dann erscheint es sofort hier.',
      booksGo: 'Bücher & Webtoons ansehen →',
      gamesLead: 'Starten Sie Ihre im Tresor gespeicherten Spiele mit einem Tipp.',
      gamesEmptyTitle: 'Noch keine Spiele gespeichert', gamesEmptyDesc: 'Tippen Sie auf einer Spieleseite auf [♡ In den Tresor], dann erscheint es sofort hier.',
      gamesGo: 'Zum Spielplatz →',
      kindBook: 'Buch', kindWebtoon: 'Webtoon', kindGame: 'Spiel',
      openRead: 'Weiterlesen →', openDetail: 'Details & Kauf →', openPlay: 'Jetzt spielen →', remove: 'Entfernen',
      removeConfirm: 'Diesen Eintrag aus dem Tresor entfernen?', savedOn: 'Gespeichert',
      syncGuest: 'Auf diesem Gerät gespeichert. Mit E-Mail anmelden und Ihr Tresor erscheint auch auf anderen Geräten.',
      syncLogin: 'Mit E-Mail anmelden →', syncLocalOnly: 'Auf diesem Gerät gespeichert · anmelden für alle Geräte',
      loginTitle: 'Melden Sie sich per E-Mail an, um Ihren Tresor zu öffnen', loginDesc: 'Ihre Saju-・Tarot- und KI-Beratungsvorlagen werden dauerhaft in Ihrem E-Mail-Konto gespeichert. Melden Sie sich an und kehren Sie zu dieser Seite zurück.',
      loginBtn: 'Mit E-Mail anmelden →',
      fortuneLead: 'Mit 3 Pässen geöffnete ausführliche Deutungen werden in Ihrem Konto dauerhaft gespeichert. [Erneut ansehen] öffnet sie ohne weitere Abbuchung.',
      fortuneEmptyTitle: 'Noch keine gespeicherten Saju-・Tarot-Deutungen', fortuneEmptyDesc: 'Sobald Sie auf der Fortuna-Seite eine ausführliche Deutung mit 3 Pässen öffnen, wird sie hier automatisch gespeichert.',
      fortuneGo: 'Zur Fortune-Seite →', view: 'Erneut ansehen', del: 'Löschen', delConfirm: 'Diesen Eintrag aus dem Tresor löschen? Das lässt sich nicht rückgängig machen.',
      kindEast: 'Saju · Vier Säulen', kindWest: 'Westliche Astrologie', savedOnF: 'Gespeichert',
      consultLead: 'Gespräch, Diagramme und zwischengespeichertes Audio Ihrer bezahlten KI-Lebensberatung bleiben abrufbar – auch nach 72 Stunden.',
      consultEmptyTitle: 'Noch keine gespeicherten KI-Beratungen', consultEmptyDesc: 'Sobald Sie eine KI-Lebensberatung starten und sich per E-Mail anmelden, bleibt sie hier erhalten.',
      consultGo: 'Zur KI-Lebensberatung →', openConsult: 'Gespräch erneut öffnen',
      topics: { love: 'Liebe & Beziehung', money: 'Geld & Finanzen', career: 'Arbeit & Beruf', general: 'Allgemeine Beratung' },
      metaQ: '{n} Nachrichten', metaTts: 'Audio vorhanden', metaExpired: 'Fragenzeitraum beendet · weiter lesbar', metaRemain: 'Noch {n} Fragen frei',
      loadFail: 'Die Liste konnte nicht geladen werden. Bitte gleich noch einmal versuchen.', loading: 'Wird geladen…', count: '{n} Einträge'
    },
    fr: {
      h1: '📚 Mon coffre', lead: "Retrouvez vos livres, webtoons, parties, lectures astrologiques, tirages de tarot et consultations IA.",
      tabBooks: 'Mes livres & webtoons', tabGames: 'Mes jeux', tabFortune: 'Saju · Tarot', tabConsult: 'Mes consultations IA',
      booksLead: 'Reprenez ici vos livres & webtoons enregistrés et revoyez les informations d’achat.',
      booksEmptyTitle: 'Aucun livre ou webtoon enregistré', booksEmptyDesc: 'Touchez [♡ Enregistrer dans le coffre] sur une page livre ou dans le lecteur : il apparaîtra aussitôt ici.',
      booksGo: 'Voir les livres & webtoons →',
      gamesLead: 'Lancez en un toucher les jeux enregistrés dans votre coffre.',
      gamesEmptyTitle: 'Aucun jeu enregistré', gamesEmptyDesc: 'Touchez [♡ Enregistrer dans le coffre] sur la page d’un jeu : il apparaîtra aussitôt ici.',
      gamesGo: 'Aller à la salle de jeux →',
      kindBook: 'Livre', kindWebtoon: 'Webtoon', kindGame: 'Jeu',
      openRead: 'Continuer →', openDetail: 'Détails & achat →', openPlay: 'Jouer maintenant →', remove: 'Retirer',
      removeConfirm: 'Retirer cet élément du coffre ?', savedOn: 'Enregistré',
      syncGuest: 'Enregistré sur cet appareil. Connectez-vous par e-mail pour retrouver votre coffre sur vos autres appareils.',
      syncLogin: 'Se connecter par e-mail →', syncLocalOnly: 'Enregistré sur cet appareil · connectez-vous pour tous vos appareils',
      loginTitle: 'Connectez-vous par e-mail pour ouvrir Mon coffre', loginDesc: 'Vos lectures Saju・Tarot et consultations IA sont conservées sur votre compte e-mail. Connectez-vous puis revenez sur cette page.',
      loginBtn: 'Se connecter par e-mail →',
      fortuneLead: 'Les lectures détaillées ouvertes avec 3 passes sont conservées sur votre compte. [Revoir] les rouvre sans nouveau débit.',
      fortuneEmptyTitle: 'Aucune lecture Saju・Tarot conservée pour l’instant', fortuneEmptyDesc: 'Dès que vous ouvrez une lecture détaillée avec 3 passes sur la page Divination, elle est enregistrée ici.',
      fortuneGo: 'Aller à la Divination →', view: 'Revoir', del: 'Supprimer', delConfirm: 'Supprimer cet élément de votre coffre ? Cette action est définitive.',
      kindEast: 'Saju · Quatre Piliers', kindWest: 'Astrologie occidentale', savedOnF: 'Enregistré',
      consultLead: 'Retrouvez le dialogue, les graphiques et l’audio en cache de vos Consultations IA payées — la lecture reste disponible après 72 heures.',
      consultEmptyTitle: 'Aucune consultation IA conservée', consultEmptyDesc: 'Dès que vous démarrez un Conseil IA Vie & Avenir et vous connectez par e-mail, il est conservé ici.',
      consultGo: 'Aller à la Consultation IA →', openConsult: 'Rouvrir le dialogue',
      topics: { love: 'Amour & relations', money: 'Argent & finances', career: 'Travail & carrière', general: 'Consultation générale' },
      metaQ: '{n} messages', metaTts: 'Audio disponible', metaExpired: 'Période de questions terminée · lisible', metaRemain: '{n} questions restantes',
      loadFail: 'Impossible de charger la liste. Réessayez dans un instant.', loading: 'Chargement…', count: '{n} éléments'
    },
    es: {
      h1: '📚 Mi baúl', lead: "Consulta tus libros, webcómics, partidas, lecturas de astrología y tarot y consultas de IA en un solo lugar.",
      tabBooks: 'Mis libros y webtoons', tabGames: 'Mis juegos', tabFortune: 'Saju · Tarot', tabConsult: 'Mis consultas IA',
      booksLead: 'Continúe aquí sus libros y webtoons guardados y revise de nuevo los datos de compra.',
      booksEmptyTitle: 'Aún no hay libros ni webtoons guardados', booksEmptyDesc: 'Pulse [♡ Guardar en el baúl] en la página de un libro o en el lector y aparecerá aquí al instante.',
      booksGo: 'Ver libros y webtoons →',
      gamesLead: 'Inicie con un toque los juegos guardados en su baúl.',
      gamesEmptyTitle: 'Aún no hay juegos guardados', gamesEmptyDesc: 'Pulse [♡ Guardar en el baúl] en la página de un juego y aparecerá aquí al instante.',
      gamesGo: 'Ir a la zona de juegos →',
      kindBook: 'Libro', kindWebtoon: 'Webtoon', kindGame: 'Juego',
      openRead: 'Continuar →', openDetail: 'Detalles y compra →', openPlay: 'Jugar ahora →', remove: 'Quitar',
      removeConfirm: '¿Quitar este elemento del baúl?', savedOn: 'Guardado',
      syncGuest: 'Guardado en este dispositivo. Inicie sesión con su correo y su baúl aparecerá también en otros dispositivos.',
      syncLogin: 'Iniciar sesión con correo →', syncLocalOnly: 'Guardado en este dispositivo · inicie sesión para todos sus dispositivos',
      loginTitle: 'Inicie sesión con su correo para abrir Mi baúl', loginDesc: 'Sus lecturas Saju・Tarot y consultas IA se guardan de forma permanente en su cuenta de correo. Inicie sesión y vuelva a esta página.',
      loginBtn: 'Iniciar sesión con correo →',
      fortuneLead: 'Las lecturas detalladas abiertas con 3 pases se guardan en su cuenta. Pulse [Ver de nuevo] para reabrirla sin cargo extra.',
      fortuneEmptyTitle: 'Aún no hay lecturas Saju・Tarot guardadas', fortuneEmptyDesc: 'Cuando abra una lectura detallada con 3 pases en la página de Fortuna, se guarda aquí automáticamente.',
      fortuneGo: 'Ir a Fortuna →', view: 'Ver de nuevo', del: 'Eliminar', delConfirm: '¿Eliminar este elemento de su baúl? No se puede deshacer.',
      kindEast: 'Saju · Cuatro Pilares', kindWest: 'Astrología occidental', savedOnF: 'Guardado',
      consultLead: 'Vuelva a ver el chat, los gráficos y el audio en caché de sus Guía IA de Vida — la lectura sigue disponible pasadas las 72 horas.',
      consultEmptyTitle: 'Aún no hay consultas IA guardadas', consultEmptyDesc: 'Cuando inicies una Guía IA de Vida e inicies sesión con tu correo, se guardará aquí.',
      consultGo: 'Ir a la Consulta IA →', openConsult: 'Reabrir chat',
      topics: { love: 'Amor y relaciones', money: 'Dinero y finanzas', career: 'Trabajo y carrera', general: 'Consulta general' },
      metaQ: '{n} mensajes', metaTts: 'Audio disponible', metaExpired: 'Periodo de preguntas terminado · todavía visible', metaRemain: '{n} preguntas restantes',
      loadFail: 'No se pudo cargar la lista. Inténtelo en un momento.', loading: 'Cargando…', count: '{n} elementos'
    }
  };
  var D0 = T[LANG] || T.ko;
  /* ==== WAVE15.5 (#75459·#75497·#75514·#75525) — 상태 배지 3종 · 필터 칩 4개 · 목록 숨김 ==== */
  var T2 = {
    ko: { fAll: '전체', fTicket: '열람권 열림', fOwned: '소장 완료', fWish: '찜한 책',
          bdTicket: '🎟 열람권으로 열림', bdOwned: '💎 소장 완료', bdWish: '♡ 찜한 책',
          goTicket: '전권 이어보기 →', goOwned: '광고 없이 바로 읽기 →', goWish: '미리보기 / 열기 →',
          rmAria: '목록에서 빼기', modalCancel: '취소', modalRemove: '빼기', modalHide: '목록에서 빼기',
          msgWish: '내 보관함 목록에서 빼시겠어요?',
          msgKeep: "목록에서만 삭제했어요. 구매 내역과 남은 열람 기간은 유지됩니다.",
          filterAria: '보관함 상태 필터' },
    en: { fAll: 'All', fTicket: 'Opened with pass', fOwned: 'Owned', fWish: 'Wishlist',
          bdTicket: '🎟 Opened with a pass', bdOwned: '💎 Owned', bdWish: '♡ Wishlist',
          goTicket: 'Continue reading →', goOwned: 'Read now, ad-free →', goWish: 'Preview / Open →',
          rmAria: 'Remove from list', modalCancel: 'Cancel', modalRemove: 'Remove', modalHide: 'Remove from list',
          msgWish: 'Remove this item from your vault list?',
          msgKeep: "Removed from this list only. Purchases and remaining reading time are unchanged.",
          filterAria: 'Vault status filter' },
    ja: { fAll: 'すべて', fTicket: '閲覧券で開封', fOwned: '購入済み', fWish: 'お気に入り',
          bdTicket: '🎟 閲覧券で開封', bdOwned: '💎 購入済み', bdWish: '♡ お気に入り',
          goTicket: '全文を続けて読む →', goOwned: '広告なしですぐ読む →', goWish: 'プレビュー / 開く →',
          rmAria: '一覧から外す', modalCancel: 'キャンセル', modalRemove: '外す', modalHide: '一覧から外す',
          msgWish: '保管庫の一覧から外しますか？',
          msgKeep: "一覧から削除しました。購入履歴と残りの閲覧期間は変わりません。",
          filterAria: '保管庫の状態フィルター' },
    zh: { fAll: '全部', fTicket: '閱覽券開啟', fOwned: '已購買', fWish: '收藏清單',
          bdTicket: '🎟 閱覽券開啟', bdOwned: '💎 已購買', bdWish: '♡ 收藏清單',
          goTicket: '繼續閱讀全文 →', goOwned: '免廣告立即閱讀 →', goWish: '預覽 / 開啟 →',
          rmAria: '從清單移除', modalCancel: '取消', modalRemove: '移除', modalHide: '從清單移除',
          msgWish: '要從我的保管庫清單移除嗎？',
          msgKeep: "已從清單移除。購買紀錄和剩餘閱讀期限不變。",
          filterAria: '保管庫狀態篩選' },
    de: { fAll: 'Alle', fTicket: 'Mit Pass geöffnet', fOwned: 'Gekauft', fWish: 'Merkliste',
          bdTicket: '🎟 Mit Pass geöffnet', bdOwned: '💎 Gekauft', bdWish: '♡ Merkliste',
          goTicket: 'Weiterlesen →', goOwned: 'Jetzt werbefrei lesen →', goWish: 'Vorschau / Öffnen →',
          rmAria: 'Aus der Liste entfernen', modalCancel: 'Abbrechen', modalRemove: 'Entfernen', modalHide: 'Aus der Liste entfernen',
          msgWish: 'Diesen Eintrag aus Ihrer Tresorliste entfernen?',
          msgKeep: "Nur aus der Liste entfernt. Ihre Käufe und die restliche Lesezeit bleiben erhalten.",
          filterAria: 'Tresor-Statusfilter' },
    fr: { fAll: 'Tous', fTicket: 'Ouverts avec un pass', fOwned: 'Achetés', fWish: 'Favoris',
          bdTicket: '🎟 Ouvert avec un pass', bdOwned: '💎 Acheté', bdWish: '♡ Favori',
          goTicket: 'Continuer la lecture →', goOwned: 'Lire maintenant, sans pub →', goWish: 'Aperçu / Ouvrir →',
          rmAria: 'Retirer de la liste', modalCancel: 'Annuler', modalRemove: 'Retirer', modalHide: 'Retirer de la liste',
          msgWish: 'Retirer cet élément de la liste de votre coffre ?',
          msgKeep: "Seule la liste a été modifiée. Vos achats et la durée de lecture restante sont inchangés.",
          filterAria: 'Filtre de statut du coffre' },
    es: { fAll: 'Todos', fTicket: 'Abiertos con pase', fOwned: 'Comprados', fWish: 'Favoritos',
          bdTicket: '🎟 Abierto con pase', bdOwned: '💎 Comprado', bdWish: '♡ Favorito',
          goTicket: 'Continuar leyendo →', goOwned: 'Leer ahora sin anuncios →', goWish: 'Vista previa / Abrir →',
          rmAria: 'Quitar de la lista', modalCancel: 'Cancelar', modalRemove: 'Quitar', modalHide: 'Quitar de la lista',
          msgWish: '¿Quitar este elemento de la lista de su baúl?',
          msgKeep: "Solo se ha quitado de la lista. Conservas tus compras y el tiempo de lectura restante.",
          filterAria: 'Filtro de estado del baúl' }
  };
  var D = Object.assign({}, D0, T2[LANG] || T2.ko);

  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function fmt(tpl, n) { return String(tpl || '').replace('{n}', String(n == null ? '' : n)); }
  function token() { try { return localStorage.getItem(K_TOKEN) || ''; } catch (e) { return ''; } }
  function fmtDate(iso) {
    try {
      var d = new Date(iso); if (isNaN(d.getTime())) return '';
      var loc = { ko: 'ko-KR', en: 'en-US', ja: 'ja-JP', zh: 'zh-TW', de: 'de-DE', fr: 'fr-FR', es: 'es-ES' }[LANG] || 'en-US';
      return new Intl.DateTimeFormat(loc, { year: 'numeric', month: 'short', day: 'numeric' }).format(d);
    } catch (e) { return String(iso || '').slice(0, 10); }
  }
  function getJson(url, tok) {
    return fetch(url, { method: 'GET', cache: 'no-store', headers: { 'Accept': 'application/json', 'Authorization': 'Bearer ' + tok } })
      .then(function (r) { return r.json().catch(function () { return null; }).then(function (j) { return { status: r.status, j: j }; }); });
  }
  function postJson(url, tok, body) {
    return fetch(url, { method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'Authorization': 'Bearer ' + tok }, body: JSON.stringify(body || {}) })
      .then(function (r) { return r.json().catch(function () { return null; }).then(function (j) { return { status: r.status, j: j }; }); })
      .catch(function () { return { status: 0, j: null }; });
  }
  function delJson(url, tok, body) {
    return fetch(url, { method: 'DELETE', cache: 'no-store', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'Authorization': 'Bearer ' + tok }, body: JSON.stringify(body || {}) })
      .then(function (r) { return r.json().catch(function () { return null; }).then(function (j) { return { status: r.status, j: j }; }); })
      .catch(function () { return { status: 0, j: null }; });
  }

  /* ---------- 책·웹툰 / 게임 로컬 보관함 (kn_vault_items_v1_<lang>) ---------- */
  function normItem(it) {
    if (!it || typeof it !== 'object') return null;
    var kind = String(it.kind || 'book').toLowerCase();
    if (['book', 'webtoon', 'game'].indexOf(kind) < 0) kind = 'book';
    var slug = String(it.slug || '').slice(0, 120);
    if (!slug) return null;
    var lang = String(it.lang || LANG).toLowerCase().slice(0, 2);
    if (LANGS.indexOf(lang) < 0) lang = LANG;
    return {
      id: Number(it.id) || 0,
      kind: kind, slug: slug, lang: lang,
      title: String(it.title || '').slice(0, 200),
      href: String(it.href || '').slice(0, 300),
      read: String(it.read || '').slice(0, 300),
      play: String(it.play || '').slice(0, 300),
      cover: String(it.cover || '').slice(0, 300),
      ico: String(it.ico || (kind === 'game' ? '🎮' : '')).slice(0, 8),
      created_at: String(it.created_at || ''),
      unlock_method: (it.unlock_method === 'owned' || it.unlock_method === 'ticket') ? it.unlock_method : 'wish'
    };
  }
  function itemKey(it) { return it.kind + ':' + it.lang + ':' + it.slug; }
  function readLocalLang(l) {
    var out = [];
    try {
      var o = JSON.parse(localStorage.getItem(K_ITEMS_PREFIX + l) || '[]');
      if (Array.isArray(o)) for (var i = 0; i < o.length; i++) { var n = normItem(o[i]); if (n) out.push(n); }
    } catch (e) {}
    return out;
  }
  function writeLocalLang(l, arr) {
    try { localStorage.setItem(K_ITEMS_PREFIX + l, JSON.stringify(arr || [])); } catch (e) {}
  }
  function readLocalAll() { return readLocalLang(LANG).filter(function(it){return it.lang===LANG;}); }
  function saveLocalItem(it) {
    var arr = readLocalLang(it.lang);
    for (var i = 0; i < arr.length; i++) {
      if (itemKey(arr[i]) === itemKey(it)) {
        if (it.id) arr[i].id = it.id;
        if (it.unlock_method === 'owned' || (it.unlock_method === 'ticket' && arr[i].unlock_method !== 'owned')) arr[i].unlock_method = it.unlock_method;
        if (it.title && (!arr[i].title || arr[i].title === arr[i].slug)) arr[i].title = it.title;
        if (it.cover && !arr[i].cover) arr[i].cover = it.cover;
        if (it.read && (!arr[i].read || it.unlock_method==="ticket" || it.unlock_method==="owned")) arr[i].read = it.read;
        if (it.href && !arr[i].href) arr[i].href = it.href;
        writeLocalLang(it.lang, arr);
        return;
      }
    }
    arr.unshift(it);
    writeLocalLang(it.lang, arr);
  }
  function removeLocalItem(it) {
    var arr = readLocalLang(it.lang);
    var out = [];
    for (var i = 0; i < arr.length; i++) if (itemKey(arr[i]) !== itemKey(it)) out.push(arr[i]);
    writeLocalLang(it.lang, out);
  }

  var state = { tab: 'books', items: [], vault: [], consult: [], email: '', loaded: false, lastToken: '', synced: false, filter: 'all' };
  /* ==== WAVE15.5 — 보관함 서버 합집합(unlocked_slugs · owned_slugs) · hidden_slugs ==== */
  var ORIGIN = 'https://korenart.kr';
  var K_HIDDEN = 'kn_vault_hidden_v1_';
  var K_MEMBER = 'korenart_member_v1';
  try { LANGS.forEach(function(l){localStorage.removeItem(K_MEMBER+'_'+l);}); } catch (_) {}
  function readHidden() { try { var o = JSON.parse(localStorage.getItem(K_HIDDEN + LANG) || '[]'); return Array.isArray(o) ? o.map(String) : []; } catch (e) { return []; } }
  function writeHidden(a) { try { localStorage.setItem(K_HIDDEN + LANG, JSON.stringify(a || [])); } catch (e) {} }
  var dismissed=Object.create(null), passAccount='';
  function dismissedKey(slug){return 'kp-pass-dismiss-'+LANG+'-'+passAccount+'-'+slug;}
  function skipVaultRow(it,hidden){
    if(it.unlock_method==='owned')return false;
    if(hidden.indexOf(it.slug)>=0)return true;
    if(it.unlock_method!=='ticket'||passToken!==token()||!tickets[it.slug])return false;
    if(dismissed[it.slug]===tickets[it.slug])return true;
    try{return !!passAccount && Number(localStorage.getItem(dismissedKey(it.slug)))===tickets[it.slug];}catch(_){return false;}
  }
  function hideSlug(slug) { var a = readHidden(); if (a.indexOf(slug) < 0) { a.push(slug); writeHidden(a); } }
  function isWebtoon(slug, title) {
    return /comic|webtoon|manhwa|manga/i.test(String(slug || '') + ' ' + String(title || '')) ||
      /웹툰|webtoon|ウェブトゥーン|條漫|bande dessinée|webcómic|cómic/i.test(String(title || ''));
  }
  function apiPostMember(action, tok, extra) {
    return fetch(API + '/member', { method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(Object.assign({ action: action, token: tok }, extra || {})) })
      .then(function (r) { return r.json().catch(function () { return null; }).then(function (j) { return { status: r.status, j: j }; }); })
      .catch(function () { return { status: 0, j: null }; });
  }
  function vaultLanguage(slug, record) {
    if (record && record.lang) return String(record.lang).toLowerCase().split('-')[0];
    var match = String(record && record.store_url || '').match(/^(?:https:\/\/korenart\.kr)?\/store\/p\/(ko|en|ja|zh|de|fr|es)\//);
    return match ? match[1] : uniqueBookLang[slug];
  }
  var uniqueBookLang = {"ai-praxis-de":"de","arbeitsrecht-kuendigung-de":"de","ausbildung-berufsschule-de":"de","auto-gebrauchtwagen-de":"de","auto-unfall-de":"de","bafoeg-studium-de":"de","bewerbung-de":"de","buergergeld-wohngeld-de":"de","chess-guide-de":"de","einbuergerung-staatsangehoerigkeit-de":"de","elternzeit-kindergeld-de":"de","erbe-schenkung-de":"de","erben-schenken-de":"de","fahrrad-ebike-de":"de","flug-pauschalreise-de":"de","fuehrerschein-umtausch-de":"de","grundsteuer-reform-de":"de","handwerk-bauvertrag-de":"de","heizung-waermepumpe-de":"de","hund-katze-kosten-de":"de","krankenkasse-wechsel-de":"de","kredit-baufinanzierung-de":"de","mieter-kaution-de":"de","pflege-eltern-de":"de","rente-vorsorge-de":"de","scheidung-unterhalt-de":"de","schulden-privatinsolvenz-de":"de","schwerbehinderung-de":"de","selbststaendig-kleinunternehmer-de":"de","solar-balkonkraftwerk-de":"de","sterbefall-bestattung-de":"de","steuer-check-de":"de","verbraucherrecht-de":"de","vereinsrecht-ehrenamt-de":"de","versicherungen-de":"de","wohneigentum-weg-de":"de","aws-clf-en":"en","aws-saa-en":"en","azure-az104-en":"en","cert-aws-aif-c01":"en","cert-aws-clf-c02":"en","cert-aws-saa-c03":"en","cert-comptia-a-core2":"en","cert-comptia-a-plus-220-1201":"en","cert-comptia-netplus":"en","cert-comptia-secplus":"en","cert-pmp-en":"en","cfa-l1-en":"en","chess-en":"en","chess-guide-en":"en","cna-care-en":"en","comptia-aplus-en":"en","comptia-net-en":"en","comptia-sec-en":"en","cpa-far-en":"en","finra-sie-en":"en","go-en":"en","jlpt-en":"en","korean-topik1":"en","medical-bill-audit":"en","nclex-rn-en":"en","poker-holdem-en":"en","quick-save-099":"en","sat-math-en":"en","sat-rw-en":"en","topik2-en":"en","unpaid-invoice-72h":"en","us-billionaire-clause":"en","us-billionaire-mechanic-ex-bride":"en","us-credit-mortgage-free":"en","us-credit-mortgage":"en","us-deposit-2x-reverse":"en","us-foreclosure-taxlien":"en","us-forgotten-veteran-tech-founder":"en","us-freelancer-tax":"en","us-janitor-bought-bank":"en","us-legal-shield":"en","us-midnight-heiress":"en","us-probono-majority-shareholder":"en","us-realtor-en":"en","us-rented-throat-master-tape":"en","us-retirement-401k":"en","us-rival-editors-fake-fiance":"en","us-secret-chef-empire":"en","us-silent-alibi-courtroom":"en","us-stolen-patent-direct":"en","ahorro-inversion-es":"es","alquiler-turistico-es":"es","alquiler-vivienda-es":"es","autonomo-renta-es":"es","ayuda-familia-es":"es","baja-medica-incapacidad-es":"es","bici-electrica-movilidad-es":"es","carnet-puntos-multas-es":"es","chess-guide-es":"es","coche-segunda-mano-es":"es","comunidad-propietarios-es":"es","crear-sl-autonomo-es":"es","criptomonedas-hacienda-es":"es","dependencia-mayores-es":"es","derechos-consumidor-es":"es","derechos-trabajador-es":"es","despido-paro-es":"es","discapacidad-derechos-es":"es","divorcio-pension-es":"es","empleada-hogar-es":"es","extranjeria-nacionalidad-es":"es","herencia-donacion-es":"es","herencias-donaciones-es":"es","hipoteca-compra-es":"es","hipoteca-vivienda-es":"es","ia-practica-es":"es","jubilacion-pension-es":"es","matrimonio-pareja-hecho-es":"es","perro-gato-ley-es":"es","placas-solares-es":"es","reclamaciones-vuelos-es":"es","rehabilitacion-energetica-es":"es","renta-irpf-declaracion-es":"es","segunda-oportunidad-deudas-es":"es","seguro-hogar-coche-es":"es","selectividad-ebau-es":"es","aidants-apa-ehpad-fr":"fr","association-1901-fr":"fr","auto-occasion-fr":"fr","caf-aides-famille-fr":"fr","chess-guide-fr":"fr","chien-chat-budget-fr":"fr","copropriete-syndic-fr":"fr","cpf-formation-fr":"fr","creation-micro-fr":"fr","credit-immo-ptz-fr":"fr","credit-immobilier-fr":"fr","divorce-pension-fr":"fr","droit-locataire-fr":"fr","droits-consommateur-fr":"fr","droits-salarie-fr":"fr","electricite-gaz-fr":"fr","epargne-livret-fr":"fr","etudes-bourses-fr":"fr","handicap-droits-fr":"fr","ia-pratique-fr":"fr","impot-revenus-declaration-fr":"fr","impots-auto-fr":"fr","location-meublee-lmnp-fr":"fr","majeur-protege-fr":"fr","mariage-pacs-fr":"fr","panneaux-solaires-fr":"fr","permis-conduire-points-fr":"fr","plus-values-immobilieres-fr":"fr","renovation-energetique-fr":"fr","retraite-trimestres-fr":"fr","rupture-chomage-fr":"fr","sante-mutuelle-fr":"fr","succession-donation-fr":"fr","taxe-fonciere-fr":"fr","titre-sejour-nationalite-fr":"fr","velo-electrique-aides-fr":"fr","boki2-jp":"ja","boki3-jp":"ja","cert-boki-jp":"ja","cert-fe-exam-jp":"ja","cert-fe-jp":"ja","cert-it-passport-jp":"ja","cert-otsu4-hazmat-jp":"ja","eisei-jp":"ja","fp2-jp":"ja","fp3-jp":"ja","go-igo-jp":"ja","gyoseishoshi-jp":"ja","holdem-jp":"ja","jp-akiya-auction":"ja","jp-appraiser-awakening":"ja","jp-banished-head-chef-ryotei":"ja","jp-divine-blacksmith-exile":"ja","jp-driver-hidden-zaibatsu":"ja","jp-expelled-hanabi-master-fireworks":"ja","jp-expelled-master-dyer-kimono":"ja","jp-isekai-apothecary-frontier":"ja","jp-original-sage-exile":"ja","jp-porter-dragon-knight":"ja","jp-rainy-station-architect-love":"ja","jp-shadow-bank-heiress":"ja","jp-tax-nisa-ja-free":"ja","jp-tax-nisa-ja":"ja","jp-unfair-dismissal-reverse":"ja","jp-unpaid-72h":"ja","jp-villainess-awake":"ja","kaigo-fukushi-jp":"ja","mahjong-jp":"ja","nursing-rn-jp":"ja","otsu4-jp":"ja","quick-save-200-jp":"ja","sharoushi-jp":"ja","shogi-guide-ja":"ja","shogi-jp":"ja","shoken-gaimuin-jp":"ja","taikyo-38":"ja","takken-jp":"ja","toeic-800-jp":"ja","toeic-900-jp":"ja","adsp-kr":"ko","attraction-style":"ko","auction-dividend-d14":"ko","baduk-guide-kr":"ko","bigdata-analyst-kr":"ko","camping-car":"ko","car-maintenance":"ko","care-worker-kr":"ko","cert-accounting":"ko","cert-baking-craftsman":"ko","cert-civil-admin":"ko","cert-civil-adminlaw":"ko","cert-civil-khistory":"ko","cert-civil-korean":"ko","cert-civil9-english":"ko","cert-comhal-1":"ko","cert-computer-skills-lv2":"ko","cert-comskill-kr":"ko","cert-confectionery-craftsman":"ko","cert-driver":"ko","cert-eip":"ko","cert-elec-kr":"ko","cert-electrical-engineer":"ko","cert-electrical":"ko","cert-electrician-craftsman":"ko","cert-engineer-info-processing":"ko","cert-fire-elec":"ko","cert-forklift-craftsman":"ko","cert-hazmat-craftsman":"ko","cert-hazmat-ind-eng":"ko","cert-industrial-safety":"ko","cert-info-proc-kr":"ko","cert-job-counselor-kr":"ko","cert-khistory-1st":"ko","cert-khistory-kr":"ko","cert-khistory":"ko","cert-korean-cooking-craftsman":"ko","cert-realestate2-kr":"ko","cert-realtor-1st":"ko","cert-realtor-all":"ko","cert-safety-kr":"ko","cert-social-worker-lv1":"ko","cert-sqld":"ko","daily-law":"ko","driver-license-kr":"ko","gift-inheritance-tax":"ko","go-baduk-kr":"ko","golf-90-kit":"ko","gostop-guide-kr":"ko","healthy-meeting-guide":"ko","housing-manager-kr":"ko","janggi-guide-kr":"ko","janggi-kr":"ko","jeonse-d30":"ko","jeonse-defense-kr":"ko","jeonse-shield-kit":"ko","kids-vocab-hanja":"ko","kr-adopted-son-hidden-heir":"ko","kr-audit-whistleblower":"ko","kr-campus-secret-contract-love":"ko","kr-coachman-god-queen-fall":"ko","kr-contract-atelier-ceo":"ko","kr-contract-empress-second-chance":"ko","kr-coward-coach-champion":"ko","kr-driver-tycoon-wife-fall":"ko","kr-f-rank-hunter-chronicle":"ko","kr-janitor-creditor-chairman":"ko","kr-midnight-penthouse-owner":"ko","kr-regression-ledger":"ko","kr-returned-heiress-ceo":"ko","kr-secret-stake-51":"ko","kr-vip-ward-director":"ko","kr-yearend-tax":"ko","loan-credit-refinance":"ko","math-csat-kr":"ko","music-hobby":"ko","ncs-core":"ko","njob-tax-reverse":"ko","nursing-rn-kr":"ko","parenting-teen-guide":"ko","pension-tax-saving":"ko","pet-care-guide":"ko","plant-care-kit":"ko","poker-holdem-kr":"ko","product-photo-kit":"ko","quick-save-990":"ko","realestate-auction":"ko","running-posture":"ko","self-interior":"ko","seller-margin-dashboard":"ko","senior-care":"ko","sidejob-tax-healthins":"ko","social-worker-kr":"ko","sqld-kr":"ko","tax-acct-kr":"ko","toeic-850-free":"ko","toeic-850":"ko","toeic-900-kr":"ko","travel-bangkok-chiangmai":"ko","travel-japan-cheat":"ko","used-car-check":"ko","yutnori-guide-kr":"ko","bookkeeper-zh":"zh","care-worker-zh":"zh","go-zh":"zh","gsat-chinese-zh":"zh","gsat-english-zh":"zh","gsat-math-zh":"zh","hk-mpf-tax-rent":"zh","jlpt-n1-zh":"zh","mahjong-guide-zh":"zh","nursing-rn-zh":"zh","quick-save-099-zh":"zh","toeic-850-zh":"zh","toeic-900-zh":"zh","tour-guide-zh":"zh","tw-broken-meridian-sword-sect-zh":"zh","tw-campus-band-first-love-zh":"zh","tw-civil-admin-zh":"zh","tw-deposit-defense":"zh","tw-empire-counter-zh":"zh","tw-etf-cashflow-free":"zh","tw-etf-cashflow":"zh","tw-foreclosure":"zh","tw-golden-eye-auction-zh":"zh","tw-golden-lion-return-zh":"zh","tw-hidden-heir-board-zh":"zh","tw-hidden-master-tea-empire-zh":"zh","tw-inheritance-3m":"zh","tw-labor-tax-zh":"zh","tw-life-ins-zh":"zh","tw-miracle-healer-zh":"zh","tw-mountain-god-porter-zh":"zh","tw-nightmarket-chef-secret-recipe-zh":"zh","tw-re-agent-zh":"zh","tw-realtor-zh":"zh","tw-reborn-heiress-zh":"zh","tw-silent-surgeon-heir-zh":"zh","tw-stolen-jade-heiress-zh":"zh","tw-stunt-king-return-zh":"zh","tw-trust-zh":"zh"};
  var starts=Object.create(null);
  var passDates={ko:['열람 시작일','만료일'],en:['Start date','Expiry date'],ja:['閲覧開始日','有効期限'],zh:['開始閱讀日','到期日'],de:['Lesebeginn','Ablaufdatum'],fr:['Début de lecture','Expiration'],es:['Inicio de lectura','Vencimiento']};
  function serverBookItems(m, bk) {
    var out = [], seen = {};
    function pick(slug, title, lang, read, href, cover, method) {
      slug = String(slug || '').trim();
      lang = vaultLanguage(slug,{lang:lang,store_url:href});
      if (lang !== LANG || !slug || seen[slug]) return;
      var l = String(lang || LANG).toLowerCase().slice(0, 2); if (LANGS.indexOf(l) < 0) l = LANG;
      var isW = isWebtoon(slug, title);
      out.push({ id: 0, kind: isW ? 'webtoon' : 'book', slug: slug, lang: l, title: title || slug,
        href: href || (ORIGIN + '/store/p/' + l + '/' + slug + '.html'),
        read: read || (ORIGIN + '/read/' + slug + '/'), play: '', cover: cover || '', ico: '',
        created_at: '', unlock_method: method });
      seen[slug] = true;
    }
    var mb = (bk && bk.books) || [];
    for (var i = 0; i < mb.length; i++) pick(mb[i].slug, mb[i].title, mb[i].lang, mb[i].reader_url, mb[i].store_url, mb[i].cover_url, 'owned');
    var os = (m && m.owned_slugs) || [];
    for (var j = 0; j < os.length; j++) pick(os[j], '', '', '', '', '', 'owned');
    var ud = (m && m.unlocked_details) || [];
    for (var k = 0; k < ud.length; k++) pick(ud[k].slug, ud[k].title, ud[k].lang, ud[k].reader_url, ud[k].store_url, ud[k].cover_url, 'ticket');
    var us = (m && m.unlocked_slugs) || [];
    for (var q = 0; q < us.length; q++) pick(us[q], '', '', '', '', '', 'ticket');
    return out;
  }
  function mergeServerItems(list) {
    var local = readLocalAll();
    var bySlug = {};
    for (var i = 0; i < local.length; i++) bySlug[local[i].slug] = local[i];
    for (var j = 0; j < list.length; j++) {
      var s = list[j], l = bySlug[s.slug];
      if (l) {
        if (s.unlock_method === 'owned') l.unlock_method = 'owned';
        else if (s.unlock_method === 'ticket' && l.unlock_method !== 'owned') l.unlock_method = 'ticket';
        if (!l.title || l.title === l.slug) l.title = s.title;
        if (!l.cover) l.cover = s.cover;
        if (s.read) l.read = s.read;
        if (!l.href) l.href = s.href;
        saveLocalItem(l);
      } else {
        saveLocalItem(s);
        bySlug[s.slug] = s;
      }
    }
  }
  (function(){var st=document.createElement('style');st.textContent="  .vlt-badge--expired{background:#FEE2E2!important;color:#B3261E!important;border:1px solid #FCA5A5!important;font-weight:800!important}\n  .vlt-pass-dates .is-expired,.vlt-pass-exp.is-expired{color:#B3261E!important;font-weight:800!important}\n  .vlt-pass-hint.is-expired{color:#B3261E!important}\n  #vltBooksBody .vlt-x{min-width:44px!important;min-height:44px!important;width:44px;height:44px;display:inline-flex;align-items:center;justify-content:center;font-size:22px;line-height:1;touch-action:manipulation}\n  #vltBooksBody .vlt-item--expired .vlt-item__label a{color:#0F172A;text-decoration:underline;text-underline-offset:2px}";document.head.appendChild(st);})();
  var PASS_EXPIRED_TXT = {
    ko: { badge: '⏰ 만료됨', hint: '만료됨', reopen: '열람권으로 다시 열기', confirmTitle: '만료된 열람권 정리', confirmMsg: '이 만료된 열람권 카드를 보관함에서 숨길까요? 책은 그대로 남아 있고, 열람권으로 다시 열 수 있어요.', confirmOk: '숨기기', confirmCancel: '취소' },
    en: { badge: '⏰ Expired', hint: 'Expired', reopen: 'Reopen with another pass', confirmTitle: 'Tidy up expired pass', confirmMsg: 'Hide this expired pass card from My Library? The book stays, and you can reopen it with a pass anytime.', confirmOk: 'Hide', confirmCancel: 'Cancel' },
    ja: { badge: '⏰ 期限切れ', hint: '期限切れ', reopen: '閲覧券でもう一度開く', confirmTitle: '期限切れの閲覧券を整理', confirmMsg: 'この期限切れの閲覧券カードをマイ保管庫から隠しますか？書籍はそのまま残り、閲覧券でいつでも再度開けます。', confirmOk: '隠す', confirmCancel: 'キャンセル' },
    zh: { badge: '⏰ 已到期', hint: '已到期', reopen: '用閱覽券再次開啟', confirmTitle: '整理已到期的閱覽券', confirmMsg: '要從「我的收藏庫」隱藏這張已到期的閱覽券卡片嗎？書仍保留，隨時可用閱覽券再次開啟。', confirmOk: '隱藏', confirmCancel: '取消' },
    de: { badge: '⏰ Abgelaufen', hint: 'Abgelaufen', reopen: 'Mit neuem Lesepass erneut öffnen', confirmTitle: 'Abgelaufene Lesepässe aufräumen', confirmMsg: 'Diese abgelaufene Lesepass-Karte aus „Meine Bibliothek“ ausblenden? Das Buch bleibt erhalten und lässt sich jederzeit mit einem Lesepass erneut öffnen.', confirmOk: 'Ausblenden', confirmCancel: 'Abbrechen' },
    fr: { badge: '⏰ Expiré', hint: 'Expiré', reopen: 'Rouvrir avec un autre pass', confirmTitle: 'Ranger les pass expirés', confirmMsg: 'Masquer cette carte de pass expiré de « Ma bibliothèque » ? Le livre reste disponible et se rouvre à tout moment avec un pass.', confirmOk: 'Masquer', confirmCancel: 'Annuler' },
    es: { badge: '⏰ Caducado', hint: 'Caducado', reopen: 'Reabrir con otro pase', confirmTitle: 'Ordenar pases caducados', confirmMsg: '¿Ocultar esta tarjeta de pase caducado de «Mi biblioteca»? El libro se conserva y puedes reabrirlo en cualquier momento con un pase.', confirmOk: 'Ocultar', confirmCancel: 'Cancelar' }
  }[LANG];
var passLabels={"ko":["30일 동안 무료로 다시 보기","만료됨","열람권 다시 쓰기","구독"],"en":["Read again free for 30 days","Expired","Use another pass","Subscribe"],"ja":["30日間無料で再読できます","期限切れ","閲覧券をもう一度使う","購読する"],"zh":["30 天內可免費重讀","已到期","再次使用閱覽券","訂閱"],"de":["30 Tage kostenlos erneut lesen","Abgelaufen","Weiteren Lesepass nutzen","Abonnieren"],"fr":["Relisez gratuitement pendant 30 jours","Expiré","Utiliser un autre pass","S’abonner"],"es":["Vuelve a leer gratis durante 30 días","Caducado","Usar otro pase","Suscribirme"]}[LANG], tickets=Object.create(null), passClock=0,passToken='';
  function syncMemberBooks(tok) {
    if (!tok) return Promise.resolve();
    return Promise.all([apiPostMember('me', tok, {lang:LANG}), apiPostMember('my_books', tok, { lang: LANG })]).then(function (rs) {
      var j0 = rs[0] && rs[0].j, j1 = rs[1] && rs[1].j;
      var d0 = (j0 && j0.ok) ? (j0.data || j0) : null;
      var d1 = (j1 && j1.ok) ? (j1.data || j1) : null;
      var m = (d0 && d0.member) ? d0.member : null;
      if(token()!==tok)return;
      if (m) { try { localStorage.setItem(K_MEMBER, JSON.stringify(m)); } catch (e) {} }
      var items = serverBookItems(m, d1);
      tickets=Object.create(null);starts=Object.create(null);passToken=tok;
      passAccount=m && m.member_id || '';
      dismissed=Object.create(null);
      if(m && m.member_id && !m.ad_free && d1 && !d1.ad_free && !Array.isArray(d1.passes)){
        passClock=0;
        items.forEach(function(row){
          if(row.unlock_method!=='ticket'||row.lang!==LANG)return;
          var key='kp_pass_date:'+m.member_id+':'+LANG+':'+row.slug;
          var date=0;
          try{date=Number(localStorage.getItem(key));}catch(_){}
          if(date>0&&isFinite(date)&&date<=Date.now()+60000 && date+30*86400000>Date.now()){starts[row.slug]=date;tickets[row.slug]=date+30*86400000;}
        });
      }
      if (d1 && Array.isArray(d1.passes) && !d1.ad_free) {
        passClock=(Date.parse(d1.server_time)||Date.now())-Date.now();
        d1.passes.forEach(function(p){
          if(p.lang!==LANG || !isFinite(Date.parse(p.expires_at)))return;
          tickets[p.slug]=Date.parse(p.expires_at);
          if (p.hidden_at && tickets[p.slug]<=Date.now()+passClock) {
            dismissed[p.slug]=tickets[p.slug];
            return;
          }
          starts[p.slug]=Date.parse(p.unlocked_at)||tickets[p.slug]-30*86400000;
          if(!items.some(function(el){return el.slug===p.slug;})){
            var row=normItem({slug:p.slug,lang:LANG,title:p.title||p.slug,kind:'book',cover:p.cover_url,read:p.reader_url,href:p.store_url||'/store/p/'+LANG+'/'+encodeURIComponent(p.slug)+'.html',unlock_method:'ticket'});
            if(row)items.push(row);
          }
        });
      }
      mergeServerItems(items);
      state.vault = readLocalAll();
      paintVaultList('books'); paintVaultList('games'); paintVaultCounts();
    }).catch(function () {});
  }


  function app() { return doc.getElementById('vaultApp'); }

  function shellHtml() {
    function tabBtn(vt, ico, label, sel) {
      return '<button type="button" class="vlt-tab" role="tab" data-vt="' + vt + '" aria-selected="' + (sel ? 'true' : 'false') + '">' +
        '<span class="vlt-tab__ic" aria-hidden="true">' + ico + '</span>' +
        '<span class="vlt-tab__lb">' + esc(label) + '</span>' +
        '<span class="vlt-tab__n" data-vn="' + vt + '" hidden></span></button>';
    }
    return '' +
      '<div class="vlt-head">' +
        '<h1 class="vlt-h1">' + esc(D.h1) + '</h1>' +
        '<p class="vlt-lead">' + esc(D.lead) + '</p>' +
        '<span class="vlt-email" id="vltEmail" hidden></span>' +
      '</div>' +
      '<div class="vlt-tabs" role="tablist" aria-label="' + esc(D.h1) + '">' +
        tabBtn('books', '📚', D.tabBooks, true) +
        tabBtn('games', '🎮', D.tabGames, false) +
        tabBtn('fortune', '🔮', D.tabFortune, false) +
        tabBtn('consult', '🤖', D.tabConsult, false) +
      '</div>' +
      '<section class="vlt-panel" data-vp="books" role="tabpanel">' +
        '<p class="vlt-panel__lead">' + esc(D.booksLead) + '</p>' +
        '<div class="vlt-filters" id="vltFilter" role="tablist" aria-label="' + esc(D.filterAria) + '"></div>' +
        '<div id="vltBooksBody"></div>' +
        '<div id="vltBooksSync"></div>' +
      '</section>' +
      '<section class="vlt-panel" data-vp="games" role="tabpanel" hidden>' +
        '<p class="vlt-panel__lead">' + esc(D.gamesLead) + '</p>' +
        '<div id="vltGamesBody"></div>' +
        '<div id="vltGamesSync"></div>' +
      '</section>' +
      '<section class="vlt-panel" data-vp="fortune" role="tabpanel" hidden>' +
        '<p class="vlt-panel__lead">' + esc(D.fortuneLead) + '</p>' +
        '<div id="vltFortuneBody"></div>' +
      '</section>' +
      '<section class="vlt-panel" data-vp="consult" role="tabpanel" hidden>' +
        '<p class="vlt-panel__lead">' + esc(D.consultLead) + '</p>' +
        '<div id="vltConsultBody"></div>' +
      '</section>' +
      '<p class="vlt-foot">KORENART PRESS</p>';
  }

  function loginHtml() {
    return '<div class="vlt-login"><b>' + esc(D.loginTitle) + '</b><p>' + esc(D.loginDesc) + '</p>' +
      '<a class="vlt-cta" id="vltLoginBtn" href="/store/member/' + (LANG === 'ko' ? '' : LANG + '/') + '">' + esc(D.loginBtn) + '</a></div>';
  }
  function memberHref() { return '/store/member/' + (LANG === 'ko' ? '' : LANG + '/'); }

  function paintTab() {
    var i, tabs = app().querySelectorAll('.vlt-tab'), panels = app().querySelectorAll('.vlt-panel');
    for (i = 0; i < tabs.length; i++) tabs[i].setAttribute('aria-selected', tabs[i].getAttribute('data-vt') === state.tab ? 'true' : 'false');
    for (i = 0; i < panels.length; i++) panels[i].hidden = panels[i].getAttribute('data-vp') !== state.tab;
    try { history.replaceState(null, '', '#' + state.tab); } catch (e) {}
  }

  /* ---------- 📚 내 책·웹툰 / 🎮 내 게임 ---------- */
  function safeUrl(u) {
    u = String(u || '');
    if (/^\/[^\/]/.test(u)) return u;
    if (/^https:\/\/korenart\.kr\//.test(u)) return u;
    return '';
  }
  function syncNoteHtml() {
    if (token()) return '<p class="vlt-sync vlt-sync--on">✓ ' + esc(state.email || '') + '</p>';
    return '<div class="vlt-sync vlt-sync--guest"><p>' + esc(D.syncGuest) + '</p>' +
      '<a class="vlt-cta vlt-cta--sm" href="' + esc(memberHref()) + '">' + esc(D.syncLogin) + '</a></div>';
  }
  function paintVaultList(kindGroup) {
    var bodyId = kindGroup === 'books' ? '#vltBooksBody' : '#vltGamesBody';
    var syncId = kindGroup === 'books' ? '#vltBooksSync' : '#vltGamesSync';
    var box = app().querySelector(bodyId); if (!box) return;
    var sync = app().querySelector(syncId); if (sync) sync.innerHTML = syncNoteHtml();
    var hidden = readHidden();
    var list = [];
    for (var i = 0; i < state.vault.length; i++) {
      var it = state.vault[i];
      if (skipVaultRow(it,hidden)) continue;
      if (kindGroup === 'books' && (it.kind === 'book' || it.kind === 'webtoon')) list.push(it);
      if (kindGroup === 'games' && it.kind === 'game') list.push(it);
    }
    list.sort(function (a, b) {
      var ta = Date.parse(a.created_at) || 0, tb = Date.parse(b.created_at) || 0;
      return tb - ta;
    });
    if (kindGroup === 'books') {
      var isExpired=function(row){return row.unlock_method==="ticket" && passToken===token() && tickets[row.slug]<=Date.now()+passClock;};
      var counts = { expired:0, all: list.length, ticket: 0, owned: 0, wish: 0 };
      for (var q = 0; q < list.length; q++) { var mk = list[q].unlock_method === 'owned' ? 'owned' : (list[q].unlock_method === 'ticket' ? 'ticket' : 'wish'); counts[isExpired(list[q])?"expired":mk]++; }
      var chips = app().querySelector('#vltFilter');
      if (chips) {
        var fl = [['all', D.fAll], ['ticket', D.fTicket], ['owned', D.fOwned], ['wish', D.fWish]];
        if(counts.expired) fl.push(['expired',passLabels[1]]);else if(state.filter==='expired')state.filter='all';
        var ch = '';
        for (var f = 0; f < fl.length; f++) {
          var on = (state.filter || 'all') === fl[f][0];
          ch += '<button type="button" class="vlt-chip" role="tab" data-vfilter="' + fl[f][0] + '" aria-selected="' + (on ? 'true' : 'false') + '">' + esc(fl[f][1]) + ' <b>' + counts[fl[f][0]] + '</b></button>';
        }
        chips.innerHTML = ch;
      }
      if (state.filter && state.filter !== 'all') {
        list = list.filter(function (x) { var mm = x.unlock_method === 'owned' ? 'owned' : (x.unlock_method === 'ticket' ? 'ticket' : 'wish'); return (isExpired(x)?"expired":mm) === state.filter; });
      }
    }
    var cnt = app().querySelector('[data-vn="' + kindGroup + '"]');
    if (cnt) { cnt.hidden = !list.length; cnt.textContent = fmt(D.count, list.length); }
    if (!list.length) {
      box.innerHTML = '<div class="vlt-empty"><b>' + esc(kindGroup === 'books' ? D.booksEmptyTitle : D.gamesEmptyTitle) + '</b>' +
        '<p>' + esc(kindGroup === 'books' ? D.booksEmptyDesc : D.gamesEmptyDesc) + '</p>' +
        '<a href="' + esc(kindGroup === 'books' ? ('/store/' + LANG + '/') : playPath(LANG)) + '">' +
        esc(kindGroup === 'books' ? D.booksGo : D.gamesGo) + '</a></div>';
      return;
    }
    var h = '<ul class="vlt-list">';
    list.forEach(function (it) {
      var key = itemKey(it);
      var method = it.unlock_method === 'owned' ? 'owned' : (it.unlock_method === 'ticket' ? 'ticket' : 'wish');
      if (kindGroup === 'books') {
        var bd = method === 'owned' ? D.bdOwned : (method === 'ticket' ? D.bdTicket : D.bdWish);
        var kindBadge = it.kind === 'webtoon' ? ('🎨 ' + D.kindWebtoon) : ('📖 ' + D.kindBook);
        // Older saved items can retain a retired cover URL. Keep the stored item intact.
        var civilKorean = it.slug === 'cert-civil-korean' || /\/(?:read\/cert-civil-korean\/|store\/p\/ko\/cert-civil-korean\.html)(?:[?#]|$)/.test(it.read || '') || /\/store\/p\/ko\/cert-civil-korean\.html(?:[?#]|$)/.test(it.href || '');
        var cover = civilKorean ? '/store/assets/covers/cert-civil-korean-kr-card-v5.webp?v=20261229p2x' : it.cover;
        var thumb = cover ? '<span class="vlt-thumb"><img' + (civilKorean ? ' data-vlt-retry' : '') + ' src="' + esc(cover) + '" alt="" loading="lazy" decoding="async"></span>' : '<span class="vlt-thumb vlt-thumb--ico" aria-hidden="true">' + (it.kind === 'webtoon' ? '🎨' : '📖') + '</span>';
        var go = method === 'owned' ? D.goOwned : (method === 'ticket' ? D.goTicket : D.goWish);
        var primary = (method === 'wish') ? (safeUrl(it.href) || safeUrl(it.read)) : (safeUrl(it.read) || safeUrl(it.href));
        var passHint='',until=method==='ticket' && passToken===token() && tickets[it.slug],expired=false;
        if(until){
          var days=Math.ceil((until-Date.now()-passClock)/86400000);
          expired=days<=0;
          passHint=expired?'':'<strong class="vlt-pass-hint'+(expired?' is-expired':'')+'" style="display:block;margin:6px 0;color:'+(expired?'#B3261E':(days<=7?'#a13500':'#10368b'))+'">'+esc(passLabels[0]+' · ')+'<span style="white-space:nowrap">'+esc('D-'+days)+'</span></strong>';
          var dates=passDates[LANG], fmt=new Intl.DateTimeFormat(LANG==='zh'?'zh-TW':LANG,{year:'numeric',month:'short',day:'numeric'});
          passHint+='<div class="vlt-pass-dates">'+esc(dates[0]+' '+fmt.format(starts[it.slug]))+'<br><span class="vlt-pass-exp'+(expired?' is-expired':'')+'">'+esc(dates[1]+' '+fmt.format(until))+'</span></div>';
          if(expired){primary=safeUrl(it.href)||safeUrl(it.read);go=PASS_EXPIRED_TXT.reopen;bd=PASS_EXPIRED_TXT.badge;}
        }
        var badgeCls = expired ? 'expired' : method;
        var labelHtml = (expired && (safeUrl(it.href)||safeUrl(it.read))) ? ('<a href="'+esc(safeUrl(it.href)||safeUrl(it.read))+'" data-vlt-reopen="1">'+esc(it.title || it.slug)+'</a>') : esc(it.title || it.slug);
        var xBtn = (method === 'owned') ? '' : ('<button type="button" class="vlt-x" data-vlt-remove="' + esc(key) + '" data-vlt-rmkind="'+(expired?'expired':method)+'" aria-label="' + esc(expired ? PASS_EXPIRED_TXT.confirmTitle : D.rmAria) + '" title="' + esc(expired ? PASS_EXPIRED_TXT.confirmTitle : D.rmAria) + '">×</button>');
        h += '<li class="vlt-item vlt-item--media' + (expired ? ' vlt-item--expired' : '') + '" data-vkey="' + esc(key) + '" data-vmethod="' + method + '">' + thumb +
          '<div class="vlt-item__main">' +
            '<div class="vlt-item__top"><span class="vlt-badge vlt-badge--' + badgeCls + '">' + esc(bd) + '</span><span class="vlt-badge vlt-badge--kind">' + esc(kindBadge) + '</span>' +
            '<span class="vlt-item__date">' + esc(D.savedOn) + ' ' + esc(fmtDate(it.created_at)) + '</span>' +
            xBtn + '</div>' +
            '<p class="vlt-item__label">' + labelHtml + '</p>' +
            '<div class="vlt-item__foot">' +
              passHint + (primary ? '<a class="vlt-btn" href="' + esc(primary) + '">' + esc(go) + '</a>' : '') +
              (method === 'wish' && safeUrl(it.read) ? '<a class="vlt-btn vlt-btn--soft" href="' + esc(safeUrl(it.read)) + '">' + esc(D.openRead) + '</a>' : '') +
              (expired ? '<a class="vlt-btn vlt-btn--soft" href="/store/'+LANG+'/#adfree-sub">'+esc(passLabels[3])+'</a>' : method !== 'wish' && safeUrl(it.href) ? '<a class="vlt-btn vlt-btn--soft" href="' + esc(safeUrl(it.href)) + '">' + esc(D.openDetail) + '</a>' : '') +
            '</div>' +
          '</div></li>';
      } else {
        h += '<li class="vlt-item vlt-item--media" data-vkey="' + esc(key) + '">' +
          '<span class="vlt-thumb vlt-thumb--ico" aria-hidden="true">' + esc(it.ico || '🎮') + '</span>' +
          '<div class="vlt-item__main">' +
            '<div class="vlt-item__top"><span class="vlt-badge">' + esc('🎮 ' + D.kindGame) + '</span>' +
            '<span class="vlt-item__date">' + esc(D.savedOn) + ' ' + esc(fmtDate(it.created_at)) + '</span>' +
            '<button type="button" class="vlt-x" data-vlt-remove="' + esc(key) + '" aria-label="' + esc(D.rmAria) + '" title="' + esc(D.rmAria) + '">×</button></div>' +
            '<p class="vlt-item__label">' + esc(it.title || it.slug) + '</p>' +
            '<div class="vlt-item__foot">' +
              (safeUrl(it.play) ? '<a class="vlt-btn" href="' + esc(safeUrl(it.play)) + '">' + esc(D.openPlay) + '</a>' : '') +
              (safeUrl(it.read) ? '<a class="vlt-btn vlt-btn--soft" href="' + esc(safeUrl(it.read)) + '">' + esc(D.openRead) + '</a>' : '') +
            '</div>' +
          '</div></li>';
      }
    });
    h += '</ul>';
    if (kindGroup === 'books' && !box.__coverRecovery) {
      box.__coverRecovery = true;
      box.addEventListener('error', function (event) {
        var img = event.target;
        if (!img.matches || !img.matches('.vlt-thumb > img')) return;
        if (img.hasAttribute('data-vlt-retry')) {
          img.removeAttribute('data-vlt-retry');
          img.src = '/store/assets/covers/cert-civil-korean-kr-v5.webp?v=20261229p2x';
          return;
        }
        var holder = img.parentNode;
        holder.classList.add('vlt-thumb--ico');
        holder.setAttribute('aria-hidden', 'true');
        holder.textContent = '📖';
      }, true);
    }
    box.innerHTML = h;
  }
  function findVaultItem(key) {
    for (var i = 0; i < state.vault.length; i++) if (itemKey(state.vault[i]) === key) return state.vault[i];
    return null;
  }
  /* ==== WAVE15.5 — 카드 × 정리 · 통일 확인 모달 (window.confirm 금지 · G30) ==== */
  var modalEl = null, modalOk = null;
  function ensureModal() {
    if (modalEl) return modalEl;
    modalEl = doc.createElement('div');
    modalEl.className = 'vlt-modal';
    modalEl.id = 'vltModal';
    modalEl.hidden = true;
    modalEl.innerHTML = '<div class="vlt-modal__card" role="dialog" aria-modal="true" aria-labelledby="vltModalT">' +
      '<div class="vlt-modal__hd"><b id="vltModalT"></b></div>' +
      '<div class="vlt-modal__bd"><p id="vltModalMsg"></p></div>' +
      '<div class="vlt-modal__ft"><button type="button" class="vlt-mbtn vlt-mbtn--ghost" data-vm="cancel"></button>' +
      '<button type="button" class="vlt-mbtn vlt-mbtn--ok" data-vm="ok"></button></div></div>';
    doc.body.appendChild(modalEl);
    modalEl.addEventListener('click', function (ev) {
      var t = ev.target;
      if (t === modalEl) { closeModal(); return; }
      var b = (t && t.closest) ? t.closest('[data-vm]') : null;
      if (!b) return;
      var ok = b.getAttribute('data-vm') === 'ok';
      var fn = modalOk;
      closeModal();
      if (ok && fn) { try { fn(); } catch (e) {} }
    });
    return modalEl;
  }
  function openConfirm(msg, okLabel, onOk, title) {
    var m = ensureModal();
    m.querySelector('#vltModalT').textContent = title || D.rmAria;
    m.querySelector('#vltModalMsg').textContent = msg || '';
    var okb = m.querySelector('[data-vm="ok"]'); okb.textContent = okLabel || D.modalRemove;
    m.querySelector('[data-vm="cancel"]').textContent = D.modalCancel;
    modalOk = onOk;
    m.hidden = false;
    try { okb.focus(); } catch (e) {}
  }
  function closeModal() { if (modalEl) modalEl.hidden = true; modalOk = null; }

  function removeVaultItem(key) {
    var it = findVaultItem(key); if (!it) return;
    var method = it.unlock_method === 'owned' ? 'owned' : (it.unlock_method === 'ticket' ? 'ticket' : 'wish');
      var passOwner=token();
      var __expiredPass = (method === 'ticket' && passToken === token() && tickets[it.slug] && tickets[it.slug] <= Date.now() + passClock);
      if (method === 'owned') return;   /* 영구 소장은 X 미노출 — 방어 */
      if (__expiredPass) {
        openConfirm(PASS_EXPIRED_TXT.confirmMsg, PASS_EXPIRED_TXT.confirmOk, function () {
          var tok=token(), expiry=tickets[it.slug];
          if(!tok || passOwner!==tok || !expiry || expiry>Date.now()+passClock)return;
          function done(){
            if(token()!==tok || tickets[it.slug]!==expiry)return;
            dismissed[it.slug]=expiry;
            try{if(passAccount)localStorage.setItem(dismissedKey(it.slug),String(expiry));}catch(_){}
            state.vault=readLocalAll();paintVaultList('books');paintVaultCounts();
          }
          apiPostMember('pass_dismiss',tok,{slug:it.slug,lang:LANG}).then(done,done);
        }, PASS_EXPIRED_TXT.confirmTitle);
        return;
      }
    if (method === 'ticket' || method === 'owned') {
      /* 권한(unlocked_slugs·owned_slugs)은 절대 삭제하지 않는다 — 목록에서만 숨김(hidden_slugs) */
      openConfirm(D.msgKeep, D.modalHide, function () {
        hideSlug(it.slug);
        state.vault = readLocalAll();
        paintVaultList('books'); paintVaultCounts();
      });
      return;
    }
    openConfirm(D.msgWish, D.modalRemove, function () {
      removeLocalItem(it);
      state.vault = readLocalAll();
      paintVaultList(it.kind === 'game' ? 'games' : 'books'); paintVaultCounts();
      var tok = token();
      if (tok) delJson(API + '/vault/items', tok, { token: tok, id: it.id || 0, kind: it.kind, slug: it.slug, lang: it.lang }).then(function () {});
    });
  }

  function paintFortune() {
    var box = app().querySelector('#vltFortuneBody'); if (!box) return;
    if (!token()) { box.innerHTML = loginHtml(); return; }
    if (!state.items.length) {
      box.innerHTML = '<div class="vlt-empty"><b>' + esc(D.fortuneEmptyTitle) + '</b><p>' + esc(D.fortuneEmptyDesc) + '</p>' +
        '<a href="' + esc(fortunePath(LANG)) + '">' + esc(D.fortuneGo) + '</a></div>';
      return;
    }
    var h = '<ul class="vlt-list">';
    state.items.forEach(function (it) {
      var kind = it.kind === 'west' ? D.kindWest : D.kindEast;
      h += '<li class="vlt-item" data-vid="' + esc(it.id) + '">' +
        '<div class="vlt-item__top"><span class="vlt-badge">' + esc(kind) + '</span>' +
        '<span class="vlt-item__date">' + esc(D.savedOn) + ' ' + esc(fmtDate(it.created_at || it.updated_at)) + '</span></div>' +
        '<p class="vlt-item__label">' + esc(it.label || '\u2014') + '</p>' +
        '<div class="vlt-item__foot">' +
          '<button type="button" class="vlt-btn" data-vlt-view="' + esc(it.id) + '">' + esc(D.view) + ' →</button>' +
          '<button type="button" class="vlt-btn vlt-btn--ghost" data-vlt-del="' + esc(it.id) + '">' + esc(D.del) + '</button>' +
        '</div></li>';
    });
    h += '</ul><p class="vlt-msg" id="vltMsg" role="status"></p>';
    box.innerHTML = h;
    var cnt = app().querySelector('[data-vn="fortune"]'); if (cnt) { cnt.hidden = false; cnt.textContent = fmt(D.count, state.items.length); }
    var btns = box.querySelectorAll('[data-vlt-view]');
    for (var k = 0; k < btns.length; k++) btns[k].addEventListener('click', function () { openFortune(this.getAttribute('data-vlt-view')); });
    var dls = box.querySelectorAll('[data-vlt-del]');
    for (var m = 0; m < dls.length; m++) dls[m].addEventListener('click', function () { delFortune(this.getAttribute('data-vlt-del')); });
  }

  function openFortune(id) {
    var it = null;
    for (var i = 0; i < state.items.length; i++) if (String(state.items[i].id) === String(id)) it = state.items[i];
    if (!it) return;
    try { localStorage.setItem(K_REPLAY, JSON.stringify(it)); } catch (e) {}
    location.href = fortunePath(String(it.lang || LANG).toLowerCase()) + '?replay=1';
  }

  function delFortune(id) {
    var tok = token(); if (!tok) return;
    openConfirm(D.delConfirm, D.del, function () {
      fetch(API + '/vault/fortune', { method: 'DELETE', headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + tok }, body: JSON.stringify({ id: Number(id) }) })
        .then(function (r) { return r.json().catch(function () { return null; }); })
        .then(function () { return loadAll(); })
        .catch(function () {});
    });
  }

  function sameConsultLanguage(item) {
    return !!item && String(item.lang || '').trim().toLowerCase().split(/[-_]/)[0] === LANG;
  }
  function paintConsult() {
    var box = app().querySelector('#vltConsultBody'); if (!box) return;
    if (!token()) { box.innerHTML = loginHtml(); return; }
    if (!state.consult.length) {
      var count = app().querySelector('[data-vn="consult"]');
      if (count) { count.hidden = true; count.textContent = ""; }
      box.innerHTML = '<div class="vlt-empty"><b>' + esc(D.consultEmptyTitle) + '</b><p>' + esc(D.consultEmptyDesc) + '</p>' +
        '<a href="' + esc(consultPath(LANG)) + '">' + esc(D.consultGo) + '</a></div>';
      return;
    }
    var h = '<ul class="vlt-list">';
    state.consult.forEach(function (it) {
      var topic = (D.topics && D.topics[it.topic]) || D.topics.general;
      var meta = fmt(D.metaQ, it.message_count || 0) + (it.tts_count ? ' · ' + D.metaTts : '') + ' · ' + (it.expired ? D.metaExpired : fmt(D.metaRemain, it.remaining_q || 0));
      h += '<li class="vlt-item" data-cid="' + esc(it.id) + '">' +
        '<div class="vlt-item__top"><span class="vlt-badge">' + esc(topic) + '</span>' +
        '<span class="vlt-item__date">' + esc(fmtDate(it.created_at)) + '</span></div>' +
        '<p class="vlt-item__q">' + esc(it.question || '') + '</p>' +
        '<div class="vlt-item__foot"><span class="vlt-item__meta">' + esc(meta) + '</span>' +
        '<button type="button" class="vlt-btn" data-vlt-consult="' + esc(it.id) + '">' + esc(D.openConsult) + ' →</button></div></li>';
    });
    h += '</ul>';
    box.innerHTML = h;
    var cnt = app().querySelector('[data-vn="consult"]'); if (cnt) { cnt.hidden = false; cnt.textContent = fmt(D.count, state.consult.length); }
    var btns = box.querySelectorAll('[data-vlt-consult]');
    for (var k = 0; k < btns.length; k++) btns[k].addEventListener('click', function () { openConsult(this.getAttribute('data-vlt-consult')); });
  }

  function openConsult(id) {
    var it = null;
    for (var i = 0; i < state.consult.length; i++) if (String(state.consult[i].id) === String(id)) it = state.consult[i];
    if (!sameConsultLanguage(it) || !it.access_token || !token() || token() !== state.lastToken) return;
    try { localStorage.setItem(K_CONSULT, JSON.stringify({ session_id: it.id, access_token: it.access_token, lang: LANG, topic: it.topic || 'general' })); } catch (e) { return; }
    location.href = consultPath(LANG);
  }

  function paintVaultCounts() {
    var b = 0, g = 0, hidden=readHidden();
    for (var i = 0; i < state.vault.length; i++) {
      if(skipVaultRow(state.vault[i],hidden))continue;
      if (state.vault[i].kind === 'game') g++; else b++;
    }
    var cb = app().querySelector('[data-vn="books"]');
    if (cb) { cb.hidden = !b; cb.textContent = fmt(D.count, b); }
    var cg = app().querySelector('[data-vn="games"]');
    if (cg) { cg.hidden = !g; cg.textContent = fmt(D.count, g); }
  }

  /* D1(이메일 계정) 동기화 — books/games. 엔드포인트가 아직 없으면(404) 조용히 로컬만 사용 */
  function syncVaultItems(tok) {
    if (!tok) return Promise.resolve();
    return getJson(API + '/vault/items?lang=' + LANG + '&token=' + encodeURIComponent(tok), tok).then(function (res) {
      if (!res || !res.j || !res.j.ok || !Array.isArray(res.j.items)) return;
      var server = res.j.items.filter(function(it){return it.lang===LANG;}).map(normItem).filter(Boolean);
      var local = readLocalAll();
      var seen = {};
      for (var i = 0; i < local.length; i++) seen[itemKey(local[i])] = true;
      var serverSeen = {};
      for (var j = 0; j < server.length; j++) {
        var s = server[j]; serverSeen[itemKey(s)] = true;
        var found = null;
        for (var k = 0; k < local.length; k++) if (itemKey(local[k]) === itemKey(s)) { found = local[k]; break; }
        if (found) { found.id = s.id; if (!found.created_at) found.created_at = s.created_at; saveLocalItem(found); }
        else { saveLocalItem(s); state.vault.push(s); }
      }
      state.synced = true;
      paintVaultList('books'); paintVaultList('games'); paintVaultCounts();
      /* 이 기기에만 있던 항목 → 계정(D1)에도 올리기 (best-effort) */
      for (var m = 0; m < local.length; m++) {
        var l = local[m];
        if (serverSeen[itemKey(l)]) continue;
        postJson(API + '/vault/items', tok, { token: tok, kind: l.kind, slug: l.slug, lang: l.lang, title: l.title, href: l.href, read: l.read, play: l.play, cover: l.cover, ico: l.ico }).then(function (r) {
          if (r && r.j && r.j.ok && r.j.item && r.j.item.id) {
            var cur = readLocalLang(r.j.item.lang || LANG);
            for (var x = 0; x < cur.length; x++) if (itemKey(cur[x]) === itemKey(r.j.item)) { cur[x].id = r.j.item.id; writeLocalLang(cur[x].lang, cur); break; }
          }
        });
      }
    }).catch(function () {});
  }

  function loadAll() {
    var tok = token();
    if (state.lastToken !== tok) { state.consult = []; paintConsult(); }
    state.lastToken = tok;
    state.vault = readLocalAll();
    paintVaultList('books'); paintVaultList('games'); paintVaultCounts();
    var fb = app().querySelector('#vltFortuneBody'), cb = app().querySelector('#vltConsultBody');
    if (!tok) {
      if (fb) fb.innerHTML = loginHtml();
      if (cb) cb.innerHTML = loginHtml();
      var n1 = app().querySelector('[data-vn="fortune"]'); if (n1) n1.hidden = true;
      var n2 = app().querySelector('[data-vn="consult"]'); if (n2) n2.hidden = true;
      var em = app().querySelector('#vltEmail'); if (em) em.hidden = true;
      return Promise.resolve();
    }
    if (fb && !state.loaded) fb.innerHTML = '<p class="vlt-panel__lead">' + esc(D.loading) + '</p>';
    if (cb && !state.loaded) cb.innerHTML = '<p class="vlt-panel__lead">' + esc(D.loading) + '</p>';
    var p1 = getJson(API + '/vault/fortune?lang=' + LANG + '&token=' + encodeURIComponent(tok), tok);
    var p2 = getJson(API + '/consult/my-sessions?lang=' + LANG + '&token=' + encodeURIComponent(tok), tok);
    var p3 = syncVaultItems(tok);
    var p4 = syncMemberBooks(tok);
    return Promise.all([p1, p2, p3, p4]).then(function (res) {
      if (tok !== token() || tok !== state.lastToken) return;
      var r1 = res[0], r2 = res[1];
      if ((r1.j && r1.j.ok) || (r2.j && r2.j.ok)) {
        state.loaded = true;
        state.items = (r1.j && r1.j.ok && r1.j.items) ? r1.j.items.filter(function(it){return it.lang===LANG;}) : [];
        state.consult = (r2.j && r2.j.ok && Array.isArray(r2.j.sessions)) ? r2.j.sessions.filter(sameConsultLanguage) : [];
        state.email = (r1.j && r1.j.email) || (r2.j && r2.j.email) || '';
        var em2 = app().querySelector('#vltEmail');
        if (em2) { em2.hidden = false; em2.textContent = '✉ ' + state.email; }
        paintFortune(); paintConsult();
      } else if ((r1.status === 401) || (r2.status === 401)) {
        state.items = []; state.consult = [];
        if (fb) fb.innerHTML = loginHtml();
        if (cb) cb.innerHTML = loginHtml();
      } else {
        if (fb) fb.innerHTML = '<div class="vlt-empty"><b>' + esc(D.loadFail) + '</b></div>';
        if (cb) cb.innerHTML = '<div class="vlt-empty"><b>' + esc(D.loadFail) + '</b></div>';
      }
      state.vault = readLocalAll();
      paintVaultList('books'); paintVaultList('games'); paintVaultCounts();
    }).catch(function () {
      if (fb) fb.innerHTML = '<div class="vlt-empty"><b>' + esc(D.loadFail) + '</b></div>';
      if (cb) cb.innerHTML = '<div class="vlt-empty"><b>' + esc(D.loadFail) + '</b></div>';
    });
  }

  function boot() {
    var root = app(); if (!root) return;
    root.innerHTML = shellHtml();
    var ht = String(location.hash || '').replace('#', '').toLowerCase();
    if (ht === 'consult' || ht === 'ai') state.tab = 'consult';
    else if (ht === 'fortune' || ht === 'saju' || ht === 'tarot') state.tab = 'fortune';
    else if (ht === 'games' || ht === 'game') state.tab = 'games';
    else if (ht === 'books' || ht === 'book') state.tab = 'books';
    paintTab();
    root.addEventListener('click', function (ev) {
      var t = ev.target; if (!t || !t.closest) return;
      var tb = t.closest('.vlt-tab');
      if (tb) { state.tab = tb.getAttribute('data-vt') || 'books'; paintTab(); return; }
      var cf = t.closest('[data-vfilter]');
      if (cf) { state.filter = cf.getAttribute('data-vfilter') || 'all'; paintVaultList('books'); return; }
      var rm = t.closest('[data-vlt-remove]');
      if (rm) { removeVaultItem(rm.getAttribute('data-vlt-remove')); return; }
    });
    try { window.addEventListener('hashchange', function () {
      var h = String(location.hash || '').replace('#', '').toLowerCase();
      if (h === 'consult' || h === 'ai') state.tab = 'consult';
      else if (h === 'fortune') state.tab = 'fortune';
      else if (h === 'games') state.tab = 'games';
      else if (h === 'books') state.tab = 'books';
      paintTab();
    }); } catch (e) {}
    loadAll();
    try { window.addEventListener('storage', function (ev) { if (ev && ev.key === K_TOKEN) loadAll(); }); } catch (e) {}
    setInterval(function () { if (token() !== state.lastToken) loadAll(); }, 2500);
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot);
  else boot();

  g.KorenartVault = { reload: loadAll, state: state, lang: LANG };
})(window);
