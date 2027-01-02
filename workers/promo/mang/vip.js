(() => {
  if (window.mangVipLoaded) return;
  window.mangVipLoaded=true;
  const labels={issue_failed:'발급 실패',send_failed:'발송 실패',unknown:'결과 미확인 · 발송 이력 확인 필요',
    revoke_failed:'회수 실패 · 즉시 재시도 필요',revoked:'회수 완료',manual:'직접 안내 가능',
    sent:'발신 완료',accepted:'발송 접수',queued:'발송 대기',dispatching:'전송 중'};
  function update() {
    document.querySelectorAll('[data-edit][data-vip-job="1"]:not([data-vip])').forEach(el=>{
      const id=el.dataset.edit;
      if (!/^[a-zA-Z0-9_-]{1,128}$/.test(id)) return;
      el.dataset.vip='1';
      const box=document.createElement('details');
      const summary=document.createElement('summary');
      summary.textContent='VIP 발급 상태';
      box.append(summary);
      const content=document.createElement('div');
      box.append(content);
      el.after(box);
      async function load(retry) {
        content.textContent='확인 중…';
        try {
          const res=await fetch('/__korenart_bridge/vip/'+id,{cache:'no-store',method:retry?'POST':'GET',headers:{'X-VIP-Retry':'1'}});
          if (!res.ok) {content.textContent=res.status===404?'발급 내역 없음':'상태 확인 실패';return;}
          const data=await res.json();
          if (!box.open) return;
          content.textContent=(labels[data.state]||'확인 필요')+(data.id?' · '+data.id:'');
          const button=(label,fn)=>{
            const b=document.createElement('button');
            b.type='button'; b.className='btn secondary'; b.textContent=label;
            b.onclick=fn;content.append(b);
          };
          if (data.state.endsWith('_failed')) button(data.state==='send_failed'?'재발송':'재시도',()=>load(true));
          if (data.text) {
            button('문구 복사',async e=>{
              const target=e.currentTarget;
              try {await navigator.clipboard.writeText(data.text);target.textContent='복사 완료';}
              catch {content.append(document.createTextNode(data.text));}
            });
            if (/^01[016789]\d{7,8}$/.test(data.phone)) button('SMS',()=>{location.href='sms:'+data.phone+'?body='+encodeURIComponent(data.text);});
          }
        } catch {content.textContent='상태 확인 실패';}
      }
      box.ontoggle=()=>{if(box.open)load(false);else content.replaceChildren();};
    });
  }
  new MutationObserver(update).observe(document.documentElement,{childList:true,subtree:true});
  update();
})();
