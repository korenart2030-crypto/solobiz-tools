/* ============================================================
   Wave 15 — 반려친구 친절 모드 연결기 (kp-pet-friendly.js) · 2026-12-24
   ------------------------------------------------------------
   · 데이터: assets/data/pet-friendly-mode-7lang.json (7개국 · 랜덤 0%)
   · 기존 말풍선(korenPetBubble.say)에 customText 로 장면 대사를 띄운다
   · 첫 방문 1회 기능 안내 · 미션/티켓 획득 응원 · 반복 3회째에
     부드러운 '구독 혜택 한눈에' 1장(kp-sub-spotlight) CTA 토스트
   · 방해 0: 대국(body.playing) · 정독(/read/) · 상세 열림(body.detail-open) 이면 안 띄움
   · 밤 22:00~07:59 자동 무음: 소리는 기존 pet-event-bubble 이 시간으로 차단.
     야간에는 토스트 소리도 0 (별도 오디오 없음)
   ============================================================ */
(function (g) {
  'use strict';
  if (g.KPPetFriendly && g.KPPetFriendly.version) return;

  var VERSION = '2026-12-24-w15';
  var DATA = {"version":"2026-12-24-w15","note":"Wave 15 — 반려친구 친절 모드 대사 7개국. 기능 안내 + 미션 응원 + 반복 노출 시 구독 혜택 1장(kp-sub-spotlight) 연결. 랜덤 0%(결정론), 대국·정독 중 방해 0, 밤 22:00~07:59 자동 무음(말풍선은 유지·소리만 0).","langs":["ko","en","ja","zh","de","fr","es"],"scenes":["first_visit","welcome_back","feature_store","feature_read","feature_game","feature_fortune","feature_ticket","mission_cheer","ticket_gain","repeat_cheer","sub_soft_nudge","nudge_later","feature_sub"],"deterministic":true,"randomAllowed":false,"defaultDurationMs":2800,"durationMs":{"first_visit":3400,"welcome_back":2600,"feature_store":3000,"feature_read":3000,"feature_game":3200,"feature_fortune":3000,"feature_ticket":3200,"mission_cheer":2800,"ticket_gain":2600,"repeat_cheer":3200,"sub_soft_nudge":3600,"nudge_later":2400,"feature_sub":3200},"soundWindow":{"fromHour":8,"toHour":22,"note":"현지 08:00~21:59만 소리 재생 · 22:00~07:59 자동 무음"},"quietPolicy":{"suppressDuring":["game_playing (body.playing)","reading_reader (/read/)","detail_open (body.detail-open)"],"nightSilentHours":{"from":22,"to":8},"repeatNudgeAfter":3,"repeatCountKeys":["kp_pet_repeat_v1"],"nudgeCooldownMs":86400000,"maxSpotlightPerSession":1,"spotlightComponent":"kp-sub-spotlight"},"block":{"first_visit":{"suppress":["game_playing","detail_open"],"nightSoundOnly":true},"welcome_back":{"suppress":["game_playing","detail_open"],"nightSoundOnly":true},"feature_store":{"suppress":["game_playing","detail_open"],"nightSoundOnly":true},"feature_read":{"suppress":["reader","game_playing","detail_open"],"nightSoundOnly":true},"feature_game":{"suppress":["game_playing","detail_open"],"allowOnResult":true,"nightSoundOnly":true},"feature_fortune":{"suppress":["game_playing","detail_open"],"nightSoundOnly":true},"feature_ticket":{"suppress":["game_playing","detail_open"],"nightSoundOnly":true},"mission_cheer":{"suppress":["game_playing","reader","detail_open"],"nightSoundOnly":true},"ticket_gain":{"suppress":["game_playing","reader","detail_open"],"nightSoundOnly":true},"repeat_cheer":{"suppress":["game_playing","reader","detail_open"],"nightSoundOnly":true},"sub_soft_nudge":{"suppress":["game_playing","reader","detail_open"],"nightSoundOnly":true,"opensSpotlight":"kp-sub-spotlight"},"nudge_later":{"suppress":["game_playing","reader","detail_open"],"nightSoundOnly":true},"feature_sub":{"suppress":["game_playing","reader","detail_open"],"nightSoundOnly":true}},"strings":{"ko":{"first_visit":"안녕하세요! 저는 이 사이트의 반려친구예요. 위쪽 개집을 누르면 제 상태를 볼 수 있고, 열람권은 오른쪽 위 🎫에서 확인해요. 궁금한 건 저한테 물어보세요!","welcome_back":"다시 오셨어요! 오늘도 제가 옆에서 도와드릴게요.","feature_store":"여기는 책·웹툰·수험서를 모아 둔 책방이에요. 표지를 누르면 미리보기가 바로 열려요.","feature_read":"여기는 독서 화면이에요. 위쪽 상품 안내에서 정가·특가를 보고, 열람권으로 잠긴 부분을 열 수 있어요.","feature_game":"여기는 무료 게임 놀이터예요! 시작과 결과 화면에서만 제가 응원할게요. 대국 중에는 조용히 있을게요.","feature_fortune":"생년월일시만 넣으면 오늘의 운과 2027 신수를 무료로 풀어 드려요!","feature_ticket":"오른쪽 위 🎫 열람권은 잠긴 부분을 끝까지 여는 티켓이에요. 미션으로 더 받을 수 있어요.","mission_cheer":"좋아요! 미션 하나 완료했어요. 이 기세로 하나 더 해 볼까요?","ticket_gain":"열람권 도착! 보고 싶던 책에 바로 쓰시면 돼요.","repeat_cheer":"오늘 세 번이나 미션을 해 주셨네요! 열심히 하시는 만큼 광고 없이 한 번에 보는 방법도 있어요.","sub_soft_nudge":"잠깐! 귀찮게 하려는 건 아니고요 — 광고·미션 없이 다 보는 구독 혜택을 한 장으로 정리해 놨어요. 필요할 때만 눌러 보세요.","nudge_later":"좋아요, 나중에 편할 때 보셔도 돼요!","feature_sub":"구독하면 광고·제휴 배너·미션이 0%가 되고, 책·웹툰·사주·게임·AI 정밀 인생 상담이 한 번에 열려요.","nudgeCta":"혜택 1장 보기"},"en":{"first_visit":"Hi! I'm your companion on this site. Tap the little house at the top to see how I'm doing, and check your book passes in 🎫 at the top right. Ask me anything!","welcome_back":"You're back! I'll be right here to help again today.","feature_store":"This is the book shop — e-books, webtoons and exam guides. Tap a cover to open the preview right away.","feature_read":"This is the reading screen. See the regular and sale price at the top, and use a book pass to open the locked part.","feature_game":"This is the free game playground! I'll cheer only at the start and result screens, and stay quiet while you play.","feature_fortune":"Just enter your birth date and time to get your reading for today and 2027, free.","feature_ticket":"Your 🎫 book passes at the top right open the locked part to the end. You can earn more with missions.","mission_cheer":"Nice! One mission done. Shall we try one more?","ticket_gain":"A book pass arrived! Use it on the book you want to read.","repeat_cheer":"That's three missions today! Since you're working hard, there's also a way to see everything at once without ads.","sub_soft_nudge":"Quick note — I don't mean to nag: I've put the ad-free, mission-free subscription benefits on one card. Tap it only when you're curious.","nudge_later":"Sure, take a look whenever it's convenient!","feature_sub":"With a subscription you get 0% ads, affiliate banners and missions — books, webtoons, readings, games and the AI Life Guide all in one.","nudgeCta":"See the one card"},"ja":{"first_visit":"こんにちは！私はこのサイトの相棒です。上の小屋を押すと私の状態が見られます。閲覧券は右上の🎫で確認してくださいね。何でも聞いてください！","welcome_back":"おかえりなさい！今日もそばでお手伝いします。","feature_store":"ここは本・ウェブトゥーン・問題集の書店です。表紙を押すとプレビューがすぐ開きます。","feature_read":"ここは読書画面です。上の商品案内で定価・特価を見て、閲覧券で鍵のかかった部分を開けます。","feature_game":"ここは無料ゲームの広場です！応援は開始と結果画面だけ。対局中は静かにしています。","feature_fortune":"生年月日と時間を入れるだけで、今日の運と2027年の運勢を無料で鑑定します！","feature_ticket":"右上の🎫閲覧券は、鍵のかかった部分を最後まで開くチケットです。ミッションでもっと増やせます。","mission_cheer":"いいですね！ミッションを1つクリアしました。この調子でもう1つやってみますか？","ticket_gain":"閲覧券が届きました！読みたかった本にすぐ使えます。","repeat_cheer":"今日はもう3回もミッションをやりましたね！頑張るあなたには、広告なしでまとめて見る方法もあります。","sub_soft_nudge":"ちょっとだけ — しつこくするつもりはありません。広告・ミッションなしで全部見られるサブスク特典を1枚にまとめました。気が向いたときだけ押してくださいね。","nudge_later":"はい、お好きなときにどうぞ！","feature_sub":"サブスクなら広告・提携バナー・ミッションが0%になり、本・ウェブトゥーン・占い・ゲーム・AI 精密 人生相談が一度に使えます。","nudgeCta":"特典を1枚で見る"},"zh":{"first_visit":"嗨！我是這個網站的毛小孩。按上方的小屋就能看到我的狀態，閱覽券在右上角的 🎫 裡。有問題都可以問我喔！","welcome_back":"你回來了！今天我也會陪在你身邊幫忙。","feature_store":"這裡是電子書・條漫・考試教材的書店。按封面就能馬上打開預覽。","feature_read":"這裡是閱讀畫面。從上方商品說明查看定價・特價，用閱覽券就能解鎖被鎖住的部分。","feature_game":"這裡是免費遊戲樂園！我只會在開始和結果畫面為你加油，對局中會安靜不打擾。","feature_fortune":"只要輸入出生年月日時，就能免費解析今天的運勢和 2027 年運勢！","feature_ticket":"右上角的 🎫 閱覽券是解鎖全書的票券，也可以用任務再拿更多喔。","mission_cheer":"太棒了！完成了一個任務。要不要趁這股氣勢再做一個？","ticket_gain":"閱覽券到手！快用在你想看的那本書上吧。","repeat_cheer":"今天已經做了三次任務了呢！看你這麼努力，也有一種不用廣告就能一次看完的方式喔。","sub_soft_nudge":"小小提醒 — 不是要吵你：我把無廣告、無任務的訂閱權益整理成一張卡片了。想看的時候再按就好。","nudge_later":"好的，方便的時候再看就好！","feature_sub":"訂閱後廣告・聯盟橫幅・任務 0%，電子書、條漫、命理、遊戲和 AI 精密人生諮詢一次開通。","nudgeCta":"看權益一張卡"},"de":{"first_visit":"Hallo! Ich bin dein Begleiter auf dieser Seite. Tippe oben auf das kleine Haus, um meinen Status zu sehen, und deine Lesepässe findest du oben rechts unter 🎫. Frag mich einfach!","welcome_back":"Willkommen zurück! Ich helfe dir heute wieder von der Seite.","feature_store":"Hier ist der Buchladen — E-Books, Webtoons und Prüfungsvorbereitung. Tippe auf ein Cover, um die Leseprobe sofort zu öffnen.","feature_read":"Das ist die Leseansicht. Oben siehst du Listen- und Aktionspreis, und mit einem Lesepass öffnest du den gesperrten Teil.","feature_game":"Hier ist der kostenlose Spielplatz! Ich feuere dich nur am Start- und Ergebnisbildschirm an und bleibe während des Spiels still.","feature_fortune":"Gib einfach Geburtsdatum und -zeit ein — dein Horoskop für heute und 2027 ist kostenlos.","feature_ticket":"Deine 🎫 Lesepässe oben rechts öffnen den gesperrten Teil bis zum Ende. Mit Missionen bekommst du mehr.","mission_cheer":"Super! Eine Mission geschafft. Wollen wir gleich noch eine machen?","ticket_gain":"Ein Lesepass ist da! Setz ihn gleich für dein Wunschbuch ein.","repeat_cheer":"Heute schon drei Missionen! Weil du so fleißig bist: Es gibt auch einen Weg, alles auf einmal ohne Werbung zu sehen.","sub_soft_nudge":"Kurz gesagt — ich will nicht nerven: Die Abo-Vorteile ohne Werbung und ohne Missionen habe ich auf einer Karte zusammengefasst. Tippe nur drauf, wenn du neugierig bist.","nudge_later":"Klar, schau es dir an, wann es dir passt!","feature_sub":"Mit dem Abo: 0 % Werbung, Partnerbanner und Missionen — Bücher, Webtoons, Horoskope, Spiele und die KI-Lebensberatung in einem.","nudgeCta":"Die eine Karte ansehen"},"fr":{"first_visit":"Bonjour ! Je suis ton compagnon sur ce site. Touche la petite maison en haut pour voir comment je vais, et tes Pass Livre sont en haut à droite dans 🎫. Pose-moi toutes tes questions !","welcome_back":"Te revoilà ! Je reste à tes côtés aujourd’hui encore.","feature_store":"Ici c'est la librairie — ebooks, webtoons et préparation d'examens. Touche une couverture pour ouvrir l'extrait tout de suite.","feature_read":"C'est l'écran de lecture. En haut tu vois le prix normal et le prix promo, et un Pass Livre ouvre la partie verrouillée.","feature_game":"Ici c'est l'aire de jeux gratuits ! Je t'encourage seulement sur l'écran de départ et de résultat, et je reste silencieux pendant la partie.","feature_fortune":"Entre simplement ta date et ton heure de naissance — ton thème pour aujourd’hui et 2027 est gratuit.","feature_ticket":"Tes 🎫 Pass Livre en haut à droite ouvrent la partie verrouillée jusqu’au bout. Tu peux en gagner plus avec des missions.","mission_cheer":"Bravo ! Une mission de faite. On en tente une autre ?","ticket_gain":"Un Pass Livre est arrivé ! Utilise-le sur le livre qui te plaît.","repeat_cheer":"Déjà trois missions aujourd'hui ! Comme tu es assidu, il existe aussi un moyen de tout voir d'un coup sans pub.","sub_soft_nudge":"Petit mot — je ne veux pas t'ennuyer : j'ai résumé les avantages de l'abonnement sans pub ni mission sur une seule carte. Touche-la seulement si ça t'intéresse.","nudge_later":"Bien sûr, regarde quand ça t'arrange !","feature_sub":"Avec l'abonnement : 0 % de pub, de bandeaux partenaires et de missions — livres, webtoons, thèmes, jeux et le Conseil IA Vie & Avenir en un seul.","nudgeCta":"Voir la carte unique"},"es":{"first_visit":"¡Hola! Soy tu compañero en este sitio. Toca la casita de arriba para ver cómo estoy, y tus Pases de lectura están arriba a la derecha en 🎫. ¡Pregúntame lo que quieras!","welcome_back":"¡Has vuelto! Hoy también te ayudo desde aquí.","feature_store":"Aquí está la librería: ebooks, webtoons y guías de examen. Toca una portada para abrir la vista previa al instante.","feature_read":"Esta es la pantalla de lectura. Arriba ves el precio normal y la oferta, y con un Pase de lectura abres la parte bloqueada.","feature_game":"¡Aquí está el parque de juegos gratis! Solo te animo en la pantalla de inicio y de resultado, y me quedo callado durante la partida.","feature_fortune":"Solo escribe tu fecha y hora de nacimiento y tienes tu lectura de hoy y de 2027 gratis.","feature_ticket":"Tus 🎫 Pases de lectura arriba a la derecha abren la parte bloqueada hasta el final. Puedes ganar más con misiones.","mission_cheer":"¡Genial! Una misión completada. ¿Probamos otra?","ticket_gain":"¡Llegó un Pase de lectura! Úsalo en el libro que quieras leer.","repeat_cheer":"¡Ya van tres misiones hoy! Como te esfuerzas tanto, también hay una forma de verlo todo de una vez sin anuncios.","sub_soft_nudge":"Un momento — no quiero molestar: resumí las ventajas de la suscripción sin anuncios ni misiones en una sola tarjeta. Tócala solo si te interesa.","nudge_later":"Claro, míralo cuando te venga bien.","feature_sub":"Con la suscripción: 0 % de anuncios, banners de socios y misiones — libros, webtoons, lecturas, juegos y la Guía IA de Vida en uno solo.","nudgeCta":"Ver la tarjeta única"}}};
  var LANGS = ['ko', 'en', 'ja', 'zh', 'de', 'fr', 'es'];
  var K_SEEN = 'kp_pet_friendly_seen_v1';
  var K_REPEAT = 'kp_pet_repeat_v1';
  var K_NUDGE_TS = 'kp_pet_nudge_ts_v1';

  function normLang(v) {
    v = String(v || '').toLowerCase();
    if (v.indexOf('zh') === 0) return 'zh';
    v = v.slice(0, 2);
    return LANGS.indexOf(v) >= 0 ? v : '';
  }
  function detectLang() {
    try {
      var m = String(location.pathname || '').match(/\/(ko|en|ja|zh|de|fr|es)(?:\/|\.|$)/i);
      if (m) return m[1].toLowerCase();
      var h = normLang(document.documentElement.getAttribute('lang') || document.documentElement.getAttribute('data-lang'));
      if (h) return h;
    } catch (e) {}
    return 'ko';
  }
  var LANG = detectLang();
  function T(name) {
    var s = (DATA && DATA.strings && (DATA.strings[LANG] || DATA.strings.ko)) || {};
    return s[name] || '';
  }
  function isPaid() {
    try { if (g.KPV15 && typeof g.KPV15.isPaid === 'function') return g.KPV15.isPaid(); } catch (e0) {}
    try {
      if (g.KorenartMember && typeof g.KorenartMember.isAdFree === 'function') { try { if (g.KorenartMember.isAdFree()) return true; } catch (e1) {} }
      var m = null; try { m = JSON.parse(localStorage.getItem('korenart_member_v1') || 'null'); } catch (e2) {}
      if (m) {
        if (m.ad_free === true) return true;
        if (m.ad_free !== false && m.ad_free_until) { var t = Date.parse(m.ad_free_until); if (isFinite(t) && t > Date.now()) return true; }
      }
    } catch (e) {}
    return false;
  }
  function isReader() { try { return /^\/read(\/|$)/.test(String(location.pathname || '')); } catch (e) { return false; } }
  function isBlocked(scene) {
    try {
      var cl = document.body && document.body.classList;
      if (isReader()) return true;
      if (cl && (cl.contains('playing') || cl.contains('detail-open'))) return true;
    } catch (e) {}
    return false;
  }
  function getJSON(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } }
  function setJSON(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  function say(scene) {
    if (isBlocked(scene)) return false;
    var txt = T(scene);
    if (!txt) return false;
    var dur = (DATA && DATA.durationMs && DATA.durationMs[scene]) || (DATA && DATA.defaultDurationMs) || 2800;
    try {
      if (g.korenPetBubble && typeof g.korenPetBubble.say === 'function') {
        return g.korenPetBubble.say('friendly_' + scene, txt, null, { duration: dur });
      }
    } catch (e) {}
    return false;
  }

  /* ---------- CTA 토스트 (반복 3회째 → 구독 혜택 1장 연결) ---------- */
  var toast = null;
  function removeToast() { try { if (toast && toast.parentNode) toast.parentNode.removeChild(toast); } catch (e) {} toast = null; }
  function showToast() {
    if (isPaid() || isBlocked('sub_soft_nudge')) return;
    if (toast) return;
    toast = document.createElement('div');
    toast.className = 'kp-ftoast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('data-kp-ftoast', '1');
    var p = document.createElement('p');
    p.className = 'kp-ftoast__t';
    p.textContent = T('sub_soft_nudge');
    toast.appendChild(p);
    var row = document.createElement('div');
    row.className = 'kp-ftoast__row';
    var cta = document.createElement('button');
    cta.type = 'button';
    cta.className = 'kp-ftoast__cta';
    cta.setAttribute('data-kp-ftoast-cta', '1');
    cta.textContent = T('nudgeCta') || '👑';
    var later = document.createElement('button');
    later.type = 'button';
    later.className = 'kp-ftoast__later';
    later.setAttribute('data-kp-ftoast-later', '1');
    later.textContent = T('nudge_later') || 'OK';
    row.appendChild(cta); row.appendChild(later);
    toast.appendChild(row);
    toast.addEventListener('click', function (ev) {
      var t = ev.target;
      if (t && t.closest && t.closest('[data-kp-ftoast-cta]')) {
        ev.preventDefault();
        try { if (g.KPV15Spotlight && g.KPV15Spotlight.open) g.KPV15Spotlight.open(); } catch (e) {}
        removeToast();
      } else if (t && t.closest && t.closest('[data-kp-ftoast-later]')) {
        ev.preventDefault();
        try { setJSON(K_NUDGE_TS, Date.now()); } catch (e2) {}
        removeToast();
      }
    });
    document.body.appendChild(toast);
    setTimeout(removeToast, 14000);
  }

  /* ---------- 반복 계수 → 3회째 부드러운 구독 제안 ---------- */
  function maybeNudge() {
    if (isPaid()) return;
    var n = parseInt(getJSON(K_REPEAT, 0), 10) || 0;
    var after = (DATA && DATA.quietPolicy && DATA.quietPolicy.repeatNudgeAfter) || 3;
    if (n < after) return;
    var cooldown = (DATA && DATA.quietPolicy && DATA.quietPolicy.nudgeCooldownMs) || 86400000;
    var last = parseInt(getJSON(K_NUDGE_TS, 0), 10) || 0;
    if (last && (Date.now() - last) < cooldown) return;
    if (isBlocked('sub_soft_nudge')) return;
    say('repeat_cheer');
    setTimeout(function () {
      say('sub_soft_nudge');
      setTimeout(showToast, 1100);
    }, 1200);
    try { setJSON(K_NUDGE_TS, Date.now()); } catch (e) {}
  }
  function bumpRepeat() {
    var n = (parseInt(getJSON(K_REPEAT, 0), 10) || 0) + 1;
    try { setJSON(K_REPEAT, n); } catch (e) {}
    maybeNudge();
    return n;
  }

  /* ---------- 첫 방문 안내 (기기당 1회 · 장면별 1회) ---------- */
  function kindOf() {
    var p = String(location.pathname || '');
    if (/^\/store\//.test(p)) return 'store';
    if (/^\/read\//.test(p)) return 'read';
    if (/^\/play\/fortune\//.test(p)) return 'fortune';
    if (/^\/play\/tarot\//.test(p)) return 'fortune';
    if (/^\/play\//.test(p)) return 'game';
    if (/^\/pet\//.test(p)) return 'pet';
    if (/^\/shop\//.test(p)) return 'store';
    if (/^\/community\//.test(p)) return 'store';
    return '';
  }
  var FEATURE = { store: 'feature_store', read: 'feature_read', game: 'feature_game', fortune: 'feature_fortune' };

  function firstVisitAndFeature() {
    var seen = getJSON(K_SEEN, {});
    if (typeof seen !== 'object' || !seen) seen = {};
    var kind = kindOf();
    var did = false;
    if (!seen.first) {
      seen.first = 1; did = true;
      say('first_visit');
    } else if (FEATURE[kind] && !seen[FEATURE[kind]]) {
      seen[FEATURE[kind]] = 1; did = true;
      setTimeout(function () { say(FEATURE[kind]); }, 900);
    }
    if (did) setJSON(K_SEEN, seen);
  }

  /* ---------- 티켓 변화 훅: 획득 응원 + 반복 계수 ---------- */
  var lastTotal = null;
  /* ==== WAVE15.5 (#76167) — 재접속·페이지 이동 사이 잔액 증가분 리액션 ====
     lastTotal 은 페이지마다 null 로 초기화돼 '다시 접속하니 1장→2장' 같은 증가분(delta)을 놓쳤다.
     → 직전에 화면에 보여 준 잔액을 kp_last_seen_tickets_v1 에 남기고, 현재 잔액이 더 크면
       반려친구 리액션 + 배지 반짝 + 정확한 +N장 이유(source 별) 안내를 띄운다.
     ※ 거짓 이유 금지: 실제로 없는 '재방문 보너스' 같은 문구는 쓰지 않는다.
     ※ 야간(22:00~07:59) 무음은 말풍선 모듈(korenPetBubble)이 그대로 차단한다(말풍선만 보이고 소리 0). */
  var K_LAST_SEEN = 'kp_last_seen_tickets_v1';
  var K_LAST_SRC = 'kp_last_reward_src_v1';
  var TICKET_GAIN_TXT = {
    ko: '반가워요! 열람권이 +{N}장 늘었어요 — {reason}',
    en: 'Welcome back! You got +{N} book pass — {reason}',
    ja: 'おかえりなさい！閲覧券が +{N}枚 増えました — {reason}',
    zh: '歡迎回來！閱覽券 +{N} 張 — {reason}',
    de: 'Willkommen zurück! +{N} Lese-Pass dazu — {reason}',
    fr: 'Bon retour ! +{N} pass ajouté — {reason}',
    es: '¡Bienvenido de nuevo! +{N} pase más — {reason}'
  };
  var TICKET_REASON = {
    ko: { signup: '가입 웰컴 열람권이에요', invite: '친구 초대·공유 보상이에요', read: '정독 완료 보상이에요', pet: '반려친구 보너스예요', shop: '쇼핑 구경 보상이에요', mission: '미션 완료 보상이에요', install: '홈 화면 추가 보상이에요', game: '게임 단계 보상이에요', sync: '회원 동기화로 반영된 잔액이에요' },
    en: { signup: 'your sign-up welcome pass', invite: 'your friend invite/share reward', read: 'your reading reward', pet: 'your companion bonus', shop: 'your shopping browse reward', mission: 'your mission reward', install: 'your home screen add-on reward', game: 'your game stage reward', sync: 'synced from your member balance' },
    ja: { signup: '入会ウェルカム閲覧券です', invite: '友だち招待・共有報酬です', read: '読了ボーナスです', pet: '相棒ボーナスです', shop: 'お買い物閲覧報酬です', mission: 'ミッション達成報酬です', install: 'ホーム画面追加ボーナスです', game: 'ゲームステージ報酬です', sync: '会員データの同期による反映です' },
    zh: { signup: '註冊歡迎閱覽券', invite: '好友邀請・分享獎勵', read: '閱讀完成獎勵', pet: '寵物夥伴獎勵', shop: '瀏覽購物獎勵', mission: '任務完成獎勵', install: '加入主畫面獎勵', game: '遊戲關卡獎勵', sync: '會員同步的餘額' },
    de: { signup: 'dein Anmelde-Willkommenspass', invite: 'deine Freunde-Einladung-Prämie', read: 'deine Lese-Prämie', pet: 'dein Begleiter-Bonus', shop: 'deine Shopping-Prämie', mission: 'deine Missions-Prämie', install: 'deine Startbildschirm-Prämie', game: 'deine Spielstufen-Prämie', sync: 'aus deinem Mitgliedskonto synchronisiert' },
    fr: { signup: 'le pass de bienvenue d’inscription', invite: 'la récompense de partage/invitation', read: 'la récompense de lecture', pet: 'le bonus de votre compagnon', shop: 'la récompense de visite shopping', mission: 'la récompense de mission', install: 'la récompense d’ajout à l’écran d’accueil', game: 'la récompense d’étape de jeu', sync: 'synchronisé avec votre solde membre' },
    es: { signup: 'el pase de bienvenida por registrarte', invite: 'la recompensa por invitar/compartir', read: 'la recompensa de lectura', pet: 'el bono de tu compañero', shop: 'la recompensa por visitar la tienda', mission: 'la recompensa de misión', install: 'la recompensa por añadir a la pantalla de inicio', game: 'la recompensa de nivel del juego', sync: 'sincronizado con tu saldo de miembro' }
  };
  function ledgerTotal() {
    try { if (g.KPTicketLedger && typeof g.KPTicketLedger.total === 'function') { var n = Number(g.KPTicketLedger.total()); if (isFinite(n)) return Math.max(0, Math.round(n)); } } catch (e0) {}
    try { if (g.KTlLoop && typeof g.KTlLoop.total === 'function') { var m = Number(g.KTlLoop.total()); if (isFinite(m)) return Math.max(0, Math.round(m)); } } catch (e1) {}
    var tk = getJSON('knplay_tickets_v1', null), pb = getJSON('korenart_pickle_bonus_v1', null), w = getJSON('korenart_welcome_credit_v1', null), mb = getJSON('korenart_member_v1', null);
    var base = 0, pbOk = false;
    if (pb && typeof pb === 'object') { var exp = !!(pb.at && (Date.now() - Number(pb.at)) > 30 * 24 * 3600 * 1000); if (!exp) { pbOk = true; base = Number(pb.remaining) || 0; } }
    if (!pbOk && tk && typeof tk === 'object') base = Number(tk.count) || 0;
    var welcome = (w && typeof w === 'object' && !w.used) ? (Number(w.n) || 0) : 0;
    var mfree = (mb && typeof mb === 'object') ? (Number(mb.free_credits) || 0) : 0;
    return Math.max(0, Math.round(base + welcome + mfree));
  }
  function reasonKey(src) {
    src = String(src || '').toLowerCase();
    if (!src) return 'sync';
    if (/welcome|signup|email/.test(src)) return 'signup';
    if (/share|invite|referral/.test(src)) return 'invite';
    if (/read|book_unlock/.test(src)) return 'read';
    if (/pickle|pet|feed/.test(src)) return 'pet';
    if (/shop/.test(src)) return 'shop';
    if (/game|stage/.test(src)) return 'game';
    if (/install|pwa/.test(src)) return 'install';
    if (/mission|pdp_credit_cta|ticket_modal|ktl/.test(src)) return 'mission';
    return 'sync';
  }
  function rWhy(key) { var t = TICKET_REASON[LANG] || TICKET_REASON.ko; return t[key] || t.sync; }
  function rMsg(n, key) {
    var t = TICKET_GAIN_TXT[LANG] || TICKET_GAIN_TXT.ko;
    return String(t).replace('{N}', String(n)).replace('{reason}', rWhy(key));
  }
  function sayGainText(txt) {
    try {
      if (g.korenPetBubble && typeof g.korenPetBubble.say === 'function') {
        /* 리더(/read/)에서는 book_unlock 이벤트만 말풍선 허용 — 그 외에는 friendly_ticket_gain */
        return g.korenPetBubble.say(isReader() ? 'book_unlock' : 'friendly_ticket_gain', txt, null, { duration: 3600 });
      }
    } catch (e) {}
    return false;
  }
  function writeSeen(total, src) { try { setJSON(K_LAST_SEEN, { total: total, at: Date.now(), src: src || '' }); } catch (e) {} }
  function pulseBadge() {
    try { if (g.KTlLoop && typeof g.KTlLoop.refreshBadges === 'function') g.KTlLoop.refreshBadges(true); } catch (e0) {}
    try { document.dispatchEvent(new CustomEvent('km:member')); } catch (e1) {}
  }
  function checkTicketDelta() {
    try {
      var total = ledgerTotal();
      var prev = getJSON(K_LAST_SEEN, null);
      if (!prev || typeof prev.total !== 'number') { writeSeen(total); return 0; }
      if (total <= prev.total) { if (total < prev.total) writeSeen(total); return 0; }
      var delta = total - prev.total;
      var src = prev.src || '';
      if (!src) { var rec = getJSON(K_LAST_SRC, null); if (rec && rec.src && (Date.now() - (Number(rec.at) || 0)) < 30 * 60 * 1000) src = rec.src; }
      var key = reasonKey(src);
      writeSeen(total, src);
      try { setJSON(K_LAST_SRC, null); } catch (e1) {}
      sayGainText(rMsg(delta, key));
      pulseBadge();
      return delta;
    } catch (e) { return 0; }
  }
  function onTickets(ev) {
    try {
      var d = (ev && ev.detail) || {};
      var total = (typeof d.total === 'number') ? d.total : null;
      var delta = (typeof d.delta === 'number') ? d.delta : null;
      if (delta == null && total != null && lastTotal != null) delta = total - lastTotal;
      if (total != null) { lastTotal = total; if (delta != null && delta !== 0) writeSeen(total, d.source || ''); }
      if (delta != null && delta > 0) {
        if (d.source) { try { setJSON(K_LAST_SRC, { src: d.source, n: delta, at: Date.now() }); } catch (e2) {} }
        say('ticket_gain');
        bumpRepeat();
      }
    } catch (e) {}
  }

  g.KPPetFriendly = {
    version: VERSION,
    lang: LANG,
    data: DATA,
    say: say,
    bumpRepeat: bumpRepeat,
    maybeNudge: maybeNudge,
    showToast: showToast,
    feature: function (scene) { return say(scene); },
    refresh: firstVisitAndFeature,
    checkTicketDelta: checkTicketDelta
  };

  function boot() {
    try { document.addEventListener('ktl:tickets', onTickets); } catch (e0) {}
    try { document.addEventListener('kp:tickets-changed', onTickets); } catch (e1) {}
    setTimeout(firstVisitAndFeature, 1500);
    /* #76167 — 재접속·이동 사이 잔액 증가분을 직전 표시 잔액(kp_last_seen_tickets_v1)과 비교해 리액션 */
    setTimeout(checkTicketDelta, 2600);
    try { document.addEventListener('km:member', function () { setTimeout(checkTicketDelta, 500); }); } catch (e2) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})(window);
