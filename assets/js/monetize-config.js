/* ============================================================
   korenart.kr 수익화 설정 — 고치는 곳은 이 파일 하나뿐입니다.
   ------------------------------------------------------------
   이 파일만 고치면 /store/ 와 /read/free-* 의 광고,
   /store/p/{ko,en,ja,zh}·/read/* 끝의 도구 카드가 한꺼번에 바뀝니다.
   (스크립트 주소: https://korenart.kr/assets/js/monetize-config.js)
   ============================================================ */
window.MONETIZE = {

  /* ---------- 1. Google 애드센스 (공개 페이지 전용) ---------- */
  adsense: {
    /* 기존 게시자 ID — app-ads.txt 와 같은 값입니다.
       AdSense 콘솔 → 계정 → 설정의 'ca-pub-...' 와 다르면 이 줄만 바꾸세요. */
    client: "ca-pub-5399070090279363",

    /* 광고 단위를 만들었다면 'data-ad-slot' 숫자를 여기에 넣으면 즉시 광고가 뜹니다.
       비어 있으면 광고 자리는 화면에서 통째로 사라집니다(빈 박스가 남지 않음).
       예: "in-article": "1234567890" */
    slots: {
      "in-article": "2322607975",   /* 상품 페이지·목록 아래쪽 */
      "list-bottom": "1009526306"   /* 목록/무료 페이지 맨 아래 */
    }
  },

  /* ---------- 2. 국가별 실물 도구 제휴 ---------- */
  coupang: {
    /* 쿠팡파트너스 ID (예: AF1234567) — partners.coupang.com 우측 상단에서 확인.
       넣으면 아래 도구 링크가 전부 내 제휴 링크(&lptag=)로 바뀝니다.
       비어 있으면 쿠팡 공식 검색 링크로만 연결됩니다(수수료 없음). */
    afId: "AF2713959"
  },
  amazon: {
    /* Amazon Associates 태그. 예: korenart-20 (US) / korenart-22 (JP) */
    usTag: "",
    jpTag: ""
  },

  /* ---------- 3. 고단가 SaaS 리퍼럴 (영어권) ----------
     형식: "주제키": [{ label: "Notion Plus", url: "https://...", note: "월 $10부터" }]
     url 이 빈 항목은 화면에 나오지 않습니다. 가입해서 내 리퍼럴 링크를 받은 뒤 붙여넣으세요. */
  saas: {
    /* 모든 영어권 상품 페이지에 함께 나오는 툴 (주제와 무관하게 1개) */
    all: [
      /* { label: "Semrush", url: "", note: "SEO toolkit · affiliate pays per sale" }, */
    ],
    business: [
      /* { label: "Semrush", url: "", note: "seo tool · ~$200 per sale" }, */
    ],
    creator: [
      /* { label: "Kit (ConvertKit)", url: "", note: "30% recurring" }, */
    ],
    finance: [
      /* { label: "Fintech partner", url: "", note: "high-ticket" }, */
    ]
  },

  /* ---------- 4. 일본 현지 실무 툴 슬롯 ----------
     Amazon.co.jp 도구와 함께 한 줄로 나옵니다. url 비어 있으면 숨김. */
  jpTools: [
    /* { label: "freee会計", url: "", note: "確定申告・会計" }, */
  ],

  /* ---------- 5. 40% 역제휴 파트너 신청 링크 ---------- */
  partners: {
    whop:   "https://whop.com/solobiz-tools/affiliates/",
    payhip: "https://payhip.com/auth/register/af6b2032df31beb",
    creem:  "https://affiliates.creem.io/join/solobiz-partner",
    gumroad:"https://korenart.gumroad.com/affiliates"
  },

  /* ---------- 6. 주제별 추천 도구 (책 끝 카드에 나오는 실제 상품) ----------
     q = 검색어(그 나라 말), label = 화면에 보이는 이름 */
  tools: {
    ko: {
      exam:     [{ label: "공학용 계산기", q: "카시오 공학용 계산기" }, { label: "시험용 아날로그 손목시계", q: "수험용 아날로그 손목시계" }],
      language: [{ label: "무선 이어폰(듣기 학습)", q: "블루투스 이어폰" }, { label: "단어 암기 노트", q: "영어 단어장" }],
      health:   [{ label: "가정용 혈압계", q: "가정용 혈압계" }, { label: "폼롤러", q: "폼롤러" }],
      sleep:    [{ label: "수면 안대", q: "수면 안대" }, { label: "귀마개", q: "수면 귀마개" }],
      cooking:  [{ label: "디지털 주방저울", q: "디지털 주방저울" }, { label: "요리 온도계", q: "주방 요리 온도계" }],
      pet:      [{ label: "자동급식기", q: "반려동물 자동급식기" }, { label: "반려동물 브러시", q: "반려동물 빗 브러시" }],
      kids:     [{ label: "블루투스 스피커(오디오북)", q: "블루투스 스피커" }, { label: "한글 낱말카드", q: "한글 낱말카드" }],
      business: [{ label: "무선 숫자 키패드", q: "무선 숫자 키패드" }, { label: "USB-C 허브", q: "USB C 허브" }],
      money:    [{ label: "12자리 계산기", q: "12자리 계산기" }, { label: "가계부", q: "가계부 노트" }],
      home:     [{ label: "레이저 거리측정기", q: "레이저 거리측정기" }, { label: "충전 드라이버", q: "충전 전동 드라이버" }],
      travel:   [{ label: "캐리어 무게 저울", q: "캐리어 저울" }, { label: "여행용 압축팩", q: "여행용 압축팩" }],
      game:     [{ label: "바둑판 세트", q: "바둑판 세트" }, { label: "포커 칩 세트", q: "포커 칩 세트" }],
      focus:    [{ label: "뽀모도로 타이머", q: "타이머 시계" }, { label: "소음 차단 이어플러그", q: "이어플러그" }],
      mind:     [{ label: "기록용 노트", q: "만년필 노트" }, { label: "디퓨저", q: "아로마 디퓨저" }]
    },
    en: {
      exam:     [{ label: "Scientific calculator", q: "scientific calculator" }, { label: "Analog exam watch", q: "analog watch for exams" }],
      language: [{ label: "Wireless earbuds", q: "wireless earbuds" }, { label: "Vocabulary notebook", q: "vocabulary notebook" }],
      health:   [{ label: "Blood pressure monitor", q: "blood pressure monitor" }, { label: "Foam roller", q: "foam roller" }],
      sleep:    [{ label: "Sleep mask", q: "sleep mask" }, { label: "Earplugs", q: "sleep earplugs" }],
      cooking:  [{ label: "Digital kitchen scale", q: "digital kitchen scale" }, { label: "Instant-read thermometer", q: "instant read meat thermometer" }],
      pet:      [{ label: "Automatic pet feeder", q: "automatic pet feeder" }, { label: "Pet grooming brush", q: "pet grooming brush" }],
      kids:     [{ label: "Bluetooth speaker", q: "bluetooth speaker" }, { label: "Flash cards for toddlers", q: "flash cards for toddlers" }],
      business: [{ label: "Wireless numeric keypad", q: "wireless numeric keypad" }, { label: "USB-C hub", q: "usb c hub" }],
      money:    [{ label: "Financial calculator", q: "financial calculator" }, { label: "Budget planner", q: "budget planner notebook" }],
      home:     [{ label: "Laser measure", q: "laser distance measure" }, { label: "Cordless screwdriver", q: "cordless electric screwdriver" }],
      travel:   [{ label: "Luggage scale", q: "luggage scale" }, { label: "Travel compression bags", q: "travel compression bags" }],
      game:     [{ label: "Go board set", q: "go board game set" }, { label: "Poker chip set", q: "poker chip set" }],
      focus:    [{ label: "Pomodoro timer", q: "pomodoro timer" }, { label: "Noise-reducing earplugs", q: "noise reducing earplugs" }],
      mind:     [{ label: "Journal notebook", q: "hardcover journal notebook" }, { label: "Essential oil diffuser", q: "essential oil diffuser" }]
    },
    ja: {
      exam:     [{ label: "関数電卓", q: "関数電卓" }, { label: "試験用アナログ腕時計", q: "試験用 アナログ腕時計" }],
      language: [{ label: "ワイヤレスイヤホン", q: "ワイヤレスイヤホン" }, { label: "英単語帳", q: "英単語帳" }],
      health:   [{ label: "血圧計", q: "血圧計 上腕式" }, { label: "フォームローラー", q: "フォームローラー" }],
      sleep:    [{ label: "アイマスク", q: "アイマスク 睡眠" }, { label: "耳栓", q: "耳栓 睡眠" }],
      cooking:  [{ label: "デジタルキッチンスケール", q: "デジタルキッチンスケール" }, { label: "料理温度計", q: "料理用温度計" }],
      pet:      [{ label: "自動給餌器", q: "ペット 自動給餌器" }, { label: "ペット用ブラシ", q: "ペット用ブラシ" }],
      kids:     [{ label: "Bluetoothスピーカー", q: "Bluetooth スピーカー" }, { label: "ひらがなカード", q: "ひらがな カード" }],
      business: [{ label: "テンキー", q: "USB テンキー" }, { label: "USB-Cハブ", q: "USB-C ハブ" }],
      money:    [{ label: "電卓 12桁", q: "電卓 12桁" }, { label: "家計簿", q: "家計簿 ノート" }],
      home:     [{ label: "レーザー距離計", q: "レーザー距離計" }, { label: "電動ドライバー", q: "電動ドライバー" }],
      travel:   [{ label: "スーツケース用はかり", q: "スーツケース はかり" }, { label: "圧縮袋", q: "衣類 圧縮袋" }],
      game:     [{ label: "囲碁セット", q: "囲碁 セット" }, { label: "ポーカーセット", q: "ポーカー チップ セット" }],
      focus:    [{ label: "ポモドーロタイマー", q: "タイマー 勉強" }, { label: "耳栓", q: "耳栓 集中" }],
      mind:     [{ label: "ジャーナルノート", q: "ジャーナル ノート" }, { label: "アロマディフューザー", q: "アロマディフューザー" }]
    }
  },

  /* ---------- 7. 상품 → 주제 연결 ----------
     위에서부터 먼저 맞는 규칙 하나만 씁니다. (slug 는 상품 파일명에서 .html 뺀 값) */
  topics: [
    { topic: "cooking",  re: "^cert-(korean-cooking|confectionery|baking)-craftsman$" },
    { topic: "cooking",  re: "^(food-|home-baking-25$|meal-prep-15$)" },
    { topic: "language", re: "^(toeic-|korean-topik|lang-|multi-lang-flashcard$)" },
    { topic: "exam",     re: "^(cert-|sqld$|khistory$|ncs-core$|realtor-1st$|study-exam-kit$)" },
    { topic: "kids",     re: "^(fairy-|kids-vocab-hanja$|study-habit-kids$)" },
    { topic: "pet",      re: "^(pet-care-|plant-care-kit$)" },
    { topic: "sleep",    re: "^(deep-sleep-routine$|sleep-condition-kit$)" },
    { topic: "health",   re: "^(health-|blood-test-decoder$|gut-health-reset$|neck-back-reset$|diet-fasting-kit$|fitness-kit$|burnout-reset-21$|eldercare-guide$|medical-claim-kit$|free-blood-sugar)" },
    { topic: "game",     re: "^(go-(baduk|en|igo|zh)|poker-holdem)" },
    { topic: "money",    re: "^(comic-money-escape$|product-photo-kit$|finance-kit$|salary-split-plan$|etf-dividend-start$|stock-chart-starter$|side-income-tracker$|money-leaks$|free-money-leak|subscription-cut-kit$|resale-margin-kit$|seller-margin|ecom-profit-kit$|tax-prep-kit$|bizcalc-kit$|pension-tax-saving$|loan-credit-refinance$)" },
    { topic: "home",     re: "^(home-reno-kit$|moving-house-kit$|realestate-(kit|auction)$|jeonse-shield-kit$)" },
    { topic: "travel",   re: "^(travel-kit$|travel-japan-cheat$)" },
    { topic: "focus",    re: "^(focus-pomodoro-kit$|two-hour-focus$|goal-sprint-kit$)" },
    { topic: "mind",     re: "^(calm-boundary$|family-talk-24$|everyday-defense$|quiet-closer$)" },
    { topic: "business", re: "" }
  ]
};
