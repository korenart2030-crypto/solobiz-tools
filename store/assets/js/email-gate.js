/* SoloBiz Tools — free download email gate (korenart.kr/store/free/)
 * Any link to a free ZIP opens an email modal once; after the email is
 * submitted, the ZIP starts downloading immediately and the same details are
 * posted to the Google Form (formResponse) that triggers the auto-reply mail
 * and the D+3 / D+7 follow-up queue. The address is remembered in localStorage
 * so other free files download without asking again.
 */
(function () {
  'use strict';
  if (window.__korenartEmailGate) return;
  window.__korenartEmailGate = true;

  var FORM_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSeRO90LrFmnY9SZw2_wvRIcvYo2Mt2qN4J6lfN_PtVDDE9IRg/formResponse';
  var ENTRY = {
    email: 'entry.360960085',
    lang: 'entry.1615991361',
    interest: 'entry.140475756',
    source: 'entry.529968802',
    product: 'entry.326615386'
  };
  var STORE_KEY = 'korenart_free_lead_v1';
  var SOURCE_LABEL = '웹스토어(korenart.kr)';
  var LANG_LABEL = { ko: '한국어', en: 'English', ja: '日本語', zh: '中文' };
  var INTEREST_LABEL = {
    kit: '실무 키트 (계산기·계약·세금)',
    book: '전자책 (돈·건강·글쓰기)',
    tale: '동화·회화 (4개국어)'
  };

  // Korean product labels for the internal lead sheet (keyed by ZIP stem).
  var PRODUCT_KO = {
    'Free-Platform-Fee-Calculator': '플랫폼 수수료 계산기',
    'Free-Three-Little-Pigs': '아기 돼지 삼형제 오디오북',
    'Free-Money-Leak-Kit': '고정비 누수 진단 계산기',
    'Free-AI-Prompts-15': 'AI 프롬프트 15선',
    'Free-Blood-Sugar-Sleep-Reset': '혈당·수면 7일 리셋',
    'Free-Otsu4-2027-CheatSheet-CBT12': '乙4 지정수량 치트시트',
    'Free-Confectionery-2027-CBT15': '제과기능사 CBT 맛보기',
    'Free-SQLD-2027-CBT15': 'SQLD CBT 맛보기',
    'Free-ItPassport-2027-CheatSheet-CBT12': 'ITパスポート CBT 맛보기',
    'Free-KoreanCooking-2027-CBT15': '한식조리기능사 CBT 맛보기',
    'Free-EIP-2027-CBT15': '정보처리기사 CBT 맛보기',
    'Free-Forklift-2027-CBT15': '지게차운전기능사 CBT 맛보기',
    'Free-ComHwal2-2027-CBT15': '컴활 2급 CBT 맛보기',
    'Free-Hazmat-2027-CBT15': '위험물기능사 CBT 맛보기',
    'Free-Electrician-2027-CBT15': '전기기능사 CBT 맛보기',
    'Free-CompTIA-APlus-220-1201-CheatSheet-CBT15': 'CompTIA A+ 맛보기',
    'Free-AWS-CLF-C02-CheatSheet-CBT15': 'AWS CLF-C02 맛보기',
    'Free-KHistory-2027-CBT15': '한능검 심화 CBT 맛보기',
    'Free-AWS-SAA-C03-CheatSheet-CBT15': 'AWS SAA-C03 맛보기',
    'Free-CompTIA-SecurityPlus-SY0-801-CBT15': 'CompTIA Security+ SY0-801 맛보기',
    'Free-ElectricalEngineer-2027-CBT15': '전기기사 CBT 맛보기',
    'Free-Realtor1st-2027-CBT15': '공인중개사 1차 CBT 맛보기',
    'Free-IndustrialSafety-2027-CBT15': '산업안전기사 CBT 맛보기'
  };

  var S = {
    ko: {
      badge: '무료 · 0원',
      title: '이메일만 한 번 적어 주세요',
      sub: '<b>{name}</b> — 이메일을 넣으면 <b>다운로드가 바로 시작</b>되고, 같은 파일과 보너스 시트를 <b>메일로도 보내 드립니다.</b>',
      label: '이메일 주소',
      placeholder: 'name@example.com',
      consent: '이메일을 제출하시면 무료 자료 안내 메일과 3일·7일 후속 활용 팁·할인 안내를 받는 것에 동의하게 됩니다. 원치 않으시면 언제든 메일에 "수신거부"라고 회신해 주세요.',
      button: '받기 (즉시 다운로드)',
      sending: '보내는 중…',
      invalid: '이메일 주소 형식을 확인해 주세요.',
      close: '닫기',
      successTitle: '다운로드가 시작되었습니다',
      successBody: '같은 파일 링크와 <b>보너스 시트</b>를 이메일로도 보냈습니다. 보통 1~2초 안에 도착합니다 — 메일함을 확인해 주세요.',
      remember: '다음부터는 이 브라우저에서 이메일 입력 없이 다른 무료 자료도 바로 받을 수 있습니다.',
      ok: '확인'
    },
    en: {
      badge: 'FREE · $0',
      title: 'One quick step before your download',
      sub: '<b>{name}</b> — enter your email once. <b>Your download starts immediately</b>, and we also send the same file plus a bonus sheet to <b>your inbox</b>.',
      label: 'Email address',
      placeholder: 'you@example.com',
      consent: 'By submitting you agree to receive the download email and a 3-day and 7-day follow-up with usage tips and bundle offers. Reply "unsubscribe" anytime to opt out.',
      button: 'Get it (download now)',
      sending: 'Sending…',
      invalid: 'Please check your email address.',
      close: 'Close',
      successTitle: 'Your download has started',
      successBody: 'We also sent the same link and the <b>bonus sheet</b> to your email. It usually arrives within 1–2 seconds — please check your inbox.',
      remember: 'Next time this browser downloads other free files without asking again.',
      ok: 'OK'
    },
    ja: {
      badge: '無料 · 0円',
      title: 'ダウンロードの前に、メールアドレスをひとつだけ',
      sub: '<b>{name}</b> — メールアドレスを入れると<b>すぐにダウンロードが始まり</b>、同じファイルとボーナスシートを<b>メールでもお送りします。</b>',
      label: 'メールアドレス',
      placeholder: 'name@example.com',
      consent: '送信すると、無料資料のご案内メールと3日後・7日後の活用のヒント・セール案内が届きます。不要な場合はいつでも「配信停止」と返信してください。',
      button: '受け取る（今すぐダウンロード）',
      sending: '送信中…',
      invalid: 'メールアドレスの形式をご確認ください。',
      close: '閉じる',
      successTitle: 'ダウンロードが始まりました',
      successBody: '同じリンクと<b>ボーナスシート</b>をメールでも送りました。通常1〜2秒で届きます。受信箱をご確認ください。',
      remember: '次回からはこのブラウザで、メール入力なしで他の無料資料もすぐ受け取れます。',
      ok: 'OK'
    },
    zh: {
      badge: '免费 · 0 元',
      title: '下载前，只需填写一个邮箱',
      sub: '<b>{name}</b> — 填好邮箱后<b>立即开始下载</b>，同时把同一文件和<b>奖励表也发送到您的邮箱</b>。',
      label: '邮箱地址',
      placeholder: 'name@example.com',
      consent: '提交即表示同意接收免费资料说明邮件，以及 3 天后、7 天后的使用技巧和优惠信息。如不想收到，随时回复“退订”即可。',
      button: '领取（立即下载）',
      sending: '发送中…',
      invalid: '请检查邮箱地址格式。',
      close: '关闭',
      successTitle: '已开始下载',
      successBody: '同一文件的链接和<b>奖励表</b>也已发送到您的邮箱，通常 1~2 秒内到达，请查收。',
      remember: '下次用这个浏览器下载其他免费资料时，不用再输入邮箱。',
      ok: '确定'
    }
  };

  function pageLang() {
    var l = (document.documentElement.getAttribute('lang') || 'ko').toLowerCase();
    if (l.indexOf('en') === 0) return 'en';
    if (l.indexOf('ja') === 0) return 'ja';
    if (l.indexOf('zh') === 0) return 'zh';
    return 'ko';
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function isEmail(s) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(s || '').trim());
  }

  function storedLead() {
    try {
      var raw = window.localStorage.getItem(STORE_KEY);
      if (!raw) return null;
      var o = JSON.parse(raw);
      if (o && isEmail(o.email)) return o;
    } catch (e) {}
    return null;
  }

  function saveLead(email) {
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify({ email: email, ts: Date.now() }));
    } catch (e) {}
  }

  function zipInfo(href, anchor) {
    var raw = String(href || '');
    var file = raw.split('?')[0].split('#')[0].split('/').pop() || '';
    var m = file.match(/^(Free-[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*?)(?:-(KR|EN|JP|CN))?(-v[0-9.]+)?\.zip$/i);
    var stem = file.replace(/\.zip$/i, '').replace(/-v[0-9]+(\.[0-9]+)*$/i, '');
    var code = '';
    var mm = stem.match(/-(KR|EN|JP|CN)$/i);
    if (mm) { code = mm[1].toUpperCase(); stem = stem.slice(0, -(mm[1].length + 1)); }
    var koName = PRODUCT_KO[stem] || stem.replace(/^Free-/, '').replace(/-/g, ' ');
    var label = koName + (code ? ' (' + code + ')' : '');
    var interest = 'kit';
    if (/Three-Little-Pigs/i.test(stem)) interest = 'tale';
    else if (/Blood-Sugar|AI-Prompts|CBT|CheatSheet/i.test(stem)) interest = 'book';
    else if (/Money-Leak|Fee-Calculator/i.test(stem)) interest = 'kit';
    var heading = '';
    try {
      var scope = anchor && anchor.closest ? anchor.closest('article, .card, section') : null;
      var h = scope && scope.querySelector ? scope.querySelector('h1, h2, h3') : null;
      if (h) heading = (h.textContent || '').trim().slice(0, 80);
    } catch (e) {}
    return { file: file, stem: stem, code: code, label: label, koName: koName, interest: interest, heading: heading };
  }

  function isZipLink(a) {
    if (!a || !a.getAttribute) return false;
    var href = a.getAttribute('href') || '';
    if (/\.zip($|[?#])/i.test(href) === false) return false;
    // any free ZIP (includes all Free-* files); ignore unrelated zips outside the store
    return /(^|\/|Free-)[^\/]*\.zip($|[?#])/i.test(href);
  }

  var css =
    '.klg-bd{position:fixed;inset:0;z-index:2147483000;background:rgba(12,18,14,.56);backdrop-filter:blur(3px);display:flex;align-items:center;justify-content:center;padding:18px;box-sizing:border-box}' +
    '.klg-bd[hidden]{display:none!important}' +
    '.klg-m{position:relative;width:100%;max-width:460px;max-height:92vh;overflow:auto;background:#FFFDF6;border:1px solid #E2DAC7;border-radius:18px;box-shadow:0 24px 70px rgba(10,20,15,.35);padding:26px 24px 22px;box-sizing:border-box;font-family:"Pretendard Variable",Pretendard,-apple-system,BlinkMacSystemFont,"Segoe UI","Noto Sans KR","Hiragino Sans","Yu Gothic","Microsoft YaHei","PingFang SC",sans-serif;color:#15170F;line-height:1.6;word-break:keep-all;text-align:left}' +
    '.klg-m *{box-sizing:border-box}' +
    '.klg-x{position:absolute;top:10px;right:12px;width:36px;height:36px;border:0;background:transparent;font-size:26px;line-height:1;color:#6C6F63;cursor:pointer;border-radius:50%}' +
    '.klg-x:hover{background:#F4EFE2;color:#15170F}' +
    '.klg-badge{display:inline-block;background:#E6EFEA;color:#12574A;font-weight:800;font-size:12.5px;letter-spacing:.02em;padding:5px 11px;border-radius:999px;margin-bottom:10px}' +
    '.klg-t{font-size:22px;line-height:1.3;letter-spacing:-.01em;margin:0 0 8px;font-weight:800}' +
    '.klg-sub{margin:0 0 18px;font-size:14.5px;color:#2C2F26}' +
    '.klg-sub b{color:#12574A}' +
    '.klg-label{display:block;font-size:13px;font-weight:800;color:#15170F;margin:0 0 6px}' +
    '.klg-input{width:100%;height:48px;padding:0 14px;border:1.5px solid #CFC6AF;border-radius:11px;background:#FFFFFF;font-size:16px;color:#15170F;outline:none;font-family:inherit}' +
    '.klg-input:focus{border-color:#12574A;box-shadow:0 0 0 3px rgba(18,87,74,.14)}' +
    '.klg-input.klg-bad{border-color:#C0392B;box-shadow:0 0 0 3px rgba(192,57,43,.12)}' +
    '.klg-err{color:#B3261E;font-size:13px;font-weight:700;margin:6px 0 0}' +
    '.klg-err[hidden]{display:none}' +
    '.klg-btn{display:block;width:100%;margin:14px 0 0;height:50px;border:0;border-radius:12px;background:#12574A;color:#FFFFFF;font-weight:800;font-size:16px;cursor:pointer;font-family:inherit}' +
    '.klg-btn:hover{background:#0E463C}' +
    '.klg-btn[disabled]{opacity:.65;cursor:default}' +
    '.klg-cs{font-size:12px;color:#6C6F63;line-height:1.55;margin:10px 0 0}' +
    '.klg-succ{text-align:center;padding:6px 0 2px}' +
    '.klg-ico{width:54px;height:54px;margin:0 auto 12px;border-radius:50%;background:#E6EFEA;color:#12574A;display:flex;align-items:center;justify-content:center;font-size:30px;font-weight:800}' +
    '.klg-succ h3{font-size:20px;margin:0 0 8px;font-weight:800}' +
    '.klg-succ p{font-size:14px;color:#2C2F26;margin:0 0 12px}' +
    '.klg-remember{font-size:12.5px;color:#6C6F63;margin:0 0 14px}' +
    '.klg-ok{display:inline-block;width:auto;padding:0 26px;min-width:120px;margin:0 auto}' +
    '@media (max-width:420px){.klg-m{padding:22px 16px 18px}.klg-t{font-size:20px}}';

  var refs = null;

  function inject() {
    var st = document.createElement('style');
    st.id = 'klg-style';
    st.textContent = css;
    document.head.appendChild(st);
    var bd = document.createElement('div');
    bd.className = 'klg-bd';
    bd.id = 'klgBackdrop';
    bd.hidden = true;
    bd.innerHTML =
      '<div class="klg-m" role="dialog" aria-modal="true" aria-labelledby="klgTitle">' +
        '<button type="button" class="klg-x" id="klgX" aria-label="Close">×</button>' +
        '<div id="klgMain">' +
          '<span class="klg-badge" id="klgBadge"></span>' +
          '<h2 class="klg-t" id="klgTitle"></h2>' +
          '<p class="klg-sub" id="klgSub"></p>' +
          '<form id="klgForm" novalidate>' +
            '<label class="klg-label" for="klgEmail" id="klgLabel"></label>' +
            '<input class="klg-input" id="klgEmail" name="email" type="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" required>' +
            '<p class="klg-err" id="klgErr" role="alert" hidden></p>' +
            '<button type="submit" class="klg-btn" id="klgBtn"></button>' +
            '<p class="klg-cs" id="klgConsent"></p>' +
          '</form>' +
        '</div>' +
        '<div class="klg-succ" id="klgSucc" hidden>' +
          '<div class="klg-ico">✓</div>' +
          '<h3 id="klgSuccTitle"></h3>' +
          '<p id="klgSuccBody"></p>' +
          '<p class="klg-remember" id="klgRemember"></p>' +
          '<button type="button" class="klg-btn klg-ok" id="klgOk"></button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(bd);
    refs = {
      bd: bd, main: document.getElementById('klgMain'), succ: document.getElementById('klgSucc'),
      badge: document.getElementById('klgBadge'), title: document.getElementById('klgTitle'),
      sub: document.getElementById('klgSub'), form: document.getElementById('klgForm'),
      label: document.getElementById('klgLabel'), email: document.getElementById('klgEmail'),
      err: document.getElementById('klgErr'), btn: document.getElementById('klgBtn'),
      consent: document.getElementById('klgConsent'), x: document.getElementById('klgX'),
      succTitle: document.getElementById('klgSuccTitle'), succBody: document.getElementById('klgSuccBody'),
      remember: document.getElementById('klgRemember'), ok: document.getElementById('klgOk')
    };
    refs.x.addEventListener('click', hide);
    refs.ok.addEventListener('click', hide);
    bd.addEventListener('mousedown', function (ev) { if (ev.target === bd) hide(); });
    refs.form.addEventListener('submit', onSubmit);
    refs.email.addEventListener('input', function () {
      if (!refs.err.hidden) { refs.err.hidden = true; refs.email.classList.remove('klg-bad'); }
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && refs && !refs.bd.hidden) hide();
    });
  }

  var pending = null;

  function open(info, href) {
    if (!refs) inject();
    pending = { info: info, href: href };
    var lang = pageLang();
    var t = S[lang] || S.ko;
    refs.badge.textContent = t.badge;
    refs.title.textContent = t.title;
    var nm = info.koName || info.label || info.file;
    // t.sub is our own template (safe <b> tags); only the product name is escaped.
    refs.sub.innerHTML = t.sub.replace('{name}', esc(nm));
    refs.label.textContent = t.label;
    refs.email.placeholder = t.placeholder;
    refs.btn.textContent = t.button;
    refs.consent.textContent = t.consent;
    refs.x.setAttribute('aria-label', t.close);
    refs.err.hidden = true;
    refs.email.classList.remove('klg-bad');
    refs.email.value = '';
    refs.main.hidden = false;
    refs.succ.hidden = true;
    refs.bd.hidden = false;
    document.body.style.overflow = 'hidden';
    setTimeout(function () { try { refs.email.focus(); } catch (e) {} }, 30);
  }

  function hide() {
    if (!refs) return;
    refs.bd.hidden = true;
    document.body.style.overflow = '';
    pending = null;
  }

  function startDownload(href) {
    var a = document.createElement('a');
    a.href = href;
    a.download = '';
    a.rel = 'noopener';
    a.style.display = 'none';
    document.body.appendChild(a);
    try { a.click(); } catch (e) {}
    setTimeout(function () { if (a.parentNode) a.parentNode.removeChild(a); }, 2000);
  }

  function onSubmit(ev) {
    if (ev && ev.preventDefault) ev.preventDefault();
    if (!pending) return;
    var lang = pageLang();
    var t = S[lang] || S.ko;
    var email = (refs.email.value || '').trim();
    if (!isEmail(email)) {
      refs.err.textContent = t.invalid;
      refs.err.hidden = false;
      refs.email.classList.add('klg-bad');
      try { refs.email.focus(); } catch (e) {}
      return;
    }
    var info = pending.info;
    var href = pending.href;
    saveLead(email);
    // 1) start the ZIP download right away (must be inside the click/submit gesture)
    startDownload(href);
    // 2) post to the Google Form in the background (triggers the instant e-mail + queue)
    try {
      var body = [];
      body.push(ENTRY.email + '=' + encodeURIComponent(email));
      body.push(ENTRY.lang + '=' + encodeURIComponent(LANG_LABEL[lang] || LANG_LABEL.ko));
      body.push(ENTRY.interest + '=' + encodeURIComponent(INTEREST_LABEL[info.interest] || INTEREST_LABEL.kit));
      body.push(ENTRY.source + '=' + encodeURIComponent(SOURCE_LABEL));
      body.push(ENTRY.product + '=' + encodeURIComponent(info.label + ' | ' + info.file));
      body.push('fvv=1');
      body.push('pageHistory=0');
      fetch(FORM_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
        body: body.join('&'),
        keepalive: true
      }).catch(function () {});
    } catch (e) {}
    // 3) success state
    refs.main.hidden = true;
    refs.succ.hidden = false;
    refs.succTitle.textContent = t.successTitle;
    refs.succBody.innerHTML = t.successBody;
    refs.remember.textContent = t.remember;
    refs.ok.textContent = t.ok;
    try { refs.ok.focus(); } catch (e) {}
  }

  document.addEventListener('click', function (ev) {
    var el = ev.target;
    var a = null;
    while (el && el !== document && el.nodeType === 1) {
      if (el.tagName === 'A') { a = el; break; }
      el = el.parentNode;
    }
    if (!a || !isZipLink(a)) return;
    if (storedLead()) return; // already gave an email in this browser → download directly
    ev.preventDefault();
    ev.stopPropagation();
    var href = a.href || a.getAttribute('href');
    open(zipInfo(a.getAttribute('href') || href, a), href);
  }, true);
})();
