/* GAMEOK — 원클릭 친구 공유 바 (스토어 shareSetHtml 과 같은 나라별 메신저 세트 · 같은 동작 방식) 2026-12-21
   · 스토어의 '공유 +1권' 보상 키(korenart_share_reward_v1)·API(share_reward)는 건드리지 않는다(충돌 0).
   · 보이는 버튼: 🔗 링크 복사 · 📱 공유하기(navigator.share, 없으면 복사) · 💬 문자(SMS) · 나라별 메신저 · X */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;

  function fallbackCopy(t) {
    try {
      var ta = document.createElement('textarea');
      ta.value = t; ta.setAttribute('readonly', '');
      ta.style.position = 'fixed'; ta.style.left = '-9999px'; ta.style.top = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta);
    } catch (e) {}
  }
  KP.copyText = function (text, cb) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { if (cb) cb(); }, function () { fallbackCopy(text); if (cb) cb(); });
        return;
      }
    } catch (e) {}
    fallbackCopy(text); if (cb) cb();
  };

  var LOCAL = {
    ko: [['kakao', 'shareKakao']],
    en: [['wa', 'shareWa']],
    ja: [['line', 'shareLine']],
    zh: [['line', 'shareLine'], ['wa', 'shareWa']],
    de: [['wa', 'shareWa']],
    fr: [['wa', 'shareWa']],
    es: [['wa', 'shareWa']]
  };

  /* opts: { link, text, ui }  ui 는 현지어 라벨(shareCopy/shareGo/shareSms/shareKakao/shareLine/shareWa/shareX/copied) */
  KP.shareBar = function (opts) {
    opts = opts || {};
    var ui = opts.ui || {};
    var link = opts.link || location.href;
    var text = String(opts.text || '');
    var full = (text.indexOf(link) >= 0) ? text : (text ? text + ' ' + link : link);
    var enc = encodeURIComponent;
    var lang = LOCAL[KP.lang] ? KP.lang : 'ko';
    var bar = KP.h('div', { class: 'sharebar', 'data-share-bar': '1', role: 'group', 'aria-label': ui.shareTitle || 'Share' });

    function copyBtn(kind, label, val) {
      var b = KP.h('button', { type: 'button', class: 'sharebtn sharebtn--' + kind, 'data-share-kind': kind }, label);
      b.addEventListener('click', function () {
        KP.copyText(val || full, function () { KP.toast(ui.copied || 'Copied'); });
        KP.track('share_click', { kind: kind, lang: KP.lang });
      });
      return b;
    }
    function linkBtn(kind, label, href) {
      return KP.h('a', { class: 'sharebtn sharebtn--' + kind, 'data-share-kind': kind, href: href, target: '_blank', rel: 'noopener nofollow' }, label);
    }

    bar.appendChild(copyBtn('copy', ui.shareCopy || '🔗 Copy link', full));
    var webBtn = KP.h('button', { type: 'button', class: 'sharebtn sharebtn--web', 'data-share-kind': 'web' }, ui.shareGo || '📱 Share');
    webBtn.addEventListener('click', function () {
      KP.track('share_click', { kind: 'web', lang: KP.lang });
      if (navigator.share) {
        try { navigator.share({ title: 'gameok.net', text: text || link, url: link }).catch(function () {}); return; } catch (e) {}
      }
      KP.copyText(full, function () { KP.toast(ui.copied || 'Copied'); });
    });
    bar.appendChild(webBtn);
    bar.appendChild(linkBtn('sms', ui.shareSms || '💬 SMS', 'sms:?body=' + enc(full)));
    (LOCAL[lang] || []).forEach(function (it) {
      var kind = it[0], label = ui[it[1]] || it[0];
      if (kind === 'kakao') { bar.appendChild(copyBtn('kakao', label, full)); return; }
      if (kind === 'line') { bar.appendChild(linkBtn('line', label, 'https://line.me/R/share?text=' + enc(full))); return; }
      if (kind === 'wa') { bar.appendChild(linkBtn('wa', label, 'https://wa.me/?text=' + enc(full))); return; }
    });
    bar.appendChild(linkBtn('x', ui.shareX || 'X', 'https://twitter.com/intent/tweet?text=' + enc(full) + '&url=' + enc(link)));
    return bar;
  };
})();
