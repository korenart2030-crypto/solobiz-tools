/* GAMEOK 5탄(pack2) — 루미큐브형 숫자 타일 조합 (Number Rummy · 세트/런 조합 · 15단계) 2026-12-21 */
(function () {
  'use strict';
  var KP = window.KP; if (!KP) return;
  var COLORS = ['#E0492B', '#1E6FD9', '#0B8A52', '#D9A400'];
  var STAGES = [];
  for (var i = 0; i < 15; i++) STAGES.push({ n: i });
  function data() { return (KP.data && KP.data.numRummy && KP.data.numRummy.stages) || []; }
  function isRun(ts) {
    if (ts.length < 3) return false;
    var c = ts[0].c, ns = ts.map(function (t) { return t.n; }).sort(function (a, b) { return a - b; });
    for (var i = 0; i < ts.length; i++) if (ts[i].c !== c) return false;
    for (var j = 1; j < ns.length; j++) if (ns[j] !== ns[j - 1] + 1) return false;
    return true;
  }
  function isSet(ts) {
    if (ts.length < 3 || ts.length > 4) return false;
    var n = ts[0].n, seen = {};
    for (var i = 0; i < ts.length; i++) { if (ts[i].n !== n) return false; if (seen[ts[i].c]) return false; seen[ts[i].c] = 1; }
    return true;
  }
  function validMeld(ts) { return isRun(ts) || isSet(ts); }
  /* 주어진 타일 전체를 유효 조합들로 나눌 수 있는지 (검증용) */
  function partition(tiles) {
    function rec(rest, acc) {
      if (!rest.length) return acc;
      var first = rest[0];
      var idxs = [];
      for (var i = 1; i < rest.length; i++) idxs.push(i);
      function comb(start, cur) {
        if (cur.length >= 2) {
          var grp = [first].concat(cur.map(function (k) { return rest[k]; }));
          if (validMeld(grp)) {
            var used = {}; used[0] = 1; cur.forEach(function (k) { used[k] = 1; });
            var nr = rest.filter(function (_, k) { return !used[k]; });
            var r = rec(nr, acc.concat([grp]));
            if (r) return r;
          }
        }
        if (cur.length >= 4) return null;
        for (var j = start; j < rest.length; j++) {
          var rr = comb(j + 1, cur.concat([j]));
          if (rr) return rr;
        }
        return null;
      }
      return comb(1, []);
    }
    return rec(tiles.slice(), []);
  }
  KP.logic = KP.logic || {};
  KP.logic.numrummy = { STAGES: STAGES, data: data, COLORS: COLORS, isRun: isRun, isSet: isSet, validMeld: validMeld, partition: partition };

  KP.register('numrummy', {
    titleKey: 'g_numrummy',
    stages: STAGES,
    render: function (root, ctx) {
      var sd = data()[ctx.stage] || { tiles: [{ n: 1, c: 0 }, { n: 2, c: 0 }, { n: 3, c: 0 }] };
      var rack = sd.tiles.map(function (t, i) { return { n: t.n, c: t.c, id: i }; });
      var melds = [], sel = {}, over = false;
      var status = KP.h('div', { class: 'statusbar', 'data-nr-status': '1', 'aria-live': 'polite' });
      var chip = KP.h('div', { class: 'v5chip', 'data-nr-chip': '1' });
      var meldHost = KP.h('div', { class: 'nrmelds', 'data-nr-melds': '1' });
      var rackHost = KP.h('div', { class: 'nrrack', 'data-nr-rack': '1' });
      var holder = KP.h('div');
      var ctrls = KP.h('div', { class: 'ctrls' }, [
        KP.h('button', { class: 'btn btn--primary', type: 'button', 'data-nr-play': '1', onclick: function () { playMeld(); }, text: KP.t('nr_playBtn') }),
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-nr-undo': '1', onclick: function () { undo(); }, text: KP.t('undo') }),
        KP.h('button', { class: 'btn btn--ghost', type: 'button', 'data-kn-restart': '1', onclick: function () { ctx.restart(); }, text: KP.t('again') })
      ]);
      var hint = KP.h('p', { class: 'v5hint', text: KP.t('nr_hint') });
      root.appendChild(status); root.appendChild(chip); root.appendChild(meldHost); root.appendChild(rackHost); root.appendChild(hint); root.appendChild(ctrls); root.appendChild(holder);
      ctx.onCleanup(function () { over = true; });

      function selectedTiles() { return rack.filter(function (t) { return sel[t.id]; }); }
      function paint() {
        chip.textContent = KP.t('nr_chip', { n: rack.length, m: melds.length });
        if (!over) status.textContent = KP.t('nr_status', { n: rack.length });
        KP.clear(meldHost);
        melds.forEach(function (m, mi) {
          var box = KP.h('div', { class: 'nrmeld', 'data-nr-meld': String(mi) });
          m.forEach(function (t) {
            var played = tileEl(t, false);
            played.disabled = true;
            box.appendChild(played);
          });
          meldHost.appendChild(box);
        });
        KP.clear(rackHost);
        rack.forEach(function (t) {
          var b = tileEl(t, !!sel[t.id]);
          b.setAttribute('data-nr-tile', String(t.id));
          b.setAttribute('aria-pressed', String(!!sel[t.id]));
          b.addEventListener('click', function () { toggle(t.id); });
          rackHost.appendChild(b);
        });
        KP.logic.numrummy.live = { rack: rack, melds: melds, over: over };
      }
      function tileEl(t, isSel) {
        var el = KP.h('button', { type: 'button', class: 'nrtile' + (isSel ? ' is-sel' : ''), 'aria-label': KP.t('nr_tileAria', { n: t.n, c: KP.t('nr_c' + t.c) }) });
        el.setAttribute('data-nr-id', String(t.id));
        el.style.background = COLORS[t.c % 4];
        el.textContent = String(t.n);
        return el;
      }
      function toggle(id) {
        if (over) return;
        if (sel[id]) delete sel[id]; else sel[id] = 1;
        if (KP.sfx) KP.sfx.play('click');
        paint();
      }
      function playMeld() {
        if (over) return;
        var ts = selectedTiles();
        if (!validMeld(ts)) {
          if (KP.sfx) KP.sfx.play('bad');
          status.textContent = KP.t('nr_bad');
          KP.toast(KP.t('nr_bad'));
          return;
        }
        ts.sort(function (a, b) { return a.n - b.n; });
        melds.push(ts);
        rack = rack.filter(function (t) { return !sel[t.id]; });
        sel = {};
        if (KP.sfx) KP.sfx.play('tile');
        if (!rack.length) { win(); return; }
        paint();
      }
      function undo() {
        if (over || !melds.length) return;
        var last = melds.pop();
        rack = rack.concat(last).sort(function (a, b) { return a.id - b.id; });
        if (KP.sfx) KP.sfx.play('flip');
        paint();
      }
      function win() {
        over = true;
        if (KP.sfx) KP.sfx.play('win');
        status.textContent = KP.t('nr_win');
        if (KP.act && KP.act.show) KP.act.show('🔢', KP.t('nr_win'), { sfx: 'win', speak: KP.t('nr_winSpeak') });
        holder.appendChild(ctx.clearStage({ title: KP.t('nr_win'), sub: KP.t('nr_winSub', { m: melds.length }), stars: '★★★' }));
        paint();
      }
      paint();
    }
  });
})();
