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
    try { return JSON.parse(localStorage.getItem(('korenart_pet_state_v1' + ((document.documentElement.lang || 'ko').slice(0,2).toLowerCase() === 'ko' ? '' : '_' + (document.documentElement.lang || 'ko').slice(0,2).toLowerCase())))) || {}; }
    catch (_) { return {}; }
  }
  function blocked() {
    if (d.hidden) return 'hidden';
    if(w.KPLife && w.KPLife.state==='sleep')return 'night';
    var s = state(), now = new Date(), minutes = now.getHours() * 60 + now.getMinutes();
    if (minutes>=1260 || minutes<480 || s.simNight || minutes >= 22 * 60 || minutes < 7 * 60 + 30) return 'night';
    if (s.soundMuted) return 'muted';
    try { if (localStorage.getItem('knplay_sfx') === '0') return 'muted'; } catch (_) {}
    try { if (w.KP && w.KP.sfx && w.KP.sfx.isEnabled() === false) return 'muted'; } catch (_) {}
    return '';
  }
  var listenLabels = {
    ko: '인사 듣기', en: 'Hear greeting', ja: 'あいさつを聞く', zh: '聽聽問候',
    de: 'Gruß anhören', fr: 'Écouter le message', es: 'Escuchar el saludo'
  };
  function releaseWelcome(notice) {
    notice.removeAttribute('data-welcome-playing');
    queueMicrotask(function () { notice.dispatchEvent(new Event('kp-welcome-ended')); });
  }
  function clearPending() {
    var next = pending;
    pending = null;
    if (next && next.button) {
      clearTimeout(next.timer);
      next.button.remove();
      releaseWelcome(next.notice);
    }
  }
  // A blocked first visit needs a real gesture before the greeting can play.
  // Keep the bubble visible briefly, without capturing clicks on the store.
  function offerGreeting(next, lang) {
    var bubble = next.notice.querySelector('.kpb-intro__bubble');
    if (!bubble || !bubble.isConnected) return;
    var button = d.createElement('button');
    button.type = 'button';
    button.setAttribute('data-pet-listen', '');
    button.textContent = '🔊 ' + listenLabels[lang];
    button.style.cssText = 'display:block;pointer-events:auto!important;margin:6px auto 0;min-height:44px;padding:6px 14px;border:0;border-radius:22px;background:#143b85;color:white;font:inherit;cursor:pointer';
    button.addEventListener('click', function (event) {
      event.stopPropagation();
      if (pending !== next || !event.isTrusted) return;
      clearPending();
      if (next.notice.isConnected && !next.notice.matches('.is-flying,.is-fading')) play('welcome', next.cb, true);
    });
    next.button = button;
    next.notice.setAttribute('data-welcome-playing', '');
    bubble.appendChild(button);
    next.timer = setTimeout(function () { if (pending === next) clearPending(); }, 6000);
  }
  function stop() {
    clearTimeout(cutoff);
    clearPending();
    var prev = active;
    active = null;
    loading = null;
    if (prev) {
      prev.pause();
      if (prev.petWelcome && prev.petNotice) {
        releaseWelcome(prev.petNotice);
      }
    }
  }
  function play(cue, cb, retry) {
    var reason = blocked();
    if (reason) {
      stop();
      if (cb) cb(false, reason);
      return;
    }
    var kind = state().kind === 'kitten' ? 'kitten' : 'puppy';
    var tone = /^(hungry|game_lose|fortune_care|allin)$/.test(cue) ? 'hungry' :
      /^(thanks|pet_feed|pet_full)$/.test(cue) ? 'thanks' : 'hello';
    var file = files[kind][tone], now = Date.now();
    var spoken = {welcome:'hello',ticket_add:'ticket',friendly_ticket_gain:'ticket',nyang_change:'nyang'}[cue] || cue;
    if (!/^(hello|guide_(login|signup|subscribe|ticket)|shop_reward|allin|logout|to_(ticket|nyang)|ticket|nyang|(login|signup|subscribe)_done)$/.test(spoken) || cue === 'hello') spoken = '';
    var lang = w.korenPetBubble && w.korenPetBubble.lang;
    if (!/^(ko|en|ja|zh|de|fr|es)$/.test(lang)) spoken = '';
    var game = cue === 'game_win' || cue === 'game_lose';
    var notice = game ? d.querySelector('[data-kpb-event="' + cue + '"],.kpb-intro.is-celebrate') : null;
    if (spoken) {
      notice = d.querySelector('[data-kpb-event="' + cue + '"]') || d.getElementById('kpb-intro');
    }
    var channel = file + ':' + spoken;
    // A single action may be announced by the widget and by its toast.
    if (loading === channel ||
        (pending && pending.cue === cue && pending.file === file && pending.notice === notice && now < pending.expires) ||
        (last && last.channel === channel && (now - last.at < 390 || (notice && notice === last.notice)))) {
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
      last = { channel: channel, at: Date.now(), notice: notice };
      if (cb) cb(true, '', file);
    }
    function failed(err) {
      if (active !== a) return;
      stop();
      var denied = err && err.name === 'NotAllowedError';
      if (denied && !retry && !blocked()) {
        // Retain only the most recent sound until a real interaction.
        pending = { cue: cue, cb: cb, file: file, notice: notice, expires: now + 12000 };
        if (cue === 'welcome' && notice && listenLabels[lang]) offerGreeting(pending, lang);
      }
      if (cb) cb(false, denied ? 'activation' : 'unavailable');
    }
    try {
      a = new Audio('/pet/assets/sound/' + file + '.mp3');
      active = a;
      loading = channel;
      a.volume = tone === 'hungry' ? .64 : .78;
      a.onended = function () {
        if (active !== a) return;
        if (!spoken || blocked() || (notice && (!notice.isConnected || notice.closest('[hidden],[aria-hidden="true"],.is-flying')))) { stop(); return; }
        // Reuse the activated media element for speech after the animal call.
        a.onplaying = null;
        a.onended = function () { if (active === a) stop(); };
        a.onerror = a.onended;
        a.src = '/pet/assets/voice/' + lang + '/' + spoken + '.mp3';
        // Only the spoken clip gets the lighter character tone. Keep animal effects at native speed.
        a.volume = .76;
        try {
          if ("preservesPitch" in a || "webkitPreservesPitch" in a) {
            a.preservesPitch = false;
            a.webkitPreservesPitch = false;
            a.defaultPlaybackRate = a.playbackRate = 1.14;
          }
        } catch (_) {}
        try {
          var voice = a.play();
          if (voice && voice.catch) voice.catch(a.onended);
        } catch (_) { stop(); }
      };
      a.petNotice = notice;
      a.petWelcome = cue === 'welcome';
      if (a.petWelcome && notice) notice.setAttribute('data-welcome-playing', '');
      var end = new Date();
      end.setHours(22, 0, 0, 0);
      cutoff = setTimeout(stop, Math.max(0, end.getTime() - Date.now()));
      var task = a.play();
      if (task && task.then) task.then(started, failed);
      else a.onplaying = started;
    } catch (err) { failed(err); }
  }
  function resume(e) {
    if (!pending || pending.button || !e.isTrusted || e.repeat || e.isComposing || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.type === 'pointerdown' && e.pointerType !== 'mouse') return;
    if (e.target.closest && e.target.closest('#btnMute,#sfxbtn,[data-sfx],[data-sfx-bound],.kpb-intro__x,input,textarea,[contenteditable]')) {
      pending = null;
      return;
    }
    var next = pending;
    pending = null;
    if (Date.now() > next.expires) return;
    // A result can appear while the board still has the playing class.
    if (next.notice) {
      if (!next.notice.isConnected || next.notice.hidden || next.notice.classList.contains('is-out')) return;
    } else if (d.body && d.body.matches('.playing,.detail-open')) return;
    play(next.cue, next.cb, true);
  }
  ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach(function (name) {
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
  function cancel(el) {
    if (active && active.petNotice === el || pending && pending.notice === el) stop();
  }
  w.KorenPetSound = { play: play, cancel: cancel, stop: stop, blocked: blocked, reset: function () { last = null; } };
  var waiting = w.kpPendingVoice;
  delete w.kpPendingVoice;
  if (waiting && Date.now() - waiting.at < 5000) play(waiting.cue, waiting.cb);
})(window, document);
