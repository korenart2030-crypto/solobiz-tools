/* 카드 아트(카드 ID → 이모지·그라데이션) + 7개국 동적 메시지 — tools/build_pages.py 생성 */
var KPCODE_CARD_ART = {
 "code_ko_heart": {
  "icon": "💖",
  "c1": "#ff6f91",
  "c2": "#ffc2d4"
 },
 "code_ko_star": {
  "icon": "⭐",
  "c1": "#f7b500",
  "c2": "#ffe7a3"
 },
 "code_en_golf": {
  "icon": "⛳",
  "c1": "#2fbf71",
  "c2": "#b8f2d0"
 },
 "code_en_honey": {
  "icon": "🍯",
  "c1": "#e8a317",
  "c2": "#ffe08a"
 },
 "code_ja_bento": {
  "icon": "🍱",
  "c1": "#ff8c42",
  "c2": "#ffd6a5"
 },
 "code_ja_mochi": {
  "icon": "🍡",
  "c1": "#f26b9b",
  "c2": "#ffd6e5"
 },
 "code_zh_boba": {
  "icon": "🧋",
  "c1": "#8d6e63",
  "c2": "#d7ccc8"
 },
 "code_zh_dumpling": {
  "icon": "🥟",
  "c1": "#f4a261",
  "c2": "#ffe8cc"
 },
 "code_de_stack": {
  "icon": "☕",
  "c1": "#6d4c41",
  "c2": "#e0c3a0"
 },
 "code_de_dice": {
  "icon": "🎲",
  "c1": "#5c6bc0",
  "c2": "#c5cae9"
 },
 "code_fr_cafe": {
  "icon": "🥐",
  "c1": "#c98b4b",
  "c2": "#ffe3bf"
 },
 "code_fr_jelly": {
  "icon": "🍮",
  "c1": "#ef6c9a",
  "c2": "#ffd9e6"
 },
 "code_es_cat": {
  "icon": "🐱",
  "c1": "#ff9f43",
  "c2": "#ffe0b2"
 },
 "code_es_bolt": {
  "icon": "⚡",
  "c1": "#fbc02d",
  "c2": "#fff59d"
 }
};

var TX = {
 "ko": {
  "empty": "비밀 코드를 넣어 주세요.",
  "bad_request": "코드를 정확히 넣어 주세요.",
  "login_required": "로그인하고 받아 주세요.",
  "pin_required": "본인 확인을 마친 계정에서 받을 수 있어요. 로그인 화면에서 본인 확인을 해 주세요.",
  "code_not_found": "그런 코드는 없어요. 영상 끝 3초에 나온 코드를 다시 확인해 주세요.",
  "code_expired": "기간이 끝난 코드예요. 새 영상의 비밀 코드를 확인해 주세요.",
  "code_inactive": "지금은 사용할 수 없는 코드예요.",
  "already_claimed": "이미 받은 코드예요. 내 도감에 카드가 들어 있어요.",
  "rate_limited": "잠깐! 조금 있다가 다시 시도해 주세요.",
  "network": "인터넷 연결을 확인하고 다시 눌러 주세요.",
  "unknown": "잠시 문제가 생겼어요. 조금 뒤 다시 시도해 주세요.",
  "success": "🎉 간식 {n}개와 한정 카드를 받았어요! 내 한정 카드 도감에 추가했어요.",
  "limited": "한정",
  "count": "모은 카드 {n} / {total}",
  "locked": "아직 안 받은 카드",
  "loading": "확인 중…",
  "retry": "다시 해 보기",
  "dexLoading": "도감을 불러오는 중…",
  "dexError": "도감을 불러오지 못했어요. 잠시 뒤 다시 열어 주세요.",
  "loginCta": "로그인하고 이 코드 받기",
  "resume": "로그인 완료! 아래 [코드 받기]만 누르면 바로 받을 수 있어요.",
  "successTotal": "🎉 간식 +{n}개 지급! (현재 보유 간식 총 {total}개)",
  "successPlain": "🎉 간식 +{n}개 지급!",
  "btnPet": "🦴 펫 하우스에서 간식 주기",
  "btnDex": "내 카드 도감 보기"
 },
 "en": {
  "empty": "Please enter the secret code.",
  "bad_request": "Please enter the code exactly as shown.",
  "login_required": "Please sign in to claim your reward.",
  "pin_required": "Please verify your account from the sign-in screen first.",
  "code_not_found": "We cannot find that code. Check the code shown in the last 3 seconds of the video.",
  "code_expired": "This code has expired. Check the secret code in a newer video.",
  "code_inactive": "This code is not available right now.",
  "already_claimed": "You already claimed this code. The card is in your collection.",
  "rate_limited": "Too many tries. Please wait a moment and try again.",
  "network": "Check your internet connection and try again.",
  "unknown": "Something went wrong. Please try again in a moment.",
  "success": "🎉 You got {n} treats and a limited card! Added to your limited card collection.",
  "limited": "LIMITED",
  "count": "Collected {n} / {total}",
  "locked": "Not claimed yet",
  "loading": "Checking…",
  "retry": "Try again",
  "dexLoading": "Loading your collection…",
  "dexError": "Could not load the collection. Please open this page again in a moment.",
  "loginCta": "Sign in and claim this code",
  "resume": "Sign-in complete! Just press [Get my reward] below to claim it right away.",
  "successTotal": "🎉 +{n} treats added! (You now have {total} treats in total)",
  "successPlain": "🎉 +{n} treats added!",
  "btnPet": "🦴 Feed a treat at the Pet House",
  "btnDex": "View my card collection"
 },
 "ja": {
  "empty": "合言葉コードを入力してください。",
  "bad_request": "コードを正しく入力してください。",
  "login_required": "ログインしてから受け取ってください。",
  "pin_required": "本人確認を済ませたアカウントで受け取れます。ログイン画面で本人確認をしてください。",
  "code_not_found": "そのコードは見つかりません。動画の最後3秒のコードをもう一度確認してください。",
  "code_expired": "期限が切れたコードです。新しい動画の合言葉コードを確認してください。",
  "code_inactive": "今は使えないコードです。",
  "already_claimed": "このコードはすでに受け取り済みです。カードは図鑑に入っています。",
  "rate_limited": "少し待ってからもう一度お試しください。",
  "network": "インターネット接続を確認して、もう一度押してください。",
  "unknown": "少し問題が起きました。しばらくしてからもう一度お試しください。",
  "success": "🎉 おやつ {n}個と限定カードを受け取りました！限定カード図鑑に追加しました。",
  "limited": "限定",
  "count": "集めたカード {n} / {total}",
  "locked": "まだ持っていないカード",
  "loading": "確認中…",
  "retry": "もう一度試す",
  "dexLoading": "図鑑を読み込んでいます…",
  "dexError": "図鑑を読み込めませんでした。少し時間をおいてもう一度開いてください。",
  "loginCta": "ログインしてこのコードを受け取る",
  "resume": "ログイン完了！下の［コードを受け取る］を押すだけですぐ受け取れます。",
  "successTotal": "🎉 おやつ +{n}個を付与！（現在の所持おやつ合計 {total}個）",
  "successPlain": "🎉 おやつ +{n}個を付与！",
  "btnPet": "🦴 ペットハウスでおやつをあげる",
  "btnDex": "カード図鑑を見る"
 },
 "zh": {
  "empty": "請輸入秘密代碼。",
  "bad_request": "請正確輸入代碼。",
  "login_required": "請先登入再領取。",
  "pin_required": "完成本人驗證的帳號才能領取。請在登入頁面完成本人驗證。",
  "code_not_found": "找不到這個代碼。請再確認影片最後 3 秒出現的代碼。",
  "code_expired": "這個代碼已過期。請查看新影片的秘密代碼。",
  "code_inactive": "這個代碼目前無法使用。",
  "already_claimed": "這個代碼已經領取過了。卡片已經在你的圖鑑裡。",
  "rate_limited": "請稍等一下再試。",
  "network": "請確認網路連線後再按一次。",
  "unknown": "發生了一點問題。請稍後再試一次。",
  "success": "🎉 已獲得點心 {n} 個和限定卡！已加入你的限定卡圖鑑。",
  "limited": "限定",
  "count": "已收集 {n} / {total}",
  "locked": "尚未領取的卡片",
  "loading": "確認中…",
  "retry": "再試一次",
  "dexLoading": "正在載入圖鑑…",
  "dexError": "無法載入圖鑑，請稍後再重新開啟。",
  "loginCta": "登入並領取這個代碼",
  "resume": "登入完成！只要按下方［領取獎勵］就能立即領取。",
  "successTotal": "🎉 已發放點心 +{n} 個！（目前持有點心共 {total} 個）",
  "successPlain": "🎉 已發放點心 +{n} 個！",
  "btnPet": "🦴 在寵物屋餵點心",
  "btnDex": "查看我的卡片圖鑑"
 },
 "de": {
  "empty": "Bitte gib den Geheimcode ein.",
  "bad_request": "Bitte gib den Code genau wie gezeigt ein.",
  "login_required": "Bitte melde dich an, um deine Belohnung zu holen.",
  "pin_required": "Bitte bestätige zuerst dein Konto auf der Anmeldeseite.",
  "code_not_found": "Diesen Code gibt es nicht. Prüfe noch einmal den Code aus den letzten 3 Sekunden des Videos.",
  "code_expired": "Dieser Code ist abgelaufen. Schau nach dem Geheimcode in einem neueren Video.",
  "code_inactive": "Dieser Code ist gerade nicht verfügbar.",
  "already_claimed": "Diesen Code hast du schon eingelöst. Die Karte ist in deiner Sammlung.",
  "rate_limited": "Zu viele Versuche. Warte kurz und versuch es noch einmal.",
  "network": "Prüfe deine Internetverbindung und drück noch einmal.",
  "unknown": "Da ist etwas schiefgelaufen. Versuch es gleich noch einmal.",
  "success": "🎉 Du hast {n} Leckerli und eine Limited-Karte erhalten! In deiner Sammlung hinzugefügt.",
  "limited": "LIMITED",
  "count": "Gesammelt {n} / {total}",
  "locked": "Noch nicht erhalten",
  "loading": "Wird geprüft…",
  "retry": "Noch einmal",
  "dexLoading": "Sammlung wird geladen…",
  "dexError": "Die Sammlung konnte nicht geladen werden. Öffne die Seite gleich noch einmal.",
  "loginCta": "Anmelden und diesen Code einlösen",
  "resume": "Anmeldung abgeschlossen! Tippe unten nur auf [Code einlösen], dann bekommst du deine Belohnung sofort.",
  "successTotal": "🎉 +{n} Leckerli gutgeschrieben! (Deine Leckerli insgesamt: {total})",
  "successPlain": "🎉 +{n} Leckerli gutgeschrieben!",
  "btnPet": "🦴 Im Pet-Haus ein Leckerli geben",
  "btnDex": "Meine Kartensammlung ansehen"
 },
 "fr": {
  "empty": "Entre le code secret.",
  "bad_request": "Saisis le code exactement comme il est affiché.",
  "login_required": "Connecte-toi pour recevoir ton cadeau.",
  "pin_required": "Vérifie d’abord ton compte depuis la page de connexion.",
  "code_not_found": "Ce code n’existe pas. Vérifie encore le code affiché dans les 3 dernières secondes de la vidéo.",
  "code_expired": "Ce code a expiré. Regarde le code secret d’une nouvelle vidéo.",
  "code_inactive": "Ce code n’est pas disponible pour le moment.",
  "already_claimed": "Tu as déjà utilisé ce code. La carte est dans ta collection.",
  "rate_limited": "Trop d’essais. Patiente un instant puis réessaie.",
  "network": "Vérifie ta connexion Internet puis appuie encore une fois.",
  "unknown": "Un petit souci est arrivé. Réessaie dans un instant.",
  "success": "🎉 Tu as reçu {n} friandises et une carte limitée ! Ajoutée à ta collection.",
  "limited": "LIMITÉE",
  "count": "Obtenues {n} / {total}",
  "locked": "Pas encore obtenue",
  "loading": "Vérification…",
  "retry": "Réessayer",
  "dexLoading": "Chargement de la collection…",
  "dexError": "Impossible de charger la collection. Rouvre la page dans un instant.",
  "loginCta": "Se connecter et recevoir ce code",
  "resume": "Connexion réussie ! Appuie juste sur [Recevoir le cadeau] ci-dessous pour le recevoir tout de suite.",
  "successTotal": "🎉 +{n} friandises créditées ! (Total de tes friandises : {total})",
  "successPlain": "🎉 +{n} friandises créditées !",
  "btnPet": "🦴 Donner une friandise à la Pet House",
  "btnDex": "Voir ma collection de cartes"
 },
 "es": {
  "empty": "Escribe el código secreto.",
  "bad_request": "Escribe el código tal como aparece.",
  "login_required": "Inicia sesión para recibir tu regalo.",
  "pin_required": "Primero confirma tu cuenta desde la pantalla de inicio de sesión.",
  "code_not_found": "No encontramos ese código. Revisa otra vez el código de los últimos 3 segundos del video.",
  "code_expired": "Este código ya venció. Mira el código secreto de un video nuevo.",
  "code_inactive": "Este código no está disponible ahora.",
  "already_claimed": "Ya canjeaste este código. La carta está en tu colección.",
  "rate_limited": "Demasiados intentos. Espera un momento y vuelve a probar.",
  "network": "Revisa tu conexión a Internet y vuelve a pulsar.",
  "unknown": "Algo salió mal. Vuelve a intentarlo en un momento.",
  "success": "🎉 ¡Recibiste {n} golosinas y una carta limitada! Añadida a tu colección.",
  "limited": "LIMITADA",
  "count": "Conseguidas {n} / {total}",
  "locked": "Aún sin conseguir",
  "loading": "Comprobando…",
  "retry": "Probar otra vez",
  "dexLoading": "Cargando la colección…",
  "dexError": "No se pudo cargar la colección. Vuelve a abrir la página en un momento.",
  "loginCta": "Iniciar sesión y canjear este código",
  "resume": "¡Sesión iniciada! Pulsa [Recibir el regalo] abajo y lo recibes al momento.",
  "successTotal": "🎉 ¡+{n} golosinas añadidas! (Total de golosinas que tienes: {total})",
  "successPlain": "🎉 ¡+{n} golosinas añadidas!",
  "btnPet": "🦴 Dar una golosina en la Casa de Mascotas",
  "btnDex": "Ver mi colección de cartas"
 }
};
/* ============================================================================
   code.js — 규칙 ㉜ "영상 비밀 코드" 페이지 동작 (7개국 · 2027-01-02 P0 UX 수리)
   · POST /api/code/redeem {code, lang}  (Authorization: Bearer <member token>)
   · GET  /api/code/collection?lang=xx   (선택 로그인 · 내 한정 카드 도감)
   · GET  /api/pet/snacks?lang=xx        (로그인 · 현재 보유 간식 총개수 remaining)
   · 비로그인 [코드 받기]: 입력 코드를 kp_pending_code_v1 에 저장 + 결과 카드 안에
     [로그인하고 이 코드 받기] 큰 버튼(/store/member/{lang}/?next=/play/code/{lang}/)
   · 로그인 복귀: 저장된 코드 자동 채움 + "로그인 완료!" 안내
   · 문구는 전부 textContent 로만 렌더 (HTML 주입 0) · 저장은 로그인 토큰 읽기만.
   ========================================================================== */
(function () {
  'use strict';
  var API_BASE = (window.KPCODE_API_BASE != null) ? String(window.KPCODE_API_BASE)
    : 'https://korenart-reviews-api.korenart2030.workers.dev/api';
  var TOKEN_KEY = 'korenart_member_token_v1';
  var PENDING_KEY = 'kp_pending_code_v1';
  var lang = String(document.documentElement.getAttribute('lang') || 'ko').toLowerCase().slice(0, 2);
  if (lang === 'zh') lang = 'zh';
  if (!TX[lang]) lang = 'en';
  var T = TX[lang] || TX.en;
  var $ = function (id) { return document.getElementById(id); };
  function ls(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function getToken() { return ls(TOKEN_KEY); }
  function gtagEvent(name, params) {
    try { if (typeof window.gtag === 'function') window.gtag('event', name, params || {}); } catch (e) {}
  }
  function pick(map) {
    if (!map || typeof map !== 'object') return '';
    return map[lang] || map.en || map.ko || map.ja || '';
  }
  function fmtDate(iso) {
    var t = Date.parse(iso);
    if (!isFinite(t)) return '';
    try {
      return new Intl.DateTimeFormat(lang === 'ko' ? 'ko-KR' : lang === 'ja' ? 'ja-JP' : lang === 'zh' ? 'zh-TW' : lang === 'de' ? 'de-DE'
        : lang === 'fr' ? 'fr-FR' : lang === 'es' ? 'es-ES' : 'en-US', { year: 'numeric', month: 'short', day: 'numeric' }).format(new Date(t));
    } catch (e) { return String(iso).slice(0, 10); }
  }
  function normCode(v) { return String(v == null ? '' : v).trim().toUpperCase().replace(/[\s\-_]/g, ''); }
  function loginHref() { return '/store/member/' + lang + '/?next=/play/code/' + lang + '/'; }

  var hasToken = !!getToken();
  var ctaShown = false;
  var form = $('scForm'), input = $('scCode'), submitBtn = $('scSubmit'), resultBox = $('scResult'), peekBox = $('scCardPeek');
  var guestBox = $('scGuest'), loginBtn = $('scLogin'), grid = $('scGrid'), dexMsg = $('scDexMsg'), dexCount = $('scDexCount');

  function clearNode(el) { while (el && el.firstChild) el.removeChild(el.firstChild); }
  function scrollCenter(el) {
    if (!el) return;
    try { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
    catch (e) { try { el.scrollIntoView(); } catch (e2) {} }
  }
  function setResult(kind, text) {
    if (!resultBox) return;
    resultBox.hidden = false;
    resultBox.className = 'sc-result ' + (kind === 'ok' ? 'is-ok' : kind === 'err' ? 'is-err' : 'is-info');
    clearNode(resultBox);
    resultBox.textContent = text;
  }
  function hideResult() {
    ctaShown = false;
    if (resultBox) { resultBox.hidden = true; resultBox.className = 'sc-result'; clearNode(resultBox); }
    if (peekBox) { peekBox.hidden = true; clearNode(peekBox); }
  }
  /* 결과 카드 안에 큰 CTA(로그인) 버튼을 함께 렌더 + 화면 가운데로 스크롤 */
  function showLoginCta(message) {
    if (!resultBox) return;
    resultBox.hidden = false;
    resultBox.className = 'sc-result is-info';
    clearNode(resultBox);
    var p = document.createElement('p');
    p.className = 'sc-result__tx';
    p.textContent = message;
    resultBox.appendChild(p);
    var a = document.createElement('a');
    a.id = 'scResultLogin';
    a.className = 'sc-btn sc-btn--login sc-cta';
    a.href = loginHref();
    a.textContent = T.loginCta;
    a.addEventListener('click', function () { gtagEvent('code_login_click', { lang: lang }); });
    resultBox.appendChild(a);
    ctaShown = true;
    if (guestBox) guestBox.hidden = true;
    scrollCenter(resultBox);
  }
  function updateGuest() {
    if (guestBox) guestBox.hidden = hasToken || ctaShown;
    var dg = $('scDexGuest');
    if (dg) dg.hidden = hasToken;
  }

  /* ── 비로그인 대기 코드(localStorage) ── */
  function savePending(code) {
    var c = normCode(code);
    if (!c) return;
    try { localStorage.setItem(PENDING_KEY, JSON.stringify({ code: c, lang: lang, ts: Date.now() })); } catch (e) {}
  }
  function readPending() {
    var raw = ls(PENDING_KEY);
    if (!raw) return '';
    try {
      var o = JSON.parse(raw);
      if (o && typeof o === 'object') return normCode(o.code || '');
      return normCode(raw);
    } catch (e) { return normCode(raw); }
  }
  function clearPending() { try { localStorage.removeItem(PENDING_KEY); } catch (e) {} }

  function buildArt(card) {
    var art = document.createElement('div');
    art.className = 'sc-card__art';
    var a = (window.KPCODE_CARD_ART && window.KPCODE_CARD_ART[card.card_id]) || null;
    if (a) {
      art.style.setProperty('--c1', a.c1);
      art.style.setProperty('--c2', a.c2);
    }
    var icon = document.createElement('span');
    icon.className = 'sc-card__icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = a ? a.icon : '🎁';
    art.appendChild(icon);
    var lim = document.createElement('span');
    lim.className = 'sc-card__lim';
    lim.textContent = T.limited;
    art.appendChild(lim);
    return art;
  }

  function buildCard(card, compact) {
    var el = document.createElement(compact ? 'div' : 'article');
    el.className = 'sc-card ' + (card.claimed ? 'is-claimed' : 'is-locked');
    el.appendChild(buildArt(card));
    if (compact) return el;
    var body = document.createElement('div');
    body.className = 'sc-card__body';
    var name = document.createElement('h3');
    name.className = 'sc-card__name';
    name.textContent = card.claimed ? pick(card.card_name) : T.locked;
    body.appendChild(name);
    if (card.claimed) {
      var fl = document.createElement('p');
      fl.className = 'sc-card__flavor';
      fl.textContent = pick(card.title);
      body.appendChild(fl);
      if (card.code) {
        var chip = document.createElement('span');
        chip.className = 'sc-card__code';
        chip.textContent = card.code;
        body.appendChild(chip);
      }
      if (card.claimed_at) {
        var dt = document.createElement('span');
        dt.className = 'sc-card__date';
        dt.textContent = fmtDate(card.claimed_at);
        body.appendChild(dt);
      }
    }
    el.appendChild(body);
    return el;
  }

  function renderCollection(data) {
    if (!grid) return;
    clearNode(grid);
    var cards = (data && Array.isArray(data.cards)) ? data.cards : [];
    for (var i = 0; i < cards.length; i++) grid.appendChild(buildCard(cards[i], false));
    if (dexCount) dexCount.textContent = T.count.replace('{n}', String(data && data.collected || 0)).replace('{total}', String(data && data.total || cards.length));
    if (dexMsg) { dexMsg.hidden = cards.length > 0; if (!cards.length) dexMsg.textContent = T.dexError; }
    if (data && data.authed) { hasToken = true; updateGuest(); }
  }

  function loadCollection() {
    if (!grid) return;
    if (dexMsg) { dexMsg.hidden = false; dexMsg.textContent = T.loading; }
    var headers = {};
    var tk = getToken();
    if (tk) headers['Authorization'] = 'Bearer ' + tk;
    if (window.fetch) {
      fetch(API_BASE + '/code/collection?lang=' + encodeURIComponent(lang), { headers: headers, cache: 'no-store' })
        .then(function (r) { return r.json().catch(function () { return null; }).then(function (j) { return { r: r, j: j }; }); })
        .then(function (x) {
          if (!x.r.ok || !x.j || !x.j.ok) throw new Error('bad');
          renderCollection(x.j);
        })
        .catch(function () {
          if (dexMsg) {
            dexMsg.hidden = false;
            clearNode(dexMsg);
            dexMsg.appendChild(document.createTextNode(T.dexError + ' '));
            var b = document.createElement('button');
            b.type = 'button';
            b.textContent = T.retry;
            b.addEventListener('click', loadCollection);
            dexMsg.appendChild(b);
          }
        });
    }
  }

  function showPeek(card) {
    if (!peekBox) return;
    clearNode(peekBox);
    peekBox.hidden = false;
    peekBox.appendChild(buildCard(card, false));
  }

  /* 현재 보유 간식 총개수(GET /api/pet/snacks → remaining). 실패하면 null */
  function fetchSnackTotal(tk) {
    if (!tk || !window.fetch) return Promise.resolve(null);
    return fetch(API_BASE + '/pet/snacks?lang=' + encodeURIComponent(lang), { headers: { 'Authorization': 'Bearer ' + tk }, cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json().catch(function () { return null; }) : null; })
      .then(function (j) {
        if (j && j.ok && j.enabled !== false && typeof j.remaining === 'number' && isFinite(j.remaining)) return j.remaining;
        return null;
      })
      .catch(function () { return null; });
  }

  function renderSuccess(n, total, card) {
    if (!resultBox) return;
    resultBox.hidden = false;
    resultBox.className = 'sc-result is-ok';
    clearNode(resultBox);
    var hasTotal = (typeof total === 'number' && isFinite(total));
    var p = document.createElement('p');
    p.className = 'sc-result__tx';
    p.textContent = hasTotal
      ? T.successTotal.replace('{n}', String(n)).replace('{total}', String(total))
      : T.successPlain.replace('{n}', String(n));
    resultBox.appendChild(p);
    if (card) showPeek(card);
    var actions = document.createElement('div');
    actions.className = 'sc-actions';
    var pet = document.createElement('a');
    pet.className = 'sc-btn sc-btn--pet';
    pet.href = '/pet/' + lang + '/';
    pet.textContent = T.btnPet;
    actions.appendChild(pet);
    var dex = document.createElement('button');
    dex.type = 'button';
    dex.className = 'sc-btn sc-btn--dex';
    dex.textContent = T.btnDex;
    dex.addEventListener('click', function () {
      var t = $('scDexTitle');
      if (t) { try { t.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (e) { t.scrollIntoView(); } }
    });
    actions.appendChild(dex);
    resultBox.appendChild(actions);
    scrollCenter(resultBox);
  }

  function handleRedeemResult(status, j, sentCode) {
    if (status === 200 && j && j.ok) {
      var n = (typeof j.reward_snacks === 'number') ? j.reward_snacks
        : (typeof j.snacks_added === 'number' ? j.snacks_added : 2);
      gtagEvent('code_redeem_success', { code: j.code || '', lang: lang });
      var card = { card_id: j.card_id, claimed: true, card_name: j.card_name, title: j.title, code: j.code, claimed_at: j.claimed_at };
      if (input) { input.value = ''; input.removeAttribute('aria-invalid'); }
      clearPending();
      loadCollection();
      renderSuccess(n, null, card);
      var tkNow = getToken();
      fetchSnackTotal(tkNow).then(function (total) {
        if (typeof total === 'number') renderSuccess(n, total, card);
      });
      return;
    }
    var err = (j && j.error) || 'unknown';
    if (status === 401 || err === 'login_required') {
      hasToken = false; updateGuest();
      if (sentCode) savePending(sentCode);
      showLoginCta(T.login_required);
      return;
    }
    if (err === 'already_claimed') {
      setResult('info', T.already_claimed);
      loadCollection();
      return;
    }
    if (err === 'code_not_found') { setResult('err', T.code_not_found); return; }
    if (err === 'code_expired') { setResult('err', T.code_expired); return; }
    if (err === 'code_inactive') { setResult('err', T.code_inactive); return; }
    if (err === 'pin_required') { setResult('info', T.pin_required); return; }
    if (err === 'rate_limited') { setResult('err', T.rate_limited); return; }
    if (err === 'bad_request') { setResult('err', T.bad_request); return; }
    setResult('err', T.unknown);
    if (sentCode) { try { if (input) input.setAttribute('aria-invalid', 'true'); } catch (e) {} }
  }

  if (form) {
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      hideResult();
      var raw = normCode(input && input.value ? input.value : '');
      if (input) input.removeAttribute('aria-invalid');
      if (!raw) { setResult('err', T.empty); if (input) { input.focus(); } return; }
      if (!/^[A-Z0-9]{3,16}$/.test(raw)) { setResult('err', T.bad_request); if (input) { input.setAttribute('aria-invalid', 'true'); input.focus(); } return; }
      var tk = getToken();
      if (!tk) {
        hasToken = false; updateGuest();
        savePending(raw);
        gtagEvent('code_login_click', { lang: lang });
        showLoginCta(T.login_required);
        return;
      }
      hasToken = true; updateGuest();
      if (submitBtn) { submitBtn.disabled = true; }
      gtagEvent('code_redeem_attempt', { lang: lang });
      var body = JSON.stringify({ code: raw, lang: lang });
      fetch(API_BASE + '/code/redeem', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + tk }, body: body, cache: 'no-store' })
        .then(function (r) { return r.json().catch(function () { return null; }).then(function (j) { return { status: r.status, j: j }; }); })
        .then(function (x) { handleRedeemResult(x.status, x.j, raw); })
        .catch(function () { setResult('err', T.network); })
        .then(function () { if (submitBtn) { submitBtn.disabled = false; } });
    });
  }
  if (input) {
    input.addEventListener('input', function () {
      try {
        var v = input.value.toUpperCase().replace(/[^A-Z0-9\-_ ]/g, '');
        if (v !== input.value) input.value = v;
        input.removeAttribute('aria-invalid');
      } catch (e) {}
    });
  }
  if (loginBtn) loginBtn.addEventListener('click', function () {
    var c = normCode(input && input.value ? input.value : '');
    if (c && /^[A-Z0-9]{3,16}$/.test(c)) savePending(c);
    gtagEvent('code_login_click', { lang: lang });
  });

  updateGuest();

  /* 로그인 복귀: 저장된 코드 자동 채움 + "로그인 완료!" 안내 (자동 소비 없음 · 1탭 확인) */
  var pend = readPending();
  if (pend) {
    if (input && !input.value) input.value = pend;
    if (hasToken) {
      setResult('info', T.resume);
      if (input) { try { input.setAttribute('aria-invalid', 'false'); } catch (e) {} }
      setTimeout(function () { scrollCenter(resultBox); }, 120);
    }
  }

  loadCollection();
  gtagEvent('code_page_view', { lang: lang });
})();
