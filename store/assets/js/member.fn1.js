/* ============================================================
   korenart.kr 웹스토어 — 📩 이메일 무료 등록 · 원클릭 인증/열람권 링크(v5) · 주간 뉴스레터 회원 UI (member.js)
   ------------------------------------------------------------
   · 비밀번호·로그인 없음. 이메일 주소 + 관심 분야 + 동의 2개만으로 3초 📩 이메일 무료 등록.
   · v5 절대 규칙: 복사·붙여넣기 쿠폰 코드(KRN-XXXX-XXXX) 제로 —
     이메일 안 [✅ 무료로 열기] 원클릭 링크(?claim=TOKEN → /store/{lang}/?claim=…)를 누르면
     ① 이메일 인증 + ② 무료 열람권 1장(+1) + ③ 자동 로그인이 한 번에 끝나고 해당 언어 스토어 카탈로그로 직행한다.
   · 상단 쿠폰 아이콘/배너 버튼 제거. 1명 초대 보상 1권도 같은 원클릭 링크 이메일로 받는다.
   · 스토어 카탈로그에서 표지·소개를 보고 고른 책을 1클릭으로 즉시 무료 열람(claimBook → claim_book).
   · API 주소: window.KORENART_MEMBER_API_URL (member-config.js). 비어 있으면 화면은 그대로
     동작하고 전송 시에만 "서버 준비 중" 안내가 나온다.
   · localStorage 키
       korenart_member_token_v1             세션 토큰(64hex)
       korenart_member_v1                   마지막 member 캐시(JSON)
       korenart_ref_v1                      ?ref= 추천 코드(2시간)
       korenart_member_prefill_coupon_v1    ?coupon= 쿠폰 코드
     **korenart_buycode (구 관리자 구매 코드 키) (관리자 구매 코드 잠금)은 절대 건드리지 않는다.**
   · 매직 토큰·쿠폰 코드는 URL 파라미터로만 받고 처리 후 history.replaceState로 URL에서 지운다.
   ============================================================ */
(function () {
  "use strict";
  if (window.KorenartMember) return;

  var D = window.KORENART_MEMBER_DATA || { version: "2026-12-19", interests: [], langs: {}, banner: {}, books: { redeem: {}, free: {} } };
  if (!D.langs) D.langs = {};
  if (!D.claim) D.claim = {};
  if (!D.books) D.books = { redeem: {}, free: {} };
  if (!D.books.redeem) D.books.redeem = {};
  if (!D.books.free) D.books.free = {};
  /* 이 프론트 버전(member-data.js)에 내장된 최신 동의·미리보기 문구 스냅숏 —
     서버 legal 응답이 아직 구버전 문구를 싣고 있어도 이 문구가 덮이지 않게 지킨다. */
  var BUILTIN_LANGS = {};
  try { BUILTIN_LANGS = JSON.parse(JSON.stringify(D.langs || {})); } catch (e) { BUILTIN_LANGS = {}; }

  var K = {
    token: "korenart_member_token_v1",
    member: "korenart_member_v1",
    ref: "korenart_ref_v1",
    coupon: "korenart_member_prefill_coupon_v1",
    picks: "korenart_interests_picks_v1",
    share: "korenart_share_reward_v1"
  };
  var REF_TTL_MS = 2 * 60 * 60 * 1000;

  function timeoutMs() { return Math.max(2000, Number(window.KORENART_MEMBER_API_TIMEOUT_MS) || 25000); }
  function apiBase() { return String(window.KORENART_MEMBER_API_URL || "").trim(); }
  function hasApi() { return /^https?:\/\//i.test(apiBase()); }

  /* ------------------------------------------------ storage */
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function lsDel(k) { try { localStorage.removeItem(k); } catch (e) {} }

  /* 2026-12-22 — 영구 로그인: localStorage(무만료) + 쿠키(Max-Age 365일) 이중 보관.
     localStorage 가 브라우저 정리로 비어도 쿠키의 토큰으로 자동 복구하고, 로그아웃 시 둘 다 지운다.
     서버 세션도 10년(슬라이딩 연장)이라 사용자가 직접 로그아웃하기 전에는 풀리지 않는다. */
  var TOKEN_COOKIE = "korenart_member_token_v1";
  var TOKEN_COOKIE_MAX_AGE = 31536000; /* 365일 */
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
    if (!raw) return null;
    try { var o = JSON.parse(raw); return (o && typeof o === "object") ? o : null; } catch (e) { return null; }
  }
  function readToken() { return lsGet(K.token) || ""; }
  /* localStorage 토큰이 비어 있으면 쿠키(365일)에 남은 토큰으로 복구한다 */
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
    /* 2026-12-23 셀프 추천(같은 기기에서 내 초대 코드로 재방문) 차단 — 내 코드면 무시 */
    try { if (window.KTlLoop && KTlLoop.isSelfRef && KTlLoop.isSelfRef(code)) return; } catch (eS) {}
    lsSet(K.ref, JSON.stringify({ code: code, at: Date.now() }));
  }
  function todayKey() { var d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1 < 10 ? "0" : "") + (d.getMonth() + 1) + "-" + (d.getDate() < 10 ? "0" : "") + d.getDate(); }
  /* 2026-12-23 — 링크 전하기 +1장은 하루 최대 2장 (KTlLoop 와 같은 저장소 ktl_share_day_v1 공유) */
  function shareDayInfo() {
    try { var o = JSON.parse(lsGet("ktl_share_day_v1") || "null"); if (!o || typeof o !== "object") o = { d: todayKey(), n: 0 }; if (o.d !== todayKey()) o = { d: todayKey(), n: 0 }; return o; } catch (e) { return { d: todayKey(), n: 0 }; }
  }
  function shareCapLeft() { return Math.max(0, 2 - (Number(shareDayInfo().n) || 0)); }
  function markShareUsedLocal() { var o = shareDayInfo(); o.n = Math.min(2, (Number(o.n) || 0) + 1); lsSet("ktl_share_day_v1", JSON.stringify(o)); }

  /* 관심 분야 전체 분류(19) → 서버가 저장하는 분류로 매핑.
     기존 14개는 서버 v5의 5개 분류(money/estate/exam/ai/living)로 묶어 보내고,
     2026-12-23 추가한 생태계 5개(game/fortune/benefit/shopping/community)는 자기 키 그대로 보낸다(워커 화이트리스트 확장). */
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
  /* 서버에는 5개 분류로 저장되어 있으므로, 이 브라우저에 기억해 둔 세부 선택이 같은 분류로 매핑되면
     회원 화면에서도 세부 선택을 그대로 보여 준다. */
  function memberPicks(m) {
    var srv = (m && m.interests) || [];
    var picked = readPicks(m && m.email);
    if (!picked) return srv;
    if (toServerInterests(picked).slice().sort().join(",") !== srv.slice().sort().join(",")) return srv;
    return picked;
  }

  /* ------------------------------------------------ language */
  function normLang(l) {
    l = String(l || "").toLowerCase().replace(/_/g, "-");
    if (l.indexOf("zh") === 0) return "zh";
    if (l.indexOf("ja") === 0 || l === "jp") return "ja";
    if (l.indexOf("en") === 0) return "en";
    /* 2026-12-22 — 7개국 확장: de/fr/es 도 버리지 않고 그대로 API 로 전달한다 (서버 메일·오류 문구가 현지어로 나오게) */
    if (l === "de" || l.indexOf("de-") === 0 || l === "deutsch") return "de";
    if (l === "fr" || l.indexOf("fr-") === 0 || l === "français" || l === "francais") return "fr";
    if (l === "es" || l.indexOf("es-") === 0 || l === "español" || l === "espanol") return "es";
    return "ko";
  }
  /* UI 문구 표(D.langs·X·ERR 등)는 아직 4개국뿐 — de/fr/es 는 한국어 대신 영어 표로 폴백한다 */
  function fallbackLang(lang) { return (lang === "de" || lang === "fr" || lang === "es") ? "en" : "ko"; }
  function htmlLang() { return normLang(document.documentElement.getAttribute("lang")); }
  function pathInfo() {
    var path = location.pathname;
    var info = { type: "other", lang: htmlLang(), slug: "", pLang: "" };
    var m;
    if ((m = path.match(/^\/store\/p\/(ko|en|ja|zh)\/([a-z0-9-]+?)(?:\.html)?$/))) {
      info.type = "product"; info.pLang = m[1]; info.lang = m[1]; info.slug = m[2]; return info;
    }
    if ((m = path.match(/^\/read\/([a-z0-9-]+)\/(?:index\.html)?$/))) {
      info.type = "reader"; info.slug = m[1]; return info;
    }
    if (/^\/store\/member(?:\/index\.html)?\/?$/.test(path)) { info.type = "member"; return info; }
    if (/^\/store\/(?:index\.html)?$/.test(path) || /^\/store\/(ko|en|ja|zh)\/(?:index\.html)?$/.test(path) || path === "/" || path === "/index.html") {
      info.type = "main";
      if ((m = path.match(/^\/store\/(ko|en|ja|zh)\//))) info.lang = m[1];
      return info;
    }
    return info;
  }
  /* 2026-12-23 — 슬러그 불일치 보정: PDP 슬러그(cert-baking-craftsman)와 리더 슬러그(baking-craftsman,
     ai-workflow-en 등)가 다른 226종에서 리더 주소·로컬 열람 표시를 리더 슬러그 기준으로 맞춘다.
     상세 페이지의 '무료 보기' 링크(.pdp-hero__cta--free)의 /read/<read_slug>/ 에서 리더 슬러그를 읽는다. */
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
  function isLocalUnlocked(slug) {
    if (pickleUnlockedSlug(slug)) return true;
    var rs = readerSlugFor(slug);
    return rs !== slug && pickleUnlockedSlug(rs);
  }
  function currentLang() {
    var i = pathInfo();
    if (i.pLang) return i.pLang;
    if (i.type === "member" && state.memberLang) return state.memberLang;
    return htmlLang();
  }

  function T(lang) { return D.langs[lang] || D.langs[fallbackLang(lang)] || D.langs.ko || { ui: {} }; }
  function UI(lang) { return T(lang).ui || {}; }
  function bannerFor(lang) { return (D.banner && (D.banner[lang] || D.banner[fallbackLang(lang)] || D.banner.ko)) || ""; }

  /* ------------------------------------------------ extra copy (4개국어) */
  var X = {
    done_big: {
      ko: "✅ 등록 완료! 무료 열람권 1장이 바로 지급됐어요",
      en: "✅ Sign-up complete! 1 free book credit is yours right now",
      ja: "✅ 登録完了！無料閲覧券1枚がすぐ付与されました",
      zh: "✅ 註冊完成！免費閱覽券 1 張已立即贈送"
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
      ko: "🎁 바로 1권 무료 받기",
      en: "🎁 Get 1 book free — right now",
      ja: "🎁 今すぐ1冊無料で受け取る",
      zh: "🎁 立即免費領取 1 本"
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
      ko: "이메일을 등록하거나 로그인하시면 나만의 추천 링크를 바로 복사할 수 있어요! (초대한 나도 1권 · 친구도 1권 무료)",
      en: "Sign up or log in with your email to copy your own referral link right away! (You get 1 free book · your friend gets 1 free book)",
      ja: "メールで登録またはログインすると、ご自分専用の紹介リンクをすぐにコピーできます！（招待したあなたも1冊・友だちも1冊無料）",
      zh: "完成電子郵件註冊或登入後，就能立即複製專屬您的推薦連結！（邀請的您也免費 1 本・朋友也免費 1 本）"
    },
    keep_credits_hint: {
      ko: "이 브라우저에만 저장해 두면 기기를 바꾸거나 브라우저를 정리할 때 열람권이 사라질 수 있어요. 이메일 한 줄이면 내 열람권과 혜택을 평생 안전하게 보관하고, 어디서든 이어서 쓸 수 있습니다.",
      en: "Saved only in this browser, your passes can disappear when you switch devices or tidy up your browser. Add one line of email and your passes and perks stay safe for good — ready to pick up again anywhere.",
      ja: "このブラウザだけに保存していると、機種変更やブラウザの整理で閲覧券が消えてしまうことがあります。メールアドレスを1行入れておけば、閲覧券と特典を一生ものとして安全に保管でき、どの端末からでも続きを使えます。",
      zh: "只存在這個瀏覽器裡，換手機或清理瀏覽器時，閱覽券可能就會不見。只要留一行 Email，就能把閱覽券和優惠永久妥善保存，到哪裡都能接著用。"
    },
    keep_credits_btn: {
      ko: "이메일 한 줄로 평생 보관하고 +1장 받기",
      en: "Keep my passes for good with one email (+1 pass)",
      ja: "メール1行でずっと保管して＋1枚もらう",
      zh: "留一行 Email 永久保存，再拿 +1 張"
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
      ko: "① 이메일 1초 등록 시 내 초대 링크 즉시 발급 → ② 링크 복사·메신저·문자(SMS) 버튼으로 전달 → ③ 친구도 1권 + 나도 1권 무료!",
      en: "① Sign up with your email in 1 second → your invite link is issued instantly → ② Send it with the copy · messenger · SMS buttons → ③ Your friend gets 1 book + you get 1 book free!",
      ja: "① メールを1秒登録すると招待リンクがすぐ発行 → ② コピー・メッセンジャー・SMSボタンで送る → ③ 友だちも1冊＋あなたも1冊無料！",
      zh: "① 填寫電子郵件 1 秒註冊，我的邀請連結立即發放 → ② 用複製・通訊軟體・簡訊按鈕傳送 → ③ 朋友免費 1 本＋我也免費 1 本！"
    },
    gate_code_label: {
      ko: "🔗 내 초대 링크 — 친구에게 이 링크를 보내세요",
      en: "🔗 My invite link — send this link to your friend",
      ja: "🔗 あなたの招待リンク — 友だちにこのリンクを送ってください",
      zh: "🔗 我的邀請連結 — 把這個連結傳給朋友"
    },
    gate_link_label: {
      ko: "🔗 내 초대 링크 — 친구가 이 링크로 등록하면 친구도 1권 + 나도 1권!",
      en: "🔗 My invite link — when your friend signs up with this link, they get 1 book + you get 1 book!",
      ja: "🔗 あなたの招待リンク — 友だちがこのリンクから登録すると友だちも1冊＋あなたも1冊！",
      zh: "🔗 我的邀請連結 — 朋友用這個連結註冊，朋友 1 本＋我也 1 本！"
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
      ko: "📩 이메일만 넣으면 바로 1권 무료",
      en: "📩 Enter your email — 1 free book instantly",
      ja: "📩 メールを入れるだけ、すぐ1冊無料",
      zh: "📩 只要填信箱，馬上免費 1 本"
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
      ko: "💌 내 초대 링크 — 원클릭 복사하거나 바로 공유하세요 (친구도 1권 + 나도 1권!)",
      en: "💌 My invite link — one-click copy or share (friend gets 1 book + you get 1 book!)",
      ja: "💌 あなたの招待リンク — ワンクリックでコピー・共有（友だちも1冊＋あなたも1冊！）",
      zh: "💌 您的邀請連結 — 一鍵複製或分享（朋友 1 本＋您 1 本！）"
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
  /* 2026-12-23 UX 감사 ①-2 — de·fr·es 회원 페이지·모달·오류 문구 (X 표에 없는 언어는 이 표에서 채운다) */
  (function () {
    var X7 = {"de": {"signup_now": "🎁 Jetzt 1 Buch gratis sichern", "opt_summary": "Sprache wählen (optional)", "email_login": "Per E-Mail anmelden", "have_member_short": "Bereits kostenloses Mitglied?", "privacy_link": "Datenschutzerklärung", "referral_terms_link": "Empfehlungsbedingungen", "close": "Schließen", "back": "← Zurück", "need_email": "Bitte prüfen Sie Ihre E-Mail-Adresse.", "need_interests": "Bitte wählen Sie mindestens 1 Interesse.", "need_consents": "Sowohl die Datenschutz- als auch die Newsletter-Einwilligung sind erforderlich.", "service_pending": "Der Dienst für die kostenlose E-Mail-Registrierung wird gerade vorbereitet. Bitte versuchen Sie es in Kürze erneut.", "net_error": "Bitte prüfen Sie Ihre Internetverbindung und versuchen Sie es erneut.", "timeout_error": "Die Antwort dauert zu lange. Bitte versuchen Sie es erneut.", "copied_done": "Kopiert!", "copy_my_link": "Meinen Einladungslink kopieren", "open_book": "📖 Buch öffnen", "email_signup_instead": "📩 E-Mail eintragen — sofort 1 Buch gratis", "save": "Speichern", "newsletter_title": "Wöchentlicher Newsletter", "find_sent_title": "📬 Bitte prüfen Sie Ihr Postfach", "share_copy": "🔗 Link kopieren", "share_web": "📱 Teilen", "share_sms": "💬 SMS senden", "coupon_title": "🎟️ Ein Buch mit Ihrem Gratis-Gutscheincode öffnen", "coupon_label": "Gutscheincode", "coupon_apply": "Gutschein einlösen und kostenlos öffnen", "coupon_book": "Buch für diesen Gutschein", "coupon_pick": "Buch wählen", "coupon_open": "🎟️ Gratis-Gutschein nutzen", "coupon_modal_sub": "Geben Sie den Gratis-Gutscheincode aus Ihrer E-Mail ein und wählen Sie ein Buch — es öffnet sich sofort kostenlos.", "coupon_search_ph": "Nach Buchtitel suchen (optional)", "coupon_current_book": "aktuelles Buch", "coupon_need_book": "Bitte wählen Sie das Buch, das Sie mit diesem Gutschein öffnen möchten.", "coupon_success": "Gutschein eingelöst — dieses Buch ist jetzt kostenlos freigeschaltet!", "coupon_working": "Wird geprüft …", "need_coupon": "Bitte prüfen Sie den Gutscheincode. (z. B. KRN-AB12-CD34)", "done_big": "✅ Registrierung abgeschlossen! 1 Gratis-Buch-Pass ist sofort für Sie reserviert", "keep_credits_hint": "Nur in diesem Browser gespeichert, können Ihre Pässe beim Gerätewechsel oder Aufräumen des Browsers verloren gehen. Mit einer Zeile E-Mail bleiben Pässe und Vorteile dauerhaft sicher — auf jedem Gerät weiter nutzbar.", "keep_credits_btn": "Mit einer E-Mail dauerhaft speichern und +1 Pass erhalten", "nav_credit": "🎟️ Gratis-Buch-Pässe (beliebiger Titel): {N}", "gate_steps": "① E-Mail in 1 Sekunde registrieren → Einladungslink sofort verfügbar → ② Mit Kopieren · Messenger · SMS senden → ③ Freund erhält 1 Buch + Sie erhalten 1 Buch gratis!", "gate_code_label": "🔗 Mein Einladungslink — senden Sie diesen Link an Ihren Freund", "gate_link_label": "🔗 Mein Einladungslink — meldet sich Ihr Freund über diesen Link an, erhält er 1 Buch + Sie erhalten 1 Buch!", "gate_sms": "SMS", "gate_share_label": "💌 Mein Einladungslink — mit einem Klick kopieren oder direkt teilen (Freund erhält 1 Buch + Sie erhalten 1 Buch!)", "signup_retry_fail": "⚠️ Ihre Registrierung ist noch nicht abgeschlossen — tippen Sie unten erneut auf die Schaltfläche", "signup_retry_btn": "🔄 Erneut versuchen", "share": "Teilen", "find_result_note": "Tippen Sie auf den Magic Link in der E-Mail, um Ihren Einladungslink und Ihre Gratis-Pässe sofort zu sehen.", "magic_login_ok": "✅ Sie sind angemeldet — Empfehlungscode, Gratis-Pässe und freigeschaltete Bücher wurden geladen.", "magic_login_error": "Dieser Magic Link ist abgelaufen oder ungültig. Bitte fordern Sie per E-Mail einen neuen an."}, "fr": {"signup_now": "🎁 Recevoir 1 livre gratuit tout de suite", "opt_summary": "Choisir la langue (facultatif)", "email_login": "Connexion par e-mail", "have_member_short": "Déjà membre gratuit ?", "privacy_link": "Politique de confidentialité", "referral_terms_link": "Conditions de parrainage", "close": "Fermer", "back": "← Retour", "need_email": "Veuillez vérifier votre adresse e-mail.", "need_interests": "Veuillez choisir au moins 1 centre d’intérêt.", "need_consents": "Le consentement à la confidentialité et celui à la lettre d’information sont tous deux requis.", "service_pending": "Le service d’inscription e-mail gratuite est en préparation. Revenez dans un instant.", "net_error": "Veuillez vérifier votre connexion Internet et réessayer.", "timeout_error": "La réponse prend trop de temps. Veuillez réessayer.", "copied_done": "Copié !", "copy_my_link": "Copier mon lien d’invitation", "open_book": "📖 Ouvrir le livre", "email_signup_instead": "📩 Saisissez votre e-mail — 1 livre gratuit tout de suite", "save": "Enregistrer", "newsletter_title": "Lettre d’information hebdomadaire", "find_sent_title": "📬 Veuillez vérifier votre boîte de réception", "share_copy": "🔗 Copier le lien", "share_web": "📱 Partager", "share_sms": "💬 Envoyer un SMS", "coupon_title": "🎟️ Ouvrir un livre avec votre code promo gratuit", "coupon_label": "Code promo", "coupon_apply": "Appliquer le code et ouvrir gratuitement", "coupon_book": "Livre à débloquer avec ce code", "coupon_pick": "Choisir un livre", "coupon_open": "🎟️ Utiliser un code promo gratuit", "coupon_modal_sub": "Saisissez le code promo gratuit reçu par e-mail et choisissez un livre : il s’ouvre gratuitement tout de suite.", "coupon_search_ph": "Rechercher par titre de livre (facultatif)", "coupon_current_book": "livre actuel", "coupon_need_book": "Veuillez choisir le livre à débloquer avec ce code.", "coupon_success": "Code appliqué — ce livre est maintenant débloqué gratuitement !", "coupon_working": "Vérification…", "need_coupon": "Veuillez vérifier le code promo. (ex. : KRN-AB12-CD34)", "done_big": "✅ Inscription terminée ! 1 crédit livre gratuit est à vous tout de suite", "keep_credits_hint": "Enregistrés uniquement dans ce navigateur, vos crédits peuvent disparaître si vous changez d’appareil ou nettoyez votre navigateur. Avec une ligne d’e-mail, vos crédits et avantages restent en sécurité pour toujours — utilisables partout.", "keep_credits_btn": "Conserver pour toujours avec un e-mail (+1 crédit)", "nav_credit": "🎟️ Crédits livres gratuits (titre au choix) : {N}", "gate_steps": "① Inscription e-mail en 1 seconde → lien d’invitation émis immédiatement → ② Envoyez-le avec les boutons copier · messagerie · SMS → ③ Votre ami reçoit 1 livre + vous recevez 1 livre gratuit !", "gate_code_label": "🔗 Mon lien d’invitation — envoyez ce lien à votre ami", "gate_link_label": "🔗 Mon lien d’invitation — si votre ami s’inscrit avec ce lien, il reçoit 1 livre + vous recevez 1 livre !", "gate_sms": "SMS", "gate_share_label": "💌 Mon lien d’invitation — copiez en un clic ou partagez (votre ami reçoit 1 livre + vous recevez 1 livre !)", "signup_retry_fail": "⚠️ Votre inscription n’est pas encore terminée — touchez le bouton ci-dessous pour réessayer", "signup_retry_btn": "🔄 Réessayer", "share": "Partager", "find_result_note": "Touchez le lien magique dans l’e-mail pour voir tout de suite votre lien d’invitation et vos crédits gratuits.", "magic_login_ok": "✅ Vous êtes connecté — votre code de parrainage, vos crédits gratuits et vos livres débloqués sont chargés.", "magic_login_error": "Ce lien magique a expiré ou n’est pas valide. Veuillez en demander un nouveau par e-mail."}, "es": {"signup_now": "🎁 Recibir 1 libro gratis ahora mismo", "opt_summary": "Elegir idioma (opcional)", "email_login": "Iniciar sesión con correo", "have_member_short": "¿Ya eres miembro gratis?", "privacy_link": "Política de privacidad", "referral_terms_link": "Condiciones de referidos", "close": "Cerrar", "back": "← Volver", "need_email": "Comprueba tu dirección de correo electrónico.", "need_interests": "Elige al menos 1 interés.", "need_consents": "Son necesarios tanto el consentimiento de privacidad como el del boletín.", "service_pending": "El servicio de registro gratis por correo se está preparando. Vuelve en un momento.", "net_error": "Comprueba tu conexión a internet e inténtalo de nuevo.", "timeout_error": "La respuesta está tardando demasiado. Inténtalo de nuevo.", "copied_done": "¡Copiado!", "copy_my_link": "Copiar mi enlace de invitación", "open_book": "📖 Abrir el libro", "email_signup_instead": "📩 Escribe tu correo — 1 libro gratis al instante", "save": "Guardar", "newsletter_title": "Boletín semanal", "find_sent_title": "📬 Revisa tu bandeja de entrada", "share_copy": "🔗 Copiar enlace", "share_web": "📱 Compartir", "share_sms": "💬 Enviar SMS", "coupon_title": "🎟️ Abrir un libro con tu código de cupón gratis", "coupon_label": "Código de cupón", "coupon_apply": "Aplicar cupón y abrir gratis", "coupon_book": "Libro que abrir con este cupón", "coupon_pick": "Elegir libro", "coupon_open": "🎟️ Usar cupón gratis", "coupon_modal_sub": "Introduce el código de cupón gratis que recibiste por correo y elige un libro: se abre gratis al instante.", "coupon_search_ph": "Buscar por título del libro (opcional)", "coupon_current_book": "libro actual", "coupon_need_book": "Elige el libro que quieres abrir con este cupón.", "coupon_success": "Cupón aplicado — ¡este libro ya está desbloqueado gratis!", "coupon_working": "Comprobando…", "need_coupon": "Revisa el código de cupón. (p. ej., KRN-AB12-CD34)", "done_big": "✅ ¡Registro completado! 1 pase de libro gratis es tuyo ahora mismo", "keep_credits_hint": "Guardados solo en este navegador, tus pases pueden perderse si cambias de dispositivo o limpias el navegador. Con una línea de correo, tus pases y ventajas quedan a salvo para siempre, disponibles en cualquier lugar.", "keep_credits_btn": "Conservar para siempre con un correo (+1 pase)", "nav_credit": "🎟️ Pases de libro gratis (cualquier título): {N}", "gate_steps": "① Registro con correo en 1 segundo → enlace de invitación al instante → ② Envíalo con los botones copiar · mensajería · SMS → ③ ¡Tu amigo recibe 1 libro + tú recibes 1 libro gratis!", "gate_code_label": "🔗 Mi enlace de invitación — envía este enlace a tu amigo", "gate_link_label": "🔗 Mi enlace de invitación — si tu amigo se registra con este enlace, recibe 1 libro + tú recibes 1 libro", "gate_sms": "SMS", "gate_share_label": "💌 Mi enlace de invitación — copia con un clic o comparte (¡tu amigo recibe 1 libro + tú recibes 1 libro!)", "signup_retry_fail": "⚠️ Tu registro aún no se ha completado — pulsa el botón de abajo para intentarlo de nuevo", "signup_retry_btn": "🔄 Intentar de nuevo", "share": "Compartir", "find_result_note": "Pulsa el enlace mágico del correo para ver al instante tu enlace de invitación y tus pases gratis.", "magic_login_ok": "✅ Sesión iniciada — tu código de referido, tus pases gratis y tus libros desbloqueados ya están cargados.", "magic_login_error": "Este enlace mágico ha caducado o no es válido. Solicita uno nuevo por correo."}};
    Object.keys(X7).forEach(function (lg) {
      Object.keys(X7[lg]).forEach(function (k) { if (X[k]) X[k][lg] = X7[lg][k]; else X[k] = { ko: X7[lg][k] }; });
    });
  })();
  function x(key, lang) { return (X[key] && (X[key][lang] || X[key][fallbackLang(lang)] || X[key].ko)) || ""; }

  /* v5 원클릭 인증/열람 문구 — member-data.js 의 D.claim[lang] 에서 읽는다(없으면 X 표로 폴백) */
  var XFALL = {
    credits_banner: {
      ko: "🎁 무료 열람권 {N}장이 준비됐어요! 아래에서 표지를 보고 원하는 책을 고르면 바로 무료로 열립니다",
      en: "🎁 Your free book credits ({N}) are ready! Look at the covers below and pick the book you want — it opens free right away",
      ja: "🎁 無料閲覧券 {N}枚の準備ができました！下の表紙を見て、読みたい本を選んで押すとすぐに無料で開けます",
      zh: "🎁 免費閱覽券 {N} 張已準備好！看下方封面，選擇想看的書就能立即免費開啟"
    },
    signup_guide_title: { ko: "🎉 이메일 등록 완료 — 무료 열람권 1장이 바로 지급됐어요", en: "🎉 Sign-up complete — 1 free book credit is added right now", ja: "🎉 登録完了 — 無料閲覧券1枚がすぐ付与されました", zh: "🎉 註冊完成 — 免費閱覽券 1 張已立即贈送" },
    signup_step1: { ko: "① 상단 🎫 1장 배지가 뜨면 준비 끝", en: "① Look for the 🎫 1 badge at the top", ja: "① 画面上部に 🎫 1枚 のバッジが出れば準備完了", zh: "① 頁面上方出現 🎫 1 張 徽章就完成了" },
    signup_step2: { ko: "② 스토어에서 원하는 책 아무거나 고르기", en: "② Pick any book you like in the store", ja: "② ストアで好きな本を選ぶ", zh: "② 在書店任選想看的書" },
    signup_step3: { ko: "③ [이 책 바로 열기] 한 번 누르면 바로 읽기", en: "③ Tap [Open this book] once and start reading", ja: "③ ［この本をすぐ開く］を1回押せばすぐ読めます", zh: "③ 點一次［立即開啟本書］就能馬上閱讀" },
    signup_guide_spam: { ko: "메일함을 갈 필요 없습니다. 열람권은 이 브라우저에 바로 지급되어, 원하는 책 1권을 한 번에 열 수 있어요.", en: "No need to check your inbox. Your credit is added to this browser instantly, so you can open any 1 book in one tap.", ja: "受信箱を見に行く必要はありません。閲覧券はこのブラウザにすぐ付与され、好きな本1冊をワンタップで開けます。", zh: "不必查看信箱。閱覽券已立即存入這個瀏覽器，任選 1 本書一點即可打開。" },
    claim_book_btn: { ko: "🎁 내 무료 열람권({N}장)으로 이 책 바로 무료 열기", en: "🎁 Open this book free with my credit ({N})", ja: "🎁 私の無料閲覧券（{N}枚）でこの本を今すぐ無料で開く", zh: "🎁 用我的免費閱覽券（{N} 張）立即免費開啟這本書" },
    ref_welcome_title: { ko: "🎉 친구 초대 링크로 오셨어요 · 100% 무료 — 무료 열람권 바로 +1장!", en: "🎉 You're here by a friend's invite · 100% free — 1 free book pass, right now!", ja: "🎉 友だちの招待リンクから来られました · 100% 無料 — 無料閲覧券をすぐ+1枚！", zh: "🎉 您由朋友的邀請連結而來 · 100% 免費 — 免費閱覽券立刻 +1 張！" },
    ref_welcome_btn: { ko: "🎁 이메일 넣고 바로 +1장 받기 →", en: "🎁 Enter your email and get +1 pass now →", ja: "🎁 メールを入れてすぐ +1枚もらう →", zh: "🎁 填信箱立刻拿 +1 張 →" },
    ref_welcome_note: { ko: "이메일을 넣으면 무료 열람권 1장이 그 자리에서 바로 지급되고, 초대해 준 친구도 1권 무료로 열립니다.", en: "Enter your email and your 1 free book credit is added on the spot — the friend who invited you also gets a book free.", ja: "メールアドレスを入れると無料閲覧券1枚がその場ですぐ付与され、招待した友だちも1冊無料で読めます。", zh: "填入信箱，免費閱覽券 1 張立即當場贈送，邀請您的朋友也能免費讀 1 本。" },
    both_title: { ko: "🎁 공유 버튼으로 친구에게 전하면 바로 책 1권 무료(하루 최대 2장)! 친구가 이메일 등록(가입 완료)하면 친구도 1권 무료 + 나도 3권 더!", en: "🎁 Share with a friend using the buttons → 1 free book right away (max 2 a day)! When your friend completes email sign-up, your friend gets 1 free book + you get 3 more!", ja: "🎁 シェアボタンで友だちに送るとすぐ1冊無料（1日最大2枚）！友だちがメール登録（登録完了）すると友だちも1冊無料＋あなたにはさらに3冊！", zh: "🎁 用分享按鈕傳給朋友立刻多 1 本書（每天最多 2 張）！朋友完成信箱註冊（註冊完成）後，朋友免費 1 本＋您再獲得 3 本！" },
    both_body: {
      ko: "이메일만 넣으면 무료 열람권 1장이 바로 지급됩니다 — 메일함을 갈 필요 없이 그 자리에서 원하는 책 1권을 한 번에 열어 보세요. 친구에게 카톡·라인으로 전하기만 해도 책 1권을 무료로 더 보실 수 있고(하루 최대 2장!), 친구가 들어와 이메일 등록(가입 완료)까지 하면 3권을 더 드립니다!",
      en: "Just enter your email — 1 free book credit is added instantly, and you can open any book right there without visiting your inbox. Just send your link to a friend on WhatsApp · LINE — 1 more free book each time (up to 2 a day)! When your friend opens it and completes email sign-up, you get 3 more free books!",
      ja: "メールアドレスを入れるだけで、無料閲覧券1枚がすぐ付与 — 受信箱を見に行かずともその場で好きな本1冊を開けます。友だちに LINE・カカオトークで送るだけでも1冊ふえます（1日最大2枚）！友だちがリンクを開いてメール登録（登録完了）してくれたら、さらに3冊プレゼント！",
      zh: "只要填信箱，免費閱覽券 1 張立即贈送 — 不必去收件匣，當場任選 1 本書直接打開。把連結傳給朋友（LINE、WhatsApp 都可以）就能多 1 本（每天最多 2 張）！朋友點開並完成信箱註冊（註冊完成），再送您 3 本書！"
    },
    viral_share_title: { ko: "친구에게 카톡·라인으로 전하기만 해도 책 1권을 무료로 더 보실 수 있어요 (하루 최대 2장)! 친구가 들어와 이메일 등록(가입 완료)까지 하면 3권을 더 드립니다!", en: "Just send your link to a friend on WhatsApp · LINE — 1 more free book each time (up to 2 a day)! When your friend opens it and completes email sign-up, 3 more free books!", ja: "友だちに LINE・カカオトークで送るだけで無料で読める本が1冊ふえます（1日最大2枚）！友だちがリンクを開いてメール登録（登録完了）してくれたら、さらに3冊！", zh: "只要把連結傳給朋友（LINE、WhatsApp 都可以），就多免費看 1 本書（每天最多 2 張）！朋友點開並完成信箱註冊（註冊完成），再送您 3 本書！" },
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
    free_reader_share_title: { ko: "친구에게 전하기만 해도 +1장(하루 최대 2장) · 친구 가입 시 +3장!", en: "Share with a friend for +1 free book (max 2 a day) · +3 more when they sign up!", ja: "友だちに送るだけで+1枚（1日最大2枚）· 友だち登録でさらに+3枚！", zh: "傳給朋友就多+1本（每天最多 2 張）· 朋友完成註冊再送+3本！" },
    no_credits_hint2: { ko: "아직 무료 열람권이 없어요. 이메일을 등록하면 바로 1장, 공유 버튼으로 친구에게 전하면 바로 1장(하루 최대 2장), 친구가 이메일 등록(가입 완료)하면 3장 더!", en: "No free credits yet. Sign up with email to get 1 instantly, or share your invite link → 1 free book right away (max 2 a day), and 3 more when your friend completes email sign-up!", ja: "無料閲覧券はまだありません。メール登録ですぐ1枚、シェアボタンで友だちに送るとすぐ1枚（1日最大2枚）、友だちがメール登録（登録完了）するとさらに3枚！", zh: "還沒有免費閱覽券。信箱註冊立刻 +1 張，或用分享按鈕傳給朋友立刻 +1 張（每天最多 2 張），朋友完成信箱註冊再 +3 張！" }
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
      ALREADY_UNLOCKED: "이미 무료 열람권으로 열어 둔 책입니다.", NO_CREDITS: "무료 열람권이 없습니다. 친구 1명을 초대하면 1장이 생깁니다.",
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
      ALREADY_UNLOCKED: "This book is already unlocked with a credit.", NO_CREDITS: "You have no free credits. Invite one friend to get one.",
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
      ALREADY_UNLOCKED: "すでに閲覧券で開いた本です。", NO_CREDITS: "無料閲覧券がありません。友だち1名を紹介すると1枚もらえます。",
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
      ALREADY_UNLOCKED: "此書已以免費閱覽券開啟。", NO_CREDITS: "目前沒有免費閱覽券。推薦 1 位朋友即可獲得 1 張。",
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
      ALREADY_UNLOCKED: "Dieses Buch ist bereits mit einem Pass freigeschaltet.", NO_CREDITS: "Sie haben keine Gratis-Pässe. Laden Sie einen Freund ein, um einen zu erhalten.",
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
      ALREADY_UNLOCKED: "Ce livre est déjà débloqué avec un crédit.", NO_CREDITS: "Vous n’avez pas de crédit gratuit. Invitez un ami pour en obtenir un.",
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
      ALREADY_UNLOCKED: "Este libro ya está desbloqueado con un pase.", NO_CREDITS: "No tienes pases gratis. Invita a un amigo para conseguir uno.",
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

  /* ------------------------------------------------ dom utils */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* ------------------------------------------------ state */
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
  function isLoggedIn() { return !!(state.token && state.member); }
  /* 무광고 구독(ad_free) — 회원 API member.ad_free === true 면 사이트 전체 광고·AI 미션·잠금 게이트를 100% 숨긴다 (2026-12-21) */
  function isAdFree() {
    var m = state.member;
    if (!m) return false;
    if (m.ad_free === true) return true;
    if (m.ad_free === false) return false;
    var t = m.ad_free_until ? Date.parse(m.ad_free_until) : 0;
    return isFinite(t) && t > Date.now();
  }

  /* ::KP_INSTALL_REWARD_20261223:: 24h 광고 없음 체험 — 배너·이메일 입력폼 숨김에만 사용 (유료 잠금해제·isAdFree 반환값은 그대로) */
  function adFreeTrialOn() { try { return !!(window.KPAdTrial && window.KPAdTrial.active()); } catch (e) { return false; } }
  function emitMember() {
    try { document.dispatchEvent(new CustomEvent("km:member", { detail: { member: state.member, token: state.token } })); } catch (e) {}
  }
  function setSession(token, member) {
    if (token) { state.token = token; lsSet(K.token, token); rememberTokenCookie(token); }
    if (member) { state.member = member; lsSet(K.member, JSON.stringify(member)); }
    try { vaultSyncMember(member); } catch (eV) {}
    emitMember();
    /* KPB_PIN6 — 세션 저장 직후 */
    try { if (window.KorenartPin6 && typeof window.KorenartPin6.onSession === "function") window.KorenartPin6.onSession(token, member); } catch (eKP6) {}
  }
  function clearSession() {
    state.token = ""; state.member = null; state.access = null;
    state.myBooks = null; state.myBooksLoading = false; state.myBooksTried = false;
    lsDel(K.token); lsDel(K.member); lsDel(K.ref); lsDel(K.coupon); lsDel(K.picks);
    /* 2026-12-22 — 게임(play) 게이트가 같은 origin 에 저장하는 토큰·이메일도 함께 지워 완전한 로그아웃 */
    try { lsDel("knplay_member_email_v1"); lsDel("knplay_token_v1"); } catch (e) {}
    try { forgetTokenCookie(); } catch (e) {}
    try {
      if (window.KorenartGate && typeof window.KorenartGate.refresh === "function") window.KorenartGate.refresh();
    } catch (e) {}
    emitMember();
  }

  /* ------------------------------------------------ API */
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
      var body = JSON.stringify(Object.assign({ action: action }, payload || {}));
      var ctrl = null, timer = null;
      try { if (window.AbortController) ctrl = new AbortController(); } catch (e) {}
      if (ctrl) timer = setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, timeoutMs());
      var opts = { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: body, redirect: "follow" };
      if (ctrl) opts.signal = ctrl.signal;
      fetch(apiBase(), opts).then(function (r) {
        return r.text().then(function (t) {
          var j = null; try { j = JSON.parse(t); } catch (e) {}
          return j;
        });
      }).then(function (j) {
        if (timer) clearTimeout(timer);
        if (!j || typeof j !== "object") { reject({ code: "SERVER_ERROR" }); return; }
        if (j.ok === true) resolve(j.data || {});
        else reject(j.error || { code: "SERVER_ERROR" });
      }).catch(function (err) {
        if (timer) clearTimeout(timer);
        var ename = err && err.name;
        var emsg = String((err && err.message) || "");
        if (ename === "AbortError" || ename === "TimeoutError" || /aborted|abort/i.test(emsg)) { reject({ code: "TIMEOUT" }); return; }
        if (err && typeof err.code === "string" && err.code) reject(err);
        else reject({ code: "NETWORK" });
      });
    });
  }

  /* 이메일 무료 등록(signup) — TIMEOUT·NETWORK 이면 즉시 1회 자동 재시도.
     재시도에서 EMAIL_EXISTS 가 돌아오면(앞 요청이 이미 서버에서 처리됨) resend_magic_link 를 자동 호출해
     '등록 완료' 화면으로 이어 준다. 두 번 모두 실패하면 호출부가 경고 + [다시 시도하기] 버튼을 보여 준다. */
  function apiSignupWithRetry(payload) {
    function once() { return apiPost("signup", payload); }
    function resend() {
      var p2 = { email: payload.email, lang: payload.lang };
      return apiPost("resend_magic_link", p2).catch(function () {
        return apiPost("request_magic_link", p2).catch(function () { return { sent: true }; });
      });
    }
    return once().catch(function (e) {
      var code = e && e.code;
      if (code !== "TIMEOUT" && code !== "NETWORK") throw e;
      return once().catch(function (e2) {
        if (e2 && e2.code === "EMAIL_EXISTS") {
          return resend().then(function (r) { return { resent: true, email: payload.email, resendResult: r || {} }; });
        }
        throw e2;
      });
    });
  }
  /* 2회 모두 실패한 예외 상황 — 경고 문구 + 원클릭 [다시 시도하기] 버튼 */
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

  /* 옵션: legal을 한 번 받아 두면 문구·약관이 서버 최신본으로 갱신된다(실패해도 내장 문구 사용). */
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
      /* 서버 legal이 아직 새 문구(등록일로부터 7일마다(주 1회) 자동 발송 · 앞 20% 미리보기)를 싣지 않았어도
         이 프론트(member-data.js)의 최신 동의·미리보기 문구가 덮이지 않게 유지한다. */
      var bl = BUILTIN_LANGS[lang] || {};
      if (bl.consent_newsletter) cur.consent_newsletter = bl.consent_newsletter;
      if (bl.ui && bl.ui.reader_btn) cur.ui.reader_btn = bl.ui.reader_btn;
      D.langs[lang] = cur;
      if (state.modalOpen && (state.modalView === "signup" || state.modalView === "privacy" || state.modalView === "terms")) renderModal();
    }).catch(function () {});
  }

  /* ------------------------------------------------ toast / copy / share */
  var toastTimer = null;
  /* ══════════ WAVE15.5 (#75497) — 열람권 해금·단권 소장 즉시「내 보관함」자동 보관 + 2중 안내 ══════════
     · 기기 즉시 localStorage kn_vault_items_v1_<lang> 에 unlock_method: 'ticket' | 'owned' 로 저장
     · 로그인 상태면 D1 /api/vault/items 에도 best-effort 동기화
     · 안내는 사이트 토스트(km-toast) + 반려친구(강아지) 말풍선(korenPetBubble.say) 둘 다 — 7개국 현지어
     · 페이지 이동이 끼면 sessionStorage pending 으로 넘겨 다음 페이지에서 1회 표시 */
  var VAULT_K = 'kn_vault_items_v1_';
  var VAULT_HID = 'kn_vault_hidden_v1_';
  var VAULT_PEND = 'kn_vault_notify_v1';
  var VAULT_NOTICE = {
    ko: '내 보관함에 자동 저장됐어요! 언제든 다시 열어 보실 수 있어요',
    en: 'Saved to My Vault automatically! You can reopen it anytime',
    ja: 'マイ保管庫に自動保存しました！いつでもまた開けます',
    zh: '已自動存入我的保管庫！隨時都能再次打開',
    de: 'Automatisch in Ihrem Tresor gespeichert! Jederzeit wieder abrufbar',
    fr: 'Enregistré automatiquement dans Mon coffre ! Rouvrez-le quand vous voulez',
    es: '¡Guardado automáticamente en Mi baúl! Puede volver a abrirlo cuando quiera'
  };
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
  function vaultAutoSave(slug, method, meta) {
    try {
      slug = String(slug || '').trim(); if (!slug) return null;
      method = (method === 'owned') ? 'owned' : 'ticket';
      var lang = (meta && meta.lang) ? String(meta.lang).toLowerCase().slice(0, 2) : '';
      if (!lang || ['ko','en','ja','zh','de','fr','es'].indexOf(lang) < 0) lang = currentLang() || 'ko';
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
  function vaultQueueNotice() {
    try { sessionStorage.setItem(VAULT_PEND, JSON.stringify({ at: Date.now(), lang: currentLang() || 'ko' })); } catch (e) {}
  }
  function vaultBubble(msg) {
    try {
      if (window.korenPetBubble && typeof window.korenPetBubble.say === 'function') { window.korenPetBubble.say('book_unlock', msg); return true; }
      var s = document.getElementById('kpb-js');
      if (!s) {
        if (!document.getElementById('kpb-css')) { var l = document.createElement('link'); l.id = 'kpb-css'; l.rel = 'stylesheet'; l.href = '/pet/shared/pet-event-bubble.css?v=20261224w13'; (document.head || document.documentElement).appendChild(l); }
        s = document.createElement('script'); s.id = 'kpb-js'; s.src = '/pet/shared/pet-event-bubble.js?v=20261225w5'; s.defer = true;
        s.addEventListener('load', function () { try { if (window.korenPetBubble && typeof window.korenPetBubble.say === 'function') window.korenPetBubble.say('book_unlock', msg); } catch (e2) {} });
        (document.head || document.documentElement).appendChild(s);
      }
    } catch (e) {}
    return false;
  }
  function vaultFlushNotice() {
    try {
      var raw = sessionStorage.getItem(VAULT_PEND); if (!raw) return;
      sessionStorage.removeItem(VAULT_PEND);
      var o = JSON.parse(raw);
      if (!o || !o.at || (Date.now() - Number(o.at)) > 30000) return;
      var lang = o.lang || currentLang() || 'ko';
      var msg = VAULT_NOTICE[lang] || VAULT_NOTICE.ko;
      try { toast(msg, 4200); } catch (e1) {}
      vaultBubble(msg);
    } catch (e) {}
  }
  function vaultNotifyNow() { vaultQueueNotice(); try { setTimeout(vaultFlushNotice, 900); } catch (e) {} }
  function vaultSyncMember(member) {
    if (!member || typeof member !== 'object') return;
    var details = {};
    var ud = member.unlocked_details || [];
    for (var i = 0; i < ud.length; i++) if (ud[i] && ud[i].slug) details[ud[i].slug] = ud[i];
    var fresh = 0;
    var own = member.owned_slugs || [];
    for (var j = 0; j < own.length; j++) { var r1 = vaultAutoSave(own[j], 'owned', details[own[j]] || null); if (r1 && r1.added) fresh++; }
    var unl = member.unlocked_slugs || [];
    for (var k = 0; k < unl.length; k++) { var r2 = vaultAutoSave(unl[k], 'ticket', details[unl[k]] || null); if (r2 && r2.added) fresh++; }
    if (fresh > 0) vaultNotifyNow();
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
  /* 나라별 메신저·SNS 세트 — monetize.js 국민 앱 공유 바와 같은 모양·같은 URL 인코딩 방식 */
  var SHARE_LOCAL = {
    ko: [["kakao", "💬 카카오톡"], ["band", "네이버 밴드"], ["x", "X"]],
    en: [["wa", "WhatsApp"], ["x", "X"], ["fb", "Facebook"]],
    ja: [["line", "LINE"], ["x", "X"]],
    zh: [["line", "LINE"], ["fb", "Facebook"], ["threads", "Threads"]]
  };
  /* 반환값: 외부 공유 창(navigator.share)을 실제로 열었으면 true, 지원 안 해 링크만 복사했으면 false */
  function nativeShareOrCopy(text, url, lang) {
    var ui = UI(lang);
    if (navigator.share) {
      try { navigator.share({ title: ui.signup_title || "KORENART PRESS", text: text, url: url }).catch(function () {}); return true; } catch (e) {}
    }
    copyText(text && text.indexOf(url) >= 0 ? text : ((text || "") + " " + url), function () { toast(ui.copied || "copied"); });
    return false;
  }
  /* 공통(🔗 링크 복사 · 📱 공유하기 · 💬 문자 SMS) + 나라별 메신저·SNS 버튼 세트 HTML */
  function shareSetHtml(lang, link, text) {
    if (!link) return "";
    var enc = encodeURIComponent;
    var full = (text && text.indexOf(link) >= 0) ? text : ((text || "") + " " + link);
    function a(kind, label, href) {
      return '<a class="km-share__btn km-share__btn--' + kind + '" href="' + esc(href) + '" target="_blank" rel="noopener nofollow">' + esc(label) + "</a>";
    }
    function b(kind, label) {
      return '<button type="button" class="km-share__btn km-share__btn--' + kind + '" data-km-act="shset" data-km-kind="' + kind + '" data-km-url="' + esc(link) + '" data-km-text="' + esc(full) + '" data-km-lang="' + esc(lang) + '">' + esc(label) + "</button>";
    }
    var h = '<div class="km-share" data-km-share-set="1">';
    h += b("copy", x("share_copy", lang));
    h += b("share", x("share_web", lang));
    h += a("sms", x("share_sms", lang), "sms:?body=" + enc(full));
    (SHARE_LOCAL[lang] || SHARE_LOCAL.ko).forEach(function (s) {
      var kind = s[0], label = s[1];
      if (kind === "kakao") { h += b("kakao", label); return; }
      if (kind === "x") { h += a("x", label, "https://twitter.com/intent/tweet?text=" + enc(full) + "&url=" + enc(link)); return; }
      if (kind === "band") { h += a("band", label, "https://band.us/plugin/share?body=" + enc(full) + "&route=" + enc(link)); return; }
      if (kind === "fb") { h += a("fb", label, "https://www.facebook.com/sharer/sharer.php?u=" + enc(link)); return; }
      if (kind === "wa") { h += a("wa", label, "https://wa.me/?text=" + enc(full)); return; }
      if (kind === "line") { h += a("line", label, "https://line.me/R/share?text=" + enc(full)); return; }
      if (kind === "threads") { h += a("threads", label, "https://www.threads.net/intent/post?text=" + enc(full)); return; }
    });
    h += "</div>";
    return h;
  }

  /* 2026-12-20 03:52·03:54 지시 — 상세·잠금창·마이페이지·리더 끝 초대 영역을 전부 같은 블록으로 통일:
     내 초대 링크 → [🔗 내 추천(초대) 링크 복사] 독립 버튼 1개 → 나라별 메신저·문자(SMS)·X 버튼 줄 (중복 링크 복사 없음). */
  function viralShareHtml(lang, link, text, opts) {
    if (!link) return "";
    return gateInviteShareHtml(lang, "", link, text);
  }

  /* 잠금 창 전용 초대 공유 — 내 초대 코드·링크를 크게 보여 주고, 해당 언어 전용 메신저·문자(SMS) 버튼만 둔다.
     ko: 카카오톡·문자(SMS)·링크 복사 / ja: LINE·문자(SMS)·X·링크 복사 /
     en: WhatsApp·문자(SMS)·X·링크 복사 / zh: LINE·WhatsApp·문자(SMS)·링크 복사 */
  /* 2026-12-20 03:51·03:52 지시 — 위 '내 초대 링크 [복사]' 박스와 중복되는 링크 복사 버튼은 메신저 줄에서 제거(복사 버튼은 딱 1개만).
     나라별 가장 많이 쓰는 순서로 해당 언어 전용 버튼만: ko 카카오톡·문자(SMS)·X / ja LINE·문자(SMS)·X / en WhatsApp·문자(SMS)·X / zh LINE·문자(SMS)·WhatsApp.
     잠금창 · 가입 완료 화면 · 마이페이지(referralCardHtml) 모두 이 한 세트를 그대로 쓴다. */
  var GATE_SHARE = {
    ko: ["kakao", "sms", "x"],
    ja: ["line", "sms", "x"],
    en: ["wa", "sms", "x"],
    zh: ["line", "sms", "wa"]
  };
  /* 2026-12-23 — 추천 링크 복사 바 위 혜택 헤드라인(+1장(하루 최대 2장) · 친구 가입 +3장) — 4개국 통일 문구 */
  var REF_HEADLINE = {
    ko: "친구에게 전하기만 해도 +1장(하루 최대 2장) · 친구가 가입하면 +3장!",
    en: "Share with a friend for +1 free book (max 2 a day) · +3 more when they sign up!",
    ja: "友だちに送るだけで+1枚（1日最大2枚）· 友だちが登録するとさらに+3枚！",
    zh: "傳給朋友就多+1張（每天最多 2 張）· 朋友完成註冊再送+3張！",
    de: "Mit einem Freund teilen: +1 Gratis-Buch (max. 2 pro Tag) · +3 mehr, wenn er sich anmeldet!",
    fr: "Partagez avec un ami : +1 livre gratuit (max. 2 par jour) · +3 de plus quand il s’inscrit !",
    es: "Comparte con un amigo: +1 libro gratis (máx. 2 al día) · ¡+3 más cuando se registre!"
  };
  /* 2026-12-23 P0-2 — 추천 어뷰징(본인 추천·같은 기기·네트워크 IP) 안내 7개국.
     차가운 거절 대신 친절하게 이유를 보여 준다: 공정한 운영을 위해 본인 추천 및 같은 기기·네트워크(IP)에서는 중복 보상이 제한됩니다 (1인 1회 지급). */
  var REF_ABUSE_NOTE = {
    ko: "정상 참여 건에 한해 지급돼요. 이 스토어의 초대 링크로 친구가 가입하면 지급돼요.",
    en: "Rewards are granted for genuine referrals only. Only this store’s own invitation link counts.",
    ja: "正常な招待のみが対象です。このストア専用の招待リンクのみ有効です。",
    zh: "僅限正常邀請可獲得獎勵。僅限本商店專用的邀請連結。",
    de: "Nur echte, gültige Empfehlungen werden vergütet. Nur der store-eigene Einladungslink zählt.",
    fr: "Seules les invitations authentiques sont récompensées. Seul le lien d’invitation de cette boutique compte.",
    es: "Solo se premian las invitaciones genuinas. Solo cuenta el enlace de invitación de esta tienda."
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
    /* 2026-12-20 04:00 지시 — 긴 초대 URL 텍스트는 화면에 보이지 않게 숨기고(추천 코드 박스 0건),
       그 자리에 큰 [🔗 내 추천 링크 복사하기] 버튼 하나(누르면 "복사되었습니다!" 토스트), 바로 아래에 언어 전용 메신저·문자 버튼만. */
    h += '<button type="button" class="km-copybig km-copybig--lg" data-km-act="copy" data-km-copy="' + esc(link) + '" data-km-copied="' + esc(x("copied_done", lang)) + '">' + esc(x("copy_my_link", lang)) + "</button>";
    h += '<div class="km-vshare km-vshare--gate"><div class="km-vshare__btns">' + btns + "</div></div>" + refAbuseNoteHtml(lang) + "</div>";
    return h;
  }

  /* 2026-12-20 04:53 — 비로그인 방문자용: 같은 [🔗 내 추천 링크 복사하기] 버튼을 보여 주되,
     누르면 엉뚱한 URL 을 복사하지 않고 이메일 등록/로그인 모달(상단 1줄 안내)을 띄운다. */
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
  /* 2026-12-20 05:31 — 내 추천 링크 복사 블록: 로그인 시 내 추천 링크 복사+공유, 비로그인 시 같은 버튼(누르면 이메일 등록·로그인 모달) */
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
  /* 광고 블록(.mz-adslot 등)의 [data-km-refslot] 를 현재 로그인 상태로 채운다
     2026-12-22 — '🔗 내 추천 링크 복사하기' 가 광고 박스(.mz-freead·.mz-ad) 안에 있으면
     박스 바깥·바로 아래로 옮겨 독립 버튼으로 둔다(광고로 오인해 못 누르는 문제 수정).
     ※ 2026-12-22 monetize.js tripleAdUnit 는 이미 .mz-freead 광고 박스 밖(호스트 .mz-adslot 안 박스 다음 형제)에 슬롯을 둔다. */
  function liftReferralSlot(el) {
    if (!el || !el.closest) return;
    var box = null;
    try { box = el.closest(".mz-freead,.mz-ad,[data-mz-ad]"); } catch (e) { box = null; }
    if (!box || !box.parentNode) return;
    if (box.getAttribute("data-mz-freead-box") === "1") return;   /* 정상 구조: 이미 광고 박스 밖 */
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

  /* ------------------------------------------------ modal */
  var overlay = null, viewEl = null;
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
  function openModal(viewName, ctx) {
    ensureOverlay();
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
  }
  function renderModal() {
    if (!viewEl) return;
    var lang = modalLang();
    viewEl.innerHTML = renderView(state.modalView, state.modalCtx, lang);
    var xb = overlay.querySelector(".km-x");
    if (xb) xb.setAttribute("aria-label", x("close", lang));
    if (state.modalView === "coupon") bindCouponModal();
    /* KMB_WAVE12 — 반려친구 인라인 말풍선(로그인 안내·발송 완료·미가입 전환·등록 완료) */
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

  /* ------------------------------------------------ views */
  /* 2026-12-23 — 관심 분야 개편: 상위 5개(2줄)만 기본 표시 + 빨간 [분류 더보기 ▾]/[접기 ▴] 토글 */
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
    var ui = UI(lang);
    var notice = (ctx && ctx.from === "copy-link")
      ? '<p class="km-copylogin-notice" role="status" data-km-copy-notice="1" style="margin:0 0 12px;padding:11px 13px;border-radius:12px;border:1.5px solid #E8590C;background:#FFF4E8;color:#7A3410;font-size:13.5px;font-weight:800;line-height:1.5">' + esc(x("copy_login_notice", lang)) + '</p>'
      : '';
    var langs = [["ko", "한국어"], ["en", "English"], ["ja", "日本語"], ["zh", "繁體中文"], ["de", "Deutsch"], ["fr", "Français"], ["es", "Español"]];
    var opts = langs.map(function (p) {
      return '<option value="' + p[0] + '"' + (p[0] === lang ? " selected" : "") + ">" + p[1] + "</option>";
    }).join("");
    /* 2026-12-20 — 첫 화면 맨 위에 바로 '이메일 입력칸 + 관심 분야 + 바로 1권 무료 받기'.
       추천인 코드·언어는 선택 사항(접힌 details), '이미 무료 회원이신가요?' 는 맨 아래 작은 링크. */
    return notice + '<h2 class="km-title" id="km-title">' + esc(ui.signup_title || "") + "</h2>" +
      '<label class="km-label" for="km-su-email">' + esc(ui.email_label || "") + "</label>" +
      '<input id="km-su-email" class="km-input" type="email" autocomplete="email" inputmode="email" placeholder="' + esc(ui.email_placeholder || "you@example.com") + '" value="' + esc((ctx && ctx.email) || "") + '">' +
      '<div class="km-label">' + esc(ui.interests_label || "") + "</div>" +
      '<div class="km-chips" id="km-su-interests">' + interestChipsHtml((ctx && ctx.interests) || [], lang) + "</div>" +
      '<p class="km-hint">' + esc(ui.interests_hint || "") + "</p>" +
      '<label class="km-check" id="km-su-news-wrap"><input type="checkbox" id="km-su-news"><span>' + esc((T(lang).consent_newsletter || {}).label || "") + "</span></label>" +
      '<label class="km-check" id="km-su-priv-wrap"><input type="checkbox" id="km-su-priv"><span>' + esc((T(lang).consent_privacy || {}).label || "") + "</span></label>" +
      '<div class="km-links"><button type="button" data-km-act="terms">' + esc(x("referral_terms_link", lang)) + '</button><button type="button" data-km-act="privacy">' + esc(x("privacy_link", lang)) + "</button></div>" +
      '<p class="km-err" id="km-su-err" role="alert"></p>' +
      '<button type="button" class="km-btn km-btn--gold km-btn--block" id="km-su-submit" data-km-act="signup-submit">' + esc(x("signup_now", lang)) + "</button>" +
      '<details class="km-optbox"><summary>' + esc(x("opt_summary", lang)) + "</summary>" +
      '<label class="km-label" for="km-su-lang">' + esc(ui.lang_label || "") + "</label>" +
      '<select id="km-su-lang" class="km-select">' + opts + "</select>" +
      "</details>" +
      '<p class="km-sub km-sub--small">' + esc(ui.signup_subtitle || "") + "</p>" +
      '<div class="km-both-box"><b>' + esc(cx("both_title", lang)) + "</b><span>" + esc(cx("both_body", lang)) + "</span></div>" +
      '<div class="km-tagbox" data-km-banner>' + esc(bannerFor(lang)) + "</div>" +
      '<p class="km-hint km-signup-hint">' + esc(cx("signup_step2", lang).replace(/^②\s*/, "") + " → " + cx("signup_step3", lang).replace(/^③\s*/, "")) + "</p>" +
      '<p class="km-note">' + esc(ui.coupon_email_notice || "") + "</p>" +
      '<button type="button" class="km-btn km-btn--ghost km-btn--block km-signup-login" data-km-act="find">✉️ ' + esc(x("email_login", lang)) + "</button>";
  }

  /* 2026-12-21 — 열람권 획득 방법 순서 역전: ① 고단가 미션(피클 / 글로벌 AI 20초 체험 → 무료 열람권 +5장) 1순위 · ② 친구 초대(+1장) 보조 */
  var AIM_TXT = {
    ko: { badge: "① 1순위 미션 · AD", title: "무료 회원 가입 후 돌아오면 무료 열람권 5장 받기",
    desc: "피클 AI 무료 시작 후 이 화면으로 돌아오면 원하는 책 5권이 열람권으로 바로 지급됩니다. (무료 로그인 후 지급)",
    btn: "🥒 피클 AI 무료 시작하고 무료 열람권 5장 받기 →",
    done: "✅ AI 미션 완료 — 무료 로그인(이메일) 확인 후 무료 열람권 5장이 지급됐어요!",
    aux: "② 더 필요하면 — 친구에게 추천해 보세요 (+1장)" },
    en: { badge: "① Top partner mission · AD", title: "Free sign-up, then come back → 5 free book passes",
    desc: "Open {partner} in a new tab, complete your free sign-up and come back to this page — 5 free book passes are added automatically. — free sign-in (email) required",
    btn: "✨ Sign up free with {partner} → 5 free book passes",
    done: "✅ Mission complete — 5 free book passes added after free sign-in (email)!",
    aux: "② Need more? — Recommend to a friend (+1 pass)" },
    ja: { badge: "① 最優先パートナーミッション・AD", title: "無料会員登録して戻ると無料閲覧券5枚",
    desc: "新しいタブで {partner} の無料会員登録を済ませてこのページに戻ると、好きな本5冊の無料閲覧券が自動で付与されます。（無料ログイン後に付与）",
    btn: "✨ {partner} に無料会員登録 → 無料閲覧券5枚",
    done: "✅ ミッション完了 — 無料ログイン（メール）後に無料閲覧券5枚が付与されました！",
    aux: "② もっと必要なら — 友だちに紹介してみましょう（+1枚）" },
    zh: { badge: "① 首要任務 · AD", title: "免費註冊合作夥伴後回到本頁 → 送 5 張免費閱覽券",
    desc: "在新分頁開啟 {partner} 完成免費註冊後回到本頁，任選 5 本書的免費閱覽券會自動發放。（需免費登入後發放）",
    btn: "✨ 免費註冊 {partner} → 5 張閱覽券",
    done: "✅ 任務完成 — 免費登入（電子郵件）後已贈送 5 張免費閱覽券！",
    aux: "② 還不夠？— 推薦給朋友（+1 張）" },
    de: { badge: "① Top-Partnermission · Werbung", title: "Kostenlos registrieren und zurückkehren → 5 Gratis-Buch-Pässe",
    desc: "Öffnen Sie {partner} in einem neuen Tab, registrieren Sie sich kostenlos und kehren Sie auf diese Seite zurück — 5 Gratis-Buch-Pässe für beliebige Titel werden automatisch gutgeschrieben. — kostenlose Anmeldung (E-Mail) erforderlich",
    btn: "✨ {partner} kostenlos registrieren → 5 Gratis-Buch-Pässe",
    done: "✅ Mission abgeschlossen — 5 Gratis-Buch-Pässe nach kostenloser Anmeldung (E-Mail) gutgeschrieben!",
    aux: "② Mehr nötig? — Empfehlen Sie uns an einen Freund weiter (+1 Pass)" },
    fr: { badge: "① Mission partenaire prioritaire · Publicité", title: "Inscription gratuite puis retour → 5 crédits livres gratuits",
    desc: "Ouvrez {partner} dans un nouvel onglet, terminez l’inscription gratuite puis revenez sur cette page — 5 crédits livres gratuits pour n’importe quel titre sont ajoutés automatiquement. — connexion gratuite (e-mail) requise",
    btn: "✨ Inscription gratuite à {partner} → 5 crédits livres gratuits",
    done: "✅ Mission terminée — 5 crédits livres gratuits ajoutés après connexion gratuite (e-mail) !",
    aux: "② Besoin de plus ? — Recommandez-nous à un ami (+1 crédit)" },
    es: { badge: "① Misión de socio prioritaria · Anuncio", title: "Registro gratis y vuelve → 5 pases de libro gratis",
    desc: "Abre {partner} en una pestaña nueva, completa el registro gratuito y vuelve a esta página — se añaden automáticamente 5 pases de libro gratis para cualquier título. — es necesario iniciar sesión gratis (correo)",
    btn: "✨ Registro gratis en {partner} → 5 pases de libro gratis",
    done: "✅ Misión completada — ¡5 pases de libro gratis añadidos tras iniciar sesión gratis (correo)!",
    aux: "② ¿Necesitas más? — Recomiéndanos a un amigo (+1 pase)" }
  };
  function aiMissionCfg(lang) {
    lang = normLang(lang);
    if (lang === "ko") {
      var purl = "https://pickle.com/i/QB4RWFP2K5KR";
      try { purl = (window.MONETIZE && window.MONETIZE.pickle && window.MONETIZE.pickle.url) || purl; } catch (e) {}
      return { url: purl, partner: "피클" };
    }
    var g = globalAiOffer(lang);
    if (g && g.url) return { url: g.url, partner: g.partner || g.name || "Partner", offer: g };
    return null;
  }
  function aiMissionCardHtml(lang) {
    lang = normLang(lang);
    var cfg = aiMissionCfg(lang);
    if (!cfg) return "";
    var t = AIM_TXT[lang] || AIM_TXT[fallbackLang(lang)] || AIM_TXT.ko;
    var done = missionAiDone();
    var of = cfg.offer || null;
    var title = (of && of.mTitle) ? String(of.mTitle).replace("{partner}", cfg.partner) : String(t.title).replace("{partner}", cfg.partner);
    var desc = (of && of.mDesc) ? String(of.mDesc).replace("{partner}", cfg.partner) : String(t.desc).replace("{partner}", cfg.partner);
    var btn = (of && of.mBtn) ? String(of.mBtn).replace("{partner}", cfg.partner) : String(t.btn).replace("{partner}", cfg.partner);
    var pool = offerPoolFor(lang);
    var rot = (lang !== "ko" && pool.length > 1)
      ? '<button type="button" class="km-aimis__more" data-km-act="offer-rotate" data-km-offer-lang="' + esc(lang) + '" data-km-offer-rotate="1">' + esc(OFFER_MORE_TXT[lang] || OFFER_MORE_TXT.en) + '</button>'
      : '';
    var linkAttrs = (lang === "ko")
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
  /* 2026-12-22 — 해외 승인 제휴 로테이션(회원 페이지 단독 실행용 · monetize.js 와 같은 풀·같은 localStorage 키를 씁니다)
     · 풀: MONETIZE.globalAI.pool[lang] (CJ Affiliate 승인: NordVPN 40% · Corel 5~10% · Rocket Languages 20%)
     · 페이지/방문마다 랜덤 1곳 · 클릭한 제휴(id)는 korenart_offer_done_v1 에 기록해 다음엔 다른 제휴 우선
     · "↻ 다른 미션 보기" (data-km-offer-rotate) → 같은 언어 풀에서 즉시 다음 제휴로 교체 */
  var OFFER_DONE_KEY = "korenart_offer_done_v1";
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
    var key = offerBaseLang(lang);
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
  /* 회원 페이지에서 AI 미션 링크를 누르고 20초 이상 머물렀다 돌아오면(monetize.js 가 없는 페이지) 5장 지급 */
  function aiMissionGrantOnReturn(lang) {
    if (window.KorenartGate) return false;          /* 스토어 페이지는 monetize.js 엔진이 지급 */
    if (!pickleEngineLang()) return false;
    var raw = lsGet("korenart_pickle_bonus_v1");
    var cur = null;
    try { cur = raw ? JSON.parse(raw) : null; } catch (e) {}
    if (cur && typeof cur.remaining === "number" && cur.remaining > 0) return false;
    try { if (lsGet("korenart_pickle_claimed_v1") === "1") return false; } catch (e) {}
    /* ::KP_REWARD_SERVER_V1:: 서버 D1 원장 우선 — pickle_bonus +5 전액 */
    if (kpRwTok()) {
      var l0 = normLang(lang || currentLang());
      kpRwPost("/reward/pickle_bonus", { source: "ai_mission_member", use_now: 0 }).then(function (j) {
        if (j && j.ok) { kpRwSetBalance(j); kpRwMarkPickleServer(); }
        try { renderMemberPage(); mountNav(); mountProductCta(); } catch (e) {}
        try { document.dispatchEvent(new CustomEvent("km:member", { detail: { member: state.member, token: state.token } })); } catch (e2) {}
      });
      try { toast((AIM_TXT[l0] || AIM_TXT.ko).done, 5200); } catch (eT) {}
      try { renderMemberPage(); mountNav(); mountProductCta(); } catch (eR0) {}
      return true;
    }
    try {
      if (window.KPTicketLedger && KPTicketLedger.raiseTo) KPTicketLedger.raiseTo(5, { kind: "gain", source: "ai_mission" });
      else lsSet("korenart_pickle_bonus_v1", JSON.stringify({ total: 5, remaining: 5, granted: true, at: Date.now() }));
    } catch (e) { return false; }
    var l = normLang(lang || currentLang());
    try { toast((AIM_TXT[l] || AIM_TXT.ko).done, 5200); } catch (e) {}
    try { renderMemberPage(); mountNav(); mountProductCta(); } catch (e) {}
    try { document.dispatchEvent(new CustomEvent("km:member", { detail: { member: state.member, token: state.token } })); } catch (e) {}
    return true;
  }

  function referralCardHtml(m, lang) {
    var ui = UI(lang);
    var link = m.referral_link || "";
    var stext = m.referral_share_text || String(ui.share_text || "").replace("{link}", link);
    /* 2026-12-20 03:49 지시 — 추천 코드 박스 제거. 내 초대 링크 + [링크 복사·메신저·문자(SMS)] 버튼만. */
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
    /* 2026-12-23 P0-2 — 추천 어뷰징으로 보상이 제한된 경우 차가운 침묵 대신 7개국 친절 안내 */
    var refInfo = data.referral || {};
    var abuseHtml = "";
    if (refInfo && refInfo.applied === false && (refInfo.notice || REF_ABUSE_REASONS[refInfo.reason])) {
      abuseHtml = '<div class="km-ref-abuse km-ref-abuse--box" role="status" data-km-ref-abuse-box="1" style="margin:0 0 10px;padding:10px 12px;border:1.5px solid #E8B54B;background:#FFF9EC;border-radius:10px;font-size:13px;line-height:1.55;font-weight:600;color:#5B4310;white-space:pre-line">' + esc(refInfo.notice || refAbuseNote(lang)) + "</div>";
    }
    var html = '<div class="km-done-big" role="status" id="km-done-big">' + esc(x("done_big", lang)) + "</div>" + abuseHtml +
      '<h2 class="km-title" id="km-title">' + esc(cx("signup_guide_title", lang)) + "</h2>" +
      '<div class="km-coupon-alert km-sent-alert" role="status">📩 <b>' + esc(email) + '</b> — ' + esc(ui.coupon_email_notice || "") + "</div>" +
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
    return '<h2 class="km-title" id="km-title">' + esc(ui.magic_title || "") + "</h2>" +
      '<p class="km-sub">' + esc(ui.magic_subtitle || "") + "</p>" +
      '<label class="km-label" for="km-find-email">' + esc(ui.magic_email_label || "") + "</label>" +
      '<input id="km-find-email" class="km-input" type="email" autocomplete="email" inputmode="email" placeholder="' + esc(ui.email_placeholder || "you@example.com") + '" value="' + esc((ctx && ctx.email) || "") + '">' +
      '<p class="km-err" id="km-find-err" role="alert"></p>' +
      '<button type="button" class="km-btn km-btn--green km-btn--block km-find-pin" id="km-find-pin" data-kpin6="login">' + esc(window.KorenartPin6 && window.KorenartPin6.t ? window.KorenartPin6.t("login_cta", lang) : "6자리 간편 번호로 로그인") + "</button>" +
      '<p class="km-note km-find-note" style="margin:6px 0 8px;font-size:12px;line-height:1.45;color:#64748B">' + esc(ui.magic_pin_note || "") + "</p>" +
      '<button type="button" class="km-btn km-btn--ghost km-btn--block" id="km-find-submit" data-km-act="find-submit">' + esc(ui.magic_button || "") + "</button>" +
      '<button type="button" class="km-link km-center" data-km-act="signup">' + esc(ui.no_account || "") + "</button>";
  }

  function viewMessage(title, body, lang, extraHtml) {
    return '<h2 class="km-title" id="km-title">' + esc(title) + "</h2>" +
      '<p class="km-sub">' + esc(body) + "</p>" + (extraHtml || "") +
      '<button type="button" class="km-btn km-btn--ghost km-btn--block" data-km-act="close">' + esc(x("close", lang)) + "</button>";
  }

  function couponBooks(lang, curSlug) {
    var lists = [(D.books.redeem && D.books.redeem[lang]) || [], (D.books.redeem && D.books.redeem.ko) || []];
    var seen = {}, out = [];
    if (curSlug) {
      var t0 = bookTitleOf(curSlug, lang) || bookTitleOf(curSlug, "ko") || curSlug;
      seen[curSlug] = 1; out.push({ s: curSlug, t: t0 });
    }
    lists.forEach(function (list) {
      for (var i = 0; i < list.length; i++) {
        var b = list[i];
        if (!b || !b.s || seen[b.s]) continue;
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
  function bindCouponModal() {
    var search = document.getElementById("km-coupon-search");
    var sel = document.getElementById("km-coupon-book");
    if (!search || !sel) return;
    search.addEventListener("input", function () {
      var q = String(search.value || "").trim().toLowerCase();
      var list = state.couponBooks || [];
      var curVal = sel.value;
      var filtered = !q ? list : list.filter(function (b) {
        return String(b.t || "").toLowerCase().indexOf(q) !== -1 || String(b.s || "").toLowerCase().indexOf(q) !== -1;
      });
      sel.innerHTML = couponOptionsHtml(filtered);
      var still = filtered.some(function (b) { return b.s === curVal; });
      if (still) sel.value = curVal;
      var errBox = document.getElementById("km-coupon-err");
      if (errBox && filtered.length) errBox.textContent = "";
    });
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
    var searchHtml = cur ? "" :
      '<input id="km-coupon-search" class="km-input km-coupon-search" type="search" autocomplete="off" placeholder="' + esc(x("coupon_search_ph", lang)) + '" aria-label="' + esc(x("coupon_search_ph", lang)) + '">';
    return '<h2 class="km-title" id="km-title">' + esc(x("coupon_title", lang)) + "</h2>" +
      '<p class="km-sub">' + esc(x("coupon_modal_sub", lang)) + " " + esc(ui.coupon_email_notice || "") + "</p>" +
      '<label class="km-label" for="km-coupon-code">' + esc(x("coupon_label", lang)) + "</label>" +
      '<input id="km-coupon-code" class="km-input km-input--code" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="KRN-XXXX-XXXX" value="' + esc(prefill) + '">' +
      '<label class="km-label" for="km-coupon-book">' + esc(x("coupon_book", lang)) + (cur ? " · " + esc(x("coupon_current_book", lang)) : "") + "</label>" +
      searchHtml +
      '<select id="km-coupon-book" class="km-select km-coupon-select">' + opts + "</select>" +
      '<p class="km-err" id="km-coupon-err" role="alert"></p>' +
      '<button type="button" class="km-btn km-btn--gold km-btn--block" id="km-coupon-apply" data-km-act="coupon-apply">' + esc(x("coupon_apply", lang)) + "</button>" +
      '<div class="km-divider"></div>' +
      '<button type="button" class="km-btn km-btn--ghost km-btn--block" data-km-act="signup">' + esc(T(lang).signup_cta || ui.signup_cta || "") + " — " + esc(ui.referral_tagline || "") + "</button>" +
      '<p class="km-note">' + esc(x("email_signup_instead", lang)) + " · " + esc(ui.coupon_email_notice || "") + "</p>";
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

  /* ------------------------------------------------ actions */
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
    var ref = getRef();   /* 화면 입력칸 없음 — ?ref= 초대 링크로 들어온 값만 백그라운드로 사용 */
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
      if (btn) { btn.disabled = false; btn.textContent = x("signup_now", modalLang()); }
      if (data && data.token) { setSession(data.token, data.member); grantWelcomeCredit(); mountNav(); }
      try { if (window.KorenartPin6 && typeof window.KorenartPin6.promptSetPin === "function") window.KorenartPin6.promptSetPin(data.token); } catch (eKP6) {}
      lsDel(K.ref);
      savePicks(email, interests);
      state.modalCtx = { lang: normLang(selLang), slug: state.modalCtx.slug || "", bookTitle: state.modalCtx.bookTitle || "", email: email, signupData: data };
      state.modalView = "done";
      ensureLegal(normLang(selLang));
      renderModal();
      prepareModalFocus();
    }).catch(function (e) {
      if (btn) { btn.disabled = false; btn.textContent = x("signup_now", modalLang()); }
      if (e && (e.code === "TIMEOUT" || e.code === "NETWORK")) { showSignupRetry(errEl, lang, function () { doSignupSubmit(); }); return; }
      err(errText(e, lang));
      if (e && e.code === "EMAIL_EXISTS") {
        var box = $("#km-su-err");
        if (box && !document.getElementById("km-su-find")) {
          var b = document.createElement("button");
          b.type = "button"; b.id = "km-su-find"; b.className = "km-link km-center";
          b.setAttribute("data-km-act", "find"); b.setAttribute("data-km-email", email);
          b.textContent = UI(lang).magic_cta || "";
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

  /* ------------------------------------------------ 히어로 바로 아래 1줄 이메일 무료 등록 폼 (store/{ko,en,ja,zh}/ 홈)
     이메일 입력칸 + 무료 쿠폰 받기 버튼 — 기존 member.js 가입 API(signup)를 그대로 호출한다.
     다른 언어는 각 페이지의 정적 문구를 쓰고, 동의 안내 문구의 링크는 기존 개인정보처리방침 모달로 연결한다. */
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
      if (data && data.token) { setSession(data.token, data.member); grantWelcomeCredit(); mountNav(); }
      try { if (window.KorenartPin6 && typeof window.KorenartPin6.promptSetPin === "function") window.KorenartPin6.promptSetPin(data.token); } catch (eKP6) {}
      lsDel(K.ref);
      say(cx("signup_guide_title", lang), "ok");
      if (input) input.value = "";
      /* 가입 완료 창 — 3단계 인증 안내 + 친구 초대 링크 공유 (v5 완료 모달) */
      openModal("done", { lang: lang, slug: "", bookTitle: "", email: email, signupData: data || {} });
    }).catch(function (e) {
      busy = false;
      if (btn) btn.disabled = false;
      form.removeAttribute("data-km-busy");
      if (e && (e.code === "TIMEOUT" || e.code === "NETWORK")) { showSignupRetry(msg, lang, function () { doHeroSignup(form); }); return; }
      say(errText(e, lang), "err");
      if (e && e.code === "EMAIL_EXISTS" && msg) {
        var b = document.createElement("button");
        b.type = "button"; b.className = "km-link"; b.setAttribute("data-km-act", "find"); b.setAttribute("data-km-email", email);
        b.textContent = UI(lang).magic_cta || "";
        msg.appendChild(b);
      }
    });
  }

  /* 2026-12-20 04:12 — 남은 무료 열람권 합계 = 피클 5권 보너스(localStorage) + 회원 무료 열람권(free_credits)
     1권 이상이면 유료 책 상세 페이지·잠금 창 맨 위에 진한 주황 대형 버튼 [🎟️ 내 무료 열람권으로 바로 보기 (남은 N권)]
     클릭: 보너스 있으면 보너스부터 1권 차감·즉시 해제, 없으면 회원 크레딧 차감·즉시 해제 */
  var CREDIT_CTA = {
    ko: "🎫 열람권 1장 쓰고 바로 전체 보기 ({N}장 → {M}장)",
    en: "🎫 Use 1 pass and read the whole book now ({N} → {M})",
    ja: "🎫 閲覧券1枚を使って今すぐ全文を読む（{N}枚 → {M}枚）",
    zh: "🎫 用 1 張閱覽券立即看完整本（{N} 張 → {M} 張）",
    de: "🎫 1 Pass nutzen und das ganze Buch sofort lesen ({N} → {M})",
    fr: "🎫 Utiliser 1 passe et ouvrir tout le livre maintenant ({N} → {M})",
    es: "🎫 Usar 1 pase y abrir el libro completo ahora ({N} → {M})"
  };
  /* 2026-12-20 — 주황색 열람권 버튼 바로 아래 2단계 초대 안내 + 나라별 공유 버튼(4개국) */
  var CREDIT_SUB = {
    ko: { gT: "📣 이메일 등록하면 무료 열람권 1장! 친구에게 전하면 1장 더(하루 최대 2장) · 초대받은 친구가 이메일 등록(가입 완료)하면 3장 더!",
          gB: "이메일 등록(무료)",
          lT: "📣 친구에게 카톡·라인으로 전하기만 해도 무료 열람권 1장을 더 받으실 수 있어요(하루 최대 2장)! 초대받은 친구가 이메일 등록(가입 완료)하면 3장 더 드립니다!",
          done: "✅ 공유할 때마다 +1장(하루 최대 2장) — 친구가 가입하면 3장 더!",
          note: "※ 이 스토어 전용 추천 링크로 전해야 지급됩니다" },
    en: { gT: "📣 Sign up with email → 1 free book! Send it to a friend → 1 more (max 2 a day) · your friend completes email sign-up → 3 more!",
          gB: "Sign up free",
          lT: "📣 Just send your link to a friend on WhatsApp · LINE → 1 more free book (up to 2 a day). When your friend completes email sign-up, you get 3 more free books!",
          done: "✅ +1 free book per share (max 2 a day) — 3 more when your friend signs up by email!",
          note: "※ Only this store's own referral link  counts" },
    ja: { gT: "📣 メール登録で無料閲覧券1枚！友だちに送ると1枚ふえ（1日最大2枚）・友だちがメール登録（登録完了）するとさらに3枚！",
          gB: "メール登録（無料）",
          lT: "📣 友だちに LINE・カカオトークで送るだけで無料閲覧券が1枚ふえます（1日最大2枚）！友だちがメール登録（登録完了）してくれたら、さらに3枚！",
          done: "✅ シェアするたびに＋1枚（1日最大2枚）— 友だちが登録すると＋3枚！",
          note: "※ このストア専用の紹介リンクからの招待が対象です" },
    zh: { gT: "📣 填信箱註冊送免費閱覽券 1 張！傳給朋友多送 1 張（每天最多 2 張）· 朋友完成信箱註冊再送 3 張！",
          gB: "免費信箱註冊",
          lT: "📣 只要把連結傳給朋友（LINE、WhatsApp 都可以），就能多免費看 1 本（每天最多 2 張）。朋友點開並完成信箱註冊（註冊完成），再送您 3 本！",
          done: "✅ 每分享一次 +1 張（每天最多 2 張）— 朋友完成註冊再 +3 張！",
          note: "※ 僅限使用本商店專屬推薦連結邀請才計入" }
  };
  var SHARE_REWARD_TXT = {
    ko: "🎉 공유 완료! 무료 열람권 +1장이 더 쌓였어요 (남은 {N}장)",
    en: "🎉 Shared! +1 free book has been added (now {N})",
    ja: "🎉 シェア完了！無料閲覧券が＋1枚ふえました（残り{N}枚）",
    zh: "🎉 分享完成！免費閱覽券再 +1 張（目前 {N} 張）"
  };
  /* 나라별 공유 버튼 줄(작은 원형 버튼) — 로그인: 내 초대 링크 공유 / 비로그인: 누르면 이메일 등록 모달 */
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
  /* 2026-12-20 — 친구 초대 2단계 ①: 내 스토어 초대 링크를 공유 버튼으로 보내면 즉시 +1장 (계정·브라우저당 1회) */
  function shareRewardDoneLocal() {
    var m = state.member || {};
    var id = String(m.member_id || m.email || "");
    var v = lsGet(K.share) || "";
    if (!v) return false;
    if (v === "1") return true;
    return !!id && v === id;
  }
  function markShareRewardLocal(m) {
    m = m || state.member || {};
    lsSet(K.share, String(m.member_id || m.email || "1"));
  }
  function shareRewardAvailable() {
    /* 2026-12-23 — 링크 전하기 +1장은 하루 최대 2장 */
    return !!(isLoggedIn() && state.member) && shareCapLeft() > 0;
  }
  var SHARE_CAP_TXT = {
    ko: "오늘 전하기 보상 2/2장을 모두 받았어요 — 내일 다시 받을 수 있어요",
    en: "Today's share reward 2/2 complete — you can get it again tomorrow",
    ja: "本日のシェア報酬 2/2枚完了 — 明日また受け取れます",
    zh: "今日分享獎勵 2/2 張已完成 — 明天可再領取"
  };
  var shareRewardBusy = false;
  function grantShareReward(lang) {
    if (!shareRewardAvailable()) return;
    if (!hasApi() || !state.token) return;
    if (shareRewardBusy) return;
    var l = normLang(lang || currentLang());
    if (shareCapLeft() <= 0) { try { toast(SHARE_CAP_TXT[l] || SHARE_CAP_TXT.ko, 3200); } catch (eSC) {} return; }
    shareRewardBusy = true;
    apiPost("share_reward", { token: state.token, lang: l }).then(function (data) {
      shareRewardBusy = false;
      if (data && data.member) { state.member = data.member; lsSet(K.member, JSON.stringify(data.member)); }
      if (data && (data.already || data.granted)) markShareRewardLocal(data.member || state.member);
      if (data && data.granted) {
        markShareUsedLocal();
        toast(nfmt(SHARE_REWARD_TXT[l] || SHARE_REWARD_TXT.ko, memberCreditCount()), 4500);
        try { if (window.KTlLoop && KTlLoop.parade) KTlLoop.parade(1, 'share'); if (window.KTlLoop && KTlLoop.refreshBadges) KTlLoop.refreshBadges(true); } catch (ePP) {}
      }
      try { document.dispatchEvent(new CustomEvent("km:member", { detail: { member: state.member, token: state.token } })); } catch (e) {}
      try { refreshGates(); mountProductCta(); renderGateCreditCta(); mountReaderShare(pathInfo()); fillReferralBlocks(); } catch (e) {}
    }).catch(function (err) {
      shareRewardBusy = false;
      if (err && (err.code === "INVALID_TOKEN" || err.code === "TOKEN_EXPIRED")) { clearSession(); return; }
      /* 서버 시각 기준으로 아직 최소 체류 시간이 안 차 SHARE_TOO_SOON 이면 0.9초 뒤 한 번만 다시 시도 */
      if (err && err.code === "SHARE_TOO_SOON") {
        setTimeout(function () { try { grantShareReward(l); } catch (e) {} }, 900);
      }
    });
  }
  /* 2026-12-21 — 공유 보상 최소 체류 규칙: 공유 창을 연 시각을 기록하고, 외부 공유 창/앱에서 충분히 머물렀다가
     페이지로 복귀(visibilitychange visible 또는 focus)했을 때만 grantShareReward()를 1회 호출한다.
     서버(Worker)에도 share_start 로 시작 시각을 보내고, Worker 는 체류 시간이 기준 미만이면 SHARE_TOO_SOON 으로 거절한다.
     기준 미만으로 바로 돌아오면 지급하지 않고 share_cancel 로 서버 대기 기록을 지운다. 링크 복사(추천 링크 복사 포함)는 지급 없음.
     ※ 사용자에게 보여 주는 안내 문구에는 시간 숫자를 절대 쓰지 않는다. */
  var SHARE_MIN_MS = 5000;   /* 2026-12-21 사용자 지시 — 공유 보상 최소 체류 7초 → 5초 (안내 문구에 시간 숫자 비노출 유지) */
  var sharePending = null;
  var SHARE_SHORT_TXT = {
    ko: "친구에게 추천 링크를 보낸 뒤 열람권 1장이 지급됩니다",
    en: "Send your referral link to a friend, and 1 free book pass will be granted",
    ja: "友だちに紹介リンクを送ると、閲覧券1枚が付与されます",
    zh: "把推薦連結傳給朋友後，就會贈送 1 張閱覽券"
  };
  function armShareReward(lang, kind) {
    if (!isLoggedIn() || !state.member) return;
    var l = normLang(lang || currentLang());
    sharePending = { at: Date.now(), lang: l, kind: kind || "" };
    /* 서버에도 공유 시작 시각을 기록한다 — Worker 는 share_start 뒤 기준 시간 이상 지난 share_reward 만 지급 */
    try { if (hasApi() && state.token) apiPost("share_start", { token: state.token, lang: l }).catch(function () {}); } catch (e) {}
  }
  function cancelShareRewardServer(lang) {
    try { if (isLoggedIn() && state.token && hasApi()) apiPost("share_cancel", { token: state.token, lang: normLang(lang || currentLang()) }).catch(function () {}); } catch (e) {}
  }
  function settleShareReward() {
    if (!sharePending) return;
    try { if (document.visibilityState === "hidden") return; } catch (e) {}
    var p = sharePending;
    sharePending = null;
    if ((Date.now() - p.at) >= SHARE_MIN_MS) {
      try { grantShareReward(p.lang); } catch (e) {}
    } else {
      /* 기준 시간 미만 복귀 → 지급 없음 + 서버 대기 기록도 취소 (안내에는 시간 숫자를 쓰지 않는다) */
      cancelShareRewardServer(p.lang);
      try { toast(SHARE_SHORT_TXT[p.lang] || SHARE_SHORT_TXT.ko, 3200); } catch (e) {}
    }
  }
  var CREDIT_USED_PICKLE = {
    ko: "🎁 무료 열람권 사용 — 책이 열렸습니다 (남은 {N}장)",
    en: "🎁 Free book pass used — the book is unlocked ({N} left)",
    ja: "🎁 無料閲覧券を使用 — 本が開きました（残り{N}枚）",
    zh: "🎁 已使用免費閱覽券 — 書已開啟（剩餘 {N} 張）"
  };
  /* 2026-12-20 — 5장 열람권 보너스 엔진 활성 언어: ko(피클) 만. en/ja/zh는 GLOBAL_AI_OFFER[lang]이 설정되면 그때 열린다. */
  function pickleEngineLang() {
    var l = currentLang();
    if (l === "ko") return "ko";
    try {
      if (offerPoolFor(l).length) return l;
    } catch (e) {}
    return "";
  }
  /* 2026-12-21 — 피클(ko) · 글로벌 AI(en/ja/zh GLOBAL_AI_OFFER) 이동 보너스: 링크를 누른 시각을 기록하고
     실제로 다른 화면/앱에 머물렀다 이 화면으로 복귀한 체류 시간이 20초(20000ms) 이상일 때만 지급된다.
     (지급 엔진은 monetize.js 의 동일 20초 규칙과 함께 동작하며, 복귀 확인 전에는 보너스를 유효로 세지 않는다.) */
  var AI_MOVE_MIN_MS = 20000;
  var AI_MOVE_PENDING_KEY = "korenart_ai_move_pending_v1";
  var AI_MOVE_OK_KEY = "korenart_ai_move_verified_v1";
  var aiMovePendingMem = null;
  function aiMoveClickArmed(ev) {
    try {
      var a = ev && ev.target && ev.target.closest ? ev.target.closest("a[data-mz-pickle-link],a[data-mz-global-ai],a[data-pickle-link],a[data-global-ai]") : null;
      if (!a) return;
      /* 2026-12-22 — 해외 제휴 미션 링크 클릭 = 그 제휴를 '선택·완료'로 기록(다음엔 다른 제휴 우선 노출) */
      try {
        if (a.getAttribute("data-mz-global-ai") === "1") {
          var oid = a.getAttribute("data-km-offer-id") || a.getAttribute("data-mz-offer-id") || "";
          if (!oid) { var pk = offerPick(currentLang(), false); oid = pk && pk.id ? pk.id : ""; }
          if (oid) offerMarkDone(oid);
        }
      } catch (e1) {}
      if (!pickleEngineLang()) return;   /* ko 피클 + en/ja/zh GLOBAL_AI_OFFER 활성 언어만 */
      var o = { at: Date.now(), lang: normalizeGateLang(htmlLang()), href: String(a.href || "") };
      aiMovePendingMem = o;
      try { lsSet(AI_MOVE_PENDING_KEY, JSON.stringify(o)); } catch (e) {}
    } catch (e) {}
  }
  function aiMoveSettle() {
    try {
      var o = aiMovePendingMem;
      if (!o) { try { var raw = lsGet(AI_MOVE_PENDING_KEY); if (raw) o = JSON.parse(raw); } catch (e) {} }
      if (!o) return;
      aiMovePendingMem = null;
      try { lsDel(AI_MOVE_PENDING_KEY); } catch (e) {}
      var away = Date.now() - Number(o.at || 0);
      if (away >= AI_MOVE_MIN_MS) {
        try { lsSet(AI_MOVE_OK_KEY, JSON.stringify({ at: Date.now(), lang: o.lang || "", dwell_ms: away })); } catch (e) {}
        try { aiMissionGrantOnReturn(o.lang || currentLang()); } catch (e) {}
      }
    } catch (e) {}
  }
  /* 아직 20초 체류 복귀가 확인되지 않은 이동 보너스 대기 상태 → 보너스 표시·사용을 막는다 */
  function aiMoveNotYetVerified() {
    try {
      var o = aiMovePendingMem;
      if (!o) { var raw = lsGet(AI_MOVE_PENDING_KEY); if (raw) o = JSON.parse(raw); }
      if (o && (Date.now() - Number(o.at || 0)) < AI_MOVE_MIN_MS) return true;
    } catch (e) {}
    return false;
  }
  function pickleBonusLeft() {
    if (aiMoveNotYetVerified()) return 0;
    if (!pickleEngineLang()) return 0;            /* 2026-12-20 — 피클 5장 보너스는 ko 전용(또는 GLOBAL_AI_OFFER 설정 언어만) */
    try {
      var raw = lsGet("korenart_pickle_bonus_v1");
      if (!raw) return 0;
      var o = JSON.parse(raw);
      if (typeof o === "number") return Math.max(0, o);
      if (o && typeof o.remaining === "number") {
        if (o.at && (Date.now() - Number(o.at)) > 30 * 24 * 60 * 60 * 1000) return 0;   /* 30일 보존 */
        return Math.max(0, o.remaining);
      }
    } catch (e) {}
    return 0;
  }
  /* 2026-12-20 — 스토어 전용 추천 링크 복사(공개 API). 비로그인·링크 없음 → 가입 모달 */
  function copyReferralLink() {
    var lang = currentLang();
    var m = state.member || {};
    if (!isLoggedIn() || !m.referral_link) { openModal("signup", { lang: lang, from: "copy-link" }); return false; }
    copyText(m.referral_link, function () { toast(x("copied_done", lang), 3200); });
    /* 2026-12-21 — 추천 링크 복사는 순수 복사만 수행한다(공유 보상 지급 없음). 보상은 외부 공유 후 기준 시간 이상 체류 시만. */
    return true;
  }
  function memberCreditCount() { return (isLoggedIn() && state.member) ? Math.max(0, Number(state.member.free_credits) || 0) : 0; }
  /*::MZ_WELCOME_20261221:: 2026-12-21 — 첫 이메일 등록 즉시 열람권 +1장(메일 인증을 기다리지 않고 이 자리에서 바로 지급) */
  var WELCOME_KEY = "korenart_welcome_credit_v1";
  var CREDIT_USED_WELCOME = {
    ko: "🎉 열람권 1장을 사용했어요 — 이 책을 열었습니다",
    en: "🎉 1 free pass used — this book is now open",
    ja: "🎉 閲覧券1枚を使用しました — この本を開きました",
    zh: "🎉 已使用 1 張閱覽券 — 已開啟本書"
  };
  function welcomeCreditLeft() {
    try {
      var raw = lsGet(WELCOME_KEY);
      if (!raw) return 0;
      var o = JSON.parse(raw);
      if (!o || o.used) return 0;
      if (o.at && (Date.now() - Number(o.at)) > 90 * 24 * 60 * 60 * 1000) return 0;
      return Math.max(0, Number(o.n) || 0);
    } catch (e) { return 0; }
  }
  function grantWelcomeCredit() {
    var cur = welcomeCreditLeft();
    if (cur >= 1) return cur;
    var b0 = 0; try { b0 = (window.KPTicketLedger && KPTicketLedger.total) ? Number(KPTicketLedger.total()) : totalFreeLeft(); } catch (eT0) {}
    try { lsSet(WELCOME_KEY, JSON.stringify({ n: 1, at: Date.now() })); } catch (e) {}
    try { if (window.KPReact && KPReact.show) { var a1 = (window.KPTicketLedger && KPTicketLedger.total) ? Number(KPTicketLedger.total()) : totalFreeLeft(); KPReact.show("welcome", { D: 1, B: b0, A: a1 }); } } catch (eT1) {}
    try { if (window.KTlLoop && KTlLoop.refreshBadges) KTlLoop.refreshBadges(true); } catch (eT2) {}
    return 1;
  }
  function useWelcomeCredit(slug) {
    if (welcomeCreditLeft() < 1) return null;
    var okL = false;
    try { if (window.KPTicketLedger && KPTicketLedger.spend) { var rW = KPTicketLedger.spend(1, { kind: "book", source: "welcome_credit", slug: readerSlugFor(slug) || slug || "" }); okL = !!(rW && rW.ok); } } catch (eL) {}
    if (!okL) {
      try {
        var o = JSON.parse(lsGet(WELCOME_KEY) || "null") || { n: 0 };
        o.n = Math.max(0, (Number(o.n) || 0) - 1);
        if (o.n <= 0) { o.used = 1; o.n = 0; }
        o.slug = slug || ""; o.at = Date.now();
        lsSet(WELCOME_KEY, JSON.stringify(o));
      } catch (e) {}
    }
    try { if (window.KorenartGate && typeof window.KorenartGate.unlockLocal === "function") window.KorenartGate.unlockLocal(readerSlugFor(slug)); } catch (e) {}
    try { var vWC = vaultAutoSave(slug, "ticket", vaultMetaFromPage(slug)); if (vWC && vWC.added) vaultNotifyNow(); } catch (eVW) {}
    return 0;
  }
  /*::MZ_READREWARD_MEMBER:: 2026-12-21 독서 완료 보상 — 유료 구간 60화면 정독 시 무료 열람권 +1장(하루 최대 1장) */
  var READ_REWARD_KEY = "korenart_read_reward_v1";
  var READ_REWARD_NEED = 25;   /* 2026-12-21 최종 확정 — 유료 본문 25화면 × 8초 이상 정독 → 하루 최대 1장 */
  /* ::KP_REWARD_SERVER_V1:: 2026-12-25 W16 — 무료 열람권 서버 D1 원장 (pickle_bonus · read_reward) 호출 */
  var KP_RW_API = 'https://korenart-reviews-api.korenart2030.workers.dev/api';
  function kpRwTok() { try { return state.token || localStorage.getItem('korenart_member_token_v1') || ''; } catch (e) { return ''; } }
  function kpRwPost(path, payload) {
    var tk = kpRwTok();
    if (!tk) return Promise.resolve(null);
    var body = Object.assign({ token: tk }, payload || {});
    return fetch(KP_RW_API + path, { method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + tk }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().catch(function () { return null; }); })
      .catch(function () { return null; });
  }
  function kpRwSetBalance(j) {
    if (!j || typeof j.free_credits !== 'number') return false;
    if (state.member) { state.member.free_credits = j.free_credits; try { lsSet(K.member, JSON.stringify(state.member)); } catch (e) {} }
    try { document.dispatchEvent(new CustomEvent('km:member', { detail: { member: state.member, token: state.token } })); } catch (e2) {}
    return true;
  }
  function kpRwMarkPickleServer() {
    try { lsSet("korenart_pickle_bonus_v1", JSON.stringify({ total: 5, remaining: 0, granted: true, at: Date.now(), server: true })); } catch (e) {}
    try { lsSet("korenart_pickle_claimed_v1", "1"); } catch (e1) {}
    try { lsSet("knplay_tickets_v1", JSON.stringify({ count: 0, granted: {}, cleared: {}, daily: { d: "", n: 0 } })); } catch (e2) {}
  }
  var READ_REWARD_TXT = {
    ko: "📚 독서 완료 보상! 유료 구간 25화면을 정독했어요 — 무료 열람권 +1장이 지급됐습니다",
    en: "📚 Reading reward! You finished 25 paid screens — 1 free book pass has been added",
    ja: "📚 読了ボーナス！有料区間25画面を読了 — 無料閲覧券 +1枚をプレゼント",
    zh: "📚 閱讀完成獎勵！已讀完付費區間 25 畫面 — 已贈送免費閱覽券 +1 張"
  };
  /* 2026-12-21 최종 확정 — 선행 미션(이메일 등록 + AI 무료 가입 + 공유/친구 초대)을 마치면 '평생 매일 1권 무료 독서 보상' 활성화 */
  var MISSION_TXT = {
    ko: { ready: "✅ 평생 매일 1권 무료 독서 보상 활성화됨", pending: "앞 미션을 마치면 25화면 정독 보상(하루 최대 1장)이 열려요!", pendingToast: "앞 미션(이메일·AI·공유)을 마치면 25화면 정독 보상(하루 최대 1장)이 열려요!", m1: "이메일", m2: "AI 가입", m3: "공유·초대", done: "완료", todo: "남음" },
    en: { ready: "✅ Your daily free-book reading reward is active", pending: "Finish the quick missions to unlock the 25-screen reading reward (max 1 pass a day)!", pendingToast: "Finish the quick missions (email · AI · share) to unlock the 25-screen reading reward (max 1 pass a day)!", m1: "Email", m2: "AI sign-up", m3: "Share/invite", done: "done", todo: "to do" },
    ja: { ready: "✅ 毎日1冊無料の読了特典が有効です", pending: "前のミッションをクリアすると、25画面読了の特典（1日最大1枚）が開きます！", pendingToast: "前のミッション（メール・AI・シェア）をクリアすると、25画面読了の特典（1日最大1枚）が開きます！", m1: "メール", m2: "AI登録", m3: "シェア・招待", done: "完了", todo: "未" },
    zh: { ready: "✅ 每天免費 1 本的閱讀獎勵已啟用", pending: "完成前置任務，立即開啟 25 畫面讀完獎勵（每日最多 1 張）！", pendingToast: "完成前置任務（信箱·AI·分享），立即開啟 25 畫面讀完獎勵（每日最多 1 張）！", m1: "信箱", m2: "AI 註冊", m3: "分享·邀請", done: "完成", todo: "未完成" }
  };
  function missionEmailDone() { return !!(isLoggedIn() && state.member); }
  function missionAiDone() { try { return !!lsGet("korenart_pickle_bonus_v1"); } catch (e) { return false; } }
  function missionShareDone() {
    try { if (shareRewardDoneLocal()) return true; } catch (e) {}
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
  function rrToday() {
    var d = new Date();
    function p(n) { return (n < 10 ? "0" : "") + n; }
    return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
  }
  function rrLoad() {
    try { var o = JSON.parse(lsGet(READ_REWARD_KEY) || "null"); if (o && typeof o === "object") { o.pages = o.pages || {}; o.last = o.last || ""; return o; } } catch (e) {}
    return { pages: {}, last: "" };
  }
  function rrSave(o) { try { lsSet(READ_REWARD_KEY, JSON.stringify(o)); } catch (e) {} }
  function rrGrantCredit(slug) {
    /* ::KP_REWARD_SERVER_V1:: read_reward 서버 D1 원장 우선 (책 슬러그별 1회 · 하루 1장) */
    function localFallback() {
      try {
        var o = JSON.parse(lsGet(WELCOME_KEY) || "null") || { n: 0 };
        o.n = Math.max(0, Number(o.n) || 0) + 1; o.used = 0; o.at = Date.now();
        lsSet(WELCOME_KEY, JSON.stringify(o));
      } catch (e) {}
      try { mountNav(); mountProductCta(); renderGateCreditCta(); } catch (e) {}
    }
    if (kpRwTok()) {
      kpRwPost("/reward/read_reward", { slug: String(slug || state.readerSlug || ""), screens: READ_REWARD_NEED, source: "book_read_25" }).then(function (j) {
        if (j && j.ok) {
          kpRwSetBalance(j);
          try { mountNav(); mountProductCta(); renderGateCreditCta(); } catch (e) {}
          if (j.granted) { try { window.korenPet && window.korenPet.react('read_done'); } catch (e1) {} }
        } else if (!j) { localFallback(); }   /* 서버 무응답 → 기존 로컬 지급 폴백 */
      });
      return;
    }
    localFallback();
  }
  function rewardScreenRead(d) {
    if (!d || !d.slug || !d.key) return;
    if (!isLoggedIn() || !state.member) return;      /* 이메일 로그인·등록 회원 전용 */
    if (Number(d.seconds) < 8) return;               /* 화면당 최소 8초 이상 체류 */
    if (!readingRewardReady()) {                      /* 선행 미션 미완료 → 앞 미션 안내 */
      if (!rrPendingShown) {
        rrPendingShown = true;
        var pl = currentLang();
        try { toast((MISSION_TXT[pl] || MISSION_TXT.ko).pendingToast, 5200); } catch (e) {}
      }
      return;
    }
    var slug = String(d.slug), key = String(d.key);
    var o = rrLoad();
    var pg = o.pages[slug] || (o.pages[slug] = {});
    if (pg[key]) return;                              /* 고유 화면만 */
    pg[key] = 1;
    var cnt = 0; for (var k in pg) if (Object.prototype.hasOwnProperty.call(pg, k)) cnt++;
    if (cnt >= READ_REWARD_NEED) {
      var today = rrToday();
      if (o.last !== today) {                        /* 하루 최대 1장 */
        o.last = today;
        /* 60화면을 채운 만큼 비우고 다음 사이클 적립을 이어 간다 */
        var keys = Object.keys(pg), left = keys.length - READ_REWARD_NEED;
        var np = {};
        for (var i = READ_REWARD_NEED; i < keys.length; i++) np[keys[i]] = 1;
        o.pages[slug] = np;
        rrSave(o);
        rrGrantCredit(slug);
        try{window.korenPet&&window.korenPet.react('read_done');}catch(e){} /*W9PET:read_done*/
        var l = currentLang();
        toast(READ_REWARD_TXT[l] || READ_REWARD_TXT.ko, 5600);
        return;
      }
    }
    rrSave(o);
  }
  try {
    document.addEventListener("korenart:readreward-screen", function (e) { try { rewardScreenRead(e.detail); } catch (er) {} });
  } catch (e) {}
  function totalFreeLeft() {
    try { if (window.KPTicketLedger && typeof KPTicketLedger.total === 'function') return Math.max(0, Math.round(Number(KPTicketLedger.total()) || 0)); } catch (eL) {}
    return pickleBonusLeft() + memberCreditCount() + welcomeCreditLeft();
  }
  function pickleUnlockedSlug(slug) {
    try { return !!(window.KorenartGate && window.KorenartGate.pickleUnlocked && window.KorenartGate.pickleUnlocked(slug)); } catch (e) { return false; }
  }
  function renderGateCreditCta() {
    var b = document.getElementById("mz-gate-credit-cta");
    if (!b) return;
    var n = totalFreeLeft();
    var locked = !(window.KorenartGate && window.KorenartGate.isUnlocked && window.KorenartGate.isUnlocked());
    if (n >= 1 && locked) {
      var lang = normalizeGateLang(htmlLang());
      var slug = pathInfo().slug || state.readerSlug || "";
      b.hidden = false;
      b.textContent = String(CREDIT_CTA[lang] || CREDIT_CTA.ko).replace(/\{N\}/g, String(n)).replace(/\{M\}/g, String(Math.max(0, n - 1)));
      b.setAttribute("data-km-slug", slug);
      b.setAttribute("data-km-left", String(n));
    } else {
      b.hidden = true;
    }
  }
  /* 2026-12-21 — 상세 페이지 메인 버튼(.pdp-hero__cta--free) 자체를 상태에 따라 전환한다.
     ① 열람권 1장 이상 + 미해제(잠금 해제 가능한 책): '열람권으로 책 전체 무료 보기' → 클릭 시 doCreditCta(1장 차감·즉시 해제 후 리더로)
     ② 이미 잠금 해제된 책(done): '책 전체 바로 보기' → 바로 전체 열람
     ③ 열람권 0장 + 미해제: 원래의 '앞 20%(30%) 무료로 보기' 그대로 (원문 복원)
     중복되는 별도 상단 배너(#km-credit-cta-top)는 두지 않는다. */
  /* ==== WAVE15.5 (#75514) — PDP 진입 통일: 30% 무료 미리 보기는 그대로 두고
     옆에 [열람권 1장으로 바로 전권 열기] 버튼을 병행 (미리 보기 없이 자동 차감 0) ==== */
  var PDP_TICKET_TXT = {
    ko: { t: "🎟 열람권 1장으로 바로 전권 열기", s: "보유 열람권 {N}장 · 클릭 즉시 전체 열람" },
    en: { t: "🎟 Open the whole book now with 1 pass", s: "{N} free pass(es) left · click to read it all" },
    ja: { t: "🎟 閲覧券1枚ですぐ全文を開く", s: "残り閲覧券{N}枚・クリックですぐ全文閲覧" },
    zh: { t: "🎟 用 1 張閱覽券立即開啟全書", s: "剩餘 {N} 張閱覽券・點擊立即解鎖全文" },
    de: { t: "🎟 Mit 1 Pass das ganze Buch sofort öffnen", s: "Noch {N} Gratis-Pass · Klick öffnet das ganze Buch" },
    fr: { t: "🎟 Ouvrir tout le livre avec 1 pass", s: "{N} pass(es) gratuit(s) restant(s) · un clic ouvre tout le livre" },
    es: { t: "🎟 Abrir el libro completo con 1 pase", s: "Quedan {N} pases gratis · pulsa para leerlo entero" }
  };
  function patchPdpFreeCta(mode, n, slug, lang) {
    var a = document.querySelector(".pdp-hero__cta--free");
    if (!a) return;
    var tb = document.getElementById("km-ticket-cta");
    if (mode === "credit") {
      var tx = PDP_TICKET_TXT[lang] || PDP_TICKET_TXT.de || PDP_TICKET_TXT.ko;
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
      tb.setAttribute("data-km-act", "credit-cta");
      tb.setAttribute("data-km-slug", slug);
      tb.setAttribute("data-km-pdp-credit", "1");
      tb.setAttribute("href", readerPathFor(slug));
      return;
    }
    if (tb) tb.style.display = "none";
    /* 원래 무료 미리 보기 버튼은 절대 덮어쓰지 않는다(구버전이 덮어쓴 경우만 원문 복원) */
    if (a.getAttribute("data-km-orig-b") !== null) {
      var ob = a.querySelector("b"), osm = a.querySelector("small");
      if (ob) ob.textContent = a.getAttribute("data-km-orig-b");
      if (osm) osm.textContent = a.getAttribute("data-km-orig-s");
      a.removeAttribute("data-km-act"); a.removeAttribute("data-km-slug"); a.removeAttribute("data-km-pdp-credit"); a.removeAttribute("data-km-cta-mode");
      if (a.getAttribute("data-km-orig-href")) a.setAttribute("href", a.getAttribute("data-km-orig-href"));
    }
  }

  function mountProductCta() {
    var pi = pathInfo();
    if (pi.type !== "product") return;
    var old = document.getElementById("km-credit-cta-top");
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var n = totalFreeLeft();
    var fl = bookFlags(pi.slug, pi.lang);
    /* 2026-12-22 — 단권 소장(owned_slugs) 책도 '책 전체 바로 보기' 상태로 */
    var owned = !!(isLoggedIn() && state.member && (state.member.owned_slugs || []).indexOf(pi.slug) >= 0);
    var done = owned || (isLoggedIn() && state.member && (state.member.unlocked_slugs || []).indexOf(pi.slug) >= 0) || isLocalUnlocked(pi.slug);
    var mode = done ? "done" : ((n >= 1 && fl.redeemable) ? "credit" : "");
    patchPdpFreeCta(mode, n, pi.slug, currentLang());
  }
  function doCreditCta(el) {
    var lang = currentLang();
    var pi = pathInfo();
    var slug = el.getAttribute("data-km-slug") || pi.slug || state.readerSlug || "";
    if (!slug) return;
    /* WAVE14-LOGIN-GATE (#72811): 비로그인 열람권 사용(책 해금) 차단 — 무료 이메일 로그인 모달 */
    if (!isLoggedIn()) { try { openModal("signup", { lang: currentLang(), from: "ticket_login_gate" }); } catch (eLG) {} return; }
    if (el.getAttribute("data-km-busy") === "1") return;
    /* 2026-12-24 ::KP_TICKET_LEDGER_GUARD:: 연타 방지 — 800ms 재진입 금지 (전에는 busy 를 검사만 하고 설정하지 않았다) */
    try { el.setAttribute("data-km-busy", "1"); } catch (eB) {}
    setTimeout(function () { try { el.removeAttribute("data-km-busy"); } catch (eB2) {} }, 800);
    var rslug = readerSlugFor(slug);
    /* ① 로컬 열람권(원장 base + welcome)이 있으면 원장 1장 차감·즉시 해제(두 미러 함께 -1, 토스트는 원장이 표시) */
    var localLeft = 0;
    try { localLeft = (window.KPTicketLedger && KPTicketLedger.localTotal) ? Number(KPTicketLedger.localTotal()) || 0 : (pickleBonusLeft() + welcomeCreditLeft()); } catch (eL0) {}
    if (localLeft >= 1) {
      var rC = null;
      try { if (window.KPTicketLedger && KPTicketLedger.spend) rC = KPTicketLedger.spend(1, { kind: "book", source: "pdp_credit_cta", slug: rslug, allowMember: false }); } catch (eL) {}
      if (rC && rC.ok) {
        try { if (window.KorenartGate && typeof window.KorenartGate.unlockLocal === "function") { window.KorenartGate.unlockLocal(rslug); window.KorenartGate.unlockLocal(slug); } } catch (eU) {}
        try { refreshGates(); renderGateCreditCta(); mountProductCta(); } catch (eR0) {}
        try { var vCC = vaultAutoSave(slug, "ticket", vaultMetaFromPage(slug)); if (vCC && vCC.added) vaultNotifyNow(); } catch (eVCC) {}
        if (pi.type === "reader") return;
        try { sessionStorage.setItem("kp_reaction_pending_v1", JSON.stringify({ kind: "book", D: 1, B: rC.before, A: rC.after })); } catch (ePR) {}
        location.href = readerPathFor(slug);
        return;
      }
    }
    /* ② 첫 이메일 등록 즉시 열람권(브라우저 지급) — 있으면 바로 이 책 열기 */
    if (welcomeCreditLeft() >= 1) {
      useWelcomeCredit(slug);
      toast(CREDIT_USED_WELCOME[lang] || CREDIT_USED_WELCOME.ko, 4200);
      if (pi.type === "reader") { refreshGates(); renderGateCreditCta(); mountProductCta(); return; }
      location.href = readerPathFor(slug);
      return;
    }
    /* ③ 없으면 회원 무료 열람권 차감·즉시 해제 (서버 D1 차감) */
    if (memberCreditCount() >= 1) {
      claimBook(slug, { reader: pi.type === "reader" }).then(function () {
        /* 리더로 이동하지 못한 경우에도 버튼을 최신 상태(done 또는 0장 → 원문 복원)로 즉시 갱신 */
        try { refreshGates(); renderGateCreditCta(); mountProductCta(); } catch (e) {}
      }, function () {});
      return;
    }
    renderGateCreditCta(); mountProductCta();
  }

  /* /store/member/ 첫 화면 인라인 가입 폼 — 모달과 같은 검증·같은 API·같은 자동 재시도 */
  function doMemberPageSignup() {
    var lang = modalLang();
    var errEl = document.getElementById("km-mp-signup-err");
    var btn = document.getElementById("km-mp-signup-submit");
    var email = (($("#km-mp-email") || {}).value || "").trim();
    var selLang = normLang((($("#km-mp-lang") || {}).value || lang));
    var ref = getRef();   /* 화면 입력칸 없음 — ?ref= 초대 링크로 들어온 값만 백그라운드로 사용 */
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
      if (btn) { btn.disabled = false; btn.textContent = x("signup_now", lang); }
      if (data && data.token) { setSession(data.token, data.member); grantWelcomeCredit(); mountNav(); }
      try { if (window.KorenartPin6 && typeof window.KorenartPin6.promptSetPin === "function") window.KorenartPin6.promptSetPin(data.token); } catch (eKP6) {}
      lsDel(K.ref);
      savePicks(email, picks);
      state.memberLang = normLang(selLang);
      openModal("done", { lang: normLang(selLang), slug: "", bookTitle: "", email: email, signupData: data || {} });
      renderMemberPage();
    }).catch(function (e) {
      if (btn) { btn.disabled = false; btn.textContent = x("signup_now", lang); }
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

  function doFindSubmit(inline) {
    var lang = modalLang();
    var emailInput = inline ? $("#km-mp-find-email") : $("#km-find-email");
    var errBox = inline ? $("#km-mp-find-err") : $("#km-find-err");
    var email = ((emailInput || {}).value || "").trim();
    function err(msg) { if (errBox) errBox.textContent = msg; }
    err("");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { err(x("need_email", lang)); return; }
    if (!hasApi()) { err(x("service_pending", lang)); return; }
    var btn = inline ? $("#km-mp-find-submit") : $("#km-find-submit");
    if (btn) { btn.disabled = true; btn.textContent = UI(lang).magic_working || "…"; }
    apiPost("request_magic_link", { email: email, lang: normLang(lang) }).then(function (data) {
      /* KMB_WAVE12 — 미가입(registered:false) 이메일: 방금 입력한 이메일 그대로 [무료등록] 자동 전환 */
      if (data && data.registered === false) {
        try { if (window.korenPet && typeof korenPet.say === "function") korenPet.say("login_unregistered"); } catch (eKbU) {}
        if (inline) {
          var box0 = document.getElementById("km-mp-find-done");
          if (box0) box0.innerHTML = '<p class="km-ok">' + esc(data.message || "") + '</p><button type="button" class="km-btn km-btn--green km-btn--block" data-km-act="signup" data-km-email="' + esc(email) + '">' + esc(x("signup_now", lang)) + "</button>";
          if (btn) { btn.disabled = false; btn.textContent = UI(lang).magic_button || ""; }
        }
        openModal("signup", { lang: lang, email: email, bubbleKey: "login_unregistered" });
        return;
      }
      if (inline) {
        var box = document.getElementById("km-mp-find-done");
        if (box) box.innerHTML = '<p class="km-ok">' + esc((data && data.message) || UI(lang).magic_sent || "") + "</p>";
        if (btn) { btn.disabled = false; btn.textContent = UI(lang).magic_button || ""; }
        try { if (window.korenPet && typeof korenPet.say === "function") korenPet.say("login_sent"); } catch (eKbS2) {}
      } else {
        state.modalCtx = { lang: lang, message: (data && data.message) || UI(lang).magic_sent || "", bubbleKey: "login_sent" };
        state.modalView = "findSent";
        renderModal();
      }
    }).catch(function (e) {
      if (btn) { btn.disabled = false; btn.textContent = UI(lang).magic_button || ""; }
      err(errText(e, lang));
    });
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
    if (!slug) { err(x("coupon_need_book", lang)); return; }
    if (!hasApi()) { err(x("service_pending", lang)); return; }
    var btn = inline ? $("[data-km-act='mp-coupon-apply']") : $("#km-coupon-apply");
    if (btn) { btn.disabled = true; btn.textContent = x("coupon_working", lang); }
    apiPost("redeem_coupon", { coupon_code: code, slug: slug, lang: normLang(lang) }).then(function (data) {
      if (btn) { btn.disabled = false; btn.textContent = x("coupon_apply", lang); }
      if (!data || data.unlocked_slug !== slug) { err(errText({ code: "SERVER_ERROR" }, lang)); return; }
      lsDel(K.coupon);
      if (state.token && data.member) setSession(state.token, data.member);
      else if (data.member && !state.token) { state.member = data.member; lsSet(K.member, JSON.stringify(data.member)); }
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
    if (token && hasApi()) { apiPost("logout", { token: token }).catch(function () {}); }
    /* KPB_PIN6 — 로그아웃: 현재 기기 토큰 해제 */
    try { if (window.KorenartPin6 && typeof window.KorenartPin6.onLogout === "function") window.KorenartPin6.onLogout(token); } catch (eKP6) {}
    clearSession();
    state.claimNotice = ""; state.claimErrorText = ""; state.magicError = "";
    if (pathInfo().type === "member") renderMemberPage();
  }

  /* ------------------------------------------------ nav */
  function navHtml(lang) {
    var ui = UI(lang);
    /* 2026-12-20 05:03 — 상단 바에 총 무료 열람권(회원 크레딧 + 피클 보너스)을 🎟️ 배지로 실시간 표시 */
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
    /* 2026-12-20 05:30 — 상단 바 호스트가 없는 리더(자체 헤더)·체험판·랜딩·목록에도 🎟️ 열람권 배지·로그인 버튼을 표시 */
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

  /* ------------------------------------------------ banner (main pages)
     v5: 로그인 + 무료 열람권 N장 → "🎁 무료 열람권 N장이 준비됐어요! 아래에서 표지를 보고 원하는 책을 고르면 바로 무료로 열립니다"
     비로그인/0장 → 이메일 무료 등록 배너(버튼 1개). 상단 쿠폰 아이콘 버튼은 없다. */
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
    /* WAVE3-MAIN-NOBANNER (#68681 #68772) — 메인 4탭 허브에서는 무료 열람권/이메일 등록 배너를 표시하지 않는다 */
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
    if (isLoggedIn() || isAdFree()) { /* 2026-12-23 — 로그인/이메일 등록· VIP·24h 체험: 이메일 등록 배너 전면 숨김 */
      b.className = "km-banner";
      b.setAttribute("aria-label", "");
      b.setAttribute("data-km-banner-mode", "hidden");
      b.style.display = "none";
      row.innerHTML = "";
      return;
    }
    /* 2026-12-23 §7 — 메인 페이지 상단 이메일 등록은 #km-hero-form 1곳만(배너 중복 제거) */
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

  /* 2026-12-20 — 추천 링크(?ref=CODE)로 들어온 친구에게 보여 주는 100% 무료 원스톱 2단계 환영 배너 (4개국)
     KO: ① 피클 AI 100% 무료 가입 → 무료 열람권 5장 받기 → ② 이메일 1초 등록 → +1장 더 (총 6장!)
     EN/JA/ZH: 글로벌 AI 무료 가입(연결 시) 또는 이메일 1초 등록 → +1장! (한국어 전용 피클 링크는 절대 노출하지 않는다) */
  var REFW = {
    ko: {
      badge: "🎉 친구 초대 링크로 오셨어요 · 100% 무료",
      title: "지금 가입하면 100% 무료 — 무료 열람권 총 6장!",
      s1t: "① 피클 AI 100% 무료 가입 → 무료 열람권 <b>5장</b> 받기",
      s1b: "🥒 피클 AI 100% 무료 가입하고 5장 받기 →",
      s1n: "새 창에서 피클 AI 무료 가입을 마치고 이 화면으로 돌아오면 5장이 자동으로 들어와요.",
      s2t: "② 이메일 1초 등록 → <b>+1장 더</b> (총 6장!)",
      btn: "🎁 이메일 넣고 바로 +1장 받기 →",
      note: "이메일을 넣으면 무료 열람권 1장이 그 자리에서 바로 지급되고, 초대해 준 친구도 1권 무료로 열립니다."
    },
    en: {
      badge: "🎉 You're here by a friend's invite · 100% free",
      title: "Sign up 100% free — get your free book pass!",
      s1t: "① Free email sign-up in 1 second → <b>1 free book pass</b>",
      btn: "🎁 Enter your email and get +1 pass now →",
      s2t: "② Share with a friend → <b>+1 more</b> (your friend gets 1 free book too!)",
      s1tG: "① Join {partner} 100% free → get <b>5 free passes</b>",
      s1bG: "🎁 Start {partner} free and get 5 passes →",
      s1nG: "Finish your free sign-up with {partner} in the new tab and come back — 5 passes are added automatically.",
      s2tG: "② Free email sign-up in 1 second → <b>+1 more</b> (6 total!)",
      btnG: "🎁 Sign up in 1 second and get +1 more →",
      note: "Enter your email and your 1 free book credit is added on the spot — the friend who invited you also gets a book free."
    },
    ja: {
      badge: "🎉 友だちの招待リンクから来られました · 100% 無料",
      title: "今すぐ登録で 100% 無料 — 無料閲覧券をプレゼント！",
      s1t: "① メールで1秒無料登録 → <b>無料閲覧券1枚</b>",
      btn: "🎁 メールを入れてすぐ +1枚もらう →",
      s2t: "② 友だちにシェア → <b>もう＋1枚</b>（友だちも1冊無料！）",
      s1tG: "① {partner} を100%無料で始める → <b>無料閲覧券5枚</b>",
      s1bG: "🎁 {partner} を無料で始めて5枚もらう →",
      s1nG: "新しいタブで {partner} の無料登録を済ませてこの画面に戻ると、5枚が自動で付与されます。",
      s2tG: "② メールで1秒無料登録 → <b>もう＋1枚</b>（合計6枚！）",
      btnG: "🎁 メールを入れてすぐ +1枚もらう →",
      note: "メールアドレスを入れると無料閲覧券1枚がその場ですぐ付与され、招待した友だちも1冊無料で読めます。"
    },
    zh: {
      badge: "🎉 您由朋友的邀請連結而來 · 100% 免費",
      title: "現在註冊 100% 免費 — 免費閱覽券馬上送！",
      s1t: "① 信箱 1 秒免費註冊 → <b>免費閱覽券 1 張</b>",
      btn: "🎁 填信箱立刻拿 +1 張 →",
      s2t: "② 分享給朋友 → <b>再 +1 張</b>（朋友也免費 1 本！）",
      s1tG: "① 免費加入 {partner} → <b>免費閱覽券 5 張</b>",
      s1bG: "🎁 免費開始 {partner} 拿 5 張 →",
      s1nG: "在新分頁完成 {partner} 免費註冊後回到本頁，5 張會自動發放。",
      s2tG: "② 信箱 1 秒免費註冊 → <b>再 +1 張</b>（共 6 張！）",
      btnG: "🎁 填信箱立刻拿 +1 張 →",
      note: "填入信箱，免費閱覽券 1 張立即當場贈送，邀請您的朋友也能免費讀 1 本。"
    }
  };
  function globalAiOffer(lang) {
    /* 2026-12-22 — 승인 제휴 풀에서 로테이션 픽(없으면 구버전 offer[lang] 폴백) */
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
    if (lang === "ko") {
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
        steps += '<div class="km-refwelcome__step km-refwelcome__step--share"><p class="km-refwelcome__st">' + R.s2t + "</p></div>";
      }
    }
    return '<div class="km-refwelcome__in">' +
      '<p class="km-refwelcome__badge">' + esc(R.badge) + "</p>" +
      '<p class="km-refwelcome__title" id="km-refwelcome-title">' + R.title + "</p>" +
      '<div class="km-refwelcome__steps">' + steps + "</div>" +
      '<p class="kmhf__note">' + esc(R.note) + ' · <button type="button" data-km-act="privacy">' + esc(x("privacy_link", lang)) + "</button></p>" +
      "</div>";
  }
  /* 추천 링크(?ref=CODE)로 들어온 친구에게 가장 먼저 보여 주는 100% 무료 원스톱 2단계 환영 배너 */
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

  /* ------------------------------------------------ product page box */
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
    var free = (D.books.free[lang] || []).indexOf(slug) >= 0;
    var red = (D.books.redeem[lang] || []).some(function (x) { return x.s === slug; });
    var known = free || red;
    if (!known) {
      /* 2026-12-23 — PDP 슬러그 ≠ 리더 슬러그(cert-* 22종)에서도 리더 링크를 찾는다 */
      var rs = readerSlugFor(slug);
      var hasReader = !!document.querySelector('a[href*="/read/' + slug + '/"]') || (!!rs && rs !== slug && !!document.querySelector('a[href*="/read/' + rs + '/"]'));
      var ld = parseProductLd();
      if (ld.price === 0) free = true;
      if (!free && hasReader) red = true;
    }
    return { free: free, redeemable: red && !free };
  }
  /* 2026-12-21 최종 확정 — 상세 페이지 테두리 박스 1개: 「평생 매일 1권 무료로 보는 방법」 3줄 + 선행 미션 상태 + [공유하기] + 작은 GAMEOK 링크 */
  var UXM_TXT = {
    ko: { title: "🎁 평생 매일 1권 무료로 보는 방법",
          l1: "① 먼저 무료 회원 가입 후 돌아오면 무료 열람권 5장 · 더 필요하면 이메일·친구 초대",
          l2: "② 유료 본문 25화면 정독 → 열람권 +1장 (하루 최대 1장 · 읽은 날만)",
          l3: "③ 다 귀찮고 광고 없이 보려면 → 월 ₩2,900 구독",
          share: "공유하기", play: "🎮 코렌아트 플레이 무료 게임 놀이터", aria: "평생 매일 1권 무료로 보는 방법" },
    en: { title: "🎁 How to Read One Book Free Every Day",
          l1: "① First: free sign-up, then come back → 5 free book passes · then email · share with a friend if you need more",
          l2: "② Read 25 paid screens → +1 free book pass (max 1 a day · only on days you finish 25)",
          l3: "③ Prefer it simple, no ads → $2.99 a month",
          share: "Share", play: "🎮 KORENART PLAY free game playground", aria: "How to read one book free every day" },
    ja: { title: "🎁 毎日1冊ずっと無料で読む方法",
          l1: "① まず無料会員登録して戻ると 無料閲覧券5枚 · もっと必要ならメール・友だち招待",
          l2: "② 有料本文25画面を読了 → 閲覧券 +1枚（1日最大1枚・25画面読み切った日のみ）",
          l3: "③ 広告なしですっきり読みたい方は月額 ¥390 プラン",
          share: "シェアする", play: "🎮 KORENART PLAY 無料ゲームひろば", aria: "毎日1冊ずっと無料で読む方法" },
    zh: { title: "🎁 每天免費讀 1 本的秘訣",
          l1: "① 先免費註冊後回到本頁 → 免費閱覽券 5 張 · 還需要再填信箱・邀請好友",
          l2: "② 讀完付費本文 25 畫面 → 閱覽券 +1 張（每日最多 1 張 · 僅限讀完 25 畫面的當天）",
          l3: "③ 想更輕鬆無廣告 → 每月 NT$89 訂閱",
          share: "分享", play: "🎮 KORENART PLAY 免費遊戲樂園", aria: "每天免費讀 1 本的秘訣" },
    de: { title: "🎁 Täglich 1 Buch kostenlos lesen – so geht es",
          l1: "① Zuerst kostenlos registrieren und zurückkehren → 5 Gratis-Lesepässe · mehr brauchen? E-Mail · Freunde einladen",
          l2: "② 25 gebührenpflichtige Bildschirme lesen → +1 Gratis-Lesepass (max. 1 pro Tag · nur an Tagen mit 25)",
          l3: "③ Einfach ohne Werbung → 2,99 € im Monat",
          share: "Teilen", play: "🎮 KORENART PLAY kostenloser Spielplatz", aria: "Täglich 1 Buch kostenlos lesen" },
    fr: { title: "🎁 Lire 1 livre gratuit chaque jour",
          l1: "① D’abord l’inscription gratuite, puis retour → 5 passes gratuits · plus besoin ? e-mail · inviter un ami",
          l2: "② Lire 25 écrans payants → +1 pass gratuit (max. 1 par jour · les jours où 25 écrans sont lus)",
          l3: "③ Plus simple, sans pub → 2,99 € par mois",
          share: "Partager", play: "🎮 KORENART PLAY espace de jeux gratuits", aria: "Lire 1 livre gratuit chaque jour" },
    es: { title: "🎁 Leer 1 libro gratis cada día",
          l1: "① Primero registro gratis y vuelve → 5 pases gratis · ¿más? correo · invitar a un amigo",
          l2: "② Leer 25 pantallas de pago → +1 pase gratis (máx. 1 al día · solo los días que leas 25)",
          l3: "③ Sin complicaciones y sin anuncios → 2,99 € al mes",
          share: "Compartir", play: "🎮 KORENART PLAY zona de juegos gratis", aria: "Leer 1 libro gratis cada día" }
  };
  function mountProductHub() {
    var pi = pathInfo();
    if (pi.type !== "product") return;
    if (document.getElementById("km-uxhub")) return;
    var body = document.querySelector(".pdone__body");
    if (!body) return;
    var lang = currentLang();
    var t = UXM_TXT[lang] || UXM_TXT.ko;
    var mt = MISSION_TXT[lang] || MISSION_TXT.ko;
    var sec = document.createElement("section");
    sec.id = "km-uxhub"; sec.className = "km-uxhub km-uxhub--simple";
    sec.setAttribute("aria-label", t.aria);
    var logged = isLoggedIn() && state.member && state.member.referral_link;
    /* 2026-12-22 — 페이지에 단일 추천 카드(#km-share-end)가 있으면 여기의 공유 버튼은 숨겨 복사 바를 1개로 통일 */
    var shareBtn = document.getElementById("km-share-end") ? "" : (logged
      ? '<button type="button" class="km-uxhub__share" data-km-act="shset" data-km-kind="share" data-km-lang="' + esc(lang) + '" data-km-url="' + esc(state.member.referral_link) + '" data-km-text="' + esc(state.member.referral_share_text || String(UI(lang).share_text || "").replace("{link}", state.member.referral_link)) + '">' + esc(t.share) + '</button>'
      : '<button type="button" class="km-uxhub__share" data-km-act="copy-need-login" data-km-lang="' + esc(lang) + '">' + esc(t.share) + '</button>');
    var ready = readingRewardReady();
    var status = '<p class="km-uxhub__status ' + (ready ? 'is-ready' : 'is-wait') + '">' + esc(ready ? mt.ready : mt.pending) + '</p>' +
      (missionEmailDone() ? missionChecklistHtml(lang) : '');
    sec.innerHTML =
      '<p class="km-uxhub__title">' + esc(t.title) + '</p>' + status +
      '<ul class="km-uxhub__list"><li>' + esc(t.l1) + '</li><li>' + esc(t.l2) + '</li><li>' + esc(t.l3) + '</li></ul>' +
      '<div class="km-uxhub__row">' + shareBtn +
      '<a class="km-uxhub__play" href="https://korenart.kr/play/' + esc(lang) + '/" rel="noopener">' + esc(t.play) + ' →</a></div>';
    var anchorEl = body.querySelector(".pd__buynote");
    if (anchorEl && anchorEl.parentNode) anchorEl.parentNode.insertBefore(sec, anchorEl.nextSibling);
    else {
      var firstSec = body.querySelector(".section");
      if (firstSec && firstSec.parentNode) firstSec.parentNode.insertBefore(sec, firstSec);
      else body.appendChild(sec);
    }
    /* 2026-12-23 §7 — 상세 페이지: 초대 박스(#km-share-end)를 미션 박스(km-uxhub) 바로 아래 상단으로 모으고, mz-pickle 중복은 제거 */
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
    /* 2026-12-21 UX 정리 — 비로그인 방문자에게는 상품 상세 상단 pdp-hero 의 ① 무료 열람·보관 블록이
       같은 안내를 이미 한 블록으로 보여 준다. 중복 박스를 숨겨 안내를 한곳으로 모은다. */
    if (!isLoggedIn() && document.querySelector("[data-pdp-hero]")) { box.style.display = "none"; box.innerHTML = ""; return; }
    box.style.display = "";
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
      var credits = Number(state.member.free_credits) || 0;
      var mlink = state.member.referral_link || "";
      var mtext = state.member.referral_share_text || String(ui.share_text || "").replace("{link}", mlink);
      if (credits >= 1) {
        /* v5: 표지·소개 보고 들어온 책을 무료 열람권으로 1클릭 즉시 열기 (드롭다운·코드 입력 없음) */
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
      /* 2026-12-22 — 페이지에 단일 추천 카드(#km-share-end)가 있으면 여기의 복사 바는 중복이므로 생략 */
      if (!document.getElementById("km-share-end")) { h += refHeadlineHtml(lang); h += guestInviteShareHtml(lang); }
    }
    h += '<p class="km-note">' + esc(ui.coupon_email_notice || "") + "</p>";
    box.innerHTML = h;
  }

  /* ------------------------------------------------ reader gate + access */
  function renderGate(el) {
    if (!el) return;
    var slug = el.getAttribute("data-km-slug") || "";
    var lang = normalizeGateLang(htmlLang());
    var ui = UI(lang);
    var h = '<div class="km-gate">';
    if (isLoggedIn()) {
      var unlocked = (state.member.unlocked_slugs || []).indexOf(slug) >= 0 || (state.access && state.access.unlocked === true && state.readerSlug === slug);
      var credits = Number(state.member.free_credits) || 0;
      if (unlocked) {
        h += '<button type="button" class="km-btn km-btn--green" data-km-act="gate-reader" data-km-slug="' + esc(slug) + '">✅ ' + esc(ui.reader_unlocked || ui.unlocked_badge || "") + "</button>";
      } else if (credits >= 1) {
        /* v5: 잠금 화면에서 1클릭 즉시 무료 열람 (코드 입력·드롭다운 없음) */
        h += '<p class="km-gate__hint km-gate__ready">' + esc(nfmt(cx("credits_banner", lang), credits)) + "</p>";
        h += '<button type="button" class="km-btn km-btn--green km-gate__claim km-claim-big" id="km-gate-claim" data-km-act="claim-book" data-km-slug="' + esc(slug) + '">' + esc(nfmt(cx("claim_book_btn", lang), credits)) + "</button>";
      } else if (pickleBonusLeft() >= 1) {
        /* 피클 5권 보너스가 남아 있으면 잠금 창 맨 위 주황 버튼으로 1클릭 열람 */
        h += '<p class="km-gate__hint km-gate__ready">' + esc(nfmt(CREDIT_CTA[lang] || CREDIT_CTA.ko, totalFreeLeft())) + "</p>";
      } else {
        h += '<p class="km-gate__hint">' + esc(cx("no_credits_hint2", lang)) + "</p>";
      }
    } else {
      /* 미등록자는 위쪽 혜택 카드①의 등록 버튼으로 안내하고, 여기서는 기존 회원 찾기만 둔다 */
      h += '<button type="button" class="km-link" data-km-act="find">' + esc(ui.reader_find || "") + "</button>";
    }
    h += '<p class="km-gate__note">' + esc(ui.coupon_email_notice || "") + "</p></div>";
    el.innerHTML = h;
    /* 🎁 잠금 창 혜택 카드② 초대 영역(#mz-gate-invite-share) — 로그인 회원은 내 초대 링크를
       원클릭 복사하거나 바로 공유(카톡·LINE·WhatsApp·X·링크 복사), 미등록자는 위 등록 버튼 안내 */
    var invShare = document.getElementById("mz-gate-invite-share");
    var guestHint = document.getElementById("mz-gate-invite-guest");
    var mm = state.member || {};
    if (isLoggedIn() && mm.referral_link) {
      var stx = mm.referral_share_text || String(ui.share_text || "").replace("{link}", mm.referral_link);
      var icode = mm.referral_code || (String(mm.referral_link).match(/[?&]ref=([^&#]+)/) || [])[1] || "";
      if (invShare) invShare.innerHTML = refHeadlineHtml(lang) + gateInviteShareHtml(lang, icode, mm.referral_link, stx);
      if (guestHint) guestHint.style.display = "none";
    } else {
      /* 이메일 등록 전 — 3단계 사용법 + 같은 [🔗 내 추천 링크 복사하기] 버튼(누르면 이메일 등록/로그인 모달) */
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

  /* v5: monetize.js 인라인 게이트(.mz-gate-inline)에도 1클릭 무료 열람 버튼 + 바이럴 공유를 붙인다 */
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
        var credits = Number(state.member.free_credits) || 0;
        if (credits >= 1 && slug) {
          var btn = document.createElement("button");
          btn.type = "button";
          btn.className = "km-btn km-btn--green km-btn--block km-claim-inline";
          btn.setAttribute("data-km-act", "claim-book");
          btn.setAttribute("data-km-slug", slug);
          btn.textContent = nfmt(cx("claim_book_btn", lang), credits);
          box.insertBefore(btn, box.firstChild);
        }
        /* 2026-12-22 — 페이지에 단일 추천 카드(#km-share-end)가 이미 있으면 인라인 관문에 같은 복사 바를 또 넣지 않는다 */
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

  /* 2026-12-20 05:31 — 하단 추천(초대) 링크 공유 영역을 모든 페이지(리더·무료책·도구·상세·목록)에 예외 없이 둔다.
     로그인: 내 추천 링크 복사+공유 / 비로그인: 같은 버튼(누르면 이메일 등록·로그인 모달).
     유료 ?unlock= 코드·결제 구매자(광고 없는 리더)에게만 붙이지 않는다. */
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
    /* 2026-12-22 — 중복 추천 링크 바 전수 제거: 페이지당 추천 카드(#km-share-end)는 딱 1개만 둔다 */
    var all = $$("#km-share-end, .km-share-end");
    var old = all.length ? all[0] : null;
    for (var di = 1; di < all.length; di++) { if (all[di].parentNode) all[di].parentNode.removeChild(all[di]); }
    if (pi && pi.type === "member") { if (old && old.parentNode) old.parentNode.removeChild(old); return; }
    /* WAVE3-MAIN-NOSHARE (#68681 #68772) — 메인 4탭 허브에는 추천 링크 복사 블록을 자동 삽입하지 않는다 */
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
    /* 2026-12-23 §7 — 메인 페이지는 검색바 위(이메일 폼·미션 박스 아래) 상단에 초대 박스 1회만 */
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
    toast(msg, 6000);
    refreshGates();
    refreshInlineGates();
    mountReaderShare(pathInfo());
  }

  function bootReader(pi) {
    try{window.korenPet&&window.korenPet.react('read_start');}catch(e){} /*W9PET:read_start*/
    state.readerSlug = pi.slug;
    var lang = normalizeGateLang(htmlLang());
    if (isFreeReaderSlug(pi.slug)) {
      /* 무료 책: 로그인 회원이면 리더 하단에 친구 초대 공유 블록을 붙인다 */
      decorateInlineGates();
      mountReaderShare(pi);
      return;
    }
    patchGateDom();
    mountReaderShare(pi);
    if (!hasApi()) { decorateInlineGates(); return; }
    var params = { slug: pi.slug };
    if (state.token) params.token = state.token;
    apiJsonp("access", params).then(function (data) {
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
      if (data && typeof data.credits === "number" && state.member) {
        state.member.free_credits = data.credits;
        lsSet(K.member, JSON.stringify(state.member));
        mountNav();
        refreshGates();
      }
    }).catch(function () {});
  }

  /* ------------------------------------------------ member page (/store/member/) */
  function bookSelectHtml(blang, lang, id) {
    var list = (D.books.redeem[blang] || D.books.redeem[lang] || []).slice();
    list.sort(function (a, b) { return String(a.t).localeCompare(String(b.t)); });
    var opts = list.map(function (b) { return '<option value="' + esc(b.s) + '">' + esc(b.t) + "</option>"; }).join("");
    return '<select id="' + id + '" class="km-select">' + opts + "</select>";
  }
  function viewFindInline(lang) {
    var ui = UI(lang);
    return '<div class="km-findbox__body">' +
      '<h2 class="km-title" style="font-size:18px">' + esc(ui.magic_title || "") + "</h2>" +
      '<p class="km-sub">' + esc(ui.magic_subtitle || "") + "</p>" +
      '<label class="km-label" for="km-mp-find-email">' + esc(ui.magic_email_label || "") + "</label>" +
      '<input id="km-mp-find-email" class="km-input" type="email" autocomplete="email" inputmode="email" placeholder="' + esc(ui.email_placeholder || "you@example.com") + '">' +
      '<p class="km-err" id="km-mp-find-err" role="alert"></p>' +
      '<button type="button" class="km-btn km-btn--green km-btn--block" id="km-mp-find-submit" data-km-act="find-submit-inline">' + esc(ui.magic_button || "") + "</button>" +
      '<div id="km-mp-find-done"></div>' +
      "</div>";
  }

  /* ── 2026-12-22 📚 내 소장 도서 (평생 무광고 열람 · 최신판 PDF/EPUB 다운로드) ── */
  var MYBOOKS_L = {
    ko: { title: "📚 내 소장 도서", sub: "평생 무광고 열람 · 최신판 PDF/EPUB 다운로드", note: "법률·세법·출제기준·학제가 개정되면 최신판으로 자동 무료 업데이트됩니다.", empty: "아직 단권으로 구매한 책이 없어요. 책 상세 페이지에서 [이 책만 구매하기]로 구매하면 이곳에 평생 보관됩니다.", read: "광고 없이 바로 읽기 →", pdf: "⬇️ PDF 다운로드", epub: "⬇️ EPUB 다운로드", notready: "최신판 PDF·EPUB 파일은 준비 중입니다 — 웹 리더에서 최신판을 바로 읽을 수 있어요.", loading: "내 소장 도서를 불러오는 중…" },
    en: { title: "📚 My Library", sub: "Lifetime ad-free reading · latest-edition PDF/EPUB downloads", note: "Whenever laws, tax rules, exam standards or curricula change, your book updates to the latest edition for free.", empty: "You haven't bought a single book yet. Buy one with [Buy just this book] on any book page and it stays here for life.", read: "Read now, ad-free →", pdf: "⬇️ Download PDF", epub: "⬇️ Download EPUB", notready: "The latest PDF/EPUB file is being prepared — you can read the latest edition right away in the web reader.", loading: "Loading your library…" },
    ja: { title: "📚 購入済みの本棚", sub: "永久に広告なしで閲覧・最新版 PDF/EPUB ダウンロード", note: "法改正・税制・試験範囲・学制の改定時は最新版へ自動で無料更新されます。", empty: "まだ単冊購入した本はありません。書籍ページの［この本だけ購入する］で購入すると、ここに永久に保存されます。", read: "広告なしですぐ読む →", pdf: "⬇️ PDF ダウンロード", epub: "⬇️ EPUB ダウンロード", notready: "最新版の PDF・EPUB ファイルは準備中です — ウェブリーダーで最新版をすぐに読めます。", loading: "購入済みの本棚を読み込み中…" },
    zh: { title: "📚 我的書庫", sub: "永久免廣告閱讀・最新版 PDF/EPUB 下載", note: "法規・稅制・考綱・學制更新時，會自動免費更新為最新版。", empty: "還沒有單冊購買的書。在書籍頁面點［只購買這一本］後，就會永久保存在這裡。", read: "免廣告立即閱讀 →", pdf: "⬇️ PDF 下載", epub: "⬇️ EPUB 下載", notready: "最新版 PDF・EPUB 檔案準備中 — 可先在網頁閱讀器立即閱讀最新版。", loading: "正在載入我的書庫…" },
    de: { title: "📚 Meine Bibliothek", sub: "Lebenslang werbefrei lesen · neueste PDF/EPUB-Ausgaben herunterladen", note: "Bei Änderungen von Gesetzen, Steuern, Prüfungsinhalten oder Lehrplänen wird Ihr Buch automatisch kostenlos aktualisiert.", empty: "Sie haben noch kein Einzelbuch gekauft. Kaufen Sie eines über [Nur dieses Buch kaufen] – es bleibt lebenslang hier.", read: "Jetzt werbefrei lesen →", pdf: "⬇️ PDF herunterladen", epub: "⬇️ EPUB herunterladen", notready: "Die neueste PDF/EPUB-Datei wird vorbereitet – lesen Sie die neueste Ausgabe sofort im Web-Reader.", loading: "Bibliothek wird geladen…" },
    fr: { title: "📚 Ma bibliothèque", sub: "Lecture à vie sans publicité · téléchargement des dernières éditions PDF/EPUB", note: "À chaque réforme des lois, de la fiscalité, des examens ou des programmes, votre livre passe gratuitement à la dernière édition.", empty: "Vous n'avez pas encore acheté de livre à l'unité. Achetez-le via [Acheter uniquement ce livre] : il reste ici à vie.", read: "Lire maintenant, sans publicité →", pdf: "⬇️ Télécharger le PDF", epub: "⬇️ Télécharger l'EPUB", notready: "Le fichier PDF/EPUB de la dernière édition est en préparation — vous pouvez lire la dernière édition tout de suite dans le lecteur web.", loading: "Chargement de votre bibliothèque…" },
    es: { title: "📚 Mi biblioteca", sub: "Lectura sin anuncios de por vida · descarga de las últimas ediciones PDF/EPUB", note: "Cuando cambien las leyes, los impuestos, los exámenes o los planes de estudio, su libro se actualiza gratis a la última edición.", empty: "Aún no ha comprado ningún libro individual. Cómprelo con [Comprar solo este libro] y se guardará aquí para siempre.", read: "Leer ahora sin anuncios →", pdf: "⬇️ Descargar PDF", epub: "⬇️ Descargar EPUB", notready: "El archivo PDF/EPUB más reciente está en preparación: puede leer la última edición ahora mismo en el lector web.", loading: "Cargando su biblioteca…" }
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
    /* 2026-12-20 07:18 — 로그인 직후 상단 내비게이션(🎟️ 배지·내 회원 정보·로그아웃)도 즉시 갱신 */
    try { mountNav(); } catch (e) {}
    var lang = state.memberLang || htmlLang();
    var ui = UI(lang);
    document.documentElement.setAttribute("lang", lang === "zh" ? "zh-Hant" : lang);
    /* 2026-12-23 r01 — 7개국 모두 탭 제목·OG 설명·하단 '스토어로' 링크를 그 언어로 (정적 /store/member/{lang}/ 와 같은 문구) */
    try {
      var MT = {"ko": "코렌아트 프레스 (KORENART PRESS) — 무료 열람권 받는 방법 · 이메일 +1장 · 미션 +5장 · 전하기 +1장 · 친구 가입 +3장", "en": "Free Email Sign-Up — 1 free book pass instantly · share +1 · friend sign-up +3 — KORENART PRESS", "ja": "メールで無料登録 — 無料閲覧券1枚を即時付与・シェア+1枚・友だち登録+3枚 — KORENART PRESS", "zh": "電子郵件免費註冊 — 免費閱覽券 1 張立即贈送・分享 +1 張・朋友註冊 +3 張 — KORENART PRESS", "de": "Kostenlos per E-Mail registrieren — sofort 1 Gratis-Buch-Pass · Teilen +1 · Freund registriert +3 — KORENART PRESS", "fr": "Inscription e-mail gratuite — 1 crédit livre gratuit immédiat · partager +1 · ami inscrit +3 — KORENART PRESS", "es": "Registro gratis por correo — 1 pase de libro gratis al instante · compartir +1 · amigo registrado +3 — KORENART PRESS"};
      var MD = {"ko": "이메일만 넣으면 무료 열람권 1장이 즉시 지급됩니다 · 친구에게 전하기 +1장(하루 최대 2장) · 친구가 이메일 등록하면 +3장. 무료 전자책·수험서·웹툰·무료 웹게임 — 가입 없이 무료 열람.", "en": "Enter your email and 1 free book pass is added instantly · share a link with a friend +1 (max 2 a day) · friend signs up by email +3. Read free e-books, exam prep, webtoons and web games — no sign-up needed to read.", "ja": "メールを入れるだけで無料閲覧券1枚を即時付与 · 友だちにシェアで +1枚（1日最大2枚）· 友だちがメール登録で +3枚。無料の電子書籍・資格教材・ウェブトゥーン・無料ゲームは登録なしで読めます。", "zh": "填寫信箱立即贈送免費閱覽券 1 張 · 分享連結給朋友 +1 張（每天最多 2 張）· 朋友完成信箱註冊 +3 張。免費電子書・考試教材・條漫・免費網頁遊戲，免註冊即可閱讀。", "de": "E-Mail eintragen und sofort wird 1 Gratis-Buch-Pass gutgeschrieben · Link mit Freunden teilen +1 (max. 2 pro Tag) · Freund registriert sich per E-Mail +3. Kostenlose E-Books, Prüfungsvorbereitung, Webtoons und Webspiele — Lesen ohne Anmeldung.", "fr": "Saisissez votre e-mail et 1 crédit livre gratuit est ajouté immédiatement · partagez votre lien avec un ami +1 (max. 2 par jour) · votre ami s’inscrit par e-mail +3. E-books, préparation d’examens, webtoons et jeux web gratuits — lecture sans inscription.", "es": "Escribe tu correo y recibes al instante 1 pase de libro gratis · comparte tu enlace con un amigo +1 (máx. 2 al día) · tu amigo se registra por correo +3. Ebooks, preparación de exámenes, webtoons y juegos web gratis — lectura sin registro."};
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
      /* 가입 전 화면 — 0초 만에 바로 보이는 '이메일 입력칸 + 관심 분야 + 바로 1권 무료 받기' 폼.
         추천인 코드·언어는 선택 사항(접힌 details), '이미 무료 회원이신가요?' 는 맨 아래 작은 보조 링크. */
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
        '<button type="button" class="km-btn km-btn--gold km-btn--block km-signup-hero__cta" id="km-mp-signup-submit" data-km-act="mp-signup-submit">' + esc(x("signup_now", lang)) + "</button>" +
        '<details class="km-optbox"><summary>' + esc(x("opt_summary", lang)) + "</summary>" +
        '<label class="km-label" for="km-mp-lang">' + esc(ui.lang_label || "") + "</label>" +
        '<select id="km-mp-lang" class="km-select">' + opts2 + "</select>" +
        "</details>" +
        '<p class="km-note">' + esc(ui.coupon_email_notice || "") + "</p>" +
        "</form></section>";
      h += aiMissionCardHtml(lang);
      h += '<section class="km-mcard">' + aimAuxLabelHtml(lang) + '<div class="km-both-box"><b>' + esc(cx("both_title", lang)) + "</b><span>" + esc(cx("both_body", lang)) + "</span></div>" +
        '<p class="km-hint km-signup-hint">' + esc(cx("signup_step2", lang).replace(/^②\s*/, "") + " → " + cx("signup_step3", lang).replace(/^③\s*/, "")) + "</p></section>";
      h += '<section class="km-mcard km-loginrow" id="km-mp-loginrow"><span class="km-loginrow__t">' + esc(x("have_member_short", lang)) + '</span>' +
        '<button type="button" class="km-btn km-btn--ghost km-btn--sm" id="km-mp-login-btn" data-km-act="find">✉️ ' + esc(x("email_login", lang)) + "</button>" +
        '<p class="km-loginrow__note">' + esc(ui.magic_subtitle || "") + "</p></section>";
      root.innerHTML = h;
      return;
    }
    var m = state.member;
    /* 2026-12-21 — 회원 정보 화면의 보유 열람권도 상단 배지와 동일하게 서버 free_credits + 사용 가능한 로컬 보너스 합계로 표시 */
    var serverCredits = Number(m.free_credits) || 0;
    var bonusCredits = pickleBonusLeft() + welcomeCreditLeft();
    var credits = totalFreeLeft();
    var mlink = m.referral_link || "";
    var mtext = m.referral_share_text || String(ui.share_text || "").replace("{link}", mlink);
    h += '<div class="km-mrow"><h1>' + esc(ui.member_title || "") + '</h1><button type="button" class="km-btn km-btn--ghost km-btn--sm" data-km-act="logout">' + esc(ui.nav_logout || "") + "</button></div>";
    h += '<p class="km-lede">' + esc(m.email || "") + "</p>";
    h += aiMissionCardHtml(lang);
    h += '<section class="km-mcard km-credit-card"><h2>' + esc(ui.credits_label || "") + "</h2>" +
      '<div class="km-mstat"><b>' + credits + "</b><span>" + esc(ui.credits_unit || "") + "</span></div>";
    if (bonusCredits >= 1) {
      h += '<p class="km-note km-credit-breakdown">' + esc(String(cx("credit_breakdown", lang)).replace("{T}", String(credits)).replace("{S}", String(serverCredits)).replace("{B}", String(bonusCredits))) + "</p>";
    }
    if (credits >= 1) {
      h += '<p class="km-credit-banner">' + esc(nfmt(cx("credits_banner", lang), credits)) + "</p>" +
        '<a class="km-btn km-btn--green km-btn--block" href="/store/' + esc(lang) + '/">' + esc(cx("member_go_store", lang)) + "</a>";
    } else {
      h += '<p class="km-sub">' + esc(cx("no_credits_hint2", lang)) + "</p>";
    }
    h += '<p class="km-note">' + esc(ui.coupon_email_notice || "") + "</p></section>";
    /* 2026-12-22 📚 내 소장 도서 (평생 무광고 열람 · 최신판 PDF/EPUB 다운로드) */
    if (isLoggedIn() && hasApi()) myBooksLoad(false);
    h += myBooksSectionHtml(m, lang);
    h += '<section class="km-mcard">' + aimAuxLabelHtml(lang) + referralCardHtml(m, lang) + "</section>";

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

    /* v5: 기존 KRN 쿠폰 코드는 상단/본문에서 제거 — 구버전 쿠폰 사용자용 입력칸만 맨 아래에 조용히 접어 둔다 */
    h += '<details class="km-legacy" id="km-legacy-coupon"><summary>' + esc(cx("legacy_coupon_summary", lang)) + "</summary>" +
      '<label class="km-label" for="km-mp-code">' + esc(x("coupon_label", lang)) + "</label>" +
      '<input id="km-mp-code" class="km-input km-input--code" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="KRN-XXXX-XXXX" value="' + esc(lsGet(K.coupon) || "") + '">' +
      '<label class="km-label" for="km-mp-book">' + esc(x("coupon_pick", lang)) + "</label>" +
      bookSelectHtml(m.lang || lang, lang, "km-mp-book") +
      '<p class="km-err" id="km-mp-err" role="alert"></p>' +
      '<button type="button" class="km-btn km-btn--gold km-btn--block" data-km-act="mp-coupon-apply">' + esc(x("coupon_apply", lang)) + "</button>" +
      '<div id="km-mp-coupon-done"></div></details>';

    h += '<section class="km-mcard"><div class="km-links"><button type="button" data-km-act="privacy">' + esc(x("privacy_link", lang)) + '</button><button type="button" data-km-act="terms">' + esc(x("referral_terms_link", lang)) + "</button></div></section>";
    root.innerHTML = h;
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

  /* 매직 링크·쿠폰 URL 파라미터 정리 */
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
            /* 2026-12-23 r01 — 언어별 정적 페이지(/store/member/{lang}/)로 주소를 바꿔 <title>/OG 도 현지어로 유지 */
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
        var n = Number((state.member || {}).free_credits) || 0;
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
        /* KMB_WAVE12 — 매직 링크 로그인 완료 말풍선 */
        try { if (window.korenPet && typeof korenPet.say === "function") korenPet.say("login_done"); } catch (eKbD) {}
      }).catch(function (err) {
        state.magicError = (err && err.code === "INVALID_MAGIC") ? "expired" : "error";
        renderMemberPage();
      });
      return;
    }
    if (state.token) {
      if (!hasApi()) { renderMemberPage(); return; }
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
    /* 2026-12-22 — 상단 마스터 프레임 '로그인' 으로 들어오면 이메일 로그인 모달을 바로 연다 (?open=find) */
    if (sp.get("open") === "find" && !isLoggedIn()) { try { setTimeout(function () { openModal("find", { lang: state.memberLang || htmlLang(), email: sp.get("email") || "" }); }, 60); } catch (e) {} }
    /* W153: sub-modal 단건구매 낙하산 → 이메일 등록 모달 */
    if (sp.get("open") === "signup" && !isLoggedIn()) { try { setTimeout(function () { openModal("signup", { lang: state.memberLang || htmlLang(), email: sp.get("email") || "" }); }, 60); } catch (e) {} }
  }

  /* ------------------------------------------------ delegated clicks */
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
      openModal("signup", c);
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
      /* 2026-12-20 04:50 — 비로그인 상태에서는 어떤 URL 도 복사하지 않고 이메일 등록/로그인 모달로 유도 */
      if (!isLoggedIn() || !txt) { openModal("signup", { lang: currentLang(), from: "copy-link" }); return; }
      copyText(txt, function () { toast(el.getAttribute("data-km-copied") || UI(currentLang()).copied || "copied"); });
      /* 2026-12-21 — 링크 복사는 지급 없음(공유 보상은 외부 공유 후 기준 시간 이상 체류 시만) */
      return;
    }
    if (act === "share") {
      e.preventDefault();
      var shl = modalLang();
      if (shareMember(shl)) armShareReward(shl, "share");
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
        /* 2026-12-21 — 즉시 지급하지 않고 공유 창을 연 시각만 기록 → 기준 시간 이상 머물다 복귀하면 지급 */
        if (isLoggedIn() && su && nativeShareOrCopy(st, su, sl)) armShareReward(sl, sk);
        return;
      }
      return;
    }
    if (act === "privacy" || act === "terms") {
      e.preventDefault();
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

  /* ------------------------------------------------ v5 원클릭 열람(claim_book) · ?claim= 처리 */
  function claimBook(slug, opts) {
    opts = opts || {};
    return new Promise(function (resolve, reject) {
      var lang = currentLang();
      if (!slug) { reject({ code: "BAD_REQUEST" }); return; }
      /* 첫 이메일 등록 즉시 열람권(+1장)이 남아 있으면 서버 확인 없이 그 자리에서 바로 열기 */
      if (welcomeCreditLeft() >= 1) {
        useWelcomeCredit(slug);
        var wl = currentLang();
        toast(CREDIT_USED_WELCOME[wl] || CREDIT_USED_WELCOME.ko, 4800);
        var piw = pathInfo();
        if (piw.type === "reader" || opts.reader) readerApplied({ unlocked_slug: slug, title: bookTitleOf(slug, wl), ad_supported: true });
        else if (opts.inline) refreshGates();
        else location.href = readerPathFor(slug);
        resolve({ local: true, unlocked_slug: slug });
        return;
      }
      if (!isLoggedIn()) {
        openModal("signup", { slug: slug, bookTitle: bookTitleOf(slug, lang), lang: lang, ref: getRef() });
        reject({ code: "NOT_LOGGED_IN" });
        return;
      }
      if (!hasApi()) { toast(x("service_pending", lang)); reject({ code: "NO_API" }); return; }
      apiPost("claim_book", { token: state.token, slug: slug, lang: lang }).then(function (data) {
        if (data && data.member) setSession(state.token, data.member);
        var pi = pathInfo();
        var ui = UI(lang);
        var msg = "🎉 " + (data && data.title ? String(data.title).slice(0, 42) + " — " : "") + (ui.reader_unlocked || "");
        toast(msg, 5200);
        if (pi.type === "reader" || opts.reader) {
          readerApplied(data);
        } else if (opts.inline) {
          /* 인라인(리더 안) — 화면 유지, refreshGates 로 갱신 */
          refreshGates();
        } else if (data && data.reader_url) {
          location.href = data.reader_url;
        }
        resolve(data);
      }).catch(function (err) {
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
  /* 2026-12-22 — 로그인 상태면 korenart.kr 메인(스토어)의 '이메일만 넣으면 무료 열람권 1장 즉시 지급' 입력 박스 숨김, 로그아웃 시 다시 노출 */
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
  /* 링크를 타고 스토어에 들어오면 ?claim=TOKEN 을 즉시 action=claim 으로 보내
     ① 이메일 인증 + ② 무료 열람권 1장 + ③ 자동 로그인을 끝내고 URL 에서 토큰을 지운다 */
  function consumeClaimParam() {
    var sp;
    try { sp = new URLSearchParams(location.search); } catch (e) { return false; }
    /* 2026-12-20 07:18 — 매직 링크(?magic=)를 어느 페이지에서 열어도 즉시 로그인 + 상단 배지·쿠폰·열람 책 갱신 */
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
      var n = Number((state.member || {}).free_credits) || 0;
      var msg = nfmt((data && data.already_claimed) ? cx("claim_already_toast", l2) : cx("claim_success_toast", l2), n);
      toast(msg, 6500);
      refreshAll();
    }).catch(function (err) {
      toast(cx("claim_error", currentLang()), 6500);
      try { console.warn("korenart claim failed", err && err.code); } catch (e) {}
    });
    return true;
  }

  /* ------------------------------------------------ boot */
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
    /* 2026-12-21 — 공유 보상 체류 규칙: 외부 공유 링크(카카오톡·LINE·WhatsApp·문자·X)는 누른 시각만 기록하고,
       외부 공유 창/앱에서 충분히 머물다 페이지로 돌아오면(visibilitychange visible · focus) 1회 지급한다. */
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
    /* 2026-12-21 — 피클(ko)·글로벌 AI(en/ja/zh) 이동 링크 클릭 시각 기록 → 20초 이상 실제 체류 후 복귀 확인 */
    document.addEventListener("click", aiMoveClickArmed, true);
    document.addEventListener("submit", function (e) {
      var f = e.target && e.target.closest ? e.target.closest("[data-km-hero-form] form, [data-km-ref-form] form, #km-refwelcome-form") : null;
      if (f) { e.preventDefault(); doHeroSignup(f); }
    });

    if (pi.type === "member") {
      document.addEventListener("km:member", function () { try { mountNav(); } catch (e) {} state.myBooksTried = false; });
      bootMemberPage();
      return;
    }
    mountNav();
    try { applyHeroFormVisibility(); } catch (e) {}
    mountReaderShare(pi);          /* 2026-12-20 05:31 — 모든 페이지 하단 추천 링크 복사 영역 */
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
    /* 2026-12-20 07:18 — 매직 링크·다른 탭에서 로그인하고 뒤로 돌아오면(bfcache) 상단 배지·쿠폰·열람 책 즉시 반영 */
    window.addEventListener("pageshow", function (ev) {
      try { aiMoveSettle(); } catch (e) {}
      if (ev && ev.persisted) {
        try { refreshAll(); } catch (e) {}
        /* 열람권을 쓰고 돌아온 경우 등: 서버의 최신 회원 정보(남은 열람권·잠금 해제 목록)를 다시 받아 버튼을 즉시 전환 */
        if (state.token && hasApi()) {
          apiPost("me", { token: state.token }).then(function (d) {
            if (d && d.member) { setSession(state.token, d.member); try { refreshAll(); } catch (e) {} }
          }).catch(function () {});
        }
      }
    });
    /* monetize.js 인라인 게이트가 늦게 붙어도 1클릭 열람 버튼·공유를 자동 장식 */
    try {
      if (window.MutationObserver && document.body) {
        var mo = new MutationObserver(function () { decorateInlineGates(); });
        mo.observe(document.body, { childList: true, subtree: true });
      }
    } catch (e) {}
    consumeClaimParam();

    /* 토큰이 있으면 캐시 유무와 관계없이 me로 최신 회원 정보(무광고 구독 ad_free·열람권)를 갱신한다 */
    if (state.token && hasApi()) {
      apiPost("me", { token: state.token }).then(function (d) {
        if (d && d.member) setSession(state.token, d.member);
      }).catch(function (err) {
        if (err && (err.code === "TOKEN_EXPIRED" || err.code === "INVALID_TOKEN")) clearSession();
      });
    }
  }

  /* ------------------------------------------------ 0-pass 스마트 펀널 (리더 게이트)
     2026-12-22 — GAMEOK `0-pass` 스마트 펀널 미러:
     열람권 0장(아직 못 연 상태)일 때 리더 잠금 창은 '다음 할 일' 한 단계만 보여 준다.
     ① 이메일(미등록) → ② 무료 미션(AI 20초) → ③ 친구 초대·공유(무제한).
     이미 마친 단계는 숨기고, 방금 보던 책 표지 + [방금 보던 책 · 계속하기 →] 미니카드를 띄운다.
     · 서버·다른 페이지에 영향 없음(비파괴): 게이트가 열려 있을 때 DOM만 정리.
     · 열람권 ≥1장·잠금 해제·광고 없음 구독자는 기존 화면 그대로(펀널 끔). */
  var KMF_CSS = '' +
    '#mz-gate[data-km-funnel="on"] #mz-gate-invite-head,' +
    '#mz-gate[data-km-funnel="on"] #mz-gate-member,' +
    '#mz-gate[data-km-funnel="on"] #mz-gate-friend-aux{display:none!important}' +
    '#mz-gate[data-km-funnel="on"][data-km-funnel-step="1"] #mz-gate-pickle-aux,' +
    '#mz-gate[data-km-funnel="on"][data-km-funnel-step="1"] #mz-gate-offer-mail,' +
    '#mz-gate[data-km-funnel="on"][data-km-funnel-step="1"] #mz-gate-offer-friend{display:none!important}' +
    '#mz-gate[data-km-funnel="on"][data-km-funnel-step="2"] #mz-gate-offer-mail,' +
    '#mz-gate[data-km-funnel="on"][data-km-funnel-step="2"] #mz-gate-offer-friend{display:none!important}' +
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
          h2: '② 무료 미션 한 번만 → 원하는 책 열람권 +5장', s2sub: '아래 미션 버튼을 누르고 무료 회원 가입 후 돌아오면 열람권 5장이 지급돼요. 지금 보던 책을 바로 열 수 있어요.',
          h3: '③ 친구 초대 — 전하기 +1장(하루 최대 2장) · 친구 가입 시 +3장', s3sub: '링크 전하기는 하루 최대 2장(+1장/회). 초대받은 친구가 이메일 등록(가입 완료)하면 +3장을 더 드려요.',
          ret: '방금 보던 책', cont: '계속하기 →', contAria: '방금 보던 책 · 계속하기' },
    en: { label: '0 passes · next step', s1: '① Email', s2: '② Mission', s3: '③ Invite/share',
          h1: '① Enter your email — 1 free book pass in 1 second', s1sub: 'Your 1 free book pass is added on the spot and you can continue reading this book right away.',
          b1: '📩 Enter email & get 1 free pass →', l1: 'Already registered? Sign in with email',
          h2: '② One free mission → 5 book passes', s2sub: 'Tap the mission button below, sign up free and come back — 5 passes are added. Open this book right away.',
          h3: '③ Invite friends — share +1 (max 2 a day) · +3 when a friend signs up', s3sub: 'Sharing your link gives +1 pass, up to 2 a day. When your invited friend completes email sign-up, you get +3 more.',
          ret: 'Just reading', cont: 'Continue →', contAria: 'Just reading · Continue' },
    ja: { label: '閲覧券0枚 · 次にすること', s1: '① メール', s2: '② ミッション', s3: '③ 友人招待・共有',
          h1: '① メール登録1秒 → 無料閲覧券1枚', s1sub: 'メールを入れるとその場で無料閲覧券1枚が付与され、今読んでいたこの本をすぐ続けて読めます。',
          b1: '📩 メール登録して無料閲覧券をもらう →', l1: '登録済みですか？メールでログイン',
          h2: '② 無料ミッション1回 → 好きな本の閲覧券+5枚', s2sub: '下のミッションボタンを押して無料会員登録を済ませて戻ると、閲覧券5枚が付与されます。今読んでいた本をすぐ開けます。',
          h3: '③ 友だち招待 — 共有 +1枚（1日最大2枚）· 友だち登録で +3枚', s3sub: 'リンク共有は1日最大2枚（1回+1枚）。招待された友だちがメール登録（登録完了）すると+3枚。',
          ret: 'さっき読んでいた本', cont: '続きを読む →', contAria: 'さっき読んでいた本 · 続きを読む' },
    zh: { label: '閱覽券 0 張 · 下一步', s1: '① 信箱', s2: '② 任務', s3: '③ 好友邀請·分享',
          h1: '① 填信箱 1 秒 → 免費閱覽券 1 張', s1sub: '填寫信箱後立刻贈送免費閱覽券 1 張，剛剛看的這本書可以馬上接著看。',
          b1: '📩 填信箱領免費閱覽券 →', l1: '已經註冊過？用信箱登入',
          h2: '② 免費任務一次 → 想看書的閱覽券 +5 張', s2sub: '點下面的任務按鈕，免費註冊後回來就送 5 張閱覽券，剛剛看的書可以馬上打開。',
          h3: '③ 好友邀請 — 分享 +1 張（每天最多 2 張）· 好友註冊 +3 張', s3sub: '分享連結每天最多 2 張（每次 +1 張）。受邀好友完成信箱註冊（註冊完成）再送 +3 張。',
          ret: '剛剛看的書', cont: '繼續閱讀 →', contAria: '剛剛看的書 · 繼續閱讀' },
    de: { label: '0 Pässe · nächster Schritt', s1: '① E-Mail', s2: '② Mission', s3: '③ Freunde einladen·teilen',
          h1: '① E-Mail in 1 Sekunde eintragen → 1 Gratis-Buch-Pass', s1sub: 'Nach Eingabe Ihrer E-Mail erhalten Sie sofort 1 Gratis-Buch-Pass und können dieses Buch direkt weiterlesen.',
          b1: '📩 E-Mail eintragen & Gratis-Pass erhalten →', l1: 'Schon registriert? Mit E-Mail anmelden',
          h2: '② Eine kostenlose Mission → 5 Buch-Pässe', s2sub: 'Kostenlos registrieren und auf diese Seite zurückkehren — 5 Pässe werden gutgeschrieben. Dieses Buch öffnet sich sofort.',
          h3: '③ Freunde einladen — teilen +1 (max. 2 pro Tag) · +3 wenn ein Freund sich anmeldet', s3sub: 'Teilen bringt +1 Pass, bis zu 2 pro Tag. Wenn Ihr eingeladener Freund die E-Mail-Registrierung abschließt, erhalten Sie +3 weitere.',
          ret: 'Gerade gelesen', cont: 'Weiterlesen →', contAria: 'Gerade gelesenes Buch · Weiterlesen' },
    fr: { label: '0 pass · prochaine étape', s1: '① E-mail', s2: '② Mission', s3: '③ Amis·partage',
          h1: '① E-mail en 1 seconde → 1 Pass Livre gratuit', s1sub: 'Votre e-mail saisi vous donne aussitôt 1 Pass Livre gratuit et vous continuez ce livre immédiatement.',
          b1: '📩 Saisir mon e-mail et recevoir 1 pass gratuit →', l1: 'Déjà inscrit ? Se connecter par e-mail',
          h2: '② Une mission gratuite → 5 Pass Livre', s2sub: 'Inscrivez-vous gratuitement puis revenez sur cette page — 5 pass sont ajoutés. Ce livre s’ouvre tout de suite.',
          h3: '③ Inviter des amis — partage +1 (max. 2 par jour) · +3 quand un ami s’inscrit', s3sub: 'Partager votre lien donne +1 pass, max. 2 par jour. Quand votre ami invité termine son inscription par e-mail, vous recevez +3 de plus.',
          ret: 'Lu à l’instant', cont: 'Continuer →', contAria: 'Livre en cours · Continuer' },
    es: { label: '0 pases · siguiente paso', s1: '① Correo', s2: '② Misión', s3: '③ Amigos·compartir',
          h1: '① Correo en 1 segundo → 1 pase de libro gratis', s1sub: 'Al poner tu correo recibes al instante 1 pase de libro gratis y sigues leyendo este libro ahora mismo.',
          b1: '📩 Poner mi correo y recibir 1 pase gratis →', l1: '¿Ya te registraste? Entrar con correo',
          h2: '② Una misión gratis → 5 pases de libro', s2sub: 'Regístrate gratis y vuelve a esta página — se añaden 5 pases. Este libro se abre al momento.',
          h3: '③ Invitar amigos — compartir +1 (máx. 2 al día) · +3 cuando un amigo se registra', s3sub: 'Compartir tu enlace da +1 pase, hasta 2 al día. Cuando tu amigo invitado completa el registro por correo, recibes +3 más.',
          ret: 'Lo que estabas leyendo', cont: 'Seguir leyendo →', contAria: 'Libro en curso · Seguir leyendo' }
  };
  function kmfCss() {
    if (document.getElementById('km-funnel-css')) return;
    var s = document.createElement('style'); s.id = 'km-funnel-css'; s.textContent = KMF_CSS;
    (document.head || document.documentElement).appendChild(s);
  }
  function kmfState() {
    var slug = state.readerSlug || (pathInfo() && pathInfo().slug) || '';
    var logged = isLoggedIn() || !!(state.member && (state.member.email || state.member.member_id || state.member.id));
    var mission = false;
    try { mission = missionAiDone() || pickleBonusLeft() >= 1; } catch (e1) {}
    try { if (state.member && (state.member.play_all === true || state.member.play_all === 1 || state.member.play_all === '1' || state.member.ai_done === true || state.member.ai_done === 1)) mission = true; } catch (e2) {}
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
      } else if (st.step === 2) {
        body = '<b class="kmf__h">' + kmfEsc(T.h2) + '</b><p class="kmf__sub">' + kmfEsc(T.s2sub) + '</p>';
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
      setInterval(applyGateFunnel, 700);
      applyGateFunnel();
    } catch (e) {}
  }

  /* 공개 API */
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
    shareMinMs: SHARE_MIN_MS,
    aiMoveMinMs: AI_MOVE_MIN_MS,
    aiMoveStatus: function () { try { return { pending: JSON.parse(lsGet(AI_MOVE_PENDING_KEY) || "null"), verified: JSON.parse(lsGet(AI_MOVE_OK_KEY) || "null") }; } catch (e) { return { pending: null, verified: null }; } },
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
      if (el && el.parentNode) {
        el.parentNode.removeChild(el);
        try { mountProductHub(); } catch (e) {}
      }
    });
  } catch (e) {}
  /* KPB_PIN6 — 6자리 간편 번호(PIN)·기기 자동 로그인 모듈 로더 (2026-12-24 Wave 12) */
  (function () {
    try {
      var base6 = (location.hostname && location.hostname.indexOf("gameok") >= 0) ? "https://korenart.kr" : "";
      var v6 = "?v=20261225w5";
      if (!document.getElementById("kpin6-css")) { var l6 = document.createElement("link"); l6.id = "kpin6-css"; l6.rel = "stylesheet"; l6.href = base6 + "/store/assets/js/pin6-wire.css" + v6; (document.head || document.documentElement).appendChild(l6); }
      if (!window.KorenartPin6 && !document.getElementById("kpin6-js")) { var s6 = document.createElement("script"); s6.id = "kpin6-js"; s6.src = base6 + "/store/assets/js/pin6-wire.js" + v6; s6.defer = true; document.head.appendChild(s6); }
    } catch (eKP6L) {}
  })();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  try { setTimeout(vaultFlushNotice, 1400); } catch (eVA) {}
  try { initGateFunnel(); } catch (e) {}
})();
