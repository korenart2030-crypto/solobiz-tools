/* ============================================================
   KORENART COMMUNITY — 7-country independent local board
   Language-neutral script (all copy comes from #cmConfig JSON)
   ============================================================ */
(function () {
  'use strict';
  var cfgEl = document.getElementById('cmConfig');
  if (!cfgEl) return;
  var CFG = null;
  try { CFG = JSON.parse(cfgEl.textContent || '{}'); } catch (e) { return; }
  var TX = CFG.strings || {};
  var LANG = String(CFG.lang || 'en').toLowerCase();
  var API = String(CFG.apiBase || 'https://korenart-reviews-api.korenart2030.workers.dev/api/community');
  var LOCALE = String(CFG.locale || 'en-US');
  var CATS = ['qa', 'book', 'game', 'fortune', 'talent'];
  /* kcx community CTA aliases (#70381): ?cat=books|qna|shop|pet -> nearest real tab */
  var CAT_ALIAS = { books: 'book', qna: 'qa', shop: 'qa', pet: 'qa' };
  function aliasCat(v) { v = String(v || '').toLowerCase(); return CAT_ALIAS[v] || v; }
  var state = { cat: 'all', ref: '', posts: [] };

  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = String(text);
    return n;
  }
  function fmt(s, vars) {
    s = String(s === undefined || s === null ? '' : s);
    if (!vars) return s;
    for (var k in vars) {
      if (Object.prototype.hasOwnProperty.call(vars, k)) s = s.split('{' + k + '}').join(String(vars[k]));
    }
    return s;
  }
  function setState(node, text) {
    if (!node) return;
    node.textContent = text || '';
    node.hidden = !text;
  }
  function acceptableCat(v) {
    v = aliasCat(String(v || '').toLowerCase());
    return CATS.indexOf(v) >= 0 ? v : '';
  }
  function safeRef(v) {
    v = String(v || '').trim().toLowerCase().slice(0, 80);
    return /^[a-z0-9][a-z0-9_-]*$/.test(v) ? v : '';
  }
  function safeSlug(v) {
    v = String(v || '').trim().toLowerCase();
    return /^[a-z0-9][a-z0-9-]{1,70}$/.test(v) ? v : '';
  }
  function formatDate(iso) {
    try {
      var d = new Date(iso);
      if (isNaN(d.getTime())) return '';
      return d.toLocaleDateString(LOCALE, { year: 'numeric', month: 'short', day: 'numeric' });
    } catch (e) { return String(iso || '').slice(0, 10); }
  }
  function errorText(j, status) {
    var code = (j && j.error && j.error.code) || '';
    var serverMsg = (j && j.error && j.error.message) || '';
    if (status === 429 || code === 'RATE_LIMITED') return TX.errRate || serverMsg || TX.errGeneric || '';
    if (code === 'COMMUNITY_LINK_NOT_ALLOWED') return TX.errLink || serverMsg || '';
    if (code === 'COMMUNITY_BAD_TITLE') return TX.errTitle || '';
    if (code === 'COMMUNITY_BAD_BODY') return TX.errBody || '';
    if (code === 'COMMUNITY_NOT_FOUND' || status === 404) return TX.errNotFound || '';
    if (!status) return TX.errNet || TX.errGeneric || '';
    return serverMsg || TX.errGeneric || '';
  }
  function request(path, opts) {
    return fetch(path, opts).then(function (r) {
      return r.text().then(function (t) {
        var j = null;
        try { j = JSON.parse(t); } catch (e) {}
        if (!r.ok || !j || j.ok === false) {
          var err = new Error('cm_api_error');
          err.status = r.status;
          err.body = j;
          throw err;
        }
        return j;
      });
    });
  }
  function jsonPost(path, data) {
    return request(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
  }
  function catLabel(cat) { return (CFG.catLabels && CFG.catLabels[cat]) || cat; }

  /* ---------- contextual spiderweb CTA back to books/games/fortune/shop ---------- */
  function ctaNodes(post) {
    var wrap = el('div', 'cm-cta');
    var cat = post.cat || 'qa';
    function add(href, label) {
      if (!label) return;
      var a = el('a', 'cm-cta__a', label);
      a.href = href;
      wrap.appendChild(a);
    }
    if (cat === 'book') {
      var slug = safeSlug(post.ref_slug);
      if (slug) add('../../read/' + slug + '/', TX.refRead);
      add('../../store/' + LANG + '/', TX.ctaBook);
    } else if (cat === 'game') {
      add('../../play/' + LANG + '/', TX.ctaGame);
    } else if (cat === 'fortune') {
      add('../../play/fortune/' + LANG + '/', TX.ctaFortune);
    } else if (cat === 'talent') {
      add('#talent', TX.ctaTalent);
      add('../../shop/' + LANG + '/', TX.ctaShop);
    } else {
      add('../../store/' + LANG + '/', TX.ctaBook);
      add('../../play/' + LANG + '/', TX.ctaGame);
    }
    return wrap;
  }

  function buildCommentRow(c) {
    var row = el('div', 'cm-comment');
    var hd = el('div', 'cm-comment__hd');
    hd.appendChild(el('b', 'cm-comment__nick', c.nickname || ''));
    hd.appendChild(el('time', 'cm-comment__date', formatDate(c.created_at)));
    row.appendChild(hd);
    row.appendChild(el('p', 'cm-comment__body', c.body));
    return row;
  }

  function loadComments(post, cbox, btnCm) {
    cbox.textContent = '';
    cbox.appendChild(el('p', 'cm-comments__empty', TX.loading || ''));
    request(API + '?lang=' + encodeURIComponent(LANG) + '&post_id=' + encodeURIComponent(post.id)).then(function (j) {
      cbox.setAttribute('data-loaded', '1');
      cbox.textContent = '';
      var list = el('div', 'cm-comments__list');
      var cs = j.comments || [];
      if (!cs.length) list.appendChild(el('p', 'cm-comments__empty', TX.commentEmpty || ''));
      for (var i = 0; i < cs.length; i++) list.appendChild(buildCommentRow(cs[i]));
      cbox.appendChild(list);

      var form = el('form', 'cm-cform');
      var ta = el('textarea', 'cm-in cm-ta cm-ta--sm');
      ta.rows = 2; ta.maxLength = 1000; ta.placeholder = TX.commentPh || '';
      var nick = el('input', 'cm-in cm-in--sm');
      nick.type = 'text'; nick.maxLength = 24; nick.placeholder = TX.commentNickPh || '';
      var btn = el('button', 'cm-btn cm-btn--sm cm-btn--primary', TX.commentSubmit || '');
      btn.type = 'submit';
      var cmsg = el('span', 'cm-msg');
      form.appendChild(ta);
      form.appendChild(nick);
      var foot = el('div', 'cm-formfoot');
      foot.appendChild(btn);
      foot.appendChild(cmsg);
      form.appendChild(foot);
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var body = String(ta.value || '').trim();
        if (body.length < 1) { cmsg.textContent = TX.writeTip || ''; cmsg.className = 'cm-msg is-err'; return; }
        btn.disabled = true;
        jsonPost(API + '/comment', { post_id: post.id, lang: LANG, nickname: String(nick.value || '').trim(), body: body }).then(function (rj) {
          var c = rj.comment || {};
          var emp = list.querySelector('.cm-comments__empty');
          if (emp) emp.remove();
          list.appendChild(buildCommentRow(c));
          post.comment_count = (Number(post.comment_count) || 0) + 1;
          btnCm.textContent = fmt(TX.commentBtn, { N: post.comment_count });
          ta.value = '';
          cmsg.textContent = TX.commentedOk || '';
          cmsg.className = 'cm-msg is-ok';
        }).catch(function (e) {
          cmsg.textContent = errorText(e.body, e.status);
          cmsg.className = 'cm-msg is-err';
        }).then(function () { btn.disabled = false; });
      });
      cbox.appendChild(form);
    }).catch(function (e) {
      cbox.textContent = '';
      cbox.appendChild(el('p', 'cm-comments__empty', errorText(e.body, e.status)));
    });
  }

  function buildPost(post) {
    var art = el('article', 'cm-post');
    art.setAttribute('data-id', String(post.id));
    art.setAttribute('data-cat', post.cat || 'qa');

    var top = el('div', 'cm-post__top');
    top.appendChild(el('span', 'cm-chip cm-chip--' + (post.cat || 'qa'), catLabel(post.cat || 'qa')));
    if (post.ref_slug) top.appendChild(el('span', 'cm-refchip', '#' + post.ref_slug));
    var meta = el('span', 'cm-post__meta');
    meta.appendChild(el('b', 'cm-post__nick', post.nickname || ''));
    if (post.author_badge === 'helper') meta.appendChild(el('span', 'cm-badge', '🏅 ' + (TX.badgeHelper || '')));
    meta.appendChild(el('time', 'cm-post__date', formatDate(post.created_at)));
    top.appendChild(meta);
    art.appendChild(top);

    art.appendChild(el('h3', 'cm-post__title', post.title));
    art.appendChild(el('p', 'cm-post__body', post.body));

    var acts = el('div', 'cm-post__acts');
    var btnHelp = el('button', 'cm-act' + (post.voted ? ' is-on' : ''), fmt(post.voted ? TX.helpfulOn : TX.helpful, { N: post.helpful_count || 0 }));
    btnHelp.type = 'button';
    btnHelp.setAttribute('aria-pressed', post.voted ? 'true' : 'false');
    var btnCm = el('button', 'cm-act', fmt(TX.commentBtn, { N: post.comment_count || 0 }));
    btnCm.type = 'button';
    btnCm.setAttribute('aria-expanded', 'false');
    var btnRep = el('button', 'cm-act cm-act--rep', TX.reportBtn || 'Report');
    btnRep.type = 'button';
    acts.appendChild(btnHelp);
    acts.appendChild(btnCm);
    acts.appendChild(btnRep);
    art.appendChild(acts);

    var msg = el('div', 'cm-post__msg');
    msg.setAttribute('role', 'status');
    art.appendChild(msg);

    var cbox = el('div', 'cm-comments');
    cbox.hidden = true;
    art.appendChild(cbox);

    var rbox = el('div', 'cm-reportbox');
    rbox.hidden = true;
    var rta = el('textarea', 'cm-in cm-ta cm-ta--sm');
    rta.rows = 2; rta.maxLength = 200; rta.placeholder = TX.reportReasonPh || '';
    var rbtn = el('button', 'cm-btn cm-btn--sm cm-btn--danger', TX.reportSubmit || '');
    rbtn.type = 'button';
    var rclose = el('button', 'cm-btn cm-btn--sm cm-btn--ghost', TX.cancel || '');
    rclose.type = 'button';
    var rfoot = el('div', 'cm-formfoot');
    rfoot.appendChild(rbtn);
    rfoot.appendChild(rclose);
    rbox.appendChild(rta);
    rbox.appendChild(rfoot);
    art.appendChild(rbox);

    art.appendChild(ctaNodes(post));

    btnHelp.addEventListener('click', function () {
      if (btnHelp.disabled) return;
      btnHelp.disabled = true;
      jsonPost(API + '/helpful', { post_id: post.id, lang: LANG }).then(function (j) {
        post.helpful_count = Number(j.helpful_count) || 0;
        post.voted = !!j.voted;
        btnHelp.textContent = fmt(post.voted ? TX.helpfulOn : TX.helpful, { N: post.helpful_count });
        btnHelp.classList.toggle('is-on', post.voted);
        btnHelp.setAttribute('aria-pressed', post.voted ? 'true' : 'false');
      }).catch(function (e) {
        msg.textContent = errorText(e.body, e.status);
        msg.className = 'cm-post__msg is-err';
      }).then(function () { btnHelp.disabled = false; });
    });
    btnCm.addEventListener('click', function () {
      var open = cbox.hidden;
      cbox.hidden = !open;
      btnCm.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open && !cbox.getAttribute('data-loaded')) loadComments(post, cbox, btnCm);
    });
    btnRep.addEventListener('click', function () {
      rbox.hidden = !rbox.hidden;
      if (!rbox.hidden) { try { rta.focus(); } catch (e) {} }
    });
    rclose.addEventListener('click', function () { rbox.hidden = true; });
    rbtn.addEventListener('click', function () {
      var reason = String(rta.value || '').trim();
      if (reason.length < 1) { msg.textContent = TX.reportReasonPh || ''; msg.className = 'cm-post__msg is-err'; return; }
      rbtn.disabled = true;
      jsonPost(API + '/report', { post_id: post.id, lang: LANG, reason: reason }).then(function () {
        msg.textContent = TX.reportedOk || '';
        msg.className = 'cm-post__msg is-ok';
        rbox.hidden = true; rta.value = '';
      }).catch(function (e) {
        msg.textContent = errorText(e.body, e.status);
        msg.className = 'cm-post__msg is-err';
      }).then(function () { rbtn.disabled = false; });
    });
    return art;
  }

  function loadFeed() {
    var feed = $('cmFeed'), st = $('cmState');
    if (!feed) return;
    feed.textContent = '';
    setState(st, TX.loading || '');
    var url = API + '?lang=' + encodeURIComponent(LANG) + '&limit=30';
    if (state.cat !== 'all') url += '&cat=' + encodeURIComponent(state.cat);
    if (state.ref) url += '&ref=' + encodeURIComponent(state.ref);
    request(url).then(function (j) {
      state.posts = j.posts || [];
      feed.textContent = '';
      if (!state.posts.length) { setState(st, TX.empty || ''); return; }
      setState(st, '');
      for (var i = 0; i < state.posts.length; i++) feed.appendChild(buildPost(state.posts[i]));
    }).catch(function (e) {
      feed.textContent = '';
      setState(st, errorText(e.body, e.status) || TX.loadError || '');
      var retry = el('button', 'cm-btn cm-btn--sm cm-btn--primary', TX.retry || '');
      retry.type = 'button';
      retry.addEventListener('click', loadFeed);
      if (st) { st.appendChild(document.createTextNode(' ')); st.appendChild(retry); }
    });
  }

  function setTab(cat, silent) {
    state.cat = cat;
    var tabs = document.querySelectorAll('#cmTabs .cm-tab');
    for (var i = 0; i < tabs.length; i++) {
      var on = tabs[i].getAttribute('data-cat') === cat;
      tabs[i].classList.toggle('is-on', on);
      tabs[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    var sel = $('cmCat');
    if (sel && cat !== 'all') sel.value = cat;
    if (!silent) {
      try {
        var u = new URL(location.href);
        if (cat === 'all') u.searchParams.delete('cat'); else u.searchParams.set('cat', cat);
        history.replaceState(null, '', u.toString());
      } catch (e) {}
    }
  }

  function renderRef() {
    var box = $('cmRef');
    if (!box) return;
    if (!state.ref) { box.hidden = true; box.textContent = ''; return; }
    box.hidden = false;
    box.textContent = '';
    box.appendChild(el('span', 'cm-ref__txt', (TX.refPrefix || 'Topic:') + ' ' + state.ref));
    if (state.cat === 'book' || state.cat === 'all') {
      var slug = safeSlug(state.ref);
      if (slug) {
        var a = el('a', 'cm-ref__a', TX.refRead || '');
        a.href = '../../read/' + slug + '/';
        box.appendChild(a);
      }
    }
    var clr = el('button', 'cm-btn cm-btn--sm cm-btn--ghost', TX.cancel || '');
    clr.type = 'button';
    clr.addEventListener('click', function () {
      state.ref = '';
      renderRef();
      try {
        var u = new URL(location.href);
        u.searchParams.delete('ref');
        history.replaceState(null, '', u.toString());
      } catch (e) {}
      loadFeed();
    });
    box.appendChild(clr);
  }

  function bindGroupChips() {
    var box = $('cmGroupChips');
    if (!box) return;
    var btns = box.querySelectorAll('.cm-gchip');
    for (var i = 0; i < btns.length; i++) {
      (function (b) {
        b.addEventListener('click', function () {
          var cat = acceptableCat(b.getAttribute('data-cat')) || 'qa';
          setTab(cat);
          var t = $('cmTitle');
          if (t) {
            t.value = b.getAttribute('data-fill') || '';
            try { t.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {}
            try { t.focus({ preventScroll: true }); } catch (e2) {}
          }
          loadFeed();
        });
      })(btns[i]);
    }
  }

  function bindForm() {
    var form = $('cmForm');
    if (!form) return;
    var msg = $('cmFormMsg'), btn = $('cmSubmit');
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var selCat = $('cmCat');
      var cat = acceptableCat(selCat && selCat.value) || 'qa';
      var titleEl = $('cmTitle'), bodyEl = $('cmBody'), nickEl = $('cmNick');
      var title = String((titleEl && titleEl.value) || '').trim();
      var body = String((bodyEl && bodyEl.value) || '').trim();
      var nick = String((nickEl && nickEl.value) || '').trim();
      if (title.length < 2) { msg.textContent = TX.errTitle || ''; msg.className = 'cm-msg is-err'; try { titleEl.focus(); } catch (e) {} return; }
      if (body.length < 2) { msg.textContent = TX.errBody || ''; msg.className = 'cm-msg is-err'; try { bodyEl.focus(); } catch (e) {} return; }
      var payload = { lang: LANG, cat: cat, ref: state.ref || '', nickname: nick, title: title, body: body };
      try {
        var tok = localStorage.getItem('korenart_member_token_v1');
        if (tok) payload.token = tok;
      } catch (e) {}
      btn.disabled = true;
      var oldLabel = btn.textContent;
      btn.textContent = TX.submitWait || oldLabel;
      msg.textContent = '';
      msg.className = 'cm-msg';
      jsonPost(API + '/post', payload).then(function (j) {
        msg.className = 'cm-msg is-ok';
        msg.textContent = (j.message || TX.postedOk || '') + (j.credit_granted ? (TX.creditOk || '') : '');
        try { titleEl.value = ''; bodyEl.value = ''; } catch (e) {}
        if (j.credit_granted) {
          try {
            var m = JSON.parse(localStorage.getItem('korenart_member_v1') || 'null');
            if (m && typeof m === 'object') {
              if (typeof j.free_credits === 'number') m.free_credits = j.free_credits;
              else m.free_credits = (Number(m.free_credits) || 0) + 1;
              localStorage.setItem('korenart_member_v1', JSON.stringify(m));
              document.dispatchEvent(new CustomEvent('km:member', { detail: { member: m } }));
            }
          } catch (e) {}
          try { if (window.KTlLoop && window.KTlLoop.refreshBadges) window.KTlLoop.refreshBadges(true); } catch (e) {}
        }
        setTab(cat, true);
        loadFeed();
      }).catch(function (e) {
        msg.className = 'cm-msg is-err';
        msg.textContent = errorText(e.body, e.status);
      }).then(function () {
        btn.disabled = false;
        btn.textContent = oldLabel;
      });
    });
  }

  function init() {
    try {
      var sp = new URLSearchParams(location.search);
      state.cat = acceptableCat(sp.get('cat')) || 'all';
      state.ref = safeRef(sp.get('ref'));
    } catch (e) {}
    var tabs = document.querySelectorAll('#cmTabs .cm-tab');
    for (var i = 0; i < tabs.length; i++) {
      (function (b) {
        b.addEventListener('click', function () {
          setTab(b.getAttribute('data-cat') || 'all');
          loadFeed();
        });
      })(tabs[i]);
    }
    setTab(state.cat, true);
    bindForm();
    bindGroupChips();
    renderRef();
    loadFeed();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
