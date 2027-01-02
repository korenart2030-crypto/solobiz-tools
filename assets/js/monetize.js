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
      'body .kp-inline a.kpi-link{display:inline-flex;flex:0 0 auto;justify-content:center;align-items:center;box-sizing:border-box;min-height:36px;min-width:0;padding:7px 11px;border:0;background:#C2410C;color:white;border-radius:14px;text-decoration:none;font:900 12px/1.2 system-ui,sans-serif;margin:0;cursor:pointer;text-align:center;white-space:nowrap}',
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
    if(box.__rotCancel){try{box.__rotCancel();}catch(eRC){}box.__rotCancel=null;}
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
  function mount(parent,before,kind,key,bookGuide){
    if(!parent||!key||hidden()||(before&&before.parentNode!==parent))return null;
    var old=placed.get(key);
    if(old&&old.isConnected)return old;
    if(old)retire(old);
    styling();
    var box=elem('aside','kp-inline'), n=seq++;
    box.dataset.kpInline=key;
    placed.set(key,box);
    parent.insertBefore(box,before||null);
    /* 규칙 ㉗·㉙ (2027-01-02) — 본문 프로모션 칸은 '1칸 순환 공용 카드'(KPRot) 하나로 통일 */
    if(w.KPRot&&typeof w.KPRot.fill==='function'){
      box.dataset.kpMode='rot';
      box.__kpHouse=function(){try{w.KPRot.fill(box,{key:key,kind:kind});}catch(eR2){}};
      box.__kpHouse();
      return box;
    }
    function house(){
      if(hidden())return retire(box);
      var unit=box.querySelector('.kpi-unit');
      if(unit&&unit.__cancelAd)unit.__cancelAd();
      var panel=elem('div','kpi-house'),copy=elem('div','kpi-copy'),link=elem('a','kpi-link',t[4]);
      link.href='/play/fortune/'+lang+'/consult/';
      if(bookGuide==='fortune'){
        var fortune={
          ko:['사주·운세','오늘의 운세와 사주 풀이를 살펴보세요.','사주·운세 보기'],
          en:['Today’s fortune','Explore your daily horoscope and your Eastern birth chart.','Explore readings'],
          ja:['四柱推命・今日の運勢','今日の運勢や生年月日から見る四柱推命をお楽しみください。','運勢を見る'],
          zh:['八字與今日運勢','看看今天的運勢，或從出生日期了解八字。','查看運勢'],
          de:['Tageshoroskop','Entdecke dein Tageshoroskop und dein östliches Geburtshoroskop aus deinem Geburtsdatum.','Horoskop ansehen'],
          fr:['Horoscope du jour','Découvrez votre horoscope du jour et votre thème astral oriental.','Voir mon horoscope'],
          es:['Horóscopo de hoy','Consulta tu horóscopo diario y tu carta astral oriental.','Ver mi horóscopo']
        }[lang];
        copy.append(elem('span','kpi-tag',t[1]),elem('strong','kpi-title',fortune[0]),elem('span','kpi-text',fortune[1]));
        link.href='/play/fortune/'+lang+'/';link.textContent=fortune[2];
        panel.append(copy,link);
        box.dataset.kpMode='fortune';box.setAttribute('aria-label',fortune[0]);box.replaceChildren(panel);return;
      }









      copy.append(elem('span','kpi-tag',t[1]),elem('strong','kpi-title',t[2]),elem('span','kpi-text',t[[3,5,6][n%3]]));
      panel.append(copy,link);
      box.dataset.kpMode='ai'; box.setAttribute('aria-label',t[2]); box.replaceChildren(panel);
    }
    box.__kpHouse=house;
    if(kind==='partner' && w.KPDisplay && w.KPDisplay.partner && !trial()){
      if(w.KPDisplay.partner(box,n)){box.dataset.kpMode='partner';return box;}
    }
    box.__cancelAd=function(){var h=box.querySelector('.kpi-unit');if(h&&h.__cancelAd)h.__cancelAd();};
    var provider=w.KPDisplay||w.KPV15, config=(w.MONETIZE||{}).adsense||{};
    if(kind!=='ad'||trial()||requested.has(key)||!provider||!provider.request){house();return box;}
    var host=elem('div','kpi-unit'),ad=d.createElement('ins');
    box.dataset.kpMode='pending'; box.setAttribute('aria-label',t[0]);
    box.append(elem('span','kpi-label',t[0]),host);
    ad.style.display='block';
    ad.dataset.adClient=config.client||'ca-pub-5399070090279363';
    ad.dataset.adSlot=(config.slots||{})['in-article']||'2322607975';
    ad.dataset.adFormat='horizontal';ad.dataset.fullWidthResponsive='false';
    var expiry=setTimeout(function(){
      if(box.isConnected && box.dataset.kpMode==='pending' && ad.dataset.adStatus!=='filled')house();
    },6000);
    provider.request(host,ad,function(){return hidden()||trial();},function(ok){
      clearTimeout(expiry);if(!host.isConnected)return;
      if(!ok)house(); else box.dataset.kpMode='filled';
    });
    if(w.MutationObserver){
      var obs=new MutationObserver(function(){if(ad.parentNode){requested.add(key);obs.disconnect();}});
      obs.observe(host,{childList:true});
    }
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
        if(p.closest('#kpnlgift-ov,#kpin6-ov,[hidden],[aria-hidden="true"],'+pay)||p.querySelector(pay+',iframe,form[action*="pay"],[data-kp-promo],'+panels.replace('dialog[open],',''))||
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
      b.addEventListener('click',action);row.appendChild(b);return b;
    }
    if(section==='pet'&&!d.querySelector('script[src*="sub-modal.ub"]')){
      var style=d.createElement('link');style.rel='stylesheet';style.href='/store/assets/css/sub-modal.css';d.head.appendChild(style);
      var script=d.createElement('script');script.src='/store/assets/js/sub-modal.ub1.js';d.head.appendChild(script);
    }
    if(section==='pet')button(labels[1],function(){if(w.KPPetSnacks)w.KPPetSnacks.open(10);});
    if(section!=='play/brain'){
      var subAct=function(){
        if(w.KORENART_SUB_MODAL)return w.KORENART_SUB_MODAL.open();
        if(w.KPV15Spotlight)return w.KPV15Spotlight.open();
        location.assign('/store/'+lang+'/#adfree-sub');
      };
      /* PR #103S — 구독 버튼에 data-kp-hub-sub 표시(구독자 html.mz-adfree CSS 로 숨김) */
      if(!hidden()){var subBtn=button(labels[0],subAct);if(subBtn)subBtn.setAttribute('data-kp-hub-sub','1');}
    }
    if(section==='store')host.prepend(row);
    else {host.appendChild(row);if(!hidden())mount(row,null,'ai','hub-'+section);}
    if(section==='play/brain' && hidden())row.remove();
  }
  if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',hubActions,{once:true});else hubActions();

  ['km:member','km:reader-unlocked','kp:tickets-changed','kp:adfree'].forEach(function(name){d.addEventListener(name,update);});
  w.addEventListener('pageshow',update);w.addEventListener('storage',update);
  new MutationObserver(update).observe(d.documentElement,{attributes:true,attributeFilter:['class']});
})(window,document);
/* ============================================================
   korenart.kr 수익화 렌더러 (monetize.js)
   ------------------------------------------------------------
   · 상단 슬림 노출형 : 애드센스 1개 ([data-mz-ad] / top-slim) — 페이지 종류별 자동 배치
       · 상품 상세 /store/p/{lang}/*.html : 구매·체험판 버튼 바로 아래, 설명 본문(.section) 직전
       · 목록(스토어 메인·언어별·무료·샘플·리더 허브) : 상단 스트립(.mz-topstrip)
       · 유료 웹 리더 /read/{slug}/index.html : 무료 미리보기(잠금 전) 맨 위에 상단 노출형 + 무료 회원 초대 배너,
         유료 코드로 무료 보기(광고 없음)하면 거둔다 — 맨 마지막 부록/끝 한 곳에만(추천 도구 + 무료 회원 + 파트너)
       · 중간 노출광고 + 무료 회원 : 스토어 카탈로그 그리드 중간(카테고리 사이) · 하단 40% 파트너/제휴·#partner 섹션 바로 위 ·
         상품 상세 본문 중간(목차/상세 표 앞) — KO·EN·JA 무료 회원, ZH 는 광고 슬롯만
       · 도구·체험판 /read/{slug}/*.html · /store/trial/* : 헤더/툴바 바로 아래, 도구 영역 시작 직전
     · 무료 회원 초대 강조 배너 : 상단 노출형 바로 밑 [data-mz-pickle] — KO·EN·JA 전용, ZH 절대 미표시 (잠금 창 안에도 1줄)
     · 40% 파트너 링크 : 하단 제휴 광고 아래 / 리더 끝 블록 안 [data-mz-partner]
   · 하단 클릭형 : 추천 도구 카드 1개 ([data-mz-aff]) — 한국어=쿠팡(AF2713959), 일본어=Amazon.co.jp(korenart-22),
       영어=Amazon.com(solobiztools-20) + 영국 보조 링크 Amazon.co.uk(korenart-21), 중문=Amazon.com(solobiztools-20)
       · 상품 상세 : 설명 본문 끝(관련 상품 위) / 목록 : main 끝 / 리더 : 본문 맨 끝
       · 도구·체험판 : 도구/문제 영역 끝 (항상 4링크 — 부족하면 범용 도구로 채움)
   · 공유 바    : /store/p/{lang}/{slug}.html · /read/{slug}/index.html · 무료 도구/체험판·/store/free/ 에 자동 렌더
   · 미리보기 잠금 : /read/{slug}/index.html 30%(일반) · 웹툰 40% (최소 2장) 무료 + 상단 고정 진행 바(전체 N장 중 앞 K장 · 현재 % · 남은 %는 광고 없이 열기)
       · 잠금 모달(#mz-gate) 최상단 혜택 강조 카드(2026-12-20 4개국 UI 강화):
         ① 이메일만 등록하면 지금 이 책 끝까지 무료! (원클릭 무료 링크 즉시 발송) → /store/member/?lang={ko,en,ja,zh} 원클릭 버튼
         ② 친구 1명 초대할 때마다 친구도 가입 즉시 1권 무료 + 나도 1권 무료! (양쪽 다 1권씩! 이메일 즉시 발송)
            → 이메일 등록 회원은 잠금 창 안에서 내 공유 링크 원클릭 복사·공유(카톡·LINE·WhatsApp·X), 미등록자는 위 등록 버튼 안내
       · 상품 상세 페이지(정적 HTML .mz-prev-cta) 📖 미리보기 30% 무료 바로 읽기 버튼(웹툰 40%)
       → 이후 잠금 모달 + 바로 구매(단건) + 구독 패스 안내
   설정은 assets/js/monetize-config.js 한 곳에서만 바꿉니다.
   결제 링크 매핑은 assets/data/checkout-links.json.
   ============================================================ */
(function () {
  "use strict";
  var M = window.MONETIZE || {};
  var path = location.pathname;
  var qs = new URLSearchParams(location.search);
  var DBG = qs.get("mz") === "debug";   /* ?mz=debug 로 상태를 눈으로 확인 */
  /* ===== 2027-01-02 P1-2 — 책·웹툰 리더 웹 열람 전권 100% 무료 개방 스위치 =====
     확정 규칙 #128262·#128281·#128284·#128294·#128321: 웹 화면 열람(/read/{slug}/)은 가입·결제 없이 100% 무료.
     true 이면 모든 /read/{slug}/ 리더(2027-01-02 실측 617개 · 그중 기존 잠금 392개)가 기존 '무료 책(data-full-reader=1)' 리더 모드(C.free)로 열린다:
       · 30%(일반)·40%(웹툰) 잠금 .mz-off · #mz-gate 잠금 모달 · 상단 진행 바(.mz-progress) · 목차 🔒 전부 없음
       · 정적 HTML의 data-full-reader / mz-off 는 건드리지 않는다 (여기서만 해제)
     ※ 정품 PDF/EPUB 다운로드·Worker 권한 검증·결제(store/assets/js/email-gate.js · /store/free ZIP ·
       member.fn1.js · ticket-loop.js · sub-modal)는 이 파일과 무관하며 한 줄도 바꾸지 않는다.
     false 로 되돌리면 즉시 옛 잠금 모드(앞 30/40%)로 복귀한다. */
  var WEB_READ_ALL_FREE = true;

  /* ---------- 무광고 구독(ad_free) 모드 (2026-12-21) ----------
     · 회원 API member.ad_free === true 이면 사이트 전체의 디스플레이 광고(ins.adsbygoogle)·제휴 광고·
       AI 미션(무료 회원/글로벌 AI)·잠금 게이트를 100% 숨긴다. 무료 회원·비로그인 동작은 그대로. */
  function isAdFree() {
    if (C && C.page === 'read') return !!(GATE && GATE.vip && GATE.unlocked && readerAccount === readerSession());
    try {
      if (window.KorenartMember && typeof window.KorenartMember.isAdFree === "function") return !!window.KorenartMember.isAdFree();
      var m = null;
      try { var st = (window.KorenartMember && window.KorenartMember.getState) ? window.KorenartMember.getState() : null; m = st && st.member; } catch (e) {}
      if (!m) { try { m = JSON.parse(lsGet("korenart_member_v1") || "null"); } catch (e2) { m = null; } }
      if (!m) return false;
      if (m.ad_free === true) return true;
      if (m.ad_free === false) return false;
      var t = m.ad_free_until ? Date.parse(m.ad_free_until) : 0;
      return isFinite(t) && t > Date.now();
    } catch (e) { return false; }
  }
  /* ::KP_INSTALL_REWARD_20261223:: 24h 광고 없음 체험(유료 ad_free 와 분리) — 광고·제휴·미션 렌더만 건너뛴다.
     무료 보기(initGate 의 isAdFree 분기)·applyAdFreeMode(DOM 삭제)에는 절대 쓰지 않는다. */
  function adFreeTrialOn() { try { return !!(window.KPAdTrial && window.KPAdTrial.active()); } catch (e) { return false; } }
  function isAdFreeOrTrial() { return paidDisplay() || adFreeTrialOn(); }
  function paidDisplay() {
    if (window.KP_AD_FREE || window.KP_APP_MODE || window.GAMEOK_APP_MODE) return true;
    // Suppress placements while ownership is being confirmed. Only the server unlocks the reader.
    if (C && C.page === 'read' && isPaidReader()) return true;
    if (isAdFree()) return true;
    try {
      var m = JSON.parse(lsGet('korenart_member_v1') || 'null');
      if (C && (C.page === 'read' || C.page === 'product' || C.page === 'tool') && C.slug) {
        var state = window.KorenartMember && window.KorenartMember.getState && window.KorenartMember.getState();
        var owns = function (user) {
          if (!user || !Array.isArray(user.owned_slugs) || !user.owned_slugs.length) return false;
          if (user.owned_slugs.indexOf(C.slug) >= 0) return true;
          if (C.page !== 'product') return false;
          var preview = document.querySelector('.pdp-hero a[href*="/read/"],a.mz-prev-cta[href*="/read/"]');
          var target = preview && preview.pathname.match(/^\/read\/([a-z0-9-]+)\//);
          return !!(target && user.owned_slugs.indexOf(target[1]) >= 0);
        };
        if (owns(m) || owns(state && state.member)) return true;
      }
      return !!(m && (m.ad_free === true || (m.ad_free !== false && Date.parse(m.ad_free_until) > Date.now())));
    } catch (e) { return false; }
  }
  function syncDisplay() {
    var paid = paidDisplay();
    document.documentElement.classList.toggle('kp-paid-content', paid);
    if (paid || adFreeTrialOn()) clearBookMids();
    if (!paid) return;
    document.querySelectorAll('[data-mz-ad],.mz-adslot,.mz-ad,.mz-freead__ad').forEach(function (host) {
      if (host.__cancelAd) host.__cancelAd();
    });
    document.querySelectorAll('.mz-ad,.mz-midblock,.mz-pickle,.mz-pickle-slot,.mz-aff,.mz-partner,.mz-freead,.mz-readflag,.mz-endnote .mz-aff,[data-mz-free-ad]:not([data-mz-mid-slot]),ins.adsbygoogle,.kp-w156-card').forEach(rmNode);
  }
  function rmNode(n) { try { if (n && n.parentNode) n.parentNode.removeChild(n); } catch (e) {} }
  var ADFREE_SEL = "[data-mz-ad],.mz-ad,ins.adsbygoogle,[data-mz-pickle],.mz-pickle,.mz-pickle-slot,[data-mz-pickle-aux],.mz-gate__pickleaux,[data-mz-global-ai],[data-mz-aff],.mz-aff,.mz-partner,.mz-midblock,.mz-freead,.mz-trialnote,.mz-gate-inline,[data-mz-preview-ad],[data-mz-free-ad]";
  /* PR #103S — 구독자(ad_free) 전역 "구독하기" 유도 CTA 숨김 (7개국 · 스토어/상세/리더/홈/사주/쇼핑) */
  var ADFREE_SUB_SEL = ".pdp-hero__cta--sub,.uxblk--sub,#adfree-sub,[data-kp-hub-sub],.kp-w156-card--sub,[data-w156-card='sub'],[data-kp-spot],.kp-spot-wrap,[data-vip-sub],.vipstrip:not(.is-vip),[data-vip-link],.btn--vip,[data-allin-sub],[data-nyang-sub],.mz-sub-hid";
  var SUB_CTA_RE = /(구독하기|광고\s*없(?:이|음)\s*(?:전체\s*)?구독|구독\s*패스|월\s*₩2,900\s*구독|구독하고\s*광고|Ad-free subscription|Go Ad-Free|Subscribe for ad-free|Ad-free monthly|広告なし(?:の)?(?:定期)?購読|広告なしサブスク|免廣告訂閱|訂閱享全站|無廣告訂閱|Werbefrei abonnieren|Werbefrei\s*·\s*Alles lesen|Sans publicité\s*·\s*abonnement|S’abonner sans publicité|Sin anuncios\s*·\s*suscripción|Suscríbete sin anuncios)/i;
  var SUB_MANAGE_RE = /(구독\s*관리|관리|訂閱管理|管理訂閱|サブスク管理|Manage|Verwalten|Gérer|Gestionar)/i;
  function sweepSubCtas() {
    try {
      [].slice.call(document.querySelectorAll(ADFREE_SUB_SEL)).forEach(function (n) {
        n.classList.add("mz-sub-hid"); try { n.style.setProperty("display", "none", "important"); } catch (e1) {}
      });
      [].slice.call(document.querySelectorAll("button,.card__btn,.card__btn--buy,a.btn,a.ksm-bar__btn,a.pdp-hero__cta")).forEach(function (el) {
        if (el.closest && el.closest("#mz-gate,.mz-gate,.ksm-dialog")) return;
        var tx = (el.textContent || "").replace(/\s+/g, " ").trim();
        if (!tx || tx.length > 90 || !SUB_CTA_RE.test(tx) || SUB_MANAGE_RE.test(tx)) return;
        el.classList.add("mz-sub-hid"); try { el.style.setProperty("display", "none", "important"); } catch (e2) {}
      });
      [].slice.call(document.querySelectorAll(".kp-hub-actions")).forEach(function (row) {
        if (!row.querySelector(".kp-hub-action:not(.mz-sub-hid)")) { try { row.style.setProperty("display", "none", "important"); } catch (e3) {} }
      });
    } catch (e) {}
  }
  function applyAdFreeMode() {
    syncDisplay();
    if (C.page === "read" && !memberLoggedIn()) return;
    if (!isAdFree()) return;
    document.documentElement.classList.add("mz-adfree");
    [].slice.call(document.querySelectorAll(ADFREE_SEL)).forEach(rmNode);
    try { sweepSubCtas(); } catch (e) {}
    /* 잠금 게이트 100% 숨김 — 구독자는 모든 책을 잠금 없이, 광고 없이 본다 */
    if (C.page === "read" && GATE.active) {
      if (GATE.modalOpen) { try { closeGate(); } catch (e) {} }
      if (!GATE.unlocked) { try { applyMemberUnlock(false); } catch (e) {} }
      else { try { retractReaderTopAds(); } catch (e) {} }
    } else if (document.getElementById("mz-gate")) {
      try { closeGate(); } catch (e) {}
    }
  }

  /* ---------- 페이지 성격 판정 ---------- */
  /* 목록 페이지는 URL에 언어가 없을 수 있으므로 <html lang> → 없으면 ko */
  function pageLang() {
    var l = (document.documentElement.getAttribute("lang") || "").toLowerCase();
    if (l.indexOf("kr") === 0) return "ko";   /* 일부 도구 페이지가 <html lang="kr"> */
    var m = l.match(/^(ko|en|ja|zh|de|fr|es)/);
    return m ? m[1] : "ko";
  }
  function legacySlug(p) {
    if (p.indexOf("/go/en/") === 0) return "go-en";
    if (p.indexOf("/go/zh/") === 0) return "go-zh";
    if (p.indexOf("/go/igo-jp/") === 0) return "go-igo-jp";
    if (p.indexOf("/go/") === 0) return "go-baduk-kr";
    if (p.indexOf("/holdem/en/") === 0) return "poker-holdem-en";
    if (p.indexOf("/holdem/") === 0) return "poker-holdem-kr";
    return "petcare";
  }
  function legacyTopic(slug) { return slug === "petcare" ? "pet" : "game"; }
  function isFreeSlug(s) { return /^free-/.test(s) || (M.freeBooks || []).indexOf(s) >= 0; }
  function ctx() {
    var c = { lang: "ko", slug: "", topic: "", page: "other", adsAllowed: false, affAllowed: false, free: false };
    var m;

    if (path.indexOf("/store/members") === 0) { c.page = "members"; return c; }

    if ((m = path.match(/^\/store\/p\/(ko|en|ja|zh|de|fr|es)\/([a-z0-9-]+?)(?:\.html)?$/))) {
      c.lang = m[1]; c.slug = m[2]; c.page = "product";
      c.adsAllowed = true; c.affAllowed = true;       /* 공개 상품 소개 페이지 */
      return c;
    }
    /* 언어별 목록 — 상단 광고 + 상단 추천 도구 바 */
    if ((m = path.match(/^\/store\/(ko|en|ja|zh|de|fr|es)\/(?:index\.html)?$/))) {
      c.lang = m[1]; c.page = "list"; c.topic = "default";
      c.adsAllowed = true; c.affAllowed = true;
      return c;
    }
    /* 루트·무료·샘플·가이드 목록 — 언어는 <html lang>, 주제는 범용(default) */
    if (/^\/store\/(free|samples|guides\/[a-z]{2})?\/?(?:index\.html)?$/.test(path) || path === "/store") {
      c.page = "list"; c.lang = pageLang(); c.topic = "default";
      c.adsAllowed = true; c.affAllowed = true;
      return c;
    }
    /* 리더 허브(/read/) — 스토어 목록과 같은 구조(상단 슬림 노출형 + 하단 클릭형 추천 도구) */
    if (/^\/read\/(?:index\.html)?$/.test(path)) {
      c.page = "list"; c.lang = pageLang(); c.topic = "default";
      c.adsAllowed = true; c.affAllowed = true;
      return c;
    }
    if ((m = path.match(/^\/read\/([a-z0-9-]+)\/(?:index\.html)?$/))) {
      c.slug = m[1]; c.page = "read"; c.free = WEB_READ_ALL_FREE || document.documentElement.dataset.fullReader === "1" || isFreeSlug(m[1]);
      /* W153 W152-05: de/fr/es 리더 안전 부착 — 게이트/잠금 없이 제휴·광고만 (속성 1개로 제어) */
      /* 리더는 URL에 언어가 없으므로 <html lang>을 따른다 — 일본어·영어·중문 리더에서
         한국어 쿠팡 링크가 나오지 않게 언어별 제휴(ko=쿠팡 / 그 외=Amazon solobiztools-20)만 쓴다 */
      c.lang = pageLang();
      /* 2026-12-19 최우선 지시 — 무료 미리보기 리더(잠금 전)도 맨 위에 노출 광고 + 무료 회원 초대 배너를 띄운다.
         유료 코드로 무료 보기한 '광고 없음' 리더일 때만 placeAdSlot·mountPickleTop 이 상단 광고·무료 회원을 거둔다. */
      c.adsAllowed = true;
      c.affAllowed = true;
      return c;
    }
    /* 인터랙티브 도구·무료 체험판 — 계산기·모의고사·시뮬레이터·체크리스트·trial.html
         · /read/{slug}/{tool}.html  : slug = 리더 폴더(상품) 이름 → 주제별 추천 도구
         · /store/trial/{kit}/...    : kit = 체험판 폴더 이름 (cert-ko·lang-en·fairy-ja …)
       상단 슬림 노출형 1개 + 하단 클릭형 추천 도구 1개 (공유 바·미리보기 잠금은 붙이지 않는다) */
    if ((m = path.match(/^\/read\/([a-z0-9-]+)\/.+\.html$/))) {
      c.slug = m[1]; c.page = "tool"; c.lang = pageLang();
      c.adsAllowed = true; c.affAllowed = true;
      return c;
    }
    /* /read/{slug}/{sub}/ 처럼 폴더 URL(예: /read/product-photo-kit/trial/) */
    if ((m = path.match(/^\/read\/([a-z0-9-]+)\/.+\/(?:index\.html)?$/))) {
      c.slug = m[1]; c.page = "tool"; c.lang = pageLang();
      c.adsAllowed = true; c.affAllowed = true;
      return c;
    }
    if ((m = path.match(/^\/store\/trial\/([a-z0-9-]+)\/(?:[^\/]+)?$/))) {
      c.slug = m[1]; c.page = "tool"; c.lang = pageLang();
      c.adsAllowed = true; c.affAllowed = true;
      return c;
    }

    /* ---------- 절대 규칙 전수 대상: 사이트 루트·가이드·무료 계산기·레거시 도구·안내 랜딩 ---------- */
    /* 사이트 대표 메인(/) — 상단 노출형 + 무료 회원 + 하단 제휴 */
    if (path === "/" || path === "/index.html") {
      c.page = "list"; c.lang = pageLang(); c.topic = "default";
      c.adsAllowed = true; c.affAllowed = true;
      return c;
    }
    /* 스토어 실무 가이드 — 목록 / 본문 */
    if (/^\/store\/guides\/(?:(?:en|ja)\/)?(?:index\.html)?$/.test(path)) {
      c.page = "list"; c.lang = pageLang(); c.topic = "default";
      c.adsAllowed = true; c.affAllowed = true;
      return c;
    }
    if ((m = path.match(/^\/store\/guides\/(?:[a-z]{2}\/)?([a-z0-9-]+)\.html$/))) {
      c.slug = m[1]; c.page = "guide"; c.lang = pageLang(); c.topic = "default";
      c.adsAllowed = true; c.affAllowed = true;
      return c;
    }
    /* 무료 보너스 계산기 · 생활 계산기 (체험 이메일 안내 대상) */
    if (/^\/store\/free\/(?:bonus|fee-calculator)(?:\/(?:en|jp|cn|tw))?\/?(?:index\.html)?$/.test(path)) {
      c.page = "tool"; c.lang = pageLang(); c.topic = "default";
      c.adsAllowed = true; c.affAllowed = true;
      return c;
    }
    /* 레거시 도구(바둑·홀덤·반려동물) — 랜딩 / 리더 / 도구·체험판 */
    if (/^\/(?:go|holdem|petcare)\/(?:[a-z]{2}\/)?(?:index\.html)?$/.test(path)) {
      c.page = "landing"; c.lang = pageLang();
      c.slug = legacySlug(path); c.topic = legacyTopic(c.slug);
      c.adsAllowed = true; c.affAllowed = true;
      return c;
    }
    if (/^\/(?:go|holdem|petcare)\//.test(path)) {
      var lp = path;
      try { lp = decodeURIComponent(path); } catch (e) {}
      var lbase = lp.split("/").pop() || "";
      c.slug = legacySlug(path); c.topic = legacyTopic(c.slug); c.lang = pageLang();
      if (/^(?:reader|리더|リーダー)\.html$/i.test(lbase)) {
        c.page = "read"; c.adsAllowed = false; c.affAllowed = true;   /* 본문 끝 한 곳에만 */
        return c;
      }
      c.page = "tool"; c.adsAllowed = true; c.affAllowed = true;
      return c;
    }
    /* 무료 학습 팟캐스트 목록 */
    if (/^\/podcast\/(?:[a-z0-9-]+\/)?(?:index\.html)?$/.test(path)) {
      c.page = "list"; c.lang = pageLang(); c.topic = "default";
      c.adsAllowed = true; c.affAllowed = true;
      return c;
    }
    /* 음성 메모 도구(공개 소개 화면만) */
    if (/^\/voicenotes\/(?:(?:en|ja|zh)\/)?(?:index\.html)?$/.test(path)) {
      c.page = "tool"; c.lang = pageLang(); c.topic = "default";
      c.adsAllowed = true; c.affAllowed = true;
      return c;
    }
    /* 안내 랜딩 /{slug}/ (바로열기 안내·킷 소개) */
    if ((m = path.match(/^\/([a-z0-9-]+)\/(?:index\.html)?$/)) &&
        ["go", "holdem", "petcare", "podcast", "voicenotes", "store", "read", "assets"].indexOf(m[1]) < 0) {
      c.slug = m[1]; c.page = "landing"; c.lang = pageLang();
      c.adsAllowed = true; c.affAllowed = true;
      return c;
    }
    return c;
  }
  var C = ctx();
  if (C.page === 'read') {
    // Let deferred controls and the dynamically loaded account / vault settle together.
    function revealReader() {
      var done = false, timer = setTimeout(show, 1500);
      function show() {
        if (done) return;
        done = true;
        clearTimeout(timer);
        document.documentElement.classList.add('kp-reader-ready');
        document.dispatchEvent(new Event('kp:reader-ready'));
      }
      function settled(node, ready) {
        if (!node || ready) return Promise.resolve();
        return new Promise(function (resolve) {
          node.addEventListener('load', resolve, {once:true});
          node.addEventListener('error', resolve, {once:true});
        });
      }
      // The first frame after the last DOMContentLoaded handler sees member scripts added by initGate.
      requestAnimationFrame(function () {
        if (done) return;
        var style = document.querySelector('link[href*="/member.css"]');
        Promise.all([
          settled(document.querySelector('script[src*="/member.fn1.js"]'), window.KorenartMember),
          settled(style, style && style.sheet),
          window.kpReaderVaultReady,
          settled(document.querySelector('script[src*="/fortune-card.js"]'), window.KorenartFortuneCard)
        ]).then(function () {
          if (done) return;
          if (window.KorenartFortuneCard) window.KorenartFortuneCard.evaluate();
          requestAnimationFrame(function () { requestAnimationFrame(show); });
        });
      });
    }
    if (document.readyState === 'complete') revealReader();
    else document.addEventListener('DOMContentLoaded', revealReader, {once:true});
  }
  var freeReader = C.page === "read" && C.free;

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
      document.removeEventListener('kp:reader-ready', scheduleCheck);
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
        if (!finished && (host.dataset.mzAd === 'top-slim' || !ad.querySelector('iframe'))) failed();
      }, 6000);
      try { (window.adsbygoogle = window.adsbygoogle || []).push({}); check(); } catch (e) { failed(); }
    }
    host.__cancelAd = function () { finished = true; stop(); };
    document.addEventListener('visibilitychange', start);
    if (C.page === 'read' && !document.documentElement.classList.contains('kp-reader-ready')) {
      document.addEventListener('kp:reader-ready', scheduleCheck, {once:true});
    }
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
  window.KPDisplay = {request: requestAd, paid: paidDisplay};
  function displayUnit(host, client, slot, format) {
    if (isAdFreeOrTrial() || host.__kpQueued) return;
    var ins = document.createElement('ins');
    ins.style.display = 'block';
    ins.setAttribute('data-ad-client', client);
    ins.setAttribute('data-ad-slot', slot);
    ins.setAttribute('data-ad-format', format);
    ins.setAttribute('data-full-width-responsive', 'false');
    host.setAttribute('data-mz-state', 'pending');
    requestAd(host, ins, isAdFreeOrTrial, function (filled) {
      if (!filled && host.dataset.mzAd === 'top-slim') {
        host.replaceChildren();
        var card = window.KPInline && window.KPInline.mount(host, null, 'house', 'mz-top-slim', 'ai');
        if (card) {
          host.setAttribute('data-mz-state', 'house');
          return;
        }
      }
      host.setAttribute('data-mz-state', filled ? 'filled' : 'collapsed');
      if (!filled) {
        host.style.display = 'none';
        var block = host.closest('.mz-midblock');
        if (block && !block.querySelector('.mz-pickle')) block.style.display = 'none';
      }
    });
  }
  function loadScript(src, attrs) {
    var s = document.createElement("script");
    s.async = true; s.src = src;
    if (attrs) for (var k in attrs) s.setAttribute(k, attrs[k]);
    document.head.appendChild(s);
  }
  function text(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function ready(fn) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn);
    else fn();
  }
  function enc(s) { return encodeURIComponent(s); }
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  /* 토스트 (공유·무료 보기 공용) */
  var toastTimer = null;
  function toast(msg) {
    var t = document.getElementById("mz-toast");
    if (!t) {
      t = document.createElement("div");
      t.id = "mz-toast"; t.className = "mz-toast";
      t.setAttribute("role", "status"); t.setAttribute("aria-live", "polite");
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("show"); }, 2800);
  }

  function fallbackCopy(t) {
    var ta = document.createElement("textarea");
    ta.value = t;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed"; ta.style.top = "-1000px"; ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (e) {}
    document.body.removeChild(ta);
  }
  function copyText(t, cb) {
    var done = false;
    function ok() { if (done) return; done = true; cb && cb(); }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(t).then(ok, function () { fallbackCopy(t); ok(); });
        setTimeout(function () { if (!done) { fallbackCopy(t); ok(); } }, 500);
        return;
      }
    } catch (e) {}
    fallbackCopy(t); ok();
  }

  /* ---------- 1. 스타일 (한 번만 주입) ---------- */
  var CSS = [
    "html.kp-paid-content body :is(.mz-adslot,.mz-ad,.mz-aff,.mz-affwrap,.mz-pickle,.mz-partner,.mz-midblock,.mz-readflag,.fc-partner,.kp-w156-card,.mz-freead,.kp-adbox,[data-reader-benefit],[data-fortune-card],[data-kp-book-mid]),html.kp-paid-content body .mz-endnote:empty{display:none!important}",
    "html body aside.kp-inline[data-kp-book-mid]{display:block;position:relative;float:none;align-self:center;margin:32px auto;max-width:min(100%,740px);width:100%;padding:0;flex:0 0 auto;text-align:center;box-sizing:border-box;white-space:normal}",
    "html body [data-kp-book-mid] :is(.kpi-copy,.kpi-unit,.kpi-house,.kpi-text,.kpi-title){min-width:0;max-width:100%;text-align:center;box-sizing:border-box;overflow-wrap:anywhere}",
    "html body [data-kp-book-mid] .kpi-unit{min-height:90px;margin-inline:auto} html body [data-kp-book-mid] .kpi-house{padding:14px;gap:12px 22px} html body [data-kp-book-mid] .kpi-link{max-width:100%;white-space:normal;overflow-wrap:anywhere}",
    "html body section.page aside[data-kp-book-mid^='scene-']{margin-top:58px;margin-bottom:48px}",
    "@media(max-width:600px){html body aside.kp-inline[data-kp-book-mid]{margin:26px auto}html body [data-kp-book-mid] .kpi-unit{min-height:78px}html body [data-kp-book-mid] .kpi-house{padding:13px 10px;gap:10px}}",
    "html body :is(.mz-off,[hidden],[aria-hidden=true]) [data-kp-book-mid],html body [data-kp-book-mid][hidden]{display:none!important}",
    "html body .mz-adslot[data-mz-free-ad]:not([hidden]):has(ins.adsbygoogle:empty),html body .mz-freead__ad:has(ins.adsbygoogle:empty){display:block!important}",
    "html body .mz-adslot[data-mz-free-ad][hidden]{display:none!important}",
    "html body .mz-adslot[data-mz-free-ad]{clear:both;margin-block:24px;position:static}",
    "html body .mz-ad.mz-ad--top,.mz-adslot{overflow-wrap:anywhere}",
    "html body .mz-aff__note{font-size:12px;line-height:1.5}",
    ".mz-ad{max-width:900px;margin:26px auto;padding:0 16px;text-align:center;line-height:0}",
    ".mz-ad ins{display:block}",
    "body .mz-ad.mz-ad--top[data-mz-ad=top-slim]{--mzh:126px;min-height:var(--mzh);padding:5px 0}",
    "@media(max-width:520px){body .mz-ad.mz-ad--top[data-mz-ad=top-slim]{--mzh:134px}}",
    "body .mz-ad[data-mz-reader-slim='1']:is([data-mz-state=pending],[data-mz-state=house]){box-sizing:border-box;min-height:192px!important;min-block-size:192px!important}",
    /* PR #103Y — AdSense 광고↔버튼 ≥24px: 리더 상단 광고와 위 ♡보관함에 담기 버튼 사이 20px → 26px */
    "body .mz-ad.mz-ad--top[data-mz-reader-slim='1']{margin-top:18px}",
    "body .mz-ad[data-mz-ad=top-slim] .kp-inline{margin:0 auto;width:100%;max-width:100%;padding:0}",
    "body .mz-ad[data-mz-ad=top-slim] .kp-inline .kpi-house{min-height:86px;padding:9px 11px;gap:8px 10px;flex-wrap:nowrap}",
    "body .mz-ad[data-mz-ad=top-slim][data-mz-state=\"house\"]{min-height:0!important;padding:0!important}",
    "body .mz-ad[data-mz-ad=top-slim] .kpi-copy{min-width:0;overflow-wrap:anywhere}",
    "body .mz-ad[data-mz-ad=top-slim] .kpi-title{font-size:15px;line-height:1.25}",
    "body .mz-ad[data-mz-ad=top-slim] .kpi-text{display:none}",
    "body .mz-ad[data-mz-ad=top-slim] a.kpi-link{flex:none;max-width:44%;padding:6px 8px;white-space:normal;overflow-wrap:anywhere;line-height:1.25}",
    /* 상단 슬림 노출 배너 — 차분하고 약한 서브 톤(연한 배경·얇은 테두리)으로 본 상품·구매 버튼과 명확히 분리 */
    ".mz-ad--slim{max-width:970px;margin:10px auto 14px;padding:7px 10px;box-sizing:border-box;text-align:center;line-height:0;background:#F8F6F1;border:1px solid #EAE5D9;border-radius:10px}",
    ".mz-ad__label{display:block;line-height:1;font-size:9px;font-weight:700;letter-spacing:.16em;color:#A6A192;margin:0 0 4px}",
    ".pdone__body .mz-ad--slim{max-width:100%;margin:12px 0 16px;padding:7px 10px}",
    ".wrap.mz-topstrip{padding-top:4px;padding-bottom:2px}",
    /* PR #103Y — AdSense 광고↔버튼 ≥24px: 홈/목록 top-slim 광고와 아래 카테고리 탭(#maintabs) 사이 4px → 26px */
    ".wrap.mz-topstrip:has(.mz-ad:not([data-mz-state='collapsed'])){padding-bottom:24px}",
    ".mz-topstrip .mz-ad--slim{max-width:100%;margin:0;padding:7px 10px}",
    /* 무료 회원 초대 강조 배너 — 중간 톤의 깔끔한 강조 구분 박스 (KO·EN·JA 전용, ZH 미표시) */
    ".mz-pickle-slot,.mz-notice-slot{display:contents}",
    ".mz-pickle{max-width:970px;margin:0 auto 16px;padding:11px 14px;box-sizing:border-box;border:1.5px solid #8DB0EA;border-radius:12px;",
    "  background:linear-gradient(180deg,#F4F8FF 0%,#E7F0FE 100%);display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px 12px;",
    "  font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Noto Sans KR','Noto Sans JP','Noto Sans TC',sans-serif;font-size:13.5px;line-height:1.5;color:#17305C;text-align:center}",
    ".mz-pickle__t{font-weight:800;letter-spacing:-.01em}",
    ".mz-pickle__t .mz-pickle__l1,.mz-pickle__t .mz-pickle__l2{display:block}",
    ".mz-pickle__t .mz-pickle__l2{font-weight:700;font-size:.92em;line-height:1.35;margin-top:2px;opacity:.92}",
    ".mz-pickle a.mz-pickle__cta{display:inline-flex;align-items:center;padding:6px 14px;border-radius:999px;background:#2F6FE0;color:#fff !important;",
    ".mz-pickle a.mz-pickle__cta{max-width:100%;white-space:normal;text-align:center;box-sizing:border-box;line-height:1.35}",
    "  font-weight:800;font-size:13px;text-decoration:none !important;white-space:normal;border:1px solid #245BC0;line-height:1.4}",
    ".mz-pickle a.mz-pickle__cta:hover{background:#1F59C4;color:#fff !important}",
    ".mz-topstrip + .mz-pickle-slot .mz-pickle{margin-top:2px}",
    "body.dark .mz-pickle,[data-theme=\"dark\"] .mz-pickle{background:linear-gradient(180deg,rgba(47,111,224,.22),rgba(47,111,224,.10));border-color:rgba(141,176,234,.7);color:#DCE8FF}",
    "body.dark .mz-pickle a.mz-pickle__cta,[data-theme=\"dark\"] .mz-pickle a.mz-pickle__cta{background:#5B93F0;border-color:#7FAEF5;color:#0B1A36 !important}",
    /* 2026-12-20 — 무료 회원 5장 안내 문구 · 무료 회원 수령 후 스토어 추천 링크 전환 배너 · en/ja/zh 이메일+친구초대 배너(+글로벌 AI 제휴 슬롯) */
    ".mz-pickle__hint{display:block;flex:1 1 100%;font-size:.86em;font-weight:700;line-height:1.45;margin-top:1px;opacity:.9}",
    ".mz-pickle button.mz-pickle__cta{display:inline-flex;align-items:center;padding:6px 14px;border-radius:999px;background:#2F6FE0;border:1px solid #245BC0;color:#fff;font-family:inherit;font-weight:800;font-size:13px;line-height:1.4;cursor:pointer;max-width:100%;white-space:normal;text-align:center;box-sizing:border-box}",
    ".mz-pickle button.mz-pickle__more{display:inline-flex;align-items:center;padding:5px 12px;border-radius:999px;background:#fff;border:1px solid #9FB8E6;color:#1F4B99;font-family:inherit;font-weight:800;font-size:12.5px;line-height:1.35;cursor:pointer}",
    ".mz-pickle button.mz-pickle__more:hover{background:#EAF2FF}",
    ".mz-pickle.mz-pickle--invite{border-color:#0E8A6E;background:linear-gradient(180deg,#F1FBF7 0%,#DFF5EC 100%);color:#0B3B30}",
    ".mz-pickle.mz-pickle--invite .mz-pickle__t{color:#0B3B30}",
    ".mz-pickle.mz-pickle--invite button.mz-pickle__cta{background:#0E7C63;border:1px solid #0A5F4C;color:#fff}",
    ".mz-pickle.mz-pickle--invite button.mz-pickle__cta:hover{background:#0B6B55}",
    ".mz-invitebar{max-width:970px;width:100%;margin:0 auto 16px;padding:12px 16px;box-sizing:border-box;border:1.5px solid #0E8A6E;border-radius:14px;background:linear-gradient(180deg,#F1FBF7 0%,#DFF5EC 100%);display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px 12px;",
    "  font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Noto Sans KR','Noto Sans JP','Noto Sans TC',sans-serif;font-size:13.5px;line-height:1.5;color:#0B3B30;text-align:center}",
    ".mz-invitebar__t{font-weight:800;letter-spacing:-.01em}",
    ".mz-invitebar__t .mz-invitebar__l1,.mz-invitebar__t .mz-invitebar__l2{display:block}",
    ".mz-invitebar__t .mz-invitebar__l2{font-weight:700;font-size:.92em;line-height:1.35;margin-top:2px;opacity:.92}",
    ".mz-invitebar__hint{flex:1 1 100%;display:block;font-size:.86em;font-weight:700;line-height:1.45;opacity:.9}",
    ".mz-invitebar button.mz-invitebar__cta{display:inline-flex;align-items:center;padding:6px 14px;border-radius:999px;background:#0E7C63;border:1px solid #0A5F4C;color:#fff;font-family:inherit;font-weight:800;font-size:13px;line-height:1.4;cursor:pointer;max-width:100%;white-space:normal;text-align:center;box-sizing:border-box}",
    ".mz-invitebar button.mz-invitebar__cta:hover{background:#0B6B55}",
    ".mz-invitebar__ai{flex:1 1 100%;display:flex;flex-wrap:wrap;gap:6px 8px;justify-content:center}",
    ".mz-invitebar__ai a{display:inline-flex;padding:4px 12px;border-radius:999px;border:1px solid #9CCDC0;background:#fff;color:#0B5A49 !important;font-weight:800;font-size:12px;text-decoration:none}",
    "body.dark .mz-pickle.mz-pickle--invite,[data-theme=\"dark\"] .mz-pickle.mz-pickle--invite,body.dark .mz-invitebar,[data-theme=\"dark\"] .mz-invitebar{background:linear-gradient(180deg,rgba(14,138,110,.24),rgba(14,138,110,.10));border-color:#4FB79C;color:#D9F3EA}",
    "body.dark .mz-pickle.mz-pickle--invite .mz-pickle__t,[data-theme=\"dark\"] .mz-pickle.mz-pickle--invite .mz-pickle__t{color:#D9F3EA}",
    "body.dark .mz-invitebar__ai a,[data-theme=\"dark\"] .mz-invitebar__ai a{background:rgba(255,255,255,.08);color:#D9F3EA !important;border-color:rgba(155,214,199,.6)}",
    /* 무료 체험판 안내 — 정식 본책은 독서 중 배너 광고가 없다 */
    ".mz-trialnote{max-width:970px;margin:0 auto 16px;padding:10px 14px;box-sizing:border-box;border:1.5px solid #A9CDBE;border-radius:12px;",
    "  background:#F1F8F5;color:#1B4A3D;font-size:13px;font-weight:700;line-height:1.55;text-align:center;",
    "  font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Noto Sans KR','Noto Sans JP','Noto Sans TC',sans-serif}",
    "body.dark .mz-trialnote,[data-theme=\"dark\"] .mz-trialnote{background:rgba(28,120,96,.2);border-color:rgba(140,200,180,.55);color:#D7F0E8}",
    /* 40% 파트너 모집 링크 — 하단 제휴 광고 아래 */
    ".mz-partner{max-width:970px;margin:10px auto 0;padding:8px 12px;box-sizing:border-box;border:1px dashed #D9D3C4;border-radius:10px;background:#FBFAF7;",
    "  text-align:center;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Noto Sans KR','Noto Sans JP','Noto Sans TC',sans-serif;font-size:12px;line-height:1.5;color:#6B6659}",
    ".mz-partner a{color:#3B5C8A;font-weight:700;text-decoration:underline}",
    "body.dark .mz-partner,[data-theme=\"dark\"] .mz-partner{background:rgba(210,205,190,.06);border-color:rgba(210,205,190,.32);color:#C9C3B5}",
    "body.dark .mz-partner a,[data-theme=\"dark\"] .mz-partner a{color:#9EC0F5}",
    /* 유료 웹 리더 맨 마지막 부록/끝 한 곳 전용 블록 */
    ".mz-endnote{max-width:820px;width:100%;min-width:0;grid-column:1/-1;margin:22px auto 8px;padding:14px 12px;box-sizing:border-box;border:1px solid #E3DDCF;border-radius:14px;background:#FBFAF6}",
    ".mz-endnote .mz-aff,.mz-endnote .mz-pickle{min-width:0;max-width:100%}",
    ".mz-endnote .mz-aff{margin:0 0 12px}",
    ".mz-endnote .mz-pickle{max-width:100%;margin:0 0 10px}",
    ".mz-endnote .mz-partner{max-width:100%;margin:0}",
    ".mz-affwrap{margin-top:26px;margin-bottom:8px}",
    ".mz-aff--bottom{margin:0;box-sizing:border-box;width:100%}",
    ".mz-gate-inline{box-sizing:border-box}",
    /* 추천 도구(하단 클릭형 제휴) — 차분하고 약한 서브 톤: 연한 배경·가는 테두리, 구매 CTA를 가리지 않게 */
    ".mz-aff{margin:8px 0 4px;padding:7px 9px;border:1.5px solid #1e3a8a;border-radius:16px;",
    "  background:#ffffff;",
    "  font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Noto Sans KR','Noto Sans JP','Noto Sans TC',sans-serif;",
    "  font-size:12.5px;line-height:1.6;color:#5B574C}",
    ".mz-aff__h{display:flex;align-items:center;flex-wrap:wrap;gap:5px;font-weight:800;letter-spacing:-.01em;margin:0 0 4px;font-size:12.5px;color:#57524A}",
    ".mz-aff__badge{display:inline-flex;align-items:center;padding:2px 9px;border-radius:999px;",
    "  background:#1E4FBF;color:#fff;font-size:10.5px;font-weight:900;",
    "  letter-spacing:.04em;line-height:1.6;white-space:nowrap;border:1px solid #1E4FBF}",
    ".mz-aff__row{margin:0;display:flex;flex-wrap:wrap;align-items:center;gap:5px 6px}",
    /* 2026-12-22 — 도구 버튼 1줄 3등분 정렬(모바일 390px 포함) */
    ".mz-aff:not(.mz-aff--top) .mz-aff__row{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;align-items:stretch}",
    ".mz-aff:not(.mz-aff--top) a.mz-aff__cta{display:flex;justify-content:center;align-items:center;gap:2px;min-width:0;width:100%;box-sizing:border-box;padding:4px 5px;font-size:12px;line-height:1.45;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:center}",
    ".mz-aff a.mz-aff__cta{display:inline-flex;align-items:center;gap:3px;padding:5px 10px;border-radius:14px;",
    "  background:#C2410C;color:#FFFFFF !important;text-decoration:none !important;font-weight:900;font-size:12px;",
    "  line-height:1.4;border:1px solid #A8370A;white-space:nowrap;transition:background .12s,border-color .12s}",
    ".mz-aff a.mz-aff__cta:visited{color:#FFFFFF !important}",
    ".mz-aff a.mz-aff__cta:hover{background:#A8370A;border-color:#A8370A;color:#FFFFFF !important}",
    ".mz-aff__note{display:block;margin-top:3px;font-size:10px;line-height:1.4;color:#8D8674;font-weight:500}",
    "body.dark .mz-aff,[data-theme=\"dark\"] .mz-aff{background:#101a2b;",
    "  border-color:#60a5fa;color:#e2e8f0}",
    "body.dark .mz-aff__h,[data-theme=\"dark\"] .mz-aff__h{color:#DDD7C8}",
    "body.dark .mz-aff__badge,[data-theme=\"dark\"] .mz-aff__badge{background:rgba(210,205,190,.12);color:#CFC9BB;border-color:rgba(210,205,190,.3)}",
    "body.dark .mz-aff__note,[data-theme=\"dark\"] .mz-aff__note{color:#A9A394}",
    "body.dark .mz-aff a.mz-aff__cta,[data-theme=\"dark\"] .mz-aff a.mz-aff__cta{background:rgba(210,205,190,.08);color:#D5D0C2 !important;border-color:rgba(210,205,190,.32)}",
    "body.dark .mz-aff a.mz-aff__cta:visited,[data-theme=\"dark\"] .mz-aff a.mz-aff__cta:visited{color:#D5D0C2 !important}",
    /* 목록 페이지 상단 1줄 컴팩트 바 */
    ".mz-aff--top{display:flex;flex-wrap:wrap;align-items:center;gap:4px 9px;max-width:1180px;margin:12px auto 16px;",
    "  padding:7px 13px;border-radius:14px;box-shadow:0 2px 8px -4px rgba(16,54,139,.35)}",
    ".mz-aff--top .mz-aff__h{margin:0;font-size:12px;font-weight:800;white-space:nowrap;flex:0 0 auto}",
    ".mz-aff--top .mz-aff__row{margin:0;flex:1 1 auto;min-width:0}",
    ".mz-aff--top a.mz-aff__cta{font-size:11.5px;padding:3px 10px}",
    ".mz-aff--top .mz-aff__note{display:inline;margin:0;font-size:10px}",
    /* 무료 책 리더 — 상단 무료 표기 + 간격 광고 */
    ".mz-readflag{max-width:780px;width:calc(100% - 24px);margin:10px auto 8px;padding:8px 12px;box-sizing:border-box;border:1px solid #BFD0E6;border-radius:10px;background:#EEF4FB;color:#1E3A5F;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Noto Sans KR','Noto Sans JP','Noto Sans TC',sans-serif;font-size:12.5px;font-weight:800;line-height:1.5;text-align:center}",
    ".mz-readflag--free{border-color:#A9CDBE;background:#EEF8F4;color:#10368B}",
    /* 2026-12-22 — .mz-adslot(바깥 호스트) 안에 광고 박스(.mz-freead, AD 뱃지·주황 테두리) + 그 아래 바깥에 '내 추천 링크 복사하기' 버튼(.km-refslot). */
    ".mz-adslot{max-width:780px;width:100%;margin:8px auto 10px;box-sizing:border-box;text-align:center;line-height:1.4}",
    ".mz-adslot>.mz-freead{max-width:none;width:100%;margin:0}",
    ".mz-freead{width:100%;padding:6px 10px 7px;box-sizing:border-box;text-align:center;line-height:1.4;background:#ffffff;border:1.5px solid #1e3a8a;border-radius:16px;box-shadow:0 2px 8px -4px rgba(16,54,139,.35)}",
    ".mz-freead::before{content:\"광고\";display:inline-block;margin:0 0 4px;padding:2px 8px;border-radius:999px;background:#1E4FBF;color:#fff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Noto Sans KR','Noto Sans JP','Noto Sans TC',sans-serif;font-size:10px;font-weight:900;letter-spacing:.06em;line-height:1.5}",
    "html[lang^='en'] .mz-freead::before{content:\"Advertisement\"}",
    "html[lang^='ja'] .mz-freead::before{content:\"広告\"}",
    "html[lang^='zh'] .mz-freead::before{content:\"廣告\"}",
    "html[lang^='de'] .mz-freead::before{content:\"Anzeige\"}",
    "html[lang^='fr'] .mz-freead::before{content:\"Publicité\"}",
    "html[lang^='es'] .mz-freead::before{content:\"Publicidad\"}",
    "body.dark .mz-freead,[data-theme='dark'] .mz-freead{background:#101a2b;border-color:#60a5fa}",
    "body.dark .mz-freead::before,[data-theme='dark'] .mz-freead::before{background:#1E4FBF;color:#fff}",
    ".mz-freead ins{display:block}",
    /* 2026-12-22 — .mz-freead 안 중복 가운데 노란 '광고' 뱃지 제거(상단 ::before '광고' 라벨 1개만 유지) */
    ".mz-freead .mz-ad__label{display:none !important}",
    /* 무료 보기 3단 광고 — 노출형 AdSense → 무료 회원 무료 시작(ZH 제외) → 나라별 제휴 추천 */
    ".mz-freead--triple{text-align:left;line-height:1.4;padding:6px 10px 7px}",
    ".mz-freead--triple::before{margin:0 0 4px}",
    ".mz-freead--triple .mz-freead__ad{text-align:center;line-height:0}",
    ".mz-freead--triple .mz-pickle{max-width:none;margin:6px 0 0;box-sizing:border-box;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px}",
    ".mz-freead--triple .mz-aff{margin:6px 0 0;max-width:none;border-width:1.5px}",
    ".mz-freead--triple .mz-partner{margin:6px 0 0}",
    ".mz-freead--triple .mz-pickle__t{font-size:13px}",
    ".mz-freead--triple .mz-aff__h{font-size:12px}",
    /* 무료 미리보기 진행 바 — 리더 상단(툴바 바로 아래)에 고정, 전체 N장 대비 현재 % */
    ".mz-progress{position:relative;top:auto!important;z-index:49;box-sizing:border-box;width:100%;padding:4px 10px 5px !important;background:#FFF6E2;border-bottom:1px solid #E7C27A;box-shadow:0 2px 8px rgba(80,50,0,.08);font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Noto Sans KR','Noto Sans JP','Noto Sans TC',sans-serif;color:#5A3A0B;text-align:center;line-height:1.25 !important;white-space:nowrap;overflow:hidden}",
    ".mz-progress__msg{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:none !important;width:100%;margin:0 !important;font-size:11.8px !important;line-height:1.3 !important}",
    ".mz-progress .mz-progress__now{display:none !important}",
    ".mz-progress .mz-progress__track{position:absolute;left:0;right:0;bottom:0;max-width:none !important;height:3px !important;margin:0 !important;border-radius:0 !important}",
    ".mz-progress__msg{max-width:820px;margin:0 auto 5px;font-size:12.5px;font-weight:800;letter-spacing:-.01em}",
    ".mz-progress button.mz-progress__open{display:inline;background:none;border:none;padding:0;margin:0;color:#C2410C !important;font:inherit;font-weight:900;text-decoration:underline;cursor:pointer}",
    ".mz-progress__track{position:relative;max-width:820px;height:7px;margin:0 auto;border-radius:999px;background:#EADFC4;overflow:hidden}",
    ".mz-progress__fill{display:block;height:100%;width:0;border-radius:999px;background:linear-gradient(90deg,#F59E0B,#E0480B);transition:width .2s}",
    ".mz-progress__lock{position:absolute;top:-2px;bottom:-2px;width:2px;background:#9A3412;left:30%}",
    ".mz-progress__now{max-width:820px;margin:4px auto 0;font-size:11.5px;font-weight:700;color:#8A6A35}",
    "body.dark .mz-progress,[data-theme='dark'] .mz-progress{background:#2A2011;border-color:#6B5227;color:#F6DFAE}",
    "body.dark .mz-progress__now,[data-theme='dark'] .mz-progress__now{color:#D8BC86}",
    "body.dark .mz-progress__track,[data-theme='dark'] .mz-progress__track{background:#4A3B1C}",
    "body.dark .mz-progress button.mz-progress__open,[data-theme='dark'] .mz-progress button.mz-progress__open{color:#FFB37A !important}",
    /* 구독 패스 링크 — 잠금 모달·인라인 게이트의 단건 구매 아래 */
    ".mz-gate a.mz-gate__pass{display:flex;align-items:center;justify-content:center;width:100%;box-sizing:border-box;padding:11px 14px;border-radius:12px;border:1.5px solid #1D4ED8;background:#EEF4FF;color:#1E3A5F !important;font-weight:900;font-size:13.5px;text-decoration:none !important;margin:0 0 10px}",
    ".mz-gate a.mz-gate__pass:hover{background:#DFEAFF}",
    ".mz-gate-inline a.mz-gate__pass{display:block;max-width:360px;margin:10px auto 0;padding:9px 14px;border-radius:11px;border:1.5px solid #1D4ED8;background:#EEF4FF;color:#1E3A5F !important;font-weight:900;font-size:13px;text-decoration:none !important}",
    "body.dark .mz-gate a.mz-gate__pass,[data-theme='dark'] .mz-gate a.mz-gate__pass,body.dark .mz-gate-inline a.mz-gate__pass,[data-theme='dark'] .mz-gate-inline a.mz-gate__pass{background:#1B2A44;color:#CFE0FF !important;border-color:#7FA8F0}",
    "@media print{.mz-ad,.mz-aff,.mz-pickle,.mz-partner,.mz-trialnote,.mz-endnote,.mz-share,.mz-gate,.mz-gate-inline,.mz-readflag,.mz-freead,.mz-adslot,.mz-progress,.mz-top{display:none !important}}",
    "@media (max-width:520px){.mz-pickle{font-size:12.5px;padding:10px 12px;gap:6px 10px}.mz-pickle a.mz-pickle__cta{font-size:12.5px;padding:6px 12px}.mz-trialnote{font-size:12px;padding:9px 11px}.mz-partner{font-size:11.5px}}",
    "@media (max-width:520px){.mz-aff{font-size:12px;padding:10px 12px}",
    "  .mz-aff--top{font-size:11.5px;padding:6px 10px;gap:0 7px;margin:10px auto 13px}",
    "  .mz-aff--top .mz-aff__h{font-size:11.5px}.mz-aff--top .mz-aff__note{font-size:10px;display:block;width:100%}}",
    /* 국민 앱 공유 바 — 컴팩트 1줄, 375px 자연 줄바꿈 */
    ".mz-share{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px;max-width:100%;margin:12px auto;text-align:center;",
    "  font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Noto Sans KR','Noto Sans JP','Noto Sans TC',sans-serif;",
    "  font-size:12.5px;line-height:1.4;box-sizing:border-box}",
    ".mz-share *{box-sizing:border-box}",
    ".mz-share__btn{scroll-margin-block:110px;touch-action:manipulation;min-height:44px;display:inline-flex;align-items:center;justify-content:center;gap:4px;padding:6px 11px;",
    "  border:1px solid rgba(128,120,105,.42);border-radius:999px;background:rgba(128,120,105,.08);color:inherit;",
    "  font-family:inherit;font-weight:800;font-size:12.5px;letter-spacing:-.01em;line-height:1.35;text-decoration:none;",
    "  cursor:pointer;white-space:nowrap;max-width:100%;transition:background .12s,color .12s,border-color .12s}",
    ".mz-share__btn:hover{background:#141A24;color:#FFF8E7;border-color:#141A24}",
    ".mz-share__btn--kakao{background:#FEE500;color:#1B1B1B;border-color:#E6CF00}",
    ".mz-share__btn--kakao:hover{background:#FFD400;color:#1B1B1B;border-color:#D9C200}",
    ".mz-share__btn--line{background:#06C755;color:#fff;border-color:#05A948}",
    ".mz-share__btn--line:hover{background:#05A948;color:#fff;border-color:#04893B}",
    /* 도구·체험판·무료 페이지 공유 바 — 차분한 얇은 테두리, 1줄 컴팩트 */
    ".mz-share--tool{margin:14px auto;padding:9px 12px;border:1px solid rgba(128,120,105,.28);border-radius:12px;background:rgba(128,120,105,.05)}",
    "@media (min-width:900px){.mz-share{justify-content:center;margin-left:auto;margin-right:auto;width:fit-content;max-width:760px}}",
    ".mz-share__lead{font-weight:800;opacity:.92;margin-right:2px}",
    "body.dark .mz-share__btn,[data-theme=\"dark\"] .mz-share__btn{border-color:rgba(210,205,190,.36);background:rgba(210,205,190,.09)}",
    "body.dark .mz-share__btn:hover,[data-theme=\"dark\"] .mz-share__btn:hover{background:#EDE7D8;color:#101725}",
    /* 토스트 */
    ".mz-toast{position:fixed;left:50%;bottom:22px;transform:translate(-50%,10px);max-width:calc(100vw - 32px);",
    "  background:#11161F;color:#fff;padding:10px 16px;border-radius:14px;font-size:13px;font-weight:700;line-height:1.4;",
    "  text-align:center;z-index:99999;opacity:0;pointer-events:none;transition:opacity .18s,transform .18s;",
    "  box-shadow:0 8px 24px rgba(0,0,0,.32);font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Noto Sans KR',sans-serif}",
    ".mz-toast.show{opacity:1;transform:translate(-50%,0)}",
    /* 우측 하단 플로팅 맨 위로(↑) 버튼 — 스크롤 300px 이상일 때만 표시 (2026-12-20) */
    ".mz-top{position:fixed;right:16px;bottom:18px;z-index:99980;width:46px;height:46px;border-radius:999px;",
    "  border:1.5px solid rgba(128,120,105,.45);background:rgba(252,250,244,.96);color:#141A24;font-size:20px;font-weight:900;line-height:1;",
    "  display:none;align-items:center;justify-content:center;cursor:pointer;padding:0;box-shadow:0 6px 18px rgba(0,0,0,.22);",
    "  -webkit-tap-highlight-color:transparent;transition:transform .12s,background .12s,opacity .15s;-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);",
    "  font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Noto Sans KR','Noto Sans JP','Noto Sans TC',sans-serif}",
    ".mz-top.on{display:flex}",
    ".mz-top:hover{background:#141A24;color:#FFF8E7;border-color:#141A24;transform:translateY(-2px)}",
    ".mz-top:active{transform:scale(.94)}",
    ".mz-top:focus-visible{outline:3px solid #B58420;outline-offset:2px}",
    "body.dark .mz-top,[data-theme=\"dark\"] .mz-top{background:rgba(28,35,46,.96);color:#F2ECDF;border-color:rgba(210,205,190,.4)}",
    "body.dark .mz-top:hover,[data-theme=\"dark\"] .mz-top:hover{background:#F2ECDF;color:#101725}",
    "@media (max-width:520px){.mz-top{right:12px;bottom:14px;width:42px;height:42px;font-size:18px}}",
    /* 미리보기 잠금 — 숨김 단위 + 인라인 게이트 + 모달 */
    ".mz-off{display:none !important}",
    ".mz-gate-inline{margin:26px auto;max-width:560px;padding:20px 18px;border:1.5px solid #F59E0B;border-radius:16px;",
    "  background:linear-gradient(180deg,#FFF9EC,#FFEFD0);color:#33240D;text-align:center;",
    "  font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Noto Sans KR','Noto Sans JP','Noto Sans TC',sans-serif}",
    ".mz-gate-inline b{display:block;font-size:17px;margin:0 0 4px}",
    ".mz-gate-inline p{margin:0 0 12px;font-size:13.5px;color:#6B4A1F}",
    ".mz-gate-inline a.mz-gate__buy{display:inline-flex;align-items:center;justify-content:center;padding:11px 22px;",
    "  border-radius:12px;background:linear-gradient(180deg,#FF7A1A,#E0480B);color:#fff !important;font-weight:900;",
    "  font-size:15px;text-decoration:none !important;box-shadow:0 4px 14px rgba(224,72,11,.35)}",
    ".mz-gate-inline button.mz-gate__unlocklink{display:none!important;margin-top:10px;background:none;border:none;",
    "  color:#8A5A2B;font-size:12.5px;font-weight:700;text-decoration:underline;cursor:pointer;font-family:inherit}",
    ".mz-gate{position:fixed;inset:0;z-index:99990;display:none;align-items:center;justify-content:center;",
    "  padding:16px;background:rgba(10,14,20,.64);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);",
    "  font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Noto Sans KR','Noto Sans JP','Noto Sans TC',sans-serif}",
    ".mz-gate.on{display:flex}",
    ".mz-gate__panel{position:relative;width:100%;max-width:430px;box-sizing:border-box!important;max-height:min(82dvh,720px)!important;max-block-size:min(82dvh,720px)!important;overflow-y:auto!important;overscroll-behavior:contain;scroll-padding-top:56px;",
    "  background:#FCFAF4;color:#141A24;border-radius:18px;padding:26px 22px 18px;text-align:center;",
    "  box-shadow:0 22px 70px rgba(0,0,0,.42);border:1px solid rgba(128,120,105,.25)}",
    ".mz-gate__x{position:sticky!important;top:0!important;z-index:30!important;flex:0 0 auto!important;float:right!important;right:0!important;background:#fff!important;min-width:40px!important;min-height:40px!important;top:8px;right:10px;width:34px;height:34px;border:none;border-radius:999px;",
    "  background:transparent;color:#6B6558;font-size:22px;line-height:1;cursor:pointer;font-weight:700}",
    ".mz-gate__x:hover{background:rgba(128,120,105,.14)}",
    ".mz-gate__badge{display:inline-flex;align-items:center;padding:4px 12px;border-radius:999px;background:#FEF3C7;",
    "  color:#92400E;font-size:12px;font-weight:900;letter-spacing:.02em;margin-bottom:10px;border:1px solid #FCD34D}",
    ".mz-gate__title{font-size:21px;line-height:1.3;font-weight:900;letter-spacing:-.02em;margin:0 0 8px;color:#141A24}",
    ".mz-gate__sub{font-size:14.5px;line-height:1.55;font-weight:700;color:#8A5A2B;margin:0 0 16px}",
    ".mz-gate__paysep{display:flex;align-items:center;gap:8px;margin:14px 0 12px;font-size:12.6px;line-height:1.35;font-weight:900;color:#2F3A46;text-align:center;letter-spacing:-.01em}",
    ".mz-gate__paysep::before,.mz-gate__paysep::after{content:'';flex:1 1 auto;height:1px;background:rgba(128,120,105,.5)}",
    ".mz-gate__paysep span{flex:0 0 auto;max-width:90%;word-break:keep-all}",
    ".mz-gate-inline .mz-gate__paysep{max-width:420px;margin:12px auto 10px}",
    "body.dark .mz-gate__paysep,[data-theme=\"dark\"] .mz-gate__paysep{color:#E2DCCB}",
    ".mz-gate__buy{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;box-sizing:border-box;",
    "  padding:14px 18px;border-radius:13px;background:linear-gradient(180deg,#FF7A1A 0%,#E0480B 100%);",
    "  color:#fff !important;font-weight:900;font-size:17px;letter-spacing:-.01em;text-decoration:none !important;",
    "  box-shadow:0 6px 18px rgba(224,72,11,.38);margin:0 0 8px}",
    ".mz-gate__buy:hover{filter:brightness(1.05)}",
    ".mz-gate__note{font-size:11.5px;color:#6B6558;margin:0 0 10px}",
    ".mz-gate__store{display:inline-block;font-size:12.5px;font-weight:700;color:#5B5548;text-decoration:underline;margin-bottom:14px}",
    ".mz-gate__unlock{display:none!important;border-top:1px dashed rgba(128,120,105,.45);padding-top:13px;margin-top:4px}",
    ".mz-gate__unlock>label{display:block;font-size:12.5px;font-weight:800;color:#4B4638;margin-bottom:6px}",
    ".mz-gate__row{display:flex;gap:6px;justify-content:center}",
    ".mz-gate__row input{flex:1 1 auto;min-width:0;width:100%;box-sizing:border-box;padding:9px 11px;border-radius:9px;",
    "  border:1px solid rgba(128,120,105,.5);background:#fff;color:#141A24;font-size:13px;font-family:inherit;font-weight:600}",
    ".mz-gate__row button{flex:0 0 auto;padding:9px 14px;border-radius:9px;border:1px solid #141A24;background:#141A24;",
    "  color:#FFF8E7;font-weight:800;font-size:13px;cursor:pointer;font-family:inherit;white-space:nowrap}",
    ".mz-gate__err{min-height:16px;margin:6px 0 0;font-size:11.5px;font-weight:700;color:#B3261E}",
    /* 🎁 잠금 창 최상단 혜택 강조 카드 (2026-12-20 4개국 UI 강화)
       ① 이메일만 등록하면 지금 이 책 끝까지 무료! (원클릭 무료 링크 즉시 발송) → /store/member/?lang=… 직행 버튼
       ② 친구 1명 초대할 때마다 친구도 가입 즉시 1권 무료 + 나도 1권 무료! (양쪽 다 1권씩!) → 회원은 공유 링크 원클릭 복사·공유 */
    ".mz-gate__invite{display:block;margin:0 0 14px;padding:12px 10px 11px;border:2px solid #E8590C;border-radius:16px;background:linear-gradient(180deg,#FFF3DE 0%,#FFE2C0 100%);box-shadow:0 8px 24px rgba(232,89,12,.22);text-align:center}",
    ".mz-gate__invite-head{margin:0 0 8px;font-size:12.5px;line-height:1.3;font-weight:900;letter-spacing:.01em;color:#9A3D08}",
    ".mz-gate__offer{display:block;padding:10px 10px 11px;border-radius:13px;background:#FFFDF7;text-align:center}",
    ".mz-gate__offer+.mz-gate__offer{margin-top:8px}",
    ".mz-gate__offer--mail{border:2px solid #10368B}",
    ".mz-gate__offer--friend{border:2px solid #E8590C;background:#FFF7EA}",
    ".mz-gate__offer-t{margin:0 0 2px;font-size:15.5px;line-height:1.32;font-weight:900;letter-spacing:-.02em;color:#12352C;word-break:keep-all}",
    ".mz-gate__offer--friend .mz-gate__offer-t{color:#7A3410}",
    ".mz-gate__offer-s{display:block;margin:0;font-size:12px;line-height:1.4;font-weight:800;color:#356B5B}",
    ".mz-gate__offer--friend .mz-gate__offer-s{color:#A1500F}",
    ".mz-gate__invite-btn{display:flex;align-items:center;justify-content:center;gap:4px;width:100%;box-sizing:border-box;margin:8px 0 0;padding:12px 10px;border-radius:11px;border:1.5px solid #0E4B3F;background:linear-gradient(180deg,#157A66 0%,#0E5C4C 100%);color:#FFF9E8 !important;font:inherit;font-size:14px;font-weight:900;line-height:1.3;cursor:pointer;text-align:center;text-decoration:none !important;box-shadow:0 3px 12px rgba(18,87,74,.28)}",
    ".mz-gate__invite-btn:hover{filter:brightness(1.07)}",
    "@media (max-width:400px){.mz-gate__invite-btn{font-size:12.8px;padding:11px 7px;line-height:1.25}.mz-gate__offer{padding:9px 8px 10px}.mz-gate__offer-t{font-size:14.6px}}",
    ".mz-gate__invite-share{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;margin:8px 0 0}",
    ".mz-gate__invite-guest{margin:8px 0 0;padding:7px 8px;border-radius:9px;background:#FFEFD6;font-size:11.5px;line-height:1.45;font-weight:800;color:#8A4A12;word-break:keep-all}",
    /* 2026-12-20 04:05 — 함께 보기 영역 바로 아래 AI 비서 무료 회원 보조 카드 (KO·EN·JA 전용 · ZH 절대 제외) */
    ".mz-gate__pickleaux{margin:10px 0 0}",
    ".mz-gate__pickleaux[hidden]{display:none!important}",
    ".mz-gate__pickleaux a.mz-gate__pickleaux-btn{display:flex;align-items:center;justify-content:center;width:100%;min-height:56px;box-sizing:border-box;padding:14px 12px;border:2px solid #d97706;border-radius:13px;background:linear-gradient(180deg,#FEF3C7 0%,#FDE68A 100%);color:#5A2A06 !important;font:inherit;font-size:15px;font-weight:900;line-height:1.35;text-align:center;text-decoration:none !important;box-shadow:0 8px 20px -14px rgba(180,83,9,.85)}",
    ".mz-gate__auxlabel{margin:12px 0 6px;padding:0 2px;font-size:11.8px;font-weight:900;line-height:1.4;color:#9A3D08;text-align:center;display:flex;align-items:center;gap:8px}",
    ".mz-gate__auxlabel::before,.mz-gate__auxlabel::after{content:'';flex:1 1 auto;height:1px;background:#F6C79A}",
    ".mz-gate__auxlabel:empty{display:none}",
    ".mz-gate__pickleaux a.mz-gate__pickleaux-btn:hover{filter:brightness(1.03)}",
    "@media (max-width:400px){.mz-gate__pickleaux a.mz-gate__pickleaux-btn{font-size:13.6px;padding:12px 10px}}",
    ".mz-gate__pickleaux button.mz-gate__offermore{display:inline-flex;align-items:center;justify-content:center;margin:6px auto 0;padding:5px 12px;border-radius:999px;background:#fff;border:1px solid #9FB8E6;color:#1F4B99;font-family:inherit;font-weight:800;font-size:12.5px;line-height:1.35;cursor:pointer}",
    ".mz-gate__pickleaux button.mz-gate__offermore:hover{background:#EAF2FF}",
    ".mz-gate__pickleaux-msg{margin:8px 2px 0;font-size:12px;line-height:1.45;font-weight:800;text-align:center;color:#17305C;word-break:keep-all}",
    ".mz-gate__pickleaux-msg:empty{display:none}",
    ".mz-gate__pickleaux-msg.is-ok{color:#0E6B3A}",
    ".mz-gate__pickleaux-msg.is-early{color:#9A3D08}",
    ".mz-gate__picklebonus{display:block;width:100%;box-sizing:border-box;margin:8px 0 0;padding:11px 12px;border:1.5px solid #0E6B3A;border-radius:12px;background:linear-gradient(180deg,#EAFBF0,#D2F3DE);color:#0B4A28 !important;font:inherit;font-size:13px;font-weight:900;line-height:1.35;text-align:center;cursor:pointer}",
    ".mz-gate__picklebonus:hover{filter:brightness(1.03)}",
    "body.dark .mz-gate__invite,[data-theme=\"dark\"] .mz-gate__invite{background:linear-gradient(180deg,rgba(232,89,12,.24),rgba(232,89,12,.12));border-color:#FB923C}",
    "body.dark .mz-gate__invite-head,[data-theme=\"dark\"] .mz-gate__invite-head{color:#FFC08A}",
    "body.dark .mz-gate__offer,[data-theme=\"dark\"] .mz-gate__offer{background:#1E2633;border-color:#FB923C}",
    "body.dark .mz-gate__offer--mail,[data-theme=\"dark\"] .mz-gate__offer--mail{border-color:#4FBF9F}",
    "body.dark .mz-gate__offer-t,[data-theme=\"dark\"] .mz-gate__offer-t{color:#E7F5EF}",
    "body.dark .mz-gate__offer--friend .mz-gate__offer-t,[data-theme=\"dark\"] .mz-gate__offer--friend .mz-gate__offer-t{color:#FFD9BF}",
    "body.dark .mz-gate__offer-s,[data-theme=\"dark\"] .mz-gate__offer-s{color:#A8DCC9}",
    "body.dark .mz-gate__offer--friend .mz-gate__offer-s,[data-theme=\"dark\"] .mz-gate__offer--friend .mz-gate__offer-s{color:#FFC08A}",
    "body.dark .mz-gate__invite-guest,[data-theme=\"dark\"] .mz-gate__invite-guest{background:rgba(232,89,12,.2);color:#FFD9BF}",
    ".mz-gate-inline button.mz-gate-inline__invite{display:block;width:100%;margin:10px 0 0;padding:11px 12px;border-radius:12px;border:1.5px solid #E8590C;background:#FFF1DC;color:#7A3410;font:inherit;font-weight:900;font-size:13px;line-height:1.4;cursor:pointer}",
    "body.dark .mz-gate-inline button.mz-gate-inline__invite,[data-theme=\"dark\"] .mz-gate-inline button.mz-gate-inline__invite{background:rgba(232,89,12,.2);color:#FFD9BF;border-color:#FB923C}",
    /* 📖 상품 상세 상단 '미리보기 30% 무료 바로 읽기' 강조 버튼 (정적 HTML .mz-prev-cta) */
    ".mz-prev-cta{display:flex;align-items:center;gap:10px;width:100%;box-sizing:border-box;margin:0 0 12px;padding:14px 16px;border-radius:14px;border:2px solid #0E6B57;background:linear-gradient(180deg,#12866C 0%,#0B6350 100%);color:#fff !important;text-decoration:none !important;box-shadow:0 8px 22px rgba(11,99,80,.30);font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Noto Sans KR','Noto Sans JP','Noto Sans TC',sans-serif}",
    ".mz-prev-cta:hover{filter:brightness(1.06)}",
    ".mz-prev-cta__t{display:block;font-size:17px;font-weight:900;line-height:1.3;letter-spacing:-.01em;color:#fff}",
    ".mz-prev-cta__s{display:block;margin-top:2px;font-size:12.5px;font-weight:700;line-height:1.4;color:#D8F5EC}",
    ".mz-prev-cta__go{margin-left:auto;flex:none;font-size:20px;font-weight:900;line-height:1}",
    "@media (max-width:520px){.mz-prev-cta{padding:12px 13px;gap:8px}.mz-prev-cta__t{font-size:15.5px}}",
    "body.dark .mz-gate__panel,[data-theme=\"dark\"] .mz-gate__panel{background:#171E29;color:#F2ECDF;border-color:#3A4454}",
    "body.dark .mz-gate__title,[data-theme=\"dark\"] .mz-gate__title{color:#F6F0E2}",
    "body.dark .mz-gate__sub,[data-theme=\"dark\"] .mz-gate__sub{color:#FFC98A}",
    "body.dark .mz-gate__x,[data-theme=\"dark\"] .mz-gate__x{color:#CFC9BC}",
    "body.dark .mz-gate__badge,[data-theme=\"dark\"] .mz-gate__badge{background:rgba(251,191,36,.16);color:#FDE68A;border-color:rgba(251,191,36,.4)}",
    "body.dark .mz-gate__row input,[data-theme=\"dark\"] .mz-gate__row input{background:#0F151D;color:#F2ECDF;border-color:#485468}",
    "body.dark .mz-gate__row button,[data-theme=\"dark\"] .mz-gate__row button{background:#F2ECDF;color:#101725;border-color:#F2ECDF}",
    "body.dark .mz-gate-inline,[data-theme=\"dark\"] .mz-gate-inline{background:linear-gradient(180deg,rgba(255,140,50,.18),rgba(255,140,50,.08));",
    "  border-color:rgba(251,146,60,.7);color:#F6E7D0}",
    "body.dark .mz-gate-inline p,[data-theme=\"dark\"] .mz-gate-inline p{color:#E2C79E}",
    "@media (max-width:400px){.mz-gate__panel{padding:22px 15px 15px}.mz-gate__title{font-size:19px}.mz-gate__buy{font-size:16px}.mz-gate__invite-t{font-size:15px}}",
    ".kp-gate-hub__chips{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 2px}",
    ".kp-gate-hub__chip{display:inline-flex;align-items:center;padding:8px 10px;border-radius:10px;border:1.5px solid #E2B64A;background:#FFF9EA;color:#5A3A0B;font-weight:800;font-size:12.5px;text-decoration:none;line-height:1.25}",
    ".kp-gate-subline{margin:10px 0 2px;padding:8px 10px;border-radius:10px;background:#F5F3EE;color:#6B6558;font-size:12px;font-weight:700;line-height:1.4;text-align:center;word-break:keep-all}",
    /* ===== 통일 카드 양식 — 상단 2개(노출 광고 + 무료 회원 무료 시작) / 하단 2개(현지 제휴 + 40% 파트너) =====
       같은 폭(970px)·같은 여백·같은 모서리(14px)·같은 글자 크기. 상단 2개와 하단 2개는 각각 한 장의 카드처럼 딱 붙인다.
       40% 파트너 박스는 같은 크기를 유지하면서 선명한 주황 테두리로 가장 눈에 띄게 한다. */
    ".mz-ad.mz-ad--top{max-width:970px;width:100%;margin:12px auto 16px;padding:9px 14px;box-sizing:border-box;border:1px solid #E3DDCF;border-radius:14px;background:#F8F6F1;text-align:center;line-height:1.3}",
    ".mz-ad.mz-ad--top .mz-ad__label{margin:0 0 3px}",
    ".mz-ad.mz-ad--top.mz-ad--paired{margin-bottom:0;border-bottom:0;border-radius:14px 14px 0 0}",
    ".mz-pickle{max-width:970px;width:100%;margin:0 auto 16px;padding:12px 16px;box-sizing:border-box;border:1px solid #8DB0EA;border-radius:14px;background:linear-gradient(180deg,#F4F8FF 0%,#E7F0FE 100%)}",
    ".mz-ad.mz-ad--top.mz-ad--paired:not([data-mz-state='collapsed']) + .mz-pickle-slot .mz-pickle{margin-top:-1px;border-top:0;border-radius:0 0 14px 14px}",
    ".mz-ad.mz-ad--top.mz-ad--paired[data-mz-state='collapsed'] + .mz-pickle-slot .mz-pickle{margin-top:12px}",
    ".mz-ad.mz-ad--top.mz-ad--paired:not([data-mz-state='collapsed']) + .mz-pickle-slot .mz-invitebar{margin-top:-1px;border-top:0;border-radius:0 0 14px 14px}",
    ".mz-ad.mz-ad--top.mz-ad--paired[data-mz-state='collapsed'] + .mz-pickle-slot .mz-invitebar{margin-top:12px}",
    ".mz-aff.mz-aff{max-width:970px;width:100%;margin:22px auto 0;padding:12px 16px;box-sizing:border-box;border:1px solid #E3DDCF;border-radius:14px;background:#F8F6F1;font-size:13px;line-height:1.55}",
    ".mz-aff.mz-aff--pair{border-bottom:0;border-radius:14px 14px 0 0}",
    ".mz-aff.mz-aff .mz-aff__h{font-size:13px}",
    ".mz-aff.mz-aff a.mz-aff__cta{font-size:12.5px}",
    /* 2026-12-22 — 도구 버튼 1줄 3등분 정렬(모바일 390px 포함) + .mz-freead 박스 콤팩트 */
    ".mz-aff.mz-aff:not(.mz-aff--top){margin:6px 0 4px;padding:7px 9px}",
    ".mz-aff.mz-aff:not(.mz-aff--top) .mz-aff__h{font-size:12px;margin:0 0 4px}",
    ".mz-aff.mz-aff:not(.mz-aff--top) .mz-aff__row{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;align-items:stretch}",
    ".mz-aff.mz-aff:not(.mz-aff--top) a.mz-aff__cta{display:flex;justify-content:center;align-items:center;gap:2px;min-width:0;width:100%;box-sizing:border-box;padding:4px 5px;font-size:12px;line-height:1.45;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:center}",
    ".mz-freead--triple .mz-aff.mz-aff{margin:6px 0 0}",
    ".mz-partner{max-width:970px;width:100%;margin:0 auto 16px;padding:12px 16px;box-sizing:border-box;border:2px solid #E8590C;border-radius:14px;background:#FFF4E8;font-size:13px;font-weight:800;line-height:1.55;color:#7A3410;box-shadow:0 0 0 2px rgba(232,89,12,.16)}",
    ".mz-partner.mz-partner--pair{margin-top:-1px;border-radius:0 0 14px 14px}",
    ".mz-partner a{color:#C2410C;font-weight:900;text-decoration:underline}",
    "body.dark .mz-ad.mz-ad--top,[data-theme='dark'] .mz-ad.mz-ad--top{background:rgba(210,205,190,.07);border-color:rgba(210,205,190,.3)}",
    "body.dark .mz-aff.mz-aff,[data-theme='dark'] .mz-aff.mz-aff{background:rgba(210,205,190,.07);border-color:rgba(210,205,190,.3)}",
    "body.dark .mz-partner,[data-theme='dark'] .mz-partner{background:rgba(232,89,12,.16);border-color:#FB923C;color:#FFD9BF;box-shadow:0 0 0 2px rgba(251,146,60,.2)}",
    "body.dark .mz-partner a,[data-theme='dark'] .mz-partner a{color:#FFC08A}",
    "@media (max-width:520px){.mz-ad.mz-ad--top{padding:8px 12px}.mz-pickle{padding:11px 12px}.mz-aff.mz-aff{padding:11px 12px}.mz-partner{padding:11px 12px}}",
    /* 유료 리더 끝 블록(.mz-endnote) 안에서는 기존 간격 유지 */
    ".mz-endnote .mz-aff{margin:0 0 12px}",
    ".mz-endnote .mz-partner{margin:0}",
    /* ===== 2026-12-19 최우선 — 어디든 최상단 '노출광고 + 무료 회원'을 크게 · 중간중간에도 같은 2종을 반복 ===== */
    ".mz-pickle-top>.mz-pickle{padding:15px 18px;border:2px solid #5B8FE6;border-radius:14px;background:linear-gradient(180deg,#EDF4FF 0%,#D8E8FF 100%);box-shadow:0 6px 22px rgba(47,111,224,.20)}",
    ".mz-pickle-top>.mz-pickle .mz-pickle__t{font-size:15.5px;font-weight:900;letter-spacing:-.01em;color:#17305C}",
    ".mz-pickle-top>.mz-pickle a.mz-pickle__cta{font-size:14px;padding:8px 20px;box-shadow:0 3px 12px rgba(47,111,224,.30)}",
    "body.dark .mz-pickle-top>.mz-pickle,[data-theme='dark'] .mz-pickle-top>.mz-pickle{background:linear-gradient(180deg,rgba(47,111,224,.32),rgba(47,111,224,.15));border-color:#7FAEF5}",
    "body.dark .mz-pickle-top>.mz-pickle .mz-pickle__t,[data-theme='dark'] .mz-pickle-top>.mz-pickle .mz-pickle__t{color:#DCE8FF}",
    "@media (max-width:520px){.mz-pickle-top>.mz-pickle{padding:12px 13px;gap:7px 10px}.mz-pickle-top>.mz-pickle .mz-pickle__t{font-size:13.5px}.mz-pickle-top>.mz-pickle a.mz-pickle__cta{font-size:13px;padding:7px 14px}}",
    ".mz-pickle-top>.mz-invitebar{padding:15px 18px;border-width:2px;box-shadow:0 6px 22px rgba(14,138,110,.16)}",
    ".mz-pickle-top>.mz-invitebar .mz-invitebar__t{font-size:15.5px;font-weight:900}",
    ".mz-pickle-top>.mz-invitebar button.mz-invitebar__cta{font-size:14px;padding:8px 20px}",
    "@media (max-width:520px){.mz-pickle-top>.mz-invitebar{padding:12px 13px;gap:7px 10px}.mz-pickle-top>.mz-invitebar .mz-invitebar__t{font-size:13.5px}.mz-pickle-top>.mz-invitebar button.mz-invitebar__cta{font-size:13px;padding:7px 14px}}",
    ".mz-midblock{max-width:970px;width:100%;margin:26px auto 8px;box-sizing:border-box}",
    ".mz-midblock--grid{grid-column:1/-1;max-width:none;width:100%;margin:4px 0 2px}",
    ".mz-midblock--product{margin:28px auto 12px}",
    ".mz-midblock__ad.mz-ad.mz-ad--top{max-width:none;width:100%;margin:0 0 10px}",
    ".mz-midblock .mz-pickle,.mz-midblock__ad+.mz-pickle-slot .mz-pickle{max-width:none;width:100%;margin:0;padding:14px 16px;border:2px solid #5B8FE6;border-radius:14px;background:linear-gradient(180deg,#EDF4FF 0%,#D8E8FF 100%);box-shadow:0 6px 22px rgba(47,111,224,.18)}",
    ".mz-midblock .mz-pickle .mz-pickle__t{font-size:15px;font-weight:900;color:#17305C}",
    ".mz-midblock .mz-pickle a.mz-pickle__cta{font-size:13.5px;padding:8px 18px}",
    ".mz-midblock__ad[data-mz-state='collapsed']+.mz-pickle-slot .mz-pickle{margin-top:0}",
    "body.dark .mz-midblock .mz-pickle,[data-theme='dark'] .mz-midblock .mz-pickle{background:linear-gradient(180deg,rgba(47,111,224,.30),rgba(47,111,224,.14));border-color:#7FAEF5}",
    "body.dark .mz-midblock .mz-pickle .mz-pickle__t,[data-theme='dark'] .mz-midblock .mz-pickle .mz-pickle__t{color:#DCE8FF}",
    "@media (max-width:520px){.mz-midblock{margin:20px auto 6px}.mz-midblock .mz-pickle{padding:12px 13px}.mz-midblock .mz-pickle .mz-pickle__t{font-size:13.5px}.mz-midblock .mz-pickle a.mz-pickle__cta{font-size:13px;padding:7px 14px}}",
    /* 잠금 창(모달 · 인라인 게이트) 안 무료 회원 무료 시작 1줄 (KO·EN·JA, ZH 미표시) */
    ".mz-gate__pickle{margin:0 0 10px}",
    ".mz-gate__pickle .mz-pickle{max-width:none;width:100%;margin:0;padding:9px 12px;gap:6px 10px;font-size:12.5px;border-width:1.5px;box-shadow:none}",
    ".mz-gate__pickle .mz-pickle .mz-pickle__t{font-size:12.5px;color:#17305C}",
    ".mz-gate__pickle .mz-pickle a.mz-pickle__cta{font-size:12px;padding:5px 12px}",
    ".mz-gate__pickle .mz-pickle button.mz-pickle__cta{font-size:12px;padding:5px 12px}",
    ".mz-gate__picklehint{margin:5px 0 0;font-size:11.3px;font-weight:700;line-height:1.45;color:#41556B;text-align:center}",
    ".mz-gate-inline .mz-pickle{max-width:none;width:100%;margin:12px 0 0;padding:9px 12px;gap:6px 10px;font-size:12.5px;border-width:1.5px;box-shadow:none}",
    ".mz-gate-inline .mz-pickle .mz-pickle__t{font-size:12.5px;color:#17305C}",
    ".mz-gate-inline .mz-pickle a.mz-pickle__cta{font-size:12px;padding:5px 12px}",
    /* ===== 2026-12-21 UX 대정리 — 무광고 구독(ad_free) 숨김 + 잠금 창·인라인 게이트 3블록(① 무료 열람·보관 ② 광고 없이 보기 ③ 무료 게임 놀이터) ===== */
    "html.mz-adfree .mz-ad,html.mz-adfree .adsbygoogle,html.mz-adfree [data-mz-ad],html.mz-adfree .mz-pickle,html.mz-adfree [data-mz-pickle],html.mz-adfree .mz-pickle-slot,html.mz-adfree .mz-gate__pickleaux,html.mz-adfree .mz-aff,html.mz-adfree [data-mz-aff],html.mz-adfree .mz-partner,html.mz-adfree .mz-midblock,html.mz-adfree .mz-freead,html.mz-adfree .mz-adslot,html.mz-adfree .mz-trialnote,html.mz-adfree .mz-gate-inline,html.mz-adfree .mz-progress,html.mz-adfree [data-mz-preview-ad],html.mz-adfree [data-mz-free-ad],html.mz-adfree .pdp-hero__cta--sub,html.mz-adfree .uxblk--sub,html.mz-adfree #adfree-sub,html.mz-adfree [data-kp-hub-sub],html.mz-adfree .kp-w156-card--sub,html.mz-adfree [data-w156-card='sub'],html.mz-adfree [data-kp-spot],html.mz-adfree .kp-spot-wrap,html.mz-adfree [data-vip-sub],html.mz-adfree .vipstrip:not(.is-vip),html.mz-adfree [data-vip-link],html.mz-adfree .btn--vip,html.mz-adfree [data-allin-sub],html.mz-adfree [data-nyang-sub],html.mz-adfree .mz-sub-hid{display:none !important}",
    ".mz-gate__head{text-align:center;margin:0 0 12px}",
    ".mz-gate__bhead{margin:0 0 8px;font-size:13.5px;font-weight:900;letter-spacing:-.01em;color:#12352C;text-align:left;line-height:1.3}",
    ".mz-gate__block{margin:0 0 10px;padding:11px 11px 12px;border-radius:14px;border:1.5px solid #D9D2C2;background:#FFFDF7;text-align:left}",
    ".mz-gate__block--free{border-color:#10368B;background:linear-gradient(180deg,#F3FBF8 0%,#E6F6EF 100%)}",
    ".mz-gate__block--paid{border-color:#1D4ED8;background:linear-gradient(180deg,#F5F8FF 0%,#EAF1FF 100%)}",
    ".mz-gate__block--paid .mz-gate__bhead{color:#1E3A8A}",
    ".mz-gate__block--play{border-color:#10368B;background:linear-gradient(180deg,#FFFFFF 0%,#EEF3FB 100%)}",
    ".mz-gate__block--play .mz-gate__bhead{color:#10368B}",
    ".mz-gate__block .mz-gate__offer{border-width:1.5px;padding:9px 9px 10px}",
    ".mz-gate__block .mz-gate__offer-t{font-size:14.8px}",
    ".mz-gate__block .mz-gate__offer-s{font-size:11.8px}",
    ".mz-gate__block .mz-gate__invite-btn{font-size:13.5px;padding:11px 9px}",
    ".mz-gate__member{margin:9px 0 0}",
    ".mz-gate__pickleaux{margin:0 0 10px}",
    ".mz-gate a.mz-gate__pass,.mz-gate-inline a.mz-gate__pass{display:flex;align-items:center;justify-content:center;width:100%;box-sizing:border-box;margin:0 0 8px;padding:12px 12px;border-radius:11px;border:1.5px solid #1E40AF;background:linear-gradient(180deg,#2563EB 0%,#1D4ED8 100%);color:#fff !important;font-weight:900;font-size:14px;line-height:1.35;text-decoration:none !important;text-align:center;white-space:normal}",
    ".mz-gate a.mz-gate__pass:hover,.mz-gate-inline a.mz-gate__pass:hover{filter:brightness(1.06)}",
    ".mz-gate a.mz-gate__pass--soon,body.dark .mz-gate a.mz-gate__pass--soon,[data-theme='dark'] .mz-gate a.mz-gate__pass--soon{background:#EEF4FF;color:#1E3A5F !important;border:1.5px dashed #7FA8F0;cursor:default}",
    ".mz-gate__soon{margin:0 0 8px;font-size:11.8px;font-weight:800;line-height:1.4;color:#1E3A5F;text-align:center;word-break:keep-all}",
    ".mz-gate__block--paid .mz-gate__buy{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;box-sizing:border-box;margin:0 0 6px;padding:12px 12px;border-radius:11px;border:1.5px solid #E8590C;background:linear-gradient(180deg,#F97316 0%,#EA580C 100%);color:#fff !important;font-weight:900;font-size:15px;line-height:1.35;text-decoration:none !important;text-align:center}",
    ".mz-gate__block--paid .mz-gate__note{margin:0 0 6px;font-size:11.8px;line-height:1.5;color:#4A4335;text-align:center;word-break:keep-all}",
    ".mz-gate__block--paid .mz-gate__store{display:inline-block;margin:0;font-size:12px;font-weight:700;color:#5B5548;text-decoration:underline}",
    ".mz-gate__play,.mz-gate-inline a.mz-gate__play{display:flex;align-items:center;gap:8px;box-sizing:border-box;width:100%;padding:10px 11px;border-radius:11px;border:1.5px solid #10368B;background:#FFFFFF;text-decoration:none !important;color:#10368B !important}",
    ".mz-gate__play:hover{filter:brightness(.99)}",
    ".mz-gate__play-tx{flex:1 1 auto;min-width:0;display:flex;flex-direction:column}",
    ".mz-gate__play-t,.mz-gate-inline .mz-gate__play-t{display:block;font-size:13px;font-weight:900;line-height:1.35;color:#10368B;letter-spacing:-.01em}",
    ".mz-gate__play-s,.mz-gate-inline .mz-gate__play-s{display:block;font-size:11.5px;font-weight:700;line-height:1.35;color:#334155;margin-top:1px}",
    ".mz-gate__play-go,.mz-gate-inline .mz-gate__play-go{flex:0 0 auto;font-size:11.5px;font-weight:900;color:#FFFFFF;background:linear-gradient(180deg,#F97316 0%,#EA580C 100%);border-radius:999px;padding:6px 9px;white-space:nowrap}",
    ".mz-gate-inline{padding:16px 14px;text-align:left}",
    ".mz-gate-inline__blk{margin:0 0 10px;padding:10px 11px 11px;border-radius:12px;border:1.5px solid #D9D2C2;background:#FFFDF7}",
    ".mz-gate-inline__blk:last-child{margin-bottom:0}",
    ".mz-gate-inline__blk--free{border-color:#10368B;background:#F3FBF8}",
    ".mz-gate-inline__blk--paid{border-color:#1D4ED8;background:#F5F8FF}",
    ".mz-gate-inline__blk--play{border-color:#10368B;background:#FFFFFF}",
    ".mz-gate-inline__blk--paid .mz-gate__bhead{color:#1E3A8A}",
    ".mz-gate-inline__blk--play .mz-gate__bhead{color:#10368B}",
    ".mz-gate-inline .mz-gate__bhead{display:block;margin:0 0 7px;font-size:13px}",
    ".mz-gate-inline button.mz-gate-inline__invite{display:block;width:100%;margin:0;padding:11px 12px;border-radius:11px;border:1.5px solid #E8590C;background:#FFF1DC;color:#7A3410;font:inherit;font-weight:900;font-size:13px;line-height:1.4;cursor:pointer;text-align:left}",
    ".mz-gate-inline__msg,.mz-gate-inline p.mz-gate-inline__msg{margin:6px 0 0;font-size:12.5px;line-height:1.5;color:#4A4335;text-align:center;word-break:keep-all}",
    ".mz-gate-inline .mz-gate__soon{margin:0 0 8px}",
    "body.dark .mz-gate__block,[data-theme='dark'] .mz-gate__block,body.dark .mz-gate-inline__blk,[data-theme='dark'] .mz-gate-inline__blk{background:#1A2230;border-color:#3A4454}",
    "body.dark .mz-gate__bhead,[data-theme='dark'] .mz-gate__bhead{color:#E7F5EF}",
    "body.dark .mz-gate__play,[data-theme='dark'] .mz-gate__play,body.dark .mz-gate-inline a.mz-gate__play,[data-theme='dark'] .mz-gate-inline a.mz-gate__play{background:#0F1B3A;border-color:#5B84E8}",
    "body.dark .mz-gate__play-t,[data-theme='dark'] .mz-gate__play-t{color:#DCE7FF}",
    "body.dark .mz-gate__play-s,[data-theme='dark'] .mz-gate__play-s{color:#9DB4E8}",
    "body.dark .mz-gate__soon,[data-theme='dark'] .mz-gate__soon,body.dark .mz-gate__block--paid .mz-gate__note,[data-theme='dark'] .mz-gate__block--paid .mz-gate__note,body.dark .mz-gate-inline__msg,[data-theme='dark'] .mz-gate-inline__msg{color:#CFE0FF}",
    "body.dark .mz-gate__block--paid .mz-gate__store,[data-theme='dark'] .mz-gate__block--paid .mz-gate__store{color:#CFE0FF}",

    /* 2026-12-23 — 목차(TOC) 무료·유료 경계 🔒 잠금 배지 (미구매·비구독 시 표시 → 해제 시 자동 제거) */
    "a.mz-toc-locked::after{content:\"🔒\";display:inline-block;flex:none;margin-left:.42em;line-height:1;font-size:.95em;font-style:normal;vertical-align:-.05em;text-decoration:none;white-space:nowrap}"
  ].join("");
  function injectCss() {
    if (document.getElementById("mz-css")) return;
    var st = document.createElement("style");
    st.id = "mz-css"; st.textContent = CSS;
    document.head.appendChild(st);
  }

  function insertTopFallback(node) {
    var main = document.querySelector("main");
    if (main) { main.insertBefore(node, main.firstChild); return; }
    var hdr = document.querySelector("header");
    if (hdr && hdr.parentNode) { hdr.parentNode.insertBefore(node, hdr.nextSibling); return; }
    var wrap = document.querySelector(".wrap");
    if (wrap) { wrap.insertBefore(node, wrap.firstChild); return; }
    document.body.insertBefore(node, document.body.firstChild);
  }

  /* ---------- 2. 애드센스 — 상단 슬림 노출 배너 1개 ----------
     페이지 종류마다 노출 자리를 '상단 슬림 1개'로 모은다(하단은 클릭형 추천 도구만).
     · 상품 상세: 구매·체험판 버튼 바로 아래, 설명 본문(.section) 시작 직전
     · 목록(스토어 메인·언어별·무료·샘플·리더 허브): 상단 스트립(.mz-topstrip)
     · 리더(/read/*): 본문 맨 위(상단 바 바로 아래, 첫 화면)
     기존 HTML에 남아 있는 하단 광고 자리(in-article/list-bottom)는 여기서 정리한다. */
  function placeAdSlot() {
    var nodes = [].slice.call(document.querySelectorAll("[data-mz-ad]"));
    var node = null;

    if (C.page === "product") {
      var body = document.querySelector(".pdone__body");
      var firstSec = body ? body.querySelector(".section") : null;
      var heroBox = body ? body.querySelector(".pdp-hero") : null;   /* 2026-12-19: 첫 화면 핵심 액션 박스 */
      node = nodes.shift() || null;
      if (!node) { node = document.createElement("div"); node.setAttribute("data-mz-ad", "top-slim"); }
      nodes.forEach(function (n) { n.parentNode && n.parentNode.removeChild(n); });
      node.setAttribute("data-mz-ad", "top-slim");
      /* 절대 규칙(상단 = 노출형 광고 + 무료 회원)은 그대로 두되, 제목·부제·핵심 읽기/다운로드 버튼(.pdp-hero)보다
         위로는 올리지 않는다 → 히어로 CTA·구매/다운로드 박스 아래, 첫 .section 직전. */
      var adAnchor = null;
      if (firstSec && firstSec.parentNode && (!heroBox || (heroBox.compareDocumentPosition(firstSec) & 4))) adAnchor = firstSec;
      if (!adAnchor && body) {
        var afterCore = body.querySelector(".buybox") || heroBox || body.querySelector(".freedl");
        adAnchor = afterCore ? afterCore.nextSibling : null;
      }
      if (adAnchor && adAnchor.parentNode) adAnchor.parentNode.insertBefore(node, adAnchor);
      else if (body) body.appendChild(node);
      return node;
    }

    if (C.page === "list") {
      nodes.forEach(function (n) {
        var inTop = !!(n.closest && n.closest(".mz-topstrip"));
        if (inTop && !node) { node = n; n.setAttribute("data-mz-ad", "top-slim"); }
        else if (n.parentNode) n.parentNode.removeChild(n);
      });
      if (!node) {
        node = document.createElement("div"); node.setAttribute("data-mz-ad", "top-slim");
        var strip = document.querySelector(".mz-topstrip");
        if (strip) strip.insertBefore(node, strip.firstChild);
        else insertTopFallback(node);
      }
      return node;
    }

    if (C.page === "read") {
      /* 상시 무료 · 무료 미리보기(잠금 전) · 무료 회원 혜택(무료) 리더 = 맨 위에 상단 노출형 1개.
         유료 코드로 무료 보기한 리더(광고 없음)는 상단 광고를 두지 않는다. */
      if (!C.free && isUnlocked()) {
        nodes.forEach(function (n) { n.parentNode && n.parentNode.removeChild(n); });
        return null;
      }
      var fnode = null;
      nodes.forEach(function (n) {
        if (!fnode) { fnode = n; n.setAttribute("data-mz-ad", "top-slim"); }
        else if (n.parentNode) n.parentNode.removeChild(n);
      });
      if (!fnode) { fnode = document.createElement("div"); fnode.setAttribute("data-mz-ad", "top-slim"); }
      var fmain = document.querySelector("main") || document.body;
      fmain.insertBefore(fnode, fmain.firstChild);
      return fnode;
    }

    if (C.page === "tool") {
      /* 도구·체험판 페이지: HTML에 미리 잡아 둔 상단 슬림 자리 1개만 남기고 나머지는 정리.
         자리가 없으면 본문(main) 맨 위(없으면 header 바로 아래)에 만든다. */
      nodes.forEach(function (n) {
        if (!node) { node = n; n.setAttribute("data-mz-ad", "top-slim"); }
        else if (n.parentNode) n.parentNode.removeChild(n);
      });
      if (!node) {
        node = document.createElement("div"); node.setAttribute("data-mz-ad", "top-slim");
        insertTopFallback(node);
      }
      return node;
    }

    if (C.page === "landing" || C.page === "guide") {
      /* 안내 랜딩 /{slug}/ · 실무 가이드 본문 — 자리가 없으면 본문 맨 위에 상단 슬림 배너를 만든다 */
      nodes.forEach(function (n) { if (!node) node = n; else if (n.parentNode) n.parentNode.removeChild(n); });
      if (!node) {
        node = document.createElement("div"); node.setAttribute("data-mz-ad", "top-slim");
        insertTopFallback(node);
      }
      node.setAttribute("data-mz-ad", "top-slim");
      return node;
    }

    /* 그 밖의 페이지(회원 도서관·안내 페이지 등) = 광고 없음 */
    nodes.forEach(function (n) { n.parentNode && n.parentNode.removeChild(n); });
    return null;
  }

  function mountAds() {
    if (isAdFreeOrTrial() || document.querySelector('[data-mz-ad].mz-ad')) return;
    var node = placeAdSlot();
    if (!node) return;
    var cfg = M.adsense || {};
    var client = (cfg.client || "").trim();
    var slots = cfg.slots || {};
    var key = node.getAttribute("data-mz-ad") || "top-slim";
    var slot = (slots[key] || slots["in-article"] || "").trim();

    /* 공개 페이지가 아니거나 게시자 ID·광고 단위가 없으면 자리를 통째로 지운다(빈 박스 0) */
    if (!C.adsAllowed || !/^ca-pub-\d+$/.test(client) || !slot) {
      node.parentNode && node.parentNode.removeChild(node);
      return;
    }
    var slim = key === "top-slim";
    // Reserve the reader frame, label, border and line box together, including during fallback.
    if (slim && C.page === "read") { node.setAttribute('data-mz-reader-slim', '1'); node.style.setProperty('--mzh', '192px'); }
    node.className = (node.className ? node.className + " " : "") + "mz-ad mz-ad--slim mz-ad--top";
    /* 작은 '광고' 라벨 — 광고임을 분명히 하고, 차분한 서브 톤 박스로 본 상품과 구분 */
    var lbl = document.createElement("span");
    lbl.className = "mz-ad__label"; lbl.setAttribute("aria-hidden", "true");
    var lmap = { ko: "광고", en: "ADVERTISEMENT", ja: "広告", zh: "廣告", de: "ANZEIGE", fr: "PUB", es: "ANUNCIO" };
    lbl.textContent = lmap[C.lang] || "AD";
    node.appendChild(lbl);
    displayUnit(node, client, slot, slim ? 'horizontal' : 'auto');
  }


  var PICKLE_HINT_TXT = {
    ko: "무료 회원가입을 마친 뒤 돌아오시면 무료 회원 혜택 5장이 자동 지급됩니다 — 무료 로그인(이메일) 후 지급됩니다.",
    en: "Finish free sign-up, then come back — 5 book passes are added automatically. — free sign-in (email) required; the sign-up window opens if you are not signed in.",
    ja: "無料会員登録を終えて戻ると、無料閲覧5枚が自動付与されます。 — 無料ログイン（メール）後に付与されます。",
    zh: "完成免費註冊後回到本頁，5 張免費閱讀會自動發放。 — 需先免費登入（信箱）後發放。",
    de: "Kostenlose Registrierung abschließen und zurückkehren — 5 Gratis-Buch-Pässe werden automatisch gutgeschrieben. — kostenlose Anmeldung (E-Mail) erforderlich.",
    fr: "Terminez l’inscription gratuite puis revenez — 5 Pass Livre sont ajoutés automatiquement. — connexion gratuite (e-mail) requise.",
    es: "Completa el registro gratuito y vuelve — se añaden 5 pases de libro automáticamente. — se requiere inicio de sesión gratuito (correo)."
  };
  /* W152-BANNER-20261224 (#73855) — 리더·상세 배너 문구 전면 정리:
     제목(l1) · 부제(l2) · 버튼(guest/login) · 각주(REF_ABUSE_NOTE) 4단 구조, 이모지 0, 같은 규칙 문장 중복 0, 7개국 현지화.
     INVITE_SUB_NOTE 는 구버전 호환용(이제 배너에서는 l2 를 그대로 쓴다). */
  var INVITE_SUB_NOTE = {"ko":"내 링크로 친구도 무료 회원가입을 할 수 있어요. 다양한 콘텐츠를 함께 무료로 이용해 보세요. 초대 인원은 제한이 없어요.","en":"Friends can sign up free through your link. Enjoy varied content free together — invite as many friends as you like.","ja":"あなたのリンクから友だちも無料登録できます。多彩なコンテンツを無料で一緒に楽しみましょう。招待人数に上限はありません。","zh":"朋友可以透過您的連結免費註冊。一起多元內容免費使用吧，邀請人數不限。","de":"Freunde können sich über deinen Link kostenlos registrieren. Genießt vielfältige Inhalte gemeinsam gratis – lade so viele Freunde ein, wie du magst.","fr":"Tes amis peuvent s’inscrire gratuitement via ton lien. Profitez ensemble de contenus variés gratuits — invite autant d’amis que tu veux.","es":"Tus amigos pueden registrarse gratis con tu enlace. Disfruta con ellos de contenido variado gratis: invita a todos los amigos que quieras."};









  var REF_ABUSE_NOTE = {
    "ko": "친구가 내 링크로 무료 회원가입을 마치면 함께 다양한 콘텐츠를 무료로 이용할 수 있어요.",
    "en": "When a friend signs up free through your link, you can both enjoy varied content free.",
    "ja": "友だちがあなたのリンクから無料登録を完了すると、一緒に多彩なコンテンツを無料で利用できます。",
    "zh": "朋友透過你的連結完成免費註冊後，你們可以一起多元內容免費使用。",
    "de": "Sobald ein Freund sich über deinen Link kostenlos anmeldet, könnt ihr gemeinsam vielfältige Inhalte gratis nutzen.",
    "fr": "Dès qu’un ami s’inscrit gratuitement via ton lien, vous profitez tous les deux de contenus variés gratuits.",
    "es": "Cuando un amigo se registra gratis con tu enlace, ambos disfrutáis de contenido variado gratis."
  };
  var PICKLE_INVITE_TXT = {
    ko: {
      l1: "친구에게 놀이터 소개하기",
      guest: "이메일 가입하고 초대 링크 받기",
      login: "내 초대 링크 복사하기"
    }
  };
  var EMAIL_INVITE_TXT = {
    ko: { l1: "무료로 초대하기", l2: "내 링크로 친구도 무료 회원가입을 할 수 있어요. 다양한 콘텐츠를 함께 무료로 이용해 보세요. 초대 인원은 제한이 없어요.", guest: "이메일 가입하고 초대 링크 받기", login: "내 초대 링크 복사하기" },
    en: { l1: "Invite for free", l2: "Friends can sign up free through your link. Enjoy varied content free together — invite as many friends as you like.", guest: "Sign up by email & get my invite link", login: "Copy my invite link" },
    ja: { l1: "無料で招待", l2: "あなたのリンクから友だちも無料登録できます。多彩なコンテンツを無料で一緒に楽しみましょう。招待人数に上限はありません。", guest: "メールで登録して招待リンクを受け取る", login: "招待リンクをコピー" },
    zh: { l1: "免費邀請", l2: "朋友可以透過您的連結免費註冊。一起多元內容免費使用吧，邀請人數不限。", guest: "用電子郵件註冊並領取邀請連結", login: "複製我的邀請連結" },
    de: { l1: "Gratis einladen", l2: "Freunde können sich über deinen Link kostenlos registrieren. Genießt vielfältige Inhalte gemeinsam gratis – lade so viele Freunde ein, wie du magst.", guest: "Per E-Mail registrieren & Einladungslink holen", login: "Meinen Einladungslink kopieren" },
    fr: { l1: "Inviter gratuitement", l2: "Tes amis peuvent s’inscrire gratuitement via ton lien. Profitez ensemble de contenus variés gratuits — invite autant d’amis que tu veux.", guest: "S’inscrire par e-mail et recevoir mon lien d’invitation", login: "Copier mon lien d’invitation" },
    es: { l1: "Invitar gratis", l2: "Tus amigos pueden registrarse gratis con tu enlace. Disfruta con ellos de contenido variado gratis: invita a todos los amigos que quieras.", guest: "Regístrate por correo y recibe tu enlace de invitación", login: "Copiar mi enlace de invitación" }
  };  /* W152-BANNER 7개국 */
  function pickleVerifiedRemaining() {
    try {
      if (!memberLoggedIn()) return 0;
      var n = 0;
      try { if (window.KPTicketLedger && typeof window.KPTicketLedger.total === "function") n = Number(window.KPTicketLedger.total()) || 0; } catch (eL) {}
      if (!(n > 0)) return 0;
      return Math.round(n);
    } catch (e) { return 0; }
  }
  function pickleReceived() { return pickleClaimed() && pickleVerifiedRemaining() > 0; }
  function inviteBtnAction(btn, src) {
    btn.addEventListener("click", function (e) {
      if (e && e.preventDefault) e.preventDefault();
      try {
        if (memberLoggedIn() && window.KorenartMember && typeof window.KorenartMember.copyReferralLink === "function") {
          window.KorenartMember.copyReferralLink();
        } else if (window.KorenartMember && typeof window.KorenartMember.openSignup === "function") {
          window.KorenartMember.openSignup({ from: src || "invite" });
        }
      } catch (err) {}
    });
  }
  function pickleInviteBoxFor(remN) {
    /* ko — 실제 보유 중일 때만: 상단 무료 회원 배너를 내리고 '남은 N장' + 스토어 전용 추천 링크 함께 보기 배너로 전환 */
    var b = PICKLE_INVITE_TXT.ko;
    var logged = memberLoggedIn();
    var n = Number(remN) || 0;
    var l1txt = (n > 0) ? b.l1.replace("5장", String(n) + "장") : b.l1;   /* W151-73581-BANNER 실제 남은 장수 */
    var box = text("div", "mz-pickle mz-pickle--invite");
    box.setAttribute("data-mz-pickle", "1");
    box.setAttribute("data-mz-pickle-invite", "1");
    var ttl = text("span", "mz-pickle__t");
    ttl.appendChild(text("span", "mz-pickle__l1", l1txt));
    ttl.appendChild(text("span", "mz-pickle__l2", EMAIL_INVITE_TXT.ko.l2));
    box.appendChild(ttl);
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "mz-pickle__cta";
    btn.setAttribute("data-mz-invite-btn", "1");
    btn.textContent = logged ? b.login : b.guest;
    inviteBtnAction(btn, "pickle-invite");
    box.appendChild(btn);
    /* W152-BANNER — 하단 각주 1줄 (배경 없는 얇은 구분선 아래) */
    var noteKo = text("span", "mz-pickle__note", REF_ABUSE_NOTE.ko);
    noteKo.setAttribute("data-mz-ref-abuse", "1");
    box.appendChild(noteKo);
    return box;
  }
  function emailInviteBoxFor(lang) {
    /* en/ja/zh — 무료 회원 배너 자리 대체: 이메일 무료 1권 + 함께 보기(양쪽 1권) + 글로벌 AI 제휴 슬롯 */
    var b = EMAIL_INVITE_TXT[lang] || EMAIL_INVITE_TXT.en;
    var logged = memberLoggedIn();
    var box = text("div", "mz-invitebar");
    box.setAttribute("data-mz-invitebar", "1");
    box.setAttribute("data-mz-global-ai", "1");
    var ttl = text("span", "mz-invitebar__t");
    ttl.appendChild(text("span", "mz-invitebar__l1", b.l1));
    if (b.l2) ttl.appendChild(text("span", "mz-invitebar__l2", b.l2));
    box.appendChild(ttl);
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "mz-invitebar__cta";
    btn.setAttribute("data-mz-invite-btn", "1");
    btn.textContent = logged ? b.login : b.guest;
    inviteBtnAction(btn, "email-invite");
    box.appendChild(btn);
    try {
      var ga = !/^(ko|en|ja)$/.test(lang) && (M.globalAI && M.globalAI.partners) || [];
      var links = ga.filter(function (p) { return p && p.url && /^https?:\/\//.test(p.url); });
      if (links.length) {
        var wrap = text("span", "mz-invitebar__ai");
        wrap.setAttribute("data-mz-global-ai-links", "1");
        links.forEach(function (p) {
          var a = document.createElement("a");
          a.href = p.url; a.target = "_blank"; a.rel = "noopener sponsored";
          a.textContent = (p.label || "AI") + (p.note ? " · " + p.note : "") + " →";
          wrap.appendChild(a);
        });
        box.appendChild(wrap);
      }
    } catch (e) {}
    /* W152-BANNER — 하단 각주 1줄 (중복 문구 없음 · 배경 없는 얇은 구분선 아래) */
    var noteEl = text("span", "mz-invitebar__note", REF_ABUSE_NOTE[lang] || REF_ABUSE_NOTE.en);
    noteEl.setAttribute("data-mz-ref-abuse", "1");
    box.appendChild(noteEl);
    return box;
  }

  var GLOBAL_AI_OFFER = (M.globalAI && M.globalAI.offer) || M.GLOBAL_AI_OFFER || {};
  /* ── 2026-12-22 해외 승인 제휴 로테이션 (CJ Affiliate: NordVPN 40% · Corel 5~10%) ──
     · 풀: MONETIZE.globalAI.pool[lang] (en/ja/zh/de/fr/es) — 페이지/방문마다 랜덤 1곳(단일 제휴 고정 금지)
     · 클릭한 제휴(id)는 localStorage(korenart_offer_done_v1)에 기록 → 다음 방문엔 미가입 제휴 우선 노출
     · [data-mz-offer-rotate] 버튼 → 같은 언어 풀에서 즉시 다음 제휴로 교체 */
  var OFFER_DONE_KEY = ("korenart_offer_done_v1" + '_' + pageLang());
  var OFFER_DONE_TTL = 60 * 24 * 60 * 60 * 1000;
  var OFFER_MORE_TXT = {
    ko: "다른 미션 보기", en: "Show another offer", ja: "別のミッションを見る", zh: "查看另一個任務",
    de: "Anderes Angebot anzeigen", fr: "Voir une autre offre", es: "Ver otra oferta"
  };
  function offerBaseLang(lang) {
    var s = String(lang || "").toLowerCase();
    if (s.indexOf("zh") === 0) return "zh";
    if (s.indexOf("ja") === 0 || s === "jp") return "ja";
    if (s.indexOf("en") === 0) return "en";
    if (s.indexOf("de") === 0) return "de";
    if (s.indexOf("fr") === 0) return "fr";
    if (s.indexOf("es") === 0) return "es";
    return s || "ko";
  }
  function offerResolveUrl(u) {
    var ids = (M.globalAI && M.globalAI.pid) || {};
    var isGameok = /(^|\.)gameok\.net$/i.test(location.hostname || "");
    var pid = String(isGameok ? (ids.gameok || ids.korenart || "") : (ids.korenart || ""));
    return String(u || "").replace(/\{PID\}/g, pid);
  }
  function offerDoneMap() { try { var o = JSON.parse(lsGet(OFFER_DONE_KEY) || "{}"); return (o && typeof o === "object") ? o : {}; } catch (e) { return {}; } }
  function offerMarkDone(id) { if (!id) return; try { var o = offerDoneMap(); o[id] = Date.now(); lsSet(OFFER_DONE_KEY, JSON.stringify(o)); } catch (e) {} }
  function offerIsDone(id, map) { var t = Number((map || offerDoneMap())[id] || 0); return !!(t && (Date.now() - t) < OFFER_DONE_TTL); }
  function offerPoolFor(lang) {
    if (/^(ko|en|ja)$/.test(lang))return [];    var key = offerBaseLang(lang);
    try {
      var g = window.MONETIZE && window.MONETIZE.globalAI;
      if (!g) return [];
      var arr = (g.pool && g.pool[key]) || null;
      if (!arr || !arr.length) { var one = (g.offer && (g.offer[key] || null)); if (one && one.url) arr = [one]; }
      if (!arr) return [];
      return arr.filter(function (o) { return o && o.url; }).map(function (o) {
        var c = {}; for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) c[k] = o[k];
        c.id = c.id || c.partner || c.name || "offer";
        c.partner = c.partner || c.name || "Partner";
        c.url = offerResolveUrl(c.url);
        return c;
      });
    } catch (e) { return []; }
  }
  function offerPick(lang, rotate) {
    var key = offerBaseLang(lang);
    var pool = offerPoolFor(key);
    if (!pool.length) return null;
    var st = window.__KN_OFFER_PICK = window.__KN_OFFER_PICK || {};
    var cur = st[key] || null;
    var done = offerDoneMap();
    var fresh = pool.filter(function (o) { return !offerIsDone(o.id, done); });
    var list = fresh.length ? fresh : pool;
    var pick = null;
    function same(a, b) { return !!(a && b && (a.id || a.partner) === (b.id || b.partner)); }
    if (rotate) {
      var idx = -1;
      for (var i = 0; i < list.length; i++) if (same(list[i], cur)) { idx = i; break; }
      pick = list[(idx + 1) % list.length];
      if (list.length > 1 && same(pick, cur)) pick = list[(idx + 2) % list.length];
    } else if (cur) {
      for (var j = 0; j < pool.length; j++) if (same(pool[j], cur)) { pick = pool[j]; break; }
    }
    if (!pick) {
      if (list.length === 1) pick = list[0];
      else {
        var cand = list[Math.floor(Math.random() * list.length)], tries = 0;
        while (cur && same(cand, cur) && tries++ < 8) cand = list[Math.floor(Math.random() * list.length)];
        pick = cand;
      }
    }
    st[key] = pick;
    return pick;
  }
  function offerCfg(lang) {
    var w={"ko":{"partner":"무료 회원","sub":"무료 회원가입을 마친 뒤 이 페이지로 돌아오시면 무료 회원 혜택 5장과 모든 게임 무료 보기 7일을 드려요. 계정당 한 번 받을 수 있어요.","cta":"무료 시작","hint":"무료 회원가입을 마친 뒤 이 페이지로 돌아오시면 무료 회원 혜택 5장과 모든 게임 무료 보기 7일을 드려요. 계정당 한 번 받을 수 있어요.","pickle":true},"en":{"partner":"FreeReading AI","sub":"Finish free sign-up, then come back to this page to get 5 book passes and 7 days of unlocked game levels. Once per account. Available in supported regions (US, Singapore, Hong Kong, Japan).","cta":"Start mission","hint":"Finish free sign-up, then come back to this page to get 5 book passes and 7 days of unlocked game levels. Once per account. Available in supported regions (US, Singapore, Hong Kong, Japan).","pickle":true},"ja":{"partner":"ピクル AI","sub":"無料会員登録を終えてこのページに戻ると、無料閲覧5枚と全ゲームのロック解除7日分を差し上げます。各アカウント1回限りです。","cta":"ミッションを始める","hint":"無料会員登録を終えてこのページに戻ると、無料閲覧5枚と全ゲームのロック解除7日分を差し上げます。各アカウント1回限りです。","pickle":true},"zh":{"partner":"合作夥伴","sub":"完成免費註冊後回到此頁面，即可獲得 5 張免費閱讀與所有遊戲解鎖 7 天。每個帳號限領一次。","cta":"開始任務","hint":"完成免費註冊後回到此頁面，即可獲得 5 張免費閱讀與所有遊戲解鎖 7 天。每個帳號限領一次。","pickle":false},"de":{"partner":"Partner","sub":"Schließen Sie die kostenlose Registrierung ab und kehren Sie dann auf diese Seite zurück, um 5 Lesepässe und 7 Tage lang freigeschaltete Spielstufen zu erhalten. Einmal pro Konto.","cta":"Aufgabe starten","hint":"Schließen Sie die kostenlose Registrierung ab und kehren Sie dann auf diese Seite zurück, um 5 Lesepässe und 7 Tage lang freigeschaltete Spielstufen zu erhalten. Einmal pro Konto.","pickle":false},"fr":{"partner":"Partenaire","sub":"Terminez l’inscription gratuite, puis revenez sur cette page pour recevoir 5 lecture gratuite et 7 jours de niveaux de jeu débloqués. Une seule fois par compte.","cta":"Lancer la mission","hint":"Terminez l’inscription gratuite, puis revenez sur cette page pour recevoir 5 lecture gratuite et 7 jours de niveaux de jeu débloqués. Une seule fois par compte.","pickle":false},"es":{"partner":"Colaborador","sub":"Completa el registro gratuito y vuelve a esta página para recibir 5 pases de lectura y 7 días con todos los niveles de juego desbloqueados. Una vez por cuenta.","cta":"Empezar misión","hint":"Completa el registro gratuito y vuelve a esta página para recibir 5 pases de lectura y 7 días con todos los niveles de juego desbloqueados. Una vez por cuenta.","pickle":false}}[lang]; if(!w)return null;var o=w.pickle?{partner:w.partner,url:"https://pickle.com/i/QB4RWFP2K5KR"}:offerPick(lang,false)||GLOBAL_AI_OFFER[lang];if(!o||!o.url)return null;return Object.assign({},w,{lang:lang,id:o.id||o.partner,url:o.url,text:o.partner,partner:o.partner});












  }
  function pickleBoxFor(lang) {
    var cfg = offerCfg(lang);
    /* 2026-12-31 P1-2 — /read/ 상단 배너에서도 ko·en·ja(무료 회원)는 미완료(todo)일 때 AI 미션 카드를 먼저 보여 준다.
       완료(pickleClaimed)면 fillPickleSlot 이 함께 보기 박스로 전환한다. zh·de·fr·es 는 cfg.pickle=false 라 종전과 같이
       현지 제휴 카드(todo) → 함께 보기(done) 이며 무료 회원 문구는 0건 그대로다. */
    if(!cfg)return null;
    var box = text("div", "mz-pickle");
    box.setAttribute("data-mz-pickle", "1");
    if (!cfg.pickle) {
      box.setAttribute("data-mz-global-ai-offer", "1");
      box.setAttribute("data-mz-offer-lang", lang);
    }
    /* 2026-12-20 06:15~06:16 사용자 지정 — 2줄 문구(text = 1줄째 굵게, sub = 2줄째). sub 가 없으면 기존 1줄. */
    var ttl = text("span", "mz-pickle__t");
    ttl.appendChild(text("span", "mz-pickle__l1", cfg.text));
    if (cfg.sub) ttl.appendChild(text("span", "mz-pickle__l2", cfg.sub));
    box.appendChild(ttl);


    var a = document.createElement("a");
    a.className = "mz-pickle__cta";
    a.href = cfg.url;
    a.target = "_blank"; a.rel = "noopener";
    a.setAttribute("data-mz-pickle-link", "1");
    if (!cfg.pickle) { a.setAttribute("data-mz-global-ai", "1"); a.setAttribute("data-mz-offer-lang", lang); a.setAttribute("data-mz-offer-id", cfg.id || ""); }
    a.textContent = cfg.cta;
    box.appendChild(a);
    if (!cfg.pickle && offerPoolFor(lang).length > 1) {
      var more = document.createElement("button");
      more.type = "button"; more.className = "mz-pickle__more";
      more.setAttribute("data-mz-offer-rotate", "1");
      more.setAttribute("data-mz-offer-lang", lang);
      more.textContent = OFFER_MORE_TXT[offerBaseLang(lang)] || OFFER_MORE_TXT.en;
      box.appendChild(more);
    }
    return box;
  }
  function fillPickleSlot(slot, lang) {
    try { if (slot) slot.innerHTML = ''; } catch (e) {}
    return; /* 2027-01-02: 무료 회원 배너 폐지 — 무료 웹 정책 */
    if (!slot) return;
    while (slot.firstChild) slot.removeChild(slot.firstChild);
    /* 2026-12-23 #61518 — 로그인 상태 + AI 미션(5장) 이미 완료 → 이 배너를 통째로 숨긴다(중복 안내 제거, 7개국 공통) */
    if (memberLoggedIn() && pickleReceived()) {
      slot.style.display = "none";
      slot.setAttribute("data-mz-hidden-done", "1");
      return;
    }
    slot.style.display = "";
    slot.removeAttribute("data-mz-hidden-done");
    var box;
    box=(!pickleClaimed() && offerCfg(lang))?(pickleBoxFor(lang)||emailInviteBoxFor(lang)):emailInviteBoxFor(lang);










    if (box) slot.appendChild(box);
  }
  function noticeTextFor(lang) {
    var T = M.trialNotice || {};
    return T[lang] || "";
  }
  function fillNoticeSlot(slot, lang) {
    if (!slot) return;
    while (slot.firstChild) slot.removeChild(slot.firstChild);
    var tx = noticeTextFor(lang);
    if (!tx) return;
    var box = text("div", "mz-trialnote");
    box.setAttribute("data-mz-trialnote", "1");
    box.textContent = "📖 " + tx;
    slot.appendChild(box);
  }
  /* 2026-12-20 04:36 — 40% 제휴 모집은 영어권(en·USD)만 유지. KO·JA·ZH 는 0건 */
  function partnerLink() {
    if (C.lang !== "en") return null;
    var P = M.partner || {};
    var url = (P.urlByLang || {}).en || "https://korenart.kr/store/en/#partner";
    var tx = (P.text || {}).en || "Earn 40% on every Payhip sale — one Payhip partner link covers the whole store";
    var box = text("div", "mz-partner");
    box.setAttribute("data-mz-partner", "1");
    box.innerHTML = '🤝 <a href="' + url + '" rel="noopener">' + tx + ' →</a>';
    return box;
  }

  /* ---------- 2c. 중간 노출광고 + 무료 회원 초대 배너 (2026-12-19 최우선 강화) ----------
     · 스토어 카탈로그: 상품 그리드 중간(카테고리 사이) · 하단 40% 파트너/제휴 묶음 바로 위 · #partner 섹션 바로 위
     · 상품 상세: 본문 중간(목차/상세 표 앞)
     어디서든 40% 파트너보다 '노출 광고 + 무료 회원 초대 배너(KO·EN·JA)'가 먼저·더 크게 보이게 한다. ZH 는 무료 회원 0건(광고 슬롯만). */
  function mountMidAd(host) {
    if (!host) return;
    while (host.firstChild) host.removeChild(host.firstChild);
    host.className = "mz-ad mz-ad--slim mz-ad--top mz-midblock__ad";
    host.setAttribute("data-mz-mid-ad", "1");
    host.removeAttribute("style");
    host.setAttribute("data-mz-state", "loading");
    var cfg = M.adsense || {};
    var client = (cfg.client || "").trim();
    var slots = cfg.slots || {};
    var slot = (slots["top-slim"] || slots["in-article"] || "").trim();
    if (!C.adsAllowed || !/^ca-pub-\d+$/.test(client) || !slot) {
      host.style.display = "none"; host.setAttribute("data-mz-state", "collapsed"); return;
    }
    if (isAdFreeOrTrial()) return;
    var labels = {ko:'광고', en:'Advertisement', ja:'広告', zh:'廣告', de:'Anzeige', fr:'Publicité', es:'Anuncio'};
    host.appendChild(text('span', 'mz-ad__label', labels[C.lang] || labels.en));
    displayUnit(host, client, slot, 'horizontal');
  }
  /* 2026-12-22 — 중복 추천 링크 바 전수 제거: 광고 블록(.mz-adslot)·중간 블록(.mz-midblock)에
     '내 추천 링크 복사하기'(km-refslot)를 따로 꽂지 않는다. 페이지당 추천 카드는 member.fn1.js 의
     단일 독립 카드(#km-share-end, +1장·+10장 혜택 헤드라인 포함) 하나만 둔다(광고 박스와 완전 분리). */
  /* 2026-12-20 05:39 황금 비율 — 중간 본문에는 슬림 AdSense(광고 박스)만.
     무료 회원 파란 배너는 페이지 상단 1개(+ 잠금 창 안내)로 일원화. */
  function makeMidBlock(kind) {
    var box = text("div", "mz-midblock" + (kind ? " mz-midblock--" + kind : ""));
    box.setAttribute("data-mz-midblock", kind || "1");
    var ad = document.createElement("div");
    box.appendChild(ad);
    mountMidAd(ad);
    return box;
  }
  function isStoreCatalogPage() {
    return C.page === "list" && /^\/store(?:\/(?:ko|en|ja|zh|de|fr|es))?\/?(?:index\.html)?$/.test(path);
  }
  /* 스토어 카탈로그 중간(카테고리 사이) — 상품 그리드 안에 노출광고 + 무료 회원 블록을 꽂는다.
     루트 /store/ 는 app.js 가 탭·언어 전환마다 #grid 를 다시 그리므로 MutationObserver 로 다시 꽂는다. */
  function mountCatalogMid() {
    var grid = document.getElementById("catalogGrid") || document.getElementById("grid");
    if (!grid) return;
    function insert() {
      if (grid.querySelector('[data-mz-midblock="grid"]')) return;
      var cards = [].slice.call(grid.children).filter(function (c) { return c.tagName === "A" && c.classList.contains("card"); });
      if (cards.length < 3) return;
      var block = makeMidBlock("grid");
      var anchor = cards[Math.min(cards.length - 1, 11)];   /* 12번째 카드 바로 뒤 = 카테고리 사이 */
      grid.insertBefore(block, anchor.nextSibling);
    }
    insert();
    if (window.MutationObserver && grid.id === "grid") {
      var mo = new MutationObserver(function () { if (!grid.querySelector('[data-mz-midblock="grid"]')) insert(); });
      mo.observe(grid, { childList: true });
    }
  }
  /* 하단 40% 파트너 묶음(.mz-affwrap = 하단 추천 도구 + 40% 파트너 링크) 바로 위 · #partner 섹션 바로 위 */
  function mountPrePartner() {
    var partner = document.getElementById("partner");
    var affwrap = document.querySelector("main .mz-affwrap") || document.querySelector(".mz-affwrap");
    function before(el, kind) {
      if (!el || !el.parentNode) return;
      if (document.querySelector('[data-mz-midblock="' + kind + '"]')) return;
      el.parentNode.insertBefore(makeMidBlock(kind), el);
    }
    if (affwrap && partner) {
      /* 문서에서 먼저 나오는 쪽(하단 파트너 묶음) 바로 위에 꽂는다 — 40% 파트너보다 노출광고·무료 회원이 먼저 보이게 */
      var affFirst = !!(affwrap.compareDocumentPosition(partner) & 4);   /* DOCUMENT_POSITION_FOLLOWING */
      if (affFirst) before(affwrap, "preaff");
      else before(partner, "prepartner");
      return;
    }
    if (affwrap) { before(affwrap, "preaff"); return; }
    if (partner) before(partner, "prepartner");
  }
  /* 상품 상세 — 본문 중간(목차/상세 표 앞)에 노출광고 + 무료 회원 초대 배너 */
  function mountProductMid() {
    if (bookMidAPI()) { bindBookMids(); return; }
    if (document.querySelector('[data-mz-midblock="product"]')) return;
    var body = document.querySelector(".pdone__body");
    if (!body) return;
    var secs = [].slice.call(body.querySelectorAll(".section"));
    if (!secs.length) return;
    var anchor = null;
    for (var i = 0; i < secs.length; i++) {
      if (secs[i].querySelector("table.t, table.n")) { anchor = secs[i]; break; }   /* 목차/상세 표가 있는 섹션 앞 */
    }
    if (!anchor) anchor = secs[Math.min(1, secs.length - 1)];
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(makeMidBlock("product"), anchor);
  }
  function mountMidBlocks() {
    if (isAdFreeOrTrial()) return;
    if (isStoreCatalogPage()) {
      if (!document.querySelector('script[src*="kp-valid-ad.js"]')) mountCatalogMid();
      mountPrePartner();
      return;
    }
    if (C.page === "product") { mountProductMid(); return; }
  }
  /* 유료 코드 해독(광고 없음 리더) — 미리보기 때 맨 위에 얹은 노출광고·무료 회원 초대 배너를 거둔다 */
  function retractReaderTopAds() {
    if (C.page !== "read" || C.free) return;
    [].forEach.call(document.querySelectorAll('[data-mz-ad="top-slim"], [data-mz-pickle-top="1"]'), function (el) {
      el.parentNode && el.parentNode.removeChild(el);
    });
  }
  function isTrialPath() {
    var p = path;
    try { p = decodeURIComponent(path); } catch (e) {}
    if (/\/trial\.html$/i.test(p)) return true;
    if (/\/trial\/(?:index\.html)?$/i.test(p)) return true;
    if (p.indexOf("/store/trial/") === 0) return true;
    if (/(?:trial|무료체험|無料体験|体験版|체험판|おためし|미리보기)[^\/]*\.html$/i.test(p)) return true;
    return false;
  }
  function isFreeIndex() { return /^\/store\/free\/(?:index\.html)?$/.test(path); }

  /* 상단: 노출형 광고 바로 밑에 무료 회원 초대 배너, 그 아래에 무료 체험 안내(해당 페이지)
     2026-12-19 최우선 지시 — 'read && !free' 예외 제거: 무료 미리보기 만화·전자책 리더 맨 위에도
     (1화/본문 시작 직전) 노출 광고 + 무료 회원 초대 배너를 제일 먼저 크게 띄운다. 유료 해독(광고 없음)만 제외. */
  function mountPickleTop() {
    return; /* 2027-01-02: 무료 회원 초대 배너 완전 비활성화 (무료 웹 정책) */
    if (isAdFreeOrTrial()) return;
    if (C.page === "other" || C.page === "members") return;
    if (C.page === "read") return;   /* #121980 — 리더 상단 초대·미션 카드 비노출 */
    if (!C.adsAllowed) return;
    if (C.page === "read" && !C.free && isUnlocked()) return;   /* 유료 해독 = 광고 없음 */
    /* 2026-12-23 §7 — 상품 상세는 상단 미션 박스(#km-uxhub) 1회만: mz-pickle 중복 제거 */
    if (C.page === "product" && document.getElementById("km-uxhub")) return;
    /* 다시 불릴 때(회원 무료 회원 혜택 해제 등) 이전 상단 무료 회원 슬롯은 정리해 중복을 막는다 */
    [].forEach.call(document.querySelectorAll('[data-mz-pickle-top="1"]'), function (s) { s.parentNode && s.parentNode.removeChild(s); });
    var ad = document.querySelector('[data-mz-ad="top-slim"]');
    var strip = document.querySelector(".mz-topstrip");

    var pSlot = document.createElement("div");
    pSlot.className = "mz-pickle-slot mz-pickle-top";
    pSlot.setAttribute("data-mz-pickle-slot", "1");
    pSlot.setAttribute("data-mz-pickle-top", "1");
    /* 목록 페이지: 광고와 같은 .wrap(같은 폭) 안에 바로 붙여 넣어 두 카드를 한 장처럼 맞춘다.
       광고 자리가 없거나(승인 전 접힘·제거) 접혀도 무료 회원 배너는 페이지 맨 위에 반드시 남는다. */
    if (strip && (!ad || strip.contains(ad))) strip.appendChild(pSlot);
    else if (ad && ad.parentNode) ad.parentNode.insertBefore(pSlot, ad.nextSibling);
    else if (C.page === "product" && document.querySelector(".pdone__body .section")) {
      /* 2026-12-19: 상품 상세에서 광고 자리가 없어도 무료 회원 배너를 제목·히어로 위로 올리지 않는다 — 첫 .section 직전 */
      var psec = document.querySelector(".pdone__body .section");
      psec.parentNode.insertBefore(pSlot, psec);
    }
    else insertTopFallback(pSlot);
    fillPickleSlot(pSlot, pageLang());
    syncPicklePair(pSlot);

    if (isTrialPath() || isFreeIndex()) {
      var nSlot = document.createElement("div");
      nSlot.className = "mz-notice-slot"; nSlot.setAttribute("data-mz-notice-slot", "1");
      pSlot.parentNode.insertBefore(nSlot, pSlot.nextSibling);
      fillNoticeSlot(nSlot, pageLang());
    }
  }
  /* 루트 스토어·무료 페이지의 언어 전환(html lang 변경)에 맞춰 무료 회원·안내 문구를 다시 칠한다.
     ZH로 바뀌면 무료 회원 배너를 DOM에서 완전히 제거한다. */
  function syncPicklePair(slot) {
    var prev = slot && slot.previousElementSibling;
    if (prev && prev.classList && prev.classList.contains("mz-ad")) {
      prev.classList.toggle("mz-ad--paired", !!slot.firstChild);
    }
  }
  function syncLangSlots() {
    if (paidDisplay()) return;
    var l = pageLang();
    [].forEach.call(document.querySelectorAll("[data-mz-pickle-slot]"), function (s) { fillPickleSlot(s, l); syncPicklePair(s); });
    [].forEach.call(document.querySelectorAll("[data-mz-notice-slot]"), function (s) { fillNoticeSlot(s, l); });
    /* ZH 로 바뀌면 무료 회원 배너는 DOM 에서 완전히 빠지고(위 fillPickleSlot), 중간 광고 라벨 언어도 바꾼다 */
    var lmap = { ko: "광고", en: "ADVERTISEMENT", ja: "広告", zh: "廣告", de: "ANZEIGE", fr: "PUB", es: "ANUNCIO" };
    [].forEach.call(document.querySelectorAll("[data-mz-mid-ad] .mz-ad__label"), function (el) { el.textContent = lmap[l] || "AD"; });
    if (C.lang !== l) {
      C.lang = l;
      var oldBar = document.querySelector(".mz-share");
      if (oldBar && oldBar.parentNode) oldBar.parentNode.removeChild(oldBar);
      mountShare();
    }
  }
  function watchLang() {
    if (!window.MutationObserver) return;
    new MutationObserver(syncLangSlots).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  }

  /* ---------- 3. 주제별 도구 카드 ---------- */
  function topicOf(slug) {
    var rules = M.topics || [];
    for (var i = 0; i < rules.length; i++) {
      var r = rules[i];
      if (!r || !r.re) return r && r.topic;
      try { if (new RegExp(r.re).test(slug)) return r.topic; } catch (e) {}
    }
    return "business";
  }

  var KP_GOLDBOX_URL = "https://link.coupang.com/a/jKxwapcFpc";
  var KP_GOLDBOX_LABEL = "쿠팡 오늘의 특가(골드박스)";
  function isGoldbox(u) { return u === KP_GOLDBOX_URL; }
  function buildLinks(topic) {
    var lang = C.lang;
    var items = ((M.tools || {})[lang] || {})[topic] || [];
    var out = [];
    var cAf = ((M.coupang || {}).afId || "").trim();
    var usTag = ((M.amazon || {}).usTag || "").trim();
    var jpTag = ((M.amazon || {}).jpTag || "").trim();
    var ukTag = ((M.amazon || {}).ukTag || "").trim();
    var deTag = ((M.amazon || {}).deTag || "").trim();
    var frTag = ((M.amazon || {}).frTag || "").trim();
    var esTag = ((M.amazon || {}).esTag || "").trim();


    if (lang === "zh") return [];
    if (lang === "ko") {
      return (items && items.length) ? [{ label: KP_GOLDBOX_LABEL, url: KP_GOLDBOX_URL, paid: true, store: KP_GOLDBOX_LABEL, goldbox: true }] : [];
    }

    items.forEach(function (it) {
      if (!it || !it.q) return;
      var url, paid = false, store, ukUrl = null;
      if (lang === "de" && deTag) {
        url = "https://www.amazon.de/s?language=de_DE&k=" + encodeURIComponent(it.q) + "&tag=" + encodeURIComponent(deTag);
        paid = true; store = "Amazon.de";
      } else if (lang === "fr" && frTag) {
        url = "https://www.amazon.fr/s?language=fr_FR&k=" + encodeURIComponent(it.q) + "&tag=" + encodeURIComponent(frTag);
        paid = true; store = "Amazon.fr";
      } else if (lang === "es" && esTag) {
        url = "https://www.amazon.es/s?language=es_ES&k=" + encodeURIComponent(it.q) + "&tag=" + encodeURIComponent(esTag);
        paid = true; store = "Amazon.es";
      } else if (lang === "ja" && jpTag) {
        /* 일본어 페이지: 미국 amazon.com 대신 일본 amazon.co.jp + 일본어 검색어 + tag=korenart-22 */
        url = "https://www.amazon.co.jp/s?language=ja_JP&k=" + encodeURIComponent(it.q);
        url += "&tag=" + encodeURIComponent(jpTag); paid = true;
        store = "Amazon.co.jp";
      } else {
        /* 영어·중문(그리고 jpTag 미설정 시 일본어): 글로벌 Amazon.com + usTag(solobiztools-20) */
        url = "https://www.amazon.com/s?k=" + encodeURIComponent(it.q);
        if (usTag) { url += "&tag=" + encodeURIComponent(usTag); paid = true; }
        store = "Amazon.com";
        /* 영어 페이지: 영국 독자용 보조 링크 1개(같은 검색어 → amazon.co.uk + tag=korenart-21)를 함께 답니다 */
        if (lang === "en" && ukTag) {
          ukUrl = "https://www.amazon.co.uk/s?k=" + encodeURIComponent(it.q) + "&tag=" + encodeURIComponent(ukTag);
        }
      }
      out.push({ label: it.label, url: url, paid: paid, store: store, ukUrl: ukUrl });
    });
    return out;
  }
  function buildReferrals(topic) {
    var out = [];
    var groups = [];
    if (C.lang === "en") groups.push((((M.saas || {})[topic]) || []).concat(((M.saas || {}).all) || []));
    if (C.lang === "ja") groups.push(M.jpTools || []);
    if (C.lang === "ko" || C.lang === "zh") groups.push([]);
    groups.forEach(function (list) {
      (list || []).forEach(function (r) {
        if (r && r.url && /^https?:\/\//.test(r.url)) out.push(r);
      });
    });
    return out;
  }
  function readerBenefit() {
    var card=document.querySelector('[data-reader-benefit]');
    if (!card) return;
    card.hidden=true;
    try {
      if (isAdFree() || isPaidReader() || document.documentElement.matches('.mz-adfree,.kpv15-paid')) return;
      card.hidden=false;
    } catch (e) { card.hidden=true; }
  }
  if (document.readyState==='loading') document.addEventListener('DOMContentLoaded',readerBenefit);
  else setTimeout(readerBenefit,0);
  ['km:member','km:reader-unlocked'].forEach(function(type){ document.addEventListener(type,readerBenefit); });
  window.addEventListener('storage',readerBenefit);
  window.addEventListener('pageshow',readerBenefit);
  function isPaidReader() {
    return isUnlocked();
  }
  function appendMainEnd(node) {
    var host = document.querySelector("main") || document.querySelector(".wrap") || document.body;
    var foot = null;
    for (var i = 0; i < host.children.length; i++) if (host.children[i].tagName === "FOOTER") { foot = host.children[i]; break; }
    if (foot) host.insertBefore(node, foot); else host.appendChild(node);
  }
  function mountAff() {
    if (isAdFreeOrTrial()) { if (isAdFree()) [].slice.call(document.querySelectorAll("[data-mz-aff],.mz-aff")).forEach(rmNode); return; }
    var nodes = [].slice.call(document.querySelectorAll("[data-mz-aff]"));
    var canAff = C.affAllowed && (C.page === "read" || C.page === "list" || C.page === "tool" || C.page === "landing" || C.page === "guide" || C.page === "product");
    /* 리더(/read/*)에 하단 추천 도구 자리가 아직 없으면 본문 맨 끝(마지막 장 끝)에 만든다 */
    if (C.page === "read" && !nodes.length) {
      var nn = document.createElement("div");
      nn.setAttribute("data-mz-aff", "auto");
      var secs = document.querySelectorAll("main section.page, main section.sec, main section.ch");
      var lastSec = secs.length ? secs[secs.length - 1] : null;
      if (lastSec) lastSec.appendChild(nn);
      else {
        var rhost = document.querySelector("main") || document.querySelector(".wrap") || document.body;
        var rfoot = null;
        for (var ri = 0; ri < rhost.children.length; ri++) if (rhost.children[ri].tagName === "FOOTER") { rfoot = rhost.children[ri]; break; }
        if (rfoot) rhost.insertBefore(nn, rfoot); else rhost.appendChild(nn);
      }
      nodes = [nn];
    }
    /* 그 밖의 페이지(랜딩·가이드·레거시 도구 등)에 자리가 없으면 본문 끝에 만든다 */
    if (!nodes.length && canAff) {
      var an = document.createElement("div");
      an.setAttribute("data-mz-aff", "auto");
      appendMainEnd(an);
      nodes = [an];
    }
    if (!nodes.length) return;
    if (!C.affAllowed || (!C.slug && !C.topic)) {
      nodes.forEach(function (n) { n.parentNode && n.parentNode.removeChild(n); });
      return;
    }
    var topic = C.topic || topicOf(C.slug);
    var links = buildLinks(topic);
    /* 도구·체험판 페이지: 추천 도구를 항상 4링크로 — 주제 링크가 모자라면 범용(default)으로 채운다.
       한국어=쿠팡(AF2713959)만, 그 외 언어=Amazon(solobiztools-20)만 (buildLinks가 언어별로 결정). */
    if (C.lang !== "zh" && (C.page === "tool" || C.page === "landing" || C.page === "guide" || C.page === "read") && links.length < 4) {
      var seenUrl = {};
      links.forEach(function (l) { seenUrl[l.url] = 1; });
      buildLinks("default").forEach(function (l) {
        if (links.length < 4 && !seenUrl[l.url]) { seenUrl[l.url] = 1; links.push(l); }
      });
    }
    var refs = buildReferrals(topic);
    if (!links.length && !refs.length) {
      nodes.forEach(function (n) { n.parentNode && n.parentNode.removeChild(n); });
      return;
    }

    var heads = {
      ko: "이 자료와 함께 쓰면 좋은 도구",
      en: "Tools that go with this",
      ja: "この資料と一緒に使う道具",
      zh: "配套實用工具",
      de: "Nützliche Tools dazu",
      fr: "Outils utiles à utiliser avec ce guide",
      es: "Herramientas útiles para acompañar esta guía"
    };
    var headsList = {
      ko: "함께 쓰면 좋은 실용 도구",
      en: "Handy tools that go with our kits",
      ja: "一緒に使うと便利な道具",
      zh: "配套實用工具",
      de: "Nützliche Alltagstools",
      fr: "Des outils pratiques à emporter",
      es: "Herramientas prácticas que complementan tu kit"
    };
    var badges = { ko: "추천", en: "PICK", ja: "おすすめ", zh: "推薦", de: "TIPP", fr: "TOP", es: "TOP" };
    var notes = {
      ko: "쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.",
      en: "As an Amazon Associate we earn from qualifying purchases. (Amazon.com · Amazon.co.uk)",
      ja: "※ Amazonのアソシエイトとして、KORENART PRESSは適格販売により収入を得ています。",
      zh: "作為 Amazon Associates 成員，我們會從符合條件的購買中獲得佣金。",
      de: "Als Amazon-Partner verdienen wir an qualifizierten Verkäufen. (Amazon.de)",
      fr: "En tant que Partenaire Amazon, nous réalisons un bénéfice sur les achats remplissant les conditions requises. (Amazon.fr)",
      es: "Como Afiliado de Amazon, obtengo ingresos por las compras adscritas que cumplen los requisitos aplicables. (Amazon.es)"
    };
    var refWord = { ko: "추천 툴", en: "tool", ja: "ツール", zh: "工具", de: "Tool", fr: "outil", es: "herramienta" };

    nodes.forEach(function (node) {
      var isTop = node.getAttribute("data-mz-aff") === "top";   /* (예전) 목록 상단 1줄 바 */
      /* 목록 페이지에 예전 상단 자리가 남아 있으면 맨 아래로 내린다 — 상단에는 노출형만 */
      if (isTop && C.page === "list") {
        var lhost = document.querySelector("main") || document.querySelector(".wrap") || document.body;
        if (node.parentNode !== lhost) lhost.appendChild(node);
      }
      var payCount = 0;
      var cls = "mz-aff" + (isTop && C.page !== "list" ? " mz-aff--top" : "") + (C.page === "list" ? " mz-aff--bottom" : "");
      var wrap = text("div", cls);
      var head = C.page === "list" ? (headsList[C.lang] || headsList.ko) : (heads[C.lang] || heads.ko);
      wrap.appendChild(text("p", "mz-aff__h",
        '<span class="mz-aff__badge">' + (badges[C.lang] || badges.ko) + "</span> " + head));

      var row = text("span", "mz-aff__row");
      function addLink(label, url, paid, store, goldbox) {
        var a = document.createElement("a");
        a.href = url; a.target = "_blank"; a.rel = paid ? "noopener sponsored" : "noopener";
        a.className = "mz-aff__cta";
        a.textContent = label + " ↗";
        if (store) a.title = store;
        if (goldbox || isGoldbox(url)) a.setAttribute("data-goldbox", "1");
        if (paid) payCount++;
        row.appendChild(a);
      }
      links.forEach(function (l) { addLink(l.label, l.url, l.paid, l.store, l.goldbox); });
      /* 영어 페이지: 영국 독자용 보조 링크 1개 — amazon.co.uk + tag=korenart-21 */
      if (C.lang === "en") {
        var ukHref = null;
        for (var ui = 0; ui < links.length; ui++) { if (links[ui].ukUrl) { ukHref = links[ui].ukUrl; break; } }
        if (ukHref) {
          var ua = document.createElement("a");
          ua.href = ukHref; ua.target = "_blank"; ua.rel = "noopener sponsored";
          ua.className = "mz-aff__cta mz-aff__cta--uk";
          ua.textContent = "🇬🇧 UK readers: Amazon.co.uk ↗";
          ua.title = "Amazon.co.uk (UK)";
          payCount++;
          row.appendChild(ua);
        }
      }
      refs.forEach(function (r) {
        addLink((r.label || "Tool") + " (" + (refWord[C.lang] || "tool") + ")", r.url, true, "");
      });
      wrap.appendChild(row);
      if (payCount) {
        wrap.appendChild(text("span", "mz-aff__note", notes[C.lang] || notes.ko));
      }

      if (C.page === "read" && !C.free) {
        /* 유료 웹 리더: 맨 마지막 부록/끝 한 곳에만 — 추천 도구(구매형 제휴) + 무료 회원 초대(KO·EN·JA) + 40% 파트너 안내(ZH 0건) */
        var end = text("div", "mz-endnote");
        end.setAttribute("data-mz-endnote", "1");
        end.appendChild(wrap);
        if (!isUnlocked()) {


        }
        var plEnd = partnerLink();
        if (plEnd) end.appendChild(plEnd);
        node.parentNode.replaceChild(end, node);
      } else {
        node.parentNode.replaceChild(wrap, node);
        /* 40% 파트너 모집 링크 — 하단 제휴 광고 바로 아래, 같은 폭·같은 양식으로 딱 붙임 (ZH 절대 규칙: 0건) */
        var pl = partnerLink();
        if (pl) {
          wrap.classList.add("mz-aff--pair");
          pl.classList.add("mz-partner--pair");
          if (wrap.parentNode) wrap.parentNode.insertBefore(pl, wrap.nextSibling);
        }
      }
    });
  }

  /* ============================================================
     4. 국민 앱 공유 바 (나라별)
     ============================================================ */

  function shareChoices(lang,book){
    var channel=lang==='ko'?['kakao','카카오톡']:lang==='ja'||lang==='zh'?['line','LINE']:['wa','WhatsApp'];
    var labels={
      ko:['문자','책 주소 복사','링크 복사'],en:['SMS','Copy book link','Copy link'],
      ja:['SMS','本のリンクをコピー','リンクをコピー'],zh:['簡訊','複製書籍連結','複製連結'],
      de:['SMS','Buchlink kopieren','Link kopieren'],fr:['SMS','Copier le lien du livre','Copier le lien'],
      es:['SMS','Copiar enlace del libro','Copiar enlace']
    }[lang];
    return [channel,['x','X'],['sms',labels[0]],['copy',labels[book?1:2]]];
  }
  var TOOL_SHARE_LEAD = {
    ko: "💡 내 결과·이 도구가 도움이 됐다면 공유하기",
    en: "💡 Share your result or this tool",
    ja: "💡 結果・このツールをシェア",
    zh: "💡 分享結果或這個工具",
    de: "💡 Ergebnis oder Tool teilen",
    fr: "💡 Partagez votre résultat ou cet outil",
    es: "💡 Comparte tu resultado o esta herramienta"
  };
  var TOOL_SHARE_PREFIX = {
    ko: "무료 도구 해봤어요: ",
    en: "Try this free tool: ",
    ja: "この無料ツール、試してみて: ",
    zh: "推薦這個免費工具: ",
    de: "Dieses kostenlose Tool ausprobiert: ",
    fr: "J'ai testé cet outil gratuit : ",
    es: "He probado esta herramienta gratis: "
  };
  /* 2026-12-20 04:50 — 일반 공유 바를 '추천(초대) 링크'로 오해하지 않게 '책 주소 복사' 문구로 명확히 */
  var SHARE_TOAST = {
    ko: { copy: "책 주소를 복사했어요", share: "책 주소를 복사했어요 — 카카오톡에 붙여넣으세요" },
    en: { copy: "Book link copied", share: "Book link copied — paste it into a chat" },
    ja: { copy: "本のURLをコピーしました", share: "本のURLをコピーしました — LINEに貼り付けてください" },
    zh: { copy: "已複製書籍連結", share: "已複製書籍連結 — 貼到 LINE 即可" },
    de: { copy: "Buch-Link kopiert", share: "Buch-Link kopiert — in einen Chat einfügen" },
    fr: { copy: "Lien du livre copié", share: "Lien du livre copié — collez-le dans un chat" },
    es: { copy: "Enlace del libro copiado", share: "Enlace del libro copiado — pégalo en un chat" }
  };
  var TOOL_TOAST = {
    ko: { copy: "링크를 복사했어요", share: "링크를 복사했어요 — 카카오톡에 붙여넣으세요" },
    en: { copy: "Link copied", share: "Link copied — paste it into a chat" },
    ja: { copy: "URLをコピーしました", share: "URLをコピーしました — LINEに貼り付けてください" },
    zh: { copy: "已複製連結", share: "已複製連結 — 貼到 LINE 即可" },
    de: { copy: "Link kopiert", share: "Link kopiert — in einen Chat einfügen" },
    fr: { copy: "Lien copié", share: "Lien copié — collez-le dans un chat" },
    es: { copy: "Enlace copiado", share: "Enlace copiado — pégalo en un chat" }
  };
  function shareLang() {
    /* W152-01 (#31) — de/fr/es 상품상세 108종·117페이지에서 ko 로 폴백해 한국어 공유 바·'맨 위로'가 뜨던 버그 */
    var l = C.lang;
    return (l === "ko" || l === "en" || l === "ja" || l === "zh" || l === "de" || l === "fr" || l === "es") ? l : "ko";
  }
  /* 2026-12-24 Wave 7 — ③ 무료 게임 놀이터 블록은 7개국 모두 현지어 단일언어(#31) */
  function uiLang7() {
    var dl = (document.documentElement.getAttribute("lang") || "").toLowerCase();
    var m7 = dl.match(/^(de|fr|es)/);
    if (m7) return m7[1];
    return shareLang();
  }
  function canonicalUrl() {
    var l = document.querySelector('link[rel="canonical"]');
    var u = (l && l.href) ? l.href : location.href;
    return String(u).split("#")[0].split("?")[0];
  }
  function shareTitle() {
    var og = document.querySelector('meta[property="og:title"]');
    var t = (og && og.content) || document.title || "";
    return String(t).replace(/\s+/g, " ").trim().slice(0, 130);
  }
  function shareHref(kind, textLine, url, title) {
    switch (kind) {
      case "x": return "https://twitter.com/intent/tweet?text=" + enc(textLine) + "&url=" + enc(url);
      case "sms": return "sms:?body="+enc(textLine+" "+url);
      case "fb": return "https://www.facebook.com/sharer/sharer.php?u=" + enc(url);
      case "reddit": return "https://www.reddit.com/submit?url=" + enc(url) + "&title=" + enc(title);
      case "wa": return "https://wa.me/?text=" + enc(textLine + " " + url);
      case "line": return "https://line.me/R/share?text=" + enc(textLine + " " + url);
    }
    return url;
  }
  function doNativeShare(title, textLine, url, lang, tst) {
    var tt = tst || SHARE_TOAST;
    if (navigator.share) {
      try {
        navigator.share({ title: title, text: textLine, url: url }).catch(function () {});
        return;
      } catch (e) {}
    }
    /* PC 등 미지원 → 주소/문구 복사 토스트 */
    copyText(textLine + "\n" + url, function () {
      toast((tt[lang] || tt.ko).share);
    });
  }
  function memberLoggedIn() {
    try { return !!(window.KorenartMember && typeof window.KorenartMember.getState === "function" && window.KorenartMember.getState().loggedIn); } catch (e) { return false; }
  }

  function publicShareUrl(){
    var url=new URL(canonicalUrl(),location.href);
    var base='https://korenart.kr'+(url.hostname==='korenart.kr'?url.pathname:location.pathname);
    try{
      var state=window.KorenartMember?.getState?.();
      var m=state?(state.loggedIn?state.member:null):(kpRwToken()?JSON.parse(lsGet('korenart_member_v1')||'null'):null);
      var ref=String(m?.referral_code||'').trim().toUpperCase();
      if(/^[A-Z0-9-]{4,20}$/.test(ref)&&ref!=='FRIEND')return base+'?ref='+encodeURIComponent(ref);
    }catch(_){}
    return base;
  }
  function shareMode() {
    if (C.page === "product" || C.page === "read") return "page";
    if (C.page === "tool") return "tool";
    if (isFreeIndex()) return "free";
    return "";
  }
  function findToolShareAnchor() {
    var cands = ["#result", ".res", "#summary", ".summary", ".result", ".resultbox", ".scorecard", "#score", ".score"];
    for (var i = 0; i < cands.length; i++) {
      var el = null;
      try { el = document.querySelector(cands[i]); } catch (e) {}
      if (el && el.parentNode) return el;
    }
    return null;
  }
  function mountShare() {
    var mode = shareMode();
    try{var incoming=(new URLSearchParams(location.search).get("ref")||"").trim().toUpperCase();if(mode && /^[A-Z0-9-]{4,20}$/.test(incoming)&&incoming!=="FRIEND"&&!kpRwToken())localStorage.setItem("korenart_ref_v1",JSON.stringify({code:incoming,at:Date.now()}));}catch(_){}
    if (!mode) return;
    if (document.querySelector(".mz-share")) return;
    var lang = shareLang();
    var isPage = mode === "page" || /^\/read\/[^/]+\/trial\.html$/.test(location.pathname);
    var defs = shareChoices(lang,isPage);
    var title = shareTitle();
    var textLine = isPage ? (title + " · KORENART PRESS")
                          : ((TOOL_SHARE_PREFIX[lang] || TOOL_SHARE_PREFIX.ko) + title + " · KORENART PRESS");
    var bar = document.createElement("div");
    bar.className = "mz-share" + (isPage ? "" : " mz-share--tool");
    bar.setAttribute("role", "group");
    bar.setAttribute("aria-label", isPage
      ? (lang === "ko" ? "공유" : lang === "ja" ? "シェア" : lang === "zh" ? "分享" : lang === "de" ? "Teilen" : lang === "fr" ? "Partager" : lang === "es" ? "Compartir" : "Share")
      : (lang === "ko" ? "내 결과·이 도구 공유하기" : lang === "ja" ? "結果・ツールをシェア" : lang === "zh" ? "分享結果或工具" : lang === "de" ? "Ergebnis oder Tool teilen" : lang === "fr" ? "Partager le résultat ou l’outil" : lang === "es" ? "Compartir resultado o herramienta" : "Share your result or this tool"));
    if (!isPage) {
      var lead = document.createElement("span");
      lead.className = "mz-share__lead";
      lead.textContent = TOOL_SHARE_LEAD[lang] || TOOL_SHARE_LEAD.ko;
      bar.appendChild(lead);
    }

    defs.forEach(function (d) {
      var kind = d[0], label = d[1];
      var el;
      if (kind === "share" || kind === "copy" || kind === "kakao") {
        el = document.createElement("button");
        el.type = "button";
        el.addEventListener("click", function () {
          var tt = isPage ? SHARE_TOAST : TOOL_TOAST;
          var url=publicShareUrl();
          if (kind === "copy") {

            copyText(url, function () { toast((tt[lang] || tt.ko).copy); });
          }
          else doNativeShare(title, textLine, url, lang, tt);
        });
      } else {
        el = document.createElement("a");
        function updateLink(){el.href=shareHref(kind,textLine,publicShareUrl(),title);}
        updateLink();
        ["focus","pointerdown","click","contextmenu"].forEach(function(ev){el.addEventListener(ev,updateLink);});
        el.target = "_blank";
        el.rel = "noopener nofollow";
      }
      el.className = "mz-share__btn mz-share__btn--" + kind;
      el.textContent = label;
      if (kind === "x") el.setAttribute("aria-label", "X (Twitter)");
      if (kind === "kakao") el.setAttribute("aria-label", "카카오톡으로 공유 (공유 시트 또는 문구·링크 복사)");
      bar.appendChild(el);
    });

    if (C.page === "product") {
      var bb = document.querySelector(".buybox") || document.querySelector(".pdp-hero");
      if (bb && bb.parentNode) bb.parentNode.insertBefore(bar, bb.nextSibling);
      else (document.querySelector(".wrap") || document.body).insertBefore(bar, (document.querySelector(".wrap") || document.body).firstChild);
    } else if (C.page === "read") {
      var host = document.querySelector("main") || document.querySelector(".wrap") || document.querySelector(".container") || document.body;
      var fsec = host.querySelector("section, article");
      if (fsec && fsec.parentNode === host) host.insertBefore(bar, fsec);
      else host.insertBefore(bar, host.firstChild);
    } else if (mode === "tool") {
      /* 도구·체험판: 결과 상자 바로 아래가 가장 자연스럽다. 없으면 하단 추천 도구 위. */
      var anchor = findToolShareAnchor();
      if (anchor && anchor.parentNode) {
        anchor.parentNode.insertBefore(bar, anchor.nextSibling);
      } else {
        var aff = document.querySelector('[data-mz-aff="auto"]');
        if (aff && aff.parentNode) aff.parentNode.insertBefore(bar, aff);
        else {
          var hostT = document.querySelector("main") || document.querySelector(".wrap") || document.body;
          hostT.appendChild(bar);
        }
      }
    } else {
      /* /store/free/ 무료 목록 — 히어로 아래에 한 줄 */
      var hero = document.querySelector("header.hero") || document.querySelector(".hero");
      if (hero && hero.parentNode) hero.parentNode.insertBefore(bar, hero.nextSibling);
      else {
        var hostF = document.querySelector("main") || document.querySelector(".wrap") || document.body;
        hostF.insertBefore(bar, hostF.firstChild);
      }
    }
  }

  /* ============================================================
     5. 웹 바로보기 무료 미리보기 잠금(일반 30% · 웹툰 40%) + 상단 진행 바 + 결제 CTA
     ============================================================ */
  var PASS_URL = "https://whop.com/solobiz-tools/all-83-titles-annual-pass";
  var GROBLE_URL = "";   /* 한국어 무광고 월간 구독 — 2026-12-28 그로블 철수: 비움. 한국 PG(토스·KCP·포트원) 승인 시 monetize-config.js adFree.ko.url 한 곳에 URL */
  var POLAR_URL = "https://buy.polar.sh/polar_cl_6jAmt1eT2QlJoNCVTv3pDW6QeST0rcAgorGG61ed4GH";   /* 해외(EN·JA·ZH) 무광고 월간 구독 — Polar (USD $2.20 / JPY ¥360 · Apple Pay·Google Pay·카드) */
  /* 무광고 구독 URL — monetize-config.js 의 adFree[lang].url 우선, 없으면 위 기본값.
     한국(ko)은 URL 이 비어 있으면 "" 를 돌려주고, 호출부가 '결제창 심사 준비 중'(mailto help@korenart.kr) 상태를 그립니다. */
  /* 2026-12-31 P1-3 — 사이트 언어 → Polar 체크아웃 ?locale= 값(zh 는 zh-TW). ko 는 국내 PG 라 대상 아님. */
  var POLAR_LOCALE = { en: "en", ja: "ja", zh: "zh-TW", de: "de", fr: "fr", es: "es" };
  /* 2026-12-31 P1-3 — 결제창 언어를 사이트 언어와 맞춘다: Polar 링크에 ?locale= 부착(이미 있으면 그대로). */
  function adFreeLocaleUrl(url, lang) {
    var loc = POLAR_LOCALE[lang];
    if (!url || !loc) return url;
    if (/[?&]locale=/.test(url)) return url;
    return url + (url.indexOf("?") >= 0 ? "&" : "?") + "locale=" + loc;
  }
  function adFreeUrl(lang) {
    var A = (M && M.adFree) || {};
    var c = A[lang];
    if (c && typeof c.url === "string" && /^https:\/\//.test(c.url)) return adFreeLocaleUrl(c.url, lang);
    if (lang === "ko") return GROBLE_URL;
    return adFreeLocaleUrl(POLAR_URL, lang);
  }
  var CHECKOUT = null;
  var GATE = { active: false, unlocked: false, modalOpen: false, total: 0, limit: 0,
               observer: null, panelObserver: null, afterClose: null, onUnlock: null, initY: 0 };
  var MZ_READY = false;   /* monetize 초기화 완료 여부 (회원 무료 회원 혜택 해제가 먼저 도착할 수 있다) */

  var GATE_TXT = {
    "ko": {
      "badge": "🔒 무료로 보세요!",
      "title": "계속 무료로 보는 방법이 있어요",
      "sub": "전체 본문·도표·체크리스트·도구 웹 바로보기 1회 결제 · 추가 결제 없음",
      "buy": "이 책만 구매하기",
      "note": "💎 책 구매 시 광고 없음 · 1회 결제 · 추가 결제 없음 (결제 이메일에서도 언제든 다시 열기)",
      "pass": "💎 광고 없이 깔끔하게 보기 — 월 ₩2,900 구독하기",
      "passSoon": "",
      "store": "상품 상세 보기",
      "unlockLabel": "이미 구매하셨나요?",
      "placeholder": "구매 코드 입력 (예: KORENART2027)",
      "confirm": "확인",
      "err": "코드를 확인해 주세요.",
      "close": "닫기",
      "ok": "잠금이 해제되었어요 — 전체 내용을 볼 수 있습니다."
    },
    "en": {
      "badge": "🔒 Read it free!",
      "title": "There is a way to keep reading free",
      "sub": "The full book, charts, checklists and tools in the web reader — yours to keep",
      "buy": "Buy this book",
      "note": "💎 Ad-free when you buy · Full book, charts, checklists and tools in the web reader — keep (reopen anytime from your receipt email)",
      "pass": "💎 Ad-free monthly — $2.20/mo · Apple Pay · Google Pay",
      "passSoon": "",
      "store": "View product page",
      "unlockLabel": "Already purchased?",
      "placeholder": "Enter your code (e.g. KORENART2027)",
      "confirm": "Unlock",
      "err": "Please check your code.",
      "close": "Close",
      "ok": "Unlocked — the full content is now available."
    },
    "ja": {
      "badge": "🔒 無料で読めます！",
      "title": "続きも無料で読める方法があります",
      "sub": "本編・図解・チェックリスト・ツールをWeb上で読めます",
      "buy": "この本を購入",
      "note": "💎 購入すると広告なし · 本編・図解・チェックリスト・ツールをWebですぐ読んで永久所蔵（購入メールからも再閲覧可）",
      "pass": "💎 広告なしの月額サブスク（¥360/月）— Apple Pay・Google Pay",
      "passSoon": "",
      "store": "商品ページを見る",
      "unlockLabel": "すでに購入済みですか？",
      "placeholder": "購入コードを入力（例: KORENART2027）",
      "confirm": "確認",
      "err": "コードをご確認ください。",
      "close": "閉じる",
      "ok": "ロックを解除しました — 全文を閲覧できます。"
    },
    "zh": {
      "badge": "🔒 免費閱讀！",
      "title": "還有免費繼續閱讀的方法",
      "sub": "完整正文・圖表・檢查表・工具 網頁直接讀",
      "buy": "購買這本書",
      "note": "💎 購買享全程無廣告 · 完整正文・圖表・檢查表・工具網頁直接讀（可隨時從確認信再開啟）",
      "pass": "💎 無廣告月費訂閱（NT$80/月）— Apple Pay・Google Pay",
      "passSoon": "",
      "store": "查看商品頁面",
      "unlockLabel": "已經購買過了？",
      "placeholder": "輸入購買代碼（例如 KORENART2027）",
      "confirm": "確認",
      "err": "請確認代碼。",
      "close": "關閉",
      "ok": "已解鎖 — 可以閱讀完整內容了。"
    },
    "de": {
      "badge": "🔒 Kostenlos lesen!",
      "title": "Es gibt einen Weg, kostenlos weiterzulesen",
      "sub": "Ganzer Text, Grafiken, Checklisten und Tools direkt im Web lesen – einmalige Zahlung, keine weiteren Kosten",
      "buy": "Dieses Buch kaufen",
      "note": "💎 Werbefrei beim Kauf · einmalige Zahlung · keine Folgekosten (jederzeit über die Kauf-E-Mail erneut öffnen)",
      "pass": "💎 Werbefrei lesen – 2,10 €/Monat abonnieren",
      "passSoon": "",
      "store": "Produktseite ansehen",
      "unlockLabel": "Schon gekauft?",
      "placeholder": "Kaufcode eingeben (z. B. KORENART2027)",
      "confirm": "Entsperren",
      "err": "Bitte prüfen Sie Ihren Code.",
      "close": "Schließen",
      "ok": "Freigeschaltet – Sie können jetzt den gesamten Inhalt lesen."
    },
    "fr": {
      "badge": "🔒 À lire gratuitement !",
      "title": "Il y a un moyen de continuer à lire gratuitement",
      "sub": "Tout le livre, les graphiques, les listes et les outils à lire directement sur le web – paiement unique, sans frais supplémentaires",
      "buy": "Acheter ce livre",
      "note": "💎 Sans publicité à l’achat · paiement unique · sans frais supplémentaires (à rouvrir à tout moment depuis l’e-mail d’achat)",
      "pass": "💎 Lire sans pub – s’abonner à 2,10 €/mois",
      "passSoon": "",
      "store": "Voir la page du produit",
      "unlockLabel": "Déjà acheté ?",
      "placeholder": "Saisissez votre code d’achat (ex. : KORENART2027)",
      "confirm": "Débloquer",
      "err": "Veuillez vérifier votre code.",
      "close": "Fermer",
      "ok": "Débloqué – vous pouvez maintenant lire tout le contenu."
    },
    "es": {
      "badge": "🔒 ¡Léalo gratis!",
      "title": "Hay una forma de seguir leyendo gratis",
      "sub": "Todo el texto, gráficos, listas y herramientas para leer directo en la web – pago único, sin cargos adicionales",
      "buy": "Comprar este libro",
      "note": "💎 Sin anuncios al comprar · pago único · sin cargos adicionales (vuelve a abrirlo cuando quieras desde el correo de compra)",
      "pass": "💎 Leer sin anuncios – suscribirse por 2,10 €/mes",
      "passSoon": "",
      "store": "Ver la página del producto",
      "unlockLabel": "¿Ya lo compraste?",
      "placeholder": "Escribe tu código de compra (p. ej.: KORENART2027)",
      "confirm": "Desbloquear",
      "err": "Revisa tu código, por favor.",
      "close": "Cerrar",
      "ok": "Desbloqueado – ya puedes leer todo el contenido."
    }
  };

  /* ① 무료 열람·보관 — 잠금 창·잠금 경계의 무료 블록 문구 (4개국 현지어, 2026-12-21 정리) */
  var GATE_INVITE_TXT={"ko":{"head":"게임의 모든 무료 보기","aux":"함께 보기","mailT":"무료 이메일 로그인","mailS":"무료 이메일 로그인","mailBtn":"무료 이메일 로그인","friendT":"함께 보기","friendS":"내 링크로 친구도 무료 회원가입을 할 수 있어요. 다양한 콘텐츠를 함께 무료로 이용해 보세요. 초대 인원은 제한이 없어요.","guest":"무료 이메일 로그인","inline":"내 링크로 친구도 무료 회원가입을 할 수 있어요. 다양한 콘텐츠를 함께 무료로 이용해 보세요. 초대 인원은 제한이 없어요."},"en":{"head":"Unlock all game levels","aux":"Invite friends","mailT":"Sign in free with email","mailS":"Sign in free with email","mailBtn":"Sign in free with email","friendT":"Invite friends","friendS":"Friends can sign up free through your link. Enjoy varied content free together — invite as many friends as you like.","guest":"Sign in free with email","inline":"Friends can sign up free through your link. Enjoy varied content free together — invite as many friends as you like."},"ja":{"head":"全ゲームの全難易度を解放","aux":"友だちを招待","mailT":"メールで無料ログイン","mailS":"メールで無料ログイン","mailBtn":"メールで無料ログイン","friendT":"友だちを招待","friendS":"あなたのリンクから友だちも無料登録できます。多彩なコンテンツを無料で一緒に楽しみましょう。招待人数に上限はありません。","guest":"メールで無料ログイン","inline":"あなたのリンクから友だちも無料登録できます。多彩なコンテンツを無料で一緒に楽しみましょう。招待人数に上限はありません。"},"zh":{"head":"解鎖所有遊戲的全部難度","aux":"邀請朋友","mailT":"使用電子郵件免費登入","mailS":"使用電子郵件免費登入","mailBtn":"使用電子郵件免費登入","friendT":"邀請朋友","friendS":"朋友可以透過您的連結免費註冊。一起多元內容免費使用吧，邀請人數不限。","guest":"使用電子郵件免費登入","inline":"朋友可以透過您的連結免費註冊。一起多元內容免費使用吧，邀請人數不限。"},"de":{"head":"Alle Spielstufen freischalten","aux":"Freunde einladen","mailT":"Kostenlos per E-Mail anmelden","mailS":"Kostenlos per E-Mail anmelden","mailBtn":"Kostenlos per E-Mail anmelden","friendT":"Freunde einladen","friendS":"Freunde können sich über deinen Link kostenlos registrieren. Genießt vielfältige Inhalte gemeinsam gratis – lade so viele Freunde ein, wie du magst.","guest":"Kostenlos per E-Mail anmelden","inline":"Freunde können sich über deinen Link kostenlos registrieren. Genießt vielfältige Inhalte gemeinsam gratis – lade so viele Freunde ein, wie du magst."},"fr":{"head":"Débloquer tous les niveaux de jeu","aux":"Inviter des amis","mailT":"Connexion gratuite par e-mail","mailS":"Connexion gratuite par e-mail","mailBtn":"Connexion gratuite par e-mail","friendT":"Inviter des amis","friendS":"Tes amis peuvent s’inscrire gratuitement via ton lien. Profitez ensemble de contenus variés gratuits — invite autant d’amis que tu veux.","guest":"Connexion gratuite par e-mail","inline":"Tes amis peuvent s’inscrire gratuitement via ton lien. Profitez ensemble de contenus variés gratuits — invite autant d’amis que tu veux."},"es":{"head":"Desbloquea todos los niveles de juego","aux":"Invita a tus amigos","mailT":"Inicia sesión gratis con tu correo","mailS":"Inicia sesión gratis con tu correo","mailBtn":"Inicia sesión gratis con tu correo","friendT":"Invita a tus amigos","friendS":"Tus amigos pueden registrarse gratis con tu enlace. Disfruta con ellos de contenido variado gratis: invita a todos los amigos que quieras.","guest":"Inicia sesión gratis con tu correo","inline":"Tus amigos pueden registrarse gratis con tu enlace. Disfruta con ellos de contenido variado gratis: invita a todos los amigos que quieras."}};














































  /* ② 광고 없이 보기 — 단건 구매가 아직 없을 때의 준비 중 안내 */
  var GATE_PAY_TXT = {
    "ko": {
      "sep": "② 광고·바로 보기",
      "pending": "상품 상세에서 구매 방법을 확인하세요"
    },
    "en": {
      "sep": "② Ad-free reading",
      "pending": "See the product page for purchase options"
    },
    "ja": {
      "sep": "② 広告なしで読む",
      "pending": "商品ページで購入方法をご確認ください"
    },
    "zh": {
      "sep": "② 無廣告閱讀",
      "pending": "請至商品頁查看購買方式"
    },
    "de": {
      "sep": "② Ohne Werbung lesen",
      "pending": "Kaufmöglichkeiten auf der Produktseite"
    },
    "fr": {
      "sep": "② Lecture sans publicité",
      "pending": "Voir les options d’achat sur la page du produit"
    },
    "es": {
      "sep": "② Leer sin anuncios",
      "pending": "Consulta las opciones de compra en la página del producto"
    }
  };

  /* ③ 무료 게임 놀이터 — ③ 블록 머리말·버튼 문구 (7개국 단일언어 · #31/#40) 2026-12-24 Wave 7: GAMEOK 명칭 제거 · 남색/흰색/오렌지 톤 */
  var GATE_BLOCK_TXT = {
    ko: { free: "🎁 무료 무료 회원 혜택 받는 방법 — ① AI 미션 먼저!", paid: "② 광고·바로 보기" },

    en: { free: "🎁 How to get free book passes — start with ① the partner mission", paid: "② Ad-free reading" },

    ja: { free: "🎁 無料無料閲覧の受け取り方 — まず① パートナーミッション", paid: "② 広告なしで読む" },

    zh: { free: "🎁 獲得免費免費閱讀的方法 — 先完成 ① 合作夥伴任務", paid: "② 無廣告閱讀" },

    de: { free: "🎁 So bekommst du Gratis-Lesepässe — zuerst ① die Partner-Mission", paid: "② Ohne Werbung lesen" },

    fr: { free: "🎁 Comment obtenir des passes de lecture gratuites — commencez par ① la mission partenaire", paid: "② Lecture sans publicité" },

    es: { free: "🎁 Cómo conseguir pases de lectura gratis — empieza por ① la misión de socio", paid: "② Leer sin anuncios" }

  };

  function isUnlocked() { return !!(GATE && GATE.paidReader && GATE.unlocked && readerAccount && readerSession() === readerAccount); }
  function normalizeLang(l) {
    l = String(l || "").toLowerCase();
    if (l.indexOf("ko") === 0 || l === "kr") return "ko";
    if (l.indexOf("en") === 0) return "en";
    if (l.indexOf("ja") === 0) return "ja";
    if (l.indexOf("zh") === 0) return "zh";
    if (l.indexOf("de") === 0) return "de";
    if (l.indexOf("fr") === 0) return "fr";
    if (l.indexOf("es") === 0) return "es";
    return "ko";
  }

  function loadCheckout(cb) {
    if (CHECKOUT) { cb && cb(); return; }
    try {
      var xhr = new XMLHttpRequest();
      xhr.open("GET", "/assets/data/checkout-links.json?v=20261223u1", true);
      xhr.onload = function () {
        try { if (xhr.status >= 200 && xhr.status < 300) CHECKOUT = JSON.parse(xhr.responseText); } catch (e) {}
        cb && cb();
      };
      xhr.onerror = function () { cb && cb(); };
      xhr.send();
    } catch (e) { cb && cb(); }
  }

  /* 리더 페이지의 상품 정보(LD+JSON offers + checkout-links.json) */
  function productInfo() {
    var info = { slug: C.slug, lang: normalizeLang(C.lang), url: null, store: null, price: "" };
    if (CHECKOUT && CHECKOUT.reads && CHECKOUT.reads[C.slug]) {
      var r = CHECKOUT.reads[C.slug];
      info.slug = r.slug || info.slug;
      info.lang = normalizeLang(r.lang || info.lang);
      info.url = r.url || null;
      info.store = r.store || null;
      info.price = r.price || "";
      return info;
    }
    /* JSON-LD offers 에서 상품 URL·가격 추출 */
    var blocks = [].slice.call(document.querySelectorAll('script[type="application/ld+json"]'));
    for (var i = 0; i < blocks.length; i++) {
      try {
        var d = JSON.parse(blocks[i].textContent || "{}");
        var offs = d && d.offers;
        if (!offs) continue;
        var arr = Object.prototype.toString.call(offs) === "[object Array]" ? offs : [offs];
        for (var j = 0; j < arr.length; j++) {
          var o = arr[j] || {};
          var u = o.url || "";
          var m = String(u).match(/\/store\/p\/(ko|en|ja|zh|de|fr|es)\/([a-z0-9-]+)\.html/);
          if (m) { info.lang = m[1]; info.slug = m[2]; info.store = u; }
          if (o.price != null && !info.price) {
            var cur = o.priceCurrency || "";
            var n = Number(o.price);
            if (cur === "KRW") info.price = "₩" + (isFinite(n) ? n.toLocaleString("ko-KR") : o.price);
            else if (cur === "USD") info.price = "US$" + String(o.price).replace(/\.00$/, "");
            else if (cur === "JPY") info.price = "¥" + (isFinite(n) ? n.toLocaleString("ja-JP") : o.price);
          }
        }
      } catch (e) {}
    }
    if (CHECKOUT && CHECKOUT.links && CHECKOUT.links[info.slug]) {
      var lk = CHECKOUT.links[info.slug];
      info.url = lk[info.lang] || null;
    }
    if (!info.store) {
      var base = (CHECKOUT && CHECKOUT.mains) ? CHECKOUT.mains : {};
      info.store = "/store/p/" + info.lang + "/" + info.slug + ".html";
      if (!info.url) info.url = base[info.lang] || (info.lang === "ko" ? "https://litt.ly/solobiztools" : "https://payhip.com/KorenartTools");
    }
    return info;
  }


  function gateOfferTxt(lang){var cfg=offerCfg(lang);if(!cfg)return null;var t={"ko":{"btn":"무료 시작","wait":"무료 회원가입을 마친 뒤 이 페이지로 돌아오시면 무료 회원 혜택 5장과 모든 게임 무료 보기 7일을 드려요. 계정당 한 번 받을 수 있어요.","early":"무료 회원가입을 마친 뒤 이 페이지로 돌아오시면 무료 회원 혜택 5장과 모든 게임 무료 보기 7일을 드려요. 계정당 한 번 받을 수 있어요.","ok":"보상을 받았어요"},"en":{"btn":"Start mission","wait":"Finish free sign-up, then come back to this page to get 5 book passes and 7 days of unlocked game levels. Once per account. Available in supported regions (US, Singapore, Hong Kong, Japan).","early":"Finish free sign-up, then come back to this page to get 5 book passes and 7 days of unlocked game levels. Once per account. Available in supported regions (US, Singapore, Hong Kong, Japan).","ok":"Reward received"},"ja":{"btn":"ミッションを始める","wait":"無料会員登録を終えてこのページに戻ると、無料閲覧5枚と全ゲームのロック解除7日分を差し上げます。各アカウント1回限りです。","early":"無料会員登録を終えてこのページに戻ると、無料閲覧5枚と全ゲームのロック解除7日分を差し上げます。各アカウント1回限りです。","ok":"特典を受け取りました"},"zh":{"btn":"開始任務","wait":"完成免費註冊後回到此頁面，即可獲得 5 張免費閱讀與所有遊戲解鎖 7 天。每個帳號限領一次。","early":"完成免費註冊後回到此頁面，即可獲得 5 張免費閱讀與所有遊戲解鎖 7 天。每個帳號限領一次。","ok":"已領取獎勵"},"de":{"btn":"Aufgabe starten","wait":"Schließen Sie die kostenlose Registrierung ab und kehren Sie dann auf diese Seite zurück, um 5 Lesepässe und 7 Tage lang freigeschaltete Spielstufen zu erhalten. Einmal pro Konto.","early":"Schließen Sie die kostenlose Registrierung ab und kehren Sie dann auf diese Seite zurück, um 5 Lesepässe und 7 Tage lang freigeschaltete Spielstufen zu erhalten. Einmal pro Konto.","ok":"Belohnung erhalten"},"fr":{"btn":"Lancer la mission","wait":"Terminez l’inscription gratuite, puis revenez sur cette page pour recevoir 5 lecture gratuite et 7 jours de niveaux de jeu débloqués. Une seule fois par compte.","early":"Terminez l’inscription gratuite, puis revenez sur cette page pour recevoir 5 lecture gratuite et 7 jours de niveaux de jeu débloqués. Une seule fois par compte.","ok":"Récompense reçue"},"es":{"btn":"Empezar misión","wait":"Completa el registro gratuito y vuelve a esta página para recibir 5 pases de lectura y 7 días con todos los niveles de juego desbloqueados. Una vez por cuenta.","early":"Completa el registro gratuito y vuelve a esta página para recibir 5 pases de lectura y 7 días con todos los niveles de juego desbloqueados. Una vez por cuenta.","ok":"Premio recibido"}}[lang];t.btn=cfg.partner+" · "+t.btn;t.early=KP_EARLY_RETURN_TXT[lang];return t;}

















































  window.kpHandlesReadingRewards = true;
  var PICKLE_GATE = { pending: false, hiddenAt: 0, mode: "" };
  var KP_RW_API = 'https://korenart-reviews-api.korenart2030.workers.dev/api';
  var KP_MISSION_PENDING_KEY = ('korenart_ai_mission_pending_v2' + '_' + pageLang());
  var KP_MISSION_WAIT_MS = 21500;   /* 내부 대기 기준 — 화면에 숫자 노출 금지(G31) */
  var KP_MISSION_RETRY_CAP = 5;
  var kpMissionBusy = false, kpMissionRetryN = 0, kpMissionRetryTimer = 0, kpMissionNotifyAt = 0;
  function kpRwToken() { try { return localStorage.getItem('korenart_member_token_v1') || ''; } catch (e) { return ''; } }
  function kpRwPost(path, payload, opts) {
    var tk = kpRwToken();
    if (!tk) return Promise.resolve(null);
    var body = Object.assign({}, payload || {});
    var init = { method: 'POST', redirect: 'error', cache: 'no-store', headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + tk }, body: JSON.stringify(body) };
    if (opts && opts.keepalive) { try { init.keepalive = true; } catch (e0) {} }
    return fetch(KP_RW_API + path, init)
      .then(function (r) { return r.json().catch(function () { return null; }).then(function (j) { if (!j || typeof j !== 'object') j = {}; j.__status = r.status; return kpRwToken() === tk ? j : null; }); })
      .catch(function () { return null; });
  }
  function pickleClaimed() {
    var ledger = window.KPTicketLedger;
    var status = ledger && ledger.gameStatus && ledger.gameStatus();
    return !!(status && status.pickle_bonus && status.pickle_bonus.granted === true);
  }
  function pickleAuxMsgEl() { return document.querySelector("#mz-gate-pickle-aux .mz-gate__pickleaux-msg"); }
  function setPickleAuxMsg(txt, cls) {
    var el = pickleAuxMsgEl();
    if (!el) return;
    el.textContent = txt || "";
    el.className = "mz-gate__pickleaux-msg" + (cls ? " " + cls : "");
  }
  /* 2026-12-20 05:30 — 아직 무료 회원 5권을 받지 않았는지(미수령) */

  function refreshMemberUI() {
    try {
      if (window.KorenartMember && typeof window.KorenartMember.refreshNav === "function") window.KorenartMember.refreshNav();
    } catch (e) {}
    try { document.dispatchEvent(new CustomEvent("km:member")); } catch (e) {}
  }
  function missionLogin() {
    var hub = window.KORENART_MASTER_FRAME, member = window.KorenartMember;
    if (hub && hub.openAuth) hub.openAuth('login');
    else if (member && member.openSignup) member.openSignup();
    else location.assign('/store/member/' + (shareLang() === 'ko' ? '' : shareLang() + '/'));
  }
  function kpMissionEarlyTxt(lang) {
    try { return KP_EARLY_RETURN_TXT[lang] || KP_EARLY_RETURN_TXT.ko; } catch (e) { return ''; }
  }
  function kpMissionPending() {
    var raw = '';
    try { raw = sessionStorage.getItem(KP_MISSION_PENDING_KEY) || localStorage.getItem(KP_MISSION_PENDING_KEY) || ''; } catch (e) {}
    if (!raw) { try { raw = localStorage.getItem(KP_MISSION_PENDING_KEY) || ''; } catch (e1) {} }
    if (!raw) return null;
    try { var o = JSON.parse(raw); return (o && typeof o === 'object') ? o : null; } catch (e2) { return null; }
  }
  function kpMissionSave(o) {
    var raw = JSON.stringify(o);
    try { localStorage.setItem(KP_MISSION_PENDING_KEY, raw); } catch (e) {}
    try { sessionStorage.setItem(KP_MISSION_PENDING_KEY, raw); } catch (e1) {}
  }
  function kpMissionClear() {
    try { localStorage.removeItem(KP_MISSION_PENDING_KEY); } catch (e) {}
    try { sessionStorage.removeItem(KP_MISSION_PENDING_KEY); } catch (e1) {}
    try { localStorage.removeItem('korenart_ai_move_pending_v1'); } catch (e2) {}
  }
  function kpMissionNotify(txt, cls, mode) {
    if (mode === 'gate') { var el = pickleAuxMsgEl(); if (el) { setPickleAuxMsg(txt, cls || ''); return; } }
    try { toast(txt); } catch (e) {}
  }
  function kpMissionDone(j, wasGranted, o) {
    kpMissionClear();
    clearTimeout(kpMissionRetryTimer); kpMissionRetryTimer = 0; kpMissionRetryN = 0; kpMissionBusy = false;
    PICKLE_GATE.pending = false; PICKLE_GATE.hiddenAt = 0;
    var lang = (o && o.lang) || pageLang();
    var pt = gateOfferTxt(lang);
    var p = (window.KPTicketLedger && window.KPTicketLedger.refresh) ? window.KPTicketLedger.refresh() : null;
    function after() {
      try { refreshMemberUI(); } catch (e) {}
      try { syncLangSlots(); } catch (e1) {}
      try { if (document.getElementById('mz-gate')) fillGateDom(); } catch (e2) {}
    }
    if (p && typeof p.then === 'function') p.then(after, after); else after();
    if (wasGranted && pt) kpMissionNotify(pt.ok, 'is-ok', o && o.mode);
  }
  function kpMissionRearm(o) {
    if (kpMissionRetryN >= KP_MISSION_RETRY_CAP) return;
    kpMissionRetryN++;
    var now = Date.now();
    o.startedAt = now; o.at = now; o.started = false;
    kpMissionSave(o);
    kpRwPost('/reward/mission_event', {action:'start', source:'ai_mission', lang: o.lang || pageLang()}, {keepalive:true}).then(function (j) {
      if (!j) return;
      if (j.ok === true && j.already === true) { kpMissionDone(j, false, o); return; }
      if (j.ok === true && j.started === true) { var cur = kpMissionPending(); if (cur && Number(cur.startedAt) === now) { cur.started = true; kpMissionSave(cur); } return; }
      if (j.__status === 401) kpMissionClear();
    }).catch(function () {});
    clearTimeout(kpMissionRetryTimer);
    kpMissionRetryTimer = setTimeout(function () { try { kpMissionSettle(true); } catch (e) {} }, KP_MISSION_WAIT_MS);
  }
  function kpMissionSettle(force) {
    if (kpMissionBusy || document.visibilityState === 'hidden') return;
    var o = kpMissionPending(), tk = kpRwToken();
    if (!o || !tk) return;
    if (!o.lang) o.lang = pageLang();
    if (Date.now() - Number(o.at || o.startedAt || 0) > 24 * 60 * 60 * 1000) { kpMissionClear(); return; }
    if (force !== true && kpMissionNotifyAt && Date.now() - kpMissionNotifyAt < 1500) return;
    kpMissionBusy = true;
    kpRwPost('/reward/mission_event', {action:'return', source:'ai_mission', lang: o.lang}, {keepalive:true}).then(function (j) {
      kpMissionBusy = false;
      if (j === null) return;                       /* 일시 오류 — 키 유지, 다음 재진입에 재시도 */
      if (j.__status === 401) { kpMissionClear(); return; }
      if (j.ok === true && (j.granted === true || j.already === true)) { kpMissionDone(j, j.granted === true, o); return; }
      if (j.__status === 410 || j.code === 'EXPIRED' || (j.error && j.error.code === 'EXPIRED')) { kpMissionClear(); kpMissionNotify(kpMissionEarlyTxt(o.lang), 'is-early', o.mode); return; }
      if (j.__status === 400) return;
      /* 425 EARLY · 활성 start 없음 — 서버가 activity 행을 지우므로 start 재장전 + 자동 재확인 (키 유지) */
      kpMissionNotifyAt = Date.now();
      kpMissionNotify(kpMissionEarlyTxt(o.lang), 'is-early', o.mode);
      kpMissionRearm(o);
    }).catch(function () { kpMissionBusy = false; });
  }
  function pickleAuxStart(isGate) {
    var lang = pageLang();
    var pt = gateOfferTxt(lang);
    if (!pt) return;
    var session = kpRwToken();
    if (!session) { missionLogin(); return; }
    if (pickleClaimed()) return;
    var now = Date.now();
    var o = { lang: lang, startedAt: now, at: now, started: false, mode: isGate ? 'gate' : 'page' };
    kpMissionSave(o);
    PICKLE_GATE.mode = o.mode; PICKLE_GATE.pending = true; PICKLE_GATE.hiddenAt = 0;
    kpMissionRetryN = 0; kpMissionNotifyAt = 0; clearTimeout(kpMissionRetryTimer); kpMissionRetryTimer = 0;
    if (isGate) setPickleAuxMsg(pt.wait, "is-wait");
    kpRwPost('/reward/mission_event', {action:'start', source:'ai_mission', lang: lang}, {keepalive:true}).then(function (j) {
      if (!j) return;
      if (j.ok === true && j.already === true) { kpMissionDone(j, false, o); return; }
      if (j.ok === true && j.started === true) { var cur = kpMissionPending(); if (cur && Number(cur.startedAt) === now) { cur.started = true; kpMissionSave(cur); } return; }
      if (j.__status === 401) kpMissionClear();
    }).catch(function () {});
  }
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState !== "hidden") { try { kpMissionSettle(); } catch (e) {} }
  });
  window.addEventListener("focus", function () { try { kpMissionSettle(); } catch (e) {} });
  window.addEventListener("pageshow", function () { try { kpMissionSettle(); } catch (e) {} });
  document.addEventListener("kp:tickets-changed", function () { try { syncLangSlots(); } catch (e) {} });
  setTimeout(function () { try { kpMissionSettle(); } catch (e) {} }, 0);

  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest ? e.target.closest("[data-mz-pickle-link]") : null;
    if (!a) return;
    if (!kpRwToken()) { e.preventDefault(); e.stopImmediatePropagation(); missionLogin(); return; }
    /* 2026-12-22 — 해외 승인 제휴 링크 클릭 시 그 제휴(id)를 '선택·완료'로 기록 → 다음 방문엔 다른 제휴 우선 노출 */
    if (a.getAttribute("data-mz-global-ai") === "1") {
      try {
        var oid = a.getAttribute("data-mz-offer-id") || "";
        if (!oid) { var pc = offerPick(shareLang(), false); oid = pc && pc.id ? pc.id : ""; }
        offerMarkDone(oid);
      } catch (e1) {}
    }
    if (a.getAttribute("data-mz-pickle-start") === "1") return;
    if (pickleClaimed()) return;

    var inGate = !!(a.closest && a.closest("#mz-gate, .mz-gate-inline"));
    pickleAuxStart(inGate);
  }, true);
  /* 2026-12-22 — "다른 미션 보기 ↻": 같은 언어 풀에서 다음 승인 제휴로 즉시 교체(배너·잠금창 모두) */
  function rerenderOffers(lang) {
    try {
      var l = offerBaseLang(lang || shareLang());
      [].forEach.call(document.querySelectorAll("[data-mz-pickle-slot]"), function (s) { fillPickleSlot(s, l); try { syncPicklePair(s); } catch (e) {} });
      /* 인라인 잠금 안내(.mz-gate-inline)의 제휴 박스도 같은 제휴로 교체 */
      [].forEach.call(document.querySelectorAll("[data-mz-global-ai-offer]"), function (b) {
        if (b.closest && b.closest("[data-mz-pickle-slot]")) return;
        var nb = pickleBoxFor(l);
        if (nb && b.parentNode) {
          if (b.className.indexOf("mz-pickle--inline") >= 0) nb.className += " mz-pickle--inline";
          b.parentNode.replaceChild(nb, b);
        }
      });
      try { if (document.getElementById("mz-gate")) fillGateDom(); } catch (e) {}
    } catch (e) {}
  }
  document.addEventListener("click", function (e) {
    var b = e.target && e.target.closest ? e.target.closest("[data-mz-offer-rotate]") : null;
    if (!b) return;
    if (e && e.preventDefault) e.preventDefault();
    var l = b.getAttribute("data-mz-offer-lang") || shareLang();
    try { offerPick(l, true); } catch (e0) {}
    rerenderOffers(l);
  }, false);
  /* ===== ::KP_GATE_SMART_20261224:: 잠금 팝업 스마트 전환 동선 (#71096·#71106·#71118) =====
     · 1장+ 보유(단일 원장): 최상단 [무료 회원 혜택 1장 쓰고 바로 전체 보기 (N장 → N-1장)]
     · 0장: 완료한 단계(이메일 등록·AI 미션·초대 한도)는 숨기고, 남은 획득 길(게임·반려친구·쇼핑·설치)만
     · 단권 구매·구독하기는 항상 노출(구매 블록 유지)
     · 비구독자에게만 맨 아래 1줄 구독 추천(구독자는 0건) */
  var KP_GATE_EARN_TXT = window.KP_GATE_EARN_TXT = {"ko":"🎫 무료 무료 회원 혜택 받고 바로 전체 보기","en":"🎫 Get a free reading and read it all","ja":"🎫 無料無料閲覧を受け取って全文読む","zh":"🎫 領取免費免費閱讀，立即讀全書","de":"🎫 Gratis-Gratis-Lesemodus holen und alles lesen","fr":"🎫 Obtenir un pass gratuit et tout lire","es":"🎫 Consigue un pase gratis y lee todo"};
  var KP_GATE_ZERO_HEADER = window.KP_GATE_ZERO_HEADER = {"ko":{"title":"무료 회원 혜택이 아직 없어요 — 무료로 받아 바로 보세요","sub":"편한 방법 하나를 고르시면 돼요.","c1":{"t":"① 무료 AI 가입","d":"무료 회원가입을 마친 뒤 이 페이지로 돌아오시면 무료 회원 혜택 5장과 모든 게임 무료 보기 7일을 드려요. 계정당 한 번 받을 수 있어요.","b":"무료 시작하고 5장 받기"},"c2":{"t":"② 함께 보기 — 인원 제한 없음","d":"내 링크로 친구도 무료 회원가입을 할 수 있어요. 다양한 콘텐츠를 함께 무료로 이용해 보세요.","b":"내 공유 링크 복사하기"},"c3":{"t":"③ 광고 없이 보기","d":"월 구독으로 모든 책·웹툰을 광고 없이 보거나, 이 책만 단권으로 구매하세요.","b":"구독·단권 보기"}},"en":{"title":"No passes yet — get one free and read right away","sub":"Pick whichever way is easiest for you.","c1":{"t":"① Free AI sign-up","d":"Finish free sign-up, then come back to this page to get 5 book passes and 7 days of unlocked game levels. Once per account. Available in supported regions (US, Singapore, Hong Kong, Japan).","b":"Start mission · get 5 passes"},"c2":{"t":"② Invite friends — no limit","d":"Friends can sign up free through your link. Enjoy varied content free together.","b":"Copy my invite link"},"c3":{"t":"③ Read ad-free","d":"Subscribe monthly to read every book and webtoon ad-free, or buy just this book.","b":"See plans & buy this book"}},"ja":{"title":"無料閲覧がまだありません — 無料で受け取ってすぐ読みましょう","sub":"いちばん簡単な方法を1つ選んでください。","c1":{"t":"① 無料AI登録","d":"無料会員登録を終えてこのページに戻ると、無料閲覧5枚と全ゲームのロック解除7日分を差し上げます。各アカウント1回限りです。","b":"ミッションを始めて5枚もらう"},"c2":{"t":"② 友だちを招待 — 人数制限なし","d":"あなたのリンクから友だちも無料登録できます。多彩なコンテンツを無料で一緒に楽しみましょう。","b":"招待リンクをコピー"},"c3":{"t":"③ 広告なしで読む","d":"月額サブスクで全書籍・ウェブトゥーンを広告なしで読むか、この本だけ単冊で購入できます。","b":"サブスク・単冊を見る"}},"zh":{"title":"還沒有免費閱讀 — 免費領取後立即閱讀","sub":"挑一個最方便的方式就好。","c1":{"t":"① 合作夥伴任務","d":"完成免費註冊後回到此頁面，即可獲得 5 張免費閱讀與所有遊戲解鎖 7 天。每個帳號限領一次。","b":"開始任務領 5 張"},"c2":{"t":"② 邀請朋友 — 人數不限","d":"朋友可以透過你的連結免費註冊。一起多元內容免費使用吧。","b":"複製我的邀請連結"},"c3":{"t":"③ 免廣告閱讀","d":"用月訂閱免廣告閱讀所有書籍與條漫，或只買這本書。","b":"看訂閱與單本購買"}},"de":{"title":"Noch keine Lesepässe – holen Sie sich gratis einen und lesen Sie sofort weiter","sub":"Wählen Sie einfach den Weg, der Ihnen am bequemsten ist.","c1":{"t":"① Partner-Aufgabe","d":"Schließen Sie die kostenlose Registrierung ab und kehren Sie dann auf diese Seite zurück, um 5 Lesepässe und 7 Tage lang freigeschaltete Spielstufen zu erhalten. Einmal pro Konto.","b":"Mission starten · 5 Pässe erhalten"},"c2":{"t":"② Freunde einladen – ohne Begrenzung","d":"Freunde können sich über deinen Link kostenlos registrieren. Genießt vielfältige Inhalte gemeinsam gratis.","b":"Meinen Einladungslink kopieren"},"c3":{"t":"③ Werbefrei lesen","d":"Mit dem Monatsabo lesen Sie alle Bücher und Webtoons werbefrei – oder kaufen Sie nur dieses Buch.","b":"Tarife & Einzelkauf ansehen"}},"fr":{"title":"Pas encore de pass — prenez-en un gratuitement et lisez tout de suite","sub":"Choisissez simplement la façon la plus pratique pour vous.","c1":{"t":"① Mission partenaire","d":"Terminez l’inscription gratuite, puis revenez sur cette page pour recevoir 5 lecture gratuite et 7 jours de niveaux de jeu débloqués. Une seule fois par compte.","b":"Lancer la mission · 5 pass"},"c2":{"t":"② Inviter des amis — sans limite","d":"Tes amis peuvent s’inscrire gratuitement via ton lien. Profitez ensemble de contenus variés gratuits.","b":"Copier mon lien d’invitation"},"c3":{"t":"③ Lire sans publicité","d":"Avec l’abonnement mensuel, lisez tous les livres et webtoons sans pub — ou achetez seulement ce livre.","b":"Voir les offres et l’achat du livre"}},"es":{"title":"Aún no tienes pases — consigue uno gratis y lee al instante","sub":"Elige la opción que te resulte más fácil.","c1":{"t":"① Misión de socio","d":"Completa el registro gratuito y vuelve a esta página para recibir 5 pases de lectura y 7 días con todos los niveles de juego desbloqueados. Una vez por cuenta.","b":"Empezar misión y recibir 5 pases"},"c2":{"t":"② Invita a tus amigos — sin límite","d":"Tus amigos pueden registrarse gratis con tu enlace. Disfruta con ellos de contenido variado gratis.","b":"Copiar mi enlace de invitación"},"c3":{"t":"③ Leer sin anuncios","d":"Con la suscripción mensual lees todos los libros y webtoons sin anuncios, o compra solo este libro.","b":"Ver planes y comprar este libro"}}};
  var KP_EARLY_RETURN_TXT = window.KP_EARLY_RETURN_TXT = {"ko":"아직 무료 회원가입이 완료되지 않은 것 같아요 — 가입을 마친 뒤 이 페이지로 다시 돌아와 주세요.","en":"It looks like free sign-up isn’t finished yet — please complete sign-up and come back to this page.","ja":"まだ無料会員登録が完了していないようです — 登録を終えてからこのページに戻ってきてください。","zh":"看來尚未完成免費註冊 — 請完成註冊後再回到本頁。","de":"Die kostenlose Registrierung scheint noch nicht abgeschlossen zu sein — schließen Sie die Anmeldung ab und kehren Sie dann auf diese Seite zurück.","fr":"L’inscription gratuite ne semble pas encore terminée — terminez-la puis revenez sur cette page.","es":"Parece que aún no terminaste el registro gratuito — complétalo y vuelve a esta página."};
  var KP_GATE_CREDIT_TXT = {
    ko: '🎫 무료 회원 혜택 1장 쓰고 바로 전체 보기 ({N}장 → {M}장)',
    en: '🎫 Use 1 pass and read the whole book now ({N} → {M})',
    ja: '🎫 無料閲覧1枚を使って今すぐ全文を読む（{N}枚 → {M}枚）',
    zh: '🎫 用 1 張免費閱讀立即看完整本（{N} 張 → {M} 張）',
    de: '🎫 1 Pass nutzen und das ganze Buch sofort lesen ({N} → {M})',
    fr: '🎫 Utiliser 1 passe et ouvrir tout le livre maintenant ({N} → {M})',
    es: '🎫 Usar 1 pase y abrir el libro completo ahora ({N} → {M})'
  };
  var KP_GATE_HUB_TXT = {
    "ko": {
      "head": "무료 회원 혜택 0장 — 이렇게 무료로 모아 보세요",
      "nyang": "🎮 게임 놀이터 — 무료 무료 회원 혜택 받기",
      "pet": "🐾 반려친구 5번 돌보면 +1장",
      "shop": "🛒 쇼핑 혜택",
      "install": "📲 브라우저에 추가하기 (+3장)"
    },
    "en": {
      "head": "No passes left — collect more for free",
      "nyang": "🎮 Game playground — get free readinges",
      "pet": "🐾 Care for your pet 5 times → +1 pass",
      "shop": "🛒 Shopping perks",
      "install": "📲 Add to home screen (+3 passes)"
    },
    "ja": {
      "head": "無料閲覧0枚 — 無料で集める方法",
      "nyang": "🎮 ゲームパーク — 無料無料閲覧を受け取る",
      "pet": "🐾 ペットのお世話5回で+1枚",
      "shop": "🛒 ショッピング特典",
      "install": "📲 ホーム画面に追加（+3枚）"
    },
    "zh": {
      "head": "沒有免費閱讀了 — 這樣免費收集",
      "nyang": "🎮 遊戲樂園 — 領取免費免費閱讀",
      "pet": "🐾 照顧寵物 5 次 → +1 張",
      "shop": "🛒 購物優惠",
      "install": "📲 加到主畫面（+3 張）"
    },
    "de": {
      "head": "Keine Pässe mehr – so sammeln Sie gratis",
      "nyang": "🎮 Spielplatz — Gratis-Lesepässe holen",
      "pet": "🐾 5× um Ihren Begleiter kümmern → +1 Pass",
      "shop": "🛒 Shopping-Vorteile",
      "install": "📲 Zum Startbildschirm (+3 Pässe)"
    },
    "fr": {
      "head": "Plus de passes — voici comment en gagner gratuitement",
      "nyang": "🎮 Aire de jeux — obtenir des pass gratuits",
      "pet": "🐾 5 soins à votre compagnon → +1 pass",
      "shop": "🛒 Avantages boutique",
      "install": "📲 Ajouter à l’écran d’accueil (+3 passes)"
    },
    "es": {
      "head": "Sin pases — así consigues más gratis",
      "nyang": "🎮 Zona de juegos — consigue pases gratis",
      "pet": "🐾 Cuida a tu compañero 5 veces → +1 pase",
      "shop": "🛒 Ventajas de tienda",
      "install": "📲 Añadir a pantalla de inicio (+3 pases)"
    }
  };
  var KP_GATE_SUBLINE_TXT = {
    ko: '매번 모으기 번거로우시다면? 월 ₩2,900 구독으로 광고 없이 바로 보기',
    en: 'Tired of collecting passes every time? Subscribe for $2.20/mo and read right away, ad-free.',
    ja: '毎回集めるのが面倒なら？月額¥360の購読で広告なしですぐ読めます。',
    zh: '每次都要集券太麻煩？每月 NT$80 訂閱，免廣告立即閱讀。',
    de: 'Keine Lust, jedes Mal Pässe zu sammeln? Für 2,10 €/Monat abonnieren und sofort werbefrei lesen.',
    fr: 'Marre de collectionner les passes ? Abonnez-vous pour 2,10 €/mois et lisez tout de suite, sans pub.',
    es: '¿Cansado de juntar pases cada vez? Suscríbete por 2,10 €/mes y lee al instante, sin anuncios.'
  };
  function kpGateSmartFunnel(g) {
    if (!g) return;
    var lg = shareLang();
    var led = (window.KPTicketLedger && window.KPTicketLedger.total) ? Math.max(0, Math.round(Number(window.KPTicketLedger.total()) || 0)) : 0;
    var unlocked = false; try { unlocked = !!(window.KorenartGate && window.KorenartGate.isUnlocked && window.KorenartGate.isUnlocked()); } catch (e0) {}
    var info = productInfo();
    /* ① 1장+ 보유 → 최상단 무료 회원 혜택 CTA */
    var b = g.querySelector('#mz-gate-credit-cta');
    if (b && b.dataset.kmArmed !== '1') {
      if (!unlocked && led < 1) {
        b.hidden=false; b.style.display='';
        b.dataset.kmEarn='1'; b.dataset.kmAct='credit-cta';
        delete b.dataset.kmLeft;
        if (b.textContent !== KP_GATE_EARN_TXT[lg]) b.textContent=KP_GATE_EARN_TXT[lg]||KP_GATE_EARN_TXT.ko;
      } else if (!unlocked) {
        delete b.dataset.kmEarn;
        var tpl = KP_GATE_CREDIT_TXT[lg] || KP_GATE_CREDIT_TXT.ko;
        b.hidden = false; b.style.display = '';
        b.textContent = tpl.replace('{N}', String(led)).replace('{M}', String(Math.max(0, led - 1)));
        b.setAttribute('data-km-act', 'credit-cta');
        b.setAttribute('data-km-slug', (C.page==='read' && C.slug) || (info && info.slug) || C.slug || '');
        b.setAttribute('data-km-left', String(led));
      } else {
        b.hidden = true; b.style.display = 'none';
      }
    }
    /* ② 0장일 때: 완료한 단계 숨김 */
    var logged = memberLoggedIn();
    var mailOffer = g.querySelector('#mz-gate-offer-mail');
    if (mailOffer && (logged || led >= 1)) mailOffer.style.display = 'none';
    var gpk = g.querySelector('#mz-gate-pickle-aux');
    if (gpk && (pickleClaimed() || isAdFreeOrTrial())) gpk.style.display = 'none';
    var friendOffer = g.querySelector('#mz-gate-offer-friend');
    if (friendOffer && logged) friendOffer.style.display = '';
    /* ③ 상시 무료 획득 허브 (0장일 때만) */
    var oldHub = g.querySelector('#kp-gate-hub'); if (oldHub && oldHub.parentNode) oldHub.parentNode.removeChild(oldHub);
    if (led < 1 && !isAdFreeOrTrial() && !unlocked) {
      var hub = KP_GATE_HUB_TXT[lg] || KP_GATE_HUB_TXT.ko;
      var box = document.createElement('section');
      box.id = 'kp-gate-hub'; box.className = 'mz-gate__block mz-gate__block--play';
      box.setAttribute('data-kp-gate-hub', '1');
      box.innerHTML = '<p class="mz-gate__bhead"></p><div class="kp-gate-hub__chips"></div>';
      box.querySelector('.mz-gate__bhead').textContent = hub.head;
      var chips = box.querySelector('.kp-gate-hub__chips');
      var links = [

        ['nyang', 'https://korenart.kr/play/' + uiLang7() + '/?nyang=1'],
        ['pet', 'https://korenart.kr/pet/' + uiLang7() + '/'],
        ['shop', 'https://korenart.kr/shop/' + uiLang7() + '/'],
        ['attend', 'https://korenart.kr/store/' + uiLang7() + '/#g5-stamp']
      ];
      /* PR#103E · E-05 — 출석 체크 +1장 칩 (7개국 단일 언어) */
      var KP_ATTEND_CHIP = {ko: '📅 출석 체크 +1장', en: '📅 Daily check-in +1 pass', ja: '📅 出席チェック +1枚', zh: '📅 每日簽到 +1 張', de: '📅 Täglich einchecken +1 Pass', fr: '📅 Check-in quotidien +1 pass', es: '📅 Registro diario +1 pase'};
      for (var i = 0; i < links.length; i++) {
        var a = document.createElement('a'); a.className = 'kp-gate-hub__chip'; a.href = links[i][1]; a.rel = 'noopener';
        a.setAttribute('data-kp-hub', links[i][0]); a.textContent = links[i][0] === 'attend' ? (KP_ATTEND_CHIP[uiLang7()] || KP_ATTEND_CHIP.ko) : hub[links[i][0]];
        chips.appendChild(a);
      }
      try { if (window.KPInstallReward && KPInstallReward.eligible && KPInstallReward.eligible()) { var ib = document.createElement('a'); ib.className = 'kp-gate-hub__chip'; ib.href = 'https://korenart.kr/store/' + uiLang7() + '/?install=1'; ib.rel = 'noopener'; ib.setAttribute('data-kp-hub', 'install'); ib.textContent = hub.install; chips.appendChild(ib); } } catch (eI) {}
      var paidBlock = g.querySelector('#mz-gate-paid');
      if (paidBlock && paidBlock.parentNode) paidBlock.parentNode.insertBefore(box, paidBlock);
      else g.querySelector('.mz-gate__panel').appendChild(box);
    }
    /* ④ 비구독자에게만 맨 아래 1줄 구독 추천 (#71106) — 구독자는 0건 */
    var oldSub = g.querySelector('#kp-gate-subline'); if (oldSub && oldSub.parentNode) oldSub.parentNode.removeChild(oldSub);
    if (!isAdFreeOrTrial() && !isUnlocked()) {
      var p = document.createElement('p');
      p.id = 'kp-gate-subline'; p.className = 'kp-gate-subline'; p.setAttribute('data-kp-gate-subline', '1');
      p.textContent = KP_GATE_SUBLINE_TXT[lg] || KP_GATE_SUBLINE_TXT.ko;
      var panel = g.querySelector('.mz-gate__panel'); if (panel) panel.appendChild(p);
    }
  }

  function kpInlineLinkTarget(a) {
    try {
      if (!a) return;
      var h = a.getAttribute('href') || '';
      if (!h || h.charAt(0) === '#') return;
      var internal = (h.charAt(0) === '/') || /^https?:\/\/(www\.)?korenart\.kr(\/|$)/i.test(h);
      if (internal) { a.removeAttribute('target'); a.setAttribute('rel', 'noopener'); }
      else { a.setAttribute('target', '_blank'); a.setAttribute('rel', 'noopener'); }
    } catch (e) {}
  }
  function kpInlineCreditSync(root) {
    try {
      var boxes = root ? (root.classList && root.classList.contains('mz-gate-inline') ? [root] : root.querySelectorAll('.mz-gate-inline')) : document.querySelectorAll('.mz-gate-inline');
      if (!boxes || !boxes.length) return;
      var led = 0;
      try { led = (window.KPTicketLedger && typeof window.KPTicketLedger.total === 'function') ? Math.max(0, Math.round(Number(window.KPTicketLedger.total()) || 0)) : 0; } catch (e0) { led = 0; }
      var unlocked = false;
      try { unlocked = !!(GATE.unlocked || (window.KorenartGate && window.KorenartGate.isUnlocked && window.KorenartGate.isUnlocked())); } catch (e1) {}
      var lg = shareLang();
      var tpl = KP_GATE_CREDIT_TXT[lg] || KP_GATE_CREDIT_TXT.ko;
      var info = productInfo();
      var slug = (C.page==='read' && C.slug) || (info && info.slug) || C.slug || '';
      for (var i = 0; i < boxes.length; i++) {
        var b = boxes[i].querySelector('[data-kp-inline-credit]');
        if (!b || b.dataset.kmArmed === '1') continue;
        if (!unlocked && led < 1) {
          b.hidden=false; b.style.display='';
          b.dataset.kmEarn='1'; b.dataset.kmAct='credit-cta';
          delete b.dataset.kmLeft;
          if (b.textContent !== KP_GATE_EARN_TXT[lg]) b.textContent=KP_GATE_EARN_TXT[lg]||KP_GATE_EARN_TXT.ko;
        } else if (!unlocked) {
          delete b.dataset.kmEarn;
          b.hidden = false; b.style.display = '';
          var txt = tpl.replace('{N}', String(led)).replace('{M}', String(Math.max(0, led - 1)));
          if (b.textContent !== txt) b.textContent = txt;
          b.setAttribute('data-km-act', 'credit-cta');
          b.setAttribute('data-km-slug', slug);
          b.setAttribute('data-km-left', String(led));
        } else {
          b.hidden = true; b.style.display = 'none';
          b.removeAttribute('data-km-act');
        }
      }
    } catch (e2) {}
  }
  try {
    if (!document.getElementById('kp-inline-credit-css')) {
      var stIC = document.createElement('style'); stIC.id = 'kp-inline-credit-css';
      stIC.textContent = '.mz-gate-inline .mz-gate-inline__credit{display:block;width:100%;box-sizing:border-box;margin:0 0 12px;padding:15px 14px;border:2px solid #B93D06;border-radius:15px;background:linear-gradient(180deg,#FF7A14 0%,#E8500A 100%);color:#FFFDF7 !important;font:inherit;font-size:16px;font-weight:900;line-height:1.3;text-align:center;cursor:pointer;box-shadow:0 10px 26px -10px rgba(232,80,10,.55)}' +
        '.mz-gate-inline .mz-gate-inline__credit:hover{filter:brightness(1.05)}' +
        '.mz-gate-inline .mz-gate-inline__credit[hidden]{display:none!important}' +
        '@media (max-width:400px){.mz-gate-inline .mz-gate-inline__credit{font-size:14.6px;padding:13px 12px}}';
      stIC.textContent+='#kp-gate-zero .kp-zero__cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}#kp-gate-zero .kp-zero__card{display:flex;flex-direction:column;gap:8px;padding:12px;background:#fff;color:#14305a;min-height:44px;border:1px solid #b6c9e2;border-radius:14px;cursor:pointer;font:inherit;font-size:14px;overflow-wrap:anywhere}#kp-gate-zero em{margin-top:auto;align-self:stretch;background:#123788;color:white;padding:10px;border-radius:10px;font-style:normal}#kp-gate-zero .kp-zero__t{font-size:18px}.kmf__btn[data-kmf-go]{min-height:44px;margin:4px}@media(max-width:600px){#kp-gate-zero .kp-zero__cards{grid-template-columns:1fr}}'+
        '#kp-gate-zero.kp-zero--two .kp-zero__cards{grid-template-columns:repeat(2,minmax(0,1fr))}@media(max-width:600px){#kp-gate-zero.kp-zero--two .kp-zero__cards{grid-template-columns:1fr}}';
      (document.head || document.documentElement).appendChild(stIC);
    }
  } catch (eC) {}
  try {
    document.addEventListener('kp:tickets-changed', function () { kpInlineCreditSync(); });
    document.addEventListener('ktl:tickets', function () { kpInlineCreditSync(); });
    document.addEventListener('km:member', function () { kpInlineCreditSync(); });
    setTimeout(function () { kpInlineCreditSync(); }, 0);
    setTimeout(function () { kpInlineCreditSync(); }, 1200);
  } catch (eL) {}

  function buildGateDom() {
    if (document.getElementById("mz-gate")) return;
    var g = document.createElement("div");
    g.id = "mz-gate"; g.className = "mz-gate"; g.setAttribute("aria-hidden", "true");
    g.innerHTML =
      '<div class="mz-gate__panel" role="dialog" aria-modal="true" aria-labelledby="mz-gate-title">' +
      '<button type="button" class="mz-gate__x" aria-label="">&times;</button>' +
      /* 남은 무료 무료 회원 혜택(회원 크레딧 + 무료 회원 5권 보너스) 1권 이상일 때 맨 위 진한 주황 버튼 */
      '<button type="button" class="mz-gate__creditcta" id="mz-gate-credit-cta" data-km-act="credit-cta" hidden></button>' +
      '<div class="mz-gate__head">' +
      '<div class="mz-gate__badge"></div>' +
      '<h2 class="mz-gate__title" id="mz-gate-title"></h2>' +
      '<p class="mz-gate__sub"></p>' +
      '</div>' +
      /* ① 무료 열람·보관 */
      '<section class="mz-gate__block mz-gate__block--free" id="mz-gate-invite" data-mz-gate-invite="1">' +
      '<p class="mz-gate__bhead" id="mz-gate-invite-head"></p>' +

      '<div class="mz-gate__pickleaux" id="mz-gate-pickle-aux" data-mz-pickle-aux="1"></div>' +
      '<div class="mz-gate__offer mz-gate__offer--mail" id="mz-gate-offer-mail" data-mz-gate-offer="mail">' +
      '<p class="mz-gate__offer-t" id="mz-gate-mail-t"></p>' +
      '<p class="mz-gate__offer-s" id="mz-gate-mail-s"></p>' +
      '<a class="mz-gate__invite-btn mz-gate__invite-btn--signup mz-gate__email-go" id="mz-gate-email-go" data-mz-gate-email="1" href="#"></a>' +
      '</div>' +
      /* ② 함께 보기(+1장)는 아래쪽 보조 수단 */
      '<p class="mz-gate__auxlabel" id="mz-gate-friend-aux"></p>' +
      '<div class="mz-gate__offer mz-gate__offer--friend" id="mz-gate-offer-friend" data-mz-gate-offer="friend">' +
      '<p class="mz-gate__offer-t" id="mz-gate-friend-t"></p>' +
      '<p class="mz-gate__offer-s" id="mz-gate-friend-s"></p>' +
      '<div class="mz-gate__invite-share" id="mz-gate-invite-share"></div>' +
      '<p class="mz-gate__invite-guest" id="mz-gate-invite-guest"></p>' +
      '</div>' +
      '<div class="mz-gate__member" id="mz-gate-member"></div>' +
      '</section>' +
      /* ② 광고 없이 보기 — 무광고 구독 + 단건 구매 */
      '<section class="mz-gate__block mz-gate__block--paid" id="mz-gate-paid">' +
      '<p class="mz-gate__bhead" id="mz-gate-paid-head"></p>' +
      '<a class="mz-gate__pass" id="mz-gate-sub-link" target="_blank" rel="noopener"></a>' +
      '<p class="mz-gate__soon" id="mz-gate-sub-note"></p>' +
      '<a class="mz-gate__buy" target="_blank" rel="noopener"></a>' +
      '<p class="mz-gate__note"></p>' +
      '<a class="mz-gate__store" rel="noopener"></a>' +
      '</section>' +





      '<div class="mz-gate__unlock">' +
      '<label for="mz-gate-code"></label>' +
      '<div class="mz-gate__row"><input id="mz-gate-code" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false">' +
      '<button type="button" class="mz-gate__ok"></button></div>' +
      '<p class="mz-gate__err" role="alert"></p>' +
      '</div>' +
      '</div>';
    document.body.appendChild(g);
  }

  /* 국가별 국내 결제 전용 — 잠금 창 구매 버튼은 해당 언어의 국내 결제처만 허용 */
  function domesticBuyOk(lang, url) {
    if (/^(de|fr|es)$/.test(lang)) return false;
    url = String(url || "");
    if (!url) return false;
    if (lang === "ko") return /litt\.ly|upaper\.kr|marpple|kmong|yunu/i.test(url);
    if (lang === "ja") return /solobiztools\.booth\.pm/i.test(url);
    if (lang === "zh") return /payhip\.com/i.test(url);
    return true;
  }
  function gateTexts() { return GATE_TXT[shareLang()] || GATE_TXT.ko; }

  function kpZeroHeader(g,lang){
  /* 0장 헤더 + 3갈래 카드 — KP_GATE_ZERO_HEADER */
  var zh0 = g.querySelector('#kp-gate-zero'); if (zh0 && zh0.parentNode) zh0.parentNode.removeChild(zh0);
  var led0 = (window.KPTicketLedger && KPTicketLedger.total) ? KPTicketLedger.total() : 0;
  if (led0 < 1 && !isAdFreeOrTrial() && !GATE.unlocked) {
    var z = KP_GATE_ZERO_HEADER[lang] || KP_GATE_ZERO_HEADER.ko;
    /* 2026-12-31 P0-2 — 서버 D1 pickle_bonus.granted 가 true 인 계정(7개국 공통: ko·en·ja 무료 회원 + zh·de·fr·es 현지 제휴)에는
       '① 무료 AI 가입 · 무료 시작하고 5장 받기' 카드(c1)를 아예 만들지 않는다. 남는 카드는 번호를 떼어 2장으로 다시 그린다. */
    var zDone = pickleClaimed();
    var box0 = document.createElement('section');
    box0.id = 'kp-gate-zero'; box0.className = 'mz-gate__block kp-zero' + (zDone ? ' kp-zero--two' : ''); box0.setAttribute('data-kp-gate-zero', '1');
    box0.innerHTML = '<h3 class="kp-zero__t"></h3><p class="kp-zero__s"></p>' +
      '<div class="kp-zero__cards">' +
      (zDone ? '' : '<button type="button" class="kp-zero__card is-free" data-kp-zero="c1"><b class="kp-zero__ct"></b><span class="kp-zero__cd"></span><em class="kp-zero__cb"></em></button>') +
      '<button type="button" class="kp-zero__card is-invite" data-kp-zero="c2"><b class="kp-zero__ct"></b><span class="kp-zero__cd"></span><em class="kp-zero__cb"></em></button>' +
      '<button type="button" class="kp-zero__card is-paid" data-kp-zero="c3"><b class="kp-zero__ct"></b><span class="kp-zero__cd"></span><em class="kp-zero__cb"></em></button>' +
      '</div>';
    box0.querySelector('.kp-zero__t').textContent = z.title;
    box0.querySelector('.kp-zero__s').textContent = z.sub;
    (zDone ? ['c2', 'c3'] : ['c1', 'c2', 'c3']).forEach(function (k) {
      var c = box0.querySelector('[data-kp-zero="' + k + '"]');
      c.querySelector('.kp-zero__ct').textContent = zDone ? String(z[k].t).replace(/^[①②③]\s*/, '') : z[k].t;
      c.querySelector('.kp-zero__cd').textContent = z[k].d;
      c.querySelector('.kp-zero__cb').textContent = z[k].b;
    });
    box0.addEventListener('click', function (ev) {
      var c = ev.target.closest && ev.target.closest('[data-kp-zero]'); if (!c) return;
      var k = c.getAttribute('data-kp-zero');
      if (k === 'c1') { /* ① 무료 AI 가입: 기존 #mz-gate-pickle-aux 로 스크롤(파트너 표기는 offerCfg 그대로) */
        /* PR#103E · E-05 — 미션 카드가 이미 완료(is-done·숨김)면 함께 보기 카드(#mz-gate-offer-friend)로 안내 */
        var gpk = g.querySelector('#mz-gate-pickle-aux');
        var gpkDone = !gpk || gpk.hidden || gpk.style.display === 'none' || !gpk.querySelector('a,button');
        if (!gpkDone) { gpk.style.display = ''; gpk.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
        else { var gfz = g.querySelector('#mz-gate-offer-friend'); if (gfz) { gfz.style.display = ''; gfz.scrollIntoView({ block: 'start', behavior: 'smooth' }); } }
      } else if (k === 'c2') { /* ② 함께 보기: #mz-gate-offer-friend 보이게 하고 스크롤 */
        var gf = g.querySelector('#mz-gate-offer-friend'); if (gf) { gf.style.display = ''; gf.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
      } else if (k === 'c3') { /* ③ 구독·단권: 기존 플랜 모달 */
        try { if (window.KORENART_SUB_MODAL && KORENART_SUB_MODAL.openBuy) KORENART_SUB_MODAL.openBuy({ lang: lang }); else if (window.KORENART_SUB_MODAL && KORENART_SUB_MODAL.open) KORENART_SUB_MODAL.open(); } catch (eS) {}
      }
    });
    var head0 = g.querySelector('.mz-gate__head');
    if (head0 && head0.parentNode) head0.parentNode.insertBefore(box0, head0);
  }
  }
  function fillGateDom() {
    var g = document.getElementById("mz-gate");
    if (!g) return;
    var t = gateTexts();
    var info = productInfo();
    var lang = shareLang();
    var bt = GATE_BLOCK_TXT[uiLang7()] || GATE_BLOCK_TXT.ko;
    kpZeroHeader(g,lang);
    g.querySelector(".mz-gate__badge").style.display="none";
    g.querySelector(".mz-gate__title").textContent = t.title;
    g.querySelector(".mz-gate__sub").textContent = /^(de|fr|es)$/.test(lang) ? t.pass : t.sub;
    var put = function (sel, val) { var el = g.querySelector(sel); if (el) el.textContent = val || ""; };
    var show = function (el, on) { if (el) el.style.display = on ? "" : "none"; };

    /* ① 무료 열람·보관 */
    var iv = GATE_INVITE_TXT[lang] || GATE_INVITE_TXT.ko;
    put("#mz-gate-invite-head", iv.head || bt.free);
    put("#mz-gate-friend-aux", iv.aux || "");
    put("#mz-gate-mail-t", iv.mailT);
    put("#mz-gate-mail-s", iv.mailS);
    put("#mz-gate-friend-t", iv.friendT);
    put("#mz-gate-friend-s", iv.friendS);
    put("#mz-gate-invite-guest", iv.guest);
    var mailGo = g.querySelector("#mz-gate-email-go");
    if (mailGo) { mailGo.textContent = iv.mailBtn; var _mpl = (String(document.documentElement.getAttribute("lang") || "").toLowerCase().match(/^(ko|en|ja|zh|de|fr|es)/) || [0, lang])[1]; mailGo.href = "/store/member/" + (_mpl === "ko" ? "" : _mpl + "/"); }
    var invShareReset = g.querySelector("#mz-gate-invite-share");
    if (invShareReset) invShareReset.innerHTML = "";
    var guestReset = g.querySelector("#mz-gate-invite-guest");
    if (guestReset) guestReset.style.display = "";

    /* AI 미션 — ko=무료 회원, en/ja/zh=GLOBAL_AI_OFFER 활성 시에만 · 무광고 구독자는 표시하지 않는다 */
    var gpk = g.querySelector("#mz-gate-pickle-aux");
    if (gpk) {
      while (gpk.firstChild) gpk.removeChild(gpk.firstChild);
      gpk.hidden = true; gpk.style.display = "none";
      var gocfg = isAdFreeOrTrial() ? null : offerCfg(lang);
      var gpt = gocfg ? gateOfferTxt(lang) : null;
      var gdone = pickleClaimed();
      if (gpt && gocfg && !gdone) {
        gpk.hidden = false; gpk.style.display = "";
          var gpa = document.createElement("a");
          gpa.className = "mz-gate__pickleaux-btn";
          gpa.href = gocfg.url;
          gpa.target = "_blank"; gpa.rel = "noopener";
          gpa.setAttribute("data-mz-pickle-link", "1");
          gpa.setAttribute("data-mz-pickle-start", "1");
          if (!gocfg.pickle) gpa.setAttribute("data-mz-global-ai", "1");
          gpa.setAttribute("data-mz-offer-id", gocfg.id || "");
          gpa.textContent = gpt.btn;
          gpa.addEventListener("click", function () { try { pickleAuxStart(true); } catch (e) {} });
          gpk.appendChild(gpa);
          if (!gocfg.pickle && offerPoolFor(lang).length > 1) {
            var gmore = document.createElement("button");
            gmore.type = "button";
            gmore.className = "mz-gate__offermore";
            gmore.setAttribute("data-mz-offer-rotate", "1");
            gmore.setAttribute("data-mz-offer-lang", lang);
            gmore.textContent = OFFER_MORE_TXT[offerBaseLang(lang)] || OFFER_MORE_TXT.en;
            gpk.appendChild(gmore);
          }
        var gph = document.createElement("p");
        gph.className = "mz-gate__picklehint";
        gph.textContent = gocfg.hint;
        gpk.appendChild(gph);
        var gpm = document.createElement("p");
        gpm.className = "mz-gate__pickleaux-msg";
        gpm.setAttribute("role", "status");
        gpm.setAttribute("aria-live", "polite");
        gpm.setAttribute("data-mz-pickle-msg", "1");
        gpk.appendChild(gpm);
      }
    }

    /* ② 광고 없이 보기 — 무광고 구독(한국 PG 심사 중 · 해외 Polar) + 단건 구매 */
    put("#mz-gate-paid-head", bt.paid);
    var buy = g.querySelector(".mz-gate__buy");
    var noteEl = g.querySelector(".mz-gate__note");
    var payTxt = GATE_PAY_TXT[lang] || GATE_PAY_TXT.ko;
    var buyOk = domesticBuyOk(lang, info.url);
    if (buyOk) {
      buy.style.display = "";
      buy.textContent = t.buy + (info.price ? " — " + info.price : "");
      buy.href = info.url;
      noteEl.textContent = t.note;
    } else if (info.store) {
      /* 2026-12-24 #71096 — 외부 결제 링크가 없는 책(예: adsp-kr)도 단권 구매 선택지를 숨기지 않는다: 자체 스토어 상세로 연결 */
      buy.style.display = "";
      buy.textContent = t.buy + (info.price ? " — " + info.price : "");
      buy.href = info.store;
      if (/^(de|fr|es)$/.test(lang)) buy.textContent=t.store;
      noteEl.textContent = /^(de|fr|es)$/.test(lang) ? payTxt.pending : t.note;
    } else {
      buy.style.display = "none";
      buy.removeAttribute("href");
      noteEl.textContent = payTxt.pending || t.note;
    }
    var passEl = g.querySelector("#mz-gate-sub-link");
    var soonEl = g.querySelector("#mz-gate-sub-note");
    var afHref = adFreeUrl(lang);
    if (passEl) {
      passEl.className = "mz-gate__pass" + (afHref ? "" : " mz-gate__pass--soon");
      passEl.style.display = "";
      if (afHref) { passEl.setAttribute("href", afHref); passEl.removeAttribute("aria-disabled"); passEl.textContent = t.pass; }
      else { passEl.removeAttribute("href"); passEl.setAttribute("aria-disabled", "true"); passEl.textContent = "월 ₩2,900 구독 · 결제창 심사 준비 중"; }
    }
    if (soonEl) { soonEl.textContent = afHref ? (t.passSoon || "") : "한국 결제창(PG) 심사를 준비 중입니다 · 문의 help@korenart.kr"; show(soonEl, !!soonEl.textContent); }
    var store = g.querySelector(".mz-gate__store");
    if (info.store) { store.href = info.store; store.textContent = t.store; store.style.display = ""; }
    else store.style.display = "none";











    g.querySelector(".mz-gate__x").setAttribute("aria-label", t.close);
    g.querySelector(".mz-gate__unlock>label").textContent = t.unlockLabel;
    var inp = g.querySelector("#mz-gate-code");
    inp.placeholder = t.placeholder;
    g.querySelector(".mz-gate__ok").textContent = t.confirm;
    g.querySelector(".mz-gate__err").textContent = "";
    var gub = g.querySelector(".mz-gate__unlock");
    if (gub) { gub.style.display = "none"; gub.setAttribute("aria-hidden", "true"); }
    /* 회원 영역(무료 회원 혜택 1클릭 열기·기존 회원 찾기) */
    var mslot = g.querySelector("#mz-gate-member");
    if (mslot && window.KorenartMember && window.KorenartMember.mountGate) {
      try {
        window.KorenartMember.mountGate(mslot, {
          slug: (info && info.slug) || C.slug,
          lang: normalizeLang(C.lang),
          onUnlocked: function () { syncReaderAccess(true); }
        });
      } catch (e) {}
    }
    try { kpGateSmartFunnel(g); } catch (eSF) {}
  }

  /* ::KP_INSTALL_REWARD_20261223:: 잠금 모달 = 무료 회원 혜택이 더 필요할 때 — 브라우저 추가 3종 보상 CTA */
  function kpIrGateCta() {
    try {
      var g = document.getElementById('mz-gate'); if (!g) return;
      var old = g.querySelector('#kp-ircta-gate'); if (old && old.parentNode) old.parentNode.removeChild(old);
      if (isAdFreeOrTrial() && !adFreeTrialOn()) return;
      if (!window.KPInstallReward || !window.KPInstallReward.cta) return;
      var host = g.querySelector('.mz-gate__block--free') || g.querySelector('.mz-gate__panel'); if (!host) return;
      var block = window.KPInstallReward.cta('book'); if (!block) return;
      block.id = 'kp-ircta-gate';
      host.insertBefore(block, host.firstChild);
    } catch (e) {}
  }
  function loadReaderMember() {
    if (window.KorenartMember || document.querySelector('script[src*="/member.fn1.js"]')) return;
    var source = document.currentScript || document.querySelector('script[src*="/monetize.js"]');
    var revision = source && source.src.indexOf('?') >= 0 ? source.src.slice(source.src.indexOf('?')) : '';
    if (!document.querySelector('link[href*="/member.css"]')) {
      var css = document.createElement('link');
      css.rel = 'stylesheet';
      css.href = '/store/assets/css/member.css' + revision;
      document.head.appendChild(css);
    }
    ['member-config.js','member-data.js','member.fn1.js'].forEach(function (file) {
      if (document.querySelector('script[src*="/' + file + '"]')) return;
      var script = document.createElement('script');
      script.async = false;
      script.src = '/store/assets/js/' + file + revision;
      if (file === 'member.fn1.js') script.onload = syncReaderAccess;
      document.head.appendChild(script);
    });
  }
  var readerAccount = '', readerCheck = null, readerSeq = 0;
  function readerSession() {
    var state = window.KorenartMember && window.KorenartMember.getState && window.KorenartMember.getState();
    return state && state.loggedIn && state.token && state.token === kpRwToken() ? state.token : '';
  }
  function resetReader() {
    if (GATE.reloading) return;
    readerSeq++;
    readerCheck = null;
    readerAccount = '';
    GATE.unlocked = GATE.paidReader = GATE.vip = false;
    C.free = freeReader;
    window.__kmReaderUnlocked = false;
    if (!GATE.active) return;
    GATE.reloading = true;
    document.documentElement.style.visibility = 'hidden';
    location.reload();
  }
  function syncReaderAccess(force) {
    if (C.page !== 'read' || (!GATE.active && !freeReader) || GATE.reloading) return;
    var token = readerSession();
    if (GATE.unlocked && (!freeReader || GATE.paidReader) && token !== readerAccount) { resetReader(); return; }
    if (token !== readerAccount) {
      readerSeq++;
      readerAccount = token;
      readerCheck = null;
    }
    if (!token || (GATE.unlocked && (!freeReader || GATE.paidReader)) || (readerCheck && force !== true)) return readerCheck;
    var run = ++readerSeq;
    function current() { return run === readerSeq && token === readerSession() && !GATE.reloading; }
    function grant(ads, vip) {
      if (!current() || (GATE.unlocked && (!freeReader || ads))) return;
      GATE.vip = !!vip;
      window.__kmReaderUnlocked = true;
      window.__kmReaderAdSupported = ads;
      applyMemberUnlock(ads);
      if (ads) document.dispatchEvent(new CustomEvent('km:reader-unlocked'));
    }
    readerCheck = kpRwPost('/member', {action:'me',token:token,lang:C.lang}).then(function (reply) {
      if (!current()) return;
      var m = reply && reply.ok && reply.data && reply.data.member;
      if (!m || !m.member_id) return;
      if (m.ad_free === true) return grant(false,true);
      if (Array.isArray(m.owned_slugs) && m.owned_slugs.indexOf(C.slug) !== -1) return grant(false,false);
      if (freeReader) return;
      function confirm(slug) {
        return kpRwPost('/member',{action:'access',slug:slug,token:token,lang:C.lang}).then(function(res){
          if(!current())return;
          var data=res && res.ok && res.data;
          if(!data || data.slug!==slug || (data.lang && data.lang!==C.lang))return;
          if(data.unlocked===true){
            if(data.reason==='owned' && data.owned===true)grant(false,false);
            else if(data.reason==='credit' && data.ad_supported===true && (!data.expires_at || Date.parse(data.expires_at)>Date.now()))grant(true,false);
            return;
          }
          if(slug!==C.slug || (data.reason!=='locked' && data.reason!=='not_found'))return;
          var detail=(m.unlocked_details||[]).find(function(b){
            if(!b || b.lang!==C.lang || !b.reader_url || !b.slug || b.slug===slug)return false;
            try{var u=new URL(b.reader_url,location.origin);return u.origin===location.origin && u.pathname.replace(/(?:index\.html)?$/,'')==='/read/'+slug+'/';}catch(_){return false;}
          });
          if(detail)return confirm(detail.slug);
        });
      }
      return confirm(C.slug);
    }).catch(function () {}).finally(function () { if (run === readerSeq) readerCheck = null; });
    return readerCheck;
  }
  function openGate() {
    if (GATE.unlocked) return;
    try { kpIrGateCta(); } catch (eIG) {}
    buildGateDom();
    fillGateDom();
    var g = document.getElementById("mz-gate");
    g.classList.add("on"); g.setAttribute("aria-hidden", "false");
    GATE.modalOpen = true;
  }
  function closeGate() {
    var g = document.getElementById("mz-gate");
    if (g) { g.classList.remove("on"); g.setAttribute("aria-hidden", "true"); }
    GATE.modalOpen = false;
  }

  /* 게이트 DOM 이벤트(1회) */
  var gateBound = false;
  function bindGateDom() {
    if (gateBound) return; gateBound = true;
    buildGateDom();
    var g = document.getElementById("mz-gate");
    g.addEventListener("click", function (e) {
      if (e.target === g) { closeGate(); GATE.afterClose && GATE.afterClose(); }
    });
    g.querySelector(".mz-gate__x").addEventListener("click", function () {
      closeGate(); GATE.afterClose && GATE.afterClose();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && GATE.modalOpen) { closeGate(); GATE.afterClose && GATE.afterClose(); }
    });
  }

  /* 무료 보기 — 숨긴 단위 복원 + 모달 닫기
     2026-12-20 05:00 — paid=true(유료 구매 코드)일 때만 광고를 전부 거둔다.
     무료 무료 회원 혜택·함께 보기·무료 회원 보너스(paid=false)로 연 경우에는 앞 30~40% 광고를 그대로 유지하고,
     뒷부분(40%~끝)에도 같은 상·중·하 광고를 계속 붙인다. */
  /* 2026-12-20 05:39 황금 비율 — 웹툰은 10컷마다(60컷이면 상단+중간 5곳+하단) 슬림 AdSense+제휴+추천링크.
     미리보기(setupWebtoon)와 무료 해제 후 뒷구간(mountWebtoonRestAds)이 같은 간격을 쓴다. */
  var WEBTOON_AD_EVERY = 10;
  // Keep an entire panel between notices and avoid duplicating an existing reading guide.
  function bookPanelMids() {
    var list = document.getElementById('scroll'), panels = window.__CME__ && window.__CME__.panels;
    if (!list || !panels || !bookMidAPI() || bookMidOff()) return;
    var limit = C.free && GATE.unlocked ? panels.length : GATE.limit;
    for (var i = 4; i < limit - 1; i += 5) {
      var guide = (i + 1) % WEBTOON_AD_EVERY !== 0;
      // The existing fortune card retains every twentieth panel.
      var img = list.querySelector('img[data-i="' + i + '"]');
      var next = list.querySelector('img[data-i="' + (i+1) + '"]');
      if (!img || !next || img.closest('.mz-off,[hidden]') || next.closest('.mz-off,[hidden]')) continue;
      var fig = img.closest('figure') || img;
      if (fig.querySelector('[data-fortune-card]') || ((i+1)%20===0 && window.KorenartFortuneCard) ||
          list.querySelector('[data-mz-ad-after="' + i + '"]')) continue;
      var node = bookMid(fig.parentNode,fig.nextElementSibling,'panel-' + i, guide ? 'partner' : 'ad', guide ? 'ai' : 'fortune');
      if (node) node.setAttribute('data-mz-ad-after',String(i));
    }
  }
  function mountWebtoonRestAds() {
    if (bookMidAPI()) { bookPanelMids(); return; }
    var DATA = window.__CME__;
    if (!DATA || !DATA.panels) return;
    var panels = DATA.panels, sc = document.getElementById("scroll");
    if (!sc) return;
    var total = panels.length;
    var limit = GATE.limit || 0;
    for (var i = 0; i < total; i++) {
      if ((i + 1) % WEBTOON_AD_EVERY !== 0) continue;   /* 10컷마다 */
      if (i >= total - 1) continue;                     /* 마지막 컷 뒤에는 넣지 않는다 */
      if (limit && i < limit) continue;                 /* 미리보기 구간은 setupWebtoon 이 이미 넣었다 */
      if (sc.querySelector('[data-mz-rest-ad="' + i + '"]') || sc.querySelector('[data-mz-ad-after="' + i + '"]')) continue;
      var img = sc.querySelector('img[data-i="' + i + '"]');
      if (!img) continue;
      var fig = img.closest("figure") || img;
      if (!fig.parentNode) continue;
      var h = text("div", "mz-adslot");
      h.setAttribute("data-mz-free-ad", "1");
      h.setAttribute("data-mz-rest-ad", String(i));
      h.setAttribute("data-mz-ad-after", String(i));
      fig.parentNode.insertBefore(h, fig.nextSibling);
      tripleAdUnit(h);
      h.setAttribute("data-mz-ad-reason", "interval-rest");
    }
  }
  function unlockAndRefresh(paid) {
    if (!memberLoggedIn()) return;
    GATE.unlocked = true;
    closeGate();
    [].slice.call(document.querySelectorAll(".mz-off")).forEach(function (el) { el.classList.remove("mz-off"); });
    clearTocLocks();   /* 2026-12-23 — 해제 즉시 목차 🔒 제거 */
    [].slice.call(document.querySelectorAll(".mz-gate-inline")).forEach(function (el) { el.parentNode && el.parentNode.removeChild(el); });
    if (paid === true) {
      /* 무료 미리보기 구간 광고는 유료 완독 시에만 제거 — 광고 없는 유료 리더 */
      [].slice.call(document.querySelectorAll("[data-mz-preview-ad]")).forEach(function (el) { el.parentNode && el.parentNode.removeChild(el); });
      retractReaderTopAds();   /* 미리보기 맨 위 노출광고·무료 회원 초대 배너도 거둔다 */
      syncDisplay();
      document.dispatchEvent(new CustomEvent('km:reader-unlocked'));
    }
    if (GATE.observer) { try { GATE.observer.disconnect(); } catch (e) {} GATE.observer = null; }
    if (GATE.panelObserver) { try { GATE.panelObserver.disconnect(); } catch (e) {} GATE.panelObserver = null; }
    if (GATE.onUnlock) { try { GATE.onUnlock(); } catch (e) {} }
  }

  /* ---------- 회원 무료 무료 회원 혜택(쿠폰)으로 무료 보기됨 — 전체 공개 + 무료 리더 모드 ----------
     · ad_supported:true(무료 무료 회원 혜택·쿠폰으로 연 책)면 무료 책과 같은 "무료 리더 모드"로 전환한다. */
  function enableAdSupportedMode() {
    if (C.free) return;
    C.free = true;
    C.adsAllowed = true;
    var rf = document.querySelector(".mz-readflag");
    if (rf && rf.parentNode) rf.parentNode.removeChild(rf);
    mountReaderFlag();
    mountAds();
    mountPickleTop();
    initFreeBookAds();
    try { mountWebtoonRestAds(); } catch (e) {}
    /* 무료 무료 회원 혜택으로 열어도 앞 미리보기 구간 광고가 지워지지 않았는지 확인 — 없으면 다시 붙인다 */
    try { if (window.__CME__ && window.__CME__.panels && GATE.limit && !document.querySelector('[data-mz-preview-ad]')) { /* setupWebtoon 이 이미 넣은 경우 */ } } catch (e) {}
  }
  function applyMemberUnlock(adSupported) {
    if (!memberLoggedIn()) return;
    if (adSupported === false) GATE.paidReader = true;
    GATE.unlocked = true;
    if (adSupported === false && !GATE.active) { syncDisplay(); document.dispatchEvent(new CustomEvent('km:reader-unlocked')); }
    if (GATE.active) unlockAndRefresh(adSupported !== true);
    else if (document.getElementById("mz-gate")) closeGate();
    if (adSupported === true) {
      if (!MZ_READY) { C.free = true; C.adsAllowed = true; return; }
      enableAdSupportedMode();
    }
  }
  window.KorenartGate = {
    unlock: function () { return syncReaderAccess(true); },
    refresh: function () { return syncReaderAccess(); },
    isActive: function () { return !!GATE.active; },
    isUnlocked: function () { return !!GATE.unlocked; },
    open: function () { try { openGate(); } catch (e) {} },
    context: function () { return { page: C.page, slug: C.slug, lang: C.lang, free: !!C.free }; }
  };

  function previewLimit(total, ratio) {
    if (total <= 2) return total;
    /* 무료 미리보기 — 일반 전자책·키트·자격증서 30%, 웹툰 40% (2026-12-19).
        최소 2장, 마지막 1장은 항상 잠금 */
    var r = (typeof ratio === "number" && ratio > 0 && ratio < 1) ? ratio : 0.3;
    return Math.max(2, Math.min(total - 1, total === 102 && r === 0.3 ? 30 : Math.round(total * r)));
  }

  /* ---------- 5a. 무료 미리보기 진행 바 — 전체 N장 대비 현재 비율·남은 분량 ---------- */
  var PROGRESS_TXT = {
    "ko": {
      "pre": "📖 무료로 보세요! ",
      "open": "계속 보기 →",
      "now": "지금 {C}/{N}장 · 전체의 {Q}%"
    },
    "en": {
      "pre": "📖 Read it free! ",
      "open": "Keep reading →",
      "now": "Now page {C}/{N} · {Q}% of the book"
    },
    "ja": {
      "pre": "📖 無料で読めます！ ",
      "open": "続きを読む →",
      "now": "現在 {C}/{N}章 · 全体の {Q}%"
    },
    "zh": {
      "pre": "📖 免費閱讀！ ",
      "open": "繼續閱讀 →",
      "now": "目前 {C}/{N}章 · 全書的 {Q}%"
    },
    "de": {
      "pre": "📖 Kostenlos lesen! ",
      "open": "Weiterlesen →",
      "now": "Jetzt Seite {C}/{N} · {Q}% des Buches"
    },
    "fr": {
      "pre": "📖 À lire gratuitement ! ",
      "open": "Continuer →",
      "now": "Page {C}/{N} · {Q}% du livre"
    },
    "es": {
      "pre": "📖 ¡Léalo gratis! ",
      "open": "Seguir leyendo →",
      "now": "Página {C}/{N} · {Q}% del libro"
    }
  };
  function mountProgress(total, limit, getCur) {
    if (C.page !== "read" || C.free || isAdFreeOrTrial()) return;
    if (!total || total < 2 || !limit) return;
    if (document.querySelector("[data-mz-progress]")) return;
    var lang = shareLang();
    var tx = PROGRESS_TXT[lang] || PROGRESS_TXT.ko;
    var pct = Math.round((limit / total) * 100);
    if (pct > 99) pct = 99;
    if (pct < 1) pct = 1;
    var rest = 100 - pct;
    function fill(s) {
      return String(s).replace(/\{N\}/g, total).replace(/\{K\}/g, limit).replace(/\{P\}/g, pct).replace(/\{R\}/g, rest);
    }
    var bar = text("div", "mz-progress");
    bar.setAttribute("data-mz-progress", "1");
    bar.innerHTML = '<div class="mz-progress__msg"><span class="mz-progress__pre"></span><button type="button" class="mz-progress__open"></button></div>' +
      '<div class="mz-progress__track"><span class="mz-progress__fill"></span><span class="mz-progress__lock"></span></div>' +
      '<div class="mz-progress__now"></div>';
    bar.querySelector(".mz-progress__pre").textContent = fill(tx.pre);
    bar.querySelector(".mz-progress__open").textContent = tx.open;
    bar.querySelector(".mz-progress__open").addEventListener("click", function (ev) {
      /* 2026-12-23 — 상단 '40% 무료 · 나머지 60%는 광고 없이 열기 →' → 통일 3단 구매·구독 팝업(sub-modal) 먼저 */
      try {
        if (ev) { ev.preventDefault(); ev.stopPropagation(); }
        var ksm = window.KORENART_SUB_MODAL;
        if (ksm && typeof ksm.openBuy === "function") { ksm.openBuy({ lang: shareLang() }); return; }
      } catch (eKS) {}
      openGate();
    });
    bar.querySelector(".mz-progress__lock").style.left = Math.min(99, Math.max(1, pct)) + "%";

    /* 2026-12-20 — 평범한 <header> / body > .top 상단 바 리더에서도 진행 바가 헤더(인쇄 버튼 포함)를 가리지 않게 바로 아래에 붙인다 */
    var topbar = document.querySelector(".topbar, header.top, header.topbar, body > header, body > .top");
    if (topbar && topbar.parentNode) topbar.parentNode.insertBefore(bar, topbar.nextSibling);
    else document.body.insertBefore(bar, document.body.firstChild);
    function pin() {
      var h = 0;
      if (topbar && topbar.getBoundingClientRect) h = Math.round(topbar.getBoundingClientRect().height);
      bar.style.top = (h > 0 && h < 220) ? h + "px" : "0px";
    }
    pin();
    /* 2026-12-22 — member.js 가 헤더에 #km-nav(로그인/무료등록)를 늦게 주입해 헤더 높이가 커지면
       진행 바 sticky top 도 그 높이를 따라가야 상단 바·로그인 줄에 가리지 않는다 */
    try { if (topbar && window.ResizeObserver) { new ResizeObserver(function () { pin(); }).observe(topbar); } } catch (e) {}
    window.addEventListener("resize", pin);
    window.addEventListener("load", pin);
    setTimeout(pin, 400);
    setTimeout(pin, 1500);

    var fillEl = bar.querySelector(".mz-progress__fill");
    var nowEl = bar.querySelector(".mz-progress__now");
    var lastC = -1;
    function upd() {
      if (GATE.unlocked) return;
      var cur = 0;
      try { cur = getCur(); } catch (e) { cur = 0; }
      if (cur == null || isNaN(cur) || cur < 0) cur = 0;
      var shown = Math.min(total, Math.floor(cur) + 1);
      if (shown === lastC) return;
      lastC = shown;
      var q = Math.round((shown / total) * 100);
      if (q > 100) q = 100;
      fillEl.style.width = Math.min(100, Math.round((shown / total) * 100)) + "%";
      nowEl.textContent = String(tx.now).replace(/\{C\}/g, shown).replace(/\{N\}/g, total).replace(/\{Q\}/g, q);
    }
    upd();
    if (window.MutationObserver) {
      try {
        var pmo = new MutationObserver(upd);
        pmo.observe(document.body, { attributes: true, attributeFilter: ["class"], subtree: true });
      } catch (e) {}
    }
    var raf = null;
    window.addEventListener("scroll", function () {
      if (raf) return;
      raf = setTimeout(function () { raf = null; upd(); }, 60);
    }, { passive: true });
    window.addEventListener("resize", function () { pin(); upd(); });
    GATE.onUnlock = function () {
      var b = document.querySelector("[data-mz-progress]");
      if (b && b.parentNode) b.parentNode.removeChild(b);
    };
  }

  function makeInlineGate() {
    var t = gateTexts();
    var info = productInfo();
    var box = text("div", "mz-gate-inline");
    var ilang = shareLang();
    var itxt = GATE_PAY_TXT[ilang] || GATE_PAY_TXT.ko;
    var bt = GATE_BLOCK_TXT[uiLang7()] || GATE_BLOCK_TXT.ko;
    var ivt = GATE_INVITE_TXT[ilang] || GATE_INVITE_TXT.ko;
    var ibuyOk = domesticBuyOk(ilang, info.url);
    box.innerHTML =
      /* 2026-12-24 #71356 — 본문 잠금 영역(인라인 게이트) 최상단: 무료 회원 혜택 1장+ 보유 시 즉시 사용 버튼 */
      '<button type="button" class="mz-gate-inline__credit" data-kp-inline-credit="1" hidden></button>' +
      '<div class="mz-gate-inline__blk mz-gate-inline__blk--free">' +
      '<span class="mz-gate__bhead"></span>' +
      '<div class="mz-gate-inline__ai" data-mz-gate-inline-ai="1"></div>' +
      '<button type="button" class="mz-gate-inline__invite"></button>' +
      '</div>' +
      '<div class="mz-gate-inline__blk mz-gate-inline__blk--paid">' +
      '<span class="mz-gate__bhead"></span>' +
      '<a class="mz-gate__pass" rel="noopener"></a>' +
      '<p class="mz-gate__soon"></p>' +
      '<a class="mz-gate__buy" rel="noopener"></a>' +
      '<p class="mz-gate-inline__msg"></p>' +
      '</div>';




    var bh = box.querySelectorAll(".mz-gate__bhead");
    if (bh[0]) bh[0].textContent = ivt.head || bt.free;
    if (bh[1]) bh[1].textContent = bt.paid;

    var invBtn = box.querySelector("button.mz-gate-inline__invite");
    invBtn.textContent = ivt.inline || (ivt.mailT + " " + ivt.friendT);
    invBtn.addEventListener("click", function () { openGate(); });
    var pa = box.querySelector("a.mz-gate__pass");
    var sn = box.querySelector(".mz-gate__soon");
    var afHref2 = adFreeUrl(ilang);
    if (afHref2) { pa.setAttribute("href", afHref2); pa.removeAttribute("aria-disabled"); pa.textContent = t.pass; }
    else { pa.removeAttribute("href"); pa.setAttribute("aria-disabled", "true"); pa.className = "mz-gate__pass mz-gate__pass--soon"; pa.textContent = "월 ₩2,900 구독 · 결제창 심사 준비 중"; sn.textContent = "한국 결제창(PG) 심사를 준비 중입니다 · 문의 help@korenart.kr"; }
    if (!sn.textContent) sn.style.display = "none";
    var a = box.querySelector("a.mz-gate__buy");
    var msg = box.querySelector(".mz-gate-inline__msg");
    if (ibuyOk) {
      a.textContent = t.buy + (info.price ? " — " + info.price : "");
      a.href = info.url;
      msg.textContent = t.title + " — " + t.sub;
    } else if (info.store) {
      a.textContent = t.buy + (info.price ? " — " + info.price : "");
      a.href = info.store;
      msg.textContent = t.title + " — " + t.sub;
    } else {
      a.style.display = "none"; a.removeAttribute("href");
      msg.textContent = itxt.pending || (t.title + " — " + t.sub);
    }





    /* 2026-12-31 P0-2/P1-2 — AI 미션을 이미 받은 계정(7개국 공통)에는 인라인 잠금 안내에도 미션 박스를 다시 붙이지 않는다. */
    if (!isAdFreeOrTrial() && offerCfg(ilang) && !pickleClaimed()) {
      var ipb = pickleBoxFor(ilang);
      var aihost = box.querySelector('.mz-gate-inline__ai');
      if (ipb && aihost) { ipb.className += " mz-pickle--inline"; aihost.appendChild(ipb); }
      else if (ipb) { ipb.className += " mz-pickle--inline"; box.appendChild(ipb); }
    }
    /* 2026-12-24 #71356 — 인라인 게이트 최상단 무료 회원 혜택 CTA 동기화 + 내부 링크는 같은 창(외부 결제만 _blank) */
    try { kpInlineLinkTarget(pa); kpInlineLinkTarget(a); } catch (eT) {}
    try { kpInlineCreditSync(box); } catch (eIC) {}
    return box;
  }

  function detectUnits() {
    var secs = [].slice.call(document.querySelectorAll("section.sec"));
    if (secs.length >= 3) return { kind: "toggle", units: secs, activeClass: "on" };
    var pages = [].slice.call(document.querySelectorAll("section.page"));
    if (pages.length >= 3) return { kind: "toggle", units: pages, activeClass: "active" };
    var chs = [].slice.call(document.querySelectorAll("section.ch"));
    if (chs.length >= 4) return { kind: "scroll", units: chs };
    var mainEl = document.querySelector("main");
    var host0 = mainEl || document.querySelector(".wrap") || document.body;
    var sc = [].slice.call(host0.children).filter(function (x) { return x.tagName === "SECTION"; });
    if (sc.length >= 5) return { kind: "scroll", units: sc };
    if (chs.length >= 2) return { kind: "scroll", units: chs };
    var chap = [].slice.call(document.querySelectorAll(".chapter"));
    if (chap.length >= 5) return { kind: "scroll", units: chap };
    if (window.__CME__ && window.__CME__.panels) return { kind: "webtoon" };
    var host = mainEl || document.querySelector(".wrap") || document.body;
    var h2s = [].slice.call(host.querySelectorAll("h2")).filter(function (h) {
      return !(h.closest && h.closest(".mz-gate, .mz-gate-inline, .mz-share"));
    });
    if (h2s.length >= 4) return { kind: "flat", h2s: h2s };
    var allsec = [].slice.call(document.querySelectorAll("section")).filter(function (x) {
      return !x.parentElement.closest("section");
    });
    if (allsec.length >= 4) return { kind: "scroll", units: allsec };
    return null;
  }

  /* ───────── 2026-12-23 — 목차(TOC) 무료·유료 경계 🔒 잠금 표시 ─────────
     · 무료 미리보기(일반 30% · 100화면+ 전문서 20% · 웹툰 40%) 밖의 잠긴 화면을 가리키는
       목차 항목에만 🔒 배지를 붙인다. (미구매·비구독 상태에서만)
     · 회원 무료 회원 혜택·무료 회원 무료 회원 혜택·무광고 구독으로 해제되면
       clearTocLocks() 가 즉시 전부 지운다. */
  var TOC_LOCK_TXT = {
    ko: "잠금 — 계속 보시려면 아래 안내를 확인하세요",
    en: "Locked — see below to keep reading",
    ja: "ロック — 続きは下のご案内へ",
    zh: "鎖定 — 繼續閱讀請看下方說明",
    de: "Gesperrt — weiter unten weiterlesen",
    fr: "Verrouillé — voir ci-dessous pour continuer",
    es: "Bloqueado — mira abajo para seguir leyendo"
  };
  function tocLockTitle() { return TOC_LOCK_TXT[C.lang] || TOC_LOCK_TXT.ko; }
  function clearTocLocks() {
    if (!document.querySelectorAll) return;
    [].slice.call(document.querySelectorAll("a.mz-toc-locked")).forEach(function (a) {
      a.classList.remove("mz-toc-locked");
      a.removeAttribute("data-mz-toc-lock");
      if (a.getAttribute("data-mz-toc-titled") === "1") {
        a.removeAttribute("title");
        a.removeAttribute("data-mz-toc-titled");
      }
    });
  }
  function applyTocLocks(units, limit) {
    clearTocLocks();
    if (GATE.unlocked || !units || !limit || limit >= units.length) return;
    var idIndex = {};
    for (var i = 0; i < units.length; i++) { if (units[i].id) idIndex[units[i].id] = i; }
    var links = [].slice.call(document.querySelectorAll('#toc a[href^="#"], .tocpage a[href^="#"]'));
    var title = tocLockTitle();
    for (var k = 0; k < links.length; k++) {
      var a = links[k];
      var tid = (a.getAttribute("href") || "").slice(1);
      var ui = idIndex[tid];
      if (ui == null || ui < limit) continue;
      a.classList.add("mz-toc-locked");
      a.setAttribute("data-mz-toc-lock", "1");
      if (!a.getAttribute("title")) { a.setAttribute("title", title); a.setAttribute("data-mz-toc-titled", "1"); }
    }
  }

  /* activeClass 기반 (section.sec / section.page) */
  function setupToggle(U) {
    var units = U.units, cls = U.activeClass, total = units.length;
    var limit = previewLimit(total);
    GATE.total = total; GATE.limit = limit;
    for (var i = limit; i < total; i++) units[i].classList.add("mz-off");
    applyTocLocks(units, limit);   /* 2026-12-23 — 잠금 화면 이후 목차 항목에 🔒 */

    function activeIndex() {
      for (var k = 0; k < total; k++) if (units[k].classList.contains(cls)) return k;
      return -1;
    }
    mountProgress(total, limit, activeIndex);
    function revertToAllowed() {
      var target = limit - 1;
      if (typeof window.show === "function") { try { window.show(target, true); return; } catch (e) {} }
      if (typeof window.__show === "function") { try { window.__show(target); return; } catch (e) {} }
      var link = document.querySelector('#tocList button[data-i="' + target + '"]') ||
                 document.querySelector('a[data-idx="' + target + '"]');
      if (link) { try { link.click(); return; } catch (e) {} }
      var t = units[target];
      if (t && t.id) {
        var a = document.querySelector('a[href="#' + t.id + '"]');
        if (a) { try { a.click(); } catch (e) {} }
      }
    }
    GATE.afterClose = function () {
      var ai = activeIndex();
      if (ai >= limit) revertToAllowed();
    };

    /* 1) 상태 변화 감지 — 잠긴 단위가 활성화되면 모달 + 되돌림 */
    var mo = new MutationObserver(function () {
      if (GATE.unlocked) return;
      var ai = activeIndex();
      if (ai >= limit) {
        openGate();
        revertToAllowed();
      }
    });
    units.forEach(function (u) { mo.observe(u, { attributes: true, attributeFilter: ["class"] }); });
    GATE.panelObserver = mo;

    /* 2) 초기 상태가 잠금 뒤라면 되돌림 */
    if (activeIndex() >= limit) revertToAllowed();

    /* 3) 클릭 가로채기 — 다음/목차 링크 */
    function unitIndexOfLink(el) {
      if (!el) return -1;
      if (el.id === "next" || el.id === "nextBtn" || el.classList && el.classList.contains("next")) {
        var cur = activeIndex(); return cur >= 0 ? cur + 1 : -1;
      }
      var di = el.getAttribute && el.getAttribute("data-idx");
      if (di != null && di !== "" && !isNaN(parseInt(di, 10))) return parseInt(di, 10);
      var i2 = el.getAttribute && el.getAttribute("data-i");
      if (i2 != null && i2 !== "" && !isNaN(parseInt(i2, 10))) return parseInt(i2, 10);
      var href = el.getAttribute && el.getAttribute("href");
      if (href && href.charAt(0) === "#") {
        var id = href.slice(1);
        for (var k = 0; k < total; k++) if (units[k].id === id) return k;
      }
      return -1;
    }
    document.addEventListener("click", function (e) {
      if (GATE.unlocked) return;
      var el = e.target && e.target.closest ? e.target.closest('a, button, [data-idx], [data-i]') : null;
      if (!el) return;
      var idx = unitIndexOfLink(el);
      if (idx >= limit) {
        e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
        openGate();
      }
    }, true);

    /* 4) 키보드로 잠금 경계를 넘으려 할 때 */
    document.addEventListener("keydown", function (e) {
      if (GATE.unlocked || GATE.modalOpen) return;
      if (e.key !== "ArrowRight" && e.key !== "PageDown" && e.key !== " ") return;
      var tag = document.activeElement && document.activeElement.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (activeIndex() >= limit - 1) {
        e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
        openGate();
      }
    }, true);

    /* 5) 스와이프로 잠금 경계를 넘으려 할 때 */
    var tX = 0, tY = 0, tT = 0;
    document.addEventListener("touchstart", function (e) {
      if (e.touches && e.touches.length === 1) { tX = e.touches[0].clientX; tY = e.touches[0].clientY; tT = Date.now(); }
    }, true);
    document.addEventListener("touchend", function (e) {
      if (GATE.unlocked || GATE.modalOpen) return;
      if (!e.changedTouches || !e.changedTouches.length) return;
      var dx = e.changedTouches[0].clientX - tX, dy = e.changedTouches[0].clientY - tY;
      if (Date.now() - tT > 900) return;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5 && dx < 0 && activeIndex() >= limit - 1) {
        e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
        openGate();
      }
    }, true);
  }

  /* 스크롤형 챕터 리더 (section#ch, section.ch 등) */
  function setupScroll(U) {
    var units = U.units, total = units.length;
    var limit = previewLimit(total);
    GATE.total = total; GATE.limit = limit;
    for (var i = limit; i < total; i++) units[i].classList.add("mz-off");
    mountProgress(total, limit, function () {
      var mid = window.scrollY + window.innerHeight * 0.4;
      var cur = 0;
      for (var k = 0; k < total; k++) {
        if (units[k].offsetParent === null) continue;
        if (units[k].offsetTop <= mid) cur = k;
      }
      return cur;
    });
    var firstLocked = units[limit];
    var inline = makeInlineGate();
    if (firstLocked && firstLocked.parentNode) firstLocked.parentNode.insertBefore(inline, firstLocked);
    else document.body.appendChild(inline);

    /* 마지막 허용 단위가 보이면 게이트 모달 */
    if (window.IntersectionObserver) {
      var io = new IntersectionObserver(function (ents) {
        if (GATE.unlocked) return;
        ents.forEach(function (en) { if (en.isIntersecting && Math.abs((window.scrollY || 0) - (GATE.initY || 0)) > 30) openGate(); });
      }, { rootMargin: "0px 0px -10% 0px", threshold: 0.15 });
      io.observe(inline);
      GATE.observer = io;
    }
    /* 목차 링크가 잠긴 단락을 가리키면 모달 */
    function lockedIdSet() {
      var s = {};
      for (var k = limit; k < total; k++) if (units[k].id) s[units[k].id] = 1;
      return s;
    }
    document.addEventListener("click", function (e) {
      if (GATE.unlocked) return;
      var a = e.target && e.target.closest ? e.target.closest('a[href^="#"]') : null;
      if (!a) return;
      var id = (a.getAttribute("href") || "").slice(1);
      if (!id) return;
      if (lockedIdSet()[id]) {
        e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
        openGate();
      }
    }, true);

    /* 장 넘기기 버튼·키보드 */
    function atEnd() {
      var mid = window.scrollY + window.innerHeight * 0.4;
      var cur = 0;
      for (var k = 0; k < limit; k++) {
        if (units[k].offsetParent === null) continue;
        if (units[k].offsetTop <= mid) cur = k;
      }
      return cur >= limit - 1;
    }
    document.addEventListener("click", function (e) {
      if (GATE.unlocked || GATE.modalOpen) return;
      var b = e.target && e.target.closest ? e.target.closest("#next, #nextCh, #nextBtn, button.next, a.next") : null;
      if (!b) return;
      if (atEnd()) {
        e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
        openGate();
      }
    }, true);
    document.addEventListener("keydown", function (e) {
      if (GATE.unlocked || GATE.modalOpen) return;
      if (e.key !== "ArrowRight" && e.key !== "PageDown" && e.key !== " ") return;
      var tag = document.activeElement && document.activeElement.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (atEnd()) {
        e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
        openGate();
      }
    }, true);
  }

  /* 평면 h2 구조(웹툴·도구 페이지) */
  function setupFlat(U) {
    var h2s = U.h2s, total = h2s.length;
    var limit = previewLimit(total);
    GATE.total = total; GATE.limit = limit;
    mountProgress(total, limit, function () {
      var mid = window.scrollY + window.innerHeight * 0.4;
      var cur = 0;
      for (var k = 0; k < total; k++) {
        var el = h2s[k];
        if (el.offsetParent === null) continue;
        if ((el.getBoundingClientRect().top + window.scrollY) <= mid) cur = k;
      }
      return cur;
    });
    var firstHidden = null;
    for (var i = limit; i < total; i++) {
      var h = h2s[i];
      var group = [h];
      var n = h.nextElementSibling;
      while (n && n.tagName !== "H2") { group.push(n); n = n.nextElementSibling; }
      group.forEach(function (el) { el.classList.add("mz-off"); if (!firstHidden) firstHidden = el; });
    }
    var inline = makeInlineGate();
    if (firstHidden && firstHidden.parentNode) firstHidden.parentNode.insertBefore(inline, firstHidden);
    else document.body.appendChild(inline);
    if (window.IntersectionObserver) {
      var io = new IntersectionObserver(function (ents) {
        if (GATE.unlocked) return;
        ents.forEach(function (en) { if (en.isIntersecting && Math.abs((window.scrollY || 0) - (GATE.initY || 0)) > 30) openGate(); });
      }, { rootMargin: "0px 0px -10% 0px", threshold: 0.15 });
      io.observe(inline);
      GATE.observer = io;
    }
  }

  /* 웹툰 리더 (comic-money-escape* — window.__CME__.panels) */
  function setupWebtoon() {
    var DATA = window.__CME__;
    var panels = DATA.panels || [];
    var total = panels.length;
    if (!total) return;
    var limit = previewLimit(total, 0.4);   /* 웹툰 무료 미리보기 40% (예: 20컷 → 8컷) */
    GATE.total = total; GATE.limit = limit;

    /* 에피소드 첫 컷 인덱스 */
    var epFirst = {}, epAllowed = {};
    for (var i = 0; i < total; i++) {
      var ep = panels[i].ep;
      if (epFirst[ep] == null) epFirst[ep] = i;
      if (i < limit) epAllowed[ep] = 1;
    }

    function lockStatics() {
      var scroller = document.getElementById("scroll");
      if (scroller) {
        [].slice.call(scroller.querySelectorAll("img[data-i]")).forEach(function (img) {
          var idx = parseInt(img.getAttribute("data-i"), 10);
          if (idx >= limit) {
            img.classList.add("mz-off");
            var fig = img.closest("figure"); if (fig) fig.classList.add("mz-off");
          }
        });
        [].slice.call(scroller.querySelectorAll(".ephead")).forEach(function (h) {
          var id = h.id || ""; var ep = parseInt(id.replace(/^ep/, ""), 10);
          if (!epAllowed[ep]) h.classList.add("mz-off");
        });
      }
      var pager = document.getElementById("pager");
      if (pager) {
        var slides = [].slice.call(pager.querySelectorAll(".slide"));
        var cum = 0;
        slides.forEach(function (sl) {
          var cnt = sl.querySelectorAll("img").length;
          var isCta = sl.dataset && sl.dataset.s === "cta";
          if (!isCta) {
            if (cum >= limit) sl.classList.add("mz-off");
            cum += cnt;
          }
        });
      }
    }
    lockStatics();

    /* 무료 미리보기 슬림 광고 — 10컷마다(60컷이면 상단+중간 5곳+하단) AdSense + 제휴 + 추천링크 */
    (function () {
      if (bookMidAPI()) { bookPanelMids(); return; }
      var sc = document.getElementById("scroll");
      if (!sc) return;
      for (var wi = 0; wi < limit; wi++) {
        if ((wi + 1) % WEBTOON_AD_EVERY !== 0) continue;
        if (wi >= limit - 1) continue;                    /* 마지막 허용 컷 바로 뒤는 인라인 게이트 자리 */
        if (sc.querySelector('[data-mz-preview-ad][data-mz-ad-after="' + wi + '"]')) continue;
        var img = sc.querySelector('img[data-i="' + wi + '"]');
        if (!img) continue;
        var fig = img.closest("figure") || img;
        if (!fig.parentNode) continue;
        var h = text("div", "mz-adslot");
        h.setAttribute("data-mz-free-ad", "1");
        h.setAttribute("data-mz-preview-ad", "1");
        h.setAttribute("data-mz-ad-after", String(wi));
        fig.parentNode.insertBefore(h, fig.nextSibling);
        tripleAdUnit(h);
        h.setAttribute("data-mz-ad-reason", "interval");
      }
    })();

    /* 인라인 게이트 카드 (스크롤 모드 마지막 허용 컷 뒤) */
    var scroller = document.getElementById("scroll");
    var inline = null;
    if (scroller) {
      var lastAllowed = scroller.querySelector('img[data-i="' + (limit - 1) + '"]');
      inline = makeInlineGate();
      if (lastAllowed) {
        var fig = lastAllowed.closest("figure") || lastAllowed;
        fig.parentNode.insertBefore(inline, fig.nextSibling);
      } else {
        scroller.insertBefore(inline, scroller.firstChild);
      }
      /* 웹툰은 이미지 지연 로딩으로 레이아웃이 밀리므로, 실제 사용자 스크롤(휠·터치·키)에만 반응 */
      (function () {
        var userActed = false;
        function mark() { userActed = true; }
        window.addEventListener("wheel", mark, { passive: true });
        window.addEventListener("touchmove", mark, { passive: true });
        window.addEventListener("keydown", mark, true);
        window.addEventListener("scroll", function () {
          if (GATE.unlocked || !userActed || !inline) return;
          var r = inline.getBoundingClientRect();
          if (r.top < window.innerHeight * 0.95 && r.bottom > 0) openGate();
        }, { passive: true });
      })();
    }

    /* 리사이즈로 페이지가 다시 그려지면 다시 숨김 적용 */
    var rz;
    window.addEventListener("resize", function () {
      clearTimeout(rz);
      rz = setTimeout(function () { if (!GATE.unlocked) lockStatics(); }, 300);
    });

    /* 현재 컷 인덱스 (페이지 모드/스크롤 모드) */
    function currentIdx() {
      var body = document.body;
      var pager = document.getElementById("pager");
      if (body.classList.contains("page") && pager) {
        var slides = [].slice.call(pager.querySelectorAll(".slide"));
        if (!slides.length) return 0;
        var w = pager.clientWidth || 1;
        var sl = Math.round(pager.scrollLeft / w);
        var cum = 0;
        for (var k = 0; k < slides.length && k < sl; k++) cum += slides[k].querySelectorAll("img").length;
        return cum;
      }
      var imgs = scroller ? [].slice.call(scroller.querySelectorAll("img[data-i]")).filter(function (im) { return im.offsetParent !== null; }) : [];
      var header = document.querySelector("header.top") || document.querySelector("header");
      var mid = (header ? header.offsetHeight : 80) + 30, best = 0, bestIdx = 0;
      for (var j = 0; j < imgs.length; j++) {
        var r = imgs[j].getBoundingClientRect();
        if (r.top <= mid) { best = j + 1; bestIdx = parseInt(imgs[j].getAttribute("data-i"), 10) || 0; }
      }
      if (window.scrollY < 40) bestIdx = 0;
      return bestIdx;
    }

    /* 다음 버튼·키보드·에피소드 선택 가로채기 */
    mountProgress(total, limit, currentIdx);
    function blockIfAtEnd(step) {
      if (GATE.unlocked || GATE.modalOpen) return false;
      var cur = currentIdx();
      var body = document.body;
      var stepSize = step || 1;
      if (body.classList.contains("page")) {
        var pager = document.getElementById("pager");
        var g = 1;
        var slides = pager ? pager.querySelectorAll(".slide") : [];
        if (slides.length) g = slides[0].querySelectorAll("img").length || 1;
        stepSize = g;
      }
      if (cur + stepSize >= limit || cur >= limit) { openGate(); return true; }
      return false;
    }
    document.addEventListener("click", function (e) {
      if (GATE.unlocked) return;
      var nxt = e.target && e.target.closest ? e.target.closest("#next") : null;
      if (nxt && blockIfAtEnd(1)) {
        e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
      }
      /* 페이지 모드 클릭존: 오른쪽 32% */
      var pager = document.getElementById("pager");
      if (!nxt && pager && document.body.classList.contains("page") && e.target && e.target.tagName === "IMG") {
        var r = pager.getBoundingClientRect();
        if (e.clientX > r.left + r.width * 0.68 && blockIfAtEnd(1)) {
          e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
        }
      }
    }, true);
    document.addEventListener("keydown", function (e) {
      if (GATE.unlocked || GATE.modalOpen) return;
      if (e.key === "ArrowRight" || e.key === "PageDown" || e.key === " ") {
        if (document.body.classList.contains("page") && blockIfAtEnd(1)) {
          e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
        }
      }
    }, true);
    document.addEventListener("change", function (e) {
      if (GATE.unlocked) return;
      var sel = e.target;
      if (!sel || sel.id !== "ep") return;
      var ep = parseInt(sel.value, 10);
      if (epFirst[ep] != null && epFirst[ep] >= limit) {
        /* 선택을 현재 에피소드로 되돌림 */
        var cur = currentIdx();
        var curEp = panels[Math.max(0, Math.min(total - 1, cur))].ep;
        try { sel.value = String(curEp); } catch (er) {}
        openGate();
      }
    }, true);
  }


  var READFLAG_TXT = {
    ko: { free: "🎁 무료 — 모든 화면을 무료로 보실 수 있습니다." },
    en: { free: "🎁 Free — every screen is free to read." },
    ja: { free: "🎁 無料 — すべての画面を無料で読めます。" },
    zh: { free: "🎁 免費 — 所有畫面都可以免費閱讀。" },
    de: { free: "🎁 Kostenlos — alle Bildschirme sind kostenlos lesbar." },
    fr: { free: "🎁 Gratuit — tous les écrans sont lisibles gratuitement." },
    es: { free: "🎁 Gratis — todas las pantallas se pueden leer gratis." }
  };
  function mountReaderFlag() {
    if (C.page !== "read" || isAdFreeOrTrial()) return;
    if (WEB_READ_ALL_FREE) return;   /* 전체 무료 공개 중에는 무료 안내 배너를 표시하지 않는다 (#128346) */
    if (document.querySelector(".mz-readflag")) return;
    if (!C.free) return;   /* 유료/미리보기 화면의 '광고 없음' 문구는 표시하지 않는다 */
    var main = document.querySelector("main") || document.body;
    var tx = (READFLAG_TXT[C.lang] || READFLAG_TXT.ko).free;
    var box = text("div", "mz-readflag mz-readflag--free");
    box.setAttribute("data-mz-readflag", "free");
    box.textContent = tx;
    /* 상단 광고·무료 회원 아래, 첫 본문(섹션) 위에 넣는다 */
    var first = main.querySelector("section, article, .page, .wrap");
    if (first && first.parentNode === main) main.insertBefore(box, first);
    else main.appendChild(box);
  }

  function freeAdUnit(host) {
    var cfg = M.adsense || {};
    var client = (cfg.client || "").trim();
    var slots = cfg.slots || {};
    var slot = (slots["in-article"] || slots["top-slim"] || "").trim();
    if (isAdFreeOrTrial()) return;
    host.setAttribute("data-mz-state", "loading");
    if (!/^ca-pub-\d+$/.test(client) || !slot) {
      host.style.display = "none"; host.setAttribute("data-mz-state", "collapsed"); return;
    }
    displayUnit(host, client, slot, 'horizontal');
  }

  /* ---------- 5c. 무료 보기(30%/40% 미리보기 · 상시 무료) 3단 광고 ----------
     절대 원칙: ① 노출형 AdSense 슬롯 → ② 무료 회원 무료 시작(ZH 제외) → ③ 나라별 제휴 추천
     (KO 쿠팡 · EN Amazon US/UK · JA Amazon.co.jp korenart-22 · ZH 40% 파트너) */
  function escH(x) {
    return String(x == null ? "" : x).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c]; });
  }
  var TRIPLE_TXT = {
    "ko": {
      "aff": "이 자료와 함께 쓰면 좋은 도구",
      "badge": "추천",
      "note": "쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다."
    },
    "en": {
      "aff": "Tools that go with this",
      "badge": "PICK",
      "note": "As an Amazon Associate we earn from qualifying purchases. (Amazon.com · Amazon.co.uk)"
    },
    "ja": {
      "aff": "この資料と一緒に使う道具",
      "badge": "おすすめ",
      "note": "※ Amazonのアソシエイトとして、KORENART PRESSは適格販売により収入を得ています。"
    },
    "zh": {
      "aff": "配套實用工具",
      "badge": "推薦",
      "note": "作為 Amazon Associates 成員，我們會從符合條件的購買中獲得佣金。"
    },
    "de": {
      "aff": "Tools, die dazu passen",
      "badge": "TIPP",
      "note": "Als Amazon-Partner verdienen wir an qualifizierten Verkäufen."
    },
    "fr": {
      "aff": "Des outils qui vont avec",
      "badge": "CHOIX",
      "note": "En tant que Partenaire Amazon, nous percevons une commission sur les achats remplissant les conditions requises."
    },
    "es": {
      "aff": "Herramientas que van bien con esto",
      "badge": "RECOMENDADO",
      "note": "Como Afiliados de Amazon, obtenemos ingresos por las compras adscritas que cumplen los requisitos aplicables."
    }
  };
  function affMiniFor() {
    var lang = C.lang || "ko";
    var t = TRIPLE_TXT[lang] || TRIPLE_TXT.ko;
    var topic = C.topic || (C.slug ? topicOf(C.slug) : "default");
    var links = [];
    try { links = buildLinks(topic) || []; } catch (e) { links = []; }
    if (links.length < 3) {
      var seen = {}; links.forEach(function (l) { seen[l.url] = 1; });
      try { (buildLinks("default") || []).forEach(function (l) { if (links.length < 3 && !seen[l.url]) { seen[l.url] = 1; links.push(l); } }); } catch (e) {}
    }
    links = links.slice(0, 3);
    if (!links.length) return null;
    var box = text("div", "mz-aff mz-aff--mini");
    box.setAttribute("data-mz-aff-mini", "1");
    box.appendChild(text("p", "mz-aff__h", '<span class="mz-aff__badge">' + escH(t.badge) + '</span> ' + escH(t.aff)));
    var row = text("span", "mz-aff__row");
    links.forEach(function (l) {
      var a = document.createElement("a");
      a.href = l.url; a.target = "_blank"; a.rel = l.paid ? "noopener sponsored" : "noopener";
      a.className = "mz-aff__cta"; a.textContent = l.label + " ↗";
      if (l.store) a.title = l.store;
      if (l.goldbox || isGoldbox(l.url)) a.setAttribute("data-goldbox", "1");
      row.appendChild(a);
    });
    if (lang === "en") {
      for (var i = 0; i < links.length; i++) {
        if (links[i].ukUrl) {
          var ua = document.createElement("a");
          ua.href = links[i].ukUrl; ua.target = "_blank"; ua.rel = "noopener sponsored";
          ua.className = "mz-aff__cta mz-aff__cta--uk";
          ua.textContent = "🇬🇧 UK readers: Amazon.co.uk ↗"; ua.title = "Amazon.co.uk (UK)";
          row.appendChild(ua); break;
        }
      }
    }
    box.appendChild(row);
    box.appendChild(text("span", "mz-aff__note", escH(t.note)));
    return box;
  }
  function tripleAdUnit(host) {
    if (!host || isAdFreeOrTrial() || host.querySelector('.mz-freead')) return;
    host.style.display = "";
    while (host.firstChild) host.removeChild(host.firstChild);
    /* 2026-12-22 — 호스트(.mz-adslot) 안에는 ① AdSense + ② 제휴 도구를 담은 광고 박스(.mz-freead.mz-freead--triple,
       AD 뱃지·주황 테두리)만 둔다. '내 추천 링크 복사하기' 바는 광고마다 따로 붙이지 않고(중복 제거),
       member.fn1.js 의 단일 독립 추천 카드(#km-share-end) 하나만 광고 박스 바깥에 둔다. */
    host.className = ((host.className || "").replace(/\s*mz-freead--triple/g, "").replace(/\bmz-freead\b/g, "").replace(/\bmz-adslot\b/g, "") + " mz-adslot").replace(/^\s+/, "").replace(/\s+/g, " ");
    host.setAttribute("data-mz-state", "loading");
    var fbox = text("div", "mz-freead mz-freead--triple");
    fbox.setAttribute("data-mz-freead-box", "1");
    host.appendChild(fbox);
    /* ① 슬림 AdSense 노출 광고 */
    var adSlot = text("div", "mz-freead__ad");
    fbox.appendChild(adSlot);
    freeAdUnit(adSlot);
    /* ② 나라별 제휴 추천 — ZH(번체중문)는 40% 파트너 없이 AdSense → Amazon Associates 도구 3종 + 고지 */
    if (C.affAllowed !== false) {
      var am = null;
      try { am = affMiniFor(); } catch (e) { am = null; }
      if (am) fbox.appendChild(am);
    }
  }

  /* Keep promotions inside the visible reading flow. Never put them in a chapter list,
     a table, an answer or the purchase controls. Only leaf content changes on a turn. */
  function bookMidAPI() {
    return window.KPInline && typeof window.KPInline.mount === 'function';
  }
  function bookMidOff() {
    return !C.adsAllowed || isAdFreeOrTrial() ||
      document.documentElement.matches('.kp-adfree-trial,.kp-paid-content,.mz-adfree') ||
      (C.page === 'read' && !C.free && GATE.unlocked);
  }
  function clearBookMids() {
    document.querySelectorAll('[data-kp-book-mid]').forEach(function (node) {
      if (node.__cancelAd) node.__cancelAd();
      rmNode(node);
    });
  }
  window.KPDisplay.partner=function(box,index){
    if(bookMidOff()||!C.affAllowed)return false;
    var links=C.lang==='zh' ? [{url:'https://app.ac/LEwNPbS73',label:'Klook 旅遊體驗',paid:true}] :
      buildLinks(C.topic||topicOf(C.slug||'')).concat(buildLinks('default'));
    if(C.lang==='ko')links=[{label:KP_GOLDBOX_LABEL,url:KP_GOLDBOX_URL,paid:true}];
    links=links.filter(function(x){return x.paid&&x.label&&/^https:\/\//.test(x.url);});
    var link=links[index%links.length], disclosure=(M.affiliateDisclosure||{})[C.lang];
    if(!link||!disclosure)return false;
    var item=text('div','kpi-house'), a=text('a','kpi-link'); a.textContent=link.label+' →';
    a.href=link.url;a.target='_blank';a.rel='sponsored nofollow noopener noreferrer';
    a.style.cssText='max-width:100%;white-space:normal;overflow-wrap:anywhere;box-sizing:border-box';
    var note=text('small','kpi-copy'); note.textContent=disclosure;
    note.style.cssText='font-size:14px;line-height:1.5;overflow-wrap:anywhere';
    item.append(note,a);box.appendChild(item);return true;
  };
  function bookMid(parent, before, id, kind, guide) {
    if (!bookMidAPI() || bookMidOff() || !parent || !parent.isConnected ||
        parent.closest('.mz-off,[hidden],[aria-hidden="true"],form,figure,table,.mz-gate,.mz-gate-inline') ||
        (before && (before.parentNode !== parent || before.matches('.mz-off,[hidden],.mz-gate-inline')))) return;
    if (parent.querySelector('[data-kp-book-mid="' + id + '"]')) return;
    var node = window.KPInline.mount(parent, before, kind || 'ad', 'book-' + C.page + '-' + C.slug + '-' + id, guide || 'ai');
    if (!node) return;
    node.setAttribute('data-kp-book-mid', id);
    node.setAttribute('data-kp-book-kind', kind || 'ad');
    if (C.page === 'read' && !C.free) node.setAttribute('data-mz-preview-ad', '1');
    return node;
  }
  function bookParts(host) {
    return Array.from(host.children).filter(function (el) {
      return el.matches('p,div,article,section,figure,blockquote,ul,ol,table,pre,h2,h3,h4') &&
        !el.matches('[hidden],[aria-hidden="true"],.mz-off,.coverp,.coverfigs,.pagefoot,.ptitle,.seclabel,.chhead,.hero,.fc-wrap,.kp-w156-card,[data-reader-benefit],[data-kp-book-mid],[data-mz-ad],[data-mz-aff],.mz-gate-inline,[class^="mz-"],[class^="km-"],[class^="kp-"],.buybox,.tocpage,.backlink,.pd__buynote,.pd__price') &&
        el.getClientRects().length && el.getBoundingClientRect().height > 0;
    });
  }

  // Pick boundaries between complete blocks. Tables, exercises, media and controls stay intact.
  function bookFlow(parts, id, index, outsideCard) {
    if (parts.length < 2 || bookMidOff()) return false;
    var product = id === 'product';
    var start = parts[0].getBoundingClientRect().top;
    var height = parts[parts.length - 1].getBoundingClientRect().bottom - start;
    if (!product && height < 620) return false;
    var gap = product ? 700 : Math.max(820,Math.min(1600,Math.round(innerHeight*1.4)));
    var edge = product ? 28 : height < 1200 ? 160 : 350;
    var options = [];
    function add(part) {
      var top = part.getBoundingClientRect().top - start;
      if (top >= edge && height - top >= (outsideCard ? Math.max(edge,620) : edge)) options.push({part:part, top:top});
    }
    for (var j=1;j<parts.length;j++) {
      var part=parts[j], prev=parts[j-1];
      if (prev.matches('h2,h3,h4,.tp-sec,.chnum,.part-no') || part.parentNode!==prev.parentNode) continue;
      if (prev.matches('.qblock,.qcard,.quiz,.qch,.qtext,.qans,.qex,.exam,.question,.answer,.aud') ||
          part.matches('.qblock,.qcard,.quiz,.qch,.qtext,.qans,.qex,.exam,.question,.answer,.aud')) continue;
      if (part.previousElementSibling && part.previousElementSibling.matches('[data-fortune-card],[data-kp-book-mid],.kp-w156-card,.mz-gate-inline')) continue;
      add(part);
    }
    if (!options.length) return false;
    var desired = product ? 2 : Math.min(4,Math.max(1,Math.floor(height/Math.max(gap,innerHeight*2))));
    function choose(n) {
      var cuts=[],last=-Infinity;
      for(var i=1;i<=n;i++) {
        var target=height*i/(n+1),best=null,near=Infinity;
        for(var k=0;k<options.length;k++) {
          var choice=options[k];
          if (choice.top-last<gap || choice.top+gap*(n-i)>options[options.length-1].top) continue;
          var delta=Math.abs(target-choice.top);
          if (delta<near) {best=choice;near=delta;}
        }
        if (!best) return [];
        cuts.push(best.part); last=best.top;
      }
      return cuts;
    }
    var cuts=[];
    while(desired>0&&!cuts.length)cuts=choose(desired--);
    var inserted=false;
    var guide=index%2===0 || (outsideCard && outsideCard.dataset.w156Card==='consult') ? 'fortune' : 'ai';
    cuts.forEach(function (part, i) {
      var own=i%3===1 || (cuts.length===1 && index>1 && !outsideCard && index%4===2);
      var mode=own || cuts.length===1 ? guide : guide==='ai'?'fortune':'ai';
      var type=product?(own?'ai':'ad'):((index+i)%2?'ad':'partner');
      if (bookMid(part.parentNode,part,id+'-'+i,type,mode)) inserted=true;
    });
    return inserted;
  }
  function bindBookMids() {
    if (document.__kpBookMids) { document.__kpBookMids(); return; }
    var reader = C.page === 'read';
    var units = reader ? detectUnits() : null;
    var pages = units && units.kind === 'toggle' ? units.units : [];
    var pending = false;
    function draw() {
      pending = false;
      if (bookMidOff()) { clearBookMids(); return; }
      if (reader && !C.free && (!GATE.active || !GATE.limit || GATE.unlocked)) return;
      if (C.page === 'product') {
        var body = document.querySelector('.pdone__body');
        if (!body || body.querySelector('[data-kp-book-mid],[data-mz-midblock="product"]')) return;
        var sections = Array.from(body.children).filter(function (e) {
          return e.matches('.section') && !e.matches('[hidden],[aria-hidden=true]') && e.getClientRects().length;
        });
        if (sections.length >= 2) bookFlow(sections, 'product', 1);
        else if (sections.length) bookFlow(bookParts(sections[0]), 'product', 1);
        return;
      }
      if (pages.length) {
        var hasPageSlot = !!window.__kpV151MidAds;
        var i = pages.findIndex(function (p) { return p.matches('.active,.cur,.on') && !p.matches('.mz-off,[hidden]'); });
        if (i < 0 || (!C.free && i >= GATE.limit)) return;
        var page = pages[i];
        if (page.id === 'cover' || !page.getClientRects().length || page.querySelector('[data-kp-book-mid]')) return;
        var legacy = document.querySelector('[data-mz-mid-slot][data-mz-after-idx="' + i + '"]');
        if (hasPageSlot && page.getBoundingClientRect().height < Math.max(1500,innerHeight*2.2)) return;
        var outer = document.querySelector('[data-w156-after-idx="' + i + '"]') || legacy;
        var height = page.getBoundingClientRect().height;
        if (outer && height < 1250) return;
        if (!legacy && height<1000 && i%2===0) return;
        var inner = page.querySelector(':scope > div.sec, :scope > div.chapter, :scope > div.doc');
        var parts = bookParts(inner && inner.clientHeight > height * 0.6 ? inner : page);
        var toc = page.querySelector('.tocpage');
        var scene = page.querySelector('.story > img.scn + button.playall');
        var placed = false;
        // A contents page can span many screens. Keep each list and its heading together.
        if (toc && toc.offsetHeight > page.offsetHeight * 0.5 && toc.querySelectorAll('.tp-sec').length >= 3) {
          placed = bookFlow(bookParts(toc), 'contents-' + i, i, outer);
        }
        if (!hasPageSlot && !placed && scene && legacy && scene.offsetHeight) {
          // Never interrupt the illustration or its audio controls with an ad.
          var story = scene.parentNode;
          placed = bookMid(story.parentNode, story.nextElementSibling, 'scene-' + i, 'ai', i%3===1?'ai':'fortune');
        }
        if (!placed) {
          if (parts.length < 2 && parts[0] && parts[0].matches('div,article,section') &&
              !parts[0].matches('.story,.calc,.chk,.keycard,.quiz,.tw,.fig,.qa,.qblock,.qcard,.question,.answer,.aud')) parts = bookParts(parts[0]);
          placed = bookFlow(parts, 'page-' + i, i, outer);
        }
        if (!placed && !legacy && !outer && i>0 && i%2===1 && height>=420 && !page.matches('.coverp,.cover') && !page.querySelector('form,[contenteditable=true]')) {
          placed=bookMid(page,page.querySelector(':scope > .pagefoot'),'end-'+i,i%4===1?'ad':'partner','ai');
        }
        if (placed && legacy) {
          if (legacy.__cancelAd) legacy.__cancelAd();
          rmNode(legacy);
        }
        return;
      }
      var host = document.querySelector('main') || document.querySelector('.wrap');
      if (!host || !host.getClientRects().length) return;
      var parts = bookParts(host), id='flow';
      if (units && units.kind === 'scroll') {
        var extend = C.free && GATE.limit && host.querySelector('[data-kp-book-mid^="flow-"]');
        if (extend) id='continued';
        parts = units.units.slice(extend ? GATE.limit : 0, C.free ? units.units.length : GATE.limit).filter(function (u) {
          return !u.closest('.mz-off,[hidden],[aria-hidden=true]') && u.getClientRects().length;
        });
      }
      if (host.querySelector('[data-kp-book-mid^="' + id + '-"]')) return;
      if (parts.length === 1 && parts[0].matches('article,section,div')) parts = bookParts(parts[0]);
      bookFlow(parts, id, 1);
    }
    function schedule() {
      if (pending) return;
      pending = true;
      requestAnimationFrame(function () { try { draw(); } catch (e) { pending = false; } });
    }
    document.__kpBookMids = schedule;
    if (pages.length && window.MutationObserver) {
      var turns = new MutationObserver(schedule);
      pages.forEach(function (p) { turns.observe(p, { attributes:true, attributeFilter:['class','hidden'] }); });
    }
    ['km:member','km:reader-unlocked','korenart:reader-turn','kp:tickets-changed','kp:adfree'].forEach(function (name) {
      document.addEventListener(name, schedule);
    });
    ['load','pageshow','storage'].forEach(function (name) { window.addEventListener(name, schedule); });
    schedule();
  }

  function ensureToggleAd(kind, units) {
    function update() {
      var index = units.findIndex(function (p) { return p.matches('.active,.cur,.on') && !p.classList.contains('mz-off'); });
      var current = units[index];
      document.querySelectorAll('[data-mz-toggle-ad]').forEach(function (slot) {
        slot.hidden = slot.previousElementSibling !== current || isAdFreeOrTrial();
      });
      if (!current || isAdFreeOrTrial() || (index + 1) % 4 || index === units.length - 1) return;
      if (current.nextElementSibling && current.nextElementSibling.hasAttribute('data-mz-toggle-ad')) return;
      var host = text('div', 'mz-adslot');
      host.setAttribute('data-mz-free-ad', '1');
      host.setAttribute('data-mz-toggle-ad', '1');
      if (!C.free && !GATE.unlocked) host.setAttribute('data-mz-preview-ad', '1');
      current.after(host);
      tripleAdUnit(host);
    }
    if (!units[0].__kpAdObserver) {
      var mo = new MutationObserver(update);
      units.forEach(function (p) { mo.observe(p, { attributes: true, attributeFilter: ['class'] }); });
      units[0].__kpAdObserver = mo;
    }
    update();
  }

  function initFreeBookAds() {
    if (C.page === 'read' && bookMidAPI() && window.__CME__ && window.__CME__.panels) {
      bookPanelMids();
      return;
    }
    if (bookMidAPI() && C.adsAllowed && !(window.__CME__ && window.__CME__.panels) &&
        (C.page === 'read' || (C.page === 'tool' && (/^\/read\/[^/]+\/trial\.html$/.test(path) ||
          /^\/store\/trial\/ebook-[a-z]{2}\/(?:index\.html)?$/.test(path))))) {
      bindBookMids();
      return;
    }
    if (isAdFreeOrTrial()) return;
    if (C.page !== "read") return;
    /* W151-73581 — 정적 중간 유효타 슬롯(data-mz-mid-slot, 4화면마다 · assets/wave151/mid-ads.js)이 있으면 그쪽이 담당 → 동적 토글 광고 중복 방지 */
    if (document.querySelector('[data-mz-mid-slot]')) return;
    /* 2026-12-19 — 상시 무료 책(C.free)뿐 아니라 유료 책의 무료 미리보기 구간(잠금 전 30%/40%)에도 슬림 AdSense 광고 */
    var previewOnly = !C.free;
    if (previewOnly && !(GATE.active && !GATE.unlocked && GATE.limit > 0)) return;
    if (window.__CME__ && window.__CME__.panels) return;   /* 웹툰은 setupWebtoon/mountWebtoonRestAds 가 전담 */
    var limitPreview = previewOnly ? GATE.limit : 1e9;
    var cfg = M.freeBookAds || {};
    var every = Math.max(4, parseInt(cfg.everyPages || 4, 10));
    var main = document.querySelector("main") || document.body;

    /* 1) 장 넘김(toggle) 리더 — section.page(.active/.cur) / section.sec(.on/.cur) */
    var pages = [].slice.call(document.querySelectorAll("section.page"));
    if (pages.length >= 2) {
      ensureToggleAd("page", pages);
      return;
    }
    var secs = [].slice.call(document.querySelectorAll("section.sec"));
    if (secs.length >= 2) {
      ensureToggleAd("sec", secs);
      return;
    }

    var units = [].slice.call(document.querySelectorAll("main section.ch"));
    if (units.length < 3) units = [].slice.call(document.querySelectorAll("main > section, main .wrap > section"));
    if (units.length < 3) units = [].slice.call(document.querySelectorAll("main section"));
    units = units.filter(function (u, i, arr) { return arr.indexOf(u) === i && !(u.parentElement && u.parentElement.closest("section.sec, section.ch")); });
    if (units.length >= 3) {
      units.forEach(function (unit, i) {
        if ((i + 1) % every || i >= limitPreview - 1 || i === units.length - 1 || unit.closest('.mz-off')) return;
        if (unit.nextElementSibling && unit.nextElementSibling.hasAttribute('data-mz-scroll-ad')) return;
        var host = text('div', 'mz-adslot');
        host.setAttribute('data-mz-free-ad','1');
        host.setAttribute('data-mz-scroll-ad','1');
        if (previewOnly) host.setAttribute('data-mz-preview-ad','1');
        unit.after(host);
        tripleAdUnit(host);
      });
      return;
    }

    /* 3) 그 밖의 단일 화면 리더(도구형): 아래쪽에 광고 자리 1개 */
    if (document.querySelector('[data-mz-single-ad]')) return;
    var single = text("div", "mz-adslot");
    single.setAttribute("data-mz-free-ad", "1");
    single.setAttribute("data-mz-single-ad", "1");
    if (previewOnly) single.setAttribute("data-mz-preview-ad", "1");
    var anchor2 = main.querySelector("h2");
    if (anchor2 && anchor2.parentNode) {
      var stop = anchor2;
      for (var k = 0; k < 3 && stop.nextElementSibling; k++) stop = stop.nextElementSibling;
      stop.parentNode.insertBefore(single, stop.nextSibling);
    } else main.appendChild(single);
    tripleAdUnit(single);
    single.setAttribute("data-mz-ad-reason", "start");
  }

  function initGate() {
    if (C.page !== "read") return;
    loadReaderMember();
    if (freeReader) {
      GATE.active = false;
      GATE.unlocked = true;
      /* 웹툰 리더는 잠긴 회차 그림·회차 머리말이 HTML에 정적으로 class="mz-off" 로 박혀 있다.
         무료 개방 스위치가 켜졌을 때만 그 정적 잠금을 걷어 전권을 보여 준다(HTML 파일은 그대로). */
      if (WEB_READ_ALL_FREE) {
        try {
          [].slice.call(document.querySelectorAll(".mz-off")).forEach(function (el) { el.classList.remove("mz-off"); });
        } catch (eRO) {}
      }
      syncReaderAccess();
      return;
    }
    GATE.active = true;
    GATE.initY = window.scrollY || 0;
    syncReaderAccess();
    bindGateDom();
    loadCheckout(function () { fillGateDom(); });
    var U = detectUnits();
    if (!U) return;
    if (U.kind === "toggle") setupToggle(U);
    else if (U.kind === "scroll") setupScroll(U);
    else if (U.kind === "flat") setupFlat(U);
    else if (U.kind === "webtoon") setupWebtoon();
  }

  /* 우측 하단 플로팅 '맨 위로(↑)' 버튼 — 스크롤 300px 이상 + 모달 열림 중 숨김 */
  function mountTopBtn() {
    if (document.querySelector('.mz-top[data-mz-topbtn]')) return;
    var lbl = { ko: "맨 위로", en: "Back to top", ja: "ページの先頭へ", zh: "回到頂部", de: "Nach oben", fr: "Haut de page", es: "Volver arriba" };
    var btn = document.createElement("button");
    btn.type = "button"; btn.className = "mz-top"; btn.setAttribute("data-mz-topbtn", "1");
    btn.innerHTML = '<span aria-hidden="true">↑</span>';
    btn.setAttribute("aria-label", lbl[shareLang()] || lbl.ko);
    btn.title = lbl[shareLang()] || lbl.ko;
    document.body.appendChild(btn);
    var raf = null;
    function modalOpen() {
      if (GATE.modalOpen) return true;
      var g = document.getElementById("mz-gate");
      if (g && g.classList.contains("on")) return true;
      var ov = document.getElementById("km-overlay");
      if (ov && !ov.hidden) return true;
      return false;
    }
    function sync() {
      raf = null;
      var y = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0;
      var on = y >= 300 && !modalOpen();
      if (on) btn.classList.add("on"); else btn.classList.remove("on");
    }
    function queue() { if (!raf) raf = setTimeout(sync, 90); }
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    btn.addEventListener("click", function () {
      try { window.scrollTo({ top: 0, behavior: "smooth" }); }
      catch (e) { window.scrollTo(0, 0); }
    });
    /* 잠금 창이 열리고 닫힐 때도 즉시 반영 */
    var g = document.getElementById("mz-gate");
    if (g && window.MutationObserver) {
      try { new MutationObserver(sync).observe(g, { attributes: true, attributeFilter: ["class", "aria-hidden"] }); } catch (e) {}
    }
    var ov = document.getElementById("km-overlay");
    if (ov && window.MutationObserver) {
      try { new MutationObserver(sync).observe(ov, { attributes: true, attributeFilter: ["hidden", "class"] }); } catch (e) {}
    }
    sync();
  }

  /* ============================================================
     6. 🖨️ 인쇄 버튼 · 친절한 안내 모달 · A4 Print (2026-12-20)
        - 모든 책/리더 상단 바에 현지어 인쇄 버튼 딱 1개 (스토어 목록·상세·회원 페이지 제외)
        - 클릭 → 광고·배너 제외 + 실제 DOM 기준 인쇄 범위(미리보기/전체) 안내 + 2가지 버튼
        - [지금 보는 이 페이지만] .mz-print-current / [열람 가능한 전체] .mz-print-all
        - 잠긴 .mz-off 는 어떤 모드에서도 인쇄되지 않는다 (member.css @media print)
     ============================================================ */
  var PRINT_TXT = {
    ko: {
      btn: "인쇄", title: "인쇄 안내",
      lead: "광고·배너·메뉴·버튼은 자동으로 제외되고, 본문과 도표만 A4 종이에 맞게 깔끔하게 인쇄됩니다.",
      scopeK: "인쇄 범위",
      previewRange: "1 ~ {N}{U} (미리보기)",
      paidRange: "전체 {N}{U} (구매 완료)",
      fullRange: "전체 {N}{U} (열람 가능)",
      lockedNote: "잠긴 나머지 {M}{U}은 인쇄되지 않습니다.",
      curNow: "지금 보는 {U}: {C} / {N}",
      btnCur: "📄 지금 보는 이 페이지만 인쇄",
      btnAll: "📚 열람 가능한 전체 인쇄 · PDF 저장",
      tip: "PDF로 저장하려면 인쇄 창의 ‘대상’에서 <b>PDF로 저장</b>을 고르세요.",
      close: "닫기"
    },
    en: {
      btn: "Print", title: "Print Guide",
      lead: "Ads, banners, menus and buttons are automatically left out — only the main text and diagrams are printed, neatly fitted to A4 paper.",
      scopeK: "Print range",
      previewRange: "{UC} 1–{N} (free preview)",
      paidRange: "All {N} {U} (purchased)",
      fullRange: "All {N} {U} (available)",
      lockedNote: "The remaining {M} {U} stay locked and are not printed.",
      curNow: "Current {U1}: {C} / {N}",
      btnCur: "📄 Print just this page",
      btnAll: "📚 Print all accessible pages · Save as PDF",
      tip: "To save as PDF, choose <b>Save as PDF</b> as the destination in the print dialog.",
      close: "Close"
    },
    ja: {
      btn: "印刷", title: "印刷のご案内",
      lead: "広告・バナー・メニュー・ボタンは自動で除外され、本文と図表だけがA4用紙に合わせてきれいに印刷されます。",
      scopeK: "印刷範囲",
      previewRange: "1〜{N}{U}（無料プレビュー）",
      paidRange: "全{N}{U}（購入済み）",
      fullRange: "全{N}{U}（閲覧可能）",
      lockedNote: "残り{M}{U}はロック中のため印刷されません。",
      curNow: "現在の{U}：{C} / {N}",
      btnCur: "📄 今表示しているこのページだけ印刷",
      btnAll: "📚 閲覧可能な全ページを印刷・PDF保存",
      tip: "PDF保存は、印刷画面の送信先で<b>「PDFに保存」</b>を選んでください。",
      close: "閉じる"
    },
    zh: {
      btn: "列印", title: "列印說明",
      lead: "廣告、橫幅、選單與按鈕會自動排除，只將正文與圖表依 A4 紙張美觀列印。",
      scopeK: "列印範圍",
      previewRange: "第 1～{N} {U}（免費試閱）",
      paidRange: "全部 {N} {U}（已購買）",
      fullRange: "全部 {N} {U}（可閱讀）",
      lockedNote: "其餘 {M} {U} 為鎖定內容，不會列印。",
      curNow: "目前位置：{C} / {N} {U}",
      btnCur: "📄 只列印目前這一頁",
      btnAll: "📚 列印全部可閱讀內容 · 儲存 PDF",
      tip: "若要存成 PDF，請在列印視窗的「目的地」選擇<b>「另存為 PDF」</b>。",
      close: "關閉"
    },
    de: {
      btn: "Drucken", title: "Druckhinweis",
      lead: "Anzeigen, Banner, Menüs und Schaltflächen werden automatisch weggelassen — nur Text und Abbildungen werden sauber auf A4 gedruckt.",
      scopeK: "Druckbereich",
      previewRange: "1–{N} {U} (Vorschau)",
      paidRange: "Alle {N} {U} (gekauft)",
      fullRange: "Alle {N} {U} (lesbar)",
      lockedNote: "Die übrigen {M} {U} bleiben gesperrt und werden nicht gedruckt.",
      curNow: "Aktuell {U1}: {C} / {N}",
      btnCur: "📄 Nur diese Seite drucken",
      btnAll: "📚 Alle lesbaren Seiten drucken · als PDF speichern",
      tip: "Zum Speichern als PDF wählen Sie im Druckdialog als Ziel <b>Als PDF speichern</b>.",
      close: "Schließen"
    },
    fr: {
      btn: "Imprimer", title: "Guide d’impression",
      lead: "Publicités, bannières, menus et boutons sont automatiquement exclus — seuls le texte et les figures sont imprimés proprement au format A4.",
      scopeK: "Plage d’impression",
      previewRange: "1–{N} {U} (aperçu)",
      paidRange: "Tout {N} {U} (acheté)",
      fullRange: "Tout {N} {U} (disponible)",
      lockedNote: "Les {M} {U} restantes restent verrouillées et ne sont pas imprimées.",
      curNow: "Actuel {U1} : {C} / {N}",
      btnCur: "📄 Imprimer uniquement cette page",
      btnAll: "📚 Imprimer toutes les pages disponibles · Enregistrer en PDF",
      tip: "Pour enregistrer en PDF, choisissez <b>Enregistrer au format PDF</b> comme destination dans la fenêtre d’impression.",
      close: "Fermer"
    },
    es: {
      btn: "Imprimir", title: "Guía de impresión",
      lead: "Los anuncios, banners, menús y botones se excluyen automáticamente — solo se imprime el texto y las figuras, ajustado a papel A4.",
      scopeK: "Rango de impresión",
      previewRange: "1–{N} {U} (vista previa)",
      paidRange: "Todo {N} {U} (comprado)",
      fullRange: "Todo {N} {U} (disponible)",
      lockedNote: "Las {M} {U} restantes siguen bloqueadas y no se imprimen.",
      curNow: "Actual {U1}: {C} / {N}",
      btnCur: "📄 Imprimir solo esta página",
      btnAll: "📚 Imprimir todas las páginas disponibles · Guardar en PDF",
      tip: "Para guardar en PDF, elige <b>Guardar como PDF</b> como destino en el diálogo de impresión.",
      close: "Cerrar"
    }
  };
  var PRINT_UNIT = {
    ko: { page: { U: "화면", UC: "화면", U1: "화면" }, comic: { U: "컷", UC: "컷", U1: "컷" } },
    en: { page: { U: "pages", UC: "Pages", U1: "page" }, comic: { U: "cuts", UC: "Cuts", U1: "cut" } },
    ja: { page: { U: "ページ", UC: "ページ", U1: "ページ" }, comic: { U: "コマ", UC: "コマ", U1: "コマ" } },
    zh: { page: { U: "頁", UC: "頁", U1: "頁" }, comic: { U: "格", UC: "格", U1: "格" } },
    de: { page: { U: "Seiten", UC: "Seiten", U1: "Seite" }, comic: { U: "Panels", UC: "Panels", U1: "Panel" } },
    fr: { page: { U: "pages", UC: "Pages", U1: "page" }, comic: { U: "cases", UC: "Cases", U1: "case" } },
    es: { page: { U: "páginas", UC: "Páginas", U1: "página" }, comic: { U: "viñetas", UC: "Viñetas", U1: "viñeta" } }
  };
  var PRINT_MODAL_ID = "mz-print-modal";

  /* 2026-12-23 — 인앱 브라우저(네이버·카카오톡 등)는 window.print() 가 열리지 않는다 → 친절 안내 토스트 */
  var PRINT_INAPP_TXT = {
    ko: "📱 네이버·카카오톡 같은 앱 안에서는 인쇄 창이 열리지 않아요. 오른쪽 위 ⋮ → ‘다른 브라우저로 열기(크롬)’ 후 인쇄해 주세요.",
    en: "📱 Print dialogs don't open inside in-app browsers like Naver or KakaoTalk. Tap ⋮ (top right) → ‘Open in browser (Chrome)’ and print from there.",
    ja: "📱 Naver や KakaoTalk などのアプリ内ブラウザでは印刷画面が開きません。右上の ⋮ →「ブラウザで開く（Chrome）」から印刷してください。",
    zh: "📱 在 Naver、KakaoTalk 等 App 內建瀏覽器中無法開啟列印視窗。請點右上角 ⋮ →「以其他瀏覽器開啟（Chrome）」後再列印。",
    de: "📱 In In-App-Browsern wie Naver oder KakaoTalk öffnet sich kein Druckdialog. Oben rechts ⋮ → „In anderem Browser öffnen (Chrome)“ und dort drucken.",
    fr: "📱 La fenêtre d’impression ne s’ouvre pas dans les navigateurs intégrés (Naver, KakaoTalk…). En haut à droite ⋮ → « Ouvrir dans un navigateur (Chrome) », puis imprimez.",
    es: "📱 El diálogo de impresión no se abre en navegadores integrados como Naver o KakaoTalk. Arriba a la derecha ⋮ → «Abrir en navegador (Chrome)» y luego imprima."
  };
  function printInApp() {
    try { return /NAVER|KAKAOTALK|Instagram|FBAN|FBAV|Line\//i.test(navigator.userAgent || ""); } catch (e) { return false; }
  }
  function printInappMsg() {
    var l = String(C.lang || (document.documentElement.getAttribute("lang") || "ko")).toLowerCase().slice(0, 2);
    return PRINT_INAPP_TXT[l] || PRINT_INAPP_TXT.ko;
  }
  function printToast(msg) {
    try {
      var t = document.getElementById("mz-print-toast");
      if (!t) { t = document.createElement("div"); t.id = "mz-print-toast"; t.setAttribute("role", "status"); t.setAttribute("aria-live", "polite"); document.body.appendChild(t); }
      t.textContent = msg;
      t.className = "mz-print-toast on";
      clearTimeout(t.__tm);
      t.__tm = setTimeout(function () { t.className = "mz-print-toast"; }, 7000);
    } catch (e) {}
  }

  function printIsOff(el) {
    if (!el) return true;
    return el.classList.contains("mz-off") || !!(el.closest && el.closest(".mz-off"));
  }
  function printKindOf(U) {
    if (!U) return "";
    if (U.kind === "webtoon") return "webtoon";
    if (U.kind === "toggle") {
      var u0 = U.units && U.units[0];
      return (u0 && u0.tagName === "SECTION" && u0.classList.contains("sec")) ? "sec" : "page";
    }
    if (U.kind === "scroll") {
      var s0 = U.units && U.units[0];
      if (!s0) return "";
      if (s0.classList.contains("chapter")) return "chapter";
      if (s0.tagName === "SECTION" && s0.classList.contains("ch")) return "ch";
      /* 레거시 책 리더(petcare·holdem·go)의 main > section 챕터만. 도구·키트(card section)는 제외 */
      if (s0.tagName === "SECTION" && s0.parentElement && s0.parentElement.tagName === "MAIN") return "section";
      return "";
    }
    return "";   /* flat(h2) 등은 인쇄 버튼 미탑재 */
  }

  /* 실제 DOM에서 인쇄 범위 계산 — 잠긴 .mz-off 제외 */
  function printScope() {
    var U = null;
    try { U = detectUnits(); } catch (e) { U = null; }
    var kind = printKindOf(U);
    if (!kind) return null;
    var lang = shareLang();
    var sc = { kind: kind, lang: lang, unitType: kind === "webtoon" ? "comic" : "page",
               total: 0, accessible: 0, locked: 0, current: 0, curEl: null, curFigs: [], curEpEl: null, curEp: 1 };

    if (kind === "webtoon") {
      var panels = (window.__CME__ && window.__CME__.panels) || [];
      var figs = [].slice.call(document.querySelectorAll("#scroll > figure"));
      var accFigs = figs.filter(function (f) {
        var im = f.querySelector("img[data-i]");
        return !!im && !printIsOff(f) && !printIsOff(im);
      });
      sc.total = panels.length || figs.length || GATE.total || 0;
      sc.accessible = accFigs.length;
      if (!sc.accessible && sc.total) sc.accessible = Math.min(sc.total, GATE.limit || sc.total);
      sc.locked = Math.max(0, sc.total - sc.accessible);
      if (!sc.total) return null;

      var idx = 0, pageMode = document.body.classList.contains("page");
      var slideStart = 0, slideEnd = 0;
      if (pageMode) {
        var pager = document.getElementById("pager");
        var slides = pager ? [].slice.call(pager.querySelectorAll(".slide")).filter(function (s) {
          return !(s.dataset && s.dataset.s === "cta");
        }) : [];
        if (pager && slides.length) {
          var w = pager.clientWidth || 1;
          var sl = Math.max(0, Math.min(slides.length - 1, Math.round(pager.scrollLeft / w)));
          var g = Math.max(1, slides[0].querySelectorAll("img").length);
          slideStart = sl * g;
          slideEnd = Math.min(sc.accessible, slideStart + g);
          idx = Math.min(Math.max(0, sc.accessible - 1), slideStart);
          sc.pageMode = true;
        }
      }
      if (!sc.pageMode) {
        var mid = window.innerHeight * 0.42;
        for (var i = 0; i < accFigs.length; i++) {
          var im2 = accFigs[i].querySelector("img[data-i]");
          if (accFigs[i].getBoundingClientRect().top <= mid) idx = parseInt(im2.getAttribute("data-i"), 10) || 0;
        }
        if ((window.scrollY || 0) < 40) idx = 0;
      }
      idx = Math.max(0, Math.min(Math.max(0, sc.accessible - 1), idx));
      sc.current = idx;
      var curEp = (panels[idx] && panels[idx].ep) || 1;
      sc.curEp = curEp;
      var sel = [];
      if (sc.pageMode) {
        accFigs.forEach(function (f) {
          var di = parseInt(f.querySelector("img[data-i]").getAttribute("data-i"), 10);
          if (di >= slideStart && di < slideEnd) sel.push(f);
        });
      } else {
        accFigs.forEach(function (f) {
          var di = parseInt(f.querySelector("img[data-i]").getAttribute("data-i"), 10);
          if (panels[di] && panels[di].ep === curEp) sel.push(f);
        });
      }
      sc.curFigs = sel;
      var epEl = document.getElementById("ep" + curEp);
      sc.curEpEl = (epEl && !printIsOff(epEl)) ? epEl : null;
    } else {
      var units = (U && U.units) || [];
      if (!units.length) return null;
      sc.total = units.length;
      sc.accessible = units.filter(function (u) { return !printIsOff(u); }).length;
      sc.locked = Math.max(0, sc.total - sc.accessible);
      var cls = U.activeClass || "";
      var cur = -1, k, u;
      if (U.kind === "toggle") {
        for (k = 0; k < units.length; k++) {
          u = units[k];
          if (u.classList.contains(cls) || u.classList.contains("active") || u.classList.contains("on") || u.classList.contains("cur")) {
            if (!printIsOff(u)) { cur = k; break; }
          }
        }
      }
      if (cur < 0) {
        var mid2 = window.innerHeight * 0.42;
        for (k = 0; k < units.length; k++) {
          if (printIsOff(units[k])) continue;
          if (units[k].getBoundingClientRect().top <= mid2) cur = k;
        }
      }
      if (cur < 0 || printIsOff(units[cur])) {
        cur = 0;
        for (k = 0; k < units.length; k++) { if (!printIsOff(units[k])) { cur = k; break; } }
      }
      sc.current = cur;
      sc.curEl = units[cur] || null;
    }

    if (sc.accessible < sc.total) sc.state = "preview";
    else if (GATE.active && GATE.unlocked && !C.free) sc.state = "paid";
    else sc.state = "full";
    return sc;
  }

  function printFill(tpl, map) {
    return String(tpl).replace(/\{(\w+)\}/g, function (m, k) { return map[k] != null ? map[k] : m; });
  }
  function printTexts(sc) {
    var lang = sc.lang || "ko";
    var T = PRINT_TXT[lang] || PRINT_TXT.ko;
    var U = (PRINT_UNIT[lang] || PRINT_UNIT.ko)[sc.unitType] || PRINT_UNIT.ko.page;
    var map = { N: sc.accessible, T: sc.total, M: sc.locked, C: sc.current + 1, U: U.U, UC: U.UC, U1: U.U1 };
    var range;
    if (sc.state === "preview") range = printFill(T.previewRange, map);
    else if (sc.state === "paid") range = printFill(T.paidRange, map);
    else range = printFill(T.fullRange, map);
    var note = sc.locked > 0 ? printFill(T.lockedNote, map) : "";
    var cur = printFill(T.curNow, map);
    return { T: T, range: range, rangeCls: "mz-print-modal__range--" + sc.state, note: note, cur: cur };
  }

  function printModalEl() { return document.getElementById(PRINT_MODAL_ID); }
  function buildPrintModal() {
    var m = printModalEl();
    if (m) return m;
    m = text("div", "mz-print-modal");
    m.id = PRINT_MODAL_ID;
    m.setAttribute("role", "dialog");
    m.setAttribute("aria-modal", "true");
    m.setAttribute("aria-labelledby", "mz-print-title");
    m.setAttribute("aria-hidden", "true");
    m.innerHTML =
      '<div class="mz-print-modal__card" role="document">' +
        '<button type="button" class="mz-print-modal__x" aria-label="Close">✕</button>' +
        '<div class="mz-print-modal__ico" aria-hidden="true">🖨️</div>' +
        '<h2 class="mz-print-modal__h" id="mz-print-title"></h2>' +
        '<p class="mz-print-modal__lead"></p>' +
        '<div class="mz-print-modal__scope">' +
          '<span class="mz-print-modal__scope-k"></span>' +
          '<b class="mz-print-modal__scope-v"></b>' +
          '<small class="mz-print-modal__scope-cur"></small>' +
          '<small class="mz-print-modal__scope-note"></small>' +
        '</div>' +
        '<div class="mz-print-modal__btns">' +
          '<button type="button" class="mz-print-modal__btn mz-print-modal__btn--cur"></button>' +
          '<button type="button" class="mz-print-modal__btn mz-print-modal__btn--all"></button>' +
        '</div>' +
        '<p class="mz-print-modal__tip"></p>' +
      '</div>';
    document.body.appendChild(m);
    m.querySelector(".mz-print-modal__x").addEventListener("click", closePrintModal);
    m.addEventListener("click", function (e) { if (e.target === m) closePrintModal(); });
    m.querySelector(".mz-print-modal__btn--cur").addEventListener("click", function () { printNow("current"); });
    m.querySelector(".mz-print-modal__btn--all").addEventListener("click", function () { printNow("all"); });
    return m;
  }

  function closePrintModal() {
    var m = printModalEl();
    if (!m) return;
    m.classList.remove("on");
    m.setAttribute("aria-hidden", "true");
  }

  function clearPrintState() {
    var h = document.documentElement;
    h.classList.remove("mz-print-current", "mz-print-all");
    [].slice.call(document.querySelectorAll(".mz-print-unit")).forEach(function (el) { el.classList.remove("mz-print-unit"); });
  }

  function openPrintModal() {
    var sc = printScope();
    if (!sc) { try { window.print(); } catch (e) {} return; }
    var m = buildPrintModal();
    var tx = printTexts(sc);
    var T = tx.T;
    m.querySelector(".mz-print-modal__h").textContent = T.title;
    m.querySelector(".mz-print-modal__lead").textContent = T.lead;
    m.querySelector(".mz-print-modal__scope-k").textContent = T.scopeK;
    var v = m.querySelector(".mz-print-modal__scope-v");
    v.textContent = tx.range;
    v.className = "mz-print-modal__scope-v " + tx.rangeCls;
    var curEl = m.querySelector(".mz-print-modal__scope-cur");
    curEl.textContent = tx.cur;
    curEl.style.display = tx.cur ? "" : "none";
    var noteEl = m.querySelector(".mz-print-modal__scope-note");
    noteEl.textContent = tx.note || "";
    noteEl.style.display = tx.note ? "" : "none";
    m.querySelector(".mz-print-modal__btn--cur").textContent = T.btnCur;
    m.querySelector(".mz-print-modal__btn--all").textContent = T.btnAll;
    m.querySelector(".mz-print-modal__tip").innerHTML = T.tip;
    if (printInApp() || typeof window.print !== "function") {
      try { m.querySelector(".mz-print-modal__tip").innerHTML = T.tip + '<br><b style="color:#B45309">' + printInappMsg() + '</b>'; } catch (e) {}
    }
    m.querySelector(".mz-print-modal__x").setAttribute("aria-label", T.close);
    clearPrintState();
    m.classList.add("on");
    m.setAttribute("aria-hidden", "false");
    var fb = m.querySelector(".mz-print-modal__btn--cur");
    if (fb && fb.focus) { try { fb.focus({ preventScroll: true }); } catch (e) {} }
  }

  function printNow(mode) {
    var sc = printScope();
    var h = document.documentElement;
    if (!sc) { closePrintModal(); try { window.print(); } catch (e) {} return; }
    clearPrintState();
    h.classList.add("mz-reader", "mz-kind-" + sc.kind);
    closePrintModal();
    if (mode === "current") {
      h.classList.add("mz-print-current");
      if (sc.kind === "webtoon") {
        (sc.curFigs || []).forEach(function (f) { f.classList.add("mz-print-unit"); });
        if (sc.curEpEl) sc.curEpEl.classList.add("mz-print-unit");
      } else if (sc.curEl) {
        sc.curEl.classList.add("mz-print-unit");
      }
    } else {
      h.classList.add("mz-print-all");
    }
    /* print() 직후(대화상자가 닫히면 afterprint) 원래 화면으로 복구 */
    setTimeout(function () {
      try { window.print(); } catch (e) { clearPrintState(); }
      if (printInApp() || typeof window.print !== "function") setTimeout(function () { printToast(printInappMsg()); }, 350);
    }, 60);
  }

  window.addEventListener("afterprint", clearPrintState);
  document.addEventListener("keydown", function (e) {
    var m = printModalEl();
    if (e.key === "Escape" && m && m.classList.contains("on")) { e.preventDefault(); closePrintModal(); }
  });

  function printHeaderHost() {
    var topbar = document.querySelector(".topbar");
    if (topbar) return topbar;
    var ht = document.querySelector("header.top");
    if (ht) return ht.querySelector(".topin") || ht;
    var dt = document.querySelector("body > .top, body > div.top");
    if (dt) return dt;
    var hd = document.querySelector("body > header") || document.querySelector("header");
    if (hd) return hd;
    return null;
  }

  /* 2026-12-20 — 모든 책 리더 상단에 🏠 메인 버튼(1터치로 해당 언어 메인 스토어 이동). 인쇄물에는 숨김 */
  var HOME_TXT = { ko: "🏠 메인", en: "🏠 Home", ja: "🏠 ホーム", zh: "🏠 首頁", de: "🏠 Start", fr: "🏠 Accueil", es: "🏠 Inicio" };
  function mountHomeBtn() {
    if (C.page !== "read") return;
    if (document.querySelector(".mz-homebtn")) return;
    var host = printHeaderHost();
    if (!host) return;
    var lang = shareLang();
    var a = document.createElement("a");
    // The store logo already links to this language's home on newer readers.
    var logo = host.querySelector('a.ux-tlogo[href]');
    if (logo && logo.href === location.origin + "/store/" + lang + "/") return;
    a.className = "mz-homebtn";
    a.setAttribute("data-mz-homebtn", "1");
    a.href = "/store/" + lang + "/";
    a.textContent = HOME_TXT[lang] || HOME_TXT.ko;
    host.appendChild(a);
  }

  function mountPrint() {
    if (C.page !== "read") return;              /* 스토어 목록·상세·회원 페이지 제외 */
    mountHomeBtn();
    if (document.querySelector(".mz-printbtn")) return;
    var U = null;
    try { U = detectUnits(); } catch (e) { U = null; }
    var kind = printKindOf(U);
    if (!kind) return;                           /* .page / .sec / .ch / .chapter / 웹툰(.ep) 리더만 */
    var host = printHeaderHost();
    if (!host) return;
    var lang = shareLang();
    var T = PRINT_TXT[lang] || PRINT_TXT.ko;
    var btn = text("button", "mz-printbtn");
    btn.type = "button";
    btn.setAttribute("data-mz-printbtn", "1");
    btn.setAttribute("aria-haspopup", "dialog");
    btn.innerHTML = '<span class="mz-printbtn__i" aria-hidden="true">🖨️</span><span class="mz-printbtn__t"></span>';
    btn.querySelector(".mz-printbtn__t").textContent = T.btn;
    btn.addEventListener("click", function (e) { e.preventDefault(); openPrintModal(); });
    /* 2026-12-22 — 리더 슬림화: S/M/L 글씨 크기 버튼이 있던 .grp 자리에 🖨 인쇄 버튼 배치, 별도 인쇄 줄 없음 */
    var grp = host.querySelector ? host.querySelector(".grp") : null;
    if (grp) {
      var dk = grp.querySelector("#dark");
      if (dk) grp.insertBefore(btn, dk); else grp.appendChild(btn);
    } else host.appendChild(btn);
    document.documentElement.classList.add("mz-reader", "mz-kind-" + kind);
  }

  /* ---------- GAMEOK+ PWA 연동 훅 (2026-12-21) ----------
     책 리더 화면을 넘길 때마다 document 에 'korenart:reader-turn' 이벤트를 보내고,
     window.GameokPWA.bookView() 가 있으면 안전하게 호출한다(없으면 아무 것도 안 함).
     → GAMEOK 놀이터 pwa.js(pwa.js 의 KP.pwa.bookView)는 이 호출을 화면 열람 횟수로 세어
       6번째 열람에서 '앱으로 보시면 책 무료 무료 회원 혜택 5장' 안내를 1회 띄운다.
     이미 설치됨/앱(standalone)으로 실행 중이면 아예 호출하지 않는다(미노출 유지).
     ※ 옵셔널 체이닝(?.)은 구형 브라우저에서 이 파일 전체 파싱을 깨므로 쓰지 않는다. */
  function initGameokReaderHook() {
    if (C.page !== "read") return;
    var installed = false;
    try {
      installed = (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
    } catch (e) {}
    try { if (lsGet("knplay_installed_v1") === "1") installed = true; } catch (e) {}
    if (installed) return;

    var views = 0, lastKey = "", lastPage = null, lastIndex = -1;
    function posKey() {
      try {
        if (window.__reader && window.__reader.state && typeof window.__reader.state.idx === "number") {
          return "i" + window.__reader.state.idx;
        }
        var act = document.querySelector(".page.active");
        if (act) {
          var all = document.getElementsByClassName("page");
          if (act === lastPage && all[lastIndex] === act) return "p" + lastIndex;
          lastPage = act;
          lastIndex = Array.prototype.indexOf.call(all, act);
          if (lastIndex >= 0) return "p" + lastIndex;
        }
        if (document.querySelector("#scroll figure, .ephead")) {
          var y = window.pageYOffset || document.documentElement.scrollTop || 0;
          return "s" + Math.floor(y / Math.max(240, (window.innerHeight || 800) * 0.85));
        }
        var pos = document.getElementById("pos");
        if (pos && pos.textContent) return "t" + pos.textContent.trim();
      } catch (e) {}
      return "";
    }
    function turn(key) {
      if (!key || key === lastKey) return;
      lastKey = key;
      views += 1;
      try {
        document.dispatchEvent(new CustomEvent("korenart:reader-turn", { detail: { views: views, key: key } }));
      } catch (e) {}
      try {
        if (window.GameokPWA && typeof window.GameokPWA.bookView === "function") window.GameokPWA.bookView();
      } catch (e) {}
    }
    setTimeout(function () { try { turn(posKey() || "start"); } catch (e) {} }, 300);
    var turnTimer;
    function watchTurns() {
      clearInterval(turnTimer);
      if (!document.hidden) turnTimer = setInterval(function () { try { turn(posKey()); } catch (e) {} }, 600);
    }
    document.addEventListener('visibilitychange', watchTurns);
    watchTurns();
  }

  /* ---------- 실행 ---------- */
  ready(function () {
    try {
      if (DBG) document.documentElement.setAttribute("data-mz", JSON.stringify({ page: C.page, lang: C.lang, slug: C.slug, ads: C.adsAllowed, aff: C.affAllowed, topic: C.topic || (C.slug ? topicOf(C.slug) : "") }));
      injectCss();
      mountTopBtn();
      syncDisplay();
      document.querySelectorAll('[data-mz-static-ad] .mz-freead__ad ins.adsbygoogle').forEach(function (ad) {
        var parent = ad.parentElement;
        ad.remove();
        if (!isAdFreeOrTrial()) freeAdUnit(parent);
      });
      mountAds();
      mountPickleTop();
      /* W151-73581-BANNER — 첫 렌더가 상수 초기화보다 먼저 돌 수 있어, 스크립트 평가가 끝난 뒤 한 번 더 슬롯을 맞춘다 */
      setTimeout(function () { try { syncLangSlots(); } catch (eS1) {} }, 80);
      mountReaderFlag();
      watchLang();
      mountAff();
      mountMidBlocks();
      mountShare();
      initGate();
      try { initReadingReward(); } catch (e) {}
      initFreeBookAds();
      mountPrint();
      initGameokReaderHook();
      try { initFigureZoom(); initSvgTextFix(); } catch (e) {}
      try { applyAdFreeMode(); } catch (e) {}
      /* 회원 로그인 상태가 바뀌면(km:member) 상단 무료 회원·친구초대 배너·무광고 구독 모드도 즉시 갱신 */
      document.addEventListener("km:member", function () { try { syncReaderAccess(); } catch (e) {} try { applyAdFreeMode(); } catch (e) {} try { syncLangSlots(); } catch (e) {} });
      document.addEventListener('km:reader-unlocked', syncDisplay);
      window.addEventListener('storage', function (event) {
        if (!event.key || /member|adfree/.test(event.key)) syncDisplay();
      });
      window.addEventListener('pageshow', syncDisplay);
      if (C.page === "read") {
        window.addEventListener('load', syncReaderAccess);
        window.addEventListener('pageshow', syncReaderAccess);
        window.addEventListener('storage', function (event) {
        if (!event.key || event.key === "korenart_member_token_v1") syncReaderAccess();
        });
      }
      /* member.js(defer) 초기화가 끝난 load 시점에 로그인 상태로 상단 배너 버튼 문구를 한 번 더 맞춘다 */
      window.addEventListener("load", function () { try { syncLangSlots(); } catch (e) {} });
      MZ_READY = true;
    } catch (e) { if (window.console && console.warn) console.warn("monetize:", e); }
  });
  /*::MZ_FIGZOOM_20261221:: 2026-12-21 공용 리더 — 도표 클릭 전체화면 확대 토글 + 작은 SVG 글씨 최소 크기 보정 */
  var FIGZOOM_TXT = {
    "ko": "다시 누르면 원래대로 돌아갑니다",
    "en": "Tap anywhere to return",
    "ja": "もう一度タップで元に戻ります",
    "zh": "再次點擊即可返回",
    "de": "Erneut tippen, um zurückzukehren",
    "fr": "Appuyez à nouveau pour revenir",
    "es": "Pulsa de nuevo para volver"
  };
  function figzoomLang() {
    var l = (document.documentElement.getAttribute('lang') || "ko").toLowerCase();
    if (/^(ko|kr)/.test(l)) return "ko";
    if (/^ja/.test(l)) return "ja";
    if (/^zh/.test(l)) return "zh";
    if (/^de/.test(l)) return "de";
    if (/^fr/.test(l)) return "fr";
    if (/^es/.test(l)) return "es";
    return "en";
  }
  var FIGZOOM = { el: null };
  function figzoomFit() {
    var o = document.getElementById("mz-figzoom");
    if (!o) return;
    var holder = o.querySelector(".mz-figzoom__svg");
    var svg = holder && holder.querySelector("svg");
    if (!svg) return;
    var vb = svg.viewBox && svg.viewBox.baseVal;
    if (!vb || !vb.width || !vb.height) return;
    var cw = Math.max(200, (o.clientWidth || window.innerWidth || 360) - (window.innerWidth <= 640 ? 16 : 44));
    if (cw > 660) cw = 660;
    var ch = Math.max(200, (window.innerHeight || 700) * (window.innerWidth <= 640 ? 0.80 : 0.74));
    var s = Math.min(cw / vb.width, ch / vb.height);
    svg.style.width = Math.round(vb.width * s) + "px";
    svg.style.height = Math.round(vb.height * s) + "px";
    svg.style.maxWidth = "100%";
    svg.style.maxHeight = "none";
  }
  function figzoomClose() {
    var o = document.getElementById("mz-figzoom");
    if (o) o.classList.remove("on");
    try { document.body.classList.remove("mz-figzoom"); } catch (e) {}
    FIGZOOM.el = null;
  }
  function figzoomOpen(fig) {
    var svg = fig && fig.querySelector("svg");
    if (!svg) return;
    var o = document.getElementById("mz-figzoom");
    if (!o) {
      o = document.createElement("div");
      o.id = "mz-figzoom";
      o.setAttribute("role", "dialog");
      o.setAttribute("aria-modal", "true");
      o.innerHTML = '<div class="mz-figzoom__card"><button type="button" class="mz-figzoom__x" aria-label="Close">\u2715</button><div class="mz-figzoom__svg"></div><div class="mz-figzoom__hint"></div></div>';
      document.body.appendChild(o);
      o.addEventListener("click", function (e) { try { e.preventDefault(); e.stopPropagation(); } catch (er) {} figzoomClose(); });
    }
    var holder = o.querySelector(".mz-figzoom__svg");
    var hint = o.querySelector(".mz-figzoom__hint");
    holder.innerHTML = "";
    var clone = svg.cloneNode(true);
    clone.removeAttribute("style");
    clone.setAttribute("width", "100%");
    holder.appendChild(clone);
    if (hint) hint.textContent = FIGZOOM_TXT[figzoomLang()] || FIGZOOM_TXT.ko;
    o.classList.add("on");
    try { document.body.classList.add("mz-figzoom"); } catch (e) {}
    FIGZOOM.el = fig;
    figzoomFit();
  }
  function initFigureZoom() {
    if (document.documentElement.getAttribute("data-mz-figzoom") === "1") return;
    document.documentElement.setAttribute("data-mz-figzoom", "1");
    document.addEventListener("click", function (e) {
      var o = document.getElementById("mz-figzoom");
      if (o && o.classList.contains("on")) return;   /* 확대 화면 안의 클릭은 확대 화면 자체 핸들러가 닫는다 */
      if (e.defaultPrevented) return;
      var t = e.target;
      if (!t || !t.closest) return;
      if (t.closest("a,button,input,label,select,textarea")) return;
      var fig = t.closest("figure.fig");
      if (!fig) return;
      try { e.preventDefault(); } catch (er) {}
      figzoomOpen(fig);
    }, false);
    document.addEventListener("keydown", function (e) {
      var o = document.getElementById("mz-figzoom");
      if (!o || !o.classList.contains("on")) return;
      if (e.key === "Escape") { figzoomClose(); try { e.preventDefault(); } catch (er) {} }
      else if (e.key === "ArrowRight" || e.key === "ArrowLeft" || e.key === "PageDown" || e.key === "PageUp" || e.key === "Home" || e.key === "End") {
        try { e.stopPropagation(); e.preventDefault(); } catch (er) {}
      }
    }, true);
    window.addEventListener("resize", function () { if (FIGZOOM.el) figzoomFit(); });
  }
  /* 작은 SVG 글씨(11.5px 미만)를 겹침·넘침 없이 안전한 선(11.6~12.4)까지만 보정 */
  function mzResetSvgText(svg) {
    if (!svg) return;
    try {
      var o = svg.querySelectorAll("text[data-mzfs0]");
      for (var i = 0; i < o.length; i++) o[i].setAttribute("font-size", o[i].getAttribute("data-mzfs0"));
    } catch (e) {}
    svg.removeAttribute("data-mzfs");
  }
  function mzFixSvgText(svg) {
    if (!svg || svg.getAttribute("data-mzfs") === "1") return;
    var texts;
    try { texts = svg.querySelectorAll("text"); } catch (e) { return; }
    if (!texts || !texts.length) return;
    svg.setAttribute("data-mzfs", "1");
    for (var z = 0; z < texts.length; z++) {
      if (!texts[z].hasAttribute("data-mzfs0")) {
        var ofs = texts[z].getAttribute("font-size");
        if (ofs) texts[z].setAttribute("data-mzfs0", ofs);
      }
    }
    var vb = svg.viewBox && svg.viewBox.baseVal;
    var vbW = (vb && vb.width) || 400;
    var occ = [], targets = [];
    for (var i = 0; i < texts.length; i++) {
      var t = texts[i];
      var bb = null;
      try { bb = t.getBBox(); } catch (e) {}
      if (!bb || !bb.width || !bb.height) continue;
      var fs = parseFloat(t.getAttribute("font-size") || "");
      if (!isFinite(fs) || !fs) { try { fs = parseFloat(window.getComputedStyle(t).fontSize) || 0; } catch (e) { fs = 0; } }
      var rec = { el: t, x: bb.x, y: bb.y, w: bb.width, h: bb.height };
      occ.push(rec);
      if (fs && fs < 11.5) targets.push({ rec: rec, fs: fs, anchor: (t.getAttribute("text-anchor") || "start") });
    }
    if (!targets.length) return;
    function hit(a, b) {
      var ix = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
      var iy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
      return ix > -2.0 && iy > 0.4;
    }
    var CAND = [11.8, 11.6];
    for (var k = 0; k < targets.length; k++) {
      var it = targets[k], r = it.rec, chosen = 0;
      for (var c = 0; c < CAND.length; c++) {
        var nf = CAND[c];
        if (nf <= it.fs) continue;
        var f = nf / it.fs;
        var nw = r.w * f, nh = r.h * f;
        var nx = (it.anchor === "middle") ? (r.x + r.w / 2 - nw / 2) : (it.anchor === "end" ? (r.x + r.w - nw) : r.x);
        var ny = r.y + r.h - nh;
        if (nx < 1 || nx + nw > vbW - 1) continue;
        var box = { x: nx, y: ny, w: nw, h: nh }, col = false;
        for (var q = 0; q < occ.length; q++) {
          var o = occ[q];
          if (o === r) continue;
          if (hit(box, o)) { col = true; break; }
        }
        if (col) continue;
        chosen = nf; r.nx = nx; r.ny = ny; r.nw = nw; r.nh = nh; break;
      }
      if (chosen) {
        try { it.rec.el.setAttribute("font-size", String(chosen)); } catch (e) {}
        r.x = r.nx; r.y = r.ny; r.w = r.nw; r.h = r.nh;
      }
    }
  }
  function initSvgTextFix() {
    if (document.documentElement.getAttribute("data-mz-svgfix") === "1") return;
    document.documentElement.setAttribute("data-mz-svgfix", "1");
    var timer = 0;
    function scan(reset) {
      var scope = document.querySelector("section.page.active") || document.getElementById("scroll") || document.body;
      if (!scope) return;
      var svgs = scope.querySelectorAll("figure.fig svg");
      for (var i = 0; i < svgs.length; i++) { try { if (reset) mzResetSvgText(svgs[i]); mzFixSvgText(svgs[i]); } catch (e) {} }
    }
    scan();
    /* 웹폰트 로드 후 글자 폭이 넓어질 수 있어 원래 크기로 되돌렸다가 다시 보정한다 */
    try {
      if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
        document.fonts.ready.then(function () { try { scan(true); } catch (e) {} });
      }
    } catch (e) {}
    window.addEventListener("load", function () { setTimeout(function () { try { scan(true); } catch (e) {} }, 120); });
    try {
      var mo = new MutationObserver(function () {
        if (timer) clearTimeout(timer);
        timer = setTimeout(scan, 40);
      });
      var root = document.getElementById("content") || document.body;
      mo.observe(root, { subtree: true, attributes: true, attributeFilter: ["class"], childList: true });
    } catch (e) {}
  }


  function initReadingReward() {
    if (C.page !== 'read' || C.free || document.documentElement.dataset.mzReadreward) return;
    var pages = Array.from(document.querySelectorAll('section.page'));
    if (!pages.length) return;
    document.documentElement.dataset.mzReadreward = '1';
    var current = null;
    function notify(phase, entry) {
      if (entry.session !== kpRwToken()) return;
      var ms = phase === 'start' ? 0 : Math.max(0,Math.floor(performance.now()-entry.at));
      document.dispatchEvent(new CustomEvent('korenart:readreward-screen', {detail:{
        phase:phase, slug:C.slug, index:entry.index, key:entry.key,
        seconds:Math.floor(ms/1000), visibleMs:ms
      }}));
    }
    function leave() {
      var entry=current; current=null;
      if (entry) notify('end',entry);
    }
    function sync() {
      var session=kpRwToken();
      var index = !document.hidden && session && GATE.unlocked && !isAdFree() ?
        pages.findIndex(function(p){return p.matches('.active[data-n]:not(.mz-off)')}) : -1;
      if (current && current.index===index && current.session===session) return;
      leave();
      if (index < 0) return;
      current={index:index, key:pages[index].id || 'i'+index, session:session, at:performance.now()};
      notify('start',current);
    }
    var mo=new MutationObserver(sync);
    pages.forEach(function(p){mo.observe(p,{attributes:true,attributeFilter:['class']})});
    ['visibilitychange','km:member','km:reader-unlocked'].forEach(function(type){document.addEventListener(type,sync)});
    window.addEventListener('pagehide',leave);
    window.addEventListener('pageshow',sync);
    sync();
  }


})();

/* 2026-12-24 v3 (#66549) — 깨진 제휴 배너 이미지는 카드째 숨김 */
(function () {
  try {
    document.addEventListener('error', function (ev) {
      var t = ev.target;
      if (!t || t.tagName !== 'IMG' || !t.closest) return;
      var box = t.closest('[data-mz-aff],.mz-aff,.mz-affwrap,.affbox,.mz-partner,.affcard,.mz-affcard,[data-kn-aff-box]');
      if (box) { box.style.display = 'none'; box.setAttribute('data-mz-state', 'broken'); return; }
      var ad = t.closest('[data-mz-ad],.mz-ad');
      if (ad) { ad.style.display = 'none'; ad.setAttribute('data-mz-state', 'broken'); }
    }, true);
  } catch (e) {}
})();
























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
    if(/^\/community(\/|$)/.test(p))return; /* 2026-12-28 EXT: 빈 게시판 동적 인라인 광고 차단 */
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

// Reading and exam audio belongs to the currently visible page.
(function () {
  if (!location.pathname.startsWith('/read/')) return;
  var current = null, observer = new MutationObserver(function () {
    if (current && (!current.isConnected || current.closest('[hidden],.hide,[aria-hidden="true"]'))) stop();
  });
  function stop() {
    observer.disconnect();
    var player = current;
    current = null;
    if (player) player.pause();
  }
  document.addEventListener('play', function (e) {
    if (e.target.tagName !== 'AUDIO') return;
    if (current !== e.target) stop();
    current = e.target;
    if (document.hidden) { stop(); return; }
    for (var el = current; el; el = el.parentElement) {
      observer.observe(el, { childList:true, attributes:true, attributeFilter:['class','hidden','aria-hidden'] });
    }
  }, true);
  document.addEventListener('pause', function (e) {
    if (current === e.target && current.paused) stop();
  }, true);
  document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); });
  window.addEventListener('pagehide', stop);
  window.addEventListener('hashchange', stop);
  window.addEventListener('popstate', stop);
})();

/* ============================================================
   2027-01-02 · [#131856] 무료 책 리더 '소장' 버튼 — 인페이지 안내 팝업
   · 리더(/read/...)에서 '소장' 링크를 직접 누른 경우에만 연다 (일반 목차·챕터·읽기: 팝업 0건)
   · "단권 구매" → 기존 KORENART_SUB_MODAL.openBuy(slug) 3단 구매/구독 핸들러
   · "월간 구독 (₩2,900 현지가)" → 기존 KORENART_SUB_MODAL.openBuy({lang}) 구독 핸들러
   ============================================================ */
(function () {
  if (!/^\/read\//.test(location.pathname || '')) return;
  if (window.__kpOwnPop) return; window.__kpOwnPop = 1;
  var TX = {
    ko: { title: '📖 PDF·EPUB 파일로 소장하기', body: '광고 없는 PDF·EPUB 파일로 다운로드해 소장하시려면 단권 구매 또는 월간 구독을 이용해 주세요.', single: '단권 구매', sub: '월간 구독 (₩2,900)', close: '닫기' },
    en: { title: '📖 Keep it as a PDF·EPUB file', body: 'To download an ad-free PDF·EPUB file and keep it, please choose a single purchase or the monthly subscription.', single: 'Buy this book', sub: 'Monthly ($2.20)', close: 'Close' },
    ja: { title: '📖 PDF・EPUBファイルで保存する', body: '広告なしのPDF・EPUBファイルをダウンロードして保存するには、単巻購入または月額プランをご利用ください。', single: '単巻購入', sub: '月額プラン（¥360）', close: '閉じる' },
    zh: { title: '📖 用 PDF·EPUB 檔案收藏', body: '想下載無廣告的 PDF·EPUB 檔案收藏，請選擇單本購買或月繳方案。', single: '單本購買', sub: '月繳方案（NT$80）', close: '關閉' },
    de: { title: '📖 Als PDF-/EPUB-Datei behalten', body: 'Um eine werbefreie PDF-/EPUB-Datei herunterzuladen und zu behalten, wähle einen Einzelkauf oder das Monatsabo.', single: 'Einzelkauf', sub: 'Monatlich (2,10 €)', close: 'Schließen' },
    fr: { title: '📖 Conserver en fichier PDF·EPUB', body: 'Pour télécharger et conserver un fichier PDF·EPUB sans publicité, choisissez l’achat à l’unité ou l’abonnement mensuel.', single: 'Achat à l’unité', sub: 'Mensuel (2,10 €)', close: 'Fermer' },
    es: { title: '📖 Guardar como archivo PDF·EPUB', body: 'Para descargar y guardar un archivo PDF·EPUB sin anuncios, elige la compra individual o la suscripción mensual.', single: 'Compra individual', sub: 'Mensual (2,10 €)', close: 'Cerrar' }
  };
  function lang() {
    var l = String((document.documentElement && document.documentElement.getAttribute('data-lang')) || window.KP_LANG || 'ko').toLowerCase();
    if (l.indexOf('zh') === 0) l = 'zh';
    return TX[l] ? l : 'ko';
  }
  function css() {
    if (document.getElementById('kp-ownpop-css')) return;
    var st = document.createElement('style'); st.id = 'kp-ownpop-css';
    st.textContent = '.kp-ownpop{position:fixed;inset:0;z-index:99950;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(12,20,38,.55);box-sizing:border-box}'
      + '.kp-ownpop[hidden]{display:none!important}'
      + '.kp-ownpop__box{position:relative;width:100%;max-width:360px;box-sizing:border-box;background:#fff;border:2px solid #1e3a8a;border-radius:20px;box-shadow:0 18px 50px -12px rgba(0,0,0,.5);padding:18px 16px 14px;text-align:center;font-family:"Pretendard Variable",Pretendard,"Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic","Segoe UI",system-ui,-apple-system,Roboto,sans-serif;color:#14232B}'
      + '.kp-ownpop__x{position:absolute;top:8px;right:8px;width:36px;height:36px;border:0;border-radius:50%;background:#eef2f9;color:#1e3a8a;font-size:20px;font-weight:900;line-height:1;cursor:pointer}'
      + '.kp-ownpop__t{margin:2px 28px 8px;font-size:18px;font-weight:900;line-height:1.3;color:#14232B;word-break:keep-all}'
      + '.kp-ownpop__d{margin:0 0 14px;font-size:15px;font-weight:600;line-height:1.5;color:#334155;word-break:keep-all}'
      + '.kp-ownpop__b{display:flex;flex-direction:column;gap:8px}'
      + '.kp-ownpop__btn{display:flex;align-items:center;justify-content:center;min-height:50px;padding:10px 12px;border-radius:14px;font-size:16px;font-weight:900;line-height:1.2;text-decoration:none;cursor:pointer;box-sizing:border-box;width:100%}'
      + '.kp-ownpop__btn--single{background:#1e3a8a;color:#fff;border:2px solid #16306e}'
      + '.kp-ownpop__btn--sub{background:#fff;color:#1e3a8a;border:2px solid #1e3a8a}'
      + '.kp-ownpop__close{margin-top:8px;background:transparent;border:0;color:#64748b;font-size:14px;font-weight:700;cursor:pointer;padding:8px 12px;min-height:40px}'
      + 'html.kp-ownpop-open{overflow:hidden}';
    (document.head || document.documentElement).appendChild(st);
  }
  var overlay = null, lastFocus = null;
  function close() {
    if (!overlay) return;
    overlay.hidden = true; overlay.setAttribute('aria-hidden', 'true');
    document.documentElement.classList.remove('kp-ownpop-open');
    try { if (lastFocus && lastFocus.focus) lastFocus.focus(); } catch (e) {}
  }
  function open(slug, detailHref) {
    css();
    var t = TX[lang()];
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'kp-ownpop'; overlay.className = 'kp-ownpop'; overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true'); overlay.setAttribute('aria-labelledby', 'kp-ownpop-title');
      overlay.addEventListener('click', function (e) { if (e.target === overlay) close(); });
      document.body.appendChild(overlay);
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' || e.keyCode === 27) close(); });
    }
    overlay.innerHTML = '';
    var box = document.createElement('div'); box.className = 'kp-ownpop__box';
    var x = document.createElement('button'); x.type = 'button'; x.className = 'kp-ownpop__x'; x.setAttribute('aria-label', t.close); x.textContent = '×';
    x.addEventListener('click', close); box.appendChild(x);
    var h = document.createElement('h2'); h.className = 'kp-ownpop__t'; h.id = 'kp-ownpop-title'; h.textContent = t.title; box.appendChild(h);
    var p = document.createElement('p'); p.className = 'kp-ownpop__d'; p.textContent = t.body; box.appendChild(p);
    var wrap = document.createElement('div'); wrap.className = 'kp-ownpop__b';
    var b1 = document.createElement('button'); b1.type = 'button'; b1.className = 'kp-ownpop__btn kp-ownpop__btn--single'; b1.setAttribute('data-kp-ownpop', 'single'); b1.textContent = t.single;
    b1.addEventListener('click', function () {
      close();
      try {
        if (window.KORENART_SUB_MODAL && typeof window.KORENART_SUB_MODAL.openBuy === 'function') { window.KORENART_SUB_MODAL.openBuy({ slug: slug, lang: lang() }); return; }
      } catch (e) {}
      if (detailHref) location.href = detailHref;
    });
    var b2 = document.createElement('button'); b2.type = 'button'; b2.className = 'kp-ownpop__btn kp-ownpop__btn--sub'; b2.setAttribute('data-kp-ownpop', 'sub'); b2.textContent = t.sub;
    b2.addEventListener('click', function () {
      close();
      try {
        if (window.KORENART_SUB_MODAL && typeof window.KORENART_SUB_MODAL.openBuy === 'function') { window.KORENART_SUB_MODAL.openBuy({ lang: lang() }); return; }
      } catch (e) {}
      if (detailHref) location.href = detailHref;
    });
    wrap.appendChild(b1); wrap.appendChild(b2); box.appendChild(wrap);
    var c = document.createElement('button'); c.type = 'button'; c.className = 'kp-ownpop__close'; c.setAttribute('data-kp-ownpop', 'close'); c.textContent = t.close;
    c.addEventListener('click', close); box.appendChild(c);
    overlay.appendChild(box);
    lastFocus = document.activeElement;
    overlay.hidden = false; overlay.setAttribute('aria-hidden', 'false');
    document.documentElement.classList.add('kp-ownpop-open');
    try { b1.focus(); } catch (e) {}
  }
  function slugOf(href, a) {
    var m = String(href || '').match(/\/store\/p\/(?:ko|en|ja|zh|de|fr|es)\/([A-Za-z0-9_-]+?)(?:\.html)?(?:[?#]|$)/);
    if (m) return m[1];
    var mm = String(location.pathname).match(/^\/read\/([A-Za-z0-9_-]+)/);
    return mm ? mm[1] : '';
  }
  document.addEventListener('click', function (ev) {
    if (ev.defaultPrevented || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || ev.button === 1) return;
    var t = ev.target; var a = (t && t.closest) ? t.closest('a[href]') : null;
    if (!a) return;
    var txt = (a.textContent || '');
    var href = a.getAttribute('href') || '';
    var isAdFallback = a.classList && a.classList.contains('mz-adfallback__a');
    if (!(a.id === 'store' || isAdFallback || /소장/.test(txt))) return;
    if (!/\/store\/p\/|\.\.\/store\/p\/|^https?:\/\/(?:www\.)?korenart\.kr\/store\/p\//.test(href)) return;
    ev.preventDefault(); ev.stopPropagation();
    open(slugOf(href, a), a.href);
  }, true);
})();
