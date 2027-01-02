/* =====================================================================
   FortuneApp — 입력 폼 · 리포트 렌더링 · 동의(선택) 처리
   - 동의 미체크: 아무것도 저장/전송하지 않음 (브라우저 계산만)
   - 동의 체크: 이메일과 생년월일시를 Worker API로 전송 (apiUrl 설정 시)
   ===================================================================== */
(function (g) {
  'use strict';
  var E = g.FortuneEngine, B = g.FortuneBuilder, Dg = g.FortuneDiagrams;
  var doc = document;
  var LANG = (doc.documentElement.getAttribute('lang') || 'ko').slice(0, 2);
  if (LANG === 'zh') LANG = 'zh';
  var T = B.T(LANG);
  var CFG = g.FORTUNE_CONFIG || {};
  var state = { interests: [], report: null, consentState: 'none', counselorOffset: 0 };
  var $ = function (s, r) { return (r || doc).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); };
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  /* 2026-12-22 — consent strings live under T.sections in the dictionaries; fall back so the notice is never blank */
  function uiGet(k) { if (T.ui && T.ui[k] !== undefined && T.ui[k] !== null) return T.ui[k]; if (T.sections && T.sections[k] !== undefined) return T.sections[k]; return ''; }
  function uiGetOr(k, dflt) { var v = uiGet(k); return v || dflt; }
  function el(tag, cls, html) { var e = doc.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; }

  /* ---------- IANA 시간대 + 출생 날짜(DST) 자동 계산 (2026-12-23) ----------
     브라우저 IANA 시간대와 출생 날짜로 표준시/서머타임 오프셋을 정확히 계산한다(예: America/New_York 1990-05-15 → UTC-4).
     기본값은 브라우저 시간대(국가별 폴백)이고, 적용값은 제출 전에 #tz-applied 에 표시한다. */
  var SH_TZ_L10N = {
    ko: { applied: '적용 시간대: {zone} · {off} ({name})', dst: '서머타임', std: '표준시', manual: '수동 선택: {off}', noon: ' · 출생 시각 모름 — 정오 12:00 기준', nozone: '시간대를 계산할 수 없습니다 — UTC 오프셋을 직접 골라 주세요' },
    ja: { applied: '適用タイムゾーン：{zone} · {off}（{name}）', dst: '夏時間', std: '標準時', manual: '手動選択：{off}', noon: ' · 出生時刻不明 — 12:00 基準', nozone: 'タイムゾーンを計算できません — UTC オフセットを直接選んでください' },
    zh: { applied: '套用時區：{zone} · {off}（{name}）', dst: '夏令時間', std: '標準時間', manual: '手動選擇：{off}', noon: ' · 出生時辰不詳 — 以 12:00 計算', nozone: '無法計算時區 — 請直接選擇 UTC 時差' }
  };
  var SH_TZ_OFFSETS = [-12, -11, -10, -9.5, -9, -8.5, -8, -7, -6, -5, -4.5, -4, -3.5, -3, -2.5, -2, -1, 0, 1, 2, 3, 3.5, 4, 4.5, 5, 5.5, 5.75, 6, 6.5, 7, 8, 8.75, 9, 9.5, 10, 10.5, 11, 12, 12.75, 13, 13.75, 14];
  var shTz = { manual: false, guard: false, zone: '', offMin: null, stdMin: null };
  function shTzL() { return SH_TZ_L10N[LANG] || SH_TZ_L10N.ko; }
  function shTzText(off) {
    var sg = off < 0 ? '-' : '+', a = Math.abs(off), h = Math.floor(a + 1e-9), m = Math.round((a - h) * 60);
    return 'UTC' + sg + h + (m ? ':' + pad2(m) : '');
  }
  function shBrowserZone() {
    try { var z = Intl.DateTimeFormat().resolvedOptions().timeZone; if (z) return z; } catch (e) {}
    try {
      var loc = (Intl.DateTimeFormat().resolvedOptions().locale || (g.navigator && g.navigator.language) || '').toUpperCase();
      var rg = (loc.split(/[-_]/)[1] || '');
      var FALL = { KR: 'Asia/Seoul', JP: 'Asia/Tokyo', TW: 'Asia/Taipei', HK: 'Asia/Hong_Kong', MO: 'Asia/Macau', CN: 'Asia/Shanghai', SG: 'Asia/Singapore' };
      return FALL[rg] || '';
    } catch (e2) { return ''; }
  }
  function shZoneOffMin(zone, utcMs) {
    try {
      var dtf = new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });
      var p = dtf.formatToParts(new Date(utcMs)), o = {};
      for (var i = 0; i < p.length; i++) if (p[i].type !== 'literal') o[p[i].type] = p[i].value;
      var asUTC = Date.UTC(+o.year, +o.month - 1, +o.day, (+o.hour) % 24, +o.minute, +o.second);
      return Math.round((asUTC - utcMs) / 60000);
    } catch (e) { return null; }
  }
  function shZoneOffAtLocal(zone, y, m, d, h, mi) {
    var guess = Date.UTC(y, m - 1, d, h, mi);
    var a = shZoneOffMin(zone, guess); if (a === null) return null;
    var b = shZoneOffMin(zone, guess - a * 60000);
    if (b !== null && b !== a) { var c = shZoneOffMin(zone, guess - b * 60000); return c === null ? b : c; }
    return a;
  }
  function shZoneStdOff(zone, y) {
    var a = shZoneOffMin(zone, Date.UTC(y, 0, 15, 12)), b = shZoneOffMin(zone, Date.UTC(y, 6, 15, 12));
    if (a === null || b === null) return null;
    return Math.min(a, b);
  }
  function shZoneAbbr(zone, utcMs) {
    try {
      var dtf = new Intl.DateTimeFormat(T.dateLocale || 'en-US', { timeZone: zone, timeZoneName: 'short', hour: '2-digit', minute: '2-digit' });
      var p = dtf.formatToParts(new Date(utcMs)), n = '';
      for (var i = 0; i < p.length; i++) if (p[i].type === 'timeZoneName') n = p[i].value;
      return n || '';
    } catch (e) { return ''; }
  }
  function shEnsureTzOption(tzSel, off) {
    var v = String(off);
    for (var i = 0; i < tzSel.options.length; i++) if (tzSel.options[i].value === v) return;
    var o = el('option'); o.value = v; o.textContent = shTzText(off);
    tzSel.appendChild(o);
    var arr = Array.prototype.slice.call(tzSel.options).sort(function (a, b) { return parseFloat(a.value) - parseFloat(b.value); });
    while (tzSel.firstChild) tzSel.removeChild(tzSel.firstChild);
    arr.forEach(function (x) { tzSel.appendChild(x); });
  }
  function shPaintTzApplied() {
    var box = $('#tz-applied'); if (!box) return;
    var L = shTzL(), eff = parseFloat($('#birth-tz').value); if (isNaN(eff)) eff = 0;
    var txt;
    if (shTz.manual || !shTz.zone) {
      txt = L.manual.replace('{off}', shTzText(eff));
    } else {
      var known = timeMode() === 'known', tv = ($('#birth-time').value || '09:30').split(':');
      var h = known ? (parseInt(tv[0], 10) || 0) : 12, mi = known ? (parseInt(tv[1], 10) || 0) : 0;
      var yy = parseInt($('#birth-year').value, 10) || 1980, mm = parseInt($('#birth-month').value, 10) || 1, dd = parseInt($('#birth-day').value, 10) || 1;
      if (calMode() === 'lunar' && E && E.lunarToSolar) {
        var sol = E.lunarToSolar(yy, mm, $('#birth-leap').checked, dd);
        if (sol) { yy = sol.y; mm = sol.m; dd = sol.d; }
      }
      var utcMs = Date.UTC(yy, mm - 1, dd, h, mi) - eff * 3600000;
      var abbr = shZoneAbbr(shTz.zone, utcMs);
      if (abbr && /^(UTC|GMT)[\u2212+\-]?\d/i.test(abbr)) abbr = '';
      var dst = !!(shTz.stdMin !== null && shTz.offMin !== null && shTz.offMin > shTz.stdMin);
      var nm = (abbr ? abbr + ' · ' : '') + (dst ? L.dst : L.std);
      txt = L.applied.replace('{zone}', shTz.zone).replace('{off}', shTzText(eff)).replace('{name}', nm);
      if (!known) txt += L.noon;
    }
    box.textContent = txt;
    box.setAttribute('data-tz-zone', shTz.zone || '');
    box.setAttribute('data-tz-offset', String(eff));
  }
  function applyAutoTz() {
    if (shTz.manual) { shPaintTzApplied(); return; }
    var zone = shBrowserZone();
    if (!zone) { shPaintTzApplied(); return; }
    var yy = parseInt($('#birth-year').value, 10) || 1980, mm = parseInt($('#birth-month').value, 10) || 1, dd = parseInt($('#birth-day').value, 10) || 1;
    if (calMode() === 'lunar' && E && E.lunarToSolar) {
      var sol = E.lunarToSolar(yy, mm, $('#birth-leap').checked, dd);
      if (sol) { yy = sol.y; mm = sol.m; dd = sol.d; }
    }
    var known = timeMode() === 'known';
    var tv = ($('#birth-time').value || '09:30').split(':');
    var h = known ? (parseInt(tv[0], 10) || 0) : 12, mi = known ? (parseInt(tv[1], 10) || 0) : 0;
    var offMin = shZoneOffAtLocal(zone, yy, mm, dd, h, mi);
    if (offMin === null) { shPaintTzApplied(); return; }
    var stdMin = shZoneStdOff(zone, yy); if (stdMin === null) stdMin = offMin;
    var tzSel = $('#birth-tz');
    shTz.guard = true;
    shEnsureTzOption(tzSel, stdMin / 60);
    shTz.guard = false;
    /* 서머타임 보정: 엔진은 tz(시간대)만 받으므로 실제 적용 오프셋(offMin)을 전달한다 */
    shTz.zone = zone; shTz.offMin = offMin; shTz.stdMin = stdMin;
    tzSel.value = String(offMin / 60);
    shPaintTzApplied();
  }
  /* ---------- 폼 초기화 ---------- */
  function addOpt(sel, val, text) { var o = doc.createElement('option'); o.value = String(val); o.textContent = text; sel.appendChild(o); }
  function initForm() {
    var ySel = $('#birth-year'), mSel = $('#birth-month'), dSel = $('#birth-day');
    for (var y = 1919; y <= 2027; y++) addOpt(ySel, y, y + (LANG === 'ko' ? '년' : LANG === 'ja' || LANG === 'zh' ? '年' : ''));
    ySel.value = '1980';
    for (var m = 1; m <= 12; m++) addOpt(mSel, m, m + (LANG === 'ko' ? '월' : LANG === 'ja' || LANG === 'zh' ? '月' : ''));
    /* 시간대 옵션 — 기존 9개 지역명 + 나머지 표준/서머타임 오프셋(브라우저 시간대 자동 계산용) */
    var tzSel = $('#birth-tz');
    var tzNameMap = {};
    (T.labels.tzOffsets || []).forEach(function (off, i) { tzNameMap[String(off)] = T.labels.tzNames[i]; });
    SH_TZ_OFFSETS.forEach(function (off) {
      var o = el('option', '', esc(tzNameMap[String(off)] || shTzText(off))); o.value = String(off); tzSel.appendChild(o);
    });
    tzSel.value = '0';
    /* 적용 시간대(read-only) 표시 — 접힌 설정 밖, 제출 전에 보인다 */
    if (!$('#tz-applied')) {
      var tzBox = el('p', 'fhint fhint--block tz-applied');
      tzBox.id = 'tz-applied'; tzBox.setAttribute('aria-live', 'polite');
      var more = $('#opt-more');
      if (more && more.parentNode) more.parentNode.insertBefore(tzBox, more); else tzSel.parentNode.insertBefore(tzBox, tzSel.nextSibling);
    }
    tzSel.addEventListener('change', function () { if (!shTz.guard) { shTz.manual = true; shPaintTzApplied(); } });
    /* 시진 빠른 선택 (드롭다운 — 기본 화면 접힘 안) */
    var sijSel = $('#sijin-select');
    if (sijSel) {
      addOpt(sijSel, '', T.ui.sijinSelect || '—');
      var quick = [30, 90, 210, 330, 450, 570, 690, 810, 930, 1050, 1170, 1290];
      T.labels.sijinShort.forEach(function (s, i) {
        addOpt(sijSel, String(i), T.labels.sijinNames[i] + ' ' + T.labels.hourRanges[i]);
      });
      sijSel.addEventListener('change', function () {
        if (sijSel.value === '') return;
        var idx = parseInt(sijSel.value, 10); if (isNaN(idx)) return;
        var mins = quick[idx], hh = Math.floor(mins / 60) % 24, mm = mins % 60;
        $('#birth-time').value = pad2(hh) + ':' + pad2(mm);
        updateTimeLabel();
      });
    }
    /* 관심 영역 칩 */
    var chipBox = $('#interest-chips');
    E.DOMAINS.forEach(function (d) {
      var b = el('button', 'ichip', '<span class="ichip__ico" aria-hidden="true">' + T.domains[d].icon + '</span><span>' + esc(T.domains[d].short) + '</span><b class="ichip__ord" hidden></b>');
      b.type = 'button'; b.setAttribute('data-interest', d); b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', function () {
        var i = state.interests.indexOf(d);
        if (i >= 0) state.interests.splice(i, 1);
        else { if (state.interests.length >= 3) state.interests.shift(); state.interests.push(d); }
        syncInterestChips();
      });
      chipBox.appendChild(b);
    });
    /* 달력·윤달 */
    $$('input[name="cal"]').forEach(function (r) { r.addEventListener('change', function () { syncDaySelect(); syncLeap(); applyAutoTz(); }); });
    $('#birth-year').addEventListener('change', function () { syncDaySelect(); syncLeap(); applyAutoTz(); });
    $('#birth-month').addEventListener('change', function () { syncDaySelect(); syncLeap(); applyAutoTz(); });
    $('#birth-leap').addEventListener('change', function () { syncDaySelect(); applyAutoTz(); });
    $('#birth-day').addEventListener('change', function () { applyAutoTz(); });
    /* 시간 모드 */
    $$('input[name="tmode"]').forEach(function (r) { r.addEventListener('change', function () { syncTimeMode(); applyAutoTz(); }); });
    $('#birth-time').addEventListener('input', function () { updateTimeLabel(); applyAutoTz(); });
    /* 제출 */
    $('#fortune-form').addEventListener('submit', onSubmit);
    var br = $('#btn-reset');
    if (br) br.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); setTimeMode('known'); });
    syncDaySelect(); syncLeap(); syncTimeMode();
    applyAutoTz();
  }
  function calMode() { var r = $('input[name="cal"]:checked'); return r ? r.value : 'solar'; }
  function timeMode() { var r = $('input[name="tmode"]:checked'); return r ? r.value : 'unknown'; }
  function setTimeMode(v) {
    var r = $('input[name="tmode"][value="' + v + '"]'); if (r) { r.checked = true; syncTimeMode(); }
  }
  function syncTimeMode() {
    var known = timeMode() === 'known';
    $('#time-wrap').hidden = !known;
    if (known && !$('#birth-time').value) $('#birth-time').value = '09:30';
    updateTimeLabel();
  }
  function updateTimeLabel() {
    var v = $('#birth-time').value, out = $('#time-label');
    if (!v) { out.textContent = ''; return; }
    var hh = parseInt(v.slice(0, 2), 10); if (isNaN(hh)) { out.textContent = ''; return; }
    var b = Math.floor(((hh + 1) % 24) / 2);
    out.textContent = T.labels.sijinNames[b] + ' · ' + T.labels.hourRanges[b];
  }
  function syncLeap() {
    var lunar = calMode() === 'lunar';
    $('#leap-wrap').hidden = !lunar;
    if (!lunar) { $('#birth-leap').checked = false; return; }
    var y = parseInt($('#birth-year').value, 10), m = parseInt($('#birth-month').value, 10);
    var lp = E.lunarLeapMonth(y);
    var ok = (lp === m);
    $('#birth-leap').disabled = !ok;
    if (!ok) $('#birth-leap').checked = false;
    var leapTxt = '';
    if (lp) {
      if (LANG === 'ko') leapTxt = y + '년 윤' + lp + '월';
      else if (LANG === 'ja' || LANG === 'zh') leapTxt = y + '年閏' + lp + '月';
      else if (T.labels.leapFormat) leapTxt = String(T.labels.leapFormat).replace('{y}', y).replace('{m}', lp);
      else leapTxt = y + ' leap ' + lp;
    }
    $('#leap-note').textContent = lp ? ('· ' + leapTxt) : '';
  }
  function syncDaySelect() {
    var dSel = $('#birth-day'), cur = parseInt(dSel.value || '1', 10);
    var y = parseInt($('#birth-year').value, 10), m = parseInt($('#birth-month').value, 10);
    var max;
    if (calMode() === 'lunar') {
      max = E.lunarMonthDays(y, m, $('#birth-leap').checked) || 30;
    } else {
      max = new Date(y, m, 0).getDate();
    }
    if (max < 1) max = 30;
    dSel.innerHTML = '';
    for (var d = 1; d <= max; d++) addOpt(dSel, d, d + (LANG === 'ko' ? '일' : LANG === 'ja' || LANG === 'zh' ? '日' : ''));
    dSel.value = String(Math.min(cur, max));
  }
  function syncInterestChips() {
    $$('.ichip').forEach(function (b) {
      var d = b.getAttribute('data-interest'), i = state.interests.indexOf(d);
      b.classList.toggle('is-on', i >= 0);
      b.setAttribute('aria-pressed', i >= 0 ? 'true' : 'false');
      var o = $('.ichip__ord', b);
      if (i >= 0) { o.hidden = false; o.textContent = String(i + 1); } else { o.hidden = true; o.textContent = ''; }
    });
  }

  /* ---------- 제출 ---------- */
  function showFormError(msg) {
    var e = $('#form-error'); if (!msg) { e.hidden = true; e.textContent = ''; return; }
    e.hidden = false; e.textContent = msg;
    e.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  function validate(input) {
    if (input.y < 1919 || input.y > 2027) return T.ui.errYear;
    var chk = E.computePillars({ y: input.y, m: input.m, d: input.d, hour: input.timeUnknown ? null : input.hour, minute: input.timeUnknown ? 0 : input.minute, tz: input.tz, calendar: input.calendar, leap: input.leap });
    if (!chk.ok) return chk.error === 'bad_lunar' ? T.ui.errLunarDay : T.ui.errDate;
    if (!input.timeUnknown && (input.hour === null || input.minute === null)) return T.ui.errTime;
    return null;
  }
  function readInput() {
    var cal = calMode(), known = timeMode() === 'known';
    var tv = known ? $('#birth-time').value : '';
    var hh = known && tv ? parseInt(tv.slice(0, 2), 10) : null, mm = known && tv ? parseInt(tv.slice(3, 5), 10) : null;
    return {
      y: parseInt($('#birth-year').value, 10), m: parseInt($('#birth-month').value, 10), d: parseInt($('#birth-day').value, 10),
      calendar: cal, leap: cal === 'lunar' && $('#birth-leap').checked,
      timeUnknown: !known, hour: hh, minute: mm,
      tz: parseFloat($('#birth-tz').value),
      gender: ($('input[name="gender"]:checked') || {}).value || 'male',
      interests: state.interests.slice()
    };
  }
  function onSubmit(ev) {
    ev.preventDefault();
    showFormError('');
    var input = readInput();
    var err = validate(input);
    if (err) { showFormError(err); return; }

    /* 동의 체크 검증 (동의했으면 이메일 필수) */
    var consent = $('#consent').checked, email = ($('#email').value || '').trim();
    if (consent) {
      if (!email) { showConsentNotice('error', T.ui.errEmail); showFormError(T.ui.errEmail); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { showConsentNotice('error', T.ui.errEmailBad); showFormError(T.ui.errEmailBad); return; }
    }
    /* 리포트 생성 (서버 통신 없음 — 브라우저 계산만) */
    var nowParam = CFG.nowOverride || null;
    var report = B.buildReport(LANG, input, { now: nowParam });
    if (!report.ok) { showFormError(T.ui.errDate); return; }
    state.report = report;
    try { sessionStorage.setItem('kp.reading.'+LANG,JSON.stringify({at:Date.now(),y:input.y,m:input.m,d:input.d,hour:input.timeUnknown?null:input.hour,minute:input.minute,tz:input.tz,calendar:input.calendar,leap:input.leap,name:input.name||input.nickname||''})); } catch (_) {}
    g.__fortuneReport = report; /* 검증용(메모리만) */
    renderReport(report);
    try{window.korenPet&&window.korenPet.react((report&&report.today&&Number(report.today.overallScore)>=59)?'fortune_good':'fortune_care');}catch(e){} /*W9PET:fortune_result*/
    handleConsent(consent, email, input, report);
    var rEl = $('#report');
    rEl.hidden = false;
    rEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ---------- 동의 처리 (선택) ---------- */
  function buildPayload(email, input, report) {
    var solar = report.chart.solar;
    var birthDate = solar.y + '-' + pad2(solar.m) + '-' + pad2(solar.d);
    var birthTime = report.chart.unknownTime ? null : (pad2(report.chart.hour) + ':' + pad2(report.chart.minute));
    var age = 2027 - solar.y;
    var band = age >= 70 ? '70s+' : age >= 60 ? '60s' : age >= 50 ? '50s' : age >= 40 ? '40s' : age >= 30 ? '30s' : age >= 20 ? '20s' : '10s';
    return {
      email: email,
      birth_date: birthDate,
      birth_time: birthTime,
      birth_unknown: !!report.chart.unknownTime,
      gender: input.gender,
      lang: LANG,
      interest_top: report.topDomain,
      age_group: band,
      consent_fortune_newsletter: true,
      /* 확장 필드 (PRIVACY_AND_DB_SPEC.md 참고) */
      birth_calendar: input.calendar,
      birth_leap: !!input.leap,
      birth_tz: input.tz,
      interests: input.interests.slice(0, 3),
      source: 'fortune-4lang',
      consent_version: CFG.consentVersion || '2026-12-21',
      consent_at: new Date().toISOString()
    };
  }
  function showConsentNotice(kind, msg) {
    var box = $('#consent-notice');
    if (!box) return;
    state.consentState = kind;
    box.hidden = false;
    box.setAttribute('data-state', kind);
    var title = '', body = '';
    if (kind === 'posted') { title = uiGet('consentOkTitle'); body = uiGet('consentOkBody'); }
    else if (kind === 'preview') { title = uiGet('consentPreviewTitle'); body = uiGet('consentPreviewBody'); }
    else if (kind === 'error') { title = uiGet('consentFailTitle'); body = msg || uiGet('consentFailBody'); }
    box.innerHTML = '<b class="notice__t">' + esc(title) + '</b><span class="notice__b">' + esc(body) + '</span>';
  }
  function handleConsent(consent, email, input, report) {
    var box = $('#consent-notice');
    if (!consent) {
      /* 미동의: 아무것도 저장·전송하지 않음 */
      state.consentState = 'unchecked';
      box.hidden = false;
      box.setAttribute('data-state', 'unchecked');
      box.innerHTML = '<b class="notice__t">' + esc(uiGet('consentUnchecked')) + '</b><span class="notice__b">' + esc(T.ui.consentNote) + '</span>';
      g.__lastFortunePayload = null;
      return;
    }
    var payload = buildPayload(email, input, report);
    g.__lastFortunePayload = payload; /* 메모리만 — 저장 아님 */
    var apiUrl = g.FORTUNE_API_URL || CFG.apiUrl || '';
    if (!apiUrl) { showConsentNotice('preview'); return; }
    showConsentNotice('preview'); /* 전송 중 임시 표시 */
    fetch(apiUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
      .then(function (res) { if (!res.ok) throw new Error('http ' + res.status); return res.json().catch(function () { return {}; }); })
      .then(function () { showConsentNotice('posted'); })
      .catch(function () { showConsentNotice('error'); });
  }

  /* ---------- 바이럴 공통 주황 광고·추천 박스 + 1-2-3순위 로테이션 거미줄 (2026-12-22 P2-1) ---------- */
  function fortuneSpiderHtml() {
    var sp = T.spider;
    if (!sp || !sp.items || !sp.items.length) return '';
    var items = sp.items, n = items.length;
    var rot = 0;
    try { rot = parseInt(localStorage.getItem(('fortune_spider_rot_v1' + (LANG === 'ko' ? '' : '_' + LANG))) || '0', 10) || 0; } catch (e) { rot = 0; }
    try { localStorage.setItem(('fortune_spider_rot_v1' + (LANG === 'ko' ? '' : '_' + LANG)), String((rot + 1) % n)); } catch (e) {}
    rot = ((rot % n) + n) % n;
    var show = Math.min(3, n);
    var h = '<aside class="ad-box" id="fortune-spider" data-rot="' + rot + '" aria-label="' + esc(sp.label) + '">' +
      '<span class="ad-label">' + esc(sp.label) + '</span>' +
      '<h2 class="sp-title">' + esc(sp.title) + '</h2>' +
      '<p class="sp-sub">' + esc(sp.sub) + '</p>' +
      '<div class="spider-grid">';
    for (var pos = 0; pos < show; pos++) {
      var it = items[(rot + pos) % n];
      h += '<a class="sp-card" href="' + esc(it.url) + '"' + (new URL(it.url||'/',location.href).origin===location.origin?'':' target="_blank"') + ' rel="noopener" data-rank="' + (pos + 1) + '" data-key="' + esc(it.key) + '">' +
        '<span class="sp-rank">' + esc((sp.ranks && sp.ranks[pos]) || String(pos + 1)) + '</span>' +
        '<span class="sp-name"><span aria-hidden="true">' + it.icon + '</span> ' + esc(it.title) + '</span>' +
        '<span class="sp-desc">' + esc(it.desc) + '</span>' +
        '<span class="sp-go">' + esc(sp.go) + ' →</span></a>';
    }
    h += '</div></aside>';
    return h;
  }

  /* ---------- 리포트 렌더링 ---------- */
  function renderReport(r) {
    var root = $('#report');
    var cp = r.chartPart;
    var html = '<div id="consent-notice" class="consent-notice" hidden></div>';
    /* 상단 요약 카드 */
    html += '<section class="sec report-head" id="sec-chart">';
    html += '<div class="rhead">';
    html += '<div class="rhead__top"><span class="mode-badge ' + (cp.isFour ? 'is-four' : 'is-three') + '" id="report-mode-badge" data-mode="' + cp.mode + '">' + esc(cp.isFour ? T.fourBadge : T.threeBadge) + '</span>';
    html += '<span class="rhead__birth" id="birth-line">' + esc(r.birthLine) + '</span></div>';
    html += '<h2 class="sec__h" id="summary-title">' + esc(T.sections.summaryTitle) + '</h2>';
    html += '<div class="dm-hero"><div class="dm-hero__main"><span class="dm-hero__tag">' + esc(T.labels.daymaster) + '</span><b class="dm-hero__name">' + esc(cp.summary.dmTitle) + '</b><span class="dm-hero__pillar">' + esc(cp.dayPillar60.name + ' ' + T.labels.dayPillarWord + ' · ' + cp.dayPillar60.title) + '</span></div>';
    html += '<p class="dm-hero__trait">' + esc(cp.summary.dmTrait) + '</p><p class="dm-hero__line">' + esc(cp.dayPillar60.line) + '</p>';
    html += '<div class="kw-row"><span class="kw">' + esc(cp.summary.dmKeyword) + '</span><span class="kw kw--gold">' + esc(cp.summary.strengthName) + '</span><span class="kw kw--em">' + esc(T.yong.title) + ' · ' + esc(cp.summary.yongShort) + '</span></div>';
    html += '</div>';
    html += '<p class="note ' + (cp.isFour ? 'note--ok' : 'note--warn') + '" id="mode-note">' + esc(cp.isFour ? T.fourNote : T.threeNote) + '</p>';
    if (r.chart.termDay) html += '<p class="note note--warn">' + esc(T.termDayNote) + '</p>';
    html += '</div></section>';

    /* 0-2) 직설 주의점 — 좋은 말만 하지 않는 냉정 진단 */
    html += renderBluntSection(r.blunt);

    /* 1) 원국 명식 도면 */
    html += '<section class="sec" id="sec-board">';
    html += '<h2 class="sec__h"><span class="dot"></span>' + esc(T.sections.chartTitle) + '</h2>';
    html += '<p class="sec__lead">' + esc(B.fill(T.sections.chartSub, { pillars: cp.isFour ? (LANG === 'ko' ? '사주 4기둥 8글자' : LANG === 'ja' ? '四柱8文字' : LANG === 'zh' ? '四柱八字' : (T.labels.fourLabel || 'Eastern birth chart · 8 characters')) : (LANG === 'ko' ? '삼주 3기둥 6글자' : LANG === 'ja' ? '三柱6文字' : LANG === 'zh' ? '三柱六字' : (T.labels.threeLabel || 'Eastern birth chart · 6 characters')) })) + '</p>';
    html += '<div class="board-wrap" id="board-wrap">' + Dg.chartBoard(cp, T, LANG) + '</div>';
    html += '<ul class="pillar-legend">';
    cp.pillars.forEach(function (p) {
      if (p.unknown) { html += '<li class="pl pl--locked"><b>' + esc(p.label) + '</b><span>' + esc(p.title) + ' — ' + esc(p.sub) + '</span></li>'; return; }
      html += '<li class="pl"><b>' + esc(p.label) + '</b><span><em>' + esc(p.main) + '</em> ' + esc(p.sub) + ' · ' + esc(p.stemGodFull) + ' / ' + esc(p.branchGodFull) + ' · ' + esc(p.stageName) + ' · ' + esc(p.hidden.map(function (h) { return h.full; }).join(' ')) + '</span></li>';
    });
    html += '</ul>';
    if (cp.relations && cp.relations.length) {
      var pshort = T.labels.pillarShort;
      html += '<div class="rel-chips" aria-label="relations">';
      cp.relations.forEach(function (r) {
        if (r.type === 'same') return;
        var rname = (T.why.relShort && T.why.relShort[r.type]) ? T.why.relShort[r.type] : String(r.text || '').replace(/^[,\s、，]+/, '');
        if (!rname) return;
        html += '<span class="rel-chip rel-chip--' + r.type + '">' + esc(pshort[['year', 'month', 'day', 'hour'][r.a]] + '·' + pshort[['year', 'month', 'day', 'hour'][r.b]]) + ' ' + esc(rname) + '</span>';
      });
      html += '</div>';
    }
    html += '</section>';

    /* 2) 오행 균형 */
    html += '<section class="sec" id="sec-elem">';
    html += '<h2 class="sec__h"><span class="dot"></span>' + esc(T.sections.elemTitle) + '</h2>';
    html += '<p class="sec__lead">' + esc(T.sections.elemSub) + '</p>';
    html += '<div class="elem-grid"><div class="radar-wrap">' + Dg.radar(cp.elements, T, LANG) + '</div><div class="bars" id="elem-bars">';
    for (var i = 0; i < 5; i++) {
      var pct = cp.elements.pct[i], w = Math.max(0, Math.min(100, pct));
      var tag = i === cp.elements.yongIdx ? '<span class="b-tag b-tag--yong">' + esc(T.yong.title) + '</span>' : (i === cp.elements.hisinIdx ? '<span class="b-tag">' + esc(T.yong.hisin) + '</span>' : (i === cp.elements.gisinIdx ? '<span class="b-tag b-tag--gis">' + esc(T.yong.gisin) + '</span>' : ''));
      html += '<div class="bar-row" data-el="' + E.ELEM[i] + '" data-pct="' + pct + '"><span class="bar-lbl">' + esc(cp.elements.shorts[i]) + '</span><span class="bar-track"><i class="bar-fill el-bg-' + E.ELEM[i] + '" style="width:' + w + '%"></i></span><b class="bar-num">' + pct + '%</b>' + tag + '</div>';
    }
    html += '</div></div>';
    /* 신강/신약 게이지 */
    var st = cp.strength;
    html += '<div class="gauge-card" id="strength-card" data-strength="' + st.key + '" data-index="' + st.index + '"><div class="gauge-head"><b>' + esc(T.sections.strengthTitle) + '</b><span class="gauge-num">' + st.index + '<small>/100</small></span><span class="chip chip--gold">' + esc(cp.summary.strengthName) + '</span></div>';
    html += '<div class="gauge"><i style="width:' + Math.max(0, Math.min(100, st.index)) + '%"></i></div><p class="gauge-line">' + esc(cp.summary.strengthLine) + '</p></div>';
    /* 용신·희신·기신 */
    html += '<div class="yong-grid" id="yong-grid">';
    html += yongCard(T.yong.title, cp.summary.yongName, T.yong.yongHint, cp.elements.hex[cp.elements.yongIdx], 'yong');
    html += yongCard(T.yong.hisin, cp.summary.hisinName, T.yong.hisinHint, cp.elements.hex[cp.elements.hisinIdx], 'hisin');
    html += yongCard(T.yong.gisin, cp.summary.gisinName, T.yong.gisinHint, cp.elements.hex[cp.elements.gisinIdx], 'gisin');
    html += '</div>';
    html += '<p class="yong-rule">' + esc(cp.summary.yongRule) + (cp.summary.johooName ? ' ' + esc(cp.summary.johooLine) : '') + '</p></section>';
    /* 규칙 ㉗ (2027-01-02) — 결과지 중간 광고 슬롯 제거: 본문 1칸 순환 카드(KPRot)만 남긴다 */

    /* 3) 목차 앵커 + 1페이지 연속 리포트 (탭 클릭 없이 오늘→올해→2028→평생→도표) */
    html += '<nav class="toc" id="report-toc" aria-label="' + esc(T.ui.tocLabel || '') + '">';
    [['#panel-today', T.nav.today], ['#panel-y2027', T.nav.thisYear], ['#panel-y2028', T.nav.nextYear], ['#panel-life', T.nav.life], ['#sec-zodiac', T.nav.zodiac]].forEach(function (x) {
      html += '<a class="toc__btn" href="' + x[0] + '">' + esc(x[1]) + '</a>';
    });
    /* 규칙 ㉗ — 하단 제휴 섹션(#sec-partner) 제거에 따라 목차 링크도 제거 */
    html += '</nav>';

    html += renderPeriodPanel('today', r.today, r, 1);
    html += renderPeriodPanel('y2027', r.thisYear, r, 2);
    html += renderPeriodPanel('y2028', r.nextYear, r, 3);
    html += renderPeriodPanel('life', r.life, r, 4);

    /* 4) 별자리 + 휠 */
    html += '<section class="sec" id="sec-zodiac">';
    html += '<h2 class="sec__h"><span class="dot"></span>' + esc(T.sections.zodiacTitle) + '</h2>';
    html += '<p class="sec__lead">' + esc(T.sections.zodiacSub) + '</p>';
    html += '<div class="zodiac-grid"><div class="zodiac-txt"><b class="z-name">' + esc(cp.zodiac.name) + '</b><p>' + esc(cp.zodiac.line) + '</p><p class="z-2028">' + esc(cp.zodiac.y2028) + '</p></div><div class="wheel-wrap"><b class="viz-t wheel-cap">' + esc(T.sections.wheelTitle) + '</b><p class="viz-sub">' + esc(T.sections.wheelSub) + '</p>' + Dg.wheel(cp, T, LANG) + '</div></div></section>';

    /* 5) 관련 책 / 놀이터 */
    html += '<section class="sec" id="sec-related">';
    html += '<h2 class="sec__h"><span class="dot"></span>' + esc(T.sections.relatedTitle) + '</h2>';
    html += '<p class="sec__lead">' + esc(T.sections.relatedSub) + '</p>';
    html += '<div class="rel-grid">';
    r.related.forEach(function (x) {
      html += '<a class="rel-card" href="' + esc(x.url) + '"' + (new URL(x.url||'/',location.href).origin===location.origin?'':' target="_blank"') + ' rel="noopener"><span class="rel-card__tag">' + esc(T.domains[r.topDomain].icon + ' ' + T.domains[r.topDomain].short) + '</span><b>' + esc(x.title) + '</b><span class="rel-card__go">→</span></a>';
    });
    var EU = (LANG === 'de' || LANG === 'fr' || LANG === 'es');
    var SL = EU ? 'en' : LANG;  /* de/fr/es: bookstore & guides exist in en only for now — no 404 */
    var PLAY_HOME = EU ? ('https://korenart.kr/play/' + LANG + '/') : 'https://korenart.kr/play/';
    html += '<a class="rel-card rel-card--shop" href="https://korenart.kr/store/' + SL + '/" rel="noopener"><span class="rel-card__tag">📚 ' + esc(T.related.storeName) + '</span><b>' + esc(T.related.storeDesc) + '</b><span class="rel-card__go">→</span></a>';
    html += '<a class="rel-card rel-card--shop" href="https://korenart.kr/store/guides/' + SL + '/" rel="noopener"><span class="rel-card__tag">📖 ' + esc(T.related.guidesName) + '</span><b>' + esc(T.related.guidesDesc) + '</b><span class="rel-card__go">' + esc(T.related.guidesGo || 'guides →') + '</span></a>';
    html += '<a class="rel-card rel-card--play" href="' + PLAY_HOME + '" rel="noopener"><span class="rel-card__tag">🎮 ' + esc(T.related.playName) + '</span><b>' + esc(T.related.playDesc) + '</b><span class="rel-card__go">→</span></a>';
    html += '</div>';
    html += '</section>';
    /* 5-2) 주황 광고·추천 박스 + 1-2-3순위 로테이션 거미줄 (brain·benefit·tarot와 동일 장치) */
    /* 규칙 ㉗ — 3장짜리 거미줄 광고 박스 제거 (1칸 순환 공용 카드로 통일) */
    /* 5-3) 2026-12-23 ui5 — 사주 리뷰(ko/ja/zh): 해외 4개국(en/de/fr/es)과 같은 실제 D1 리뷰 위젯 (slug=fortune-{lang}) */
    var RV = T.reviews || {};
    html += '<section class="sec revbox" id="reviews" data-slug="fortune-' + esc(LANG) + '" aria-label="' + esc(RV.title || '') + '">' +
      '<h2 class="sec__h"><span class="dot"></span>' + esc(RV.title || '') + '</h2>' +
      '<p class="sec__lead small">' + esc(RV.sub || '') + '</p>' +
      '<div class="rev-sum" data-rev-sum="1">' + esc(RV.loading || '') + '</div>' +
      '<div class="rev-list" data-rev-list="1"></div>' +
      '<div class="rev-form" data-rev-form="1">' +
      '<div class="rev-stars" role="group" aria-label="' + esc(RV.title || '') + '">' +
      [1, 2, 3, 4, 5].map(function (n) { return '<button type="button" class="revstar" data-star="' + n + '" aria-label="' + esc(String(RV.starAria || '{n}').replace('{n}', n)) + '">★</button>'; }).join('') +
      '</div>' +
      '<div class="rev-row"><input type="text" class="rev-input" maxlength="200" placeholder="' + esc(RV.ph || '') + '" aria-label="' + esc(RV.inputAria || '') + '"></div>' +
      '<div class="rev-row rev-row--nick"><input type="text" class="rev-input rev-nick" maxlength="24" autocomplete="nickname" placeholder="' + esc(RV.nickPh || '') + '" aria-label="' + esc(RV.nickPh || '') + '"></div>' +
      '<div class="rev-row rev-row--send"><button type="button" class="btn rev-send" data-rev-send="1">' + esc(RV.send || '') + '</button></div>' +
      '<p class="rev-msg" data-rev-msg="1" aria-live="polite"></p></div>' +
      '<button type="button" class="rev-more btn btn--ghost" data-rev-more="1" hidden>' + esc(RV.more || '') + '</button>' +
      '</section>';
    /* 6) 기준 · 고지 */
    html += '<section class="sec sec--method" id="sec-method"><h2 class="sec__h"><span class="dot"></span>' + esc(T.sections.methodTitle) + '</h2><p class="method-body">' + esc(T.sections.methodBody) + '</p><p class="disclaimer">' + esc(T.sections.disclaimer) + '</p></section>';

    /* 7) 제휴 파트너 섹션 — 결과 맨 하단 (승인된 파트너가 있을 때만) */
    /* 규칙 ㉗ — #sec-partner 대형 제휴 섹션 제거 (순환 카드의 '제휴' 칸이 대신한다) */

    html += '<div class="report-foot"><button type="button" class="btn btn--ghost" id="btn-again">' + esc(uiGet('runAgain')) + '</button></div>';

    root.innerHTML = html;
    state.counselorOffset = 0;
    var pSlot = $('#partner-counselor-slot');
    if (pSlot && r.affiliate) mountCounselorPanel(pSlot, r.affiliate);
    bindReportEvents(r);
    mountReviews(root);
    renderAds();
    /* 2026-12-24 — AI 정밀 인생 상담 문맥 맞춤 카드 (무료: 섹션 사이 3장 + 끝 1장 · 구독자/광고없음: 끝 1장만) */
    try {
      if (false && g.ConsultPromo && g.ConsultPromo.mount) {
        var _ct = (r.topDomain === 'love' || r.topDomain === 'marriage') ? 'love' : (r.topDomain === 'wealth' || r.topDomain === 'business') ? 'money' : (r.topDomain === 'career' || r.topDomain === 'study') ? 'career' : 'general';
        g.ConsultPromo.mount(root, { topic: _ct });
      }
    } catch (eCP) {}
      try {
        if (g.KPG5 && g.KPG5.mountShare) {
          var _wr = r.today || {};
          g.KPG5.mountShare(root, {
            kind: 'fortune',
            score: _wr.overallScore,
            tier: (T && T.tierNames) ? T.tierNames[_wr.overallTier] : '',
            hint: (T && T.tierHints) ? T.tierHints[_wr.overallTier] : ''
          });
        }
      } catch (eS5) {}
  }

  /* ---------- Reviews (real D1 only, zero fake numbers) — 2026-12-23 ui5: ko/ja/zh 사주에도 동일 위젯 ---------- */
  var RV_API = (g.KORENART_REVIEWS_API_BASE || 'https://korenart-reviews-api.korenart2030.workers.dev/api').replace(/\/+$/, '');

  /* 2026-12-24 — 운영팀(공식) 답글 · 작성자 이어 답글 (7개국) */
  var RVR = {
    ko: { btnAdmin: '운영팀 답변 달기', btnAuthor: '이어서 답글 달기', authorTag: '작성자', official: '운영팀 (공식)', ph: '답글 내용을 입력하세요', send: '답글 등록', sending: '등록 중…', cancel: '취소', thanks: '답글이 등록되었습니다.', err: '답글을 등록하지 못했습니다.', errAuth: '권한이 없습니다. 로그인 상태를 확인해 주세요.', short: '2자 이상 입력해 주세요.' },
    en: { btnAdmin: 'Reply as Support Team', btnAuthor: 'Add a follow-up reply', authorTag: 'Author', official: 'Support Team (Official)', ph: 'Write your reply', send: 'Post reply', sending: 'Posting…', cancel: 'Cancel', thanks: 'Your reply has been posted.', err: 'Could not post the reply.', errAuth: 'Not permitted. Please check that you are signed in.', short: 'Please write at least 2 characters.' },
    ja: { btnAdmin: '運営チームとして返信', btnAuthor: '続けて返信する', authorTag: '投稿者', official: '運営チーム（公式）', ph: '返信内容を入力してください', send: '返信を投稿', sending: '投稿中…', cancel: 'キャンセル', thanks: '返信を投稿しました。', err: '返信を投稿できませんでした。', errAuth: '権限がありません。ログイン状態をご確認ください。', short: '2文字以上で入力してください。' },
    zh: { btnAdmin: '以營運團隊身分回覆', btnAuthor: '追加後續回覆', authorTag: '原作者', official: '營運團隊（官方）', ph: '請輸入回覆內容', send: '送出回覆', sending: '送出中…', cancel: '取消', thanks: '回覆已送出。', err: '回覆送出失敗。', errAuth: '沒有權限，請確認登入狀態。', short: '請至少輸入 2 個字。' },
    de: { btnAdmin: 'Als Support-Team antworten', btnAuthor: 'Nachtrag schreiben', authorTag: 'Verfasser', official: 'Support-Team (Offiziell)', ph: 'Antwort eingeben', send: 'Antwort senden', sending: 'Wird gesendet…', cancel: 'Abbrechen', thanks: 'Antwort wurde gesendet.', err: 'Antwort konnte nicht gesendet werden.', errAuth: 'Keine Berechtigung. Bitte Anmeldestatus prüfen.', short: 'Bitte mindestens 2 Zeichen eingeben.' },
    fr: { btnAdmin: 'Répondre au nom de l’équipe', btnAuthor: 'Ajouter une réponse', authorTag: 'Auteur', official: 'Équipe officielle', ph: 'Écrivez votre réponse', send: 'Publier la réponse', sending: 'Envoi…', cancel: 'Annuler', thanks: 'Votre réponse a été publiée.', err: 'La réponse n’a pas pu être publiée.', errAuth: 'Action non autorisée. Vérifiez votre connexion.', short: 'Veuillez écrire au moins 2 caractères.' },
    es: { btnAdmin: 'Responder como equipo', btnAuthor: 'Añadir una respuesta', authorTag: 'Autor', official: 'Equipo oficial', ph: 'Escriba su respuesta', send: 'Publicar respuesta', sending: 'Enviando…', cancel: 'Cancelar', thanks: 'Su respuesta se ha publicado.', err: 'No se pudo publicar la respuesta.', errAuth: 'Sin permiso. Compruebe su sesión.', short: 'Escriba al menos 2 caracteres.' }
  };
  var __rvAdmin = { checked: false, on: false, tok: '' };
  function __memberTok() { try { return localStorage.getItem('korenart_member_token_v1') || ''; } catch (e) { return ''; } }
  function __adminTok() { try { return localStorage.getItem('korenart_admin_token_v1') || ''; } catch (e) { return ''; } }

  function fmtRevDate(iso) {
    try {
      var d = new Date(iso); if (isNaN(d.getTime())) return '';
      if (g.Intl && Intl.DateTimeFormat) return new Intl.DateTimeFormat(T.dateLocale || LANG, { year: 'numeric', month: 'short', day: 'numeric' }).format(d);
    } catch (e) {}
    return '';
  }
  function mountReviews(root) {
    var box = $('.revbox', root); if (!box) return;
    var slug = box.getAttribute('data-slug');
    var RV = T.reviews || {};
    var sumEl = $('[data-rev-sum]', box), listEl = $('[data-rev-list]', box), msgEl = $('[data-rev-msg]', box);
    var moreBtn = $('[data-rev-more]', box), sendBtn = $('[data-rev-send]', box), input = $('.rev-input:not(.rev-nick)', box), nickInp = $('.rev-nick', box);
    var state = { rating: 0, offset: 0, list: [], total: 0, avg: 0, hasMore: false, sending: false };
    function paintStars() { $$('.revstar', box).forEach(function (b) { b.classList.toggle('is-on', parseInt(b.getAttribute('data-star'), 10) <= state.rating); }); }
    $$('.revstar', box).forEach(function (b) {
      b.addEventListener('click', function () { state.rating = parseInt(b.getAttribute('data-star'), 10); paintStars(); });
    });
    function paintSum() {
      if (state.total > 0) sumEl.textContent = String(RV.summary || '{avg} / 5 · {n}').replace('{avg}', (state.avg || 0).toFixed(1)).replace('{n}', state.total);
      else sumEl.textContent = RV.empty || '';
    }
    function __rvReplyHtml(rp) {
      var isAuthor = String(rp.author_type || 'admin') === 'author';
      var D = RVR[LANG] || RVR.ko;
      var dt = rp.created_at ? fmtRevDate(rp.created_at) : '';
      return '<li class="rev-reply' + (isAuthor ? ' rev-reply--author' : ' rev-reply--admin') + '" data-rev-reply-id="' + esc(rp.id) + '">' +
        '<div class="rev-reply__head"><span class="rev-reply__badge">' + esc(rp.author_name || (isAuthor ? '' : D.official)) + '</span>' +
        (isAuthor ? '<span class="rev-reply__tag">' + esc(D.authorTag) + '</span>' : '') +
        (dt ? '<time class="rev-reply__date">' + esc(dt) + '</time>' : '') + '</div>' +
        '<p class="rev-reply__txt">' + esc(rp.body || '') + '</p></li>';
    }
    function paintList() {
      if (!state.list.length) { listEl.innerHTML = ''; return; }
      var D = RVR[LANG] || RVR.ko;
      listEl.innerHTML = state.list.map(function (r) {
        var stars = ''; for (var i = 0; i < 5; i++) stars += i < (r.rating || 0) ? '★' : '☆';
        var dt = r.created_at ? fmtRevDate(r.created_at) : '';
        var reps = r.replies || [];
        var canAuthor = Number(r.mine) === 1;
        var h = '<div class="rev-item" data-rev-id="' + esc(r.id) + '"><div class="rev-item__top"><b class="rev-item__stars" aria-label="' + (r.rating || 0) + '/5">' + stars + '</b>' +
          '<span class="rev-item__meta">' + esc(r.nickname || '') + (dt ? ' · ' + esc(dt) : '') + '</span></div>' +
          (r.comment ? '<p class="rev-item__txt">' + esc(r.comment) + '</p>' : '');
        if (reps.length) h += '<ul class="rev-replies">' + reps.map(__rvReplyHtml).join('') + '</ul>';
        if (__rvAdmin.on || canAuthor) {
          h += '<div class="rev-reply-actions">' +
            (__rvAdmin.on ? '<button type="button" class="rev-replybtn rev-replybtn--admin" data-rev-reply-admin="' + esc(r.id) + '">✎ ' + esc(D.btnAdmin) + '</button>' : '') +
            (canAuthor ? '<button type="button" class="rev-replybtn" data-rev-reply-author="' + esc(r.id) + '">↩ ' + esc(D.btnAuthor) + '</button>' : '') +
            '</div>' +
            '<div class="rev-replyform" data-rev-replyform="' + esc(r.id) + '" data-mode="' + (__rvAdmin.on ? 'admin' : 'author') + '" hidden>' +
            '<textarea class="rev-replytext" rows="2" maxlength="1500" placeholder="' + esc(D.ph) + '"></textarea>' +
            '<div class="rev-replyrow"><button type="button" class="rev-replysend" data-rev-replysend="' + esc(r.id) + '">' + esc(D.send) + '</button>' +
            '<button type="button" class="rev-replycancel" data-rev-replycancel="1">' + esc(D.cancel) + '</button></div>' +
            '<p class="rev-replymsg" role="status"></p></div>';
        }
        h += '</div>';
        return h;
      }).join('');
    }
    function load(reset) {
      if (reset) { state.offset = 0; state.list = []; }
      var __lh = { Accept: 'application/json' }; var __mt = __memberTok(); if (__mt) __lh['Authorization'] = 'Bearer ' + __mt;
      fetch(RV_API + '/reviews?slug=' + encodeURIComponent(slug) + '&limit=3&offset=' + state.offset + '&lang=' + encodeURIComponent(LANG) + '&_t=' + Date.now(), { method: 'GET', cache: 'no-store', headers: __lh })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (!j || j.ok !== true) throw new Error('bad');
          var rows = j.reviews || [];
          state.list = reset ? rows.slice() : state.list.concat(rows);
          state.offset = state.list.length;
          state.total = Number(j.review_count) || 0;
          state.avg = Number(j.average_rating) || 0;
          state.hasMore = !!j.has_more || state.list.length < state.total;
          paintSum(); paintList();
          moreBtn.hidden = !state.hasMore;
        })
        .catch(function () { sumEl.textContent = ''; moreBtn.hidden = true; });
    }
    moreBtn.addEventListener('click', function () { load(false); });
    sendBtn.addEventListener('click', function () {
      if (state.sending) return;
      var comment = (input.value || '').trim();
      if (!state.rating) { msgEl.textContent = RV.pick || ''; return; }
      if (!comment) { input.focus(); return; }
      state.sending = true; sendBtn.disabled = true;
      fetch(RV_API + '/reviews', {
        method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ slug: slug, lang: LANG, rating: state.rating, nickname: (function(){ var v = String((nickInp && nickInp.value) || '').trim(); return v || (RV && RV.anon) || ''; })(), comment: comment })
      }).then(function (r) { return r.json().then(function (j) { return { st: r.status, j: j }; }); })
        .then(function (res) {
          if (res.j && res.j.ok) {
            var rv = res.j.review || { rating: state.rating, comment: comment, created_at: new Date().toISOString(), nickname: '' };
            state.list.unshift(rv); state.offset = state.list.length;
            if (res.j.summary) { state.total = Number(res.j.summary.review_count) || state.total + 1; state.avg = Number(res.j.summary.average_rating) || state.avg; }
            else { state.total += 1; }
            paintSum(); paintList();
            input.value = ''; state.rating = 0; paintStars();
            msgEl.textContent = RV.thanks || '';
          } else {
            msgEl.textContent = (res.st === 429) ? (RV.rate || '') : (RV.err || '');
          }
        })
        .catch(function () { msgEl.textContent = RV.err || ''; })
        .then(function () { state.sending = false; sendBtn.disabled = false; });
    });
    load(true);

    /* ── 2026-12-24 답글 스레드: 운영팀(공식) + 작성자 이어 답글 ── */
    function __sendReply(id, form) {
      if (!form) return;
      var D = RVR[LANG] || RVR.ko;
      var ta = form.querySelector('.rev-replytext'), msg = form.querySelector('.rev-replymsg'), btn = form.querySelector('.rev-replysend');
      var mode = form.getAttribute('data-mode') === 'author' ? 'author' : 'admin';
      var text = String((ta && ta.value) || '').trim();
      msg.className = 'rev-replymsg';
      if (text.length < 2) { msg.textContent = D.short; if (ta) { try { ta.focus(); } catch (e) {} } return; }
      btn.disabled = true; btn.textContent = D.sending;
      var hdrs = { 'Content-Type': 'text/plain;charset=utf-8' };
      if (mode === 'admin') hdrs['Authorization'] = 'Bearer ' + __rvAdmin.tok;
      else { var mt = __memberTok(); if (mt) hdrs['Authorization'] = 'Bearer ' + mt; }
      var path = (mode === 'admin') ? ('/admin/reviews/' + id + '/reply') : ('/reviews/' + id + '/author-reply');
      fetch(RV_API + path, { method: 'POST', headers: hdrs, body: JSON.stringify({ text: text }) })
        .then(function (r) { return r.json().catch(function () { return null; }).then(function (j) { return { st: r.status, j: j }; }); })
        .then(function (res) {
          btn.disabled = false; btn.textContent = D.send;
          if (res.j && res.j.ok && res.j.reply) { msg.className = 'rev-replymsg is-ok'; msg.textContent = D.thanks; load(true); }
          else { msg.className = 'rev-replymsg is-error'; msg.textContent = (res.st === 401 || res.st === 403) ? D.errAuth : D.err; }
        })
        .catch(function () { btn.disabled = false; btn.textContent = D.send; msg.className = 'rev-replymsg is-error'; msg.textContent = D.err; });
    }
    box.addEventListener('click', function (ev) {
      var t = ev.target; if (!t || !t.closest) return;
      var ab = t.closest('[data-rev-reply-admin]');
      if (ab) { var f = box.querySelector('[data-rev-replyform="' + ab.getAttribute('data-rev-reply-admin') + '"]'); if (f) { f.setAttribute('data-mode', 'admin'); f.hidden = !f.hidden; } return; }
      var au = t.closest('[data-rev-reply-author]');
      if (au) { var f2 = box.querySelector('[data-rev-replyform="' + au.getAttribute('data-rev-reply-author') + '"]'); if (f2) { f2.setAttribute('data-mode', 'author'); f2.hidden = !f2.hidden; } return; }
      var sb = t.closest('[data-rev-replysend]');
      if (sb) { var id = sb.getAttribute('data-rev-replysend'); __sendReply(id, box.querySelector('[data-rev-replyform="' + id + '"]')); return; }
      var cb = t.closest('[data-rev-replycancel]');
      if (cb) { var fc = cb.closest('[data-rev-replyform]'); if (fc) fc.hidden = true; return; }
    });
    (function () {
      if (__rvAdmin.checked) { if (__rvAdmin.on) paintList(); return; }
      __rvAdmin.checked = true;
      var tk = __adminTok(); if (!tk) return;
      fetch(RV_API + '/admin/me', { method: 'GET', headers: { 'Authorization': 'Bearer ' + tk, 'Accept': 'application/json' }, cache: 'no-store' })
        .then(function (r) { return r.json().catch(function () { return null; }); })
        .then(function (j) { if (j && j.ok) { __rvAdmin.on = true; __rvAdmin.tok = tk; if (state.list.length) paintList(); } })
        .catch(function () {});
    })();
  }
  function yongCard(label, name, hint, hex, kind) {
    return '<div class="ycard ycard--' + kind + '"><span class="ycard__k">' + esc(label) + '</span><span class="ycard__sw" style="background:' + esc(hex) + '"></span><b class="ycard__n">' + esc(name) + '</b><small class="ycard__h">' + esc(hint) + '</small></div>';
  }

  /* ============ 직설 주의점 (냉정하게 짚는 약점·흔들리는 시기) ============ */
  function renderBluntSection(b) {
    if (!b || !b.items || !b.items.length) return '';
    var h = '';
    h += '<section class="sec blunt-sec" id="sec-blunt" data-blunt="1">';
    h += '<h2 class="sec__h"><span class="dot dot--warn"></span>' + esc(b.title) + '</h2>';
    h += '<p class="sec__lead">' + esc(b.sub) + '</p>';
    h += '<ul class="blunt-list">';
    b.items.forEach(function (it) {
      h += '<li class="blunt-item" data-bkey="' + esc(it.key) + '"><span class="blunt-item__ico" aria-hidden="true">' + esc(it.icon || '⚠') + '</span><div class="blunt-item__body"><span class="blunt-item__tag">' + esc(it.tag) + '</span><b class="blunt-item__t">' + esc(it.title) + '</b><p>' + esc(it.body) + '</p></div></li>';
    });
    h += '</ul>';
    h += '<p class="blunt-nudge">' + esc(b.consult) + '</p>';
    h += '</section>';
    return h;
  }
  function renderBluntBox(boxTitle, list) {
    if (!list || !list.length) return '';
    var h = '<div class="blunt-box"><b class="blunt-box__t"><span aria-hidden="true">⚠</span> ' + esc(boxTitle) + '</b><ul>';
    list.forEach(function (x) { h += '<li data-bkey="' + esc(x.key) + '">' + esc(x.text) + '</li>'; });
    h += '</ul></div>';
    return h;
  }

  /* ============ 상담사 카드 그리드 + 새로고침/페이지네이션 (해외 제휴 실제 프로필 전용) ============
     · 모바일 2열×4줄(8명), PC 4열×2줄(8명) — CSS .counselor-grid
     · 모든 카드 CTA · 전체보기 버튼은 제휴 공식 트래킹 링크(c.ctaUrl / aff.counselorsUrl / aff.url)만 사용 */
  function counselorCardHtml(aff, c) {
    var cta = c.ctaUrl || aff.url;
    return '<article class="counselor-card" data-cid="' + esc(c.id || c.name) + '">' +
      '<div class="counselor-photo"><img src="' + esc(c.photo) + '" alt="' + esc(c.name) + '" loading="lazy" width="160" height="160"></div>' +
      '<div class="counselor-info"><b class="counselor-name">' + esc(c.name) + '</b>' + (c.rating ? '<span class="counselor-rating">★ ' + esc(c.rating) + '</span>' : '') +
      '<div class="counselor-spec">' + (c.specialties || []).map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</div>' +
      (c.note ? '<p class="counselor-note">' + esc(c.note) + '</p>' : '') +
      '<a class="btn btn--gold counselor-cta" href="' + esc(cta) + '" target="_blank" rel="sponsored nofollow noopener">' + esc(c.ctaLabel || aff.counselorCta || (T.partnerUi && T.partnerUi.ctaDefault) || aff.cta) + '</a>' +
      '</div></article>';
  }
  function counselorPageSlice(aff, offset) {
    var cs = aff.counselors || [], n = cs.length, size = 8, out = [];
    if (!n) return out;
    var count = n > size ? size : n;
    for (var i = 0; i < count; i++) out.push(cs[(offset + i) % n]);
    return out;
  }
  function mountCounselorPanel(host, aff) {
    if (!host || !aff || !aff.counselors || !aff.counselors.length) return null;
    var PU = T.partnerUi || {};
    var size = 8, n = aff.counselors.length;
    var pageSize = Math.min(size, n);
    if (n > size ? state.counselorOffset >= n : state.counselorOffset >= n) state.counselorOffset = 0;
    function paint() {
      var list = counselorPageSlice(aff, state.counselorOffset);
      var grid = $('.counselor-grid', host);
      if (grid) grid.innerHTML = list.map(function (c) { return counselorCardHtml(aff, c); }).join('');
      var cnt = $('.counselor-count', host);
      if (cnt) cnt.textContent = (PU.count || '').replace('{n}', String(n)).replace('{a}', '1').replace('{b}', String(pageSize));
    }
    host.innerHTML = '';
    var wrap = el('div', 'counselor-panel');
    wrap.id = 'counselor-panel';
    wrap.setAttribute('data-total', String(n));
    wrap.setAttribute('data-page-size', String(size));
    wrap.setAttribute('data-paint', '0');
    wrap.innerHTML = '<div class="counselor-head"><b class="counselor-title">' + esc(PU.title || '') + '</b><span class="counselor-count"></span></div>' +
      '<div class="counselor-grid" id="counselor-grid" data-cols-mobile="2" data-cols-pc="4"></div>' +
      '<div class="counselor-actions">' +
      '<button type="button" class="btn btn--ghost" id="counselor-more">' + esc(PU.more || '') + '</button>' +
      '<a class="btn btn--gold" id="counselor-all" href="' + esc(aff.counselorsUrl || aff.url) + '" target="_blank" rel="sponsored nofollow noopener">' + esc(PU.all || '') + '</a>' +
      '</div>';
    host.appendChild(wrap);
    paint();
    var more = $('#counselor-more', host);
    if (more) more.addEventListener('click', function () {
      if (n > size) state.counselorOffset = (state.counselorOffset + size) % n;
      else state.counselorOffset = (state.counselorOffset + 1) % n;
      paint();
      wrap.setAttribute('data-paint', String((parseInt(wrap.getAttribute('data-paint') || '0', 10) + 1)));
    });
    return wrap;
  }

  /* 제휴 파트너 카드 섹션 — 승인된 파트너의 실제 서비스만 표시(가짜 인물·AI 얼굴·임의 이름 금지) */
  function renderPartner(aff) {
    var h = '';
    h += '<section class="sec partner-sec" id="sec-partner" data-partner="' + esc(aff.id) + '">';
    h += '<div class="partner-head"><span class="partner-tag">' + esc(aff.tag) + '</span><h2 class="sec__h"><span class="dot"></span>' + esc(aff.headline) + '</h2><p class="sec__lead">' + esc(aff.intro) + '</p></div>';
    h += '<div class="partner-card" id="aff-card">';
    h += '<div class="partner-id"><span class="partner-mark" aria-hidden="true">命</span><div class="partner-id__t"><b class="partner-name">' + esc(aff.name) + '</b><span class="partner-latin">' + esc(aff.latin) + '</span>' + (aff.operator ? '<span class="partner-op">' + esc(aff.operator) + '</span>' : '') + '</div></div>';
    if (aff.trustLine) h += '<p class="partner-trust"><span aria-hidden="true">✓</span> ' + esc(aff.trustLine) + '</p>';
    if (aff.services && aff.services.length) {
      h += '<div class="p-services" id="aff-services">';
      aff.services.forEach(function (s) {
        h += '<div class="p-svc"><span class="p-svc__ico" aria-hidden="true">' + esc(s.icon || '✨') + '</span><div class="p-svc__body"><div class="p-svc__t"><b>' + esc(s.title) + '</b>' + (s.badge ? '<span class="p-svc__badge">' + esc(s.badge) + '</span>' : '') + '</div><p class="p-svc__d">' + esc(s.desc) + '</p></div></div>';
      });
      h += '</div>';
    }
    /* 상담사 카드 그리드 — 승인된 해외 제휴사의 "실제" 프로필이 있을 때만 마운트(없으면 빈 슬롯 안 그림) */
    if (aff.counselors && aff.counselors.length) {
      h += '<div class="partner-counselor-slot" id="partner-counselor-slot"></div>';
    }
/* WAVE3-CONSULT-AFFLINK (#68466) */
    var affLinkAttr = aff.internal ? ' target="_blank" rel="noopener"' : ' target="_blank" rel="sponsored nofollow noopener"';
    h += '<a class="btn btn--gold aff-card__cta" id="aff-cta" href="' + esc(aff.url) + '"' + affLinkAttr + '>' + esc(aff.cta) + '</a>';
    if (aff.priceNote) h += '<p class="aff-price">' + esc(aff.priceNote) + '</p>';
    h += '<p class="aff-disclosure">' + esc(aff.disclosure) + '</p>';
    h += '</div></section>';
    return h;
  }

  function renderPeriodPanel(key, p, r, idx) {
    var h = '';
    h += '<section class="sec ppanel" id="panel-' + key + '" data-period="' + key + '">';
    h += '<span class="panel-idx" aria-hidden="true">' + esc(String(idx || '')) + '</span>';
    /* 헤더 */
    h += '<div class="phead"><div class="phead__l"><span class="phead__k">' + esc(T.periods[key].name) + '</span>';
    if (key === 'today') h += '<b class="phead__pillar">' + esc(p.dateStr + ' · ' + p.pillarGz + T.labels.dayWord) + '</b>';
    else if (key === 'life') h += '<b class="phead__pillar">' + esc(r.chartPart.pillars[2].main + ' ' + T.labels.dayPillarWord + ' · ' + r.chartPart.dayPillar60.title) + '</b>';
    else h += '<b class="phead__pillar">' + esc(p.pillarGz + T.labels.yearGzWord + ' (' + p.pillarHanja + ')') + '</b>';
    if (p.note) h += '<p class="phead__note">' + esc(p.note) + '</p>';
    if (key === 'today' && r.chart.termDay) h += '<p class="phead__note">' + esc(T.termDayNote) + '</p>';
    h += '</div><div class="phead__score"><span class="pscore">' + p.overallScore + '</span><span class="phead__tier t' + p.overallTier + '">' + esc(T.tierNames[p.overallTier]) + '</span><small>' + esc(T.sections.overallLabel || '') + '</small></div></div>';

    /* 직설 — 이 기간에 조심할 점 */
    h += renderBluntBox((T.blunt && T.blunt.boxTitle) || '', p.blunt);

    /* 8대 분야 점수 스코어보드 */
    h += '<div class="scoreboard" data-scoreboard="' + key + '"><b class="sb-title">' + esc(T.sections.scoreboardTitle) + '</b>';
    p.domains.forEach(function (d, idx) {
      var w = Math.max(0, Math.min(100, d.score));
      h += '<div class="sb-row' + (idx === 0 && r.interests.length ? ' is-first' : '') + '" data-domain="' + d.key + '" data-score="' + d.score + '"><span class="sb-ic" aria-hidden="true">' + d.icon + '</span><span class="sb-nm">' + esc(d.short) + '</span><span class="sb-track"><i class="sb-fill t' + d.tier + '" style="width:' + w + '%"></i></span><b class="sb-num">' + d.score + '</b></div>';
    });
    h += '</div>';

    /* 기간별 특화 도식 */
    if (key === 'today') {
      h += '<div class="today-grid">';
      h += '<div class="viz-card" id="compass-card"><b class="viz-t">' + esc(T.sections.compassTitle) + '</b>' + Dg.compass(p.yongEl, T, LANG) + '</div>';
      h += '<div class="viz-card viz-card--clock" id="clock-card"><b class="viz-t">' + esc(T.sections.luckyHoursTitle) + '</b>' + Dg.clock(p, T, LANG) + '<p class="viz-sub">' + esc(r.chartPart.isFour ? T.lucky.fourHourNote : T.lucky.threeHourNote) + '</p></div>';
      h += '</div>';
      h += '<div class="lucky-row">';
      h += '<div class="lucky-box"><span class="lucky-k">' + esc(T.lucky.luckyHours) + '</span><b>' + p.topHours.map(function (x) { return esc(x.label) + ' (' + esc(x.range) + ')'; }).join(' · ') + '</b></div>';
      h += '<div class="lucky-box lucky-box--bad"><span class="lucky-k">' + esc(T.lucky.careHours) + '</span><b>' + esc(p.lowHour.label) + ' (' + esc(p.lowHour.range) + ')</b></div>';
      h += '</div>';
      /* 조심할 날 */
      h += '<div class="avoid-box"><b class="avoid-t">' + esc(T.sections.avoidTitle) + '</b>';
      if (!p.avoid.length) h += '<p class="avoid-none">' + esc(T.lucky.avoidNone) + '</p>';
      else {
        h += '<ul class="avoid-list">';
        p.avoid.forEach(function (a) {
          var avoidTail = (T.labels.avoidDaySuffix !== undefined) ? T.labels.avoidDaySuffix : '일';
          h += '<li class="avoid-it avoid-it--' + a.kind + '"><b>' + esc(a.dateStr) + ' (' + esc(a.weekday) + ') ' + esc(a.gz) + esc(avoidTail) + '</b><span>' + esc(a.kind === 'clash' ? T.lucky.avoidWhyClash : T.lucky.avoidWhyWeak) + '</span></li>';
        });
        h += '</ul>';
      }
      h += '</div>';
    } else if (key === 'y2027' || key === 'y2028') {
      h += '<div class="viz-card viz-card--month"><b class="viz-t">' + esc(B.fill(T.sections.monthsTitle, { year: p.year })) + '</b><p class="viz-sub">' + esc(T.sections.monthsSub) + '</p>' + Dg.monthly(p, T, LANG) + '';
      h += '<div class="month-chips"><span class="mchip mchip--best">' + esc(T.annual.bestMonths) + ': ' + esc(p.bestMonths.map(function (m) { return m.label; }).join(' · ')) + '</span><span class="mchip mchip--care">' + esc(T.annual.careMonths) + ': ' + esc(p.careMonths.map(function (m) { return m.label; }).join(' · ')) + '</span></div>';
      if (p.curMonth) h += '<p class="cur-month">' + esc(p.curMonth.label + ' (' + p.curMonth.gz + ') — ' + p.curMonth.score + T.tierSeparator + T.tierNames[p.curMonth.tier]) + '</p>';
      h += '<p class="viz-sub">' + esc(T.annual.monthNote) + '</p></div>';
    } else if (key === 'life') {
      h += '<div class="viz-card viz-card--dae"><b class="viz-t">' + esc(T.sections.daewoonTitle) + '</b><p class="viz-sub">' + esc(T.sections.daewoonSub) + '</p>' + Dg.daewoon(p, T, LANG) + '';
      h += '<p class="viz-sub">' + esc(T.life.daewoonNote) + '</p></div>';
      h += '<div class="chapter-grid">';
      ['early', 'mid', 'prime', 'late'].forEach(function (k) {
        var c = p.chapters[k];
        h += '<div class="chapter chapter--t' + c.tier + '" data-chapter="' + k + '" data-avg="' + c.avg + '"><span class="chapter__k">' + esc(c.name) + '</span><b class="chapter__avg">' + c.avg + '</b><p>' + esc(c.line) + '</p></div>';
      });
      h += '</div>';
      h += '<div class="child-box' + (p.child.locked ? ' is-locked' : '') + '" id="child-box" data-locked="' + (p.child.locked ? '1' : '0') + '"><b class="child-t">' + esc(T.sections.childTitle) + '</b>';
      if (p.child.locked) {
        h += '<p>' + esc(p.child.why) + '</p><p class="locked-desc">' + esc(T.sections.lockedDesc) + '</p><button type="button" class="btn btn--gold btn-lock" id="btn-lock">' + esc(T.sections.btnLock) + '</button>';
      } else {
        h += '<p>' + esc(p.child.why) + '</p><ul class="child-details">' + p.child.details.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
      }
      h += '</div>';
      h += '<div class="daewoon-list">';
      p.daewoonItems.forEach(function (it) {
        h += '<div class="dw-item" data-n="' + it.n + '" data-score="' + it.score + '" data-gz="' + esc(it.gz) + '"><b class="dw-item__age">' + it.startAgeR + '–' + it.endAgeR + '</b><span class="dw-item__gz el-bg-' + E.GAN_ELEM[it.stem] + '">' + esc(it.gz) + '</span><span class="dw-item__s">' + esc(it.sipsongName + ' · ' + it.stageName) + '</span><b class="dw-item__sc">' + it.score + '</b></div>';
      });
      h += '</div>';
    }

    /* 분야 카드 8개 — 2026-12-23 §7: 상세 카드(dcard)는 평생운(life) 1곳에만, 나머지 기간은 한 줄 요약(dline) 8개 */
    if (key === 'life') {
      h += '<div class="domain-cards" data-cards="' + key + '">';
      p.domains.forEach(function (d, idx) {
        var focus = r.interests.length && idx === 0;
        h += '<article class="dcard t' + d.tier + (focus ? ' is-focus' : '') + '" data-domain="' + d.key + '" data-score="' + d.score + '" data-tier="' + d.tier + '" data-rank="' + (idx + 1) + '">';
        h += '<header class="dcard__h"><span class="dcard__ico" aria-hidden="true">' + d.icon + '</span><div class="dcard__t"><b>' + esc(d.name) + '</b>' + (focus ? '<span class="focus-tag">' + esc(T.sections.focusTag || '') + '</span>' : '') + '<small>' + esc(d.q || d.tierHint) + '</small></div><span class="dcard__score"><b>' + d.score + '</b><small>' + esc(d.tierName) + '</small></span></header>';
        h += '<p class="dcard__one">' + esc(d.oneLine) + '</p>';
        h += '<p class="dcard__why">' + esc(d.why) + '</p>';
        h += '<ul class="dcard__tips">' + d.tips.map(function (tp) { return '<li>' + esc(tp) + '</li>'; }).join('') + '</ul>';
        h += '<div class="dcard__foot"><div class="badges"><span class="badge"><i class="badge__dot" style="background:' + esc(d.badges.colorHex) + '"></i>' + esc(T.lucky.color) + ' ' + esc(d.badges.color) + '</span><span class="badge">' + esc(T.lucky.number) + ' ' + esc(d.badges.number) + '</span><span class="badge">' + esc(T.lucky.direction) + ' ' + esc(d.badges.direction) + '</span></div><span class="dcard__caution">⚠ ' + esc(d.caution) + '</span></div>';
        h += '</article>';
      });
      h += '</div>';
    } else {
      h += '<ul class="dlines" data-dlines="' + key + '">';
      p.domains.forEach(function (d, idx) {
        var focus = r.interests.length && idx === 0;
        h += '<li class="dline t' + d.tier + (focus ? ' is-focus' : '') + '" data-domain="' + d.key + '" data-score="' + d.score + '" data-tier="' + d.tier + '">' +
          '<span class="dline__ico" aria-hidden="true">' + d.icon + '</span>' +
          '<b class="dline__nm">' + esc(d.name) + (focus ? ' <span class="focus-tag">' + esc(T.sections.focusTag || '') + '</span>' : '') + '</b>' +
          '<span class="dline__sc"><b>' + d.score + '</b> <small>' + esc(d.tierName) + '</small></span>' +
          '<span class="dline__one">' + esc(d.oneLine) + '</span></li>';
      });
      h += '</ul>';
    }
    h += '</section>';
    return h;
  }

  function bindReportEvents(r) {
    var lock = $('#btn-lock');
    if (lock) lock.addEventListener('click', function () {
      var det = $('#opt-time'); if (det) det.open = true;
      setTimeMode('known');
      var card = $('#form-card'); if (card) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setTimeout(function () { var t = $('#birth-time'); if (t) t.focus(); }, 350);
    });
    var again = $('#btn-again');
    if (again) again.addEventListener('click', function () {
      var card = $('#form-card'); if (card) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    /* 목차 앵커 — 부드러운 이동 */
    $$('#report-toc a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (ev) {
        var target = $(a.getAttribute('href'));
        if (!target) return;
        ev.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        if (history.replaceState) { try { history.replaceState(null, '', a.getAttribute('href')); } catch (e) { } }
      });
    });
  }

  /* ---------- 광고 (AdSense · 타이머 자동 새로고침 없음) ---------- */
  /* 2026-12-24 (#70116) — 무광고 판정: 회원 무광고 구독(korenart_member_v1.ad_free / ad_free_until)·24h 체험·앱 모드까지 한 곳에서 본다 */
  function isAdFreeNow() {
    try {
      if (g.KNAdFree && g.KNAdFree.isAdFree()) return true;
      if (g.KP_AD_FREE === true) return true;
      if (localStorage.getItem('knplay_adfree_v1') === '1' || localStorage.getItem('korenart_adfree_v1') === '1') return true;
      var m = JSON.parse(localStorage.getItem('korenart_member_v1') || 'null');
      if (m) {
        if (m.ad_free === true) return true;
        if (m.ad_free_until) { var t = Date.parse(m.ad_free_until); if (isFinite(t) && t > Date.now()) return true; }
      }
      var u = JSON.parse(localStorage.getItem('korenart_user_v1') || 'null');
      if (u && (u.ad_free === true || u.adFree === true)) return true;
      if (g.KPAdTrial && g.KPAdTrial.active && g.KPAdTrial.active()) return true;
      if (doc.documentElement.classList.contains('kp-adfree-trial')) return true;
    } catch (e) { }
    return false;
  }
  function collapseAdSlot(host) {
    if (!host) return;
    host.setAttribute('data-mz-state', 'collapsed');
    try { host.innerHTML = ''; } catch (e) { }
    host.style.display = 'none';
  }
  /* 무광고로 바뀌면(로그인·구독·체험 시작) 이미 그린 광고도 즉시 거둔다 */
  try {
    doc.addEventListener('km:member', function () { try { if (isAdFreeNow()) $$('.ad-slot').forEach(collapseAdSlot); } catch (e) { } });
    g.addEventListener('storage', function (ev) { if (ev && /adfree|member|ad_free/i.test(ev.key || '') && isAdFreeNow()) $$('.ad-slot').forEach(collapseAdSlot); });
  } catch (eL) { }
  function renderAds() {
    var cfgAds = CFG.adsense || {};
    if (g.FORTUNE_NO_ADS || !cfgAds.client || !cfgAds.slot) return;
    $$('.ad-slot').forEach(function (host) {
      if (host.getAttribute('data-ad-done') === '1') return;
      if (isAdFreeNow()) { collapseAdSlot(host); return; }
      host.setAttribute('data-ad-done', '1');
      host.setAttribute('data-mz-state', 'pending');
      host.style.display = '';
      var lbl = el('span', 'adlbl', esc(T.sections.adLabel)); lbl.setAttribute('aria-hidden', 'true');
      lbl.hidden = true;   /* 규칙 ㉗ — 채워지기 전에는 '광고' 라벨조차 그리지 않는다 (빈 여백 0) */
      var ins = doc.createElement('ins');
      ins.className = 'adsbygoogle';
      ins.style.display = 'block';
      ins.setAttribute('data-ad-client', cfgAds.client);
      ins.setAttribute('data-ad-slot', cfgAds.slot);
      ins.setAttribute('data-ad-format', 'horizontal');
      ins.setAttribute('data-full-width-responsive', 'false');
      host.appendChild(lbl); host.appendChild(ins);
      if (!doc.querySelector('script[data-fa-ads="1"]')) {
        var s = doc.createElement('script'); s.async = true; s.setAttribute('data-fa-ads', '1');
        s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + encodeURIComponent(cfgAds.client);
        s.crossOrigin = 'anonymous'; doc.head.appendChild(s);
      }
      try { (g.adsbygoogle = g.adsbygoogle || []).push({}); } catch (e) { }
      /* 2026-12-24 (#70116) — 규칙 #34: unfilled 즉시 / 9초까지 안 채워지면 자리까지 접는다 */
      try {
        var moA = new MutationObserver(function () {
          var stA = ins.getAttribute('data-ad-status');
          if (stA === 'filled') { if (lbl) lbl.hidden = false; host.setAttribute('data-mz-state', 'filled'); try { moA.disconnect(); } catch (e0) { } }
          else if (stA === 'unfilled') { collapseAdSlot(host); try { moA.disconnect(); } catch (e1) { } }
        });
        moA.observe(ins, { attributes: true, attributeFilter: ['data-ad-status'] });
      } catch (eM) { }
      setTimeout(function () {
        var st = ins.getAttribute('data-ad-status');
        if (st === 'filled' || (ins.querySelector && ins.querySelector('iframe'))) { if (lbl) lbl.hidden = false; host.setAttribute('data-mz-state', 'filled'); }
        else collapseAdSlot(host);
      }, 6000);
    });
  }

  /* ---------- 테마 · 언어 · 전화(tel:) PC/모바일 분기 ---------- */
  function isLikelyMobile() {
    try {
      if (/Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '')) return true;
      if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) return true;
    } catch (e) { }
    return (window.innerWidth || 1024) <= 820;
  }
  function showToast(msg) {
    var box = doc.getElementById('pc-toast');
    if (!box) {
      box = el('div', 'pc-toast'); box.id = 'pc-toast'; box.setAttribute('role', 'alertdialog'); box.setAttribute('aria-modal', 'true');
      box.addEventListener('click', function (ev) { if (ev.target === box || (ev.target && ev.target.getAttribute('data-close') === '1')) box.hidden = true; });
      doc.body.appendChild(box);
    }
    box.innerHTML = '<div class="pc-toast__box"><span class="pc-toast__ico" aria-hidden="true">📱</span><p class="pc-toast__msg">' + esc(msg) + '</p><button type="button" class="btn btn--ghost pc-toast__ok" data-close="1">' + esc(uiGetOr('toastClose', 'OK')) + '</button></div>';
    box.hidden = false;
  }
  function initTelBranch() {
    doc.addEventListener('click', function (ev) {
      var t = ev.target;
      if (!t || !t.closest) return;
      var a = t.closest('a[href^="tel:"]');
      if (!a) return;
      if (!isLikelyMobile()) {
        ev.preventDefault();
        showToast(uiGetOr('telDesktopNotice', '모바일 기기에서 이용해 주세요.'));
      }
    });
  }
  function initChrome() {
    initTelBranch();
    /* 2026-12-22 EU — "Werbefrei ab 2,99 €/Monat" footer link opens the shared subscription modal (sub-modal.ub2.js) */
    var sob = doc.querySelector('[data-sub-open]');
    if (sob) sob.addEventListener('click', function () {
      try { if (window.KORENART_SUB_MODAL && window.KORENART_SUB_MODAL.open) window.KORENART_SUB_MODAL.open(); } catch (e) {}
    });
    var tb = $('#themebtn');
    if (tb) tb.addEventListener('click', function () {
      var root = doc.documentElement;
      var cur = root.getAttribute('data-theme') || (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
      root.setAttribute('data-theme', cur === 'dark' ? 'light' : 'dark');
    });
    var tt = $('#toTop');
    if (tt) tt.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
    /* Enter 제출 등 폼 이벤트는 initForm 에서 */
  }

  function keyOf(t, path) {
    return String(path || '').split('.').reduce(function (o, k) { return (o && o[k] !== undefined) ? o[k] : undefined; }, t);
  }
  function applyStaticTexts() {
    $$('[data-i18n]').forEach(function (el) {
      var k = el.getAttribute('data-i18n'), v = keyOf(T, k);
      if (typeof v !== 'string' && k.indexOf('ui.') === 0) v = keyOf(T, 'sections.' + k.slice(3));
      if (typeof v === 'string') el.textContent = v;
    });
    $$('[data-i18n-ph]').forEach(function (el) { var v = keyOf(T, el.getAttribute('data-i18n-ph')); if (typeof v === 'string') el.setAttribute('placeholder', v); });
    $$('[data-i18n-aria]').forEach(function (el) { var v = keyOf(T, el.getAttribute('data-i18n-aria')); if (typeof v === 'string') el.setAttribute('aria-label', v); });
    if (T.meta) {
      doc.title = T.meta.title;
      var md = doc.querySelector('meta[name="description"]'); if (md) md.setAttribute('content', T.meta.desc);
      var ot = doc.querySelector('meta[property="og:title"]'); if (ot) ot.setAttribute('content', T.meta.title);
      var od = doc.querySelector('meta[property="og:description"]'); if (od) od.setAttribute('content', T.meta.desc);
    }
    if (T.brand) {
      var h1 = $('#hero-h1'); if (h1) h1.textContent = T.brand.heroTitle;
      var hs = $('#hero-sub'); if (hs) hs.textContent = T.brand.heroSub;
      var bn = $('#brand-name'); if (bn) bn.textContent = T.brand.name;
      var bs = $('#brand-sub'); if (bs) bs.textContent = T.brand.sub;
      var tbl = $('#topbar-brand'); if (tbl) tbl.textContent = T.brand.name;
      var chips = $('#hero-chips');
      if (chips && T.heroChips) chips.innerHTML = T.heroChips.map(function (c) { return '<span class="hero__chip">' + esc(c) + '</span>'; }).join('');
    }
  }

  /* ---------- CJ 제휴 추천 박스 (de/fr/es 전용 — T.cj 가 있는 사전에서만 렌더) ---------- */
  function renderCjOffers() {
    var cj = T.cj;
    if (!cj || !cj.items || !cj.items.length) return;
    if (doc.getElementById('cj-offers')) return;
    var isGk = /(^|\.)gameok\.net$/i.test(location.hostname || '');
    var pid = isGk ? '101966187' : '101966186';
    function urlOf(it) {
      var u = (isGk && it.urlGameok) ? it.urlGameok : it.url;
      return String(u || '').replace(/\{PID\}/g, pid);
    }
    var host = doc.createElement('section');
    host.className = 'cj-box';
    host.id = 'cj-offers';
    host.setAttribute('data-cj', '1');
    host.setAttribute('aria-label', cj.label || 'AD');
    var h = '<span class="cj-label">' + esc(cj.label || '') + '</span>' +
      '<h2 class="cj-title">' + esc(cj.title || '') + '</h2>' +
      '<p class="cj-sub">' + esc(cj.sub || '') + '</p><div class="cj-grid">';
    cj.items.forEach(function (it) {
      h += '<a class="cj-card" href="' + esc(urlOf(it)) + '"' + (new URL(urlOf(it)||'/',location.href).origin===location.origin?'':' target="_blank"') + ' rel="sponsored nofollow noopener" data-cj-id="' + esc(it.id || '') + '">' +
        '<span class="cj-ico" aria-hidden="true">' + esc(it.icon || '✨') + '</span>' +
        '<span class="cj-body"><b class="cj-name">' + esc(it.title || '') + '</b>' +
        '<span class="cj-desc">' + esc(it.desc || '') + '</span>' +
        '<span class="cj-cta">' + esc(it.cta || '') + '</span></span></a>';
    });
    h += '</div><p class="cj-note">' + esc(cj.note || '') + '</p>';
    host.innerHTML = h;
    var anchor = $('#ad-top');
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(host, anchor.nextSibling);
    else { var mainEl = doc.querySelector('main') || doc.body; mainEl.appendChild(host); }
  }


  /* ── 2026-12-24 — 통합 보관함 '다시 보기' (D1 저장 입력값으로 즉시 재계산 · 잠금 없음) ── */
        function maybeWho() {
        try {
          var w = new URLSearchParams(location.search).get('who');
          if (w !== 'self' && w !== 'family' && w !== 'friend') return;
          var host = document.querySelector('#form-card');
          if (!host) return;
          var old = document.getElementById('g5-who-note');
          if (old && old.parentNode) old.parentNode.removeChild(old);
          var p = document.createElement('p');
          p.id = 'g5-who-note'; p.className = 'g5-who-note'; p.setAttribute('role', 'note');
          p.textContent = (window.KPG5 && window.KPG5.whoNote) ? window.KPG5.whoNote(w) : '';
          host.insertBefore(p, host.firstChild);
          window.__kpg5Who = w;
          try { document.dispatchEvent(new CustomEvent('kpg5:who', { detail: { who: w } })); } catch (e2) {}
          try { var y = document.getElementById('birth-year'); if (y && y.focus) y.focus({ preventScroll: true }); } catch (e3) {}
        } catch (e) {}
      }
  function maybeReplay() {
    try {
      var q = {}; new URLSearchParams(location.search).forEach(function (v, k) { q[k] = v; });
      if (q.replay !== '1') return;
      var raw = ''; try { raw = localStorage.getItem(('fx_replay_v1' + '_' + LANG)) || ''; } catch (e) { return; }
      if (!raw) return;
      var it = JSON.parse(raw); var inp = it && it.input;
      if (!inp || !inp.y) return;
      var ySel = $('#birth-year'); if (!ySel) return;
      ySel.value = String(inp.y);
      var calR = $('input[name="cal"][value="' + (inp.calendar === 'lunar' ? 'lunar' : 'solar') + '"]');
      if (calR) { calR.checked = true; calR.dispatchEvent(new Event('change', { bubbles: true })); }
      var mSel = $('#birth-month'); mSel.value = String(inp.m);
      syncDaySelect();
      $('#birth-day').value = String(inp.d);
      if (inp.calendar === 'lunar' && inp.leap) { var lb = $('#birth-leap'); if (lb && !lb.disabled) { lb.checked = true; syncDaySelect(); } }
      if (inp.timeUnknown) setTimeMode('unknown');
      else { setTimeMode('known'); var tv = pad2(Number(inp.hour) || 0) + ':' + pad2(Number(inp.minute) || 0); $('#birth-time').value = tv; updateTimeLabel(); }
      var gR = $('input[name="gender"][value="' + (inp.gender === 'female' ? 'female' : 'male') + '"]'); if (gR) gR.checked = true;
      try {
        if (inp.tz !== undefined && inp.tz !== null && !isNaN(Number(inp.tz))) {
          var tz = $('#birth-tz'); shTz.manual = true; shEnsureTzOption(tz, Number(inp.tz)); tz.value = String(Number(inp.tz)); shPaintTzApplied();
        }
      } catch (e0) {}
      var ck = $('#consent'); if (ck) ck.checked = false;
      setTimeout(function () { try { onSubmit({ preventDefault: function () {} }); } catch (e) {} }, 60);
    } catch (e) {}
  }

  doc.addEventListener('DOMContentLoaded', function () {
    applyStaticTexts();
    initChrome();
    initForm();
    renderCjOffers();
    maybeReplay();
    maybeWho();
  });

  g.FortuneApp = { state: state, buildPayload: buildPayload, isLikelyMobile: isLikelyMobile, showToast: showToast, mountCounselorPanel: mountCounselorPanel, counselorCardHtml: counselorCardHtml, counselorPageSlice: counselorPageSlice };
})(typeof window !== 'undefined' ? window : globalThis);
