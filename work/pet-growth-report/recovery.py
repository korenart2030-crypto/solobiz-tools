"""Offline Chrome regression for the dock and an already-debited snack."""
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome')
    for mode in ['offline','recover','cap','busy','persistent','retry','network','same']:
        page=b.new_page(viewport={'width':360,'height':800},service_workers='block')
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.route('**/*',lambda r:r.fulfill(body='<html lang="ko"><body></body></html>',content_type='text/html') if r.request.resource_type=='document' else r.fulfill(body='',content_type='text/javascript'))
        page.goto('https://localhost/store/ko/')
        page.evaluate("""mode=>{
          localStorage.setItem('korenart_member_token_v1','mock');
          window.ops=[];window.offline=mode==='offline';
          let paid=false;
          window.fetch=async(url,opts={})=>{
            if(!String(url).includes('/pet/snacks'))return new Response('{}');
            const req=JSON.parse(opts.body||'{}');
            ops.push(req.action||'get');
            const reply=(o,status=200)=>new Response(JSON.stringify(o),{status});
            if(offline)return reply({},503);
            if(req.action){
              if(req.action!=='claim'||req.grant_id!=='pending37')throw Error();
              if(mode==='retry')return reply({ok:false,error:'retry'},409);
              if(mode==='network')throw new TypeError('offline');
              if(mode==='same')return reply({ok:true,enabled:true,pending:true,ready:true,grant_id:'pending37',remaining:37,pack_units:10});
              if(mode==='cap')return reply({error:'balance_cap'},409);
              if(mode==='busy')return reply({error:'rate_limit'},429);
              if(mode==='persistent'||ops.filter(v=>v==='claim').length===1)return reply({},503);
              paid=true;
            }
            const ready=!paid&&mode!=='offline';
            return reply({ok:true,enabled:true,feed_id:'next',pack_units:10,remaining:37,
               granted:paid,pending:ready,ready,grant_id:ready?'pending37':null});
          };
        }""",mode)
        for f in ['pet-snack-celebrate','pet-snacks','pet-house-floating']:
            page.add_script_tag(path='pet/shared/'+f+'.js')
        page.set_default_timeout(7500)
        wait=page.wait_for_function
        if mode=='offline':
            wait("KPPetSnacks.needsRefresh()")
            page.evaluate("offline=false")
        wait("KPPetSnacks.remaining()===37")
        badge=page.locator('#kphFloat .kphf-ticket')
        wait("document.querySelector('#kphFloat .kphf-ticket')?.textContent.includes('37')")
        if mode=='offline':
            page.evaluate("offline=true;KPPetSnacks.refresh()")
            wait("KPPetSnacks.needsRefresh()")
            assert '37' in badge.inner_text()
            assert page.evaluate("KPPetSnacks.remaining()") == 37
            page.evaluate("localStorage.setItem('korenart_member_token_v1','other')")
            assert page.evaluate("KPPetSnacks.remaining()") is None
        else:
            page.evaluate("KPPetSnacks.open(10)")
            retry=page.locator('[data-snack-action=check-reward]')
            retry.wait_for()
            text=page.locator('#kp-snacks').inner_text()
            assert '간식을 주고 있어요' not in text and '처리 상태를 확인' not in text
            assert dict(recover='503',persistent='503',cap='balance_cap',busy='429',retry='HTTP 409 / retry',network='NETWORK',same='PENDING')[mode] in text,text[:240]
            if mode=='recover':
                retry.click()
                page.wait_for_selector('#kpsx-card')
                assert not page.locator('#kp-snacks[open]').count()
            else:
                page.evaluate('KPPetSnacks.refresh()')
                page.wait_for_timeout(3500 if mode=='persistent' else 100)
                assert retry.is_visible()
                assert not page.locator('[data-snack-action=feed]').count()
            assert '37' in badge.inner_text()
        ops=page.evaluate("ops")
        print(mode,ops,errors,flush=True)
        assert not errors and 'feed' not in ops
        assert ops.count('claim')==dict(offline=0,recover=2,cap=1,busy=1,persistent=1,retry=1,network=1,same=1)[mode]
        page.close()
    b.close()
