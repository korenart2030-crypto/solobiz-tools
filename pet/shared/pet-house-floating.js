;(function(w,d){
  'use strict';
  if(w.KPSnackCard)return;
  const copy={
    ko:['간식팩','출시 예정','일반 회원','구독 회원','2배!','같은 ₩2,900','간식 {n}개','열람권 {n}장','3억 냥','6억 냥','구독하고 2배 받기','구독 혜택 적용 중(20개)','월 구독과 별도인 1회 구매예요.','결제할 때 구독 중이면 간식이 2배예요.','한국 출시 예정 · 지금은 구매할 수 없어요.','자세히 보기'],
    en:['Treat pack','Coming soon','Standard','Subscriber','2×','Same ₩2,900','{n} treats','{n} reading passes','300M coins','600M coins','Subscribe for twice the treats','Subscriber rate · 20 treats','One-time purchase, separate from your subscription.','Double the treats with an active subscription at checkout.','Korean launch planned. Purchases are not available here.','Details'],
    ja:['おやつパック','近日登場','一般会員','定期会員','2倍！','同じ ₩2,900','おやつ{n}個','閲覧券{n}枚','3億ニャン','6億ニャン','定期購読でおやつを2倍に','定期会員特典適用中（20個）','月額料金とは別の買い切り商品です。','購入時に定期購読中ならおやつが2倍です。','韓国で発売予定です。現在は購入できません。','詳細を見る'],
    zh:['點心包','即將推出','一般會員','訂閱會員','雙倍！','同價 ₩2,900','{n} 份點心','{n} 張閱讀券','3 億遊戲幣','6 億遊戲幣','訂閱享雙倍點心','已享訂閱優惠（20 份）','單次購買，費用不含在月費內。','結帳時訂閱仍有效，即享雙倍點心。','預計於韓國推出，目前尚未開放購買。','查看詳情'],
    de:['Leckerli-Paket','Demnächst','Standard','Mit Abo','2×','Auch ₩2,900','{n} Leckerlis','{n} Lesepässe','300 Mio. Münzen','600 Mio. Münzen','Mit Abo doppelt so viel erhalten','Abo-Vorteil aktiv · 20 Stück','Einmalkauf zusätzlich zum Monatsabo.','Mit aktivem Abo beim Kauf gibt es die doppelte Menge.','Für Korea geplant. Hier noch nicht erhältlich.','Details ansehen'],
    fr:['Lot de friandises','À venir','Sans abo','Avec abo','× 2','Aussi ₩2,900','{n} friandises','{n} pass de lecture','300 M de pièces','600 M de pièces','S’abonner pour en avoir le double','Avantage actif · 20 friandises','Achat unique en plus de l’abonnement mensuel.','Deux fois plus de friandises si l’abonnement est actif au paiement.','Sortie prévue en Corée. Achat indisponible ici.','Voir les détails'],
    es:['Paquete de premios','Próximamente','Sin plan','Con plan','¡Doble!','Igual ₩2,900','{n} premios','{n} pases de lectura','300 M de monedas','600 M de monedas','Suscribirme para recibir el doble','Beneficio activo · 20 premios','Compra única aparte de la suscripción mensual.','El doble de premios si la suscripción está activa al pagar.','Lanzamiento previsto en Corea. Compra aún no disponible aquí.','Ver detalles']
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
    (d.head||d.documentElement).append(css);
  }
  w.KPSnackCard=function(locale,options){
    const o=options||{},lang=String(locale||'').toLowerCase().split('-')[0],t=copy[lang]||copy.en;
    styles();
    const live=lang==='ko'&&o.available===true;
    const section=create('section','','kps-offer');
    section.lang=lang==='zh'?'zh-Hant':lang;section.dataset.plan=o.vip?'vip':'standard';
    const h=create('div',t[0],'kps-heading');
    if(!live)h.append(create('span',t[1],'kps-flag'));
    const row=create('div','','kps-options');
    for(const n of [10,20]){
      const plus=n===20,tile=create('div','','kps-tier');
      tile.dataset.pack=String(n);
      if(plus===!!o.vip)tile.classList.add('is-current');
      const title=create('div',t[plus?3:2],'kps-kind');
      if(plus)title.append(create('span',t[4]));
      tile.append(title,create('div',plus?t[5]:'₩2,900','kps-price'),create('div',t[6].replace('{n}',n),'kps-amount'),create('div',t[7].replace('{n}',n),'kps-credits'),create('div',t[plus?9:8]));
      row.append(tile);
    }
    section.append(h,row,create('div',t[12],'kps-note'),create('div',live?t[13]:t[14],'kps-note'));
    if(o.vip)section.append(create('div',t[11],'kps-current'));
    else if(typeof o.onSubscribe==='function'){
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
    ko:['안녕하세요, 반가워요!','다시 오셨네요!','오늘도 만나서 좋아요!','보고 싶었어요!','공 던지기','추억 도감','함께 놀면 추억이 쌓여요.','쓰다듬어 주셨어요','공을 물어 왔어요','함께 게임에서 이겼어요','한 판 더 즐겼어요','책을 다 읽었어요','같이 밥을 먹었어요','간식을 먹었어요','열람권을 받았어요','잘 자요','함께 놀아요','공을 가져오는 중이에요'],
    en:['Hello, nice to meet you!','Welcome back!','So good to see you today!','I missed you!','Throw the ball','Our memories','Play together to make a memory.','You gave me a pat','I fetched the ball','We won a game','We played a round','We finished a book','We shared a meal','I had a treat','We earned a reading pass','Sleep tight','Let’s play','Fetching the ball'],
    ja:['こんにちは、よろしくね！','おかえりなさい！','今日も会えてうれしい！','会いたかったよ！','ボールを投げる','思い出アルバム','一緒に遊んで思い出を作ろう。','なでてくれたよ','ボールを取ってきたよ','一緒にゲームに勝ったよ','一緒に遊んだよ','本を読み終えたよ','一緒にごはんを食べたよ','おやつを食べたよ','閲覧券をもらったよ','おやすみ','一緒に遊ぼう','ボールを取りに行ってるよ'],
    zh:['哈囉，很高興認識你！','歡迎回來！','今天又見到你了，真開心！','好想你喔！','丟球','回憶相簿','一起玩，留下美好的回憶。','你摸摸我了','我把球撿回來了','我們一起贏了遊戲','我們又玩了一局','我們讀完了一本書','我們一起吃飯了','我吃了點心','我們拿到了閱讀券','晚安','一起玩吧','我去撿球囉'],
    de:['Hallo, schön dich kennenzulernen!','Willkommen zurück!','Schön, dich heute zu sehen!','Du hast mir gefehlt!','Ball werfen','Erinnerungen','Beim Spielen sammeln wir Erinnerungen.','Du hast mich gestreichelt','Ich habe den Ball geholt','Wir haben gewonnen','Wir haben eine Runde gespielt','Wir haben ein Buch zu Ende gelesen','Wir haben zusammen gegessen','Ich habe ein Leckerli bekommen','Wir haben einen Lesepass bekommen','Schlaf gut','Komm, wir spielen','Ich hole den Ball'],
    fr:['Enchanté de te rencontrer !','Te revoilà !','Quel plaisir de te revoir !','Tu m’as manqué !','Lancer la balle','Nos souvenirs','Jouons ensemble pour créer des souvenirs.','Tu m’as fait une caresse','J’ai rapporté la balle','On a gagné une partie','On a joué une partie','On a fini un livre','On a mangé ensemble','J’ai eu une friandise','On a reçu un pass de lecture','Bonne nuit','On joue ?','Je vais chercher la balle'],
    es:['¡Hola, qué gusto conocerte!','¡Ya estás aquí!','¡Qué alegría verte hoy!','¡Te extrañé!','Lanzar la pelota','Recuerdos','Juguemos para crear recuerdos.','Me diste una caricia','Te traje la pelota','Ganamos una partida','Jugamos otra partida','Terminamos un libro','Comimos juntos','Me comí un premio','Conseguimos un pase de lectura','Que descanses','¡Vamos a jugar!','Voy por la pelota']
  }[LANG];
  var life = (function () {
    var recordKey='korenart_pet_life_v1', remembered='history', last='visit', state='', dragging=false;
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
        !!document.querySelector('dialog[open]:not(#kp-snacks),#kp-irreward,#kp-irguide,#gameview:not([hidden]).active,.roommodal-back,[aria-modal=true]:not([hidden],[aria-hidden=true],#kp-snacks)');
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
      if(avoid||state==='sleep'){clearFX();if(document.getElementById('kpb-intro'))global.dispatchEvent(new Event('kplife:rest'));}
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
        row.append(stamp,document.createTextNode(lifeText[a[0]]));album.appendChild(row);
      });
      if(roomLog){roomLog.replaceChildren();Array.from(album.childNodes).slice(0,10).forEach(function(n){roomLog.appendChild(n.cloneNode(true));});}
      while(album.childNodes.length>3)album.lastChild.remove();
    }
    function remember(code){
      if(!Number.isInteger(code)||code<7||code>14)return;
      var arr=history(),now=Date.now();
      if(arr.some(function(a){return a[0]===code&&new Date(a[1]).toDateString()===new Date(now).toDateString();}))return;
      arr.unshift([code,now,imgPrefix(stateCache)||'puppy']);save(remembered,arr.slice(0,30));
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
            var clearText={"ko":["기록 지우기","이 기기에 남은 추억을 모두 지울까요?","선물이 도착했어요!","간식 잘 먹었어요!","선물을 준비하고 있어요."],"en":["Clear memories","Clear all memories on this device?","Your gift is ready!","Thanks for the treat!","Getting your gift ready."],"ja":["記録を消す","この端末の思い出をすべて消しますか？","プレゼントが届いたよ！","おやつ、ありがとう！","プレゼントを準備しているよ。"],"zh":["清除紀錄","要清除這部裝置上的所有回憶嗎？","禮物到了！","謝謝你的點心！","正在準備禮物。"],"fr":["Effacer les souvenirs","Effacer tous les souvenirs sur cet appareil ?","Ton cadeau est prêt !","Merci pour la friandise !","Je prépare ton cadeau."],"de":["Erinnerungen löschen","Alle Erinnerungen auf diesem Gerät löschen?","Dein Geschenk ist da!","Danke für das Leckerli!","Ich bereite dein Geschenk vor."],"es":["Borrar recuerdos","¿Borrar todos los recuerdos de este dispositivo?","¡Tu regalo está listo!","¡Gracias por el premio!","Estoy preparando tu regalo."]}[LANG];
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
    return {clock:tick,remember:remember,mount:mount,tick:tick,canPlay:canPlay,pet:function(){return play(false);},drag:function(on){dragging=!!on;tick();},greeting:function(){return lifeText[greeting];},get state(){return resolve();}};
  })();
  global.KPLife=life;


  /* 폴백 문구(7개국). 가능한 한 KP_I18N 의 기존 키(stage.*, wd.gauge.*, pet.feedBtn, host.adoptGo, host.close…)를 먼저 쓴다. */
  var FB = {
    ko: { health: '건강', happy: '행복', stamp: '스탬프', room: '반려친구 방', feed: '밥 주기', fed: '오늘 밥 주기 완료', week: '최근 7일', guestTitle: '아직 반려친구가 없어요', guestMsg: '데려가서 함께 키워 주세요!', visit: '데려오기 →', open: '반려친구 상태 보기', close: '닫기', noPet: '반려친구', cal: '칼로리' },
    en: { health: 'Health', happy: 'Happiness', stamp: 'Stamps', room: 'My companion’s room', feed: 'Feed', fed: 'Already fed today', week: 'Last 7 days', guestTitle: 'No companion yet', guestMsg: 'Take one home and grow together!', visit: 'Bring one home →', open: 'See companion status', close: 'Close', noPet: 'Companion' },
    ja: { health: '健康', happy: '幸福', stamp: 'スタンプ', room: '相棒の部屋', feed: 'ごはんをあげる', fed: '今日のごはんは済み', week: '直近7日', guestTitle: 'まだ相棒がいません', guestMsg: 'おうちに連れて帰って育ててくださいね！', visit: '連れて帰る →', open: '相棒の状態を見る', close: '閉じる', noPet: '相棒' },
    zh: { health: '健康', happy: '幸福', stamp: '印章', room: '毛小孩的房間', feed: '餵飯', fed: '今天已餵過', week: '最近7天', guestTitle: '還沒有毛小孩', guestMsg: '帶我回家一起養我吧！', visit: '帶我回家 →', open: '查看毛小孩狀態', close: '關閉', noPet: '毛小孩' },
    de: { health: 'Gesundheit', happy: 'Glück', stamp: 'Stempel', room: 'Zimmer des Freundes', feed: 'Füttern', fed: 'Heute schon gefüttert', week: 'Letzte 7 Tage', guestTitle: 'Noch kein Begleiter', guestMsg: 'Nimm eins mit und zieh es groß!', visit: 'Mitnehmen →', open: 'Status des Begleiters', close: 'Schließen', noPet: 'Begleiter' },
    fr: { health: 'Santé', happy: 'Bonheur', stamp: 'Tampons', room: 'Chambre du compagnon', feed: 'Nourrir', fed: 'Déjà nourri aujourd’hui', week: '7 derniers jours', guestTitle: 'Pas encore de compagnon', guestMsg: 'Adopte-moi et prends soin de moi !', visit: 'Adopter →', open: 'Voir l’état du compagnon', close: 'Fermer', noPet: 'Compagnon' },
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
  var lastTop = -1;
  var lastMode = '';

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
    var create=function(){return global.KPSnackCard(LANG,{vip:subscribed,onSubscribe:subscribe});};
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
        '<button type="button" class="kphf-ticket" data-mpf="tickets" aria-label="0">0</button>' +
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
    elImg = root.querySelector('.kphf-img');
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

  /* #73300 — 상단 헤더·우상단 메뉴 버튼 실측 bottom + 8px 아래에 캡슐 배치.
     세로 순서: 상단 메뉴 → 8px → [개집+원형게이지] → 6px → [0장].
     페이지의 실제 헤더(#mpf·.topbar·.mz-progress·.pagetop·.kpa-header·header 등)와
     캡슐 열 안에 들어오는 우측 버튼·열린 드롭다운(언어 메뉴·목차 등)의 bottom 을 모두 훑어
     가장 아래 경계 + 8px 를 쓴다. 모두 화면 밖으로 스크롤되면 top:8px (scroll 모드). */
  function layout() {
    try {
      if (!root) return;
      var vw = global.innerWidth || document.documentElement.clientWidth || 390;
      var vh = global.innerHeight || document.documentElement.clientHeight || 844;
      var colL = vw - 10 - 54;      /* 캡슐 열: right:10 · 폭 40(개집)~42(0장) */
      var colR = vw - 10;
      var best = 0;
      function isStickyOrFixed(el) {
        var n = el;
        for (var t = 0; t < 5 && n && n !== document.body && n !== document.documentElement; t++) {
          try { var pp = global.getComputedStyle(n).position; if (pp === 'sticky' || pp === 'fixed' || pp === '-webkit-sticky') return true; } catch (e3) {}
          n = n.parentElement;
        }
        return false;
      }
      function consider(el) {
        if (!el || el === root || (root.contains && root.contains(el))) return;
        var r = el.getBoundingClientRect();
        if (!r || r.width < 1 || r.height < 1) return;
        if (r.bottom <= 0 || r.top > vh * 0.6) return;
        if (r.height > 220 || r.height > vh * 0.6) return;   /* 큰 히어로 배너는 헤더가 아니다 */
        if (r.right < colL + 2 || r.left > colR - 2) return;   /* 캡슐 열과 가로로 겹치지 않으면 무관 */
        try { if (typeof el.checkVisibility === 'function' && !el.checkVisibility()) return; } catch (e0v) {}   /* 닫힌 <details> 내부 등 비가시 요소 제외 */
        var cs; try { cs = global.getComputedStyle(el); } catch (e1) { return; }
        if (cs.visibility === 'hidden' || cs.display === 'none' || cs.pointerEvents === 'none' || parseFloat(cs.opacity || '1') === 0) return;
        if (r.bottom > best) best = r.bottom;
      }
      /* ① 상단 헤더·고정 바 */
      var HSEL = ['#mpf', '.topbar', '.reader-hd', '.reader-hd__bar', '.kpa-header', '.kpa-hdr', '.km-nav', '.km-banner',
                  '.mz-progress', '.pagetop', '.cm-top', '.sh-top', '.sh-hd', '.sitehead', '.site-header', '.top-nav', '.topnav', '.crumbs', '.breadcrumb', '.pd-crumbs', '.pd__crumbs',
                  'header:not(.hero)'];
      for (var i = 0; i < HSEL.length; i++) {
        var ns = document.querySelectorAll(HSEL[i]);
        for (var j = 0; j < ns.length; j++) consider(ns[j]);
      }
      /* ② 상단 200px 안에서 캡슐 열에 걸리는 우측 메뉴·버튼 */
      var bs = document.querySelectorAll('#mpf button, #mpf a, .topbar button, .topbar a, .reader-hd button, .reader-hd a, .kpa-header button, .kpa-header a, .mz-progress button, .mz-progress a, .pagetop button, .pagetop a, .cm-top button, .cm-top a, .sh-top button, .sh-top a, #menu, .tbtn, [data-mpf="lang-more"], [data-mpf="langm-btn"], #maintabs .mtabs__toggle, .hubcats__toggle, .cm-lang summary');
      for (var k = 0; k < bs.length; k++) {
        var rr = bs[k].getBoundingClientRect();
        if (rr && rr.bottom > 0 && rr.top < 200) consider(bs[k]);
      }
      /* ②-b 우상단 고정·스티키 메뉴 버튼 — 캡슐 열 상단 0~200px 지점에 실제로 걸리는 클릭 요소
             (예: store/ko 분류 토글 .mtabs__toggle · 독자 상단 버튼 등) */
      try {
        if (document.elementsFromPoint) {
          for (var yy = 2; yy <= 200; yy += 12) {
            var stack = document.elementsFromPoint(colR - 16, yy) || [];
            for (var q = 0; q < stack.length; q++) {
              var se = stack[q];
              if (!se || se === root || (root.contains && root.contains(se))) continue;
              if (se.matches && se.matches('button, a, [role="button"], summary, select, details, label')) {
                if (isStickyOrFixed(se)) consider(se);
              } else if (se.matches && se.matches('header, .topbar, .mz-progress, .pagetop, .kpa-header, #mpf, .cm-top, .reader-hd, .km-nav, .sitehead, .topnav, #maintabs')) {
                consider(se);
              }
            }
          }
        }
      } catch (e2) {}
      /* ③ 열려 있는 드롭다운·메뉴 패널 (언어 메뉴·목차 등) — 열리면 그 아래로 내려간다 */
      var ms = document.querySelectorAll('.mpf-lang__menu:not([hidden]), #mpf-lang-menu:not([hidden]), .mpf-langm__menu:not([hidden]), #mpf-langm-menu:not([hidden]), #toc.open, .toc.open, [role="menu"]:not([hidden]), .dropdown.open, .is-open[role="menu"]');
      for (var m = 0; m < ms.length; m++) consider(ms[m]);

      var top = Math.round(best > 8 ? best + 8 : 8);
      if (vw <= 1024 && document.body.classList.contains('c-page')) {
        var hero = document.querySelector('#consultApp .c-hero');
        if (hero) {
          var anchor = Math.round(hero.getBoundingClientRect().top + global.scrollY + 4) + 'px';
          if (root.style.getPropertyValue('--kphf-consult-top') !== anchor) root.style.setProperty('--kphf-consult-top', anchor);
        }
      }
      var mode = best > 8 ? 'top' : 'scroll';
      if (mode !== lastMode) { root.setAttribute('data-kphf-mode', mode); lastMode = mode; }
      if (top !== lastTop) {
        root.style.setProperty('--kphf-top', top + 'px');
        lastTop = top;
      }
      if (open && elPanel && !elPanel.hidden) positionPanel(top);
      var modalOn = kpModalOpen();
      var avoidOn = !modalOn && kpSpotAtCapsule(top);
      try {
        var mv = modalOn ? '1' : '0', av = avoidOn ? '1' : '0';
        if (root.getAttribute('data-kphf-modal') !== mv) root.setAttribute('data-kphf-modal', mv);
        if (root.getAttribute('data-kphf-avoid') !== av) root.setAttribute('data-kphf-avoid', av);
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
  function kpSpotAtCapsule(top) {
    try {
      var vw = global.innerWidth || document.documentElement.clientWidth || 390;
      var colL = vw - 76, colR = vw - 4;
      var ns = document.querySelectorAll('.kp-spot, .kp-spot__disc, [data-kp-book-mid], .mz-freead, ins.adsbygoogle');
      if (vw <= 1024 && document.body.classList.contains('c-page') && document.querySelector('.c-hero')) {
        top = root.getBoundingClientRect().top;
      }
      for (var i = 0; i < ns.length; i++) {
        var r = ns[i].getBoundingClientRect();
        if (r.width < 1 || r.height < 1) continue;
        if (r.bottom < top - 2 || r.top > top + 106) continue;
        if (r.right < colL || r.left > colR) continue;
        return true;
      }
    } catch (e) {}
    return false;
  }

  function positionPanel(top) {
    try {
      var h = 102;
      try { var c = root && root.querySelector('.kphf-cap'); if (c) { var cr = c.getBoundingClientRect(); if (cr.height > 0) h = cr.height; } } catch (e0) {}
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
      elPanel.setAttribute('aria-label',fb('room'));updateOffer();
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
    s.src = '/play/shared/ticket-loop.js?v=20261225w7';
    s.onload = syncTicket;
    document.head.appendChild(s);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ensureLedger);
  else setTimeout(ensureLedger, 0);
  function tkLabel(n, vip) {
    if (vip) return ({ ko: 'VIP 무제한', ja: 'VIP 無制限', zh: 'VIP 無限', de: 'VIP Unbegrenzt', fr: 'VIP Illimité', es: 'VIP Ilimitado' }[LANG] || 'VIP Unlimited');
    var unit = { ko: '장', ja: '枚', zh: '張', en: n === 1 ? ' pass' : ' passes',
      de: n === 1 ? ' Pass' : ' Pässe', fr: ' pass', es: n === 1 ? ' pase' : ' pases' };
    return String(n) + (unit[LANG] || unit.en);
  }

  function syncTicket() {
    try {
      if (!elTicket) return;
      var info = tkBalance();
      var label = tkLabel(info.n, info.vip);
      elTicket.classList.toggle("kphf-word", /^(en|de|fr|es)$/.test(LANG));
      if (elTicket.textContent !== label) elTicket.textContent = label;
      elTicket.classList.toggle('is-vip', !!info.vip);
      elTicket.setAttribute('aria-label', label);
      elTicket.setAttribute('data-ticket-n', String(info.n));
    } catch (e) {}
  }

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
    // The community pages have a house but no shared navigation loader.
    if (/^\/community\//.test(location.pathname) && !global.korenPetBubble && !document.getElementById('kpb-js')) {
      if (!document.getElementById('kpb-css')) {
        var css = document.createElement('link');
        css.id = 'kpb-css';
        css.rel = 'stylesheet';
        css.href = '/pet/shared/pet-event-bubble.css?v=20261226r8';
        document.head.appendChild(css);
      }
      var js = document.createElement('script');
      js.id = 'kpb-js';
      js.src = '/pet/shared/pet-event-bubble.js?v=20261226r8';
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
    var APP_VER = '20261225w6';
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
    '#kphFloat{--lf-safe-l:env(safe-area-inset-left,0px);--lf-safe-t:env(safe-area-inset-top,0px);--lf-safe-r:env(safe-area-inset-right,0px);--lf-safe-b:env(safe-area-inset-bottom,0px)}',
    '#kphFloat:not([data-life=sleep],[data-life-yield],[data-open="1"]) .kphf-house{touch-action:none;-webkit-touch-callout:none;user-select:none;-webkit-user-select:none}',
    '#kphFloat .kphf-house img{-webkit-user-drag:none}',
    'html body #kphFloat.kphf[data-lf-dock]{position:fixed!important;left:var(--lf-x)!important;top:var(--lf-y)!important;right:auto!important;bottom:auto!important;transition:none!important}',
    '@media(max-width:760px){html body:has(#kphFloat.kphf[data-lf-dock="left"]) :is(#recent-favs .rfs__box,#my-shortcuts .ms__box){padding-left:72px!important;padding-right:12px!important}}',
    '#kphFloat[data-lf-hide] .kphf-cap,#kphFloat[data-lf-hide] .kphf-cap *{visibility:hidden!important;pointer-events:none!important}',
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
    d.querySelectorAll(blocked).forEach(function(n){
      if(root.contains(n))return;
      var r=n.getBoundingClientRect();
      if(!r.width||!r.height||r.bottom<0||r.top>v.b+24||r.left>v.r+24||r.right<0)return;
      var style=w.getComputedStyle(n);
      if(style.visibility==='hidden'||style.display==='none'||style.opacity==='0'&&style.pointerEvents==='none')return;
      var gap=n.matches(adverts)?24:6;
      area.push({l:r.left-gap,r:r.right+gap,t:r.top-gap,b:r.bottom+gap});
    });
    return area;
  }
  function safe(x,y,r,area) {
    return !area.some(function(o){return x+r.width>o.l&&x<o.r&&y+r.height>o.t&&y<o.b;});
  }
  function reset(root) {
    if(observer)observer.disconnect();
    clearTimeout(checkTimer);checkTimer=0;dock=null;
    if(!root)return;
    delete root.dataset.lfDock;delete root.dataset.lfHide;
    ['x','y','px','pw','pt','pb','ph','origin'].forEach(function(k){root.style.removeProperty('--lf-'+k);});
  }
  function inspect() {
    checkTimer=0;
    if(active)return;
    var root=dock||d.getElementById('kphFloat');
    if(!root)return;
    var sleeping=root.dataset.life==='sleep'&&!root.hasAttribute('data-life-yield')&&!d.hidden;
    if(!root.isConnected||(!sleeping&&!allowed())){if(dock)reset(root);return;}
    var cap=root.querySelector('.kphf-cap');
    if(!cap)return;
    var v=frame(root),r=cap.getBoundingClientRect();
    if(root.dataset.open==='1'){if(root.dataset.lfDock&&r.width)panel(root,v,r);return;}
    if(!r.width||!r.height)return;
    if(w.scrollY<=1&&!dock)return;
    var area=obstacles(root,v);
    if(r.left>=v.l-1&&r.right<=v.r+1&&r.top>=v.t-1&&r.bottom<=v.b+1&&safe(r.left,r.top,r,area)){
      if(root.hasAttribute('data-lf-hide'))reset(root);
      return;
    }
    reset(root);
    if(w.scrollY>1)land(root,true,area);
  }
  function queueCheck(){
    if(!checkTimer&&(dock||w.scrollY>1))checkTimer=setTimeout(inspect,48);
  }
  function watch(root) {
    dock=root;
    if(!w.MutationObserver)return;
    if(!observer)observer=new MutationObserver(function(list){
      if(dock&&list.some(function(m){return !dock.contains(m.target)||m.target===dock;}))queueCheck();
    });
    observer.observe(d.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','aria-expanded','open','data-open','data-kphf-modal','data-kphf-avoid','data-life','class']});
  }
  function land(root,auto,measured) {
    var r=root.querySelector('.kphf-cap').getBoundingClientRect(),v=frame(root);
    if(!r.width||!r.height||v.r-v.l<r.width||v.b-v.t<r.height){reset(root);return;}
    var area=measured||obstacles(root,v), best=null;
    [v.l,v.r-r.width].forEach(function(left,i){
      var x=Math.round(left);
      [v.t,v.b-r.height].forEach(function(top,j){
        var dir=j?-1:1, range=Math.min(228,(v.b-v.t-r.height)*.38);
        for(var dist=0;dist<=range;dist+=6){
          var y=Math.round(top+dir*dist);
          if(!safe(x,y,r,area))continue;
          var rank=Math.hypot(x-r.left,y-r.top)+dist*.32;
          if(!best||rank<best.rank)best={x:x,y:y,rank:rank,side:i?'right':'left'};
          break;
        }
      });
    });
    if(!best){
      reset(root);
      if(w.scrollY>1){root.dataset.lfHide='1';watch(root);}
      return;
    }
    place(root,best.x,best.y,best.side);
    panel(root,v,root.querySelector('.kphf-cap').getBoundingClientRect());
    watch(root);if(!auto)queueCheck();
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
      if(cancel||!allowed())reset(a.root);else land(a.root);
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
  function cancel(){hover=null;complete(active,true);if(dock)reset(dock);}
  w.addEventListener('blur',function(){complete(active,true);});
  w.addEventListener('pagehide',cancel);
  d.addEventListener('visibilitychange',function(){if(d.hidden)cancel();});
  w.addEventListener('resize',cancel,{passive:true});
  var settled=0;
  function onScroll(e){
    if(e&&e.target!==d&&e.target!==w&&e.target.closest&&e.target.closest('#kphFloat'))return;
    if(w.scrollY<=1&&dock&&!active&&dock.dataset.open!=='1'){reset(dock);return;}
    queueCheck();
    clearTimeout(settled);
    if(w.scrollY>1)settled=setTimeout(inspect,235);
  }
  w.addEventListener('scroll',onScroll,{capture:true,passive:true});
  w.addEventListener('load',queueCheck);
  w.addEventListener('resize',queueCheck,{passive:true});
  d.addEventListener('click',queueCheck,true);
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
      var card=w.KPSnackCard(slot.lang,{vip:vip,onSubscribe:function(){offer(node,slot.lang);}});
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
    ['km:member','kp:tickets-changed','ksm:open','ksm:close'].forEach(function(name){d.addEventListener(name,request);});
    w.addEventListener('pageshow',request);
  }
  if(d.body)start();else d.addEventListener('DOMContentLoaded',start,{once:true});
})(window,document);

