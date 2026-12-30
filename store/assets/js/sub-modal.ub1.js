/* ============================================================
   KORENART PRESS — 공용 최상단 얇은 바 + 구독/구독관리 팝업 모달
   sub-modal.js  (v2026-12-21, 7개 언어 ko/en/ja/zh/de/fr/es)
   ------------------------------------------------------------
   · 미구독자 : 최상단 얇은 바에 은은하게 반짝이는 [✨ 광고 없이 전체 구독]
       → 클릭 시 페이지 이탈 없는 팝업(월간 vs 연간 30% 할인 · 무료 미션 없이 바로 결제 · 전자책·웹툰·게임 등 모든 광고 100% 제거)
   · 구독자   : 상단 버튼이 [⚙️ 구독 관리] 로 자동 전환
       → 현지어 팝업에서 ① 현재 플랜/만료일 ② 결제수단 변경(Polar Customer Portal ?locale=… / 한국은 국내 결제대행사(PG) 안내)
          ③ 해지하기 → "해지하셔도 무료 열람권 10장을 선물로 드립니다!" 리텐션 단계 → Worker cancel_with_gift 로 +10장 즉시 적립
   · 문의: Worker API  POST {apiBase}  {"action":"me"|"cancel_with_gift", token, lang}
   · 설치: <link rel="stylesheet" href=".../sub-modal.css">
           <script src=".../sub-modal.js" defer></script>
     (또는 KORENART_SUB_MODAL.init({ lang:'ja', apiBase:'https://…/api/member' }))
   ============================================================ */
(function () {
  'use strict';
  if (window.KORENART_SUB_MODAL) return;

    var I18N_DATA = {"version":"2026-12-24a","locales":{"ko":{"bar_cta":"✨ 광고 없이 전체 구독","bar_manage":"⚙️ 구독 관리","close":"닫기","badge":"30% 할인","unsub_title":"✨ 광고 없이 전체 구독","unsub_sub":"모든 광고를 없애고, 책·웹툰·사주·게임·AI 상담까지 — 한 번 구독으로 전부 광고 없이 무제한으로 이용하세요.","monthly_name":"월간 구독","monthly_price":"₩2,900","monthly_per":"/월","annual_name":"연간 구독","annual_price":"₩24,300","annual_per":"/년","annual_note":"월간 대비 30% 절약 · 월 환산 ₩2,025","monthly_cta":"월간으로 시작하기","annual_cta":"연간으로 시작하기 (30% 할인)","feat1":"무료 미션 없이 바로 결제 — 가입 이메일로 즉시 열림","feat2":"자동 결제 · 언제든 해지 가능","feat3":"광고·제휴 배너·미션 유도 0% 클린 화면 — 책·웹툰·사주·게임·AI 상담 모두 광고 없이","pay":"국내 결제: 국내 결제대행사(PG) 심사 진행 중 — 오픈 후 카카오페이 · 네이버페이 · 토스페이 · 앱카드 · 카드 지원 예정","secure":"국내 결제대행사(PG) 심사 진행 중 · 문의 help@korenart.kr","manage_title":"⚙️ 구독 관리","plan_label":"현재 플랜","expires_label":"이용 만료일","source_label":"결제 경로","status_label":"상태","source_polar":"Polar (해외 카드 결제)","source_groble":"국내 결제 (PG)","source_creem":"Creem","change_payment":"결제수단 변경 · 구독 관리 →","groble_note":"내 계정의 [구독 관리] 또는 이메일(help@korenart.kr)로 결제수단 변경·해지를 요청할 수 있으며, 해지 확정은 이용 중인 결제수단(국내·해외 결제대행)의 승인·해지 규정에 따릅니다.","cancel_btn":"해지하기","retention_title":"잠깐만요! 해지하셔도 무료 열람권 10장을 선물로 드립니다!","retention_body":"지금 해지하시면 약속한 무료 열람권 10장을 계정에 바로 넣어 드려요. 남은 기간까지는 구독 혜택을 그대로 이용하시고, 원하는 책을 열람권으로 바로 여실 수 있습니다.","retention_accept":"무료 열람권 10장 받고 해지하기","retention_keep":"계속 구독하기","retention_already_title":"이번 구독 주기의 선물은 이미 받으셨어요","retention_already_body":"무료 열람권 선물은 구독 주기마다 1회만 드립니다. 아래에서 구독 해지를 마무리하실 수 있습니다.","gift_title":"무료 열람권 10장이 적립됐습니다!","gift_body":"지금 계정의 무료 열람권은 {n}장입니다. 남은 기간까지는 구독 혜택을 그대로 이용하시고, 아래에서 해지를 마무리해 주세요.","gift_finish_polar":"고객 포털에서 해지 완료하기 →","gift_finish_groble":"해지 완료하기 →","gift_mail":"해지 안내 메일을 보내 드렸습니다.","gift_use":"무료 열람권으로 책 보기 →","gift_close":"닫기","gift_login_required":"로그인 정보가 없어 선물을 적립할 수 없습니다. 회원 화면에서 다시 로그인해 주세요.","gift_error":"선물 적립 중 문제가 생겼습니다. 잠시 후 다시 시도해 주세요.","reason_not_subscribed":"현재 구독 중인 플랜이 없습니다.","reason_already_canceled":"이미 해지가 예약된 구독입니다. 남은 기간까지 그대로 이용하실 수 있습니다.","reason_no_paid_history":"유료 구독 이력이 확인되지 않아 선물을 드릴 수 없습니다.","reason_already_granted":"이번 구독 주기의 무료 열람권 10장은 이미 적립하셨습니다.","reason_too_soon":"무료 열람권 선물은 일주일 간격으로 드립니다. 잠시 후 다시 시도해 주세요.","loading":"불러오는 중…","status_active":"이용 중","status_cancel_requested":"해지 예정","status_past_due":"결제 확인 필요","status_trialing":"체험 중","status_terminated":"종료됨","buy_title":"이 책, 어떻게 볼까요?","buy_sub":"① 이 책만 단권으로 구매하거나, ②③ 무광고 구독으로 전자책·웹툰·게임 전체를 광고 없이 무제한으로 보세요.","buy_single_name":"① 이 책만 단권 구매","buy_single_per":"1회 결제","buy_single_note":"1회 결제 · 광고 없음","buy_single_cta":"이 책만 구매하기","buy_single_pending":"단권 결제 준비 중","buy_single_pending_note":"이 책의 단권 결제는 준비 중이에요. 결제창(PG) 심사가 끝나면 열립니다. 문의: help@korenart.kr","buy_single_free_link":"📩 이메일 등록하고 원하는 책 무료로 보기 →","buy_monthly_name":"② 월 무광고 구독","buy_monthly_note":"전 책·웹툰·사주·게임 무제한 + AI 상담 매달 1세션 + 광고 100% 제거","buy_annual_name":"③ 연 무광고 구독","buy_annual_note":"월간 대비 30% 절약 · 월 환산 ₩2,025 · AI 상담 연 15세션 + 책 37권","bar_start":"📱 시작 화면","start_title":"📱 앱 시작 화면 설정","start_sub":"홈 화면 앱을 열 때 어느 화면을 먼저 보여 줄지 고르세요. 언제든 바꿀 수 있습니다.","start_store":"📚 책·웹툰 먼저 열기","start_store_sub":"/store/ — 전자책·수험서·웹툰·웹툴","start_play":"🎮 게임·운세 먼저 열기","start_play_sub":"/play/ — 무료 게임 100종·사주·타로·두뇌 나이·지원금","start_saved":"✓ 저장되었습니다 — 다음에 앱을 열 때 이 화면으로 시작합니다.","start_current":"지금 설정됨","start_open_now":"지금 바로 열기 →","start_set":"이걸로 설정","start_note":"앱(홈 화면 바로가기)을 새로 열 때 적용됩니다. 지금 열려 있는 화면은 그대로예요.","buy_updates":"✨ 한 번 구매하면 매년 법률·세법·출제기준·학제 개정 시 최신판 자동 무료 업데이트!","buy_single_login_hint":"🔑 먼저 이메일 등록(로그인) 후 결제 창으로 이동합니다.","buy_owned_name":"✅ 소장 완료","buy_owned_note":"광고 없이 열람 · 최신 개정판 자동 무료 업데이트","buy_owned_cta":"광고 없이 웹에서 바로 읽기 →","buy_owned_library":"📚 내 서재 · PDF·EPUB 다운로드","owned_b":"✅ 소장 완료 · 광고 없이 웹에서 바로 읽기","owned_s":"폰·태블릿·PC 반응형 리더 · 광고 없이 · 최신 개정판 자동 무료 업데이트","buy_single_b1":"그 책 열람 — 폰·태블릿·PC에서 광고 없이","buy_single_b2":"개정판 무료 업데이트","buy_single_b3":"PDF·EPUB 파일 다운로드 포함 (내 서재)","buy_monthly_b1":"📚 책·웹툰 — 광고 없이 전권 웹 무제한 + PDF·EPUB 보기/다운로드 매달 3건","buy_monthly_b2":"🔮 사주·타로·운세 — 정밀 분석 + A4 인쇄/PDF 광고 없이 무제한 + 내 보관함에 저장","buy_monthly_b3":"🤖 AI 정밀 인생 상담 — 매달 1세션 포함 (₩2,900 상당 · 총 5회 · 부모님·배우자·자녀·친구 사주까지)","buy_monthly_b4":"🎮 게임 놀이터 — 전 게임 광고 없음 + 스페셜 스킨·칭호·전설의 방 + 웹툰·사주·AI 상담까지 한 번에","buy_annual_b1":"📚 월 구독 혜택 1년 내내 + 구독 즉시 보너스 1건 + 매달 3건 PDF·EPUB 보기/다운로드 (연 총 37건)","buy_annual_b2":"🔮 사주·타로·운세 정밀 분석 + A4 인쇄/PDF 광고 없이 무제한 + 내 보관함에 저장","buy_annual_b3":"🤖 AI 정밀 인생 상담 — 구독 즉시 보너스 3세션 + 매달 1세션 = 연 총 15세션 (₩43,500 상당)","buy_annual_b4":"🎮 게임 놀이터 — 전 게임 광고 없음 + 스페셜 스킨·칭호·전설의 방 (1년 내내)","buy_monthly_alt":"월 구독 일러스트 — 펼친 책과 월간 달력","buy_annual_alt":"연 구독 일러스트 — 책 더미와 1년 리본 배지","buy_monthly_b5":"✨ 광고·제휴 배너·미션 유도 0% 클린 화면 — 한 번 구독으로 전부","conv_note":"👑 구독자는 광고·제휴·홍보 0% 클린 화면 — 책·웹툰 무제한 + PDF 보기/다운로드(월 3건·연 37건) · 사주·타로 정밀 분석 + A4 인쇄/PDF 무제한 · AI 정밀 인생 상담(월 1세션·연 15세션) · 스페셜 스킨·칭호·전설의 방","buy_monthly_b6":"자동 결제 · 언제든 해지 가능","buy_annual_b5":"✨ 광고·제휴 배너·미션 유도 0% 클린 화면 · 언제든 해지"},"en":{"bar_cta":"✨ Go Ad-Free · All Access","bar_manage":"⚙️ Manage Subscription","close":"Close","badge":"31% OFF","unsub_title":"✨ Go ad-free · everything included","unsub_sub":"Remove every ad and enjoy books, webtoons, readings, games and AI consultations — all ad-free and unlimited with one subscription.","monthly_name":"Monthly","monthly_price":"$2.20","monthly_per":"/mo","annual_name":"Annual","annual_price":"$18.30","annual_per":"/yr","annual_note":"Save 31% vs monthly · just $1.53/mo","monthly_cta":"Start monthly","annual_cta":"Start annual (save 31%)","feat1":"Check out right away — no free missions needed · unlocked instantly with your email","feat2":"Auto-renews · cancel anytime","feat3":"0% ads, affiliate banners or mission prompts — books, webtoons, readings, games and AI consultations all ad-free","pay":"Pay with Apple Pay · Google Pay · Stripe Link · card (one-click first)","secure":"Secure checkout by Polar · subscription activates instantly","manage_title":"⚙️ Manage subscription","plan_label":"Current plan","expires_label":"Access until","source_label":"Billing via","status_label":"Status","source_polar":"Polar (international card)","source_groble":"Korea payment (PG)","source_creem":"Creem","change_payment":"Change payment method · manage plan →","groble_note":"You can change your payment method or cancel in My Account → Manage subscription, or by email at help@korenart.kr; confirmation of cancellation follows the approval and cancellation rules of the payment method in use (Korean or international payment provider).","cancel_btn":"Cancel subscription","retention_title":"Wait! Even if you cancel, we'll gift you 10 free book credits!","retention_body":"Cancel now and we'll add 10 free book credits to your account right away. Keep your benefits until the end of the period, and use the credits on any book you like.","retention_accept":"Get 10 free credits and cancel","retention_keep":"Keep my subscription","retention_already_title":"You've already received this cycle's gift","retention_already_body":"The free-credit gift is given once per billing cycle. You can finish cancelling below.","gift_title":"10 free book credits added!","gift_body":"You now have {n} free credits. Keep enjoying your benefits until the end of the period, then finish cancelling below.","gift_finish_polar":"Finish cancelling in the customer portal →","gift_finish_groble":"Finish cancelling →","gift_mail":"We've sent a cancellation notice email.","gift_use":"Use my free credits →","gift_close":"Close","gift_login_required":"You're not signed in, so we couldn't add the gift. Please sign in again from the member page.","gift_error":"Something went wrong while adding the gift. Please try again shortly.","reason_not_subscribed":"There is no active subscription on this account.","reason_already_canceled":"This subscription is already scheduled to cancel. You can keep using it until the period ends.","reason_no_paid_history":"No paid subscription history was found, so the gift isn't available.","reason_already_granted":"The 10 free credits for this billing cycle have already been added.","reason_too_soon":"The free-credit gift is available once a week. Please try again later.","loading":"Loading…","status_active":"Active","status_cancel_requested":"Cancels at period end","status_past_due":"Payment issue","status_trialing":"Trial","status_terminated":"Ended","buy_title":"How would you like to read this book?","buy_sub":"① Buy just this book once, or ②③ subscribe to read every e-book, webtoon and game — 100% ad-free, unlimited.","buy_single_name":"① Just this book","buy_single_per":"No subscription","buy_single_note":"One-time payment · ad-free · yours to keep","buy_single_cta":"Buy just this book","buy_single_pending":"Single-book checkout coming soon","buy_single_pending_note":"Single-book checkout for this title is being prepared. The monthly and annual plans below work right now.","buy_single_free_link":"📩 Enter email & read any book free →","buy_monthly_name":"② Monthly ad-free plan","buy_monthly_note":"Every book, webtoon, reading & game, unlimited + 1 AI session a month + 100% ad-free","buy_annual_name":"③ Annual ad-free plan","buy_annual_note":"Save 31% vs monthly · 15 AI sessions a year + 37 book files to keep","bar_start":"📱 Start screen","start_title":"📱 App start screen","start_sub":"Choose which screen opens first when you launch the home-screen app. You can change it anytime.","start_store":"📚 Books & webtoons first","start_store_sub":"/store/ — e-books, exam prep, webtoons, web tools","start_play":"🎮 Games & astrology first","start_play_sub":"/play/ — 100 free games, astrology, tarot, brain age, benefits","start_saved":"✓ Saved — the app will open on this screen next time.","start_current":"Currently set","start_open_now":"Open now →","start_set":"Use this","start_note":"Applies next time you open the home-screen app. Your current screen stays as it is.","buy_updates":"✨ Buy once, get free updates whenever laws, exams, or curricula change.","buy_single_login_hint":"🔑 Sign up (log in) with email first — then the checkout opens.","buy_owned_name":"✅ Owned","buy_owned_note":"Ad-free reading · free updates to the latest edition","buy_owned_cta":"Read now on the web, ad-free →","buy_owned_library":"📚 My Library · PDF·EPUB download","owned_b":"✅ Owned · Read now on the web, ad-free","owned_s":"Phone · tablet · PC responsive reader · ad-free · free latest-edition updates","buy_single_b1":"Read this book anytime — ad-free on phone, tablet & PC","buy_single_b2":"Free updates when a new edition is released","buy_single_b3":"Includes PDF & EPUB file downloads (My Library)","buy_monthly_b1":"📚 Books & webtoons — every title, unlimited on the web, ad-free + 3 PDF/EPUB downloads to keep every month","buy_monthly_b2":"🔮 Astrology, tarot & readings — in-depth reading + unlimited A4 print/PDF, ad-free + saved in My Library","buy_monthly_b3":"🤖 AI Life Guide — 1 session included every month (worth $2.49 · 7 questions · birth charts, tarot & personal readings for family, partner & friends too)","buy_monthly_b4":"🎮 Game playground — every game ad-free + special skins, titles & Legend Room + webtoons, readings & AI Life Guide in one plan","buy_annual_b1":"📚 All monthly benefits all year + 1 bonus download at signup + 3 PDF/EPUB downloads to keep every month (37 a year)","buy_annual_b2":"🔮 In-depth astrology, tarot & readings + unlimited A4 print/PDF, ad-free + saved in My Library","buy_annual_b3":"🤖 AI Life Guide — bonus 3 sessions at signup + 1 every month = 15 sessions a year (worth $33.00)","buy_annual_b4":"🎮 Game playground — ad-free + special skins, titles & Legend Room (all year)","buy_monthly_alt":"Monthly plan illustration — an open book with a monthly calendar","buy_annual_alt":"Annual plan illustration — a stack of books with a ribbon badge","buy_monthly_b5":"✨ 0% ads, affiliate banners & mission prompts — a clean screen all round","conv_note":"👑 Subscribers: 0% ads, affiliate links or promos — unlimited books & webtoons + PDF to keep (3/mo · 37/yr) · astrology & tarot readings with unlimited A4 print/PDF · AI Life Guide (1/mo · 15/yr) · special skins, titles & Legend Room","buy_monthly_b6":"Auto-renews · cancel anytime","buy_annual_b5":"✨ 0% ads, affiliate banners & mission prompts · cancel anytime"},"ja":{"bar_cta":"✨ 広告なしで全部見る","bar_manage":"⚙️ サブスク管理","close":"閉じる","badge":"32% OFF","unsub_title":"✨ 広告なしで、すべて使い放題","unsub_sub":"広告をすべて消して、書籍・ウェブトゥーン・占い・ゲーム・AI鑑定まで — 一度のサブスクですべて広告なし・無制限に。","monthly_name":"月額プラン","monthly_price":"¥360","monthly_per":"/月","annual_name":"年額プラン","annual_price":"¥2,950","annual_per":"/年","annual_note":"月額より32%お得 · 月あたり約¥246","monthly_cta":"月額ではじめる","annual_cta":"年額ではじめる（32%オフ）","feat1":"無料ミッションなしですぐ決済 — ご登録メールですぐに利用可能","feat2":"自動更新 · いつでも解約可能","feat3":"広告・提携バナー・ミッション誘導 0%のクリーン画面 — 書籍・ウェブトゥーン・占い・ゲーム・AI鑑定すべて広告なし","pay":"お支払い方法：Apple Pay・Google Pay・Stripe Link・カード（ワンクリック優先）","secure":"Polar による安全な決済 · 決済後すぐにサブスク有効化","manage_title":"⚙️ サブスク管理","plan_label":"現在のプラン","expires_label":"利用期限","source_label":"決済方法","status_label":"ステータス","source_polar":"Polar（海外カード決済）","source_groble":"韓国国内決済（PG）","source_creem":"Creem","change_payment":"お支払い方法の変更・プラン管理 →","groble_note":"マイページの「サブスク管理」またはメール（help@korenart.kr）からお支払い方法の変更や解約を依頼できます。解約の確定は、利用中の決済手段（韓国国内・海外の決済代行）の承認・解約規定に従います。","cancel_btn":"解約する","retention_title":"ちょっと待ってください！解約しても無料閲覧券10枚をプレゼントします！","retention_body":"今解約されると、お約束の無料閲覧券10枚をすぐにアカウントへ追加します。残りの期間はサブスク特典をそのままご利用いただけ、閲覧券でお好きな本もすぐ読めます。","retention_accept":"無料閲覧券10枚を受け取って解約する","retention_keep":"サブスクを続ける","retention_already_title":"今回の期間のプレゼントはすでに受け取り済みです","retention_already_body":"無料閲覧券のプレゼントは1つの請求期間につき1回です。下から解約手続きを完了できます。","gift_title":"無料閲覧券10枚を追加しました！","gift_body":"現在の無料閲覧券は {n} 枚です。残りの期間は特典をそのままご利用いただき、下から解約を完了してください。","gift_finish_polar":"カスタマーポータルで解約を完了する →","gift_finish_groble":"解約を完了する →","gift_mail":"解約のご案内メールを送信しました。","gift_use":"無料閲覧券で本を読む →","gift_close":"閉じる","gift_login_required":"ログイン情報がないためプレゼントを追加できません。会員ページから再度ログインしてください。","gift_error":"プレゼントの追加中に問題が発生しました。しばらくしてからもう一度お試しください。","reason_not_subscribed":"現在有効なサブスクはありません。","reason_already_canceled":"すでに解約が予約されているサブスクです。残りの期間はそのままご利用いただけます。","reason_no_paid_history":"有料サブスクの履歴が確認できないため、プレゼントをお渡しできません。","reason_already_granted":"今回の請求期間の無料閲覧券10枚はすでに追加済みです。","reason_too_soon":"無料閲覧券のプレゼントは1週間間隔でお届けしています。しばらくしてからお試しください。","loading":"読み込み中…","status_active":"利用中","status_cancel_requested":"期間終了で解約","status_past_due":"お支払い確認中","status_trialing":"トライアル中","status_terminated":"終了","buy_title":"この本の読み方をお選びください","buy_sub":"① この本だけを単冊購入、または ②③ 広告なしサブスクで電子書籍・ウェブトゥーン・ゲーム全体を広告なしで無制限に。","buy_single_name":"① この本だけ単冊購入","buy_single_per":"1回購入","buy_single_note":"1回払い・広告なし","buy_single_cta":"この本だけ購入する","buy_single_pending":"単冊決済は準備中","buy_single_pending_note":"この本の単冊決済は準備中です。下の月額・年額プランは今すぐご利用いただけます。","buy_single_free_link":"📩 メール登録して好きな本を無料で読む →","buy_monthly_name":"② 月額 広告なしプラン","buy_monthly_note":"全書籍・ウェブトゥーン・占い・ゲーム無制限 + AI鑑定 毎月1セッション + 広告100%削除","buy_annual_name":"③ 年額 広告なしプラン","buy_annual_note":"月額より32%お得 · AI鑑定 年15セッション + 書籍37冊","bar_start":"📱 起動画面","start_title":"📱 アプリの起動画面","start_sub":"ホーム画面のアプリを開いたときに、最初に表示する画面を選べます。いつでも変更できます。","start_store":"📚 本・ウェブトゥーンを先に開く","start_store_sub":"/store/ — 電子書籍・問題集・ウェブトゥーン・Webツール","start_play":"🎮 ゲーム・占いを先に開く","start_play_sub":"/play/ — 無料ゲーム100種・占い・タロット・脳年齢・支援金","start_saved":"✓ 保存しました — 次にアプリを開くとこの画面から始まります。","start_current":"現在の設定","start_open_now":"今すぐ開く →","start_set":"これに設定","start_note":"ホーム画面のアプリを次に開いたときから適用されます。今表示中の画面はそのままです。","buy_updates":"✨ 一度購入すると法改正・税制・試験範囲の改定時に最新版へ自動無料アップデート！","buy_single_login_hint":"🔑 まずメール登録（ログイン）してから決済画面へ進みます。","buy_owned_name":"✅ 購入済み","buy_owned_note":"広告なしで閲覧・最新版へ自動無料更新","buy_owned_cta":"広告なしで今すぐウェブで読む →","buy_owned_library":"📚 マイページ・PDF・EPUB ダウンロード","owned_b":"✅ 購入済み・広告なしでウェブですぐ読む","owned_s":"スマホ・タブレット・PC 対応リーダー・広告なし・最新版へ自動無料更新","buy_single_b1":"この本を読む — スマホ・タブレット・PCで広告なし","buy_single_b2":"改訂版は無料アップデート","buy_single_b3":"PDF・EPUBファイルのダウンロード付き（マイページ）","buy_monthly_b1":"📚 書籍・ウェブトゥーン — 全作品を広告なしでウェブ無制限 + 毎月3冊 保存PDF・EPUB","buy_monthly_b2":"🔮 占い — 精密鑑定 + A4印刷/PDFが広告なしで無制限 + マイ保管庫に保存","buy_monthly_b3":"🤖 AI 精密 人生相談 — 毎月1セッション付き（¥380相当・全7回・ご家族・ご友人の四柱推命・運勢鑑定にも）","buy_monthly_b4":"🎮 ゲームパーク — 全ゲーム広告なし + スペシャルスキン・称号・伝説の間 + ウェブトゥーン・占い・AI相談もこれ1本","buy_annual_b1":"📚 月額の特典を1年間 + 購読ですぐボーナス1冊 + 毎月3冊 保存PDF・EPUB（年37冊）","buy_annual_b2":"🔮 占いの精密鑑定 + A4印刷/PDFが広告なしで無制限 + マイ保管庫に保存","buy_annual_b3":"🤖 AI 精密 人生相談 — 購読ですぐボーナス3セッション + 毎月1セッション = 年15セッション（¥5,400相当）","buy_annual_b4":"🎮 ゲームパーク — 全ゲーム広告なし + スペシャルスキン・称号・伝説の間（1年間ずっと）","buy_monthly_alt":"月額プランのイラスト — 開いた本と月間カレンダー","buy_annual_alt":"年額プランのイラスト — 本の積み重ねとリボンバッジ","buy_monthly_b5":"✨ 広告・提携バナー・ミッション誘導 0%のクリーン画面","conv_note":"👑 購読者は広告・提携・PR 0%のクリーン画面 — 書籍・ウェブトゥーン無制限 + 保存PDF（月3冊・年37冊）· 占い精密鑑定 + A4印刷/PDF無制限 · AI 精密 人生相談（月1セッション・年15セッション）· スペシャルスキン・称号・伝説の間","buy_monthly_b6":"自動更新 · いつでも解約可能","buy_annual_b5":"✨ 広告・提携バナー・ミッション誘導 0% · いつでも解約可能"},"zh":{"bar_cta":"✨ 免廣告看全部","bar_manage":"⚙️ 管理訂閱","close":"關閉","badge":"36% 折扣","unsub_title":"✨ 無廣告，全部無限看","unsub_sub":"移除所有廣告，電子書、條漫、命理占卜、遊戲到 AI 精密人生諮詢 — 一次訂閱全部無廣告無限使用。","monthly_name":"月繳方案","monthly_price":"NT$80","monthly_per":"/月","annual_name":"年繳方案","annual_price":"NT$610","annual_per":"/年","annual_note":"比月繳省 36% · 換算每月 NT$51","monthly_cta":"以月繳開始","annual_cta":"以年繳開始（省 36%）","feat1":"免免費任務，直接付款 — 用註冊信箱立即開通","feat2":"自動扣款 · 隨時可取消","feat3":"廣告・聯盟橫幅・任務誘導 0% 乾淨畫面 — 書籍・條漫・命理・遊戲・AI 諮詢全部免廣告","pay":"付款方式：Apple Pay · Google Pay · Stripe Link · 信用卡（一鍵優先）","secure":"由 Polar 安全結帳 · 付款後訂閱立即生效","manage_title":"⚙️ 管理訂閱","plan_label":"目前方案","expires_label":"使用期限","source_label":"付款方式","status_label":"狀態","source_polar":"Polar（海外刷卡）","source_groble":"韓國國內付款（PG）","source_creem":"Creem","change_payment":"變更付款方式 · 管理方案 →","groble_note":"可在「我的帳戶 → 訂閱管理」或來信 help@korenart.kr 變更付款方式或申請取消；取消確認依所用付款方式（韓國國內・海外支付業者）的核准與取消規定辦理。","cancel_btn":"取消訂閱","retention_title":"等等！取消訂閱也送您 10 張免費閱讀券！","retention_body":"現在取消，我們會立刻把 10 張免費閱讀券存入您的帳號。到期前仍可照常使用訂閱權益，閱讀券也能馬上用來開喜歡的書。","retention_accept":"收下 10 張免費閱讀券並取消","retention_keep":"繼續訂閱","retention_already_title":"本期禮物您已經領取過了","retention_already_body":"免費閱讀券禮物每個訂閱週期只送 1 次。您可以在下方完成取消訂閱。","gift_title":"已加入 10 張免費閱讀券！","gift_body":"您目前的免費閱讀券為 {n} 張。到期前仍可照常使用權益，請在下方完成取消。","gift_finish_polar":"在客戶入口網站完成取消 →","gift_finish_groble":"完成取消 →","gift_mail":"已寄出取消訂閱通知信。","gift_use":"用免費閱讀券看書 →","gift_close":"關閉","gift_login_required":"沒有登入資訊，無法加入禮物。請從會員頁面重新登入。","gift_error":"加入禮物時發生問題，請稍後再試。","reason_not_subscribed":"目前沒有有效的訂閱方案。","reason_already_canceled":"此訂閱已預約取消，到期前仍可照常使用。","reason_no_paid_history":"查無付費訂閱紀錄，無法提供禮物。","reason_already_granted":"本期訂閱週期的 10 張免費閱讀券已經加入過了。","reason_too_soon":"免費閱讀券禮物每週贈送一次，請稍後再試。","loading":"載入中…","status_active":"使用中","status_cancel_requested":"到期後取消","status_past_due":"付款確認中","status_trialing":"體驗中","status_terminated":"已結束","buy_title":"這本書要怎麼看？","buy_sub":"① 只買這一本單冊，或 ②③ 用無廣告訂閱，電子書・條漫・遊戲全部無廣告無限看。","buy_single_name":"① 只買這一本單冊","buy_single_per":"一次購買","buy_single_note":"一次付款・無廣告","buy_single_cta":"只購買這一本","buy_single_pending":"單冊結帳準備中","buy_single_pending_note":"這本書的單冊結帳正在準備中。下方的月繳・年繳方案現在就能使用。","buy_single_free_link":"📩 填寫電子郵件，免費讀任何一本書 →","buy_monthly_name":"② 月繳 無廣告方案","buy_monthly_note":"全書籍・條漫・命理・遊戲無限使用 + 每月 1 次 AI 諮詢 + 廣告 100% 移除","buy_annual_name":"③ 年繳 無廣告方案","buy_annual_note":"比月繳省 36% · AI 諮詢全年 15 次 + 電子書 37 本","bar_start":"📱 啟動畫面","start_title":"📱 應用程式啟動畫面","start_sub":"選擇從主畫面開啟應用程式時，先顯示哪個畫面。隨時都能更改。","start_store":"📚 先開書籍・條漫","start_store_sub":"/store/ — 電子書・考試教材・條漫・網頁工具","start_play":"🎮 先開遊戲・命理","start_play_sub":"/play/ — 免費遊戲 100 款・四柱・塔羅・腦齡・補助金","start_saved":"✓ 已儲存 — 下次開啟應用程式時會從這個畫面開始。","start_current":"目前設定","start_open_now":"立即開啟 →","start_set":"設為這個","start_note":"從下次開啟主畫面應用程式起生效。目前畫面不會改變。","buy_updates":"✨ 一次購買，每年法規・稅制・考綱更新皆可免費取得最新版！","buy_single_login_hint":"🔑 先完成電子郵件註冊（登入）後，再前往結帳頁面。","buy_owned_name":"✅ 已擁有","buy_owned_note":"免廣告閱讀・最新版自動免費更新","buy_owned_cta":"免廣告立即在網頁閱讀 →","buy_owned_library":"📚 我的書庫・PDF・EPUB 下載","owned_b":"✅ 已擁有・免廣告立即在網頁閱讀","owned_s":"手機・平板・電腦響應式閱讀器・免廣告・最新版自動免費更新","buy_single_b1":"閱讀這本書 — 手機・平板・電腦免廣告","buy_single_b2":"改版免費更新","buy_single_b3":"包含 PDF・EPUB 檔案下載（我的書庫）","buy_monthly_b1":"📚 電子書・條漫 — 全部作品免廣告網頁無限看 + 每月 3 本可收藏 PDF・EPUB","buy_monthly_b2":"🔮 命理占卜 — 精準分析 + A4 列印/PDF 免廣告無限次 + 保存於「我的收藏庫」","buy_monthly_b3":"🤖 AI 精密人生諮詢 — 每月含 1 次（價值 NT$79・共 7 次・家人朋友的八字命盤與運勢也能一起看）","buy_monthly_b4":"🎮 遊戲樂園 — 全遊戲免廣告 + 專屬造型・稱號・傳說之房 + 條漫・命理・AI 諮詢一次到位","buy_annual_b1":"📚 月繳權益一整年 + 訂閱即送 1 本 + 每月 3 本 PDF・EPUB 收藏（全年 37 本）","buy_annual_b2":"🔮 命理精準分析 + A4 列印/PDF 免廣告無限次 + 保存於「我的收藏庫」","buy_annual_b3":"🤖 AI 精密人生諮詢 — 訂閱即送 3 次 + 每月 1 次 = 全年 15 次（價值 NT$1,200）","buy_annual_b4":"🎮 遊戲樂園 — 全遊戲免廣告 + 專屬造型・稱號・傳說之房（整年享有）","buy_monthly_alt":"月繳方案插圖 — 翻開的書與月曆","buy_annual_alt":"年繳方案插圖 — 書本堆疊與緞帶徽章","buy_monthly_b5":"✨ 廣告・聯盟橫幅・任務誘導 0% 乾淨畫面","conv_note":"👑 訂閱者享廣告・聯盟・推廣 0% 乾淨畫面 — 書籍・條漫無限使用 + 收藏 PDF（每月 3 本・全年 37 本）· 命理精準分析 + A4 列印/PDF 無限 · AI 精密人生諮詢（每月 1 次・全年 15 次）· 專屬造型・稱號・傳說之房","buy_monthly_b6":"自動扣款 · 隨時可取消","buy_annual_b5":"✨ 廣告・聯盟橫幅・任務誘導 0% · 隨時可取消"},"de":{"bar_cta":"✨ Werbefrei · Alles lesen","bar_manage":"⚙️ Abo verwalten","close":"Schließen","badge":"32 % sparen","unsub_title":"✨ Werbefrei – alles inklusive","unsub_sub":"Alle Werbung entfernen und E-Books, Webtoons, Horoskope, Spiele und KI-Beratungen nutzen — mit einem Abo alles werbefrei und unbegrenzt.","monthly_name":"Monatlich","monthly_price":"2,10 €","monthly_per":"/Monat","annual_name":"Jährlich","annual_price":"17,10 €","annual_per":"/Jahr","annual_note":"32 % sparen · nur 1,43 €/Monat","monthly_cta":"Monatlich starten","annual_cta":"Jährlich starten (32 % sparen)","feat1":"Sofort bezahlen – keine kostenlosen Missionen nötig · sofort mit Ihrer E-Mail freigeschaltet","feat2":"Automatische Verlängerung · jederzeit kündbar","feat3":"0 % Werbung, Partnerbanner oder Missions-Aufforderungen — Bücher, Webtoons, Horoskope, Spiele und KI-Beratungen alle werbefrei","pay":"Zahlung: Apple Pay · Google Pay · Stripe Link · Karte (Ein-Klick zuerst)","secure":"Sichere Zahlung über Polar · Abo sofort aktiv","manage_title":"⚙️ Abo verwalten","plan_label":"Aktueller Tarif","expires_label":"Gültig bis","source_label":"Abrechnung über","status_label":"Status","source_polar":"Polar (internationale Karte)","source_groble":"Südkorea-Zahlung (PG)","source_creem":"Creem","change_payment":"Zahlungsmethode ändern · Tarif verwalten →","groble_note":"Unter Mein Konto → Abo verwalten oder per E-Mail an help@korenart.kr können Sie die Zahlungsmethode ändern oder kündigen; die Bestätigung der Kündigung richtet sich nach den Freigabe- und Kündigungsregeln der genutzten Zahlungsart (koreanischer oder internationaler Zahlungsdienstleister).","cancel_btn":"Abo kündigen","retention_title":"Moment! Auch bei einer Kündigung schenken wir Ihnen 10 Lesegutscheine!","retention_body":"Wenn Sie jetzt kündigen, schreiben wir Ihnen sofort 10 kostenlose Lesegutscheine gut. Ihre Vorteile bleiben bis zum Ende des Zeitraums erhalten und die Gutscheine können Sie sofort für jedes Buch nutzen.","retention_accept":"10 Gutscheine nehmen und kündigen","retention_keep":"Abo behalten","retention_already_title":"Das Geschenk für diesen Zeitraum haben Sie bereits erhalten","retention_already_body":"Die Lesegutscheine gibt es einmal pro Abrechnungszeitraum. Sie können die Kündigung unten abschließen.","gift_title":"10 kostenlose Lesegutscheine gutgeschrieben!","gift_body":"Sie haben jetzt {n} kostenlose Gutscheine. Nutzen Sie Ihre Vorteile bis zum Ende des Zeitraums und schließen Sie die Kündigung unten ab.","gift_finish_polar":"Kündigung im Kundenportal abschließen →","gift_finish_groble":"Kündigung abschließen →","gift_mail":"Wir haben Ihnen eine Kündigungsbestätigung per E-Mail geschickt.","gift_use":"Meine Gutscheine einlösen →","gift_close":"Schließen","gift_login_required":"Sie sind nicht angemeldet, daher konnten wir das Geschenk nicht gutschreiben. Bitte melden Sie sich auf der Mitgliederseite erneut an.","gift_error":"Beim Gutschreiben ist ein Fehler aufgetreten. Bitte versuchen Sie es kurz danach erneut.","reason_not_subscribed":"Für dieses Konto besteht kein aktives Abo.","reason_already_canceled":"Dieses Abo ist bereits zur Kündigung vorgemerkt. Sie können es bis zum Ende des Zeitraums nutzen.","reason_no_paid_history":"Keine kostenpflichtige Abo-Historie gefunden – das Geschenk ist nicht verfügbar.","reason_already_granted":"Die 10 kostenlosen Gutscheine für diesen Abrechnungszeitraum wurden bereits gutgeschrieben.","reason_too_soon":"Die Lesegutscheine gibt es einmal pro Woche. Bitte versuchen Sie es später erneut.","loading":"Wird geladen…","status_active":"Aktiv","status_cancel_requested":"Endet zum Periodenende","status_past_due":"Zahlungsproblem","status_trialing":"Testphase","status_terminated":"Beendet","buy_title":"Wie möchten Sie dieses Buch lesen?","buy_sub":"① Nur dieses Buch einmal kaufen oder ②③ abonnieren und alle E-Books, Webtoons und Spiele werbefrei und unbegrenzt nutzen.","buy_single_name":"① Nur dieses Buch","buy_single_per":"kein Abo","buy_single_note":"Einmalzahlung · werbefrei","buy_single_cta":"Nur dieses Buch kaufen","buy_single_pending":"Einzelkauf in Vorbereitung","buy_single_pending_note":"Der Einzelkauf für dieses Buch wird vorbereitet. Die Monats- und Jahrespläne unten funktionieren sofort.","buy_single_free_link":"📩 E-Mail eintragen und jedes Buch gratis lesen →","buy_monthly_name":"② Monatlich werbefrei","buy_monthly_note":"Alle Bücher, Webtoons, Horoskope & Spiele unbegrenzt + 1 KI-Beratung/Monat + 100 % werbefrei","buy_annual_name":"③ Jährlich werbefrei","buy_annual_note":"32 % sparen · 15 KI-Beratungen im Jahr + 37 E-Books zum Behalten","bar_start":"📱 Startbildschirm","start_title":"📱 Startbildschirm der App","start_sub":"Wählen Sie, welcher Bildschirm beim Öffnen der Homescreen-App zuerst erscheint. Jederzeit änderbar.","start_store":"📚 Zuerst Bücher & Webtoons","start_store_sub":"/store/ — E-Books, Prüfungsvorbereitung, Webtoons, Web-Tools","start_play":"🎮 Zuerst Spiele & Astrologie","start_play_sub":"/play/ — 100 kostenlose Spiele, Astrologie, Tarot, Gehirnalter, Förderungen","start_saved":"✓ Gespeichert — die App startet nächstes Mal mit diesem Bildschirm.","start_current":"Aktuell eingestellt","start_open_now":"Jetzt öffnen →","start_set":"So einstellen","start_note":"Gilt beim nächsten Öffnen der Homescreen-App. Der aktuelle Bildschirm bleibt unverändert.","buy_updates":"✨ Einmal kaufen – bei Änderungen von Gesetzen, Steuern, Prüfungsinhalten oder Lehrplänen erhalten Sie die neueste Ausgabe automatisch kostenlos!","buy_single_login_hint":"🔑 Zuerst per E-Mail anmelden – danach öffnet sich die Kasse.","buy_owned_name":"✅ Gekauft","buy_owned_note":"Werbefrei lesen · kostenlose Updates der neuesten Ausgabe","buy_owned_cta":"Jetzt werbefrei im Web lesen →","buy_owned_library":"📚 Mein Konto · PDF·EPUB-Download","owned_b":"✅ Gekauft · Jetzt werbefrei im Web lesen","owned_s":"Handy · Tablet · PC · werbefrei · kostenlose Updates der neuesten Ausgabe","buy_single_b1":"Dieses Buch jederzeit lesen – werbefrei auf Handy, Tablet & PC","buy_single_b2":"Kostenloses Update auf die neue Auflage","buy_single_b3":"PDF- & EPUB-Dateidownload inklusive (Mein Konto)","buy_monthly_b1":"📚 E-Books & Webtoons — alle Titel unbegrenzt im Web, werbefrei + jeden Monat 3 PDF/EPUB zum Behalten","buy_monthly_b2":"🔮 Horoskope, Geburtscharts & Kartenlegen — ausführliche Deutung + A4-Druck/PDF unbegrenzt, werbefrei + in „Meine Sammlung“ gespeichert","buy_monthly_b3":"🤖 KI-Lebensberatung — jeden Monat 1 Sitzung inklusive (1,99 € wert · 7 Fragen · auch Horoskope, Geburtscharts & Kartenlegen für Familie & Freunde)","buy_monthly_b4":"🎮 Spielplatz — alle Spiele werbefrei + Spezial-Skins, Titel & Legendenraum + Webtoons, Horoskope & KI-Beratung in einem Abo","buy_annual_b1":"📚 Alle Monatsvorteile ein Jahr + 1 Bonus-Buch beim Abschluss + jeden Monat 3 PDF/EPUB (37 im Jahr)","buy_annual_b2":"🔮 Ausführliche Horoskop- und Tarotdeutung + A4-Druck/PDF unbegrenzt, werbefrei + in „Meine Sammlung“","buy_annual_b3":"🤖 KI-Lebensberatung — 3 Bonus-Sitzungen beim Abschluss + 1 pro Monat = 15 Sitzungen im Jahr (31,50 € wert)","buy_annual_b4":"🎮 Spielplatz — alle Spiele werbefrei + Spezial-Skins, Titel & Legendenraum (ein ganzes Jahr)","buy_monthly_alt":"Illustration Monatsabo — aufgeschlagenes Buch mit Monatskalender","buy_annual_alt":"Illustration Jahresabo — Bücherstapel mit Bänder-Badge","buy_monthly_b5":"✨ 0 % Werbung, Partnerbanner & Missions-Aufforderungen — klare Bildschirme","conv_note":"👑 Abonnenten: 0 % Werbung, Partnerlinks oder Promos — Bücher & Webtoons unbegrenzt + PDF zum Behalten (3/Monat · 37/Jahr) · Horoskope & Tarot mit A4-Druck/PDF unbegrenzt · KI-Lebensberatung (1/Monat · 15/Jahr) · Spezial-Skins, Titel & Legendenraum","buy_monthly_b6":"Automatische Verlängerung · jederzeit kündbar","buy_annual_b5":"✨ 0 % Werbung, Partnerbanner & Missions-Aufforderungen · jederzeit kündbar"},"fr":{"bar_cta":"✨ Sans pub · tout lire","bar_manage":"⚙️ Gérer l’abonnement","close":"Fermer","badge":"32 % de réduction","unsub_title":"✨ Sans publicité, tout est inclus","unsub_sub":"Supprimez toute la publicité et profitez des ebooks, webtoons, thèmes, jeux et consultations IA — tout sans pub et sans limite avec un seul abonnement.","monthly_name":"Mensuel","monthly_price":"2,10 €","monthly_per":"/mois","annual_name":"Annuel","annual_price":"17,10 €","annual_per":"/an","annual_note":"Économisez 32 % · soit 1,43 €/mois","monthly_cta":"Commencer au mensuel","annual_cta":"Commencer à l’annuel (32 % d’économie)","feat1":"Paiement immédiat – aucune mission gratuite · accès activé tout de suite avec votre e-mail","feat2":"Renouvellement automatique · résiliable à tout moment","feat3":"0 % de pub, bandeaux partenaires ou missions — livres, webtoons, thèmes, jeux et consultations IA tous sans pub","pay":"Paiement : Apple Pay · Google Pay · Stripe Link · carte (paiement en un clic en priorité)","secure":"Paiement sécurisé par Polar · abonnement activé immédiatement","manage_title":"⚙️ Gérer l’abonnement","plan_label":"Forfait actuel","expires_label":"Accès jusqu’au","source_label":"Facturé par","status_label":"Statut","source_polar":"Polar (carte internationale)","source_groble":"Paiement coréen (PG)","source_creem":"Creem","change_payment":"Changer le moyen de paiement · gérer l’abonnement →","groble_note":"Depuis Mon compte → Gérer l’abonnement ou par e-mail à help@korenart.kr, vous pouvez modifier votre moyen de paiement ou résilier ; la confirmation de la résiliation suit les règles d’autorisation et de résiliation du moyen de paiement utilisé (prestataire coréen ou international).","cancel_btn":"Résilier l’abonnement","retention_title":"Un instant ! Même en résiliant, nous vous offrons 10 crédits de lecture !","retention_body":"Si vous résiliez maintenant, nous ajoutons tout de suite 10 crédits de lecture gratuits à votre compte. Vous gardez vos avantages jusqu’à la fin de la période et pouvez utiliser les crédits sur le livre de votre choix.","retention_accept":"Recevoir 10 crédits et résilier","retention_keep":"Garder mon abonnement","retention_already_title":"Vous avez déjà reçu le cadeau de cette période","retention_already_body":"Les crédits de lecture sont offerts une fois par période de facturation. Vous pouvez finaliser la résiliation ci-dessous.","gift_title":"10 crédits de lecture gratuits ajoutés !","gift_body":"Vous avez maintenant {n} crédits gratuits. Profitez de vos avantages jusqu’à la fin de la période, puis finalisez la résiliation ci-dessous.","gift_finish_polar":"Finaliser la résiliation sur le portail client →","gift_finish_groble":"Finaliser la résiliation →","gift_mail":"Nous vous avons envoyé un e-mail de confirmation de résiliation.","gift_use":"Utiliser mes crédits →","gift_close":"Fermer","gift_login_required":"Vous n’êtes pas connecté, le cadeau n’a donc pas pu être ajouté. Reconnectez-vous depuis la page membre.","gift_error":"Un problème est survenu lors de l’ajout du cadeau. Réessayez dans un instant.","reason_not_subscribed":"Aucun abonnement actif sur ce compte.","reason_already_canceled":"Cet abonnement est déjà programmé pour être résilié. Vous pouvez l’utiliser jusqu’à la fin de la période.","reason_no_paid_history":"Aucun historique d’abonnement payant trouvé : le cadeau n’est pas disponible.","reason_already_granted":"Les 10 crédits gratuits de cette période ont déjà été ajoutés.","reason_too_soon":"Les crédits de lecture sont offerts une fois par semaine. Réessayez plus tard.","loading":"Chargement…","status_active":"Actif","status_cancel_requested":"Prend fin à la fin de la période","status_past_due":"Problème de paiement","status_trialing":"Essai","status_terminated":"Terminé","buy_title":"Comment souhaitez-vous lire ce livre ?","buy_sub":"① Achetez uniquement ce livre une fois, ou ②③ abonnez-vous pour profiter sans limite et sans publicité de tous les ebooks, webtoons et jeux.","buy_single_name":"① Uniquement ce livre","buy_single_per":"sans abonnement","buy_single_note":"Paiement unique · sans publicité · à conserver","buy_single_cta":"Acheter uniquement ce livre","buy_single_pending":"Achat à l'unité bientôt disponible","buy_single_pending_note":"L'achat à l'unité de ce livre est en préparation. Les formules mensuelle et annuelle ci-dessous fonctionnent tout de suite.","buy_single_free_link":"📩 Saisir l'e-mail et lire n'importe quel livre gratuitement →","buy_monthly_name":"② Formule mensuelle sans pub","buy_monthly_note":"Tous les livres, webtoons, thèmes et jeux illimités + 1 consultation IA par mois + 100 % sans pub","buy_annual_name":"③ Formule annuelle sans pub","buy_annual_note":"Économisez 32 % · 15 consultations IA par an + 37 ebooks à garder","bar_start":"📱 Écran d'accueil","start_title":"📱 Écran de démarrage de l'app","start_sub":"Choisissez l'écran affiché en premier à l'ouverture de l'app depuis l'écran d'accueil. Modifiable à tout moment.","start_store":"📚 Livres et webtoons d'abord","start_store_sub":"/store/ — ebooks, préparation d'examens, webtoons, outils web","start_play":"🎮 Jeux et thème astral d'abord","start_play_sub":"/play/ — 100 jeux gratuits, thème astral, tarot, âge cérébral, aides","start_saved":"✓ Enregistré — l'app s'ouvrira sur cet écran la prochaine fois.","start_current":"Défini actuellement","start_open_now":"Ouvrir maintenant →","start_set":"Choisir","start_note":"S'applique à la prochaine ouverture de l'app depuis l'écran d'accueil. L'écran actuel ne change pas.","buy_updates":"✨ Achetez une fois et recevez gratuitement la dernière édition à chaque réforme des lois, de la fiscalité, des examens ou des programmes !","buy_single_login_hint":"🔑 Inscrivez-vous (connectez-vous) par e-mail d'abord – le paiement s'ouvre ensuite.","buy_owned_name":"✅ Acheté","buy_owned_note":"Lecture sans publicité · mises à jour gratuites de la dernière édition","buy_owned_cta":"Lire maintenant sur le web, sans publicité →","buy_owned_library":"📚 Mon espace · téléchargement PDF·EPUB","owned_b":"✅ Acheté · Lire maintenant sur le web, sans publicité","owned_s":"Téléphone · tablette · PC · lecture sans pub · nouvelles éditions gratuites","buy_single_b1":"Lisez ce livre à tout moment — sans publicité sur téléphone, tablette et PC","buy_single_b2":"Mise à jour gratuite vers la nouvelle édition","buy_single_b3":"Téléchargement des fichiers PDF et EPUB inclus (Mon espace)","buy_monthly_b1":"📚 Ebooks & webtoons — tous les titres illimités sur le web, sans pub + 3 PDF/EPUB à garder chaque mois","buy_monthly_b2":"🔮 Thèmes astraux, tarot & réflexion — lecture approfondie + impression A4/PDF illimitée, sans pub + conservée dans « Ma bibliothèque »","buy_monthly_b3":"🤖 Conseil IA Vie & Avenir — 1 session incluse chaque mois (valeur 1,99 € · 7 questions · thèmes astraux, tarot & réflexion pour famille, partenaire et amis aussi)","buy_monthly_b4":"🎮 Aire de jeux — tous les jeux sans pub + skins, titres et Salle de légende + webtoons, thèmes et conseil IA dans un seul abonnement","buy_annual_b1":"📚 Tous les avantages mensuels pendant un an + 1 livre bonus à l'abonnement + 3 PDF/EPUB chaque mois (37 par an)","buy_annual_b2":"🔮 Thèmes astraux et tarot approfondis + impression A4/PDF illimitée, sans pub + conservés dans « Ma bibliothèque »","buy_annual_b3":"🤖 Conseil IA Vie & Avenir — 3 sessions bonus à l'abonnement + 1 par mois = 15 sessions par an (valeur 31,50 €)","buy_annual_b4":"🎮 Aire de jeux — tous les jeux sans pub + skins, titres et Salle de légende (toute l’année)","buy_monthly_alt":"Illustration formule mensuelle — livre ouvert et calendrier mensuel","buy_annual_alt":"Illustration formule annuelle — pile de livres et badge ruban","buy_monthly_b5":"✨ 0 % de pub, bandeaux partenaires et missions — écrans épurés","conv_note":"👑 Abonnés : 0 % de pub, liens partenaires ou promos — livres & webtoons illimités + PDF à garder (3/mois · 37/an) · thèmes astraux & tarot avec impression A4/PDF illimitée · Conseil IA Vie & Avenir (1/mois · 15/an) · skins, titres et Salle de légende","buy_monthly_b6":"Renouvellement automatique · résiliable à tout moment","buy_annual_b5":"✨ 0 % de pub, bandeaux partenaires et missions · résiliable à tout moment"},"es":{"bar_cta":"✨ Sin anuncios · todo incluido","bar_manage":"⚙️ Gestionar suscripción","close":"Cerrar","badge":"32 % de descuento","unsub_title":"✨ Sin anuncios, todo incluido","unsub_sub":"Elimina todos los anuncios y disfruta de libros, webtoons, lecturas, juegos y consultas con IA — todo sin anuncios y sin límite con una sola suscripción.","monthly_name":"Mensual","monthly_price":"2,10 €","monthly_per":"/mes","annual_name":"Anual","annual_price":"17,10 €","annual_per":"/año","annual_note":"Ahorre un 32 % · solo 1,43 €/mes","monthly_cta":"Empezar mensual","annual_cta":"Empezar anual (ahorre 32 %)","feat1":"Pague al instante: sin misiones gratuitas · acceso inmediato con su correo","feat2":"Renovación automática · cancele cuando quiera","feat3":"0 % de anuncios, banners de afiliados o misiones — libros, webtoons, lecturas, juegos y consultas IA todos sin anuncios","pay":"Pago: Apple Pay · Google Pay · Stripe Link · tarjeta (pago en un clic primero)","secure":"Pago seguro con Polar · la suscripción se activa al instante","manage_title":"⚙️ Gestionar suscripción","plan_label":"Plan actual","expires_label":"Acceso hasta","source_label":"Cobro mediante","status_label":"Estado","source_polar":"Polar (tarjeta internacional)","source_groble":"Pago coreano (PG)","source_creem":"Creem","change_payment":"Cambiar método de pago · gestionar plan →","groble_note":"En Mi cuenta → Gestionar suscripción o por correo a help@korenart.kr puedes cambiar el método de pago o cancelar; la confirmación de la cancelación sigue las reglas de autorización y cancelación del método de pago utilizado (pasarela coreana o internacional).","cancel_btn":"Cancelar suscripción","retention_title":"¡Un momento! Aunque cancele, le regalamos 10 créditos de lectura gratis","retention_body":"Si cancela ahora, añadiremos al instante 10 créditos de lectura gratis a su cuenta. Mantiene sus ventajas hasta el final del periodo y puede usar los créditos en el libro que quiera.","retention_accept":"Recibir 10 créditos y cancelar","retention_keep":"Mantener mi suscripción","retention_already_title":"Ya ha recibido el regalo de este periodo","retention_already_body":"Los créditos de lectura se regalan una vez por periodo de facturación. Puedes finalizar la cancelación abajo.","gift_title":"¡Se han añadido 10 créditos de lectura gratis!","gift_body":"Ahora tiene {n} créditos gratis. Disfrute de sus ventajas hasta el final del periodo y finalice la cancelación abajo.","gift_finish_polar":"Finalizar la cancelación en el portal de clientes →","gift_finish_groble":"Finalizar la cancelación →","gift_mail":"Le hemos enviado un correo de confirmación de cancelación.","gift_use":"Usar mis créditos →","gift_close":"Cerrar","gift_login_required":"No ha iniciado sesión, así que no pudimos añadir el regalo. Vuelva a iniciar sesión desde la página de miembro.","gift_error":"Hubo un problema al añadir el regalo. Inténtelo de nuevo en un momento.","reason_not_subscribed":"No hay una suscripción activa en esta cuenta.","reason_already_canceled":"Esta suscripción ya está programada para cancelarse. Puedes seguir usándola hasta el final del periodo.","reason_no_paid_history":"No se encontró historial de suscripción de pago, por lo que el regalo no está disponible.","reason_already_granted":"Los 10 créditos gratis de este periodo ya se añadieron.","reason_too_soon":"Los créditos de lectura se regalan una vez por semana. Inténtelo más tarde.","loading":"Cargando…","status_active":"Activa","status_cancel_requested":"Termina al final del periodo","status_past_due":"Problema de pago","status_trialing":"Prueba","status_terminated":"Finalizada","buy_title":"¿Cómo quieres leer este libro?","buy_sub":"① Compra solo este libro una vez, o ②③ suscríbete para leer todos los ebooks, webtoons y juegos sin anuncios y sin límites.","buy_single_name":"① Solo este libro","buy_single_per":"sin suscripción","buy_single_note":"Pago único · sin anuncios · sin suscripción","buy_single_cta":"Comprar solo este libro","buy_single_pending":"Compra individual en preparación","buy_single_pending_note":"La compra individual de este libro está en preparación. Los planes mensual y anual de abajo ya funcionan.","buy_single_free_link":"📩 Escribe tu correo y lee cualquier libro gratis →","buy_monthly_name":"② Plan mensual sin anuncios","buy_monthly_note":"Todos los libros, webtoons, lecturas y juegos sin límite + 1 consulta IA al mes + 100 % sin anuncios","buy_annual_name":"③ Plan anual sin anuncios","buy_annual_note":"Ahorra 32 % · 15 consultas IA al año + 37 ebooks para conservar","bar_start":"📱 Pantalla inicio","start_title":"📱 Pantalla de inicio de la app","start_sub":"Elige qué pantalla se muestra primero al abrir la app desde la pantalla principal. Puedes cambiarla cuando quieras.","start_store":"📚 Primero libros y webtoons","start_store_sub":"/store/ — ebooks, guías de examen, webtoons, herramientas web","start_play":"🎮 Primero juegos y astrología","start_play_sub":"/play/ — 100 juegos gratis, astrología, tarot, edad cerebral, ayudas","start_saved":"✓ Guardado — la app se abrirá en esta pantalla la próxima vez.","start_current":"Configurado ahora","start_open_now":"Abrir ahora →","start_set":"Usar esta","start_note":"Se aplica la próxima vez que abra la app desde la pantalla principal. La pantalla actual no cambia.","buy_updates":"✨ Compra una vez y recibe gratis la última edición cada vez que cambien las leyes, los impuestos, los exámenes o los planes de estudio.","buy_single_login_hint":"🔑 Primero regístrate (inicia sesión) con tu correo y luego se abre el pago.","buy_owned_name":"✅ Comprado","buy_owned_note":"Lectura sin anuncios · actualizaciones gratis de la última edición","buy_owned_cta":"Leer ahora en la web sin anuncios →","buy_owned_library":"📚 Mi biblioteca · descarga PDF·EPUB","owned_b":"✅ Comprado · Leer ahora en la web sin anuncios","owned_s":"Móvil · tableta · PC · sin anuncios · actualizaciones gratis","buy_single_b1":"Lea este libro cuando quiera — sin anuncios en teléfono, tableta y PC","buy_single_b2":"Actualización gratuita a la nueva edición","buy_single_b3":"Incluye descarga de archivos PDF y EPUB (Mi espacio)","buy_monthly_b1":"📚 Libros y webtoons — todos los títulos ilimitados en web, sin anuncios + 3 PDF/EPUB para conservar cada mes","buy_monthly_b2":"🔮 Cartas natales, tarot y lecturas — lectura profunda + impresión A4/PDF ilimitada, sin anuncios + guardada en «Mi biblioteca»","buy_monthly_b3":"🤖 Guía IA de Vida — 1 sesión incluida cada mes (valor 1,99 € · 7 preguntas · también cartas natales, tarot y lecturas para familia, pareja y amigos)","buy_monthly_b4":"🎮 Zona de juegos — todos los juegos sin anuncios + skins, títulos y Sala de la Leyenda + webtoons, lecturas y guía IA en una sola suscripción","buy_annual_b1":"📚 Todos los beneficios mensuales durante un año + 1 libro de regalo al suscribirte + 3 PDF/EPUB cada mes (37 al año)","buy_annual_b2":"🔮 Lecturas y tarot en profundidad + impresión A4/PDF ilimitada, sin anuncios + guardadas en «Mi biblioteca»","buy_annual_b3":"🤖 Guía IA de Vida — 3 sesiones de regalo al suscribirte + 1 al mes = 15 sesiones al año (valor 31,50 €)","buy_annual_b4":"🎮 Zona de juegos — todos los juegos sin anuncios + skins, títulos y Sala de la Leyenda (todo el año)","buy_monthly_alt":"Ilustración del plan mensual — libro abierto y calendario mensual","buy_annual_alt":"Ilustración del plan anual — pila de libros con insignia de cinta","buy_monthly_b5":"✨ 0 % de anuncios, banners de afiliados y misiones — pantallas limpias","conv_note":"👑 Suscriptores: 0 % de anuncios, enlaces de afiliados o promos — libros y webtoons ilimitados + PDF para conservar (3/mes · 37/año) · cartas natales y tarot con impresión A4/PDF ilimitada · Guía IA de Vida (1/mes · 15/año) · skins, títulos y Sala de la Leyenda","buy_monthly_b6":"Renovación automática · cancela cuando quieras","buy_annual_b5":"✨ 0 % de anuncios, banners de afiliados y misiones · cancela cuando quieras"}}};
  /* KSM-SUBTERMS-7L-START */
  /* 2026-12-23 #64087/#64098/#64113/#64118/#64123 — 7개국 구독·환불 약관 키(terms_*) 병합 */
  (function () {
    var T = {"ko":{"terms_toggle":"구독·환불 약관 보기","terms_monthly":"월 구독: 매달 전자책 PDF·EPUB 3건 소장 다운로드 — 해지해도 이미 받은 파일은 그대로 보관.","terms_annual":"연 구독: 구독 즉시 보너스 1건 + 매달 3건씩 전자책 PDF·EPUB 소장 다운로드 (연 총 37건).","terms_refund_polar":"해외 결제(Polar): 환불 시 이미 다운로드한 전자책 권수만큼 차감한 차액만 부분 환불됩니다.","terms_refund_groble":"국내 결제: 디지털 콘텐츠는 결제와 동시에 제공이 시작되며, 결제 후 7일 이내에 아직 사용하지 않은 콘텐츠는 전액 환불해 드립니다. 제공이 개시된 콘텐츠는 청약철회가 제한되고, 결제 오류·중복 결제·미제공은 확인 후 환불해 드립니다.","terms_cancel_where":"구독 관리·해지: 내 계정 또는 앱 설정 맨 아래의 ‘구독 관리·해지’에서 언제든 해지할 수 있습니다. 해지는 결제대행사의 확정 신호를 수신·검증한 뒤 확정되며, 이번 결제 주기 만료일까지 이용할 수 있고 다음 주기부터 자동 청구가 중단됩니다(확정 직후 화면과 noreply@korenart.kr 이메일로 안내). 해외 결제는 Polar 공식 구독 관리 화면으로 이동합니다."},"en":{"terms_toggle":"Subscription & refund terms","terms_monthly":"Monthly: 3 e-book PDF & EPUB downloads to keep every month — files you receive stay yours, even after cancelling.","terms_annual":"Annual: 1 bonus book immediately upon subscribing + 3 books every month — 37 e-books PDF & EPUB a year.","terms_refund_polar":"International payments (Polar): refunds are partial — the price of the books already downloaded is deducted from the refund.","terms_refund_groble":"Korean payments: digital content is delivered immediately upon payment, and content not yet used within 7 days of payment is refunded in full. Content already accessed or downloaded is restricted from withdrawal; billing errors, duplicate charges or non-delivery are refunded after verification.","terms_cancel_where":"Manage or cancel: use “Manage / cancel subscription” at the bottom of My Account or App Settings at any time. Cancellation is confirmed after the payment provider’s confirmation signal is received and verified; you keep access until the end of the current billing period and automatic charges stop from the next period (notified on screen and by email from noreply@korenart.kr). International payments use the official Polar portal."},"ja":{"terms_toggle":"サブスク・返金規約を見る","terms_monthly":"月額プラン：毎月 電子書籍 PDF・EPUB 3冊を保存ダウンロード — 解約後も受け取ったファイルは保存。","terms_annual":"年額プラン：購読即時にボーナス1冊＋毎月3冊ずつ電子書籍 PDF・EPUB を保存ダウンロード（年間合計37冊）。","terms_refund_polar":"海外決済（Polar）：返金時は、すでにダウンロードした電子書籍の冊数分を差し引いた残額のみが一部返金されます。","terms_refund_groble":"韓国決済：デジタルコンテンツは決済と同時に提供が開始され、決済から7日以内で未使用のコンテンツは全額返金します。提供開始後のコンテンツはクーリングオフが制限され、決済エラー・二重決済・未提供は確認のうえ返金します。","terms_cancel_where":"管理・解約：マイページまたはアプリ設定の最下部にある「サブスクリプションの管理・解約」からいつでも解約できます。解約は決済代行会社の確定通知を受信・検証したのちに確定し、今回の決済期間の満了日まで利用でき、次の期間から自動請求が停止します（確定直後に画面と noreply@korenart.kr のメールで通知）。海外決済は Polar の公式管理画面へ移動します。"},"zh":{"terms_toggle":"訂閱與退款條款","terms_monthly":"月繳方案：每月可下載保存 3 本電子書 PDF・EPUB — 取消後已取得的檔案仍可保留。","terms_annual":"年繳方案：訂閱即時贈送 1 本 + 每月 3 本，電子書 PDF・EPUB 下載保存（全年共 37 本）。","terms_refund_polar":"海外付款（Polar）：退款時會扣除已下載的電子書本數，僅退還剩餘差額（部分退款）。","terms_refund_groble":"韓國付款：數位內容於付款同時開始提供，付款後 7 日內尚未使用的內容全額退款。已開始提供的內容限制撤回；付款錯誤・重複扣款・未提供服務經確認後退款。","terms_cancel_where":"管理・取消訂閱：可於「我的帳戶」或應用程式設定最下方的「管理・取消訂閱」隨時取消。取消於收到並驗證支付業者的確認訊號後確定；本次週期屆滿前仍可使用，下一週期起停止自動扣款（確定後立即以畫面及 noreply@korenart.kr 郵件通知）。海外付款前往 Polar 官方管理頁面。"},"de":{"terms_toggle":"Abo- & Rückerstattungsbedingungen","terms_monthly":"Monatlich: jeden Monat 3 E-Books als PDF & EPUB zum Herunterladen und Behalten — bereits erhaltene Dateien bleiben auch nach der Kündigung.","terms_annual":"Jährlich: 1 Bonus-Buch sofort beim Abonnieren + jeden Monat 3 Bücher — 37 E-Books als PDF & EPUB pro Jahr.","terms_refund_polar":"Internationale Zahlung (Polar): Bei einer Rückerstattung werden die bereits heruntergeladenen E-Books abgezogen; nur der Differenzbetrag wird teilweise erstattet.","terms_refund_groble":"Zahlung in Korea: Digitale Inhalte werden sofort nach Zahlung bereitgestellt; innerhalb von 7 Tagen nach Zahlung ungenutzte Inhalte werden voll erstattet. Bereits abgerufene oder heruntergeladene Inhalte sind vom Widerruf ausgenommen; falsche oder doppelte Abbuchungen und Nichtlieferung erstatten wir nach Prüfung.","terms_cancel_where":"Verwalten / kündigen: Ganz unten in „Mein Konto“ oder den App-Einstellungen über „Abo verwalten · kündigen“ jederzeit kündbar. Die Kündigung wird nach Erhalt und Prüfung des Bestätigungssignals des Zahlungsdienstleisters bestätigt; der Zugriff bleibt bis zum Ende des laufenden Zeitraums erhalten und ab dem nächsten Zeitraum entfällt die automatische Abbuchung (Mitteilung auf dem Bildschirm und per E-Mail von noreply@korenart.kr). Internationale Zahlungen nutzen das offizielle Polar-Portal."},"fr":{"terms_toggle":"Conditions d’abonnement et de remboursement","terms_monthly":"Mensuel : 3 e-books PDF & EPUB à télécharger et conserver chaque mois — les fichiers reçus restent à vous, même après résiliation.","terms_annual":"Annuel : 1 livre bonus immédiatement à l’abonnement + 3 livres par mois — 37 e-books PDF & EPUB par an.","terms_refund_polar":"Paiement international (Polar) : le remboursement est partiel — le prix des livres déjà téléchargés est déduit du montant remboursé.","terms_refund_groble":"Paiement en Corée : les contenus numériques sont fournis immédiatement après paiement ; les contenus non utilisés dans les 7 jours suivant le paiement sont remboursés intégralement. Les contenus déjà consultés ou téléchargés sont exclus du droit de rétractation ; les erreurs de facturation, doubles débits ou non-fournitures sont remboursés après vérification.","terms_cancel_where":"Gérer · résilier : tout en bas de « Mon compte » ou des paramètres de l’application, le lien « Gérer · résilier l’abonnement » permet de résilier à tout moment. La résiliation est confirmée après réception et vérification du signal de confirmation du prestataire de paiement ; l’accès reste ouvert jusqu’à la fin de la période en cours et les prélèvements automatiques s’arrêtent à la période suivante (notification à l’écran et par e-mail de noreply@korenart.kr). Les paiements internationaux passent par le portail officiel Polar."},"es":{"terms_toggle":"Términos de suscripción y reembolso","terms_monthly":"Mensual: 3 e-books PDF y EPUB para descargar y conservar cada mes — los archivos recibidos son suyos, incluso tras cancelar.","terms_annual":"Anual: 1 libro de regalo inmediatamente al suscribirse + 3 libros al mes — 37 e-books PDF y EPUB al año.","terms_refund_polar":"Pago internacional (Polar): el reembolso es parcial — se descuenta del importe el precio de los libros ya descargados.","terms_refund_groble":"Pago en Corea: los contenidos digitales se entregan inmediatamente tras el pago; los contenidos sin usar dentro de los 7 días siguientes al pago se reembolsan íntegramente. Los contenidos ya consultados o descargados quedan excluidos del desistimiento; los errores de cobro, cargos duplicados o la falta de entrega se reembolsan tras verificación.","terms_cancel_where":"Gestionar · cancelar: al final de «Mi cuenta» o de los ajustes de la app, el enlace «Gestionar · cancelar suscripción» permite cancelar en cualquier momento. La cancelación se confirma tras recibir y verificar la señal de confirmación de la pasarela de pago; el acceso continúa hasta el final del periodo en curso y el cobro automático se detiene desde el periodo siguiente (aviso en pantalla y por correo de noreply@korenart.kr). Los pagos internacionales usan el portal oficial de Polar."}};
    var D = (typeof I18N_DATA !== "undefined" && I18N_DATA && I18N_DATA.locales) ? I18N_DATA.locales : null;
    if (!D) return;
    for (var l in T) { if (D[l]) for (var k in T[l]) D[l][k] = T[l][k]; }
  })();
  /* KSM-SUBTERMS-7L-END */
  var LOCALES = ['ko', 'en', 'ja', 'zh', 'de', 'fr', 'es'];
  var POLAR_LOCALE = { ko: 'ko', en: 'en', ja: 'ja', zh: 'zh-TW', de: 'de', fr: 'fr', es: 'es' };
  var LS_TOKEN = 'korenart_member_token_v1';
  var LS_MEMBER = 'korenart_member_v1';
  var DEFAULTS = {
    apiBase: '',
    monthlyUrl: 'https://buy.polar.sh/polar_cl_6jAmt1eT2QlJoNCVTv3pDW6QeST0rcAgorGG61ed4GH',
    annualUrl: 'https://buy.polar.sh/polar_cl_E50nzJnF0hIsQqV9ZBqP8ZcyQyY1Ov0qal1Ox2ODuHl',
    portalBase: 'https://polar.sh/solobiz-tools/portal',
    grobleMonthlyUrl: '',
    grobleAnnualUrl: '',
    memberUrl: 'https://korenart.kr/store/member/',
    lang: '',
    autoMount: true
  };

  function normalizeLang(v) {
    var s = String(v || '').trim().toLowerCase().replace(/_/g, '-');
    if (!s) return '';
    if (s.indexOf('ko') === 0) return 'ko';
    if (s.indexOf('ja') === 0 || s === 'jp') return 'ja';
    if (s.indexOf('zh') === 0 || s === 'tw' || s === 'cn') return 'zh';
    if (s.indexOf('de') === 0) return 'de';
    if (s.indexOf('fr') === 0) return 'fr';
    if (s.indexOf('es') === 0) return 'es';
    if (s.indexOf('en') === 0) return 'en';
    return '';
  }

  function detectLang(cfg) {
    var c = normalizeLang(cfg && cfg.lang) || normalizeLang(window.KORENART_SUB_MODAL_LANG);
    if (c) return c;
    var h = normalizeLang(document.documentElement && document.documentElement.getAttribute('lang'));
    if (h) return h;
    var m = String(location.pathname || '').match(/\/(ko|en|ja|zh|de|fr|es)(\/|$)/i);
    if (m) return normalizeLang(m[1]);
    return normalizeLang(navigator.language || '') || 'en';
  }

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  function readCachedMember() {
    var raw = lsGet(LS_MEMBER);
    if (!raw) return null;
    try { var o = JSON.parse(raw); return (o && typeof o === 'object') ? o : null; } catch (e) { return null; }
  }

  function isSubscribed(m) {
    if (!m) return false;
    if (m.ad_free === true) return true;
    var u = m.ad_free_until;
    if (!u) return false;
    var t = Date.parse(u);
    return isFinite(t) && t > Date.now();
  }

  function formatDate(iso, lang) {
    var t = Date.parse(String(iso || ''));
    if (!isFinite(t)) return String(iso || '-');
    try {
      var loc = { ko: 'ko-KR', en: 'en-US', ja: 'ja-JP', zh: 'zh-TW', de: 'de-DE', fr: 'fr-FR', es: 'es-ES' }[lang] || 'en-US';
      return new Intl.DateTimeFormat(loc, { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'Asia/Seoul' }).format(new Date(t));
    } catch (e) { return String(iso || '-'); }
  }

  function sourceLabel(src, t) {
    var s = String(src || '').toLowerCase();
    if (s === 'groble') return t.source_groble;
    if (s === 'creem') return t.source_creem;
    if (s === 'polar') return t.source_polar;
    return s ? s : '-';
  }

  function statusLabel(st, t) {
    var s = String(st || '').toLowerCase();
    if (s === 'active') return t.status_active;
    if (s === 'cancel_requested' || s === 'canceled') return t.status_cancel_requested;
    if (s === 'past_due') return t.status_past_due;
    if (s === 'trialing') return t.status_trialing;
    if (s === 'terminated' || s === 'expired') return t.status_terminated;
    return s || '-';
  }

  /* ---------- state ---------- */
  var S = {
    inited: false,
    cfg: null,
    lang: 'ko',
    t: null,
    member: null,
    gift: null,
    token: '',
    view: 'unsub',
    busy: false,
    message: '',
    lastGift: null,
    barEl: null,
    modalEl: null,
    lastFocus: null,
    prevOverflow: '',
    buy: null,
    buyReq: 0,
    pendingBuy: null,
    startSaved: ''
  };

  /* ---------- 단권 소장(owned_slugs) 헬퍼 (2026-12-22) ---------- */
  function isOwnedSlug(slug) {
    if (!slug || !S.member) return false;
    var list = S.member.owned_slugs;
    if (Object.prototype.toString.call(list) !== '[object Array]') return false;
    return list.indexOf(String(slug)) >= 0;
  }
  /* 2026-12-23 — PDP 슬러그 ≠ 리더 슬러그(예: cert-baking-craftsman ↔ baking-craftsman, ai-workflow ↔ ai-workflow-en).
     상세 페이지의 '무료 보기' 링크(.pdp-hero__cta--free)에 박힌 /read/<read_slug>/ 에서 리더 슬러그를 읽어 그곳으로 보낸다. */
  function readerSlugOf(slug) {
    try {
      var sels = ['.pdp-hero__cta--free', '.pdp-hero__btn--preview'];
      for (var i = 0; i < sels.length; i++) {
        var a = document.querySelector(sels[i]);
        if (!a) continue;
        var h = a.getAttribute('data-km-orig-href') || a.getAttribute('href') || '';
        var m = String(h).match(/\/read\/([a-z0-9-]+)\/?/);
        if (m) return m[1];
      }
    } catch (e) {}
    return String(slug || '');
  }
  function readerUrl(slug) { return '/read/' + encodeURIComponent(readerSlugOf(slug)) + '/'; }
  function libraryUrl() { var _l = startLang4(S.lang || 'en'); return S.cfg.memberUrl + (_l === 'ko' ? '' : encodeURIComponent(_l) + '/'); }
  function isLoggedIn() { return !!(S.token && S.token === lsGet(LS_TOKEN) && S.member); }

  /* PDP 상세의 '구매하기 (광고 없음)' 버튼(.pdp-hero__cta--sub)을 소장 책이면
     '✅ 소장 완료 · 광고 없이 웹에서 바로 읽기' 로 자동 전환한다. */
  function applyOwnedPdpCta() {
    try {
      var slug = pageSlug();
      if (!slug) return;
      var a = document.querySelector('.pdp-hero__cta--sub, .pdp-hero__cta--owned');
      if (!a) return;
      var owned = isOwnedSlug(slug);
      var b = a.querySelector('b'), sm = a.querySelector('small');
      if (owned) {
        if (!a.getAttribute('data-ksm-orig-b') && a.classList.contains('pdp-hero__cta--sub')) {
          a.setAttribute('data-ksm-orig-b', b ? b.textContent : '');
          a.setAttribute('data-ksm-orig-s', sm ? sm.textContent : '');
          a.setAttribute('data-ksm-orig-href', a.getAttribute('href') || '');
        }
        if (b) b.textContent = S.t.owned_b || '';
        if (sm) sm.textContent = S.t.owned_s || '';
        a.classList.remove('pdp-hero__cta--sub');
        a.classList.add('pdp-hero__cta--owned');
        a.setAttribute('href', readerUrl(slug));
        a.setAttribute('data-ksm-owned', '1');
        a.removeAttribute('target');
        a.setAttribute('rel', '');
      } else if (a.classList.contains('pdp-hero__cta--owned')) {
        if (b && a.getAttribute('data-ksm-orig-b')) b.textContent = a.getAttribute('data-ksm-orig-b');
        if (sm && a.getAttribute('data-ksm-orig-s')) sm.textContent = a.getAttribute('data-ksm-orig-s');
        a.classList.remove('pdp-hero__cta--owned');
        a.classList.add('pdp-hero__cta--sub');
        var oh = a.getAttribute('data-ksm-orig-href');
        if (oh) a.setAttribute('href', oh);
        a.removeAttribute('data-ksm-owned');
        if (oh) a.setAttribute('target', '_blank');
        a.setAttribute('rel', 'noopener');
      }
    } catch (e) {}
  }

  function apiBase() {
    var b = S.cfg.apiBase || window.KORENART_MEMBER_API_URL || 'https://korenart-reviews-api.korenart2030.workers.dev/api/member';
    return String(b).replace(/\/+$/, '');
  }

  function apiCall(action, extra) {
    var body = { action: action, lang: S.lang };
    if (S.token) body.token = S.token;
    if (extra) for (var k in extra) if (Object.prototype.hasOwnProperty.call(extra, k)) body[k] = extra[k];
    var url = apiBase() + (apiBase().indexOf('?') >= 0 ? '&' : '?') + 'action=' + encodeURIComponent(action);
    return fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    }).then(function (r) { return r.json(); }).then(function (res) {
      if (body.token && (body.token !== S.token || body.token !== lsGet(LS_TOKEN))) throw new Error('Session changed');
      return res;
    });
  }

  function applyMember(m) {
    if (!m || typeof m !== 'object') return;
    S.member = m;
    var cached = readCachedMember() || {};
    for (var k in m) if (Object.prototype.hasOwnProperty.call(m, k)) cached[k] = m[k];
    lsSet(LS_MEMBER, JSON.stringify(cached));
    try { applyOwnedPdpCta(); } catch (e) {}
  }

  /* ---------- URLs ---------- */
  function polarUrl(base) {
    return base + (base.indexOf('?') >= 0 ? '&' : '?') + 'locale=' + encodeURIComponent(POLAR_LOCALE[S.lang] || 'en');
  }
  /* 단권 결제 URL: ko=국내 결제대행사(PG) · 해외 6개국=Polar (?locale= + ?locale/현지통화 + 로그인 이메일 프리필 + reference_id=book:<slug>:<lang>) */
  function singleCheckoutUrl(prod, lang, slug) {
    if (!prod) return '';
    var base = String(prod.url || '');
    if (!base) return '';
    var provider = String(prod.provider || '').toLowerCase();
    if (provider === 'polar' || /buy\.polar\.sh/i.test(base)) {
      var u = base + (base.indexOf('?') >= 0 ? '&' : '?') + 'locale=' + encodeURIComponent(POLAR_LOCALE[lang] || 'en');
      var em = (S.member && S.member.email) || '';
      if (em) u += '&customer_email=' + encodeURIComponent(em);
      if (slug) u += '&reference_id=' + encodeURIComponent('book:' + slug + ':' + lang);
      return u;
    }
    return base;
  }

  function monthlyUrl() { return S.lang === 'ko' ? S.cfg.grobleMonthlyUrl : polarUrl(S.cfg.monthlyUrl); }
  function annualUrl() { return S.lang === 'ko' ? S.cfg.grobleAnnualUrl : polarUrl(S.cfg.annualUrl); }
  function grobleUrlForPlan(plan) {
    return /연간|12\s*개월|annual|year/i.test(String(plan || '')) ? S.cfg.grobleAnnualUrl : S.cfg.grobleMonthlyUrl;
  }
  function portalKind() {
    if (S.gift && S.gift.portal_kind) return S.gift.portal_kind;
    var src = String((S.member && S.member.sub_source) || '').toLowerCase();
    if (src === 'groble') return 'groble';
    if (src === 'creem' || src === 'polar') return 'polar';
    return S.lang === 'ko' ? 'groble' : 'polar';
  }
  function portalUrl() {
    if (S.gift && S.gift.portal_url) return S.gift.portal_url;
    if (portalKind() === 'groble') return 'mailto:help@korenart.kr?subject=' + encodeURIComponent('구독 관리·해지');
    return polarUrl(S.cfg.portalBase);
  }

  /* ---------- DOM helpers ---------- */
  function el(tag, attrs, text) {
    var node = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      if (!Object.prototype.hasOwnProperty.call(attrs, k)) continue;
      if (k === 'class') node.className = attrs[k];
      else if (k === 'text') node.textContent = attrs[k];
      else node.setAttribute(k, attrs[k]);
    }
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }
  function clear(node) { while (node && node.firstChild) node.removeChild(node.firstChild); }
  function $(sel, root) { return (root || document).querySelector(sel); }


  /* ---------- 상단 3탭 네비게이션: 📚 책·웹툰 | 🎮 게임 | 🔮 사주·운세 (korenart.kr · gameok.net · 사주·운세 공통 디자인) ---------- */
  var PLAT_TABS = {
    ko: ["📚 책·웹툰", "🎮 게임", "🔮 사주·운세", "🛍 쇼핑"],
    en: ["📚 Books·Webtoons", "🎮 Games", "🔮 Astrology", "🛍 Shop"],
    ja: ["📚 本・ウェブトゥーン", "🎮 ゲーム", "🔮 占い・運勢", "🛍 ショッピング"],
    zh: ["📚 書籍・條漫", "🎮 遊戲", "🔮 命理・運勢", "🛍 購物"],
    de: ["📚 Bücher·Webtoons", "🎮 Spiele", "🔮 Astrologie", "🛍 Shopping"],
    fr: ["📚 Livres·Webtoons", "🎮 Jeux", "🔮 Thème astral", "🛍 Boutique"],
    es: ["📚 Libros·Webtoons", "🎮 Juegos", "🔮 Astrología", "🛍 Tienda"]
  };
  function mountPlatformTabs() {
    try {
      if (document.querySelector('.kptabs')) return;
      var lg = normalizeLang(S.lang) || pageLang() || 'ko';
      var lb = PLAT_TABS[lg] || PLAT_TABS.ko;
      var s4 = startLang4(lg);
      var nav = el('nav', { class: 'kptabs', 'data-kp-tabs': '1', 'aria-label': 'KORENART' });
      /* 2026-12-23 #12 — 현재 location.pathname 기준으로 활성 탭을 맞춘다 (게임 허브=games · fortune/tarot/brain/benefit=fortune · store=books) */
      var pthNow = String(location.pathname || '/');
      var pNow = pthNow.replace(/^\/play(?=\/)/, '');
      var actKey = /^\/(fortune|tarot|brain|benefit)(\/|$)/.test(pNow) ? 'fortune' : (/^\/(ko|en|ja|zh|de|fr|es)\/?$/.test(pNow) || /^\/play(\/|$)/.test(pthNow) ? 'games' : (/^\/shop\//.test(pthNow) ? 'shop' : (/^\/store\//.test(pthNow) ? 'books' : 'games')));
      var a1 = el('a', { class: 'kptab' + (actKey === 'books' ? ' kptab--on' : ''), 'data-kptab': 'books', href: 'https://korenart.kr/store/' + s4 + '/' }, lb[0]);
      var a2 = el('a', { class: 'kptab' + (actKey === 'games' ? ' kptab--on' : ''), 'data-kptab': 'games', href: 'https://korenart.kr/play/' + lg + '/' }, lb[1]);
      var a3 = el('a', { class: 'kptab' + (actKey === 'fortune' ? ' kptab--on' : ''), 'data-kptab': 'fortune', href: 'https://korenart.kr/play/fortune/' + lg + '/' }, lb[2]);
      var a4 = el('a', { class: 'kptab' + (actKey === 'shop' ? ' kptab--on' : ''), 'data-kptab': 'shop', href: 'https://korenart.kr/shop/' + lg + '/' }, lb[3]);
      if (actKey === 'books') a1.setAttribute('aria-current', 'page');
      if (actKey === 'shop') a4.setAttribute('aria-current', 'page');
      nav.appendChild(a1); nav.appendChild(a2); nav.appendChild(a3); nav.appendChild(a4);
      var host = document.body;
      if (!host) return;
      var ref = (S.barEl && S.barEl.parentNode === host) ? S.barEl : host.firstChild;
      if (ref) host.insertBefore(nav, ref); else host.appendChild(nav);
    } catch (e) {}
  }

  /* ---------- top bar ---------- */
  function mountBar() {
    if (S.barEl && S.barEl.parentNode) return;
    var bar = el('div', { class: 'ksm-bar', 'data-ksm': 'bar', role: 'region' });
    var inner = el('div', { class: 'ksm-bar__in' });
    var btn = el('button', { type: 'button', class: 'ksm-bar__btn', 'data-ksm': 'bar-btn' });
    btn.addEventListener('click', function () { openModal(); });
    inner.appendChild(btn);
    var sbtn = el('button', { type: 'button', class: 'ksm-bar__btn ksm-bar__btn--start', 'data-ksm': 'start-btn' });
    sbtn.addEventListener('click', function () { openStart(); });
    inner.appendChild(sbtn);
    bar.appendChild(inner);
    document.body.insertBefore(bar, document.body.firstChild);
    S.barEl = bar;
    updateBar();
  }

  function updateBar() {
    if (!S.barEl) return;
    var btn = $('[data-ksm="bar-btn"]', S.barEl);
    if (!btn) return;
    var sub = isSubscribed(S.member);
    btn.textContent = sub ? S.t.bar_manage : S.t.bar_cta;
    btn.setAttribute('aria-label', sub ? S.t.manage_title : S.t.unsub_title);
    btn.setAttribute('aria-haspopup', 'dialog');
    btn.setAttribute('aria-expanded', S.modalEl && S.modalEl.parentNode ? 'true' : 'false');
    S.barEl.classList.toggle('ksm-bar--sub', sub);
    var sb = $('[data-ksm="start-btn"]', S.barEl);
    if (sb) { sb.textContent = S.t.bar_start; sb.setAttribute('aria-label', S.t.start_title); sb.setAttribute('aria-haspopup', 'dialog'); }
  }

  /* ---------- modal skeleton ---------- */
  function ensureModal() {
    if (S.modalEl && S.modalEl.parentNode) return;
    var ov = el('div', { class: 'ksm-overlay', 'data-ksm': 'overlay', hidden: 'hidden' });
    var dlg = el('div', { class: 'ksm-dialog', role: 'dialog', 'aria-modal': 'true', 'data-ksm': 'dialog' });
    var head = el('div', { class: 'ksm-dialog__head' });
    var title = el('h2', { class: 'ksm-dialog__title', id: 'ksm-title' });
    var x = el('button', { type: 'button', class: 'ksm-close', 'data-ksm': 'close', 'aria-label': 'close' }, '×');
    x.addEventListener('click', closeModal);
    head.appendChild(title); head.appendChild(x);
    var body = el('div', { class: 'ksm-body', 'data-ksm': 'body' });
    var foot = el('div', { class: 'ksm-foot', 'data-ksm': 'foot' });
    dlg.appendChild(head); dlg.appendChild(body); dlg.appendChild(foot);
    ov.appendChild(dlg);
    ov.addEventListener('click', function (ev) { if (ev.target === ov) closeModal(); });
    dlg.addEventListener('keydown', trapTab);
    document.body.appendChild(ov);
    S.modalEl = ov;
  }

  function trapTab(ev) {
    if (ev.key !== 'Tab') return;
    var focusables = S.modalEl.querySelectorAll('a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])');
    if (!focusables.length) return;
    var first = focusables[0], last = focusables[focusables.length - 1];
    if (ev.shiftKey && document.activeElement === first) { ev.preventDefault(); last.focus(); }
    else if (!ev.shiftKey && document.activeElement === last) { ev.preventDefault(); first.focus(); }
  }

  function openModal(forceView) {
    ensureModal();
    if (!S.modalEl.parentNode) {
      S.prevOverflow = document.documentElement.style.overflow;
      document.documentElement.style.overflow = 'hidden';
      document.body.appendChild(S.modalEl);
    }
    S.lastFocus = document.activeElement;
    S.modalEl.hidden = false;
    S.modalEl.classList.add('ksm-open');
    var fv = (typeof forceView === 'string' && forceView) ? forceView : '';
    S.view = fv || (isSubscribed(S.member) ? 'manage' : 'unsub');
    S.message = '';
    if (S.view === 'start') S.startSaved = '';
    render();
    var closeBtn = $('[data-ksm="close"]', S.modalEl);
    if (closeBtn) { try { closeBtn.focus(); } catch (e) {} }
    updateBar();
    try { document.dispatchEvent(new CustomEvent('ksm:open', { detail: { lang: S.lang, subscribed: isSubscribed(S.member) } })); } catch (e) {}
    if (S.token) refresh(false);
  }

  function closeModal() {
    if (!S.modalEl) return;
    if(S.modalEl.dataset.checkout){
      delete S.modalEl.dataset.checkout;
      S.modalEl.querySelector('[data-ksm="body"]').replaceChildren();syncPayment();
    }
    S.modalEl.hidden = true;
    S.modalEl.classList.remove('ksm-open');
    if (S.modalEl.parentNode) S.modalEl.parentNode.removeChild(S.modalEl);
    document.documentElement.style.overflow = S.prevOverflow || '';
    if (S.lastFocus && S.lastFocus.focus) { try { S.lastFocus.focus(); } catch (e) {} }
    updateBar();
    try { document.dispatchEvent(new CustomEvent('ksm:close')); } catch (e) {}
  }

  /* ---------- views ---------- */
  function setText(sel, key) {
    var n = $(sel, S.modalEl);
    if (n) n.textContent = S.t[key] || '';
  }

  function render() {
    if(S.modalEl && S.modalEl.dataset.checkout && isLoggedIn())return;
    if (!S.modalEl) return;
    var title = $('.ksm-dialog__title', S.modalEl);
    var body = $('[data-ksm="body"]', S.modalEl);
    var foot = $('[data-ksm="foot"]', S.modalEl);
    clear(body); clear(foot);
    S.modalEl.setAttribute('data-view', S.view);
    var dlgEl = $('.ksm-dialog', S.modalEl);
    if (dlgEl) { dlgEl.setAttribute('data-view', S.view); dlgEl.setAttribute('aria-labelledby', 'ksm-title'); }

    if (S.view === 'unsub') renderUnsub(title, body, foot);
    else if (S.view === 'buy') renderBuy(title, body, foot);
    else if (S.view === 'start') renderStart(title, body, foot);
    else if (S.view === 'manage') renderManage(title, body, foot);
    else if (S.view === 'retention') renderRetention(title, body, foot);
    else if (S.view === 'already') renderAlready(title, body, foot);
    else if (S.view === 'gift') renderGift(title, body, foot);
  }

  function kpCheckout(container,url,label){
    var dest=new URL(url,location.href);
    if(dest.protocol!=='https:'||dest.username||dest.password||dest.port)return false;
    var frame=document.createElement('iframe');
    if(!/^(?:buy[.]polar[.]sh|polar[.]sh|(?:[a-z0-9-]+[.])*pocketsflow[.]com)$/i.test(dest.hostname)){
      var message=document.createElement('p');message.className='ksm-note';message.setAttribute('role','status');
      message.textContent=label+' · '+dest.hostname;
      container.replaceChildren(message);message.scrollIntoView({block:'nearest'});
      setTimeout(function(){if(message.isConnected&&!message.closest('[hidden],dialog:not([open])'))location.assign(dest.href);},650);
      return true;
    }
    frame.setAttribute('allow','payment');frame.title=label||dest.hostname;
    frame.style.cssText='display:block;border:0;width:100%;height:min(68dvh,660px);background:white';frame.src=dest.href;
    frame.className='kp-payment-frame';container.replaceChildren(frame);
    frame.scrollIntoView({block:'nearest'});return frame;
  }
  var payWatch = null;
  function watchPayment(slug) {
    if (!isLoggedIn()) return;
    payWatch = {token:S.token, slug:slug, until:Date.now()+1800000, timer:0};
  }
  function syncPayment() {
    var job = payWatch;
    if (!job || document.hidden) return;
    clearTimeout(job.timer);
    var tries = 0;
    function check() {
      if (job !== payWatch || document.hidden || job.token !== lsGet(LS_TOKEN) || Date.now()>job.until) return;
      refresh(false).then(function(ok) {
        if(job !== payWatch || job.token !== lsGet(LS_TOKEN)) return;
        if(ok && (job.slug ? isOwnedSlug(job.slug) : isSubscribed(S.member))) {
          payWatch = null;
          if (S.modalEl && S.modalEl.parentNode) closeModal();
          document.dispatchEvent(new CustomEvent('km:member',{detail:{member:S.member,token:S.token}}));
          return;
        }
        if(++tries<4)job.timer=setTimeout(check,2500*tries);
      });
    }
    check();
  }
  window.addEventListener('focus',syncPayment);
  window.addEventListener('pageshow',syncPayment);
  document.addEventListener('visibilitychange',syncPayment);
  function payExternal(url,slug) {
    if (!/^https:\/\//i.test(url)) return false;
    if (!S.modalEl || !S.modalEl.isConnected)openModal();
    var body=S.modalEl.querySelector('[data-ksm="body"]');
    if (!body)return false;
    var frame=kpCheckout(body,url,slug?S.t.buy_single_cta:S.t.monthly_cta);
    if(!frame)return false;
    S.modalEl.dataset.checkout='1';
    clear(S.modalEl.querySelector('[data-ksm="foot"]'));
    watchPayment(slug);
    if(frame!==true)frame.addEventListener('load',syncPayment);
    return true;
  }
  function blockedBuy(url,slug) {
    var button = S.modalEl && S.modalEl.querySelector('[data-ksm="single-buy"]');
    if (!button || !/^https:\/\//i.test(url)) return;
    var link = linkBtn(url,S.t.buy_single_cta,true);
    link.dataset.singleSlug = slug;
    button.replaceWith(link);
    link.focus();
  }
  function linkBtn(href, label, primary) {
    if (!href) {
      /* 2026-12-28 그로블 철수 — 한국 결제창(PG) 심사 중: 빈 링크는 비활성 안내 버튼 */
      var hb = el('button', { type: 'button', class: 'ksm-btn ' + (primary ? 'ksm-btn--primary' : 'ksm-btn--ghost'), 'data-ksm': 'pg-hold', 'aria-disabled': 'true' });
      hb.disabled = true;
      hb.textContent = label + ' · 결제창 심사 준비 중';
      return hb;
    }
    var a = el('a', { class: 'ksm-btn ' + (primary ? 'ksm-btn--primary' : 'ksm-btn--ghost'), href: href, rel: 'noopener', 'data-ksm-link': primary ? 'primary' : 'secondary' });
    a.textContent = label;
    if (/^https:\/\//i.test(href) && new URL(href).origin !== location.origin) {
      a.addEventListener('click',function(e){
        if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        if ((href===monthlyUrl()||href===annualUrl())&&!isLoggedIn()) {
          e.preventDefault();S.pendingBuy={subscription:true,annual:href===annualUrl(),at:Date.now(),lang:S.lang};
          closeModal();
          var km=window.KorenartMember;
          if(km&&km.openSignup)km.openSignup({from:'buy-sub',lang:S.lang});
          else location.assign(S.cfg.memberUrl+'?lang='+encodeURIComponent(S.lang)+'&open=signup');
          return;
        }
        if (payExternal(a.href,a.dataset.singleSlug || '')) e.preventDefault();
        else watchPayment(a.dataset.singleSlug || '');
      });
    }
    return a;
  }
  function actionBtn(label, primary, onClick, attr) {
    var b = el('button', { type: 'button', class: 'ksm-btn ' + (primary ? 'ksm-btn--primary' : 'ksm-btn--ghost') });
    if (attr) for (var k in attr) if (Object.prototype.hasOwnProperty.call(attr, k)) b.setAttribute(k, attr[k]);
    b.textContent = label;
    b.addEventListener('click', onClick);
    return b;
  }

  /* KSM-ART-20261223 — 구독 모달 일러스트(텍스트 없는 7개 언어 공용) + 선택지별 혜택 불릿 */
  var SUB_IMG_BASE = '/store/assets/img/';
  function subArt(name, alt) {
    return el('img', {
      class: 'ksm-plan__art',
      src: SUB_IMG_BASE + name + '.webp',
      alt: alt || '',
      width: '480', height: '240',
      loading: 'lazy', decoding: 'async'
    });
  }
  function singleCoverSrc() {
    try {
      var p = String(location.pathname || '');
      if (!(pageSlug() || /\/store\/p\/[a-z]{2}\/[a-z0-9-]+\.html/i.test(p) || /\/read\/[a-z0-9-]+\//i.test(p))) return '';
      var m = document.querySelector('meta[property="og:image"]');
      if (m && m.content) return m.content;
    } catch (e) {}
    return '';
  }
  function singleArt() {
    var wrap = el('div', { class: 'ksm-plan__artwrap ksm-plan__artwrap--single' });
    var src = singleCoverSrc();
    if (src) {
      wrap.appendChild(el('img', { class: 'ksm-plan__art ksm-plan__art--cover', src: src, alt: '', width: '150', height: '240', loading: 'lazy', decoding: 'async' }));
    } else {
      wrap.appendChild(el('img', { class: 'ksm-plan__art ksm-plan__art--cover ksm-plan__art--fallback', src: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" rx="18" fill="#F4F6FC"/><path d="M22 36l36 9v50l-36-9z" fill="#10368B"/><path d="M98 36l-36 9v50l36-9z" fill="#EE990B"/><path d="M59 45v50" stroke="#FFFFFF" stroke-width="4"/></svg>'), alt: '', width: '120', height: '120' }));
    }
    return wrap;
  }
  function planBullets(prefix) {
    var ul = el('ul', { class: 'ksm-plan__feats' });
    for (var i = 1; i <= 6; i++) {
      var v = S.t[prefix + i];
      if (v) ul.appendChild(el('li', null, v));
    }
    return ul;
  }

  /* KSM-SUBTERMS-UI-START */
  /* 7개국 구독·환불 약관 접이식 안내 (구독 팝업 안 · 12px 회색) */
  function subTermsBlock() {
    var d = el('details', { class: 'ksm-terms', 'data-ksm': 'terms', style: 'margin:12px 0 0;padding-top:10px;border-top:1px solid #ECEAE2;text-align:left;font-size:12px;line-height:1.55;color:#6B6E63' });
    d.appendChild(el('summary', { style: 'cursor:pointer;font-weight:600;color:#6B6E63' }, S.t.terms_toggle || 'Terms'));
    var ul = el('ul', { style: 'margin:6px 0 0;padding-left:18px' });
    [S.t.terms_monthly, S.t.terms_annual, S.t.terms_refund_polar, S.t.terms_refund_groble, S.t.terms_cancel_where].forEach(function (x) {
      if (x) ul.appendChild(el('li', null, x));
    });
    d.appendChild(ul);
    return d;
  }
  /* KSM-SUBTERMS-UI-END */
  function renderUnsub(title, body, foot) {
    title.textContent = S.t.unsub_title;
    body.appendChild(el('p', { class: 'ksm-sub', 'data-ksm': 'unsub-sub' }, S.t.unsub_sub));
    var grid = el('div', { class: 'ksm-plans' });

    var cardM = el('div', { class: 'ksm-plan', 'data-ksm': 'plan-monthly' });
    cardM.appendChild(subArt('sub_monthly', S.t.buy_monthly_alt));
    cardM.appendChild(el('div', { class: 'ksm-plan__kicker' }, S.t.monthly_name));
    var priceM = el('div', { class: 'ksm-plan__price' });
    priceM.appendChild(el('span', { class: 'ksm-plan__num' }, S.t.monthly_price));
    priceM.appendChild(el('span', { class: 'ksm-plan__per' }, S.t.monthly_per));
    cardM.appendChild(priceM);
    cardM.appendChild(el('div', { class: 'ksm-plan__note' }, S.t.buy_monthly_note));
    cardM.appendChild(planBullets('buy_monthly_b'));
    cardM.appendChild(linkBtn(monthlyUrl(), S.t.monthly_cta, false));

    var cardA = el('div', { class: 'ksm-plan ksm-plan--annual', 'data-ksm': 'plan-annual' });
    cardA.appendChild(el('span', { class: 'ksm-plan__badge', 'data-ksm': 'badge' }, S.t.badge));
    cardA.appendChild(subArt('sub_annual', S.t.buy_annual_alt));
    cardA.appendChild(el('div', { class: 'ksm-plan__kicker' }, S.t.annual_name));
    var priceA = el('div', { class: 'ksm-plan__price' });
    priceA.appendChild(el('span', { class: 'ksm-plan__num' }, S.t.annual_price));
    priceA.appendChild(el('span', { class: 'ksm-plan__per' }, S.t.annual_per));
    cardA.appendChild(priceA);
    cardA.appendChild(el('div', { class: 'ksm-plan__note' }, S.t.annual_note));
    cardA.appendChild(planBullets('buy_annual_b'));
    cardA.appendChild(linkBtn(annualUrl(), S.t.annual_cta, true));

    grid.appendChild(cardM); grid.appendChild(cardA);
    body.appendChild(grid);

    var ul = el('ul', { class: 'ksm-feats' });
    [S.t.feat1, S.t.feat2, S.t.feat3].forEach(function (x) { ul.appendChild(el('li', null, x)); });
    body.appendChild(ul);

        body.appendChild(el('p', { class: 'ksm-conv', 'data-ksm': 'conv-note' }, S.t.conv_note));
    body.appendChild(el('p', { class: 'ksm-pay', 'data-ksm': 'pay' }, S.t.pay));
    body.appendChild(el('p', { class: 'ksm-small' }, S.t.secure));
    /* KSM-SUBTERMS-HOOK-START */
    try { body.appendChild(subTermsBlock()); } catch (e) {}
    /* KSM-SUBTERMS-HOOK-END */
    foot.appendChild(actionBtn(S.t.close, false, closeModal, { 'data-ksm': 'foot-close' }));
  }

  /* ---------- 3단 구매 선택 팝업 (① 단권 + ② 월 구독 + ③ 연 구독 30% 할인) ---------- */
  var LS_START = 'korenart_start_screen_v1';
  var CHECKOUT_CACHE = null, CHECKOUT_PROMISE = null;

  function startLang4(l) {
    var s = normalizeLang(l) || 'en';
    /* 2026-12-23 UX 감사 — de·fr·es 도 현지 스토어(/store/{de,fr,es}/)가 있어 en 으로 보내지 않는다 */
    return s;
  }
  function getStartScreen() { var v = lsGet(LS_START); return (v === 'play' || v === 'store') ? v : ''; }
  function setStartScreen(v) { if (v === 'play' || v === 'store') lsSet(LS_START, v); }
  function storeHomeUrl() { return '/store/' + startLang4(S.lang) + '/'; }
  function playHomeUrl() { return '/play/' + (normalizeLang(S.lang) || 'en') + '/'; }

  function pageSlug() {
    var p = String(location.pathname || '');
    var m = p.match(/\/read\/([a-z0-9-]+)\//i); if (m) return m[1];
    m = p.match(/\/store\/p\/(?:ko|en|ja|zh|de|fr|es)\/([a-z0-9-]+)\.html/i); if (m) return m[1];
    return '';
  }
  function pageLang() {
    var h = '';
    try { h = normalizeLang(document.documentElement && document.documentElement.getAttribute('lang')); } catch (e) {}
    if (h) return h;
    var m = String(location.pathname || '').match(/\/(?:store\/p|store)\/(ko|en|ja|zh|de|fr|es)(?:\/|\.|$)/i);
    if (m) return normalizeLang(m[1]);
    return normalizeLang(navigator.language || '') || 'en';
  }
  function domPrice() {
    try {
      var el = document.querySelector('.pd__price b');
      if (el && el.textContent && el.textContent.trim()) return el.textContent.trim();
    } catch (e) {}
    try {
      var blocks = document.querySelectorAll('script[type="application/ld+json"]');
      for (var i = 0; i < blocks.length; i++) {
        var d = null;
        try { d = JSON.parse(blocks[i].textContent || '{}'); } catch (e) { continue; }
        var o = d && d.offers;
        if (!o) continue;
        var arr = Object.prototype.toString.call(o) === '[object Array]' ? o : [o];
        for (var j = 0; j < arr.length; j++) {
          var pr = arr[j] && arr[j].price, cur = arr[j] && arr[j].priceCurrency;
          if (pr == null) continue;
          var n = Number(pr);
          if (cur === 'KRW') return '₩' + (isFinite(n) ? n.toLocaleString('ko-KR') : pr);
          if (cur === 'TWD') return 'NT$' + String(pr).replace(/\.00$/, '');
          if (cur === 'USD') return 'US$' + String(pr).replace(/\.00$/, '');
          if (cur === 'JPY') return '¥' + (isFinite(n) ? n.toLocaleString('ja-JP') : pr);
        }
      }
    } catch (e) {}
    return '';
  }
  function loadCheckoutJson() {
    if (CHECKOUT_CACHE) return Promise.resolve(CHECKOUT_CACHE);
    if (CHECKOUT_PROMISE) return CHECKOUT_PROMISE;
    try {
      /* Use only the checkout destinations registered in single-products.json. */
      CHECKOUT_PROMISE = fetch('/assets/data/single-products.json?v=20261228u2', { credentials: 'same-origin' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) { if (j) CHECKOUT_CACHE = j; return j; })
        .catch(function () { return null; });
    } catch (e) { CHECKOUT_PROMISE = Promise.resolve(null); }
    return CHECKOUT_PROMISE;
  }
  function fillBuyData() {
    if (!S.buy) return Promise.resolve();
    var req = ++S.buyReq;
    if (S.buy.urlChecked && S.buy.price) return Promise.resolve();
    return loadCheckoutJson().then(function (j) {
      if (req !== S.buyReq || !S.buy) return;
      var lang = S.buy.lang || pageLang();
      var slug = S.buy.slug || pageSlug();
      if (j && j.products && j.products[slug]) {
        var prod = j.products[slug][lang] || null;
        if (prod && prod.url) {
          S.buy.product = prod;
          S.buy.url = singleCheckoutUrl(prod, lang, slug);
          if (!S.buy.price && prod.price) S.buy.price = String(prod.price);
        }
      }
      if (!S.buy.price) S.buy.price = domPrice() || '';
      S.buy.urlChecked = true;
      if (S.modalEl && S.modalEl.parentNode && S.view === 'buy') render();
    });
  }

  /* 단권 구매 클릭 — 비로그인이면 먼저 이메일 등록/로그인 모달 → 로그인 후(km:member) 결제 링크 호출 */
  function singleBuyClick() {
    var b = S.buy;
    if (!b || !b.url) return;
    if (!isLoggedIn()) {
      S.pendingBuy = { slug: b.slug, lang: b.lang, url: b.url, product: b.product || null, at: Date.now() };
      closeModal();
      var km = window.KorenartMember;
      if (km && typeof km.openSignup === 'function') {
        km.openSignup({ slug: b.slug, bookTitle: b.title || '', lang: b.lang, from: 'buy-single' });
      } else {
        location.href = S.cfg.memberUrl + '?lang=' + encodeURIComponent(startLang4(b.lang)) + '&open=signup';
      }
      return;
    }
    if (!payExternal(b.url,b.slug)) blockedBuy(b.url,b.slug);
  }

  function continuePendingBuy() {
    var pend = S.pendingBuy;
    if (!pend) return;
    if (Date.now() - (pend.at || 0) > 15 * 60 * 1000) { S.pendingBuy = null; return; }
    if (!S.token || !S.member) return;
    S.pendingBuy = null;
    if(pend.subscription){if(!isSubscribed(S.member))payExternal(pend.annual?annualUrl():monthlyUrl(),'');return;}
    if (isOwnedSlug(pend.slug)) { try { applyOwnedPdpCta(); } catch (e) {} return; }
    var url = pend.product ? singleCheckoutUrl(pend.product, pend.lang, pend.slug) : pend.url;
    if (url && !payExternal(url,pend.slug)) openBuy({slug:pend.slug,lang:pend.lang,url:url});
  }

  function openBuy(opts) {
    opts = opts || {};
    var lang = normalizeLang(opts.lang) || pageLang() || S.lang;
    var buySlug = opts.slug || pageSlug();
    if (buySlug && isOwnedSlug(buySlug)) { try { location.href = readerUrl(buySlug); } catch (e) {} return; }
    if (lang !== S.lang) setLang(lang);
    ensureModal();
    if (!S.modalEl.parentNode) {
      S.prevOverflow = document.documentElement.style.overflow;
      document.documentElement.style.overflow = 'hidden';
      document.body.appendChild(S.modalEl);
    }
    S.lastFocus = document.activeElement;
    S.modalEl.hidden = false;
    S.modalEl.classList.add('ksm-open');
    S.buy = {
      slug: buySlug,
      lang: lang,
      price: opts.price || domPrice() || '',
      url: opts.url || '',
      product: null,
      urlChecked: !!opts.url,
      title: opts.title || ''
    };
    S.view = 'buy';
    S.message = '';
    render();
    var closeBtn = $('[data-ksm="close"]', S.modalEl);
    if (closeBtn) { try { closeBtn.focus(); } catch (e) {} }
    updateBar();
    try { document.dispatchEvent(new CustomEvent('ksm:open', { detail: { lang: S.lang, view: 'buy' } })); } catch (e) {}
    fillBuyData();
  }
  function openStart() { openModal('start'); }

  function renderBuy(title, body, foot) {
    title.textContent = S.t.buy_title;
    body.appendChild(el('p', { class: 'ksm-sub', 'data-ksm': 'buy-sub' }, S.t.buy_sub));
    /* 2026-12-22 — 7개국 공통 핵심 홍보 문구: 한 번 구매하면 개정 시 최신판 자동 무료 업데이트 */
    body.appendChild(el('div', { class: 'ksm-updates', 'data-ksm': 'buy-updates' }, S.t.buy_updates));
    var grid = el('div', { class: 'ksm-plans ksm-plans--buy' });
    var b = S.buy || {};
    var slug = b.slug || pageSlug();
    var owned = isOwnedSlug(slug);

    /* ① 이 책만 단권 구매 — 소장 완료면 '광고 없이 웹에서 바로 읽기' 로 전환 */
    var cardS = el('div', { class: 'ksm-plan ksm-plan--single', 'data-ksm': 'plan-single' });
    cardS.appendChild(singleArt());
    if (owned) {
      cardS.setAttribute('data-owned', '1');
      cardS.appendChild(el('div', { class: 'ksm-plan__kicker', 'data-ksm': 'single-owned' }, S.t.buy_owned_name));
      cardS.appendChild(el('div', { class: 'ksm-plan__note', 'data-ksm': 'single-owned-note' }, S.t.buy_owned_note));
      cardS.appendChild(el('a', { class: 'ksm-btn ksm-btn--primary', href: readerUrl(slug), 'data-ksm': 'buy-owned-read' }, S.t.buy_owned_cta));
      cardS.appendChild(el('a', { class: 'ksm-btn ksm-btn--ghost ksm-btn--sm', href: libraryUrl(), 'data-ksm': 'buy-owned-library' }, S.t.buy_owned_library));
    } else {
      cardS.appendChild(el('div', { class: 'ksm-plan__kicker' }, S.t.buy_single_name));
      var priceS = el('div', { class: 'ksm-plan__price' });
      priceS.appendChild(el('span', { class: 'ksm-plan__num', 'data-ksm': 'single-price' }, b.price || '…'));
      priceS.appendChild(el('span', { class: 'ksm-plan__per' }, S.t.buy_single_per));
      cardS.appendChild(priceS);
      cardS.appendChild(el('div', { class: 'ksm-plan__note' }, S.t.buy_single_note));
      if (b.url) {
        cardS.setAttribute('data-has-url', '1');
        cardS.appendChild(actionBtn(S.t.buy_single_cta, true, singleBuyClick, { 'data-ksm': 'single-buy' }));
        cardS.appendChild(el('div', { class: 'ksm-plan__note', 'data-ksm': 'single-login-hint' }, S.t.buy_single_login_hint || ''));
      } else if (b.urlChecked) {
        cardS.setAttribute('data-pending', '1');
        var pend = actionBtn(S.t.buy_single_pending, false, function () {}, { 'data-ksm': 'single-pending' });
        pend.disabled = true;
        cardS.appendChild(pend);
        cardS.appendChild(el('div', { class: 'ksm-plan__note ksm-plan__note--warn', 'data-ksm': 'single-pending-note' }, S.t.buy_single_pending_note));
        var fl = el('a', { class: 'ksm-btn ksm-btn--ghost ksm-btn--sm', href: libraryUrl(), 'data-ksm': 'single-free' });
        fl.textContent = S.t.buy_single_free_link;
        cardS.appendChild(fl);
      } else {
        var ld = actionBtn(S.t.loading, false, function () {}, { 'data-ksm': 'single-loading' });
        ld.disabled = true;
        cardS.appendChild(ld);
      }
    }
    cardS.appendChild(planBullets('buy_single_b'));

    /* ② 월 무광고 구독 */
    var cardM = el('div', { class: 'ksm-plan', 'data-ksm': 'plan-monthly' });
    cardM.appendChild(subArt('sub_monthly', S.t.buy_monthly_alt));
    cardM.appendChild(el('div', { class: 'ksm-plan__kicker' }, S.t.buy_monthly_name));
    var priceM = el('div', { class: 'ksm-plan__price' });
    priceM.appendChild(el('span', { class: 'ksm-plan__num' }, S.t.monthly_price));
    priceM.appendChild(el('span', { class: 'ksm-plan__per' }, S.t.monthly_per));
    cardM.appendChild(priceM);
    cardM.appendChild(el('div', { class: 'ksm-plan__note' }, S.t.buy_monthly_note));
    cardM.appendChild(planBullets('buy_monthly_b'));
    cardM.appendChild(linkBtn(monthlyUrl(), S.t.monthly_cta, false));

    /* ③ 연 무광고 구독 (30% 할인) */
    var cardA = el('div', { class: 'ksm-plan ksm-plan--annual', 'data-ksm': 'plan-annual' });
    cardA.appendChild(el('span', { class: 'ksm-plan__badge', 'data-ksm': 'badge' }, S.t.badge));
    cardA.appendChild(subArt('sub_annual', S.t.buy_annual_alt));
    cardA.appendChild(el('div', { class: 'ksm-plan__kicker' }, S.t.buy_annual_name));
    var priceA = el('div', { class: 'ksm-plan__price' });
    priceA.appendChild(el('span', { class: 'ksm-plan__num' }, S.t.annual_price));
    priceA.appendChild(el('span', { class: 'ksm-plan__per' }, S.t.annual_per));
    cardA.appendChild(priceA);
    cardA.appendChild(el('div', { class: 'ksm-plan__note' }, S.t.buy_annual_note));
    cardA.appendChild(planBullets('buy_annual_b'));
    cardA.appendChild(linkBtn(annualUrl(), S.t.annual_cta, true));

    grid.appendChild(cardS); grid.appendChild(cardM); grid.appendChild(cardA);
    body.appendChild(grid);

    var ul = el('ul', { class: 'ksm-feats' });
    [S.t.feat1, S.t.feat2, S.t.feat3].forEach(function (x) { ul.appendChild(el('li', null, x)); });
    body.appendChild(ul);
        body.appendChild(el('p', { class: 'ksm-conv', 'data-ksm': 'conv-note' }, S.t.conv_note));
    body.appendChild(el('p', { class: 'ksm-pay', 'data-ksm': 'pay' }, S.t.pay));
    body.appendChild(el('p', { class: 'ksm-small' }, S.t.secure));
    foot.appendChild(actionBtn(S.t.close, false, closeModal, { 'data-ksm': 'foot-close' }));
  }

  /* ---------- 앱 시작 화면 설정 (📚 책·웹툰 먼저 vs 🎮 게임·운세 먼저) ---------- */
  function renderStart(title, body, foot) {
    title.textContent = S.t.start_title;
    body.appendChild(el('p', { class: 'ksm-sub', 'data-ksm': 'start-sub' }, S.t.start_sub));
    var cur = getStartScreen() || 'store';
    var grid = el('div', { class: 'ksm-startopts' });
    [['store', S.t.start_store, S.t.start_store_sub, storeHomeUrl()],
     ['play', S.t.start_play, S.t.start_play_sub, playHomeUrl()]].forEach(function (o) {
      var on = cur === o[0];
      var card = el('div', { class: 'ksm-startopt' + (on ? ' ksm-startopt--on' : ''), 'data-ksm': 'start-' + o[0], 'data-choice': o[0], 'data-on': on ? '1' : '0' });
      card.appendChild(el('div', { class: 'ksm-startopt__t' }, o[1]));
      card.appendChild(el('div', { class: 'ksm-startopt__s' }, o[2]));
      if (on) card.appendChild(el('span', { class: 'ksm-startopt__now' }, S.t.start_current));
      var row = el('div', { class: 'ksm-startopt__row' });
      var pick = actionBtn(on ? S.t.start_current : S.t.start_set, !on, function () {
        setStartScreen(o[0]);
        S.startSaved = o[0];
        render();
      }, { 'data-ksm': 'start-pick-' + o[0] });
      if (on) pick.disabled = true;
      row.appendChild(pick);
      var now = el('a', { class: 'ksm-btn ksm-btn--ghost ksm-btn--sm', href: o[3], 'data-ksm': 'start-open-' + o[0] });
      now.textContent = S.t.start_open_now;
      row.appendChild(now);
      card.appendChild(row);
      grid.appendChild(card);
    });
    body.appendChild(grid);
    if (S.startSaved) body.appendChild(el('p', { class: 'ksm-msg ksm-msg--ok', 'data-ksm': 'start-saved', role: 'status' }, S.t.start_saved));
    body.appendChild(el('p', { class: 'ksm-small', 'data-ksm': 'start-note' }, S.t.start_note));
    foot.appendChild(actionBtn(S.t.close, false, closeModal, { 'data-ksm': 'foot-close' }));
  }

  function renderManage(title, body, foot) {
    title.textContent = S.t.manage_title;
    var m = S.member || {};
    var dl = el('dl', { class: 'ksm-dl', 'data-ksm': 'manage-info' });
    function row(label, value, attr) {
      var r = el('div', { class: 'ksm-dl__row' });
      r.appendChild(el('dt', null, label));
      r.appendChild(el('dd', attr || null, value));
      dl.appendChild(r);
    }
    row(S.t.plan_label, String(m.sub_plan || '-'), { 'data-ksm': 'plan' });
    row(S.t.status_label, statusLabel(m.sub_status, S.t), { 'data-ksm': 'status' });
    row(S.t.expires_label, formatDate(m.ad_free_until, S.lang), { 'data-ksm': 'expires' });
    row(S.t.source_label, sourceLabel(m.sub_source, S.t), { 'data-ksm': 'source' });
    body.appendChild(dl);

    /* PR #103S — owner_grant(운영자 부여 평생 구독): 결제 포털·해지 버튼 대신 평생 구독 안내만 표시 */
    var __owner = String(m.sub_source || '').toLowerCase() === 'owner_grant';
    if (__owner) {
      var __ownerTxt = {ko:'👑 구독 중 · 운영자 부여 평생 구독 — 평생 구독을 이용 중이에요. 결제·해지가 필요 없습니다.',en:'👑 Subscribed · Lifetime subscription granted by the operator — You have lifetime access; no payment or cancellation is needed.',ja:'👑 購読中 · 運営者が付与した生涯サブスク — 生涯サブスクを利用中です。お支払い・解約は不要です。',zh:'👑 訂閱中 · 營運者授予的終身訂閱 — 終身訂閱使用中，無需付款或取消。',de:'👑 Abonniert · Vom Betreiber vergebenes lebenslanges Abo — Lebenslanges Abo aktiv. Keine Zahlung oder Kündigung nötig.',fr:'👑 Abonné · Abonnement à vie accordé par l’opérateur — Abonnement à vie actif. Aucun paiement ni résiliation nécessaire.',es:'👑 Suscrito · Suscripción de por vida otorgada por el operador — Suscripción de por vida activa. No hace falta pago ni cancelación.'}[S.lang] || '👑 구독 중 · 운영자 부여 평생 구독';
      body.appendChild(el('div', { class: 'ksm-owner', 'data-ksm': 'owner-note', role: 'status', style: 'margin:10px 0 0;padding:11px 13px;border:1.5px solid #C9A227;border-radius:12px;background:#FFF9E6;color:#5B4400;font-weight:800;font-size:13.5px;line-height:1.5' }, __ownerTxt));
      if (S.message) body.appendChild(el('p', { class: 'ksm-msg ksm-msg--warn', 'data-ksm': 'msg' }, S.message));
    } else {
    var pk = portalKind();
    var actions = el('div', { class: 'ksm-actions' });
    actions.appendChild(linkBtn(portalUrl(), S.t.change_payment, false));
    if (pk === 'groble') body.appendChild(el('p', { class: 'ksm-small', 'data-ksm': 'groble-note' }, S.t.groble_note));
    body.appendChild(actions);

    if (S.message) body.appendChild(el('p', { class: 'ksm-msg ksm-msg--warn', 'data-ksm': 'msg' }, S.message));

    var gift = S.gift || {};
    var cancelWrap = el('div', { class: 'ksm-cancel' });
    cancelWrap.appendChild(actionBtn(S.t.cancel_btn, false, function () {
      if (!S.token) { S.message = S.t.gift_login_required; render(); return; }
      if (gift && gift.eligible === false && gift.reason) {
        if (gift.reason === 'already_granted_this_cycle' || gift.reason === 'too_soon') { S.view = 'already'; render(); return; }
        S.message = reasonText(gift.reason);
        render();
        return;
      }
      S.view = 'retention';
      render();
    }, { 'data-ksm': 'cancel' }));
    cancelWrap.appendChild(el('p', { class: 'ksm-small' }, S.t.feat2));
    body.appendChild(cancelWrap);
    }

    var startWrap = el('div', { class: 'ksm-actions', 'data-ksm': 'manage-start-wrap' });
    startWrap.appendChild(actionBtn(S.t.start_title, false, function () { S.view = 'start'; S.startSaved = ''; render(); }, { 'data-ksm': 'manage-start' }));
    body.appendChild(startWrap);

    /* KSM-SUBTERMS-HOOK-START */
    try { body.appendChild(subTermsBlock()); } catch (e) {}
    /* KSM-SUBTERMS-HOOK-END */
    foot.appendChild(actionBtn(S.t.close, false, closeModal, { 'data-ksm': 'foot-close' }));
  }

  function reasonText(code) {
    var map = {
      not_subscribed: 'reason_not_subscribed',
      already_canceled: 'reason_already_canceled',
      no_paid_history: 'reason_no_paid_history',
      already_granted_this_cycle: 'reason_already_granted',
      too_soon: 'reason_too_soon'
    };
    return S.t[map[code] || ''] || S.t.gift_error;
  }

  function renderRetention(title, body, foot) {
    title.textContent = S.t.manage_title;
    var box = el('div', { class: 'ksm-retention', 'data-ksm': 'retention' });
    box.appendChild(el('div', { class: 'ksm-retention__icon', 'aria-hidden': 'true' }, '🎁'));
    box.appendChild(el('h3', { class: 'ksm-retention__title', 'data-ksm': 'retention-title' }, S.t.retention_title));
    box.appendChild(el('p', { class: 'ksm-retention__body', 'data-ksm': 'retention-body' }, S.t.retention_body));
    body.appendChild(box);
    if (S.message) body.appendChild(el('p', { class: 'ksm-msg ksm-msg--warn', 'data-ksm': 'msg' }, S.message));

    foot.appendChild(actionBtn(S.t.retention_keep, false, function () { S.view = 'manage'; S.message = ''; render(); }, { 'data-ksm': 'keep' }));
    var acc = actionBtn(S.busy ? S.t.loading : S.t.retention_accept, true, doCancelWithGift, { 'data-ksm': 'accept' });
    if (S.busy) acc.disabled = true;
    foot.appendChild(acc);
  }

  function renderAlready(title, body, foot) {
    title.textContent = S.t.manage_title;
    var box = el('div', { class: 'ksm-retention', 'data-ksm': 'already' });
    box.appendChild(el('div', { class: 'ksm-retention__icon', 'aria-hidden': 'true' }, '🎁'));
    box.appendChild(el('h3', { class: 'ksm-retention__title' }, S.t.retention_already_title));
    box.appendChild(el('p', { class: 'ksm-retention__body' }, S.t.retention_already_body));
    if (S.gift && S.gift.reason) box.appendChild(el('p', { class: 'ksm-small' }, reasonText(S.gift.reason)));
    body.appendChild(box);
    foot.appendChild(actionBtn(S.t.retention_keep, false, function () { S.view = 'manage'; render(); }, { 'data-ksm': 'back' }));
    var lbl = portalKind() === 'groble' ? S.t.gift_finish_groble : S.t.gift_finish_polar;
    foot.appendChild(linkBtn(portalUrl(), lbl, true));
  }

  function renderGift(title, body, foot) {
    title.textContent = S.t.manage_title;
    var d = S.lastGift || {};
    var box = el('div', { class: 'ksm-retention ksm-retention--ok', 'data-ksm': 'gift' });
    box.appendChild(el('div', { class: 'ksm-retention__icon', 'aria-hidden': 'true' }, '✅'));
    box.appendChild(el('h3', { class: 'ksm-retention__title', 'data-ksm': 'gift-title' }, S.t.gift_title));
    var n = d.free_credits;
    box.appendChild(el('p', { class: 'ksm-retention__body', 'data-ksm': 'gift-body' }, String(S.t.gift_body || '').replace('{n}', String(n === undefined ? '-' : n))));
    if (d.mail_sent) box.appendChild(el('p', { class: 'ksm-small', 'data-ksm': 'gift-mail' }, S.t.gift_mail));
    body.appendChild(box);
    var pk = d.portal_kind || portalKind();
    var finishUrl = d.portal_url || portalUrl();
    var lbl = pk === 'groble' ? S.t.gift_finish_groble : S.t.gift_finish_polar;
    foot.appendChild(linkBtn(finishUrl, lbl, true));
    foot.appendChild(linkBtn(S.cfg.memberUrl, S.t.gift_use, false));
    foot.appendChild(actionBtn(S.t.gift_close, false, closeModal, { 'data-ksm': 'foot-close' }));
  }

  /* ---------- actions ---------- */
  function doCancelWithGift() {
    if (S.busy) return;
    if (!S.token) { S.message = S.t.gift_login_required; S.view = 'retention'; render(); return; }
    S.busy = true; S.message = ''; render();
    apiCall('cancel_with_gift').then(function (res) {
      S.busy = false;
      var d = (res && res.ok && res.data) ? res.data : null;
      if (!d) { S.message = S.t.gift_error; S.view = 'retention'; render(); return; }
      if (d.member) applyMember(d.member);
      if (d.cancel_gift) S.gift = d.cancel_gift;
      if (d.gift) S.gift = d.gift;
      if (d.granted) {
        S.lastGift = d;
        S.view = 'gift';
        updateBar();
        try { document.dispatchEvent(new CustomEvent('ksm:gift', { detail: { credits: d.credits_granted, free_credits: d.free_credits } })); } catch (e) {}
        render();
      } else {
        S.view = 'already';
        render();
      }
    }).catch(function () {
      S.busy = false; S.message = S.t.gift_error; S.view = 'retention'; render();
    });
  }

  function refresh(renderAfter) {
    if (!S.token) return Promise.resolve(false);
    return apiCall('me').then(function (res) {
      if (res && res.ok && res.data) {
        if (res.data.member) applyMember(res.data.member);
        if (res.data.cancel_gift) S.gift = res.data.cancel_gift;
        updateBar();
        try { applyOwnedPdpCta(); } catch (e) {}
        if (renderAfter !== false && S.modalEl && S.modalEl.parentNode) render();
        return true;
      }
      return false;
    }).catch(function () { return false; });
  }

  /* ---------- init ---------- */
  function init(opts) {
    if (S.inited) { if (opts && opts.lang) setLang(opts.lang); return window.KORENART_SUB_MODAL; }
    var cfg = {};
    for (var k in DEFAULTS) if (Object.prototype.hasOwnProperty.call(DEFAULTS, k)) cfg[k] = DEFAULTS[k];
    var src = window.KORENART_SUB_MODAL_OPTIONS || {};
    for (var k2 in src) if (Object.prototype.hasOwnProperty.call(src, k2)) cfg[k2] = src[k2];
    if (opts) for (var k3 in opts) if (Object.prototype.hasOwnProperty.call(opts, k3)) cfg[k3] = opts[k3];
    S.cfg = cfg;
    S.lang = detectLang(cfg);
    S.t = (I18N_DATA.locales && I18N_DATA.locales[S.lang]) || I18N_DATA.locales.en;
    S.token = lsGet(LS_TOKEN) || '';
    S.member = readCachedMember();
    S.inited = true;
    try { applyOwnedPdpCta(); } catch (e) {}

    if (cfg.autoMount !== false) {
      /* 2026-12-22 — 통합 마스터 프레임이 구독 바·3탭을 대신 그린다. 책 리더(/read/) 본문 화면에서도 마운트하지 않는다. */
      var __skipMpf = document.documentElement.classList.contains('mpf-pending') || !!document.querySelector('script[src*="/master-frame.mf5.js"]') || /^\/read(\/|$)/.test(String(location.pathname || '')) || !!window.KORENART_MASTER_FRAME;
      if (!__skipMpf) {
        if (document.body) { mountBar(); mountPlatformTabs(); }
        else document.addEventListener('DOMContentLoaded', function () { mountBar(); mountPlatformTabs(); });
      }
    }
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && S.modalEl && S.modalEl.parentNode) closeModal();
    });
    window.addEventListener('storage', function (ev) {
      if (ev.key === LS_MEMBER || ev.key === LS_TOKEN) {
        S.member = readCachedMember();
        S.token = lsGet(LS_TOKEN) || '';
        updateBar();
        try { applyOwnedPdpCta(); } catch (e) {}
        if (S.modalEl && S.modalEl.parentNode && S.view === 'buy') render();
      }
    });
    /* 2026-12-22 — member.js 로그인/로그아웃(km:member) 즉시 반영 + 단권 구매 대기 중이면 결제 링크 호출 */
    document.addEventListener('km:member', function () {
      try {
        var st = (window.KorenartMember && typeof window.KorenartMember.getState === 'function') ? window.KorenartMember.getState() : null;
    if (st && st.token && st.token === lsGet(LS_TOKEN)) {
          S.token = st.token || '';
          if (st.member) S.member = st.member;
          else if (!st.token) S.member = null;
          else S.member = readCachedMember();
        } else {
          S.token = lsGet(LS_TOKEN) || '';
      S.member = S.token ? readCachedMember() : null;
        }
        updateBar();
        applyOwnedPdpCta();
        if (S.modalEl && S.modalEl.parentNode && S.view !== 'buy') render();
        if (S.token && S.member && S.pendingBuy) {
          refresh(false).then(function () { continuePendingBuy(); });
        }
      } catch (e) {}
    });
    window.addEventListener('pageshow', function () { try { applyOwnedPdpCta(); } catch (e) {} });
    if (S.token) refresh(S.modalEl && S.modalEl.parentNode).then(function () { try { continuePendingBuy(); } catch (e) {} });
    try { document.dispatchEvent(new CustomEvent('ksm:ready', { detail: { lang: S.lang } })); } catch (e) {}
    return window.KORENART_SUB_MODAL;
  }

  function setLang(lang) {
    var l = normalizeLang(lang) || S.lang;
    S.lang = l;
    S.t = (I18N_DATA.locales && I18N_DATA.locales[l]) || I18N_DATA.locales.en;
    if (document.documentElement) document.documentElement.setAttribute('data-ksm-lang', l);
    updateBar();
    try { applyOwnedPdpCta(); } catch (e) {}
    if (S.modalEl && S.modalEl.parentNode) render();
  }

  function setMember(m) { applyMember(m); updateBar(); if (S.modalEl && S.modalEl.parentNode) render(); }

  window.KORENART_SUB_MODAL = {
    version: '2026-12-22c',
    locales: LOCALES,
    init: init,
    open: openModal,
    openBuy: openBuy,
    openStart: openStart,
    close: closeModal,
    getStartScreen: getStartScreen,
    setStartScreen: setStartScreen,
    refresh: function () { return refresh(true); },
    setLang: setLang,
    setMember: setMember,
    setToken: function (tok) { S.token = String(tok || ''); lsSet(LS_TOKEN, S.token); return refresh(true); },
    cancelWithGift: doCancelWithGift,
    getState: function () {
      return { lang: S.lang, view: S.view, token: !!S.token, subscribed: isSubscribed(S.member), member: S.member, owned_slugs: (S.member && S.member.owned_slugs) || [], gift: S.gift, lastGift: S.lastGift, busy: S.busy, pendingBuy: S.pendingBuy };
    },
    isOwned: isOwnedSlug,
    applyOwnedPdpCta: applyOwnedPdpCta,
    t: function (key) { return S.t ? S.t[key] : ''; },
    i18n: I18N_DATA
  };

  /* ---------- 구매하기(광고 없음) 버튼 → 3단 선택 팝업 (PDP 히어로 · 리더 잠금 창) ---------- */
  document.addEventListener('click', function (ev) {
    if (ev.defaultPrevented) return;
    if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || ev.button === 1) return;
    var t = ev.target;
    var a = (t && t.closest) ? t.closest('a.pdp-hero__cta--sub, #mz-gate-sub-link, .mz-gate__buy') : null;
    if (!a) return;
    ev.preventDefault();
    try {
      var gate = a.closest ? a.closest('#mz-gate') : null;
      if (gate) { var gx = gate.querySelector('.mz-gate__x'); if (gx) gx.click(); }
    } catch (e) {}
    openBuy({ lang: pageLang() });
  }, true);

  /* ---------- 2026-12-23 #63598/#63614 — 어떤 구독 버튼/링크를 눌러도 같은 구독 팝업(월/연 + 일러스트·혜택)이 뜬다 ----------
     · 분류 더보기 '구독' 칩(a.mtab[data-cat-link=passes]) · 국내 PG/Polar 구독 결제 링크 · GAMEOK 광고 없는 구독 버튼(.adfree__btn)
     · 팝업(.ksm-overlay) 안의 결제 버튼은 그대로 결제되도록 건드리지 않는다. */
  /* 2026-12-23 — /read/ 상단 '상품 안내 · 정가 → 특가' 링크 → 3단 구매/구독 팝업 바로 열기 (PDP 우회 없이) */
  document.addEventListener('click', function (ev) {
    if (ev.defaultPrevented) return;
    if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || ev.button === 1) return;
    var t = ev.target;
    if (!t || !t.closest) return;
    var a = t.closest('.pagetop a[href*="/store/p/"], a[href*="/store/p/"]');
    if (!a) return;
    if (!/\/read\//.test(location.pathname || '')) return;
    if (!a.closest('.pagetop')) {
      /* 2026-12-23 — 구형 리더(.pagetop 없음): 이 책의 상품/완결판 링크도 PDP 이동 대신 3단 구매·구독 모달로 */
      var _h = a.getAttribute('href') || '';
      var _m = _h.match(/\/store\/p\/[a-z]{2}\/([a-z0-9-]+)\.html/);
      var _p = String(location.pathname || '').match(/^\/read\/([a-z0-9-]+)\//);
      if (!_m || !_p) return;
      var _ts = _m[1], _rs = _p[1];
      var _nm = function (x) { return String(x).replace(/^cert-/, ''); };
      if (!(_ts === _rs || _nm(_ts) === _nm(_rs) || _ts.indexOf(_rs) >= 0 || _rs.indexOf(_ts) >= 0)) return;
    }
    ev.preventDefault();
    ev.stopPropagation();
    openBuy({ lang: pageLang() || S.lang });
  }, true);
  var KSM_SUB_SEL = 'a.mtab[data-cat-link="passes"], a[href*="#passes"], a[data-kn-subscribe], a[href*="buy.polar.sh/"], .adfree__btn, [data-km-sub-open]';
  document.addEventListener('click', function (ev) {
    if (ev.defaultPrevented) return;
    if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || ev.button === 1) return;
    var t = ev.target;
    if (!t || !t.closest) return;
    if (t.closest('.ksm-overlay, .ksm-dialog, [data-ksm]')) return;
    // The snack dialog validates its own one-time Korean PG / Polar checkout.
    if (t.closest('#kp-snacks .kp-checkout a[data-snack-action="checkout"]')) return;
    var vendor = t.closest('a[href]');
    if (vendor && /^https:\/\/(?:[a-z0-9-]+\.)*(?:pocketsflow\.com|gumroad\.com|whop\.com|creem\.io)\//i.test(vendor.href)) {
      vendor.target = '_blank';
      vendor.relList.add('noopener');
      return;
    }
    var a = t.closest(KSM_SUB_SEL);
    if (!a) return;
    ev.preventDefault();
    ev.stopPropagation();
    openModal();
  }, true);
  function wireSubscribeTriggers() {
    try {
      var bs = document.querySelectorAll('.adfree__btn[disabled]');
      var LBL = { ko: '✨ 광고 없이 전체 구독', en: '✨ Go Ad-Free · All Access', ja: '✨ 広告なしで全部見る', zh: '✨ 免廣告看全部', de: '✨ Werbefrei · Alles lesen', fr: '✨ Sans pub · tout lire', es: '✨ Sin anuncios · todo incluido' };
      for (var i = 0; i < bs.length; i++) {
        var b = bs[i];
        b.removeAttribute('disabled');
        b.setAttribute('aria-disabled', 'false');
        b.setAttribute('data-ksm-sub', '1');
        try { var _lg = (S.inited && S.lang) ? S.lang : (typeof detectLang === 'function' ? detectLang(S.cfg || {}) : (S.lang || 'en')); b.textContent = LBL[_lg] || LBL.en; b.style.opacity = '1'; b.style.cursor = 'pointer'; } catch (e1) {}
      }
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wireSubscribeTriggers);
  else wireSubscribeTriggers();
  try { window.addEventListener('load', wireSubscribeTriggers); } catch (e) {}

  /* ---------- 상세 페이지(PDP) 표지 아래 미리보기 썸네일 → 표지 자리에 크게 전환(갤러리) ----------
     원인: .pdone__thumb 는 정적 <div>+<img> 뿐이고 클릭 핸들러/링크가 전혀 없어 눌러도 아무 반응이 없었다. */
  function pdpThumbSetup() {
    try {
      var thumbs = document.querySelectorAll('.pdone__media .pdone__thumb');
      for (var i = 0; i < thumbs.length; i++) {
        var t = thumbs[i];
        if (t.getAttribute('data-kp-thumb') === '1') continue;
        t.setAttribute('data-kp-thumb', '1');
        t.setAttribute('role', 'button');
        t.setAttribute('tabindex', '0');
        var im = t.querySelector('img');
        t.setAttribute('aria-label', (im && im.alt) || (S.lang === 'ja' ? 'ページのプレビューを表示' : S.lang === 'zh' ? '檢視內頁預覽' : S.lang === 'en' ? 'Preview inside pages' : '속지 미리보기'));
      }
    } catch (e) {}
  }
  function pdpThumbActivate(th) {
    var media = th && th.parentNode;
    if (!media) return;
    var main = null, kids = media.children;
    for (var i = 0; i < kids.length; i++) { if (kids[i].tagName === 'IMG') { main = kids[i]; break; } }
    if (!main) return;
    if (!main.getAttribute('data-kp-cover')) main.setAttribute('data-kp-cover', main.getAttribute('src') || '');
    var img = th.querySelector('img');
    if (!img) return;
    var active = th.classList.contains('is-active');
    var prev = document.querySelectorAll('.pdone__media .pdone__thumb.is-active');
    for (var j = 0; j < prev.length; j++) prev[j].classList.remove('is-active');
    if (active) {
      main.setAttribute('src', main.getAttribute('data-kp-cover'));
    } else {
      main.setAttribute('src', img.getAttribute('src'));
      th.classList.add('is-active');
    }
  }
  document.addEventListener('click', function (ev) {
    var tgt = ev.target;
    var th = (tgt && tgt.closest) ? tgt.closest('.pdone__media .pdone__thumb') : null;
    if (th) { ev.preventDefault(); pdpThumbActivate(th); return; }
    if (tgt && tgt.tagName === 'IMG' && tgt.getAttribute('data-kp-cover')) {
      var media = tgt.parentNode;
      if (media && media.classList && media.classList.contains('pdone__media')) {
        var act = media.querySelector('.pdone__thumb.is-active');
        if (act) act.classList.remove('is-active');
        tgt.setAttribute('src', tgt.getAttribute('data-kp-cover'));
      }
    }
  }, false);
  document.addEventListener('keydown', function (ev) {
    if (ev.key !== 'Enter' && ev.key !== ' ') return;
    var th = ev.target && ev.target.closest ? ev.target.closest('.pdone__media .pdone__thumb') : null;
    if (th) { ev.preventDefault(); pdpThumbActivate(th); }
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', pdpThumbSetup);
  else pdpThumbSetup();

  /* ============================================================
     korenart.kr PWA — 앱 문맥 판별(standalone · ?app=1) · /play/ 링크 ?app=1 부착 ·
     앱 내부 설치 유도 숨김 · 서비스워커 등록 · 뒤로가기 종료 확인 가드 (7개국)
     ============================================================ */
  (function () {
    'use strict';
    var K_FROMAPP = 'korenart_from_app_v1';
    function mqStandalone() {
      try {
        var mq = window.matchMedia;
        if (!mq) return false;
        if (mq('(display-mode: standalone)').matches) return true;
        if (mq('(display-mode: fullscreen)').matches) return true;
        if (mq('(display-mode: minimal-ui)').matches) return true;
        if (mq('(display-mode: window-controls-overlay)').matches) return true;
      } catch (e) {}
      try { if (navigator.standalone === true) return true; } catch (e) {}
      return false;
    }
    function fromAppUrl() {
      try {
        if (/(?:[?&])(?:app=1|fromapp=1|appmode=1)(?:&|$)/.test(location.search || '')) return true;
        if (/(?:^|#|&)app=1(?:&|$)/.test(location.hash || '')) return true;
      } catch (e) {}
      return false;
    }
    var standalone = mqStandalone();
    var inApp = standalone || fromAppUrl();
    if (fromAppUrl()) { try { sessionStorage.setItem(K_FROMAPP, '1'); } catch (e) {} }
    try { if (sessionStorage.getItem(K_FROMAPP) === '1') inApp = true; } catch (e) {}
    try { if (document.documentElement.getAttribute('data-app-mode') === 'store' || window.GAMEOK_APP_MODE === true) inApp = true; } catch (e) {}
    /* 뒤로가기 종료 가드는 '진짜 설치 앱(standalone 등)' 또는 명시적 앱 모드에서만 동작한다.
       일반 브라우저 탭(?app=1 링크 · 세션 플래그)에서는 절대 히스토리를 건드리지 않는다. */
    var appModeAttr = false;
    try { appModeAttr = (document.documentElement.getAttribute('data-app-mode') === 'store') || window.GAMEOK_APP_MODE === true; } catch (e) {}
    var guardActive = standalone || appModeAttr;

    /* 앱 안에서 /play/·gameok.net 으로 넘어갈 때 ?app=1 자동 부착 → 그쪽 설치 배너 100% 숨김 */
    function addAppParam(a) {
      if (!inApp) return;
      var href = a.getAttribute('href') || '';
      if (!href || /^(javascript:|mailto:|tel:|#)/i.test(href)) return;
      var u;
      try { u = new URL(href, location.href); } catch (e) { return; }
      if (u.protocol !== 'https:' && u.protocol !== 'http:') return;
      var same = (u.hostname === location.hostname);
      if (same) { if (!/^\/play(\/|$)/.test(u.pathname)) return; }
      else if (!/(^|\.)(korenart\.kr|gameok\.net)$/i.test(u.hostname)) return;
      if (/(?:[?&])(?:app=1|fromapp=1)(?:&|$)/.test(u.search)) return;
      u.search = (u.search ? u.search + '&' : '?') + 'app=1';
      a.setAttribute('href', same ? (u.pathname + u.search + u.hash) : u.href);
    }
    function markAppLinks() {
      if (!inApp) return;
      try {
        var links = document.querySelectorAll('a[href]');
        for (var i = 0; i < links.length; i++) addAppParam(links[i]);
      } catch (e) {}
    }

    if (inApp) {
      try { document.documentElement.setAttribute('data-kp-app', standalone ? 'standalone' : 'app'); } catch (e) {}
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', markAppLinks);
      else markAppLinks();
      document.addEventListener('click', function (ev) {
        var a = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null;
        if (a) addAppParam(a);
      }, true);
      try {
        var hst = document.createElement('style');
        hst.id = 'kp-app-hide-install';
        hst.textContent = '[data-kp-install],[data-install-banner],.kp-install,.kp-install-banner,.kp-install-modal{display:none!important}';
        (document.head || document.documentElement).appendChild(hst);
      } catch (e) {}
    }

    /* 서비스워커 — korenart.kr scope '/' (/play/ 는 자체 sw.js 사용) */
    try {
      if ('serviceWorker' in navigator) {
        var pth = String(location.pathname || '');
        if (!/^\/play(\/|$)/.test(pth)) {
          navigator.serviceWorker.register('/sw.js?v=20261225w6', { scope: '/', updateViaCache: 'none' }).then(function (reg) {
            try { reg.update().catch(function () { /* A cached page can remain available while offline. */ }); } catch (e) {}
          }).catch(function () {});
        }
      }
    } catch (e) {}

    window.KorenartPWA = { standalone: standalone, inApp: inApp, appModeAttr: appModeAttr, guardActive: guardActive, markAppLinks: markAppLinks };

    /* ---------- 뒤로가기 스크롤 위치 보존 (모든 브라우저) ----------
       상단 광고 슬롯이 로드 뒤 접히거나 커지면서 높이가 수백 px 바뀌면,
       브라우저 기본 스크롤 복원(offset 기준)이 엉뚱한 위치(예: 9급 공무원 카드)로 튄다.
       → history.scrollRestoration='manual' 로 두고, 화면에 보이던 '요소(앵커)' 기준으로
         레이아웃이 안정될 때까지 같은 위치를 다시 맞춘다. 사용자가 스크롤하면 즉시 중단. */
    (function () {
      'use strict';
      var SS_KEY = 'korenart_scroll_v1';
      var MAX_AGE = 30 * 60 * 1000;
      function skey() {
        try {
          var path = location.pathname || '/';
          var q = String(location.search || '').replace(/^\?/, '').split('&').filter(function (kv) {
            if (!kv) return false;
            var k = kv.split('=')[0];
            return !/^(app|fromapp|appmode|cb|utm_source|utm_medium|utm_campaign|utm_term|utm_content)$/.test(k);
          }).sort();
          var h = location.hash || '';
          if (h && h.charAt(1) === '/') h = ''; /* 구 해시 라우팅(#/p/..)은 해시를 키에 넣지 않는다 */
          return path + (q.length ? '?' + q.join('&') : '') + h;
        } catch (e) { return (location.pathname || '/') + (location.search || ''); }
      }
      function readAll() { try { var o = JSON.parse(sessionStorage.getItem(SS_KEY) || '{}'); return (o && typeof o === 'object') ? o : {}; } catch (e) { return {}; } }
      function writeAll(o) { try { sessionStorage.setItem(SS_KEY, JSON.stringify(o)); } catch (e) {} }
      function escId(s) { try { return (window.CSS && CSS.escape) ? CSS.escape(s) : String(s).replace(/([^\w-])/g, '\\$1'); } catch (e) { return String(s); } }
      function isStableEl(el) {
        try {
          if (!el || el.nodeType !== 1) return false;
          var tag = el.tagName;
          if (tag === 'HTML' || tag === 'BODY' || tag === 'MAIN' || tag === 'A' && !el.getAttribute('href')) return false;
          if (el.closest && el.closest('.topbar, header, nav, footer, .kptabs, .ksm-bar, .subbar, .mz-top, .mz-progress, #kp-exit-guard, .ksm-overlay, [role="dialog"], script, style')) return false;
          return true;
        } catch (e) { return false; }
      }
      function cssPath(el) {
        try {
          if (!el || el.nodeType !== 1) return null;
          if (el.id) return '#' + escId(el.id);
          var parts = [], n = el;
          while (n && n.nodeType === 1 && n !== document.body && parts.length < 6) {
            if (n.id) { parts.unshift('#' + escId(n.id)); break; }
            var tag = n.tagName.toLowerCase();
            var idx = 1, sib = n.previousElementSibling;
            while (sib) { if (sib.tagName === n.tagName) idx++; sib = sib.previousElementSibling; }
            parts.unshift(tag + ':nth-of-type(' + idx + ')');
            n = n.parentElement;
          }
          return parts.length ? parts.join(' > ') : null;
        } catch (e) { return null; }
      }
      function pickAnchor() {
        try {
          var w = window.innerWidth || 390, h = window.innerHeight || 700;
          var xs = [Math.round(w / 2), Math.round(w * 0.28), Math.round(w * 0.72)];
          var ys = [Math.round(h * 0.3), Math.round(h * 0.45), Math.round(h * 0.62)];
          var fallback = null;
          for (var yi = 0; yi < ys.length; yi++) {
            for (var xi = 0; xi < xs.length; xi++) {
              var els = document.elementsFromPoint(xs[xi], ys[yi]) || [];
              for (var i = 0; i < els.length; i++) {
                var e = els[i];
                if (!isStableEl(e)) continue;
                var r = e.getBoundingClientRect();
                if (r.height < 8) continue;
                var sel = cssPath(e);
                if (!sel) continue;
                var cand = { sel: sel, dy: Math.round(r.top * 10) / 10, hh: r.height };
                /* 큰 컨테이너보다 화면에 걸린 작은 요소(카드·문단 등)를 먼저 앵커로 */
                if (r.height <= h * 1.6 && r.top > -h && r.top < h * 1.5) return { sel: cand.sel, dy: cand.dy };
                if (!fallback) fallback = { sel: cand.sel, dy: cand.dy };
              }
            }
          }
          if (fallback) return { sel: fallback.sel, dy: fallback.dy };
        } catch (e) {}
        return null;
      }
      function save() {
        try {
          var all = readAll(), now = Date.now();
          for (var k in all) { if (all[k] && (now - (all[k].t || 0) > MAX_AGE)) delete all[k]; }
          all[skey()] = { y: Math.round(window.pageYOffset || window.scrollY || 0), a: pickAnchor(), t: now };
          writeAll(all);
        } catch (e) {}
      }
      var navType = 'navigate';
      try { var ne = performance.getEntriesByType && performance.getEntriesByType('navigation'); navType = (ne && ne[0] && ne[0].type) || 'navigate'; } catch (e) {}
      var restoring = false, stopped = false, timerIds = [], cur = null, ro = null;
      function stop() {
        restoring = false; stopped = true;
        for (var i = 0; i < timerIds.length; i++) { try { clearTimeout(timerIds[i]); } catch (e) {} }
        timerIds = [];
        try { if (ro) { ro.disconnect(); ro = null; } } catch (e) {}
      }
      function targetY() {
        if (!cur) return null;
        var el = null;
        if (cur.a && cur.a.sel) { try { el = document.querySelector(cur.a.sel); } catch (e) { el = null; } }
        if (el) {
          var r = el.getBoundingClientRect();
          if (r.height > 0 || r.width > 0) return Math.round(r.top + (window.pageYOffset || window.scrollY || 0) - (cur.a.dy || 0));
        }
        return (typeof cur.y === 'number') ? cur.y : null;
      }
      function apply() {
        if (stopped) return;
        try {
          var ty = targetY();
          if (ty == null) return;
          var maxY = Math.max(0, (document.documentElement.scrollHeight || 0) - window.innerHeight);
          if (ty > maxY) ty = maxY;
          if (ty < 0) ty = 0;
          var y = window.pageYOffset || window.scrollY || 0;
          if (Math.abs(y - ty) > 2) {
            try { window.scrollTo({ top: ty, left: 0, behavior: 'instant' }); } catch (e) { window.scrollTo(0, ty); }
          }
        } catch (e) {}
      }
      function startRestore() {
        try {
          cur = readAll()[skey()];
          if (!cur || typeof cur.y !== 'number') return;
          if (Date.now() - (cur.t || 0) > MAX_AGE) return;
          var h = location.hash || '';
          if (h && h.length > 1 && h.charAt(1) !== '/') {
            var hid = ''; try { hid = decodeURIComponent(h.slice(1)); } catch (e) {}
            if (hid && document.getElementById(hid)) return; /* 해시 앵커는 기존 해시 처리를 따른다 */
          }
          restoring = true; stopped = false;
          apply();
          var delays = [0, 60, 150, 300, 500, 800, 1200, 1700, 2300, 3000, 3800, 4700, 5600];
          for (var i = 0; i < delays.length; i++) {
            (function (d) { timerIds.push(setTimeout(function () { apply(); if (d >= 5600) stop(); }, d)); })(delays[i]);
          }
          try {
            if (window.ResizeObserver) {
              ro = new ResizeObserver(function () { if (!stopped && restoring) apply(); });
              ro.observe(document.documentElement);
              if (document.body) ro.observe(document.body);
            }
          } catch (e) {}
        } catch (e) {}
      }
      var st = null;
      function onScroll() {
        if (restoring && !stopped) return; /* 내 scrollTo 가 만든 스크롤은 저장하지 않는다 */
        if (st) return;
        st = setTimeout(function () { st = null; save(); }, 120);
      }
      try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; } catch (e) {}
      window.addEventListener('scroll', onScroll, { passive: true });
      /* 같은 문서 안 히스토리 이동(해시 앵커 뒤로가기 등)도 저장된 위치로 되돌린다 */
      window.addEventListener('popstate', function () {
        var rec = null;
        try { rec = readAll()[skey()]; } catch (e) { return; }
        if (!rec || typeof rec.y !== 'number' || Date.now() - (rec.t || 0) > MAX_AGE) return;
        cur = rec;
        restoring = true; stopped = false;
        apply();
        timerIds.push(setTimeout(function () { apply(); stop(); }, 80));
        timerIds.push(setTimeout(function () { apply(); stop(); }, 220));
      });
      window.addEventListener('pagehide', function () { try { save(); } catch (e) {} });
      document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') save(); });
      try {
        ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (ev) {
          window.addEventListener(ev, function () { if (restoring && !stopped) stop(); }, { passive: true, capture: true });
        });
      } catch (e) {}
      window.addEventListener('pageshow', function (ev) {
        var persisted = !!(ev && ev.persisted);
        if (persisted) {
          /* bfcache 복귀: DOM 이 그대로라 위치도 유지되지만, 광고 높이가 바뀐 경우를 대비해 앵커로 한 번 맞춘다 */
          try { cur = readAll()[skey()]; } catch (e) { return; }
          if (!cur) return;
          restoring = true; stopped = false;
          apply();
          timerIds.push(setTimeout(function () { apply(); stop(); }, 80));
          timerIds.push(setTimeout(function () { apply(); stop(); }, 300));
          return;
        }
        if (navType === 'back_forward' || navType === 'reload') startRestore();
      });
      if (navType === 'back_forward' || navType === 'reload') {
        if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startRestore);
        else startRestore();
      }
      window.__korenartScrollKeeper = { save: save, restore: startRestore, key: skey };
    })();

    /* ---------- 뒤로가기 종료 확인 가드 (설치 앱 문맥 전용) ---------- */
    if (!guardActive) return;
    var TXT = {
      ko: { title: '앱을 종료하시겠습니까?', cancel: '취소', exit: '종료' },
      en: { title: 'Exit the app?', cancel: 'Cancel', exit: 'Exit' },
      ja: { title: 'アプリを終了しますか？', cancel: 'キャンセル', exit: '終了' },
      zh: { title: '確定要退出應用程式嗎？', cancel: '取消', exit: '退出' },
      de: { title: 'App beenden?', cancel: 'Abbrechen', exit: 'Beenden' },
      fr: { title: "Quitter l'application ?", cancel: 'Annuler', exit: 'Quitter' },
      es: { title: '¿Salir de la aplicación?', cancel: 'Cancelar', exit: 'Salir' }
    };
    var gLang = pageLang();
    var T = TXT[gLang] || TXT.en;
    var DOC = 'd' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
    var K_STACK = 'korenart_app_stack_v1';
    var G = { modal: null, modalOpen: false, exiting: false, activated: false, guard: false, depth: 0, lastFocus: null, disabled: false };

    /* 2026-12-23 — exit-guard.js 가 단일 뒤로가기 가드로 동작하면 이 옛 가드는 아예 켜지 않는다(중복 popstate 깜박임 방지).
       exit-guard.js 가 먼저 실행되면 전역 플래그(__GAMEOK_EXIT_GUARD_ACTIVE)로, 옛 가드가 먼저 켜진 경우엔 disable() 로 꺼진다. */
    if (true /* WAVE14-EXITGUARD-OFF (#73023) */ || window.__GAMEOK_EXIT_GUARD_ACTIVE || (window.__gameokExitGuard && window.__gameokExitGuard.active)) G.disabled = true;
    if (G.disabled) {
      window.__korenartExitGuard = {
        active: false, disabled: true, standalone: standalone, lang: gLang, text: T,
        isModalOpen: function () { return false; }, isGuardPushed: function () { return false; },
        depth: function () { return 0; }, stackLen: function () { return 0; },
        isActivated: function () { return false; }, isExiting: function () { return false; },
        isDisabled: function () { return true; },
        showModal: function () {}, hideModal: function () {}, cancel: function () {}, exit: function () {},
        disable: function () {}
      };
      return;
    }

    /* 2026-12-23 — exit-guard.js 가 단일 뒤로가기 가드로 동작하면 이 옛 가드는 아예 켜지 않는다(중복 popstate 깜박임 방지).
       exit-guard.js 가 먼저 실행되면 전역 플래그(__GAMEOK_EXIT_GUARD_ACTIVE)로, 옛 가드가 먼저 켜진 경우엔 disable() 로 꺼진다. */
    if (true /* WAVE14-EXITGUARD-OFF (#73023) */ || window.__GAMEOK_EXIT_GUARD_ACTIVE || (window.__gameokExitGuard && window.__gameokExitGuard.active)) G.disabled = true;
    if (G.disabled) {
      window.__korenartExitGuard = {
        active: false, disabled: true, standalone: standalone, lang: gLang, text: T,
        isModalOpen: function () { return false; }, isGuardPushed: function () { return false; },
        depth: function () { return 0; }, stackLen: function () { return 0; },
        isActivated: function () { return false; }, isExiting: function () { return false; },
        isDisabled: function () { return true; },
        showModal: function () {}, hideModal: function () {}, cancel: function () {}, exit: function () {},
        disable: function () {}
      };
      return;
    }

    /* 2026-12-24 (#71153 P1) — 뒤로가기 종료 확인 '종료' 클릭 후에도 앱이 닫히지 않던 버그 수정.
       · doExit(): 클릭 핸들러 안에서 동기 처리 — window.close() 실패 시 kp_exit_now(5초 유효)를 남기고
         앱 세션 내 현재 가드 엔트리 인덱스(BASE_IDX + 1)만큼 동기 history.go(-totalBackSteps).
       · 로드·pageshow·popstate 최상단에서 kp_exit_now 가 유효하면 가드 pushState 금지 + 즉시 history.back() 이탈.
       · 앱 세션 안에서 현재 엔트리의 인덱스(첫 진입 화면 = 0)를 kp_cur_entry_idx_v1 로 추적한다. */
    var K_EXIT_NOW = 'kp_exit_now';
    var K_CUR_IDX = 'kp_cur_entry_idx_v1';
    var EXIT_NOW_MAX_MS = 5000;
    var BASE_IDX = 0;   /* 이 문서(엔트리)의 앱 세션 내 인덱스. 첫 진입 화면 = 0 */
    function exitNowTs() {
      try { var t = parseInt(sessionStorage.getItem(K_EXIT_NOW) || '0', 10); return isFinite(t) ? t : 0; } catch (e) { return 0; }
    }
    function isExitNow() {
      var t = exitNowTs();
      if (!t) return false;
      if (Date.now() - t > EXIT_NOW_MAX_MS) { try { sessionStorage.removeItem(K_EXIT_NOW); } catch (e) {} return false; }
      return true;
    }
    function clearExitNow() { try { sessionStorage.removeItem(K_EXIT_NOW); } catch (e) {} }
    function readCurIdx() {
      try { var v = parseInt(sessionStorage.getItem(K_CUR_IDX) || '', 10); return (isFinite(v) && v >= 0) ? v : 0; } catch (e) { return 0; }
    }
    function writeCurIdx(n) { try { sessionStorage.setItem(K_CUR_IDX, String(Math.max(0, n | 0))); } catch (e) {} }
    function stampBaseIdx(n) {
      try {
        var st = history.state;
        var o = (st && typeof st === 'object') ? Object.assign({}, st) : {};
        if (o.kBaseIdx === n) return;
        o.kBaseIdx = n;
        history.replaceState(o, '', location.href);
      } catch (e) {}
    }
    function stateIsGuard(st) { try { return !!(st && (st.kpExitGuard || st.pwaGuard)); } catch (e) { return false; } }
    function exitNowStep() {
      G.exiting = true;
      G.guard = false;
      try { if (G.modalOpen) hideModal(); } catch (e) {}
      try { history.back(); } catch (e) {}
    }
    /* kp_exit_now 가 살아 있으면(= 방금 '종료' 확인을 누른 직후) 어떤 가드도 세우지 않고 즉시 앱 밖으로 이탈한다 */
    if (isExitNow()) {
      try {
        window.__korenartExitGuard = {
          active: true, exitingNow: true, standalone: standalone, lang: gLang, text: T,
          isModalOpen: function () { return false; }, isGuardPushed: function () { return false; }, depth: function () { return 0; },
          stackLen: function () { return 0; }, isActivated: function () { return false; }, isExiting: function () { return true; },
          isDisabled: function () { return false; }, showModal: function () {}, hideModal: function () {}, cancel: function () {}, exit: function () {},
          isExitNow: isExitNow, baseIdx: function () { return 0; }, curIdx: readCurIdx, exitNowStep: exitNowStep, disable: function () {}
        };
      } catch (e) {}
      try { window.addEventListener('pagehide', function () { clearExitNow(); }); } catch (e) {}
      if (!window.__gameokExitNowHandled) {
        window.__gameokExitNowHandled = true;
        try { history.back(); } catch (e) {}
      }
      return;
    }

    function readStack() {
      try { var a = JSON.parse(sessionStorage.getItem(K_STACK) || '[]'); return Object.prototype.toString.call(a) === '[object Array]' ? a : []; }
      catch (e) { return []; }
    }
    function writeStack(a) { try { sessionStorage.setItem(K_STACK, JSON.stringify(a)); } catch (e) {} }
    function hasGuardState() { try { var s = history.state; return !!(s && s.kpExitGuard); } catch (e) { return false; } }
    function stateDepth() { try { var s = history.state; if (s && s.kpExitGuard && typeof s.kpDepth === 'number') return s.kpDepth; } catch (e) {} return 0; }
    function navType() { try { var e = performance.getEntriesByType && performance.getEntriesByType('navigation'); return (e && e[0] && e[0].type) || 'navigate'; } catch (e) { return 'navigate'; } }

    function pushGuard() {
      if (G.exiting) return false;
      if (isExitNow()) return false;
      /* 같은 문서에 가드 엔트리를 두 겹 이상 쌓지 않는다 — 중복 엔트리가 뒤로가기에서
         같은 URL 의 이전 엔트리(스크롤 0)로 튀는 원인이 된다 */
      if (hasGuardState()) { G.guard = true; if (!G.depth) G.depth = 1; writeCurIdx(BASE_IDX + 1); return false; }
      try {
        history.pushState({ kpExitGuard: 1, pwaGuard: 1, kpDoc: DOC, kpDepth: 1, kBaseIdx: BASE_IDX, kIdx: BASE_IDX + 1, t: Date.now() }, '', location.href);
        G.guard = true;
        G.depth = 1;
        writeCurIdx(BASE_IDX + 1);
        return true;
      } catch (e) { return false; }
    }

    /* 화면(문서) 프레임 스택 — 이 앱 안에서 몇 번째 페이지인지 기억해 '진짜 이전 페이지'와 '앱 종료'를 구분 */
    function syncStackForDoc() {
      var sk = readStack(), idx = -1;
      for (var i = 0; i < sk.length; i++) if (sk[i] && sk[i].doc === DOC) idx = i;
      if (idx >= 0) sk = sk.slice(0, idx + 1);
      else sk.push({ doc: DOC, url: location.pathname + location.search });
      writeStack(sk);
      return sk;
    }
    var K_LEFT = 'korenart_left_doc_v1';
    try { sessionStorage.removeItem(K_LEFT); } catch (e) {}
    var stack = readStack();
    var nt = navType();
    var st0 = null; try { st0 = history.state; } catch (e) {}
    /* 2026-12-24 (#71153) — 이 문서 엔트리의 앱 세션 내 인덱스(첫 진입 화면 = 0)를 먼저 확정한다 */
    var prevIdx0 = readCurIdx();
    var g0 = stateIsGuard(st0);
    if (g0) {
      if (typeof st0.kBaseIdx === 'number') BASE_IDX = st0.kBaseIdx;
      else if (typeof st0.kIdx === 'number') BASE_IDX = Math.max(0, st0.kIdx - 1);
      else if (nt === 'reload') BASE_IDX = Math.max(0, prevIdx0 - 1);
      else BASE_IDX = 0;
    } else if (nt === 'back_forward') {
      BASE_IDX = (st0 && typeof st0.kBaseIdx === 'number') ? st0.kBaseIdx : 0;
    } else if (nt === 'reload') {
      BASE_IDX = (st0 && typeof st0.kBaseIdx === 'number') ? st0.kBaseIdx : prevIdx0;
    } else {
      var sameRef0 = false; try { sameRef0 = !!document.referrer && document.referrer.indexOf(location.origin) === 0; } catch (e) {}
      BASE_IDX = (stack.length > 0 && sameRef0) ? (prevIdx0 + 1) : 0;
    }
    writeCurIdx(g0 ? BASE_IDX + 1 : BASE_IDX);
    stampBaseIdx(BASE_IDX);
    if (st0 && st0.kpExitGuard && st0.kpDoc) {
      DOC = st0.kpDoc;
      G.guard = true;
      G.depth = 1;
    }
    if (nt === 'back_forward') {
      if (st0 && st0.kpExitGuard && st0.kpDoc) syncStackForDoc();
      else {
        if (stack.length) stack[stack.length - 1] = { doc: DOC, url: location.pathname + location.search };
        else stack.push({ doc: DOC, url: location.pathname + location.search });
        writeStack(stack);
      }
    } else if (nt === 'reload') {
      if (!(st0 && st0.kpExitGuard && st0.kpDoc)) {
        var rsk = readStack();
        if (!rsk.length) { rsk.push({ doc: DOC, url: location.pathname + location.search }); writeStack(rsk); }
      }
    } else {
      var last0 = stack.length ? stack[stack.length - 1] : null;
      if (last0 && last0.url === (location.pathname + location.search)) { last0.doc = DOC; }
      else stack.push({ doc: DOC, url: location.pathname + location.search });
      writeStack(stack);
    }
    /* 2026-12-23 — 다른 페이지에서 back 으로 돌아온 도착(back_forward)이면 곧바로 가드를 재무장한다 */
    if (nt === 'back_forward') { try { pushGuard(); } catch (e) {} }
    /* 로드 직후에는 가드를 밀어 넣지 않는다 — 첫 사용자 제스처 때 딱 1개만 푸시한다 */

    function injectCss() {
      if (document.getElementById('kp-exit-css')) return;
      var s = document.createElement('style');
      s.id = 'kp-exit-css';
      s.textContent = [
        '#kp-exit-guard{position:fixed;left:0;right:0;top:0;bottom:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(7,18,15,.62);-webkit-backdrop-filter:blur(2px);backdrop-filter:blur(2px);font-family:\'Pretendard Variable\',Pretendard,\'Noto Sans KR\',\'Apple SD Gothic Neo\',\'Malgun Gothic\',\'Segoe UI\',-apple-system,BlinkMacSystemFont,Roboto,\'Hiragino Sans\',\'Noto Sans JP\',\'Microsoft YaHei\',\'PingFang TC\',\'Noto Sans TC\',sans-serif}',
        '#kp-exit-guard[hidden]{display:none!important}',
        '#kp-exit-guard .kp-exit__box{box-sizing:border-box;width:100%;max-width:360px;background:#FFFFFF;color:#0F172A;border-radius:22px;padding:26px 20px 18px;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.45)}',
        '#kp-exit-guard .kp-exit__ico{font-size:34px;line-height:1;margin-bottom:8px}',
        '#kp-exit-guard .kp-exit__title{margin:0 0 20px;font-size:23px;line-height:1.35;font-weight:800;letter-spacing:-.01em;word-break:keep-all}',
        '#kp-exit-guard .kp-exit__btns{display:flex;gap:10px}',
        '#kp-exit-guard .kp-exit__btn{flex:1 1 0;min-height:58px;border-radius:14px;border:2px solid transparent;font-size:20px;font-weight:800;cursor:pointer;font-family:inherit;-webkit-tap-highlight-color:transparent}',
        '#kp-exit-guard .kp-exit__btn--cancel{background:#EEF3FB;border-color:#D6E0F5;color:#334155}',
        '#kp-exit-guard .kp-exit__btn--confirm{background:#10368B;border-color:#10368B;color:#fff}'
      ].join('\n');
      (document.head || document.documentElement).appendChild(s);
    }
    function ensureModal() {
      if (G.modal && G.modal.parentNode) return G.modal;
      injectCss();
      var ov = document.createElement('div');
      ov.id = 'kp-exit-guard';
      ov.setAttribute('role', 'dialog');
      ov.setAttribute('aria-modal', 'true');
      ov.setAttribute('aria-labelledby', 'kp-exit-title');
      ov.setAttribute('data-kp-exit-modal', '1');
      ov.hidden = true;
      var box = document.createElement('div'); box.className = 'kp-exit__box';
      var ico = document.createElement('div'); ico.className = 'kp-exit__ico'; ico.setAttribute('aria-hidden', 'true'); ico.textContent = '⚠️';
      var h = document.createElement('h2'); h.className = 'kp-exit__title'; h.id = 'kp-exit-title'; h.setAttribute('data-kp-exit-title', '1'); h.textContent = T.title;
      var btns = document.createElement('div'); btns.className = 'kp-exit__btns';
      var cancel = document.createElement('button'); cancel.type = 'button'; cancel.className = 'kp-exit__btn kp-exit__btn--cancel'; cancel.setAttribute('data-kp-exit', 'cancel'); cancel.textContent = T.cancel; cancel.addEventListener('click', onCancel);
      var ok = document.createElement('button'); ok.type = 'button'; ok.className = 'kp-exit__btn kp-exit__btn--confirm'; ok.setAttribute('data-kp-exit', 'confirm'); ok.textContent = T.exit; ok.addEventListener('click', onConfirm);
      btns.appendChild(cancel); btns.appendChild(ok);
      box.appendChild(ico); box.appendChild(h); box.appendChild(btns);
      ov.appendChild(box);
      ov.addEventListener('click', function (ev) { if (ev.target === ov) onCancel(); });
      document.body.appendChild(ov);
      G.modal = ov;
      return ov;
    }
    function showModal() {
      var ov = ensureModal();
      if (ov.parentNode !== document.body) document.body.appendChild(ov);
      G.lastFocus = document.activeElement;
      ov.hidden = false;
      G.modalOpen = true;
      try { var c = ov.querySelector('[data-kp-exit="cancel"]'); if (c) c.focus({ preventScroll: true }); } catch (e) {}
      try { document.dispatchEvent(new CustomEvent('kpexit:open', { detail: { lang: gLang } })); } catch (e) {}
    }
    function hideModal() {
      if (!G.modal) { G.modalOpen = false; return; }
      G.modal.hidden = true; G.modalOpen = false;
      try { if (G.lastFocus && G.lastFocus.focus) G.lastFocus.focus({ preventScroll: true }); } catch (e) {}
    }
    function isVisible(el) {
      if (!el) return false;
      try { if (el.hidden) return false; } catch (e) {}
      try { if (el.getClientRects().length === 0) return false; } catch (e) {}
      return true;
    }
    function closeOpenUi() {
      var ksm = document.querySelector('.ksm-overlay.ksm-open');
      if (ksm) {
        try { if (window.KORENART_SUB_MODAL && window.KORENART_SUB_MODAL.close) window.KORENART_SUB_MODAL.close(); } catch (e) {}
        if (document.querySelector('.ksm-overlay.ksm-open')) ksm.hidden = true;
        return true;
      }
      var gate = document.getElementById('mz-gate');
      if (gate && gate.classList.contains('on')) {
        var gx = gate.querySelector('.mz-gate__x');
        if (gx) gx.click(); else gate.classList.remove('on');
        return true;
      }
      var fz = document.getElementById('mz-figzoom');
      if (fz && isVisible(fz)) {
        var fb = fz.querySelector('button, .mz-figzoom__close');
        if (fb) fb.click(); else if (fz.parentNode) fz.parentNode.removeChild(fz);
        return true;
      }
      var dlgs = document.querySelectorAll('[role="dialog"][aria-modal="true"]');
      for (var i = 0; i < dlgs.length; i++) {
        var d = dlgs[i];
        if (d.id === 'kp-exit-guard') continue;
        if (!isVisible(d)) continue;
        var btn = d.querySelector('.km-x, .klg-x, .mz-gate__x, .ksm-close, [data-ksm="close"], button[aria-label="Close"], button[aria-label="닫기"]');
        if (btn && isVisible(btn)) { btn.click(); return true; }
      }
      return false;
    }
    function onCancel() {
      hideModal();
      pushGuard();
      G.guard = true;
    }
    var exitSteps = 0;
    function stepExit() { if (exitSteps++ > 16) return; setTimeout(function () { try { history.back(); } catch (e) {} }, 30); }
    /* [종료] 실제로 빠져나가기 — 2026-12-24 (#71153 P1)
       이전: setTimeout(30) 뒤 history.go(-(depth+1)) → 가드 엔트리 1개 + 문서 1개만 세어,
             여러 페이지를 거쳐 온 뒤에는 앱 밖이 아니라 직전 내부 페이지로 돌아가 앱이 닫히지 않았다.
       이제: 클릭 핸들러 안에서 동기로 처리 — window.close() 시도 → 실패 시 kp_exit_now(5초) + 누적 깊이(BASE_IDX + 1)만큼 동기 history.go(-totalBackSteps). */
    function doExit() {
      G.exiting = true;
      G.guard = false;
      var closed = false;
      try { window.close(); closed = !!window.closed; } catch (e) {}
      if (closed) { clearExitNow(); G.depth = 0; return; }
      try { sessionStorage.setItem(K_EXIT_NOW, String(Date.now())); } catch (e) {}
      var totalBackSteps = BASE_IDX + 1;
      G.depth = 0;
      try { history.go(-Math.max(1, totalBackSteps)); }
      catch (e) { try { history.back(); } catch (e2) {} }
    }
    function onConfirm() { hideModal(); doExit(); }

    function onPop() {
      if (G.disabled) return;   /* 2026-12-23 — exit-guard.js 단일 가드로 통합 */
      if (isExitNow()) { exitNowStep(); return; }   /* 2026-12-24 (#71153) — '종료' 확인 직후: 가드를 다시 세우지 않고 즉시 이탈 */
      if (G.exiting) { stepExit(); return; }
      var layered = hasGuardState();
      /* 다른 페이지로 나갔다가 뒤로 돌아온 도착 순간(popstate)은 종료 의사가 아니다 */
      var leftFlag = '';
      try { leftFlag = sessionStorage.getItem(K_LEFT) || ''; } catch (e) {}
      if (leftFlag === DOC) {
        try { sessionStorage.removeItem(K_LEFT); } catch (e) {}
        G.guard = layered;
        G.depth = layered ? 1 : 0;
        writeCurIdx(layered ? BASE_IDX + 1 : BASE_IDX);
        try { syncStackForDoc(); } catch (e) {}
        try { markAppLinks(); } catch (e) {}
        if (!layered) { try { pushGuard(); } catch (e) {} }   /* 2026-12-23 — 다른 페이지에서 돌아온 뒤에도 가드 엔트리 재무장(다음 뒤로가기에서 종료 확인) */
        return;
      }
      if (layered) {
        G.guard = true;
        G.depth = 1;
        writeCurIdx(BASE_IDX + 1);
        try { syncStackForDoc(); } catch (e) {}
        try { markAppLinks(); } catch (e) {}
        return;
      }
      G.guard = false;
      G.depth = 0;
      writeCurIdx(BASE_IDX);
      if (G.modalOpen) { hideModal(); pushGuard(); return; }
      var handled = false;
      try { handled = closeOpenUi(); } catch (e) { handled = false; }
      if (handled) { pushGuard(); return; }
      var sk = syncStackForDoc();
      if (sk.length > 1) {
        sk.pop(); writeStack(sk);
        setTimeout(function () { try { history.back(); } catch (e) {} }, 10);
        return;
      }
      showModal();
      pushGuard();
    }

    function onPageShow(ev) {
      if (G.disabled) return;
      if (isExitNow()) { exitNowStep(); return; }
      if (G.exiting || G.modalOpen) return;
      if (hasGuardState()) { G.guard = true; G.depth = 1; writeCurIdx(BASE_IDX + 1); }
      else { G.guard = false; G.depth = 0; writeCurIdx(BASE_IDX); }
      try { if (ev && ev.persisted) syncStackForDoc(); } catch (e) {}
      try { markAppLinks(); } catch (e) {}
    }
    function ensureFromGesture() {
      if (G.disabled) return;
      if (G.exiting || isExitNow()) return;
      G.activated = true;
      if (!hasGuardState()) pushGuard();
      else { G.guard = true; G.depth = 1; writeCurIdx(BASE_IDX + 1); }
    }

    try { window.addEventListener('pagehide', function () { try { if (G.exiting) clearExitNow(); else sessionStorage.setItem(K_LEFT, DOC); } catch (e) {} }); } catch (e) {}

    try { document.documentElement.setAttribute('data-kp-exit-guard', standalone ? 'standalone' : 'app'); } catch (e) {}
    window.addEventListener('popstate', onPop);
    window.addEventListener('pageshow', onPageShow);
    try {
      ['pointerdown', 'touchstart', 'keydown', 'mousedown'].forEach(function (ev) {
        try { document.addEventListener(ev, ensureFromGesture, { passive: true, capture: true }); }
        catch (e) { try { document.addEventListener(ev, ensureFromGesture, true); } catch (e2) {} }
      });
    } catch (e) {}

    window.__korenartExitGuard = {
      active: true, standalone: standalone, lang: gLang, text: T,
      isModalOpen: function () { return !!G.modalOpen; },
      isGuardPushed: function () { return !!G.guard; },
      depth: function () { return G.depth || 0; },
      stackLen: function () { return readStack().length; },
      isActivated: function () { return !!G.activated; },
      isExiting: function () { return !!G.exiting; },
      isExitNow: isExitNow, exitNowTs: exitNowTs, exitNowStep: exitNowStep,
      baseIdx: function () { return BASE_IDX; }, curIdx: readCurIdx,
      showModal: showModal, hideModal: hideModal, cancel: onCancel, exit: onConfirm,
      isDisabled: function () { return !!G.disabled; },
      /* 2026-12-23 — 다른 종료 가드(exit-guard.js)가 대신 동작할 때 이 가드를 끈다 */
      disable: function () {
        try {
          G.disabled = true;
          if (G.modalOpen) hideModal();
          try { window.removeEventListener('popstate', onPop); } catch (e) {}
          try { window.removeEventListener('pageshow', onPageShow); } catch (e) {}
        } catch (e) {}
      }
    };
  })();

  /* 자동 초기화: <script src="sub-modal.js" defer data-autoload="false"> 가 아니면 바로 init */
  function autoInit() {
    var cs = document.currentScript;
    if (cs && cs.getAttribute && cs.getAttribute('data-autoload') === 'false') return;
    if (window.KORENART_SUB_MODAL_AUTOLOAD === false) return;
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { init({}); });
    else init({});
  }
  autoInit();
})();
