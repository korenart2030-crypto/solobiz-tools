/* KORENART PRESS — 7개국 네이티브 서점 계층형 분류(catnav.js) — 2026-12-23 전면 개편
   7개국(ko·en·ja·zh·de·fr·es) 현지식 「대분류 → 중분류 → 소분류」 전체 뼈대를 미리 갖추고,
   690 슬러그(ko 189 · en 137 · ja 130 · zh 126 · de/fr/es 각 36)를 "top/mid/sub" 경로로 100% 매핑한다.
   - 전체(맨 위) → sticky 바에 대분류 칩
   - 대분류 안 → ← 전체 + 중분류 칩 (0권인 칩은 숨김)
   - 중분류 안(살아있는 소분류가 있을 때) → ← 상위 + 소분류 칩
   - 더보기(접기/펼치기) 라벨도 현재 단계에 맞춰 '대분류/중분류/소분류 더보기'로 바뀐다.
   - store/{ko,en,ja,zh,de,fr,es}/index.html 의 #maintabs / #catalogGrid / #msearch 를 제어한다:
     탭 필터·카운트 자동 계산 · 검색 · 웹툰 장르 바 · '전체' 분류별 쇼케이스(최대 12장) · 해시(#cert·#biz…) · 모바일 접힘
   - 카드의 분류는 href 의 /p/<lang>/<slug>.html 슬러그로만 판정한다(data-tabs 호환 fallback 유지).
   - 현지 오리지널이 아닌 카드(체험판·무료 도구, data-trial)는 'free' 로 묶는다.
*/
(function () {
  "use strict";

  /* 7개국 현지식 대분류→중분류→소분류 뼈대: {order, labels, tree:{top:[[midId,midLabel,[[subId,subLabel]...]]...]}} */
  var TAX = {"ko":{"order":["cert","study","lang","money","ai","webtoon","life","game","fairy","free","passes"],"labels":{"cert":"🎓 자격증·공무원","study":"📚 수능·입시·학업","lang":"🎧 어학·취업","money":"📘 돈·세금·재테크","ai":"🛠 실무 AI·키트","webtoon":"📱 웹툰","life":"🐾 생활·건강","game":"🎮 게임 쉽게 배우기","fairy":"🧒 명작 동화·오디오북","free":"🎁 무료","passes":"💎 구독"},"tree":{"cert":[["g9","9급 공무원",[["common","공통"],["admin","행정직"],["tech","기술직"],["police","소방·경찰"]]],["g7","7급 공무원",[["admin","행정직"],["tech","기술직"]]],["it","IT·데이터",[["info","정보처리·정보보안"],["office","컴퓨터활용능력"],["data","SQLD·ADSP"]]],["realty","부동산·세무·회계",[["realtor","공인중개사"],["taxacct","전산회계·세무"],["housing","주택관리사"]]],["techcert","국가기술·기능사",[["elec","전기·전자"],["safety","안전·위험물"],["cook","조리·제과"],["heavy","운전·중장비"]]],["care","보건·복지",[["nurse","간호·의료"],["welfare","요양·사회복지"],["counsel","직업상담"]]],["driver","운전·면허",[["car","1종·2종"],["rider","이륜·원동기"],["large","대형·버스·화물"],["heavy","지게차·건설기계"]]],["khistory","한국사·공인자격",[["kh","한국사능력검정"],["civil","공인민간"]]]],"study":[["csat","수능",[["math","수학"],["korean","국어"],["english","영어"],["history","한국사·탐구"]]],["school","내신·학교",[["elementary","초등 학습"],["middle","중등"],["high","고등·내신"],["habit","학습 습관"]]],["college","대학·전공",[["humanities","인문·사회"],["stem","이공·공학"],["business","경상·상경"],["grad","대학원·자격"]]],["tools","학업·스터디 도구",[["planner","복습 플래너"],["focus","시간관리"]]]],"lang":[["english","영어·TOEIC",[["toeic","TOEIC"],["english-exam","편입·내신"],["english-conv","회화·문법"]]],["jpcn","일본어·중국어",[["jlpt","JLPT"],["hsk","HSK·중국어"]]],["conv","회화·여행 외국어",[["phrase","4개국어 회화"],["vocab","단어장"],["travel","여행 회화"]]],["career","취업·커리어",[["ncs","NCS"],["interview","면접·연봉"],["reset","커리어·이직"],["resume","이력서·자소서"]]]],"money":[["tax","세금·절세",[["yearend","연말정산·종소세"],["pension","연금·ISA"],["inherit","상속·증여"],["check","절세 점검"],["vat","부가세·사업세"]]],["invest","재테크·투자",[["etf","ETF·배당"],["stock","주식·차트"],["crypto","기타 투자"]]],["realestate","부동산·임대차",[["jeonse","전세·임대차"],["auction","법원경매"],["buy","매매·청약"]]],["loan","대출·신용",[["refinance","대출·대환"],["credit","신용점수"]]],["budget","가계·예산",[["salary","월급 관리"],["leak","고정비·누수"],["finance","가계부·재무"]]],["law","생활법률",[["demand","내용증명·소송"],["contract","계약서·견적"],["consumer","소비자·협상"],["accident","교통·사고"]]]],"ai":[["aiwork","AI·업무자동화",[["prompt","AI 프롬프트"],["workflow","AI·업무 자동화"],["aiwriting","AI 글쓰기"],["sheets","엑셀·시트"]]],["biz","비즈니스·영업",[["writing","비즈니스 글쓰기"],["sales","가격·영업 심리"],["start","창업·첫해"],["mind","커뮤니케이션"]]],["ops","사업 운영 키트",[["calc","원가·손익 계산"],["client","고객·프로젝트"],["ecom","셀러·이커머스"],["hr","인사·급여·근태"],["taxkit","세금·경비"],["contractkit","계약·증빙"],["startupkit","창업·손익"],["class","강의·코칭"]]],["marketing","마케팅·콘텐츠",[["sns","SNS·숏폼"],["video","영상·유튜브"],["seo","블로그·SEO"],["creator","크리에이터"],["photo","상품 사진"]]],["productivity","생산성·문서",[["goal","목표·집중"],["meeting","회의·일정"]]]],"webtoon":[],"life":[["health","건강",[["metabolic","혈당·혈압"],["checkup","검진·검사"],["fatigue","피로·수면"],["fitness","운동·체형"],["insurance","병원비·실손"]]],["food","요리·레시피",[["korean","한식"],["chinese","중식"],["western","양식"],["world","세계 요리"],["meal","밀프렙·베이킹"]]],["self","관계·자기계발",[["relation","관계·대화"],["boundary","심리 방어"],["focus","시간·집중"]]],["care","시니어·육아",[["senior","시니어·간병"],["parenting","육아·자녀"]]],["home","주거·인테리어",[["interior","인테리어"],["moving","이사"],["plant","반려식물"]]],["pet","반려동물",[["dogcat","반려견·고양이"],["etc","기타 소동물"]]],["car","자동차",[["buy","중고차"],["maintain","유지비·정비"]]],["travel","여행·레저",[["japan","일본"],["thailand","태국"],["camp","캠핑·차박"],["planner","여행 플래너"],["golf","골프"]]],["event","모임·행사",[["meeting","모임·대화"],["wedding","결혼·행사"]]],["hobby","취미·음악",[["music","악기·보컬"],["etc","기타 취미"]]]],"game":[["traditional","전통 게임",[["gostop","고스톱·맞고"],["yut","윷놀이"],["janggi","장기"],["baduk","바둑"]]],["poker","카드·포커",[["holdem","텍사스 홀덤"],["etc","기타 카드"]]],["mind","마인드스포츠",[["chess","체스"],["etc","기타 두뇌 게임"]]]],"fairy":[],"free":[]}},"en":{"order":["cert","study","lang","money","legal","ai","webtoon","life","game","fairy","free","passes"],"labels":{"cert":"🎓 Certifications & Exams","study":"📚 College & Test Prep","money":"📘 Money, Taxes & Investing","legal":"⚖️ Legal & Real Estate","ai":"🛠 AI & Career Tools","webtoon":"📱 Comics","life":"🐾 Health & Living","game":"🎮 Game Guides","fairy":"🎧 Audio Tales","free":"🎁 Free","passes":"💎 Passes","lang":"🗣 Languages & Conversation"},"tree":{"cert":[["cloud","Cloud & IT",[["aws","AWS"],["azure","Azure"],["comptia","CompTIA"],["cyber","Cybersecurity"],["devops","DevOps & Cloud"]]],["finance","Finance & Legal",[["cpa","CPA"],["cfa","CFA"],["sie","FINRA SIE"],["law","Law / LSAT"]]],["health","Healthcare",[["nursing","Nursing (NCLEX)"],["cna","CNA"],["allied","Allied Health"]]],["realestate","Real Estate",[["salesperson","License Exam"],["appraisal","Appraisal"],["mortgage","Mortgage"]]],["trades","Trades",[["electric","Electrical"],["hvac","HVAC"],["plumbing","Plumbing"],["welding","Welding"]]],["business","Business & Management",[["pmp","PMP"],["shrm","HR / SHRM"],["supply","Supply Chain"]]],["language","Language Exams",[["topik","Korean TOPIK"],["jlpt","JLPT"],["toefl","TOEFL / IELTS"],["english","English"]]]],"study":[["sat","SAT / ACT",[["math","SAT Math"],["rw","SAT R&W"],["act","ACT"]]],["ap","AP",[["calc","AP Calculus"],["bio","AP Biology"],["history","AP History"],["econ","AP Economics"]]],["major","Major",[["stem","STEM"],["business","Business"],["humanities","Humanities"],["prelaw","Pre-Law"],["premed","Pre-Med"]]],["grad","Grad School",[["gre","GRE / GMAT"],["mcat","MCAT"],["lsat","LSAT"]]],["school","Study Skills",[["habit","Study Habits"],["planner","Study Planner"]]]],"money":[["tax","Taxes & Tax Planning",[["freelancer","Freelancer 1099"],["side","Side Income"],["income","Income Tax & Deductions"],["state","State Tax"]]],["invest","Investing & Retirement",[["stocks","Stocks & Charts"],["etf","ETF & Dividends"],["retirement","401(k) & IRA"]]],["budget","Budgeting & Saving",[["salary","Salary Plan"],["leaks","Money Leaks"],["finance","Finance Tools"]]],["business","Business Finance",[["calc","Rate & Cost"],["bookkeeping","Bookkeeping"]]]],"legal":[["realestate","Real Estate",[["buyrent","Buy vs Rent"],["mortgage","Mortgage & Credit"],["foreclosure","Foreclosure"],["lease","Lease & Tenant"]]],["contracts","Contracts & Claims",[["contract","Contract Shield"],["smallclaims","Small Claims"],["invoice","Invoicing & Debt"]]],["daily","Everyday Law",[["consumer","Consumer"],["estate","Estate"],["employment","Employment"]]]],"ai":[["aiwork","AI & Automation",[["prompt","Prompting"],["workflow","AI Workflow"],["aiwriting","AI Writing"],["sheets","Excel & Sheets"]]],["biz","Business & Sales",[["writing","Business Writing"],["sales","Sales"],["start","First Year"],["mind","Communication"]]],["ops","Business Operations",[["calc","Cost & Pricing"],["client","Clients"],["ecom","E-commerce"],["hr","HR & Payroll"],["taxkit","Tax & Books"],["startupkit","Startup Kit"],["class","Coaching"]]],["marketing","Marketing & Content",[["sns","Shortform"],["video","Video"],["seo","Blog & SEO"],["creator","Creator"],["photo","Product Photos"]]],["productivity","Productivity",[["goal","Goals"],["meeting","Meetings"]]],["career","Career & Interview",[["interview","Interview"],["reset","Career Reset"],["resume","Resume"]]]],"webtoon":[],"life":[["health","Health",[["metabolic","Glucose & Heart"],["checkup","Lab & Checkup"],["fatigue","Sleep & Fatigue"],["fitness","Fitness & Posture"],["insurance","Medical Bills"]]],["food","Food & Cooking",[["world","Regional & World"],["meal","Meal Prep"]]],["self","Relationships & Self",[["family","Family"],["boundary","Boundaries"],["focus","Focus & Time"]]],["care","Senior & Parenting",[["senior","Aging Parents"],["parenting","Parenting"]]],["home","Home & Living",[["interior","Renovation"],["moving","Moving"],["wedding","Weddings"]]],["pet","Pets",[["dogcat","Dogs & Cats"]]],["travel","Travel & Leisure",[["phrase","Phrases"],["planner","Travel Planner"]]]],"game":[["board","Board Games",[["go","Go"],["chess","Chess"],["backgammon","Backgammon"]]],["card","Card & Poker",[["poker","Poker"],["etc","Other Card Games"]]]],"fairy":[],"free":[],"lang":[["conv","Conversation & Phrases",[["phrase","Phrasebooks"],["vocab","Vocabulary"]]]]}},"ja":{"order":["cert","study","lang","money","ai","webtoon","life","game","fairy","free","passes"],"labels":{"cert":"🎓 資格・検定・公務員","study":"📝 受験・学校","money":"📘 マネー・税金・NISA","ai":"🛠 AI・ビジネス・副業","webtoon":"📱 マンガ","life":"🐾 暮らし・健康","game":"🎮 ゲーム攻略","fairy":"🎧 童話・オーディオ","free":"🎁 無料","passes":"💎 会員","lang":"🗣 語学・会話"},"tree":{"cert":[["kounin","公務員",[["national","国家公務員"],["local","地方公務員"],["police","警察・消防"]]],["kokka","国家資格",[["takken","宅建士"],["gyosei","行政書士"],["sharoushi","社会保険労務士"],["kaigo","介護福祉士"],["nurse","看護師"],["eisei","衛生管理者"],["hazmat","危険物取扱者"],["shoken","証券外務員"]]],["it","IT・情報",[["fe","基本情報技術者"],["ip","ITパスポート"],["security","情報セキュリティ"],["ai","AI・データ"]]],["boki","簿記・FP",[["boki","日商簿記"],["fp","FP技能士"],["kikei","税理士・診断士"]]],["lang","語学・TOEIC",[["toeic","TOEIC"],["eigo","英検"]]]],"study":[["kyotsu","共通テスト",[["kokugo","国語"],["suugaku","数学"],["eigo","英語"],["rika","理科・社会"]]],["daigaku","大学",[["bunkei","文系"],["rikei","理系"],["shoron","小論文・面接"]]],["koko","高校受験",[["koritsu","公立"],["shiritsu","私立"]]],["gakushu","学習・受験ツール",[["planner","勉強計画・復習"],["habit","学習習慣"],["shogaku","小学生の学習"]]]],"money":[["tax","税金・NISA・節税",[["nisa","新NISA・iDeCo"],["furusato","ふるさと納税・確定申告"],["fuyo","扶養・副業"]]],["invest","投資・資産形成",[["chart","株チャート"],["etf","ETF・配当"],["crypto","暗号資産"]]],["budget","家計・節約",[["salary","給与分配"],["household","家計・固定費"],["side","副業・収入"]]],["business","事業・フリーランス",[["bizcalc","単価・原価"],["taxfile","事業税・確定申告"],["hr","労務・給与"]]],["realestate","不動産・空き家・競売",[["akiya","空き家・競売"],["calc","売買・住宅ローン"],["lease","賃貸契約"]]],["legal","法務・契約・生活法律",[["contract","契約・見積"],["consumer","消費生活"],["demand","内容証明・訴訟"]]]],"ai":[["aiwork","AI・自動化",[["prompt","AIプロンプト"],["workflow","業務自動化"],["aiwriting","AIライティング"],["sheets","Excel"]]],["biz","ビジネス・営業",[["writing","ビジネス文章"],["sales","価格・営業心理"],["start","起業・最初の一年"]]],["ops","事業運営キット",[["calc","原価・損益"],["client","顧客・案件"],["ecom","EC・リセール"],["class","講演・コーチング"],["startupkit","起業・開業"],["hr","労務・給与"]]],["marketing","マーケティング",[["sns","SNS・ショート"],["video","動画・YouTube"],["seo","ブログ・SEO"],["creator","クリエイター"]]],["productivity","生産性・文書",[["goal","目標・集中"],["meeting","会議・予定"]]],["career","仕事・キャリア",[["interview","面接・年収"],["reset","キャリア再設計"]]]],"webtoon":[],"life":[["health","健康",[["metabolic","血糖・血圧"],["checkup","健診・血液"],["fatigue","疲労・睡眠"],["fitness","運動・姿勢"],["insurance","医療費・保険"]]],["food","料理・レシピ",[["washoku","和食・韓国料理"],["chuka","中華"],["yoshoku","洋食"],["world","世界の料理"],["meal","作り置き・製菓"]]],["self","自己啓発・関係",[["family","家族・夫婦"],["boundary","心理防御"],["focus","時間・集中"]]],["care","介護・育児",[["kaigo","親の介護"],["kosodate","子育て"]]],["home","住まい・リフォーム",[["reform","リフォーム"],["hikkoshi","引っ越し"],["wedding","結婚・イベント"]]],["pet","ペット",[["dogcat","犬・猫"]]],["travel","旅行・レジャー",[["phrase","旅行会話"],["planner","旅行プランナー"]]]],"game":[["board","ボード・頭脳",[["igo","囲碁"],["shogi","将棋"],["mahjong","麻雀"],["chess","チェス"]]],["card","カード・ポーカー",[["holdem","ポーカー"]]]],"fairy":[],"free":[],"lang":[["conv","会話・フレーズ",[["phrase","旅行会話"],["vocab","単語帳"]]]]}},"zh":{"order":["cert","study","lang","money","ai","webtoon","life","game","fairy","free","passes"],"labels":{"cert":"🎓 國考・證照・檢定","study":"📝 升學・學測","money":"📘 理財・稅務・法拍","ai":"🛠 AI實戰・職場工具","webtoon":"📱 漫畫","life":"🐾 生活・健康","game":"🎮 遊戲攻略","fairy":"🎧 童話・有聲","free":"🎁 免費","passes":"💎 訂閱","lang":"🗣 語言・會話"},"tree":{"cert":[["public","公職國考",[["civil","高普考・地方特考"],["tour","領隊・導遊"],["police","警察・消防"]]],["finance","金融・會計・不動產",[["realtor","不動產經紀人"],["bookkeeper","記帳士"],["trust","信託業務"],["insurance","保險業務員"]]],["info","資訊",[["it","電腦・資訊"],["data","資料分析"]]],["health","醫護・長照",[["nurse","護理師"],["care","照顧服務員"],["pharm","藥師"]]],["lang","語言檢定",[["toeic","多益 TOEIC"],["jlpt","日檢 JLPT"],["english","全民英檢"]]]],"study":[["gsat","學測",[["chinese","國文"],["english","英文"],["math","數學"],["science","自然・社會"]]],["fenke","分科測驗",[["physics","物理"],["chemistry","化學"],["biology","生物"],["history","歷史"]]],["college","大學・科系",[["stem","理工"],["business","商管"],["humanities","人文社會"]]],["middle","國中・會考",[["junior","國中"]]],["tools","學習工具",[["planner","備考計畫"],["habit","學習習慣"]]]],"money":[["tax","稅務・節稅",[["tw","綜所稅・勞保"],["tw-etf","ETF・股息"],["hk","香港稅務・MPF"],["side","副業報稅"]]],["invest","投資・理財",[["stock","股票・K線"],["etf","ETF・股息"]]],["budget","預算・記帳",[["salary","薪資分配"],["household","家庭財務・固定支出"]]],["business","生意・計價",[["calc","報價・成本"],["taxfile","營業稅・記帳"],["hr","人資・薪資"]]],["realestate","不動產・法拍",[["foreclosure","法拍屋"],["calc","買賣・房貸"],["lease","租屋・合約"]]],["legal","法務・契約",[["contract","合約・報價"],["consumer","生活消費"],["demand","存證信函"]]]],"ai":[["aiwork","AI・自動化",[["prompt","AI 提示詞"],["workflow","辦公自動化"],["aiwriting","AI 寫作"],["sheets","Excel・表格"]]],["biz","商業・銷售",[["writing","商業寫作"],["sales","定價・銷售心理"],["start","創業・第一年"]]],["ops","事業營運工具包",[["calc","成本・損益"],["client","客戶・專案"],["ecom","電商・轉售"],["class","演講・教練"],["startupkit","創業・開業"],["hr","人資・薪資"]]],["marketing","行銷・內容",[["sns","社群・短影音"],["video","影片・YouTube"],["seo","部落格・SEO"],["creator","創作者"]]],["productivity","生產力・文書",[["goal","目標・專注"],["meeting","會議・行程"]]],["career","職涯・面試",[["interview","面試・薪資"],["reset","職涯重構"]]]],"webtoon":[],"life":[["health","健康",[["metabolic","血糖・血壓"],["checkup","健檢・血液"],["fatigue","疲勞・睡眠"],["fitness","運動・體態"],["insurance","醫療費・保險"]]],["food","料理・食譜",[["korean","韓式料理"],["chinese","中式料理"],["western","西式料理"],["world","世界料理"],["meal","備餐・烘焙"]]],["self","人際・成長",[["family","家庭・夫妻"],["boundary","心理防禦"],["focus","時間・專注"]]],["care","長照・育兒",[["senior","長輩照護"],["parenting","育兒"]]],["home","居家・裝修",[["interior","室內裝修"],["moving","搬家"],["wedding","婚禮・活動"]]],["pet","寵物",[["dogcat","狗貓"]]],["travel","旅行・休閒",[["phrase","旅遊會話"],["planner","旅遊規劃"]]]],"game":[["board","棋牌・益智",[["go","圍棋"],["chess","象棋・西洋棋"],["mahjong","麻將"]]],["card","撲克",[["holdem","德州撲克"]]]],"fairy":[],"free":[],"lang":[["conv","會話・旅遊外語",[["phrase","旅遊會話"],["vocab","單字卡"]]]]}},"de":{"order":["cert","study","money","ai","webtoon","life","game","fairy","free","passes"],"labels":{"cert":"🎓 Prüfungen & IHK","study":"🎓 Schule & Studium","money":"📘 Steuern, Recht & Finanzen","ai":"🛠 KI & Beruf","webtoon":"📱 Comics & Webtoons","life":"🐾 Alltag & Gesundheit","game":"🎮 Spiel-Anleitungen","fairy":"🎧 Märchen & Hörbücher","free":"🎁 Kostenlos","passes":"💎 Abo"},"tree":{"cert":[["ihk","IHK & Ausbildung",[["ihk","IHK-Abschluss"],["ausbildung","Ausbildung"],["meister","Meisterbrief"]]],["it","IT & Cloud",[["aws","AWS"],["azure","Azure"],["comptia","CompTIA"],["data","Data & KI"]]],["finance","Finanzen & Steuern",[["buchhaltung","Buchhaltung"],["steuer","Steuerfach"],["bank","Bank & Finance"]]],["health","Gesundheit",[["pflege","Pflege"],["krankenpflege","Krankenpflege"],["therapie","Therapie"]]],["public","Öffentlicher Dienst",[["verwaltung","Verwaltung"],["polizei","Polizei & Feuerwehr"]]],["language","Sprachtests",[["goethe","Goethe / TestDaF"],["toefl","TOEFL / IELTS"]]]],"study":[["abitur","Abitur",[["mathe","Mathematik"],["deutsch","Deutsch"],["englisch","Englisch"]]],["studium","Studium",[["bwl","BWL & VWL"],["jura","Jura"],["medizin","Medizin"],["informatik","Informatik"],["bafoeg","BAföG & Finanzierung"]]],["lerntools","Lerntechnik & Tools",[["planung","Lernplanung"],["organisation","Selbstorganisation"]]]],"money":[["steuern","Steuern & Steuererklärung",[["einkommen","Einkommensteuer"],["freiberufler","Freiberufler"],["kleinunternehmen","Kleinunternehmen"],["grundsteuer","Grundsteuer"]]],["finanzen","Finanzen & Vorsorge",[["etf","ETF & Aktien"],["altersvorsorge","Altersvorsorge"],["haushalt","Haushalt & Budget"],["versicherung","Versicherungen"],["schulden","Schulden & Insolvenz"]]],["recht","Recht & Verträge",[["mietrecht","Mietrecht"],["vertragsrecht","Vertragsrecht"],["verbraucher","Verbraucherrecht"],["erbrecht","Erbrecht & Schenkung"],["verkehr","Verkehrsrecht & Unfall"],["familienrecht","Familienrecht"],["aufenthalt","Aufenthalt & Einbürgerung"],["sterbefall","Sterbefall & Bestattung"],["reiserecht","Reiserecht & Fluggast"],["bauvertrag","Handwerk & Bauvertrag"],["verein","Verein & Ehrenamt"]]],["immobilien","Immobilien",[["kauf","Kaufen & Finanzieren"],["vermietung","Vermietung"],["weg","Wohnungseigentum & WEG"]]]],"ai":[["ki","KI im Alltag",[["praxis","Praxis"],["prompting","Prompting"],["automatisierung","Automatisierung"]]],["business","Business & Selbst.",[["preise","Preise & Kalkulation"],["kunden","Kunden & Projekte"],["marketing","Marketing & SEO"]]],["produktivitaet","Produktivität",[["meetings","Meetings"],["zeit","Zeitmanagement"],["excel","Excel & Sheets"]]],["karriere","Karriere & Bewerbung",[["bewerbung","Bewerbung & Lebenslauf"],["gehalt","Gehalt & Verhandlung"]]]],"webtoon":[],"life":[["gesundheit","Gesundheit",[["blutwerte","Blutwerte & Check-up"],["schlaf","Schlaf & Energie"],["herz","Diabetes & Herz"],["krankenkasse","Krankenkasse & PKV"],["behinderung","Behinderung & Schwerbehinderung"]]],["kochen","Kochen & Ernährung",[["kueche","Regionale Küche"],["backen","Backen & Mealprep"]]],["wohnen","Wohnen & Haushalt",[["renovierung","Renovierung"],["umzug","Umzug"]]],["familie","Familie & Beziehungen",[["kinder","Kinder & Schule"],["pflege","Pflege der Eltern"]]],["reisen","Reisen & Freizeit",[["urlaub","Urlaub planen"]]],["haustiere","Haustiere",[["hundkatze","Hund & Katze"]]]],"game":[["brett","Brett- & Denkspiele",[["schach","Schach"],["go","Go"]]],["karten","Kartenspiele",[["poker","Poker"]]]],"fairy":[],"free":[]}},"fr":{"order":["cert","study","money","ai","webtoon","life","game","fairy","free","passes"],"labels":{"cert":"🎓 Concours & Diplômes","study":"🎓 Études & Examens","money":"📘 Impôts, Droit & Patrimoine","ai":"🛠 IA & Travail","webtoon":"📱 BD & Webtoons","life":"🐾 Vie pratique & Santé","game":"🎮 Guides de jeux","fairy":"🎧 Contes & Livres audio","free":"🎁 Gratuit","passes":"💎 Abonnement"},"tree":{"cert":[["concours","Concours publics",[["administratif","Administration"],["police","Police & Pompiers"]]],["diplomes","Diplômes",[["compta","Comptabilité DCG/DSCG"],["info","Informatique & Cloud"],["finance","Finance"]]],["sante","Santé & Social",[["infirmier","Infirmier"],["aide","Aide-soignant & Accompagnement"]]],["langues","Langues",[["toeic","TOEIC"],["delf","DELF / DALF"],["toefl","TOEFL"]]]],"study":[["bac","Baccalauréat",[["maths","Mathématiques"],["francais","Français"],["philo","Philosophie"]]],["superieur","Supérieur",[["licence","Licences"],["prepa","Prépa"],["medecine","Médecine"],["droit","Droit"],["bourses","Bourses & financement"]]],["methodes","Méthodes & Organisation",[["planning","Planning de révision"],["organisation","Organisation"]]],["formation","Formation professionnelle",[["cpf","CPF & reconversion"]]]],"money":[["impots","Impôts & Déclarations",[["revenus","Impôt sur le revenu"],["freelance","Freelance & Auto-entrepreneur"],["immobilier-fiscal","Fiscalité immobilière"],["fiscalite-locale","Fiscalité locale"]]],["patrimoine","Épargne & Investissement",[["etf","ETF & Actions"],["retraite","Retraite"],["budget","Budget familial"],["epargne","Livret & Épargne"]]],["droit","Droit & Contrats",[["location","Location"],["travail","Travail"],["consommation","Consommation"],["droit-famille","Droit de la famille"],["route","Code de la route & permis"],["sejour","Séjour & nationalité"],["protection","Majeurs protégés"],["association","Associations loi 1901"]]],["immobilier","Immobilier",[["achat","Achat & Prêt"],["locatif","Investissement locatif"]]]],"ai":[["ia","IA au quotidien",[["pratique","Pratique"],["prompts","Prompts"],["automatisation","Automatisation"]]],["business","Indépendants",[["tarifs","Tarifs & Rentabilité"],["clients","Clients & Projets"],["marketing","Marketing & SEO"]]],["productivite","Bureautique",[["reunions","Réunions"],["excel","Excel & Tableurs"],["temps","Gestion du temps"]]]],"webtoon":[],"life":[["sante","Santé",[["analyses","Analyses & Bilan"],["sommeil","Sommeil & Énergie"],["coeur","Diabète & Cœur"],["handicap","Handicap & droits"],["mutuelle","Santé & mutuelle"]]],["cuisine","Cuisine & Alimentation",[["cuisine-regionale","Cuisine régionale"],["patisserie","Pâtisserie & Meal prep"]]],["logement","Logement & Maison",[["renovation","Rénovation"],["demenagement","Déménagement"],["energie","Énergie & fournisseurs"],["copropriete","Copropriété & syndic"]]],["famille","Famille & Relations",[["enfants","Enfants & École"],["aidants","Aidants familiaux"]]],["voyage","Voyage & Loisirs",[["voyage-plan","Organiser son voyage"]]],["animaux","Animaux",[["chienchat","Chien & Chat"]]]],"game":[["echiquier","Échecs & Jeux de réflexion",[["echecs","Échecs"],["go","Go"]]],["cartes","Jeux de cartes",[["poker","Poker"]]]],"fairy":[],"free":[]}},"es":{"order":["cert","study","money","ai","webtoon","life","game","fairy","free","passes"],"labels":{"cert":"🎓 Oposiciones y Exámenes","study":"🎓 Estudios & Selectividad","money":"📘 Autónomos, Impuestos y Ley","ai":"🛠 IA y Trabajo","webtoon":"📱 Cómics y Webtoons","life":"🐾 Salud y Día a día","game":"🎮 Guías de juegos","fairy":"🎧 Cuentos y Audiolibros","free":"🎁 Gratis","passes":"💎 Suscripción"},"tree":{"cert":[["oposiciones","Oposiciones",[["administracion","Administración General"],["seguridad","Policía & Bomberos"]]],["profesional","Certificados",[["contabilidad","Contabilidad"],["informatica","Informática & Cloud"],["finanzas","Finanzas"]]],["sanidad","Sanidad",[["enfermeria","Enfermería"],["auxiliar","Auxiliar de enfermería & Cuidados"]]],["idiomas","Certificados de idiomas",[["toeic","TOEIC"],["dele","DELE"],["toefl","TOEFL"]]]],"study":[["selectividad","Selectividad / EBAU",[["matematicas","Matemáticas"],["lengua","Lengua"],["ingles","Inglés"],["ebau","EBAU y acceso"]]],["universidad","Universidad",[["grados","Grados"],["master","Máster"],["medicina","Medicina"],["derecho","Derecho"]]],["metodos","Técnicas de estudio",[["planificacion","Planificación"],["organizacion","Organización"]]]],"money":[["impuestos","Impuestos & Autónomos",[["irpf","IRPF"],["autonomo","Autónomo"],["iva","IVA"],["sociedades","Alta & Sociedades"],["cripto","Criptomonedas"]]],["inversion","Ahorro & Inversión",[["etf","ETF & Bolsa"],["jubilacion","Jubilación"],["presupuesto","Presupuesto familiar"],["ahorro","Ahorro e inversión"]]],["derecho","Derecho & Contratos",[["alquiler","Alquiler"],["consumo","Consumo"],["laboral","Laboral"],["herencias","Herencias & Donaciones"],["derecho-familia","Derecho de familia"],["transito","Tráfico y multas"],["extranjeria","Extranjería y nacionalidad"],["deudas","Deudas y segunda oportunidad"]]],["inmobiliario","Inmobiliario",[["compra","Compra & Hipoteca"],["alquiler-inv","Alquiler e inversión"]]],["seguros","Seguros",[["hogar-coche","Hogar y coche"]]]],"ai":[["ia","IA en el día a día",[["practica","Práctica"],["prompts","Prompts"],["automatizacion","Automatización"]]],["negocio","Autónomos",[["precios","Precios & Rentabilidad"],["clientes","Clientes & Proyectos"],["marketing","Marketing & SEO"]]],["productividad","Oficina",[["reuniones","Reuniones"],["excel","Excel & Hojas"],["tiempo","Gestión del tiempo"]]]],"webtoon":[],"life":[["salud","Salud",[["analiticas","Analíticas & Revisión"],["sueno","Sueño & Energía"],["corazon","Diabetes & Corazón"],["discapacidad","Discapacidad y derechos"],["baja","Baja médica & incapacidad"]]],["cocina","Cocina & Alimentación",[["regional","Cocina regional"],["reposteria","Repostería & Meal prep"]]],["hogar","Hogar & Vivienda",[["reformas","Reformas"],["mudanza","Mudanza"],["comunidad","Comunidad de vecinos"]]],["familia","Familia & Relaciones",[["hijos","Hijos & Escuela"],["cuidadores","Cuidado de mayores"]]],["viajes","Viajes & Ocio",[["planificar","Planificar viaje"],["reclamaciones","Reclamaciones de vuelos"]]],["mascotas","Mascotas",[["perrogato","Perro & Gato"]]]],"game":[["tablero","Juegos de tablero",[["ajedrez","Ajedrez"],["go","Go"]]],["cartas","Juegos de cartas",[["poker","Póker"]]]],"fairy":[],"free":[]}}};
  /* 슬러그→경로(100%): "top" | "top/mid" | "top/mid/sub" */
  var BOOKS = {"ko":{"adsp-kr":"cert/it/data","ai-workflow":"ai/aiwork/workflow","ai-writing-income":"ai/aiwork/aiwriting","attraction-style":"life/self/relation","auction-dividend-d14":"webtoon","baduk-guide-kr":"game/traditional/baduk","bigdata-analyst-kr":"cert/it/data","bizcalc-kit":"ai/ops/calc","blood-test-decoder":"life/health/checkup","burnout-reset-21":"life/health/fatigue","cafe-cost-kit":"ai/ops/calc","calm-boundary":"life/self/boundary","camping-car":"life/travel/camp","car-maintenance":"life/car/maintain","care-worker-kr":"cert/care/welfare","career-40-reset":"lang/career/reset","cert-accounting":"cert/realty/taxacct","cert-baking-craftsman":"cert/techcert/cook","cert-civil-admin":"cert/g9/admin","cert-civil-adminlaw":"cert/g9/admin","cert-civil-khistory":"cert/g9/common","cert-civil-korean":"cert/g9/common","cert-civil9-english":"cert/g9/common","cert-comhal-1":"cert/it/office","cert-computer-skills-lv2":"cert/it/office","cert-comskill-kr":"cert/it/office","cert-confectionery-craftsman":"cert/techcert/cook","cert-driver":"cert/driver/car","cert-eip":"cert/it/info","cert-elec-kr":"cert/techcert/elec","cert-electrical":"cert/techcert/elec","cert-electrical-engineer":"cert/techcert/elec","cert-electrician-craftsman":"cert/techcert/elec","cert-engineer-info-processing":"cert/it/info","cert-fire-elec":"cert/techcert/elec","cert-forklift-craftsman":"cert/techcert/heavy","cert-hazmat-craftsman":"cert/techcert/safety","cert-hazmat-ind-eng":"cert/techcert/safety","cert-industrial-safety":"cert/techcert/safety","cert-info-proc-kr":"cert/it/info","cert-job-counselor-kr":"cert/care/counsel","cert-khistory":"cert/khistory/kh","cert-khistory-1st":"cert/khistory/kh","cert-khistory-kr":"cert/khistory/kh","cert-korean-cooking-craftsman":"cert/techcert/cook","cert-realestate2-kr":"cert/realty/realtor","cert-realtor-1st":"cert/realty/realtor","cert-realtor-all":"cert/realty/realtor","cert-safety-kr":"cert/techcert/safety","cert-social-worker-lv1":"cert/care/welfare","cert-sqld":"cert/it/data","client-ops-kit":"ai/ops/client","coaching-class-kit":"ai/ops/class","comic-money-escape":"webtoon","content-seo-kit":"ai/marketing/seo","contract-check-kit":"ai/ops/contractkit","contract-shield":"money/law/contract","creator-kit":"ai/marketing/creator","daily-law":"money/law/demand","deep-sleep-routine":"life/health/fatigue","diet-fasting-kit":"life/health/fatigue","digital-asset-playbook":"ai/biz/start","driver-license-kr":"cert/driver/car","ecom-profit-kit":"ai/ops/ecom","eldercare-guide":"life/care/senior","etf-dividend-start":"money/invest/etf","everyday-defense":"money/law/consumer","fairy-bremen-musicians":"fairy","fairy-cinderella":"fairy","fairy-emperors-new-clothes":"fairy","fairy-hansel-gretel":"fairy","fairy-jack-and-the-beanstalk":"fairy","fairy-puss-in-boots":"fairy","fairy-red-riding-hood":"fairy","fairy-snow-white":"fairy","fairy-three-little-pigs":"fairy","fairy-thumbelina":"fairy","fairy-ugly-duckling":"fairy","family-talk-24":"life/self/relation","finance-kit":"money/budget/finance","first-year-numbers":"ai/biz/start","fitness-kit":"life/health/fitness","focus-pomodoro-kit":"ai/productivity/goal","food-chinese":"life/food/chinese","food-korean":"life/food/korean","food-western":"life/food/western","food-world":"life/food/world","free-ai-prompts-15":"free","free-blood-sugar-sleep-reset":"free","free-money-leak-kit":"free","gift-inheritance-tax":"money/tax/inherit","go-baduk-kr":"game/traditional/baduk","goal-sprint-kit":"ai/productivity/goal","golf-90-kit":"life/travel/golf","gostop-guide-kr":"game/traditional/gostop","gut-health-reset":"life/health/fatigue","health-aging":"life/health/metabolic","health-diabetes":"life/health/metabolic","health-hyperlipidemia":"life/health/metabolic","health-hypertension":"life/health/metabolic","healthy-meeting-guide":"life/event/meeting","home-baking-25":"life/food/meal","home-reno-kit":"life/home/interior","housing-manager-kr":"cert/realty/housing","janggi-guide-kr":"game/traditional/janggi","janggi-kr":"game/traditional/janggi","jeonse-d30":"webtoon","jeonse-defense-kr":"money/realestate/jeonse","jeonse-shield-kit":"money/realestate/jeonse","job-interview-kit":"lang/career/interview","kids-vocab-hanja":"study/school/elementary","kr-adopted-son-hidden-heir":"webtoon","kr-audit-whistleblower":"webtoon","kr-campus-secret-contract-love":"webtoon","kr-coachman-god-queen-fall":"webtoon","kr-contract-atelier-ceo":"webtoon","kr-contract-empress-second-chance":"webtoon","kr-coward-coach-champion":"webtoon","kr-driver-tycoon-wife-fall":"webtoon","kr-f-rank-hunter-chronicle":"webtoon","kr-janitor-creditor-chairman":"webtoon","kr-midnight-penthouse-owner":"webtoon","kr-regression-ledger":"webtoon","kr-returned-heiress-ceo":"webtoon","kr-secret-stake-51":"webtoon","kr-vip-ward-director":"webtoon","kr-yearend-tax":"money/tax/yearend","lang-daily-conversations":"lang/conv/phrase","loan-credit-refinance":"money/loan/refinance","math-csat-kr":"study/csat/math","meal-prep-15":"life/food/meal","medical-claim-kit":"life/health/insurance","meeting-notes-kit":"ai/productivity/meeting","money-leaks":"money/budget/leak","moving-house-kit":"life/home/moving","multi-lang-flashcard":"lang/conv/vocab","music-hobby":"life/hobby/music","ncs-core":"lang/career/ncs","neck-back-reset":"life/health/fatigue","njob-tax-reverse":"webtoon","nursing-rn-kr":"cert/care/nurse","one-line-biz":"ai/biz/writing","parenting-teen-guide":"life/care/parenting","pension-tax-saving":"money/tax/pension","pet-care-guide":"life/pet/dogcat","pet-care-kit":"life/pet/dogcat","phone-photo-reels":"ai/marketing/video","plant-care-kit":"life/home/plant","poker-holdem-kr":"game/poker/holdem","product-photo-kit":"ai/marketing/photo","prompt-workbench-kit":"ai/aiwork/prompt","quick-save-990":"money/tax/check","quiet-closer":"ai/biz/sales","realestate-auction":"money/realestate/auction","realestate-kit":"money/realestate/buy","resale-margin-kit":"ai/ops/ecom","running-posture":"life/health/fitness","salary-split-plan":"money/budget/salary","self-interior":"life/home/interior","seller-margin-dashboard":"ai/ops/ecom","senior-care":"life/care/senior","sheet-automation-30":"ai/aiwork/sheets","shortform-ops":"ai/marketing/sns","side-income-tracker":"money/tax/yearend","sidejob-tax-healthins":"money/tax/yearend","sleep-condition-kit":"life/health/fatigue","small-team-hr-kit":"ai/ops/hr","sns-first-10k":"ai/marketing/sns","social-worker-kr":"cert/care/welfare","sqld-kr":"cert/it/data","startup-kit":"ai/ops/startupkit","stock-chart-starter":"money/invest/stock","study-exam-kit":"study/tools/planner","study-habit-kids":"study/school/habit","subscription-cut-kit":"money/budget/leak","tax-acct-kr":"cert/realty/taxacct","tax-prep-kit":"ai/ops/taxkit","toeic-850":"lang/english/toeic","toeic-850-free":"free","toeic-900-kr":"lang/english/toeic","travel-bangkok-chiangmai":"life/travel/thailand","travel-japan-cheat":"life/travel/japan","travel-kit":"life/travel/planner","two-hour-focus":"life/self/focus","used-car-check":"life/car/buy","video-prod-kit":"ai/marketing/video","wedding-event-kit":"life/event/wedding","yutnori-guide-kr":"game/traditional/yut","zero-ad-regulars":"ai/biz/sales"},"en":{"ai-workflow":"ai/aiwork/workflow","ai-writing-income":"ai/aiwork/aiwriting","aws-clf-en":"cert/cloud/aws","aws-saa-en":"cert/cloud/aws","azure-az104-en":"cert/cloud/azure","bizcalc-kit":"money/business/calc","blood-test-decoder":"life/health/checkup","burnout-reset-21":"life/health/fatigue","cafe-cost-kit":"ai/ops/calc","calm-boundary":"life/self/boundary","career-40-reset":"ai/career/reset","cert-aws-aif-c01":"cert/cloud/aws","cert-aws-clf-c02":"cert/cloud/aws","cert-aws-saa-c03":"cert/cloud/aws","cert-comptia-a-core2":"cert/cloud/comptia","cert-comptia-a-plus-220-1201":"cert/cloud/comptia","cert-comptia-netplus":"cert/cloud/comptia","cert-comptia-secplus":"cert/cloud/comptia","cert-pmp-en":"cert/business/pmp","cfa-l1-en":"cert/finance/cfa","chess-en":"game/board/chess","chess-guide-en":"game/board/chess","client-ops-kit":"ai/ops/client","cna-care-en":"cert/health/cna","coaching-class-kit":"ai/ops/class","comic-money-escape":"webtoon","comptia-aplus-en":"cert/cloud/comptia","comptia-net-en":"cert/cloud/comptia","comptia-sec-en":"cert/cloud/comptia","content-seo-kit":"ai/marketing/seo","contract-check-kit":"legal/contracts/contract","contract-shield":"legal/contracts/contract","cpa-far-en":"cert/finance/cpa","creator-kit":"ai/marketing/creator","deep-sleep-routine":"life/health/fatigue","diet-fasting-kit":"life/health/fatigue","digital-asset-playbook":"ai/biz/start","ecom-profit-kit":"ai/ops/ecom","eldercare-guide":"life/care/senior","etf-dividend-start":"money/invest/etf","everyday-defense":"legal/daily/consumer","fairy-bremen-musicians":"fairy","fairy-cinderella":"fairy","fairy-emperors-new-clothes":"fairy","fairy-hansel-gretel":"fairy","fairy-jack-and-the-beanstalk":"fairy","fairy-puss-in-boots":"fairy","fairy-red-riding-hood":"fairy","fairy-snow-white":"fairy","fairy-three-little-pigs":"fairy","fairy-thumbelina":"fairy","fairy-ugly-duckling":"fairy","family-talk-24":"life/self/family","finance-kit":"money/budget/finance","finra-sie-en":"cert/finance/sie","first-year-numbers":"ai/biz/start","fitness-kit":"life/health/fitness","focus-pomodoro-kit":"ai/productivity/goal","food-chinese":"life/food/world","food-korean":"life/food/world","food-western":"life/food/world","food-world":"life/food/world","free-ai-prompts-15":"free","free-blood-sugar-sleep-reset":"free","free-money-leak-kit":"free","go-en":"game/board/go","goal-sprint-kit":"ai/productivity/goal","gut-health-reset":"life/health/fatigue","health-aging":"life/health/metabolic","health-diabetes":"life/health/metabolic","health-hyperlipidemia":"life/health/metabolic","health-hypertension":"life/health/metabolic","home-baking-25":"life/food/meal","home-reno-kit":"life/home/interior","jlpt-en":"cert/language/jlpt","job-interview-kit":"ai/career/interview","korean-topik1":"cert/language/topik","lang-daily-conversations":"lang/conv/phrase","meal-prep-15":"life/food/meal","medical-bill-audit":"webtoon","medical-claim-kit":"life/health/insurance","meeting-notes-kit":"ai/productivity/meeting","money-leaks":"money/budget/leaks","moving-house-kit":"life/home/moving","multi-lang-flashcard":"lang/conv/vocab","nclex-rn-en":"cert/health/nursing","neck-back-reset":"life/health/fatigue","one-line-biz":"ai/biz/writing","pet-care-kit":"life/pet/dogcat","phone-photo-reels":"ai/marketing/video","poker-holdem-en":"game/card/poker","prompt-workbench-kit":"ai/aiwork/prompt","quick-save-099":"money/budget/leaks","quiet-closer":"ai/biz/sales","realestate-kit":"legal/realestate/buyrent","resale-margin-kit":"ai/ops/calc","salary-split-plan":"money/budget/salary","sat-math-en":"study/sat/math","sat-rw-en":"study/sat/rw","sheet-automation-30":"ai/aiwork/sheets","shortform-ops":"ai/marketing/sns","side-income-tracker":"money/tax/side","sleep-condition-kit":"life/health/fatigue","small-team-hr-kit":"ai/ops/hr","sns-first-10k":"ai/marketing/sns","startup-kit":"ai/ops/startupkit","stock-chart-starter":"money/invest/stocks","study-exam-kit":"study/school/planner","study-habit-kids":"study/school/habit","subscription-cut-kit":"money/budget/leaks","tax-prep-kit":"ai/ops/taxkit","topik2-en":"cert/language/topik","travel-kit":"life/travel/planner","two-hour-focus":"life/self/focus","unpaid-invoice-72h":"webtoon","us-billionaire-clause":"webtoon","us-billionaire-mechanic-ex-bride":"webtoon","us-credit-mortgage":"legal/realestate/mortgage","us-credit-mortgage-free":"legal/realestate/mortgage","us-deposit-2x-reverse":"webtoon","us-foreclosure-taxlien":"legal/realestate/foreclosure","us-forgotten-veteran-tech-founder":"webtoon","us-freelancer-tax":"money/tax/freelancer","us-janitor-bought-bank":"webtoon","us-legal-shield":"legal/contracts/smallclaims","us-midnight-heiress":"webtoon","us-probono-majority-shareholder":"webtoon","us-realtor-en":"cert/realestate/salesperson","us-rented-throat-master-tape":"webtoon","us-retirement-401k":"money/invest/retirement","us-rival-editors-fake-fiance":"webtoon","us-secret-chef-empire":"webtoon","us-silent-alibi-courtroom":"webtoon","us-stolen-patent-direct":"webtoon","video-prod-kit":"ai/marketing/video","wedding-event-kit":"life/home/wedding","zero-ad-regulars":"ai/biz/sales"},"ja":{"ai-workflow":"ai/aiwork/workflow","ai-writing-income":"ai/aiwork/aiwriting","bizcalc-kit":"money/business/bizcalc","blood-test-decoder":"life/health/checkup","boki2-jp":"cert/boki/boki","boki3-jp":"cert/boki/boki","burnout-reset-21":"life/health/fatigue","cafe-cost-kit":"ai/ops/calc","calm-boundary":"life/self/boundary","career-40-reset":"ai/career/reset","cert-boki-jp":"cert/boki/boki","cert-fe-exam-jp":"cert/it/fe","cert-fe-jp":"cert/it/fe","cert-it-passport-jp":"cert/it/ip","cert-otsu4-hazmat-jp":"cert/kokka/hazmat","client-ops-kit":"ai/ops/client","coaching-class-kit":"ai/ops/class","comic-money-escape":"webtoon","content-seo-kit":"ai/marketing/seo","contract-check-kit":"money/legal/contract","contract-shield":"money/legal/contract","creator-kit":"ai/marketing/creator","deep-sleep-routine":"life/health/fatigue","diet-fasting-kit":"life/health/fatigue","digital-asset-playbook":"ai/biz/start","ecom-profit-kit":"ai/ops/ecom","eisei-jp":"cert/kokka/eisei","eldercare-guide":"life/care/kaigo","etf-dividend-start":"money/invest/etf","everyday-defense":"money/legal/consumer","fairy-bremen-musicians":"fairy","fairy-cinderella":"fairy","fairy-emperors-new-clothes":"fairy","fairy-hansel-gretel":"fairy","fairy-jack-and-the-beanstalk":"fairy","fairy-puss-in-boots":"fairy","fairy-red-riding-hood":"fairy","fairy-snow-white":"fairy","fairy-three-little-pigs":"fairy","fairy-thumbelina":"fairy","fairy-ugly-duckling":"fairy","family-talk-24":"life/self/family","finance-kit":"money/budget/household","first-year-numbers":"ai/biz/start","fitness-kit":"life/health/fitness","focus-pomodoro-kit":"ai/productivity/goal","food-chinese":"life/food/chuka","food-korean":"life/food/washoku","food-western":"life/food/yoshoku","food-world":"life/food/world","fp2-jp":"cert/boki/fp","fp3-jp":"cert/boki/fp","free-ai-prompts-15":"free","free-blood-sugar-sleep-reset":"free","free-money-leak-kit":"free","go-igo-jp":"game/board/igo","goal-sprint-kit":"ai/productivity/goal","gut-health-reset":"life/health/fatigue","gyoseishoshi-jp":"cert/kokka/gyosei","health-aging":"life/health/metabolic","health-diabetes":"life/health/metabolic","health-hyperlipidemia":"life/health/metabolic","health-hypertension":"life/health/metabolic","holdem-jp":"game/card/holdem","home-baking-25":"life/food/meal","home-reno-kit":"life/home/reform","job-interview-kit":"ai/career/interview","jp-akiya-auction":"money/realestate/akiya","jp-appraiser-awakening":"webtoon","jp-banished-head-chef-ryotei":"webtoon","jp-divine-blacksmith-exile":"webtoon","jp-driver-hidden-zaibatsu":"webtoon","jp-expelled-hanabi-master-fireworks":"webtoon","jp-expelled-master-dyer-kimono":"webtoon","jp-isekai-apothecary-frontier":"webtoon","jp-original-sage-exile":"webtoon","jp-porter-dragon-knight":"webtoon","jp-rainy-station-architect-love":"webtoon","jp-shadow-bank-heiress":"webtoon","jp-tax-nisa-ja":"money/tax/nisa","jp-tax-nisa-ja-free":"money/tax/nisa","jp-unfair-dismissal-reverse":"webtoon","jp-unpaid-72h":"webtoon","jp-villainess-awake":"webtoon","kaigo-fukushi-jp":"cert/kokka/kaigo","lang-daily-conversations":"lang/conv/phrase","mahjong-jp":"game/board/mahjong","meal-prep-15":"life/food/meal","medical-claim-kit":"life/health/insurance","meeting-notes-kit":"ai/productivity/meeting","money-leaks":"money/budget/household","moving-house-kit":"life/home/hikkoshi","multi-lang-flashcard":"lang/conv/vocab","neck-back-reset":"life/health/fatigue","nursing-rn-jp":"cert/kokka/nurse","one-line-biz":"ai/biz/writing","otsu4-jp":"cert/kokka/hazmat","pet-care-kit":"life/pet/dogcat","phone-photo-reels":"ai/marketing/video","prompt-workbench-kit":"ai/aiwork/prompt","quick-save-200-jp":"money/tax/furusato","quiet-closer":"ai/biz/sales","realestate-kit":"money/realestate/calc","resale-margin-kit":"ai/ops/calc","salary-split-plan":"money/budget/salary","sharoushi-jp":"cert/kokka/sharoushi","sheet-automation-30":"ai/aiwork/sheets","shogi-guide-ja":"game/board/shogi","shogi-jp":"game/board/shogi","shoken-gaimuin-jp":"cert/kokka/shoken","shortform-ops":"ai/marketing/sns","side-income-tracker":"money/budget/side","sleep-condition-kit":"life/health/fatigue","small-team-hr-kit":"money/business/hr","sns-first-10k":"ai/marketing/sns","startup-kit":"ai/ops/startupkit","stock-chart-starter":"money/invest/chart","study-exam-kit":"study/gakushu/planner","study-habit-kids":"study/gakushu/habit","subscription-cut-kit":"money/budget/household","taikyo-38":"webtoon","takken-jp":"cert/kokka/takken","tax-prep-kit":"money/business/taxfile","toeic-800-jp":"cert/lang/toeic","toeic-900-jp":"cert/lang/toeic","travel-kit":"life/travel/planner","two-hour-focus":"life/self/focus","video-prod-kit":"ai/marketing/video","wedding-event-kit":"life/home/wedding","zero-ad-regulars":"ai/biz/sales"},"zh":{"ai-workflow":"ai/aiwork/workflow","ai-writing-income":"ai/aiwork/aiwriting","bizcalc-kit":"money/business/calc","blood-test-decoder":"life/health/checkup","bookkeeper-zh":"cert/finance/bookkeeper","burnout-reset-21":"life/health/fatigue","cafe-cost-kit":"ai/ops/calc","calm-boundary":"life/self/boundary","care-worker-zh":"cert/health/care","career-40-reset":"ai/career/reset","client-ops-kit":"ai/ops/client","coaching-class-kit":"ai/ops/class","comic-money-escape":"webtoon","content-seo-kit":"ai/marketing/seo","contract-check-kit":"money/legal/contract","contract-shield":"money/legal/contract","creator-kit":"ai/marketing/creator","deep-sleep-routine":"life/health/fatigue","diet-fasting-kit":"life/health/fatigue","digital-asset-playbook":"ai/biz/start","ecom-profit-kit":"ai/ops/ecom","eldercare-guide":"life/care/senior","etf-dividend-start":"money/invest/etf","everyday-defense":"money/legal/consumer","fairy-bremen-musicians":"fairy","fairy-cinderella":"fairy","fairy-emperors-new-clothes":"fairy","fairy-hansel-gretel":"fairy","fairy-jack-and-the-beanstalk":"fairy","fairy-puss-in-boots":"fairy","fairy-red-riding-hood":"fairy","fairy-snow-white":"fairy","fairy-three-little-pigs":"fairy","fairy-thumbelina":"fairy","fairy-ugly-duckling":"fairy","family-talk-24":"life/self/family","finance-kit":"money/budget/household","first-year-numbers":"ai/biz/start","fitness-kit":"life/health/fitness","focus-pomodoro-kit":"ai/productivity/goal","food-chinese":"life/food/chinese","food-korean":"life/food/korean","food-western":"life/food/western","food-world":"life/food/world","free-ai-prompts-15":"free","free-blood-sugar-sleep-reset":"free","free-money-leak-kit":"free","go-zh":"game/board/go","goal-sprint-kit":"ai/productivity/goal","gsat-chinese-zh":"study/gsat/chinese","gsat-english-zh":"study/gsat/english","gsat-math-zh":"study/gsat/math","gut-health-reset":"life/health/fatigue","health-aging":"life/health/metabolic","health-diabetes":"life/health/metabolic","health-hyperlipidemia":"life/health/metabolic","health-hypertension":"life/health/metabolic","hk-mpf-tax-rent":"money/tax/hk","home-baking-25":"life/food/meal","home-reno-kit":"life/home/interior","jlpt-n1-zh":"cert/lang/jlpt","job-interview-kit":"ai/career/interview","lang-daily-conversations":"lang/conv/phrase","mahjong-guide-zh":"game/board/mahjong","meal-prep-15":"life/food/meal","medical-claim-kit":"life/health/insurance","meeting-notes-kit":"ai/productivity/meeting","money-leaks":"money/budget/household","moving-house-kit":"life/home/moving","multi-lang-flashcard":"lang/conv/vocab","neck-back-reset":"life/health/fatigue","nursing-rn-zh":"cert/health/nurse","one-line-biz":"ai/biz/writing","pet-care-kit":"life/pet/dogcat","phone-photo-reels":"ai/marketing/video","prompt-workbench-kit":"ai/aiwork/prompt","quick-save-099-zh":"money/tax/tw","quiet-closer":"ai/biz/sales","realestate-kit":"money/realestate/calc","resale-margin-kit":"ai/ops/calc","salary-split-plan":"money/budget/salary","sheet-automation-30":"ai/aiwork/sheets","shortform-ops":"ai/marketing/sns","side-income-tracker":"money/tax/side","sleep-condition-kit":"life/health/fatigue","small-team-hr-kit":"money/business/hr","sns-first-10k":"ai/marketing/sns","startup-kit":"ai/ops/startupkit","stock-chart-starter":"money/invest/stock","study-exam-kit":"study/tools/planner","study-habit-kids":"study/tools/habit","subscription-cut-kit":"money/budget/household","tax-prep-kit":"money/business/taxfile","toeic-850-zh":"cert/lang/toeic","toeic-900-zh":"cert/lang/toeic","tour-guide-zh":"cert/public/tour","travel-kit":"life/travel/planner","tw-broken-meridian-sword-sect-zh":"webtoon","tw-campus-band-first-love-zh":"webtoon","tw-civil-admin-zh":"cert/public/civil","tw-deposit-defense":"webtoon","tw-empire-counter-zh":"webtoon","tw-etf-cashflow":"money/tax/tw-etf","tw-etf-cashflow-free":"money/tax/tw-etf","tw-foreclosure":"money/realestate/foreclosure","tw-golden-eye-auction-zh":"webtoon","tw-golden-lion-return-zh":"webtoon","tw-hidden-heir-board-zh":"webtoon","tw-hidden-master-tea-empire-zh":"webtoon","tw-inheritance-3m":"webtoon","tw-labor-tax-zh":"money/tax/tw","tw-life-ins-zh":"cert/finance/insurance","tw-miracle-healer-zh":"webtoon","tw-mountain-god-porter-zh":"webtoon","tw-nightmarket-chef-secret-recipe-zh":"webtoon","tw-re-agent-zh":"cert/finance/realtor","tw-realtor-zh":"cert/finance/realtor","tw-reborn-heiress-zh":"webtoon","tw-silent-surgeon-heir-zh":"webtoon","tw-stolen-jade-heiress-zh":"webtoon","tw-stunt-king-return-zh":"webtoon","tw-trust-zh":"cert/finance/trust","two-hour-focus":"life/self/focus","video-prod-kit":"ai/marketing/video","wedding-event-kit":"life/home/wedding","zero-ad-regulars":"ai/biz/sales"},"de":{"ai-praxis-de":"ai/ki/praxis","arbeitsrecht-kuendigung-de":"money/recht/vertragsrecht","auto-gebrauchtwagen-de":"money/recht/verkehr","auto-unfall-de":"money/recht/verkehr","bewerbung-de":"ai/karriere/bewerbung","chess-guide-de":"game/brett/schach","elternzeit-kindergeld-de":"life/familie/kinder","erbe-schenkung-de":"money/recht/erbrecht","erben-schenken-de":"money/recht/erbrecht","fahrrad-ebike-de":"money/recht/verkehr","heizung-waermepumpe-de":"life/wohnen/renovierung","hund-katze-kosten-de":"life/haustiere/hundkatze","krankenkasse-wechsel-de":"life/gesundheit/krankenkasse","kredit-baufinanzierung-de":"money/immobilien/kauf","mieter-kaution-de":"money/recht/mietrecht","pflege-eltern-de":"life/familie/pflege","rente-vorsorge-de":"money/finanzen/altersvorsorge","scheidung-unterhalt-de":"money/recht/familienrecht","schwerbehinderung-de":"life/gesundheit/behinderung","solar-balkonkraftwerk-de":"money/recht/verbraucher","steuer-check-de":"money/steuern/einkommen","verbraucherrecht-de":"money/recht/verbraucher","buergergeld-wohngeld-de":"money/finanzen/haushalt","versicherungen-de":"money/finanzen/versicherung","selbststaendig-kleinunternehmer-de":"money/steuern/kleinunternehmen","bafoeg-studium-de":"study/studium/bafoeg","einbuergerung-staatsangehoerigkeit-de":"money/recht/aufenthalt","ausbildung-berufsschule-de":"cert/ihk/ausbildung","schulden-privatinsolvenz-de":"money/finanzen/schulden","sterbefall-bestattung-de":"money/recht/sterbefall","flug-pauschalreise-de":"money/recht/reiserecht","handwerk-bauvertrag-de":"money/recht/bauvertrag","vereinsrecht-ehrenamt-de":"money/recht/verein","wohneigentum-weg-de":"money/immobilien/weg","grundsteuer-reform-de":"money/steuern/grundsteuer","fuehrerschein-umtausch-de":"money/recht/verkehr"},"fr":{"aidants-apa-ehpad-fr":"life/famille/aidants","auto-occasion-fr":"money/droit/consommation","caf-aides-famille-fr":"life/famille/enfants","chess-guide-fr":"game/echiquier/echecs","chien-chat-budget-fr":"life/animaux/chienchat","creation-micro-fr":"money/impots/freelance","credit-immo-ptz-fr":"money/immobilier/achat","credit-immobilier-fr":"money/immobilier/achat","divorce-pension-fr":"money/droit/droit-famille","droit-locataire-fr":"money/droit/location","droits-consommateur-fr":"money/droit/consommation","droits-salarie-fr":"money/droit/travail","epargne-livret-fr":"money/patrimoine/epargne","handicap-droits-fr":"life/sante/handicap","ia-pratique-fr":"ai/ia/pratique","impots-auto-fr":"money/impots/freelance","panneaux-solaires-fr":"life/logement/renovation","renovation-energetique-fr":"life/logement/renovation","retraite-trimestres-fr":"money/patrimoine/retraite","rupture-chomage-fr":"money/droit/travail","succession-donation-fr":"money/impots/revenus","velo-electrique-aides-fr":"money/droit/consommation","sante-mutuelle-fr":"life/sante/mutuelle","etudes-bourses-fr":"study/superieur/bourses","permis-conduire-points-fr":"money/droit/route","electricite-gaz-fr":"life/logement/energie","impot-revenus-declaration-fr":"money/impots/revenus","titre-sejour-nationalite-fr":"money/droit/sejour","mariage-pacs-fr":"money/droit/droit-famille","copropriete-syndic-fr":"life/logement/copropriete","cpf-formation-fr":"study/formation/cpf","majeur-protege-fr":"money/droit/protection","plus-values-immobilieres-fr":"money/impots/immobilier-fiscal","association-1901-fr":"money/droit/association","taxe-fonciere-fr":"money/impots/fiscalite-locale","location-meublee-lmnp-fr":"money/immobilier/locatif"},"es":{"alquiler-vivienda-es":"money/derecho/alquiler","autonomo-renta-es":"money/impuestos/autonomo","ayuda-familia-es":"life/familia/hijos","bici-electrica-movilidad-es":"money/derecho/consumo","chess-guide-es":"game/tablero/ajedrez","coche-segunda-mano-es":"money/derecho/consumo","crear-sl-autonomo-es":"money/impuestos/sociedades","dependencia-mayores-es":"life/familia/cuidadores","derechos-consumidor-es":"money/derecho/consumo","derechos-trabajador-es":"money/derecho/laboral","despido-paro-es":"money/derecho/laboral","discapacidad-derechos-es":"life/salud/discapacidad","divorcio-pension-es":"money/derecho/derecho-familia","herencia-donacion-es":"money/derecho/herencias","herencias-donaciones-es":"money/derecho/herencias","hipoteca-compra-es":"money/inmobiliario/compra","hipoteca-vivienda-es":"money/inmobiliario/compra","ia-practica-es":"ai/ia/practica","jubilacion-pension-es":"money/inversion/jubilacion","perro-gato-ley-es":"life/mascotas/perrogato","placas-solares-es":"life/hogar/reformas","rehabilitacion-energetica-es":"life/hogar/reformas","baja-medica-incapacidad-es":"life/salud/baja","carnet-puntos-multas-es":"money/derecho/transito","extranjeria-nacionalidad-es":"money/derecho/extranjeria","segunda-oportunidad-deudas-es":"money/derecho/deudas","renta-irpf-declaracion-es":"money/impuestos/irpf","selectividad-ebau-es":"study/selectividad/ebau","comunidad-propietarios-es":"life/hogar/comunidad","matrimonio-pareja-hecho-es":"money/derecho/derecho-familia","empleada-hogar-es":"money/derecho/laboral","reclamaciones-vuelos-es":"life/viajes/reclamaciones","alquiler-turistico-es":"money/inmobiliario/alquiler-inv","criptomonedas-hacienda-es":"money/impuestos/cripto","ahorro-inversion-es":"money/inversion/ahorro","seguro-hogar-coche-es":"money/seguros/hogar-coche"}};
  var UI = {"ko":{"unit":"종","trialNote":" (+ 체험판·무료 도구 {m}종)","searchNone":"조건에 맞는 상품이 없습니다. 다른 검색어나 분류로 찾아보세요.","more":"이 분류 전체 보기 →","lead":"분류별로 골라 담았습니다 — 각 분류의 최신 12종까지 먼저 보여 드립니다. 맨 아래 버튼을 누르면 그 분류 전체로 넘어갑니다.","note":"최신 {shown}종 먼저 · 전체 {total}종","tabsLess":"접기 ▴","tabsLessAria":"서적 분류 접기","tabsMoreByLevel":{"top":"서적 분류 더보기 ▾","mid":"서적 중분류 더보기 ▾","sub":"서적 소분류 더보기 ▾"},"backTop":"← 전체","backMid":"← 상위","sep":" › ","genreAria":"만화 장르별 보기","genreEmpty":"곧 신작 업데이트 예정","genres":{"all":"전체","comeback":"인생역전","romance":"로맨스","fantasy":"판타지","thriller":"스릴러·미스터리","life":"생활·실전"}},"en":{"unit":" titles","trialNote":" (+ {m} previews & free tools)","searchNone":"No matching titles. Try another word or category.","more":"See all in this category →","lead":"Picked by category — each section shows the first 12 titles. Tap the button at the bottom of a section to open the full category.","note":"First {shown} shown · {total} in all","tabsLess":"Less ▴","tabsLessAria":"Collapse categories","tabsMoreByLevel":{"top":"More book categories ▾","mid":"More subcategories ▾","sub":"More topics ▾"},"backTop":"← All","backMid":"← Up","sep":" › ","genreAria":"Comic genres","genreEmpty":"New titles coming soon","genres":{"all":"All","comeback":"Comeback","romance":"Romance","fantasy":"Fantasy","thriller":"Thriller & Mystery","life":"Life & Practical"}},"ja":{"unit":"点","trialNote":"（+ 体験版・無料ツール {m}点）","searchNone":"条件に合う商品がありません。別の言葉や分類でお試しください。","more":"この分類をすべて見る →","lead":"分類ごとに並べました — 各分類の最新12点までを先に表示しています。下のボタンでその分類の全商品へ。","note":"最新 {shown}点を表示 · 全{total}点","tabsLess":"閉じる ▴","tabsLessAria":"書籍分類を閉じる","tabsMoreByLevel":{"top":"書籍の大分類をもっと見る ▾","mid":"書籍の中分類をもっと見る ▾","sub":"書籍の小分類をもっと見る ▾"},"backTop":"← すべて","backMid":"← 上層","sep":" › ","genreAria":"漫画ジャンル別に見る","genreEmpty":"新作を近日公開予定","genres":{"all":"すべて","comeback":"人生逆転","romance":"ロマンス","fantasy":"ファンタジー","thriller":"サスペンス・推理","life":"生活・実用"}},"zh":{"unit":"件","trialNote":"（+ 試讀版・免費工具 {m} 件）","searchNone":"沒有符合條件的商品，換個詞或分類試試。","more":"查看此分類全部 →","lead":"按分類為您整理 — 每類先顯示最新 12 件，按下方按鈕即可看該分類全部。","note":"先顯示 {shown} 件 · 共 {total} 件","tabsLess":"收合 ▴","tabsLessAria":"收合書籍分類","tabsMoreByLevel":{"top":"查看更多書籍大分類 ▾","mid":"查看更多書籍中分類 ▾","sub":"查看更多書籍小分類 ▾"},"backTop":"← 全部","backMid":"← 上層","sep":" › ","genreAria":"漫畫類型","genreEmpty":"新作即將上線","genres":{"all":"全部","comeback":"逆襲人生","romance":"言情羅曼史","fantasy":"奇幻仙俠","thriller":"懸疑推理","life":"生活實戰"}},"de":{"unit":" Titel","trialNote":" (+ {m} Leseproben & Gratis-Tools)","searchNone":"Keine passenden Titel. Bitte ein anderes Wort oder eine andere Kategorie versuchen.","more":"Alle in dieser Kategorie →","lead":"Nach Kategorien sortiert — jede Sektion zeigt die ersten 12 Titel. Mit dem Button unten öffnen Sie die ganze Kategorie.","note":"Erste {shown} · {total} insgesamt","tabsLess":"Weniger ▴","tabsLessAria":"Kategorien schließen","tabsMoreByLevel":{"top":"Weitere Hauptkategorien ▾","mid":"Weitere Unterkategorien ▾","sub":"Weitere Themenbereiche ▾"},"backTop":"← Alle","backMid":"← Zurück","sep":" › ","genreAria":"Comic-Genres","genreEmpty":"Neue Titel bald verfügbar","genres":{"all":"Alle","comeback":"Comeback","romance":"Romance","fantasy":"Fantasy","thriller":"Thriller & Mystery","life":"Alltag"}},"fr":{"unit":" titres","trialNote":" (+ {m} extraits & outils gratuits)","searchNone":"Aucun titre correspondant. Essayez un autre mot ou une autre catégorie.","more":"Voir toute cette catégorie →","lead":"Par catégorie — chaque section montre les 12 premiers titres. Le bouton en bas ouvre toute la catégorie.","note":"Premiers {shown} · {total} au total","tabsLess":"Moins ▴","tabsLessAria":"Réduire les catégories","tabsMoreByLevel":{"top":"Plus de catégories principales ▾","mid":"Plus de sous-catégories ▾","sub":"Plus de thèmes ▾"},"backTop":"← Tout","backMid":"← Retour","sep":" › ","genreAria":"Genres BD","genreEmpty":"Nouveaux titres bientôt","genres":{"all":"Tout","comeback":"Revanche","romance":"Romance","fantasy":"Fantasy","thriller":"Thriller & Mystère","life":"Vie pratique"}},"es":{"unit":" títulos","trialNote":" (+ {m} extractos y herramientas gratis)","searchNone":"No hay títulos que coincidan. Prueba otra palabra o categoría.","more":"Ver toda esta categoría →","lead":"Por categoría — cada sección muestra los 12 primeros títulos. El botón de abajo abre la categoría completa.","note":"Primeros {shown} · {total} en total","tabsLess":"Menos ▴","tabsLessAria":"Cerrar categorías","tabsMoreByLevel":{"top":"Más categorías principales ▾","mid":"Más subcategorías ▾","sub":"Más temas ▾"},"backTop":"← Todo","backMid":"← Atrás","sep":" › ","genreAria":"Géneros de cómic","genreEmpty":"Nuevos títulos próximamente","genres":{"all":"Todos","comeback":"Revancha","romance":"Romance","fantasy":"Fantasía","thriller":"Thriller y Misterio","life":"Vida práctica"}}};
  var ALL_LABEL = {"ko":"전체","en":"All","ja":"すべて","zh":"全部","de":"Alle","fr":"Tout","es":"Todo"};

  var SHOW_LIMIT = 12;
  var GENRE_ORDER = ["all", "comeback", "romance", "fantasy", "thriller", "life"];
  var HASH_ALIAS = {
    cert: "cert", certs: "cert", civil: "cert",
    lang: "__lang", career: "__lang", toeic: "__lang", ncs: "__lang", langjob: "__lang", conv: "__lang",
    study: "study", csat: "study", exam: "study", sat: "study", school: "study",
    money: "money", biz: "money", hitbook: "money", akiya: "money", foreclosure: "__legal",
    ai: "ai", kit: "ai", hitkit: "ai", "new-kit": "ai", new: "ai", "new-zh": "ai",
    ebook: "ai", ebooks: "ai", book: "ai", books: "ai", guide: "ai", guides: "ai",
    webtoon: "webtoon", comic: "webtoon", comics: "webtoon", webtoons: "webtoon", manga: "webtoon", cartoon: "webtoon",
    life: "life", health: "life", food: "life", pet: "life",
    game: "game", games: "game", hobby: "game", go: "game", baduk: "game", holdem: "game", poker: "game", chess: "game",
    fairy: "fairy", fairytale: "fairy", audio: "fairy", story: "fairy", tale: "fairy",
    free: "free", sample: "free", samples: "free"
  };

  function loc() {
    var l = String(document.documentElement.getAttribute("lang") || "ko").toLowerCase();
    if (l.indexOf("zh") === 0) return "zh";
    if (l.indexOf("ja") === 0) return "ja";
    if (l.indexOf("en") === 0) return "en";
    if (l.indexOf("de") === 0) return "de";
    if (l.indexOf("fr") === 0) return "fr";
    if (l.indexOf("es") === 0) return "es";
    return "ko";
  }

  /* 무료 보기 버튼(span[data-card-free-href]) → 카드 링크 대신 무료 열람으로 이동 (구 maintabs 이식) */
  function bindCardFree() {
    if (window.__cardFreeBound) return; window.__cardFreeBound = 1;
    document.addEventListener("click", function (e) {
      var el = e.target && e.target.closest ? e.target.closest("[data-card-free-href]") : null;
      if (!el) return;
      e.preventDefault(); e.stopPropagation();
      /* W151-73592 — '무료 보기'는 먼저 상세 페이지(PDP)로: 카드 링크(a[href]) 우선, 없을 때만 data-card-free-href */
      var __cardA = el.closest ? el.closest("a[href]") : null;
      var href = (__cardA && __cardA.getAttribute("href")) || el.getAttribute("data-card-free-href");
      if (href) window.location.href = href;
    }, true);
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Enter" && e.key !== " ") return;
      var el = e.target && e.target.closest ? e.target.closest("[data-card-free-href]") : null;
      if (!el) return;
      e.preventDefault(); e.stopPropagation();
      /* W151-73592 — '무료 보기'는 먼저 상세 페이지(PDP)로: 카드 링크(a[href]) 우선, 없을 때만 data-card-free-href */
      var __cardA = el.closest ? el.closest("a[href]") : null;
      var href = (__cardA && __cardA.getAttribute("href")) || el.getAttribute("data-card-free-href");
      if (href) window.location.href = href;
    }, true);
  }

  var OLD_TAB_FALLBACK = { comic: "webtoon", kit: "ai", cert: "cert", money: "money", fairy: "fairy", book: "ai", free: "free" };

  function slugOf(card) {
    var h = (card.getAttribute("href") || "").split("#")[0].split("?")[0];
    var m = h.match(/\/p\/(?:ko|en|ja|zh|de|fr|es)\/([^\/]+)\.html$/);
    return m ? m[1] : "";
  }

  function boot() {
    bindCardFree();
    var nav = document.getElementById("maintabs");
    var grid = document.getElementById("catalogGrid");
    if (!nav || !grid) return;

    var lang = loc();
    var C = TAX[lang] || TAX.en;
    var T = UI[lang] || UI.en;
    var MAP = BOOKS[lang] || {};
    var tabOrder = ["all"].concat(C.order);          /* 계획 순서: all → 국가별 order(passes 포함) */
    var search = document.getElementById("msearch");
    var countEl = document.getElementById("mcount");
    var emptyEl = document.getElementById("mempty");
    var cards = Array.prototype.slice.call(grid.querySelectorAll("a.card"));
    var header = document.querySelector(".topbar") || document.querySelector("header");
    var passesEl = document.getElementById("passes");

    var genreBar = document.getElementById("comicGenres");
    var genreEmpty = document.getElementById("comicGenreEmpty");
    if (!genreBar) {
      genreBar = document.createElement("div");
      genreBar.id = "comicGenres";
      genreBar.className = "comic-genres notranslate";
      genreBar.setAttribute("role", "tablist");
      genreBar.setAttribute("translate", "no");
      genreBar.hidden = true;
      grid.parentNode.insertBefore(genreBar, grid);
    }
    if (!genreEmpty) {
      genreEmpty = document.createElement("p");
      genreEmpty.id = "comicGenreEmpty";
      genreEmpty.className = "cgenre-empty notranslate";
      genreEmpty.setAttribute("translate", "no");
      genreEmpty.hidden = true;
      genreBar.parentNode.insertBefore(genreEmpty, genreBar.nextSibling);
    }

    function isTrial(c) { return c.classList.contains("card--trial") || c.hasAttribute("data-trial"); }
    function genresOf(c) {
      var s = c.getAttribute("data-comic-genre") || "";
      return s ? s.split(/\s+/) : [];
    }

    /* 카드 → 경로("top/mid/sub"): 슬러그 매핑(100%) 우선, 비도서(체험판·무료 도구)는 free */
    function pathOf(c) {
      if (c.__cnPath) return c.__cnPath;
      var s = slugOf(c);
      var p = s && MAP[s];
      if (!p) {
        if (isTrial(c)) p = "free";
        else {
          var dt = (c.getAttribute("data-tabs") || "").split(/\s+/);
          for (var i = 0; i < dt.length; i++) { if (OLD_TAB_FALLBACK[dt[i]]) { p = OLD_TAB_FALLBACK[dt[i]]; break; } }
        }
      }
      if (!p) p = "free";
      var top = p.split("/")[0];
      if (tabOrder.indexOf(top) === -1 || top === "passes") p = "free";
      c.__cnPath = p;
      return p;
    }
    function catOf(c) { return pathOf(c).split("/")[0]; }
    function midOf(c) { var a = pathOf(c).split("/"); return a[1] || ""; }
    function subOf(c) { var a = pathOf(c).split("/"); return a[2] || ""; }

    function stripLabelIco(s) {
      /* 2026-12-23 사용자 지시 — 분류 칩 앞의 작은 이모지(🎓📚📘…)를 표시에서만 제거(데이터·id·트리·필터 로직은 그대로). */
      return String(s == null ? "" : s).replace(/^[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{2190}-\u{21FF}\u{FE0F}\u{200D}]+\s*/u, "");
    }
    function labelOf(k) {
      if (k === "all") return ALL_LABEL[lang] || ALL_LABEL.en || "All";
      return stripLabelIco((C.labels && C.labels[k]) || k);
    }
    function treeOf(k) { return (C.tree && C.tree[k]) || []; }
    function findMid(k, m) {
      var mids = treeOf(k);
      for (var i = 0; i < mids.length; i++) if (mids[i][0] === m) return mids[i];
      return null;
    }
    function midLabel(k, m) { var o = findMid(k, m); return o ? o[1] : ""; }
    function subsOf(k, m) { var o = findMid(k, m); return (o && o[2]) || []; }
    function subLabel(k, m, s) {
      var subs = subsOf(k, m);
      for (var i = 0; i < subs.length; i++) if (subs[i][0] === s) return subs[i][1];
      return "";
    }

    function countUnit() { return T.unit || ""; }

    var counts = { all: 0 };
    tabOrder.forEach(function (k) { if (k !== "all") counts[k] = 0; });
    var midCounts = {}, subCounts = {};
    cards.forEach(function (c) {
      var a = pathOf(c).split("/");
      var k = a[0], m = a[1] || "", s = a[2] || "";
      if (counts[k] !== undefined && !isTrial(c)) counts[k]++;   /* 2026-12-24 Wave 9 #70763 — 무료 칩 숫자 = 실제 무료 도서만(체험판·무료 도구 제외) → 전체 합계와 일치 */
      if (!isTrial(c)) counts.all++;
      if (m) {
        var km = k + "|" + m;
        midCounts[km] = (midCounts[km] || 0) + 1;
        if (s) subCounts[km + "|" + s] = (subCounts[km + "|" + s] || 0) + 1;
      }
    });
    function midCount(k, m) { return midCounts[k + "|" + m] || 0; }
    function subCount(k, m, s) { return subCounts[k + "|" + m + "|" + s] || 0; }

    /* 웹툰 장르별 카운트 */
    var comicCards = cards.filter(function (c) { return catOf(c) === "webtoon"; });
    var gcounts = { all: comicCards.length };
    GENRE_ORDER.forEach(function (g) { if (g !== "all") gcounts[g] = 0; });
    comicCards.forEach(function (c) {
      genresOf(c).forEach(function (g) { if (gcounts[g] !== undefined) gcounts[g]++; });
    });

    /* 분류별 쇼케이스 컨테이너 — '전체' 탭(검색어 없음)에서만 보인다 */
    var showcase = document.createElement("div");
    showcase.id = "catShowcase";
    showcase.className = "catshow";
    showcase.hidden = true;
    grid.parentNode.insertBefore(showcase, grid.nextSibling);

    var cur = "all";     /* 대분류 id | "all" */
    var mid = null;      /* 중분류 id | null */
    var sub = null;      /* 소분류 id | null */
    var genre = "all";
    var q = "";
    /* sweep-fix-2026-12-24 — SEO-07/08: 검색 정규화(악센트·발음기호 무시) + 한국어 별칭(토익↔TOEIC 등) */
    function knFold(s) {
      s = String(s == null ? "" : s).toLowerCase();
      if (s.normalize) { try { s = s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").normalize("NFC"); } catch (e) {} }
      return s.replace(/ß/g, "ss").replace(/ø/g, "o").replace(/æ/g, "ae").replace(/œ/g, "oe")
              .replace(/đ/g, "d").replace(/ł/g, "l").replace(/\s+/g, " ");
    }
    var KN_ALIAS = {
      "토익": "toeic", "토익스피킹": "toeic speaking", "토익 스피킹": "toeic speaking",
      "토플": "toefl", "아이엘츠": "ielts", "에이디에스피": "adsp", "에스큐엘디": "sqld", "씨에프피": "cfp",
      "한국사능력검정시험": "한능검"
    };
    var KN_ALIAS_REV = { "toeic": "토익", "toefl": "토플", "ielts": "아이엘츠", "adsp": "에이디에스피", "sqld": "에스큐엘디", "cfp": "씨에프피" };
    function knNeedles(qq) {
      var base = knFold(qq).trim();
      var out = [base];
      if (!base) return out;
      if (KN_ALIAS[base]) out.push(knFold(KN_ALIAS[base]));
      if (KN_ALIAS_REV[base]) out.push(knFold(KN_ALIAS_REV[base]));
      var sp = base.split(" ");
      if (sp.length > 1 && KN_ALIAS[sp[0]]) out.push(knFold(KN_ALIAS[sp[0]] + " " + sp.slice(1).join(" ")));
      return out;
    }
    function knHay(c) {
      if (c._knHay == null) c._knHay = knFold(c.textContent);
      return c._knHay;
    }
    var narrowMq = window.matchMedia ? window.matchMedia("(max-width:720px)") : null;
    var tabsExpanded = false;

    function isNarrow() { return narrowMq ? narrowMq.matches : (window.innerWidth <= 720); }
    function tabButtons() { return Array.prototype.slice.call(nav.querySelectorAll("button.mtab")); }

    function liveSubs(k, m) {
      return subsOf(k, m).filter(function (s) { return subCount(k, m, s[0]) > 0; });
    }
    function level() {
      if (cur === "all") return 0;
      if (!mid) return 1;
      return liveSubs(cur, mid).length ? 2 : 1;
    }
    function moreLabel() {
      var M = T.tabsMoreByLevel || {};
      var lv = level();
      if (lv === 0) return M.top || T.tabsMore || "More";
      if (lv === 1) return M.mid || T.tabsMore || "More";
      return M.sub || T.tabsMore || "More";
    }
    function lessLabel() { return T.tabsLess || "Less"; }
    function stripArrow(t) { return String(t).replace(/\s*[▾▼▴▲]\s*$/, ""); }

    function topChip(k) {
      if (k === "all") {
        return '<button type="button" class="mtab" role="tab" data-tab="all" aria-selected="' +
          (cur === "all" ? "true" : "false") + '">' + labelOf("all") + "<em>" + counts.all + "</em></button>";
      }
      if (k === "passes") {
        if (!passesEl) return "";
        return '<a class="mtab" data-cat-link="passes" href="#passes">' + labelOf("passes") + "</a>";
      }
      var n = counts[k] || 0;
      if (!n) return "";                           /* 0권 대분류·미사용 분류는 고객 화면에서 숨김 */
      return '<button type="button" class="mtab" role="tab" data-tab="' + k + '" aria-selected="' +
        (cur === k ? "true" : "false") + '">' + labelOf(k) + "<em>" + n + "</em></button>";
    }

    function buildNav() {
      var lv = level();
      var html = "";
      if (lv === 0) {
        html = tabOrder.map(topChip).join("");
      } else if (lv === 1) {
        html += '<button type="button" class="mtab mtab--back" data-cn-back="top">' + (T.backTop || "←") + "</button>";
        var mids = treeOf(cur);
        if (mids.length) {
          var live = mids.filter(function (m) { return midCount(cur, m[0]) > 0; });
          if (live.length) {
            html += live.map(function (m) {
              return '<button type="button" class="mtab" role="tab" data-mid="' + m[0] + '" aria-selected="' +
                (mid === m[0] ? "true" : "false") + '">' + m[1] + "<em>" + midCount(cur, m[0]) + "</em></button>";
            }).join("");
          } else {
            html += '<button type="button" class="mtab" role="tab" data-tab-cur="1" aria-selected="true">' +
              labelOf(cur) + "<em>" + (counts[cur] || 0) + "</em></button>";
          }
        } else {
          html += '<button type="button" class="mtab" role="tab" data-tab-cur="1" aria-selected="true">' +
            labelOf(cur) + "<em>" + (counts[cur] || 0) + "</em></button>";
        }
      } else {
        html += '<button type="button" class="mtab mtab--back" data-cn-back="mid">' + (T.backMid || "←") + "</button>";
        html += liveSubs(cur, mid).map(function (s) {
          return '<button type="button" class="mtab" role="tab" data-sub="' + s[0] + '" aria-selected="' +
            (sub === s[0] ? "true" : "false") + '">' + s[1] + "<em>" + subCount(cur, mid, s[0]) + "</em></button>";
        }).join("");
      }
      html += '<button type="button" class="mtabs__toggle" data-cn-tabs-toggle="1" aria-expanded="false" aria-controls="maintabs">' +
        moreLabel() + "</button>";
      nav.innerHTML = html;
      nav.classList.remove("is-open", "is-collapsed");
      var tg = nav.querySelector(".mtabs__toggle");
      if (tg) tg.setAttribute("aria-label", stripArrow(moreLabel()));
    }

    function layoutTabs() {
      var btns = tabButtons();
      var toggle = nav.querySelector(".mtabs__toggle");
      var passLink = nav.querySelector('a.mtab[data-cat-link]');
      if (!toggle) return;
      /* 2026-12-24 Wave3 (#68631 #68700) — PC·모바일 공통 1줄 접힘/펼침:
         폭에 들어가는 칩만 한 줄로 보여 주고 끝에 '서적 분류 더보기 ▾ / 접기 ▴' 토글을 둔다.
         모두 한 줄에 들어가면 토글을 숨기고 전부 표시한다. */
      toggle.removeAttribute("data-cn-hide");
      toggle.textContent = stripArrow(tabsExpanded ? lessLabel() : moreLabel());
      toggle.setAttribute("aria-label", tabsExpanded ? (T.tabsLessAria || stripArrow(lessLabel())) : stripArrow(moreLabel()));
      toggle.setAttribute("aria-expanded", tabsExpanded ? "true" : "false");
      btns.forEach(function (b) { b.classList.remove("mtab--off"); });
      if (passLink) passLink.classList.remove("mtab--off");
      nav.classList.remove("is-open");
      nav.classList.add("is-collapsed");
      var cs = window.getComputedStyle(nav);
      var gap = parseFloat(cs.columnGap || cs.gap) || 6;
      var padL = parseFloat(cs.paddingLeft) || 0, padR = parseFloat(cs.paddingRight) || 0;
      var innerW = nav.clientWidth - padL - padR;
      var allBtns = btns.slice();
      if (passLink) allBtns.push(passLink);
      var widths = allBtns.map(function (b) { return b.getBoundingClientRect().width; });
      var totalAll = 0;
      for (var k = 0; k < widths.length; k++) totalAll += widths[k] + (k ? gap : 0);
      if (totalAll <= innerW + 0.5) {
        toggle.setAttribute("data-cn-hide", "1");
        toggle.setAttribute("aria-expanded", "false");
        return;
      }
      if (tabsExpanded) {
        nav.classList.remove("is-collapsed"); nav.classList.add("is-open");
        return;
      }
      if (passLink) passLink.classList.add("mtab--off");
      var avail = innerW - toggle.offsetWidth - gap - 2;
      var bw = btns.map(function (b) { return b.getBoundingClientRect().width; });
      var visible = [], used = 0;
      for (var i = 0; i < btns.length; i++) {
        var add = (visible.length ? gap : 0) + bw[i];
        if (used + add > avail) break;
        visible.push(i); used += add;
      }
      var active = nav.querySelector('button.mtab[aria-selected="true"]');
      var ai = active ? btns.indexOf(active) : -1;
      if (ai >= 0 && visible.indexOf(ai) === -1) {
        while (visible.length > 1 && used + gap + bw[ai] > avail) {
          var d = visible.pop();
          used -= bw[d] + (visible.length ? gap : 0);
        }
        if (used + (visible.length ? gap : 0) + bw[ai] <= avail) { visible.push(ai); visible.sort(function (a, b) { return a - b; }); }
      }
      btns.forEach(function (b, idx) { if (visible.indexOf(idx) === -1) b.classList.add("mtab--off"); });
    }

    function buildGenres() {
      var G = T.genres || UI.en.genres;
      genreBar.setAttribute("aria-label", T.genreAria || "Comic genres");
      genreBar.innerHTML = GENRE_ORDER.map(function (g) {
        return '<button type="button" class="cgenre" role="tab" data-genre="' + g + '" aria-selected="' +
          (genre === g ? "true" : "false") + '">' + G[g] + "<em>" + (gcounts[g] || 0) + "</em></button>";
      }).join("");
    }

    function syncGenreBar() {
      var show = (cur === "webtoon");
      if (show && !genreBar.childNodes.length) buildGenres();
      if (genreBar.hidden === show) genreBar.hidden = !show;
      if (genreEmpty && !show) genreEmpty.hidden = true;
      Array.prototype.forEach.call(genreBar.querySelectorAll("button[data-genre]"), function (b) {
        b.setAttribute("aria-selected", b.getAttribute("data-genre") === genre ? "true" : "false");
      });
    }

    function buildShowcase() {
      if (showcase.childNodes.length) return;
      var html = '<p class="catshow__lead">' + T.lead + "</p>";
      C.order.forEach(function (k) {
        if (k === "passes") return;
        var list = cards.filter(function (c) {
          return catOf(c) === k && !isTrial(c);   /* 2026-12-24 Wave 9 #70763 — 쇼케이스 무료 섹션도 실제 무료 도서만 */
        });
        if (!list.length) return;
        var n = list.length;
        var take = list.slice(0, SHOW_LIMIT);
        html += '<section class="catshow__sec" data-shw="' + k + '" aria-labelledby="shw-' + k + '">' +
          '<div class="catshow__head"><h2 class="catshow__title" id="shw-' + k + '">' + labelOf(k) + "<em>" + n + countUnit() + "</em></h2>" +
          '<p class="catshow__note">' + String(T.note).replace("{shown}", take.length).replace("{total}", n) + "</p></div>" +
          '<div class="catshow__grid">' + take.map(function (c) {
            var k2 = c.cloneNode(true);
            k2.classList.remove("mhide");
            k2.classList.remove("min");
            return k2.outerHTML;
          }).join("") + "</div>" +
          '<button type="button" class="catshow__more" data-tab-open="' + k + '">' + T.more +
          " <span>" + labelOf(k) + " " + n + countUnit() + "</span></button>" +
          "</section>";
      });
      showcase.innerHTML = html;
    }

    function pathLabel() {
      var s = labelOf(cur);
      if (mid) { var ml = midLabel(cur, mid); if (ml) s += (T.sep || " › ") + ml; }
      if (sub) { var sl = subLabel(cur, mid, sub); if (sl) s += (T.sep || " › ") + sl; }
      return s;
    }

    function apply(animate) {
      var qq = q.trim().toLowerCase();
      var needles = qq ? knNeedles(qq) : null;
      var showAll = (cur === "all") && !qq;
      if (showAll) buildShowcase();
      showcase.hidden = !showAll;
      grid.hidden = showAll;
      var shown = 0;
      cards.forEach(function (c) {
        var ok;
        if (cur === "all") ok = !isTrial(c);
        else {
          ok = (catOf(c) === cur);
          if (ok && mid && midOf(c) !== mid) ok = false;
          if (ok && sub && subOf(c) !== sub) ok = false;
        }
        if (ok && cur === "webtoon" && genre !== "all") ok = genresOf(c).indexOf(genre) !== -1;
        if (ok && qq) {
          var hay = knHay(c);
          ok = false;
          for (var ni = 0; ni < needles.length; ni++) {
            if (needles[ni] && hay.indexOf(needles[ni]) !== -1) { ok = true; break; }
          }
        }
        if (ok) {
          c.classList.remove("mhide");
          if (animate) { c.classList.remove("min"); void c.offsetWidth; c.classList.add("min"); }
          shown++;
        } else {
          c.classList.add("mhide");
          c.classList.remove("min");
        }
      });
      var gempty = !!(cur === "webtoon" && genre !== "all" && shown === 0);
      if (emptyEl) emptyEl.hidden = gempty || shown > 0;
      if (genreEmpty) {
        genreEmpty.hidden = !gempty;
        if (gempty) genreEmpty.textContent = T.genreEmpty || "";
      }
      if (countEl) {
        if (qq) countEl.textContent = "“" + q.trim() + "” — " + shown + countUnit();
        else {
          /* 2026-12-24 Wave 9 #70763 — 무료 탭: 실제 무료 N종 + 체험판·무료 도구 M종(계속 클릭 가능) 안내 */
          var baseN = (cur === "free" && counts.free !== undefined) ? counts.free : shown;
          var cText = pathLabel() + " " + baseN + countUnit();
          if (cur === "free" && shown > baseN) cText += String(T.trialNote || "").replace("{m}", shown - baseN).replace("{n}", shown);
          countEl.textContent = cText;
        }
      }
      Array.prototype.forEach.call(nav.querySelectorAll("button.mtab"), function (b) {
        if (b.hasAttribute("data-tab")) b.setAttribute("aria-selected", b.getAttribute("data-tab") === cur ? "true" : "false");
        else if (b.hasAttribute("data-mid")) b.setAttribute("aria-selected", b.getAttribute("data-mid") === mid ? "true" : "false");
        else if (b.hasAttribute("data-sub")) b.setAttribute("aria-selected", b.getAttribute("data-sub") === sub ? "true" : "false");
      });
    }

    /* 실제로 화면 맨 위에 고정되는 헤더만 높이로 인정한다. 지금 store 페이지는 마스터 프레임(#mpf)이 상단을 맡고
       원래 header.topbar는 display:none 이라 스크롤하면 헤더가 사라진다 — 이때 sticky 분류 바를 56px 아래로
       띄우면 빈틈이 생기므로 --hdr 를 0px 로 내려 바를 화면 맨 위에 붙인다. (topbar 가 sticky 로 보이는 페이지는 그 높이) */
    function topbarH() {
      if (!header) return 0;
      var cs = window.getComputedStyle ? window.getComputedStyle(header) : null;
      if (cs && (cs.display === "none" || cs.visibility === "hidden")) return 0;
      var pos = cs ? cs.position : "";
      if (pos !== "sticky" && pos !== "fixed") return 0;
      return (cs && cs.display === "contents") ? 0 : Math.round(header.getBoundingClientRect().height);
    }
    function stickyExtraH() {
      var h = 0;
      var cs = window.getComputedStyle ? window.getComputedStyle(nav) : null;
      if (cs && (cs.position === "sticky" || cs.position === "fixed")) h += Math.round(nav.getBoundingClientRect().height);
      if (cur === "webtoon" && genreBar && !genreBar.hidden) {
        var cs2 = window.getComputedStyle ? window.getComputedStyle(genreBar) : null;
        if (cs2 && (cs2.position === "sticky" || cs2.position === "fixed")) h += Math.round(genreBar.getBoundingClientRect().height);
      }
      return h;
    }
    function firstVisibleCard() {
      if (!showcase.hidden) {
        var sc = showcase.querySelector("a.card");
        if (sc) return sc;
      }
      for (var i = 0; i < cards.length; i++) {
        if (!cards[i].classList.contains("mhide")) return cards[i];
      }
      return null;
    }
    function absTop(el) {
      var y = 0, n = el;
      while (n) { y += n.offsetTop || 0; n = n.offsetParent; }
      return y;
    }
    function scrollToFirst(smooth) {
      var target = firstVisibleCard();
      if (!target) target = document.getElementById("catalog");
      if (!target) return;
      var y = Math.round(absTop(target) - topbarH() - stickyExtraH() - 12);
      if (y < 0) y = 0;
      try { window.scrollTo({ top: y, left: 0, behavior: smooth ? "smooth" : "auto" }); }
      catch (e) { window.scrollTo(0, y); }
    }

    function rebuild(animate) {
      buildNav();
      apply(animate !== false);
      syncHdr();
      layoutTabs();
    }

    function setTop(k, animate) {
      if (k !== "all" && (tabOrder.indexOf(k) === -1 || k === "passes" || !counts[k])) k = "all";
      cur = k; mid = null; sub = null;
      if (cur !== "webtoon") genre = "all";
      tabsExpanded = false;
      syncGenreBar();
      rebuild(animate);
    }
    function setMid(m, animate) {
      if (cur === "all") return;
      if (m && m === mid) m = null;                 /* 같은 중분류를 다시 누르면 해제(대분류 전체로) */
      if (m && !findMid(cur, m)) m = null;
      if (m && !midCount(cur, m)) m = null;
      mid = m; sub = null;
      tabsExpanded = false;
      rebuild(animate);
    }
    function setSub(s, animate) {
      if (cur === "all" || !mid) return;
      var ok = subsOf(cur, mid).some(function (x) { return x[0] === s; });
      if (!ok || !subCount(cur, mid, s)) return;
      if (s === sub) { sub = null; } else { sub = s; }
      tabsExpanded = false;
      rebuild(animate);
    }
    function goBack() {
      if (level() === 2) setMid(null, true);
      else setTop("all", true);
    }

    nav.addEventListener("click", function (e) {
      function closest(sel) { return e.target && e.target.closest ? e.target.closest(sel) : null; }
      var tg = closest("button[data-cn-tabs-toggle]");
      if (tg) { tabsExpanded = !tabsExpanded; layoutTabs(); syncHdr(); return; }
      var bk = closest("button[data-cn-back]");
      if (bk) { goBack(); scrollToFirst(true); return; }
      var tb = closest("button[data-tab]");
      if (tb) { setTop(tb.getAttribute("data-tab"), true); scrollToFirst(true); return; }
      var mb = closest("button[data-mid]");
      if (mb) { setMid(mb.getAttribute("data-mid"), true); scrollToFirst(true); return; }
      var sb = closest("button[data-sub]");
      if (sb) { setSub(sb.getAttribute("data-sub"), true); scrollToFirst(true); return; }
    });

    genreBar.addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("button[data-genre]") : null;
      if (!b) return;
      genre = b.getAttribute("data-genre") || "all";
      syncGenreBar(); apply(true); tabsExpanded = false; layoutTabs(); syncHdr();
    });

    showcase.addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("button[data-tab-open]") : null;
      if (!b) return;
      var k = b.getAttribute("data-tab-open");
      if (tabOrder.indexOf(k) === -1) return;
      setTop(k, true); scrollToFirst(true);
    });

    if (search) {
      var timer = null;
      search.addEventListener("input", function () {
        clearTimeout(timer);
        timer = setTimeout(function () {
          q = search.value || "";
          if (q.trim() && (cur !== "all" || mid || sub)) {
            cur = "all"; mid = null; sub = null; genre = "all";
            tabsExpanded = false;
            syncGenreBar();
            rebuild(true);
          } else {
            apply(true);
          }
        }, 100);
      });
    }

    function mapHash(hash) {
      var h = String(hash || "").replace(/^#/, "").split("?")[0].toLowerCase();
      if (!h || h.indexOf("/") === 0) return null;
      if (h === "all") return "all";
      if (h === "passes") return "passes";
      if (tabOrder.indexOf(h) !== -1) return counts[h] ? h : "all";
      var a = HASH_ALIAS[h];
      if (!a) return null;
      if (a === "__lang") a = (tabOrder.indexOf("lang") !== -1) ? "lang" : "cert";
      if (a === "__legal") a = (tabOrder.indexOf("legal") !== -1) ? "legal" : "money";
      if (a !== "all" && (tabOrder.indexOf(a) === -1 || a === "passes")) a = "all";
      if (a !== "all" && !counts[a]) a = "all";
      return a;
    }
    function goHash(hash) {
      var k = mapHash(hash);
      if (!k) return false;
      if (k === "passes") return false;   /* #passes 는 브라우저 기본 앵커 스크롤 */
      if (cur !== k) setTop(k, false);
      window.setTimeout(function () { scrollToFirst(false); }, 40);
      return true;
    }

    /* 2026-12-23 #10 — 🎫 플로팅 배지가 분류 바 바로 아래에 붙도록 "지금 상단에 달라붙어 있는 분류 바 높이"를 --catnav-h 로 내보낸다.
       분류 바가 아직 스크롤로 헤더 아래에 닿기 전이면 0px. 더보기를 펼쳐 바가 길어지면 실시간으로 다시 계산한다. */
    function syncCatnavH() {
      try {
        var cs = window.getComputedStyle ? window.getComputedStyle(nav) : null;
        var h = 0;
        if (cs && (cs.position === "sticky" || cs.position === "fixed")) {
          var r = nav.getBoundingClientRect();
          var hdr = topbarH();
          if (r.height > 0 && r.top <= hdr + 1) h = Math.round(r.height);
        }
        document.documentElement.style.setProperty("--catnav-h", h + "px");
      } catch (e) {}
    }
    function syncHdr() {
      var h = topbarH();
      document.documentElement.style.setProperty("--hdr", h + "px");
      var mh = Math.round(nav.getBoundingClientRect().height);
      if (mh > 0) document.documentElement.style.setProperty("--mtabs-h", mh + "px");
      if (genreBar && !genreBar.hidden) {
        var gh = Math.round(genreBar.getBoundingClientRect().height);
        if (gh > 0) document.documentElement.style.setProperty("--cgenre-h", gh + "px");
      } else {
        document.documentElement.style.setProperty("--cgenre-h", "0px");
      }
      syncCatnavH();
    }

    window.addEventListener("hashchange", function () { goHash(location.hash); });

    buildNav();
    buildGenres();
    syncGenreBar();
    apply(false);
    syncHdr();
    layoutTabs();
    if (narrowMq) {
      if (narrowMq.addEventListener) narrowMq.addEventListener("change", function () { layoutTabs(); syncHdr(); });
      else if (narrowMq.addListener) narrowMq.addListener(function () { layoutTabs(); syncHdr(); });
    }
    window.addEventListener("resize", function () { layoutTabs(); syncHdr(); });
    window.addEventListener("load", function () { layoutTabs(); syncHdr(); });
    try { if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { layoutTabs(); syncHdr(); }); } catch (e) {}
    window.setTimeout(function () { layoutTabs(); syncHdr(); }, 300);
    /* 스크롤로 분류 바가 상단에 달라붙는 순간 --catnav-h 갱신 (rAF 스로틀) */
    var cnScrollRaf = 0;
    window.addEventListener("scroll", function () {
      if (cnScrollRaf) return;
      if (window.requestAnimationFrame) cnScrollRaf = window.requestAnimationFrame(function () { cnScrollRaf = 0; syncCatnavH(); });
      else { cnScrollRaf = setTimeout(function () { cnScrollRaf = 0; syncCatnavH(); }, 60); }
    }, { passive: true });
    try {
      if (window.ResizeObserver) {
        var cnRO = new ResizeObserver(function () { syncHdr(); });
        cnRO.observe(nav);
      }
    } catch (e) {}

    if (location.hash.length > 1) {
      var mapped = goHash(location.hash);
      if (mapped) window.setTimeout(function () { goHash(location.hash); }, 80);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { window.setTimeout(boot, 0); });
  } else {
    window.setTimeout(boot, 0);
  }
})();
