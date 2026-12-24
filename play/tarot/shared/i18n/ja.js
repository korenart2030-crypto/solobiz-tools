/* 日本語辞典 — 星読みタロット・夢占い (2026-12-21) */
(function (g) {
  g.TAROT_I18N = g.TAROT_I18N || {};
  g.TAROT_I18N.ja = {
    lang: 'ja', htmlLang: 'ja', dateLocale: 'ja-JP',
    meta: {
      title: '星読みタロット・夢占い辞典 — 無料タロット3枚引き＆夢占い36種',
      desc: 'テーマを選んでカードを3枚タップするだけで、今日の運勢リーディングがすぐに表示。豚・蛇・水・火・先祖など36種の夢をアイコン1回で吉夢・注意夢指数と金運・健康運・人間関係まで無料で占います。登録なし・完全無料。'
    },
    brand: { name: '星読みタロット', sub: 'タロット3枚引き・夢占い辞典' },
    nav: { store: '📚 無料書店', play: '🎮 無料ゲーム', lang: '言語' },
    tabs: { tarot: '🔮 タロット3枚引き', tarotSub: 'テーマ選択→カード3枚', dream: '🌙 夢占い辞典', dreamSub: '夢アイコンを1回タップ' },
    tarot: {
      tabLabel: 'タロット3枚引き',
      step1Title: 'ステップ1・どんな運が知りたいですか？',
      step1Sub: '大きなボタンを1つ押してください。次にカードを3枚選べば完了です。',
      topics: [
        { id: 'general', icon: '🌞', label: '今日の全体運', hint: '一日全体の運気',
          verdicts: { low: '今日は新しいことを始めるより、流れを整えて体を休める日です。', mid: '半分は思い通り、半分は流れ次第の日です。大きな決断は一拍おいてみましょう。', high: '今日は押し通すほど結果がついてくる日です。先延ばしの用事を1つ終わらせましょう。' } },
        { id: 'money', icon: '💰', label: '金運・お金', hint: 'お金の入りと出の流れ',
          verdicts: { low: '今日は財布を開く瞬間がそのまま出費です。支払いは1日待ってみましょう。', mid: '入るお金はあるものの、出るお金も侮れません。固定費から点検しましょう。', high: '金運が開いている日です。交渉・精算・回収に動くと有利です。' } },
        { id: 'love', icon: '💞', label: '恋愛・家庭', hint: '恋人・夫婦・家族の間',
          verdicts: { low: 'ひと言が誤解に広がりやすい日です。感情が高ぶったら返信は後回しにしましょう。', mid: '普段の関係は悪くないものの、先に歩み寄る側が有利です。短い安否連絡が特効薬。', high: '心がよく通じ合う日です。告白・仲直り・家族の集まりに良いタイミングです。' } },
        { id: 'health', icon: '🫀', label: '健康', hint: '体と睡眠・コンディション',
          verdicts: { low: '体からの疲労サインを無視しないでください。今日は早寝が最良の処方箋です。', mid: '体調は悪くないものの、無理をすると翌日に響きます。水分とストレッチを。', high: '体と気力が上がる日です。散歩や運動を始めるのに良い日です。' } },
        { id: 'work', icon: '💼', label: '仕事・事業', hint: '仕事・取引先・事業の運',
          verdicts: { low: '今日は拡大より守りです。書類と数字は二度確認し、署名は先延ばしにしましょう。', mid: '進行中の仕事は順調でも、人の問題が変数です。約束と予定は文字で残しましょう。', high: '仕事と事業が弾みに乗る日です。提案・ミーティング・営業に良い結果が出ます。' } }
      ],
      step2Title: 'ステップ2・心惹かれるカードを3枚選んでください',
      step2Sub: '下のカード5枚のうち3枚をタップすると裏返り、運が開きます。',
      cardSelectAria: '{n}枚目のカードを裏返す',
      pickCount: '{n} / 3枚選択',
      building: 'リーディングを作成中…',
      soundOn: '🔊 効果音オン', soundOff: '🔇 効果音オフ',
      reshuffle: '🔄 もう一度シャッフル', backToTopic: '← テーマを選び直す',
      upright: '正位置', reversed: '逆位置',
      reportKicker: '今日のタロットリーディング', reportTitle: '{topic} — 今日のタロットリーディング',
      overallLabel: '今日の運気指数', overallOutOf: '/ 100', scoreAria: '今日の運気指数 {n}点',
      bandLabel: { low: '注意が必要な日', mid: '平凡な一日', high: '良い流れ' },
      cardsDiagramTitle: '引いたカード3枚', positions: ['今のあなたの位置', '出来事の流れ', '今日のアドバイス'], positionsShort: ['今', '流れ', '助言'],
      aspectsTitle: '分野別の気', aspectLabels: ['金運', '健康', '恋愛・家庭', '仕事・事業'],
      interpTitle: 'カード別リーディング', bluntTitle: 'ズバリ注意点',
      luckyTitle: '今日のラッキー', luckyColor: 'ラッキーカラー', luckyTime: 'ラッキー時間帯', luckyNumber: 'ラッキーナンバー',
      avoidTitle: '今日避けたいこと', doTitle: '今日やってみること',
      redraw: '🔄 最初から引き直す', print: '🖨️ 印刷・PDF保存',
      topicBlunt: {
        general: ['計画なしに思いつきで動くと、夕方に後悔する用事が生まれます。', '気分が良いからと予定を増やさないでください。今日は1つをきちんと終えれば十分です。', '人の頼みを全部引き受けると、自分の仕事が押し出されます。'],
        money: ['衝動買い・サブスク更新・知人への貸し付けが今日の三大漏れです。', '「利回りが良い」の一言を疑わずに信じて入ると、先に損が出ます。', '現金が見えても全部使えるお金ではありません。非常用の蓄えは手を付けずに。'],
        love: ['未読のメッセージに怒って返信すると、関係だけが傷みます。', '今日は相手の言葉を自分の基準で決めつけないでください。確認のひと言が誤解を防ぎます。', '家族の間でもお金の話は感情より数字から切り出しましょう。'],
        health: ['夜遅いカフェイン・夜食・お酒は今日の体にそのまま積み上がります。', '痛くないからと健診を先延ばしにしないでください。血圧・血糖の数字は一度見る時です。', '無理な運動より、続けられる散歩のほうが今日は効きます。'],
        work: ['口約束の予定や単価は後で揉め事になります。メッセージで残しましょう。', '怒ったままメールを送ると必ず後悔します。下書き保存だけにしましょう。', '今日サインする契約は小さな条項まで読み直してください。']
      },
      topicDos: {
        general: ['今日必ず終えることを1つ決めて、先に片付けましょう。', '一番気になる連絡先ひとつに、短い安否連絡を入れてみましょう。'],
        money: ['固定費とサブスクを3分だけ見直しましょう。漏れは必ず1〜2個見つかります。', '出費はカードより先に予算表に書いてから決めましょう。'],
        love: ['感謝したことを1つ、言葉かメッセージで伝えてみましょう。', '燃えやすい話題は今日は出さず、明日また話しましょう。'],
        health: ['まず水を1杯飲んで、10分だけ歩きましょう。', '就寝1時間前にはスマホを置きましょう。'],
        work: ['大切な打ち合わせや営業の前に、今日の目標を一文で書いて持って行きましょう。', '断ることは先延ばしにせず、今日やんわり先に伝えましょう。']
      },
      topicAvoid: {
        general: ['朝から決断をたくさんする', '夜遅い大食い', '人の用事に先に飛び込む'],
        money: ['衝動買い', 'サブスク更新', '保証・貸し付けの頼みに即答'],
        love: ['感情的返信', '昔の話を持ち出す', '待ち合わせに遅れる'],
        health: ['カフェイン過多', '夜食', '無理な運動'],
        work: ['口約束だけで残す', '怒ったままメールを送る', '契約書を流し読み']
      }
    },
    dream: {
      tabLabel: '夢占い辞典', title: '夢占い辞典', sub: 'アイコンを1回押すだけで、すぐに解説が出ます。検索でも探せます。',
      searchPh: '夢を検索（例：蛇、豚、水）', searchBtn: '検索', searchAria: '夢を検索',
      cats: { all: 'すべて', wealth: '金運・お金', health: '健康', love: '恋愛・家庭', mind: '心・心理', life: '生活・その他' },
      tapHint: 'アイコンを1回押すと、すぐに鑑定が出ます。', noResult: '検索結果がありません。別の言葉で探すか、下の人気の夢を押してみてください。',
      resultCount: '{n}件の夢', reportKicker: '夢占いリーディング',
      gaugeTitle: '吉夢・注意夢指数', goodLabel: '吉夢', neutralLabel: '中立夢', cautionLabel: '注意夢', scoreOutOf: '/ 100',
      aspectTitle: '分野別指数', aspects: ['金運', '健康運', '対人運'],
      summaryTitle: '核心の解説', wealthTitle: '金運', healthTitle: '健康運', relationTitle: '対人運',
      bluntTitle: 'ズバリひとこと', tipTitle: '今日やってみること', warnTitle: '気を付けること', relatedTitle: 'つながる夢',
      luckyColor: 'ラッキーカラー', luckyTime: 'ラッキー時間帯', luckyNumber: 'ラッキーナンバー', back: '← 夢の一覧へ', print: '🖨️ 印刷・PDF保存'
    },
    rec: {
      sectionTitle: '続けて見る — 1 → 2 → 3位', sectionSub: '今見た運勢にぴったり合うものから、似たもの、新しい好奇心まで順番につながります。',
      adLabel: '無料おすすめサービス', affiliateLabel: '提携サービス', subscribeBtn: '✨ 広告なしで視聴',
      rankLabels: ['1位 · ぴったり', '2位 · 似た内容', '3位 · 新しい発見'],
      pool: {
        fortune: { icon: '🔮', title: '無料の本格四柱推命リーディング', desc: '生年月日を入れるだけで、今日の運勢・2026・2027・一生運と命式チャートを無料で鑑定します。', cta: '四柱推命を見る →' },
        gameok: { icon: '🎮', title: '1分で脳と心をリフレッシュ — 無料ゲーム', desc: '複雑な考えを少しいったん置いて、数独・チェス・カードゲームで頭を休めましょう。無料です。', cta: '無料ゲームへ →' },
        calmBoundary: { icon: '🃏', title: '厄介な人に笑顔でかわす心理防衛術25', desc: 'クレーマー・難しい頼み・感情消耗を減らす会話スクリプトをまとめた生活心理ガイド。', cta: '本を見る →', slug: 'calm-boundary' },
        familyTalk: { icon: '💬', title: '夫婦・家族がぶつからない会話術24', desc: '同じ言葉も喧嘩に膨らませないための24の会話法。', cta: '本を見る →', slug: 'family-talk-24' },
        dream: { icon: '🌙', title: '昨夜の夢が気になるなら — 夢占い辞典', desc: '豚・蛇・水・火・先祖など36種の夢を、アイコン1回で吉夢・注意夢指数まで。', cta: '夢占いを見る →', anchor: 'dream' },
        tarot: { icon: '🔮', title: '今日のタロット3枚引き', desc: 'テーマを押してカードを3枚選ぶと、今日の運勢リーディングがすぐに出ます。', cta: 'タロットを引く →', anchor: 'tarot' },
        randomGame: { icon: '🎲', title: '今日の人気無料ゲーム', desc: 'で今よく遊ばれている無料ゲームで、1分だけ頭を休めましょう。', cta: 'ゲームへ →' },
        moneyLeaks: { icon: '💸', title: 'お金が漏れる穴 33', desc: 'サブスク・手数料・習慣の出費まで、毎月静かに消えるお金を見つけて塞ぐ実践リスト。', cta: '本を見る →', slug: 'money-leaks' },
        freeMoneyLeak: { icon: '🧾', title: '【無料】固定費・サブスク3分診断＆節約計算ツール', desc: '毎月の固定費とサブスクを3分で点検し、いくら節約できるかすぐ計算します。', cta: '無料診断へ →', slug: 'free-money-leak-kit' },
        comicMoney: { icon: '🗯️', title: '給料日から3日で口座0円 — 脱出実践マンガ 全10話', desc: '固定費・サブスク・税金の罠を漫画でたどりながら直す、第1〜4話無料のマンガ。', cta: 'マンガを見る →', slug: 'comic-money-escape' },
        healthAging: { icon: '🌿', title: '十年かけてゆっくり老いる 筋肉・血糖・睡眠・炎症の4大設計', desc: '老化速度を遅らせる運動・食事・睡眠ルーティンを一冊に整理。', cta: '本を見る →', slug: 'health-aging' },
        deepSleep: { icon: '😴', title: '深い眠りを呼ぶ20分の夜ルーティン', desc: '不眠と早朝覚醒に対応する夜のルーティンと睡眠環境チェックリスト。', cta: '本を見る →', slug: 'deep-sleep-routine' },
        bloodTest: { icon: '🩸', title: '血液検査の数値 読解ガイド', desc: '健診結果票を見て、数字が何を意味するかすぐ確認できる30分ガイド。', cta: '本を見る →', slug: 'blood-test-decoder' },
        career40: { icon: '🧭', title: '40代からのキャリア・資産再設計', desc: '中年の転職・再就職と資産構造を現実の数字で組み直す案内書。', cta: '本を見る →', slug: 'career-40-reset' },
        zeroAd: { icon: '🏪', title: '広告費ゼロで常連をつくる商売の心理学25', desc: '町の店や小さな事業が広告なしで常連を育てる25の原則。', cta: '本を見る →', slug: 'zero-ad-regulars' },
        burnoutReset: { icon: '🔋', title: '慢性疲労・バーンアウト21日リセット', desc: '休んでも抜けない疲労とバーンアウトを21日ルーティンで戻す方法。', cta: '本を見る →', slug: 'burnout-reset-21' }
      }
    },
    ads: { label: 'AD', note: '広告' },
    links: {
      gameok: 'https://korenart.kr/play/ja/',
      fortune: 'https://korenart.kr/play/fortune/ja/',
      storeHome: 'https://korenart.kr/store/ja/',
      storeDetail: 'https://korenart.kr/store/p/ja/{slug}.html'
    },
    pools: {
      r2: { base: ['gameok', 'calmBoundary'] },
      r3: {
        general: ['moneyLeaks', 'freeMoneyLeak', 'randomGame'],
        money: ['moneyLeaks', 'freeMoneyLeak', 'randomGame'],
        love: ['familyTalk', 'calmBoundary', 'randomGame'],
        health: ['healthAging', 'deepSleep', 'randomGame'],
        work: ['career40', 'zeroAd', 'randomGame']
      },
      dreamR2: ['gameok', 'calmBoundary'],
      dreamR3: {
        wealth: ['moneyLeaks', 'freeMoneyLeak', 'randomGame'],
        health: ['healthAging', 'deepSleep', 'randomGame'],
        love: ['familyTalk', 'calmBoundary', 'randomGame'],
        mind: ['burnoutReset', 'calmBoundary', 'randomGame'],
        life: ['moneyLeaks', 'healthAging', 'randomGame']
      }
    },
    luckyColors: ['金色', '深紅', 'エメラルド', '紺色', '紫色', '銀灰色', '珊瑚色', '青緑', '琥珀色', '薔薇色', 'アイボリー', '藍色'],
    luckyHours: ['午前7–9時', '午前9–11時', '午前11時–午後1時', '午後1–3時', '午後3–5時', '午後7–9時'],
    footer: {
      disclaimer: 'このリーディングは伝統的なタロットの象徴と夢占いを、今日の参考・娯楽のためにまとめたものです。未来を保証するものではなく、医療・法律・投資などの重要な判断は専門家にご相談ください。'
    }
  };
})(window);
