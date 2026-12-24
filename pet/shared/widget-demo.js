/* widget-demo.js — staging demo bar driver for pet-mini-widget.js (no literal UI text; strings via KP_I18N) */
(function () {
  'use strict';
  var core = window.korenPetCore;
  if (!core) return;
  var t = core.t;
  core.applyI18n(document);

  var elState = document.getElementById('wdState');
  var elGauge = document.getElementById('wdGauge');

  function $(id) { return document.getElementById(id); }

  function refreshLabel() {
    var s = core.load();
    var w = window.korenPetWidget && window.korenPetWidget.getState();
    var ws = s && s.kind ? (w || 'happy') : null;
    var txt = ws === 'house' ? t('wd.state.house') : ws === 'sleep' ? t('wd.state.sleep') : ws === 'hungry' ? t('wd.state.hungry') : ws ? t('wd.state.happy') : '–';
    if (elState.textContent !== txt) elState.textContent = txt;
    if (s && s.kind) {
      var g = t('wd.gauge.health') + ' ' + s.body + '% · ' + t('wd.gauge.happiness') + ' ' + s.mind + '%';
      if (core.isNight(core.nowOf(s))) g += ' · ' + t('night.badge');
      if (elGauge.textContent !== g) elGauge.textContent = g;
    } else {
      elGauge.textContent = '';
    }
    var bn = document.getElementById('wdNight');
    if (bn) bn.setAttribute('aria-pressed', s && s.kind && s.simNight ? 'true' : 'false');
  }

  function ensurePet() {
    var s = core.load();
    if (s && s.kind) return s;
    return core.debugMakeDemoPet();
  }

  document.getElementById('wdMake').addEventListener('click', function () {
    ensurePet();
    window.korenPet.refresh();
    refreshLabel();
  });
  document.getElementById('wdLogin').addEventListener('click', function () {
    ensurePet();
    window.korenPet.wake();
    refreshLabel();
  });
  document.getElementById('wdSleep').addEventListener('click', function () {
    ensurePet();
    window.korenPet.sleep();
    refreshLabel();
  });
  document.getElementById('wdFeed').addEventListener('click', function () {
    ensurePet();
    var cur = core.load();
    var r = core.feed(cur, core.nowOf(cur));
    // #70453 — no numeric reward text on the widget; sparkle toast only when 100% is reached (+ ticket at 5/5)
    if (r.ok && r.full && r.full.full && !r.full.already) {
      var s2 = core.load();
      core.toast(core.fullToast(s2.name || ''), 1700);
      if (r.full.ticket) setTimeout(function () { core.toast(core.ticketToast(), 2400); }, 1800);
    }
    window.korenPet.refresh();
    refreshLabel();
  });
  document.getElementById('wdHungry').addEventListener('click', function () {
    ensurePet();
    core.debugMakeHungry();
    window.korenPet.refresh();
    refreshLabel();
  });
  var btnNight = document.getElementById('wdNight');
  if (btnNight) btnNight.addEventListener('click', function () {
    var s = ensurePet();
    var cur = core.load();
    cur.simNight = !cur.simNight;
    core.save(cur);
    btnNight.setAttribute('aria-pressed', cur.simNight ? 'true' : 'false');
    window.korenPet.refresh();
    refreshLabel();
  });
  document.querySelectorAll('[data-react]').forEach(function (b) {
    b.addEventListener('click', function () { window.korenPet.react(b.getAttribute('data-react')); });
  });

  /* language button */
  var btnLang = $('btnLang'), menu = $('langMenu');
  if (btnLang && menu) {
    btnLang.addEventListener('click', function () {
      menu.hidden = !menu.hidden;
      btnLang.setAttribute('aria-expanded', menu.hidden ? 'false' : 'true');
    });
  }

  setInterval(refreshLabel, 250);
  refreshLabel();
})();
