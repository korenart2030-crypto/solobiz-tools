"""Test a warm badge against a stalled response without real network access."""
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(channel="chrome")
    page=b.new_page(viewport={"width":360,"height":800},service_workers="block")
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.route("**/*",lambda r:r.fulfill(content_type="text/html",body="<html lang='ko'><body></body></html>") if r.request.resource_type=="document" else r.fulfill(content_type="text/javascript",body=""))
    def load(lang,account):
        page.goto('https://localhost/store/'+lang+'/')
        page.evaluate("""([lang,user])=>{
            document.documentElement.lang=lang;
            localStorage.setItem('korenart_member_token_v1',user);
            window.fetch=()=>new Promise(r=>window.answer=n=>r(new Response(JSON.stringify({
              ok:true,enabled:true,remaining:n,feed_id:'feed',pending:false,ready:false,pack_units:10
            }))));
            window.started=performance.now()
        }""",[lang,account])
        for f in ['pet-house-floating','pet-snacks']:
            page.add_script_tag(path='pet/shared/'+f+'.js')
    def count(n):
        page.wait_for_function("n=>document.querySelector('.kphf-ticket')?.dataset.snackN===String(n)",arg=n,timeout=2000)
    load('ko','mock-A')
    page.evaluate('answer(37)')
    count(37)
    page.wait_for_function("localStorage.kp_snack_count_v1_ko")
    assert 'mock-A' not in page.evaluate('localStorage.kp_snack_count_v1_ko')
    load('ko','mock-A')
    count(37)
    print("warm badge ms",page.evaluate("performance.now()-started"))
    assert page.evaluate("KPPetSnacks.remaining()===null")
    page.evaluate("answer(0)")
    count(0)
    load('ko','mock-A')
    count(0)
    for lang,user in [('ko','mock-B'),('en','mock-A')]:
        load(lang,user)
        page.wait_for_timeout(250)
        count('')
    assert not errors,errors
    print('PASS cached 37 before API, live zero, cached zero, separate accounts and languages')
    b.close()
