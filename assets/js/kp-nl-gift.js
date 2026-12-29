(function (w, d) {
  'use strict';
  if (w.KPNLGift) return;
  var TOKEN_KEY = 'korenart_member_token_v1';
  var PEND_KEY = 'kpnlgift_issue_v1';
  var API = 'https://korenart-reviews-api.korenart2030.workers.dev/api/';
  var KEY_RE = /^\d{4}-W(0[1-9]|[1-4]\d|5[0-3])$/;
  var LANGS = ['ko', 'en', 'ja', 'zh', 'de', 'fr', 'es'];
  var LANG = (function () {
    var m = String(location.pathname || '').match(/^\/store\/(ko|en|ja|zh|de|fr|es)(?:\/|$)/);
    if (m) return m[1];
    var h = String((d.documentElement && d.documentElement.getAttribute('lang')) || 'ko').toLowerCase();
    h = h.indexOf('zh') === 0 ? 'zh' : h.slice(0, 2);
    return LANGS.indexOf(h) >= 0 ? h : 'ko';
  })();
  PEND_KEY += '_' + LANG;
  var TX = {
    ko: { grantedTitle: '🎉 무료 열람권 1장이 지급됐어요!', grantedSub: '즐거운 시간 되세요', grantedDetail: '지금 바로 보고 싶은 책에 써 보세요.', close: '닫기',
          alreadyTitle: '이번 주 무료 열람권은 이미 받으셨어요.', alreadySub: '다음 주에 또 드릴게요!',
          loginSub: '이메일과 6자리 간편 번호로 로그인하면 이번 주 무료 열람권 1장을 바로 드려요.',
          retry: '다시 시도', errorTitle: '잠시 후 다시 시도해 주세요', errorSub: '지급을 확인하지 못했어요. 잠시 뒤 다시 시도해 주세요.',
          expiredTitle: '지난주 무료 열람권은 마감됐어요', expiredSub: '이번 주 새 뉴스레터의 버튼을 눌러 주세요.', balanceNote: '남은 열람권 {N}장' },
    en: { grantedTitle: '🎉 Your free book pass (1) has been added!', grantedSub: 'Have a wonderful time!', grantedDetail: 'Use it on any book you would like to read now.', close: 'Close',
          alreadyTitle: 'You have already received this week’s free pass.', alreadySub: 'We will give you another one next week!',
          loginSub: 'Sign in with your email and 6-digit PIN to receive this week’s free book pass right away.',
          retry: 'Try again', errorTitle: 'Please try again in a moment', errorSub: 'We could not confirm your pass. Please try again shortly.',
          expiredTitle: 'Last week’s free pass has ended', expiredSub: 'Tap the button in this week’s newsletter.', balanceNote: '{N} passes left' },
    ja: { grantedTitle: '🎉 無料閲覧券 1枚が付与されました！', grantedSub: 'どうぞお楽しみください', grantedDetail: '今すぐ読みたい本に使ってみてください。', close: '閉じる',
          alreadyTitle: '今週の無料閲覧券はもうお受け取り済みです。', alreadySub: '来週もまたお届けします！',
          loginSub: 'メールアドレスと6桁の暗証番号でログインすると、今週の無料閲覧券1枚がすぐに付与されます。',
          retry: 'もう一度試す', errorTitle: 'しばらくしてからもう一度お試しください', errorSub: '付与を確認できませんでした。少し時間をおいて再度お試しください。',
          expiredTitle: '先週の無料閲覧券は終了しました', expiredSub: '今週のニュースレターのボタンを押してください。', balanceNote: '残り閲覧券 {N}枚' },
    zh: { grantedTitle: '🎉 免費閱覽券 1 張已發放！', grantedSub: '祝您度過美好時光', grantedDetail: '現在就用它開一本想讀的書吧。', close: '關閉',
          alreadyTitle: '本週的免費閱覽券已經領取過了。', alreadySub: '下週還會再送您！',
          loginSub: '用電子郵件與 6 位數簡易密碼登入，就能立即領取本週的免費閱覽券 1 張。',
          retry: '再試一次', errorTitle: '請稍後再試一次', errorSub: '無法確認發放結果，請稍後再試。',
          expiredTitle: '上週的免費閱覽券已截止', expiredSub: '請按本週電子報中的按鈕。', balanceNote: '剩餘閱覽券 {N} 張' },
    de: { grantedTitle: '🎉 Ihr kostenloser Lesepass (1) wurde gutgeschrieben!', grantedSub: 'Viel Freude beim Lesen!', grantedDetail: 'Lösen Sie ihn für ein Buch ein, das Sie jetzt lesen möchten.', close: 'Schließen',
          alreadyTitle: 'Den kostenlosen Lesepass dieser Woche haben Sie bereits erhalten.', alreadySub: 'Nächste Woche gibt es wieder einen!',
          loginSub: 'Melden Sie sich mit E-Mail und 6-stelliger PIN an, dann wird der kostenlose Lesepass dieser Woche sofort gutgeschrieben.',
          retry: 'Erneut versuchen', errorTitle: 'Bitte versuchen Sie es gleich noch einmal', errorSub: 'Die Gutschrift konnte nicht bestätigt werden. Bitte versuchen Sie es in Kürze erneut.',
          expiredTitle: 'Der kostenlose Lesepass der letzten Woche ist abgelaufen', expiredSub: 'Tippen Sie auf die Schaltfläche im Newsletter dieser Woche.', balanceNote: 'Noch {N} Lesepässe' },
    fr: { grantedTitle: '🎉 Votre pass de lecture gratuit (1) a été ajouté !', grantedSub: 'Bonne lecture et belle journée !', grantedDetail: 'Utilisez-le pour un livre que vous souhaitez lire dès maintenant.', close: 'Fermer',
          alreadyTitle: 'Vous avez déjà reçu le pass gratuit de cette semaine.', alreadySub: 'Nous vous en offrirons un autre la semaine prochaine !',
          loginSub: 'Connectez-vous avec votre e-mail et votre code PIN à 6 chiffres pour recevoir tout de suite le pass de lecture gratuit de cette semaine.',
          retry: 'Réessayer', errorTitle: 'Veuillez réessayer dans un instant', errorSub: 'Nous n’avons pas pu confirmer votre pass. Veuillez réessayer dans un moment.',
          expiredTitle: 'Le pass gratuit de la semaine dernière a expiré', expiredSub: 'Appuyez sur le bouton de la newsletter de cette semaine.', balanceNote: '{N} pass restants' },
    es: { grantedTitle: '🎉 ¡Se ha añadido tu pase de lectura gratuito (1)!', grantedSub: '¡Que tengas un rato estupendo!', grantedDetail: 'Úsalo en el libro que quieras leer ahora mismo.', close: 'Cerrar',
          alreadyTitle: 'Ya recibiste el pase gratuito de esta semana.', alreadySub: '¡La próxima semana te daremos otro!',
          loginSub: 'Inicia sesión con tu correo y tu PIN de 6 dígitos para recibir al instante el pase de lectura gratuito de esta semana.',
          retry: 'Reintentar', errorTitle: 'Inténtalo de nuevo en un momento', errorSub: 'No pudimos confirmar tu pase. Inténtalo de nuevo en unos instantes.',
          expiredTitle: 'El pase gratuito de la semana pasada ha caducado', expiredSub: 'Pulsa el botón del boletín de esta semana.', balanceNote: 'Quedan {N} pases' }
  };
  var T = TX[LANG] || TX.ko;

  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function token() { try { return localStorage.getItem(TOKEN_KEY) || ''; } catch (e) { return ''; } }
  function pending() { try { var v = String(sessionStorage.getItem(PEND_KEY) || '').trim().toUpperCase(); return sessionStorage.getItem(PEND_KEY+'_lang')===LANG && KEY_RE.test(v) ? v : ''; } catch (e) { return ''; } }
  function clearPending() { try { sessionStorage.removeItem(PEND_KEY); sessionStorage.removeItem(PEND_KEY+"_lang"); } catch (e) {} }
  function paramIssue() { try { var q = new URLSearchParams(location.search); var v = String(q.get('nl_gift') || '').trim().toUpperCase(); return KEY_RE.test(v) ? v : ''; } catch (e) { return ''; } }
  function stripParam() {
    try {
      var u = new URL(location.href);
      if (!u.searchParams.has('nl_gift')) return;
      u.searchParams.delete('nl_gift');
      var qs = u.searchParams.toString();
      history.replaceState(null, '', u.pathname + (qs ? '?' + qs : '') + (u.hash || ''));
    } catch (e) {}
  }

  function ensureCss() {
    if (d.getElementById('kpnlgift-css')) return;
    var st = d.createElement('style'); st.id = 'kpnlgift-css';
    st.textContent = [
      '.kpnl-ov{position:fixed;inset:0;z-index:2147483646;isolation:isolate;display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;background:rgba(15,23,42,.58);overflow:auto;-webkit-overflow-scrolling:touch}',
      '.kpnl-card{position:relative;z-index:2;width:100%;max-width:420px;box-sizing:border-box;margin:auto;padding:22px 18px 16px;border-radius:20px;background:#FFFFFF;color:#0F172A;text-align:center;box-shadow:0 22px 60px rgba(0,0,0,.35);font-family:-apple-system,BlinkMacSystemFont,"Noto Sans KR","Hiragino Sans","Microsoft JhengHei",Arial,sans-serif}',
      '.kpnl-ov.is-granted .kpnl-card{border:2px solid #F59E0B;background:linear-gradient(180deg,#FFFBEB 0%,#FFFFFF 42%)}',
      '.kpnl-pet{display:block;width:88px;height:88px;margin:0 auto 8px;border-radius:50%;object-fit:cover;background:#FEF3C7;box-shadow:0 6px 16px rgba(180,83,9,.25);animation:kpnl-pop .55s cubic-bezier(.2,1.4,.4,1) both}',
      '.kpnl-t{margin:0 0 6px;font-size:21px;line-height:1.35;font-weight:900;color:#0F172A;letter-spacing:-.01em;word-break:keep-all;overflow-wrap:anywhere}',
      '.kpnl-s{margin:0 0 6px;font-size:18px;line-height:1.45;font-weight:800;color:#B45309}',
      '.kpnl-d{margin:0 0 4px;font-size:14px;line-height:1.6;color:#475569}',
      '.kpnl-bal{margin:8px 0 2px;font-size:13px;font-weight:700;color:#0E7A5F}',
      '.kpnl-btn{display:block;width:100%;min-height:48px;margin-top:12px;padding:12px 14px;border:0;border-radius:12px;background:#C2410C;color:#FFFFFF;font:inherit;font-size:16px;font-weight:800;line-height:1.3;cursor:pointer;box-sizing:border-box}',
      '.kpnl-btn:hover{background:#9A3412}.kpnl-btn:focus-visible{outline:3px solid #1D4ED8;outline-offset:3px}',
      '.kpnl-btn--ghost{background:#F1F5F9;color:#0F172A}.kpnl-btn--ghost:hover{background:#E2E8F0}',
      '.kpnl-c{position:absolute;top:-14px;width:9px;height:15px;opacity:.95;pointer-events:none;z-index:1;animation-name:kpnl-fall;animation-timing-function:cubic-bezier(.2,.6,.4,1);animation-fill-mode:forwards}',
      '@keyframes kpnl-fall{0%{transform:translate3d(0,0,0) rotate(0deg);opacity:1}100%{transform:translate3d(var(--kx,0px),105vh,0) rotate(var(--kr,360deg));opacity:.85}}',
      '@keyframes kpnl-pop{0%{transform:scale(.4);opacity:0}100%{transform:scale(1);opacity:1}}',
      '@media(prefers-reduced-motion:reduce){.kpnl-c{display:none}.kpnl-pet{animation:none}}',
      'html:is(.kn-adfree,.mz-adfree,.kpv15-paid,.kp-paid-content) .kpnl-ov{display:flex}' /* 구독자도 열람권 지급 안내는 표시 */
    ].join('');
    (d.head || d.documentElement).appendChild(st);
  }

  function soundOn() {
    try { if (w.KP && w.KP.sfx && typeof w.KP.sfx.isEnabled === 'function') return !!w.KP.sfx.isEnabled(); } catch (e0) {}
    try { return localStorage.getItem('knplay_sfx') !== '0'; } catch (e1) { return true; }
  }
  function fanfare() {
    if (!soundOn()) return;
    try {
      var AC = w.AudioContext || w.webkitAudioContext; if (!AC) return;
      if (!fanfare.ac) fanfare.ac = new AC();
      var ac = fanfare.ac;
      if (ac.state === 'suspended') { try { ac.resume(); } catch (e2) {} }
      var notes = [523.25, 659.25, 783.99, 1046.50, 1318.51];
      var t0 = ac.currentTime + 0.02;
      for (var i = 0; i < notes.length; i++) {
        var o = ac.createOscillator(), g = ac.createGain();
        o.type = 'triangle'; o.frequency.value = notes[i];
        var s = t0 + i * 0.1;
        g.gain.setValueAtTime(0.0001, s);
        g.gain.exponentialRampToValueAtTime(0.11, s + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, s + 0.32);
        o.connect(g); g.connect(ac.destination); o.start(s); o.stop(s + 0.34);
      }
    } catch (e3) {}
  }
  function confetti(ov) {
    try { if (w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches) return; } catch (e0) {}
    var colors = ['#F59E0B', '#10B981', '#3B82F6', '#EF4444', '#8B5CF6', '#EC4899', '#FACC15'];
    for (var i = 0; i < 36; i++) {
      var p = d.createElement('span'); p.className = 'kpnl-c'; p.setAttribute('aria-hidden', 'true');
      p.style.left = (Math.random() * 96 + 2).toFixed(1) + '%';
      p.style.background = colors[i % colors.length];
      p.style.animationDelay = (Math.random() * 0.25).toFixed(2) + 's';
      p.style.animationDuration = (1.3 + Math.random() * 0.9).toFixed(2) + 's';
      p.style.setProperty('--kx', (Math.round((Math.random() - 0.5) * 140)) + 'px');
      p.style.setProperty('--kr', (Math.round((Math.random() - 0.5) * 720)) + 'deg');
      if (i % 3 === 0) p.style.borderRadius = '50%';
      ov.appendChild(p);
    }
  }

  function show(kind, data) {
    data = data || {};
    ensureCss();
    var old = d.getElementById('kpnlgift-ov'); if (old && old.parentNode) old.parentNode.removeChild(old);
    var info = ({ granted: { t: T.grantedTitle, s: T.grantedSub, d: T.grantedDetail },
                  already: { t: T.alreadyTitle, s: T.alreadySub },
                  expired: { t: T.expiredTitle, s: T.expiredSub },
                  error: { t: T.errorTitle, s: T.errorSub } })[kind] || { t: T.errorTitle, s: T.errorSub };
    var ov = d.createElement('div'); ov.id = 'kpnlgift-ov'; ov.className = 'kpnl-ov' + (kind === 'granted' ? ' is-granted' : '');
    ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-labelledby', 'kpnl-t');
    var h = '';
    if (kind === 'granted') {
      var petSrc = '/pet/assets/pet/head_puppy_baby_excited.webp';
      try { if (w.korenPetBubble && typeof w.korenPetBubble.avatar === 'function') { var av = w.korenPetBubble.avatar('excited'); if (av && av.url) petSrc = av.url; } } catch (eAv) {}
      h += '<img class="kpnl-pet" alt="" aria-hidden="true" src="' + esc(petSrc) + '">';
    }
    h += '<h2 class="kpnl-t" id="kpnl-t">' + esc(info.t) + '</h2>';
    h += '<p class="kpnl-s">' + esc(info.s) + '</p>';
    if (info.d) h += '<p class="kpnl-d">' + esc(info.d) + '</p>';
    if (kind === 'granted' && typeof data.freeCredits === 'number') h += '<p class="kpnl-bal">' + esc(String(T.balanceNote).replace('{N}', String(data.freeCredits))) + '</p>';
    if (kind === 'error') h += '<button type="button" class="kpnl-btn" id="kpnl-retry">' + esc(T.retry) + '</button>';
    h += '<button type="button" class="kpnl-btn' + (kind === 'error' ? ' kpnl-btn--ghost' : '') + '" id="kpnl-close">' + esc(T.close) + '</button>';
    var card = d.createElement('div'); card.className = 'kpnl-card'; card.innerHTML = h;
    ov.appendChild(card); d.body.appendChild(ov); confetti(ov);
    function close() {
      try { d.removeEventListener('keydown', onKey, true); } catch (e0) {}
      if (ov.parentNode) ov.parentNode.removeChild(ov);
    }
    function onKey(ev) { if (ev && ev.key === 'Escape') { try { ev.stopPropagation(); } catch (e1) {} close(); } }
    d.addEventListener('keydown', onKey, true);
    ov.addEventListener('click', function (ev) { if (ev.target === ov) close(); });
    var cb = d.getElementById('kpnl-close');
    if (cb) { cb.addEventListener('click', close); try { setTimeout(function () { cb.focus(); }, 60); } catch (e2) {} }
    if (kind === 'error') {
      var rb = d.getElementById('kpnl-retry');
      if (rb) rb.addEventListener('click', function () { close(); if (data.issue) grant(data.issue); });
    }
    if (kind === 'granted') {
      fanfare();
      try { if (navigator.vibrate) navigator.vibrate([28, 40, 28]); } catch (eV) {}
      try { if (w.korenPet && typeof w.korenPet.say === 'function') w.korenPet.say('ticket_add', T.grantedTitle + ' ' + T.grantedSub); } catch (eSay) {}
    }
    return ov;
  }

  function openLogin(issue) {
    if (issue) { try { sessionStorage.setItem(PEND_KEY+"_lang",LANG); sessionStorage.setItem(PEND_KEY, issue); } catch (e0) {} }
    try { if (w.KP && w.KP.toast) w.KP.toast(T.loginSub); } catch (e1) {}
    setTimeout(function () {
      try {
        var frame = w.KORENART_MASTER_FRAME;
        if (frame && typeof frame.openAuth === 'function') { frame.openAuth('login', { opener: d.body, bubbleKey: 'login_guide' }); return; }
      } catch (e2) {}
      try {
        var member = w.KorenartMember;
        if (member && typeof member.openModal === 'function') { member.openModal('find', { lang: LANG }); return; }
      } catch (e3) {}
      try { location.href = '/store/member/' + (LANG === 'ko' ? '' : LANG + '/'); } catch (e4) {}
    }, 120);
  }

  var inflight = false, resolvedIssue = '';
  function grant(issue) {
    if (!issue || issue === resolvedIssue || inflight) return;
    var tk = token();
    if (!tk) { openLogin(issue); return; }
    inflight = true;
    var ctrl = null, timer = null;
    var opt = { method: 'POST', cache: 'no-store', redirect: 'error',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + tk },
      body: JSON.stringify({ source: 'newsletter', issue_key: issue, lang: LANG }) };
    try { ctrl = new AbortController(); opt.signal = ctrl.signal; timer = setTimeout(function () { try { ctrl.abort(); } catch (e0) {} }, 12000); } catch (e1) {}
    fetch(API + 'reward/ticket?lang=' + encodeURIComponent(LANG), opt)
      .then(function (r) { return r.json().then(function (j) { return { status: r.status, j: j || {} }; }, function () { return { status: r.status, j: {} }; }); })
      .then(function (res) {
        inflight = false; if (timer) clearTimeout(timer);
        if (token() !== tk) return;
        var j = res.j || {};
        if (res.status === 401) { try { if (token() !== tk) return; localStorage.removeItem(TOKEN_KEY); } catch (e2) {} openLogin(issue); return; }
        if (j.ok === true && j.granted === true) {
          resolvedIssue = issue; clearPending();
          /* PR#103E · E-06 — 뉴스레터 구독 +1장 → KP_CELEBRATE(newsletter) (refresh 전에 호출해 invite 오귀속 방지) */
          try { if (w.KP_CELEBRATE) w.KP_CELEBRATE.show({ kind: 'ticket', amount: 1, source: 'newsletter', after: (typeof j.free_credits === 'number' ? j.free_credits : null) }); } catch (eCelN) {}
          try { if (w.KPTicketLedger && typeof w.KPTicketLedger.refresh === 'function') w.KPTicketLedger.refresh(); } catch (e3) {}
          try { if (w.KTlLoop && w.KTlLoop.refreshBadges) w.KTlLoop.refreshBadges(true); if (w.KTlLoop && w.KTlLoop.refreshModal) w.KTlLoop.refreshModal(); } catch (e4) {}
          try { document.dispatchEvent(new CustomEvent('kp:tickets-changed', { detail: { total: j.free_credits, delta: 1, kind: 'newsletter', silent: true } })); } catch (e5) {}
          try { if (w.KP && w.KP.track) w.KP.track('nl_gift_granted', { issue_key: issue, lang: LANG }); } catch (e6) {}
          show('granted', { freeCredits: typeof j.free_credits === 'number' ? j.free_credits : null });
          return;
        }
        if (j.ok === true && j.already === true) {
          resolvedIssue = issue; clearPending();
          try { if (w.KP && w.KP.track) w.KP.track('nl_gift_already', { issue_key: issue, lang: LANG }); } catch (e7) {}
          show('already', {});
          return;
        }
        var code = j.code || (j.error && (j.error.code || j.error)) || '';
        if (code === 'NL_GIFT_NOT_ACTIVE' || code === 'NL_GIFT_INVALID_KEY') { resolvedIssue = issue; clearPending(); show('expired', {}); return; }
        show('error', { issue: issue });
      })
      .catch(function () { inflight = false; if (timer) clearTimeout(timer); show('error', { issue: issue }); });
  }

  function boot() {
    var fromUrl = paramIssue();
    if (fromUrl) { try { sessionStorage.setItem(PEND_KEY+"_lang",LANG); sessionStorage.setItem(PEND_KEY, fromUrl); } catch (e0) {} stripParam(); }
    var issue = fromUrl || pending();
    if (!issue) return;
    if (!token()) { openLogin(issue); return; }
    setTimeout(function () { grant(issue); }, 500);
  }
  d.addEventListener('km:member', function () {
    var issue = pending();
    if (token() && issue) setTimeout(function () { grant(issue); }, 250);
  });
  d.addEventListener('kp:pin-login-complete', function () {
    var issue = pending();
    if (token() && issue) setTimeout(function () { grant(issue); }, 250);
  });

  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', boot);
  else boot();

  w.KPNLGift = { lang: LANG, open: function (issue) { if (KEY_RE.test(String(issue || '').toUpperCase())) grant(String(issue).toUpperCase()); }, pending: pending };
})(window, document);
