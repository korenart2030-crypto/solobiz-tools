// Served only after a server-side session check. Paid account records are never overwritten.
(() => {
  const state = window.KPMangVIP = {active:true,snacks:0};
  const doc = document.documentElement;
  const style = document.createElement('style');
  style.textContent='ins.adsbygoogle,.affbox,.affslot,.mz-adslot,.kp-adbox,.fc-partner,.ad-slot,[data-mz-ad],.kp-inline,.mz-ad,.mz-pickle,.mz-mid-slot,.kp-spot-wrap,.adfree,.sf-adfree,[data-affiliate],iframe[src*="doubleclick.net"],a[href*="link.coupang.com"],a[href*="amzn.to"]{display:none!important}';
  document.head.append(style);
  doc.classList.add('kn-adfree','mz-adfree');
  window.KP_AD_FREE=true;
  // The site's own casual games have two callback shapes and a Promise API.
  // Skip ad requests entirely. No ad network callback, paid entitlement or wallet write.
  document.addEventListener('DOMContentLoaded',()=>{
    const games={'bento-box':'BENTO','blossom-tiles':'BLOSSOM','boba-pop':'BOBA','bolt-pop':'BOLTPOP',
      'cozy-brew-sort':'BREW','cookie-pop':'COOKIE','dice-glow':'DICE','dumpling-steamer':'DUMPLING',
      'flow-glow':'FLOW','honey-stack':'HONEY','jelly-blocks':'JELLYBLOCKS','match-pair':'MATCH',
      'mochi-slice':'MOCHI','cozy-lot-escape':'PARKING','pocket-golf':'POCKET','stack-cafe':'STACK','neon-brick-pop':'BRICK'};
    const name=games[location.pathname.split('/')[2]];
    if(!name)return;
    const key=name+'_AD_ADAPTER';
    const adapter=window[key]||{};
    adapter.showRewarded=(option,callback)=>{
      if (typeof callback==='function') return queueMicrotask(()=>callback('rewarded'));
      if (typeof option?.onSuccess==='function') return queueMicrotask(()=>option.onSuccess());
      return Promise.resolve({rewarded:true});
    };
    adapter.showMidgame=adapter.showInterstitial=option=>{
      if(typeof option?.onDone==='function')return queueMicrotask(()=>option.onDone());
      return Promise.resolve(true);
    };
    window[key]=adapter;
    style.textContent+='.ad-pill,[data-i18n="adPill"]{display:none!important}';
  },{once:true});
  const opts={credentials:'same-origin',cache:'no-store',redirect:'error'};
  function changed(){ document.dispatchEvent(new CustomEvent('mang:balance')); }
  async function snack(action) {
    const res=await fetch('/api/promo/snacks',{...opts,method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action})});
    if(!res.ok) return false;
    const data=await res.json();
    state.snacks=data.snacks;
    changed();
    if (data.added===3) {
      const celebrate=()=>{
        const note=document.createElement('div');
        note.textContent='🎉  🐾  +3  ❤️';
        note.setAttribute('role','status');
        note.style.cssText='position:fixed;inset:auto 12px 16px auto;pointer-events:none;background:#143a32;color:white;padding:12px 20px;border-radius:32px;font-size:22px;z-index:99999';
        document.body.append(note);
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
          note.animate([{transform:'translateY(16px)',opacity:0},{transform:'translateY(0)',opacity:1}],{duration:300});
        setTimeout(()=>note.remove(),3500);
      };
      if(document.body) celebrate();else addEventListener('DOMContentLoaded',celebrate,{once:true});
    }
    return true;
  }
  let feeding=false;
  state.feed=async()=>{
    if(feeding || !state.active || !state.snacks)return false;
    feeding=true;
    try{return await snack('feed');}catch{return false;}finally{feeding=false;}
  };
  let refreshing=false, lastRefresh=-Infinity;
  async function refresh(){
    if (document.hidden || refreshing || performance.now()-lastRefresh<10000) return;
    refreshing=true;
    lastRefresh=performance.now();
    try {
      const res=await fetch('/api/promo/status',opts);
      if (!res.ok) return;
      const info=await res.json();
      if (info.vip_tier!=='mang_lifetime' && info.vip_tier!=='creator_60d') {
        state.active=false;
        location.reload();
        return;
      }
      await snack('daily');
    }catch{ /* No bonus is issued offline. */ }
    finally { refreshing=false; }
  }
  refresh();
  addEventListener('pageshow',e=>{if(e.persisted)refresh();});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
  setInterval(refresh,30*60*1000);
})();
