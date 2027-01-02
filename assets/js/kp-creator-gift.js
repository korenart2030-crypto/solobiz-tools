/* ============================================================================
   kp-creator-gift.js — creator_60d 전용 2달(60일) 무료 구독 랜딩 (2027-01-02)
   ----------------------------------------------------------------------------
   · 주소: /play/gift/?c={slug}  (gameok.net/gift?c={slug} → 같은 페이지)
           /gift/{slug} · /play/gift/{slug} 경로 형태도 slug 로 인식
   · 설정: /play/gift/creators.json (크리에이터별 enabled · 이름 · 유튜브 주소)
   · 상태: active(enabled:true) · preview(?preview=1 + preview:true, 비공개 데모)
           disabled(아직 준비 중) · notfound · error  — 가짜 성공 표시 없음
   · 등록 API: GET  {apiBase}/gift/info?slug={slug}   — 채널명·돌아가기 URL·D-day·남은 비율
               POST {apiBase}/gift/claim {slug,email,lang} — 확인 메일 발송(더블 옵트인)
               POST {apiBase}/gift/claim {token}          — 60일 무료 구독 확정 + 세션 쿠키
               apiBase 기본값 '/api' (같은 출처 korenart.kr). 빈 문자열이면 mock(준비 중) 안내만.
   · 7개국(ko·en·ja·zh-Hant·de·fr·es) 현지화. de=du · fr=tu · es=tú.
   ========================================================================== */
(function (w, d) {
  'use strict';
  if (w.KPCreatorGift && w.KPCreatorGift.__ready) return;

  var CFG = w.KPCreatorGiftConfig = w.KPCreatorGiftConfig || {};
  CFG.creatorsUrl = CFG.creatorsUrl || '/play/gift/creators.json';
  if (typeof CFG.apiBase !== 'string') CFG.apiBase = '/api';

  var VERSION = '20270102a';
  var LANGS = ['ko', 'en', 'ja', 'zh', 'de', 'fr', 'es'];
  var LANG_LABEL = { ko: '한국어', en: 'English', ja: '日本語', zh: '中文', de: 'Deutsch', fr: 'Français', es: 'Español' };
  var SLUG_RE = /^[a-z0-9][a-z0-9_-]{0,31}$/;
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  /* ── 7개국 문안 ────────────────────────────────────────────────────────── */
  var TX = {
    ko: {
      htmlLang: 'ko',
      brand: '평생 놀이터',
      title: '{ch}님 시청자 한정 — 2달 무료 구독 | 평생 놀이터',
      meta: '{ch}에서 오신 분 한정 보상 선물. 다양한 콘텐츠를 무료로 이용! 자동결제 0원으로 2달(60일) 무료 구독을 등록하세요. 클릭 후 30일 이내 등록 시 등록일부터 60일 무료.',
      skip: '본문으로 건너뛰기',
      loading: '불러오는 중…',
      loadErrorTitle: '페이지를 불러오지 못했어요',
      loadErrorText: '잠시 후 다시 열어 주세요. 문제가 계속되면 help@gameok.net으로 알려 주세요.',
      notFoundTitle: '링크를 확인해 주세요',
      notFoundText: '크리에이터 전용 링크가 올바르지 않아요. 안내받은 링크를 다시 확인해 주세요.',
      disabledTitle: '이 링크는 아직 준비 중이에요',
      disabledText: '{ch}님 전용 2달 무료 구독 페이지를 지금 준비하고 있어요. 잠시 후 다시 열어 주세요.',
      back: '{ch}님 유튜브로 돌아가기',
      badge: '{ch}에서 오신 분 한정 보상 선물',
      h1: '{ch}에서 오신 분 한정 — 2달 한정 무료 구독 등록 (전원 100%)',
      value: '₩5,800 상당 · 다양한 콘텐츠를 무료로 이용! · 자동결제 0원',
      trust: [
        ['다양한 콘텐츠를 무료로 이용!', '광고 없는 웹·게임·사주·반려친구를 60일 동안 무료로 이용하세요.'],
        ['자동결제 0원', '60일이 끝나도 자동으로 결제되지 않아요.'],
        ['클릭 후 30일 이내 등록', '등록일부터 60일(2달) 무료로 시작해요.']
      ],
      formTitle: '2달 무료 구독 등록',
      formLabel: '이메일 주소',
      placeholder: 'name@example.com',
      button: '2달 무료 구독 등록하기',
      formNote: '1계정 1회 · 새로고침해도 같은 링크가 유효해요.',
      statusMock: '지금은 등록 접수 준비 중이에요. 입력하신 이메일은 저장·전송되지 않았습니다. 접수가 열리면 이 링크로 다시 안내드릴게요.',
      statusErrEmail: '이메일 주소를 확인해 주세요. 예: name@example.com',
      statusErrGeneric: '등록을 확인하지 못했어요. 잠시 후 다시 시도해 주세요.',
      statusBusy: '확인 중…',
      statusSuccess: '등록이 완료됐어요. 이메일로 안내를 보내 드렸어요.',
      inclTitle: '무료 구독에 포함되는 것',
      incl: [
        '광고 없는 쾌적한 웹 이용',
        '사주·운세 A4 인쇄·PDF 깔끔본',
        '캐주얼 게임 18종 힌트·가이드·부활 즉시',
        '반려친구 일하는 강아지·고양이 — 매일 간식 +3개 자동 충전'
      ],
      exclTitle: '솔직하게 알려드려요 — 제외되는 것',
      excl: [
        'AI 정밀 상담·리포트는 제외됩니다 (유료 전용).',
        '실물 전자책 PDF·EPUB 대량 다운로드는 제외됩니다. 웹 열람은 100% 무료예요.'
      ],
      exclMini: '제외: AI 정밀 상담·리포트 · 실물 전자책 PDF/EPUB 대량 다운로드 (웹 열람은 100% 무료)',
      afterTitle: '60일이 끝나면?',
      afterText: '자동결제 0원. 원하시면 월 ₩2,900 구독으로 계속 편하게 쓰시거나, 그냥 무료로 평생 계속 이용하실 수 있어요.',
      howTitle: '이용 방법',
      how: [
        '위 이메일 칸에 주소를 넣고 등록 버튼을 누르면 돼요.',
        '링크를 클릭한 날부터 30일 안에 등록하면, 등록일부터 60일 무료가 시작돼요.',
        '1계정 1회만 받을 수 있고, 새로고침을 눌러도 수량이 늘지 않아요.'
      ],
      boomTitle: '시청자를 빼앗지 않아요',
      boomText: '{ch}님과 저희는 역할이 달라요. 시청자가 보고 싶은 건 {ch}님의 생생한 목소리와 해설이고, 평생 놀이터는 그 이야기를 듣고 직접 손으로 체험하는 무대예요. 언제든 위 버튼으로 {ch}님 유튜브로 돌아갈 수 있어요.',
      footBrand: '평생 놀이터 · gameok.net · help@gameok.net',
      previewTag: '미리보기 모드 (비공개)',
      langLabel: '언어',
      deadline: '등록 마감 D-{dday}',
      slots: '남은 자리 {pct}%',
      statusPending: '이메일로 확인 링크를 보냈어요. 15분 안에 메일의 링크를 눌러 등록을 마쳐 주세요.',
      statusVerifySuccess: '이메일 확인이 끝났어요. 지금부터 60일 동안 무료 혜택을 이용하실 수 있어요!',
      statusVerifyFail: '확인 링크가 만료되었거나 올바르지 않아요. 이메일을 다시 입력해 주세요.',
      statusAlready: '이미 등록된 이메일이에요. 1계정 1회만 등록할 수 있어요.',
      statusFull: '준비된 수량이 모두 소진되었어요.',
      statusClosed: '등록 기간(30일)이 끝났어요.',
      statusRate: '잠시 후 다시 시도해 주세요.',
      closedTitle: '등록 기간이 끝났어요',
      closedText: '링크를 처음 클릭한 날부터 30일이 지나 이 링크의 등록이 마감되었어요.',
      fullTitle: '준비된 수량이 모두 소진되었어요',
      fullText: '{ch}에서 오신 분을 위한 준비 수량이 모두 소진되었어요. 다음 기회에 다시 만나요.',
      verifyDoneTitle: '2달 무료 구독 등록이 완료됐어요!',
      verifyFailTitle: '확인 링크를 확인하지 못했어요'
    },

    en: {
      htmlLang: 'en',
      brand: 'Forever Arcade',
      title: 'For {ch} viewers only — 2 months of free subscription | Forever Arcade',
      meta: 'A limited reward gift for visitors from {ch}. Enjoy varied content free! Register for 2 months (60 days) of free subscription with $0 auto-charge. Register within 30 days of clicking, and your 60 free days start on the day you register.',
      skip: 'Skip to content',
      loading: 'Loading…',
      loadErrorTitle: 'We couldn’t load this page',
      loadErrorText: 'Please open the link again in a moment. If the problem continues, let us know at help@gameok.net.',
      notFoundTitle: 'Please check your link',
      notFoundText: 'This creator link isn’t valid. Please double-check the link you were given.',
      disabledTitle: 'This link isn’t ready yet',
      disabledText: 'We’re getting the 2-month free subscription page ready for {ch}. Please check back soon.',
      back: 'Back to {ch} on YouTube',
      badge: 'A limited reward gift for visitors from {ch}',
      h1: 'For visitors from {ch} only — 2-month free subscription sign-up (100% of you)',
      value: 'Worth $4.40 · Enjoy varied content free! · $0 auto-charge',
      trust: [
        ['Enjoy varied content free!', 'Enjoy ad-free web, games, saju and your pet companion free for 60 days.'],
        ['$0 auto-charge', 'Nothing is charged automatically after 60 days.'],
        ['Register within 30 days of clicking', 'Your 60 free days (2 months) start on the day you register.']
      ],
      formTitle: 'Register for 2 months free',
      formLabel: 'Email address',
      placeholder: 'name@example.com',
      button: 'Get my 2 months free',
      formNote: 'One account, one sign-up · Refreshing keeps the same valid link.',
      statusMock: 'Sign-ups aren’t open just yet. The email you entered was not saved or sent. We’ll let you know through this link as soon as registration opens.',
      statusErrEmail: 'Please check your email address. Example: name@example.com',
      statusErrGeneric: 'We couldn’t confirm your registration. Please try again in a moment.',
      statusBusy: 'Checking…',
      statusSuccess: 'You’re registered. We’ve sent the details to your email.',
      inclTitle: 'What’s included in the free subscription',
      incl: [
        'Ad-free browsing across the site',
        'Clean A4 printable/PDF versions of saju & fortune readings',
        'Instant hints, guides, and revives in all 18 casual games',
        'Your working puppy & cat companion — +3 snacks auto-refilled every day'
      ],
      exclTitle: 'Straight talk — what’s not included',
      excl: [
        'In-depth AI consultations and reports are not included (paid only).',
        'Bulk downloads of full ebook PDF/EPUB files are not included. Reading on the web is 100% free.'
      ],
      exclMini: 'Not included: in-depth AI consultations & reports · bulk ebook PDF/EPUB downloads (reading on the web is 100% free)',
      afterTitle: 'What happens after 60 days?',
      afterText: '$0 auto-charge. If you’d like to keep going comfortably, continue for $2.20 a month — or simply keep using it free forever.',
      howTitle: 'How it works',
      how: [
        'Enter your email in the box above and tap the register button.',
        'Register within 30 days of clicking this link, and your 60 free days start on the day you register.',
        'One sign-up per account — refreshing won’t add more.'
      ],
      boomTitle: 'We don’t take your audience',
      boomText: '{ch} and we play different roles. Viewers come to {ch} for the lively voice and commentary; Forever Arcade is simply the hands-on playground where they try things themselves. You can return to {ch} on YouTube anytime with the button above.',
      footBrand: 'Forever Arcade · gameok.net · help@gameok.net',
      previewTag: 'Preview mode (private)',
      langLabel: 'Language',
      deadline: 'Sign-up closes D-{dday}',
      slots: 'Slots left {pct}%',
      statusPending: 'We’ve sent a confirmation link to your email. Tap it within 15 minutes to finish.',
      statusVerifySuccess: 'Your email is confirmed. Your 60 days of free benefits start now!',
      statusVerifyFail: 'This confirmation link has expired or is invalid. Please enter your email again.',
      statusAlready: 'This email is already registered. One sign-up per account.',
      statusFull: 'All available spots have been claimed.',
      statusClosed: 'The 30-day sign-up window has closed.',
      statusRate: 'Please try again in a moment.',
      closedTitle: 'The sign-up window has closed',
      closedText: 'Sign-ups for this link closed 30 days after the first click.',
      fullTitle: 'All spots have been claimed',
      fullText: 'All the spots prepared for visitors from {ch} have been claimed. See you next time.',
      verifyDoneTitle: 'Your 2 months free are now active!',
      verifyFailTitle: 'We couldn’t confirm this link'
    },

    ja: {
      htmlLang: 'ja',
      brand: '生涯あそび場',
      title: '{ch}さまの視聴者限定 — 2か月無料サブスク | 生涯あそび場',
      meta: '{ch}からお越しの方限定の特別ギフト。多彩なコンテンツを無料で利用！自動課金 0円で2か月（60日）の無料サブスクを登録できます。クリックから30日以内に登録すると、登録日から60日間無料です。',
      skip: '本文へスキップ',
      loading: '読み込み中…',
      loadErrorTitle: 'ページを読み込めませんでした',
      loadErrorText: 'しばらくしてからもう一度お開きください。続く場合は help@gameok.net までお知らせください。',
      notFoundTitle: 'リンクをご確認ください',
      notFoundText: 'クリエイター専用リンクが正しくありません。案内されたリンクをもう一度ご確認ください。',
      disabledTitle: 'このリンクはまだ準備中です',
      disabledText: '{ch}さん専用の2か月無料サブスクページを準備しています。もう少ししてからもう一度お開きください。',
      back: '{ch}さんのYouTubeに戻る',
      badge: '{ch}からお越しの方限定の特別ギフト',
      h1: '{ch}からお越しの方限定 — 2か月限定無料サブスク登録（全員100%）',
      value: '¥720相当 · 多彩なコンテンツを無料で利用！ · 自動課金 0円',
      trust: [
        ['多彩なコンテンツを無料で利用！', '広告なしのWeb・ゲーム・四柱・おやつを60日間無料でご利用いただけます。'],
        ['自動課金 0円', '60日が終わっても自動で課金されません。'],
        ['クリックから30日以内に登録', '登録日から60日間（2か月）無料で使えます。']
      ],
      formTitle: '2か月無料サブスク登録',
      formLabel: 'メールアドレス',
      placeholder: 'name@example.com',
      button: '2か月無料で登録する',
      formNote: '1アカウント1回 · 更新しても同じリンクが有効です。',
      statusMock: '現在、登録受付の準備中です。入力されたメールアドレスは保存・送信されていません。受付開始後、このリンクから改めてご案内します。',
      statusErrEmail: 'メールアドレスをご確認ください。例：name@example.com',
      statusErrGeneric: '登録を確認できませんでした。しばらくしてからもう一度お試しください。',
      statusBusy: '確認中…',
      statusSuccess: '登録が完了しました。メールでご案内をお送りしました。',
      inclTitle: '無料サブスクに含まれるもの',
      incl: [
        '広告なしの快適なWeb閲覧',
        '四柱推命・運勢のA4印刷／PDFきれい版',
        'カジュアルゲーム18種のヒント・ガイド・復活がすぐ使える',
        'お仕事わんにゃんコンパニオン — 毎日おやつ+3個が自動チャージ'
      ],
      exclTitle: '正直にお伝えします — 含まれないもの',
      excl: [
        'AI精密相談・レポートは対象外です（有料専用）。',
        '電子書籍の実ファイルPDF・EPUBの一括ダウンロードは対象外です。Web閲覧は100%無料です。'
      ],
      exclMini: '対象外：AI精密相談・レポート · 電子書籍PDF/EPUBの一括ダウンロード（Web閲覧は100%無料）',
      afterTitle: '60日が過ぎたら？',
      afterText: '自動課金 0円。続けて快適に使いたい方は月額 ¥360 のサブスク、そのままでよければ無料のまま生涯ずっと使えます。',
      howTitle: 'ご利用の流れ',
      how: [
        '上のメール欄にアドレスを入れて、登録ボタンを押すだけです。',
        'リンクをクリックした日から30日以内に登録すると、登録日から60日間無料が始まります。',
        '1アカウント1回まで。更新ボタンを押しても増えません。'
      ],
      boomTitle: '視聴者を奪うことはありません',
      boomText: '{ch}さんと私たちは役割が違います。視聴者が見たいのは{ch}さんの生きた声と解説で、生涯あそび場はその話を聞いて実際に手を動かして試す場所です。上のボタンからいつでも{ch}さんのYouTubeに戻れます。',
      footBrand: '生涯あそび場 · gameok.net · help@gameok.net',
      previewTag: 'プレビューモード（非公開）',
      langLabel: '言語',
      deadline: '登録締切 D-{dday}',
      slots: '残り枠 {pct}%',
      statusPending: '確認リンクをメールで送りました。15分以内にメールのリンクを押して登録を完了してください。',
      statusVerifySuccess: 'メール確認が完了しました。今から60日間、無料特典をご利用いただけます！',
      statusVerifyFail: '確認リンクの有効期限が切れているか、正しくありません。メールアドレスをもう一度入力してください。',
      statusAlready: 'すでに登録済みのメールアドレスです。1アカウント1回までです。',
      statusFull: '用意された枠がすべてなくなりました。',
      statusClosed: '登録期間（30日）が終了しました。',
      statusRate: 'しばらくしてからもう一度お試しください。',
      closedTitle: '登録期間が終了しました',
      closedText: 'リンクを最初にクリックした日から30日が過ぎたため、このリンクの登録は終了しました。',
      fullTitle: '用意された枠がなくなりました',
      fullText: '{ch}からお越しの方のための枠がすべてなくなりました。また次の機会に。',
      verifyDoneTitle: '2か月無料サブスクの登録が完了しました！',
      verifyFailTitle: '確認リンクを確認できませんでした'
    },

    zh: {
      htmlLang: 'zh-Hant',
      brand: '終身遊樂場',
      title: '{ch} 觀眾限定 — 2 個月免費訂閱 | 終身遊樂場',
      meta: '從 {ch} 來的觀眾限定獎勵禮物。多元內容免費使用！自動扣款 NT$0，即可註冊 2 個月（60 天）免費訂閱。點擊後 30 天內註冊，從註冊當天起免費 60 天。',
      skip: '跳至主要內容',
      loading: '載入中…',
      loadErrorTitle: '無法載入此頁面',
      loadErrorText: '請稍後再打開連結。如果問題持續發生，請透過 help@gameok.net 告訴我們。',
      notFoundTitle: '請確認連結',
      notFoundText: '創作者專屬連結不正確，請再確認你收到的連結。',
      disabledTitle: '這個連結還在準備中',
      disabledText: '我們正在為 {ch} 準備專屬的 2 個月免費訂閱頁面，請稍後再打開。',
      back: '回到 {ch} 的 YouTube',
      badge: '從 {ch} 來的觀眾限定獎勵禮物',
      h1: '從 {ch} 來的觀眾限定 — 2 個月限定免費訂閱註冊（全員 100%）',
      value: '價值 NT$160 · 多元內容免費使用！ · 自動扣款 NT$0',
      trust: [
        ['多元內容免費使用！', '無廣告的網頁、遊戲、八字與寵物夥伴，60 天內免費使用。'],
        ['自動扣款 NT$0', '60 天結束後，不會自動扣款。'],
        ['點擊後 30 天內註冊', '從註冊當天起，免費使用 60 天（2 個月）。']
      ],
      formTitle: '2 個月免費訂閱註冊',
      formLabel: '電子郵件地址',
      placeholder: 'name@example.com',
      button: '免費註冊 2 個月',
      formNote: '1 個帳號限 1 次 · 重新整理後，同一個連結仍然有效。',
      statusMock: '目前註冊受理還在準備中。你輸入的電子郵件不會被儲存或傳送。受理開放後，我們會再透過這個連結通知你。',
      statusErrEmail: '請確認電子郵件地址。例如：name@example.com',
      statusErrGeneric: '無法確認你的註冊，請稍後再試一次。',
      statusBusy: '確認中…',
      statusSuccess: '註冊完成了，我們已把說明寄到你的電子郵件。',
      inclTitle: '免費訂閱包含',
      incl: [
        '無廣告的順暢網頁瀏覽',
        '八字命理・運勢的 A4 列印／PDF 清爽版',
        '18 款休閒遊戲的提示、攻略、復活立即使用',
        '陪你工作的狗狗・貓咪 — 每天自動補充零食 +3 個'
      ],
      exclTitle: '老實告訴你 — 不包含',
      excl: [
        'AI 深度諮詢・報告不包含在內（需另行付費）。',
        '電子書實體 PDF・EPUB 大量下載不包含在內。網頁閱讀 100% 免費。'
      ],
      exclMini: '不包含：AI 深度諮詢・報告 · 電子書 PDF/EPUB 大量下載（網頁閱讀 100% 免費）',
      afterTitle: '60 天結束後呢？',
      afterText: '自動扣款 NT$0。想繼續舒服使用，可以改成每月 NT$80 訂閱；或者就這樣免費一直用下去。',
      howTitle: '使用方式',
      how: [
        '在上面填入電子郵件，按一下註冊按鈕就好。',
        '點擊連結後 30 天內完成註冊，從註冊當天起免費 60 天。',
        '每個帳號限 1 次，重新整理也不會多拿。'
      ],
      boomTitle: '我們不會搶走你的觀眾',
      boomText: '{ch} 和我們的角色不同。觀眾想聽的是 {ch} 充滿活力的聲音與講解，終身遊樂場只是讓大家聽完之後親手試玩的舞台。隨時都可以按上面的按鈕回到 {ch} 的 YouTube。',
      footBrand: '終身遊樂場 · gameok.net · help@gameok.net',
      previewTag: '預覽模式（未公開）',
      langLabel: '語言',
      deadline: '註冊截止 D-{dday}',
      slots: '剩餘名額 {pct}%',
      statusPending: '我們已把確認連結寄到你的電子郵件，請在 15 分鐘內點開連結完成註冊。',
      statusVerifySuccess: '電子郵件確認完成，從現在起 60 天內可以使用免費權益！',
      statusVerifyFail: '確認連結已過期或不正確，請重新輸入電子郵件。',
      statusAlready: '這個電子郵件已經註冊過，每個帳號限 1 次。',
      statusFull: '準備的名額已全部用完。',
      statusClosed: '註冊期間（30 天）已結束。',
      statusRate: '請稍後再試一次。',
      closedTitle: '註冊期間已結束',
      closedText: '從第一次點擊連結當天起已過 30 天，這個連結的註冊已截止。',
      fullTitle: '名額已全部用完',
      fullText: '為 {ch} 觀眾準備的名額已全部用完，下次再見。',
      verifyDoneTitle: '2 個月免費訂閱註冊完成！',
      verifyFailTitle: '無法確認這個連結'
    },

    de: {
      htmlLang: 'de',
      brand: 'Lebenslanger Lern- & Spielplatz',
      title: 'Nur für Zuschauer von {ch} — 2 Monate Gratis-Abo | Lebenslanger Lern- & Spielplatz',
      meta: 'Ein begrenztes Dankeschön-Geschenk für Besucher von {ch}. Vielfältige Inhalte gratis! Registriere dich für 2 Monate (60 Tage) Gratis-Abo – 0 € automatische Abbuchung. Registriere dich binnen 30 Tagen nach dem Klick, dann starten deine 60 Gratis-Tage am Tag der Registrierung.',
      skip: 'Zum Inhalt springen',
      loading: 'Wird geladen…',
      loadErrorTitle: 'Die Seite konnte nicht geladen werden',
      loadErrorText: 'Bitte öffne den Link gleich noch einmal. Wenn das Problem bleibt, schreib uns an help@gameok.net.',
      notFoundTitle: 'Bitte prüfe deinen Link',
      notFoundText: 'Dieser Creator-Link ist nicht gültig. Bitte prüfe den Link, den du bekommen hast.',
      disabledTitle: 'Dieser Link ist noch nicht bereit',
      disabledText: 'Wir bereiten die Seite für das 2-Monats-Gratis-Abo für {ch} gerade vor. Schau bitte bald wieder vorbei.',
      back: 'Zurück zu {ch} auf YouTube',
      badge: 'Ein begrenztes Dankeschön-Geschenk für Besucher von {ch}',
      h1: 'Nur für Besucher von {ch} — 2 Monate Gratis-Abo registrieren (alle 100 %)',
      value: '4,20 € Wert · Vielfältige Inhalte gratis! · 0 € automatische Abbuchung',
      trust: [
        ['Vielfältige Inhalte gratis!', 'Werbefreies Web, Spiele, Saju und deinen Tier-Begleiter 60 Tage lang gratis nutzen.'],
        ['0 € automatische Abbuchung', 'Nach 60 Tagen wird nichts automatisch abgebucht.'],
        ['Binnen 30 Tagen nach dem Klick registrieren', 'Deine 60 Gratis-Tage (2 Monate) starten am Tag der Registrierung.']
      ],
      formTitle: '2 Monate gratis registrieren',
      formLabel: 'E-Mail-Adresse',
      placeholder: 'name@example.com',
      button: '2 Monate gratis sichern',
      formNote: '1 Konto, 1 Registrierung · Beim Neuladen bleibt derselbe Link gültig.',
      statusMock: 'Die Anmeldung ist noch in Vorbereitung. Deine eingegebene E-Mail-Adresse wurde nicht gespeichert oder gesendet. Sobald es losgeht, informieren wir dich über diesen Link.',
      statusErrEmail: 'Bitte prüfe deine E-Mail-Adresse. Beispiel: name@example.com',
      statusErrGeneric: 'Wir konnten deine Registrierung nicht bestätigen. Bitte versuche es gleich noch einmal.',
      statusBusy: 'Wird geprüft…',
      statusSuccess: 'Du bist registriert. Wir haben dir die Infos per E-Mail geschickt.',
      inclTitle: 'Das ist im Gratis-Abo enthalten',
      incl: [
        'Werbefreies, entspanntes Surfen auf der Website',
        'Saubere A4-Druck-/PDF-Versionen deiner Saju- und Glücksdeutungen',
        'Sofort Hinweise, Guides und Wiederbelebungen in allen 18 Casual-Games',
        'Dein arbeitender Hund & deine Katze — jeden Tag +3 Snacks automatisch aufgefüllt'
      ],
      exclTitle: 'Ganz ehrlich — das ist nicht enthalten',
      excl: [
        'KI-Tiefenberatungen und -Reports sind nicht enthalten (nur kostenpflichtig).',
        'Massen-Downloads von E-Book-PDF/EPUB-Dateien sind nicht enthalten. Das Lesen im Web ist zu 100 % gratis.'
      ],
      exclMini: 'Nicht enthalten: KI-Tiefenberatungen & -Reports · E-Book-PDF/EPUB-Massendownloads (Lesen im Web zu 100 % gratis)',
      afterTitle: 'Was passiert nach 60 Tagen?',
      afterText: '0 € automatische Abbuchung. Wenn du entspannt weitermachen willst, kostet das Abo 2,10 € im Monat — oder du nutzt alles einfach lebenslang gratis weiter.',
      howTitle: 'So funktioniert’s',
      how: [
        'Trag deine E-Mail oben ins Feld ein und tippe auf Registrieren.',
        'Registriere dich binnen 30 Tagen nach dem Klick — dann starten deine 60 Gratis-Tage am Tag der Registrierung.',
        'Eine Registrierung pro Konto — Neuladen bringt nichts zusätzlich.'
      ],
      boomTitle: 'Wir nehmen dir keine Zuschauer weg',
      boomText: '{ch} und wir haben unterschiedliche Rollen. Deine Zuschauer schauen wegen deiner lebendigen Stimme und deiner Kommentare; der Lebenslange Lern- & Spielplatz ist nur die Spielwiese zum direkten Ausprobieren. Mit dem Button oben kommst du jederzeit zurück zu {ch} auf YouTube.',
      footBrand: 'Lebenslanger Lern- & Spielplatz · gameok.net · help@gameok.net',
      previewTag: 'Vorschaumodus (privat)',
      langLabel: 'Sprache',
      deadline: 'Anmeldeschluss D-{dday}',
      slots: 'Plätze übrig {pct} %',
      statusPending: 'Wir haben dir einen Bestätigungslink per E-Mail geschickt. Tippe ihn innerhalb von 15 Minuten an, um fertig zu werden.',
      statusVerifySuccess: 'Deine E-Mail ist bestätigt. Deine 60 Gratis-Tage starten jetzt!',
      statusVerifyFail: 'Dieser Bestätigungslink ist abgelaufen oder ungültig. Bitte gib deine E-Mail noch einmal ein.',
      statusAlready: 'Diese E-Mail ist bereits registriert. Eine Registrierung pro Konto.',
      statusFull: 'Alle verfügbaren Plätze sind vergeben.',
      statusClosed: 'Die 30-tägige Anmeldefrist ist abgelaufen.',
      statusRate: 'Bitte versuche es gleich noch einmal.',
      closedTitle: 'Die Anmeldefrist ist abgelaufen',
      closedText: 'Die Anmeldung über diesen Link ist 30 Tage nach dem ersten Klick abgelaufen.',
      fullTitle: 'Alle Plätze sind vergeben',
      fullText: 'Alle Plätze für Besucher von {ch} sind vergeben. Bis zum nächsten Mal.',
      verifyDoneTitle: 'Dein 2-Monats-Gratis-Abo ist aktiv!',
      verifyFailTitle: 'Der Link konnte nicht bestätigt werden'
    },

    fr: {
      htmlLang: 'fr',
      brand: 'Apprendre et jouer toute la vie',
      title: 'Réservé aux spectateurs de {ch} — 2 mois d’abonnement gratuit | Apprendre et jouer toute la vie',
      meta: 'Un cadeau de bienvenue réservé aux visiteurs de {ch}. Contenus variés gratuits ! Inscris-toi pour 2 mois (60 jours) d’abonnement gratuit : 0 € de prélèvement automatique. Inscris-toi dans les 30 jours après le clic, et tes 60 jours gratuits commencent le jour de l’inscription.',
      skip: 'Aller au contenu',
      loading: 'Chargement…',
      loadErrorTitle: 'Impossible de charger cette page',
      loadErrorText: 'Rouvre le lien dans un instant. Si le problème persiste, écris-nous à help@gameok.net.',
      notFoundTitle: 'Vérifie ton lien',
      notFoundText: 'Ce lien créateur n’est pas valide. Vérifie le lien qu’on t’a transmis.',
      disabledTitle: 'Ce lien n’est pas encore prêt',
      disabledText: 'On prépare la page d’abonnement gratuit 2 mois réservée à {ch}. Reviens un peu plus tard.',
      back: 'Retour sur la chaîne YouTube de {ch}',
      badge: 'Un cadeau de bienvenue réservé aux visiteurs de {ch}',
      h1: 'Réservé aux visiteurs de {ch} — inscris-toi pour 2 mois d’abonnement gratuit (tous à 100 %)',
      value: '4,20 € de valeur · Contenus variés gratuits ! · 0 € de prélèvement automatique',
      trust: [
        ['Contenus variés gratuits !', 'Profite sans pub du web, des jeux, du saju et de ton compagnon pendant 60 jours.'],
        ['0 € de prélèvement automatique', 'Rien n’est prélevé automatiquement après les 60 jours.'],
        ['Inscris-toi dans les 30 jours après le clic', 'Tes 60 jours gratuits (2 mois) commencent le jour de l’inscription.']
      ],
      formTitle: 'Inscription aux 2 mois gratuits',
      formLabel: 'Adresse e-mail',
      placeholder: 'name@example.com',
      button: 'Profiter de 2 mois gratuits',
      formNote: '1 compte, 1 inscription · Même en rechargeant, le lien reste valable.',
      statusMock: 'Les inscriptions ne sont pas encore ouvertes. L’adresse e-mail que tu as saisie n’a pas été enregistrée ni envoyée. On te prévient par ce lien dès que c’est prêt.',
      statusErrEmail: 'Vérifie ton adresse e-mail. Exemple : name@example.com',
      statusErrGeneric: 'On n’a pas pu confirmer ton inscription. Réessaie dans un instant.',
      statusBusy: 'Vérification…',
      statusSuccess: 'Ton inscription est confirmée. On t’a envoyé les infos par e-mail.',
      inclTitle: 'Ce qui est inclus dans l’abonnement gratuit',
      incl: [
        'Navigation sans publicité sur le site',
        'Versions A4 imprimables/PDF propres de tes lectures saju et horoscope',
        'Indices, guides et reprises immédiats dans les 18 jeux casual',
        'Ton chien et ton chat qui travaillent — +3 friandises rechargées chaque jour automatiquement'
      ],
      exclTitle: 'En toute franchise — ce qui n’est pas inclus',
      excl: [
        'Les consultations et rapports IA approfondis ne sont pas inclus (payant uniquement).',
        'Le téléchargement en masse des fichiers PDF/EPUB des ebooks n’est pas inclus. La lecture en ligne est 100 % gratuite.'
      ],
      exclMini: 'Non inclus : consultations et rapports IA approfondis · téléchargements en masse des PDF/EPUB d’ebooks (lecture en ligne 100 % gratuite)',
      afterTitle: 'Et après les 60 jours ?',
      afterText: '0 € de prélèvement automatique. Si tu veux continuer confortablement, l’abonnement coûte 2,10 € par mois — ou tu continues simplement gratuitement à vie.',
      howTitle: 'Comment ça marche',
      how: [
        'Entre ton e-mail dans le champ ci-dessus et appuie sur le bouton d’inscription.',
        'Inscris-toi dans les 30 jours après avoir cliqué : tes 60 jours gratuits démarrent le jour de l’inscription.',
        'Une seule inscription par compte — recharger la page n’en ajoute pas.'
      ],
      boomTitle: 'On ne te vole pas ton audience',
      boomText: '{ch} et nous, on a des rôles différents. Ton public regarde {ch} pour la voix vivante et les commentaires ; Apprendre et jouer toute la vie, c’est juste le terrain où chacun essaie lui-même. Avec le bouton ci-dessus, tu peux revenir à tout moment sur la chaîne YouTube de {ch}.',
      footBrand: 'Apprendre et jouer toute la vie · gameok.net · help@gameok.net',
      previewTag: 'Mode aperçu (privé)',
      langLabel: 'Langue',
      deadline: 'Clôture des inscriptions D-{dday}',
      slots: 'Places restantes {pct} %',
      statusPending: 'On t’a envoyé un lien de confirmation par e-mail. Appuie dessus dans les 15 minutes pour terminer.',
      statusVerifySuccess: 'Ton e-mail est confirmé. Tes 60 jours d’avantages gratuits commencent maintenant !',
      statusVerifyFail: 'Ce lien de confirmation a expiré ou n’est pas valide. Saisis ton e-mail à nouveau.',
      statusAlready: 'Cet e-mail est déjà inscrit. Une seule inscription par compte.',
      statusFull: 'Toutes les places disponibles ont été prises.',
      statusClosed: 'La période d’inscription de 30 jours est terminée.',
      statusRate: 'Réessaie dans un instant.',
      closedTitle: 'La période d’inscription est terminée',
      closedText: 'Les inscriptions via ce lien sont closes 30 jours après le premier clic.',
      fullTitle: 'Toutes les places ont été prises',
      fullText: 'Toutes les places prévues pour les visiteurs de {ch} ont été prises. À la prochaine !',
      verifyDoneTitle: 'Ton abonnement gratuit 2 mois est actif !',
      verifyFailTitle: 'Impossible de confirmer ce lien'
    },

    es: {
      htmlLang: 'es',
      brand: 'Aprende y juega toda la vida',
      title: 'Solo para espectadores de {ch} — 2 meses de suscripción gratis | Aprende y juega toda la vida',
      meta: 'Un regalo de bienvenida solo para quienes vienen de {ch}. ¡Contenido variado gratis! Regístrate para 2 meses (60 días) de suscripción gratis: 0 € de cargo automático. Regístrate dentro de los 30 días tras el clic y tus 60 días gratis empiezan el día del registro.',
      skip: 'Saltar al contenido',
      loading: 'Cargando…',
      loadErrorTitle: 'No se pudo cargar esta página',
      loadErrorText: 'Vuelve a abrir el enlace en un momento. Si el problema sigue, escríbenos a help@gameok.net.',
      notFoundTitle: 'Revisa tu enlace',
      notFoundText: 'Este enlace de creador no es válido. Comprueba el enlace que te pasaron.',
      disabledTitle: 'Este enlace aún no está listo',
      disabledText: 'Estamos preparando la página de suscripción gratis de 2 meses para {ch}. Vuelve a entrar en un rato.',
      back: 'Volver al YouTube de {ch}',
      badge: 'Un regalo de bienvenida solo para quienes vienen de {ch}',
      h1: 'Solo para quienes vienen de {ch} — regístrate para 2 meses de suscripción gratis (todos al 100 %)',
      value: '4,20 € de valor · ¡Contenido variado gratis! · 0 € de cargo automático',
      trust: [
        ['¡Contenido variado gratis!', 'Disfruta 60 días gratis del web sin anuncios, juegos, saju y tu compañero.'],
        ['0 € de cargo automático', 'No se cobra nada automáticamente al terminar los 60 días.'],
        ['Regístrate dentro de los 30 días tras el clic', 'Tus 60 días gratis (2 meses) empiezan el día en que te registras.']
      ],
      formTitle: 'Registro para los 2 meses gratis',
      formLabel: 'Correo electrónico',
      placeholder: 'name@example.com',
      button: 'Quiero mis 2 meses gratis',
      formNote: '1 cuenta, 1 registro · Aunque recargues, el mismo enlace sigue valiendo.',
      statusMock: 'El registro aún no está abierto. Tu correo no se guardó ni se envió. Te avisaremos por este enlace en cuanto abra.',
      statusErrEmail: 'Revisa tu correo electrónico. Ejemplo: name@example.com',
      statusErrGeneric: 'No pudimos confirmar tu registro. Inténtalo de nuevo en un momento.',
      statusBusy: 'Comprobando…',
      statusSuccess: 'Ya estás registrado. Te hemos enviado los detalles por correo.',
      inclTitle: 'Lo que incluye la suscripción gratis',
      incl: [
        'Navegación web sin anuncios',
        'Versiones limpias en A4 imprimible/PDF de tus lecturas de saju y fortuna',
        'Pistas, guías y vidas extra al instante en los 18 juegos casual',
        'Tu perro y tu gato trabajadores — +3 snacks recargados solos cada día'
      ],
      exclTitle: 'Te lo contamos con sinceridad — lo que no incluye',
      excl: [
        'Las consultas e informes de IA a fondo no se incluyen (solo de pago).',
        'La descarga masiva de archivos PDF/EPUB de los ebooks no se incluye. Leer en la web es 100 % gratis.'
      ],
      exclMini: 'No incluye: consultas e informes de IA a fondo · descargas masivas de PDF/EPUB de ebooks (leer en la web es 100 % gratis)',
      afterTitle: '¿Qué pasa después de los 60 días?',
      afterText: '0 € de cargo automático. Si quieres seguir cómodamente, puedes continuar por 2,10 € al mes — o simplemente seguir usándolo gratis para siempre.',
      howTitle: 'Cómo funciona',
      how: [
        'Escribe tu correo en el campo de arriba y pulsa el botón de registro.',
        'Regístrate dentro de los 30 días tras hacer clic y tus 60 días gratis empiezan el día del registro.',
        'Un solo registro por cuenta — recargar no suma más.'
      ],
      boomTitle: 'No te quitamos a tu audiencia',
      boomText: '{ch} y nosotros tenemos papeles distintos. Tu audiencia te ve por tu voz viva y tus comentarios; Aprende y juega toda la vida es solo el sitio donde tu audiencia lo prueba en persona. Puedes volver a tu canal de {ch} en YouTube cuando quieras con el botón de arriba.',
      footBrand: 'Aprende y juega toda la vida · gameok.net · help@gameok.net',
      previewTag: 'Modo vista previa (privado)',
      langLabel: 'Idioma',
      deadline: 'Cierre de registro D-{dday}',
      slots: 'Lugares restantes {pct} %',
      statusPending: 'Te hemos enviado un enlace de confirmación por correo. Púlsalo en los próximos 15 minutos para terminar.',
      statusVerifySuccess: 'Tu correo está confirmado. ¡Tus 60 días de ventajas gratis empiezan ahora!',
      statusVerifyFail: 'Este enlace de confirmación ha caducado o no es válido. Vuelve a escribir tu correo.',
      statusAlready: 'Este correo ya está registrado. Un solo registro por cuenta.',
      statusFull: 'Se han agotado todas las plazas disponibles.',
      statusClosed: 'El plazo de registro de 30 días ha terminado.',
      statusRate: 'Inténtalo de nuevo en un momento.',
      closedTitle: 'El plazo de registro ha terminado',
      closedText: 'El registro con este enlace se cerró 30 días después del primer clic.',
      fullTitle: 'Se agotaron todas las plazas',
      fullText: 'Se agotaron todas las plazas para quienes vienen de {ch}. ¡Hasta la próxima!',
      verifyDoneTitle: '¡Tu suscripción gratis de 2 meses ya está activa!',
      verifyFailTitle: 'No pudimos confirmar este enlace'
    }
  };

  /* ── 상태 ───────────────────────────────────────────────────────────────── */
  var state = { lang: 'ko', slug: '', entry: null, mode: 'loading', preview: false, info: null, verify: '' };
  var viewSent = {};

  /* ── 도우미 ─────────────────────────────────────────────────────────────── */
  function $(id) { return d.getElementById(id); }
  function txt(el, s) { if (el) el.textContent = s == null ? '' : String(s); }
  function fmt(s, ch) { return String(s == null ? '' : s).split('{ch}').join(ch == null ? '' : String(ch)); }
  function fmtNum(s, n) { return String(s == null ? '' : s).split('{dday}').join(String(n)).split('{pct}').join(String(n)); }
  function apiUrl() { return String(CFG.apiBase || '/api').replace(/\/+$/, ''); }
  function qp(name) { try { return new URLSearchParams(w.location.search).get(name) || ''; } catch (e) { return ''; } }
  function metaDesc() { return d.querySelector('meta[name="description"]'); }

  function normLang(v) {
    v = String(v || '').trim().toLowerCase().replace(/_/g, '-');
    if (!v) return '';
    if (v === 'zh' || v.indexOf('zh-') === 0) return 'zh';
    if (/^(ko|kr)/.test(v)) return 'ko';
    if (/^(ja|jp)/.test(v)) return 'ja';
    if (/^en/.test(v)) return 'en';
    if (/^de/.test(v)) return 'de';
    if (/^fr/.test(v)) return 'fr';
    if (/^es/.test(v)) return 'es';
    return '';
  }

  function detectLang(entry) {
    var q = normLang(qp('lang') || qp('hl'));
    if (q) return q;
    var nav = '';
    try {
      var navi = w.navigator || {};
      var list = (navi.languages && navi.languages.length) ? navi.languages : [navi.language || ''];
      for (var i = 0; i < list.length && !nav; i++) nav = normLang(list[i]);
    } catch (e) {}
    if (nav) return nav;
    if (entry && entry.lang) { var el = normLang(entry.lang); if (el) return el; }
    return 'en';
  }

  function detectSlug() {
    var q = String(qp('c') || qp('creator') || '').trim().toLowerCase();
    if (q) return q;
    var p = String(w.location.pathname || '');
    var m = p.match(/\/(?:play\/)?gift\/([A-Za-z0-9][A-Za-z0-9_-]{0,31})(?:\/|$)/);
    if (m) return m[1].toLowerCase();
    return '';
  }

  function pickName(entry, lang) {
    if (!entry) return '';
    var n = entry.name;
    if (typeof n === 'string') return n.trim();
    if (n && typeof n === 'object') {
      var keys = [lang];
      if (lang === 'zh') keys = keys.concat(['zh-Hant', 'zh-hant', 'zh-Hant-TW', 'zh']);
      keys = keys.concat(['en', 'ko']);
      for (var i = 0; i < keys.length; i++) {
        if (typeof n[keys[i]] === 'string' && n[keys[i]].trim()) return n[keys[i]].trim();
      }
      for (var k in n) {
        if (Object.prototype.hasOwnProperty.call(n, k) && typeof n[k] === 'string' && n[k].trim()) return n[k].trim();
      }
    }
    return entry.slug ? String(entry.slug) : '';
  }

  function safeYoutube(u) {
    u = String(u || '').trim();
    return /^https:\/\/(www\.)?(youtube\.com|youtu\.be)\//i.test(u) ? u : '';
  }

  function track(name, params) {
    try { if (typeof w.gtag === 'function') w.gtag('event', name, params || {}); } catch (e) {}
  }

  /* ── 공통 크롬(제목·언어칩·브랜드·미리보기 표시) ───────────────────────── */
  function applyChrome() {
    var T = TX[state.lang] || TX.en;
    var active = (state.mode === 'active' || state.mode === 'preview');
    var ch = state.entry ? (pickName(state.entry, state.lang) || state.slug) : '';
    var headTitle;
    if (active) headTitle = fmt(T.title, ch);
    else if (state.mode === 'disabled') headTitle = T.disabledTitle + ' | ' + T.brand;
    else if (state.mode === 'closed') headTitle = T.closedTitle + ' | ' + T.brand;
    else if (state.mode === 'full') headTitle = T.fullTitle + ' | ' + T.brand;
    else if (state.mode === 'verified') headTitle = T.verifyDoneTitle + ' | ' + T.brand;
    else if (state.mode === 'verifyfail') headTitle = T.verifyFailTitle + ' | ' + T.brand;
    else if (state.mode === 'error') headTitle = T.loadErrorTitle + ' | ' + T.brand;
    else headTitle = T.notFoundTitle + ' | ' + T.brand;
    d.title = headTitle;
    var md = metaDesc();
    if (md) md.setAttribute('content', active ? fmt(T.meta, ch) : headTitle);
    d.documentElement.setAttribute('lang', T.htmlLang);
    txt($('kpgSkip'), T.skip);
    txt($('kpgTopBrand'), T.brand + ' · gameok.net');
    txt($('kpgFootBrand'), T.footBrand);
    txt($('kpgLoading'), T.loading);
    var langs = $('kpgLangs');
    if (langs) langs.setAttribute('aria-label', T.langLabel);
    var pv = $('kpgPreviewTag');
    if (pv) { pv.hidden = state.mode !== 'preview'; txt(pv, T.previewTag); }
    var btns = d.querySelectorAll('.kpg-lang');
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute('aria-pressed', btns[i].getAttribute('data-lang') === state.lang ? 'true' : 'false');
    }
  }

  function setBack(el, txEl, T, ch, url) {
    if (!el) return;
    var label = fmt(T.back, ch);
    txt(txEl, label);
    if (url) {
      el.href = url;
      el.hidden = false;
      el.setAttribute('aria-label', '🔙 ' + label);
    } else {
      el.removeAttribute('href');
      el.hidden = true;
      el.removeAttribute('aria-label');
    }
  }

  /* "2달 한정" 처럼 끊기면 어색한 구절을 nowrap span 으로 묶는다 (텍스트 내용은 그대로) */
  function keepTogether(el, phrases) {
    if (!el || !phrases || !phrases.length) return;
    var s = el.textContent;
    var hit = false;
    for (var i = 0; i < phrases.length; i++) { if (phrases[i] && s.indexOf(phrases[i]) >= 0) { hit = true; break; } }
    if (!hit) return;
    var frag = d.createDocumentFragment();
    var rest = s, guard = 0;
    while (rest.length && guard++ < 20) {
      var best = -1, bp = '';
      for (var j = 0; j < phrases.length; j++) {
        var p = phrases[j]; if (!p) continue;
        var ix = rest.indexOf(p);
        if (ix >= 0 && (best < 0 || ix < best)) { best = ix; bp = p; }
      }
      if (best < 0) { frag.appendChild(d.createTextNode(rest)); rest = ''; break; }
      if (best > 0) frag.appendChild(d.createTextNode(rest.slice(0, best)));
      var sp = d.createElement('span');
      sp.style.whiteSpace = 'nowrap';
      sp.textContent = bp;
      frag.appendChild(sp);
      rest = rest.slice(best + bp.length);
    }
    el.textContent = '';
    el.appendChild(frag);
  }

  function fillList(ul, items, kind) {
    if (!ul) return;
    ul.textContent = '';
    items = items || [];
    for (var i = 0; i < items.length; i++) {
      var li = d.createElement('li');
      li.className = 'kpg-li kpg-li--' + kind;
      var ic = d.createElement('span');
      ic.className = 'kpg-li-ic';
      ic.setAttribute('aria-hidden', 'true');
      ic.textContent = kind === 'excl' ? '✕' : (kind === 'how' ? String(i + 1) : '✓');
      var tx = d.createElement('span');
      tx.className = 'kpg-li-tx';
      tx.textContent = items[i];
      li.appendChild(ic);
      li.appendChild(tx);
      ul.appendChild(li);
    }
  }

  function setStatus(kind, msg) {
    var box = $('kpgStatus');
    if (!box) return;
    if (!kind) {
      box.hidden = true;
      box.removeAttribute('data-kind');
      box.textContent = '';
      return;
    }
    box.hidden = false;
    box.setAttribute('data-kind', kind);
    box.textContent = msg == null ? '' : String(msg);
  }

  /* ── 활성 랜딩 채우기 ───────────────────────────────────────────────────── */
  function renderActive(T, ch) {
    var url = safeYoutube(state.entry && state.entry.youtube_url);

    d.body.setAttribute('data-kpg-state', state.mode);
    $('kpgLoading').hidden = true;
    $('kpgState').hidden = true;
    $('kpgLanding').hidden = false;

    setBack($('kpgBackTop'), $('kpgBackTopTx'), T, ch, url);
    setBack($('kpgBackBottom'), $('kpgBackBottomTx'), T, ch, url);

    txt($('kpgBadge'), fmt(T.badge, ch));
    txt($('kpgH1'), fmt(T.h1, ch));
    keepTogether($('kpgH1'), ['2달 한정', '(전원 100%)']);
    txt($('kpgValue'), T.value);

    for (var i = 0; i < 3; i++) {
      var it = (T.trust && T.trust[i]) || ['', ''];
      txt($('kpgTrust' + (i + 1) + 'T'), it[0]);
      txt($('kpgTrust' + (i + 1) + 'D'), it[1]);
    }

    txt($('kpgFormTitle'), T.formTitle);
    txt($('kpgEmailLabel'), T.formLabel);
    var inp = $('kpgEmail');
    if (inp) {
      inp.setAttribute('placeholder', T.placeholder);
      inp.removeAttribute('aria-invalid');
    }
    txt($('kpgSubmit'), T.button);
    var note = T.formNote;
    if (state.info && state.info.state === 'open') {
      if (typeof state.info.days_left === 'number') note += ' · ' + fmtNum(T.deadline, state.info.days_left);
      if (typeof state.info.remaining_pct === 'number') note += ' · ' + fmtNum(T.slots, state.info.remaining_pct);
    }
    txt($('kpgFormNote'), note);
    txt($('kpgExclMini'), T.exclMini);

    txt($('kpgInclTitle'), T.inclTitle);
    fillList($('kpgIncl'), T.incl, 'incl');

    txt($('kpgExclTitle'), T.exclTitle);
    fillList($('kpgExcl'), T.excl, 'excl');

    txt($('kpgAfterTitle'), T.afterTitle);
    txt($('kpgAfterText'), T.afterText);
    txt($('kpgHowTitle'), T.howTitle);
    fillList($('kpgHow'), T.how, 'how');

    txt($('kpgBoomTitle'), T.boomTitle);
    txt($('kpgBoomText'), fmt(T.boomText, ch));

    var btn = $('kpgSubmit');
    if (btn) { btn.disabled = false; btn.textContent = T.button; }
    setStatus(null);
  }

  /* ── 비활성·링크 없음·오류 안내 ─────────────────────────────────────────── */
  function renderState(T) {
    var ch = state.entry ? (pickName(state.entry, state.lang) || state.slug) : '';
    d.body.setAttribute('data-kpg-state', state.mode);
    $('kpgLoading').hidden = true;
    $('kpgLanding').hidden = true;
    var box = $('kpgState');
    box.hidden = false;

    var top = $('kpgBackTop');
    if (top) { top.hidden = true; top.removeAttribute('href'); }

    var ic = '⏳', title = T.notFoundTitle, text = T.notFoundText, url = '';
    if (state.mode === 'disabled') {
      title = T.disabledTitle;
      text = fmt(T.disabledText, ch);
      url = safeYoutube(state.entry && state.entry.youtube_url);
    } else if (state.mode === 'closed') {
      ic = '⌛';
      title = T.closedTitle;
      text = T.closedText;
      url = safeYoutube(state.entry && state.entry.youtube_url);
    } else if (state.mode === 'full') {
      ic = '🎁';
      title = T.fullTitle;
      text = fmt(T.fullText, ch);
      url = safeYoutube(state.entry && state.entry.youtube_url);
    } else if (state.mode === 'verified') {
      ic = '🎉';
      title = T.verifyDoneTitle;
      text = T.statusVerifySuccess;
    } else if (state.mode === 'verifyfail') {
      ic = '⚠️';
      title = T.verifyFailTitle;
      text = T.statusVerifyFail;
    } else if (state.mode === 'error') {
      ic = '⚠️';
      title = T.loadErrorTitle;
      text = T.loadErrorText;
    } else {
      ic = '🔎';
    }
    txt($('kpgStateIc'), ic);
    txt($('kpgStateTitle'), title);
    txt($('kpgStateText'), text);
    setBack($('kpgBackState'), $('kpgBackStateTx'), T, ch, url);
  }

  function render() {
    var T = TX[state.lang] || TX.en;
    applyChrome();
    if (state.mode === 'active' || state.mode === 'preview') {
      var ch = pickName(state.entry, state.lang) || state.slug;
      renderActive(T, ch);
    } else {
      renderState(T);
    }
    var key = state.mode + '|' + state.lang + '|' + state.slug;
    if (!viewSent[key]) {
      viewSent[key] = 1;
      track('gift_page_view', { creator: state.slug || '(none)', lang: state.lang, state: state.mode });
    }
  }

  /* ── 언어 전환 ──────────────────────────────────────────────────────────── */
  function setLang(code) {
    if (LANGS.indexOf(code) < 0 || code === state.lang) return;
    state.lang = code;
    try {
      var u = new URL(w.location.href);
      u.searchParams.set('lang', code);
      w.history.replaceState(null, '', u.pathname + '?' + u.searchParams.toString() + (u.hash || ''));
    } catch (e) {}
    render();
    track('gift_lang_switch', { creator: state.slug || '(none)', lang: code });
  }

  function buildLangs() {
    var box = $('kpgLangs');
    if (!box) return;
    box.textContent = '';
    for (var i = 0; i < LANGS.length; i++) {
      (function (code) {
        var b = d.createElement('button');
        b.type = 'button';
        b.className = 'kpg-lang';
        b.setAttribute('data-lang', code);
        b.setAttribute('aria-pressed', 'false');
        b.textContent = LANG_LABEL[code];
        b.addEventListener('click', function () { setLang(code); });
        box.appendChild(b);
      })(LANGS[i]);
    }
  }

  /* ── 이메일 1칸 폼 ──────────────────────────────────────────────────────── */
  function onSubmit(ev) {
    ev.preventDefault();
    var T = TX[state.lang] || TX.en;
    if (state.mode !== 'active' && state.mode !== 'preview') return;
    var inp = $('kpgEmail');
    if (!inp) return;
    var v = String(inp.value || '').trim();

    if (!EMAIL_RE.test(v) || v.length > 254) {
      inp.setAttribute('aria-invalid', 'true');
      setStatus('error', T.statusErrEmail);
      try { inp.focus(); } catch (e) {}
      track('gift_form_submit', { creator: state.slug, lang: state.lang, result: 'invalid' });
      return;
    }
    inp.removeAttribute('aria-invalid');

    /* 미리보기(비공개 demo) 또는 apiBase 가 빈 mock 설정: 저장·전송 없이 안내만. */
    if (state.mode === 'preview' || !CFG.apiBase) {
      setStatus('mock', T.statusMock);
      track('gift_form_submit', { creator: state.slug, lang: state.lang, result: 'mock_not_ready' });
      return;
    }

    var btn = $('kpgSubmit');
    if (!btn || btn.disabled) return;
    btn.disabled = true;
    btn.textContent = T.statusBusy;
    fetch(apiUrl() + '/gift/claim', {
      method: 'POST', credentials: 'same-origin', cache: 'no-store', redirect: 'error',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slug: state.slug, email: v, lang: state.lang })
    })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, status: r.status, body: j }; });
      })
      .then(function (res) {
        var b = res.body || {};
        if (res.ok && b.ok === true && b.pending === true) {
          setStatus('success', T.statusPending);
          track('gift_form_submit', { creator: state.slug, lang: state.lang, result: 'pending' });
        } else if (res.ok && b.ok === true && b.granted === true) {
          setStatus('success', T.statusVerifySuccess);
          track('gift_form_submit', { creator: state.slug, lang: state.lang, result: 'granted' });
        } else {
          var msg = T.statusErrGeneric;
          if (res.status === 409 && b.code === 'GIFT_ALREADY_CLAIMED') msg = T.statusAlready;
          else if (res.status === 409 && b.code === 'GIFT_FULL') msg = T.statusFull;
          else if (res.status === 409 && b.code === 'GIFT_WINDOW_CLOSED') msg = T.statusClosed;
          else if (res.status === 429) msg = T.statusRate;
          else if (b.code === 'GIFT_EMAIL_INVALID') msg = T.statusErrEmail;
          setStatus('error', msg);
          track('gift_form_submit', { creator: state.slug, lang: state.lang, result: 'rejected' });
        }
      })
      .catch(function () {
        setStatus('error', T.statusErrGeneric);
        track('gift_form_submit', { creator: state.slug, lang: state.lang, result: 'error' });
      })
      .then(function () {
        btn.disabled = false;
        btn.textContent = (TX[state.lang] || TX.en).button;
      });
  }

  function bind() {
    var form = $('kpgForm');
    if (form) form.addEventListener('submit', onSubmit);
    var inp = $('kpgEmail');
    if (inp) {
      inp.addEventListener('input', function () {
        if (inp.getAttribute('aria-invalid') === 'true') inp.removeAttribute('aria-invalid');
        var box = $('kpgStatus');
        if (box && box.getAttribute('data-kind') === 'error') setStatus(null);
      });
    }
    var top = $('kpgBackTop');
    if (top) top.addEventListener('click', function () { track('gift_back_click', { creator: state.slug, position: 'top' }); });
    var bot = $('kpgBackBottom');
    if (bot) bot.addEventListener('click', function () { track('gift_back_click', { creator: state.slug, position: 'bottom' }); });
    var st = $('kpgBackState');
    if (st) st.addEventListener('click', function () { track('gift_back_click', { creator: state.slug, position: 'state' }); });
  }

  /* ── 시작 ───────────────────────────────────────────────────────────────── */
  function loadPreview() {
    fetch(CFG.creatorsUrl, { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('http_' + r.status); return r.json(); })
      .then(function (data) {
        var list = (data && data.creators) || [];
        var entry = null;
        for (var i = 0; i < list.length; i++) {
          if (list[i] && String(list[i].slug || '').toLowerCase() === state.slug) { entry = list[i]; break; }
        }
        if (!entry || entry.preview !== true || entry.enabled === true) {
          state.entry = null; state.mode = 'notfound'; render(); return;
        }
        state.entry = entry; state.info = null; state.lang = detectLang(entry); state.mode = 'preview'; render();
      })
      .catch(function () { state.entry = null; state.mode = 'error'; render(); });
  }

  function verifyToken(token) {
    state.mode = 'loading';
    state.verify = token;
    txt($('kpgLoading'), (TX[state.lang] || TX.en).statusBusy);
    fetch(apiUrl() + '/gift/claim', {
      method: 'POST', credentials: 'same-origin', cache: 'no-store', redirect: 'error',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: token })
    })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, body: j }; }); })
      .then(function (res) {
        state.mode = (res.ok && res.body && res.body.ok === true && res.body.granted === true) ? 'verified' : 'verifyfail';
        try {
          var u = new URL(w.location.href);
          u.searchParams.delete('verify');
          w.history.replaceState(null, '', u.pathname + (u.searchParams.toString() ? '?' + u.searchParams.toString() : '') + (u.hash || ''));
        } catch (e) {}
        render();
        track('gift_verify', { creator: state.slug || '(none)', result: state.mode });
      })
      .catch(function () { state.mode = 'verifyfail'; render(); });
  }

  function boot() {
    buildLangs();
    bind();
    state.slug = detectSlug();
    state.preview = qp('preview') === '1';
    state.verify = qp('verify') || '';
    state.lang = detectLang(null);
    txt($('kpgLoading'), (TX[state.lang] || TX.en).loading);

    /* 이메일 확인 링크: /play/gift/?c={slug}&verify={64hex} → POST /api/gift/claim {token} */
    if (state.verify) {
      if (!/^[a-f0-9]{64}$/.test(state.verify)) { state.mode = 'verifyfail'; render(); return; }
      verifyToken(state.verify);
      return;
    }

    if (!state.slug || !SLUG_RE.test(state.slug)) {
      state.mode = 'notfound';
      render();
      return;
    }

    if (!CFG.apiBase) { /* 백엔드 없는 mock 환경: creators.json 유지 */ bootLocal(); return; }

    fetch(apiUrl() + '/gift/info?slug=' + encodeURIComponent(state.slug), { cache: 'no-store', credentials: 'same-origin', redirect: 'error' })
      .then(function (r) {
        if (r.status === 404) return { notFound: true };
        if (!r.ok) throw new Error('http_' + r.status);
        return r.json();
      })
      .then(function (data) {
        if (data && data.notFound) {
          if (state.preview) { loadPreview(); return; }
          state.entry = null; state.mode = 'notfound'; render(); return;
        }
        if (!data || data.ok !== true) throw new Error('bad_info');
        state.info = data;
        state.entry = {
          slug: data.slug, name: data.name, youtube_url: data.youtube_url, lang: data.lang,
          deadline: data.register_deadline, days_left: data.days_left, remaining_pct: data.remaining_pct
        };
        state.lang = detectLang(state.entry);
        if (data.state === 'disabled') state.mode = 'disabled';
        else if (data.state === 'closed') state.mode = 'closed';
        else if (data.state === 'full') state.mode = 'full';
        else state.mode = 'active';
        render();
      })
      .catch(function () {
        state.entry = null;
        state.mode = 'error';
        render();
      });
  }

  /* apiBase 가 빈 mock 환경 전용(PR #185 원래 creators.json 흐름) */
  function bootLocal() {
    fetch(CFG.creatorsUrl, { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('http_' + r.status); return r.json(); })
      .then(function (data) {
        var list = (data && data.creators) || [];
        var entry = null;
        for (var i = 0; i < list.length; i++) {
          if (list[i] && String(list[i].slug || '').toLowerCase() === state.slug) { entry = list[i]; break; }
        }
        if (!entry) {
          state.entry = null; state.lang = detectLang(null); state.mode = 'notfound'; render(); return;
        }
        state.entry = entry;
        state.lang = detectLang(entry);
        var isPreview = state.preview && entry.preview === true && entry.enabled !== true;
        if (entry.enabled === true) state.mode = 'active';
        else if (isPreview) state.mode = 'preview';
        else state.mode = 'disabled';
        render();
      })
      .catch(function () { state.entry = null; state.mode = 'error'; render(); });
  }

  w.KPCreatorGift = {
    __ready: true,
    version: VERSION,
    getState: function () { return { lang: state.lang, slug: state.slug, mode: state.mode }; },
    text: TX
  };

  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', boot);
  else boot();
})(window, document);
