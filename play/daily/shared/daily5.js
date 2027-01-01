/* 평생 놀이터 · 오늘의 5칸 — 데일리 엔진 (v1 · 2027-01-01)
   · 날짜(YYYY-MM-DD, 기기 로컬 날짜) 시드 → 전국·전 세계가 같은 날 같은 5칸
   · 외부 API 0 · 서버비 0 · 문제는 전부 오프라인 내장(계산·두뇌는 날짜로 절차 생성, 상식·초성은 은행)
   · 스포일러 없는 이모지 결과표(🟩🟨⬛) 1클릭 복사 + 공유 URL(utm_campaign=exp_daily1_01) */
(function () {
  'use strict';
  var CFG = window.DAILY5 || {};
  var LANG = CFG.lang || 'ko';
  var T = CFG.t || CFG || {};
  var BANK = window.DAILY5_BANK || null;
  var HAS_KO = (LANG === 'ko') && !!(BANK && BANK.facts && BANK.words && BANK.facts.length && BANK.words.length);
  var CATS = HAS_KO ? 4 : 2;                 /* 0 수리 · 1 두뇌 · 2 생활 상식(ko) · 3 초성 낱말(ko) */
  var SLOTS = 5;

  /* ─────────── 결정론 helpers ─────────── */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function dateStr(d) { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parseDate(ds) { var p = String(ds || '').split('-'); return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2])); }
  function dayNumOf(ds) { var p = String(ds).split('-'); return Math.round(Date.UTC(Number(p[0]), Number(p[1]) - 1, Number(p[2])) / 86400000); }
  function hash(s) { var h = 2166136261 >>> 0; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h >>> 0; }
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function ri(rnd, a, b) { return a + Math.floor(rnd() * (b - a + 1)); }
  function shuffle(rnd, arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function fill(tpl, vars) {
    var s = String(tpl == null ? '' : tpl);
    if (vars) for (var k in vars) if (Object.prototype.hasOwnProperty.call(vars, k)) s = s.split('{' + k + '}').join(String(vars[k]));
    return s;
  }
  function uniqPick(rnd, notThis, cands, need) {
    var seen = {}, out = [], k;
    seen[String(notThis)] = 1;
    var list = shuffle(rnd, cands || []);
    for (var i = 0; i < list.length && out.length < need; i++) {
      var v = list[i]; if (v === null || v === undefined || v === '') continue;
      k = String(v); if (seen[k]) continue; seen[k] = 1; out.push(v);
    }
    return out;
  }
  function buildItem(rnd, q, hint, correct, wrongCands, note) {
    var wrong = uniqPick(rnd, correct, wrongCands, 3);
    var opts = shuffle(rnd, [correct].concat(wrong));
    var correctStr = String(correct);
    var a = -1; for (var i = 0; i < opts.length; i++) if (String(opts[i]) === correctStr) { a = i; break; }
    return { q: q, hint: hint || '', opts: opts.map(String), a: a, note: note || '' };
  }

  /* ─────────── 0) 수리 계산 (날짜 시드 절차 생성) ─────────── */
  function mAdd(rnd) {
    var a = 12 + ri(rnd, 0, 68), b = 12 + ri(rnd, 0, 58), ans = a + b;
    return buildItem(rnd, a + ' + ' + b + ' = ?', '', ans, [ans + 10, ans - 10, ans + 1, ans - 1, ans + 9, ans - 9, ans + 11]);
  }
  function mSub(rnd) {
    var a = 45 + ri(rnd, 0, 54), b = 12 + ri(rnd, 0, 30);
    if (b >= a - 5) b = a - 10;
    var ans = a - b;
    return buildItem(rnd, a + ' \u2212 ' + b + ' = ?', '', ans, [ans + 1, ans - 1, ans + 10, ans - 10, ans + 9, ans - 9, ans - 2]);
  }
  function mMul(rnd) {
    var a = 2 + ri(rnd, 0, 7), b = 11 + ri(rnd, 0, 8), ans = a * b;
    return buildItem(rnd, a + ' \u00d7 ' + b + ' = ?', '', ans, [ans - a, ans + a, ans - b, ans + b, ans - 1, ans + 1, ans + 10]);
  }
  function mDiv(rnd) {
    var a = 2 + ri(rnd, 0, 7), q0 = 3 + ri(rnd, 0, 9), n = a * q0, ans = q0;
    return buildItem(rnd, n + ' \u00f7 ' + a + ' = ?', '', ans, [ans + 1, ans - 1, ans + 2, ans - 2, ans + a, ans + 10, ans + 3]);
  }
  function mPct(rnd) {
    var bases = [20, 40, 60, 80, 120, 160, 200, 240, 400], pcts = [10, 20, 25, 50];
    var n = bases[ri(rnd, 0, bases.length - 1)], p = pcts[ri(rnd, 0, pcts.length - 1)];
    var ans = n * p / 100;
    return buildItem(rnd, fill(T.pctTpl || '{n} \u00d7 {p}%', { n: n, p: p }), '', ans,
      [ans + 10, ans - 10, ans + 5, ans - 5, ans + 20, ans - 20, ans * 2, Math.round(ans / 2), ans + 1]);
  }
  function mBrack(rnd) {
    var a = 2 + ri(rnd, 0, 7), b = 2 + ri(rnd, 0, 7), c = 2 + ri(rnd, 0, 3), ans = (a + b) * c;
    return buildItem(rnd, '(' + a + ' + ' + b + ') \u00d7 ' + c + ' = ?', '', ans,
      [a + b * c, ans + c, ans - c, ans + 1, ans - 1, ans + c * 2, ans - 10]);
  }
  function mBigSub(rnd) {
    var x = 10 * (10 + ri(rnd, 0, 35)), ans = 1000 - x;
    return buildItem(rnd, '1,000 \u2212 ' + x + ' = ?', '', ans,
      [ans + 10, ans - 10, ans + 100, ans - 100, ans + 50, ans - 50, ans + 1]);
  }
  function genMath(rnd) {
    var fns = [mAdd, mSub, mMul, mDiv, mPct, mBrack, mBigSub];
    var order = shuffle(rnd, fns).slice(0, SLOTS);
    var items = [];
    for (var i = 0; i < order.length; i++) items.push(order[i](rnd));
    return items;
  }

  /* ─────────── 1) 두뇌 퍼즐 (날짜 시드 절차 생성) ─────────── */
  function bArith(rnd) {
    var s = 1 + ri(rnd, 0, 9), d = 2 + ri(rnd, 0, 8);
    var t = [s, s + d, s + 2 * d, s + 3 * d], ans = s + 4 * d;
    return buildItem(rnd, t.join(', ') + ', ?', '', ans, [ans - 1, ans + 1, ans - d, ans + d, ans + 2, ans - 2, ans + d + 1]);
  }
  function bGeo(rnd) {
    var s = 2 + ri(rnd, 0, 5), t = [s, s * 2, s * 4, s * 8], ans = s * 16;
    return buildItem(rnd, t.join(', ') + ', ?', '', ans, [ans - s, ans + s, ans - s * 2, ans + s * 4, ans - 4, ans + s * 3, ans / 2]);
  }
  function bTri(rnd) {
    var s = 1 + ri(rnd, 0, 5), t = [s, s + 1, s + 3, s + 6, s + 10], ans = s + 15;
    return buildItem(rnd, t.join(', ') + ', ?', '', ans, [ans - 1, ans + 1, ans + 2, ans - 2, ans + 5, ans - 5, ans + 3]);
  }
  function bAlt(rnd) {
    var a = 3 + ri(rnd, 0, 7), b = 12 + ri(rnd, 0, 19);
    var t = [a, b, a + 1, b + 1, a + 2], ans = b + 2;
    return buildItem(rnd, t.join(', ') + ', ?', '', ans, [b, b + 1, b + 3, a + 3, ans - 1, ans + 1, ans + 2]);
  }
  function bWeekday(rnd) {
    var y = 2026 + ri(rnd, 0, 2), m = 1 + ri(rnd, 0, 11), d = 1 + ri(rnd, 0, 27);
    var dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
    var WD = T.weekdays || T.dow || ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    var months = T.months || [];
    var dateTxt = fill(T.dateTpl || '{y}-{m}-{d}', { y: y, m: (months[m - 1] || m), d: d });
    var correct = WD[dow];
    var others = []; for (var i = 0; i < WD.length; i++) if (i !== dow) others.push(WD[i]);
    return buildItem(rnd, fill(T.qWeekday || '{date}', { date: dateTxt }), '', correct, others, '');
  }
  function genBrain(rnd) {
    var fns = [bArith, bGeo, bTri, bAlt, bWeekday];
    var order = shuffle(rnd, fns).slice(0, SLOTS);
    var items = [], seenQ = {};
    for (var i = 0; i < order.length; i++) {
      var it = order[i](rnd);
      if (seenQ[it.q]) { it = bArith(rnd); }
      seenQ[it.q] = 1; items.push(it);
    }
    return items;
  }

  /* ─────────── 2) 생활 상식 (한국어 은행 순환) ─────────── */
  function genFacts(rnd, dn) {
    var L = BANK.facts.length, k = Math.floor(dn / CATS), start = ((k * SLOTS) % L + L) % L;
    var items = [];
    for (var j = 0; j < SLOTS; j++) {
      var f = BANK.facts[(start + j) % L];
      items.push(buildItem(rnd, f.q, '', f.c, f.w, f.e));
    }
    return items;
  }

  /* ─────────── 3) 초성 낱말 (한국어 은행 순환) ─────────── */
  var CHO = ['\u3131', '\u3132', '\u3134', '\u3137', '\u3138', '\u3139', '\u3141', '\u3142', '\u3143', '\u3145', '\u3146', '\u3147', '\u3148', '\u3149', '\u314a', '\u314b', '\u314c', '\u314d', '\u314e'];
  function choOf(word) {
    var out = '';
    for (var i = 0; i < word.length; i++) {
      var c = word.charCodeAt(i);
      if (c >= 0xAC00 && c <= 0xD7A3) out += CHO[Math.floor((c - 0xAC00) / 588)];
      else out += word.charAt(i);
    }
    return out;
  }
  function genWords(rnd, dn) {
    var L = BANK.words.length, k = Math.floor(dn / CATS), start = ((k * SLOTS) % L + L) % L;
    var items = [];
    for (var j = 0; j < SLOTS; j++) {
      var w = BANK.words[(start + j) % L];
      var ch = choOf(w.w);
      var cands = [], used = {}, usedCho = {};
      usedCho[ch] = 1;
      for (var z = 0; z < BANK.words.length; z++) {
        var o = BANK.words[(start + j + 1 + z * 7) % L];
        if (o.w === w.w) continue;
        var oc = choOf(o.w);
        if (used[o.w] || usedCho[oc]) continue;
        used[o.w] = 1; usedCho[oc] = 1; cands.push(o.w);
        if (cands.length >= 6) break;
      }
      items.push(buildItem(rnd, fill(T.wordQ || '{cho}', { cho: ch.split('').join(' ') }), w.d, w.w, cands, ''));
    }
    return items;
  }

  /* ─────────── 하루 빌드 (순수 함수 · 같은 날 = 같은 결과) ─────────── */
  function buildDay(ds) {
    var dn = dayNumOf(ds);
    var rnd = mulberry32(hash('gameok-daily5-v1|' + ds));
    var cat = ((dn % CATS) + CATS) % CATS;
    var items;
    if (cat === 0) items = genMath(rnd);
    else if (cat === 1) items = genBrain(rnd);
    else if (cat === 2) items = genFacts(rnd, dn);
    else items = genWords(rnd, dn);
    return { date: ds, dayNum: dn, cat: cat, catName: (T.cats || [])[cat] || '', items: items };
  }

  /* ─────────── DOM ─────────── */
  function $(id) { return document.getElementById(id); }
  var today = dateStr();
  var day = buildDay(today);
  var PKEY = 'gok_daily5_v1_' + LANG;      /* 오늘 진행 {d, res:[...]} */
  var SKEY = 'gok_daily5_stats_' + LANG;   /* 연속 기록 {last, streak, best} */
  var prog = { d: today, res: [] };
  var cur = 0, tries = 0, locked = false, finished = false;

  function loadProg() {
    try {
      var o = JSON.parse(localStorage.getItem(PKEY) || 'null');
      if (o && o.d === today && o.res && typeof o.res === 'object' && o.res.length <= SLOTS) {
        prog = { d: today, res: o.res.slice(0, SLOTS) };
      }
    } catch (e) {}
  }
  function saveProg() { try { localStorage.setItem(PKEY, JSON.stringify(prog)); } catch (e) {} }
  function loadStats() {
    try { var o = JSON.parse(localStorage.getItem(SKEY) || 'null'); if (o && typeof o === 'object') return { last: o.last || '', streak: Math.max(0, Number(o.streak) || 0), best: Math.max(0, Number(o.best) || 0) }; } catch (e) {}
    return { last: '', streak: 0, best: 0 };
  }
  function saveStats(s) { try { localStorage.setItem(SKEY, JSON.stringify(s)); } catch (e) {} }
  function prevDate(ds) { var d = parseDate(ds); d.setDate(d.getDate() - 1); return dateStr(d); }
  function closeStreak(s) {   /* 오늘 완료 시점의 연속 일수(표시용) */
    if (!s || !s.last) return 0;
    if (s.last === today || s.last === prevDate(today)) return s.streak || 0;
    return 0;
  }
  function ga(name, params) {
    try { if (typeof window.gtag === 'function') window.gtag('event', name, params || {}); } catch (e) {}
  }

  var els = {};
  function initEls() {
    els.date = $('d5-date'); els.cat = $('d5-cat'); els.board = $('d5-board');
    els.play = $('d5-play'); els.step = $('d5-step'); els.q = $('d5-q'); els.hint = $('d5-hint');
    els.opts = $('d5-opts'); els.fb = $('d5-fb'); els.exp = $('d5-exp'); els.next = $('d5-next');
    els.result = $('d5-result'); els.score = $('d5-score'); els.emoji = $('d5-emoji');
    els.headline = $('d5-headline'); els.sig = $('d5-sig'); els.copy = $('d5-copy');
    els.copied = $('d5-copied'); els.x = $('d5-x'); els.more = $('d5-more');
    els.streak = $('d5-streak'); els.tomorrow = $('d5-tomorrow'); els.already = $('d5-already');
    if (els.next) els.next.addEventListener('click', onNext);
    if (els.copy) els.copy.addEventListener('click', doCopy);
    if (els.more) els.more.addEventListener('click', doShare);
  }

  var EMO = { g: '\uD83D\uDFE9', y: '\uD83D\uDFE8', b: '\u2B1B' };

  function renderDate() {
    var dw = parseDate(today).getDay();
    var name = (T.dow || [])[dw] || '';
    if (els.date) els.date.textContent = name ? (today + ' \u00B7 ' + name) : today;
    if (els.cat) els.cat.textContent = (T.catLabel ? T.catLabel + ' \u00B7 ' : '') + day.catName;
  }

  function renderBoard() {
    if (!els.board) return;
    var slots = els.board.querySelectorAll('.d5-slot');
    for (var i = 0; i < slots.length; i++) {
      var s = slots[i], r = prog.res[i];
      s.className = 'd5-slot' + (r ? (' is-' + r) : (i === cur && !finished ? ' is-now' : ''));
      s.textContent = r ? EMO[r] : String(i + 1);
      s.setAttribute('aria-label', (i + 1) + T.slotAria + (r === 'g' ? T.ariaG : r === 'y' ? T.ariaY : r === 'b' ? T.ariaB : T.ariaTodo));
    }
  }

  function clearNode(el) { while (el && el.firstChild) el.removeChild(el.firstChild); }

  function renderTile(i) {
    var it = day.items[i];
    if (!els.step) return;
    els.step.textContent = (i + 1) + ' / ' + SLOTS + (day.catName ? ' \u00B7 ' + day.catName : '');
    els.q.textContent = it.q;
    if (it.hint) { els.hint.textContent = it.hint; els.hint.hidden = false; } else { els.hint.textContent = ''; els.hint.hidden = true; }
    els.fb.textContent = ''; els.fb.className = 'd5-fb';
    if (els.exp) els.exp.textContent = '';
    els.next.hidden = true;
    els.next.textContent = (i === SLOTS - 1) ? T.last : T.next;
    clearNode(els.opts);
    tries = 0; locked = false;
    for (var k = 0; k < it.opts.length; k++) {
      (function (idx) {
        var btn = document.createElement('button');
        btn.type = 'button'; btn.className = 'd5-opt'; btn.textContent = it.opts[idx];
        btn.setAttribute('data-opt', String(idx));
        btn.addEventListener('click', function () { onPick(idx, btn); });
        els.opts.appendChild(btn);
      })(k);
    }
    renderBoard();
  }

  function onPick(idx, btn) {
    if (locked) return;
    var it = day.items[cur];
    if (idx === it.a) {
      locked = true;
      var r = (tries === 0) ? 'g' : 'y';
      var all = els.opts.querySelectorAll('.d5-opt');
      for (var j = 0; j < all.length; j++) { all[j].disabled = true; }
      btn.classList.add('is-right');
      els.fb.textContent = (r === 'g') ? T.fbFirst : T.fbSecond;
      els.fb.className = 'd5-fb is-' + r;
      if (it.note && els.exp) els.exp.textContent = it.note;
      resolveTile(r);
    } else {
      tries += 1;
      btn.classList.add('is-wrong'); btn.disabled = true;
      if (tries >= 2) {
        locked = true;
        var all2 = els.opts.querySelectorAll('.d5-opt');
        for (var m = 0; m < all2.length; m++) { all2[m].disabled = true; if (Number(all2[m].getAttribute('data-opt')) === it.a) all2[m].classList.add('is-right'); }
        els.fb.textContent = fill(T.fbWrong, { a: it.opts[it.a] });
        els.fb.className = 'd5-fb is-b';
        if (it.note && els.exp) els.exp.textContent = it.note;
        resolveTile('b');
      } else {
        els.fb.textContent = T.fbAgain;
        els.fb.className = 'd5-fb';
      }
    }
  }

  function resolveTile(r) {
    prog.res[cur] = r; saveProg();
    renderBoard();
    var slots = els.board.querySelectorAll('.d5-slot');
    if (slots[cur]) { slots[cur].classList.add('pop'); }
    els.next.hidden = false;
    try { els.next.focus({ preventScroll: true }); } catch (e) {}
    ga('daily5_tile', { campaign: 'exp_daily1_01', tile: cur + 1, result: r });
  }

  function onNext() {
    if (cur < SLOTS - 1) { cur += 1; renderTile(cur); window.scrollTo({ top: 0, behavior: 'smooth' }); }
    else finishDay();
  }

  var sigText = '', shareUrl = T.url || '';
  function finishDay() {
    finished = true;
    var g = 0; for (var i = 0; i < SLOTS; i++) if (prog.res[i] === 'g' || prog.res[i] === 'y') g++;
    var emoji = '';
    for (var j = 0; j < SLOTS; j++) emoji += EMO[prog.res[j] || 'b'];
    var st = loadStats();
    if (st.last !== today) {
      if (st.last === prevDate(today)) st.streak = (st.streak || 0) + 1; else st.streak = 1;
      if (st.streak > st.best) st.best = st.streak;
      st.last = today;
      saveStats(st);
    }
    sigText = fill(T.sigTpl, { brand: T.brand || '', date: today, score: g + '/' + SLOTS, emoji: emoji });
    if (els.play) els.play.hidden = true;
    if (els.result) els.result.hidden = false;
    els.score.textContent = g + '/' + SLOTS;
    els.emoji.textContent = emoji;
    els.headline.textContent = (T.headlines || [])[g] || '';
    els.sig.textContent = sigText;
    els.copied.textContent = ''; els.copied.className = 'd5-copied';
    els.copy.textContent = T.copyBtn; els.copy.classList.remove('is-done');
    els.x.setAttribute('href', 'https://twitter.com/intent/tweet?text=' + encodeURIComponent(sigText) + '&url=' + encodeURIComponent(shareUrl));
    if (navigator.share) els.more.hidden = false;
    var sn = closeStreak(st);
    els.streak.textContent = fill((sn === 1 && T.streakTpl1) ? T.streakTpl1 : T.streakTpl, { n: sn, m: st.best });
    renderBoard(); tick(); startCountdown();
    ga('daily5_complete', { campaign: 'exp_daily1_01', score: g, max: SLOTS });
  }

  /* ── 1클릭 복사 ── */
  function fallbackCopy(txt) {
    try {
      var ta = document.createElement('textarea');
      ta.value = txt; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.top = '-2000px'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.focus(); ta.select(); ta.setSelectionRange(0, ta.value.length);
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return !!ok;
    } catch (e) { return false; }
  }
  function doCopy() {
    var txt = sigText + '\n' + shareUrl;
    function done(ok, method) {
      if (ok) {
        els.copied.textContent = T.copied; els.copied.className = 'd5-copied';
        els.copy.textContent = T.copyDone; els.copy.classList.add('is-done');
        ga('daily5_copy', { campaign: 'exp_daily1_01', method: method || 'clipboard' });
      } else {
        els.copied.textContent = T.copyFail; els.copied.className = 'd5-copied is-err';
      }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(function () { done(true, 'clipboard'); }, function () { done(fallbackCopy(txt), 'execCommand'); });
    } else {
      done(fallbackCopy(txt), 'execCommand');
    }
  }
  function doShare() {
    try {
      navigator.share({ title: T.shareTitle || document.title, text: sigText + '\n' + shareUrl }).then(function () {
        els.copied.textContent = T.shareDone || ''; els.copied.className = 'd5-copied';
        ga('daily5_share', { campaign: 'exp_daily1_01', method: 'webshare' });
      }, function () {});
    } catch (e) {}
  }

  /* ── 자정 카운트다운 ── */
  var timer = null;
  function tick() {
    if (!els.tomorrow) return;
    var now = new Date();
    var mid = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
    var s = Math.max(0, Math.floor((mid.getTime() - now.getTime()) / 1000));
    var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
    els.tomorrow.textContent = (T.tomorrow || '') + ' ' + pad(h) + ':' + pad(m) + ':' + pad(sec);
    if (s <= 0 && timer) { clearInterval(timer); timer = null; try { location.reload(); } catch (e) {} }
  }
  function startCountdown() { if (!timer) timer = setInterval(tick, 1000); }

  function boot() {
    initEls();
    renderDate();
    loadProg();
    var start = prog.res.length;
    if (start >= SLOTS) {
      finishDay();
    } else {
      cur = start;
      renderTile(cur);
    }
    ga('daily5_view', { campaign: 'exp_daily1_01' });
  }

  window.DAILY5_API = {
    buildDay: buildDay, dateStr: dateStr, dayNumOf: dayNumOf, choOf: choOf,
    today: today, lang: LANG, cats: CATS
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

/* 2027-01-01 GA4 5대 동선(kp-funnel.js) 로더 — 다른 로더(tracker/master-frame)와 중복 실행해도 1회만 */
(function(){try{if(window.__kpFunnelJS)return;window.__kpFunnelJS=1;var d=document,s=d.createElement("script");s.async=true;s.src="/assets/js/kp-funnel.js?v=kp-funnel-20270102g";(d.head||d.documentElement).appendChild(s);}catch(e){}})();
