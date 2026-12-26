/* KORENART PRESS — free download email gate (korenart.kr/store/free/)
 * Any link to a free ZIP opens an email modal once; after the email is
 * submitted, the ZIP starts downloading immediately and the email is registered
 * through the Cloudflare Worker member API (signup → welcome mail with the
 * verification link + 1 free book credit + auto login). 2026-12-20 07:18 — the
 * legacy Google Form post was removed so the old Apps Script auto-reply (with
 * its 40% partner wording) is never triggered again.
 * The address is remembered in localStorage so other free files download
 * without asking again; a logged-in KorenartMember skips the modal entirely.
 */
(function () {
  'use strict';
  if (window.__korenartEmailGate) return;
  window.__korenartEmailGate = true;

  var WORKER_API_FALLBACK = 'https://korenart-reviews-api.korenart2030.workers.dev/api/member';
  var REF_KEY = 'korenart_ref_v1';
  var CONSENT_VERSION = '2026-12-19';
  var STORE_KEY = 'korenart_free_lead_v1';
  var SOURCE_LABEL = '웹스토어';
  var LANG_LABEL = { ko: '한국어', en: 'English', ja: '日本語', zh: '中文' };
  var INTEREST_LABEL = {
    kit: '실무 키트 (계산기·계약·세금)',
    book: '전자책 (돈·건강·글쓰기)',
    tale: '동화·회화'
  };

  // Korean product labels for the internal lead sheet (keyed by ZIP stem).
  var PRODUCT_KO = {
    'Free-Platform-Fee-Calculator': '플랫폼 수수료 계산기',
    'Free-Three-Little-Pigs': '아기 돼지 삼형제 오디오북',
    'Free-Money-Leak-Kit': '고정비 누수 진단 계산기',
    'Free-AI-Prompts-15': 'AI 프롬프트 15선',
    'Free-Blood-Sugar-Sleep-Reset': '혈당·수면 7일 리셋',
    'Free-Otsu4-2027-CheatSheet-CBT12': '乙4 지정수량 치트시트',
    'Free-Confectionery-2027-CBT15': '제과기능사 무료 모의고사 미리보기',
    'Free-SQLD-2027-CBT15': 'SQLD 무료 모의고사 미리보기',
    'Free-ItPassport-2027-CheatSheet-CBT12': 'ITパスポート 무료 모의고사 미리보기',
    'Free-FE-2027-CBT12': '基本情報(FE) 무료 모의고사 미리보기',
    'Free-KoreanCooking-2027-CBT15': '한식조리기능사 무료 모의고사 미리보기',
    'Free-EIP-2027-CBT15': '정보처리기사 무료 모의고사 미리보기',
    'Free-Forklift-2027-CBT15': '지게차운전기능사 무료 모의고사 미리보기',
    'Free-ComHwal2-2027-CBT15': '컴활 2급 무료 모의고사 미리보기',
    'Free-Hazmat-2027-CBT15': '위험물기능사 무료 모의고사 미리보기',
    'Free-Electrician-2027-CBT15': '전기기능사 무료 모의고사 미리보기',
    'Free-CompTIA-APlus-220-1201-CheatSheet-CBT15': 'CompTIA A+ 미리보기',
    'Free-AWS-CLF-C02-CheatSheet-CBT15': 'AWS CLF-C02 미리보기',
    'Free-KHistory-2027-CBT15': '한능검 심화 무료 모의고사 미리보기',
    'Free-AWS-SAA-C03-CheatSheet-CBT15': 'AWS SAA-C03 미리보기',
    'Free-CompTIA-SecurityPlus-SY0-801-CBT15': 'CompTIA Security+ SY0-801 미리보기',
    'Free-ElectricalEngineer-2027-CBT15': '전기기사 무료 모의고사 미리보기',
    'Free-Realtor1st-2027-CBT15': '공인중개사 1차 무료 모의고사 미리보기',
    'Free-IndustrialSafety-2027-CBT15': '산업안전기사 무료 모의고사 미리보기',
    'Free-JeonseShield-2027-Kit': '전세·보증금 지킴이 체험판',
    'Free-SellerMargin-2027-Kit': '셀러 마진 체험판',
    'Free-KidsVocabHanja-2027': '초등 영단어·한자 체험판',
    'Free-ComHal1-2027-CBT15': '컴활 1급 무료 모의고사 미리보기',
    'Free-TOEIC-2027-CBT15': 'TOEIC 무료 모의고사 미리보기',
    'Free-TOEIC-850-Full': 'TOEIC 850+ 실전 핵심 총정리 상시 무료판',
    'Free-US-Credit-Mortgage-Full': '미국 신용점수 800+·모기지 상시 무료판 (EN)',
    'Free-JP-Tax-NISA-Full': '新NISA·iDeCo 節税マスター 常時無料版 (JA)',
    'Free-TW-ETF-Cashflow-Full': '台灣 ETF 股息節稅 常時免費版 (ZH)',
    'Free-NCS-2027-CBT15': 'NCS 무료 모의고사 미리보기',
    'Free-FireElec-2027-CBT15': '소방설비기사 전기 무료 모의고사 미리보기',
    'Free-Baking-2027-CBT15': '제빵기능사 필기 무료 모의고사 미리보기',
    'Free-SocialWorker1-2027-CBT15': '사회복지사 1급 무료 모의고사 미리보기',
    'Free-HazmatInd-2027-CBT15': '위험물산업기사 무료 모의고사 미리보기',
    'Free-AWS-AIF-C01-2027-CBT15': 'AWS AIF-C01 미리보기',
    'Free-CompTIA-APlus-Core2-2027-CBT15': 'CompTIA A+ Core 2 미리보기',
    'Free-TOEIC-2027-CBT15-ZH': 'TOEIC 850 번체중문 무료 모의고사 미리보기',
    'Free-Golf-90Kit': '골프 100타·90타 자가 진단 체험판',
    'Free-UsedCar-Check': '중고차 3분 현장 점검 체험판'
  };

  // Free sample → paid main product (upsell shown on the download-complete screen).
  // Generated from each paid product page (title, list price, launch price, one-line spec).
  var UPSELL = {
    'Free-US-Credit-Mortgage-Full': {
      ko: {"t": "2027 US Credit Score 800+, Debt Payoff & Mortgage Mastery Kit", "s": "FICO 800+ 플레이북 · 명세서 마감 1–9% 활용률 · FCRA 분쟁 서신 5종 · Snowball vs Avalanche · DTI·PMI·재융자 — A4 104쪽 + A5 큰글씨 299쪽 + EPUB + 108화면 리더", "w": "List $19.99", "n": "$4.99", "d": "75", "u": "https://korenart.kr/store/p/en/us-credit-mortgage.html", "b": "https://payhip.com/b/T2H0a"},
      en: {"t": "2027 US Credit Score 800+, Debt Payoff & Mortgage Mastery Kit", "s": "FICO 800+ playbook · 1–9% utilization timing · FCRA dispute letters · Snowball vs Avalanche · DTI, PMI removal, refinance — A4 104 pages + A5 large-print 299 pages + EPUB + 108-screen reader", "w": "List $19.99", "n": "$4.99", "d": "75", "u": "https://korenart.kr/store/p/en/us-credit-mortgage.html", "b": "https://payhip.com/b/T2H0a"}
    },
    'Free-JP-Tax-NISA-Full': {
      ko: {"t": "2027 新NISA・iDeCo・ふるさと納税・副業確定申告 節税マスターキット", "s": "全48画面 · 節税シミュレーター · 30項目チェックリスト · A4 95ページ + A5 大きな文字230ページ + EPUB · 広告なし", "w": "定価 ¥2,980", "n": "¥780", "d": "74", "u": "https://korenart.kr/store/p/ja/jp-tax-nisa-ja.html", "b": "https://payhip.com/b/B18z9"},
      ja: {"t": "2027 新NISA・iDeCo・ふるさと納税・副業確定申告 節税マスターキット", "s": "全48画面 · 節税シミュレーター · 30項目チェックリスト · A4 95ページ + A5 大きな文字230ページ + EPUB · 広告なし", "w": "定価 ¥2,980", "n": "¥780", "d": "74", "u": "https://korenart.kr/store/p/ja/jp-tax-nisa-ja.html", "b": "https://payhip.com/b/B18z9"}
    },
    'Free-TW-ETF-Cashflow-Full': {
      ko: {"t": "2027 台灣 ETF 定期定額・股息節稅・退休現金流 實戰套件", "s": "60 畫面閱讀器(約 284 頁) · 股息稅負試算器 · 資產配置追蹤器 · 圖表 260 張 · 無廣告", "w": "原價 US$19.99", "n": "US$4.99", "d": "75", "u": "https://korenart.kr/store/p/zh/tw-etf-cashflow.html", "b": "https://payhip.com/b/sta0u"},
      zh: {"t": "2027 台灣 ETF 定期定額・股息節稅・退休現金流 實戰套件", "s": "60 畫面閱讀器(約 284 頁) · 股息稅負試算器 · 資產配置追蹤器 · 圖表 260 張 · 無廣告", "w": "原價 US$19.99", "n": "US$4.99", "d": "75", "u": "https://korenart.kr/store/p/zh/tw-etf-cashflow.html", "b": "https://payhip.com/b/sta0u"}
    },
    'Free-Golf-90Kit': {
      ko: {"t": "골프 100타·90타 자가 진단 & 코스 매니지먼트 키트", "s": "미스샷 12원인 진단 · 처방 카드 12장 · 홀별 클럽 전략 · 10타 배분표 · WHS·신페리오 — 본책 A4 58쪽 + 큰글씨 148쪽 + 오프라인 진단기 2종", "w": "정가 ₩19,000", "n": "₩4,900", "d": "58", "u": "https://korenart.kr/store/p/ko/golf-90-kit.html", "b": "https://litt.ly/solobiztools/sale/sqrDI9y"},
    },
    'Free-UsedCar-Check': {
      ko: {"t": "중고차 현장 점검·수리비 계산 키트", "s": "3분 점검 40항목 자동 판정 · 침수 흔적 12곳 · 판금 12지점 · 성능기록부 대조 · 취득세·공채까지 총비용 — 본책 A4 59쪽 + 큰글씨 147쪽 + 오프라인 도구 2종", "w": "정가 ₩19,000", "n": "₩4,900", "d": "59", "u": "https://korenart.kr/store/p/ko/used-car-check.html", "b": "https://litt.ly/solobiztools/sale/JusulTn"},
    },
    'Free-JeonseShield-2027-Kit': {
      ko: {"t": "2027 전세·월세 계약 특약 & 보증금 지킴이 실전 키트", "s": "특약 25선 원문 · 내용증명 5종 · 깡통전세 위험도·최우선변제금 계산기 · 계약 당일 체크리스트 — 정식 교재급 42화면(도표·도해 215개·저장형 체크리스트 43박스 266항목·계산·공식 카드 30개·핵심 카드 42개·전체 목차 42링크) + 본책 56쪽 + 오프라인 HTML 키트 4기능", "w": "정가 ₩18,000", "n": "₩4,900", "d": "56", "u": "https://korenart.kr/store/p/ko/jeonse-shield-kit.html", "b": "https://litt.ly/solobiztools/sale/pqvswoL"},
    },
    'Free-SellerMargin-2027-Kit': {
      ko: {"t": "2027 스마트스토어·쿠팡 셀러 마진 정산 & 재고·광고비 대시보드", "s": "수수료 구조 · 판매가 역산 · 손익분기 ROAS · 부가세 정산 · 재고 발주점 — 본책 58쪽 + 오프라인 대시보드 4탭 (56개 항목·660건 검산)", "w": "정가 ₩18,000", "n": "₩4,900", "d": "58", "u": "https://korenart.kr/store/p/ko/seller-margin-dashboard.html", "b": "https://litt.ly/solobiztools/sale/yFGchWX"},
    },
    'Free-KidsVocabHanja-2027': {
      ko: {"t": "2027 초등 영단어 800 + 한자 5급 학습지·퀴즈 세트", "s": "영단어 800 · 한자 150 · 미니테스트 160문항 · 인쇄 워크북 47쪽 · 설치 없이 푸는 오프라인 퀴즈 게임", "w": "정가 ₩16,000", "n": "₩4,900", "d": "64", "u": "https://korenart.kr/store/p/ko/kids-vocab-hanja.html", "b": "https://litt.ly/solobiztools/sale/BK1OecK"},
    },
    'Free-Platform-Fee-Calculator': {
      ko: {"t": "소규모 사업자 계산기·프리랜서 단가 계산 5종 키트", "s": "판매가 마진, 프리랜서 단가, 견적서·거래명세서, 손익분기, 플랫폼 수수료를 계산하는 오프라인 웹 도구 5종. 설치 없이 브라우저에서 바로 사용합니다.", "w": "정가 ₩9,900", "n": "₩3,900", "d": "61", "u": "https://korenart.kr/store/p/ko/bizcalc-kit.html", "b": "https://litt.ly/solobiztools/sale/fXUbadh"},
      en: {"t": "Freelance Rate & Solo Business Calculators — 5 Offline Pricing Tools", "s": "Five offline business calculators for solo businesses and freelancers: profit margin, freelance rate, invoice and quote,", "w": "List $9.99", "n": "$3.99", "d": "60", "u": "https://korenart.kr/store/p/en/bizcalc-kit.html", "b": "https://litt.ly/solobiztools/sale/fXUbadh"},
      ja: {"t": "1人事業者・フリーランスの単価計算ツール 5種キット", "s": "オフラインHTMLツール5種。インストールも会員登録も不要、買い切りです。", "w": "定価 $9.99", "n": "$3.99", "d": "60", "u": "https://korenart.kr/store/p/ja/bizcalc-kit.html", "b": "https://litt.ly/solobiztools/sale/fXUbadh"},
      zh: {"t": "一人公司計算器·自由職業報價 5 件套", "s": "5 件離線 HTML 工具，無需安裝與註冊，一次買斷。", "w": "原價 $9.99", "n": "$3.99", "d": "60", "u": "https://korenart.kr/store/p/zh/bizcalc-kit.html", "b": "https://litt.ly/solobiztools/sale/fXUbadh"},
    },
    'Free-Three-Little-Pigs': {
      ko: {"t": "아기 돼지 삼형제 — 동화 오디오북", "s": "5인 배역 · 9장면 · 인쇄용 그림책 14쪽", "w": "정가 ₩5,500~", "n": "₩2,900~", "d": "47", "u": "https://korenart.kr/store/p/ko/fairy-three-little-pigs.html", "b": "https://litt.ly/solobiztools/sale/JqJLYYt"},
      en: {"t": "The Three Little Pigs — Bedtime Story Audiobook", "s": "5 voices · 9 scenes · 14-page printable picture book ", "w": "List $7.99", "n": "$2.99", "d": "63", "u": "https://korenart.kr/store/p/en/fairy-three-little-pigs.html", "b": "https://litt.ly/solobiztools/sale/JqJLYYt"},
      ja: {"t": "三匹のこぶた — オーディオブック", "s": "5役の声・9場面・印刷用絵本14ページ", "w": "定価 ¥990", "n": "¥500", "d": "49", "u": "https://korenart.kr/store/p/ja/fairy-three-little-pigs.html", "b": "https://litt.ly/solobiztools/sale/JqJLYYt"},
      zh: {"t": "三隻小豬 — 有聲繪本", "s": "5 個角色配音 · 9 個場景 · 14 頁可列印繪本", "w": "原價 $7.99", "n": "$2.99", "d": "63", "u": "https://korenart.kr/store/p/zh/fairy-three-little-pigs.html", "b": "https://litt.ly/solobiztools/sale/JqJLYYt"},
    },
    'Free-Money-Leak-Kit': {
      ko: {"t": "구독료 절약·고정비 점검 10분 계산기", "s": "잊고 있던 구독료를 찾아내고, 끊으면 1년에 얼마가 남는지 계산합니다.", "w": "정가 ₩7,900", "n": "₩2,900", "d": "63", "u": "https://korenart.kr/store/p/ko/subscription-cut-kit.html", "b": "https://litt.ly/solobiztools/sale/tsxEWBL"},
      en: {"t": "Subscription & Fixed-Cost Savings Check — 10-Minute Money Leak Kit", "s": "Find the subscriptions you forgot, and see what a year of cancelling them returns.", "w": "List $7.99", "n": "$2.99", "d": "63", "u": "https://korenart.kr/store/p/en/subscription-cut-kit.html", "b": "https://litt.ly/solobiztools/sale/tsxEWBL"},
      ja: {"t": "サブスク・固定費の見直し計算キット", "s": "忘れていたサブスクを見つけ、解約で1年いくら残るかを計算します。", "w": "定価 ¥800", "n": "¥400", "d": "50", "u": "https://korenart.kr/store/p/ja/subscription-cut-kit.html", "b": "https://litt.ly/solobiztools/sale/tsxEWBL"},
      zh: {"t": "訂閱費·固定支出 10 分鐘體檢工具包", "s": "找出被遺忘的訂閱，算出取消後一年能留下多少。", "w": "原價 ¥800", "n": "¥400", "d": "50", "u": "https://korenart.kr/store/p/zh/subscription-cut-kit.html", "b": "https://litt.ly/solobiztools/sale/tsxEWBL"},
    },
    'Free-AI-Prompts-15': {
      ko: {"t": "AI 프롬프트 워크벤치", "s": "변수 입력형 프롬프트 작성기, 비즈니스 메일 템플릿 32종, 검색되는 프롬프트 보관함, 프롬프트 품질 채점기. 오프라인 HTML.", "w": "정가 ₩7,900", "n": "₩3,900", "d": "51", "u": "https://korenart.kr/store/p/ko/prompt-workbench-kit.html", "b": "https://litt.ly/solobiztools/sale/aYPzAlx"},
      en: {"t": "AI Prompt Workbench", "s": "Prompt builder with fill-in variables, 32 business email templates, a searchable prompt library and a prompt quality sco", "w": "List $6.99", "n": "$3.99", "d": "43", "u": "https://korenart.kr/store/p/en/prompt-workbench-kit.html", "b": "https://litt.ly/solobiztools/sale/aYPzAlx"},
      ja: {"t": "AIプロンプト・ワークベンチ（オフライン4ツール）", "s": "オフラインHTMLツール4種。インストールも会員登録も不要、買い切りです。", "w": "定価 $6.99", "n": "$3.99", "d": "43", "u": "https://korenart.kr/store/p/ja/prompt-workbench-kit.html", "b": "https://litt.ly/solobiztools/sale/aYPzAlx"},
      zh: {"t": "AI 提示詞工作臺（離線 4 件工具）", "s": "4 件離線 HTML 工具，無需安裝與註冊，一次買斷。", "w": "原價 $6.99", "n": "$3.99", "d": "43", "u": "https://korenart.kr/store/p/zh/prompt-workbench-kit.html", "b": "https://litt.ly/solobiztools/sale/aYPzAlx"},
    },
    'Free-Blood-Sugar-Sleep-Reset': {
      ko: {"t": "혈당 스파이크 잡는 식탁·운동·수치 루틴", "s": "정식 교재급 60화면(총 62화면) · 도표·도해 222개 · 저장형 체크리스트 56박스(333항목) · 계산·공식 카드 39개 · 핵심 카드 54개 · 전체 목차 60링크 · 당뇨 전단계부터 관리 중인 사람까지, 식탁·움직임·잠·약 4대 기둥으로 혈당 숫자를 바꾸는 60화면 설계", "w": "정가 ₩9,900", "n": "₩4,900", "d": "51", "u": "https://korenart.kr/store/p/ko/health-diabetes.html", "b": "https://litt.ly/solobiztools/sale/PrNpd2f"},
      en: {"t": "Steady Glucose: Daily Habits, Meal Order & Lab Numbers", "s": "Full 60-screen textbook edition (62 screens in all) · 222 SVG figures · 56 saved checklists (333 items) · 39 calculator cards · 54 key cards · 60-link contents · A 60-screen textbook that changes your blood-sugar numbers through four pillars — the table, movement, sleep and medicine — from prediabetes to daily management", "w": "List $9.99", "n": "$4.99", "d": "50", "u": "https://korenart.kr/store/p/en/health-diabetes.html", "b": "https://litt.ly/solobiztools/sale/PrNpd2f"},
      ja: {"t": "血糖スパイクを抑える食卓・運動・数値ルーティン", "s": "正式教材級 全60画面（計62画面） · 図解222点 · 保存チェックリスト56ボックス（333項目） · 計算・公式カード39点 · 要点カード54枚 · 全体目次60リンク · 糖尿病前段階から治療中の人まで、食卓・運動・睡眠・薬の4本柱で血糖の数字を変える60画面の設計", "w": "定価 ¥900", "n": "¥500", "d": "44", "u": "https://korenart.kr/store/p/ja/health-diabetes.html", "b": "https://litt.ly/solobiztools/sale/PrNpd2f"},
      zh: {"t": "穩住血糖峰值的餐桌、運動與數值流程", "s": "正式教材級 60 畫面（共 62 畫面） · 圖解 222 點 · 儲存型檢查表 56 盒（333 項） · 計算·公式卡 39 個 · 重點卡 54 張 · 完整目錄 60 連結 · 從糖尿病前期到治療中的人，以餐桌、運動、睡眠、藥物四大支柱改變血糖數字的 60 畫面設計", "w": "原價 ¥900", "n": "¥500", "d": "44", "u": "https://korenart.kr/store/p/zh/health-diabetes.html", "b": "https://litt.ly/solobiztools/sale/PrNpd2f"},
    },
    'Free-ComHwal2-2027-CBT15': {
      ko: {"t": "2027 컴퓨터활용능력 2급 필기 핵심총정리 + 실전 모의고사 60문항", "s": "2027-2029 출제기준(Windows 11·AI 기초 활용·AI 윤리)을 반영한 정식 교재급 핵심총정리 34화면(도표·도해 234개·저장형 체크리스트 35박스 210항목·계산·공식 카드 33개·핵심 카드 35개·전체 목차 34링크·60문항 해설) + 설치 없이 폰에서 풀리는 실전 모의고사 60문항 세트", "w": "정가 ₩12,000", "n": "₩4,900", "d": "59", "u": "https://korenart.kr/store/p/ko/cert-computer-skills-lv2.html", "b": "https://litt.ly/solobiztools/sale/2YFHPu8"},
    },
    'Free-Confectionery-2027-CBT15': {
      ko: {"t": "2027 제과기능사 필기 핵심총정리 + 실전 모의고사 60문항", "s": "2026~2027 출제기준 4개 주요항목·12개 세부항목과 현행 식품위생법을 반영한 정식 교재급 핵심총정리 35화면(도표·도해 210개·저장형 체크리스트 36박스 246항목·계산·공식 카드 32개·핵심 카드 35개·전체 목차 35링크·60문항 해설) + 설치 없이 폰에서 풀리는 실전 모의고사 60문항 세트", "w": "정가 ₩12,000", "n": "₩4,900", "d": "59", "u": "https://korenart.kr/store/p/ko/cert-confectionery-craftsman.html", "b": "https://litt.ly/solobiztools/sale/kss8YX2"},
    },
    'Free-CompTIA-NetworkPlus-N10-009-CBT15': {
      en: {"t": "CompTIA Network+ (N10-009 / V9) 2027 Study Guide + 90-Question Practice Test", "s": "Built for the exam you can actually book today — N10-009 (V9): 65 pages, subnetting and port tables, and a 90-question o", "u": "https://korenart.kr/store/p/en/cert-comptia-netplus.html", "w": "list US$12.99", "n": "US$4.99", "b": "https://payhip.com/b/0xsTV", "d": "62"},
    },
    'Free-SQLD-2027-CBT15': {
      ko: {"t": "2027 SQLD(SQL 개발자) 필기 핵심총정리 + 실전 모의고사 60문항", "s": "총 48쪽 · 2024년 제52회 개편 출제기준(dataq.or.kr 2026-12-17 확인)으로 쓴 정식 수험서급 핵심총정리(도표·도해 205개·저장형 체크리스트 49박스·계산·공식 카드 47개) + 설치 없이 폰에서 풀리는 실전 모의고사 60문항 세트", "w": "정가 ₩12,000", "n": "₩4,900", "d": "59", "u": "https://korenart.kr/store/p/ko/cert-sqld.html"},
    },
    'Free-ItPassport-2027-CheatSheet-CBT12': {
      ja: {"t": "2027 ITパスポート試験 完全攻略 正統教材", "s": "100画面 · 図解 329点 · 保存チェックリスト 100箱（511項目）· 直前重要用語・計算60選 · 実戦模擬 100問＋詳細解説 100 — 総合600点以上＋3分野それぞれ300点以上の二重判定を一冊で。", "n": "¥500", "u": "https://korenart.kr/store/p/ja/cert-it-passport-jp.html", "b": "https://solobiztools.booth.pm/items/9416740"},
    },
    'Free-FE-2027-CBT12': {
      ja: {"t": "2027 基本情報技術者試験（FE）最短合格テキスト＋オフライン模擬試験60問", "s": "科目Aと科目Bは別々の試験。各600点／1,000点の二重判定を本番と同じ形で — 64ページのテキストと模試60問。", "w": "定価 ¥1,500", "n": "¥500", "d": "55", "u": "https://korenart.kr/store/p/ja/cert-fe-exam-jp.html", "b": "https://solobiztools.booth.pm/items/9420983"},
    },
    'Free-KoreanCooking-2027-CBT15': {
      ko: {"t": "2027 한식조리기능사 필기 핵심총정리 + 실전 모의고사 60문항", "s": "2026~2028 출제기준 16개 주요항목과 현행 식품위생법을 반영한 정식 교재급 핵심총정리 33화면(도표·도해 214개·저장형 체크리스트 36박스 214항목·계산·공식 카드 31개·핵심 카드 36개·전체 목차 33링크·60문항 해설) + 설치 없이 폰에서 풀리는 실전 모의고사 60문항 세트", "w": "정가 ₩12,000", "n": "₩4,900", "d": "59", "u": "https://korenart.kr/store/p/ko/cert-korean-cooking-craftsman.html", "b": "https://litt.ly/solobiztools/sale/i0ZGzHt"},
    },
    'Free-EIP-2027-CBT15': {
      ko: {"t": "2027 정보처리기사 필기 핵심총정리 + 실전 모의고사 60문항", "s": "2027 출제기준(4과목 80문항·2시간, 소프트웨어 설계 통합)을 반영한 정식 교재급 핵심총정리 37화면(도표·도해 207개·저장형 체크리스트 37박스 203항목·계산·공식 카드 40개·60문항 해설) + 설치 없이 폰에서 풀리는 실전 모의고사 60문항 세트", "w": "정가 ₩12,000", "n": "₩4,900", "d": "59", "u": "https://korenart.kr/store/p/ko/cert-engineer-info-processing.html", "b": "https://litt.ly/solobiztools/sale/8GZ1RDg"},
    },
    'Free-Forklift-2027-CBT15': {
      ko: {"t": "2027 지게차운전기능사 필기 핵심총정리 + 실전 모의고사 60문항", "s": "2026년 시행 건설기계관리법·도로교통법을 반영한 정식 교재급 핵심총정리 27화면(도표·도해 220개·저장형 체크리스트 35박스 226항목·계산·공식 카드 37개·핵심 카드 37개·전체 목차 27링크·60문항 해설) + 설치 없이 폰에서 풀리는 실전 모의고사 60문항 세트", "w": "정가 ₩12,000", "n": "₩4,900", "d": "59", "u": "https://korenart.kr/store/p/ko/cert-forklift-craftsman.html", "b": "https://litt.ly/solobiztools/sale/aUajKFT"},
    },
    'Free-Hazmat-2027-CBT15': {
      ko: {"t": "2027 위험물기능사 필기 핵심총정리 + 실전 모의고사 60문항", "s": "2025 개정 출제기준·현행 위험물안전관리법을 반영한 정식 교재급 핵심총정리 33화면(도표·도해 235개·저장형 체크리스트 37박스 206항목·계산·공식 카드 42개·핵심 카드 37개·전체 목차 33링크·60문항 해설) + 설치 없이 폰에서 풀리는 실전 모의고사 60문항 세트", "w": "정가 ₩12,000", "n": "₩4,900", "d": "59", "u": "https://korenart.kr/store/p/ko/cert-hazmat-craftsman.html", "b": "https://litt.ly/solobiztools/sale/U4I5AjW"},
    },
    'Free-Electrician-2027-CBT15': {
      ko: {"t": "2027 전기기능사 필기 핵심총정리 + 실전 모의고사 60문항", "s": "2027 출제기준·KEC 2026.1.5. 시행본을 반영한 정식 교재급 핵심총정리 40화면(도표·도해 205개·저장형 체크리스트 41박스 252항목·계산·공식 카드 107개·핵심 카드 41개·전체 목차 40링크·60문항 해설) + 설치 없이 폰에서 풀리는 실전 모의고사 60문항 세트", "w": "정가 ₩12,000", "n": "₩4,900", "d": "59", "u": "https://korenart.kr/store/p/ko/cert-electrician-craftsman.html", "b": "https://litt.ly/solobiztools/sale/zlvSF86"},
    },
    'Free-ElectricalEngineer-2027-CBT15': {
      ko: {"t": "2027 전기기사 필기 핵심총정리 + 실전 모의고사 100문항", "s": "총 51쪽 · 2027 출제기준 5과목 20문항씩 100문항·150분과 KEC 2026. 1. 5. 시행본, 과목 40점 과락 판정을 그대로 따른 정식 교재급 핵심총정리(도표·도해 209개·저장형 체크리스트 45박스·계산 카드 44개) + 설치 없이 폰에서 풀리는 실전 모의고사 100문항 세트", "w": "정가 ₩16,000", "n": "₩4,900", "d": "69", "u": "https://korenart.kr/store/p/ko/cert-electrical-engineer.html", "b": "https://litt.ly/solobiztools/sale/cKfqR1l"},
    },
    'Free-Otsu4-2027-CheatSheet-CBT12': {
      ja: {"t": "2027 危険物取扱者 乙種4類（乙4）最短合格テキスト＋オフライン模擬試験70問", "s": "落ちる場所から順に埋める — 58ページのテキストと、本番と同じ3科目60%判定の模試70問。", "n": "¥500", "u": "https://korenart.kr/store/p/ja/cert-otsu4-hazmat-jp.html", "b": "https://solobiztools.booth.pm/items/9415827"},
    },
    'Free-CompTIA-APlus-220-1201-CheatSheet-CBT15': {
      en: {"t": "CompTIA A+ Core 1 (220-1201 / V15) 2027 Exam Prep + 60-Question Practice Test", "s": "A study set weighted like the exam — 65 pages, comparison tables and worked numbers — plus a 60-question offline simulat", "w": "list US$12.99", "n": "US$4.99", "d": "62", "u": "https://korenart.kr/store/p/en/cert-comptia-a-plus-220-1201.html", "b": "https://payhip.com/b/tXvjI"},
    },
    'Free-AWS-CLF-C02-CheatSheet-CBT15': {
      en: {"t": "AWS Certified Cloud Practitioner (CLF-C02) 2027 Exam Prep + Practice Test Simulator", "s": "A study set weighted like the exam — 51 pages, 21 comparison tables — plus a 65-question offline simulator that keeps a ", "w": "list US$12.99", "n": "US$4.99", "d": "62", "u": "https://korenart.kr/store/p/en/cert-aws-clf-c02.html", "b": "https://payhip.com/b/1G9xu"},
    },
    'Free-AWS-SAA-C03-CheatSheet-CBT15': {
      en: {"t": "2027 AWS Certified Solutions Architect - Associate (SAA-C03) Study Guide + Practice Test 65 Questions", "s": "A study set weighted like the blueprint — 59 pages, 25 side-by-side decision tables and worked numbers — plus a 65-quest", "w": "list US$12.99", "n": "US$4.99", "d": "62", "u": "https://korenart.kr/store/p/en/cert-aws-saa-c03.html", "b": "https://payhip.com/b/s3nJF"},
    },
    'Free-CompTIA-SecurityPlus-SY0-801-CBT15': {
      en: {"t": "CompTIA Security+ (SY0-801 / V8) 2027 Study Guide + 90-Question Practice Test", "s": "Built for the current SY0-801 (V8) exam — 64 pages, 25 comparison tables and a 90-question offline simulator that scores", "w": "list US$12.99", "n": "US$4.99", "d": "62", "u": "https://korenart.kr/store/p/en/cert-comptia-secplus.html", "b": "https://payhip.com/b/JuqFW"},
    },
    'Free-KHistory-2027-CBT15': {
      ko: {"t": "2027 한국사능력검정시험(심화) 핵심총정리 + 실전 모의고사 50문항", "s": "심화 50문항·80분과 1~3점 차등 배점(1점 10·2점 30·3점 10), 1급 80 / 2급 70 / 3급 60 판정을 그대로 따른 정식 수험서급 핵심총정리 37화면(도표·도해 204개·저장형 체크리스트 38박스·계산·공식 카드 38개·50문항 해설) + 설치 없이 폰에서 풀리는 실전 모의고사 50문항 세트", "w": "정가 ₩12,000", "n": "₩4,900", "d": "59", "u": "https://korenart.kr/store/p/ko/cert-khistory.html"},
    },
    'Free-Realtor1st-2027-CBT15': {
      ko: {"t": "2027 공인중개사 1차 핵심총정리 + 실전 모의고사 80문항", "s": "2027년 제38회 공인중개사 1차 — 두 과목 80문항·100분·문항당 2.5점, 과목 40점(16문항)과 평균 60점(48문항)을 모두 넘어야 하는 과락 구조를 그대로 따른 정식 교재급 핵심총정리 36화면(도표·도해 212개·저장형 체크리스트 37박스 222항목·계산·공식 카드 54개·80문항 해설) + 설치 없이 폰에서 풀리는 실전 모의고사 80문항 세트", "w": "정가 ₩12,000", "n": "₩4,900", "d": "59", "u": "https://korenart.kr/store/p/ko/cert-realtor-1st.html", "b": "https://litt.ly/solobiztools/sale/0RYdHfM"},
    },
    'Free-IndustrialSafety-2027-CBT15': {
      ko: {"t": "2027 산업안전기사 필기 핵심총정리 + 실전 모의고사 100문항", "s": "2027년부터 5과목 100문항으로 바뀐 시험에 맞춘 정식 교재급 핵심총정리 37화면(도표·도해 203개·저장형 체크리스트 37박스 222항목·계산·공식 카드 41개·핵심 카드 37개·전체 목차 37링크·100문항 해설) + 설치 없이 폰에서 풀리는 실전 모의고사 100문항 세트", "w": "정가 ₩15,000", "n": "₩4,900", "d": "67", "u": "https://korenart.kr/store/p/ko/cert-industrial-safety.html", "b": "https://litt.ly/solobiztools/sale/eOiSkkq"},
    },
    'Free-ComHal1-2027-CBT15': {
      ko: {"t": "2027 컴퓨터활용능력 1급 필기 핵심총정리 + 실전 모의고사 60문항", "s": "2027-2029 출제기준(Windows 11·AI 기초 활용·AI 윤리)을 반영한 정식 수험서급 핵심총정리 51화면(도표·도해 211개·저장형 체크리스트 52박스·계산·공식 카드 46개·60문항 해설) + 설치 없이 폰에서 풀리는 실전 모의고사 60문항 세트", "w": "", "n": "₩4,900", "d": "", "u": "https://korenart.kr/store/p/ko/cert-comhal-1.html", "b": "https://litt.ly/solobiztools/sale/qnFxE2W"},
    },
    'Free-TOEIC-2027-CBT15': {
      ko: {"t": "2027 TOEIC 850+ 실전 핵심총정리 + 듣기 MP3 & 실전 모의고사 세트", "s": "도표·도해 200개 + 패러프레이징 100쌍 + 하프테스트 100문항(LC 50·RC 50) + 원어민 MP3 31개 + 60분 실전 모의고사 100문항", "w": "정가 ₩19,000", "n": "₩4,900", "d": "74", "u": "https://korenart.kr/store/p/ko/toeic-850.html", "b": "https://litt.ly/solobiztools/sale/8kpDVrF"},
    },
    'Free-NCS-2027-CBT15': {
      ko: {"t": "2027 NCS 직업기초능력(의사소통·수리·문제해결) 실전 핵심총정리 + 실전 모의고사 60문항", "s": "의사소통·수리·문제해결 3영역 60문항·60분 실전 모의고사 + 5초 공식 30 — 정식 교재급 핵심총정리 36화면(도표·도해 202개·저장형 체크리스트 37박스·계산·공식 카드 34개·60문항 해설)", "w": "정가 ₩18,000", "n": "₩4,900", "d": "73", "u": "https://korenart.kr/store/p/ko/ncs-core.html", "b": "https://litt.ly/solobiztools/sale/tbobJ4V"},
    },
    'Free-FireElec-2027-CBT15': {
      ko: {"t": "2027 소방설비기사(전기분야) 필기 핵심총정리 + 실전 모의고사 80문항", "s": "4과목 80문항·120분·4지선다를 과락(과목 8문항·평균 48문항) 기준 그대로 담은 정식 교재급 핵심총정리 42화면(도표·도해 213개·저장형 체크리스트 44박스 264항목·계산·공식 카드 51개·핵심 카드 42개·전체 목차 42링크·80문항 해설) + NFTC 수치 40 + 실전 모의고사 80문항 세트", "w": "정가 ₩14,000", "n": "₩4,900", "d": "56", "u": "https://korenart.kr/store/p/ko/cert-fire-elec.html", "b": "https://litt.ly/solobiztools/sale/QaYkciK"},
    },
    'Free-Baking-2027-CBT15': {
      ko: {"t": "2027 제빵기능사 필기 핵심총정리 + 실전 모의고사 60문항", "s": "「빵류 재료, 제조 및 위생관리」 단일 과목 60문항·60분, 합격선 36문항(60점)·과락 없음 구조 그대로 담은 정식 교재급 핵심총정리 41화면(도표·도해 214개·저장형 체크리스트 42박스 248항목·계산·공식 카드 57개·핵심 카드 41개·전체 목차 41링크·60문항 해설) + 3배법·4배법·비용적 계산 패턴 24 + 실전 모의고사 60문항 세트", "w": "정가 ₩12,000", "n": "₩4,900", "d": "59", "u": "https://korenart.kr/store/p/ko/cert-baking-craftsman.html", "b": "https://litt.ly/solobiztools/sale/7lYoJiU"},
    },
    'Free-HazmatInd-2027-CBT15': {
      ko: {"t": "2027 위험물산업기사 필기 핵심총정리 + 실전 모의고사 60문항", "s": "3과목 60문항·90분 시험을 과목당 40퍼센트 과락(8문항)으로 자동 판정하는 정식 교재급 핵심총정리 37화면(도표·도해 226개·저장형 체크리스트 38박스 228항목·계산·공식 카드 66개·핵심 카드 38개·전체 목차 37링크·60문항 해설) + 큰글씨판 133쪽 + 반응형 HTML 책 뷰어 + EPUB 3.0 + 실전 모의고사 60문항 세트 (PC·태블릿·모바일 반응형 최적화)", "w": "정가 ₩14,000", "n": "₩4,900", "d": "65", "u": "https://korenart.kr/store/p/ko/cert-hazmat-ind-eng.html", "b": "https://litt.ly/solobiztools/sale/MjaSUWj"},
    },
    'Free-SocialWorker1-2027-CBT15': {
      ko: {"t": "2027 사회복지사 1급 핵심총정리 + 실전 모의고사 100문항", "s": "3과목 8영역 200문항·1문항 1점 시험을 교시별 40퍼센트 과락(10·16·15문항)으로 자동 판정하는 정식 교재급 핵심총정리 41화면(도표·도해 225개·저장형 체크리스트 42박스·계산·공식 카드 46개·100문항 해설) + 실전 모의고사 100문항 세트", "w": "정가 ₩16,000", "n": "₩4,900", "d": "69", "u": "https://korenart.kr/store/p/ko/cert-social-worker-lv1.html", "b": "https://litt.ly/solobiztools/sale/vj9PKcE"},
    },
    'Free-AWS-AIF-C01-2027-CBT15': {
      en: {"t": "AWS Certified AI Practitioner (AIF-C01) 2027 Study Guide + 90-Question Practice Test", "s": "Exam guide v1.2 (29 Oct 2026): 64-page PDF + EPUB, 30 comparison tables and a 90-question practice test simulator weighted 18/22/25/13/12 to the 20/24/28/14/14 domains, with a 700/1,000 estimate and an automatic wrong-answer notebook", "w": "list US$14.99", "n": "US$4.99", "d": "64", "u": "https://korenart.kr/store/p/en/cert-aws-aif-c01.html", "b": "https://payhip.com/b/V5zX0"},
    },
    'Free-CompTIA-APlus-Core2-2027-CBT15': {
      en: {"t": "CompTIA A+ Core 2 (220-1202 / V15) 2027 Study Guide + 90-Question Practice Test", "s": "220-1202 V15: 63-page PDF + EPUB to all 36 objectives, 30 comparison tables and a 90-question practice test simulator weighted 25/25/21/19 to the 28/28/23/21 domains, with a 700/900 estimate and an automatic wrong-answer notebook", "w": "list US$12.99", "n": "US$4.99", "d": "63", "u": "https://korenart.kr/store/p/en/cert-comptia-a-core2.html", "b": "https://payhip.com/b/LeDJk"},
    },
    'Free-TOEIC-2027-CBT15-ZH': {
      zh: {"t": "2027 多益 TOEIC 850+ 金色證書實戰（繁中詳解＋MP3 37 軌＋離線模擬考 100 題）", "s": "A4 本冊 PDF 63 頁＋A5 大字版 143 頁＋EPUB＋離線 HTML 閱讀器＋英文原聲 MP3 37 軌＋離線模擬考 100 題，手機・平板・電腦全裝置自適應", "w": "定價 US$14.99", "n": "US$4.99", "d": "63", "u": "https://korenart.kr/store/p/zh/toeic-850-zh.html", "b": "https://payhip.com/b/Jx0uV"},
      ko: {"t": "2027 多益 TOEIC 850+ 金色證書實戰（번체중문판）", "s": "A4 본책 PDF 63쪽＋A5 큰글씨 143쪽＋EPUB＋오프라인 HTML 리더＋영어 원음 MP3 37트랙＋실전 모의고사 100문항 — 폰·태블릿·PC 모두 대응", "w": "정가 US$14.99", "n": "US$4.99", "d": "63", "u": "https://korenart.kr/store/p/zh/toeic-850-zh.html", "b": "https://payhip.com/b/Jx0uV"},
      en: {"t": "2027 TOEIC 850+ Golden Certificate Practice Set (Traditional Chinese Edition)", "s": "63-page A4 PDF + 143-page A5 large-print PDF + EPUB + offline HTML reader + 37 MP3 tracks + a 100-question practice test, readable on phone, tablet and desktop", "w": "list US$14.99", "n": "US$4.99", "d": "63", "u": "https://korenart.kr/store/p/zh/toeic-850-zh.html", "b": "https://payhip.com/b/Jx0uV"},
    },
  };

  // 분야별 '무엇이 들어 있나' 한 줄 — 본품 안내 블록에서 쓴다.
  var UPSELL_CAT = {
    'Free-US-Credit-Mortgage-Full': 'book',
    'Free-JP-Tax-NISA-Full': 'book',
    'Free-TW-ETF-Cashflow-Full': 'book',
    'Free-Platform-Fee-Calculator': 'kit',
    'Free-Money-Leak-Kit': 'kit',
    'Free-AI-Prompts-15': 'prompt',
    'Free-Three-Little-Pigs': 'tale',
    'Free-Blood-Sugar-Sleep-Reset': 'health'
  };
  var UPSELL_INC = {
    book: {
      ko: 'PDF 전자책 + EPUB + 웹 리더 · 같은 내용의 광고 없는 유료판',
      en: 'PDF e-book + EPUB + web reader · the ad-free paid edition of the same book',
      ja: 'PDF電子書籍＋EPUB＋ウェブリーダー・同じ内容の広告なし有料版',
      zh: 'PDF 電子書＋EPUB＋網頁閱讀器·相同內容的無廣告完整版'
    },
    kit: {
      ko: '오프라인 HTML 계산기 + PDF 안내서 · 폰·PC 겸용 · 1회 결제 · 추가 결제 없음',
      en: 'Offline HTML calculators + PDF guide · phone & PC · yours to keep',
      ja: 'オフラインHTML計算ツール＋PDFガイド・スマホ/PC対応',
      zh: '離線 HTML 計算器＋PDF 指南·手機/電腦通用·永久儲存'
    },
    prompt: {
      ko: '오프라인 HTML 도구 + PDF 프롬프트 시트 · 폰·PC 겸용 · 1회 결제 · 추가 결제 없음',
      en: 'Offline HTML tool + PDF prompt sheets · phone & PC · yours to keep',
      ja: 'オフラインHTMLツール＋PDFプロンプト集・スマホ/PC対応',
      zh: '離線 HTML 工具＋PDF 提示詞表·手機/電腦通用·永久儲存'
    },
    tale: {
      ko: '오디오(MP3) + 인쇄용 그림책 PDF · 11편 전집으로 이어집니다',
      en: 'Audio (MP3) + printable picture book PDF · continues into the 11-story set',
      ja: '音声(MP3)＋印刷用絵本PDF・全11編セットへ',
      zh: '音訊(MP3)＋可列印繪本 PDF·可延伸至 11 篇全集'
    },
    health: {
      ko: 'PDF 전자책 + 7일 기록지 · 폰·PC 겸용 · 1회 결제 · 추가 결제 없음',
      en: 'PDF e-book + 7-day tracker · phone & PC · yours to keep',
      ja: 'PDF電子書籍＋7日記録シート・スマホ/PC対応',
      zh: 'PDF 電子書＋7 天記錄表·手機/電腦通用·永久儲存'
    },
    cert: {
      ko: '핵심총정리 PDF + 실전 모의고사 세트 · 폰·PC 겸용 · 1회 결제 · 추가 결제 없음',
      en: 'Study guide PDF + practice test set · phone & PC · yours to keep',
      ja: 'テキストPDF＋オフライン模擬試験・スマホ/PC対応',
      zh: '核心講義 PDF＋離線模擬考·手機/電腦通用·永久儲存'
    }
  };

  var S = {
    "ko": {
      "badge": "무료 · 0원",
      "title": "이메일만 한 번 적어 주세요",
      "sub": "<b>{name}</b> · 내 링크로 친구가 무료 회원가입을 마칠 때마다 열람권 3장을 드려요. 모든 게임의 잠금 해제 시간이 24시간씩 누적돼요. 초대 인원은 제한이 없어요.",
      "label": "이메일 주소",
      "placeholder": "name@example.com",
      "consent": "이메일을 제출하시면 무료 자료 안내 메일과 3일·7일 후속 활용 팁·할인 안내를 받는 것에 동의하게 됩니다. 원치 않으시면 언제든 메일에 \"수신거부\"라고 회신해 주세요.",
      "button": "받기 (즉시 다운로드)",
      "sending": "보내는 중…",
      "invalid": "이메일 주소 형식을 확인해 주세요.",
      "close": "닫기",
      "successTitle": "다운로드가 시작되었습니다",
      "successBody": "이메일과 6자리 PIN으로 바로 로그인할 수 있어요.",
      "successBodyGuest": "다운로드가 시작되었습니다! 지금 이메일을 등록하거나 로그인하시면 파일 링크를 이메일로도 보내드리고, 원하는 유료 책 1권 무료 열람권도 바로 받으실 수 있어요.",
      "successBodyMember": "다운로드가 시작되었습니다. 회원 이메일로도 보내드렸습니다.",
      "signupBtn": "📩 이메일 무료 등록 · 로그인하기",
      "remember": "다음부터는 이 브라우저에서 이메일 입력 없이 다른 무료 자료도 바로 받을 수 있습니다.",
      "ok": "확인",
      "upKicker": "이 무료판의 본품 — 지금이 가장 쌉니다",
      "upInc": "PDF + 실전 모의고사 + 모바일·PC 겸용 · 결제 즉시 다운로드 · 1회 결제 · 추가 결제 없음",
      "upCta": "본품 전체 세트 보기 →",
      "upBuy": "바로 구매 →",
      "upOff": "{pct}% 할인",
      "upNone": ""
    },
    "en": {
      "badge": "FREE · $0",
      "title": "One quick step before your download",
      "sub": "<b>{name}</b> · For each friend who signs up for free through your link, you get 3 book passes and 24 more hours with all game levels unlocked. Invite as many friends as you like.",
      "label": "Email address",
      "placeholder": "you@example.com",
      "consent": "By submitting you agree to receive the download email and a 3-day and 7-day follow-up with usage tips and bundle offers. Reply \"unsubscribe\" anytime to opt out.",
      "button": "Get it (download now)",
      "sending": "Sending…",
      "invalid": "Please check your email address.",
      "close": "Close",
      "successTitle": "Your download has started",
      "successBody": "Sign in with your email and six-digit PIN.",
      "successBodyGuest": "Your download has started! Register or sign in with your email — we'll also send you the file link by email and you'll get a free pass to any one paid book right away.",
      "successBodyMember": "Your download has started. We also sent it to your member email.",
      "signupBtn": "📩 Sign up free · Log in",
      "remember": "Next time this browser downloads other free files without asking again.",
      "ok": "OK",
      "upKicker": "The full set behind this free sample — lowest price now",
      "upInc": "PDF + practice test + phone & PC · instant download · yours to keep",
      "upCta": "See the full set →",
      "upBuy": "Buy now →",
      "upOff": "{pct}% off",
      "upNone": ""
    },
    "ja": {
      "badge": "無料 · 0円",
      "title": "ダウンロードの前に、メールアドレスをひとつだけ",
      "sub": "<b>{name}</b> · 紹介リンクから友だちが無料登録するたびに、閲覧券が3枚もらえ、全ゲームのすべての難易度を遊べる期間が24時間ずつ延びます。紹介人数に上限はありません。",
      "label": "メールアドレス",
      "placeholder": "name@example.com",
      "consent": "送信すると、無料資料のご案内メールと3日後・7日後の活用のヒント・セール案内が届きます。不要な場合はいつでも「配信停止」と返信してください。",
      "button": "受け取る（今すぐダウンロード）",
      "sending": "送信中…",
      "invalid": "メールアドレスの形式をご確認ください。",
      "close": "閉じる",
      "successTitle": "ダウンロードが始まりました",
      "successBody": "メールアドレスと6桁の暗証番号でログインできます。",
      "successBodyGuest": "ダウンロードが始まりました！いまメールを登録・ログインすると、ファイルのリンクもメールでお送りし、お好きな有料書籍1冊の無料閲覧券もすぐに差し上げます。",
      "successBodyMember": "ダウンロードが始まりました。会員メールでもお送りしました。",
      "signupBtn": "📩 メール無料登録・ログイン",
      "remember": "次回からはこのブラウザで、メール入力なしで他の無料資料もすぐ受け取れます。",
      "ok": "OK",
      "upKicker": "この無料版の本編 — いまが一番安い",
      "upInc": "PDF＋オフライン模擬試験＋スマホ・PC対応・購入後すぐダウンロード",
      "upCta": "本編のフルセットを見る →",
      "upBuy": "今すぐ購入 →",
      "upOff": "{pct}%オフ",
      "upNone": ""
    },
    "zh": {
      "badge": "免費 · 0 元",
      "title": "下載前，只需填寫一個電子信箱",
      "sub": "<b>{name}</b> · 每有一位朋友透過您的連結免費註冊，您就能獲得 3 張閱覽券，所有遊戲的全部難度解鎖時間再延長 24 小時。邀請人數不限。",
      "label": "電子信箱",
      "placeholder": "name@example.com",
      "consent": "送出即表示同意接收免費資料說明郵件，以及 3 天後、7 天後的使用技巧和優惠資訊。如不想收到，隨時回覆「退訂」即可。",
      "button": "領取（立即下載）",
      "sending": "傳送中…",
      "invalid": "請檢查電子信箱格式。",
      "close": "關閉",
      "successTitle": "已開始下載",
      "successBody": "使用電子郵件地址和 6 位數密碼即可登入。",
      "successBodyGuest": "下載已開始！現在註冊或登入信箱，我們會把檔案連結也寄到您的信箱，並立即送您任選 1 本付費書的免費閱覽券。",
      "successBodyMember": "下載已開始，我們也寄到您的會員信箱了。",
      "signupBtn": "📩 免費註冊信箱 · 登入",
      "remember": "下次用這個瀏覽器下載其他免費資料時，不用再輸入信箱。",
      "ok": "確定",
      "upKicker": "這份免費版的完整版 — 現在最便宜",
      "upInc": "PDF＋離線模擬考＋手機·電腦通用·付款後立即下載·可隨時重新下載",
      "upCta": "檢視完整版 →",
      "upBuy": "立即購買 →",
      "upOff": "省 {pct}%",
      "upNone": ""
    },
    "de": {
      "badge": "GRATIS · 0 €",
      "title": "Nur noch Ihre E-Mail-Adresse eingeben",
      "sub": "<b>{name}</b> · Für jede kostenlose Registrierung über Ihren Link erhalten Sie 3 Lesepässe. Alle Spielstufen bleiben jeweils 24 Stunden länger freigeschaltet. Sie können beliebig viele Freunde einladen.",
      "label": "E-Mail-Adresse",
      "placeholder": "name@example.com",
      "consent": "Mit dem Absenden stimmen Sie zu, die E-Mail mit dem kostenlosen Download sowie 3 und 7 Tage später nützliche Tipps und Angebote zu erhalten. Eine Abmeldung ist jederzeit möglich – antworten Sie einfach mit „Abmelden“ auf die E-Mail.",
      "button": "Herunterladen (sofort)",
      "sending": "Wird gesendet…",
      "invalid": "Bitte prüfen Sie das Format Ihrer E-Mail-Adresse.",
      "close": "Schließen",
      "successTitle": "Ihr Download hat begonnen",
      "successBody": "Melden Sie sich einfach mit Ihrer E-Mail-Adresse und der 6-stelligen PIN an.",
      "successBodyGuest": "Ihr Download hat begonnen! Wenn Sie sich jetzt mit Ihrer E-Mail registrieren oder anmelden, schicken wir Ihnen den Dateilink auch per E-Mail und Sie erhalten sofort 1 Gratis-Lesepass für ein beliebiges bezahltes Buch.",
      "successBodyMember": "Ihr Download hat begonnen. Wir haben ihn auch an Ihre Mitglieder-E-Mail gesendet.",
      "signupBtn": "📩 Kostenlos mit E-Mail registrieren · Anmelden",
      "remember": "Bei Ihrem nächsten Besuch können Sie weitere kostenlose Materialien in diesem Browser ohne E-Mail-Eingabe direkt herunterladen.",
      "ok": "OK",
      "upKicker": "Die Vollversion zu dieser Gratis-Ausgabe – jetzt am günstigsten",
      "upInc": "PDF + Übungstest + für Handy & PC · Download sofort nach dem Kauf · einmalige Zahlung, keine Folgekosten",
      "upCta": "Das komplette Set ansehen →",
      "upBuy": "Jetzt kaufen →",
      "upOff": "{pct} % Rabatt",
      "upNone": ""
    },
    "fr": {
      "badge": "GRATUIT · 0 €",
      "title": "Une dernière étape avant votre téléchargement",
      "sub": "<b>{name}</b> · Chaque ami qui s’inscrit gratuitement via votre lien vous rapporte 3 pass de lecture et prolonge de 24 heures l’accès à tous les niveaux de tous les jeux. Invitez autant d’amis que vous le souhaitez.",
      "label": "Adresse e-mail",
      "placeholder": "vous@example.com",
      "consent": "En envoyant ce formulaire, vous acceptez de recevoir l’e-mail de téléchargement ainsi que, 3 et 7 jours plus tard, des conseils d’utilisation et des offres. Vous pouvez vous désinscrire à tout moment en répondant « désinscrire » à l’e-mail.",
      "button": "Recevoir (télécharger maintenant)",
      "sending": "Envoi…",
      "invalid": "Veuillez vérifier le format de votre adresse e-mail.",
      "close": "Fermer",
      "successTitle": "Votre téléchargement a commencé",
      "successBody": "Connectez-vous avec votre e-mail et votre code PIN à 6 chiffres.",
      "successBodyGuest": "Votre téléchargement a commencé ! Inscrivez-vous ou connectez-vous avec votre e-mail : nous vous enverrons aussi le lien du fichier par e-mail et vous recevrez tout de suite 1 pass gratuit pour n’importe quel livre payant.",
      "successBodyMember": "Votre téléchargement a commencé. Nous vous l’avons aussi envoyé à votre adresse e-mail de membre.",
      "signupBtn": "📩 Inscription gratuite par e-mail · Se connecter",
      "remember": "La prochaine fois, ce navigateur téléchargera vos autres documents gratuits sans vous redemander votre e-mail.",
      "ok": "OK",
      "upKicker": "La version complète de ce document gratuit – au meilleur prix maintenant",
      "upInc": "PDF + test d’entraînement + compatible mobile et PC · téléchargement immédiat après paiement · paiement unique, sans frais supplémentaires",
      "upCta": "Voir le pack complet →",
      "upBuy": "Acheter maintenant →",
      "upOff": "{pct} % de réduction",
      "upNone": ""
    },
    "es": {
      "badge": "GRATIS · 0 €",
      "title": "Solo un paso antes de tu descarga",
      "sub": "<b>{name}</b> · Por cada amigo que se registre gratis con tu enlace, recibes 3 pases de lectura y 24 horas más de acceso a todos los niveles de todos los juegos. Puedes invitar a tantos amigos como quieras.",
      "label": "Correo electrónico",
      "placeholder": "tu@example.com",
      "consent": "Al enviar el formulario aceptas recibir el correo de la descarga y, a los 3 y 7 días, consejos de uso y ofertas. Puedes darte de baja cuando quieras respondiendo «baja» al correo.",
      "button": "Recibir (descargar ahora)",
      "sending": "Enviando…",
      "invalid": "Revisa el formato de tu correo electrónico.",
      "close": "Cerrar",
      "successTitle": "Tu descarga ha comenzado",
      "successBody": "Inicia sesión con tu correo y tu PIN de 6 dígitos.",
      "successBodyGuest": "¡Tu descarga ha comenzado! Regístrate o inicia sesión con tu correo: también te enviaremos el enlace del archivo por correo y recibirás al instante 1 pase gratis para cualquier libro de pago.",
      "successBodyMember": "Tu descarga ha comenzado. También te la enviamos a tu correo de miembro.",
      "signupBtn": "📩 Registro gratis con correo · Iniciar sesión",
      "remember": "La próxima vez, este navegador descargará otros archivos gratis sin volver a pedirte el correo.",
      "ok": "OK",
      "upKicker": "La versión completa de esta muestra gratuita – al mejor precio ahora",
      "upInc": "PDF + examen de práctica + móvil y PC · descarga inmediata tras el pago · pago único, sin cargos adicionales",
      "upCta": "Ver el set completo →",
      "upBuy": "Comprar ahora →",
      "upOff": "{pct} % de descuento",
      "upNone": ""
    }
  };

  function pageLang() {
    var l = (document.documentElement.getAttribute('lang') || 'ko').toLowerCase();
    if (l.indexOf('en') === 0) return 'en';
    if (l.indexOf('ja') === 0) return 'ja';
    if (l.indexOf('zh') === 0) return 'zh';
    if (l.indexOf('de') === 0) return 'de';
    if (l.indexOf('fr') === 0) return 'fr';
    if (l.indexOf('es') === 0) return 'es';
    return 'ko';
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function isEmail(s) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(s || '').trim());
  }

  function storedLead() {
    try {
      var raw = window.localStorage.getItem(STORE_KEY);
      if (!raw) return null;
      var o = JSON.parse(raw);
      if (o && isEmail(o.email)) return o;
    } catch (e) {}
    return null;
  }

  function saveLead(email) {
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify({ email: email, ts: Date.now() }));
    } catch (e) {}
  }

  function zipInfo(href, anchor) {
    var raw = String(href || '');
    var file = raw.split('?')[0].split('#')[0].split('/').pop() || '';
    var m = file.match(/^(Free-[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*?)(?:-(KR|EN|JP|CN))?(-v[0-9.]+)?\.zip$/i);
    var stem = file.replace(/\.zip$/i, '').replace(/-v[0-9]+(\.[0-9]+)*$/i, '');
    var code = '';
    var mm = stem.match(/-(KR|EN|JP|CN)$/i);
    if (mm) { code = mm[1].toUpperCase(); stem = stem.slice(0, -(mm[1].length + 1)); }
    var koName = PRODUCT_KO[stem] || stem.replace(/^Free-/, '').replace(/-/g, ' ');
    var label = koName + (code ? ' (' + code + ')' : '');
    var interest = 'kit';
    if (/Three-Little-Pigs/i.test(stem)) interest = 'tale';
    else if (/Blood-Sugar|AI-Prompts|CBT|CheatSheet|TOEIC|Mortgage|NISA|ETF/i.test(stem)) interest = 'book';
    else if (/Money-Leak|Fee-Calculator/i.test(stem)) interest = 'kit';
    var heading = '';
    try {
      var scope = anchor && anchor.closest ? anchor.closest('article, .card, section') : null;
      var h = scope && scope.querySelector ? scope.querySelector('h1, h2, h3') : null;
      if (h) heading = (h.textContent || '').trim().slice(0, 80);
    } catch (e) {}
    return { file: file, stem: stem, code: code, label: label, koName: koName, interest: interest, heading: heading };
  }

  function isZipLink(a) {
    if (!a || !a.getAttribute) return false;
    var href = a.getAttribute('href') || '';
    if (/\.zip($|[?#])/i.test(href) === false) return false;
    // any free ZIP (includes all Free-* files); ignore unrelated zips outside the store
    return /(^|\/|Free-)[^\/]*\.zip($|[?#])/i.test(href);
  }

  var css =
    '.klg-bd{position:fixed;inset:0;z-index:2147483000;background:rgba(12,18,14,.56);backdrop-filter:blur(3px);display:flex;align-items:center;justify-content:center;padding:18px;box-sizing:border-box}' +
    '.klg-bd[hidden]{display:none!important}' +
    '.klg-m{position:relative;width:100%;max-width:460px;max-height:92vh;overflow:auto;background:#FFFDF6;border:1px solid #E2DAC7;border-radius:18px;box-shadow:0 24px 70px rgba(10,20,15,.35);padding:26px 24px 22px;box-sizing:border-box;font-family:"Pretendard Variable",Pretendard,-apple-system,BlinkMacSystemFont,"Segoe UI","Noto Sans KR","Hiragino Sans","Yu Gothic","Microsoft YaHei","PingFang SC",sans-serif;color:#15170F;line-height:1.6;word-break:keep-all;text-align:left}' +
    '.klg-m *{box-sizing:border-box}' +
    '.klg-x{position:absolute;top:10px;right:12px;width:36px;height:36px;border:0;background:transparent;font-size:26px;line-height:1;color:#6C6F63;cursor:pointer;border-radius:50%}' +
    '.klg-x:hover{background:#F4EFE2;color:#15170F}' +
    '.klg-badge{display:inline-block;background:#EEF3FB;color:#10368B;font-weight:800;font-size:12.5px;letter-spacing:.02em;padding:5px 11px;border-radius:999px;margin-bottom:10px}' +
    '.klg-t{font-size:22px;line-height:1.3;letter-spacing:-.01em;margin:0 0 8px;font-weight:800}' +
    '.klg-sub{margin:0 0 18px;font-size:14.5px;color:#2C2F26}' +
    '.klg-sub b{color:#10368B}' +
    '.klg-label{display:block;font-size:13px;font-weight:800;color:#15170F;margin:0 0 6px}' +
    '.klg-input{width:100%;height:48px;padding:0 14px;border:1.5px solid #CFC6AF;border-radius:11px;background:#FFFFFF;font-size:16px;color:#15170F;outline:none;font-family:inherit}' +
    '.klg-input:focus{border-color:#10368B;box-shadow:0 0 0 3px rgba(18,87,74,.14)}' +
    '.klg-input.klg-bad{border-color:#C0392B;box-shadow:0 0 0 3px rgba(192,57,43,.12)}' +
    '.klg-err{color:#B3261E;font-size:13px;font-weight:700;margin:6px 0 0}' +
    '.klg-err[hidden]{display:none}' +
    '.klg-btn{display:block;width:100%;margin:14px 0 0;height:50px;border:0;border-radius:12px;background:#10368B;color:#FFFFFF;font-weight:800;font-size:16px;cursor:pointer;font-family:inherit}' +
    '.klg-btn:hover{background:#0B2A6F}' +
    '.klg-btn[disabled]{opacity:.65;cursor:default}' +
    '.klg-cs{font-size:12px;color:#6C6F63;line-height:1.55;margin:10px 0 0}' +
    '.klg-succ{text-align:center;padding:6px 0 2px}' +
    '.klg-ico{width:54px;height:54px;margin:0 auto 12px;border-radius:50%;background:#EEF3FB;color:#10368B;display:flex;align-items:center;justify-content:center;font-size:30px;font-weight:800}' +
    '.klg-succ h3{font-size:20px;margin:0 0 8px;font-weight:800}' +
    '.klg-succ p{font-size:14px;color:#2C2F26;margin:0 0 12px}' +
    '.klg-up{margin:4px 0 14px;padding:14px 14px 12px;border:1.5px solid #E0C170;background:#FFF7E6;border-radius:13px;text-align:left}' +
    '.klg-up[hidden]{display:none!important}' +
    '.klg-up-k{font-size:12px;font-weight:800;letter-spacing:.02em;color:#8A6414;margin:0 0 5px;text-transform:none}' +
    '.klg-up-t{font-size:15px;font-weight:800;line-height:1.4;color:#15170F;margin:0 0 6px}' +
    '.klg-up-p{margin:0 0 6px;font-size:14px;color:#2C2F26}' +
    '.klg-up-p s{color:#6C6F63;font-weight:600;margin-right:2px}' +
    '.klg-up-p b{color:#B3261E;font-size:17px;font-weight:800}' +
    '.klg-up-p em{font-style:normal;background:#B3261E;color:#fff;font-weight:800;font-size:11.5px;padding:2px 6px;border-radius:6px;margin-left:5px;vertical-align:2px}' +
    '.klg-up-s{margin:0 0 7px;font-size:12.5px;line-height:1.55;color:#4A4D42}' +
    '.klg-up-i{margin:0 0 10px;font-size:12px;line-height:1.5;color:#6B5326;font-weight:700}' +
    '.klg-up-a{display:block;text-align:center;background:#10368B;color:#fff;text-decoration:none;font-weight:800;font-size:15px;padding:12px 14px;border-radius:10px}' +
    '.klg-up-a:active{background:#0B2A6F}' +
    '.klg-up-b{display:block;text-align:center;margin-top:7px;color:#10368B;font-weight:800;font-size:13px;text-decoration:underline}' +
    '.klg-remember{font-size:12.5px;color:#6C6F63;margin:0 0 14px}' +
    '.klg-signup{margin:0 0 12px}' +
    '.klg-signup[hidden]{display:none!important}' +
    '.klg-ok{display:inline-block;width:auto;padding:0 26px;min-width:120px;margin:0 auto}' +
    '@media (max-width:420px){.klg-m{padding:22px 16px 18px}.klg-t{font-size:20px}}';

  var refs = null;

  function inject() {
    var st = document.createElement('style');
    st.id = 'klg-style';
    st.textContent = css;
    document.head.appendChild(st);
    var bd = document.createElement('div');
    bd.className = 'klg-bd';
    bd.id = 'klgBackdrop';
    bd.hidden = true;
    bd.innerHTML =
      '<div class="klg-m" role="dialog" aria-modal="true" aria-labelledby="klgTitle">' +
        '<button type="button" class="klg-x" id="klgX" aria-label="Close">×</button>' +
        '<div id="klgMain">' +
          '<span class="klg-badge" id="klgBadge"></span>' +
          '<h2 class="klg-t" id="klgTitle"></h2>' +
          '<p class="klg-sub" id="klgSub"></p>' +
          '<form id="klgForm" novalidate>' +
            '<label class="klg-label" for="klgEmail" id="klgLabel"></label>' +
            '<input class="klg-input" id="klgEmail" name="email" type="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" required>' +
            '<p class="klg-err" id="klgErr" role="alert" hidden></p>' +
            '<button type="submit" class="klg-btn" id="klgBtn"></button>' +
            '<p class="klg-cs" id="klgConsent"></p>' +
          '</form>' +
        '</div>' +
        '<div class="klg-succ" id="klgSucc" hidden>' +
          '<div class="klg-ico">✓</div>' +
          '<h3 id="klgSuccTitle"></h3>' +
          '<p id="klgSuccBody"></p>' +
          '<button type="button" class="klg-btn klg-signup" id="klgSignupBtn" hidden></button>' +
          '<div class="klg-up" id="klgUp" hidden></div>' +
          '<p class="klg-remember" id="klgRemember"></p>' +
          '<button type="button" class="klg-btn klg-ok" id="klgOk"></button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(bd);
    refs = {
      bd: bd, main: document.getElementById('klgMain'), succ: document.getElementById('klgSucc'),
      badge: document.getElementById('klgBadge'), title: document.getElementById('klgTitle'),
      sub: document.getElementById('klgSub'), form: document.getElementById('klgForm'),
      label: document.getElementById('klgLabel'), email: document.getElementById('klgEmail'),
      err: document.getElementById('klgErr'), btn: document.getElementById('klgBtn'),
      consent: document.getElementById('klgConsent'), x: document.getElementById('klgX'),
      succTitle: document.getElementById('klgSuccTitle'), succBody: document.getElementById('klgSuccBody'),
      remember: document.getElementById('klgRemember'), ok: document.getElementById('klgOk'),
      signupBtn: document.getElementById('klgSignupBtn'),
      up: document.getElementById('klgUp')
    };
    refs.x.addEventListener('click', hide);
    refs.ok.addEventListener('click', hide);
    refs.signupBtn.addEventListener('click', function () {
      hide();
      try { if (window.KorenartMember && window.KorenartMember.openModal) window.KorenartMember.openModal('signup', { from: 'free-download' }); } catch (e) {}
    });
    bd.addEventListener('mousedown', function (ev) { if (ev.target === bd) hide(); });
    refs.form.addEventListener('submit', onSubmit);
    refs.email.addEventListener('input', function () {
      if (!refs.err.hidden) { refs.err.hidden = true; refs.email.classList.remove('klg-bad'); }
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && refs && !refs.bd.hidden) hide();
    });
  }

  var pending = null;

  function pickUpsell(stem, lang) {
    var e = UPSELL[stem];
    if (!e) return null;
    var order = [lang, 'en', 'ko', 'ja', 'zh'];
    for (var i = 0; i < order.length; i++) { if (e[order[i]]) return e[order[i]]; }
    for (var k in e) { if (e.hasOwnProperty(k)) return e[k]; }
    return null;
  }

  // 무료판을 받은 자리에서 같은 분야 본품(런칭 특가)으로 바로 넘어가는 블록.
  function renderUpsell(info, lang) {
    if (!refs || !refs.up) return;
    var t = S[lang] || S.ko;
    var u = pickUpsell(info && info.stem, lang);
    if (!u) { refs.up.hidden = true; refs.up.innerHTML = ''; return; }
    var pct = u.d ? ('<em>' + esc(t.upOff.replace('{pct}', u.d)) + '</em>') : '';
    var cat = UPSELL_CAT[info && info.stem] || 'cert';
    var incLine = (UPSELL_INC[cat] && UPSELL_INC[cat][lang]) ? UPSELL_INC[cat][lang] : t.upInc;
    var price = (u.w || u.n) ? ('<div class="klg-up-p">' + (u.w ? '<s>' + esc(u.w) + '</s> ' : '') + (u.n ? '<b>' + esc(u.n) + '</b>' : '') + pct + '</div>') : '';
    refs.up.innerHTML =
      '<div class="klg-up-k">' + esc(t.upKicker) + '</div>' +
      '<div class="klg-up-t">' + esc(u.t) + '</div>' +
      price +
      (u.s ? '<div class="klg-up-s">' + esc(u.s) + '</div>' : '') +
      '<div class="klg-up-i">' + esc(incLine) + '</div>' +
      '<a class="klg-up-a" href="' + esc(u.u) + '" rel="noopener">' + esc(t.upCta) + '</a>' +
      (u.b ? '<a class="klg-up-b" href="' + esc(u.b) + '" target="_blank" rel="noopener">' + esc(t.upBuy) + '</a>' : '');
    refs.up.hidden = false;
  }

  function open(info, href) {
    if (!refs) inject();
    pending = { info: info, href: href };
    var lang = pageLang();
    var t = S[lang] || S.ko;
    refs.badge.textContent = t.badge;
    refs.title.textContent = t.title;
    var nm = info.koName || info.label || info.file;
    // t.sub is our own template (safe <b> tags); only the product name is escaped.
    refs.sub.innerHTML = t.sub.replace('{name}', esc(nm));
    refs.label.textContent = t.label;
    refs.email.placeholder = t.placeholder;
    refs.btn.textContent = t.button;
    refs.consent.textContent = t.consent;
    refs.x.setAttribute('aria-label', t.close);
    refs.err.hidden = true;
    refs.email.classList.remove('klg-bad');
    refs.email.value = '';
    refs.main.hidden = false;
    refs.succ.hidden = true;
    refs.up.hidden = true;
    if (refs.signupBtn) refs.signupBtn.hidden = true;
    refs.bd.hidden = false;
    document.body.style.overflow = 'hidden';
    setTimeout(function () { try { refs.email.focus(); } catch (e) {} }, 30);
  }

  function hide() {
    if (!refs) return;
    refs.bd.hidden = true;
    document.body.style.overflow = '';
    pending = null;
  }

  function startDownload(href) {
    var a = document.createElement('a');
    a.href = href;
    a.download = '';
    a.rel = 'noopener';
    a.style.display = 'none';
    /* 2026-12-20 — 아래 document 클릭 가로채기가 이 '자동 다운로드' 링크를 다시 가로채 startDownload 가
       무한 재귀하던 버그 수정(Maximum call stack size exceeded). 이 표시가 붙은 링크는 가로채지 않는다. */
    a.setAttribute('data-klg-auto', '1');
    document.body.appendChild(a);
    try { a.click(); } catch (e) {}
    setTimeout(function () { if (a.parentNode) a.parentNode.removeChild(a); }, 2000);
  }

  function onSubmit(ev) {
    if (ev && ev.preventDefault) ev.preventDefault();
    if (!pending) return;
    var lang = pageLang();
    var t = S[lang] || S.ko;
    var email = (refs.email.value || '').trim();
    if (!isEmail(email)) {
      refs.err.textContent = t.invalid;
      refs.err.hidden = false;
      refs.email.classList.add('klg-bad');
      try { refs.email.focus(); } catch (e) {}
      return;
    }
    var info = pending.info;
    var href = pending.href;
    saveLead(email);
    // 1) start the ZIP download right away (must be inside the click/submit gesture)
    startDownload(href);
    // 2) register the email ONLY through the Worker member API (signup → welcome mail + 1 free book credit + auto login).
    //    The legacy Google Form (old Apps Script auto-reply with 40% partner wording) is never called.
    try {
      registerLeadViaWorker(email, lang, info);
    } catch (e) {}
    // 3) success state
    refs.main.hidden = true;
    refs.succ.hidden = false;
    refs.succTitle.textContent = t.successTitle;
    refs.succBody.innerHTML = t.successBody;
    if (refs.signupBtn) refs.signupBtn.hidden = true;
    renderUpsell(info, lang);
    refs.remember.textContent = t.remember;
    refs.ok.textContent = t.ok;
    try { refs.ok.focus(); } catch (e) {}
  }

  function memberLoggedIn() {
    try {
      return !!(window.KorenartMember && typeof window.KorenartMember.getState === 'function' && window.KorenartMember.getState().loggedIn);
    } catch (e) { return false; }
  }

  /* 2026-12-20 07:18 — 구 Google Form 전송을 Worker 회원 API 로만 교체 */
  function workerApiUrl() {
    var u = '';
    try { u = String(window.KORENART_MEMBER_API_URL || '').trim(); } catch (e) {}
    return u || WORKER_API_FALLBACK;
  }
  function workerPost(action, payload) {
    var body = payload || {};
    body.action = action;
    return fetch(workerApiUrl(), {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(body)
    }).then(function (r) {
      return r.text().then(function (t) {
        var j = null;
        try { j = JSON.parse(t); } catch (e) {}
        if (j && j.ok === true) return j.data || {};
        throw (j && j.error) || { code: 'SERVER_ERROR' };
      });
    });
  }
  /* Worker 는 관심사를 5개 분류(money·estate·exam·ai·living)로 저장한다 — member-data.js interest_map 과 동일하게 매핑 */
  function leadInterest(info) {
    var it = (info && info.interest) || 'kit';
    var map = {};
    try { map = (window.KORENART_MEMBER_DATA && window.KORENART_MEMBER_DATA.interest_map) || {}; } catch (e) {}
    var lk = map[it] || it;
    if (lk === 'tale' || lk === 'book') lk = 'living';
    if (lk === 'kit') lk = 'ai';
    var ok = ['money', 'estate', 'exam', 'ai', 'living'];
    return ok.indexOf(lk) >= 0 ? lk : 'living';
  }
  function storedRefCode() {
    try {
      var raw = window.localStorage.getItem(REF_KEY);
      if (!raw) return '';
      var o = JSON.parse(raw);
      if (o && o.code) return String(o.code).toUpperCase();
    } catch (e) {}
    return '';
  }
  function registerLeadViaWorker(email, lang, info) {
    var payload = {
      email: email, lang: lang,
      consent_privacy: true, consent_newsletter: true,
      interests: [leadInterest(info)],
      consent_version: CONSENT_VERSION
    };
    var ref = storedRefCode();
    if (ref) payload.referred_by = ref;
    return workerPost('signup', payload).then(function (data) {
      if (data && data.token) {
        try {
          if (window.KorenartMember && typeof window.KorenartMember.setSession === 'function') window.KorenartMember.setSession(data.token, data.member);
          if (window.KorenartMember && typeof window.KorenartMember.refreshAll === 'function') window.KorenartMember.refreshAll();
          if (window.KorenartPin6 && window.KorenartPin6.promptSetPin) window.KorenartPin6.promptSetPin(data.token,lang);
        } catch (e) {}
      }
      return { ok: true, created: true };
    }).catch(function (err) {
      if (err && err.code === 'EMAIL_EXISTS') {
        if (window.KorenartPin6 && window.KorenartPin6.openPad) window.KorenartPin6.openPad({mode:'login',email:email,lang:lang}); else if (window.KORENART_MASTER_FRAME) window.KORENART_MASTER_FRAME.openAuth('login',{email:email});
        return {ok:true,created:false,existing:true};
      }
      return { ok: false, code: (err && err.code) || 'ERROR' };
    });
  }

  /* 이미 이메일을 낸 브라우저(저장된 lead) — 이메일을 다시 입력하지 않아도 다운로드가 시작되고 팝업이 뜬다.
     2026-12-20 06:18~06:19 — 이 순간에는 메일을 보내지 않았으므로 '보냈습니다/메일함' 문구를 금지한다.
     · 회원 로그인 상태: '회원 이메일로도 보내드렸습니다' 안내
     · 비로그인: '다운로드가 시작되었습니다! 이메일 등록·로그인하면 링크도 보내드리고 무료 열람권 1장' + [📩 이메일 무료 등록 · 로그인하기] 버튼 */
  function showKnown(info) {
    if (!refs) inject();
    var lang = pageLang();
    var t = S[lang] || S.ko;
    var logged = memberLoggedIn();
    refs.main.hidden = true;
    refs.succ.hidden = false;
    refs.succTitle.textContent = t.successTitle;
    refs.succBody.innerHTML = logged ? t.successBodyMember : t.successBodyGuest;
    if (refs.signupBtn) {
      refs.signupBtn.hidden = logged;
      refs.signupBtn.textContent = t.signupBtn;
    }
    renderUpsell(info, lang);
    refs.remember.textContent = logged ? '' : t.remember;
    refs.ok.textContent = t.ok;
    refs.bd.hidden = false;
    document.body.style.overflow = 'hidden';
    try { refs.ok.focus(); } catch (e) {}
  }

  document.addEventListener('click', function (ev) {
    var el = ev.target;
    var a = null;
    while (el && el !== document && el.nodeType === 1) {
      if (el.tagName === 'A') { a = el; break; }
      el = el.parentNode;
    }
    if (!a || !isZipLink(a)) return;
    if (a.getAttribute && a.getAttribute('data-klg-auto') === '1') return;   /* 내부 자동 다운로드 링크 — 재진입 금지 */
    var known = storedLead();
    ev.preventDefault();
    /* 2026-12-20 07:18 — 이미 로그인한 회원은 storedLead 가 없어도 이메일 입력 모달을 다시 띄우지 않는다 */
    if (known || memberLoggedIn()) {
      // 이미 이메일을 낸 브라우저이거나 로그인한 회원: 폼 없이 바로 내려받고, 같은 자리에서 안내를 보여 준다.
      var kHref = a.href || a.getAttribute('href');
      startDownload(kHref);
      var kInfo = zipInfo(a.getAttribute('href') || kHref, a);
      showKnown(kInfo);
      return;
    }
    ev.stopPropagation();
    var href = a.href || a.getAttribute('href');
    open(zipInfo(a.getAttribute('href') || href, a), href);
  }, true);
})();
