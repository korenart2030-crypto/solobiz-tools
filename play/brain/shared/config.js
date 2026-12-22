/* 두뇌나이 연구소 — 배포 설정 (2026-12-21)
   siteBase: 배포 예정 경로(정식 배포 시 그대로 사용). 공유 문구·canonical 기준.
   adsense: AdSense 광고 슬롯(상단 1곳). 광고가 로드되지 않으면 주황 구분 박스 안에 자리만 표시.
   links[lang]: 1~3순위 거미줄 추천 카드의 실제 목적지(2026-12-21 실서버 200 확인).
     · play    — gameok.net/{lang}/ 무료 두뇌 훈련 게임(7개국 라이브)
     · book    — 건강·장수 책(ko/en/ja/zh=각 언어 판, de/fr/es=영어 판으로 연결 — 서유럽 스토어 개설 시 교체)
     · fortune — 오늘의 운세/사주(ko/en/ja/zh=각 언어 판, de/fr/es=영어 판 — 서유럽 타로·사주 배포 시 교체)
     · money   — 절세·재테크 책(ko/en/ja/zh=각 언어 판, de/fr/es=영어 판)
*/
window.BRAIN_CONFIG = {
  siteBase: 'https://korenart.kr/play/brain',
  adsense: { client: 'ca-pub-5399070090279363', slot: '2322607975' },
  ga: 'G-JB7RREPJQK',
  links: {
    ko: {
      play: 'https://korenart.kr/play/ko/',
      book: 'https://korenart.kr/store/p/ko/health-aging.html',
      fortune: 'https://korenart.kr/play/fortune/ko/',
      money: 'https://korenart.kr/store/p/ko/kr-yearend-tax.html'
    },
    en: {
      play: 'https://korenart.kr/play/en/',
      book: 'https://korenart.kr/store/p/en/health-aging.html',
      fortune: 'https://korenart.kr/play/fortune/en/',
      money: 'https://korenart.kr/store/p/en/us-retirement-401k.html'
    },
    ja: {
      play: 'https://korenart.kr/play/ja/',
      book: 'https://korenart.kr/store/p/ja/health-aging.html',
      fortune: 'https://korenart.kr/play/fortune/ja/',
      money: 'https://korenart.kr/store/p/ja/jp-tax-nisa-ja.html'
    },
    zh: {
      play: 'https://korenart.kr/play/zh/',
      book: 'https://korenart.kr/store/p/zh/health-aging.html',
      fortune: 'https://korenart.kr/play/fortune/zh/',
      money: 'https://korenart.kr/store/p/zh/tw-labor-tax-zh.html'
    },
    de: {
      play: 'https://korenart.kr/play/de/',
      book: 'https://korenart.kr/store/p/en/health-aging.html',
      fortune: 'https://korenart.kr/play/fortune/de/',
      money: 'https://korenart.kr/store/p/en/us-retirement-401k.html'
    },
    fr: {
      play: 'https://korenart.kr/play/fr/',
      book: 'https://korenart.kr/store/p/en/health-aging.html',
      fortune: 'https://korenart.kr/play/fortune/fr/',
      money: 'https://korenart.kr/store/p/en/us-retirement-401k.html'
    },
    es: {
      play: 'https://korenart.kr/play/es/',
      book: 'https://korenart.kr/store/p/en/health-aging.html',
      fortune: 'https://korenart.kr/play/fortune/es/',
      money: 'https://korenart.kr/store/p/en/us-retirement-401k.html'
    }
  }
};
