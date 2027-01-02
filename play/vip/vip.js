(async () => {
  const byId = id => document.getElementById(id);
  const query = new URLSearchParams(location.search);
  const fragment = new URLSearchParams(location.hash.slice(1));
  const code = query.get('c') ?? fragment.get('c');
  const token = fragment.get('verify');
  history.replaceState(null, '', location.pathname);
  if (/^[0-9]{6}$/.test(code)) byId('code').value = code;
  const button = byId('join').querySelector('button');
  const note = byId('note');
  async function run(data) {
    button.disabled = true;
    note.textContent = data ? '확인하고 있어요…' : '';
    try {
      const res = await fetch('/api/promo/' + (data ? 'redeem' : 'status'), {
        cache: 'no-store', redirect: 'error',
        ...(data && {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(data)})
      });
      if (res.status === 429) {
        note.textContent = '잠시 후 다시 시도해 주세요. ' + (res.headers.get('Retry-After') || 60) + '초 뒤에 다시 입력하실 수 있어요.';
        return;
      }
      if (!res.ok) throw Error();
      const result = await res.json();
      if (result.vip_tier === 'mang_lifetime') {
        byId('start').hidden = true;
        byId('done').hidden = false;
        byId('books').textContent = '이번 달 무료 PDF 남은 권수 ' + result.remaining + '/2권';
        note.textContent = '';
      } else if (data) {
        note.textContent = '입력하신 이메일에서 확인 링크를 눌러 주세요. 메일이 오지 않으면 이메일과 코드가 맞는지 확인해 주세요.';
      }
    } catch {
      if (data) note.textContent = '등록을 확인하지 못했어요. 이메일과 전용 코드를 확인한 뒤 다시 시도해 주세요.';
    } finally { button.disabled = false; }
  }
  byId('join').onsubmit = event => {
    event.preventDefault();
    if (!button.disabled) run({email:byId('email').value.trim(), code:byId('code').value});
  };
  if (token || !code) await run(token ? {token} : null);
  else button.disabled = false;
})();
