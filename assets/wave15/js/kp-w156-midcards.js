(function(w,d){
  'use strict';
  if(w.__kpCardsLoaded)return;
  var pages=Array.from(d.querySelectorAll('section.page'));
  var slots=new Set(Array.from(d.querySelectorAll('[data-mz-mid-slot]'),function(e){return Number(e.dataset.mzAfterIdx)}));
  if(!pages.length||!slots.size)return;
  var locales = {
  "ko":{
    "ad":"광고",
    "consult":[
      "AI 상담",
      "AI 정밀 인생 상담 — 더 깊이 물어보세요",
      "사주·타로·꿈·고민을 AI가 5회 질문(₩2,900)으로 종합 분석하고 A4/PDF로 평생 소장해요.",
      "AI 정밀 인생 상담 보기 →",
      "https://korenart.kr/play/fortune/ko/consult/",
      false
    ],
    "affiliate":[
      "제휴",
      "예스이십사 도서·문화 쇼핑몰",
      "책·문구·취미용품을 예스이십사에서 둘러보세요. 제휴 활동의 일환으로 구매 시 수수료를 받을 수 있어요.",
      "예스이십사에서 보기 →",
      "https://app.ac/xjpvPUa03",
      true
    ],
    "mission":[
      "무료 혜택",
      "무료 열람권 받아 가세요",
      "로그인한 뒤 보유한 열람권과 무료 혜택을 확인하세요.",
      "무료 혜택 보기 →",
      "https://korenart.kr/store/member/",
      false
    ],
    "sub":[
      "구독",
      "광고 없이 전체 구독",
      "월 ₩2,900 · 연 ₩24,300 — 모든 책·웹툰 광고 없이 + AI 정밀 인생 상담 포함.",
      "구독 혜택 보기 →",
      "https://korenart.kr/store/member/",
      false
    ]
  },
  "en":{
    "ad":"AD",
    "consult":[
      "AI GUIDE",
      "AI Life Guide — ask deeper",
      "Astrology, tarot, dreams and worries analysed by AI across 7 questions ($2.99) — keep the A4/PDF forever.",
      "Open AI Life Guide →",
      "https://korenart.kr/play/fortune/en/consult/",
      false
    ],
    "affiliate":[
      "PARTNER",
      "Amazon picks for readers",
      "Browse books and everyday finds on Amazon. As an Amazon Associate we may earn from qualifying purchases.",
      "Browse on Amazon →",
      "https://www.amazon.com/s?k=books&tag=solobiztools-20",
      true
    ],
    "mission":[
      "FREE PERKS",
      "Free book passes",
      "Sign in to see your reading passes and free benefits.",
      "See free perks →",
      "https://korenart.kr/store/member/en/",
      false
    ],
    "sub":[
      "SUBSCRIPTION",
      "Go ad-free, everything included",
      "$2.99/mo or $24.99/yr — every book ad-free, plus AI Life Guide sessions included.",
      "See subscription →",
      "https://korenart.kr/store/member/en/",
      false
    ]
  },
  "ja":{
    "ad":"広告",
    "consult":[
      "AI 相談",
      "AI 精密 人生相談 — もっと深く",
      "四柱推命・タロット・夢・悩みをAIが7回の質問（¥390）で総合分析。A4/PDFで永久保存できます。",
      "AI 精密 人生相談を見る →",
      "https://korenart.kr/play/fortune/ja/consult/",
      false
    ],
    "affiliate":[
      "提携",
      "Amazon 読書おすすめ",
      "Amazonで書籍や暮らしのアイテムを探せます。Amazonのアソシエイトとして収入を得る場合があります。",
      "Amazonで見る →",
      "https://www.amazon.co.jp/s?k=books&tag=korenart-22&language=ja_JP",
      true
    ],
    "mission":[
      "無料特典",
      "無料閲覧券をどうぞ",
      "ログインして閲覧券と無料特典をご確認ください。",
      "無料特典を見る →",
      "https://korenart.kr/store/member/ja/",
      false
    ],
    "sub":[
      "サブスク",
      "広告なしで全部使い放題",
      "月額¥390・年額¥3,290 — すべての書籍が広告なし＋AI 精密 人生相談付き。",
      "サブスクを見る →",
      "https://korenart.kr/store/member/ja/",
      false
    ]
  },
  "zh":{
    "ad":"廣告",
    "consult":[
      "AI 諮詢",
      "AI 精密人生諮詢 — 問得更深",
      "由 AI 以 7 次提問（NT$89）綜合分析八字、塔羅、夢境與煩惱，並以 A4/PDF 永久保存。",
      "查看 AI 精密人生諮詢 →",
      "https://korenart.kr/play/fortune/zh/consult/",
      false
    ],
    "affiliate":[
      "聯盟",
      "Amazon 閱讀選品",
      "在 Amazon 逛逛書籍與生活選品。作為 Amazon 聯盟夥伴，符合條件的購買我們可獲佣金。",
      "查看聯盟推薦 →",
      "https://www.amazon.com/s?k=books&tag=solobiztools-20",
      true
    ],
    "mission":[
      "免費福利",
      "免費閱覽券",
      "登入後查看閱讀券和免費福利。",
      "查看免費福利 →",
      "https://korenart.kr/store/member/zh/",
      false
    ],
    "sub":[
      "訂閱",
      "無廣告，全部看",
      "月繳 NT$89 · 年繳 NT$749 — 全部書籍免廣告，含 AI 精密人生諮詢。",
      "查看訂閱權益 →",
      "https://korenart.kr/store/member/zh/",
      false
    ]
  },
  "de":{
    "ad":"ANZEIGE",
    "consult":[
      "KI-BERATUNG",
      "KI-Lebensberatung — tiefer fragen",
      "Astrologie, Tarot, Träume und Sorgen – von KI in 7 Fragen (2,99 €) analysiert, A4/PDF für immer als Datei.",
      "KI-Lebensberatung ansehen →",
      "https://korenart.kr/play/fortune/de/consult/",
      false
    ],
    "affiliate":[
      "PARTNER",
      "Partnertipp der Woche",
      "Empfehlung unseres Partners ansehen – als Partner erhalten wir ggf. eine Provision.",
      "Partner-Empfehlung ansehen →",
      "https://www.tkqlhce.com/click-101966186-17254474",
      true
    ],
    "mission":[
      "GRATIS-VORTEIL",
      "Gratis-Lesepässe",
      "Melden Sie sich an, um Ihre Lesepässe und Vorteile zu sehen.",
      "Gratis-Vorteile sehen →",
      "https://korenart.kr/store/member/de/",
      false
    ],
    "sub":[
      "ABO",
      "Werbefrei – alles inklusive",
      "2,99 €/Monat oder 24,99 €/Jahr – alle Bücher werbefrei plus KI-Lebensberatung.",
      "Abo-Vorteile ansehen →",
      "https://korenart.kr/store/member/de/",
      false
    ]
  },
  "fr":{
    "ad":"PUB",
    "consult":[
      "CONSEIL IA",
      "Conseil IA Vie & Avenir — aller plus loin",
      "Astrologie, tarot, rêves et soucis analysés par IA en 7 questions (2,99 €) — A4/PDF conservé à vie.",
      "Voir le Conseil IA →",
      "https://korenart.kr/play/fortune/fr/consult/",
      false
    ],
    "affiliate":[
      "PARTENAIRE",
      "Sélection partenaire",
      "Découvrez la recommandation de notre partenaire — nous pouvons percevoir une commission.",
      "Voir la sélection partenaire →",
      "https://www.tkqlhce.com/click-101966186-17254962",
      true
    ],
    "mission":[
      "BONUS GRATUIT",
      "Passes de lecture gratuits",
      "Connectez-vous pour consulter vos pass de lecture et vos avantages.",
      "Voir les bonus gratuits →",
      "https://korenart.kr/store/member/fr/",
      false
    ],
    "sub":[
      "ABONNEMENT",
      "Sans pub, tout est inclus",
      "2,99 €/mois ou 24,99 €/an — tous les livres sans pub + conseils IA.",
      "Voir l’abonnement →",
      "https://korenart.kr/store/member/fr/",
      false
    ]
  },
  "es":{
    "ad":"ANUNCIO",
    "consult":[
      "GUÍA IA",
      "Guía IA de Vida — pregunta más a fondo",
      "Astrología, tarot, sueños y preocupaciones analizados por IA en 7 preguntas (2,99 €) — A4/PDF para siempre.",
      "Ver la Guía IA de Vida →",
      "https://korenart.kr/play/fortune/es/consult/",
      false
    ],
    "affiliate":[
      "SOCIO",
      "Selección de nuestro socio",
      "Mira la recomendación de nuestro socio: podemos recibir una comisión.",
      "Ver selección de socios →",
      "https://www.tkqlhce.com/click-101966186-17254962",
      true
    ],
    "mission":[
      "VENTAJAS GRATIS",
      "Pases de lectura gratis",
      "Inicia sesión para consultar tus pases de lectura y beneficios.",
      "Ver ventajas gratis →",
      "https://korenart.kr/store/member/es/",
      false
    ],
    "sub":[
      "SUSCRIPCIÓN",
      "Sin anuncios, todo incluido",
      "2,99 €/mes o 24,99 €/año — todos los libros sin anuncios + consultas con IA.",
      "Ver suscripción →",
      "https://korenart.kr/store/member/es/",
      false
    ]
  }
};
  var lang = d.documentElement.lang.toLowerCase().split('-')[0];
  if (!Object.prototype.hasOwnProperty.call(locales, lang)) return;
  var copy = locales[lang];
  w.__kpW156Spacing=true;
  w.__kpCardsLoaded=true;
  var kinds=['consult','affiliate','mission','sub'],current=null,idx=-1;
  function node(tag,css,content){
    var n=d.createElement(tag);n.className=(tag==='aside'?'kp-w156-card ':'')+'kp-w156-card'+css;
    if(content)n.textContent=content;return n;
  }
  function paid(){
    if (w.KPDisplay && w.KPDisplay.paid()) return true;
    var api=w.KorenartMember;
    if(w.__kmReaderUnlocked&&w.__kmReaderAdSupported!==true)return true;
    try{
      if(api&&api.isAdFree&&api.isAdFree())return true;
      var m=api&&api.getState&&api.getState().member;
      if(!m)m=JSON.parse(w.localStorage.getItem('korenart_member_v1')||'null');
      return !!(m&&(m.ad_free===true||(m.ad_free!==false&&Date.parse(m.ad_free_until)>Date.now())));
    }catch(e){return true}
  }
  var position=0;
  var rotation=pages.map(function(page,i){
    if (!i || i === pages.length-1 || i%2 === 0 || slots.has(i) || slots.has(i-1) || slots.has(i+1)) return null;
    return kinds[position++%kinds.length];
  });
  function update(){
    var i=pages.findIndex(function(p){return p.matches('.active,.cur,.on')});
    var next=i>=0&&rotation[i]&&!pages[i].classList.contains('mz-off')&&!paid()?i:-1;
    if(next===idx&&(!current||current.isConnected))return;
    if(current)current.remove();current=null;idx=next;
    if(next<0)return;
    var kind=rotation[next], data=copy[kind];
    if(!data)return;
    var card=node('aside','--'+kind),body=node('div','__body'),link=node('a','__cta',data[3]);
    card.dataset.w156Card=kind;card.dataset.w156AfterIdx=String(next);card.setAttribute('aria-label',data[0]);
    card.append(node('span','__label',data[0]),body);
    link.href=data[4];if(data[5]){link.target='_blank';link.rel='noopener noreferrer sponsored nofollow'}
    body.append(node('strong','__t',data[1]),node('p','__d',data[2]),link);
    pages[next].after(card);current=card;
  }
  var observer=new MutationObserver(update);
  pages.forEach(function(p){observer.observe(p,{attributes:true,attributeFilter:['class']})});
  ['km:member','kp:tickets-changed','km:reader-unlocked'].forEach(function(type){d.addEventListener(type,update)});
  w.addEventListener('storage',update);w.addEventListener('pageshow',update);update();
})(window,document);
