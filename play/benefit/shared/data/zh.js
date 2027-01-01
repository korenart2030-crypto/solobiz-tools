/* 隱藏補助與退稅 30 秒自我檢查 — zh（台灣） */
window.BENEFIT_DATA = {
  lang: 'zh',
  htmlTitle: '30秒免費查隱藏補助與退稅（免填個資）| KORENART',
  htmlDesc: '不用填姓名、電話、帳號。按四個大按鈕，就能整理出你可能漏掉的稅務扣除額、租金補貼、育兒、長照與能源補助候選，並附官方查詢入口。這是免費檢查清單，不是補助保證。',
  ui: {
    skipLink: '跳到主要內容',
    brandTag: '生活補助檢查',
    badge: '🔒 個資輸入 0 · 30 秒免費',
    h1a: '藏在身邊的補助與退稅，',
    h1b: '30 秒就能查出',
    lead: '不問姓名、電話，也不要帳號。按四個大按鈕，就把符合你條件的制度與官方查詢入口整理成一頁。',
    chip1: '免填姓名、電話、帳號',
    chip2: '依政府與官方制度整理',
    chip3: '不是貸款仲介',
    cta: '開始 30 秒免費檢查',
    ctaHint: '按 4 次 · 免註冊 · 免登入',

    stepWord: 'STEP',
    stepNames: ['年齡', '家戶', '居住·工作', '易漏項目'],
    stepTitles: [
      '請問你的年齡層？',
      '家戶組成比較接近哪一種？',
      '居住與工作狀況比較接近哪一種？',
      '請選出容易漏掉、你有的項目'
    ],
    stepSubs: [
      '按一個就自動進入下一題。',
      '依現在一起住的人來選一個。',
      '依住家和工作，選最接近的一項。',
      '適用的都請選。若都沒有，按下面的「都不適用」也可以。'
    ],
    prev: '← 上一題',
    nextResult: '看我的結果',
    skipChecks: '都不適用 · 直接看結果',
    wzHint: '你按的內容不會被儲存或傳送，請放心。',

    resultBadge: '檢查完成 · 個資輸入 0',
    resultTitle: '依你的條件整理出的確認清單',
    profileAria: '你選的條件',
    missedLabel: '可能漏掉的補助與退稅項目',
    missedUnit: '項',
    missedSub: '供核對官方條件的候選 · 不是補助保證',
    top3Title: '最該先確認的 TOP 3',
    top3Sub: '依最容易漏掉的程度排序。請再到官方網站用你的資料確認一次。',
    noMatch: '目前條件沒有直接重疊的制度。可以到下方的官方整合入口再查一次。',
    urgencyHigh: '優先確認：高',
    urgencyMid: '值得確認',
    urgencyLow: '有空再確認',
    whyTitle: '為何符合你的條件',
    critTitle: '官方條件檢查',
    officialLink: '到官方網站確認',

    gaugeTitle: '各類別需要確認的程度',
    gaugeSub: '和你的條件重疊的制度越多，長條就越高。',
    gaugeCountTpl: '{n} 項',
    gaugeZero: '0 項',
    gaugeAria: '各類別確認程度圖',

    stepsTitle: '今天就能做的 3 個步驟',
    stepsSub: '按一下只會打勾。照著順序做，今天就能確認完。',
    steps3: [
      '{p} — 到官方網站用你的條件試算是否符合',
      '先備好近一年的扣繳憑單、醫療收據、租約等證明文件',
      '{p} — 確認能不能線上申請或補辦追溯'
    ],
    stepLink: '官方網站',

    adLabel: 'AD',
    adSlotText: '廣告版位 — AdSense 審核通過後會顯示在這裡。',
    spiderLabel: '免費推薦服務',
    spiderTitle: '延伸看這些免費內容',
    spiderSub: '下面三項是營運者推薦的其他免費服務，與檢查結果分開的推薦區塊。',
    spiderRank: '推薦 {n}',
    spiderGo: '去看看',

    allTitle: '符合條件的制度完整清單',
    allSub: '按制度名稱會打開官方網站。所得與財產標準請務必以各機關公告為準。',

    emailTitle: '用電子郵件收到符合你條件的新補助與退稅公告',
    emailSub: '中央或地方有新公告時，只挑你選的條件符合的寄給你。',
    emailLabel: '電子郵件',
    emailPlaceholder: 'you@example.com',
    consentLabel: '（必填）我同意收到補助與退稅公告電子郵件，隨時可以一鍵取消訂閱。',
    emailBtn: '免費訂閱公告',
    emailSending: '正在送出…',
    emailSuccess: '已收到你的訂閱！',
    emailSuccessSub: '下次有新公告時，只寄符合你條件的內容。每封信都有取消訂閱連結。',
    emailError: '目前無法送出。請稍後再試一次。',
    emailInvalid: '請再確認電子郵件格式。',
    consentRequired: '請勾選同意收取電子郵件。',
    emailFine: '電子郵件與所選條件（年齡層、家戶、居住、勾選項目 — 不含姓名、電話、帳戶等個人資料）只用來寄送符合條件的公告，從同意日起保留到取消訂閱或要求刪除為止，可隨時透過退訂連結撤回。隱私權政策：/privacy.html',

    discTitle: '請先讀一下。',
    discBody: '本檢查是用你選的四項條件，整理官方制度候選的免費資訊工具。是否符合與金額多少，須以主管機關官方審核為準。本工具不保證補助，也不是貸款仲介，不收集姓名、電話、身分證字號或銀行帳號。',

    coverageTitle: '本檢查會看的官方制度',
    coverageSub: '以下都是政府或公共機關辦理的制度，只有符合你條件的才會出現在結果畫面。',
    coverageNote: '金額與標準依 2027 年 1 月官方資訊整理，供參考，每年可能調整。',
    portalTitle: '官方整合查詢入口',
    portalSub: '不知道從哪裡查起？可以到這裡一次查自己的條件。',
    footer1: 'KORENART · 把官方制度整理成白話的免費生活指南。',
    footer2: '本頁不是政府機關官網，與政府機關沒有合作或代理關係。',
    footerPrivacy: '隱私權政策',
    toTopAria: '回到最上方',

    restart: '重新檢查',
    ctaAgain: '改條件再檢查一次',

    ageOptions: [
      { id: 'under30', icon: '🎒', label: '29 歲以下', sub: '19～29 歲' },
      { id: '30s', icon: '💼', label: '30～39 歲', sub: '30 代' },
      { id: '40s', icon: '📈', label: '40～49 歲', sub: '40 代' },
      { id: '50s', icon: '🏡', label: '50～59 歲', sub: '50 代' },
      { id: '60s', icon: '🧓', label: '60～69 歲', sub: '60 代' },
      { id: '70plus', icon: '👴', label: '70 歲以上', sub: '70＋' }
    ],
    houseOptions: [
      { id: 'single', icon: '👤', label: '單人家庭', sub: '自己一個人住' },
      { id: 'couple', icon: '👫', label: '夫妻', sub: '沒有子女' },
      { id: 'family', icon: '👨‍👩‍👧', label: '夫妻＋子女', sub: '未成年或就學子女' },
      { id: 'singleparent', icon: '🧑‍👧', label: '單親·隔代·其他', sub: '其他家庭型態' }
    ],
    situOptions: [
      { id: 'owner', icon: '🏠', label: '自有住宅 · 上班族', sub: '住自己的房子＋薪資' },
      { id: 'rent', icon: '🔑', label: '租屋 · 上班族', sub: '租房子＋薪資' },
      { id: 'biz', icon: '🧑‍💼', label: '自營業者 · 自由工作者', sub: '創業、接案、副業' },
      { id: 'retired', icon: '🪑', label: '退休 · 沒有工作', sub: '含領年金、待業' }
    ],
    checkOptions: [
      { id: 'medical', icon: '🏥', label: '近一年看診、牙科、眼鏡花費較多' },
      { id: 'child', icon: '🎒', label: '有子女或孫子女的托育、教育、照顧支出' },
      { id: 'energy', icon: '🔥', label: '電費、瓦斯、冷氣暖氣費用壓力大' },
      { id: 'rent', icon: '🧾', label: '房租或住屋費用壓力大' },
      { id: 'work_change', icon: '📉', label: '最近離職、換工作、失業或收入減少' },
      { id: 'side', icon: '💻', label: '有副業、接案或打工收入' },
      { id: 'finance', icon: '🏦', label: '有繳勞退自提、保險、捐款或學貸' },
      { id: 'family_event', icon: '💍', label: '最近結婚、生育或家中長輩需要照顧' },
      { id: 'care', icon: '🤝', label: '家中有身心障礙或需要長期照顧的成員' },
      { id: 'local', icon: '📢', label: '常沒收到地方政府補助或退稅通知' }
    ]
  },

  cats: {
    tax: { name: '稅務·退稅', icon: '🧾' },
    housing: { name: '居住·能源', icon: '🏠' },
    family: { name: '家庭·育兒', icon: '👨‍👩‍👧' },
    work: { name: '工作·創業', icon: '💼' },
    health: { name: '健康·長照·退休', icon: '🩺' }
  },

  portal: { name: '我的E政府', url: 'https://www.gov.tw/' },

  spider: [
    {
      title: '台灣勞保·ETF股利·綜所稅 15分鐘省稅健檢清單',
      desc: '勞保勞退、ETF 股利、115 年度綜合所得稅與固定費共 25 項漏財檢查，附離線省稅計算機。',
      url: 'https://korenart.kr/store/p/zh/quick-save-099-zh.html'
    },
    {
      title: 'KORENART PLAY 免費遊戲與益智',
      desc: '數獨、記憶力、心算等腦力遊戲，免註冊 100% 免費。',
      url: 'https://korenart.kr/play/zh/'
    },
    {
      title: '免費八字命理·算命 — 今日運勢·2027 流年',
      desc: '輸入出生年月日時，免費排出八字命盤，解讀今日、2026、2027 與一生運勢。',
      url: 'https://korenart.kr/play/fortune/zh/'
    }
  ],

  programs: [
    {
      id: 'tax-refund', cat: 'tax',
      name: '綜合所得稅退稅與稅額試算',
      amount: '多繳的稅會退還 · 3 年內可補申報',
      desc: '每年 5 月申報綜合所得稅，漏列扣除額就可能多繳。用財政部稅額試算或手機報稅，就能確認可退多少。',
      crit: '申報期間 5/1～5/31 · 手機報稅或稅額試算確認 · 準備退稅帳戶',
      url: 'https://www.etax.nat.gov.tw/',
      checks: ['work_change', 'finance', 'local'], weight: 4
    },
    {
      id: 'deductions', cat: 'tax',
      name: '列舉扣除額與特別扣除額',
      amount: '醫療費、房租、幼兒學前、長照扣除，可省數千到數萬元',
      desc: '醫療及生育費、保險費、房租支出、幼兒學前與長期照顧特別扣除額，沒申報就不會自動幫你扣。',
      crit: '列舉扣除需檢附單據 · 特別扣除額依各項條件 · 財政部稅務入口網查詢',
      url: 'https://www.etax.nat.gov.tw/',
      checks: ['medical', 'rent', 'child', 'care', 'finance'], weight: 4
    },
    {
      id: 'rent-subsidy', cat: 'housing',
      name: '300 億元中央擴大租金補貼',
      amount: '每月最高 2,000～8,000 元，單身青年、新婚、育兒家庭加碼',
      desc: '年滿 18 歲、家庭成員都沒有自有住宅且所得低於標準，就能申請租金補貼；單身青年、新婚與育兒家庭還有加碼倍數。2027 年度自 1 月 1 日起受理、計畫 74 萬戶，承租房屋須為合法房屋並符合最低居住面積規範。',
      crit: '家庭成員均無自有房屋 · 平均每人每月所得低於最低生活費 3 倍（新婚／育兒 3.5 倍）· 申請期間 2027/1/1～12/31 · 國土管理署線上申請',
      url: 'https://www.nlma.gov.tw/',
      situ: ['rent', 'biz', 'retired'], checks: ['rent'], weight: 5
    },
    {
      id: 'housing-loan-subsidy', cat: 'housing',
      name: '自購住宅貸款利息補貼',
      amount: '房貸利息補貼（優惠利率、最長 20 年）',
      desc: '第一次買房的家庭，政府補貼部分房貸利息，減輕每月負擔。每年有申辦期間。',
      crit: '家庭年所得與貸款額度限制 · 無自有住宅 · 國土管理署',
      url: 'https://www.nlma.gov.tw/',
      situ: ['owner'], ages: ['30s', '40s', '50s'], checks: ['finance'], weight: 2
    },
    {
      id: 'energy-rebate', cat: 'housing',
      name: '節能家電貨物稅減徵',
      amount: '冷氣、冰箱、熱水器等每台最高減徵 2,000 元',
      desc: '購買能源效率一、二級的節能家電，可向財政部申請貨物稅減徵；部分縣市與低收入戶另有加碼補助。',
      crit: '節能標章一、二級 · 購買日起 6 個月內申請 · 財政部稅務入口網',
      url: 'https://www.etax.nat.gov.tw/',
      checks: ['energy'], require: ['energy'], weight: 3
    },
    {
      id: 'childcare-allowance', cat: 'family',
      name: '育兒津貼（0～2 歲）',
      amount: '第 1 胎每月 5,000 元 · 第 2 胎 6,000 元 · 第 3 胎以上 7,000 元',
      desc: '沒有送公共化托育、自己帶或送私立托育的 0～2 歲幼兒，可以領育兒津貼；2～6 歲另有就學補助方案。2027 年另規劃 0～18 歲成長津貼（未滿 6 歲每月 5,000 元；6～18 歲每月 2,500 元現金＋2,500 元專戶），上路時程視立法院預算審議而定。',
      crit: '未滿 2 歲（或依 2～6 歲方案）· 向兒童戶籍地公所申請 · 已取消排富',
      url: 'https://www.mohw.gov.tw/',
      house: ['family', 'singleparent'], checks: ['child', 'family_event'], require: ['child', 'family_event'], weight: 5
    },
    {
      id: 'childcare-subsidy', cat: 'family',
      name: '托育補助與就學補助',
      amount: '公托每月補助最高 7,000 元 · 準公共最高 13,000 元',
      desc: '0～6 歲送托公共、準公共托育或就讀平價幼兒園，政府直接補助部分月費；低收、中低收再加碼。',
      crit: '依兒童年齡與送托機構類別 · 教育部／衛福部方案 · 向地方政府申請',
      url: 'https://www.mohw.gov.tw/',
      house: ['family', 'singleparent'], checks: ['child'], require: ['child'], weight: 4
    },
    {
      id: 'parental-leave', cat: 'work',
      name: '育嬰留職停薪津貼',
      amount: '平均月投保薪資 80% · 2027 年起「6+3」新制：雙親各領滿 6 個月可再各領 3 個月，合計最長 18 個月',
      desc: '爸爸媽媽請育嬰假照顧 3 歲以下孩子時，勞保局按月發給津貼。很多人不知道爸爸也能申請。',
      crit: '參加勞保滿 6 個月、子女未滿 9 歲（2027 年起放寬；2026 年為滿 1 年、未滿 3 歲）· 向勞保局申請',
      url: 'https://www.bli.gov.tw/',
      house: ['family', 'singleparent'], checks: ['family_event', 'child'], require: ['family_event', 'child'], weight: 4
    },
    {
      id: 'labor-unemployment', cat: 'work',
      name: '失業給付與職訓生活津貼',
      amount: '平均月投保薪資 60% · 最長 6 個月（45 歲以上或身障最長 9 個月）',
      desc: '非自願離職後，還在找工作期間可向勞保局申請失業給付，參加職訓也可領生活津貼。',
      crit: '就業保險年資滿 1 年 · 非自願離職 · 離職後 2 年內至就業服務處辦理',
      url: 'https://www.bli.gov.tw/',
      situ: ['owner', 'rent', 'biz'], checks: ['work_change'], require: ['work_change'], weight: 5
    },
    {
      id: 'labor-pension-voluntary', cat: 'work',
      name: '勞退自願提繳 6% 節稅',
      amount: '自願提繳金額全額從當年度所得總額扣除',
      desc: '在雇主提繳 6% 之外，勞工可再自願提繳最多 6%，退休多一筆，當年報稅還能全額扣除；要主動向雇主申請才會做。',
      crit: '適用勞退新制勞工 · 向雇主提出書面申請 · 勞保局查詢提繳紀錄',
      url: 'https://www.bli.gov.tw/',
      situ: ['owner', 'rent'], checks: ['finance'], weight: 3
    },
    {
      id: 'sme-support', cat: 'work',
      name: '中小企業與青年創業補助',
      amount: '創業補助、利息補貼、數位與節能轉型（依方案）',
      desc: '經濟部與地方政府提供青年創業補助、中小企業數位轉型與節能補助，年底年初常是申請旺季。',
      crit: '公司或商號登記 · 依各計畫規定 · 經濟部中小及新創企業署',
      url: 'https://www.sme.gov.tw/',
      situ: ['biz'], checks: ['work_change', 'energy', 'local'], weight: 3
    },
    {
      id: 'long-term-care', cat: 'health',
      name: '長照 2.0 服務與補助',
      amount: '照顧及專業服務每月 10,020～36,180 元額度 · 輔具與無障礙改善最高 4～6 萬元',
      desc: '65 歲以上失能者、55 歲以上原住民、失智症患者可申請長照；打 1966 專線，到府評估後就能用。',
      crit: '長照需要等級 2 級以上 · 65 歲以上或其他法定對象 · 撥打 1966 或各地長照中心',
      url: 'https://1966.gov.tw/',
      ages: ['50s', '60s', '70plus'], checks: ['care', 'medical'], weight: 5
    },
    {
      id: 'disability-allowance', cat: 'health',
      name: '身心障礙者生活補助與輔具補助',
      amount: '每月生活補助依低收入戶等別 5,000～11,713 元（2026 年 7 月起調增）· 另有輔具補助',
      desc: '領有身心障礙證明者，可依家庭經濟狀況申請生活補助、照顧津貼與輔具補助。',
      crit: '身心障礙證明 · 家戶所得標準 · 戶籍地公所申請',
      url: 'https://www.mohw.gov.tw/',
      checks: ['care'], require: ['care'], weight: 4
    },
    {
      id: 'national-pension', cat: 'health',
      name: '國民年金老年年金',
      amount: '老年年金 A 式基本數每月 5,000 元（2026 年 7 月起調增，2027 年續發）· 依年資加計',
      desc: '25 歲以上、未參加勞保等社會保險者會自動納保。年滿 65 歲且曾有國保年資，就能按月請領。',
      crit: '年滿 65 歲 · 有國保年資 · 排富門檻：不動產 1,025 萬元、所得 60 萬元 · 勞保局申請',
      url: 'https://www.bli.gov.tw/',
      ages: ['60s', '70plus'], checks: ['local', 'finance'], weight: 4
    },
    {
      id: 'nhi-subsidy', cat: 'health',
      name: '健保費補助與就醫減免',
      amount: '健保費全額或部分補助 · 部分負擔減免',
      desc: '低收入戶、中低收入戶、65 歲以上長者、身心障礙者符合資格可減免健保費，就醫也能降低部分負擔。',
      crit: '各縣市資格不同 · 健保署與地方政府社會局 · 主動申請或由公所造冊',
      url: 'https://www.nhi.gov.tw/',
      checks: ['medical', 'care'], require: ['medical', 'care'], weight: 3
    }
  ]
};
