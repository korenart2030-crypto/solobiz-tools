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
  const opts = {credentials:'same-origin',cache:'no-store',redirect:'error'};
  const download = byId('download');
  const book = byId('book');
  async function loadCatalog() {
    const res = await fetch('/api/promo/catalog',opts);
    if (!res.ok) throw Error();
    const {books} = await res.json();
    if (!books?.length) {
      note.textContent = '지금은 소장할 수 있는 PDF가 없습니다.';
      return;
    }
    book.replaceChildren(...books.map(item=>new Option(item.title,item.book_id)));
    byId('library').hidden=false;
  }
  download.onclick=async()=>{
    if (download.disabled || !book.value) return;
    const id=book.value;
    download.disabled=true;
    note.textContent='전용 소장본을 준비하고 있어요…';
    try {
      const res=await fetch('/api/promo/pdf-download',{...opts,method:'POST',
        headers:{'Content-Type':'application/json'},body:JSON.stringify({book_id:id})});
      if (!res.ok) {
        const {code}=await res.json();
        if (res.status===413 && code==='VIP_PDF_TOO_LARGE') {
          note.textContent='이 책은 PDF 용량이 15MB를 넘어 무료로 내려받을 수 없어요. 이번 달 무료 소장 권수는 줄지 않았어요. 다른 책을 선택해 주세요.';
          return;
        }
        if (code==='VIP_PDF_LIMIT') {
          byId('books').textContent='이번 달 무료 PDF 남은 권수 0/2권';
          note.textContent='이번 달에는 이미 받은 책만 다시 받을 수 있어요. 다른 책은 단권 구매로 소장해 주세요.';
          return;
        }
        if (code==='VIP_REQUIRED') {location.reload();return;}
        if (res.status===429) {note.textContent='다운로드 횟수 제한에 도달했어요. 잠시 후 다시 시도해 주세요.';return;}
        throw Error();
      }
      if (!res.headers.get('Content-Type')?.startsWith('application/pdf')) throw Error();
      const link=document.createElement('a');
      link.href=URL.createObjectURL(await res.blob());
      link.download=id+'.pdf';
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(()=>URL.revokeObjectURL(link.href),60000);
      note.textContent='전용 소장본을 내려받았습니다.';
      const latest=await fetch('/api/promo/status',opts).then(r=>r.json()).catch(()=>null);
      if (latest?.vip_tier==='mang_lifetime') byId('books').textContent='이번 달 무료 PDF 남은 권수 '+latest.remaining+'/2권';
    } catch {
      note.textContent='PDF를 받을 수 없어요. 잠시 후 다시 시도해 주세요.';
    } finally {download.disabled=false;}
  };
  async function run(data) {
    button.disabled = true;
    note.textContent = data ? '확인하고 있어요…' : '';
    try {
      const res = await fetch('/api/promo/' + (data ? 'redeem' : 'status'), {
        cache: 'no-store', credentials:'same-origin', redirect: 'error',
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
        fetch('/api/promo/snacks',{...opts,method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'daily'})})
          .then(r=>r.json()).then(info=>{
            if(!Number.isInteger(info.snacks))return;
            const feed=byId('feed');
            feed.hidden=false;
            feed.textContent=(info.added===3?'🎉 오늘 간식 +3개 · ':'')+'반려친구 간식 주기 ('+info.snacks+'개)';
          }).catch(()=>{});
        loadCatalog().catch(()=>{note.textContent='전자책 목록을 불러오지 못했어요. 새로고침해 주세요.';});
      } else if (result.vip_tier === 'creator_60d') {
        // 크리에이터 60일 무료 구독: 광고 0 · 웹 전권 · 간식 +3개 / PDF 소장·AI 상담은 제외.
        byId('start').hidden = true;
        byId('done').hidden = false;
        const done = byId('done');
        const head = done.querySelector('h1');
        if (head) head.textContent = '크리에이터 60일 무료 구독을 이용 중이에요.';
        const lead = done.querySelector('p');
        if (lead) lead.textContent = '책·게임·사주·생활정보를 광고 없이 편안하게 즐기실 수 있어요. (AI 정밀 상담과 전자책 PDF 일괄 다운로드는 제외됩니다.)';
        byId('books').textContent = '남은 기간 ' + result.days_left + '일';
        note.textContent = '';
        fetch('/api/promo/snacks',{...opts,method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'daily'})})
          .then(r=>r.json()).then(info=>{
            if(!Number.isInteger(info.snacks))return;
            const feed=byId('feed');
            feed.hidden=false;
            feed.textContent=(info.added===3?'🎉 오늘 간식 +3개 · ':'')+'반려친구 간식 주기 ('+info.snacks+'개)';
          }).catch(()=>{});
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
