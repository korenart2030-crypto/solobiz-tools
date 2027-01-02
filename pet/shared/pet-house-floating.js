;(function(w,d){
  'use strict';
  if(w.KPSnackCard)return;
  const copy={
    ko:['간식팩','간식 안내','일반 회원','구독 회원','2배!','같은 ₩2,900','간식 {n}개','','','','구독하고 2배 받기','구독 혜택 적용 중(20개)','월 구독과 별도인 1회 구매예요.','결제할 때 구독 중이면 간식이 2배예요.','반려친구 방에서 이메일 로그인 후 구매할 수 있어요.','자세히 보기'],
    en:['Treat pack','Pack details','Standard','Subscriber','2×','$2.20','{n} treats','','','','Subscribe for twice the treats','Subscriber rate · 20 treats','One-time purchase, separate from your subscription.','Double the treats with an active subscription at checkout.','Sign in to purchase.','Details'],
    ja:['おやつパック','おやつパックの詳細','一般会員','定期会員','2倍！','¥360','おやつ{n}個','','','','定期購読でおやつを2倍に','定期会員特典適用中（20個）','月額料金とは別の買い切り商品です。','購入時に定期購読中ならおやつが2倍です。','ログインして購入できます。','詳細を見る'],
    zh:['點心包','點心包詳情','一般會員','訂閱會員','雙倍！','NT$80','{n} 份點心','','','','訂閱享雙倍點心','已享訂閱優惠（20 份）','單次購買，費用不含在月費內。','結帳時訂閱仍有效，即享雙倍點心。','登入後即可購買。','查看詳情'],
    de:['Leckerli-Paket','Paketdetails','Standard','Mit Abo','2×','2,10 €','{n} Leckerlis','','','','Mit Abo doppelt so viel erhalten','Abo-Vorteil aktiv · 20 Stück','Einmalkauf zusätzlich zum Monatsabo.','Mit aktivem Abo beim Kauf gibt es die doppelte Menge.','Zum Kauf bitte anmelden.','Details ansehen'],
    fr:['Lot de friandises','Détails du lot','Sans abo','Avec abo','× 2','2,10 €','{n} friandises','','','','S’abonner pour en avoir le double','Avantage actif · 20 friandises','Achat unique en plus de l’abonnement mensuel.','Deux fois plus de friandises si l’abonnement est actif au paiement.','Connectez-vous pour acheter.','Voir les détails'],
    es:['Paquete de premios','Detalles del paquete','Sin plan','Con plan','¡Doble!','2,10 €','{n} premios','','','','Suscribirme para recibir el doble','Beneficio activo · 20 premios','Compra única aparte de la suscripción mensual.','El doble de premios si la suscripción está activa al pagar.','Inicia sesión para comprar.','Ver detalles']
  };
  function create(tag,text,cls){
    const e=d.createElement(tag);
    if(cls)e.className=cls;
    if(text)e.textContent=text;
    return e;
  }
  function styles(){
    if(d.getElementById('kps-offer-css'))return;
    const css=create('style');css.id='kps-offer-css';
    css.textContent=
    '.kps-offer.kps-offer{display:block;position:relative;isolation:isolate;width:100%;min-width:0;max-width:540px;margin:14px auto 10px;padding:12px 8px;box-sizing:border-box;border-radius:18px;border:1px solid #ccd8e9;background:#fff;color:#122f58;font:600 16px/1.42 system-ui,sans-serif;text-align:center;word-break:keep-all;overflow-wrap:anywhere;white-space:normal;letter-spacing:0;container-type:inline-size}'+
    '.kps-offer.kps-offer *{box-sizing:border-box;min-width:0;font-family:inherit;letter-spacing:normal;white-space:normal;text-align:center;line-height:1.4}'+
    '.kps-offer .kps-heading{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;align-items:center;font-size:19px;font-weight:850;color:#122f58}'+
    '.kps-offer .kps-flag{border-radius:30px;color:#713305;background:#ffedcd;padding:3px 9px;font-size:15px;font-weight:800}'+
    '.kps-offer .kps-options{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin:10px 0}'+
    '.kps-offer .kps-tier{display:grid;grid-template-rows:auto auto auto 1fr auto;align-items:center;justify-items:stretch;border-radius:14px;background:#f4f7fc;color:#1c375c;border:1px solid #a6bad6;padding:10px 4px;gap:5px}'+
    '.kps-offer .kps-tier[data-pack="20"]{background:#123d87;color:#fff;border-color:#123d87}'+
    '.kps-offer .kps-tier div{margin:0;display:block;color:inherit;background:transparent;font-weight:700;font-size:16px;letter-spacing:-.03em}'+
    '.kps-offer .kps-tier .kps-amount{font-size:clamp(19px,7.4cqi,25px);line-height:1.24;font-weight:900}'+
    '.kps-offer .kps-tier[data-pack="20"] .kps-amount{color:#ffe097}'+
    '.kps-offer .kps-tier .kps-kind{display:flex;align-items:center;justify-content:center;gap:4px;flex-wrap:wrap;font-weight:850;align-self:stretch}'+
    '.kps-offer .kps-kind span{font-weight:900;padding:1px 6px;border-radius:8px;font-size:16px;color:#412400;background:#ffce55}'+
    '.kps-offer .kps-tier .kps-credits{border-top:1px solid #97acd1;padding-top:7px}'+
    '.kps-offer .kps-note{display:block;margin:6px 0;font-size:15px;font-weight:550;color:#364d68}'+
    '.kps-offer.kps-offer .kps-upgrade,.kps-offer .kps-current{display:block;width:100%;height:auto;min-height:48px;margin:10px 0 0;padding:11px 7px;cursor:pointer;border:0;border-radius:13px;font-size:17px;font-weight:850;line-height:1.4;color:white;background:#a93b00}'+
    '.kps-offer .kps-current{background:#e0f6ec;color:#075338;cursor:default}'+
    '.kps-offer .kps-upgrade:focus-visible{outline:3px solid #10368b;outline-offset:3px}'+
    '@container (max-width:270px){.kps-offer .kps-tier div{font-size:15px}.kps-offer .kps-tier .kps-amount{font-size:18px}.kps-offer .kps-options{gap:4px}}';
    css.textContent+=
    '.kps-offer[data-sale] .kps-tier[data-pack]{grid-template-rows:auto auto auto 1fr auto auto;background:#f7faff;color:#17365d;border:2px solid #c5d3e6;cursor:pointer;align-content:stretch;gap:5px;padding:10px 6px;word-break:keep-all}'+
    '.kps-offer[data-sale] .kps-tier[data-pack] .kps-amount{color:#123e88}'+
    '.kps-offer[data-sale] .kps-tier.is-current[data-pack]{background:#eaf2ff;border-color:#123e88;box-shadow:inset 0 0 0 1px #123e88}'+
    'html body .kps-offer[data-sale] .kps-tier button.kps-buy{box-sizing:border-box;display:block;width:100%;height:auto;min-height:50px;padding:8px 3px;margin:4px 0 0;font-size:16px;font-weight:800;line-height:1.35;border:1px solid #123e88;border-radius:10px;background:#fff!important;color:#123e88!important;cursor:pointer;white-space:normal;word-break:keep-all;box-shadow:none}'+
    'html body .kps-offer[data-sale] .kps-tier.is-current button.kps-buy{background:#10368b!important;color:white!important}'+
    '.kps-offer [data-pack]:focus-within{outline:3px solid #d88612;outline-offset:2px}'+
    '.kps-offer[data-sale] .kps-price{white-space:normal;font-variant-numeric:tabular-nums}'+
    '.kps-offer[data-sale] .kps-kind{align-content:center;min-height:2.85em}.kps-offer[data-sale] .kps-note{word-break:keep-all}';
    (d.head||d.documentElement).append(css);
  }
  w.KPSnackCard=function(locale,options){
    const o=options||{},lang=String(locale||'').toLowerCase().split('-')[0],t=copy[lang]||copy.en;
    const expiryNote=({"ko":"유효기간: 구매일로부터 90일 유효 (D-90부터 카운트 · 미사용분 자동 소멸 · 만료 7일/1일 전 안내 · 환불/연장 불가)","en":"Valid for 90 days from purchase (counts down from D-90 · unused treats expire automatically · reminder 7 days and 1 day before expiry · no refund or extension)","ja":"有効期限：購入日から90日間有効（D-90からカウントダウン・未使用分は自動失効・期限7日前と1日前にお知らせ・返金・延長不可）","zh":"有效期限：自購買日起 90 天有效（D-90 開始倒數 · 未使用點心自動失效 · 到期前 7 天／1 天提醒 · 不可退款或延期）","de":"Gültig 90 Tage ab Kaufdatum (Countdown ab D-90 · ungenutzte Leckerlis verfallen automatisch · Hinweis 7 Tage und 1 Tag vor Ablauf · keine Erstattung oder Verlängerung)","fr":"Valable 90 jours à compter de l’achat (compte à rebours dès D-90 · friandises non utilisées expirées automatiquement · rappel 7 jours et 1 jour avant l’expiration · ni remboursement ni prolongation)","es":"Válido 90 días desde la compra (cuenta atrás desde D-90 · premios no usados caducan automáticamente · aviso 7 días y 1 día antes del vencimiento · sin reembolso ni prórroga)"})[lang]||'';
    styles();
    const ui={"ko":["₩2,900","선택됨","선택하기","구매하기","구독하고 2배 받기","결제 이메일은 로그인 주소와 같아야 합니다. 결제 시점의 구독 여부가 적용됩니다.","이메일 로그인 후 구매할 수 있어요.","구독과 별도인 1회 결제입니다.","구매 후 7일 이내에 모두 미사용한 경우 전액 환불을 요청할 수 있어요."],"en":["$2.20","Selected","Choose","Buy","Subscribe for twice the treats","Pay with your sign-in email. Your subscription at payment determines the quantity.","Sign in to buy treats.","One-time purchase, separate from your subscription.","Check the refund terms at checkout before paying."],"ja":["¥360","選択中","選択する","購入する","定期購読でおやつが2倍","ログインと同じメールアドレスでお支払いください。決済時の購読状況で個数が決まります。","購入にはログインが必要です。","定期購読とは別の一回払いです。","お支払い前に返金条件をご確認ください。"],"zh":["NT$80","已選取","選擇","購買","訂閱享雙倍點心","請使用登入時的電子信箱付款。數量依付款時的訂閱狀態決定。","請先登入再購買。","單次付款，訂閱費另計。","付款前請先確認退款條件。"],"de":["2,10 €","Ausgewählt","Auswählen","Kaufen","Mit Abo doppelt so viele Leckerlis","Bezahle mit deiner Anmeldeadresse. Dein Abo zum Zahlungszeitpunkt bestimmt die Menge.","Melde dich zum Kauf an.","Einmalzahlung, unabhängig vom Abo.","Prüfe vor dem Kauf die Erstattungsbedingungen."],"fr":["2,10 €","Sélectionné","Choisir","Acheter","S’abonner pour doubler les friandises","Utilisez votre adresse de connexion. La quantité dépend de votre abonnement au moment du paiement.","Connectez-vous pour acheter.","Achat unique, en plus de l’abonnement.","Vérifiez les conditions de remboursement avant de payer."],"es":["2,10 €","Seleccionado","Elegir","Comprar","Suscríbete para recibir el doble","Paga con el correo de tu cuenta. La cantidad depende de tu suscripción al pagar.","Inicia sesión para comprar.","Pago único aparte de la suscripción.","Consulta las condiciones de reembolso antes de pagar."]}[lang]||["$2.20","Selected","Choose","Buy","Subscribe for twice the treats","Pay with your sign-in email. Your subscription at payment determines the quantity.","Sign in to buy treats.","One-time purchase, separate from your subscription.","Check the refund terms at checkout before paying."];const live=o.available===true;
    const sale=live&&!w.GAMEOK_APP_MODE&&d.documentElement.getAttribute('data-app-mode')!=='store';
    const selected=(o.vip||o.selected===20)?20:10;
    const section=create('section','','kps-offer');
    section.lang=lang==='zh'?'zh-Hant':lang;section.dataset.plan=o.vip?'vip':'standard';
    if(sale)section.dataset.sale='1';
    const h=create('div',t[0],'kps-heading');
    if(!live)h.append(create('span',t[1],'kps-flag'));
    const row=create('div','','kps-options');
    for(const n of [10,20]){
      const plus=n===20,tile=create('div','','kps-tier');
      tile.dataset.pack=String(n);
      if(n===selected)tile.classList.add('is-current');
      const title=create('div',t[plus?3:2],'kps-kind');
      if(plus)title.append(create('span',t[4]));
      tile.append(title,create('div',ui[0],'kps-price'),create('div',t[6].replace('{n}',n),'kps-amount'));
      if(sale){
        const text=o.onChoose?(n===selected?ui[1]:ui[2]):ui[3];
        const b=create('button',text,'kps-buy');
        b.type='button';b.setAttribute('aria-pressed',String(n===selected));
        b.setAttribute('aria-label',t[plus?3:2]+' · '+t[6].replace('{n}',n)+' · '+ui[0]+' · '+text);
        tile.append(b);
        tile.addEventListener('click',function(e){
          e.preventDefault();e.stopPropagation();
          if(o.onChoose){ o.onChoose(n);return; }
          if(b.disabled)return;
          if(b.closest('.ksm-dialog')&&w.KORENART_SUB_MODAL)w.KORENART_SUB_MODAL.close();
          if(b.closest('#ktl-modal')&&w.KTlLoop)w.KTlLoop.closeModal();
          if(b.closest('.kp-spot-ov')&&w.KPV15Spotlight)w.KPV15Spotlight.close();
          function start(){
            b.disabled=false;
            if(w.KPPetSnacks&&w.KPPetSnacks.open){w.KPPetSnacks.open(n,b);return;}
            b.textContent=t[15];
          }
          if(w.KPPetSnacks&&w.KPPetSnacks.open){start();return;}
          b.disabled=true;
          w.dispatchEvent(new CustomEvent('kp:load-snacks'));
          const js=d.getElementById('kp-snack-script');
          if(!js){start();return;}
          js.addEventListener('load',start,{once:true});
          js.addEventListener('error',start,{once:true});
        });
      }
      row.append(tile);
    }
    section.append(h,row,create('div',({"ko":"반려친구 간식은 강아지와 고양이 먹이 전용이에요.","en":"Pet treats are only for feeding your dog or cat.","ja":"おやつは犬や猫のごはん専用です。","zh":"點心只能用來餵狗狗或貓咪。","de":"Leckerlis sind nur für deinen Hund oder deine Katze.","fr":"Les friandises servent uniquement à nourrir votre chien ou votre chat.","es":"Las golosinas solo sirven para alimentar a tu perro o gato."})[lang],'kps-note'),create('div',t[12],'kps-note'),create('div',live?t[13]:t[14],'kps-note'));
    if(expiryNote)section.append(create('div',expiryNote,'kps-note kps-expiry'));
    if(o.vip)section.append(create('div',t[11],'kps-current'));
    else if(sale){
      section.append(create('div',ui[5],'kps-note'));
    } else if(typeof o.onSubscribe==='function'){
      const btn=create('button',t[10],'kps-upgrade');
      btn.type='button';btn.addEventListener('click',function(e){e.stopPropagation();o.onSubscribe(e);});section.append(btn);
    }
    return section;
  };
})(window,document);

/* pet-house-floating.js — Wave 13 (#72242 · #72257 · #72265 · #72273 · #72281)
 *  우상단 스크롤 고정 쌍둥이 캡슐 [동그라미 개집 + 원형 링 게이지(건강=초록·행복=오렌지)] [0장]
 *  · 본문 가로 인플로우 바(.kpe-wrap / .kpw-inflow)는 CSS로 0px 폐기 (pet-house-floating.css)
 *  · 페이지 맨 위(헤더 보임): 헤더의 0장과 중복 0 → 개집 원형만, 헤더 바로 아래(top = 헤더 bottom + 6px)에 고정
 *  · 스크롤로 헤더가 올라가면: top: 8px; right: 10px 로 붙고 [개집][0장] 쌍둥이 노출
 *  · 개집 톡 → 왼쪽으로 펼쳐지는 플로팅 패널(이름/단계 · 건강% · 행복% · 0/5 스탬프 · 7일 SVG 그래프 · [밥 주기] · [반려친구 방] · ×)
 *  · window.korenPet.getHouseAnchorRect() — 스크롤 위치 무관, 지금 화면의 개집 원형 좌표(viewport)
 *  · 7개국 단일 현지어: KP_I18N(pet/shared/i18n/{lang}.js) 우선 + 자체 폴백 표
 *  · 전부 try/catch — 실패해도 페이지 동작 영향 0.
 */
(function (global) {
  'use strict';
  if (global.__kphFloatLoaded) return;
  global.__kphFloatLoaded = true;

  var core = global.korenPetCore || null;
  var scriptEl = document.currentScript || (function () {
    var ss = document.getElementsByTagName('script');
    for (var i = ss.length - 1; i >= 0; i--) if (/pet-house-floating\.js(\?|$)/.test(ss[i].src || '')) return ss[i];
    return null;
  })();
  function attr(n, d) { var v = scriptEl && scriptEl.getAttribute(n); return v || d; }
  var LANGS = ['ko', 'en', 'ja', 'zh', 'de', 'fr', 'es'];
  function detectLang() {
    try {
      var m = String(location.pathname || '').match(/\/(ko|en|ja|zh|de|fr|es)(?:\/|\.|$)/i);
      if (m) return m[1].toLowerCase();
      var h = String(document.documentElement.getAttribute('lang') || document.documentElement.getAttribute('data-lang') || '').toLowerCase();
      if (LANGS.indexOf(h) >= 0) return h;
    } catch (e) {}
    return attr('data-lang', 'ko');
  }
  var LANG = detectLang();
  // One foreground lifecycle, driven by the existing house refresh.
  var lifeText = {
    ko:['안녕하세요, 반가워요!','다시 오셨네요!','오늘도 만나서 좋아요!','보고 싶었어요!','공 던지기','추억 도감','함께 놀면 추억이 쌓여요.','쓰다듬어 주셨어요','공을 물어 왔어요','함께 게임에서 이겼어요','한 판 더 즐겼어요','책을 다 읽었어요','같이 밥을 먹었어요','간식을 먹었어요','함께 책을 읽었어요','잘 자요','함께 놀아요','공을 가져오는 중이에요'],
    en:['Hello, nice to meet you!','Welcome back!','So good to see you today!','I missed you!','Throw the ball','Our memories','Play together to make a memory.','You gave me a pat','I fetched the ball','We won a game','We played a round','We finished a book','We shared a meal','I had a treat','We read together','Sleep tight','Let’s play','Fetching the ball'],
    ja:['こんにちは、よろしくね！','おかえりなさい！','今日も会えてうれしい！','会いたかったよ！','ボールを投げる','思い出アルバム','一緒に遊んで思い出を作ろう。','なでてくれたよ','ボールを取ってきたよ','一緒にゲームに勝ったよ','一緒に遊んだよ','本を読み終えたよ','一緒にごはんを食べたよ','おやつを食べたよ','一緒に本を読んだよ','おやすみ','一緒に遊ぼう','ボールを取りに行ってるよ'],
    zh:['哈囉，很高興認識你！','歡迎回來！','今天又見到你了，真開心！','好想你喔！','丟球','回憶相簿','一起玩，留下美好的回憶。','你摸摸我了','我把球撿回來了','我們一起贏了遊戲','我們又玩了一局','我們讀完了一本書','我們一起吃飯了','我吃了點心','我們一起看書了','晚安','一起玩吧','我去撿球囉'],
    de:['Hallo, schön dich kennenzulernen!','Willkommen zurück!','Schön, dich heute zu sehen!','Du hast mir gefehlt!','Ball werfen','Erinnerungen','Beim Spielen sammeln wir Erinnerungen.','Du hast mich gestreichelt','Ich habe den Ball geholt','Wir haben gewonnen','Wir haben eine Runde gespielt','Wir haben ein Buch zu Ende gelesen','Wir haben zusammen gegessen','Ich habe ein Leckerli bekommen','Wir haben zusammen gelesen','Schlaf gut','Komm, wir spielen','Ich hole den Ball'],
    fr:['Enchanté de vous rencontrer !','Vous revoilà !','Quel plaisir de vous revoir !','Vous m’avez manqué !','Lancer la balle','Nos souvenirs','Jouons ensemble pour créer des souvenirs.','Vous m’avez fait une caresse','J’ai rapporté la balle','Nous avons gagné une partie','Nous avons joué une partie','Nous avons fini un livre','Nous avons mangé ensemble','J’ai eu une friandise','Nous avons lu ensemble','Bonne nuit','Voulez-vous jouer ?','Je vais chercher la balle'],
    es:['¡Hola, qué gusto conocerte!','¡Ya estás aquí!','¡Qué alegría verte hoy!','¡Te extrañé!','Lanzar la pelota','Recuerdos','Juguemos para crear recuerdos.','Me diste una caricia','Te traje la pelota','Ganamos una partida','Jugamos otra partida','Terminamos un libro','Comimos juntos','Me comí un premio','Leímos juntos','Que descanses','¡Vamos a jugar!','Voy por la pelota']
  }[LANG];
  var life = (function () {
    var recordKey=('korenart_pet_life_v1' + (LANG === 'ko' ? '' : '_' + LANG)), remembered='history', last='visit', state='', dragging=false;
    var busyUntil=0,ballUntil=0,patUntil=0,greeting=0,snacking=false,day=86400000;
    var roomLog,backAt=0,pad,fetchBtn,notice,book,album,fxTimer;
    function read(k){try{return JSON.parse(localStorage.getItem(recordKey)||'{}')[k];}catch(e){return null;}}
    function save(k,v){try{var o=JSON.parse(localStorage.getItem(recordKey)||'{}');o[k]=v;localStorage.setItem(recordKey,JSON.stringify(o));}catch(e){}}
    var prior=Number(read(last)),gap=Date.now()-prior;
    greeting=!prior?0:gap<6*3600000?1:gap<day*2?2:3;
    function visit(){if(!document.hidden)save(last,String(Date.now()));}
    function night(){var h=new Date().getHours();return h>=21||h<8||!!(stateCache&&stateCache.simNight);}
    function yieldNow(){
      var el=document.activeElement;
      return document.hidden || /^\/read\//.test(location.pathname) ||
        document.body.matches('.playing,.detail-open,.reading,.reader-open,.kp-modal-open') ||
        !!(el && (el.isContentEditable || el.matches('input:not([type=button]):not([type=submit]),textarea,select'))) ||
        Array.prototype.some.call(document.querySelectorAll('dialog[open]:not(#kp-snacks),#kp-irreward,#kp-irguide,#gameview:not([hidden]).active,.roommodal-back,[aria-modal=true]:not(#kp-snacks)'),function (el) {
          if (el.closest('[hidden],[aria-hidden="true"],dialog:not([open])')) return false;
          var bounds = el.getBoundingClientRect();
          return bounds.width > 0 && bounds.height > 0 && getComputedStyle(el).visibility !== 'hidden';
        });
    }
    function resolve(){
      if(night())return 'sleep';
      if(yieldNow())return 'yield';
      if(dragging)return 'drag';
      if(Date.now()<busyUntil||document.querySelector('#kpb-intro[data-pet-event],.kpb-toast.is-on'))return 'react';
      if(snacking)return 'snack';
      if(Date.now()<backAt)return 'resident';
      if(document.getElementById('kpb-intro'))return 'greet';
      return 'resident';
    }
    function canPlay(){return !!root&&!night()&&!yieldNow()&&!document.querySelector('#kp-snacks[open],#kpb-intro');}
    function tick(){
      if(!root)return;
      var next=resolve(), avoid=next==='yield'||(next==='sleep'&&yieldNow());
      if(state!==next){state=next;root.dataset.life=root.dataset.kphlState=state;
        if(state==='sleep' && global.KorenPetSound)global.KorenPetSound.stop();
      }
      root.toggleAttribute('data-life-yield',avoid);
      if (avoid || state === 'sleep') {
        clearFX();
        var activeIntro = document.getElementById('kpb-intro');
        if (activeIntro && (avoid || !activeIntro.hasAttribute('data-kpb-visit'))) global.dispatchEvent(new Event('kplife:rest'));
      }
      if(!fetchBtn)return;
      var remain=Math.max(0,Math.ceil((ballUntil-Date.now())/1000));
      var label=state==='sleep'?lifeText[15]+' · Zzz':lifeText[4]+(remain?' ('+remain+')':'');
      if(fetchBtn.textContent!==label)fetchBtn.textContent=label;
      var off=!!remain||!canPlay()||dragging||Date.now()<busyUntil;
      if(fetchBtn.disabled!==off)fetchBtn.disabled=off;
    }
    function history(){
      try{var arr=read(remembered);if(Array.isArray(arr))return arr.filter(function(item){
        return Array.isArray(item)&&Number.isInteger(item[0])&&item[0]>=7&&item[0]<=14&&Number.isSafeInteger(item[1])&&item[1]>0&&item[1]<=8640000000000000;
      }).slice(0,30);}catch(e){}
      return [];
    }
    function paint(){
      if(!album)return;
      var list=history();
      album.replaceChildren();
      if(!list.length)album.textContent=lifeText[6];
      list.forEach(function(a){
        var row=document.createElement('li'),stamp=document.createElement('time');
        stamp.textContent=new Date(a[1]).toLocaleDateString(LANG==='zh'?'zh-TW':LANG,{month:'short',day:'numeric'});
        /* 2026-12-30 tiny polish — 금액(+67만 냥·670K Coins…)이 통화 단위에서 줄바꿈되지 않게 한 덩어리로 묶는다 */
        var body=document.createElement('span');body.className='kp-life-txt';
        body.appendChild(document.createTextNode(lifeText[a[0]]));
        if(a[3]){var amt=document.createElement('span');amt.className='kp-life-amt';amt.textContent=' · '+a[3];body.appendChild(amt);}
        row.append(stamp,body);album.appendChild(row);
      });
      if(roomLog){roomLog.replaceChildren();Array.from(album.childNodes).slice(0,10).forEach(function(n){roomLog.appendChild(n.cloneNode(true));});}
      while(album.childNodes.length>3)album.lastChild.remove();
    }
    function remember(code,extra){
      if(!Number.isInteger(code)||code<7||code>14)return;
      var arr=history(),now=Date.now(),day=new Date(now).toDateString(),same=null;
      for(var ri=0;ri<arr.length;ri++){var it=arr[ri];if(it[0]===code&&new Date(it[1]).toDateString()===day){same=it;break;}}
      /* 같은 날 같은 기록이 이미 있으면(예: korenpet:react 가 먼저 남긴 승패) 금액 칸만 채운다 — 중복 행 0 */
      if(same){ if(extra&&!same[3]){ same[3]=String(extra); save(remembered,arr.slice(0,30)); paint(); } return; }
      var rec=[code,now,imgPrefix(stateCache)||'puppy']; if(extra)rec.push(String(extra));
      arr.unshift(rec);save(remembered,arr.slice(0,30));
      paint();
    }
    function clearFX(){
      if(!pad||!pad.hasAttribute('data-fx'))return;
      clearTimeout(fxTimer);pad.removeAttribute('data-fx');elHouse.removeAttribute('data-life-pat');
      pad.querySelector('.kp-life-wag').removeAttribute('src');notice.textContent='';
    }
    function play(isBall){
      var t=Date.now();
      if(!canPlay()||dragging||t<busyUntil||(isBall?t<ballUntil:t<patUntil))return false;
      clearFX();
      var hold=isBall?2700:1550;
      busyUntil=t+hold;
      if(isBall)ballUntil=t+10000;else patUntil=t+4500;
      pad.dataset.fx=isBall?'ball':'pat'; if(isBall){var ready=root.querySelector('.kp-wag');if(ready)ready.remove();}
      if(isBall){
        var src=elImg.src.match(/(?:head_)?([a-z]+_(?:kid|baby|young|adult))_(?:happy|hungry|excited)\.webp/);
        var wag=pad.querySelector('.kp-life-wag');
        if(src&&!global.matchMedia('(prefers-reduced-motion: reduce)').matches){
          wag.src=ASSETS.replace(/pet\/$/,'anim/')+src[1]+'_wag.webp';
        }
        notice.textContent=lifeText[17];
      }else{elHouse.setAttribute('data-life-pat','');notice.textContent=lifeText[7];}
      remember(isBall?8:7);
      if(global.KorenPetSound&&t-(play.sounded||0)>=4500){play.sounded=t;global.KorenPetSound.play(isBall?'hello':'thanks');}
      if(!isBall&&navigator.vibrate&&global.KorenPetSound&&!global.KorenPetSound.blocked())try{navigator.vibrate(10);}catch(e){}
      tick();
      fxTimer=setTimeout(function(){clearFX();tick();},hold);
      return true;
    }
    function mount(){
      if(!elPanel||pad)return;
      pad=document.createElement('section');pad.className='kp-life';
      pad.innerHTML='<div class="kp-life-run" aria-hidden="true"><img class="kp-life-wag" alt=""><i></i></div><button class="kp-life-throw" type="button"></button><span class="kp-life-say" role="status"></span><details><summary></summary><ol></ol></details>';
      elPanel.appendChild(pad);fetchBtn=pad.querySelector('button');
      notice=pad.querySelector('.kp-life-say');book=pad.querySelector('details');album=pad.querySelector('ol');
      book.querySelector('summary').textContent=lifeText[5];
            var clearText={"ko":["기록 지우기","이 기기에 남은 추억을 모두 지울까요?","선물이 도착했어요!","간식 잘 먹었어요!","선물을 준비하고 있어요."],"en":["Clear memories","Clear all memories on this device?","Your gift is ready!","Thanks for the treat!","Getting your gift ready."],"ja":["記録を消す","この端末の思い出をすべて消しますか？","プレゼントが届いたよ！","おやつ、ありがとう！","プレゼントを準備しているよ。"],"zh":["清除紀錄","要清除這部裝置上的所有回憶嗎？","禮物到了！","謝謝你的點心！","正在準備禮物。"],"fr":["Effacer les souvenirs","Effacer tous les souvenirs sur cet appareil ?","Votre cadeau est prêt !","Merci pour la friandise !","Je prépare votre cadeau."],"de":["Erinnerungen löschen","Alle Erinnerungen auf diesem Gerät löschen?","Dein Geschenk ist da!","Danke für das Leckerli!","Ich bereite dein Geschenk vor."],"es":["Borrar recuerdos","¿Borrar todos los recuerdos de este dispositivo?","¡Tu regalo está listo!","¡Gracias por el premio!","Estoy preparando tu regalo."]}[LANG];
      function clearButton(parent){
        var btn=document.createElement('button');
        btn.type='button';btn.textContent=clearText[0];parent.appendChild(btn);
        btn.onclick=function(){if(global.confirm(clearText[1])){save(remembered,[]);paint();}};
      }
      clearButton(book);
      var timer=document.getElementById('mealTimer');
      if(timer){
        var details=document.createElement('details');details.className='kphl-log';
        var label=document.createElement('summary');label.textContent=lifeText[5];roomLog=document.createElement('ol');
        details.append(label,roomLog);clearButton(details);timer.after(details);details.ontoggle=paint;
      }
      book.addEventListener('toggle',function(){if(book.open)paint();});
      fetchBtn.addEventListener('click',function(){play(true);});
      global.addEventListener('korenpet:react',function(e){
        var a=e.detail||{},code=({game_win:9,game_lose:10,read_done:11,pet_feed:12})[a.event];
        if(code&&a.result&&a.result.ok!==false)remember(code);
      });
      global.addEventListener('kplife:snack',function(e){
        snacking=!!e.detail.pending;
        if(e.detail.granted===true)remember(13);
        tick();
      });
      document.addEventListener('kp:install-receipt',function(e){if(e.detail&&e.detail.granted)remember(14);});
      global.addEventListener('storage',function(e){if(e.key===recordKey&&book.open)paint();});
      global.addEventListener('pageshow',function(){visit();tick();});
      document.addEventListener('focusin',tick);
      document.addEventListener('focusout',function(){queueMicrotask(tick);});
      document.addEventListener('visibilitychange',function(){
        if(document.hidden){
          dragging=false;clearFX();root.dataset.kphlHidden='1';
          root.querySelectorAll('img.kp-wag').forEach(function(im){im.removeAttribute('src');im.remove();});
          global.dispatchEvent(new Event('kplife:rest'));
        }else{
          delete root.dataset.kphlHidden;backAt=Date.now()+1500;visit();render();
        }
        tick();
      });
      visit();tick();
    }
    return {clock:tick,yielding:yieldNow,remember:remember,mount:mount,tick:tick,canPlay:canPlay,pet:function(){return play(false);},drag:function(on){dragging=!!on;tick();},greeting:function(){return lifeText[greeting];},get state(){return resolve();}};
  })();
  global.KPLife=life;


  /* 폴백 문구(7개국). 가능한 한 KP_I18N 의 기존 키(stage.*, wd.gauge.*, pet.feedBtn, host.adoptGo, host.close…)를 먼저 쓴다. */
  var FB = {
    ko: { health: '건강', happy: '행복', stamp: '스탬프', room: '반려친구 방', feed: '밥 주기', fed: '오늘 밥 주기 완료', week: '최근 7일', guestTitle: '아직 반려친구가 없어요', guestMsg: '데려가서 함께 키워 주세요!', visit: '데려오기 →', open: '반려친구 상태 보기', close: '닫기', noPet: '반려친구', cal: '칼로리' },
    en: { health: 'Health', happy: 'Happiness', stamp: 'Stamps', room: 'My companion’s room', feed: 'Feed', fed: 'Already fed today', week: 'Last 7 days', guestTitle: 'No companion yet', guestMsg: 'Take one home and grow together!', visit: 'Bring one home →', open: 'See companion status', close: 'Close', noPet: 'Companion' },
    ja: { health: '健康', happy: '幸福', stamp: 'スタンプ', room: '相棒の部屋', feed: 'ごはんをあげる', fed: '今日のごはんは済み', week: '直近7日', guestTitle: 'まだ相棒がいません', guestMsg: 'おうちに連れて帰って育ててくださいね！', visit: '連れて帰る →', open: '相棒の状態を見る', close: '閉じる', noPet: '相棒' },
    zh: { health: '健康', happy: '幸福', stamp: '印章', room: '毛小孩的房間', feed: '餵飯', fed: '今天已餵過', week: '最近7天', guestTitle: '還沒有毛小孩', guestMsg: '帶我回家一起養我吧！', visit: '帶我回家 →', open: '查看毛小孩狀態', close: '關閉', noPet: '毛小孩' },
    de: { health: 'Gesundheit', happy: 'Glück', stamp: 'Stempel', room: 'Zimmer des Freundes', feed: 'Füttern', fed: 'Heute schon gefüttert', week: 'Letzte 7 Tage', guestTitle: 'Noch kein Begleiter', guestMsg: 'Nimm eins mit und zieh es groß!', visit: 'Mitnehmen →', open: 'Status des Begleiters', close: 'Schließen', noPet: 'Begleiter' },
    fr: { health: 'Santé', happy: 'Bonheur', stamp: 'Tampons', room: 'Chambre du compagnon', feed: 'Nourrir', fed: 'Déjà nourri aujourd’hui', week: '7 derniers jours', guestTitle: 'Pas encore de compagnon', guestMsg: 'Adoptez-moi et prenez soin de moi !', visit: 'Adopter →', open: 'Voir l’état du compagnon', close: 'Fermer', noPet: 'Compagnon' },
    es: { health: 'Salud', happy: 'Felicidad', stamp: 'Sellos', room: 'Sala del compañero', feed: 'Dar de comer', fed: 'Ya comió hoy', week: 'Últimos 7 días', guestTitle: 'Aún no tienes compañero', guestMsg: '¡Llévalo a casa y cuídalo!', visit: 'Llevar a casa →', open: 'Ver estado del compañero', close: 'Cerrar', noPet: 'Compañero' }
  };
  function fb(k) { return (FB[LANG] || FB.ko)[k] || FB.ko[k] || k; }
  function t(key, fallback) {
    try { var p = global.KP_I18N || {}; if (typeof p[key] === 'string' && p[key]) return p[key]; } catch (e) {}
    return fallback || '';
  }
  function T(key, fbKey) { return t(key, fb(fbKey || key)); }

  function petAssetsBase() {
    var a = attr('data-assets', '/pet/assets/pet/');
    if (a.charAt(a.length - 1) !== '/') a += '/';
    return a;
  }
  var ASSETS = petAssetsBase();
  var ROOM = attr('data-room', '/pet/' + LANG + '/');

  var root, elHouse, elImg, elTicket, elPanel, elX, elPImg, elName, elStage, elBodyBar, elBodyVal, elMindBar, elMindVal,
      elDots, elCount, elChart, elFeed, elRoom, elGuest, elGuestT, elGuestM, elVisit, elHead;
  var open = false;
  var built = false;
  var stateCache = null;
  var rafPending = false;

  var SVG_NS = 'http://www.w3.org/2000/svg';

/* companion-motion-v2 */

  // Keep the original portraits when present. Missing portraits get a local fallback.
  function substitutePortrait(img) {
    if (!img || !img.matches || !img.matches('.kphf-img,.kphf-pimg,.kpb-avatar__img,.kpb-intro__pet')) return;
    var box = img.parentElement;
    if (!box) return;
    var api = global.korenPetBubble;
    if (img.hasAttribute('data-kpb-anim') && api && api.avatar) {
      img.removeAttribute('data-kpb-anim');
      box.classList.remove('is-anim');
      img.classList.remove('kpb-intro__pet--anim');
      img.src = api.avatar('happy').url;
      return;
    }
    var cat = /kitten|calico|russianblue|ragdoll/.test(img.src);
    var old = box.querySelector('.kp-companion');
    if (old) old.remove();
    var fallback=document.createElement('span');
    fallback.className='kp-companion';
    fallback.textContent=cat?'🐱':'🐶';
    fallback.setAttribute('aria-hidden','true');
    img.style.display='none';
    box.appendChild(fallback);
  }
  function wagWhenAwake(face) {
    var now=new Date(), hour=now.getHours()+now.getMinutes()/60;
    var holder=elImg.parentElement;
    var photo=holder.querySelector('.kp-wag');
    var media=face.match(/(?:head_)?([a-z]+_(?:kid|baby|young|adult))_happy[.]webp$/);
    if(!media || hour<8 || hour>=21 || !!root.querySelector('[data-fx=ball]') || document.hidden ||
       document.body.matches('.playing,.detail-open') ||
       global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      if(photo) photo.remove();
      return;
    }
    var src=ASSETS.replace(/pet\/$/,'anim/')+media[1]+'_wag.webp';
    if(photo && photo.getAttribute('src')===src) return;
    if(photo) photo.remove();
    photo=document.createElement('img');
    photo.className='kp-wag'; photo.alt=''; photo.setAttribute('aria-hidden','true');
    photo.onload=function(){photo.classList.add('is-ready');};
    photo.src=src;
    holder.appendChild(photo);
  }
  function portraitLoaded(ev) {
    var img=ev.target;
    if (!img || !img.matches || !img.matches('.kphf-img,.kphf-pimg,.kpb-avatar__img,.kpb-intro__pet')) return;
    img.style.removeProperty('display');
    var fallback=img.parentElement && img.parentElement.querySelector('.kp-companion');
    if (fallback) fallback.remove();
  }
  document.addEventListener('error',function(ev){substitutePortrait(ev.target);},true);
  document.addEventListener('load',portraitLoaded,true);
  document.querySelectorAll('.kpb-avatar__img,.kpb-intro__pet').forEach(function(img){
    if (img.complete && img.src && !img.naturalWidth) substitutePortrait(img);
  });
  // Match the sound to the visible reaction without adding another overlay.
  var lastGreeting=0;
  function greet(kind) {
    if (!elHouse || !life.canPlay() || document.hidden || Date.now()-lastGreeting<4500 ||
        document.body.matches('.playing,.detail-open') || !elHouse.getClientRects().length) return;
    lastGreeting=Date.now();
    if (kind !== 'touch' && global.kpPetVoice) global.kpPetVoice(kind);
    if (global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    elHouse.setAttribute('data-greet',kind);
    setTimeout(function(){elHouse.removeAttribute('data-greet');},1250);
  }
  document.addEventListener('click',function(ev) {
    if (!ev.target.closest || ev.target.closest('#kpb-intro')) return;
    var path=location.pathname;
    if (ev.target.closest('.kphf-house,.kphf-feed')) greet('touch');
    else if (/^\/read\//.test(path) && ev.target.closest('button,a[href^="#p"],[data-page]')) greet('read');
    else if (/^\/shop\//.test(path) && ev.target.closest('button,summary,a[href^="#"]')) greet('shop');
    else if (/^\/play\/(fortune|tarot)\//.test(path) && ev.target.closest('button,[role="tab"],select,input[type=radio]')) greet('fortune');
    else if (/^\/store\//.test(path) && ev.target.closest('[data-cat],button[aria-pressed]')) greet('shelf');
  },true);
  document.addEventListener('change',function(ev){
    if (location.pathname.indexOf('/play/fortune/')===0 && ev.target.matches('select,input[type=radio]')) greet('fortune');
  });
  if (/^\/read\//.test(location.pathname)) {
    global.addEventListener('hashchange',function(){greet('read');});
    global.addEventListener('scroll',function(){
      if (global.scrollY > 80 && !lastGreeting) greet('read');
    },{passive:true,once:false});
  }

  // Readers already restore their last page. Keep only the last local route, never query strings.
  const readingPath=location.pathname.match(/^\/read\/([a-z0-9_-]+)\/$/i);
  if(readingPath)try{
    localStorage.setItem('kp_pet_recent_'+LANG,JSON.stringify({
      slug:readingPath[1],title:(document.querySelector('h1')?.textContent||readingPath[1]).trim().slice(0,64),at:Date.now()
    }));
  }catch(_){}
  var petLevel;
  function showPetLevel(){
    const house=document.querySelector('#kphFloat .kphf-house');
    if(!house)return;
    house.querySelector('.pg-level')?.remove();
    if(!petLevel)return;
    const tag=document.createElement('span');
    tag.className='pg-level';tag.textContent='Lv.'+petLevel;
    tag.style.cssText='position:absolute;right:0;bottom:0;z-index:4;border-radius:10px;padding:1px 4px;background:#183659;color:white;font:bold 11px/1.2 system-ui;pointer-events:none';
    house.append(tag);
  }
  global.addEventListener('kp:pet-level',e=>{petLevel=e.detail;showPetLevel();});
  function loadSnackPanel(){
    if(global.GAMEOK_APP_MODE||document.documentElement.getAttribute('data-app-mode')==='store'||
       global.KPPetSnacks||document.getElementById('kp-snack-script'))return;
    var tag=document.createElement('script');
    tag.fetchPriority='high';
    tag.id='kp-snack-script';tag.src='/pet/shared/pet-snacks.js?v=ka20-7cd90a9af477b120';
    tag.onerror=function(){tag.remove();};
    document.head.appendChild(tag);
  }
  global.addEventListener('kp:load-snacks',loadSnackPanel);
  if(/^\/pet\//.test(location.pathname))loadSnackPanel();
  try{
    if(sessionStorage.getItem('kp_snack_return_v1') || location.hash==='#snack-login')loadSnackPanel();
  }catch(_){}
  function updateOffer(){
    if(!elPanel||!global.KPSnackCard||global.GAMEOK_APP_MODE||document.documentElement.getAttribute('data-app-mode')==='store')return;
    var subscribed=false;
    try{subscribed=global.KPSnackVip?global.KPSnackVip():!!(global.KPTicketLedger && global.KPTicketLedger.authenticated() &&
      global.KTlLoop&&global.KTlLoop.isVip&&global.KTlLoop.isVip());}catch(e){}
    function subscribe(){
      setOpen(false);
      var sub=global.KORENART_SUB_MODAL;
      if(sub&&typeof sub.open==='function')sub.open();
      else location.assign('/store/'+LANG+'/#adfree-sub');
    }
    var create=function(){return global.KPSnackCard(LANG,{vip:subscribed,available:true,onSubscribe:subscribe});};
    function replace(host){
      var prev=host.querySelector('.kps-offer[data-pet-offer]');
      if(prev&&prev.dataset.plan===(subscribed?'vip':'standard'))return;
      var card=create();card.dataset.petOffer='1';
      if(prev)prev.replaceWith(card);else host.append(card);
    }
    if(!elPanel.hidden)replace(elPanel);
    var timer=document.getElementById('mealTimer');
    if(timer){
      var host=document.getElementById('kphl-offer');
      if(!host){host=document.createElement('div');host.id='kphl-offer';timer.after(host);}
      replace(host);
    }
  }

  function build() {
    if (built || !document.body) return;
    built = true;
    root = document.createElement('div');
    root.id = 'kphFloat';
    root.className = 'kphf';
    root.setAttribute('data-kphf', '1');
    root.setAttribute('data-open', '0');
    root.setAttribute('data-kphf-mode', 'top');
    root.innerHTML =
      '<div class="kphf-cap">' +
        '<button type="button" class="kphf-house" aria-haspopup="dialog" aria-expanded="false">' +
          '<svg class="kphf-home" viewBox="0 0 52 52" aria-hidden="true" focusable="false">' +
          '<path d="M4 19 26 4l22 15v27a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4Z" fill="#fff1d6" stroke="#173d7c" stroke-width="1.7"/>' +
          '<path d="M3 19 26 3l23 16" fill="none" stroke="#fff" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>' +
          '<path d="M3 19 26 3l23 16" fill="none" stroke="#153d87" stroke-width="4.6" stroke-linejoin="round" stroke-linecap="round"/>' +
          '<circle cx="26" cy="31" r="18" fill="#36496b"/>' +
          '</svg>' +
          '<svg class="kphf-ring" viewBox="0 0 36 36" aria-hidden="true">' +
            '<circle class="kphf-ring__bg" cx="18" cy="18" r="16.2"></circle>' +
            '<circle class="kphf-ring__body" cx="18" cy="18" r="16.2" pathLength="100"></circle>' +
            '<circle class="kphf-ring__bg2" cx="18" cy="18" r="13.1"></circle>' +
            '<circle class="kphf-ring__mind" cx="18" cy="18" r="13.1" pathLength="100"></circle>' +
          '</svg>' +
          '<span class="kphf-face"><img class="kphf-img" alt="" decoding="async"></span>' +
        '</button>' +
        '<button type="button" class="kphf-ticket" data-mpf="tickets" aria-label="' + tkLabel(0, false) + '">' + tkLabel(0, false) + '</button>' +
      '</div>' +
      '<div class="kphf-panel" role="dialog" aria-modal="false" hidden>' +
        '<button type="button" class="kphf-x" aria-label="Close">×</button>' +
        '<div class="kphf-head">' +
          '<span class="kphf-pface"><img class="kphf-pimg" alt="" decoding="async"></span>' +
          '<span class="kphf-who"><b class="kphf-name"></b><small class="kphf-stage"></small></span>' +
        '</div>' +
        '<div class="kphf-g kphf-g--body"><span class="kphf-gl"></span><span class="kphf-track"><i class="kphf-bar"></i></span><b class="kphf-gv">0%</b></div>' +
        '<div class="kphf-g kphf-g--mind"><span class="kphf-gl"></span><span class="kphf-track"><i class="kphf-bar"></i></span><b class="kphf-gv">0%</b></div>' +
        '<div class="kphf-stamps"><span class="kphf-sl"></span><span class="kphf-dots"><i></i><i></i><i></i><i></i><i></i></span><b class="kphf-count">0/5</b></div>' +
        '<div class="kphf-chartbox"><span class="kphf-chartt"></span><svg class="kphf-chart" viewBox="0 0 268 64" preserveAspectRatio="none" aria-hidden="true"></svg></div>' +
        '<div class="kphf-acts">' +
          '<button type="button" class="kphf-feed"></button>' +
          '<a class="kphf-room" href="' + ROOM + '"></a>' +
        '</div>' +
        '<div class="kphf-guest" hidden>' +
          '<b class="kphf-guestt"></b><p class="kphf-guestm"></p>' +
          '<a class="kphf-visit" href="' + ROOM + '"></a>' +
        '</div>' +
      '</div>';
    document.body.appendChild(root);

    elHouse = root.querySelector('.kphf-house');
    elImg = root.querySelector('.kphf-img');showPetLevel();
    elTicket = root.querySelector('.kphf-ticket');
    syncTicket();
    document.addEventListener('kp:tickets-changed', syncTicket);
    document.addEventListener('ktl:tickets', syncTicket);
    document.addEventListener('km:member', syncTicket);
    elPanel = root.querySelector('.kphf-panel');
    elX = root.querySelector('.kphf-x');
    elPImg = root.querySelector('.kphf-pimg');
    elHead = root.querySelector('.kphf-head');
    elName = root.querySelector('.kphf-name');
    elStage = root.querySelector('.kphf-stage');
    elBodyBar = root.querySelector('.kphf-g--body .kphf-bar');
    elBodyVal = root.querySelector('.kphf-g--body .kphf-gv');
    elMindBar = root.querySelector('.kphf-g--mind .kphf-bar');
    elMindVal = root.querySelector('.kphf-g--mind .kphf-gv');
    elDots = root.querySelectorAll('.kphf-dots i');
    elCount = root.querySelector('.kphf-count');
    elChart = root.querySelector('.kphf-chart');
    elFeed = root.querySelector('.kphf-feed');
    elRoom = root.querySelector('.kphf-room');
    elGuest = root.querySelector('.kphf-guest');
    elGuestT = root.querySelector('.kphf-guestt');
    elGuestM = root.querySelector('.kphf-guestm');
    elVisit = root.querySelector('.kphf-visit');

    root.querySelector('.kphf-g--body .kphf-gl').textContent = T('wd.gauge.health', 'health');
    root.querySelector('.kphf-g--mind .kphf-gl').textContent = T('wd.gauge.happiness', 'happy');
    root.querySelector('.kphf-sl').textContent = fb('stamp');
    root.querySelector('.kphf-chartt').textContent = fb('week');
    elFeed.textContent = T('pet.feedBtn', 'feed');
    elRoom.textContent = fb('room');
    elX.setAttribute('aria-label', fb('close'));
    elX.title = fb('close');
    elHouse.setAttribute('aria-label', fb('open'));
    elHouse.title = fb('open');

    elHouse.addEventListener('click', function (ev) {
      ev.preventDefault(); ev.stopPropagation();
      if (!open && global.kpPetVoice) global.kpPetVoice('hello');
      setOpen(!open);
    });
    elX.addEventListener('click', function (ev) { ev.preventDefault(); ev.stopPropagation(); setOpen(false); });
    elFeed.addEventListener('click', function (ev) { ev.preventDefault(); doFeed(); });
    elTicket.addEventListener('click', function (ev) {
      /* data-mpf="tickets" + data-ktl-badge 없음 → ticket-loop 이 캡처 리스너로 KTL 모달을 연다.
         확인용 폴백: KTL 이 없으면 헤더 원본 N장 버튼을 누르고, #mpf 도 없으면 회원(내 정보) 페이지로 이동. */
      try {
        if (global.KPPetSnacks && typeof global.KPPetSnacks.open === 'function') { ev.preventDefault(); ev.stopPropagation(); global.KPPetSnacks.open(10, elTicket); return; }
        if (localStorage.getItem('korenart_member_token_v1')) {
          ev.preventDefault(); ev.stopPropagation();
          global.dispatchEvent(new CustomEvent('kp:load-snacks'));
          var scEl = document.getElementById('kp-snack-script');
          if (scEl) { if(scEl.dataset.openQueued)return;scEl.dataset.openQueued='1';scEl.addEventListener('load', function () { try { if (global.KPPetSnacks && global.KPPetSnacks.open) global.KPPetSnacks.open(10, elTicket); } catch (eO) {} }, { once: true }); return; }
        }
        if (global.KTlLoop && typeof global.KTlLoop.openModal === 'function') { ev.preventDefault(); ev.stopPropagation(); global.KTlLoop.openModal(); return; }
        var hb = document.querySelector('#mpf .mpf-ubtn--ticket');
        if (hb) { ev.preventDefault(); ev.stopPropagation(); hb.click(); return; }
        ev.preventDefault(); ev.stopPropagation();
        location.href = '/store/member/' + (LANG === 'ko' ? '' : LANG + '/');
      } catch (e) {}
    });
    document.addEventListener('click', function (ev) {
      if (!open) return;
      try { if (root && ev.target && !root.contains(ev.target)) setOpen(false); } catch (e) {}
    }, true);
    document.addEventListener('keydown', function (ev) { if (open && (ev.key === 'Escape' || ev.key === 'Esc')) setOpen(false); });

    layout();
    render();
    life.mount();
    updateOffer();
    document.addEventListener("km:member",updateOffer);
    document.addEventListener("kp:snack-plan",updateOffer);
    document.addEventListener("kp:tickets-changed",updateOffer);
    try { global.addEventListener('scroll', onScroll, { passive: true }); global.addEventListener('resize', onScroll); } catch (e1) {}
    try { global.addEventListener('korenpet:state', render); global.addEventListener('storage', render); document.addEventListener('km:member', render); } catch (e2) {}
    try { global.addEventListener('load', layout); } catch (e3) {}
    setInterval(function () { if (document.visibilityState !== 'hidden') { render(); syncTicket(); layout(); life.clock(); if(!elPanel.hidden||document.getElementById('kphl-offer'))updateOffer(); global.dispatchEvent(new Event('kplife:tick')); } }, 1200);
    /* #73300 — 메뉴·드롭다운 토글(클릭) 직후 재배치: 열린 메뉴 아래로 캡슐이 내려간다 */
    try {
      document.addEventListener('click', function () { setTimeout(layout, 60); setTimeout(layout, 320); }, true);
    } catch (e4) {}
  }

  function onScroll() {
    if (rafPending) return;
    rafPending = true;
    var go = function () { rafPending = false; layout(); };
    if (global.requestAnimationFrame) global.requestAnimationFrame(go); else setTimeout(go, 60);
  }

  var dockWidth = 0, dockTop = 0;
  function layout() {
    try {
      if (!root) return;
      var width = document.documentElement.clientWidth || global.innerWidth;
      if (!dockTop || dockWidth !== width) {
        var head = document.querySelector('#mpf,.reader-hd,.topbar,.kpa-header,.kpa-hdr,.sh-top,.cm-top,.site-header');
        var height = head ? head.offsetHeight : 0;
        dockWidth = width;
        dockTop = Math.round(Math.min(170, Math.max(8, (height || 108) + 8)));
        root.style.setProperty('--kphf-top', dockTop + 'px');
        root.setAttribute('data-kphf-mode', 'top');
      }
      /* 2027-01-02 미세 보정 — 공용 헤더(#mpf) 위에 띠가 있는 페이지(스토어 .fw-promise 등)에서는
         개집을 그 띠 아래(헤더 바로 위 모서리 +5px)에 내려 띠·지붕 겹침 0px². 헤더가 화면 밖으로
         스크롤되면 0px → 기존처럼 화면 위 5px 로 정착한다. */
      try {
        var hdr = document.querySelector('body > #mpf');
        var above = hdr ? Math.max(0, Math.round(hdr.getBoundingClientRect().top)) : 0;
        var cur = root.style.getPropertyValue('--kphf-above');
        if (cur !== above + 'px') root.style.setProperty('--kphf-above', above + 'px');
      } catch (eA) {}
      var top = dockTop;
      if (open && elPanel && !elPanel.hidden) positionPanel(top);
      var modalOn = kpModalOpen();
      try {
        var mv = modalOn ? '1' : '0';
        if (root.getAttribute('data-kphf-modal') !== mv) root.setAttribute('data-kphf-modal', mv);
        if (modalOn && open) setOpen(false);
      } catch (eM) {}
    } catch (e) {}
  }

  /* ── Wave 15.4 (#74622) — 게임 결과·승패 모달 / 구독 카드(.kp-spot) 위에서는 캡슐 숨김 ── */
  function kpModalOpen() {
    try {
      var ns = document.querySelectorAll('.result.result--modal, .roommodal-back, .kp-spot-ov, .mz-gate.on');
      for (var i = 0; i < ns.length; i++) {
        if (ns[i].getClientRects && ns[i].getClientRects().length) return true;
      }
    } catch (e) {}
    return false;
  }
  function positionPanel(top) {
    try {
      var h = 102;
      try { var c = root && root.querySelector('.kphf-cap'); if (c) { var cr = c.getBoundingClientRect(); if (cr.height > 0) h = cr.height; } } catch (e0) {}
      if (!root.dataset.lfDock && document.querySelector('body > #mpf')) top = 5;
      elPanel.style.top = Math.round((top || 8) + h + 8) + 'px';
    } catch (e) {}
  }

  function setOpen(v) {
    open = !!v;
    if (!root) return;
    root.setAttribute('data-open', open ? '1' : '0');
    elHouse.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) {
      positionPanel(parseInt(root.style.getPropertyValue('--kphf-top') || '8', 10) || 8);
      elPanel.hidden = false;
      elPanel.setAttribute('aria-label',fb('room'));updateOffer();loadSnackPanel();
      render();
      try { elPanel.classList.remove('is-in'); void elPanel.offsetWidth; elPanel.classList.add('is-in'); } catch (e) {}
    } else {
      try { elPanel.classList.remove('is-in'); } catch (e) {}
      if(elPanel.contains(document.activeElement)) elHouse.focus({preventScroll:true});
      elPanel.hidden = true;
    }
  }

  function imgPrefix(s) {
    try { if (core && core.imgPrefix) return core.imgPrefix(s); } catch (e) {}
    var b = s && s.breed;
    return ({ maltipoo: 'puppy', shiba: 'shiba', retriever: 'retriever', frenchie: 'frenchie', british: 'kitten', russianblue: 'russianblue', calico: 'calico', ragdoll: 'ragdoll' })[b] || (s && s.kind === 'kitten' ? 'kitten' : 'puppy');
  }
  function stageKey(s) {
    try {
      var now = core.nowOf(s);
      if (core.currentStage) return core.currentStage(s, now).key || 'baby';
    } catch (e) {}
    return (s && s.highestStage) || 'baby';
  }

  function render() {
    try {
      if (!root || !built) return;
      var s = null;
      try { s = core ? core.load() : null; } catch (e) {}
      stateCache = s;
      var hasPet = !!(s && s.kind);
      var stg = hasPet ? stageKey(s) : 'baby';
      var hungry = false;
      try { hungry = hasPet && core.isHungry(s, core.nowOf(s)); } catch (e2) {}
      var emo = 'happy';
      var face = ASSETS + 'head_' + (hasPet ? imgPrefix(s) : 'puppy') + '_' + stg + '_' + (hasPet ? emo : 'happy') + '.webp';
      if (stg === 'baby') face = face.replace('/head_', '/');
      if (elImg.getAttribute('src') !== face) elImg.setAttribute('src', face);
      elImg.alt = hasPet ? t('pet.alt', fb('noPet')).replace('{name}', s.name || '') : fb('noPet');
      if (elPImg.getAttribute('src') !== face) elPImg.setAttribute('src', face);
      elPImg.alt = elImg.alt;
      wagWhenAwake(face);

      var body = hasPet ? Math.max(0, Math.min(100, Math.round(+s.body || 0))) : 0;
      var mind = hasPet ? Math.max(0, Math.min(100, Math.round(+s.mind || 0))) : 0;
      setRing(body, mind);

      if (hasPet) {
        elName.textContent = s.name || fb('noPet');
        var stgT = t('stage.' + stg, '');
        elStage.textContent = stgT ? (stgT + (s.breed ? ' · ' + breedLabel(s) : '')) : (s.breed ? breedLabel(s) : '');
        elHead.hidden = false; elHead.style.display = '';
        elGuest.hidden = true; elGuest.style.display = 'none';
        elFeed.style.display = ''; elRoom.style.display = '';
        root.classList.remove('is-guest');
      } else {
        elName.textContent = fb('guestTitle');
        elStage.textContent = '';
        elHead.style.display = 'flex';
        elGuest.hidden = false; elGuest.style.display = 'block';
        elGuestT.textContent = fb('guestTitle');
        elGuestM.textContent = fb('guestMsg');
        elVisit.textContent = T('host.adoptGo', 'visit');
        elFeed.style.display = 'none'; elRoom.style.display = 'none';
        root.classList.add('is-guest');
      }

      elBodyBar.style.width = body + '%';
      elBodyVal.textContent = body + '%';
      elMindBar.style.width = mind + '%';
      elMindVal.textContent = mind + '%';

      var goal = 5, sc = hasPet ? Math.max(0, Math.min(goal, s.stampCount || 0)) : 0;
      elCount.textContent = sc + '/' + goal;
      for (var i = 0; i < elDots.length; i++) elDots[i].classList.toggle('on', i < sc);
      drawChart(hasPet ? s : null, body, mind);

      /* 지금 밥 줄 수 있는지 (오늘 이미 줬으면 완료 표시) */
      var fedToday = false;
      try { fedToday = hasPet && !core.isHungry(s, core.nowOf(s)); } catch (e3) {}
      elFeed.textContent = fedToday ? fb('fed') : T('pet.feedBtn', 'feed');
      elFeed.classList.toggle('is-done', !!fedToday);
      elFeed.setAttribute('aria-disabled', fedToday ? 'true' : 'false');

      /* 12월 25일 등 날짜 변화 반영: 60초마다 자동 render 는 상위 setInterval 에서 */
      /* 헤더 0장 복제 버튼 표시: data-kphf-mode 로 CSS 처리 */
      syncTicket();
    } catch (e4) {}
  }
  function breedLabel(s) {
    try {
      var b = core.BREEDS && core.BREEDS[s.breed || ''];
      return b && b.kind === 'kitten' ? t('pet.kindLabelKitten', '') : t('pet.kindLabelPuppy', '');
    } catch (e) { return ''; }
  }
  function setRing(body, mind) {
    try {
      var rb = root.querySelector('.kphf-ring__body'), rm = root.querySelector('.kphf-ring__mind');
      if (rb) rb.style.strokeDashoffset = String(100 - body);
      if (rm) rm.style.strokeDashoffset = String(100 - mind);
    } catch (e) {}
  }

  /* 7일 SVG 미니 그래프 — history { 'YYYY-MM-DD': [body, mind] } 최근 7개 (+오늘 현재값) */
  function drawChart(s, body, mind) {
    try {
      var W = 268, H = 64, padX = 8, padY = 7;
      var hist = (s && s.history) || {};
      var keys = Object.keys(hist).sort();
      var today = '';
      try { today = core.todayKey(core.nowOf(s || {})); } catch (e) {}
      if (today && keys.indexOf(today) < 0) {
        if (s) hist[today] = [body, mind];
        keys = Object.keys(hist).sort();
      }
      keys = keys.slice(-7);
      var n = keys.length;
      var svg = '';
      [0, 50, 100].forEach(function (v) {
        var y = (H - padY) - (v / 100) * (H - padY * 2);
        svg += '<line class="kphf-grid" x1="' + padX + '" y1="' + y.toFixed(1) + '" x2="' + (W - padX) + '" y2="' + y.toFixed(1) + '"></line>';
      });
      if (!n || !s) {
        elChart.innerHTML = svg;
        return;
      }
      var pb = [], pm = [], dots = '';
      for (var i = 0; i < n; i++) {
        var v = hist[keys[i]] || [0, 0];
        var x = n === 1 ? W / 2 : padX + i * (W - padX * 2) / (n - 1);
        var yb = (H - padY) - (Math.max(0, Math.min(100, +v[0] || 0)) / 100) * (H - padY * 2);
        var ym = (H - padY) - (Math.max(0, Math.min(100, +v[1] || 0)) / 100) * (H - padY * 2);
        pb.push(x.toFixed(1) + ',' + yb.toFixed(1));
        pm.push(x.toFixed(1) + ',' + ym.toFixed(1));
        dots += '<circle class="kphf-dot kphf-dot--body" cx="' + x.toFixed(1) + '" cy="' + yb.toFixed(1) + '" r="2.6"></circle>';
        dots += '<circle class="kphf-dot kphf-dot--mind" cx="' + x.toFixed(1) + '" cy="' + ym.toFixed(1) + '" r="2.6"></circle>';
      }
      svg += '<polyline class="kphf-line kphf-line--body" points="' + pb.join(' ') + '"></polyline>';
      svg += '<polyline class="kphf-line kphf-line--mind" points="' + pm.join(' ') + '"></polyline>';
      svg += dots;
      elChart.innerHTML = svg;
      elChart.setAttribute('data-days', String(n));
    } catch (e) {}
  }

  function tkBalance() {
    var ledger = global.KPTicketLedger;
    return {n: ledger ? ledger.total() : 0, vip: !!(ledger && ledger.authenticated() && global.KTlLoop && global.KTlLoop.isVip && global.KTlLoop.isVip())};
  }
  function ensureLedger() {
    if (global.KPTicketLedger || document.querySelector('script[src*="/ticket-loop.js"]')) return;
    var s = document.createElement('script');
    s.src = '/play/shared/ticket-loop.js?v=ka20-9c23a38b4fc7fa6b';
    s.onload = syncTicket;
    document.head.appendChild(s);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ensureLedger);
  else setTimeout(ensureLedger, 0);
  /* 2027-01-02 — 로그인 회원이면 간식 개수를 배지에 정직하게 표시하기 위해 간식 상태를 미리 불러온다 */
  function ensureSnackForMember() {
    try { if (localStorage.getItem('korenart_member_token_v1')) loadSnackPanel(); } catch (e) {}
  }
  // Start the member's snack request without waiting for unrelated deferred scripts.
  ensureSnackForMember();
  var TK_FREE = { ko: '무료', en: 'Free', ja: '無料', zh: '免費', de: 'Gratis', fr: 'Gratuit', es: 'Gratis' };
  /* 2027-01-02 — 개집(#kphFloat) 아래 배지: 비로그인=무료, 로그인=반려친구 간식 개수(먹이 전용)만 표시. 구 보상 숫자/단위 완전 제거 */
  /* 2027-01-02 — 화면 표기는 7개국 공통 컴팩트 '🦴 N' (개집 정중앙 아래 · 360px 우측 잘림 0) · aria-label/title 에 현지어 전체 문구 보존 */
  var TK_SNACK = { ko: '🦴 {N}', en: '🦴 {N}', ja: '🦴 {N}', zh: '🦴 {N}', de: '🦴 {N}', fr: '🦴 {N}', es: '🦴 {N}' };
  var TK_SNACK_WAIT = { ko: '🦴 …', en: '🦴 …', ja: '🦴 …', zh: '🦴 …', de: '🦴 …', fr: '🦴 …', es: '🦴 …' };
  var TK_SNACK_FULL = { ko: '간식 {N}개', en: '{N} treats', ja: 'おやつ {N}個', zh: '點心 {N}份', de: '{N} Leckerlis', fr: '{N} friandises', es: '{N} golosinas' };
  var TK_SNACK_FULL_WAIT = { ko: '간식', en: 'Treats', ja: 'おやつ', zh: '點心', de: 'Leckerlis', fr: 'Friandises', es: 'Golosinas' };
  function tkLabel() { return TK_FREE[LANG] || TK_FREE.en; }
  // Display only. Never supply a feed id or authorize actions from storage.
  const snackTokenKey='korenart_member_token_v1';
  const snackCacheKey='kp_snack_count_v1_'+LANG;
  let snackSession='', snackDigest=null;
  function currentSession(){
    try{return localStorage.getItem(snackTokenKey)||'';}catch(_){return '';}
  }
  function bindCount(){
    const session=currentSession();
    if(session===snackSession)return;
    snackSession=session;
    snackDigest=null;
    if(!session){
      try{localStorage.removeItem(snackCacheKey);}catch(_){}
      return;
    }
    if(!global.crypto?.subtle)return;
    const job=crypto.subtle.digest('SHA-256',new TextEncoder().encode('snack:'+LANG+':'+session))
      .then(bytes=>Array.from(new Uint8Array(bytes),v=>v.toString(16).padStart(2,'0')).join(''))
      .catch(()=>null);
    snackDigest=job;
    job.then(digest=>{
      if(job!==snackDigest || session!==currentSession())return;
      if(digest){job.key=digest;syncTicket();}
    });
  }
  function lastCount(){
    try{
      if(!snackDigest?.key || snackSession!==currentSession())return null;
      const c=JSON.parse(localStorage.getItem(snackCacheKey));
      const age=Date.now()-c.at;
      if(c.key===snackDigest.key && age>=0 && age<86400000 && Number.isSafeInteger(c.n) && c.n>=0)return c.n;
    }catch(_){}
    return null;
  }
  function rememberCount(e){
    bindCount();
    const data=e.detail;
    if(!snackDigest || data?.lang!==LANG)return;
    const job=snackDigest;
    job.then(hash=>{
      if(!hash || job!==snackDigest || snackSession!==currentSession())return;
      try{
        if(data.clear)localStorage.removeItem(snackCacheKey);
        else if(data.verified && Number.isSafeInteger(data.remaining) && data.remaining>=0)
          localStorage.setItem(snackCacheKey,JSON.stringify({key:hash,n:data.remaining,at:Date.now()}));
      }catch(_){}
      syncTicket();
    });
  }
  bindCount();
  global.addEventListener('kp:snack-state',rememberCount);
  global.addEventListener('storage',e=>{
    if(!e.key || e.key===snackTokenKey || e.key===snackCacheKey)syncTicket();
  });
  function snackCount() {
    try {
      var sn = global.KPPetSnacks;
      if (sn && typeof sn.remaining === 'function') {
        var n = sn.remaining();
        if (typeof n === 'number' && isFinite(n) && n >= 0) return Math.floor(n);
      }
    } catch (e) {}
    return null;
  }
  function syncTicket() {
    try {
      if (!elTicket) return;
      bindCount();
      var info = tkBalance();
      var logged = false;
      try { logged = !!localStorage.getItem('korenart_member_token_v1'); } catch (e0) {}
      var label, fullLabel;
      if (logged) {
        var live = snackCount(), sc = live==null ? lastCount() : live;
        label = (sc != null) ? String(TK_SNACK[LANG] || TK_SNACK.en).replace('{N}', String(sc)) : (TK_SNACK_WAIT[LANG] || TK_SNACK_WAIT.en);
        fullLabel = '🦴 ' + ((sc != null) ? String(TK_SNACK_FULL[LANG] || TK_SNACK_FULL.en).replace('{N}', String(sc)) : (TK_SNACK_FULL_WAIT[LANG] || TK_SNACK_FULL_WAIT.en));
      } else {
        label = tkLabel();
        fullLabel = label;
      }
      elTicket.classList.remove('kphf-word');
      const stale=logged && ((live==null && sc!=null) || global.KPPetSnacks?.needsRefresh?.());
      if(stale){
        const hint={ko:'최근 확인한 수량 · 눌러서 다시 확인',en:'Last count · tap to refresh',ja:'前回の個数・タップで再確認',zh:'上次確認的數量・點一下重新整理',de:'Letzter Stand · antippen zum Aktualisieren',fr:'Dernier relevé · touche pour actualiser',es:'Última consulta · toca para actualizar'};
        if(sc==null)label='🦴 ↻';
        fullLabel=(sc==null?'':fullLabel+' · ')+hint[LANG];
      }
      elTicket.toggleAttribute('data-snack-stale',!!stale);
      if (elTicket.textContent !== label) elTicket.textContent = label;
      elTicket.classList.toggle('is-vip', !!info.vip);
      elTicket.setAttribute('aria-label', fullLabel);
      elTicket.setAttribute('title', fullLabel);
      elTicket.setAttribute('data-snack-n', logged && sc!=null ? String(sc) : '');
      elTicket.removeAttribute('data-ticket-n');
    } catch (e) {}
  }
  global.addEventListener('kp:snack-state', syncTicket);

  function doFeed() {
    try {
      if (!core) return;
      var s = core.load();
      if (!s || !s.kind) return;
      var res = core.feed(s);
      if (res && res.ok) {
        if (global.kpPetVoice) global.kpPetVoice('thanks');
        try { if (global.korenPetBubble && typeof global.korenPetBubble.say === 'function') global.korenPetBubble.say((res.full && res.full.full) ? 'pet_full' : 'pet_feed'); } catch (e1) {}
        try {
          global.dispatchEvent(new CustomEvent('korenpet:react', { detail: { event: 'pet_feed', result: res, ms: 1500 } }));
        } catch (e2) {}
        try { if (core.toast && res.full && res.full.full) core.toast(core.fullToast(s.name || ''), 1800); } catch (e3) {}
        render();
      } else if (res && res.reason === 'already') {
        try { if (core.toast) core.toast(T('pet.bubbleFedIdle', 'fed'), 1500); } catch (e4) {}
        render();
      }
    } catch (e) {}
  }

  /* ---- 공개 API ---- */
  function getHouseAnchorEl() { return elHouse || null; }
  function getHouseAnchorRect() {
    try {
      var el = getHouseAnchorEl();
      if (!el) return null;
      var r = el.getBoundingClientRect();
      return { x: r.x, y: r.y, left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height };
    } catch (e) { return null; }
  }

  function boot() {
    if (built) return;
    build();
    // These pages do not use the shared navigation loader.
    if (/^\/(community|pet)\//.test(location.pathname) && !global.korenPetBubble && !document.getElementById('kpb-js')) {
      if (!document.getElementById('kpb-css')) {
        var css = document.createElement('link');
        css.id = 'kpb-css';
        css.rel = 'stylesheet';
        css.href = '/pet/shared/pet-event-bubble.css?v=20270102u3';
        document.head.appendChild(css);
      }
      var js = document.createElement('script');
      js.id = 'kpb-js';
      js.src = '/pet/shared/pet-event-bubble.js?v=r26c1';
      document.head.appendChild(js);
    }
    /* pet-core 가 이미 window.korenPet 을 만들었으므로 그 객체에 getHouseAnchorRect 를 얹는다 */
    try {
      if (!global.korenPet) global.korenPet = {};
      global.korenPet.getHouseAnchorRect = getHouseAnchorRect;
      global.korenPet.getHouseAnchorEl = getHouseAnchorEl;
    } catch (e) {}
    try { global.addEventListener('korenpet:state', function () { try { if (global.korenPet) { global.korenPet.getHouseAnchorRect = getHouseAnchorRect; global.korenPet.getHouseAnchorEl = getHouseAnchorEl; } } catch (eA) {} }); } catch (eB) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  /* script defer 실행 시점에 pet-core 가 뒤에 로드될 수도 있어 한 번 더 */
  setTimeout(boot, 300);
  setTimeout(function () { try { if (global.korenPet) { global.korenPet.getHouseAnchorRect = getHouseAnchorRect; global.korenPet.getHouseAnchorEl = getHouseAnchorEl; } } catch (e) {} layout(); render(); }, 900);

  global.korenPetHouse = {
    version: 'wave14-1-73300',
    lang: LANG,
    open: function () { setOpen(true); },
    close: function () { setOpen(false); },
    toggle: function () { setOpen(!open); },
    isOpen: function () { return !!open; },
    refresh: render,
    layout: layout,
    getHouseAnchorRect: getHouseAnchorRect,
    getHouseAnchorEl: getHouseAnchorEl,
    getState: function () { return stateCache; }
  };
})(window);


/* ═══════════ Wave 15.1 #73548 · W151-CACHE-REFRESH — 구버전 캐시 자동 정리 + 새 SW 인계 시 1회 자동 새로고침 ═══════════
   페이지를 여는 순간 localStorage.kp_app_ver ≠ 현재 버전이면:
     ① Cache Storage 구버전(새 CACHE w17 표식 이외) 전부 삭제
     ② 구버전 테스트 잔여 플래그(구 unlock 키) 1회 정리 (서버 실구독·실구매자 = member 계정에 권한 있으면 보존)
     ③ kp_app_ver = 현재 버전 기록
   · 로그인 토큰(korenart_member_token_v1)·반려친구·독서 진행·게임머니 등 localStorage 사용자 데이터는 절대 건드리지 않는다.
   · controllerchange(새 SW 인계) → sessionStorage 1회 가드로 자동 새로고침 1회 (무한 루프 0, 게임 대국 중이면 보류) */
(function (g) {
  'use strict';
  try {
    if (g.__kpW151CacheRefresh) return;
    g.__kpW151CacheRefresh = 1;
    var APP_VER = '20270102u3';
    var K_VER = 'kp_app_ver';
    var prev = '';
    try { prev = g.localStorage.getItem(K_VER) || ''; } catch (e0) {}
    function serverEntitled() {
      try {
        var m = null;
        try { var st = (g.KorenartMember && g.KorenartMember.getState) ? g.KorenartMember.getState() : null; m = st && st.member; } catch (e1) {}
        if (!m) { try { m = JSON.parse(g.localStorage.getItem('korenart_member_v1') || 'null'); } catch (e2) {} }
        if (!m) return false;
        if (m.ad_free === true) return true;
        if (m.ad_free !== false && m.ad_free_until && Date.parse(m.ad_free_until) > Date.now()) return true;
        if (m.owned_slugs && m.owned_slugs.length) return true;
        if (m.unlocked_slugs && m.unlocked_slugs.length) return true;
        return false;
      } catch (e) { return false; }
    }
    if (prev !== APP_VER) {
      var UK0 = 'korenart_' + 'unlock' + '_v1';
      try { if (!serverEntitled() && g.localStorage.getItem(UK0) === '1') { g.localStorage.removeItem(UK0); } } catch (e5) {}
      try { g.localStorage.setItem(K_VER, APP_VER); } catch (e6) {}
    }
    if (g.navigator && 'serviceWorker' in g.navigator && g.navigator.serviceWorker.addEventListener) {
      /* Wave 15.4 (#75113) — 스크롤 중/열람 중 강제 새로고침 전면 금지: 보류 플래그만 단일 키(kp_sw_reload_pending)로 저장.
         core.t5.js 와 같은 키를 쓴다(2중 새로고침 0). 자동 location.reload() 는 여기서 하지 않는다. */
      g.navigator.serviceWorker.addEventListener('controllerchange', function () {
        try {
          g.sessionStorage.setItem('kp_sw_reload_pending', '1');
          try { g.sessionStorage.removeItem('kp_sw_reloaded_ver'); g.sessionStorage.removeItem('kp_sw_reloaded_at'); } catch (e7a) {}
        } catch (e7) {}
      });
    }
  } catch (e) {}
})(window);

(function () {
  'use strict';
  // Returning to an already open tab must not interrupt a game, form or reading session.
  if (window.top !== window || !/^\/(?:store|play(?:\/fortune)?|shop|pet|community)\/(?:ko|en|ja|zh|de|fr|es)\/(?:index\.html)?$/.test(location.pathname)) return;
  var changed = false, checking = false, last = 0, input = false;
  var opened = Date.now();
  function active() {
    if (input || document.hidden || window.scrollY > 32 || location.search || location.hash || document.fullscreenElement) return true;
    if (document.body.matches('.playing,.detail-open,.game-open,.modal-open') ||
        document.querySelector('dialog[open],#mpf-auth-ov,#kpb-intro,.playing,video:not([paused]),[contenteditable=true]:focus')) return true;
    if (document.activeElement && /INPUT|TEXTAREA|SELECT|IFRAME/.test(document.activeElement.tagName)) return true;
    var layers = document.querySelectorAll('[role=dialog],.mpf-modal,.kphf-panel,.roommodal,.gate,.km-overlay');
    for (var i=0;i<layers.length;i++) if (layers[i].getClientRects().length && getComputedStyle(layers[i]).visibility !== 'hidden') return true;
    return false;
  }
  function apply() {
    if (!changed || active() || navigator.onLine === false) return;
    try {
      var key = 'kp_last_refresh_v1';
      if (Date.now() - Number(sessionStorage.getItem(key) || 0) < 120000) return;
      sessionStorage.setItem(key,String(Date.now()));
    } catch (_) { return; }
    changed = false;
    location.reload();
  }
  function check() {
    if (document.hidden || checking || navigator.onLine === false || !window.fetch) return;
    if (changed) { apply(); return; }
    var now = Date.now();
    if (now-last < 30000) return;
    last = now;
    checking = true;
    fetch('/sw.js', {method:'HEAD', cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'}).then(function (r) {
      if (!r.ok || r.redirected) return;
      var stamp = Date.parse(r.headers.get('Last-Modified')), server = Date.parse(r.headers.get('Date'));
      if (isFinite(stamp) && isFinite(server) && server >= stamp && now-opened > server-stamp+60000) {
        changed = true;
        apply();
      }
    }).catch(function () {}).then(function () { checking=false; });
  }
  document.addEventListener('input',function (e) { if (e.isTrusted) input = true; },true);
  document.addEventListener('visibilitychange',function () { if (!document.hidden) check(); });
  window.addEventListener('online',check);
  window.addEventListener('pageshow',function (e) { if (e.persisted) check(); });
  window.addEventListener('focus',function () { if (Date.now()-opened>60000) check(); });
  window.setInterval(function () { if (!document.hidden && !active()) check(); },300000);
})();
;(function (w, d) {
  'use strict';
  if (d.getElementById('kp-life-gestures') || !w.PointerEvent) return;
  var css=d.createElement('style');
  css.id='kp-life-gestures';
  css.textContent=[
    "html body:not(.playing):not(.detail-open):has(#kphFloat) > #mpf{position:sticky!important;top:0!important;z-index:90!important;box-sizing:border-box!important;min-height:112px;padding-right:calc(68px + env(safe-area-inset-right,0px))!important;background:#fff!important}",
    "html body:not(.playing):not(.detail-open):has(> #mpf) #kphFloat.kphf:not([data-lf-dock]){top:calc(5px + var(--kphf-above, 0px))!important}",
    "html:has(body > #mpf):has(#kphFloat){scroll-padding-top:var(--kp-dock-height,112px)}",
    "body:has(> #mpf):has(#kphFloat) #maintabs{top:var(--kp-dock-height,112px)!important}",
    "@media(max-width:800px){html body:has(#kphFloat) > #mpf .mpf-brand{min-width:0!important;flex:1 1 auto!important;max-width:108px!important}html body:has(#kphFloat) > #mpf .mpf-kp,html body:has(#kphFloat) > #mpf .mpf-brand img{width:100%!important;min-width:0!important;height:auto!important}html body:has(#kphFloat) > #mpf .mpf-right{flex-shrink:0!important}html body:has(#kphFloat) > #mpf .kptabs__track a{font-size:clamp(13px,3.5vw,16px)!important;padding-inline:1px!important;white-space:normal!important;overflow-wrap:anywhere;line-height:1.1!important}}",
    "@media(max-width:375px){html body:has(#kphFloat) > #mpf :is(.mpf-ubtn,.mpf-langm__btn){padding-inline:2px!important;font-size:12px!important;min-width:40px!important;max-width:58px!important;overflow-wrap:anywhere!important;white-space:normal!important;line-height:1.1!important}}",
    'html body:has(#kphFloat) > .kpa-header{box-sizing:border-box;min-height:112px!important;padding-right:calc(76px + env(safe-area-inset-right,0px))!important}',
    'html body:has(> .kpa-header) #kphFloat.kphf:not([data-lf-dock]){top:max(9px,env(safe-area-inset-top,0px))!important}',
    'html body #kphFloat.kphf:not([data-lf-dock]) .kphf-cap{width:52px!important;overflow:visible!important}',
    'html body #kphFloat.kphf:not([data-lf-dock]) .kphf-ticket{max-width:none!important;height:auto!important;min-height:44px!important;padding:0 8px!important;font-size:15px!important;line-height:1!important;white-space:nowrap!important;overflow-wrap:normal!important;word-break:keep-all!important;box-sizing:border-box!important;justify-content:center!important}',
    '#kphFloat{--lf-safe-l:env(safe-area-inset-left,0px);--lf-safe-t:env(safe-area-inset-top,0px);--lf-safe-r:env(safe-area-inset-right,0px);--lf-safe-b:env(safe-area-inset-bottom,0px)}',
    '#kphFloat:not([data-life=sleep],[data-life-yield],[data-open="1"]) .kphf-house{touch-action:none;-webkit-touch-callout:none;user-select:none;-webkit-user-select:none}',
    '#kphFloat .kphf-house img{-webkit-user-drag:none}',
    'html body #kphFloat.kphf[data-lf-dock]{position:fixed!important;left:var(--lf-x)!important;top:var(--lf-y)!important;right:auto!important;bottom:auto!important;transition:none!important}',
    '@media(max-width:760px){html body:has(#kphFloat.kphf[data-lf-dock="left"]) :is(#recent-favs .rfs__box,#my-shortcuts .ms__box){padding-left:72px!important;padding-right:12px!important}}',
    '#kphFloat[data-lf-dock=move] .kphf-house{cursor:grabbing}',
    'html body #kphFloat.kphf[data-lf-dock] .kphf-panel{left:var(--lf-px)!important;right:auto!important;top:var(--lf-pt)!important;bottom:var(--lf-pb)!important;max-height:var(--lf-ph)!important;width:var(--lf-pw)!important;overflow:auto;overscroll-behavior:contain;transform-origin:var(--lf-origin) center}',
    'html body #kphFloat.kphf[data-lf-dock] .kphf-panel.is-in{transform:none!important}'
  ].join('');
  (d.head||d.documentElement).appendChild(css);
  var active=null,dock=null,hover=null,eat=null,observer=null,checkTimer=0;
  var houseSel='#kphFloat .kphf-house';
  var adverts='iframe,ins.adsbygoogle,[data-ad-slot],[data-kp-book-mid],[data-mz-ad],.kp-inline,.kp-spot,.mz-freead,.sh-ad,.kpa-ad,.ad-slot,.vipstrip,.aistrip,#adfree-sub,[data-keepbar]';
  var blocked='a[href],button,input,select,textarea,label,summary,video,audio[controls],canvas,[role="button"],[role="link"],[role="menu"],[aria-haspopup],[contenteditable="true"],header,nav,#mpf,#maintabs,.reader-hd,.topbar,.pagetop,.cm-top,.sh-top,.km-nav,#gameview,.gv-board,.game-board,.mpf-lang__menu,.mpf-langm__menu,.toc.open,.dropdown.open,'+adverts;
  function allowed() {
    var a=w.KPLife;
    return !d.hidden && !!a && typeof a.canPlay==='function' && a.canPlay() && !d.body.matches('.playing,.detail-open');
  }
  function clamp(v,l,r){return Math.max(l,Math.min(r,v));}
  function frame(root) {
    var vv=w.visualViewport, s=w.getComputedStyle(root);
    function edge(k){return (parseFloat(s.getPropertyValue('--lf-safe-'+k))||0)+9;}
    var x=vv?vv.offsetLeft:0, y=vv?vv.offsetTop:0;
    return {l:x+edge('l'),t:y+edge('t'),r:x+(vv?vv.width:d.documentElement.clientWidth)-edge('r'),b:y+(vv?vv.height:w.innerHeight)-edge('b')};
  }
  function put(root,key,n){root.style.setProperty('--lf-'+key,typeof n==='number'?Math.round(n)+'px':n);}
  function place(root,x,y,key) {
    put(root,'x',x);put(root,'y',y);
    if(root.dataset.lfDock!==key)root.dataset.lfDock=key;
  }
  function panel(root,v,r) {
    var width=Math.min(320,v.r-v.l);
    var right=r.left+r.width/2>(v.r+v.l)/2;
    var above=r.top-v.t-8,below=v.b-r.bottom-8;
    var lower=below>=above,small=Math.max(above,below)<175;
    put(root,'px',right?v.r-width:v.l);
    put(root,'pw',width);
    put(root,'pt',small?v.t:lower?r.bottom+8:'auto');
    put(root,'pb',small||lower?'auto':w.innerHeight-r.top+8);
    put(root,'ph',small?v.b-v.t:Math.max(above,below));
    put(root,'origin',right?'right':'left');
  }
  function obstacles(root,v) {
    var area=[];
    if (d.querySelector('.mz-top,#kn-top,#toTop,#kn-btt')) {
      area.push({l:v.r-66,r:v.r+9,t:v.b-72,b:v.b+9});
    }
    d.querySelectorAll(blocked).forEach(function(n){
      if(root.contains(n)||n.closest('#kpb-intro,#kpb-layer'))return;
      var r=n.getBoundingClientRect();
      if(!r.width||!r.height||r.bottom<0||r.top>v.b+24||r.left>v.r+24||r.right<0)return;
      var style=w.getComputedStyle(n);
      if(style.visibility==='hidden'||style.display==='none'||style.opacity==='0'&&style.pointerEvents==='none')return;
      var gap=n.matches(adverts)?24:5;
      area.push({l:r.left-gap,r:r.right+gap,t:r.top-gap,b:r.bottom+gap});
    });
    return area;
  }
  function safe(x,y,r,area) {
    return !area.some(function(o){return x+r.width>o.l&&x<o.r&&y+r.height>o.t&&y<o.b;});
  }
  function reset(root) {
    if(!root)return;
    delete root.dataset.lfDock;
    ['x','y','px','pw','pt','pb','ph','origin'].forEach(function(k){root.style.removeProperty('--lf-'+k);});
  }
  function inspect() {
    checkTimer=0;
    if(active||d.hidden)return;
    var root=d.getElementById('kphFloat');
    if(!root)return;
    if(root!==dock)watch(root);
    var cap=root.querySelector('.kphf-cap');
    if(!cap)return;
    var v=frame(root),r=cap.getBoundingClientRect(),side=root.dataset.lfDock;
    if(!r.width||!r.height)return;
    if(side==='left'||side==='right'){
      var x=side==='left'?v.l:v.r-r.width;
      var y=clamp(r.top,v.t,v.b-r.height);
      if(Math.abs(x-r.left)>1||Math.abs(y-r.top)>1){
        place(root,x,y,side);
        r=cap.getBoundingClientRect();
      }
      panel(root,v,r);
    }
    if(root.dataset.open==='1')return;
    if(root.hasAttribute('data-life-yield'))return;
    var outside=r.left<v.l-1||r.right>v.r+1||r.top<v.t-1||r.bottom>v.b+1;
    // The header has a dedicated right column. Never scan scrolling content underneath it.
    var head=d.querySelector('body > #mpf');
    if(head && head.offsetHeight){
      var h=head.offsetHeight+'px';
      if(d.documentElement.style.getPropertyValue('--kp-dock-height')!==h)
        d.documentElement.style.setProperty('--kp-dock-height',h);
      if(side && outside)reset(root);
      return;
    }
    // Keep a stable viewport anchor on pages without the shared header too.
    // Scrolling buttons must not trigger another landing. land() still checks
    // all interactive elements when the user explicitly moves the house.
    if(side || !outside)return;
    place(root,v.r-r.width,clamp(r.top,v.t,v.b-r.height),'right');
    panel(root,v,cap.getBoundingClientRect());
  }
  function queueCheck(){
    if(!checkTimer&&!d.hidden)checkTimer=w.requestAnimationFrame(inspect);
  }
  function watch(root) {
    if(dock===root)return;
    dock=root;
    if(!w.MutationObserver)return;
    if(!observer)observer=new MutationObserver(function(list){
      if(dock&&list.some(function(m){return !dock.contains(m.target)||m.target===dock;}))queueCheck();
    });
    observer.observe(d.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','aria-expanded','open','data-open','data-kphf-modal','data-life','data-life-yield','class']});
  }
  function land(root) {
    var r=root.querySelector('.kphf-cap').getBoundingClientRect(),v=frame(root);
    if(!r.width||!r.height||v.r-v.l<r.width||v.b-v.t<r.height){reset(root);return;}
    var area=obstacles(root,v), best=null;
    [v.l,v.r-r.width].forEach(function(left,i){
      var x=Math.round(left);
      [v.t,v.b-r.height].forEach(function(top,j){
        var dir=j?-1:1, range=Math.min(228,(v.b-v.t-r.height)*.38);
        for(var dist=0;dist<=range;dist+=6){
          var y=Math.round(top+dir*dist);
          if(!safe(x,y,r,area))continue;
          var rank=Math.hypot(x-r.left,y-r.top)+dist*.32+(i===(r.left+r.width/2>(v.l+v.r)/2?1:0)?0:v.b);
          if(!best||rank<best.rank)best={x:x,y:y,rank:rank,side:i?'right':'left'};
          break;
        }
      });
    });
    if(!best){
      reset(root);
      queueCheck();
      return;
    }
    place(root,best.x,best.y,best.side);
    panel(root,v,root.querySelector('.kphf-cap').getBoundingClientRect());
    watch(root);queueCheck();
  }
  function point(e){return {x:e.clientX,y:e.clientY};}
  function trace(p){return {start:p,edge:p,axis:'',sign:0,turns:0,time:Date.now()};}
  function stroke(t,p) {
    var dx=p.x-t.start.x,dy=p.y-t.start.y;
    if(!t.axis){
      if(Math.max(Math.abs(dx),Math.abs(dy))<9)return false;
      t.axis=Math.abs(dx)>=Math.abs(dy)?'x':'y';
      t.sign=Math.sign(p[t.axis]-t.start[t.axis]);t.edge=p;return false;
    }
    var travel=(p[t.axis]-t.edge[t.axis])*t.sign;
    if(travel>0)t.edge=p;
    else if(travel<=-9){t.turns++;t.sign*=-1;t.edge=p;}
    return t.turns>=2;
  }
  function suppress(a){eat={el:a.el,until:Date.now()+700};}
  function complete(a,cancel) {
    if(!a||a!==active)return;
    active=null;clearTimeout(a.hold);
    if(a.dragging){
      if(cancel||!allowed()){
        if(a.origin)place(a.root,a.box.left,a.box.top,a.origin);else reset(a.root);
      }else land(a.root);
      w.KPLife.drag(false);
    }
    if(a.moved||a.stroked||cancel)suppress(a);
    try{if(a.el.hasPointerCapture(a.id))a.el.releasePointerCapture(a.id);}catch(_){}
    queueCheck();
  }
  function touch(a) {
    if(a!==active||!allowed()){complete(a,true);return;}
    clearTimeout(a.hold);a.stroked=true;
    if(a.dragging){
      a.dragging=false;
      if(a.origin){place(a.root,a.box.left,a.box.top,a.origin);watch(a.root);}else reset(a.root);
      w.KPLife.drag(false);
    }
    if(allowed())w.KPLife.pet();
  }
  d.addEventListener('pointerdown',function(e){
    hover=null;eat=null;
    if(active){complete(active,true);return;}
    var el=e.target.closest&&e.target.closest(houseSel);
    if(!el||e.button!==0||!e.isPrimary||el.getAttribute('aria-expanded')==='true'||!allowed())return;
    var root=el.closest('#kphFloat'),p=point(e);
    var a=active={id:e.pointerId,el:el,root:root,start:p,trace:trace(p),origin:root.dataset.lfDock,box:root.querySelector('.kphf-cap').getBoundingClientRect(),v:frame(root)};
    a.hold=setTimeout(function(){if(active===a&&!a.moved)touch(a);},600);
  },true);
  d.addEventListener('pointermove',function(e){
    var a=active,p=point(e);
    if(!a){
      if(e.pointerType!=='mouse'||e.buttons)return;
      var el=e.target.closest&&e.target.closest(houseSel);
      if(!el||el.getAttribute('aria-expanded')==='true'||!allowed()){hover=null;return;}
      if(!hover||Date.now()-hover.time>1200)hover=trace(p);
      else if(stroke(hover,p)){hover=null;w.KPLife.pet();}
      return;
    }
    if(e.pointerId!==a.id||a.stroked)return;
    if(!allowed()){complete(a,true);return;}
    var dx=p.x-a.start.x,dy=p.y-a.start.y,dist=Math.hypot(dx,dy);
    if(dist>=8){a.moved=true;clearTimeout(a.hold);}
    if(dist>32||Date.now()-a.trace.time>1250)a.far=true;
    if(!a.far&&stroke(a.trace,p)){touch(a);return;}
    if(!a.dragging&&dist<11)return;
    if(!a.dragging){
      a.dragging=true;reset(a.root);w.KPLife.drag(true);
      try{a.el.setPointerCapture(e.pointerId);}catch(_){}
    }
    var v=a.v,b=a.box;
    place(a.root,clamp(b.left+dx,v.l,v.r-b.width),clamp(b.top+dy,v.t,v.b-b.height),'move');
  },{capture:true,passive:true});
  function end(e){if(active&&e.pointerId===active.id&&(e.type!=='lostpointercapture'||e.target===active.el))complete(active,e.type!=='pointerup');}
  ['pointerup','pointercancel','lostpointercapture'].forEach(function(name){d.addEventListener(name,end,true);});
  w.addEventListener('click',function(e){
    if(e.detail&&eat&&Date.now()<eat.until&&eat.el.contains(e.target)){eat=null;e.preventDefault();e.stopImmediatePropagation();}
  },true);
  ['dragstart','contextmenu'].forEach(function(name){
    d.addEventListener(name,function(e){if(active&&active.el.contains(e.target))e.preventDefault();},true);
  });
  function cancel(){hover=null;complete(active,true);queueCheck();}
  w.addEventListener('blur',function(){complete(active,true);});
  w.addEventListener('pagehide',cancel);
  d.addEventListener('visibilitychange',function(){if(d.hidden)cancel();});
  w.addEventListener('resize',cancel,{passive:true});
  function onScroll(e){
    if(e&&e.target!==d&&e.target!==w&&e.target.closest&&e.target.closest('#kphFloat'))return;
    queueCheck();
  }
  w.addEventListener('kplife:tick',queueCheck);
  w.addEventListener('pageshow',queueCheck);
  d.addEventListener('visibilitychange',queueCheck);
  d.addEventListener('DOMContentLoaded',queueCheck,{once:true});
  queueCheck();
  w.addEventListener('scroll',onScroll,{capture:true,passive:true});
  w.addEventListener('load',queueCheck);
  w.addEventListener('resize',queueCheck,{passive:true});
  d.addEventListener('click',queueCheck,true);
  d.addEventListener('transitionend',queueCheck,true);
  if(w.visualViewport){
    w.visualViewport.addEventListener('resize',cancel,{passive:true});
    w.visualViewport.addEventListener('scroll',queueCheck,{passive:true});
  }
})(window,document);


;(function(w,d){
  'use strict';
  if(d.getElementById('kp-pack-style'))return;
  var style=d.createElement('style');
  style.id='kp-pack-style';
  style.textContent='html body [data-kp-pack]{box-sizing:border-box;display:block;max-width:100%;min-width:0;width:100%;grid-column:1/-1;flex:none;clear:both;white-space:normal;text-align:start;margin:10px 0;overflow-wrap:anywhere}html body [data-kp-pack]>.kps-offer{max-width:100%;box-sizing:border-box}';
  (d.head||d.documentElement).appendChild(style);
  var marker='[data-kp-pack]';
  var interest='#km-member-app,.km-credit-card,#kp-vip-banner,.vipstrip,#adfree-sub,.kp-spot,.kp-spot__list,.kp-spot__fine,.ksm-dialog,.ksm-feats,[data-ksm="manage-info"],.ktl-box,[data-ktl-sub],[data-ktl-vipnote],.adfree__row';
  function langOf(node){
    var raw=(node.closest('[lang]')||d.documentElement).lang||'';
    if(node.closest('.ksm-dialog')){
      try{raw=w.KORENART_SUB_MODAL.getState().lang||raw;}catch(_){}
    }
    var lang=raw.toLowerCase().split('-')[0];
    if(/^(ko|en|ja|zh|de|fr|es)$/.test(lang))return lang;
    var m=location.pathname.match(/\/(ko|en|ja|zh|de|fr|es)(?:\/|$)/i);
    return m?m[1].toLowerCase():'en';
  }
  function vipNow(){
    if(w.KPPetSnacks && w.KPPetSnacks.units){
      const n=w.KPPetSnacks.units();
      if(n===10||n===20)return n===20;
    }
    try{
      var ledger=w.KTlLoop;
      if(ledger&&typeof ledger.isLoggedIn==='function'&&!ledger.isLoggedIn())return false;
      var state,member,account=w.KorenartMember;
      if(account&&typeof account.getState==='function'){
        state=account.getState();
        if(!state||state.loggedIn!==true)return false;
        member=state.member;
      } else {
        state=w.KORENART_SUB_MODAL&&w.KORENART_SUB_MODAL.getState();
        if(!state||!state.token||state.subscribed!==true)return false;
        member=state.member;
      }
      if(!member||member.ad_free!==true||!(Date.parse(member.ad_free_until)>Date.now()))return false;
      var status=String(member.sub_status||'').toLowerCase().trim();
      var plan=String(member.sub_plan||'').trim();
      return /^active$/.test(status)&&!!plan&&!/trial|one[_ -]?time|체험|단건/i.test(plan);
    }catch(_){return false;}
  }
  w.KPSnackVip=vipNow;
  function offer(anchor,lang){
    var dialog=anchor.closest('.ksm-dialog');
    if(dialog){
      var plan=dialog.querySelector('[data-ksm="plan-monthly"]')||dialog.querySelector('[data-ksm="manage-info"]');
      if(plan){
        plan.setAttribute('tabindex','-1');
        plan.focus({preventScroll:true});
        plan.scrollIntoView({block:'center',behavior:'instant'});
      }
      return;
    }
    if(anchor.closest('.kp-spot-ov')&&w.KPV15Spotlight)w.KPV15Spotlight.close();
    if(anchor.closest('#ktl-modal')&&w.KTlLoop)w.KTlLoop.closeModal();
    try{
      if(w.KORENART_SUB_MODAL&&typeof w.KORENART_SUB_MODAL.open==='function'){
        w.KORENART_SUB_MODAL.open();return;
      }
    }catch(_){}
    location.assign('/store/'+lang+'/#adfree-sub');
  }
  function render(){
    if(typeof w.KPSnackCard!=='function'||/^\/pet\//.test(location.pathname))return;
    var anchors=new Map(),vip=vipNow();
    function after(node,key){
      if(!node||!node.parentElement||node.closest('#kp-snacks,.kphf-panel,button,a,[data-kp-pack]'))return;
      var lang=langOf(node);
      anchors.set(node,{key:key,lang:lang,stamp:key+'-'+lang+'-'+Number(vip)});
    }
    if(!w.GAMEOK_APP_MODE&&d.documentElement.getAttribute('data-app-mode')!=='store'){
      var account=d.querySelector('#km-member-app .km-credit-card');
      var banner=d.querySelector('#kp-vip-banner .vipstrip[data-vip-sub],#kp-vip-banner .vipstrip[data-vip-badge]');
      var store=d.querySelector('#adfree-sub > p');
      var spot=d.querySelector('.kp-spot[data-kp-spot="store"] .kp-spot__fine')||d.querySelector('.kp-spot[data-kp-spot="store"] .kp-spot__list');
      if(account)after(account,'account');
      else if(banner)after(banner,'hub');
      else if(spot)after(spot,'store');
      else if(store)after(store,'store');
      else if(!d.querySelector('[data-kp-spot="play"]'))after(d.querySelector('section.adfree .adfree__row'),'pass');
      d.querySelectorAll('.kp-spot').forEach(function(card){
        if(!card.closest('[role=dialog]')&&(account||banner||store||spot))return;
        after(card.querySelector('.kp-spot__fine')||card.querySelector('.kp-spot__list'),'spot');
      });
      d.querySelectorAll('.ksm-dialog').forEach(function(dialog){
        var view=dialog.getAttribute('data-view');
        if(view==='unsub'||view==='buy')after(dialog.querySelector('[data-ksm="body"] .ksm-feats'),'plans');
        if(view==='manage')after(dialog.querySelector('[data-ksm="manage-info"]'),'manage');
      });
      d.querySelectorAll('#ktl-modal .ktl-box').forEach(function(box){
        var button=box.querySelector('[data-ktl-sub]');
        after(box.querySelector('[data-ktl-vipnote]')||(button&&button.closest('.ktl-row')),'passes');
      });
    }
    d.querySelectorAll(marker).forEach(function(item){
      var prior=item.previousElementSibling,slot=anchors.get(prior);
      if(slot&&item.dataset.kpPack===slot.stamp)anchors.delete(prior);
      else item.remove();
    });
    anchors.forEach(function(slot,node){
      var box=d.createElement('div');
      box.dataset.kpPack=slot.stamp;
      var card=w.KPSnackCard(slot.lang,{vip:vip,available:true,onSubscribe:function(){offer(node,slot.lang);}});
      if(!card)return;
      box.appendChild(card);
      node.after(box);
    });
  }
  var pending=false;
  function request(){
    if(pending)return;
    pending=true;
    queueMicrotask(function(){pending=false;render();});
  }
  function start(){
    render();
    if(!w.MutationObserver)return;
    var obs=new MutationObserver(function(list){
      for(var m of list){
        if(m.type==='attributes'){request();return;}
        for(var nodes of [m.addedNodes,m.removedNodes])for(var n of nodes){
          if(n.nodeType===1&&!n.matches(marker)&&(n.matches(interest)||n.querySelector(interest))){request();return;}
        }
      }
    });
    obs.observe(d.body,{childList:true,subtree:true,attributes:true,attributeFilter:['data-view']});
    obs.observe(d.documentElement,{attributes:true,attributeFilter:['lang']});
    ['kp:snack-plan','km:member','kp:tickets-changed','ksm:open','ksm:close'].forEach(function(name){d.addEventListener(name,request);});
    w.addEventListener('pageshow',request);
  }
  if(d.body)start();else d.addEventListener('DOMContentLoaded',start,{once:true});
})(window,document);


;(function init(d){
'use strict';
if(!d.documentElement){d.addEventListener('DOMContentLoaded',function(){init(d);},{once:true});return;}
var lang=(d.documentElement.lang||'ko').toLowerCase().split('-')[0];
var catalog={
 ko:["구독 혜택","구독 중","","책·웹툰 무제한 웹 열람","PDF·EPUB · 월 1권 · 연 13권(즉시 1권 + 매달 1권)",
"내 것도 보고 가족 것도 보고 — AI 정밀 상담과 사주 A4 인쇄는 유료 이용 또는 구독으로 제공해요.",
"사주 A4 인쇄 무제한 · 반려친구 간식 보너스","","","","간식팩 별도 구매 시 10개 → 20개","","","","내 것도 보고 가족 것도 보고"],
 en:["Plan benefits","Subscribed","","Unlimited online reading of books and webtoons","PDF·EPUB · 1 book per month · 13 books per year (1 immediately + 1 each month)",
"For you and your family — In-depth AI consultations and A4 birth chart prints require payment or a subscription.",
"Unlimited A4 birth chart prints · Bonus pet treats","","","","20 treats instead of 10 per separately purchased pack","Annual extras","13 books per year (1 immediately + 1 each month)","All monthly benefits all year","For you and your family"],
 ja:["購読特典","購読中","","電子書籍・ウェブトゥーンが読み放題","PDF·EPUB · 月1冊 · 年13冊（登録時に1冊＋毎月1冊）",
"自分の分も家族の分も — AIの詳しい相談と四柱推命のA4印刷は、有料または定期購読で利用できます。",
"四柱推命のA4印刷は回数無制限・ペットのおやつ特典","","","","別売りのおやつが10個から20個に倍増","年間プランの追加特典","年13冊（登録時に1冊＋毎月1冊）","月額の特典を1年間ずっと","自分の分も家族の分も"],
 zh:["訂閱權益","已訂閱","","電子書、網漫線上無限閱讀","PDF·EPUB · 每月 1 本 · 每年 13 本（立即 1 本＋每月 1 本）",
"自己的和家人的都能看 — AI 深度諮詢與八字命盤 A4 列印須付費或訂閱。",
"八字命盤 A4 列印不限次數・寵物點心加贈","","","","另購點心包由 10 份加倍為 20 份","年繳加碼","每年 13 本（立即 1 本＋每月 1 本）","月繳權益一整年","自己的和家人的都能看"],
 de:["Abo-Vorteile","Abo aktiv","","Bücher und Webtoons unbegrenzt online lesen","PDF·EPUB · 1 Buch pro Monat · 13 Bücher pro Jahr (1 sofort + 1 pro Monat)",
"Für dich und deine Familie — Für ausführliche KI-Beratungen und A4-Horoskopausdrucke brauchst du einen Einzelkauf oder ein Abo.",
"Unbegrenzte A4-Horoskopausdrucke · Extra-Leckerlis für dein Tier","","","","20 statt 10 Leckerlis pro separat gekauftem Paket","Zusätzlich im Jahresabo","13 Bücher pro Jahr (1 sofort + 1 pro Monat)","Alle Monatsvorteile ein ganzes Jahr","Für dich und deine Familie"],
 fr:["Avantages de l’abonnement","Abonnement actif","","Livres et webtoons en lecture illimitée en ligne","PDF·EPUB · 1 livre par mois · 13 livres par an (1 dès l’inscription + 1 par mois)",
"Pour vous et votre famille — Les consultations approfondies par IA et l’impression A4 du thème natal sont payantes ou accessibles sur abonnement.",
"Impression A4 illimitée du thème natal · Friandises bonus pour votre animal","","","","20 friandises au lieu de 10 par lot acheté séparément","Bonus de la formule annuelle","13 livres par an (1 dès l’inscription + 1 par mois)","Tous les avantages mensuels pendant un an","Pour vous et votre famille"],
 es:["Ventajas de la suscripción","Suscripción activa","","Lectura ilimitada de libros y webcómics en línea","PDF·EPUB · 1 libro al mes · 13 libros al año (1 al suscribirte + 1 cada mes)",
"Para ti y tu familia — Las consultas detalladas con IA y la impresión de la carta natal en A4 requieren pago o suscripción.",
"Impresión ilimitada de tu carta natal en A4 · Golosinas extra para tu mascota","","","","20 premios en vez de 10 por paquete comprado aparte","Extras del plan anual","13 libros al año (1 al suscribirte + 1 cada mes)","Todos los beneficios mensuales durante un año","Para ti y tu familia"]
};
var t=catalog[lang]||catalog.en;
var targets='[data-kp-hub-sub],.vipstrip__txt,.vipstrip[data-vip-badge],.roommodal__vip,.roommodal__perks,.ksm-plan__feats,.kp-spot__list,[data-ksm="unsub-sub"],[data-ksm="plan-monthly"] .ksm-plan__note,.ksm-conv,.kps-upgrade';
if(d.getElementById('kp-perks-style'))return;
var css=d.createElement('style');
css.id='kp-perks-style';
css.textContent='body .ksm-plan .ksm-plan__feats>li[data-kp-perks]::before{display:none!important}body .ksm-plan .ksm-plan__feats>li[data-kp-perks]{display:block!important;padding-inline-start:0!important;list-style:none!important}body .kp-spot .kp-spot__list>li[data-kp-perks]{display:block!important;font-size:15px!important}body [data-kp-perks]{text-align:start!important;min-width:0;white-space:normal!important;overflow-wrap:anywhere;word-break:normal;line-height:1.55!important}body .ksm-conv[data-kp-perks]{font-size:16px!important;font-weight:600!important}body .vipstrip.is-vip[data-kp-perks],body .adfree__pill--sub[data-kp-perks]{display:block!important}body [data-kp-perks]>.kp-perk{display:block!important;position:relative;text-wrap:pretty;padding-inline-start:1em;white-space:normal!important;line-height:inherit!important}body [data-kp-perks]>.kp-perk+.kp-perk{margin-top:.26em}body [data-kp-perks]>.kp-perk::before{content:"";position:absolute;inset-inline-start:.18em;top:.62em;width:.32em;height:.32em;border-radius:50%;background:currentColor}body [data-kp-perks]>.kp-perk-head{font-weight:850;padding-inline-start:0}body [data-kp-perks]>.kp-perk-head::before{display:none}';
(d.head||d.documentElement).appendChild(css);
css.textContent+='body ul[data-kp-perks] {display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:3px!important;padding-inline:0!important}body [data-kp-perks]>.kp-perk{list-style:none!important;font-size:clamp(14px,1.45vw,16px)!important;font-weight:550;line-height:1.43!important;margin:0!important;letter-spacing:normal;text-align:start;max-width:100%;box-sizing:border-box}body [data-kp-perks]>.kp-perk-head{font-weight:800!important}body [data-kp-perks]>.kp-perk+.kp-perk{margin-top:3px!important}body ul[data-kp-perks]>.kp-perk:not(.kp-perk-head):before{display:block!important;background:currentColor!important;content:""!important;width:5px!important;height:5px!important;left:3px!important;top:.6em!important}body .vipstrip:has([data-kp-perks]){flex-wrap:wrap;align-items:center;gap:8px}body .vipstrip__txt[data-kp-perks]{flex:1 1 260px;display:block;max-width:100%}body .vipstrip [data-vip-link]{margin-inline-start:auto}body .kp-benefit-info{margin:8px 0;color:#102a54;font-size:15px;background:#f4f7fc;border-radius:10px;padding:10px;text-align:start}body .kp-benefit-info summary{font-weight:800;cursor:pointer;padding:5px}body .kp-benefit-info[open] summary{margin-bottom:6px}body .adfree__pill--sub[data-kp-perks]{max-width:100%;height:auto;border-radius:12px}';
targets+=',.adfree__pill--sub';
function rows(el){
 if(!el.isConnected)return;
 if(el.matches('[data-kp-hub-sub]')){if(el.textContent!==t[0])el.textContent=t[0];return;}
 var spot=el.matches('.kp-spot__list');
 if(el.hasAttribute('data-kp-perks')&&el.firstElementChild&&el.firstElementChild.classList.contains('kp-perk'))return;
 if(el.matches('.kps-upgrade')){
   if(el.parentNode.querySelector('.kp-benefit-info'))return;
   var info=d.createElement('details'),label=d.createElement('summary'),list=d.createElement('div');
   info.className='kp-benefit-info';label.textContent=t[0];info.append(label,list);el.after(info);el=list;
 }
 var plan=el.closest('[data-ksm="plan-monthly"],[data-ksm="plan-annual"]');
 if(el.matches('.ksm-plan__feats')&&!plan)return;
 if(el.matches('.ksm-conv,[data-ksm="plan-monthly"] .ksm-plan__note')&&el.closest('.ksm-plan,.ksm-body')?.querySelector('.ksm-plan__feats')){el.hidden=true;el.style.display='none';return;}
 if(el.matches('[data-ksm="unsub-sub"]')){if(el.textContent!==t[14])el.textContent=t[14];return;}
 var group=el.matches('ul,ol');
 if(!group&&el.childElementCount)return;
 var month=plan&&plan.dataset.ksm==='plan-monthly'||spot&&el.closest('.kp-spot')?.querySelector('[data-kp-plan="monthly"][aria-selected="true"]');
 var annual=plan&&plan.dataset.ksm==='plan-annual'||spot&&!month;
 var text=el.textContent.trim().replace(/^(👑\s*)+/u,'');
 var header=el.matches('.vipstrip__txt')?text.split(' — ')[0].trim():el.matches('.roommodal__vip,[data-vip-badge]')?t[1]:'';
 if(el.matches('.roommodal__perks')&&!text.includes(' + ')&&!text.includes('＋'))return;
 var frag=d.createDocumentFragment();
 function line(s,head){
   var e=d.createElement(group?'li':'span');
   e.className='kp-perk'+(head?' kp-perk-head':'');e.textContent=s;frag.appendChild(e);
 }
 if(header)line(header,true);
 // AdSense pending: omit ad-removal promises and instant hint/revive claims.
 // Keep the existing download allowance until the plan decision is final.
 line(!month && lang!=='ko' ? t[12] : t[4],false);
 line(t[6],false);
 line(t[5],false);
 line(t[10],false);
 if(!month && lang!=='ko'){
   line(t[11],true);
   line(t[13],false);
 }
 el.dataset.kpPerks=month?'monthly':annual?'annual':'both';el.replaceChildren(frag);
}
function scan(root){
 if(root.matches&&root.matches(targets))rows(root);
 if(root.childElementCount&&!root.matches?.('button,svg,span,img,canvas'))root.querySelectorAll(targets).forEach(rows);
}
scan(d);
new MutationObserver(function(changes){
 var pending=new Set();
 changes.forEach(function(m){
  if(!m.addedNodes.length||!m.target.isConnected||m.target.hasAttribute&&m.target.hasAttribute('data-kp-perks')&&m.addedNodes[0].classList?.contains('kp-perk'))return;
  if(m.target.classList&&m.target.classList.contains('kp-spot__list')){pending.add(m.target);return;}
  for(var i=0;i<m.addedNodes.length;i++){
   var node=m.addedNodes[i];
   if(node.nodeType===1&&!node.classList.contains('kp-perk')&&node.isConnected)pending.add(node);
   else if(node.nodeType===3&&m.target.matches&&m.target.matches(targets))pending.add(m.target);
  }
 });
 pending.forEach(scan);
}).observe(d.documentElement,{childList:true,subtree:true});
})(document);
