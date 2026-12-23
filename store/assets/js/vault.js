/* ============================================================================
   korenart.kr — 통합 보관함 `내 보관함` (2026-12-24)
   2탭: [내 사주·타로] (열람권 3장 해금 정밀 분석 · D1 영구 보관 · 추가 비용 0원)
        [내 AI 상담]   (GET /api/consult/my-sessions — 글·도표·R2 캐시 mp3 평생 재열람)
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

  var LANG = (function () {
    var hl = String((doc.documentElement && doc.documentElement.getAttribute('lang')) || 'ko').toLowerCase();
    if (hl.indexOf('zh') === 0) return 'zh';
    hl = hl.slice(0, 2);
    return ['ko', 'en', 'ja', 'zh', 'de', 'fr', 'es'].indexOf(hl) >= 0 ? hl : 'ko';
  })();
  function vaultPath(l) { return '/store/vault/' + (l === 'ko' ? '' : l + '/'); }
  function consultPath(l) { return '/play/fortune/' + l + '/consult/'; }
  function fortunePath(l) { return '/play/fortune/' + l + '/'; }

  var T = {
    ko: {
      h1: '📚 내 보관함', lead: '열람권 3장으로 해금한 사주·타로 정밀 분석과 AI 정밀 상담을 평생 다시 볼 수 있어요 — 추가 비용 0원.',
      tabFortune: '내 사주·타로', tabConsult: '내 AI 상담',
      loginTitle: '이메일로 로그인하면 내 보관함이 열려요', loginDesc: '보관함은 이메일 계정에 영구히 저장됩니다. 로그인 후 이 페이지로 돌아오면 바로 보입니다.',
      loginBtn: '이메일로 로그인 →',
      fortuneLead: '열람권 3장으로 연 정밀 분석은 이 계정에 영구 보관됩니다. [다시 보기]를 누르면 추가 차감 없이 그대로 다시 열려요.',
      fortuneEmptyTitle: '아직 보관된 사주·타로가 없어요', fortuneEmptyDesc: '사주·운세에서 열람권 3장으로 정밀 분석을 열면 이곳에 자동으로 영구 보관됩니다.',
      fortuneGo: '사주·운세 보러 가기 →', view: '다시 보기', del: '삭제', delConfirm: '이 보관함에서 삭제할까요? 되돌릴 수 없어요.',
      kindEast: '사주·명리', kindWest: '서양 점성술', savedOn: '보관일',
      consultLead: '결제한 AI 정밀 상담의 대화·도표·음성(캐시)을 평생 다시 볼 수 있어요. 72시간이 지나도 읽기는 그대로 유지됩니다.',
      consultEmptyTitle: '아직 보관된 AI 상담이 없어요', consultEmptyDesc: 'AI 정밀 상담을 시작하면 이메일 로그인 후 이곳에 평생 보관됩니다.',
      consultGo: 'AI 정밀 상담 보러 가기 →', openConsult: '대화 다시 보기',
      topics: { love: '애정·연애', money: '재물·금전', career: '일·진로', general: '종합 상담' },
      metaQ: '대화 {n}개', metaTts: '음성 있음', metaExpired: '질문 기간 종료 · 다시 보기 가능', metaRemain: '남은 질문 {n}회',
      loadFail: '목록을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.', loading: '불러오는 중…', count: '{n}건'
    },
    en: {
      h1: '📚 My Vault', lead: 'Revisit your 3-ticket detailed Saju · Tarot readings and AI Precision Consultations for life — at zero extra cost.',
      tabFortune: 'My Saju · Tarot', tabConsult: 'My AI Consultations',
      loginTitle: 'Sign in with your email to open My Vault', loginDesc: 'Your vault is stored permanently with your email account. Sign in and come back to this page.',
      loginBtn: 'Sign in with email →',
      fortuneLead: 'Readings unlocked with 3 tickets are stored with your account. Tap [View again] to reopen them with no extra charge.',
      fortuneEmptyTitle: 'No saved Saju · Tarot readings yet', fortuneEmptyDesc: 'When you open a detailed reading with 3 tickets on the Fortune page, it is saved here automatically for life.',
      fortuneGo: 'Go to Fortune →', view: 'View again', del: 'Delete', delConfirm: 'Delete this item from your vault? This cannot be undone.',
      kindEast: 'Saju · Four Pillars', kindWest: 'Western Astrology', savedOn: 'Saved',
      consultLead: 'Revisit the chat, charts and cached audio of your paid AI Precision Consultations for life — reading stays available after 72 hours.',
      consultEmptyTitle: 'No saved AI Consultations yet', consultEmptyDesc: 'Once you start an AI Precision Consultation and sign in with email, it is kept here for life.',
      consultGo: 'Go to AI Consultation →', openConsult: 'Reopen chat',
      topics: { love: 'Love & relationships', money: 'Money & wealth', career: 'Work & career', general: 'General reading' },
      metaQ: '{n} messages', metaTts: 'Audio available', metaExpired: 'Question window ended · still viewable', metaRemain: '{n} questions left',
      loadFail: 'Could not load the list. Please try again shortly.', loading: 'Loading…', count: '{n} items'
    },
    ja: {
      h1: '📚 マイ保管庫', lead: '閲覧券3枚で開いた四柱・タロットの詳細鑑定とAI精密相談を、追加費用0円で一生何度でも見返せます。',
      tabFortune: '四柱・タロット', tabConsult: 'AI 相談',
      loginTitle: 'メールでログインすると保管庫が開きます', loginDesc: '保管庫はメールアカウントに永久保存されます。ログイン後、このページに戻ってください。',
      loginBtn: 'メールでログイン →',
      fortuneLead: '閲覧券3枚で開いた詳細鑑定はこのアカウントに永久保存されます。[もう一度見る]を押すと、追加消費なしでそのまま開きます。',
      fortuneEmptyTitle: 'まだ保存された四柱・タロットはありません', fortuneEmptyDesc: '占いページで閲覧券3枚を使って詳細鑑定を開くと、ここに自動で永久保存されます。',
      fortuneGo: '四柱・占いを見る →', view: 'もう一度見る', del: '削除', delConfirm: 'この保管庫から削除しますか？元に戻せません。',
      kindEast: '四柱推命', kindWest: '西洋占星術', savedOn: '保存日',
      consultLead: '購入したAI精密相談の会話・図表・音声（キャッシュ）を一生見返せます。72時間を過ぎても閲覧はそのままです。',
      consultEmptyTitle: 'まだ保存されたAI相談はありません', consultEmptyDesc: 'AI精密相談を始めてメールでログインすると、ここに一生保存されます。',
      consultGo: 'AI精密相談を見る →', openConsult: '会話を見返す',
      topics: { love: '恋愛', money: '金運', career: '仕事・進路', general: '総合相談' },
      metaQ: '会話 {n}件', metaTts: '音声あり', metaExpired: '質問期間終了・閲覧可能', metaRemain: '残り質問 {n}回',
      loadFail: '一覧を読み込めませんでした。しばらくしてから再度お試しください。', loading: '読み込み中…', count: '{n}件'
    },
    zh: {
      h1: '📚 我的保管庫', lead: '以 3 張閱覽券開啟的命理・塔羅詳細解讀與 AI 精準諮詢，可終身免費重看 — 額外費用 0 元。',
      tabFortune: '命理・塔羅', tabConsult: '我的 AI 諮詢',
      loginTitle: '用電子郵件登入即可開啟我的保管庫', loginDesc: '保管庫永久儲存在您的電子郵件帳號中。登入後回到此頁即可查看。',
      loginBtn: '用電子郵件登入 →',
      fortuneLead: '以 3 張閱覽券開啟的詳細解讀會永久儲存在此帳號。按 [再次查看] 即可不扣券原樣重開。',
      fortuneEmptyTitle: '尚未保存命理・塔羅結果', fortuneEmptyDesc: '在命理・運勢頁以 3 張閱覽券開啟詳細解讀後，會自動永久保存在這裡。',
      fortuneGo: '前往命理・運勢 →', view: '再次查看', del: '刪除', delConfirm: '要從這個保管庫刪除嗎？無法復原。',
      kindEast: '八字命理', kindWest: '西洋占星', savedOn: '保存日',
      consultLead: '已購買的 AI 精準諮詢對話、圖表與語音（快取）可終身重看。72 小時後仍可照常閱讀。',
      consultEmptyTitle: '尚未保存 AI 諮詢', consultEmptyDesc: '開始 AI 精準諮詢並以電子郵件登入後，將終身保存在這裡。',
      consultGo: '前往 AI 精準諮詢 →', openConsult: '重開對話',
      topics: { love: '感情・戀愛', money: '財運・金錢', career: '工作・職涯', general: '綜合諮詢' },
      metaQ: '對話 {n} 則', metaTts: '有語音', metaExpired: '提問期間結束・仍可查看', metaRemain: '剩餘提問 {n} 次',
      loadFail: '無法載入清單，請稍後再試。', loading: '載入中…', count: '{n} 筆'
    },
    de: {
      h1: '📚 Mein Tresor', lead: 'Ihre mit 3 Pässen freigeschalteten Saju-・Tarot-Deutungen und KI-Präzisionsberatungen bleiben lebenslang abrufbar – ohne Zusatzkosten.',
      tabFortune: 'Saju · Tarot', tabConsult: 'Meine KI-Beratungen',
      loginTitle: 'Melden Sie sich per E-Mail an, um Ihren Tresor zu öffnen', loginDesc: 'Ihr Tresor wird dauerhaft in Ihrem E-Mail-Konto gespeichert. Melden Sie sich an und kehren Sie zu dieser Seite zurück.',
      loginBtn: 'Mit E-Mail anmelden →',
      fortuneLead: 'Mit 3 Pässen geöffnete ausführliche Deutungen werden in Ihrem Konto dauerhaft gespeichert. [Erneut ansehen] öffnet sie ohne weitere Abbuchung.',
      fortuneEmptyTitle: 'Noch keine gespeicherten Saju-・Tarot-Deutungen', fortuneEmptyDesc: 'Sobald Sie auf der Fortuna-Seite eine ausführliche Deutung mit 3 Pässen öffnen, wird sie hier automatisch lebenslang gespeichert.',
      fortuneGo: 'Zur Fortune-Seite →', view: 'Erneut ansehen', del: 'Löschen', delConfirm: 'Diesen Eintrag aus dem Tresor löschen? Das lässt sich nicht rückgängig machen.',
      kindEast: 'Saju · Vier Säulen', kindWest: 'Westliche Astrologie', savedOn: 'Gespeichert',
      consultLead: 'Gespräch, Diagramme und zwischengespeichertes Audio Ihrer bezahlten KI-Präzisionsberatung bleiben lebenslang abrufbar – auch nach 72 Stunden.',
      consultEmptyTitle: 'Noch keine gespeicherten KI-Beratungen', consultEmptyDesc: 'Sobald Sie eine KI-Präzisionsberatung starten und sich per E-Mail anmelden, bleibt sie hier lebenslang erhalten.',
      consultGo: 'Zur KI-Präzisionsberatung →', openConsult: 'Gespräch erneut öffnen',
      topics: { love: 'Liebe & Beziehung', money: 'Geld & Finanzen', career: 'Arbeit & Beruf', general: 'Allgemeine Beratung' },
      metaQ: '{n} Nachrichten', metaTts: 'Audio vorhanden', metaExpired: 'Fragenzeitraum beendet · weiter lesbar', metaRemain: 'Noch {n} Fragen frei',
      loadFail: 'Die Liste konnte nicht geladen werden. Bitte gleich noch einmal versuchen.', loading: 'Wird geladen…', count: '{n} Einträge'
    },
    fr: {
      h1: '📚 Mon coffre', lead: 'Retrouvez à vie vos lectures détaillées Saju・Tarot débloquées avec 3 passes et vos Consultations IA de précision — sans frais supplémentaires.',
      tabFortune: 'Saju · Tarot', tabConsult: 'Mes consultations IA',
      loginTitle: 'Connectez-vous par e-mail pour ouvrir Mon coffre', loginDesc: 'Votre coffre est conservé pour toujours sur votre compte e-mail. Connectez-vous puis revenez sur cette page.',
      loginBtn: 'Se connecter par e-mail →',
      fortuneLead: 'Les lectures détaillées ouvertes avec 3 passes sont conservées sur votre compte. [Revoir] les rouvre sans nouveau débit.',
      fortuneEmptyTitle: 'Aucune lecture Saju・Tarot conservée pour l’instant', fortuneEmptyDesc: 'Dès que vous ouvrez une lecture détaillée avec 3 passes sur la page Divination, elle est enregistrée ici pour toujours.',
      fortuneGo: 'Aller à la Divination →', view: 'Revoir', del: 'Supprimer', delConfirm: 'Supprimer cet élément de votre coffre ? Cette action est définitive.',
      kindEast: 'Saju · Quatre Piliers', kindWest: 'Astrologie occidentale', savedOn: 'Enregistré',
      consultLead: 'Retrouvez à vie le dialogue, les graphiques et l’audio en cache de vos Consultations IA payées — la lecture reste disponible après 72 heures.',
      consultEmptyTitle: 'Aucune consultation IA conservée', consultEmptyDesc: 'Dès que vous démarrez une Consultation IA de précision et vous connectez par e-mail, elle est conservée ici à vie.',
      consultGo: 'Aller à la Consultation IA →', openConsult: 'Rouvrir le dialogue',
      topics: { love: 'Amour & relations', money: 'Argent & finances', career: 'Travail & carrière', general: 'Consultation générale' },
      metaQ: '{n} messages', metaTts: 'Audio disponible', metaExpired: 'Période de questions terminée · lisible', metaRemain: '{n} questions restantes',
      loadFail: 'Impossible de charger la liste. Réessayez dans un instant.', loading: 'Chargement…', count: '{n} éléments'
    },
    es: {
      h1: '📚 Mi baúl', lead: 'Vuelva a ver de por vida sus lecturas detalladas Saju・Tarot desbloqueadas con 3 pases y sus Consultas IA de precisión — sin coste adicional.',
      tabFortune: 'Saju · Tarot', tabConsult: 'Mis consultas IA',
      loginTitle: 'Inicie sesión con su correo para abrir Mi baúl', loginDesc: 'Su baúl se guarda de forma permanente en su cuenta de correo. Inicie sesión y vuelva a esta página.',
      loginBtn: 'Iniciar sesión con correo →',
      fortuneLead: 'Las lecturas detalladas abiertas con 3 pases se guardan en su cuenta. Pulse [Ver de nuevo] para reabrirla sin cargo extra.',
      fortuneEmptyTitle: 'Aún no hay lecturas Saju・Tarot guardadas', fortuneEmptyDesc: 'Cuando abra una lectura detallada con 3 pases en la página de Fortuna, se guarda aquí automáticamente para siempre.',
      fortuneGo: 'Ir a Fortuna →', view: 'Ver de nuevo', del: 'Eliminar', delConfirm: '¿Eliminar este elemento de su baúl? No se puede deshacer.',
      kindEast: 'Saju · Cuatro Pilares', kindWest: 'Astrología occidental', savedOn: 'Guardado',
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

  var state = { tab: 'fortune', items: [], consult: [], email: '', loaded: false, lastToken: '' };

  function app() { return doc.getElementById('vaultApp'); }

  function shellHtml() {
    return '' +
      '<div class="vlt-head">' +
        '<h1 class="vlt-h1">' + esc(D.h1) + '</h1>' +
        '<p class="vlt-lead">' + esc(D.lead) + '</p>' +
        '<span class="vlt-email" id="vltEmail" hidden></span>' +
      '</div>' +
      '<div class="vlt-tabs" role="tablist" aria-label="' + esc(D.h1) + '">' +
        '<button type="button" class="vlt-tab" role="tab" data-vt="fortune" aria-selected="true">' + esc(D.tabFortune) + '<span class="vlt-tab__n" data-vn="fortune" hidden></span></button>' +
        '<button type="button" class="vlt-tab" role="tab" data-vt="consult" aria-selected="false">' + esc(D.tabConsult) + '<span class="vlt-tab__n" data-vn="consult" hidden></span></button>' +
      '</div>' +
      '<section class="vlt-panel" data-vp="fortune" role="tabpanel">' +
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

  function paintTab() {
    var i, tabs = app().querySelectorAll('.vlt-tab'), panels = app().querySelectorAll('.vlt-panel');
    for (i = 0; i < tabs.length; i++) tabs[i].setAttribute('aria-selected', tabs[i].getAttribute('data-vt') === state.tab ? 'true' : 'false');
    for (i = 0; i < panels.length; i++) panels[i].hidden = panels[i].getAttribute('data-vp') !== state.tab;
    try { history.replaceState(null, '', '#' + state.tab); } catch (e) {}
  }

  function paintFortune() {
    var box = app().querySelector('#vltFortuneBody'); if (!box) return;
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

  function showLogin(msg) {
    var fb = app().querySelector('#vltFortuneBody'); if (fb) fb.innerHTML = loginHtml();
    var cb = app().querySelector('#vltConsultBody'); if (cb) cb.innerHTML = loginHtml();
    var em = app().querySelector('#vltEmail'); if (em) em.hidden = true;
    var n1 = app().querySelector('[data-vn="fortune"]'); if (n1) n1.hidden = true;
    var n2 = app().querySelector('[data-vn="consult"]'); if (n2) n2.hidden = true;
  }

  function loadAll() {
    var tok = token();
    state.lastToken = tok;
    if (!tok) { showLogin(); return Promise.resolve(); }
    var fb = app().querySelector('#vltFortuneBody'), cb = app().querySelector('#vltConsultBody');
    if (fb && !state.loaded) fb.innerHTML = '<p class="vlt-panel__lead">' + esc(D.loading) + '</p>';
    if (cb && !state.loaded) cb.innerHTML = '<p class="vlt-panel__lead">' + esc(D.loading) + '</p>';
    var p1 = getJson(API + '/vault/fortune?token=' + encodeURIComponent(tok), tok);
    var p2 = getJson(API + '/consult/my-sessions?token=' + encodeURIComponent(tok), tok);
    return Promise.all([p1, p2]).then(function (res) {
      var r1 = res[0], r2 = res[1];
      if ((r1.j && r1.j.ok) || (r2.j && r2.j.ok)) {
        state.loaded = true;
        state.items = (r1.j && r1.j.ok && r1.j.items) ? r1.j.items : [];
        state.consult = (r2.j && r2.j.ok && r2.j.sessions) ? r2.j.sessions : [];
        var em = app().querySelector('#vltEmail');
        if (em) { em.hidden = false; em.textContent = '✉ ' + ((r1.j && r1.j.email) || (r2.j && r2.j.email) || ''); }
        paintFortune(); paintConsult();
      } else if ((r1.status === 401) || (r2.status === 401)) {
        showLogin();
      } else {
        if (fb) fb.innerHTML = '<div class="vlt-empty"><b>' + esc(D.loadFail) + '</b></div>';
        if (cb) cb.innerHTML = '<div class="vlt-empty"><b>' + esc(D.loadFail) + '</b></div>';
      }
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
    paintTab();
    root.addEventListener('click', function (ev) {
      var t = ev.target; if (!t || !t.closest) return;
      var tb = t.closest('.vlt-tab');
      if (tb) { state.tab = tb.getAttribute('data-vt') || 'fortune'; paintTab(); return; }
    });
    loadAll();
    /* 로그인 후 돌아왔을 때(다른 탭에서 로그인 → storage 이벤트) 자동 갱신 */
    try { window.addEventListener('storage', function (ev) { if (ev && ev.key === K_TOKEN) loadAll(); }); } catch (e) {}
    setInterval(function () { if (token() !== state.lastToken) loadAll(); }, 2500);
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot);
  else boot();

  g.KorenartVault = { reload: loadAll, state: state, lang: LANG };
})(window);
