/* ============================================================================
   pet-snack-celebrate.js — r18 대폭발 시청각 리액션 (강아지·고양이 공통 · 유료/개근 간식 모두)
   · Web Audio 팡파레 멜로디 (sound muted 존중 · 클릭/탭 후 재생)
   · 화면 가득 꽃잎🌸·하트💖·반짝이✨ 컨페티 + 펫 점프·좌우 댄스·꼬리 고속 살랑 + 볼 홍조
   · 게이지 황금빛 폭발 0→100% + 24시간 하락 정지(행복 유지 버프 · 서버 pet_full_until)
   · 대사 분리 — source 'paid' (유료): "우와, 맛있는 특별 간식이다! 정말 최고예요!" (7일 개근 대사 금지)
                  source 'attend7' (개근): "7일 개근 정말 고마워요! 덕분에 최고로 행복해요!"
   · prefers-reduced-motion 존중 · 외부 라이브러리 0 · 강제 팝업 0 (닫기 버튼 · 12초 자동 닫힘)
   사용: window.KPSnackCelebrate.celebrateSnack({ source: 'paid' | 'attend7', state, pet_full_until })
   ========================================================================== */
(function (w, d) {
  'use strict';
  if (w.KPSnackCelebrate) return;

  var COPY = {
    ko: {
      paid: '우와, 맛있는 특별 간식이다! 정말 최고예요!',
      attend7: '7일 개근 정말 고마워요! 덕분에 최고로 행복해요!',
      reward: '30일 열람 쿠폰 1장 + 24시간 행복 유지 버프',
      rewardAttend7: '열람권 1장 + 3,000만 냥 + 24시간 행복 유지 버프',
      buff: '행복 게이지 100% · 24시간 유지!',
      pack: '유료 간식팩 보기 (10개 · 구독자 20개 · 구매일부터 90일 유효)',
      close: '닫기',
      cardAria: '간식 보상 축하'
    },
    en: {
      paid: 'Wow, what a delicious special treat! You are the best!',
      attend7: 'Thank you for the 7-day perfect attendance! I am the happiest ever!',
      reward: '1 30-day reading coupon + 24-hour happiness buff',
      rewardAttend7: '1 reading pass + 30 million Nyang + 24-hour happiness buff',
      buff: 'Happiness 100% · kept for 24 hours!',
      pack: 'View paid treat packs (10 · 20 for subscribers · valid 90 days from purchase)',
      close: 'Close',
      cardAria: 'Treat reward celebration'
    },
    ja: {
      paid: 'わあ、おいしい特別なおやつだ！最高だよ！',
      attend7: '7日間皆勤ありがとう！おかげで最高に幸せだよ！',
      reward: '30日閲覧クーポン1枚 + 24時間の幸福維持バフ',
      rewardAttend7: '閲覧券1枚 + 3,000万ニャン + 24時間の幸福維持バフ',
      buff: '幸福ゲージ100%・24時間キープ！',
      pack: '有料おやつパックを見る（10個・購読者は20個・購入日から90日有効）',
      close: '閉じる',
      cardAria: 'おやつごほうびのお祝い'
    },
    zh: {
      paid: '哇，好吃的特別點心！你最棒了！',
      attend7: '謝謝你連續 7 天全勤！因為你，我最幸福了！',
      reward: '30 天閱讀券 1 張 + 24 小時幸福維持加成',
      rewardAttend7: '閱覽券 1 張 + 3,000 萬兩 + 24 小時幸福維持加成',
      buff: '幸福指數 100% · 維持 24 小時！',
      pack: '查看付費點心包（10 份 · 訂閱者 20 份 · 自購買日起 90 天有效）',
      close: '關閉',
      cardAria: '點心獎勵慶祝'
    },
    de: {
      paid: 'Wow, so ein leckeres besonderes Leckerli! Du bist der Beste!',
      attend7: 'Danke für 7 Tage lückenlose Teilnahme! Dank dir bin ich am glücklichsten!',
      reward: '1 30-Tage-Lesegutschein + 24-Stunden-Glücksbonus',
      rewardAttend7: '1 Lesepass + 30 Millionen Nyang + 24-Stunden-Glücksbonus',
      buff: 'Glücksbalken 100 % · 24 Stunden gehalten!',
      pack: 'Bezahlte Leckerli-Pakete ansehen (10 · 20 für Abonnenten · 90 Tage ab Kauf gültig)',
      close: 'Schließen',
      cardAria: 'Belohnungsfeier für Leckerli'
    },
    fr: {
      paid: 'Waouh, quelle délicieuse friandise spéciale ! Tu es le meilleur !',
      attend7: 'Merci pour ces 7 jours d\'assiduité parfaite ! Grâce à toi, je suis au comble du bonheur !',
      reward: '1 coupon de lecture 30 jours + bonus de bonheur 24 h',
      rewardAttend7: '1 pass de lecture + 30 millions de nyangs + bonus de bonheur 24 h',
      buff: 'Bonheur 100 % · maintenu 24 h !',
      pack: 'Voir les paquets de friandises payants (10 · 20 pour les abonnés · valables 90 jours à compter de l’achat)',
      close: 'Fermer',
      cardAria: 'Célébration de la récompense friandise'
    },
    es: {
      paid: '¡Guau, qué golosina especial tan deliciosa! ¡Eres el mejor!',
      attend7: '¡Gracias por tu asistencia perfecta de 7 días! ¡Gracias a ti soy el más feliz!',
      reward: '1 cupón de lectura de 30 días + bonificación de felicidad 24 h',
      rewardAttend7: '1 pase de lectura + 30 millones de nyang + bonificación de felicidad 24 h',
      buff: 'Felicidad 100 % · ¡se mantiene 24 h!',
      pack: 'Ver paquetes de golosinas de pago (10 · 20 para suscriptores · válidos 90 días desde la compra)',
      close: 'Cerrar',
      cardAria: 'Celebración de la recompensa de golosina'
    }
  };

  function detectLang() {
    try {
      var hl = String((d.documentElement && (d.documentElement.getAttribute('data-lang') || d.documentElement.lang)) || 'ko').toLowerCase();
      if (hl.indexOf('zh') === 0) return 'zh';
      hl = hl.slice(0, 2);
      return COPY[hl] ? hl : 'ko';
    } catch (e) { return 'ko'; }
  }
  var LANG = detectLang();
  function T() { return COPY[LANG] || COPY.ko; }

  /* ───────────────────────── CSS ───────────────────────── */
  var CSS = [
    '#kpsx-layer{position:fixed;inset:0;z-index:2147483646;pointer-events:none;overflow:hidden}',
    '#kpsx-layer .kpsx-c{position:absolute;top:-12vh;line-height:1;will-change:transform;opacity:.95;filter:drop-shadow(0 2px 2px rgba(0,0,0,.12));animation:kpsx-fall var(--kpsx-dur,3s) linear var(--kpsx-delay,0s) 1 both}',
    '#kpsx-layer .kpsx-c.is-static{top:auto;animation:none;opacity:.9}',
    '@keyframes kpsx-fall{0%{transform:translate3d(0,-12vh,0) rotate(0deg);opacity:1}85%{opacity:1}100%{transform:translate3d(var(--kpsx-drift,0px),112vh,0) rotate(calc(var(--kpsx-rot,180deg) + 540deg));opacity:.85}}',
    '@media(prefers-reduced-motion:reduce){#kpsx-layer .kpsx-c{animation:none!important}}',
    /* 펫: 점프 · 좌우 댄스 · 꼬리 고속 살랑 · 볼 홍조 */
    '#petBox.kpsx-dance{animation:kpsx-jump .62s cubic-bezier(.3,0,.4,1) infinite!important;overflow:visible!important}',
    '#petBox.kpsx-dance #petImg,#petBox.kpsx-dance img{animation:kpsx-dance .32s ease-in-out infinite alternate!important;transform-origin:50% 88%!important}',
    '#petBox .kpsx-blush{position:absolute;left:0;right:0;top:52%;display:flex;justify-content:space-between;padding:0 13%;pointer-events:none;z-index:3}',
    '#petBox .kpsx-blush i{display:block;width:21%;height:26px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,99,132,.68),rgba(255,99,132,0));filter:blur(1px)}',
    '#petBox .kpsx-tail{position:absolute;right:9%;bottom:20%;width:30px;height:58px;border:6px solid #cf9156;border-left:0;border-top:0;border-radius:0 0 46px 0;transform-origin:100% 100%;animation:kpsx-wag .15s ease-in-out infinite alternate;z-index:2;pointer-events:none}',
    '@keyframes kpsx-jump{0%,100%{transform:translateY(0) rotate(-1.5deg)}25%{transform:translateY(-12px) rotate(-4deg)}50%{transform:translateY(-22px) rotate(0deg)}75%{transform:translateY(-11px) rotate(4deg)}}',
    '@keyframes kpsx-dance{0%{transform:rotate(-5deg) scale(1.03)}100%{transform:rotate(5deg) scale(1.03)}}',
    '@keyframes kpsx-wag{0%{transform:rotate(-24deg)}100%{transform:rotate(26deg)}}',
    '@media(prefers-reduced-motion:reduce){#petBox.kpsx-dance{animation:none!important}#petBox.kpsx-dance #petImg,#petBox.kpsx-dance img{animation:none!important}#petBox .kpsx-tail{animation:none!important;display:none}}',
    /* 게이지 황금빛 폭발 */
    '.kpa-gauge.kpsx-gold{box-shadow:0 0 0 3px rgba(250,204,21,.85),0 0 26px rgba(250,204,21,.9)!important;background:linear-gradient(180deg,#FFFBEB,#FEF3C7)!important;border-color:#F59E0B!important}',
    '.kpa-gauge.kpsx-gold .kpa-g-track i,#gaugeBody .kpa-g-track i.kpsx-gbar,#gaugeMind .kpa-g-track i.kpsx-gbar{background:linear-gradient(90deg,#F59E0B,#FBBF24,#FDE68A,#F59E0B)!important;background-size:200% 100%!important;animation:kpsx-goldsheen 1.1s linear infinite!important;box-shadow:0 0 12px rgba(245,158,11,.9)!important}',
    '.kpa-gauge.kpsx-gold .kpa-g-pct{color:#B45309!important;font-size:1.25em!important}',
    '@keyframes kpsx-goldsheen{0%{background-position:0% 0}100%{background-position:200% 0}}',
    '@media(prefers-reduced-motion:reduce){.kpa-gauge.kpsx-gold .kpa-g-track i{animation:none!important}}',
    /* 보상 카드 */
    '#kpsx-card{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:2147483647;width:min(92vw,372px);box-sizing:border-box;background:linear-gradient(180deg,#FFFDF5,#FFF7DC);border:2.5px solid #F59E0B;border-radius:22px;padding:16px 16px 12px;box-shadow:0 18px 60px rgba(120,72,0,.35);font-family:inherit;color:#3B2600;text-align:center;animation:kpsx-pop .45s cubic-bezier(.2,1.3,.4,1) both}',
    '@keyframes kpsx-pop{0%{transform:translate(-50%,26px) scale(.86);opacity:0}100%{transform:translate(-50%,0) scale(1);opacity:1}}',
    '@media(prefers-reduced-motion:reduce){#kpsx-card{animation:none}}',
    '#kpsx-card .kpsx-fire{font-size:34px;line-height:1;display:block}',
    '#kpsx-card .kpsx-line{margin:8px 0 6px;font-size:19px;font-weight:900;line-height:1.4;color:#7C2D12;word-break:keep-all}',
    '#kpsx-card .kpsx-reward{margin:0 0 4px;font-size:17px;font-weight:900;color:#92400E}',
    '#kpsx-card .kpsx-buff{margin:0 0 10px;font-size:15px;font-weight:800;color:#B45309}',
    '#kpsx-card button{display:block;width:100%;min-height:46px;margin:7px 0 0;border-radius:12px;font:inherit;font-weight:800;font-size:16px;cursor:pointer;box-sizing:border-box}',
    '#kpsx-card .kpsx-pack{background:#FFF3C4;border:1.5px solid #D97706;color:#78350F}',
    '#kpsx-card .kpsx-close{background:#163B5A;border:1.5px solid #163B5A;color:#fff}',
    '#kpsx-card button:focus-visible{outline:3px solid #157091;outline-offset:2px}'
  ].join('\n');

  function injectCss() {
    if (d.getElementById('kpsx-style')) return;
    var st = d.createElement('style');
    st.id = 'kpsx-style';
    st.textContent = CSS;
    (d.head || d.documentElement).appendChild(st);
  }

  /* ───────────────────────── 사운드 (Web Audio 팡파레) ───────────────────────── */
  function soundAllowed() {
    try {
      var raw = w.localStorage.getItem(('korenart_pet_state_v1' + ((document.documentElement.lang || 'ko').slice(0,2).toLowerCase() === 'ko' ? '' : '_' + (document.documentElement.lang || 'ko').slice(0,2).toLowerCase())));
      if (raw) { var s = JSON.parse(raw); if (s && s.soundMuted) return false; }
      if (w.localStorage.getItem('knplay_sfx') === '0') return false;
      if (w.KP && w.KP.sfx && typeof w.KP.sfx.isEnabled === 'function' && !w.KP.sfx.isEnabled()) return false;
    } catch (e) {}
    return true;
  }
  function armTap(fn) {
    var done = false;
    function go() {
      if (done) return; done = true;
      try { d.removeEventListener('pointerdown', go, true); d.removeEventListener('keydown', go, true); } catch (e) {}
      fn();
    }
    d.addEventListener('pointerdown', go, true);
    d.addEventListener('keydown', go, true);
  }
  function fanfare() {
    if (!soundAllowed()) return false;
    var AC = w.AudioContext || w.webkitAudioContext;
    if (!AC) return false;
    var ctx = null;
    try { ctx = new AC(); } catch (e) { return false; }
    var played = false;
    function play() {
      if (played) return; played = true;
      try {
        var t0 = ctx.currentTime + 0.03;
        /* C5 E5 G5 C6 — G5·C6·E6 화음 — C6 E6 G6 C7 (팡파레) */
        var notes = [
          [523.25, 0.00, 0.16], [659.25, 0.15, 0.16], [783.99, 0.30, 0.16], [1046.50, 0.45, 0.34],
          [783.99, 0.82, 0.14], [1046.50, 0.96, 0.14], [1318.51, 1.10, 0.44],
          [1046.50, 0.45, 0.7], [1318.51, 0.45, 0.7], [783.99, 1.10, 0.7], [1046.50, 1.10, 0.7], [1318.51, 1.10, 0.7]
        ];
        for (var i = 0; i < notes.length; i++) {
          var f = notes[i][0], off = notes[i][1], dur = notes[i][2];
          var o = ctx.createOscillator(), g = ctx.createGain();
          o.type = i < 7 ? 'triangle' : 'sine';
          o.frequency.value = f;
          g.gain.setValueAtTime(0.0001, t0 + off);
          g.gain.exponentialRampToValueAtTime(i < 7 ? 0.2 : 0.07, t0 + off + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, t0 + off + dur + 0.18);
          o.connect(g); g.connect(ctx.destination);
          o.start(t0 + off); o.stop(t0 + off + dur + 0.22);
        }
        setTimeout(function () { try { ctx.close(); } catch (e) {} }, 3000);
      } catch (e) {}
    }
    try {
      if (ctx.state === 'running') { play(); return true; }
      var resume = function () { try { var p = ctx.resume(); if (p && p.then) p.then(function () { if (ctx.state === 'running') play(); }, function () { armTap(resume); }); } catch (e) { armTap(resume); } };
      armTap(resume);
      resume();
    } catch (e) { armTap(function () {}); }
    return true;
  }

  /* ───────────────────────── 로컬 상태(버프) 폴백 ───────────────────────── */
  function patchLocalState(untilIso) {
    try {
      var key = ('korenart_pet_state_v1' + ((document.documentElement.lang || 'ko').slice(0,2).toLowerCase() === 'ko' ? '' : '_' + (document.documentElement.lang || 'ko').slice(0,2).toLowerCase()));
      var s = JSON.parse(w.localStorage.getItem(key) || 'null');
      if (!s) return;
      if (Date.parse(untilIso) > Date.now()) {
        s.petFullUntil = new Date(Date.parse(untilIso)).toISOString();
        s.body = 100; s.mind = 100;
        w.localStorage.setItem(key, JSON.stringify(s));
      }
    } catch (e) {}
  }

  /* ───────────────────────── 컨페티 ───────────────────────── */
  function spawnConfetti(layer, reduced) {
    var kinds = [
      ['🌸', 'kpsx-petal', 22], ['🌺', 'kpsx-petal', 8], ['🌷', 'kpsx-petal', 6],
      ['💖', 'kpsx-heart', 16], ['💗', 'kpsx-heart', 10], ['❤️', 'kpsx-heart', 6],
      ['✨', 'kpsx-spark', 18], ['⭐', 'kpsx-spark', 8], ['🎉', 'kpsx-spark', 6]
    ];
    var total = 0;
    for (var k = 0; k < kinds.length; k++) {
      var ch = kinds[k][0], cls = kinds[k][1], n = reduced ? Math.max(2, Math.round(kinds[k][2] / 5)) : kinds[k][2];
      for (var i = 0; i < n; i++) {
        var s = d.createElement('span');
        s.className = 'kpsx-c ' + cls;
        s.textContent = ch;
        s.setAttribute('aria-hidden', 'true');
        var left = Math.round(Math.random() * 98);
        var size = 18 + Math.round(Math.random() * 22);
        s.style.left = left + 'vw';
        s.style.fontSize = size + 'px';
        if (reduced) {
          s.classList.add('is-static');
          s.style.top = (8 + Math.round(Math.random() * 72)) + 'vh';
        } else {
          s.style.setProperty('--kpsx-dur', (2.1 + Math.random() * 2.2).toFixed(2) + 's');
          s.style.setProperty('--kpsx-delay', (Math.random() * 0.85).toFixed(2) + 's');
          s.style.setProperty('--kpsx-rot', Math.round(Math.random() * 360) + 'deg');
          s.style.setProperty('--kpsx-drift', Math.round(Math.random() * 160 - 80) + 'px');
        }
        layer.appendChild(s);
        total++;
      }
    }
    return total;
  }

  /* ───────────────────────── 메인: celebrateSnack ───────────────────────── */
  function celebrateSnack(opts) {
    opts = opts || {};
    /* PR#103E · E-06 — 간식 축하(자체 최상단 카드)가 뜬 뒤 2.5초 동안 KP_CELEBRATE 중복 팝업 억제 */
    try { w.__kpCelSuppressUntil = Date.now() + 2500; } catch (eSup) {}
    var source = opts.source === 'attend7' ? 'attend7' : 'paid';
    var t = T();
    var line = source === 'attend7' ? t.attend7 : t.paid;
    injectCss();

    var reduced = false;
    try { reduced = !!(w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}

    var state = opts.state || null;
    var until = String(opts.pet_full_until || (state && state.pet_full_until) || '').slice(0, 40);

    /* 1) 24시간 행복 유지 버프 적용 */
    var core = w.korenPetCore;
    if (until) {
      if (core && typeof core.applyFullBuff === 'function') { try { core.applyFullBuff(until); } catch (e) {} }
      else patchLocalState(until);
    }

    /* 2) 게이지 황금빛 폭발 0→100% */
    var gA = d.getElementById('gaugeBody'), gB = d.getElementById('gaugeMind');
    var barA = d.getElementById('bodyBar'), barB = d.getElementById('mindBar');
    var pctA = d.getElementById('bodyPct'), pctB = d.getElementById('mindPct');
    [gA, gB].forEach(function (g) { if (g) g.classList.add('kpsx-gold', 'glow'); });
    [barA, barB].forEach(function (b) {
      if (!b) return;
      b.classList.add('kpsx-gbar');
      b.style.transition = reduced ? 'none' : 'width .55s cubic-bezier(.2,1.4,.4,1)';
      b.style.width = '0%';
      w.requestAnimationFrame(function () { w.requestAnimationFrame(function () { b.style.width = '100%'; }); });
    });
    if (pctA) pctA.textContent = '100%';
    if (pctB) pctB.textContent = '100%';

    /* 3) 펫 점프 · 좌우 댄스 · 꼬리 살랑 · 볼 홍조 */
    var box = d.getElementById('petBox') || d.querySelector('.kpa-petbox');
    var oldTimer = null;
    if (box) {
      if (!box.querySelector('.kpsx-blush')) {
        var bl = d.createElement('span'); bl.className = 'kpsx-blush'; bl.setAttribute('aria-hidden', 'true');
        bl.appendChild(d.createElement('i')); bl.appendChild(d.createElement('i'));
        box.appendChild(bl);
      }
      if (!box.querySelector('.kpsx-tail')) {
        var tl = d.createElement('span'); tl.className = 'kpsx-tail'; tl.setAttribute('aria-hidden', 'true');
        box.appendChild(tl);
      }
      if (!reduced) box.classList.add('kpsx-dance');
    }

    /* 4) 대사 — 말풍선에도 표시 (대사 분리!) */
    var bubble = d.getElementById('bubble') || d.querySelector('.kpa-bubble');
    var prevBubble = null;
    if (bubble) {
      prevBubble = { text: bubble.textContent, cls: bubble.className, st: bubble.getAttribute('data-state') };
      bubble.textContent = line;
      bubble.className = 'kpa-bubble thanks kpsx-say';
      bubble.setAttribute('data-state', 'thanks');
    }

    /* 5) 화면 가득 꽃잎·하트·반짝이 컨페티 */
    var layer = d.createElement('div');
    layer.id = 'kpsx-layer';
    layer.setAttribute('aria-hidden', 'true');
    d.body.appendChild(layer);
    var confetti = spawnConfetti(layer, reduced);

    /* 6) 팡파레 */
    var sound = fanfare();

    /* 7) 보상 카드 (열람권 1장 + 3,000만 냥 · 자연스러운 유료 간식팩 링크 · 닫기) */
    var hadCard = d.getElementById('kpsx-card');
    if (hadCard) hadCard.remove();
    var card = d.createElement('div');
    card.id = 'kpsx-card';
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-label', t.cardAria);
    card.setAttribute('data-kpsx-source', source);
    var fire = d.createElement('span'); fire.className = 'kpsx-fire'; fire.setAttribute('aria-hidden', 'true'); fire.textContent = '🎉';
    var ln = d.createElement('p'); ln.className = 'kpsx-line'; ln.textContent = line;
    var rw = d.createElement('p'); rw.className = 'kpsx-reward'; rw.textContent = source === 'attend7' ? (t.rewardAttend7 || t.reward) : t.reward;
    var bf = d.createElement('p'); bf.className = 'kpsx-buff'; bf.textContent = t.buff;
    var pack = d.createElement('button'); pack.type = 'button'; pack.className = 'kpsx-pack'; pack.textContent = t.pack;
    pack.addEventListener('click', function () {
      try {
        if (w.KPPetSnacks && typeof w.KPPetSnacks.open === 'function') { cleanup(); w.KPPetSnacks.open(10); }
      } catch (e) {}
    });
    var close = d.createElement('button'); close.type = 'button'; close.className = 'kpsx-close'; close.textContent = t.close;
    card.appendChild(fire); card.appendChild(ln); card.appendChild(rw); card.appendChild(bf);
    card.appendChild(pack); card.appendChild(close);
    d.body.appendChild(card);

    var closed = false, timers = [];
    function cleanup() {
      if (closed) return; closed = true;
      for (var i = 0; i < timers.length; i++) clearTimeout(timers[i]);
      try { if (card.isConnected) card.remove(); } catch (e) {}
      try { if (layer.isConnected) layer.remove(); } catch (e) {}
      if (box) {
        box.classList.remove('kpsx-dance');
        var bl2 = box.querySelector('.kpsx-blush'); if (bl2) bl2.remove();
        var tl2 = box.querySelector('.kpsx-tail'); if (tl2) tl2.remove();
      }
      if (bubble && prevBubble) {
        bubble.textContent = prevBubble.text || '';
        bubble.className = prevBubble.cls || 'kpa-bubble';
        if (prevBubble.st === null) bubble.removeAttribute('data-state'); else bubble.setAttribute('data-state', prevBubble.st);
      }
    }
    close.addEventListener('click', cleanup);
    timers.push(setTimeout(cleanup, 12000));

    return true;
  }

  w.KPSnackCelebrate = Object.freeze({
    celebrateSnack: celebrateSnack,
    copy: COPY,
    lang: LANG,
    version: 'r18-1'
  });
})(window, document);
