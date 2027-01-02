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
   · 소리: knplay_sfx !== '0' 이고 현지 07:30~21:59 일 때만 짧은 멍!/야옹!
           (기존 CC0 펫 효과음 재사용 · 22:00~07:29 자동 무음)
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
    soundScript.src = '/pet/shared/pet-sound.js?v=ka20-efc729d41db58448';
    (document.head || document.documentElement).appendChild(soundScript);
  }
  var VERSION = '2026-12-25-w9';

  /* i18n_bubbles_7lang.json 과 같은 내용(단독 실행용 인라인 사본) */
  var I18N = {"version":"20261226r8","langs":["ko","en","ja","zh","de","fr","es"],"events":["login_guide","login_sent","login_unregistered","login_done","signup_done","subscribe_done","ticket_spend","ticket_add","nyang_change","book_unlock","fortune_unlock","ai_consult_done","ai_consult_login_hint","game_win","game_lose","pet_feed","pet_full","logout","to_nyang","to_ticket","shop_reward","nyang","ticket","pet_reunion","pet_snack_ready","pet_snack_placed","pet_snack_pending","pet_play","pet_pat","pet_sleep"],"defaultDurationMs":2800,"durationMs":{"login_guide":3200,"login_sent":3000,"login_unregistered":3200,"login_done":3000,"signup_done":3000,"subscribe_done":3000,"ticket_spend":2800,"ticket_add":2800,"nyang_change":3600,"book_unlock":2800,"fortune_unlock":2800,"ai_consult_done":2800,"ai_consult_login_hint":3200,"game_win":3000,"pet_feed":2600,"pet_full":3000,"game_lose":3000},"soundWindow":{"fromHour":8,"toHour":21,"fromMinute":0},"soundWords":{"ko":{"bark":"멍!","meow":"야옹!"},"en":{"bark":"Woof!","meow":"Meow!"},"ja":{"bark":"ワン!","meow":"ニャー!"},"zh":{"bark":"汪！","meow":"喵！"},"de":{"bark":"Wuff!","meow":"Miau!"},"fr":{"bark":"Ouaf !","meow":"Miaou !"},"es":{"bark":"¡Guau!","meow":"¡Miau!"}},"strings":{"ko":{"login_guide":"비밀번호 없어요! 6자리 간편 번호로 바로 로그인 — 이 기기에선 다음부터 자동으로 로그인돼요!","login_sent":"6자리 간편 번호 숫자판이 열렸어요! 6자리만 누르면 바로 로그인돼요!","login_unregistered":"앗, 아직 첫 만남이네요! 바로 무료 등록해 드릴게요!","login_done":"다시 오신 걸 환영해요! 이제 바로 이어서 쓰시면 돼요!","signup_done":"무료 등록 완료! 열람권 1장을 받았어요. 마음에 드는 책을 바로 펼쳐 보세요!","subscribe_done":"구독 완료! 이제 광고 없이 마음껏 보시고 들으세요!","ticket_spend":"[[열람권 {B}장 → {A}장! ]]이제 끝까지 볼 수 있어요. 즐거운 독서 되세요!","ticket_add":"[[열람권 {B}장 → {A}장! ]]열람권이 들어왔어요. 마음에 드는 책에 써 보세요!","nyang_change":"[[게임머니 {B} → {A}! ]]냥이 들어왔어요. 신나게 놀아 보세요!","book_unlock":"책 전체가 열렸어요! 끝까지 편하게 읽어 보세요!","fortune_unlock":"풀이가 열렸어요! 오늘의 운을 찬찬히 살펴보세요!","ai_consult_done":"AI 정밀 인생 리포트가 끝났어요! 궁금한 점을 다시 확인해 보세요!","ai_consult_login_hint":"로그인하시면 주문 번호 없이 바로 열려요!","game_win":"해냈어요! 승리예요! 정말 멋져요!","game_lose":"앗, 아까워요… 저랑 한 판 더 하고 기분 풀어요!","pet_feed":"냠냠! 밥 잘 먹었어요! 이제 50% 충전 완료!","pet_full":"100% 완충! 오늘은 집에서 푹 쉬어요. 고마워요!","logout":"로그아웃했어요. 또 만나요!","to_nyang":"열람권을 게임머니로 바꿨어요!","to_ticket":"게임머니를 열람권으로 바꿨어요!","shop_reward":"축하드려요! 무료 열람권 한 장 받으셨어요!","nyang":"축하해요! 게임머니가 들어왔어요!","ticket":"축하해요! 열람권을 받으셨어요!","pet_reunion":"보고 싶었어요!","pet_snack_ready":"선물이 도착했어요!","pet_snack_placed":"간식 잘 먹었어요!","pet_snack_pending":"선물을 준비하고 있어요.","pet_play":"함께 놀아요","pet_pat":"쓰다듬어 주셨어요","pet_sleep":"잘 자요"},"en":{"login_guide":"No password! Sign in with your 6-digit PIN — on this device you’ll be signed in automatically from next time!","login_sent":"The 6-digit quick PIN pad is open! Just tap your 6 digits to log in!","login_unregistered":"Oh, it's our first meeting! Let me sign you up free right now!","login_done":"Welcome back! You can pick up right where you left off!","signup_done":"Signed up! You got 1 free book pass. Open any book you like and start reading!","subscribe_done":"You're subscribed! Enjoy ad-free reading and listening!","ticket_spend":"[[Book pass {B} → {A}! ]]Now you can read the whole book. Happy reading!","ticket_add":"[[Book pass {B} → {A}! ]]A book pass arrived! Use it on a book you like!","nyang_change":"[[Game money {B} → {A}! ]]Coins arrived! Have fun playing!","book_unlock":"The whole book is unlocked! Read comfortably to the end!","fortune_unlock":"Your full reading is open! Take a look at today's fortune!","ai_consult_done":"Your AI report is done! Feel free to review the details!","ai_consult_login_hint":"Sign in and it opens right away — no order number needed!","game_win":"You did it! You won! That was amazing!","game_lose":"Ooh, close one! Ready for a quick rematch?","pet_feed":"Yum! You ate well! 50% energy restored!","pet_full":"100% full! Rest at home today. Thank you!","logout":"You've signed out. See you soon!","to_nyang":"Your reading pass is now game money!","to_ticket":"Your game money is now a reading pass!","shop_reward":"Congratulations! You got a free reading pass!","nyang":"Great news! You got game money!","ticket":"Congratulations! You got a reading pass!","pet_reunion":"I missed you!","pet_snack_ready":"Your gift is ready!","pet_snack_placed":"Thanks for the treat!","pet_snack_pending":"Getting your gift ready.","pet_play":"Let’s play","pet_pat":"You gave me a pat","pet_sleep":"Sleep tight"},"ja":{"login_guide":"パスワードはありません！6桁の暗証番号ですぐログイン — この端末では次回から自動でログインされます！","login_sent":"6桁の暗証番号パッドが開きました！6桁を押すだけですぐログインできます！","login_unregistered":"あっ、はじめましてですね！今すぐ無料登録しますね！","login_done":"おかえりなさい！続きからすぐにご利用いただけますよ！","signup_done":"無料登録完了！閲覧券1枚をゲットしました。好きな本をすぐ開いてみてください！","subscribe_done":"登録完了！これで広告なしで読み放題・聞き放題です！","ticket_spend":"[[閲覧券 {B}枚 → {A}枚！ ]]これで最後まで読めます。楽しい読書を！","ticket_add":"[[閲覧券 {B}枚 → {A}枚！ ]]閲覧券が届きました。好きな本に使ってみてください！","nyang_change":"[[ゲームマネー {B} → {A}！ ]]コインが入りました。楽しく遊んでください！","book_unlock":"本の全文が開けました！最後までゆっくりお楽しみください！","fortune_unlock":"鑑定結果が開きました！今日の運勢をゆっくり見てみてください！","ai_consult_done":"AI 精密 自己分析レポートが完了しました！気になる点をもう一度ご確認ください！","ai_consult_login_hint":"ログインすれば注文番号なしですぐ開きますよ！","game_win":"やりましたね！勝利です！すばらしい！","game_lose":"おしかったね… またいっしょにリベンジしよ！","pet_feed":"もぐもぐ！ごはんをしっかり食べました！50%回復です！","pet_full":"100%充電完了！今日はお家でゆっくり休んでくださいね。ありがとう！","logout":"ログアウトしたよ。またね！","to_nyang":"閲覧券をゲームマネーに交換したよ！","to_ticket":"ゲームマネーを閲覧券に交換したよ！","shop_reward":"おめでとう！無料の閲覧券を一枚獲得！","nyang":"やったね！ゲームマネーが増えたよ！","ticket":"おめでとう！閲覧券を獲得したよ！","pet_reunion":"会いたかったよ！","pet_snack_ready":"プレゼントが届いたよ！","pet_snack_placed":"おやつ、ありがとう！","pet_snack_pending":"プレゼントを準備しているよ。","pet_play":"一緒に遊ぼう","pet_pat":"なでてくれたよ","pet_sleep":"おやすみ"},"zh":{"login_guide":"沒有密碼！用 6 位數簡易密碼就能登入 — 這台裝置下次起會自動登入！","login_sent":"6 位數簡易密碼鍵盤已打開！按 6 位數字就能馬上登入！","login_unregistered":"咦，我們是第一次見面呢！我馬上幫您免費註冊！","login_done":"歡迎回來！現在就可以從上次的地方繼續使用！","signup_done":"免費註冊完成！已獲得 1 張閱覽券。馬上打開您喜歡的書看看！","subscribe_done":"訂閱完成！現在可以無廣告盡情觀看和聆聽！","ticket_spend":"[[閱覽券 {B} 張 → {A} 張！ ]]現在可以讀到最後了。祝您閱讀愉快！","ticket_add":"[[閱覽券 {B} 張 → {A} 張！ ]]閱覽券已入帳。快用在喜歡的書上吧！","nyang_change":"[[遊戲金幣 {B} → {A}！ ]]金幣已入帳。盡情玩吧！","book_unlock":"整本書已解鎖！請舒舒服服地讀到最後！","fortune_unlock":"完整解讀已開啟！請慢慢看看今天的運勢！","ai_consult_done":"AI 精密自我探索報告已完成！可以再確認一下細節！","ai_consult_login_hint":"登入後就不用訂單編號，馬上就能開啟喔！","game_win":"太棒了！您贏了！真厲害！","game_lose":"差一點點！再來一局一起把心情充飽吧～","pet_feed":"嚼嚼！吃飽了！已恢復 50%！","pet_full":"100% 充能完成！今天就在家好好休息吧。謝謝您！","logout":"已經登出了，下次見！","to_nyang":"閱讀券已經換成遊戲幣囉！","to_ticket":"遊戲幣已經換成閱讀券囉！","shop_reward":"恭喜你，獲得一張免費閱讀券！","nyang":"太棒了！收到遊戲幣囉！","ticket":"恭喜你，拿到閱讀券囉！","pet_reunion":"好想你喔！","pet_snack_ready":"禮物到了！","pet_snack_placed":"謝謝你的點心！","pet_snack_pending":"正在準備禮物。","pet_play":"一起玩吧","pet_pat":"你摸摸我了","pet_sleep":"晚安"},"de":{"login_guide":"Kein Passwort! Melden Sie sich mit Ihrer 6-stelligen PIN an – auf diesem Gerät bleiben Sie ab dem nächsten Mal automatisch angemeldet!","login_sent":"Das 6-stellige PIN-Tastenfeld ist offen! Einfach 6 Ziffern tippen und schon sind Sie angemeldet!","login_unregistered":"Oh, unser erstes Treffen! Ich melde Sie sofort kostenlos an!","login_done":"Willkommen zurück! Sie können direkt dort weitermachen, wo Sie aufgehört haben!","signup_done":"Kostenlos angemeldet! 1 Gratis-Lesepass ist da. Öffnen Sie das Buch, das Ihnen gefällt!","subscribe_done":"Abo abgeschlossen! Jetzt genießen Sie Lesen und Hören ohne Werbung!","ticket_spend":"[[Lesepass {B} → {A}! ]]Jetzt können Sie das ganze Buch lesen. Viel Freude!","ticket_add":"[[Lesepass {B} → {A}! ]]Ein Lesepass ist angekommen! Lösen Sie ihn für ein Lieblingsbuch ein!","nyang_change":"[[Spielgeld {B} → {A}! ]]Münzen sind da! Viel Spaß beim Spielen!","book_unlock":"Das ganze Buch ist jetzt offen! Lesen Sie bequem bis zum Ende!","fortune_unlock":"Die vollständige Deutung ist offen! Schauen Sie sich Ihr heutiges Glück an!","ai_consult_done":"Ihr KI-Reflexionsbericht ist fertig! Sehen Sie sich die Details in Ruhe an!","ai_consult_login_hint":"Anmelden und schon geht es ohne Bestellnummer los!","game_win":"Geschafft! Sie haben gewonnen! Wunderbar!","game_lose":"Knapp daneben. Beim nächsten Versuch klappt’s.","pet_feed":"Mhmm! Gut gefressen! 50 % aufgefüllt!","pet_full":"100 % voll! Ruh dich heute zu Hause aus. Danke!","logout":"Du bist abgemeldet. Bis bald!","to_nyang":"Dein Lesepass wurde zu Spielgeld!","to_ticket":"Dein Spielgeld wurde zum Lesepass!","shop_reward":"Glückwunsch! Du hast einen Gratis-Lesepass!","nyang":"Super! Du hast Spielgeld bekommen!","ticket":"Glückwunsch zu deinem Lesepass!","pet_reunion":"Du hast mir gefehlt!","pet_snack_ready":"Dein Geschenk ist da!","pet_snack_placed":"Danke für das Leckerli!","pet_snack_pending":"Ich bereite dein Geschenk vor.","pet_play":"Komm, wir spielen","pet_pat":"Du hast mich gestreichelt","pet_sleep":"Schlaf gut"},"fr":{"login_guide":"Pas de mot de passe ! Connectez-vous avec votre code PIN à 6 chiffres — sur cet appareil, la connexion sera automatique dès la prochaine fois !","login_sent":"Le pavé du code PIN à 6 chiffres est ouvert ! Tapez vos 6 chiffres pour vous connecter !","login_unregistered":"Oh, c’est notre première rencontre ! Je vous inscris gratuitement tout de suite !","login_done":"Bon retour ! Vous pouvez reprendre exactement là où vous en étiez !","signup_done":"Inscription gratuite terminée ! 1 passe de lecture reçu. Ouvrez le livre qui vous plaît !","subscribe_done":"Abonnement confirmé ! Profitez de la lecture et de l’écoute sans publicité !","ticket_spend":"[[Passe {B} → {A} ! ]]Vous pouvez maintenant lire le livre en entier. Bonne lecture !","ticket_add":"[[Passe {B} → {A} ! ]]Un passe de lecture est arrivé ! Utilisez-le pour un livre qui vous plaît !","nyang_change":"[[Monnaie de jeu {B} → {A} ! ]]Des pièces sont arrivées ! Amusez-vous bien !","book_unlock":"Le livre entier est déverrouillé ! Lisez confortablement jusqu’à la fin !","fortune_unlock":"La lecture complète est ouverte ! Découvrez votre chance du jour en douceur !","ai_consult_done":"Votre Rapport IA de réflexion est prêt ! Relisez les détails à votre rythme !","ai_consult_login_hint":"Connectez-vous et ça s’ouvre tout de suite, sans numéro de commande !","game_win":"Bravo ! Vous avez gagné ! C’était formidable !","game_lose":"Presque ! On réessaie ensemble ?","pet_feed":"Miam ! Bien mangé ! 50 % récupérés !","pet_full":"100 % ! Reposez-vous à la maison aujourd’hui. Merci !","logout":"Tu es déconnecté. À bientôt !","to_nyang":"Ton pass a été converti en monnaie de jeu !","to_ticket":"Tu as échangé tes pièces contre un pass !","shop_reward":"Bravo ! Tu as gagné un pass de lecture gratuit !","nyang":"Super ! Tu as gagné des pièces !","ticket":"Bravo ! Tu as gagné un pass de lecture !","pet_reunion":"Tu m’as manqué !","pet_snack_ready":"Ton cadeau est prêt !","pet_snack_placed":"Merci pour la friandise !","pet_snack_pending":"Je prépare ton cadeau.","pet_play":"On joue ?","pet_pat":"Tu m’as fait une caresse","pet_sleep":"Bonne nuit"},"es":{"login_guide":"¡Sin contraseña! Inicia sesión con tu PIN de 6 dígitos — en este dispositivo entrarás automáticamente la próxima vez.","login_sent":"¡Ya está abierto el teclado del PIN de 6 dígitos! ¡Pulsa tus 6 dígitos para entrar!","login_unregistered":"¡Vaya, es nuestra primera vez! ¡Le registro gratis ahora mismo!","login_done":"¡Bienvenido de nuevo! Puede seguir justo donde lo dejó.","signup_done":"¡Registro gratuito completado! Recibió 1 pase de lectura. ¡Abra el libro que más le guste!","subscribe_done":"¡Suscripción lista! Ahora disfrute de lectura y audio sin anuncios.","ticket_spend":"[[Pase {B} → {A}! ]]Ahora puede leer el libro completo. ¡Feliz lectura!","ticket_add":"[[Pase {B} → {A}! ]]¡Llegó un pase de lectura! Úselo en un libro que le guste.","nyang_change":"[[Moneda de juego {B} → {A}! ]]¡Llegaron monedas! ¡Diviértase jugando!","book_unlock":"¡El libro completo ya está abierto! Lea con calma hasta el final.","fortune_unlock":"¡La lectura completa está abierta! Mire con calma su suerte de hoy.","ai_consult_done":"¡Su informe de reflexión con IA ha terminado! Revise los detalles cuando quiera.","ai_consult_login_hint":"¡Inicia sesión y se abre al instante, sin número de pedido!","game_win":"¡Lo logró! ¡Ganó! ¡Qué maravilla!","game_lose":"¡Estuviste muy cerca! ¿Probamos otra partida?","pet_feed":"¡Ñam! ¡Comió bien! ¡50 % recuperado!","pet_full":"¡100 % completo! Hoy descanse en casa. ¡Gracias!","logout":"Cerraste sesión. ¡Hasta pronto!","to_nyang":"¡Cambiaste tu pase por monedas de juego!","to_ticket":"¡Cambiaste tus monedas por un pase!","shop_reward":"¡Felicidades! ¡Ganaste un pase de lectura gratis!","nyang":"¡Genial! ¡Recibiste monedas de juego!","ticket":"¡Felicidades! ¡Ganaste un pase de lectura!","pet_reunion":"¡Te extrañé!","pet_snack_ready":"¡Tu regalo está listo!","pet_snack_placed":"¡Gracias por el premio!","pet_snack_pending":"Estoy preparando tu regalo.","pet_play":"¡Vamos a jugar!","pet_pat":"Me diste una caricia","pet_sleep":"Que descanses"}},"intro":{"ko":{"guest":"주인님, 오셨어요? 반가워요!","owner":"주인님, 오셨어요? 반가워요!","close":"닫기"},"en":{"guest":"You're here! So glad to see you!","owner":"You're here! So glad to see you!","close":"Close"},"ja":{"guest":"おかえりなさい！会いたかったよ！","owner":"おかえりなさい！会いたかったよ！","close":"閉じる"},"zh":{"guest":"主人，你回來啦！好想你喔！","owner":"主人，你回來啦！好想你喔！","close":"關閉"},"de":{"guest":"Da bist du ja! Schön, dich zu sehen!","owner":"Da bist du ja! Schön, dich zu sehen!","close":"Schließen"},"fr":{"guest":"Te revoilà ! Tu m’as manqué !","owner":"Te revoilà ! Tu m’as manqué !","close":"Fermer"},"es":{"guest":"¡Has vuelto! ¡Te extrañé!","owner":"¡Has vuelto! ¡Te extrañé!","close":"Cerrar"}},"deterministic":true,"rules":{"game_win":{"face":"happy","mind":"+8","body":"+3","sound":true},"game_lose":{"face":"hungry","mind":"-2","body":"0","mindFloor":15,"vipProtected":true,"sound":true},"game_bigwin":{"celebration":"big_fly_to_avatar","face":"happy","mind":"+8","body":"+3"}}};

  var LANGS = ['ko', 'en', 'ja', 'zh', 'de', 'fr', 'es'];
  var EVENTS = I18N.events.slice();
  var DURATION = I18N.durationMs || {};
  var DEFAULT_DURATION = I18N.defaultDurationMs || 4200;
  function quietTime() {
    var now = new Date();
    var minutes = typeof global.__KPB_TEST_HOUR__ === 'number' ? currentHour()*60 : now.getHours()*60 + now.getMinutes();
    var period = I18N.soundWindow;
    return minutes < period.fromHour*60 + period.fromMinute || minutes >= period.toHour*60;
  }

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
    silentZero: ['game_playing', 'reading_reader', 'night_22_0730_sound_off'],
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
    try { s = JSON.parse(global.localStorage.getItem(('korenart_pet_state_v1' + ((document.documentElement.lang || 'ko').slice(0,2).toLowerCase() === 'ko' ? '' : '_' + (document.documentElement.lang || 'ko').slice(0,2).toLowerCase()))) || 'null'); } catch (e) {}
    if (s && s.kind && s.adoptedAt) {
      var kind = s.kind === 'kitten' ? 'kitten' : 'puppy';
      var img = BREED_IMG[s.breed] || kind;
      var stg = s.highestStage;
      var stage = (stg === 'kid' || stg === 'young' || stg === 'adult') ? stg : 'baby';
      return {
        adopted: true, kind: kind, stage: stage, img: img, name: String(s.name || ''),
        url: ASSETS + (stage === 'baby' ? 'pet/' : 'pet/head_') + img + '_' + stage + '_' + emo + '.webp',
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
    if (document.querySelector('#kp-irreward,#kp-irguide')) return true;
    return Array.prototype.some.call(document.querySelectorAll('#mpf-auth-ov,#km-overlay,.kphf-panel,dialog[open],#cCheckoutModal'), function (el) {
      if (el.closest('[hidden],[aria-hidden="true"]')) return false;
      var r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden';
    });
  }
  function isBlocked(eventKey) {
    if (/^to_(ticket|nyang)$/.test(eventKey)) return '';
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

  /* ---------------- 소리 (07:30~21:59 · knplay_sfx !== '0') ---------------- */
  var lastSound = null;
  function currentHour() {
    var h = global.__KPB_TEST_HOUR__;
    if (typeof h === 'number' && h >= 0 && h <= 23) return h;
    return new Date().getHours();
  }
  function playVoice(cue) {
    if(quietTime())return;
    var p = petInfo();
    var words = (I18N.soundWords && (I18N.soundWords[LANG] || I18N.soundWords.ko)) || {};
    var event = { type: 'sound', allowed: false, reason: 'pending', file: p.sound, hour: currentHour(),
      utter: p.kind === 'kitten' ? (words.meow || 'Meow!') : (words.bark || 'Woof!') };
    lastSound = event;
    if (quietTime()) {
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
    if (introEl && !introEl.classList.contains('is-celebrate')) return;
    set('--kp-greet-top', y + 12);
    set('--kp-greet-side', Math.max(12, side));
    dockFrame = global.requestAnimationFrame(positionGreetings);
  }
  var returning=null, edgeHouse=null, lastDoor=null;
  function safeFlight() {
    return !document.hidden && !isReducedMotion() &&
      (!document.body.classList.contains('playing') || hasResultScreen());
  }
  function clearEdge() {
    if (edgeHouse) edgeHouse.remove();
    edgeHouse=null;
  }
  function doorway(allowEdge) {
    var el=document.querySelector('#kphFloat .kphf-house');
    if (!el) { var other=introTarget(); el=other&&other.el; }
    if (el && el.isConnected) {
      var door=el.querySelector('.kphf-face') || el;
      var r=door.getBoundingClientRect();
      if (r.width>0 && r.height>0 && r.left>=0 && r.right<=innerWidth && r.top>=0 && r.bottom<=innerHeight &&
          getComputedStyle(el).visibility!=='hidden' && !el.closest('[hidden],[data-lf-hide],[data-life-yield]')) {
        lastDoor=r; clearEdge(); return r;
      }
    }
    if (!allowEdge) return null;
    if (!edgeHouse) {
      var small=document.createElement('span'),home=document.querySelector('#kphFloat .kphf-home');
      small.setAttribute('aria-hidden','true');small.className='kpb-home-edge';
      if (home) {var copy=home.cloneNode(true);copy.removeAttribute('class');small.appendChild(copy);}
      else small.textContent='🏠';
      document.body.appendChild(small);edgeHouse=small;
    }
    edgeHouse.style.left=Math.max(5,Math.min(innerWidth-39,lastDoor?lastDoor.left+lastDoor.width/2-17:innerWidth-40))+'px';
    edgeHouse.style.top=Math.max(8,Math.min(innerHeight-42,lastDoor?lastDoor.top+lastDoor.height/2-17:innerHeight*.18))+'px';
    return edgeHouse.getBoundingClientRect();
  }
  function stopReturn() {
    if (returning) { returning.remove(); returning=null; }
    clearEdge();
  }
  function goHome(face,target,duration,box) {
    if (!face || !safeFlight() || returning || introActive) return false;
    var a=box || face.getBoundingClientRect();
    if (!a.width || !a.height || a.bottom<=0 || a.top>=innerHeight) return false;
    var photo=face.matches('img')?face:face.querySelector('img:not([hidden])') || face;
    var clone=photo.cloneNode(true);
    clone.removeAttribute('id'); clone.removeAttribute('style');
    clone.className='kp-returning';clone.setAttribute('aria-hidden','true');
    clone.style.cssText='left:'+a.left+'px;top:'+a.top+'px;width:'+a.width+'px;height:'+a.height+'px';
    var start=performance.now();
    returning=clone;
    function end(){ if(returning===clone) {stopReturn();drain();retryVisit();} }
    function step(now){
      if (returning!==clone) return;
      if (!safeFlight() || introActive || panelOpen() || document.querySelector('.kpb-dialog-guide:not([hidden])') &&
        Array.from(document.querySelectorAll('.kpb-dialog-guide')).some(function(x){return x.offsetHeight && x!==face.closest('.kpb-dialog-guide');})) { end();return; }
      if (!clone.parentNode) document.body.appendChild(clone);
      var b=doorway(true),u=Math.max(0,Math.min(1,(now-start)/duration)),t=u*u*(3-2*u),arc=4*t*(1-t);
      var dx=b.left+b.width/2-a.left-a.width/2,dy=b.top+b.height/2-a.top-a.height/2;
      var scale=Math.min(.92,Math.min(b.width,b.height)/Math.max(a.width,a.height));
      clone.style.transform='translate3d('+(dx*t-Math.sign(dx)*Math.min(25,Math.abs(dx)*.2)*arc)+'px,'+(dy*t-Math.min(48,Math.abs(dy)*.2)*arc)+'px,0) rotate('+(-9*arc)+'deg) scale('+(1+(scale-1)*t)+')';
      if(u<1) global.requestAnimationFrame(step); else setTimeout(end,85);
    }
    global.requestAnimationFrame(step);setTimeout(end,duration+450);
    if (face.closest('.kpb-toast')) face.style.visibility='hidden';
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
    if (showing || returning || !queue.length || !document.body) return;
    if (introActive) return;   /* 첫 방문 재롱(intro)과 동시 노출 금지 — 끝나면 finishIntro 가 다시 호출 */
    if (spotInView() && /^friendly_feature_/.test(queue[0].eventKey)) { pushLog({ type: "dropped", eventKey: queue[0].eventKey, suppressed: "spot_in_view" }); queue.shift(); return drain(); }
    var item = queue.shift();
    var why = isBlocked(item.eventKey);
    if (why) {
      pushLog({ type: 'dropped', eventKey: item.eventKey, suppressed: why });
      return drain();
    }
    var central = /^(shop_reward|logout|ticket|nyang|login_done|signup_done|subscribe_done|ticket_add|ticket_spend|nyang_change|book_unlock|fortune_unlock|ai_consult_done|pet_full|friendly_ticket_gain)$/.test(item.eventKey);
    if (central && !document.body.matches('.playing,.detail-open') && playIntroFly({
      force:true, receipt:item.eventKey, eventText:item.text, flyAfterMs:item.starter ? 1250 : item.duration
    })) return;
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
    if(global.KPLife&&['sleep','yield'].includes(global.KPLife.state))return false;
    opts = opts || {};
    eventKey = String(eventKey || '');
    // The first full-size greeting already welcomes this visitor.
    if (eventKey === 'friendly_first_visit' && (introActive || introAutoScheduled)) return false;
    if (eventKey === 'shop_reward' && introEl && !introEl.dataset.petEvent) finishIntro();
    if (introActive && /^friendly_feature_/.test(eventKey)) return false;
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
        if (eventKey !== 'login_guide') playVoice(eventKey);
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
      var qItem = { starter:!!opts.starter, eventKey: eventKey, text: txt, lang: LANG, quiet: quiet, duration: Math.max(2400, Math.min(8000, Number(opts.duration) || (fixed ? base : Math.max(base,reading)))) };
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
  var introLimit = 0;
  function leaveOverlay() {
    stopReturn(); hardClear('background');
    if (introEl) finishIntro();
    document.querySelectorAll('.kp-returning,#kpb-ring').forEach(function (n) { n.remove(); });
  }
  document.addEventListener('kp:install-receipt', function () {
    leaveOverlay();
    var back = document.querySelector('#kp-irreward .kpb-inline');
    if (back) { try { playVoice('ticket_add'); } catch (_) {} }
  });
  global.addEventListener('pagehide', leaveOverlay);
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) leaveOverlay();
  });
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
  var awayFrom = null;
  function restoreHouse() {
    if (awayFrom) awayFrom.removeAttribute('data-pet-away');
    awayFrom = null;
  }
  // Both directions use the live doorway coordinates, including after a scroll.
  function travel(target, arriving, done) {
    var origin = introEl, pet = origin.querySelector('.kpb-intro__petwrap');
    var stage = origin.querySelector('.kpb-intro__stage');
    var house = target.el;
    var prev = pet.getBoundingClientRect();
    var back = !arriving && origin.classList.contains('is-entering');
    if (back) origin.classList.remove('is-entering');
    var start = performance.now(), duration = arriving ? 740 : 880;
    if (arriving) {
      origin.classList.add('is-entering');
      origin.setAttribute('data-from-house','1');
      awayFrom = house;
      house.setAttribute('data-pet-away','1');
    } else {
      origin.classList.add('is-flying');
    }
    function move(now) {
      if (origin !== introEl || (arriving && origin.classList.contains('is-flying'))) return;
      if (!safeFlight() && !arriving) { finishIntro();return; }
      var dst = doorway(!arriving), src = stage.getBoundingClientRect();
      if (!dst || !dst.height || !src.height || dst.top >= global.innerHeight || dst.bottom <= 0) {
        restoreHouse();
        if (!arriving) { finishIntro(); return; }
        origin.classList.remove('is-entering');
        pet.style.removeProperty('transform');
        done();
        return;
      }
      var u = Math.min(1, Math.max(0, (now-start)/duration));
      var t = u*u*(3-2*u);
      if (arriving) t = 1-t;
      var arc = 4*t*(1-t), w = pet.offsetWidth, h = pet.offsetHeight;
      var x = dst.left + dst.width/2 - src.left - pet.offsetLeft - w/2;
      var y = dst.top + dst.height/2 - src.top - pet.offsetTop - h/2;
      var scale = Math.min(.85, Math.min(dst.width,dst.height)/Math.max(w,h));
      var lift = Math.min(64, Math.abs(y)*.19) * (arriving ? -1 : 1);
      var ox=back?prev.left+prev.width/2-src.left-pet.offsetLeft-w/2:0;
      var oy=back?prev.top+prev.height/2-src.top-pet.offsetTop-h/2:0;
      var initial=back?Math.min(1,prev.width/w):1;
      pet.style.transform = 'translate3d(' + (ox*(1-t)+x*t - Math.sign(x-ox)*arc*30) + 'px,' + (oy*(1-t)+y*t - lift*arc) +
        'px,0) rotate(' + ((arriving ? 8 : -9)*arc) + 'deg) scale(' + (initial+(scale-initial)*t) + ')';
      if (u < 1) { global.requestAnimationFrame(move); return; }
      if (arriving) {
        pet.style.removeProperty('transform');
        origin.classList.remove('is-entering');
      }
      if (arriving) done(dst);
      else introFinishTimer=setTimeout(function(){if (origin===introEl) done(dst);},90);
    }
    move(start);
  }

  function finishIntro() {
    if (!introEl && !introActive) return;
    clearEdge();
    if (introLimit) { clearTimeout(introLimit); introLimit = 0; }
    restoreHouse();
    if (introFlyTimer) { clearTimeout(introFlyTimer); introFlyTimer = 0; }
    if (introFinishTimer) { clearTimeout(introFinishTimer); introFinishTimer = 0; }
    try { if (introEl && global.KorenPetSound && global.KorenPetSound.cancel) global.KorenPetSound.cancel(introEl); } catch (_) {}
    if (introEl && introEl.parentNode) { try { introEl.parentNode.removeChild(introEl); } catch (e) {} }
    introEl = null;
    introActive = false;
    pushLog({ type: 'intro_end' });
    retryVisit();
    try { drain(); } catch (eD) {}
  }
  function flyOutIntro() {
    if (!introEl || !introActive || introEl.matches('.is-flying,.is-fading')) return;
    if (introFlyTimer) { clearTimeout(introFlyTimer); introFlyTimer = 0; }
    if (introEl.hasAttribute('data-kpb-visit')) visitSeen();
    var rm = isReducedMotion(), target = introTarget();
    if (!target && !rm && safeFlight()) { doorway(true); target={el:edgeHouse || document.querySelector('#kphFloat .kphf-house')}; }
    if (introLimit) clearTimeout(introLimit);
    var ending=introEl;
    introLimit=setTimeout(function(){if(ending===introEl)finishIntro();},2100);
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
    var pos = target.el.getBoundingClientRect();
    pushLog({type:'intro_fly_go',tx:pos.left+pos.width/2,ty:pos.top+pos.height/2});
    travel(target,false,function (dst) {
      var ring = document.createElement('span');
      ring.className = 'kpb-ring';
      ring.id = 'kpb-ring';
      ring.setAttribute('aria-hidden', 'true');
      ring.style.left = (dst.left + dst.width / 2) + 'px';
      ring.style.top = (dst.top + dst.height / 2) + 'px';
      ring.style.width = ring.style.height = Math.max(dst.width,dst.height) + 'px';
      document.body.appendChild(ring);
      pushLog({ type: 'intro_ring' });
      setTimeout(function () { ring.remove(); }, 900);
      finishIntro();
    });
  }
  /* opts: { force, flyAfterMs } — force 는 테스트/재생용, 기본은 세션당 1회 */
  function playIntroFly(opts) {
    opts = opts || {};
    var visit = opts.visit === true && !opts.celebrate && !opts.receipt;
    var life = global.KPLife, sleeping = quietTime() || !!(life && life.state === 'sleep');
    if ((!visit && sleeping && opts.receipt !== "book_unlock") || (life && life.state === 'yield') || (visit && visitBlocked())) return null;
    try {
      var exchange = /^to_(ticket|nyang)$/.test(opts.receipt);
      if (document.hidden || document.querySelector('#kp-irreward,#kp-irguide')) return null;
      if (!exchange && panelOpen()) return null;
      if (introActive) return introEl;
      if (opts.celebrate) {
        /* Wave 12 — 큰 판/연승 승리 축하(특별한 순간 · 세션 키 소비 0) */
      } else if (!opts.force) {
        try { if (sessionStorage.getItem(INTRO_KEY) === '1') return null; } catch (e0) {}
      }
      if (isReaderPage() && opts.receipt !== 'book_unlock') return null;
      if (!exchange && document.body && document.body.classList.contains('playing')) return null;
      if (!document.body) return null;
      if (!visit && !opts.receipt) try { sessionStorage.setItem(INTRO_KEY, '1'); } catch (e1) {}
      var p = petInfo(opts.celebrate ? 'happy' : 'happy');
      var owner = !!(p.adopted || isLoggedIn());
      var T = introTexts();
      var msgText = opts.eventText || (opts.celebrate ? String(opts.celebrateText || T.owner || '') : (owner ? T.owner : T.guest));
      var modeTxt = opts.receipt ? 'event' : opts.celebrate ? 'celebrate' : (owner ? 'owner' : 'guest');
      var night = sleeping;
      introEl = document.createElement('div');
      introEl.className = opts.celebrate ? 'kpb-intro is-celebrate' : 'kpb-intro';
      introEl.id = 'kpb-intro';
      if (visit) introEl.setAttribute('data-kpb-visit', night ? 'quiet' : 'day');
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
            '<img class="kpb-intro__pet' + (animSrc ? ' kpb-intro__pet--anim' : '') + '" src="' + (animSrc || p.url) + '" alt="' + String(p.name || 'Pet').replace(/"/g, '') + '" decoding="async"' + (animSrc ? ' fetchpriority="high" data-kpb-anim="1"' : '') + '>' +
            (night && owner ? '<span class="kpb-intro__zzz" aria-hidden="true">Zzz</span>' : '') +
            '<span class="kpb-intro__hearts" aria-hidden="true"><i>♥</i><i>♥</i><i>♥</i><i>♥</i></span>' +
          '</div>' +
          '<div class="kpb-intro__bubble"><span class="kpb-intro__text"></span></div>' +
        '</div>';
      if (opts.receipt) {
        introEl.dataset.petEvent = opts.receipt;
        var badge = document.createElement('span');
        badge.className = 'kpb-intro__badge';
        badge.setAttribute('aria-hidden', 'true');
        badge.textContent = opts.receipt === 'shop_reward' ? '+1' : exchange ? '⇄' : '✓';
        introEl.querySelector('.kpb-intro__bubble').prepend(badge);
      }
      introEl.querySelector('.kpb-intro__text').textContent = msgText;
      introEl.querySelector('.kpb-intro__stage').addEventListener('click', function (ev) {
        if (!ev.target.closest('.kpb-intro__x,.kpb-intro__petwrap,.kpb-intro__bubble')) return;
        ev.stopPropagation();
        try { ev.preventDefault(); } catch (e) {}
        flyOutIntro();
      });
      if (showing) hideShowingQuiet('intro_start');   /* 동시 2개 금지 */
      stopReturn(); document.body.appendChild(introEl);
      introActive = true;
      // Claim the visit on first paint, before an overlay can interrupt the flight.
      if (visit || opts.receipt && visitPending) visitSeen();
      var activeNode = introEl;
      function endStalled() { if (activeNode === introEl) finishIntro(); }
      endStalled.__kpKeepAlive = true;
      introLimit = setTimeout(endStalled, visit ? 12000 : Math.min(10500, 2650 + (Number(opts.flyAfterMs) || 3900)));
      positionGreetings();
      pushLog({ type: 'intro_show', mode: modeTxt, celebrate: !!opts.celebrate, night: night, text: msgText, lang: LANG, avatar: p.url, anim: animSrc || '', stage: p.stage || 'baby', breed: p.img || '' });
      /* 가벼운 인사 소리 1회 (소리 ON & 07:30~21:59 · 밤 자동 무음) */
      var current = introEl;
      function greet() {
        if (introEl !== current) return;
        if (visit && visitBlocked()) { finishIntro(); return; }
        pushLog({ type:'intro_centre', mode:modeTxt });
        try { if (!night && !quietTime() && (exchange || !panelOpen())) playVoice(opts.receipt || (opts.celebrate ? 'game_win' : 'welcome')); } catch (_) {}
        function leaveAfterGreeting() {
          if (!current.isConnected || current !== introEl || current.matches('.is-flying,.is-fading')) return;
          if (visit && current.hasAttribute('data-welcome-playing')) {
            current.addEventListener('kp-welcome-ended', leaveAfterGreeting, {once:true});
            return;
          }
          flyOutIntro();
        }
        introFlyTimer = setTimeout(leaveAfterGreeting, Number(opts.flyAfterMs) > 0 ? Number(opts.flyAfterMs) : (opts.celebrate ? 3400 : (visit ? 1250 : 3900)));
      }
      var home = !opts.celebrate && !isReducedMotion() && introTarget();
      if (!night && home && home.rect.top < global.innerHeight && home.rect.bottom > 0) {
        travel(home,true,greet);
      } else {
        greet();
      }
      return introEl;
    } catch (e) { if (introEl) finishIntro(); pushLog({ type: 'intro_show', error: true }); return null; }
  }
  global.addEventListener('kplife:rest',function(){if(introEl)finishIntro();if(showing)hideShowingQuiet('rest');});
  var visitPending = false, visitTimer = 0, awayAt = 0, visitWatch;
  function visitBlocked() {
    if (returning || document.hidden || !document.body || panelOpen() || isReaderPage()) return true;
    if (document.body.matches('.playing,.detail-open,.reading,.reader-open,.kp-modal-open')) return true;
    var life = global.KPLife;
    return !!(life && life.yielding && life.yielding());
  }
  function visitSeen() {
    visitPending = false;
    clearTimeout(visitTimer);
    visitTimer = 0;
    if (visitWatch) visitWatch.disconnect();
    try { sessionStorage.setItem(INTRO_KEY,'1'); sessionStorage.setItem(INTRO_KEY + '_at', String(Date.now())); } catch (_) {}
  }

  // A welcome should never compete with a task already in progress.
  var startedTask = false;
  function yieldWelcome(ev) {
    if (location.pathname.split('/')[1]==='play' && /^(ko|en|ja|zh|de|fr|es)$/.test(location.pathname.split('/')[2])) return;
    var el = ev.target;
    if (!el || !el.closest || startedTask && !visitPending && !introEl) return;
    if (el.closest && el.closest('#kpb-intro,#kphFloat,.kpb-intro__stage')) return;
    if (ev.type === 'focusin' && !el.matches('input,textarea,select,[contenteditable=true]')) return;
    if (ev.type === 'pointerdown' && !el.closest('a,button,input,textarea,select,summary,label,audio,[role=button],[role=tab]')) return;
    startedTask = true;
    if (visitPending) visitSeen();
    if (introEl && introEl.hasAttribute('data-kpb-visit')) flyOutIntro();
  }
  ['focusin','pointerdown','wheel','touchmove'].forEach(function(type){
    document.addEventListener(type,yieldWelcome,{capture:true,passive:true});
  });
  function retryVisit() {
    if (!visitPending || visitTimer || introActive || document.hidden) return;
    visitTimer = setTimeout(autoIntro, 240);
  }
  function autoIntro() {
    visitTimer = 0;
    if (global.kpStarterNotice) { global.kpStarterNotice=false; visitSeen(); return; }
    if (!visitPending || introActive || showing || queue.length || visitBlocked()) return;
    var life = global.KPLife;
    if (life && ['react','drag','snack'].includes(life.state)) return;
    playIntroFly({visit:true,force:true,eventText:life && life.greeting ? life.greeting() : ''});
  }
  function requestVisit() {
    if (isReaderPage() || visitPending || introActive) return;
    visitPending = true;
    if (global.MutationObserver) {
      if (!visitWatch) visitWatch = new MutationObserver(retryVisit);
      visitWatch.observe(document.body, {childList:true,subtree:true,attributes:true,attributeFilter:['hidden','aria-hidden','open','aria-modal']});
    }
    retryVisit();
  }
  var visitLinkKey = 'kp_pet_internal_v1';
  document.addEventListener('click', function (ev) {
    if (ev.button || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
    var link = ev.target.closest && ev.target.closest('a[href]');
    if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
    try {
      var target = new URL(link.href);
      if (target.origin === location.origin && target.pathname !== location.pathname)
        sessionStorage.setItem(visitLinkKey, JSON.stringify([target.pathname, Date.now()]));
    } catch (_) {}
  }, true);
  function scheduleAutoIntro() {
    if (introAutoScheduled) return;
    introAutoScheduled = true;
    if (isReaderPage()) return;
    var done = false, internal = false;
    try {
      done = sessionStorage.getItem(INTRO_KEY) === '1';
      // A redirect through the site root can lose the original referrer.
      var elapsed = Date.now() - Number(sessionStorage.getItem(INTRO_KEY + '_at'));
      if (done && elapsed >= 0 && elapsed < 12000) return;
      var link = JSON.parse(sessionStorage.getItem(visitLinkKey) || 'null');
      sessionStorage.removeItem(visitLinkKey);
      var nav = performance.getEntriesByType('navigation')[0];
      internal = !!((link && link[0] === location.pathname && Math.abs(Date.now() - link[1]) < 15000) ||
        (nav && (nav.type === 'back_forward' || nav.type === 'reload')));
      var ref = document.referrer && new URL(document.referrer);
      if (ref && ref.origin === location.origin && ref.pathname !== '/' && ref.pathname !== '/index.html') internal = true;
    } catch (_) {}
    if (startedTask || (done && internal) || visitPending || introActive) return;
    requestVisit();
  }
  global.addEventListener('kplife:tick', retryVisit);
  global.addEventListener('pageshow', retryVisit);
  document.addEventListener('focusout', retryVisit);
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { awayAt = Date.now(); return; }
    if (awayAt && Date.now() - awayAt >= 30 * 60 * 1000) requestVisit();
    else retryVisit();
    awayAt = 0;
  });

  /* ══════════ Wave 12 — 게임 결과 훅 (승리 +8/+3 · 패배 -2% 최저 15% 하한 · 구독자 VIP 0%) ══════════ */
  var lastGameResult = { ts: 0, win: null };
  function loadPetState() {
    try {
      var raw = global.localStorage.getItem(('korenart_pet_state_v1' + ((document.documentElement.lang || 'ko').slice(0,2).toLowerCase() === 'ko' ? '' : '_' + (document.documentElement.lang || 'ko').slice(0,2).toLowerCase())));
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
  /* 2026-12-30 PR #103AB — 결과 화면 안 반려친구 밴드(KP.resultPetBand)가 뜬 결과면 일반 게임 토스트는 띄우지 않는다 */
  function petBandActive() { try { return !!(global.__kpPetBandAt && Date.now() - global.__kpPetBandAt < 4000); } catch (e) { return false; } }
  function sayGameResultDeferred(ev) {
    if (deferredGameIv) { clearInterval(deferredGameIv); deferredGameIv = 0; }
    if (petBandActive()) { pushLog({ type: 'game_bubble_band', event: ev }); return false; }
    if (say(ev)) return true;
    try {
      if (document.body && document.body.classList.contains('playing') && !hasResultScreen()) {
        var tries = 0;
        deferredGameIv = setInterval(function () {
          tries++;
          if (petBandActive()) {
            clearInterval(deferredGameIv); deferredGameIv = 0;
            pushLog({ type: 'game_bubble_band', event: ev });
          } else if (hasResultScreen() || !document.body.classList.contains('playing')) {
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
      try { global.localStorage.setItem(('korenart_pet_state_v1' + ((document.documentElement.lang || 'ko').slice(0,2).toLowerCase() === 'ko' ? '' : '_' + (document.documentElement.lang || 'ko').slice(0,2).toLowerCase())), JSON.stringify(s)); } catch (e1) {}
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
        if (document.querySelector('#kp-irreward,#kp-irguide') && (introActive || showing || queue.length)) {
          leaveOverlay();
          return;
        }
        if (showing) {
          var why = isBlocked(showing.eventKey);
          if (why) hardClear('class:' + why);
        }
        if (introActive && isBlocked(introEl.dataset.petEvent || 'ticket_add')) finishIntro();
        if (returning && !safeFlight()) stopReturn();
      });
      mo.observe(document.body, { childList: true, attributes: true, attributeFilter: ['class'] });
    }
  } catch (eMo) {}

  /* 등록 완료 직후 새로고침되면 signup_done 을 한 번 보여 준다 */
  function initPending() {
    try {
      var k = sessionStorage.getItem(('korenart_pet_bubble_pending_v1' + '_' + LANG));
      if (!k) return;
      if (k === 'logout') sessionStorage.setItem(INTRO_KEY,'1');
      sessionStorage.removeItem(('korenart_pet_bubble_pending_v1' + '_' + LANG));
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
    clear: function () { hardClear('manual'); if (introEl && introEl.dataset.petEvent) finishIntro(); },
    receipt: function (key, amount) {
      if (key === 'book_unlock' && document.body) {
        hardClear('book');
        if (introActive) finishIntro();
        return !!playIntroFly({force:true,receipt:key,eventText:amount,flyAfterMs:2550});
      }
      if (!/^to_(ticket|nyang)$/.test(key) || !document.body) return false;
      hardClear('exchange');
      if (introActive) finishIntro();
      return !!playIntroFly({force:true,receipt:key,eventText:text(key)+'\n'+amount,flyAfterMs:4400});
    },
    returnHome: function(face){try{return goHome(face,null,760);}catch(e){return false;}},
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
  /* Welcome visitors after the page is ready. */
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scheduleAutoIntro, { once:true });
  else scheduleAutoIntro();
  (function () {
    if (!global.MutationObserver) return;
    var selector='#mpf-auth-ov,#km-view,.ksm-dialog,#kp-allin-modal .roommodal,#ktl-modal .ktl-box,.roommodal--exchange';
    var lines={
      ko:['가입한 이메일을 입력해 주세요.','이메일을 입력하고 동의 항목을 확인해 주세요.','구독 혜택과 이용 조건을 살펴보세요.','교환 전에 잔액과 필요한 열람권을 확인해요.','아쉬워요! 게임머니를 다 썼어요. 잠깐 쉬어 갈까요?'],
      en:['Enter the email you signed up with.','Enter your email and review the consent options.','Check the subscription benefits and terms.','Check your balance and the passes needed before exchanging.','Oh no, you’re out of game coins. Time for a break?'],
      ja:['登録したメールアドレスを入力してください。','メールアドレスを入力し、同意事項を確認してください。','定期購読の特典と利用条件をご確認ください。','交換前に残高と必要な閲覧券の枚数を確認しましょう。','残念！ゲームマネーがなくなりました。ひと休みしませんか？'],
      zh:['請輸入註冊時使用的電子郵件地址。','請輸入電子郵件地址，並確認同意事項。','先看看訂閱權益與使用條款吧。','兌換前請確認餘額與所需的閱讀券張數。','好可惜！遊戲幣用完了，要不要休息一下？'],
      de:['Gib deine E-Mail-Adresse für dieses Konto ein.','Gib deine E-Mail-Adresse ein und prüfe die Einwilligung.','Sieh dir die Vorteile und Bedingungen des Abos an.','Prüfe vor dem Tausch dein Guthaben und die benötigten Lesepässe.','Schade, deine Spielmünzen sind aufgebraucht. Lust auf eine Pause?'],
      fr:['Saisissez l’adresse e-mail de votre compte.','Saisissez votre e-mail et vérifiez les options de consentement.','Consultez les avantages et les conditions de l’abonnement.','Vérifiez votre solde et les pass requis avant l’échange.','Dommage, vous avez épuisé vos pièces de jeu. On fait une pause ?'],
      es:['Introduce el correo con el que te registraste.','Introduce tu correo y revisa las opciones de consentimiento.','Consulta las ventajas y condiciones de la suscripción.','Comprueba el saldo y los pases necesarios antes del canje.','¡Qué pena! Te quedaste sin monedas de juego. ¿Hacemos una pausa?']
    };
    var cues=['guide_login','guide_signup','guide_subscribe','guide_ticket','allin'];
    var shown=new WeakMap(), lastCue='', lastAt=0;
    var currentGuide=null;
    function rememberGuide(){
      if(!currentGuide)return;
      var img=currentGuide.root.querySelector('.kpb-dialog-guide .kpb-avatar__img');
      if(img)currentGuide.face=img;
      var r=currentGuide.face.getBoundingClientRect();
      if(r.width && r.height)currentGuide.rect=r;
    }
    function leaveGuide(){
      if(!currentGuide)return;
      var g=currentGuide; currentGuide=null;
      if(g.rect && !introActive && !returning && !document.querySelector('#kp-ticket-pet')) goHome(g.face,null,760,g.rect);
    }
    document.addEventListener('pointerdown',rememberGuide,true);
    document.addEventListener('focusin',rememberGuide,true);
    function inspect(root) {
      if (!root.isConnected || root.closest('[hidden],[aria-hidden="true"]')) { shown.delete(root); return; }
      var mode,host,anchor,box,auth=root.id==='mpf-auth-ov'||root.id==='km-view';
      if (auth) {
        if (!root.querySelector('#mpf-auth-email,#km-find-email,#km-su-email')) { shown.delete(root); return; }
        mode=root.querySelector('#mpf-consent,#km-su-priv') ? 1 : 0;
        host=root.querySelector('[data-kpb-host]');
        anchor=root.querySelector('#mpf-auth-title,.km-title,h2');
      } else if (root.classList.contains('ksm-dialog')) {
        if (!/^(unsub|buy|manage)$/.test(root.getAttribute('data-view')||'')) {
          var prev=root.querySelector('[data-kpb-dialog]');
          if (prev) { if(currentGuide && prev.contains(currentGuide.face))leaveGuide(); prev.remove(); }
          shown.delete(root); return;
        }
        mode=2; anchor=root.querySelector('.ksm-dialog__head');
      } else {
        if (root.hasAttribute('data-allin-modal')) {
          if (root.getAttribute('data-allin-kind')!=='allin') return;
          mode=4;
        } else mode=3;
        anchor=root.querySelector('.roommodal__h,.ktl-h');
      }
      box=root.querySelector('.kpb-inline');
      if (box && (!auth || !/^login_guide$|^guide_/.test(box.getAttribute('data-kpb-event')||''))) return;
      if (box && box.classList.contains('kpb-dialog-guide') && shown.get(root)===mode) return;
      if (!host && !box) {
        if (!anchor) return;
        host=document.createElement('div');
        host.setAttribute('data-kpb-dialog',cues[mode]);
        anchor.parentNode.insertBefore(host,anchor.nextSibling);
      }
      var line=auth && root.dataset.snackGuide || (lines[LANG]||lines.en)[mode];
      if (box) box.querySelector('.kpb-text').textContent=line;
      else box=buildInline(host,auth?'login_guide':cues[mode],line);
      if (!box) return;
      box.classList.add('kpb-dialog-guide');
      if (mode===4) box.classList.add('kpb-dialog-guide--allin');
      var av=box.querySelector('.kpb-avatar'),img=box.querySelector('.kpb-avatar__img');
      if (img) {
        img.alt='';
        if (mode===4) img.src=petInfo('hungry').url;
      }
      if (av && !av.querySelector('.kpb-guide-house')) {
        var home=document.querySelector('#kphFloat .kphf-home');
        if (home) {
          var icon=home.cloneNode(true);
          icon.setAttribute('class','kpb-guide-house');
          av.insertBefore(icon,av.firstChild);
        }
      }
      if (img) {
        currentGuide={face:img,root:root};
        rememberGuide(); global.requestAnimationFrame(rememberGuide);
      }
      if (shown.get(root)===mode) return;
      shown.set(root,mode);
      var cue=cues[mode],now=Date.now();
      if (cue===lastCue && now-lastAt<900) return;
      lastAt=now;lastCue=cue;
      playVoice(cue);
    }
    function scan(el) {
      if (el.matches(selector)) inspect(el);
      else el.querySelectorAll(selector).forEach(inspect);
    }
    function watch() {
      new MutationObserver(function (records) {
        if(currentGuide && (!currentGuide.root.isConnected || currentGuide.root.closest('[hidden],[aria-hidden="true"]'))) leaveGuide();
        else if(currentGuide && !currentGuide.face.isConnected) rememberGuide();
        records.forEach(function (r) {
          if (r.type==='attributes') {
            if (r.target.matches('#km-overlay,.ksm-overlay,.ksm-dialog')) scan(r.target);
          } else if (r.target.id==='km-view') inspect(r.target);
          else r.addedNodes.forEach(function (n) {
            if (n.nodeType!==1 || !n.isConnected || n.matches('[data-kpb-dialog],.kpb-inline,.kpb-guide-house')) return;
            if (r.target===document.body || n.id==='km-overlay' || n.id==='mpf-auth-ov' || n.matches(selector)) scan(n);
          });
        });
      }).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','data-view']});
      scan(document.body);
    }
    if (document.body) watch();
    else document.addEventListener('DOMContentLoaded',watch,{once:true});
  })();

})(window);

;(function () {
  'use strict';
  if (!window.requestAnimationFrame || !window.matchMedia) return;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  var frame, timer, active, played = false;
  // Left eye, right eye, lip centre and eyelid radius in the cropped house portrait.
  // Each age has separate relaxed and hungry expressions.
  var points = {
    puppy:[
      [54,79,92,86,68,110,6],[54,78,92,85,68,109,6],
      [48,86,97,97,65,130,8.7],[48,86,97,97,65,130,8.7],
      [50,72,89,79,65,113,6.6],[50,81,89,87,65,122,6.6],
      [49,60,86,65,62,100,6],[49,64,85,69,62,104,6]],
    shiba:[
      [58,53,95,58,72,86,6],[58,53,95,59,72,87,6],
      [54,95,94,100,68,133,6.4],[54,96,94,101,68,134,6.4],
      [54,80,85,84,66,112,5.2],[54,81,85,85,66,114,5.2],
      [54,75,85,79,66,108,5.2],[54,76,85,80,66,109,5.2]],
    retriever:[
      [55,47,96,51,73,83,5.7],[55,52,95,56,72,89,5.7],
      [55,81,90,85,69,119,5.1],[54,86,89,90,68,124,5.1],
      [52,38,87,43,65,75,5.2],[52,42,86,47,64,82,5.2],
      [51,65,83,68,64,105,4.8],[51,68,83,71,64,109,4.8]],
    frenchie:[
      [49,62,108,70,75,96,8],[47,62,105,70,73,96,8],
      [45,105,106,113,70,143,8],[45,106,106,114,70,144,8],
      [46,90,98,97,68,124,7],[46,91,98,98,68,126,7],
      [46,97,105,105,72,135,8],[44,98,102,106,68,136,8]],
    kitten:[
      [59,54,98,63,74,82,9],[59,55,98,63,74,82,9],
      [53,95,100,104,71,132,10.7],[53,95,100,104,71,132,10.7],
      [47,79,88,86,64,109,9.4],[47,86,88,94,64,118,9.4],
      [53,79,96,87,70,109,9.4],[53,80,96,88,70,110,9.4]],
    russianblue:[
      [55,49,93,54,71,77,8],[55,58,93,64,71,87,8],
      [52,102,91,108,68,132,8.3],[52,106,91,112,68,136,8.3],
      [44,92,79,97,59,119,7.2],[44,94,79,99,59,121,7.2],
      [49,90,83,94,63,115,7.1],[49,89,83,93,63,114,7.1]],
    calico:[
      [60,59,103,63,80,85,9.2],[60,64,103,68,80,91,9.2],
      [58,112,100,116,77,142,9],[58,116,100,121,77,146,9],
      [61,94,96,97,77,118,7.7],[61,94,96,97,77,118,7.7],
      [57,100,92,103,72,124,7.4],[57,107,92,110,72,131,7.4]],
    ragdoll:[
      [60,56,102,57,82,83,9.6],[60,56,102,57,82,83,9.6],
      [57,111,101,111,79,142,9.5],[57,114,101,114,79,144,9.5],
      [60,97,99,98,79,125,8.3],[60,97,99,98,79,125,8.3],
      [61,99,97,99,79,127,7.5],[61,100,97,100,79,128,7.5]]
  };
  function canvas(n) {
    var el = document.createElement('canvas');
    el.width = el.height = n;
    return el;
  }
  function lidTexture(base,x,y,r) {
    var el = canvas(64), c = el.getContext('2d');
    // Keep the coat and any dark facial markings continuous across the eyelids.
    c.drawImage(base,x-r*1.8,y-r*2.8,r*3.6,r*1.6,0,0,64,34);
    c.drawImage(base,x-r*1.8,y+r*1.2,r*3.6,r*1.6,0,34,64,30);
    var mask = c.createRadialGradient(32,32,20,32,32,32);
    mask.addColorStop(0,'black'); mask.addColorStop(1,'transparent');
    c.globalCompositeOperation = 'destination-in'; c.fillStyle = mask; c.fillRect(0,0,64,64);
    return el;
  }
  function portrait(img) {
    var match = /\/(head_)?([a-z]+)_(baby|kid|young|adult)_(happy|hungry)\.webp$/.exec(img.src.split('?')[0]);
    if (!match || !points[match[2]] || (!!match[1] === (match[3] === 'baby'))) return null;
    var age = ['baby','kid','young','adult'].indexOf(match[3]);
    var p = points[match[2]][2*age + (match[4] === 'hungry' ? 1 : 0)];
    var base = canvas(162), ctx = base.getContext('2d');
    var zoom = age ? 1 : 1.42, h = 162*img.naturalHeight/img.naturalWidth;
    ctx.drawImage(img,81*(1-zoom),81*(1-zoom)+(162-h)*.38*zoom,162*zoom,h*zoom);
    var layer = canvas(162);
    layer.className = 'kp-yawn'; layer.setAttribute('aria-hidden','true');
    var data = {img:img,src:img.src,base:base,layer:layer,p:p,
      left:lidTexture(base,p[0],p[1],p[6]),right:lidTexture(base,p[2],p[3],p[6]),
      angle:Math.atan2(p[3]-p[1],p[2]-p[0]),
      cat:/^(kitten|calico|ragdoll|russianblue)$/.test(match[2])};
    return data;
  }
  function eyelid(c,coat,x,y,r,angle,t) {
    if (t<=0) return;
    c.save(); c.translate(x,y); c.rotate(angle);
    var gap = (1-t)*r*1.25, y0 = -.22*r;
    c.save(); c.beginPath(); c.rect(-2*r,-2*r,4*r,4*r);
    c.moveTo(-1.25*r,y0);
    c.bezierCurveTo(-r,y0+r*.57-gap*1.5,r,y0+r*.57-gap*1.5,1.25*r,y0);
    c.bezierCurveTo(r,y0+r*.57+gap*1.5,-r,y0+r*.57+gap*1.5,-1.25*r,y0);
    c.clip('evenodd'); c.drawImage(coat,-r*1.82,-r*1.82,r*3.64,r*3.64); c.restore();
    c.globalAlpha=t; c.beginPath(); c.moveTo(-r*1.13,y0);
    c.quadraticCurveTo(0,y0+r*.84-gap*2.2,r*1.13,y0);
    c.strokeStyle='rgba(55,30,18,.25)'; c.lineWidth=r*.56; c.stroke();
    c.strokeStyle='#332019'; c.lineWidth=r*.21; c.stroke(); c.restore();
  }
  function mouth(c,w,h,t) {
    c.save();
    c.beginPath(); c.moveTo(-w,.21*h);
    c.bezierCurveTo(-w*.98,-h*.03,-w*.37,h*.04,0,-h*.105);
    c.bezierCurveTo(w*.37,h*.04,w*.98,-h*.03,w,.21*h);
    c.bezierCurveTo(w,h*.56,w*.61,h,0,h);
    c.bezierCurveTo(-w*.61,h,-w,h*.56,-w,.21*h);
    c.closePath();
    c.shadowColor='rgba(78,38,26,.58)';c.shadowBlur=2.5;c.shadowOffsetY=1;
    c.strokeStyle='#583830'; c.lineWidth=w*.31; c.stroke();
    c.shadowColor='transparent';c.strokeStyle='#201619'; c.lineWidth=w*.16; c.stroke(); c.clip();
    var depth=c.createRadialGradient(0,h*.31,0,0,h*.35,h*.65);
    depth.addColorStop(0,'#0c080b'); depth.addColorStop(.47,'#2b141b'); depth.addColorStop(1,'#8b4847');
    c.fillStyle=depth; c.fillRect(-w,-h,w*2,h*2.2);
    c.globalAlpha=t*t;
    var pink=c.createLinearGradient(0,h*.49,0,h);
    pink.addColorStop(0,'#6c303e');pink.addColorStop(.64,'#c87378');pink.addColorStop(1,'#995355');
    c.fillStyle=pink; c.beginPath(); c.moveTo(-.82*w,h);
    c.bezierCurveTo(-.83*w,h*.73,-.48*w,h*.49,0,h*.64);
    c.bezierCurveTo(.46*w,h*.5,.83*w,h*.73,.82*w,h); c.fill();
    c.fillStyle='#8e454a'; c.beginPath(); c.moveTo(-.09*w,h*.62);
    c.quadraticCurveTo(0,h*.56,.08*w,h*.62);c.lineTo(0,h*.84);c.fill();
    c.fillStyle='rgba(247,221,191,.83)';
    for(var side=-1;side<=1;side+=2){
      c.save();c.scale(side,1);c.beginPath();c.moveTo(w*.66,h*.045);
      c.quadraticCurveTo(w*.66,h*.19,w*.79,h*.26);
      c.lineTo(w*.88,h*.06);c.closePath();c.fill();c.restore();
    }
    c.restore();
  }
  // Keep the enlarged portrait away from the ticket, links and interactive areas.
  function placeYawn(a) {
    var face=a.img.parentElement,house=face.closest('.kphf-house');
    var r=face.getBoundingClientRect(),b=house.getBoundingClientRect();
    var items=Array.from(document.querySelectorAll('button,a[href],input,select,textarea,iframe,[role="button"],[contenteditable="true"],ins.adsbygoogle,[data-ad-slot],.ad-slot,canvas,video'))
      .filter(function(el){return !house.contains(el)&&!el.contains(house)&&el.getClientRects().length;})
      .map(function(el){return el.getBoundingClientRect();});
    var right=Math.min(innerWidth-6,b.right+3),bottom=b.bottom+1;
    var sizes=[100,90,80,70,60];
    for (var i=0;i<sizes.length;i++) {
      var size=sizes[i],left=right-size,top=bottom-size;
      var options=[[left,Math.max(6,top)],[left,b.top],[b.left-size-4,Math.max(6,b.top-6)],[left,b.bottom+5]];
      for (var k=0;k<options.length;k++) {
        var x=options[k][0],y=options[k][1];
        if (x<5||y<5||x+size>innerWidth-4||y+size>innerHeight-5) continue;
        if (items.some(function(t){return t.width&&t.height&&x<t.right+2&&x+size>t.left-2&&y<t.bottom+2&&y+size>t.top-2;})) continue;
        var style=a.layer.style;
        style.width=style.height=size+'px';
        style.left=(x-b.left)+'px';style.top=(y-b.top)+'px';
        style.setProperty('--kp-start','translate('+(r.left+r.width/2-x-size/2)+'px,'+(r.top+r.height/2-y-size/2)+'px) scale('+(r.width/size)+')');
        a.house=house;
        return true;
      }
    }
    return false;
  }
  function drawFrame(img,closed,open,nod) {
    var a=active||portrait(img);
    if (!a) return;
    var c=a.layer.getContext('2d'),p=a.p,dist=p[2]-p[0],w=dist*(a.cat ? .253 : .318);
    var reach=Math.min(dist*(a.cat ? .67 : .59),170-p[5]);
    var h=reach*open;
    var lift=Math.max(5,p[5]+reach-150)*open-(nod||0)*3;
    c.clearRect(0,0,162,162);
    c.save();
    if(a.house){
      var focus=Math.min(1.36,Math.max(1,52/dist));
      var x=Math.max(0,Math.min(162*(focus-1),focus*(p[0]+p[2])/2-81));
      var y=Math.max(0,Math.min(162*(focus-1),Math.max(focus*((p[1]+p[3])/2)-66,focus*(p[5]+reach-lift)-152)));
      c.translate(-x,-y);c.scale(focus,focus);
    }
    c.translate(0,-lift);
    if(lift>0){
      c.save(); c.translate(0,322); c.scale(1,-1);
      c.drawImage(a.base,0,155,162,7,0,161-lift,162,lift+1); c.restore();
    }
    c.drawImage(a.base,0,0);
    eyelid(c,a.left,p[0],p[1],p[6],a.angle,closed);
    eyelid(c,a.right,p[2],p[3],p[6],a.angle,closed);
    if (open>.01) {
      c.save(); c.translate(p[4],p[5]); c.rotate(a.angle);
      mouth(c,w*(1.14-.14*open),h,Math.min(1,open*1.9));
      c.restore();
    }
    c.restore();
    if (!a.layer.isConnected) (a.house||img.parentNode).appendChild(a.layer);
  }
  function blocked(img) {
    if ((window.KPLife&&window.KPLife.state!=='resident') || document.hidden || reduced.matches || !img || !img.isConnected || !img.naturalWidth ||
        !document.body || document.body.matches('.playing,.detail-open,.kp-modal-open') ||
        img.closest('[hidden],[aria-hidden="true"],[data-pet-away],[data-greet],[aria-expanded="true"]')) return true;
    var box = img.parentElement.getBoundingClientRect();
    if (box.width<12 || box.bottom<0 || box.right<0 || box.top>innerHeight || box.left>innerWidth) return true;
    var house=img.closest('.kphf-house');
    if (!house || !house.contains(document.elementFromPoint(box.left+box.width/2,box.top+box.height/2))) return true;
    return Array.prototype.some.call(document.querySelectorAll(
      '#kpb-intro,.kp-returning,.kpb-toast,.kphf-panel,dialog[open],[role="dialog"],[aria-modal="true"],.ktl-modal,.pmodal,.roommodal-back,.ksm-overlay,.result--modal,.mpf-auth-ov,#km-overlay'
    ),function(el){return !el.closest('[hidden],[aria-hidden="true"]') && el.getClientRects().length && getComputedStyle(el).visibility!=='hidden';});
  }
  function stop() {
    cancelAnimationFrame(frame);
    if (active) { clearTimeout(active.cleanup); active.layer.remove(); active=null; }
  }
  function curve(t,lo,hi) {
    var u=Math.max(0,Math.min(1,(t-lo)/(hi-lo)));
    return u*u*(3-2*u);
  }
  function tick(time) {
    var a=active;
    if (!a) return;
    var t=time-a.start;
    if (t>2940 || a.src!==a.img.src || document.hidden || reduced.matches) {stop();return;}
    if (time-a.last>=32) {
      if (blocked(a.img)) {stop();return;}
      a.last=time;
      var shut=curve(t,110,610)-curve(t,2220,2760);
      var open=curve(t,410,1360)-curve(t,1550,2170);
      var nod=curve(t,1800,2260)-curve(t,2260,2920);
      drawFrame(a.img,shut,open,nod);
    }
    frame=requestAnimationFrame(tick);
  }
  function schedule() {
    clearTimeout(timer);
    if (document.hidden || reduced.matches) return;
    timer=setTimeout(run,(played?100+134*Math.random():40+39*Math.random())*1000);
  }
  function run(tries) {
    var img=document.querySelector('#kphFloat .kphf-house .kphf-face img.kphf-img');
    if (blocked(img)) {schedule();return;}
    var wag=img.parentNode.querySelector('.kp-wag.is-ready');
    if (wag && Number(getComputedStyle(wag).opacity)>.05) {
      if ((tries||0)<6) timer=setTimeout(function(){run((tries||0)+1);},950);
      else schedule();
      return;
    }
    active=portrait(img);
    if (active && !placeYawn(active)) active=null;
    if (active) {
      played=true;active.cleanup=setTimeout(stop,3200);active.start=performance.now();active.last=0;
      frame=requestAnimationFrame(tick);
    }
    schedule();
  }
  function reset() {stop();schedule();}
  document.addEventListener('visibilitychange',reset);
  window.addEventListener('pagehide',function(){clearTimeout(timer);stop();});
  window.addEventListener('pageshow',function(e){if(e.persisted)reset();});
  window.addEventListener('resize',stop,{passive:true});
  document.addEventListener('scroll',stop,{capture:true,passive:true});
  document.addEventListener('pointerdown',stop,{capture:true,passive:true});
  if (reduced.addEventListener) reduced.addEventListener('change',reset);
  else if (reduced.addListener) reduced.addListener(reset);
  schedule();
})();
