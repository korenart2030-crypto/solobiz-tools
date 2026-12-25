/* ============================================================
   pet-event-bubble.js — 전 이벤트 반려친구 말풍선 가이드 (Wave 13 · 2026-12-24)
   #71486 #71502 #71510 #71518 · 규칙 #31 (7개국 단일 현지어)
   ------------------------------------------------------------
   · API: window.korenPet.say(eventKey, customText, vars, opts)
     eventKey = login_guide | login_sent | login_unregistered | login_done |
                signup_done | subscribe_done | ticket_spend | ticket_add |
                nyang_change | book_unlock | fortune_unlock | ai_consult_done |
                game_win | pet_feed | pet_full
   · 디자인: #FFFFFF 흰 바탕 · 1.5px solid #CBD5E1 · border-radius 16px ·
             남색 그림자 · #0F172A Pretendard Bold 14~15px · 원형 52~56px 아바타
             (입양: 본인 반려친구 head webp / 미입양: 기본 아기 강아지 head webp)
   · 소리: knplay_sfx !== '0' 이고 현지 08:00~21:59 일 때만 짧은 멍!/야옹!
           (기존 CC0 펫 효과음 재사용 · 22:00~07:59 자동 무음)
   · 비차단: pointer-events:none · 2.4~3.2초 자동 페이드아웃 · 동시 이벤트 큐
   · 방해 금지: body.playing(게임 플레이) · body.detail-open · 리더(/read/) 정독 중 0
                (예외: 결과 화면의 game_win, 해제 완료 순간의 book_unlock)
   · 로그인 모달(#mpf-auth-ov · 멤버 페이지 #km-overlay)이 열려 있으면
     login_·signup_ 이벤트는 모달 안 인라인 말풍선([data-kpb-inline])으로 들어간다.
   ------------------------------------------------------------
   Wave 12 (#71779 · #71772) 추가 — 확률·랜덤 0% 100% 결정론적 매핑
   · EVENT_RULES: 같은 장면 = 언제나 같은 반응(얼굴·길이·소리·표시 위치). Math.random 0.
   · korenPet.onGameResult({ win, bigWin, isSubscriber }):
       승리  → mind +8% · body +3% · happy 축하 (bigWin 이면 큰 재롱 → 상단 동그라미로 쏙)
       패배  → 비구독자 mind -2% (최저 15% 하한 · hungry 아쉬운 표정) + 7개국 문화별 위로
               구독자 VIP 보호: 감소 0% + 위로 응원만
   · 1초 내 중복 이벤트는 큐가 아니라 최신 숫자로 갱신(같은 말풍선 문구만 교체).
   · pet-core 의 korenPet.react('game_win'|'game_lose') 를 감싸 위 훅으로 라우팅한다.
   ============================================================ */
(function (global) {
  'use strict';
  if (global.korenPetBubble && global.korenPetBubble.version) return;

  if (!global.kpPetVoice) {
    global.kpPetVoice = function (cue, cb) {
      if (global.KorenPetSound) global.KorenPetSound.play(cue, cb);
      else global.kpPendingVoice = { cue: cue, cb: cb, at: Date.now() };
    };
    var soundScript = document.createElement('script');
    soundScript.src = '/pet/shared/pet-sound.js?v=20261225w6';
    (document.head || document.documentElement).appendChild(soundScript);
  }
  var VERSION = '2026-12-25-w6';

  /* i18n_bubbles_7lang.json 과 같은 내용(단독 실행용 인라인 사본) */
  var I18N = {"version":"2026-12-24-pb2","langs":["ko","en","ja","zh","de","fr","es"],"events":["login_guide","login_sent","login_unregistered","login_done","signup_done","subscribe_done","ticket_spend","ticket_add","nyang_change","book_unlock","fortune_unlock","ai_consult_done","ai_consult_login_hint","game_win","game_lose","pet_feed","pet_full"],"defaultDurationMs":4200,"durationMs":{"login_guide":3200,"login_sent":3000,"login_unregistered":3200,"login_done":4800,"signup_done":4800,"subscribe_done":3000,"ticket_spend":4800,"ticket_add":4800,"nyang_change":4800,"book_unlock":2800,"fortune_unlock":2800,"ai_consult_done":2800,"ai_consult_login_hint":3200,"game_win":5200,"pet_feed":2600,"pet_full":3000,"game_lose":5200},"soundWindow":{"fromHour":8,"toHour":22,"note":"현지 08:00~21:59 만 재생, 22:00~07:59 자동 무음"},"soundWords":{"ko":{"bark":"멍!","meow":"야옹!"},"en":{"bark":"Woof!","meow":"Meow!"},"ja":{"bark":"ワン!","meow":"ニャー!"},"zh":{"bark":"汪！","meow":"喵！"},"de":{"bark":"Wuff!","meow":"Miau!"},"fr":{"bark":"Ouaf !","meow":"Miaou !"},"es":{"bark":"¡Guau!","meow":"¡Miau!"}},"strings":{"ko":{"login_guide":"비밀번호 없어요! 6자리 간편 번호로 바로 로그인 — 이 기기에선 다음부터 자동으로 로그인돼요!","login_sent":"6자리 간편 번호 숫자판이 열렸어요! 6자리만 누르면 바로 로그인돼요!","login_unregistered":"앗, 아직 첫 만남이네요! 바로 무료 등록해 드릴게요!","login_done":"다시 오신 걸 환영해요! 이제 바로 이어서 쓰시면 돼요!","signup_done":"무료 등록 완료! 열람권 1장을 받았어요. 마음에 드는 책을 바로 펼쳐 보세요!","subscribe_done":"구독 완료! 이제 광고 없이 마음껏 보시고 들으세요!","ticket_spend":"[[열람권 {B}장 → {A}장! ]]이제 끝까지 볼 수 있어요. 즐거운 독서 되세요!","ticket_add":"[[열람권 {B}장 → {A}장! ]]열람권이 들어왔어요. 마음에 드는 책에 써 보세요!","nyang_change":"[[게임머니 {B} → {A}! ]]냥이 들어왔어요. 신나게 놀아 보세요!","book_unlock":"책 전체가 열렸어요! 끝까지 편하게 읽어 보세요!","fortune_unlock":"풀이가 열렸어요! 오늘의 운을 찬찬히 살펴보세요!","ai_consult_done":"AI 정밀 인생 상담이 끝났어요! 궁금한 점을 다시 확인해 보세요!","ai_consult_login_hint":"로그인하시면 주문 번호 없이 바로 열려요!","game_win":"해냈어요! 승리예요! 정말 멋져요!","game_lose":"앗, 아까워요… 저랑 한 판 더 하고 기분 풀어요!","pet_feed":"냠냠! 밥 잘 먹었어요! 이제 50% 충전 완료!","pet_full":"100% 완충! 오늘은 집에서 푹 쉬어요. 고마워요!"},"en":{"login_guide":"No password! Sign in with your 6-digit PIN — on this device you’ll be signed in automatically from next time!","login_sent":"The 6-digit quick PIN pad is open! Just tap your 6 digits to log in!","login_unregistered":"Oh, it's our first meeting! Let me sign you up free right now!","login_done":"Welcome back! You can pick up right where you left off!","signup_done":"Signed up! You got 1 free book pass. Open any book you like and start reading!","subscribe_done":"You're subscribed! Enjoy ad-free reading and listening!","ticket_spend":"[[Book pass {B} → {A}! ]]Now you can read the whole book. Happy reading!","ticket_add":"[[Book pass {B} → {A}! ]]A book pass arrived! Use it on a book you like!","nyang_change":"[[Game money {B} → {A}! ]]Coins arrived! Have fun playing!","book_unlock":"The whole book is unlocked! Read comfortably to the end!","fortune_unlock":"Your full reading is open! Take a look at today's fortune!","ai_consult_done":"Your AI consultation is done! Feel free to review the details!","ai_consult_login_hint":"Sign in and it opens right away — no order number needed!","game_win":"You did it! You won! That was amazing!","game_lose":"Ooh, close one! Ready for a quick rematch?","pet_feed":"Yum! You ate well! 50% energy restored!","pet_full":"100% full! Rest at home today. Thank you!"},"ja":{"login_guide":"パスワードはありません！6桁の暗証番号ですぐログイン — この端末では次回から自動でログインされます！","login_sent":"6桁の暗証番号パッドが開きました！6桁を押すだけですぐログインできます！","login_unregistered":"あっ、はじめましてですね！今すぐ無料登録しますね！","login_done":"おかえりなさい！続きからすぐにご利用いただけますよ！","signup_done":"無料登録完了！閲覧券1枚をゲットしました。好きな本をすぐ開いてみてください！","subscribe_done":"登録完了！これで広告なしで読み放題・聞き放題です！","ticket_spend":"[[閲覧券 {B}枚 → {A}枚！ ]]これで最後まで読めます。楽しい読書を！","ticket_add":"[[閲覧券 {B}枚 → {A}枚！ ]]閲覧券が届きました。好きな本に使ってみてください！","nyang_change":"[[ゲームマネー {B} → {A}！ ]]コインが入りました。楽しく遊んでください！","book_unlock":"本の全文が開けました！最後までゆっくりお楽しみください！","fortune_unlock":"鑑定結果が開きました！今日の運勢をゆっくり見てみてください！","ai_consult_done":"AI 精密 人生相談が完了しました！気になる点をもう一度ご確認ください！","ai_consult_login_hint":"ログインすれば注文番号なしですぐ開きますよ！","game_win":"やりましたね！勝利です！すばらしい！","game_lose":"おしかったね… またいっしょにリベンジしよ！","pet_feed":"もぐもぐ！ごはんをしっかり食べました！50%回復です！","pet_full":"100%充電完了！今日はお家でゆっくり休んでくださいね。ありがとう！"},"zh":{"login_guide":"沒有密碼！用 6 位數簡易密碼就能登入 — 這台裝置下次起會自動登入！","login_sent":"6 位數簡易密碼鍵盤已打開！按 6 位數字就能馬上登入！","login_unregistered":"咦，我們是第一次見面呢！我馬上幫您免費註冊！","login_done":"歡迎回來！現在就可以從上次的地方繼續使用！","signup_done":"免費註冊完成！已獲得 1 張閱覽券。馬上打開您喜歡的書看看！","subscribe_done":"訂閱完成！現在可以無廣告盡情觀看和聆聽！","ticket_spend":"[[閱覽券 {B} 張 → {A} 張！ ]]現在可以讀到最後了。祝您閱讀愉快！","ticket_add":"[[閱覽券 {B} 張 → {A} 張！ ]]閱覽券已入帳。快用在喜歡的書上吧！","nyang_change":"[[遊戲金幣 {B} → {A}！ ]]金幣已入帳。盡情玩吧！","book_unlock":"整本書已解鎖！請舒舒服服地讀到最後！","fortune_unlock":"完整解讀已開啟！請慢慢看看今天的運勢！","ai_consult_done":"AI 精密人生諮詢已完成！可以再確認一下細節！","ai_consult_login_hint":"登入後就不用訂單編號，馬上就能開啟喔！","game_win":"太棒了！您贏了！真厲害！","game_lose":"差一點點！再來一局一起把心情充飽吧～","pet_feed":"嚼嚼！吃飽了！已恢復 50%！","pet_full":"100% 充能完成！今天就在家好好休息吧。謝謝您！"},"de":{"login_guide":"Kein Passwort! Melden Sie sich mit Ihrer 6-stelligen PIN an – auf diesem Gerät bleiben Sie ab dem nächsten Mal automatisch angemeldet!","login_sent":"Das 6-stellige PIN-Tastenfeld ist offen! Einfach 6 Ziffern tippen und schon sind Sie angemeldet!","login_unregistered":"Oh, unser erstes Treffen! Ich melde Sie sofort kostenlos an!","login_done":"Willkommen zurück! Sie können direkt dort weitermachen, wo Sie aufgehört haben!","signup_done":"Kostenlos angemeldet! 1 Gratis-Lesepass ist da. Öffnen Sie das Buch, das Ihnen gefällt!","subscribe_done":"Abo abgeschlossen! Jetzt genießen Sie Lesen und Hören ohne Werbung!","ticket_spend":"[[Lesepass {B} → {A}! ]]Jetzt können Sie das ganze Buch lesen. Viel Freude!","ticket_add":"[[Lesepass {B} → {A}! ]]Ein Lesepass ist angekommen! Lösen Sie ihn für ein Lieblingsbuch ein!","nyang_change":"[[Spielgeld {B} → {A}! ]]Münzen sind da! Viel Spaß beim Spielen!","book_unlock":"Das ganze Buch ist jetzt offen! Lesen Sie bequem bis zum Ende!","fortune_unlock":"Die vollständige Deutung ist offen! Schauen Sie sich Ihr heutiges Glück an!","ai_consult_done":"Ihre KI-Beratung ist fertig! Sehen Sie sich die Details in Ruhe an!","ai_consult_login_hint":"Anmelden und schon geht es ohne Bestellnummer los!","game_win":"Geschafft! Sie haben gewonnen! Wunderbar!","game_lose":"Knapp daneben. Beim nächsten Versuch klappt’s.","pet_feed":"Mhmm! Gut gefressen! 50 % aufgefüllt!","pet_full":"100 % voll! Ruh dich heute zu Hause aus. Danke!"},"fr":{"login_guide":"Pas de mot de passe ! Connectez-vous avec votre code PIN à 6 chiffres — sur cet appareil, la connexion sera automatique dès la prochaine fois !","login_sent":"Le pavé du code PIN à 6 chiffres est ouvert ! Tapez vos 6 chiffres pour vous connecter !","login_unregistered":"Oh, c’est notre première rencontre ! Je vous inscris gratuitement tout de suite !","login_done":"Bon retour ! Vous pouvez reprendre exactement là où vous en étiez !","signup_done":"Inscription gratuite terminée ! 1 passe de lecture reçu. Ouvrez le livre qui vous plaît !","subscribe_done":"Abonnement confirmé ! Profitez de la lecture et de l’écoute sans publicité !","ticket_spend":"[[Passe {B} → {A} ! ]]Vous pouvez maintenant lire le livre en entier. Bonne lecture !","ticket_add":"[[Passe {B} → {A} ! ]]Un passe de lecture est arrivé ! Utilisez-le pour un livre qui vous plaît !","nyang_change":"[[Monnaie de jeu {B} → {A} ! ]]Des pièces sont arrivées ! Amusez-vous bien !","book_unlock":"Le livre entier est déverrouillé ! Lisez confortablement jusqu’à la fin !","fortune_unlock":"La lecture complète est ouverte ! Découvrez votre chance du jour en douceur !","ai_consult_done":"Votre consultation IA est terminée ! Relisez les détails à votre rythme !","ai_consult_login_hint":"Connectez-vous et ça s’ouvre tout de suite, sans numéro de commande !","game_win":"Bravo ! Vous avez gagné ! C’était formidable !","game_lose":"Presque ! On réessaie ensemble ?","pet_feed":"Miam ! Bien mangé ! 50 % récupérés !","pet_full":"100 % ! Reposez-vous à la maison aujourd’hui. Merci !"},"es":{"login_guide":"¡Sin contraseña! Inicia sesión con tu PIN de 6 dígitos — en este dispositivo entrarás automáticamente la próxima vez.","login_sent":"¡Ya está abierto el teclado del PIN de 6 dígitos! ¡Pulsa tus 6 dígitos para entrar!","login_unregistered":"¡Vaya, es nuestra primera vez! ¡Le registro gratis ahora mismo!","login_done":"¡Bienvenido de nuevo! Puede seguir justo donde lo dejó.","signup_done":"¡Registro gratuito completado! Recibió 1 pase de lectura. ¡Abra el libro que más le guste!","subscribe_done":"¡Suscripción lista! Ahora disfrute de lectura y audio sin anuncios.","ticket_spend":"[[Pase {B} → {A}! ]]Ahora puede leer el libro completo. ¡Feliz lectura!","ticket_add":"[[Pase {B} → {A}! ]]¡Llegó un pase de lectura! Úselo en un libro que le guste.","nyang_change":"[[Moneda de juego {B} → {A}! ]]¡Llegaron monedas! ¡Diviértase jugando!","book_unlock":"¡El libro completo ya está abierto! Lea con calma hasta el final.","fortune_unlock":"¡La lectura completa está abierta! Mire con calma su suerte de hoy.","ai_consult_done":"¡Su consulta con IA ha terminado! Revise los detalles cuando quiera.","ai_consult_login_hint":"¡Inicia sesión y se abre al instante, sin número de pedido!","game_win":"¡Lo logró! ¡Ganó! ¡Qué maravilla!","game_lose":"¡Estuviste muy cerca! ¿Probamos otra partida?","pet_feed":"¡Ñam! ¡Comió bien! ¡50 % recuperado!","pet_full":"¡100 % completo! Hoy descanse en casa. ¡Gracias!"}},"intro":{"ko":{"guest":"안녕하세요! 반가워요! 데려가서 키워 주세요 · 무료 로그인하면 기록이 안전하게 이어져요!","owner":"오셨어요, 주인님! 오늘도 반가워요!","close":"닫기"},"en":{"guest":"Hello! So glad to see you! Take me home and let's grow together · free sign-in keeps your progress safe!","owner":"Welcome back, master! So happy to see you today too!","close":"Close"},"ja":{"guest":"こんにちは！はじめてですね！おうちに連れて帰って育ててくださいね · 無料ログインすると記録が安全に引き継がれます！","owner":"おかえりなさい、ご主人様！今日も会えてうれしいです！","close":"閉じる"},"zh":{"guest":"您好！很高興見到您！帶我回家一起養我吧 · 免費登入就能安全保存紀錄！","owner":"主人，您回來了！今天也很高興見到您！","close":"關閉"},"de":{"guest":"Hallo! Schön, dich zu sehen! Nimm mich mit und zieh mich groß · mit kostenloser Anmeldung bleibt dein Fortschritt sicher!","owner":"Willkommen zurück, Meister! Schön, dich heute wiederzusehen!","close":"Schließen"},"fr":{"guest":"Bonjour ! Ravi de te voir ! Adopte-moi et prends soin de moi · une connexion gratuite garde ta progression en sécurité !","owner":"Te revoilà, maître ! Content de te voir aujourd'hui aussi !","close":"Fermer"},"es":{"guest":"¡Hola! ¡Qué alegría verte! ¡Llévame a casa y cuídame · con el inicio de sesión gratuito tu progreso queda a salvo!","owner":"¡Ha vuelto, amo! ¡Qué alegría verle hoy también!","close":"Cerrar"}},"deterministic":true,"rules":{"game_win":{"face":"happy","mind":"+8","body":"+3","sound":true},"game_lose":{"face":"hungry","mind":"-2","body":"0","mindFloor":15,"vipProtected":true,"sound":true},"game_bigwin":{"celebration":"big_fly_to_avatar","face":"happy","mind":"+8","body":"+3"}}};

  var LANGS = ['ko', 'en', 'ja', 'zh', 'de', 'fr', 'es'];
  var EVENTS = I18N.events.slice();
  var DURATION = I18N.durationMs || {};
  var DEFAULT_DURATION = I18N.defaultDurationMs || 4200;
  var SOUND_FROM = (I18N.soundWindow && I18N.soundWindow.fromHour != null) ? I18N.soundWindow.fromHour : 8;
  var SOUND_TO = (I18N.soundWindow && I18N.soundWindow.toHour != null) ? I18N.soundWindow.toHour : 22;

  /* ══════════ Wave 12 (#71779 · #71772) — 확률·랜덤 0% 100% 결정론적 매핑 ══════════ */
  var DETERMINISTIC = true;
  /* eventKey → 고정 규칙(얼굴·길이·소리·표시 위치). 같은 장면 = 언제나 같은 반응. 랜덤 선택 0. */
  var EVENT_RULES = {
    login_guide:        { face: 'happy',  duration: 3200, sound: true, surface: 'inline_or_toast', group: 'mini' },
    login_sent:         { face: 'happy',  duration: 3000, sound: true, surface: 'inline_or_toast', group: 'mini' },
    login_unregistered: { face: 'happy',  duration: 3200, sound: true, surface: 'inline_or_toast', group: 'mini' },
    login_done:         { face: 'happy',  duration: 4800, sound: true, surface: 'inline_or_toast', group: 'mini' },
    signup_done:        { face: 'happy',  duration: 4800, sound: true, surface: 'inline_or_toast', group: 'mini' },
    subscribe_done:     { face: 'happy',  duration: 3000, sound: true, surface: 'toast',           group: 'mini' },
    ticket_spend:       { face: 'happy',  duration: 4800, sound: true, surface: 'toast',           group: 'mini' },
    ticket_add:         { face: 'happy',  duration: 4800, sound: true, surface: 'toast',           group: 'mini' },
    nyang_change:       { face: 'happy',  duration: 4800, sound: true, surface: 'toast',           group: 'mini' },
    book_unlock:        { face: 'happy',  duration: 2800, sound: true, surface: 'toast',           group: 'mini' },
    fortune_unlock:     { face: 'happy',  duration: 2800, sound: true, surface: 'toast',           group: 'mini' },
    ai_consult_done:    { face: 'happy',  duration: 2800, sound: true, surface: 'toast',           group: 'mini' },
    ai_consult_login_hint: { face: 'happy', duration: 3200, sound: true, surface: 'toast', group: 'mini' },
    game_win:           { face: 'happy',  duration: 5200, sound: true, surface: 'toast_result',    group: 'mini' },
    game_lose:          { face: 'hungry', duration: 5200, sound: true, surface: 'toast_result',    group: 'mini' },
    pet_feed:           { face: 'happy',  duration: 2600, sound: true, surface: 'toast',           group: 'mini' },
    pet_full:           { face: 'happy',  duration: 3000, sound: true, surface: 'toast',           group: 'mini' }
  };
  /* 연출 황금 비율 (#71772): 큰 재롱은 특별한 순간에만 · 일상은 52px 미니 말풍선 · 방해 금지 0 */
  var GOLDEN_RATIO = {
    bigCelebration: ['first_visit_session', 'adopt', 'pet_full', 'subscribe_done', 'game_bigwin'],
    miniBubble: ['login_guide', 'login_sent', 'login_unregistered', 'login_done', 'signup_done', 'subscribe_done',
                 'ticket_spend', 'ticket_add', 'nyang_change', 'book_unlock', 'fortune_unlock', 'ai_consult_done', 'ai_consult_login_hint',
                 'game_win', 'game_lose', 'pet_feed', 'pet_full'],
    silentZero: ['game_playing', 'reading_reader', 'night_22_08_sound_off'],
    dedupeWindowMs: 1000,   /* 1초 내 중복 이벤트는 큐가 아니라 최신 숫자로 갱신 */
    loseMindMin: 15,        /* 절대 아프거나 죽지 않음 — 최저 15% 하한 */
    winMindGain: 8,
    winBodyGain: 3,
    loseMindGain: -2,
    vipLoseProtected: true
  };
  function ruleOf(eventKey) { return EVENT_RULES[eventKey] || { face: 'happy', duration: DEFAULT_DURATION, sound: true, surface: 'toast', group: 'mini' }; }

  var scriptEl = global.document && global.document.currentScript;
  if (!scriptEl) {
    try {
      var ss = global.document.getElementsByTagName('script');
      for (var si = ss.length - 1; si >= 0; si--) {
        if (/pet-event-bubble\.js(\?|$)/.test(ss[si].src || '')) { scriptEl = ss[si]; break; }
      }
    } catch (e0) {}
  }

  function normLang(v) {
    v = String(v || '').toLowerCase().replace(/_/g, '-');
    if (!v) return '';
    if (/^(ko|kr)/.test(v)) return 'ko';
    if (/^(ja|jp)/.test(v)) return 'ja';
    if (/^(zh|tw|hk|mo|cn)/.test(v)) return 'zh';
    if (/^en/.test(v)) return 'en';
    if (/^de/.test(v)) return 'de';
    if (/^fr/.test(v)) return 'fr';
    if (/^es/.test(v)) return 'es';
    return '';
  }
  /* master-frame·ticket-loop 과 같은 언어 우선순위: URL 경로 언어 → <html lang> → script data-lang → ?lang → 저장값 → ko */
  function detectLang() {
    try {
      var forced = normLang(global.KOREN_PET_BUBBLE_LANG);
      if (forced) return forced;
      var p = String(location.pathname || '');
      var m = p.match(/\/(ko|en|ja|zh|de|fr|es)(?:\/|\.|$)/i);
      if (m) return normLang(m[1]);
      var h = normLang(document.documentElement.getAttribute('lang') || document.documentElement.getAttribute('data-lang'));
      if (h) return h;
      var sl = scriptEl && scriptEl.getAttribute('data-lang');
      if (normLang(sl)) return normLang(sl);
      var q = normLang(new URLSearchParams(location.search).get('lang'));
      if (q) return q;
      var st = normLang(localStorage.getItem('knplay_lang_v1'));
      if (st) return st;
    } catch (e) {}
    return 'ko';
  }
  var LANG = detectLang();

  /* 자산 기준 경로: .../pet/shared/pet-event-bubble.js → .../pet/assets/ */
  var ASSETS = String(global.KOREN_PET_BUBBLE_ASSETS || (scriptEl && scriptEl.getAttribute('data-assets')) || '');
  if (!ASSETS) {
    try { ASSETS = new URL('../assets/', scriptEl.src).href; } catch (e1) { ASSETS = '/pet/assets/'; }
  }
  if (ASSETS.charAt(ASSETS.length - 1) !== '/') ASSETS += '/';

  /* ---------------- 로그(테스트·검증용) ---------------- */
  var LOG = (global.__kpbLog = global.__kpbLog || []);
  function pushLog(e) {
    try { e.t = Date.now(); LOG.push(e); if (LOG.length > 300) LOG.shift(); } catch (e0) {}
  }

  /* ---------------- 문구 ---------------- */
  function str(lang) { return I18N.strings[lang] || I18N.strings.ko; }
  /* [[...]] = 값이 모두 있을 때만 남는 선택 구절 */
  function formatTemplate(tpl, vars) {
    if (!tpl) return '';
    vars = vars || {};
    return String(tpl).replace(/\[\[([\s\S]*?)\]\]/g, function (_m, inner) {
      var missing = false;
      inner.replace(/\{(\w+)\}/g, function (_x, k) { if (vars[k] == null || vars[k] === '') missing = true; return ''; });
      if (missing) return '';
      return inner.replace(/\{(\w+)\}/g, function (_x, k) { return String(vars[k]); });
    }).replace(/\{(\w+)\}/g, function (_x, k) { return vars[k] == null ? '' : String(vars[k]); }).trim();
  }
  function text(eventKey, vars, lang) {
    var S = str(lang || LANG);
    return formatTemplate(S[eventKey] || '', vars || {});
  }

  /* ---------------- 반려친구 아바타 ---------------- */
  var BREED_IMG = {
    maltipoo: 'puppy', shiba: 'shiba', retriever: 'retriever', frenchie: 'frenchie',
    british: 'kitten', russianblue: 'russianblue', calico: 'calico', ragdoll: 'ragdoll'
  };
  function petInfo(emotion) {
    var emo = (emotion === 'excited' || emotion === 'hungry') ? emotion : 'happy';
    var s = null;
    try { s = JSON.parse(global.localStorage.getItem('korenart_pet_state_v1') || 'null'); } catch (e) {}
    if (s && s.kind && s.adoptedAt) {
      var kind = s.kind === 'kitten' ? 'kitten' : 'puppy';
      var img = BREED_IMG[s.breed] || kind;
      var stg = s.highestStage;
      var stage = (stg === 'kid' || stg === 'young' || stg === 'adult') ? stg : 'baby';
      return {
        adopted: true, kind: kind, stage: stage, img: img, name: String(s.name || ''),
        url: ASSETS + 'pet/head_' + img + '_' + stage + '_' + emo + '.webp',
        sound: kind === 'kitten' ? 'cat_meow_hello.mp3' : 'puppy_bark_happy.mp3'
      };
    }
    return {
      adopted: false, kind: 'puppy', stage: 'baby', img: 'puppy', name: '',
      url: ASSETS + 'pet/puppy_baby_' + emo + '.webp',
      sound: 'puppy_bark_happy.mp3'
    };
  }

  /* ══════════ Wave 12 — 아기 8품종 실사 움직이는 animated WebP (첫 접속 재롱 전용) ══════════
     · pet/assets/anim/{breed}_baby_wag.webp · 280×498 · 12fps · 48프레임 · 4,000ms · loop 0 · 241~378KB
     · 지금은 baby 만 연결한다. 성체(adult) 8종은 Wave 13 에서 파일을 넣고 아래 adult 표에 한 줄만 추가하면 자동 연결.
     · 영상이 없는 단계(kid/young/adult)는 기존 정지 happy WebP + CSS 점프로 끊김 0% 폴백. */
  var ANIM_MAP = {
    baby: {
      puppy: 'anim/puppy_baby_wag.webp',
      shiba: 'anim/shiba_baby_wag.webp',
      retriever: 'anim/retriever_baby_wag.webp',
      frenchie: 'anim/frenchie_baby_wag.webp',
      kitten: 'anim/kitten_baby_wag.webp',
      russianblue: 'anim/russianblue_baby_wag.webp',
      calico: 'anim/calico_baby_wag.webp',
      ragdoll: 'anim/ragdoll_baby_wag.webp'
    },
    /* Wave 13 (#72425) — 32/32 완결: kid(꼬마) · young(청년) · adult(성체) 8품종 × 3단계 = 24종 추가 */
    kid: {
      puppy: 'anim/puppy_kid_wag.webp',
      shiba: 'anim/shiba_kid_wag.webp',
      retriever: 'anim/retriever_kid_wag.webp',
      frenchie: 'anim/frenchie_kid_wag.webp',
      kitten: 'anim/kitten_kid_wag.webp',
      russianblue: 'anim/russianblue_kid_wag.webp',
      calico: 'anim/calico_kid_wag.webp',
      ragdoll: 'anim/ragdoll_kid_wag.webp'
    },
    young: {
      puppy: 'anim/puppy_young_wag.webp',
      shiba: 'anim/shiba_young_wag.webp',
      retriever: 'anim/retriever_young_wag.webp',
      frenchie: 'anim/frenchie_young_wag.webp',
      kitten: 'anim/kitten_young_wag.webp',
      russianblue: 'anim/russianblue_young_wag.webp',
      calico: 'anim/calico_young_wag.webp',
      ragdoll: 'anim/ragdoll_young_wag.webp'
    },
    adult: {
      puppy: 'anim/puppy_adult_wag.webp',
      shiba: 'anim/shiba_adult_wag.webp',
      retriever: 'anim/retriever_adult_wag.webp',
      frenchie: 'anim/frenchie_adult_wag.webp',
      kitten: 'anim/kitten_adult_wag.webp',
      russianblue: 'anim/russianblue_adult_wag.webp',
      calico: 'anim/calico_adult_wag.webp',
      ragdoll: 'anim/ragdoll_adult_wag.webp'
    }
  };
  function animUrlFor(p) {
    try {
      if (!p || !p.img) return '';
      var byStage = ANIM_MAP[p.stage || 'baby'];
      var rel = byStage && byStage[p.img];
      return rel ? (ASSETS + rel) : '';
    } catch (eAn) { return ''; }
  }

  /* ---------------- 방해 금지 판정 ---------------- */
  function hasResultScreen() {
    try { return !!document.querySelector('#go-winpop, #kp-cheer, .result--modal, .result--celebrate'); } catch (e) { return false; }
  }
  function isReaderPage() {
    try { return /^\/read(\/|$)/.test(String(location.pathname || '')); } catch (e) { return false; }
  }
  function panelOpen() {
    return !!document.querySelector('#mpf-auth-ov,#km-overlay:not([hidden]),.kphf-panel:not([hidden]):not([aria-hidden="true"]),dialog[open]');
  }
  function isBlocked(eventKey) {
    if (panelOpen()) return 'dialog';
    var cl = null;
    try { cl = document.body && document.body.classList; } catch (e) {}
    if (isReaderPage() && eventKey !== 'book_unlock') return 'reader';
    if (cl && (cl.contains('playing') || cl.contains('detail-open'))) {
      /* Wave 12: 승리 축하·패배 위로 모두 결과 화면에서만 허용 (대국 중 0) */
      if ((eventKey === 'game_win' || eventKey === 'game_lose') && hasResultScreen()) return '';
      return 'game';
    }
    return '';
  }

  /* ---------------- 소리 (08:00~21:59 · knplay_sfx !== '0') ---------------- */
  var lastSound = null;
  function currentHour() {
    var h = global.__KPB_TEST_HOUR__;
    if (typeof h === 'number' && h >= 0 && h <= 23) return h;
    return new Date().getHours();
  }
  function playVoice(cue) {
    var p = petInfo();
    var words = (I18N.soundWords && (I18N.soundWords[LANG] || I18N.soundWords.ko)) || {};
    var event = { type: 'sound', allowed: false, reason: 'pending', file: p.sound, hour: currentHour(),
      utter: p.kind === 'kitten' ? (words.meow || 'Meow!') : (words.bark || 'Woof!') };
    lastSound = event;
    if (event.hour < SOUND_FROM || event.hour >= SOUND_TO) {
      event.reason = 'night';
      pushLog(event);
      return;
    }
    global.kpPetVoice(cue, function (ok, why, file) {
      event.allowed = ok;
      event.reason = why;
      if (ok) {
        event.file = file + '.mp3';
        event.url = ASSETS + 'sound/' + event.file;
      }
      pushLog(Object.assign({}, event));
    });
  }

  /* ---------------- 모달 안 인라인 말풍선 ---------------- */
  function buildInline(host, eventKey, customText, vars) {
    if (!host) return null;
    var p = petInfo(ruleOf(eventKey).face);
    var box = host.querySelector ? host.querySelector('.kpb-inline') : null;
    if (!box) {
      host.innerHTML = '';
      box = document.createElement('div');
      box.className = 'kpb-inline';
      box.setAttribute('data-kpb-inline', '1');
      var av = document.createElement('span');
      av.className = 'kpb-avatar kpb-avatar--inline';
      var im = document.createElement('img');
      im.className = 'kpb-avatar__img';
      im.alt = p.name || 'Pet';
      im.decoding = 'async';
      av.appendChild(im);
      box.appendChild(av);
      var bub = document.createElement('div');
      bub.className = 'kpb-bubble';
      var tx = document.createElement('span');
      tx.className = 'kpb-text';
      bub.appendChild(tx);
      box.appendChild(bub);
      host.appendChild(box);
    }
    var img = box.querySelector('.kpb-avatar__img');
    if (img) {
      if (img.getAttribute('src') !== p.url) img.setAttribute('src', p.url);
      img.setAttribute('alt', p.name || 'Pet');
    }
    var t = (customText != null && customText !== '') ? String(customText) : text(eventKey, vars);
    box.querySelector('.kpb-text').textContent = t;
    box.setAttribute('data-kpb-event', eventKey || '');
    box.setAttribute('role', 'status');
    box.setAttribute('aria-live', 'polite');
    return box;
  }
  function inlineHost() {
    try { return document.querySelector('#mpf-auth-ov [data-kpb-inline], #km-overlay [data-kpb-inline]'); } catch (e) { return null; }
  }

  /* ---------------- 하단 플로팅 말풍선 + 큐 ---------------- */
  var queue = [];
  var showing = null;
  var layer = null;
  var toastEl = null;
  var hideTimer = 0;
  var outTimer = 0;
  var lastByKey = {};   /* Wave 12: eventKey → { ts, item, count } 1초 중복 최신값 갱신용 */

  function ensureLayer() {
    if (layer && layer.parentNode) return layer;
    if (!document.body) return null;
    layer = document.createElement('div');
    layer.className = 'kpb-layer';
    layer.id = 'kpb-layer';
    layer.setAttribute('data-kpb-layer', '1');
    document.body.appendChild(layer);
    return layer;
  }
  function hardClear(reason) {
    if (hideTimer) { clearTimeout(hideTimer); hideTimer = 0; }
    if (outTimer) { clearTimeout(outTimer); outTimer = 0; }
    if (showing) pushLog({ type: 'force_hide', eventKey: showing.eventKey, reason: reason || '' });
    if (toastEl && toastEl.parentNode) { try { toastEl.parentNode.removeChild(toastEl); } catch (e) {} }
    toastEl = null;
    showing = null;
    if (queue.length) {
      pushLog({ type: 'queue_clear', n: queue.length, reason: reason || '' });
      queue.length = 0;
    }
  }
/* companion-motion-v2 */

  // Track the header and the floating ticket control only while an overlay is on screen.
  var dockFrame = 0;
  function positionGreetings() {
    if (dockFrame) global.cancelAnimationFrame(dockFrame);
    dockFrame = 0;
    var el = introEl || (toastEl && layer);
    if (!el) return;
    var head = document.getElementById('mpf'), cap = document.querySelector('#kphFloat .kphf-cap');
    var y = head ? Math.max(0, Math.min(head.getBoundingClientRect().bottom, global.innerHeight * .22)) : 0;
    if (isReaderPage()) {
      document.querySelectorAll('.reader-hd,.pagetop,.topbar,.mz-progress').forEach(function (bar) {
        var box = bar.getBoundingClientRect();
        if (box.height > 0 && box.bottom <= global.innerHeight * .35) y = Math.max(y, box.bottom);
      });
    }
    var edge = cap && cap.offsetHeight ? global.innerWidth - cap.getBoundingClientRect().left : 0;
    var side = global.innerWidth < 740 ? Math.min(global.innerWidth * .29, Math.ceil(edge) + 10) : 12;
    function set(name, n) {
      var value = Math.round(n) + 'px';
      if (el.style.getPropertyValue(name) !== value) el.style.setProperty(name, value);
    }
    // Leave the library and shortcut cards visible during a first visit.
    if (introEl && !introEl.classList.contains('is-celebrate')) {
      var shortcuts = document.querySelector('#my-shortcuts .kcx-shortcuts, #recent-favs .kcx-shortcuts');
      var stage = shortcuts && introEl.querySelector('.kpb-intro__stage');
      if (stage) {
        var bounds = shortcuts.getBoundingClientRect();
        var limit = global.innerHeight - stage.offsetHeight - 24;
        if (bounds.height && bounds.top < y + 24 && bounds.bottom > y) {
          y = Math.max(y, Math.min(bounds.bottom, limit));
          if (!cap || y >= cap.getBoundingClientRect().bottom) side = 12;
        }
      }
    }
    set('--kp-greet-top', y + 12);
    set('--kp-greet-side', Math.max(12, side));
    dockFrame = global.requestAnimationFrame(positionGreetings);
  }
  function goHome(face,target,duration) {
    if (panelOpen() || !face || !target || !face.animate || isReducedMotion() || document.body.matches('.playing,.detail-open')) return false;
    var a=face.getBoundingClientRect(), b=target.el.getBoundingClientRect();
    if (!a.width || !a.height || b.width<1 || b.height<1 || b.top<0 || b.bottom>innerHeight) return false;
    var dx=b.left+b.width/2-a.left-a.width/2, dy=b.top+b.height/2-a.top-a.height/2;
    var arc=Math.min(88,Math.abs(dy)*.19), scale=Math.min(.82,b.width/Math.max(a.width,a.height));
    var frames=[];
    for (var i=0;i<=24;i++){
      var u=i/24,t=u*u*(3-2*u), cur=4*t*(1-t);
      var x=dx*t-Math.min(46,Math.abs(dx)*.22)*cur, y=dy*t-arc*cur;
      frames.push({transform:'translate3d('+x+'px,'+y+'px,0) rotate('+(-12*cur)+'deg) scale('+(1+(scale-1)*t)+')',
        opacity:u>.90 ? (1-u)*10 : 1});
    }
    var clone=face.cloneNode(true);
    clone.querySelectorAll('.kpb-intro__zzz,.kpb-intro__hearts,img[style*="display: none"]').forEach(function(el){el.remove();});
    clone.classList.add('kp-returning');
    clone.setAttribute('aria-hidden','true');
    clone.removeAttribute('data-kpb-intro-pet');
    clone.style.cssText='position:fixed;pointer-events:none;z-index:100610;animation:none;transform-origin:center;left:'+a.left+'px;top:'+a.top+'px;width:'+a.width+'px;height:'+a.height+'px';
    document.body.appendChild(clone);
    face.style.visibility='hidden';
    var motion=clone.animate(frames,{duration:duration,fill:'both'});
    motion.onfinish=motion.oncancel=function(){clone.remove();};
    setTimeout(function(){clone.remove();},duration+100);
    return true;
  }
  document.addEventListener('keydown',function(ev){
    if(ev.key==='Escape' && introActive) flyOutIntro();
  });

  function scheduleHide(item) {
    if (hideTimer) { clearTimeout(hideTimer); hideTimer = 0; }
    hideTimer = setTimeout(function () {
      hideTimer = 0;
      try { if (toastEl) { goHome(toastEl.querySelector('.kpb-avatar'),introTarget(),580); toastEl.classList.remove('is-on'); toastEl.classList.add('is-out'); } } catch (e) {}
      pushLog({ type: 'hide', eventKey: item.eventKey });
      outTimer = setTimeout(function () {
        outTimer = 0;
        try { if (toastEl && toastEl.parentNode) toastEl.parentNode.removeChild(toastEl); } catch (e2) {}
        toastEl = null;
        showing = null;
        drain();
      }, 620);
    }, item.duration);
  }
  /* Wave 15.4 (play fr spot) — 구독 카드(.kp-spot)가 화면에 보이면 자동 말풍선 금지 */
  function spotInView() {
    try {
      var els = document.querySelectorAll(".kp-spot, .kp-spot-ov");
      var vh = window.innerHeight || 800;
      for (var i = 0; i < els.length; i++) {
        var r = els[i].getBoundingClientRect();
        if (r.width > 0 && r.height > 0 && r.top < vh && r.bottom > 0) return true;
      }
    } catch (e) {}
    return false;
  }
  function hideShowingQuiet(reason) {
    if (hideTimer) { clearTimeout(hideTimer); hideTimer = 0; }
    if (outTimer) { clearTimeout(outTimer); outTimer = 0; }
    if (toastEl && toastEl.parentNode) { try { toastEl.parentNode.removeChild(toastEl); } catch (e0) {} }
    toastEl = null; showing = null;
    pushLog({ type: "force_hide", reason: reason || "" });
  }
  function drain() {
    if (showing || !queue.length || !document.body) return;
    if (introActive) return;   /* 첫 방문 재롱(intro)과 동시 노출 금지 — 끝나면 finishIntro 가 다시 호출 */
    if (spotInView()) { pushLog({ type: "dropped", eventKey: queue[0].eventKey, suppressed: "spot_in_view" }); queue.shift(); return drain(); }
    var item = queue.shift();
    var why = isBlocked(item.eventKey);
    if (why) {
      pushLog({ type: 'dropped', eventKey: item.eventKey, suppressed: why });
      return drain();
    }
    showing = item;
    ensureLayer();

    var p = petInfo(ruleOf(item.eventKey).face);
    toastEl = document.createElement('div');
    toastEl.className = 'kpb-toast';
    toastEl.id = 'kpb-toast';
    toastEl.setAttribute('data-kpb-toast', '1');
    toastEl.setAttribute('data-kpb-event', item.eventKey);
    toastEl.setAttribute('role', 'status');
    toastEl.setAttribute('aria-live', 'polite');
    toastEl.innerHTML =
      '<span class="kpb-avatar"><img class="kpb-avatar__img" alt="" decoding="async"></span>' +
      '<div class="kpb-bubble"><span class="kpb-text"></span></div>';
    var img = toastEl.querySelector('.kpb-avatar__img');
    img.setAttribute('src', p.url);
    img.setAttribute('alt', p.name || 'Pet');
    toastEl.querySelector('.kpb-text').textContent = item.text;
    layer.innerHTML = '';
    layer.appendChild(toastEl);
    positionGreetings();
    void toastEl.offsetWidth;
    toastEl.classList.add('is-on');
    playVoice(item.eventKey);
    pushLog({ type: 'show', eventKey: item.eventKey, text: item.text, lang: item.lang, duration: item.duration });
    scheduleHide(item);
  }

  /* ---------------- say() ---------------- */
  function say(eventKey, customText, vars, opts) {
    opts = opts || {};
    eventKey = String(eventKey || '');
    vars = vars || {};
    try {
      var txt = (customText != null && customText !== '') ? String(customText) : text(eventKey, vars);
      if (!txt) {
        pushLog({ type: 'say', eventKey: eventKey, ok: false, reason: 'unknown_event' });
        return false;
      }
      var inline = inlineHost();
      if (inline && (opts.preferInline || /^login_/.test(eventKey) || /^signup_/.test(eventKey))) {
        var host = inline.parentNode;
        var box = buildInline(host, eventKey, txt, vars);
        try { box.classList.remove('is-pop'); void box.offsetWidth; box.classList.add('is-pop'); } catch (e1) {}
        playVoice(eventKey);
        pushLog({ type: 'inline', eventKey: eventKey, text: txt, lang: LANG, ok: true });
        return true;
      }
      var why = isBlocked(eventKey);
      if (why && !opts.force) {
        pushLog({ type: 'say', eventKey: eventKey, ok: false, suppressed: why, text: txt });
        return false;
      }
      /* Wave 12 #71779 — 1초 내 같은 이벤트(중복)는 큐 대신 최신 숫자로 갱신 */
      var nowTs = Date.now();
      var rec = lastByKey[eventKey];
      var quiet = /^(pet_feed|pet_full|ai_consult_login_hint)$/.test(eventKey);
      if (rec && rec.item && rec.item.text === txt && nowTs - rec.ts < (quiet ? 22000 : rec.item.duration)) return true;
      if (rec && rec.item && (nowTs - rec.ts) < Math.max(GOLDEN_RATIO.dedupeWindowMs,rec.item.duration)) {
        var it = rec.item;
        if (it && (it === showing || queue.indexOf(it) >= 0)) {
          it.text = txt;
          if (it === showing && toastEl) {
            try { var tEl = toastEl.querySelector('.kpb-text'); if (tEl) tEl.textContent = txt; } catch (eC) {}
            scheduleHide(it);   /* 최신 숫자 기준으로 자동 닫힘 타이머 재설정 */
          } else {
            var qi = queue.indexOf(it);
            if (qi >= 0) queue[qi].text = txt;
          }
          rec.ts = nowTs;
          rec.count = (rec.count || 1) + 1;
          pushLog({ type: 'coalesce', eventKey: eventKey, text: txt, count: rec.count, q: queue.length });
          return true;
        }
      }
      var fixed = /^(game_win|game_lose|nyang_change|ticket_add|ticket_spend)$/.test(eventKey);
      var base = DURATION[eventKey] || DEFAULT_DURATION;
      var reading = Math.max(4200, Math.min(7200, 2000 + Array.from(txt).length * (/^(ko|zh|ja)$/.test(LANG) ? 115 : 62)));
      if (quiet && (queue.length || showing && !showing.quiet)) return true;
      var qItem = { eventKey: eventKey, text: txt, lang: LANG, quiet: quiet, duration: Math.max(2400, Math.min(8000, Number(opts.duration) || (fixed ? base : Math.max(base,reading)))) };
      if (eventKey === 'friendly_first_visit') qItem.duration = Math.max(qItem.duration, reading);
      queue.push(qItem);
      lastByKey[eventKey] = { ts: nowTs, item: qItem, count: 1 };
      if (queue.length > 2) queue.splice(0, queue.length - 2);
      pushLog({ type: 'queued', eventKey: eventKey, text: txt, lang: LANG, q: queue.length });
      drain();
      return true;
    } catch (e) {
      pushLog({ type: 'say', eventKey: eventKey, ok: false, reason: 'error' });
      return false;
    }
  }

  /* ══════════ #71743 — 첫 접속 재롱 → 상단 동그라미 비행 안착 (세션당 1회 · 2026-12-24) ══════════ */
  var INTRO_KEY = 'kp_pet_intro_done_v1';
  var introEl = null;
  var introFlyTimer = 0;
  var introFinishTimer = 0;
  var introActive = false;
  var introAutoScheduled = false;

  function introTexts() {
    var o = I18N.intro || {};
    return o[LANG] || o.ko || { guest: '', owner: '', close: 'Close' };
  }
  function isLoggedIn() {
    try {
      if (global.localStorage.getItem('korenart_member_token_v1') || global.localStorage.getItem('knplay_member_email_v1')) return true;
      var m = JSON.parse(global.localStorage.getItem('korenart_member_v1') || 'null');
      if (m && (m.email || m.member_id || m.id)) return true;
    } catch (e) {}
    return false;
  }
  function isReducedMotion() {
    try { return !!(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; }
  }
  /* 상단 .kpe-wrap 동그라미 사진(인사 카드 얼굴·알약 얼굴·입양 위젯 얼굴)의 실제 좌표 */
  function introTarget() {
    /* Wave 13 (#72281) — 우상단 스크롤 고정 동그라미 개집(pet-house-floating.js)을 최우선 앵커로:
       스크롤 위치와 무관하게 '지금 화면의' 개집 원형 좌표로 정확히 쏙! 귀가 */
    try {
      if (global.korenPet && typeof global.korenPet.getHouseAnchorRect === 'function') {
        var hr = global.korenPet.getHouseAnchorRect();
        if (hr && hr.width > 0 && hr.height > 0) {
          var hel = (typeof global.korenPet.getHouseAnchorEl === 'function') ? global.korenPet.getHouseAnchorEl() : null;
          if (!hel) hel = document.querySelector('#kphFloat .kphf-house');
          if (hel) return { el: hel, rect: hr };
        }
      }
    } catch (eHA) {}
    var sels = ['#kphFloat .kphf-house', '.kpe-wrap .kpe-face', '.kpe-wrap .kpe-pill-face', '.kpe-wrap .kpw-img', '.kpe-wrap .kpw-face img', '.kpe-wrap img'];
    for (var i = 0; i < sels.length; i++) {
      var el = null;
      try { el = document.querySelector(sels[i]); } catch (e) {}
      if (!el) continue;
      var r = el.getBoundingClientRect ? el.getBoundingClientRect() : null;
      if (r && r.width > 0 && r.height > 0) return { el: el, rect: r };
    }
    return null;
  }
  function finishIntro() {
    if (introFlyTimer) { clearTimeout(introFlyTimer); introFlyTimer = 0; }
    if (introFinishTimer) { clearTimeout(introFinishTimer); introFinishTimer = 0; }
    if (introEl && introEl.parentNode) { try { introEl.parentNode.removeChild(introEl); } catch (e) {} }
    introEl = null;
    introActive = false;
    pushLog({ type: 'intro_end' });
    try { drain(); } catch (eD) {}
  }
  function flyOutIntro() {
    if (!introEl || !introActive || introEl.matches('.is-flying,.is-fading')) return;
    if (introFlyTimer) { clearTimeout(introFlyTimer); introFlyTimer = 0; }
    var target = introTarget();
    var rm = isReducedMotion();
    pushLog({ type: 'intro_fly', reduced: rm, hasTarget: !!target });
    if (!target || rm) {
      try { introEl.classList.add('is-fading'); } catch (e) {}
      if (rm && target && target.el) {
        try {
          var wrap = target.el.closest ? target.el.closest('.kpe-wrap') : null;
          if (wrap) {
            wrap.classList.add('kpb-intro-nudge');
            setTimeout(function () { try { wrap.classList.remove('kpb-intro-nudge'); } catch (e2) {} }, 1400);
          }
        } catch (e1) {}
      }
      introFinishTimer = setTimeout(finishIntro, rm ? 180 : 480);
      return;
    }
    var petw = introEl.querySelector('[data-kpb-intro-pet="1"]');
    var r = petw.getBoundingClientRect();
    var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    var tx = target.rect.left + target.rect.width / 2, ty = target.rect.top + target.rect.height / 2;
    var dx = Math.round((tx - cx) * 100) / 100, dy = Math.round((ty - cy) * 100) / 100;
    petw.style.setProperty('--kpb-dx', dx + 'px');
    petw.style.setProperty('--kpb-dy', dy + 'px');
    goHome(petw,target,810);
    try { introEl.classList.add('is-flying'); } catch (e3) {}
    pushLog({ type: 'intro_fly_go', dx: dx, dy: dy, tx: Math.round(tx), ty: Math.round(ty) });
    introFinishTimer = setTimeout(function () {
      try {
        var tr = target.el.getBoundingClientRect();
        var ring = document.createElement('span');
        ring.className = 'kpb-ring';
        ring.id = 'kpb-ring';
        ring.setAttribute('aria-hidden', 'true');
        ring.style.left = (tr.left + tr.width / 2) + 'px';
        ring.style.top = (tr.top + tr.height / 2) + 'px';
        ring.style.width = Math.max(tr.width, tr.height) + 'px';
        ring.style.height = Math.max(tr.width, tr.height) + 'px';
        document.body.appendChild(ring);
        pushLog({ type: 'intro_ring' });
        setTimeout(function () { try { if (ring.parentNode) ring.parentNode.removeChild(ring); } catch (eR) {} }, 900);
      } catch (e4) {}
      finishIntro();
    }, 820);
  }
  /* opts: { force, flyAfterMs } — force 는 테스트/재생용, 기본은 세션당 1회 */
  function playIntroFly(opts) {
    opts = opts || {};
    try {
      if (panelOpen()) return null;
      if (introActive) return introEl;
      if (opts.celebrate) {
        /* Wave 12 — 큰 판/연승 승리 축하(특별한 순간 · 세션 키 소비 0) */
      } else if (!opts.force) {
        try { if (sessionStorage.getItem(INTRO_KEY) === '1') return null; } catch (e0) {}
      }
      if (isReaderPage()) return null;
      if (document.body && document.body.classList.contains('playing')) return null;
      if (!document.body) return null;
      try { sessionStorage.setItem(INTRO_KEY, '1'); } catch (e1) {}
      var p = petInfo(opts.celebrate ? 'happy' : 'happy');
      var owner = !!(p.adopted || isLoggedIn());
      var T = introTexts();
      var msgText = opts.celebrate ? String(opts.celebrateText || T.owner || '') : (owner ? T.owner : T.guest);
      var modeTxt = opts.celebrate ? 'celebrate' : (owner ? 'owner' : 'guest');
      var h = currentHour();
      var night = !(h >= SOUND_FROM && h < SOUND_TO);
      introEl = document.createElement('div');
      introEl.className = opts.celebrate ? 'kpb-intro is-celebrate' : 'kpb-intro';
      introEl.id = 'kpb-intro';
      introEl.setAttribute('data-kpb-intro', '1');
      introEl.setAttribute('data-kpb-intro-mode', modeTxt);
      introEl.setAttribute('role', 'region');
      introEl.setAttribute('aria-live','polite');
      introEl.setAttribute('aria-label', msgText);
      var animSrc = opts.celebrate || isReducedMotion() || night ? '' : animUrlFor(p); /* 아기 8품종 wag animated WebP — 없으면 정지 happy WebP + CSS 점프 */
      introEl.innerHTML =
        '<div class="kpb-intro__stage" data-kpb-intro-stage="1">' +
          '<button type="button" class="kpb-intro__x" data-kpb-intro-x="1" aria-label="' + (T.close || 'Close') + '" title="' + (T.close || 'Close') + '">×</button>' +
          '<div class="kpb-intro__petwrap' + (animSrc ? ' is-anim' : '') + '" data-kpb-intro-pet="1">' +
            '<img class="kpb-intro__pet' + (animSrc ? ' kpb-intro__pet--anim' : '') + '" src="' + (animSrc || p.url) + '" alt="' + String(p.name || 'Pet').replace(/"/g, '') + '" decoding="async"' + (animSrc ? ' loading="lazy" data-kpb-anim="1"' : '') + '>' +
            (night && owner ? '<span class="kpb-intro__zzz" aria-hidden="true">Zzz</span>' : '') +
            '<span class="kpb-intro__hearts" aria-hidden="true"><i>♥</i><i>♥</i><i>♥</i><i>♥</i></span>' +
          '</div>' +
          '<div class="kpb-intro__bubble"><span class="kpb-intro__text"></span></div>' +
        '</div>';
      introEl.querySelector('.kpb-intro__text').textContent = msgText;
      introEl.querySelector('.kpb-intro__x').addEventListener('click', function (ev) {
        try { ev.preventDefault(); } catch (e) {}
        flyOutIntro();
      });
      if (showing) hideShowingQuiet('intro_start');   /* 동시 2개 금지 */
      document.body.appendChild(introEl);
      introActive = true;
      positionGreetings();
      pushLog({ type: 'intro_show', mode: modeTxt, celebrate: !!opts.celebrate, night: night, text: msgText, lang: LANG, avatar: p.url, anim: animSrc || '', stage: p.stage || 'baby', breed: p.img || '' });
      /* 가벼운 인사 소리 1회 (소리 ON & 08:00~21:59 · 밤 자동 무음) */
      if (!night && !panelOpen()) playVoice(opts.celebrate ? 'game_win' : 'hello');
      introFlyTimer = setTimeout(flyOutIntro, Number(opts.flyAfterMs) > 0 ? Number(opts.flyAfterMs) : (opts.celebrate ? 3400 : 4800));
      return introEl;
    } catch (e) { pushLog({ type: 'intro_show', error: true }); return null; }
  }
  function autoIntro() {
    try {
      if (sessionStorage.getItem(INTRO_KEY) === '1') return;
      if (introActive || introEl) return;
      if (isReaderPage()) return;
      if (document.body && document.body.classList.contains('playing')) return;
      playIntroFly();
    } catch (e) {}
  }
  function scheduleAutoIntro() {
    if (introAutoScheduled) return;
    introAutoScheduled = true;
    setTimeout(autoIntro, 350);
  }

  /* ══════════ Wave 12 — 게임 결과 훅 (승리 +8/+3 · 패배 -2% 최저 15% 하한 · 구독자 VIP 0%) ══════════ */
  var lastGameResult = { ts: 0, win: null };
  function loadPetState() {
    try {
      var raw = global.localStorage.getItem('korenart_pet_state_v1');
      if (!raw) return null;
      var s = JSON.parse(raw);
      return (s && typeof s === 'object') ? s : null;
    } catch (e) { return null; }
  }
  function clampPct(v) {
    v = Math.round(Number(v));
    if (!isFinite(v)) v = GOLDEN_RATIO.loseMindMin;
    return Math.max(GOLDEN_RATIO.loseMindMin, Math.min(100, v));
  }
  function isSubscriberState(s, res) {
    if (res && typeof res.isSubscriber === 'boolean') return res.isSubscriber;
    if (s && s.subscribed === true) return true;
    try { if (global.localStorage.getItem('korenart_adfree_v1') === '1') return true; } catch (e) {}
    return false;
  }
  function dispatchPetReact(ev, result, face) {
    try {
      if (global.CustomEvent) global.dispatchEvent(new global.CustomEvent('korenpet:react', { detail: { event: ev, result: result, face: face, ms: 1500 } }));
    } catch (e) {}
  }
  /* 결과 화면 DOM 이 아직 안 붙은 순간(대국 중)이면 결과 화면이 나타날 때까지 최대 1.5초 기다렸다 1회 표시
     · 새 게임 결과가 오면 이전 대기 1건은 취소한다(최신 결과 1건만) */
  var deferredGameIv = 0;
  function sayGameResultDeferred(ev) {
    if (deferredGameIv) { clearInterval(deferredGameIv); deferredGameIv = 0; }
    if (say(ev)) return true;
    try {
      if (document.body && document.body.classList.contains('playing') && !hasResultScreen()) {
        var tries = 0;
        deferredGameIv = setInterval(function () {
          tries++;
          if (hasResultScreen() || !document.body.classList.contains('playing')) {
            clearInterval(deferredGameIv); deferredGameIv = 0;
            if (say(ev)) pushLog({ type: 'game_bubble_deferred', event: ev, tries: tries });
          } else if (tries >= 15) {
            clearInterval(deferredGameIv); deferredGameIv = 0;
            pushLog({ type: 'game_bubble_deferred_drop', event: ev });
          }
        }, 100);
      }
    } catch (e) {}
    return false;
  }
  function playBigCelebrate(textStr) {
    try { return playIntroFly({ celebrate: true, celebrateText: textStr, flyAfterMs: 4400 }); } catch (e) { return null; }
  }
  /* korenPet.onGameResult({ win, bigWin, isSubscriber }) — 확률·랜덤 0% 100% 결정론적 */
  function onGameResult(res) {
    res = res || {};
    var win = !!res.win;
    var bigWin = !!res.bigWin;
    var nowTs = Date.now();
    var ev = win ? 'game_win' : 'game_lose';
    var s = loadPetState();
    var isSub = isSubscriberState(s, res);
    var out = { ok: true, event: ev, win: win, bigWin: bigWin, isSubscriber: isSub, applied: false,
                mindGain: 0, bodyGain: 0, vipProtected: false, before: null, after: null, coalesced: false, bubble: false };
    /* 1초 내 같은 결과 중복 호출은 한 번만 반영 — 말풍선은 최신 것 하나만 */
    if (lastGameResult.win === win && (nowTs - lastGameResult.ts) < GOLDEN_RATIO.dedupeWindowMs) {
      out.coalesced = true;
      if (s) out.after = { mind: clampPct(s.mind), body: clampPct(s.body) };
      pushLog({ type: 'game_result_coalesced', event: ev, win: win });
      out.bubble = sayGameResultDeferred(ev);
      return out;
    }
    lastGameResult = { ts: nowTs, win: win };
    if (s && s.kind) {
      var bM = clampPct(s.mind), bB = clampPct(s.body);
      out.before = { mind: bM, body: bB };
      var nM = bM, nB = bB;
      if (win) {
        nM = Math.min(100, bM + GOLDEN_RATIO.winMindGain);
        nB = Math.min(100, bB + GOLDEN_RATIO.winBodyGain);
      } else if (isSub) {
        out.vipProtected = true;   /* 구독자 VIP 보호: 감소 0% + 위로 응원만 */
      } else {
        nM = Math.max(GOLDEN_RATIO.loseMindMin, bM + GOLDEN_RATIO.loseMindGain);   /* 최저 15% 하한 */
        if (nM < GOLDEN_RATIO.loseMindMin) nM = GOLDEN_RATIO.loseMindMin;
      }
      s.mind = nM; s.body = nB;
      out.mindGain = nM - bM; out.bodyGain = nB - bB; out.applied = true;
      out.after = { mind: nM, body: nB };
      try { global.localStorage.setItem('korenart_pet_state_v1', JSON.stringify(s)); } catch (e1) {}
      pushLog({ type: 'game_state', event: ev, before: out.before, after: out.after, mindGain: out.mindGain, bodyGain: out.bodyGain, vipProtected: out.vipProtected });
    }
    var face = win ? 'happy' : 'hungry';
    dispatchPetReact(ev, { ok: out.applied, mindGain: out.mindGain, bodyGain: out.bodyGain, before: out.before, after: out.after, full: { already: false } }, face);
    out.bubble = sayGameResultDeferred(ev);
    pushLog({ type: 'game_result', event: ev, win: win, bigWin: bigWin, isSubscriber: isSub, mindGain: out.mindGain, bodyGain: out.bodyGain, after: out.after, vipProtected: out.vipProtected, bubble: out.bubble });
    if (win && bigWin) { out.bigCelebrate = !!playBigCelebrate(text('game_win')); }
    return out;
  }
  /* pet-core.js(korenPet.react)가 이미 있으면 게임 결과만 훅으로 라우팅 (다른 이벤트는 원래 동작) */
  function tryWrapReact() {
    try {
      var kp = global.korenPet;
      if (!kp || typeof kp.react !== 'function' || kp.react.__kpbWrapped) return;
      var orig = kp.react;
      var wrapped = function (ev) {
        if (ev === 'game_win') return onGameResult({ win: true, bigWin: false });
        if (ev === 'game_lose') return onGameResult({ win: false });
        return orig.apply(this, arguments);
      };
      wrapped.__kpbWrapped = true;
      wrapped.__kpbOrig = orig;
      kp.react = wrapped;
    } catch (e) {}
  }

  /* 게임 시작(body.playing) 등으로 막히면 표시 중 말풍선도 즉시 내린다 */
  try {
    if (document.body && global.MutationObserver) {
      var mo = new MutationObserver(function () {
        if (showing) {
          var why = isBlocked(showing.eventKey);
          if (why) hardClear('class:' + why);
        }
        if (introActive && isBlocked('ticket_add')) finishIntro();
        if (document.body.matches('.playing,.detail-open')) document.querySelectorAll('.kp-returning').forEach(function(el){el.remove();});
      });
      mo.observe(document.body, { childList: true, attributes: true, attributeFilter: ['class'] });
    }
  } catch (eMo) {}

  /* 등록 완료 직후 새로고침되면 signup_done 을 한 번 보여 준다 */
  function initPending() {
    try {
      var k = sessionStorage.getItem('korenart_pet_bubble_pending_v1');
      if (!k) return;
      sessionStorage.removeItem('korenart_pet_bubble_pending_v1');
      setTimeout(function () { say(k); }, 450);
    } catch (e) {}
  }

  var api = {
    version: VERSION,
    deterministic: DETERMINISTIC,
    rules: EVENT_RULES,
    goldenRatio: GOLDEN_RATIO,
    onGameResult: onGameResult,
    lastGameResult: function () { return lastGameResult; },
    mapping: function () {
      var m = {};
      for (var k in EVENT_RULES) {
        m[k] = { face: EVENT_RULES[k].face, durationMs: EVENT_RULES[k].duration, sound: EVENT_RULES[k].sound, surface: EVENT_RULES[k].surface, text: text(k, { B: 4, A: 3, D: 1, N: '1' }) };
      }
      return m;
    },
    deps: function () { return { random: 0, deterministic: DETERMINISTIC }; },
    lang: LANG,
    assets: ASSETS,
    events: EVENTS,
    say: say,
    inline: function (host, eventKey, customText, vars) { return buildInline(host, eventKey, customText, vars); },
    text: function (eventKey, vars) { return text(eventKey, vars); },
    avatar: petInfo,
    isBlocked: isBlocked,
    log: function () { return LOG.slice(); },
    lastSound: function () { return lastSound; },
    clear: function () { hardClear('manual'); },
    playIntroFly: playIntroFly,
    animUrlFor: animUrlFor,
    animMap: ANIM_MAP,
    introActive: function () { return introActive; },
    _resetSoundCooldown: function () { if (global.KorenPetSound) global.KorenPetSound.reset(); },
    _setTestHour: function (h) { global.__KPB_TEST_HOUR__ = h; }
  };
  global.korenPetBubble = api;
  function attach() {
    try {
      global.korenPet = global.korenPet || {};
      global.korenPet.say = say;
      global.korenPet.bubble = api;
      global.korenPet.onGameResult = onGameResult;
      global.korenPet.gameRules = { deterministic: DETERMINISTIC, rules: EVENT_RULES, goldenRatio: GOLDEN_RATIO };
    } catch (e) {}
    tryWrapReact();
  }
  attach();
  try { global.addEventListener('korenpet:state', attach); } catch (eAt) {}
  setTimeout(attach, 400);
  setTimeout(attach, 1200);
  setTimeout(initPending, 0);
  /* #71743 — 로딩 완료 직후 0.35s 뒤 세션당 1회 첫 접속 재롱 */
  if (document.readyState === 'complete') scheduleAutoIntro();
  else global.addEventListener('load', scheduleAutoIntro);
})(window);
