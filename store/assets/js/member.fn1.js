

(function () {
  "use strict";
  if (window.KorenartMember) return;

  var D = window.KORENART_MEMBER_DATA || { version: "2026-12-19", interests: [], langs: {}, banner: {}, books: { redeem: {}, free: {} } };
  if (!D.langs) D.langs = {};
  if (!D.claim) D.claim = {};
  if (!D.books) D.books = { redeem: {}, free: {} };
  if (!D.books.redeem) D.books.redeem = {};
  if (!D.books.free) D.books.free = {};

  var BUILTIN_LANGS = {};
  try { BUILTIN_LANGS = JSON.parse(JSON.stringify(D.langs || {})); } catch (e) { BUILTIN_LANGS = {}; }

  var K = {
    token: "korenart_member_token_v1",
    member: "korenart_member_v1",
    ref: "korenart_ref_v1",
    coupon: "korenart_member_prefill_coupon_v1",
    picks: ("korenart_interests_picks_v1" + ((document.documentElement.lang || 'ko').slice(0,2).toLowerCase() === 'ko' ? '' : '_' + (document.documentElement.lang || 'ko').slice(0,2).toLowerCase())),
    share: "korenart_share_reward_v1"
  };
  var REF_TTL_MS = 2 * 60 * 60 * 1000;

  function timeoutMs() { return Math.max(2000, Number(window.KORENART_MEMBER_API_TIMEOUT_MS) || 25000); }
  function apiBase() { return String(window.KORENART_MEMBER_API_URL || "").trim(); }
  function hasApi() { return /^https?:\/\//i.test(apiBase()); }

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function lsDel(k) { try { localStorage.removeItem(k); } catch (e) {} }

  var TOKEN_COOKIE = "korenart_member_token_v1";
  var TOKEN_COOKIE_MAX_AGE = 31536000;
  function cookieGet(name) {
    try {
      var parts = document.cookie ? document.cookie.split(";") : [];
      for (var i = 0; i < parts.length; i++) {
        var kv = parts[i].replace(/^\s+/, "");
        if (kv.indexOf(name + "=") === 0) return decodeURIComponent(kv.slice(name.length + 1));
      }
    } catch (e) {}
    return "";
  }
  function cookieSet(name, val, maxAge) {
    try {
      var c = name + "=" + encodeURIComponent(val) + "; Path=/; Max-Age=" + maxAge + "; SameSite=Lax";
      if (location.protocol === "https:") c += "; Secure";
      document.cookie = c;
    } catch (e) {}
  }
  function rememberTokenCookie(token) { if (token) cookieSet(TOKEN_COOKIE, token, TOKEN_COOKIE_MAX_AGE); }
  function forgetTokenCookie() { cookieSet(TOKEN_COOKIE, "", 0); }

  function readMember() {
    var raw = lsGet(K.member);
    // Shared login identifies the account, not the locale of its book or credit entitlements.
    if (raw) {
      try {
        var profile = JSON.parse(raw);
        if (profile && typeof profile === 'object') {
          ['owned_slugs','unlocked_slugs','unlocked_details','free_credits','paid_credits','passes'].forEach(function (k) { delete profile[k]; });
          return profile;
        }
      } catch (_) { return null; }
    }
    return null;
  }
  function readToken() { return lsGet(K.token) || ""; }

  (function restoreTokenFromCookie() {
    try {
      if (lsGet(K.token)) return;
      var c = cookieGet(TOKEN_COOKIE);
      if (c && /^[A-Za-z0-9_-]{16,128}$/.test(c)) lsSet(K.token, c);
    } catch (e) {}
  })();

  function getRef() {
    var raw = lsGet(K.ref);
    if (!raw) return "";
    try {
      var o = JSON.parse(raw);
      if (o && o.code && (!o.at || (Date.now() - o.at) < REF_TTL_MS)) return String(o.code).toUpperCase();
    } catch (e) {
      if (/^[A-Za-z0-9-]{4,20}$/.test(raw)) return raw.toUpperCase();
    }
    lsDel(K.ref);
    return "";
  }
  function setRef(code) {
    code = String(code || "").trim().toUpperCase();
    if (!code) return;

    try { if (window.KTlLoop && KTlLoop.isSelfRef && KTlLoop.isSelfRef(code)) return; } catch (eS) {}
    lsSet(K.ref, JSON.stringify({ code: code, at: Date.now() }));
  }
  function todayKey() { var d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1 < 10 ? "0" : "") + (d.getMonth() + 1) + "-" + (d.getDate() < 10 ? "0" : "") + d.getDate(); }

  var LEGACY_INTERESTS = ["money", "estate", "exam", "ai", "living", "game", "fortune", "benefit", "shopping", "community"];
  function toServerInterests(keys) {
    var map = (typeof D !== "undefined" && D.interest_map) || {};
    var out = [], seen = {};
    (keys || []).forEach(function (k) {
      var lk = map[k] || k;
      if (LEGACY_INTERESTS.indexOf(lk) === -1) return;
      if (!seen[lk]) { seen[lk] = 1; out.push(lk); }
    });
    if (!out.length) out = ["money"];
    return out;
  }
  function savePicks(email, keys) {
    if (!email || !keys || !keys.length) return;
    var all = {};
    try { all = JSON.parse(lsGet(K.picks) || "{}") || {}; } catch (e) { all = {}; }
    all[String(email).toLowerCase()] = keys.slice();
    lsSet(K.picks, JSON.stringify(all));
  }
  function readPicks(email) {
    if (!email) return null;
    try {
      var all = JSON.parse(lsGet(K.picks) || "{}") || {};
      var v = all[String(email).toLowerCase()];
      return (v && v.length) ? v : null;
    } catch (e) { return null; }
  }

  function memberPicks(m) {
    var srv = (m && m.interests) || [];
    var picked = readPicks(m && m.email);
    if (!picked) return srv;
    if (toServerInterests(picked).slice().sort().join(",") !== srv.slice().sort().join(",")) return srv;
    return picked;
  }

  function normLang(l) {
    l = String(l || "").toLowerCase().replace(/_/g, "-");
    if (l.indexOf("zh") === 0) return "zh";
    if (l.indexOf("ja") === 0 || l === "jp") return "ja";
    if (l.indexOf("en") === 0) return "en";

    if (l === "de" || l.indexOf("de-") === 0 || l === "deutsch") return "de";
    if (l === "fr" || l.indexOf("fr-") === 0 || l === "français" || l === "francais") return "fr";
    if (l === "es" || l.indexOf("es-") === 0 || l === "español" || l === "espanol") return "es";
    return "ko";
  }

  function fallbackLang(lang) { return (lang === "de" || lang === "fr" || lang === "es") ? "en" : "ko"; }
  function htmlLang() { return normLang(document.documentElement.getAttribute("lang")); }

  var LANGS = ["ko", "en", "ja", "zh", "de", "fr", "es"];
  var LANGS_RE = LANGS.join("|");
  function pathInfo() {
    var path = location.pathname;
    var info = { type: "other", lang: htmlLang(), slug: "", pLang: "" };
    var m;
    if ((m = path.match(new RegExp("^/store/p/(" + LANGS_RE + ")/([a-z0-9-]+?)(?:\\.html)?$")))) {
      info.type = "product"; info.pLang = m[1]; info.lang = m[1]; info.slug = m[2]; return info;
    }
    if ((m = path.match(/^\/read\/([a-z0-9-]+)\/(?:index\.html)?$/))) {
      info.type = "reader"; info.slug = m[1]; return info;
    }

    if ((m = path.match(new RegExp("^/store/member(?:/(" + LANGS_RE + "))?(?:/index\\.html)?/?$")))) {
      info.type = "member"; if (m[1]) info.lang = m[1]; return info;
    }
    if (/^\/store\/(?:index\.html)?$/.test(path) || new RegExp("^/store/(" + LANGS_RE + ")/(?:index\\.html)?$").test(path) || path === "/" || path === "/index.html") {
      info.type = "main";
      if ((m = path.match(new RegExp("^/store/(" + LANGS_RE + ")/")))) info.lang = m[1];
      return info;
    }
    return info;
  }

  function confirmedRedeem(data, slug) {
    if (!data || data.redeemed !== true || data.slug !== slug || !data.unlocked_slug) return false;
    return data.unlocked_slug === slug || (Array.isArray(data.unlocked_slugs) && data.unlocked_slugs.indexOf(data.unlocked_slug) >= 0);
  }
  function readerSlugFor(slug) {
    if (!slug) return "";
    var pi = pathInfo();
    if (pi.type === "reader") return pi.slug || slug;
    try {
      var sels = [".pdp-hero__cta--free", ".pdp-hero__btn--preview", 'a[href*="/read/"]'];
      for (var i = 0; i < sels.length; i++) {
        var a = document.querySelector(sels[i]);
        var h = a ? (a.getAttribute("data-km-orig-href") || a.getAttribute("href") || "") : "";
        var m = String(h).match(/\/read\/([a-z0-9-]+)\/?/);
        if (m) return m[1];
      }
    } catch (e) {}
    return slug;
  }
  function readerPathFor(slug) { return "/read/" + readerSlugFor(slug) + "/"; }
  function isLocalUnlocked() { return false; }
  function currentLang() {
    var i = pathInfo();
    if (i.pLang) return i.pLang;
    if (i.type === "member") return i.lang;
    return htmlLang();
  }

  function T(lang) { return D.langs[lang] || D.langs[fallbackLang(lang)] || D.langs.ko || { ui: {} }; }
  function UI(lang) { return T(lang).ui || {}; }
  function bannerFor(lang) { return (D.banner && (D.banner[lang] || D.banner[fallbackLang(lang)] || D.banner.ko)) || ""; }

  var X = {
    done_big: {
      ko: "가입이 완료됐어요.",
      en: "Sign-up complete.",
      ja: "登録が完了しました。",
      zh: "註冊成功。"
    },
    signup_retry_fail: {
      ko: "⚠️ 아직 등록이 완료되지 않았습니다 — 아래 버튼을 눌러 다시 시도해 주세요",
      en: "⚠️ Your sign-up is not complete yet — tap the button below to try again",
      ja: "⚠️ まだ登録が完了していません — 下のボタンを押してもう一度お試しください",
      zh: "⚠️ 尚未完成註冊 — 請按下方按鈕再試一次"
    },
    signup_retry_btn: {
      ko: "🔄 다시 시도하기",
      en: "🔄 Try again",
      ja: "🔄 もう一度試す",
      zh: "🔄 再試一次"
    },
    signup_now: {
      ko: "무료 가입",
      en: "Sign up for free",
      ja: "無料で登録",
      zh: "免費註冊"
    },
    opt_summary: {
      ko: "언어 선택 (선택 사항)",
      en: "Language (optional)",
      ja: "言語を選ぶ（任意）",
      zh: "語言（選填）"
    },
    copy_my_link: {
      ko: "내 추천 링크 복사하기",
      en: "Copy my invite link",
      ja: "自分の招待リンクをコピー",
      zh: "複製我的邀請連結"
    },
    copy_login_notice: {
"ko":"내 링크로 친구가 무료 회원가입을 마칠 때마다 열람권 3장을 드려요. 모든 게임의 잠금 해제 시간이 24시간씩 누적돼요. 초대 인원은 제한이 없어요.","en":"For each friend who signs up for free through your link, you get 3 book passes and 24 more hours with all game levels unlocked. Invite as many friends as you like.","ja":"紹介リンクから友だちが無料登録するたびに、閲覧券が3枚もらえ、全ゲームのすべての難易度を遊べる期間が24時間ずつ延びます。紹介人数に上限はありません。","zh":"每有一位朋友透過您的連結免費註冊，您就能獲得 3 張閱覽券，所有遊戲的全部難度解鎖時間再延長 24 小時。邀請人數不限。","de":"Für jede kostenlose Registrierung über Ihren Link erhalten Sie 3 Lesepässe. Alle Spielstufen bleiben jeweils 24 Stunden länger freigeschaltet. Sie können beliebig viele Freunde einladen.","fr":"Chaque ami qui s’inscrit gratuitement via votre lien vous rapporte 3 pass de lecture et prolonge de 24 heures l’accès à tous les niveaux de tous les jeux. Invitez autant d’amis que vous le souhaitez.","es":"Por cada amigo que se registre gratis con tu enlace, recibes 3 pases de lectura y 24 horas más de acceso a todos los niveles de todos los juegos. Puedes invitar a tantos amigos como quieras."



    },
    keep_credits_hint: {
      ko: "이 브라우저에만 저장해 두면 기기를 바꾸거나 브라우저를 정리할 때 열람권이 사라질 수 있어요. 이메일 한 줄이면 내 열람권과 혜택을 안전하게 보관하고, 어디서든 이어서 쓸 수 있습니다.",
      en: "Saved only in this browser, your passes can disappear when you switch devices or tidy up your browser. Add one line of email and your passes and perks stay safe for good — ready to pick up again anywhere.",
      ja: "このブラウザだけに保存していると、機種変更やブラウザの整理で閲覧券が消えてしまうことがあります。メールアドレスを1行入れておけば、閲覧券と特典を安全に保管でき、どの端末からでも続きを使えます。",
      zh: "只存在這個瀏覽器裡，換手機或清理瀏覽器時，閱覽券可能就會不見。只要留一行 Email，就能把閱覽券和優惠永久妥善保存，到哪裡都能接著用。"
    },
    keep_credits_btn: {
      ko: "이메일 한 줄로 보관하고 +1장 받기",
      en: "Keep my passes for good with one email (+1 pass)",
      ja: "メール1行で保管して＋1枚もらう",
      zh: "留一行 Email 妥善保存，再拿 +1 張"
    },
    nav_credit: {
      ko: "🎟️ 원하는 책 무료 열람권 {N}장",
      en: "🎟️ Free book passes (any title): {N}",
      ja: "🎟️ 好きな本の無料閲覧券 {N}枚",
      zh: "🎟️ 任選書籍免費閱覽券 {N} 張"
    },
    copied_done: {
      ko: "복사되었습니다!",
      en: "Copied!",
      ja: "コピーしました！",
      zh: "已複製！"
    },
    email_login: {
      ko: "이메일로 로그인",
      en: "Email login",
      ja: "メールでログイン",
      zh: "電子郵件登入"
    },
    have_member_short: {
      ko: "이미 무료 회원이신가요?",
      en: "Already a free member?",
      ja: "すでに無料会員ですか？",
      zh: "已是免費會員？"
    },
    gate_steps: {
"ko":"내 링크로 친구가 무료 회원가입을 마칠 때마다 열람권 3장을 드려요. 모든 게임의 잠금 해제 시간이 24시간씩 누적돼요. 초대 인원은 제한이 없어요.","en":"For each friend who signs up for free through your link, you get 3 book passes and 24 more hours with all game levels unlocked. Invite as many friends as you like.","ja":"紹介リンクから友だちが無料登録するたびに、閲覧券が3枚もらえ、全ゲームのすべての難易度を遊べる期間が24時間ずつ延びます。紹介人数に上限はありません。","zh":"每有一位朋友透過您的連結免費註冊，您就能獲得 3 張閱覽券，所有遊戲的全部難度解鎖時間再延長 24 小時。邀請人數不限。","de":"Für jede kostenlose Registrierung über Ihren Link erhalten Sie 3 Lesepässe. Alle Spielstufen bleiben jeweils 24 Stunden länger freigeschaltet. Sie können beliebig viele Freunde einladen.","fr":"Chaque ami qui s’inscrit gratuitement via votre lien vous rapporte 3 pass de lecture et prolonge de 24 heures l’accès à tous les niveaux de tous les jeux. Invitez autant d’amis que vous le souhaitez.","es":"Por cada amigo que se registre gratis con tu enlace, recibes 3 pases de lectura y 24 horas más de acceso a todos los niveles de todos los juegos. Puedes invitar a tantos amigos como quieras."



    },
    gate_code_label: {
      ko: "🔗 내 초대 링크 — 친구에게 이 링크를 보내세요",
      en: "🔗 My invite link — send this link to your friend",
      ja: "🔗 あなたの招待リンク — 友だちにこのリンクを送ってください",
      zh: "🔗 我的邀請連結 — 把這個連結傳給朋友"
    },
    gate_link_label: {
"ko":"내 링크로 친구가 무료 회원가입을 마칠 때마다 열람권 3장을 드려요. 모든 게임의 잠금 해제 시간이 24시간씩 누적돼요. 초대 인원은 제한이 없어요.","en":"For each friend who signs up for free through your link, you get 3 book passes and 24 more hours with all game levels unlocked. Invite as many friends as you like.","ja":"紹介リンクから友だちが無料登録するたびに、閲覧券が3枚もらえ、全ゲームのすべての難易度を遊べる期間が24時間ずつ延びます。紹介人数に上限はありません。","zh":"每有一位朋友透過您的連結免費註冊，您就能獲得 3 張閱覽券，所有遊戲的全部難度解鎖時間再延長 24 小時。邀請人數不限。","de":"Für jede kostenlose Registrierung über Ihren Link erhalten Sie 3 Lesepässe. Alle Spielstufen bleiben jeweils 24 Stunden länger freigeschaltet. Sie können beliebig viele Freunde einladen.","fr":"Chaque ami qui s’inscrit gratuitement via votre lien vous rapporte 3 pass de lecture et prolonge de 24 heures l’accès à tous les niveaux de tous les jeux. Invitez autant d’amis que vous le souhaitez.","es":"Por cada amigo que se registre gratis con tu enlace, recibes 3 pases de lectura y 24 horas más de acceso a todos los niveles de todos los juegos. Puedes invitar a tantos amigos como quieras."



    },
    gate_sms: { ko: "문자(SMS)", en: "Text (SMS)", ja: "文字(SMS)", zh: "簡訊(SMS)" },
    coupon_cta: {
      ko: "🎟️ 무료 쿠폰으로 열기",
      en: "🎟️ Open with a free coupon",
      ja: "🎟️ 無料クーポンで開く",
      zh: "🎟️ 用免費優惠券開啟"
    },
    coupon_title: {
      ko: "🎟️ 무료 쿠폰 코드로 책 열기",
      en: "🎟️ Open a book with your free coupon code",
      ja: "🎟️ 無料クーポンコードで本を開く",
      zh: "🎟️ 用免費優惠券代碼開啟書籍"
    },
    coupon_label: { ko: "쿠폰 코드", en: "Coupon code", ja: "クーポンコード", zh: "優惠券代碼" },
    coupon_apply: {
      ko: "쿠폰 적용하고 무료로 열기",
      en: "Apply coupon and open for free",
      ja: "クーポンを適用して無料で開く",
      zh: "套用優惠券並免費開啟"
    },
    coupon_book: { ko: "이 쿠폰으로 열 책", en: "Book to unlock with this coupon", ja: "このクーポンで開く本", zh: "用此優惠券開啟的書" },
    coupon_pick: { ko: "책 선택", en: "Choose a book", ja: "本を選択", zh: "選擇書籍" },
    coupon_open: {
      ko: "🎟️ 무료 쿠폰으로 책 열기",
      en: "🎟️ Use Free Coupon",
      ja: "🎟️ 無料クーポンを使う",
      zh: "🎟️ 使用免費優惠券"
    },
    coupon_modal_sub: {
      ko: "이메일로 받은 무료 쿠폰 코드를 넣고 책을 고르면 바로 무료로 열려요.",
      en: "Enter the free coupon code from your email, choose a book, and it opens free right away.",
      ja: "メールで受け取った無料クーポンコードを入れて本を選ぶと、すぐに無料で開きます。",
      zh: "輸入電子郵件中的免費優惠券代碼並選擇書籍，即可立即免費開啟。"
    },
    coupon_search_ph: {
      ko: "책 제목으로 찾기 (선택)",
      en: "Search by book title (optional)",
      ja: "本のタイトルで検索（任意）",
      zh: "以書名搜尋（選填）"
    },
    coupon_current_book: {
      ko: "지금 보고 있는 책",
      en: "current book",
      ja: "今見ている本",
      zh: "目前查看的書"
    },
    coupon_need_book: {
      ko: "이 쿠폰으로 열 책을 골라 주세요.",
      en: "Please choose the book to unlock.",
      ja: "このクーポンで開く本を選んでください。",
      zh: "請選擇要解鎖的書籍。"
    },
    coupon_success: {
      ko: "쿠폰이 적용되었어요 — 이 책을 무료로 열었습니다!",
      en: "Coupon applied — this book is now unlocked for free!",
      ja: "クーポンを適用しました — この本を無料で開きました！",
      zh: "優惠券已套用 — 這本書已免費解鎖！"
    },
    coupon_working: { ko: "확인 중…", en: "Checking…", ja: "確認中…", zh: "確認中…" },
    open_book: { ko: "📖 책 열기", en: "📖 Open the book", ja: "📖 本を開く", zh: "📖 開啟書籍" },
    email_signup_instead: {
      ko: "무료 가입",
      en: "Sign up for free",
      ja: "無料で登録",
      zh: "免費註冊"
    },
    service_pending: {
      ko: "이메일 무료 등록 서버를 준비 중입니다. 잠시 후 다시 열어 주세요.",
      en: "The free email sign-up service is being prepared. Please come back shortly.",
      ja: "メール無料登録サーバーを準備中です。しばらくしてお試しください。",
      zh: "電子郵件免費註冊服務正在準備中，請稍後再試。"
    },
    net_error: {
      ko: "네트워크 연결을 확인하고 다시 시도해 주세요.",
      en: "Please check your connection and try again.",
      ja: "ネットワーク接続を確認してもう一度お試しください。",
      zh: "請檢查網路連線後再試一次。"
    },
    timeout_error: {
      ko: "응답이 늦어지고 있습니다. 다시 시도해 주세요.",
      en: "The response is taking too long. Please try again.",
      ja: "応答がありません。もう一度お試しください。",
      zh: "回應逾時，請再試一次。"
    },
    need_email: { ko: "이메일 주소를 확인해 주세요.", en: "Please check your email address.", ja: "メールアドレスをご確認ください。", zh: "請檢查您的電子郵件地址。" },
    need_interests: { ko: "관심 분야를 1개 이상 선택해 주세요.", en: "Please choose at least one interest.", ja: "興味分野を1つ以上選んでください。", zh: "請至少選擇 1 項興趣領域。" },
    need_consents: {
      ko: "개인정보 동의와 뉴스레터 수신 동의가 모두 필요합니다.",
      en: "Both the privacy consent and the newsletter consent are required.",
      ja: "個人情報への同意とニュースレター受信の同意がどちらも必要です。",
      zh: "個人資料同意與電子報訂閱同意兩者皆必須。"
    },
    need_coupon: {
      ko: "쿠폰 코드를 확인해 주세요. (예: KRN-AB12-CD34)",
      en: "Please check your coupon code. (e.g. KRN-AB12-CD34)",
      ja: "クーポンコードをご確認ください。（例：KRN-AB12-CD34）",
      zh: "請確認優惠券代碼。（例如：KRN-AB12-CD34）"
    },
    close: { ko: "닫기", en: "Close", ja: "閉じる", zh: "關閉" },
    privacy_link: { ko: "개인정보처리방침", en: "Privacy Policy", ja: "プライバシーポリシー", zh: "隱私權政策" },
    referral_terms_link: { ko: "추천 규정", en: "Referral terms", ja: "紹介規約", zh: "推薦規範" },
    share: { ko: "공유", en: "Share", ja: "シェア", zh: "分享" },
    share_copy: { ko: "🔗 링크 복사", en: "🔗 Copy link", ja: "🔗 リンクをコピー", zh: "🔗 複製連結" },
    share_web: { ko: "📱 공유하기", en: "📱 Share", ja: "📱 共有", zh: "📱 分享" },
    share_sms: { ko: "💬 문자 보내기", en: "💬 Text (SMS)", ja: "💬 SMSで送る", zh: "💬 傳送簡訊" },
    gate_share_label: {
"ko":"내 링크로 친구가 무료 회원가입을 마칠 때마다 열람권 3장을 드려요. 모든 게임의 잠금 해제 시간이 24시간씩 누적돼요. 초대 인원은 제한이 없어요.","en":"For each friend who signs up for free through your link, you get 3 book passes and 24 more hours with all game levels unlocked. Invite as many friends as you like.","ja":"紹介リンクから友だちが無料登録するたびに、閲覧券が3枚もらえ、全ゲームのすべての難易度を遊べる期間が24時間ずつ延びます。紹介人数に上限はありません。","zh":"每有一位朋友透過您的連結免費註冊，您就能獲得 3 張閱覽券，所有遊戲的全部難度解鎖時間再延長 24 小時。邀請人數不限。","de":"Für jede kostenlose Registrierung über Ihren Link erhalten Sie 3 Lesepässe. Alle Spielstufen bleiben jeweils 24 Stunden länger freigeschaltet. Sie können beliebig viele Freunde einladen.","fr":"Chaque ami qui s’inscrit gratuitement via votre lien vous rapporte 3 pass de lecture et prolonge de 24 heures l’accès à tous les niveaux de tous les jeux. Invitez autant d’amis que vous le souhaitez.","es":"Por cada amigo que se registre gratis con tu enlace, recibes 3 pases de lectura y 24 horas más de acceso a todos los niveles de todos los juegos. Puedes invitar a tantos amigos como quieras."



    },
    save: { ko: "저장", en: "Save", ja: "保存", zh: "儲存" },
    newsletter_title: { ko: "주간 뉴스레터 수신", en: "Weekly newsletter", ja: "週刊ニュースレターの受信", zh: "每週電子報訂閱" },
    find_sent_title: { ko: "📬 메일함을 확인해 주세요", en: "📬 Check your inbox", ja: "📬 受信トレイをご確認ください", zh: "📬 請查看您的信箱" },
    back: { ko: "← 돌아가기", en: "← Back", ja: "← 戻る", zh: "← 返回" },
    find_result_note: {
      ko: "메일에 담긴 매직 링크를 누르면 내 초대 링크와 무료 열람권을 바로 볼 수 있어요.",
      en: "Tap the magic link in the email to see your invite link and free credits right away.",
      ja: "メール内のマジックリンクを押すと、招待リンクと無料閲覧券をすぐに確認できます。",
      zh: "點擊郵件中的魔術連結，即可立即查看邀請連結與免費閱覽券。"
    },
    coupon_alert: {
      ko: "📩 <b>{email}</b> — 무료 열람권 1장이 바로 지급됐습니다! 지금 원하는 책을 골라 바로 열어 보세요.",
      en: "📩 We just sent 1 free coupon to <b>{email}</b>! Check your inbox (and spam folder) for your code.",
      ja: "📩 <b>{email}</b> 宛に無料クーポン1枚を今すぐ送信しました！受信トレイ（迷惑メール含む）をご確認ください。",
      zh: "📩 已立即將 1 張免費優惠券寄至 <b>{email}</b>！請檢查收件匣（含垃圾郵件匣）確認代碼。"
    },
    coupon_enter_btn: {
      ko: "🎟️ 받은 쿠폰 코드 입력하기",
      en: "🎟️ Enter the coupon code I received",
      ja: "🎟️ 受け取ったクーポンコードを入力する",
      zh: "🎟️ 輸入收到的優惠券代碼"
    },
    magic_login_ok: {
      ko: "✅ 로그인되었습니다. 내 추천 코드·무료 열람권·해제된 책을 바로 불러왔어요.",
      en: "✅ You're signed in — your referral code, free credits and unlocked books are loaded.",
      ja: "✅ ログインしました。紹介コード・無料閲覧券・解除済みの本をすぐに読み込みました。",
      zh: "✅ 已登入，已立即載入您的推薦代碼、免費閱覽券與已解鎖書籍。"
    },
    magic_login_error: {
      ko: "매직 링크가 만료되었거나 올바르지 않습니다. 이메일로 새 링크를 받아 주세요.",
      en: "This magic link has expired or is invalid. Please request a new one by email.",
      ja: "マジックリンクの有効期限が切れているか、正しくありません。メールで再取得してください。",
      zh: "魔術連結已過期或不正確，請重新以電子郵件取得。"
    }
  };

  (function () {
    var localizedFields={"copy_login_notice":{"ko":"내 링크로 친구가 무료 회원가입을 마칠 때마다 열람권 3장을 드려요. 모든 게임의 잠금 해제 시간이 24시간씩 누적돼요. 초대 인원은 제한이 없어요.","en":"For each friend who signs up for free through your link, you get 3 book passes and 24 more hours with all game levels unlocked. Invite as many friends as you like.","ja":"紹介リンクから友だちが無料登録するたびに、閲覧券が3枚もらえ、全ゲームのすべての難易度を遊べる期間が24時間ずつ延びます。紹介人数に上限はありません。","zh":"每有一位朋友透過您的連結免費註冊，您就能獲得 3 張閱覽券，所有遊戲的全部難度解鎖時間再延長 24 小時。邀請人數不限。","de":"Für jede kostenlose Registrierung über Ihren Link erhalten Sie 3 Lesepässe. Alle Spielstufen bleiben jeweils 24 Stunden länger freigeschaltet. Sie können beliebig viele Freunde einladen.","fr":"Chaque ami qui s’inscrit gratuitement via votre lien vous rapporte 3 pass de lecture et prolonge de 24 heures l’accès à tous les niveaux de tous les jeux. Invitez autant d’amis que vous le souhaitez.","es":"Por cada amigo que se registre gratis con tu enlace, recibes 3 pases de lectura y 24 horas más de acceso a todos los niveles de todos los juegos. Puedes invitar a tantos amigos como quieras."},"coupon_cta":{"ko":"🎟️ 무료 쿠폰으로 열기","en":"🎟️ Open with a free coupon","ja":"🎟️ 無料クーポンで開く","zh":"🎟️ 用免費優惠券開啟","de":"🎟️ Mit Gratis-Gutschein öffnen","fr":"🎟️ Ouvrir avec un code promo gratuit","es":"🎟️ Abrir con un cupón gratis"},"coupon_alert":{"ko":"📩 <b>{email}</b> — 무료 열람권 1장이 바로 지급됐습니다! 지금 원하는 책을 골라 바로 열어 보세요.","en":"📩 We just sent 1 free coupon to <b>{email}</b>! Check your inbox (and spam folder) for your code.","ja":"📩 <b>{email}</b> 宛に無料クーポン1枚を今すぐ送信しました！受信トレイ（迷惑メール含む）をご確認ください。","zh":"📩 已立即將 1 張免費優惠券寄至 <b>{email}</b>！請檢查收件匣（含垃圾郵件匣）確認代碼。","de":"📩 Wir haben 1 Gratis-Gutschein an <b>{email}</b> gesendet! Bitte prüfen Sie Ihr Postfach (auch den Spam-Ordner).","fr":"📩 Nous venons d’envoyer 1 code promo gratuit à <b>{email}</b> ! Vérifiez votre boîte de réception (et les spams) pour le code.","es":"📩 ¡Acabamos de enviar 1 cupón gratis a <b>{email}</b>! Revisa tu bandeja de entrada (y la carpeta de spam) para ver el código."},"coupon_enter_btn":{"ko":"🎟️ 받은 쿠폰 코드 입력하기","en":"🎟️ Enter the coupon code I received","ja":"🎟️ 受け取ったクーポンコードを入力する","zh":"🎟️ 輸入收到的優惠券代碼","de":"🎟️ Erhaltenen Gutscheincode eingeben","fr":"🎟️ Saisir le code promo reçu","es":"🎟️ Escribir el código de cupón recibido"}};
    Object.keys(localizedFields).forEach(function(key){ X[key]=localizedFields[key]; });
    var X7 = {"de": {"signup_now": "Kostenlos registrieren", "opt_summary": "Sprache wählen (optional)", "email_login": "Per E-Mail anmelden", "have_member_short": "Bereits kostenloses Mitglied?", "privacy_link": "Datenschutzerklärung", "referral_terms_link": "Empfehlungsbedingungen", "close": "Schließen", "back": "← Zurück", "need_email": "Bitte prüfen Sie Ihre E-Mail-Adresse.", "need_interests": "Bitte wählen Sie mindestens 1 Interesse.", "need_consents": "Sowohl die Datenschutz- als auch die Newsletter-Einwilligung sind erforderlich.", "service_pending": "Der Dienst für die kostenlose E-Mail-Registrierung wird gerade vorbereitet. Bitte versuchen Sie es in Kürze erneut.", "net_error": "Bitte prüfen Sie Ihre Internetverbindung und versuchen Sie es erneut.", "timeout_error": "Die Antwort dauert zu lange. Bitte versuchen Sie es erneut.", "copied_done": "Kopiert!", "copy_my_link": "Meinen Einladungslink kopieren", "open_book": "📖 Buch öffnen", "email_signup_instead": "Kostenlos registrieren", "save": "Speichern", "newsletter_title": "Wöchentlicher Newsletter", "find_sent_title": "📬 Bitte prüfen Sie Ihr Postfach", "share_copy": "🔗 Link kopieren", "share_web": "📱 Teilen", "share_sms": "💬 SMS senden", "coupon_title": "🎟️ Ein Buch mit Ihrem Gratis-Gutscheincode öffnen", "coupon_label": "Gutscheincode", "coupon_apply": "Gutschein einlösen und kostenlos öffnen", "coupon_book": "Buch für diesen Gutschein", "coupon_pick": "Buch wählen", "coupon_open": "🎟️ Gratis-Gutschein nutzen", "coupon_modal_sub": "Geben Sie den Gratis-Gutscheincode aus Ihrer E-Mail ein und wählen Sie ein Buch — es öffnet sich sofort kostenlos.", "coupon_search_ph": "Nach Buchtitel suchen (optional)", "coupon_current_book": "aktuelles Buch", "coupon_need_book": "Bitte wählen Sie das Buch, das Sie mit diesem Gutschein öffnen möchten.", "coupon_success": "Gutschein eingelöst — dieses Buch ist jetzt kostenlos freigeschaltet!", "coupon_working": "Wird geprüft …", "need_coupon": "Bitte prüfen Sie den Gutscheincode. (z. B. KRN-AB12-CD34)", "done_big": "Ihre Registrierung ist abgeschlossen.", "keep_credits_hint": "Nur in diesem Browser gespeichert, können Ihre Pässe beim Gerätewechsel oder Aufräumen des Browsers verloren gehen. Mit einer Zeile E-Mail bleiben Pässe und Vorteile dauerhaft sicher — auf jedem Gerät weiter nutzbar.", "keep_credits_btn": "Mit einer E-Mail dauerhaft speichern und +1 Pass erhalten", "nav_credit": "🎟️ Gratis-Buch-Pässe (beliebiger Titel): {N}", "gate_steps": "Für jede Person, die sich über Ihren Link kostenlos registriert, erhalten Sie 3 Lesepässe und 24 weitere Stunden vollen Zugang zu allen Spielen. Sie können beliebig viele Personen einladen.", "gate_code_label": "🔗 Mein Einladungslink — senden Sie diesen Link an Ihren Freund", "gate_link_label": "Für jede Person, die sich über Ihren Link kostenlos registriert, erhalten Sie 3 Lesepässe und 24 weitere Stunden vollen Zugang zu allen Spielen. Sie können beliebig viele Personen einladen.", "gate_sms": "SMS", "gate_share_label": "Für jede Person, die sich über Ihren Link kostenlos registriert, erhalten Sie 3 Lesepässe und 24 weitere Stunden vollen Zugang zu allen Spielen. Sie können beliebig viele Personen einladen.", "signup_retry_fail": "⚠️ Ihre Registrierung ist noch nicht abgeschlossen — tippen Sie unten erneut auf die Schaltfläche", "signup_retry_btn": "🔄 Erneut versuchen", "share": "Teilen", "find_result_note": "Tippen Sie auf den Magic Link in der E-Mail, um Ihren Einladungslink und Ihre Gratis-Pässe sofort zu sehen.", "magic_login_ok": "✅ Sie sind angemeldet — Empfehlungscode, Gratis-Pässe und freigeschaltete Bücher wurden geladen.", "magic_login_error": "Dieser Magic Link ist abgelaufen oder ungültig. Bitte fordern Sie per E-Mail einen neuen an."}, "fr": {"signup_now": "Inscription gratuite", "opt_summary": "Choisir la langue (facultatif)", "email_login": "Connexion par e-mail", "have_member_short": "Déjà membre gratuit ?", "privacy_link": "Politique de confidentialité", "referral_terms_link": "Conditions de parrainage", "close": "Fermer", "back": "← Retour", "need_email": "Veuillez vérifier votre adresse e-mail.", "need_interests": "Veuillez choisir au moins 1 centre d’intérêt.", "need_consents": "Le consentement à la confidentialité et celui à la lettre d’information sont tous deux requis.", "service_pending": "Le service d’inscription e-mail gratuite est en préparation. Revenez dans un instant.", "net_error": "Veuillez vérifier votre connexion Internet et réessayer.", "timeout_error": "La réponse prend trop de temps. Veuillez réessayer.", "copied_done": "Copié !", "copy_my_link": "Copier mon lien d’invitation", "open_book": "📖 Ouvrir le livre", "email_signup_instead": "Inscription gratuite", "save": "Enregistrer", "newsletter_title": "Lettre d’information hebdomadaire", "find_sent_title": "📬 Veuillez vérifier votre boîte de réception", "share_copy": "🔗 Copier le lien", "share_web": "📱 Partager", "share_sms": "💬 Envoyer un SMS", "coupon_title": "🎟️ Ouvrir un livre avec votre code promo gratuit", "coupon_label": "Code promo", "coupon_apply": "Appliquer le code et ouvrir gratuitement", "coupon_book": "Livre à débloquer avec ce code", "coupon_pick": "Choisir un livre", "coupon_open": "🎟️ Utiliser un code promo gratuit", "coupon_modal_sub": "Saisissez le code promo gratuit reçu par e-mail et choisissez un livre : il s’ouvre gratuitement tout de suite.", "coupon_search_ph": "Rechercher par titre de livre (facultatif)", "coupon_current_book": "livre actuel", "coupon_need_book": "Veuillez choisir le livre à débloquer avec ce code.", "coupon_success": "Code appliqué — ce livre est maintenant débloqué gratuitement !", "coupon_working": "Vérification…", "need_coupon": "Veuillez vérifier le code promo. (ex. : KRN-AB12-CD34)", "done_big": "Votre inscription est terminée.", "keep_credits_hint": "Enregistrés uniquement dans ce navigateur, vos crédits peuvent disparaître si vous changez d’appareil ou nettoyez votre navigateur. Avec une ligne d’e-mail, vos crédits et avantages restent en sécurité — utilisables partout.", "keep_credits_btn": "Conserver avec un e-mail (+1 crédit)", "nav_credit": "🎟️ Crédits livres gratuits (titre au choix) : {N}", "gate_steps": "Chaque fois qu’un ami s’inscrit gratuitement via votre lien, vous gagnez 3 pass de lecture et 24 heures supplémentaires d’accès à tous les jeux. Le nombre d’invitations est illimité.", "gate_code_label": "🔗 Mon lien d’invitation — envoyez ce lien à votre ami", "gate_link_label": "Chaque fois qu’un ami s’inscrit gratuitement via votre lien, vous gagnez 3 pass de lecture et 24 heures supplémentaires d’accès à tous les jeux. Le nombre d’invitations est illimité.", "gate_sms": "SMS", "gate_share_label": "Chaque fois qu’un ami s’inscrit gratuitement via votre lien, vous gagnez 3 pass de lecture et 24 heures supplémentaires d’accès à tous les jeux. Le nombre d’invitations est illimité.", "signup_retry_fail": "⚠️ Votre inscription n’est pas encore terminée — touchez le bouton ci-dessous pour réessayer", "signup_retry_btn": "🔄 Réessayer", "share": "Partager", "find_result_note": "Touchez le lien magique dans l’e-mail pour voir tout de suite votre lien d’invitation et vos crédits gratuits.", "magic_login_ok": "✅ Vous êtes connecté — votre code de parrainage, vos crédits gratuits et vos livres débloqués sont chargés.", "magic_login_error": "Ce lien magique a expiré ou n’est pas valide. Veuillez en demander un nouveau par e-mail."}, "es": {"signup_now": "Regístrate gratis", "opt_summary": "Elegir idioma (opcional)", "email_login": "Iniciar sesión con correo", "have_member_short": "¿Ya eres miembro gratis?", "privacy_link": "Política de privacidad", "referral_terms_link": "Condiciones de referidos", "close": "Cerrar", "back": "← Volver", "need_email": "Comprueba tu dirección de correo electrónico.", "need_interests": "Elige al menos 1 interés.", "need_consents": "Son necesarios tanto el consentimiento de privacidad como el del boletín.", "service_pending": "El servicio de registro gratis por correo se está preparando. Vuelve en un momento.", "net_error": "Comprueba tu conexión a internet e inténtalo de nuevo.", "timeout_error": "La respuesta está tardando demasiado. Inténtalo de nuevo.", "copied_done": "¡Copiado!", "copy_my_link": "Copiar mi enlace de invitación", "open_book": "📖 Abrir el libro", "email_signup_instead": "Regístrate gratis", "save": "Guardar", "newsletter_title": "Boletín semanal", "find_sent_title": "📬 Revisa tu bandeja de entrada", "share_copy": "🔗 Copiar enlace", "share_web": "📱 Compartir", "share_sms": "💬 Enviar SMS", "coupon_title": "🎟️ Abrir un libro con tu código de cupón gratis", "coupon_label": "Código de cupón", "coupon_apply": "Aplicar cupón y abrir gratis", "coupon_book": "Libro que abrir con este cupón", "coupon_pick": "Elegir libro", "coupon_open": "🎟️ Usar cupón gratis", "coupon_modal_sub": "Introduce el código de cupón gratis que recibiste por correo y elige un libro: se abre gratis al instante.", "coupon_search_ph": "Buscar por título del libro (opcional)", "coupon_current_book": "libro actual", "coupon_need_book": "Elige el libro que quieres abrir con este cupón.", "coupon_success": "Cupón aplicado — ¡este libro ya está desbloqueado gratis!", "coupon_working": "Comprobando…", "need_coupon": "Revisa el código de cupón. (p. ej., KRN-AB12-CD34)", "done_big": "Ya te has registrado.", "keep_credits_hint": "Guardados solo en este navegador, tus pases pueden perderse si cambias de dispositivo o limpias el navegador. Con una línea de correo, tus pases y ventajas quedan a salvo, disponibles en cualquier lugar.", "keep_credits_btn": "Conservar con un correo (+1 pase)", "nav_credit": "🎟️ Pases de libro gratis (cualquier título): {N}", "gate_steps": "Por cada amigo que se registre gratis a través de tu enlace, recibes 3 pases de lectura y 24 horas más de acceso completo a todos los juegos. Puedes invitar a tantas personas como quieras.", "gate_code_label": "🔗 Mi enlace de invitación — envía este enlace a tu amigo", "gate_link_label": "Por cada amigo que se registre gratis a través de tu enlace, recibes 3 pases de lectura y 24 horas más de acceso completo a todos los juegos. Puedes invitar a tantas personas como quieras.", "gate_sms": "SMS", "gate_share_label": "Por cada amigo que se registre gratis a través de tu enlace, recibes 3 pases de lectura y 24 horas más de acceso completo a todos los juegos. Puedes invitar a tantas personas como quieras.", "signup_retry_fail": "⚠️ Tu registro aún no se ha completado — pulsa el botón de abajo para intentarlo de nuevo", "signup_retry_btn": "🔄 Intentar de nuevo", "share": "Compartir", "find_result_note": "Pulsa el enlace mágico del correo para ver al instante tu enlace de invitación y tus pases gratis.", "magic_login_ok": "✅ Sesión iniciada — tu código de referido, tus pases gratis y tus libros desbloqueados ya están cargados.", "magic_login_error": "Este enlace mágico ha caducado o no es válido. Solicita uno nuevo por correo."}};
    var localizedGate={"gate_steps":{"de":"Für jede kostenlose Registrierung über Ihren Link erhalten Sie 3 Lesepässe. Alle Spielstufen bleiben jeweils 24 Stunden länger freigeschaltet. Sie können beliebig viele Freunde einladen.","fr":"Chaque ami qui s’inscrit gratuitement via votre lien vous rapporte 3 pass de lecture et prolonge de 24 heures l’accès à tous les niveaux de tous les jeux. Invitez autant d’amis que vous le souhaitez.","es":"Por cada amigo que se registre gratis con tu enlace, recibes 3 pases de lectura y 24 horas más de acceso a todos los niveles de todos los juegos. Puedes invitar a tantos amigos como quieras."},"gate_link_label":{"de":"Für jede kostenlose Registrierung über Ihren Link erhalten Sie 3 Lesepässe. Alle Spielstufen bleiben jeweils 24 Stunden länger freigeschaltet. Sie können beliebig viele Freunde einladen.","fr":"Chaque ami qui s’inscrit gratuitement via votre lien vous rapporte 3 pass de lecture et prolonge de 24 heures l’accès à tous les niveaux de tous les jeux. Invitez autant d’amis que vous le souhaitez.","es":"Por cada amigo que se registre gratis con tu enlace, recibes 3 pases de lectura y 24 horas más de acceso a todos los niveles de todos los juegos. Puedes invitar a tantos amigos como quieras."},"gate_share_label":{"de":"Für jede kostenlose Registrierung über Ihren Link erhalten Sie 3 Lesepässe. Alle Spielstufen bleiben jeweils 24 Stunden länger freigeschaltet. Sie können beliebig viele Freunde einladen.","fr":"Chaque ami qui s’inscrit gratuitement via votre lien vous rapporte 3 pass de lecture et prolonge de 24 heures l’accès à tous les niveaux de tous les jeux. Invitez autant d’amis que vous le souhaitez.","es":"Por cada amigo que se registre gratis con tu enlace, recibes 3 pases de lectura y 24 horas más de acceso a todos los niveles de todos los juegos. Puedes invitar a tantos amigos como quieras."}};
    Object.keys(localizedGate).forEach(function(key){Object.keys(localizedGate[key]).forEach(function(lg){X7[lg][key]=localizedGate[key][lg];});});
    Object.keys(X7).forEach(function (lg) {
      Object.keys(X7[lg]).forEach(function (k) { if (X[k]) X[k][lg] = X7[lg][k]; else X[k] = { ko: X7[lg][k] }; });
    });
  })();
  function x(key, lang) { return (X[key] && (X[key][lang] || X[key][fallbackLang(lang)] || X[key].ko)) || ""; }

  var XFALL = {
    credits_banner: {
      ko: "🎁 무료 열람권 {N}장이 준비됐어요! 아래에서 표지를 보고 원하는 책을 고르면 바로 무료로 열립니다",
      en: "🎁 Your free book credits ({N}) are ready! Look at the covers below and pick the book you want — it opens free right away",
      ja: "🎁 無料閲覧券 {N}枚の準備ができました！下の表紙を見て、読みたい本を選んで押すとすぐに無料で開けます",
      zh: "🎁 免費閱覽券 {N} 張已準備好！看下方封面，選擇想看的書就能立即免費開啟"
    },
    signup_guide_title: { ko: "가입이 완료됐어요.", en: "Sign-up complete.", ja: "登録が完了しました。", zh: "註冊成功。" },
    signup_step1: { ko: "상단에서 열람권 잔액을 확인하세요.", en: "Check your pass balance at the top of the page.", ja: "画面上部で閲覧券の残り枚数をご確認ください。", zh: "請在頁面上方查看剩餘閱覽券。" },
    signup_step2: { ko: "② 스토어에서 원하는 책 아무거나 고르기", en: "② Pick any book you like in the store", ja: "② ストアで好きな本を選ぶ", zh: "② 在書店任選想看的書" },
    signup_step3: { ko: "③ [이 책 바로 열기] 한 번 누르면 바로 읽기", en: "③ Tap [Open this book] once and start reading", ja: "③ ［この本をすぐ開く］を1回押せばすぐ読めます", zh: "③ 點一次［立即開啟本書］就能馬上閱讀" },
    signup_guide_spam: { ko: "내 링크로 친구가 무료 가입할 때마다 열람권 3장과 모든 게임 잠금 해제 시간 24시간이 누적됩니다. 초대 인원은 제한이 없습니다.", en: "For every friend who signs up for free through your link, you get 3 reading passes and 24 more hours of full game access. There’s no limit on referrals.", ja: "招待リンクからお友だちが無料登録するたびに、閲覧券が3枚もらえ、全ゲームのロック解除期間が24時間ずつ延びます。招待人数に上限はありません。", zh: "每有一位好友透過您的邀請連結完成免費註冊，您就能獲得 3 張閱覽券，所有遊戲的解鎖時間也會累加 24 小時。邀請人數不限。" },
    claim_book_btn: { ko: "🎁 내 무료 열람권({N}장)으로 이 책 바로 무료 열기", en: "🎁 Open this book free with my credit ({N})", ja: "🎁 私の無料閲覧券（{N}枚）でこの本を今すぐ無料で開く", zh: "🎁 用我的免費閱覽券（{N} 張）立即免費開啟這本書" },
    ref_welcome_title: { ko: "무료 가입", en: "Sign up for free", ja: "無料で登録", zh: "免費註冊" },
    ref_welcome_btn: { ko: "무료 가입", en: "Sign up for free", ja: "無料で登録", zh: "免費註冊" },
    ref_welcome_note: {"ko":"내 링크로 친구가 무료 회원가입을 마칠 때마다 열람권 3장을 드려요. 모든 게임의 잠금 해제 시간이 24시간씩 누적돼요. 초대 인원은 제한이 없어요.","en":"For each friend who signs up for free through your link, you get 3 book passes and 24 more hours with all game levels unlocked. Invite as many friends as you like.","ja":"紹介リンクから友だちが無料登録するたびに、閲覧券が3枚もらえ、全ゲームのすべての難易度を遊べる期間が24時間ずつ延びます。紹介人数に上限はありません。","zh":"每有一位朋友透過您的連結免費註冊，您就能獲得 3 張閱覽券，所有遊戲的全部難度解鎖時間再延長 24 小時。邀請人數不限。","de":"Für jede kostenlose Registrierung über Ihren Link erhalten Sie 3 Lesepässe. Alle Spielstufen bleiben jeweils 24 Stunden länger freigeschaltet. Sie können beliebig viele Freunde einladen.","fr":"Chaque ami qui s’inscrit gratuitement via votre lien vous rapporte 3 pass de lecture et prolonge de 24 heures l’accès à tous les niveaux de tous les jeux. Invitez autant d’amis que vous le souhaitez.","es":"Por cada amigo que se registre gratis con tu enlace, recibes 3 pases de lectura y 24 horas más de acceso a todos los niveles de todos los juegos. Puedes invitar a tantos amigos como quieras."},
    both_title: {"ko":"친구 초대","en":"Invite friends","ja":"友だちを招待","zh":"邀請朋友","de":"Freunde einladen","fr":"Inviter des amis","es":"Invita a tus amigos"},
    both_body: {
"ko":"내 링크로 친구가 무료 회원가입을 마칠 때마다 열람권 3장을 드려요. 모든 게임의 잠금 해제 시간이 24시간씩 누적돼요. 초대 인원은 제한이 없어요.","en":"For each friend who signs up for free through your link, you get 3 book passes and 24 more hours with all game levels unlocked. Invite as many friends as you like.","ja":"紹介リンクから友だちが無料登録するたびに、閲覧券が3枚もらえ、全ゲームのすべての難易度を遊べる期間が24時間ずつ延びます。紹介人数に上限はありません。","zh":"每有一位朋友透過您的連結免費註冊，您就能獲得 3 張閱覽券，所有遊戲的全部難度解鎖時間再延長 24 小時。邀請人數不限。","de":"Für jede kostenlose Registrierung über Ihren Link erhalten Sie 3 Lesepässe. Alle Spielstufen bleiben jeweils 24 Stunden länger freigeschaltet. Sie können beliebig viele Freunde einladen.","fr":"Chaque ami qui s’inscrit gratuitement via votre lien vous rapporte 3 pass de lecture et prolonge de 24 heures l’accès à tous les niveaux de tous les jeux. Invitez autant d’amis que vous le souhaitez.","es":"Por cada amigo que se registre gratis con tu enlace, recibes 3 pases de lectura y 24 horas más de acceso a todos los niveles de todos los juegos. Puedes invitar a tantos amigos como quieras."



    },
    viral_share_title: {"ko":"내 링크로 친구가 무료 회원가입을 마칠 때마다 열람권 3장을 드려요. 모든 게임의 잠금 해제 시간이 24시간씩 누적돼요. 초대 인원은 제한이 없어요.","en":"For each friend who signs up for free through your link, you get 3 book passes and 24 more hours with all game levels unlocked. Invite as many friends as you like.","ja":"紹介リンクから友だちが無料登録するたびに、閲覧券が3枚もらえ、全ゲームのすべての難易度を遊べる期間が24時間ずつ延びます。紹介人数に上限はありません。","zh":"每有一位朋友透過您的連結免費註冊，您就能獲得 3 張閱覽券，所有遊戲的全部難度解鎖時間再延長 24 小時。邀請人數不限。","de":"Für jede kostenlose Registrierung über Ihren Link erhalten Sie 3 Lesepässe. Alle Spielstufen bleiben jeweils 24 Stunden länger freigeschaltet. Sie können beliebig viele Freunde einladen.","fr":"Chaque ami qui s’inscrit gratuitement via votre lien vous rapporte 3 pass de lecture et prolonge de 24 heures l’accès à tous les niveaux de tous les jeux. Invitez autant d’amis que vous le souhaitez.","es":"Por cada amigo que se registre gratis con tu enlace, recibes 3 pases de lectura y 24 horas más de acceso a todos los niveles de todos los juegos. Puedes invitar a tantos amigos como quieras."},
    viral_kakao: { ko: "카카오톡", en: "KakaoTalk", ja: "カカオトーク", zh: "KakaoTalk" },
    viral_line: { ko: "LINE", en: "LINE", ja: "LINE", zh: "LINE" },
    viral_wa: { ko: "WhatsApp", en: "WhatsApp", ja: "WhatsApp", zh: "WhatsApp" },
    viral_x: { ko: "X", en: "X", ja: "X", zh: "X" },
    viral_copy: { ko: "링크 복사", en: "Copy link", ja: "リンクをコピー", zh: "複製連結" },
    claim_success_toast: { ko: "✅ 무료 열람권 {N}장이 준비됐어요. 아래 표지에서 원하는 책을 골라 보세요.", en: "✅ {N} free book credit(s) ready. Pick any cover below.", ja: "✅ 無料閲覧券 {N}枚の準備ができました。下の表紙から選んでください。", zh: "✅ 免費閱覽券 {N} 張已準備好，請從下方封面挑一本。" },
    claim_already_toast: { ko: "✅ 무료 열람권 {N}장이 준비되어 있어요.", en: "✅ {N} free book credit(s) ready.", ja: "✅ 無料閲覧券 {N}枚が準備されています。", zh: "✅ 免費閱覽券 {N} 張已準備好。" },
    claim_error: { ko: "인증 링크가 만료되었거나 올바르지 않습니다. 다시 시도해 주세요.", en: "This link has expired or is invalid. Please try again.", ja: "リンクの有効期限が切れているか、正しくありません。もう一度お試しください。", zh: "連結已過期或不正確，請再試一次。" },
    member_go_store: { ko: "📚 스토어에서 표지 보고 책 고르기 →", en: "📚 Browse covers and pick a book →", ja: "📚 ストアで表紙を見て本を選ぶ →", zh: "📚 到書店看封面挑一本書 →" },
    credit_breakdown: { ko: "보유 열람권 합계 {T}장 = 회원 열람권 {S}장 + 보너스 {B}장", en: "Total free credits: {T} = member credits {S} + bonus {B}", ja: "無料閲覧券 合計 {T}枚 = 会員閲覧券 {S}枚 + ボーナス {B}枚", zh: "免費閱覽券合計 {T} 張 = 會員閱覽券 {S} 張 + 獎勵 {B} 張" },
    legacy_coupon_summary: { ko: "이전에 받은 쿠폰 코드가 있으신가요? (구버전 쿠폰 입력)", en: "Have an old coupon code? (legacy coupon entry)", ja: "以前に受け取ったクーポンコードはありますか？（旧クーポン入力）", zh: "以前收到過優惠券代碼嗎？（舊版優惠券輸入）" },
    free_reader_share_title: {"ko":"내 링크로 친구가 무료 회원가입을 마칠 때마다 열람권 3장을 드려요. 모든 게임의 잠금 해제 시간이 24시간씩 누적돼요. 초대 인원은 제한이 없어요.","en":"For each friend who signs up for free through your link, you get 3 book passes and 24 more hours with all game levels unlocked. Invite as many friends as you like.","ja":"紹介リンクから友だちが無料登録するたびに、閲覧券が3枚もらえ、全ゲームのすべての難易度を遊べる期間が24時間ずつ延びます。紹介人数に上限はありません。","zh":"每有一位朋友透過您的連結免費註冊，您就能獲得 3 張閱覽券，所有遊戲的全部難度解鎖時間再延長 24 小時。邀請人數不限。","de":"Für jede kostenlose Registrierung über Ihren Link erhalten Sie 3 Lesepässe. Alle Spielstufen bleiben jeweils 24 Stunden länger freigeschaltet. Sie können beliebig viele Freunde einladen.","fr":"Chaque ami qui s’inscrit gratuitement via votre lien vous rapporte 3 pass de lecture et prolonge de 24 heures l’accès à tous les niveaux de tous les jeux. Invitez autant d’amis que vous le souhaitez.","es":"Por cada amigo que se registre gratis con tu enlace, recibes 3 pases de lectura y 24 horas más de acceso a todos los niveles de todos los juegos. Puedes invitar a tantos amigos como quieras."},
    no_credits_hint2: {"ko":"내 링크로 친구가 무료 회원가입을 마칠 때마다 열람권 3장을 드려요. 모든 게임의 잠금 해제 시간이 24시간씩 누적돼요. 초대 인원은 제한이 없어요.","en":"For each friend who signs up for free through your link, you get 3 book passes and 24 more hours with all game levels unlocked. Invite as many friends as you like.","ja":"紹介リンクから友だちが無料登録するたびに、閲覧券が3枚もらえ、全ゲームのすべての難易度を遊べる期間が24時間ずつ延びます。紹介人数に上限はありません。","zh":"每有一位朋友透過您的連結免費註冊，您就能獲得 3 張閱覽券，所有遊戲的全部難度解鎖時間再延長 24 小時。邀請人數不限。","de":"Für jede kostenlose Registrierung über Ihren Link erhalten Sie 3 Lesepässe. Alle Spielstufen bleiben jeweils 24 Stunden länger freigeschaltet. Sie können beliebig viele Freunde einladen.","fr":"Chaque ami qui s’inscrit gratuitement via votre lien vous rapporte 3 pass de lecture et prolonge de 24 heures l’accès à tous les niveaux de tous les jeux. Invitez autant d’amis que vous le souhaitez.","es":"Por cada amigo que se registre gratis con tu enlace, recibes 3 pases de lectura y 24 horas más de acceso a todos los niveles de todos los juegos. Puedes invitar a tantos amigos como quieras."},
  };
  function cx(key, lang) {
    lang = normLang(lang || currentLang());
    var c = D.claim && (D.claim[lang] || D.claim[fallbackLang(lang)] || D.claim.ko);
    if (c && c[key] != null && c[key] !== "") return String(c[key]);
    var cf = D.claim && D.claim[fallbackLang(lang)];
    if (cf && cf[key] != null && cf[key] !== "") return String(cf[key]);
    if (D.claim && D.claim.ko && D.claim.ko[key] != null) return String(D.claim.ko[key]);
    if (XFALL[key]) return XFALL[key][lang] || XFALL[key][fallbackLang(lang)] || XFALL[key].ko || "";
    return x(key, lang);
  }
  function nfmt(str, n) { return String(str || "").replace(/\{N\}/g, String(n == null ? 0 : n)); }

  var ERR = {
    ko: {
      BAD_ACTION: "알 수 없는 요청입니다.", BAD_REQUEST: "요청 형식이 올바르지 않습니다.",
      INVALID_EMAIL: "이메일 주소를 확인해 주세요.", INVALID_LANG: "지원하지 않는 언어입니다. (ko/en/ja/zh)",
      INVALID_INTERESTS: "관심 분야를 1개 이상 선택해 주세요.",
      CONSENT_REQUIRED: "📩 이메일 무료 등록을 위해 개인정보처리방침 동의와 뉴스레터 수신 동의가 모두 필요합니다.",
      EMAIL_EXISTS: "이미 📩 이메일 무료 등록된 이메일입니다. 이메일로 내 초대 링크·무료 열람권을 받아 보세요.",
      RATE_LIMITED: "요청이 너무 잦습니다. 잠시 후 다시 시도해 주세요.",
      UNAUTHORIZED: "회원 확인이 필요합니다.", INVALID_TOKEN: "회원 정보를 확인할 수 없습니다. 이메일로 매직 링크를 다시 받아 주세요.",
      TOKEN_EXPIRED: "세션이 만료되었습니다. 이메일로 내 초대 링크·무료 열람권을 다시 받아 주세요.",
      ACCOUNT_DISABLED: "이용할 수 없는 계정입니다.", NOT_FOUND: "도서를 찾을 수 없습니다.",
      NOT_REDEEMABLE: "이 책은 무료 열람권 대상이 아닙니다. 무료 책은 그냥 보시면 됩니다.",
      ALREADY_UNLOCKED: "이미 무료 열람권으로 열어 둔 책입니다.", NO_CREDITS: "내 링크로 친구가 무료 회원가입을 마칠 때마다 열람권 3장을 드려요. 모든 게임의 잠금 해제 시간이 24시간씩 누적돼요. 초대 인원은 제한이 없어요.",
      INVALID_CODE: "추천 코드를 찾을 수 없습니다.",
      INVALID_MAGIC: "매직 링크가 만료되었거나 이미 사용되었습니다. 이메일로 다시 받아 주세요.",
      INVALID_CLAIM: "인증 링크가 만료되었거나 올바르지 않습니다. 다시 시도해 주세요.",
      CLAIM_EXPIRED: "인증 링크가 만료되었습니다. 다시 시도해 주세요.",
      INVALID_COUPON: "쿠폰 코드를 확인해 주세요. (예: KRN-AB12-CD34)", COUPON_USED: "이미 사용된 쿠폰입니다. 쿠폰은 1회만 사용할 수 있습니다.",
      MAIL_UNAVAILABLE: "메일 발송 한도를 초과해 잠시 보낼 수 없습니다. 잠시 후 다시 시도해 주세요.",
      SERVER_ERROR: "일시적인 오류가 발생했습니다. 잠시 후 다시 시도해 주세요."
    },
    en: {
      BAD_ACTION: "Unknown request.", BAD_REQUEST: "Invalid request format.", INVALID_EMAIL: "Please check your email address.",
      INVALID_LANG: "Unsupported language. (ko/en/ja/zh)", INVALID_INTERESTS: "Please choose at least one interest.",
      CONSENT_REQUIRED: "For the 📩 Free Email Sign-Up, both the privacy-policy consent and the newsletter consent are required.",
      EMAIL_EXISTS: "This email already completed a 📩 Free Email Sign-Up. Request a magic link by email to see your invite link and credits.",
      RATE_LIMITED: "Too many requests. Please try again later.", UNAUTHORIZED: "Member verification is required.",
      INVALID_TOKEN: "Your member session could not be verified. Please request a magic link by email.",
      TOKEN_EXPIRED: "Your session has expired. Request a magic link by email to continue.",
      ACCOUNT_DISABLED: "This account is not available.", NOT_FOUND: "Book not found.",
      NOT_REDEEMABLE: "This book is not eligible for a free credit. Free books can be read without one.",
      ALREADY_UNLOCKED: "This book is already unlocked with a credit.", NO_CREDITS: "For each friend who signs up for free through your link, you get 3 book passes and 24 more hours with all game levels unlocked. Invite as many friends as you like.",
      INVALID_CODE: "Referral code not found.",
      INVALID_MAGIC: "This magic link has expired or was already used. Please request a new one by email.",
      INVALID_CLAIM: "This verification link is invalid. Please request a new link by email.",
      CLAIM_EXPIRED: "This verification link has expired. Please request a new link by email.",
      INVALID_COUPON: "Please check the coupon code. (e.g. KRN-AB12-CD34)", COUPON_USED: "This coupon has already been used. Each coupon works once.",
      MAIL_UNAVAILABLE: "Sending is temporarily paused by the daily limit. Please try again later.",
      SERVER_ERROR: "Something went wrong. Please try again shortly."
    },
    ja: {
      BAD_ACTION: "不明なリクエストです。", BAD_REQUEST: "リクエスト形式が正しくありません。", INVALID_EMAIL: "メールアドレスをご確認ください。",
      INVALID_LANG: "対応していない言語です。(ko/en/ja/zh)", INVALID_INTERESTS: "興味分野を1つ以上選択してください。",
      CONSENT_REQUIRED: "📩 メールで無料登録には、プライバシーポリシーへの同意とニュースレター受信同意の両方が必要です。",
      EMAIL_EXISTS: "このメールアドレスはすでに 📩 メールで無料登録 済みです。メールで招待リンク・無料閲覧券を受け取ってください。",
      RATE_LIMITED: "リクエストが多すぎます。しばらくしてから再度お試しください。", UNAUTHORIZED: "会員確認が必要です。",
      INVALID_TOKEN: "会員情報を確認できません。メールでマジックリンクを再送してください。",
      TOKEN_EXPIRED: "セッションの有効期限が切れました。メールでマジックリンクを再送してください。",
      ACCOUNT_DISABLED: "このアカウントは利用できません。", NOT_FOUND: "本が見つかりません。",
      NOT_REDEEMABLE: "この本は無料閲覧券の対象外です。無料の本はそのままお読みいただけます。",
      ALREADY_UNLOCKED: "すでに閲覧券で開いた本です。", NO_CREDITS: "紹介リンクから友だちが無料登録するたびに、閲覧券が3枚もらえ、全ゲームのすべての難易度を遊べる期間が24時間ずつ延びます。紹介人数に上限はありません。",
      INVALID_CODE: "紹介コードが見つかりません。",
      INVALID_MAGIC: "マジックリンクの有効期限が切れているか、すでに使用されています。メールで再度受け取ってください。",
      INVALID_CLAIM: "認証リンクが正しくありません。メールで新しいリンクを受け取ってください。",
      CLAIM_EXPIRED: "認証リンクの有効期限が切れました。メールで新しいリンクを受け取ってください。",
      INVALID_COUPON: "クーポンコードをご確認ください。（例：KRN-AB12-CD34）", COUPON_USED: "このクーポンはすでに使用されています。クーポンは1回のみ有効です。",
      MAIL_UNAVAILABLE: "1日の送信上限に達したため、しばらく送信できません。後ほどお試しください。",
      SERVER_ERROR: "一時的なエラーが発生しました。しばらくしてから再度お試しください。"
    },
    zh: {
      BAD_ACTION: "不明的要求。", BAD_REQUEST: "要求格式不正確。", INVALID_EMAIL: "請確認電子郵件地址。",
      INVALID_LANG: "不支援的語言。(ko/en/ja/zh)", INVALID_INTERESTS: "請至少選擇 1 個興趣領域。",
      CONSENT_REQUIRED: "📩 電子郵件免費註冊 需要同時同意隱私權政策與電子報收件。",
      EMAIL_EXISTS: "此電子郵件已完成 📩 電子郵件免費註冊，請以電子郵件取得邀請連結與免費閱覽券。",
      RATE_LIMITED: "請求過於頻繁，請稍後再試。", UNAUTHORIZED: "需要會員身分確認。",
      INVALID_TOKEN: "無法確認會員工作階段，請以電子郵件重新取得魔術連結。",
      TOKEN_EXPIRED: "工作階段已逾時，請以電子郵件重新取得魔術連結。",
      ACCOUNT_DISABLED: "此帳號無法使用。", NOT_FOUND: "找不到書籍。",
      NOT_REDEEMABLE: "此書不適用免費閱覽券。免費書可直接閱讀。",
      ALREADY_UNLOCKED: "此書已以免費閱覽券開啟。", NO_CREDITS: "每有一位朋友透過您的連結免費註冊，您就能獲得 3 張閱覽券，所有遊戲的全部難度解鎖時間再延長 24 小時。邀請人數不限。",
      INVALID_CODE: "找不到推薦代碼。",
      INVALID_MAGIC: "魔術連結已過期或已使用過，請重新以電子郵件申請。",
      INVALID_CLAIM: "驗證連結不正確，請重新以電子郵件取得新連結。",
      CLAIM_EXPIRED: "驗證連結已過期，請重新以電子郵件取得新連結。",
      INVALID_COUPON: "請確認優惠券代碼。（例：KRN-AB12-CD34）", COUPON_USED: "此優惠券已使用過。每張優惠券限用 1 次。",
      MAIL_UNAVAILABLE: "已達每日寄送上限，暫時無法寄送，請稍後再試。",
      SERVER_ERROR: "發生暫時性錯誤，請稍後再試。"
    },
    de: {
      BAD_ACTION: "Unbekannte Anfrage.", BAD_REQUEST: "Ungültiges Anfrageformat.", INVALID_EMAIL: "Bitte prüfen Sie Ihre E-Mail-Adresse.",
      INVALID_LANG: "Nicht unterstützte Sprache. (ko/en/ja/zh/de/fr/es)", INVALID_INTERESTS: "Bitte wählen Sie mindestens ein Interesse.",
      CONSENT_REQUIRED: "Für die 📩 kostenlose E-Mail-Registrierung sind sowohl die Datenschutz- als auch die Newsletter-Einwilligung erforderlich.",
      EMAIL_EXISTS: "Diese E-Mail-Adresse ist bereits über die 📩 kostenlose E-Mail-Registrierung angemeldet. Fordern Sie per E-Mail einen Magic Link an, um Einladungslink und Pässe zu sehen.",
      RATE_LIMITED: "Zu viele Anfragen. Bitte versuchen Sie es später erneut.", UNAUTHORIZED: "Mitgliedsbestätigung erforderlich.",
      INVALID_TOKEN: "Ihre Mitgliedssitzung konnte nicht bestätigt werden. Bitte fordern Sie per E-Mail einen Magic Link an.",
      TOKEN_EXPIRED: "Ihre Sitzung ist abgelaufen. Bitte fordern Sie per E-Mail einen Magic Link an.",
      ACCOUNT_DISABLED: "Dieses Konto ist nicht verfügbar.", NOT_FOUND: "Buch nicht gefunden.",
      NOT_REDEEMABLE: "Dieses Buch ist nicht für einen Gratis-Pass geeignet. Gratis-Bücher können ohne Pass gelesen werden.",
      ALREADY_UNLOCKED: "Dieses Buch ist bereits mit einem Pass freigeschaltet.", NO_CREDITS: "Für jede kostenlose Registrierung über Ihren Link erhalten Sie 3 Lesepässe. Alle Spielstufen bleiben jeweils 24 Stunden länger freigeschaltet. Sie können beliebig viele Freunde einladen.",
      INVALID_CODE: "Empfehlungscode nicht gefunden.",
      INVALID_MAGIC: "Dieser Magic Link ist abgelaufen oder wurde bereits verwendet. Bitte fordern Sie per E-Mail einen neuen an.",
      INVALID_CLAIM: "Dieser Bestätigungslink ist ungültig. Bitte fordern Sie per E-Mail einen neuen Link an.",
      CLAIM_EXPIRED: "Dieser Bestätigungslink ist abgelaufen. Bitte fordern Sie per E-Mail einen neuen Link an.",
      INVALID_COUPON: "Bitte prüfen Sie den Gutscheincode. (z. B. KRN-AB12-CD34)", COUPON_USED: "Dieser Gutschein wurde bereits verwendet. Jeder Gutschein gilt einmal.",
      MAIL_UNAVAILABLE: "Der Versand ist wegen des Tageslimits vorübergehend pausiert. Bitte versuchen Sie es später erneut.",
      SERVER_ERROR: "Es ist ein Fehler aufgetreten. Bitte versuchen Sie es in Kürze erneut."
    },
    fr: {
      BAD_ACTION: "Requête inconnue.", BAD_REQUEST: "Format de requête invalide.", INVALID_EMAIL: "Veuillez vérifier votre adresse e-mail.",
      INVALID_LANG: "Langue non prise en charge. (ko/en/ja/zh/de/fr/es)", INVALID_INTERESTS: "Veuillez choisir au moins un centre d’intérêt.",
      CONSENT_REQUIRED: "Pour l’📩 inscription e-mail gratuite, le consentement à la confidentialité et celui à la lettre d’information sont tous deux requis.",
      EMAIL_EXISTS: "Cette adresse e-mail a déjà terminé une 📩 inscription e-mail gratuite. Demandez un lien magique par e-mail pour voir votre lien d’invitation et vos crédits.",
      RATE_LIMITED: "Trop de requêtes. Veuillez réessayer plus tard.", UNAUTHORIZED: "Vérification de membre requise.",
      INVALID_TOKEN: "Votre session membre n’a pas pu être vérifiée. Veuillez demander un lien magique par e-mail.",
      TOKEN_EXPIRED: "Votre session a expiré. Demandez un lien magique par e-mail pour continuer.",
      ACCOUNT_DISABLED: "Ce compte n’est pas disponible.", NOT_FOUND: "Livre introuvable.",
      NOT_REDEEMABLE: "Ce livre n’est pas éligible à un crédit gratuit. Les livres gratuits se lisent sans crédit.",
      ALREADY_UNLOCKED: "Ce livre est déjà débloqué avec un crédit.", NO_CREDITS: "Chaque ami qui s’inscrit gratuitement via votre lien vous rapporte 3 pass de lecture et prolonge de 24 heures l’accès à tous les niveaux de tous les jeux. Invitez autant d’amis que vous le souhaitez.",
      INVALID_CODE: "Code de parrainage introuvable.",
      INVALID_MAGIC: "Ce lien magique a expiré ou a déjà été utilisé. Veuillez en demander un nouveau par e-mail.",
      INVALID_CLAIM: "Ce lien de vérification est invalide. Veuillez demander un nouveau lien par e-mail.",
      CLAIM_EXPIRED: "Ce lien de vérification a expiré. Veuillez demander un nouveau lien par e-mail.",
      INVALID_COUPON: "Veuillez vérifier le code promo. (ex. : KRN-AB12-CD34)", COUPON_USED: "Ce code promo a déjà été utilisé. Chaque code ne fonctionne qu’une fois.",
      MAIL_UNAVAILABLE: "L’envoi est momentanément suspendu (limite quotidienne atteinte). Veuillez réessayer plus tard.",
      SERVER_ERROR: "Une erreur est survenue. Veuillez réessayer dans un instant."
    },
    es: {
      BAD_ACTION: "Solicitud desconocida.", BAD_REQUEST: "Formato de solicitud no válido.", INVALID_EMAIL: "Comprueba tu dirección de correo electrónico.",
      INVALID_LANG: "Idioma no compatible. (ko/en/ja/zh/de/fr/es)", INVALID_INTERESTS: "Elige al menos un interés.",
      CONSENT_REQUIRED: "Para el 📩 registro gratis por correo se necesitan tanto el consentimiento de privacidad como el del boletín.",
      EMAIL_EXISTS: "Este correo ya completó un 📩 registro gratis por correo. Solicita un enlace mágico por correo para ver tu enlace de invitación y tus pases.",
      RATE_LIMITED: "Demasiadas solicitudes. Inténtalo más tarde.", UNAUTHORIZED: "Se requiere verificación de miembro.",
      INVALID_TOKEN: "No se pudo verificar tu sesión de miembro. Solicita un enlace mágico por correo.",
      TOKEN_EXPIRED: "Tu sesión ha caducado. Solicita un enlace mágico por correo para continuar.",
      ACCOUNT_DISABLED: "Esta cuenta no está disponible.", NOT_FOUND: "Libro no encontrado.",
      NOT_REDEEMABLE: "Este libro no es válido para un pase gratis. Los libros gratis se leen sin pase.",
      ALREADY_UNLOCKED: "Este libro ya está desbloqueado con un pase.", NO_CREDITS: "Por cada amigo que se registre gratis con tu enlace, recibes 3 pases de lectura y 24 horas más de acceso a todos los niveles de todos los juegos. Puedes invitar a tantos amigos como quieras.",
      INVALID_CODE: "Código de referido no encontrado.",
      INVALID_MAGIC: "Este enlace mágico ha caducado o ya se usó. Solicita uno nuevo por correo.",
      INVALID_CLAIM: "Este enlace de verificación no es válido. Solicita un enlace nuevo por correo.",
      CLAIM_EXPIRED: "Este enlace de verificación ha caducado. Solicita un enlace nuevo por correo.",
      INVALID_COUPON: "Revisa el código de cupón. (p. ej., KRN-AB12-CD34)", COUPON_USED: "Este cupón ya se usó. Cada cupón sirve una sola vez.",
      MAIL_UNAVAILABLE: "El envío está en pausa por el límite diario. Inténtalo más tarde.",
      SERVER_ERROR: "Ha ocurrido un error. Inténtalo de nuevo en un momento."
    }
  };
  function errText(err, lang) {
    lang = lang || currentLang();
    var code = (err && err.code) || "SERVER_ERROR";
    if (code === "NO_API") return x("service_pending", lang);
    if (code === "NETWORK") return x("net_error", lang);
    if (code === "TIMEOUT") return x("timeout_error", lang);
    if (typeof code === "string" && err && err.message) return String(err.message);
    if (/aborted/i.test(String((err && err.message) || ""))) return x("timeout_error", lang);
    var table = ERR[lang] || ERR[fallbackLang(lang)] || ERR.ko;
    return table[code] || table.SERVER_ERROR;
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  var state = {
    token: readToken(),
    member: readMember(),
    access: null,
    readerSlug: "",
    modalOpen: false,
    modalView: "",
    modalCtx: {},
    modalBack: "",
    memberLang: "",
    magicError: "",
    claimNotice: "",
    claimErrorText: "",
    legalLoaded: {},
    myBooks: null,
    myBooksLoading: false,
    myBooksTried: false
  };
  var accountEpoch = 0;
  var __meSyncAt = 0;   /* PR #103S — action=me 즉시 동기화 1회 가드 */
  function isLoggedIn() { return !!(state.token && state.member && state.token === readToken()); }
  function resetAccess() {
    accountEpoch++;
    state.access = null;
    state.myBooks = null;
    window.__kmReaderAccess = null;
    window.__kmReaderUnlocked = false;
    window.__kmReaderAdSupported = true;
  }
  window.addEventListener('storage', function (event) {
    if (event.key !== K.token && event.key !== null) return;
    if (readToken() === state.token) return;
    resetAccess();
    state.token = readToken();
    state.member = null;
    emitMember();
    if (state.token && hasApi()) apiPost('me', { token: state.token }).then(function (data) {
      if (data && data.member) setSession(state.token, data.member);
    }).catch(function () {});
  });

  function isAdFree() {
    var m = state.member;
    if (!isLoggedIn()) return false;
    if (m.ad_free === true) return true;
    if (m.ad_free === false) return false;
    var t = m.ad_free_until ? Date.parse(m.ad_free_until) : 0;
    return isFinite(t) && t > Date.now();
  }

  function adFreeTrialOn() { try { return !!(window.KPAdTrial && window.KPAdTrial.active()); } catch (e) { return false; } }
  function emitMember() {
    try { document.dispatchEvent(new CustomEvent("km:member", { detail: { member: state.member, token: state.token } })); } catch (e) {}
  }
  function setSession(token, member) {
    if (token && state.token !== token) { resetAccess(); state.member = null; }
    if (token) { state.token = token; lsSet(K.token, token); rememberTokenCookie(token); }
    if (member) { state.member = member; lsSet(K.member, JSON.stringify(member)); }
    try { vaultSyncMember(member); } catch (eV) {}
    emitMember();

    try { if (window.KorenartPin6 && typeof window.KorenartPin6.onSession === "function") window.KorenartPin6.onSession(token, member); } catch (eKP6) {}
  }
  function clearSession() {
    resetAccess();
    state.token = ""; state.member = null; state.access = null;
    state.myBooks = null; state.myBooksLoading = false; state.myBooksTried = false;
    lsDel(K.token); lsDel(K.member); lsDel(K.ref); lsDel(K.coupon); lsDel(K.picks);

    try { lsDel("knplay_member_email_v1"); lsDel("knplay_token_v1"); } catch (e) {}
    try { forgetTokenCookie(); } catch (e) {}
    try {
      if (window.KorenartGate && typeof window.KorenartGate.refresh === "function") window.KorenartGate.refresh();
    } catch (e) {}
    emitMember();
  }

  function apiUrl(action, params) {
    var u = apiBase();
    if (!u) return "";
    var q = ["action=" + encodeURIComponent(action)];
    for (var k in (params || {})) {
      if (!Object.prototype.hasOwnProperty.call(params, k)) continue;
      var v = params[k];
      if (v === undefined || v === null || v === "") continue;
      q.push(encodeURIComponent(k) + "=" + encodeURIComponent(v));
    }
    return u + (u.indexOf("?") >= 0 ? "&" : "?") + q.join("&");
  }

  function apiPost(action, payload) {
    return new Promise(function (resolve, reject) {
      if (!hasApi()) { reject({ code: "NO_API" }); return; }
      var epoch = accountEpoch, issuedFor = payload && payload.token;
      function stale() { return issuedFor && action !== 'logout' && (epoch !== accountEpoch || issuedFor !== state.token || issuedFor !== readToken()); }
      var body = JSON.stringify(Object.assign({ action: action, lang: currentLang() }, payload || {}));
      var receiptDate=0;
      var ctrl = null, timer = null;
      try { if (window.AbortController) ctrl = new AbortController(); } catch (e) {}
      if (ctrl) timer = setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, timeoutMs());
      var opts = { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: body, redirect: "follow" };
      if (ctrl) opts.signal = ctrl.signal;
      fetch(apiBase(), opts).then(function (r) {
        receiptDate=Date.parse(r.headers.get("Date"));
        return r.text().then(function (t) {
          var j = null; try { j = JSON.parse(t); } catch (e) {}
          return j;
        });
      }).then(function (j) {
        if (timer) clearTimeout(timer);
      if (stale()) { reject({ code: 'SESSION_CHANGED' }); return; }
      if (!j || typeof j !== "object") { reject({ code: "SERVER_ERROR" }); return; }
        if (j.ok === true) {
          // Display-only fallback on older servers, never used to authorize a reader.
          if ((action==="claim_book"||action==="redeem") && confirmedRedeem(j.data,payload.slug) && state.member && state.member.member_id && receiptDate && j.data.credits_before>j.data.credits_after) {
            try {localStorage.setItem("kp_pass_date:"+state.member.member_id+":"+(j.data.lang||currentLang())+":"+j.data.unlocked_slug,String(receiptDate));}catch(_){}
          }
          resolve(j.data || {});
        }
        else reject(j.error || { code: "SERVER_ERROR" });
      }).catch(function (err) {
        if (timer) clearTimeout(timer);
      if (stale()) { reject({ code: 'SESSION_CHANGED' }); return; }
      var ename = err && err.name;
        var emsg = String((err && err.message) || "");
        if (ename === "AbortError" || ename === "TimeoutError" || /aborted|abort/i.test(emsg)) { reject({ code: "TIMEOUT" }); return; }
        if (err && typeof err.code === "string" && err.code) reject(err);
        else reject({ code: "NETWORK" });
      });
    });
  }

  function apiSignupWithRetry(payload) {
    function once() { return apiPost("signup", payload); }
    return once().catch(function (e) {
      var code = e && e.code;
      if (code !== "TIMEOUT" && code !== "NETWORK") throw e;
      return once().catch(function (e2) {
        if (e2 && e2.code === "EMAIL_EXISTS") throw e2;
        throw e2;
      });
    });
  }

  function showSignupRetry(box, lang, retryFn) {
    if (!box) return;
    box.innerHTML = "";
    var m = document.createElement("span");
    m.className = "km-retry__msg";
    m.textContent = x("signup_retry_fail", lang);
    var b = document.createElement("button");
    b.type = "button"; b.id = "km-su-retry"; b.className = "km-btn km-btn--gold km-retry__btn";
    b.textContent = x("signup_retry_btn", lang);
    b.addEventListener("click", function (ev) { if (ev && ev.preventDefault) ev.preventDefault(); retryFn && retryFn(); });
    box.appendChild(m);
    box.appendChild(b);
  }

  var cbSeq = 0;
  function apiJsonp(action, params) {
    return new Promise(function (resolve, reject) {
      if (!hasApi()) { reject({ code: "NO_API" }); return; }
      var cb = "__km_cb_" + Date.now().toString(36) + "_" + (++cbSeq);
      var u = apiUrl(action, Object.assign({}, params || {}, { callback: cb }));
      var s = document.createElement("script");
      var done = false;
      var timer = setTimeout(function () { if (done) return; done = true; cleanup(); reject({ code: "TIMEOUT" }); }, timeoutMs());
      function cleanup() {
        clearTimeout(timer);
        try { delete window[cb]; } catch (e) { window[cb] = undefined; }
        if (s.parentNode) s.parentNode.removeChild(s);
      }
      window[cb] = function (res) {
        if (done) return; done = true; cleanup();
        if (res && res.ok === true) resolve(res.data || {});
        else reject((res && res.error) || { code: "SERVER_ERROR" });
      };
      s.onerror = function () { if (done) return; done = true; cleanup(); reject({ code: "NETWORK" }); };
      s.async = true; s.src = u;
      document.head.appendChild(s);
    });
  }

  function ensureLegal(lang) {
    if (!hasApi() || state.legalLoaded[lang]) return;
    state.legalLoaded[lang] = true;
    apiPost("legal", { lang: lang }).then(function (d) {
      if (!d || !d.ui) return;
      var cur = D.langs[lang] || {};
      cur.privacy = d.privacy || cur.privacy;
      cur.consent_privacy = d.consent_privacy || cur.consent_privacy;
      cur.consent_newsletter = d.consent_newsletter || cur.consent_newsletter;
      cur.referral_terms = d.referral_terms || cur.referral_terms;
      cur.ad_disclosure = d.ad_disclosure || cur.ad_disclosure;
      cur.signup_cta = d.signup_cta || cur.signup_cta;
      cur.magic_cta = d.magic_cta || cur.magic_cta;
      cur.referral_tagline = d.referral_tagline || cur.referral_tagline;
      cur.coupon_email_notice = d.coupon_email_notice || cur.coupon_email_notice;
      cur.ui = Object.assign({}, cur.ui || {}, d.ui || {});

      var bl = BUILTIN_LANGS[lang] || {};
      if (bl.consent_newsletter) cur.consent_newsletter = bl.consent_newsletter;
      if (bl.ui && bl.ui.reader_btn) cur.ui.reader_btn = bl.ui.reader_btn;
      D.langs[lang] = cur;
      if (state.modalOpen && (state.modalView === "signup" || state.modalView === "privacy" || state.modalView === "terms")) renderModal();
    }).catch(function () {});
  }

  var toastTimer = null;

  var VAULT_K = 'kn_vault_items_v1_';
  var VAULT_HID = 'kn_vault_hidden_v1_';
  var VAULT_PEND = ('kn_vault_notify_v1' + '_' + currentLang());
  var VAULT_NOTICE = {"ko":"30일 동안 무료로 다시 보기","en":"Read again free for 30 days","ja":"30日間無料で再読できます","zh":"30 天內可免費重讀","de":"30 Tage kostenlos erneut lesen","fr":"Relisez gratuitement pendant 30 jours","es":"Vuelve a leer gratis durante 30 días"};
  var SAVED_NOTICE = {"ko":"내 보관함에 저장했어요.","en":"Saved to My Vault.","ja":"マイ保管庫に保存しました。","zh":"已存入我的保管庫。","de":"In Ihrem Tresor gespeichert.","fr":"Enregistré dans votre coffre.","es":"Guardado en tu baúl."};
  function vaultKindOf(slug, title) {
    return (/comic|webtoon|manhwa|manga/i.test(String(slug || '')) || /웹툰|webtoon|ウェブトゥーン|條漫|bande dessinée|webcómic|cómic/i.test(String(title || ''))) ? 'webtoon' : 'book';
  }
  function vaultReadLocal(lang) { try { var o = JSON.parse(localStorage.getItem(VAULT_K + lang) || '[]'); return Array.isArray(o) ? o : []; } catch (e) { return []; } }
  function vaultWriteLocal(lang, arr) { try { localStorage.setItem(VAULT_K + lang, JSON.stringify(arr || [])); } catch (e) {} }
  function vaultUnhide(lang, slug) {
    try {
      var h = JSON.parse(localStorage.getItem(VAULT_HID + lang) || '[]');
      if (Array.isArray(h) && h.indexOf(slug) >= 0) { h = h.filter(function (x) { return x !== slug; }); localStorage.setItem(VAULT_HID + lang, JSON.stringify(h)); }
    } catch (e) {}
  }
  function vaultMetaFromPage(slug) {
    try {
      var h1 = document.querySelector('.pdone__body h1, main h1, h1');
      var title = h1 ? String(h1.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 200) : '';
      var img = document.querySelector('.pdone__media img, img.cv');
      var cover = img ? (img.getAttribute('src') || '') : '';
      if (cover && cover.charAt(0) === '/') cover = 'https://korenart.kr' + cover;
      var pi = pathInfo();
      var rslug = (pi.type === 'reader' && pi.slug) ? pi.slug : slug;
      return { title: title, cover_url: cover, reader_url: 'https://korenart.kr/read/' + rslug + '/', store_url: '' };
    } catch (e) { return null; }
  }
  function vaultLanguage(slug, record) {
    if (record && record.lang) return String(record.lang).toLowerCase().split('-')[0];
    var match = String(record && record.store_url || '').match(/^(?:https:\/\/korenart\.kr)?\/store\/p\/(ko|en|ja|zh|de|fr|es)\//);
    return match ? match[1] : uniqueBookLang[slug];
  }
  var uniqueBookLang = {"ai-praxis-de":"de","arbeitsrecht-kuendigung-de":"de","ausbildung-berufsschule-de":"de","auto-gebrauchtwagen-de":"de","auto-unfall-de":"de","bafoeg-studium-de":"de","bewerbung-de":"de","buergergeld-wohngeld-de":"de","chess-guide-de":"de","einbuergerung-staatsangehoerigkeit-de":"de","elternzeit-kindergeld-de":"de","erbe-schenkung-de":"de","erben-schenken-de":"de","fahrrad-ebike-de":"de","flug-pauschalreise-de":"de","fuehrerschein-umtausch-de":"de","grundsteuer-reform-de":"de","handwerk-bauvertrag-de":"de","heizung-waermepumpe-de":"de","hund-katze-kosten-de":"de","krankenkasse-wechsel-de":"de","kredit-baufinanzierung-de":"de","mieter-kaution-de":"de","pflege-eltern-de":"de","rente-vorsorge-de":"de","scheidung-unterhalt-de":"de","schulden-privatinsolvenz-de":"de","schwerbehinderung-de":"de","selbststaendig-kleinunternehmer-de":"de","solar-balkonkraftwerk-de":"de","sterbefall-bestattung-de":"de","steuer-check-de":"de","verbraucherrecht-de":"de","vereinsrecht-ehrenamt-de":"de","versicherungen-de":"de","wohneigentum-weg-de":"de","aws-clf-en":"en","aws-saa-en":"en","azure-az104-en":"en","cert-aws-aif-c01":"en","cert-aws-clf-c02":"en","cert-aws-saa-c03":"en","cert-comptia-a-core2":"en","cert-comptia-a-plus-220-1201":"en","cert-comptia-netplus":"en","cert-comptia-secplus":"en","cert-pmp-en":"en","cfa-l1-en":"en","chess-en":"en","chess-guide-en":"en","cna-care-en":"en","comptia-aplus-en":"en","comptia-net-en":"en","comptia-sec-en":"en","cpa-far-en":"en","finra-sie-en":"en","go-en":"en","jlpt-en":"en","korean-topik1":"en","medical-bill-audit":"en","nclex-rn-en":"en","poker-holdem-en":"en","quick-save-099":"en","sat-math-en":"en","sat-rw-en":"en","topik2-en":"en","unpaid-invoice-72h":"en","us-billionaire-clause":"en","us-billionaire-mechanic-ex-bride":"en","us-credit-mortgage-free":"en","us-credit-mortgage":"en","us-deposit-2x-reverse":"en","us-foreclosure-taxlien":"en","us-forgotten-veteran-tech-founder":"en","us-freelancer-tax":"en","us-janitor-bought-bank":"en","us-legal-shield":"en","us-midnight-heiress":"en","us-probono-majority-shareholder":"en","us-realtor-en":"en","us-rented-throat-master-tape":"en","us-retirement-401k":"en","us-rival-editors-fake-fiance":"en","us-secret-chef-empire":"en","us-silent-alibi-courtroom":"en","us-stolen-patent-direct":"en","ahorro-inversion-es":"es","alquiler-turistico-es":"es","alquiler-vivienda-es":"es","autonomo-renta-es":"es","ayuda-familia-es":"es","baja-medica-incapacidad-es":"es","bici-electrica-movilidad-es":"es","carnet-puntos-multas-es":"es","chess-guide-es":"es","coche-segunda-mano-es":"es","comunidad-propietarios-es":"es","crear-sl-autonomo-es":"es","criptomonedas-hacienda-es":"es","dependencia-mayores-es":"es","derechos-consumidor-es":"es","derechos-trabajador-es":"es","despido-paro-es":"es","discapacidad-derechos-es":"es","divorcio-pension-es":"es","empleada-hogar-es":"es","extranjeria-nacionalidad-es":"es","herencia-donacion-es":"es","herencias-donaciones-es":"es","hipoteca-compra-es":"es","hipoteca-vivienda-es":"es","ia-practica-es":"es","jubilacion-pension-es":"es","matrimonio-pareja-hecho-es":"es","perro-gato-ley-es":"es","placas-solares-es":"es","reclamaciones-vuelos-es":"es","rehabilitacion-energetica-es":"es","renta-irpf-declaracion-es":"es","segunda-oportunidad-deudas-es":"es","seguro-hogar-coche-es":"es","selectividad-ebau-es":"es","aidants-apa-ehpad-fr":"fr","association-1901-fr":"fr","auto-occasion-fr":"fr","caf-aides-famille-fr":"fr","chess-guide-fr":"fr","chien-chat-budget-fr":"fr","copropriete-syndic-fr":"fr","cpf-formation-fr":"fr","creation-micro-fr":"fr","credit-immo-ptz-fr":"fr","credit-immobilier-fr":"fr","divorce-pension-fr":"fr","droit-locataire-fr":"fr","droits-consommateur-fr":"fr","droits-salarie-fr":"fr","electricite-gaz-fr":"fr","epargne-livret-fr":"fr","etudes-bourses-fr":"fr","handicap-droits-fr":"fr","ia-pratique-fr":"fr","impot-revenus-declaration-fr":"fr","impots-auto-fr":"fr","location-meublee-lmnp-fr":"fr","majeur-protege-fr":"fr","mariage-pacs-fr":"fr","panneaux-solaires-fr":"fr","permis-conduire-points-fr":"fr","plus-values-immobilieres-fr":"fr","renovation-energetique-fr":"fr","retraite-trimestres-fr":"fr","rupture-chomage-fr":"fr","sante-mutuelle-fr":"fr","succession-donation-fr":"fr","taxe-fonciere-fr":"fr","titre-sejour-nationalite-fr":"fr","velo-electrique-aides-fr":"fr","boki2-jp":"ja","boki3-jp":"ja","cert-boki-jp":"ja","cert-fe-exam-jp":"ja","cert-fe-jp":"ja","cert-it-passport-jp":"ja","cert-otsu4-hazmat-jp":"ja","eisei-jp":"ja","fp2-jp":"ja","fp3-jp":"ja","go-igo-jp":"ja","gyoseishoshi-jp":"ja","holdem-jp":"ja","jp-akiya-auction":"ja","jp-appraiser-awakening":"ja","jp-banished-head-chef-ryotei":"ja","jp-divine-blacksmith-exile":"ja","jp-driver-hidden-zaibatsu":"ja","jp-expelled-hanabi-master-fireworks":"ja","jp-expelled-master-dyer-kimono":"ja","jp-isekai-apothecary-frontier":"ja","jp-original-sage-exile":"ja","jp-porter-dragon-knight":"ja","jp-rainy-station-architect-love":"ja","jp-shadow-bank-heiress":"ja","jp-tax-nisa-ja-free":"ja","jp-tax-nisa-ja":"ja","jp-unfair-dismissal-reverse":"ja","jp-unpaid-72h":"ja","jp-villainess-awake":"ja","kaigo-fukushi-jp":"ja","mahjong-jp":"ja","nursing-rn-jp":"ja","otsu4-jp":"ja","quick-save-200-jp":"ja","sharoushi-jp":"ja","shogi-guide-ja":"ja","shogi-jp":"ja","shoken-gaimuin-jp":"ja","taikyo-38":"ja","takken-jp":"ja","toeic-800-jp":"ja","toeic-900-jp":"ja","adsp-kr":"ko","attraction-style":"ko","auction-dividend-d14":"ko","baduk-guide-kr":"ko","bigdata-analyst-kr":"ko","camping-car":"ko","car-maintenance":"ko","care-worker-kr":"ko","cert-accounting":"ko","cert-baking-craftsman":"ko","cert-civil-admin":"ko","cert-civil-adminlaw":"ko","cert-civil-khistory":"ko","cert-civil-korean":"ko","cert-civil9-english":"ko","cert-comhal-1":"ko","cert-computer-skills-lv2":"ko","cert-comskill-kr":"ko","cert-confectionery-craftsman":"ko","cert-driver":"ko","cert-eip":"ko","cert-elec-kr":"ko","cert-electrical-engineer":"ko","cert-electrical":"ko","cert-electrician-craftsman":"ko","cert-engineer-info-processing":"ko","cert-fire-elec":"ko","cert-forklift-craftsman":"ko","cert-hazmat-craftsman":"ko","cert-hazmat-ind-eng":"ko","cert-industrial-safety":"ko","cert-info-proc-kr":"ko","cert-job-counselor-kr":"ko","cert-khistory-1st":"ko","cert-khistory-kr":"ko","cert-khistory":"ko","cert-korean-cooking-craftsman":"ko","cert-realestate2-kr":"ko","cert-realtor-1st":"ko","cert-realtor-all":"ko","cert-safety-kr":"ko","cert-social-worker-lv1":"ko","cert-sqld":"ko","daily-law":"ko","driver-license-kr":"ko","gift-inheritance-tax":"ko","go-baduk-kr":"ko","golf-90-kit":"ko","gostop-guide-kr":"ko","healthy-meeting-guide":"ko","housing-manager-kr":"ko","janggi-guide-kr":"ko","janggi-kr":"ko","jeonse-d30":"ko","jeonse-defense-kr":"ko","jeonse-shield-kit":"ko","kids-vocab-hanja":"ko","kr-adopted-son-hidden-heir":"ko","kr-audit-whistleblower":"ko","kr-campus-secret-contract-love":"ko","kr-coachman-god-queen-fall":"ko","kr-contract-atelier-ceo":"ko","kr-contract-empress-second-chance":"ko","kr-coward-coach-champion":"ko","kr-driver-tycoon-wife-fall":"ko","kr-f-rank-hunter-chronicle":"ko","kr-janitor-creditor-chairman":"ko","kr-midnight-penthouse-owner":"ko","kr-regression-ledger":"ko","kr-returned-heiress-ceo":"ko","kr-secret-stake-51":"ko","kr-vip-ward-director":"ko","kr-yearend-tax":"ko","loan-credit-refinance":"ko","math-csat-kr":"ko","music-hobby":"ko","ncs-core":"ko","njob-tax-reverse":"ko","nursing-rn-kr":"ko","parenting-teen-guide":"ko","pension-tax-saving":"ko","pet-care-guide":"ko","plant-care-kit":"ko","poker-holdem-kr":"ko","product-photo-kit":"ko","quick-save-990":"ko","realestate-auction":"ko","running-posture":"ko","self-interior":"ko","seller-margin-dashboard":"ko","senior-care":"ko","sidejob-tax-healthins":"ko","social-worker-kr":"ko","sqld-kr":"ko","tax-acct-kr":"ko","toeic-850-free":"ko","toeic-850":"ko","toeic-900-kr":"ko","travel-bangkok-chiangmai":"ko","travel-japan-cheat":"ko","used-car-check":"ko","yutnori-guide-kr":"ko","bookkeeper-zh":"zh","care-worker-zh":"zh","go-zh":"zh","gsat-chinese-zh":"zh","gsat-english-zh":"zh","gsat-math-zh":"zh","hk-mpf-tax-rent":"zh","jlpt-n1-zh":"zh","mahjong-guide-zh":"zh","nursing-rn-zh":"zh","quick-save-099-zh":"zh","toeic-850-zh":"zh","toeic-900-zh":"zh","tour-guide-zh":"zh","tw-broken-meridian-sword-sect-zh":"zh","tw-campus-band-first-love-zh":"zh","tw-civil-admin-zh":"zh","tw-deposit-defense":"zh","tw-empire-counter-zh":"zh","tw-etf-cashflow-free":"zh","tw-etf-cashflow":"zh","tw-foreclosure":"zh","tw-golden-eye-auction-zh":"zh","tw-golden-lion-return-zh":"zh","tw-hidden-heir-board-zh":"zh","tw-hidden-master-tea-empire-zh":"zh","tw-inheritance-3m":"zh","tw-labor-tax-zh":"zh","tw-life-ins-zh":"zh","tw-miracle-healer-zh":"zh","tw-mountain-god-porter-zh":"zh","tw-nightmarket-chef-secret-recipe-zh":"zh","tw-re-agent-zh":"zh","tw-realtor-zh":"zh","tw-reborn-heiress-zh":"zh","tw-silent-surgeon-heir-zh":"zh","tw-stolen-jade-heiress-zh":"zh","tw-stunt-king-return-zh":"zh","tw-trust-zh":"zh"};
  function vaultAutoSave(slug, method, meta) {
    try {
      slug = String(slug || '').trim(); if (!slug) return null;
      method = (method === 'owned') ? 'owned' : 'ticket';
      var lang = vaultLanguage(slug,meta);
      if (!lang || lang !== (currentLang() || 'ko')) return null;
      var arr = vaultReadLocal(lang);
      var idx = -1;
      for (var i = 0; i < arr.length; i++) if (arr[i] && arr[i].slug === slug) { idx = i; break; }
      var title = (meta && meta.title) || (idx >= 0 ? arr[idx].title : '') || slug;
      var item = {
        id: idx >= 0 ? (Number(arr[idx].id) || 0) : 0,
        kind: vaultKindOf(slug, title), slug: slug, lang: lang, title: title,
        href: (meta && (meta.store_url || meta.href)) || (idx >= 0 ? arr[idx].href : '') || ('https://korenart.kr/store/p/' + lang + '/' + slug + '.html'),
        read: (meta && meta.reader_url) || (idx >= 0 ? arr[idx].read : '') || ('https://korenart.kr/read/' + slug + '/'),
        play: '', cover: (meta && meta.cover_url) || (idx >= 0 ? arr[idx].cover : '') || '',
        ico: '', created_at: idx >= 0 ? (arr[idx].created_at || '') : new Date().toISOString(),
        unlock_method: method
      };
      var fresh = false;
      if (idx >= 0) {
        var prev = arr[idx].unlock_method || 'wish';
        fresh = (prev !== method);
        arr[idx] = item;
      } else {
        arr.unshift(item); fresh = true;
      }
      vaultWriteLocal(lang, arr);
      vaultUnhide(lang, slug);
      var tok = ''; try { tok = lsGet(K.token) || ''; } catch (e0) {}
      if (tok) {
        try {
          var vb = String(apiBase() || '').replace(/\/member\/?$/, '') + '/vault/items';
          fetch(vb, { method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'Authorization': 'Bearer ' + tok },
            body: JSON.stringify({ token: tok, kind: item.kind, slug: slug, lang: lang, title: item.title, href: item.href, read: item.read, play: '', cover: item.cover, ico: '' }) })
            .then(function (r) { return r.json().catch(function () { return null; }); })
            .then(function (j) { if (j && j.ok && j.item && j.item.id) { var a2 = vaultReadLocal(lang); for (var x = 0; x < a2.length; x++) if (a2[x].slug === slug) { a2[x].id = j.item.id; vaultWriteLocal(lang, a2); break; } } })
            .catch(function () {});
        } catch (eF) {}
      }
      return { added: fresh, item: item };
    } catch (e) { return null; }
  }
  function vaultQueueNotice(pass) {
    try { sessionStorage.setItem(VAULT_PEND, JSON.stringify({pass:pass, at: Date.now(), lang: currentLang() || 'ko' })); } catch (e) {}
  }
  function vaultBubble(msg, receipt) {
    var done = false, timer;
    function notify() {
      if (done) return;
      done = true;
      clearTimeout(timer);
      if (receipt) {
        var node;
        try {
          var pet=window.korenPetBubble;
          if(pet){if(pet.receipt('book_unlock',msg)) node=document.querySelector('[data-pet-event="book_unlock"]');}
        } catch (_) {}
        if(!node)toast(msg,2400);
        receipt(node);return;
      }
      try { if (window.korenPetBubble && window.korenPetBubble.say('book_unlock', msg)) return; } catch (_) {}
      try { toast(msg, 4200); } catch (_) {}
    }
    if (window.korenPetBubble) return notify();
    try {
      var head = document.head || document.documentElement;
      if (!document.getElementById('kpb-css')) {
        var l = document.createElement('link');
        l.id = 'kpb-css';
        l.rel = 'stylesheet';
        l.href = '/pet/shared/pet-event-bubble.css?v=20261226r13';
        head.appendChild(l);
      }
      var s = document.getElementById('kpb-js');
      if (!s) {
        s = document.createElement('script');
        s.id = 'kpb-js';
        s.src = '/pet/shared/pet-event-bubble.js?v=20261226r13';
      }
      timer = setTimeout(notify, 3500);
      s.addEventListener('load', notify, { once: true });
      s.addEventListener('error', notify, { once: true });
      if (!s.parentNode) head.appendChild(s);
    } catch (_) { notify(); }
  }
  function vaultFlushNotice() {
    try {
      var raw = sessionStorage.getItem(VAULT_PEND); if (!raw) return;
      sessionStorage.removeItem(VAULT_PEND);
      var o = JSON.parse(raw);
      if (!o || !o.at || (Date.now() - Number(o.at)) > 30000) return;
      var lang = o.lang || currentLang() || 'ko';
      if(lang!==(currentLang()||'ko'))return;
      var msg = SAVED_NOTICE[lang]+(o.pass?' '+VAULT_NOTICE[lang]:'');
      vaultBubble(msg);
    } catch (e) {}
  }
  function vaultNotifyNow(pass) { vaultQueueNotice(pass); try { setTimeout(vaultFlushNotice, 900); } catch (e) {} }
  function vaultSyncMember(member) {
    if (!member || typeof member !== 'object') return;
    var details = {};
    var ud = member.unlocked_details || [];
    for (var i = 0; i < ud.length; i++) if (ud[i] && (!ud[i].lang || ud[i].lang === currentLang()) && ud[i].slug) details[ud[i].slug] = ud[i];
    var fresh = 0;
    var own = member.owned_slugs || [];
    for (var j = 0; j < own.length; j++) { var r1 = vaultAutoSave(own[j], 'owned', details[own[j]] || null); if (r1 && r1.added) fresh++; }
    var addedPass=false, unl = member.unlocked_slugs || [];
    for (var k = 0; k < unl.length; k++) { var r2 = vaultAutoSave(unl[k], 'ticket', details[unl[k]] || null); if (r2 && r2.added) {fresh++;addedPass=true;} }
    if (fresh > 0) vaultNotifyNow(addedPass);
  }

  function toast(msg, ms) {
    if (!msg) return;
    var el = document.getElementById("km-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "km-toast"; el.className = "km-toast"; el.setAttribute("role", "status");
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add("on");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove("on"); }, ms || 3600);
  }
  function copyText(t, cb) {
    function ok() { if (cb) cb(); }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(t).then(ok, function () { fallbackCopy(t); ok(); });
        return;
      }
    } catch (e) {}
    fallbackCopy(t); ok();
  }
  function fallbackCopy(t) {
    try {
      var ta = document.createElement("textarea");
      ta.value = t; ta.setAttribute("readonly", "");
      ta.style.position = "fixed"; ta.style.left = "-9999px";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); } catch (e) {}
      document.body.removeChild(ta);
    } catch (e) {}
  }
  function shareMember(lang) {
    var m = state.member;
    if (!m || !m.referral_link) return false;
    var ui = UI(lang);
    var text = m.referral_share_text || String(ui.share_text || "").replace("{link}", m.referral_link);
    return nativeShareOrCopy(text, m.referral_link, lang);
  }


  function nativeShareOrCopy(text, url, lang) {
    var ui = UI(lang);
    if (navigator.share) {
      try { return navigator.share({ title: ui.signup_title || "KORENART PRESS", text: text, url: url }); } catch (e) {}
    }
    copyText(text && text.indexOf(url) >= 0 ? text : ((text || "") + " " + url), function () { toast(ui.copied || "copied"); });
    return false;
  }


  function viralShareHtml(lang, link, text, opts) {
    if (!link) return "";
    return gateInviteShareHtml(lang, "", link, text);
  }

  var GATE_SHARE = {
    "ko": [
      "kakao",
      "sms",
      "x"
    ],
    "en": [
      "wa",
      "sms",
      "x"
    ],
    "ja": [
      "line",
      "sms",
      "x"
    ],
    "zh": [
      "line",
      "sms",
      "wa"
    ],
    "de": [
      "wa",
      "sms",
      "x"
    ],
    "fr": [
      "wa",
      "sms",
      "x"
    ],
    "es": [
      "wa",
      "sms",
      "x"
    ]
  };

  var REF_HEADLINE = {
"ko":"내 링크로 친구가 무료 회원가입을 마칠 때마다 열람권 3장을 드려요. 모든 게임의 잠금 해제 시간이 24시간씩 누적돼요. 초대 인원은 제한이 없어요.","en":"For each friend who signs up for free through your link, you get 3 book passes and 24 more hours with all game levels unlocked. Invite as many friends as you like.","ja":"紹介リンクから友だちが無料登録するたびに、閲覧券が3枚もらえ、全ゲームのすべての難易度を遊べる期間が24時間ずつ延びます。紹介人数に上限はありません。","zh":"每有一位朋友透過您的連結免費註冊，您就能獲得 3 張閱覽券，所有遊戲的全部難度解鎖時間再延長 24 小時。邀請人數不限。","de":"Für jede kostenlose Registrierung über Ihren Link erhalten Sie 3 Lesepässe. Alle Spielstufen bleiben jeweils 24 Stunden länger freigeschaltet. Sie können beliebig viele Freunde einladen.","fr":"Chaque ami qui s’inscrit gratuitement via votre lien vous rapporte 3 pass de lecture et prolonge de 24 heures l’accès à tous les niveaux de tous les jeux. Invitez autant d’amis que vous le souhaitez.","es":"Por cada amigo que se registre gratis con tu enlace, recibes 3 pases de lectura y 24 horas más de acceso a todos los niveles de todos los juegos. Puedes invitar a tantos amigos como quieras."






  };

  var REF_ABUSE_NOTE = {
    "ko": "친구가 내 링크로 무료 가입을 마치면 열람권 3장이 바로 들어와요.",
    "en": "When a friend finishes free sign-up through your link, 3 book passes arrive right away.",
    "ja": "友だちがあなたのリンクから無料登録を完了すると、閲覧券3枚がすぐに入ります。",
    "zh": "朋友透過你的連結完成免費註冊後，3 張閱覽券會立刻入帳。",
    "de": "Sobald ein Freund sich über Ihren Link kostenlos anmeldet, erhalten Sie sofort 3 Lesepässe.",
    "fr": "Dès qu’un ami termine son inscription gratuite via votre lien, vous recevez aussitôt 3 pass de lecture.",
    "es": "En cuanto un amigo completa su registro gratis con tu enlace, recibes al instante 3 pases de lectura."
  };
  var REF_ABUSE_REASONS = { self_referral: 1, same_ip: 1, same_device: 1, duplicate_ip: 1, duplicate_device: 1 };
  function refAbuseNote(lang) {
    lang = normalizeGateLang(lang || currentLang());
    return REF_ABUSE_NOTE[lang] || REF_ABUSE_NOTE.ko;
  }
  function refAbuseNoteHtml(lang) {
    return '<p class="km-ref-abuse" data-km-ref-abuse="1" style="margin:6px 0 0;font-size:12.5px;line-height:1.55;font-weight:600;color:#5B4310;background:#FFF9EC;border:1px solid #E8D4A0;border-radius:8px;padding:6px 9px;white-space:pre-line">' + esc(refAbuseNote(lang)) + '</p>';
  }
  function refHeadlineText(lang) {
    lang = normalizeGateLang(lang || htmlLang());
    return REF_HEADLINE[lang] || REF_HEADLINE.ko;
  }
  function refHeadlineHtml(lang) {
    return '<p class="km-ref-headline" data-km-ref-headline="1">' + esc(refHeadlineText(lang)) + "</p>";
  }
  function gateInviteShareHtml(lang, code, link, text) {
    if (!link) return "";
    var enc = encodeURIComponent;
    var full = (text && text.indexOf(link) >= 0) ? text : ((text || "") + " " + link);
    var ui = UI(lang);
    var kinds = GATE_SHARE[lang] || GATE_SHARE.ko;
    function a(kind, label, href) {
      return '<a class="km-share__btn km-share__btn--' + kind + '" data-km-gkind="' + kind + '" href="' + esc(href) + '" target="_blank" rel="noopener nofollow">' + esc(label) + "</a>";
    }
    function b(kind, label) {
      return '<button type="button" class="km-share__btn km-share__btn--' + kind + '" data-km-act="shset" data-km-kind="' + kind + '" data-km-url="' + esc(link) + '" data-km-text="' + esc(full) + '" data-km-lang="' + esc(lang) + '">' + esc(label) + "</button>";
    }
    var btns = "";
    kinds.forEach(function (kind) {
      if (kind === "kakao") { btns += b("kakao", cx("viral_kakao", lang)); return; }
      if (kind === "line") { btns += a("line", cx("viral_line", lang), "https://line.me/R/share?text=" + enc(full)); return; }
      if (kind === "wa") { btns += a("wa", cx("viral_wa", lang), "https://wa.me/?text=" + enc(full)); return; }
      if (kind === "x") { btns += a("x", cx("viral_x", lang), "https://twitter.com/intent/tweet?text=" + enc(full) + "&url=" + enc(link)); return; }
      if (kind === "sms") { btns += a("sms", x("gate_sms", lang), "sms:?body=" + enc(full)); return; }
      if (kind === "copy") { btns += b("copy", cx("viral_copy", lang)); return; }
    });
    var h = '<div class="km-ginv" data-km-ginv="1">';

    h += '<button type="button" class="km-copybig km-copybig--lg" data-km-act="copy" data-km-copy="' + esc(link) + '" data-km-copied="' + esc(x("copied_done", lang)) + '">' + esc(x("copy_my_link", lang)) + "</button>";
    h += '<div class="km-vshare km-vshare--gate"><div class="km-vshare__btns">' + btns + "</div></div>" + refAbuseNoteHtml(lang) + "</div>";
    return h;
  }

  function guestInviteShareHtml(lang) {
    lang = lang || currentLang();
    return '<div class="km-ginv km-ginv--guest" data-km-ginv="guest">' +
      '<button type="button" class="km-copybig km-copybig--lg" data-km-act="copy-need-login" data-km-lang="' + esc(lang) + '">' + esc(x("copy_my_link", lang)) + '</button>' + refAbuseNoteHtml(lang) +
      '</div>';
  }
  function keepCreditsHintHtml(lang) {
    if (isLoggedIn() || pickleBonusLeft() < 1) return "";
    return '<p class="km-keep-hint" data-km-keep-hint="1">' + esc(x("keep_credits_hint", lang)) + ' <button type="button" class="km-link" data-km-act="signup" data-km-lang="' + esc(lang) + '">' + esc(x("keep_credits_btn", lang)) + '</button></p>';
  }

  function referralBlockHtml(lang) {
    lang = normalizeGateLang(lang || htmlLang());
    var mm = state.member || {};
    if (isLoggedIn() && mm.referral_link) {
      var stx = mm.referral_share_text || String(UI(lang).share_text || "").replace("{link}", mm.referral_link);
      var icode = mm.referral_code || (String(mm.referral_link).match(/[?&]ref=([^&#]+)/) || [])[1] || "";
      return gateInviteShareHtml(lang, icode, mm.referral_link, stx);
    }
    return guestInviteShareHtml(lang);
  }

  function liftReferralSlot(el) {
    if (!el || !el.closest) return;
    var box = null;
    try { box = el.closest(".mz-freead,.mz-ad,[data-mz-ad]"); } catch (e) { box = null; }
    if (!box || !box.parentNode) return;
    if (box.getAttribute("data-mz-freead-box") === "1") return;
    box.parentNode.insertBefore(el, box.nextSibling);
    el.setAttribute("data-km-refslot-out", "1");
  }
  function fillReferralBlocks() {
    var lang = normalizeGateLang(htmlLang());
    $$("[data-km-refslot]").forEach(function (el) {
      try { liftReferralSlot(el); } catch (e) {}
      el.innerHTML = refHeadlineHtml(lang) + referralBlockHtml(lang);
    });
  }

  var overlay = null, viewEl = null, modalOpener = null;
  function ensureOverlay() {
    if (overlay) return;
    overlay = document.createElement("div");
    overlay.className = "km-overlay"; overlay.id = "km-overlay"; overlay.hidden = true;
    overlay.innerHTML = '<div class="km-dialog" role="dialog" aria-modal="true" aria-labelledby="km-title">' +
      '<button type="button" class="km-x" data-km-act="close" aria-label="Close">&times;</button>' +
      '<div id="km-view"></div></div>';
    document.body.appendChild(overlay);
    viewEl = document.getElementById("km-view");
    overlay.addEventListener("click", function (e) { if (e.target === overlay) closeModal(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && state.modalOpen) closeModal(); });
  }
  function openModal(viewName, ctx, opener) {
    ensureOverlay();
    if (!state.modalOpen) modalOpener = opener || document.activeElement;
    state.modalOpen = true;
    state.modalView = viewName;
    state.modalCtx = ctx || {};
    state.modalBack = "";
    overlay.hidden = false;
    overlay.setAttribute("aria-hidden", "false");
    ensureLegal(modalLang());
    renderModal();
    prepareModalFocus();
  }
  function modalLang() { return state.modalCtx.lang || currentLang(); }
  function closeModal() {
    if (!overlay) return;
    state.modalOpen = false;
    state.modalView = "";
    state.modalCtx = {};
    overlay.hidden = true;
    overlay.setAttribute("aria-hidden", "true");
    var target = modalOpener;
    modalOpener = null;
    if (target && target !== document.body && target.isConnected && target.getClientRects().length) {
      try { target.focus({ preventScroll: true }); } catch (e) { target.focus(); }
    }
  }
  function renderModal() {
    if (!viewEl) return;
    var lang = modalLang();
    viewEl.innerHTML = renderView(state.modalView, state.modalCtx, lang);
    var xb = overlay.querySelector(".km-x");
    if (xb) xb.setAttribute("aria-label", x("close", lang));
    if (state.modalView === "coupon") bindCouponModal();

    try {
      var kbKey = ({ find: "login_guide", findSent: "login_sent", signup: "login_guide", done: "signup_done" })[state.modalView] || "";
      if (kbKey && window.korenPetBubble && typeof korenPetBubble.inline === "function") {
        if (state.modalCtx && state.modalCtx.bubbleKey) kbKey = state.modalCtx.bubbleKey;
        var khost = document.createElement("div");
        khost.setAttribute("data-kpb-host", "member-modal");
        viewEl.insertBefore(khost, viewEl.firstChild);
        korenPetBubble.inline(khost, kbKey);
        var kbox = khost.querySelector("[data-kpb-inline]");
        if (kbox) { try { kbox.classList.remove("is-pop"); void kbox.offsetWidth; kbox.classList.add("is-pop"); } catch (ePop) {} }
        try { if (window.korenPet && typeof korenPet.say === "function") korenPet.say(kbKey); } catch (eSay) {}
      }
    } catch (eKbM) {}
  }
  function prepareModalFocus() {
    setTimeout(function () {
      if (!state.modalOpen || !viewEl) return;
      var f = viewEl.querySelector("input:not([type=checkbox]):not([type=radio]), select");
      if (f && f.focus) { try { f.focus({ preventScroll: true }); } catch (e) {} }
    }, 60);
  }

  var INTEREST_TOP_N = 5;
  function interestChipBtn(k, selected, ui) {
    var on = selected.indexOf(k) >= 0;
    return '<button type="button" class="km-chip" data-km-act="interest" data-km-interest="' + esc(k) + '" aria-pressed="' + (on ? "true" : "false") + '">' + esc(ui["interest_" + k] || k) + "</button>";
  }
  function interestChipsHtml(selected, lang) {
    var ui = UI(lang);
    var keys = D.interests && D.interests.length ? D.interests : ["money", "game", "fortune", "ai", "benefit"];
    selected = selected || [];
    var top = keys.slice(0, INTEREST_TOP_N);
    var rest = keys.slice(INTEREST_TOP_N);
    var moreSel = false;
    rest.forEach(function (k) { if (selected.indexOf(k) >= 0) moreSel = true; });
    var h = top.map(function (k) { return interestChipBtn(k, selected, ui); }).join("");
    if (!rest.length) return h;
    var moreLbl = ui.interests_more || "More categories ▾";
    var lessLbl = ui.interests_less || "Show less ▴";
    h += '<div class="km-chips__more" data-km-chips-more' + (moreSel ? "" : " hidden") + ">" +
      rest.map(function (k) { return interestChipBtn(k, selected, ui); }).join("") + "</div>";
    h += '<button type="button" class="km-chip-more" data-km-act="interest-more" data-km-label-more="' + esc(moreLbl) + '" data-km-label-less="' + esc(lessLbl) + '" aria-expanded="' + (moreSel ? "true" : "false") + '">' + esc(moreSel ? lessLbl : moreLbl) + "</button>";
    return h;
  }

  function viewSignup(ctx, lang) {
    var NLGIFT_SIGNUP = { ko: '주 1회(7일마다) 무료 소식 + 들어오실 때마다 무료 열람권 1장 매번 지급!',
      en: 'Free weekly news (every 7 days) + a free book pass every time you come in!',
      ja: '週1回（7日ごと）のお得な情報 ＋ ご訪問のたびに無料閲覧券1枚を毎回プレゼント！',
      zh: '每 7 天一次免費好康 ＋ 每次回來都送免費閱覽券 1 張！',
      de: 'Kostenlose Neuigkeiten 1× pro Woche (alle 7 Tage) + jedes Mal, wenn Sie vorbeischauen, ein kostenloser Lesepass!',
      fr: 'Des nouvelles gratuites 1 fois par semaine (tous les 7 jours) + un pass de lecture gratuit à chaque visite !',
      es: 'Novedades gratis 1 vez por semana (cada 7 días) + ¡un pase de lectura gratuito cada vez que entres!' };
    var ui = UI(lang);
    var notice = (ctx && ctx.from === "copy-link")
      ? '<p class="km-copylogin-notice" role="status" data-km-copy-notice="1" style="margin:0 0 12px;padding:11px 13px;border-radius:12px;border:1.5px solid #E8590C;background:#FFF4E8;color:#7A3410;font-size:13.5px;font-weight:800;line-height:1.5">' + esc(x("copy_login_notice", lang)) + '</p>'
      : '';
    var langs = [["ko", "한국어"], ["en", "English"], ["ja", "日本語"], ["zh", "繁體中文"], ["de", "Deutsch"], ["fr", "Français"], ["es", "Español"]];
    var opts = langs.map(function (p) {
      return '<option value="' + p[0] + '"' + (p[0] === lang ? " selected" : "") + ">" + p[1] + "</option>";
    }).join("");

    var __tlg = !!(ctx && ctx.from === "ticket_login_gate");
    var __TLG = {"ko": ["열람권 사용 전 무료 로그인", "지금 갖고 계신 열람권으로 책을 열어 내 보관함에 안전하게 저장하려면 먼저 무료 로그인(6자리 간편번호 · 비밀번호 없음)해 주세요. 로그인하시면 바로 전권이 열립니다!"], "en": ["Free login before using your book pass", "To open the book with the pass you already have and save it safely to My Library, please log in free first (6-digit quick PIN — no password). You can open the whole book right after logging in!"], "ja": ["閲覧券を使う前に無料ログイン", "今お持ちの閲覧券で本を開き、マイ保管庫に安全に保存するには、先に無料ログイン（6桁の暗証番号・パスワード不要）してください。ログイン後すぐに全文が開きます！"], "zh": ["使用閱覽券前請先免費登入", "想用您手上的閱覽券開書並安全存到我的收藏庫，請先免費登入（6 位數簡易密碼・免密碼）。登入後就能馬上開啟全書！"], "de": ["Kostenlos anmelden, bevor Sie Ihren Lesepass nutzen", "Um das Buch mit Ihrem vorhandenen Lesepass zu öffnen und sicher in „Meine Sammlung“ zu speichern, melden Sie sich bitte zuerst kostenlos an (6-stellige PIN – kein Passwort). Danach ist das ganze Buch sofort offen!"], "fr": ["Connexion gratuite avant d’utiliser votre passe", "Pour ouvrir le livre avec le passe que vous avez déjà et l’enregistrer en sécurité dans Ma bibliothèque, connectez-vous d’abord gratuitement (code PIN à 6 chiffres — sans mot de passe). Le livre s’ouvre aussitôt après la connexion !"], "es": ["Inicia sesión gratis antes de usar tu pase", "Para abrir el libro con el pase que ya tienes y guardarlo en Mi biblioteca, primero inicia sesión gratis (PIN de 6 dígitos, sin contraseña). ¡El libro completo se abre al instante!"]};
    var __tlgT = __TLG[lang] || __TLG.ko;
    var __tlgBox = __tlg ? '<div class="km-tlg" data-km-tlg="1" role="status" style="margin:0 0 12px;padding:12px 14px;border-radius:12px;border:1.5px solid #E8590C;background:#FFF7ED;color:#0F172A;font-size:13.5px;font-weight:700;line-height:1.55"><b style="display:block;font-size:15px;color:#9A3412;margin-bottom:4px">' + esc(__tlgT[0]) + '</b><span>' + esc(__tlgT[1]) + '</span></div>' : '';
    var __nlgBox = '<p class="km-nlgift-note" data-km-nlgift="1" role="note" style="margin:0 0 12px;padding:11px 13px;border-radius:12px;border:1.5px solid #F59E0B;background:#FFFBEB;color:#7C2D12;font-size:13.5px;font-weight:800;line-height:1.5;text-align:center">🎁 ' + esc(NLGIFT_SIGNUP[lang] || NLGIFT_SIGNUP.ko) + '</p>';
    return __nlgBox + __tlgBox + notice + '<h2 class="km-title" id="km-title">' + esc(__tlg ? __tlgT[0] : (ui.signup_title || "")) + "</h2>" +
      '<label class="km-label" for="km-su-email">' + esc(ui.email_label || "") + "</label>" +
      '<input id="km-su-email" class="km-input" type="email" autocomplete="email" inputmode="email" placeholder="' + esc(ui.email_placeholder || "you@example.com") + '" value="' + esc((ctx && ctx.email) || "") + '">' +
      '<div class="km-label">' + esc(ui.interests_label || "") + "</div>" +
      '<div class="km-chips" id="km-su-interests">' + interestChipsHtml((ctx && ctx.interests) || [], lang) + "</div>" +
      '<p class="km-hint">' + esc(ui.interests_hint || "") + "</p>" +
      '<label class="km-check" id="km-su-news-wrap"><input type="checkbox" id="km-su-news"><span>' + esc((T(lang).consent_newsletter || {}).label || "") + "</span></label>" +
      '<label class="km-check" id="km-su-priv-wrap"><input type="checkbox" id="km-su-priv"><span>' + esc((T(lang).consent_privacy || {}).label || "") + "</span></label>" +
      '<div class="km-links"><button type="button" data-km-act="terms">' + esc(x("referral_terms_link", lang)) + '</button><button type="button" data-km-act="privacy">' + esc(x("privacy_link", lang)) + "</button></div>" +
      '<p class="km-err" id="km-su-err" role="alert"></p>' +
      '<button type="button" class="km-btn km-btn--gold km-btn--block" id="km-su-submit" data-km-act="signup-submit">' + esc(registrationLabel[lang]) + "</button>" +
      '<details class="km-optbox"><summary>' + esc(x("opt_summary", lang)) + "</summary>" +
      '<label class="km-label" for="km-su-lang">' + esc(ui.lang_label || "") + "</label>" +
      '<select id="km-su-lang" class="km-select">' + opts + "</select>" +
      "</details>" +
      '<p class="km-sub km-sub--small">' + esc(registrationSteps[lang]) + "</p>" +
      '<div class="km-both-box"><b>' + esc(cx("both_title", lang)) + "</b><span>" + esc(cx("both_body", lang)) + "</span></div>" +
      '<div class="km-tagbox" data-km-banner>' + esc(bannerFor(lang)) + "</div>" +
      '<p class="km-hint km-signup-hint">' + esc(cx("signup_step2", lang).replace(/^②\s*/, "") + " → " + cx("signup_step3", lang).replace(/^③\s*/, "")) + "</p>" +
      '<p class="km-note">' + esc(balanceInfo[lang]) + "</p>" +
      '<button type="button" class="km-btn km-btn--ghost km-btn--block km-signup-login" data-km-act="find">✉️ ' + esc(x("email_login", lang)) + "</button>";
  }

  var balanceInfo={"ko":"로그인 후 내 계정에서 열람권 잔액을 확인하세요.","en":"Sign in to check your pass balance in your account.","ja":"ログイン後、マイアカウントで閲覧券の残数を確認できます。","zh":"登入後即可在「我的帳號」查看剩餘閱覽券。","de":"Nach der Anmeldung sehen Sie Ihre Lesepässe in Ihrem Konto.","fr":"Connectez-vous pour consulter votre solde de pass dans votre compte.","es":"Inicia sesión para consultar tus pases disponibles en tu cuenta."},registrationLabel={"ko":"무료 가입 계속하기","en":"Continue with free sign-up","ja":"無料登録を続ける","zh":"繼續免費註冊","de":"Kostenlos weiter zur Anmeldung","fr":"Poursuivre mon inscription gratuite","es":"Continuar con el registro gratuito"},registrationSteps={"ko":"이메일과 관심 분야를 입력하고 필수 항목에 동의한 뒤 6자리 PIN을 설정하세요. 이미 가입했다면 아래에서 로그인하세요.","en":"Enter your email, choose your interests and review the required consents. Next, set a 6-digit PIN. Already a member? Sign in below.","ja":"メールアドレスと興味のある分野を入力し、必須項目に同意のうえ、6桁の暗証番号を設定してください。登録済みの方は下からログインできます。","zh":"請填寫電子信箱、選擇感興趣的主題並確認必填的同意事項，接著設定 6 位數密碼。已經註冊了嗎？請在下方登入。","de":"Geben Sie Ihre E-Mail-Adresse an, wählen Sie Ihre Interessen und prüfen Sie die erforderlichen Einwilligungen. Legen Sie anschließend eine sechsstellige PIN fest. Bereits registriert? Melden Sie sich unten an.","fr":"Indiquez votre adresse e-mail, choisissez vos centres d’intérêt et vérifiez les consentements requis. Créez ensuite un code à 6 chiffres. Déjà inscrit ? Connectez-vous ci-dessous.","es":"Introduce tu correo, elige tus intereses y revisa los consentimientos obligatorios. Después, crea un PIN de 6 dígitos. Si ya tienes cuenta, inicia sesión abajo."};
  var AIM_TXT={"ko":{"badge":"게임의 모든 잠금 해제","title":"피클","desc":"미션 링크를 누르고 20초 이상 머문 뒤 이 페이지로 돌아오시면 열람권 5장과 모든 게임 잠금 해제 7일을 드려요. 계정당 한 번 받을 수 있어요.","btn":"미션 시작","done":"보상을 받았어요","aux":"내 링크로 친구가 무료 회원가입을 마칠 때마다 열람권 3장을 드려요. 모든 게임의 잠금 해제 시간이 24시간씩 누적돼요. 초대 인원은 제한이 없어요."},"en":{"badge":"Unlock all game levels","title":"Pickle AI","desc":"Tap the mission link, stay for at least 20 seconds, then come back to this page to get 5 book passes and 7 days of unlocked game levels. Once per account. Available in supported regions (US, Singapore, Hong Kong, Japan).","btn":"Start mission","done":"Reward received","aux":"For each friend who signs up for free through your link, you get 3 book passes and 24 more hours with all game levels unlocked. Invite as many friends as you like."},"ja":{"badge":"全ゲームの全難易度を解放","title":"ピクル AI","desc":"ミッションのリンクを開いて20秒以上とどまってからこのページに戻ると、閲覧券5枚と全ゲームのロック解除7日分を差し上げます。各アカウント1回限りです。","btn":"ミッションを始める","done":"特典を受け取りました","aux":"紹介リンクから友だちが無料登録するたびに、閲覧券が3枚もらえ、全ゲームのすべての難易度を遊べる期間が24時間ずつ延びます。紹介人数に上限はありません。"},"zh":{"badge":"解鎖所有遊戲的全部難度","title":"{partner}","desc":"點開任務連結並停留至少 20 秒後回到此頁面，即可獲得 5 張閱覽券與所有遊戲解鎖 7 天。每個帳號限領一次。","btn":"開始任務","done":"已領取獎勵","aux":"每有一位朋友透過您的連結免費註冊，您就能獲得 3 張閱覽券，所有遊戲的全部難度解鎖時間再延長 24 小時。邀請人數不限。"},"de":{"badge":"Alle Spielstufen freischalten","title":"{partner}","desc":"Öffnen Sie den Missionslink, bleiben Sie mindestens 20 Sekunden und kehren Sie dann auf diese Seite zurück: Sie erhalten 5 Lesepässe und 7 Tage lang freigeschaltete Spielstufen. Einmal pro Konto.","btn":"Aufgabe starten","done":"Belohnung erhalten","aux":"Für jede kostenlose Registrierung über Ihren Link erhalten Sie 3 Lesepässe. Alle Spielstufen bleiben jeweils 24 Stunden länger freigeschaltet. Sie können beliebig viele Freunde einladen."},"fr":{"badge":"Débloquer tous les niveaux de jeu","title":"{partner}","desc":"Ouvrez le lien de la mission, restez au moins 20 secondes, puis revenez sur cette page pour recevoir 5 pass de lecture et 7 jours de niveaux de jeu débloqués. Une seule fois par compte.","btn":"Lancer la mission","done":"Récompense reçue","aux":"Chaque ami qui s’inscrit gratuitement via votre lien vous rapporte 3 pass de lecture et prolonge de 24 heures l’accès à tous les niveaux de tous les jeux. Invitez autant d’amis que vous le souhaitez."},"es":{"badge":"Desbloquea todos los niveles de juego","title":"{partner}","desc":"Abre el enlace de la misión, quédate al menos 20 segundos y vuelve a esta página para recibir 5 pases de lectura y 7 días con todos los niveles de juego desbloqueados. Una vez por cuenta.","btn":"Empezar misión","done":"Premio recibido","aux":"Por cada amigo que se registre gratis con tu enlace, recibes 3 pases de lectura y 24 horas más de acceso a todos los niveles de todos los juegos. Puedes invitar a tantos amigos como quieras."}};




































  function aiMissionCfg(lang) {
    lang = normLang(lang);
    if (/^(ko|en|ja)$/.test(lang))return {"ko":{"partner":"피클","url":"https://pickle.com/i/QB4RWFP2K5KR"},"en":{"partner":"Pickle AI","url":"https://pickle.com/i/QB4RWFP2K5KR"},"ja":{"partner":"ピクル AI","url":"https://pickle.com/i/QB4RWFP2K5KR"},"zh":{"partner":"合作夥伴","url":"https://pickle.com/i/QB4RWFP2K5KR"},"de":{"partner":"Partner","url":"https://pickle.com/i/QB4RWFP2K5KR"},"fr":{"partner":"Partenaire","url":"https://pickle.com/i/QB4RWFP2K5KR"},"es":{"partner":"Colaborador","url":"https://pickle.com/i/QB4RWFP2K5KR"}}[lang];




    var g = globalAiOffer(lang);
    if (g && g.url) return { url: g.url, partner: g.partner || g.name || "Partner", offer: g };
    return null;
  }
  function aiMissionCardHtml(lang) {
    lang = normLang(lang);
    var cfg = aiMissionCfg(lang);
    if(!cfg || (location.pathname.startsWith('/read/')&&!cfg.offer))return '';
    var t = AIM_TXT[lang] || AIM_TXT[fallbackLang(lang)] || AIM_TXT.ko;
    var done = missionAiDone();
    var of = cfg.offer || null;
    var title=cfg.partner,desc=t.desc,btn=t.btn;


    var pool = offerPoolFor(lang);
    var rot = (lang !== "ko" && pool.length > 1)
      ? '<button type="button" class="km-aimis__more" data-km-act="offer-rotate" data-km-offer-lang="' + esc(lang) + '" data-km-offer-rotate="1">' + esc(OFFER_MORE_TXT[lang] || OFFER_MORE_TXT.en) + '</button>'
      : '';
    var linkAttrs = (!of)
      ? 'data-mz-pickle-link="1" data-km-ai-link="1"'
      : 'data-mz-pickle-link="1" data-mz-global-ai="1" data-km-offer-id="' + esc((of && of.id) || cfg.partner) + '" data-km-ai-link="1"';
    return '<section class="km-mcard km-aimis' + (done ? " is-done" : "") + '" id="km-ai-mission" data-km-ai-mission="1" data-km-offer-id="' + esc((of && of.id) || cfg.partner) + '">' +
      '<span class="km-aimis__badge">' + esc(t.badge) + '</span>' +
      '<h2 class="km-aimis__title">' + esc(title) + '</h2>' +
      '<p class="km-aimis__desc">' + esc(desc) + '</p>' +
      (done ? '<p class="km-aimis__done">' + esc(t.done) + '</p>'
            : '<a class="km-aimis__btn" href="' + esc(cfg.url) + '" target="_blank" rel="noopener sponsored" ' + linkAttrs + '>' + esc(btn) + '</a>') +
      (done ? '' : rot) +
      '</section>';
  }

  var OFFER_DONE_KEY = ("korenart_offer_done_v1" + '_' + currentLang());
  var OFFER_DONE_TTL = 60 * 24 * 60 * 60 * 1000;
  var OFFER_MORE_TXT = {
    ko: "↻ 다른 미션 보기", en: "↻ Show another offer", ja: "↻ 別のミッションを見る", zh: "↻ 查看另一個任務",
    de: "↻ Anderes Angebot anzeigen", fr: "↻ Voir une autre offre", es: "↻ Ver otra oferta"
  };
  function offerBaseLang(lang) {
    var s = String(lang || "").toLowerCase();
    if (s.indexOf("zh") === 0) return "zh";
    if (s.indexOf("ja") === 0 || s === "jp") return "ja";
    if (s.indexOf("en") === 0) return "en";
    if (s.indexOf("de") === 0) return "de";
    if (s.indexOf("fr") === 0) return "fr";
    if (s.indexOf("es") === 0) return "es";
    return s || "ko";
  }
  function offerResolveUrl(u) {
    var ids = (window.MONETIZE && window.MONETIZE.globalAI && window.MONETIZE.globalAI.pid) || {};
    var isGameok = /(^|\.)gameok\.net$/i.test(location.hostname || "");
    var pid = String(isGameok ? (ids.gameok || ids.korenart || "") : (ids.korenart || ""));
    return String(u || "").replace(/\{PID\}/g, pid);
  }
  function offerDoneMap() { try { var o = JSON.parse(lsGet(OFFER_DONE_KEY) || "{}"); return (o && typeof o === "object") ? o : {}; } catch (e) { return {}; } }
  function offerMarkDone(id) { if (!id) return; try { var o = offerDoneMap(); o[id] = Date.now(); lsSet(OFFER_DONE_KEY, JSON.stringify(o)); } catch (e) {} }
  function offerIsDone(id, map) { var t = Number((map || offerDoneMap())[id] || 0); return !!(t && (Date.now() - t) < OFFER_DONE_TTL); }
  function offerPoolFor(lang) {
    if (/^(ko|en|ja)$/.test(lang))return [];    var key = offerBaseLang(lang);
    try {
      var g = window.MONETIZE && window.MONETIZE.globalAI;
      if (!g) return [];
      var arr = (g.pool && g.pool[key]) || null;
      if (!arr || !arr.length) { var one = (g.offer && (g.offer[key] || null)); if (one && one.url) arr = [one]; }
      if (!arr) return [];
      return arr.filter(function (o) { return o && o.url; }).map(function (o) {
        var c = {}; for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) c[k] = o[k];
        c.id = c.id || c.partner || c.name || "offer";
        c.partner = c.partner || c.name || "Partner";
        c.url = offerResolveUrl(c.url);
        return c;
      });
    } catch (e) { return []; }
  }
  function offerPick(lang, rotate) {
    var key = offerBaseLang(lang);
    var pool = offerPoolFor(key);
    if (!pool.length) return null;
    var st = window.__KN_OFFER_PICK = window.__KN_OFFER_PICK || {};
    var cur = st[key] || null;
    var done = offerDoneMap();
    var fresh = pool.filter(function (o) { return !offerIsDone(o.id, done); });
    var list = fresh.length ? fresh : pool;
    var pick = null;
    function same(a, b) { return !!(a && b && (a.id || a.partner) === (b.id || b.partner)); }
    if (rotate) {
      var idx = -1;
      for (var i = 0; i < list.length; i++) if (same(list[i], cur)) { idx = i; break; }
      pick = list[(idx + 1) % list.length];
      if (list.length > 1 && same(pick, cur)) pick = list[(idx + 2) % list.length];
    } else if (cur) {
      for (var j = 0; j < pool.length; j++) if (same(pool[j], cur)) { pick = pool[j]; break; }
    }
    if (!pick) {
      if (list.length === 1) pick = list[0];
      else {
        var cand = list[Math.floor(Math.random() * list.length)], tries = 0;
        while (cur && same(cand, cur) && tries++ < 8) cand = list[Math.floor(Math.random() * list.length)];
        pick = cand;
      }
    }
    st[key] = pick;
    return pick;
  }
  function rotateOfferCard(lang) {
    lang = normLang(lang || currentLang());
    try { offerPick(lang, true); } catch (e) {}
    try {
      var sec = document.getElementById("km-ai-mission");
      if (sec && sec.parentNode) {
        var tmp = document.createElement("div");
        tmp.innerHTML = aiMissionCardHtml(lang);
        if (tmp.firstChild) sec.parentNode.replaceChild(tmp.firstChild, sec);
      }
      var rw = document.getElementById("km-refwelcome");
      if (rw) { var out = document.createElement("div"); out.innerHTML = refWelcomeInnerHtml(lang); rw.innerHTML = out.innerHTML; }
    } catch (e) {}
  }
  function aimAuxLabelHtml(lang) {
    var t = AIM_TXT[normLang(lang)] || AIM_TXT[fallbackLang(normLang(lang))] || AIM_TXT.ko;
    return '<p class="km-aimis__aux" data-km-aim-aux="1">' + esc(t.aux) + '</p>';
  }

  function referralCardHtml(m, lang) {
    var ui = UI(lang);
    var link = m.referral_link || "";
    var stext = m.referral_share_text || String(ui.share_text || "").replace("{link}", link);

    return '<div class="km-both-box km-both-box--card"><b>' + esc(cx("both_title", lang)) + "</b><span>" + esc(cx("both_body", lang)) + "</span></div>" +
      refHeadlineHtml(lang) +
      gateInviteShareHtml(lang, "", link, stext) +
      '<p class="km-note">' + esc(ui.referral_explain || "") + "</p>";
  }

  function viewDone(ctx, lang) {
    var ui = UI(lang);
    var data = ctx.signupData || {};
    var m = data.member || state.member || {};
    var email = m.email || ctx.email || (state.member && state.member.email) || "";

    var refInfo = data.referral || {};
    var abuseHtml = "";
    if (refInfo && refInfo.applied === false && (refInfo.notice || REF_ABUSE_REASONS[refInfo.reason])) {
      abuseHtml = '<div class="km-ref-abuse km-ref-abuse--box" role="status" data-km-ref-abuse-box="1" style="margin:0 0 10px;padding:10px 12px;border:1.5px solid #E8B54B;background:#FFF9EC;border-radius:10px;font-size:13px;line-height:1.55;font-weight:600;color:#5B4310;white-space:pre-line">' + esc(refInfo.notice || refAbuseNote(lang)) + "</div>";
    }
    var html = '<div class="km-done-big" role="status" id="km-done-big">' + esc(x("done_big", lang)) + "</div>" + abuseHtml +
      '<h2 class="km-title" id="km-title">' + esc(cx("signup_guide_title", lang)) + "</h2>" +
      '<div class="km-coupon-alert km-sent-alert" role="status">📩 <b>' + esc(email) + '</b> — ' + esc(balanceInfo[lang]) + "</div>" +
      '<ol class="km-steps" id="km-signup-steps">' +
        '<li class="km-step"><span class="km-step__n" aria-hidden="true">1</span><span class="km-step__t">' + esc(cx("signup_step1", lang)) + "</span></li>" +
        '<li class="km-step"><span class="km-step__n" aria-hidden="true">2</span><span class="km-step__t">' + esc(cx("signup_step2", lang)) + "</span></li>" +
        '<li class="km-step"><span class="km-step__n" aria-hidden="true">3</span><span class="km-step__t">' + esc(cx("signup_step3", lang)) + "</span></li>" +
      "</ol>" +
      '<p class="km-note km-step-note">' + esc(cx("signup_guide_spam", lang)) + "</p>" +
      '<div class="km-done-share">' + referralCardHtml(m, lang) + "</div>" +
      '<p class="km-pd__tg">' + esc(bannerFor(lang)) + "</p>" +
      '<p class="km-note">' + esc(ui.welcome_mail_note || "") + "</p>" +
      '<button type="button" class="km-btn km-btn--ghost km-btn--block" style="margin-top:8px" data-km-act="close">' + esc(x("close", lang)) + "</button>";
    return html;
  }

  function viewFind(ctx, lang) {
    var ui = UI(lang);
    return '<h2 class="km-title" id="km-title">' + esc(pinTitle(lang)) + "</h2>" +
      '<label class="km-label" for="km-find-email">' + esc(ui.magic_email_label || "") + "</label>" +
      '<input id="km-find-email" class="km-input" type="email" autocomplete="email" inputmode="email" placeholder="' + esc(ui.email_placeholder || "you@example.com") + '" value="' + esc((ctx && ctx.email) || "") + '">' +
      '<p class="km-err" id="km-find-err" role="alert"></p>' +
      '<button type="button" class="km-btn km-btn--green km-btn--block" id="km-find-submit" data-km-act="find-submit">' + esc(pinTitle(lang)) + "</button>" +
      '<button type="button" class="km-link km-center" data-km-act="signup">' + esc(ui.no_account || "") + "</button>";
  }

  function viewMessage(title, body, lang, extraHtml) {
    return '<h2 class="km-title" id="km-title">' + esc(title) + "</h2>" +
      '<p class="km-sub">' + esc(body) + "</p>" + (extraHtml || "") +
      '<button type="button" class="km-btn km-btn--ghost km-btn--block" data-km-act="close">' + esc(x("close", lang)) + "</button>";
  }

  // Match the product pages that offer the web reader only in Korean.
  var koreanReaderOnly = new Set(["etf-dividend-start","fairy-bremen-musicians","fairy-cinderella","fairy-emperors-new-clothes","fairy-hansel-gretel","fairy-jack-and-the-beanstalk","fairy-puss-in-boots","fairy-red-riding-hood","fairy-snow-white","fairy-three-little-pigs","fairy-thumbelina","fairy-ugly-duckling","food-korean","lang-daily-conversations","money-leaks","multi-lang-flashcard","side-income-tracker","small-team-hr-kit","tax-prep-kit"]);
  function couponEligibleHere(lang,slug) {
    return !/^(en|ja|zh)$/.test(lang) || !koreanReaderOnly.has(slug);
  }
  function couponBooks(lang, curSlug) {
    if (!couponEligibleHere(lang,curSlug)) curSlug = '';
    var lists = [(D.books.redeem && D.books.redeem[lang]) || []];
    var seen = {}, out = [];
    if (curSlug) {
      var t0 = bookTitleOf(curSlug, lang) || bookTitleOf(curSlug, "ko") || curSlug;
      seen[curSlug] = 1; out.push({ s: curSlug, t: t0 });
    }
    lists.forEach(function (list) {
      for (var i = 0; i < list.length; i++) {
        var b = list[i];
        if (!b || !b.s || seen[b.s] || !couponEligibleHere(lang,b.s)) continue;
        seen[b.s] = 1; out.push({ s: b.s, t: b.t || b.s });
      }
    });
    return out;
  }
  function couponOptionsHtml(list) {
    return list.map(function (b) {
      return '<option value="' + esc(b.s) + '">' + esc(b.t) + "</option>";
    }).join("");
  }
  function setupCouponShelf(sel, lang, initial) {
    if (!sel || !sel.options.length || !window.HTMLDialogElement || !window.fetch) return;
    var words = {
      ko:['표지 보고 책 선택하기','제목으로 검색','상세 보기','이 책 선택','목록으로','닫기','검색 결과가 없습니다.','선택한 책 변경','책 소개','상품 상세 페이지'],
      en:['Choose a book by cover','Search by title','Details','Select this book','Back to list','Close','No matching books.','Change book','About this book','Product page'],
      ja:['表紙から本を選ぶ','タイトルで検索','詳細を見る','この本を選ぶ','一覧に戻る','閉じる','該当する本がありません。','本を変更','本の紹介','商品詳細ページ'],
      zh:['看封面選書','搜尋書名','查看詳情','選擇這本書','返回書單','關閉','找不到符合的書籍。','重新選書','書籍介紹','商品詳情頁'],
      de:['Buch auswählen','Titel suchen','Details','Dieses Buch wählen','Zur Liste','Schließen','Keine Treffer.','Buch ändern','Über das Buch','Produktseite'],
      fr:['Choisir un livre','Rechercher un titre','Détails','Choisir ce livre','Retour à la liste','Fermer','Aucun résultat.','Changer de livre','Présentation','Fiche du livre'],
      es:['Elegir un libro','Buscar por título','Detalles','Elegir este libro','Volver a la lista','Cerrar','Sin resultados.','Cambiar libro','Sobre el libro','Ficha del libro']
    }[lang];
    if (!words) return;
    var books=Array.from(sel.options,function(o){return {id:o.value,title:o.text};});
    var button=document.createElement('button'), data={}, loaded=false;
    button.type='button';button.className='km-btn km-btn--ghost km-btn--block';button.id=sel.id+'-open';
    button.style.cssText='height:auto;white-space:normal;overflow-wrap:anywhere;gap:12px;padding:12px;text-align:left';
    button.setAttribute('aria-haspopup','dialog');
    sel.after(button);sel.style.setProperty('display','none','important');
    var label=document.querySelector('label[for="'+sel.id+'"]');
    if(label) label.htmlFor=button.id;
    sel.value=initial||'';
    function cover(id) {
      var src=(data[id]||[])[0];
      return src ? '<img loading="lazy" width="60" height="88" style="object-fit:contain;flex:none" alt="" src="'+esc(src)+'">' : '';
    }
    function showChoice(){
      button.innerHTML=sel.value ? cover(sel.value)+'<span>'+esc(sel.selectedOptions[0].text)+'<br><strong>'+words[7]+'</strong></span>' : words[0];
    }
    showChoice();
    button.onclick=function(){
      var dlg=document.createElement('dialog'), before=document.body.style.overflow;
      dlg.className='kbooks';dlg.setAttribute('aria-label',words[0]);
      dlg.innerHTML='<style>'+
      '.kbooks{width:min(920px,96vw);height:min(840px,92dvh);max-width:96vw;max-height:94vh;border:0;padding:0;background:white;color:#15274a;border-radius:18px;box-shadow:0 18px 70px #00174340;overflow:hidden;font:16px/1.55 system-ui,sans-serif}'+
      '.kbooks[open]{display:flex;flex-direction:column}.kbooks::backdrop{background:#08183199}.kbooks *{box-sizing:border-box}.kbooks [hidden]{display:none!important}'+
      '.kbooks .kb-head,.kbooks .kb-actions{display:flex;align-items:center;gap:8px;justify-content:space-between}.kbooks .kb-head{padding:12px 16px;font-size:18px}.kbooks input,.kbooks button{font:inherit;color:#123783;background:#fff;border:1px solid #bdcce3;min-height:44px;padding:7px 13px;border-radius:11px;cursor:pointer}.kbooks input{margin:0 16px 10px;width:calc(100% - 32px);cursor:text}.kbooks .kb-choose{background:#103989;color:white;border-color:#103989;font-weight:700}'+
      '.kbooks .kb-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,252px),1fr));gap:14px;padding:14px;align-content:start;background:#f3f6fb}.kbooks .kb-grid,.kbooks .kb-info{overflow:auto;overscroll-behavior:contain;flex:1;min-height:0}.kbooks article{border:1px solid #dae3f2;border-radius:14px;display:flex;flex-direction:column;gap:10px;padding:14px;background:white;overflow-wrap:anywhere}.kbooks .kb-grid img{width:100%;height:175px}.kbooks .kb-grid p,.kbooks .kb-grid strong{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden;margin:0}.kbooks .kb-grid p{color:#495976;font-size:15px}.kbooks .kb-actions{margin-top:auto;flex-wrap:wrap}.kbooks .kb-actions button{flex:auto}.kbooks .kb-info img{width:100%;height:205px}.kbooks .kb-info iframe{width:100%;height:52vh;border:1px solid #dae3f2}.kbooks .kb-info .kb-actions{position:sticky;bottom:0;background:white;padding:8px 0}'+
      '</style><div class="kb-head"><b>'+words[0]+'</b><button type="button">'+words[5]+'</button></div><input type="search" autofocus aria-label="'+words[1]+'" placeholder="'+words[1]+'"><div class="kb-grid"></div><div class="kb-info" hidden></div>';
      document.body.appendChild(dlg);
      var grid=dlg.querySelector('.kb-grid'),info=dlg.querySelector('.kb-info'),search=dlg.querySelector('input'),last;
      function close(){dlg.close();}
      function escapeKey(e){if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();if(info.hidden) close();else back();}}
      function back(){info.hidden=true;info.innerHTML='';grid.hidden=search.hidden=false;last.focus({preventScroll:true});}
      dlg.onclose=function(){window.removeEventListener('keydown',escapeKey,true);document.body.style.overflow=before;dlg.remove();button.focus({preventScroll:true});};
      dlg.querySelector('.kb-head button').onclick=close;
      dlg.addEventListener('error',function(e){if(e.target.tagName==='IMG')e.target.hidden=true;},true);
      function card(b,detail){
        var d=data[b.id]||[],el=document.createElement('article');
        el.innerHTML=cover(b.id)+'<strong>'+esc(b.title)+'</strong><p>'+esc(d[1]||'')+'</p>'+
          (detail && d[2] && d[2].length?'<ul>'+d[2].map(function(t){return '<li>'+esc(t)+'</li>';}).join('')+'</ul>':'')+
          (detail && d[3]?'<details><summary style="cursor:pointer;padding:12px;color:#103989">'+words[9]+'</summary></details>':'')+
          '<div class="kb-actions"><button type="button">'+words[detail?4:2]+'</button><button class="kb-choose" type="button">'+words[3]+'</button></div>';
        var more=el.querySelector('details');
        if(more)more.ontoggle=function(){
          if(!more.open||more.querySelector('iframe'))return;
          var frame=document.createElement('iframe');frame.title=words[9];frame.setAttribute('sandbox','allow-same-origin');frame.src=d[3];more.appendChild(frame);
        };
        el.querySelector('button').onclick=detail?back:function(){
          last=this;grid.hidden=search.hidden=true;info.hidden=false;info.replaceChildren(card(b,true));info.scrollTop=0;info.querySelector('button').focus({preventScroll:true});
        };
        el.querySelector('.kb-choose').onclick=function(){
          if(!sel.isConnected)return close();
          sel.value=b.id;sel.dispatchEvent(new Event('change',{bubbles:true}));showChoice();close();
        };
        return el;
      }
      function draw(){
        if(!dlg.open)return;
        var q=search.value.trim().toLowerCase(),list=books.filter(function(b){return (b.title+' '+b.id).toLowerCase().includes(q);});
        grid.replaceChildren.apply(grid,list.map(function(b){return card(b,false);}));
        if(!list.length)grid.textContent=words[6];grid.scrollTop=0;
      }
      search.oninput=draw;window.addEventListener('keydown',escapeKey,true);document.body.style.overflow='hidden';dlg.showModal();
      if(loaded)draw();else{
        grid.textContent='…';
        fetch('/store/assets/data/coupon-'+lang+'.json',{credentials:'omit',signal:window.AbortSignal&&AbortSignal.timeout?AbortSignal.timeout(6000):undefined})
          .then(function(r){return r.json();}).then(function(rows){data=rows;loaded=true;}).catch(function(){}).then(draw);
      }
    };
  }
  function bindCouponModal() {
    setupCouponShelf(document.getElementById('km-coupon-book'),modalLang(),state.modalCtx.slug);
  }
  function viewCoupon(ctx, lang) {
    var ui = UI(lang);
    var prefill = ctx.prefill != null ? ctx.prefill : (lsGet(K.coupon) || "");
    var cur = ctx.slug || "";
    var allBooks = couponBooks(lang, "");
    if (cur) {
      var inList = allBooks.some(function (b) { return b.s === cur; });
      if (!inList && typeof ctx.onUnlocked !== "function") cur = "";
    }
    var list = couponBooks(lang, cur);
    state.couponBooks = list;
    var opts = couponOptionsHtml(list);
    var searchHtml = "";
    return '<h2 class="km-title" id="km-title">' + esc(x("coupon_title", lang)) + "</h2>" +
      '<p class="km-sub">' + esc(x("coupon_modal_sub", lang)) + " " + esc(balanceInfo[lang]) + "</p>" +
      '<label class="km-label" for="km-coupon-code">' + esc(x("coupon_label", lang)) + "</label>" +
      '<input id="km-coupon-code" class="km-input km-input--code" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="KRN-XXXX-XXXX" value="' + esc(prefill) + '">' +
      '<label class="km-label" for="km-coupon-book">' + esc(x("coupon_book", lang)) + (cur ? " · " + esc(x("coupon_current_book", lang)) : "") + "</label>" +
      searchHtml +
      '<select id="km-coupon-book" class="km-select km-coupon-select">' + opts + "</select>" +
      '<p class="km-err" id="km-coupon-err" role="alert"></p>' +
      '<button type="button" class="km-btn km-btn--gold km-btn--block" id="km-coupon-apply" data-km-act="coupon-apply">' + esc(x("coupon_apply", lang)) + "</button>" +
      '<div class="km-divider"></div>' +
      '<button type="button" class="km-btn km-btn--ghost km-btn--block" data-km-act="signup">' + esc(T(lang).signup_cta || ui.signup_cta || "") + " — " + esc(ui.referral_tagline || "") + "</button>" +
      '<p class="km-note">' + esc(x("email_signup_instead", lang)) + " · " + esc(balanceInfo[lang]) + "</p>";
  }

  function viewCouponDone(ctx, lang) {
    var ui = UI(lang);
    var d = ctx.result || {};
    var note = d.ad_supported === false ? "" : (ui.credit_reader_ad_note || "");
    return '<h2 class="km-title" id="km-title">' + esc(x("coupon_success", lang)) + "</h2>" +
      (d.title ? '<div class="km-book"><b>' + esc(d.title) + "</b></div>" : "") +
      '<p class="km-sub">' + esc(note) + "</p>" +
      '<a class="km-btn km-btn--green km-btn--block" href="' + esc(d.reader_url || readerPathFor(d.unlocked_slug || ctx.slug || "")) + '">' + esc(x("open_book", lang)) + "</a>" +
      '<button type="button" class="km-btn km-btn--ghost km-btn--block" style="margin-top:8px" data-km-act="close">' + esc(x("close", lang)) + "</button>";
  }

  function viewPrivacy(ctx, lang) {
    var t = T(lang), ui = t.ui || {};
    var pr = t.privacy || { title: "", sections: [] };
    var secs = (pr.sections || []).map(function (s) {
      var head = Array.isArray(s) ? s[0] : "";
      var paras = Array.isArray(s) ? (s[1] || []) : [];
      return "<h3>" + esc(head) + "</h3>" + paras.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("");
    }).join("");
    return '<h2 class="km-title" id="km-title">' + esc(pr.title || x("privacy_link", lang)) + "</h2>" +
      '<div class="km-privacy">' + secs +
      '<h3>' + esc((t.consent_privacy || {}).label || "") + "</h3><p>" + esc((t.consent_privacy || {}).full || "") + "</p>" +
      '<h3>' + esc((t.consent_newsletter || {}).label || "") + "</h3><p>" + esc((t.consent_newsletter || {}).full || "") + "</p>" +
      '<h3>' + esc(x("referral_terms_link", lang)) + "</h3><p>" + esc(t.ad_disclosure || "") + "</p>" +
      "</div>" +
      '<button type="button" class="km-btn km-btn--ghost km-btn--block" style="margin-top:10px" data-km-act="back">' + esc(x("back", lang)) + "</button>";
  }

  function viewTerms(ctx, lang) {
    var t = T(lang);
    var rt = t.referral_terms || { title: "", items: [] };
    return '<h2 class="km-title" id="km-title">' + esc(rt.title || x("referral_terms_link", lang)) + "</h2>" +
      '<ul class="km-list">' + (rt.items || []).map(function (it) { return "<li>" + esc(it) + "</li>"; }).join("") + "</ul>" +
      '<p class="km-note">' + esc(t.ad_disclosure || "") + "</p>" +
      '<button type="button" class="km-btn km-btn--ghost km-btn--block" style="margin-top:10px" data-km-act="back">' + esc(x("back", lang)) + "</button>";
  }

  function renderView(name, ctx, lang) {
    switch (name) {
      case "signup": return viewSignup(ctx, lang);
      case "done": return viewDone(ctx, lang);
      case "find": return viewFind(ctx, lang);
      case "findSent":
        return viewMessage(x("find_sent_title", lang), ctx.message || UI(lang).magic_sent || "", lang);
      case "coupon": return viewCoupon(ctx, lang);
      case "couponDone": return viewCouponDone(ctx, lang);
      case "privacy": return viewPrivacy(ctx, lang);
      case "terms": return viewTerms(ctx, lang);
      default: return viewMessage("KORENART PRESS", "", lang);
    }
  }

  function ctxFromEl(el) {
    var pi = pathInfo();
    var slug = el.getAttribute("data-km-slug") || "";
    if (!slug && (pi.type === "reader" || pi.type === "product")) slug = pi.slug;
    var lang = currentLang();
    var title = "";
    if (slug) {
      var h1 = document.querySelector(".pdone__body h1, main h1, h1");
      if (pi.type === "product" && pi.slug === slug && h1) title = (h1.textContent || "").trim();
      if (!title) title = bookTitleOf(slug, lang);
    }
    var ctx = { slug: slug, bookTitle: title, lang: lang };
    if (pi.type === "reader") ctx.onUnlocked = readerApplied;
    return ctx;
  }
  function bookTitleOf(slug, lang) {
    var lists = [D.books.redeem[lang] || [], D.books.redeem.ko || []];
    for (var i = 0; i < lists.length; i++) {
      for (var j = 0; j < lists[i].length; j++) if (lists[i][j].s === slug) return lists[i][j].t || "";
    }
    return "";
  }
  function isFreeReaderSlug(slug) {
    if (/^free-/.test(slug)) return true;
    if (document.documentElement.getAttribute('data-mz-read-free') === '1' && pathInfo().slug === slug) return true;
    var langs = ["ko", "en", "ja", "zh"];
    for (var i = 0; i < langs.length; i++) if ((D.books.free[langs[i]] || []).indexOf(slug) >= 0) return true;
    try {
      var fb = (window.MONETIZE && window.MONETIZE.freeBooks) || [];
      if (fb.indexOf(slug) >= 0) return true;
    } catch (e) {}
    return false;
  }

  function doSignupSubmit() {
    var lang = modalLang();
    var errEl = document.getElementById("km-su-err");
    var email = (($("#km-su-email") || {}).value || "").trim();
    var selLang = normLang((($("#km-su-lang") || {}).value || lang));
    var ref = getRef();
    var interests = $$("#km-su-interests .km-chip[aria-pressed='true']").map(function (b) { return b.getAttribute("data-km-interest"); });
    var consNews = !!($("#km-su-news") && $("#km-su-news").checked);
    var consPriv = !!($("#km-su-priv") && $("#km-su-priv").checked);
    function err(msg) { if (errEl) errEl.textContent = msg; }
    err("");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { err(x("need_email", lang)); var em = $("#km-su-email"); if (em) { em.setAttribute("aria-invalid", "true"); em.focus(); } return; }
    if (!interests.length) { err(x("need_interests", lang)); return; }
    if (!consNews || !consPriv) {
      err(x("need_consents", lang));
      var wn = $("#km-su-news-wrap"), wp = $("#km-su-priv-wrap");
      if (wn) wn.setAttribute("aria-invalid", consNews ? "false" : "true");
      if (wp) wp.setAttribute("aria-invalid", consPriv ? "false" : "true");
      return;
    }
    var btn = $("#km-su-submit");
    if (!hasApi()) { err(x("service_pending", lang)); return; }
    if (btn) { btn.disabled = true; btn.textContent = UI(modalLang()).submitting || "…"; }
    var payload = { email: email, lang: selLang, interests: toServerInterests(interests), consent_newsletter: true, consent_privacy: true };
    if (ref) payload.referred_by = ref;
    apiSignupWithRetry(payload).then(function (data) {
      if (btn) { btn.disabled = false; btn.textContent = registrationLabel[modalLang()]; }
      if (data && data.token) { setSession(data.token, data.member); mountNav(); }
      try { if (window.KorenartPin6 && typeof window.KorenartPin6.promptSetPin === "function") window.KorenartPin6.promptSetPin(data.token); } catch (eKP6) {}
      lsDel(K.ref);
      savePicks(email, interests);
      state.modalCtx = { lang: normLang(selLang), slug: state.modalCtx.slug || "", bookTitle: state.modalCtx.bookTitle || "", email: email, signupData: data };
      state.modalView = "done";
      ensureLegal(normLang(selLang));
      renderModal();
      prepareModalFocus();
    }).catch(function (e) {
      if (btn) { btn.disabled = false; btn.textContent = registrationLabel[modalLang()]; }
      if (e && (e.code === "TIMEOUT" || e.code === "NETWORK")) { showSignupRetry(errEl, lang, function () { doSignupSubmit(); }); return; }
      err(errText(e, lang));
      if (e && e.code === "EMAIL_EXISTS") {
        var box = $("#km-su-err");
        if (box && !document.getElementById("km-su-find")) {
          var b = document.createElement("button");
          b.type = "button"; b.id = "km-su-find"; b.className = "km-link km-center";
          b.setAttribute("data-km-act", "find"); b.setAttribute("data-km-email", email);
          b.textContent = pinTitle(lang);
          box.parentNode.insertBefore(b, box.nextSibling);
        }
      }
      if (e && (e.code === "INVALID_EMAIL")) { var em2 = $("#km-su-email"); if (em2) em2.setAttribute("aria-invalid", "true"); }
      if (e && e.code === "CONSENT_REQUIRED") {
        var wn2 = $("#km-su-news-wrap"), wp2 = $("#km-su-priv-wrap");
        if (wn2 && !consNews) wn2.setAttribute("aria-invalid", "true");
        if (wp2 && !consPriv) wp2.setAttribute("aria-invalid", "true");
      }
      if (e && e.code === "INVALID_INTERESTS") err(x("need_interests", lang));
    });
  }

  function doHeroSignup(form) {
    var lang = currentLang();
    var ui = UI(lang);
    var input = form.querySelector("input[type=email]");
    var msg = form.querySelector("[data-km-msg]");
    var btn = form.querySelector("button[type=submit]");
    var email = ((input && input.value) || "").trim();
    var busy = false;
    function say(t, tone) {
      if (!msg) return;
      msg.innerHTML = "";
      if (!t) { msg.removeAttribute("data-km-tone"); return; }
      msg.setAttribute("data-km-tone", tone || "err");
      msg.appendChild(document.createTextNode(t));
    }
    if (busy) return;
    say("");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      say(x("need_email", lang), "err");
      if (input) { input.setAttribute("aria-invalid", "true"); try { input.focus(); } catch (e) {} }
      return;
    }
    if (input) input.removeAttribute("aria-invalid");
    if (!hasApi()) { openModal("signup", { email: email, lang: lang, ref: getRef() }); return; }
    var interests = toServerInterests((D.interests && D.interests.length) ? D.interests.slice() : ["money"]);
    var payload = { email: email, lang: normLang(lang), interests: interests, consent_newsletter: true, consent_privacy: true };
    var ref = getRef();
    if (ref) payload.referred_by = ref;
    busy = true;
    if (btn) btn.disabled = true;
    form.setAttribute("data-km-busy", "1");
    apiSignupWithRetry(payload).then(function (data) {
      busy = false;
      if (btn) btn.disabled = false;
      form.removeAttribute("data-km-busy");
      if (data && data.token) { setSession(data.token, data.member); mountNav(); }
      try { if (window.KorenartPin6 && typeof window.KorenartPin6.promptSetPin === "function") window.KorenartPin6.promptSetPin(data.token); } catch (eKP6) {}
      lsDel(K.ref);
      say(cx("signup_guide_title", lang), "ok");
      if (input) input.value = "";

      openModal("done", { lang: lang, slug: "", bookTitle: "", email: email, signupData: data || {} });
    }).catch(function (e) {
      busy = false;
      if (btn) btn.disabled = false;
      form.removeAttribute("data-km-busy");
      if (e && (e.code === "TIMEOUT" || e.code === "NETWORK")) { showSignupRetry(msg, lang, function () { doHeroSignup(form); }); return; }

      if (e && e.code === "EMAIL_EXISTS") {
        var __EEM = {"ko": "이미 가입된 이메일이에요 — 6자리 간편 번호로 바로 로그인해 주세요!", "en": "This email is already registered — log in right away with your 6-digit quick PIN!", "ja": "すでに登録済みのメールアドレスです — 6桁の暗証番号ですぐログインできます！", "zh": "這個電子郵件已經註冊過了 — 請用 6 位數簡易密碼直接登入！", "de": "Diese E-Mail ist bereits registriert – melden Sie sich sofort mit Ihrer 6-stelligen PIN an!", "fr": "Cet e-mail est déjà inscrit — connectez-vous tout de suite avec votre code PIN à 6 chiffres !", "es": "Este correo ya está registrado — ¡inicia sesión al instante con tu PIN de 6 dígitos!"};
        say(__EEM[lang] || __EEM.ko, "ok"); try { if (msg) msg.style.setProperty("color", "#15803D", "important"); } catch (eCr) {}
        var __eemGo = function () {
          try { if (window.KorenartPin6 && typeof window.KorenartPin6.openPad === "function") { window.KorenartPin6.openPad({ mode: "login", email: email, lang: lang }); return; } } catch (eE1) {}
          try { openModal("find", { lang: lang, email: email }); } catch (eE2) {}
        };
        __eemGo.__kpKeepAlive = true; setTimeout(__eemGo, 650);
      } else { say(errText(e, lang), "err"); }
    });
  }

  var CREDIT_CTA = {
    ko: "🎫 열람권 1장 쓰고 바로 전체 보기 ({N}장 → {M}장)",
    en: "🎫 Use 1 pass and read the whole book now ({N} → {M})",
    ja: "🎫 閲覧券1枚を使って今すぐ全文を読む（{N}枚 → {M}枚）",
    zh: "🎫 用 1 張閱覽券立即看完整本（{N} 張 → {M} 張）",
    de: "🎫 1 Pass nutzen und das ganze Buch sofort lesen ({N} → {M})",
    fr: "🎫 Utiliser 1 passe et ouvrir tout le livre maintenant ({N} → {M})",
    es: "🎫 Usar 1 pase y abrir el libro completo ahora ({N} → {M})"
  };

  var CREDIT_SUB={"ko":{"gT":"내 링크로 친구가 무료 회원가입을 마칠 때마다 열람권 3장을 드려요. 모든 게임의 잠금 해제 시간이 24시간씩 누적돼요. 초대 인원은 제한이 없어요.","gB":"무료 이메일 로그인","lT":"내 링크로 친구가 무료 회원가입을 마칠 때마다 열람권 3장을 드려요. 모든 게임의 잠금 해제 시간이 24시간씩 누적돼요. 초대 인원은 제한이 없어요.","done":"내 링크로 친구가 무료 회원가입을 마칠 때마다 열람권 3장을 드려요. 모든 게임의 잠금 해제 시간이 24시간씩 누적돼요. 초대 인원은 제한이 없어요.","note":"공유·방문만으로는 지급되지 않아요. 구독 중에는 모든 게임의 잠금이 해제돼요."},"en":{"gT":"For each friend who signs up for free through your link, you get 3 book passes and 24 more hours with all game levels unlocked. Invite as many friends as you like.","gB":"Sign in free with email","lT":"For each friend who signs up for free through your link, you get 3 book passes and 24 more hours with all game levels unlocked. Invite as many friends as you like.","done":"For each friend who signs up for free through your link, you get 3 book passes and 24 more hours with all game levels unlocked. Invite as many friends as you like.","note":"Sharing or visiting alone earns nothing. All game levels stay unlocked while you subscribe."},"ja":{"gT":"紹介リンクから友だちが無料登録するたびに、閲覧券が3枚もらえ、全ゲームのすべての難易度を遊べる期間が24時間ずつ延びます。紹介人数に上限はありません。","gB":"メールで無料ログイン","lT":"紹介リンクから友だちが無料登録するたびに、閲覧券が3枚もらえ、全ゲームのすべての難易度を遊べる期間が24時間ずつ延びます。紹介人数に上限はありません。","done":"紹介リンクから友だちが無料登録するたびに、閲覧券が3枚もらえ、全ゲームのすべての難易度を遊べる期間が24時間ずつ延びます。紹介人数に上限はありません。","note":"共有やアクセスだけでは特典は付きません。定期購読中は全ゲームの全難易度を遊べます。"},"zh":{"gT":"每有一位朋友透過您的連結免費註冊，您就能獲得 3 張閱覽券，所有遊戲的全部難度解鎖時間再延長 24 小時。邀請人數不限。","gB":"使用電子郵件免費登入","lT":"每有一位朋友透過您的連結免費註冊，您就能獲得 3 張閱覽券，所有遊戲的全部難度解鎖時間再延長 24 小時。邀請人數不限。","done":"每有一位朋友透過您的連結免費註冊，您就能獲得 3 張閱覽券，所有遊戲的全部難度解鎖時間再延長 24 小時。邀請人數不限。","note":"只分享或瀏覽不會獲得獎勵。訂閱期間可暢玩所有遊戲的全部難度。"},"de":{"gT":"Für jede kostenlose Registrierung über Ihren Link erhalten Sie 3 Lesepässe. Alle Spielstufen bleiben jeweils 24 Stunden länger freigeschaltet. Sie können beliebig viele Freunde einladen.","gB":"Kostenlos per E-Mail anmelden","lT":"Für jede kostenlose Registrierung über Ihren Link erhalten Sie 3 Lesepässe. Alle Spielstufen bleiben jeweils 24 Stunden länger freigeschaltet. Sie können beliebig viele Freunde einladen.","done":"Für jede kostenlose Registrierung über Ihren Link erhalten Sie 3 Lesepässe. Alle Spielstufen bleiben jeweils 24 Stunden länger freigeschaltet. Sie können beliebig viele Freunde einladen.","note":"Teilen oder Aufrufen allein bringt keine Belohnung. Im Abo sind alle Spielstufen freigeschaltet."},"fr":{"gT":"Chaque ami qui s’inscrit gratuitement via votre lien vous rapporte 3 pass de lecture et prolonge de 24 heures l’accès à tous les niveaux de tous les jeux. Invitez autant d’amis que vous le souhaitez.","gB":"Connexion gratuite par e-mail","lT":"Chaque ami qui s’inscrit gratuitement via votre lien vous rapporte 3 pass de lecture et prolonge de 24 heures l’accès à tous les niveaux de tous les jeux. Invitez autant d’amis que vous le souhaitez.","done":"Chaque ami qui s’inscrit gratuitement via votre lien vous rapporte 3 pass de lecture et prolonge de 24 heures l’accès à tous les niveaux de tous les jeux. Invitez autant d’amis que vous le souhaitez.","note":"Un simple partage ou une visite ne suffit pas. Avec un abonnement, tous les niveaux sont débloqués."},"es":{"gT":"Por cada amigo que se registre gratis con tu enlace, recibes 3 pases de lectura y 24 horas más de acceso a todos los niveles de todos los juegos. Puedes invitar a tantos amigos como quieras.","gB":"Inicia sesión gratis con tu correo","lT":"Por cada amigo que se registre gratis con tu enlace, recibes 3 pases de lectura y 24 horas más de acceso a todos los niveles de todos los juegos. Puedes invitar a tantos amigos como quieras.","done":"Por cada amigo que se registre gratis con tu enlace, recibes 3 pases de lectura y 24 horas más de acceso a todos los niveles de todos los juegos. Puedes invitar a tantos amigos como quieras.","note":"Compartir o visitar el enlace no da premios. Con la suscripción tienes acceso a todos los niveles de juego."}};




























  function creditShareRowHtml(lang, link, text) {
    if (!link) return "";
    var enc = encodeURIComponent;
    var full = (text && text.indexOf(link) >= 0) ? text : ((text || "") + " " + link);
    var kinds = (GATE_SHARE[lang] || GATE_SHARE.ko).concat(["copy"]);
    var btns = "";
    kinds.forEach(function (kind) {
      if (kind === "kakao") { btns += '<button type="button" class="km-share__btn km-share__btn--kakao" data-km-act="shset" data-km-kind="kakao" data-km-url="' + esc(link) + '" data-km-text="' + esc(full) + '" data-km-lang="' + esc(lang) + '">' + esc(cx("viral_kakao", lang)) + "</button>"; return; }
      if (kind === "line") { btns += '<a class="km-share__btn km-share__btn--line" data-km-gkind="line" href="https://line.me/R/share?text=' + enc(full) + '" target="_blank" rel="noopener nofollow">' + esc(cx("viral_line", lang)) + "</a>"; return; }
      if (kind === "wa") { btns += '<a class="km-share__btn km-share__btn--wa" data-km-gkind="wa" href="https://wa.me/?text=' + enc(full) + '" target="_blank" rel="noopener nofollow">' + esc(cx("viral_wa", lang)) + "</a>"; return; }
      if (kind === "x") { btns += '<a class="km-share__btn km-share__btn--x" data-km-gkind="x" href="https://twitter.com/intent/tweet?text=' + enc(full) + '&url=' + enc(link) + '" target="_blank" rel="noopener nofollow">' + esc(cx("viral_x", lang)) + "</a>"; return; }
      if (kind === "sms") { btns += '<a class="km-share__btn km-share__btn--sms" data-km-gkind="sms" href="sms:?body=' + enc(full) + '">' + esc(x("gate_sms", lang)) + "</a>"; return; }
      if (kind === "copy") { btns += '<button type="button" class="km-share__btn km-share__btn--copy" data-km-act="copy" data-km-copy="' + esc(link) + '" data-km-copied="' + esc(x("copied_done", lang)) + '">' + esc(cx("viral_copy", lang)) + "</button>"; return; }
    });
    return '<div class="km-vshare km-vshare--sub"><div class="km-vshare__btns">' + btns + "</div></div>";
  }
  function guestCreditShareRowHtml(lang) {
    var kinds = GATE_SHARE[lang] || GATE_SHARE.ko;
    var btns = "";
    kinds.forEach(function (kind) {
      var label = kind === "kakao" ? cx("viral_kakao", lang) : kind === "line" ? cx("viral_line", lang) : kind === "wa" ? cx("viral_wa", lang) : kind === "x" ? cx("viral_x", lang) : x("gate_sms", lang);
      btns += '<button type="button" class="km-share__btn km-share__btn--' + kind + '" data-km-act="copy-need-login" data-km-lang="' + esc(lang) + '">' + esc(label) + "</button>";
    });
    return '<div class="km-vshare km-vshare--sub km-vshare--guest"><div class="km-vshare__btns">' + btns + "</div></div>";
  }
  function creditSubHtml(lang) {
    var S = CREDIT_SUB[lang] || CREDIT_SUB.ko;
    if (isLoggedIn()) {
      var mm = state.member || {};
      var link = mm.referral_link || "";
      var stx = mm.referral_share_text || String(UI(lang).share_text || "").replace("{link}", link);
      var got = !!(mm.share_rewarded || shareRewardDoneLocal());
      return '<div class="km-credit-sub" data-km-credit-sub="login">' +
        '<span class="km-credit-sub__t">' + esc(S.lT) + "</span>" +
        creditShareRowHtml(lang, link, stx) +
        (got ? '<span class="km-credit-sub__done">' + esc(S.done) + "</span>" : "") +
        '<span class="km-credit-sub__note">' + esc(S.note) + "</span></div>";
    }
    return '<div class="km-credit-sub" data-km-credit-sub="guest">' +
      '<span class="km-credit-sub__t">' + esc(S.gT) + "</span>" +
      '<button type="button" class="km-credit-sub__btn" data-km-act="signup" data-km-lang="' + esc(lang) + '" data-km-slug="' + esc(pathInfo().slug || "") + '">' + esc(S.gB) + "</button>" +
      guestCreditShareRowHtml(lang) +
      '<span class="km-credit-sub__note">' + esc(S.note) + "</span></div>";
  }

  function shareRewardDoneLocal(){return Number((state.member||{}).referral_count)>0} function armShareReward(lang,kind,task){if(task)Promise.resolve(task).catch(function(){})} function settleShareReward(){}































































































  function pickleEngineLang() {
    var l = currentLang();
    if (/^(ko|en|ja)$/.test(l))return l;
    try {
      if (offerPoolFor(l).length) return l;
    } catch (e) {}
    return "";
  }

  var AI_MOVE_PENDING_KEY = ("korenart_ai_mission_pending_v2" + '_' + currentLang());
  var AI_MOVE_LEGACY_KEY = "korenart_ai_move_pending_v1";
  var AI_MOVE_WAIT_MS = 21500;   /* 내부 대기 기준 — 화면에 숫자 노출 금지(G31) */
  var AI_MOVE_RETRY_CAP = 5;
  var aiMoveBusy = false, aiMoveRetryN = 0, aiMoveRetryTimer = 0, aiMoveNotifyAt = 0;
  function aiMovePendingRead() {
    var raw = "";
    try { raw = sessionStorage.getItem(AI_MOVE_PENDING_KEY) || localStorage.getItem(AI_MOVE_PENDING_KEY) || ""; } catch (e) {}
    if (!raw) { try { raw = localStorage.getItem(AI_MOVE_PENDING_KEY) || ""; } catch (e1) {} }
    if (!raw) return null;
    try { var o = JSON.parse(raw); return (o && typeof o === "object") ? o : null; } catch (e2) { return null; }
  }
  function aiMovePendingSave(o) {
    var raw = JSON.stringify(o);
    try { localStorage.setItem(AI_MOVE_PENDING_KEY, raw); } catch (e) {}
    try { sessionStorage.setItem(AI_MOVE_PENDING_KEY, raw); } catch (e1) {}
  }
  function aiMovePendingClear() {
    try { localStorage.removeItem(AI_MOVE_PENDING_KEY); } catch (e) {}
    try { sessionStorage.removeItem(AI_MOVE_PENDING_KEY); } catch (e1) {}
    try { localStorage.removeItem(AI_MOVE_LEGACY_KEY); } catch (e2) {}
  }
  function aiMoveEarlyTxt(lang) {
    var T = {
      ko: "아직 20초가 지나지 않았어요 — 미션 링크에 20초 이상 머문 뒤 다시 돌아와 주세요.",
      en: "Not quite 20 seconds yet — stay on the mission link for at least 20 seconds, then come back to this page.",
      ja: "まだ20秒たっていません — ミッションのリンクで20秒以上とどまってから、このページに戻ってきてください。",
      zh: "還不到 20 秒 — 請在任務連結停留至少 20 秒後，再回到本頁。",
      de: "Noch keine 20 Sekunden — bleiben Sie mindestens 20 Sekunden auf dem Missionslink und kehren Sie dann auf diese Seite zurück.",
      fr: "Pas encore 20 secondes — restez au moins 20 secondes sur le lien de la mission, puis revenez sur cette page.",
      es: "Todavía no han pasado 20 segundos — quédate al menos 20 segundos en el enlace de la misión y vuelve luego a esta página."
    };
    return T[normLang(lang)] || T.ko;
  }
  function aiMissionFinish(j, wasGranted, o) {
    aiMovePendingClear();
    clearTimeout(aiMoveRetryTimer); aiMoveRetryTimer = 0; aiMoveRetryN = 0; aiMoveBusy = false;
    kpRwMarkPickleServer();
    kpRwSetBalance(j);
    var l = (j && j.lang && normLang(j.lang)) || (o && o.lang) || currentLang();
    if (wasGranted) { try { toast((AIM_TXT[normLang(l)] || AIM_TXT.en).done, 5200); } catch (e) {} try { if (window.KP_CELEBRATE) window.KP_CELEBRATE.show({ kind: 'ticket', amount: 5, source: 'ai_mission' }); } catch (eCelA) {} }
    try { renderMemberPage(); mountNav(); mountProductCta(); } catch (e1) {}
    try { if (window.KPTicketLedger && window.KPTicketLedger.refresh) window.KPTicketLedger.refresh(); } catch (e2) {}
  }
  function aiMoveRearm(o) {
    if (aiMoveRetryN >= AI_MOVE_RETRY_CAP) return;
    aiMoveRetryN++;
    var now = Date.now();
    o.startedAt = now; o.at = now; o.started = false;
    aiMovePendingSave(o);
    kpRwPost("/reward/mission_event", {action:"start", source:"ai_mission", lang:o.lang || currentLang()}, {keepalive:true}).then(function (j) {
      if (!j) return;
      if (j.ok === true && j.already === true) { aiMissionFinish(j, false, o); return; }
      if (j.ok === true && j.started === true) { var cur = aiMovePendingRead(); if (cur && Number(cur.startedAt) === now) { cur.started = true; aiMovePendingSave(cur); } return; }
      if (j.__status === 401) aiMovePendingClear();
    }).catch(function () {});
    clearTimeout(aiMoveRetryTimer);
    aiMoveRetryTimer = setTimeout(function () { try { aiMoveSettle(true); } catch (e) {} }, AI_MOVE_WAIT_MS);
  }
  function aiMoveSettle(force) {
    if (window.KorenartGate || window.kpHandlesReadingRewards || document.visibilityState === "hidden") return;
    if (aiMoveBusy) return;
    var o = aiMovePendingRead();
    if (!o || !kpRwTok()) return;
    if (!o.lang) o.lang = currentLang() || htmlLang();
    if (Date.now() - Number(o.at || o.startedAt || 0) > 24 * 60 * 60 * 1000) { aiMovePendingClear(); return; }
    if (force !== true && aiMoveNotifyAt && Date.now() - aiMoveNotifyAt < 1500) return;
    aiMoveBusy = true;
    kpRwPost("/reward/mission_event", {action:"return", source:"ai_mission", lang: o.lang}, {keepalive:true}).then(function (j) {
      aiMoveBusy = false;
      if (j === null) return;                    /* 일시 오류 — 키 유지 */
      if (j.__status === 401) { aiMovePendingClear(); return; }
      if (j.ok === true && (j.granted === true || j.already === true)) { aiMissionFinish(j, j.granted === true, o); return; }
      if (j.__status === 410 || j.code === "EXPIRED" || (j.error && j.error.code === "EXPIRED")) { aiMovePendingClear(); return; }
      if (j.__status === 400) return;
      /* 425 EARLY · 활성 start 없음 — 서버가 activity 행을 지우므로 start 재장전 + 자동 재확인 (키 유지) */
      aiMoveNotifyAt = Date.now();
      try { toast(aiMoveEarlyTxt(o.lang), 4200); } catch (e) {}
      aiMoveRearm(o);
    }).catch(function () { aiMoveBusy = false; });
  }
  function aiMoveClickArmed(ev) {
    try {
      var a = ev && ev.target && ev.target.closest ? ev.target.closest("a[data-mz-pickle-link],a[data-mz-global-ai],a[data-pickle-link],a[data-global-ai]") : null;
      if (!a) return;

      try {
        if (a.getAttribute("data-mz-global-ai") === "1") {
          var oid = a.getAttribute("data-km-offer-id") || a.getAttribute("data-mz-offer-id") || "";
          if (!oid) { var pk = offerPick(currentLang(), false); oid = pk && pk.id ? pk.id : ""; }
          if (oid) offerMarkDone(oid);
        }
      } catch (e1) {}
      if (!pickleEngineLang()) return;
      if (window.KorenartGate || window.kpHandlesReadingRewards || !kpRwTok()) return;
      if (missionAiDone()) return;
      var lang = currentLang() || htmlLang();
      var now = Date.now();
      var o = { lang: lang, startedAt: now, at: now, started: false };
      aiMovePendingSave(o);
      aiMoveRetryN = 0; aiMoveNotifyAt = 0; clearTimeout(aiMoveRetryTimer); aiMoveRetryTimer = 0;
      kpRwPost("/reward/mission_event", {action:"start", source:"ai_mission", lang:lang}, {keepalive:true}).then(function (j) {
        if (!j) return;
        if (j.ok === true && j.already === true) { aiMissionFinish(j, false, o); return; }
        if (j.ok === true && j.started === true) { var cur = aiMovePendingRead(); if (cur && Number(cur.startedAt) === now) { cur.started = true; aiMovePendingSave(cur); } return; }
        if (j.__status === 401) aiMovePendingClear();
      }).catch(function () {});
    } catch (e) {}
  }

  function pickleBonusLeft() { return 0; }

  function copyReferralLink() {
    var lang = currentLang();
    var m = state.member || {};
    if (!isLoggedIn() || !m.referral_link) { openModal("signup", { lang: lang, from: "copy-link" }); return false; }
    copyText(m.referral_link, function () { toast(x("copied_done", lang), 3200); });

    return true;
  }
  function memberCreditCount() { return totalFreeLeft(); }

  var KP_RW_API = 'https://korenart-reviews-api.korenart2030.workers.dev/api';
  function kpRwTok() { return isLoggedIn() ? state.token : ''; }
  function kpRwPost(path, payload, opts) {
    var tk = kpRwTok();
    if (!tk) return Promise.resolve(null);
    var body = payload || {};
    var init = { method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + tk }, body: JSON.stringify(body) };
    if (opts && opts.keepalive) { try { init.keepalive = true; } catch (e0) {} }
    return fetch(KP_RW_API + path, init)
      .then(function (r) { return r.json().catch(function () { return null; }).then(function (j) { if (!j || typeof j !== 'object') j = {}; j.__status = r.status; return kpRwTok() === tk ? j : null; }); })
      .catch(function () { return null; });
  }

  function kpRwSetBalance(j) {
    if (!j || typeof j.free_credits !== 'number') return false;
    if (state.member) { state.member.free_credits = j.free_credits; try { lsSet(K.member, JSON.stringify(state.member)); } catch (e) {} }
    try { document.dispatchEvent(new CustomEvent('km:member', { detail: { member: state.member, token: state.token } })); } catch (e2) {}
    return true;
  }
  function kpRwMarkPickleServer() {
    try { lsSet("korenart_pickle_claimed_v1","1"); } catch (e) {}
  }
  var READ_REWARD_TXT = {
    ko:"독서 보상으로 열람권을 받았어요.", en:"You earned a reading pass.", ja:"読書特典の閲覧券を受け取りました。", zh:"已取得閱讀獎勵的閱覽券。",
    de:"Sie haben einen Lesepass erhalten.", fr:"Vous avez reçu un pass de lecture.", es:"Has recibido un pase de lectura."
  };
  var MISSION_TXT = {
    de: {"ready": "Die tägliche Leseprämie ist aktiv.", "pending": "Schließen Sie die Aufgaben ab, um die tägliche Leseprämie zu aktivieren.", "pendingToast": "Schließen Sie die Aufgaben ab, um die tägliche Leseprämie zu aktivieren.", "m1": "E-Mail", "m2": "KI-Anmeldung", "m3": "Teilen", "done": "Erledigt", "todo": "Offen"},
    fr: {"ready": "La récompense de lecture quotidienne est activée.", "pending": "Terminez les missions pour activer la récompense de lecture quotidienne.", "pendingToast": "Terminez les missions pour activer la récompense de lecture quotidienne.", "m1": "E-mail", "m2": "Inscription au service d’IA", "m3": "Partage", "done": "Terminé", "todo": "À faire"},
    es: {"ready": "La recompensa diaria de lectura está activa.", "pending": "Completa las misiones para activar la recompensa diaria de lectura.", "pendingToast": "Completa las misiones para activar la recompensa diaria de lectura.", "m1": "Correo", "m2": "Registro en el servicio de IA", "m3": "Compartir", "done": "Completado", "todo": "Pendiente"},
    ko: { ready: "독서 보상이 활성화됐어요.", pending: "미션을 완료하고 독서 보상을 받아 보세요.", pendingToast: "미션을 완료하고 독서 보상을 받아 보세요.", m1: "이메일", m2: "AI 가입", m3: "공유·초대", done: "완료", todo: "남음" },
    en: { ready: "Your reading rewards are active.", pending: "Complete the missions to activate reading rewards.", pendingToast: "Complete the missions to activate reading rewards.", m1: "Email", m2: "AI sign-up", m3: "Share/invite", done: "done", todo: "to do" },
    ja: { ready: "読書特典が有効です。", pending: "ミッションを完了すると読書特典が有効になります。", pendingToast: "ミッションを完了すると読書特典が有効になります。", m1: "メール", m2: "AI登録", m3: "シェア・招待", done: "完了", todo: "未" },
    zh: { ready: "閱讀獎勵已啟用。", pending: "完成任務即可啟用閱讀獎勵。", pendingToast: "完成任務即可啟用閱讀獎勵。", m1: "信箱", m2: "AI 註冊", m3: "分享·邀請", done: "完成", todo: "未完成" }
  };
  function missionEmailDone() { return !!(isLoggedIn() && state.member); }
  function missionAiDone() {
    var current = window.KPTicketLedger && window.KPTicketLedger.gameStatus();
    return !!(current && current.pickle_bonus && current.pickle_bonus.granted);
  }
  function missionShareDone() {

    var m = state.member || {};
    return Number(m.referral_count) >= 1;
  }
  function readingRewardReady() { return missionEmailDone() && missionAiDone() && missionShareDone(); }
  var rrPendingShown = false;
  function missionChecklistHtml(lang) {
    var t = MISSION_TXT[lang] || MISSION_TXT.ko;
    function chip(ok, label) { return '<span class="km-uxhub__m ' + (ok ? 'on' : '') + '">' + (ok ? '✓' : '·') + ' ' + label + '</span>'; }
    return '<p class="km-uxhub__ms">' + chip(missionAiDone(), t.m2) + chip(missionEmailDone(), t.m1) + chip(missionShareDone(), t.m3) + '</p>';
  }
  var readingQueue = Promise.resolve();
  function rewardScreenRead(d) {
    if (!d || !d.slug || !d.key || !isLoggedIn() || !state.member) return;
    if (d.phase !== "start" && d.phase !== "end") return;
    var tk = kpRwTok();
    var event = {phase:d.phase, slug:String(d.slug), lang:currentLang(), key:String(d.key), index:Number(d.index),
      visibleMs:Math.floor(Number(d.visibleMs)), seconds:Number(d.seconds)};
    readingQueue = readingQueue.then(function () {
      if (!tk || tk !== kpRwTok()) return;
      return kpRwPost("/reward/reading_event",event).then(function (j) {
        if (!j || !j.ok || kpRwTok() !== tk) return;
        if (j.pending && !rrPendingShown) {
          rrPendingShown = true;
          toast((MISSION_TXT[currentLang()] || MISSION_TXT.en).pendingToast,5200);
        }
        if (!j.granted) return;
        kpRwSetBalance(j);
        try { mountNav(); mountProductCta(); renderGateCreditCta(); } catch (e) {}
        try { if (window.korenPet) window.korenPet.react("read_done"); } catch (e) {}
        toast(READ_REWARD_TXT[currentLang()] || READ_REWARD_TXT.en,5600);
        try { if (window.KP_CELEBRATE) window.KP_CELEBRATE.show({ kind: 'ticket', amount: Number(j.granted_amount || j.delta || j.credits || 1) || 1, source: 'reading' }); } catch (eCelR) {}
      });
    }).catch(function () {});
  }
  try {
    document.addEventListener("korenart:readreward-screen", function (e) { try { rewardScreenRead(e.detail); } catch (er) {} });
  } catch (e) {}
  function totalFreeLeft() {
    return isLoggedIn() && window.KPTicketLedger ? window.KPTicketLedger.total() : 0;
  }
  function pickleUnlockedSlug(slug) {
    try { return !!(window.KorenartGate && window.KorenartGate.pickleUnlocked && window.KorenartGate.pickleUnlocked(slug)); } catch (e) { return false; }
  }
  var KP_GATE_EARN_TXT = {"ko":"🎫 무료 열람권 받고 바로 전체 보기","en":"🎫 Get a free pass and read it all","ja":"🎫 無料閲覧券を受け取って全文読む","zh":"🎫 領取免費閱覽券，立即讀全書","de":"🎫 Gratis-Lesepass holen und alles lesen","fr":"🎫 Obtenir un pass gratuit et tout lire","es":"🎫 Consigue un pase gratis y lee todo"};
  function renderGateCreditCta() {
    var b = document.getElementById("mz-gate-credit-cta");
    if (!b) return;
    var n = totalFreeLeft();
    var locked = !(window.KorenartGate && window.KorenartGate.isUnlocked && window.KorenartGate.isUnlocked());
    if (n >= 1 && locked) {
      if (b.getAttribute("data-km-armed") === "1") return;
      var lang = normalizeGateLang(htmlLang());
      var slug = pathInfo().slug || state.readerSlug || "";
      b.hidden = false;
      b.textContent = String(CREDIT_CTA[lang] || CREDIT_CTA.ko).replace(/\{N\}/g, String(n)).replace(/\{M\}/g, String(Math.max(0, n - 1)));
      b.setAttribute("data-km-slug", slug);
      delete b.dataset.kmEarn;
      b.style.display='';
      b.setAttribute("data-km-left", String(n));
    } else if (locked) {
      disarmCreditCta(b);
      b.hidden=false; b.style.display='';
      b.dataset.kmEarn='1'; b.dataset.kmAct='credit-cta';
      delete b.dataset.kmLeft;
      b.textContent=KP_GATE_EARN_TXT[currentLang()]||KP_GATE_EARN_TXT.ko;
    } else {
      b.hidden = true;
    }
  }

  var OPEN_READER_TXT = {
    "de": {
      "t": "Das ganze Buch kostenlos lesen",
      "s": "Kein Lesepass nötig · ohne Anmeldung"
    },
    "fr": {
      "t": "Lire le livre en entier gratuitement",
      "s": "Aucun pass requis · sans inscription"
    },
    "es": {
      "t": "Leer el libro completo gratis",
      "s": "No necesitas pase · sin registro"
    }
  };
  var PDP_TICKET_TXT = {
    "ko": {
      "t": "열람권 1장으로 바로 전권 열기",
      "s": "보유 열람권 {N}장 · 클릭 즉시 전체 열람"
    },
    "en": {
      "t": "Open the whole book now with 1 pass",
      "s": "{N} free pass(es) left · click to read it all"
    },
    "ja": {
      "t": "閲覧券1枚ですぐ全文を開く",
      "s": "残り閲覧券{N}枚・クリックですぐ全文閲覧"
    },
    "zh": {
      "t": "用 1 張閱覽券立即開啟全書",
      "s": "剩餘 {N} 張閱覽券・點擊立即解鎖全文"
    },
    "de": {
      "t": "Mit 1 Pass das ganze Buch sofort öffnen",
      "s": "Noch {N} Gratis-Pass · Klick öffnet das ganze Buch"
    },
    "fr": {
      "t": "Ouvrir tout le livre avec 1 pass",
      "s": "{N} pass(es) gratuit(s) restant(s) · un clic ouvre tout le livre"
    },
    "es": {
      "t": "Abrir el libro completo con 1 pase",
      "s": "Quedan {N} pases gratis · pulsa para leerlo entero"
    }
  };
  var bookSpendPending = false;
  var ticketFlowCopy = {
    ko:['무료 열람권 받기','무료 회원가입 미션 · 친구 초대','무료 열람권 1장을 사용했어요. 이제 책 전체를 읽을 수 있어요!'],
    en:['Get free book passes','Free sign-up offers and friend invites','You used 1 free pass. The whole book is now open!'],
    ja:['無料閲覧券をもらう','無料会員登録ミッション・友だち紹介','無料閲覧券を1枚使いました。最後までお読みいただけます！'],
    zh:['領取免費閱覽券','免費註冊任務、邀請好友','已使用 1 張免費閱覽券，現在可以閱讀全書了！'],
    de:['Kostenlose Lesepässe erhalten','Kostenlos registrieren oder Freunde einladen','Sie haben einen kostenlosen Lesepass eingelöst. Das ganze Buch ist jetzt freigeschaltet!'],
    fr:['Obtenir des pass de lecture gratuits','Inscription gratuite ou invitation d’amis','Vous avez utilisé un pass gratuit. Vous pouvez maintenant lire le livre en entier !'],
    es:['Conseguir pases de lectura gratis','Registro gratuito o invitación a amigos','Has usado un pase gratuito. ¡Ya puedes leer el libro entero!']
  };
  /* 2026-12-28 PR#103E · E-05 (#99981) — '무료 열람권 받고 바로 전체 보기' 가 책 메인(/store/{lang}/)으로
     이탈하던 버그 완치: 실제 열람권 획득 허브로 직행한다.
     우선순위 ① 미완료 미션 → ② 친구 초대(#km-invite-hub) → ③ 출석 체크(#g5-stamp) → ④ 열람권 모달 폴백. 7개국 공용. */
  var KP_EARN_HUB_TXT = {
    ko: "여기서 무료 열람권을 받아요",
    en: "Collect your free book pass here",
    ja: "ここで無料閲覧券を受け取れます",
    zh: "在這裡領取免費閱覽券",
    de: "Hier erhalten Sie Ihren Gratis-Lesepass",
    fr: "Obtenez ici votre pass de lecture gratuit",
    es: "Consigue aquí tu pase de lectura gratis"
  };
  function kpEarnHl(el) {
    if (!el) return;
    try { el.classList.remove('kp-earn-hl'); void el.offsetWidth; el.classList.add('kp-earn-hl'); } catch (e) {}
    try { setTimeout(function () { el.classList.remove('kp-earn-hl'); }, 1900); } catch (e2) {}
  }
  function kpEarnScroll(el, lang) {
    if (!el) return false;
    try { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { try { el.scrollIntoView(); } catch (e2) {} }
    kpEarnHl(el);
    try { toast(KP_EARN_HUB_TXT[normLang(lang)] || KP_EARN_HUB_TXT.ko, 3600); } catch (e3) {}
    return true;
  }
  function openEarnHub(lang) {
    lang = normLang(lang || currentLang());
    /* ① 미완료 미션 카드 (계정 페이지 #km-ai-mission · 리더 게이트 #mz-gate-pickle-aux / #kp-gate-zero) */
    var gate = document.getElementById('mz-gate');
    if (gate) {
      var gpk = gate.querySelector('#mz-gate-pickle-aux');
      var gz = gate.querySelector('#kp-gate-zero [data-kp-zero="c1"]');
      var gf = gate.querySelector('#mz-gate-offer-friend');
      var auxOpen = gpk && gpk.style.display !== 'none' && gpk.offsetParent !== null && !gpk.hidden && gpk.querySelector('a,button');
      if (auxOpen) { return kpEarnScroll(gpk, lang); }
      if (gz) { try { gz.click(); } catch (eG) {} }
      if (gf) { return kpEarnScroll(gf, lang); }
    }
    var mission = document.getElementById('km-ai-mission');
    if (mission && !mission.classList.contains('is-done')) { return kpEarnScroll(mission, lang); }
    /* ② 친구 초대 섹션 (계정 페이지 신설 #km-invite-hub) */
    var invite = document.getElementById('km-invite-hub');
    if (invite) { return kpEarnScroll(invite, lang); }
    /* ③ 출석 체크 도장판 — 같은 페이지에 있으면 스크롤, 없으면 스토어 허브(7/7 #g5-stamp 존재)로 이동 */
    var stamp = document.getElementById('g5-stamp') || document.getElementById('g5-stamp-shop');
    if (stamp) { return kpEarnScroll(stamp, lang); }
    try { location.href = 'https://korenart.kr/store/' + (lang === 'ko' ? '' : lang + '/') + '#g5-stamp'; return true; } catch (eL) {}
    /* ④ 폴백 — 열람권 모달 */
    if (window.KTlLoop && typeof window.KTlLoop.openModal === 'function') { window.KTlLoop.openModal(); return true; }
    try { toast(x('service_pending', lang)); } catch (eT) {}
    return false;
  }
  function earnBookPass(lang) {
    if (!isLoggedIn()) { openModal('find',{lang:lang,from:'ticket_login_gate'}); return; }
    if (window.KTlLoop && typeof window.KTlLoop.openModal === 'function') window.KTlLoop.openModal();
    else toast(x('service_pending',lang));
  }
  function bookReceipt(data,slug,lang) {
    var target=readerPathFor(slug), token=state.token, start=location.href;
    try {
      var url=new URL(data.reader_url||target,location.origin);
      if(url.origin===location.origin && /^\/read\//.test(url.pathname)) target=url.pathname+url.search+url.hash;
    } catch (_) {}
    return new Promise(function(resolve){
      var stopped=false, timer;
      function cancel(){clearTimeout(timer);stopped=true;resolve(data);}
      window.addEventListener('pagehide',cancel,{once:true});
      vaultBubble((window.KP_DONE_TXT && window.KP_DONE_TXT[lang].bubble) || ticketFlowCopy[lang][2],function(node){
        if(stopped)return;
        var until=Date.now()+5300;
        function finish(){
          if(stopped)return;
          if(node && node.isConnected && Date.now()<until){timer=setTimeout(finish,100);return;}
          window.removeEventListener('pagehide',cancel);
          if(token===state.token && token===readToken() && location.href===start) location.assign(target);
          resolve(data);
        }
        timer=setTimeout(finish,2450);
      });
    });
  }
  function patchPdpFreeCta(mode, n, slug, lang) {
    var a = document.querySelector(".pdp-hero__cta--free");
    if (!a) return;
    var tb = document.getElementById("km-ticket-cta");
    if (tb && tb.dataset.kmArmed==="1") {if(mode!=="done")return;disarmCreditCta(tb);}
    if(!a.dataset.kpPreview){a.dataset.kpPreview=a.innerHTML;}
    if(mode==="done"){
      if(tb)tb.remove();
      a.dataset.kpFull="1";
      var label={ko:'전권 이어보기',en:'Continue reading',ja:'全編の続きを読む',zh:'繼續閱讀全書',de:'Weiterlesen',fr:'Reprendre la lecture',es:'Seguir leyendo'}[lang];
      var main=a.querySelector("b");
      if(main)main.textContent=label;else a.textContent=label;
      var hint=a.querySelector("small");if(hint)hint.textContent="";
      a.removeAttribute("data-km-act");a.removeAttribute("data-km-pdp-credit");
      a.setAttribute("href",readerPathFor(slug));
      return;
    }
    if(a.dataset.kpFull){a.innerHTML=a.dataset.kpPreview;delete a.dataset.kpFull;}
    if (mode === "credit" || mode === "open" || mode === "earn") {
      var tx = mode === "open" ? OPEN_READER_TXT[lang] : (PDP_TICKET_TXT[lang] || PDP_TICKET_TXT.en);
      if (mode === "earn") tx={t:ticketFlowCopy[lang][0],s:ticketFlowCopy[lang][1]};
      if (!tb) {
        tb = document.createElement("a");
        tb.id = "km-ticket-cta";
        tb.className = "pdp-hero__btn pdp-hero__cta km-ticket-cta";
        tb.setAttribute("href", readerPathFor(slug));
        tb.innerHTML = '<span class="pdp-hero__ic" aria-hidden="true">🎟</span><span class="pdp-hero__tx"><b></b><small></small></span><span class="pdp-hero__go" aria-hidden="true">→</span>';
        if (a.parentNode) a.parentNode.insertBefore(tb, a.nextSibling);
      }
      tb.style.display = "";
      var b = tb.querySelector("b"), sm = tb.querySelector("small");
      if (b) b.textContent = tx.t;
      if (sm) sm.textContent = nfmt(tx.s, n);
      if (mode === "open") {
        tb.removeAttribute("data-km-act");
        tb.removeAttribute("data-km-pdp-credit");
        tb.setAttribute("data-km-slug", slug);
        tb.setAttribute("href", readerPathFor(slug));
        return;
      }
      tb.setAttribute("data-km-act", "credit-cta");
      tb.setAttribute("data-km-slug", slug);
      tb.setAttribute("data-km-pdp-credit", "1");
      tb.setAttribute("href", readerPathFor(slug));
      return;
    }
    if (tb) tb.style.display = "none";

    if (a.getAttribute("data-km-orig-b") !== null) {
      var ob = a.querySelector("b"), osm = a.querySelector("small");
      if (ob) ob.textContent = a.getAttribute("data-km-orig-b");
      if (osm) osm.textContent = a.getAttribute("data-km-orig-s");
      a.removeAttribute("data-km-act"); a.removeAttribute("data-km-slug"); a.removeAttribute("data-km-pdp-credit"); a.removeAttribute("data-km-cta-mode");
      if (a.getAttribute("data-km-orig-href")) a.setAttribute("href", a.getAttribute("data-km-orig-href"));
    }
  }

  var productAccess=null;
  function checkProductAccess(pi){
    if(!isLoggedIn()){productAccess=null;return;}
    if(productAccess && productAccess.token===state.token && productAccess.slug===pi.slug)return;
    var check=productAccess={token:state.token,slug:pi.slug,ok:false};
    function ask(slug){
      return apiPost('access',{token:check.token,lang:pi.lang,slug:slug}).then(function(data){
        if(check!==productAccess || check.token!==readToken() || data.slug!==slug)return;
        if(!data.unlocked && slug!==readerSlugFor(pi.slug))return ask(readerSlugFor(pi.slug));
        if(data.unlocked===true && (!data.lang||data.lang===pi.lang) && (!data.expires_at || Date.parse(data.expires_at)>Date.now())){
          check.ok=true;
          mountProductCta();
        }
      });
    }
    ask(pi.slug).catch(function(){if(productAccess===check)productAccess=null;});
  }
  function coveredProduct(pi) {
    if (pi.type !== "product" || !isLoggedIn()) return false;
    var m = state.member, reader = readerSlugFor(pi.slug);
    return (productAccess && productAccess.ok && productAccess.token===state.token && productAccess.slug===pi.slug) || isAdFree() || [m.owned_slugs, m.unlocked_slugs].some(function (list) {
      return Array.isArray(list) && (list.indexOf(pi.slug) >= 0 || list.indexOf(reader) >= 0);
    });
  }
  function mountProductCta() {
    var pi = pathInfo();
    if (pi.type !== "product") return;
    checkProductAccess(pi);
    var old = document.getElementById("km-credit-cta-top");
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var n = totalFreeLeft();
    var fl = bookFlags(pi.slug, pi.lang);

    var owned = !!(isLoggedIn() && state.member && (state.member.owned_slugs || []).indexOf(pi.slug) >= 0);
    var done = owned || (isLoggedIn() && state.member && (state.member.unlocked_slugs || []).indexOf(pi.slug) >= 0) || isLocalUnlocked(pi.slug);
    var mode = fl.openReader ? "open" : (done || coveredProduct(pi)) ? "done" : (fl.redeemable ? (n >= 1 ? "credit" : "earn") : "");
    patchPdpFreeCta(mode, n, pi.slug, currentLang());
  }
  function disarmCreditCta(el, except) {
    if (!el) {
      document.querySelectorAll('[data-km-armed="1"]').forEach(function(n){if (n!==except) disarmCreditCta(n);});
      return;
    }
    clearTimeout(el.__kmArmT); clearTimeout(el.__kmBusyT);
    el.removeAttribute('data-km-armed'); el.removeAttribute('data-km-busy'); el.removeAttribute('aria-busy');
    el.classList.remove('is-armed');
    if (el.__kmOriginal) {el.replaceChildren.apply(el,el.__kmOriginal);el.__kmOriginal=null;}
    /* PR#103D — 그리드 버튼은 span 3개를 보존하고 문장(b/small)만 원복 */
    if (el.__kmArmTx) { try { el.__kmArmTx.b.textContent = el.__kmArmTx.bt; if (el.__kmArmTx.sm) el.__kmArmTx.sm.textContent = el.__kmArmTx.st; } catch (eAr) {} el.__kmArmTx = null; }
  }
  /* PR#103D — 백그라운드 잔고 동기화·포커스 전환만으로는 무장을 풀지 않는다.
     실제 잔고가 1장 미만으로 떨어졌거나, 다른 책으로 넘어갔을 때만 해제. */
  function syncArmedCreditCta() {
    var armed = document.querySelectorAll('[data-km-armed="1"]');
    if (!armed.length) return;
    var left = memberCreditCount();
    var curSlug = pathInfo().slug || "";
    armed.forEach(function(n){
      if (left < 1) { disarmCreditCta(n); return; }
      var s = n.getAttribute("data-km-slug");
      if (s && curSlug && s !== curSlug) disarmCreditCta(n);
    });
  }
  ['kp:tickets-changed','km:member'].forEach(function(ev){
    document.addEventListener(ev,function(){syncArmedCreditCta();},true);
  });
  var KP_BUSY_TXT = {ko:"열고 있어요…",en:"Opening…",ja:"開いています…",zh:"正在開啟…",de:"Wird geöffnet…",fr:"Ouverture…",es:"Abriendo…"};
  document.addEventListener('click', function(e){
    if(e.target.closest && e.target.closest('.mz-gate__x,.km-x,#km-overlay .km-close')) disarmCreditCta(null);
  },true);
  function doCreditCta(el) {
    if (el.dataset.kmEarn==='1') {
      /* PR#103E · E-05 — 게이트 밖(리더 페이지 CTA)은 openEarnHub 로: 0장이면 게이트를 열고 미션→친구초대→출석 순서로 안내.
         게이트 안이면 #kp-gate-zero 1번 카드(미션) 우선, 미션 완료 상태면 친구 초대 카드로. */
      var gate=document.getElementById('mz-gate');
      if (!gate || !gate.contains(el)) {
        if(window.KorenartGate) { try { KorenartGate.open(); } catch (eG0) {} }
        openEarnHub(currentLang());
        return;
      }
      var gpk0=gate.querySelector('#mz-gate-pickle-aux');
      var auxOk=gpk0 && gpk0.style.display !== 'none' && gpk0.offsetParent !== null && !gpk0.hidden && gpk0.querySelector('a,button');
      var target=(auxOk ? gpk0 : null) || gate.querySelector('#mz-gate-offer-friend') || gate.querySelector('#kp-gate-zero') || gpk0;
      if(target) target.scrollIntoView({block:'start',behavior:'smooth'});
      kpEarnHl(target && target.closest ? target.closest('#kp-gate-zero') || target : target);
      return;
    }
    var lang = currentLang();
    var pi = pathInfo();
    if (bookSpendPending) return;
    if (coveredProduct(pi)) { location.href = readerPathFor(pi.slug); return; }
    var slug = el.getAttribute("data-km-slug") || pi.slug || state.readerSlug || "";
    if (!slug) return;
    if (pi.type==="product" && el.id==="km-ticket-cta" && (!isLoggedIn() || memberCreditCount()<1)) {
      earnBookPass(lang);return;
    }
    if (!isLoggedIn()) { openModal("signup", { lang: currentLang(), from: "ticket_login_gate" }); return; }
    if (el.getAttribute("data-km-busy") === "1") return;

    /* ── 2단계 확인: 1차 클릭 = 무장(차감 0) ── */
    if (!window.KP_ARM_TXT || memberCreditCount() < 1) return;
    if ( el.getAttribute("data-km-armed") !== "1") {
      var arm = KP_ARM_TXT[lang] || KP_ARM_TXT.ko;
      var cur = memberCreditCount(), aft = Math.max(0, cur - 1);
      el.setAttribute("data-km-armed", "1");
      el.classList.add("is-armed");
      disarmCreditCta(null,el);
      var armTxt = String(arm.btn).replace(/\{N\}/g, String(cur)).replace(/\{M\}/g, String(aft));
      var armB = el.querySelector(".pdp-hero__tx > b"), armSm = el.querySelector(".pdp-hero__tx > small");
      if (armB) {
        /* PR#103D — 3칸 그리드(아이콘·문장·화살표 span) 유지, 가운데 문장만 교체 (세로 1글자 깨짐 원인 제거) */
        el.__kmArmTx = { b: armB, sm: armSm, bt: armB.textContent, st: armSm ? armSm.textContent : "" };
        armB.textContent = armTxt.replace(/^🎫\s*/, "");
        if (armSm) armSm.textContent = "";
      } else {
        el.__kmOriginal = Array.from(el.childNodes);
        el.textContent = armTxt;
      }
      try { if (window.KPReact && KPReact.cue) KPReact.cue("book"); } catch (e1) {}
      try { vaultBubble(String(arm.bubble)); } catch (e2) {}
      /* PR#103D — 6초 자동 해제 제거: 잔고<1 · X 닫기 · 다른 책일 때만 해제 */
      return;
    }
    if (el.getAttribute("data-km-armed") === "1") {   /* 2차 클릭 → 차감 진행 */
      clearTimeout(el.__kmArmT);
      disarmCreditCta(el);
    }
    /* PR#103D — 2차 클릭 즉시 '열고 있어요…' 로딩 문구 + 서버 응답까지 1회 잠금(연타 방지, 800ms 해제 제거) */
    var busyTx = KP_BUSY_TXT[lang] || KP_BUSY_TXT.ko;
    var busyB = el.querySelector(".pdp-hero__tx > b"), busySm = el.querySelector(".pdp-hero__tx > small");
    var busyPrev = busyB ? { b: busyB.textContent, s: busySm ? busySm.textContent : "" } : { t: el.textContent };
    try { el.setAttribute("data-km-busy", "1"); el.setAttribute("aria-busy", "true"); } catch (eB) {}
    if (busyB) { busyB.textContent = busyTx; if (busySm) busySm.textContent = ""; }
    else { el.textContent = busyTx; }
    function busyOff() {
      clearTimeout(el.__kmBusyT);
      try { el.removeAttribute("data-km-busy"); el.removeAttribute("aria-busy"); } catch (eB2) {}
      if (busyB) { busyB.textContent = busyPrev.b; if (busySm) busySm.textContent = busyPrev.s; }
      else { el.textContent = busyPrev.t; }
    }
    clearTimeout(el.__kmBusyT);
    el.__kmBusyT = setTimeout(busyOff, 15000);
    if (memberCreditCount() >= 1) {
      claimBook(slug, { reader: pi.type === "reader" }).then(function () {
        busyOff();
        try { refreshGates(); renderGateCreditCta(); mountProductCta(); } catch (e) {}
      }, function () {
        busyOff();
        try { renderGateCreditCta(); mountProductCta(); } catch (e) {}
      });
      return;
    }
    busyOff();
    renderGateCreditCta(); mountProductCta();
  }

  function doMemberPageSignup() {
    var lang = modalLang();
    var errEl = document.getElementById("km-mp-signup-err");
    var btn = document.getElementById("km-mp-signup-submit");
    var email = (($("#km-mp-email") || {}).value || "").trim();
    var selLang = normLang((($("#km-mp-lang") || {}).value || lang));
    var ref = getRef();
    var picks = $$("#km-mp-interests-new .km-chip[aria-pressed='true']").map(function (b) { return b.getAttribute("data-km-interest"); });
    var consNews = !!($("#km-mp-news-signup") && $("#km-mp-news-signup").checked);
    var consPriv = !!($("#km-mp-priv-signup") && $("#km-mp-priv-signup").checked);
    function err(msg) { if (errEl) errEl.textContent = msg; }
    err("");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { err(x("need_email", lang)); var em = $("#km-mp-email"); if (em) { em.setAttribute("aria-invalid", "true"); try { em.focus(); } catch (e) {} } return; }
    if (!picks.length) { err(x("need_interests", lang)); return; }
    if (!consNews || !consPriv) {
      err(x("need_consents", lang));
      var wn = $("#km-mp-news-wrap"), wp = $("#km-mp-priv-wrap");
      if (wn) wn.setAttribute("aria-invalid", consNews ? "false" : "true");
      if (wp) wp.setAttribute("aria-invalid", consPriv ? "false" : "true");
      return;
    }
    if (!hasApi()) { err(x("service_pending", lang)); return; }
    if (btn) { btn.disabled = true; btn.textContent = UI(modalLang()).submitting || "…"; }
    var payload = { email: email, lang: selLang, interests: toServerInterests(picks), consent_newsletter: true, consent_privacy: true };
    if (ref) payload.referred_by = ref;
    apiSignupWithRetry(payload).then(function (data) {
      if (btn) { btn.disabled = false; btn.textContent = registrationLabel[lang]; }
      if (data && data.token) { setSession(data.token, data.member); mountNav(); }
      try { if (window.KorenartPin6 && typeof window.KorenartPin6.promptSetPin === "function") window.KorenartPin6.promptSetPin(data.token); } catch (eKP6) {}
      lsDel(K.ref);
      savePicks(email, picks);
      state.memberLang = normLang(selLang);
      openModal("done", { lang: normLang(selLang), slug: "", bookTitle: "", email: email, signupData: data || {} });
      renderMemberPage();
    }).catch(function (e) {
      if (btn) { btn.disabled = false; btn.textContent = registrationLabel[lang]; }
      if (e && (e.code === "TIMEOUT" || e.code === "NETWORK")) { showSignupRetry(errEl, lang, function () { doMemberPageSignup(); }); return; }
      err(errText(e, lang));
      if (e && e.code === "INVALID_EMAIL") { var em2 = $("#km-mp-email"); if (em2) em2.setAttribute("aria-invalid", "true"); }
      if (e && e.code === "CONSENT_REQUIRED") {
        var wn2 = $("#km-mp-news-wrap"), wp2 = $("#km-mp-priv-wrap");
        if (wn2 && !consNews) wn2.setAttribute("aria-invalid", "true");
        if (wp2 && !consPriv) wp2.setAttribute("aria-invalid", "true");
      }
      if (e && e.code === "INVALID_INTERESTS") err(x("need_interests", lang));
    });
  }

  function pinTitle(lang) { return ({ko:'6자리 PIN으로 로그인',en:'Sign in with a 6-digit PIN',ja:'6桁の暗証番号でログイン',zh:'使用 6 位數密碼登入',de:'Mit 6-stelliger PIN anmelden',fr:'Connexion avec un code à 6 chiffres',es:'Iniciar sesión con un PIN de 6 dígitos'})[normLang(lang)]; }
  function doFindSubmit(inline) {
    var lang = modalLang();
    var emailInput = inline ? $("#km-mp-find-email") : $("#km-find-email");
    var errBox = inline ? $("#km-mp-find-err") : $("#km-find-err");
    var email = ((emailInput || {}).value || "").trim();
    function err(msg) { if (errBox) errBox.textContent = msg; }
    err("");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { err(x("need_email", lang)); return; }
    if (!hasApi()) { err(x("service_pending", lang)); return; }
    if (!inline) closeModal();
    if (window.KorenartPin6 && window.KorenartPin6.openPad) window.KorenartPin6.openPad({mode:'login',email:email,lang:lang}); else if (window.KORENART_MASTER_FRAME) window.KORENART_MASTER_FRAME.openAuth('login',{email:email});
  }

  function doCouponApply(inline) {
    var lang = modalLang();
    var ctx = state.modalCtx || {};
    var codeInput = inline ? $("#km-mp-code") : $("#km-coupon-code");
    var errBox = inline ? $("#km-mp-err") : $("#km-coupon-err");
    var code = ((codeInput && codeInput.value) || "").trim().toUpperCase().replace(/\s+/g, "");
    var slug = inline ? (($("#km-mp-book") || {}).value || "")
      : (($("#km-coupon-book") || {}).value || ctx.slug);
    function err(msg) { if (errBox) errBox.textContent = msg; }
    err("");
    if (!code || code.replace(/[^A-Z0-9]/g, "").length < 8) {
      err(x("need_coupon", lang));
      if (codeInput) { codeInput.setAttribute("aria-invalid", "true"); codeInput.focus(); }
      return;
    }
    if (!slug || !couponEligibleHere(lang,slug)) { err(x("coupon_need_book", lang)); return; }
    if (!isLoggedIn()) { openModal("signup", { lang: lang }); return; }
    if (!hasApi()) { err(x("service_pending", lang)); return; }
    var btn = inline ? $("[data-km-act='mp-coupon-apply']") : $("#km-coupon-apply");
    if (btn) { btn.disabled = true; btn.textContent = x("coupon_working", lang); }
    apiPost("redeem_coupon", { token: state.token, coupon_code: code, slug: slug, lang: normLang(lang) }).then(function (data) {
      if (btn) { btn.disabled = false; btn.textContent = x("coupon_apply", lang); }
      if (!confirmedRedeem(data, slug)) { err(errText({ code: "SERVER_ERROR" }, lang)); return; }
      lsDel(K.coupon);
      if (state.token && data.member) setSession(state.token, data.member);
      if (inline) {
        renderMemberPage();
        var done = document.getElementById("km-mp-coupon-done");
        if (done) {
          done.innerHTML = '<p class="km-ok">' + esc(x("coupon_success", lang)) + "</p>" +
            '<a class="km-btn km-btn--green km-btn--block" href="' + esc(data.reader_url || readerPathFor(slug)) + '">' + esc(x("open_book", lang)) + "</a>" +
            '<p class="km-note">' + esc(data.ad_supported === false ? "" : (UI(lang).credit_reader_ad_note || "")) + "</p>";
        }
        toast(x("coupon_success", lang), 4200);
      } else if (typeof ctx.onUnlocked === "function") {
        closeModal();
        ctx.onUnlocked(data);
      } else {
        state.modalCtx = { lang: lang, slug: slug, result: data };
        state.modalView = "couponDone";
        renderModal();
        prepareModalFocus();
      }
    }).catch(function (e) {
      if (btn) { btn.disabled = false; btn.textContent = x("coupon_apply", lang); }
      err(errText(e, lang));
      if (e && (e.code === "INVALID_COUPON" || e.code === "COUPON_USED")) {
        if (codeInput) { codeInput.setAttribute("aria-invalid", "true"); codeInput.focus(); }
      }
    });
  }

  function doRedeem(el) {
    var lang = currentLang();
    var ui = UI(lang);
    var slug = el.getAttribute("data-km-slug") || pathInfo().slug || "";
    if (!slug) return;
    if (!isLoggedIn()) { openModal("signup", ctxFromEl(el)); return; }
    if (!hasApi()) { toast(x("service_pending", lang)); return; }
    var ok = true;
    try { ok = window.confirm(ui.redeem_confirm || ""); } catch (e) { ok = true; }
    if (!ok) return;
    el.disabled = true;
    apiPost("redeem", { token: state.token, slug: slug }).then(function (data) {
      el.disabled = false;
      if (!confirmedRedeem(data, slug)) throw {code:'SERVER_ERROR'};
      if (data && data.member) setSession(state.token, data.member);
      var ctx = state.modalCtx || {};
      var pi = pathInfo();
      if (pi.type === "reader" || typeof ctx.onUnlocked === "function") {
        if (state.modalOpen) closeModal();
        var onU = (pi.type === "reader") ? readerApplied : ctx.onUnlocked;
        onU(data);
      } else if (data && data.reader_url) {
        location.href = data.reader_url;
      }
    }).catch(function (e) {
      el.disabled = false;
      toast(errText(e, lang), 4800);
      if (e && e.code === "ALREADY_UNLOCKED") {
        var url = readerPathFor(slug);
        if (pathInfo().type !== "reader") location.href = url; else readerApplied({ unlocked_slug: slug, ad_supported: true });
      }
      if (e && (e.code === "INVALID_TOKEN" || e.code === "TOKEN_EXPIRED")) { clearSession(); openModal("find", { lang: lang }); }
    });
  }

  function doLogout() {
    var token = state.token;
    if (token && hasApi()) {
      apiPost("logout", { token: token }).then(function () {
        if (state.token || readToken() || accountEpoch!==signedOutEpoch) return;
        if (window.korenPetBubble && window.korenPetBubble.say) window.korenPetBubble.say('logout');
      }).catch(function () {});
    }

    try { if (window.KorenartPin6 && typeof window.KorenartPin6.onLogout === "function") window.KorenartPin6.onLogout(token); } catch (eKP6) {}
    clearSession();
    var signedOutEpoch=accountEpoch;
    state.claimNotice = ""; state.claimErrorText = ""; state.magicError = "";
    if (pathInfo().type === "member") renderMemberPage();
  }

  function navHtml(lang) {
    var ui = UI(lang);

    var badge = "";
    var tot = totalFreeLeft();
    if (tot >= 1) badge = '<span class="km-credit" data-km-credit="1">' + esc(nfmt(x("nav_credit", lang), tot)) + "</span>";
    if (isLoggedIn()) {
      return badge +
        '<a class="km-navbtn km-navbtn--me" href="/store/member/' + (lang === "ko" ? "" : esc(lang) + "/") + '">' + esc(ui.nav_member || "내 회원 정보") + "</a>" +
        '<button type="button" class="km-navbtn km-navbtn--ghost" data-km-act="logout">' + esc(ui.nav_logout || "로그아웃") + "</button>";
    }
    return badge + '<button type="button" class="km-navbtn km-navbtn--ghost" data-km-act="find">✉️ ' + esc(x("email_login", lang)) + "</button>" +
      '<button type="button" class="km-navbtn km-navbtn--signup" data-km-act="signup">' + esc(ui.nav_signup || "📩 이메일 무료 등록") + "</button>";
  }
  function mountNav() {
    var old = document.getElementById("km-nav");
    var host = null;
    var selectors = [".topbar__inner", ".topin", ".topbar", "header.nav .nav-right", ".site-header .wrap", ".site-header", "header.nav", "header.site-header"];
    for (var i = 0; i < selectors.length && !host; i++) {
      var cand = document.querySelector(selectors[i]);
      if (cand && cand.closest && cand.closest(".km-overlay")) continue;
      if (cand) host = cand;
    }

    if (!host) {
      host = document.getElementById("km-nav-host");
      if (!host) {
        host = document.createElement("div");
        host.id = "km-nav-host";
        host.className = "km-nav-host km-nav-bar";
        var hdr0 = document.querySelector("header");
        if (hdr0 && hdr0.parentNode) hdr0.parentNode.insertBefore(host, hdr0.nextSibling);
        else document.body.insertBefore(host, document.body.firstChild);
      }
    }
    if (!host) return;
    if (!old) {
      old = document.createElement("span");
      old.id = "km-nav"; old.className = "km-nav";
    }
    old.innerHTML = navHtml(currentLang());
    if (host.classList) host.classList.add("km-nav-host");
    if (host !== old.parentNode) host.appendChild(old);
  }

  function mountBanner() {
    if (document.getElementById("km-banner")) return;
    var host = document.querySelector("header.topbar") || document.querySelector("header.site-header") || document.querySelector("header");
    var sec = document.createElement("section");
    sec.id = "km-banner"; sec.className = "km-banner";
    sec.innerHTML = '<div class="km-banner__row"></div>';
    if (host && host.parentNode) host.parentNode.insertBefore(sec, host.nextSibling);
    else {
      var main = document.querySelector("main") || document.body;
      main.insertBefore(sec, main.firstChild);
    }
    updateBannerText();
  }
  function updateBannerText() {
    var b = document.getElementById("km-banner");
    if (!b) return;
    var lang = currentLang();
    var row = b.querySelector(".km-banner__row");
    if (!row) { row = document.createElement("div"); row.className = "km-banner__row"; b.appendChild(row); }

    if (pathInfo().type === "main") { b.className = "km-banner"; b.setAttribute("aria-label", ""); b.setAttribute("data-km-banner-mode", "hidden"); b.style.display = "none"; row.innerHTML = ""; return; }
    var tot = totalFreeLeft();
    if (tot >= 1) {
      var ctext = nfmt(cx("credits_banner", lang), tot);
      b.className = "km-banner km-banner--credit";
      b.setAttribute("aria-label", ctext);
      b.setAttribute("data-km-banner-mode", "credit");
      row.innerHTML = '<div class="km-banner__credit" id="km-credit-banner" data-km-credit-banner="1"><span class="km-banner__t"></span><a class="km-banner__pick" href="#catalog">↓</a></div>' + keepCreditsHintHtml(lang);
      row.querySelector(".km-banner__t").textContent = ctext;
      return;
    }
    if (isLoggedIn() || isAdFree()) {
      b.className = "km-banner";
      b.setAttribute("aria-label", "");
      b.setAttribute("data-km-banner-mode", "hidden");
      b.style.display = "none";
      row.innerHTML = "";
      return;
    }

    if (pathInfo().type === "main") {
      b.className = "km-banner";
      b.setAttribute("aria-label", "");
      b.setAttribute("data-km-banner-mode", "hidden");
      b.style.display = "none";
      row.innerHTML = "";
      return;
    }
    b.style.display = "";
    b.className = "km-banner";
    b.setAttribute("aria-label", UI(lang).signup_title || "");
    b.setAttribute("data-km-banner-mode", "signup");
    row.innerHTML = '<button type="button" class="km-banner__in" data-km-act="signup"><span class="km-banner__t"></span><span class="km-banner__go" aria-hidden="true">→</span></button>';
    row.querySelector(".km-banner__t").textContent = bannerFor(lang);
    row.querySelector(".km-banner__in").setAttribute("data-lang", lang);
  }

  var REFW={"ko":{"badge":"친구 초대","title":"무료 이메일 로그인","s1t":"게임의 모든 잠금 해제","s1b":"피클 · 미션 시작","s1n":"미션 링크를 누르고 20초 이상 머문 뒤 이 페이지로 돌아오시면 열람권 5장과 모든 게임 잠금 해제 7일을 드려요. 계정당 한 번 받을 수 있어요.","s2t":"무료 이메일 로그인","btn":"무료 이메일 로그인","s1tG":"게임의 모든 잠금 해제","s1bG":"{partner} · 미션 시작","s1nG":"미션 링크를 누르고 20초 이상 머문 뒤 이 페이지로 돌아오시면 열람권 5장과 모든 게임 잠금 해제 7일을 드려요. 계정당 한 번 받을 수 있어요.","s2tG":"무료 이메일 로그인","btnG":"무료 이메일 로그인","note":"내 링크로 친구가 무료 회원가입을 마칠 때마다 열람권 3장을 드려요. 모든 게임의 잠금 해제 시간이 24시간씩 누적돼요. 초대 인원은 제한이 없어요."},"en":{"badge":"Invite friends","title":"Sign in free with email","s1t":"Unlock all game levels","s1b":"Pickle AI · Start mission","s1n":"Tap the mission link, stay for at least 20 seconds, then come back to this page to get 5 book passes and 7 days of unlocked game levels. Once per account. Available in supported regions (US, Singapore, Hong Kong, Japan).","s2t":"Sign in free with email","btn":"Sign in free with email","s1tG":"Unlock all game levels","s1bG":"{partner} · Start mission","s1nG":"Tap the mission link, stay for at least 20 seconds, then come back to this page to get 5 book passes and 7 days of unlocked game levels. Once per account. Available in supported regions (US, Singapore, Hong Kong, Japan).","s2tG":"Sign in free with email","btnG":"Sign in free with email","note":"For each friend who signs up for free through your link, you get 3 book passes and 24 more hours with all game levels unlocked. Invite as many friends as you like."},"ja":{"badge":"友だちを招待","title":"メールで無料ログイン","s1t":"全ゲームの全難易度を解放","s1b":"ピクル AI · ミッションを始める","s1n":"ミッションのリンクを開いて20秒以上とどまってからこのページに戻ると、閲覧券5枚と全ゲームのロック解除7日分を差し上げます。各アカウント1回限りです。","s2t":"メールで無料ログイン","btn":"メールで無料ログイン","s1tG":"全ゲームの全難易度を解放","s1bG":"{partner} · ミッションを始める","s1nG":"ミッションのリンクを開いて20秒以上とどまってからこのページに戻ると、閲覧券5枚と全ゲームのロック解除7日分を差し上げます。各アカウント1回限りです。","s2tG":"メールで無料ログイン","btnG":"メールで無料ログイン","note":"紹介リンクから友だちが無料登録するたびに、閲覧券が3枚もらえ、全ゲームのすべての難易度を遊べる期間が24時間ずつ延びます。紹介人数に上限はありません。"},"zh":{"badge":"邀請朋友","title":"使用電子郵件免費登入","s1t":"解鎖所有遊戲的全部難度","s1b":"合作夥伴 · 開始任務","s1n":"點開任務連結並停留至少 20 秒後回到此頁面，即可獲得 5 張閱覽券與所有遊戲解鎖 7 天。每個帳號限領一次。","s2t":"使用電子郵件免費登入","btn":"使用電子郵件免費登入","s1tG":"解鎖所有遊戲的全部難度","s1bG":"{partner} · 開始任務","s1nG":"點開任務連結並停留至少 20 秒後回到此頁面，即可獲得 5 張閱覽券與所有遊戲解鎖 7 天。每個帳號限領一次。","s2tG":"使用電子郵件免費登入","btnG":"使用電子郵件免費登入","note":"每有一位朋友透過您的連結免費註冊，您就能獲得 3 張閱覽券，所有遊戲的全部難度解鎖時間再延長 24 小時。邀請人數不限。"},"de":{"badge":"Freunde einladen","title":"Kostenlos per E-Mail anmelden","s1t":"Alle Spielstufen freischalten","s1b":"Partner · Aufgabe starten","s1n":"Öffnen Sie den Missionslink, bleiben Sie mindestens 20 Sekunden und kehren Sie dann auf diese Seite zurück: Sie erhalten 5 Lesepässe und 7 Tage lang freigeschaltete Spielstufen. Einmal pro Konto.","s2t":"Kostenlos per E-Mail anmelden","btn":"Kostenlos per E-Mail anmelden","s1tG":"Alle Spielstufen freischalten","s1bG":"{partner} · Aufgabe starten","s1nG":"Öffnen Sie den Missionslink, bleiben Sie mindestens 20 Sekunden und kehren Sie dann auf diese Seite zurück: Sie erhalten 5 Lesepässe und 7 Tage lang freigeschaltete Spielstufen. Einmal pro Konto.","s2tG":"Kostenlos per E-Mail anmelden","btnG":"Kostenlos per E-Mail anmelden","note":"Für jede kostenlose Registrierung über Ihren Link erhalten Sie 3 Lesepässe. Alle Spielstufen bleiben jeweils 24 Stunden länger freigeschaltet. Sie können beliebig viele Freunde einladen."},"fr":{"badge":"Inviter des amis","title":"Connexion gratuite par e-mail","s1t":"Débloquer tous les niveaux de jeu","s1b":"Partenaire · Lancer la mission","s1n":"Ouvrez le lien de la mission, restez au moins 20 secondes, puis revenez sur cette page pour recevoir 5 pass de lecture et 7 jours de niveaux de jeu débloqués. Une seule fois par compte.","s2t":"Connexion gratuite par e-mail","btn":"Connexion gratuite par e-mail","s1tG":"Débloquer tous les niveaux de jeu","s1bG":"{partner} · Lancer la mission","s1nG":"Ouvrez le lien de la mission, restez au moins 20 secondes, puis revenez sur cette page pour recevoir 5 pass de lecture et 7 jours de niveaux de jeu débloqués. Une seule fois par compte.","s2tG":"Connexion gratuite par e-mail","btnG":"Connexion gratuite par e-mail","note":"Chaque ami qui s’inscrit gratuitement via votre lien vous rapporte 3 pass de lecture et prolonge de 24 heures l’accès à tous les niveaux de tous les jeux. Invitez autant d’amis que vous le souhaitez."},"es":{"badge":"Invita a tus amigos","title":"Inicia sesión gratis con tu correo","s1t":"Desbloquea todos los niveles de juego","s1b":"Colaborador · Empezar misión","s1n":"Abre el enlace de la misión, quédate al menos 20 segundos y vuelve a esta página para recibir 5 pases de lectura y 7 días con todos los niveles de juego desbloqueados. Una vez por cuenta.","s2t":"Inicia sesión gratis con tu correo","btn":"Inicia sesión gratis con tu correo","s1tG":"Desbloquea todos los niveles de juego","s1bG":"{partner} · Empezar misión","s1nG":"Abre el enlace de la misión, quédate al menos 20 segundos y vuelve a esta página para recibir 5 pases de lectura y 7 días con todos los niveles de juego desbloqueados. Una vez por cuenta.","s2tG":"Inicia sesión gratis con tu correo","btnG":"Inicia sesión gratis con tu correo","note":"Por cada amigo que se registre gratis con tu enlace, recibes 3 pases de lectura y 24 horas más de acceso a todos los niveles de todos los juegos. Puedes invitar a tantos amigos como quieras."}};


















































  function globalAiOffer(lang) {

    try {
      var o = offerPick(lang, false);
      if (o && o.url) return o;
    } catch (e) {}
    try {
      var legacy = window.MONETIZE && window.MONETIZE.globalAI && window.MONETIZE.globalAI.offer && window.MONETIZE.globalAI.offer[lang];
      if (legacy && legacy.url) return legacy;
    } catch (e2) {}
    return null;
  }
  function refWelcomeFormHtml(lang, btnLabel) {
    return '<form class="kmhf km-refwelcome__form" id="km-refwelcome-form" novalidate>' +
        '<div class="kmhf__row">' +
          '<input class="kmhf__input" type="email" name="email" inputmode="email" autocomplete="email" placeholder="' + esc(UI(lang).email_placeholder || "you@example.com") + '" aria-label="' + esc(UI(lang).email_label || "Email") + '">' +
          '<button type="submit" class="kmhf__btn">' + esc(btnLabel) + "</button>" +
        "</div>" +
        '<p class="kmhf__msg" data-km-msg="1" role="alert" aria-live="polite"></p>' +
      "</form>";
  }
  function refWelcomeInnerHtml(lang) {
    lang = normLang(lang);
    var R = REFW[lang] || REFW.en;
    var steps = "";
    if (/^(ko|en|ja)$/.test(lang)) {
      var purl = "https://pickle.com/i/QB4RWFP2K5KR";
      try { purl = (window.MONETIZE && window.MONETIZE.pickle && window.MONETIZE.pickle.url) || purl; } catch (e) {}
      steps += '<div class="km-refwelcome__step km-refwelcome__step--ai">' +
        '<p class="km-refwelcome__st">' + R.s1t + "</p>" +
        '<a class="km-refwelcome__ai" href="' + esc(purl) + '" target="_blank" rel="noopener sponsored" data-mz-pickle-link="1">' + esc(R.s1b) + "</a>" +
        '<p class="km-refwelcome__sn">' + esc(R.s1n) + "</p></div>";
      steps += '<div class="km-refwelcome__step km-refwelcome__step--mail">' +
        '<p class="km-refwelcome__st">' + R.s2t + "</p>" + refWelcomeFormHtml(lang, R.btn) + "</div>";
    } else {
      var g = globalAiOffer(lang);
      if (g) {
        var pn = String(g.partner || g.name || "AI");
        steps += '<div class="km-refwelcome__step km-refwelcome__step--ai">' +
          '<p class="km-refwelcome__st">' + R.s1tG.replace("{partner}", esc(pn)) + "</p>" +
          '<a class="km-refwelcome__ai" href="' + esc(g.url) + '" target="_blank" rel="noopener sponsored" data-mz-pickle-link="1">' + esc(R.s1bG.replace("{partner}", pn)) + "</a>" +
          '<p class="km-refwelcome__sn">' + esc(R.s1nG.replace("{partner}", pn)) + "</p></div>";
        steps += '<div class="km-refwelcome__step km-refwelcome__step--mail">' +
          '<p class="km-refwelcome__st">' + R.s2tG + "</p>" + refWelcomeFormHtml(lang, R.btnG) + "</div>";
      } else {
        steps += '<div class="km-refwelcome__step km-refwelcome__step--mail">' +
          '<p class="km-refwelcome__st">' + R.s1t + "</p>" + refWelcomeFormHtml(lang, R.btn) + "</div>";
        steps += '<div class="km-refwelcome__step km-refwelcome__step--share"><p class="km-refwelcome__st">' + R.note + "</p></div>";
      }
    }
    return '<div class="km-refwelcome__in">' +
      '<p class="km-refwelcome__badge">' + esc(R.badge) + "</p>" +
      '<p class="km-refwelcome__title" id="km-refwelcome-title">' + R.title + "</p>" +
      '<div class="km-refwelcome__steps">' + steps + "</div>" +
      '<p class="kmhf__note">' + esc(R.note) + ' · <button type="button" data-km-act="privacy">' + esc(x("privacy_link", lang)) + "</button></p>" +
      "</div>";
  }

  function mountRefWelcome() {
    var pi = pathInfo();
    if (pi.type !== "main") return;
    if (isLoggedIn()) { removeRefWelcome(); return; }
    var ref = getRef();
    if (!ref) return;
    if (document.getElementById("km-refwelcome")) return;
    var lang = currentLang();
    var main = document.querySelector("main") || document.body;
    var sec = document.createElement("section");
    sec.id = "km-refwelcome"; sec.className = "km-refwelcome";
    sec.setAttribute("data-km-ref-form", "1");
    sec.setAttribute("data-km-ref-lang", lang);
    sec.setAttribute("aria-label", (REFW[normLang(lang)] || REFW.en).title);
    sec.innerHTML = refWelcomeInnerHtml(lang);
    main.insertBefore(sec, main.firstChild);
  }
  function removeRefWelcome() {
    var el = document.getElementById("km-refwelcome");
    if (el && el.parentNode) el.parentNode.removeChild(el);
  }

  function parseProductLd() {
    var out = {};
    $$('script[type="application/ld+json"]').forEach(function (s) {
      try {
        var d = JSON.parse(s.textContent || "{}");
        if (!d) return;
        var offs = d.offers;
        if (offs) {
          var arr = Array.isArray(offs) ? offs : [offs];
          arr.forEach(function (o) {
            if (o && o.price != null && out.price == null) {
              out.price = Number(o.price);
              out.cur = o.priceCurrency || "";
            }
          });
        }
      } catch (e) {}
    });
    return out;
  }
  function bookFlags(slug, lang) {
    if (OPEN_READER_TXT[lang] && document.querySelector('[data-pdp-hero][data-pdp-read-free="1"]')) {
      return { free: true, redeemable: false, openReader: true };
    }
    var free = (D.books.free[lang] || []).indexOf(slug) >= 0;
    var red = (D.books.redeem[lang] || []).some(function (x) { return x.s === slug; });
    var known = free || red;
    if (!known) {

      var rs = readerSlugFor(slug);
      var hasReader = !!document.querySelector('a[href*="/read/' + slug + '/"]') || (!!rs && rs !== slug && !!document.querySelector('a[href*="/read/' + rs + '/"]'));
      var ld = parseProductLd();
      if (ld.price === 0) free = true;
      if (!free && hasReader) red = true;
    }
    return { free: free, redeemable: red && !free };
  }

  var UXM_TXT = {
    ko: { title: "🎁 무료 열람권 받는 방법",
          l1: "미션 링크를 누르고 20초 이상 머문 뒤 이 페이지로 돌아오시면 열람권 5장과 모든 게임 잠금 해제 7일을 드려요. 계정당 한 번 받을 수 있어요. 내 링크로 친구가 무료 회원가입을 마칠 때마다 열람권 3장을 드려요. 모든 게임의 잠금 해제 시간이 24시간씩 누적돼요. 초대 인원은 제한이 없어요.",
          l2: "② 보상 대상 도서를 읽고 열람권을 받아 보세요.",
          l3: "③ 다 귀찮고 광고 없이 보려면 → 월 ₩2,900 구독",
          share: "공유하기", aria: "무료 열람권 받는 방법" },
    en: { title: "🎁 How to earn reading passes",
          l1: "Tap the mission link, stay for at least 20 seconds, then come back to this page to get 5 book passes and 7 days of unlocked game levels. Once per account. Available in supported regions (US, Singapore, Hong Kong, Japan). For each friend who signs up for free through your link, you get 3 book passes and 24 more hours with all game levels unlocked. Invite as many friends as you like.",
          l2: "② Read eligible books to earn a reading pass.",
          l3: "③ Prefer it simple, no ads → $2.20 a month",
          share: "Share", aria: "How to earn reading passes" },
    ja: { title: "🎁 無料閲覧券の受け取り方",
          l1: "ミッションのリンクを開いて20秒以上とどまってからこのページに戻ると、閲覧券5枚と全ゲームのロック解除7日分を差し上げます。各アカウント1回限りです。 紹介リンクから友だちが無料登録するたびに、閲覧券が3枚もらえ、全ゲームのすべての難易度を遊べる期間が24時間ずつ延びます。紹介人数に上限はありません。",
          l2: "② 対象の本を読んで閲覧券を受け取りましょう。",
          l3: "③ 広告なしですっきり読みたい方は月額 ¥360 プラン",
          share: "シェアする", aria: "無料閲覧券の受け取り方" },
    zh: { title: "🎁 如何獲得免費閱覽券",
          l1: "點開任務連結並停留至少 20 秒後回到此頁面，即可獲得 5 張閱覽券與所有遊戲解鎖 7 天。每個帳號限領一次。 每有一位朋友透過您的連結免費註冊，您就能獲得 3 張閱覽券，所有遊戲的全部難度解鎖時間再延長 24 小時。邀請人數不限。",
          l2: "② 閱讀指定書籍即可獲得閱覽券。",
          l3: "③ 想更輕鬆無廣告 → 每月 NT$80 訂閱",
          share: "分享", aria: "如何獲得免費閱覽券" },
    de: { title: "🎁 So erhalten Sie kostenlose Lesepässe",
          l1: "Öffnen Sie den Missionslink, bleiben Sie mindestens 20 Sekunden und kehren Sie dann auf diese Seite zurück: Sie erhalten 5 Lesepässe und 7 Tage lang freigeschaltete Spielstufen. Einmal pro Konto. Für jede kostenlose Registrierung über Ihren Link erhalten Sie 3 Lesepässe. Alle Spielstufen bleiben jeweils 24 Stunden länger freigeschaltet. Sie können beliebig viele Freunde einladen.",
          l2: "② Lesen Sie teilnehmende Bücher, um einen Lesepass zu erhalten.",
          l3: "③ Einfach ohne Werbung → 2,10 € im Monat",
          share: "Teilen", aria: "So erhalten Sie kostenlose Lesepässe" },
    fr: { title: "🎁 Comment obtenir des pass de lecture gratuits",
          l1: "Ouvrez le lien de la mission, restez au moins 20 secondes, puis revenez sur cette page pour recevoir 5 pass de lecture et 7 jours de niveaux de jeu débloqués. Une seule fois par compte. Chaque ami qui s’inscrit gratuitement via votre lien vous rapporte 3 pass de lecture et prolonge de 24 heures l’accès à tous les niveaux de tous les jeux. Invitez autant d’amis que vous le souhaitez.",
          l2: "② Lisez des livres éligibles pour recevoir un pass de lecture.",
          l3: "③ Plus simple, sans pub → 2,10 € par mois",
          share: "Partager", aria: "Comment obtenir des pass de lecture gratuits" },
    es: { title: "🎁 Cómo conseguir pases de lectura gratis",
          l1: "Abre el enlace de la misión, quédate al menos 20 segundos y vuelve a esta página para recibir 5 pases de lectura y 7 días con todos los niveles de juego desbloqueados. Una vez por cuenta. Por cada amigo que se registre gratis con tu enlace, recibes 3 pases de lectura y 24 horas más de acceso a todos los niveles de todos los juegos. Puedes invitar a tantos amigos como quieras.",
          l2: "② Lee libros que participen en la promoción para conseguir un pase de lectura.",
          l3: "③ Sin complicaciones y sin anuncios → 2,10 € al mes",
          share: "Compartir", aria: "Cómo conseguir pases de lectura gratis" }
  };
  function mountProductHub() {
    var pi = pathInfo();
    if (pi.type !== "product") return;
    if (document.getElementById("km-uxhub")) return;
    var body = document.querySelector(".pdone__body");
    if (!body) return;
    var lang = currentLang();
    var m = state.member || {}, reader = readerSlugFor(pi.slug);
    if (isAdFree() || isLocalUnlocked(reader) || isLocalUnlocked(pi.slug) ||
        [m.owned_slugs, m.unlocked_slugs].some(function (items) {
          return Array.isArray(items) && (items.indexOf(pi.slug) >= 0 || items.indexOf(reader) >= 0);
        })) return;
    var words = {
      ko:['읽던 책과 보유 열람권을 내 계정에서 확인하세요.','이메일로 무료 등록','이 책이 떠오르는 친구에게 초대 링크를 보내 보세요.','친구 초대'],
      en:['Keep your books and reading passes in one account.','Sign up free by email','Know someone who would enjoy this book?','Invite a friend'],
      ja:['読んでいる本と閲覧チケットをまとめて管理できます。','メールで無料登録','この本を好きそうな方に招待リンクを送れます。','友達を招待'],
      zh:['登入帳戶，隨時查看閱讀中的書籍和閱讀券。','用電子郵件免費註冊','把邀請連結傳給可能喜歡這本書的朋友。','邀請朋友'],
      de:['Ihre Bücher und Lesepässe an einem Ort.','Kostenlos per E-Mail anmelden','Kennen Sie jemanden, dem dieses Buch gefallen würde?','Freunde einladen'],
      fr:['Retrouvez vos livres et vos pass de lecture dans votre compte.','Inscription gratuite par e-mail','Ce livre plairait à un proche ?','Inviter un proche'],
      es:['Consulta tus libros y pases de lectura en tu cuenta.','Registro gratuito por correo','¿Conoces a alguien a quien le gustaría este libro?','Invitar a un amigo']
    }[lang];
    if (!words) return;
    var sec = document.createElement('section');
    sec.id='km-uxhub'; sec.className='km-uxhub km-step';
    if (!missionEmailDone()) {
      sec.dataset.step='email';
      sec.innerHTML='<p>'+esc(words[0])+'</p><button type="button" data-km-act="signup" data-km-lang="'+esc(lang)+'" data-km-slug="'+esc(pi.slug)+'">'+esc(words[1])+'</button>';
    } else if (!missionAiDone() && aiMissionCfg(lang) && !document.getElementById('km-ai-mission')) {
      sec.dataset.step='ai';
      sec.innerHTML=aiMissionCardHtml(lang);
    } else if (m.referral_link && !missionShareDone() && !document.getElementById('km-share-end')) {
      sec.dataset.step='invite';
      sec.innerHTML='<p>'+esc(words[2])+'</p><button type="button" data-km-act="shset" data-km-kind="share" data-km-lang="'+esc(lang)+'" data-km-url="'+esc(m.referral_link)+'" data-km-text="'+esc(m.referral_share_text || '')+'">'+esc(words[3])+'</button>';
    } else return;
    var anchorEl = body.querySelector(".pd__buynote");
    if (anchorEl && anchorEl.parentNode) anchorEl.parentNode.insertBefore(sec, anchorEl.nextSibling);
    else {
      var firstSec = body.querySelector(".section");
      if (firstSec && firstSec.parentNode) firstSec.parentNode.insertBefore(sec, firstSec);
      else body.appendChild(sec);
    }

    try {
      var se = document.getElementById("km-share-end");
      if (se && sec.parentNode) sec.parentNode.insertBefore(se, sec.nextSibling);
      var pks = document.querySelectorAll('[data-mz-pickle-top="1"]');
      for (var pki = 0; pki < pks.length; pki++) { if (pks[pki].parentNode) pks[pki].parentNode.removeChild(pks[pki]); }
    } catch (e) {}
  }

  function mountProduct() {
    if (document.getElementById("km-pd")) return;
    var pi = pathInfo();
    var fl = bookFlags(pi.slug, pi.lang);
    if (!fl.redeemable) return;
    var body = document.querySelector(".pdone__body");
    if (!body) return;
    var box = document.createElement("section");
    box.id = "km-pd"; box.className = "km-pd";
    var firstSec = body.querySelector(".section");
    if (firstSec && firstSec.parentNode) firstSec.parentNode.insertBefore(box, firstSec);
    else body.appendChild(box);
    renderProductBox();
  }
  function renderProductBox() {
    var box = document.getElementById("km-pd");
    if (!box) return;
    var pi = pathInfo();
    var lang = currentLang();
    var ui = UI(lang);

    if (!isLoggedIn() && document.querySelector("[data-pdp-hero]")) { box.style.display = "none"; box.innerHTML = ""; return; }
    box.style.display = "";
    if (coveredProduct(pi)) {
      box.innerHTML = '<div class="km-pd__btns"><a class="km-btn km-btn--green" href="' + esc(readerPathFor(pi.slug)) + '">열람권을 쓰지 않고 바로 읽기</a></div>';
      return;
    }
    if ((isLoggedIn() && state.member && state.member.unlocked_slugs && state.member.unlocked_slugs.indexOf(pi.slug) >= 0) || isLocalUnlocked(pi.slug)) {
      var m0 = state.member || {};
      box.innerHTML = '<h2 class="km-pd__h">✅ ' + esc(ui.unlocked_badge || "") + "</h2>" +
        '<p class="km-pd__line">' + esc(ui.reader_unlocked || "") + "</p>" +
        '<div class="km-pd__btns"><a class="km-btn km-btn--green km-btn--claim" href="' + esc(readerPathFor(pi.slug)) + '">' + esc(x("open_book", lang)) + "</a></div>" +
        (isLoggedIn() && !document.getElementById("km-share-end") ? refHeadlineHtml(lang) + viralShareHtml(lang, m0.referral_link, m0.referral_share_text || String(ui.share_text || "").replace("{link}", m0.referral_link || ""), { compact: true }) : "");
      return;
    }
    var h = "";
    if (isLoggedIn()) {
      var credits = totalFreeLeft();
      var mlink = state.member.referral_link || "";
      var mtext = state.member.referral_share_text || String(ui.share_text || "").replace("{link}", mlink);
      if (credits >= 1) {

        h += '<h2 class="km-pd__h">' + esc(nfmt(cx("credits_banner", lang), credits)) + "</h2>";
        h += '<div class="km-pd__btns"><button type="button" class="km-btn km-btn--green km-btn--claim km-claim-big" id="km-claim-book" data-km-act="claim-book" data-km-slug="' + esc(pi.slug) + '">' + esc(nfmt(cx("claim_book_btn", lang), credits)) + "</button></div>";
        h += '<p class="km-pd__line"><a class="km-btn km-btn--ghost km-btn--sm" href="/store/' + esc(lang) + '/">' + esc(cx("member_go_store", lang)) + "</a></p>";
      } else if (totalFreeLeft() >= 1) {
        h += '<h2 class="km-pd__h">' + esc(nfmt(CREDIT_CTA[lang] || CREDIT_CTA.ko, totalFreeLeft())) + "</h2>";
      } else {
        h += '<h2 class="km-pd__h">' + esc(ui.reader_member_cta || ui.signup_cta || "") + "</h2>";
        h += '<p class="km-pd__state">' + esc(cx("no_credits_hint2", lang)) + "</p>";
      }
      if (!document.getElementById("km-share-end")) h += refHeadlineHtml(lang) + viralShareHtml(lang, mlink, mtext);
    } else {
      h += '<h2 class="km-pd__h">' + esc(ui.reader_member_cta || ui.signup_cta || "") + "</h2>" +
        '<p class="km-pd__tg">' + esc(bannerFor(lang)) + "</p>";
      h += '<div class="km-pd__btns">' +
        '<button type="button" class="km-btn km-btn--green" data-km-act="signup" data-km-slug="' + esc(pi.slug) + '">' + esc(T(lang).signup_cta || ui.signup_cta || "") + "</button>" +
        '<button type="button" class="km-btn km-btn--ghost" data-km-act="find">' + esc(ui.reader_find || "") + "</button></div>";
      h += keepCreditsHintHtml(lang);

      if (!document.getElementById("km-share-end")) { h += refHeadlineHtml(lang); h += guestInviteShareHtml(lang); }
    }
    h += '<p class="km-note">' + esc(balanceInfo[lang]) + "</p>";
    box.innerHTML = h;
  }

  function renderGate(el) {
    if (!el) return;
    var slug = el.getAttribute("data-km-slug") || "";
    var lang = normalizeGateLang(htmlLang());
    var ui = UI(lang);
    var h = '<div class="km-gate">';
    if (isLoggedIn()) {
      var unlocked = (state.member.unlocked_slugs || []).indexOf(slug) >= 0 || (state.access && state.access.unlocked === true && state.readerSlug === slug);
      var credits = totalFreeLeft();
      if (unlocked) {
        h += '<button type="button" class="km-btn km-btn--green" data-km-act="gate-reader" data-km-slug="' + esc(slug) + '">✅ ' + esc(ui.reader_unlocked || ui.unlocked_badge || "") + "</button>";
      } else if (credits >= 1) {

        h += '<p class="km-gate__hint km-gate__ready">' + esc(nfmt(cx("credits_banner", lang), credits)) + "</p>";
        h += '<button type="button" class="km-btn km-btn--green km-gate__claim km-claim-big" id="km-gate-claim" data-km-act="claim-book" data-km-slug="' + esc(slug) + '">' + esc(nfmt(cx("claim_book_btn", lang), credits)) + "</button>";
      } else if (pickleBonusLeft() >= 1) {

        h += '<p class="km-gate__hint km-gate__ready">' + esc(nfmt(CREDIT_CTA[lang] || CREDIT_CTA.ko, totalFreeLeft())) + "</p>";
      } else {
        h += '<p class="km-gate__hint">' + esc(cx("no_credits_hint2", lang)) + "</p>";
      }
    } else {

      h += '<button type="button" class="km-link" data-km-act="find">' + esc(ui.reader_find || "") + "</button>";
    }
    h += '<p class="km-gate__note">' + esc(balanceInfo[lang]) + "</p></div>";
    el.innerHTML = h;

    var invShare = document.getElementById("mz-gate-invite-share");
    var guestHint = document.getElementById("mz-gate-invite-guest");
    var mm = state.member || {};
    if (isLoggedIn() && mm.referral_link) {
      var stx = mm.referral_share_text || String(ui.share_text || "").replace("{link}", mm.referral_link);
      var icode = mm.referral_code || (String(mm.referral_link).match(/[?&]ref=([^&#]+)/) || [])[1] || "";
      if (invShare) invShare.innerHTML = refHeadlineHtml(lang) + gateInviteShareHtml(lang, icode, mm.referral_link, stx);
      if (guestHint) guestHint.style.display = "none";
    } else {

      if (invShare) invShare.innerHTML = keepCreditsHintHtml(lang) + refHeadlineHtml(lang) + guestInviteShareHtml(lang);
      if (guestHint) guestHint.style.display = "none";
    }
    renderGateCreditCta();
  }
  function normalizeGateLang(l) {
    l = String(l || "").toLowerCase().replace(/_/g, "-");
    if (l.indexOf("zh") === 0) return "zh";
    if (l.indexOf("ja") === 0) return "ja";
    if (l.indexOf("en") === 0) return "en";
    if (l === "de" || l.indexOf("de-") === 0) return "de";
    if (l === "fr" || l.indexOf("fr-") === 0) return "fr";
    if (l === "es" || l.indexOf("es-") === 0) return "es";
    return "ko";
  }
  function mountGate(el, opts) {
    if (!el) return;
    opts = opts || {};
    el.setAttribute("data-km-gate", "1");
    if (opts.slug) el.setAttribute("data-km-slug", opts.slug);
    renderGate(el);
    decorateInlineGates();
  }
  function refreshGates() {
    $$("[data-km-gate]").forEach(function (el) { renderGate(el); });
    decorateInlineGates();
    renderGateCreditCta();
    mountProductCta();
  }

  function refreshInlineGates() {
    $$(".mz-gate-inline").forEach(function (box) {
      box.removeAttribute("data-km-deco");
      $$(".km-claim-inline, .km-inline-share", box).forEach(function (n) { if (n.parentNode) n.parentNode.removeChild(n); });
    });
    decorateInlineGates();
  }
  function decorateInlineGates() {
    var pi = pathInfo();
    var slug = pi.slug || state.readerSlug || "";
    var lang = normalizeGateLang(htmlLang());
    $$(".mz-gate-inline").forEach(function (box) {
      if (box.getAttribute("data-km-deco") === "1") return;
      box.setAttribute("data-km-deco", "1");
      if (isLoggedIn() && state.member) {
      var credits = totalFreeLeft();
        if (credits >= 1 && slug) {
          var btn = document.createElement("button");
          btn.type = "button";
          btn.className = "km-btn km-btn--green km-btn--block km-claim-inline";
          btn.setAttribute("data-km-act", "claim-book");
          btn.setAttribute("data-km-slug", slug);
          btn.textContent = nfmt(cx("claim_book_btn", lang), credits);
          box.insertBefore(btn, box.firstChild);
        }

        if (state.member.referral_link && !document.getElementById("km-share-end")) {
          var wrap = document.createElement("div");
          wrap.className = "km-inline-share";
          wrap.innerHTML = refHeadlineHtml(lang) + viralShareHtml(lang, state.member.referral_link, state.member.referral_share_text || String(UI(lang).share_text || "").replace("{link}", state.member.referral_link), { compact: true });
          box.appendChild(wrap);
        }
      } else if (!document.getElementById("km-share-end")) {
        var gw = document.createElement("div");
        gw.className = "km-inline-share";
        gw.innerHTML = keepCreditsHintHtml(lang) + refHeadlineHtml(lang) + guestInviteShareHtml(lang);
        box.appendChild(gw);
      }
    });
    $$("#mz-gate-invite-coupon").forEach(function (b) { b.style.display = "none"; });
  }

  function isPaidUnlockedReader() {
    try {
      if (window.__kmReaderUnlocked === true && window.__kmReaderAdSupported === false) return true;
      var gc = window.KorenartGate && typeof window.KorenartGate.context === "function" ? window.KorenartGate.context() : null;
      if (!gc || gc.page !== "read" || !gc.slug) return false;
      var unlocked = !!(window.KorenartGate && window.KorenartGate.isUnlocked && window.KorenartGate.isUnlocked());
      return unlocked && !gc.free;
    } catch (e) { return false; }
  }
  function mountReaderShare(pi) {

    var all = $$("#km-share-end, .km-share-end");
    var old = all.length ? all[0] : null;
    for (var di = 1; di < all.length; di++) { if (all[di].parentNode) all[di].parentNode.removeChild(all[di]); }
    if (pi && pi.type === "member") { if (old && old.parentNode) old.parentNode.removeChild(old); return; }

    if (pi && pi.type === "main") { if (old && old.parentNode) old.parentNode.removeChild(old); return; }
    if (isPaidUnlockedReader()) { if (old && old.parentNode) old.parentNode.removeChild(old); return; }
    var lang = normalizeGateLang(htmlLang());
    var html = '<h3 class="km-share-end__t" data-km-ref-headline="1">' + esc(cx("free_reader_share_title", lang)) + "</h3>" + keepCreditsHintHtml(lang) + referralBlockHtml(lang);
    if (old) { old.innerHTML = html; old.setAttribute("aria-label", cx("free_reader_share_title", lang)); return; }
    var host = document.querySelector("main") || document.querySelector(".wrap") || document.body;
    var sec = document.createElement("section");
    sec.id = "km-share-end"; sec.className = "km-share-end";
    sec.setAttribute("aria-label", cx("free_reader_share_title", lang));
    sec.innerHTML = html;

    var topSlot = (pi && pi.type === "main") ? document.querySelector(".ux-topsearch") : null;
    if (topSlot && topSlot.parentNode) topSlot.parentNode.insertBefore(sec, topSlot);
    else host.appendChild(sec);
  }
  function patchGateDom() {
    var gm = document.getElementById("mz-gate-member");
    if (!gm) return;
    var pi = pathInfo();
    var slug = pi.slug || state.readerSlug || "";
    if (!gm.getAttribute("data-km-slug") && slug) gm.setAttribute("data-km-slug", slug);
    if (gm.getAttribute("data-km-gate") !== "1" || !gm.firstChild) {
      gm.setAttribute("data-km-gate", "1");
      if (slug) gm.setAttribute("data-km-slug", slug);
      renderGate(gm);
    }
  }

  function readerApplied(data) {
    var lang = normalizeGateLang(htmlLang());
    var ui = UI(lang);
    window.__kmReaderUnlocked = true;
    var ad = !(data && data.ad_supported === false);
    window.__kmReaderAdSupported = ad;
    state.access = Object.assign({}, state.access || {}, { unlocked: true, ad_supported: ad, unlocked_slug: data && data.unlocked_slug });
    if (window.KorenartGate && typeof window.KorenartGate.unlock === "function") {
      try { window.KorenartGate.unlock(ad); } catch (e) {}
    }
    var msg = (data && (data.unlocked_slug || data.title || data.slug)) ? (data.title ? "🎉 " + data.title : x("coupon_success", lang)) : (ui.reader_unlocked || "");
    if (ad && ui.credit_reader_ad_note) msg += " " + ui.credit_reader_ad_note;
    if (data && data.redeemed && window.KP_DONE_TXT) vaultBubble(window.KP_DONE_TXT[lang].bubble);
    else toast(msg, 6000);
    refreshGates();
    refreshInlineGates();
    mountReaderShare(pathInfo());
  }

  function bootReader(pi) {
    try{window.korenPet&&window.korenPet.react('read_start');}catch(e){}
    state.readerSlug = pi.slug;
    var lang = normalizeGateLang(htmlLang());
    if (isFreeReaderSlug(pi.slug)) {

      decorateInlineGates();
      mountReaderShare(pi);
      return;
    }
    patchGateDom();
    mountReaderShare(pi);
    if (!hasApi()) { decorateInlineGates(); return; }
    var params = { slug: pi.slug, lang: htmlLang() };
    if (state.token) params.token = state.token;
    var requestEpoch = accountEpoch;
    apiJsonp("access", params).then(function (data) {
      if (requestEpoch !== accountEpoch || (params.token || '') !== readToken()) return;
      state.access = data;
      window.__kmReaderAccess = data;
      if (data && data.unlocked === true) {
        window.__kmReaderUnlocked = true;
        window.__kmReaderAdSupported = data.ad_supported !== false;
        try {
          if (window.KorenartGate && typeof window.KorenartGate.unlock === "function") {
            window.KorenartGate.unlock(data.ad_supported !== false);
          }
        } catch (e) {}
        refreshGates();
        try { mountReaderShare(pi); fillReferralBlocks(); } catch (e) {}
      } else if (data && (data.reason === "invalid_token" || data.reason === "token_expired")) {
        clearSession();
        refreshGates();
      }
    }).catch(function () {});
  }

  function bookSelectHtml(blang, lang, id) {
    var list = couponBooks(lang, "");
    list.sort(function (a, b) { return String(a.t).localeCompare(String(b.t)); });
    var opts = list.map(function (b) { return '<option value="' + esc(b.s) + '">' + esc(b.t) + "</option>"; }).join("");
    return '<select id="' + id + '" class="km-select">' + opts + "</select>";
  }
  function viewFindInline(lang) {
    var ui = UI(lang);
    return '<div class="km-findbox__body">' +
      '<h2 class="km-title" style="font-size:18px">' + esc(pinTitle(lang)) + "</h2>" +
      '<label class="km-label" for="km-mp-find-email">' + esc(ui.magic_email_label || "") + "</label>" +
      '<input id="km-mp-find-email" class="km-input" type="email" autocomplete="email" inputmode="email" placeholder="' + esc(ui.email_placeholder || "you@example.com") + '">' +
      '<p class="km-err" id="km-mp-find-err" role="alert"></p>' +
      '<button type="button" class="km-btn km-btn--green km-btn--block" id="km-mp-find-submit" data-km-act="find-submit-inline">' + esc(pinTitle(lang)) + "</button>" +
      '<div id="km-mp-find-done"></div>' +
      "</div>";
  }

  var MYBOOKS_L = {
    ko: { title: "📚 내 소장 도서", sub: "광고 없이 열람 · 최신판 PDF/EPUB 다운로드", note: "법률·세법·출제기준·학제가 개정되면 최신판으로 자동 무료 업데이트됩니다.", empty: "아직 단권으로 구매한 책이 없어요. 책 상세 페이지에서 [이 책만 구매하기]로 구매하면 이곳에 보관됩니다.", read: "광고 없이 바로 읽기 →", pdf: "⬇️ PDF 다운로드", epub: "⬇️ EPUB 다운로드", notready: "최신판 PDF·EPUB 파일은 준비 중입니다 — 웹 리더에서 최신판을 바로 읽을 수 있어요.", loading: "내 소장 도서를 불러오는 중…" },
    en: { title: "📚 My Library", sub: "Lifetime ad-free reading · latest-edition PDF/EPUB downloads", note: "Whenever laws, tax rules, exam standards or curricula change, your book updates to the latest edition for free.", empty: "You haven't bought a single book yet. Buy one with [Buy just this book] on any book page and it stays here.", read: "Read now, ad-free →", pdf: "⬇️ Download PDF", epub: "⬇️ Download EPUB", notready: "The latest PDF/EPUB file is being prepared — you can read the latest edition right away in the web reader.", loading: "Loading your library…" },
    ja: { title: "📚 購入済みの本棚", sub: "永久に広告なしで閲覧・最新版 PDF/EPUB ダウンロード", note: "法改正・税制・試験範囲・学制の改定時は最新版へ自動で無料更新されます。", empty: "まだ単冊購入した本はありません。書籍ページの［この本だけ購入する］で購入すると、ここに永久に保存されます。", read: "広告なしですぐ読む →", pdf: "⬇️ PDF ダウンロード", epub: "⬇️ EPUB ダウンロード", notready: "最新版の PDF・EPUB ファイルは準備中です — ウェブリーダーで最新版をすぐに読めます。", loading: "購入済みの本棚を読み込み中…" },
    zh: { title: "📚 我的書庫", sub: "永久免廣告閱讀・最新版 PDF/EPUB 下載", note: "法規・稅制・考綱・學制更新時，會自動免費更新為最新版。", empty: "還沒有單冊購買的書。在書籍頁面點［只購買這一本］後，就會保存在這裡。", read: "免廣告立即閱讀 →", pdf: "⬇️ PDF 下載", epub: "⬇️ EPUB 下載", notready: "最新版 PDF・EPUB 檔案準備中 — 可先在網頁閱讀器立即閱讀最新版。", loading: "正在載入我的書庫…" },
    de: { title: "📚 Meine Bibliothek", sub: "Werbefrei lesen · neueste PDF/EPUB-Ausgaben herunterladen", note: "Bei Änderungen von Gesetzen, Steuern, Prüfungsinhalten oder Lehrplänen wird Ihr Buch automatisch kostenlos aktualisiert.", empty: "Sie haben noch kein Einzelbuch gekauft. Kaufen Sie eines über [Nur dieses Buch kaufen] – es bleibt hier.", read: "Jetzt werbefrei lesen →", pdf: "⬇️ PDF herunterladen", epub: "⬇️ EPUB herunterladen", notready: "Die neueste PDF/EPUB-Datei wird vorbereitet – lesen Sie die neueste Ausgabe sofort im Web-Reader.", loading: "Bibliothek wird geladen…" },
    fr: { title: "📚 Ma bibliothèque", sub: "Lecture sans publicité · téléchargement des dernières éditions PDF/EPUB", note: "À chaque réforme des lois, de la fiscalité, des examens ou des programmes, votre livre passe gratuitement à la dernière édition.", empty: "Vous n'avez pas encore acheté de livre à l'unité. Achetez-le via [Acheter uniquement ce livre] : il reste ici.", read: "Lire maintenant, sans publicité →", pdf: "⬇️ Télécharger le PDF", epub: "⬇️ Télécharger l'EPUB", notready: "Le fichier PDF/EPUB de la dernière édition est en préparation — vous pouvez lire la dernière édition tout de suite dans le lecteur web.", loading: "Chargement de votre bibliothèque…" },
    es: { title: "📚 Mi biblioteca", sub: "Lectura sin anuncios · descarga de las últimas ediciones PDF/EPUB", note: "Cuando cambien las leyes, los impuestos, los exámenes o los planes de estudio, su libro se actualiza gratis a la última edición.", empty: "Aún no ha comprado ningún libro individual. Cómprelo con [Comprar solo este libro] y se guardará aquí.", read: "Leer ahora sin anuncios →", pdf: "⬇️ Descargar PDF", epub: "⬇️ Descargar EPUB", notready: "El archivo PDF/EPUB más reciente está en preparación: puede leer la última edición ahora mismo en el lector web.", loading: "Cargando su biblioteca…" }
  };
  function myBooksLangKey(lang) {
    var s = String(lang || "").toLowerCase();
    if (s.indexOf("zh") === 0) return "zh";
    if (s.indexOf("ja") === 0 || s === "jp") return "ja";
    if (s.indexOf("de") === 0) return "de";
    if (s.indexOf("fr") === 0) return "fr";
    if (s.indexOf("es") === 0) return "es";
    if (s.indexOf("en") === 0) return "en";
    return "ko";
  }
  function myBooksT(lang) { return MYBOOKS_L[myBooksLangKey(lang)] || MYBOOKS_L.en; }
  function myBooksLoad(force) {
    if (!isLoggedIn() || !hasApi()) return;
    if (state.myBooksLoading) return;
    if (!force && state.myBooksTried) return;
    state.myBooksTried = true;
    state.myBooksLoading = true;
    apiPost("my_books", { token: state.token, lang: modalLang() }).then(function (d) {
      state.myBooksLoading = false;
      state.myBooks = (d && typeof d === "object") ? d : { count: 0, books: [] };
      if (pathInfo().type === "member") renderMemberPage();
    }).catch(function () {
      state.myBooksLoading = false;
      if (pathInfo().type === "member") renderMemberPage();
    });
  }
  function myBooksDownloadHref(slug, fmt, lang) {
    var base = apiBase();
    if (!base) return "";
    var u = base + (base.indexOf("?") >= 0 ? "&" : "?") + "action=download&slug=" + encodeURIComponent(slug) + "&fmt=" + encodeURIComponent(fmt) + "&lang=" + encodeURIComponent(myBooksLangKey(lang));
    if (state.token) u += "&token=" + encodeURIComponent(state.token);
    return u;
  }
  function myBooksSectionHtml(m, lang) {
    var L = myBooksT(lang);
    var owned = (m && m.owned_slugs) || [];
    var mb = (state.myBooks && state.myBooks.books) || [];
    var bySlug = {};
    for (var i = 0; i < mb.length; i++) bySlug[mb[i].slug] = mb[i];
    var h = '<section class="km-mcard km-library" id="km-my-books" data-km-mybooks="1"><h2>' + esc(L.title) + '</h2>' +
      '<p class="km-note km-library__sub">' + esc(L.sub) + '</p>';
    if (!owned.length) {
      h += '<p class="km-note" data-km-mybooks-empty="1">' + esc(L.empty) + '</p></section>';
      return h;
    }
    h += '<p class="km-note km-library__note">✨ ' + esc(L.note) + '</p>';
    for (var j = 0; j < owned.length; j++) {
      var sl = owned[j];
      var b = bySlug[sl] || { slug: sl, title: sl, cover_url: "", download: { pdf: false, epub: false } };
      var dl = b.download || {};
      var readerHref = b.reader_url || ("/read/" + encodeURIComponent(sl) + "/");
      h += '<div class="km-mbook km-libbook" data-km-lib-slug="' + esc(sl) + '">' +
        (b.cover_url ? '<img loading="lazy" src="' + esc(b.cover_url) + '" alt="">' : "") +
        '<div class="km-mbook__b"><b>' + esc(b.title || sl) + '</b>' +
        '<small>' + esc(L.sub) + '</small>' +
        '<div class="km-libbook__acts">' +
        '<a class="km-btn km-btn--green km-btn--sm" href="' + esc(readerHref) + '" data-km-read="' + esc(sl) + '">' + esc(L.read) + '</a>' +
        (dl.pdf ? '<a class="km-btn km-btn--ghost km-btn--sm" href="' + esc(myBooksDownloadHref(sl, "pdf", lang)) + '" data-km-dl="pdf" rel="noopener">' + esc(L.pdf) + '</a>' : "") +
        (dl.epub ? '<a class="km-btn km-btn--ghost km-btn--sm" href="' + esc(myBooksDownloadHref(sl, "epub", lang)) + '" data-km-dl="epub" rel="noopener">' + esc(L.epub) + '</a>' : "") +
        '</div>' +
        ((!dl.pdf && !dl.epub) ? '<small class="km-libbook__warn" data-km-lib-notready="1">' + esc(L.notready) + '</small>' : "") +
        '</div></div>';
    }
    if (state.myBooksLoading) h += '<p class="km-note" data-km-mybooks-loading="1">' + esc(L.loading) + '</p>';
    h += '</section>';
    return h;
  }

  function renderMemberPage() {
    var root = document.getElementById("km-member-app");
    if (!root) return;

    try { mountNav(); } catch (e) {}
    var lang = state.memberLang || htmlLang();
    var ui = UI(lang);
    document.documentElement.setAttribute("lang", lang === "zh" ? "zh-Hant" : lang);

    try {
  var MT = {"ko":"무료 이메일 로그인","en":"Sign in free with email","ja":"メールで無料ログイン","zh":"使用電子郵件免費登入","de":"Kostenlos per E-Mail anmelden","fr":"Connexion gratuite par e-mail","es":"Inicia sesión gratis con tu correo"};  var MD = {"ko":"내 링크로 친구가 무료 회원가입을 마칠 때마다 열람권 3장을 드려요. 모든 게임의 잠금 해제 시간이 24시간씩 누적돼요. 초대 인원은 제한이 없어요.","en":"For each friend who signs up for free through your link, you get 3 book passes and 24 more hours with all game levels unlocked. Invite as many friends as you like.","ja":"紹介リンクから友だちが無料登録するたびに、閲覧券が3枚もらえ、全ゲームのすべての難易度を遊べる期間が24時間ずつ延びます。紹介人数に上限はありません。","zh":"每有一位朋友透過您的連結免費註冊，您就能獲得 3 張閱覽券，所有遊戲的全部難度解鎖時間再延長 24 小時。邀請人數不限。","de":"Für jede kostenlose Registrierung über Ihren Link erhalten Sie 3 Lesepässe. Alle Spielstufen bleiben jeweils 24 Stunden länger freigeschaltet. Sie können beliebig viele Freunde einladen.","fr":"Chaque ami qui s’inscrit gratuitement via votre lien vous rapporte 3 pass de lecture et prolonge de 24 heures l’accès à tous les niveaux de tous les jeux. Invitez autant d’amis que vous le souhaitez.","es":"Por cada amigo que se registre gratis con tu enlace, recibes 3 pases de lectura y 24 horas más de acceso a todos los niveles de todos los juegos. Puedes invitar a tantos amigos como quieras."};

      var mt = MT[lang] || MT.en, md = MD[lang] || MD.en;
      document.title = mt;
      var setm = function (sel, v) { var e = document.querySelector(sel); if (e) e.setAttribute("content", v); };
      setm('meta[name="description"]', md);
      setm('meta[property="og:title"]', mt);
      setm('meta[property="og:description"]', md);
      var bk = document.getElementById("km-mp-back");
      if (bk) { bk.setAttribute("href", "/store/" + lang + "/"); bk.textContent = "← " + (ui.back_to_store || "Back to the store"); }
    } catch (e) {}
    $$("[data-km-mplang]").forEach(function (b) {
      b.setAttribute("aria-pressed", normLang(b.getAttribute("data-km-mplang")) === lang ? "true" : "false");
    });
    var h = "";
    if (state.claimNotice) {
      h += '<div class="km-mcard km-claim-notice" role="status"><p class="km-ok">' + esc(state.claimNotice) + "</p></div>";
    }
    if (state.magicError) {
      h += '<div class="km-mcard"><p class="km-err" role="alert">' + esc(state.claimErrorText || (state.magicError === "offline" ? x("service_pending", lang) : ui.magic_expired) || "") + "</p></div>";
    }
    if (!isLoggedIn()) {

      var langs2 = [["ko", "한국어"], ["en", "English"], ["ja", "日本語"], ["zh", "繁體中文"], ["de", "Deutsch"], ["fr", "Français"], ["es", "Español"]];
      var opts2 = langs2.map(function (p) {
        return '<option value="' + p[0] + '"' + (p[0] === lang ? " selected" : "") + ">" + p[1] + "</option>";
      }).join("");
      h += '<section class="km-mcard km-signup-hero" id="km-mp-signup">' +
        '<h1>' + esc(ui.signup_title || ui.member_title || "") + "</h1>" +
        '<p class="km-lede">' + esc(bannerFor(lang)) + "</p>" +
        '<form class="km-mpform" id="km-mp-signup-form" novalidate>' +
        '<label class="km-label" for="km-mp-email">' + esc(ui.email_label || "") + "</label>" +
        '<input id="km-mp-email" class="km-input" type="email" autocomplete="email" inputmode="email" placeholder="' + esc(ui.email_placeholder || "you@example.com") + '">' +
        '<div class="km-label">' + esc(ui.interests_label || "") + "</div>" +
        '<div class="km-chips" id="km-mp-interests-new">' + interestChipsHtml([], lang) + "</div>" +
        '<p class="km-hint">' + esc(ui.interests_hint || "") + "</p>" +
        '<label class="km-check" id="km-mp-news-wrap"><input type="checkbox" id="km-mp-news-signup"><span>' + esc((T(lang).consent_newsletter || {}).label || "") + "</span></label>" +
        '<label class="km-check" id="km-mp-priv-wrap"><input type="checkbox" id="km-mp-priv-signup"><span>' + esc((T(lang).consent_privacy || {}).label || "") + "</span></label>" +
        '<div class="km-links"><button type="button" data-km-act="terms">' + esc(x("referral_terms_link", lang)) + '</button><button type="button" data-km-act="privacy">' + esc(x("privacy_link", lang)) + "</button></div>" +
        '<p class="km-err" id="km-mp-signup-err" role="alert"></p>' +
        '<button type="button" class="km-btn km-btn--gold km-btn--block km-signup-hero__cta" id="km-mp-signup-submit" data-km-act="mp-signup-submit">' + esc(registrationLabel[lang]) + "</button>" +
        '<details class="km-optbox"><summary>' + esc(x("opt_summary", lang)) + "</summary>" +
        '<label class="km-label" for="km-mp-lang">' + esc(ui.lang_label || "") + "</label>" +
        '<select id="km-mp-lang" class="km-select">' + opts2 + "</select>" +
        "</details>" +
        '<p class="km-note">' + esc(registrationSteps[lang]) + "</p>" +
        "</form></section>";
      h += '<section class="km-mcard km-loginrow" id="km-mp-loginrow"><span class="km-loginrow__t">' + esc(x("have_member_short", lang)) + '</span>' +
        '<button type="button" class="km-btn km-btn--ghost km-btn--sm" id="km-mp-login-btn" data-km-act="find">✉️ ' + esc(x("email_login", lang)) + "</button>" +
        '<p class="km-loginrow__note">' + esc(pinTitle(lang)) + "</p></section>";
      root.innerHTML = h;
      return;
    }
    var m = state.member;

    var credits = totalFreeLeft();
    var mlink = m.referral_link || "";
    var mtext = m.referral_share_text || String(ui.share_text || "").replace("{link}", mlink);
    h += '<div class="km-mrow"><h1>' + esc(ui.member_title || "") + '</h1><button type="button" class="km-btn km-btn--ghost km-btn--sm" data-km-act="logout">' + esc(ui.nav_logout || "") + "</button></div>";
    h += '<p class="km-lede">' + esc(m.email || "") + "</p>";
    /* PR #103S — 구독자 마이페이지 배지(👑 구독 중) + owner_grant(운영자 부여 평생 구독) 안내 */
    if (isAdFree()) {
      /* master-frame.mf5.js 자동 이모지 클리너(.km-mcard)가 한 텍스트 노드의 앞 👑 를 지우므로 👑 는 별도 span 텍스트 노드로 둔다 */
      var __subOn = {ko:"구독 중",en:"Subscribed",ja:"購読中",zh:"訂閱中",de:"Abonniert",fr:"Abonné",es:"Suscrito"}[lang] || "구독 중";
      var __subOwn = {ko:"운영자 부여 평생 구독",en:"Lifetime subscription granted by the operator",ja:"運営者が付与した生涯サブスク",zh:"營運者授予的終身訂閱",de:"Vom Betreiber vergebenes lebenslanges Abo",fr:"Abonnement à vie accordé par l’opérateur",es:"Suscripción de por vida otorgada por el operador"}[lang] || "운영자 부여 평생 구독";
      h += '<section class="km-mcard" id="km-mp-sub" data-km-sub="active"><span class="km-badge" data-km-sub-badge="1" style="display:inline-flex;align-items:center;gap:5px;padding:5px 12px;border-radius:999px;background:#FFF4D6;border:1.5px solid #C9A227;color:#5B4400;font-weight:900;font-size:14px"><span class="km-badge__ico" aria-hidden="true">👑</span> <span class="km-badge__tx">' + esc(__subOn) + "</span></span>";
      if (String(m.sub_source || "").toLowerCase() === "owner_grant") h += '<p class="km-sub" data-km-sub-note="owner_grant" style="margin:8px 0 0;font-weight:800">' + esc(__subOwn) + "</p>";
      h += "</section>";
    }
    if (!isAdFree() && !missionAiDone()) h += aiMissionCardHtml(lang);
    h += '<section class="km-mcard km-credit-card"><h2>' + esc(ui.credits_label || "") + "</h2>" +
      '<div class="km-mstat"><b>' + credits + "</b><span>" + esc(ui.credits_unit || "") + "</span></div>";
    if (credits >= 1) {
      h += '<p class="km-credit-banner">' + esc(nfmt(cx("credits_banner", lang), credits)) + "</p>" +
        '<a class="km-btn km-btn--green km-btn--block" href="/store/' + esc(lang) + '/">' + esc(cx("member_go_store", lang)) + "</a>";
    } else {
      h += '<p class="km-sub">' + esc(cx("no_credits_hint2", lang)) + "</p>";
      h += '<button type="button" class="km-btn" data-km-earn-link="1" data-km-act="earn-hub" data-km-earn-lang="'+esc(lang)+'">'+esc(KP_GATE_EARN_TXT[lang]||KP_GATE_EARN_TXT.ko)+'</button>';
    }
    h += '<p class="km-note">' + esc(balanceInfo[lang]) + "</p></section>";

    if (isLoggedIn() && hasApi()) myBooksLoad(false);
    h += myBooksSectionHtml(m, lang);
    h += '<section class="km-mcard" id="km-invite-hub" data-km-invite-hub="1">' + aimAuxLabelHtml(lang) + referralCardHtml(m, lang) + "</section>";

    var ud = m.unlocked_details || [];
    h += '<section class="km-mcard"><h2>' + esc(ui.unlocked_title || "") + "</h2>";
    if (!ud.length) h += '<p class="km-note">' + esc(ui.no_unlocked || "") + "</p>";
    else {
      ud.forEach(function (b) {
        h += '<div class="km-mbook">' + (b.cover_url ? '<img loading="lazy" src="' + esc(b.cover_url) + '" alt="">' : "") +
          '<div class="km-mbook__b"><b>' + esc(b.title || b.slug) + '</b><small>' + esc(ui.unlocked_badge || "") + "</small></div>" +
          '<a class="km-btn km-btn--green km-btn--sm" href="' + esc(b.reader_url || readerPathFor(b.slug)) + '">' + esc(x("open_book", lang)) + "</a></div>";
      });
    }
    h += "</section>";

    h += '<section class="km-mcard"><h2>' + esc(ui.interests_label || "") + "</h2>" +
      '<div class="km-chips" id="km-mp-interests">' + interestChipsHtml(memberPicks(m), lang) + "</div>" +
      '<p class="km-hint">' + esc(ui.interests_hint || "") + "</p>" +
      '<button type="button" class="km-btn km-btn--green km-btn--sm" data-km-act="mp-save-interests">' + esc(x("save", lang)) + "</button></section>";

    h += '<section class="km-mcard"><h2>' + esc(x("newsletter_title", lang)) + "</h2>" +
      '<label class="km-check"><input type="checkbox" id="km-mp-news"' + (m.consent_newsletter ? " checked" : "") + "><span>" + esc((T(lang).consent_newsletter || {}).label || "") + "</span></label></section>";

    if ((D.books.redeem[lang]||[]).length) h += '<details class="km-legacy" id="km-legacy-coupon"><summary>' + esc(cx("legacy_coupon_summary", lang)) + "</summary>" +
      '<label class="km-label" for="km-mp-code">' + esc(x("coupon_label", lang)) + "</label>" +
      '<input id="km-mp-code" class="km-input km-input--code" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="KRN-XXXX-XXXX" value="' + esc(lsGet(K.coupon) || "") + '">' +
      '<label class="km-label" for="km-mp-book">' + esc(x("coupon_pick", lang)) + "</label>" +
      bookSelectHtml(m.lang || lang, lang, "km-mp-book") +
      '<p class="km-err" id="km-mp-err" role="alert"></p>' +
      '<button type="button" class="km-btn km-btn--gold km-btn--block" data-km-act="mp-coupon-apply">' + esc(x("coupon_apply", lang)) + "</button>" +
      '<div id="km-mp-coupon-done"></div></details>';

    h += '<section class="km-mcard"><div class="km-links"><button type="button" data-km-act="privacy">' + esc(x("privacy_link", lang)) + '</button><button type="button" data-km-act="terms">' + esc(x("referral_terms_link", lang)) + "</button></div></section>";
    root.innerHTML = h;
    setupCouponShelf(document.getElementById("km-mp-book"),lang);
    var nw = document.getElementById("km-mp-news");
    if (nw) nw.addEventListener("change", onNewsletterToggle);
  }

  function onNewsletterToggle(e) {
    var cb = e.target;
    if (!cb || cb.id !== "km-mp-news") return;
    var lang = modalLang();
    var want = !!cb.checked;
    if (!hasApi() || !state.token) { cb.checked = !want; toast(x("service_pending", lang)); return; }
    cb.disabled = true;
    apiPost(want ? "subscribe_newsletter" : "unsubscribe", { token: state.token }).then(function (d) {
      cb.disabled = false;
      if (d && d.member) { state.member = d.member; lsSet(K.member, JSON.stringify(d.member)); }
      else if (state.member) { state.member.consent_newsletter = want; lsSet(K.member, JSON.stringify(state.member)); }
      toast(want ? (UI(lang).newsletter_on || "ON") : (UI(lang).newsletter_off || "OFF"));
    }).catch(function (err) {
      cb.disabled = false; cb.checked = !want;
      toast(errText(err, lang), 4200);
    });
  }

  function memberSaveInterests() {
    var lang = modalLang();
    var interests = $$("#km-mp-interests .km-chip[aria-pressed='true']").map(function (b) { return b.getAttribute("data-km-interest"); });
    if (!interests.length) { toast(x("need_interests", lang)); return; }
    if (!hasApi() || !state.token) { toast(x("service_pending", lang)); return; }
    apiPost("update_interests", { token: state.token, interests: toServerInterests(interests), lang: state.member && state.member.lang }).then(function (d) {
      if (d && d.member) { state.member = d.member; lsSet(K.member, JSON.stringify(d.member)); }
      savePicks(state.member && state.member.email, interests);
      setSession(state.token, state.member);
      toast(UI(lang).saved || "OK");
    }).catch(function (err) { toast(errText(err, lang), 4200); });
  }

  function removeUrlParam(name) {
    try {
      var u = new URL(location.href);
      if (!u.searchParams.has(name)) return;
      u.searchParams.delete(name);
      history.replaceState(null, "", u.pathname + (u.searchParams.toString() ? "?" + u.searchParams.toString() : "") + u.hash);
    } catch (e) {}
  }

  function bootMemberPage() {
    var root = document.getElementById("km-member-app");
    if (root) {
      $$("[data-km-mplang]").forEach(function (b) {
        b.addEventListener("click", function () {
          state.memberLang = normLang(b.getAttribute("data-km-mplang"));
          try {
            var u = new URL(location.href);

            if (/^\/store\/member(\/|$)/.test(u.pathname)) {
              u.pathname = "/store/member/" + (state.memberLang === "ko" ? "" : state.memberLang + "/");
            }
            u.searchParams.delete("lang");
            history.replaceState(null, "", u.pathname + (u.searchParams.toString() ? "?" + u.searchParams.toString() : "") + u.hash);
          } catch (e) {}
          renderMemberPage();
        });
      });
    }
    var sp = new URLSearchParams(location.search);
    var mplang = sp.get("lang");
    state.memberLang = mplang ? normLang(mplang) : htmlLang();
    var claimTok = sp.get("claim");
    if (claimTok) {
      removeUrlParam("claim");
      if (!hasApi()) { state.magicError = "offline"; renderMemberPage(); return; }
      apiPost("claim", { claim: claimTok, lang: normLang(state.memberLang || currentLang()) }).then(function (data) {
        if (data && data.token) setSession(data.token, data.member);
        if (data && data.member && data.member.lang) state.memberLang = normLang(data.member.lang);
      var n = totalFreeLeft();
        state.claimNotice = nfmt(data && data.already_claimed ? cx("claim_already_toast", state.memberLang) : cx("claim_success_toast", state.memberLang), n);
        state.magicError = "";
        state.claimErrorText = "";
        renderMemberPage();
      }).catch(function (err) {
        state.magicError = "expired";
        state.claimErrorText = errText(err, state.memberLang || currentLang());
        renderMemberPage();
      });
      return;
    }
    var cp = sp.get("coupon");
    if (cp) { lsSet(K.coupon, String(cp).trim().toUpperCase()); removeUrlParam("coupon"); }
    var magic = sp.get("magic");
    if (magic) {
      removeUrlParam("magic");
      if (!hasApi()) { state.magicError = "offline"; renderMemberPage(); return; }
      apiPost("magic", { m: magic, lang: normLang(state.memberLang || currentLang()) }).then(function (data) {
        if (data && data.token) setSession(data.token, data.member);
        renderMemberPage();

        try { if (window.korenPet && typeof korenPet.say === "function") korenPet.say("login_done"); } catch (eKbD) {}
      }).catch(function (err) {
        state.magicError = (err && err.code === "INVALID_MAGIC") ? "expired" : "error";
        renderMemberPage();
      });
      return;
    }
    if (state.token) {
      if (!hasApi()) { renderMemberPage(); return; }
      __meSyncAt = Date.now();
      apiPost("me", { token: state.token }).then(function (data) {
        if (data && data.member) { state.member = data.member; lsSet(K.member, JSON.stringify(data.member)); }
        renderMemberPage();
      }).catch(function (err) {
        if (err && (err.code === "TOKEN_EXPIRED" || err.code === "INVALID_TOKEN")) clearSession();
        renderMemberPage();
      });
      return;
    }
    renderMemberPage();

    if (sp.get("open") === "find" && !isLoggedIn()) { try { setTimeout(function () { openModal("find", { lang: state.memberLang || htmlLang(), email: sp.get("email") || "" }); }, 60); } catch (e) {} }

    if (sp.get("open") === "signup" && !isLoggedIn()) { try { setTimeout(function () { openModal("signup", { lang: state.memberLang || htmlLang(), email: sp.get("email") || "" }); }, 60); } catch (e) {} }
  }

  function onClick(e) {
    var t = e.target;
    var el = t && t.closest ? t.closest("[data-km-act]") : null;
    if (!el) return;
    var act = el.getAttribute("data-km-act");
    if (!act) return;

    if (act === "offer-rotate") { e.preventDefault(); rotateOfferCard(el.getAttribute("data-km-offer-lang") || currentLang()); return; }
    if (act === "close") { e.preventDefault(); closeModal(); return; }
    if (act === "back") { e.preventDefault(); state.modalView = state.modalBack || "signup"; state.modalBack = ""; renderModal(); return; }
    if (act === "interest") {
      e.preventDefault();
      var on = el.getAttribute("aria-pressed") === "true";
      el.setAttribute("aria-pressed", on ? "false" : "true");
      return;
    }
    if (act === "interest-more") {
      e.preventDefault();
      var box = el.closest ? el.closest(".km-chips") : null;
      var more = box ? box.querySelector(".km-chips__more") : null;
      if (!more) return;
      var opening = more.hasAttribute("hidden");
      if (opening) more.removeAttribute("hidden"); else more.setAttribute("hidden", "");
      el.setAttribute("aria-expanded", opening ? "true" : "false");
      var lbl = opening ? el.getAttribute("data-km-label-less") : el.getAttribute("data-km-label-more");
      if (lbl) el.textContent = lbl;
      return;
    }
    if (act === "signup") {
      e.preventDefault();
      if (state.modalOpen && (state.modalView === "privacy" || state.modalView === "terms")) state.modalBack = "signup";
      var c = ctxFromEl(el);
      c.ref = getRef();
      openModal("signup", c, el);
      return;
    }
    if (act === "find") {
      e.preventDefault();
      openModal("find", { lang: currentLang(), email: el.getAttribute("data-km-email") || "" });
      return;
    }
    if (act === "coupon") {
      e.preventDefault();
      openModal("coupon", ctxFromEl(el));
      return;
    }
    if (act === "signup-submit") { e.preventDefault(); doSignupSubmit(); return; }
    if (act === "find-submit") { e.preventDefault(); doFindSubmit(false); return; }
    if (act === "find-submit-inline") { e.preventDefault(); doFindSubmit(true); return; }
    if (act === "mp-signup-submit") { e.preventDefault(); doMemberPageSignup(); return; }
    if (act === "coupon-apply") { e.preventDefault(); doCouponApply(false); return; }
    if (act === "mp-coupon-apply") { e.preventDefault(); doCouponApply(true); return; }
    if (act === "claim-book") { e.preventDefault(); doClaimBook(el); return; }
    if (act === "earn-hub") { e.preventDefault(); openEarnHub(el.getAttribute("data-km-earn-lang") || currentLang()); return; }
    if (act === "credit-cta") { e.preventDefault(); doCreditCta(el); return; }
    if (act === "redeem") { e.preventDefault(); doRedeem(el); return; }
    if (act === "gate-reader") { e.preventDefault(); readerApplied({ ad_supported: true }); return; }
    if (act === "logout") { e.preventDefault(); doLogout(); return; }
    if (act === "copy-need-login") {
      e.preventDefault();
      openModal("signup", { lang: currentLang(), from: "copy-link" });
      return;
    }
    if (act === "copy") {
      e.preventDefault();
      var txt = el.getAttribute("data-km-copy") || "";

      if (!isLoggedIn() || !txt) { openModal("signup", { lang: currentLang(), from: "copy-link" }); return; }
      copyText(txt, function () { toast(el.getAttribute("data-km-copied") || UI(currentLang()).copied || "copied"); });

      return;
    }
    if (act === "share") {
      e.preventDefault();
      var shl = modalLang();
      var result=shareMember(shl); if(result)armShareReward(shl,"share",result);
      return;
    }
    if (act === "shset") {
      e.preventDefault();
      var sk = el.getAttribute("data-km-kind") || "";
      var su = el.getAttribute("data-km-url") || "";
      var st = el.getAttribute("data-km-text") || su;
      var sl = el.getAttribute("data-km-lang") || modalLang();
      if (sk === "copy") { if (!isLoggedIn() || !su) { openModal("signup", { lang: currentLang(), from: "copy-link" }); return; } copyText(su, function () { toast(UI(sl).copied || "copied"); }); return; }
      if (sk === "share" || sk === "kakao") {

        if (isLoggedIn() && su) { var task=nativeShareOrCopy(st,su,sl); if(task)armShareReward(sl,sk,task); }
        return;
      }
      return;
    }
    if (act === "privacy" || act === "terms") {
      e.preventDefault();
      if (!state.modalOpen) modalOpener = el;
      state.modalBack = state.modalOpen ? (state.modalView || "signup") : "";
      state.modalView = act;
      state.modalOpen = true;
      ensureOverlay();
      overlay.hidden = false;
      ensureLegal(modalLang());
      renderModal();
      return;
    }
    if (act === "mp-save-interests") { e.preventDefault(); memberSaveInterests(); return; }
  }

  function claimBook(slug,opts) {
    if (pathInfo().type!=='product') return submitBookClaim(slug,opts);
    if (bookSpendPending) return Promise.resolve(null);
    bookSpendPending=true;
    return submitBookClaim(slug,opts).finally(function(){bookSpendPending=false;});
  }
  function submitBookClaim(slug, opts) {
    opts = opts || {};
    var product = pathInfo();
    if (slug === product.slug && coveredProduct(product)) {
      location.href = readerPathFor(slug);
      return Promise.resolve({ unlocked_slug: slug });
    }
    return new Promise(function (resolve, reject) {
      var lang = currentLang();
      if (!slug) { reject({ code: "BAD_REQUEST" }); return; }

      if (!isLoggedIn()) {
        openModal("signup", { slug: slug, bookTitle: bookTitleOf(slug, lang), lang: lang, ref: getRef() });
        reject({ code: "NOT_LOGGED_IN" });
        return;
      }
      if (!hasApi()) { toast(x("service_pending", lang)); reject({ code: "NO_API" }); return; }
      apiPost("claim_book", { token: state.token, slug: slug, lang: lang }).then(function (data) {
        if (!confirmedRedeem(data, slug)) throw {code:'SERVER_ERROR'};
        if (data && data.member) setSession(state.token, data.member);
        else if (window.KPTicketLedger) window.KPTicketLedger.refresh();
        var pi = pathInfo();
        var ui = UI(lang);
        var doneCopy = window.KP_DONE_TXT && window.KP_DONE_TXT[lang];
        if (doneCopy) {
          var leftNow = Number.isInteger(data.credits_after) ? data.credits_after : data.member && data.member.free_credits;
          if (Number.isInteger(leftNow)) toast(nfmt(doneCopy.toast, leftNow),5200);
          if (window.KPReact && KPReact.cue) KPReact.cue("book");
        }
        if (pi.type==='product' && !opts.inline && !opts.reader) {
          bookReceipt(data,slug,lang).then(resolve,reject);
          return;
        }
        var msg = "🎉 " + (data && data.title ? String(data.title).slice(0, 42) + " — " : "") + (ui.reader_unlocked || "");
        if (!doneCopy) toast(msg, 5200);
        if (pi.type === "reader" || opts.reader) {
          readerApplied(data);
        } else if (opts.inline) {

          refreshGates();
        } else if (data && data.reader_url) {
          location.href = data.reader_url;
        }
        resolve(data);
      }).catch(function (err) {
        if (err && err.code === 'NO_CREDITS' && product.type==='product') {
          if(window.KPTicketLedger)window.KPTicketLedger.refresh();
          earnBookPass(lang);reject(err);return;
        }
        if (err && err.code === "ALREADY_UNLOCKED") {
          var url = readerPathFor(slug);
          if (pathInfo().type === "reader") readerApplied({ unlocked_slug: slug, title: bookTitleOf(slug, lang), ad_supported: true });
          else location.href = url;
          resolve({ already: true });
          return;
        }
        toast(errText(err, lang), 5200);
        if (err && (err.code === "INVALID_TOKEN" || err.code === "TOKEN_EXPIRED")) { clearSession(); openModal("find", { lang: lang }); }
        reject(err);
      });
    });
  }
  function doClaimBook(el) {
    var slug = el.getAttribute("data-km-slug") || pathInfo().slug || state.readerSlug || "";
    if (!slug) return;
    if (el.getAttribute("data-km-busy") === "1") return;
    el.setAttribute("data-km-busy", "1");
    el.disabled = true;
    var t0 = Date.now();
    function unlock() {
      var wait = Math.max(0, 800 - (Date.now() - t0));
      setTimeout(function () { try { el.removeAttribute("data-km-busy"); el.disabled = false; } catch (e) {} }, wait);
    }
    claimBook(slug, { reader: pathInfo().type === "reader" }).then(unlock, unlock);
  }

  function applyHeroFormVisibility() {
    try {
      var boxes = $$("[data-km-hero-form], #km-hero-form");
      var hide = isLoggedIn() || isAdFree();
      for (var i = 0; i < boxes.length; i++) {
        if (hide) { boxes[i].setAttribute("hidden", "hidden"); boxes[i].style.display = "none"; }
        else { boxes[i].removeAttribute("hidden"); boxes[i].style.display = ""; }
        try { boxes[i].setAttribute("data-km-hero-hidden", hide ? "1" : "0"); } catch (e) {}
      }
    } catch (e) {}
  }
  function refreshAll() {
    mountNav();
    try { applyHeroFormVisibility(); } catch (e) {}
    if (pathInfo().type === "main") { updateBannerText(); mountRefWelcome(); }
    renderProductBox();
    refreshGates();
    refreshInlineGates();
    try { mountProductCta(); } catch (e) {}
    mountReaderShare(pathInfo());
    try { fillReferralBlocks(); } catch (e) {}
    var rw = document.getElementById("km-refwelcome");
    if (rw && isLoggedIn()) removeRefWelcome();
  }

  function consumeClaimParam() {
    var sp;
    try { sp = new URLSearchParams(location.search); } catch (e) { return false; }

    var magicTok = sp.get("magic");
    if (magicTok) {
      removeUrlParam("magic");
      var mlang = currentLang();
      if (!hasApi()) { toast(x("service_pending", mlang)); return true; }
      apiPost("magic", { m: magicTok, lang: normLang(mlang) }).then(function (data) {
        if (data && data.token) setSession(data.token, data.member);
        var l2 = currentLang();
        toast(x("magic_login_ok", l2), 6000);
        refreshAll();
      }).catch(function (err) {
        var l2 = currentLang();
        toast((err && err.code === "INVALID_MAGIC") ? x("magic_login_error", l2) : errText(err, l2), 6500);
      });
      return true;
    }
    var tok = sp.get("claim");
    if (!tok) return false;
    removeUrlParam("claim");
    var lang = currentLang();
    if (!hasApi()) { toast(x("service_pending", lang)); return true; }
    apiPost("claim", { claim: tok, lang: normLang(lang) }).then(function (data) {
      if (data && data.token) setSession(data.token, data.member);
      var l2 = currentLang();
      var n = totalFreeLeft();
      var msg = nfmt((data && data.already_claimed) ? cx("claim_already_toast", l2) : cx("claim_success_toast", l2), n);
      toast(msg, 6500);
      refreshAll();
    }).catch(function (err) {
      toast(cx("claim_error", currentLang()), 6500);
      try { console.warn("korenart claim failed", err && err.code); } catch (e) {}
    });
    return true;
  }

  function refreshLang() {
    updateBannerText();
    mountNav();
    renderProductBox();
    var _uh = document.getElementById("km-uxhub"); if (_uh && _uh.parentNode) _uh.parentNode.removeChild(_uh);
    try { mountProductHub(); } catch (e) {}
    mountProductCta();
    refreshGates();
    refreshInlineGates();
    mountReaderShare(pathInfo());
    try { fillReferralBlocks(); } catch (e) {}
  }

  function boot() {
    try {
      var sp = new URLSearchParams(location.search);
      var ref = sp.get("ref");
      if (ref) setRef(ref);
    } catch (e) {}

    var pi = pathInfo();
    ensureOverlay();
    document.addEventListener("click", onClick);

    document.addEventListener("click", function (e) {
      var t = e.target;
      var a = t && t.closest ? t.closest("a[data-km-gkind]") : null;
      if (!a) return;
      if (!isLoggedIn() || !state.member || !state.member.referral_link) return;
      try { armShareReward(normalizeGateLang(htmlLang()), a.getAttribute("data-km-gkind") || ""); } catch (err) {}
    });
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "visible") { try { settleShareReward(); } catch (err) {} try { aiMoveSettle(); } catch (err) {} }
    });
    window.addEventListener("focus", function () { try { settleShareReward(); } catch (err) {} try { aiMoveSettle(); } catch (err) {} });

    document.addEventListener("click", aiMoveClickArmed, true);
    document.addEventListener("submit", function (e) {
      var f = e.target && e.target.closest ? e.target.closest("[data-km-hero-form] form, [data-km-ref-form] form, #km-refwelcome-form") : null;
      if (f) { e.preventDefault(); doHeroSignup(f); }
    });

    document.addEventListener('kp:tickets-changed', function () {
      mountNav();
      if (pi.type === 'member') {
        var stat = document.querySelector('.km-credit-card .km-mstat b');
        if (stat && stat.textContent !== String(totalFreeLeft())) renderMemberPage();
        return;
      }
      renderProductBox();
      mountProductCta();
      refreshGates();
      refreshInlineGates();
    });
    /* PR #103S — 일반 로드·새로고침·뒤로가기(bfcache) 모두에서 토큰이 있으면 action=me 1회 즉시 동기화 */
    function syncMeOnce(force) {
      try {
        if (!state.token || !hasApi()) return;
        var now = Date.now();
        if (!force && __meSyncAt && now - __meSyncAt < 1000) return;
        __meSyncAt = now;
        apiPost("me", { token: state.token }).then(function (d) {
          if (d && d.member) {
            setSession(state.token, d.member);
            try { if (pi.type === "member") renderMemberPage(); } catch (e1) {}
          }
        }).catch(function (err) {
          if (err && (err.code === "TOKEN_EXPIRED" || err.code === "INVALID_TOKEN")) clearSession();
        });
      } catch (e) {}
    }
    window.addEventListener("pageshow", function (ev) {
      try { aiMoveSettle(); } catch (e) {}
      if (ev && ev.persisted) { try { refreshAll(); } catch (e) {} }
      syncMeOnce(!!(ev && ev.persisted));
    });
    if (pi.type === "member") {
      document.addEventListener("km:member", function () { try { mountNav(); } catch (e) {} state.myBooksTried = false; });
      bootMemberPage();
      setTimeout(function () { try { aiMoveSettle(); } catch (e) {} }, 500);
      setTimeout(function () { try { aiMoveSettle(); } catch (e) {} }, 2500);
      return;
    }
    mountNav();
    try { applyHeroFormVisibility(); } catch (e) {}
    mountReaderShare(pi);
    if (pi.type === "main") { mountBanner(); mountRefWelcome(); }
    if (pi.type === "product") { mountProduct(); mountProductCta(); } mountProductHub();
    if (pi.type === "reader") bootReader(pi);
    try { fillReferralBlocks(); } catch (e) {}

    document.addEventListener("km:member", function () {
      mountNav();
      try { applyHeroFormVisibility(); } catch (e) {}
      if (pi.type === "main") { updateBannerText(); mountRefWelcome(); }
      renderProductBox();
      mountProductCta();
      refreshGates();
      refreshInlineGates();
      mountReaderShare(pi);
      try { fillReferralBlocks(); } catch (e) {}
      var rw = document.getElementById("km-refwelcome");
      if (rw && isLoggedIn()) removeRefWelcome();
    });
    document.addEventListener("solobiz:lang", function () { setTimeout(refreshLang, 0); });

    try {
      if (window.MutationObserver && document.body) {
        // Ignore text updates and unrelated insertions on long reader pages.
        var mo = new MutationObserver(function (records) {
          for (var i = 0; i < records.length; i++) {
            var nodes = records[i].addedNodes;
            for (var j = 0; j < nodes.length; j++) {
              var n = nodes[j];
              if (n.nodeType === 1 && (n.classList.contains('mz-gate-inline') || n.querySelector('.mz-gate-inline'))) {
                decorateInlineGates();
                return;
              }
            }
          }
        });
        mo.observe(document.body, { childList: true, subtree: true });
      }
    } catch (e) {}
    consumeClaimParam();

    if (pi.type !== "member") syncMeOnce(false);
  }

  var KMF_CSS = '#km-overlay{background:rgba(12,24,40,.55)!important}#km-overlay .km-dialog{background:#FFFDF7!important;border-radius:18px!important}#km-overlay .km-x{display:grid!important;place-items:center;box-sizing:border-box!important;width:44px!important;height:44px!important;min-width:44px!important;min-height:44px!important;padding:0!important;}#km-overlay .km-title{color:#112e59!important;padding-right:48px;overflow-wrap:anywhere}' + '@media(max-width:480px){#mz-gate #mz-gate-credit-cta.mz-gate__creditcta{margin-top:44px!important;padding-right:48px!important;width:calc(100% - 76px)!important;white-space:normal!important;overflow-wrap:anywhere;box-sizing:border-box}#mz-gate .mz-gate__x{width:44px!important;height:44px!important;background:#123788!important;color:white!important}}' + '.mz-gate__creditcta.is-armed,.mz-gate-inline__credit.is-armed,.km-ticket-cta.is-armed{background:linear-gradient(180deg,#0E7A5F 0%,#0B5C48 100%)!important;color:#FFFDF7!important;animation:kpArmPulse .9s ease-in-out 2;}@keyframes kpArmPulse{50%{transform:scale(1.025);box-shadow:0 0 0 4px rgba(14,122,95,.28)}}' +
    '#mz-gate[data-km-funnel="on"] #mz-gate-invite-head,' +
    '#mz-gate[data-km-funnel="on"] #mz-gate-member,' +
    '#mz-gate[data-km-funnel="on"] #mz-gate-friend-aux{display:none!important}' +

    '#mz-gate[data-km-funnel="on"][data-km-funnel-step="1"] #mz-gate-offer-mail{display:none!important}' +
    '#mz-gate[data-km-funnel="on"][data-km-funnel-step="2"] #mz-gate-offer-mail{display:none!important}' +
    '#mz-gate[data-km-funnel="on"][data-km-funnel-step="3"] #mz-gate-offer-mail,' +
    '#mz-gate[data-km-funnel="on"][data-km-funnel-step="3"] #mz-gate-pickle-aux{display:none!important}' +
    '.kmf{border:1.5px solid #D9A94A;background:linear-gradient(180deg,#FFF9EC,#FFFDF6);border-radius:14px;padding:12px 12px 10px;margin:0 0 10px;box-sizing:border-box}' +
    '.kmf__steps{display:flex;flex-wrap:wrap;gap:4px;align-items:center;font-size:12.5px;font-weight:800;color:#6B6558;margin-bottom:7px;line-height:1.3}' +
    '.kmf__step{padding:3px 8px;border-radius:999px;border:1px solid #D9C99B;background:#fff;white-space:nowrap}' +
    '.kmf__step.is-done{background:#E8F5EE;border-color:#9FD6C2;color:#0E6B4E}' +
    '.kmf__step.is-on{background:#1D4ED8;border-color:#1D4ED8;color:#fff}' +
    '.kmf__h{display:block;font-size:17px;font-weight:900;color:#15202B;line-height:1.35;letter-spacing:-.01em}' +
    '.kmf__sub{margin:4px 0 8px;font-size:13.5px;line-height:1.5;color:#3F4A57;font-weight:600;word-break:keep-all}' +
    '.kmf__btn{display:flex;align-items:center;justify-content:center;width:100%;box-sizing:border-box;min-height:48px;border-radius:12px;border:none;background:linear-gradient(180deg,#FFD875,#F0B63A);color:#2B1C00;font-weight:900;font-size:16px;cursor:pointer;text-decoration:none;padding:10px 12px;line-height:1.3;font-family:inherit}' +
    '.kmf__btn:active{transform:translateY(1px)}' +
    '.kmf__link{display:block;margin:8px auto 0;text-align:center;font-size:13px;font-weight:800;color:#1D4ED8;background:none;border:none;cursor:pointer;width:100%;padding:4px 0;font-family:inherit}' +
    '.kmf__ret{display:flex;align-items:center;gap:10px;margin-top:10px;border-top:1px dashed #D9C99B;padding-top:10px}' +
    '.kmf__cover{width:46px;height:74px;object-fit:cover;border-radius:6px;border:1px solid #D9C99B;flex:none;background:#EFEADF;display:block}' +
    '.kmf__retx{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:1px}' +
    '.kmf__retx small{font-size:11.5px;font-weight:800;color:#8A5A2B}' +
    '.kmf__retx b{font-size:14.5px;font-weight:900;line-height:1.3;color:#15202B;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}' +
    '.kmf__cont{flex:none;background:#0E7C66;color:#fff;border:none;border-radius:999px;padding:10px 14px;font-weight:900;font-size:13.5px;cursor:pointer;white-space:nowrap;font-family:inherit}' +
    '.kmf__cont:active{transform:translateY(1px)}';
  var KMF_T = {
    ko: { label: '열람권 0장 · 다음 할 일', s1: '① 이메일', s2: '② 미션', s3: '③ 친구 초대·공유',
          h1: '① 이메일 1초 등록 → 무료 열람권 1장', s1sub: '이메일을 넣으면 그 자리에서 무료 열람권 1장이 지급되고, 지금 보던 이 책을 바로 이어서 볼 수 있어요.',
          b1: '📩 이메일 등록하고 무료 열람권 받기 →', l1: '이미 등록하셨나요? 이메일로 로그인',
      h2:"미션 시작",s2sub:"미션 링크를 누르고 20초 이상 머문 뒤 이 페이지로 돌아오시면 열람권 5장과 모든 게임 잠금 해제 7일을 드려요. 계정당 한 번 받을 수 있어요.",h3:"친구 초대",s3sub:"내 링크로 친구가 무료 회원가입을 마칠 때마다 열람권 3장을 드려요. 모든 게임의 잠금 해제 시간이 24시간씩 누적돼요. 초대 인원은 제한이 없어요.",

          ret: '방금 보던 책', cont: '계속하기 →', contAria: '방금 보던 책 · 계속하기' },
    en: { label: '0 passes · next step', s1: '① Email', s2: '② Mission', s3: '③ Invite/share',
          h1: '① Enter your email — 1 free book pass in 1 second', s1sub: 'Your 1 free book pass is added on the spot and you can continue reading this book right away.',
          b1: '📩 Enter email & get 1 free pass →', l1: 'Already registered? Sign in with email',
      h2:"Start mission",s2sub:"Tap the mission link, stay for at least 20 seconds, then come back to this page to get 5 book passes and 7 days of unlocked game levels. Once per account. Available in supported regions (US, Singapore, Hong Kong, Japan).",h3:"Invite friends",s3sub:"For each friend who signs up for free through your link, you get 3 book passes and 24 more hours with all game levels unlocked. Invite as many friends as you like.",

          ret: 'Just reading', cont: 'Continue →', contAria: 'Just reading · Continue' },
    ja: { label: '閲覧券0枚 · 次にすること', s1: '① メール', s2: '② ミッション', s3: '③ 友人招待・共有',
          h1: '① メール登録1秒 → 無料閲覧券1枚', s1sub: 'メールを入れるとその場で無料閲覧券1枚が付与され、今読んでいたこの本をすぐ続けて読めます。',
          b1: '📩 メール登録して無料閲覧券をもらう →', l1: '登録済みですか？メールでログイン',
      h2:"ミッションを始める",s2sub:"ミッションのリンクを開いて20秒以上とどまってからこのページに戻ると、閲覧券5枚と全ゲームのロック解除7日分を差し上げます。各アカウント1回限りです。",h3:"友だちを招待",s3sub:"紹介リンクから友だちが無料登録するたびに、閲覧券が3枚もらえ、全ゲームのすべての難易度を遊べる期間が24時間ずつ延びます。紹介人数に上限はありません。",

          ret: 'さっき読んでいた本', cont: '続きを読む →', contAria: 'さっき読んでいた本 · 続きを読む' },
    zh: { label: '閱覽券 0 張 · 下一步', s1: '① 信箱', s2: '② 任務', s3: '③ 好友邀請·分享',
          h1: '① 填信箱 1 秒 → 免費閱覽券 1 張', s1sub: '填寫信箱後立刻贈送免費閱覽券 1 張，剛剛看的這本書可以馬上接著看。',
          b1: '📩 填信箱領免費閱覽券 →', l1: '已經註冊過？用信箱登入',
      h2:"開始任務",s2sub:"點開任務連結並停留至少 20 秒後回到此頁面，即可獲得 5 張閱覽券與所有遊戲解鎖 7 天。每個帳號限領一次。",h3:"邀請朋友",s3sub:"每有一位朋友透過您的連結免費註冊，您就能獲得 3 張閱覽券，所有遊戲的全部難度解鎖時間再延長 24 小時。邀請人數不限。",

          ret: '剛剛看的書', cont: '繼續閱讀 →', contAria: '剛剛看的書 · 繼續閱讀' },
    de: { label: '0 Pässe · nächster Schritt', s1: '① E-Mail', s2: '② Mission', s3: '③ Freunde einladen·teilen',
          h1: '① E-Mail in 1 Sekunde eintragen → 1 Gratis-Buch-Pass', s1sub: 'Nach Eingabe Ihrer E-Mail erhalten Sie sofort 1 Gratis-Buch-Pass und können dieses Buch direkt weiterlesen.',
          b1: '📩 E-Mail eintragen & Gratis-Pass erhalten →', l1: 'Schon registriert? Mit E-Mail anmelden',
      h2:"Aufgabe starten",s2sub:"Öffnen Sie den Missionslink, bleiben Sie mindestens 20 Sekunden und kehren Sie dann auf diese Seite zurück: Sie erhalten 5 Lesepässe und 7 Tage lang freigeschaltete Spielstufen. Einmal pro Konto.",h3:"Freunde einladen",s3sub:"Für jede kostenlose Registrierung über Ihren Link erhalten Sie 3 Lesepässe. Alle Spielstufen bleiben jeweils 24 Stunden länger freigeschaltet. Sie können beliebig viele Freunde einladen.",

          ret: 'Gerade gelesen', cont: 'Weiterlesen →', contAria: 'Gerade gelesenes Buch · Weiterlesen' },
    fr: { label: '0 pass · prochaine étape', s1: '① E-mail', s2: '② Mission', s3: '③ Amis·partage',
          h1: '① E-mail en 1 seconde → 1 Pass Livre gratuit', s1sub: 'Votre e-mail saisi vous donne aussitôt 1 Pass Livre gratuit et vous continuez ce livre immédiatement.',
          b1: '📩 Saisir mon e-mail et recevoir 1 pass gratuit →', l1: 'Déjà inscrit ? Se connecter par e-mail',
      h2:"Lancer la mission",s2sub:"Ouvrez le lien de la mission, restez au moins 20 secondes, puis revenez sur cette page pour recevoir 5 pass de lecture et 7 jours de niveaux de jeu débloqués. Une seule fois par compte.",h3:"Inviter des amis",s3sub:"Chaque ami qui s’inscrit gratuitement via votre lien vous rapporte 3 pass de lecture et prolonge de 24 heures l’accès à tous les niveaux de tous les jeux. Invitez autant d’amis que vous le souhaitez.",

          ret: 'Lu à l’instant', cont: 'Continuer →', contAria: 'Livre en cours · Continuer' },
    es: { label: '0 pases · siguiente paso', s1: '① Correo', s2: '② Misión', s3: '③ Amigos·compartir',
          h1: '① Correo en 1 segundo → 1 pase de libro gratis', s1sub: 'Al poner tu correo recibes al instante 1 pase de libro gratis y sigues leyendo este libro ahora mismo.',
          b1: '📩 Poner mi correo y recibir 1 pase gratis →', l1: '¿Ya te registraste? Entrar con correo',
      h2:"Empezar misión",s2sub:"Abre el enlace de la misión, quédate al menos 20 segundos y vuelve a esta página para recibir 5 pases de lectura y 7 días con todos los niveles de juego desbloqueados. Una vez por cuenta.",h3:"Invita a tus amigos",s3sub:"Por cada amigo que se registre gratis con tu enlace, recibes 3 pases de lectura y 24 horas más de acceso a todos los niveles de todos los juegos. Puedes invitar a tantos amigos como quieras.",

          ret: 'Lo que estabas leyendo', cont: 'Seguir leyendo →', contAria: 'Libro en curso · Seguir leyendo' }
  };
  function kmfCss() {
    if (document.getElementById('km-funnel-css')) return;
    var s = document.createElement('style'); s.id = 'km-funnel-css'; s.textContent = KMF_CSS;
    (document.head || document.documentElement).appendChild(s);
  }
  document.addEventListener('click',function(e){
    var btn=e.target.closest && e.target.closest('[data-kmf-go]');
    if(!btn)return;
    var card=document.querySelector('#kp-gate-zero [data-kp-zero="'+btn.dataset.kmfGo+'"]');
    if(card) card.click();
    else if(btn.dataset.kmfGo==='c3' && window.KORENART_SUB_MODAL) KORENART_SUB_MODAL.openBuy({lang:currentLang()});
    else {
      var target=document.getElementById(btn.dataset.kmfGo==='c2'?'mz-gate-offer-friend':'mz-gate-pickle-aux');
      if(target)target.scrollIntoView({block:'start'});
    }
  });
  function kmfState() {
    var slug = state.readerSlug || (pathInfo() && pathInfo().slug) || '';
    var logged = isLoggedIn() || !!(state.member && (state.member.email || state.member.member_id || state.member.id));
    var mission = false;
    try { mission = missionAiDone() || pickleBonusLeft() >= 1; } catch (e1) {}

    var hasPass = false;
    try { hasPass = totalFreeLeft() >= 1 || window.__kmReaderUnlocked === true || isLocalUnlocked(slug); } catch (e3) {}
    try { if (typeof isAdFree === 'function' && isAdFree()) hasPass = true; } catch (e4) {}
    return { on: !hasPass, step: !logged ? 1 : (!mission ? 2 : 3), logged: logged, mission: mission, slug: slug, lang: normalizeGateLang(htmlLang()) };
  }
  function kmfBookInfo() {
    function meta(sel) { try { var m = document.querySelector(sel); return m ? String(m.getAttribute('content') || '') : ''; } catch (e) { return ''; } }
    var title = meta('meta[property="og:title"]') || meta('meta[name="twitter:title"]') || String(document.title || '');
    var cover = meta('meta[property="og:image"]') || '';
    var shortT = title.split(' — ')[0].trim() || title;
    return { title: shortT, cover: cover };
  }
  function kmfEsc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function applyGateFunnel() {
    try {
      var g = document.getElementById('mz-gate');
      if (!g) return;
      kmfCss();
      var st = kmfState();
      if (!st.on) {
        if (g.getAttribute('data-km-funnel') === 'on') {
          g.setAttribute('data-km-funnel', 'off'); g.removeAttribute('data-km-funnel-step');
        }
        return;
      }
      g.setAttribute('data-km-funnel', 'on');
      g.setAttribute('data-km-funnel-step', String(st.step));
      var host = g.querySelector('#mz-gate-invite');
      if (!host) return;
      var box = document.getElementById('km-gate-funnel');
      if (!box || box.parentNode !== host) {
        box = document.createElement('div');
        box.id = 'km-gate-funnel'; box.className = 'kmf'; box.setAttribute('data-km-gate-funnel', '1');
        box.setAttribute('role', 'region');
        host.insertBefore(box, host.firstChild);
      }
      box.style.display = '';
      var bi = kmfBookInfo();
      var sig = [st.step, st.lang, st.slug, bi.title, bi.cover].join('|');
      if (box.getAttribute('data-kmf-sig') === sig) return;
      box.setAttribute('data-kmf-sig', sig);
      var T = KMF_T[st.lang] || KMF_T.ko;
      function chip(n, cls) { return '<span class="kmf__step ' + cls + '" data-kmf-step="' + n + '">' + kmfEsc(T['s' + n]) + '</span>'; }
      var chips = chip(1, st.step === 1 ? 'is-on' : 'is-done') + '<span aria-hidden="true">→</span>' +
                  chip(2, st.step === 2 ? 'is-on' : (st.step > 2 ? 'is-done' : '')) + '<span aria-hidden="true">→</span>' +
                  chip(3, st.step === 3 ? 'is-on' : '');
      var body = '';
      if (st.step === 1) {
        body = '<b class="kmf__h">' + kmfEsc(T.h1) + '</b><p class="kmf__sub">' + kmfEsc(T.s1sub) + '</p>' +
               '<button type="button" class="kmf__btn" data-km-act="signup" data-km-lang="' + kmfEsc(st.lang) + '" data-km-slug="' + kmfEsc(st.slug) + '">' + kmfEsc(T.b1) + '</button>' +
               '<button type="button" class="kmf__link" data-km-act="find">' + kmfEsc(T.l1) + '</button>';
      } else if (st.step === 2 && window.KP_GATE_ZERO_HEADER) {
        var z2 = KP_GATE_ZERO_HEADER[st.lang] || KP_GATE_ZERO_HEADER.ko;
        body = '<b class="kmf__h">' + kmfEsc(T.h2) + '</b><p class="kmf__sub">' + kmfEsc(T.s2sub) + '</p>' +
               '<button type="button" class="kmf__btn" data-kmf-go="c1">' + kmfEsc(z2.c1.b) + '</button>' +
               '<button type="button" class="kmf__btn" data-kmf-go="c2">' + kmfEsc(z2.c2.b) + '</button>' +
               '<button type="button" class="kmf__btn" data-kmf-go="c3">' + kmfEsc(z2.c3.b) + '</button>';
      } else {
        body = '<b class="kmf__h">' + kmfEsc(T.h3) + '</b><p class="kmf__sub">' + kmfEsc(T.s3sub) + '</p>';
      }
      var ret = '<div class="kmf__ret" data-kmf-return="1">' +
        (bi.cover ? '<img class="kmf__cover" src="' + kmfEsc(bi.cover) + '" alt="">' : '') +
        '<div class="kmf__retx"><small>' + kmfEsc(T.ret) + '</small><b>' + kmfEsc(bi.title) + '</b></div>' +
        '<button type="button" class="kmf__cont" data-km-funnel-cont="1" aria-label="' + kmfEsc(T.contAria) + '">' + kmfEsc(T.cont) + '</button>' +
        '</div>';
      box.innerHTML = '<div class="kmf__steps" aria-label="' + kmfEsc(T.label) + '">' + chips + '</div>' + body + ret;
      box.setAttribute('data-km-funnel-step', String(st.step));
    } catch (e) {}
  }
  function initGateFunnel() {
    try {
      if (window.__kmGateFunnelInit) return;
      window.__kmGateFunnelInit = true;
      document.addEventListener('km:member', function () { setTimeout(applyGateFunnel, 60); });
      document.addEventListener('click', function (ev) {
        var b = ev.target && ev.target.closest ? ev.target.closest('[data-km-funnel-cont]') : null;
        if (!b) return;
        ev.preventDefault();
        var g = document.getElementById('mz-gate');
        if (!g) return;
        var x = g.querySelector('.mz-gate__x');
        if (x) { try { x.click(); } catch (e1) {} }
        try { window.scrollTo(0, 0); } catch (e2) {}
      }, true);
      var gateTimer;
      function watchGate() {
        clearInterval(gateTimer);
        if (!document.hidden) gateTimer = setInterval(applyGateFunnel, 700);
      }
      document.addEventListener('visibilitychange', watchGate);
      watchGate();
      applyGateFunnel();
    } catch (e) {}
  }

  window.KorenartMember = {
    openModal: function (view, ctx) { openModal(view, Object.assign({ lang: currentLang() }, ctx || {})); },
    refreshNav: mountNav,
    fillReferralBlocks: fillReferralBlocks,
    referralBlockHtml: referralBlockHtml,
    copyReferralLink: copyReferralLink,
    openSignup: function (ctx) { openModal("signup", Object.assign({ ref: getRef() }, ctx || {})); },
    openCoupon: function (slug, ctx) { openModal("coupon", Object.assign({ slug: slug || "", lang: currentLang() }, ctx || {})); },
    claimBook: claimBook,
    doClaimBook: doClaimBook,
    consumeClaim: consumeClaimParam,
    openFind: function (ctx) { openModal("find", Object.assign({ lang: currentLang() }, ctx || {})); },
    close: closeModal,
    mountGate: mountGate,
    refreshGates: refreshGates,
    refreshAll: refreshAll,
    getState: function () { return { token: state.token, member: state.member, access: state.access, loggedIn: isLoggedIn() }; },
    applyHeroFormVisibility: applyHeroFormVisibility,

    isAdFree: isAdFree,
    readingRewardReady: function () { return readingRewardReady(); },
    readingRewardStatus: function () { return { email: missionEmailDone(), ai: missionAiDone(), share: missionShareDone(), ready: readingRewardReady() }; },
    setSession: setSession,
    clearSession: clearSession,
    apiBase: apiBase,
    hasApi: hasApi,
    gateFunnel: function () { return kmfState(); },
    applyGateFunnel: applyGateFunnel,
    version: D.version
  };

  try {
    document.addEventListener("km:member", function () {
      var el = document.getElementById("km-uxhub");
      if (el && el.parentNode) el.parentNode.removeChild(el);
      try { mountProductHub(); } catch (e) {}
    });
  } catch (e) {}

  (function () {
    try {
      var base6 = (location.hostname && location.hostname.indexOf("gameok") >= 0) ? "https://korenart.kr" : "";
      var v6 = "?v=20261227pin51";
      if (!document.getElementById("kpin6-css")) { var l6 = document.createElement("link"); l6.id = "kpin6-css"; l6.rel = "stylesheet"; l6.href = base6 + "/store/assets/js/pin6-wire.css" + v6; (document.head || document.documentElement).appendChild(l6); }
      if (!window.KorenartPin6 && !document.getElementById("kpin6-js")) { var s6 = document.createElement("script"); s6.id = "kpin6-js"; s6.src = base6 + "/store/assets/js/pin6-wire.js?v=ka20-aa6dfab0c3fbf4c8"; s6.defer = true; document.head.appendChild(s6); }
    } catch (eKP6L) {}
  })();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  try { setTimeout(vaultFlushNotice, 1400); } catch (eVA) {}
  try { initGateFunnel(); } catch (e) {}
  /* ══ 2026-12-29 PR#103F · 막다른 도구 페이지(read/{slug}/*.html) 공용 상단 내비 바 ══
     read/{slug}/ 아래 비-index HTML 214면(98.2%)은 뒤로·메인·책 목록 링크가 전혀 없다.
     214/214 가 이미 로드하는 이 파일(member.fn1.js) 1곳에서 주입 — HTML 0줄 변경 · idempotent.
     이미 공용 헤더(#mpf)·.topbar·#mpf-tabs·a.mz-homebtn 또는 루트(/store/·/play/) 링크가 있으면 skip. */
  (function () {
    try {
      if (window.__kpBackNav) return;
      window.__kpBackNav = true;
      if (document.getElementById('kp-backnav')) return;
      var path = location.pathname;
      var m = path.match(/^\/read\/([a-z0-9-]+)\/(.+\.html)$/i);
      if (!m) return;
      if (/^index\.html$/i.test(m[2])) return;
      if (document.querySelector('meta[http-equiv="refresh" i]')) return;
      var slug = m[1];
      if (document.getElementById('mpf') || document.querySelector('.topbar, #mpf-tabs, a.mz-homebtn')) return;
      var rootRe = /^(?:https?:\/\/(?:www\.)?korenart\.kr)?\/(?:(?:store|play)\/(?:ko|en|ja|zh|de|fr|es)\/?)?(?:index\.html)?$/;
      var links = document.querySelectorAll('a[href]');
      for (var i = 0; i < links.length; i++) {
        var h = (links[i].getAttribute('href') || '').trim();
        if (rootRe.test(h)) return;
      }
      function lang() {
        var l = (document.documentElement.getAttribute('lang') || 'ko').toLowerCase();
        if (l.indexOf('kr') === 0) return 'ko';
        var mm = l.match(/^(ko|en|ja|zh|de|fr|es)/);
        return mm ? mm[1] : 'ko';
      }
      var L = {
        ko: { back: '← 뒤로', home: '🏠 메인', hub: '📖 이 책 목록' },
        en: { back: '← Back', home: '🏠 Home', hub: '📖 Book tools' },
        ja: { back: '← 戻る', home: '🏠 ホーム', hub: '📖 この本のツール' },
        zh: { back: '← 返回', home: '🏠 首頁', hub: '📖 本書工具' },
        de: { back: '← Zurück', home: '🏠 Start', hub: '📖 Buch-Tools' },
        fr: { back: '← Retour', home: '🏠 Accueil', hub: '📖 Outils du livre' },
        es: { back: '← Volver', home: '🏠 Inicio', hub: '📖 Herramientas' }
      };
      var langC = lang(); var T = L[langC] || L.ko;
      function build() {
        if (!document.body || document.getElementById('kp-backnav')) return;
        var bar = document.createElement('nav');
        bar.id = 'kp-backnav';
        bar.setAttribute('aria-label', T.home);
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'kp-bn'; b.textContent = T.back;
        b.addEventListener('click', function () {
          if (window.history && history.length > 1) history.back();
          else location.href = '/read/' + slug + '/';
        });
        var home = document.createElement('a');
        home.className = 'kp-bn kp-bn--home';
        home.href = '/store/' + langC + '/';
        home.textContent = T.home;
        var hub = document.createElement('a');
        hub.className = 'kp-bn';
        hub.href = '/read/' + slug + '/';
        hub.textContent = T.hub;
        bar.appendChild(b); bar.appendChild(home); bar.appendChild(hub);
        document.body.insertBefore(bar, document.body.firstChild);
      }
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
      else build();
    } catch (eBN) {}
  })();
})();
