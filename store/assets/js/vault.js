/* ============================================================================
   korenart.kr — 통합 보관함 `내 보관함` 4탭 (2026-12-24 unified-4tab-vault-patch)
   1. [📚 내 책·웹툰]  — [♡ 보관함에 담기] 로 담은 책·웹툰 (기기 즉시 저장 + 이메일 로그인 시 D1 동기화)
   2. [🎮 내 게임]     — [♡ 보관함에 담기] 로 담은 게임·공략집 + 1탭 바로 실행
   3. [🔮 내 사주·타로] — 열람권 3장 해금 정밀 분석 · D1 영구 보관 · 추가 비용 0원 (기존 유지)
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
  function vaultPath(l) { return '/store/vault/' + (l === 'ko' ? '' : l + '/'); }
  function consultPath(l) { return '/play/fortune/' + l + '/consult/'; }
  function fortunePath(l) { return '/play/fortune/' + l + '/'; }
  function playPath(l) { return '/play/' + l + '/'; }

  var T = {
    ko: {
      h1: '📚 내 보관함', lead: '내 책·웹툰, 내 게임, 사주·타로 정밀 분석, AI 정밀 상담을 한곳에서 평생 다시 보세요 — 추가 비용 0원.',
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
      loginTitle: '이메일로 로그인하면 내 보관함이 열려요', loginDesc: '사주·타로와 AI 상담 보관함은 이메일 계정에 영구히 저장됩니다. 로그인 후 이 페이지로 돌아오면 바로 보입니다.',
      loginBtn: '이메일로 로그인 →',
      fortuneLead: '열람권 3장으로 연 정밀 분석은 이 계정에 영구 보관됩니다. [다시 보기]를 누르면 추가 차감 없이 그대로 다시 열려요.',
      fortuneEmptyTitle: '아직 보관된 사주·타로가 없어요', fortuneEmptyDesc: '사주·운세에서 열람권 3장으로 정밀 분석을 열면 이곳에 자동으로 영구 보관됩니다.',
      fortuneGo: '사주·운세 보러 가기 →', view: '다시 보기', del: '삭제', delConfirm: '이 보관함에서 삭제할까요? 되돌릴 수 없어요.',
      kindEast: '사주·명리', kindWest: '서양 점성술', savedOnF: '보관일',
      consultLead: '결제한 AI 정밀 상담의 대화·도표·음성(캐시)을 평생 다시 볼 수 있어요. 72시간이 지나도 읽기는 그대로 유지됩니다.',
      consultEmptyTitle: '아직 보관된 AI 상담이 없어요', consultEmptyDesc: 'AI 정밀 상담을 시작하면 이메일 로그인 후 이곳에 평생 보관됩니다.',
      consultGo: 'AI 정밀 상담 보러 가기 →', openConsult: '대화 다시 보기',
      topics: { love: '애정·연애', money: '재물·금전', career: '일·진로', general: '종합 상담' },
      metaQ: '대화 {n}개', metaTts: '음성 있음', metaExpired: '질문 기간 종료 · 다시 보기 가능', metaRemain: '남은 질문 {n}회',
      loadFail: '목록을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.', loading: '불러오는 중…', count: '{n}건'
    },
    en: {
      h1: '📚 My Vault', lead: 'Revisit your books & webtoons, games, Saju · Tarot readings and AI Consultations in one place for life — at zero extra cost.',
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
      consultLead: 'Revisit the chat, charts and cached audio of your paid AI Precision Consultations for life — reading stays available after 72 hours.',
      consultEmptyTitle: 'No saved AI Consultations yet', consultEmptyDesc: 'Once you start an AI Precision Consultation and sign in with email, it is kept here for life.',
      consultGo: 'Go to AI Consultation →', openConsult: 'Reopen chat',
      topics: { love: 'Love & relationships', money: 'Money & wealth', career: 'Work & career', general: 'General reading' },
      metaQ: '{n} messages', metaTts: 'Audio available', metaExpired: 'Question window ended · still viewable', metaRemain: '{n} questions left',
      loadFail: 'Could not load the list. Please try again shortly.', loading: 'Loading…', count: '{n} items'
    },
    ja: {
      h1: '📚 マイ保管庫', lead: '保存した本・ウェブトゥーン、ゲーム、四柱・タロットの詳細鑑定、AI精密相談を一か所で、追加費用0円で一生見返せます。',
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
      loginTitle: 'メールでログインすると保管庫が開きます', loginDesc: '四柱・タロットとAI相談の保管庫はメールアカウントに永久保存されます。ログイン後、このページに戻ってください。',
      loginBtn: 'メールでログイン →',
      fortuneLead: '閲覧券3枚で開いた詳細鑑定はこのアカウントに永久保存されます。[もう一度見る]を押すと、追加消費なしでそのまま開きます。',
      fortuneEmptyTitle: 'まだ保存された四柱・タロットはありません', fortuneEmptyDesc: '占いページで閲覧券3枚を使って詳細鑑定を開くと、ここに自動で永久保存されます。',
      fortuneGo: '四柱・占いを見る →', view: 'もう一度見る', del: '削除', delConfirm: 'この保管庫から削除しますか？元に戻せません。',
      kindEast: '四柱推命', kindWest: '西洋占星術', savedOnF: '保存日',
      consultLead: '購入したAI精密相談の会話・図表・音声（キャッシュ）を一生見返せます。72時間を過ぎても閲覧はそのままです。',
      consultEmptyTitle: 'まだ保存されたAI相談はありません', consultEmptyDesc: 'AI精密相談を始めてメールでログインすると、ここに一生保存されます。',
      consultGo: 'AI精密相談を見る →', openConsult: '会話を見返す',
      topics: { love: '恋愛', money: '金運', career: '仕事・進路', general: '総合相談' },
      metaQ: '会話 {n}件', metaTts: '音声あり', metaExpired: '質問期間終了・閲覧可能', metaRemain: '残り質問 {n}回',
      loadFail: '一覧を読み込めませんでした。しばらくしてから再度お試しください。', loading: '読み込み中…', count: '{n}件'
    },
    zh: {
      h1: '📚 我的保管庫', lead: '將收藏的書籍・條漫、遊戲、命理・塔羅詳細解讀與 AI 精準諮詢集中在一處，終身免費重看。',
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
      fortuneEmptyTitle: '尚未保存命理・塔羅結果', fortuneEmptyDesc: '在命理・運勢頁以 3 張閱覽券開啟詳細解讀後，會自動永久保存在這裡。',
      fortuneGo: '前往命理・運勢 →', view: '再次查看', del: '刪除', delConfirm: '要從這個保管庫刪除嗎？無法復原。',
      kindEast: '八字命理', kindWest: '西洋占星', savedOnF: '保存日',
      consultLead: '已購買的 AI 精準諮詢對話、圖表與語音（快取）可終身重看。72 小時後仍可照常閱讀。',
      consultEmptyTitle: '尚未保存 AI 諮詢', consultEmptyDesc: '開始 AI 精準諮詢並以電子郵件登入後，將終身保存在這裡。',
      consultGo: '前往 AI 精準諮詢 →', openConsult: '重開對話',
      topics: { love: '感情・戀愛', money: '財運・金錢', career: '工作・職涯', general: '綜合諮詢' },
      metaQ: '對話 {n} 則', metaTts: '有語音', metaExpired: '提問期間結束・仍可查看', metaRemain: '剩餘提問 {n} 次',
      loadFail: '無法載入清單，請稍後再試。', loading: '載入中…', count: '{n} 筆'
    },
    de: {
      h1: '📚 Mein Tresor', lead: 'Ihre Bücher & Webtoons, Spiele, Saju・Tarot-Deutungen und KI-Präzisionsberatungen an einem Ort – lebenslang ohne Zusatzkosten.',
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
      fortuneEmptyTitle: 'Noch keine gespeicherten Saju-・Tarot-Deutungen', fortuneEmptyDesc: 'Sobald Sie auf der Fortuna-Seite eine ausführliche Deutung mit 3 Pässen öffnen, wird sie hier automatisch lebenslang gespeichert.',
      fortuneGo: 'Zur Fortune-Seite →', view: 'Erneut ansehen', del: 'Löschen', delConfirm: 'Diesen Eintrag aus dem Tresor löschen? Das lässt sich nicht rückgängig machen.',
      kindEast: 'Saju · Vier Säulen', kindWest: 'Westliche Astrologie', savedOnF: 'Gespeichert',
      consultLead: 'Gespräch, Diagramme und zwischengespeichertes Audio Ihrer bezahlten KI-Präzisionsberatung bleiben lebenslang abrufbar – auch nach 72 Stunden.',
      consultEmptyTitle: 'Noch keine gespeicherten KI-Beratungen', consultEmptyDesc: 'Sobald Sie eine KI-Präzisionsberatung starten und sich per E-Mail anmelden, bleibt sie hier lebenslang erhalten.',
      consultGo: 'Zur KI-Präzisionsberatung →', openConsult: 'Gespräch erneut öffnen',
      topics: { love: 'Liebe & Beziehung', money: 'Geld & Finanzen', career: 'Arbeit & Beruf', general: 'Allgemeine Beratung' },
      metaQ: '{n} Nachrichten', metaTts: 'Audio vorhanden', metaExpired: 'Fragenzeitraum beendet · weiter lesbar', metaRemain: 'Noch {n} Fragen frei',
      loadFail: 'Die Liste konnte nicht geladen werden. Bitte gleich noch einmal versuchen.', loading: 'Wird geladen…', count: '{n} Einträge'
    },
    fr: {
      h1: '📚 Mon coffre', lead: 'Retrouvez au même endroit vos livres & webtoons, jeux, lectures Saju・Tarot et Consultations IA — à vie, sans frais supplémentaires.',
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
      loginTitle: 'Connectez-vous par e-mail pour ouvrir Mon coffre', loginDesc: 'Vos lectures Saju・Tarot et consultations IA sont conservées pour toujours sur votre compte e-mail. Connectez-vous puis revenez sur cette page.',
      loginBtn: 'Se connecter par e-mail →',
      fortuneLead: 'Les lectures détaillées ouvertes avec 3 passes sont conservées sur votre compte. [Revoir] les rouvre sans nouveau débit.',
      fortuneEmptyTitle: 'Aucune lecture Saju・Tarot conservée pour l’instant', fortuneEmptyDesc: 'Dès que vous ouvrez une lecture détaillée avec 3 passes sur la page Divination, elle est enregistrée ici pour toujours.',
      fortuneGo: 'Aller à la Divination →', view: 'Revoir', del: 'Supprimer', delConfirm: 'Supprimer cet élément de votre coffre ? Cette action est définitive.',
      kindEast: 'Saju · Quatre Piliers', kindWest: 'Astrologie occidentale', savedOnF: 'Enregistré',
      consultLead: 'Retrouvez à vie le dialogue, les graphiques et l’audio en cache de vos Consultations IA payées — la lecture reste disponible après 72 heures.',
      consultEmptyTitle: 'Aucune consultation IA conservée', consultEmptyDesc: 'Dès que vous démarrez une Consultation IA de précision et vous connectez par e-mail, elle est conservée ici à vie.',
      consultGo: 'Aller à la Consultation IA →', openConsult: 'Rouvrir le dialogue',
      topics: { love: 'Amour & relations', money: 'Argent & finances', career: 'Travail & carrière', general: 'Consultation générale' },
      metaQ: '{n} messages', metaTts: 'Audio disponible', metaExpired: 'Période de questions terminée · lisible', metaRemain: '{n} questions restantes',
      loadFail: 'Impossible de charger la liste. Réessayez dans un instant.', loading: 'Chargement…', count: '{n} éléments'
    },
    es: {
      h1: '📚 Mi baúl', lead: 'Vuelva a ver en un solo lugar sus libros y webtoons, juegos, lecturas Saju・Tarot y Consultas IA — de por vida y sin coste adicional.',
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
      fortuneEmptyTitle: 'Aún no hay lecturas Saju・Tarot guardadas', fortuneEmptyDesc: 'Cuando abra una lectura detallada con 3 pases en la página de Fortuna, se guarda aquí automáticamente para siempre.',
      fortuneGo: 'Ir a Fortuna →', view: 'Ver de nuevo', del: 'Eliminar', delConfirm: '¿Eliminar este elemento de su baúl? No se puede deshacer.',
      kindEast: 'Saju · Cuatro Pilares', kindWest: 'Astrología occidental', savedOnF: 'Guardado',
      consultLead: 'Vuelva a ver de por vida el chat, los gráficos y el audio en caché de sus Consultas IA de precisión — la lectura sigue disponible pasadas las 72 horas.',
      consultEmptyTitle: 'Aún no hay consultas IA guardadas', consultEmptyDesc: 'Cuando inicie una Consulta IA de precisión e inicie sesión con correo, se guardará aquí para siempre.',
      consultGo: 'Ir a la Consulta IA →', openConsult: 'Reabrir chat',
      topics: { love: 'Amor y relaciones', money: 'Dinero y finanzas', career: 'Trabajo y carrera', general: 'Consulta general' },
      metaQ: '{n} mensajes', metaTts: 'Audio disponible', metaExpired: 'Periodo de preguntas terminado · todavía visible', metaRemain: '{n} preguntas restantes',
      loadFail: 'No se pudo cargar la lista. Inténtelo en un momento.', loading: 'Cargando…', count: '{n} elementos'
    }
  };
  var D = T[LANG] || T.ko;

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
      created_at: String(it.created_at || '')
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
  function readLocalAll() {
    var out = [];
    for (var i = 0; i < LANGS.length; i++) out = out.concat(readLocalLang(LANGS[i]));
    return out;
  }
  function saveLocalItem(it) {
    var arr = readLocalLang(it.lang);
    for (var i = 0; i < arr.length; i++) {
      if (itemKey(arr[i]) === itemKey(it)) {
        if (it.id) arr[i].id = it.id;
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

  var state = { tab: 'books', items: [], vault: [], consult: [], email: '', loaded: false, lastToken: '', synced: false };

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
      '<p class="vlt-foot">KORENART PRESS · korenart2030@gmail.com</p>';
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
    var list = [];
    for (var i = 0; i < state.vault.length; i++) {
      var it = state.vault[i];
      if (kindGroup === 'books' && (it.kind === 'book' || it.kind === 'webtoon')) list.push(it);
      if (kindGroup === 'games' && it.kind === 'game') list.push(it);
    }
    list.sort(function (a, b) {
      var ta = Date.parse(a.created_at) || 0, tb = Date.parse(b.created_at) || 0;
      return tb - ta;
    });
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
      if (kindGroup === 'books') {
        var badge = it.kind === 'webtoon' ? ('🎨 ' + D.kindWebtoon) : ('📖 ' + D.kindBook);
        var thumb = it.cover ? '<span class="vlt-thumb"><img src="' + esc(it.cover) + '" alt="" loading="lazy" decoding="async"></span>' : '<span class="vlt-thumb vlt-thumb--ico" aria-hidden="true">' + (it.kind === 'webtoon' ? '🎨' : '📖') + '</span>';
        h += '<li class="vlt-item vlt-item--media" data-vkey="' + esc(key) + '">' + thumb +
          '<div class="vlt-item__main">' +
            '<div class="vlt-item__top"><span class="vlt-badge">' + esc(badge) + '</span><span class="vlt-badge vlt-badge--gold">' + esc(String(it.lang).toUpperCase()) + '</span>' +
            '<span class="vlt-item__date">' + esc(D.savedOn) + ' ' + esc(fmtDate(it.created_at)) + '</span></div>' +
            '<p class="vlt-item__label">' + esc(it.title || it.slug) + '</p>' +
            '<div class="vlt-item__foot">' +
              (safeUrl(it.read) ? '<a class="vlt-btn" href="' + esc(safeUrl(it.read)) + '">' + esc(D.openRead) + '</a>' : '') +
              (safeUrl(it.href) ? '<a class="vlt-btn vlt-btn--soft" href="' + esc(safeUrl(it.href)) + '">' + esc(D.openDetail) + '</a>' : '') +
              '<button type="button" class="vlt-btn vlt-btn--ghost" data-vlt-remove="' + esc(key) + '">' + esc(D.remove) + '</button>' +
            '</div>' +
          '</div></li>';
      } else {
        h += '<li class="vlt-item vlt-item--media" data-vkey="' + esc(key) + '">' +
          '<span class="vlt-thumb vlt-thumb--ico" aria-hidden="true">' + esc(it.ico || '🎮') + '</span>' +
          '<div class="vlt-item__main">' +
            '<div class="vlt-item__top"><span class="vlt-badge">' + esc('🎮 ' + D.kindGame) + '</span><span class="vlt-badge vlt-badge--gold">' + esc(String(it.lang).toUpperCase()) + '</span>' +
            '<span class="vlt-item__date">' + esc(D.savedOn) + ' ' + esc(fmtDate(it.created_at)) + '</span></div>' +
            '<p class="vlt-item__label">' + esc(it.title || it.slug) + '</p>' +
            '<div class="vlt-item__foot">' +
              (safeUrl(it.play) ? '<a class="vlt-btn" href="' + esc(safeUrl(it.play)) + '">' + esc(D.openPlay) + '</a>' : '') +
              (safeUrl(it.read) ? '<a class="vlt-btn vlt-btn--soft" href="' + esc(safeUrl(it.read)) + '">' + esc(D.openRead) + '</a>' : '') +
              '<button type="button" class="vlt-btn vlt-btn--ghost" data-vlt-remove="' + esc(key) + '">' + esc(D.remove) + '</button>' +
            '</div>' +
          '</div></li>';
      }
    });
    h += '</ul>';
    box.innerHTML = h;
  }
  function findVaultItem(key) {
    for (var i = 0; i < state.vault.length; i++) if (itemKey(state.vault[i]) === key) return state.vault[i];
    return null;
  }
  function removeVaultItem(key) {
    var it = findVaultItem(key); if (!it) return;
    var ok = true; try { ok = window.confirm(D.removeConfirm); } catch (e) {}
    if (!ok) return;
    removeLocalItem(it);
    state.vault = readLocalAll();
    paintVaultList(it.kind === 'game' ? 'games' : 'books');
    var tok = token();
    if (tok) {
      delJson(API + '/vault/items', tok, { token: tok, id: it.id || 0, kind: it.kind, slug: it.slug, lang: it.lang }).then(function () {});
    }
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
        '<div class="vlt-item__top"><span class="vlt-badge">' + esc(kind) + '</span><span class="vlt-badge vlt-badge--gold">' + esc(String(it.lang || LANG).toUpperCase()) + '</span>' +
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
    var ok = true; try { ok = window.confirm(D.delConfirm); } catch (e) {}
    if (!ok) return;
    fetch(API + '/vault/fortune', { method: 'DELETE', headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + tok }, body: JSON.stringify({ id: Number(id) }) })
      .then(function (r) { return r.json().catch(function () { return null; }); })
      .then(function () { return loadAll(); })
      .catch(function () {});
  }

  function paintConsult() {
    var box = app().querySelector('#vltConsultBody'); if (!box) return;
    if (!token()) { box.innerHTML = loginHtml(); return; }
    if (!state.consult.length) {
      box.innerHTML = '<div class="vlt-empty"><b>' + esc(D.consultEmptyTitle) + '</b><p>' + esc(D.consultEmptyDesc) + '</p>' +
        '<a href="' + esc(consultPath(LANG)) + '">' + esc(D.consultGo) + '</a></div>';
      return;
    }
    var h = '<ul class="vlt-list">';
    state.consult.forEach(function (it) {
      var topic = (D.topics && D.topics[it.topic]) || D.topics.general;
      var meta = fmt(D.metaQ, it.message_count || 0) + (it.tts_count ? ' · ' + D.metaTts : '') + ' · ' + (it.expired ? D.metaExpired : fmt(D.metaRemain, it.remaining_q || 0));
      h += '<li class="vlt-item" data-cid="' + esc(it.id) + '">' +
        '<div class="vlt-item__top"><span class="vlt-badge">' + esc(topic) + '</span><span class="vlt-badge vlt-badge--gold">' + esc(String(it.lang || LANG).toUpperCase()) + '</span>' +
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
    if (!it) return;
    try { localStorage.setItem(K_CONSULT, JSON.stringify({ session_id: it.id, access_token: it.access_token, lang: it.lang || LANG, topic: it.topic || 'general' })); } catch (e) {}
    location.href = consultPath(String(it.lang || LANG).toLowerCase());
  }

  function paintVaultCounts() {
    var b = 0, g = 0;
    for (var i = 0; i < state.vault.length; i++) {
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
    return getJson(API + '/vault/items?token=' + encodeURIComponent(tok), tok).then(function (res) {
      if (!res || !res.j || !res.j.ok || !Array.isArray(res.j.items)) return;
      var server = res.j.items.map(normItem).filter(Boolean);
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
    var p1 = getJson(API + '/vault/fortune?token=' + encodeURIComponent(tok), tok);
    var p2 = getJson(API + '/consult/my-sessions?token=' + encodeURIComponent(tok), tok);
    var p3 = syncVaultItems(tok);
    return Promise.all([p1, p2, p3]).then(function (res) {
      var r1 = res[0], r2 = res[1];
      if ((r1.j && r1.j.ok) || (r2.j && r2.j.ok)) {
        state.loaded = true;
        state.items = (r1.j && r1.j.ok && r1.j.items) ? r1.j.items : [];
        state.consult = (r2.j && r2.j.ok && r2.j.sessions) ? r2.j.sessions : [];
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
