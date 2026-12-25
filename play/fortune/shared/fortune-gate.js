/* Fortune summaries, detailed readings and printing. */
(function (g) {
  'use strict';
  var doc = document;
  var LANG = String(doc.documentElement.getAttribute('lang') || 'ko').toLowerCase().slice(0, 2);
  if (LANG === 'zh') LANG = 'zh';
  if (['ko', 'en', 'ja', 'zh', 'de', 'fr', 'es'].indexOf(LANG) < 0) LANG = 'ko';

  var COST = 3;
  var G = {
    ko: {
      preLead: '📄 요약은 무료입니다. 상세 풀이 전체 + 광고·제휴·홍보 없는 깔끔한 A4 인쇄/PDF 저장 = 열람권 3장',
      convLine: '👑 구독자는 광고·제휴·홍보 없는 무제한 열람 + A4 사주 결과지 인쇄/PDF 무제한.',
      truthLine: '전자책 파일(PDF·EPUB) 다운로드: 단권 구매 = 그 책 평생 소장 · 월 구독 = 매달 1권 · 연 구독 = 구독 즉시 보너스 1권 + 매달 1권(연 총 13권) 소장 다운로드.',
      lockTag: '상세 풀이 · 열람권 3장',
      lockTitle: '상세 풀이 전체 + A4 인쇄/PDF 저장',
      todayLabel: '오늘의 핵심 한 줄 (무료)',
      todayTpl: '{date} · {score}점 {tier} — {short}: {one}',
      lockDesc: '열람권 3장으로 상세 풀이 전체를 열고, 광고·제휴·홍보 없는 깔끔한 A4 결과지로 인쇄하거나 PDF로 저장하세요. 같은 생년월일·시로 다시 보거나 인쇄해도 추가 차감은 없습니다.',
      unlockBtn: '🔓 열람권 3장으로 상세 풀이 + A4 인쇄/PDF 열기',
      unlockVip: '👑 VIP 무제한 — 상세 풀이 + A4 인쇄/PDF 바로 보기',
      unlockedPaid: '✓ 열람 완료 — 이 생년월일·시는 다시 봐도 추가 차감 없음',
      unlockedVip: '👑 VIP 무제한 열람 중 — 열람권 차감 없음',
      needMore: '열람권이 {n}장 부족합니다 (보유 {have}장). 무료 열람권을 더 받거나 구독하면 바로 열 수 있습니다.',
      printBtn: '🖨️ A4 인쇄 / PDF 저장',
      source: '출처 · KORENART · korenart.kr'
    },
    en: {
      preLead: '📄 The summary is free. Full detailed reading + clean A4 print / PDF save with zero ads, zero affiliate links and zero promos = 3 tickets',
      convLine: '👑 Subscribers get unlimited ad-free, affiliate-free and promo-free access, including A4 Fortune Print/PDF.',
      truthLine: 'eBook file (PDF/EPUB) downloads: single book = yours forever · monthly = 1 book per month · annual = 1 bonus book instantly on subscribing + 1 every month (13 a year).',
      lockTag: 'Detailed reading · 3 tickets',
      lockTitle: 'Full detailed reading + A4 Print / PDF save',
      todayLabel: 'Today at a glance (free)',
      todayTpl: 'Today · Sun in {sun} · Moon in {moon}',
      lockDesc: 'Spend 3 tickets to open the full detailed reading and print or save a clean A4 result sheet with no ads, no affiliate links and no promos. The same birth date & time stays free to view or print again — no second charge.',
      unlockBtn: '🔓 Unlock full reading + A4 Print/PDF — 3 tickets',
      unlockVip: '👑 VIP Unlimited — open the full reading + A4 Print/PDF now',
      unlockedPaid: '✓ Unlocked — this birth date & time stays free to view and print again',
      unlockedVip: '👑 VIP Unlimited — no tickets used',
      needMore: 'You need {n} more tickets (you have {have}). Get free tickets below or subscribe to open it right away.',
      printBtn: '🖨️ Print A4 / Save as PDF',
      source: 'Source · KORENART · korenart.kr'
    },
    ja: {
      preLead: '📄 要約は無料です。詳細鑑定の全文 + 広告・提携・宣伝なしのきれいな A4 印刷／PDF 保存 = 閲覧券 3枚',
      convLine: '👑 購読者は広告・提携・宣伝なしの無制限閲覧 + A4 鑑定結果の印刷／PDF が無制限。',
      truthLine: '電子書籍ファイル（PDF・EPUB）のダウンロード：単冊購入＝その本を永久保存・月額プラン＝毎月1冊・年額プラン＝購読ですぐボーナス1冊＋毎月1冊（年間合計13冊）保存ダウンロード。',
      lockTag: '詳細鑑定 · 閲覧券 3枚',
      lockTitle: '詳細鑑定の全文 + A4 印刷／PDF 保存',
      todayLabel: '今日のひとこと（無料）',
      todayTpl: '{date} · {score}点 {tier} — {short}：{one}',
      lockDesc: '閲覧券 3枚で詳細鑑定の全文が開き、広告・提携・宣伝ゼロのきれいな A4 結果用紙で印刷・PDF 保存ができます。同じ生年月日・時刻なら再表示・再印刷しても追加消費はありません。',
      unlockBtn: '🔓 閲覧券 3枚で詳細鑑定 + A4 印刷／PDF を開く',
      unlockVip: '👑 VIP 無制限 — 詳細鑑定 + A4 印刷／PDF を今すぐ開く',
      unlockedPaid: '✓ 閲覧済み — この生年月日・時刻は再表示・再印刷しても無料',
      unlockedVip: '👑 VIP 無制限 — 閲覧券消費なし',
      needMore: '閲覧券が {n}枚 足りません（現在 {have}枚）。下で無料受け取り、または購読ですぐに開けます。',
      printBtn: '🖨️ A4 印刷／PDF 保存',
      source: '出典 · KORENART · korenart.kr'
    },
    zh: {
      preLead: '📄 摘要免費。完整詳細解讀 + 無廣告・無聯盟・無宣傳的乾淨 A4 列印／PDF 儲存 = 閱覽券 3 張',
      convLine: '👑 訂閱者可享無廣告、無聯盟、無宣傳的無限閱覽 + A4 命盤結果列印／PDF 無限使用。',
      truthLine: '電子書檔案（PDF・EPUB）下載：單冊購買＝該書永久保存・月繳方案＝每月 1 本・年繳方案＝訂閱即送贈品 1 本＋每月 1 本（全年共 13 本）下載保存。',
      lockTag: '詳細解讀 · 閱覽券 3 張',
      lockTitle: '完整詳細解讀 + A4 列印／PDF 儲存',
      todayLabel: '今日重點一句（免費）',
      todayTpl: '{date} · {score}分 {tier} — {short}：{one}',
      lockDesc: '使用閱覽券 3 張即可開啟完整詳細解讀，並以零廣告、零聯盟、零宣傳的乾淨 A4 結果紙列印或儲存 PDF。同一出生年月日・時再次查看或列印不會重複扣券。',
      unlockBtn: '🔓 用閱覽券 3 張開啟完整解讀 + A4 列印／PDF',
      unlockVip: '👑 VIP 無限 — 立即開啟完整解讀 + A4 列印／PDF',
      unlockedPaid: '✓ 已解鎖 — 此出生年月日・時再次查看、列印皆免費',
      unlockedVip: '👑 VIP 無限閱覽中 — 不扣閱覽券',
      needMore: '還差 {n} 張閱覽券（目前有 {have} 張）。可在下方免費領取，或訂閱後立即開啟。',
      printBtn: '🖨️ A4 列印／儲存 PDF',
      source: '來源 · KORENART · korenart.kr'
    },
    de: {
      preLead: '📄 Die Zusammenfassung ist gratis. Vollständige ausführliche Deutung + sauberer A4-Druck / PDF-Speichern ohne Werbung, ohne Partnerlinks und ohne Aktionen = 3 Pässe',
      convLine: '👑 Abonnenten erhalten unbegrenzt werbe-, partner- und aktionsfreien Zugang inklusive A4-Horoskop-Druck/PDF.',
      truthLine: 'E-Book-Datei (PDF/EPUB)-Downloads: Einzelkauf = für immer · Monatsabo = 1 Buch pro Monat · Jahresabo = 1 Bonus-Buch sofort beim Abschluss + 1 Buch pro Monat (13 pro Jahr).',
      lockTag: 'Ausführliche Deutung · 3 Pässe',
      lockTitle: 'Vollständige ausführliche Deutung + A4-Druck/PDF',
      todayLabel: 'Heute auf einen Blick (gratis)',
      todayTpl: 'Heute · Sonne in {sun} · Mond in {moon}',
      lockDesc: 'Mit 3 Pässen öffnen Sie die vollständige ausführliche Deutung und drucken oder speichern ein sauberes A4-Ergebnisblatt ohne Werbung, Partnerlinks und Aktionen. Dasselbe Geburtsdatum & dieselbe Uhrzeit bleiben zum erneuten Ansehen und Drucken gratis – keine zweite Abbuchung.',
      unlockBtn: '🔓 Ausführliche Deutung + A4-Druck/PDF freischalten — 3 Pässe',
      unlockVip: '👑 VIP Unbegrenzt — ausführliche Deutung + A4-Druck/PDF sofort öffnen',
      unlockedPaid: '✓ Freigeschaltet – dieses Geburtsdatum & diese Uhrzeit bleiben gratis',
      unlockedVip: '👑 VIP Unbegrenzt — keine Pässe verbraucht',
      needMore: 'Es fehlen {n} Pässe (Sie haben {have}). Holen Sie sich unten gratis Pässe oder abonnieren Sie, um sofort zu öffnen.',
      printBtn: '🖨️ A4 drucken / als PDF speichern',
      source: 'Quelle · KORENART · korenart.kr'
    },
    fr: {
      preLead: '📄 Le résumé est gratuit. Lecture détaillée complète + impression A4 / enregistrement PDF propre, sans publicité, sans liens d’affiliation et sans promotion = 3 passes',
      convLine: '👑 Les abonnés bénéficient d’un accès illimité sans publicité, sans affiliation et sans promotion, y compris l’impression A4 du thème / PDF.',
      truthLine: 'Téléchargement des fichiers e-book (PDF/EPUB) : achat à l’unité = à vie · mensuel = 1 livre par mois · annuel = 1 livre bonus dès l’abonnement + 1 par mois (13 par an).',
      lockTag: 'Lecture détaillée · 3 passes',
      lockTitle: 'Lecture détaillée complète + impression A4 / PDF',
      todayLabel: 'L’essentiel du jour (gratuit)',
      todayTpl: 'Aujourd’hui · Soleil en {sun} · Lune en {moon}',
      lockDesc: '3 passes ouvrent la lecture détaillée complète et permettent d’imprimer ou d’enregistrer une feuille A4 propre, sans publicité, sans lien d’affiliation et sans promotion. Même date et heure de naissance : l’affichage et l’impression restent gratuits, sans second débit.',
      unlockBtn: '🔓 Débloquer la lecture complète + A4 / PDF — 3 passes',
      unlockVip: '👑 VIP Illimité — ouvrir la lecture complète + A4 / PDF maintenant',
      unlockedPaid: '✓ Débloqué — cette date et heure de naissance restent gratuites',
      unlockedVip: '👑 VIP Illimité — aucun passe utilisé',
      needMore: 'Il manque {n} passes (vous en avez {have}). Obtenez-en gratuitement ci-dessous ou abonnez-vous pour ouvrir tout de suite.',
      printBtn: '🖨️ Imprimer A4 / Enregistrer en PDF',
      source: 'Source · KORENART · korenart.kr'
    },
    es: {
      preLead: '📄 El resumen es gratis. Lectura detallada completa + impresión A4 / guardar en PDF limpio, sin anuncios, sin enlaces de afiliado y sin promociones = 3 pases',
      convLine: '👑 Los suscriptores tienen acceso ilimitado sin anuncios, sin afiliación y sin promociones, incluida la impresión A4 de la carta / PDF.',
      truthLine: 'Descarga de archivos de e-book (PDF/EPUB): compra individual = para siempre · mensual = 1 libro al mes · anual = 1 libro de regalo al suscribirse + 1 al mes (13 al año).',
      lockTag: 'Lectura detallada · 3 pases',
      lockTitle: 'Lectura detallada completa + impresión A4 / PDF',
      todayLabel: 'Lo esencial de hoy (gratis)',
      todayTpl: 'Hoy · Sol en {sun} · Luna en {moon}',
      lockDesc: 'Con 3 pases se abre la lectura detallada completa y podrás imprimir o guardar una hoja A4 limpia con cero anuncios, cero enlaces de afiliado y cero promociones. La misma fecha y hora de nacimiento sigue gratis al volver a verla o imprimirla: no se cobra dos veces.',
      unlockBtn: '🔓 Desbloquear lectura completa + A4 / PDF — 3 pases',
      unlockVip: '👑 VIP Ilimitado — abrir la lectura completa + A4 / PDF ahora',
      unlockedPaid: '✓ Desbloqueado — esta fecha y hora de nacimiento siguen gratis',
      unlockedVip: '👑 VIP Ilimitado — sin usar pases',
      needMore: 'Faltan {n} pases (tienes {have}). Consigue pases gratis abajo o suscríbete para abrirlo al instante.',
      printBtn: '🖨️ Imprimir A4 / Guardar en PDF',
      source: 'Fuente · KORENART · korenart.kr'
    }
  };
  var T = G[LANG] || G.ko;

  /* ── 2026-12-24 — 요약본 맨 끝 CTA 1개 (7개국 현지어 · 단일언어) ── */
  var CTA = {
    ko: { tag: '정밀 분석 · 열람권 3장', title: '정밀 분석 전체 보기 + A4 인쇄/PDF 저장', btn: '정밀 분석 전체 보기 + A4 인쇄/PDF 저장', btnVip: '정밀 분석 전체 보기 + A4 인쇄/PDF 저장 — 구독자 무제한', sub: '열람권 3장 · 구독자는 광고·제휴·홍보 없는 무제한', vaultLink: '📚 내 보관함에 영구 보관 →', saved: '내 보관함에 저장됨' },
    en: { tag: 'Detailed analysis · 3 tickets', title: 'View the full detailed analysis + A4 Print / PDF save', btn: 'View full detailed analysis + A4 Print/PDF', btnVip: 'View full detailed analysis + A4 Print/PDF — Subscriber Unlimited', sub: '3 tickets · Subscribers: unlimited with no ads, affiliate links or promos', vaultLink: '📚 Saved forever in My Vault →', saved: 'Saved in My Vault' },
    ja: { tag: '詳細鑑定 · 閲覧券 3枚', title: '詳細鑑定の全文を見る + A4 印刷／PDF 保存', btn: '詳細鑑定の全文を見る + A4 印刷／PDF', btnVip: '詳細鑑定の全文を見る + A4 印刷／PDF — 購読者は無制限', sub: '閲覧券 3枚 · 購読者は広告・提携・宣伝なしの無制限', vaultLink: '📚 マイ保管庫に永久保存 →', saved: 'マイ保管庫に保存済み' },
    zh: { tag: '詳細解讀 · 閱覽券 3 張', title: '查看完整詳細解讀 + A4 列印／PDF 儲存', btn: '查看完整詳細解讀 + A4 列印／PDF', btnVip: '查看完整詳細解讀 + A4 列印／PDF — 訂閱者無限', sub: '閱覽券 3 張 · 訂閱者可享無廣告、無聯盟、無宣傳的無限閱覽', vaultLink: '📚 永久保存在我的保管庫 →', saved: '已保存至我的保管庫' },
    de: { tag: 'Ausführliche Deutung · 3 Pässe', title: 'Vollständige ausführliche Deutung ansehen + A4-Druck/PDF speichern', btn: 'Vollständige Deutung ansehen + A4-Druck/PDF', btnVip: 'Vollständige Deutung ansehen + A4-Druck/PDF — Abonnenten unbegrenzt', sub: '3 Pässe · Abonnenten: unbegrenzt ohne Werbung, Partnerlinks oder Aktionen', vaultLink: '📚 Dauerhaft in „Mein Tresor“ gespeichert →', saved: 'In „Mein Tresor“ gespeichert' },
    fr: { tag: 'Lecture détaillée · 3 passes', title: 'Voir la lecture détaillée complète + impression A4 / PDF', btn: 'Voir la lecture complète + A4 / PDF', btnVip: 'Voir la lecture complète + A4 / PDF — abonnés illimité', sub: '3 passes · Abonnés : illimité sans publicité, affiliation ni promotion', vaultLink: '📚 Conservé à vie dans « Mon coffre » →', saved: 'Enregistré dans « Mon coffre »' },
    es: { tag: 'Lectura detallada · 3 pases', title: 'Ver la lectura detallada completa + impresión A4 / PDF', btn: 'Ver la lectura completa + A4 / PDF', btnVip: 'Ver la lectura completa + A4 / PDF — suscriptores ilimitado', sub: '3 pases · Suscriptores: ilimitado sin anuncios, afiliación ni promociones', vaultLink: '📚 Guardado para siempre en «Mi baúl» →', saved: 'Guardado en «Mi baúl»' }
  };
  function _cta() { return CTA[LANG] || CTA.ko; }

  var messages = {
    ko: ['로그인 후 상세 풀이 보기', '확인하지 못했습니다. 다시 시도해 주세요.', '출생 정보와 함께 내 보관함에 저장'],
    en: ['Sign in to view the full reading', 'Could not confirm. Please try again.', 'Save this reading and birth details to My Vault'],
    ja: ['ログインして詳細鑑定を見る', '確認できませんでした。もう一度お試しください。', '出生情報とともにマイ保管庫に保存'],
    zh: ['登入後查看詳細解讀', '無法確認，請再試一次。', '將解讀與出生資料一起存入我的保管庫'],
    de: ['Anmelden und vollständige Deutung ansehen', 'Bestätigung fehlgeschlagen. Bitte erneut versuchen.', 'Deutung und Geburtsdaten im Tresor speichern'],
    fr: ['Se connecter pour lire l’analyse complète', 'Vérification impossible. Veuillez réessayer.', 'Enregistrer la lecture et les données de naissance dans mon coffre'],
    es: ['Inicia sesión para ver la lectura completa', 'No se pudo confirmar. Vuelve a intentarlo.', 'Guardar la lectura y los datos de nacimiento en mi bóveda']
  }[LANG];
  var K_MTOKEN = 'korenart_member_token_v1';
  var API_BASE = String((g.KORENART_REVIEWS_API_BASE || 'https://korenart-reviews-api.korenart2030.workers.dev/api')).replace(/\/+$/, '');
  function memberToken() { try { return localStorage.getItem(K_MTOKEN) || ''; } catch (e) { return ''; } }
  function vaultUrl() { return 'https://korenart.kr/store/vault/' + (LANG === 'ko' ? '' : LANG + '/'); }
  async function saveVault() {
    var entry = cur;
    if (!authorized() || entry.saving || entry.saved) return;
    var turn = entry.turn;
    var button = entry.root.querySelector('[data-fx-save]');
    var note = entry.root.querySelector('[data-fx-vault-note]');
    var birth = entry.root.querySelector('#birth-line');
    var label = String((birth && birth.textContent) || entry.rpt.birthLine || '').trim();
    entry.saving = true;
    button.disabled = true;
    try {
      var response = await fetch(API_BASE + '/vault/fortune', {
        method: 'POST', cache: 'no-store', redirect: 'error',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + entry.owner },
        body: JSON.stringify({kind:entry.type,lang:LANG,key:entry.key,label:label.slice(0,150),input:entry.rpt.input})
      });
      var reply = await response.json();
      if (!current(entry, turn)) return;
      if (!response.ok || !reply || !reply.ok) throw new Error();
      entry.saved = true;
      doc.documentElement.setAttribute('data-fx-vault', 'saved');
      button.classList.add('fx-hidden');
      entry.root.querySelector('[data-fx-vault-link]').classList.remove('fx-hidden');
      note.textContent = _cta().saved;
    } catch (_) {
      if (current(entry, turn)) note.textContent = messages[1];
    } finally {
      if (current(entry, turn)) { entry.saving = false; button.disabled = false; }
    }
  }

  var DATE_LOCALE = { ko: 'ko-KR', ja: 'ja-JP', zh: 'zh-TW', en: 'en-US', de: 'de-DE', fr: 'fr-FR', es: 'es-ES' }[LANG] || 'en-US';

  /* ---------- tiny helpers ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function pad2(n) { n = parseInt(n, 10) || 0; return (n < 10 ? '0' : '') + n; }
  function fmt(tpl, vars) {
    return String(tpl == null ? '' : tpl).replace(/\{(\w+)\}/g, function (m, k) { return (vars && vars[k] !== undefined && vars[k] !== null) ? String(vars[k]) : m; });
  }
  function nowStr() {
    try { return new Intl.DateTimeFormat(DATE_LOCALE, { year: 'numeric', month: 'long', day: 'numeric' }).format(new Date()); }
    catch (e) { return new Date().toISOString().slice(0, 10); }
  }
  function mkEl(tag, cls, html) { var e = doc.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; }

  function total() {
    var ledger = g.KPTicketLedger;
    return memberToken() && ledger && ledger.total ? ledger.total() : 0;
  }
  async function fingerprint(key) {
    var data = new TextEncoder().encode(key);
    var bytes = new Uint8Array(await g.crypto.subtle.digest('SHA-256', data));
    return Array.from(bytes, function (n) { return n.toString(16).padStart(2, '0'); }).join('');
  }

  function readingKey(type, inp) {
    var gEl = doc.querySelector('input[name="gender"]:checked');
    var gender = (inp && inp.gender) || (gEl ? gEl.value : 'male');
    var cal = (inp && inp.calendar) || 'solar';
    var hp = 'na';
    if (inp && !inp.timeUnknown && inp.hour !== null && inp.hour !== undefined) hp = pad2(inp.hour) + ':' + pad2(inp.minute || 0);
    return [inp.y, pad2(inp.m), pad2(inp.d), hp, gender, cal, type].join('|');
  }

  /* ---------- free "today" one-liner (hook) ---------- */
  function eastToday(rpt) {
    try {
      var B = g.FortuneBuilder;
      var t = (B && typeof B.T === 'function') ? B.T(LANG) : null;
      var td = rpt.today; if (!td) return '';
      var d0 = td.domains && td.domains[0];
      var tierName = (t && t.tierNames && t.tierNames[td.overallTier]) || '';
      return fmt(T.todayTpl, { date: td.dateStr || '', score: td.overallScore, tier: tierName, short: d0 ? d0.short : '', one: d0 ? d0.oneLine : '' });
    } catch (e) { return ''; }
  }
  function westToday(rpt) {
    try {
      var td = rpt.today;
      var C = g.WESTERN_CONTENT && (g.WESTERN_CONTENT[LANG] || g.WESTERN_CONTENT.en);
      if (!td || !C || !C.signs) return '';
      var sun = C.signs[td.sun.sign].name, moon = C.signs[td.moon.sign].name;
      return fmt(T.todayTpl, { sun: sun, moon: moon });
    } catch (e) { return ''; }
  }

  /* ---------- notice (shared by both spots) ---------- */
  function noticeHtml() {
    return '<b>' + esc(T.preLead) + '</b>' +
      '<span class="fx-notice__conv">' + esc(T.convLine) + '</span>' +
      '<small>' + esc(T.truthLine) + '</small>';
  }

  /* ---------- (a) pre-action notice near the form submit button ---------- */
  function injectPreNotice() {
    if (doc.getElementById('fx-pre-notice')) return true;
    var form = doc.getElementById('fortune-form');
    var btn = doc.getElementById('btn-submit');
    if (!form || !btn || !btn.parentNode) return false;
    var box = mkEl('div', 'fx-pre-notice', noticeHtml());
    box.id = 'fx-pre-notice';
    box.setAttribute('data-fx', 'pre-notice');
    box.setAttribute('role', 'note');
    btn.parentNode.insertBefore(box, btn);
    return true;
  }

  /* ---------- locked / free zones ---------- */
  function gateEls(root, type) {
    var sels = (type === 'west')
      ? ['#sec-pillars', '#sec-timing', '#tab-east', '#tabbtn-east']
      : ['#sec-blunt', '#report-toc', '#panel-today', '#panel-y2026', '#panel-y2027', '#panel-life'];
    var out = [];
    for (var i = 0; i < sels.length; i++) {
      var el = root.querySelector(sels[i]) || doc.querySelector(sels[i]);
      if (el) out.push(el);
    }
    return out;
  }
  function insertAfter(anchor, node) {
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(node, anchor.nextSibling);
  }
  function detectType(root) {
    if (root.querySelector('#sec-core')) return 'west';
    if (root.querySelector('#sec-chart')) return 'east';
    return '';
  }

  /* ---------- print-only parts: head (title · birth) + ONE source line ---------- */
  function buildPrintParts(root, type, rpt) {
    if (!root.querySelector('#fx-print-head')) {
      var brandEl = doc.getElementById('brand-name');
      var h1El = doc.getElementById('hero-h1');
      var brand = brandEl ? String(brandEl.textContent || '').trim() : '';
      var title = h1El ? String(h1El.textContent || '').trim() : String(doc.title || '');
      var birthEl = root.querySelector('#birth-line');
      var birth = (type === 'west') ? (birthEl ? String(birthEl.textContent || '').trim() : '') : String(rpt.birthLine || (birthEl ? birthEl.textContent : '') || '').trim();
      var head = mkEl('div', 'fx-print-head',
        '<div class="fx-ph-brand">' + esc(brand) + '</div>' +
        '<h1 class="fx-ph-title">' + esc(title) + '</h1>' +
        '<div class="fx-ph-birth">' + esc(birth) + '</div>' +
        '<div class="fx-ph-date">' + esc(nowStr()) + '</div>');
      head.id = 'fx-print-head';
      head.setAttribute('data-fx', 'print-head');
      root.insertBefore(head, root.firstChild);
    }
    if (!root.querySelector('#fx-print-source')) {
      var src = mkEl('div', 'fx-print-source', esc(T.source));
      src.id = 'fx-print-source';
      src.setAttribute('data-fx', 'print-source');
      root.appendChild(src);
    }
  }

  /* ---------- 2026-12-24 — 요약본 맨 끝 CTA 박스 (중간 반복 잠금 버튼 제거 · 큰 버튼 1개) ---------- */
  function buildLockBox(root, type) {
    if (root.querySelector('#fx-lock-box')) return;
    var C = _cta();
    var box = mkEl('section', 'fx-cta-box');
    box.id = 'fx-lock-box';
    box.setAttribute('data-fx', 'lock-box');
    box.setAttribute('aria-label', C.tag);
    box.innerHTML =
      '<span class="fx-cta-tag">🔒 ' + esc(C.tag) + '</span>' +
      '<h2 class="fx-cta-title">' + esc(C.title) + '</h2>' +
      '<p class="fx-cta-today"><b>' + esc(T.todayLabel) + '</b> <span data-fx-today-text="1"></span></p>' +
      '<button type="button" class="fx-unlock-btn" id="fx-unlock-btn" data-fx="unlock" data-fx-cost="' + COST + '"></button>' +
      '<p class="fx-cta-sub">' + esc(C.sub) + '</p>' +
      '<p class="fx-need" id="fx-need" hidden role="alert"></p>';
    placeLockBox(root, type, box);
    var btn = box.querySelector('#fx-unlock-btn');
    if (btn) btn.addEventListener('click', onClickUnlock);
  }

  /* 요약본 맨 끝에 1개만 배치: east = 별자리 섹션 뒤(관련 책 섹션 바로 앞) · west = Tier 1 요약(sec-core) 끝 */
  function placeLockBox(root, type, box) {
    if (type === 'west') {
      var pil = root.querySelector('#sec-pillars');
      if (pil && pil.parentNode) { pil.parentNode.insertBefore(box, pil); return; }
      var core = root.querySelector('#sec-core');
      if (core) { insertAfter(core, box); return; }
      insertAfter(root.querySelector('#sec-head') || root.firstChild, box);
      return;
    }
    var rel = root.querySelector('#sec-related');
    if (rel && rel.parentNode) { rel.parentNode.insertBefore(box, rel); return; }
    var zodi = root.querySelector('#sec-zodiac');
    if (zodi) { insertAfter(zodi, box); return; }
    insertAfter(root.querySelector('#sec-elem') || root.querySelector('#sec-board') || root.querySelector('#sec-chart'), box);
  }

  /* ---------- print bar (visible only when unlocked / VIP) ---------- */
  function buildPrintBar(root) {
    if (root.querySelector('#fx-print-bar')) return;
    var bar = mkEl('div', 'fx-print-bar');
    bar.id = 'fx-print-bar';
    bar.setAttribute('data-fx', 'print-bar');
    bar.innerHTML =
      '<span class="fx-unlocked-badge" data-fx-unlocked-badge="1"></span>' +
      '<button type="button" class="fx-print-btn" id="fx-print-btn" data-fx="print">' + esc(T.printBtn) + '</button>' +
      '<button type="button" class="fx-vault-link" data-fx-save="1">' + esc(messages[2]) + '</button>' +
      '<a class="fx-vault-link fx-hidden" href="' + esc(vaultUrl()) + '" data-fx-vault-link="1">' + esc(_cta().vaultLink) + '</a>' +
      '<small class="fx-print-note">' + esc(T.convLine + ' ' + T.truthLine) + ' <span data-fx-vault-note="1" role="status"></span></small>';
    var head = root.querySelector('#fx-print-head');
    if (head && head.parentNode === root) insertAfter(head, bar);
    else root.insertBefore(bar, root.firstChild);
    bar.querySelector('[data-fx-save]').addEventListener('click', saveVault);
    var pb = bar.querySelector('#fx-print-btn');
    if (pb) pb.addEventListener('click', doPrint);
  }

  /* ---------- state machine ---------- */
  var cur = null; /* { root, type, rpt, key } */

  function paint(open, vip) {
    if (!cur) return;
    var root = cur.root, type = cur.type;
    var lockedEls = gateEls(root, type);
    for (var i = 0; i < lockedEls.length; i++) {
      var el = lockedEls[i];
      if (open) { el.classList.remove('fx-locked'); el.removeAttribute('aria-hidden'); }
      else { el.classList.add('fx-locked'); el.setAttribute('aria-hidden', 'true'); }
    }
    var box = root.querySelector('#fx-lock-box');
    var bar = root.querySelector('#fx-print-bar');
    if (open) {
      if (box) box.classList.add('fx-hidden');
      if (bar) bar.classList.remove('fx-hidden');
      var badge = root.querySelector('[data-fx-unlocked-badge]');
      if (badge) badge.textContent = vip ? T.unlockedVip : T.unlockedPaid;
      doc.documentElement.classList.add('fx-open');
      try { var ds = root.querySelectorAll('details'); for (var j = 0; j < ds.length; j++) ds[j].open = true; } catch (e1) {}
    } else {
      if (box) box.classList.remove('fx-hidden');
      if (bar) bar.classList.add('fx-hidden');
      doc.documentElement.classList.remove('fx-open');
      if (box) {
        var tt = box.querySelector('[data-fx-today-text]');
        if (tt) tt.textContent = (type === 'west') ? westToday(cur.rpt) : eastToday(cur.rpt);
        var ub = box.querySelector('#fx-unlock-btn');
        if (ub) ub.textContent = cur.owner ? _cta().btn : messages[0];
        var need = box.querySelector('#fx-need');
        if (need) need.hidden = true;
      }
    }
    try { doc.documentElement.setAttribute('data-fx-state', open ? (vip ? 'vip' : 'paid') : 'locked'); } catch (e2) {}
  }

  function current(entry, turn) {
    return !!entry && cur === entry && entry.turn === turn && entry.owner === memberToken() &&
      entry.root.isConnected && entry.root.contains(entry.box);
  }
  function authorized() {
    return !!(cur && cur.owner && cur.open && current(cur, cur.turn));
  }
  function setBusy(entry, value) {
    entry.busy = value;
    var button = entry.box.querySelector('#fx-unlock-btn');
    button.disabled = value;
    if (value) button.setAttribute('aria-busy','true');
    else button.removeAttribute('aria-busy');
  }
  function message(entry, text) {
    var note = entry.box.querySelector('#fx-need');
    note.textContent = text;
    note.hidden = !text;
  }
  function repaint() {
    if (!cur || !cur.root.contains(cur.box)) return;
    var token = memberToken();
    if (token === cur.owner) return;
    cur.turn++;
    cur.owner = token;
    cur.open = cur.vip = cur.saved = cur.saving = false;
    cur.root.querySelector('[data-fx-vault-note]').textContent = '';
    cur.root.querySelector('[data-fx-vault-link]').classList.add('fx-hidden');
    var button = cur.root.querySelector('[data-fx-save]');
    button.classList.remove('fx-hidden');
    button.disabled = false;
    doc.documentElement.removeAttribute('data-fx-vault');
    setBusy(cur, false);
    paint(false, false);
    if (token) verify(cur, false);
  }
  function apply() {
    var root = doc.getElementById('report');
    if (!root) return;
    if (root.querySelector('#fx-lock-box') || root.querySelector('#fx-print-bar')) return;
    var type = detectType(root);
    if (!type) return;
    var rpt = (type === 'west') ? g.__westernReport : g.__fortuneReport;
    if (!rpt || !rpt.input) return;
    cur = { root:root, type:type, rpt:rpt, key:readingKey(type,rpt.input), turn:0, owner:null };
    buildPrintParts(root, type, rpt);
    buildLockBox(root, type);
    buildPrintBar(root);
    cur.box = root.querySelector('#fx-lock-box');
    repaint();
  }

  async function verify(entry, requested) {
    if (!entry.owner || entry.busy || entry.open) return;
    var turn = entry.turn;
    setBusy(entry, true);
    message(entry, '');
    try {
      var ledger = g.KPTicketLedger;
      if (!ledger || typeof ledger.fortune !== 'function') throw new Error();
      var id = await fingerprint(entry.key);
      if (!current(entry, turn)) return;
      var result = await ledger.fortune(id, true);
      if (!current(entry, turn)) return;
      if (!result || result.ok !== true || typeof result.unlocked !== 'boolean') throw new Error();
      if (!result.unlocked && requested) {
        var have = result.free_credits;
        if (!Number.isSafeInteger(have) || have < 0) throw new Error();
        if (have < COST) {
          message(entry, fmt(T.needMore, { n:COST-have, have:have }));
          if (g.KTlLoop && g.KTlLoop.openModal) g.KTlLoop.openModal();
          return;
        }
        result = await ledger.fortune(id, false);
        if (!current(entry, turn)) return;
        if (!result || result.ok !== true || result.unlocked !== true) throw new Error();
      }
      if (!result.unlocked) return;
      entry.open = true;
      entry.vip = result.vip === true;
      paint(true, entry.vip);
      if (requested) doc.dispatchEvent(new CustomEvent('fx:unlock', {
        detail:{cost:entry.vip || result.duplicate ? 0 : COST}
      }));
    } catch (_) {
      if (current(entry, turn)) message(entry, messages[1]);
    } finally {
      if (current(entry, turn)) setBusy(entry, false);
    }
  }
  function onClickUnlock() {
    if (!cur) return;
    if (cur.owner !== memberToken()) { repaint(); return; }
    if (!cur.owner) {
      if (g.KPTicketLedger && g.KPTicketLedger.login) g.KPTicketLedger.login();
      else if (g.KORENART_MASTER_FRAME && g.KORENART_MASTER_FRAME.openAuth) g.KORENART_MASTER_FRAME.openAuth('login');
      else message(cur, messages[1]);
      return;
    }
    verify(cur, true);
  }

  function prepPrint() {
    if (!authorized()) { repaint(); return; }
    try {
      var root = doc.getElementById('report');
      if (!root) return;
      var ds = root.querySelectorAll('details');
      for (var i = 0; i < ds.length; i++) ds[i].open = true;
      var pb = root.querySelector('#fx-print-btn');
      if (pb) pb.classList.add('fx-printing');
    } catch (e) {}
  }
  function doPrint() { if (!authorized()) { repaint(); return; } prepPrint(); try { window.print(); } catch (e) {} }

  /* ---------- boot ---------- */
  var booted = false;
  function boot() {
    if (booted) return;
    booted = true;
    injectPreNotice();
    var root = doc.getElementById('report');
    if (root) {
      try {
        var mo = new MutationObserver(function () { apply(); });
        mo.observe(root, { childList: true });
      } catch (e) {}
    }
    apply();
    try { window.addEventListener('beforeprint', prepPrint); } catch (e2) {}
    window.addEventListener('storage', function (ev) {
      if (!ev.key || ev.key === K_MTOKEN) repaint();
    });
    window.addEventListener('pageshow', repaint);
    doc.addEventListener('visibilitychange', repaint);
    doc.addEventListener('km:member', repaint);
    doc.addEventListener('ktl:tickets', repaint);
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 0); });
  else setTimeout(boot, 0);

  g.FortuneGate = {
    lang: LANG, COST: COST, T: T, total: total,
    isVip: function () { return authorized() && cur.vip; },
    readingKey: readingKey, apply: apply, repaint: repaint, prepPrint: prepPrint,
    state: function () { return cur ? { type: cur.type, state: doc.documentElement.getAttribute('data-fx-state') } : null; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
