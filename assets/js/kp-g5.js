/* ============================================================================
   KORENART · PR-N · G5 성장 5종 (2026-12-28 · ka28-g5v1)
   ① 오늘 무료 운세·별자리 top card (store·play 첫 화면 상단)
   ② 4주제 입구 + 추천 3권 tray + "로그인 없이 1~3문제 CBT 맛보기" 링크
   ③ 월~일 7칸 출석 도장판 (store 허브 + /shop/ 통합)
   ④ 상황별 테마 꾸러미 + 구독 정직 비교
   ⑤ 무료 결과 공유 카드 + 친구가 보낸 결과 보기
   · 《i18n_7lang_copy.json》 의 lang[L] 을 그대로 COPY 로 넣었다(단일언어 #31).
   · 외부 광고 없음 · 강제 팝업 0 · 자동 리다이렉트 0 · 카운트다운 0.
   · 내부 초 단위 수치(3초·20초·30초 등) 문구 0.
   · 구독자(isAdFree) 는 ①③④비교 자동 숨김(html.g5-sub + house-line 클래스).
   · 기존 스크립트(monetize.js·catnav.js·core.t5.js·house-line·sub-modal·member.fn1) 수정 0.
   ============================================================================ */
(function (g) {
  'use strict';
  var doc = document;
  var LANGS = ['ko', 'en', 'ja', 'zh', 'de', 'fr', 'es'];
  var FOLD_DAYS = 7;
  var COPY = {"ko":{"lang":"ko","weekdays":["월","화","수","목","금","토","일"],"top":{"aria":"오늘 무료 운세·별자리","badge":"🔮 오늘의 무료 운세 · 별자리","title":"오늘 무료 운세·별자리 → AI 정밀 인생 리포트","sub":"생년월일만 넣으면 오늘 운세와 별자리를 무료로 봐요. 더 궁금한 점은 AI 정밀 인생 리포트로 이어서 물어보세요.","systems":"사주팔자 · 별자리 · 타로 · 수비학","whoAria":"누구의 운세를 볼까요?","who":{"self":{"label":"내 거","aria":"내 생년월일로 오늘 무료 운세 보기","note":"내 생년월일을 넣어 주세요."},"family":{"label":"가족 거","aria":"가족 생년월일로 오늘 무료 운세 보기","note":"가족 생년월일을 넣어 주세요."},"friend":{"label":"친구 거","aria":"친구 생년월일로 오늘 무료 운세 보기","note":"친구 생년월일을 넣어 주세요."}},"cta":"오늘 무료 운세 보기 →","note":"무료 · 로그인 없이 볼 수 있어요","fold":"접기","unfold":"펼치기","foldAria":"오늘 무료 운세 카드 접기","unfoldAria":"오늘 무료 운세 카드 펼치기"},"topics":{"aria":"주제별 쉬운 입구","heading":"어떤 책을 찾으세요?","more":"전체 보기 →","moreAria":"{name} 책 전체 보기","trayTitle":"{name} 추천 3권","trayAria":"{name} 추천 책","close":"닫기","pick":"자세히 보기 →","cbtEntry":"📝 로그인 없이 1~3문제 CBT 맛보기 →","cbtAria":"로그인 없이 자격증 1~3문제 CBT 맛보기 열기","items":[{"key":"cert","icon":"🎓","label":"자격증","sub":"9급·정보처리·전기·한국사","hash":"#cert","aria":"자격증 책 보기","picks":["cert-eip","cert-civil-korean","cert-electrical"]},{"key":"money","icon":"💰","label":"돈·법률","sub":"세금·전세·대출·생활법률","hash":"#money","aria":"돈·법률 책 보기","picks":["jeonse-defense-kr","kr-yearend-tax","daily-law"]},{"key":"life","icon":"🩺","label":"건강·생활","sub":"혈당·수면·장 건강·살림","hash":"#life","aria":"건강·생활 책 보기","picks":["health-diabetes","gut-health-reset","deep-sleep-routine"]},{"key":"fun","icon":"🎨","label":"만화·운세","sub":"웹툰 · 사주·타로","hash":"#webtoon","aria":"만화와 운세 보기","picks":["kr-campus-secret-contract-love","jeonse-d30","comic-money-escape"]}]},"cbt":{"exists":true,"pageTitle":"자격증 1~3문제 CBT 맛보기 — 로그인 없이 무료 | KORENART PRESS","badge":"📝 로그인 없이 무료","title":"자격증 1~3문제 CBT 맛보기","intro":"9급 공무원 시험 문제 3개로 CBT 화면을 먼저 경험해 보세요. 답을 고르면 바로 정답과 짧은 해설을 보여 드려요.","start":"3문제 풀어 보기","startMeta":"약 1분 · 로그인 없음 · 무료","progress":"{i} / {n} 문제","next":"다음 문제 →","seeResult":"결과 보기 →","score":"3문제 중 {c}개 맞혔어요","grades":["완벽해요! 세 문제 모두 맞혔어요.","좋아요! 한 문제만 더 다듬으면 합격권이에요.","괜찮아요. 해설을 보고 한 번 더 도전해 보세요."],"explainTitle":"정답과 해설","correct":"정답","wrong":"고른 답","retry":"다시 풀기","backToStore":"책방으로 돌아가기 →","relatedTitle":"이 시험, 더 준비하려면","relatedCta":"책 자세히 보기 →","quizName":"9급 공무원 3문항 CBT 맛보기"},"stamp":{"aria":"이번 주 출석 도장판","title":"이번 주 출석 도장","sub":"매일 한 번, 도장을 찍으면 오늘의 무료 열람권 1장을 드려요.","progress":"이번 주 {n}/7","today":"오늘","done":"찍음","none":"아직","btnGuest":"무료 로그인하고 오늘 도장 찍기","btnClaim":"오늘 도장 찍고 열람권 1장 받기","btnClaiming":"도장을 찍는 중…","claimed":"✅ 오늘 도장을 찍었어요","claimedSub":"내일 또 도장을 찍을 수 있어요.","bonusDone":"🎉 이번 주 7일 개근! 특별 간식 1개를 무료로 드렸어요.","bonusNote":"매일 출석하면 열람권 1장! 월~일 7일 개근하면 특별 간식 1개 무료 제공 (하루라도 빠지면 매일 1장만 드려요)","bonusCta":"반려친구 방에서 간식 주기 →","honest":"쇼핑몰 방문·구매와 관계없이 매일 1장이에요.","err":"지금은 도장을 찍지 못했어요. 잠시 후 다시 눌러 주세요.","cellAria":"{day}요일 — {state}","loginNote":"로그인하면 이번 주 도장이 그대로 이어져요."},"bundles":{"aria":"상황별 테마 꾸러미와 구독 비교","heading":"상황별 테마 꾸러미","sub":"지금 처한 상황에 맞는 책을 세 권씩 모았어요.","sumTpl":"단품 3권 합계 {sum}","compare":{"aria":"구독 가격과 정직하게 비교","heading":"구독과 비교해 보세요","rowBundle":"단품 3권 합계","rowMonthName":"월 구독","rowMonthValue":"₩2,900 /월 · 구독 기간 모든 책을 광고 없이 읽기","rowYearName":"","rowYearValue":"","lineTpl":"{sum}이면 월 구독을 {n}개월 넘게 쓸 수 있어요.","lineStatic":"구독은 한 달에 ₩2,900이에요.","note":"구독은 소장이 아니라 구독 기간 동안 광고 없이 모든 책을 읽는 방식이에요. 매달 책 3건은 PDF·EPUB로 내려받아 소장할 수 있고, 언제든 해지할 수 있어요.","cta":"구독 안내 보기 →","ctaAria":"구독 안내(이용 안내) 보기"},"items":[{"key":"jeonse","title":"전세·이사 안전 꾸러미","blurb":"계약 전 점검부터 이사 준비까지 — 보증금을 지키는 3권","slugs":["jeonse-defense-kr","jeonse-shield-kit","moving-house-kit"],"sumSnapshot":"₩12,700"},{"key":"tax","title":"연말정산·세금 꾸러미","blurb":"13월의 월급과 새는 돈을 함께 챙기는 3권","slugs":["kr-yearend-tax","pension-tax-saving","sidejob-tax-healthins"],"sumSnapshot":"₩14,700"},{"key":"health","title":"내 몸 리셋 꾸러미","blurb":"혈당·장 건강·수면을 차분히 돌보는 3권","slugs":["health-diabetes","gut-health-reset","deep-sleep-routine"],"sumSnapshot":"₩14,700"}]},"share":{"aria":"가족·친구에게 보내기","title":"💬 가족·친구에게 보내기","os":"📱 공유하기","kakao":"💬 카카오톡","line":"💚 LINE","wa":"🟢 WhatsApp","sms":"✉️ 문자","copy":"🔗 링크 복사","copied":"링크를 복사했어요. 원하는 곳에 붙여넣어 보내세요.","copyFail":"복사가 안 되면 링크를 길게 눌러 복사해 주세요.","kakaoToast":"링크를 복사했어요 — 카카오톡 대화창에 붙여넣어 보내세요.","shareTitle":"KORENART 무료 결과","note":"받는 사람은 로그인 없이 무료로 바로 볼 수 있어요.","invite":"친구가 내 초대 링크로 무료 가입하면 열람권 3장 · 모든 게임 24시간 누적 (인원 제한 없음)","inviteLink":"친구 초대 보너스 보기 →","inviteAria":"친구 초대 보너스 안내 보기","sumFortune":"오늘의 운세 {score}점 · {tier} — {hint}","sumFortuneFallback":"오늘의 무료 운세 결과","sumBrain":"두뇌 나이 {age}세 · 상위 {top}%","sumBenefit":"숨은 지원금·환급금 후보 {n}가지","sumTarot":"오늘의 타로 3장 — {topic}","sumTarotNoTopic":"오늘의 타로 3장","sharedBadge":"친구가 보내온 결과","sharedCta":"나도 무료로 해보기 →","sharedCtaAria":"나도 무료로 직접 해보기","sharedNote":"로그인 없이 무료로 볼 수 있어요.","messengers":["os","kakao","sms","copy"]}},"en":{"lang":"en","weekdays":["Mon","Tue","Wed","Thu","Fri","Sat","Sun"],"top":{"aria":"Today's free horoscope & birth chart","badge":"🔮 Today's free horoscope · sun sign","title":"Today's free horoscope & birth chart → AI Life Guide","sub":"Enter a birth date once to see today's horoscope and sign for free. For deeper questions, continue into AI Life Guide.","systems":"Eastern birth chart · Horoscope · Tarot · Numerology","whoAria":"Whose reading is this?","who":{"self":{"label":"Me","aria":"See today's free horoscope with my birth date","note":"Enter your birth date."},"family":{"label":"Family","aria":"See today's free horoscope with a family member's birth date","note":"Enter a family member's birth date."},"friend":{"label":"Friend","aria":"See today's free horoscope with a friend's birth date","note":"Enter a friend's birth date."}},"cta":"Open today's free horoscope →","note":"Free · no sign-in needed","fold":"Hide","unfold":"Show","foldAria":"Hide the free horoscope card","unfoldAria":"Show the free horoscope card"},"topics":{"aria":"Easy topic shortcuts","heading":"What are you looking for?","more":"See all →","moreAria":"See all {name} books","trayTitle":"{name} — 3 picks","trayAria":"Recommended {name} books","close":"Close","pick":"View details →","cbtEntry":"📝 Try a 1–3 question CBT sample — no sign-in →","cbtAria":"Open the free certification CBT sample","items":[{"key":"cert","icon":"🎓","label":"Certifications","sub":"Public service · IT · electrical · history","hash":"#cert","aria":"See certification books","picks":["cert-aws-clf-c02","comptia-aplus-en","finra-sie-en"]},{"key":"money","icon":"💰","label":"Money & Law","sub":"Tax · rent · loans · everyday law","hash":"#money","aria":"See money and law books","picks":["us-freelancer-tax","us-credit-mortgage","us-legal-shield"]},{"key":"life","icon":"🩺","label":"Health & Living","sub":"Blood sugar · sleep · gut · home","hash":"#life","aria":"See health and living books","picks":["health-diabetes","gut-health-reset","deep-sleep-routine"]},{"key":"fun","icon":"🎨","label":"Comics & Fortune","sub":"Webtoons · astrology & tarot","hash":"#webtoon","aria":"See comics and fortune","picks":["us-rival-editors-fake-fiance","us-deposit-2x-reverse","comic-money-escape"]}]},"cbt":{"exists":true,"pageTitle":"Certification CBT sample — 1–3 questions, free without sign-in | KORENART PRESS","badge":"📝 Free · no sign-in","title":"Certification CBT sampler","intro":"Try 3 AWS Cloud Practitioner questions in a real CBT-style screen. Pick an answer and see the correct one with a short explanation right away.","start":"Start the 3 questions","startMeta":"About 1 minute · no sign-in · free","progress":"Question {i} / {n}","next":"Next question →","seeResult":"See result →","score":"You answered {c} of 3 correctly","grades":["Perfect — all three correct.","Good — one more and you are in solid shape.","That's fine — read the explanations and try once more."],"explainTitle":"Answers & explanations","correct":"Correct","wrong":"Your answer","retry":"Try again","backToStore":"Back to the store →","relatedTitle":"Go further with this exam","relatedCta":"View book details →","quizName":"AWS Cloud Practitioner 3-question CBT sampler"},"stamp":{"aria":"This week's attendance stamp card","title":"This week's attendance stamps","sub":"Stamp once a day to get one free reading pass for today.","progress":"{n}/7 this week","today":"Today","done":"Stamped","none":"Not yet","btnGuest":"Sign in free and stamp today","btnClaim":"Stamp today and get 1 pass","btnClaiming":"Stamping…","claimed":"✅ Stamped for today","claimedSub":"Come back tomorrow to stamp again.","bonusDone":"🎉 7/7 days this week — 1 free special treat is yours!","bonusNote":"One pass every day you check in! Complete all 7 days (Mon–Sun) for 1 free special treat (miss a day and you only get the 1 daily pass).","bonusCta":"Give the treat in your pet room →","honest":"One pass a day, with no shopping visit or purchase needed.","err":"Could not stamp right now. Please try again in a moment.","cellAria":"{day} — {state}","loginNote":"Sign in and this week's stamps continue right where you left off."},"bundles":{"aria":"Situation packs and subscription comparison","heading":"Situation packs","sub":"Three books for the situation you are in right now.","sumTpl":"3 single titles total {sum}","compare":{"aria":"Honest comparison with the subscription","heading":"Compare with the subscription","rowBundle":"3 single titles total","rowMonthName":"Monthly","rowMonthValue":"$2.20 /mo · every book ad-free while subscribed","rowYearName":"Annual","rowYearValue":"$18.30 /yr · $1.53/mo","lineTpl":"{sum} covers more than {n} months of monthly subscription.","lineStatic":"The subscription is $2.20 a month.","note":"Subscription is not a purchase: you read every book ad-free during the subscription, and keep 3 downloads each month. Cancel anytime.","cta":"See subscription details →","ctaAria":"See subscription details"},"items":[{"key":"tax","title":"US Tax & Freelance Pack","blurb":"1099, LLC deductions and small-business tax — 3 guides","slugs":["us-freelancer-tax","tax-prep-kit","quick-save-099"],"sumSnapshot":"$10.97"},{"key":"rent","title":"Rent, Deposit & Contract Pack","blurb":"Know your rights before you sign — 3 guides","slugs":["us-legal-shield","contract-shield","everyday-defense"],"sumSnapshot":"$13.97"},{"key":"health","title":"Blood Sugar, Sleep & Energy Pack","blurb":"Daily habits for steadier energy — 3 guides","slugs":["health-diabetes","gut-health-reset","deep-sleep-routine"],"sumSnapshot":"US$14.97"}]},"share":{"aria":"Send to family and friends","title":"💬 Send to family & friends","os":"📱 Share","kakao":"💬 KakaoTalk","line":"💚 LINE","wa":"🟢 WhatsApp","sms":"✉️ SMS","copy":"🔗 Copy link","copied":"Link copied — paste it wherever you like.","copyFail":"If copying doesn't work, press and hold the link to copy it.","kakaoToast":"Link copied — paste it into your chat.","shareTitle":"KORENART free result","note":"The person you send it to can open it free, without signing in.","invite":"Each friend who signs up free through your invite link gives you 3 book passes and 24 more hours with all game levels unlocked. No invite limit.","inviteLink":"See invite rewards →","inviteAria":"See the friend invite reward details","sumFortune":"Today's horoscope: {score} · {tier} — {hint}","sumFortuneFallback":"Today's free horoscope result","sumBrain":"Brain age {age} · top {top}%","sumBenefit":"{n} possible benefits or refunds found","sumTarot":"Today's 3-card tarot — {topic}","sumTarotNoTopic":"Today's 3-card tarot","sharedBadge":"Result shared with you","sharedCta":"Try it free yourself →","sharedCtaAria":"Try this free tool yourself","sharedNote":"You can view it free, without signing in.","messengers":["os","wa","sms","copy"]}},"ja":{"lang":"ja","weekdays":["月","火","水","木","金","土","日"],"top":{"aria":"今日の無料運勢・星座","badge":"🔮 今日の無料運勢・星座","title":"今日の無料運勢・星座 → AI 精密 自己分析レポート","sub":"生年月日を入れるだけで、今日の運勢と星座を無料で見られます。もっと知りたいことは AI 精密 自己分析レポートへ。","systems":"四柱推命・九星気学・星座・タロット・数秘術","whoAria":"だれの運勢を見ますか？","who":{"self":{"label":"自分","aria":"自分の生年月日で今日の無料運勢を見る","note":"ご自身の生年月日を入れてください。"},"family":{"label":"家族","aria":"家族の生年月日で今日の無料運勢を見る","note":"家族の生年月日を入れてください。"},"friend":{"label":"友だち","aria":"友だちの生年月日で今日の無料運勢を見る","note":"友だちの生年月日を入れてください。"}},"cta":"今日の無料運勢を見る →","note":"無料・ログインなしで見られます","fold":"たたむ","unfold":"開く","foldAria":"今日の無料運勢カードをたたむ","unfoldAria":"今日の無料運勢カードを開く"},"topics":{"aria":"テーマ別のかんたん入口","heading":"どんな本をお探しですか？","more":"すべて見る →","moreAria":"{name}の本をすべて見る","trayTitle":"{name} おすすめ3冊","trayAria":"{name} おすすめの本","close":"閉じる","pick":"詳しく見る →","cbtEntry":"📝 ログインなしで1〜3問 CBT お試し →","cbtAria":"ログインなしで資格の1〜3問 CBT お試しを開く","items":[{"key":"cert","icon":"🎓","label":"資格","sub":"公務員・IT・電気・歴史","hash":"#cert","aria":"資格の本を見る","picks":["cert-fe-exam-jp","cert-boki-jp","takken-jp"]},{"key":"money","icon":"💰","label":"お金・法律","sub":"税金・賃貸・ローン・生活法律","hash":"#money","aria":"お金・法律の本を見る","picks":["jp-tax-nisa-ja","jp-akiya-auction","salary-split-plan"]},{"key":"life","icon":"🩺","label":"健康・暮らし","sub":"血糖・睡眠・腸活・家事","hash":"#life","aria":"健康・暮らしの本を見る","picks":["health-diabetes","gut-health-reset","deep-sleep-routine"]},{"key":"fun","icon":"🎨","label":"マンガ・占い","sub":"マンガ・四柱推命・タロット","hash":"#webtoon","aria":"マンガと占いを見る","picks":["jp-rainy-station-architect-love","jp-unpaid-72h","taikyo-38"]}]},"cbt":{"exists":true,"pageTitle":"資格 1〜3問 CBT お試し — ログインなし無料 | KORENART PRESS","badge":"📝 ログインなし無料","title":"資格 1〜3問 CBT お試し","intro":"日商簿記2級の問題3問で、CBTの画面を先に体験してみましょう。答えを選ぶと、すぐに正解と短い解説が出ます。","start":"3問を解いてみる","startMeta":"約1分 · ログイン不要 · 無料","progress":"第 {i} / {n} 問","next":"次の問題 →","seeResult":"結果を見る →","score":"3問中 {c}問正解","grades":["完璧です！3問すべて正解しました。","いい調子です！あと1問で合格圏です。","大丈夫です。解説を見てもう一度挑戦してみましょう。"],"explainTitle":"正解と解説","correct":"正解","wrong":"あなたの答え","retry":"もう一度挑戦","backToStore":"本屋に戻る →","relatedTitle":"この試験をもっと準備するなら","relatedCta":"本の詳細を見る →","quizName":"日商簿記2級 3問 CBT お試し"},"stamp":{"aria":"今週の出席スタンプカード","title":"今週の出席スタンプ","sub":"1日1回スタンプを押すと、今日の無料閲覧券が1枚もらえます。","progress":"今週 {n}/7","today":"今日","done":"押した","none":"まだ","btnGuest":"無料ログインして今日のスタンプを押す","btnClaim":"今日のスタンプを押して閲覧券を1枚もらう","btnClaiming":"スタンプを押しています…","claimed":"✅ 今日のスタンプを押しました","claimedSub":"明日またスタンプを押せます。","bonusDone":"🎉 今週 7日皆勤！特別なおやつを1個プレゼントしました。","bonusNote":"毎日出席すると閲覧券が1枚！月〜日を7日連続で皆勤すると特別なおやつが1個無料でもらえます（1日でも逃すと毎日1枚だけです）。","bonusCta":"ペットのお部屋でおやつをあげる →","honest":"ショップの訪問や購入とは関係なく、毎日1枚です。","err":"今はスタンプを押せませんでした。少し時間をおいてもう一度お試しください。","cellAria":"{day}曜日 — {state}","loginNote":"ログインすると、今週のスタンプがそのまま引き継がれます。"},"bundles":{"aria":"状況別テーマパックとサブスク比較","heading":"状況別テーマパック","sub":"いまの状況に合う本を3冊ずつまとめました。","sumTpl":"単品3冊の合計 {sum}","compare":{"aria":"サブスクとの正直な比較","heading":"サブスクと比べてみましょう","rowBundle":"単品3冊の合計","rowMonthName":"月額プラン","rowMonthValue":"¥360 /月 · 契約期間中はすべての本を広告なしで読めます","rowYearName":"年額プラン","rowYearValue":"¥2,950 /年 · 月あたり約 ¥246","lineTpl":"{sum} なら月額プランを {n}か月以上使えます。","lineStatic":"月額プランは ¥360 です。","note":"サブスクは購入ではなく、契約期間中すべての本を広告なしで読めるしくみです。毎月3冊ダウンロード保存でき、いつでも解約できます。","cta":"サブスクの案内を見る →","ctaAria":"サブスクの案内を見る"},"items":[{"key":"tax","title":"確定申告・NISA 節税パック","blurb":"NISA・ふるさと納税・固定費を見直す3冊","slugs":["jp-tax-nisa-ja","salary-split-plan","money-leaks"],"sumSnapshot":"¥1,580"},{"key":"home","title":"空き家・引っ越し不動産パック","blurb":"空き家・競売から引っ越しの段取りまで3冊","slugs":["jp-akiya-auction","moving-house-kit","realestate-kit"],"sumSnapshot":"¥1,380"},{"key":"health","title":"血糖・睡眠・体調リセットパック","blurb":"血糖・腸内環境・睡眠を整える3冊","slugs":["health-diabetes","gut-health-reset","deep-sleep-routine"],"sumSnapshot":"¥1,500"}]},"share":{"aria":"家族・友だちに送る","title":"💬 家族・友だちに送る","os":"📱 共有する","kakao":"💬 カカオトーク","line":"💚 LINE","wa":"🟢 WhatsApp","sms":"✉️ メッセージ","copy":"🔗 リンクをコピー","copied":"リンクをコピーしました。送りたい場所に貼り付けてください。","copyFail":"コピーできないときは、リンクを長押ししてコピーしてください。","kakaoToast":"リンクをコピーしました。送りたい場所に貼り付けてください。","shareTitle":"KORENART 無料結果","note":"受け取った人はログインなしで無料のまま見られます。","invite":"紹介リンクから友だちが無料登録するたびに、閲覧券が3枚もらえ、全ゲームの開放時間が24時間ずつ延びます（紹介人数に上限はありません）。","inviteLink":"友だち紹介の特典を見る →","inviteAria":"友だち紹介の特典案内を見る","sumFortune":"今日の運勢 {score}点 · {tier} — {hint}","sumFortuneFallback":"今日の無料運勢の結果","sumBrain":"脳年齢 {age}歳 · 上位 {top}%","sumBenefit":"見つかった支援・給付の候補 {n}件","sumTarot":"今日のタロット3枚 — {topic}","sumTarotNoTopic":"今日のタロット3枚","sharedBadge":"友だちから届いた結果","sharedCta":"私も無料でやってみる →","sharedCtaAria":"私も無料でやってみる","sharedNote":"ログインなしで無料で見られます。","messengers":["os","line","sms","copy"]}},"zh":{"lang":"zh","weekdays":["一","二","三","四","五","六","日"],"top":{"aria":"今日免費運勢・星座","badge":"🔮 今日免費運勢・星座","title":"今日免費運勢・星座 → AI 精密自我探索報告","sub":"只要輸入生日，就能免費查看今日運勢與星座。想深入一點，可接著使用 AI 精密自我探索報告。","systems":"八字命理・星座占星・塔羅・生命靈數","whoAria":"想看誰的運勢？","who":{"self":{"label":"自己","aria":"用自己的生日看今日免費運勢","note":"請輸入你自己的生日。"},"family":{"label":"家人","aria":"用家人的生日看今日免費運勢","note":"請輸入家人的生日。"},"friend":{"label":"朋友","aria":"用朋友的生日看今日免費運勢","note":"請輸入朋友的生日。"}},"cta":"看今日免費運勢 →","note":"免費・免登入即可查看","fold":"收起","unfold":"展開","foldAria":"收起今日免費運勢卡片","unfoldAria":"展開今日免費運勢卡片"},"topics":{"aria":"主題快速入口","heading":"想找哪一類的書？","more":"看全部 →","moreAria":"看全部{name}書籍","trayTitle":"{name} 推薦 3 本","trayAria":"{name} 推薦書籍","close":"關閉","pick":"看詳細 →","cbtEntry":"📝 免登入 1～3 題 CBT 試做 →","cbtAria":"免登入開啟證照 1～3 題 CBT 試做","items":[{"key":"cert","icon":"🎓","label":"證照","sub":"國考・IT・電工・歷史","hash":"#cert","aria":"看證照書籍","picks":["tw-realtor-zh","bookkeeper-zh","tour-guide-zh"]},{"key":"money","icon":"💰","label":"金錢・法律","sub":"稅務・租屋・貸款・生活法律","hash":"#money","aria":"看金錢與法律書籍","picks":["tw-labor-tax-zh","hk-mpf-tax-rent","salary-split-plan"]},{"key":"life","icon":"🩺","label":"健康・生活","sub":"血糖・睡眠・腸道・居家","hash":"#life","aria":"看健康與生活書籍","picks":["health-diabetes","gut-health-reset","deep-sleep-routine"]},{"key":"fun","icon":"🎨","label":"漫畫・運勢","sub":"漫畫・八字・塔羅","hash":"#webtoon","aria":"看漫畫與運勢","picks":["tw-campus-band-first-love-zh","tw-deposit-defense","tw-nightmarket-chef-secret-recipe-zh"]}]},"cbt":{"exists":true,"pageTitle":"證照 1～3 題 CBT 試做 — 免登入免費 | KORENART PRESS","badge":"📝 免登入免費","title":"證照 1～3 題 CBT 試做","intro":"先用 3 題不動產經紀人考題體驗 CBT 畫面。選好答案，馬上看到正解與簡短解析。","start":"開始 3 題","startMeta":"約 1 分鐘 · 免登入 · 免費","progress":"第 {i} / {n} 題","next":"下一題 →","seeResult":"看結果 →","score":"3 題答對 {c} 題","grades":["完美！3 題全對。","不錯！再對 1 題就穩了。","沒關係，看完解析再挑戰一次。"],"explainTitle":"正解與解析","correct":"正解","wrong":"你的答案","retry":"再試一次","backToStore":"回到書店 →","relatedTitle":"想更準備這張證照","relatedCta":"看書籍詳細 →","quizName":"不動產經紀人 3 題 CBT 試做"},"stamp":{"aria":"本週出席集章卡","title":"本週出席集章","sub":"每天蓋一次章，就能領取今天的免費閱覽券 1 張。","progress":"本週 {n}/7","today":"今天","done":"已蓋","none":"還沒","btnGuest":"免費登入並蓋今天的章","btnClaim":"蓋今天的章，領閱覽券 1 張","btnClaiming":"正在蓋章…","claimed":"✅ 今天已蓋章","claimedSub":"明天可以再蓋一次。","bonusDone":"🎉 本週 7 天全勤！免費送你 1 份特別點心。","bonusNote":"每天出席就有閱覽券 1 張！週一到週日連續 7 天全勤，就免費送 1 份特別點心（漏掉一天就只有每天 1 張喔）。","bonusCta":"到寵物房間餵點心 →","honest":"不需要逛購物商城或購買，每天都有 1 張。","err":"現在無法蓋章，請稍後再試一次。","cellAria":"{day} — {state}","loginNote":"登入後，本週的章會直接接續。"},"bundles":{"aria":"情境主題組合與訂閱比較","heading":"情境主題組合","sub":"依你現在的情況，各挑 3 本放成一組。","sumTpl":"單本 3 本合計 {sum}","compare":{"aria":"與訂閱誠實比較","heading":"和訂閱比一比","rowBundle":"單本 3 本合計","rowMonthName":"月繳方案","rowMonthValue":"NT$80 /月 · 訂閱期間所有書籍無廣告閱讀","rowYearName":"年繳方案","rowYearValue":"NT$610 /年 · 每月換算約 NT$51","lineTpl":"{sum} 可以使用月繳方案 {n} 個月以上。","lineStatic":"月繳方案是 NT$80。","note":"訂閱不是買斷，而是訂閱期間內無廣告閱讀所有書籍；每月可下載保存 3 本，隨時可取消。","cta":"查看訂閱方案 →","ctaAria":"查看訂閱方案說明"},"items":[{"key":"tax","title":"報稅・勞退節稅包","blurb":"勞保勞退、ETF 節稅與薪資分配 3 本","slugs":["tw-labor-tax-zh","hk-mpf-tax-rent","salary-split-plan"],"sumSnapshot":"NT$360"},{"key":"home","title":"租屋押金・生活法律包","blurb":"押金、合約與生活談判 3 本","slugs":["tw-deposit-defense","everyday-defense","contract-shield"],"sumSnapshot":"NT$340"},{"key":"health","title":"血糖・睡眠・腸道包","blurb":"血糖、腸道與睡眠 3 本","slugs":["health-diabetes","gut-health-reset","deep-sleep-routine"],"sumSnapshot":"NT$390"}]},"share":{"aria":"傳給家人・朋友","title":"💬 傳給家人・朋友","os":"📱 分享","kakao":"💬 KakaoTalk","line":"💚 LINE","wa":"🟢 WhatsApp","sms":"✉️ 簡訊","copy":"🔗 複製連結","copied":"已複製連結，貼到想傳的地方即可。","copyFail":"若無法複製，請長按連結後複製。","kakaoToast":"已複製連結，貼到對話框即可傳送。","shareTitle":"KORENART 免費結果","note":"收連結的人不用登入，就能免費直接看。","invite":"每有一位朋友透過你的邀請連結免費註冊，就獲得 3 張閱覽券，所有遊戲解鎖時間再延長 24 小時（邀請人數不限）。","inviteLink":"看朋友邀請獎勵 →","inviteAria":"看朋友邀請獎勵說明","sumFortune":"今日運勢 {score}分 · {tier} — {hint}","sumFortuneFallback":"今日免費運勢結果","sumBrain":"腦齡 {age} 歲 · 前 {top}%","sumBenefit":"找到 {n} 項補助或退稅可能","sumTarot":"今日塔羅 3 張 — {topic}","sumTarotNoTopic":"今日塔羅 3 張","sharedBadge":"朋友傳來的結果","sharedCta":"我也免費試試 →","sharedCtaAria":"我也免費試試","sharedNote":"免登入、免費就能看。","messengers":["os","line","wa","sms","copy"]}},"de":{"lang":"de","weekdays":["Mo","Di","Mi","Do","Fr","Sa","So"],"top":{"aria":"Heutiges Gratis-Horoskop & Sternzeichen","badge":"🔮 Heutiges Gratis-Horoskop · Sternzeichen","title":"Heutiges Gratis-Horoskop & Sternzeichen → KI-Reflexionsbericht","sub":"Geben Sie einmal Ihr Geburtsdatum ein – heutiges Horoskop und Sternzeichen kostenlos. Für tiefer gehende Fragen: KI-Reflexionsbericht.","systems":"Östliches Geburtshoroskop · Sternzeichen · Tarot · Numerologie","whoAria":"Wessen Horoskop möchten Sie sehen?","who":{"self":{"label":"Ich","aria":"Heutiges Gratis-Horoskop mit meinem Geburtsdatum ansehen","note":"Geben Sie Ihr Geburtsdatum ein."},"family":{"label":"Familie","aria":"Heutiges Gratis-Horoskop mit dem Geburtsdatum eines Familienmitglieds ansehen","note":"Geben Sie das Geburtsdatum eines Familienmitglieds ein."},"friend":{"label":"Freund","aria":"Heutiges Gratis-Horoskop mit dem Geburtsdatum eines Freundes ansehen","note":"Geben Sie das Geburtsdatum eines Freundes ein."}},"cta":"Heutiges Gratis-Horoskop öffnen →","note":"Kostenlos · ohne Anmeldung","fold":"Einklappen","unfold":"Ausklappen","foldAria":"Gratis-Horoskop-Karte einklappen","unfoldAria":"Gratis-Horoskop-Karte ausklappen"},"topics":{"aria":"Schnelle Themen-Einstiege","heading":"Was suchen Sie?","more":"Alle ansehen →","moreAria":"Alle Bücher zum Thema {name} ansehen","trayTitle":"{name} – 3 Empfehlungen","trayAria":"Empfohlene Bücher zum Thema {name}","close":"Schließen","pick":"Details ansehen →","cbtEntry":"📝 1–3-Fragen-CBT-Test ohne Anmeldung →","cbtAria":"Kostenlosen 1–3-Fragen-CBT-Test ohne Anmeldung öffnen","items":[{"key":"money","icon":"💰","label":"Steuern & Recht","sub":"Steuererklärung · Miete · Rente · Verträge","hash":"#money","aria":"Bücher zu Steuern und Recht ansehen","picks":["steuer-check-de","mieter-kaution-de","rente-vorsorge-de"]},{"key":"life","icon":"🩺","label":"Gesundheit & Alltag","sub":"Krankenkasse · Pflege · Heizung · Alltag","hash":"#life","aria":"Bücher zu Gesundheit und Alltag ansehen","picks":["krankenkasse-wechsel-de","pflege-eltern-de","heizung-waermepumpe-de"]},{"key":"ai","icon":"🛠","label":"Arbeit & KI","sub":"Bewerbung · Gehalt · KI im Beruf","hash":"#ai","aria":"Bücher zu Arbeit und KI ansehen","picks":["ai-praxis-de","bewerbung-de"]},{"key":"fortune","icon":"🔮","label":"Horoskop & Tarot","sub":"Geburtshoroskop · Tarot","href":"/play/fortune/de/","aria":"Kostenloses Horoskop und Tarot öffnen","picks":[]}]},"cbt":{"exists":false,"pageTitle":"Zertifikats-CBT-Test — 1–3 Fragen, kostenlos ohne Anmeldung | KORENART PRESS","badge":"📝 Kostenlos · ohne Anmeldung","title":"Zertifikats-CBT-Test","intro":"Probieren Sie 3 Fragen im CBT-Bildschirm aus. Antwort wählen und sofort Lösung und kurze Erklärung sehen.","start":"Die 3 Fragen starten","startMeta":"Ca. 1 Minute · ohne Anmeldung · kostenlos","progress":"Frage {i} / {n}","next":"Nächste Frage →","seeResult":"Ergebnis ansehen →","score":"{c} von 3 richtig","grades":["Perfekt – alle drei richtig.","Gut – noch eine Frage und Sie sind sicher.","Kein Problem – lesen Sie die Erklärungen und versuchen Sie es noch einmal."],"explainTitle":"Lösung & Erklärung","correct":"Richtig","wrong":"Ihre Antwort","retry":"Noch einmal","backToStore":"Zurück zum Shop →","relatedTitle":"Mehr für diese Prüfung","relatedCta":"Buchdetails ansehen →","quizName":"Zertifikat 3-Fragen-CBT-Test"},"stamp":{"aria":"Stempelkarte dieser Woche","title":"Stempelkarte dieser Woche","sub":"Einmal täglich stempeln – Sie erhalten einen kostenlosen Lesepass für heute.","progress":"{n}/7 diese Woche","today":"Heute","done":"Gestempelt","none":"Noch nicht","btnGuest":"Kostenlos anmelden und heute stempeln","btnClaim":"Heute stempeln und 1 Lesepass holen","btnClaiming":"Wird gestempelt…","claimed":"✅ Heute gestempelt","claimedSub":"Morgen können Sie wieder stempeln.","bonusDone":"🎉 Alle 7 Tage diese Woche geschafft – 1 besonderes Leckerli gratis!","bonusNote":"Für jeden Tag mit Stempel gibt es 1 Lesepass! Wer alle 7 Tage (Mo–So) lückenlos stempelt, erhält 1 besonderes Leckerli gratis (fehlt ein Tag, gibt es nur den 1 Pass pro Tag).","bonusCta":"Leckerli im Haustierzimmer geben →","honest":"Ein Pass pro Tag – ohne Shop-Besuch oder Kauf.","err":"Das Stempeln hat gerade nicht geklappt. Bitte versuchen Sie es gleich noch einmal.","cellAria":"{day} — {state}","loginNote":"Nach der Anmeldung geht Ihre Stempelwoche genau dort weiter."},"bundles":{"aria":"Themenpakete und Abo-Vergleich","heading":"Themenpakete nach Situation","sub":"Drei Bücher für Ihre aktuelle Situation.","sumTpl":"3 Einzeltitel zusammen {sum}","compare":{"aria":"Ehrlicher Vergleich mit dem Abo","heading":"Mit dem Abo vergleichen","rowBundle":"3 Einzeltitel zusammen","rowMonthName":"Monatlich","rowMonthValue":"2,10 € /Monat · jedes Buch werbefrei während des Abos","rowYearName":"Jährlich","rowYearValue":"17,10 € /Jahr · nur 1,43 €/Monat","lineTpl":"{sum} reicht für mehr als {n} Monate Monatsabo.","lineStatic":"Alle bezahlten Titel sind im Abo enthalten.","note":"Das Abo ist kein Kauf: Sie lesen während der Laufzeit alle Bücher werbefrei und können monatlich 3 Downloads behalten. Jederzeit kündbar.","cta":"Abo-Details ansehen →","ctaAria":"Abo-Details ansehen"},"items":[{"key":"tax","title":"Steuern & Rente","blurb":"Steuererklärung, Rente und Grundsteuer – 3 Ratgeber","slugs":["steuer-check-de","rente-vorsorge-de","grundsteuer-reform-de"],"sumSnapshot":null},{"key":"home","title":"Miete & Wohnen","blurb":"Kaution, WEG und Heizungstausch – 3 Ratgeber","slugs":["mieter-kaution-de","wohneigentum-weg-de","heizung-waermepumpe-de"],"sumSnapshot":null},{"key":"health","title":"Krankheit & Pflege","blurb":"Krankenkasse, Pflege der Eltern und Schwerbehinderung – 3 Ratgeber","slugs":["krankenkasse-wechsel-de","pflege-eltern-de","schwerbehinderung-de"],"sumSnapshot":null}]},"share":{"aria":"An Familie und Freunde senden","title":"💬 An Familie & Freunde senden","os":"📱 Teilen","kakao":"💬 KakaoTalk","line":"💚 LINE","wa":"🟢 WhatsApp","sms":"✉️ SMS","copy":"🔗 Link kopieren","copied":"Link kopiert – fügen Sie ihn ein, wo Sie möchten.","copyFail":"Falls das Kopieren nicht klappt, halten Sie den Link gedrückt.","kakaoToast":"Link kopiert – fügen Sie ihn in den Chat ein.","shareTitle":"KORENART Gratis-Ergebnis","note":"Wer den Link bekommt, kann das Ergebnis kostenlos ohne Anmeldung öffnen.","invite":"Für jede kostenlose Registrierung über Ihren Einladungslink: 3 Lesepässe und 24 Stunden länger alle Spielstufen freigeschaltet (unbegrenzt viele Einladungen).","inviteLink":"Einladungs-Bonus ansehen →","inviteAria":"Einladungs-Bonus ansehen","sumFortune":"Heutiges Horoskop {score} Punkte · {tier} — {hint}","sumFortuneFallback":"Heutiges Gratis-Horoskop","sumBrain":"Gehirnalter {age} · Top {top} %","sumBenefit":"{n} mögliche Leistungen oder Erstattungen gefunden","sumTarot":"Heutiges 3-Karten-Tarot — {topic}","sumTarotNoTopic":"Heutiges 3-Karten-Tarot","sharedBadge":"Mit Ihnen geteiltes Ergebnis","sharedCta":"Selbst kostenlos ausprobieren →","sharedCtaAria":"Selbst kostenlos ausprobieren","sharedNote":"Kostenlos und ohne Anmeldung zugänglich.","messengers":["os","wa","sms","copy"]}},"fr":{"lang":"fr","weekdays":["Lun","Mar","Mer","Jeu","Ven","Sam","Dim"],"top":{"aria":"Horoscope et signe du jour gratuits","badge":"🔮 Horoscope gratuit du jour · signe","title":"Horoscope et signe du jour gratuits → Rapport IA de Réflexion","sub":"Saisissez une date de naissance pour lire gratuitement l’horoscope et le signe du jour. Pour aller plus loin : Rapport IA de Réflexion.","systems":"Thème astral oriental · Signe du zodiaque · Tarot · Numérologie","whoAria":"Pour qui est cette lecture ?","who":{"self":{"label":"Moi","aria":"Voir l’horoscope gratuit du jour avec ma date de naissance","note":"Saisissez votre date de naissance."},"family":{"label":"Famille","aria":"Voir l’horoscope gratuit du jour avec la date de naissance d’un proche","note":"Saisissez la date de naissance d’un proche."},"friend":{"label":"Ami","aria":"Voir l’horoscope gratuit du jour avec la date de naissance d’un ami","note":"Saisissez la date de naissance d’un ami."}},"cta":"Ouvrir l’horoscope gratuit du jour →","note":"Gratuit · sans inscription","fold":"Réduire","unfold":"Déployer","foldAria":"Réduire la carte horoscope gratuit","unfoldAria":"Déployer la carte horoscope gratuit"},"topics":{"aria":"Accès rapides par thème","heading":"Que cherchez-vous ?","more":"Tout voir →","moreAria":"Voir tous les livres {name}","trayTitle":"{name} — 3 choix","trayAria":"Livres recommandés — {name}","close":"Fermer","pick":"Voir le détail →","cbtEntry":"📝 Essayer un QCM de 1 à 3 questions sans inscription →","cbtAria":"Ouvrir l’essai QCM gratuit de certification","items":[{"key":"money","icon":"💰","label":"Impôts & Droit","sub":"Impôt · location · crédit · droits","hash":"#money","aria":"Voir les livres Impôts et Droit","picks":["impots-auto-fr","droit-locataire-fr","credit-immobilier-fr"]},{"key":"life","icon":"🩺","label":"Santé & Vie pratique","sub":"Mutuelle · aidants · handicap · énergie","hash":"#life","aria":"Voir les livres Santé et Vie pratique","picks":["sante-mutuelle-fr","aidants-apa-ehpad-fr","handicap-droits-fr"]},{"key":"ai","icon":"🛠","label":"IA & Travail","sub":"IA au quotidien · compétences","hash":"#ai","aria":"Voir les livres IA et Travail","picks":["ia-pratique-fr"]},{"key":"fortune","icon":"🔮","label":"Horoscope & Tarot","sub":"Thème astral · tarot","href":"/play/fortune/fr/","aria":"Ouvrir l’horoscope et le tarot gratuits","picks":[]}]},"cbt":{"exists":false,"pageTitle":"Essai QCM certification — 1 à 3 questions, gratuit sans inscription | KORENART PRESS","badge":"📝 Gratuit · sans inscription","title":"Essai QCM certificat","intro":"Essayez 3 questions dans un écran de type QCM. Choisissez une réponse et voyez aussitôt la bonne réponse et une courte explication.","start":"Commencer les 3 questions","startMeta":"Environ 1 minute · sans inscription · gratuit","progress":"Question {i} / {n}","next":"Question suivante →","seeResult":"Voir le résultat →","score":"{c} bonnes réponses sur 3","grades":["Parfait — les trois sont justes.","Bien — encore une et c’est dans la poche.","Pas de souci — lisez les explications et réessayez."],"explainTitle":"Réponses et explications","correct":"Bonne réponse","wrong":"Votre réponse","retry":"Réessayer","backToStore":"Retour à la boutique →","relatedTitle":"Pour aller plus loin sur cet examen","relatedCta":"Voir la fiche du livre →","quizName":"Essai QCM certification — 3 questions"},"stamp":{"aria":"Carte de tampons de la semaine","title":"Tampons de présence de la semaine","sub":"Un tampon par jour vous donne 1 pass de lecture gratuit pour aujourd’hui.","progress":"{n}/7 cette semaine","today":"Aujourd’hui","done":"Tamponné","none":"Pas encore","btnGuest":"Se connecter gratuitement et tamponner aujourd’hui","btnClaim":"Tamponner aujourd’hui et recevoir 1 pass","btnClaiming":"Tampon en cours…","claimed":"✅ Tampon du jour fait","claimedSub":"Revenez demain pour tamponner à nouveau.","bonusDone":"🎉 7 jours complets cette semaine — 1 friandise spéciale offerte !","bonusNote":"1 pass de lecture à chaque présence ! 7 jours complets (lun.–dim.) = 1 friandise spéciale offerte (un jour manqué et vous ne recevez que le pass quotidien).","bonusCta":"Donner la friandise dans la pièce de votre animal →","honest":"Un pass par jour, sans visite ni achat en boutique.","err":"Le tampon n’a pas pu être posé. Veuillez réessayer dans un instant.","cellAria":"{day} — {state}","loginNote":"Une fois connecté, votre semaine de tampons reprend exactement où vous en étiez."},"bundles":{"aria":"Packs thématiques et comparaison avec l’abonnement","heading":"Packs selon votre situation","sub":"Trois livres réunis pour la situation que vous vivez.","sumTpl":"3 titres à l’unité : {sum}","compare":{"aria":"Comparaison honnête avec l’abonnement","heading":"Comparer avec l’abonnement","rowBundle":"3 titres à l’unité","rowMonthName":"Mensuel","rowMonthValue":"2,10 € /mois · tous les livres sans pub pendant l’abonnement","rowYearName":"Annuel","rowYearValue":"17,10 € /an · 1,43 €/mois","lineTpl":"{sum} couvre plus de {n} mois d’abonnement mensuel.","lineStatic":"Tous les titres payants sont inclus dans l’abonnement.","note":"L’abonnement n’est pas un achat : vous lisez tous les livres sans pub pendant la durée de l’abonnement et gardez 3 téléchargements par mois. Résiliable à tout moment.","cta":"Voir les détails de l’abonnement →","ctaAria":"Voir les détails de l’abonnement"},"items":[{"key":"tax","title":"Impôts & revenus","blurb":"Impôt, micro-entrepreneur et épargne — 3 guides","slugs":["impots-auto-fr","impot-revenus-declaration-fr","epargne-livret-fr"],"sumSnapshot":null},{"key":"home","title":"Logement & location","blurb":"Locataire, crédit immobilier et copropriété — 3 guides","slugs":["droit-locataire-fr","credit-immobilier-fr","copropriete-syndic-fr"],"sumSnapshot":null},{"key":"health","title":"Santé & aidants","blurb":"Mutuelle, aidants et handicap — 3 guides","slugs":["sante-mutuelle-fr","aidants-apa-ehpad-fr","handicap-droits-fr"],"sumSnapshot":null}]},"share":{"aria":"Envoyer à la famille et aux amis","title":"💬 Envoyer à la famille & aux amis","os":"📱 Partager","kakao":"💬 KakaoTalk","line":"💚 LINE","wa":"🟢 WhatsApp","sms":"✉️ SMS","copy":"🔗 Copier le lien","copied":"Lien copié — collez-le où vous voulez.","copyFail":"Si la copie ne marche pas, appuyez longuement sur le lien.","kakaoToast":"Lien copié — collez-le dans la conversation.","shareTitle":"Résultat gratuit KORENART","note":"La personne qui reçoit le lien peut l’ouvrir gratuitement, sans se connecter.","invite":"Chaque ami inscrit gratuitement via votre lien d’invitation vous rapporte 3 pass de lecture et 24 heures de plus sur tous les niveaux de jeu (invitations illimitées).","inviteLink":"Voir les bonus d’invitation →","inviteAria":"Voir les bonus d’invitation","sumFortune":"Horoscope du jour : {score} · {tier} — {hint}","sumFortuneFallback":"Résultat de l’horoscope gratuit du jour","sumBrain":"Âge cérébral {age} ans · top {top} %","sumBenefit":"{n} aides ou remboursements possibles trouvés","sumTarot":"Tarot du jour, 3 cartes — {topic}","sumTarotNoTopic":"Tarot du jour, 3 cartes","sharedBadge":"Résultat partagé avec vous","sharedCta":"Essayer gratuitement moi aussi →","sharedCtaAria":"Essayer gratuitement moi aussi","sharedNote":"Accessible gratuitement, sans inscription.","messengers":["os","wa","sms","copy"]}},"es":{"lang":"es","weekdays":["Lun","Mar","Mié","Jue","Vie","Sáb","Dom"],"top":{"aria":"Horóscopo y signo de hoy gratis","badge":"🔮 Horóscopo gratis de hoy · signo","title":"Horóscopo y signo de hoy gratis → Guía IA de Vida","sub":"Introduce una fecha de nacimiento para ver gratis el horóscopo y el signo de hoy. Para profundizar: Guía IA de Vida.","systems":"Carta astral oriental · Signo zodiacal · Tarot · Numerología","whoAria":"¿Para quién es la lectura?","who":{"self":{"label":"Yo","aria":"Ver el horóscopo gratis de hoy con mi fecha de nacimiento","note":"Introduce tu fecha de nacimiento."},"family":{"label":"Familia","aria":"Ver el horóscopo gratis de hoy con la fecha de nacimiento de un familiar","note":"Introduce la fecha de nacimiento de un familiar."},"friend":{"label":"Amigo/a","aria":"Ver el horóscopo gratis de hoy con la fecha de nacimiento de un amigo","note":"Introduce la fecha de nacimiento de un amigo."}},"cta":"Ver el horóscopo gratis de hoy →","note":"Gratis · sin registro","fold":"Contraer","unfold":"Desplegar","foldAria":"Contraer la tarjeta del horóscopo gratis","unfoldAria":"Desplegar la tarjeta del horóscopo gratis"},"topics":{"aria":"Accesos rápidos por tema","heading":"¿Qué buscas?","more":"Ver todo →","moreAria":"Ver todos los libros de {name}","trayTitle":"{name} — 3 recomendados","trayAria":"Libros recomendados de {name}","close":"Cerrar","pick":"Ver detalle →","cbtEntry":"📝 Prueba 1–3 preguntas tipo CBT sin registro →","cbtAria":"Abrir la prueba CBT gratuita de certificación","items":[{"key":"money","icon":"💰","label":"Impuestos & Ley","sub":"Renta · alquiler · hipoteca · derechos","hash":"#money","aria":"Ver libros de Impuestos y Ley","picks":["autonomo-renta-es","alquiler-vivienda-es","hipoteca-compra-es"]},{"key":"life","icon":"🩺","label":"Salud & Vida diaria","sub":"Baja médica · dependencia · discapacidad · hogar","hash":"#life","aria":"Ver libros de Salud y Vida diaria","picks":["baja-medica-incapacidad-es","dependencia-mayores-es","discapacidad-derechos-es"]},{"key":"ai","icon":"🛠","label":"IA & Trabajo","sub":"IA práctica 2027","hash":"#ai","aria":"Ver libros de IA y Trabajo","picks":["ia-practica-es"]},{"key":"fortune","icon":"🔮","label":"Horóscopo & Tarot","sub":"Carta natal · tarot","href":"/play/fortune/es/","aria":"Abrir el horóscopo y tarot gratis","picks":[]}]},"cbt":{"exists":false,"pageTitle":"Prueba CBT de certificación — 1 a 3 preguntas, gratis sin registro | KORENART PRESS","badge":"📝 Gratis · sin registro","title":"Prueba CBT de certificación","intro":"Prueba 3 preguntas en una pantalla tipo CBT. Elige una respuesta y mira al instante la correcta con una explicación breve.","start":"Empezar las 3 preguntas","startMeta":"Alrededor de 1 minuto · sin registro · gratis","progress":"Pregunta {i} / {n}","next":"Siguiente pregunta →","seeResult":"Ver resultado →","score":"{c} de 3 correctas","grades":["¡Perfecto! Las tres correctas.","¡Bien! Con una más ya vas seguro.","No pasa nada: lee las explicaciones y vuelve a intentarlo."],"explainTitle":"Respuestas y explicaciones","correct":"Correcta","wrong":"Tu respuesta","retry":"Intentar de nuevo","backToStore":"Volver a la tienda →","relatedTitle":"Más para preparar este examen","relatedCta":"Ver detalles del libro →","quizName":"Prueba CBT de certificación — 3 preguntas"},"stamp":{"aria":"Tarjeta de sellos de la semana","title":"Sellos de asistencia de la semana","sub":"Un sello al día te da 1 pase de lectura gratis para hoy.","progress":"{n}/7 esta semana","today":"Hoy","done":"Sellado","none":"Aún no","btnGuest":"Iniciar sesión gratis y sellar hoy","btnClaim":"Sellar hoy y recibir 1 pase","btnClaiming":"Sellando…","claimed":"✅ Ya sellaste hoy","claimedSub":"Mañana puedes volver a sellar.","bonusDone":"🎉 ¡7 días completos esta semana! Te regalamos 1 golosina especial.","bonusNote":"¡1 pase de lectura por cada día de asistencia! Completa los 7 días (lun–dom) y llévate 1 golosina especial gratis (si falta un día, solo recibes el pase diario).","bonusCta":"Dar la golosina en la habitación de tu mascota →","honest":"Un pase al día, sin visitar ni comprar en la tienda.","err":"No se pudo sellar ahora. Inténtalo de nuevo en un momento.","cellAria":"{day} — {state}","loginNote":"Al iniciar sesión, tu semana de sellos sigue justo donde ibas."},"bundles":{"aria":"Packs temáticos y comparación con la suscripción","heading":"Packs según tu situación","sub":"Tres libros reunidos para la situación que estás viviendo.","sumTpl":"3 títulos sueltos: {sum}","compare":{"aria":"Comparación honesta con la suscripción","heading":"Compáralo con la suscripción","rowBundle":"3 títulos sueltos","rowMonthName":"Mensual","rowMonthValue":"2,10 € /mes · todos los libros sin anuncios mientras dure la suscripción","rowYearName":"Anual","rowYearValue":"17,10 € /año · 1,43 €/mes","lineTpl":"{sum} cubre más de {n} meses de suscripción mensual.","lineStatic":"Todos los títulos de pago están incluidos en la suscripción.","note":"La suscripción no es una compra: durante el periodo lees todos los libros sin anuncios y guardas 3 descargas al mes. Cancela cuando quieras.","cta":"Ver detalles de la suscripción →","ctaAria":"Ver los detalles de la suscripción"},"items":[{"key":"tax","title":"Renta y autónomos","blurb":"IRPF, autónomos y ahorro — 3 guías","slugs":["autonomo-renta-es","renta-irpf-declaracion-es","ahorro-inversion-es"],"sumSnapshot":null},{"key":"home","title":"Vivienda y alquiler","blurb":"Alquiler, hipoteca y comunidad — 3 guías","slugs":["alquiler-vivienda-es","hipoteca-compra-es","comunidad-propietarios-es"],"sumSnapshot":null},{"key":"health","title":"Salud y dependencia","blurb":"Baja médica, dependencia y discapacidad — 3 guías","slugs":["baja-medica-incapacidad-es","dependencia-mayores-es","discapacidad-derechos-es"],"sumSnapshot":null}]},"share":{"aria":"Enviar a familiares y amigos","title":"💬 Enviar a familiares y amigos","os":"📱 Compartir","kakao":"💬 KakaoTalk","line":"💚 LINE","wa":"🟢 WhatsApp","sms":"✉️ SMS","copy":"🔗 Copiar enlace","copied":"Enlace copiado: pégalo donde quieras.","copyFail":"Si no se copia, mantén pulsado el enlace para copiarlo.","kakaoToast":"Enlace copiado: pégalo en el chat.","shareTitle":"Resultado gratis KORENART","note":"Quien recibe el enlace puede abrirlo gratis, sin iniciar sesión.","invite":"Por cada amigo que se registre gratis con tu enlace de invitación: 3 pases de lectura y 24 horas más de acceso a todos los niveles (invitaciones sin límite).","inviteLink":"Ver bonos de invitación →","inviteAria":"Ver los bonos de invitación","sumFortune":"Horóscopo de hoy: {score} · {tier} — {hint}","sumFortuneFallback":"Resultado del horóscopo gratis de hoy","sumBrain":"Edad cerebral {age} · top {top} %","sumBenefit":"{n} ayudas o devoluciones posibles encontradas","sumTarot":"Tarot de hoy, 3 cartas — {topic}","sumTarotNoTopic":"Tarot de hoy, 3 cartas","sharedBadge":"Resultado compartido contigo","sharedCta":"Probar gratis yo también →","sharedCtaAria":"Probar gratis yo también","sharedNote":"Se puede ver gratis y sin registro.","messengers":["os","wa","sms","copy"]}}};
  (function () {
    var WN = { ko: '내 것·가족·친구 생년월일을 넣어 보세요!', en: "Try your own birth date, a family member's or a friend's!", ja: 'ご自分・ご家族・ご友人の生年月日を入れてみてください！', zh: '試試自己、家人或朋友的生日吧！', de: 'Geben Sie Ihr eigenes Geburtsdatum, das eines Familienmitglieds oder das eines Freundes ein!', fr: "Essayez votre date de naissance, celle d'un proche ou d'un ami !", es: '¡Prueba con tu fecha de nacimiento, la de un familiar o la de un amigo!' };
    for (var k in WN) { if (COPY[k] && COPY[k].top) COPY[k].top.whoPrompt = WN[k]; }
  })();
  var CBT_BANK = {"ko":{"quizId":"civil9","questions":[{"q":"다음 중 맞춤법이 옳은 것은?","opts":["며칠동안","며칠 동안","몇일 동안","몇 일 동안"],"a":1,"exp":"‘몇 일’이 아니라 ‘며칠’로 적습니다. ‘며칠 동안’이 옳습니다."},{"q":"다음 중 반의어 관계가 아닌 것은?","opts":["웃다 – 웃기다","밝다 – 어둡다","길다 – 짧다","뜨겁다 – 차갑다"],"a":0,"exp":"‘웃다’와 ‘웃기다’는 반대 뜻이 아닙니다. ‘웃다’의 반의어는 ‘울다’입니다."},{"q":"‘밥’을 높여 이르는 말은?","opts":["진지","반찬","국물","식기"],"a":0,"exp":"‘진지’는 ‘밥’을 높여 이르는 말입니다."}],"books":["cert-civil-korean","cert-civil9-english","cert-civil-khistory"],"booksDetail":[{"slug":"cert-civil-korean","href":"/store/p/ko/cert-civil-korean.html","img":"/store/assets/covers/cert-civil-korean-kr-card-v5.webp?v=20261229p2x","title":"2027 9급 공무원 국어 핵심총정리 + 실전 모의고사 100문항 + 암기 MP3","price":"₩4,900"},{"slug":"cert-civil9-english","href":"/store/p/ko/cert-civil9-english.html","img":"/store/assets/covers/cert-civil9-english-kr-card-v5.webp?v=20261229p2x","title":"2027 9급 공무원 영어 한 권 끝장 + 실전 모의고사 100문항 + 암기 MP3","price":"₩4,900"},{"slug":"cert-civil-khistory","href":"/store/p/ko/cert-civil-khistory.html","img":"/store/assets/covers/cert-civil-khistory-ko-58-v5.webp?v=20261229p2x","title":"2027 9급 공무원 한국사 핵심총정리 + 실전 모의고사 100문항 + 암기 MP3 20트랙","price":"₩4,900"}],"set":null},"en":{"quizId":"aws","questions":[{"q":"Which AWS service provides resizable virtual servers in the cloud?","opts":["Amazon S3","Amazon EC2","Amazon Route 53","Amazon RDS"],"a":1,"exp":"Amazon EC2 provides resizable virtual servers (instances)."},{"q":"You need a shared file system that several EC2 instances can mount at the same time. Which service fits best?","opts":["AWS CloudTrail","Amazon S3 Glacier","Amazon EBS","Amazon EFS"],"a":3,"exp":"Amazon EFS is a shared, elastic file system for EC2; EBS volumes attach to one instance at a time."},{"q":"What does the 'R' in Amazon RDS stand for?","opts":["Regional","Redundant","Remote","Relational"],"a":3,"exp":"RDS = Relational Database Service."}],"books":["cert-aws-clf-c02","aws-clf-en","cert-aws-saa-c03"],"booksDetail":[{"slug":"cert-aws-clf-c02","href":"/store/p/en/cert-aws-clf-c02.html","img":"/store/assets/covers/cert-aws-clf-c02-en-card-v5.webp?v=20261227v2","title":"AWS Certified Cloud Practitioner (CLF-C02) 2027 Exam Prep + Practice Test Simulator","price":"$4.99"},{"slug":"aws-clf-en","href":"/store/p/en/aws-clf-en.html","img":"/store/assets/covers/aws-clf-en-en-card-v6.webp?v=20261228ov","title":"2027 AWS Certified Cloud Practitioner (CLF-C02) Complete Mastery (Core Summary)","price":"US$4.99"},{"slug":"cert-aws-saa-c03","href":"/store/p/en/cert-aws-saa-c03.html","img":"/store/assets/covers/cert-aws-saa-c03-en-card-v5.webp?v=20261227v2","title":"2027 AWS Certified Solutions Architect - Associate (SAA-C03) Study Guide + Practice Test","price":"$4.99"}],"set":null},"ja":{"quizId":"boki","questions":[{"q":"「現金」は会計の5要素のうちどれ？","opts":["資産","負債","純資産","収益"],"a":0,"exp":"現金は資産の勘定科目です。"},{"q":"商品を仕入れ、代金を後払いにした。正しい仕訳は？","opts":["（借）売掛金 /（貸）売上","（借）仕入 /（貸）現金","（借）買掛金 /（貸）仕入","（借）仕入 /（貸）買掛金"],"a":3,"exp":"後払いの仕入は、費用の仕入（借方）と負債の買掛金（貸方）の増加になります。"},{"q":"「売掛金」が増加したとき、仕訳は借方・貸方のどちら？","opts":["仕訳しない","借方","どちらでもない","貸方"],"a":1,"exp":"資産の増加は借方に記入します。"}],"books":["cert-boki-jp","boki2-jp","boki3-jp"],"booksDetail":[{"slug":"cert-boki-jp","href":"/store/p/ja/cert-boki-jp.html","img":"/store/assets/covers/cert-boki-jp-card-v5.webp?v=20261229p2x","title":"2027 日商簿記 3級・2級 一発合格・仕訳60問・模擬試験・暗記MP3実践キット","price":"¥780"},{"slug":"boki2-jp","href":"/store/p/ja/boki2-jp.html","img":"/store/assets/covers/boki2-jp-ja-card-v6.webp?v=20261228ov","title":"2027 日商簿記2級（商業簿記・工業簿記）完全合格 （要点まとめ版）テキスト＆模擬試験100選","price":"¥500"},{"slug":"boki3-jp","href":"/store/p/ja/boki3-jp.html","img":"/store/assets/covers/boki3-jp-ja-card-v6.webp?v=20261228ov","title":"日商簿記3級 100画面完全攻略 （要点まとめ版） 正統教材","price":"¥490"}],"set":null},"zh":{"quizId":"realtor","questions":[{"q":"依《不動產經紀業管理條例》，不動產經紀人須經考試及格並取得何種證書？","opts":["不動產經紀人證書","地政士證書","建築師證書","律師證書"],"a":0,"exp":"經不動產經紀人考試及格並領有不動產經紀人證書，才能執行經紀業務。"},{"q":"不動產經紀業應加入何處公會？","opts":["商業總會","工會","直轄市或縣（市）不動產經紀業公會","農會"],"a":2,"exp":"不動產經紀業應加入營業處所所在地之不動產經紀業公會。"},{"q":"依民法規定，不動產物權因法律行為而取得者，非經下列何者，不生效力？","opts":["公證","投保","登記","交付"],"a":2,"exp":"民法第 758 條：不動產物權依法律行為而取得、設定、喪失及變更者，非經登記，不生效力。"}],"books":["tw-realtor-zh","tw-re-agent-zh","bookkeeper-zh"],"booksDetail":[{"slug":"tw-realtor-zh","href":"/store/p/zh/tw-realtor-zh.html","img":"/store/assets/covers/tw-realtor-zh-zh-card-v5.webp?v=20261229p2x","title":"2027 台灣不動產經紀人·民法·土地法規與實務滿分正統教材＆歷屆試題100選","price":"NT$130"},{"slug":"tw-re-agent-zh","href":"/store/p/zh/tw-re-agent-zh.html","img":"/store/assets/covers/tw-re-agent-zh-zh-card-v6.webp?v=20261228ov","title":"2027 不動產經紀營業員 100 畫面完全攻略 （重點精華版） 正統教材","price":"NT$130"},{"slug":"bookkeeper-zh","href":"/store/p/zh/bookkeeper-zh.html","img":"/store/assets/covers/bookkeeper-zh-zh-card-v6.webp?v=20261228ov","title":"2027 記帳士 國家考試 完全攻略 （重點精華版） 正統教材","price":"NT$130"}],"set":null}};

  function detectLang() {
    var hl = String((doc.documentElement && (doc.documentElement.getAttribute('lang') || doc.documentElement.getAttribute('data-lang'))) || 'en').toLowerCase();
    if (hl.indexOf('zh') === 0) return 'zh';
    hl = hl.slice(0, 2);
    return LANGS.indexOf(hl) >= 0 ? hl : 'en';
  }
  var LANG = detectLang();
  var C = COPY[LANG] || COPY.en;

  function esc(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function fill(tpl, map) {
    return String(tpl === undefined || tpl === null ? '' : tpl).replace(/\{(\w+)\}/g, function (m, k) {
      return (map && map[k] !== undefined && map[k] !== null) ? String(map[k]) : m;
    });
  }
  function ls(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function jget(k) { try { return JSON.parse(ls(k) || 'null'); } catch (e) { return null; } }

  /* 구독자(무광고) 판정 — house-line JS 와 같은 순서 */
  function isAdFree() {
    try {
      if(g.KP_AD_FREE===true)return true;
      if (g.KorenartMember && typeof g.KorenartMember.isAdFree === 'function' && g.KorenartMember.isAdFree()) return true;
      if (g.KNAdFree && typeof g.KNAdFree.isAdFree === 'function' && g.KNAdFree.isAdFree()) return true;
      if (g.KP_AD_FREE === true) return true;
      var m = jget('korenart_member_v1');
      if (m) {
        if (m.ad_free === true) return true;
        if (m.ad_free !== false && m.ad_free_until) { var t = Date.parse(m.ad_free_until); if (isFinite(t) && t > Date.now()) return true; }
      }
      if (ls('korenart_adfree_v1') === '1' || ls('knplay_adfree_v1') === '1') return true;
    } catch (e) {}
    return false;
  }
  function applyAdFree() {
    try { doc.documentElement.classList.toggle('g5-sub', isAdFree()); } catch (e) {}
  }

  /* ── 가격 문자열 파서/포매터 (라이브 카드 DOM 가격에서 합계 계산) ── */
  function parsePrice(txt) {
    var s = String(txt || '').replace(/\u00a0/g, ' ').trim();
    var m = s.match(/^([^\d]*)([\d.,]+)\s*(.*)$/);
    if (!m) return null;
    var prefix = (m[1] || '').trim(), num = m[2], suffix = (m[3] || '').trim();
    var dec = false;
    if (/,/.test(num) && /,\d{3}(?:\D|$)/.test(num)) num = num.replace(/,/g, '');
    else if (/^\d+,\d{1,2}$/.test(num)) { dec = true; num = num.replace(',', '.'); }
    else if (/\.\d{1,2}$/.test(num)) dec = true;
    num = num.replace(/,/g, '');
    var v = parseFloat(num);
    if (!isFinite(v)) return null;
    return { prefix: prefix, suffix: suffix, value: v, dec: dec };
  }
  function fmtPrice(prefix, value, dec) {
    if (dec) return prefix + (Math.round(value * 100) / 100).toFixed(2);
    var n = Math.round(value);
    return prefix + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  /* ── 카탈로그 DOM 에서 실제 카드 찾기(없으면 null → 있는 척 안 함) ── */
  function findCard(slug) {
    var grid = doc.getElementById('catalogGrid');
    if (!grid) return null;
    var links = grid.querySelectorAll('a.card');
    var needle = '/' + slug + '.html';
    for (var i = 0; i < links.length; i++) {
      if ((links[i].getAttribute('href') || '').indexOf(needle) >= 0) return links[i];
    }
    return null;
  }
  function cardData(a) {
    var img = a.querySelector('img'), t = a.querySelector('.card__title'), p = a.querySelector('.card__price');
    return {
      href: a.getAttribute('href') || '',
      img: img ? (img.getAttribute('src') || '') : '',
      title: t ? String(t.textContent || '').trim() : '',
      price: p ? String(p.textContent || '').trim() : ''
    };
  }

  /* ───────── ① 오늘 무료 운세·별자리 top card ───────── */
  function foldKey() { return 'g5_fold_v1_' + LANG; }
  function isFolded() {
    var o = jget(foldKey());
    if (!o || !o.t) return false;
    return (Date.now() - Number(o.t)) < FOLD_DAYS * 86400000;
  }
  function renderFortuneTop(el) {
    var t = C.top, base = '/play/fortune/' + LANG + '/';
    el.setAttribute('aria-label', t.aria);
    el.innerHTML =
      '<div class="g5-wrap"><div class="g5-top__in">' +
        '<div class="g5-top__head">' +
          '<span class="g5-top__badge">' + esc(t.badge) + '</span>' +
          '<button type="button" class="g5-top__fold" data-g5-fold aria-expanded="true" aria-controls="g5-top-body">' + esc(t.fold) + '</button>' +
        '</div>' +
        '<h2 class="g5-top__t">' + esc(t.title) + '</h2>' +
        '<div class="g5-top__body" id="g5-top-body">' +
          '<p class="g5-top__s">' + esc(t.sub) + '</p>' +
          '<p class="g5-top__sys">' + esc(t.systems) + '</p>' +
          '<p class="g5-top__whoprompt" data-g5-whoprompt="1">' + esc(t.whoPrompt || '') + '</p>' +
          '<a class="g5-top__cta" href="' + base + '">' + esc(t.cta) + '</a>' +
          '<p class="g5-top__note">' + esc(t.note) + '</p>' +
        '</div>' +
      '</div></div>';
    var btn = el.querySelector('[data-g5-fold]');
    function setFold(fold) {
      el.classList.toggle('is-folded', !!fold);
      btn.setAttribute('aria-expanded', fold ? 'false' : 'true');
      btn.textContent = fold ? t.unfold : t.fold;
      btn.setAttribute('aria-label', fold ? t.unfoldAria : t.foldAria);
    }
    setFold(isFolded());
    btn.addEventListener('click', function () {
      var next = !el.classList.contains('is-folded');
      setFold(next);
      try {
        if (next) localStorage.setItem(foldKey(), JSON.stringify({ t: Date.now() }));
        else localStorage.removeItem(foldKey());
      } catch (e) {}
    });
  }

  /* ───────── ② 4주제 입구 + 추천 3권 tray ───────── */
  function renderTopics(el) {
    var t = C.topics;
    el.setAttribute('aria-label', t.aria);
    var h = '<div class="g5-wrap">';
    h += '<h2 class="g5-topics__h">' + esc(t.heading) + '</h2><div class="g5-topics__grid">';
    t.items.forEach(function (it) {
      var href = it.href ? it.href : it.hash;
      h += '<a class="g5-topic g5-topic--' + esc(it.key) + '" data-g5-topic="' + esc(it.key) + '" href="' + esc(href) + '" aria-label="' + esc(it.aria) + '">' +
        '<span class="g5-topic__ico" aria-hidden="true">' + it.icon + '</span>' +
        '<b class="g5-topic__t">' + esc(it.label) + '</b>' +
        '<span class="g5-topic__s">' + esc(it.sub) + '</span></a>';
    });
    h += '</div>';
    if (C.cbt && C.cbt.exists) h += '<a class="g5-cbt" href="/store/trial/cbt-' + LANG + '/" aria-label="' + esc(t.cbtAria) + '">' + esc(t.cbtEntry) + '</a>';
    h += '<section class="g5-tray" data-g5-tray hidden aria-live="polite">' +
      '<div class="g5-tray__head"><h3 class="g5-tray__h" data-g5-tray-h></h3>' +
      '<button type="button" class="g5-tray__x" data-g5-tray-x aria-label="' + esc(t.close) + '">✕ ' + esc(t.close) + '</button></div>' +
      '<div class="g5-tray__grid" data-g5-tray-grid></div>' +
      '<div class="g5-tray__foot"><a class="g5-tray__more" data-g5-tray-more href="#all"></a></div>' +
      '</section></div>';
    el.innerHTML = h;

    var tray = el.querySelector('[data-g5-tray]');
    var trayH = el.querySelector('[data-g5-tray-h]');
    var trayGrid = el.querySelector('[data-g5-tray-grid]');
    var trayMore = el.querySelector('[data-g5-tray-more]');

    function closeTray() { tray.hidden = true; }
    function openTray(key) {
      var it = null;
      for (var i = 0; i < t.items.length; i++) if (t.items[i].key === key) it = t.items[i];
      if (!it || !it.picks || !it.picks.length) return;
      var cards = [];
      it.picks.forEach(function (slug) { var a = findCard(slug); if (a) cards.push(cardData(a)); });
      if (!cards.length) { closeTray(); return; }
      trayH.textContent = fill(t.trayTitle, { name: it.label });
      trayGrid.setAttribute('aria-label', fill(t.trayAria, { name: it.label }));
      trayGrid.innerHTML = cards.map(function (d) {
        return '<a class="g5-pick" href="' + esc(d.href) + '">' +
          (d.img ? '<img loading="lazy" alt="" src="' + esc(d.img) + '">' : '') +
          '<span class="g5-pick__t">' + esc(d.title) + '</span>' +
          (d.price ? '<span class="g5-pick__p">' + esc(d.price) + '</span>' : '') +
          '<span class="g5-pick__go">' + esc(t.pick) + '</span></a>';
      }).join('');
      trayMore.href = it.hash || '#all';
      trayMore.textContent = t.more;
      trayMore.setAttribute('aria-label', fill(t.moreAria, { name: it.label }));
      tray.hidden = false;
      try { tray.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (e) { tray.scrollIntoView(); }
    }
    [].forEach.call(el.querySelectorAll('a[data-g5-topic]'), function (a) {
      if ((a.getAttribute('href') || '').charAt(0) !== '#') return;   /* 다른 페이지로 가는 링크는 그대로 이동 */
      a.addEventListener('click', function (ev) {
        ev.preventDefault();
        openTray(a.getAttribute('data-g5-topic'));
      });
    });
    el.querySelector('[data-g5-tray-x]').addEventListener('click', closeTray);
    trayMore.addEventListener('click', function () { closeTray(); });
  }

  /* ───────── ③ 월~일 7칸 출석 도장판 ───────── */
  function kstToday() { return new Date(Date.now() + 32400000).toISOString().slice(0, 10); }
  function addDays(ds, n) { var d = new Date(ds + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function mondayOf(ds) { var d = new Date(ds + 'T00:00:00Z'); var wd = d.getUTCDay(); d.setUTCDate(d.getUTCDate() - ((wd + 6) % 7)); return d.toISOString().slice(0, 10); }

  function renderStamp(el) {
    var t = C.stamp, KT = g.KTlLoop || null;
    el.setAttribute('aria-label', t.aria);
    el.innerHTML = '<div class="g5-wrap"><div class="g5-stamp__in">' +
      '<div class="g5-stamp__head"><h2 class="g5-stamp__h">' + esc(t.title) + '</h2><span class="g5-stamp__n" data-g5-stamp-n></span></div>' +
      '<p class="g5-stamp__s">' + esc(t.sub) + '</p>' +
      '<ol class="g5-stamp__week" data-g5-stamp-week aria-label="' + esc(t.aria) + '"></ol>' +
      '<button type="button" class="g5-stamp__btn" data-g5-stamp-btn></button>' +
      '<p class="g5-stamp__status" data-g5-stamp-status role="status"></p>' +
      '<p class="g5-stamp__bonus">' + esc(t.bonusNote) + '</p>' +
      '<p class="g5-stamp__cta" data-g5-stamp-cta hidden><a href="/pet/' + esc(LANG) + '/" style="display:inline-flex;align-items:center;min-height:44px;padding:0 6px;color:#10368b;font-weight:800;text-decoration:underline">' + esc(t.bonusCta) + '</a></p>' +
      '<p class="g5-stamp__honest">' + esc(t.honest) + '</p>' +
      '</div></div>';

    var weekEl = el.querySelector('[data-g5-stamp-week]');
    var nEl = el.querySelector('[data-g5-stamp-n]');
    var btn = el.querySelector('[data-g5-stamp-btn]');
    var stEl = el.querySelector('[data-g5-stamp-status]');
    var ctaEl = el.querySelector('[data-g5-stamp-cta]');
    var bus = false;
    var today = kstToday();
    var requestId=0, server = null;      /* r16 attend7 응답 {week_key, days[], today, week_count, streak, bonus_week} */

    function logged() { try { return !!(KT && KT.shopSession && KT.shopSession()); } catch (e) { return false; } }
    function used() {
      if (server && Array.isArray(server.days) && server.days.indexOf(today)>=0) return true;
      try { return !!(KT && KT.shopUsed && KT.shopUsed() === 1); } catch (e) { return false; }
    }
    function paint() {
      var wk = (server && server.week_key) ? server.week_key : mondayOf(today);
      if (server && server.today) today = server.today;
      var days = (server && server.days) ? server.days : [];
      var u = used();
      var dayList = days.slice();
      if (u && dayList.indexOf(today) < 0) dayList.push(today);
      if (server && server.week_key && server.week_key !== mondayOf(today)) { wk = server.week_key; }

      var cells = '';
      for (var i = 0; i < 7; i++) {
        var ds = addDays(wk, i);
        var done = dayList.indexOf(ds) >= 0;
        var isToday = ds === today;
        var stateTxt = done ? t.done : t.none;
        cells += '<li class="g5-day' + (done ? ' is-done' : '') + (isToday ? ' is-today' : '') + '" aria-label="' +
          esc(fill(t.cellAria, { day: C.weekdays[i], state: stateTxt })) + '">' +
          '<span class="g5-day__w" aria-hidden="true">' + esc(C.weekdays[i]) + '</span>' +
          '<span class="g5-day__c" aria-hidden="true">' + (done ? '✓' : (isToday ? '●' : '○')) + '</span></li>';
      }
      weekEl.innerHTML = cells;
      var count = (server && typeof server.week_count === 'number') ? server.week_count : dayList.length;
      nEl.textContent = fill(t.progress, { n: count });

      var bonus = !!(server && server.week_key && server.bonus_week && server.bonus_week === server.week_key) || !!(server && server.bonus_done);
      if (!logged()) {
        btn.hidden = false; btn.disabled = bus; btn.textContent = t.btnGuest; stEl.textContent = t.loginNote;
      } else if (!u) {
        btn.hidden = false; btn.disabled = bus; btn.textContent = t.btnClaim; stEl.textContent = '';
      } else {
        btn.hidden = true;
        stEl.textContent = bonus ? t.bonusDone : (t.claimed + ' ' + t.claimedSub);
      }
      if (ctaEl) ctaEl.hidden = !(logged() && u && bonus);
    }
    function load() {
      var req=++requestId; KT=g.KTlLoop || KT;
      if(!logged()){ server=null;paint();return; }
      if (!KT || typeof KT.attend7 !== 'function') { paint(); return; }
      var p = null;
      try { p = KT.attend7(); } catch (e) { p = null; }
      if (p && typeof p.then === 'function') {
        p.then(function (a) { if(req!==requestId)return; server=logged()?a:null; paint(); }, function () { paint(); });
      } else { if (p) server = p; paint(); }
    }
    btn.addEventListener('click', function () {
      KT=g.KTlLoop || KT;
      if (bus) return;
      if (!KT) { location.assign('/store/member/'+(LANG==='ko'?'':LANG+'/')); return; }
      if (!logged()) { if (g.KPTicketLedger && g.KPTicketLedger.login) g.KPTicketLedger.login();
        else if (KT.login) KT.login();
        else if (g.KORENART_MASTER_FRAME && g.KORENART_MASTER_FRAME.openAuth) g.KORENART_MASTER_FRAME.openAuth('login');
        else location.assign('/store/member/'+(LANG==='ko'?'':LANG+'/')); return; }
      bus = true; paint();
      try {
        Promise.resolve(KT.shopVisit('daily')).then(function (r) {
          bus = false;
          if (r && r.ok) { try { if (KT.refreshBadges) KT.refreshBadges(); } catch (e) {} load(); }
          else { paint(); stEl.textContent = t.err; }
        }, function () { bus = false; paint(); stEl.textContent = t.err; });
      } catch (e) { bus = false; paint(); stEl.textContent = t.err; }
    });
    doc.addEventListener('km:member',function(){ server=null; paint(); load(); });
    g.addEventListener('pageshow',function(e){if(e.persisted)load();});
    doc.addEventListener('visibilitychange',function(){if(!doc.hidden){today=kstToday();load();}});
    load();
  }

  /* ───────── ④ 상황별 테마 꾸러미 + 구독 정직 비교 ───────── */
  function renderBundles(el) {
    var B = C.bundles, CMP = B.compare;
    el.setAttribute('aria-label', B.aria);
    var html = '<div class="g5-wrap"><h2 class="g5-bundles__h">' + esc(B.heading) + '</h2><p class="g5-bundles__s">' + esc(B.sub) + '</p><div class="g5-bundle-grid">';
    var sumObjs = [];

    B.items.forEach(function (it) {
      var cards = [], nums = [], prefix = '', anyDec = false, allHave = true;
      it.slugs.forEach(function (slug) {
        var a = findCard(slug);
        if (!a) { allHave = false; return; }
        var d = cardData(a); cards.push(d);
        var p = parsePrice(d.price);
        if (p && !p.suffix) {
          nums.push(p.value);
          if (/^US\$/.test(p.prefix)) prefix = 'US$'; else if (!prefix) prefix = p.prefix;
          if (p.dec) anyDec = true;
        } else { allHave = false; }
      });
      var sumTxt = '';
      if (allHave && nums.length === it.slugs.length && nums.length) {
        var s = 0; for (var i = 0; i < nums.length; i++) s += nums[i];
        var val = Math.round(s * 100) / 100;
        sumTxt = fmtPrice(prefix, val, anyDec);
        sumObjs.push({ v: val, txt: sumTxt });
      }
      html += '<article class="g5-bundle"><h3 class="g5-bundle__t">' + esc(it.title) + '</h3><p class="g5-bundle__b">' + esc(it.blurb) + '</p><ul class="g5-bundle__books">';
      cards.forEach(function (d) {
        html += '<li><a class="g5-bbook" href="' + esc(d.href) + '">' + (d.img ? '<img loading="lazy" alt="" src="' + esc(d.img) + '">' : '') +
          '<span class="g5-bbook__t">' + esc(d.title) + '</span>' + (d.price ? '<span class="g5-bbook__p">' + esc(d.price) + '</span>' : '') + '</a></li>';
      });
      html += '</ul>' + (sumTxt ? '<p class="g5-bundle__sum">' + esc(fill(B.sumTpl, { sum: sumTxt })) + '</p>' : '') + '</article>';
    });
    html += '</div>';

    html += '<section class="g5-cmp" id="g5-sub-compare" aria-label="' + esc(CMP.aria) + '"><h3 class="g5-cmp__h">' + esc(CMP.heading) + '</h3><div class="g5-cmp__rows">';
    var minObj = null, maxObj = null;
    sumObjs.forEach(function (o) {
      if (!minObj || o.v < minObj.v) minObj = o;
      if (!maxObj || o.v > maxObj.v) maxObj = o;
    });
    var sumCmp = '';
    if (minObj) sumCmp = (minObj.txt === maxObj.txt) ? minObj.txt : (minObj.txt + ' ~ ' + maxObj.txt);
    if (minObj) html += '<div class="g5-cmp__row"><span class="g5-cmp__k">' + esc(CMP.rowBundle) + '</span><span class="g5-cmp__v">' + esc(sumCmp) + '</span></div>';
    html += '<div class="g5-cmp__row"><span class="g5-cmp__k">' + esc(CMP.rowMonthName) + '</span><span class="g5-cmp__v">' + esc(CMP.rowMonthValue) + '</span></div>';
    if (LANG !== 'ko') html += '<div class="g5-cmp__row"><span class="g5-cmp__k">' + esc(CMP.rowYearName) + '</span><span class="g5-cmp__v">' + esc(CMP.rowYearValue) + '</span></div>';
    html += '</div>';

    var pMonth = parsePrice(CMP.rowMonthValue);
    var nMonths = (minObj && pMonth && pMonth.value > 0) ? Math.floor(minObj.v / pMonth.value) : 0;
    if (nMonths >= 1) html += '<p class="g5-cmp__line">' + esc(fill(CMP.lineTpl, { sum: sumCmp, n: nMonths })) + '</p>';
    else html += '<p class="g5-cmp__line">' + esc(CMP.lineStatic) + '</p>';
    html += '<p class="g5-cmp__note">' + esc(CMP.note) + '</p>';
    html += '<a class="g5-cmp__cta" href="#passes" data-kn-subscribe="1" aria-label="' + esc(CMP.ctaAria) + '">' + esc(CMP.cta) + '</a>';
    html += '</section></div>';
    el.innerHTML = html;
  }

  /* ───────── ②-b CBT 맛보기 페이지 (/store/trial/cbt-{lang}/) ─────────
     · 문제 3개(기존 play 퀴즈 데이터 그대로) · 로그인 없음 · 결과 화면에
       관련 교재(집 링크) + AdSense 안전 슬롯(정적 [data-mz-ad], 결과가 열릴 때만 보임).
     · 없는 상·하권 세트는 표기하지 않는다(bank.set 이 실제로 있을 때만 렌더).
  */
  function renderCbt(el) {
    var t = C.cbt, bank = CBT_BANK[LANG];
    if (!t || !t.exists || !bank || !bank.questions || !bank.questions.length) {
      el.hidden = true;
      el.setAttribute('data-g5-ready', '1');
      return;
    }
    var qs = bank.questions.slice(0, 3);
    var state = { idx: -1, picks: [], done: false };
    var resultBox = doc.getElementById('g5-cbt-result');
    var resultBody = doc.getElementById('g5-cbt-result-body');

    function introHtml() {
      return '<span class="g5-cbt__badge">' + esc(t.badge) + '</span>' +
        '<h1 class="g5-cbt__h1">' + esc(t.title) + '</h1>' +
        '<p class="g5-cbt__intro">' + esc(t.intro) + '</p>' +
        '<button type="button" class="g5-cbt__start" data-g5-cbt-start>' + esc(t.start) + '</button>' +
        '<p class="g5-cbt__meta">' + esc(t.startMeta) + '</p>';
    }
    function qHtml() {
      var i = state.idx, q = qs[i], n = qs.length;
      var opts = '';
      for (var oi = 0; oi < q.opts.length; oi++) {
        var on = state.picks[i] === oi ? ' is-on' : '';
        opts += '<button type="button" class="g5-cbt__opt' + on + '" data-g5-cbt-opt="' + oi + '">' + esc(q.opts[oi]) + '</button>';
      }
      var isLast = (i === n - 1);
      var picked = state.picks[i] !== undefined && state.picks[i] !== null;
      return '<div class="g5-cbt__card">' +
        '<div class="g5-cbt__prog">' + esc(fill(t.progress, { i: i + 1, n: n })) + '</div>' +
        '<h1 class="g5-cbt__q">' + esc(q.q) + '</h1>' +
        '<div class="g5-cbt__opts" role="group">' + opts + '</div>' +
        '<button type="button" class="g5-cbt__next" data-g5-cbt-next' + (picked ? '' : ' disabled') + '>' + esc(isLast ? t.seeResult : t.next) + '</button>' +
        '</div>';
    }
    function showQuestion() {
      el.innerHTML = qHtml();
      bindQuestion();
    }
    function bindQuestion() {
      var i = state.idx;
      [].forEach.call(el.querySelectorAll('[data-g5-cbt-opt]'), function (b) {
        b.addEventListener('click', function () {
          state.picks[i] = parseInt(b.getAttribute('data-g5-cbt-opt'), 10);
          [].forEach.call(el.querySelectorAll('[data-g5-cbt-opt]'), function (x) { x.classList.remove('is-on'); });
          b.classList.add('is-on');
          var nx = el.querySelector('[data-g5-cbt-next]'); if (nx) nx.disabled = false;
        });
      });
      var next = el.querySelector('[data-g5-cbt-next]');
      if (next) next.addEventListener('click', function () {
        if (state.picks[i] === undefined || state.picks[i] === null) return;
        if (i < qs.length - 1) { state.idx = i + 1; showQuestion(); }
        else showResult();
      });
    }
    function booksHtml() {
      var rel = '';
      (bank.booksDetail || []).forEach(function (b) {
        rel += '<a class="g5-pick" href="' + esc(b.href) + '">' +
          (b.img ? '<img loading="lazy" alt="" src="' + esc(b.img) + '">' : '') +
          '<span class="g5-pick__t">' + esc(b.title) + '</span>' +
          (b.price ? '<span class="g5-pick__p">' + esc(b.price) + '</span>' : '') +
          '<span class="g5-pick__go">' + esc(t.relatedCta) + '</span></a>';
      });
      if (bank.set && bank.set.href) {
        rel += '<a class="g5-pick" href="' + esc(bank.set.href) + '">' +
          (bank.set.img ? '<img loading="lazy" alt="" src="' + esc(bank.set.img) + '">' : '') +
          '<span class="g5-pick__t">' + esc(bank.set.title) + '</span>' +
          (bank.set.price ? '<span class="g5-pick__p">' + esc(bank.set.price) + '</span>' : '') +
          '<span class="g5-pick__go">' + esc(t.relatedCta) + '</span></a>';
      }
      if (!rel) return '';
      return '<section class="g5-cbt__rel"><h2 class="g5-cbt__relh">' + esc(t.relatedTitle) + '</h2>' +
        '<div class="g5-cbt__relgrid">' + rel + '</div></section>';
    }
    function showResult() {
      state.done = true;
      var correct = 0;
      qs.forEach(function (q, i) { if (state.picks[i] === q.a) correct++; });
      var grade = correct === qs.length ? t.grades[0] : (correct >= 2 ? t.grades[1] : t.grades[2]);
      var expl = '';
      qs.forEach(function (q, i) {
        var my = state.picks[i], ok = my === q.a;
        var myTxt = (my === undefined || my === null) ? '' : (' · ' + esc(t.wrong) + ': ' + esc(q.opts[my]));
        expl += '<li><b>Q' + (i + 1) + '. ' + esc(q.q) + '</b><br>' +
          '<span class="' + (ok ? 'g5-cbt__ok' : 'g5-cbt__bad') + '">' + (ok ? '✓ ' : '✗ ') + esc(t.correct) + ': ' + esc(q.opts[q.a]) + '</span>' +
          (ok ? '' : myTxt) + '<br>' + esc(q.exp) + '</li>';
      });
      var html = '<div class="g5-cbt__card">' +
        '<p class="g5-cbt__score">' + esc(fill(t.score, { c: correct })) + '</p>' +
        '<p class="g5-cbt__grade">' + esc(grade) + '</p>' +
        '</div>' +
        '<div class="g5-cbt__card"><h2 class="g5-cbt__relh">' + esc(t.explainTitle) + '</h2><ul class="g5-cbt__expl">' + expl + '</ul></div>' +
        booksHtml() +
        '<div class="g5-cbt__actions">' +
        '<button type="button" class="g5-cbt__btn" data-g5-cbt-retry>' + esc(t.retry) + '</button>' +
        '<a class="g5-cbt__btn" href="/store/' + LANG + '/">' + esc(t.backToStore) + '</a>' +
        '</div>';
      if (resultBody) resultBody.innerHTML = html;
      if (resultBox) {
        el.hidden = true; resultBox.hidden = false;
        try { resultBox.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { try { resultBox.scrollIntoView(); } catch (e2) {} }
      }
      var rb = resultBody && resultBody.querySelector('[data-g5-cbt-retry]');
      if (rb) rb.addEventListener('click', function () {
        state = { idx: -1, picks: [], done: false };
        if (resultBox) el.hidden = false; resultBox.hidden = true;
        if (resultBody) resultBody.innerHTML = '';
        el.innerHTML = introHtml();
        bindStart();
        try { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {}
      });
    }
    function bindStart() {
      var s = el.querySelector('[data-g5-cbt-start]');
      if (s) s.addEventListener('click', function () {
        state = { idx: 0, picks: [], done: false };
        showQuestion();
        try { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {}
      });
    }
    el.innerHTML = introHtml();
    bindStart();
  }

  /* ───────── ⑤ 무료 결과 공유 카드 + 친구가 보낸 결과 ───────── */
  var SHARE_PATH = { fortune: '/play/fortune/', brain: '/play/brain/', benefit: '/play/benefit/', tarot: '/play/tarot/' };

  function shareSummary(opts) {
    var S = C.share;
    opts = opts || {};
    if (opts.kind === 'fortune') {
      if (opts.tier && opts.hint) return fill(S.sumFortune, { score: opts.score, tier: opts.tier, hint: opts.hint });
      return S.sumFortuneFallback;
    }
    if (opts.kind === 'brain') return fill(S.sumBrain, { age: opts.age, top: opts.top });
    if (opts.kind === 'benefit') return fill(S.sumBenefit, { n: opts.n });
    if (opts.kind === 'tarot') return opts.topic ? fill(S.sumTarot, { topic: opts.topic }) : S.sumTarotNoTopic;
    return S.shareTitle;
  }
  function fallbackCopy(text) {
    try {
      var ta = doc.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', '');
      ta.style.position = 'fixed'; ta.style.left = '-9999px'; ta.style.top = '0';
      doc.body.appendChild(ta); ta.select();
      try { doc.execCommand('copy'); } catch (e) {}
      doc.body.removeChild(ta);
    } catch (e) {}
  }
  function mountShare(root, opts) {
    if (!root) return null;
    opts = opts || {};
    var S = C.share;
    var old = root.querySelector('[data-g5-share-card]');
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var kind = SHARE_PATH[opts.kind] ? opts.kind : 'fortune';
    var summary = shareSummary(opts);
    if (/@|\d{4}[-./]\d/.test(summary)) summary = S.shareTitle;
    var lines = [];
    var payload = { k: kind, t: String(summary).slice(0, 140), l: lines };
    var url = 'https://korenart.kr' + SHARE_PATH[kind] + LANG + '/?from=share&s=' + encodeURIComponent(JSON.stringify(payload));
    var text = summary + ' · ' + S.shareTitle;

    var kinds = S.messengers || ['os', 'sms', 'copy'];
    var h = '<section class="g5-share" data-g5="share" data-g5-share-card="1" data-g5-ready="1" aria-label="' + esc(S.aria) + '">' +
      '<h3 class="g5-share__t">' + esc(S.title) + '</h3>' +
      '<p class="g5-share__sum">' + esc(summary) + '</p>' +
      '<div class="g5-share__btns" role="group" aria-label="' + esc(S.aria) + '">';
    kinds.forEach(function (k) {
      if (k === 'line') h += '<a class="g5-share__btn" data-g5-share="line" target="_blank" rel="noopener" href="https://line.me/R/share?text=' + encodeURIComponent(text + ' ' + url) + '">' + esc(S.line) + '</a>';
      else if (k === 'wa') h += '<a class="g5-share__btn" data-g5-share="wa" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(text + ' ' + url) + '">' + esc(S.wa) + '</a>';
      else if (k === 'sms') h += '<a class="g5-share__btn" data-g5-share="sms" href="sms:?body=' + encodeURIComponent(text + ' ' + url) + '">' + esc(S.sms) + '</a>';
      else h += '<button type="button" class="g5-share__btn" data-g5-share="' + k + '">' + esc(S[k] || k) + '</button>';
    });
    h += '</div><p class="g5-share__msg" data-g5-share-msg role="status"></p>' +
      '<p class="g5-share__note">' + esc(S.note) + '</p>' +
      '<p class="g5-share__invite">' + esc(S.invite) + ' <a href="/store/member/' + (LANG === 'ko' ? '' : LANG + '/') + '" aria-label="' + esc(S.inviteAria) + '">' + esc(S.inviteLink) + '</a></p>' +
      '</section>';
    var w = doc.createElement('div'); w.innerHTML = h;
    var card = w.firstChild;
    root.appendChild(card);

    var msgEl = card.querySelector('[data-g5-share-msg]');
    function say(txt) { if (msgEl) msgEl.textContent = txt; }
    function copyText(txt, okMsg) {
      var done = function () { say(okMsg || S.copied); };
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(txt).then(done, function () { fallbackCopy(txt); done(); });
          return;
        }
      } catch (e) {}
      fallbackCopy(txt); done();
    }
    [].forEach.call(card.querySelectorAll('[data-g5-share]'), function (b) {
      var k = b.getAttribute('data-g5-share');
      if (k === 'line' || k === 'wa' || k === 'sms') return;
      b.addEventListener('click', function () {
        if (k === 'os') {
          if (navigator.share) {
            try { navigator.share({ title: S.shareTitle, text: text, url: url }).catch(function () {}); return; } catch (e) {}
          }
          copyText(text + ' ' + url);
        } else if (k === 'kakao') {
          copyText(text + ' ' + url, S.kakaoToast);
        } else if (k === 'copy') {
          copyText(url);
        }
      });
    });
    return card;
  }

  function bootShareLanding() {
    var p = location.pathname || '';
    var kind = null;
    if (/^\/play\/fortune\//.test(p)) kind = 'fortune';
    else if (/^\/play\/brain\//.test(p)) kind = 'brain';
    else if (/^\/play\/benefit\//.test(p)) kind = 'benefit';
    else if (/^\/play\/tarot\//.test(p)) kind = 'tarot';
    if (!kind) return;
    var q = null;
    try { q = new URLSearchParams(location.search); } catch (e) { return; }
    if (!q || q.get('from') !== 'share') return;
    var raw = q.get('s');
    if (!raw) return;
    var obj = null;
    try { obj = JSON.parse(raw); } catch (e) { return; }
    if (!obj || obj.k !== kind) return;
    var S = C.share;
    var title = String(obj.t || '').slice(0, 140);
    var lines = [];
    var anchor = { fortune: '#form-card', brain: '#screen-landing', benefit: '#check', tarot: '#tarot' }[kind];
    var sec = doc.createElement('section');
    sec.className = 'g5-shared';
    sec.setAttribute('data-g5', 'shared-view');
    sec.setAttribute('data-g5-ready', '1');
    sec.setAttribute('aria-label', S.sharedBadge);
    var h = '<div class="g5-shared__in"><span class="g5-shared__badge">' + esc(S.sharedBadge) + '</span>' +
      '<h2 class="g5-shared__t">' + esc(title) + '</h2>';
    lines.forEach(function (l) { h += '<p class="g5-shared__l">' + esc(String(l).slice(0, 140)) + '</p>'; });
    h += '<a class="g5-shared__cta" href="' + anchor + '" aria-label="' + esc(S.sharedCtaAria) + '">' + esc(S.sharedCta) + '</a>' +
      '<p class="g5-shared__note">' + esc(S.sharedNote) + '</p></div>';
    sec.innerHTML = h;
    var main = doc.querySelector('main') || doc.body;
    main.insertBefore(sec, main.firstChild);
    var cta = sec.querySelector('.g5-shared__cta');
    if (cta) cta.addEventListener('click', function (ev) {
      var target = doc.querySelector(anchor);
      if (!target) return;
      ev.preventDefault();
      try { target.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { try { target.scrollIntoView(); } catch (e2) {} }
      var focusEl = target.querySelector('#birth-year') || target.querySelector('button');
      if (focusEl && focusEl.focus) { try { focusEl.focus({ preventScroll: true }); } catch (e3) {} }
    });
  }

  /* ① ?who= 로 들어온 운세 페이지의 1줄 안내 문구(운세 app.js 가 읽는다) */
  function whoNote(w) {
    var who = (C.top && C.top.who) || {};
    return (who[w] && who[w].note) ? who[w].note : '';
  }

  function mountTopAi() {
    try {
      if (!g.KPInline || typeof g.KPInline.mount !== 'function') return;
      var host = doc.getElementById('g5-topics');
      if (!host || !host.parentNode) return;
      if (doc.querySelector('.kp-inline[data-kp-inline="g5-top-ai"]')) return;
      var box = g.KPInline.mount(host.parentNode, host.nextElementSibling, 'house', 'g5-top-ai', 'ai');
      if (box) box.setAttribute('data-g5-top-ai', '1');
    } catch (e) {}
  }
  function boot() {
    applyAdFree();
    [].forEach.call(doc.querySelectorAll('[data-g5]'), function (el) {
      var k = el.getAttribute('data-g5');
      if (k !== 'fortune-top' && k !== 'topics' && k !== 'stamp' && k !== 'bundles' && k !== 'cbt') return;
      try {
        if (k === 'fortune-top') renderFortuneTop(el);
        else if (k === 'topics') renderTopics(el);
        else if (k === 'stamp') renderStamp(el);
        else if (k === 'bundles') renderBundles(el);
        else if (k === 'cbt') renderCbt(el);
        el.setAttribute('data-g5-ready', '1');
      } catch (e) { try { if (g.console && console.warn) console.warn('[g5]', k, e); } catch (e0) {} }
    });
    try { bootShareLanding(); } catch (eLB) {}
      try { mountTopAi(); } catch (eTA) {}
  }

  doc.addEventListener('km:member', applyAdFree);
  try {
    g.addEventListener('storage', function (e) {
      if (!e.key || /member|adfree|ad_free|knplay/i.test(e.key)) applyAdFree();
    });
  } catch (e) {}

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot);
  else boot();

  g.KPG5 = {
    lang: LANG,
    copy: C,
    isAdFree: isAdFree,
    mountShare: mountShare,
    mountShareLanding: bootShareLanding,
    whoNote: whoNote,
    cbtBank: CBT_BANK[LANG] || null
  };
})(window);
