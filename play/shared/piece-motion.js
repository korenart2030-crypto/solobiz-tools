(function () {
  'use strict';
  var KP = window.KP, scene = document.getElementById('gameview'), board = document.getElementById('gv-body');
  if (!KP || !scene || !board || !window.MutationObserver) return;
  var top = scene.querySelector('.gv-top'), close = document.getElementById('gv-close');
  if (!top || !close) return;
  var names = {
    ko: ['패 이동 속도', '보통', '천천히', '끄기'], en: ['Card movement', 'Normal', 'Slow', 'Off'],
    ja: ['札・牌の動き', '標準', 'ゆっくり', 'オフ'], zh: ['牌的移動速度', '正常', '慢速', '關閉'],
    de: ['Kartenbewegung', 'Normal', 'Langsam', 'Aus'], fr: ['Mouvement des cartes', 'Normal', 'Lent', 'Arrêt'],
    es: ['Movimiento de las cartas', 'Normal', 'Lento', 'No']
  };
  var sets = {
    hwatu: '.mtgcard', hanafuda: '[data-hn-card],[data-hn-catch]', numrummy: '[data-nr-id]', seotda: '[data-sdt-card],[data-sdt-back]',
    twmahjong: '.tmjtile', mahjong: '.mjtile', solitaire: '.solcard', spider: '.solcard', freecell: '.solcard',
    poker5: '[data-pk-card]', blackjack: '[data-bj-card]', baccarat: '[data-bc-card]', hearts: '[data-ht-card]'
  };
  var media = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  var stored = '', key = 'knplay_piece_speed';
  try { stored = localStorage.getItem(key) || ''; } catch (e) {}
  var modes = ['normal', 'slow', 'off'];
  function mode() { return modes.indexOf(stored) >= 0 ? stored : media && media.matches ? 'off' : 'normal'; }
  KP.pieceTime = function (ms) { return mode() === 'off' ? 0 : Math.round(ms * (mode() === 'slow' ? 1.6 : 1)); };
  var choice = document.createElement('select'), id, discard, previous = [], active = new Set(), pending = 0;
  choice.id = 'gv-piece-speed';
  choice.style.cssText = 'order:3;flex:0 0 auto;min-width:74px;max-width:108px;height:44px;margin:0;padding:0 4px;border-radius:10px;border:1.5px solid #23645b;background:#ecf9f3;color:#14342b;font:700 16px system-ui;cursor:pointer';
  function stop() {
    cancelAnimationFrame(pending);
    pending = 0;
    active.forEach(function (a) { a.cancel(); });
    active.clear();
    discard = null;
    previous = [];
  }
  function sync(speedChanged) {
    stop();
    id = scene.hidden ? '' : KP.cur && KP.cur.id;
    if (!sets[id]) {
      choice.remove();
      scene.removeAttribute('data-piece-speed');
      return;
    }
    var text = names[KP.lang] || names.en;
    choice.textContent = '';
    choice.title = text[0];
    choice.setAttribute('aria-label', text[0]);
    modes.forEach(function (m, i) { choice.appendChild(new Option(text[i+1], m)); });
    choice.value = mode();
    scene.setAttribute('data-piece-speed', mode());
    if (!choice.isConnected) top.insertBefore(choice, close);
    if (speedChanged === true) {
      previous = currentItems();
    } else {
      schedule();
    }
  }
  choice.addEventListener('change', function () {
    stored = choice.value;
    try { localStorage.setItem(key, stored); } catch (e) {}
    sync(true);
  });
  if (media && media.addEventListener) media.addEventListener('change', function () { sync(true); });
  function position(el) {
    var r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height };
  }
  function item(el) {
    var p = position(el);
    p.el = el;
    p.key = el.getAttribute('data-hn-card') || el.getAttribute('data-hn-catch') ||
      el.getAttribute('data-nr-id') || el.getAttribute('data-ht-card') ||
      el.getAttribute('aria-label') || el.title || el.getAttribute('data-sdt-card') || el.textContent;
    p.zone = el.closest('[data-tmj-last],[data-ht-trick]') ? 'table' :
      el.closest('[data-hn-zone],[data-tmj-meld],[data-nr-meld]') ? 'won' :
      el.closest('[data-hn-hand],[data-ht-me],.tmj__hand,[data-nr-rack]') ? 'hand' : '';
    p.slot = el.getAttribute('data-fc-card') || el.getAttribute('data-sp-card') ||
      (el.hasAttribute('data-sol-pile') ? el.getAttribute('data-sol-pile') + ':' + el.getAttribute('data-sol-idx') : '');
    return p;
  }
  board.addEventListener('click', function (ev) {
    if (id !== 'twmahjong' || mode() === 'off') return;
    var hit = ev.target.closest && ev.target.closest('button[data-tmj-tile]:enabled');
    discard = hit ? item(hit) : null;
  }, true);
  function catchCard(to, from, initial) {
    var art = to.el.querySelector('img,svg');
    if (!art || !to.w || !to.h || !document.body) return;
    var ghost = document.createElement('span');
    ghost.setAttribute('aria-hidden','true');
    ghost.className = 'kp-hn-flight';
    ghost.style.cssText = 'position:fixed;pointer-events:none;z-index:23;display:block;overflow:hidden;border-radius:4px;left:' +
      (to.x - to.w / 2) + 'px;top:' + (to.y - to.h / 2) + 'px;width:' + to.w + 'px;height:' + to.h + 'px';
    var face = art.cloneNode(true);
    face.style.cssText='display:block;width:100%;height:100%;object-fit:contain;pointer-events:none';
    ghost.appendChild(face);
    scene.appendChild(ghost);
    var dx = from.x - to.x, dy = from.y - to.y;
    var scale = Math.max(1, Math.min(3.3, from.w / to.w));
    function translate(x,y,s) { return 'translate('+x+'px,'+y+'px) scale('+s+')'; }
    var a;
    try {
      a=ghost.animate([
        {transform:translate(dx,dy,scale),opacity:initial ? 0.55 : 1},
        {transform:translate(dx*.48,dy*.48-16,(scale+1)/2),opacity:1},
        {transform:'none',opacity:1}
      ],{duration:KP.pieceTime(425),easing:'cubic-bezier(.26,.16,.28,1)'});
    } catch (err) { ghost.remove(); return; }
    to.el.style.visibility='hidden';
    active.add(a);
    a.onfinish=a.oncancel=function () { active.delete(a); ghost.remove(); to.el.style.removeProperty('visibility'); };
  }
  function move(to, from, initial) {
    if (!to.el.animate) return;
    var dx = from.x - to.x, dy = from.y - to.y;
    if (Math.hypot(dx,dy) < 12) return;
    if (to.el.hasAttribute('data-hn-catch')) { catchCard(to,from,initial); return; }
    var arc = Math.min(32, Math.hypot(dx,dy) * 0.16);
    function pose(x, y, r) { return 'translate(' + x + 'px,' + y + 'px) rotate(' + r + 'deg)'; }
    var a = to.el.animate([
      { transform: pose(dx, dy, dx < 0 ? -4 : 4), opacity: initial ? 0.35 : 1, zIndex: 25 },
      { transform: pose(dx * 0.46, dy * 0.46 - arc, 0), opacity: 1, zIndex: 25, filter: 'drop-shadow(0 5px 4px #1235)' },
      { transform: 'none', opacity: 1, zIndex: 25 }
    ], { duration: KP.pieceTime(initial ? 320 : 425), easing: 'cubic-bezier(.26,.16,.28,1)' });
    active.add(a);
    a.onfinish = a.oncancel = function () { active.delete(a); };
  }
  function currentItems() {
    return Array.from(board.querySelectorAll(sets[id])).filter(function (el) {
      return el.offsetWidth && !el.closest('[role=dialog],.hnd__modalhost,.result');
    }).map(item);
  }
  function frame() {
    pending = 0;
    if (!sets[id] || scene.hidden || !KP.cur || id !== KP.cur.id || mode() === 'off') return;
    var next = currentItems();
    var origin = board.querySelector('[data-sol-stock],[data-sp-stock],[data-hn-stock],.tmj__wall');
    var deck = origin && position(origin), seen = previous.slice();
    next.forEach(function (p) {
      if (discard && p.el.hasAttribute('data-tmj-last') && p.key === discard.key) {
        seen = seen.filter(function (q) { return q.el !== discard.el; });
        move(p, discard, false);
        return;
      }
      var best = -1, min = Infinity;
      seen.forEach(function (q, i) {
        if (q.key !== p.key) return;
        var distance = Math.hypot(p.x-q.x, p.y-q.y) + (q.zone === p.zone ? 0 : 20);
        if (distance < min) { best = i; min = distance; }
      });
      var old = best < 0 ? null : seen.splice(best, 1)[0];
      if (old && (old.el === p.el || (p.slot && old.slot === p.slot))) return;
      if (old) {
        if (old.zone !== p.zone || Math.abs(old.x-p.x) > p.w * 0.85 || Math.abs(old.y-p.y) > p.h * 0.9) move(p, old, false);
        return;
      }
      if (p.el.classList.contains('is-deal') || p.el.classList.contains('solcard--back')) return;
      if (!previous.length && id !== 'mahjong' && id !== 'hanafuda' && id !== 'twmahjong' && id !== 'numrummy' && id !== 'seotda') return;
      var start = deck && previous.length && (p.el.matches('[data-sol-waste-card],[data-sp-card],[data-hn-card],[data-hn-catch],.tmjtile')) ?
        deck : { x: p.x + 10, y: p.y - Math.min(65, p.h) };
      move(p, start, true);
    });
    discard = null;
    previous = next;
  }
  function schedule() {
    if (pending || !sets[id] || mode() === 'off' || id === 'hwatu') return;
    pending = requestAnimationFrame(frame);
  }
  new MutationObserver(function () {
    if ((scene.hidden ? '' : KP.cur && KP.cur.id) !== id) sync();
    else schedule();
  }).observe(board, { childList:true, subtree:true });
  new MutationObserver(sync).observe(scene, { attributes:true, attributeFilter:['hidden'] });
  sync();
})();
