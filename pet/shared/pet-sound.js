/* A single foreground audio channel for the companion, including the pet room. */
(function (w, d) {
  'use strict';
  if (w.KorenPetSound) return;
  var active, loading, pending, last, cutoff;
  var files = {
    puppy: { hello: 'puppy_bark_happy', hungry: 'puppy_whimper_hungry', thanks: 'puppy_bark_happy' },
    kitten: { hello: 'cat_meow_hello', hungry: 'cat_meow_hungry', thanks: 'cat_purr_happy' }
  };
  function state() {
    try { return JSON.parse(localStorage.getItem('korenart_pet_state_v1')) || {}; }
    catch (_) { return {}; }
  }
  function blocked() {
    if (d.hidden) return 'hidden';
    var s = state(), h = new Date().getHours();
    if (s.simNight || h >= 22 || h < 8) return 'night';
    if (s.soundMuted) return 'muted';
    try { if (localStorage.getItem('knplay_sfx') === '0') return 'muted'; } catch (_) {}
    return '';
  }
  function stop() {
    clearTimeout(cutoff);
    pending = null;
    var prev = active;
    active = null;
    loading = null;
    if (prev) prev.pause();
  }
  function play(cue, cb, retry) {
    var reason = blocked();
    if (reason) {
      stop();
      if (cb) cb(false, reason);
      return;
    }
    var kind = state().kind === 'kitten' ? 'kitten' : 'puppy';
    var tone = /^(hungry|game_lose|fortune_care)$/.test(cue) ? 'hungry' :
      /^(thanks|pet_feed|pet_full)$/.test(cue) ? 'thanks' : 'hello';
    var file = files[kind][tone], now = Date.now();
    // A single action may be announced by the widget and by its toast.
    if (loading === file || (last && last.file === file && now - last.at < 390)) {
      if (cb) cb(false, 'duplicate');
      return;
    }
    stop();
    var a = null;
    function started() {
      if (active !== a) return;
      var why = blocked();
      if (why) { stop(); if (cb) cb(false, why); return; }
      loading = null;
      last = { file: file, at: Date.now() };
      if (cb) cb(true, '', file);
    }
    function failed(err) {
      if (active !== a) return;
      stop();
      var denied = err && err.name === 'NotAllowedError';
      if (denied && !retry && !blocked()) {
        // Retain only the most recent sound until a real interaction.
        pending = { cue: cue, cb: cb, expires: now + 12000 };
      }
      if (cb) cb(false, denied ? 'activation' : 'unavailable');
    }
    try {
      a = new Audio('/pet/assets/sound/' + file + '.mp3');
      active = a;
      loading = file;
      a.volume = tone === 'hungry' ? .64 : .78;
      a.onended = function () { if (active === a) stop(); };
      var end = new Date();
      end.setHours(22, 0, 0, 0);
      cutoff = setTimeout(stop, Math.max(0, end.getTime() - Date.now()));
      var task = a.play();
      if (task && task.then) task.then(started, failed);
      else a.onplaying = started;
    } catch (err) { failed(err); }
  }
  function resume(e) {
    if (!pending || !e.isTrusted || e.repeat || e.isComposing || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.type === 'pointerdown' && e.pointerType !== 'mouse') return;
    if (e.target.closest && e.target.closest('#btnMute,[data-sfx],.kpb-intro__x,input,textarea,[contenteditable]')) {
      pending = null;
      return;
    }
    var next = pending;
    pending = null;
    if (Date.now() <= next.expires && !d.body.matches('.playing,.detail-open')) play(next.cue, next.cb, true);
  }
  ['pointerdown', 'touchend', 'click', 'keydown'].forEach(function (name) {
    d.addEventListener(name, resume, { capture: true, passive: true });
  });
  function recheck() { if (blocked()) stop(); }
  w.addEventListener('storage', recheck);
  w.addEventListener('korenpet:state', recheck);
  w.addEventListener('pagehide', stop);
  d.addEventListener('visibilitychange', recheck);
  d.addEventListener('click', recheck);
  w.addEventListener('korenpet:react', function (e) {
    var cue = e.detail && e.detail.event;
    if (/^(fortune_good|fortune_care|shop_wish|read_start|read_done)$/.test(cue)) play(cue);
  });
  w.KorenPetSound = { play: play, stop: stop, blocked: blocked, reset: function () { last = null; } };
  var waiting = w.kpPendingVoice;
  delete w.kpPendingVoice;
  if (waiting && Date.now() - waiting.at < 5000) play(waiting.cue, waiting.cb);
})(window, document);
