/* ============================================================
   KORENART PRESS · GAMEOK — 🎫 무료 열람권 Ticket Loop (7개국) 2026-12-23
   ------------------------------------------------------------
   · 무료 열람권의 뜻 = 광고는 그대로 포함, 책·웹툰의 20%·30% 잠금 이후를 끝까지 여는 티켓.
     (무광고 = 단권 구매 · 월/연 구독(VIP) 전용)
   · 상단 헤더 🎫 N장 상시 배지 (body.playing 게임 플레이 중에만 숨김) · VIP 는 👑 VIP 무제한
   · 획득: 이메일 +1 · 미션 +5 · 링크 전하기 +1 (하루 최대 2장) · 친구가 이메일 등록(가입 완료) +3 · 게임 단계 첫 클리어 +1 (하루 최대 2장)
   · 탭 → 열람권 현황 / 무료 받기(완료 항목 숨김 순차 펀널) / 🎫 1장 → 게임머니 교환 모달
   · 획득 순간: 7개국 문화 맞춤 축하 퍼레이드 + 차임 + 배지 바운스 (VIP 는 생략, ~2.5초 자동 닫힘 / 1탭 닫기)
   · 전체 동선: 획득 → 배지 증가 → 게임머니 → 올인 → [🎫 1장 → 게임 머니 교환] → 재도전
   ============================================================ */
(function () {
  'use strict';
  if (window.KTlLoop) return;
  var LANGS = ['ko', 'en', 'ja', 'zh', 'de', 'fr', 'es'];

  function normLang(v) {
    v = String(v || '').toLowerCase().replace(/_/g, '-');
    if (/^(ko|kr)/.test(v)) return 'ko';
    if (/^(ja|jp)/.test(v)) return 'ja';
    if (/^(zh|tw|hk|mo|cn)/.test(v)) return 'zh';
    if (/^de/.test(v)) return 'de';
    if (/^fr/.test(v)) return 'fr';
    if (/^es/.test(v)) return 'es';
    if (/^en/.test(v)) return 'en';
    return '';
  }
  function detectLang() {
    try {
      var q = normLang(new URLSearchParams(location.search).get('lang'));
      if (q) return q;
    } catch (e) {}
    try { var st = localStorage.getItem('knplay_lang_v1'); if (normLang(st)) return normLang(st); } catch (e1) {}
    var p = String(location.pathname || '');
    var m = p.match(/\/(ko|en|ja|zh|de|fr|es)(?:\/|\.|$)/i);
    if (m) return normLang(m[1]);
    try { var h = normLang(document.documentElement.getAttribute('lang') || document.documentElement.getAttribute('data-lang')); if (h) return h; } catch (e2) {}
    return 'ko';
  }
  var LANG = detectLang();

  /* ---------- 7개국 문구 ---------- */
  var TX = {
    ko: {
      badge: '🎫 {N}장', vip: '👑 VIP 무제한',
      modalTitle: '🎫 무료 열람권', modalCount: '지금 {N}장 보유',
      def: '무료 열람권 = 광고는 그대로 포함, 책·웹툰의 20%·30% 잠금 이후를 끝까지 100% 여는 티켓. (무광고는 단권 구매·구독 전용)',
      exchange: '🎫 1장 → 게임머니 교환', exchangeNote: '열람권 1장 = 게임머니 1,000 ({U})', exchangeOk: '🎫 열람권 1장 → 게임머니 +{U} 충전 완료!', exchangeNone: '교환할 열람권이 없어요. 아래 무료 받기로 1장 받으세요.',
      earnTitle: '무료로 받기', emailT: '📩 이메일 등록 — +1장', emailS: '이메일 한 줄로 바로 1장이 지급됩니다.', emailB: '📩 이메일 등록하기',
      missionT: '🎁 무료 미션 20초 — +5장', missionS: '미션 한 번 하면 원하는 책 5권이 열람권으로 지급됩니다.', missionB: '🎁 미션 하러 가기',
      shareT: '💌 전하기 +1장 · 친구 가입 시 +3장', shareS: '링크 전하기는 하루 최대 2장(+1장/회) · 초대받은 친구가 이메일 등록(가입 완료)하면 +3장을 더 드려요.', shareB: '💌 내 초대 링크 복사',
      shareCap: '오늘 전하기 보상 2/2장 완료 — 내일 다시 받을 수 있어요', shareCopied: '💌 초대 링크를 복사했어요 — 친구에게 보내면 +1장!',
      subT: '👑 무광고 구독 — 광고 0 · 잠금 없이 전부', subS: '광고를 100% 없애고 모든 책·웹툰을 열람권 없이 끝까지 봅니다.', subB: '✨ 무광고 구독 보기',
      vipNote: '👑 VIP 무제한 — 열람권 적립·사용 없이 모든 책을 광고 없이 끝까지 봅니다.', quietShare: '💌 친구에게 나눠 주기',
      close: '닫기', paradeTitle: '짠! 🎫 무료 열람권 +{N}장 획득!', paradeSub: '무료 열람권 +{N}장을 획득하셨습니다!', paradeVip: '',
      unit: '1,000만 냥'
    },
    en: {
      badge: '🎫 {N}', vip: '👑 VIP Unlimited',
      modalTitle: '🎫 Free Book Pass', modalCount: 'You have {N} now',
      def: 'A free book pass keeps the ads and opens the book or webtoon all the way past the 20%·30% preview lock. (Ad-free is only for single purchases and subscriptions.)',
      exchange: '🎫 1 pass → exchange for game money', exchangeNote: '1 pass = 1,000 game money ({U})', exchangeOk: '🎫 1 pass → +{U} game money added!', exchangeNone: 'No pass to exchange. Get 1 free below.',
      earnTitle: 'Get more free', emailT: '📩 Enter email — +1 pass', emailS: 'One email line and +1 pass is added right away.', emailB: '📩 Enter my email',
      missionT: '🎁 20-second free mission — +5 passes', missionS: 'One quick mission adds 5 passes for any books you want.', missionB: '🎁 Go to mission',
      shareT: '💌 Share +1 · +3 when a friend signs up', shareS: 'Sharing your link gives +1 pass, up to 2 a day. When your invited friend completes email sign-up, you get +3 more.', shareB: '💌 Copy my invite link',
      shareCap: "Today's share reward 2/2 done — you can get it again tomorrow", shareCopied: '💌 Invite link copied — send it to a friend for +1 pass!',
      subT: '👑 Ad-free subscription — 0 ads · everything open', subS: 'Removes 100% of ads and opens every book & webtoon to the end without passes.', subB: '✨ See ad-free plans',
      vipNote: '👑 VIP Unlimited — read every book to the end, ad-free, with no passes.', quietShare: '💌 Share with a friend',
      close: 'Close', paradeTitle: 'Ta-da! 🎫 +{N} Free Book Pass!', paradeSub: 'You received {N} free book pass(es)!',
      unit: '10M Coins'
    },
    ja: {
      badge: '🎫 {N}枚', vip: '👑 VIP 無制限',
      modalTitle: '🎫 無料閲覧券', modalCount: '現在 {N}枚',
      def: '無料閲覧券 = 広告はそのまま、本・ウェブトゥーンの20%・30%ロック以降を最後まで100%開くチケット。（広告なしは単冊購入・サブスク限定）',
      exchange: '🎫 1枚 → ゲームマネーに交換', exchangeNote: '閲覧券1枚 = ゲームマネー 1,000（{U}）', exchangeOk: '🎫 閲覧券1枚 → ゲームマネー +{U} チャージ完了！', exchangeNone: '交換できる閲覧券がありません。下の無料受取から1枚どうぞ。',
      earnTitle: '無料でもらう', emailT: '📩 メール登録 — +1枚', emailS: 'メール1行ですぐに1枚付与されます。', emailB: '📩 メール登録する',
      missionT: '🎁 無料ミッション20秒 — +5枚', missionS: 'ミッション1回で好きな本5冊分の閲覧券が付与されます。', missionB: '🎁 ミッションへ',
      shareT: '💌 共有 +1枚 · 友だち登録で +3枚', shareS: 'リンク共有は1日最大2枚（1回+1枚）· 招待された友だちがメール登録（登録完了）すると+3枚。', shareB: '💌 招待リンクをコピー',
      shareCap: '本日の共有報酬 2/2枚 完了 — 明日また受け取れます', shareCopied: '💌 招待リンクをコピーしました — 友だちに送ると+1枚！',
      subT: '👑 広告なしサブスク — 広告0・全部オープン', subS: '広告を100%消して、すべての本・ウェブトゥーンを閲覧券なしで最後まで。', subB: '✨ 広告なしプランを見る',
      vipNote: '👑 VIP 無制限 — 閲覧券なしで、すべての本を広告なしで最後まで読めます。', quietShare: '💌 友だちにシェア',
      close: '閉じる', paradeTitle: 'じゃーん！🎫 無料閲覧券 +{N}枚ゲット！', paradeSub: '無料閲覧券 +{N}枚を獲得しました！',
      unit: '1,000万両'
    },
    zh: {
      badge: '🎫 {N}張', vip: '👑 VIP 無限',
      modalTitle: '🎫 免費閱覽券', modalCount: '目前 {N} 張',
      def: '免費閱覽券 = 廣告照常包含，可把書籍・條漫的 20%·30% 鎖定之後一路開到 100% 的票券。（無廣告僅限單冊購買・訂閱）',
      exchange: '🎫 1張 → 兌換遊戲金幣', exchangeNote: '閱覽券 1 張 = 遊戲金幣 1,000（{U}）', exchangeOk: '🎫 閱覽券 1 張 → 遊戲金幣 +{U} 已儲值！', exchangeNone: '沒有可兌換的閱覽券，請從下方免費領取 1 張。',
      earnTitle: '免費領取', emailT: '📩 填寫信箱 — +1 張', emailS: '填一行信箱，立刻贈送 1 張。', emailB: '📩 填寫信箱',
      missionT: '🎁 免費任務 20 秒 — +5 張', missionS: '完成一次任務，立刻贈送可看 5 本書的閱覽券。', missionB: '🎁 前往任務',
      shareT: '💌 分享 +1 張 · 好友註冊 +3 張', shareS: '分享連結每天最多 2 張（每次 +1 張）· 受邀好友完成信箱註冊（註冊完成）再送 +3 張。', shareB: '💌 複製我的邀請連結',
      shareCap: '今日分享獎勵 2/2 張已完成 — 明天可再領', shareCopied: '💌 已複製邀請連結 — 傳給好友 +1 張！',
      subT: '👑 無廣告訂閱 — 0 廣告・全部解鎖', subS: '移除 100% 廣告，所有書籍・條漫不用閱覽券就能看到最後。', subB: '✨ 查看無廣告方案',
      vipNote: '👑 VIP 無限 — 不需閱覽券，所有書籍無廣告看到最後。', quietShare: '💌 分享給好友',
      close: '關閉', paradeTitle: '鏘！🎫 免費閱覽券 +{N} 張到手！', paradeSub: '獲得免費閱覽券 +{N} 張！',
      unit: '1,000萬金幣'
    },
    de: {
      badge: '🎫 {N}', vip: '👑 VIP Unbegrenzt',
      modalTitle: '🎫 Gratis-Lesepass', modalCount: 'Jetzt {N}',
      def: 'Ein Gratis-Lesepass behält die Werbung und öffnet Buch oder Webtoon über die 20 %·30 %-Sperre hinaus bis zum Ende. (Werbefrei gilt nur für Einzelkauf & Abo.)',
      exchange: '🎫 1 Pass → in Spielgeld tauschen', exchangeNote: '1 Pass = 1.000 Spielgeld ({U})', exchangeOk: '🎫 1 Pass → +{U} Spielgeld gutgeschrieben!', exchangeNone: 'Kein Pass zum Tauschen. Hol dir unten einen gratis.',
      earnTitle: 'Gratis dazugewinnen', emailT: '📩 E-Mail eintragen — +1 Pass', emailS: 'Eine E-Mail-Zeile und +1 Pass wird sofort gutgeschrieben.', emailB: '📩 E-Mail eintragen',
      missionT: '🎁 20-Sekunden-Gratismission — +5 Pässe', missionS: 'Eine kurze Mission bringt 5 Pässe für beliebige Bücher.', missionB: '🎁 Zur Mission',
      shareT: '💌 Teilen +1 · +3 bei Anmeldung eines Freundes', shareS: 'Link teilen bringt +1 Pass, max. 2 pro Tag. Meldet sich der eingeladene Freund mit E-Mail an, gibt es +3 dazu.', shareB: '💌 Einladungslink kopieren',
      shareCap: 'Heutige Teilen-Belohnung 2/2 erledigt — morgen wieder verfügbar', shareCopied: '💌 Einladungslink kopiert — an einen Freund senden für +1 Pass!',
      subT: '👑 Werbefreies Abo — 0 Werbung · alles offen', subS: 'Entfernt 100 % der Werbung und öffnet jedes Buch & Webtoon ohne Pässe bis zum Ende.', subB: '✨ Werbefreie Tarife ansehen',
      vipNote: '👑 VIP Unbegrenzt — jedes Buch bis zum Ende lesen, werbefrei, ohne Pässe.', quietShare: '💌 Mit einem Freund teilen',
      close: 'Schließen', paradeTitle: 'Ta-da! 🎫 +{N} Gratis-Lesepass!', paradeSub: 'Du hast {N} Gratis-Lesepass erhalten!',
      unit: '10 Mio. Münzen'
    },
    fr: {
      badge: '🎫 {N}', vip: '👑 VIP Illimité',
      modalTitle: '🎫 Passe de lecture offert', modalCount: 'Vous en avez {N}',
      def: "Un passe de lecture gratuit garde la publicité et ouvre le livre ou le webtoon jusqu'au bout, au-delà du verrou de 20 %·30 %. (Sans pub : achat à l'unité ou abonnement uniquement.)",
      exchange: '🎫 1 passe → échanger contre de la monnaie de jeu', exchangeNote: '1 passe = 1 000 de monnaie de jeu ({U})', exchangeOk: '🎫 1 passe → +{U} de monnaie de jeu ajoutés !', exchangeNone: "Aucun passe à échanger. Prenez-en un gratuitement ci-dessous.",
      earnTitle: 'En gagner gratuitement', emailT: '📩 Saisir l’e-mail — +1 passe', emailS: 'Une ligne d’e-mail et +1 passe est ajouté tout de suite.', emailB: '📩 Saisir mon e-mail',
      missionT: '🎁 Mission gratuite de 20 s — +5 passes', missionS: 'Une mission rapide ajoute 5 passes pour les livres de votre choix.', missionB: '🎁 Aller à la mission',
      shareT: '💌 Partager +1 · +3 quand un ami s’inscrit', shareS: 'Partager le lien donne +1 passe, max. 2 par jour. Quand l’ami invité complète son inscription par e-mail, vous gagnez +3 de plus.', shareB: '💌 Copier mon lien d’invitation',
      shareCap: 'Récompense de partage du jour 2/2 — de retour demain', shareCopied: '💌 Lien d’invitation copié — envoyez-le à un ami pour +1 passe !',
      subT: '👑 Abonnement sans pub — 0 pub · tout est ouvert', subS: 'Supprime 100 % de la publicité et ouvre chaque livre & webtoon sans passes.', subB: '✨ Voir les offres sans pub',
      vipNote: '👑 VIP Illimité — lisez chaque livre jusqu’au bout, sans pub, sans passe.', quietShare: '💌 Partager avec un ami',
      close: 'Fermer', paradeTitle: 'Ta-dam ! 🎫 +{N} passe de lecture offert !', paradeSub: 'Vous avez reçu {N} passe(s) de lecture gratuit !',
      unit: '10 M Pièces'
    },
    es: {
      badge: '🎫 {N}', vip: '👑 VIP Ilimitado',
      modalTitle: '🎫 Pase de lectura gratis', modalCount: 'Tienes {N} ahora',
      def: 'Un pase de lectura gratis mantiene los anuncios y abre el libro o webtoon hasta el final, más allá del bloqueo de 20 %·30 %. (Sin anuncios es solo para compra individual y suscripción.)',
      exchange: '🎫 1 pase → cambiar por moneda de juego', exchangeNote: '1 pase = 1.000 de moneda de juego ({U})', exchangeOk: '🎫 1 pase → ¡+{U} de moneda de juego añadidos!', exchangeNone: 'No hay pase para cambiar. Consigue uno gratis abajo.',
      earnTitle: 'Conseguir más gratis', emailT: '📩 Escribe tu correo — +1 pase', emailS: 'Una línea de correo y +1 pase se añade al instante.', emailB: '📩 Escribir mi correo',
      missionT: '🎁 Misión gratis de 20 s — +5 pases', missionS: 'Una misión rápida añade 5 pases para los libros que quieras.', missionB: '🎁 Ir a la misión',
      shareT: '💌 Compartir +1 · +3 cuando tu amigo se registra', shareS: 'Compartir tu enlace da +1 pase, máximo 2 al día. Cuando tu amigo invitado completa el registro por correo, ganas +3 más.', shareB: '💌 Copiar mi enlace de invitación',
      shareCap: 'Recompensa de hoy 2/2 lista — vuelve mañana', shareCopied: '💌 Enlace de invitación copiado: ¡envíaselo a un amigo y +1 pase!',
      subT: '👑 Suscripción sin anuncios — 0 anuncios · todo abierto', subS: 'Elimina el 100 % de los anuncios y abre cada libro y webtoon sin pases.', subB: '✨ Ver planes sin anuncios',
      vipNote: '👑 VIP Ilimitado — lee cada libro hasta el final, sin anuncios y sin pases.', quietShare: '💌 Compartir con un amigo',
      close: 'Cerrar', paradeTitle: '¡Tachán! 🎫 ¡+{N} pase de lectura gratis!', paradeSub: '¡Has recibido {N} pase(s) de lectura gratis!',
      unit: '10 M Monedas'
    }
  };
  function t(k, vars) {
    var d = TX[LANG] || TX.ko;
    var s = (d[k] != null) ? d[k] : (TX.ko[k] != null ? TX.ko[k] : k);
    if (vars) for (var x in vars) s = s.split('{' + x + '}').join(vars[x]);
    return s;
  }

  /* ---------- 공용 저장소 ---------- */
  var K_TK = 'knplay_tickets_v1';          /* play/core.js 와 같은 열람권함 {count, granted, cleared} */
  var K_SHARED = 'korenart_pickle_bonus_v1';/* korenart.kr 스토어와 공용 열람권함 {remaining, at} */
  var K_MEMBER = 'korenart_member_v1';
  var K_NAV = 'knplay_nyang_v2';
  var K_SHARE_DAY = 'ktl_share_day_v1';
  var K_SELF_REF = 'korenart_my_ref_v1';
  var K_WELCOME = 'korenart_welcome_credit_v1';
  var DAILY_SHARE_CAP = 2;
  var SHARE_REWARD = 1;
  var INVITE_REWARD = 3;
  var DAILY_GAME_CAP = 2;
  var EXCHANGE_UNITS = 1000;               /* nyang.js PASS_UNITS 과 동일 (1,000 = 1,000만 냥 = 10M Coins …) */

  function ls(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function jget(k) { try { return JSON.parse(ls(k) || 'null'); } catch (e) { return null; } }
  function jset(k, o) { try { localStorage.setItem(k, JSON.stringify(o)); } catch (e) {} }
  function num(v) { var n = Number(v); return isFinite(n) ? n : 0; }
  function today() {
    try {
      var d = new Date();
      return d.getFullYear() + '-' + (d.getMonth() + 1 < 10 ? '0' : '') + (d.getMonth() + 1) + '-' + (d.getDate() < 10 ? '0' : '') + d.getDate();
    } catch (e) { return ''; }
  }

  function loadTk() {
    var o = jget(K_TK);
    if (!o || typeof o !== 'object') o = { count: 0, granted: {}, cleared: {} };
    if (!o.granted) o.granted = {};
    if (!o.cleared) o.cleared = {};
    if (!o.count) o.count = 0;
    return o;
  }
  function saveTk(o) { jset(K_TK, o); }
  function sharedRemaining() {
    try {
      var o = jget(K_SHARED);
      if (o == null) return 0;
      if (typeof o === 'number') return o;
      var cur = Number(o.remaining) || 0;
      if (o.at && (Date.now() - Number(o.at)) > 30 * 24 * 60 * 60 * 1000) cur = 0;
      return Math.max(0, cur);
    } catch (e) { return 0; }
  }
  function setShared(v) { jset(K_SHARED, { remaining: Math.max(0, v), at: Date.now() }); }
  function member() { var m = jget(K_MEMBER); return (m && typeof m === 'object') ? m : null; }
  function welcomeLeft() {
    try {
      var wc = jget(K_WELCOME);
      if (wc && !wc.used && !(wc.at && (Date.now() - num(wc.at)) > 90 * 24 * 3600 * 1000)) return Math.max(0, num(wc.n));
    } catch (e) {}
    return 0;
  }
  /* 상단 헤더·master-frame 과 같은 계산식 (가장 일관된 값) */
  function total() {
    var tk = loadTk();
    var m = member();
    var credits = m ? Math.max(0, num(m.free_credits)) : 0;
    credits += sharedRemaining() + welcomeLeft();
    credits = Math.max(credits, num(tk.count), sharedRemaining());
    try { if (window.KP && window.KP.tickets && typeof window.KP.tickets.total === 'function') credits = Math.max(credits, num(window.KP.tickets.total())); } catch (e) {}
    return Math.max(0, Math.round(credits));
  }
  function isLoggedIn() {
    if (ls('korenart_member_token_v1') || ls('knplay_member_email_v1') || ls('knplay_token_v1')) return true;
    var m = member(); if (m && (m.email || m.member_id || m.id)) return true;
    try { if (window.KorenartMember && KorenartMember.getState && KorenartMember.getState().loggedIn) return true; } catch (e) {}
    try { if (window.KP && KP.gate && KP.gate.isRegistered && KP.gate.isRegistered()) return true; } catch (e1) {}
    return false;
  }
  function isVip() {
    try {
      if (window.KP && KP.ads && typeof KP.ads.isAdFree === 'function' && KP.ads.isAdFree()) return true;
    } catch (e0) {}
    try {
      if (ls('korenart_adfree_v1') === '1' || ls('knplay_adfree_v1') === '1') return true;
      if (window.KP_AD_FREE === true) return true;
      var u = jget('korenart_user_v1'); if (u && (u.ad_free === true || u.adFree === true)) return true;
      var m = member();
      if (m) {
        if (m.ad_free === true) return true;
        if (m.ad_free === false) return false;
        if (m.ad_free_until) { var tt = Date.parse(m.ad_free_until); if (isFinite(tt) && tt > Date.now()) return true; }
      }
    } catch (e) {}
    return false;
  }
  function missionDone() {
    try {
      if (ls('knplay_ai_done_v1') === '1' || ls('knplay_ai_unlocked_v1') === '1') return true;
      if (ls('korenart_pickle_bonus_v1')) return true;
      var m = member();
      if (m && (m.play_all === true || m.play_all === 1 || m.play_all === '1' || m.ai_done === true || m.ai_done === 1)) return true;
      if (window.KP && KP.gate && (KP.gate.aiDone && KP.gate.aiDone())) return true;
    } catch (e) {}
    return false;
  }
  function shareDay() {
    var o = jget(K_SHARE_DAY);
    if (!o || typeof o !== 'object') o = { d: today(), n: 0 };
    if (o.d !== today()) o = { d: today(), n: 0 };
    return o;
  }
  function shareUsedToday() { return Math.max(0, num(shareDay().n)); }
  function shareLeftToday() { return Math.max(0, DAILY_SHARE_CAP - shareUsedToday()); }
  function markShareUsed() { var o = shareDay(); o.n = Math.min(DAILY_SHARE_CAP, num(o.n) + 1); jset(K_SHARE_DAY, o); }

  /* 자기 추천(셀프 초대) 방지 — 같은 기기에서 내 초대 코드로 들어온 경우 무시 */
  function myRefCodes() {
    var out = [];
    try {
      var r = ls(K_SELF_REF); if (r) out.push(r.toUpperCase());
      var d = ls('knplay_myref_v1'); if (d) out.push(d.toUpperCase());
      var m = member();
      if (m) {
        if (m.referral_code) out.push(String(m.referral_code).toUpperCase());
        if (m.ref_code) out.push(String(m.ref_code).toUpperCase());
        if (m.referral_link) {
          var mm = String(m.referral_link).match(/[?&]ref=([A-Za-z0-9_-]+)/);
          if (mm) out.push(mm[1].toUpperCase());
        }
      }
    } catch (e) {}
    return out;
  }
  function isSelfRef(code) {
    code = String(code || '').trim().toUpperCase();
    if (!code) return false;
    return myRefCodes().indexOf(code) >= 0;
  }
  function rememberMyRef(code) {
    code = String(code || '').trim().toUpperCase();
    if (code && code !== 'FRIEND') { try { localStorage.setItem(K_SELF_REF, code); } catch (e) {} }
  }

  /* ---------- 배지 ---------- */
  function badgeText(n) {
    n = (n == null) ? total() : n;
    if (isVip()) return t('vip');
    return t('badge', { N: n });
  }
  /* 🎫 배지 부착 — 2026-12-23 사용자 수정:
     "🎫 N장 따라다니는 아이콘이 사라졌다 — 더보기 밑에 달기로 했잖아"
     · 상단바(.topbar .grp)가 있는 리더류: 그 안에 인라인 배지(기존).
     · 그 밖의 페이지(store·play·shop·community …): 떠다니는 .ktl-badge--float 를 딱 하나 만든다.
       master-frame 인라인 배지(#mpf [data-ktl-badge])가 화면에 보이는 동안은 float 를 숨겨(중복 0)
       그 배지가 스크롤로 화면 밖으로 나가면(rect.bottom <= 4) sticky '더보기' 바 바로 아래에 나타난다. */
  var floatSyncFn = null;
  function injectReadBadge() {
    var grp = document.querySelector('.topbar .grp');
    if (grp) {
      if (grp.querySelector('[data-ktl-badge]')) return;
      var bi = makeBadge();
      bi.classList.add('ktl-badge--inline');
      grp.insertBefore(bi, grp.firstChild);
      return;
    }
    if (document.querySelector('.ktl-badge--float')) return;
    var b = makeBadge();
    b.classList.add('ktl-badge--float');
    document.body.appendChild(b);

    function syncFloat() {
      try {
        if (!b.parentNode) return;
        if (document.body.classList.contains('playing')) { b.classList.remove('is-on'); return; }
        /* 인라인 배지(master-frame #mpf 등)가 화면에 보이면 숨김(중복 0) */
        var els = document.querySelectorAll('[data-ktl-badge]:not(.ktl-badge--float)');
        var inlineShown = false;
        for (var i = 0; i < els.length; i++) {
          var r = els[i].getBoundingClientRect ? els[i].getBoundingClientRect() : null;
          if (r && r.width > 0 && r.height > 0 && r.bottom > 4) { inlineShown = true; break; }
        }
        if (inlineShown) b.classList.remove('is-on'); else b.classList.add('is-on');
      } catch (e) {}
    }
    floatSyncFn = syncFloat;
    syncFloat();
    var flRaf = 0;
    function onScroll() {
      if (flRaf) return;
      if (window.requestAnimationFrame) flRaf = window.requestAnimationFrame(function () { flRaf = 0; syncFloat(); });
      else { flRaf = setTimeout(function () { flRaf = 0; syncFloat(); }, 60); }
    }
    try { window.addEventListener('scroll', onScroll, { passive: true }); } catch (e1) {}
    try { window.addEventListener('resize', syncFloat); window.addEventListener('orientationchange', syncFloat); } catch (e2) {}
    try { setTimeout(syncFloat, 60); setTimeout(syncFloat, 350); setTimeout(syncFloat, 900); setTimeout(syncFloat, 1800); } catch (e3) {}
    /* master-frame 이 늦게 #mpf 인라인 배지를 심는 경우를 잡는 감시(8초 후 해제 — 이후엔 2.5초 refreshBadges 가 동기화) */
    try {
      var mo = new MutationObserver(function () { onScroll(); });
      mo.observe(document.documentElement, { childList: true, subtree: true });
      setTimeout(function () { try { mo.disconnect(); } catch (e) {} }, 8000);
    } catch (e4) {}
  }
  /* Design v2 — 배지 표시 전용: OS 이모지(🎫/👑) 대신 16px 단색 라인 SVG(currentColor) + 글씨.
     티켓 수식·경제 로직과 무관한 렌더링만 교체한다. 원문 텍스트는 .ktl-sr(시각 숨김)로 보존. */
  function escB(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function badgeVisual(txt, vip) {
    /* 2026-12-23 08:54 사용자 지시 — 알약 안에 작은 그림·이모지를 넣지 않고 또렷한 글씨만('3장' / 'VIP 무제한'). */
    var raw = String(txt == null ? '' : txt);
    var plain = raw.replace(/^(?:🎫|👑)\s*/u, '');
    return '<span class="ktl-tx">' + escB(plain) + '</span>' +
      '<span class="ktl-sr">' + escB(raw) + '</span>';
  }
  function makeBadge() {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'ktl-badge';
    b.setAttribute('data-ktl-badge', '1');
    b.setAttribute('data-mpf', 'tickets');
    var t0 = badgeText();
    b.setAttribute('aria-label', t0.replace(/^(?:🎫|👑)\s*/u, ''));
    b.innerHTML = badgeVisual(t0, isVip());
    b.addEventListener('click', function (ev) { ev.preventDefault(); openModal(); });
    return b;
  }
  function bumpBadges() {
    try {
      var els = document.querySelectorAll('[data-ktl-badge],[data-ticket-count]');
      for (var i = 0; i < els.length; i++) {
        var e = els[i];
        e.classList.remove('is-bump', 'ktl-bump');
        void e.offsetWidth;
        e.classList.add('ktl-bump');
        (function (el) { setTimeout(function () { try { el.classList.remove('ktl-bump'); } catch (e) {} }, 1100); })(e);
      }
    } catch (e) {}
  }
  function refreshBadges(bump) {
    var vip = isVip(), n = total(), txt = badgeText(n);
    try {
      var els = document.querySelectorAll('[data-ktl-badge],[data-ticket-count]');
      for (var i = 0; i < els.length; i++) {
        var el = els[i];
        if (el.hasAttribute('data-ktl-badge') || el.classList.contains('ktl-badge')) el.innerHTML = badgeVisual(txt, vip);
        else el.textContent = txt;
        el.classList.toggle('is-vip', vip);
        el.classList.toggle('has-tickets', !vip && n >= 1);
        el.setAttribute('data-ticket-n', String(n));
        el.setAttribute('data-ticket-vip', vip ? '1' : '0');
        try { el.setAttribute('aria-label', txt); } catch (e2) {}
      }
      var kb = document.querySelectorAll('.ktl-badge');
      for (var j = 0; j < kb.length; j++) kb[j].innerHTML = badgeVisual(txt, vip);
    } catch (e) {}
    if (bump) bumpBadges();
    try { if (floatSyncFn) floatSyncFn(); } catch (eF) {}
    return txt;
  }

  /* ---------- 스타일 ---------- */
  function ensureCss() {
    if (document.getElementById('ktl-css')) return;
    var css = '' +
      '.ktl-badge{display:inline-flex;align-items:center;gap:5px;font-family:inherit;font-weight:800;font-size:14px;line-height:1.15;letter-spacing:-.01em;border-radius:999px;border:1px solid #BFDBFE;background:#FFFFFF;color:#1D4ED8;padding:6px 11px 6px 8px;cursor:pointer;white-space:nowrap;box-shadow:0 1px 2px rgba(15,23,42,.05),0 4px 14px rgba(37,99,235,.10);position:relative;overflow:hidden}' +
      '.ktl-badge.is-vip{border-color:#C4B5FD;background:#F5F3FF;color:#4F46E5}' +
      '.ktl-badge.has-tickets::after{content:"";position:absolute;top:0;left:-60%;width:45%;height:100%;background:linear-gradient(100deg,transparent,rgba(37,99,235,.16),transparent);animation:ktlShimmer 2.8s ease-in-out infinite;pointer-events:none}' +
      '.ktl-ico{display:inline-flex;align-items:center;justify-content:center;flex:none;color:currentColor}' +
      '.ktl-ico svg{display:block;width:16px;height:16px}' +
      '.ktl-tx{display:inline-block;line-height:1.15}' +
      '.ktl-sr{position:absolute!important;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;border:0}' +
      '.ktl-badge--inline{padding:4px 8px 4px 6px;font-size:13px;gap:4px;flex:none}' +
      '.topbar:has(.ktl-badge) .mz-homebtn{display:none!important}' +   /* 리더 상단바: 중복 홈 버튼 숨겨 390px 가로 넘침 0 유지 */
      '@media (max-width:430px){.ktl-badge--inline{padding:3px 6px 3px 5px;font-size:12.4px;gap:3px}.ktl-badge--inline .ktl-ico svg{width:14px;height:14px}}' +
      /* 2026-12-23 #10 — 🎫 배지는 sticky 헤더 + 분류 바 바로 아래에 붙어 빨간 '더보기' 버튼을 절대 가리지 않는다 */
      '.ktl-badge--float{position:fixed;top:calc(var(--hdr, 60px) + var(--catnav-h, 0px) + 6px);right:8px;z-index:65;font-size:13.5px;padding:6px 10px 6px 8px;display:none}' +
      '.ktl-badge--float.is-on{display:inline-flex}' +
      '.ktl-bump{animation:ktlBump .55s ease-out}' +
      '@keyframes ktlShimmer{0%{left:-60%}55%{left:120%}100%{left:120%}}' +
      '@keyframes ktlBump{0%{transform:scale(1)}35%{transform:scale(1.22)}70%{transform:scale(.96)}100%{transform:scale(1)}}' +
      'body.playing [data-ktl-badge],body.playing .ktl-badge{display:none!important}' +
      /* ticket modal */
      '.ktl-back{position:fixed;inset:0;z-index:100200;background:rgba(10,16,14,.55);display:flex;align-items:center;justify-content:center;padding:14px;box-sizing:border-box}' +
      '.ktl-box{width:100%;max-width:420px;max-height:88vh;overflow:auto;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:20px;padding:18px 16px 14px;box-shadow:0 24px 64px -16px rgba(15,23,42,.35);position:relative;font-family:inherit;color:#0F172A}' +
      '.ktl-x{position:absolute;top:8px;right:8px;width:38px;height:38px;border-radius:50%;border:1px solid #E2E8F0;background:#F8FAFC;color:#64748B;font-size:17px;font-weight:800;cursor:pointer;line-height:1}' +
      '.ktl-h{margin:0 26px 4px 0;font-size:20px;font-weight:800;line-height:1.3;color:#0F172A;letter-spacing:-.02em}' +
      '.ktl-count{font-size:23px;font-weight:800;color:#2563EB;margin:2px 0 6px;letter-spacing:-.02em}' +
      '.ktl-def{margin:0 0 10px;font-size:12.8px;line-height:1.55;color:#475569;font-weight:600;word-break:keep-all}' +
      '.ktl-vipnote{margin:0 0 10px;padding:10px 12px;border-radius:12px;background:#F5F3FF;border:1px solid #C4B5FD;font-size:13.5px;font-weight:700;color:#4F46E5;line-height:1.45}' +
      '.ktl-ex{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:50px;border-radius:13px;border:none;background:linear-gradient(135deg,#0EA5E9 0%,#4F46E5 100%);color:#FFFFFF;font-weight:800;font-size:16px;cursor:pointer;margin:0 0 4px;padding:10px 12px;line-height:1.25;box-shadow:0 8px 20px -10px rgba(79,70,229,.65)}' +
      '.ktl-ex[disabled]{background:#F1F5F9;color:#94A3B8;box-shadow:none;cursor:not-allowed}' +
      '.ktl-exnote{margin:0 0 10px;font-size:12.2px;color:#64748B;font-weight:700;text-align:center}' +
      '.ktl-sect{font-size:13px;font-weight:800;color:#1D4ED8;letter-spacing:.01em;margin:10px 0 6px}' +
      '.ktl-row{border:1px solid #E2E8F0;border-radius:14px;padding:11px 12px;margin:0 0 8px;background:#FFFFFF}' +
      '.ktl-row b{display:block;font-size:14.8px;font-weight:800;line-height:1.35;color:#0F172A}' +
      '.ktl-row small{display:block;font-size:12.2px;line-height:1.5;color:#475569;font-weight:500;margin:3px 0 7px;word-break:keep-all}' +
      '.ktl-btn{display:inline-flex;align-items:center;justify-content:center;min-height:42px;padding:8px 12px;border-radius:10px;border:none;background:#2563EB;color:#fff;font-weight:800;font-size:13.8px;cursor:pointer;text-decoration:none;line-height:1.2}' +
      '.ktl-btn--gold{background:linear-gradient(135deg,#0EA5E9 0%,#4F46E5 100%);color:#FFFFFF}' +
      '.ktl-btn--ghost{background:#FFFFFF;color:#1D4ED8;border:1.5px solid #BFDBFE}' +
      '.ktl-btn[disabled]{opacity:.5;cursor:not-allowed}' +
      '.ktl-cap{font-size:12.2px;font-weight:700;color:#64748B}' +
      /* parade */
      '.ktl-parade{position:fixed;inset:0;z-index:100300;display:flex;align-items:center;justify-content:center;pointer-events:auto;cursor:pointer;background:radial-gradient(circle at 50% 42%,rgba(255,236,170,.28),rgba(8,12,10,.42) 70%);animation:ktlFadeIn .22s ease-out;overflow:hidden}' +
      '.ktl-pcard{position:relative;z-index:2;text-align:center;padding:22px 24px;border-radius:22px;background:linear-gradient(180deg,#FFFFFF,#EFF6FF);border:2px solid #BFDBFE;box-shadow:0 20px 60px rgba(37,99,235,.30);animation:ktlPop .5s cubic-bezier(.2,1.4,.4,1);max-width:86vw}' +
      '.ktl-pcard__ico{font-size:44px;line-height:1;display:block;margin-bottom:4px;animation:ktlWiggle .8s ease-in-out infinite alternate}' +
      '.ktl-pcard__t{display:block;font-size:20px;font-weight:800;color:#1E3A8A;line-height:1.3;word-break:keep-all;letter-spacing:-.02em}' +
      '.ktl-pcard__s{display:block;font-size:13.5px;font-weight:700;color:#475569;margin-top:5px}' +
      '.ktl-pc{position:absolute;top:-8%;width:10px;height:14px;border-radius:3px;opacity:.95;animation:ktlFall var(--d,2.1s) cubic-bezier(.25,.6,.4,1) forwards;animation-delay:var(--dl,0s);left:var(--x,50%)}' +
      '.ktl-pc--round{border-radius:50%;width:10px;height:10px}' +
      '.ktl-pc--star{width:14px;height:14px;clip-path:polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)}' +
      '.ktl-pc--petal{width:11px;height:11px;border-radius:70% 0 70% 0}' +
      '.ktl-pc--spark{width:8px;height:8px;transform:rotate(45deg);border-radius:1px}' +
      '@keyframes ktlFall{0%{transform:translate3d(0,-10vh,0) rotate(0);opacity:1}100%{transform:translate3d(var(--dx,0px),108vh,0) rotate(var(--rot,540deg));opacity:.9}}' +
      '@keyframes ktlPop{0%{transform:scale(.55);opacity:0}100%{transform:scale(1);opacity:1}}' +
      '@keyframes ktlFadeIn{0%{opacity:0}100%{opacity:1}}' +
      '@keyframes ktlWiggle{0%{transform:rotate(-6deg) scale(1)}100%{transform:rotate(6deg) scale(1.08)}}' +
      '@media (prefers-reduced-motion: reduce){.ktl-badge.has-tickets::after,.ktl-bump,.ktl-pcard,.ktl-pc,.ktl-pcard__ico{animation:none!important}.ktl-pc{display:none}}';
    var st = document.createElement('style');
    st.id = 'ktl-css'; st.textContent = css;
    (document.head || document.documentElement).appendChild(st);
  }

  /* ---------- 문화 맞춤 축하 퍼레이드 ---------- */
  var CULTURE = {
    ko: { colors: ['#FFD34D', '#F5A623', '#FFEDB0', '#E4572E'], shapes: ['--round', '--round', '--petal'], ico: '🧧' },
    ja: { colors: ['#FFB7C5', '#FFD9E0', '#E6C24B', '#F7F1D0'], shapes: ['--petal', '--petal', '--spark'], ico: '🌸' },
    zh: { colors: ['#D7263D', '#F5B700', '#FFDD57', '#B5121B'], shapes: ['--round', '--spark', '--round'], ico: '🧨' },
    en: { colors: ['#FFD34D', '#FFE89A', '#F5A623', '#FFF3C4'], shapes: ['--star', '--star', '--round'], ico: '⭐' },
    de: { colors: ['#E6C24B', '#F3E3B0', '#C9A227', '#FFF6D8'], shapes: ['--spark', '--spark'], ico: '🥂' },
    fr: { colors: ['#E6C24B', '#1F2A5A', '#F7E7A6', '#4A5BA8'], shapes: ['--spark', '--star', '--spark'], ico: '✨' },
    es: { colors: ['#FFC43D', '#FF6B57', '#FFE8A3', '#F2542D'], shapes: ['--round', '--round', '--star'], ico: '🎉' }
  };
  function chime() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      var ac = chime.ac || (chime.ac = new AC());
      if (ac.state === 'suspended') { try { ac.resume(); } catch (e) {} }
      var notes = {
        ko: [784, 880, 1175], ja: [880, 1319], zh: [523, 659, 784, 1047],
        en: [659, 784, 1047], de: [784, 1047], fr: [523, 659, 784, 988], es: [784, 1047, 1175]
      }[LANG] || [784, 1047];
      var t0 = ac.currentTime + 0.02;
      for (var i = 0; i < notes.length; i++) {
        var o = ac.createOscillator(), g = ac.createGain();
        o.type = (LANG === 'fr' || LANG === 'de' || LANG === 'ja') ? 'sine' : 'triangle';
        o.frequency.value = notes[i];
        g.gain.setValueAtTime(0.0001, t0 + i * 0.11);
        g.gain.exponentialRampToValueAtTime(0.14, t0 + i * 0.11 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + i * 0.11 + 0.34);
        o.connect(g); g.connect(ac.destination);
        o.start(t0 + i * 0.11); o.stop(t0 + i * 0.11 + 0.36);
      }
    } catch (e) {}
  }
  var paradeTimer = null;
  function parade(n, source) {
    n = Math.round(num(n) || 0);
    if (n <= 0) return null;
    if (isVip()) return null;                       /* 구독(VIP) 회원은 획득 연출 미노출 */
    try {
      ensureCss();
      var old = document.getElementById('ktl-parade');
      if (old && old.parentNode) old.parentNode.removeChild(old);
      var cul = CULTURE[LANG] || CULTURE.ko;
      var ov = document.createElement('div');
      ov.id = 'ktl-parade';
      ov.className = 'ktl-parade';
      ov.setAttribute('data-ktl-parade', '1');
      ov.setAttribute('data-source', String(source || 'ticket'));
      ov.setAttribute('role', 'status');
      var card = document.createElement('div');
      card.className = 'ktl-pcard';
      var ico = document.createElement('span'); ico.className = 'ktl-pcard__ico'; ico.textContent = cul.ico; card.appendChild(ico);
      var tt = document.createElement('b'); tt.className = 'ktl-pcard__t'; tt.textContent = t('paradeTitle', { N: n }); card.appendChild(tt);
      var ss = document.createElement('span'); ss.className = 'ktl-pcard__s'; ss.textContent = t('paradeSub', { N: n }); card.appendChild(ss);
      ov.appendChild(card);
      var N = 30;
      for (var i = 0; i < N; i++) {
        var p = document.createElement('span');
        p.className = 'ktl-pc ktl-pc' + cul.shapes[i % cul.shapes.length];
        var col = cul.colors[i % cul.colors.length];
        p.style.background = col;
        p.style.setProperty('--x', (Math.random() * 96 + 2).toFixed(1) + '%');
        p.style.setProperty('--dx', (Math.round((Math.random() - .5) * 160)) + 'px');
        p.style.setProperty('--rot', (Math.round((Math.random() - .5) * 900)) + 'deg');
        p.style.setProperty('--d', (1.3 + Math.random() * 1.1).toFixed(2) + 's');
        p.style.setProperty('--dl', (Math.random() * .35).toFixed(2) + 's');
        ov.appendChild(p);
      }
      var dismiss = function () { if (ov.parentNode) ov.parentNode.removeChild(ov); ov = null; };
      ov.addEventListener('click', dismiss);
      document.body.appendChild(ov);
      chime();
      refreshBadges(true);
      if (paradeTimer) clearTimeout(paradeTimer);
      paradeTimer = setTimeout(dismiss, 2500);
      try { if (window.KP && KP.track) KP.track('ticket_parade', { reward: n, source: source || '' }); } catch (e) {}
      return ov;
    } catch (e) { return null; }
  }

  /* ---------- 게임머니 교환 (nyang.js 와 같은 저장소) ---------- */
  function nyangAdd(units) {
    try {
      if (window.KP && KP.nyang && KP.nyang.add && KP.nyang.ensure) { KP.nyang.ensure(); KP.nyang.add(units); try { KP.nyang.refresh(); } catch (e) {} return true; }
    } catch (e0) {}
    try {
      var o = jget(K_NAV);
      if (!o || typeof o !== 'object') o = { bal: 0, init: false, v: 2 };
      o.init = true; o.v = 2; o.at = Date.now();
      o.bal = Math.max(0, Math.round(num(o.bal) + units));
      jset(K_NAV, o);
      return true;
    } catch (e1) { return false; }
  }
  function spend(n) {
    n = Math.round(num(n) || 0); if (n <= 0) return true;
    if (isVip()) return true;
    var tk = loadTk(), sh = sharedRemaining();
    var cur = Math.max(num(tk.count), sh);
    if (cur < n) return false;
    tk.count = Math.max(0, num(tk.count) - n); saveTk(tk);
    setShared(Math.max(0, sh - n));
    try { var m = member(); if (m && num(m.free_credits) > 0) { /* 회원 열람권이 남아 있지 않으면 무시 */ } } catch (e) {}
    refreshBadges(true);
    try { document.dispatchEvent(new CustomEvent('ktl:tickets', { detail: { total: total(), delta: -n } })); } catch (e2) {}
    return true;
  }
  function add(n, source) {
    n = Math.round(num(n) || 0); if (n <= 0) return total();
    if (isVip()) return total();                    /* VIP 는 열람권 적립 없음 */
    var tk = loadTk();
    tk.count = num(tk.count) + n; saveTk(tk);
    setShared(sharedRemaining() + n);
    refreshBadges(true);
    parade(n, source);
    try { document.dispatchEvent(new CustomEvent('ktl:tickets', { detail: { total: total(), delta: n, source: source || '' } })); } catch (e) {}
    try { if (window.KP && KP.track) KP.track('ticket_grant', { source: source || 'ktl', reward: n, total: total() }); } catch (e2) {}
    return total();
  }
  function exchangeTicket() {
    if (total() < 1) return false;
    if (isVip()) return false;
    if (!spend(1)) return false;
    nyangAdd(EXCHANGE_UNITS);
    try { if (window.KP && KP.toast) KP.toast(t('exchangeOk', { U: t('unit') })); } catch (e) {}
    try { document.dispatchEvent(new CustomEvent('ktl:exchange', { detail: { units: EXCHANGE_UNITS } })); } catch (e2) {}
    return true;
  }

  /* ---------- 초대 링크 / 공유 +1 (하루 최대 2장) ---------- */
  function inviteLink() {
    try {
      var m = member();
      if (m && m.referral_link) return m.referral_link;
      var r = ls('knplay_myref_v1') || ls(K_SELF_REF);
      if (r) return location.origin + location.pathname.replace(/index\.html$/, '') + '?ref=' + encodeURIComponent(r);
      if (window.KP && KP.duel && KP.duel.myRef) return location.origin + location.pathname.replace(/index\.html$/, '') + '?ref=' + encodeURIComponent(KP.duel.myRef());
    } catch (e) {}
    return location.origin + '/?ref=friend';
  }
  function copyText(txt) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(txt).catch(function () {}); return true; }
    } catch (e) {}
    try {
      var ta = document.createElement('textarea'); ta.value = txt; ta.style.cssText = 'position:fixed;left:-9999px;top:0';
      document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e1) {} document.body.removeChild(ta);
      return true;
    } catch (e2) { return false; }
  }
  function shareAction() {
    if (isVip()) { copyText(inviteLink()); return false; }
    if (shareLeftToday() <= 0) { if (modalEl) refreshModal(); return false; }
    copyText(inviteLink());
    markShareUsed();
    add(SHARE_REWARD, 'share');
    try { if (window.KP && KP.toast) KP.toast(t('shareCopied')); } catch (e) {}
    if (modalEl) refreshModal();
    return true;
  }
  function doShare(btn) { return shareAction(); }

  /* ---------- 열람권 모달 (현황 · 무료 받기 순차 펀널 · 게임머니 교환) ---------- */
  var modalEl = null;
  function closeModal() { if (modalEl && modalEl.parentNode) modalEl.parentNode.removeChild(modalEl); modalEl = null; }
  function row(iconTitle, sub, btnLabel, onClick, btnAttrs, btnHref) {
    var r = document.createElement('div'); r.className = 'ktl-row';
    var b = document.createElement('b'); b.textContent = iconTitle; r.appendChild(b);
    var s = document.createElement('small'); s.textContent = sub; r.appendChild(s);
    var btn;
    if (btnHref) { btn = document.createElement('a'); btn.href = btnHref; /* 2026-12-23 #5 — 내부 링크(회원·구독)는 같은 창에서 이동해 앱 창 중첩 방지 */ }
    else { btn = document.createElement('button'); btn.type = 'button'; }
    btn.className = 'ktl-btn ktl-btn--gold' + (btnHref ? '' : '');
    btn.textContent = btnLabel;
    if (onClick) btn.addEventListener('click', onClick);
    if (btnAttrs) for (var k in btnAttrs) btn.setAttribute(k, btnAttrs[k]);
    r.appendChild(btn);
    return r;
  }
  function missionHref() {
    var a = document.querySelector('[data-km-ai-mission] a[href]');
    if (a && a.href) return a.href;
    var prop = document.querySelector('#km-ai-mission a[href], .km-aimis a[href]');
    if (prop && prop.href) return prop.href;
    return 'https://korenart.kr/store/member/?lang=' + LANG;
  }
  function refreshModal() {
    if (!modalEl) return;
    var n = total(), vip = isVip();
    var c = modalEl.querySelector('[data-ktl-count]'); if (c) c.textContent = t('modalCount', { N: n });
    var ex = modalEl.querySelector('[data-ktl-ex]');
    if (ex) {
      if (vip) { ex.hidden = true; }
      else { ex.disabled = n < 1; ex.setAttribute('data-has-ticket', n >= 1 ? '1' : '0'); }
    }
    var exn = modalEl.querySelector('[data-ktl-exnote]'); if (exn) exn.textContent = n < 1 && !vip ? t('exchangeNone') : t('exchangeNote', { U: t('unit') });
    var sh = modalEl.querySelector('[data-ktl-share]');
    if (sh) {
      var left = shareLeftToday();
      sh.disabled = left <= 0;
      sh.textContent = left <= 0 ? t('shareCap') : (vip ? t('quietShare') : t('shareB'));
      if (vip) { sh.className = 'ktl-btn ktl-btn--ghost'; sh.disabled = false; }
    }
    var cap = modalEl.querySelector('[data-ktl-sharecap]');
    if (cap) cap.textContent = shareLeftToday() <= 0 ? t('shareCap') : '';
    refreshBadges(false);
  }
  function openModal() {
    ensureCss();
    closeModal();
    var vip = isVip(), logged = isLoggedIn(), mission = missionDone(), n = total();
    var back = document.createElement('div'); back.className = 'ktl-back'; back.id = 'ktl-modal';
    back.setAttribute('data-ktl-modal', '1');
    back.addEventListener('click', function (e) { if (e.target === back) closeModal(); });
    var box = document.createElement('div'); box.className = 'ktl-box'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
    box.appendChild((function () { var x = document.createElement('button'); x.type = 'button'; x.className = 'ktl-x'; x.setAttribute('aria-label', t('close')); x.textContent = '✕'; x.addEventListener('click', closeModal); return x; })());
    var h = document.createElement('h2'); h.className = 'ktl-h'; h.textContent = t('modalTitle'); box.appendChild(h);
    var cnt = document.createElement('div'); cnt.className = 'ktl-count'; cnt.setAttribute('data-ktl-count', '1'); cnt.textContent = vip ? t('vip') : t('modalCount', { N: n }); box.appendChild(cnt);
    var def = document.createElement('p'); def.className = 'ktl-def'; def.textContent = t('def'); box.appendChild(def);

    if (vip) {
      var vn = document.createElement('div'); vn.className = 'ktl-vipnote'; vn.setAttribute('data-ktl-vipnote', '1'); vn.textContent = t('vipNote'); box.appendChild(vn);
    } else {
      /* 🎫 1장 → 게임머니 교환 */
      var ex = document.createElement('button'); ex.type = 'button'; ex.className = 'ktl-ex'; ex.setAttribute('data-ktl-ex', '1');
      ex.textContent = t('exchange'); ex.disabled = n < 1;
      ex.addEventListener('click', function () {
        if (exchangeTicket()) { refreshModal(); try { if (window.KP && KP.toast) KP.toast(t('exchangeOk', { U: t('unit') })); } catch (e) {} }
        else { try { if (window.KP && KP.toast) KP.toast(t('exchangeNone')); } catch (e2) {} }
      });
      box.appendChild(ex);
      var exn = document.createElement('p'); exn.className = 'ktl-exnote'; exn.setAttribute('data-ktl-exnote', '1'); exn.textContent = n < 1 ? t('exchangeNone') : t('exchangeNote', { U: t('unit') }); box.appendChild(exn);
    }

    /* 순차 스마트 펀널 — 완료 항목은 숨김 */
    if (!vip) {
      var sect = document.createElement('div'); sect.className = 'ktl-sect'; sect.textContent = t('earnTitle'); box.appendChild(sect);
      if (!logged) {
        box.appendChild(row(t('emailT'), t('emailS'), t('emailB'), function () {
          closeModal();
          try {
            if (window.KorenartMember && KorenartMember.openSignup) { KorenartMember.openSignup({ lang: LANG }); return; }
            if (window.KP && KP.gate && KP.gate.openEmailSignup) { KP.gate.openEmailSignup(); return; }
          } catch (e) {}
          location.href = 'https://korenart.kr/store/member/?lang=' + LANG;
        }, { 'data-ktl-email': '1' }));
      }
      if (!mission) {
        box.appendChild(row(t('missionT'), t('missionS'), t('missionB'), null, { 'data-ktl-mission': '1' }, missionHref()));
      }
    }
    /* 친구 초대 — VIP 는 조용한 선택 버튼만 */
    var shRow = document.createElement('div'); shRow.className = 'ktl-row';
    if (!vip) {
      var sb = document.createElement('b'); sb.textContent = t('shareT'); shRow.appendChild(sb);
      var ss = document.createElement('small'); ss.textContent = t('shareS'); shRow.appendChild(ss);
    }
    var shBtn = document.createElement('button'); shBtn.type = 'button'; shBtn.className = 'ktl-btn ktl-btn--gold'; shBtn.setAttribute('data-ktl-share', '1');
    shBtn.textContent = vip ? t('quietShare') : (shareLeftToday() <= 0 ? t('shareCap') : t('shareB'));
    if (!vip) shBtn.disabled = shareLeftToday() <= 0;
    shBtn.addEventListener('click', function () {
      if (vip) { copyText(inviteLink()); try { if (window.KP && KP.toast) KP.toast(t('shareCopied')); } catch (e) {} return; }
      doShare(shBtn); try { if (window.KorenartMember && KorenartMember.fillReferralBlocks) KorenartMember.fillReferralBlocks(); } catch (e1) {}
    });
    shRow.appendChild(shBtn);
    if (!vip) { var cap = document.createElement('div'); cap.className = 'ktl-cap'; cap.setAttribute('data-ktl-sharecap', '1'); cap.textContent = shareLeftToday() <= 0 ? t('shareCap') : ''; shRow.appendChild(cap); }
    box.appendChild(shRow);

    if (!vip) {
      var subRow = row(t('subT'), t('subS'), t('subB'), null, { 'data-ktl-sub': '1' }, (function () { try { if (window.KP && KP.nyang && KP.nyang.subUrl) return KP.nyang.subUrl(); } catch (e) {} return 'https://korenart.kr/store/' + LANG + '/?subscribe=1'; })());
      box.appendChild(subRow);
    }
    box.appendChild((function () { var cl = document.createElement('button'); cl.type = 'button'; cl.className = 'ktl-btn ktl-btn--ghost'; cl.style.cssText = 'width:100%;margin-top:6px'; cl.textContent = t('close'); cl.addEventListener('click', closeModal); return cl; })());
    back.appendChild(box);
    document.body.appendChild(back);
    modalEl = back;
    try { if (window.KP && KP.track) KP.track('ticket_modal_open', { lang: LANG, vip: vip, total: n }); } catch (e) {}
    return back;
  }

  /* ---------- 이벤트 / 동기화 ---------- */
  try {
    window.addEventListener('storage', function (ev) {
      if (!ev || !ev.key) return;
      if (ev.key === K_TK || ev.key === K_SHARED || ev.key === K_MEMBER || ev.key === K_NAV || ev.key === K_WELCOME) { refreshBadges(false); refreshModal(); }
    });
    document.addEventListener('km:member', function () { refreshBadges(false); refreshModal(); });
    document.addEventListener('click', function (e) {
      var tgt = e.target && e.target.closest ? e.target.closest('[data-mpf="tickets"]') : null;
      if (!tgt) return;
      if (document.getElementById('mpf') && tgt.getAttribute('data-ktl-badge') !== '1') {
        /* master-frame 배지도 KTlLoop 모달을 연다 */
        e.preventDefault(); openModal();
      }
    }, true);
  } catch (e) {}

  var booted = false;
  function boot() {
    if (booted) return;
    booted = true;
    try {
      ensureCss();
      injectReadBadge();
      refreshBadges(false);
      setInterval(function () { refreshBadges(false); }, 2500);
    } catch (e) {}
  }
  /* 2026-12-23 #10 — defer 스크립트 실행 시점(readyState=interactive)에는 아직 master-frame 이 mount 되기 전이라
     플로팅 배지가 먼저 생기고 인라인 배지가 중복됐다. DOMContentLoaded(모든 defer 실행·mount 직후) 뒤로 미룬다. */
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 0); });
  else if (document.readyState === 'interactive') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 0); });
  else setTimeout(boot, 0);

  window.KTlLoop = {
    lang: LANG, t: t, TX: TX,
    total: total, badgeText: badgeText, refreshBadges: refreshBadges, bumpBadges: bumpBadges,
    add: add, spend: spend, exchangeTicket: exchangeTicket,
    isVip: isVip, isLoggedIn: isLoggedIn, missionDone: missionDone,
    shareUsedToday: shareUsedToday, shareLeftToday: shareLeftToday, DAILY_SHARE_CAP: DAILY_SHARE_CAP,
    SHARE_REWARD: SHARE_REWARD, INVITE_REWARD: INVITE_REWARD, DAILY_GAME_CAP: DAILY_GAME_CAP, EXCHANGE_UNITS: EXCHANGE_UNITS,
    isSelfRef: isSelfRef, rememberMyRef: rememberMyRef, myRefCodes: myRefCodes,
    parade: parade, openModal: openModal, closeModal: closeModal, refreshModal: refreshModal,
    inviteLink: inviteLink, share: shareAction
  };
})();
