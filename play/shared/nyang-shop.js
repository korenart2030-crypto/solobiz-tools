/* PR#103 — 냥 상점 (비환금 코스메틱 전용)
   · 게임머니(냥)로만 구매 · 현금/유료 상품/열람권으로는 어떤 아이템도 살 수 없다.
   · 무료 열람권 1장 → 1,000만 냥 교환은 이 상점이 아니라 교환 모달에서만 한다.
   · 로그인 회원: POST /api/nyang/shop/buy (서버 잔고 차감 · member_cosmetics) / 비로그인: 로컬 차감(localStorage). */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  function appMode() { try { return !!(KP.appMode || window.GAMEOK_APP_MODE === true); } catch (e) { return false; } }
  function ls(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function jget(k) { try { return JSON.parse(ls(k) || 'null'); } catch (e) { return null; } }
  function jset(k, o) { try { localStorage.setItem(k, JSON.stringify(o)); } catch (e) {} }
  var K_OWNED = ('knplay_nyang_shop_v1' + (KP.lang === 'ko' ? '' : '_' + KP.lang));
  /* 서버 r20 cosmetic_items 카탈로그와 같은 id·가격(만 냥 단위). 유료 SKU 는 여기 넣지 않는다. */
  var ITEMS = [
    { id: 'legend_room', kind: 'room_skin', price: 5000, icon: '🚪' },
    { id: 'title_first_step', kind: 'title', price: 1500, icon: '🎖' },
    { id: 'trophy_streak', kind: 'trophy', price: 2000, icon: '🏆' },
    { id: 'border_turtle', kind: 'border', price: 800, icon: '🖼' },
    { id: 'pet_house_hanok', kind: 'pet_house', price: 3000, icon: '🏠' },
    { id: 'pet_hat', kind: 'pet_item', price: 500, icon: '👒' },
    { id: 'pet_buff_24h', kind: 'pet_buff', price: 800, icon: '🐾' },
    { id: 'monthly_trophy', kind: 'trophy', price: 2500, icon: '🥇' }
  ];
  var NAMES = {
    ko: ['전설의 방 스킨', '칭호 · 전설의 첫 걸음', '연승 트로피', '거북선 프로필 테두리', '반려친구 한옥 집 테마', '반려친구 모자', '행복 유지 버프 +24시간', '월간 챔피언 트로피'],
    en: ['Legend Room skin', 'Title · First Step to Legend', 'Win-streak trophy', 'Turtle Ship profile border', 'Pet hanok house theme', 'Pet hat', 'Happiness hold buff +24h', 'Monthly Champion trophy'],
    ja: ['伝説の間スキン', '称号・伝説への第一歩', '連勝トロフィー', '亀甲船プロフィール枠', 'ペットの韓屋テーマ', 'ペットの帽子', '幸福維持バフ +24時間', '月間チャンピオントロフィー'],
    zh: ['傳說之房造型', '稱號・傳說的第一步', '連勝獎盃', '龜船個人檔案邊框', '寵物韓屋主題', '寵物帽子', '幸福維持加成 +24 小時', '月度冠軍獎盃'],
    de: ['Legendenraum-Skin', 'Titel · Erster Schritt zur Legende', 'Siegessträhnen-Trophäe', 'Schildkrötenschiff-Profilrahmen', 'Haustier-Hanok-Thema', 'Haustier-Hut', 'Glücks-Bonus +24 Std.', 'Monats-Champion-Trophäe'],
    fr: ['Skin Salle de légende', 'Titre · Premier pas vers la légende', 'Trophée de série de victoires', 'Cadre de profil Navire tortue', 'Thème maison hanok pour compagnon', 'Chapeau pour compagnon', 'Bonus de bonheur +24 h', 'Trophée Champion du mois'],
    es: ['Aspect Sala de la Leyenda', 'Título · Primer paso a la leyenda', 'Trofeo de racha de victorias', 'Marco de perfil Barco Tortuga', 'Tema casa hanok para mascota', 'Sombrero para mascota', 'Bonificación de felicidad +24 h', 'Trofeo Campeón del mes']
  };
  function owned() { var o = jget(K_OWNED); return (o && Array.isArray(o.items)) ? o.items : []; }
  function isOwned(id) { return owned().indexOf(id) >= 0; }
  function addOwned(id) { var o = jget(K_OWNED) || { items: [] }; if (!Array.isArray(o.items)) o.items = []; if (o.items.indexOf(id) < 0) o.items.push(id); o.at = Date.now(); jset(K_OWNED, o); }
  function hasToken() { return !!ls('korenart_member_token_v1'); }
  function syncOwned() {
    if (appMode() || !hasToken() || !KP.nyang || !KP.nyang.serverFetch) return;
    KP.nyang.serverFetch('/nyang/shop', 'GET').then(function (j) {
      if (!j || !j.ok || !Array.isArray(j.owned)) return;
      j.owned.forEach(function (id) { addOwned(id); });
      try { refreshOpen(); } catch (e) {}
    }).catch(function () {});
  }
  function buy(item) {
    if (isOwned(item.id)) return Promise.resolve({ ok: false, error: 'owned' });
    if (KP.nyang.bal() < item.price) return Promise.resolve({ ok: false, error: 'insufficient' });
    if (appMode()) return Promise.resolve({ ok: false, error: 'appmode' });
    if (hasToken() && KP.nyang.serverFetch) {
      var cid = 'shop' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
      return KP.nyang.serverFetch('/nyang/shop/buy', 'POST', { item_id: item.id, client_id: cid }).then(function (j) {
        if (!j || !j.ok) {
          var code = (j && j.error && (j.error.code || j.error)) || 'server';
          return { ok: false, error: code === 'NYANG_INSUFFICIENT' ? 'insufficient' : code };
        }
        if (typeof j.balance_man === 'number' && KP.nyang.applyServer) KP.nyang.applyServer(j);
        addOwned(item.id);
        return { ok: true };
      });
    }
    KP.nyang.sub(item.price, true);
    addOwned(item.id);
    return Promise.resolve({ ok: true });
  }
  var openEl = null;
  function close() { if (openEl && openEl.parentNode) openEl.parentNode.removeChild(openEl); openEl = null; }
  function refreshOpen() { if (openEl) { close(); open(); } }
  function open() {
    if (appMode()) return;
    if (!KP.nyang) return;
    close();
    var lg = NAMES[KP.lang] ? KP.lang : 'en';
    var nm = NAMES[lg];
    var box = KP.h('div', { class: 'roommodal roommodal--shop', role: 'dialog', 'aria-modal': 'true', 'data-nyang-shop-modal': '1' });
    box.appendChild(KP.h('button', { class: 'roommodal__x', type: 'button', 'aria-label': KP.t('bigClose'), onclick: close }, '✕'));
    box.appendChild(KP.h('h2', { class: 'roommodal__h', text: KP.t('nyangShopTitle') }));
    box.appendChild(KP.h('p', { class: 'roommodal__sub', text: KP.t('nyangShopNote') }));
    var balEl = KP.h('div', { class: 'roommodal__bal', 'data-nyang-shop-bal': '1', text: KP.t('nyangBalance', { n: KP.nyang.fmt(KP.nyang.bal()) }) });
    box.appendChild(balEl);
    var msgEl = KP.h('p', { class: 'roommodal__msg', role: 'status', 'data-nyang-shop-msg': '1', text: '' });
    ITEMS.forEach(function (it, idx) {
      var own = isOwned(it.id), afford = KP.nyang.bal() >= it.price;
      var btn = KP.h('button', { class: 'btn ' + (own ? 'btn--ghost' : (afford ? 'btn--gold' : 'btn--ghost')), type: 'button', 'data-nyang-shop-buy': it.id, disabled: own ? true : null },
        own ? KP.t('nyangShopOwned') : (KP.t('nyangShopBuy') + ' · ' + KP.nyang.fmt(it.price)));
      btn.addEventListener('click', function () {
        if (btn.getAttribute('data-busy') === '1') return;
        btn.setAttribute('data-busy', '1'); btn.disabled = true;
        buy(it).then(function (r) {
          if (r && r.ok) {
            try { if (KP.track) KP.track('nyang_shop_buy', { item_id: it.id, lang: lg, server: hasToken() }); } catch (e0) {}
            try { if (KP.toast) KP.toast(KP.t('nyangShopOwned')); } catch (e1) {}
            close(); open();
          } else {
            btn.removeAttribute('data-busy'); if (!own) btn.disabled = false;
            msgEl.textContent = (r && r.error === 'insufficient') ? KP.t('nyangShopInsufficient') : KP.t('nyangShopInsufficient');
            msgEl.className = 'roommodal__msg roommodal__err is-on';
          }
        });
      });
      box.appendChild(KP.h('div', { class: 'roommodal__shopitem', 'data-shop-item': it.id }, [
        KP.h('b', { text: it.icon + ' ' + nm[idx] }), btn
      ]));
    });
    box.appendChild(msgEl);
    box.appendChild(KP.h('button', { class: 'btn btn--ghost roommodal__close', type: 'button', onclick: close }, KP.t('bigClose')));
    openEl = KP.h('div', { id: 'kp-nyang-shop', class: 'roommodal-back' }, box);
    openEl.addEventListener('click', function (e) { if (e.target === openEl) close(); });
    document.body.appendChild(openEl);
    try { if (KP.track) KP.track('nyang_shop_open', { lang: lg }); } catch (e2) {}
    syncOwned();
  }
  KP.nyangShop = { ITEMS: ITEMS, K_OWNED: K_OWNED, open: open, close: close, buy: buy, owned: owned, isOwned: isOwned, refresh: syncOwned };
})();
