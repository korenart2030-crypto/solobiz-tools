// Only attach to public content page routes and /__mang/*. Never proxy payment APIs or R2.
const scripts=new Set(['/assets/js/monetize.js','/play/shared/core.t5.js','/play/fortune/shared/fortune-gate.js',
  '/play/cat-cafe-defender/game.js','/assets/js/pet-snacks-engine.js','/assets/js/pet-assistant-card.js']);
export async function vipPage(req,env,sql,session,now) {
  const url=new URL(req.url);
  const denied=()=>new Response(null,{status:403,headers:{'Cache-Control':'no-store'}});
  const asset=url.pathname.startsWith('/__mang/');
  if (/^\/(?:r2|private|vip-books|workers\/promo|api)(?:\/|$)/i.test(url.pathname)) return denied();
  if (!['GET','HEAD'].includes(req.method)) return asset ? denied() : fetch(req);
  const page=/^\/(?:store|play|read|pet|shop|community|guides)(?:\/|$)|^\/(?:index\.html)?$/.test(url.pathname)
    && /(?:\/|\.html)$/.test(url.pathname) && !url.pathname.startsWith('/play/vip/');
  const active=session && (page||asset) && await sql('SELECT 1 FROM active_mang_sessions WHERE session=? AND valid_until>?',session,now).first();
  if (asset && !active) return denied();
  if (asset) {
    const res=await env.VIP_ASSETS.fetch(req);
    const out=new Response(res.body,res);
    out.headers.set('Cache-Control','private, no-store');
    return out;
  }
  if (!active) return fetch(req);
  const fresh=new Request(req);
  for(const name of ['If-None-Match','If-Modified-Since','Range']) fresh.headers.delete(name);
  const upstream=await fetch(fresh);
  if (!upstream.ok || !upstream.headers.get('content-type')?.includes('text/html')) return upstream;
  const out=new Response(upstream.body,upstream);
  out.headers.set('Cache-Control','private, no-store');
  out.headers.delete('ETag');
  out.headers.delete('Last-Modified');
  out.headers.set('Vary','Cookie');
  return new HTMLRewriter()
    .on('head',{element(el){
      el.prepend('<script src="/__mang/start.js"></script>',{html:true});
    }})
    .on('script[src],link[rel="preload"][as="script"]',{element(el){
      const attr=el.tagName==='script'?'src':'href';
      const src=el.getAttribute(attr);
      if (!src) return;
      let u;
      try {u=new URL(src,url);}catch{return;}
      if (u.origin===url.origin && scripts.has(u.pathname)) el.setAttribute(attr,'/__mang'+u.pathname);
      if (/(^|\.)(googlesyndication\.com|doubleclick\.net|adservice\.google\.com|googleadservices\.com|ads-partners\.coupang\.com|amazon-adsystem\.com)$/.test(u.hostname)) el.remove();
    }})
    .on('ins.adsbygoogle,.affbox,.affslot,[data-mz-ad],[data-mz-free-ad],.kp-adbox,.fc-partner,.ad-slot',{element(el){el.remove()}})
    .transform(out);
}
