(function(w,d){
  'use strict';
  if (w.KPInline) return;
  var words={
    ko:['광고','추천','AI 정밀 인생 리포트','사주·타로로 읽는 나의 성향과 강점 요약','리포트 보기','7가지 질문으로 정리하는 나만의 패턴 리포트','올해의 키워드와 관심사, 한 장으로 보기'],
    en:['Advertisement','Recommended','AI Life Reflection Report','Your strengths and patterns in one AI report','View report','7 reflection prompts to map your current themes','Your year’s keywords and interests at a glance'],
    ja:['広告','おすすめ','AI 自己分析レポート','四柱推命・タロットで読む自分の傾向と強み','レポートを見る','7つの問いで整理する自分だけのパターン','今年のキーワードと関心事を1枚で'],
    zh:['廣告','推薦','AI 人生自我探索報告','用八字與塔羅整理你的個性與優勢','查看報告','7 個問題整理屬於你的個人模式','一張圖看懂今年的關鍵字與關注方向'],
    de:['Anzeige','Empfehlung','KI-Reflexionsbericht','Deine Stärken und Muster in einem KI-Bericht','Bericht ansehen','7 Fragen für dein persönliches Themenprofil','Deine Jahres-Keywords und Interessen auf einen Blick'],
    fr:['Publicité','À découvrir','Rapport IA de réflexion','Vos forces et tendances en un rapport IA','Voir le rapport','7 questions pour clarifier vos thèmes du moment','Vos mots-clés et intérêts de l’année en un coup d’œil'],
    es:['Publicidad','Recomendación','Informe IA de reflexión','Tus fortalezas y patrones en un informe IA','Ver informe','7 preguntas para ordenar tus temas actuales','Tus palabras clave e intereses del año de un vistazo']
  };
  var path=location.pathname, loc=path.match(/\/(ko|en|ja|zh|de|fr|es)(?:\/|\.|$)/i);
  var lang=(loc?loc[1]:d.documentElement.lang||'ko').slice(0,2).toLowerCase();
  if (!Object.prototype.hasOwnProperty.call(words,lang)) lang='en';
  var t=words[lang], seq=0, requested=new Set(), placed=new Map();
  // Keep lazy hosts measurable until an actual unit is attached.
  var emptyRules=elem('style');
  emptyRules.textContent='html body :is(.mz-adslot.sh-ad,.mz-adslot.cm-ad,.mz-midblock,.kp-adbox[data-kp-fallback="0"],[data-mz-ad][data-mz-state="pending"]):not(:has(ins,iframe,a[href]:not(.kp-affcard),button,img)){height:0!important;min-height:0!important;max-height:0!important;padding:0!important;border:none!important;margin-block:0!important;overflow:hidden!important}';
  if(location.pathname.indexOf('/read/')===0)emptyRules.textContent=emptyRules.textContent.replace('[data-mz-ad][data-mz-state="pending"]','[data-mz-ad]:not([data-mz-ad="top-slim"])[data-mz-state="pending"]');
  d.head.appendChild(emptyRules);
  function hidden(){
    try {
      return !!(w.KP_APP_MODE||w.GAMEOK_APP_MODE||w.KP_AD_FREE||
        (w.KPDisplay&&w.KPDisplay.paid())||(w.KPV15&&w.KPV15.isPaid())||
        (w.KNAdFree&&w.KNAdFree.isAdFree())||
        (w.__kmReaderUnlocked===true&&w.__kmReaderAdSupported===false)||
        d.documentElement.matches('.kn-adfree,.mz-adfree,.kpv15-paid,.kp-paid-content'));
    }catch(e){return false;}
  }
  function trial(){
    return !!(d.documentElement.classList.contains('kp-adfree-trial')||(w.KPAdTrial&&w.KPAdTrial.active()));
  }
  function elem(tag,cls,text){
    var n=d.createElement(tag); n.className=cls;
    if(text)n.textContent=text;
    return n;
  }
  function styling(){
    if(d.getElementById('kp-inline-layout'))return;
    var s=d.createElement('style');s.id='kp-inline-layout';
    s.textContent=[
      'body .kp-inline[data-kp-mode="pending"]{opacity:0!important;pointer-events:none!important}',
      'body .kp-inline{position:relative;display:block;box-sizing:border-box;grid-column:1/-1;flex:0 0 100%;align-self:center;justify-self:center;clear:both;width:100%;max-width:920px;min-width:0;margin:10px auto;padding:0;text-align:center;line-height:1.45;letter-spacing:normal;isolation:isolate;color:#334155;font:inherit;float:none}',
      'body .kp-inline .kpi-label{display:block;margin:0 auto 7px;font:600 12px/1.4 system-ui,sans-serif;letter-spacing:.04em;text-align:center;color:#475569}',
      'body .kp-inline .kpi-unit{width:100%;box-sizing:border-box;min-height:0;margin:auto;padding:0;text-align:center}',
      'body .kp-inline .kpi-house{display:flex;justify-content:space-between;align-items:center;gap:8px 10px;min-height:86px;padding:9px 11px;background:#ffffff;color:#14232b;border:1.5px solid #1e3a8a;border-radius:16px;box-shadow:0 2px 8px -4px rgba(16,54,139,.35);box-sizing:border-box;flex-wrap:nowrap;max-width:820px;margin:0 auto;text-align:left;font:inherit;white-space:normal;overflow-wrap:anywhere;word-break:normal}',
      'body .kp-inline .kpi-copy{display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:1px;min-width:0;flex:1 1 auto;text-align:left}',
      'body .kp-inline .kpi-tag{display:inline-block;vertical-align:middle;background:#1E4FBF;color:#fff;border-radius:999px;padding:2px 7px;margin:0;font:800 10.5px/1.25 system-ui,sans-serif}',
      'body .kp-inline .kpi-title{display:block;color:#14232b;font:900 15.5px/1.25 system-ui,sans-serif;margin:1px 0 0;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      'body .kp-inline .kpi-text{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;color:#475569;font:600 11.5px/1.35 system-ui,sans-serif;margin:0;text-align:left;word-break:keep-all;overflow-wrap:anywhere}',
      'body .kp-inline a.kpi-link,#consultApp .kp-inline a.kpi-link{display:inline-flex;flex:0 0 auto;justify-content:center;align-items:center;box-sizing:border-box;min-height:36px;min-width:0;padding:7px 11px;border:0;background:#C2410C;color:#fff!important;border-radius:14px;text-decoration:none!important;font:900 12px/1.2 system-ui,sans-serif;margin:0;cursor:pointer;text-align:center;white-space:nowrap}',
      'body .kp-inline a.kpi-link:hover{background:#A8370A}body .kp-inline a.kpi-link:focus-visible{outline:3px solid #1d4ed8;outline-offset:4px}',
      '@media(max-width:600px){body .kp-inline{margin:10px auto}body .kp-inline .kpi-house{padding:8px 10px;gap:8px}}',
      '@media(prefers-color-scheme:dark){body .kp-inline .kpi-house{background:#101a2b;color:#f1f5f9;border-color:#60a5fa}body .kp-inline .kpi-title{color:#f1f5f9}body .kp-inline .kpi-text{color:#cbd5e1}body .kp-inline .kpi-label{color:#94a3b8}}',
      'html:is(.kn-adfree,.mz-adfree,.kpv15-paid,.kp-paid-content) .kp-inline,body .kp-inline[hidden]{display:none!important}',
      '@media print{body .kp-inline{display:none!important}}'
    ].join('\n');d.head.appendChild(s);
  }
  function retire(box){
    var host=box.querySelector('.kpi-unit');
    if(host&&host.__cancelAd)host.__cancelAd();
    if(box.__rotCancel){try{box.__rotCancel();}catch(e0){}box.__rotCancel=null;}
    if(placed.get(box.dataset.kpInline)===box)placed.delete(box.dataset.kpInline);
    box.remove();
  }
  function update(){
    var paid=hidden();
    placed.forEach(function(box){
      if(paid||!box.isConnected)retire(box);
      else if(trial()&&box.__kpHouse)box.__kpHouse();
    });
  }
  function mount(parent,before,kind,key){
    if(!parent||!key||hidden()||(before&&before.parentNode!==parent))return null;
    var old=placed.get(key);
    if(old&&old.isConnected)return old;
    if(old)retire(old);
    styling();
    var box=elem('aside','kp-inline'), n=seq++;
    box.dataset.kpInline=key;
    placed.set(key,box);
    parent.insertBefore(box,before||null);
    /* 규칙 ㉗·㉙ (2027-01-02) — 모든 본문 프로모션 칸은 '1칸 번갈아 순환 공용 카드' 하나로 통일 */
    if(w.KPRot&&typeof w.KPRot.fill==='function'){
      box.dataset.kpMode='rot';
      box.__kpHouse=function(){try{w.KPRot.fill(box,{key:key,kind:kind});}catch(eR){}};
      box.__kpHouse();
      return box;
    }
    if(trial())return box;
    return box;
  }
  w.KPInline={mount:mount,update:update,hidden:hidden};

  // House links only. No ad-network units in dialogs or during gameplay.
  (function(){
    var panels='dialog[open],[role="dialog"],[aria-modal="true"],.result--modal,.roommodal,.kphf-panel,.kp-spot-ov,.km-dialog,.mz-gate__panel';
    var pay='[data-checkout],[data-payment],[data-paywall],iframe[allow*="payment"],[id*="checkout" i],[class*="checkout" i],[id*="payment" i],[class*="payment" i],#kp-snacks,.kp-sub-modal,.mz-buy,[class*=sub-modal],[id*=sub-modal],[class*=paybox],[data-checkout-url],a[href*="polar.sh/"],a[href*="pocketsflow.com/"]';
    var pending=0;
    function draw(){
      pending=0;
      var off=hidden()||trial()||d.documentElement.matches('.kpv15-trial,.kp-adfree-trial');
      d.querySelectorAll('[data-kp-promo]').forEach(function(link){
        var p=link.closest(panels);
        if(off||!p||p.closest('#kpnlgift-ov')||p.closest(pay)||p.querySelector(pay)||p.querySelector('iframe,form[action*="pay"]'))link.remove();
      });
      if(off||/\/(?:checkout|payment)(?:\/|$)/.test(path))return;
      d.querySelectorAll(panels).forEach(function(p){
        if(p.closest('#kpnlgift-ov,[hidden],[aria-hidden="true"],'+pay)||p.querySelector(pay+',iframe,form[action*="pay"],[data-kp-promo],'+panels.replace('dialog[open],',''))||
          p.matches('#gameview,.gameview,.mtgmodal,.mtgmodal--go,.gv-modal')||
          (p.closest('#gameview')&&!p.matches('.result--modal'))||!p.getClientRects().length||p.clientWidth<230)return;
        var h=p.querySelector('h1,h2,h3,h4,[role=heading],.km-title,.kphf-title,.mpf-tit,.mz-gate__title');
        if(!h||h.closest('button,a,form,nav')||h.closest(panels)!==p)return;
        var anchor=h.closest('header')||h;
        if(!p.contains(anchor)||anchor===p||anchor.parentElement.closest('a,button'))return;
        if(anchor.parentElement!==p&&getComputedStyle(anchor.parentElement).display==='flex'&&getComputedStyle(anchor.parentElement).flexDirection==='row')anchor=anchor.parentElement;
        if(anchor===p)return;
        var link=d.createElement('a');
        link.setAttribute('data-kp-promo','ai');
        link.href='/play/fortune/'+lang+'/consult/';
        link.style.cssText='display:flex;align-items:center;justify-content:center;box-sizing:border-box;gap:7px;max-width:100%;min-height:44px;flex-shrink:0;margin:10px auto 14px;padding:6px 10px;border:2px solid #234b95;border-radius:10px;background:#f2f7ff;color:#113574;font:700 14px/1.35 system-ui,sans-serif;text-align:center;text-decoration:none;white-space:normal;overflow-wrap:break-word';
        var tag=d.createElement('small');tag.textContent=t[0];tag.style.cssText='font:600 12px/1.3 system-ui,sans-serif;color:#475569';
        link.appendChild(tag);link.appendChild(d.createTextNode(t[2]+' →'));
        anchor.after(link);
      });
    }
    function schedule(){if(!pending)pending=w.requestAnimationFrame(draw);}
    function start(){
      if(!d.body||!w.MutationObserver)return;
      var ob=new MutationObserver(function(records){
        for(var i=0;i<records.length;i++){
          var m=records[i];
          if(m.type==='attributes'){
            if(m.target===d.documentElement||m.target.matches(panels)||m.target.querySelector(panels))return schedule();
          }else for(var j=0;j<m.addedNodes.length;j++){
            var n=m.addedNodes[j];
            if(n.nodeType===1&&(n.matches(panels+',iframe')||n.querySelector(panels)||n.closest(panels)))return schedule();
          }
        }
      });
      ob.observe(d.body,{subtree:true,childList:true,attributes:true,attributeFilter:['open','hidden','aria-hidden','aria-modal']});
      ob.observe(d.documentElement,{attributes:true,attributeFilter:['class']});
      ['km:member','kp:adfree','km:reader-unlocked'].forEach(function(k){d.addEventListener(k,schedule)});
      schedule();
    }
    if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',start,{once:true});else start();
  })();

  function hubActions(){
    var section=location.pathname.split('/').slice(1,-2).join('/');
    if(!['store','pet','play/tarot','play/brain'].includes(section)||d.getElementById('kp-hub-actions'))return;
    var host=d.querySelector('main');if(!host)return;
    var row=elem('div','kp-hub-actions');row.id='kp-hub-actions';
    row.style.cssText='display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:10px;width:calc(100% - 32px);max-width:1120px;margin:14px auto;box-sizing:border-box';
    var labels={ko:['광고 없이 전체 구독','반려친구 간식팩'],en:['Subscribe for ad-free access','Pet snack pack'],ja:['広告なしで定期購読','ペットのおやつパック'],zh:['訂閱享全站免廣告','寵物點心包'],de:['Werbefrei abonnieren','Leckerli-Paket'],fr:['S’abonner sans publicité','Pack de friandises'],es:['Suscríbete sin anuncios','Paquete de golosinas']}[lang];
    function button(label,action){
      var b=elem('button','kp-hub-action',label);
      b.type='button';b.style.cssText='min-height:44px;border:1px solid #143573;border-radius:12px;background:#123887;color:white;padding:10px 16px;font:inherit;font-weight:700;cursor:pointer';
      b.addEventListener('click',action);row.appendChild(b);
    }
    if(section==='pet'&&!d.querySelector('script[src*="sub-modal.ub"]')){
      var style=d.createElement('link');style.rel='stylesheet';style.href='/store/assets/css/sub-modal.css';d.head.appendChild(style);
      var script=d.createElement('script');script.src='/store/assets/js/sub-modal.ub1.js';d.head.appendChild(script);
    }
    if(section==='pet')button(labels[1],function(){if(w.KPPetSnacks)w.KPPetSnacks.open(10);});
    if(section!=='play/brain')button(labels[0],function(){
      if(w.KORENART_SUB_MODAL)return w.KORENART_SUB_MODAL.open();
      if(w.KPV15Spotlight)return w.KPV15Spotlight.open();
      location.assign('/store/'+lang+'/#adfree-sub');
    });
    if(section==='store')host.prepend(row);
    else {host.appendChild(row);if(!hidden())mount(row,null,'ai','hub-'+section);}
    if(section==='play/brain' && hidden())row.remove();
  }
  if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',hubActions,{once:true});else hubActions();

  ['km:member','km:reader-unlocked','kp:tickets-changed','kp:adfree'].forEach(function(name){d.addEventListener(name,update);});
  w.addEventListener('pageshow',update);w.addEventListener('storage',update);
  new MutationObserver(update).observe(d.documentElement,{attributes:true,attributeFilter:['class']});
})(window,document);
(function (g) {
  'use strict';
  if (g.KPV15 && g.KPV15.version) return;

  var VERSION = '2026-12-24-w15';
  var LANGS = ['ko', 'en', 'ja', 'zh', 'de', 'fr', 'es'];
  var AFF = {"version":"2026-12-24-w15","langs":["ko","en","ja","zh","de","fr","es"],"ko":{"tag":"제휴 추천","cta":"자세히 보기 →","ctx":{"store":[{"t":"예스이십사","d":"도서·문화 쇼핑몰","cta":"예스24에서 보기","url":"https://app.ac/xjpvPUa03","prog":"linkprice"},{"t":"인터넷교보문고","d":"도서·문화 쇼핑몰","cta":"교보문고에서 보기","url":"https://app.ac/IqDHCF273","prog":"linkprice"},{"t":"쿠팡 오늘의 특가(골드박스)","d":"로켓배송·오늘의 특가 모음","cta":"오늘의 특가 보기","url":"https://link.coupang.com/a/jKxwapcFpc","prog":"coupang"}],"play":[{"t":"쿠팡 오늘의 특가(골드박스)","d":"로켓배송·오늘의 특가 모음","cta":"오늘의 특가 보기","url":"https://link.coupang.com/a/jKxwapcFpc","prog":"coupang"},{"t":"인터넷교보문고","d":"퍼즐·수험서·도서 쇼핑몰","cta":"교보문고에서 보기","url":"https://app.ac/IqDHCF273","prog":"linkprice"},{"t":"예스이십사","d":"도서·문화 쇼핑몰","cta":"예스24에서 보기","url":"https://app.ac/xjpvPUa03","prog":"linkprice"}],"life":[{"t":"쿠팡 오늘의 특가(골드박스)","d":"로켓배송·오늘의 특가 모음","cta":"오늘의 특가 보기","url":"https://link.coupang.com/a/jKxwapcFpc","prog":"coupang"},{"t":"생수 2L","d":"쿠팡 — 생수 2L 검색 결과","cta":"생수 2L 보기","url":"https://link.coupang.com/a/jKw9Sz52gS","prog":"coupang"},{"t":"클룩","d":"항공·액티비티·호텔 예약","cta":"클룩에서 보기","url":"https://app.ac/YEwNIJS33","prog":"linkprice"}],"storeDisc":"쿠팡 파트너스·제휴 마케팅 활동의 일환으로, 구매 시 일정액의 수수료를 제공받습니다.","playDisc":"쿠팡 파트너스·제휴 마케팅 활동의 일환으로, 구매 시 일정액의 수수료를 제공받습니다.","lifeDisc":"쿠팡 파트너스·제휴 마케팅 활동의 일환으로, 구매 시 일정액의 수수료를 제공받습니다."}},"en":{"tag":"PARTNER PICK","cta":"View details →","ctx":{"store":[{"t":"12-digit calculator","d":"Amazon — 12-digit calculator","cta":"Browse on Amazon","url":"https://www.amazon.com/s?k=12%20digit%20calculator&tag=solobiztools-20","prog":"amazon"},{"t":"Wireless mouse","d":"Amazon — Wireless mouse","cta":"Browse on Amazon","url":"https://www.amazon.com/s?k=wireless%20mouse&tag=solobiztools-20","prog":"amazon"},{"t":"Klook","d":"Tours, activities and hotels","cta":"View on Klook","url":"https://app.ac/jAVzMb553","prog":"linkprice"}],"play":[{"t":"12-digit calculator","d":"Amazon — 12-digit calculator","cta":"Browse on Amazon","url":"https://www.amazon.com/s?k=12%20digit%20calculator&tag=solobiztools-20","prog":"amazon"},{"t":"Wireless mouse","d":"Amazon — Wireless mouse","cta":"Browse on Amazon","url":"https://www.amazon.com/s?k=wireless%20mouse&tag=solobiztools-20","prog":"amazon"},{"t":"Klook","d":"Tours, activities and hotels","cta":"View on Klook","url":"https://app.ac/jAVzMb553","prog":"linkprice"}],"life":[{"t":"12-digit calculator","d":"Amazon — 12-digit calculator","cta":"Browse on Amazon","url":"https://www.amazon.com/s?k=12%20digit%20calculator&tag=solobiztools-20","prog":"amazon"},{"t":"NordVPN","d":"Fast, private browsing · 30-day money-back guarantee","cta":"View details →","url":"https://www.kqzyfj.com/click-101966186-13756265","prog":"cj"},{"t":"CorelDRAW Graphics Suite 2026","d":"Pro graphic design for Windows, Mac & Web","cta":"View details →","url":"https://www.tkqlhce.com/click-101966186-17254962","prog":"cj"}],"storeDisc":"As an Amazon Associate and affiliate partner, we earn from qualifying purchases.","playDisc":"As an Amazon Associate and affiliate partner, we earn from qualifying purchases.","lifeDisc":"As an Amazon Associate and affiliate partner, we earn from qualifying purchases."}},"ja":{"tag":"提携おすすめ","cta":"詳しく見る →","ctx":{"store":[{"t":"電卓 12桁","d":"Amazon — 電卓 12桁","cta":"Amazonで探す","url":"https://www.amazon.co.jp/s?language=ja_JP&k=%E9%9B%BB%E5%8D%93%2012%E6%A1%81&tag=korenart-22","prog":"amazon"},{"t":"ワイヤレスマウス","d":"Amazon — ワイヤレスマウス","cta":"Amazonで探す","url":"https://www.amazon.co.jp/s?language=ja_JP&k=%E3%83%AF%E3%82%A4%E3%83%A4%E3%83%AC%E3%82%B9%20%E3%83%9E%E3%82%A6%E3%82%B9&tag=korenart-22","prog":"amazon"},{"t":"Klook","d":"アクティビティ・ホテル・ツアー予約","cta":"Klookで見る","url":"https://app.ac/hEwNPjS23","prog":"linkprice"}],"play":[{"t":"電卓 12桁","d":"Amazon — 電卓 12桁","cta":"Amazonで探す","url":"https://www.amazon.co.jp/s?language=ja_JP&k=%E9%9B%BB%E5%8D%93%2012%E6%A1%81&tag=korenart-22","prog":"amazon"},{"t":"ワイヤレスマウス","d":"Amazon — ワイヤレスマウス","cta":"Amazonで探す","url":"https://www.amazon.co.jp/s?language=ja_JP&k=%E3%83%AF%E3%82%A4%E3%83%A4%E3%83%AC%E3%82%B9%20%E3%83%9E%E3%82%A6%E3%82%B9&tag=korenart-22","prog":"amazon"},{"t":"Klook","d":"アクティビティ・ホテル・ツアー予約","cta":"Klookで見る","url":"https://app.ac/hEwNPjS23","prog":"linkprice"}],"life":[{"t":"電卓 12桁","d":"Amazon — 電卓 12桁","cta":"Amazonで探す","url":"https://www.amazon.co.jp/s?language=ja_JP&k=%E9%9B%BB%E5%8D%93%2012%E6%A1%81&tag=korenart-22","prog":"amazon"},{"t":"NordVPN","d":"高速・安全なVPN · 30日間返金保証","cta":"詳しく見る →","url":"https://go.nordvpn.net/aff_c?aff_id=2495&offer_id=312&url_id=2633","prog":"cj"},{"t":"CorelDRAW Graphics Suite 2026","d":"Windows・Mac・Web対応のグラフィックデザインソフト","cta":"詳しく見る →","url":"https://www.tkqlhce.com/click-101966186-17254962","prog":"cj"}],"storeDisc":"Amazonのアソシエイトおよびアフィリエイトプログラムの一員として、適格販売により収入を得ています。","playDisc":"Amazonのアソシエイトおよびアフィリエイトプログラムの一員として、適格販売により収入を得ています。","lifeDisc":"Amazonのアソシエイトおよびアフィリエイトプログラムの一員として、適格販売により収入を得ています。"}},"zh":{"tag":"聯盟推薦","cta":"查看詳情 →","ctx":{"store":[{"t":"12位計算器","d":"Amazon — 12位計算器","cta":"在 Amazon 查看","url":"https://www.amazon.com/s?k=12%20digit%20calculator&tag=solobiztools-20","prog":"amazon"},{"t":"無線滑鼠","d":"Amazon — 無線滑鼠","cta":"在 Amazon 查看","url":"https://www.amazon.com/s?k=wireless%20mouse&tag=solobiztools-20","prog":"amazon"},{"t":"Klook","d":"當地行程·體驗·飯店預訂","cta":"在 Klook 查看","url":"https://app.ac/LEwNPbS73","prog":"linkprice"}],"play":[{"t":"12位計算器","d":"Amazon — 12位計算器","cta":"在 Amazon 查看","url":"https://www.amazon.com/s?k=12%20digit%20calculator&tag=solobiztools-20","prog":"amazon"},{"t":"無線滑鼠","d":"Amazon — 無線滑鼠","cta":"在 Amazon 查看","url":"https://www.amazon.com/s?k=wireless%20mouse&tag=solobiztools-20","prog":"amazon"},{"t":"Klook","d":"當地行程·體驗·飯店預訂","cta":"在 Klook 查看","url":"https://app.ac/LEwNPbS73","prog":"linkprice"}],"life":[{"t":"12位計算器","d":"Amazon — 12位計算器","cta":"在 Amazon 查看","url":"https://www.amazon.com/s?k=12%20digit%20calculator&tag=solobiztools-20","prog":"amazon"},{"t":"NordVPN","d":"高速安全的 VPN · 30 天退款保證","cta":"查看詳情 →","url":"https://go.nordvpn.net/aff_c?aff_id=2495&offer_id=312&url_id=2664","prog":"cj"},{"t":"CorelDRAW Graphics Suite 2026","d":"支援 Windows、Mac 與 Web 的專業繪圖設計軟體","cta":"查看詳情 →","url":"https://www.tkqlhce.com/click-101966186-17254962","prog":"cj"}],"storeDisc":"作為 Amazon Associates 及聯盟行銷夥伴，我們會從符合條件的購買中獲得佣金。","playDisc":"作為 Amazon Associates 及聯盟行銷夥伴，我們會從符合條件的購買中獲得佣金。","lifeDisc":"作為 Amazon Associates 及聯盟行銷夥伴，我們會從符合條件的購買中獲得佣金。"}},"de":{"tag":"PARTNER-EMPFEHLUNG","cta":"Mehr erfahren →","ctx":{"store":[{"t":"NordVPN","d":"Schnelles, sicheres Surfen · 30 Tage Geld-zurück-Garantie","cta":"Mehr erfahren →","url":"https://www.tkqlhce.com/click-101966186-13481868","prog":"cj"},{"t":"CorelDRAW Graphics Suite 2026","d":"Professionelle Grafiksoftware für Windows, Mac & Web","cta":"Mehr erfahren →","url":"https://www.tkqlhce.com/click-101966186-17254474","prog":"cj"},{"t":"Rocket Languages","d":"Koreanisch, Japanisch, Spanisch & mehr · Online-Sprachkurse","cta":"Mehr erfahren →","url":"https://www.dpbolvw.net/click-101966186-15467038","prog":"cj"}],"play":[{"t":"NordVPN","d":"Schnelles, sicheres Surfen · 30 Tage Geld-zurück-Garantie","cta":"Mehr erfahren →","url":"https://www.tkqlhce.com/click-101966186-13481868","prog":"cj"},{"t":"CorelDRAW Graphics Suite 2026","d":"Professionelle Grafiksoftware für Windows, Mac & Web","cta":"Mehr erfahren →","url":"https://www.tkqlhce.com/click-101966186-17254474","prog":"cj"},{"t":"Rocket Languages","d":"Koreanisch, Japanisch, Spanisch & mehr · Online-Sprachkurse","cta":"Mehr erfahren →","url":"https://www.dpbolvw.net/click-101966186-15467038","prog":"cj"}],"life":[{"t":"NordVPN","d":"Schnelles, sicheres Surfen · 30 Tage Geld-zurück-Garantie","cta":"Mehr erfahren →","url":"https://www.tkqlhce.com/click-101966186-13481868","prog":"cj"},{"t":"CorelDRAW Graphics Suite 2026","d":"Professionelle Grafiksoftware für Windows, Mac & Web","cta":"Mehr erfahren →","url":"https://www.tkqlhce.com/click-101966186-17254474","prog":"cj"},{"t":"Rocket Languages","d":"Koreanisch, Japanisch, Spanisch & mehr · Online-Sprachkurse","cta":"Mehr erfahren →","url":"https://www.dpbolvw.net/click-101966186-15467038","prog":"cj"}],"storeDisc":"Diese Seite enthält Affiliate-Links (Werbung). Bei einem Kauf über diese Links erhalten wir eine Provision.","playDisc":"Diese Seite enthält Affiliate-Links (Werbung). Bei einem Kauf über diese Links erhalten wir eine Provision.","lifeDisc":"Diese Seite enthält Affiliate-Links (Werbung). Bei einem Kauf über diese Links erhalten wir eine Provision."}},"fr":{"tag":"SÉLECTION PARTENAIRE","cta":"En savoir plus →","ctx":{"store":[{"t":"NordVPN","d":"Navigation rapide et sécurisée · garantie 30 jours","cta":"En savoir plus →","url":"https://www.tkqlhce.com/click-101966186-12814529","prog":"cj"},{"t":"CorelDRAW Graphics Suite 2026","d":"Logiciel de design professionnel pour Windows, Mac et Web","cta":"En savoir plus →","url":"https://www.tkqlhce.com/click-101966186-17254962","prog":"cj"},{"t":"Rocket Languages","d":"Coréen, japonais, espagnol et plus · cours de langues en ligne","cta":"En savoir plus →","url":"https://www.dpbolvw.net/click-101966186-15467038","prog":"cj"}],"play":[{"t":"NordVPN","d":"Navigation rapide et sécurisée · garantie 30 jours","cta":"En savoir plus →","url":"https://www.tkqlhce.com/click-101966186-12814529","prog":"cj"},{"t":"CorelDRAW Graphics Suite 2026","d":"Logiciel de design professionnel pour Windows, Mac et Web","cta":"En savoir plus →","url":"https://www.tkqlhce.com/click-101966186-17254962","prog":"cj"},{"t":"Rocket Languages","d":"Coréen, japonais, espagnol et plus · cours de langues en ligne","cta":"En savoir plus →","url":"https://www.dpbolvw.net/click-101966186-15467038","prog":"cj"}],"life":[{"t":"NordVPN","d":"Navigation rapide et sécurisée · garantie 30 jours","cta":"En savoir plus →","url":"https://www.tkqlhce.com/click-101966186-12814529","prog":"cj"},{"t":"CorelDRAW Graphics Suite 2026","d":"Logiciel de design professionnel pour Windows, Mac et Web","cta":"En savoir plus →","url":"https://www.tkqlhce.com/click-101966186-17254962","prog":"cj"},{"t":"Rocket Languages","d":"Coréen, japonais, espagnol et plus · cours de langues en ligne","cta":"En savoir plus →","url":"https://www.dpbolvw.net/click-101966186-15467038","prog":"cj"}],"storeDisc":"Cette page contient des liens d'affiliation (publicité). Nous recevons une commission en cas d'achat via ces liens.","playDisc":"Cette page contient des liens d'affiliation (publicité). Nous recevons une commission en cas d'achat via ces liens.","lifeDisc":"Cette page contient des liens d'affiliation (publicité). Nous recevons une commission en cas d'achat via ces liens."}},"es":{"tag":"SELECCIÓN DE SOCIOS","cta":"Ver más →","ctx":{"store":[{"t":"NordVPN","d":"Navegación rápida y segura · garantía de 30 días","cta":"Ver más →","url":"https://go.nordvpn.net/aff_c?aff_id=2495&offer_id=314&url_id=9349","prog":"cj"},{"t":"CorelDRAW Graphics Suite 2026","d":"Software de diseño profesional para Windows, Mac y Web","cta":"Ver más →","url":"https://www.tkqlhce.com/click-101966186-17254962","prog":"cj"},{"t":"Rocket Languages","d":"Coreano, japonés, español y más · cursos de idiomas en línea","cta":"Ver más →","url":"https://www.dpbolvw.net/click-101966186-15467038","prog":"cj"}],"play":[{"t":"NordVPN","d":"Navegación rápida y segura · garantía de 30 días","cta":"Ver más →","url":"https://go.nordvpn.net/aff_c?aff_id=2495&offer_id=314&url_id=9349","prog":"cj"},{"t":"CorelDRAW Graphics Suite 2026","d":"Software de diseño profesional para Windows, Mac y Web","cta":"Ver más →","url":"https://www.tkqlhce.com/click-101966186-17254962","prog":"cj"},{"t":"Rocket Languages","d":"Coreano, japonés, español y más · cursos de idiomas en línea","cta":"Ver más →","url":"https://www.dpbolvw.net/click-101966186-15467038","prog":"cj"}],"life":[{"t":"NordVPN","d":"Navegación rápida y segura · garantía de 30 días","cta":"Ver más →","url":"https://go.nordvpn.net/aff_c?aff_id=2495&offer_id=314&url_id=9349","prog":"cj"},{"t":"CorelDRAW Graphics Suite 2026","d":"Software de diseño profesional para Windows, Mac y Web","cta":"Ver más →","url":"https://www.tkqlhce.com/click-101966186-17254962","prog":"cj"},{"t":"Rocket Languages","d":"Coreano, japonés, español y más · cursos de idiomas en línea","cta":"Ver más →","url":"https://www.dpbolvw.net/click-101966186-15467038","prog":"cj"}],"storeDisc":"Esta página contiene enlaces de afiliado (publicidad). Recibimos una comisión si compras a través de ellos.","playDisc":"Esta página contiene enlaces de afiliado (publicidad). Recibimos una comisión si compras a través de ellos.","lifeDisc":"Esta página contiene enlaces de afiliado (publicidad). Recibimos una comisión si compras a través de ellos."}}};
  var CLIENT = 'ca-pub-5399070090279363';
  var SLOT = '2322607975';
  var FALLBACK_MS = 2400;   /* AdSense 미채움 판정 대기 */

  var TXT = {
    ko: { ad: '광고' }, en: { ad: 'AD' }, ja: { ad: '広告' }, zh: { ad: '廣告' },
    de: { ad: 'ANZEIGE' }, fr: { ad: 'PUB' }, es: { ad: 'ANUNCIO' }
  };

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
  var T = TXT[LANG] || TXT.en;
  var L = (AFF && AFF[LANG]) || (AFF && AFF.ko);

  /* ---------- 상태: paid / trial / free ---------- */
  function isPaid() {
    if (g.KPDisplay && g.KPDisplay.paid()) return true;
    if (g.KNAdFree && g.KNAdFree.isAdFree()) return true;
    if (g.GAMEOK_APP_MODE || g.KP_APP_MODE || g.KP_AD_FREE) return true;
    try {
      if (g.KorenartMember && typeof g.KorenartMember.isAdFree === 'function') {
        try { if (g.KorenartMember.isAdFree()) return true; } catch (e0) {}
      }
      var m = null;
      try {
        var st = (g.KorenartMember && g.KorenartMember.getState) ? g.KorenartMember.getState() : null;
        m = st && st.member;
      } catch (e1) {}
      if (!m) { try { m = JSON.parse(localStorage.getItem('korenart_member_v1') || 'null'); } catch (e2) { m = null; } }
      if (m) {
        if (m.ad_free === true) return true;
        if (m.ad_free !== false && m.ad_free_until) {
          var t = Date.parse(m.ad_free_until);
          if (isFinite(t) && t > Date.now()) return true;
        }
      }
      try {
        if (localStorage.getItem('korenart_adfree_v1') === '1' || localStorage.getItem('knplay_adfree_v1') === '1') return true;
      } catch (e3) {}
      try {
        var u = JSON.parse(localStorage.getItem('korenart_user_v1') || 'null');
        if (u && (u.ad_free === true || u.adFree === true)) return true;
      } catch (e4) {}
    } catch (e) {}
    return false;
  }
  function isTrial() {
    if (isPaid()) return false;
    try {
      if (g.KPAdTrial && typeof g.KPAdTrial.active === 'function' && g.KPAdTrial.active()) return true;
    } catch (e) {}
    try { if (document.documentElement.classList.contains('kp-adfree-trial')) return true; } catch (e2) {}
    return false;
  }
  function state() { return isPaid() ? 'paid' : (isTrial() ? 'trial' : 'free'); }

  /* ---------- 유틸 ---------- */
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function visible(node) {
    try {
      if (!node) return false;
      var r = node.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    } catch (e) { return false; }
  }
  function ancestorHidden(node) {
    try {
      var p = node && node.parentElement;
      while (p && p !== document.body) {
        if (p.hidden) return true;
        var cs = g.getComputedStyle ? g.getComputedStyle(p) : null;
        if (cs && (cs.display === 'none' || cs.visibility === 'hidden')) return true;
        p = p.parentElement;
      }
    } catch (e) {}
    return false;
  }
  function insertAfter(ref, node) {
    if (ref && ref.parentNode) ref.parentNode.insertBefore(node, ref.nextSibling);
  }
  function schedule(fn) {
    if (g.requestAnimationFrame) g.requestAnimationFrame(function () { setTimeout(fn, 0); });
    else setTimeout(fn, 16);
  }
  function debounce(fn, ms) {
    var t = 0;
    return function () { if (t) clearTimeout(t); t = setTimeout(fn, ms || 150); };
  }
  function requestAd(host, ad, skip, result) {
    if (!host || !ad || host.__kpQueued) return;
    host.__kpQueued = true;
    var io, mo, timer, script, frame;
    // Prepare only the next reading area. No polling or refresh on scroll.
    var connection = navigator.connection;
    var slow = connection && (connection.saveData || /2g/.test(connection.effectiveType || ''));
    var ahead = Math.min(slow ? 190 : 850, Math.ceil(window.innerHeight * (slow ? .22 : .82)));
    function scheduleCheck() {
      if (!frame) frame = window.requestAnimationFrame(function () { frame = 0; start(); });
    }
    var finished = false;
    function stop() {
      if (io) io.disconnect();
      if (mo) mo.disconnect();
      if (timer) clearTimeout(timer);
      if (script) script.removeEventListener('error', failed);
      document.removeEventListener('visibilitychange', start);
      if (frame) window.cancelAnimationFrame(frame);
      if (!io) {
        window.removeEventListener('scroll', scheduleCheck, true);
        window.removeEventListener('resize', scheduleCheck);
      }
    }
    function finish(ok) {
      if (finished) return;
      finished = true;
      stop();
      if (!host.isConnected || skip()) return;
      if (!ok) ad.remove();
      result(ok);
    }
    function failed() { finish(false); }
    function check() {
      var status = ad.getAttribute('data-ad-status');
      if (status === 'filled') finish(true);
      else if (status === 'unfilled') failed();
    }
    function start() {
      if (finished || script || !host.isConnected || document.hidden || skip()) return;
      var rect = host.getBoundingClientRect();
      if (!rect.width || rect.top > innerHeight + ahead + 1 || rect.bottom < -1 || getComputedStyle(host).visibility === 'hidden') return;
      stop();
      if (navigator.onLine === false) { failed(); return; }
      var client = ad.getAttribute('data-ad-client');
      if (!/^ca-pub-\d+$/.test(client) || !/^\d+$/.test(ad.getAttribute('data-ad-slot'))) { failed(); return; }
      if (!ad.parentNode) host.insertBefore(ad, host.querySelector('.mz-adfallback'));
      ad.classList.add('adsbygoogle');
      if (!ad.offsetWidth) { failed(); return; }
      script = document.querySelector('script[src*="/adsbygoogle.js"]');
      if (!script) {
        script = document.createElement('script');
        script.async = true;
        script.crossOrigin = 'anonymous';
        script.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + encodeURIComponent(client);
      }
      script.addEventListener('error', failed);
      if (!script.isConnected) document.head.appendChild(script);
      if (window.MutationObserver) {
        mo = new MutationObserver(check);
        mo.observe(ad, { attributes: true, attributeFilter: ['data-ad-status'] });
      }
      timer = setTimeout(function () {
        check();
        if (!finished && !ad.querySelector('iframe')) failed();
      }, 6000);
      try { (window.adsbygoogle = window.adsbygoogle || []).push({}); check(); } catch (e) { failed(); }
    }
    host.__cancelAd = function () { finished = true; stop(); };
    document.addEventListener('visibilitychange', start);
    if (window.IntersectionObserver) {
      io = new IntersectionObserver(function (entries) {
        if (entries.some(function (entry) { return entry.isIntersecting; })) start();
      }, {rootMargin: '0px 0px ' + ahead + 'px 0px'});
      io.observe(host);
    } else {
      window.addEventListener('scroll', scheduleCheck, {passive:true, capture:true});
      window.addEventListener('resize', scheduleCheck, {passive:true});
      scheduleCheck();
    }
  }

  /* ---------- 제휴 카드 ---------- */
  function pickAff(ctx) {
    try {
      var c = L && L.ctx;
      var list = (c && c[ctx]) || (c && c.store) || [];
      if(LANG==='zh')list=list.filter(function(item){return item.url&&!item.url.includes('amazon.com');});
      return list.filter(function (item) {
        try {return new URL(item.url).protocol === 'https:';} catch (e) {return false;}
      }).slice(0,3);
    } catch (e) { return []; }
  }
  function discFor(ctx) {
    try { return (L.ctx && L.ctx[ctx + 'Disc']) || ''; } catch (e) { return ''; }
  }
  function affCard(it) {
    var a = document.createElement('a');
    a.className = 'kp-affcard';
    a.href = it.url;
    a.target = '_blank';
    a.rel = 'sponsored nofollow noopener';
    a.setAttribute('data-kp-aff', it.prog || '1');
    a.appendChild(el('span', 'kp-affcard__tag', L.tag || T.ad));
    a.appendChild(el('b', 'kp-affcard__t', it.t));
    if (it.d) a.appendChild(el('span', 'kp-affcard__d', it.d));
    a.appendChild(el('span', 'kp-affcard__cta', it.cta || L.cta || '→'));
    return a;
  }

  function fillAff(box, ctx) {
    var wrap = box.querySelector('.kp-adbox__aff');
    if (!wrap) return;
    while (wrap.firstChild) wrap.removeChild(wrap.firstChild);
    var list = pickAff(ctx);
    for (var i = 0; i < list.length; i++) wrap.appendChild(affCard(list[i]));
    var d = box.querySelector('.kp-adbox__disc');
    if (d) d.textContent = discFor(ctx);
  }

  function mountAdsense(box) {
    var host = box.querySelector('.kp-adbox__ad');
    var ad = document.createElement('ins');
    ad.style.display = 'block';
    ad.dataset.adClient = CLIENT;
    ad.dataset.adSlot = SLOT;
    ad.dataset.adFormat = 'auto';
    ad.dataset.fullWidthResponsive = 'true';
    (g.KPDisplay ? g.KPDisplay.request : requestAd)(host, ad, function () {return state() !== 'free';}, function (filled) {
      box.dataset.kpFallback = filled ? '0' : '1';
      if (!filled && !box.querySelector('.kp-affcard[href]')) box.hidden=true;
    });
  }

  /* ---------- 광고 박스 생성 (규칙 ㉗·㉙ — 1칸 번갈아 순환 공용 카드) ---------- */
  function buildBox(id, ctx, opts) {
    opts = opts || {};
    if (state() === 'paid') return null;
    var existing = document.querySelector('[data-kp-adbox="' + id + '"]');
    if (existing) return existing;
    var box = document.createElement('div');
    box.className = 'kp-adbox kp-rot-box';
    box.setAttribute('data-kp-adbox', id);
    box.setAttribute('data-kp-fallback', '1');
    box.setAttribute('data-kp-rot-box', id);
    KPRotFill(box, { id: id, ctx: ctx });
    return box;
  }

  /* ---------- 기존 AdSense 슬롯(shop/community/fortune/tarot/play) 미채움 → 제휴 폴백 ---------- */
  function watchSlot(host, ctx, key) {
    if (!host || host.__kpv15w || host.closest('#gameview') || state() === 'paid') return;
    host.__kpv15w = true;
    var id = 'aff-for-' + key;
    var guide = host.querySelector('[data-kp-adfb]');
    function fallback() {
      /* 규칙 ㉗ — AdSense 미채움(unfilled)이면 빈 박스/여백을 만들지 않고 0px 로 접는다 */
      if (!host.isConnected) return;
      host.style.display = 'none';
      host.dataset.kpState = 'empty';
      host.dataset.mzState = 'collapsed';
    }
    var ad = host.querySelector('ins.adsbygoogle');
    if (host.classList.contains('mz-adslot') && ad) {
      ad.remove();
      if (state() === 'trial') { fallback(); return; }
      host.dataset.kpReady = '1';
      (g.KPDisplay ? g.KPDisplay.request : requestAd)(host, ad, function () {return state() !== 'free';}, function (ok) {
        if (!ok) fallback();
      });
      return;
    }
    function check() {
      if (state() === 'paid' || !host.isConnected || host.closest('#gameview')) return;
      var ins = host.querySelector('ins.adsbygoogle');
      var status = ins && ins.getAttribute('data-ad-status');
      var old = document.querySelector('[data-kp-adbox="' + id + '"]');
      if (status === 'filled' || (ins && status !== 'unfilled')) {
        if (old) { old.remove(); host.style.removeProperty('display'); delete host.dataset.kpState; }
        return;
      }
      if (status === 'unfilled' || host.dataset.mzState === 'collapsed' || isTrial()) fallback();
    }
    new MutationObserver(check).observe(host, {childList:true, subtree:true, attributes:true, attributeFilter:['data-ad-status','data-mz-state']});
    check();
  }

  /* ---------- 스토어 목록 ---------- */
  var catalogLayout = null;
  function initCatalogLayout() {
    if (catalogLayout) { catalogLayout(); return; }
    if (!g.KPInline || typeof g.KPInline.mount !== 'function') return;
    var shop = KIND === 'shop';
    var items = Object.create(null);
    var pending = debounce(update, 90);
    function place(parent, before, kind, key) {
      if (!parent || !visible(parent) || parent.hidden || ancestorHidden(parent)) return null;
      var node = items[key];
      if (!node || !node.isConnected) {
        node = g.KPInline.mount(parent, before, kind, key);
        if (!node) return null;
        items[key] = node;
        node.setAttribute('data-kp-catalog', key);
        node.style.gridColumn = '1 / -1';
        node.style.minWidth = '0';
        node.style.maxWidth = '100%';
        node.style.boxSizing = 'border-box';
      } else if (node.parentElement !== parent || node.nextElementSibling !== before) {
        parent.insertBefore(node, before);
      }
      return node;
    }
    function forget(key) {
      var node = items[key];
      if (!node) return;
      if (node.__cancelAd) node.__cancelAd();
      node.remove();
      delete items[key];
    }
    function children(parent, selector) {
      return Array.from(parent.children).filter(function (e) {
        return e.matches(selector) && !e.hidden && visible(e);
      });
    }
    function gridBreak(id, selector, key) {
      var grid = document.getElementById(id);
      if (!grid || grid.hidden || !visible(grid)) return;
      var cards = children(grid, selector);
      var cols = g.getComputedStyle(grid).gridTemplateColumns.split(' ').length;
      var rows = Math.ceil(cards.length / cols);
      if (cards.length < 8 || rows < 2 || grid.querySelector('[data-mz-midblock="grid"]')) {
        forget(key); forget(key + '-ai'); return;
      }
      var at = Math.floor(rows / 2) * cols;
      place(grid, cards[at], 'ad', key);
      var late = Math.floor(rows * 0.8) * cols;
      if (!shop && cards.length >= 24 && late >= at + cols * 2 && late < cards.length - 1) {
        place(grid, cards[late], 'ai', key + '-ai');
      } else forget(key + '-ai');
    }
    function bookstore() {
      var picks = document.getElementById('top3');
      if (picks && visible(picks)) {
        var edge = picks.nextElementSibling;
        if (edge && edge === items['store-popular']) edge = edge.nextElementSibling;
        if (!document.querySelector('#ai-consult-hub, [data-mz-ad=top-slim]')) place(picks.parentElement, edge, 'ad', 'store-popular');
        else forget('store-popular');
      }
      var list = document.getElementById('catShowcase');
      if (list && !list.hidden && visible(list)) {
        var groups = children(list, '.catshow__sec');
        var split = Math.floor(groups.length / 2);
        if (split) place(list, groups[split], 'ad', 'store-categories');
        else forget('store-categories');
        if (groups.length >= 7) place(list, groups[Math.floor(groups.length * 0.8)], 'ai', 'store-categories-ai');
        else forget('store-categories-ai');
      }
      if (list || !document.querySelector('script[src*="catnav.js"]')) {
        gridBreak('catalogGrid', '.card:not(.mhide)', 'store-results');
      }
    }
    function shopping() {
      gridBreak('shBest', '.sh-pick', 'shop-best');
      var list = document.getElementById('shCatBlocks');
      if (!list) return;
      var gaps = list.querySelectorAll('[data-w156-card="ad"].sh-ad');
      gaps.forEach(function (slot, i) {
        if (slot.__kpv15w && !slot.hasAttribute('data-kp-catalog-anchor')) return;
        var key = 'shop-category-' + i;
        if (!place(list, slot, 'ad', key)) return;
        slot.querySelectorAll('ins.adsbygoogle').forEach(function (old) { old.remove(); });
        slot.setAttribute('data-kp-catalog-anchor', key);
        slot.hidden = true;
        slot.style.display = 'none';
      });
      var sections = children(list, '.sh-catblock');
      if (!gaps.length && sections.length >= 3) place(list, sections[Math.floor(sections.length / 2)], 'ad', 'shop-categories');
      if (!list.querySelector('[data-w156-card="consult"]') && sections.length >= 6) {
        place(list, sections[sections.length - 2], 'ai', 'shop-categories-ai');
      }
    }
    function update() {
      if (isPaid() || isTrial()) {
        Object.keys(items).forEach(forget);
        return;
      }
      if (shop) shopping();
      else bookstore();
    }
    catalogLayout = update;
    var root = document.getElementById(shop ? 'shMain' : 'catalog');
    if (root && g.MutationObserver) {
      new MutationObserver(function (changes) {
        if (changes.some(function (m) {
          return m.target.matches('#catalogGrid,#catShowcase,#catalog,#shBest,#shCatBlocks,#catalogGrid>.card,.catshow__sec');
        })) pending();
      }).observe(root, {childList:true,subtree:true,attributes:true,attributeFilter:['class','hidden']});
    }
    g.addEventListener('resize',pending);
    update();
  }
  function initStore() {
    if (KIND === 'store' && g.KPInline && typeof g.KPInline.mount === 'function') { initCatalogLayout(); return; }
    /* 1) #top3 아래 — 첫 화면 근처 첫 유효타 */
    try {
      var t3 = document.getElementById('top3');
      if (t3 && !document.querySelector('[data-kp-adbox="top3"]')) {
        var b = buildBox('top3', 'store');
        if (b) insertAfter(t3, b);
      }
    } catch (e0) {}

    /* 2) #catShowcase 분류 2블록마다 */
    var sig = '';
    function decorateShowcase() {
      var sc = document.getElementById('catShowcase');
      if (!sc) return;
      var secs = [];
      var ch = sc.children;
      for (var i = 0; i < ch.length; i++) {
        if (ch[i].classList && ch[i].classList.contains('catshow__sec')) secs.push(ch[i]);
      }
      var nsig = secs.length + ':' + (secs[0] ? (secs[0].getAttribute('data-shw') || '') : '');
      if (!sig) sig = nsig;
      if (nsig === sig && sc.querySelector('[data-kp-adbox^="show-"]')) return;
      sig = nsig;
      var olds = sc.querySelectorAll('[data-kp-adbox^="show-"]');
      for (var j = 0; j < olds.length; j++) { if (olds[j].parentNode) olds[j].parentNode.removeChild(olds[j]); }
      if (secs.length < 2) return;
      var n = 0;
      for (var k = 0; k < secs.length; k++) {
        if ((k + 1) % 2 === 0 && k !== secs.length - 1) {
          n++;
          var box = buildBox('show-' + n, 'store');
          if (box) insertAfter(secs[k], box);
        }
      }
    }
    function attachShowcase() {
      var sc = document.getElementById('catShowcase');
      if (!sc) return false;
      if (sc.__kpv15) { decorateShowcase(); return true; }
      sc.__kpv15 = 1;
      decorateShowcase();
      try {
        new MutationObserver(function () { schedule(decorateShowcase); }).observe(sc, { childList: true });
      } catch (e) {}
      return true;
    }
    if (!attachShowcase()) {
      try {
        var mo = new MutationObserver(function () { if (attachShowcase()) { try { mo.disconnect(); } catch (e) {} } });
        mo.observe(document.body, { childList: true, subtree: true });
        setTimeout(function () { try { mo.disconnect(); } catch (e) {} attachShowcase(); }, 9000);
      } catch (e1) {}
    }

    /* 3) 분류 탭 선택 시 #catalogGrid (보일 때만) 8번째 카드 뒤 1곳 */
    var decorateGrid = debounce(function () {
      if (isPaid()) return;
      var grid = document.getElementById('catalogGrid');
      if (!grid) return;
      var prev = document.querySelector('[data-kp-adbox="grid"]');
      var gridHidden = grid.hidden || !visible(grid);
      if (gridHidden) {
        if (prev && prev.parentNode) prev.parentNode.removeChild(prev);
        return;
      }
      var cards = [];
      var c = grid.children;
      for (var i = 0; i < c.length; i++) {
        if (c[i].classList && c[i].classList.contains('card') && !c[i].classList.contains('mhide')) cards.push(c[i]);
      }
      if (cards.length < 9) {
        if (prev && prev.parentNode) prev.parentNode.removeChild(prev);
        return;
      }
      var anchor = cards[7];
      var box = prev && prev.parentNode === grid ? prev : buildBox('grid', 'store');
      if (!box) return;
      if (anchor.nextSibling !== box) grid.insertBefore(box, anchor.nextSibling);
    }, 140);
    try {
      var grid = document.getElementById('catalogGrid');
      if (grid) {
        new MutationObserver(decorateGrid).observe(grid, { attributes: true, subtree: true, attributeFilter: ['class'] });
      }
      var show = document.getElementById('catShowcase');
      if (show) new MutationObserver(decorateGrid).observe(show, { attributes: true, attributeFilter: ['hidden'] });
      decorateGrid();
    } catch (e2) {}
  }

  /* ---------- 사주·운세: 입력 화면에는 app.js 가 아직 광고를 그리지 않는다 → 상단 1곳 먼저 ---------- */
  function initFortune() {
    try {
      if (document.getElementById('kp-rot-fortune-top')) return;
      var fc = document.getElementById('form-card');
      if (fc && fc.parentNode) mountRot(fc.parentNode, fc.nextSibling, 'kp-rot-fortune-top');
      var rep = document.getElementById('report');
      if (rep && rep.parentNode) mountRot(rep.parentNode, rep.nextSibling, 'kp-rot-fortune-bottom');
    } catch (e) {}
  }

  /* ---------- 반려친구 방 ---------- */
  function initPet() {
    try {
      var ad = document.getElementById('adoptView');
      if (ad && !document.querySelector('[data-kp-adbox="pet-top"]')) {
        var w1 = el('div', 'kpa-adwrap');
        var b1 = buildBox('pet-top', 'life');
        if (b1) { w1.appendChild(b1); insertAfter(ad, w1); }
      }
    } catch (e0) {}
    try {
      var cta = document.getElementById('ctaCard');
      if (cta && !document.querySelector('[data-kp-adbox="pet-room"]')) {
        var w2 = el('div', 'kpa-adwrap');
        var b2 = buildBox('pet-room', 'life');
        if (b2) { w2.appendChild(b2); insertAfter(cta, w2); }
      }
    } catch (e1) {}
  }

  /* ---------- 페이지 판별 & 부트 ---------- */
  function kindOf(path) {
    if (/^\/store\/(ko|en|ja|zh|de|fr|es)\/(?:index\.html)?$/.test(path)) return 'store';
    if (/^\/play\/(ko|en|ja|zh|de|fr|es)\/(?:index\.html)?$/.test(path)) return 'play';
    if (/^\/play\/fortune\//.test(path)) return 'fortune';
    if (/^\/play\/tarot\//.test(path)) return 'tarot';
    if (/^\/shop\//.test(path)) return 'shop';
    if (/^\/community\//.test(path)) return 'community';
    if (/^\/pet\//.test(path)) return 'pet';
    return 'other';
  }
  var KIND = kindOf(String(location.pathname || ''));

  function initSlotFallback() {
    var ctx = KIND === 'play' ? 'play' : 'life';
    var slots = document.querySelectorAll('.mz-adslot');
    for (var i = 0; i < slots.length; i++) {
      if (KIND === 'shop' && slots[i].closest('[data-kp-catalog],[data-kp-catalog-anchor]')) continue;
      if (slots[i].closest && (slots[i].closest('.kp-adbox') || slots[i].closest('#gameview'))) continue;   /* G28 게임뷰 안 제휴 박스 금지 */
      watchSlot(slots[i], ctx, 'mz' + i);
    }
    var as = document.querySelectorAll('.ad-slot');
    for (var j = 0; j < as.length; j++) {
      /* G28 게임뷰(.kp-adbox 386×164 대국판 가림 98,905px²) — 게임뷰 안 .ad-slot 에는 폴백 박스를 절대 끼워 넣지 않는다. 결과 모달 아래 노출은 play.css 가 담당 */
      if (as[j].closest && (as[j].closest('.kp-adbox') || as[j].closest('#gameview'))) continue;
      watchSlot(as[j], ctx, 'as' + j);
    }
  }

  var initialized = false;
  function boot() {
    var paid = isPaid();
    document.documentElement.classList.toggle('kpv15-paid',paid);
    document.documentElement.classList.toggle('kpv15-trial',!paid && isTrial());
    if (catalogLayout) { try { catalogLayout(); } catch (e0) {} }
    if (paid) {
      document.querySelectorAll('.kp-adbox__ad,.mz-adslot').forEach(function (slot) {
        if (slot.__cancelAd) slot.__cancelAd();
      });
      document.querySelectorAll('.kp-adbox,.kpa-adwrap,.kp-spot,.mz-adslot ins.adsbygoogle').forEach(function (el) {el.remove();});
      return;
    }
    if (initialized) return;
    initialized = true;
    try { if (KIND === 'store') initStore(); else if (KIND === 'shop') initCatalogLayout(); } catch (e1) {}
    try { if (KIND === 'fortune' && !document.getElementById('consultApp')) initFortune(); } catch (e4) {}
    try { if (KIND === 'pet') initPet(); } catch (e2) {}
    try { if (KIND === 'shop' || KIND === 'community' || KIND === 'fortune' || KIND === 'tarot' || KIND === 'play') initSlotFallback(); } catch (e3) {}
    try { if (KIND === 'play') initPlayHubRot(); } catch (e6) {}
  }

  // PR#103G — 게임 중 상단 하우스 배너: 4종 40초 로테이션(유효 노출일 때만 · 탭 숨김 일시정지 · 페이드 전환)
  //   · AdSense(ins.adsbygoogle/iframe)가 있으면 절대 손대지 않는다.
  //   · 결과 모달 가드: hidden 결과 모달(.result--modal[hidden])은 무시 → 결과 닫고 종료 바가 뜨면 배너가 다시 보인다.
  var GAME_HOUSE_MS = 40000;
  var GAME_HOUSES = {
    ko: [
      { u: '/play/fortune/ko/consult/', t: 'AI 정밀 인생 리포트 · 고민이 막힐 때 기준을 잡아 보세요', s: 'AI 정밀 인생 리포트' },
      { u: '/play/fortune/ko/', t: '오늘의 사주·운세 무료로 보기 · 타로·별자리까지', s: '오늘의 무료 사주·운세' },
      { u: '/store/ko/', t: '베스트 교재·웹툰 보러 가기', s: '베스트 교재·웹툰' },
      { u: '/store/ko/#adfree-sub', t: '광고 없는 구독 월 ₩2,900 · 결제창 심사 준비 중', s: '광고 없는 구독 월 ₩2,900' }
    ],
    en: [
      { u: '/play/fortune/en/consult/', t: 'AI Life Reflection Report · your strengths and patterns in one AI report', s: 'AI Life Reflection Report' },
      { u: '/play/fortune/en/', t: 'Free horoscope for today · tarot and birth chart', s: 'Free horoscope & tarot' },
      { u: '/store/en/', t: 'Browse the best guides and webtoons', s: 'Best guides & webtoons' },
      { u: '/store/en/#adfree-sub', t: 'Ad-free subscription · $2.20/month', s: 'Ad-free subscription' }
    ],
    ja: [
      { u: '/play/fortune/ja/consult/', t: 'AI 自己分析レポート · 7つの問いで整理する自分だけのパターン', s: 'AI 自己分析レポート' },
      { u: '/play/fortune/ja/', t: '今日の無料占い · タロット・星座', s: '今日の無料占い' },
      { u: '/store/ja/', t: '人気の教材・ウェブトゥーンを見る', s: '人気の教材・ウェブトゥーン' },
      { u: '/store/ja/#adfree-sub', t: '広告なしの月額プラン · ¥360/月', s: '広告なし月額プラン ¥360/月' }
    ],
    zh: [
      { u: '/play/fortune/zh/consult/', t: 'AI 自我探索報告 · 迷惘時整理判斷的依據', s: 'AI 自我探索報告' },
      { u: '/play/fortune/zh/', t: '今日免費命理運勢 · 塔羅・星座', s: '今日免費命理運勢' },
      { u: '/store/zh/', t: '熱門教材・漫畫線上看', s: '熱門教材・漫畫' },
      { u: '/store/zh/#adfree-sub', t: '無廣告月費方案 · NT$80/月', s: '無廣告月費方案 NT$80/月' }
    ],
    de: [
      { u: '/play/fortune/de/consult/', t: 'KI-Reflexionsbericht · Deine Stärken und Muster in einem KI-Bericht', s: 'KI-Reflexionsbericht' },
      { u: '/play/fortune/de/', t: 'Kostenloses Horoskop für heute · Tarot & Sternzeichen', s: 'Horoskop für heute' },
      { u: '/store/de/', t: 'Beliebte Ratgeber & Webtoons entdecken', s: 'Ratgeber & Webtoons' },
      { u: '/store/de/#adfree-sub', t: 'Werbefreies Abo · 2,10 €/Monat', s: 'Werbefreies Abo 2,10 €/Monat' }
    ],
    fr: [
      { u: '/play/fortune/fr/consult/', t: 'Rapport IA de réflexion · des repères quand tout semble bloqué', s: 'Rapport IA de réflexion' },
      { u: '/play/fortune/fr/', t: 'Horoscope gratuit du jour · tarot et signes', s: 'Horoscope du jour' },
      { u: '/store/fr/', t: 'Les guides et webtoons les plus lus', s: 'Guides et webtoons' },
      { u: '/store/fr/#adfree-sub', t: 'Abonnement sans pub · 2,10 €/mois', s: 'Abonnement sans pub 2,10 €/mois' }
    ],
    es: [
      { u: '/play/fortune/es/consult/', t: 'Informe de reflexión con IA · criterios claros cuando tienes que decidir', s: 'Informe de reflexión con IA' },
      { u: '/play/fortune/es/', t: 'Horóscopo gratis de hoy · tarot y signos', s: 'Horóscopo de hoy' },
      { u: '/store/es/', t: 'Guías y webtoons más leídos', s: 'Guías y webtoons' },
      { u: '/store/es/#adfree-sub', t: 'Suscripción sin anuncios · 2,10 €/mes', s: 'Suscripción sin anuncios 2,10 €/mes' }
    ]
  };
  /* ============================================================
     2027-01-02 규칙 ㉚ (#131894·#131908) — 게임 화면 상단 1칸 = 자체 고단가 순환
     AI 정밀 인생 리포트 → 말로하자 앱 → 월간 구독 → 반려친구 간식팩
     · 규칙 ㉙ 슬림 가로형 표준(진파랑 #1e3a8a 테두리 · 남색 배지 · 제목 1줄 ·
       설명 최대 2줄 · 오렌지 CTA #C2410C)을 게임 화면 높이(64px)에 맞춘 컴팩트 변형
     · 중앙·좌우 대칭(가로 100%, 좌우 4px) · 옛 밑줄 링크("광고 · …") 완전 제거
     · AdSense(ins.adsbygoogle/iframe)가 있으면 절대 손대지 않는다.
     ============================================================ */
  var GAME_STRIP = {
    ko: [
      { bd: '🔮 AI 정밀 인생 리포트', t: 'AI 정밀 인생 리포트', d: '₩1,900 · 총 5회 · A4/PDF 저장 (광고 0%)', cta: '리포트 보기 →', u: '/play/fortune/ko/consult/' },
      { bd: '✨ 말로하자 · 추천', t: '말로하자', d: '월 ₩1,900 · 말로 쓰면 끝나는 문자·메모', cta: '앱 보기 →', u: '/voicenotes/ko/' },
      { bd: '💛 월간 구독', t: '광고 없이 전 사이트', d: '월 ₩2,900 · PDF·EPUB 소장 월 1권', cta: '구독 보기 →', u: '/store/ko/#adfree-sub' },
      { bd: '🦴 반려친구 간식팩', t: '반려친구 간식팩', d: '₩2,900 · 간식 10개팩', cta: '간식 보기 →', u: '/pet/ko/' }
    ],
    en: [
      { bd: '🔮 AI Life Guide', t: 'AI Life Guide', d: '$2.49 · 7 questions · A4/PDF (0% ads)', cta: 'Start a reading →', u: '/play/fortune/en/consult/' },
      { bd: '✨ SayNSend · Recommended', t: 'SayNSend', d: '$1.49/mo · Just talk, then send — voice text & memo', cta: 'Get the app →', u: '/voicenotes/en/' },
      { bd: '💛 Monthly subscription', t: 'Ad-free across the site', d: '$2.20/mo · 1 PDF·EPUB to keep each month', cta: 'See plans →', u: '/store/en/#adfree-sub' },
      { bd: '🦴 Pet treat pack', t: 'Pet treat pack', d: '$2.20 · 10-treat pack', cta: 'See treats →', u: '/pet/en/' }
    ],
    ja: [
      { bd: '🔮 AI 自己分析レポート', t: 'AI 自己分析レポート', d: '¥380 · 全7回 · A4/PDF 保存（広告 0%）', cta: 'レポートを見る →', u: '/play/fortune/ja/consult/' },
      { bd: '✨ 声でおくる · おすすめ', t: '声でおくる', d: '月額 ¥200 · 話すだけで、文字・メモ送信', cta: 'アプリを見る →', u: '/voicenotes/ja/' },
      { bd: '💛 月額プラン', t: '広告なしで全サイト', d: '月額 ¥360 · PDF・EPUB 毎月1冊保存', cta: 'プランを見る →', u: '/store/ja/#adfree-sub' },
      { bd: '🦴 おやつパック', t: 'おやつパック', d: '¥360 · おやつ10個パック', cta: 'おやつを見る →', u: '/pet/ja/' }
    ],
    zh: [
      { bd: '🔮 AI 自我探索報告', t: 'AI 自我探索報告', d: 'NT$79 · 共 7 次 · A4／PDF 保存（廣告 0%）', cta: '前往報告 →', u: '/play/fortune/zh/consult/' },
      { bd: '✨ 用講的 · 推薦', t: '用講的', d: '每月 NT$49 · 說話轉文字・傳訊息', cta: '查看 App →', u: '/voicenotes/zh-tw/' },
      { bd: '💛 月繳方案', t: '全站無廣告', d: '每月 NT$80 · 每月保存 1 本 PDF·EPUB', cta: '查看方案 →', u: '/store/zh/#adfree-sub' },
      { bd: '🦴 寵物點心包', t: '寵物點心包', d: 'NT$80 · 10 個點心包', cta: '看點心 →', u: '/pet/zh/' }
    ],
    de: [
      { bd: '🔮 KI-Reflexionsbericht', t: 'KI-Reflexionsbericht', d: '1,99 € · 7 Fragen · A4/PDF (0 % Werbung)', cta: 'Zum Bericht →', u: '/play/fortune/de/consult/' },
      { bd: '✨ EinfachSagen · Empfehlung', t: 'EinfachSagen', d: '1,49 €/Monat · Einfach sprechen und senden', cta: 'App ansehen →', u: '/voicenotes/de/' },
      { bd: '💛 Monatsabo', t: 'Werbefrei auf der ganzen Seite', d: '2,10 €/Monat · 1 PDF·EPUB pro Monat', cta: 'Abo ansehen →', u: '/store/de/#adfree-sub' },
      { bd: '🦴 Leckerli-Pack', t: 'Leckerli-Pack', d: '2,10 € · 10er-Pack Leckerli', cta: 'Leckerli holen →', u: '/pet/de/' }
    ],
    fr: [
      { bd: '🔮 Rapport IA de Réflexion', t: 'Rapport IA de Réflexion', d: '1,99 € · 7 questions · A4/PDF (0 % pub)', cta: 'Voir le rapport →', u: '/play/fortune/fr/consult/' },
      { bd: '✨ Dis-le · Recommandé', t: 'Dis-le', d: '1,49 €/mois · Parle, puis envoie — voix en texte', cta: "Voir l'appli →", u: '/voicenotes/fr/' },
      { bd: '💛 Abonnement mensuel', t: 'Sans pub sur tout le site', d: '2,10 €/mois · 1 PDF·EPUB à garder par mois', cta: 'Voir les offres →', u: '/store/fr/#adfree-sub' },
      { bd: '🦴 Pack de friandises', t: 'Pack de friandises', d: '2,10 € · pack de 10 friandises', cta: 'Voir friandises →', u: '/pet/fr/' }
    ],
    es: [
      { bd: '🔮 Guía IA de Vida', t: 'Guía IA de Vida', d: '1,99 € · 7 preguntas · A4/PDF (0 % anuncios)', cta: 'Ir al informe →', u: '/play/fortune/es/consult/' },
      { bd: '✨ SoloHabla · Recomendada', t: 'SoloHabla', d: '1,49 €/mes · Habla y envía — voz a texto', cta: 'Ver la app →', u: '/voicenotes/es/' },
      { bd: '💛 Suscripción mensual', t: 'Sin anuncios en toda la web', d: '2,10 €/mes · 1 PDF·EPUB al mes', cta: 'Ver planes →', u: '/store/es/#adfree-sub' },
      { bd: '🦴 Pack de premios', t: 'Pack de premios', d: '2,10 € · pack de 10 premios', cta: 'Ver premios →', u: '/pet/es/' }
    ]
  };
  function gameStripCss() {
    if (document.getElementById('kp-gstrip-css')) return;
    try {
      var st = document.createElement('style'); st.id = 'kp-gstrip-css';
      st.textContent = '.kp-gstrip{position:relative;display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"bd btn" "t btn" "d btn";align-items:center;column-gap:8px;row-gap:1px;box-sizing:border-box;width:100%;height:64px;padding:6px 10px;border:1.5px solid #1e3a8a;border-radius:16px;background:#F3F7FF;box-shadow:0 2px 8px -4px rgba(16,54,139,.35);overflow:hidden;font-family:"Pretendard Variable",Pretendard,"Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic","Segoe UI",system-ui,-apple-system,Roboto,"Hiragino Sans","Noto Sans JP","Microsoft YaHei","PingFang TC","Noto Sans TC",sans-serif;text-align:left;line-height:1.25;text-decoration:none;color:inherit}'
        + '.kp-gstrip__bd{grid-area:bd;justify-self:start;display:inline-block;max-width:100%;background:#1E4FBF;color:#fff;border-radius:999px;padding:2px 7px;font-size:10.5px;font-weight:800;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-decoration:none}'
        + '.kp-gstrip__t{grid-area:t;display:block;font-size:15px;font-weight:900;line-height:1.2;color:#14232B;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
        + '.kp-gstrip__d{grid-area:d;display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical;overflow:hidden;font-size:11px;font-weight:700;line-height:1.3;color:#475569;white-space:nowrap;text-overflow:ellipsis;text-decoration:none}'
        + '.kp-gstrip__btn{grid-area:btn;align-self:center;display:inline-flex;align-items:center;justify-content:center;min-height:34px;padding:6px 10px;border-radius:14px;background:#C2410C;color:#fff;font-size:11.5px;font-weight:900;line-height:1.2;white-space:nowrap;text-align:center;text-decoration:none}'
        + '@media (max-width:400px){.kp-gstrip{padding:6px 8px;column-gap:6px}.kp-gstrip__t{font-size:14.5px}.kp-gstrip__btn{padding:6px 8px;font-size:11px}}'
        + 'html:root:root body.playing #gameview #gv-ad-top#gv-ad-top[data-kp-band]{padding:0 4px!important;height:auto!important;max-width:none!important;align-self:stretch!important;overflow:visible!important}'+ 'html:root:root body.playing #gameview #gv-ad-top#gv-ad-top[data-kp-band]>a.kp-gstrip[data-kp-gstrip]{display:grid!important;align-items:center!important;justify-content:initial!important;width:100%!important;height:64px!important;max-height:64px!important;min-height:64px!important;font-size:inherit!important;line-height:1.25!important;padding:6px 8px!important;color:inherit!important;text-decoration:none!important;border:1.5px solid #1e3a8a!important;border-radius:16px!important;background:#F3F7FF!important;box-sizing:border-box!important}'+ '@media print{.kp-gstrip{display:none!important}}';
      (document.head || document.documentElement).appendChild(st);
    } catch (eC) {}
  }
  function gameBand(){
    var bar=document.getElementById('gv-ad-top');
    if(!bar)return;
    if(bar.getAttribute('data-kpg')==='1')return;   /* 이미 새 카드로 교체 완료 */
    if(bar.querySelector('ins.adsbygoogle,iframe'))return;   /* AdSense 유닛이 있으면 절대 건드리지 않는다 */
    var slides=GAME_STRIP[LANG]||GAME_STRIP.en;
    gameStripCss();
    bar.setAttribute('data-kp-house-band','1');
    bar.setAttribute('data-kpg','1');
    var idx=0, timer=0, swapT=0;
    var card=document.createElement('a');
    card.className='kp-gstrip';
    card.setAttribute('data-kp-gstrip','1');
    card.rel='noopener';
    var bd=document.createElement('span'); bd.className='kp-gstrip__bd';
    var tt=document.createElement('b'); tt.className='kp-gstrip__t';
    var dd=document.createElement('span'); dd.className='kp-gstrip__d';
    var bt=document.createElement('span'); bt.className='kp-gstrip__btn';
    card.appendChild(bd); card.appendChild(tt); card.appendChild(dd); card.appendChild(bt);
    /* 가드: 결과 모달이 보이는 동안 상단 카드를 가린다(닫으면 다시 보임) */
    if(!document.getElementById('kp-gstrip-guard')){
      var guard=document.createElement('style'); guard.id='kp-gstrip-guard';
      guard.textContent='body:has(.result--modal:not([hidden])) #gv-ad-top[data-kp-band]{visibility:hidden!important}';
      document.head.appendChild(guard);
    }
    /* 상단 띠 컨테이너: 얇은 32px 밑줄 링크 → 64px 슬림 카드 1칸 (가로 100% · 좌우 대칭) */
    bar.style.cssText='position:static!important;flex:0 0 auto!important;display:block!important;height:auto!important;min-height:0!important;max-width:none!important;width:100%!important;min-width:0!important;margin:0!important;padding:0 4px!important;box-sizing:border-box!important;border:0!important;background:transparent!important;border-radius:0!important;overflow:visible!important;white-space:normal!important;line-height:normal!important;text-align:left!important;align-self:stretch!important;color:inherit!important;box-shadow:none!important';
    function adUnitInBar(){ return !!(bar.querySelector('ins.adsbygoogle,iframe')); }
    function paidOrTrial(){ return state()!=='free' || document.documentElement.matches('.kn-adfree,.mz-adfree,.kpv15-paid,.kp-paid-content'); }
    function eligible(){
      try{
        if(paidOrTrial())return false;
        if(document.visibilityState && document.visibilityState!=='visible')return false;
        if(adUnitInBar())return false;
        if(document.querySelector('.result--modal:not([hidden])'))return false;
        if(bar.getClientRects().length===0)return false;
        var cs=g.getComputedStyle(bar);
        if(cs.display==='none'||cs.visibility==='hidden')return false;
        var r=bar.getBoundingClientRect();
        if(r.width<20||r.height<8)return false;
        if(r.bottom<=0||r.top>=(g.innerHeight||document.documentElement.clientHeight))return false;
        return true;
      }catch(e){return false;}
    }
    function stop(){ if(timer){clearTimeout(timer);timer=0;} }
    function arm(ms){ stop(); if(!eligible())return; timer=setTimeout(tick, ms==null?GAME_HOUSE_MS:ms); }
    function paint(){
      var s=slides[idx];
      card.setAttribute('href',s.u);
      card.setAttribute('data-kp-house',String(idx));
      card.setAttribute('aria-label',s.bd+' — '+s.t);
      bd.textContent=s.bd; tt.textContent=s.t; dd.textContent=s.d; bt.textContent=s.cta;
    }
    function next(fade){
      idx=(idx+1)%slides.length;
      if(fade===false||(g.matchMedia&&g.matchMedia('(prefers-reduced-motion: reduce)').matches)){ paint(); return; }
      card.style.opacity='0';
      if(swapT)clearTimeout(swapT);
      swapT=setTimeout(function(){ swapT=0; if(!adUnitInBar())paint(); card.style.opacity='1'; }, 220);
    }
    function tick(){ timer=0; if(!eligible()){ arm(5000); return; } next(true); arm(GAME_HOUSE_MS); }
    function sync(){
      var paid=paidOrTrial();
      bar.style.display=paid?'none':'block';
      if(paid){ bar.textContent=''; stop(); return; }
      if(adUnitInBar()){ stop(); return; }
      bar.dataset.kpBand='1';
      if(card.parentNode!==bar)bar.replaceChildren(card);
      if(!swapT)paint();
      if(!timer)arm(GAME_HOUSE_MS);
    }
    sync();
    try { requestAnimationFrame(sync); if (window.ResizeObserver) { new ResizeObserver(function () { if(!swapT) sync(); }).observe(bar); } } catch (eRO) {}
    document.addEventListener('kp:adfree',sync);
    new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
    document.addEventListener('km:member',sync);
    g.addEventListener('storage',sync);g.addEventListener('pageshow',sync);
    document.addEventListener('visibilitychange',function(){
      if(document.visibilityState==='visible'){ if(!timer)arm(GAME_HOUSE_MS); }
      else stop();
    });
    /* 점검·테스트용 최소 훅 */
    g.KP15GameHouse={ms:GAME_HOUSE_MS,slides:slides,index:function(){return idx;},next:function(){next(true);},eligible:eligible};
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',gameBand);else gameBand();

  /* 2027-01-02 규칙 ㉚ — 한 판 종료 결과 카드 하단 제안 카드 1개 (4개 고단가 순환 중 1개 · 닫기·한 판 더 방해 0) */
  var __offerIdx=0;
  g.KPGameOffer=function(){
    try{
      if(state()!=='free') return null;
      var slides=GAME_STRIP[LANG]||GAME_STRIP.en;
      var s=slides[(__offerIdx++)%slides.length];
      if(!document.getElementById('kp-gstrip-css')) gameStripCss();
      var a=document.createElement('a'); a.className='kp-gstrip kp-gstrip--offer'; a.href=s.u; a.rel='noopener';
      a.setAttribute('data-kp-proposal','1'); a.setAttribute('aria-label',s.bd+' — '+s.t);
      a.style.cssText='margin:6px 0 4px;text-decoration:none;';
      var bd=document.createElement('span'); bd.className='kp-gstrip__bd'; bd.textContent=s.bd;
      var tt=document.createElement('b'); tt.className='kp-gstrip__t'; tt.textContent=s.t;
      var dd=document.createElement('span'); dd.className='kp-gstrip__d'; dd.textContent=s.d;
      var bt=document.createElement('span'); bt.className='kp-gstrip__btn'; bt.textContent=s.cta;
      a.appendChild(bd); a.appendChild(tt); a.appendChild(dd); a.appendChild(bt);
      return a;
    }catch(e){ return null; }
  };
  /* ============================================================
     규칙 ㉗·㉙ (2027-01-02) — '1칸 번갈아 순환' 공용 카드 (KPRot)
     ------------------------------------------------------------
     · ① AI 정밀 인생 리포트 → ② 말로하자 앱 → ③ AdSense(실제로 채워졌을 때만!)
       → ④ 제휴(국내=쿠팡 파트너스, 해외=아마존 등) 가 한 자리에서 번갈아 나온다.
     · 모든 자체 프로모션 카드는 같은 규격 — 높이 88px · 파란 테두리 #1E4FBF
       · 남색 배지 · 제목 16px · 설명 2줄 · 오렌지 CTA (#C2410C)  [규칙 ㉙]
     · AdSense 가 비어 있으면 그 칸은 아예 0px(순환에서도 제외) — 빈 여백 0.
     ============================================================ */
  var ROT = {
    ko: { label:'광고 · 추천', aiBadge:'🔮 AI 정밀 인생 리포트 · 추천', aiName:'AI 정밀 인생 리포트', aiD:'정통 명리·타로 공식 × 방대한 해석 데이터 교차 분석 — 사람이 아닌 AI가 답합니다', aiCta:'리포트 보기 →', appBadge:'✨ 말로하자 · 추천', appName:'말로하자', appD:'말로 쓰면 끝나는 문자·메모', appCta:'앱 보기 →', appHref:'/voicenotes/ko/', affBadge:'🛒 오늘의 특가 · 제휴' },
    en: { label:'Ad · Recommended', aiBadge:'🔮 AI Life Guide · Recommended', aiName:'AI Life Guide', aiD:'Traditional astrology & tarot formulas × a large body of interpretive data — cross-checked in depth', aiCta:'Start a reading →', appBadge:'✨ SayNSend · Recommended', appName:'SayNSend', appD:'Just talk, then send — voice text & memo', appCta:'Get the app →', appHref:'/voicenotes/en/', affBadge:'🛒 Partner pick · Ad' },
    ja: { label:'広告 · おすすめ', aiBadge:'🔮 AI 自己分析レポート · おすすめ', aiName:'AI 自己分析レポート', aiD:'四柱推命・タロットの公式 × 豊富な鑑定データを交差分析 — 徹底的に突き合わせます', aiCta:'レポートを見る →', appBadge:'✨ 声でおくる · おすすめ', appName:'声でおくる', appD:'話すだけで、文字・メモ送信', appCta:'アプリを見る →', appHref:'/voicenotes/ja/', affBadge:'🛒 提携おすすめ · 広告' },
    zh: { label:'廣告 · 推薦', aiBadge:'🔮 AI 自我探索報告 · 推薦', aiName:'AI 自我探索報告', aiD:'正統八字・塔羅公式 × 大量解讀資料交叉比對 — 逐項交叉推算', aiCta:'前往報告 →', appBadge:'✨ 用講的 · 推薦', appName:'用講的', appD:'說一說，就傳出去 — 說話轉文字・傳訊息', appCta:'查看 App →', appHref:'/voicenotes/zh-tw/', affBadge:'🛒 聯盟推薦 · 廣告' },
    de: { label:'Anzeige · Empfehlung', aiBadge:'🔮 KI-Reflexionsbericht · Empfohlen', aiName:'KI-Reflexionsbericht', aiD:'Traditionelle Astrologie- & Tarot-Formeln × großer Deutungsdatensatz — beantwortet von einer KI, nicht von einem Menschen', aiCta:'Zum Bericht →', appBadge:'✨ EinfachSagen · Empfehlung', appName:'EinfachSagen', appD:'Einfach sprechen und senden — Sprache zu Text', appCta:'App ansehen →', appHref:'/voicenotes/de/', affBadge:'🛒 Partner-Empfehlung · Anzeige' },
    fr: { label:'Publicité · Recommandé', aiBadge:'🔮 Rapport IA de Réflexion · Recommandé', aiName:'Rapport IA de Réflexion', aiD:'Formules traditionnelles d’astrologie et de tarot × un vaste ensemble de données — une IA répond, pas un humain', aiCta:'Voir le rapport →', appBadge:'✨ Dis-le · Recommandé', appName:'Dis-le', appD:'Parle, puis envoie — voix en texte et mémo', appCta:"Voir l'appli →", appHref:'/voicenotes/fr/', affBadge:'🛒 Sélection partenaire · Pub' },
    es: { label:'Anuncio · Recomendación', aiBadge:'🔮 Guía IA de Vida · Recomendado', aiName:'Guía IA de Vida', aiD:'Fórmulas tradicionales de astrología y tarot × un gran conjunto de datos — responde una IA, no una persona', aiCta:'Ir al informe →', appBadge:'✨ SoloHabla · Recomendada', appName:'SoloHabla', appD:'Habla y envía — voz a texto y nota', appCta:'Ver la app →', appHref:'/voicenotes/es/', affBadge:'🛒 Selección de socios · Anuncio' }
  };
  var ROT_MS = 7000;
  function rotR() { return ROT[LANG] || ROT.en; }
  function rotCss() {
    if (document.getElementById('kp-rot-css')) return;
    try {
      var st = document.createElement('style'); st.id = 'kp-rot-css';
      st.textContent = '.kp-rot{position:relative;box-sizing:border-box;width:100%;max-width:1120px;height:88px;margin:0 auto;border:1.5px solid #1E4FBF;border-radius:18px;background:#F3F7FF;box-shadow:0 2px 8px -4px rgba(16,54,139,.35);overflow:hidden;font-family:"Pretendard Variable",Pretendard,"Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic","Segoe UI",system-ui,-apple-system,Roboto,"Hiragino Sans","Noto Sans JP","Microsoft YaHei","PingFang TC","Noto Sans TC",sans-serif;text-align:left;line-height:1.25}'
        + '.kp-rot__s{position:absolute;inset:0;display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"bd btn" "t btn" "d btn";align-content:center;align-items:center;column-gap:8px;row-gap:1px;box-sizing:border-box;padding:8px 12px;text-decoration:none;color:inherit;opacity:0;pointer-events:none}'
        + '.kp-rot__s.is-on{opacity:1;pointer-events:auto}'
        + '.kp-rot__bd{grid-area:bd;justify-self:start;display:inline-block;max-width:100%;background:#1E4FBF;color:#fff;border-radius:999px;padding:2px 6px;font-size:10.5px;font-weight:800;line-height:1.25;letter-spacing:.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
        + '.kp-rot__t{grid-area:t;display:block;font-size:16px;font-weight:900;line-height:1.2;color:#14232B;margin:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
        + '.kp-rot__d{grid-area:d;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:10.5px;font-weight:600;line-height:1.35;color:#475569;margin:0;word-break:keep-all}'
        + '.kp-rot__btn{grid-area:btn;align-self:center;display:inline-flex;align-items:center;justify-content:center;min-height:34px;padding:6px 10px;border-radius:14px;background:#C2410C;color:#fff;font-size:11.5px;font-weight:900;line-height:1.2;white-space:nowrap;text-align:center}'
        + '.kp-rot__s[data-kp-slide="ads"]{display:block;padding:0}'
        + '.kp-rot__ad{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;overflow:hidden}'
        + '.kp-rot__ad ins.adsbygoogle{display:block;width:100%}'
        + '.kp-rot-box{box-sizing:border-box;clear:both;margin:12px auto;max-width:1120px;width:100%}'
        + '.kp-adbox.kp-rot-box,html body .kp-adbox.kp-rot-box{padding:0!important;border:0!important;background:none!important;border-radius:0!important;box-shadow:none!important;max-width:1120px!important;margin:12px auto!important;overflow:visible!important}'
        + '.kp-adbox[hidden],.kp-adbox[data-kp-empty="1"],.kp-adbox:empty{display:none!important;height:0!important;min-height:0!important;max-height:0!important;margin:0!important;padding:0!important;border:0!important;overflow:hidden!important}'
        + '.kp-inline[data-kp-mode="empty"]{display:none!important;height:0!important;margin:0!important;padding:0!important}'
        + '@media (max-width:400px){.kp-rot__s{padding:8px 10px;column-gap:6px}.kp-rot__btn{padding:6px 9px;font-size:11px}}'
        + '@media print{.kp-rot{display:none!important}}';
      (document.head || document.documentElement).appendChild(st);
    } catch (eC) {}
  }
  function rotSlides() {
    var R = rotR(), out = [];
    out.push({ id:'ai', href:'/play/fortune/' + LANG + '/consult/', badge:R.aiBadge, t:R.aiName, d:R.aiD, cta:R.aiCta });
    out.push({ id:'app', href:R.appHref, badge:R.appBadge, t:R.appName, d:R.appD, cta:R.appCta });
    var aff = null;
    try { var list = pickAff('play'); if (list && list.length) aff = list[0]; } catch (e0) {}
    if (aff && aff.url) {
      var cta = String(aff.cta || '').replace(/\s*→\s*$/, '');
      if (cta) cta += ' →';
      out.push({ id:'aff', href:aff.url, ext:true, aff:true, badge:R.affBadge, t:aff.t || '', d:aff.d || '', cta:cta || R.aiCta });
    }
    return out;
  }
  function KPRotFill(box, opts) {
    if (!box) return box;
    if (box.__rotCancel) { try { box.__rotCancel(); } catch (e0) {} box.__rotCancel = null; }
    if (state() === 'paid') { box.setAttribute('data-kp-empty', '1'); box.hidden = true; return box; }
    rotCss();
    try { box.removeAttribute('data-kp-empty'); box.hidden = false; } catch (eH) {}
    var R = rotR();
    var wrap = document.createElement('div');
    wrap.className = 'kp-rot';
    wrap.setAttribute('data-kp-rot', '1');
    wrap.setAttribute('role', 'complementary');
    wrap.setAttribute('aria-label', R.label);
    var list = rotSlides(), base = [];
    for (var i = 0; i < list.length; i++) {
      var sp = list[i];
      var a = document.createElement('a');
      a.className = 'kp-rot__s';
      a.setAttribute('data-kp-slide', sp.id);
      a.setAttribute('href', sp.href);
      if (sp.ext) { a.target = '_blank'; a.rel = sp.aff ? 'sponsored nofollow noopener' : 'noopener'; }
      var bd = document.createElement('span'); bd.className = 'kp-rot__bd'; bd.textContent = sp.badge;
      var tt = document.createElement('b'); tt.className = 'kp-rot__t'; tt.textContent = sp.t;
      var dd = document.createElement('span'); dd.className = 'kp-rot__d'; dd.textContent = sp.d;
      var bt = document.createElement('span'); bt.className = 'kp-rot__btn'; bt.textContent = sp.cta;
      a.appendChild(bd); a.appendChild(tt); a.appendChild(dd); a.appendChild(bt);
      base.push(a);
    }
    /* ③ AdSense 자리 — 실제로 채워졌을 때만 순환에 들어간다 */
    var adNode = null, adHost = null;
    if (state() === 'free' && !document.documentElement.matches('.kpv15-paid,.kpv15-trial,.kp-adfree-trial')) {
      adNode = document.createElement('div');
      adNode.className = 'kp-rot__s kp-rot__ads';
      adNode.setAttribute('data-kp-slide', 'ads');
      adHost = document.createElement('div');
      adHost.className = 'kp-rot__ad';
      adNode.appendChild(adHost);
    }
    var nodes = [];
    for (var k = 0; k < base.length; k++) {
      if (base[k].getAttribute('data-kp-slide') === 'aff' && adNode) nodes.push(adNode);
      nodes.push(base[k]);
    }
    if (adNode && nodes.indexOf(adNode) < 0) nodes.push(adNode);
    for (var n = 0; n < nodes.length; n++) wrap.appendChild(nodes[n]);
    box.replaceChildren(wrap);

    var alive = true, idx = 0, timer = 0, adOk = false;
    function avail() {
      var out = [];
      for (var q = 0; q < nodes.length; q++) {
        var nd = nodes[q];
        if (nd === adNode && !adOk) continue;
        if (!nd.parentNode) continue;
        out.push(nd);
      }
      return out;
    }
    function show(i) {
      var A = avail();
      if (!A.length) return;
      i = ((i % A.length) + A.length) % A.length;
      for (var q = 0; q < nodes.length; q++) nodes[q].classList.toggle('is-on', nodes[q] === A[i]);
      idx = i;
      try { wrap.setAttribute('data-kp-rot-idx', String(i)); } catch (eI) {}
    }
    function stop() { if (timer) { clearInterval(timer); timer = 0; } }
    function start() {
      if (!alive || timer) return;
      if (avail().length < 2) return;
      if (document.hidden) return;
      timer = setInterval(function () { show(idx + 1); }, ROT_MS);
    }
    function onVis() { if (document.hidden) stop(); else start(); }
    box.__rotCancel = function () { alive = false; stop(); try { document.removeEventListener('visibilitychange', onVis); } catch (e0) {} if (adHost && adHost.__cancelAd) { try { adHost.__cancelAd(); } catch (e1) {} } };
    try { document.addEventListener('visibilitychange', onVis); } catch (e2) {}
    show(0);
    start();
    if (adNode && adHost) {
      var ins = document.createElement('ins');
      ins.style.display = 'block';
      ins.setAttribute('data-ad-client', CLIENT);
      ins.setAttribute('data-ad-slot', SLOT);
      ins.setAttribute('data-ad-format', 'horizontal');
      ins.setAttribute('data-full-width-responsive', 'false');
      var prov = g.KPDisplay || g.KPV15;
      if (prov && prov.request) {
        prov.request(adHost, ins, function () { return state() !== 'free' || !alive; }, function (ok) {
          if (!alive) return;
          adOk = !!ok;
          if (!ok) { try { adNode.remove(); } catch (e3) {} }
          else { show(idx); start(); }
        });
      } else { try { adNode.remove(); } catch (e4) {} }
    }
    return box;
  }
  function mountRot(parent, before, id) {
    if (!parent || state() === 'paid') return null;
    var old = document.getElementById(id);
    if (old && old.isConnected) return old;
    var box = document.createElement('div');
    box.className = 'kp-rot-box';
    box.id = id;
    box.setAttribute('data-kp-rot-box', id);
    KPRotFill(box, { id: id });
    parent.insertBefore(box, before || null);
    return box;
  }
  g.KPRot = { fill: KPRotFill, mount: mountRot, ms: ROT_MS, slides: rotSlides };
  /* 게임 허브(play/{7}) — 상단(분류 카드 아래) + 중단(목록 아래) 2자리 순환 노출 ('맨 아래에만 묻히지 않게') */
  function initPlayHubRot() {
    try {
      if (state() === 'paid') return;
      var hub = document.getElementById('hub');
      if (!hub || document.getElementById('kp-rot-hub-top')) return;
      /* 허브는 flex + CSS order 로 정렬된다: 분류 카드(-10)·AI 띠(-9) 아래 = -9, 게임 목록(-2) 아래 = -1 */
      var hcc = document.getElementById('hub-catcards') || hub.querySelector('.hcc');
      if (hcc && hcc.parentNode) { var t = mountRot(hcc.parentNode, hcc.nextSibling, 'kp-rot-hub-top'); if (t) t.style.order = '-9'; }
      var mid = document.getElementById('sec-quiz');
      var mb = null;
      if (mid && mid.parentNode && hub.contains(mid)) mb = mountRot(mid.parentNode, mid, 'kp-rot-hub-mid');
      else { var sec = document.getElementById('hub-sec-games'); if (sec && sec.parentNode) mb = mountRot(sec.parentNode, sec.nextSibling, 'kp-rot-hub-mid'); }
      if (mb) mb.style.order = '-1';
    } catch (eR) {}
  }
  g.KPRot.hub = initPlayHubRot;

  g.KPV15 = {
    request: requestAd,
    partner: function(parent, index){
      if(state()!=='free'||!parent||!AFF[LANG]||parent.querySelector('[data-round-partner]'))return;
      var options=pickAff('play').filter(function(x){return LANG!=='zh'||!x.url.includes('amazon.com');});
      if(!options.length)return;
      var item=options[index%options.length], box=el('aside','kp-round-partner');
      box.setAttribute('data-round-partner','1');
      box.style.cssText='box-sizing:border-box;clear:both;max-width:100%;margin:24px auto 8px;border-top:1px solid #ced8e5;padding:14px 6px 4px;text-align:center;overflow-wrap:anywhere;line-height:1.45';
      var note=el('small','',LANG==='zh'?'聯盟行銷廣告 · 透過連結消費，我們可能獲得佣金。':discFor('play'));
      note.style.cssText='display:block;font-size:13px;color:#49576a';
      var a=el('a','',item.t+' →');a.href=item.url;a.target='_blank';a.rel='sponsored nofollow noopener noreferrer';
      a.style.cssText='display:inline-block;padding:12px 6px;color:#17427c;text-decoration:underline;font-size:16px';
      box.append(note,a);parent.appendChild(box);
    },
    version: VERSION,
    lang: LANG,
    kind: KIND,
    isPlay: KIND === 'play',
    state: state,
    isPaid: isPaid,
    isTrial: isTrial,
    buildBox: buildBox,
    initStore: initStore,
    initFortune: initFortune,
    initPet: initPet,
    initSlotFallback: initSlotFallback,
    refresh: function () { boot(); }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  document.addEventListener('km:member', boot);
  g.addEventListener('pageshow',boot);
  g.addEventListener('storage',function (ev) { if (!ev.key || /member|adfree/.test(ev.key)) boot(); });
  if (KIND === 'fortune' || KIND === 'tarot') {
    var rescan = debounce(initSlotFallback, 80);
    new MutationObserver(function (entries) {
      if (entries.some(function (entry) {
        return Array.from(entry.addedNodes).some(function (n) {
          return n.nodeType === 1 && (n.matches('.ad-slot') || n.querySelector('.ad-slot'));
        });
      })) rescan();
    }).observe(document.body, { childList:true, subtree:true });
  }
})(window);

(function(w,d){
  'use strict';
  if(!w.KPInline||w.KPInline.extra)return;
  w.KPInline.extra=true;
  var p=location.pathname;
  function before(n,key,kind){
    if(n&&n.parentNode&&!n.closest('form,dialog,[hidden],[aria-hidden="true"],.mz-off,#gameview,.mz-gate-inline'))
      return w.KPInline.mount(n.parentNode,n,kind||'ad',key);
  }
  function divide(parts,id,limit){
    var blocks=Array.from(parts).filter(function(n){
      return n.getClientRects().length&&n.offsetWidth>=235&&
        !n.matches('.kp-inline,[class^="kp-"],[class^="mz-"],.topbar,.hero,.buybox,footer,nav,header,.modal')&&
        !n.closest('form,dialog,aside,[hidden],.mz-off,table,[role="dialog"]');
    });
    if(blocks.length<2)return;
    var top=blocks[0].getBoundingClientRect().top,last=blocks[blocks.length-1];
    var bottom=last.getBoundingClientRect().bottom;
    if(bottom-top<690)return;
    var gap=Math.max(1650,Math.min(2700,w.innerHeight*3)),target=top+Math.min(gap,(bottom-top)/2);
    var n=0;
    while(n<limit&&target<bottom-185){
      var best=null,delta=Infinity;
      blocks.slice(1).forEach(function(block){
        var y=block.getBoundingClientRect().top;
        if(y<top+225||y>bottom-175||block.previousElementSibling&&block.previousElementSibling.matches('h1,h2,h3,h4'))return;
        if(n&&y<target-gap*0.25)return;
        if(Math.abs(y-target)<delta){best=block;delta=Math.abs(y-target);}
      });
      if(!best||!before(best,id+'-'+n,n%3===1?'ai':'ad'))break;
      target=best.getBoundingClientRect().top+gap; n++;
    }
  }
  function go(){
    if(w.KPInline.hidden())return;
    var guides=/^\/store\/guides\/(?:(?:en|ja|zh|de|fr|es)\/)?(?:index\.html)?$/.test(p);
    if(guides || /^\/store\/(?:(?:ko|en|ja|zh|de|fr|es)\/)?free\/(?:index\.html)?$/.test(p)){
      var grid=d.querySelector(guides ? '.hubgrid' : '#all-grid,main.wrap > section.grid,main section.grid');
      if(!grid || grid.querySelector('.kp-inline'))return;
      var cards=Array.from(grid.querySelectorAll(guides ? ':scope > .hubcard' : ':scope > article.card')).filter(function(card){return card.offsetHeight;});
      var rows=cards.filter(function(card,i){
        return !i || Math.abs(card.offsetTop-cards[i-1].offsetTop)>5;
      });
      if(rows.length<3)return;
      var height=grid.offsetHeight;
      var step=Math.max(1750,Math.min(2650,w.innerHeight*2.8));
      var count=Math.min(9,Math.floor(rows.length/3),Math.max(1,Math.floor(height/step)));
      var last=0;
      for(var j=1;j<=count;j++){
        var cut=Math.round(rows.length*j/(count+1));
        if(rows.length===3)cut=1; else if(cut-last<2 || cut>=rows.length-1)continue;
        before(rows[cut],(guides?'catalog-guides-':'catalog-free-')+j,j%3===2?'ai':'ad');
        last=cut;
      }
      return;
    }
    if(/^\/community\//.test(p)){before(d.getElementById('talent'),'community-feed');return;}
    if(/^\/play\/talk\//.test(p)){before(d.querySelector('#talk-recs'),'talk-break');return;}
    if(/^\/play\/benefit\//.test(p)){before(d.querySelector('#coverage'),'benefit-break');return;}
    if(/^\/play\/brain\//.test(p)){
      var report=d.querySelector('#report');
      if(report)new MutationObserver(function(){before(d.getElementById('sec-rx'),'brain-results');}).observe(report,{childList:true});
      return;
    }
    if(/^\/play\/(?:tarot|fortune)\//.test(p)){
      d.querySelectorAll('#report,#tarot-report,#dream-report').forEach(function(report){
        function draw(){
          if(report.hidden||report.offsetHeight<2900||report.querySelector('.kp-inline'))return;
          var rows=Array.from(report.children).filter(function(n){return n.matches('section,.card,.rep-sec')&&n.offsetHeight>80;});
          var pos=report.getBoundingClientRect().top+report.offsetHeight*.68;
          var cut=rows.find(function(n){
            var y=n.getBoundingClientRect().top;
            return y>pos&&y<report.getBoundingClientRect().bottom-310&&
              !Array.from(report.querySelectorAll('.ad-slot,.kp-adbox,.fc-partner,[class*="consult"]')).some(function(x){
                return x.offsetHeight&&Math.abs(x.getBoundingClientRect().top-y)<850;
              });
          });
          if(cut)before(cut,'report-'+report.id,'ai');
        }
        new MutationObserver(function(){w.requestAnimationFrame(draw);}).observe(report,{childList:true,attributes:true,attributeFilter:['hidden']});
        draw();
      });
      return;
    }
    if(/^\/(?:shop|play|pet|community|store\/(?:p|member|vault|ko|en|ja|zh|de|fr|es))\//.test(p))return;
    if(/^\/read\/[^/]+\/(?:index\.html|trial\.html)?$|^\/store\/trial\/ebook-|\/(?:reader|리더|リーダー)\.html$/i.test(decodeURI(p)))return;
    if(d.querySelector('.kp-inline,.mz-gate-inline,.mz-off,.mz-midblock,[data-kp-book-mid],.page.active'))return;
    var heads=d.querySelectorAll('article > h2[id],.gbody > h2[id]');
    if(heads.length>=3){divide(heads,'guide',4);return;}
    var candidates=['body > section.band','main > section','main > article','article > section','main > .card','.wrap > section','.container > section','.wrap > .card','body > section','main > div.panel','main > .box','main > .block'];
    for(var i=0;i<candidates.length;i++){
      var parts=d.querySelectorAll(candidates[i]);
      if(parts.length>=2){
        divide(parts,'sections',3);
        if(d.querySelector('.kp-inline'))return;
      }
    }
  }
  function ready(){w.requestAnimationFrame(function(){w.requestAnimationFrame(go);});}
  if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',ready);else ready();
})(window,document);

/* ============================================================
   2027-01-02 규칙 ㉛ (#131932) — 게임 탐색 퍼널(2분류 영역 상단) 컴팩트 AdSense 노출 슬롯 1곳
   · AdSense 가 실제로 채워졌을 때만 50~100px 높이로 노출, unfilled/미승인이면 0px(숨김)
   · 구독·체험(무료 아님) 상태에서는 아예 요청하지 않는다
   ============================================================ */
(function(){
  var g=window, HD_CLIENT='ca-pub-5399070090279363', HD_SLOT='2322607975';
  function hdState(){ try{ if(g.KPV15 && typeof g.KPV15.state==='function') return g.KPV15.state(); }catch(e){} return document.documentElement.matches('.kn-adfree,.mz-adfree,.kpv15-paid,.kp-paid-content')?'paid':'free'; }
  function gmCss(){
    if(document.getElementById('kp-hubcatad-css')) return;
    var st=document.createElement('style'); st.id='kp-hubcatad-css';
    st.textContent='.hcat__ad{display:none;box-sizing:border-box;margin:4px auto 6px;max-width:760px;width:100%;min-height:0;height:auto;padding:0;overflow:hidden}'
      +'.hcat__ad.is-filled{display:block;min-height:60px;max-height:100px}'
      +'.hcat__ad ins.adsbygoogle{display:block;width:100%}'
      +'@media print{.hcat__ad{display:none!important}}';
    (document.head||document.documentElement).appendChild(st);
  }
  function fill(el){
    try{
      if(!el || el.getAttribute('data-kpcatad')==='1') return;
      el.setAttribute('data-kpcatad','1');
      gmCss();
      if(hdState()!=='free'){ el.hidden=true; el.classList.remove('is-filled'); return; }
      var prov=g.KPDisplay||g.KPV15;
      if(!prov || typeof prov.request!=='function'){ el.hidden=true; return; }
      var host=document.createElement('div'); host.className='hcat__adhost';
      var ins=document.createElement('ins'); ins.style.display='block';
      ins.setAttribute('data-ad-client',HD_CLIENT); ins.setAttribute('data-ad-slot',HD_SLOT);
      ins.setAttribute('data-ad-format','horizontal'); ins.setAttribute('data-full-width-responsive','false');
      el.appendChild(host); host.appendChild(ins);
      prov.request(host, ins, function(){ return hdState()!=='free' || !el.isConnected; }, function(ok){
        if(!ok){ try{ el.hidden=true; el.classList.remove('is-filled'); host.remove(); }catch(e0){} return; }
        el.hidden=false; el.classList.add('is-filled');
        try{ var h=Math.max(50,Math.min(100,el.getBoundingClientRect().height||60)); el.style.minHeight=h+'px'; }catch(e1){}
      });
    }catch(e){ }
  }
  g.KPHubCatAd=fill;
  /* 허브 분류 섹션이 나중에 다시 그려질 때를 대비해 주기 점검(가벼움) */
  try{ setInterval(function(){ var l=document.querySelectorAll('.hcat__ad'); for(var i=0;i<l.length;i++) if(l[i].getAttribute('data-kpcatad')!=='1') fill(l[i]); }, 1500); }catch(e2){}
})();
