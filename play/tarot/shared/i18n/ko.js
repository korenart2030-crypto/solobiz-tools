/* 한국어 사전 — 별빛 타로 · 꿈해몽 (2026-12-21) */
(function (g) {
  g.TAROT_I18N = g.TAROT_I18N || {};
  g.TAROT_I18N.ko = {
    lang: 'ko', htmlLang: 'ko', dateLocale: 'ko-KR',
    meta: {
      title: '별빛 타로 · 꿈해몽 — 무료 타로 3장 뽑기 & 꿈해몽 사전 36종',
      desc: '주제 버튼 한 번 누르고 카드 3장을 고르면 오늘의 운세 리포트가 바로 나오는 무료 타로. 돼지·뱀·물·불·조상 등 36가지 꿈을 아이콘 한 번으로 풀어 보는 무료 꿈해몽 사전. 가입 없이 100% 무료.'
    },
    brand: { name: '별빛 타로', sub: '타로 3장 뽑기 · 꿈해몽 사전' },
    nav: { store: '📚 무료 책방', play: '🎮 무료 게임', lang: '언어' },
    tabs: { tarot: '🔮 타로 3장 뽑기', tarotSub: '주제 누르고 카드 3장', dream: '🌙 꿈해몽 사전', dreamSub: '꿈 아이콘 한 번 누르기' },
    tarot: {
      tabLabel: '타로 3장 뽑기',
      step1Title: '1단계 · 어떤 운이 궁금하세요?',
      step1Sub: '큰 버튼 하나만 눌러 주세요. 그다음 카드 3장을 고르면 끝입니다.',
      topics: [
        { id: 'general', icon: '🌞', label: '오늘 전체운', hint: '하루 전체의 기운',
          verdicts: { low: '오늘은 새 일을 벌이기보다 흐름을 정리하고 몸을 쉬게 할 때입니다.', mid: '절반은 내 뜻대로, 절반은 흐름을 봐야 하는 날입니다. 큰 결정은 한 박자 늦춰 보세요.', high: '오늘은 밀어붙이는 만큼 결과가 따라오는 날입니다. 미뤄 둔 일 하나는 끝내 보세요.' } },
        { id: 'money', icon: '💰', label: '재물·금전', hint: '돈이 들어오고 나가는 흐름',
          verdicts: { low: '오늘은 지갑을 여는 순간이 곧 지출입니다. 결제 전 하루만 미뤄 보세요.', mid: '들어오는 돈은 있지만 나가는 돈도 만만치 않습니다. 고정비부터 점검하세요.', high: '재물운이 열려 있는 날입니다. 협상·정산·회수에 움직이면 유리합니다.' } },
        { id: 'love', icon: '💞', label: '애정·가정', hint: '연인·배우자·가족 사이',
          verdicts: { low: '말 한마디가 오해로 번지기 쉬운 날입니다. 감정이 올라오면 답장을 미루세요.', mid: '평소 관계는 무난하지만 먼저 다가가는 쪽이 유리합니다. 짧은 안부가 약입니다.', high: '마음이 잘 통하는 날입니다. 고백·화해·가족 모임에 좋은 타이밍입니다.' } },
        { id: 'health', icon: '🫀', label: '건강', hint: '몸과 수면·컨디션',
          verdicts: { low: '몸이 보내는 피곤 신호를 무시하지 마세요. 오늘은 일찍 잠자리에 드는 게 최고의 처방입니다.', mid: '컨디션은 무난하지만 무리하면 다음 날이 힘듭니다. 물과 스트레칭을 챙기세요.', high: '몸과 기운이 올라오는 날입니다. 산책·운동을 시작하기 좋습니다.' } },
        { id: 'work', icon: '💼', label: '직장·사업', hint: '일·거래처·사업 운',
          verdicts: { low: '오늘은 확장보다 방어입니다. 서류와 숫자는 두 번 확인하고 서명은 미루세요.', mid: '진행 중인 일은 순조롭지만 사람 문제가 변수입니다. 약속과 일정을 글로 남기세요.', high: '일과 사업이 탄력을 받는 날입니다. 제안·미팅·영업에 나서면 좋은 결과가 있습니다.' } }
      ],
      step2Title: '2단계 · 마음에 끌리는 카드를 3장 골라 주세요',
      step2Sub: '아래 카드 5장 중 3장을 누르면 뒤집히며 운이 열립니다.',
      cardSelectAria: '{n}번째 카드 뒤집기',
      pickCount: '{n} / 3장 선택',
      building: '리포트를 만드는 중…',
      soundOn: '🔊 효과음 켜짐', soundOff: '🔇 효과음 꺼짐',
      reshuffle: '🔄 다시 섞기', backToTopic: '← 주제 다시 고르기',
      upright: '정방향', reversed: '역방향',
      reportKicker: '오늘의 타로 리포트', reportTitle: '{topic} — 오늘의 타로 리포트',
      overallLabel: '오늘의 행운 지수', overallOutOf: '/ 100', scoreAria: '오늘의 행운 지수 {n}점',
      bandLabel: { low: '주의가 필요한 날', mid: '무난한 하루', high: '좋은 흐름' },
      cardsDiagramTitle: '뽑은 카드 3장', positions: ['지금 내 자리', '흐름의 방향', '오늘의 조언'], positionsShort: ['지금', '흐름', '조언'],
      aspectsTitle: '분야별 기운', aspectLabels: ['재물', '건강', '애정·가정', '직장·사업'],
      interpTitle: '카드별 해석', bluntTitle: '냉정하게 짚는 주의점',
      luckyTitle: '오늘의 행운', luckyColor: '행운 컬러', luckyTime: '행운 시간대', luckyNumber: '행운 숫자',
      avoidTitle: '오늘 피해야 할 것', doTitle: '오늘 바로 해볼 것',
      redraw: '🔄 처음부터 다시 뽑기', print: '🖨️ 인쇄 · PDF 저장',
      topicBlunt: {
        general: ['하루 계획 없이 손 가는 대로 하면 저녁에 후회할 일이 생깁니다.', '기분이 좋다고 약속을 추가하지 마세요. 오늘은 하나만 제대로 하면 충분합니다.', '남의 부탁을 다 들어주다 보면 정작 내 일이 밀립니다.'],
        money: ['충동 결제·구독 결제·지인 부탁 대출은 오늘의 3대 누수입니다.', '수익률 좋다는 말을 따지지도 않고 믿고 들어가면 손해가 먼저 옵니다.', '현금이 보인다고 다 쓸 수 있는 돈이 아닙니다. 비상금은 건드리지 마세요.'],
        love: ['읽지 않은 메시지에 화내고 답장하면 관계만 상합니다.', '오늘은 상대의 말을 내 기준으로 단정하지 마세요. 확인 질문 하나가 오해를 막습니다.', '가족 사이에서도 돈 이야기는 감정보다 숫자부터 꺼내세요.'],
        health: ['늦은 밤 카페인·야식·술은 오늘 몸에 그대로 쌓입니다.', '아프지 않다고 검진을 미루지 마세요. 혈압·혈당 숫자는 한 번쯤 확인할 때입니다.', '무리한 운동보다 꾸준한 걷기가 오늘은 더 약입니다.'],
        work: ['말로만 정한 일정과 단가는 나중에 분쟁이 됩니다. 문자로 남기세요.', '화가 난 상태에서 메일을 보내면 반드시 후회합니다. 초안만 저장하세요.', '오늘 서명하는 계약은 작은 조항까지 다시 읽으세요.']
      },
      topicDos: {
        general: ['오늘 꼭 끝낼 일 하나를 정해 먼저 처리하세요.', '가장 신경 쓰이는 연락처 하나에 짧게 안부를 남겨 보세요.'],
        money: ['고정비·구독 내역을 3분만 훑어보세요. 새는 돈 한두 개는 반드시 보입니다.', '지출은 카드 대신 예산표에 먼저 적고 결정하세요.'],
        love: ['고마웠던 일 한 가지를 말이나 문자로 표현해 보세요.', '화제가 될 일은 오늘 꺼내지 않고 내일 다시 이야기하세요.'],
        health: ['물 한 잔 먼저 마시고 10분만 걸어 보세요.', '취침 1시간 전 휴대폰은 내려놓으세요.'],
        work: ['중요한 미팅·영업 전에 오늘의 목표를 한 문장으로 적어 가세요.', '거절할 일은 미루지 말고 오늘 정중하게 먼저 말하세요.']
      },
      topicAvoid: {
        general: ['아침부터 결정 많이 하기', '늦은 밤 과식', '남의 일에 먼저 나서기'],
        money: ['충동 구매', '구독 갱신', '보증·대출 부탁 응답'],
        love: ['감정적인 답장', '옛 이야기 꺼내기', '약속 시간 늦기'],
        health: ['카페인 과다', '야식', '무리한 운동'],
        work: ['구두 약속만 남기기', '화난 채 메일 보내기', '계약서 대충 읽기']
      }
    },
    dream: {
      tabLabel: '꿈해몽 사전', title: '꿈해몽 사전', sub: '아이콘 하나만 누르면 바로 해석이 나옵니다. 검색으로 찾아도 됩니다.',
      searchPh: '꿈을 검색하세요 (예: 뱀, 돼지, 물)', searchBtn: '찾기', searchAria: '꿈 검색',
      cats: { all: '전체', wealth: '재물·운', health: '건강', love: '관계·가정', mind: '마음·심리', life: '생활·기타' },
      tapHint: '아이콘을 한 번 누르면 바로 풀이가 나옵니다.', noResult: '검색 결과가 없습니다. 다른 단어로 찾아보거나 아래 인기 꿈을 눌러 보세요.',
      resultCount: '{n}개 꿈', reportKicker: '꿈해몽 리포트',
      gaugeTitle: '길몽 · 주의몽 지수', goodLabel: '길몽', neutralLabel: '중립몽', cautionLabel: '주의몽', scoreOutOf: '/ 100',
      aspectTitle: '분야별 지수', aspects: ['재물운', '건강운', '인연운'],
      summaryTitle: '핵심 해석', wealthTitle: '재물운', healthTitle: '건강운', relationTitle: '인연운',
      bluntTitle: '직설 한마디', tipTitle: '오늘 해볼 것', warnTitle: '조심할 점', relatedTitle: '이 꿈과 이어지는 꿈',
      luckyColor: '행운 컬러', luckyTime: '행운 시간대', luckyNumber: '행운 숫자', back: '← 꿈 목록으로', print: '🖨️ 인쇄 · PDF 저장'
    },
    rec: {
      sectionTitle: '이어서 볼 것 — 1 → 2 → 3 순위', sectionSub: '지금 본 운세와 딱 맞는 것부터, 비슷한 것, 새로운 호기심까지 순서대로 이어집니다.',
      adLabel: '무료 추천 서비스', affiliateLabel: '제휴 서비스', subscribeBtn: '✨ 광고 없이 구독',
      rankLabels: ['1순위 · 딱 맞는 콘텐츠', '2순위 · 비슷한 콘텐츠', '3순위 · 새로운 호기심'],
      pool: {
        fortune: { icon: '🔮', title: '내 정통 사주 무료 리포트', desc: '생년월일만 넣으면 오늘의 운수·2026·2027·평생 운세와 출생차트를 무료로 풀어 드립니다.', cta: '사주 보러 가기 →' },
        gameok: { icon: '🎮', title: '1분 두뇌·마음 리프레시 — 무료 게임', desc: '복잡한 생각을 잠시 내려놓고 스도쿠·체스·카드놀이로 머리를 한 번 쉬어 가세요. 무료입니다.', cta: '무료 게임 하러 가기 →' },
        calmBoundary: { icon: '🃏', title: '까칠한 사람에게 웃으며 넘기는 심리 방어술 25', desc: '진상 고객·어려운 부탁·감정 소모를 줄이는 대화 스크립트를 담은 생활 심리 가이드.', cta: '책 보러 가기 →', slug: 'calm-boundary' },
        familyTalk: { icon: '💬', title: '부부·가족 갈등 없이 말하는 대화 기술 24', desc: '같은 말도 싸움으로 번지지 않게 하는 24가지 대화법.', cta: '책 보러 가기 →', slug: 'family-talk-24' },
        dream: { icon: '🌙', title: '어젯밤 꿈이 궁금하면 — 꿈해몽 사전', desc: '돼지·뱀·물·불·조상 등 36가지 꿈을 아이콘 한 번으로 길몽·주의몽 지수까지 확인하세요.', cta: '꿈해몽 보러 가기 →', anchor: 'dream' },
        tarot: { icon: '🔮', title: '오늘의 타로 3장 뽑기', desc: '주제를 누르고 카드 3장을 고르면 오늘의 운세 리포트가 바로 나옵니다.', cta: '타로 뽑으러 가기 →', anchor: 'tarot' },
        randomGame: { icon: '🎲', title: '오늘의 인기 무료 게임', desc: '에서 지금 많이 하는 무료 게임으로 1분만 머리를 식혀 보세요.', cta: '게임 하러 가기 →' },
        moneyLeaks: { icon: '💸', title: '내 돈 새는 구멍 33가지', desc: '구독·수수료·습관 지출까지, 매달 조용히 빠져나가는 돈을 찾아 막는 실전 목록.', cta: '책 보러 가기 →', slug: 'money-leaks' },
        freeMoneyLeak: { icon: '🧾', title: '[무료] 고정비·구독 3분 진단 & 절감 계산기', desc: '월 고정비와 구독을 3분 만에 점검하고 얼마를 아낄 수 있는지 바로 계산합니다.', cta: '무료 진단 받기 →', slug: 'free-money-leak-kit' },
        comicMoney: { icon: '🗯️', title: '월급쟁이 탈출 실전 웹툰 1~10화', desc: '고정비·구독·세금의 함정을 웹툰으로 따라가며 고치는 1~4화 무료 웹툰.', cta: '웹툰 보러 가기 →', slug: 'comic-money-escape' },
        healthAging: { icon: '🌿', title: '10년 천천히 늙는 근육·혈당·수면·염증 4대 설계', desc: '노화 속도를 늦추는 운동·식사·수면 루틴을 한 권에 정리.', cta: '책 보러 가기 →', slug: 'health-aging' },
        deepSleep: { icon: '😴', title: '깊은 잠을 부르는 20분 밤 루틴', desc: '불면과 새벽 각성에 대응하는 저녁 루틴과 수면 환경 체크리스트.', cta: '책 보러 가기 →', slug: 'deep-sleep-routine' },
        bloodTest: { icon: '🩸', title: '혈액검사 수치 해독 가이드', desc: '건강검진 결과지를 받아 들고 숫자가 무슨 뜻인지 바로 확인하는 30분 가이드.', cta: '책 보러 가기 →', slug: 'blood-test-decoder' },
        career40: { icon: '🧭', title: '40+ 커리어·자산 재설계', desc: '중년 이직·재취업과 자산 구조를 현실 숫자로 다시 짜는 안내서.', cta: '책 보러 가기 →', slug: 'career-40-reset' },
        zeroAd: { icon: '🏪', title: '광고비 0원으로 단골 만드는 장사 심리학 25', desc: '동네 가게와 소규모 사업이 광고 없이 단골을 만드는 25가지 원칙.', cta: '책 보러 가기 →', slug: 'zero-ad-regulars' },
        burnoutReset: { icon: '🔋', title: '만성 피로·번아웃 21일 리셋', desc: '쉬어도 안 풀리는 피로와 번아웃을 21일 루틴으로 되돌리는 방법.', cta: '책 보러 가기 →', slug: 'burnout-reset-21' },
        affiliate: {
          icon: '💬', title: 'AI 정밀 인생 리포트 — 정통 명리·타로 교차 검증', tag: '자체 추천 서비스',
          desc: '궁금한 점을 직접 질문하고 답을 받아 보세요. 정통 명리와 타로를 교차 검증하는 KORENART 자체 AI 정밀 인생 리포트입니다. ₩1,900 · 총 5회 · 72시간 유지 · A4 인쇄/PDF 저장.',
          note: 'KORENART가 직접 운영하는 자체 AI 정밀 인생 리포트입니다(제휴·광고 수수료 없음). 사람 전문가가 아닌 AI가 정밀하게 풀이합니다.',
          url: 'https://korenart.kr/play/fortune/ko/consult/', cta: 'AI 정밀 인생 리포트 보기 →'
        }
      }
    },
    ads: { label: 'AD', note: '광고' },
    links: {
      gameok: 'https://korenart.kr/play/ko/',
      fortune: 'https://korenart.kr/play/fortune/ko/',
      storeHome: 'https://korenart.kr/store/ko/',
      storeDetail: 'https://korenart.kr/store/p/ko/{slug}.html'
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
    luckyColors: ['금색', '진홍색', '에메랄드색', '남색', '보라색', '은회색', '산호색', '청록색', '호박색', '장미색', '아이보리색', '쪽빛'],
    luckyHours: ['오전 7–9시', '오전 9–11시', '오전 11시–오후 1시', '오후 1–3시', '오후 3–5시', '오후 7–9시'],
    footer: {
      disclaimer: '이 리포트는 전통 타로 상징과 꿈해몽을 오늘의 참고·오락용으로 정리한 거예요. 미래를 단정하거나 보장하지 않으며, 의료·법률·투자 등 중요한 결정은 전문가와 상의하세요.'
    }
  };
})(window);
