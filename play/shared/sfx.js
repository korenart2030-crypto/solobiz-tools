(function () {
  'use strict';
  var KP = window.KP = window.KP || {};
  var KEY = 'knplay_sfx';
  var enabled = true;
  try { enabled = localStorage.getItem(KEY) !== '0'; } catch (e) {}
  var ac = null, master = null;

  var BASE = '';
  try { var _cs = document.currentScript; if (_cs && _cs.src) BASE = _cs.src.replace(/[^\/]*$/, ''); } catch (e) {}
  var VOICE_CLIPS = ['assa', 'jjak', 'jjok', 'ttadak', 'godori', 'cheongdan', 'hongdan', 'chodan', 'pansweep', 'poktan', 'ppeok', 'hundeul', 'won-go', 'tu-go', 'sseu-ri-go', 'po-go', 'stop', 'pibak', 'gwangbak', 'gobak', 'hanpan', 'sseuksseuk', 'ssaetda'];
  var VOICE_ALIAS = {
    '아싸': 'assa', '짝': 'jjak', '쪽': 'jjok', '따닥': 'ttadak', '고도리': 'godori',
    '청단': 'cheongdan', '홍단': 'hongdan', '초단': 'chodan',
    '판쓸이': 'pansweep', '싹쓸이': 'pansweep', '폭탄': 'poktan', '뻑': 'ppeok', '흔들': 'hundeul',
    '원고': 'won-go', '투고': 'tu-go', '쓰리고': 'sseu-ri-go', '포고': 'po-go', '스톱': 'stop',
    '피박': 'pibak', '광박': 'gwangbak', '고박': 'gobak', '한판': 'hanpan', '쓱쓱': 'sseuksseuk', '쌌다': 'ssaetda'
  };
  var voiceEls = {};
  function voiceKeyOf(text) {
    var t = String(text == null ? '' : text).replace(/[\s!~.,?]+/g, '');
    if (!t) return '';
    if (VOICE_ALIAS[t]) return VOICE_ALIAS[t];
    var keys = Object.keys(VOICE_ALIAS);
    for (var i = 0; i < keys.length; i++) { if (t.indexOf(keys[i]) >= 0) return VOICE_ALIAS[keys[i]]; }
    return '';
  }
  function clipUrl(file) {
    if (BASE) return BASE + 'sfx/' + file + '.mp3';
    return (window.KP_CLIP_BASE || '../shared/sfx/') + file + '.mp3';
  }
  function playVoice(key, vol, fallbackText, fallbackLang) {
    if (!enabled || !key || (KP.lang && KP.lang !== 'ko')) return false;
    if (VOICE_CLIPS.indexOf(key) < 0) return false;
    try {
      var a = voiceEls[key];
      if (!a) {
        a = new Audio(clipUrl(key));
        a.preload = 'auto';
        a.setAttribute('data-kp-voice', key);
        voiceEls[key] = a;
      }
      a.volume = vol == null ? 0.95 : vol;
      try { a.currentTime = 0; } catch (e) {}
      var p = a.play();
      if (p && p.catch) p.catch(function () {});
      return true;
    } catch (e) { return false; }
  }
  function getCtx() {
    if (ac) return ac;
    try {
      var C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      ac = new C();
      master = ac.createGain();
      master.gain.value = 0.42;
      master.connect(ac.destination);
    } catch (e) { ac = null; }
    return ac;
  }
  function resume() {
    try { var c = getCtx(); if (c && c.state === 'suspended' && c.resume) { var pending=c.resume(); if(pending && pending.catch) pending.catch(function(){}); } } catch (e) {}
  }
  /* ---------- 합성 헬퍼 ---------- */
  function tone(c, freq, dur, type, vol, when, endFreq) {
    try {
      var t0 = c.currentTime + (when || 0);
      var o = c.createOscillator(), g = c.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(freq, t0);
      if (endFreq) o.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t0 + dur);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol || 0.25, t0 + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(master);
      o.start(t0); o.stop(t0 + dur + 0.03);
    } catch (e) {}
  }
  function noise(c, dur, freq, q, vol, when, type) {
    try {
      var t0 = c.currentTime + (when || 0);
      var len = Math.max(1, Math.floor(c.sampleRate * dur));
      var buf = c.createBuffer(1, len, c.sampleRate);
      var data = buf.getChannelData(0);
      for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      var src = c.createBufferSource(); src.buffer = buf;
      var f = c.createBiquadFilter(); f.type = type || 'bandpass'; f.frequency.value = freq || 1800; f.Q.value = q || 1.2;
      var g = c.createGain(); g.gain.setValueAtTime(vol || 0.3, t0);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(f); f.connect(g); g.connect(master);
      src.start(t0); src.stop(t0 + dur + 0.02);
    } catch (e) {}
  }

  function noiseSweep(c, dur, f0, f1, q, vol, when) {
    try {
      var t0 = c.currentTime + (when || 0);
      var len = Math.max(1, Math.floor(c.sampleRate * dur));
      var buf = c.createBuffer(1, len, c.sampleRate);
      var data = buf.getChannelData(0);
      for (var i = 0; i < len; i++) { data[i] = (Math.random() * 2 - 1) * (1 - i / len); }
      var src = c.createBufferSource(); src.buffer = buf;
      var f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = q || 1.2;
      f.frequency.setValueAtTime(f0 || 600, t0);
      f.frequency.exponentialRampToValueAtTime(Math.max(80, f1 || 2400), t0 + dur);
      var g = c.createGain(); g.gain.setValueAtTime(vol || 0.28, t0);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(f); f.connect(g); g.connect(master);
      src.start(t0); src.stop(t0 + dur + 0.02);
    } catch (e) {}
  }

  /* 물리 계열 리얼 효과음 — 나무·돌·종이·패·주사위·윷 (다층 노이즈 + 공명음 합성) */
  function woodBody(c, f, dur, vol, when) { tone(c, f, dur, 'triangle', vol, when || 0, f * 0.5); tone(c, f * 0.62, dur * 1.25, 'sine', vol * 0.55, (when || 0) + 0.006, f * 0.3); }
  var SOUNDS = {
    click: function (c) { tone(c, 660, 0.05, 'triangle', 0.10, 0, 420); },
    stone: function (c) { /* 바둑·오목 — 맑고 경쾌한 바둑돌 '탁!' (딱딱한 유리·자갈이 나무판에) */
      noise(c, 0.018, 3600, 2.8, 0.44);
      tone(c, 1720, 0.032, 'triangle', 0.30, 0, 1150);
      tone(c, 860, 0.05, 'sine', 0.18, 0.002, 520);
      noise(c, 0.05, 2200, 1.5, 0.22, 0.005);
      woodBody(c, 430, 0.075, 0.14, 0.006);
      noise(c, 0.018, 4300, 3.0, 0.10, 0.042);
    },
    piece: function (c) { /* 장기 팔각 나무알 — 묵직한 나무판 위 '딱!' */
      noise(c, 0.026, 420, 1.6, 0.5);
      woodBody(c, 180, 0.11, 0.42, 0);
      tone(c, 350, 0.045, 'square', 0.13, 0.002, 180);
      noise(c, 0.045, 1400, 2.2, 0.24, 0.004);
      noise(c, 0.03, 2400, 2.8, 0.14, 0.018);
      tone(c, 540, 0.03, 'sine', 0.10, 0.02, 300);
      noise(c, 0.032, 900, 1.8, 0.10, 0.078);
    },
    card: function (c) { /* 종이 카드 '슥— 착!' */
      noise(c, 0.075, 2500, 0.7, 0.18, 0, 'highpass');
      noise(c, 0.05, 4800, 1.1, 0.20, 0.012);
      noise(c, 0.024, 3200, 2.4, 0.36, 0.056);
      tone(c, 2150, 0.022, 'triangle', 0.10, 0.056, 1300);
      noise(c, 0.032, 1500, 1.2, 0.12, 0.07);
    },
    slap: function (c) { /* 화투패 '딱!' 내려치는 묵직한 타격음 — 노이즈 버스트 + 우드 공명(대역 통과) + 로우 바디 */
      noise(c, 0.05, 2600, 1.5, 0.58, 0);
      noise(c, 0.03, 950, 2.4, 0.52, 0.004, 'bandpass');
      noise(c, 0.1, 330, 0.9, 0.46, 0.012, 'lowpass');
      tone(c, 185, 0.17, 'sine', 0.42, 0, 78);
      tone(c, 315, 0.1, 'triangle', 0.3, 0, 150);
      tone(c, 1350, 0.035, 'triangle', 0.14, 0, 760);
    },
    kkang: function (c) { /* 2026-12-30 PR #103AE (#108830) — 고스톱 폭탄 3연타 마지막 "깡!" 강타: slap 보다 크고 쨍한 강조음 */
      noise(c, 0.06, 3200, 1.2, 0.85, 0);
      noise(c, 0.04, 1100, 2.0, 0.80, 0.004, 'bandpass');
      noise(c, 0.15, 280, 0.8, 0.72, 0.01, 'lowpass');
      tone(c, 150, 0.24, 'sine', 0.62, 0, 58);
      tone(c, 330, 0.15, 'triangle', 0.46, 0, 120);
      tone(c, 1480, 0.06, 'triangle', 0.36, 0, 900);
      tone(c, 2100, 0.05, 'triangle', 0.30, 0.012, 1300);
      noise(c, 0.09, 5200, 0.9, 0.30, 0.02, 'highpass');
    },
    sweep: function (c) { /* 먹은 패를 쓱쓱 쓸어 담는 소리 */
      noiseSweep(c, 0.16, 420, 2400, 1.1, 0.38, 0);
      noiseSweep(c, 0.15, 600, 3000, 1.3, 0.34, 0.14);
      noiseSweep(c, 0.13, 520, 1800, 1.1, 0.24, 0.29);
    },
    deal: function (c) { /* 패를 휙 뒤집어 내는 소리 */
      noiseSweep(c, 0.12, 700, 2600, 1.4, 0.24, 0);
      noise(c, 0.022, 3200, 1.8, 0.2, 0.1);
    },
    tile: function (c) { /* 마작 두꺼운 상아 패 '찰칵!' */
      noise(c, 0.015, 4300, 3.0, 0.48);
      tone(c, 2100, 0.032, 'square', 0.10, 0, 1300);
      noise(c, 0.02, 2600, 2.2, 0.42, 0.028);
      tone(c, 1380, 0.05, 'triangle', 0.20, 0.03, 820);
      woodBody(c, 310, 0.09, 0.16, 0.032);
      noise(c, 0.05, 800, 1.4, 0.14, 0.036);
    },
    flip: function (c) { noise(c, 0.045, 2400, 1.0, 0.24); noise(c, 0.022, 3400, 2.2, 0.2, 0.03); tone(c, 900, 0.04, 'triangle', 0.1, 0, 520); },
    jump: function (c) { tone(c, 520, 0.07, 'triangle', 0.2, 0, 880); },
    win: function (c) { /* 화려한 팡파레 — 트럼펫 아르페지오 + 화음 + 심벌 + 팀파니 (2026-12-21 고도화) */
      var m = [523, 659, 784, 1047, 1319];
      for (var i = 0; i < m.length; i++) { tone(c, m[i], 0.13, 'triangle', 0.26, i * 0.085); tone(c, m[i] * 2, 0.07, 'sine', 0.07, i * 0.085); }
      var t0 = m.length * 0.085 + 0.02;
      tone(c, 1047, 0.42, 'triangle', 0.27, t0); tone(c, 1319, 0.42, 'triangle', 0.21, t0);
      tone(c, 1568, 0.42, 'sine', 0.19, t0); tone(c, 784, 0.42, 'triangle', 0.17, t0);
      tone(c, 523, 0.46, 'sine', 0.15, t0);
      noise(c, 0.5, 7000, 0.9, 0.13, t0, 'highpass');
      for (var k = 0; k < 5; k++) tone(c, 130, 0.08, 'sine', 0.2, t0 + k * 0.07, 80);
      tone(c, 1568, 0.28, 'triangle', 0.17, t0 + 0.4); tone(c, 2093, 0.36, 'triangle', 0.17, t0 + 0.48);
    },
    lose: function (c) {
      tone(c, 392, 0.14, 'triangle', 0.24, 0.0); tone(c, 330, 0.14, 'triangle', 0.22, 0.13);
      tone(c, 247, 0.28, 'sine', 0.22, 0.26, 180);
    },
    bad: function (c) { tone(c, 180, 0.12, 'square', 0.14, 0, 120); noise(c, 0.06, 400, 0.8, 0.18); },
    gogo: function (c) { tone(c, 660, 0.1, 'triangle', 0.22, 0, 990); tone(c, 990, 0.16, 'triangle', 0.24, 0.09, 1320); },
    stop: function (c) { tone(c, 880, 0.1, 'triangle', 0.24, 0); tone(c, 1174, 0.2, 'triangle', 0.26, 0.09); },
    shuffle: function (c) { for (var i = 0; i < 7; i++) noise(c, 0.05, 2000 + (i % 3) * 500, 1.0, 0.22, i * 0.045, 'highpass'); noise(c, 0.05, 1200, 1.2, 0.24, 0.34); },
    dice: function (c) { /* 주사위 — 여러 번 튀며 굴러가다 톡톡 착지 */
      var gaps = [0, 0.05, 0.11, 0.19, 0.29, 0.41, 0.55];
      for (var i = 0; i < gaps.length; i++) {
        noise(c, 0.02, 1900 + (i % 3) * 560, 2.4, 0.34 - i * 0.03, gaps[i]);
        tone(c, 460 + (i % 4) * 75, 0.032, 'square', 0.075, gaps[i], 250);
        tone(c, 195, 0.05, 'sine', 0.11, gaps[i], 120);
      }
      noise(c, 0.04, 1350, 1.5, 0.4, 0.72); tone(c, 290, 0.07, 'triangle', 0.26, 0.72, 140);
      noise(c, 0.03, 1700, 1.9, 0.22, 0.8); tone(c, 330, 0.05, 'triangle', 0.14, 0.8, 170);
    },
    yut: function (c) { /* 윷가락 4개가 공중에서 돌다 딱딱딱 연달아 떨어지는 소리 */
      for (var i = 0; i < 9; i++) {
        var w = 0.02 + i * 0.045;
        noise(c, 0.02, 2900 - i * 90, 2.6, 0.27 - i * 0.015, w);
        tone(c, 1520 - i * 70, 0.03, 'triangle', 0.12, w, 760);
        if (i % 2 === 0) tone(c, 225, 0.045, 'sine', 0.11, w, 140);
      }
      for (var j = 0; j < 4; j++) {
        var t2 = 0.5 + j * 0.058;
        noise(c, 0.03, 1500, 1.6, 0.36, t2); woodBody(c, 300 - j * 24, 0.06, 0.2, t2);
      }
      noise(c, 0.05, 1000, 1.2, 0.24, 0.76);
    },
    capture: function (c) { /* 따낸 돌이 쓸려 나가는 소리 */ noise(c, 0.09, 1500, 0.8, 0.26, 0, 'highpass'); noise(c, 0.05, 2600, 1.6, 0.18, 0.03); tone(c, 760, 0.09, 'triangle', 0.16, 0, 420); },
    select: function (c) { tone(c, 880, 0.04, 'triangle', 0.14, 0, 1100); },
    check: function (c) { /* 장군! 두 음 경보 */ tone(c, 988, 0.09, 'square', 0.16, 0); tone(c, 1319, 0.14, 'square', 0.18, 0.1); noise(c, 0.04, 3000, 1.6, 0.24, 0.02); },
    bounce: function (c) { tone(c, 880, 0.045, 'square', 0.12, 0, 660); },
    tick: function (c, seconds) {
      var urgent = seconds === 1;
      tone(c, urgent ? 1560 : 1190, 0.11, 'triangle', urgent ? 0.72 : 0.65, 0, urgent ? 1420 : 1030);
    },
    timeup: function (c) { /* 시간 초과 */ tone(c, 660, 0.14, 'triangle', 0.50, 0); tone(c, 520, 0.14, 'triangle', 0.43, 0.14); tone(c, 330, 0.36, 'sawtooth', 0.2, 0.28, 140); },
    /* ---- 2026-12-21 polish: 리얼 키·종이·주사위 컵·윷·팡파레 · 박수 ---- */
    key: function (c) { /* 기계식 키보드 '딸깍' */
      noise(c, 0.01, 3200, 3.2, 0.32);
      tone(c, 1500, 0.022, 'square', 0.10, 0, 820);
      tone(c, 210, 0.04, 'sine', 0.16, 0.001, 120);
      noise(c, 0.018, 900, 1.4, 0.16, 0.006);
    },
    paper: function (c) { /* 종이 넘기기 '사각' */
      noise(c, 0.08, 2800, 0.7, 0.20, 0, 'highpass');
      noise(c, 0.035, 4600, 1.2, 0.22, 0.02);
      noise(c, 0.02, 3000, 2.2, 0.18, 0.065);
    },
    ok: function (c) { /* 정답 반짝임 (E6→B6) */
      tone(c, 1318, 0.07, 'triangle', 0.20, 0, 1318);
      tone(c, 1976, 0.14, 'triangle', 0.22, 0.06);
      tone(c, 2637, 0.12, 'sine', 0.10, 0.06);
    },
    combo: function (c) { /* 콤보 상승 아르페지오 */
      var n = [1047, 1319, 1568, 2093];
      for (var i = 0; i < n.length; i++) tone(c, n[i], 0.08, 'triangle', 0.18, i * 0.05);
      noise(c, 0.05, 6000, 1.0, 0.10, 0.02, 'highpass');
    },
    pop: function (c) { tone(c, 620, 0.04, 'sine', 0.2, 0, 1040); noise(c, 0.012, 3600, 2.4, 0.18, 0.004); },
    boom: function (c) { /* 지뢰 폭발 */
      noise(c, 0.32, 140, 0.6, 0.6, 0, 'lowpass');
      noise(c, 0.18, 900, 0.8, 0.42, 0.01);
      tone(c, 90, 0.34, 'sawtooth', 0.4, 0, 40);
      tone(c, 240, 0.12, 'square', 0.16, 0, 60);
      noise(c, 0.4, 300, 0.5, 0.2, 0.08, 'lowpass');
    },
    whoosh: function (c) { noise(c, 0.18, 700, 0.9, 0.24, 0, 'bandpass'); noise(c, 0.12, 1600, 1.1, 0.14, 0.05, 'bandpass'); },
    slide: function (c) { /* 타일 미끄러짐 */
      noise(c, 0.1, 1100, 1.0, 0.2, 0, 'bandpass'); tone(c, 330, 0.07, 'sine', 0.12, 0, 440);
    },
    merge: function (c) { /* 2048 합치기 '뽁' */
      tone(c, 520, 0.05, 'triangle', 0.22, 0, 880); tone(c, 880, 0.09, 'triangle', 0.2, 0.045, 1320); noise(c, 0.02, 3000, 2.0, 0.2, 0.01);
    },
    cup: function (c) { /* 주사위 컵 흔들기 — 찰랑찰랑 다중 타격 */
      for (var i = 0; i < 14; i++) {
        var w = i * 0.032 + (i % 3) * 0.004;
        noise(c, 0.02, 1500 + (i % 4) * 420, 2.4, 0.30 - i * 0.008, w);
        tone(c, 340 + (i % 5) * 70, 0.03, 'square', 0.06, w, 220);
        if (i % 2 === 0) tone(c, 180, 0.04, 'sine', 0.10, w, 110);
      }
      noise(c, 0.12, 800, 0.8, 0.18, 0.46, 'bandpass');
    },
    diceLand: function (c) { /* 상아 주사위 하나 착지 '톡' */
      noise(c, 0.02, 2400, 2.6, 0.38);
      tone(c, 560, 0.03, 'triangle', 0.18, 0, 300);
      tone(c, 230, 0.05, 'sine', 0.16, 0.002, 130);
      noise(c, 0.028, 1200, 1.6, 0.2, 0.03);
    },
    yutThrow: function (c) { /* 윷가락 네 개를 힘껏 던지는 휙— */
      noise(c, 0.28, 600, 0.8, 0.26, 0, 'bandpass');
      noise(c, 0.2, 1400, 1.0, 0.16, 0.06, 'highpass');
      for (var i = 0; i < 4; i++) tone(c, 420 + i * 90, 0.06, 'triangle', 0.08, 0.04 + i * 0.05, 700 + i * 80);
    },
    yutLand: function (c) { /* 윷가락이 멍석에 딱딱딱 떨어지는 타격 */
      for (var j = 0; j < 4; j++) {
        var t = j * 0.045;
        noise(c, 0.03, 1300 + j * 120, 1.8, 0.4, t);
        woodBody(c, 260 - j * 22, 0.07, 0.24, t);
      }
      noise(c, 0.1, 500, 0.9, 0.22, 0.02, 'lowpass');
    },
    clap: function (c) { /* 박수 갈채 — 여러 사람이 '짝짝짝짝' 약 1.8초 (2026-12-22 실제 박수 느낌으로 고도화) */
      for (var k = 0; k < 72; k++) {
        var r = Math.abs(Math.sin((k + 1) * 12.9898) * 43758.5453) % 1;
        var r2 = Math.abs(Math.sin((k + 1) * 78.233) * 12345.6789) % 1;
        var tt = 0.02 + (k / 72) * 1.5 + r * 0.022;
        var f = 1000 + r2 * 2300;
        var env = k < 10 ? 0.10 + k * 0.018 : (k > 56 ? Math.max(0.05, 0.27 - (k - 56) * 0.011) : 0.27);
        noise(c, 0.024 + r * 0.013, f, 1.5 + r2 * 1.3, env, tt);
        if (k % 2 === 0) noise(c, 0.03, f * 0.52, 1.15, env * 0.55, tt + 0.005, 'bandpass');
        if (k % 5 === 0) tone(c, 180 + r2 * 150, 0.03, 'sine', 0.07, tt, 90);
      }
      noise(c, 0.9, 1500, 0.55, 0.05, 0.06, 'bandpass');
      noise(c, 1.1, 2400, 0.5, 0.035, 0.12, 'highpass');
    },
    entry: function (c) { /* 게임 입장 팡파레 — '딘-디-딘-딘~' 경쾌한 4음 + 마무리 화음 */
      var n = [523, 659, 784, 1047];
      tone(c, n[0], 0.085, 'triangle', 0.24, 0);
      tone(c, n[0] * 2, 0.05, 'sine', 0.06, 0);
      tone(c, n[1], 0.085, 'triangle', 0.24, 0.11);
      tone(c, n[2], 0.085, 'triangle', 0.25, 0.22);
      tone(c, n[3], 0.34, 'triangle', 0.28, 0.34);
      tone(c, n[2], 0.34, 'triangle', 0.15, 0.34);
      tone(c, n[0], 0.34, 'triangle', 0.12, 0.34);
      tone(c, n[3] * 1.5, 0.24, 'sine', 0.11, 0.34);
      tone(c, 130, 0.1, 'sine', 0.16, 0.34, 80);
      noise(c, 0.22, 7000, 1.0, 0.07, 0.34, 'highpass');
    }
  };
  SOUNDS.applause = SOUNDS.clap;
  /* 게임별 별칭 — 기존 호출과 호환 */
  SOUNDS.janggi = SOUNDS.piece; SOUNDS.baduk = SOUNDS.stone; SOUNDS.gomoku = SOUNDS.stone;
  SOUNDS.mahjong = SOUNDS.tile; SOUNDS.cardflip = SOUNDS.card; SOUNDS.carddeal = SOUNDS.card; SOUNDS.roll = SOUNDS.dice;

  /* ---------- 사람 목소리 클립(mp3) — 장기 장군!/멍군!/외통수! · 윷놀이 추임새 ---------- */
  var CLIPS = { jcheck: 'janggi-check', jmungun: 'janggi-mungun', jouitongsu: 'janggi-ouitongsu', check: 'janggi-check', mungun: 'janggi-mungun', ouitongsu: 'janggi-ouitongsu',
    yyut: 'yut-yut', ymo: 'yut-mo', ygeol: 'yut-geol', ygae: 'yut-gae', ydo: 'yut-do', yback: 'yut-back', ycatch: 'yut-catch', yup: 'yut-up', ybonus: 'yut-bonus', yfinish: 'yut-finish' };
  var clipCache = {};
  /* clipUrl(file) 은 위 사람 목소리 클립 블록의 공용 함수(현재 스크립트 위치 기준 shared/sfx/)를 그대로 쓴다 */
  function speakClip(name) {
    if (!enabled) return false;
    if (KP.lang && KP.lang !== 'ko') return false;
    var file = CLIPS[name] || name;
    if (!file) return false;
    try {
      var a = clipCache[file];
      if (!a) { a = new Audio(); a.preload = 'auto'; a.src = clipUrl(file); clipCache[file] = a; }
      try { a.currentTime = 0; } catch (e1) {}
      a.volume = 1;
      var pr = a.play();
      if (pr && pr.catch) pr.catch(function () {});
      return true;
    } catch (e) { return false; }
  }
  /* ---------- 실제 사물 녹음 샘플 (2026-12-22 · shared/sfx/*.mp3 · CC0 1.0) ----------
     · Freesound CC0 원음 트리밍·정규화본(work/real-sfx-pack-2026-12-22/sfx).
     · 재생 실패(파일 없음·자동재생 차단) 시에만 기존 합성음으로 폴백한다. */
  var SAMPLE_FILES = {
    go_place: 1, janggi_move: 1, janggi_capture: 1, yut_throw: 1, yut_move: 1,
    dice_roll: 1, dice_shake: 1, dice_land: 1, card_shuffle: 1, card_flip: 1, chip_bet: 1,
    tile_snap: 1, tile_shuffle: 1, chess_move: 1, win_fanfare: 1,
    wood_click: 1, paper_click: 1, wrong_buzz: 1, lose_sting: 1
  };
  /* 기존 게임 호출 이름 → 샘플 파일. 여기 없으면 기존 합성 SOUNDS[name] 그대로 재생. */
  var SAMPLE_ALIAS = {
    stone: 'go_place', baduk: 'go_place', gomoku: 'go_place',
    piece: 'janggi_move', janggi: 'janggi_move', chessMove: 'chess_move', chess: 'chess_move',
    capture: 'janggi_capture',
    yut: 'yut_throw', yutThrow: 'yut_throw', yutLand: 'yut_move', yutMove: 'yut_move',
    dice: 'dice_roll', roll: 'dice_roll', cup: 'dice_shake', diceLand: 'dice_land',
    shuffle: 'card_shuffle', cardShuffle: 'card_shuffle',
    card: 'card_flip', cardflip: 'card_flip', carddeal: 'card_flip', flip: 'card_flip', deal: 'card_flip',
    chip: 'chip_bet', chipBet: 'chip_bet', bet: 'chip_bet',
    tile: 'tile_snap', mahjong: 'tile_snap', slap: 'tile_snap', tileShuffle: 'tile_shuffle', sweep: 'tile_shuffle',
    win: 'win_fanfare', winFanfare: 'win_fanfare', bad: 'wrong_buzz', wrong: 'wrong_buzz', lose: 'lose_sting',
    click: 'wood_click', select: 'wood_click', key: 'wood_click', bounce: 'wood_click',
    paper: 'paper_click', merge: 'tile_snap'
  };
  var SAMPLE_VOL = { win_fanfare: 0.85, lose_sting: 0.85, wrong_buzz: 0.80, yut_throw: 0.95, dice_roll: 0.95,
                     tile_shuffle: 0.90, card_shuffle: 0.90, dice_shake: 0.90, tile_snap: 0.95, janggi_capture: 0.95 };
  var samplePools = {}, sampleIdx = {};
  function sampleFileOf(name) { return SAMPLE_FILES[name] ? name : (SAMPLE_ALIAS[name] || ''); }
  function samplePool(file) {
    if (samplePools[file]) return samplePools[file];
    var pool = [];
    for (var i = 0; i < 2; i++) {            /* 2보이스 풀: 빠른 연속 재생(카드 딜·칩 쌓기)도 겹쳐 재생 */
      try {
        var a = new Audio();
        a.preload = 'none';
        a.src = clipUrl(file);
        a.setAttribute('data-kp-sample', file);
        pool.push(a);
      } catch (e) {}
    }
    samplePools[file] = pool;
    return pool;
  }
  /* 실제 샘플 재생 시도. 재생 요청 성공 시 true, 실패(reject)하면 onFail(합성 폴백) 호출. */
  function playSample(name, onFail) {
    if (!enabled) return false;
    var file = sampleFileOf(name);
    if (!file) return false;
    try {
      var pool = samplePool(file);
      if (!pool.length) return false;
      var k = sampleIdx[file] = ((sampleIdx[file] || 0) + 1) % pool.length;
      var el = pool[k];
      el.volume = SAMPLE_VOL[file] != null ? SAMPLE_VOL[file] : 0.92;
      try { el.currentTime = 0; } catch (e0) {}
      var p = el.play();
      if (p && p.catch) p.catch(function () { if (onFail) onFail(); });
      return true;
    } catch (e) { return false; }
  }
  var lastPlay = { n: '', t: 0 };
  function playSynth(name, seconds) {
    if (!enabled) return;
    try {
      var c = getCtx(); if (!c) return;
      resume();
      var fn = SOUNDS[name] || SOUNDS.click;
      fn(c, seconds);
    } catch (e) {}
  }
  function play(name, seconds) {
    if (!enabled) return;
    if (name === "tick") return playSynth(name, seconds);
    if (CLIPS[name]) { speakClip(name); return; }
    try {
      var now = Date.now();
      /* win/lose 중복만 180ms 가드. 같은 이름 연타(카드 딜·칩·돌 연속)는 2보이스 풀로 겹쳐 재생. */
      if (name === lastPlay.n && now - lastPlay.t < 180 && (name === 'win' || name === 'lose')) return;
      lastPlay = { n: name, t: now };
    } catch (e) {}
    if (playSample(name, function () { playSynth(name); })) return;   /* 실제 사물 녹음 우선 */
    playSynth(name);                                                   /* 파일 없음·미매핑 → 기존 합성음 */
  }

  function speak(text, lang) {
    if (!enabled || !text || (lang || KP.lang || 'ko') !== 'ko') return false;
    return playVoice(voiceKeyOf(text), 0.95);
  }
  function stopClips() {
    if (KP.voice && KP.voice.stop) KP.voice.stop();
    function pause(a) { try { a.pause(); } catch (e) {} }
    Object.keys(voiceEls).forEach(function (k) { pause(voiceEls[k]); });
    Object.keys(clipCache).forEach(function (k) { pause(clipCache[k]); });
    Object.keys(samplePools).forEach(function (k) { samplePools[k].forEach(pause); });
  }
  var scene = document.getElementById('gameview');
  if (scene && window.MutationObserver) {
    new MutationObserver(function () {
      if (scene.hidden) {
        stopClips();
        if (KP.voice && KP.voice.clear) KP.voice.clear();
      }
    }).observe(scene, { attributes: true, attributeFilter: ['hidden'] });
  }
  function setEnabled(v) {
    enabled = !!v;
    try { localStorage.setItem(KEY, enabled ? '1' : '0'); } catch (e) {}
    paintAll();
    if (master) master.gain.value = enabled ? 0.42 : 0;
    if (!enabled) stopClips();
  }

  /* ---------- F-10 2026-12-30 효과음(음소거) 토글 버튼 ----------
     #sfxbtn(허브 [자주 찾는 게임] 머리줄) · #sfxbtn-gv(게임 화면 머니 칩 줄) 두 곳이 같은 상태를 쓴다.
     상태는 localStorage 'knplay_sfx' 에 저장되고(로드 때 읽음), KP.sfx.setEnabled() 와 항상 동기화된다. */
  var SFX_LABELS = {
    ko: ['효과음 끄기', '효과음 켜기'],
    en: ['Mute sound effects', 'Unmute sound effects'],
    ja: ['効果音をオフ', '効果音をオン'],
    zh: ['關閉音效', '開啟音效'],
    de: ['Ton aus', 'Ton an'],
    fr: ['Couper le son', 'Activer le son'],
    es: ['Silenciar sonido', 'Activar sonido']
  };
  function sfxLabel() {
    var L = SFX_LABELS[KP.lang] || SFX_LABELS.en;
    return enabled ? L[0] : L[1];
  }
  function paint(b) {
    if (!b) return;
    var txt = enabled ? '🔊' : '🔇';
    if (b.textContent !== txt) b.textContent = txt;
    b.setAttribute('aria-pressed', enabled ? 'true' : 'false');
    b.setAttribute('aria-label', sfxLabel());
    b.setAttribute('title', sfxLabel());
    b.setAttribute('data-sfx-state', enabled ? 'on' : 'off');
  }
  function sfxButtons() { return document.querySelectorAll('#sfxbtn, #sfxbtn-gv'); }
  function paintAll() { var l = sfxButtons(); for (var i = 0; i < l.length; i++) paint(l[i]); }
  function makeBtn(id) {
    var b = document.getElementById(id);
    if (b) { paint(b); return b; }
    b = document.createElement('button');
    b.id = id; b.type = 'button'; b.className = 'sfxbtn';
    paint(b);
    return b;
  }
  function mountInto(parent, id) {
    if (!parent) return null;
    var b = makeBtn(id);
    if (b.parentNode !== parent) parent.appendChild(b);
    bind();
    return b;
  }
  /* 허브 — core.t5.js quickGames() 가 .kp-quick 머리줄을 다시 그릴 때마다 호출 */
  function mountQuickHead(section) {
    try {
      var head = section && section.querySelector ? section.querySelector('.kp-quick-head') : null;
      return head ? mountInto(head, 'sfxbtn') : null;
    } catch (e) { return null; }
  }
  /* 허브 대체 자리 — .kp-quick 이 없을 때 검색·정렬 줄(.hubmeta) 오른쪽 */
  function mountHubFallback() {
    try {
      if (document.getElementById('sfxbtn')) return;
      mountInto(document.querySelector('#hub-tools .hubmeta') || document.querySelector('#hub-tools'), 'sfxbtn');
    } catch (e) {}
  }
  /* 게임 화면 — #gv-roombar 는 KP.room.renderBar() 가 KP.clear() 로 다시 그리므로 밖에서 다시 붙인다 */
  var sfxMountObs = null;
  function mountGameBar() {
    try {
      var host = document.getElementById('gv-roombar');
      if (!host) return;
      mountInto(host, 'sfxbtn-gv');
      if (!sfxMountObs && window.MutationObserver) {
        sfxMountObs = new MutationObserver(function () {
          var h = document.getElementById('gv-roombar');
          if (h && !document.getElementById('sfxbtn-gv')) mountInto(h, 'sfxbtn-gv');
        });
        sfxMountObs.observe(host, { childList: true });
      }
    } catch (e) {}
  }
  function initSfxToggle() {
    mountGameBar();
    if (!document.querySelector('.kp-quick-head')) mountHubFallback();
    bind();
  }

  /* ---------- 액션 배지 팝업 (큰 손가락 제스처 + 숫자/배지) ---------- */
  function actShow(emoji, text, opts) {
    opts = opts || {};
    try {
      var old = document.getElementById('kp-actpop');
      if (old && old.parentNode) old.parentNode.removeChild(old);
      var el = document.createElement('div');
      el.id = 'kp-actpop';
      el.className = 'actpop' + (opts.cls ? ' ' + opts.cls : '');
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'assertive');
      el.innerHTML = '';
      var em = document.createElement('span'); em.className = 'actpop__emoji'; em.textContent = emoji || '🎉';
      var tx = document.createElement('span'); tx.className = 'actpop__text'; tx.textContent = text || '';
      el.appendChild(em); el.appendChild(tx);
      if (opts.sub) { var sb = document.createElement('span'); sb.className = 'actpop__sub'; sb.textContent = opts.sub; el.appendChild(sb); }
      if (opts.num != null) { var nm = document.createElement('span'); nm.className = 'actpop__num'; nm.textContent = String(opts.num); el.appendChild(nm); }
      document.body.appendChild(el);
      var ms = opts.ms || 1150;
      setTimeout(function () { try { if (el.parentNode) el.parentNode.removeChild(el); } catch (e) {} }, ms);
      if (opts.sfx) play(opts.sfx);
      if (opts.voice) playVoice(opts.voice, 0.98, opts.speak || '', opts.lang || 'ko');
      else if (opts.speak) speak(opts.speak);
    } catch (e) {}
  }

  function bind() {
    var l = sfxButtons();
    for (var i = 0; i < l.length; i++) {
      var b = l[i];
      paint(b);
      if (!b.getAttribute('data-sfx-bound')) {
        b.setAttribute('data-sfx-bound', '1');
        b.addEventListener('click', function () {
          setEnabled(!enabled);
          if (enabled) play('click');
        });
      }
    }
    if (!window.__kpSfxResume) {
      window.__kpSfxResume = 1;
      var on = function () { if (enabled) resume(); };
      try {
        document.addEventListener('pointerdown', on, { passive: true });
        document.addEventListener('touchstart', on, { passive: true });
        document.addEventListener('keydown', on, { passive: true });
      } catch (e) {
        try { document.addEventListener('pointerdown', on); document.addEventListener('keydown', on); } catch (e2) {}
      }
    }
  }
  try { bind(); document.addEventListener('DOMContentLoaded', bind); document.addEventListener('DOMContentLoaded', initSfxToggle); } catch (e) {}

  KP.sfx = { play: play, speak: speak, speakClip: speakClip, synth: speak, voice: playVoice, voiceKeyOf: voiceKeyOf, setEnabled: setEnabled, isEnabled: function () { return enabled; }, resume: resume, bind: bind, sample: playSample, hasSample: function (n) { return !!sampleFileOf(n); }, mountQuickHead: mountQuickHead, mountHubFallback: mountHubFallback, mountGameBar: mountGameBar };
  KP.act = { show: actShow };
})();
