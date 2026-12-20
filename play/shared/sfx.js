/* GAMEOK — 정통 효과음 엔진 + 액션 배지 + 현지어 음성 (Web Audio 자체 합성 · 0원 · 외부 파일 0)
   2026-12-21 · KP.sfx.play(name) / KP.sfx.speak(text) / KP.act.show(emoji, text, opts)
   · 상단 🔊 음소거 토글(기본 ON, localStorage knplay_sfx), 첫 터치·키 입력에 AudioContext 자동 resume
   · 미지원 브라우저에서도 무오류(try/catch) — 소리는 언제나 '보너스'로만 동작한다. */
(function () {
  'use strict';
  var KP = window.KP = window.KP || {};
  var KEY = 'knplay_sfx';
  var enabled = true;
  try { enabled = localStorage.getItem(KEY) !== '0'; } catch (e) {}
  var ac = null, master = null;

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
    try { var c = getCtx(); if (c && c.state === 'suspended' && c.resume) c.resume(); } catch (e) {}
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

  var SOUNDS = {
    click: function (c) { tone(c, 660, 0.05, 'triangle', 0.10, 0, 420); },
    stone: function (c) { /* 바둑·오목 돌이 나무판에 맑게 '딱!' */
      noise(c, 0.035, 2600, 1.4, 0.42);
      tone(c, 1500, 0.05, 'triangle', 0.26, 0, 620);
      tone(c, 520, 0.07, 'sine', 0.16, 0.004, 260);
    },
    piece: function (c) { /* 장기·체스·쇼기·상치 묵직한 나무 기물 '탁!' */
      noise(c, 0.05, 700, 1.1, 0.36);
      tone(c, 280, 0.11, 'triangle', 0.32, 0, 130);
      tone(c, 190, 0.13, 'sine', 0.2, 0.01, 95);
    },
    card: function (c) { /* 화투·트럼프 패 '짝!' */
      noise(c, 0.045, 3200, 1.6, 0.5);
      noise(c, 0.03, 1400, 1.0, 0.22, 0.02);
      tone(c, 2400, 0.03, 'triangle', 0.12, 0, 1200);
    },
    tile: function (c) { /* 마작·사천성 패 '찰칵' */
      noise(c, 0.022, 3600, 2.0, 0.42);
      noise(c, 0.02, 1900, 1.6, 0.3, 0.035);
      tone(c, 1900, 0.045, 'square', 0.08, 0, 900);
    },
    flip: function (c) { noise(c, 0.03, 2200, 1.2, 0.24); tone(c, 900, 0.04, 'triangle', 0.1, 0, 520); },
    jump: function (c) { tone(c, 520, 0.07, 'triangle', 0.2, 0, 880); },
    win: function (c) { /* 경쾌한 팡파르 */
      tone(c, 523, 0.12, 'triangle', 0.26, 0.00); tone(c, 659, 0.12, 'triangle', 0.26, 0.11);
      tone(c, 784, 0.12, 'triangle', 0.26, 0.22); tone(c, 1047, 0.30, 'triangle', 0.32, 0.33);
      tone(c, 523, 0.30, 'sine', 0.14, 0.33); tone(c, 659, 0.30, 'sine', 0.12, 0.33);
    },
    lose: function (c) {
      tone(c, 392, 0.14, 'triangle', 0.24, 0.0); tone(c, 330, 0.14, 'triangle', 0.22, 0.13);
      tone(c, 247, 0.28, 'sine', 0.22, 0.26, 180);
    },
    bad: function (c) { tone(c, 180, 0.12, 'square', 0.14, 0, 120); noise(c, 0.06, 400, 0.8, 0.18); },
    gogo: function (c) { tone(c, 660, 0.1, 'triangle', 0.22, 0, 990); tone(c, 990, 0.16, 'triangle', 0.24, 0.09, 1320); },
    stop: function (c) { tone(c, 880, 0.1, 'triangle', 0.24, 0); tone(c, 1174, 0.2, 'triangle', 0.26, 0.09); },
    shuffle: function (c) { for (var i = 0; i < 4; i++) noise(c, 0.04, 2000 + i * 300, 1.4, 0.2, i * 0.05); },
    bounce: function (c) { tone(c, 880, 0.045, 'square', 0.12, 0, 660); },
    tick: function (c) { /* 타임어택 마지막 5초 째깍 */ tone(c, 1250, 0.04, 'square', 0.17, 0, 1050); noise(c, 0.016, 4200, 2.4, 0.22); },
    timeup: function (c) { /* 시간 초과 */ tone(c, 660, 0.14, 'triangle', 0.28, 0); tone(c, 520, 0.14, 'triangle', 0.25, 0.14); tone(c, 330, 0.36, 'sawtooth', 0.2, 0.28, 140); }
  };

  var lastPlay = { n: '', t: 0 };
  function play(name) {
    if (!enabled) return;
    try { var now = Date.now(); if (now - lastPlay.t < 180 && (name === 'win' || name === 'lose' || name === lastPlay.n)) return; lastPlay = { n: name, t: now }; } catch (e) {}
    try {
      var c = getCtx(); if (!c) return;
      resume();
      var fn = SOUNDS[name] || SOUNDS.click;
      fn(c);
    } catch (e) {}
  }

  /* ---------- 현지어 음성 (speechSynthesis, 미지원·실패 시 조용히 무시) ---------- */
  var VOICE_LANG = { ko: 'ko-KR', en: 'en-US', ja: 'ja-JP', zh: 'zh-TW' };
  function speak(text, lang) {
    if (!enabled || !text) return;
    try {
      if (!('speechSynthesis' in window) || !window.SpeechSynthesisUtterance) return;
      var syn = window.speechSynthesis;
      try { syn.cancel(); } catch (e) {}
      var u = new window.SpeechSynthesisUtterance(String(text));
      var lg = lang || (window.KP && KP.lang) || 'ko';
      u.lang = VOICE_LANG[lg] || lg;
      u.rate = 1.05; u.pitch = 1.05; u.volume = 0.95;
      syn.speak(u);
    } catch (e) {}
  }

  function setEnabled(v) {
    enabled = !!v;
    try { localStorage.setItem(KEY, enabled ? '1' : '0'); } catch (e) {}
    var b = document.getElementById('sfxbtn');
    if (b) { b.textContent = enabled ? '🔊' : '🔇'; b.setAttribute('aria-pressed', enabled ? 'true' : 'false'); }
    if (!enabled) { try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (e) {} }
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
      if (opts.speak) speak(opts.speak);
    } catch (e) {}
  }

  function bind() {
    var b = document.getElementById('sfxbtn');
    if (b) {
      b.textContent = enabled ? '🔊' : '🔇';
      b.setAttribute('aria-pressed', enabled ? 'true' : 'false');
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
      var on = function () { resume(); };
      try {
        document.addEventListener('pointerdown', on, { passive: true });
        document.addEventListener('touchstart', on, { passive: true });
        document.addEventListener('keydown', on, { passive: true });
      } catch (e) {
        try { document.addEventListener('pointerdown', on); document.addEventListener('keydown', on); } catch (e2) {}
      }
    }
  }
  try { bind(); document.addEventListener('DOMContentLoaded', bind); } catch (e) {}

  KP.sfx = { play: play, speak: speak, setEnabled: setEnabled, isEnabled: function () { return enabled; }, resume: resume, bind: bind };
  KP.act = { show: actShow };
})();
