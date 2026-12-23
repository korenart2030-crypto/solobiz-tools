/*!
 * korenart.kr — 책별 솔직한 리뷰 위젯 (4개국어: ko / en / ja / zh)
 * ---------------------------------------------------------------------------
 * · 상품 상세 페이지(/store/p/{ko,en,ja,zh}/{slug}.html) 하단에 자동으로 붙습니다.
 *   (스크립트 한 줄만 넣으면 reviews.css 도 자동 주입)
 *     <script src="https://korenart.kr/store/assets/js/reviews.js?v=20261223u1" defer></script>
 * · API 기본 주소: window.KORENART_REVIEWS_API_BASE || <meta name="korenart-reviews-api">
 *                  || https://korenart-reviews-api.korenart2030.workers.dev/api   (Cloudflare Worker 실서버)
 * · 서버가 아직 배포되지 않았거나 오프라인이어도 UI 는 깨짐/에러 없이 렌더링됩니다.
 * · 리뷰 본문은 서버에서 HTML 이스케이프되어 오며, 위젯은 textContent/안전 innerHTML 로만 표시합니다.
 */
(function () {
  'use strict';
  if (window.__korenartReviewsLoaded) return;
  window.__korenartReviewsLoaded = true;

  /* 2026-12-23 — 리뷰 언어 필터(7개국): 현재 PDP 언어로 쓰인 리뷰만 표시 */
  function normReviewLang(v) {
    var l = String(v || '').toLowerCase().replace(/_/g, '-');
    if (!l) return '';
    if (l === 'ko' || l === 'kr' || l.indexOf('ko-') === 0) return 'ko';
    if (l === 'en' || l.indexOf('en-') === 0) return 'en';
    if (l === 'ja' || l === 'jp' || l.indexOf('ja-') === 0) return 'ja';
    if (l === 'zh' || l === 'tw' || l === 'cn' || l.indexOf('zh-') === 0) return 'zh';
    if (l === 'de' || l.indexOf('de-') === 0) return 'de';
    if (l === 'fr' || l.indexOf('fr-') === 0) return 'fr';
    if (l === 'es' || l.indexOf('es-') === 0) return 'es';
    return '';
  }

  var SCRIPT_SRC = '';
  try { SCRIPT_SRC = document.currentScript && document.currentScript.src ? document.currentScript.src : ''; } catch (e) {}

  var I18N = {
    ko: {
      kicker: 'READER REVIEWS · 독자 솔직 후기',
      title: '리뷰 (출판과 개발에 반영하겠습니다)',
      sub: '칭찬이든 건의사항이든 솔직한 리뷰를 남겨 주세요. 남겨 주신 의견은 책 내용과 운영에 바로 반영하겠습니다!',
      jump: '★ 평점 · 리뷰 보기 ↓',
      avgUnit: '/ 5',
      countUnit: '개 리뷰',
      noReviews: '아직 리뷰가 없어요. 첫 번째 솔직한 리뷰를 남겨주세요!',
      ratingLabel: '별점 (1~5점)',
      starNames: ['별로예요', '아쉬워요', '괜찮아요', '좋아요', '최고예요'],
      starAria: '{n}점',
      nicknameLabel: '닉네임 (선택 · 비우면 익명)',
      nicknamePlaceholder: '미입력 시 익명 독자',
      commentLabel: '솔직한 리뷰',
      commentPlaceholder: '좋았던 점, 보완할 점을 자유롭게 적어주세요 (최소 2자)',
      submit: '리뷰 등록',
      submitting: '등록 중…',
      thanks: '소중한 솔직한 리뷰 감사합니다! 책 내용 개선에 바로 반영하겠습니다.',
      listTitle: '최신 리뷰',
      memberBadge: '회원',
      more: '리뷰 더 보기',
      loading: '불러오는 중…',
      offlineNote: '잠시 후 후기가 표시됩니다.',
      errRating: '별점을 1~5점 중에서 선택해 주세요.',
      errCommentShort: '리뷰 내용을 2자 이상 적어주세요.',
      errCommentLong: '리뷰는 1,500자 이하로 적어주세요.',
      errSpamUrl: '링크(URL)나 연락처가 포함된 리뷰는 등록할 수 없어요.',
      errProfanity: '욕설·비방 표현이 포함된 리뷰는 등록할 수 없어요.',
      errSpam: '같은 글자 반복 등 스팸으로 보이는 리뷰는 등록할 수 없어요.',
      errRate: '잠시 후 다시 작성해 주세요. 짧은 시간에 연속 등록할 수 없어요.',
      errNetwork: '지금은 리뷰 서버에 연결할 수 없어요. 잠시 후 다시 시도해 주세요.',
      errGeneric: '리뷰를 등록하지 못했어요. 잠시 후 다시 시도해 주세요.',
      pointsSuffix: '점',
      dateLocale: 'ko-KR'
    },
    en: {
      kicker: 'READER REVIEWS · HONEST FEEDBACK',
      title: 'Reviews (Used to improve our books & games)',
      sub: 'Praise or suggestions—leave an honest review. Your feedback goes straight into improving our books and store!',
      jump: '★ Rating · Read reviews ↓',
      avgUnit: '/ 5',
      countUnit: 'reviews',
      noReviews: 'No reviews yet. Be the first to share an honest review!',
      ratingLabel: 'Rating (1–5 stars)',
      starNames: ['Poor', 'Below average', 'Okay', 'Good', 'Excellent'],
      starAria: '{n} star(s)',
      nicknameLabel: 'Nickname (optional · blank = Anonymous)',
      nicknamePlaceholder: 'Leave blank to post as Anonymous Reader',
      commentLabel: 'Your honest review',
      commentPlaceholder: 'What did you like? What could be improved? (minimum 2 characters)',
      submit: 'Post review',
      submitting: 'Posting…',
      thanks: 'Thank you for your honest review! We will use it to improve the book right away.',
      listTitle: 'Latest reviews',
      memberBadge: 'Member',
      more: 'Show more reviews',
      loading: 'Loading…',
      offlineNote: 'Reviews will appear in a moment.',
      errRating: 'Please choose a rating from 1 to 5 stars.',
      errCommentShort: 'Please write at least 2 characters.',
      errCommentLong: 'Please keep your review to 1,500 characters or fewer.',
      errSpamUrl: 'Reviews with links (URLs) or contact details cannot be posted.',
      errProfanity: 'Reviews with profanity or abusive language cannot be posted.',
      errSpam: 'This looks like spam (repeated characters). Please write a real review.',
      errRate: 'Please wait a moment before posting again. You cannot post several reviews in a row.',
      errNetwork: 'The review server is not reachable right now. Please try again in a moment.',
      errGeneric: 'Your review could not be posted. Please try again shortly.',
      pointsSuffix: '',
      dateLocale: 'en-US'
    },
    ja: {
      kicker: 'READER REVIEWS · 読者の率直な感想',
      title: 'レビュー（出版・開発の改善に反映します）',
      sub: 'ご感想でもご要望でも、ぜひ率直なレビューをお寄せください。いただいたご意見は本の内容や運営にすぐ反映します！',
      jump: '★ 評価・レビューを見る ↓',
      avgUnit: '/ 5',
      countUnit: '件のレビュー',
      noReviews: 'まだレビューがありません。最初の率直なレビューをお聞かせください！',
      ratingLabel: '評価（星1〜5）',
      starNames: ['イマイチ', 'もう一歩', 'ふつう', '良い', '最高'],
      starAria: '星{n}',
      nicknameLabel: 'ニックネーム（任意・空欄なら匿名）',
      nicknamePlaceholder: '未入力の場合は匿名の読者',
      commentLabel: '率直なレビュー',
      commentPlaceholder: '良かった点、改善してほしい点をご自由にお書きください（2文字以上）',
      submit: 'レビューを投稿',
      submitting: '投稿中…',
      thanks: '率直なレビューをありがとうございます！書籍の内容改善にすぐ反映します。',
      listTitle: '最新レビュー',
      memberBadge: '会員',
      more: 'もっと見る',
      loading: '読み込み中…',
      offlineNote: 'まもなくレビューが表示されます。',
      errRating: '星1〜5から評価を選んでください。',
      errCommentShort: 'レビューは2文字以上でご記入ください。',
      errCommentLong: 'レビューは1,500文字以内でご記入ください。',
      errSpamUrl: 'リンク（URL）や連絡先を含むレビューは投稿できません。',
      errProfanity: '暴言や誹謗中傷を含むレビューは投稿できません。',
      errSpam: '同じ文字の繰り返しなど、スパムとみられるレビューは投稿できません。',
      errRate: 'しばらくしてから再度投稿してください。短時間に連続投稿はできません。',
      errNetwork: '今はレビューサーバーに接続できません。しばらくしてから再度お試しください。',
      errGeneric: 'レビューを投稿できませんでした。しばらくしてから再度お試しください。',
      pointsSuffix: '点',
      dateLocale: 'ja-JP'
    },
    zh: {
      kicker: 'READER REVIEWS · 讀者真實評價',
      title: '評論（將反映於出版與開發改進）',
      sub: '無論是稱讚還是建議，都歡迎留下真實評價。您的意見會直接反映在書籍內容與網站改進上！',
      jump: '★ 評分・查看評價 ↓',
      avgUnit: '/ 5',
      countUnit: '則評價',
      noReviews: '還沒有評價。歡迎留下第一則真實評價！',
      ratingLabel: '評分（1～5 星）',
      starNames: ['很差', '待加強', '還不錯', '很好', '超棒'],
      starAria: '{n} 星',
      nicknameLabel: '暱稱（選填・留空為匿名）',
      nicknamePlaceholder: '未填寫時顯示為匿名讀者',
      commentLabel: '真實評價',
      commentPlaceholder: '哪裡好、哪裡可以再補強，請自由填寫（至少 2 字）',
      submit: '發佈評價',
      submitting: '發佈中…',
      thanks: '感謝您留下真實的評價！我們會立刻反映到書籍內容的改善。',
      listTitle: '最新評價',
      memberBadge: '會員',
      more: '查看更多評價',
      loading: '載入中…',
      offlineNote: '評價即將顯示。',
      errRating: '請選擇 1 至 5 星評分。',
      errCommentShort: '評價請至少填寫 2 個字。',
      errCommentLong: '評價請控制在 1,500 個字以內。',
      errSpamUrl: '包含連結（URL）或聯絡方式的評價無法刊登。',
      errProfanity: '包含辱罵或不雅字眼的評價無法刊登。',
      errSpam: '重複字元等疑似垃圾內容的評價無法刊登。',
      errRate: '請稍後再發佈，短時間內無法連續發佈多則評價。',
      errNetwork: '目前無法連接評價伺服器，請稍後再試。',
      errGeneric: '評價發佈失敗，請稍後再試。',
      pointsSuffix: '分',
      dateLocale: 'zh-TW'
    },
    de: {
      kicker: 'READER REVIEWS · EHRLICHE BEWERTUNGEN',
      title: 'Bewertungen (Fließt in Bücher & Spiele ein)',
      sub: 'Lob oder Verbesserungsvorschlag – schreiben Sie eine ehrliche Bewertung. Ihr Feedback fließt direkt in unsere Bücher und Spiele ein!',
      jump: '★ Bewertung · Rezensionen lesen ↓',
      avgUnit: '/ 5',
      countUnit: 'Bewertungen',
      noReviews: 'Noch keine Bewertungen. Schreiben Sie die erste ehrliche Bewertung!',
      ratingLabel: 'Sterne (1–5)',
      starNames: ['Mangelhaft', 'Geht besser', 'Okay', 'Gut', 'Ausgezeichnet'],
      starAria: '{n} Sterne',
      nicknameLabel: 'Spitzname (optional · leer = Anonym)',
      nicknamePlaceholder: 'Leer lassen für anonym',
      commentLabel: 'Ihre ehrliche Bewertung',
      commentPlaceholder: 'Was hat gefallen? Was kann besser werden? (mind. 2 Zeichen)',
      submit: 'Bewertung senden',
      submitting: 'Wird gesendet…',
      thanks: 'Danke für Ihre ehrliche Bewertung! Wir setzen sie sofort zur Verbesserung ein.',
      listTitle: 'Neueste Bewertungen',
      memberBadge: 'Mitglied',
      more: 'Mehr Bewertungen',
      loading: 'Wird geladen…',
      offlineNote: 'Bewertungen werden gleich angezeigt.',
      errRating: 'Bitte 1 bis 5 Sterne wählen.',
      errCommentShort: 'Bitte mindestens 2 Zeichen schreiben.',
      errCommentLong: 'Bitte höchstens 1.500 Zeichen schreiben.',
      errSpamUrl: 'Bewertungen mit Links oder Kontaktdaten können nicht gesendet werden.',
      errProfanity: 'Bewertungen mit Beleidigungen können nicht gesendet werden.',
      errSpam: 'Das sieht nach Spam aus. Bitte schreiben Sie eine echte Bewertung.',
      errRate: 'Bitte warten Sie einen Moment, bevor Sie erneut senden.',
      errNetwork: 'Der Bewertungsserver ist gerade nicht erreichbar. Bitte später erneut versuchen.',
      errGeneric: 'Bewertung konnte nicht gesendet werden. Bitte gleich noch einmal versuchen.',
      pointsSuffix: '',
      dateLocale: 'de-DE'
    },
    fr: {
      kicker: 'READER REVIEWS · AVIS HONNÊTES',
      title: 'Avis (Pris en compte pour nos livres et jeux)',
      sub: 'Un compliment ou une suggestion ? Laissez un avis honnête. Vos retours servent directement à améliorer nos livres et nos jeux !',
      jump: '★ Note · Voir les avis ↓',
      avgUnit: '/ 5',
      countUnit: 'avis',
      noReviews: 'Pas encore d’avis. Soyez le premier à donner votre avis honnête !',
      ratingLabel: 'Note (1 à 5 étoiles)',
      starNames: ['Insuffisant', 'Peut mieux faire', 'Correct', 'Bien', 'Excellent'],
      starAria: '{n} étoile(s)',
      nicknameLabel: 'Pseudo (facultatif · vide = Anonyme)',
      nicknamePlaceholder: 'Vide = lecteur anonyme',
      commentLabel: 'Votre avis honnête',
      commentPlaceholder: 'Ce qui vous a plu, ce qui peut être amélioré (2 caractères min.)',
      submit: 'Publier l’avis',
      submitting: 'Envoi…',
      thanks: 'Merci pour votre avis honnête ! Nous l’utilisons tout de suite pour améliorer.',
      listTitle: 'Derniers avis',
      memberBadge: 'Membre',
      more: 'Voir plus d’avis',
      loading: 'Chargement…',
      offlineNote: 'Les avis s’afficheront dans un instant.',
      errRating: 'Choisissez de 1 à 5 étoiles.',
      errCommentShort: 'Écrivez au moins 2 caractères.',
      errCommentLong: 'Limitez votre avis à 1 500 caractères.',
      errSpamUrl: 'Les avis avec liens ou coordonnées ne peuvent pas être publiés.',
      errProfanity: 'Les avis injurieux ne peuvent pas être publiés.',
      errSpam: 'Cela ressemble à du spam. Écrivez un vrai avis.',
      errRate: 'Patientez un instant avant de publier à nouveau.',
      errNetwork: 'Serveur d’avis injoignable pour le moment. Réessayez plus tard.',
      errGeneric: 'L’avis n’a pas pu être publié. Réessayez dans un instant.',
      pointsSuffix: '',
      dateLocale: 'fr-FR'
    },
    es: {
      kicker: 'READER REVIEWS · OPINIONES HONESTAS',
      title: 'Reseñas (Lo aplicamos en libros y juegos)',
      sub: '¿Un elogio o una sugerencia? Deje una reseña honesta. Su opinión se aplica directamente en nuestros libros y juegos.',
      jump: '★ Valoración · Ver reseñas ↓',
      avgUnit: '/ 5',
      countUnit: 'reseñas',
      noReviews: 'Aún no hay reseñas. ¡Sea el primero en dejar una reseña honesta!',
      ratingLabel: 'Valoración (1–5 estrellas)',
      starNames: ['Malo', 'Mejorable', 'Aceptable', 'Bueno', 'Excelente'],
      starAria: '{n} estrella(s)',
      nicknameLabel: 'Apodo (opcional · vacío = Anónimo)',
      nicknamePlaceholder: 'Vacío = lector anónimo',
      commentLabel: 'Su reseña honesta',
      commentPlaceholder: '¿Qué le gustó? ¿Qué se puede mejorar? (mín. 2 caracteres)',
      submit: 'Publicar reseña',
      submitting: 'Enviando…',
      thanks: '¡Gracias por su reseña honesta! La aplicamos de inmediato para mejorar.',
      listTitle: 'Últimas reseñas',
      memberBadge: 'Miembro',
      more: 'Ver más reseñas',
      loading: 'Cargando…',
      offlineNote: 'Las reseñas aparecerán en un momento.',
      errRating: 'Elija de 1 a 5 estrellas.',
      errCommentShort: 'Escriba al menos 2 caracteres.',
      errCommentLong: 'Limite la reseña a 1.500 caracteres.',
      errSpamUrl: 'No se pueden publicar reseñas con enlaces o datos de contacto.',
      errProfanity: 'No se pueden publicar reseñas con insultos.',
      errSpam: 'Esto parece spam. Escriba una reseña real.',
      errRate: 'Espere un momento antes de publicar otra vez.',
      errNetwork: 'El servidor de reseñas no responde ahora. Inténtelo en un momento.',
      errGeneric: 'No se pudo publicar la reseña. Inténtelo en un momento.',
      pointsSuffix: '',
      dateLocale: 'es-ES'
    }
  };
  /* 2026-12-24 — 운영팀(공식) 답글 · 작성자 본인 이어 답글 UI 문구 (7개국 · 브랜드명 없음) */
  var REPLY_I18N = {
    ko: { btnAdmin: '운영팀 답변 달기', btnAuthor: '이어서 답글 달기', authorTag: '작성자', official: '운영팀 (공식)', ph: '답글 내용을 입력하세요', send: '답글 등록', sending: '등록 중…', cancel: '취소', thanks: '답글이 등록되었습니다.', err: '답글을 등록하지 못했습니다. 잠시 후 다시 시도해 주세요.', errAuth: '권한이 없습니다. 로그인 상태를 확인해 주세요.', short: '2자 이상 입력해 주세요.' },
    en: { btnAdmin: 'Reply as Support Team', btnAuthor: 'Add a follow-up reply', authorTag: 'Author', official: 'Support Team (Official)', ph: 'Write your reply', send: 'Post reply', sending: 'Posting…', cancel: 'Cancel', thanks: 'Your reply has been posted.', err: 'Could not post the reply. Please try again shortly.', errAuth: 'Not permitted. Please check that you are signed in.', short: 'Please write at least 2 characters.' },
    ja: { btnAdmin: '運営チームとして返信', btnAuthor: '続けて返信する', authorTag: '投稿者', official: '運営チーム（公式）', ph: '返信内容を入力してください', send: '返信を投稿', sending: '投稿中…', cancel: 'キャンセル', thanks: '返信を投稿しました。', err: '返信を投稿できませんでした。しばらくしてから再度お試しください。', errAuth: '権限がありません。ログイン状態をご確認ください。', short: '2文字以上で入力してください。' },
    zh: { btnAdmin: '以營運團隊身分回覆', btnAuthor: '追加後續回覆', authorTag: '原作者', official: '營運團隊（官方）', ph: '請輸入回覆內容', send: '送出回覆', sending: '送出中…', cancel: '取消', thanks: '回覆已送出。', err: '回覆送出失敗，請稍後再試。', errAuth: '沒有權限，請確認登入狀態。', short: '請至少輸入 2 個字。' },
    de: { btnAdmin: 'Als Support-Team antworten', btnAuthor: 'Nachtrag schreiben', authorTag: 'Verfasser', official: 'Support-Team (Offiziell)', ph: 'Antwort eingeben', send: 'Antwort senden', sending: 'Wird gesendet…', cancel: 'Abbrechen', thanks: 'Antwort wurde gesendet.', err: 'Antwort konnte nicht gesendet werden. Bitte gleich noch einmal versuchen.', errAuth: 'Keine Berechtigung. Bitte Anmeldestatus prüfen.', short: 'Bitte mindestens 2 Zeichen eingeben.' },
    fr: { btnAdmin: 'Répondre au nom de l’équipe', btnAuthor: 'Ajouter une réponse', authorTag: 'Auteur', official: 'Équipe officielle', ph: 'Écrivez votre réponse', send: 'Publier la réponse', sending: 'Envoi…', cancel: 'Annuler', thanks: 'Votre réponse a été publiée.', err: 'La réponse n’a pas pu être publiée. Réessayez dans un instant.', errAuth: 'Action non autorisée. Vérifiez votre connexion.', short: 'Veuillez écrire au moins 2 caractères.' },
    es: { btnAdmin: 'Responder como equipo', btnAuthor: 'Añadir una respuesta', authorTag: 'Autor', official: 'Equipo oficial', ph: 'Escriba su respuesta', send: 'Publicar respuesta', sending: 'Enviando…', cancel: 'Cancelar', thanks: 'Su respuesta se ha publicado.', err: 'No se pudo publicar la respuesta. Inténtelo en un momento.', errAuth: 'Sin permiso. Compruebe su sesión.', short: 'Escriba al menos 2 caracteres.' }
  };

  function memberToken() { try { return localStorage.getItem('korenart_member_token_v1') || ''; } catch (e) { return ''; } }
  function adminToken() { try { return localStorage.getItem('korenart_admin_token_v1') || ''; } catch (e) { return ''; } }

  function detectContext() {
    var path = '';
    try { path = location.pathname || ''; } catch (e) {}
    var m = /\/p\/(ko|en|ja|zh|de|fr|es)\/([^\/?#]+)\.html(?:[?#]|$)/i.exec(path);
    var lang = m ? m[1].toLowerCase() : '';
    var slug = m ? decodeURIComponent(m[2]) : '';
    var mount = document.getElementById('korenart-reviews');
    if (mount) {
      if (mount.getAttribute('data-slug')) slug = mount.getAttribute('data-slug');
      if (mount.getAttribute('data-lang')) lang = mount.getAttribute('data-lang');
    }
    if (!slug) {
      var ms = document.querySelector('meta[name="korenart-review-slug"]');
      if (ms && ms.getAttribute('content')) slug = ms.getAttribute('content').trim();
    }
    if (!lang) {
      var ml = document.querySelector('meta[name="korenart-review-lang"]');
      if (ml && ml.getAttribute('content')) lang = ml.getAttribute('content').trim();
    }
    if (!lang) {
      var hl = '';
      try { hl = (document.documentElement.getAttribute('lang') || '').toLowerCase(); } catch (e) {}
      if (hl.indexOf('ko') === 0) lang = 'ko';
      else if (hl.indexOf('en') === 0) lang = 'en';
      else if (hl.indexOf('ja') === 0 || hl.indexOf('jp') === 0) lang = 'ja';
      else if (hl.indexOf('zh') === 0) lang = 'zh';
      else if (hl.indexOf('de') === 0) lang = 'de';
      else if (hl.indexOf('fr') === 0) lang = 'fr';
      else if (hl.indexOf('es') === 0) lang = 'es';
      else lang = 'ko';
    }
    lang = lang.toLowerCase();
    if (lang === 'kr') lang = 'ko';
    if (lang === 'jp') lang = 'ja';
    if (lang === 'cn' || lang === 'tw') lang = 'zh';
    if (['ko', 'en', 'ja', 'zh', 'de', 'fr', 'es'].indexOf(lang) < 0) lang = 'ko';
    return { lang: lang, slug: slug || '' };
  }

  function apiBase() {
    var b = window.KORENART_REVIEWS_API_BASE || '';
    if (!b) {
      var meta = document.querySelector('meta[name="korenart-reviews-api"]');
      if (meta && meta.getAttribute('content')) b = meta.getAttribute('content');
    }
    if (!b) b = 'https://korenart-reviews-api.korenart2030.workers.dev/api';   /* 2026-12-20 — Cloudflare Worker 실서버 */
    return String(b).replace(/\/+$/, '');
  }

  function ensureStyle() {
    if (document.querySelector('link[data-krv-css]')) return;
    var href = window.KORENART_REVIEWS_CSS || '';
    if (!href && SCRIPT_SRC) {
      try { href = new URL('../css/reviews.css', SCRIPT_SRC).href + '?v=20261224rv1'; } catch (e) {}
    }
    if (!href) return;
    var link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    link.setAttribute('data-krv-css', '1');
    (document.head || document.documentElement).appendChild(link);
  }

  function esc(s) {
    return String(s === undefined || s === null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* 서버가 HTML 이스케이프해 보낸 텍스트를 안전하게 innerHTML 용으로 변환.
     혹시라도 '<' 가 남아 있으면 한 번 더 이스케이프해 XSS 를 막는다. */
  function serverEscapedHtml(s) {
    var v = String(s === undefined || s === null ? '' : s);
    if (v.indexOf('<') >= 0) v = esc(v);
    return v;
  }

  function formatDate(iso, locale) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    try {
      if (window.Intl && Intl.DateTimeFormat) {
        return new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'short', day: 'numeric' }).format(d);
      }
    } catch (e) {}
    return d.getUTCFullYear() + '.' + (d.getUTCMonth() + 1) + '.' + d.getUTCDate() + '.';
  }

  function starsText(n) {
    var k = Math.max(0, Math.min(5, Math.round(Number(n) || 0)));
    var out = '';
    for (var i = 0; i < 5; i++) out += i < k ? '★' : '☆';
    return out;
  }

  function start(ctx) {
    var T = I18N[ctx.lang] || I18N.ko;
    var state = { rating: 0, list: [], summary: { average_rating: 0, review_count: 0, distribution: { '1': 0, '2': 0, '3': 0, '4': 0, '5': 0 } }, offset: 0, limit: 10, hasMore: false, loading: false, submitting: false, online: false };
    var R = REPLY_I18N[ctx.lang] || REPLY_I18N.ko;
    state.adminOn = false; state.adminTok = '';

    function mountEl() {
      var existing = document.getElementById('korenart-reviews');
      if (existing) { existing.classList.add('krv'); return existing; }
      var sec = document.createElement('section');
      sec.id = 'korenart-reviews';
      sec.className = 'krv';
      sec.setAttribute('data-krv-lang', ctx.lang);
      sec.setAttribute('data-krv-slug', ctx.slug);
      var host = document.querySelector('article.pdone');
      if (host && host.parentNode) {
        host.parentNode.insertBefore(sec, host.nextSibling);
        if (host.parentNode.className && String(host.parentNode.className).indexOf('wrap') >= 0) sec.classList.add('krv--flush');
      } else {
        var main = document.querySelector('main') || document.body;
        var wrap = main.querySelector ? main.querySelector('.wrap') : null;
        if (wrap) { wrap.appendChild(sec); sec.classList.add('krv--flush'); }
        else main.appendChild(sec);
      }
      return sec;
    }

    var root = mountEl();
    mountJump(ctx, T);
    root.setAttribute('aria-labelledby', 'krv-title');
    root.innerHTML =
      '<div class="krv__inner">' +
        '<header class="krv__head">' +
          '<div class="krv__headtext">' +
            '<p class="krv__kicker">' + esc(T.kicker) + '</p>' +
            '<h2 class="krv__title" id="krv-title">' + esc(T.title) + '</h2>' +
            '<p class="krv__sub">' + esc(T.sub) + '</p>' +
          '</div>' +
          '<div class="krv__score" aria-live="polite">' +
            '<div class="krv__avg-stars" data-krv-avgstars aria-hidden="true">☆☆☆☆☆</div>' +
            '<div class="krv__avg"><strong data-krv-avg>0.0</strong><span>' + esc(T.avgUnit) + '</span></div>' +
            '<div class="krv__count" data-krv-count>0 ' + esc(T.countUnit) + '</div>' +
          '</div>' +
        '</header>' +
        '<div class="krv__bars" data-krv-bars aria-hidden="true"></div>' +
        '<form class="krv__form" data-krv-form novalidate>' +
          '<div class="krv__field">' +
            '<span class="krv__label" id="krv-rating-label">' + esc(T.ratingLabel) + '</span>' +
            '<div class="krv__row">' +
              '<div class="krv__picker" role="radiogroup" aria-labelledby="krv-rating-label" data-krv-picker>' +
                [1, 2, 3, 4, 5].map(function (n) {
                  return '<button type="button" class="krv__star" role="radio" aria-checked="false" data-krv-star="' + n + '" aria-label="' + esc(T.starAria.replace('{n}', n)) + '">★</button>';
                }).join('') +
              '</div>' +
              '<span class="krv__rating-name" data-krv-rating-name></span>' +
            '</div>' +
          '</div>' +
          '<div class="krv__field">' +
            '<label class="krv__label" for="krv-comment">' + esc(T.commentLabel) + '</label>' +
            '<textarea class="krv__textarea" id="krv-comment" data-krv-comment rows="3" maxlength="1500" placeholder="' + esc(T.commentPlaceholder) + '"></textarea>' +
          '</div>' +
          '<div class="krv__field krv__field--nick">' +
            '<label class="krv__label" for="krv-nick">' + esc(T.nicknameLabel) + '</label>' +
            '<input class="krv__input" id="krv-nick" data-krv-nick type="text" maxlength="24" autocomplete="nickname" placeholder="' + esc(T.nicknamePlaceholder) + '">' +
          '</div>' +
          '<div class="krv__formfoot">' +
            '<span class="krv__chars" data-krv-chars>0 / 1500</span>' +
            '<button type="submit" class="krv__submit" data-krv-submit>' + esc(T.submit) + '</button>' +
          '</div>' +
          '<p class="krv__msg" data-krv-msg role="status" aria-live="polite"></p>' +
        '</form>' +
        '<div class="krv__listhead">' +
          '<h3 class="krv__listtitle">' + esc(T.listTitle) + '</h3>' +
          '<span class="krv__listcount" data-krv-listcount></span>' +
        '</div>' +
        '<p class="krv__notice" data-krv-notice hidden></p>' +
        '<ul class="krv__list" data-krv-list></ul>' +
        '<p class="krv__empty" data-krv-empty>' + esc(T.noReviews) + '</p>' +
        '<div class="krv__morewrap"><button type="button" class="krv__more" data-krv-more hidden>' + esc(T.more) + '</button></div>' +
      '</div>';

    var els = {
      avg: root.querySelector('[data-krv-avg]'),
      avgStars: root.querySelector('[data-krv-avgstars]'),
      count: root.querySelector('[data-krv-count]'),
      bars: root.querySelector('[data-krv-bars]'),
      form: root.querySelector('[data-krv-form]'),
      picker: root.querySelector('[data-krv-picker]'),
      stars: Array.prototype.slice.call(root.querySelectorAll('[data-krv-star]')),
      ratingName: root.querySelector('[data-krv-rating-name]'),
      nick: root.querySelector('[data-krv-nick]'),
      comment: root.querySelector('[data-krv-comment]'),
      chars: root.querySelector('[data-krv-chars]'),
      submit: root.querySelector('[data-krv-submit]'),
      msg: root.querySelector('[data-krv-msg]'),
      list: root.querySelector('[data-krv-list]'),
      empty: root.querySelector('[data-krv-empty]'),
      notice: root.querySelector('[data-krv-notice]'),
      listcount: root.querySelector('[data-krv-listcount]'),
      more: root.querySelector('[data-krv-more]')
    };

    function setMsg(text, kind) {
      els.msg.textContent = text || '';
      els.msg.className = 'krv__msg' + (kind === 'error' ? ' is-error' : kind === 'ok' ? ' is-ok' : '');
    }

    function paintRating(n) {
      state.rating = n;
      els.stars.forEach(function (b) {
        var v = Number(b.getAttribute('data-krv-star'));
        b.classList.toggle('is-on', v <= n);
        b.setAttribute('aria-checked', v === n ? 'true' : 'false');
        b.tabIndex = v === n ? 0 : -1;
      });
      els.ratingName.textContent = n ? (T.starNames[n - 1] || '') : '';
    }

    function paintSummary(s, count) {
      var avg = Number(s && s.average_rating) || 0;
      var cnt = (s && s.review_count !== undefined) ? Number(s.review_count) : 0;
      if (typeof count === 'number') cnt = count;
      state.summary = { average_rating: avg, review_count: cnt, distribution: (s && s.distribution) || state.summary.distribution };
      els.avg.textContent = avg.toFixed(1);
      els.avgStars.textContent = starsText(avg);
      els.count.textContent = cnt + ' ' + T.countUnit;
      els.listcount.textContent = cnt > 0 ? (cnt + ' ' + T.countUnit) : '';
      /* 분포 막대 (5★ → 1★) */
      var dist = state.summary.distribution || {};
      var html = '';
      for (var r = 5; r >= 1; r--) {
        var c = Number(dist[String(r)]) || 0;
        var pct = cnt > 0 ? Math.round((c / cnt) * 100) : 0;
        html += '<div class="krv__barrow"><span class="krv__barlabel">' + r + '★</span>' +
          '<span class="krv__bartrack"><span class="krv__barfill" style="width:' + pct + '%"></span></span>' +
          '<span class="krv__barnum">' + c + '</span></div>';
      }
      els.bars.innerHTML = html;
    }

    function replyHtml(rp) {
      var isAuthor = String(rp.author_type || 'admin') === 'author';
      var nm = rp.author_name || (isAuthor ? '' : R.official);
      return '<li class="krv__reply' + (isAuthor ? ' krv__reply--author' : ' krv__reply--admin') + '" data-krv-reply-id="' + esc(rp.id) + '">' +
        '<div class="krv__reply-head">' +
          '<span class="krv__reply-badge">' + serverEscapedHtml(nm) + '</span>' +
          (isAuthor ? '<span class="krv__reply-tag">' + esc(R.authorTag) + '</span>' : '') +
          '<time class="krv__reply-date">' + esc(formatDate(rp.created_at, T.dateLocale)) + '</time>' +
        '</div>' +
        '<p class="krv__reply-text">' + serverEscapedHtml(rp.body) + '</p></li>';
    }

    function reviewItemHtml(r) {
      var isMember = Number(r.is_member) ? 1 : 0;
      var rt = Math.max(1, Math.min(5, Number(r.rating) || 0));
      var date = formatDate(r.created_at, T.dateLocale);
      var rep = r.replies || [];
      var canAuthor = Number(r.mine) === 1;
      var h = '<li class="krv__item" data-krv-review-id="' + esc(r.id) + '">' +
        '<div class="krv__item-head">' +
          '<span class="krv__item-nick">' + serverEscapedHtml(r.nickname) + '</span>' +
          (isMember ? '<span class="krv__badge">' + esc(T.memberBadge) + '</span>' : '') +
          '<span class="krv__item-stars" aria-label="' + rt + esc(T.pointsSuffix) + '">' + starsText(rt) + '</span>' +
          '<time class="krv__item-date" datetime="' + esc(r.created_at) + '">' + esc(date) + '</time>' +
        '</div>' +
        '<p class="krv__item-text">' + serverEscapedHtml(r.comment) + '</p>';
      if (rep.length) h += '<ul class="krv__replies">' + rep.map(replyHtml).join('') + '</ul>';
      if (state.adminOn || canAuthor) {
        h += '<div class="krv__reply-actions">' +
          (state.adminOn ? '<button type="button" class="krv__replybtn krv__replybtn--admin" data-krv-reply-admin="' + esc(r.id) + '">✎ ' + esc(R.btnAdmin) + '</button>' : '') +
          (canAuthor ? '<button type="button" class="krv__replybtn" data-krv-reply-author="' + esc(r.id) + '">↩ ' + esc(R.btnAuthor) + '</button>' : '') +
          '</div>' +
          '<div class="krv__replyform" data-krv-replyform="' + esc(r.id) + '" data-mode="' + (state.adminOn ? 'admin' : 'author') + '" hidden>' +
          '<textarea class="krv__replytext" rows="2" maxlength="1500" placeholder="' + esc(R.ph) + '"></textarea>' +
          '<div class="krv__replyrow"><button type="button" class="krv__replysend" data-krv-replysend="' + esc(r.id) + '">' + esc(R.send) + '</button>' +
          '<button type="button" class="krv__replycancel" data-krv-replycancel="1">' + esc(R.cancel) + '</button></div>' +
          '<p class="krv__replymsg" role="status"></p></div>';
      }
      h += '</li>';
      return h;
    }

    function paintList() {
      els.list.innerHTML = '';
      if (!state.list.length) {
        els.empty.hidden = false;
        els.list.insertAdjacentHTML('beforeend', '');
        return;
      }
      els.empty.hidden = true;
      var html = '';
      for (var i = 0; i < state.list.length; i++) html += reviewItemHtml(state.list[i]);
      els.list.innerHTML = html;
    }

    function apiUrl(path) { return apiBase() + path; }

    function loadReviews(reset) {
      if (state.loading) return;
      state.loading = true;
      if (reset) { state.offset = 0; state.list = []; }
      var url = apiUrl('/reviews?slug=' + encodeURIComponent(ctx.slug) + '&limit=' + state.limit + '&offset=' + state.offset + '&lang=' + encodeURIComponent(ctx.lang));
      var opts = { method: 'GET', headers: { 'Accept': 'application/json' } };
      var __mt = memberToken(); if (__mt) { opts.headers['Authorization'] = 'Bearer ' + __mt; opts.cache = 'no-store'; }
      fetch(url, opts).then(function (resp) {
        return resp.text().then(function (t) { var j = null; try { j = JSON.parse(t); } catch (e) {} return { ok: resp.ok, status: resp.status, json: j }; });
      }).then(function (res) {
        state.loading = false;
        if (!res.ok || !res.json || res.json.ok !== true) {
          markOffline();
          return;
        }
        state.online = true;
        els.notice.hidden = true;
        root.setAttribute('data-krv-state', 'ready');
        var data = res.json;
        var items = (data.reviews || []).filter(function (r) { return normReviewLang(r && r.lang) === ctx.lang; });
        if (reset) state.list = items.slice();
        else state.list = state.list.concat(items);
        state.offset = state.list.length;
        var scoped = normReviewLang(data.lang) === ctx.lang;
        if (scoped) {
          state.summary = { average_rating: Number(data.average_rating) || 0, review_count: Number(data.review_count) || 0, distribution: data.distribution || { '1': 0, '2': 0, '3': 0, '4': 0, '5': 0 } };
          state.hasMore = !!data.has_more;
        } else {
          var __s = 0; for (var __i = 0; __i < state.list.length; __i++) __s += Number(state.list[__i].rating) || 0;
          state.summary = { average_rating: state.list.length ? Math.round((__s / state.list.length) * 10) / 10 : 0, review_count: state.list.length, distribution: { '1': 0, '2': 0, '3': 0, '4': 0, '5': 0 } };
          state.hasMore = false;
        }
        paintSummary(state.summary);
        paintList();
        els.more.hidden = !state.hasMore;
      }).catch(function () {
        state.loading = false;
        markOffline();
      });
    }

    function markOffline() {
      state.online = false;
      root.setAttribute('data-krv-state', 'offline');
      els.notice.hidden = false;
      els.notice.textContent = T.offlineNote;
      els.empty.hidden = false;
      els.more.hidden = true;
    }

    function errForCode(code) {
      switch (code) {
        case 'INVALID_RATING': return T.errRating;
        case 'INVALID_COMMENT': return T.errCommentLong;
        case 'REVIEW_SPAM_URL': return T.errSpamUrl;
        case 'REVIEW_PROFANITY': return T.errProfanity;
        case 'REVIEW_SPAM': return T.errSpam;
        case 'RATE_LIMITED': return T.errRate;
        default: return '';
      }
    }

    els.stars.forEach(function (b) {
      b.addEventListener('click', function () { paintRating(Number(b.getAttribute('data-krv-star'))); setMsg('', ''); });
      b.addEventListener('mouseenter', function () {
        var v = Number(b.getAttribute('data-krv-star'));
        els.ratingName.textContent = T.starNames[v - 1] || '';
      });
      b.addEventListener('mouseleave', function () {
        els.ratingName.textContent = state.rating ? (T.starNames[state.rating - 1] || '') : '';
      });
    });

    els.comment.addEventListener('input', function () {
      els.chars.textContent = String(els.comment.value.length) + ' / 1500';
    });

    els.form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (state.submitting) return;
      var rating = state.rating;
      var comment = String(els.comment.value || '').trim();
      var nickname = String(els.nick.value || '').trim();
      if (!rating) { setMsg(T.errRating, 'error'); if (els.stars[0]) els.stars[0].focus(); return; }
      if (comment.length < 2) { setMsg(T.errCommentShort, 'error'); els.comment.focus(); return; }
      if (comment.length > 1500) { setMsg(T.errCommentLong, 'error'); els.comment.focus(); return; }
      state.submitting = true;
      els.submit.disabled = true;
      els.submit.textContent = T.submitting;
      setMsg('', '');
      var payload = JSON.stringify({ slug: ctx.slug, lang: ctx.lang, rating: rating, nickname: nickname, comment: comment });
      fetch(apiUrl('/reviews'), {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: payload
      }).then(function (resp) {
        return resp.text().then(function (t) { var j = null; try { j = JSON.parse(t); } catch (e) {} return { ok: resp.ok, status: resp.status, json: j }; });
      }).then(function (res) {
        state.submitting = false;
        els.submit.disabled = false;
        els.submit.textContent = T.submit;
        if (res.ok && res.json && res.json.ok === true) {
          state.online = true;
          els.notice.hidden = true;
          root.setAttribute('data-krv-state', 'ready');
          setMsg(res.json.message || T.thanks, 'ok');
          var rev = res.json.review;
          if (rev && normReviewLang(rev.lang) === ctx.lang) {
            state.list.unshift(rev);
            state.offset = state.list.length;
            paintList();
          }
          if (res.json.summary && normReviewLang(rev && rev.lang) === ctx.lang) paintSummary(res.json.summary);
          els.comment.value = '';
          els.nick.value = '';
          els.chars.textContent = '0 / 1500';
          paintRating(0);
        } else {
          var code = res.json && res.json.error ? res.json.error.code : '';
          var msg = errForCode(code) || T.errGeneric;
          if (code === 'INVALID_COMMENT' && comment.length < 2) msg = T.errCommentShort;
          setMsg(msg, 'error');
        }
      }).catch(function () {
        state.submitting = false;
        els.submit.disabled = false;
        els.submit.textContent = T.submit;
        setMsg(T.errNetwork, 'error');
      });
    });

    els.more.addEventListener('click', function () { loadReviews(false); });

    /* ── 2026-12-24 답글 스레드: 운영팀(공식) 답글(어드민 세션 전용) + 작성자 본인 이어 답글 ── */
    function toggleReply(id) {
      var f = root.querySelector('[data-krv-replyform="' + id + '"]');
      if (!f) return;
      var show = f.hidden;
      var all = root.querySelectorAll('[data-krv-replyform]');
      for (var i = 0; i < all.length; i++) all[i].hidden = true;
      f.hidden = !show;
      if (show) { var ta = f.querySelector('.krv__replytext'); if (ta) setTimeout(function () { try { ta.focus(); } catch (e) {} }, 30); }
    }
    function sendReply(id, form) {
      if (!form) return;
      var ta = form.querySelector('.krv__replytext');
      var msg = form.querySelector('.krv__replymsg');
      var btn = form.querySelector('[data-krv-replysend]');
      var mode = form.getAttribute('data-mode') === 'author' ? 'author' : 'admin';
      var text = String((ta && ta.value) || '').trim();
      msg.className = 'krv__replymsg';
      if (text.length < 2) { msg.textContent = R.short; if (ta) { try { ta.focus(); } catch (e) {} } return; }
      btn.disabled = true; btn.textContent = R.sending;
      var headers = { 'Content-Type': 'text/plain;charset=utf-8' };
      if (mode === 'admin') headers['Authorization'] = 'Bearer ' + state.adminTok;
      else { var mt = memberToken(); if (mt) headers['Authorization'] = 'Bearer ' + mt; }
      var path = (mode === 'admin') ? ('/admin/reviews/' + id + '/reply') : ('/reviews/' + id + '/author-reply');
      fetch(apiBase() + path, { method: 'POST', headers: headers, body: JSON.stringify({ text: text }) })
        .then(function (resp) { return resp.json().catch(function () { return null; }).then(function (j) { return { st: resp.status, j: j }; }); })
        .then(function (res) {
          btn.disabled = false; btn.textContent = R.send;
          if (res.j && res.j.ok && res.j.reply) {
            msg.className = 'krv__replymsg is-ok'; msg.textContent = R.thanks;
            loadReviews(true);
          } else {
            msg.className = 'krv__replymsg is-error';
            msg.textContent = (res.st === 401 || res.st === 403) ? R.errAuth : R.err;
          }
        })
        .catch(function () { btn.disabled = false; btn.textContent = R.send; msg.className = 'krv__replymsg is-error'; msg.textContent = R.err; });
    }
    root.addEventListener('click', function (ev) {
      var t = ev.target; if (!t || !t.closest) return;
      var ab = t.closest('[data-krv-reply-admin]');
      if (ab) { var ida = ab.getAttribute('data-krv-reply-admin'); var fa = root.querySelector('[data-krv-replyform="' + ida + '"]'); if (fa) fa.setAttribute('data-mode', 'admin'); toggleReply(ida); return; }
      var au = t.closest('[data-krv-reply-author]');
      if (au) { var idb = au.getAttribute('data-krv-reply-author'); var fb = root.querySelector('[data-krv-replyform="' + idb + '"]'); if (fb) fb.setAttribute('data-mode', 'author'); toggleReply(idb); return; }
      var sb = t.closest('[data-krv-replysend]');
      if (sb) { var idc = sb.getAttribute('data-krv-replysend'); sendReply(idc, root.querySelector('[data-krv-replyform="' + idc + '"]')); return; }
      var cb = t.closest('[data-krv-replycancel]');
      if (cb) { var fc = cb.closest('[data-krv-replyform]'); if (fc) fc.hidden = true; return; }
    });

    /* 어드민 세션 확인: /admin/ 비밀번호 로그인으로 받은 어드민 토큰이 있고 서버 /api/admin/me 가 확인할 때만 [운영팀 답변 달기] 노출 */
    (function () {
      var tk = adminToken();
      if (!tk) return;
      fetch(apiUrl('/admin/me'), { method: 'GET', headers: { 'Authorization': 'Bearer ' + tk, 'Accept': 'application/json' }, cache: 'no-store' })
        .then(function (r) { return r.json().catch(function () { return null; }); })
        .then(function (j) { if (j && j.ok) { state.adminOn = true; state.adminTok = tk; if (state.list.length) paintList(); } })
        .catch(function () {});
    })();

    paintSummary(state.summary);
    root.setAttribute('data-krv-state', 'loading');
    loadReviews(true);

    /* 공개 핸들 (디버그/테스트용) */
    window.KorenartReviews = window.KorenartReviews || {};
    window.KorenartReviews.refresh = function () { loadReviews(true); };
  }

  /* 2026-12-20 04:58 — 상단 책 제목 아래 작은 [★ 평점 · 리뷰 보기 ↓] 앵커: 클릭하면 리뷰 영역으로 바로 이동 */
  function mountJump(ctx, T) {
    try {
      if (document.getElementById('krv-jump')) return;
      var h1 = document.querySelector('.pdone__body h1') || document.querySelector('article.pdone h1');
      if (!h1 || !h1.parentNode) return;
      var a = document.createElement('a');
      a.id = 'krv-jump';
      a.className = 'krv-jump';
      a.href = '#korenart-reviews';
      a.setAttribute('data-krv-jump', '1');
      a.textContent = T.jump || '★';
      a.addEventListener('click', function (ev) {
        ev.preventDefault();
        var t = document.getElementById('korenart-reviews');
        if (!t) return;
        /* 2026-12-23 HOTFIX(#22) — 숨김(display:none) 대상에게 스크롤하면 아무 일도 없다: 보이게 한 뒤 이동 */
        try {
          var cs = window.getComputedStyle ? window.getComputedStyle(t) : null;
          var r = t.getBoundingClientRect ? t.getBoundingClientRect() : null;
          if (t.hidden || (cs && (cs.display === 'none' || cs.visibility === 'hidden')) || !r || (r.width === 0 && r.height === 0)) {
            t.hidden = false;
            try { t.style.display = ''; t.style.visibility = ''; } catch (eSt) {}
          }
        } catch (eVis) {}
        try { if (t.scrollIntoView) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
        catch (eS) { try { t.scrollIntoView(); } catch (eS2) {} }
        try { history.replaceState(null, '', '#korenart-reviews'); } catch (e) {}
      });
      h1.parentNode.insertBefore(a, h1.nextSibling);
    } catch (e) {}
  }

  function boot() {
    try {
      var ctx = detectContext();
      if (!ctx.slug) return; /* 상품 상세 페이지가 아니면 아무것도 하지 않는다 */
      ensureStyle();
      if (window.KORENART_REVIEWS_DISABLE === true) return;
      start(ctx);
    } catch (e) {
      try { if (window.console && console.warn) console.warn('[korenart-reviews]', e); } catch (e2) {}
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
