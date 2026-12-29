/* =====================================================================
   Western Astrology & Numerology — page app
   - form · report renderer (3 tiers) · bonus Eastern tab · tarot link ·
     CJ offers (de/fr/es) · honest D1 reviews widget · optional email consent
   ===================================================================== */
(function (g) {
  'use strict';
  var E = g.WESTERN_ENGINE;
  var doc = document;
  var LANG = (doc.documentElement.getAttribute('lang') || 'en').slice(0, 2);
  if (LANG === 'zh') LANG = 'zh';
  var C = (g.WESTERN_CONTENT && (g.WESTERN_CONTENT[LANG] || g.WESTERN_CONTENT.en)) || null;
  var CFG = g.FORTUNE_CONFIG || {};
  var $ = function (s, r) { return (r || doc).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); };
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function t(tpl, vars) {
    return String(tpl == null ? '' : tpl).replace(/\{(\w+)\}/g, function (m, k) {
      return (vars && vars[k] !== undefined && vars[k] !== null) ? String(vars[k]) : m;
    });
  }
  function el(tag, cls, html) { var e = doc.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function cap(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }

  var DATE_LOCALE = (C && C.dateLocale) || 'en-US';
  function fmtDate(d, opts) {
    try { return new Intl.DateTimeFormat(DATE_LOCALE, opts || { year: 'numeric', month: 'long', day: 'numeric' }).format(d); }
    catch (e) { return d.toISOString().slice(0, 10); }
  }
  function fmtMonth(m, y) {
    try { return new Intl.DateTimeFormat(DATE_LOCALE, { month: 'short' }).format(new Date(Date.UTC(y, m - 1, 1))); }
    catch (e) { return String(m); }
  }
  function ordinal(n) {
    if (LANG === 'de') return n + '.';
    if (LANG === 'fr') return n + (n === 1 ? 'er' : 'e');
    if (LANG === 'es') return n + '.º';
    var s = ['th', 'st', 'nd', 'rd'], v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
  }
  var RULER_KEYS = ['mars', 'venus', 'mercury', 'moon', 'sun', 'mercury', 'venus', 'pluto', 'jupiter', 'saturn', 'uranus', 'neptune'];
  var ELEM_ICON = { fire: '🔥', earth: '🌿', air: '💨', water: '💧' };
  var ELEM_COLOR = { fire: '#C4482E', earth: '#B5852A', air: '#6E7C8A', water: '#234E70' };
  var SIGN_GLYPH = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓'];

  function signName(i) { return C.signs[i].name; }
  function signGlyph(i) { return SIGN_GLYPH[i] || ''; }
  function houseLabel(n) { return t(C.ui.houseN, { n: n }); }
  function degFmt(deg) {
    var d = Math.floor(deg), m = Math.floor((deg - d) * 60);
    return d + '°' + pad2(m) + '′';
  }
  function joinWords(arr) {
    if (arr.length <= 1) return arr.join('');
    return arr.slice(0, -1).join(', ') + ' ' + (C.ui.and || 'and') + ' ' + arr[arr.length - 1];
  }
  function signMeta(i) {
    var s = C.signs[i];
    var el = C.ui.elements[E.elemOfSign(i)];
    var md = C.ui.modalities[E.modOfSign(i)];
    var ruler = C.planetNames[RULER_KEYS[i]] || '';
    return t(C.ui.signMeta || '{elem} · {mod}', { elem: el, mod: md, ruler: ruler });
  }

  /* ---------- CITIES · TIMEZONES ---------- */
  var CITIES = g.WESTERN_CITIES || [];
  var TZ_LIST = [-12, -11, -10, -9.5, -9, -8, -7, -6, -5, -4, -3.5, -3, -2, -1, 0, 1, 2, 3, 3.5, 4, 4.5, 5, 5.5, 5.75, 6, 6.5, 7, 8, 9, 9.5, 10, 10.5, 11, 12, 12.75, 13, 14];
  function tzText(off) {
    var s = off < 0 ? '-' : '+';
    var a = Math.abs(off), h = Math.floor(a), m = Math.round((a - h) * 60);
    return 'UTC' + s + h + (m ? ':' + pad2(m) : '');
  }

  /* ---------- IANA 시간대 + 출생 날짜(DST) 자동 계산 (2026-12-23) ----------
     브라우저의 IANA 시간대(또는 고른 출생 도시의 IANA 시간대)와 출생 날짜로 표준시/서머타임 오프셋을 정확히 계산한다.
     예: America/New_York · 1990-05-15 → UTC-4 (EDT). 적용값은 제출 전에 #tz-applied 에 표시한다. */
  var TZ_L10N = {
    en: { applied: 'Time zone applied: {zone} · {off} ({name})', dst: 'daylight saving time', std: 'standard time', manual: 'Manual choice: {off}', noon: ' · birth time unknown — calculated at 12:00' },
    de: { applied: 'Angewandte Zeitzone: {zone} · {off} ({name})', dst: 'Sommerzeit', std: 'Standardzeit', manual: 'Manuelle Auswahl: {off}', noon: ' · Geburtszeit unbekannt – Berechnung um 12:00 Uhr' },
    fr: { applied: 'Fuseau appliqué : {zone} · {off} ({name})', dst: 'heure d’été', std: 'heure d’hiver', manual: 'Choix manuel : {off}', noon: ' · heure de naissance inconnue — calcul à 12 h' },
    es: { applied: 'Zona horaria aplicada: {zone} · {off} ({name})', dst: 'horario de verano', std: 'hora estándar', manual: 'Selección manual: {off}', noon: ' · hora de nacimiento desconocida — se calcula a las 12:00' }
  };
  var tzState = { manual: false, guard: false, zone: '', offMin: null, stdMin: null };
  function tzL() { return TZ_L10N[LANG] || TZ_L10N.en; }
  function browserZone() {
    try { var z = Intl.DateTimeFormat().resolvedOptions().timeZone; if (z) return z; } catch (e) {}
    try {
      var loc = (Intl.DateTimeFormat().resolvedOptions().locale || (g.navigator && g.navigator.language) || '').toUpperCase();
      var rg = (loc.split(/[-_]/)[1] || '');
      var FALL = { KR: 'Asia/Seoul', JP: 'Asia/Tokyo', TW: 'Asia/Taipei', HK: 'Asia/Hong_Kong', MO: 'Asia/Macau', CN: 'Asia/Shanghai', SG: 'Asia/Singapore', DE: 'Europe/Berlin', AT: 'Europe/Vienna', CH: 'Europe/Zurich', FR: 'Europe/Paris', BE: 'Europe/Brussels', ES: 'Europe/Madrid', IT: 'Europe/Rome', NL: 'Europe/Amsterdam', PT: 'Europe/Lisbon', GB: 'Europe/London', IE: 'Europe/Dublin', US: 'America/New_York', CA: 'America/Toronto', AU: 'Australia/Sydney', NZ: 'Pacific/Auckland', IN: 'Asia/Kolkata', BR: 'America/Sao_Paulo', MX: 'America/Mexico_City', VN: 'Asia/Ho_Chi_Minh', TH: 'Asia/Bangkok', ID: 'Asia/Jakarta', PH: 'Asia/Manila', TR: 'Europe/Istanbul', RU: 'Europe/Moscow', SA: 'Asia/Riyadh', AE: 'Asia/Dubai', ZA: 'Africa/Johannesburg', EG: 'Africa/Cairo', NG: 'Africa/Lagos', AR: 'America/Argentina/Buenos_Aires', CO: 'America/Bogota', CL: 'America/Santiago', PE: 'America/Lima' };
      return FALL[rg] || '';
    } catch (e2) { return ''; }
  }
  function zoneOffMin(zone, utcMs) {
    try {
      var dtf = new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });
      var p = dtf.formatToParts(new Date(utcMs)), o = {};
      for (var i = 0; i < p.length; i++) if (p[i].type !== 'literal') o[p[i].type] = p[i].value;
      var asUTC = Date.UTC(+o.year, +o.month - 1, +o.day, (+o.hour) % 24, +o.minute, +o.second);
      return Math.round((asUTC - utcMs) / 60000);
    } catch (e) { return null; }
  }
  function zoneOffAtLocal(zone, y, m, d, h, mi) {
    var guess = Date.UTC(y, m - 1, d, h, mi);
    var a = zoneOffMin(zone, guess); if (a === null) return null;
    var b = zoneOffMin(zone, guess - a * 60000);
    if (b !== null && b !== a) { var c = zoneOffMin(zone, guess - b * 60000); return c === null ? b : c; }
    return a;
  }
  function zoneStdOff(zone, y) {
    var a = zoneOffMin(zone, Date.UTC(y, 0, 15, 12)), b = zoneOffMin(zone, Date.UTC(y, 6, 15, 12));
    if (a === null || b === null) return null;
    return Math.min(a, b);
  }
  function zoneAbbr(zone, utcMs) {
    try {
      var dtf = new Intl.DateTimeFormat(DATE_LOCALE, { timeZone: zone, timeZoneName: 'short', hour: '2-digit', minute: '2-digit' });
      var p = dtf.formatToParts(new Date(utcMs)), n = '';
      for (var i = 0; i < p.length; i++) if (p[i].type === 'timeZoneName') n = p[i].value;
      return n || '';
    } catch (e) { return ''; }
  }
  function ensureTzOption(tzSel, off) {
    var v = String(off);
    for (var i = 0; i < tzSel.options.length; i++) if (tzSel.options[i].value === v) return;
    var o = el('option'); o.value = v; o.textContent = tzText(off); tzSel.appendChild(o);
  }
  function curTzEff() { return (parseFloat($('#birth-tz').value) || 0) + ($('#dst-check').checked ? 1 : 0); }
  function paintTzApplied() {
    var box = $('#tz-applied'); if (!box) return;
    var L = tzL(), known = timeMode() === 'known', eff = curTzEff();
    var txt;
    if (tzState.manual || !tzState.zone) {
      txt = L.manual.replace('{off}', tzText(eff));
    } else {
      var y = parseInt($('#birth-year').value, 10) || 1990, m = parseInt($('#birth-month').value, 10) || 1, d = parseInt($('#birth-day').value, 10) || 1;
      var h = known ? (parseInt(($('#birth-time').value || '12:00').split(':')[0], 10) || 12) : 12;
      var mi = known ? (parseInt(($('#birth-time').value || '12:00').split(':')[1], 10) || 0) : 0;
      var utcMs = Date.UTC(y, m - 1, d, h, mi) - eff * 3600000;
      var abbr = zoneAbbr(tzState.zone, utcMs);
      if (abbr && /^(UTC|GMT)[\u2212+\-]?\d/i.test(abbr)) abbr = '';
      var dst = !!(tzState.stdMin !== null && tzState.offMin !== null && tzState.offMin > tzState.stdMin);
      var nm = (abbr ? abbr + ' · ' : '') + (dst ? L.dst : L.std);
      txt = L.applied.replace('{zone}', tzState.zone).replace('{off}', tzText(eff)).replace('{name}', nm);
      if (!known) txt += L.noon;
    }
    box.textContent = txt;
    box.setAttribute('data-tz-zone', tzState.zone || '');
    box.setAttribute('data-tz-offset', String(eff));
  }
  function applyAutoTz() {
    if (tzState.manual) { paintTzApplied(); return; }
    var placeSel = $('#birth-place');
    var city = (placeSel && placeSel.value !== '') ? CITIES[parseInt(placeSel.value, 10)] : null;
    var zone = (city && city.z) ? city.z : browserZone();
    if (!zone) { paintTzApplied(); return; }
    var y = parseInt($('#birth-year').value, 10) || 1990, m = parseInt($('#birth-month').value, 10) || 1, d = parseInt($('#birth-day').value, 10) || 1;
    var known = timeMode() === 'known';
    var tv = ($('#birth-time').value || '12:00').split(':');
    var h = known ? (parseInt(tv[0], 10) || 0) : 12, mi = known ? (parseInt(tv[1], 10) || 0) : 0;
    var offMin = zoneOffAtLocal(zone, y, m, d, h, mi);
    if (offMin === null) { paintTzApplied(); return; }
    var stdMin = zoneStdOff(zone, y);
    if (stdMin === null) stdMin = offMin;
    var dst = offMin > stdMin;
    var tzSel = $('#birth-tz'), dstChk = $('#dst-check');
    tzState.guard = true;
    ensureTzOption(tzSel, stdMin / 60);
    tzSel.value = String(stdMin / 60);
    dstChk.checked = dst;
    tzState.guard = false;
    tzState.zone = zone; tzState.offMin = offMin; tzState.stdMin = stdMin;
    paintTzApplied();
  }

  function initForm() {
    var ySel = $('#birth-year'), mSel = $('#birth-month'), dSel = $('#birth-day');
    for (var y = 1919; y <= 2026; y++) { var oy = el('option'); oy.value = y; oy.textContent = y; ySel.appendChild(oy); }
    ySel.value = '1990';
    for (var m = 1; m <= 12; m++) { var om = el('option'); om.value = m; om.textContent = m; mSel.appendChild(om); }
    mSel.value = '6';
    syncDays();

    var tzSel = $('#birth-tz');
    TZ_LIST.forEach(function (off) {
      var o = el('option'); o.value = String(off); o.textContent = tzText(off); tzSel.appendChild(o);
    });
    tzSel.value = '0';
    /* 적용 시간대(read-only) 표시 — 제출 전에 시간대·오프셋을 보여 준다 */
    if (!$('#tz-applied')) {
      var tzGrp = tzSel.parentNode, tzBox = doc.createElement('p');
      tzBox.id = 'tz-applied'; tzBox.className = 'fhint fhint--block tz-applied'; tzBox.setAttribute('aria-live', 'polite');
      if (tzGrp && tzGrp.parentNode) tzGrp.parentNode.insertBefore(tzBox, tzGrp.nextSibling);
    }
    tzSel.addEventListener('change', function () { if (!tzState.guard) { tzState.manual = true; paintTzApplied(); } });
    $('#dst-check').addEventListener('change', function () { if (!tzState.guard) { tzState.manual = true; paintTzApplied(); } });

    var placeSel = $('#birth-place');
    var ph = el('option'); ph.value = ''; ph.textContent = C.ui.placePh; placeSel.appendChild(ph);
    var regions = ['na', 'sa', 'eu', 'af', 'me', 'as', 'oc'];
    regions.forEach(function (rg) {
      var list = CITIES.map(function (c, i) { return { c: c, i: i }; }).filter(function (x) { return x.c.r === rg; });
      if (!list.length) return;
      var og = doc.createElement('optgroup'); og.label = C.ui.regions[rg];
      list.sort(function (a, b) { return a.c.n.localeCompare(b.c.n, LANG); });
      list.forEach(function (x) {
        var o = el('option'); o.value = String(x.i); o.textContent = x.c.n; og.appendChild(o);
      });
      placeSel.appendChild(og);
    });
    placeSel.addEventListener('change', function () { tzState.manual = false; applyAutoTz(); });

    $$('input[name="tmode"]').forEach(function (r) { r.addEventListener('change', function () { syncTimeMode(); applyAutoTz(); }); });
    $('#birth-time').addEventListener('input', function () { applyAutoTz(); });
    ySel.addEventListener('change', function () { syncDays(); applyAutoTz(); });
    mSel.addEventListener('change', function () { syncDays(); applyAutoTz(); });
    $('#birth-day').addEventListener('change', function () { applyAutoTz(); });
    $('#fortune-form').addEventListener('submit', onSubmit);
    syncTimeMode();
    applyAutoTz();
  }
  function syncDays() {
    var dSel = $('#birth-day'), cur = parseInt(dSel.value || '1', 10);
    var y = parseInt($('#birth-year').value, 10), m = parseInt($('#birth-month').value, 10);
    var max = new Date(y, m, 0).getDate() || 31;
    dSel.innerHTML = '';
    for (var d = 1; d <= max; d++) { var o = el('option'); o.value = d; o.textContent = d; dSel.appendChild(o); }
    dSel.value = String(Math.min(cur || 1, max));
  }
  function timeMode() { var r = $('input[name="tmode"]:checked'); return r ? r.value : 'unknown'; }
  function syncTimeMode() { $('#time-wrap').hidden = timeMode() !== 'known'; }

  function readInput() {
    var known = timeMode() === 'known';
    var tv = known ? ($('#birth-time').value || '12:00') : '';
    var parts = tv.split(':');
    var placeVal = $('#birth-place').value;
    var city = placeVal !== '' ? CITIES[parseInt(placeVal, 10)] : null;
    return {
      y: parseInt($('#birth-year').value, 10),
      m: parseInt($('#birth-month').value, 10),
      d: parseInt($('#birth-day').value, 10),
      timeUnknown: !known,
      hour: known ? parseInt(parts[0], 10) : null,
      minute: known ? parseInt(parts[1], 10) : 0,
      tz: parseFloat($('#birth-tz').value),
      dst: $('#dst-check').checked,
      lat: city ? city.lat : null,
      lon: city ? city.lon : null,
      city: city ? city.n : '',
      gender: ($('input[name="gender"]:checked') || {}).value || 'male'
    };
  }

  /* ---------- submit ---------- */
  function showError(msg) {
    var e = $('#form-error');
    if (!msg) { e.hidden = true; e.textContent = ''; return; }
    e.hidden = false; e.textContent = msg;
    try { e.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (x) {}
  }
  function onSubmit(ev) {
    ev.preventDefault();
    showError('');
    var input = readInput();
    if (!(input.y >= 1919 && input.y <= 2026) || !(input.m >= 1 && input.m <= 12) || !(input.d >= 1 && input.d <= 31)) { showError(C.ui.errDate); return; }
    if (!input.timeUnknown && (isNaN(input.hour) || isNaN(input.minute))) { input.timeUnknown = true; }
    var consent = $('#consent') ? $('#consent').checked : false;
    var email = ($('#email') && $('#email').value || '').trim();
    if (consent) {
      if (!email) { showError(C.ui.errEmail); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { showError(C.ui.errEmailBad); return; }
    }
    var q = {};
    try { new URLSearchParams(location.search).forEach(function (v, k) { q[k] = v; }); } catch (e2) {}
    var report = E.analyze(input, q.now || null);
    state.report = report;
    g.__westernReport = report;
    renderReport(report);
    /* V60 PLAY UX F-02 — 무료 운세 결과를 AI 상담 reading_context 로 넘김 (ko/ja/zh fortune/shared/app.js 와 같은 키). 서양식은 표준 오프셋+DST 체크박스라 실효 오프셋을 저장한다. */
    try { sessionStorage.setItem('kp.reading.'+LANG,JSON.stringify({at:Date.now(),y:input.y,m:input.m,d:input.d,hour:input.timeUnknown?null:input.hour,minute:input.timeUnknown?0:input.minute,tz:input.dst?(input.tz+1):input.tz,calendar:'solar',leap:false,name:''})); } catch (_) {}
    handleConsent(consent, email, input, report);
    var rEl = $('#report');
    rEl.hidden = false;
    try { rEl.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e3) {}
  }

  /* ---------- consent (optional email) ---------- */
  function buildPayload(email, input, report) {
    var age = 2027 - input.y;
    var band = age >= 70 ? '70s+' : age >= 60 ? '60s' : age >= 50 ? '50s' : age >= 40 ? '40s' : age >= 30 ? '30s' : age >= 20 ? '20s' : '10s';
    return {
      email: email,
      birth_date: input.y + '-' + pad2(input.m) + '-' + pad2(input.d),
      birth_time: input.timeUnknown ? null : (pad2(input.hour) + ':' + pad2(input.minute)),
      birth_unknown: !!input.timeUnknown,
      gender: input.gender,
      lang: LANG,
      interest_top: 'life',
      age_group: band,
      consent_fortune_newsletter: true,
      birth_calendar: 'solar',
      birth_leap: false,
      birth_tz: input.dst ? (input.tz + 1) : input.tz,
      interests: [],
      source: 'fortune-4lang',
      consent_version: CFG.consentVersion || '2026-12-21',
      consent_at: new Date().toISOString()
    };
  }
  function showConsentNotice(kind, msg) {
    var box = $('#consent-notice'); if (!box) return;
    box.hidden = false; box.setAttribute('data-state', kind);
    var text = kind === 'posted' ? C.ui.consentSaved : kind === 'error' ? (msg || C.ui.consentFail) : kind === 'preview' ? C.ui.consentSending : C.ui.consentSkipped;
    box.textContent = text;
  }
  function handleConsent(consent, email, input, report) {
    if (!consent) { g.__lastFortunePayload = null; showConsentNotice('unchecked'); return; }
    var payload = buildPayload(email, input, report);
    g.__lastFortunePayload = payload;
    var apiUrl = g.FORTUNE_API_URL || CFG.apiUrl || '';
    if (!apiUrl) { showConsentNotice('error', C.ui.consentFail); return; }
    showConsentNotice('preview');
    fetch(apiUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
      .then(function (res) { if (!res.ok) throw new Error('http ' + res.status); return res.json().catch(function () { return {}; }); })
      .then(function () { showConsentNotice('posted'); })
      .catch(function () { showConsentNotice('error'); });
  }

  /* ---------- RENDER: WESTERN TAB ---------- */
  function big3Card(kind, signIdx, badge, text, degLine, cls) {
    return '<article class="b3 ' + cls + '" data-big3="' + kind + '">' +
      '<div class="b3__top"><span class="b3__label">' + esc(badge) + '</span><span class="b3__glyph" aria-hidden="true">' + signGlyph(signIdx) + '</span></div>' +
      '<b class="b3__sign">' + esc(signName(signIdx)) + '</b>' +
      '<span class="b3__meta">' + esc(signMeta(signIdx)) + '</span>' +
      (degLine ? '<span class="b3__deg">' + esc(degLine) + '</span>' : '') +
      '<p class="b3__text">' + esc(text) + '</p>' +
      '<div class="kwrow">' + C.signs[signIdx].keywords.map(function (k) { return '<span class="kwchip">' + esc(cap(k)) + '</span>'; }).join('') + '</div>' +
      '</article>';
  }

  function elementBarsHtml(elPct, labels, icons) {
    var order = ['fire', 'earth', 'air', 'water'];
    var h = '<div class="elbars">';
    order.forEach(function (k) {
      h += '<div class="elrow"><span class="elrow__name">' + (icons ? '<span aria-hidden="true">' + ELEM_ICON[k] + '</span> ' : '') + esc(labels[k]) + '</span>' +
        '<div class="elbar"><i style="width:' + Math.max(2, elPct[k]) + '%;background:' + ELEM_COLOR[k] + '"></i></div><b class="elrow__pct">' + elPct[k] + '%</b></div>';
    });
    return h + '</div>';
  }

  function chartTableHtml(rep) {
    var rows = '';
    E.PLANET_KEYS.forEach(function (k) {
      var p = rep.points[k];
      rows += '<tr><th scope="row">' + esc(C.planetNames[k]) + (p.retro ? ' <span class="retro" title="retrograde">℞</span>' : '') + '</th>' +
        '<td>' + signGlyph(p.sign) + ' ' + esc(signName(p.sign)) + '</td><td>' + degFmt(p.deg) + '</td><td>' + (p.house ? houseLabel(p.house) : '—') + '</td></tr>';
    });
    if (rep.asc) {
      rows += '<tr class="is-angle"><th scope="row">' + esc(C.ui.ascendant) + '</th><td>' + signGlyph(rep.asc.sign) + ' ' + esc(signName(rep.asc.sign)) + '</td><td>' + degFmt(rep.asc.deg) + '</td><td>' + houseLabel(1) + '</td></tr>';
      rows += '<tr class="is-angle"><th scope="row">' + esc(C.ui.midheaven) + '</th><td>' + signGlyph(rep.mc.sign) + ' ' + esc(signName(rep.mc.sign)) + '</td><td>' + degFmt(rep.mc.deg) + '</td><td>' + houseLabel(10) + '</td></tr>';
    }
    return '<details class="chart-det" id="chart-details"><summary>' + esc(C.ui.chartTableTitle) + '</summary>' +
      '<p class="sec__lead small">' + esc(C.ui.chartTableSub) + '</p>' +
      '<div class="ctable-wrap"><table class="ctable"><thead><tr>' +
      C.ui.chartCols.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<p class="retro-note">' + esc(C.ui.retroNote) + '</p></details>';
  }

  function aspectBlockHtml(rep) {
    if (!rep.aspects.length) return '';
    var h = '<div class="asp-grid">';
    rep.aspects.slice(0, 6).forEach(function (a) {
      var an = C.aspectNames[a.type] || a.type;
      h += '<div class="asp"><span class="asp__glyph" aria-hidden="true">' + (a.type === 'trine' ? '△' : a.type === 'square' ? '□' : a.type === 'opposition' ? '☍' : a.type === 'sextile' ? '⚹' : '☌') + '</span>' +
        '<span class="asp__txt"><b>' + esc(C.planetNames[a.a]) + ' ' + esc(an) + ' ' + esc(C.planetNames[a.b]) + '</b><small>' + esc(t(C.ui.orbTpl, { x: a.orb.toFixed(1) })) + '</small></span></div>';
    });
    return h + '</div>';
  }

  function renderWestern(rep) {
    var u = C.ui, signs = C.signs;
    var sun = rep.points.sun, moon = rep.points.moon, asc = rep.asc, mc = rep.mc;
    var html = '';

    // summary head
    var birthDate = new Date(Date.UTC(rep.input.y, rep.input.m - 1, rep.input.d));
    var birthLine = t(u.reportBirth, {
      date: fmtDate(birthDate, { year: 'numeric', month: 'long', day: 'numeric' }),
      time: rep.input.timeKnown ? (pad2(rep.input.hour) + ':' + pad2(rep.input.minute)) : u.timeUnknown,
      place: rep.input.city || u.placeUnknown
    });
    html += '<section class="sec report-head" id="sec-head">';
    html += '<div class="rhead-top"><span class="rhead-birth" id="birth-line">' + esc(birthLine) + '</span>' +
      '<button type="button" class="btn btn--ghost btn-sm" id="btn-again">' + esc(u.returnToForm) + '</button></div>';
    html += '<div class="rhead-badges">' +
      '<span class="pill pill--sun">☀ ' + esc(u.sun) + ' · ' + esc(signName(sun.sign)) + '</span>' +
      '<span class="pill pill--moon">☾ ' + esc(u.moon) + ' · ' + esc(signName(moon.sign)) + '</span>' +
      (asc ? '<span class="pill pill--asc">↗ ' + esc(u.rising) + ' · ' + esc(signName(asc.sign)) + '</span>' : '<span class="pill pill--off">↗ ' + esc(u.rising) + ' · ' + esc(rep.input.timeKnown ? '—' : u.timeUnknown) + '</span>') +
      '<span class="pill pill--lp">#' + esc(rep.numerology.lifePath) + ' ' + esc(u.lifePathLabel) + '</span>' +
      '</div>';
    html += '</section>';

    /* ============ TIER 1 ============ */
    html += '<section class="sec" id="sec-core">';
    html += '<span class="tier-tag">' + esc(u.tier1.split('·')[0].trim()) + '</span>';
    html += '<h2 class="sec__h"><span class="dot"></span>' + esc(u.tier1) + '</h2>';
    html += '<p class="sec__lead">' + esc(u.tier1Sub) + '</p>';

    html += '<div class="big3">';
    html += big3Card('sun', sun.sign, '☀ ' + u.sunSign, signs[sun.sign].sun,
      sun.house ? t(u.degHouse, { deg: Math.round(sun.deg), sign: signName(sun.sign), house: sun.house }) : t(u.degOnly, { deg: Math.round(sun.deg), sign: signName(sun.sign) }), 'b3--sun');
    html += big3Card('moon', moon.sign, '☾ ' + u.moonSign, signs[moon.sign].moon,
      moon.house ? t(u.degHouse, { deg: Math.round(moon.deg), sign: signName(moon.sign), house: moon.house }) : t(u.degOnly, { deg: Math.round(moon.deg), sign: signName(moon.sign) }), 'b3--moon');
    if (asc) {
      html += big3Card('rising', asc.sign, '↗ ' + u.risingSign, signs[asc.sign].rising,
        t(u.degOnly, { deg: Math.round(asc.deg), sign: signName(asc.sign) }), 'b3--asc');
    } else {
      html += '<article class="b3 b3--asc b3--missing" data-big3="rising"><div class="b3__top"><span class="b3__label">↗ ' + esc(u.risingSign) + '</span><span class="b3__glyph" aria-hidden="true">↗</span></div>' +
        '<b class="b3__sign">' + esc(rep.input.timeKnown ? u.risingUnknownPlace : u.risingUnknownTime) + '</b>' +
        '<p class="b3__text">' + esc(rep.input.timeKnown ? u.risingUnknownPlaceBody : u.risingUnknownTimeBody) + '</p></article>';
    }
    html += '</div>';

    if (rep.moonAlt) html += '<p class="note note--warn">' + esc(t(u.moonAltNote, { a: signName(rep.moonAlt.a), b: signName(rep.moonAlt.b) })) + '</p>';
    if (rep.sunCusp) html += '<p class="note note--warn">' + esc(t(u.sunCuspNote, { a: signName(rep.sunCusp.a), b: signName(rep.sunCusp.b) })) + '</p>';

    // element balance
    html += '<div class="elbox" id="element-balance">';
    html += '<h3 class="sub__h">' + esc(u.elementBalanceTitle) + '</h3><p class="sec__lead small">' + esc(u.elementBalanceSub) + '</p>';
    html += elementBarsHtml(rep.elements, u.elements, true);
    html += '<div class="elchips">' +
      '<span class="elchip elchip--dom"><b>' + esc(u.dominantLabel) + ':</b> ' + esc(u.elements[rep.domEl]) + '</span>' +
      '<span class="elchip elchip--low"><b>' + esc(u.lackingLabel) + ':</b> ' + esc(u.elements[rep.lowEl]) + '</span>' +
      '<span class="elchip">' + esc(u.modalities.cardinal) + ' ' + rep.modalities.cardinal + '% · ' + esc(u.modalities.fixed) + ' ' + rep.modalities.fixed + '% · ' + esc(u.modalities.mutable) + ' ' + rep.modalities.mutable + '%</span>' +
      '</div></div>';

    // life path
    var lp = C.lifePath[String(rep.numerology.lifePath)];
    html += '<div class="lpbox" id="life-path">';
    html += '<div class="lpbox__num"><span>' + esc(u.lifePathLabel) + '</span><b>' + esc(rep.numerology.lifePath) + '</b></div>';
    html += '<div class="lpbox__body"><h3 class="sub__h">' + esc(lp.title) + '</h3><p class="sec__lead small">' + esc(u.lifePathSub) + '</p><p>' + esc(lp.text) + '</p>' +
      '<div class="lpminis"><span class="lpmini"><b>' + esc(u.birthdayNumber) + '</b> ' + esc(rep.numerology.birthday) + '</span>' +
      '<span class="lpmini"><b>' + esc(u.personalYearLabel) + ' 2026</b> ' + esc(rep.numerology.py2026) + '</span>' +
      '<span class="lpmini"><b>' + esc(u.personalYearLabel) + ' 2027</b> ' + esc(rep.numerology.py2027) + '</span></div></div>';
    html += '</div>';

    html += chartTableHtml(rep);
    html += '</section>';

    /* ============ TIER 2 ============ */
    html += '<section class="sec" id="sec-pillars">';
    html += '<span class="tier-tag">' + esc(u.tier2.split('·')[0].trim()) + '</span>';
    html += '<h2 class="sec__h"><span class="dot"></span>' + esc(u.tier2) + '</h2>';
    html += '<p class="sec__lead">' + esc(u.tier2Sub) + '</p>';

    // Love
    var v = rep.points.venus, ma = rep.points.mars, sa = rep.points.saturn, me = rep.points.mercury;
    html += '<div class="pillar" id="pillar-love"><h3 class="pillar__h">' + esc(u.loveTitle) + '</h3><p class="sec__lead small">' + esc(u.loveSub) + '</p><div class="pcards">';
    html += pcard(t(u.moonNeedsLabel, { sign: signName(moon.sign) }), signs[moon.sign].needs);
    html += pcard(t(u.venusLabel, { sign: signName(v.sign) }), signs[v.sign].love);
    html += pcard(t(u.marsLabel, { sign: signName(ma.sign) }), signs[ma.sign].drive);
    if (asc) {
      var h7sign = (asc.sign + 6) % 12;
      html += pcard(t(u.seventhHouseLabel, { sign: signName(h7sign) }),
        t(u.seventhHouseTpl, { sign: signName(h7sign), kw: signs[h7sign].keywords.join(', ') }));
    } else {
      html += '<p class="note">' + esc(u.seventhHouseNoAsc) + '</p>';
    }
    // compat chemistry
    var sunEl = E.elemOfSign(sun.sign);
    var EASY = { fire: ['fire', 'air'], earth: ['earth', 'water'], air: ['air', 'fire'], water: ['water', 'earth'] };
    var TENSE = { fire: ['water'], earth: ['air'], air: ['earth'], water: ['fire'] };
    var easy = EASY[sunEl].map(function (x) { return u.elements[x]; });
    var tense = TENSE[sunEl].map(function (x) { return u.elements[x]; });
    html += '<div class="compatbox"><b>' + esc(u.compatTitle) + '</b><p>' + esc(t(u.compatTpl, { easy: joinWords(easy), tense: joinWords(tense) })) + '</p></div>';
    html += '</div></div>';

    // Career
    html += '<div class="pillar" id="pillar-career"><h3 class="pillar__h">' + esc(u.careerTitle) + '</h3><p class="sec__lead small">' + esc(u.careerSub) + '</p><div class="pcards">';
    html += pcard(t(u.sunCareerLabel, { sign: signName(sun.sign) }), signs[sun.sign].career);
    html += pcard(t(u.marsDriveLabel, { sign: signName(ma.sign) }), signs[ma.sign].drive);
    html += pcard(t(u.saturnLessonLabel, { sign: signName(sa.sign) }), signs[sa.sign].lesson);
    if (asc) {
      var h10 = (asc.sign + 9) % 12, h2 = (asc.sign + 1) % 12;
      html += pcard(t(u.tenthHouseLabel, { sign: signName(h10) }),
        t(u.houseSignTpl, { sign: signName(h10), ord: ordinal(10), area: C.houseAreas[9], kw: signs[h10].keywords.join(', ') }));
      html += pcard(t(u.secondHouseLabel, { sign: signName(h2) }),
        t(u.houseSignTpl, { sign: signName(h2), ord: ordinal(2), area: C.houseAreas[1], kw: signs[h2].keywords.join(', ') }) + ' ' + signs[h2].money);
    }
    html += '</div></div>';

    // Wellness
    html += '<div class="pillar" id="pillar-wellness"><h3 class="pillar__h">' + esc(u.wellnessTitle) + '</h3><p class="sec__lead small">' + esc(u.wellnessSub) + '</p><div class="pcards">';
    html += pcard(t(u.moonWellnessLabel, { sign: signName(moon.sign) }), signs[moon.sign].wellness);
    if (asc) {
      var h6 = (asc.sign + 5) % 12;
      html += pcard(t(u.sixthHouseLabel, { sign: signName(h6) }),
        t(u.houseSignTpl, { sign: signName(h6), ord: ordinal(6), area: C.houseAreas[5], kw: signs[h6].keywords.join(', ') }));
    }
    html += '<div class="elguide"><b>' + esc(u.elementGuideTitle) + '</b>' +
      '<p>' + esc(t(u.dominantTpl, { el: u.elements[rep.domEl], text: C.elementsText[rep.domEl] })) + '</p>' +
      '<p>' + esc(t(u.lackingTpl, { el: u.elements[rep.lowEl], text: C.elementsLacking[rep.lowEl] })) + '</p></div>';
    html += '</div></div>';

    // Strengths
    html += '<div class="pillar" id="pillar-strength"><h3 class="pillar__h">' + esc(u.strengthTitle) + '</h3><p class="sec__lead small">' + esc(u.strengthSub) + '</p><div class="pcards">';
    html += pcard(t(u.sunStrengthLabel, { sign: signName(sun.sign) }), signs[sun.sign].strength, 'is-good');
    html += pcard(t(u.sunShadowLabel, { sign: signName(sun.sign) }), signs[sun.sign].shadow, 'is-shadow');
    if (asc) html += pcard(t(u.risingShadowLabel, { sign: signName(asc.sign) }), signs[asc.sign].shadow, 'is-shadow');
    html += '</div></div>';

    // key aspects
    if (rep.aspects.length) {
      html += '<div class="pillar" id="pillar-aspects"><h3 class="pillar__h">' + esc(u.aspectsTitle || 'Key aspects in your chart') + '</h3>' + aspectBlockHtml(rep) + '</div>';
    }
    html += '</section>';

    /* ============ TIER 3 ============ */
    html += '<section class="sec" id="sec-timing">';
    html += '<span class="tier-tag">' + esc(u.tier3.split('·')[0].trim()) + '</span>';
    html += '<h2 class="sec__h"><span class="dot"></span>' + esc(u.tier3) + '</h2>';
    html += '<p class="sec__lead">' + esc(u.tier3Sub) + '</p>';

    // Today
    var td = rep.today;
    html += '<div class="pillar" id="today-focus"><h3 class="pillar__h">' + esc(u.todayTitle) + '</h3><p class="sec__lead small">' + esc(u.todaySub) + ' · ' + esc(fmtDate(new Date(td.date), { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })) + '</p>';
    html += '<div class="todaybox">';
    html += '<p class="todayline"><span aria-hidden="true">☾</span> ' + esc(td.moon.house ? t(u.transitMoonTpl, { sign: signName(td.moon.sign), area: C.houseAreas[td.moon.house - 1] }) : t(u.transitMoonPlain, { sign: signName(td.moon.sign), kw: signs[td.moon.sign].keywords.join(', ') })) + '</p>';
    html += '<p class="todayline"><span aria-hidden="true">☀</span> ' + esc(td.sun.house ? t(u.transitSunTpl, { sign: signName(td.sun.sign), area: C.houseAreas[td.sun.house - 1] }) : t(u.transitSunPlain, { sign: signName(td.sun.sign) })) + '</p>';
    if (td.aspects.length) {
      html += '<ul class="trlist">';
      td.aspects.forEach(function (a) {
        var meaning = t(C.aspectMeaning[a.type], {
          trole: C.planetRoles[a.t], nrole: C.planetRoles[a.n]
        });
        html += '<li><b>' + esc(C.planetNames[a.t]) + ' ' + esc(C.aspectNames[a.type]) + ' ' + esc(C.planetNames[a.n]) + '</b> (' + esc(t(C.ui.orbTpl, { x: a.orb.toFixed(1) })) + ') — ' + esc(meaning) + '</li>';
      });
      html += '</ul>';
    } else {
      html += '<p class="note">' + esc(u.noTransits) + '</p>';
    }
    html += '<p class="note ' + (td.mercRetro ? 'note--warn' : 'note--ok') + '">' + esc(td.mercRetro ? u.mercuryRetro : u.mercuryDirect) + '</p>';
    html += '</div></div>';

    // This month
    html += '<div class="pillar" id="this-month"><h3 class="pillar__h">' + esc(u.monthTitle) + '</h3><p class="sec__lead small">' + esc(u.monthSub) + '</p><div class="todaybox">';
    html += '<p class="todayline">' + esc(t(u.monthSunTpl, { sign: signName(td.sun.sign), monthTheme: signs[td.sun.sign].month })) +
      (td.sun.house ? ' ' + esc(t(u.monthSunHouseTpl, { area: C.houseAreas[td.sun.house - 1] })) : '') + '</p>';
    var pym = C.ui.personalYears[String(rep.numerology.personalMonth)] || C.ui.personalYears['1'];
    html += '<p class="todayline">' + esc(t(u.monthPersonalTpl, { n: rep.numerology.personalMonth, title: pym.title, text: pym.text })) + '</p>';
    if (td.nextFull && td.nextNew) {
      html += '<p class="todayline">' + esc(t(u.moonDatesTpl, { full: fmtDate(td.nextFull, { month: 'long', day: 'numeric' }), new: fmtDate(td.nextNew, { month: 'long', day: 'numeric' }) })) + '</p>';
    }
    html += '</div></div>';

    // Quarters
    html += '<div class="pillar" id="quarters"><h3 class="pillar__h">' + esc(u.quarterTitle) + '</h3><p class="sec__lead small">' + esc(u.quarterSub) + '</p><div class="qgrid">';
    var nowD = new Date(td.date);
    var curQ = Math.floor(nowD.getUTCMonth() / 3) + 1, curY = nowD.getUTCFullYear();
    rep.quarters.forEach(function (q) {
      var isNow = (q.year === curY && q.q === curQ);
      var endM = q.startMonth + 2;
      var qJ = signs[q.jupiterSign], qS = signs[q.saturnSign];
      html += '<article class="qcard' + (isNow ? ' is-now' : '') + '">' +
        '<div class="qcard__head"><b>' + esc(t(u.quarterName, { year: q.year, q: q.q })) + '</b>' +
        (isNow ? '<span class="qnow">' + esc(u.nowBadge) + '</span>' : '') + '</div>' +
        '<span class="qcard__range">' + esc(fmtMonth(q.startMonth, q.year) + ' – ' + fmtMonth(endM, q.year) + ' ' + q.year) + '</span>' +
        '<p>' + esc(q.jupiterHouse ? t(u.jupiterHouseTpl, { sign: signName(q.jupiterSign), area: C.houseAreas[q.jupiterHouse - 1] }) : t(u.jupiterPlainTpl, { sign: signName(q.jupiterSign) })) + '</p>' +
        '<p>' + esc(q.saturnHouse ? t(u.saturnHouseTpl, { sign: signName(q.saturnSign), area: C.houseAreas[q.saturnHouse - 1] }) : t(u.saturnPlainTpl, { sign: signName(q.saturnSign) })) + '</p>' +
        '<p class="qtone qtone--' + q.tone + '">' + esc(u[q.tone === 'supportive' ? 'toneSupportive' : q.tone === 'challenging' ? 'toneChallenging' : 'toneNeutral']) + '</p>' +
        (q.birthdayQuarter ? '<p class="qpy qbday">🎂 ' + esc(u.quarterBirthday) + '</p>' : '') +
        '<p class="qpy">' + esc(t(u.quarterPY, { n: q.personalYear, title: (C.ui.personalYears[String(q.personalYear)] || {}).title || '' })) + '</p>' +
        '</article>';
    });
    html += '</div></div>';

    // Life cycles
    html += '<div class="pillar" id="life-cycles"><h3 class="pillar__h">' + esc(u.cyclesTitle) + '</h3><p class="sec__lead small">' + esc(u.cyclesSub) + '</p>';
    html += '<div class="cyclebox"><h4 class="sub__h">🪐 ' + esc(u.saturnReturnTitle) + '</h4><p class="sec__lead small">' + esc(u.saturnReturnSub) + '</p><p>' + esc(u.saturnReturnBody) + '</p>';
    if (rep.saturnReturns.length) {
      html += '<div class="sreturns">';
      rep.saturnReturns.forEach(function (sr) {
        var status = nowD < sr.start ? u.saturnStatusFuture : (nowD > sr.end ? u.saturnStatusPast : u.saturnStatusNow);
        html += '<div class="sret sret--' + (nowD > sr.end ? 'past' : nowD < sr.start ? 'future' : 'now') + '">' +
          '<b>' + esc(t(u.saturnPassLabel, { n: sr.pass, age: sr.age })) + '</b>' +
          '<span class="sret__win">' + esc(t(u.saturnWindowTpl, { start: fmtDate(sr.start), end: fmtDate(sr.end) })) + '</span>' +
          (sr.exact && sr.exact.length ? '<span class="sret__exact">' + esc(t(u.saturnExactTpl, { dates: sr.exact.map(function (d) { return fmtDate(d); }).join(' · ') })) + '</span>' : '') +
          '<span class="sret__status">' + esc(status) + '</span></div>';
      });
      html += '</div>';
    } else {
      html += '<p class="note">' + esc(u.saturnNone) + '</p>';
    }
    html += '</div>';

    // Personal Year Cycle
    html += '<div class="cyclebox"><h4 class="sub__h">🔁 ' + esc(u.personalCycleTitle) + '</h4><p class="sec__lead small">' + esc(u.personalCycleSub) + '</p>' +
      '<div class="pydots">';
    for (var n = 1; n <= 9; n++) {
      var cls = (n === rep.numerology.py2026 ? ' is-2026' : '') + (n === rep.numerology.py2027 ? ' is-2027' : '');
      html += '<span class="pydot' + cls + '">' + n + '</span>';
    }
    html += '</div><p>' + esc(t(u.personalCycleBody, {
      y2026: rep.numerology.py2026, t2026: (C.ui.personalYears[String(rep.numerology.py2026)] || {}).title || '',
      y2027: rep.numerology.py2027, t2027: (C.ui.personalYears[String(rep.numerology.py2027)] || {}).title || ''
    })) + '</p>';
    [[2026, rep.numerology.py2026], [2027, rep.numerology.py2027]].forEach(function (pair) {
      var py = C.ui.personalYears[String(pair[1])] || {};
      html += '<div class="pycard"><b>' + pair[0] + ' · ' + esc(py.title || '') + '</b><span>' + esc(py.text || '') + '</span></div>';
    });
    html += '</div></div>';

    html += '</section>';

    // method + disclaimer
    html += '<section class="sec sec--method" id="sec-method"><h2 class="sec__h"><span class="dot"></span>' + esc(u.methodTitle) + '</h2><p class="method-body">' + esc(u.methodBody) + '</p><p class="disclaimer">' + esc(u.disclaimer) + '</p></section>';

    return html;
  }

  function pcard(title, text, cls) {
    return '<div class="pcard' + (cls ? ' ' + cls : '') + '"><b class="pcard__h">' + esc(title) + '</b><p>' + esc(text) + '</p></div>';
  }

  /* ---------- RENDER: EASTERN BONUS TAB ---------- */
  function renderEastern(rep) {
    var c = C.eastern, u = C.ui;
    var html = '<section class="sec" id="sec-east">';
    html += '<span class="tier-tag tier-tag--bonus">Bonus</span>';
    html += '<h2 class="sec__h"><span class="dot"></span>' + esc(c.title) + '</h2>';
    html += '<p class="sec__lead">' + esc(c.intro) + '</p>';
    var e = rep.eastern;
    if (!e || !e.ok) {
      html += '<p class="note note--warn">' + esc(c.rangeNote) + '</p></section>';
      return html;
    }
    var pillars = e.chart.pillars;
    html += '<div class="epillars">';
    for (var i = 0; i < 4; i++) {
      var p = pillars[i];
      html += '<div class="epillar' + (p ? '' : ' is-off') + '">';
      html += '<span class="epillar__label">' + esc(c.pillars[i]) + '</span>';
      if (p) {
        html += '<b class="epillar__stem">' + esc(c.stems[p.stem]) + '</b>';
        html += '<span class="epillar__branch">' + esc(c.branches[p.branch]) + '</span>';
      } else {
        html += '<p class="epillar__need">' + esc(c.hourNeeded) + '</p>';
      }
      html += '</div>';
    }
    html += '</div>';

    var an = e.analysis, dm = an.dayMaster;
    html += '<div class="emaster"><div class="emaster__left"><span>' + esc(c.dayMasterTitle) + '</span><b>' + esc(c.stems[dm]) + '</b></div>' +
      '<div class="emaster__right"><p class="sec__lead small">' + esc(c.dayMasterSub) + '</p><p>' + esc(c.dayMasters[dm]) + '</p></div></div>';

    // five elements
    var order = ['wood', 'fire', 'earth', 'metal', 'water'];
    var icons = { wood: '🌳', fire: '🔥', earth: '⛰️', metal: '⚙️', water: '🌊' };
    var colors = { wood: '#2F7D5B', fire: '#C4482E', earth: '#B5852A', metal: '#6E7C8A', water: '#234E70' };
    html += '<h3 class="sub__h">' + esc(c.elementsTitle) + '</h3><p class="sec__lead small">' + esc(c.elementsSub) + '</p><div class="elbars elbars--five">';
    for (var k = 0; k < 5; k++) {
      var pct = an.pct[k] || 0;
      html += '<div class="elrow"><span class="elrow__name"><span aria-hidden="true">' + icons[order[k]] + '</span> ' + esc(c.elements[order[k]]) + '</span>' +
        '<div class="elbar"><i style="width:' + Math.max(2, pct) + '%;background:' + colors[order[k]] + '"></i></div><b class="elrow__pct">' + pct.toFixed(1) + '%</b></div>';
    }
    html += '</div>';

    var stKey = an.strength.key;
    var stGroup = (stKey === 'taegang' || stKey === 'singang') ? 'strong' : (stKey === 'junghwa' ? 'balanced' : 'weak');
    html += '<h3 class="sub__h">' + esc(c.strengthTitle) + '</h3>';
    html += '<p class="ebalance"><span class="chip chip--gold">' + esc(c.strengthNames[stKey] || stKey) + '</span> ' + esc(c.strengthTexts[stGroup]) + '</p>';

    html += '<h3 class="sub__h">' + esc(c.usefulTitle) + '</h3>';
    var yongEl = order[an.yongshin.yong];
    html += '<p class="ebalance">' + esc(t(c.usefulTpl, { el: c.elements[yongEl] })) + '</p>';

    html += '<div class="eyear"><h4 class="sub__h">' + esc(c.yearAheadTitle) + '</h4><p>' + esc(c.yearAheadBody) + '</p></div>';
    html += '<p class="note">' + esc(c.note) + '</p>';
    html += '</section>';
    return html;
  }

  /* ---------- 내부 추천 거미줄 (Tier 1 — 자사 무료 서비스 · AD 0) ----------
     ko/ja/zh 의 #fortune-spider 와 같은 장치. 도구(brain·benefit·tarot·games)는 상대경로라
     korenart.kr/play/… 와 gameok.net/… 어느 쪽에서도 현재 도메인을 유지한다.
     shop·community 는 korenart.kr 전용이라 절대 URL. */
  function spiderToolBase() {
    /* 도구 루트까지 두 단계: /play/fortune/en/ → /play/ · /fortune/en/ → / */
    return '../../';
  }
  function spiderHref(it) {
    if (it.url) return it.url;
    var base = spiderToolBase();
    if (it.tool === 'games') return base + LANG + '/';
    return base + it.tool + '/' + LANG + '/';
  }
  function renderSpider() {
    var sp = C && C.ui && C.ui.spider;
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
      h += '<a class="sp-card" href="' + esc(spiderHref(it)) + '"' + (new URL(spiderHref(it)||'/',location.href).origin===location.origin?'':' target="_blank"') + ' rel="noopener" data-rank="' + (pos + 1) + '" data-key="' + esc(it.key) + '">' +
        '<span class="sp-rank">' + esc((sp.ranks && sp.ranks[pos]) || String(pos + 1)) + '</span>' +
        '<span class="sp-name"><span aria-hidden="true">' + it.icon + '</span> ' + esc(it.title) + '</span>' +
        '<span class="sp-desc">' + esc(it.desc) + '</span>' +
        '<span class="sp-go">' + esc(sp.go) + ' →</span></a>';
    }
    h += '</div></aside>';
    return h;
  }

  /* ---------- tarot + tabs + report assembly ---------- */
  function renderReport(rep) {
    var u = C.ui;
    var root = $('#report');
    var html = '<div id="consent-notice" class="consent-notice" hidden></div>';
    html += '<div class="wf-tabs" role="tablist" aria-label="' + esc(u.tabs.west) + '">' +
      '<button type="button" class="wf-tab is-on" role="tab" id="tabbtn-west" aria-selected="true" aria-controls="tab-west" data-tab="west">' + esc(u.tabs.west) + '</button>' +
      '<button type="button" class="wf-tab" role="tab" id="tabbtn-east" aria-selected="false" aria-controls="tab-east" data-tab="east">' + esc(u.tabs.east) + '</button>' +
      '</div>';
    html += '<div class="wf-panel" id="tab-west" role="tabpanel" aria-labelledby="tabbtn-west">' + renderWestern(rep) + '</div>';
    html += '<div class="wf-panel" id="tab-east" role="tabpanel" aria-labelledby="tabbtn-east" hidden>' + renderEastern(rep) + '</div>';

    // tarot cross-link
    html += '<section class="tarot-cross" id="tarot-cross" aria-label="' + esc(u.tarot.label) + '">' +
      '<div class="tarot-cross__txt"><span class="tarot-cross__eyebrow">🔮 ' + esc(u.tarot.label) + '</span>' +
      '<h2>' + esc(u.tarot.title) + '</h2><p>' + esc(u.tarot.sub) + '</p></div>' +
      '<a class="btn tarot-cross__cta" href="' + '../../tarot/' + esc(LANG) + '/">' + esc(u.tarot.cta) + '</a></section>';

    // Tier 1 internal recommendation spider (own free services - no AD)
    html += renderSpider();

    // reviews
    html += '<section class="sec revbox" id="reviews" data-slug="fortune-' + esc(LANG) + '" aria-label="' + esc(u.reviews.title) + '">' +
      '<h2 class="sec__h"><span class="dot"></span>' + esc(u.reviews.title) + '</h2>' +
      '<p class="sec__lead small">' + esc(u.reviews.sub) + '</p>' +
      '<div class="rev-sum" data-rev-sum="1">' + esc(u.reviews.loading) + '</div>' +
      '<div class="rev-list" data-rev-list="1"></div>' +
      '<div class="rev-form" data-rev-form="1">' +
      '<div class="rev-stars" role="group" aria-label="' + esc(u.reviews.title) + '">' +
      [1, 2, 3, 4, 5].map(function (n) { return '<button type="button" class="revstar" data-star="' + n + '" aria-label="' + esc(t(u.reviews.starAria, { n: n })) + '">★</button>'; }).join('') +
      '</div>' +
      '<div class="rev-row"><input type="text" class="rev-input" maxlength="200" placeholder="' + esc(u.reviews.ph) + '" aria-label="' + esc(u.reviews.inputAria) + '">' +
      '<button type="button" class="btn rev-send" data-rev-send="1">' + esc(u.reviews.send) + '</button></div>' +
      '<p class="rev-msg" data-rev-msg="1" aria-live="polite"></p></div>' +
      '<button type="button" class="rev-more btn btn--ghost" data-rev-more="1" hidden>' + esc(u.reviews.more) + '</button>' +
      '</section>';

    root.innerHTML = html;

    // tab events
    $$('.wf-tab', root).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var which = btn.getAttribute('data-tab');
        $$('.wf-tab', root).forEach(function (b) { var on = b === btn; b.classList.toggle('is-on', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); });
        $('#tab-west', root).hidden = which !== 'west';
        $('#tab-east', root).hidden = which !== 'east';
      });
    });
    var again = $('#btn-again');
    if (again) again.addEventListener('click', function () { var card = $('#form-card'); if (card) card.scrollIntoView({ behavior: 'smooth', block: 'start' }); });

    mountReviews(root);
    renderAds();
    /* 2026-12-24 — AI 정밀 인생 상담 문맥 맞춤 카드 (무료: 섹션 사이 3장 + 끝 1장 · 구독자/광고없음: 끝 1장만) */
    try { if (g.ConsultPromo && g.ConsultPromo.mount) g.ConsultPromo.mount(root, { topic: 'general' }); } catch (eCP) {}
    if(g.KPG5) g.KPG5.mountShare(root,{kind:'fortune'});
  }

  /* ---------- Reviews (real D1 only, zero fake numbers) ---------- */
  var API = (g.KORENART_REVIEWS_API_BASE || 'https://korenart-reviews-api.korenart2030.workers.dev/api').replace(/\/+$/, '');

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

  function mountReviews(root) {
    var box = $('.revbox', root); if (!box) return;
    var slug = box.getAttribute('data-slug');
    var sumEl = $('[data-rev-sum]', box), listEl = $('[data-rev-list]', box), msgEl = $('[data-rev-msg]', box);
    var moreBtn = $('[data-rev-more]', box), sendBtn = $('[data-rev-send]', box), input = $('.rev-input', box);
    var state = { rating: 0, offset: 0, list: [], total: 0, hasMore: false, sending: false };
    function paintStars() { $$('.revstar', box).forEach(function (b) { b.classList.toggle('is-on', parseInt(b.getAttribute('data-star'), 10) <= state.rating); }); }
    $$('.revstar', box).forEach(function (b) {
      b.addEventListener('click', function () { state.rating = parseInt(b.getAttribute('data-star'), 10); paintStars(); });
    });
    function paintSum() {
      if (state.total > 0) sumEl.textContent = t(C.ui.reviews.summary, { avg: (state.avg || 0).toFixed(1), n: state.total });
      else sumEl.textContent = C.ui.reviews.empty;
    }
    function __rvReplyHtml(rp) {
      var isAuthor = String(rp.author_type || 'admin') === 'author';
      var D = RVR[LANG] || RVR.ko;
      var dt = rp.created_at ? fmtDate(new Date(rp.created_at), { year: 'numeric', month: 'short', day: 'numeric' }) : '';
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
        var dt = r.created_at ? fmtDate(new Date(r.created_at), { year: 'numeric', month: 'short', day: 'numeric' }) : '';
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
      fetch(API + '/reviews?slug=' + encodeURIComponent(slug) + '&limit=3&offset=' + state.offset + '&lang=' + encodeURIComponent(LANG) + '&_t=' + Date.now(), { method: 'GET', cache: 'no-store', headers: __lh })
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
      if (!state.rating) { msgEl.textContent = C.ui.reviews.rate; return; }
      if (!comment) { input.focus(); return; }
      state.sending = true; sendBtn.disabled = true;
      fetch(API + '/reviews', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ slug: slug, lang: LANG, rating: state.rating, nickname: '', comment: comment })
      }).then(function (r) { return r.json().then(function (j) { return { st: r.status, j: j }; }); })
        .then(function (res) {
          if (res.j && res.j.ok) {
            var rv = res.j.review || { rating: state.rating, comment: comment, created_at: new Date().toISOString(), nickname: '' };
            state.list.unshift(rv); state.offset = state.list.length;
            if (res.j.summary) { state.total = Number(res.j.summary.review_count) || state.total + 1; state.avg = Number(res.j.summary.average_rating) || state.avg; }
            else { state.total += 1; }
            paintSum(); paintList();
            input.value = ''; state.rating = 0; paintStars();
            msgEl.textContent = C.ui.reviews.thanks;
          } else {
            msgEl.textContent = (res.st === 429) ? C.ui.reviews.rate : C.ui.reviews.err;
          }
        })
        .catch(function () { msgEl.textContent = C.ui.reviews.err; })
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
      fetch(API + path, { method: 'POST', headers: hdrs, body: JSON.stringify({ text: text }) })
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
      fetch(API + '/admin/me', { method: 'GET', headers: { 'Authorization': 'Bearer ' + tk, 'Accept': 'application/json' }, cache: 'no-store' })
        .then(function (r) { return r.json().catch(function () { return null; }); })
        .then(function (j) { if (j && j.ok) { __rvAdmin.on = true; __rvAdmin.tok = tk; if (state.list.length) paintList(); } })
        .catch(function () {});
    })();
  }

  /* ---------- CJ offers (de/fr/es only — preserved exactly) ---------- */
  function renderCjOffers() {
    var cj = C.cj || (C.ui && C.ui.cj);
    if (!cj || !cj.items || !cj.items.length) return;
    if (doc.getElementById('cj-offers')) return;
    var isGk = /(^|\.)gameok\.net$/i.test(location.hostname || '');
    var pid = isGk ? '101966187' : '101966186';
    function urlOf(it) { var u = (isGk && it.urlGameok) ? it.urlGameok : it.url; return String(u || '').replace(/\{PID\}/g, pid); }
    var host = doc.createElement('section');
    host.className = 'cj-box'; host.id = 'cj-offers'; host.setAttribute('data-cj', '1');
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

  /* ---------- Ads (AdSense — same config as before) ---------- */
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
      var lbl = el('span', 'adlbl', esc(C.ui.adLabel)); lbl.setAttribute('aria-hidden', 'true');
      var ins = doc.createElement('ins'); ins.className = 'adsbygoogle'; ins.style.display = 'block';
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
      try { (g.adsbygoogle = g.adsbygoogle || []).push({}); } catch (e) {}
      /* 2026-12-24 (#70116) — 규칙 #34: unfilled 즉시 / 9초까지 안 채워지면 자리까지 접는다 */
      try {
        var moA = new MutationObserver(function () {
          var stA = ins.getAttribute('data-ad-status');
          if (stA === 'filled') { host.setAttribute('data-mz-state', 'filled'); try { moA.disconnect(); } catch (e0) { } }
          else if (stA === 'unfilled') { collapseAdSlot(host); try { moA.disconnect(); } catch (e1) { } }
        });
        moA.observe(ins, { attributes: true, attributeFilter: ['data-ad-status'] });
      } catch (eM) { }
      setTimeout(function () {
        var st = ins.getAttribute('data-ad-status');
        if (st === 'filled' || (ins.querySelector && ins.querySelector('iframe'))) host.setAttribute('data-mz-state', 'filled');
        else collapseAdSlot(host);
      }, 9000);
    });
  }

  var state = { report: null };

  function initChrome() {
    var tb = $('#themebtn');
    if (tb) tb.addEventListener('click', function () {
      var root = doc.documentElement;
      var cur = root.getAttribute('data-theme') || (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
      root.setAttribute('data-theme', cur === 'dark' ? 'light' : 'dark');
    });
    var tt = $('#toTop');
    if (tt) tt.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
    var ag = $('#btn-again');
    if (ag) ag.addEventListener('click', function () { var card = $('#form-card'); if (card) card.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  }

  /* Zero-Hanja on Western pages: the shared master frame renders language links as
     native scripts for the Japanese and Chinese links. Rewrite only their link text for these 4 locales. */
  var LANG_SHORT = {
    en: { ja: 'Japanese', zh: 'Chinese (Trad.)' },
    de: { ja: 'Japanisch', zh: 'Chinesisch' },
    fr: { ja: 'Japonais', zh: 'Chinois' },
    es: { ja: 'Japonés', zh: 'Chino' }
  };
  function sanitizeLangLinks() {
    var m = LANG_SHORT[LANG] || LANG_SHORT.en;
    $$('a[data-mpf-lang-btn="ja"], .langbar__btn[hreflang="ja"]').forEach(function (a) { if (a.textContent !== m.ja) a.textContent = m.ja; });
    $$('a[data-mpf-lang-btn="zh"], .langbar__btn[hreflang="zh-Hant"]').forEach(function (a) { if (a.textContent !== m.zh) a.textContent = m.zh; });
  }


  /* ---------- 2026-12-23 #13 — 12별자리(Sun sign) 칩: 탭하면 Sun 특성 미리보기 모달 → 출생정보 입력으로 유도 ---------- */
  var ZS_UI = {
    en: { title: '12 Zodiac Signs — tap yours for a free preview', sub: 'A 10-second look at your Sun sign. Want the full Big 3 (Sun · Moon · Rising) and your 2026–2027 outlook? Enter your birth date below.',
      sunLabel: '{name} Sun', dots: 'Mar 21 – Apr 19|Apr 20 – May 20|May 21 – Jun 20|Jun 21 – Jul 22|Jul 23 – Aug 22|Aug 23 – Sep 22|Sep 23 – Oct 22|Oct 23 – Nov 21|Nov 22 – Dec 21|Dec 22 – Jan 19|Jan 20 – Feb 18|Feb 19 – Mar 20',
      cta: 'Get my full Big 3 chart →', close: 'Close', hint: 'Tap below to pick your birth date — free trial.', aria: '12 zodiac signs' },
    de: { title: 'Die 12 Sternzeichen — tippe auf deins für eine Gratis-Vorschau', sub: 'Ein 10-Sekunden-Blick auf dein Sonnenzeichen. Lust auf die vollen Big 3 (Sonne · Mond · Aszendent) und deinen Ausblick 2026–2027? Gib unten dein Geburtsdatum ein.',
      sunLabel: '{name}-Sonne', dots: '21.3. – 19.4.|20.4. – 20.5.|21.5. – 20.6.|21.6. – 22.7.|23.7. – 22.8.|23.8. – 22.9.|23.9. – 22.10.|23.10. – 21.11.|22.11. – 21.12.|22.12. – 19.1.|20.1. – 18.2.|19.2. – 20.3.',
      cta: 'Meine vollen Big 3 berechnen →', close: 'Schließen', hint: 'Tippe unten auf dein Geburtsdatum — kostenlos, kostenlos testen.', aria: '12 Sternzeichen' },
    fr: { title: 'Les 12 signes du zodiaque — touchez le vôtre pour un aperçu gratuit', sub: 'Un aperçu en 10 secondes de votre signe solaire. Envie des trois piliers complets (Soleil · Lune · Ascendant) et de votre perspective 2026–2027 ? Saisissez votre date de naissance ci-dessous.',
      sunLabel: 'Soleil en {name}', dots: '21 mars – 19 avr.|20 avr. – 20 mai|21 mai – 20 juin|21 juin – 22 juil.|23 juil. – 22 août|23 août – 22 sept.|23 sept. – 22 oct.|23 oct. – 21 nov.|22 nov. – 21 déc.|22 déc. – 19 janv.|20 janv. – 18 févr.|19 févr. – 20 mars',
      cta: 'Obtenir mon thème complet →', close: 'Fermer', hint: 'Touchez ci-dessous pour choisir votre date de naissance — gratuit, essai gratuit.', aria: '12 signes du zodiaque' },
    es: { title: 'Los 12 signos del zodiaco — toca el tuyo para una vista gratuita', sub: 'Un vistazo de 10 segundos a tu signo solar. ¿Quieres tus Big 3 completos (Sol · Luna · Ascendente) y tu panorama 2026–2027? Introduce tu fecha de nacimiento abajo.',
      sunLabel: 'Sol en {name}', dots: '21 mar – 19 abr|20 abr – 20 may|21 may – 20 jun|21 jun – 22 jul|23 jul – 22 ago|23 ago – 22 sep|23 sep – 22 oct|23 oct – 21 nov|22 nov – 21 dic|22 dic – 19 ene|20 ene – 18 feb|19 feb – 20 mar',
      cta: 'Ver mi carta completa →', close: 'Cerrar', hint: 'Toca abajo para elegir tu fecha de nacimiento — gratis, prueba gratis.', aria: '12 signos del zodiaco' }
  };
  function zsUi() { return ZS_UI[LANG] || ZS_UI.en; }
  var zsLastFocus = null;
  function closeZsignModal() {
    var ov = doc.getElementById('zs-modal');
    if (!ov) return;
    try { ov.parentNode.removeChild(ov); } catch (e) {}
    try { if (zsLastFocus && zsLastFocus.focus) zsLastFocus.focus(); } catch (e2) {}
    zsLastFocus = null;
  }
  function openZsignModal(idx) {
    var C2 = g.WESTERN_CONTENT && g.WESTERN_CONTENT[LANG];
    if (!C2 || !C2.signs || !C2.signs[idx]) return;
    var sg = C2.signs[idx], Z = zsUi();
    var dots = String(Z.dots || '').split('|');
    closeZsignModal();
    zsLastFocus = doc.activeElement;
    var ov = el('div', 'zs-ov'); ov.id = 'zs-modal'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-labelledby', 'zs-title');
    var box = el('div', 'zs-box');
    var x = el('button', 'zs-x', '✕'); x.type = 'button'; x.setAttribute('aria-label', Z.close);
    x.addEventListener('click', closeZsignModal);
    var sym = el('div', 'zs-sym', sg.symbol); sym.setAttribute('aria-hidden', 'true');
    var h = el('h3', 'zs-name', sg.name); h.id = 'zs-title';
    var dr = el('div', 'zs-date', dots[idx] || '');
    var kws = el('div', 'zs-kws');
    (sg.keywords || []).forEach(function (k) { kws.appendChild(el('span', 'zs-kw', cap(k))); });
    var sunH = el('div', 'zs-sunh', String(Z.sunLabel).replace('{name}', sg.name));
    var sunP = el('p', 'zs-sun', sg.sun);
    var cta = el('button', 'zs-cta', Z.cta); cta.type = 'button';
    cta.addEventListener('click', function () {
      closeZsignModal();
      try {
        var card = doc.getElementById('form-card');
        if (card && card.scrollIntoView) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
        var y = doc.getElementById('birth-year'); if (y && y.focus) setTimeout(function () { try { y.focus({ preventScroll: true }); } catch (e) {} }, 350);
      } catch (e) {}
    });
    var hint = el('p', 'zs-hint', Z.hint);
    [x, sym, h, dr, kws, sunH, sunP, cta, hint].forEach(function (n) { box.appendChild(n); });
    ov.appendChild(box);
    ov.addEventListener('click', function (ev) { if (ev.target === ov) closeZsignModal(); });
    doc.body.appendChild(ov);
    try { cta.focus({ preventScroll: true }); } catch (e) {}
  }
  function renderZodiacShelf() {
    try {
      var C2 = g.WESTERN_CONTENT && g.WESTERN_CONTENT[LANG];
      if (!C2 || !C2.signs || !C2.signs.length) return;
      if (doc.getElementById('zsign-card')) return;
      var Z = zsUi();
      var sec = el('section', 'card zsign-card'); sec.id = 'zsign-card';
      sec.setAttribute('aria-label', Z.aria);
      var ttl = el('h2', 'zsign-title', Z.title);
      var sub = el('p', 'zsign-sub', Z.sub);
      var grid = el('div', 'zsign-grid'); grid.setAttribute('role', 'group'); grid.setAttribute('aria-label', Z.aria);
      C2.signs.forEach(function (sg, i) {
        var b = el('button', 'zsign-chip'); b.type = 'button';
        b.setAttribute('data-zsign', String(i));
        b.setAttribute('aria-label', sg.name + ' — ' + (String(Z.sunLabel).replace('{name}', sg.name)));
        b.appendChild(el('span', 'zsign-sym', sg.symbol));
        b.appendChild(el('span', 'zsign-nm', sg.name));
        b.addEventListener('click', function () { openZsignModal(i); });
        grid.appendChild(b);
      });
      sec.appendChild(ttl); sec.appendChild(sub); sec.appendChild(grid);
      var anchor = doc.getElementById('form-card');
      if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(sec, anchor);
      else { var mainEl = doc.querySelector('main') || doc.body; mainEl.insertBefore(sec, mainEl.firstChild); }
    } catch (e) {}
  }
  doc.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && doc.getElementById('zs-modal')) closeZsignModal(); });

  doc.addEventListener('DOMContentLoaded', function () {
    initForm();
    initChrome();
    renderZodiacShelf();
    renderCjOffers();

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
      $('#birth-year').value = String(inp.y);
      $('#birth-month').value = String(inp.m);
      syncDays();
      $('#birth-day').value = String(inp.d);
      var tm = $('input[name="tmode"][value="' + (inp.timeUnknown ? 'unknown' : 'known') + '"]');
      if (tm) { tm.checked = true; syncTimeMode(); }
      if (!inp.timeUnknown) { $('#birth-time').value = pad2(Number(inp.hour) || 0) + ':' + pad2(Number(inp.minute) || 0); }
      var gR = $('input[name="gender"][value="' + (inp.gender === 'female' ? 'female' : 'male') + '"]'); if (gR) gR.checked = true;
      try {
        var tzSel = $('#birth-tz');
        if (tzSel && inp.tz !== undefined && inp.tz !== null && !isNaN(Number(inp.tz))) {
          var tvz = String(Number(inp.tz));
          for (var i = 0; i < tzSel.options.length; i++) { if (tzSel.options[i].value === tvz) { tzSel.value = tvz; break; } }
        }
        var dc = $('#dst-check'); if (dc) dc.checked = !!inp.dst;
        var bp = $('#birth-place');
        if (bp && inp.city) { for (var k = 0; k < CITIES.length; k++) { if (CITIES[k].n === inp.city) { bp.value = String(k); break; } } }
      } catch (e0) {}
      var ck = $('#consent'); if (ck) ck.checked = false;
      setTimeout(function () { try { onSubmit({ preventDefault: function () {} }); } catch (e) {} }, 60);
    } catch (e) {}
  }

    /* 2026-12-24 (#70116) — 첫 화면(입력 폼) 광고 0: renderAds() 는 renderReport() 끝에서만 호출한다 */
    sanitizeLangLinks();
    try {
      var mo = new MutationObserver(function () { sanitizeLangLinks(); });
      mo.observe(doc.body, { childList: true, subtree: true });
    } catch (e) {}
    setTimeout(sanitizeLangLinks, 400);
    setTimeout(sanitizeLangLinks, 1500);
    maybeReplay();
    if(window.KPG5)maybeWho();else setTimeout(maybeWho,0);
  });

  g.WesternFortuneApp = { state: state, analyze: E.analyze };
})(typeof window !== 'undefined' ? window : globalThis);
