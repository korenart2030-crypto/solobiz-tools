/* GAMEOK — 4개국 한 줄 리뷰·별점 위젯 (korenart.kr reviews.js · Worker D1 /api/reviews 와 같은 구조·같은 API) 2026-12-21
   · GET  {API}/reviews?slug=gameok-hub&limit=3&offset=0 → {ok, reviews:[], average_rating, review_count, has_more}
   · POST {API}/reviews  {slug, lang, rating, nickname, comment} → {ok, review, summary, message}
   · 슬러그: gameok-hub · gameok-omok · gameok-baduk · gameok-chess · gameok-checkers · gameok-wordle ·
             gameok-shogi · gameok-xiangqi · gameok-mahjong · gameok-crossword · gameok-sudoku · gameok-brain · gameok-quiz-{id} */
(function () {
  'use strict';
  var KP = window.KP;
  if (!KP) return;
  var API = (window.KORENART_REVIEWS_API_BASE || 'https://korenart-reviews-api.korenart2030.workers.dev/api').replace(/\/+$/, '');
  var LIMIT = 3;
  /* 앱 모드(?app=store) 현지화: 현재 언어(KP.lang)로 쓰인 리뷰만 보여 준다 (타국어 혼용 0%) */
  function appMode() { try { return !!(KP.appMode || window.GAMEOK_APP_MODE === true); } catch (e) { return false; } }
  /* 2026-12-23 — 리뷰 언어 필터를 일반 웹에도 강제: 현재 페이지 언어(KP.lang)로 쓰인 리뷰만 표시.
     ko/en/ja/zh/de/fr/es 7개국 정확 일치(별칭 kr→ko · jp→ja · cn/tw/zh-*→zh). 타국어 리뷰 표시 0% */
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
  function curLang() { return normReviewLang(KP.lang) || 'ko'; }
  function langMatch(r) {
    var l = normReviewLang(r && r.lang);
    return !!l && l === curLang();
  }
  function localSummary(list) {
    if (!list.length) return { average_rating: 0, review_count: 0 };
    var s = 0; for (var i = 0; i < list.length; i++) s += Number(list[i].rating) || 0;
    return { average_rating: Math.round((s / list.length) * 10) / 10, review_count: list.length };
  }
  var cur = { slug: '', box: null, list: [], summary: { average_rating: 0, review_count: 0 }, offset: 0, hasMore: false, rating: 0, loading: false, submitting: false };
  /* 이 세션에서 방금 올린 리뷰(슬러그별) — 서버 캐시 지연에도 목록에서 사라지지 않게 */
  var localAdded = {};
  /* 2026-12-22 — 리뷰란 제목 옆에 '출판과 개발에 반영' 안내 (7개국) */
  var RV_TITLE = {
    ko: '리뷰 (출판과 개발에 반영하겠습니다)',
    en: 'Reviews (Used to improve our books & games)',
    ja: 'レビュー（出版・開発の改善に反映します）',
    zh: '評論（將反映於出版與開發改進）',
    de: 'Bewertungen (Fließt in Bücher & Spiele ein)',
    fr: 'Avis (Pris en compte pour nos livres et jeux)',
    es: 'Reseñas (Lo aplicamos en libros y juegos)'
  };
  function rvTitle() { return RV_TITLE[String(KP.lang || 'ko').toLowerCase()] || KP.t('rvTitle'); }
  /* 2026-12-23 결과 모달 한 줄 리뷰 프롬프트(실제 /api/reviews 로만 전송·가짜 수치 0) 7개국 문구 */
  var RVQ = {
    ko: { empty: '아직 리뷰가 없어요 — 첫 후기를 남겨 주세요!', loading: '리뷰 불러오는 중…', ph: '한 줄 평을 적어 주세요 (예: 어르신도 하기 쉬워요!)', nick: '닉네임 (선택 · 비우면 익명)', anon: '익명', send: '리뷰 남기기' },
    en: { empty: 'No reviews yet — be the first to leave one!', loading: 'Loading reviews…', ph: 'Write a one-line review (e.g. Easy for my parents!)', nick: 'Nickname (optional · blank = Anonymous)', anon: 'Anonymous', send: 'Post review' },
    ja: { empty: 'まだレビューはありません — 最初のひと言をお願いします！', loading: 'レビューを読み込み中…', ph: 'ひと言レビュー（例：お年寄りでも簡単！）', nick: 'ニックネーム（任意・空欄なら匿名）', anon: '匿名', send: 'レビューを投稿' },
    zh: { empty: '還沒有評價 — 歡迎留下第一句！', loading: '正在載入評價…', ph: '一句評價（例：長輩也能輕鬆玩！）', nick: '暱稱（選填・留空為匿名）', anon: '匿名', send: '送出評價' },
    de: { empty: 'Noch keine Bewertungen — schreib die erste!', loading: 'Bewertungen werden geladen…', ph: 'Kurzfazit schreiben (z. B. Selbst für meine Eltern leicht!)', nick: 'Spitzname (optional · leer = Anonym)', anon: 'Anonym', send: 'Bewertung senden' },
    fr: { empty: 'Aucun avis pour l’instant — laissez le premier !', loading: 'Chargement des avis…', ph: 'Avis en une ligne (ex. : Simple pour mes parents !)', nick: 'Pseudo (facultatif · vide = Anonyme)', anon: 'Anonyme', send: 'Publier l’avis' },
    es: { empty: 'Aún no hay reseñas — ¡deja la primera!', loading: 'Cargando reseñas…', ph: 'Reseña en una línea (p. ej. ¡Fácil para mis padres!)', nick: 'Apodo (opcional · vacío = Anónimo)', anon: 'Anónimo', send: 'Publicar reseña' }
  };
  /* 2026-12-24 — 운영팀(공식) 답글 · 작성자 이어 답글 (7개국) */
  var RVR = {
    ko: { btnAdmin: '운영팀 답변 달기', btnAuthor: '이어서 답글 달기', authorTag: '작성자', official: '운영팀 (공식)', ph: '답글 내용을 입력하세요', send: '답글 등록', sending: '등록 중…', cancel: '취소', thanks: '답글이 등록되었습니다.', err: '답글을 등록하지 못했습니다.', errAuth: '권한이 없습니다. 로그인 상태를 확인해 주세요.', short: '2자 이상 입력해 주세요.' },
    en: { btnAdmin: 'Reply as Support Team', btnAuthor: 'Add a follow-up reply', authorTag: 'Author', official: 'Support Team (Official)', ph: 'Write your reply', send: 'Post reply', sending: 'Posting…', cancel: 'Cancel', thanks: 'Your reply has been posted.', err: 'Could not post the reply.', errAuth: 'Not permitted. Please check that you are signed in.', short: 'Please write at least 2 characters.' },
    ja: { btnAdmin: '運営チームとして返信', btnAuthor: '続けて返信する', authorTag: '投稿者', official: '運営チーム（公式）', ph: '返信内容を入力してください', send: '返信を投稿', sending: '投稿中…', cancel: 'キャンセル', thanks: '返信を投稿しました。', err: '返信を投稿できませんでした。', errAuth: '権限がありません。ログイン状態をご確認ください。', short: '2文字以上で入力してください。' },
    zh: { btnAdmin: '以營運團隊身分回覆', btnAuthor: '追加後續回覆', authorTag: '原作者', official: '營運團隊（官方）', ph: '請輸入回覆內容', send: '送出回覆', sending: '送出中…', cancel: '取消', thanks: '回覆已送出。', err: '回覆送出失敗。', errAuth: '沒有權限，請確認登入狀態。', short: '請至少輸入 2 個字。' },
    de: { btnAdmin: 'Als Support-Team antworten', btnAuthor: 'Nachtrag schreiben', authorTag: 'Verfasser', official: 'Support-Team (Offiziell)', ph: 'Antwort eingeben', send: 'Antwort senden', sending: 'Wird gesendet…', cancel: 'Abbrechen', thanks: 'Antwort wurde gesendet.', err: 'Antwort konnte nicht gesendet werden.', errAuth: 'Keine Berechtigung. Bitte Anmeldestatus prüfen.', short: 'Bitte mindestens 2 Zeichen eingeben.' },
    fr: { btnAdmin: 'Répondre au nom de l’équipe', btnAuthor: 'Ajouter une réponse', authorTag: 'Auteur', official: 'Équipe officielle', ph: 'Écrivez votre réponse', send: 'Publier la réponse', sending: 'Envoi…', cancel: 'Annuler', thanks: 'Votre réponse a été publiée.', err: 'La réponse n’a pas pu être publiée.', errAuth: 'Action non autorisée. Vérifiez votre connexion.', short: 'Veuillez écrire au moins 2 caractères.' },
    es: { btnAdmin: 'Responder como equipo', btnAuthor: 'Añadir una respuesta', authorTag: 'Autor', official: 'Equipo oficial', ph: 'Escriba su respuesta', send: 'Publicar respuesta', sending: 'Enviando…', cancel: 'Cancelar', thanks: 'Su respuesta se ha publicado.', err: 'No se pudo publicar la respuesta.', errAuth: 'Sin permiso. Compruebe su sesión.', short: 'Escriba al menos 2 caracteres.' }
  };
  function rvr() { return RVR[String(KP.lang || 'ko').toLowerCase()] || RVR.ko; }
  function memberToken() { try { return localStorage.getItem('korenart_member_token_v1') || ''; } catch (e) { return ''; } }
  function adminToken() { try { return localStorage.getItem('korenart_admin_token_v1') || ''; } catch (e) { return ''; } }
  var adminState = { on: false, tok: '', checked: false };
  function rvq(k) {
    var d = RVQ[String(KP.lang || 'ko').toLowerCase()] || RVQ.ko;
    return d[k] != null ? d[k] : RVQ.ko[k];
  }
  /* 2026-12-23 — 리뷰 동선·스팸 방지(429) 안내 7개국 문구 */
  var RVQ_MORE = {
    ko: '리뷰 모두 보기 →', en: 'See all reviews →', ja: 'すべてのレビューを見る →',
    zh: '查看全部評價 →', de: 'Alle Bewertungen ansehen →', fr: 'Voir tous les avis →', es: 'Ver todas las reseñas →'
  };
  var RVB = {
    ko: { view: '⭐ 평점 {a} ({n}건) · 리뷰 보기 →', first: '⭐ 첫 리뷰 남기기 →' },
    en: { view: '⭐ {a} ({n} reviews) · See reviews →', first: '⭐ Leave the first review →' },
    ja: { view: '⭐ 評価 {a}（{n}件）・レビューを見る →', first: '⭐ 最初のレビューを書く →' },
    zh: { view: '⭐ 評分 {a}（{n}則）· 查看評價 →', first: '⭐ 寫下第一則評價 →' },
    de: { view: '⭐ {a} ({n}) · Bewertungen ansehen →', first: '⭐ Erste Bewertung schreiben →' },
    fr: { view: '⭐ {a} ({n}) · Voir les avis →', first: '⭐ Laisser le premier avis →' },
    es: { view: '⭐ {a} ({n}) · Ver reseñas →', first: '⭐ Escribir la primera reseña →' }
  };
  /* 429 RATE_LIMITED — 스팸 방지 제한(10분당 3건 · 하루 20건 · 연속 10초 간격) 빨간 인라인 안내 */
  var RATE_TXT = {
    ko: { generic: '스팸 방지를 위해 10분당 3건(하루 20건)까지 등록할 수 있어요. 잠시 후 다시 올려 주세요.', window: '스팸 방지를 위해 10분당 3건까지 등록할 수 있어요. 잠시 후 다시 올려 주세요.', interval: '연속 등록은 10초에 한 번만 할 수 있어요. 잠시 후 다시 올려 주세요.', day: '스팸 방지를 위해 하루 20건까지 등록할 수 있어요. 내일 다시 올려 주세요.', after: '약 {n}분 후 다시 시도해 주세요.' },
    en: { generic: 'To prevent spam, you can post up to 3 reviews per 10 minutes (20 per day). Please try again shortly.', window: 'To prevent spam, you can post up to 3 reviews per 10 minutes. Please try again shortly.', interval: 'You can post once every 10 seconds. Please try again shortly.', day: 'To prevent spam, you can post up to 20 reviews per day. Please try again tomorrow.', after: 'Please try again in about {n} min.' },
    ja: { generic: 'スパム防止のため、10分に3件（1日20件）まで投稿できます。しばらくしてから再度お試しください。', window: 'スパム防止のため、10分に3件まで投稿できます。しばらくしてから再度お試しください。', interval: '連続投稿は10秒に1回までです。しばらくしてから再度お試しください。', day: 'スパム防止のため、1日に20件まで投稿できます。明日もう一度お試しください。', after: '約{n}分後に再度お試しください。' },
    zh: { generic: '為防止垃圾訊息，每10分鐘最多可發佈3則（每天20則）評價。請稍後再試。', window: '為防止垃圾訊息，每10分鐘最多可發佈3則評價。請稍後再試。', interval: '連續發佈需間隔10秒。請稍後再試。', day: '為防止垃圾訊息，每天最多可發佈20則評價。請明天再試。', after: '請約 {n} 分鐘後再試。' },
    de: { generic: 'Zum Spamschutz sind bis zu 3 Bewertungen pro 10 Minuten (20 pro Tag) möglich. Bitte versuche es gleich noch einmal.', window: 'Zum Spamschutz sind bis zu 3 Bewertungen pro 10 Minuten möglich. Bitte versuche es gleich noch einmal.', interval: 'Zwischen zwei Bewertungen müssen 10 Sekunden liegen. Bitte versuche es gleich noch einmal.', day: 'Zum Spamschutz sind bis zu 20 Bewertungen pro Tag möglich. Bitte versuche es morgen erneut.', after: 'Bitte versuche es in etwa {n} Min. erneut.' },
    fr: { generic: 'Pour lutter contre le spam, vous pouvez publier jusqu’à 3 avis par 10 minutes (20 par jour). Réessayez dans un instant.', window: 'Pour lutter contre le spam, vous pouvez publier jusqu’à 3 avis par 10 minutes. Réessayez dans un instant.', interval: 'Vous pouvez publier un avis toutes les 10 secondes. Réessayez dans un instant.', day: 'Pour lutter contre le spam, vous pouvez publier jusqu’à 20 avis par jour. Réessayez demain.', after: 'Réessayez dans environ {n} min.' },
    es: { generic: 'Para evitar el spam, puedes publicar hasta 3 reseñas cada 10 minutos (20 al día). Inténtalo de nuevo en un momento.', window: 'Para evitar el spam, puedes publicar hasta 3 reseñas cada 10 minutos. Inténtalo de nuevo en un momento.', interval: 'Solo puedes publicar una reseña cada 10 segundos. Inténtalo de nuevo en un momento.', day: 'Para evitar el spam, puedes publicar hasta 20 reseñas al día. Inténtalo de nuevo mañana.', after: 'Inténtalo de nuevo en unos {n} min.' }
  };
  function rateMessage(j) {
    var d = RATE_TXT[String(KP.lang || 'ko').toLowerCase()] || RATE_TXT.ko;
    var detail = String((j && j.error && j.error.detail) || '');
    var base = (detail === 'window' || detail === 'interval' || detail === 'day') ? d[detail] : d.generic;
    var sec = 0;
    try {
      sec = Number((j && (j.retry_after || j.retry_after_sec)) || (j && j.error && (j.error.retry_after || j.error.retry_after_sec)) || 0) || 0;
    } catch (e) {}
    if (sec > 0) {
      var mins = sec >= 60 ? Math.ceil(sec / 60) : 1;
      base += ' ' + d.after.split('{n}').join(String(mins));
    }
    return base;
  }
  function isRateLimited(st, j) {
    return st === 429 || (j && j.error && j.error.code === 'RATE_LIMITED') || (j && j.ok === false && j.error && /RATE/i.test(String(j.error.code || '')));
  }
  /* 결과 모달용 컴팩트 리뷰 프롬프트 — 별점 1탭 + 한 줄 후기 → POST {API}/reviews {slug, lang, rating, nickname, comment}
     · REVIEWS_API·lang 은 현재 페이지 언어(KP.lang)를 그대로 보낸다.
     · 리뷰 0건이면 “아직 리뷰가 없어요 — 첫 후기를 남겨 주세요!”를 보여 주고, 없는 숫자·이름을 절대 만들지 않는다. */
  function quick(opts) {
    if (appMode()) return null;
    var slug = (opts && opts.slug) || '';
    if (!slug) return null;
    var lang = normReviewLang((opts && opts.lang) || KP.lang) || 'ko';
    var qs = { rating: 0, sending: false };
    var box = KP.h('section', { class: 'rvquick', 'data-rvquick': '1', 'data-rvq-slug': slug, 'data-rvq-lang': lang, 'data-rvq-state': 'loading', 'aria-label': rvTitle() });
    box.appendChild(KP.h('b', { class: 'rvquick__title', text: '⭐ ' + rvTitle() }));
    var sum = KP.h('div', { class: 'rvquick__sum', 'data-rvq-sum': '1', text: rvq('loading') });
    box.appendChild(sum);
    var starRow = KP.h('div', { class: 'rvquick__stars', role: 'group', 'aria-label': rvTitle() });
    var starEls = [];
    for (var i = 1; i <= 5; i++) {
      (function (v) {
        var b = KP.h('button', { class: 'rvqstar', type: 'button', 'data-rvq-star': String(v), 'aria-label': KP.t('rvStar', { n: v }) }, '★');
        b.addEventListener('click', function () { qs.rating = v; paint(); });
        starEls.push(b); starRow.appendChild(b);
      })(i);
    }
    box.appendChild(starRow);
    /* 2026-12-24 — 통일 양식: ① 한 줄 평 입력 ② 닉네임(선택 · 비우면 현지어 익명) ③ 리뷰 남기기 버튼 */
    var input = KP.h('input', { class: 'rvquick__text', type: 'text', maxlength: '200', placeholder: rvq('ph'), 'aria-label': rvq('ph') });
    var nickIn = KP.h('input', { class: 'rvquick__nick', type: 'text', maxlength: '24', autocomplete: 'nickname', placeholder: rvq('nick'), 'aria-label': rvq('nick') });
    var submit = KP.h('button', { class: 'btn btn--primary btn--sm rvquick__send', type: 'button', 'data-rvq-send': '1' }, rvq('send'));
    var msg = KP.h('div', { class: 'rvquick__msg', 'aria-live': 'polite', 'data-rvq-msg': '1' });
    box.appendChild(KP.h('div', { class: 'rvquick__row rvquick__row--text' }, [input]));
    box.appendChild(KP.h('div', { class: 'rvquick__row rvquick__row--nick' }, [nickIn]));
    box.appendChild(KP.h('div', { class: 'rvquick__row rvquick__row--send' }, [submit]));
    box.appendChild(msg);
    /* 2026-12-23 — [리뷰 모두 보기 →] : 결과 모달을 닫고 이 게임 전체 리뷰 목록(rvbox)으로 이동 */
    var moreBtn = KP.h('button', { class: 'rvquick__more', type: 'button', 'data-rvq-more': '1' }, (RVQ_MORE[lang] || RVQ_MORE.ko));
    moreBtn.addEventListener('click', function () {
      try {
        var resBox = box.closest ? box.closest('.result') : null;
        if (resBox && typeof resBox.__kpResCloseFn === 'function') resBox.__kpResCloseFn();
      } catch (eMC) {}
      goReviews(slug);
    });
    box.appendChild(moreBtn);
    function paint() { for (var k = 0; k < 5; k++) starEls[k].classList.toggle('is-on', k < qs.rating); }
    function paintSum(s) {
      var n = Number(s && s.review_count) || 0;
      box.setAttribute('data-rvq-count', String(n));
      if (!n) { sum.textContent = rvq('empty'); sum.className = 'rvquick__sum is-empty'; return; }
      sum.className = 'rvquick__sum';
      sum.textContent = '★ ' + (Number(s.average_rating) || 0).toFixed(1) + ' / 5 · ' + KP.t('rvCount', { n: n });
    }
    function loadSum() {
      /* 2026-12-23 — 엣지/브라우저 캐시에 걸린 옛 요약을 피하기 위해 cache-buster */
      fetch(API + '/reviews?slug=' + encodeURIComponent(slug) + '&limit=1&offset=0&lang=' + encodeURIComponent(lang) + '&_t=' + Date.now(), { method: 'GET', cache: 'no-store', headers: { Accept: 'application/json' } })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (!j || j.ok !== true) { box.setAttribute('data-rvq-state', 'offline'); paintSum({ review_count: 0 }); return; }
          box.setAttribute('data-rvq-state', 'ready');
          var scoped = normReviewLang(j.lang) === lang;   /* 2026-12-23 — 서버가 lang 필터한 집계만 표시 */
          paintSum(scoped ? { review_count: j.review_count, average_rating: j.average_rating } : { review_count: 0 });
        })
        .catch(function () { box.setAttribute('data-rvq-state', 'offline'); paintSum({ review_count: 0 }); });
    }
    function send() {
      if (qs.sending) return;
      var comment = String(input.value || '').trim();
      msg.className = 'rvquick__msg';
      if (!qs.rating) { msg.textContent = KP.t('rvErrRating'); return; }
      if (comment.length < 2) { msg.textContent = KP.t('rvErrShort'); try { input.focus(); } catch (e) {} return; }
      var sent = qs.rating;
      qs.sending = true; submit.disabled = true; submit.textContent = KP.t('rvSending');
      fetch(API + '/reviews', { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ slug: slug, lang: lang, rating: sent, nickname: (function () { var v = String((nickIn && nickIn.value) || '').trim(); return v || rvq('anon'); })(), comment: comment }) })
        .then(function (r) { return r.text().then(function (t) { return { status: r.status, t: t }; }); })
        .then(function (rs) {
          var t = rs.t, j = null; try { j = JSON.parse(t); } catch (e) {}
          qs.sending = false; submit.disabled = false; submit.textContent = rvq('send');
          if (j && j.ok === true) {
            msg.className = 'rvquick__msg rvquick__msg--ok';
            msg.textContent = j.message || KP.t('rvThanks');
            input.value = ''; if (nickIn) nickIn.value = ''; qs.rating = 0; paint();
            if (j.summary && langMatch(j.review || { lang: lang })) paintSum(j.summary);
            loadSum();
            /* 목록 쪽(rvbox)도 바로 새 리뷰를 보여 주도록 낙관 반영 + 캐시 우회 재조회 */
            try { if (cur && cur.slug === slug && cur.adopt) cur.adopt(j.review, j.summary); } catch (eOpt) {}
            if (KP.track) KP.track('review_submit', { slug: slug, rating: sent });
          } else if (isRateLimited(rs.status, j)) {
            msg.className = 'rvquick__msg rvquick__msg--err rvquick__msg--rate';
            msg.textContent = rateMessage(j);
          } else {
            var code = j && j.error ? j.error.code : '';
            msg.className = 'rvquick__msg rvquick__msg--err';
            msg.textContent = code === 'INVALID_RATING' ? KP.t('rvErrRating') : (code === 'INVALID_COMMENT' ? KP.t('rvErrShort') : KP.t('rvErr'));
          }
        })
        .catch(function () {
          qs.sending = false; submit.disabled = false; submit.textContent = rvq('send');
          msg.className = 'rvquick__msg rvquick__msg--err';
          msg.textContent = KP.t('rvErrNet');
        });
    }
    submit.addEventListener('click', send);
    input.addEventListener('keydown', function (ev) { if (ev && ev.key === 'Enter') { try { ev.preventDefault(); } catch (e) {} send(); } });
    paint(); loadSum();
    return box;
  }

  function safeHtml(s) { return String(s == null ? '' : s).replace(/</g, '&lt;'); }
  function starsText(n) { var t = ''; for (var i = 1; i <= 5; i++) t += i <= Math.round(n) ? '★' : '☆'; return t; }
  /* 2026-12-23 HOTFIX(#22) — 실제로 화면에 보이는 요소인지 판정.
     #gameview #gv-reviews 는 play.css 슬림 1화면 규칙으로 display:none!important 라 그곳에 scrollIntoView 해도 아무 일도 없다. */
  function elShown(el) {
    if (!el || !el.getBoundingClientRect) return false;
    try {
      if (el.hidden) return false;
      var cs = window.getComputedStyle ? window.getComputedStyle(el) : null;
      if (cs && (cs.display === 'none' || cs.visibility === 'hidden')) return false;
      var r = el.getBoundingClientRect();
      if (!r || (r.width === 0 && r.height === 0)) return false;
      return true;
    } catch (e) { return false; }
  }
  function hostFor(slug) {
    if (slug === 'gameok-hub') return document.getElementById('hub-reviews');
    /* 게임뷰가 열려 있고 그 리뷰 칸이 실제로 보일 때만 gv-reviews · 아니면 상세(급수 선택) 화면의 gd-reviews */
    var gv = document.getElementById('gameview');
    var gvr = document.getElementById('gv-reviews');
    if (gv && !gv.hidden && elShown(gvr)) return gvr;
    var gd = document.getElementById('gd-reviews');
    if (gd) return gd;
    return gvr;
  }
  /* 리뷰 보기 → : 해당 슬러그 리뷰 목록(rvbox)으로 스크롤 이동.
     2026-12-23 HOTFIX(#22): 대상이 숨김(display:none)이면 게임뷰를 닫고 상세 화면(#gd-reviews, 보임)으로 돌아간 뒤 스크롤한다. */
  function goReviews(slug) {
    try {
      if (appMode()) return false;
      var gv = document.getElementById('gameview');
      var gvr = document.getElementById('gv-reviews');
      var gdr = document.getElementById('gd-reviews');
      /* ① 게임뷰가 열려 있는데 gv-reviews 가 display:none 이면(슬림 1화면 규칙) → 게임뷰를 닫고 상세 화면으로 */
      if (gv && !gv.hidden && !elShown(gvr)) {
        if (typeof KP.exitGame === 'function') { try { KP.exitGame(); } catch (eEX) {} }
        else {
          try { gv.hidden = true; } catch (eH) {}
          var de = document.getElementById('gamedetail'); if (de) de.hidden = false;
        }
        /* exitGame → renderDetail 이 상세 화면을 새로 그리며 #gd-reviews 를 새 요소로 만든다 → 다시 찾는다 */
        gvr = document.getElementById('gv-reviews');
        gdr = document.getElementById('gd-reviews');
      }
      var gvOpen = !!(gv && !gv.hidden);
      /* ② 실제로 보이는 리뷰 칸을 고른다: gv-reviews(보임) → gd-reviews → (set 후 다시 판정) */
      var host = null;
      if (gvOpen && elShown(gvr)) host = gvr;
      if (!host) host = gdr || gvr;
      if (!host) return false;
      if (KP.reviews && KP.reviews.set) KP.reviews.set(slug);
      if (!elShown(host)) {
        if (gvOpen && gvr && elShown(gvr)) host = gvr;
        else if (gdr && elShown(gdr)) host = gdr;
      }
      function doScroll() {
        if (!elShown(host)) return false;
        try { host.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
        catch (eS) { try { host.scrollIntoView(); } catch (eS2) { return false; } }
        return true;
      }
      if (!doScroll()) {   /* 상세 화면 렌더 직후 레이아웃이 늦게 잡히면 다음 프레임에 한 번 더 */
        try { setTimeout(doScroll, 60); } catch (eT1) {}
        try { setTimeout(doScroll, 260); } catch (eT2) {}
      }
      try {
        var prev = document.querySelectorAll('[data-rv-go-target]');
        for (var pi = 0; pi < prev.length; pi++) prev[pi].removeAttribute('data-rv-go-target');
        host.setAttribute('data-rv-go-target', '1');
        host.setAttribute('data-rv-go-visible', elShown(host) ? '1' : '0');
      } catch (eA) {}
      return true;
    } catch (e) { return false; }
  }
  function fmtDate(s) {
    try {
      var d = new Date(s); if (isNaN(d.getTime())) return '';
      var y = d.getFullYear(), m = ('0' + (d.getMonth() + 1)).slice(-2), dd = ('0' + d.getDate()).slice(-2);
      return y + '.' + m + '.' + dd;
    } catch (e) { return ''; }
  }

  function set(slug) {
    if (!slug) return;
    /* 앱 모드(?app=store): 리뷰(사용자 텍스트 공유) 위젯을 표시하지 않는다 — 전체이용가·현지어 혼용 0% */
    if (appMode()) {
      try {
        var h1 = document.getElementById('hub-reviews'), h2 = document.getElementById('gv-reviews'), h3 = document.getElementById('gd-reviews');
        if (h1) KP.clear(h1); if (h2) KP.clear(h2); if (h3) KP.clear(h3);
      } catch (e) {}
      return;
    }
    if (cur.slug === slug && cur.box && cur.box.isConnected && cur.box.getAttribute('data-rv-slug') === slug) return;
    var host = hostFor(slug);
    if (!host) return;
    ['hub-reviews', 'gv-reviews', 'gd-reviews'].forEach(function (hid) {
      var el = document.getElementById(hid);
      if (el && el !== host) KP.clear(el);
    });
    cur = { slug: slug, box: null, list: [], summary: { average_rating: 0, review_count: 0 }, offset: 0, hasMore: false, rating: 0, loading: false, submitting: false };
    render(host, slug);
  }

  function render(host, slug) {
    KP.clear(host);
    var box = KP.h('section', { class: 'rvbox', 'data-rv-slug': slug, 'data-rv-state': 'loading', 'aria-label': rvTitle() });
    cur.box = box;
    var sum = KP.h('div', { class: 'rvbox__summary', 'data-rv-summary': '1' });
    box.appendChild(KP.h('div', { class: 'rvbox__head' }, [
      KP.h('b', { class: 'rvbox__title', text: rvTitle() }),
      KP.h('span', { class: 'rvbox__sub', text: KP.t('rvSub') })
    ]));
    box.appendChild(sum);

    var starRow = KP.h('div', { class: 'rvstars' });
    var starEls = [];
    for (var i = 1; i <= 5; i++) {
      (function (v) {
        var b = KP.h('button', { class: 'rvstar', type: 'button', 'data-rv-star': String(v), 'aria-label': KP.t('rvStar', { n: v }) }, '★');
        b.addEventListener('click', function () { cur.rating = v; paintStars(); });
        starEls.push(b); starRow.appendChild(b);
      })(i);
    }
    var ta = KP.h('textarea', { class: 'rvbox__text', rows: '2', maxlength: '300', placeholder: KP.t('rvPlaceholder'), 'aria-label': KP.t('rvPlaceholder') });
    var nick = KP.h('input', { class: 'rvbox__nick', type: 'text', maxlength: '24', placeholder: KP.t('rvNick'), 'aria-label': KP.t('rvNick') });
    var submit = KP.h('button', { class: 'btn btn--primary btn--sm rvbox__submit', type: 'submit' }, KP.t('rvSubmit'));
    var msg = KP.h('div', { class: 'rvbox__msg', 'aria-live': 'polite', 'data-rv-msg': '1' });
    var form = KP.h('form', { class: 'rvform' }, [starRow, ta, KP.h('div', { class: 'rvform__row' }, [nick, submit]), msg]);
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (cur.submitting) return;
      var comment = String(ta.value || '').trim(), nickname = String(nick.value || '').trim();
      msg.className = 'rvbox__msg';
      if (!cur.rating) { msg.textContent = KP.t('rvErrRating'); return; }
      if (comment.length < 2) { msg.textContent = KP.t('rvErrShort'); try { ta.focus(); } catch (e) {} return; }
      var ratingSent = cur.rating;
      cur.submitting = true; submit.disabled = true; submit.textContent = KP.t('rvSending');
      fetch(API + '/reviews', { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ slug: slug, lang: KP.lang, rating: cur.rating, nickname: nickname || (RVQ[String(KP.lang || 'ko').toLowerCase()] || RVQ.ko).anon || '익명', comment: comment }) })
        .then(function (r) { return r.text().then(function (t) { return { status: r.status, t: t }; }); })
        .then(function (rs) {
          var t = rs.t, j = null; try { j = JSON.parse(t); } catch (e) {}
          cur.submitting = false; submit.disabled = false; submit.textContent = KP.t('rvSubmit');
          if (j && j.ok === true) {
            box.setAttribute('data-rv-state', 'ready');
            msg.className = 'rvbox__msg rvbox__msg--ok';
            msg.textContent = j.message || KP.t('rvThanks');
            /* 2026-12-23 — 등록된 새 리뷰를 즉시 목록·요약에 반영(낙관) + 캐시 우회 재조회로 서버와 동기화 */
            if (j.review) {
              if (langMatch(j.review)) {
                var dup = false;
                for (var li = 0; li < cur.list.length; li++) if (cur.list[li] && cur.list[li].id && cur.list[li].id === j.review.id) { dup = true; break; }
                if (!dup) cur.list.unshift(j.review);
                cur.offset = cur.list.length;
                if (!localAdded[slug]) localAdded[slug] = [];
                localAdded[slug].push(j.review);
                paintList();
              }
            }
            if (appMode() || normReviewLang((j.review || {}).lang) !== curLang()) { cur.summary = localSummary(cur.list); }
            else if (j.summary) { cur.summary = { average_rating: Number(j.summary.average_rating) || 0, review_count: Number(j.summary.review_count) || 0 }; }
            paintSummary();
            ta.value = ''; nick.value = ''; cur.rating = 0; paintStars();
            if (KP.track) KP.track('review_submit', { slug: slug, rating: ratingSent });
            /* 서버(엣지 캐시 무효화 후) 최신 목록으로 재동기화 — 실패해도 낙관 반영 유지 */
            cur.loading = false; load(true);
          } else if (isRateLimited(rs.status, j)) {
            msg.className = 'rvbox__msg rvbox__msg--err rvbox__msg--rate';
            msg.textContent = rateMessage(j);
          } else {
            var code = j && j.error ? j.error.code : '';
            msg.className = 'rvbox__msg rvbox__msg--err';
            msg.textContent = code === 'INVALID_RATING' ? KP.t('rvErrRating') : (code === 'INVALID_COMMENT' ? KP.t('rvErrShort') : KP.t('rvErr'));
          }
        })
        .catch(function () {
          cur.submitting = false; submit.disabled = false; submit.textContent = KP.t('rvSubmit');
          msg.className = 'rvbox__msg rvbox__msg--err';
          msg.textContent = KP.t('rvErrNet');
        });
    });
    box.appendChild(form);
    var empty = KP.h('div', { class: 'rvbox__empty', text: KP.t('rvEmpty') });
    var list = KP.h('ul', { class: 'rvlist' });
    var more = KP.h('button', { class: 'btn btn--ghost btn--sm rvbox__more', type: 'button', onclick: function () { load(false); } }, KP.t('rvMore'));
    box.appendChild(empty); box.appendChild(list); box.appendChild(more);
    host.appendChild(box);

    function paintStars() { for (var k = 0; k < 5; k++) starEls[k].classList.toggle('is-on', k < cur.rating); }
    function paintSummary() {
      var s = cur.summary, n = s.review_count || cur.list.length;
      KP.clear(sum);
      if (!n) { sum.hidden = true; return; }
      sum.hidden = false;
      sum.appendChild(KP.h('span', { class: 'rvbox__avg', text: '★ ' + (Number(s.average_rating) || 0).toFixed(1) }));
      sum.appendChild(KP.h('span', { class: 'rvbox__unit', text: KP.t('rvAvg') + ' · ' + KP.t('rvCount', { n: n }) }));
    }
    function replyEl(rp) {
      var isAuthor = String(rp.author_type || 'admin') === 'author';
      var D = rvr();
      return KP.h('li', { class: 'rvreply' + (isAuthor ? ' rvreply--author' : ' rvreply--admin'), 'data-rv-reply-id': String(rp.id) }, [
        KP.h('div', { class: 'rvreply__head' }, [
          KP.h('span', { class: 'rvreply__badge', text: rp.author_name || (isAuthor ? '' : D.official) }),
          isAuthor ? KP.h('span', { class: 'rvreply__tag', text: D.authorTag }) : null,
          KP.h('time', { class: 'rvreply__date', text: fmtDate(rp.created_at) })
        ].filter(Boolean)),
        KP.h('p', { class: 'rvreply__text', html: safeHtml(rp.body) })
      ]);
    }
    function itemEl(r) {
      var rt = Number(r.rating) || 0;
      var who = (r.nickname || '') ? String(r.nickname) : '';
      var D = rvr();
      var kids = [
        KP.h('div', { class: 'rvitem__top' }, [
          KP.h('span', { class: 'rvitem__stars', 'aria-label': KP.t('rvStar', { n: rt }), text: starsText(rt) }),
          who ? KP.h('span', { class: 'rvitem__nick', text: who }) : null,
          KP.h('time', { class: 'rvitem__date', text: fmtDate(r.created_at) })
        ].filter(Boolean)),
        KP.h('p', { class: 'rvitem__text', html: safeHtml(r.comment) })
      ];
      var reps = r.replies || [];
      if (reps.length) kids.push(KP.h('ul', { class: 'rvreplies' }, reps.map(replyEl)));
      var canAuthor = Number(r.mine) === 1;
      if (adminState.on || canAuthor) {
        var acts = KP.h('div', { class: 'rvreply-actions' });
        if (adminState.on) acts.appendChild(KP.h('button', { class: 'rvreplybtn rvreplybtn--admin', type: 'button', 'data-rv-reply-admin': String(r.id) }, D.btnAdmin));
        if (canAuthor) acts.appendChild(KP.h('button', { class: 'rvreplybtn', type: 'button', 'data-rv-reply-author': String(r.id) }, D.btnAuthor));
        kids.push(acts);
        kids.push(KP.h('div', { class: 'rvreplyform', 'data-rv-replyform': String(r.id), 'data-mode': adminState.on ? 'admin' : 'author', hidden: true }, [
          KP.h('textarea', { class: 'rvreplytext', rows: '2', maxlength: '1500', placeholder: D.ph }),
          KP.h('div', { class: 'rvreplyrow' }, [
            KP.h('button', { class: 'rvreplysend', type: 'button', 'data-rv-replysend': String(r.id) }, D.send),
            KP.h('button', { class: 'rvreplycancel', type: 'button', 'data-rv-replycancel': '1' }, D.cancel)
          ]),
          KP.h('p', { class: 'rvreplymsg', role: 'status' })
        ]));
      }
      return KP.h('li', { class: 'rvitem' }, kids);
    }
    function paintList() {
      KP.clear(list);
      if (!cur.list.length) { empty.hidden = false; return; }
      empty.hidden = true;
      for (var k = 0; k < cur.list.length; k++) list.appendChild(itemEl(cur.list[k]));
    }
    function offline() {
      box.setAttribute('data-rv-state', 'offline');
      empty.hidden = false; more.hidden = true;
    }
    function load(reset) {
      if (cur.loading) return;
      cur.loading = true;
      /* 2026-12-23 — cache-buster(_t) + no-store: 등록 직후/재방문에도 엣지·브라우저 캐시에 걸린 옛 목록을 피한다 */
      var url = API + '/reviews?slug=' + encodeURIComponent(slug) + '&limit=' + LIMIT + '&offset=' + (reset ? 0 : cur.offset) + '&lang=' + encodeURIComponent(curLang()) + '&_t=' + Date.now();
      var __hdrs = { Accept: 'application/json' }; var __mt = memberToken(); if (__mt) __hdrs['Authorization'] = 'Bearer ' + __mt;
      fetch(url, { method: 'GET', cache: 'no-store', headers: __hdrs })
        .then(function (r) { return r.text().then(function (t) { return { ok: r.ok, json: (function () { try { return JSON.parse(t); } catch (e) { return null; } })() }; }); })
        .then(function (res) {
          cur.loading = false;
          if (!res.ok || !res.json || res.json.ok !== true) { offline(); return; }
          box.setAttribute('data-rv-state', 'ready');
          var items = res.json.reviews || [];
          /* 2026-12-23 — 앱 모드·일반 웹 모두: 현재 언어 리뷰만 엄격 표시 */
          items = items.filter(langMatch);
          /* 이 세션에서 방금 올린 내 리뷰는 서버 응답이 잠시 늦어도 목록에서 사라지지 않게 합쳐 보여 준다 */
          if (reset && localAdded[slug] && localAdded[slug].length) {
            var seenIds = {};
            items.forEach(function (r0) { if (r0 && r0.id) seenIds[r0.id] = 1; });
            for (var lj = localAdded[slug].length - 1; lj >= 0; lj--) {
              var lr = localAdded[slug][lj];
              if (lr && lr.id && !seenIds[lr.id]) { items.unshift(lr); }
            }
          }
          cur.list = reset ? items.slice() : cur.list.concat(items);
          cur.offset = cur.list.length;
          var serverScoped = normReviewLang(res.json.lang) === curLang();
          if (appMode() || !serverScoped) {
            cur.summary = localSummary(cur.list);
            cur.hasMore = false;
          } else {
            var srvN = Number(res.json.review_count) || 0;
            var srvAvg = Number(res.json.average_rating) || 0;
            if (srvN < cur.list.length) { cur.summary = localSummary(cur.list); } /* 서버 집계가 지연 반영된 경우에도 실제 목록과 맞춘다 */
            else cur.summary = { average_rating: srvAvg, review_count: srvN };
            cur.hasMore = !!res.json.has_more || cur.list.length < (cur.summary.review_count || 0);
          }
          paintSummary(); paintList();
          more.hidden = !cur.hasMore;
        })
        .catch(function () { cur.loading = false; offline(); });
    }
    /* 결과 모달(rvquick)에서 등록한 리뷰를 목록에 즉시 반영 */
    cur.adopt = function (review, summary) {
      try {
        if (review && langMatch(review)) {
          var dup = false;
          for (var li = 0; li < cur.list.length; li++) if (cur.list[li] && cur.list[li].id && cur.list[li].id === review.id) { dup = true; break; }
          if (!dup) { cur.list.unshift(review); cur.offset = cur.list.length; paintList(); if (!localAdded[slug]) localAdded[slug] = []; localAdded[slug].push(review); }
        }
        if (summary && langMatch(review || {})) cur.summary = { average_rating: Number(summary.average_rating) || 0, review_count: Number(summary.review_count) || 0 };
        else cur.summary = localSummary(cur.list);
        paintSummary();
      } catch (e) {}
    };
    paintStars(); paintSummary(); paintList();
    load(true);

    /* ── 2026-12-24 답글 스레드: 운영팀(공식) 답글(어드민 세션 전용) + 작성자 본인 이어 답글 ── */
    function sendReply(id, form) {
      if (!form) return;
      var D = rvr();
      var ta = form.querySelector('.rvreplytext');
      var msg = form.querySelector('.rvreplymsg');
      var btn = form.querySelector('.rvreplysend');
      var mode = form.getAttribute('data-mode') === 'author' ? 'author' : 'admin';
      var text = String((ta && ta.value) || '').trim();
      msg.className = 'rvreplymsg';
      if (text.length < 2) { msg.textContent = D.short; if (ta) { try { ta.focus(); } catch (e) {} } return; }
      btn.disabled = true; btn.textContent = D.sending;
      var hdrs = { 'Content-Type': 'text/plain;charset=utf-8' };
      if (mode === 'admin') hdrs['Authorization'] = 'Bearer ' + adminState.tok;
      else { var mt = memberToken(); if (mt) hdrs['Authorization'] = 'Bearer ' + mt; }
      var path = (mode === 'admin') ? ('/admin/reviews/' + id + '/reply') : ('/reviews/' + id + '/author-reply');
      fetch(API + path, { method: 'POST', headers: hdrs, body: JSON.stringify({ text: text }) })
        .then(function (r) { return r.json().catch(function () { return null; }).then(function (j) { return { st: r.status, j: j }; }); })
        .then(function (res) {
          btn.disabled = false; btn.textContent = D.send;
          if (res.j && res.j.ok && res.j.reply) { msg.className = 'rvreplymsg is-ok'; msg.textContent = D.thanks; cur.loading = false; load(true); }
          else { msg.className = 'rvreplymsg is-error'; msg.textContent = (res.st === 401 || res.st === 403) ? D.errAuth : D.err; }
        })
        .catch(function () { btn.disabled = false; btn.textContent = D.send; msg.className = 'rvreplymsg is-error'; msg.textContent = D.err; });
    }
    box.addEventListener('click', function (ev) {
      var t = ev.target; if (!t || !t.closest) return;
      var ab = t.closest('[data-rv-reply-admin]');
      if (ab) { var f = box.querySelector('[data-rv-replyform="' + ab.getAttribute('data-rv-reply-admin') + '"]'); if (f) { f.setAttribute('data-mode', 'admin'); f.hidden = !f.hidden; } return; }
      var au = t.closest('[data-rv-reply-author]');
      if (au) { var f2 = box.querySelector('[data-rv-replyform="' + au.getAttribute('data-rv-reply-author') + '"]'); if (f2) { f2.setAttribute('data-mode', 'author'); f2.hidden = !f2.hidden; } return; }
      var sb = t.closest('[data-rv-replysend]');
      if (sb) { var id = sb.getAttribute('data-rv-replysend'); sendReply(id, box.querySelector('[data-rv-replyform="' + id + '"]')); return; }
      var cb = t.closest('[data-rv-replycancel]');
      if (cb) { var fc = cb.closest('[data-rv-replyform]'); if (fc) fc.hidden = true; return; }
    });
    (function () {
      if (adminState.checked) { if (adminState.on) paintList(); return; }
      adminState.checked = true;
      var tk = adminToken(); if (!tk) return;
      fetch(API + '/admin/me', { method: 'GET', headers: { 'Authorization': 'Bearer ' + tk, 'Accept': 'application/json' }, cache: 'no-store' })
        .then(function (r) { return r.json().catch(function () { return null; }); })
        .then(function (j) { if (j && j.ok) { adminState.on = true; adminState.tok = tk; if (cur.list.length) paintList(); } })
        .catch(function () {});
    })();
  }

  /* 2026-12-23 — 게임 상세 제목 아래 평점 배지: 실제 D1 데이터만 표시 (⭐ 평균 (N건) · 리뷰 보기 → / 0건이면 첫 리뷰 남기기 →) */
  function badge(slug, opts) {
    if (appMode()) return null;
    opts = opts || {};
    var lang = curLang();
    var d = RVB[lang] || RVB.ko;
    var btn = KP.h('button', { class: 'gd-revbadge gd-revbadge--loading', type: 'button', 'data-gd-revbadge': '1', 'data-rev-slug': slug, 'data-rev-count': '', 'data-rev-state': 'loading' }, '⭐ …');
    function paintBadge(sum) {
      var n = Number(sum && sum.review_count) || 0;
      var avg = Number(sum && sum.average_rating) || 0;
      btn.setAttribute('data-rev-count', String(n));
      if (n > 0) {
        btn.setAttribute('data-rev-state', 'ready');
        btn.classList.remove('gd-revbadge--empty', 'gd-revbadge--loading');
        btn.textContent = d.view.split('{a}').join(avg.toFixed(1)).split('{n}').join(String(n));
      } else {
        btn.setAttribute('data-rev-state', 'empty');
        btn.classList.remove('gd-revbadge--loading');
        btn.classList.add('gd-revbadge--empty');
        btn.textContent = d.first;
      }
    }
    fetch(API + '/reviews?slug=' + encodeURIComponent(slug) + '&limit=1&offset=0&lang=' + encodeURIComponent(lang) + '&_t=' + Date.now(), { method: 'GET', cache: 'no-store', headers: { Accept: 'application/json' } })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j || j.ok !== true) { btn.setAttribute('data-rev-state', 'offline'); btn.classList.remove('gd-revbadge--loading'); btn.classList.add('gd-revbadge--empty'); btn.textContent = d.first; return; }
        var scoped = normReviewLang(j.lang) === lang;
        paintBadge(scoped ? { review_count: j.review_count, average_rating: j.average_rating } : { review_count: 0 });
      })
      .catch(function () { btn.setAttribute('data-rev-state', 'offline'); btn.classList.remove('gd-revbadge--loading'); btn.classList.add('gd-revbadge--empty'); btn.textContent = d.first; });
    btn.addEventListener('click', function () {
      if (typeof opts.onGo === 'function') { try { opts.onGo(slug); return; } catch (e) {} }
      goReviews(slug);
    });
    return btn;
  }
  KP.reviews = { set: set, quick: quick, badge: badge, go: goReviews, get slug() { return cur.slug; } };
})();
