import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {randomBytes} from 'node:crypto';
import worker,{handle} from './index.js';
import {RULE22,LANGS} from './creator.js';

const DAY=86400, T0=1800000000, D30=30*DAY, D60=60*DAY;

function fixture(){
  const db=new DatabaseSync(':memory:');
  for(const f of ['schema.sql','benefits.sql','creator.sql']) db.exec(readFileSync(new URL(f,import.meta.url),'utf8'));
  const mail=[];
  const env={
    PROMO_ISSUE_SECRET:randomBytes(32).toString('hex'),
    DB:{
      prepare(q){
        const make=(...args)=>({
          q,args,
          first(key){const row=db.prepare(q).get(...args);return key?row?.[key]:row},
          all(){return {results:db.prepare(q).all(...args)}},
          run(){return db.prepare(q).run(...args)}
        });
        return {bind:make};
      },
      batch(stmts){
        db.exec('BEGIN IMMEDIATE');
        try{
          const out=stmts.map(s=>db.prepare(s.q).run(...s.args));
          db.exec('COMMIT');
          return out;
        }catch(e){db.exec('ROLLBACK');throw e;}
      }
    },
    VIP_MAIL:{send(m){mail.push(m)}}
  };
  function req(method,path,body,headers={}){
    const h={'CF-Connecting-IP':'198.51.100.10',...headers};
    if(body!==undefined){
      h['Content-Type']=h['Content-Type']||'application/json';
      h['Origin']=h['Origin']||'https://korenart.kr';
    }
    return new Request('https://korenart.kr'+path,{method,headers:h,body:body===undefined?undefined:JSON.stringify(body)});
  }
  const call=(method,path,body,time=T0,headers={})=>handle(req(method,path,body,headers),env,time);
  const admin=(body,secret=env.PROMO_ISSUE_SECRET,time=T0)=>handle(
    new Request('https://korenart.kr/api/admin/creator-campaign',{method:'POST',
      headers:{'Content-Type':'application/json','Authorization':'Bearer '+secret},body:JSON.stringify(body)}),env,time);
  const camp=(over={})=>({slug:'matoma',
    name:{ko:'마토마',en:'Matoma',ja:'まとま',zh:'馬托馬',de:'Matoma',fr:'Matoma',es:'Matoma'},
    youtube_url:'https://www.youtube.com/@matoma',subscribers:3,lang:'ko',...over});
  const info=(slug='matoma',time=T0)=>call('GET','/api/gift/info?slug='+slug,undefined,time);
  const claim=(body,time=T0)=>call('POST','/api/gift/claim',body,time);
  const token=()=>mail.at(-1).text.match(/[?&]verify=([a-f0-9]{64})/)[1];
  const ck=(email,slug='matoma',lang='ko')=>claim({slug,email,lang});
  return {db,mail,env,req,call,admin,camp,info,claim,token,ck};
}
const EMAIL='viewer1@example.org';
const BANNED=['카드 등록 0','카드 정보를 받','카드 없이','가입 없이','no sign-up','no signup','no card',
  '登録不要','カード登録不要','카드不要','免註冊','免綁卡','sans inscription','sans carte',
  'ohne Anmeldung','ohne Karte','sin registro','sin tarjeta','$0 card','$0 card required',
  '0 € Karte','0 € de carte','0 € de tarjeta','信用卡註冊'];

test('admin: secret required (timingSafeEqual), validates all fields, idempotent upsert',async()=>{
  const {admin,camp,env,db}=fixture();
  assert.equal((await admin(camp(),'wrong-secret-wrong-secret-wrong-secret')).status,401);
  const noauth=await handle(new Request('https://korenart.kr/api/admin/creator-campaign',{
    method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(camp())}),env);
  assert.equal(noauth.status,401);
  assert.equal((await handle(new Request('https://korenart.kr/api/admin/creator-campaign',{method:'GET'}),env)).status,405);
  const created=await admin(camp());
  assert.equal(created.status,201);
  const body=await created.json();
  assert.equal(body.created,true);
  assert.equal(body.campaign_type,'creator_60d');
  assert.equal(body.max_claims,3);
  assert.equal(body.claimed_count,0);
  assert.equal(body.first_click_at,null);
  assert.equal(body.info_url,'https://gameok.net/gift?c=matoma');
  assert.equal(db.prepare("SELECT plan_type FROM promo_campaigns WHERE id='matoma'").get().plan_type,'creator_60d');
  // 같은 slug 재전송 → 추가 생성 없이 갱신
  const updated=await admin(camp({subscribers:5,name:{ko:'마토마 새이름'}}));
  assert.equal(updated.status,200);
  const u=await updated.json();
  assert.equal(u.created,false);
  assert.equal(u.max_claims,5);
  assert.equal(db.prepare("SELECT count(*) n FROM promo_campaigns WHERE id='matoma'").get().n,1);

  for(const [bad,code] of [
    [camp({slug:'mang'}),'GIFT_SLUG_RESERVED'],
    [camp({slug:'../evil'}),'GIFT_SLUG_INVALID'],
    [camp({slug:'UPPER'}),'GIFT_SLUG_INVALID'],
    [camp({name:{ko:'<script>alert(1)</script>'}}),'GIFT_NAME_INVALID'],
    [camp({name:{xx:'bad lang'}}),'GIFT_NAME_INVALID'],
    [camp({name:{ko:'가'.repeat(61)}}),'GIFT_NAME_INVALID'],
    [camp({youtube_url:'javascript:alert(1)'}),'GIFT_YOUTUBE_INVALID'],
    [camp({youtube_url:'http://www.youtube.com/@matoma'}),'GIFT_YOUTUBE_INVALID'],
    [camp({youtube_url:'https://evil.example/@matoma'}),'GIFT_YOUTUBE_INVALID'],
    [camp({subscribers:-1}),'GIFT_SUBSCRIBERS_INVALID'],
    [camp({subscribers:1.5}),'GIFT_SUBSCRIBERS_INVALID'],
    [camp({max_claims:99}),'GIFT_MAX_CLAIMS_MUST_EQUAL_SUBSCRIBERS'],
    [camp({trial_days:30}),'GIFT_TRIAL_DAYS_FIXED_60'],
    [camp({register_window_days:14}),'GIFT_WINDOW_DAYS_FIXED_30'],
    [camp({lang:'pt'}),'GIFT_LANG_INVALID'],
    [camp({active:'yes'}),'GIFT_ACTIVE_INVALID']
  ]){
    const r=await admin(bad);
    assert.ok(r.status===400||r.status===409,bad.slug+' '+r.status);
    assert.equal((await r.json()).code,code);
  }
  // mang 행은 절대 덮어쓰지 않는다
  assert.equal(db.prepare("SELECT plan_type FROM promo_campaigns WHERE id='mang'").get().plan_type,'mang_lifetime');
});

test('info: channel name, back URL, ratio-only slots, D-day and first-click recorded once',async()=>{
  const {admin,camp,info,db,call}=fixture();
  await admin(camp());
  assert.equal(db.prepare("SELECT first_click_at FROM creator_campaigns WHERE campaign_id='matoma'").get().first_click_at,null);
  const r=await info('matoma',T0);
  assert.equal(r.status,200);
  assert.equal(r.headers.get('content-type'),'application/json');
  assert.equal(r.headers.get('cache-control'),'private, no-store');
  const d=await r.json();
  assert.equal(d.ok,true);
  assert.equal(d.state,'open');
  assert.equal(d.name.ko,'마토마');
  assert.equal(d.youtube_url,'https://www.youtube.com/@matoma');
  assert.equal(d.first_click_at,T0);
  assert.equal(d.register_deadline,T0+D30);
  assert.equal(d.days_left,30);
  assert.equal(d.remaining_pct,100);
  assert.equal(d.trial_days,60);
  assert.equal(d.register_window_days,30);
  assert.equal(d.max_claims,undefined); // 잔여 정수·구독자 수는 공개하지 않는다
  assert.equal(d.remaining,undefined);
  assert.deepEqual(d.rule22,RULE22);
  for(const l of LANGS) assert.equal(d.rule22[l],RULE22[l]);
  assert.equal(db.prepare("SELECT first_click_at FROM creator_campaigns WHERE campaign_id='matoma'").get().first_click_at,T0);
  // 새로고침을 아무리 해도 첫 클릭 시각은 고정
  const later=await (await info('matoma',T0+5*DAY)).json();
  assert.equal(later.first_click_at,T0);
  assert.equal(later.days_left,25);
  assert.equal(later.register_deadline,T0+D30);
  // 존재하지 않거나 mang 인 slug 는 404
  assert.equal((await info('nope')).status,404);
  assert.equal((await (await info('mang')).json()).code,'GIFT_NOT_FOUND');
  assert.equal((await call('POST','/api/gift/info?slug=matoma',{})).status,405);
  // 비활성 캠페인: disabled · 첫 클릭 0
  await admin(camp({slug:'offch',active:false}));
  const off=await (await info('offch',T0)).json();
  assert.equal(off.state,'disabled');
  assert.equal(off.name.ko,'마토마');
  assert.equal(db.prepare("SELECT first_click_at FROM creator_campaigns WHERE campaign_id='offch'").get().first_click_at,null);
});

test('claim: double opt-in mail, token grant, 60-day expiry, cookie and status',async()=>{
  const {admin,camp,info,claim,token,mail,db,call}=fixture();
  await admin(camp({subscribers:2}));
  await info('matoma',T0);
  const pendingRes=await claim({slug:'matoma',email:EMAIL,lang:'ko'},T0+60);
  assert.equal(pendingRes.status,202);
  assert.deepEqual(await pendingRes.json(),{ok:true,pending:true,expires_in:900});
  assert.equal(mail.length,1);
  assert.equal(mail[0].to[0],EMAIL);
  assert.match(mail[0].text,/https:\/\/korenart\.kr\/play\/gift\/\?c=matoma&verify=[a-f0-9]{64}/);
  assert.ok(mail[0].text.includes(RULE22.ko));
  assert.ok(mail[0].text.includes('자동결제 0원'));
  for(const w of BANNED) assert.ok(!mail[0].text.includes(w),'banned in mail: '+w);
  assert.equal(db.prepare('SELECT count(*) n FROM promo_claims').get().n,0);
  assert.equal(db.prepare('SELECT count(*) n FROM creator_grants').get().n,0);
  assert.equal(db.prepare('SELECT count(*) n FROM creator_checks WHERE session IS NULL').get().n,1);
  const t=token();
  const granted=await claim({token:t},T0+90);
  assert.equal(granted.status,200);
  const g=await granted.json();
  assert.equal(g.ok,true);
  assert.equal(g.granted,true);
  assert.equal(g.vip_tier,'creator_60d');
  assert.equal(g.expires_at,T0+90+D60);
  assert.equal(g.days_left,60);
  const cookie=String(granted.headers.get('set-cookie'));
  assert.match(cookie,/^__Host-mang_vip=[a-f0-9]{64}; Path=\/; Max-Age=5184000; HttpOnly; Secure; SameSite=Lax/);
  const sid=cookie.split(';')[0];
  const claimRow=db.prepare("SELECT code FROM promo_claims WHERE campaign_id='matoma'").get();
  assert.equal(claimRow.code,null);
  assert.equal(db.prepare("SELECT claimed_count FROM creator_campaigns WHERE campaign_id='matoma'").get().claimed_count,1);
  // 재사용 토큰 차단
  assert.equal((await claim({token:t},T0+100)).status,400);
  // 상태: creator_60d, PDF 잔여 0
  const st=await (await call('GET','/api/promo/status',undefined,T0+120,{cookie:sid})).json();
  assert.deepEqual(st,{vip_tier:'creator_60d',remaining:0,expires_at:T0+90+D60,days_left:60});
  // 같은 이메일 재등록 → 409, 메일 추가 0
  const dup=await claim({slug:'matoma',email:EMAIL},T0+130);
  assert.equal(dup.status,409);
  assert.equal((await dup.json()).code,'GIFT_ALREADY_CLAIMED');
  assert.equal(mail.length,1);
  // 대소문자·공백 이메일도 같은 계정으로 정규화
  const dup2=await claim({slug:'matoma',email:'  VIEWER1@Example.ORG '},T0+140);
  assert.equal(dup2.status,409);
  assert.equal((await dup2.json()).code,'GIFT_ALREADY_CLAIMED');
});

test('quota: total_limit = subscribers, concurrent claims never overshoot',async()=>{
  const {admin,camp,info,claim,token,mail,db}=fixture();
  await admin(camp({subscribers:2}));
  await info('matoma',T0);
  for(const e of ['a@example.org','b@example.org','c@example.org']) await claim({slug:'matoma',email:e},T0+10);
  assert.equal(mail.length,3);
  const tokens=mail.map(m=>m.text.match(/[?&]verify=([a-f0-9]{64})/)[1]);
  const results=await Promise.all(tokens.map(t=>claim({token:t},T0+60)));
  const statuses=results.map(r=>r.status).sort();
  assert.deepEqual(statuses,[200,200,409]);
  const failed=await Promise.all([0,1,2].map(async i=>({i,r:results[i]})));
  const loser=failed.find(x=>x.r.status===409);
  assert.equal((await loser.r.json()).code,'GIFT_FULL');
  assert.equal(db.prepare("SELECT claimed_count FROM creator_campaigns WHERE campaign_id='matoma'").get().claimed_count,2);
  assert.equal(db.prepare("SELECT count(*) n FROM promo_claims WHERE campaign_id='matoma'").get().n,2);
  assert.equal(db.prepare("SELECT count(*) n FROM creator_grants WHERE campaign_id='matoma'").get().n,2);
  // 소진 후 info: full · 남은 비율 0
  const d=await (await info('matoma',T0+100)).json();
  assert.equal(d.state,'full');
  assert.equal(d.remaining_pct,0);
  // 한도 밖 이메일 신청은 409 GIFT_FULL + 메일 미발송
  const before=mail.length;
  const r=await claim({slug:'matoma',email:'d@example.org'},T0+100);
  assert.equal(r.status,409);
  assert.equal((await r.json()).code,'GIFT_FULL');
  assert.equal(mail.length,before);
  // 관리자도 이미 발급된 수보다 한도를 낮출 수 없다
  const {admin:admin2,camp:camp2,info:info2,claim:claim2,token:token2}=fixture();
  await admin2(camp2({subscribers:1}));
  await info2('matoma',T0);
  await claim2({slug:'matoma',email:'x@example.org'},T0+1);
  await claim2({token:token2()},T0+2);
  const lower=await admin2(camp2({subscribers:0}));
  assert.equal(lower.status,409);
  assert.equal((await lower.json()).code,'GIFT_LIMIT_BELOW_CLAIMED');
});

test('30-day window: open until first_click + 30d, closed at the boundary, token expiry 15 min',async()=>{
  const {admin,camp,info,claim,token,db}=fixture();
  await admin(camp({subscribers:5}));
  await info('matoma',T0);
  // 30일 직전 신청·확인은 성공
  const before=await claim({slug:'matoma',email:'edge@example.org'},T0+D30-120);
  assert.equal(before.status,202);
  const g=await claim({token:token()},T0+D30-60);
  assert.equal(g.status,200);
  assert.equal((await g.json()).granted,true);
  // 토큰을 받아 두고 창이 닫힌 뒤 확인하면 409
  const lateReq=await claim({slug:'matoma',email:'late@example.org'},T0+D30-10);
  assert.equal(lateReq.status,202);
  const lateTok=token();
  const late=await claim({token:lateTok},T0+D30);
  assert.equal(late.status,409);
  assert.equal((await late.json()).code,'GIFT_WINDOW_CLOSED');
  // 창이 닫히면 새 신청도 409
  const closed=await claim({slug:'matoma',email:'closed@example.org'},T0+D30+1);
  assert.equal(closed.status,409);
  assert.equal((await closed.json()).code,'GIFT_WINDOW_CLOSED');
  const d=await (await info('matoma',T0+D30+1)).json();
  assert.equal(d.state,'closed');
  assert.equal(d.days_left,0);
  // 토큰 유효시간 900초
  const {admin:a2,camp:c2,info:i2,claim:cl2,token:t2}=fixture();
  await a2(c2({subscribers:1}));
  await i2('matoma',T0);
  await cl2({slug:'matoma',email:'exp@example.org'},T0+1);
  const tExp=t2();
  const expired=await cl2({token:tExp},T0+1+901);
  assert.equal(expired.status,400);
  assert.equal((await expired.json()).code,'GIFT_TOKEN_INVALID');
  assert.equal(db.prepare('SELECT count(*) n FROM creator_checks').get().n>=1,true);
});

test('60-day expiry: status/pages/snacks release automatically at expires_at',async()=>{
  const {admin,camp,info,claim,token,call,db}=fixture();
  await admin(camp({subscribers:2}));
  await info('matoma',T0);
  await claim({slug:'matoma',email:EMAIL},T0+10);
  const granted=await claim({token:token()},T0+20);
  const g=await granted.json();
  const expires=T0+20+D60;
  assert.equal(g.expires_at,expires);
  const sid=String(granted.headers.get('set-cookie')).split(';')[0];
  const session=db.prepare('SELECT session FROM creator_checks WHERE session IS NOT NULL').get().session;
  const st=async(time)=>await (await call('GET','/api/promo/status',undefined,time,{cookie:sid})).json();
  assert.equal((await st(expires-1)).vip_tier,'creator_60d');
  assert.equal((await st(expires-1)).days_left,1);
  assert.equal((await st(expires)).vip_tier,'none');
  // active_vip_sessions 뷰: 만료 1초 전엔 살아 있고, 만료 순간 사라진다
  const live=await db.prepare('SELECT vip_tier FROM active_vip_sessions WHERE session=? AND valid_until>?').get(session,expires-1);
  assert.equal(live.vip_tier,'creator_60d');
  assert.equal(await db.prepare('SELECT 1 x FROM active_vip_sessions WHERE session=? AND valid_until>?').get(session,expires),undefined);
  // 간식 권한도 만료 즉시 해제
  const snackBefore=await call('POST','/api/promo/snacks',{action:'daily'},expires-1,{cookie:sid});
  assert.equal(snackBefore.status,200);
  const snackAfter=await call('POST','/api/promo/snacks',{action:'daily'},expires,{cookie:sid});
  assert.equal(snackAfter.status,403);
});

test('mang_lifetime isolation: links, quota, sessions, PDF and AI benefits never mix',async()=>{
  const {admin,camp,info,claim,token,mail,db,call,req,env}=fixture();
  await admin(camp({subscribers:2}));
  await info('matoma',T0);
  await claim({slug:'matoma',email:'creator@example.org'},T0+10);
  const creatorRes=await claim({token:token()},T0+20);
  const creatorCookie=String(creatorRes.headers.get('set-cookie')).split(';')[0];
  assert.equal((await creatorRes.json()).vip_tier,'creator_60d');

  // 기존 mang 코드 발급·등록 흐름 (PR #179 그대로)
  const job={partner_id:'dealer',construction_id:'job-1'};
  const issued=await call('POST','/api/promo/issue',job,T0+30,{authorization:'Bearer '+env.PROMO_ISSUE_SECRET});
  assert.equal(issued.status,200);
  const {code}=await issued.json();
  assert.match(code,/^\d{6}$/);
  await call('POST','/api/promo/redeem',{email:'mang@example.org',code},T0+40);
  const mangTok=mail.at(-1).text.match(/#verify=(\w+)/)[1];
  const mangRes=await call('POST','/api/promo/redeem',{token:mangTok},T0+50);
  assert.equal(mangRes.status,200);
  const mangCookie=String(mangRes.headers.get('set-cookie')).split(';')[0];
  assert.equal((await mangRes.json()).vip_tier,'mang_lifetime');

  // 상태 tier 분리
  assert.equal((await (await call('GET','/api/promo/status',undefined,T0+60,{cookie:mangCookie})).json()).vip_tier,'mang_lifetime');
  assert.equal((await (await call('GET','/api/promo/status',undefined,T0+60,{cookie:creatorCookie})).json()).vip_tier,'creator_60d');

  // creator 세션은 PDF 카탈로그·다운로드 불가 (mang 전용: active_mang_sessions)
  db.prepare("INSERT INTO vip_pdf_catalog VALUES('one','one','private/one.pdf',1)").run();
  assert.equal((await call('GET','/api/promo/catalog',undefined,T0+70,{cookie:creatorCookie})).status,403);
  assert.equal((await call('POST','/api/promo/pdf-download',{book_id:'one'},T0+70,{cookie:creatorCookie})).status,403);
  assert.equal((await call('GET','/api/promo/catalog',undefined,T0+70,{cookie:mangCookie})).status,200);
  // AI 정밀 상담·유료 간식팩 경로는 여전히 404 (creator 로 열리지 않음)
  for(const op of ['consult','snack-pack','epub']) assert.equal((await call('POST','/api/promo/'+op,{},T0+80,{cookie:creatorCookie})).status,404);

  // creator 세션도 광고 0·간식 +3 (active_vip_sessions)는 받는다
  const snack=await call('POST','/api/promo/snacks',{action:'daily'},T0+90,{cookie:creatorCookie});
  assert.equal(snack.status,200);
  assert.equal((await snack.json()).snacks,3);
  const creatorSession=db.prepare('SELECT session FROM creator_checks WHERE session IS NOT NULL').get().session;
  const mangSession=db.prepare('SELECT session FROM checks WHERE session IS NOT NULL').get().session;
  assert.equal((await db.prepare('SELECT vip_tier FROM active_vip_sessions WHERE session=?').get(creatorSession)).vip_tier,'creator_60d');
  assert.equal((await db.prepare('SELECT vip_tier FROM active_vip_sessions WHERE session=?').get(mangSession)).vip_tier,'mang_lifetime');

  // 한도·원장 분리: creator 1건은 mang 코드·promo_claims(campaign_id='mang')에 영향 0
  assert.equal(db.prepare("SELECT count(*) n FROM promo_codes WHERE campaign_id='mang' AND status='redeemed'").get().n,1);
  assert.equal(db.prepare("SELECT count(*) n FROM promo_claims WHERE campaign_id='mang'").get().n,1);
  assert.equal(db.prepare("SELECT count(*) n FROM promo_claims WHERE campaign_id='matoma'").get().n,1);
  assert.equal((await call('POST','/api/promo/issue',{...job,construction_id:'job-2'},T0+100,{authorization:'Bearer '+env.PROMO_ISSUE_SECRET})).status,200);
  // creator 캠페인 비활성화 → creator 만 즉시 해제, mang 은 유지
  assert.equal((await admin(camp({subscribers:2,active:false}))).status,200);
  assert.equal((await (await call('GET','/api/promo/status',undefined,T0+110,{cookie:creatorCookie})).json()).vip_tier,'none');
  assert.equal((await (await call('GET','/api/promo/status',undefined,T0+110,{cookie:mangCookie})).json()).vip_tier,'mang_lifetime');
  // mang 쪽 취소(revoke)는 creator 세션과 무관
  assert.equal((await call('POST','/api/promo/revoke',job,T0+120,{authorization:'Bearer '+env.PROMO_ISSUE_SECRET})).status,200);
  assert.equal((await (await call('GET','/api/promo/status',undefined,T0+130,{cookie:mangCookie})).json()).vip_tier,'none');
});

test('gameok.net/gift redirects preserve slug/query; /vip redirect unchanged',async()=>{
  const f=async u=>worker.fetch(new Request(u),{});
  let r=await f('https://gameok.net/gift?c=matoma');
  assert.equal(r.status,302);
  assert.equal(r.headers.get('location'),'https://korenart.kr/play/gift/?c=matoma');
  r=await f('https://gameok.net/gift/matoma?lang=ja');
  assert.equal(r.headers.get('location'),'https://korenart.kr/play/gift/?c=matoma&lang=ja');
  r=await f('https://gameok.net/gift?creator=matoma&preview=1');
  assert.equal(r.headers.get('location'),'https://korenart.kr/play/gift/?c=matoma&preview=1');
  r=await f('https://gameok.net/gift');
  assert.equal(r.headers.get('location'),'https://korenart.kr/play/gift/');
  r=await f('https://gameok.net/gift/%3Cscript%3E?c=bad%22');
  assert.equal(r.headers.get('location'),'https://korenart.kr/play/gift/');
  r=await f('https://gameok.net/vip?c=001234');
  assert.equal(r.headers.get('location'),'https://korenart.kr/play/vip/#c=001234');
});

test('rate limits: edge binding blocks info before D1; claim window is per email, not per shared IP',async()=>{
  const {admin,camp,info,claim,mail,env,req,db}=fixture();
  await admin(camp({subscribers:10}));
  // 1) info: 엣지 바인딩 429 (D1 접근 0)
  const keys=[];
  const saved=env.VIP_SHARED_IP_LIMIT;
  env.VIP_SHARED_IP_LIMIT={async limit({key}){keys.push(key);return {success:false};}};
  const savedDB=env.DB; env.DB=null;
  const limited=await handle(req('GET','/api/gift/info?slug=matoma'),env,T0);
  assert.equal(limited.status,429);
  assert.equal(limited.headers.get('Retry-After'),'60');
  assert.match(keys[0],/^giftinfo:ip:[0-9a-f]{64}$/);
  env.DB=savedDB; env.VIP_SHARED_IP_LIMIT=saved;
  // 2) claim: 같은 이메일 5회/분 초과 → 429, 다른 이메일은 같은 IP여도 통과
  await info('matoma',T0);
  for(let i=0;i<5;i++) assert.equal((await worker.fetch(req('POST','/api/gift/claim',{slug:'matoma',email:'burst@example.org'}),env)).status,202);
  const sixth=await worker.fetch(req('POST','/api/gift/claim',{slug:'matoma',email:'burst@example.org'}),env);
  assert.equal(sixth.status,429);
  assert.equal(sixth.headers.get('Retry-After'),'60');
  const other=await worker.fetch(req('POST','/api/gift/claim',{slug:'matoma',email:'other@example.org'}),env);
  assert.equal(other.status,202);
  assert.equal(db.prepare("SELECT count(*) n FROM attempts WHERE ip LIKE 'gift:mail:%'").get().n>=6,true);
});

test('security: content-type/origin/body-size checks, token format, no hardcoded secrets',async()=>{
  const {admin,camp,info,claim,env,req,mail}=fixture();
  await admin(camp());
  await info('matoma',T0);
  // 잘못된 content-type / cross-origin / 큰 본문
  const wrongCT=await handle(new Request('https://korenart.kr/api/gift/claim',{method:'POST',
    headers:{'Content-Type':'text/plain','Origin':'https://korenart.kr'},body:'{}'}),env);
  assert.equal(wrongCT.status,415);
  const cross=await handle(new Request('https://korenart.kr/api/gift/claim',{method:'POST',
    headers:{'Content-Type':'application/json','Origin':'https://evil.example'},body:JSON.stringify({slug:'matoma',email:EMAIL})}),env);
  assert.equal(cross.status,403);
  const big='{"slug":"matoma","email":"'+'a'.repeat(2100)+'@example.org"}';
  const tooBig=await handle(new Request('https://korenart.kr/api/gift/claim',{method:'POST',
    headers:{'Content-Type':'application/json','Origin':'https://korenart.kr'},body:big}),env);
  assert.equal(tooBig.status,413);
  assert.equal((await handle(req('GET','/api/gift/claim'),env)).status,405);
  // 이메일 형식 오류·잘못된 토큰
  assert.equal((await claim({slug:'matoma',email:'not-an-email'})).status,400);
  assert.equal((await claim({slug:'matoma',email:'a@b'})).status,400);
  const badTok=await claim({token:'abc123'});
  assert.equal(badTok.status,400);
  assert.equal((await badTok.json()).code,'GIFT_TOKEN_INVALID');
  const fakeTok=await claim({token:'f'.repeat(64)});
  assert.equal(fakeTok.status,400);
  assert.equal(fakeTok.headers.get('x-content-type-options'),'nosniff');
  assert.equal(mail.length,0);
  // 소스에 하드코딩 시크릿 0건
  const src=readFileSync(new URL('creator.js',import.meta.url),'utf8')+readFileSync(new URL('creator.sql',import.meta.url),'utf8');
  assert.ok(!/Bearer\s+[a-f0-9]{32,}/i.test(src));
  assert.ok(!/PROMO_ISSUE_SECRET\s*[:=]\s*['"][^'"]+['"]/.test(src));
  assert.ok(!/[a-f0-9]{64}/.test(src),'no 64-hex literal secret');
  // XSS: 저장되는 이름은 textContent 렌더 전제 + admin 에서 <>"`\ 금지
  const r=await admin(camp({slug:'xss1',name:{ko:'ok<svg>'}}));
  assert.equal(r.status,400);
  assert.equal((await r.json()).code,'GIFT_NAME_INVALID');
});

test('rule 22 copy: info + mail carry the exact 7-language phrase, card phrases are gone',async()=>{
  const {admin,camp,info,claim,mail}=fixture();
  await admin(camp({subscribers:7}));
  await info('matoma',T0);
  for(const lang of LANGS){
    const res=await claim({slug:'matoma',email:'lang-'+lang+'@example.org',lang},T0+10);
    assert.equal(res.status,202);
    const m=mail.at(-1);
    assert.ok(m.text.includes(RULE22[lang]),lang+' rule22 missing');
    for(const w of BANNED) assert.ok(!m.text.includes(w),lang+' banned '+w);
  }
  // info payload 자체도 규칙 ㉒ 문구 7개국 그대로
  const d=await (await info('matoma',T0+20)).json();
  assert.equal(d.rule22.ko,'다양한 콘텐츠를 무료로 이용!');
  assert.equal(d.rule22.en,'Enjoy varied content free!');
  assert.equal(d.rule22.ja,'多彩なコンテンツを無料で利用！');
  assert.equal(d.rule22.zh,'多元內容免費使用！');
  assert.equal(d.rule22.de,'Vielfältige Inhalte gratis!');
  assert.equal(d.rule22.fr,'Contenus variés gratuits !');
  assert.equal(d.rule22.es,'¡Contenido variado gratis!');
});

test('scheduled cleanup drops expired creator_checks but keeps active grants',async()=>{
  const {admin,camp,info,claim,token,db,env}=fixture();
  await admin(camp({subscribers:2}));
  await info('matoma',T0);
  await claim({slug:'matoma',email:EMAIL},T0+10);
  await claim({token:token()},T0+20);
  db.prepare("INSERT INTO creator_checks VALUES(?,?,?,?,NULL,NULL)").run('deadbeef','matoma','old@example.org',1);
  await worker.scheduled(null,env);
  assert.equal(await db.prepare("SELECT 1 x FROM creator_checks WHERE digest='deadbeef'").get(),undefined);
  assert.equal(db.prepare('SELECT count(*) n FROM creator_checks WHERE session IS NOT NULL').get().n,1);
  assert.equal(db.prepare('SELECT count(*) n FROM creator_grants').get().n,1);
});
