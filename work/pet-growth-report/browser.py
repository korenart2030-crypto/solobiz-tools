"""Run from repository root. All browser requests are fulfilled locally."""
import json, mimetypes, os
from pathlib import Path
from urllib.parse import urlsplit,unquote
from playwright.sync_api import sync_playwright
out=Path(__file__).parent
root=Path.cwd()
results=[]
def run(browser,lang,width,store=False,legacy=False,mode="normal"):
    print(lang,width,store,legacy,flush=True)
    page=browser.new_page(viewport={'width':width,'height':800},service_workers='block')
    page.set_default_timeout(5500)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda m: errors.append(m.text[:150]) if m.type=='error' else None)
    pet='kitten' if width==360 else 'puppy'
    state=dict(ok=True,enabled=True,feed_id='sample',remaining=2,pending=False,ready=False,pack_units=10,
        growth=dict(level=1,xp=20,xp_next=40,stamina=55,daily_tip='daily'))
    if legacy: state.pop('growth')
    feeds=[]
    reads=[]
    def handle(r):
        url=urlsplit(r.request.url)
        if url.path=='/api/pet/snacks':
            if r.request.method=='GET':reads.append(1)
            if r.request.method=='POST':
                feeds.append(r.request.post_data_json)
                if legacy:
                    if feeds[-1]['action']=='feed':
                        state.update(remaining=1,ready=True,grant_id='fixture')
                        return r.fulfill(json=state)
                    assert feeds[-1]['action']=='claim'
                    state.update(ready=False,pet_full_until='2030-01-01T00:00:00Z')
                    return r.fulfill(json=dict(**state,granted=True,source='attend7',balance_man=100,free_credits=0))
                state.update(remaining=1,feed_id='next',pet_full_until='2030-01-01T00:00:00Z',growth=dict(level=2,xp=0,xp_next=80,stamina=80,daily_tip='daily'))
                if mode=='state-only':
                    return r.fulfill(json=state)
                if mode=='lost-response':
                    state['growth']['fed_count']=2
                    return r.fulfill(status=200,body='invalid JSON',content_type='application/json')
                if mode=='receipt-only':
                    return r.fulfill(json=dict(ok=True,granted=True))
                return r.fulfill(json=dict(**state,granted=True,leveled_up=True,new_level=2,source='attend7',balance_man=100,free_credits=0))
            return r.fulfill(json=state)
        if url.path=='/api/code/collection':return r.fulfill(json=dict(authed=True,collected=4,total=14))
        path=(root/unquote(url.path.lstrip('/'))).resolve()
        if path.is_dir():path=path/'index.html'
        if url.hostname=='korenart.kr' and path.is_relative_to(root) and path.is_file():
            return r.fulfill(path=path)
        return r.fulfill(json={}) if r.request.resource_type in ['fetch','xhr'] else r.fulfill(status=200,body='',content_type='text/javascript')
    page.route('**/*',handle)
    page.add_init_script("""localStorage.setItem('korenart_member_token_v1','mock-only-test-member');
    localStorage.setItem('kn_vault_items_v1_%s',JSON.stringify([{kind:'game',slug:'chess',lang:'%s',title:'%s'}]));
    localStorage.setItem('knplay_last_game_v1%s',JSON.stringify({id:'sudoku'}));"""%(lang,lang,{'ko':'♟ 체스','en':'Chess','ja':'チェス','zh':'西洋棋','de':'Schach','fr':'Échecs','es':'Ajedrez'}[lang],'' if lang=='ko' else '_'+lang))
    def shot(name):
        if lang=='ko' and width==360 and not store:page.screenshot(path=out/(name+'.png'))
    def overflow():
        return page.evaluate("Math.max(0,document.documentElement.scrollWidth-innerWidth)")
    try:
        page.goto('https://korenart.kr/'+('store' if store else 'pet')+'/'+lang+'/?kp_internal=1',wait_until='domcontentloaded')
        page.wait_for_function('!!window.korenPetCore')
        page.evaluate("k=>korenPetCore.adopt(k,'Bori')",pet)
        page.reload(wait_until='domcontentloaded')
        page.wait_for_function('window.KPPetSnacks?.remaining()===2')
        baseline=len(reads)
        page.wait_for_timeout(420)
        if page.locator('#welcomeCloseX').is_visible():page.locator('#welcomeCloseX').click()
        if store:
            page.locator('#kphFloat .kphf-ticket').click()
        else:page.locator('.pg-room button').click()
        give=page.locator('#kp-snacks [data-snack-action=feed]')
        give.wait_for()
        page.wait_for_timeout(350)
        shot('01-before')
        sizes=[overflow()]
        if not legacy:assert 'Lv.1' in page.locator('#kp-snacks .pg-stats').inner_text()
        assert len(reads)==baseline, (baseline,len(reads))
        if mode!='normal':
            page.evaluate('''() => {
                const first=document.querySelector('[data-snack-action=feed]');
                window.KPPetSnacks.refresh();
                first.click();
                for(let i=0;i<6;i++)document.querySelector('[data-snack-action=feed]')?.click();
            }''')
        else:give.click()
        card=page.locator('#kpsx-card')
        card.wait_for()
        page.wait_for_timeout(700)
        shot('02-level')
        sizes.append(overflow())
        if legacy:
            assert len(feeds)==2 and not page.locator('#kp-snacks[open]').count()
            assert '개근' not in card.inner_text() and '고마워요' in card.inner_text()
            assert 'XP' not in card.inner_text() and not errors
            results.append(dict(lang=lang,width=width,legacy=True,errors=errors,feedThenClaim=True))
            return
        assert page.locator('.pg-level').inner_text()=='Lv.2'
        assert page.locator('#kphFloat .kphf-ticket').get_attribute('data-snack-n')=='1'
        assert len(feeds)==1 and feeds[0]['action']=='feed'
        assert not page.locator('#kp-snacks[open]').count()
        assert 'Lv.2' in card.inner_text() and '개근' not in card.inner_text() and '+20 XP' in card.inner_text()
        assert card.locator('img').evaluate('img=>img.naturalWidth>0')
        assert page.evaluate('!!korenPetCore.load().petFullUntil')
        card.locator('.kpsx-close').click()
        if not store:
            page.locator('.pg-assist a[href*="chess"]').wait_for()
            state['growth'].update(level=5,xp_next=200)
            page.evaluate('KPPetSnacks.refresh()')
            page.locator('.pg-assist').get_by_text('4/14').wait_for()
            page.locator('.pg-room').evaluate("el=>el.scrollIntoView({block:'start'})")
            page.evaluate('scrollBy(0,-128)')
            page.wait_for_timeout(450)
            shot('03-assistant')
            sizes.append(overflow())
        assert not errors and not max(sizes),(errors[:3],sizes)
        results.append(dict(lang=lang,width=width,mode=mode,store=store,extraOpenGets=0,overflow=max(sizes),errors=errors,feedCalls=len(feeds)))
    except Exception:
        page.screenshot(path=out.parent.parent.parent/'debug-pet.png')
        print(lang,width,store,errors[:4],page.locator('body').inner_text()[:140])
        raise
    finally:page.close()
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--disable-background-networking'])
    for mode in ['state-only','lost-response','receipt-only']:run(b,'ko',360,True,False,mode)
    for l in os.getenv('LANGS','ko en ja zh de fr es').split():
        for w in [360,1280]:
            run(b,l,w)
            if l=='ko':run(b,l,w,True)
    for w in [360,1280]:run(b,'ko',w,True,True)
    b.close()
(out/'browser.json').write_text(json.dumps(results,indent=2))
print('PASS',len(results))
