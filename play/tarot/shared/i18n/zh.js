/* 繁體中文辭典 — 星光塔羅・解夢辭典（2026-12-21） */
(function (g) {
  g.TAROT_I18N = g.TAROT_I18N || {};
  g.TAROT_I18N.zh = {
    lang: 'zh', htmlLang: 'zh-Hant', dateLocale: 'zh-TW',
    meta: {
      title: '星光塔羅・解夢辭典 — 免費塔羅抽3張＆解夢36種',
      desc: '選一個主題、點3張卡，1頁精華解讀立刻出現。豬・蛇・水・火・祖先等36種夢境，只要點一下圖示就有吉夢・注意夢指數與財運、健康、人際解析。免註冊、100%免費。'
    },
    brand: { name: '星光塔羅', sub: '塔羅抽3張・解夢辭典' },
    nav: { store: '📚 免費書店', play: '🎮 免費遊戲', lang: '語言' },
    tabs: { tarot: '🔮 塔羅抽3張', tarotSub: '選主題・點3張卡', dream: '🌙 解夢辭典', dreamSub: '點一下夢境圖示' },
    tarot: {
      tabLabel: '塔羅抽3張',
      step1Title: '第1步・你想問哪方面的運勢？',
      step1Sub: '按一個大按鈕，再選3張卡就完成了。',
      topics: [
        { id: 'general', icon: '🌞', label: '今日整體運', hint: '一整天的運勢',
          verdicts: { low: '今天適合整理步調、讓身體休息，而不是開新局。', mid: '一半順心、一半要看時機。大決定不妨慢一拍再做。', high: '今天越主動越有成果。把一直拖著的一件事完成吧。' } },
        { id: 'money', icon: '💰', label: '財運・金錢', hint: '金錢的進出流動',
          verdicts: { low: '今天打開錢包就是花錢。付款前先等一天看看吧。', mid: '有進帳但支出也不少。先檢查固定花費。', high: '財運打開的一天。談判、結算、收款都對你有利。' } },
        { id: 'love', icon: '💞', label: '感情・家庭', hint: '戀人・伴侶・家人之間',
          verdicts: { low: '一句話就容易變成誤會。情緒上來時，先別急著回訊息。', mid: '平常關係還不錯，但先開口的人佔優勢。一句問候就是良藥。', high: '心意相通的一天。告白、和好、家庭聚會都很適合。' } },
        { id: 'health', icon: '🫀', label: '健康', hint: '身體、睡眠與精神',
          verdicts: { low: '別忽略身體發出的疲勞訊號。今天早點睡就是最好的處方。', mid: '精神還行，但硬撐會影響明天。記得補水與伸展。', high: '元氣上升的一天。很適合開始散步或運動。' } },
        { id: 'work', icon: '💼', label: '工作・事業', hint: '工作・客戶・事業運',
          verdicts: { low: '今天以守代攻。文件與數字要看兩遍，簽約先緩一緩。', mid: '進行中的事還順利，但人事是變數。約定與行程都要用文字留下來。', high: '工作與事業開始有動力。提案、會議、業務都能得到好結果。' } }
      ],
      step2Title: '第2步・選出3張最吸引你的卡',
      step2Sub: '點選下方5張卡中的3張，卡片翻開，運勢就會揭曉。',
      cardSelectAria: '翻開第{n}張卡',
      pickCount: '已選 {n} / 3 張',
      building: '正在產生解讀…',
      soundOn: '🔊 音效開', soundOff: '🔇 音效關',
      reshuffle: '🔄 重新洗牌', backToTopic: '← 重選主題',
      upright: '正位', reversed: '逆位',
      reportKicker: '今日塔羅解讀', reportTitle: '{topic} — 今日塔羅解讀',
      overallLabel: '今日幸運指數', overallOutOf: '/ 100', scoreAria: '今日幸運指數 {n} 分',
      bandLabel: { low: '需要小心的日子', mid: '平穩的一天', high: '順利的流向' },
      cardsDiagramTitle: '抽出的3張卡', positions: ['你現在的位置', '事情的流向', '今天的建議'], positionsShort: ['現在', '流向', '建議'],
      aspectsTitle: '各領域能量', aspectLabels: ['財運', '健康', '感情・家庭', '工作・事業'],
      interpTitle: '逐張解讀', bluntTitle: '直說要注意的地方',
      luckyTitle: '今日幸運', luckyColor: '幸運色', luckyTime: '幸運時段', luckyNumber: '幸運數字',
      avoidTitle: '今天要避開的事', doTitle: '今天可以做的事',
      redraw: '🔄 重新抽一次', print: '🖨️ 列印・儲存 PDF',
      topicBlunt: {
        general: ['沒有計畫、想到就做，晚上容易後悔。先挑一件事處理。', '別因為心情好就多加約會。今天把一件事做好就夠了。', '別人的請託全部答應，自己的事就會被擠到最後。'],
        money: ['衝動消費、訂閱自動續費、借錢給朋友，是今天的三大漏財口。', '「高報酬」三個字不查證就相信，損失會先到。', '看得到現金不等於都能花。緊急預備金不要動。'],
        love: ['看到未讀訊息就生氣回覆，只會傷了關係。', '今天別用自己的標準替對方的話下定論。一個確認的提問能避免誤會。', '就算是一家人，談錢也要先講數字再講情緒。'],
        health: ['深夜咖啡因、宵夜、喝酒，今天都會直接累積在身體裡。', '不痛就不檢查嗎？血壓、血糖的數字該看一次了。', '今天規律散步比猛做運動更有效。'],
        work: ['口頭講好的行程與價格，之後會變成爭議。請用訊息留下。', '生氣時寄出的信一定後悔。先存草稿就好。', '今天要簽的合約，小條款也要再讀一遍。']
      },
      topicDos: {
        general: ['選一件今天一定要完成的事，先把它做完。', '傳一句短短的問候給最掛心的那位聯絡人。'],
        money: ['花3分鐘看一下固定花費與訂閱，一定能找到一兩個漏洞。', '支出先用預算表寫下來，再決定要不要刷卡。'],
        love: ['把一件感謝的事，用說的或訊息表達出來。', '容易起爭執的事今天先不提，明天再談。'],
        health: ['先喝一杯水，再走10分鐘。', '睡前1小時把手機放下。'],
        work: ['重要會議或拜訪前，把今天的目標寫成一句話帶著走。', '該拒絕的事別拖，今天客氣地先說清楚。']
      },
      topicAvoid: {
        general: ['一早做太多決定', '深夜吃太飽', '先插手別人的事'],
        money: ['衝動購物', '續訂訂閱', '馬上答應作保或借錢'],
        love: ['情緒化的回覆', '翻舊帳', '約會遲到'],
        health: ['咖啡因過量', '宵夜', '過度運動'],
        work: ['只留口頭約定', '生氣時寄信', '合約草草看過']
      }
    },
    dream: {
      tabLabel: '解夢辭典', title: '解夢辭典', sub: '點一下圖示，解讀立刻出現，也可以用搜尋。',
      searchPh: '搜尋夢境（例：蛇、豬、水）', searchBtn: '搜尋', searchAria: '搜尋夢境',
      cats: { all: '全部', wealth: '財運・金錢', health: '健康', love: '感情・家庭', mind: '心理・情緒', life: '生活・象徵' },
      tapHint: '點一下圖示就會立刻解析。', noResult: '找不到符合的夢。換個關鍵字，或點下面的熱門夢境。',
      resultCount: '{n} 個夢境', reportKicker: '解夢報告',
      gaugeTitle: '吉夢・注意夢指數', goodLabel: '吉夢', neutralLabel: '中立夢', cautionLabel: '注意夢', scoreOutOf: '/ 100',
      aspectTitle: '各領域指數', aspects: ['財運', '健康', '人際'],
      summaryTitle: '核心解讀', wealthTitle: '財運', healthTitle: '健康', relationTitle: '人際',
      bluntTitle: '直說一句', tipTitle: '今天可以試試', warnTitle: '要留意的地方', relatedTitle: '相關夢境',
      luckyColor: '幸運色', luckyTime: '幸運時段', luckyNumber: '幸運數字', back: '← 回到夢境列表', print: '🖨️ 列印・儲存 PDF'
    },
    rec: {
      sectionTitle: '接下來看 — 1 → 2 → 3 名', sectionSub: '從最貼近現在運勢的內容開始，接著是相似的，再來是新鮮的好奇心。',
      adLabel: 'AD · 推薦', affiliateLabel: 'AD · 合作', subscribeBtn: '✨ 免廣告訂閱',
      rankLabels: ['第1名 · 最相關', '第2名 · 相似推薦', '第3名 · 新鮮探索'],
      pool: {
        fortune: { icon: '🔮', title: '免費正統四柱八字命盤', desc: '只要輸入出生年月日，就能免費看到今日運勢、2026・2027・一生運勢與出生命盤。', cta: '看我的命盤 →' },
        gameok: { icon: '🎮', title: '1分鐘腦力・心情放鬆 — 免費遊戲', desc: '把複雜的念頭先放下，用數獨、西洋棋、紙牌遊戲讓腦袋休息一下。免費。', cta: '玩免費遊戲 →' },
        calmBoundary: { icon: '🃏', title: '笑著化解難纏的人：心理防禦術25', desc: '面對奧客、難開口的請求與情緒消耗的對話腳本，生活心理指南。', cta: '看這本書 →', slug: 'calm-boundary' },
        familyTalk: { icon: '💬', title: '夫妻與家人不吵架的24個說話方式', desc: '同一句話不吵成衝突的24種對話方法。', cta: '看這本書 →', slug: 'family-talk-24' },
        dream: { icon: '🌙', title: '想知道昨晚的夢？ — 解夢辭典', desc: '豬、蛇、水、火、祖先等36種夢境，點一下就有吉夢・注意夢指數。', cta: '看解夢 →', anchor: 'dream' },
        tarot: { icon: '🔮', title: '今日塔羅抽3張', desc: '選主題、點3張卡，今日運勢解讀立刻出現。', cta: '去抽塔羅 →', anchor: 'tarot' },
        randomGame: { icon: '🎲', title: '今日熱門免費遊戲', desc: '用 gameok.net 現在最多人玩的免費遊戲，讓腦袋休息1分鐘。', cta: '去玩遊戲 →' },
        moneyLeaks: { icon: '💸', title: '錢漏掉的33個洞', desc: '訂閱、手續費、習慣性花費，找出並堵住每個月默默流走的錢。', cta: '看這本書 →', slug: 'money-leaks' },
        freeMoneyLeak: { icon: '🧾', title: '【免費】固定支出・訂閱3分鐘診斷與省錢計算', desc: '3分鐘檢查每月固定支出與訂閱，馬上算出能省多少。', cta: '免費診斷 →', slug: 'free-money-leak-kit' },
        comicMoney: { icon: '🗯️', title: '薪水逃生術：固定支出・訂閱・稅金 實戰漫畫（全10話）', desc: '用漫畫跟著處理固定支出、訂閱與稅金陷阱，第1～4話免費。', cta: '看漫畫 →', slug: 'comic-money-escape' },
        healthAging: { icon: '🌿', title: '十年慢慢變老：肌肉、血糖、睡眠、炎症四大設計', desc: '延緩老化的運動、飲食與睡眠習慣，一冊整理。', cta: '看這本書 →', slug: 'health-aging' },
        deepSleep: { icon: '😴', title: '召喚深睡的20分鐘夜間流程', desc: '針對失眠與清晨醒來的晚間流程與睡眠環境檢查表。', cta: '看這本書 →', slug: 'deep-sleep-routine' },
        bloodTest: { icon: '🩸', title: '健檢血液數字解讀指南', desc: '拿著健檢報告，30分鐘看懂數字代表什麼。', cta: '看這本書 →', slug: 'blood-test-decoder' },
        career40: { icon: '🧭', title: '40歲後的職業與資產重構', desc: '中年轉職、再就業與資產結構，用現實數字重新安排。', cta: '看這本書 →', slug: 'career-40-reset' },
        zeroAd: { icon: '🏪', title: '零廣告費做常客的生意心理學25', desc: '小店與小型事業不花廣告費也能養出常客的25個原則。', cta: '看這本書 →', slug: 'zero-ad-regulars' },
        burnoutReset: { icon: '🔋', title: '慢性疲勞與倦怠21天重置', desc: '休了也恢復不了疲勞與倦怠，用21天流程調回來。', cta: '看這本書 →', slug: 'burnout-reset-21' }
      }
    },
    ads: { label: 'AD', note: '廣告' },
    links: {
      gameok: 'https://korenart.kr/play/zh/',
      fortune: 'https://korenart.kr/play/fortune/zh/',
      storeHome: 'https://korenart.kr/store/zh/',
      storeDetail: 'https://korenart.kr/store/p/zh/{slug}.html'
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
    luckyColors: ['金色', '深紅', '翡翠綠', '深藍', '紫色', '銀灰', '珊瑚色', '青綠', '琥珀色', '玫瑰色', '象牙白', '靛藍'],
    luckyHours: ['上午7–9時', '上午9–11時', '上午11時–下午1時', '下午1–3時', '下午3–5時', '晚上7–9時'],
    footer: {
      disclaimer: '本解讀是將傳統塔羅象徵與解夢整理為今日參考與娛樂之用。醫療、法律、投資等重要決定，請諮詢專業人士。'
    }
  };
})(window);
