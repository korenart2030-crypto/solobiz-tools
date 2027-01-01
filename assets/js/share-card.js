/* =====================================================================
   결과 짤 카드 엔진 — 1080×1080 PNG 저장·공유 (2027-01-01 · 성장무기 ①)
   · 대상: play/brain (두뇌 나이) · play/fortune (2027 한 줄 운세) · play/tarot (타로 3장)
   · 서버 비용 0 — 브라우저 Canvas 에서만 그림. 생년월일·이름·입력값은
     어디로도 보내지 않고, 공유 링크에도 넣지 않는다.
   · 카드 하단 워터마크: 평생 놀이터 · gameok.net (7개국 현지어)
   · 공유 링크: https://gameok.net/play/{tool}/{lang}/?utm_source=share_card&utm_medium=referral&utm_campaign=exp_sharecard_01
   · 결과 화면이 그려지면 MutationObserver 로 스스로 감지해 버튼 1개를 꽂는다.
   ===================================================================== */
(function (g) {
  'use strict';
  var doc = g.document;
  var W = 1080, H = 1080;
  var BASE = 'https://gameok.net';
  var UTM = '?utm_source=share_card&utm_medium=referral&utm_campaign=exp_sharecard_01';
  var LANGS = ['ko', 'en', 'ja', 'zh', 'de', 'fr', 'es'];
  var FONT = "'Pretendard Variable', Pretendard, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Apple SD Gothic Neo', 'Noto Sans KR', 'Noto Sans CJK KR', 'Malgun Gothic', 'Hiragino Kaku Gothic ProN', 'Yu Gothic UI', 'Yu Gothic', 'PingFang TC', 'Noto Sans TC', 'Noto Sans CJK TC', 'Microsoft JhengHei', 'Helvetica Neue', Arial, sans-serif";

  var INK = '#14213D', INK2 = '#2C3D60', GOLD = '#B4882C', GOLD2 = '#D9B65C',
    MUTED = '#6B6454', LINE = '#DFD1AF', PAPER = '#FBF7EC', CREAM = '#FFF9E9';

  /* ---------------- 7개국 문구 (화면 버튼 + 카드 + 공유문) ---------------- */
  var I18N = {
    ko: {
      wm: '평생 놀이터', btn: '결과 카드로 저장 · 공유하기',
      note: '1080×1080 결과 이미지 · 내 기기에서만 만들어집니다',
      busy: '카드를 만드는 중…', saved: '결과 카드를 저장했어요.',
      savedLink: '결과 카드를 저장하고 링크도 복사했어요.',
      sharedMsg: '결과 카드를 공유했어요.',
      fail: '카드를 만들지 못했어요. 잠시 후 다시 눌러 주세요.',
      tarotKicker: '오늘의 타로 3장', fyKicker: '2027 정미년 한 줄 운세', fySuffix: '년', fyBest: '가장 좋은 기운',
      share: { brain: '내 두뇌 나이 {age}세 · 상위 {top}%', fortune_e: '2027 정미년 한 줄 운세 · {tier} {score}점', tarot: '오늘의 타로 3장 · {topic} · {band} {score}점' }
    },
    en: {
      wm: 'Daily Playground', btn: 'Save · share my result card',
      note: '1080×1080 result image · made on this device only',
      busy: 'Making your card…', saved: 'Your result card was saved.',
      savedLink: 'Result card saved and link copied.',
      sharedMsg: 'Result card shared.',
      fail: 'Could not make the card. Please try again in a moment.',
      tarotKicker: 'Today’s three tarot cards',
      share: { brain: 'My brain age: {age} · top {top}%', fortune_w: '2027 — Personal Year {n}: {title}', tarot: 'Today’s three tarot cards · {topic} · {band} ({score}/100)' }
    },
    ja: {
      wm: '毎日あそび場', btn: '結果カードを保存・共有',
      note: '1080×1080 の結果画像 · この端末だけで作成',
      busy: 'カードを作成中…', saved: '結果カードを保存しました。',
      savedLink: '結果カードを保存し、リンクもコピーしました。',
      sharedMsg: '結果カードを共有しました。',
      fail: 'カードを作成できませんでした。少し時間をおいてもう一度お試しください。',
      tarotKicker: '今日のタロット3枚', fyKicker: '2027 丁未年 ひとこと運勢', fySuffix: '年', fyBest: 'いちばん良い気',
      share: { brain: '私の脳年齢は {age} 歳・上位 {top}%', fortune_e: '2027 丁未年のひとこと運勢 · {tier} {score}点', tarot: '今日のタロット3枚 · {topic} · {band} {score}点' }
    },
    zh: {
      wm: '每天遊樂場', btn: '儲存・分享我的結果卡片',
      note: '1080×1080 結果圖片 · 只在這台裝置上產生',
      busy: '正在製作卡片…', saved: '已儲存結果卡片。',
      savedLink: '已儲存結果卡片並複製連結。',
      sharedMsg: '已分享結果卡片。',
      fail: '無法製作卡片，請稍後再試。',
      tarotKicker: '今日塔羅三張', fyKicker: '2027 丁未年 一句運勢', fySuffix: '年', fyBest: '最好的氣',
      share: { brain: '我的腦年齡 {age} 歲・前 {top}%', fortune_e: '2027 丁未年一句運勢 · {tier} {score}分', tarot: '今日塔羅三張 · {topic} · {band} {score}分' }
    },
    de: {
      wm: 'Alltags-Spielplatz', btn: 'Ergebniskarte speichern · teilen',
      note: '1080×1080 Ergebnisbild · nur auf diesem Gerät erstellt',
      busy: 'Karte wird erstellt…', saved: 'Die Ergebniskarte wurde gespeichert.',
      savedLink: 'Ergebniskarte gespeichert und Link kopiert.',
      sharedMsg: 'Ergebniskarte geteilt.',
      fail: 'Die Karte konnte nicht erstellt werden. Bitte gleich noch einmal versuchen.',
      tarotKicker: 'Die drei Tarotkarten heute',
      share: { brain: 'Mein Gehirnalter: {age} · Top {top}%', fortune_w: '2027 — Persönliches Jahr {n}: {title}', tarot: 'Die drei Tarotkarten heute · {topic} · {band} ({score}/100)' }
    },
    fr: {
      wm: 'Mon Terrain de Jeu', btn: 'Enregistrer · partager ma carte',
      note: 'Image 1080×1080 · créée uniquement sur cet appareil',
      busy: 'Création de la carte…', saved: 'Votre carte de résultat a été enregistrée.',
      savedLink: 'Carte enregistrée et lien copié.',
      sharedMsg: 'Carte de résultat partagée.',
      fail: 'Impossible de créer la carte. Réessayez dans un instant.',
      tarotKicker: 'Les trois cartes de tarot du jour',
      share: { brain: 'Mon âge cérébral : {age} ans · top {top} %', fortune_w: '2027 — Année personnelle {n} : {title}', tarot: 'Les trois cartes de tarot du jour · {topic} · {band} ({score}/100)' }
    },
    es: {
      wm: 'Patio diario', btn: 'Guardar · compartir mi tarjeta',
      note: 'Imagen 1080×1080 · creada solo en este dispositivo',
      busy: 'Creando la tarjeta…', saved: 'Se guardó tu tarjeta de resultado.',
      savedLink: 'Tarjeta guardada y enlace copiado.',
      sharedMsg: 'Tarjeta de resultado compartida.',
      fail: 'No se pudo crear la tarjeta. Inténtalo de nuevo en un momento.',
      tarotKicker: 'Las tres cartas de tarot de hoy',
      share: { brain: 'Mi edad cerebral: {age} años · top {top} %', fortune_w: '2027 — Año personal {n}: {title}', tarot: 'Las tres cartas de tarot de hoy · {topic} · {band} ({score}/100)' }
    }
  };

  var CARD_FILES = ['rws-00-fool.webp', 'rws-01-magician.webp', 'rws-02-priestess.webp', 'rws-03-empress.webp', 'rws-04-emperor.webp', 'rws-05-hierophant.webp', 'rws-06-lovers.webp', 'rws-07-chariot.webp', 'rws-08-strength.webp', 'rws-09-hermit.webp', 'rws-10-wheel.webp', 'rws-11-justice.webp', 'rws-12-hanged.webp', 'rws-13-death.webp', 'rws-14-temperance.webp', 'rws-15-devil.webp', 'rws-16-tower.webp', 'rws-17-star.webp', 'rws-18-moon.webp', 'rws-19-sun.webp', 'rws-20-judgement.webp', 'rws-21-world.webp'];

  /* ---------------- 작은 유틸 ---------------- */
  function fill(tpl, map) {
    return String(tpl == null ? '' : tpl).replace(/\{(\w+)\}/g, function (m, k) { return (k in map) ? map[k] : m; });
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function langOf() {
    var m = /\/play\/(brain|fortune|tarot)\/(ko|en|ja|zh|de|fr|es)(?:\/|$)/.exec(g.location.pathname);
    if (m) return m[2];
    var dl = String((doc.documentElement.getAttribute('data-lang') || doc.documentElement.lang || 'ko')).toLowerCase().slice(0, 2);
    return LANGS.indexOf(dl) >= 0 ? dl : 'ko';
  }
  function toolOf() {
    var m = /\/play\/(brain|fortune|tarot)\/(ko|en|ja|zh|de|fr|es)(?:\/|$)/.exec(g.location.pathname);
    if (m) return m[1];
    if (g.__brainAge) return 'brain';
    if (g.__tarotLastReport !== undefined && doc.getElementById('tarot-report')) return 'tarot';
    if (g.__fortuneReport || g.__westernReport) return 'fortune';
    return null;
  }
  function L(lang) { return I18N[lang] || I18N.ko; }

  /* ---------------- 결과 데이터 정리 (개인 식별값 없음) ---------------- */
  function modelBrain(lang) {
    var R = g.__brainAge && g.__brainAge.result;
    if (!R) return null;
    var T = g.BRAIN_I18N || {};
    var res = T.result || {};
    var doms = (R.domains || []).map(function (d) { return { key: d.key, label: d.label, score: d.score }; });
    var top = 0;
    for (var i = 1; i < doms.length; i++) if (doms[i].score > doms[top].score) top = i;
    return {
      kind: 'brain', lang: lang,
      kicker: res.kicker || '', title: res.title || '',
      age: R.brainAge, unit: res.unit || '', topPct: R.topPct,
      topText: String(res.topFmt || 'Top {p}%').replace('{p}', R.topPct),
      domains: doms, topIdx: top
    };
  }
  function modelFortuneE(lang) {
    var r = g.__fortuneReport;
    if (!r || !r.thisYear) return null;
    var y = r.thisYear;
    var T = (g.FORTUNE_I18N || {})[lang] || {};
    var doms = (y.domains || []).slice().sort(function (a, b) { return b.score - a.score; });
    var best = doms[0] || null;
    var tierNames = T.tierNames || [];
    var annual = T.annual || {};
    return {
      kind: 'fortune_e', lang: lang,
      kicker: L(lang).fyKicker || (T.periods && T.periods.y2027 && T.periods.y2027.name) || '',
      year: y.year, pillar: y.pillarGz || '', pillarHanja: y.pillarHanja || '',
      suffix: L(lang).fySuffix || '', bestPrefix: L(lang).fyBest || '',
      tier: tierNames[y.overallTier] || '', score: y.overallScore,
      bestName: best ? best.name : '', bestScore: best ? best.score : 0, bestTier: best ? (best.tierName || '') : '',
      line: best ? (best.oneLine || '') : (y.note || ''),
      bestLabel: annual.bestMonths || '', careLabel: annual.careMonths || '',
      bestMonths: (y.bestMonths || []).map(function (m) { return m.label; }).join(' · '),
      careMonths: (y.careMonths || []).map(function (m) { return m.label; }).join(' · ')
    };
  }
  function modelFortuneW(lang) {
    var r = g.__westernReport;
    if (!r) return null;
    var C = (g.WESTERN_CONTENT || {})[lang] || {};
    var ui = C.ui || {}, signs = C.signs || {};
    var py = r.numerology ? r.numerology.py2027 : null;
    var pyObj = (ui.personalYears || {})[String(py)] || {};
    var sun = signs[r.points.sun.sign] || {}, moon = signs[r.points.moon.sign] || {};
    return {
      kind: 'fortune_w', lang: lang,
      kicker: (C.eastern && C.eastern.yearAheadTitle) || '',
      pyNum: py, pyTitle: pyObj.title || '', pyText: pyObj.text || '',
      pyLabel: ui.personalYearLabel || 'Personal Year',
      sunLabel: ui.sun || 'Sun', sunName: sun.name || '',
      moonLabel: ui.moon || 'Moon', moonName: moon.name || '',
      lpLabel: ui.lifePathLabel || 'Life Path', lp: r.numerology ? r.numerology.lifePath : ''
    };
  }
  function modelTarot(lang) {
    var r = g.__tarotLastReport;
    if (!r) return null;
    var I = (g.TAROT_I18N || {})[lang] || {};
    var T = I.tarot || {};
    return {
      kind: 'tarot', lang: lang,
      kicker: L(lang).tarotKicker || 'Tarot',
      topic: (r.topicDef && r.topicDef.label) || '',
      score: r.overall, band: r.band || 'mid',
      bandLabel: (T.bandLabel || {})[r.band] || '',
      overallLabel: T.overallLabel || '',
      verdict: r.verdict || '',
      posLabels: T.positionsShort || ['', '', ''],
      cards: (r.cards || []).map(function (c) {
        return { idx: c.idx, name: (c.c && c.c.n) || '', rev: !!c.rev, dir: c.rev ? (T.reversed || '') : (T.upright || '') };
      })
    };
  }
  function buildModel(kind, lang) {
    try {
      if (kind === 'brain') return modelBrain(lang);
      if (kind === 'fortune_e') return modelFortuneE(lang);
      if (kind === 'fortune_w') return modelFortuneW(lang);
      if (kind === 'tarot') return modelTarot(lang);
    } catch (e) { }
    return null;
  }
  function toolName(kind) {
    if (kind === 'brain') return 'brain';
    if (kind === 'tarot') return 'tarot';
    return 'fortune';
  }
  function shareUrl(kind, lang) { return BASE + '/play/' + toolName(kind) + '/' + lang + '/' + UTM; }
  function shareText(m) {
    var S = L(m.lang).share || {};
    var t = '';
    if (m.kind === 'brain') t = fill(S.brain, { age: m.age, top: m.topPct });
    else if (m.kind === 'fortune_e') t = fill(S.fortune_e, { tier: m.tier, score: m.score });
    else if (m.kind === 'fortune_w') t = fill(S.fortune_w, { n: m.pyNum, title: m.pyTitle });
    else if (m.kind === 'tarot') t = fill(S.tarot, { topic: m.topic, band: m.bandLabel, score: m.score });
    return soften(t);
  }
  function fileName(m) { return toolName(m.kind) + '-card-' + m.lang + '.png'; }

  /* ---------------- Canvas 그리기 도구 ---------------- */
  var DRAWN = [];
  var lastTexts = [];
  function rec(s) { DRAWN.push(String(s)); }
  function setFont(ctx, weight, size) { ctx.font = weight + ' ' + size + 'px ' + FONT; }
  function rrPath(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y); ctx.arcTo(x + w, y, x + w, y + r, r);
    ctx.lineTo(x + w, y + h - r); ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
    ctx.lineTo(x + r, y + h); ctx.arcTo(x, y + h, x, y + h - r, r);
    ctx.lineTo(x, y + r); ctx.arcTo(x, y, x + r, y, r);
    ctx.closePath();
  }
  function text(ctx, str, x, y, o) {
    o = o || {};
    var size = o.size || 32, weight = o.weight || 600;
    setFont(ctx, weight, size);
    ctx.fillStyle = o.color || INK;
    ctx.textBaseline = o.baseline || 'alphabetic';
    var s = String(str == null ? '' : str);
    if (o.track) {
      var chars = s.split('');
      var widths = chars.map(function (c) { return ctx.measureText(c).width; });
      var total = 0; for (var k = 0; k < widths.length; k++) total += widths[k];
      total += o.track * Math.max(0, chars.length - 1);
      var cx = o.align === 'left' ? x : (o.align === 'right' ? x - total : x - total / 2);
      ctx.textAlign = 'left';
      for (var i = 0; i < chars.length; i++) { ctx.fillText(chars[i], cx, y); cx += widths[i] + o.track; }
      if (o.rec !== false) rec(s);
      return total;
    }
    ctx.textAlign = o.align || 'center';
    ctx.fillText(s, x, y);
    if (o.rec !== false) rec(s);
    return ctx.measureText(s).width;
  }
  function fitSize(ctx, str, weight, maxW, size, minSize) {
    var s = size;
    while (s > minSize) { setFont(ctx, weight, s); if (ctx.measureText(String(str)).width <= maxW) break; s -= 1; }
    return s;
  }
  function wrapLines(ctx, str, weight, size, maxW) {
    setFont(ctx, weight, size);
    var s = String(str == null ? '' : str).replace(/\s+/g, ' ').trim();
    if (!s) return [];
    var words = s.split(' ');
    var toks = [];
    words.forEach(function (w) {
      if (ctx.measureText(w).width <= maxW) { toks.push({ t: w, glue: false }); return; }
      var buf = '', first = true;
      for (var i = 0; i < w.length; i++) {
        var ch = w[i];
        if (buf && ctx.measureText(buf + ch).width > maxW) {
          toks.push({ t: buf, glue: !first });
          first = false; buf = ch;
        } else buf += ch;
      }
      if (buf) toks.push({ t: buf, glue: !first });
    });
    var lines = [], cur = '';
    toks.forEach(function (tk) {
      var sep = (cur && !tk.glue) ? ' ' : '';
      var cand = cur + sep + tk.t;
      if (cur && ctx.measureText(cand).width > maxW) { lines.push(cur); cur = tk.t; }
      else cur = cand;
    });
    if (cur) lines.push(cur);
    return lines;
  }
  /* 줄바꿈 균형 — 같은 줄 수를 유지하는 가장 좁은 폭을 찾아 마지막 한 어절만 떨어지는 것을 막는다 */
  function wrapBalanced(ctx, str, weight, size, maxW) {
    var lines = wrapLines(ctx, str, weight, size, maxW);
    var n = lines.length;
    if (n < 2) return lines;
    setFont(ctx, weight, size);
    function maxOf(ls) { var m = 0; ls.forEach(function (l) { var w = ctx.measureText(l).width; if (w > m) m = w; }); return m; }
    var best = null, lo = maxW / n, hi = maxW;
    for (var it = 0; it < 14; it++) {
      var mid = (lo + hi) / 2;
      var trial = wrapLines(ctx, str, weight, size, mid);
      if (trial.length > n) lo = mid;
      else { best = trial; hi = mid; }
    }
    if (!best) return lines;
    return maxOf(best) <= maxOf(lines) ? best : lines;
  }
  /* AI 티 제거 — 카드에 그릴 때만 엠대시(—/–)를 가운뎃점으로 바꿔 준다(사이트 본문은 그대로) */
  function soften(s) {
    return String(s == null ? '' : s).replace(/\s*[—–]\s*/g, ' · ').replace(/\s+/g, ' ').trim();
  }
  function wrapBlock(ctx, str, cx, y0, maxW, o) {
    var lines = wrapLines(ctx, str, o.weight || 600, o.size || 40, maxW);
    rec(str);
    var lh = o.lineH || Math.round((o.size || 40) * 1.36);
    for (var i = 0; i < lines.length; i++) {
      text(ctx, lines[i], cx, y0 + i * lh, { weight: o.weight || 600, size: o.size || 40, color: o.color || INK, align: o.align || 'center', rec: false });
    }
    return { lines: lines.length, height: lines.length * lh };
  }

  /* ---------------- 공통 배경·프레임·워터마크 ---------------- */
  function paperBg(ctx) {
    ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H);
    var gr = ctx.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, '#FFFEF8'); gr.addColorStop(0.55, '#FAF5E8'); gr.addColorStop(1, '#F1E8D2');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
    var rg = ctx.createRadialGradient(140, 100, 0, 140, 100, 620);
    rg.addColorStop(0, 'rgba(214,177,92,0.22)'); rg.addColorStop(1, 'rgba(214,177,92,0)');
    ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
    var rg2 = ctx.createRadialGradient(W - 100, H - 80, 0, W - 100, H - 80, 520);
    rg2.addColorStop(0, 'rgba(20,33,61,0.07)'); rg2.addColorStop(1, 'rgba(20,33,61,0)');
    ctx.fillStyle = rg2; ctx.fillRect(0, 0, W, H);
    rrPath(ctx, 30, 30, W - 60, H - 60, 30); ctx.strokeStyle = 'rgba(180,136,44,0.9)'; ctx.lineWidth = 3; ctx.stroke();
    rrPath(ctx, 46, 46, W - 92, H - 92, 20); ctx.strokeStyle = 'rgba(20,33,61,0.14)'; ctx.lineWidth = 1.5; ctx.stroke();
    [[68, 68], [W - 68, 68], [68, H - 68], [W - 68, H - 68]].forEach(function (p) {
      ctx.beginPath(); ctx.arc(p[0], p[1], 4.5, 0, Math.PI * 2); ctx.fillStyle = 'rgba(180,136,44,0.85)'; ctx.fill();
    });
  }
  function footer(ctx, lang) {
    ctx.save();
    ctx.strokeStyle = 'rgba(180,136,44,0.55)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(W / 2 - 70, 956); ctx.lineTo(W / 2 + 70, 956); ctx.stroke();
    ctx.beginPath(); ctx.arc(W / 2, 956, 5, 0, Math.PI * 2); ctx.fillStyle = 'rgba(180,136,44,0.9)'; ctx.fill();
    ctx.restore();
    text(ctx, L(lang).wm + '  ·  gameok.net', W / 2, 1010, { weight: 700, size: 34, color: 'rgba(20,33,61,0.84)' });
  }
  function kicker(ctx, s, y, maxW, size) {
    s = soften(s);
    if (!s) return;
    var sz = size || 30;
    if (maxW) sz = fitSize(ctx, s, 700, maxW, sz, 20);
    text(ctx, s, W / 2, y, { weight: 700, size: sz, color: GOLD, track: sz >= 28 ? 3 : 1.5 });
  }
  function pill(ctx, label, cy, o) {
    o = o || {};
    var size = o.size || 46, weight = o.weight || 800, padX = o.padX || 46, h = o.h || Math.round(size * 1.72);
    setFont(ctx, weight, size);
    var tw = ctx.measureText(label).width;
    var w = tw + padX * 2, x = (o.cx || W / 2) - w / 2, y = cy - h / 2;
    rrPath(ctx, x, y, w, h, h / 2);
    if (o.fill !== 'none') { ctx.fillStyle = o.fill || INK; ctx.fill(); }
    if (o.stroke) { ctx.strokeStyle = o.stroke; ctx.lineWidth = o.lineW || 2.5; ctx.stroke(); }
    text(ctx, label, o.cx || W / 2, cy + size * 0.355, { weight: weight, size: size, color: o.color || CREAM });
    return { w: w, h: h };
  }
  function ring(ctx, cx, cy, r, lw, frac, color, trackColor) {
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = trackColor || 'rgba(20,33,61,0.10)'; ctx.lineWidth = lw; ctx.stroke();
    if (frac > 0) {
      ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0, Math.min(1, frac)));
      ctx.strokeStyle = color || GOLD; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.stroke();
    }
    ctx.restore();
  }
  function tinyDiamond(ctx, cx, y, r, color) {
    ctx.save(); ctx.beginPath();
    ctx.moveTo(cx, y - r); ctx.lineTo(cx + r, y); ctx.lineTo(cx, y + r); ctx.lineTo(cx - r, y); ctx.closePath();
    ctx.fillStyle = color || GOLD; ctx.fill(); ctx.restore();
  }

  /* ---------------- 두뇌 나이 카드 ---------------- */
  function drawBrain(ctx, m) {
    paperBg(ctx);
    kicker(ctx, m.kicker, 160, 860, 30);
    // 큰 나이 숫자 + 단위
    var num = String(m.age);
    setFont(ctx, 800, 300); var nW = ctx.measureText(num).width;
    setFont(ctx, 800, 86); var uW = ctx.measureText(m.unit).width;
    var gap = 16, total = nW + gap + uW, x0 = (W - total) / 2;
    text(ctx, num, x0, 512, { weight: 800, size: 300, color: INK, align: 'left' });
    text(ctx, m.unit, x0 + nW + gap, 512, { weight: 800, size: 86, color: INK2, align: 'left' });
    // 상위 % 배지
    pill(ctx, m.topText, 600, { size: 42, h: 76, padX: 44, fill: INK, color: CREAM });
    // 3대 영역 막대
    var rows = m.domains.slice(0, 3);
    var baseY = 742, rowH = 76;
    rows.forEach(function (d, i) {
      var y = baseY + i * rowH;
      var isTop = (i === m.topIdx);
      var ls = fitSize(ctx, d.label, 700, 250, 40, 26);
      text(ctx, d.label, 132, y, { weight: 700, size: ls, color: INK, align: 'left' });
      var bx = 410, bw = 440, bh = 28, by = y - 26;
      rrPath(ctx, bx, by, bw, bh, bh / 2); ctx.fillStyle = 'rgba(20,33,61,0.09)'; ctx.fill();
      var fw = Math.max(14, Math.round(bw * Math.max(0, Math.min(100, d.score)) / 100));
      rrPath(ctx, bx, by, fw, bh, bh / 2); ctx.fillStyle = isTop ? GOLD : INK; ctx.fill();
      text(ctx, String(d.score), 968, y + 2, { weight: 800, size: 46, color: isTop ? GOLD : INK, align: 'right' });
    });
    footer(ctx, m.lang);
  }

  /* ---------------- 2027 한 줄 운세 (한·일·중 사주) ---------------- */
  function drawFortuneE(ctx, m) {
    paperBg(ctx);
    kicker(ctx, m.kicker, 142, 860, 32);
    var hj = String(m.pillarHanja || '');
    var core = (hj && hj !== m.pillar && String(m.pillar).indexOf(hj) < 0 && hj.indexOf(String(m.pillar)) < 0) ? (m.pillar + ' (' + hj + ')') : (m.pillar || hj);
    var yearLine = m.year + '  ·  ' + core + m.suffix;
    text(ctx, yearLine, W / 2, 224, { weight: 800, size: 56, color: INK });
    // 점수 링
    var cx = W / 2, cy = 430, r = 130;
    ring(ctx, cx, cy, r, 24, m.score / 100, GOLD);
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r - 25, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(180,136,44,0.35)'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
    text(ctx, String(m.score), cx, cy + 30, { weight: 800, size: 118, color: INK });
    text(ctx, '/ 100', cx, cy + 86, { weight: 700, size: 30, color: MUTED });
    // 등급 배지
    pill(ctx, m.tier, 640, { size: 46, h: 80, padX: 54, fill: INK, color: CREAM });
    // 가장 좋은 기운
    var bl = m.bestPrefix + (m.bestName ? '  ·  ' + m.bestName + ' ' + m.bestScore : '');
    var bs = fitSize(ctx, bl, 700, 880, 34, 24);
    text(ctx, bl, W / 2, 736, { weight: 700, size: bs, color: GOLD });
    // 한 줄 운세 (균형 줄바꿈 · 엠대시는 카드에서만 가운뎃점으로)
    var qLine = soften(m.line);
    var qSize = 46;
    var lines = wrapBalanced(ctx, qLine, 700, qSize, 860);
    if (lines.length > 2) { qSize = 40; lines = wrapBalanced(ctx, qLine, 700, qSize, 880); }
    if (lines.length > 2) { qSize = 34; lines = wrapBalanced(ctx, qLine, 700, qSize, 900); }
    var lh = Math.round(qSize * 1.34);
    var qy = lines.length <= 1 ? 826 : (lines.length === 2 ? 790 : 772);
    rec(qLine);
    for (var i = 0; i < lines.length && i < 3; i++) {
      text(ctx, lines[i], W / 2, qy + i * lh, { weight: 700, size: qSize, color: INK, rec: false });
    }
    // 행운의 달 · 조심할 달
    if (m.bestMonths || m.careMonths) {
      var tail = [];
      if (m.bestMonths) tail.push(m.bestLabel + ' ' + m.bestMonths);
      if (m.careMonths) tail.push(m.careLabel + ' ' + m.careMonths);
      var ts = tail.join('   |   ');
      var tsz = fitSize(ctx, ts, 600, 900, 30, 21);
      text(ctx, ts, W / 2, 922, { weight: 600, size: tsz, color: MUTED });
    }
    footer(ctx, m.lang);
  }

  /* ---------------- 2027 한 줄 운세 (서양 점성술 4개국) ---------------- */
  function drawFortuneW(ctx, m) {
    paperBg(ctx);
    kicker(ctx, m.kicker, 140, 900, 30);
    var cx = W / 2, cy = 392, r = 126;
    ring(ctx, cx, cy, r, 24, 1, GOLD);
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r - 25, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(180,136,44,0.35)'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
    text(ctx, String(m.pyNum), cx, cy + 36, { weight: 800, size: 122, color: INK });
    text(ctx, '2027', cx, cy + 88, { weight: 700, size: 28, color: MUTED });
    // 개인년 라벨 + 제목
    text(ctx, m.pyLabel, W / 2, 582, { weight: 700, size: 32, color: GOLD, track: 2 });
    var ts = fitSize(ctx, m.pyTitle, 800, 900, 78, 40);
    text(ctx, m.pyTitle, W / 2, 668, { weight: 800, size: ts, color: INK });
    // 한 줄 운세 (균형 줄바꿈)
    var pText = soften(m.pyText);
    var qSize = 34;
    var lines = wrapBalanced(ctx, pText, 600, qSize, 860);
    if (lines.length > 4) { qSize = 30; lines = wrapBalanced(ctx, pText, 600, qSize, 890); }
    if (lines.length > 4) { qSize = 27; lines = wrapBalanced(ctx, pText, 600, qSize, 910); }
    var lh = Math.round(qSize * 1.38);
    var qy = 748;
    rec(pText);
    for (var i = 0; i < lines.length && i < 5; i++) {
      text(ctx, lines[i], W / 2, qy + i * lh, { weight: 600, size: qSize, color: INK2, rec: false });
    }
    // 해·달·생애수
    var chips = [];
    if (m.sunName) chips.push(m.sunLabel + ' · ' + m.sunName);
    if (m.moonName) chips.push(m.moonLabel + ' · ' + m.moonName);
    if (m.lp) chips.push(m.lpLabel + ' ' + m.lp);
    if (chips.length) {
      var row = chips.join('   |   ');
      var csz = fitSize(ctx, row, 700, 900, 30, 20);
      text(ctx, row, W / 2, 924, { weight: 700, size: csz, color: MUTED });
    }
    footer(ctx, m.lang);
  }

  /* ---------------- 타로 3장 카드 ---------------- */
  function drawCardImage(ctx, img, x, y, w, h, rev) {
    if (!img) {
      rrPath(ctx, x, y, w, h, 16); ctx.fillStyle = '#E7DDC6'; ctx.fill();
      return;
    }
    ctx.save();
    ctx.shadowColor = 'rgba(20,33,61,0.30)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 12;
    rrPath(ctx, x, y, w, h, 16); ctx.fillStyle = '#141B35'; ctx.fill();
    ctx.restore();
    ctx.save();
    rrPath(ctx, x, y, w, h, 16); ctx.clip();
    var cx = x + w / 2, cy = y + h / 2;
    if (rev) { ctx.translate(cx, cy); ctx.rotate(Math.PI); ctx.translate(-cx, -cy); }
    var iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    var s = Math.max(w / iw, h / ih);
    var dw = iw * s, dh = ih * s;
    try { ctx.imageSmoothingQuality = 'high'; } catch (e) { }
    ctx.drawImage(img, cx - dw / 2, cy - dh / 2, dw, dh);
    ctx.restore();
    rrPath(ctx, x, y, w, h, 16); ctx.strokeStyle = 'rgba(217,182,92,0.95)'; ctx.lineWidth = 3; ctx.stroke();
    rrPath(ctx, x + 6, y + 6, w - 12, h - 12, 11); ctx.strokeStyle = 'rgba(20,33,61,0.35)'; ctx.lineWidth = 1.2; ctx.stroke();
  }
  function drawTarot(ctx, m, imgs) {
    paperBg(ctx);
    var k = m.topic ? (m.kicker + '  ·  ' + m.topic) : m.kicker;
    kicker(ctx, k, 132, 900, 30);
    var cw = 244, ch = 409, gap = 40;
    var x0 = (W - (cw * 3 + gap * 2)) / 2, top = 176;
    for (var i = 0; i < 3 && i < m.cards.length; i++) {
      var c = m.cards[i], x = x0 + i * (cw + gap);
      drawCardImage(ctx, (imgs || [])[i], x, top, cw, ch, c.rev);
      text(ctx, m.posLabels[i] || '', x + cw / 2, top + ch + 44, { weight: 700, size: 28, color: GOLD });
      var ns = fitSize(ctx, c.name, 800, cw + 8, 34, 19);
      text(ctx, c.name, x + cw / 2, top + ch + 92, { weight: 800, size: ns, color: INK });
      text(ctx, c.dir, x + cw / 2, top + ch + 132, { weight: 600, size: 25, color: MUTED });
    }
    // 점수 링 + 한줄 평 (아래 블록은 최대 3줄까지 들어가게 위로 정렬)
    var bandCol = m.band === 'high' ? '#1E7A5A' : (m.band === 'low' ? '#B4482F' : '#B9761A');
    var cx = 196, cy = 832, r = 74;
    ring(ctx, cx, cy, r, 15, m.score / 100, bandCol);
    text(ctx, String(m.score), cx, cy + 19, { weight: 800, size: 54, color: INK });
    var rx = 314, rw = 668;
    if (m.overallLabel) text(ctx, m.overallLabel, rx, 754, { weight: 700, size: 26, color: GOLD, align: 'left' });
    var bs = fitSize(ctx, m.bandLabel, 800, rw, 42, 28);
    text(ctx, m.bandLabel, rx, 802, { weight: 800, size: bs, color: bandCol, align: 'left' });
    var vs = 30;
    var vText = soften(m.verdict);
    var vl = wrapBalanced(ctx, vText, 600, vs, rw);
    if (vl.length > 2) { vs = 27; vl = wrapBalanced(ctx, vText, 600, vs, rw); }
    if (vl.length > 2) { vs = 25; vl = wrapBalanced(ctx, vText, 600, vs, rw); }
    if (vl.length > 2) { vs = 23; vl = wrapBalanced(ctx, vText, 600, vs, rw); }
    var lh = Math.round(vs * 1.34);
    rec(vText);
    for (var j = 0; j < vl.length && j < 3; j++) {
      text(ctx, vl[j], rx, 846 + j * lh, { weight: 600, size: vs, color: INK2, align: 'left', rec: false });
    }
    footer(ctx, m.lang);
  }

  function renderModel(m, imgs) {
    var c = doc.createElement('canvas'); c.width = W; c.height = H;
    var ctx = c.getContext('2d');
    DRAWN = [];
    if (m.kind === 'brain') drawBrain(ctx, m);
    else if (m.kind === 'fortune_e') drawFortuneE(ctx, m);
    else if (m.kind === 'fortune_w') drawFortuneW(ctx, m);
    else if (m.kind === 'tarot') drawTarot(ctx, m, imgs || []);
    lastTexts = DRAWN.slice();
    return c;
  }

  /* ---------------- 이미지·폰트·저장 ---------------- */
  function loadCardImage(idx) {
    return new Promise(function (resolve) {
      try {
        var img = new Image();
        img.decoding = 'async';
        img.onload = function () { resolve(img); };
        img.onerror = function () { resolve(null); };
        img.src = '/play/tarot/shared/cards/' + (CARD_FILES[idx] || CARD_FILES[0]);
      } catch (e) { resolve(null); }
    });
  }
  function fontsReady() {
    try {
      if (doc.fonts && doc.fonts.ready) return doc.fonts.ready.then(function () { return true; }, function () { return true; });
    } catch (e) { }
    return Promise.resolve(true);
  }
  function canvasToBlob(c) {
    return new Promise(function (resolve, reject) {
      try {
        if (c.toBlob) c.toBlob(function (b) { if (b) resolve(b); else reject(new Error('blob')); }, 'image/png');
        else reject(new Error('toBlob'));
      } catch (e) { reject(e); }
    });
  }
  function legacyCopy(s) {
    try {
      var ta = doc.createElement('textarea'); ta.value = s; ta.setAttribute('readonly', '');
      ta.style.position = 'fixed'; ta.style.left = '-9999px'; ta.style.top = '0';
      doc.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, s.length);
      var ok = doc.execCommand('copy'); doc.body.removeChild(ta); return !!ok;
    } catch (e) { return false; }
  }
  function copyText(s) {
    return new Promise(function (resolve) {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(s).then(function () { resolve(true); }, function () { resolve(legacyCopy(s)); });
          return;
        }
      } catch (e) { }
      resolve(legacyCopy(s));
    });
  }
  function downloadBlob(blob, name) {
    try {
      var url = URL.createObjectURL(blob);
      var a = doc.createElement('a'); a.href = url; a.download = name; a.rel = 'noopener'; a.style.display = 'none';
      doc.body.appendChild(a); a.click();
      setTimeout(function () { try { doc.body.removeChild(a); URL.revokeObjectURL(url); } catch (e) { } }, 4000);
      return true;
    } catch (e) { return false; }
  }
  function track(ev, params) {
    try { if (typeof g.gtag === 'function') { params = params || {}; params.campaign = 'exp_sharecard_01'; g.gtag('event', ev, params); } } catch (e) { }
  }

  /* ---------------- 버튼 꽂기 + 클릭 동작 ---------------- */
  var CSS = [
    '.sc-share{box-sizing:border-box;margin:18px auto 6px;max-width:680px;width:100%;padding:16px 14px 12px;border:1px solid #E3D6B8;border-radius:18px;background:linear-gradient(180deg,#FFFDF7 0%,#FAF5E8 100%);box-shadow:0 8px 22px rgba(20,33,61,.07);text-align:center;font-family:inherit}',
    '.sc-share *{box-sizing:border-box}',
    '.sc-share__btn{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:58px;padding:12px 16px;border:0;border-radius:14px;background:#14213D;color:#FFF9E9;font-family:inherit;font-size:clamp(16px,4.5vw,19px);font-weight:800;line-height:1.3;letter-spacing:-.01em;cursor:pointer;box-shadow:0 3px 0 #0B1428;transition:background .15s ease,transform .05s ease;-webkit-tap-highlight-color:transparent}',
    '.sc-share__btn:hover{background:#1D2F55}',
    '.sc-share__btn:active{transform:translateY(1px);box-shadow:0 2px 0 #0B1428}',
    '.sc-share__btn:focus-visible{outline:3px solid #B4882C;outline-offset:2px}',
    '.sc-share__btn[disabled]{opacity:.72;cursor:progress}',
    '.sc-share__ico{display:inline-flex;flex:0 0 auto;width:22px;height:22px}',
    '.sc-share__label{display:inline-block}',
    '.sc-share__note{margin:9px 0 0;font-size:12.5px;line-height:1.45;color:#6B6454;word-break:keep-all}',
    '.sc-share__msg{margin:6px 0 0;min-height:0;font-size:13px;line-height:1.4;font-weight:700;color:#1E7A5A}',
    '.sc-share__msg:empty{display:none}',
    '.sc-share__msg.is-err{color:#B4482F}'
  ].join('');
  function injectCss() {
    if (doc.getElementById('sc-share-style')) return;
    var st = doc.createElement('style'); st.id = 'sc-share-style'; st.textContent = CSS;
    (doc.head || doc.documentElement).appendChild(st);
  }

  var busy = false;
  function setMsg(block, text, isErr) {
    var el = block && block.querySelector('[data-sc-msg]'); if (!el) return;
    el.textContent = text || '';
    el.className = 'sc-share__msg' + (isErr ? ' is-err' : '');
  }

  function doDownload(block, blob, name, txt, m) {
    var Lg = L(m.lang);
    var ok = downloadBlob(blob, name);
    if (!ok) { setMsg(block, Lg.fail, true); return Promise.resolve(); }
    track('sc_card_download', { tool: toolName(m.kind), lang: m.lang, method: 'download' });
    return copyText(txt).then(function (copied) {
      setMsg(block, copied ? Lg.savedLink : Lg.saved, false);
    });
  }

  function onShareClick(ev) {
    var btn = ev.currentTarget;
    var block = btn;
    while (block && block.getAttribute && !block.getAttribute('data-sc-share')) block = block.parentNode;
    if (!block || busy) return;
    var kind = block.getAttribute('data-sc-kind');
    var lang = langOf(); var Lg = L(lang);
    var labelEl = btn.querySelector('.sc-share__label');
    var oldLabel = labelEl ? labelEl.textContent : '';
    busy = true; btn.disabled = true;
    if (labelEl) labelEl.textContent = Lg.busy;
    setMsg(block, '', false);
    var m = buildModel(kind, lang);
    if (!m) { busy = false; btn.disabled = false; if (labelEl) labelEl.textContent = oldLabel; setMsg(block, Lg.fail, true); return; }

    var imgsP = m.kind === 'tarot'
      ? Promise.all(m.cards.map(function (c) { return loadCardImage(c.idx); }))
      : Promise.resolve([]);

    Promise.all([fontsReady(), imgsP]).then(function (res) {
      var canvas = renderModel(m, res[1] || []);
      g.ShareCard._lastCanvas = canvas; g.ShareCard._lastModel = m; g.ShareCard._lastTexts = lastTexts.slice();
      track('sc_card_generate', { tool: toolName(m.kind), lang: lang });
      return canvasToBlob(canvas);
    }).then(function (blob) {
      var name = fileName(m);
      var txt = shareText(m) + ' ' + shareUrl(m.kind, lang);
      var file = null;
      try { file = new File([blob], name, { type: 'image/png' }); } catch (e) { file = null; }
      var canFile = !!(file && navigator.share && navigator.canShare && navigator.canShare({ files: [file] }));
      if (canFile) {
        return navigator.share({ files: [file], title: shareText(m), text: txt }).then(function () {
          track('sc_card_share', { tool: toolName(m.kind), lang: lang, method: 'share' });
          setMsg(block, Lg.sharedMsg, false);
        }, function (err) {
          if (err && err.name === 'AbortError') return;
          return doDownload(block, blob, name, txt, m);
        });
      }
      return doDownload(block, blob, name, txt, m);
    }).catch(function () {
      setMsg(block, Lg.fail, true);
    }).then(function () {
      busy = false; btn.disabled = false; if (labelEl) labelEl.textContent = oldLabel;
    });
  }

  function mount(anchor, kind, container) {
    var old = container.querySelector('[data-sc-share]');
    if (old) { if (old.getAttribute('data-sc-kind') === kind) return; if (old.parentNode) old.parentNode.removeChild(old); }
    injectCss();
    var lang = langOf(); var Lg = L(lang);
    var block = doc.createElement('div');
    block.className = 'sc-share';
    block.setAttribute('data-sc-share', '1');
    block.setAttribute('data-sc-kind', kind);
    block.innerHTML = '<button type="button" class="sc-share__btn" data-sc-btn="1">' +
      '<span class="sc-share__ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8.8A2.6 2.6 0 0 1 6.6 6.2h1.2l1-1.7h6.4l1 1.7h1.2A2.6 2.6 0 0 1 20 8.8v7.6a2.6 2.6 0 0 1-2.6 2.6H6.6A2.6 2.6 0 0 1 4 16.4z"/><circle cx="12" cy="12.6" r="3.5"/></svg></span>' +
      '<span class="sc-share__label"></span></button>' +
      '<p class="sc-share__note"></p><p class="sc-share__msg" data-sc-msg="1" role="status" aria-live="polite"></p>';
    block.querySelector('.sc-share__label').textContent = Lg.btn;
    block.querySelector('.sc-share__note').textContent = Lg.note;
    block.querySelector('[data-sc-btn]').addEventListener('click', onShareClick);
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(block, anchor.nextSibling);
    else if (container) container.appendChild(block);
  }

  function scan() {
    var tool = toolOf(); if (!tool) return;
    if (tool === 'brain') {
      var rep = doc.getElementById('report');
      if (rep && !rep.hidden && g.__brainAge && g.__brainAge.result) {
        var a = rep.querySelector('#result-card');
        if (a) mount(a, 'brain', rep);
      }
    } else if (tool === 'fortune') {
      var rep2 = doc.getElementById('report');
      if (rep2 && !rep2.hidden) {
        if (g.__westernReport && rep2.querySelector('#sec-head')) mount(rep2.querySelector('#sec-head'), 'fortune_w', rep2);
        else if (g.__fortuneReport && rep2.querySelector('#sec-chart')) mount(rep2.querySelector('#sec-chart'), 'fortune_e', rep2);
      }
    } else if (tool === 'tarot') {
      var host = doc.getElementById('tarot-report');
      if (host && !host.hidden && g.__tarotLastReport) {
        var sr = host.querySelector('.score-row');
        if (sr) mount(sr, 'tarot', host);
      }
    }
  }

  var scanTimer = null;
  function schedule() {
    if (scanTimer) return;
    scanTimer = setTimeout(function () { scanTimer = null; try { scan(); } catch (e) { } }, 60);
  }
  function start() {
    try {
      scan();
      if (g.MutationObserver) {
        var mo = new g.MutationObserver(schedule);
        mo.observe(doc.body || doc.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
      }
      if (doc.readyState !== 'complete') g.addEventListener('load', schedule);
    } catch (e) { }
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start);
  else start();

  g.ShareCard = {
    version: '20270101',
    attach: scan,
    buildModel: buildModel,
    renderCard: function (kind, lang, imgs) { var m = buildModel(kind, lang); return m ? renderModel(m, imgs || []) : null; },
    lastTexts: function () { return lastTexts.slice(); },
    shareUrl: shareUrl,
    shareText: shareText,
    i18n: I18N,
    _cardFiles: CARD_FILES
  };
})(window);
