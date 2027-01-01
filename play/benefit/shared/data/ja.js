/* 隠れた給付金・還付金 30秒セルフ診断 — ja（日本） */
window.BENEFIT_DATA = {
  lang: 'ja',
  htmlTitle: '隠れた給付金・還付金を30秒で無料診断（個人情報入力0）| KORENART',
  htmlDesc: '名前・電話番号・口座の入力は一切なし。大きなボタンを4回押すだけで、見落としがちな給付金・控除の候補と公式窓口を1ページに整理します。受給を保証するものではなく、公式基準を確認するための無料チェックリストです。',
  ui: {
    skipLink: '本文へスキップ',
    brandTag: '暮らしの給付チェック',
    badge: '🔒 個人情報入力0 · 30秒無料',
    h1a: '隠れている給付金・還付金、',
    h1b: '30秒で確認できます',
    lead: '名前も、電話番号も、口座も聞きません。大きなボタンを4回押すだけ。あなたの条件に重なる制度と、公式の確認先を1ページにまとめます。',
    chip1: '名前・電話・口座の入力なし',
    chip2: '国・自治体の公式制度がベース',
    chip3: 'ローン斡旋ではありません',
    cta: '30秒無料診断をはじめる',
    ctaHint: '4回タップ · 登録なし · ログインなし',

    stepWord: 'STEP',
    stepNames: ['年齢', '世帯', '住まい・仕事', '見落とし'],
    stepTitles: [
      '年齢層を教えてください',
      '家族構成はどれに近いですか？',
      '住まいと仕事はどれに近いですか？',
      '見落としがちな項目を選んでください'
    ],
    stepSubs: [
      '1つ押すと自動で次へ進みます。',
      '今いっしょに暮らしている人で選んでください。',
      '家と仕事のうち、今のご自身にいちばん近いものを1つ。',
      '当てはまるものをすべて押してください。なければ「当てはまらない」を押しても大丈夫です。'
    ],
    prev: '← 戻る',
    nextResult: '結果を見る',
    skipChecks: '当てはまらない · 結果へ',
    wzHint: '選んだ内容は保存も送信もされません。ご安心ください。',

    resultBadge: '診断完了 · 個人情報入力0',
    resultTitle: 'あなたの条件から絞り込んだ確認リスト',
    profileAria: '選んだ条件',
    missedLabel: '見落としているかもしれない給付金・還付金',
    missedUnit: '件',
    missedSub: '公式基準で確認する候補 · 受給を保証する結果ではありません',
    top3Title: 'まず確認したい TOP 3',
    top3Sub: '見落としやすい順に並んでいます。公式サイトでご自身の条件をもう一度確認してください。',
    noMatch: '選んだ条件に直接重なる制度は見つかりませんでした。下の公式ポータルでもう一度確認してみてください。',
    urgencyHigh: '確認の優先度：高',
    urgencyMid: '確認の価値あり',
    urgencyLow: '時間があるときに確認',
    whyTitle: 'あなたの条件と重なる理由',
    critTitle: '公式の条件チェック',
    officialLink: '公式サイトで確認する',

    gaugeTitle: '分野別・確認の優先度',
    gaugeSub: 'あなたの条件に重なる制度が多い分野ほどゲージが上がります。',
    gaugeCountTpl: '{n}件',
    gaugeZero: '0件',
    gaugeAria: '分野別の確認優先度ゲージ',

    stepsTitle: '今日すぐ確認できる3ステップ',
    stepsSub: '押すとチェックが付くだけです。上から順に進めれば今日のうちに確認できます。',
    steps3: [
      '{p} — 公式サイトで自分の条件の対象か調べる',
      '直近1年分の源泉徴収票・医療費の領収書・家賃の契約書などをそろえる',
      '{p} — オンライン申請・さかのぼり申請ができるか確認する'
    ],
    stepLink: '公式サイト',

    adLabel: 'AD',
    adSlotText: '広告スペース — AdSense 承認後、ここに広告が表示されます。',
    spiderLabel: '無料おすすめサービス',
    spiderTitle: 'あわせて見ておきたい無料コンテンツ',
    spiderSub: '下の3つは運営者がおすすめする別の無料サービスです。診断結果とは切り離したおすすめ枠です。',
    spiderRank: 'おすすめ {n}',
    spiderGo: '見てみる',

    allTitle: '条件に重なる制度の全リスト',
    allSub: '制度名を押すと公式サイトが開きます。所得・資産の基準は各機関の公式案内で必ずご確認ください。',

    emailTitle: 'あなたの条件に合う新しい給付金・還付の情報をメールで受け取る',
    emailSub: '国や自治体の新しい募集が始まったら、選んだ条件に合うものだけを選んでお届けします。',
    emailLabel: 'メールアドレス',
    emailPlaceholder: 'you@example.com',
    consentLabel: '（必須）給付金・還付のお知らせメールの受信に同意します。いつでもワンクリックで配信停止できます。',
    emailBtn: '無料で受け取る',
    emailSending: '送信中…',
    emailSuccess: 'お申し込みを受け付けました！',
    emailSuccessSub: '次の募集が始まったら、条件に合うものだけをお送りします。すべてのメールに配信停止リンクが入っています。',
    emailError: '現在受け付けが混み合っています。少し時間をおいてもう一度お試しください。',
    emailInvalid: 'メールアドレスをもう一度ご確認ください。',
    consentRequired: 'メール受信の同意にチェックを入れてください。',
    emailFine: 'メールアドレスと選択した条件（年齢帯・世帯・住まい・チェック項目 — 氏名・電話・口座などの個人情報は含みません）は、条件に合うお知らせの送信目的にのみ使用し、同意日から配信停止または削除のご希望まで保管します。配信停止リンクでいつでも撤回できます。プライバシーポリシー：/privacy.html',

    discTitle: '必ずお読みください。',
    discBody: 'この診断は、選んだ4つの条件から公式制度の候補を絞り込む無料の案内ツールです。受給の可否と金額は、担当機関の公式基準による確認結果で決まります。給付を保証するものではなく、ローン斡旋・仲介でもありません。名前・電話番号・マイナンバー・口座番号は入力いただきません。',

    coverageTitle: 'この診断が確認する公式制度',
    coverageSub: '下の制度はすべて国・公共機関が運営しているものです。条件に合うものだけが結果画面に出ます。',
    coverageNote: '金額と基準は2027年1月時点の公式案内をもとにした参考値で、毎年変わることがあります。',
    portalTitle: '公式のまとめ検索ポータル',
    portalSub: 'どこから見ればよいか迷ったら、ここで自分の条件をまとめて検索してみてください。',
    footer1: 'KORENART · 公式制度の情報をわかりやすく整理する無料の暮らしガイドです。',
    footer2: 'このページは公的機関の公式サイトではなく、国・自治体とは提携・代理関係がありません。',
    footerPrivacy: 'プライバシーポリシー',
    toTopAria: 'ページの先頭へ',

    restart: 'もう一度診断する',
    ctaAgain: '条件を変えてもう一度診断',

    ageOptions: [
      { id: 'under30', icon: '🎒', label: '20代以下', sub: '19〜29歳' },
      { id: '30s', icon: '💼', label: '30代', sub: '30〜39歳' },
      { id: '40s', icon: '📈', label: '40代', sub: '40〜49歳' },
      { id: '50s', icon: '🏡', label: '50代', sub: '50〜59歳' },
      { id: '60s', icon: '🧓', label: '60代', sub: '60〜69歳' },
      { id: '70plus', icon: '👴', label: '70歳以上', sub: '70歳〜' }
    ],
    houseOptions: [
      { id: 'single', icon: '👤', label: 'ひとり暮らし', sub: '単身世帯' },
      { id: 'couple', icon: '👫', label: '夫婦のみ', sub: '子どものいない世帯' },
      { id: 'family', icon: '👨‍👩‍👧', label: '夫婦＋子ども', sub: '未成年・学生の子ども' },
      { id: 'singleparent', icon: '🧑‍👧', label: 'ひとり親・その他', sub: 'それ以外の世帯' }
    ],
    situOptions: [
      { id: 'owner', icon: '🏠', label: '持家 · 会社員', sub: '自分の家＋給与所得' },
      { id: 'rent', icon: '🔑', label: '賃貸 · 会社員', sub: '借家住まい＋給与所得' },
      { id: 'biz', icon: '🧑‍💼', label: '自営業 · フリーランス', sub: '個人事業・副業・業務委託' },
      { id: 'retired', icon: '🪑', label: '退職 · 無職', sub: '年金生活・求職中を含む' }
    ],
    checkOptions: [
      { id: 'medical', icon: '🏥', label: 'この1年、病院・歯科・メガネ代が多かった' },
      { id: 'child', icon: '🎒', label: '子ども・孫の養育・教育・保育にお金がかかる' },
      { id: 'energy', icon: '🔥', label: '電気・ガス・暖房費の負担が大きい' },
      { id: 'rent', icon: '🧾', label: '家賃・住居費の負担が大きい' },
      { id: 'work_change', icon: '📉', label: '最近、退職・転職・失業・収入減があった' },
      { id: 'side', icon: '💻', label: '副業・フリーランス・アルバイト収入がある' },
      { id: 'finance', icon: '🏦', label: '年金・保険・寄付・教育ローンを払っている' },
      { id: 'family_event', icon: '💍', label: '結婚・出産・親の介護などの変化があった' },
      { id: 'care', icon: '🤝', label: '障害・重い病気・介護が必要な家族がいる' },
      { id: 'local', icon: '📢', label: '自治体からのお知らせや還付案内を見逃しがち' }
    ]
  },

  cats: {
    tax: { name: '税金・還付', icon: '🧾' },
    housing: { name: '住まい・エネルギー', icon: '🏠' },
    family: { name: '家族・子育て', icon: '👨‍👩‍👧' },
    work: { name: '仕事・事業', icon: '💼' },
    health: { name: '健康・介護・年金', icon: '🩺' }
  },

  portal: { name: 'マイナポータル', url: 'https://myna.go.jp/' },

  spider: [
    {
      title: '新NISA・固定費カット 15分節税チェックリスト',
      desc: '通信費・サブスク・保険・税金の漏れ25項目を15分で点検。2027年 新NISA・iDeCo・ふるさと納税の節税チェックとオフライン計算機付き。',
      url: 'https://korenart.kr/store/p/ja/quick-save-200-jp.html'
    },
    {
      title: 'KORENART PLAY 無料ゲーム・パズル',
      desc: '数独・記憶力・暗算など、脳トレゲームを登録なしで100%無料。',
      url: 'https://korenart.kr/play/ja/'
    },
    {
      title: '無料 四柱推命・占い — 今日・2027年の運勢',
      desc: '生年月日と出生時刻から、今日・2026年・2027年・一生の運勢を無料で鑑定。登録なし。',
      url: 'https://korenart.kr/play/fortune/ja/'
    }
  ],

  programs: [
    {
      id: 'kakutei-shinkoku', cat: 'tax',
      name: '確定申告で還付金を確認',
      amount: '源泉徴収されすぎた税金が戻る（数万円〜のことも）',
      desc: '医療費・ふるさと納税・住宅ローンなどを申告しないと、天引きされた税金が戻らないままになります。還付だけの申告は5年さかのぼれます。',
      crit: '申告期限は翌年3月15日（還付のみは5年さかのぼり可）· e-Tax または税務署',
      url: 'https://www.keisan.nta.go.jp/',
      checks: ['work_change', 'side', 'medical', 'finance'], weight: 4
    },
    {
      id: 'iryouhi-koujo', cat: 'tax',
      name: '医療費控除',
      amount: '医療費が年間10万円（所得の5%）を超えた分を控除 · 最高200万円',
      desc: '家族分の通院・歯科・処方薬・通院交通費をまとめて申告すると税金が戻ります。申告しなければ1円も戻りません。',
      crit: '年間医療費10万円超（所得200万円未満は所得の5%）· 領収書と明細書 · 5年さかのぼり可',
      url: 'https://www.nta.go.jp/',
      checks: ['medical'], require: ['medical'], weight: 4
    },
    {
      id: 'furusato', cat: 'tax',
      name: 'ふるさと納税（ワンストップ特例）',
      amount: '自己負担2,000円で返礼品 · 寄付金控除',
      desc: '寄付した自治体から返礼品を受け取れる制度。ワンストップ特例は確定申告が不要になる代わりに、申請書の提出を忘れると控除されません。',
      crit: '寄付先5自治体以内 · 翌年1月10日までに申請書を提出 · 確定申告する場合は不要',
      url: 'https://www.soumu.go.jp/main_sosiki/jichi_zeisei/czaisei/czaisei_seido/furusato/',
      checks: ['finance', 'local'], weight: 3
    },
    {
      id: 'ideco', cat: 'tax',
      name: 'iDeCo（個人型確定拠出年金）',
      amount: '掛金は全額所得控除 · 2026年12月改正: 自営業など第1号は月7.5万円、会社員は企業年金等と合計で月6.2万円、加入は70歳未満まで（一定要件）',
      desc: '自分で積み立てる私的年金。拠出した月から全額が所得控除になり、節税しながら老後資金を作れます。',
      crit: '20歳〜70歳未満（60歳以上は一定要件）· 会社員は企業年金等と合計で月6.2万円・自営業などは月7.5万円 · 年金事務所または金融機関で手続き',
      url: 'https://www.ideco-koushiki.jp/',
      ages: ['under30', '30s', '40s', '50s'], checks: ['finance'], weight: 1
    },
    {
      id: 'nenkin-shien', cat: 'health',
      name: '年金生活者支援給付金',
      amount: '月額5,620円を基準に納付月数で計算（2026年度）· 2027年度は2027年1月下旬に改定発表予定（未確定）',
      desc: '65歳以上で年金暮らしの低所得者に、年金に上乗せして支給される給付金です。請求しないと受け取れません。',
      crit: '65歳以上 · 世帯全員が住民税非課税 · 前年の年金収入と所得の合計が基準額以下（約82.6万〜92.6万円）',
      url: 'https://www.nenkin.go.jp/service/jukyu/seido/sonota-kyufu/shienkyufukin/rourei.html',
      ages: ['60s', '70plus'], checks: ['local', 'finance'], weight: 5
    },
    {
      id: 'nenkin-menjo', cat: 'health',
      name: '国民年金保険料の免除・納付猶予',
      amount: '保険料の全額〜4分の1免除、または納付猶予（令和9年度の保険料は月18,290円・令和8年度17,920円）',
      desc: '仕事を辞めた・収入が減ったとき、免除を申請すると未納にならず、将来の年金にも反映されます。',
      crit: '本人・配偶者・世帯主の所得要件 · 50歳未満は納付猶予も可 · 免除は申請書かマイナポータル · 年金事務所',
      url: 'https://www.nenkin.go.jp/',
      checks: ['work_change'], require: ['work_change'], weight: 3
    },
    {
      id: 'kougaku-ryouyou', cat: 'health',
      name: '高額療養費',
      amount: '月の自己負担に上限（2026年度: 一般 月6万1,500円・70歳以上の外来は2万2,000円〜）',
      desc: '同じ月の医療費の自己負担が上限を超えた分が戻ってきます。マイナ保険証なら窓口の支払いも自動で上限までになります。',
      crit: '月ごと・医療機関ごとに計算 · 入院と外来は別 · 限度額適用認定証またはマイナ保険証',
      url: 'https://www.mhlw.go.jp/',
      checks: ['medical'], require: ['medical'], weight: 4
    },
    {
      id: 'kaigo-hoken', cat: 'health',
      name: '介護保険の負担軽減（高額介護サービス費など）',
      amount: '自己負担の上限超え分を払い戻し · 住宅改修は20万円まで',
      desc: '介護サービスの自己負担が上限を超えた分が戻ります。要介護認定を受けると、住宅改修や福祉用具の助成も使えます。',
      crit: '要介護・要支援認定 · 所得区分ごとの自己負担上限（2026年度）· 市区町村の窓口',
      url: 'https://www.mhlw.go.jp/',
      ages: ['60s', '70plus'], checks: ['care', 'medical'], weight: 4
    },
    {
      id: 'jidou-teate', cat: 'family',
      name: '児童手当',
      amount: '3歳未満 月1.5万円 · 3歳〜高校生年代 月1万円（第3子以降は月3万円）',
      desc: '高校生年代まで子どもを育てている家庭に毎月支給されます。申請は市区町村へ。出産・転入から15日以内が目安です。',
      crit: '0歳〜18歳の最初の3月31日まで · 市区町村に認定請求 · 偶数月に2か月分',
      url: 'https://www.cfa.go.jp/policies/kokoseido/jidouteate/annai',
      house: ['family', 'singleparent'], checks: ['child', 'family_event'], require: ['child', 'family_event'], weight: 5
    },
    {
      id: 'jidou-fuyou', cat: 'family',
      name: '児童扶養手当',
      amount: '全部支給 月48,050円 · 一部支給 月11,340〜48,040円（2026年4月〜）· 2027年度改定額は未定（2027年3月頃の政令で確定）',
      desc: 'ひとり親世帯の生活を支える手当です。所得に応じて支給額が決まり、申請しないと受け取れません。',
      crit: 'ひとり親家庭 · 子ども18歳まで（障害児は20歳未満）· 所得制限あり',
      url: 'https://www.cfa.go.jp/policies/hitori-oya/',
      house: ['singleparent'], checks: ['child', 'family_event', 'work_change'], weight: 5
    },
    {
      id: 'kosodate-mushouka', cat: 'family',
      name: '幼児教育・保育の無償化',
      amount: '3〜5歳は月3.7万円まで無料 · 私立幼稚園は月2.57万円まで補助',
      desc: '保育園・幼稚園・認定こども園の保育料が無償になります。施設の種類ごとに上限が違うので確認が必要です。',
      crit: '3〜5歳児クラス · 0〜2歳は住民税非課税世帯 · 自治体に認定申請',
      url: 'https://www.cfa.go.jp/',
      house: ['family', 'singleparent'], checks: ['child'], require: ['child'], weight: 3
    },
    {
      id: 'ikukyuu', cat: 'work',
      name: '育児休業給付金',
      amount: '休業前賃金の67%（6か月以降は50%）を支給',
      desc: '子育てで仕事を休む間、雇用保険から給与の代わりに給付されます。産後パパ育休も対象です。',
      crit: '雇用保険加入者 · 育休開始前12か月に11日以上働いた月が12以上 · 事業主が申請',
      url: 'https://www.hellowork.mhlw.go.jp/',
      house: ['family', 'singleparent'], checks: ['family_event', 'child'], require: ['family_event', 'child'], weight: 4
    },
    {
      id: 'koyou-hoken', cat: 'work',
      name: '雇用保険の基本手当（失業給付）',
      amount: '賃金日額の50〜80% · 90〜360日（年齢・被保険者期間による）',
      desc: '退職後、就職活動をする間に給付されます。離職票が届いたら早めにハローワークで手続きを。',
      crit: '離職前2年間に被保険者期間12か月以上 · ハローワークで求職申込み',
      url: 'https://www.hellowork.mhlw.go.jp/',
      situ: ['owner', 'rent', 'biz'], checks: ['work_change'], require: ['work_change'], weight: 5
    },
    {
      id: 'shoukibo-kyosai', cat: 'work',
      name: '小規模企業共済',
      amount: '月1,000〜70,000円 · 掛金は全額所得控除 · 廃業時に共済金',
      desc: '個人事業主や会社役員の「退職金制度」。毎月掛金を積み立てながら、全額を所得から控除できます。',
      crit: '常時使用従業員20人以下（商業・サービス業は5人以下）の個人事業主・会社役員',
      url: 'https://kyosai-web.smrj.go.jp/',
      situ: ['biz'], checks: ['finance'], weight: 4
    },
    {
      id: 'jigyou-grant', cat: 'work',
      name: '中小企業向けの補助金・助成金',
      amount: '事業によって数十万円〜数百万円（公募ごと）',
      desc: '省エネ設備・IT導入・雇用調整など、中小企業向けの補助金・助成金は年間を通じて募集されています。',
      crit: '公募要領の対象・要件を確認 · 応募は電子申請が基本 · 中小企業庁・中小機構',
      url: 'https://www.chusho.meti.go.jp/',
      situ: ['biz'], checks: ['energy', 'work_change', 'local'], weight: 3
    },
    {
      id: 'juukyo-kakuho', cat: 'housing',
      name: '住居確保給付金',
      amount: '家賃の相当額を月数上限つきで支給（自治体による）',
      desc: '離職や収入減で住まいを失いそうな人に、自治体が家賃を補助します。申請は早いほど有利です。',
      crit: '離職・廃業から2年以内など · 収入・資産要件 · ハローワークでの相談が必要',
      url: 'https://www.mhlw.go.jp/',
      situ: ['rent', 'biz', 'retired'], checks: ['rent', 'work_change'], require: ['work_change', 'rent'], weight: 4
    },
    {
      id: 'kotei-shien', cat: 'housing',
      name: '自治体独自の給付金・物価高騰対策',
      amount: '自治体によって1世帯あたり数万円（その時々の給付）',
      desc: '電気・ガス代や子育て世帯への給付金は、国ではなく自治体が独自に出すことが多く、申請期限を過ぎるともらえません。',
      crit: 'お住まいの自治体の広報・マイナポータルで確認',
      url: 'https://myna.go.jp/',
      checks: ['energy', 'child', 'local'], require: ['energy', 'local'], weight: 3
    }
  ]
};
