/* ============================================================================
   korenart.kr — 전자책 리더(/read/) 1탭 전체화면 도표·표 확대 모달 (2026-12-24)
   · 기존 리더 레이아웃은 그대로 두고, SVG 도표(figure.fig) · 표(table) · 독립 SVG 를
     한 번 탭하면 전체화면 모달로 크게 본다.
   · 모달 안에서 ＋/－ 버튼 · 두 손가락 pinch-zoom · 더블탭(1x↔2x) 확대 지원.
   · 페이지 viewport 는 user-scalable=no 를 쓰지 않는다(브라우저 핀치줌 허용 유지).
   · 자체 도표 확대(openZoom)가 이미 들어 있는 리더는 figure.fig 는 기존 방식을 그대로 두고,
     표(table.t)만 이 모달로 연다(중복 동작 0).
   ============================================================================ */
(function () {
  'use strict';
  var doc = document;
  if (window.__krzLoaded) return;
  window.__krzLoaded = true;

  function hasNativeFigZoom() {
    try {
      var ss = doc.querySelectorAll('script:not([src])');
      for (var i = 0; i < ss.length; i++) {
        var t = ss[i].textContent || '';
        if (/classList\.(?:add|toggle)\s*\(\s*['"]zoomed['"]/.test(t)) return true;
        if (/closest\([^)]*figure\.fig/.test(t)) return true;
      }
    } catch (e) {}
    return false;
  }
  var nativeFig = hasNativeFigZoom();

  var overlay = null, scrollEl = null, stage = null, titleEl = null, hintEl = null, outBtn = null, inBtn = null;
  var state = { scale: 1, el: null, kind: '' };
  var T_HINT = { ko: '＋/－ 또는 두 손가락으로 확대 · ✕ 닫기', en: 'Zoom with ＋/－ or pinch · ✕ to close', ja: '＋/－ またはピンチで拡大 · ✕ で閉じる', zh: '以 ＋/－ 或雙指縮放 · ✕ 關閉', de: 'Mit ＋/－ oder zwei Fingern zoomen · ✕ schließen', fr: 'Zoomez avec ＋/－ ou le pincement · ✕ fermer', es: 'Amplíe con ＋/－ o pellizcando · ✕ cerrar' };
  function lang() {
    var h = String(doc.documentElement.getAttribute('lang') || 'ko').toLowerCase();
    if (h.indexOf('zh') === 0) return 'zh';
    h = h.slice(0, 2);
    return T_HINT[h] ? h : 'ko';
  }
  function zoomSupported() { try { return ('zoom' in doc.createElement('div').style); } catch (e) { return false; } }
  var useZoomProp = zoomSupported();

  function ensureUI() {
    if (overlay) return;
    overlay = doc.createElement('div');
    overlay.className = 'krz';
    overlay.id = 'krzOverlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.hidden = true;
    overlay.innerHTML =
      '<div class="krz-bar">' +
        '<span class="krz-title" id="krzTitle"></span>' +
        '<button type="button" class="krz-btn" id="krzOut" aria-label="zoom out">－</button>' +
        '<button type="button" class="krz-btn" id="krzIn" aria-label="zoom in">＋</button>' +
        '<button type="button" class="krz-btn krz-close" id="krzClose" aria-label="close">✕</button>' +
      '</div>' +
      '<div class="krz-scroll" id="krzScroll"><div class="krz-stage" id="krzStage"></div></div>' +
      '<div class="krz-hint" id="krzHint"></div>';
    doc.body.appendChild(overlay);
    scrollEl = overlay.querySelector('#krzScroll');
    stage = overlay.querySelector('#krzStage');
    titleEl = overlay.querySelector('#krzTitle');
    hintEl = overlay.querySelector('#krzHint');
    outBtn = overlay.querySelector('#krzOut');
    inBtn = overlay.querySelector('#krzIn');
    hintEl.textContent = T_HINT[lang()];
    overlay.querySelector('#krzClose').addEventListener('click', close);
    outBtn.addEventListener('click', function () { setScale(state.scale / 1.3); });
    inBtn.addEventListener('click', function () { setScale(state.scale * 1.3); });
    overlay.addEventListener('click', function (ev) { if (ev.target === overlay || ev.target === scrollEl) close(); });
    doc.addEventListener('keydown', function (ev) {
      if (!overlay || overlay.hidden) return;
      if (ev.key === 'Escape') { ev.preventDefault(); close(); }
      else if (ev.key === '+' || ev.key === '=') { ev.preventDefault(); setScale(state.scale * 1.3); }
      else if (ev.key === '-') { ev.preventDefault(); setScale(state.scale / 1.3); }
    }, true);

    /* 두 손가락 pinch-zoom (모달 안에서 직접 배율 조절) */
    var pinch = null;
    function dist(t) {
      var dx = t[0].clientX - t[1].clientX, dy = t[0].clientY - t[1].clientY;
      return Math.sqrt(dx * dx + dy * dy) || 1;
    }
    scrollEl.addEventListener('touchstart', function (e) {
      if (e.touches && e.touches.length === 2) pinch = { d: dist(e.touches), s: state.scale };
      else pinch = null;
    }, { passive: true });
    scrollEl.addEventListener('touchmove', function (e) {
      if (!pinch || !e.touches || e.touches.length !== 2) return;
      try { e.preventDefault(); } catch (x) {}
      var d = dist(e.touches);
      if (pinch.d > 0) setScale(pinch.s * (d / pinch.d));
    }, { passive: false });
    scrollEl.addEventListener('touchend', function (e) { if (!e.touches || e.touches.length < 2) pinch = null; }, { passive: true });

    /* 더블탭 → 1x ↔ 2x */
    var lastTap = 0;
    overlay.addEventListener('touchend', function (e) {
      if (e.touches && e.touches.length) return;
      var now = Date.now();
      if (now - lastTap < 300) { setScale(state.scale > 1.05 ? 1 : 2); lastTap = 0; }
      else lastTap = now;
    }, { passive: true });
  }

  function setScale(s) {
    s = Math.max(1, Math.min(4, Math.round(s * 100) / 100));
    state.scale = s;
    if (!stage) return;
    if (useZoomProp) stage.style.zoom = String(s);
    else stage.style.transform = 'scale(' + s + ')';
    if (outBtn) outBtn.disabled = s <= 1.001;
    if (inBtn) inBtn.disabled = s >= 3.999;
    try { overlay.setAttribute('data-krz-scale', String(s)); } catch (e) {}
  }

  function titleOf(el, kind) {
    if (kind === 'fig') {
      var fg = el.querySelector('.figno');
      if (fg && fg.textContent) return fg.textContent.trim();
    }
    var cap = el.querySelector('caption');
    if (cap && cap.textContent) return cap.textContent.trim().slice(0, 80);
    var al = el.getAttribute && el.getAttribute('aria-label');
    if (al) return String(al).slice(0, 80);
    return kind === 'table' ? '표' : '도표';
  }

  function open(el, kind) {
    ensureUI();
    state.el = el;
    state.kind = kind;
    var vw = Math.max(320, window.innerWidth || 390);
    var vh = window.innerHeight || 700;
    var clone;
    if (kind === 'fig') {
      clone = el.cloneNode(true);
      clone.classList.remove('zoomed');
      try { clone.style.display = ''; } catch (e) {}
      var capEl = clone.querySelector('figcaption');
      if (capEl) capEl.remove(); /* 캡션은 바깥에 두지 않고 모달 하단 힌트로 대체 (도표에 집중) */
    } else if (kind === 'table') {
      clone = el.cloneNode(true);
      clone.classList.remove('zoomed');
    } else {
      clone = el.cloneNode(true);
    }
    clone.className = (clone.className ? clone.className + ' ' : '') + 'krz-clone';
    stage.innerHTML = '';
    stage.appendChild(clone);
    var baseW;
    if (kind === 'table') {
      var tw = 0;
      try { tw = el.scrollWidth || el.getBoundingClientRect().width; } catch (e) { tw = 0; }
      baseW = Math.round(Math.min(1600, Math.max(vw * 1.75, tw * 1.25, 720)));
      stage.style.fontSize = '15px';
    } else {
      baseW = Math.round(Math.max(Math.min(vw * 1.9, 1000), Math.min(760, vw * 1.9)));
    }
    stage.style.width = baseW + 'px';
    stage.style.maxWidth = 'none';
    titleEl.textContent = titleOf(el, kind);
    overlay.hidden = false;
    doc.body.classList.add('krz-open');
    doc.documentElement.classList.add('krz-open');
    try { overlay.setAttribute('data-krz-kind', kind); } catch (e2) {}
    setScale(1);
    try { scrollEl.scrollTop = 0; scrollEl.scrollLeft = 0; } catch (e3) {}
    syncZoom();
    overlay.focus && overlay.focus({preventScroll:true});
  }

  // Use one entry for the reader's own figures and the shared table viewer.
  var zoomEntry=null, activeZoom=null;
  function syncZoom(){
    var shown=overlay&&!overlay.hidden ? overlay : doc.querySelector('.figzoom.on,figure.fig.zoomed');
    if(shown && !activeZoom){
      activeZoom=shown;
      var marker='krz-'+Date.now();
      try{
        history.pushState(Object.assign({},history.state,{kpZoom:marker}),'',location.href);
        zoomEntry=marker;
      }catch(_){}
    }else if(!shown && activeZoom){
      activeZoom=null;
      var own=zoomEntry && history.state && history.state.kpZoom===zoomEntry;
      zoomEntry=null;
      if(own) history.back();
    }
  }
  window.addEventListener('popstate',function(ev){
    if(!activeZoom || !zoomEntry || (ev.state&&ev.state.kpZoom===zoomEntry))return;
    var current=activeZoom;
    activeZoom=zoomEntry=null;
    if(current===overlay)close();
    else if(current.matches('.figzoom.on,figure.fig.zoomed'))current.click();
  });
  doc.addEventListener('click',function(e){
    if(activeZoom || (e.target.closest && e.target.closest('figure.fig,.figzoom')))setTimeout(syncZoom,0);
  },true);
  doc.addEventListener('keydown',function(e){if(e.key==='Escape' && activeZoom)setTimeout(syncZoom,0);},true);
  function close() {
    if (!overlay || overlay.hidden) return;
    overlay.hidden = true;
    try { stage.innerHTML = ''; stage.style.zoom = ''; stage.style.transform = ''; } catch (e) {}
    doc.body.classList.remove('krz-open');
    doc.documentElement.classList.remove('krz-open');
    state.el = null; state.kind = ''; syncZoom();
  }

  /* 탭 → 확대 모달 (캡처 단계 · 리더 자체 클릭 핸들러보다 먼저) */
  doc.addEventListener('click', function (ev) {
    if (overlay && !overlay.hidden) return;           /* 모달 내부 클릭은 무시 */
    var t = ev.target;
    if (!t || !t.closest) return;
    if (t.closest('a,button,input,label,select,textarea,.copybtn,.toc,.topbar,.botbar,#toc,#toc2,.chk,input+label')) return;
    var fig = t.closest('figure.fig');
    if (fig) {
      if (nativeFig) return;                           /* 리더 자체 도표 확대 유지 */
      ev.preventDefault(); ev.stopPropagation();
      open(fig, 'fig');
      return;
    }
    var tbl = t.closest('table.t');
    if (tbl) {
      ev.preventDefault(); ev.stopPropagation();
      open(tbl, 'table');
      return;
    }
    var svg = t.closest('svg');
    if (svg && !svg.closest('button,a,label,.krz,.icon,.logo')) {
      /* 독립 SVG 도표(그림 안의 아이콘·버튼 제외) — 내용 영역 안의 큰 그림만 */
      try {
        var r = svg.getBoundingClientRect();
        if (r.width >= 200 && r.height >= 90) {
          ev.preventDefault(); ev.stopPropagation();
          open(svg, 'svg');
        }
      } catch (e) {}
    }
  }, true);

  /* ── 2026-12-24 #66023 — 무료 보기로 /read/ 새로 진입하면 프래그먼트 스크롤이나 늦게 삽입되는 상단 배너에 밀려도
     최상단(프로모션 배너 포함)에서 열리도록 스크롤을 0 으로 고정 (사용자가 직접 스크롤하기 전까지) ── */
  (function () {
    try {
      if (location.hash) return;
      var userScrolled = false;
      window.addEventListener('wheel', function () { userScrolled = true; }, { passive: true });
      window.addEventListener('touchstart', function () { userScrolled = true; }, { passive: true });
      window.addEventListener('touchmove', function () { userScrolled = true; }, { passive: true });
      window.addEventListener('mousedown', function () { userScrolled = true; });
      window.addEventListener('keydown', function () { userScrolled = true; });
      // Browser anchoring and scripted scrolling are not user input.
      document.addEventListener('kp:reader-ready', topIfFresh, { once:true });
      function topIfFresh() { if (userScrolled || location.hash) return; try { window.scrollTo(0, 0); } catch (e) {} }
      topIfFresh();
      window.addEventListener('load', topIfFresh);
      [60, 200, 450, 900, 1600, 2600, 4000].forEach(function (ms) { setTimeout(topIfFresh, ms); });
    } catch (e) {}
  })();

  window.KRZ = { open: open, close: close, setScale: setScale, state: state, nativeFig: nativeFig };
})();

/* unified-4tab-vault-patch-2026-12-24 — 웹 리더 에서 [♡ 보관함에 담기] 토글(vault-save.js) 로드 */
(function () {
  if (!/^\/read\/[a-z0-9_-]+\/(?:index\.html)?$/i.test(location.pathname)) return;
  if (window.__KN_VAULT_SAVE__ || document.getElementById('kn-vault-save-js')) return;
  var main = document.querySelector('main');
  var slot = document.createElement('div');
  slot.className = 'kp-vault-slot';
  slot.setAttribute('aria-hidden', 'true');
  slot.style.cssText = 'height:62px;margin:10px auto';
  if (matchMedia('(max-width:480px)').matches) slot.style.height = '60px';
  if (main && !document.querySelector('[data-vs-wrap]')) main.parentNode.insertBefore(slot, main);
  var script = document.createElement('script');
  script.id = 'kn-vault-save-js';
  script.src = '/store/assets/js/vault-save.js?v=20261224uf1';
  window.kpReaderVaultReady = new Promise(function (resolve) {
    script.onload = script.onerror = function () {
      slot.remove();
      resolve();
    };
  });
  (document.head || document.documentElement).appendChild(script);
})();
/* == unified-4tab-vault-patch end == */

(function(){
  var game=false;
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
    var url=new URL(location.pathname,'https://korenart.kr');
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
    if(navigator.share)try{await navigator.share({title:title,text:title,url:url.href});return;}catch(err){if(err.name==='AbortError')return;}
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
 var exams={"baking-craftsman":"cbt.html","cert-accounting":"Accounting_100Q_CBT.html","cert-boki-jp":"Boki_100Q_CBT.html","cert-civil-korean":"cbt.html","cert-civil9-english":"CBT_100.html","cert-driver":"Driver_100Q_CBT.html","cert-eip":"EIP_CBT_100.html","cert-electrical":"Electrical_100Q_CBT.html","cert-it-passport-jp":"2027_ITPassport_CBT_Trial_12.html","cert-khistory-1st":"KHistory_CBT_100.html","cert-realtor-all":"Realtor_CBT_100.html","cert-safety-kr":"Safety_100Q_CBT.html","civil-service-adminlaw":"cbt.html","civil-service-khistory":"cbt.html","computer-skills-lv1":"cbt.html","computer-skills-lv2":"cbt.html","confectionery-craftsman":"cbt.html","electrical-engineer":"cbt.html","electrician-craftsman":"cbt.html","engineer-info-processing":"cbt.html","fire-elec":"cbt.html","forklift-craftsman":"cbt.html","hazmat-craftsman":"cbt.html","hazmat-ind-eng":"cbt.html","industrial-safety":"cbt.html","khistory":"cbt.html","korean-cooking-craftsman":"cbt.html","ncs-core":"cbt.html","realtor-1st":"cbt.html","social-worker-lv1":"cbt.html","sqld":"cbt.html","toeic-850-free":"cbt.html","toeic-850":"cbt.html"};
 function actions(){
   var bar=document.querySelector('.botbar');if(!bar)return;
   var slug=location.pathname.split('/')[2],exam=exams[slug],lng=document.documentElement.lang.slice(0,2);
   var full=window.KorenartGate && KorenartGate.isUnlocked();
   if(full)bar.querySelectorAll('a,button').forEach(function(a){
     if(/전권\s*열기|전체\s*열기/.test(a.textContent)&&a.id!=='store')a.hidden=true;
   });
   if(!exam||bar.querySelector('#cbt,a[href*="cbt" i]'))return;
   var a=document.createElement('a');a.id='cbt';a.href='/read/'+slug+'/'+exam;
   a.textContent=({ko:'시험',ja:'模試',zh:'模擬考',en:'Test',de:'Test',fr:'Test',es:'Prueba'})[lng]||'Test';
   bar.appendChild(a);
 }
 document.addEventListener('km:reader-unlocked',actions);
 window.addEventListener('load',actions);actions();
})();
