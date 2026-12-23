/* ============================================================
   KORENART PRESS — 공용 최상단 얇은 바 + 구독/구독관리 팝업 모달
   sub-modal.js  (v2026-12-21, 7개 언어 ko/en/ja/zh/de/fr/es)
   ------------------------------------------------------------
   · 미구독자 : 최상단 얇은 바에 은은하게 반짝이는 [✨ 광고 없이 전체 구독]
       → 클릭 시 페이지 이탈 없는 팝업(월간 vs 연간 30% 할인 · 무료 미션 없이 바로 결제 · 1:1 유료 상담만 별도)
   · 구독자   : 상단 버튼이 [⚙️ 구독 관리] 로 자동 전환
       → 현지어 팝업에서 ① 현재 플랜/만료일 ② 결제수단 변경(Polar Customer Portal ?locale=… / 한국은 그로블 안내)
          ③ 해지하기 → "해지하셔도 무료 열람권 10장을 선물로 드립니다!" 리텐션 단계 → Worker cancel_with_gift 로 +10장 즉시 적립
   · 문의: Worker API  POST {apiBase}  {"action":"me"|"cancel_with_gift", token, lang}
   · 설치: <link rel="stylesheet" href=".../sub-modal.css">
           <script src=".../sub-modal.js" defer></script>
     (또는 KORENART_SUB_MODAL.init({ lang:'ja', apiBase:'https://…/api/member' }))
   ============================================================ */
(function () {
  'use strict';
  if (window.KORENART_SUB_MODAL) return;

    var I18N_DATA = {"version":"2026-12-24a","locales":{"ko":{"bar_cta":"✨ 광고 없이 전체 구독","bar_manage":"⚙️ 구독 관리","close":"닫기","badge":"30% 할인","unsub_title":"✨ 광고 없이 전체 구독","unsub_sub":"모든 광고를 없애고, 책·웹툰·사주·게임·AI 상담까지 — 한 번 구독으로 전부 광고 없이 무제한으로 이용하세요.","monthly_name":"월간 구독","monthly_price":"₩2,900","monthly_per":"/월","annual_name":"연간 구독","annual_price":"₩24,300","annual_per":"/년","annual_note":"월간 대비 30% 절약 · 월 환산 ₩2,025","monthly_cta":"월간으로 시작하기","annual_cta":"연간으로 시작하기 (30% 할인)","feat1":"무료 미션 없이 바로 결제 — 가입 이메일로 즉시 열림","feat2":"자동 결제 · 언제든 1클릭 해지 가능","feat3":"광고·제휴 배너·미션 유도 0% 클린 화면 — 책·웹툰·사주·게임·AI 상담 모두 광고 없이","pay":"국내 결제: 그로블 — 앱카드 · 카카오페이 · 네이버페이 · 카드","secure":"그로블 안전 결제 · 결제 즉시 구독 활성화","manage_title":"⚙️ 구독 관리","plan_label":"현재 플랜","expires_label":"이용 만료일","source_label":"결제 경로","status_label":"상태","source_polar":"Polar (해외 카드 결제)","source_groble":"그로블 (국내 결제)","source_creem":"Creem","change_payment":"결제수단 변경 · 구독 관리 →","groble_note":"그로블 마이페이지 → 구독 관리에서 결제수단을 바꾸거나 해지할 수 있습니다.","cancel_btn":"해지하기","retention_title":"잠깐만요! 해지하셔도 무료 열람권 10장을 선물로 드립니다!","retention_body":"지금 해지하시면 약속한 무료 열람권 10장을 계정에 바로 넣어 드려요. 남은 기간까지는 구독 혜택을 그대로 이용하시고, 원하는 책을 열람권으로 바로 여실 수 있습니다.","retention_accept":"무료 열람권 10장 받고 해지하기","retention_keep":"계속 구독하기","retention_already_title":"이번 구독 주기의 선물은 이미 받으셨어요","retention_already_body":"무료 열람권 선물은 구독 주기마다 1회만 드립니다. 아래에서 구독 해지를 마무리하실 수 있습니다.","gift_title":"무료 열람권 10장이 적립됐습니다!","gift_body":"지금 계정의 무료 열람권은 {n}장입니다. 남은 기간까지는 구독 혜택을 그대로 이용하시고, 아래에서 해지를 마무리해 주세요.","gift_finish_polar":"고객 포털에서 해지 완료하기 →","gift_finish_groble":"그로블에서 해지 완료하기 →","gift_mail":"해지 안내 메일을 보내 드렸습니다.","gift_use":"무료 열람권으로 책 보기 →","gift_close":"닫기","gift_login_required":"로그인 정보가 없어 선물을 적립할 수 없습니다. 회원 화면에서 다시 로그인해 주세요.","gift_error":"선물 적립 중 문제가 생겼습니다. 잠시 후 다시 시도해 주세요.","reason_not_subscribed":"현재 구독 중인 플랜이 없습니다.","reason_already_canceled":"이미 해지가 예약된 구독입니다. 남은 기간까지 그대로 이용하실 수 있습니다.","reason_no_paid_history":"유료 구독 이력이 확인되지 않아 선물을 드릴 수 없습니다.","reason_already_granted":"이번 구독 주기의 무료 열람권 10장은 이미 적립하셨습니다.","reason_too_soon":"무료 열람권 선물은 일주일 간격으로 드립니다. 잠시 후 다시 시도해 주세요.","loading":"불러오는 중…","status_active":"이용 중","status_cancel_requested":"해지 예정","status_past_due":"결제 확인 필요","status_trialing":"체험 중","status_terminated":"종료됨","buy_monthly_note":"전 책·웹툰·사주·게임 무제한 + AI 상담 매달 1세션 + 광고 100% 제거","buy_annual_note":"월간 대비 30% 절약 · 월 환산 ₩2,025 · AI 상담 연 15세션 + 책 13권","buy_monthly_b1":"📚 책·웹툰 — 광고 없이 전권 웹 무제한 + 소장 PDF 매달 1권","buy_monthly_b2":"🔮 사주·타로·운세 — 정밀 분석 + A4 인쇄/PDF 광고 없이 무제한 + 내 보관함 영구 저장","buy_monthly_b3":"🤖 AI 정밀 상담 — 매달 1세션 포함 (₩2,900 상당 · 총 5회 · 부모님·배우자·자녀·친구 사주까지)","buy_monthly_b4":"🎮 게임 놀이터 — 전 게임 광고 없음 + 매일 자정 +5,000만 냥 자동 충전 (최대 5억 냥) + 올인 시 즉시 +300만 냥","buy_monthly_b5":"✨ 광고·제휴 배너·미션 유도 0% 클린 화면 — 한 번 구독으로 전부","buy_monthly_b6":"자동 결제 · 언제든 해지 가능","buy_annual_b1":"📚 월 구독 혜택 1년 내내 + 구독 즉시 보너스 1권 + 매달 1권 소장 PDF (연 총 13권)","buy_annual_b2":"🔮 사주·타로·운세 정밀 분석 + A4 인쇄/PDF 광고 없이 무제한 + 내 보관함 영구 저장","buy_annual_b3":"🤖 AI 정밀 상담 — 구독 즉시 보너스 3세션 + 매달 1세션 = 연 총 15세션 (₩43,500 상당)","buy_annual_b4":"🎮 게임 놀이터 — 전 게임 광고 없음 + 매일 자정 +5,000만 냥 (최대 5억 냥) + 올인 즉시 +300만 냥","buy_annual_b5":"✨ 광고·제휴 배너·미션 유도 0% 클린 화면 · 언제든 해지","conv_note":"👑 구독자는 광고·제휴·홍보 0% 클린 화면 — 책·웹툰 무제한 + 소장 PDF(월 1권·연 13권) · 사주·타로 정밀 분석 + A4 인쇄/PDF 무제한 · AI 정밀 상담(월 1세션·연 15세션) · 게임머니 매일 자정 +5,000만 냥(최대 5억 냥) + 올인 즉시 +300만 냥"},"en":{"bar_cta":"✨ Go Ad-Free · All Access","bar_manage":"⚙️ Manage Subscription","close":"Close","badge":"30% OFF","unsub_title":"✨ Go ad-free · everything included","unsub_sub":"Remove every ad and enjoy books, webtoons, readings, games and AI consultations — all ad-free and unlimited with one subscription.","monthly_name":"Monthly","monthly_price":"$2.99","monthly_per":"/mo","annual_name":"Annual","annual_price":"$24.99","annual_per":"/yr","annual_note":"Save 30% vs monthly · just $2.08/mo","monthly_cta":"Start monthly","annual_cta":"Start annual (save 30%)","feat1":"Check out right away — no free missions needed · unlocked instantly with your email","feat2":"Auto-renews · cancel anytime with one click","feat3":"0% ads, affiliate banners or mission prompts — books, webtoons, readings, games and AI consultations all ad-free","pay":"Pay with Apple Pay · Google Pay · Stripe Link · card (one-click first)","secure":"Secure checkout by Polar · subscription activates instantly","manage_title":"⚙️ Manage subscription","plan_label":"Current plan","expires_label":"Access until","source_label":"Billing via","status_label":"Status","source_polar":"Polar (international card)","source_groble":"Groble (Korea)","source_creem":"Creem","change_payment":"Change payment method · manage plan →","groble_note":"You can change your payment method or cancel in Groble: My Page → Subscriptions.","cancel_btn":"Cancel subscription","retention_title":"Wait! Even if you cancel, we'll gift you 10 free book credits!","retention_body":"Cancel now and we'll add 10 free book credits to your account right away. Keep your benefits until the end of the period, and use the credits on any book you like.","retention_accept":"Get 10 free credits and cancel","retention_keep":"Keep my subscription","retention_already_title":"You've already received this cycle's gift","retention_already_body":"The free-credit gift is given once per billing cycle. You can finish cancelling below.","gift_title":"10 free book credits added!","gift_body":"You now have {n} free credits. Keep enjoying your benefits until the end of the period, then finish cancelling below.","gift_finish_polar":"Finish cancelling in the customer portal →","gift_finish_groble":"Finish cancelling on Groble →","gift_mail":"We've sent a cancellation notice email.","gift_use":"Use my free credits →","gift_close":"Close","gift_login_required":"You're not signed in, so we couldn't add the gift. Please sign in again from the member page.","gift_error":"Something went wrong while adding the gift. Please try again shortly.","reason_not_subscribed":"There is no active subscription on this account.","reason_already_canceled":"This subscription is already scheduled to cancel. You can keep using it until the period ends.","reason_no_paid_history":"No paid subscription history was found, so the gift isn't available.","reason_already_granted":"The 10 free credits for this billing cycle have already been added.","reason_too_soon":"The free-credit gift is available once a week. Please try again later.","loading":"Loading…","status_active":"Active","status_cancel_requested":"Cancels at period end","status_past_due":"Payment issue","status_trialing":"Trial","status_terminated":"Ended","buy_monthly_note":"Every book, webtoon, reading & game, unlimited + 1 AI session a month + 100% ad-free","buy_annual_note":"Save 30% vs monthly · 15 AI sessions a year + 13 book files to keep","buy_monthly_b1":"📚 Books & webtoons — every title, unlimited on the web, ad-free + 1 PDF to keep every month","buy_monthly_b2":"🔮 Astrology, tarot & readings — in-depth reading + unlimited A4 print/PDF, ad-free + saved forever in My Library","buy_monthly_b3":"🤖 AI Precision Consultation — 1 session included every month (worth $2.99 · 7 questions · birth charts, tarot & personal readings for family, partner & friends too)","buy_monthly_b4":"🎮 Game playground — every game ad-free + +50M Coins automatically at midnight every day (max 500M) + instant +3M at all-in","buy_monthly_b5":"✨ 0% ads, affiliate banners & mission prompts — a clean screen all round","buy_monthly_b6":"Auto-renews · cancel anytime","buy_annual_b1":"📚 All monthly benefits all year + 1 bonus book at signup + 1 PDF/EPUB to keep every month (13 a year)","buy_annual_b2":"🔮 In-depth astrology, tarot & readings + unlimited A4 print/PDF, ad-free + saved forever in My Library","buy_annual_b3":"🤖 AI Precision Consultation — bonus 3 sessions at signup + 1 every month = 15 sessions a year (worth $44.85)","buy_annual_b4":"🎮 Game playground — ad-free + +50M Coins every midnight (max 500M) + instant +3M at all-in","buy_annual_b5":"✨ 0% ads, affiliate banners & mission prompts · cancel anytime","conv_note":"👑 Subscribers: 0% ads, affiliate links or promos — unlimited books & webtoons + PDF to keep (1/mo · 13/yr) · astrology & tarot readings with unlimited A4 print/PDF · AI Precision Consultation (1/mo · 15/yr) · +50M game Coins every midnight (max 500M) + instant +3M at all-in"},"ja":{"bar_cta":"✨ 広告なしで全部見る","bar_manage":"⚙️ サブスク管理","close":"閉じる","badge":"30% OFF","unsub_title":"✨ 広告なしで、すべて使い放題","unsub_sub":"広告をすべて消して、書籍・ウェブトゥーン・占い・ゲーム・AI鑑定まで — 一度のサブスクですべて広告なし・無制限に。","monthly_name":"月額プラン","monthly_price":"¥390","monthly_per":"/月","annual_name":"年額プラン","annual_price":"¥3,290","annual_per":"/年","annual_note":"月額より30%お得 · 月あたり約¥274","monthly_cta":"月額ではじめる","annual_cta":"年額ではじめる（30%オフ）","feat1":"無料ミッションなしですぐ決済 — ご登録メールですぐに利用可能","feat2":"自動更新 · いつでもワンクリックで解約可能","feat3":"広告・提携バナー・ミッション誘導 0%のクリーン画面 — 書籍・ウェブトゥーン・占い・ゲーム・AI鑑定すべて広告なし","pay":"お支払い方法：Apple Pay・Google Pay・Stripe Link・カード（ワンクリック優先）","secure":"Polar による安全な決済 · 決済後すぐにサブスク有効化","manage_title":"⚙️ サブスク管理","plan_label":"現在のプラン","expires_label":"利用期限","source_label":"決済方法","status_label":"ステータス","source_polar":"Polar（海外カード決済）","source_groble":"Groble（韓国国内決済）","source_creem":"Creem","change_payment":"お支払い方法の変更・プラン管理 →","groble_note":"Groble のマイページ → サブスク管理 からお支払い方法の変更や解約ができます。","cancel_btn":"解約する","retention_title":"ちょっと待ってください！解約しても無料閲覧券10枚をプレゼントします！","retention_body":"今解約されると、お約束の無料閲覧券10枚をすぐにアカウントへ追加します。残りの期間はサブスク特典をそのままご利用いただけ、閲覧券でお好きな本もすぐ読めます。","retention_accept":"無料閲覧券10枚を受け取って解約する","retention_keep":"サブスクを続ける","retention_already_title":"今回の期間のプレゼントはすでに受け取り済みです","retention_already_body":"無料閲覧券のプレゼントは1つの請求期間につき1回です。下から解約手続きを完了できます。","gift_title":"無料閲覧券10枚を追加しました！","gift_body":"現在の無料閲覧券は {n} 枚です。残りの期間は特典をそのままご利用いただき、下から解約を完了してください。","gift_finish_polar":"カスタマーポータルで解約を完了する →","gift_finish_groble":"Groble で解約を完了する →","gift_mail":"解約のご案内メールを送信しました。","gift_use":"無料閲覧券で本を読む →","gift_close":"閉じる","gift_login_required":"ログイン情報がないためプレゼントを追加できません。会員ページから再度ログインしてください。","gift_error":"プレゼントの追加中に問題が発生しました。しばらくしてからもう一度お試しください。","reason_not_subscribed":"現在有効なサブスクはありません。","reason_already_canceled":"すでに解約が予約されているサブスクです。残りの期間はそのままご利用いただけます。","reason_no_paid_history":"有料サブスクの履歴が確認できないため、プレゼントをお渡しできません。","reason_already_granted":"今回の請求期間の無料閲覧券10枚はすでに追加済みです。","reason_too_soon":"無料閲覧券のプレゼントは1週間間隔でお届けしています。しばらくしてからお試しください。","loading":"読み込み中…","status_active":"利用中","status_cancel_requested":"期間終了で解約","status_past_due":"お支払い確認中","status_trialing":"トライアル中","status_terminated":"終了","buy_monthly_note":"全書籍・ウェブトゥーン・占い・ゲーム無制限 + AI鑑定 毎月1セッション + 広告100%削除","buy_annual_note":"月額より30%お得 · AI鑑定 年15セッション + 書籍13冊","buy_monthly_b1":"📚 書籍・ウェブトゥーン — 全作品を広告なしでウェブ無制限 + 毎月1冊 保存PDF","buy_monthly_b2":"🔮 占い — 精密鑑定 + A4印刷/PDFが広告なしで無制限 + マイ保管庫に永久保存","buy_monthly_b3":"🤖 AI精密鑑定 — 毎月1セッション付き（¥390相当・全7回・ご家族・ご友人の四柱推命・運勢鑑定にも）","buy_monthly_b4":"🎮 ゲームパーク — 全ゲーム広告なし + 毎日0時に +5,000万両 自動チャージ（上限5億両）+ オールイン即 +300万両","buy_monthly_b5":"✨ 広告・提携バナー・ミッション誘導 0%のクリーン画面","buy_monthly_b6":"自動更新 · いつでも解約可能","buy_annual_b1":"📚 月額の特典を1年間 + 購読ですぐボーナス1冊 + 毎月1冊 保存PDF・EPUB（年13冊）","buy_annual_b2":"🔮 占いの精密鑑定 + A4印刷/PDFが広告なしで無制限 + マイ保管庫に永久保存","buy_annual_b3":"🤖 AI精密鑑定 — 購読ですぐボーナス3セッション + 毎月1セッション = 年15セッション（¥5,850相当）","buy_annual_b4":"🎮 ゲームパーク — 全ゲーム広告なし + 毎日0時に +5,000万両（上限5億両）+ オールイン即 +300万両","buy_annual_b5":"✨ 広告・提携バナー・ミッション誘導 0% · いつでも解約可能","conv_note":"👑 購読者は広告・提携・PR 0%のクリーン画面 — 書籍・ウェブトゥーン無制限 + 保存PDF（月1冊・年13冊）· 占い精密鑑定 + A4印刷/PDF無制限 · AI精密鑑定（月1セッション・年15セッション）· ゲームマネー 毎日0時 +5,000万両（上限5億両）+ オールイン即 +300万両"},"zh":{"bar_cta":"✨ 免廣告看全部","bar_manage":"⚙️ 管理訂閱","close":"關閉","badge":"30% 折扣","unsub_title":"✨ 無廣告，全部無限看","unsub_sub":"移除所有廣告，電子書、條漫、命理占卜、遊戲到 AI 精準諮詢 — 一次訂閱全部無廣告無限使用。","monthly_name":"月繳方案","monthly_price":"NT$89","monthly_per":"/月","annual_name":"年繳方案","annual_price":"NT$749","annual_per":"/年","annual_note":"比月繳省 30% · 換算每月 NT$62","monthly_cta":"以月繳開始","annual_cta":"以年繳開始（省 30%）","feat1":"免免費任務，直接付款 — 用註冊信箱立即開通","feat2":"自動扣款 · 隨時一鍵取消訂閱","feat3":"廣告・聯盟橫幅・任務誘導 0% 乾淨畫面 — 書籍・條漫・命理・遊戲・AI 諮詢全部免廣告","pay":"付款方式：Apple Pay · Google Pay · Stripe Link · 信用卡（一鍵優先）","secure":"由 Polar 安全結帳 · 付款後訂閱立即生效","manage_title":"⚙️ 管理訂閱","plan_label":"目前方案","expires_label":"使用期限","source_label":"付款方式","status_label":"狀態","source_polar":"Polar（海外刷卡）","source_groble":"Groble（韓國當地付款）","source_creem":"Creem","change_payment":"變更付款方式 · 管理方案 →","groble_note":"可在 Groble 的「我的頁面 → 訂閱管理」變更付款方式或取消訂閱。","cancel_btn":"取消訂閱","retention_title":"等等！取消訂閱也送您 10 張免費閱讀券！","retention_body":"現在取消，我們會立刻把 10 張免費閱讀券存入您的帳號。到期前仍可照常使用訂閱權益，閱讀券也能馬上用來開喜歡的書。","retention_accept":"收下 10 張免費閱讀券並取消","retention_keep":"繼續訂閱","retention_already_title":"本期禮物您已經領取過了","retention_already_body":"免費閱讀券禮物每個訂閱週期只送 1 次。您可以在下方完成取消訂閱。","gift_title":"已加入 10 張免費閱讀券！","gift_body":"您目前的免費閱讀券為 {n} 張。到期前仍可照常使用權益，請在下方完成取消。","gift_finish_polar":"在客戶入口網站完成取消 →","gift_finish_groble":"在 Groble 完成取消 →","gift_mail":"已寄出取消訂閱通知信。","gift_use":"用免費閱讀券看書 →","gift_close":"關閉","gift_login_required":"沒有登入資訊，無法加入禮物。請從會員頁面重新登入。","gift_error":"加入禮物時發生問題，請稍後再試。","reason_not_subscribed":"目前沒有有效的訂閱方案。","reason_already_canceled":"此訂閱已預約取消，到期前仍可照常使用。","reason_no_paid_history":"查無付費訂閱紀錄，無法提供禮物。","reason_already_granted":"本期訂閱週期的 10 張免費閱讀券已經加入過了。","reason_too_soon":"免費閱讀券禮物每週贈送一次，請稍後再試。","loading":"載入中…","status_active":"使用中","status_cancel_requested":"到期後取消","status_past_due":"付款確認中","status_trialing":"體驗中","status_terminated":"已結束","buy_monthly_note":"全書籍・條漫・命理・遊戲無限使用 + 每月 1 次 AI 諮詢 + 廣告 100% 移除","buy_annual_note":"比月繳省 30% · AI 諮詢全年 15 次 + 電子書 13 本","buy_monthly_b1":"📚 電子書・條漫 — 全部作品免廣告網頁無限看 + 每月 1 本可收藏 PDF","buy_monthly_b2":"🔮 命理占卜 — 精準分析 + A4 列印/PDF 免廣告無限次 + 永久保存於「我的收藏庫」","buy_monthly_b3":"🤖 AI 精準諮詢 — 每月含 1 次（價值 NT$89・共 7 次・家人朋友的八字命盤與運勢也能一起看）","buy_monthly_b4":"🎮 遊戲樂園 — 全遊戲免廣告 + 每日午夜自動 +5,000萬金幣（上限 5億金幣）+ 全押立即 +300萬金幣","buy_monthly_b5":"✨ 廣告・聯盟橫幅・任務誘導 0% 乾淨畫面","buy_monthly_b6":"自動扣款 · 隨時可取消","buy_annual_b1":"📚 月繳權益一整年 + 訂閱即送 1 本 + 每月 1 本 PDF・EPUB 收藏（全年 13 本）","buy_annual_b2":"🔮 命理精準分析 + A4 列印/PDF 免廣告無限次 + 永久保存於「我的收藏庫」","buy_annual_b3":"🤖 AI 精準諮詢 — 訂閱即送 3 次 + 每月 1 次 = 全年 15 次（價值 NT$1,335）","buy_annual_b4":"🎮 遊戲樂園 — 全遊戲免廣告 + 每日午夜 +5,000萬金幣（上限 5億金幣）+ 全押立即 +300萬金幣","buy_annual_b5":"✨ 廣告・聯盟橫幅・任務誘導 0% · 隨時可取消","conv_note":"👑 訂閱者享廣告・聯盟・推廣 0% 乾淨畫面 — 書籍・條漫無限使用 + 收藏 PDF（每月 1 本・全年 13 本）· 命理精準分析 + A4 列印/PDF 無限 · AI 精準諮詢（每月 1 次・全年 15 次）· 遊戲金幣每日午夜 +5,000萬（上限 5億金幣）+ 全押立即 +300萬金幣"},"de":{"bar_cta":"✨ Werbefrei · Alles lesen","bar_manage":"⚙️ Abo verwalten","close":"Schließen","badge":"30 % sparen","unsub_title":"✨ Werbefrei – alles inklusive","unsub_sub":"Alle Werbung entfernen und E-Books, Webtoons, Horoskope, Spiele und KI-Beratungen nutzen — mit einem Abo alles werbefrei und unbegrenzt.","monthly_name":"Monatlich","monthly_price":"2,99 €","monthly_per":"/Monat","annual_name":"Jährlich","annual_price":"24,99 €","annual_per":"/Jahr","annual_note":"30 % sparen · nur 2,08 €/Monat","monthly_cta":"Monatlich starten","annual_cta":"Jährlich starten (30 % sparen)","feat1":"Sofort bezahlen – keine kostenlosen Missionen nötig · sofort mit Ihrer E-Mail freigeschaltet","feat2":"Automatische Verlängerung · jederzeit mit 1 Klick kündbar","feat3":"0 % Werbung, Partnerbanner oder Missions-Aufforderungen — Bücher, Webtoons, Horoskope, Spiele und KI-Beratungen alle werbefrei","pay":"Zahlung: Apple Pay · Google Pay · Stripe Link · Karte (Ein-Klick zuerst)","secure":"Sichere Zahlung über Polar · Abo sofort aktiv","manage_title":"⚙️ Abo verwalten","plan_label":"Aktueller Tarif","expires_label":"Gültig bis","source_label":"Abrechnung über","status_label":"Status","source_polar":"Polar (internationale Karte)","source_groble":"Groble (Südkorea)","source_creem":"Creem","change_payment":"Zahlungsmethode ändern · Tarif verwalten →","groble_note":"Bei Groble können Sie unter Meine Seite → Abonnements die Zahlungsmethode ändern oder kündigen.","cancel_btn":"Abo kündigen","retention_title":"Moment! Auch bei einer Kündigung schenken wir Ihnen 10 Lesegutscheine!","retention_body":"Wenn Sie jetzt kündigen, schreiben wir Ihnen sofort 10 kostenlose Lesegutscheine gut. Ihre Vorteile bleiben bis zum Ende des Zeitraums erhalten und die Gutscheine können Sie sofort für jedes Buch nutzen.","retention_accept":"10 Gutscheine nehmen und kündigen","retention_keep":"Abo behalten","retention_already_title":"Das Geschenk für diesen Zeitraum haben Sie bereits erhalten","retention_already_body":"Die Lesegutscheine gibt es einmal pro Abrechnungszeitraum. Sie können die Kündigung unten abschließen.","gift_title":"10 kostenlose Lesegutscheine gutgeschrieben!","gift_body":"Sie haben jetzt {n} kostenlose Gutscheine. Nutzen Sie Ihre Vorteile bis zum Ende des Zeitraums und schließen Sie die Kündigung unten ab.","gift_finish_polar":"Kündigung im Kundenportal abschließen →","gift_finish_groble":"Kündigung auf Groble abschließen →","gift_mail":"Wir haben Ihnen eine Kündigungsbestätigung per E-Mail geschickt.","gift_use":"Meine Gutscheine einlösen →","gift_close":"Schließen","gift_login_required":"Sie sind nicht angemeldet, daher konnten wir das Geschenk nicht gutschreiben. Bitte melden Sie sich auf der Mitgliederseite erneut an.","gift_error":"Beim Gutschreiben ist ein Fehler aufgetreten. Bitte versuchen Sie es kurz danach erneut.","reason_not_subscribed":"Für dieses Konto besteht kein aktives Abo.","reason_already_canceled":"Dieses Abo ist bereits zur Kündigung vorgemerkt. Sie können es bis zum Ende des Zeitraums nutzen.","reason_no_paid_history":"Keine kostenpflichtige Abo-Historie gefunden – das Geschenk ist nicht verfügbar.","reason_already_granted":"Die 10 kostenlosen Gutscheine für diesen Abrechnungszeitraum wurden bereits gutgeschrieben.","reason_too_soon":"Die Lesegutscheine gibt es einmal pro Woche. Bitte versuchen Sie es später erneut.","loading":"Wird geladen…","status_active":"Aktiv","status_cancel_requested":"Endet zum Periodenende","status_past_due":"Zahlungsproblem","status_trialing":"Testphase","status_terminated":"Beendet","buy_monthly_note":"Alle Bücher, Webtoons, Horoskope & Spiele unbegrenzt + 1 KI-Beratung/Monat + 100 % werbefrei","buy_annual_note":"30 % sparen · 15 KI-Beratungen im Jahr + 13 E-Books zum Behalten","buy_monthly_b1":"📚 E-Books & Webtoons — alle Titel unbegrenzt im Web, werbefrei + jeden Monat 1 PDF zum Behalten","buy_monthly_b2":"🔮 Horoskope, Geburtscharts & Kartenlegen — ausführliche Deutung + A4-Druck/PDF unbegrenzt, werbefrei + dauerhaft in „Meine Sammlung“ gespeichert","buy_monthly_b3":"🤖 KI-Präzisionsberatung — jeden Monat 1 Sitzung inklusive (2,99 € wert · 7 Fragen · auch Horoskope, Geburtscharts & Kartenlegen für Familie & Freunde)","buy_monthly_b4":"🎮 Spielplatz — alle Spiele werbefrei + jeden Tag um Mitternacht automatisch +50 Mio. Münzen (max. 500 Mio.) + beim All-in sofort +3 Mio.","buy_monthly_b5":"✨ 0 % Werbung, Partnerbanner & Missions-Aufforderungen — klare Bildschirme","buy_monthly_b6":"Automatische Verlängerung · jederzeit kündbar","buy_annual_b1":"📚 Alle Monatsvorteile ein Jahr + 1 Bonus-Buch beim Abschluss + jeden Monat 1 PDF/EPUB (13 im Jahr)","buy_annual_b2":"🔮 Ausführliche Horoskop- und Tarotdeutung + A4-Druck/PDF unbegrenzt, werbefrei + dauerhaft in „Meine Sammlung“","buy_annual_b3":"🤖 KI-Präzisionsberatung — 3 Bonus-Sitzungen beim Abschluss + 1 pro Monat = 15 Sitzungen im Jahr (44,85 € wert)","buy_annual_b4":"🎮 Spielplatz — alle Spiele werbefrei + jeden Tag um Mitternacht +50 Mio. Münzen (max. 500 Mio.) + beim All-in sofort +3 Mio.","buy_annual_b5":"✨ 0 % Werbung, Partnerbanner & Missions-Aufforderungen · jederzeit kündbar","conv_note":"👑 Abonnenten: 0 % Werbung, Partnerlinks oder Promos — Bücher & Webtoons unbegrenzt + PDF zum Behalten (1/Monat · 13/Jahr) · Horoskope & Tarot mit A4-Druck/PDF unbegrenzt · KI-Präzisionsberatung (1/Monat · 15/Jahr) · jeden Tag um Mitternacht +50 Mio. Spielmünzen (max. 500 Mio.) + beim All-in sofort +3 Mio."},"fr":{"bar_cta":"✨ Sans pub · tout lire","bar_manage":"⚙️ Gérer l’abonnement","close":"Fermer","badge":"30 % de réduction","unsub_title":"✨ Sans publicité, tout est inclus","unsub_sub":"Supprimez toute la publicité et profitez des ebooks, webtoons, thèmes, jeux et consultations IA — tout sans pub et sans limite avec un seul abonnement.","monthly_name":"Mensuel","monthly_price":"2,99 €","monthly_per":"/mois","annual_name":"Annuel","annual_price":"24,99 €","annual_per":"/an","annual_note":"Économisez 30 % · soit 2,08 €/mois","monthly_cta":"Commencer au mensuel","annual_cta":"Commencer à l’annuel (30 % d’économie)","feat1":"Paiement immédiat – aucune mission gratuite · accès activé tout de suite avec votre e-mail","feat2":"Renouvellement automatique · résiliable à tout moment en 1 clic","feat3":"0 % de pub, bandeaux partenaires ou missions — livres, webtoons, thèmes, jeux et consultations IA tous sans pub","pay":"Paiement : Apple Pay · Google Pay · Stripe Link · carte (paiement en un clic en priorité)","secure":"Paiement sécurisé par Polar · abonnement activé immédiatement","manage_title":"⚙️ Gérer l’abonnement","plan_label":"Forfait actuel","expires_label":"Accès jusqu’au","source_label":"Facturé par","status_label":"Statut","source_polar":"Polar (carte internationale)","source_groble":"Groble (Corée du Sud)","source_creem":"Creem","change_payment":"Changer le moyen de paiement · gérer l’abonnement →","groble_note":"Sur Groble, vous pouvez modifier votre moyen de paiement ou résilier depuis Mon compte → Abonnements.","cancel_btn":"Résilier l’abonnement","retention_title":"Un instant ! Même en résiliant, nous vous offrons 10 crédits de lecture !","retention_body":"Si vous résiliez maintenant, nous ajoutons tout de suite 10 crédits de lecture gratuits à votre compte. Vous gardez vos avantages jusqu’à la fin de la période et pouvez utiliser les crédits sur le livre de votre choix.","retention_accept":"Recevoir 10 crédits et résilier","retention_keep":"Garder mon abonnement","retention_already_title":"Vous avez déjà reçu le cadeau de cette période","retention_already_body":"Les crédits de lecture sont offerts une fois par période de facturation. Vous pouvez finaliser la résiliation ci-dessous.","gift_title":"10 crédits de lecture gratuits ajoutés !","gift_body":"Vous avez maintenant {n} crédits gratuits. Profitez de vos avantages jusqu’à la fin de la période, puis finalisez la résiliation ci-dessous.","gift_finish_polar":"Finaliser la résiliation sur le portail client →","gift_finish_groble":"Finaliser la résiliation sur Groble →","gift_mail":"Nous vous avons envoyé un e-mail de confirmation de résiliation.","gift_use":"Utiliser mes crédits →","gift_close":"Fermer","gift_login_required":"Vous n’êtes pas connecté, le cadeau n’a donc pas pu être ajouté. Reconnectez-vous depuis la page membre.","gift_error":"Un problème est survenu lors de l’ajout du cadeau. Réessayez dans un instant.","reason_not_subscribed":"Aucun abonnement actif sur ce compte.","reason_already_canceled":"Cet abonnement est déjà programmé pour être résilié. Vous pouvez l’utiliser jusqu’à la fin de la période.","reason_no_paid_history":"Aucun historique d’abonnement payant trouvé : le cadeau n’est pas disponible.","reason_already_granted":"Les 10 crédits gratuits de cette période ont déjà été ajoutés.","reason_too_soon":"Les crédits de lecture sont offerts une fois par semaine. Réessayez plus tard.","loading":"Chargement…","status_active":"Actif","status_cancel_requested":"Prend fin à la fin de la période","status_past_due":"Problème de paiement","status_trialing":"Essai","status_terminated":"Terminé","buy_monthly_note":"Tous les livres, webtoons, thèmes et jeux illimités + 1 consultation IA par mois + 100 % sans pub","buy_annual_note":"Économisez 30 % · 15 consultations IA par an + 13 ebooks à garder","buy_monthly_b1":"📚 Ebooks & webtoons — tous les titres illimités sur le web, sans pub + 1 PDF à garder chaque mois","buy_monthly_b2":"🔮 Thèmes astraux, tarot & voyance — lecture approfondie + impression A4/PDF illimitée, sans pub + conservée à vie dans « Ma bibliothèque »","buy_monthly_b3":"🤖 Consultation IA de précision — 1 session incluse chaque mois (valeur 2,99 € · 7 questions · thèmes astraux, tarot & voyance pour famille, partenaire et amis aussi)","buy_monthly_b4":"🎮 Aire de jeux — tous les jeux sans pub + +50 M Pièces automatiques chaque minuit (max 500 M) + +3 M immédiats au tapis","buy_monthly_b5":"✨ 0 % de pub, bandeaux partenaires et missions — écrans épurés","buy_monthly_b6":"Renouvellement automatique · résiliable à tout moment","buy_annual_b1":"📚 Tous les avantages mensuels pendant un an + 1 livre bonus à l'abonnement + 1 PDF/EPUB chaque mois (13 par an)","buy_annual_b2":"🔮 Thèmes astraux et tarot approfondis + impression A4/PDF illimitée, sans pub + conservés à vie dans « Ma bibliothèque »","buy_annual_b3":"🤖 Consultation IA de précision — 3 sessions bonus à l'abonnement + 1 par mois = 15 sessions par an (valeur 44,85 €)","buy_annual_b4":"🎮 Aire de jeux — tous les jeux sans pub + chaque minuit +50 M Pièces (max 500 M) + +3 M immédiats au tapis","buy_annual_b5":"✨ 0 % de pub, bandeaux partenaires et missions · résiliable à tout moment","conv_note":"👑 Abonnés : 0 % de pub, liens partenaires ou promos — livres & webtoons illimités + PDF à garder (1/mois · 13/an) · thèmes astraux & tarot avec impression A4/PDF illimitée · consultation IA de précision (1/mois · 15/an) · chaque minuit +50 M Pièces de jeu (max 500 M) + +3 M immédiats au tapis"},"es":{"bar_cta":"✨ Sin anuncios · todo incluido","bar_manage":"⚙️ Gestionar suscripción","close":"Cerrar","badge":"30 % de descuento","unsub_title":"✨ Sin anuncios, todo incluido","unsub_sub":"Elimina todos los anuncios y disfruta de libros, webtoons, lecturas, juegos y consultas con IA — todo sin anuncios y sin límite con una sola suscripción.","monthly_name":"Mensual","monthly_price":"2,99 €","monthly_per":"/mes","annual_name":"Anual","annual_price":"24,99 €","annual_per":"/año","annual_note":"Ahorre un 30 % · solo 2,08 €/mes","monthly_cta":"Empezar mensual","annual_cta":"Empezar anual (ahorre 30 %)","feat1":"Pague al instante: sin misiones gratuitas · acceso inmediato con su correo","feat2":"Renovación automática · cancele cuando quiera en 1 clic","feat3":"0 % de anuncios, banners de afiliados o misiones — libros, webtoons, lecturas, juegos y consultas IA todos sin anuncios","pay":"Pago: Apple Pay · Google Pay · Stripe Link · tarjeta (pago en un clic primero)","secure":"Pago seguro con Polar · la suscripción se activa al instante","manage_title":"⚙️ Gestionar suscripción","plan_label":"Plan actual","expires_label":"Acceso hasta","source_label":"Cobro mediante","status_label":"Estado","source_polar":"Polar (tarjeta internacional)","source_groble":"Groble (Corea del Sur)","source_creem":"Creem","change_payment":"Cambiar método de pago · gestionar plan →","groble_note":"En Groble puede cambiar el método de pago o cancelar en Mi página → Suscripciones.","cancel_btn":"Cancelar suscripción","retention_title":"¡Un momento! Aunque cancele, le regalamos 10 créditos de lectura gratis","retention_body":"Si cancela ahora, añadiremos al instante 10 créditos de lectura gratis a su cuenta. Mantiene sus ventajas hasta el final del periodo y puede usar los créditos en el libro que quiera.","retention_accept":"Recibir 10 créditos y cancelar","retention_keep":"Mantener mi suscripción","retention_already_title":"Ya ha recibido el regalo de este periodo","retention_already_body":"Los créditos de lectura se regalan una vez por periodo de facturación. Puede finalizar la cancelación abajo.","gift_title":"¡Se han añadido 10 créditos de lectura gratis!","gift_body":"Ahora tiene {n} créditos gratis. Disfrute de sus ventajas hasta el final del periodo y finalice la cancelación abajo.","gift_finish_polar":"Finalizar la cancelación en el portal de clientes →","gift_finish_groble":"Finalizar la cancelación en Groble →","gift_mail":"Le hemos enviado un correo de confirmación de cancelación.","gift_use":"Usar mis créditos →","gift_close":"Cerrar","gift_login_required":"No ha iniciado sesión, así que no pudimos añadir el regalo. Vuelva a iniciar sesión desde la página de miembro.","gift_error":"Hubo un problema al añadir el regalo. Inténtelo de nuevo en un momento.","reason_not_subscribed":"No hay una suscripción activa en esta cuenta.","reason_already_canceled":"Esta suscripción ya está programada para cancelarse. Puede seguir usándola hasta el final del periodo.","reason_no_paid_history":"No se encontró historial de suscripción de pago, por lo que el regalo no está disponible.","reason_already_granted":"Los 10 créditos gratis de este periodo ya se añadieron.","reason_too_soon":"Los créditos de lectura se regalan una vez por semana. Inténtelo más tarde.","loading":"Cargando…","status_active":"Activa","status_cancel_requested":"Termina al final del periodo","status_past_due":"Problema de pago","status_trialing":"Prueba","status_terminated":"Finalizada","buy_monthly_note":"Todos los libros, webtoons, lecturas y juegos sin límite + 1 consulta IA al mes + 100 % sin anuncios","buy_annual_note":"Ahorra 30 % · 15 consultas IA al año + 13 ebooks para conservar","buy_monthly_b1":"📚 Libros y webtoons — todos los títulos ilimitados en web, sin anuncios + 1 PDF para conservar cada mes","buy_monthly_b2":"🔮 Cartas natales, tarot y lecturas — lectura profunda + impresión A4/PDF ilimitada, sin anuncios + guardada para siempre en «Mi biblioteca»","buy_monthly_b3":"🤖 Consulta IA de precisión — 1 sesión incluida cada mes (valor 2,99 € · 7 preguntas · también cartas natales, tarot y lecturas para familia, pareja y amigos)","buy_monthly_b4":"🎮 Zona de juegos — todos los juegos sin anuncios + +50 M Monedas automáticas cada medianoche (máx. 500 M) + +3 M al instante en el all-in","buy_monthly_b5":"✨ 0 % de anuncios, banners de afiliados y misiones — pantallas limpias","buy_monthly_b6":"Renovación automática · cancela cuando quieras","buy_annual_b1":"📚 Todos los beneficios mensuales durante un año + 1 libro de regalo al suscribirte + 1 PDF/EPUB cada mes (13 al año)","buy_annual_b2":"🔮 Lecturas y tarot en profundidad + impresión A4/PDF ilimitada, sin anuncios + guardadas para siempre en «Mi biblioteca»","buy_annual_b3":"🤖 Consulta IA de precisión — 3 sesiones de regalo al suscribirte + 1 al mes = 15 sesiones al año (valor 44,85 €)","buy_annual_b4":"🎮 Zona de juegos — todos los juegos sin anuncios + cada medianoche +50 M Monedas (máx. 500 M) + +3 M al instante en el all-in","buy_annual_b5":"✨ 0 % de anuncios, banners de afiliados y misiones · cancela cuando quieras","conv_note":"👑 Suscriptores: 0 % de anuncios, enlaces de afiliados o promos — libros y webtoons ilimitados + PDF para conservar (1/mes · 13/año) · cartas natales y tarot con impresión A4/PDF ilimitada · consulta IA de precisión (1/mes · 15/año) · cada medianoche +50 M Monedas de juego (máx. 500 M) + +3 M al instante en el all-in"}}};
  /* KSM-SUBTERMS-7L-START */
  /* 2026-12-23 #64087/#64098/#64113/#64118/#64123 — 7개국 구독·환불 약관 키(terms_*) 병합 */
  (function () {
    var T = {"ko":{"terms_toggle":"구독·환불 약관 보기","terms_monthly":"월 구독: 매달 전자책 PDF·EPUB 1권 소장 다운로드 — 해지해도 이미 받은 파일은 평생 소장.","terms_annual":"연 구독: 구독 즉시 보너스 1권 + 매달 1권씩 전자책 PDF·EPUB 소장 다운로드 (연 총 13권).","terms_refund_polar":"해외 결제(Polar): 환불 시 이미 다운로드한 전자책 권수만큼 차감한 차액만 부분 환불됩니다.","terms_refund_groble":"국내 결제(그로블): 「전자상거래 등에서의 소비자보호에 관한 법률」 제17조 제2항에 따라 다운로드를 개시한 디지털 콘텐츠는 청약철회(환불)가 제한됩니다.","terms_cancel_where":"구독 관리·해지: 내 계정 또는 앱 설정 맨 아래의 ‘구독 관리·해지’ 링크에서 그로블(국내) · Polar(해외) 공식 구독 관리 화면으로 이동합니다."},"en":{"terms_toggle":"Subscription & refund terms","terms_monthly":"Monthly: 1 e-book PDF & EPUB download to keep every month — files you receive stay yours forever, even after cancelling.","terms_annual":"Annual: 1 bonus book immediately upon subscribing + 1 book every month — 13 e-books PDF & EPUB a year.","terms_refund_polar":"International payments (Polar): refunds are partial — the price of the books already downloaded is deducted from the refund.","terms_refund_groble":"Korean payments (Groble): under Article 17(2) of the Korean Act on Consumer Protection in Electronic Commerce, withdrawal (refund) of digital content is restricted once download has begun.","terms_cancel_where":"Manage or cancel: tap “Manage / cancel subscription” at the very bottom of My Account or App Settings to open the official Groble (Korea) or Polar (international) subscription management page."},"ja":{"terms_toggle":"サブスク・返金規約を見る","terms_monthly":"月額プラン：毎月 電子書籍 PDF・EPUB 1冊を保存ダウンロード — 解約後も受け取ったファイルは永久保存。","terms_annual":"年額プラン：購読即時にボーナス1冊＋毎月1冊ずつ電子書籍 PDF・EPUB を保存ダウンロード（年間合計13冊）。","terms_refund_polar":"海外決済（Polar）：返金時は、すでにダウンロードした電子書籍の冊数分を差し引いた残額のみが一部返金されます。","terms_refund_groble":"韓国決済（Groble）：韓国「電子商取引等における消費者保護に関する法律」第17条第2項により、ダウンロードを開始したデジタルコンテンツはクーリングオフ（返金）が制限されます。","terms_cancel_where":"管理・解約：マイページまたはアプリ設定の最下部にある「サブスクリプションの管理・解約」リンクから、Groble（韓国国内）・Polar（海外）の公式サブスク管理画面へ移動します。"},"zh":{"terms_toggle":"訂閱與退款條款","terms_monthly":"月繳方案：每月可下載保存 1 本電子書 PDF・EPUB — 取消後已取得的檔案仍永久保存。","terms_annual":"年繳方案：訂閱即時贈送 1 本 + 每月 1 本，電子書 PDF・EPUB 下載保存（全年共 13 本）。","terms_refund_polar":"海外付款（Polar）：退款時會扣除已下載的電子書本數，僅退還剩餘差額（部分退款）。","terms_refund_groble":"韓國付款（Groble）：依韓國《電子商務消費者保護法》第17條第2項，數位內容一旦開始下載，即限制撤回申請（退款）。","terms_cancel_where":"管理・取消訂閱：點選「我的帳戶」或應用程式設定最下方的「管理・取消訂閱」連結，即可前往 Groble（韓國）／Polar（海外）官方訂閱管理頁面。"},"de":{"terms_toggle":"Abo- & Rückerstattungsbedingungen","terms_monthly":"Monatlich: jeden Monat 1 E-Book als PDF & EPUB zum Herunterladen und Behalten — bereits erhaltene Dateien bleiben auch nach der Kündigung für immer.","terms_annual":"Jährlich: 1 Bonus-Buch sofort beim Abonnieren + jeden Monat 1 Buch — 13 E-Books als PDF & EPUB pro Jahr.","terms_refund_polar":"Internationale Zahlung (Polar): Bei einer Rückerstattung werden die bereits heruntergeladenen E-Books abgezogen; nur der Differenzbetrag wird teilweise erstattet.","terms_refund_groble":"Zahlung in Korea (Groble): Gemäß Artikel 17 Absatz 2 des koreanischen Gesetzes zum Verbraucherschutz im elektronischen Geschäftsverkehr ist der Widerruf (Rückerstattung) digitaler Inhalte nach Beginn des Downloads eingeschränkt.","terms_cancel_where":"Verwalten / kündigen: Ganz unten in „Mein Konto“ oder den App-Einstellungen öffnet der Link „Abo verwalten · kündigen“ die offizielle Abo-Verwaltung von Groble (Korea) bzw. Polar (international)."},"fr":{"terms_toggle":"Conditions d’abonnement et de remboursement","terms_monthly":"Mensuel : 1 e-book PDF & EPUB à télécharger et conserver chaque mois — les fichiers reçus restent à vous pour toujours, même après résiliation.","terms_annual":"Annuel : 1 livre bonus immédiatement à l’abonnement + 1 livre par mois — 13 e-books PDF & EPUB par an.","terms_refund_polar":"Paiement international (Polar) : le remboursement est partiel — le prix des livres déjà téléchargés est déduit du montant remboursé.","terms_refund_groble":"Paiement en Corée (Groble) : conformément à l’article 17, alinéa 2, de la loi coréenne sur la protection des consommateurs en commerce électronique, le droit de rétractation (remboursement) des contenus numériques est limité dès le début du téléchargement.","terms_cancel_where":"Gérer · résilier : tout en bas de « Mon compte » ou des paramètres de l’application, le lien « Gérer · résilier l’abonnement » ouvre la page officielle de gestion Groble (Corée) / Polar (international)."},"es":{"terms_toggle":"Términos de suscripción y reembolso","terms_monthly":"Mensual: 1 e-book PDF y EPUB para descargar y conservar cada mes — los archivos recibidos son suyos para siempre, incluso tras cancelar.","terms_annual":"Anual: 1 libro de regalo inmediatamente al suscribirse + 1 libro al mes — 13 e-books PDF y EPUB al año.","terms_refund_polar":"Pago internacional (Polar): el reembolso es parcial — se descuenta del importe el precio de los libros ya descargados.","terms_refund_groble":"Pago en Corea (Groble): conforme al artículo 17, apartado 2, de la Ley coreana de protección al consumidor en comercio electrónico, el desistimiento (reembolso) de contenidos digitales queda limitado una vez iniciada la descarga.","terms_cancel_where":"Gestionar · cancelar: al final de «Mi cuenta» o de los ajustes de la app, el enlace «Gestionar · cancelar suscripción» abre la página oficial de gestión de Groble (Corea) / Polar (internacional)."}};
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
    grobleMonthlyUrl: 'https://www.groble.im/products/CF3bEY',
    grobleAnnualUrl: 'https://www.groble.im/products/s3yt9R',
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
    prevOverflow: ''
  };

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
    }).then(function (r) { return r.json(); });
  }

  function applyMember(m) {
    if (!m || typeof m !== 'object') return;
    S.member = m;
    var cached = readCachedMember() || {};
    for (var k in m) if (Object.prototype.hasOwnProperty.call(m, k)) cached[k] = m[k];
    lsSet(LS_MEMBER, JSON.stringify(cached));
  }

  /* ---------- URLs ---------- */
  function polarUrl(base) {
    return base + (base.indexOf('?') >= 0 ? '&' : '?') + 'locale=' + encodeURIComponent(POLAR_LOCALE[S.lang] || 'en');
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
    if (portalKind() === 'groble') return grobleUrlForPlan(S.member && S.member.sub_plan);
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

  /* ---------- top bar ---------- */
  function mountBar() {
    if (S.barEl && S.barEl.parentNode) return;
    var bar = el('div', { class: 'ksm-bar', 'data-ksm': 'bar', role: 'region' });
    var inner = el('div', { class: 'ksm-bar__in' });
    var btn = el('button', { type: 'button', class: 'ksm-bar__btn', 'data-ksm': 'bar-btn' });
    btn.addEventListener('click', function () { openModal(); });
    inner.appendChild(btn);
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

  function openModal() {
    ensureModal();
    if (!S.modalEl.parentNode) {
      S.prevOverflow = document.documentElement.style.overflow;
      document.documentElement.style.overflow = 'hidden';
      document.body.appendChild(S.modalEl);
    }
    S.lastFocus = document.activeElement;
    S.modalEl.hidden = false;
    S.modalEl.classList.add('ksm-open');
    S.view = isSubscribed(S.member) ? 'manage' : 'unsub';
    S.message = '';
    render();
    var closeBtn = $('[data-ksm="close"]', S.modalEl);
    if (closeBtn) { try { closeBtn.focus(); } catch (e) {} }
    updateBar();
    try { document.dispatchEvent(new CustomEvent('ksm:open', { detail: { lang: S.lang, subscribed: isSubscribed(S.member) } })); } catch (e) {}
    if (S.token) refresh(false);
  }

  function closeModal() {
    if (!S.modalEl) return;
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
    if (!S.modalEl) return;
    var title = $('.ksm-dialog__title', S.modalEl);
    var body = $('[data-ksm="body"]', S.modalEl);
    var foot = $('[data-ksm="foot"]', S.modalEl);
    clear(body); clear(foot);
    S.modalEl.setAttribute('data-view', S.view);
    var dlgEl = $('.ksm-dialog', S.modalEl);
    if (dlgEl) { dlgEl.setAttribute('data-view', S.view); dlgEl.setAttribute('aria-labelledby', 'ksm-title'); }

    if (S.view === 'unsub') renderUnsub(title, body, foot);
    else if (S.view === 'manage') renderManage(title, body, foot);
    else if (S.view === 'retention') renderRetention(title, body, foot);
    else if (S.view === 'already') renderAlready(title, body, foot);
    else if (S.view === 'gift') renderGift(title, body, foot);
  }

  function linkBtn(href, label, primary) {
    var a = el('a', { class: 'ksm-btn ' + (primary ? 'ksm-btn--primary' : 'ksm-btn--ghost'), href: href, target: '_blank', rel: 'noopener', 'data-ksm-link': primary ? 'primary' : 'secondary' });
    a.textContent = label;
    return a;
  }
  function actionBtn(label, primary, onClick, attr) {
    var b = el('button', { type: 'button', class: 'ksm-btn ' + (primary ? 'ksm-btn--primary' : 'ksm-btn--ghost') });
    if (attr) for (var k in attr) if (Object.prototype.hasOwnProperty.call(attr, k)) b.setAttribute(k, attr[k]);
    b.textContent = label;
    b.addEventListener('click', onClick);
    return b;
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
    cardM.appendChild(el('div', { class: 'ksm-plan__kicker' }, S.t.monthly_name));
    var priceM = el('div', { class: 'ksm-plan__price' });
    priceM.appendChild(el('span', { class: 'ksm-plan__num' }, S.t.monthly_price));
    priceM.appendChild(el('span', { class: 'ksm-plan__per' }, S.t.monthly_per));
    cardM.appendChild(priceM);
    cardM.appendChild(el('div', { class: 'ksm-plan__note' }, '\u00a0'));
    cardM.appendChild(linkBtn(monthlyUrl(), S.t.monthly_cta, false));

    var cardA = el('div', { class: 'ksm-plan ksm-plan--annual', 'data-ksm': 'plan-annual' });
    cardA.appendChild(el('span', { class: 'ksm-plan__badge', 'data-ksm': 'badge' }, S.t.badge));
    cardA.appendChild(el('div', { class: 'ksm-plan__kicker' }, S.t.annual_name));
    var priceA = el('div', { class: 'ksm-plan__price' });
    priceA.appendChild(el('span', { class: 'ksm-plan__num' }, S.t.annual_price));
    priceA.appendChild(el('span', { class: 'ksm-plan__per' }, S.t.annual_per));
    cardA.appendChild(priceA);
    cardA.appendChild(el('div', { class: 'ksm-plan__note' }, S.t.annual_note));
    cardA.appendChild(linkBtn(annualUrl(), S.t.annual_cta, true));

    grid.appendChild(cardM); grid.appendChild(cardA);
    body.appendChild(grid);

    var ul = el('ul', { class: 'ksm-feats' });
    [S.t.feat1, S.t.feat2, S.t.feat3].forEach(function (x) { ul.appendChild(el('li', null, x)); });
    body.appendChild(ul);

    body.appendChild(el('p', { class: 'ksm-pay', 'data-ksm': 'pay' }, S.t.pay));
    body.appendChild(el('p', { class: 'ksm-small' }, S.t.secure));
    /* KSM-SUBTERMS-HOOK-START */
    try { body.appendChild(subTermsBlock()); } catch (e) {}
    /* KSM-SUBTERMS-HOOK-END */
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

    if (cfg.autoMount !== false) {
      /* 2026-12-22 — 통합 마스터 프레임이 구독 바·3탭을 대신 그린다 */
      if (!window.KORENART_MASTER_FRAME) {
        if (document.body) mountBar();
        else document.addEventListener('DOMContentLoaded', mountBar);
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
      }
    });
    if (S.token) refresh(S.modalEl && S.modalEl.parentNode);
    try { document.dispatchEvent(new CustomEvent('ksm:ready', { detail: { lang: S.lang } })); } catch (e) {}
    return window.KORENART_SUB_MODAL;
  }

  function setLang(lang) {
    var l = normalizeLang(lang) || S.lang;
    S.lang = l;
    S.t = (I18N_DATA.locales && I18N_DATA.locales[l]) || I18N_DATA.locales.en;
    if (document.documentElement) document.documentElement.setAttribute('data-ksm-lang', l);
    updateBar();
    if (S.modalEl && S.modalEl.parentNode) render();
  }

  function setMember(m) { applyMember(m); updateBar(); if (S.modalEl && S.modalEl.parentNode) render(); }

  window.KORENART_SUB_MODAL = {
    version: '2026-12-21',
    locales: LOCALES,
    init: init,
    open: openModal,
    close: closeModal,
    refresh: function () { return refresh(true); },
    setLang: setLang,
    setMember: setMember,
    setToken: function (tok) { S.token = String(tok || ''); lsSet(LS_TOKEN, S.token); return refresh(true); },
    cancelWithGift: doCancelWithGift,
    getState: function () {
      return { lang: S.lang, view: S.view, token: !!S.token, subscribed: isSubscribed(S.member), member: S.member, gift: S.gift, lastGift: S.lastGift, busy: S.busy };
    },
    t: function (key) { return S.t ? S.t[key] : ''; },
    i18n: I18N_DATA
  };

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
