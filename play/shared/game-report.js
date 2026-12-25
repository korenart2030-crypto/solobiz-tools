(() => {
  const card = document.querySelector('#hub > details.hunt');
  if (!card) return;
  const hub = card.parentElement;
  const game = document.getElementById('gameview');
  const count = window.gameReportSeats?.[card.lang.split('-')[0]];
  const status = card.querySelector('[role=status]');
  const email = card.querySelector('.address').textContent;
  const contact = card.querySelector('.contact');
  function refresh() {
    const closed = count === 0 || new Date() >= new Date(2027, 1, 1);
    card.querySelector('.quota b').textContent = closed ? card.dataset.closed : Number.isInteger(count) && count > 0 && count <= 10 ? count + '/10' : '—';
    card.querySelector('.quota span').hidden = closed;
    contact.hidden = closed;
  }
  refresh();
  card.addEventListener('toggle', refresh);
  window.addEventListener('pageshow', refresh);
  card.querySelector('button').addEventListener('click', async function () {
    try {
      await navigator.clipboard.writeText(email);
      status.textContent = this.dataset.done;
    } catch {
      const range = document.createRange();
      range.selectNodeContents(card.querySelector('.address'));
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = this.dataset.manual;
    }
  });
  if (game) {
    const sync = () => {
      card.hidden = game.getClientRects().length > 0;
      if (card.hidden || hub.hidden) card.open = false;
    };
    const observer = new MutationObserver(sync);
    for (const el of [game,hub,document.body]) observer.observe(el,{attributes:true,attributeFilter:['hidden','class','style']});
    sync();
  }

  function avoidOverlap() {
    const box = card.getBoundingClientRect();
    card.toggleAttribute('data-hunt-away', box.bottom < 0 || box.top > innerHeight);
  }
  card.addEventListener('toggle', () => {
    if (card.open) {
      avoidOverlap();
      window.addEventListener('scroll', avoidOverlap, {passive:true});
      window.addEventListener('resize', avoidOverlap);
    } else {
      window.removeEventListener('scroll', avoidOverlap);
      window.removeEventListener('resize', avoidOverlap);
      card.removeAttribute('data-hunt-away');
    }
  });
})();
