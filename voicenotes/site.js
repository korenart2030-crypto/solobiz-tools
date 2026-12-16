(() => {
  'use strict';
  const root = document.documentElement;
  const preferred = (navigator.languages || [navigator.language || 'ko'])
    .map(tag => tag.split('-')[0].toLowerCase())
    .find(code => ['ko','en','ja','zh'].includes(code)) || 'ko';
  const current = new URL(location.href);
  // Direct language links take precedence over the browser's default.
  if (root.lang === 'ko' && ['en', 'ja', 'zh'].includes(preferred)
      && !current.searchParams.has('lang') && !current.hash) {
    const link = document.querySelector('.langs a[lang^="' + preferred + '"]');
    if (link) {
      location.replace(link.href);
      return;
    }
  }

  const menu = document.querySelector('.langs');
  document.addEventListener('click', e => {
    if (!menu.contains(e.target)) menu.open = false;
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.open) {
      menu.open = false;
      menu.querySelector('summary').focus();
    }
  });

  const button = document.querySelector('.listen');
  if (!button || !('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) return;
  const reader = window.speechSynthesis;
  const status = document.querySelector('#voice-status');
  const label = button.querySelector('span');
  const startLabel = label.textContent;
  const lang = {ko:'ko-KR', en:'en-US', ja:'ja-JP', 'zh-Hans':'zh-CN'}[root.lang];
  let session = 0;
  let speaking = false;
  let timer;
  let utterance;
  function reset(failed = false) {
    ++session;
    clearTimeout(timer);
    speaking = false;
    reader.cancel();
    label.textContent = startLabel;
    document.body.classList.remove('reading');
    if (failed) status.textContent = button.dataset.error;
  }
  function read(sentences, id) {
    if (id !== session) return;
    if (!sentences.length) return reset();
    utterance = new SpeechSynthesisUtterance(sentences.shift());
    utterance.lang = lang;
    utterance.rate = 0.9;
    utterance.onend = () => { if (id === session) { clearTimeout(timer); read(sentences,id); } };
    utterance.onerror = () => { if (id === session) reset(true); };
    timer = setTimeout(() => reset(true), 6500);
    utterance.onstart = () => {
      if (id !== session) return;
      clearTimeout(timer);
      timer = setTimeout(() => reset(true), 45000);
    };
    try { reader.speak(utterance); } catch (_) { reset(true); }
  }
  button.hidden = false;
  button.addEventListener('click', () => {
    if (speaking) return reset();
    status.textContent = '';
    const lines = Array.from(document.querySelectorAll('#guide .spoken'), el => el.textContent);
    speaking = true;
    label.textContent = button.dataset.stop;
    document.body.classList.add('reading');
    read(lines, ++session);
  });
  window.addEventListener('pagehide', () => { if (speaking) reset(); });
})();
