"""Isolated 360px DOM timings. No live requests or real feed."""
from pathlib import Path
import json
from playwright.sync_api import sync_playwright
out=Path(__file__).parent
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome')
    page=b.new_page(viewport={'width':360,'height':800},service_workers='block')
    page.route('**/*',lambda r:r.fulfill(body='<html lang="ko"><body></body></html>',content_type='text/html') if r.request.resource_type=='document' else r.fulfill(body='',content_type='text/javascript'))
    page.goto('https://localhost/')
    page.evaluate("""()=>{
      localStorage.setItem('korenart_member_token_v1','mock');
      window.perf={get:0,post:0};
      window.fetch=async(url,opts)=>{
        const post=opts.method==='POST';
        perf[post?'post':'get']++;
        await new Promise(r=>setTimeout(r,300));
        perf[post?'confirmed':'read']=performance.now();
        return new Response(JSON.stringify({ok:true,enabled:true,feed_id:post?'b':'a',pack_units:10,
           granted:post,pending:false,ready:false,remaining:post?1:2,source:'attend7'}))
      };
      addEventListener('kp:snack-state', e=>{
        if(e.detail.remaining===2) perf.display=performance.now()-perf.read;
        if(e.detail.remaining===1 && !document.querySelector('#kp-snacks[open]') && document.querySelector('#kpsx-card'))
          perf.celebrate=performance.now()-perf.confirmed;
      });
    }""")
    for file in ['pet-snack-celebrate.js','pet-snacks.js']:
        page.add_script_tag(path='pet/shared/'+file)
    page.wait_for_function('perf.display!==undefined')
    page.evaluate('KPPetSnacks.open(10)')
    page.locator('[data-snack-action=feed]').click()
    page.wait_for_function('perf.celebrate!==undefined',timeout=3500)
    stats=page.evaluate('perf')
    assert stats['get']==stats['post']==1
    print(stats)
    (out/'latency.json').write_text(json.dumps(stats,indent=2))
    b.close()
