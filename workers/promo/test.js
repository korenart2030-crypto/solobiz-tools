import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {randomBytes} from 'node:crypto';
import worker,{handle} from './index.js';

function fixture(){
  const db=new DatabaseSync(':memory:');
  db.exec(readFileSync(new URL('schema.sql',import.meta.url),'utf8'));
  db.exec(readFileSync(new URL('benefits.sql',import.meta.url),'utf8'));
  db.exec(readFileSync(new URL('creator.sql',import.meta.url),'utf8'));
  const mail=[];
  const env={
    PROMO_ISSUE_SECRET:randomBytes(32).toString('hex'),
    DB:{prepare(q){return {bind(...args){return {
      first(key){const row=db.prepare(q).get(...args);return key?row?.[key]:row},
      all(){return {results:db.prepare(q).all(...args)}},run(){return db.prepare(q).run(...args)}
    }}}}},
    VIP_MAIL:{send(m){mail.push(m)}}
  };
  function req(op,body,ip='192.0.2.1',cookie=''){
    return new Request('https://korenart.kr/api/promo/'+op,{
      headers:{'Content-Type':'application/json','CF-Connecting-IP':ip,cookie,
        authorization:'Bearer '+env.PROMO_ISSUE_SECRET},
      method:body?'POST':'GET', body:JSON.stringify(body)
    });
  }
  const api=(...args)=>worker.fetch(req(...args),env);
  const job={partner_id:'dealer',construction_id:'job'};
  const token=()=>mail.at(-1).text.match(/#verify=(\w+)/)[1];
  return {db,mail,env,req,api,job,token};
}
const email='test@example.org';
test('authenticated, idempotent issuance and terminal cancellation',async()=>{
  const {api,job,req,env}=fixture();
  const invalid=req('issue',job);invalid.headers.delete('authorization');
  assert.equal((await worker.fetch(invalid,env)).status,401);
  const codes=await Promise.all(Array.from({length:6},async()=> (await (await api('issue',job)).json()).code));
  assert.match(codes[0],/^\d{6}$/);
  assert.equal(new Set(codes).size,1);
  assert.equal((await api('revoke',{...job,partner_id:'other'})).status,409);
  const cancelled={...job,construction_id:'early'};
  for(let i=0;i<2;i++)assert.equal((await api('revoke',cancelled)).status,200);
  assert.equal((await api('issue',cancelled)).status,409);
});
test('verification, single activation, no duplicate email, instant revoke',async()=>{
  const {api,job,token,mail,db}=fixture();
  const {code}=await (await api('issue',job)).json();
  await api('redeem',{email,code});
  assert.equal(db.prepare('SELECT count(*) n FROM promo_claims').get().n,0);
  const t=token();
  const result=await api('redeem',{token:t});
  assert.deepEqual(await result.json(),{vip_tier:'mang_lifetime',remaining:2});
  const cookie=result.headers.get('set-cookie').split(';')[0];
  const status=async()=> (await (await api('status',undefined,'192.0.2.1',cookie)).json()).vip_tier;
  assert.equal(await status(),'mang_lifetime');
  assert.equal((await api('redeem',{token:t})).status,400);
  await api('redeem',{email:'other@example.org',code});
  const other=await (await api('issue',{...job,construction_id:'second'})).json();
  await api('redeem',{email:email.toUpperCase(),code:other.code});
  assert.equal(mail.length,1);
  await api('revoke',job);
  assert.equal(await status(),'none');
  assert.equal((await api('issue',job)).status,409);
  await api('redeem',{email,code},'192.0.2.2');
  assert.equal(mail.length,1);
});
test('five failures across windows lock each key for 900 seconds',async()=>{
  const {req,env}=fixture();
  const attempt=(at,who=email,ip='192.0.2.1')=>handle(req('redeem',{email:who,code:'000000'},ip),env,at);
  for(let n=0;n<5;n++)assert.equal((await attempt(100+n*61)).status,202);
  await assert.rejects(attempt(1243,'b@test.org'),/VIP_BLOCK/);
  await assert.rejects(attempt(1243,email,'192.0.2.2'),/VIP_BLOCK/);
  assert.equal((await attempt(1244)).status,202);
});
test('sliding minute limit by IP and by normalized email',async()=>{
  const {req,env,db}=fixture();
  db.exec("INSERT INTO promo_codes(code,campaign_id,partner_id,customer_ref,status,issued_at) VALUES('001234','mang','a','b','unused',1)");
  const tryAt=(time,who=email,ip='192.0.2.1')=>handle(req('redeem',{email:who,code:'001234'},ip),env,time);
  for(let i=0;i<5;i++)assert.equal((await tryAt(100+i)).status,202);
  await assert.rejects(tryAt(159,email.toUpperCase(),'192.0.2.2'),/VIP_RATE/);
  await assert.rejects(tryAt(159,'x@example.org'),/VIP_RATE/);
  assert.equal((await tryAt(160)).status,202);
});
test('another device uses verified email only, no second claim or code replay',async()=>{
  const {api,job,mail,token,db}=fixture();
  const {code}=await (await api('issue',job)).json();
  await api('redeem',{email,code});
  await api('redeem',{token:token()});
  await api('redeem',{email,code});
  assert.equal(mail.length,1);
  await api('redeem',{email,code:''});
  assert.equal(mail.length,2);
  const result=await api('redeem',{token:token()});
  assert.equal((await result.json()).vip_tier,'mang_lifetime');
  assert.equal(db.prepare('SELECT count(*) n FROM promo_claims').get().n,1);
});
test('link carries six digits only',async()=>{
  for(const c of ['001234','<bad>']){
    const res=await worker.fetch(new Request('https://gameok.net/vip?c='+c),{});
    assert.equal(res.headers.get('location'),'https://korenart.kr/play/vip/'+(c==='001234'?'#c=001234':''));
  }
});
import {PDFDocument,PDFName,decodePDFRawStream} from 'pdf-lib';
import {createHash} from 'node:crypto';

const kst=Date.parse('2027-01-31T14:59:10Z')/1000;
async function vipFixture(){
  const f=fixture();
  const {env,db,job,req,token}=f;
  const request=(op,body,now=kst,cookie='')=>{
    const r=req(op,body,'192.0.2.1',cookie);
    r.headers.set('Origin','https://korenart.kr');
    r.headers.delete('authorization');
    return handle(r,env,now);
  };
  const {code}=await (await handle(req('issue',job),env,kst)).json();
  await request('redeem',{email,code});
  const registered=await request('redeem',{token:token()});
  const cookie=registered.headers.get('set-cookie').split(';')[0];
  const call=(op,body,now)=>request(op,body,now,cookie);
  const pdf=(id,now)=>call('pdf-download',{book_id:id},now);
  const source=await PDFDocument.create();
  source.addPage();source.addPage();
  const original=await source.save();
  for(const id of ['one','two','three'])db.prepare('INSERT INTO vip_pdf_catalog VALUES(?,?,?,1)').run(id,id,'private/'+id+'.pdf');
  const reads=[];
  env.VIP_BOOKS={
    async head(){return {size:original.byteLength}},
    async get(key){reads.push(key);return {size:original.byteLength,arrayBuffer:()=>original}}
  };
  env.VIP_FONTS={async get(){return {arrayBuffer:()=>readFileSync(process.env.VIP_TEST_FONT||'C:/Windows/Fonts/malgun.ttf')}}};
  return {...f,call,request,pdf,reads,cookie,original};
}
test('private watermarked PDFs, monthly unique books, KST rollover and immediate cancellation',async()=>{
  const {call,pdf,req,job,db,env,reads,original}=await vipFixture();
  const digest=createHash('sha256').update(original).digest('hex');
  const first=await pdf('one');
  assert.equal(first.status,200);
  assert.equal(first.headers.get('location'),null);
  const copy=await PDFDocument.load(await first.arrayBuffer());
  assert.equal(copy.getSubject(),'이 파일은 '+email+' 님 전용 소장본입니다');
  assert.match(copy.getKeywords(),/test@example.org/);
  for(const page of copy.getPages()){
    const streams=page.node.lookup(PDFName.of('Contents'));
    const content=Buffer.from(decodePDFRawStream(streams.lookup(streams.size()-1)).decode()).toString();
    assert.match(content,/Tj/);
  }
  assert.equal(createHash('sha256').update(original).digest('hex'),digest);
  assert.equal((await pdf('two')).status,200);
  assert.equal((await pdf('one')).status,200);
  assert.equal((await (await call('status')).json()).remaining,0);
  const third=await pdf('three');
  assert.equal(third.status,403);
  assert.deepEqual(await third.json(),{code:'VIP_PDF_LIMIT',remaining:0});
  assert.equal(reads.length,3);
  assert.equal((await (await call('status',undefined,kst+50)).json()).remaining,2);
  assert.equal((await pdf('three',kst+50)).status,200);
  assert.equal(db.prepare('SELECT count(*) n FROM vip_pdf_downloads').get().n,3);
  await handle(req('revoke',job),env,kst+51);
  assert.equal((await pdf('one',kst+52)).status,403);
  assert.equal((await call('snacks',{action:'daily'},kst+52)).status,403);
});
test('atomic concurrent cap and per-minute throttle',async()=>{
  const {pdf}=await vipFixture();
  const results=await Promise.all(['one','two','three'].map(id=>pdf(id)));
  assert.deepEqual(results.map(r=>r.status).sort(),[200,200,403]);
  await pdf('unknown');await pdf('../bad.pdf');
  assert.equal((await pdf('one')).status,429);
});
test('private paths blocked, catalog checks, no paid rights, creator denied',async()=>{
  const {db,pdf,env,call,request,reads}=await vipFixture();
  for (const path of ['private/one.pdf','r2/private/one.pdf','vip-books/one.pdf']) {
    assert.equal((await worker.fetch(new Request('https://korenart.kr/'+path),env)).status,403);
  }
  assert.equal((await request('pdf-download',{book_id:'one'})).status,403);
  db.exec("UPDATE vip_pdf_catalog SET on_sale=0 WHERE book_id='two'");
  for (const id of ['two','../one.pdf','one.pdf','missing']) assert.equal((await pdf(id)).status,403);
  assert.deepEqual(await (await call('status')).json(),{vip_tier:'mang_lifetime',remaining:2});
  for(const op of ['consult','snack-pack','epub'])assert.equal((await call(op,{})).status,404);
  db.exec("UPDATE promo_campaigns SET plan_type='creator_60d' WHERE id='mang'");
  assert.equal((await pdf('one')).status,403);
  assert.equal((await call('catalog')).status,403);
  assert.equal(reads.length,0);
});
test('snacks granted once across tabs, feed only and KST daily refresh',async()=>{
  const {call}=await vipFixture();
  const action=async(action,at)=> (await call('snacks',{action},at)).json();
  const gifts=await Promise.all([action('daily'),action('daily')]);
  assert.equal(gifts[0].added+gifts[1].added,3);
  assert.equal((await action('feed')).snacks,2);
  assert.equal((await action('daily',kst+50)).snacks,5);
  assert.equal((await call('snacks',{action:'purchase'})).status,400);
});
test('failed watermark and revocation during PDF creation never debit or return original',async()=>{
  const {env,pdf,db,req,job}=await vipFixture();
  const fonts=env.VIP_FONTS;
  env.VIP_FONTS={get:async()=>null};
  await assert.rejects(pdf('one'),/Missing private/);
  env.VIP_FONTS={async get(){await handle(req('revoke',job),env,kst);return fonts.get()}};
  assert.equal((await pdf('two')).status,403);
  assert.equal(db.prepare('SELECT count(*) n FROM vip_pdf_downloads').get().n,0);
});

test('status, catalog and snacks throttle independently before D1 and reset after 60s',async()=>{
  const {env,req}=fixture();
  const api=(op,time,ip='192.0.2.55',key='b')=>{
    const r=req(op,op==='snacks'?{action:'daily'}:undefined,ip,'__Host-mang_vip='+key.repeat(64));
    r.headers.set('Origin','https://korenart.kr');
    return handle(r,env,time);
  };
  for (const op of ['status','snacks','catalog']) {
    for (let n=0;n<30;n++) assert.notEqual((await api(op,1000)).status,429);
    const sameIP=await api(op,1059,'192.0.2.55','c');
    assert.notEqual(sameIP.status,429);
    const saved=env.DB;
    env.DB=null;
    const sameSession=await api(op,1059,'192.0.2.56');
    assert.equal(sameSession.status,429);
    assert.equal(sameSession.headers.get('Retry-After'),'60');
    env.DB=saved;
    assert.notEqual((await api(op,1060)).status,429);
  }
});

test('edge binding gets scoped hashed keys and stops requests without reading D1',async()=>{
  const {env,req}=fixture();
  const keys=[];
  env.VIP_RATE_LIMIT={async limit({key}){ keys.push(key); return {success:true}; }};
  env.VIP_SHARED_IP_LIMIT={async limit({key}){ keys.push(key); return {success:false}; }};
  env.DB=null;
  const sid='c'.repeat(64);
  const r=req('status',undefined,'192.0.2.60','__Host-mang_vip='+sid);
  assert.equal((await handle(r,env)).status,429);
  assert.match(keys[0],/^status:session:[0-9a-f]{64}$/);
  assert.match(keys[1],/^status:shared:[0-9a-f]{64}$/);
  assert.ok(!keys[0].includes(sid));
});

test('anonymous IP budget stays independent of shared sessions',async()=>{
  const {env,req}=fixture();
  const get=()=>handle(req('status',undefined,'192.0.2.88'),env,2000);
  for(let i=0;i<30;i++) assert.equal((await get()).status,200);
  assert.equal((await get()).status,429);
  const cookie='__Host-mang_vip='+'f'.repeat(64);
  assert.equal((await handle(req('status',undefined,'192.0.2.88',cookie),env,2000)).status,200);
});

test('oversized HEAD skips object and font reads; exactly 15 MB is allowed',async()=>{
  const {env,pdf,db,reads}=await vipFixture();
  const count=()=>db.prepare('SELECT count(*) n FROM vip_pdf_downloads').get().n;
  const fonts=env.VIP_FONTS;
  env.VIP_FONTS={get(){throw Error('unexpected font read')}};
  env.VIP_BOOKS.head=async()=>({size:15_000_001});
  const response=await pdf('one');
  assert.equal(response.status,413);
  assert.deepEqual(await response.json(),{code:'VIP_PDF_TOO_LARGE'});
  assert.equal(reads.length,0);
  assert.equal(count(),0);
  env.VIP_FONTS=fonts;
  env.VIP_BOOKS.head=async()=>({size:15_000_000});
  assert.equal((await pdf('one')).status,200);
  assert.equal(count(),1);
});

test('replacement after HEAD is rejected without buffering or consuming a book',async()=>{
  const {env,pdf,db}=await vipFixture();
  let cancelled=false;
  env.VIP_BOOKS.get=async()=>({size:15_000_001,body:{cancel(){cancelled=true}},
    arrayBuffer(){throw Error('unexpected PDF read')}});
  assert.equal((await pdf('one')).status,413);
  assert.ok(cancelled);
  assert.equal(db.prepare('SELECT count(*) n FROM vip_pdf_downloads').get().n,0);
});
