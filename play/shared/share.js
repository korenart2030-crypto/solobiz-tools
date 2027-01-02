/* GAMEOK — 원클릭 친구 공유 바 (스토어 공유 버튼 과 같은 나라별 메신저 세트 · 같은 동작 방식) 2026-12-21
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
        try { navigator.share({ title: 'GAMEOK', text: text || link, url: link }).catch(function () {}); return; } catch (e) {}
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

(function(){
  var game=true;
  function install(){
    var host=document.querySelector(game?'#gv-title':'.topbar .brand,.topbar');
    if(!host||document.getElementById('kp-recommend'))return;
  var labels={ko:['이 책 친구에게 추천하기','이 게임 친구에게 추천하기','추천 링크를 복사했어요.'],en:['Recommend this book','Recommend this game','Link copied.'],ja:['この本を友だちに紹介','このゲームを友だちに紹介','リンクをコピーしました。'],zh:['推薦這本書給朋友','推薦這款遊戲給朋友','已複製連結。'],de:['Buch weiterempfehlen','Spiel weiterempfehlen','Link kopiert.'],fr:['Recommander ce livre','Recommander ce jeu','Lien copié.'],es:['Recomendar este libro','Recomendar este juego','Enlace copiado.']};
  var lang=document.documentElement.lang.slice(0,2), words=labels[lang]||labels.en;
  var button=document.createElement('button');
  button.type='button';button.id='kp-recommend';
  button.title=words[game?1:0];button.setAttribute('aria-label',button.title);
  button.style.cssText='display:inline-grid;place-items:center;flex:0 0 40px;width:40px;min-width:40px;height:42px;padding:0;border:1px solid #afc3e4;border-radius:11px;background:white;color:#10368b';
  button.innerHTML='<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none"><path d="M8 11l8-5M8 13l8 5"/><circle cx="5" cy="12" r="3"/><circle cx="19" cy="5" r="3"/><circle cx="19" cy="19" r="3"/></svg>';
  button.onclick=async function(e){
    e.preventDefault();e.stopPropagation();
    var url=new URL(location.pathname,'https://gameok.net');  /* H-3 · PR #173 — 공유 링크는 gameok.net 하나만 (301 → korenart.kr) */
    var title=document.title;
    if(game){
      var id=window.KP.cur&&KP.cur.id;
      if(!id||!KP.games[id])return;
      url.searchParams.set('game',id);
      title=document.getElementById('gv-title').textContent;
    }
    try{
      var m=JSON.parse(localStorage.getItem('korenart_member_v1')||'null');
      if(localStorage.getItem('korenart_member_token_v1') && m && /^[a-z0-9_-]{3,80}$/i.test(m.referral_code||''))url.searchParams.set('ref',m.referral_code);
    }catch(_){}
    if(navigator.share)try{await navigator.share({title:title,text:{"ko": "다양한 콘텐츠를 무료로 이용!", "en": "Enjoy varied content free!", "ja": "多彩なコンテンツを無料で利用！", "zh": "多元內容免費使用！", "de": "Vielfältige Inhalte gratis!", "fr": "Contenus variés gratuits !", "es": "¡Contenido variado gratis!"}[lang] || title,url:url.href});return;}catch(err){if(err.name==='AbortError')return;}
    try{await navigator.clipboard.writeText(url.href);var t=document.createElement('div');t.setAttribute('role','status');t.textContent=words[2];t.style.cssText='position:fixed;top:16%;left:50%;transform:translateX(-50%);background:#10368b;color:white;padding:12px;border-radius:10px;z-index:2147483647;pointer-events:none';document.body.appendChild(t);setTimeout(function(){t.remove()},1800);}catch(_){window.prompt(button.title,url.href);}
  };
    host.style.minWidth='0';
    if(game || host.classList.contains('brand'))host.after(button);else host.appendChild(button);
    if(game){
      var id=new URLSearchParams(location.search).get('game');
      if(id && /^[a-z0-9_-]+$/i.test(id)){
        var launch=function(){if(window.KP && KP.games && Object.prototype.hasOwnProperty.call(KP.games,id) && KP.openDetail)KP.openDetail(id);};
        if(document.readyState==='complete') launch();else window.addEventListener('load',launch,{once:true});
      }
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install);else install();
})();

(function(){
 var area=document.getElementById('gv-body');
 if(!area)return;
 var queued=false,last='',factor=1;
 function schedule(){if(!queued){queued=true;requestAnimationFrame(fit);}}
 function fit(){
   queued=false;
   if(!area.clientHeight||!area.children.length)return;
   var id=(window.KP&&KP.cur&&KP.cur.id)||'';
   var key=id+'-'+innerWidth+'-'+innerHeight;
   if(last!==key){area.style.removeProperty('zoom');last=key;factor=1;}
   if(area.querySelector('dialog[open],input:focus,textarea:focus,.is-zoomed'))return;
   var ratio=Math.min(area.clientHeight/area.scrollHeight,area.clientWidth/area.scrollWidth);
   if(ratio<.995 && factor>.78){
     factor=Math.max(.78,Math.floor(factor*ratio*99)/100);
     area.style.setProperty('zoom',String(factor),'important');
   }
 }
 new MutationObserver(schedule).observe(area,{childList:true,subtree:true});
 new ResizeObserver(schedule).observe(area);
 window.addEventListener('resize',schedule);
 area.addEventListener('load',schedule,true);
 schedule();
})();
