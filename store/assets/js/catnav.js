/* KORENART PRESS — 7개국 네이티브 서점 대분류(catnav.js) — 2026-12-22 개편
   7개국(ko·en·ja·zh·de·fr·es)이 같은 category id(cert·lang·money·legal·ai·webtoon·life·game·fairy·free·passes)를
   쓰고, 나라별로 쓰는 id·순서·현지어 라벨만 다르게 표시한다.
   - 578권(ko 188 · en 136 · ja 129 · zh 125) 슬러그→대분류 100% 매핑 + de/fr/es 현행 3종 = 581슬러그
   - store/{ko,en,ja,zh}/index.html 의 #maintabs / #catalogGrid / #msearch 를 제어한다:
     탭 필터·카운트 자동 계산 · 검색 · 웹툰 장르 바 · '전체' 분류별 쇼케이스(최대 12장) · 해시(#cert·#biz…) · 모바일 접힘
   - 카드의 분류는 href 의 /p/<lang>/<slug>.html 슬러그로만 판정한다(data-tabs 호환 fallback 유지).
   - 현지 오리지널이 아닌 카드(체험판·무료 도구, data-trial)는 'free' 로 묶는다.
*/
(function () {
  "use strict";

  /* 7개국 대분류 순서·현지어 라벨 (work/overseas-parity-audit-2026-12-22/catnav_7country_plan.json) */
  var COUNTRIES = {"ko":{"order":["cert","lang","money","ai","webtoon","life","game","fairy","free","passes"],"labels":{"cert":"🎓 자격증·공무원","lang":"🎧 어학·취업","money":"📘 돈·세금·재테크","ai":"🛠 실무 AI·키트","webtoon":"📱 웹툰","life":"🐾 생활·건강","game":"🎮 게임 쉽게 배우기","fairy":"🧒 명작 동화·오디오북","free":"🎁 무료","passes":"💎 구독"}},"en":{"order":["cert","money","legal","ai","webtoon","life","game","fairy","free","passes"],"labels":{"cert":"🎓 Exam Prep (Certifications & Tests)","money":"📘 Money, Taxes & Investing","legal":"⚖️ Legal & Real Estate","ai":"🛠 AI & Career Tools","webtoon":"📱 Comics","life":"🐾 Health & Living","game":"🎮 Game Guides","fairy":"🎧 Audio Tales","free":"🎁 Free","passes":"💎 Passes"}},"ja":{"order":["cert","money","ai","webtoon","life","game","fairy","free","passes"],"labels":{"cert":"🎓 資格・検定・公務員","money":"📘 マネー・税金・NISA","ai":"🛠 AI・ビジネス・副業","webtoon":"📱 マンガ","life":"🐾 暮らし・健康","game":"🎮 ゲーム攻略","fairy":"🎧 童話・オーディオ","free":"🎁 無料","passes":"💎 会員"}},"zh":{"order":["cert","money","ai","webtoon","life","game","fairy","free","passes"],"labels":{"cert":"🎓 國考・證照・檢定","money":"📘 理財・稅務・法拍","ai":"🛠 AI實戰・職場工具","webtoon":"📱 漫畫","life":"🐾 生活・健康","game":"🎮 遊戲攻略","fairy":"🎧 童話・有聲","free":"🎁 免費","passes":"💎 訂閱"}},"de":{"order":["cert","money","ai","webtoon","life","game","fairy","free","passes"],"labels":{"cert":"🎓 Prüfungen & IHK","money":"📘 Steuern, Recht & Finanzen","ai":"🛠 KI & Beruf","webtoon":"📱 Comics & Webtoons","life":"🐾 Alltag & Gesundheit","game":"🎮 Spiel-Anleitungen","fairy":"🎧 Märchen & Hörbücher","free":"🎁 Kostenlos","passes":"💎 Abo"}},"fr":{"order":["cert","money","ai","webtoon","life","game","fairy","free","passes"],"labels":{"cert":"🎓 Concours & Diplômes","money":"📘 Impôts, Droit & Patrimoine","ai":"🛠 IA & Travail","webtoon":"📱 BD & Webtoons","life":"🐾 Vie pratique & Santé","game":"🎮 Guides de jeux","fairy":"🎧 Contes & Livres audio","free":"🎁 Gratuit","passes":"💎 Abonnement"}},"es":{"order":["cert","money","ai","webtoon","life","game","fairy","free","passes"],"labels":{"cert":"🎓 Oposiciones y Exámenes","money":"📘 Autónomos, Impuestos y Ley","ai":"🛠 IA y Trabajo","webtoon":"📱 Cómics y Webtoons","life":"🐾 Salud y Día a día","game":"🎮 Guías de juegos","fairy":"🎧 Cuentos y Audiolibros","free":"🎁 Gratis","passes":"💎 Suscripción"}}};
  var BOOKS = {"ko":{"adsp-kr":"cert","ai-workflow":"ai","ai-writing-income":"ai","attraction-style":"ai","auction-dividend-d14":"webtoon","bigdata-analyst-kr":"cert","bizcalc-kit":"ai","blood-test-decoder":"ai","burnout-reset-21":"ai","cafe-cost-kit":"ai","calm-boundary":"ai","camping-car":"life","car-maintenance":"life","care-worker-kr":"cert","career-40-reset":"ai","cert-accounting":"cert","cert-baking-craftsman":"cert","cert-civil-admin":"cert","cert-civil-adminlaw":"cert","cert-civil-khistory":"cert","cert-civil-korean":"cert","cert-civil9-english":"cert","cert-comhal-1":"cert","cert-computer-skills-lv2":"cert","cert-comskill-kr":"cert","cert-confectionery-craftsman":"cert","cert-driver":"cert","cert-eip":"cert","cert-elec-kr":"cert","cert-electrical-engineer":"cert","cert-electrical":"cert","cert-electrician-craftsman":"cert","cert-engineer-info-processing":"cert","cert-fire-elec":"cert","cert-forklift-craftsman":"cert","cert-hazmat-craftsman":"cert","cert-hazmat-ind-eng":"cert","cert-industrial-safety":"cert","cert-info-proc-kr":"cert","cert-job-counselor-kr":"cert","cert-khistory-1st":"cert","cert-khistory-kr":"cert","cert-khistory":"cert","cert-korean-cooking-craftsman":"cert","cert-realestate2-kr":"cert","cert-realtor-1st":"cert","cert-realtor-all":"cert","cert-safety-kr":"cert","cert-social-worker-lv1":"cert","cert-sqld":"cert","client-ops-kit":"ai","coaching-class-kit":"ai","comic-money-escape":"webtoon","content-seo-kit":"ai","contract-check-kit":"ai","contract-shield":"ai","creator-kit":"ai","daily-law":"money","deep-sleep-routine":"ai","diet-fasting-kit":"ai","digital-asset-playbook":"ai","driver-license-kr":"cert","ecom-profit-kit":"ai","eldercare-guide":"ai","etf-dividend-start":"money","everyday-defense":"ai","fairy-bremen-musicians":"fairy","fairy-cinderella":"fairy","fairy-emperors-new-clothes":"fairy","fairy-hansel-gretel":"fairy","fairy-jack-and-the-beanstalk":"fairy","fairy-puss-in-boots":"fairy","fairy-red-riding-hood":"fairy","fairy-snow-white":"fairy","fairy-three-little-pigs":"fairy","fairy-thumbelina":"fairy","fairy-ugly-duckling":"fairy","family-talk-24":"ai","finance-kit":"ai","first-year-numbers":"ai","fitness-kit":"ai","focus-pomodoro-kit":"ai","food-chinese":"life","food-korean":"life","food-western":"life","food-world":"life","free-ai-prompts-15":"free","free-blood-sugar-sleep-reset":"free","free-money-leak-kit":"free","gift-inheritance-tax":"money","go-baduk-kr":"game","goal-sprint-kit":"ai","golf-90-kit":"life","gostop-guide-kr":"game","gut-health-reset":"ai","health-aging":"life","health-diabetes":"life","health-hyperlipidemia":"life","health-hypertension":"life","healthy-meeting-guide":"life","home-baking-25":"ai","home-reno-kit":"ai","housing-manager-kr":"cert","janggi-guide-kr":"game","janggi-kr":"game","jeonse-d30":"webtoon","jeonse-defense-kr":"money","jeonse-shield-kit":"money","job-interview-kit":"ai","kids-vocab-hanja":"life","kr-adopted-son-hidden-heir":"webtoon","kr-audit-whistleblower":"webtoon","kr-campus-secret-contract-love":"webtoon","kr-coachman-god-queen-fall":"webtoon","kr-contract-atelier-ceo":"webtoon","kr-contract-empress-second-chance":"webtoon","kr-coward-coach-champion":"webtoon","kr-driver-tycoon-wife-fall":"webtoon","kr-f-rank-hunter-chronicle":"webtoon","kr-janitor-creditor-chairman":"webtoon","kr-midnight-penthouse-owner":"webtoon","kr-regression-ledger":"webtoon","kr-returned-heiress-ceo":"webtoon","kr-secret-stake-51":"webtoon","kr-vip-ward-director":"webtoon","kr-yearend-tax":"money","lang-daily-conversations":"lang","loan-credit-refinance":"money","math-csat-kr":"cert","meal-prep-15":"ai","medical-claim-kit":"ai","meeting-notes-kit":"ai","money-leaks":"money","moving-house-kit":"ai","multi-lang-flashcard":"ai","music-hobby":"game","ncs-core":"lang","neck-back-reset":"ai","njob-tax-reverse":"webtoon","nursing-rn-kr":"cert","one-line-biz":"ai","parenting-teen-guide":"life","pension-tax-saving":"money","pet-care-guide":"life","pet-care-kit":"ai","phone-photo-reels":"ai","plant-care-kit":"life","poker-holdem-kr":"game","product-photo-kit":"ai","prompt-workbench-kit":"ai","quick-save-990":"money","quiet-closer":"ai","realestate-auction":"money","realestate-kit":"ai","resale-margin-kit":"ai","running-posture":"life","salary-split-plan":"money","self-interior":"life","seller-margin-dashboard":"ai","senior-care":"life","sheet-automation-30":"ai","shortform-ops":"ai","side-income-tracker":"ai","sidejob-tax-healthins":"money","sleep-condition-kit":"ai","small-team-hr-kit":"ai","sns-first-10k":"ai","social-worker-kr":"cert","sqld-kr":"cert","startup-kit":"ai","stock-chart-starter":"money","study-exam-kit":"ai","study-habit-kids":"ai","subscription-cut-kit":"ai","tax-acct-kr":"cert","tax-prep-kit":"ai","toeic-850-free":"free","toeic-850":"lang","toeic-900-kr":"lang","travel-bangkok-chiangmai":"life","travel-japan-cheat":"life","travel-kit":"ai","two-hour-focus":"ai","used-car-check":"life","video-prod-kit":"ai","wedding-event-kit":"ai","yutnori-guide-kr":"game","zero-ad-regulars":"ai"},"en":{"ai-workflow":"ai","ai-writing-income":"ai","aws-clf-en":"cert","aws-saa-en":"cert","azure-az104-en":"cert","bizcalc-kit":"money","blood-test-decoder":"life","burnout-reset-21":"life","cafe-cost-kit":"ai","calm-boundary":"ai","career-40-reset":"ai","cert-aws-aif-c01":"cert","cert-aws-clf-c02":"cert","cert-aws-saa-c03":"cert","cert-comptia-a-core2":"cert","cert-comptia-a-plus-220-1201":"cert","cert-comptia-netplus":"cert","cert-comptia-secplus":"cert","cert-pmp-en":"cert","cfa-l1-en":"cert","chess-en":"game","client-ops-kit":"ai","cna-care-en":"cert","coaching-class-kit":"ai","comic-money-escape":"webtoon","comptia-aplus-en":"cert","comptia-net-en":"cert","comptia-sec-en":"cert","content-seo-kit":"ai","contract-check-kit":"legal","contract-shield":"legal","cpa-far-en":"cert","creator-kit":"ai","deep-sleep-routine":"life","diet-fasting-kit":"life","digital-asset-playbook":"ai","ecom-profit-kit":"ai","eldercare-guide":"life","etf-dividend-start":"money","everyday-defense":"legal","fairy-bremen-musicians":"fairy","fairy-cinderella":"fairy","fairy-emperors-new-clothes":"fairy","fairy-hansel-gretel":"fairy","fairy-jack-and-the-beanstalk":"fairy","fairy-puss-in-boots":"fairy","fairy-red-riding-hood":"fairy","fairy-snow-white":"fairy","fairy-three-little-pigs":"fairy","fairy-thumbelina":"fairy","fairy-ugly-duckling":"fairy","family-talk-24":"life","finance-kit":"money","finra-sie-en":"cert","first-year-numbers":"ai","fitness-kit":"life","focus-pomodoro-kit":"ai","food-chinese":"life","food-korean":"life","food-western":"life","food-world":"life","free-ai-prompts-15":"free","free-blood-sugar-sleep-reset":"free","free-money-leak-kit":"free","go-en":"game","goal-sprint-kit":"ai","gut-health-reset":"life","health-aging":"life","health-diabetes":"life","health-hyperlipidemia":"life","health-hypertension":"life","home-baking-25":"life","home-reno-kit":"ai","jlpt-en":"cert","job-interview-kit":"ai","korean-topik1":"cert","lang-daily-conversations":"life","meal-prep-15":"life","medical-bill-audit":"webtoon","medical-claim-kit":"money","meeting-notes-kit":"ai","money-leaks":"money","moving-house-kit":"ai","multi-lang-flashcard":"ai","nclex-rn-en":"cert","neck-back-reset":"life","one-line-biz":"ai","pet-care-kit":"life","phone-photo-reels":"ai","poker-holdem-en":"game","prompt-workbench-kit":"ai","quick-save-099":"money","quiet-closer":"ai","realestate-kit":"legal","resale-margin-kit":"ai","salary-split-plan":"money","sat-math-en":"cert","sat-rw-en":"cert","sheet-automation-30":"ai","shortform-ops":"ai","side-income-tracker":"money","sleep-condition-kit":"life","small-team-hr-kit":"ai","sns-first-10k":"ai","startup-kit":"ai","stock-chart-starter":"money","study-exam-kit":"ai","study-habit-kids":"life","subscription-cut-kit":"ai","tax-prep-kit":"money","topik2-en":"cert","travel-kit":"ai","two-hour-focus":"ai","unpaid-invoice-72h":"webtoon","us-billionaire-clause":"webtoon","us-billionaire-mechanic-ex-bride":"webtoon","us-credit-mortgage-free":"legal","us-credit-mortgage":"legal","us-deposit-2x-reverse":"webtoon","us-foreclosure-taxlien":"legal","us-forgotten-veteran-tech-founder":"webtoon","us-freelancer-tax":"money","us-janitor-bought-bank":"webtoon","us-legal-shield":"legal","us-midnight-heiress":"webtoon","us-probono-majority-shareholder":"webtoon","us-realtor-en":"cert","us-rented-throat-master-tape":"webtoon","us-retirement-401k":"money","us-rival-editors-fake-fiance":"webtoon","us-secret-chef-empire":"webtoon","us-silent-alibi-courtroom":"webtoon","us-stolen-patent-direct":"webtoon","video-prod-kit":"ai","wedding-event-kit":"ai","zero-ad-regulars":"ai"},"ja":{"ai-workflow":"ai","ai-writing-income":"ai","bizcalc-kit":"money","blood-test-decoder":"life","boki2-jp":"cert","boki3-jp":"cert","burnout-reset-21":"life","cafe-cost-kit":"ai","calm-boundary":"ai","career-40-reset":"ai","cert-boki-jp":"cert","cert-fe-exam-jp":"cert","cert-fe-jp":"cert","cert-it-passport-jp":"cert","cert-otsu4-hazmat-jp":"cert","client-ops-kit":"ai","coaching-class-kit":"ai","comic-money-escape":"webtoon","content-seo-kit":"ai","contract-check-kit":"money","contract-shield":"money","creator-kit":"ai","deep-sleep-routine":"life","diet-fasting-kit":"life","digital-asset-playbook":"ai","ecom-profit-kit":"ai","eisei-jp":"cert","eldercare-guide":"life","etf-dividend-start":"money","everyday-defense":"money","fairy-bremen-musicians":"fairy","fairy-cinderella":"fairy","fairy-emperors-new-clothes":"fairy","fairy-hansel-gretel":"fairy","fairy-jack-and-the-beanstalk":"fairy","fairy-puss-in-boots":"fairy","fairy-red-riding-hood":"fairy","fairy-snow-white":"fairy","fairy-three-little-pigs":"fairy","fairy-thumbelina":"fairy","fairy-ugly-duckling":"fairy","family-talk-24":"life","finance-kit":"money","first-year-numbers":"ai","fitness-kit":"life","focus-pomodoro-kit":"ai","food-chinese":"life","food-korean":"life","food-western":"life","food-world":"life","fp2-jp":"cert","fp3-jp":"cert","free-ai-prompts-15":"free","free-blood-sugar-sleep-reset":"free","free-money-leak-kit":"free","go-igo-jp":"game","goal-sprint-kit":"ai","gut-health-reset":"life","gyoseishoshi-jp":"cert","health-aging":"life","health-diabetes":"life","health-hyperlipidemia":"life","health-hypertension":"life","holdem-jp":"game","home-baking-25":"life","home-reno-kit":"ai","job-interview-kit":"ai","jp-akiya-auction":"money","jp-appraiser-awakening":"webtoon","jp-banished-head-chef-ryotei":"webtoon","jp-divine-blacksmith-exile":"webtoon","jp-driver-hidden-zaibatsu":"webtoon","jp-expelled-hanabi-master-fireworks":"webtoon","jp-expelled-master-dyer-kimono":"webtoon","jp-isekai-apothecary-frontier":"webtoon","jp-original-sage-exile":"webtoon","jp-porter-dragon-knight":"webtoon","jp-rainy-station-architect-love":"webtoon","jp-shadow-bank-heiress":"webtoon","jp-tax-nisa-ja-free":"money","jp-tax-nisa-ja":"money","jp-unfair-dismissal-reverse":"webtoon","jp-unpaid-72h":"webtoon","jp-villainess-awake":"webtoon","kaigo-fukushi-jp":"cert","lang-daily-conversations":"life","mahjong-jp":"game","meal-prep-15":"life","medical-claim-kit":"money","meeting-notes-kit":"ai","money-leaks":"money","moving-house-kit":"ai","multi-lang-flashcard":"ai","neck-back-reset":"life","nursing-rn-jp":"cert","one-line-biz":"ai","otsu4-jp":"cert","pet-care-kit":"life","phone-photo-reels":"ai","prompt-workbench-kit":"ai","quick-save-200-jp":"money","quiet-closer":"ai","realestate-kit":"money","resale-margin-kit":"ai","salary-split-plan":"money","sharoushi-jp":"cert","sheet-automation-30":"ai","shogi-jp":"game","shoken-gaimuin-jp":"cert","shortform-ops":"ai","side-income-tracker":"money","sleep-condition-kit":"life","small-team-hr-kit":"ai","sns-first-10k":"ai","startup-kit":"ai","stock-chart-starter":"money","study-exam-kit":"ai","study-habit-kids":"life","subscription-cut-kit":"ai","taikyo-38":"webtoon","takken-jp":"cert","tax-prep-kit":"money","toeic-800-jp":"cert","toeic-900-jp":"cert","travel-kit":"ai","two-hour-focus":"ai","video-prod-kit":"ai","wedding-event-kit":"ai","zero-ad-regulars":"ai"},"zh":{"ai-workflow":"ai","ai-writing-income":"ai","bizcalc-kit":"money","blood-test-decoder":"life","bookkeeper-zh":"cert","burnout-reset-21":"life","cafe-cost-kit":"ai","calm-boundary":"ai","care-worker-zh":"cert","career-40-reset":"ai","client-ops-kit":"ai","coaching-class-kit":"ai","comic-money-escape":"webtoon","content-seo-kit":"ai","contract-check-kit":"money","contract-shield":"money","creator-kit":"ai","deep-sleep-routine":"life","diet-fasting-kit":"life","digital-asset-playbook":"ai","ecom-profit-kit":"ai","eldercare-guide":"life","etf-dividend-start":"money","everyday-defense":"money","fairy-bremen-musicians":"fairy","fairy-cinderella":"fairy","fairy-emperors-new-clothes":"fairy","fairy-hansel-gretel":"fairy","fairy-jack-and-the-beanstalk":"fairy","fairy-puss-in-boots":"fairy","fairy-red-riding-hood":"fairy","fairy-snow-white":"fairy","fairy-three-little-pigs":"fairy","fairy-thumbelina":"fairy","fairy-ugly-duckling":"fairy","family-talk-24":"life","finance-kit":"money","first-year-numbers":"ai","fitness-kit":"life","focus-pomodoro-kit":"ai","food-chinese":"life","food-korean":"life","food-western":"life","food-world":"life","free-ai-prompts-15":"free","free-blood-sugar-sleep-reset":"free","free-money-leak-kit":"free","go-zh":"game","goal-sprint-kit":"ai","gsat-chinese-zh":"cert","gsat-english-zh":"cert","gsat-math-zh":"cert","gut-health-reset":"life","health-aging":"life","health-diabetes":"life","health-hyperlipidemia":"life","health-hypertension":"life","hk-mpf-tax-rent":"money","home-baking-25":"life","home-reno-kit":"ai","jlpt-n1-zh":"cert","job-interview-kit":"ai","lang-daily-conversations":"life","meal-prep-15":"life","medical-claim-kit":"money","meeting-notes-kit":"ai","money-leaks":"money","moving-house-kit":"ai","multi-lang-flashcard":"ai","neck-back-reset":"life","nursing-rn-zh":"cert","one-line-biz":"ai","pet-care-kit":"life","phone-photo-reels":"ai","prompt-workbench-kit":"ai","quick-save-099-zh":"money","quiet-closer":"ai","realestate-kit":"money","resale-margin-kit":"ai","salary-split-plan":"money","sheet-automation-30":"ai","shortform-ops":"ai","side-income-tracker":"money","sleep-condition-kit":"life","small-team-hr-kit":"ai","sns-first-10k":"ai","startup-kit":"ai","stock-chart-starter":"money","study-exam-kit":"ai","study-habit-kids":"life","subscription-cut-kit":"ai","tax-prep-kit":"money","toeic-850-zh":"cert","toeic-900-zh":"cert","tour-guide-zh":"cert","travel-kit":"ai","tw-broken-meridian-sword-sect-zh":"webtoon","tw-campus-band-first-love-zh":"webtoon","tw-civil-admin-zh":"cert","tw-deposit-defense":"webtoon","tw-empire-counter-zh":"webtoon","tw-etf-cashflow-free":"money","tw-etf-cashflow":"money","tw-foreclosure":"money","tw-golden-eye-auction-zh":"webtoon","tw-golden-lion-return-zh":"webtoon","tw-hidden-heir-board-zh":"webtoon","tw-hidden-master-tea-empire-zh":"webtoon","tw-inheritance-3m":"webtoon","tw-labor-tax-zh":"money","tw-life-ins-zh":"cert","tw-miracle-healer-zh":"webtoon","tw-mountain-god-porter-zh":"webtoon","tw-nightmarket-chef-secret-recipe-zh":"webtoon","tw-re-agent-zh":"cert","tw-realtor-zh":"cert","tw-reborn-heiress-zh":"webtoon","tw-silent-surgeon-heir-zh":"webtoon","tw-stolen-jade-heiress-zh":"webtoon","tw-stunt-king-return-zh":"webtoon","tw-trust-zh":"cert","two-hour-focus":"ai","video-prod-kit":"ai","wedding-event-kit":"ai","zero-ad-regulars":"ai"},"de":{"ai-praxis-de":"ai"},"fr":{"ia-pratique-fr":"ai"},"es":{"ia-practica-es":"ai"}};
  var ALL_LABEL = {"ko":"전체","en":"All","ja":"すべて","zh":"全部","de":"Alle","fr":"Tout","es":"Todo"};
  var UI = {"ko":{"unit":"종","searchNone":"조건에 맞는 상품이 없습니다. 다른 검색어나 분류로 찾아보세요.","more":"이 분류 전체 보기 →","lead":"분류별로 골라 담았습니다 — 각 분류의 최신 12종까지 먼저 보여 드립니다. 맨 아래 버튼을 누르면 그 분류 전체로 넘어갑니다.","note":"최신 {shown}종 먼저 · 전체 {total}종","tabsMore":"서적 분류 더보기 ▼","tabsLess":"접기 ▲","tabsMoreAria":"서적 분류 더보기","tabsLessAria":"서적 분류 접기","genreAria":"만화 장르별 보기","genreEmpty":"곧 신작 업데이트 예정","genres":{"all":"전체","comeback":"인생역전","romance":"로맨스","fantasy":"판타지","thriller":"스릴러·미스터리","life":"생활·실전"}},"en":{"unit":" titles","searchNone":"No matching titles. Try another word or category.","more":"See all in this category →","lead":"Picked by category — each section shows the first 12 titles. Tap the button at the bottom of a section to open the full category.","note":"First {shown} shown · {total} in all","tabsMore":"More book categories ▼","tabsLess":"Less ▲","tabsMoreAria":"More book categories","tabsLessAria":"Collapse categories","genreAria":"Comic genres","genreEmpty":"New titles coming soon","genres":{"all":"All","comeback":"Comeback","romance":"Romance","fantasy":"Fantasy","thriller":"Thriller & Mystery","life":"Life & Practical"}},"ja":{"unit":"点","searchNone":"条件に合う商品がありません。別の言葉や分類でお試しください。","more":"この分類をすべて見る →","lead":"分類ごとに並べました — 各分類の最新12点までを先に表示しています。下のボタンでその分類の全商品へ。","note":"最新 {shown}点を表示 · 全{total}点","tabsMore":"書籍分類一覧 ▼","tabsLess":"閉じる ▲","tabsMoreAria":"書籍分類を広げる","tabsLessAria":"書籍分類を閉じる","genreAria":"漫画ジャンル別に見る","genreEmpty":"新作を近日公開予定","genres":{"all":"すべて","comeback":"人生逆転","romance":"ロマンス","fantasy":"ファンタジー","thriller":"サスペンス・推理","life":"生活・実用"}},"zh":{"unit":"件","searchNone":"沒有符合條件的商品，換個詞或分類試試。","more":"查看此分類全部 →","lead":"按分類為您整理 — 每類先顯示最新 12 件，按下方按鈕即可看該分類全部。","note":"先顯示 {shown} 件 · 共 {total} 件","tabsMore":"更多書籍分類 ▼","tabsLess":"收合 ▲","tabsMoreAria":"展開書籍分類","tabsLessAria":"收合書籍分類","genreAria":"漫畫類型","genreEmpty":"新作即將上線","genres":{"all":"全部","comeback":"逆襲人生","romance":"言情羅曼史","fantasy":"奇幻仙俠","thriller":"懸疑推理","life":"生活實戰"}},"de":{"unit":" Titel","searchNone":"Keine passenden Titel. Bitte ein anderes Wort oder eine andere Kategorie versuchen.","more":"Alle in dieser Kategorie →","lead":"Nach Kategorien sortiert — jede Sektion zeigt die ersten 12 Titel. Mit dem Button unten öffnen Sie die ganze Kategorie.","note":"Erste {shown} · {total} insgesamt","tabsMore":"Mehr Kategorien ▼","tabsLess":"Weniger ▲","tabsMoreAria":"Mehr Kategorien","tabsLessAria":"Kategorien schließen","genreAria":"Comic-Genres","genreEmpty":"Neue Titel bald verfügbar","genres":{"all":"Alle","comeback":"Comeback","romance":"Romance","fantasy":"Fantasy","thriller":"Thriller & Mystery","life":"Alltag"}},"fr":{"unit":" titres","searchNone":"Aucun titre correspondant. Essayez un autre mot ou une autre catégorie.","more":"Voir toute cette catégorie →","lead":"Par catégorie — chaque section montre les 12 premiers titres. Le bouton en bas ouvre toute la catégorie.","note":"Premiers {shown} · {total} au total","tabsMore":"Plus de catégories ▼","tabsLess":"Moins ▲","tabsMoreAria":"Plus de catégories","tabsLessAria":"Réduire les catégories","genreAria":"Genres BD","genreEmpty":"Nouveaux titres bientôt","genres":{"all":"Tout","comeback":"Revanche","romance":"Romance","fantasy":"Fantasy","thriller":"Thriller & Mystère","life":"Vie pratique"}},"es":{"unit":" títulos","searchNone":"No hay títulos que coincidan. Prueba otra palabra o categoría.","more":"Ver toda esta categoría →","lead":"Por categoría — cada sección muestra los 12 primeros títulos. El botón de abajo abre la categoría completa.","note":"Primeros {shown} · {total} en total","tabsMore":"Más categorías ▼","tabsLess":"Menos ▲","tabsMoreAria":"Más categorías","tabsLessAria":"Cerrar categorías","genreAria":"Géneros de cómic","genreEmpty":"Nuevos títulos próximamente","genres":{"all":"Todos","comeback":"Revancha","romance":"Romance","fantasy":"Fantasía","thriller":"Thriller y Misterio","life":"Vida práctica"}}};

  var SHOW_LIMIT = 12;
  var GENRE_ORDER = ["all", "comeback", "romance", "fantasy", "thriller", "life"];
  var HASH_ALIAS = {
    cert: "cert", certs: "cert", civil: "cert",
    lang: "__lang", career: "__lang", toeic: "__lang", ncs: "__lang", langjob: "__lang", conv: "__lang",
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
      var href = el.getAttribute("data-card-free-href");
      if (href) window.location.href = href;
    }, true);
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Enter" && e.key !== " ") return;
      var el = e.target && e.target.closest ? e.target.closest("[data-card-free-href]") : null;
      if (!el) return;
      e.preventDefault(); e.stopPropagation();
      var href = el.getAttribute("data-card-free-href");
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
    var C = COUNTRIES[lang] || COUNTRIES.en;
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
    /* 카드 → 대분류 id: 슬러그 매핑(100%) 우선, 비도서(체험판·무료 도구)는 free */
    function catOf(c) {
      if (c.__cnCat) return c.__cnCat;
      var s = slugOf(c);
      var k = s && MAP[s];
      if (!k) {
        if (isTrial(c)) k = "free";
        else {
          var dt = (c.getAttribute("data-tabs") || "").split(/\s+/);
          for (var i = 0; i < dt.length; i++) { if (OLD_TAB_FALLBACK[dt[i]]) { k = OLD_TAB_FALLBACK[dt[i]]; break; } }
        }
      }
      if (!k || tabOrder.indexOf(k) === -1) k = "free";
      c.__cnCat = k;
      return k;
    }

    function labelOf(k) {
      if (k === "all") return ALL_LABEL[lang] || ALL_LABEL.en || "All";
      return (C.labels && C.labels[k]) || k;
    }

    function countUnit() { return T.unit || ""; }

    var counts = { all: 0 };
    tabOrder.forEach(function (k) { if (k !== "all") counts[k] = 0; });
    cards.forEach(function (c) {
      var k = catOf(c);
      if (counts[k] !== undefined) counts[k]++;
      if (!isTrial(c)) counts.all++;
    });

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

    var cur = "all";
    var genre = "all";
    var q = "";
    var narrowMq = window.matchMedia ? window.matchMedia("(max-width:720px)") : null;
    var tabsExpanded = false;

    function isNarrow() { return narrowMq ? narrowMq.matches : (window.innerWidth <= 720); }
    function tabButtons() { return Array.prototype.slice.call(nav.querySelectorAll("button[data-tab]")); }

    function buildNav() {
      var html = tabOrder.map(function (k) {
        if (k === "all") {
          return '<button type="button" class="mtab" role="tab" data-tab="all" aria-selected="' +
            (cur === "all" ? "true" : "false") + '">' + labelOf("all") + "<em>" + counts.all + "</em></button>";
        }
        if (k === "passes") {
          if (!passesEl) return "";
          return '<a class="mtab" data-cat-link="passes" href="#passes">' + labelOf("passes") + "</a>";
        }
        var n = counts[k] || 0;
        if (!n) return "";
        return '<button type="button" class="mtab" role="tab" data-tab="' + k + '" aria-selected="' +
          (cur === k ? "true" : "false") + '">' + labelOf(k) + "<em>" + n + "</em></button>";
      }).join("");
      html += '<button type="button" class="mtabs__toggle" data-cn-tabs-toggle="1" aria-expanded="false" aria-controls="maintabs">' +
        (T.tabsMore || "") + "</button>";
      nav.innerHTML = html;
      var tg = nav.querySelector(".mtabs__toggle");
      if (tg) tg.setAttribute("aria-label", T.tabsMoreAria || T.tabsMore || "");
    }

    function layoutTabs() {
      var btns = tabButtons();
      var toggle = nav.querySelector(".mtabs__toggle");
      var passLink = nav.querySelector("a[data-cat-link]");
      if (!toggle) return;
      if (isNarrow()) {
        toggle.style.display = "";
        toggle.textContent = tabsExpanded ? (T.tabsLess || "") : (T.tabsMore || "");
        toggle.setAttribute("aria-label", tabsExpanded ? (T.tabsLessAria || "") : (T.tabsMoreAria || ""));
        toggle.setAttribute("aria-expanded", tabsExpanded ? "true" : "false");
      } else {
        toggle.style.display = "none";
        btns.forEach(function (b) { b.classList.remove("mtab--off"); });
        if (passLink) passLink.classList.remove("mtab--off");
        nav.classList.remove("is-collapsed", "is-open");
        return;
      }
      if (tabsExpanded) {
        nav.classList.remove("is-collapsed"); nav.classList.add("is-open");
        btns.forEach(function (b) { b.classList.remove("mtab--off"); });
        if (passLink) passLink.classList.remove("mtab--off");
        return;
      }
      nav.classList.remove("is-open"); nav.classList.add("is-collapsed");
      btns.forEach(function (b) { b.classList.remove("mtab--off"); });
      if (passLink) passLink.classList.add("mtab--off");
      var cs = window.getComputedStyle(nav);
      var gap = parseFloat(cs.columnGap || cs.gap) || 6;
      var avail = nav.clientWidth - toggle.offsetWidth - gap - 2;
      var widths = btns.map(function (b) { return b.getBoundingClientRect().width; });
      var visible = [], used = 0;
      for (var i = 0; i < btns.length; i++) {
        var add = (visible.length ? gap : 0) + widths[i];
        if (used + add > avail) break;
        visible.push(i); used += add;
      }
      var active = nav.querySelector('button[data-tab][aria-selected="true"]');
      var ai = active ? btns.indexOf(active) : -1;
      if (ai >= 0 && visible.indexOf(ai) === -1) {
        while (visible.length > 1 && used + gap + widths[ai] > avail) {
          var d = visible.pop();
          used -= widths[d] + (visible.length ? gap : 0);
        }
        if (used + (visible.length ? gap : 0) + widths[ai] <= avail) { visible.push(ai); visible.sort(function (a, b) { return a - b; }); }
      }
      btns.forEach(function (b, idx) { if (visible.indexOf(idx) === -1) b.classList.add("mtab--off"); });
    }

    function collapseTabs() { tabsExpanded = false; layoutTabs(); }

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
          return catOf(c) === k && (k === "free" || !isTrial(c));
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

    function apply(animate) {
      var qq = q.trim().toLowerCase();
      var showAll = (cur === "all") && !qq;
      if (showAll) buildShowcase();
      showcase.hidden = !showAll;
      grid.hidden = showAll;
      var shown = 0;
      cards.forEach(function (c) {
        var ok = (cur === "all") ? !isTrial(c) : (catOf(c) === cur);
        if (ok && cur === "webtoon" && genre !== "all") ok = genresOf(c).indexOf(genre) !== -1;
        if (ok && qq) ok = c.textContent.toLowerCase().indexOf(qq) !== -1;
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
        else countEl.textContent = labelOf(cur) + " " + shown + countUnit();
      }
      Array.prototype.forEach.call(nav.querySelectorAll("button[data-tab]"), function (b) {
        b.setAttribute("aria-selected", b.getAttribute("data-tab") === cur ? "true" : "false");
      });
    }

    function topbarH() { return header ? Math.round(header.getBoundingClientRect().height) : 0; }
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

    function setTab(k, animate) {
      if (k !== "all" && (tabOrder.indexOf(k) === -1 || k === "passes")) k = "all";
      cur = k;
      if (cur !== "webtoon") genre = "all";
      syncGenreBar();
      apply(animate !== false);
      syncHdr();
    }

    nav.addEventListener("click", function (e) {
      var tg = e.target && e.target.closest ? e.target.closest("button[data-cn-tabs-toggle]") : null;
      if (tg) { tabsExpanded = !tabsExpanded; layoutTabs(); syncHdr(); return; }
      var b = e.target && e.target.closest ? e.target.closest("button[data-tab]") : null;
      if (!b) return;
      setTab(b.getAttribute("data-tab"), true);
      collapseTabs(); syncHdr();
      scrollToFirst(true);
    });

    genreBar.addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("button[data-genre]") : null;
      if (!b) return;
      genre = b.getAttribute("data-genre") || "all";
      syncGenreBar(); apply(true); collapseTabs(); syncHdr();
    });

    showcase.addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("button[data-tab-open]") : null;
      if (!b) return;
      var k = b.getAttribute("data-tab-open");
      if (tabOrder.indexOf(k) === -1) return;
      setTab(k, true); collapseTabs(); syncHdr(); scrollToFirst(true);
    });

    if (search) {
      var timer = null;
      search.addEventListener("input", function () {
        clearTimeout(timer);
        timer = setTimeout(function () {
          q = search.value || "";
          if (q.trim() && cur !== "all") { cur = "all"; genre = "all"; syncGenreBar(); }
          apply(true);
        }, 100);
      });
    }

    function mapHash(hash) {
      var h = String(hash || "").replace(/^#/, "").split("?")[0].toLowerCase();
      if (!h || h.indexOf("/") === 0) return null;
      if (h === "all") return "all";
      if (h === "passes") return "passes";
      if (tabOrder.indexOf(h) !== -1) return h;
      var a = HASH_ALIAS[h];
      if (!a) return null;
      if (a === "__lang") a = (tabOrder.indexOf("lang") !== -1) ? "lang" : "cert";
      if (a === "__legal") a = (tabOrder.indexOf("legal") !== -1) ? "legal" : "money";
      if (a !== "all" && (tabOrder.indexOf(a) === -1 || a === "passes")) a = "all";
      return a;
    }
    function goHash(hash) {
      var k = mapHash(hash);
      if (!k) return false;
      if (k === "passes") return false;   /* #passes 는 브라우저 기본 앵커 스크롤 */
      if (cur !== k) setTab(k, false);
      window.setTimeout(function () { scrollToFirst(false); }, 40);
      return true;
    }

    function headerH() { return header ? Math.round(header.getBoundingClientRect().height) : 0; }
    function syncHdr() {
      var h = headerH();
      if (h > 0) document.documentElement.style.setProperty("--hdr", h + "px");
      var mh = Math.round(nav.getBoundingClientRect().height);
      if (mh > 0) document.documentElement.style.setProperty("--mtabs-h", mh + "px");
      if (genreBar && !genreBar.hidden) {
        var gh = Math.round(genreBar.getBoundingClientRect().height);
        if (gh > 0) document.documentElement.style.setProperty("--cgenre-h", gh + "px");
      } else {
        document.documentElement.style.setProperty("--cgenre-h", "0px");
      }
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
