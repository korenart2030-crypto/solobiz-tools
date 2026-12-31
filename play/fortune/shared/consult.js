/* ============================================================================
   KORENART · AI 정밀 인생 상담 페이지 (2026-12-24 · #71703) — 7개국 단일언어 전용
   ----------------------------------------------------------------------------
   · /play/fortune/{lang}/consult/  — 한 페이지에 한 언어만 (I18N = consult-i18n/{lang}.js)
   · 상단: 고신뢰 안내 표 카드 (가격 · 질문 횟수 · 음성 5분 · 72시간 · A4/PDF 소장 · 현지 전화 상담 대비)
   · 채팅: 말풍선 + SSE 스트리밍 + Web Speech API 대형 마이크(정확한 STT lang · 1탭 시작 · [■ 다 말했어요] 로만 종료 · 5분 안전 상한)
           + SVG 차트/요약표 + 🔊 핵심 요약 듣기(TTS) + A4 인쇄/PDF
   · 보관함: 이메일 로그인(기존 회원 토큰) → 내 상담 보관함 (72시간 후에도 평생 다시 보기)
   · 보안: 결제 확인은 서버(주문 번호 검증)만. 클라이언트만으로 해금되는 경로 없음.
   ============================================================================ */
(function (g) {
  'use strict';
  var doc = document;
  var D = g.CONSULT_I18N || {};
  var CFG = g.CONSULT_CONFIG || {};
  var API = String(CFG.apiBase || 'https://korenart-reviews-api.korenart2030.workers.dev').replace(/\/+$/, '');
  var K_SESSION = 'korenart_consult_session_v1';
  var K_MEMBER_TOKEN = 'korenart_member_token_v1';
  var MIC_MAX_SEC = 300; /* 질문 1회당 음성 최대 5분 자동 정지 */
  var $ = function (s, r) { return (r || doc).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); };
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  var LANG = (function () {
    var dl = String(doc.documentElement.getAttribute('data-lang') || '').toLowerCase();
    if (['ko', 'en', 'ja', 'zh', 'de', 'fr', 'es'].indexOf(dl) >= 0) return dl;
    var hl = String(doc.documentElement.getAttribute('lang') || 'en').toLowerCase();
    if (hl.indexOf('zh') === 0) return 'zh';
    hl = hl.slice(0, 2);
    return ['ko', 'en', 'ja', 'zh', 'de', 'fr', 'es'].indexOf(hl) >= 0 ? hl : 'en';
  })();

  K_SESSION += '_' + LANG;
  /* 2026-12-29 PR #103AA (F-04) — 한국(ko)은 결제 URL(CFG.checkout.ko)이 비어 있으면, 해외 6개국은 Pocketsflow 킬 스위치 상태면
     누르기 전에 상태를 정직하게 알린다. 2026-12-30 7개국 사전고지 확장 — PR #103AA 의 ko 전용 판정을 해외 6개국에도 그대로 적용.
     2026-12-30 — 해외 6개국 AI 상담 전용 PayPal Checkout(분리 결제): CFG.paypal.enabled===true && clientId 일 때만 켜진다(기본 OFF).
     OFF 면 이 함수의 결과가 이전과 100% 같아 기존 '심사 준비 중' 문구·비활성 CTA 가 그대로 유지된다. */
  var PAYPAL_AI_CURRENCIES = { en: 'USD', ja: 'JPY', zh: 'TWD', de: 'EUR', fr: 'EUR', es: 'EUR' };
  /* 2026-12-31 Wave 3 — paypal.locales 허용목록(예: ['en'])에 든 언어에서만 켠다(목록이 없으면 OFF = fail-closed).
     → ja·zh·ko·de·fr·es 에서 PayPal 버튼은 절대 노출되지 않는다. */
  function paypalReady() {
    var p = CFG.paypal;
    return LANG !== 'ko' && !!p && p.enabled === true && typeof p.clientId === 'string' && p.clientId.length > 0 &&
      Array.isArray(p.locales) && p.locales.indexOf(LANG) !== -1 &&
      Object.prototype.hasOwnProperty.call(PAYPAL_AI_CURRENCIES, LANG);
  }
  /* 2026-12-31 Wave 3 — Pocketsflow 버튼(#cGoPay)이 켜진 언어인지. en 은 PayPal 과 공존 표시한다. */
  function pocketsflowReady() {
    return Array.isArray(CFG.pocketsflow) && CFG.pocketsflow.indexOf(LANG) !== -1;
  }
  function koPgSoon() {
    if (LANG === 'ko') return !(CFG.checkout && CFG.checkout.ko);
    if (paypalReady()) return false;
    return (!Array.isArray(CFG.pocketsflow) || CFG.pocketsflow.indexOf(LANG) === -1);
  }
  function pgSoonLabel() { return D.goPayPending || '결제창(PG) 심사 준비 중'; }
  function pgSoonNote() { return D.pgPendingNote || '한국 결제창(PG) 심사를 준비 중입니다. 문의: help@korenart.kr'; }
  // Recover only an explicitly matching legacy session. Do not revive it after logout.
  var legacy = jget('korenart_consult_session_v1');
  if (sameConsultLanguage(legacy) && legacy.session_id && legacy.access_token) {
    if (!ls(K_SESSION)) jset(K_SESSION,legacy);
    if (ls(K_SESSION) && ls('korenart_consult_session_v1') === JSON.stringify(legacy)) ldel('korenart_consult_session_v1');
  }
  function ls(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function lset(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function ldel(k) { try { localStorage.removeItem(k); } catch (e) {} }
  function jget(k) { try { return JSON.parse(ls(k) || 'null'); } catch (e) { return null; } }
  function jset(k, o) { try { localStorage.setItem(k, JSON.stringify(o)); } catch (e) {} }

  function query(name) {
    try { return new URLSearchParams(location.search).get(name) || ''; } catch (e) { return ''; }
  }

  var returnOrder = (function () {
    var order = (query('order_id') || query('checkout_id') || query('merchant_uid')).trim();
    if (order) {
      try {
        var clean = new URL(location.href);
        ['order_id', 'checkout_id', 'merchant_uid'].forEach(function (key) { clean.searchParams.delete(key); });
        history.replaceState(history.state, '', clean.pathname + clean.search + clean.hash);
      } catch (_) {}
    }
    return order;
  })();

  var state = {
    topic: (function () {
      var t = String(query('topic') || '').toLowerCase();
      return ['love', 'money', 'career', 'general'].indexOf(t) >= 0 ? t : 'general';
    })(),
    session: null,      /* {session_id, access_token, lang, topic, max_q, used_q, remaining_q, expires_at, status, expired} */
    messages: [],
    busy: false,
    micOn: false,
    autoTts: false,     /* [■ 다 말했어요] 로 보낸 경우 답변 완료 시 자동 TTS 읽기 */
    audioCache: {},
    currentAudio: null,
    currentTtsBtn: null,
    lastMemberToken: '',
    loginPoll: null,
    subCredits: null,
    subCredErr: '',
    subBusy: false,

    pending: null,
    pendingBusy: false,
    autoBusy: false,
    loginHintShown: false
  };

  /* ── 공통: API ─────────────────────────────────────────────────────────── */
  function apiGet(path, auth) {
    if (!/[?&]lang=/.test(path)) path += (path.includes('?') ? '&' : '?') + 'lang=' + encodeURIComponent(LANG);
    var headers = { 'Accept': 'application/json' };
    if (auth) headers[path.indexOf('/api/consult/session/') === 0 ? 'X-Consult-Token' : 'X-Member-Token'] = auth;
    return fetch(API + path, { method: 'GET', cache: 'no-store', headers: headers, redirect: 'error', referrerPolicy: 'no-referrer' })
      .then(function (r) { return r.json().then(function (j) { return { status: r.status, j: j }; }); });
  }
  function apiPost(path, payload) {
    return fetch(API + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({}, payload, {lang:LANG})), referrerPolicy: 'no-referrer', redirect: 'error' })
      .then(function (r) { return r.json().catch(function () { return null; }).then(function (j) { return { status: r.status, j: j }; }); });
  }
  function errMsgFrom(res) {
    var code = res && res.j && res.j.error && res.j.error.code;
    var map = {
      CONSULT_ORDER_REQUIRED: D.errOrderRequired, CONSULT_ORDER_NOT_FOUND: D.errOrderNotFound,
      CONSULT_ORDER_USED: D.errOrderUsed, CONSULT_ORDER_NOT_PAID: D.errOrderNotPaid,
      CONSULT_EMPTY_MESSAGE: D.errEmpty, CONSULT_MESSAGE_TOO_LONG: D.errLong,
      CONSULT_QUOTA_EXCEEDED: D.errQuota, CONSULT_SESSION_EXPIRED: D.errExpired,
      CONSULT_UPSTREAM_ERROR: D.errUpstream, CONSULT_LANGUAGE_GUARD: D.errUpstream,
      CONSULT_SUB_REQUIRED: D.errSubRequired, CONSULT_NO_CREDIT: D.errNoCredit,
      CONSULT_NO_PAID_ORDER: D.errEmailNoOrder, CONSULT_ORDER_REFUNDED: D.errOrderRefunded,
      CONSULT_EMAIL_MISMATCH: D.errEmailMismatch, CONSULT_LOGIN_REQUIRED: D.errLoginRequired,
      CONSULT_ACCOUNT_DISABLED: D.errLoginRequired,
    };
    return (code && map[code]) || (res && res.j && res.j.error && res.j.error.message) || D.errGeneric;
  }

  /* ── 레이아웃 마운트 ───────────────────────────────────────────────────── */
  function mountShell() {
    var app = $('#consultApp');
    if (!app) return;
    var rows = (D.rows || []).map(function (r) {
      return '<tr><th scope="row">' + esc(r[0]) + '</th><td>' + esc(r[1]) + '</td></tr>';
    }).join('');
    var cmp = D.compareValue ? ('<tr class="c-compare"><th scope="row">' + esc(D.compareLabel) + '</th><td><b>' + esc(D.compareValue) + '</b><small class="c-cmp-note">' + esc(D.compareNote || '') + '</small></td></tr>') : '';
    var strengths = (D.strengths || []).map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('');
    /* 2026-12-24 — 보관함 평생 안내 문장을 메인 체크리스트(✓)로 통합 (같은 글자 크기·체크 스타일) */
    if (D.libraryKeepNote) strengths += '<li class="c-strengths__keep" data-keep-line="1">' + esc(D.libraryKeepNote) + '</li>';
    var html = '';
    html += '<section class="c-hero" aria-labelledby="c-title">';
    html += '<a class="c-back" href="../">' + esc(D.back) + '</a>';
    html += '<div class="c-hero__tags"><span class="c-badge">' + esc(D.promoBadge || D.heroTitle) + '</span></div>';
    html += '<h1 class="c-h1" id="c-title">' + esc(D.heroTitle) + '</h1>';
    if (D.heroSubtitle) html += '<p class="c-sub" data-hero-subtitle="1">' + esc(D.heroSubtitle) + '</p>';
    html += '<p class="c-lead">' + esc(D.heroSub) + '</p>';
    html += '<p class="c-trust" data-trust-line="1">🔎 ' + esc(D.trustLine || '') + '</p>';
    html += '<p class="c-honest">🪪 ' + esc(D.honest) + '</p>';
    html += '</section>';

    html += '<section class="c-card" id="cCard" aria-labelledby="c-table-title">';
    html += '<div class="c-card__top"><h2 class="c-card__t" id="c-table-title">' + esc(D.tableTitle) + '</h2><span class="c-chip">' + esc(D.badge) + '</span></div>';
    html += '<table class="c-table"><tbody>' + rows + cmp + '</tbody></table>';
    html += '<p class="c-cheap">💡 ' + esc(D.cheapLine) + '</p>';
    if (D.phoneLine) html += '<p class="c-phone-line">' + esc(D.phoneLine) + '</p>';
    html += '<ul class="c-strengths">' + strengths + '</ul>';
    html += '<p class="c-engine">' + esc(D.engineLine) + ' <small class="c-engine__p">' + esc(D.enginePowered || 'powered by OpenAI API') + '</small></p>';
    html += '<div class="c-subcred" id="cSubCred" hidden data-subcred="1"></div>';
    html += '<div class="c-cta-wrap"><button type="button" class="c-cta" id="cStartBtn">' + esc(D.ctaStart) + '</button>' + (D.taxNote ? '<p class="c-taxnote" data-taxnote="1">' + esc(D.taxNote) + '</p>' : '') + '</div>';
    html += '</section>';

    /* 내 상담 보관함 */
    html += '<section class="c-library" id="library" aria-labelledby="c-lib-title">';
    html += '<div class="c-lib__head"><h2 class="c-lib__t" id="c-lib-title">' + esc(D.libraryTitle) + '</h2><p class="c-lib__sub">' + esc(D.librarySub) + '</p></div>';
    html += '<div class="c-lib__body" id="cLibraryBody"></div>';
    html += '</section>';

    /* 채팅 (세션 활성 시 표시) */
    html += '<section class="c-chat" id="cChat" hidden aria-label="' + esc(D.aiLabel) + '">';
    html += '<div class="c-chat__head" id="cChatHead"></div>';
    /* 2026-12-24 — 상담 전 확인 카드 (질문 횟수 차감 0회, [✅ 위 사항이 맞습니다 — 상담 시작] 눌러야 Q1 시작) */
    var pf = '';
    pf += '<label class="c-pre__l" for="cPreTarget">' + esc(D.preTarget || '') + '</label><select id="cPreTarget" class="c-pre__in"><option value="me">' + esc(D.preTargetMe || '') + '</option><option value="fam">' + esc(D.preTargetFam || '') + '</option><option value="friend">' + esc(D.preTargetFriend || '') + '</option></select>';
    pf += '<label class="c-pre__l" for="cPreName">' + esc(D.preName || '') + '</label><input id="cPreName" class="c-pre__in" type="text" autocomplete="off" placeholder="' + esc(D.preNamePh || '') + '">';
    pf += '<label class="c-pre__l" for="cPreDate">' + esc(D.preDate || '') + '</label><input id="cPreDate" class="c-pre__in" type="date">';
    pf += '<label class="c-pre__l" for="cPreTime">' + esc(D.preTime || '') + '</label><div class="c-pre__row"><input id="cPreTime" class="c-pre__in" type="time"><label class="c-pre__chk"><input id="cPreTimeUnk" type="checkbox"> ' + esc(D.preTimeUnknown || '') + '</label></div>';
    if (D.preShowCal) pf += '<label class="c-pre__l" for="cPreCal">' + esc(D.preCal || '') + '</label><select id="cPreCal" class="c-pre__in"><option value="solar">' + esc(D.preSolar || '') + '</option><option value="lunar">' + esc(D.preLunar || '') + '</option></select>';
    if (D.preShowPlace) pf += '<label class="c-pre__l" for="cPrePlace">' + esc(D.prePlace || '') + '</label><input id="cPrePlace" class="c-pre__in" type="text" autocomplete="off" placeholder="' + esc(D.prePlacePh || '') + '">';
    html += '<section class="c-pre" id="cPreCard" hidden data-pre-card="1" aria-labelledby="cPreTitle">';
    html += '<div class="c-pre__top"><span class="c-pre__free">0</span><h2 class="c-pre__t" id="cPreTitle">' + esc(D.preTitle || '') + '</h2></div>';
    html += '<p class="c-pre__sub">' + esc(D.preSub || '') + '</p>';
    html += '<div class="c-pre__grid">' + pf + '</div>';
    html += '<p class="c-pre__note">' + esc(D.preNote || '') + '</p>';
    html += '<p class="c-pre__err" id="cPreErr" hidden role="alert"></p>';
    html += '<button type="button" class="c-cta c-cta--block c-pre__go" id="cPreConfirm" data-pre-confirm="1">' + esc(D.preConfirm || '') + '</button>';
    html += '<button type="button" class="c-pre__edit" id="cPreEdit" data-pre-edit="1">' + esc(D.preEdit || '') + '</button>';
    html += '</section>';
    html += '<div class="c-msgs" id="cMsgs" aria-live="polite"></div>';
    html += '<div class="c-inputrow" id="cInputRow">';
    html += '<textarea id="cInput" class="c-input" rows="2" autocomplete="off" aria-label="' + esc(D.placeholder) + '"></textarea>';
    html += '<div class="c-btns"><button type="button" class="c-send" id="cSend">' + esc(D.send) + '</button></div>';
    html += '</div>';
    /* 2026-12-24 (#71703·#71711·#71719) — 어르신용 대형 고대비 마이크 버튼(60px) + [■ 다 말했어요] + 반려친구 1회 코칭 말풍선 */
    html += '<div class="c-voice" id="cVoiceBar">';
    html += '<div class="c-coach" id="cMicCoach" hidden><span class="c-coach__pet" aria-hidden="true">🐾</span><div class="c-coach__b"><p class="c-coach__l1">' + esc(D.micCoach1 || '') + '</p><p class="c-coach__l2">' + esc(D.micCoach2 || '') + '</p></div><button type="button" class="c-coach__x" id="cMicCoachX" aria-label="' + esc(D.close || '') + '">✕</button></div>';
    html += '<button type="button" class="c-mic" id="cMic" aria-label="' + esc(D.mic) + '" aria-pressed="false"><svg class="c-mic__ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12 14a3 3 0 0 0 3-3V5a3 3 0 1 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21h2v-3.08A7 7 0 0 0 19 11h-2z"/></svg><span class="c-mic__t" id="cMicTxt">' + esc(D.mic) + '</span></button>';
    html += '<button type="button" class="c-mic-done" id="cMicDone" hidden>' + esc(D.micDone || '') + '</button>';
    html += '</div>';
    html += '<div class="c-inputmeta"><span class="c-mic-hint" id="cMicHint">' + esc(D.micHint) + '</span><span class="c-mic-stat" id="cMicStat" hidden></span></div>';
    html += '<p class="c-notice" id="cNotice" hidden role="status"></p>';
    html += '</section>';

    var BIZ = {ko:'사업자 정보 · 상호: 코렌아트 (브랜드: KORENART PRESS) · 대표자: 송중화 · 사업자등록번호: 813-29-00033 · 통신판매업 신고번호: 2016-충북청주-0141 · 충청북도 청주시 청원구 외남로 147, 1층 사무실 102호(외평동) · help@korenart.kr · 호스팅: Cloudflare, Inc. (Cloudflare Pages/Workers) · 전화: 043-716-0278',en:'Business information · Trade name: Korenart (brand: KORENART PRESS) · Representative: Song Junghwa · Business registration no.: 813-29-00033 · Mail-order sales registration no.: 2016-충북청주-0141 · 147 Oenam-ro, 1F Room 102 (Oepyeong-dong), Cheongwon-gu, Cheongju-si, Chungcheongbuk-do, Republic of Korea · help@korenart.kr · Hosting: Cloudflare, Inc. (Cloudflare Pages/Workers) · Phone: +82-43-716-0278',ja:'事業者情報 · 商号: コレンアート（ブランド: KORENART PRESS） · 代表者: ソン・ジュンファ（송중화） · 事業者登録番号: 813-29-00033 · 通信販売業届出番号: 2016-충북청주-0141 · 大韓民国 忠清北道清州市清原区外南路147 1階 事務室102号（外坪洞） · help@korenart.kr · ホスティング: Cloudflare, Inc. (Cloudflare Pages/Workers) · 電話: +82-43-716-0278',zh:'事業者資訊 · 商號: 코렌아트（品牌: KORENART PRESS） · 代表人: 송중화（Song Junghwa） · 商業登記號碼: 813-29-00033 · 通信販售業申報號碼: 2016-충북청주-0141 · 大韓民國 忠清北道清州市清原區外南路147 1樓 102號（外坪洞） · help@korenart.kr · 主機: Cloudflare, Inc. (Cloudflare Pages/Workers) · 電話: +82-43-716-0278',de:'Anbieterinformationen · Handelsname: Korenart (Marke: KORENART PRESS) · Vertreter: Song Junghwa · Gewerberegistrierung: 813-29-00033 · Versandhandels-Registriernummer: 2016-충북청주-0141 · 147 Oenam-ro, 1. OG, Büro 102 (Oepyeong-dong), Cheongwon-gu, Cheongju-si, Chungcheongbuk-do, Republik Korea · help@korenart.kr · Hosting: Cloudflare, Inc. (Cloudflare Pages/Workers) · Telefon: +82-43-716-0278',fr:'Informations légales · Dénomination: Korenart (marque: KORENART PRESS) · Représentant: Song Junghwa · N° d\'enregistrement: 813-29-00033 · N° de déclaration de vente à distance: 2016-충북청주-0141 · 147 Oenam-ro, 1er étage, bureau 102 (Oepyeong-dong), Cheongwon-gu, Cheongju-si, Chungcheongbuk-do, République de Corée · help@korenart.kr · Hébergeur: Cloudflare, Inc. (Cloudflare Pages/Workers) · Téléphone: +82-43-716-0278',es:'Información legal · Denominación: Korenart (marca: KORENART PRESS) · Representante: Song Junghwa · Nº de registro: 813-29-00033 · Nº de declaración de venta a distancia: 2016-충북청주-0141 · 147 Oenam-ro, 1.ª planta, oficina 102 (Oepyeong-dong), Cheongwon-gu, Cheongju-si, Chungcheongbuk-do, República de Corea · help@korenart.kr · Alojamiento: Cloudflare, Inc. (Cloudflare Pages/Workers) · Teléfono: +82-43-716-0278'};
    var LBL = {ko:'이용약관',en:'Terms of Service',ja:'利用規約',zh:'服務條款',de:'Nutzungsbedingungen',fr:'Conditions d\'utilisation',es:'Condiciones de uso'};
    var LEGAL = {ko:'법적 고지',en:'Legal notices',ja:'法的事項',zh:'法律聲明',de:'Rechtliche Hinweise',fr:'Mentions légales',es:'Aviso legal'};
    var PAYL = {ko:'결제 후 즉시 AI 리포트가 생성되며, 생성이 시작된 디지털 콘텐츠는 청약철회가 제한됩니다. 결제 후 7일 이내 미사용 시 전액 환불, 결제 오류·중복 결제·서비스 미제공은 확인 후 환불해 드립니다. 환불 문의: help@korenart.kr',en:'The AI report is generated immediately after payment, so withdrawal is restricted once generation has begun. Unused within 7 days of payment: full refund; billing errors, duplicate charges or non-delivery: refunded after verification. Refunds: help@korenart.kr',ja:'決済後すぐに AI レポートが生成され、生成が始まったデジタルコンテンツはクーリングオフが制限されます。決済から7日以内の未使用は全額返金、決済エラー・二重決済・未提供は確認のうえ返金します。返金: help@korenart.kr',zh:'付款後即開始生成 AI 自我探索報告，開始生成的數位內容即限制撤回。付款後 7 日內未使用可全額退款；付款錯誤・重複扣款・未提供服務經確認後退款。退款聯絡：help@korenart.kr',de:'Die KI-Reflexionsbericht wird sofort nach Zahlung erstellt; nach Beginn der Erstellung ist ein Widerruf eingeschränkt. Innerhalb von 7 Tagen ungenutzt: volle Erstattung; falsche oder doppelte Abbuchungen, Nichtlieferung: Erstattung nach Prüfung. Erstattung: help@korenart.kr',fr:'La rapport IA est générée immédiatement après le paiement ; le droit de rétractation est limité une fois la génération commencée. Non utilisé sous 7 jours : remboursement intégral ; erreurs de facturation, doubles débits, non-fourniture : remboursés après vérification. Remboursement : help@korenart.kr',es:'La informe de IA se genera inmediatamente tras el pago; el desistimiento queda limitado una vez iniciada la generación. Sin usar en 7 días: reembolso íntegro; errores de cobro, cargos duplicados o falta de entrega: reembolso tras verificación. Reembolsos: help@korenart.kr'};
    html += '<footer class="c-foot"><p>' + esc(D.disclaimer) + ' · <a href="../../privacy.html#' + esc(LANG) + '">' + esc(D.privacyLabel) + '</a> · <a href="/terms.html#' + esc(LANG) + '">' + esc(LBL[LANG] || '이용약관') + '</a> · <a href="/store/' + esc(LANG) + '/legal/">' + esc(LEGAL[LANG] || '법적 고지') + '</a></p>'
          + '<p class="bizinfo" style="margin-top:6px;font-size:12px;line-height:1.6">' + esc(BIZ[LANG] || BIZ.ko) + '</p>'
          + '<p class="payinfo" style="margin-top:4px;font-size:12px;line-height:1.6">' + esc(PAYL[LANG] || PAYL.ko) + '</p></footer>';
    app.innerHTML = html;

    /* 체크아웃 모달 */
    var mod = doc.createElement('div');
    mod.className = 'c-modal';
    mod.id = 'cCheckoutModal';
    mod.hidden = true;
    mod.setAttribute('role', 'dialog');
    mod.setAttribute('aria-modal', 'true');
    mod.innerHTML =
      '<div class="c-modal__box">' +
      '<button type="button" class="c-modal__x" id="cModalClose" aria-label="' + esc(D.close) + '">✕</button>' +
      '<h2 class="c-modal__t">' + esc(D.checkoutTitle) + '</h2>' +
      '<div id="cSubCredModal" data-subcred-modal="1" hidden></div>' +
      '<p class="c-modal__price">' + esc(D.checkoutPriceLine) + '</p>' +
      (D.taxNote ? '<p class="c-taxnote" data-taxnote="1">' + esc(D.taxNote) + '</p>' : '') +
      '<a href="/terms.html#' + LANG + '" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;min-height:44px">' + esc(({"ko":"이용약관","en":"Terms of Service","ja":"利用規約","zh":"服務條款","de":"Nutzungsbedingungen","fr":"Conditions d'utilisation","es":"Condiciones de uso"})[LANG]) + '</a>' +

      '<section class="c-auto" id="cAutoBox" data-w156="member-auto" aria-label="' + esc(D.autoMemberTag) + '">' +
      '<span class="c-auto__tag">' + esc(D.autoMemberTag) + '</span>' +
      '<p class="c-auto__hint">' + esc(D.autoMemberHint) + '</p>' +
      '<p class="c-auto__state" id="cAutoState">' + esc(D.autoNeedLogin) + '</p>' +
      '<button type="button" class="c-cta c-cta--block c-auto__btn" id="cAutoOpen">' + esc(D.autoOpenBtnLogin) + '</button>' +
      '<p class="c-order-err" id="cAutoErr" hidden role="alert"></p>' +
      '</section>' +
      '<p class="c-modal__or">' + esc(D.payOr) + '</p>' +
      '<button type="button" class="c-cta c-cta--block" id="cGoPay">' + esc(D.goPay) + '</button>' +
      '<p class="c-pending" id="cPayPending" role="alert" hidden></p>' +
      /* 2026-12-30 — PayPal Checkout 컨테이너(기본 hidden · CFG.paypal.enabled=true 일 때만 JS 가 채운다) */
      '<div class="c-paypal" id="cPaypalBox" data-paypal-box="1" hidden>' +
      '<div id="cPaypalButtons"></div>' +
      '<p class="c-paypal__note" id="cPaypalNote"></p>' +
      '<p class="c-pending" id="cPaypalErr" role="alert" hidden></p>' +
      '</div>' +
      '<hr class="c-modal__hr">' +
      /* 비회원(접이식 보조) — 비회원으로 결제하신 경우에만 주문 번호 입력 */
      '<details class="c-guest" id="cGuestDetails" data-w156="guest-order">' +
      '<summary class="c-guest__sum">' + esc(D.guestSummary) + '</summary>' +
      '<p class="c-guest__hint">' + esc(D.guestLoginHint) + '</p>' +
      '<label class="c-order-l" for="cOrderId">' + esc(D.orderLabel) + '</label>' +
      '<div class="c-order-row"><input type="text" id="cOrderId" class="c-order-in" autocomplete="off" placeholder="' + esc(D.orderPh) + '"><button type="button" class="c-order-btn" id="cOrderBtn">' + esc(D.orderBtn) + '</button></div>' +
      '<p class="c-order-hint">' + esc(D.orderHint) + '</p>' +
      '<p class="c-order-err" id="cOrderErr" hidden role="alert"></p>' +
      '</details>' +
      '</div>';
    doc.body.appendChild(mod);

    $('#cStartBtn').addEventListener('click', onStartClick);
    wirePreCard();
    $('#cModalClose').addEventListener('click', closeModal);
    mod.addEventListener('click', function (ev) { if (ev.target === mod) closeModal(); });
    $('#cAutoOpen').addEventListener('click', onAutoOpenClick);
    $('#cGoPay').addEventListener('click', onGoPay);
    /* 2026-12-29 PR #103AA (F-04) — 한국은 PG 심사 중임을 누르기 전에 버튼 라벨·안내문으로 먼저 알린다 */
    if (koPgSoon()) {
      try {
        var sb0 = $('#cStartBtn');
        if (sb0) sb0.textContent = D.ctaStart + ' · ' + pgSoonLabel();
        if (sb0 && sb0.parentNode) {
          var pg0 = doc.createElement('p');
          pg0.className = 'c-taxnote c-pgsoon';
          pg0.setAttribute('data-pgsoon', '1');
          pg0.textContent = pgSoonNote();
          sb0.parentNode.appendChild(pg0);
        }
        var gp0 = $('#cGoPay');
        if (gp0) { gp0.textContent = pgSoonLabel(); gp0.disabled = true; gp0.setAttribute('aria-disabled', 'true'); }
        var pp0 = $('#cPayPending');
        if (pp0) { pp0.textContent = pgSoonNote(); pp0.hidden = false; }
      } catch (ePg0) {}
    }
    /* 2026-12-30 — PayPal Checkout (기본 OFF · CFG.paypal.enabled===true 일 때만 SDK 로드·버튼 렌더) */
    if (paypalReady()) { try { mountPaypal(); } catch (ePp0) {} }
    $('#cOrderBtn').addEventListener('click', onOrderSubmit);
    $('#cOrderId').addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); onOrderSubmit(); } });
    $('#cSend').addEventListener('click', onSendClick);
    $('#cInput').addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter' && !ev.shiftKey && !ev.isComposing) { ev.preventDefault(); onSendClick(); }
    });
    $('#cMic').addEventListener('click', onMicClick);
    var md = $('#cMicDone'); if (md) md.addEventListener('click', onMicDoneClick);
    var mc = $('#cMicCoachX'); if (mc) mc.addEventListener('click', hideMicCoach);
  }

  /* ── 체크아웃 (서버 주문 검증만!) ─────────────────────────────────────── */
  function openModal() {
    var m = $('#cCheckoutModal'); if (!m) return;
    m.hidden = false;

    renderAutoEntry();
    fetchPending();
    petSayAutoHint();
  }
  function closeModal() { stopPayment();var host=$('#cCheckoutModal .kp-checkout-host');if(host)host.remove();checkoutWindow=null; var m = $('#cCheckoutModal'); if (m) m.hidden = true; }

  function petSayAutoHint() {
    try {
      if (state.loginHintShown) return;
      state.loginHintShown = true;
      var say = (g.korenPetBubble && g.korenPetBubble.say) || (g.korenPet && g.korenPet.say);
      if (typeof say === 'function') say('ai_consult_login_hint', D.petAutoMsg || '', null, { duration: 3200 });
    } catch (e) {}
  }
  function showAutoErr(msg) { var e = $('#cAutoErr'); if (!e) return; e.hidden = !msg; e.textContent = msg || ''; }
  function activeItem(list) {
    return (Array.isArray(list)?list:[]).find(function(it){
      return sameConsultLanguage(it) && it.id && it.access_token && !it.test && !it.expired && it.status==='active' && Number(it.remaining_q)>0;
    });
  }
  function renderAutoEntry() {
    var box = $('#cAutoBox'), btn = $('#cAutoOpen'), st = $('#cAutoState');
    if (!box || !btn) return;
    var logged = !!memberToken();
    var p = state.pending;
    var active=logged && state.listOwner===memberToken() && activeItem(state._libList);
    box.classList.toggle('is-ready', !!(logged && p && p.auto_available));
    if (!logged) {
      if (st) st.textContent = D.autoNeedLogin || '';
      btn.textContent = D.autoOpenBtnLogin || '';
    } else if (active) {
      if(st)st.textContent=(D.remainingTpl||'').replace('{n}',String(active.remaining_q)).replace('{max}',String(active.max_q));
      btn.textContent=D.ctaResume||D.autoOpenBtnReady;
      showAutoErr('');
    } else if (p && p.auto_available) {
      if (st) st.textContent = (D.autoPaidReady || '').replace('{n}', String(p.paid_orders || 1));
      btn.textContent = D.autoOpenBtnReady || '';
    } else if (state.pendingBusy) {
      if (st) st.textContent = D.autoNeedLogin || '';
      btn.textContent = D.autoOpenBtnReady || '';
    } else {
      if (st) st.textContent = (p && p.last_status === 'redeemed') ? (D.errOrderUsed || '') : (D.autoNoOrder || '');
      btn.textContent = D.autoOpenBtnReady || '';
    }
  }
  function fetchPending(cb) {
    var mt = memberToken();
    if (!mt) { state.pending = null; state.pendingBusy = false; renderAutoEntry(); if (cb) cb(null); return; }
    state.pendingBusy = true;
    renderAutoEntry();
    apiGet('/api/consult/pending?lang=' + encodeURIComponent(LANG), mt).then(function (res) {
      state.pendingBusy = false;
      if (mt !== memberToken()) return;
      state.pending = (res.status === 200 && res.j && res.j.ok) ? res.j : null;
      renderAutoEntry();
      if (cb) cb(state.pending);
    }).catch(function () { state.pendingBusy = false; state.pending = null; renderAutoEntry(); if (cb) cb(null); });
  }
  function onAutoOpenClick() {
    if (!memberToken()) { openLogin(); return; }
    if (state.autoBusy || payment) return;
    state.autoBusy = true; showAutoErr('');
    var btn = $('#cAutoOpen'); if (btn) btn.disabled = true;
    var owner=memberToken();
    apiGet('/api/consult/my-sessions?lang='+encodeURIComponent(LANG),owner).then(function(res){
      if(owner!==memberToken())return;
      if(res.status!==200||!res.j||!res.j.ok)throw Error();
      var item=activeItem(res.j.sessions);
      if(item)return openLibrarySession(item,true);
      return apiGet('/api/consult/pending?lang='+encodeURIComponent(LANG),owner).then(function(r){
        if(owner!==memberToken())return;
        if(r.status!==200||!r.j||!r.j.ok)throw Error();
        state.pending=r.j;renderAutoEntry();
        if(!r.j.auto_available)return;
        return apiPost('/api/consult/session',{token:owner,lang:LANG,topic:state.topic}).then(function(result){
          if(owner!==memberToken())return;
          if(result.status===200&&result.j&&result.j.ok&&sameConsultLanguage(result.j)){
            saveSession(result.j);closeModal();enterChat(result.j,[]);return;
          }
          showAutoErr(errMsgFrom(result));
        });
      });
    }).catch(function(){if(owner===memberToken())showAutoErr(D.errGeneric);})
      .finally(function(){state.autoBusy=false;if(btn)btn.disabled=false;});
  }

  var checkoutWindow = null, pendingOwner = '', pendingUntil = 0, returnTimer = 0;
  function checkReturn() {
    clearTimeout(returnTimer);
    if (!pendingUntil || doc.hidden || !pendingOwner || pendingOwner !== memberToken()) return;
    var tries = 0;
    function check() {
      if (doc.hidden || Date.now() > pendingUntil || pendingOwner !== memberToken() || state.session) return;
      fetchPending(function (p) {
        if (p && p.auto_available) { pendingUntil = 0; return; }
        if (++tries < 4) returnTimer = setTimeout(check, 2500 * tries);
      });
    }
    check();
  }
  g.addEventListener('focus', checkReturn);
  doc.addEventListener('visibilitychange', checkReturn);
  g.addEventListener('pageshow', checkReturn);
  function kpCheckout(container,url,label){
    var dest=new URL(url,location.href);
    if(dest.protocol!=='https:'||dest.username||dest.password||dest.port)return false;
    var frame=document.createElement('iframe');
    if(!/^(?:(?:[a-z0-9-]+[.])*pocketsflow[.]com)$/i.test(dest.hostname)){
      var message=document.createElement('p');message.className='ksm-note';message.setAttribute('role','status');
      message.textContent=label+' · '+dest.hostname;
      container.replaceChildren(message);message.scrollIntoView({block:'nearest'});
      setTimeout(function(){if(message.isConnected&&!message.closest('[hidden],dialog:not([open])'))location.assign(dest.href);},650);
      return true;
    }
    /* 2026-12-31 — iframe title 은 호버 시 브라우저 네이티브 툴팁으로 결제 입력칸 위에 겹쳤다.
       접근성 이름은 aria-label 로 유지하고 title(툴팁)은 제거한다. */
    frame.setAttribute('allow','payment');frame.setAttribute('aria-label',label||dest.hostname);
    frame.style.cssText='display:block;border:0;width:100%;height:min(68dvh,660px);background:white';frame.src=dest.href;
    frame.className='kp-payment-frame';container.replaceChildren(frame);
    frame.scrollIntoView({block:'nearest'});return frame;
  }
  function handoff(url) {
    var modal=$('#cCheckoutModal');
    if (!modal || modal.hidden)return false;
    var host=modal.querySelector('.kp-checkout-host');
    if(!host){host=document.createElement('div');host.className='kp-checkout-host';$('#cGoPay').after(host);}
    pendingOwner=memberToken();pendingUntil=Date.now()+1800000;
    checkoutWindow=kpCheckout(host,url,D.checkoutTitle);
    if(checkoutWindow&&checkoutWindow!==true)checkoutWindow.addEventListener('load',function(){
      if(checkoutWindow===this && pendingOwner===memberToken() && !modal.hidden)fetchPending();
    });
    return !!checkoutWindow;
  }
  // Only restore a session after the server has accepted the returning order.
  g.addEventListener('storage', function(e) {
    if (e.key !== K_SESSION || !e.newValue || !checkoutWindow || Date.now() > pendingUntil ||
        pendingOwner !== memberToken() || state.session) return;
    var s = localConsultSession();
    if (!s || s.lang !== LANG || !s.session_id || !s.access_token) return;
    pendingUntil = 0;
    restoreSession();
  });
  function onGoPay() {
    if (paypalReady() && !pocketsflowReady()) return; /* 2026-12-31 Wave 3 — PayPal 단독 언어에서만 CTA 를 PayPal 에 양보.
       Pocketsflow 공존 언어(en)에서는 #cGoPay 가 Pocketsflow 결제를 계속 실행한다. */
    var btn = $('#cGoPay'), err = $('#cPayPending');
    if (!btn || btn.disabled || payment) return;
    stopConsultAudio();
    err.hidden = true;
    function failed() {
      err.textContent = D.checkoutFailed || D.errGeneric;
      err.hidden = false;
      err.scrollIntoView({block: 'nearest', behavior: 'instant'});
    }
    if (LANG === 'ko') {
      var local = CFG.checkout && CFG.checkout.ko;
      if (!local) {
        err.textContent = '결제창(PG) 심사를 준비 중이에요. 문의: help@korenart.kr';
        err.hidden = false;
        err.scrollIntoView({block: 'nearest', behavior: 'instant'});
        return;
      }
      if (!handoff(local)) failed();
      return;
    }
    if (!Array.isArray(CFG.pocketsflow) || CFG.pocketsflow.indexOf(LANG) === -1) {
      failed();
      return;
    }
    var request = { controller: new AbortController() };
    payment = request;
    btn.disabled = true;
    btn.setAttribute('aria-busy', 'true');
    request.timer = setTimeout(function () {
      if (payment !== request) return;
      stopPayment();
      failed();
    }, 15000);
    fetch(API + '/api/checkout/pocketsflow', {
      method: 'POST', credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer',
      headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({lang: LANG}),
      signal: request.controller.signal
    }).then(function (response) {
      if (!response.ok) throw new Error();
      return response.json();
    }).then(function (payload) {
      if (payment !== request) return;
      if (!payload || payload.ok !== true || typeof payload.url !== 'string' ||
          !/^https:\/\/(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)*pocketsflow\.com(?:\/|$)/i.test(payload.url)) throw new Error();
      var target = new URL(payload.url);
      if (target.protocol !== 'https:' || target.username || target.password || target.port ||
          !(target.hostname === 'pocketsflow.com' || target.hostname.endsWith('.pocketsflow.com'))) throw new Error();
      clearTimeout(request.timer);
      /* 2026-12-31 — Pocketsflow 체크아웃은 인페이지 iframe 모달 대신 같은 탭의 단독 호스팅 페이지로 이동한다.
         단독 호스팅에서만 Google Pay · Apple Pay · 저장 카드 · 저장 이메일 자동입력(3단 간편결제)이 100% 뜨고,
         모바일 팝업 차단도 0이다. 결제 성공 시 Worker 가 successUrl(?order_id=pf-…) 로 복귀시켜 boot() 의 redeem 경로를 타고,
         취소 시 cancelUrl 로 consult 페이지에 돌아온다. 뒤로가기도 모달을 닫은 상태의 consult 페이지로 돌아온다. */
      location.assign(target.href);
      closeModal();
    }).catch(function () {
      if (payment !== request) return;
      stopPayment();
      failed();
    });
  }
  /* ── 2026-12-30 PayPal Checkout (해외 6개국 AI 상담 전용 · 기본 OFF) ─────────
     · CFG.paypal.enabled === true && clientId 가 있을 때만 동작. OFF면 기존 화면 100% 그대로.
     · 결제수단: PayPal 지갑만 (fundingSource PAYPAL · enable-funding 없음). APM(GrabPay 등)은 쓰지 않는다.
     · 게스트 카드는 PayPal 결제 페이지의 '비회원/회원 옵션=사용' 계정 설정으로만 노출(SDK funding(card) 미사용).
     · 성공 순서: create-order(서버) → PayPal 승인 → capture-order(서버) → /api/consult/session 주문 redeem. */
  var paypalSdkLoading = false;
  function showPaypalErr(msg) {
    var e = $('#cPaypalErr');
    if (!e) return;
    e.hidden = !msg;
    e.textContent = msg || '';
    if (msg) e.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }
  function mountPaypal() {
    var box = $('#cPaypalBox'), go = $('#cGoPay');
    if (!box) return;
    box.hidden = false;
    /* 2026-12-31 Wave 3 — Pocketsflow 가 켜진 언어(en)는 #cGoPay 를 숨기지 않고 Pocketsflow 버튼 + PayPal 버튼을 공존 표시.
       Pocketsflow 가 꺼진 언어(PayPal 단독)에서만 #cGoPay 를 숨긴다. */
    if (go && !pocketsflowReady()) go.hidden = true;
    var note = $('#cPaypalNote');
    if (note) note.textContent = D.paypalNote || D.checkoutPriceLine || '';
    if (g.paypal && g.paypal.Buttons) { renderPaypalButtons(); return; }
    if (paypalSdkLoading) return;
    paypalSdkLoading = true;
    var s = doc.createElement('script');
    s.src = 'https://www.paypal.com/sdk/js?client-id=' + encodeURIComponent(CFG.paypal.clientId) +
      '&currency=' + encodeURIComponent(PAYPAL_AI_CURRENCIES[LANG]) +
      '&intent=capture&components=buttons' +
      '&disable-funding=paylater,venmo,credit,card,bancontact,blik,eps,giropay,ideal,mercadopago,mybank,p24,sepa,sofort';
    s.async = true;
    s.onload = function () { paypalSdkLoading = false; renderPaypalButtons(); };
    s.onerror = function () { paypalSdkLoading = false; showPaypalErr(D.checkoutFailed || D.errGeneric); };
    doc.head.appendChild(s);
  }
  function renderPaypalButtons() {
    var host = $('#cPaypalButtons');
    if (!host || !g.paypal || !g.paypal.Buttons) return;
    host.innerHTML = '';
    try {
      var btn = g.paypal.Buttons({
        style: { layout: 'vertical', shape: 'rect', color: 'gold', label: 'paypal', height: 48 },
        fundingSource: g.paypal.FUNDING && g.paypal.FUNDING.PAYPAL,
        createOrder: function () {
          showPaypalErr('');
          return fetch(API + '/api/paypal/create-order', {
            method: 'POST', credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ lang: LANG, topic: state.topic })
          }).then(function (r) {
            return r.json().then(function (j) { if (!r.ok || !j || j.ok !== true || !j.id) throw new Error('create'); return j.id; });
          });
        },
        onApprove: function (data) {
          var oid = data && data.orderID;
          if (!oid) { showPaypalErr(D.checkoutFailed || D.errGeneric); return; }
          return fetch(API + '/api/paypal/capture-order', {
            method: 'POST', credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ orderID: oid, lang: LANG })
          }).then(function (r) {
            return r.json().then(function (j) { if (!r.ok || !j || j.ok !== true || !j.order_id) throw new Error('capture'); return j; });
          }).then(function (j) {
            return apiPost('/api/consult/session', { lang: LANG, topic: state.topic, order_id: j.order_id });
          }).then(function (res) {
            if (res.status === 200 && res.j && res.j.ok && res.j.session_id && res.j.access_token) {
              saveSession(res.j);
              closeModal();
              enterChat(res.j, []);
            } else {
              showPaypalErr(errMsgFrom(res));
            }
          }).catch(function () { showPaypalErr(D.checkoutFailed || D.errGeneric); });
        },
        onCancel: function () {},
        onError: function () { showPaypalErr(D.checkoutFailed || D.errGeneric); }
      });
      if (btn.isEligible && btn.isEligible() === false) { showPaypalErr(D.checkoutFailed || D.errGeneric); return; }
      Promise.resolve(btn.render(host)).catch(function () { showPaypalErr(D.checkoutFailed || D.errGeneric); });
    } catch (e) { showPaypalErr(D.checkoutFailed || D.errGeneric); }
  }
  var payment = null;
  function stopPayment() {
    if (!payment) return;
    var active = payment;
    payment = null;
    clearTimeout(active.timer);
    active.controller.abort();

    var btn = $('#cGoPay');
    if (btn) { btn.disabled = false; btn.removeAttribute('aria-busy'); }
  }
  g.addEventListener('pagehide', stopPayment);
  function showOrderErr(msg) { var e = $('#cOrderErr'); if (!e) return; e.hidden = !msg; e.textContent = msg || ''; }
  function onOrderSubmit() {
    if ($('#cOrderBtn').disabled || payment) return;
    var inp = $('#cOrderId');
    var oid = inp ? String(inp.value || '').trim() : '';
    if (!oid) { showOrderErr(errMsgFrom({ j: { error: { code: 'CONSULT_ORDER_REQUIRED' } } })); return; }
    showOrderErr('');
    redeemOrder(oid);
  }
  function redeemOrder(orderId) {
    var btn = $('#cOrderBtn'), pay = $('#cGoPay'), auto = $('#cAutoOpen');
    if (btn.disabled) return;
    function busy(flag) {
      btn.disabled = pay.disabled = auto.disabled = flag;
      $('#cGuestDetails').setAttribute('aria-busy', String(flag));
    }
    function failed(msg) {
      showOrderErr(msg);
      requestAnimationFrame(function () {
        if (!$('#cCheckoutModal').hidden) $('#cOrderErr').scrollIntoView({block: 'nearest', behavior: 'instant'});
      });
    }
    busy(true);
    apiPost('/api/consult/session', { lang: LANG, topic: state.topic, order_id: orderId }).then(function (res) {
      busy(false);
      if (res.status !== 200 || !res.j || !res.j.ok) { failed(errMsgFrom(res)); return; }
      if (!res.j.session_id || !res.j.access_token) { failed(D.errGeneric); return; }
      $('#cOrderId').value = '';
      saveSession(res.j);
      closeModal();
      enterChat(res.j, []);
    }).catch(function () { busy(false); failed(D.errGeneric); });
  }
  function sameConsultLanguage(item) {
    return !!item && String(item.lang || '').trim().toLowerCase().split(/[-_]/)[0] === LANG;
  }
  function localConsultSession() {
    var saved = jget(K_SESSION);
    return sameConsultLanguage(saved) && saved.session_id && saved.access_token ? saved : null;
  }
  function onStartClick() {
    if (state.session) { enterChat(state.session, state.messages); return; }
    var saved = localConsultSession();
    if (saved && saved.session_id) { restoreSession(); return; }
    openModal();
  }
  function saveSession(s) {
    if (s.lang && !sameConsultLanguage(s)) return;
    var obj = { session_id: s.session_id, access_token: s.access_token, lang: s.lang || LANG, topic: s.topic || state.topic };
    jset(K_SESSION, obj);
  }
  function clearSaved() { if (localConsultSession()) ldel(K_SESSION); }

  function restoreSession() {
    var saved = localConsultSession();
    if (!saved || !saved.session_id || !saved.access_token) return;
    apiGet('/api/consult/session/' + encodeURIComponent(saved.session_id), saved.access_token).then(function (res) {
      var current = localConsultSession();
      if (!current || current.session_id !== saved.session_id || current.access_token !== saved.access_token) return;
      if (res.status !== 200 || !res.j || !res.j.ok) { clearSaved(); return; }
      if (!sameConsultLanguage(res.j.session) || String(res.j.session.id) !== String(saved.session_id)) { clearSaved(); openModal(); return; }
      var s = res.j.session;
      var sess = { session_id: s.id, access_token: saved.access_token, lang: s.lang, topic: s.topic, max_q: s.max_q, used_q: s.used_q, remaining_q: s.remaining_q, expires_at: s.expires_at, status: s.status, expired: s.expired };
      if(!state.session||state.session.session_id!==sess.session_id){nextPerson=null;if($('#cReadingBadge'))$('#cReadingBadge').hidden=true;clearPerson();$('#cPreTarget').value='me';}
    state.session = sess;
      state.messages = res.j.messages || [];
      if (checkoutWindow && pendingOwner === memberToken()) {
        closeModal();
        checkoutWindow = null;
      }
      enterChat(sess, state.messages);
    }).catch(function () {});
  }

  /* ── 채팅 렌더 ─────────────────────────────────────────────────────────── */
  function topicLabel(t) { return (D.topics && D.topics[t]) || (D.topics && D.topics.general) || ''; }
  function fmtDate(iso) {
    try {
      var d = new Date(iso);
      if (isNaN(d.getTime())) return '';
      var loc = D.dateLocale || (LANG + '-' + LANG.toUpperCase());
      return new Intl.DateTimeFormat(loc, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(d);
    } catch (e) { return String(iso || '').slice(0, 16); }
  }

  function chatHeadHtml() {
    var s = state.session; if (!s) return '';
    var h = '';
    h += '<div class="c-chat__tags"><span class="c-topic">' + esc(topicLabel(s.topic)) + '</span>';
    h += '<span class="c-remain" id="cRemain">' + esc((D.remainingTpl || '').replace('{n}', String(s.remaining_q)).replace('{max}', String(s.max_q))) + '</span></div>';
    h += '<div class="c-chat__sub"><span class="c-exp" id="cExpire">' + esc((D.expiresTpl || '').replace('{date}', fmtDate(s.expires_at))) + '</span>';
    h += '<span class="c-chat__tools"><button type="button" class="c-printbtn" id="cPrintBtn">' + esc(D.print) + '</button>';
    h += '<button type="button" class="c-newbtn" id="cNewBtn">' + esc(D.newSession) + '</button></span></div>';
    return h;
  }

  function truncLabel(s, maxLatin, maxCjk) {
    var isCjk = (LANG === 'ko' || LANG === 'ja' || LANG === 'zh');
    var n = isCjk ? maxCjk : maxLatin;
    s = String(s === undefined || s === null ? '' : s);
    return s.length > n ? s.slice(0, n - 1) + '…' : s;
  }

  function chartHtml(chart) {
    if (!chart) return '';
    var h = '';
    var scores = chart.scores || [], tl = chart.timeline || [], acts = chart.actions || [];
    if (scores.length) {
      /* 390px 모바일 실측 비율 ≈ 1:1 (viewBox 310 · 글자 13.5~14px → 실제 14px+) */
      var rowH = 46, W = 310, top = 4;
      var H = top + scores.length * rowH + 4;
      h += '<div class="c-chart c-chart--scores" data-chart="scores"><b class="c-chart__t">' + esc(D.chartScoresTitle || '') + '</b>';
      h += '<svg class="c-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(D.chartScoresTitle || '') + '">';
      for (var i = 0; i < scores.length; i++) {
        var y = top + i * rowH, v = Math.max(0, Math.min(100, Math.round(Number(scores[i].value) || 0)));
        var bw = Math.max(6, Math.round(178 * v / 100));
        h += '<text x="0" y="' + (y + 27) + '" class="c-svg__lbl">' + esc(truncLabel(scores[i].label, 17, 7)) + '</text>';
        h += '<rect x="102" y="' + (y + 11) + '" width="178" height="20" rx="10" class="c-svg__track"></rect>';
        h += '<rect x="102" y="' + (y + 11) + '" width="' + bw + '" height="20" rx="10" class="c-svg__bar"></rect>';
        h += '<text x="308" y="' + (y + 27) + '" text-anchor="end" class="c-svg__val">' + v + '</text>';
      }
      h += '</svg></div>';
    }
    if (tl.length) {
      var W2 = 310, H2 = 172, padL = 30, padR = 30, topY = 36, baseY = 128, n = tl.length;
      var pts = [];
      for (var j = 0; j < n; j++) {
        var x = n === 1 ? W2 / 2 : padL + (W2 - padL - padR) * j / (n - 1);
        var vv = Math.max(0, Math.min(100, Math.round(Number(tl[j].value) || 0)));
        pts.push([x, topY + (baseY - topY) * (1 - vv / 100), vv]);
      }
      var poly = pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ');
      h += '<div class="c-chart c-chart--timeline" data-chart="timeline"><b class="c-chart__t">' + esc(D.chartTimelineTitle || '') + '</b>';
      h += '<svg class="c-svg" viewBox="0 0 ' + W2 + ' ' + H2 + '" role="img" aria-label="' + esc(D.chartTimelineTitle || '') + '">';
      h += '<line x1="' + padL + '" y1="' + baseY + '" x2="' + (W2 - padR) + '" y2="' + baseY + '" class="c-svg__axis"></line>';
      if (pts.length > 1) h += '<polyline points="' + poly + '" class="c-svg__line"></polyline>';
      for (var k = 0; k < pts.length; k++) {
        h += '<circle cx="' + pts[k][0].toFixed(1) + '" cy="' + pts[k][1].toFixed(1) + '" r="5.5" class="c-svg__dot"></circle>';
        h += '<text x="' + pts[k][0].toFixed(1) + '" y="' + (pts[k][1] - 11).toFixed(1) + '" text-anchor="middle" class="c-svg__val">' + pts[k][2] + '</text>';
        h += '<text x="' + pts[k][0].toFixed(1) + '" y="' + (baseY + 22) + '" text-anchor="middle" class="c-svg__lbl">' + esc(truncLabel(tl[k].label, 13, 5)) + '</text>';
      }
      h += '</svg></div>';
    }
    if (acts.length) {
      h += '<div class="c-chart c-chart--actions" data-chart="actions"><b class="c-chart__t">' + esc(D.chartActionsTitle || '') + '</b>';
      h += '<table class="c-acttable"><thead><tr><th scope="col">' + esc(D.chartWhenCol || '') + '</th><th scope="col">' + esc(D.chartWhatCol || '') + '</th></tr></thead><tbody>';
      for (var a = 0; a < acts.length; a++) h += '<tr><td>' + esc(acts[a].when || '') + '</td><td>' + esc(acts[a].what || '') + '</td></tr>';
      h += '</tbody></table></div>';
    }
    return h ? '<div class="c-charts">' + h + '</div>' : '';
  }

  function msgHtml(m) {
    if (m.role === 'user') {
      return '<div class="c-msg c-msg--user" data-mid="' + esc(m.id || '') + '"><span class="c-who">' + esc(D.youLabel) + '</span><div class="c-bubble">' + esc(m.content).replace(/\n/g, '<br>') + '</div></div>';
    }
    var h = '<div class="c-msg c-msg--ai" data-mid="' + esc(m.id || '') + '"><span class="c-who">🔮 ' + esc(D.aiLabel) + '</span>';
    h += '<div class="c-bubble"><div class="c-prose">' + esc(m.content).replace(/\n/g, '<br>') + '</div>';
    if (m.chart) h += chartHtml(m.chart);
    if (m.id) h += '<div class="c-actions"><button type="button" class="c-tts" data-tts="' + esc(String(m.id)) + '">' + esc(D.ttsBtn) + '</button></div>';
    h += '</div></div>';
    return h;
  }

  function welcomeHtml() {
    return '<div class="c-msg c-msg--ai c-msg--welcome"><span class="c-who">🔮 ' + esc(D.aiLabel) + '</span><div class="c-bubble"><div class="c-prose">' + esc(D.welcome || '') + '</div></div></div>';
  }

  function saveBarHtml(after) {
    if (memberToken()) return '';
    var id = after ? 'cSaveBarAfter' : 'cSaveBar';
    return '<div class="c-savebar" id="' + id + '"><span class="c-savebar__t">' + esc(D.saveBar) + '</span><button type="button" class="c-savebar__btn" data-save-login="1">' + esc(D.saveBarBtn) + '</button></div>';
  }

  function renderMessages() {
    var box = $('#cMsgs'); if (!box) return;
    var h = '';
    if (!state.messages.length) h += welcomeHtml();
    for (var i = 0; i < state.messages.length; i++) h += msgHtml(state.messages[i]);
    h += saveBarHtml(true);
    box.innerHTML = h;
    bindMessageEvents(box);
    scrollBottom();
  }
  function bindMessageEvents(box) {
    $$('[data-tts]', box).forEach(function (b) {
      if (b.__bound) return; b.__bound = 1;
      b.addEventListener('click', function () { onTtsClick(b, b.getAttribute('data-tts')); });
    });
    $$('[data-save-login]', box).forEach(function (b) {
      if (b.__bound) return; b.__bound = 1;
      b.addEventListener('click', openLogin);
    });
  }
  function scrollBottom() { try { window.scrollTo({ top: doc.body.scrollHeight, behavior: 'smooth' }); } catch (e) { } }

  function paintChatHead() {
    var head = $('#cChatHead'); if (!head) return;
    head.innerHTML = chatHeadHtml();
    var pb = $('#cPrintBtn'); if (pb) pb.addEventListener('click', doPrint);
    var nb = $('#cNewBtn'); if (nb) nb.addEventListener('click', onNewSession);
    var sb = $('[data-save-login]', head); if (sb) sb.addEventListener('click', openLogin);
  }
  function updateQuotaBadge() {
    var s = state.session; if (!s) return;
    var el = $('#cRemain');
    if (el) el.textContent = String(D.remainingTpl || '').replace('{n}', String(s.remaining_q)).replace('{max}', String(s.max_q));
    var ex = $('#cExpire'); if (ex) ex.textContent = String(D.expiresTpl || '').replace('{date}', fmtDate(s.expires_at));
  }

  /* ---------- 상담 전 확인 카드 (질문 차감 0회) ---------- */
  var K_PRE = 'korenart_consult_prefill_v1_'+LANG;
  function preStore() { return jget(K_PRE) || {}; }
  function preDone(sid) { var m = preStore(); return !!(sid && m[sid]); }
  function markPreDone(sid) { if (!sid) return; var m = preStore(); m[sid] = Date.now(); try { var ks = Object.keys(m); if (ks.length > 30) { ks.sort(function (a, b) { return m[a] - m[b]; }); delete m[ks[0]]; } } catch (e) { } jset(K_PRE, m); }
  function showPreCard(sess, forNext) {
    var card = $('#cPreCard'); if (!card) return;
    var goBtn = $('#cPreConfirm');
    if (goBtn) goBtn.textContent = forNext ? (goBtn.getAttribute('data-lbl-next') || '') : (D.preConfirm || '');
    card.hidden = false;
    try { doc.body.classList.add('c-pre-open'); } catch (e0) { }
    var msgs = $('#cMsgs'); if (msgs) msgs.style.display = 'none';
    var row = $('#cInputRow'); if (row) row.style.display = 'none';
    var vb = $('#cVoiceBar'); if (vb) vb.style.display = 'none';
    var im = doc.querySelector('.c-inputmeta'); if (im) im.style.display = 'none';
    setInputEnabled(false);
    try { card.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { }
  }
  function hidePreCard() {
    var card = $('#cPreCard'); if (card) card.hidden = true;
    try { doc.body.classList.remove('c-pre-open'); } catch (e0) { }
    var msgs = $('#cMsgs'); if (msgs) msgs.style.display = '';
    var row = $('#cInputRow'); if (row) row.style.display = '';
    var vb2 = $('#cVoiceBar'); if (vb2) vb2.style.display = '';
    var im = doc.querySelector('.c-inputmeta'); if (im) im.style.display = '';
  }
  function confirmPre() {
    var sess = state.session; if (!sess) return;
    var nameEl = $('#cPreName'), dateEl = $('#cPreDate'), errEl = $('#cPreErr');
    var nm = String((nameEl && nameEl.value) || '').trim();
    var dt = String((dateEl && dateEl.value) || '').trim();
    if (!dt || !dateEl.checkValidity()) { if (errEl) { errEl.hidden = false; errEl.textContent = D.preNeed || ''; } try { (nm ? dateEl : nameEl).focus(); } catch (e) { } return; }
    if (errEl) errEl.hidden = true;
    var tSel = $('#cPreTarget'); var tv = tSel ? tSel.value : 'me';
    var tl = tv === 'fam' ? D.preTargetFam : (tv === 'friend' ? D.preTargetFriend : D.preTargetMe);
    var calSel = $('#cPreCal'); var cv = calSel ? calSel.value : 'solar';
    var cl = cv === 'lunar' ? (D.preLunar || 'Lunar') : (D.preSolar || 'Solar');
    var timeEl = $('#cPreTime'), unkEl = $('#cPreTimeUnk');
    var tm = (unkEl && unkEl.checked) ? (D.preTimeUnknownTxt || '') : (String((timeEl && timeEl.value) || '') || (D.preTimeUnknownTxt || ''));
    var plEl = $('#cPrePlace'); var pl = String((plEl && plEl.value) || '').trim() || (D.preTimeUnknownTxt || '');
    nm=nm||tl;var msg = String(D.preMsgTpl || '{t} {n} {d} {c} {tm} {p}')
      .replace('{t}', tl || '').replace('{n}', nm).replace('{d}', dt).replace('{c}', cl || '').replace('{tm}', tm).replace('{p}', pl);
    if(state.busy || !(sess.remaining_q>0))return;
    var parts=dt.split('-').map(Number),time=unkEl&&unkEl.checked?'':timeEl&&timeEl.value||'',city=plEl&&plEl.value||'';
    var input={y:parts[0],m:parts[1],d:parts[2],hour:time?+time.split(':')[0]:null,minute:time?+time.split(':')[1]:0,calendar:cv,tz:offsetAt(dt,time,city)};
    if(input.tz===null){errEl.hidden=false;errEl.textContent=({en:'Select a time zone for the place of birth.',de:'Wählen Sie die Zeitzone des Geburtsorts.',fr:'Choisissez le fuseau horaire du lieu de naissance.',es:'Elige la zona horaria del lugar de nacimiento.'})[LANG];return;}
    var context=profile(input,city);
    if(!context){dateEl.reportValidity();errEl.hidden=false;errEl.textContent=D.preNeed;return;}
    nextPerson={sid:sess.session_id,info:msg,context:context};badge(nm,dt);
    clearPerson();hidePreCard();setInputEnabled(true);
    $('#cPersonBar').hidden=false;
    $('#cPersonBar').querySelectorAll('[data-person]').forEach(function(el){
      el.setAttribute('aria-pressed',String(el.dataset.person===tv));el.style.background=el.dataset.person===tv?'#dcecff':'white';
    });
    $('#cInput').focus();
  }
  var nextPerson=null, retryId='', retryText='', coolUntil=0;
  var profileText={
    ko:['생년월일로 사주팔자와 별자리, 타로, 수비학을 함께 살펴봐요.','정밀 분석이 적용됐어요!'],
    en:['Enter your date of birth to explore your birth chart, tarot, numerology and BaZi together.','Your reading is ready.'],
    ja:['生年月日から四柱推命・九星気学と占星術、タロット、数秘術を総合的に読み解きます。','鑑定結果を反映しました。'],
    zh:['輸入出生日期，綜合分析八字命理、星座、塔羅與生命靈數。','已套用您的詳細分析。'],
    de:['Mit Ihrem Geburtsdatum verbinden wir Geburtshoroskop, Tarot, Numerologie und BaZi.','Ihre Analyse wurde übernommen.'],
    fr:['Votre date de naissance permet de croiser thème astral, tarot, numérologie et BaZi.','Votre analyse a été intégrée.'],
    es:['Con tu fecha de nacimiento combinamos tu carta natal, el tarot, la numerología y el BaZi.','Se ha incorporado tu análisis.']
  }[LANG];
  function badge(person,date){
    var el=$('#cReadingBadge');if(!el)return;
    el.hidden=false;el.textContent='✅ '+[person,date].filter(Boolean).join(' · ')+' — '+profileText[1];
  }
  function profile(input,place){
    var c=window.FortuneEngine.computePillars(input);
    if(!c.ok)return null;
    var d=c.solar, n=String(d.y)+String(d.m)+String(d.d);
    while(n.length>1&&!['11','22','33'].includes(n))n=String(Array.from(n).reduce(function(a,b){return a+Number(b)},0));
    var sign=(d.m-1+(d.d>=[20,19,21,20,21,21,23,23,23,23,22,22][d.m-1]?1:0))%12;
    return JSON.stringify({lang:LANG,solar:d,timeUnknown:c.unknownTime,tz:input.tz,place:place,pillars:c.pillars,lifePath:n,sunSignIndexFromCapricorn:sign}).slice(0,1500);
  }
  function offsetAt(date,time,place){
    var fallback=LANG==='zh'?8:9;
    if(!/^(en|fr|de|es)$/.test(LANG))return fallback;
    var key=place.trim().toLowerCase().replace(/ /g,'_');
    key=({'münchen':'berlin','hamburg':'berlin','frankfurt':'berlin','lyon':'paris','marseille':'paris','barcelona':'madrid','sevilla':'madrid','toronto':'toronto','boston':'new_york','san_francisco':'los_angeles','washington':'new_york','miami':'new_york','chicago':'chicago','seattle':'los_angeles','mexico_city':'mexico_city','ciudad_de_méxico':'mexico_city'})[key]||key;
    var zone=(Intl.supportedValuesOf?Intl.supportedValuesOf('timeZone'):[]).find(function(z){return z.toLowerCase()===key||z.toLowerCase().endsWith('/'+key);});
    if(!zone&&key)return null;
    var local=Date.parse(date+'T'+(time||'12:00')+'Z'), stamp=local;
    var fmt=new Intl.DateTimeFormat('en-GB',{timeZone:zone||Intl.DateTimeFormat().resolvedOptions().timeZone,timeZoneName:'longOffset'});
    for(var i=0;i<3;i++){var m=fmt.formatToParts(stamp).find(function(v){return v.type==='timeZoneName'}).value.match(/([+-])(\d+):(\d+)/);
      var off=m?(m[1]==='-'?-1:1)*(+m[2]+m[3]/60):0;stamp=local-off*3600000;}
    return off;
  }
  function importReading(){
    try{
      var v=JSON.parse(sessionStorage.getItem('kp.reading.'+LANG));
      if(!v||state.messages.length||Date.now()-v.at>1800000||!state.session||nextPerson)return;
      var ctx=profile(v,'');if(!ctx)return;
      var dt=[v.y,String(v.m).padStart(2,'0'),String(v.d).padStart(2,'0')].join('-');
      nextPerson={sid:state.session.session_id,info:[v.name,dt].join(' '),context:ctx};
      badge(v.name,dt);markPreDone(state.session.session_id);sessionStorage.removeItem('kp.reading.'+LANG);
    }catch(_){}
  }
  function clearPerson(){
    ['Name','Date','Place','Time'].forEach(function(key){var el=$('#cPre'+key);if(el){el.value='';el.disabled=false;}});
    if($('#cPreTimeUnk'))$('#cPreTimeUnk').checked=false;
    if($('#cPreCal'))$('#cPreCal').selectedIndex=0;
    if($('#cPreErr'))$('#cPreErr').hidden=true;
  }
  function wirePreCard() {
    var card=$('#cPreCard'),target=$('#cPreTarget');
    if(!card||!target)return;
    var tag=doc.createElement('div');tag.id='cReadingBadge';tag.hidden=true;tag.style.cssText='padding:12px;border-radius:12px;background:#e6f8ee;color:#07542e;font-weight:800';card.before(tag);
    var intro=doc.createElement('p');intro.textContent=profileText[0];card.prepend(intro);
    if(/^(en|de|fr|es)$/.test(LANG)&&$('#cPrePlace')&&Intl.supportedValuesOf){
      var places=doc.createElement('datalist');places.id='cPlaceZones';
      for(var z of Intl.supportedValuesOf('timeZone')){var option=doc.createElement('option');option.value=z;places.appendChild(option);}
      $('#cPrePlace').setAttribute('list',places.id);card.appendChild(places);
    }
    if(LANG==='ja'){
      var era=doc.createElement('select');era.className='c-pre__in';era.id='cEra';
      era.innerHTML='<option value="0">西暦</option><option value="2018">令和</option><option value="1988">平成</option><option value="1925">昭和</option><option value="1911">大正</option>';
      var year=doc.createElement('input');year.type='number';year.min=1;year.placeholder='和暦の年';year.hidden=true;year.className='c-pre__in';
      $('#cPreDate').before(era,year);
      era.onchange=function(){year.hidden=!+era.value;};
      year.oninput=function(){if(+year.value>0)$('#cPreDate').value=(+era.value+Number(year.value))+($('#cPreDate').value.slice(4)||'-01-01');};
    }
    var controls=doc.createElement('div');controls.id='cPersonBar';controls.hidden=true;
    var words=({ko:['다음 질문에 적용','취소','대상을 바꾸면 새 정보가 다음 질문과 함께 전송됩니다. 이전 대화는 그대로 남습니다.'],en:['Use for next question','Cancel','New details are sent with your next question. Earlier messages stay in this chat.'],ja:['次の質問に適用','キャンセル','新しい情報は次の質問と一緒に送信されます。以前の会話は残ります。'],zh:['套用至下一個問題','取消','新資料會隨下一個問題送出，先前的對話會保留。'],de:['Für die nächste Frage übernehmen','Abbrechen','Die neuen Angaben werden mit Ihrer nächsten Frage gesendet. Der bisherige Verlauf bleibt erhalten.'],fr:['Utiliser pour la prochaine question','Annuler','Les nouvelles informations seront envoyées avec votre prochaine question. Les échanges précédents restent visibles.'],es:['Aplicar a la próxima pregunta','Cancelar','Los nuevos datos se enviarán con tu próxima pregunta. Los mensajes anteriores seguirán visibles.']})[LANG];
    var note=doc.createElement('p');note.textContent=words[2];controls.appendChild(note);
    Array.from(target.options).forEach(function(opt){
      var button=doc.createElement('button');button.type='button';button.textContent=opt.text;button.dataset.person=opt.value;
      button.style.cssText='min-height:44px;padding:6px 12px;margin:3px;border:1px solid #10368b;border-radius:12px;color:#10368b;background:white';
      button.onclick=function(){if(state.busy||!state.session||state.session.remaining_q<=0)return;clearPerson();target.value=opt.value;controls.hidden=true;cancel.hidden=false;showPreCard(state.session,true);};
      controls.appendChild(button);
    });
    card.before(controls);
    var cancel=doc.createElement('button');cancel.type='button';cancel.textContent=words[1];cancel.className='c-pre__edit';cancel.id='cCancelPerson';
    cancel.onclick=function(){clearPerson();hidePreCard();controls.hidden=false;setInputEnabled(true);};
    card.appendChild(cancel);target.addEventListener('change',clearPerson);
    var b = $('#cPreConfirm'); if (b) { b.setAttribute('data-lbl-next', words[0] || ''); b.textContent = D.preConfirm || words[0] || ''; b.addEventListener('click', confirmPre); }
    var e = $('#cPreEdit'); if (e) e.addEventListener('click', function () { var n = $('#cPreName'); if (n) { try { n.focus(); } catch (x) { } } });
    var u = $('#cPreTimeUnk'); if (u) u.addEventListener('change', function () { var t = $('#cPreTime'); if (t) t.disabled = !!u.checked; });
  }

  function enterChat(sess, messages) {
    state.session = sess;
    state.messages = messages || [];
    var chat = $('#cChat'); if (chat) chat.hidden = false;
    var startBtn = $('#cStartBtn'); if (startBtn) startBtn.textContent = D.ctaResume || D.ctaStart;
    paintChatHead();
    renderMessages();
    updateQuotaBadge();
    var notice = $('#cNotice');
    var expired = !!sess.expired || sess.status === 'expired' || (Date.parse(sess.expires_at) || 0) <= Date.now();
    if (notice) {
      if (expired) { notice.hidden = false; notice.textContent = D.expiredMsg; }
      else if ((Number(sess.remaining_q) || 0) <= 0) { notice.hidden = false; notice.textContent = D.spentAll; }
      else if (state.messages.length === 0 && !expired) { notice.hidden = true; }
      else notice.hidden = true;
    }
    importReading();var needPre = (!expired) && ((Number(sess.remaining_q) || 0) > 0) && (state.messages.length === 0) && !preDone(sess.session_id);
    $('#cPersonBar').hidden=!!(needPre||expired||!(sess.remaining_q>0));
    $('#cCancelPerson').hidden=!!needPre;
    if (needPre) { showPreCard(sess); }
    else { hidePreCard(); setInputEnabled(!expired && (Number(sess.remaining_q) || 0) > 0 && !state.busy); if (!expired && (Number(sess.remaining_q) || 0) > 0) showMicCoachOnce(); }
    try { if (chat) chat.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { }
  }
  function setInputEnabled(on) {
    var inp = $('#cInput'), send = $('#cSend'), mic = $('#cMic'), done = $('#cMicDone');
    if (inp) inp.disabled = !on;
    if (send) send.disabled = !on;
    if (mic) mic.disabled = !on;
    if (done) done.disabled = !on;
  }

  /* ── 보내기 + SSE 스트리밍 ─────────────────────────────────────────────── */
  function onSendClick() {
    if (state.busy || !state.session) return;
    var inp = $('#cInput'); if (!inp) return;
    var text = String(inp.value || '').trim();
    if (!text) { inp.focus(); return; }
    if ((Number(state.session.remaining_q) || 0) <= 0) return;
    inp.value = '';
    state.autoTts = false;   /* 타자 입력 전송은 자동 TTS 없음 — 음성 [■ 다 말했어요] 전송만 자동 읽기 */
    sendMessage(text);
  }

  function sendMessage(text) {
    if(state.busy||Date.now()<coolUntil){if(!state.busy)$('#cInput').value=text;return;}
    var person=nextPerson;
    if(nextPerson&&state.session&&nextPerson.sid===state.session.session_id){
      text=nextPerson.info+'\n'+text;
      /* Retain the profile until the session or person changes. */
    }
    var wantTts = !!state.autoTts; state.autoTts = false;   /* #71719 — 음성 질문이면 답변 완료 시 자동으로 🔊 TTS 읽기 */
    state.busy = true; setInputEnabled(false);
    var box = $('#cMsgs');
    var umsg = { id: 0, role: 'user', content: text };
    state.messages.push(umsg);
    /* 사용자 말풍선 추가 */
    var uWrap = doc.createElement('div');
    uWrap.innerHTML = msgHtml(umsg);
    var uNode = uWrap.firstChild;
    var savebar = $('#cSaveBarAfter', box);
    if (savebar) box.insertBefore(uNode, savebar); else box.appendChild(uNode);
    /* AI 스트리밍 말풍선 */
    var aWrap = doc.createElement('div');
    aWrap.innerHTML = '<div class="c-msg c-msg--ai c-msg--live"><span class="c-who">🔮 ' + esc(D.aiLabel) + '</span><div class="c-bubble"><div class="c-prose" id="cLiveProse"></div><p class="c-typing" id="cTyping">' + esc(D.typing) + '</p></div></div>';
    var aNode = aWrap.firstChild;
    if (savebar) box.insertBefore(aNode, savebar); else box.appendChild(aNode);
    var proseEl = $('#cLiveProse', aNode);
    var typingEl = $('#cTyping', aNode);
    scrollBottom();

    if(retryText!==text||!retryId)retryId=crypto.randomUUID();
    retryText=text;
    var payload = { session_id: state.session.session_id, token: state.session.access_token, message: text, lang:LANG,client_msg_id:retryId,reading_context:person&&person.sid===state.session.session_id?person.context:'' };
    fetch(API + '/api/consult/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({}, payload, {lang:LANG})) })
      .then(function (res) {
        if (!res.ok) {
          return res.text().then(function (t) {
            var j = null; try { j = JSON.parse(t); } catch (e) { }
            var err = new Error('bad'); err.res = { status: res.status, j: j }; throw err;
          });
        }
        var reader = res.body.getReader();
        var td = new TextDecoder();
        var buf = '';
        var finalObj = null;
        function handle(ev) {
          if (ev.type === 'delta') { if (proseEl) proseEl.textContent += ev.text || ''; }
          else if (ev.type === 'reset') { if (proseEl) proseEl.textContent = ''; }
          else if (ev.type === 'done') { finalObj = ev; }
          else if (ev.type === 'error') { finalObj = ev; }
          else if (ev.type === 'meta') { /* keep */ }
        }
        function pump() {
          return reader.read().then(function (r) {
            if (r.done) return null;
            buf += td.decode(r.value, { stream: true });
            var idx;
            while ((idx = buf.indexOf('\n')) >= 0) {
              var line = buf.slice(0, idx).trim(); buf = buf.slice(idx + 1);
              if (line.indexOf('data:') === 0) {
                var p = line.slice(5).trim(); if (!p) continue;
                var o = null; try { o = JSON.parse(p); } catch (e) { }
                if (o) handle(o);
              }
            }
            return pump();
          });
        }
        return pump().then(function () { return finalObj; });
      })
      .then(function (fin) {
        state.busy = false;
        if (typingEl) typingEl.remove();
        if (!fin) { showChatNotice(D.errGeneric); setInputEnabled(true); try { restoreSession(); } catch (eR) { } return; }   /* 2026-12-24 (#70116) 스트림이 done 없이 끊기면 서버 차감분을 재동기화 */
        if (fin.type === 'error') {
          aNode.remove();
          /* 2026-12-24 (#70116) — ':last-of-type' 는 뒤따르는 div(저장바 등) 때문에 매치되지 않아 실패 말풍선이 남았다 → 마지막 .c-msg--user 를 직접 찾는다 */
          var uNodes2 = box.querySelectorAll('.c-msg--user'); if (uNodes2.length) uNodes2[uNodes2.length - 1].remove();
          state.messages.pop();
          showChatNotice(fin.message || D.errUpstream);
          setInputEnabled(true);
          return;
        }
        /* done */ retryId=retryText="";coolUntil=Date.now()+3000;
        var s = state.session;
        s.used_q = Number(fin.used_q) || (Number(s.used_q) + 1);
        s.remaining_q = (fin.remaining_q !== undefined && fin.remaining_q !== null) ? Number(fin.remaining_q) : Math.max(0, Number(s.max_q) - s.used_q);
        var amsg = { id: fin.message_id || 0, role: 'assistant', content: proseEl ? proseEl.textContent : '', chart: fin.chart || null };
        state.messages.push(amsg);
        var tmp = doc.createElement('div'); tmp.innerHTML = msgHtml(amsg);
        var newNode = tmp.firstChild;
        aNode.parentNode.replaceChild(newNode, aNode);
        bindMessageEvents(newNode.parentNode);
        if (wantTts) { /* #71719 — [■ 다 말했어요] 로 보낸 질문은 답변이 나오는 즉시 친절한 음성(TTS)으로 읽어 준다 */
          var tb = newNode.querySelector ? newNode.querySelector('.c-tts') : null;
          if (tb) { try { onTtsClick(tb, tb.getAttribute('data-tts')); } catch (eT) { } }
        }
        /* 보관함 저장 안내 바 — 로그인 안 했으면 답변 뒤에도 표시 */
        var sb = $('#cSaveBarAfter'); if (sb) { sb.remove(); }
        var box2 = $('#cMsgs');
        var sb2 = doc.createElement('div'); sb2.innerHTML = saveBarHtml(true); var sbNode = sb2.firstChild;
        if (sbNode) { box2.appendChild(sbNode); bindMessageEvents(box2); }
        updateQuotaBadge();
        try{window.korenPet&&window.korenPet.react('ai_consult');}catch(e){} /*W9PET:ai_consult*/
        var notice = $('#cNotice');
        if (notice) {
          if ((Number(s.remaining_q) || 0) <= 0) { notice.hidden = false; notice.textContent = D.spentAll; setInputEnabled(false); }
          else setInputEnabled(true);
        }
        scrollBottom();
      })
      .catch(function (err) {
        state.busy = false;
        if (typingEl) typingEl.remove();
        aNode.remove();
        if (err && err.res) {
          var uNodes3 = box.querySelectorAll('.c-msg--user'); if (uNodes3.length) uNodes3[uNodes3.length - 1].remove();
          if (state.messages.length) state.messages.pop();
          showChatNotice(errMsgFrom(err.res));
          if (err.res.status === 410) { state.session.expired = true; state.session.status = 'expired'; setInputEnabled(false); }
          else if (err.res.status === 409) { state.session.remaining_q = 0; setInputEnabled(false); }
          else setInputEnabled(true);
        } else {
          showChatNotice(D.errGeneric);
          setInputEnabled(true);
          if (localConsultSession()) restoreSession();
        }
      });
  }
  function showChatNotice(msg) {
    var n = $('#cNotice'); if (!n) return;
    n.hidden = false; n.textContent = msg || '';
  }

  /* ── TTS: 🔊 핵심 요약 듣기 ─────────────────────────────────────────────── */
  function onTtsClick(btn, mid) {
    var id = parseInt(mid, 10) || 0;
    if (!id || !state.session) return;
    if (state.currentAudio && state.currentTtsBtn === btn && !state.currentAudio.paused) {
      try { state.currentAudio.pause(); } catch (e) { }
      btn.textContent = D.ttsBtn; state.currentTtsBtn = null; state.currentAudio = null; return;
    }
    if (state.currentAudio) { try { state.currentAudio.pause(); } catch (e2) { } if (state.currentTtsBtn) state.currentTtsBtn.textContent = D.ttsBtn; }
    var cached = state.audioCache[id];
    if (cached) { playAudio(btn, cached); return; }
    btn.disabled = true; btn.textContent = D.ttsLoading;
    fetch(API + '/api/consult/tts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ session_id: state.session.session_id, token: state.session.access_token, message_id: id, lang: LANG }) })
      .then(function (res) {
        if (!res.ok) throw new Error('tts ' + res.status);
        return res.blob();
      })
      .then(function (blob) {
        var url = URL.createObjectURL(blob);
        state.audioCache[id] = url;
        btn.disabled = false;
        playAudio(btn, url);
      })
      .catch(function () {
        btn.disabled = false; btn.textContent = D.ttsBtn;
        showChatNotice(D.ttsError);
      });
  }
  function stopConsultAudio() {
    if (state.currentAudio) state.currentAudio.pause();
    if (state.currentTtsBtn) state.currentTtsBtn.textContent = D.ttsBtn;
    state.currentAudio = state.currentTtsBtn = null;
  }
  g.addEventListener('pagehide',stopConsultAudio);
  doc.addEventListener('visibilitychange',function(){ if(doc.hidden)stopConsultAudio(); });
  function playAudio(btn, url) {
    if (doc.hidden || !btn.isConnected) {btn.textContent=D.ttsBtn;return;}
    try {
      var a = new Audio(url);
      state.currentAudio = a; state.currentTtsBtn = btn;
      btn.textContent = D.ttsPlaying;
      a.onended = function () { try { btn.textContent = D.ttsBtn; } catch (e) { } if (state.currentAudio === a) { state.currentAudio = null; state.currentTtsBtn = null; } };
      a.play().catch(function () { btn.textContent = D.ttsBtn; });
    } catch (e) { btn.textContent = D.ttsBtn; }
  }

  /* ── 마이크 (2026-12-24 · #71703·#71711·#71719 — 어르신용 대형 고대비 버튼) ─────────
     · "꾹 누르지 말고 딱 한 번만 톡!" → 손 떼고 천천히 생각하며 말씀 (연속 듣기)
     · continuous=true + 브라우저가 침묵으로 자동 종료(onend)해도 내부 재시작으로 이어 붙임 (3초 침묵 자동 종료 절대 금지)
     · 본인이 [■ 다 말했어요] (또는 듣는 중 큰 마이크 버튼)을 누를 때만 종료 → 누르는 즉시 질문 전송 + AI 답변 자동 TTS 읽기
     · 질문 1회당 안전 상한 = MIC_MAX_SEC(5분, 가격표 "질문 1회당 최대 5분"과 동일) — 상한에 닿으면 그때까지 말한 내용으로 전송 */
  var mic = { rec: null, timer: null, t0: 0, base: '', active: false, finalText: '', interim: '', restartT: null };
  var K_MIC_COACH = ('korenart_consult_mic_coach_v1' + (LANG === 'ko' ? '' : '_' + LANG));

  function syncMicInput() {
    var inp = $('#cInput');
    if (inp) inp.value = (mic.base ? mic.base + ' ' : '') + (mic.finalText + mic.interim);
  }
  function micCoachSeen() { return ls(K_MIC_COACH) === '1'; }
  function showMicCoachOnce() {
    if (micCoachSeen()) return;
    var c = $('#cMicCoach'); if (c) c.hidden = false;
    try { lset(K_MIC_COACH, '1'); } catch (e) { }
  }
  function hideMicCoach() { var c = $('#cMicCoach'); if (c) c.hidden = true; }
  function paintMic(on) {
    state.micOn = !!on;
    var btn = $('#cMic'), txt = $('#cMicTxt'), done = $('#cMicDone');
    if (btn) { btn.classList.toggle('is-on', !!on); btn.setAttribute('aria-pressed', on ? 'true' : 'false'); }
    if (txt) txt.textContent = on ? (D.listening || D.mic || '') : (D.mic || '');
    if (done) done.hidden = !on;
  }
  function onMicClick() {
    if (mic.active) { onMicDoneClick(); return; }   /* 듣는 중 큰 버튼을 다시 누르면 = [■ 다 말했어요] 와 동일하게 즉시 전송 */
    startMic();
  }
  function onMicDoneClick() { finishVoice(true); }
  function startMic() {
    if (state.busy || !state.session) return;
    if ((Number(state.session.remaining_q) || 0) <= 0) return;
    var SR = g.SpeechRecognition || g.webkitSpeechRecognition;
    if (!SR) { showMicStat(D.micUnsupported, true); return; }
    var inp = $('#cInput');
    mic.base = inp ? String(inp.value || '') : '';
    mic.finalText = ''; mic.interim = '';
    mic.t0 = Date.now(); mic.active = true;
    hideMicCoach();
    paintMic(true);
    showMicStat(D.listeningFull || D.listening, false);
    tickMic();
    startRecog();
    if (mic.timer) clearInterval(mic.timer);
    mic.timer = setInterval(function () {
      if (!mic.active) return;
      tickMic();
      if (Date.now() - mic.t0 >= MIC_MAX_SEC * 1000) finishVoice(true);   /* 안전 상한 — 그때까지 말한 내용으로 전송 */
    }, 500);
  }
  function startRecog() {
    if (!mic.active) return;
    var SR = g.SpeechRecognition || g.webkitSpeechRecognition;
    if (!SR) return;
    try {
      var rec = new SR();
      rec.lang = D.sttLang || ({ ko: 'ko-KR', en: 'en-US', ja: 'ja-JP', zh: 'zh-TW', de: 'de-DE', fr: 'fr-FR', es: 'es-ES' })[LANG] || 'en-US';
      rec.continuous = true;
      rec.interimResults = true;
      rec.maxAlternatives = 1;
      rec.onresult = function (ev) {
        if (!mic.active) return;
        var interim = '';
        for (var i = ev.resultIndex; i < ev.results.length; i++) {
          var r = ev.results[i];
          if (r.isFinal) mic.finalText += r[0].transcript;
          else interim += r[0].transcript;
        }
        mic.interim = interim;
        syncMicInput();
      };
      rec.onerror = function (ev) {
        var er = ev && ev.error;
        if (er === 'not-allowed' || er === 'service-not-allowed') {
          mic.active = false; stopMicEngine(); paintMic(false);
          showMicStat(D.micUnsupported, true);
        }
        /* 'no-speech' · 'aborted' · 'network' 은 onend → 내부 재시작으로 이어 붙인다 */
      };
      rec.onend = function () {
        if (!mic.active || mic.rec !== rec) return;
        mic.rec = null;
        /* 브라우저가 침묵으로 자동 종료해도 사용자가 [■ 다 말했어요] 를 누르기 전에는 절대 끝내지 않는다 */
        mic.restartT = setTimeout(function () { mic.restartT = null; if (mic.active) startRecog(); }, 120);
      };
      mic.rec = rec;
      rec.start();
    } catch (e) {
      mic.active = false; paintMic(false);
      showMicStat(D.micUnsupported, true);
    }
  }
  function stopMicEngine() {
    if (mic.restartT) { clearTimeout(mic.restartT); mic.restartT = null; }
    if (mic.rec) { var r = mic.rec; mic.rec = null; try { r.onend = null; r.onresult = null; r.onerror = null; r.stop(); } catch (e) { } }
  }
  function tickMic() {
    var el = $('#cMicStat'); if (!el) return;
    var sec = Math.max(0, Math.floor((Date.now() - mic.t0) / 1000));
    var m = Math.floor(sec / 60), s = sec % 60;
    var lim = Math.floor(MIC_MAX_SEC / 60);
    el.textContent = '🎤 ' + (D.listeningFull || D.listening) + ' ' + m + ':' + (s < 10 ? '0' : '') + s + ' / ' + lim + ':00 (' + (D.timerLabel || '') + ')';
  }
  function finishVoice(autoSend) {
    if (!mic.active) return false;
    mic.active = false;
    if (mic.timer) { clearInterval(mic.timer); mic.timer = null; }
    var inp = $('#cInput');
    var text = inp ? String(inp.value || '').trim() : '';
    stopMicEngine();
    paintMic(false);
    var el = $('#cMicStat'); if (el) { el.hidden = true; el.textContent = ''; el.classList.remove('is-err'); }
    if (!autoSend) return false;
    if (!text) { showMicStat(D.micEmpty || D.errEmpty || '', true); return false; }
    if (state.busy || !state.session) return false;
    if ((Number(state.session.remaining_q) || 0) <= 0) return false;
    inp.value = '';
    state.autoTts = true;   /* 질문 전송 즉시 AI 분석 → 답변이 나오면 친절한 음성(TTS)으로 자동 읽기 (#71719) */
    sendMessage(text);
    return true;
  }
  function showMicStat(msg, isErr) {
    var el = $('#cMicStat'); if (!el) return;
    el.hidden = false; el.textContent = msg || '';
    el.classList.toggle('is-err', !!isErr);
  }

  /* ── A4 인쇄 / PDF ─────────────────────────────────────────────────────── */
  function buildPrint() {
    var box = $('#consultPrint'); if (!box) return;
    var s = state.session || {};
    var h = '';
    h += '<div class="p-head"><div class="p-brand">' + esc(D.brand || '') + ' · ' + esc(D.printTitle || '') + '</div>';
    h += '<h1 class="p-title">' + esc(D.heroTitle || D.aiLabel || '') + '</h1>';
    h += '<div class="p-meta">' + esc(topicLabel(s.topic)) + ' · ' + esc(fmtDate(new Date().toISOString())) + (s.expires_at ? ' · ' + esc((D.expiresTpl || '').replace('{date}', fmtDate(s.expires_at))) : '') + '</div></div>';
    for (var i = 0; i < state.messages.length; i++) {
      var m = state.messages[i];
      if (m.role === 'user') {
        h += '<div class="p-msg p-msg--user"><b>' + esc(D.youLabel) + '</b><p>' + esc(m.content).replace(/\n/g, '<br>') + '</p></div>';
      } else {
        h += '<div class="p-msg p-msg--ai"><b>🔮 ' + esc(D.aiLabel) + '</b><div class="p-prose">' + esc(m.content).replace(/\n/g, '<br>') + '</div>';
        if (m.chart) h += '<div class="p-chart">' + chartHtml(m.chart) + '</div>';
        h += '</div>';
      }
    }
    h += '<div class="p-foot"><span>' + esc(D.printSource || '') + '</span><small>' + esc(D.printKeepNote || '') + '</small></div>';
    box.innerHTML = h;
  }
  function doPrint() { buildPrint(); try { window.print(); } catch (e) { } }

  /* ── 내 상담 보관함 + 이메일 로그인 연결 ───────────────────────────────── */
  function memberToken() { return ls(K_MEMBER_TOKEN); }
  function openLogin() {
    try {
      if (g.KORENART_MASTER_FRAME && typeof g.KORENART_MASTER_FRAME.openAuth === 'function') { g.KORENART_MASTER_FRAME.openAuth(); return; }
    } catch (e) { }
    location.href = '/store/member/' + (LANG === 'ko' ? '' : LANG + '/');
  }
  function libLoginHtml() {
    return '<div class="c-lib-login"><p>' + esc(D.libraryLoginNeeded) + '</p><button type="button" class="c-lib-login__btn" data-save-login="1">' + esc(D.libraryLoginBtn) + '</button></div>';
  }
  function renderLibraryLogin() {
    var body = $('#cLibraryBody'); if (!body) return;
    body.innerHTML = libLoginHtml();
    bindMessageEvents(body);
  }
  function renderLibraryList(list) {
    var body = $('#cLibraryBody'); if (!body) return;
    list = Array.isArray(list) ? list.filter(sameConsultLanguage) : [];
    state._libList = list;
    if (!list.length) { body.innerHTML = '<p class="c-lib-empty">' + esc(D.libraryEmpty) + '</p>'; return; }
    var h = '<ul class="c-lib-list">';
    for (var i = 0; i < list.length; i++) {
      var it = list[i];
      var meta = String(D.libraryCountTpl || '').replace('{n}', String(it.message_count || 0)).replace('{m}', String(it.message_count || 0));
      h += '<li class="c-lib-item" data-sid="' + esc(it.id) + '">';
      h += '<div class="c-lib-item__main"><span class="c-lib-item__date">' + esc(fmtDate(it.created_at)) + '</span><span class="c-lib-item__topic">' + esc(topicLabel(it.topic)) + '</span>' + (it.expired ? '<span class="c-lib-item__state">' + esc(String((D.expiresTpl || '').split('{date}')[0] || '⏳')) + '</span>' : '<span class="c-lib-item__state c-lib-item__state--on">' + esc((D.remainingTpl || '').replace('{n}', String(it.remaining_q)).replace('{max}', String(it.max_q))) + '</span>') + '</div>';
      h += '<p class="c-lib-item__q">' + esc(it.question || '') + '</p>';
      h += '<div class="c-lib-item__foot"><span class="c-lib-item__meta">' + esc(meta) + (it.tts_count ? ' · ' + esc(D.libraryTtsBadge) : '') + '</span>';
      h += '<button type="button" class="c-lib-view" data-view-sid="' + esc(it.id) + '">' + esc(D.libraryView) + '</button></div>';
      h += '</li>';
    }
    h += '</ul>';
    body.innerHTML = h;
    $$('[data-view-sid]', body).forEach(function (b) {
      b.addEventListener('click', function () {
        var sid = b.getAttribute('data-view-sid');
        var item = null;
        for (var k = 0; k < (state._libList || []).length; k++) if (state._libList[k].id === sid) item = state._libList[k];
        if (item) openLibrarySession(item);
      });
    });
  }
  function openLibrarySession(item,resuming) {
    if (!sameConsultLanguage(item)) return;
    var owner=memberToken();
    return apiGet('/api/consult/session/' + encodeURIComponent(item.id), item.access_token).then(function (res) {
      if(!owner || owner!==memberToken())return;
      if(resuming && (res.status!==200||!res.j||!res.j.ok||!sameConsultLanguage(res.j.session)||String(res.j.session.id)!==String(item.id)||res.j.session.expired||res.j.session.status!=='active'||!(res.j.session.remaining_q>0)))throw Error();
      if (res.status !== 200 || !res.j || !res.j.ok) return;
      var s = res.j.session;
      if (!sameConsultLanguage(s) || String(s.id) !== String(item.id)) return;
      var sess = { session_id: s.id, access_token: item.access_token, lang: s.lang, topic: s.topic, max_q: s.max_q, used_q: s.used_q, remaining_q: s.remaining_q, expires_at: s.expires_at, status: s.status, expired: s.expired };
      saveSession({ session_id: sess.session_id, access_token: sess.access_token, lang: sess.lang, topic: sess.topic });
      if(resuming){showAutoErr('');closeModal();}
      enterChat(sess, res.j.messages || []);
    }).catch(function () { if(resuming && owner===memberToken())showAutoErr(D.errGeneric); });
  }
  function loadLibrary() {
    var mt = memberToken();
    if (!mt) { renderLibraryLogin(); return; }
    state.lastMemberToken = mt;
    apiGet('/api/consult/my-sessions?lang='+encodeURIComponent(LANG), mt).then(function (res) {
      if(mt!==memberToken())return;
      if (res.status !== 200 || !res.j || !res.j.ok) { renderLibraryLogin(); return; }
      state.listOwner=mt;renderLibraryList(res.j.sessions || []);renderAutoEntry();
    }).catch(function () { renderLibraryLogin(); });
  }
  function bindCurrentSession() {
    var mt = memberToken(); var s = state.session;
    if (!mt || !s) return;
    apiPost('/api/consult/bind', { session_id: s.session_id, token: s.access_token, member_token: mt }).then(function (res) {
      if (res.status === 200 && res.j && res.j.ok) {
        showChatNotice(D.loginDone);
        loadLibrary();
      }
    }).catch(function () { });
  }
  function onLoggedIn() {
    /* 인라인 저장 바 제거 (이제 이메일 보관함에 저장됨) */
    $$('.c-savebar').forEach(function (el) { el.remove(); });
    bindCurrentSession();
    loadLibrary();
    loadSubCredits();
    fetchPending();
    if (state.session && state.session.session_id) {
      var n = $('#cNotice');
      if (n && n.hidden) { n.hidden = false; n.textContent = D.savedBadge; }
    }
  }
  function watchLogin() {
    state.lastMemberToken = memberToken();
    if (state.loginPoll) clearInterval(state.loginPoll);
    state.loginPoll = setInterval(function () {
      var t = memberToken();
      if (t && t !== state.lastMemberToken) { state.lastMemberToken = t; onLoggedIn(); }
      else if (!t && state.lastMemberToken) { state.lastMemberToken = ''; loadLibrary(); state.subCredits = null; state.subCredErr = ''; renderSubCredits(); state.pending = null; renderAutoEntry(); }
    }, 2500);
    try { window.addEventListener('storage', function (ev) { if (ev && ev.key === K_MEMBER_TOKEN) { var t = memberToken(); if (t && t !== state.lastMemberToken) { state.lastMemberToken = t; onLoggedIn(); } } }); } catch (e) { }
    try { doc.addEventListener('km:member', function () { var t = memberToken(); if (t && t !== state.lastMemberToken) { state.lastMemberToken = t; onLoggedIn(); } }); } catch (e2) { }
  }
  function onNewSession() {
    clearSaved();
    state.session = null; state.messages = [];
    var chat = $('#cChat'); if (chat) chat.hidden = true;
    var sb = $('#cStartBtn'); if (sb) sb.textContent = D.ctaStart + (koPgSoon() ? ' · ' + pgSoonLabel() : '');
    var n = $('#cNotice'); if (n) n.hidden = true;
    openModal();
  }

  /* ── CONSULT-SUBCREDITS-20261224 — 구독 포함 AI 상담 크레딧 (월 1 · 연 15) — Worker 2026-12-24-subconsultcredits-v1 ── */
  function renderSubCredits() {
    var c = state.subCredits || null;
    var html = '';
    if (c && c.subscriber) {
      var n = Number(c.remaining) || 0;
      if (n > 0) {
        html += '<p class="c-subcred__line"><b>' + esc((D.subCredHaveTpl || '').replace('{n}', String(n))) + '</b>';
        html += '<small>' + esc(D.subCredAnnualNote || '') + '</small></p>';
        html += '<button type="button" class="c-subcred__btn" id="cSubRedeemBtn" data-sub-redeem="1">' + esc((D.subCredCtaTpl || '').replace('{n}', String(n))) + '</button>';
      } else {
        html += '<p class="c-subcred__line c-subcred__line--none">' + esc(D.subCredNone || '') + '</p>';
      }
      if (state.subCredErr) html += '<p class="c-subcred__err" role="alert">' + esc(state.subCredErr) + '</p>';
    }
    var box = $('#cSubCred'); if (box) { box.innerHTML = html; box.hidden = !html; }
    var mbox = $('#cSubCredModal');
    if (mbox) {
      var mc = (c && c.subscriber && (Number(c.remaining) || 0) > 0);
      var mh = '';
      if (mc) {
        mh += '<button type="button" class="c-subcred__btn c-subcred__btn--modal" id="cSubRedeemBtn2" data-sub-redeem="1">' + esc((D.subCredCtaTpl || '').replace('{n}', String(Number(c.remaining)))) + '</button>';
        mh += '<p class="c-subcred__hint">' + esc(D.subCredModalHint || '') + '</p>';
      }
      if (state.subCredErr && mc) mh += '<p class="c-subcred__err" role="alert">' + esc(state.subCredErr) + '</p>';
      mbox.innerHTML = mh; mbox.hidden = !mh;
    }
    $$('[data-sub-redeem]').forEach(function (b) { b.addEventListener('click', onSubRedeemClick); });
  }
  function loadSubCredits() {
    var mt = memberToken();
    if (!mt) { state.subCredits = null; state.subCredErr = ''; renderSubCredits(); return; }
    apiGet('/api/consult/credits', mt).then(function (res) {
      if (res.status !== 200 || !res.j || !res.j.ok) { state.subCredits = null; renderSubCredits(); return; }
      state.subCredits = res.j;
      renderSubCredits();
    }).catch(function () { });
  }
  function onSubRedeemClick() {
    var mt = memberToken();
    if (!mt) { openLogin(); return; }
    if (state.subBusy) return;
    state.subBusy = true;
    state.subCredErr = '';
    $$('[data-sub-redeem]').forEach(function (b) { b.disabled = true; });
    apiPost('/api/consult/redeem-sub-credit', { token: mt, lang: LANG, topic: state.topic }).then(function (res) {
      state.subBusy = false;
      $$('[data-sub-redeem]').forEach(function (b) { b.disabled = false; });
      if (res.status !== 200 || !res.j || !res.j.ok) {
        state.subCredErr = errMsgFrom(res);
        renderSubCredits();
        showOrderErr(state.subCredErr);
        return;
      }
      state.subCredErr = '';
      saveSession(res.j);
      if (state.subCredits) {
        var rc = res.j.remaining_credits;
        state.subCredits.remaining = (rc == null) ? Math.max(0, (Number(state.subCredits.remaining) || 0) - 1) : Number(rc);
      }
      closeModal();
      enterChat(res.j, []);
      renderSubCredits();
      loadSubCredits();
    }).catch(function () {
      state.subBusy = false;
      $$('[data-sub-redeem]').forEach(function (b) { b.disabled = false; });
      state.subCredErr = D.errGeneric || '';
      renderSubCredits();
      showOrderErr(state.subCredErr);
    });
  }
  /* == CONSULT-SUBCREDITS-20261224 end == */

  /* ── 부팅 ──────────────────────────────────────────────────────────────── */
  function introAd() {
    var card=doc.getElementById('cCard');
    if (!card || !g.KPInline || !doc.getElementById('consultAdUnit') ||
        memberToken() || state.session || localConsultSession() || location.search || location.hash ||
        g.KPInline.hidden() || (g.KPV15 && g.KPV15.state() !== 'free')) return;
    var node=g.KPInline.mount(card.parentNode,card,'ad','consult-intro');
    if(!node)return;
    node.style.width='calc(100% - 32px)';
    function remove() {
      if(node.__cancelAd)node.__cancelAd();
      node.remove();
      observer.disconnect();
      doc.removeEventListener('km:member',check);
      g.removeEventListener('storage',check);
    }
    function check() {
      if(memberToken() || state.session || localConsultSession() || g.KPInline.hidden() ||
        doc.querySelector('#cChat:not([hidden]),.c-lib-item')) {
        remove();
        return;
      }
      // Keep the pending slot connected until the provider finishes loading.
      node.toggleAttribute('inert', !!doc.querySelector('#cCheckoutModal:not([hidden])'));
    }
    var observer=new MutationObserver(check);
    ['cCheckoutModal','cChat','cLibraryBody'].forEach(function(id){
      var el=doc.getElementById(id);
      if(el)observer.observe(el,{childList:true,attributes:true,attributeFilter:['hidden']});
    });
    doc.addEventListener('km:member',check);
    g.addEventListener('storage',check);
    check();
  }

  function boot() {
    if (!D || !D.heroTitle) return;
    mountShell();
    introAd();
    loadLibrary();
    loadSubCredits();
    watchLogin();
    if (returnOrder) {
      openModal();
      $('#cGuestDetails').open = true;
      $('#cOrderId').value = returnOrder;
      returnOrder = '';
      onOrderSubmit();
      return;
    }
    if (query('paid') === '1') { setTimeout(function () { petSayAutoHint(); if (memberToken()) fetchPending(); }, 700); }
    if (localConsultSession()) { restoreSession(); }
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot);
  else boot();

  g.ConsultApp = { state: state, restore: restoreSession, openModal: openModal, buildPrint: buildPrint, loadSubCredits: loadSubCredits, fetchPending: fetchPending, autoOpen: onAutoOpenClick };
})(window);

