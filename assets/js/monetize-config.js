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
      "top-slim": "2322607975",    /* 상단 슬림 노출 배너 — 상품 상세·목록·리더 상단 (기존 in-article 단위 재사용) */
      "in-article": "2322607975",   /* (예비) 같은 광고 단위 */
      "list-bottom": "1009526306"   /* (예비) */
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
    /* Amazon Associates 태그 — 나라별로 나눠 연결합니다.
       usTag: solobiztools-20 — Amazon.com (미국·기본). 영어(EN)·중문(ZH) 링크에 tag= 로 붙습니다.
       jpTag: korenart-22 — Amazon.co.jp (일본). 일본어(JA) 페이지의 하단 클릭형 제휴는
              미국 amazon.com 대신 amazon.co.jp + 일본어 검색어 + 일본 아마존 어소시에이트 고지로 연결합니다.
       ukTag: korenart-21 — Amazon.co.uk (영국). 영어(EN) 페이지에 영국 독자용 보조 링크 1개(Amazon.co.uk · tag=korenart-21)를 함께 답니다.
       태그가 비어 있으면 그 나라 링크는 태그 없이 연결됩니다(일본은 미국 amazon.com + usTag 로 대체). */
    usTag: "solobiztools-20",
    jpTag: "korenart-22",
    ukTag: "korenart-21",
    /* W153 W152-04 — de/fr/es 현지 아마존 태그 */
    deTag: "korenart21-21",
    frTag: "korenart2104-21",
    esTag: "korenart21044-21"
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

  /* ---------- 3b. 주제별 고단가 제휴 뼈대 — 유료 책 맨 끝(.mz-endnote) 1개 전용 ----------
     2026-12-20 06:00 — 유료 구매자(paid=true)에게도 본문 중간 광고는 0개지만,
     책을 끝까지 읽은 맨 마지막 끝(.mz-endnote)에는 그 책 주제와 관련된 추천 제휴 1개만 깔끔하게 보여준다.
     형식: "주제키": [{ label: "이름", url: "https://실제주소", note: "한 줄 설명" }]
     · url 이 비어 있거나 http(s)가 아니면 표시하지 않는다(깨진 가짜 URL 금지).
     · 여기(highTicket[주제])에 실제 제휴 URL 을 넣으면 그 1개가 우선 표시되고,
       비어 있으면 그 책 주제의 실제 도구 제휴(쿠팡/아마존 검색 링크) 1개로 자동 대체된다.
     · 주제키는 아래 tools 의 주제키와 같다 (cert-realtor, home, money, exam, language, legal, …). */
  highTicket: {
    business: [], money: [], finance: [],
    /* 2026-12-20 링크프라이스 승인 5종(클룩·마이리얼트립·숨고·인터넷교보문고·예스이십사) — 실제 숏링크(app.ac).
       · lang = 노출 언어(ko/en/ja/zh). 실적 인정 국가·언어가 정해진 머천트(숨고·교보문고·예스24 = 한국/한국어 전용)는
         반드시 lang:"ko" 만 둔다(100% 현지 언어 절대 규칙). 클룩은 글로벌 판본 숏링크를 언어별로 연결한다.
       · paidEndCard 가 현재 페이지 언어(C.lang)의 항목만 골라 모두 보여 주고, 아래 affiliateDisclosure 대가성 문구를 붙인다. */
    exam: [
      { lang: "ko", label: "예스이십사", url: "http://app.ac/xjpvPUa03", store: "예스24", note: "도서·문화 쇼핑몰" },
      { lang: "ko", label: "인터넷교보문고", url: "http://app.ac/IqDHCF273", store: "교보문고", note: "도서·문화 쇼핑몰" }
    ],
    language: [],
    realestate: [], legal: [], health: [], sleep: [], cooking: [], pet: [], kids: [],
    travel: [
      { lang: "ko", label: "클룩", url: "http://app.ac/YEwNIJS33", store: "Klook", note: "항공·액티비티·호텔 예약" },
      { lang: "ko", label: "마이리얼트립", url: "http://app.ac/MqDHCm233", store: "MyRealTrip", note: "국내·해외 여행·투어 예약" },
      { lang: "en", label: "Klook", url: "http://app.ac/jAVzMb553", store: "Klook", note: "Tours, activities and hotels" },
      { lang: "ja", label: "Klook", url: "http://app.ac/hEwNPjS23", store: "Klook", note: "アクティビティ・ホテル・ツアー予約" },
      { lang: "zh", label: "Klook", url: "http://app.ac/LEwNPbS73", store: "Klook", note: "當地行程·體驗·飯店預訂" }
    ],
    auto: [],
    home: [
      { lang: "ko", label: "숨고", url: "http://app.ac/xAVz63583", store: "숨고", note: "집수리·인테리어·생활 서비스 견적" }
    ],
    focus: [], mind: [], tech: [],
    default: []
  },

  /* ---------- 3c. 링크프라이스 제휴 대가성 문구 (언어별 · paidEndCard) ---------- */
  affiliateDisclosure: {
    ko: "이 포스팅은 제휴마케팅이 포함된 광고로 커미션을 지급 받습니다.",
    en: "This page contains affiliate marketing; we earn a commission from qualifying purchases.",
    ja: "このページはアフィリエイト広告を含み、適格な購入によりコミッションを受け取ります。",
    zh: "本頁面包含聯盟行銷廣告，符合條件的購買將使我們獲得佣金。",
    de: "Diese Seite enthält Affiliate-Links (Werbung). Bei einem Kauf über diese Links erhalten wir eine Provision.",
    fr: "Cette page contient des liens d'affiliation (publicité). Nous recevons une commission en cas d'achat via ces liens.",
    es: "Esta página contiene enlaces de afiliado (publicidad). Recibimos una comisión si compras a través de ellos."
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
      "hunter": [{ label: "판타지 소설", q: "판타지 소설" }, { label: "가죽 노트", q: "가죽 노트" }, { label: "무드등", q: "무드등" }, { label: "보드게임", q: "보드게임" }],
      exam:     [{ label: "공학용 계산기", q: "카시오 공학용 계산기" }, { label: "시험용 아날로그 손목시계", q: "수험용 아날로그 손목시계" }],
      language: [{ label: "무선 이어폰(듣기 학습)", q: "블루투스 이어폰" }, { label: "단어 암기 노트", q: "영어 단어장" }],
      health:   [{ label: "가정용 혈압계", q: "가정용 혈압계" }, { label: "폼롤러", q: "폼롤러" }],
      sleep:    [{ label: "수면 안대", q: "수면 안대" }, { label: "귀마개", q: "수면 귀마개" }],
      cooking:  [{ label: "디지털 주방저울", q: "디지털 주방저울" }, { label: "요리 온도계", q: "주방 요리 온도계" }],
      pet:      [{ label: "자동급식기", q: "반려동물 자동급식기" }, { label: "반려동물 브러시", q: "반려동물 빗 브러시" }],
      kids:     [{ label: "블루투스 스피커(오디오북)", q: "블루투스 스피커" }, { label: "한글 낱말카드", q: "한글 낱말카드" }],
      business: [{ label: "무선 숫자 키패드", q: "무선 숫자 키패드" }, { label: "USB-C 허브", q: "USB C 허브" }],
      money:    [{ label: "12자리 계산기", q: "12자리 계산기" }, { label: "가계부", q: "가계부 노트" }],
      "kr-yearend-tax": [{ label: "영수증 스캐너", q: "영수증 스캐너" }, { label: "문서 세단기", q: "문서 세단기" }, { label: "탁상 계산기", q: "탁상 계산기" }, { label: "가계부 노트", q: "가계부 노트" }],
      "quick-save": [{ label: "가계부 노트", q: "가계부 노트" }, { label: "영수증 스캐너", q: "영수증 스캐너" }, { label: "탁상 계산기", q: "탁상 계산기" }, { label: "스마트 플러그", q: "스마트 플러그" }],
      auto:     [{ label: "2채널 블랙박스", q: "2채널 블랙박스" }, { label: "타이어 공기압 주입기", q: "타이어 공기압 주입기" }],
      home:     [{ label: "레이저 거리측정기", q: "레이저 거리측정기" }, { label: "충전 드라이버", q: "충전 전동 드라이버" }],
      travel:   [{ label: "캐리어 무게 저울", q: "캐리어 저울" }, { label: "여행용 압축팩", q: "여행용 압축팩" }],
      camping:  [{ label: "캠핑 LED 랜턴", q: "캠핑 랜턴" }, { label: "휴대용 파워뱅크", q: "캠핑 파워뱅크" }],
      "senior-care": [{ label: "가정용 혈압계", q: "가정용 혈압계" }, { label: "욕실 안전 손잡이", q: "욕실 안전 손잡이" }],
      "running-posture": [{ label: "폼롤러", q: "폼롤러" }, { label: "요가 매트", q: "요가매트" }],
      "music-hobby": [{ label: "클립형 기타 튜너", q: "기타 튜너" }, { label: "메트로놈", q: "메트로놈" }],
      "cert-eip": [{ label: "노트북 거치대", q: "노트북 거치대" }, { label: "저소음 무선 키보드", q: "저소음 무선 키보드" }],
      "cert-khistory": [{ label: "수험용 스탑워치", q: "수험용 스톱워치" }, { label: "독서대", q: "독서대" }],
      "cert-realtor": [{ label: "수험용 계산기", q: "수험용 계산기" }, { label: "법전", q: "법전" }, { label: "독서대", q: "독서대" }],
      "janggi": [{ label: "원목 장기판 세트", q: "원목 장기판 세트" }, { label: "장기 입문서", q: "장기 입문서" }, { label: "아날로그 타이머", q: "아날로그 타이머" }],
      "jeonse": [{ label: "임대차·전세 법률 도서", q: "전세사기 예방 책" }, { label: "문서 정리 파일", q: "문서 정리 파일" }, { label: "서류 보관함", q: "서류 보관함" }],
      "stake": [{ label: "잠금형 서류 보관함", q: "잠금 서류 보관함" }, { label: "USB 메모리", q: "USB 메모리" }, { label: "문서 세단기", q: "문서 세단기" }, { label: "12자리 계산기", q: "12자리 계산기" }],
      "vip": [{ label: "가정용 혈압계", q: "가정용 혈압계" }, { label: "구급함 세트", q: "구급함" }, { label: "체온계", q: "체온계" }, { label: "보조배터리", q: "보조배터리 20000mAh" }],
      "heiress": [{ label: "12자리 계산기", q: "12자리 계산기" }, { label: "잠금형 서류 보관함", q: "잠금 서류 보관함" }, { label: "USB 메모리", q: "USB 메모리" }, { label: "문서 세단기", q: "문서 세단기" }],
      "audit": [{ label: "잠금형 서류 보관함", q: "잠금 서류 보관함" }, { label: "문서 세단기", q: "문서 세단기" }, { label: "USB 메모리", q: "USB 메모리" }, { label: "12자리 계산기", q: "12자리 계산기" }],
      "atelier": [{ label: "패션 디자인 스케치북", q: "패션 스케치북" }, { label: "원단", q: "패브릭 원단" }, { label: "재봉 도구", q: "재봉 도구" }, { label: "12자리 계산기", q: "12자리 계산기" }],
      "coachman": [{ label: "판타지 소설", q: "판타지 소설" }, { label: "가죽 노트", q: "가죽 노트" }, { label: "캠핑 랜턴", q: "캠핑 랜턴" }, { label: "보드게임", q: "보드게임" }],
      "penthouse": [{ label: "와인잔 세트", q: "와인잔 세트" }, { label: "카드 지갑", q: "카드 지갑" }, { label: "가죽 노트", q: "가죽 노트" }, { label: "12자리 계산기", q: "12자리 계산기" }],
      "tycoon": [{ label: "자동 우산", q: "자동 우산" }, { label: "가죽 노트", q: "가죽 노트" }, { label: "12자리 계산기", q: "12자리 계산기" }, { label: "2채널 블랙박스", q: "2채널 블랙박스" }],
      "adopted": [{ label: "가죽 서류 가방", q: "가죽 서류 가방" }, { label: "만년필", q: "만년필" }, { label: "가죽 노트", q: "가죽 노트" }, { label: "12자리 계산기", q: "12자리 계산기" }],
      "cleaner": [{ label: "독서대", q: "독서대" }, { label: "잠금형 서류 보관함", q: "잠금 서류 보관함" }, { label: "12자리 계산기", q: "12자리 계산기" }],
      "boxing": [{ label: "복싱 글러브", q: "복싱 글러브" }, { label: "복싱 미트", q: "복싱 미트" }, { label: "줄넘기", q: "줄넘기" }, { label: "복싱 핸드랩", q: "복싱 핸드랩" }],
      "empress": [{ label: "로맨스 판타지 소설", q: "로맨스 판타지 소설" }, { label: "판타지 소설", q: "판타지 소설" }, { label: "가죽 노트", q: "가죽 노트" }, { label: "무드등", q: "무드등" }],
      "campus": [{ label: "캠퍼스 로맨스 소설", q: "캠퍼스 로맨스 소설" }, { label: "가죽 노트", q: "가죽 노트" }, { label: "무드등", q: "무드등" }, { label: "텀블러", q: "보온 텀블러" }],
      "office": [{ label: "잠금형 서류 보관함", q: "잠금 서류 보관함" }, { label: "문서 세단기", q: "문서 세단기" }, { label: "USB 메모리", q: "USB 메모리" }, { label: "12자리 계산기", q: "12자리 계산기" }],
      "njob-tax": [{ label: "가계부 노트", q: "가계부 노트" }, { label: "12자리 계산기", q: "12자리 계산기" }, { label: "영수증 스캐너", q: "영수증 스캐너" }, { label: "문서 정리 파일", q: "문서 정리 파일" }],
      "realestate": [{ label: "임대차·전세 법률 도서", q: "전세사기 예방 책" }, { label: "주택임대차보호법 해설서", q: "주택임대차보호법" }, { label: "내용증명 우편 봉투", q: "내용증명 우편 봉투" }, { label: "서류 보관함", q: "서류 보관함" }],
      "legal": [{ label: "생활법률 안내서", q: "생활법률 책" }, { label: "문서 정리 파일", q: "문서 정리 파일" }, { label: "서류 보관함", q: "서류 보관함" }],
      "cert-safety": [{ label: "공학용 계산기", q: "카시오 공학용 계산기" }, { label: "수험용 계산기", q: "수험용 계산기" }, { label: "독서대", q: "독서대" }, { label: "무선 이어폰(암기 MP3)", q: "블루투스 이어폰" }],
      "cert-accounting": [{ label: "무선 계산기", q: "무선 계산기" }, { label: "독서대", q: "독서대" }, { label: "거북목 거치대", q: "노트북 거치대" }, { label: "손목보호 마우스패드", q: "손목보호 마우스패드" }],
      "cert-electrical": [{ label: "공학용 계산기", q: "카시오 공학용 계산기" }, { label: "독서대", q: "독서대" }, { label: "거북목 거치대", q: "노트북 거치대" }, { label: "LED 스탠드", q: "LED 스탠드" }],
      "cert-driver": [{ label: "초보운전 자석 스티커", q: "초보운전 자석 스티커" }, { label: "차량용 휴대폰 거치대", q: "차량용 휴대폰 거치대" }, { label: "운전면허 독서대", q: "독서대" }, { label: "광각 룸미러", q: "광각 룸미러" }],
      game:     [{ label: "바둑판 세트", q: "바둑판 세트" }, { label: "포커 칩 세트", q: "포커 칩 세트" }],
      focus:    [{ label: "뽀모도로 타이머", q: "타이머 시계" }, { label: "소음 차단 이어플러그", q: "이어플러그" }],
      mind:     [{ label: "기록용 노트", q: "만년필 노트" }, { label: "디퓨저", q: "아로마 디퓨저" }],
      /* 목록 페이지(메인·분류·무료·샘플) 상단 1줄 바 — 인기 범용 도구 3개 */
      "default": [{ label: "12자리 계산기", q: "12자리 계산기" }, { label: "무선 마우스", q: "무선 마우스" }, { label: "USB-C 충전기", q: "USB C 충전기" }, { label: "보조배터리", q: "보조배터리 20000mAh" }]
    },
    en: {
      "romcom": [{ label: "Romantic comedy novel", q: "romantic comedy novel" }, { label: "Weekly planner", q: "weekly planner" }, { label: "Insulated coffee mug", q: "insulated coffee mug" }, { label: "Scented candle", q: "scented candle" }],
      "alibi": [{ label: "Courtroom thriller novel", q: "legal thriller novel" }, { label: "USB voice recorder", q: "voice recorder" }, { label: "Locking file box", q: "lockable file box" }, { label: "Desk lamp", q: "desk lamp" }],
      exam:     [{ label: "Scientific calculator", q: "scientific calculator" }, { label: "Analog exam watch", q: "analog watch for exams" }],
      language: [{ label: "Wireless earbuds", q: "wireless earbuds" }, { label: "Vocabulary notebook", q: "vocabulary notebook" }],
      topik2:   [{ label: "TOPIK II prep book", q: "TOPIK II preparation book" }, { label: "Korean grammar in use", q: "Korean grammar in use" }, { label: "Korean vocabulary notebook", q: "Korean vocabulary notebook" }, { label: "Wireless earbuds", q: "wireless earbuds" }],
      health:   [{ label: "Blood pressure monitor", q: "blood pressure monitor" }, { label: "Foam roller", q: "foam roller" }],
      sleep:    [{ label: "Sleep mask", q: "sleep mask" }, { label: "Earplugs", q: "sleep earplugs" }],
      cooking:  [{ label: "Digital kitchen scale", q: "digital kitchen scale" }, { label: "Instant-read thermometer", q: "instant read meat thermometer" }],
      pet:      [{ label: "Automatic pet feeder", q: "automatic pet feeder" }, { label: "Pet grooming brush", q: "pet grooming brush" }],
      kids:     [{ label: "Bluetooth speaker", q: "bluetooth speaker" }, { label: "Flash cards for toddlers", q: "flash cards for toddlers" }],
      business: [{ label: "Wireless numeric keypad", q: "wireless numeric keypad" }, { label: "USB-C hub", q: "usb c hub" }],
      money:    [{ label: "Financial calculator", q: "financial calculator" }, { label: "Budget planner", q: "budget planner notebook" }],
      auto:     [{ label: "Dash cam", q: "dash cam" }, { label: "Tire inflator", q: "portable tire inflator" }],
      home:     [{ label: "Laser measure", q: "laser distance measure" }, { label: "Cordless screwdriver", q: "cordless electric screwdriver" }],
      travel:   [{ label: "Luggage scale", q: "luggage scale" }, { label: "Travel compression bags", q: "travel compression bags" }],
      camping:  [{ label: "Camping lantern", q: "camping lantern" }, { label: "Portable power station", q: "portable power station" }],
      "senior-care": [{ label: "Blood pressure monitor", q: "blood pressure monitor" }, { label: "Bathroom safety grab bar", q: "bathroom grab bar" }],
      "running-posture": [{ label: "Foam roller", q: "foam roller" }, { label: "Yoga mat", q: "yoga mat" }],
      "music-hobby": [{ label: "Clip-on guitar tuner", q: "clip on guitar tuner" }, { label: "Metronome", q: "metronome" }],
      legal:    [{ label: "DocuSafe fireproof document bag", q: "fireproof document bag" }, { label: "Certified mail supplies kit", q: "certified mail envelopes labels" }],
      tenant:   [{ label: "Renters' rights handbook", q: "renters rights handbook" }, { label: "Certified mail supplies kit", q: "certified mail envelopes labels" }, { label: "Document organizer folder", q: "document organizer folder" }, { label: "Fireproof document bag", q: "fireproof document bag" }],
      romance:  [{ label: "Romance novel paperback", q: "romance novel paperback" }, { label: "Hardcover journal notebook", q: "hardcover journal notebook" }, { label: "Cozy throw blanket", q: "cozy throw blanket" }, { label: "Scented candle", q: "scented candle" }],
      prenup:   [{ label: "Prenup legal guide", q: "prenup legal guide" }, { label: "Wedding planner notebook", q: "wedding planner notebook" }, { label: "Sapphire ring jewelry", q: "sapphire ring jewelry" }, { label: "Cozy throw blanket", q: "cozy throw blanket" }],
      patent:   [{ label: "Hardware security key", q: "hardware security key" }, { label: "Cybersecurity book", q: "cybersecurity book" }, { label: "USB-C hub", q: "usb c hub" }, { label: "Laptop stand", q: "laptop stand" }],
      chef:     [{ label: "Chef's knife", q: "chef knife" }, { label: "Cast iron skillet", q: "cast iron skillet" }, { label: "Instant-read thermometer", q: "instant read meat thermometer" }, { label: "Wine decanter", q: "wine decanter" }],
      bank:     [{ label: "Personal finance book", q: "personal finance book" }, { label: "Financial calculator", q: "financial calculator" }, { label: "Fireproof document bag", q: "fireproof document bag" }, { label: "Document organizer folder", q: "document organizer folder" }],
      mechanic: [{ label: "Car detailing kit", q: "car detailing kit" }, { label: "Mechanic tool set", q: "mechanic tool set" }, { label: "Leather wallet", q: "leather wallet" }, { label: "Model airplane kit", q: "model airplane kit" }],
      veteran:  [{ label: "Tech organizer pouch", q: "tech organizer pouch" }, { label: "Brown tweed blazer", q: "brown tweed blazer" }, { label: "Hardcover notebook", q: "hardcover notebook" }, { label: "Portable charger power bank", q: "portable charger power bank" }],
      probono:  [{ label: "Leather briefcase", q: "leather briefcase" }, { label: "Digital voice recorder", q: "digital voice recorder" }, { label: "Hardcover notebook", q: "hardcover notebook" }, { label: "Document organizer folder", q: "document organizer folder" }],
      rentedthroat: [{ label: "Acoustic guitar", q: "acoustic guitar" }, { label: "Studio headphones", q: "studio headphones" }, { label: "Songwriter journal", q: "songwriter journal" }, { label: "Dynamic microphone", q: "dynamic microphone" }],
      medical:  [{ label: "Medical records binder", q: "medical records binder" }, { label: "Document organizer folder", q: "document organizer folder" }, { label: "Receipt scanner", q: "receipt scanner" }, { label: "Certified mail supplies kit", q: "certified mail envelopes labels" }],
      freelance: [{ label: "Freelancer invoicing & tax guide", q: "freelancer invoice tax guide" }, { label: "Invoice book (carbonless)", q: "invoice book carbonless" }, { label: "Certified mail supplies kit", q: "certified mail envelopes labels" }, { label: "Fireproof document bag", q: "fireproof document bag" }],
      "us-tax": [{ label: "Small Business Tax guide", q: "small business tax guide" }, { label: "Receipt scanner", q: "receipt scanner" }, { label: "Financial calculator", q: "financial calculator" }, { label: "Receipt & expense organizer", q: "receipt organizer" }],
      "us-credit": [{ label: "Personal finance book", q: "personal finance book" }, { label: "Budget planner", q: "budget planner notebook" }, { label: "Financial calculator", q: "financial calculator" }, { label: "Document organizer", q: "document organizer folder" }],
      "us-retire": [{ label: "Retirement planning book", q: "retirement planning book 2027" }, { label: "Financial calculator", q: "financial calculator" }, { label: "Budget planner", q: "budget planner notebook" }, { label: "Document organizer", q: "document organizer folder" }],
      "quick-save": [{ label: "Budget planner", q: "budget planner notebook" }, { label: "Receipt scanner", q: "receipt scanner" }, { label: "Financial calculator", q: "financial calculator" }, { label: "Document organizer", q: "document organizer folder" }],
      chess:    [{ label: "Tournament chess set", q: "tournament chess set" }, { label: "Digital chess clock", q: "chess clock" }],
      game:     [{ label: "Go board set", q: "go board game set" }, { label: "Poker chip set", q: "poker chip set" }],
      focus:    [{ label: "Pomodoro timer", q: "pomodoro timer" }, { label: "Noise-reducing earplugs", q: "noise reducing earplugs" }],
      mind:     [{ label: "Journal notebook", q: "hardcover journal notebook" }, { label: "Essential oil diffuser", q: "essential oil diffuser" }],
      "default": [{ label: "12-digit calculator", q: "12 digit calculator" }, { label: "Wireless mouse", q: "wireless mouse" }, { label: "USB-C charger", q: "usb c charger" }, { label: "Portable charger", q: "portable charger power bank" }]
    },
    ja: {
      "rainystation": [{ label: "建築雑誌", q: "建築 雑誌" }, { label: "スケッチブック", q: "スケッチブック" }, { label: "折りたたみ傘", q: "折りたたみ傘" }, { label: "万年筆", q: "万年筆" }],
      "apothecary": [{ label: "ハーブ栽培キット", q: "ハーブ 栽培キット" }, { label: "薬草茶", q: "薬草茶" }, { label: "アロマディフューザー", q: "アロマディフューザー" }],
      exam:     [{ label: "関数電卓", q: "関数電卓" }, { label: "試験用アナログ腕時計", q: "試験用 アナログ腕時計" }],
      language: [{ label: "ワイヤレスイヤホン", q: "ワイヤレスイヤホン" }, { label: "英単語帳", q: "英単語帳" }],
      health:   [{ label: "血圧計", q: "血圧計 上腕式" }, { label: "フォームローラー", q: "フォームローラー" }],
      sleep:    [{ label: "アイマスク", q: "アイマスク 睡眠" }, { label: "耳栓", q: "耳栓 睡眠" }],
      cooking:  [{ label: "デジタルキッチンスケール", q: "デジタルキッチンスケール" }, { label: "料理温度計", q: "料理用温度計" }],
      pet:      [{ label: "自動給餌器", q: "ペット 自動給餌器" }, { label: "ペット用ブラシ", q: "ペット用ブラシ" }],
      kids:     [{ label: "Bluetoothスピーカー", q: "Bluetooth スピーカー" }, { label: "ひらがなカード", q: "ひらがな カード" }],
      business: [{ label: "テンキー", q: "USB テンキー" }, { label: "USB-Cハブ", q: "USB-C ハブ" }],
      money:    [{ label: "電卓 12桁", q: "電卓 12桁" }, { label: "家計簿", q: "家計簿 ノート" }],
      auto:     [{ label: "ドライブレコーダー", q: "ドライブレコーダー" }, { label: "タイヤ空気入れ", q: "タイヤ 空気入れ" }],
      home:     [{ label: "レーザー距離計", q: "レーザー距離計" }, { label: "電動ドライバー", q: "電動ドライバー" }],
      travel:   [{ label: "スーツケース用はかり", q: "スーツケース はかり" }, { label: "圧縮袋", q: "衣類 圧縮袋" }],
      camping:  [{ label: "LEDランタン", q: "キャンプ ランタン" }, { label: "ポータブル電源", q: "ポータブル電源" }],
      "senior-care": [{ label: "血圧計", q: "血圧計 上腕式" }, { label: "浴室手すり", q: "浴室 手すり" }],
      "running-posture": [{ label: "フォームローラー", q: "フォームローラー" }, { label: "ヨガマット", q: "ヨガマット" }],
      "music-hobby": [{ label: "クリップ式ギターチューナー", q: "ギター チューナー" }, { label: "メトロノーム", q: "メトロノーム" }],
      mahjong:  [{ label: "麻雀牌 セット", q: "麻雀牌 セット" }, { label: "麻雀 点棒 セット", q: "麻雀 点棒 セット" }],
      shogi:    [{ label: "木製将棋盤・駒セット", q: "木製 将棋盤 駒 セット" }, { label: "詰将棋・棋書", q: "詰将棋 問題集" }, { label: "対局時計", q: "将棋 対局時計" }],
      "jp-tax": [{ label: "新NISA・iDeCo 入門書", q: "新NISA iDeCo 本" }, { label: "確定申告 ガイドブック", q: "確定申告 2027 本" }, { label: "電卓 12桁", q: "電卓 12桁" }, { label: "領収書・書類ファイル", q: "領収書 ファイル 仕訳" }],
      "quick-save": [{ label: "電卓 12桁", q: "電卓 12桁" }, { label: "家計簿 ノート", q: "家計簿 ノート" }, { label: "レシート ファイル", q: "レシート ファイル" }, { label: "ファイルボックス", q: "ファイルボックス" }],
      "cert-boki": [{ label: "電卓 12桁", q: "電卓 12桁 簿記" }, { label: "簿記 参考書", q: "日商簿記 3級 テキスト 2027" }, { label: "ブックスタンド", q: "ブックスタンド 読書台" }, { label: "ブルーライトカット眼鏡", q: "ブルーライトカット 眼鏡 PC" }],
      poker:    [{ label: "ポーカー チップ セット", q: "ポーカー チップ セット" }, { label: "プラスチック トランプ", q: "プラスチック トランプ ポーカー" }],
      game:     [{ label: "囲碁セット", q: "囲碁 セット" }, { label: "ポーカーセット", q: "ポーカー チップ セット" }],
      focus:    [{ label: "ポモドーロタイマー", q: "タイマー 勉強" }, { label: "耳栓", q: "耳栓 集中" }],
      mind:     [{ label: "ジャーナルノート", q: "ジャーナル ノート" }, { label: "アロマディフューザー", q: "アロマディフューザー" }],
      "realestate": [{ label: "賃貸の原状回復・退去費用ガイド", q: "賃貸 原状回復 退去費用" }, { label: "内容証明 用紙・封筒セット", q: "内容証明 用紙 封筒" }, { label: "契約書 ファイル", q: "契約書 ファイル" }, { label: "引越し 掃除セット", q: "引越し 掃除 セット" }],
      "legal": [{ label: "消費者契約法 解説本", q: "消費者契約法 解説" }, { label: "民事調停 申立書 用紙", q: "民事調停 申立書" }, { label: "ファイルボックス", q: "ファイルボックス" }],
      "freelance": [{ label: "フリーランスの請求書・確定申告ガイド", q: "フリーランス 確定申告 本" }, { label: "請求書・領収書ファイル", q: "請求書 ファイル" }, { label: "内容証明 用紙・封筒セット", q: "内容証明 用紙 封筒" }, { label: "領収書スキャナー", q: "レシート スキャナー" }],
      "romance": [{ label: "悪役令嬢 ライトノベル", q: "悪役令嬢 ライトノベル" }, { label: "ファンタジー文庫本", q: "ファンタジー 文庫本" }, { label: "ハードカバーノート", q: "ハードカバー ノート" }, { label: "アロマキャンドル", q: "アロマキャンドル" }],
      "awakening": [{ label: "追放・覚醒 ライトノベル", q: "追放 覚醒 ライトノベル" }, { label: "ファンタジー文庫本", q: "ファンタジー 文庫本" }, { label: "レザー ノートカバー", q: "レザー ノートカバー" }, { label: "LED ランタン", q: "LED ランタン" }],
      "saintess": [{ label: "聖女 追放 ライトノベル", q: "聖女 追放 ライトノベル" }, { label: "ファンタジー文庫本", q: "ファンタジー 文庫本" }, { label: "ハードカバーノート", q: "ハードカバー ノート" }, { label: "アロマキャンドル", q: "アロマキャンドル" }],
      "blacksmith": [{ label: "鍛冶師 追放 ライトノベル", q: "鍛冶師 追放 ライトノベル" }, { label: "ファンタジー文庫本", q: "ファンタジー 文庫本" }, { label: "レザー ノートカバー", q: "レザー ノートカバー" }, { label: "LED ランタン", q: "LED ランタン" }],
      "shadowbank": [{ label: "婚約破棄 ライトノベル", q: "婚約破棄 ライトノベル" }, { label: "ファンタジー文庫本", q: "ファンタジー 文庫本" }, { label: "レザー ノートカバー", q: "レザー ノートカバー" }, { label: "電卓 12桁", q: "電卓 12桁" }],
      "zaibatsu": [{ label: "運転手 文庫本", q: "運転手 文庫本" }, { label: "レザー ノートカバー", q: "レザー ノートカバー" }, { label: "電卓 12桁", q: "電卓 12桁" }, { label: "折りたたみ傘", q: "折りたたみ傘" }],
      "dragonknight": [{ label: "ファンタジー文庫本", q: "ファンタジー 文庫本" }, { label: "レザー ノートカバー", q: "レザー ノートカバー" }, { label: "LED ランタン", q: "LED ランタン" }, { label: "アウトドア ナイフ", q: "アウトドア ナイフ" }],
      "ryotei": [{ label: "板前 小説", q: "板前 小説" }, { label: "和食 料理本", q: "和食 料理本" }, { label: "出汁パック", q: "出汁パック" }, { label: "和包丁", q: "和包丁" }],
      "kimono": [{ label: "藍染め 染料", q: "藍染め 染料" }, { label: "裁ちばさみ 和裁", q: "裁ちばさみ 和裁" }, { label: "着物 反物", q: "着物 反物" }, { label: "書道 筆", q: "書道 筆" }],
      "hanabi": [{ label: "線香花火 セット", q: "線香花火 セット" }, { label: "手持ち花火 詰め合わせ", q: "手持ち花火 詰め合わせ" }, { label: "祭り 法被", q: "祭り 法被" }, { label: "花火 写真集", q: "花火 写真集" }],
      "default": [{ label: "電卓 12桁", q: "電卓 12桁" }, { label: "ワイヤレスマウス", q: "ワイヤレス マウス" }, { label: "USB-C充電器", q: "USB-C 充電器" }, { label: "モバイルバッテリー", q: "モバイルバッテリー" }]
    },
    /* 중국어권은 Amazon.com(영어 검색어가 결과가 정확) — 라벨은 중국어 */
    zh: {
      "campusband": [{ label: "吉他調音器", q: "clip on guitar tuner" }, { label: "吉他譜架", q: "music stand" }, { label: "硬殼筆記本", q: "hardcover journal notebook" }, { label: "精裝筆記本", q: "hardcover journal notebook" }],
      "nightmarket": [{ label: "台灣小吃食譜", q: "台灣小吃食譜" }, { label: "不鏽鋼炒鍋", q: "不鏽鋼炒鍋" }, { label: "廚房圍裙", q: "廚房圍裙" }, { label: "精裝筆記本", q: "精裝筆記本" }],
      "xianxia": [{ label: "武俠小說", q: "武俠小說" }, { label: "奇幻小說", q: "奇幻小說" }, { label: "精裝筆記本", q: "精裝筆記本" }],
      exam:     [{ label: "科學計算器", q: "scientific calculator" }, { label: "考試用指標手錶", q: "analog watch for exams" }],
      language: [{ label: "無線耳機", q: "wireless earbuds" }, { label: "單詞本", q: "vocabulary notebook" }],
      health:   [{ label: "家用血壓計", q: "blood pressure monitor" }, { label: "泡沫軸", q: "foam roller" }],
      sleep:    [{ label: "睡眠眼罩", q: "sleep mask" }, { label: "耳塞", q: "sleep earplugs" }],
      cooking:  [{ label: "廚房電子秤", q: "digital kitchen scale" }, { label: "探針溫度計", q: "instant read meat thermometer" }],
      pet:      [{ label: "自動餵食器", q: "automatic pet feeder" }, { label: "寵物梳", q: "pet grooming brush" }],
      kids:     [{ label: "藍芽音箱", q: "bluetooth speaker" }, { label: "識字卡", q: "flash cards for toddlers" }],
      business: [{ label: "無線數字鍵盤", q: "wireless numeric keypad" }, { label: "USB-C 擴充套件塢", q: "usb c hub" }],
      money:    [{ label: "財務計算器", q: "financial calculator" }, { label: "記帳本", q: "budget planner notebook" }],
      "tw-etf": [{ label: "財務計算機", q: "financial calculator" }, { label: "12位計算機", q: "12 digit calculator" }, { label: "記帳本", q: "budget planner notebook" }, { label: "檔案收納夾", q: "document organizer folder" }],
      "tw-labor-tax": [{ label: "12位計算機", q: "12 digit calculator" }, { label: "檔案掃描器", q: "document scanner" }, { label: "檔案收納夾", q: "document organizer folder" }, { label: "碎紙機", q: "paper shredder" }],
      "hk-tax": [{ label: "12位計算機", q: "12 digit calculator" }, { label: "檔案收納夾", q: "document organizer folder" }, { label: "碎紙機", q: "paper shredder" }, { label: "收據掃描器", q: "receipt scanner" }],
      "quick-save": [{ label: "12位計算機", q: "12 digit calculator" }, { label: "記帳本", q: "budget planner notebook" }, { label: "收據掃描器", q: "receipt scanner" }, { label: "檔案收納夾", q: "document organizer folder" }],
      auto:     [{ label: "行車記錄儀", q: "dash cam" }, { label: "車載充氣泵", q: "portable tire inflator" }],
      home:     [{ label: "鐳射測距儀", q: "laser distance measure" }, { label: "充電螺絲刀", q: "cordless electric screwdriver" }],
      travel:   [{ label: "行李箱秤", q: "luggage scale" }, { label: "壓縮收納袋", q: "travel compression bags" }],
      camping:  [{ label: "露營燈", q: "camping lantern" }, { label: "戶外電源", q: "portable power station" }],
      "senior-care": [{ label: "家用血壓計", q: "blood pressure monitor" }, { label: "浴室扶手", q: "bathroom grab bar" }],
      "running-posture": [{ label: "泡沫軸", q: "foam roller" }, { label: "瑜伽墊", q: "yoga mat" }],
      "music-hobby": [{ label: "夾式吉他調音器", q: "clip on guitar tuner" }, { label: "節拍器", q: "metronome" }],
      game:     [{ label: "圍棋套裝", q: "go board game set" }, { label: "撲克籌碼套裝", q: "poker chip set" }],
      focus:    [{ label: "番茄鍾", q: "pomodoro timer" }, { label: "隔音耳塞", q: "noise reducing earplugs" }],
      mind:     [{ label: "手帳本", q: "hardcover journal notebook" }, { label: "香薰機", q: "essential oil diffuser" }],
      "legal": [{ label: "租賃契約法律書", q: "rental lease law book" }, { label: "存證信函專用紙", q: "certified mail envelopes labels" }, { label: "檔案收納夾", q: "document organizer folder" }, { label: "碎紙機", q: "paper shredder" }],
      "empire": [{ label: "商業策略書", q: "business strategy book" }, { label: "12位計算器", q: "12 digit calculator" }, { label: "檔案收納夾", q: "document organizer folder" }, { label: "碎紙機", q: "paper shredder" }],
      "reborn": [{ label: "豪門言情小說", q: "billionaire romance novel" }, { label: "精裝筆記本", q: "hardcover journal notebook" }, { label: "香氛蠟燭", q: "scented candle" }, { label: "12位計算機", q: "12 digit calculator" }],
      "mountain": [{ label: "登山護膝", q: "hiking knee brace" }, { label: "戶外頭燈", q: "headlamp" }, { label: "輕便雨衣", q: "rain poncho" }, { label: "登山杖", q: "trekking poles" }],
      "stunt": [{ label: "運動護膝", q: "knee support brace" }, { label: "動作電影藍光", q: "action movie blu ray" }, { label: "護腕護具", q: "wrist wrap brace" }, { label: "精裝筆記本", q: "hardcover journal notebook" }],
      "lion": [{ label: "醒獅頭擺件", q: "lion dance costume" }, { label: "大鼓", q: "drum" }, { label: "功夫小說", q: "martial arts novel" }, { label: "精裝筆記本", q: "hardcover journal notebook" }],
      "jade": [{ label: "放大鏡", q: "magnifying glass" }, { label: "強光手電筒", q: "led flashlight" }, { label: "玉石展示盒", q: "display case" }, { label: "精裝筆記本", q: "hardcover journal notebook" }],
      "tea": [{ label: "茶葉禮盒", q: "tea gift set" }, { label: "紫砂茶壺", q: "yixing teapot" }, { label: "茶具組", q: "tea set" }, { label: "精裝筆記本", q: "hardcover journal notebook" }],
      "surgeon": [{ label: "醫療驚悚小說", q: "medical thriller novel" }, { label: "精裝筆記本", q: "hardcover journal notebook" }, { label: "保溫杯", q: "insulated water bottle" }, { label: "12位計算機", q: "12 digit calculator" }],
      "auction": [{ label: "放大鏡", q: "magnifying glass" }, { label: "紫外線手電筒", q: "uv flashlight" }, { label: "收藏展示盒", q: "display case" }, { label: "精裝筆記本", q: "hardcover journal notebook" }],
      "healer": [{ label: "豪門言情小說", q: "billionaire romance novel" }, { label: "精裝筆記本", q: "hardcover journal notebook" }, { label: "香氛蠟燭", q: "scented candle" }, { label: "12位計算機", q: "12 digit calculator" }],
      "hiddenheir": [{ label: "豪門言情小說", q: "billionaire romance novel" }, { label: "精裝筆記本", q: "hardcover journal notebook" }, { label: "香氛蠟燭", q: "scented candle" }, { label: "12位計算機", q: "12 digit calculator" }],
      "inheritance": [{ label: "繼承與遺產法律實務書", q: "estate planning law book" }, { label: "存證信函專用紙", q: "certified mail envelopes labels" }, { label: "檔案收納夾", q: "document organizer folder" }, { label: "碎紙機", q: "paper shredder" }],
      "realestate": [{ label: "租賃契約法律書", q: "rental lease law book" }, { label: "12位計算器", q: "12 digit calculator" }, { label: "檔案收納夾", q: "document organizer folder" }],
      "default": [{ label: "12位計算器", q: "12 digit calculator" }, { label: "無線滑鼠", q: "wireless mouse" }, { label: "USB-C 充電器", q: "usb c charger" }, { label: "移動電源", q: "portable charger power bank" }]
    },
      de: {
        "business": [{ label: "Feuerfeste Dokumententasche", q: "feuerfeste Dokumententasche" }, { label: "Taschenrechner 12 Stellen", q: "Taschenrechner 12 Stellen" }, { label: "USB-C-Hub", q: "USB-C Hub" }],
        "money": [{ label: "Taschenrechner 12 Stellen", q: "Taschenrechner 12 Stellen" }, { label: "Haushaltsbuch", q: "Haushaltsbuch" }],
        "legal": [{ label: "Aktenschutzhülle", q: "Aktenschutzhülle" }, { label: "Aktenvernichter", q: "Aktenvernichter" }],
        "home": [{ label: "Laser-Entfernungsmesser", q: "Laser Entfernungsmesser" }, { label: "Akkuschrauber", q: "Akkuschrauber" }],
        "health": [{ label: "Blutdruckmessgerät", q: "Blutdruckmessgerät" }, { label: "Faszienrolle", q: "Faszienrolle" }],
        "sleep": [{ label: "Schlafmaske", q: "Schlafmaske" }, { label: "Ohrstöpsel", q: "Ohrstöpsel" }],
        "travel": [{ label: "Kofferwaage", q: "Kofferwaage" }, { label: "Vakuumbeutel für Reisen", q: "Vakuumbeutel Reise" }],
        "chess": [{ label: "Schachspiel", q: "Schachspiel" }, { label: "Schachuhr", q: "Schachuhr" }],
        "default": [{ label: "Taschenrechner 12 Stellen", q: "Taschenrechner 12 Stellen" }, { label: "Dokumentenorganizer", q: "Dokumentenorganizer" }, { label: "USB-C-Ladegerät", q: "USB C Ladegerät" }, { label: "Powerbank", q: "Powerbank" }]
      },
      fr: {
        "business": [{ label: "Pochette de documents ignifuge", q: "pochette documents ignifuge" }, { label: "Calculatrice 12 chiffres", q: "calculatrice 12 chiffres" }, { label: "Hub USB-C", q: "hub USB C" }],
        "money": [{ label: "Calculatrice 12 chiffres", q: "calculatrice 12 chiffres" }, { label: "Carnet de comptes", q: "carnet de compte" }],
        "legal": [{ label: "Classeur de protection", q: "classeur dossier" }, { label: "Destructeur de documents", q: "destructeur de documents" }],
        "home": [{ label: "Mètre laser", q: "mètre laser" }, { label: "Tournevis sans fil", q: "tournevis sans fil" }],
        "health": [{ label: "Tensiomètre", q: "tensiomètre" }, { label: "Rouleau de massage", q: "rouleau massage" }],
        "sleep": [{ label: "Masque de sommeil", q: "masque de sommeil" }, { label: "Bouchons d’oreilles", q: "bouchons oreilles" }],
        "travel": [{ label: "Pèse-bagage", q: "pèse bagage" }, { label: "Sacs sous vide de voyage", q: "sac sous vide voyage" }],
        "chess": [{ label: "Jeu d’échecs", q: "jeu échecs" }, { label: "Pendule d’échecs", q: "pendule échecs" }],
        "default": [{ label: "Calculatrice 12 chiffres", q: "calculatrice 12 chiffres" }, { label: "Organiseur de documents", q: "organiseur documents" }, { label: "Chargeur USB-C", q: "chargeur USB C" }, { label: "Batterie externe", q: "batterie externe" }]
      },
      es: {
        "business": [{ label: "Funda de documentos ignífuga", q: "funda documentos ignífuga" }, { label: "Calculadora de 12 dígitos", q: "calculadora 12 dígitos" }, { label: "Hub USB-C", q: "hub USB C" }],
        "money": [{ label: "Calculadora de 12 dígitos", q: "calculadora 12 dígitos" }, { label: "Libro de cuentas", q: "libro de cuentas" }],
        "legal": [{ label: "Archivador de protección", q: "archivador documentos" }, { label: "Destructora de documentos", q: "destructora de documentos" }],
        "home": [{ label: "Medidor láser", q: "medidor láser" }, { label: "Atornillador inalámbrico", q: "atornillador inalámbrico" }],
        "health": [{ label: "Tensiómetro", q: "tensiómetro" }, { label: "Rodillo de espuma", q: "rodillo espuma" }],
        "sleep": [{ label: "Antifaz para dormir", q: "antifaz dormir" }, { label: "Tapones para oídos", q: "tapones oídos" }],
        "travel": [{ label: "Báscula de equipaje", q: "báscula equipaje" }, { label: "Bolsas de compresión de viaje", q: "bolsas compresión viaje" }],
        "chess": [{ label: "Juego de ajedrez", q: "juego ajedrez" }, { label: "Reloj de ajedrez", q: "reloj ajedrez" }],
        "default": [{ label: "Calculadora de 12 dígitos", q: "calculadora 12 dígitos" }, { label: "Organizador de documentos", q: "organizador documentos" }, { label: "Cargador USB-C", q: "cargador USB C" }, { label: "Batería externa", q: "batería externa" }]
      }  /* W153 Tools de/fr/es */
  },

  /* ---------- 7. 상품 → 주제 연결 ----------
     위에서부터 먼저 맞는 규칙 하나만 씁니다. (slug 는 상품 파일명에서 .html 뺀 값) */
  topics: [
    { topic: "cooking",  re: "^cert-(korean-cooking|confectionery|baking)-craftsman$" },
    { topic: "cooking",  re: "^(food-|home-baking-25$|meal-prep-15$)" },
    { topic: "topik2",   re: "^topik2-en$" },
    { topic: "language", re: "^(toeic-|korean-topik|jlpt-|lang-|multi-lang-flashcard$)" },
    { topic: "cert-eip", re: "^cert-eip$" },
    { topic: "cert-khistory", re: "^cert-khistory-1st$" },
    { topic: "cert-realtor", re: "^cert-realtor-all$" },
    { topic: "janggi", re: "^janggi-kr$" },
    { topic: "jeonse", re: "^jeonse-defense-kr$" },
    { topic: "realestate", re: "^jeonse-d30$" },
    { topic: "freelance",  re: "^unpaid-invoice-72h$" },
    { topic: "realestate", re: "^taikyo-38$" },
    { topic: "legal",      re: "^tw-deposit-defense$" },
    { topic: "inheritance", re: "^tw-inheritance-3m$" },
    { topic: "medical",    re: "^medical-bill-audit$" },
    { topic: "legal",      re: "^jp-unfair-dismissal-reverse$" },
    { topic: "njob-tax",   re: "^njob-tax-reverse$" },
    { topic: "realestate", re: "^auction-dividend-d14$" },
    { topic: "freelance",  re: "^jp-unpaid-72h$" },
    { topic: "tenant",     re: "^us-deposit-2x-reverse$" },
    { topic: "office",     re: "^kr-regression-ledger$" },
    { topic: "stake",      re: "^kr-secret-stake-51$" },
    { topic: "vip",        re: "^kr-vip-ward-director$" },
    { topic: "heiress",    re: "^kr-returned-heiress-ceo$" },
    { topic: "audit",      re: "^kr-audit-whistleblower$" },
    { topic: "atelier",    re: "^kr-contract-atelier-ceo$" },
    { topic: "coachman",   re: "^kr-coachman-god-queen-fall$" },
    { topic: "tycoon",     re: "^kr-driver-tycoon-wife-fall$" },
    { topic: "penthouse",  re: "^kr-midnight-penthouse-owner$" },
    { topic: "adopted",    re: "^kr-adopted-son-hidden-heir$" },
    { topic: "cleaner",    re: "^kr-janitor-creditor-chairman$" },
    { topic: "boxing",     re: "^kr-coward-coach-champion$" },
    { topic: "empress",    re: "^kr-contract-empress-second-chance$" },
    { topic: "campus",     re: "^kr-campus-secret-contract-love$" },
    { topic: "apothecary", re: "^jp-isekai-apothecary-frontier$" },
    { topic: "campusband", re: "^tw-campus-band-first-love-zh$" },
    { topic: "xianxia",    re: "^tw-broken-meridian-sword-sect-zh$" },
    { topic: "nightmarket", re: "^tw-nightmarket-chef-secret-recipe-zh$" },
    { topic: "romcom",     re: "^us-rival-editors-fake-fiance$" },
    { topic: "alibi",      re: "^us-silent-alibi-courtroom$" },
    { topic: "hunter",     re: "^kr-f-rank-hunter-chronicle$" },
    { topic: "rainystation", re: "^jp-rainy-station-architect-love$" },
    { topic: "empire",     re: "^tw-empire-counter-zh$" },
    { topic: "romance",    re: "^us-midnight-heiress$" },
    { topic: "prenup",     re: "^us-billionaire-clause$" },
    { topic: "patent",     re: "^us-stolen-patent-direct$" },
    { topic: "chef",       re: "^us-secret-chef-empire$" },
    { topic: "bank",       re: "^us-janitor-bought-bank$" },
    { topic: "mechanic",   re: "^us-billionaire-mechanic-ex-bride$" },
    { topic: "veteran",    re: "^us-forgotten-veteran-tech-founder$" },
    { topic: "probono",    re: "^us-probono-majority-shareholder$" },
    { topic: "rentedthroat", re: "^us-rented-throat-master-tape$" },
    { topic: "romance",    re: "^jp-villainess-awake$" },
    { topic: "awakening",  re: "^jp-appraiser-awakening$" },
    { topic: "saintess",   re: "^jp-original-sage-exile$" },
    { topic: "blacksmith", re: "^jp-divine-blacksmith-exile$" },
    { topic: "shadowbank", re: "^jp-shadow-bank-heiress$" },
    { topic: "zaibatsu", re: "^jp-driver-hidden-zaibatsu$" },
    { topic: "dragonknight", re: "^jp-porter-dragon-knight$" },
    { topic: "ryotei", re: "^jp-banished-head-chef-ryotei$" },
    { topic: "kimono", re: "^jp-expelled-master-dyer-kimono$" },
    { topic: "hanabi", re: "^jp-expelled-hanabi-master-fireworks$" },
    { topic: "reborn",     re: "^tw-reborn-heiress-zh$" },
    { topic: "hiddenheir", re: "^tw-hidden-heir-board-zh$" },
    { topic: "healer",     re: "^tw-miracle-healer-zh$" },
    { topic: "auction",    re: "^tw-golden-eye-auction-zh$" },
    { topic: "surgeon",    re: "^tw-silent-surgeon-heir-zh$" },
    { topic: "tea",        re: "^tw-hidden-master-tea-empire-zh$" },
    { topic: "jade",       re: "^tw-stolen-jade-heiress-zh$" },
    { topic: "lion",       re: "^tw-golden-lion-return-zh$" },
    { topic: "stunt",      re: "^tw-stunt-king-return-zh$" },
    { topic: "mountain",   re: "^tw-mountain-god-porter-zh$" },
    { topic: "hk-tax",     re: "^hk-mpf-tax-rent$" },
    { topic: "cert-safety", re: "^cert-safety-kr$" },
    { topic: "cert-accounting", re: "^cert-accounting$" },
    { topic: "cert-boki", re: "^cert-boki-jp$" },
    { topic: "cert-electrical", re: "^cert-electrical$" },
    { topic: "cert-driver", re: "^cert-driver$" },
    { topic: "exam",     re: "^(cert-|sqld$|khistory$|ncs-core$|realtor-1st$|study-exam-kit$|civil-service-admin$|sat-math-en$|sat-rw-en$|takken-jp$|gsat-chinese-zh$|gsat-english-zh$|gsat-math-zh$|math-csat-kr$|aws-saa-en$|boki2-jp$|tw-realtor-zh$|bigdata-analyst-kr$|cert-realestate2-kr$|fp2-jp$|care-worker-kr$|kaigo-fukushi-jp$|cna-care-en$|care-worker-zh$|comptia-sec-en$|cert-fe-jp$|cert-info-proc-kr$|cert-elec-kr$|cert-pmp-en$|toeic-900-zh$|toeic-900-jp$|toeic-900-kr$|nclex-rn-en$|gyoseishoshi-jp$|nursing-rn-zh$|nursing-rn-jp$|nursing-rn-kr$|social-worker-kr$|us-realtor-en$|sharoushi-jp$|bookkeeper-zh$|cert-comskill-kr$|cpa-far-en$|cert-khistory-kr$|tw-civil-admin-zh$|comptia-aplus-en$|cert-job-counselor-kr$|shoken-gaimuin-jp$|housing-manager-kr$|cfa-l1-en$|tour-guide-zh$|otsu4-jp$|jlpt-n1-zh$|tax-acct-kr$|comptia-net-en$|boki3-jp$|tw-trust-zh$|sqld-kr$|azure-az104-en$|adsp-kr$|fp3-jp$|tw-re-agent-zh$|driver-license-kr$|aws-clf-en$|eisei-jp$|tw-life-ins-zh$|finra-sie-en$)" },
    { topic: "kids",     re: "^(fairy-|kids-vocab-hanja$|study-habit-kids$|parenting-teen-guide$)" },
    { topic: "pet",      re: "^(pet-care-|plant-care-kit$)" },
    { topic: "sleep",    re: "^(deep-sleep-routine$|sleep-condition-kit$)" },
    { topic: "health",   re: "^(health-|blood-test-decoder$|gut-health-reset$|neck-back-reset$|diet-fasting-kit$|fitness-kit$|burnout-reset-21$|eldercare-guide$|medical-claim-kit$|free-blood-sugar)" },
    { topic: "mahjong",  re: "^mahjong-" },
    { topic: "shogi",    re: "^shogi-" },
    { topic: "jp-tax",   re: "^jp-tax-nisa-ja$" },
    { topic: "poker",    re: "^holdem-" },
    { topic: "legal",    re: "^us-legal-shield$" },
    { topic: "us-tax",   re: "^us-freelancer-tax$" },
    { topic: "us-credit", re: "^us-credit-mortgage$" },
    { topic: "us-retire", re: "^us-retirement-401k$" },
    { topic: "quick-save", re: "^quick-save-(990|099|200-jp|099-zh)$" },
    { topic: "tw-etf",   re: "^tw-etf-cashflow$" },
    { topic: "tw-labor-tax", re: "^tw-labor-tax-zh$" },
    { topic: "chess",    re: "^chess-" },
    { topic: "game",     re: "^(go-(baduk|en|igo|zh)|poker-holdem)" },
    { topic: "kr-yearend-tax", re: "^kr-yearend-tax$" },
    { topic: "money",    re: "^(comic-money-escape$|product-photo-kit$|finance-kit$|salary-split-plan$|etf-dividend-start$|stock-chart-starter$|side-income-tracker$|money-leaks$|free-money-leak|subscription-cut-kit$|resale-margin-kit$|seller-margin|ecom-profit-kit$|tax-prep-kit$|bizcalc-kit$|pension-tax-saving$|loan-credit-refinance$|gift-inheritance-tax$|sidejob-tax-healthins$)" },
    { topic: "auto",     re: "^(car-maintenance$|used-car-check$)" },
    { topic: "home",     re: "^(home-reno-kit$|moving-house-kit$|realestate-(kit|auction)$|jeonse-shield-kit$|us-foreclosure-taxlien$|self-interior$|jp-akiya-auction$|tw-foreclosure$)" },
    { topic: "travel",   re: "^(travel-kit$|travel-japan-cheat$|travel-bangkok-chiangmai$)" },
    { topic: "camping",  re: "^(camping-car$)" },
    { topic: "senior-care", re: "^(senior-care$)" },
    { topic: "running-posture", re: "^(running-posture$)" },
    { topic: "music-hobby", re: "^(music-hobby$)" },
    { topic: "focus",    re: "^(focus-pomodoro-kit$|two-hour-focus$|goal-sprint-kit$)" },
    { topic: "mind",     re: "^(calm-boundary$|family-talk-24$|everyday-defense$|quiet-closer$|healthy-meeting-guide$)" },
    { topic: "business", re: "^(daily-law$|contract-shield$|contract-check-kit$|one-line-biz$)" },
    { topic: "business", re: "" }
  ],

  /* ---------- 7. 피클(Pickle) 초대 강조 배너 — 상단 노출형 광고 바로 밑 ----------
     2026-12-20 정책 변경: 피클 AI 초대장 페이지가 한국어로만 열려 외국인이 바로 이탈할 수 있으므로
     피클 AI 배너·5장 보너스 UI 는 한국어(ko) 페이지에만 표시한다. (en/ja/zh = 0건)
     en/ja/zh 에서는 피클 배너 자리에 '이메일 무료 등록 + 친구 초대(양쪽 1권씩 무료)' 배너만 나오고,
     아래 globalAI.offer[lang] 이 채워지면 한국어 피클과 똑같은 5장 보너스 배너 엔진이 바로 돌아간다. */
  pickle: {
    url: "https://pickle.com/i/QB4RWFP2K5KR",
    banner: {
      /* 2026-12-20 06:15~06:16 사용자 지정 — 2줄 문구(text = 1줄째, sub = 2줄째). "이 사이트는 AI 비서 피클로 만들어졌습니다" */
      ko: { text: "이 사이트는 AI 비서 피클로 만들어졌습니다", sub: "원하는 건 뭐든지 - 피클 AI 비서", cta: "피클 AI 무료 시작하고 원하는 책 무료 열람권 5장 받기 →" }
    }
  },

  /* ---------- 7b. 해외 6개국(en/ja/zh/de/fr/es) 승인 제휴 미션 로테이션 풀 (2026-12-22) ----------
     CJ Affiliate(CID 8162035 · Website PID: korenart.kr=101966186 · gameok.net=101966187) 에서
     실제 승인(ACTIVE) 된 광고주만 넣는다. 현재 NordVPN(4837117 · Sale 40% · EPC $127.89) ·
     Corel Corporation(998086 · Sale 5~10%) · Rocket Languages(4437213 · Sale 20% · EPC $16.04,
     2026-12-22 승인 · 일반 링크 15467038 / 한국어 배너 12147734 = tkqlhce click-101966186-12147734) 3곳.
     (대기 중: NordPass·ExpertRating·CuriosityStream·O'Reilly · Awin 5건 · Impact Kasamba/Keen — 승인되면 같은 형식으로 추가)
     · 페이지/방문마다 풀에서 랜덤 1곳 노출(단일 제휴 고정 금지 — 이미 가입한 방문자는 수수료 0원)
     · 클릭한 제휴(id)는 localStorage(korenart_offer_done_v1)에 기록해 다음 방문엔 미가입 제휴 우선 노출
     · "다른 미션 보기 ↻" 버튼 → 같은 언어 풀에서 즉시 교체
     · URL 의 {PID} 는 사이트별 CJ Website property 번호로 치환된다 (korenart.kr / gameok.net).
     · 20초 체류 후 복귀 → 원하는 책 무료 열람권 5장 (피클과 같은 엔진)
     · offer[lang] 은 풀을 못 읽는 구버전 스크립트용 폴백(풀 첫 항목과 동일). */
  globalAI: {
    pid: { korenart: "101966186", gameok: "101966187" },
    pool: {
      en: [
        { id: "nordvpn", partner: "NordVPN", url: "https://www.kqzyfj.com/click-{PID}-13756265",
          text: "NordVPN — 40% off VPN deal", sub: "Fast, private browsing · 30-day money-back guarantee",
          cta: "NordVPN — partner offer → 5 free book passes",
          hint: "Free sign-up in a new tab, then come back — 5 free book passes are added automatically. — free sign-in (email) required; the sign-up window opens if you are not signed in.",
          mTitle: "Free sign-up with {partner}, then come back → 5 free book passes",
          mDesc: "Open {partner} in a new tab, complete your free sign-up, then come back to this page — 5 free book passes for any title are added automatically. — free sign-in (email) required; the sign-up window opens if you are not signed in.",
          mBtn: "✨ Open {partner} → 5 free book passes" },
        { id: "corel", partner: "CorelDRAW", url: "https://www.tkqlhce.com/click-{PID}-17254962",
          text: "CorelDRAW Graphics Suite 2026", sub: "Pro graphic design for Windows, Mac & Web",
          cta: "CorelDRAW — partner offer → 5 free book passes",
          hint: "Free sign-up in a new tab, then come back — 5 free book passes are added automatically. — free sign-in (email) required; the sign-up window opens if you are not signed in.",
          mTitle: "Free sign-up with {partner}, then come back → 5 free book passes",
          mDesc: "Open {partner} in a new tab, complete your free sign-up, then come back to this page — 5 free book passes for any title are added automatically. — free sign-in (email) required; the sign-up window opens if you are not signed in.",
          mBtn: "✨ Open {partner} → 5 free book passes" },
        { id: "rocket", partner: "Rocket Languages", url: "https://www.dpbolvw.net/click-101966186-15467038",
          text: "Rocket Languages — 20% off award-winning language courses", sub: "Learn Korean, Japanese, Spanish & more · online courses",
          cta: "Rocket Languages — partner offer → 5 free book passes",
          hint: "Free sign-up in a new tab, then come back — 5 free book passes are added automatically. — free sign-in (email) required; the sign-up window opens if you are not signed in.",
          mTitle: "Free sign-up with {partner}, then come back → 5 free book passes",
          mDesc: "Open {partner} in a new tab, complete your free sign-up, then come back to this page — 5 free book passes for any title are added automatically. — free sign-in (email) required; the sign-up window opens if you are not signed in.",
          mBtn: "✨ Open {partner} → 5 free book passes" }
      ],
      ja: [
        { id: "nordvpn", partner: "NordVPN", url: "https://go.nordvpn.net/aff_c?aff_id=2495&offer_id=312&url_id=2633",
          text: "NordVPN — 40% OFF VPN キャンペーン", sub: "高速・安全なVPN · 30日間返金保証",
          cta: "NordVPN の提携サービスを確認 → 無料閲覧券5枚",
          hint: "新しいタブで無料会員登録を済ませてこのページに戻ると、好きな本5冊の無料閲覧券が自動付与されます。 — 無料ログイン（メール）後に付与されます。",
          mTitle: "{partner} に無料会員登録して戻ると無料閲覧券5枚",
          mDesc: "新しいタブで {partner} の無料会員登録を済ませてこのページに戻ると、好きな本5冊の無料閲覧券が自動で付与されます。 — 無料ログイン（メール）後に付与されます。",
          mBtn: "✨ {partner} に無料会員登録 → 無料閲覧券5枚" },
        { id: "corel", partner: "CorelDRAW", url: "https://www.tkqlhce.com/click-{PID}-17254962",
          text: "CorelDRAW Graphics Suite 2026", sub: "Windows・Mac・Web対応のグラフィックデザインソフト",
          cta: "CorelDRAW の提携サービスを確認 → 無料閲覧券5枚",
          hint: "新しいタブで無料会員登録を済ませてこのページに戻ると、好きな本5冊の無料閲覧券が自動付与されます。 — 無料ログイン（メール）後に付与されます。",
          mTitle: "{partner} に無料会員登録して戻ると無料閲覧券5枚",
          mDesc: "新しいタブで {partner} の無料会員登録を済ませてこのページに戻ると、好きな本5冊の無料閲覧券が自動で付与されます。 — 無料ログイン（メール）後に付与されます。",
          mBtn: "✨ {partner} に無料会員登録 → 無料閲覧券5枚" },
        { id: "rocket", partner: "Rocket Languages", url: "https://www.dpbolvw.net/click-101966186-15467038",
          text: "Rocket Languages — 受賞歴のある語学コースが20%オフ", sub: "韓国語・日本語・スペイン語など · オンライン語学講座",
          cta: "Rocket Languages の提携サービスを確認 → 無料閲覧券5枚",
          hint: "新しいタブで無料会員登録を済ませてこのページに戻ると、好きな本5冊の無料閲覧券が自動付与されます。 — 無料ログイン（メール）後に付与されます。",
          mTitle: "{partner} に無料会員登録して戻ると無料閲覧券5枚",
          mDesc: "新しいタブで {partner} の無料会員登録を済ませてこのページに戻ると、好きな本5冊の無料閲覧券が自動で付与されます。 — 無料ログイン（メール）後に付与されます。",
          mBtn: "✨ {partner} に無料会員登録 → 無料閲覧券5枚" }
      ],
      zh: [
        { id: "nordvpn", partner: "NordVPN", url: "https://go.nordvpn.net/aff_c?aff_id=2495&offer_id=312&url_id=2664",
          text: "NordVPN — VPN 限時 40% 優惠", sub: "高速安全的 VPN · 30 天退款保證",
          cta: "查看 NordVPN 合作服務 → 免費閱覽券 5 張",
          hint: "在新分頁完成免費註冊後回到本頁，任選 5 本書的免費閱覽券會自動發放。 — 需先免費登入（信箱）後發放。",
          mTitle: "免費註冊 {partner} 後回到本頁 → 免費閱覽券 5 張",
          mDesc: "在新分頁開啟 {partner} 完成免費註冊後回到本頁，任選 5 本書的免費閱覽券會自動發放。 — 需先免費登入（信箱）後發放。",
          mBtn: "✨ 免費註冊 {partner} → 免費閱覽券 5 張" },
        { id: "corel", partner: "CorelDRAW", url: "https://www.tkqlhce.com/click-{PID}-17254962",
          text: "CorelDRAW Graphics Suite 2026", sub: "支援 Windows、Mac 與 Web 的專業繪圖設計軟體",
          cta: "查看 CorelDRAW 合作服務 → 免費閱覽券 5 張",
          hint: "在新分頁完成免費註冊後回到本頁，任選 5 本書的免費閱覽券會自動發放。 — 需先免費登入（信箱）後發放。",
          mTitle: "免費註冊 {partner} 後回到本頁 → 免費閱覽券 5 張",
          mDesc: "在新分頁開啟 {partner} 完成免費註冊後回到本頁，任選 5 本書的免費閱覽券會自動發放。 — 需先免費登入（信箱）後發放。",
          mBtn: "✨ 免費註冊 {partner} → 免費閱覽券 5 張" },
        { id: "rocket", partner: "Rocket Languages", url: "https://www.dpbolvw.net/click-101966186-15467038",
          text: "Rocket Languages — 獲獎線上語言課程 20% 優惠", sub: "韓語、日語、西班牙語等 · 線上語言課程",
          cta: "查看 Rocket Languages 合作服務 → 免費閱覽券 5 張",
          hint: "在新分頁完成免費註冊後回到本頁，任選 5 本書的免費閱覽券會自動發放。 — 需先免費登入（信箱）後發放。",
          mTitle: "免費註冊 {partner} 後回到本頁 → 免費閱覽券 5 張",
          mDesc: "在新分頁開啟 {partner} 完成免費註冊後回到本頁，任選 5 本書的免費閱覽券會自動發放。 — 需先免費登入（信箱）後發放。",
          mBtn: "✨ 免費註冊 {partner} → 免費閱覽券 5 張" }
      ],
      de: [
        { id: "nordvpn", partner: "NordVPN", url: "https://www.tkqlhce.com/click-{PID}-13481868",
          text: "NordVPN — 40 % VPN-Angebot", sub: "Schnelles, sicheres Surfen · 30 Tage Geld-zurück-Garantie",
          cta: "NordVPN – Partnerangebot ansehen → 5 Gratis-Buch-Pässe",
          hint: "In neuem Tab kostenlos registrieren und zurückkehren — 5 Gratis-Buch-Pässe werden automatisch gutgeschrieben. — kostenlose Anmeldung (E-Mail) erforderlich.",
          mTitle: "{partner} kostenlos registrieren und zurückkehren → 5 Gratis-Buch-Pässe",
          mDesc: "{partner} in neuem Tab öffnen, kostenlos registrieren und zu dieser Seite zurückkehren — 5 Gratis-Buch-Pässe für beliebige Titel werden automatisch gutgeschrieben. — kostenlose Anmeldung (E-Mail) erforderlich.",
          mBtn: "✨ {partner} ansehen → 5 Gratis-Buch-Pässe" },
        { id: "corel", partner: "CorelDRAW", url: "https://www.tkqlhce.com/click-{PID}-17254474",
          text: "CorelDRAW Graphics Suite 2026", sub: "Professionelle Grafiksoftware für Windows, Mac & Web",
          cta: "CorelDRAW – Partnerangebot ansehen → 5 Gratis-Buch-Pässe",
          hint: "In neuem Tab kostenlos registrieren und zurückkehren — 5 Gratis-Buch-Pässe werden automatisch gutgeschrieben. — kostenlose Anmeldung (E-Mail) erforderlich.",
          mTitle: "{partner} kostenlos registrieren und zurückkehren → 5 Gratis-Buch-Pässe",
          mDesc: "{partner} in neuem Tab öffnen, kostenlos registrieren und zu dieser Seite zurückkehren — 5 Gratis-Buch-Pässe für beliebige Titel werden automatisch gutgeschrieben. — kostenlose Anmeldung (E-Mail) erforderlich.",
          mBtn: "✨ {partner} ansehen → 5 Gratis-Buch-Pässe" },
        { id: "rocket", partner: "Rocket Languages", url: "https://www.dpbolvw.net/click-101966186-15467038",
          text: "Rocket Languages — 20 % Rabatt auf preisgekrönte Sprachkurse", sub: "Koreanisch, Japanisch, Spanisch & mehr · Online-Sprachkurse",
          cta: "Rocket Languages – Partnerangebot ansehen → 5 Gratis-Buch-Pässe",
          hint: "In neuem Tab kostenlos registrieren und zurückkehren — 5 Gratis-Buch-Pässe werden automatisch gutgeschrieben. — kostenlose Anmeldung (E-Mail) erforderlich.",
          mTitle: "{partner} kostenlos registrieren und zurückkehren → 5 Gratis-Buch-Pässe",
          mDesc: "{partner} in neuem Tab öffnen, kostenlos registrieren und zu dieser Seite zurückkehren — 5 Gratis-Buch-Pässe für beliebige Titel werden automatisch gutgeschrieben. — kostenlose Anmeldung (E-Mail) erforderlich.",
          mBtn: "✨ {partner} ansehen → 5 Gratis-Buch-Pässe" }
      ],
      fr: [
        { id: "nordvpn", partner: "NordVPN", url: "https://www.tkqlhce.com/click-{PID}-12814529",
          text: "NordVPN — 40 % de réduction VPN", sub: "Navigation rapide et sécurisée · garantie 30 jours",
          cta: "Voir l’offre partenaire NordVPN → 5 Pass Livre gratuits",
          hint: "Terminez votre inscription gratuite dans un nouvel onglet puis revenez — 5 Pass Livre sont ajoutés automatiquement. — connexion gratuite (e-mail) requise.",
          mTitle: "Inscription gratuite à {partner}, puis retour → 5 Pass Livre gratuits",
          mDesc: "Ouvrez {partner} dans un nouvel onglet, terminez l'inscription gratuite puis revenez sur cette page — 5 Pass Livre pour n'importe quel titre sont ajoutés automatiquement. — connexion gratuite (e-mail) requise.",
          mBtn: "✨ Voir {partner} → 5 Pass Livre gratuits" },
        { id: "corel", partner: "CorelDRAW", url: "https://www.tkqlhce.com/click-{PID}-17254962",
          text: "CorelDRAW Graphics Suite 2026", sub: "Logiciel de design professionnel pour Windows, Mac et Web",
          cta: "Voir l’offre partenaire CorelDRAW → 5 Pass Livre gratuits",
          hint: "Terminez votre inscription gratuite dans un nouvel onglet puis revenez — 5 Pass Livre sont ajoutés automatiquement. — connexion gratuite (e-mail) requise.",
          mTitle: "Inscription gratuite à {partner}, puis retour → 5 Pass Livre gratuits",
          mDesc: "Ouvrez {partner} dans un nouvel onglet, terminez l'inscription gratuite puis revenez sur cette page — 5 Pass Livre pour n'importe quel titre sont ajoutés automatiquement. — connexion gratuite (e-mail) requise.",
          mBtn: "✨ Voir {partner} → 5 Pass Livre gratuits" },
        { id: "rocket", partner: "Rocket Languages", url: "https://www.dpbolvw.net/click-101966186-15467038",
          text: "Rocket Languages — 20 % de réduction sur les cours primés", sub: "Coréen, japonais, espagnol et plus · cours de langues en ligne",
          cta: "Voir l’offre partenaire Rocket Languages → 5 Pass Livre gratuits",
          hint: "Terminez votre inscription gratuite dans un nouvel onglet puis revenez — 5 Pass Livre sont ajoutés automatiquement. — connexion gratuite (e-mail) requise.",
          mTitle: "Inscription gratuite à {partner}, puis retour → 5 Pass Livre gratuits",
          mDesc: "Ouvrez {partner} dans un nouvel onglet, terminez l'inscription gratuite puis revenez sur cette page — 5 Pass Livre pour n'importe quel titre sont ajoutés automatiquement. — connexion gratuite (e-mail) requise.",
          mBtn: "✨ Voir {partner} → 5 Pass Livre gratuits" }
      ],
      es: [
        { id: "nordvpn", partner: "NordVPN", url: "https://go.nordvpn.net/aff_c?aff_id=2495&offer_id=314&url_id=9349",
          text: "NordVPN — 40 % de descuento en VPN", sub: "Navegación rápida y segura · garantía de 30 días",
          cta: "Ver la oferta de socio NordVPN → 5 pases de libro gratis",
          hint: "Completa el registro gratuito en una pestaña nueva y vuelve — se añaden 5 pases de libro automáticamente. — se requiere inicio de sesión gratuito (correo).",
          mTitle: "Registro gratis en {partner} y vuelve → 5 pases de libro gratis",
          mDesc: "Abre {partner} en una pestaña nueva, completa el registro gratuito y vuelve a esta página — se añaden automáticamente 5 pases de libro para cualquier título. — se requiere inicio de sesión gratuito (correo).",
          mBtn: "✨ Ver {partner} → 5 pases de libro gratis" },
        { id: "corel", partner: "CorelDRAW", url: "https://www.tkqlhce.com/click-{PID}-17254962",
          text: "CorelDRAW Graphics Suite 2026", sub: "Software de diseño profesional para Windows, Mac y Web",
          cta: "Ver la oferta de socio CorelDRAW → 5 pases de libro gratis",
          hint: "Completa el registro gratuito en una pestaña nueva y vuelve — se añaden 5 pases de libro automáticamente. — se requiere inicio de sesión gratuito (correo).",
          mTitle: "Registro gratis en {partner} y vuelve → 5 pases de libro gratis",
          mDesc: "Abre {partner} en una pestaña nueva, completa el registro gratuito y vuelve a esta página — se añaden automáticamente 5 pases de libro para cualquier título. — se requiere inicio de sesión gratuito (correo).",
          mBtn: "✨ Ver {partner} → 5 pases de libro gratis" },
        { id: "rocket", partner: "Rocket Languages", url: "https://www.dpbolvw.net/click-101966186-15467038",
          text: "Rocket Languages — 20 % de descuento en cursos premiados", sub: "Coreano, japonés, español y más · cursos de idiomas en línea",
          cta: "Ver la oferta de socio Rocket Languages → 5 pases de libro gratis",
          hint: "Completa el registro gratuito en una pestaña nueva y vuelve — se añaden 5 pases de libro automáticamente. — se requiere inicio de sesión gratuito (correo).",
          mTitle: "Registro gratis en {partner} y vuelve → 5 pases de libro gratis",
          mDesc: "Abre {partner} en una pestaña nueva, completa el registro gratuito y vuelve a esta página — se añaden automáticamente 5 pases de libro para cualquier título. — se requiere inicio de sesión gratuito (correo).",
          mBtn: "✨ Ver {partner} → 5 pases de libro gratis" }
      ]
    },
    offer: {
      /* 폴백(구버전 스크립트 호환) — 풀 첫 항목과 동일 */
      en: { partner: "NordVPN", url: "https://www.kqzyfj.com/click-101966186-13756265", text: "NordVPN — 40% off VPN deal", sub: "Fast, private browsing · 30-day money-back guarantee", cta: "NordVPN — partner offer → 5 free book passes", hint: "Free sign-up in a new tab, then come back — 5 free book passes are added automatically." },
      ja: { partner: "NordVPN", url: "https://go.nordvpn.net/aff_c?aff_id=2495&offer_id=312&url_id=2633", text: "NordVPN — 40% OFF VPN キャンペーン", sub: "高速・安全なVPN · 30日間返金保証", cta: "NordVPN の提携サービスを確認 → 無料閲覧券5枚", hint: "新しいタブで無料会員登録を済ませてこのページに戻ると、好きな本5冊の無料閲覧券が自動付与されます。" },
      zh: { partner: "NordVPN", url: "https://go.nordvpn.net/aff_c?aff_id=2495&offer_id=312&url_id=2664", text: "NordVPN — VPN 限時 40% 優惠", sub: "高速安全的 VPN · 30 天退款保證", cta: "查看 NordVPN 合作服務 → 免費閱覽券 5 張", hint: "在新分頁完成免費註冊後回到本頁，任選 5 本書的免費閱覽券會自動發放。" },
      de: { partner: "NordVPN", url: "https://www.tkqlhce.com/click-101966186-13481868", text: "NordVPN — 40 % VPN-Angebot", sub: "Schnelles, sicheres Surfen · 30 Tage Geld-zurück-Garantie", cta: "NordVPN – Partnerangebot ansehen → 5 Gratis-Buch-Pässe", hint: "In neuem Tab kostenlos registrieren und zurückkehren — 5 Gratis-Buch-Pässe werden automatisch gutgeschrieben." },
      fr: { partner: "NordVPN", url: "https://www.tkqlhce.com/click-101966186-12814529", text: "NordVPN — 40 % de réduction VPN", sub: "Navigation rapide et sécurisée · garantie 30 jours", cta: "Voir l’offre partenaire NordVPN → 5 Pass Livre gratuits", hint: "Terminez votre inscription gratuite dans un nouvel onglet puis revenez — 5 Pass Livre sont ajoutés automatiquement." },
      es: { partner: "NordVPN", url: "https://go.nordvpn.net/aff_c?aff_id=2495&offer_id=314&url_id=9349", text: "NordVPN — 40 % de descuento en VPN", sub: "Navegación rápida y segura · garantía de 30 días", cta: "Ver la oferta de socio NordVPN → 5 pases de libro gratis", hint: "Completa el registro gratuito en una pestaña nueva y vuelve — se añaden 5 pases de libro automáticamente." }
    },
    partners: [
      /* 예: { label: "ElevenLabs", url: "", note: "AI voice · free plan" }, { label: "Kit", url: "", note: "newsletter" } */
    ]
  },

  /* ---------- 7c. 무광고 월간 구독 (2026-12-21) — 4개국 현지어·현지 통화 ----------
     · 잠금 창·인라인 게이트의 ② 광고 없이 보기 구독 버튼과 가격 표기가 이 값 하나를 씁니다(각 언어 단일 통화).
     · KO = 그로블(앱카드·간편결제·₩2,900/월) · EN·JA·ZH = Polar(Apple Pay·Google Pay·카드 · 각 언어 단일 통화) · DE·FR·ES = Polar(2,99 €/월).
     · url 을 비우면 monetize.js 기본값(Polar)으로 동작합니다. */
  adFree: {
    ko: { url: "https://www.groble.im/products/CF3bEY", price: "월 ₩2,900", note: "그로블 · 앱카드·간편결제" },
    en: { url: "https://buy.polar.sh/polar_cl_6jAmt1eT2QlJoNCVTv3pDW6QeST0rcAgorGG61ed4GH", price: "$2.99/mo", note: "Polar · Apple Pay · Google Pay · card" },
    ja: { url: "https://buy.polar.sh/polar_cl_6jAmt1eT2QlJoNCVTv3pDW6QeST0rcAgorGG61ed4GH", price: "¥390/月", note: "Polar · Apple Pay・Google Pay・カード" },
    zh: { url: "https://buy.polar.sh/polar_cl_6jAmt1eT2QlJoNCVTv3pDW6QeST0rcAgorGG61ed4GH", price: "US$2.99/月", note: "Polar · Apple Pay・Google Pay・信用卡" }
  },

  /* ---------- 8. 40% 파트너 모집 링크 — 하단 제휴 광고 아래 / 리더 맨 마지막 부록 ---------- */
  partner: {
    /* 2026-12-20 04:36 결정 — 40% 제휴 모집은 영어권(en·USD)만 유지한다. KO·JA·ZH 는 0건.
       EN 은 Payhip 단일 파트너 링크 하나로 전체 스토어 결제의 40% 자동 정산을 안내한다. */
    payhipJoin: "https://payhip.com/auth/register/af6b2032df31beb",
    payhipStore: "https://payhip.com/KorenartTools",
    urlByLang: {
      en: "https://korenart.kr/store/en/#partner"
    },
    text: {
      en: "Earn 40% on every Payhip sale — one Payhip partner link covers the whole store"
    }
  },

  /* ---------- 10. 무료 책(상시 무료) — 광고 포함 모드 ----------
     여기 적은 슬러그(그리고 slug 가 free- 로 시작하는 책)는 리더가 미리보기 잠금 없이 전체 공개되고,
     상단 노출형 광고 + 읽기/챕터 이동 간격마다 새 광고가 다시 카운팅되는 무료 책 모드로 열린다.
     KO toeic-850-free · EN us-credit-mortgage-free · JA jp-tax-nisa-ja-free · ZH tw-etf-cashflow-free */
  freeBooks: ["toeic-850-free", "us-credit-mortgage-free", "jp-tax-nisa-ja-free", "tw-etf-cashflow-free"],
  freeBookAds: {
    everyPages: 2,      /* 2026-12-20 05:39 — 전자책 2섹션마다 새 슬림 광고 */
    everyChapter: true  /* 챕터(목차)가 바뀔 때도 새 광고 */
  },

  /* ---------- 9. 무료 체험판 안내 문구 — "정식 본책은 독서 중 방해되는 배너 광고가 없습니다" ---------- */
  trialNotice: {
    ko: "정식 본책은 독서 중 방해되는 배너 광고가 없습니다. 추천 도구 안내는 맨 마지막 부록 한 곳에만 있습니다.",
    en: "The full book has no distracting banner ads while you read — recommended tools appear only once, in the final appendix.",
    ja: "正規版の本編は読書中に邪魔なバナー広告がありません。おすすめツールのご案内は最後の付録に一度だけです。",
    zh: "正版全書在閱讀過程中沒有干擾閱讀的橫幅廣告 — 推薦工具僅在最後的附錄中提示一次。"
  }
};
