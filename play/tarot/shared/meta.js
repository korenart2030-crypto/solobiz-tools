/* =====================================================================
   타로 · 꿈해몽 — 언어 공통 메타 (2026-12-21)
   · 22 대아르카나: 번호 · 점수 [정방향종합, 역방향종합, 재물, 건강, 애정·가정, 직장·사업]
     (역방향 분야별 점수 = 100 - 정방향 분야 점수)
   · 36 꿈: 아이콘 · 분류 · 이어지는 꿈
   ===================================================================== */
(function (g) {
  g.TAROT_META = {
    order: ['fool', 'magician', 'priestess', 'empress', 'emperor', 'hierophant', 'lovers', 'chariot', 'strength', 'hermit', 'wheel', 'justice', 'hanged', 'death', 'temperance', 'devil', 'tower', 'star', 'moon', 'sun', 'judgement', 'world'],
    num: ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'],
    /* [upOverall, revOverall, moneyUp, healthUp, loveUp, workUp] */
    scores: {
      fool:      [64, 46, 50, 70, 72, 58],
      magician:  [80, 48, 82, 68, 66, 86],
      priestess: [62, 50, 60, 66, 64, 58],
      empress:   [83, 52, 80, 78, 88, 70],
      emperor:   [74, 54, 76, 66, 60, 84],
      hierophant:[66, 48, 64, 68, 66, 70],
      lovers:    [82, 50, 66, 70, 92, 64],
      chariot:   [76, 44, 72, 72, 58, 84],
      strength:  [82, 52, 68, 86, 74, 76],
      hermit:    [54, 60, 48, 70, 52, 56],
      wheel:     [72, 46, 78, 62, 66, 70],
      justice:   [70, 46, 70, 66, 62, 74],
      hanged:    [40, 62, 40, 48, 46, 38],
      death:     [46, 64, 44, 50, 44, 46],
      temperance:[78, 54, 70, 84, 74, 72],
      devil:     [34, 74, 40, 30, 32, 40],
      tower:     [30, 56, 28, 36, 30, 32],
      star:      [88, 58, 76, 84, 84, 78],
      moon:      [50, 56, 48, 54, 52, 48],
      sun:       [94, 66, 88, 92, 88, 86],
      judgement: [70, 52, 68, 70, 64, 72],
      world:     [90, 62, 84, 84, 84, 84]
    },
    /* 12 행운 컬러 스와치 (i18n.luckyColors 와 같은 순서) */
    colorHex: ['#D4A017', '#B22222', '#1E7A5A', '#1F3A6E', '#6B4BA3', '#8A97A3', '#E0604A', '#0F7C86', '#C77A16', '#C2557A', '#C9B88A', '#3B3F99'],
    /* 6 행운 시간대 (i18n.luckyHours 와 같은 순서) */
    hourIdx: [0, 1, 2, 3, 4, 5]
  };

  g.DREAM_META = [
    { id: 'pig',       icon: '🐷', cat: 'wealth', related: ['money', 'poop', 'snake', 'fish'] },
    { id: 'snake',     icon: '🐍', cat: 'wealth', related: ['pig', 'dragon', 'fish', 'water'] },
    { id: 'fish',      icon: '🐟', cat: 'wealth', related: ['water', 'sea', 'pig', 'money'] },
    { id: 'money',     icon: '💰', cat: 'wealth', related: ['pig', 'poop', 'thief', 'key'] },
    { id: 'poop',      icon: '💩', cat: 'wealth', related: ['pig', 'money', 'snake', 'water'] },
    { id: 'thief',     icon: '🦹', cat: 'wealth', related: ['money', 'chased', 'house', 'key'] },
    { id: 'key',       icon: '🔑', cat: 'wealth', related: ['money', 'house', 'thief', 'exam'] },
    { id: 'water',     icon: '💧', cat: 'health', related: ['rain', 'sea', 'drowning', 'fish'] },
    { id: 'fire',      icon: '🔥', cat: 'health', related: ['sun', 'blood', 'rain', 'house'] },
    { id: 'teeth',     icon: '🦷', cat: 'health', related: ['hair', 'blood', 'exam', 'death'] },
    { id: 'drowning',  icon: '🌊', cat: 'health', related: ['water', 'sea', 'fire', 'ghost'] },
    { id: 'blood',     icon: '🩸', cat: 'health', related: ['fire', 'teeth', 'baby', 'death'] },
    { id: 'sun',       icon: '☀️', cat: 'health', related: ['fire', 'bird', 'moon', 'flying'] },
    { id: 'hair',      icon: '💇', cat: 'health', related: ['teeth', 'moon', 'water', 'baby'] },
    { id: 'ancestors', icon: '🕯️', cat: 'love',   related: ['ghost', 'death', 'wedding', 'house'] },
    { id: 'wedding',   icon: '💍', cat: 'love',   related: ['baby', 'ancestors', 'house', 'naked'] },
    { id: 'baby',      icon: '👶', cat: 'love',   related: ['wedding', 'death', 'blood', 'ancestors'] },
    { id: 'cat',       icon: '🐱', cat: 'love',   related: ['dog', 'tiger', 'house', 'spider'] },
    { id: 'dog',       icon: '🐶', cat: 'love',   related: ['cat', 'ancestors', 'house', 'bird'] },
    { id: 'flying',    icon: '🕊️', cat: 'mind',   related: ['bird', 'mountain', 'naked', 'chased'] },
    { id: 'chased',    icon: '🏃', cat: 'mind',   related: ['thief', 'snake', 'exam', 'late'] },
    { id: 'naked',     icon: '🧥', cat: 'mind',   related: ['exam', 'wedding', 'flying', 'chased'] },
    { id: 'exam',      icon: '📝', cat: 'mind',   related: ['late', 'naked', 'chased', 'key'] },
    { id: 'death',     icon: '⚰️', cat: 'mind',   related: ['ancestors', 'ghost', 'baby', 'wedding'] },
    { id: 'ghost',     icon: '👻', cat: 'mind',   related: ['ancestors', 'death', 'house', 'spider'] },
    { id: 'spider',    icon: '🕷️', cat: 'mind',   related: ['snake', 'ghost', 'house', 'key'] },
    { id: 'late',      icon: '⏰', cat: 'mind',   related: ['exam', 'chased', 'house', 'key'] },
    { id: 'moon',      icon: '🌙', cat: 'mind',   related: ['sun', 'sea', 'snow', 'ghost'] },
    { id: 'tiger',     icon: '🐯', cat: 'life',   related: ['dragon', 'cat', 'mountain', 'snake'] },
    { id: 'dragon',    icon: '🐉', cat: 'life',   related: ['tiger', 'snake', 'water', 'sun'] },
    { id: 'bird',      icon: '🐦', cat: 'life',   related: ['flying', 'key', 'sun', 'mountain'] },
    { id: 'house',     icon: '🏠', cat: 'life',   related: ['rain', 'ancestors', 'key', 'wedding'] },
    { id: 'rain',      icon: '🌧️', cat: 'life',   related: ['water', 'sea', 'snow', 'drowning'] },
    { id: 'snow',      icon: '❄️', cat: 'life',   related: ['rain', 'mountain', 'moon', 'house'] },
    { id: 'mountain',  icon: '⛰️', cat: 'life',   related: ['flying', 'snow', 'sun', 'key'] },
    { id: 'sea',       icon: '⛵', cat: 'life',   related: ['water', 'rain', 'fish', 'moon'] }
  ];
  g.DREAM_CATS = ['wealth', 'health', 'love', 'mind', 'life'];
})(window);
