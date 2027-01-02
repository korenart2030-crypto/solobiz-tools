import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {randomBytes} from 'node:crypto';
import worker,{handle} from './index.js';

function fixture(){
  const db=new DatabaseSync(':memory:');
  db.exec(readFileSync(new URL('schema.sql',import.meta.url),'utf8'));
  const mail=[];
  const env={
    PROMO_ISSUE_SECRET:randomBytes(32).toString('hex'),
    DB:{prepare(q){return {bind(...args){return {
      first(key){const row=db.prepare(q).get(...args);return key?row?.[key]:row},
      run(){return db.prepare(q).run(...args)}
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
