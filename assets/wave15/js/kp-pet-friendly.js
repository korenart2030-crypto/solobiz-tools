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
  var DATA = {"version":"2026-12-24-w15","note":"Wave 15 — 반려친구 친절 모드 대사 7개국. 기능 안내 + 미션 응원 + 반복 노출 시 구독 혜택 1장(kp-sub-spotlight) 연결. 랜덤 0%(결정론), 대국·정독 중 방해 0, 밤 22:00~07:59 자동 무음(말풍선은 유지·소리만 0).","langs":["ko","en","ja","zh","de","fr","es"],"scenes":["first_visit","welcome_back","feature_store","feature_read","feature_game","feature_fortune","feature_ticket","mission_cheer","ticket_gain","repeat_cheer","sub_soft_nudge","nudge_later","feature_sub"],"deterministic":true,"randomAllowed":false,"defaultDurationMs":2800,"durationMs":{"first_visit":3400,"welcome_back":2600,"feature_store":3000,"feature_read":3000,"feature_game":3200,"feature_fortune":3000,"feature_ticket":3200,"mission_cheer":2800,"ticket_gain":2600,"repeat_cheer":3200,"sub_soft_nudge":3600,"nudge_later":2400,"feature_sub":3200},"soundWindow":{"fromHour":8,"toHour":22,"note":"현지 08:00~21:59만 소리 재생 · 22:00~07:59 자동 무음"},"quietPolicy":{"suppressDuring":["game_playing (body.playing)","reading_reader (/read/)","detail_open (body.detail-open)"],"nightSilentHours":{"from":22,"to":8},"repeatNudgeAfter":3,"repeatCountKeys":["kp_pet_repeat_v1"],"nudgeCooldownMs":86400000,"maxSpotlightPerSession":1,"spotlightComponent":"kp-sub-spotlight"},"block":{"first_visit":{"suppress":["game_playing","detail_open"],"nightSoundOnly":true},"welcome_back":{"suppress":["game_playing","detail_open"],"nightSoundOnly":true},"feature_store":{"suppress":["game_playing","detail_open"],"nightSoundOnly":true},"feature_read":{"suppress":["reader","game_playing","detail_open"],"nightSoundOnly":true},"feature_game":{"suppress":["game_playing","detail_open"],"allowOnResult":true,"nightSoundOnly":true},"feature_fortune":{"suppress":["game_playing","detail_open"],"nightSoundOnly":true},"feature_ticket":{"suppress":["game_playing","detail_open"],"nightSoundOnly":true},"mission_cheer":{"suppress":["game_playing","reader","detail_open"],"nightSoundOnly":true},"ticket_gain":{"suppress":["game_playing","reader","detail_open"],"nightSoundOnly":true},"repeat_cheer":{"suppress":["game_playing","reader","detail_open"],"nightSoundOnly":true},"sub_soft_nudge":{"suppress":["game_playing","reader","detail_open"],"nightSoundOnly":true,"opensSpotlight":"kp-sub-spotlight"},"nudge_later":{"suppress":["game_playing","reader","detail_open"],"nightSoundOnly":true},"feature_sub":{"suppress":["game_playing","reader","detail_open"],"nightSoundOnly":true}},"strings":{"ko":{"first_visit":"안녕하세요! 저는 이 사이트의 반려친구예요. 위쪽 개집을 누르면 제 상태를 볼 수 있어요. 궁금한 건 저한테 물어보세요!","welcome_back":"다시 오셨어요! 오늘도 제가 옆에서 도와드릴게요.","feature_store":"여기는 책·웹툰·수험서를 모아 둔 책방이에요. 표지를 누르면 미리보기가 바로 열려요.","feature_read":"여기는 독서 화면이에요. 책과 웹툰은 웹에서 끝까지 무료로 읽을 수 있어요.","feature_game":"여기는 무료 게임 놀이터예요! 시작과 결과 화면에서만 제가 응원할게요. 대국 중에는 조용히 있을게요.","feature_fortune":"생년월일시만 넣으면 오늘의 운과 2027 신수를 무료로 풀어 드려요!","feature_ticket":"오른쪽 위 🦴 배지는 반려친구 간식 개수예요. 저한테 간식을 줄 수 있어요.","mission_cheer":"좋아요! 오늘도 함께해 줘서 고마워요. 이 기세로 하나 더 해 볼까요?","ticket_gain":"간식이 도착했어요! 저한테 주시면 기뻐할 거예요.","repeat_cheer":"오늘 세 번이나 함께해 주셨네요! 정말 고마워요.","sub_soft_nudge":"잠깐! 광고 없이 보고 싶으실 때를 위해 구독 혜택을 한 장으로 정리해 놨어요. 필요할 때만 눌러 보세요.","nudge_later":"좋아요, 나중에 편할 때 보셔도 돼요!","feature_sub":"구독하면 광고·제휴 배너가 0%가 되고, 책·웹툰·사주·게임·AI 정밀 인생 리포트를 한 번에 이용할 수 있어요.","nudgeCta":"혜택 1장 보기"},"en":{"first_visit":"Hi! I'm this site's companion. Tap the house at the top to see how I'm doing. Ask me anything!","welcome_back":"You're back! I'll be right here to help again today.","feature_store":"This is the book shop — e-books, webtoons and exam guides. Tap a cover to open the preview right away.","feature_read":"This is the reading screen. Books and webtoons are free to read online to the end.","feature_game":"This is the free game playground! I'll cheer only at the start and result screens, and stay quiet while you play.","feature_fortune":"Just enter your birth date and time to get your reading for today and 2027, free.","feature_ticket":"The 🦴 badge at the top right shows my treat count. You can give me a treat!","mission_cheer":"Nice! Thanks for spending time with me today. Shall we try one more?","ticket_gain":"A treat has arrived! I'd love it if you gave it to me.","repeat_cheer":"That's three visits today! Thank you so much.","sub_soft_nudge":"Quick note — I've put the ad-free subscription benefits on one card for whenever you want them. Tap it only if you're curious.","nudge_later":"Sure, take a look whenever it's convenient!","feature_sub":"With a subscription you get 0% ads and affiliate banners — books, webtoons, readings, games and the AI Life Guide all in one.","nudgeCta":"See the one card"},"ja":{"first_visit":"こんにちは！私はこのサイトの相棒です。上の小屋を押すと私の状態が見られます。何でも聞いてくださいね！","welcome_back":"おかえりなさい！今日もそばでお手伝いします。","feature_store":"ここは本・ウェブトゥーン・問題集の書店です。表紙を押すとプレビューがすぐ開きます。","feature_read":"ここは読書画面です。本とウェブトゥーンはウェブで最後まで無料で読めます。","feature_game":"ここは無料ゲームの広場です！応援は開始と結果画面だけ。対局中は静かにしています。","feature_fortune":"生年月日と時間を入れるだけで、今日の運と2027年の運勢を無料で鑑定します！","feature_ticket":"右上の🦴バッジはおやつの数です。私におやつをあげられますよ。","mission_cheer":"いいですね！今日も一緒にいてくれてありがとう。もう1つやってみますか？","ticket_gain":"おやつが届きました！私にくれるとうれしいな。","repeat_cheer":"今日はもう3回も一緒にいてくれましたね！ありがとう！","sub_soft_nudge":"ちょっとだけ — 広告なしで見たいときのために、サブスク特典を1枚にまとめました。気が向いたときだけ押してくださいね。","nudge_later":"はい、お好きなときにどうぞ！","feature_sub":"サブスクなら広告・提携バナーが0%になり、本・ウェブトゥーン・占い・ゲーム・AI 精密自己分析レポートを一度に使えます。","nudgeCta":"特典を1枚で見る"},"zh":{"first_visit":"嗨！我是這個網站的毛小孩。按上方的小屋就能看到我的狀態。有問題都可以問我喔！","welcome_back":"你回來了！今天我也會陪在你身邊幫忙。","feature_store":"這裡是電子書・條漫・考試教材的書店。按封面就能馬上打開預覽。","feature_read":"這裡是閱讀畫面。書籍和條漫都能在網頁免費看到底。","feature_game":"這裡是免費遊戲樂園！我只會在開始和結果畫面為你加油，對局中會安靜不打擾。","feature_fortune":"只要輸入出生年月日時，就能免費解析今天的運勢和 2027 年運勢！","feature_ticket":"右上角的 🦴 徽章是我的點心數量，可以餵我吃點心喔！","mission_cheer":"太棒了！謝謝你今天陪我。要不要再試一個？","ticket_gain":"點心送到了！送給我的話我會很開心。","repeat_cheer":"今天已經陪我三次了呢！非常感謝你。","sub_soft_nudge":"小小提醒 — 想看無廣告時，我把訂閱權益整理成一張卡片了。想看的時候再按就好。","nudge_later":"好的，方便的時候再看就好！","feature_sub":"訂閱後廣告・聯盟橫幅 0%，電子書、條漫、命理、遊戲和 AI 精密自我探索報告一次開通。","nudgeCta":"看權益一張卡"},"de":{"first_visit":"Hallo! Ich bin der Begleiter dieser Seite. Tippe oben aufs Haus, um meinen Zustand zu sehen. Frag mich einfach!","welcome_back":"Willkommen zurück! Ich helfe dir heute wieder von der Seite.","feature_store":"Hier ist der Buchladen — E-Books, Webtoons und Prüfungsvorbereitung. Tippe auf ein Cover, um die Leseprobe sofort zu öffnen.","feature_read":"Das ist die Leseansicht. Bücher und Webtoons kann man online bis zum Ende kostenlos lesen.","feature_game":"Hier ist der kostenlose Spielplatz! Ich feuere dich nur am Start- und Ergebnisbildschirm an und bleibe während des Spiels still.","feature_fortune":"Gib einfach Geburtsdatum und -zeit ein — dein Horoskop für heute und 2027 ist kostenlos.","feature_ticket":"Das 🦴-Abzeichen oben rechts zeigt meine Leckerlis. Du kannst mir ein Leckerli geben!","mission_cheer":"Schön! Danke, dass du heute bei mir bist. Wollen wir noch eins machen?","ticket_gain":"Ein Leckerli ist da! Ich freue mich, wenn du es mir gibst.","repeat_cheer":"Heute schon dreimal dabei! Vielen Dank.","sub_soft_nudge":"Kurz gesagt – ich habe die Vorteile des Abos ohne Werbung auf einer Karte zusammengefasst. Tippe nur darauf, wenn du magst.","nudge_later":"Klar, schau es dir an, wann es dir passt!","feature_sub":"Mit dem Abo: 0 % Werbung und Partnernachlässe – Bücher, Webtoons, Lesungen, Spiele und der AI-Lebensbericht in einem.","nudgeCta":"Die eine Karte ansehen"},"fr":{"first_visit":"Bonjour ! Je suis le compagnon de ce site. Appuie sur la maison en haut pour voir comment je vais. Pose-moi tes questions !","welcome_back":"Te revoilà ! Je reste à tes côtés aujourd’hui encore.","feature_store":"Ici c'est la librairie — ebooks, webtoons et préparation d'examens. Touche une couverture pour ouvrir l'extrait tout de suite.","feature_read":"C'est l'écran de lecture. Les livres et webtoons sont gratuits en ligne jusqu'au bout.","feature_game":"Ici c'est l'aire de jeux gratuits ! Je t'encourage seulement sur l'écran de départ et de résultat, et je reste silencieux pendant la partie.","feature_fortune":"Entre simplement ta date et ton heure de naissance — ton thème pour aujourd’hui et 2027 est gratuit.","feature_ticket":"Le badge 🦴 en haut à droite indique mes friandises. Tu peux m'en donner !","mission_cheer":"Super ! Merci d'être avec moi aujourd'hui. On en refait un ?","ticket_gain":"Une friandise est arrivée ! J'aimerais bien que tu me la donnes.","repeat_cheer":"Déjà trois fois aujourd'hui ! Merci beaucoup.","sub_soft_nudge":"Petit mot — j'ai résumé les avantages de l'abonnement sans pub sur une seule carte, pour quand tu veux. Touche-la seulement si ça t'intéresse.","nudge_later":"Bien sûr, regarde quand ça t'arrange !","feature_sub":"Avec l'abonnement : 0 % de pub et de bandeaux partenaires — livres, webtoons, thèmes, jeux et le Rapport IA de Réflexion en un seul.","nudgeCta":"Voir la carte unique"},"es":{"first_visit":"¡Hola! Soy el compañero de este sitio. Toca la casita de arriba para ver cómo estoy. ¡Pregúntame lo que quieras!","welcome_back":"¡Has vuelto! Hoy también te ayudo desde aquí.","feature_store":"Aquí está la librería: ebooks, webtoons y guías de examen. Toca una portada para abrir la vista previa al instante.","feature_read":"Esta es la pantalla de lectura. Los libros y webtoons se leen gratis en línea hasta el final.","feature_game":"¡Aquí está el parque de juegos gratis! Solo te animo en la pantalla de inicio y de resultado, y me quedo callado durante la partida.","feature_fortune":"Solo escribe tu fecha y hora de nacimiento y tienes tu lectura de hoy y de 2027 gratis.","feature_ticket":"La insignia 🦴 de arriba a la derecha muestra mis golosinas. ¡Puedes darme una!","mission_cheer":"¡Bien! Gracias por estar conmigo hoy. ¿Probamos otra vez?","ticket_gain":"¡Llegó una golosina! Me encantaría que me la dieras.","repeat_cheer":"¡Ya van tres veces hoy! Muchas gracias.","sub_soft_nudge":"Una nota rápida: resumí los beneficios de la suscripción sin anuncios en una tarjeta. Tócala solo si te apetece.","nudge_later":"Claro, míralo cuando te venga bien.","feature_sub":"Con la suscripción: 0 % de anuncios y banners de socios — libros, webtoons, lecturas, juegos y el Informe IA de Vida en uno.","nudgeCta":"Ver la tarjeta única"}}};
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
    ko: '반가워요! 오늘의 보상이 도착했어요 — {reason}',
    en: 'Welcome back! Today’s reward has arrived — {reason}',
    ja: 'おかえりなさい！今日のごほうびが届きました — {reason}',
    zh: '歡迎回來！今日獎勵已送達 — {reason}',
    de: 'Willkommen zurück! Deine Belohnung ist da — {reason}',
    fr: 'Bon retour ! Ta récompense du jour est arrivée — {reason}',
    es: '¡Bienvenido de nuevo! Tu recompensa de hoy ha llegado — {reason}'
  };
  var TICKET_REASON = {
    ko: { signup: '가입 웰컴 혜택', invite: '함께 보기 보상', read: '정독 완료 보상', pet: '반려친구 보너스', shop: '쇼핑 구경 보상', mission: '오늘의 활동 보상', install: '오늘의 보상', game: '게임 단계 보상', sync: '회원 동기화 잔액' },
    en: { signup: 'your sign-up welcome perk', invite: 'your share reward', read: 'your reading reward', pet: 'your companion bonus', shop: 'your shopping bonus', mission: 'today’s activity reward', install: 'today’s reward', game: 'your game stage reward', sync: 'your synced balance' },
    ja: { signup: '登録ウェルカム特典', invite: '共有ボーナス', read: '読了ボーナス', pet: '相棒ボーナス', shop: 'ショップボーナス', mission: '今日の活動ボーナス', install: '今日のボーナス', game: 'ゲームステージボーナス', sync: '会員同期の残高' },
    zh: { signup: '註冊迎新福利', invite: '分享獎勵', read: '閱讀完成獎勵', pet: '毛小孩獎勵', shop: '逛商店獎勵', mission: '今日活動獎勵', install: '今日獎勵', game: '遊戲關卡獎勵', sync: '會員同步餘額' },
    de: { signup: 'dein Anmelde-Extra', invite: 'dein Teilen-Bonus', read: 'dein Lesebonus', pet: 'dein Begleiter-Bonus', shop: 'dein Shop-Bonus', mission: 'deine heutige Aktivitätsbelohnung', install: 'deine heutige Belohnung', game: 'deine Spielstufen-Belohnung', sync: 'dein synchronisiertes Guthaben' },
    fr: { signup: 'ton avantage d’inscription', invite: 'ton bonus de partage', read: 'ton bonus de lecture', pet: 'ton bonus compagnon', shop: 'ton bonus boutique', mission: 'ta récompense d’activité du jour', install: 'ta récompense du jour', game: 'ta récompense de niveau', sync: 'ton solde synchronisé' },
    es: { signup: 'tu beneficio de registro', invite: 'tu recompensa por compartir', read: 'tu recompensa de lectura', pet: 'tu bonus de compañero', shop: 'tu bonus de tienda', mission: 'tu recompensa de hoy', install: 'tu recompensa de hoy', game: 'tu recompensa de nivel', sync: 'tu saldo sincronizado' }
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
    return g.KPTicketLedger ? g.KPTicketLedger.total() : 0;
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
  var seenTicketEvent;
  function onTickets(ev) {
    try {
      var d = (ev && ev.detail) || {};
      if (seenTicketEvent === d) return;
      seenTicketEvent = d;
      var total = (typeof d.total === 'number') ? d.total : null;
      var delta = (typeof d.delta === 'number') ? d.delta : null;
      if (delta == null && total != null && lastTotal != null) delta = total - lastTotal;
      if (total != null) { lastTotal = total; if (delta != null && delta !== 0) writeSeen(total, d.source || ''); }
      if (d.silent && /^(sync|shop|exchange)$/.test(d.kind)) return;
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
