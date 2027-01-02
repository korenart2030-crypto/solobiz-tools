import { DatabaseSync } from 'node:sqlite';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
// 기록용 r30 후보 패치(r30_patch.mjs)를 그대로 쓴다. 운영 진입점·런타임 경로가 아니다.
import {feed,growth,SNACK_DELAY_MS} from '../../workers/pet-growth/r30_patch.mjs';
const sql=readFileSync('workers/pet-growth/pet_growth.sql','utf8');
assert(!/\b(ALTER|DROP|DELETE)\b/i.test(sql));
const db=new DatabaseSync(':memory:');
db.exec(sql);db.exec(sql);
db.exec(`CREATE TABLE units(member TEXT,lang TEXT,source TEXT,expires INTEGER,receipt TEXT);
 CREATE TABLE happiness(member TEXT,lang TEXT,until_ms INTEGER);
 CREATE TABLE secret_code_claims(id PRIMARY KEY);
 INSERT INTO secret_code_claims VALUES(1);`);
const session={member_id:'A',lang:'ko'};
const epoch=Date.now();let now=epoch;Date.now=()=>now;
const D1={
 prepare(s){return {bind(...args){const query=()=>db.prepare(s).all(...args);return {first:()=>query()[0],query}}}},
 batch(list){db.exec('BEGIN');try{const results=list.map(stmt=>({results:stmt.query()}));db.exec('COMMIT');return results}
 catch(e){db.exec('ROLLBACK');throw e}}
};
// Emulates r29's atomic conditional debit & reward interface, not production tables.
const ledger={
 debit({receipt,session:{member_id:id,lang},now},condition,params){
  return D1.prepare(`UPDATE units SET receipt=? WHERE rowid=(SELECT rowid FROM units WHERE
    member=? AND lang=? AND expires>? AND receipt IS NULL ORDER BY source='paid',expires,rowid LIMIT 1) AND `+condition)
    .bind(receipt,id,lang,now,...params);
 },
 rewards({receipt,fullUntil}){return [D1.prepare('INSERT INTO happiness SELECT member,lang,? FROM units WHERE receipt=?').bind(fullUntil,receipt)]}
};
const give=(n,s=session,adapter=ledger)=>feed(D1,s,{feed_id:String(n),stamina:999,xp:999,level:50},adapter);
const read=async()=> (await growth(D1,session)).growth;
assert.equal(SNACK_DELAY_MS,0);
assert.equal((await give(1,null)).status,401);
assert.equal((await give(1)).status,409);
const add=(source,hours)=>db.prepare("INSERT INTO units VALUES('A','ko',?,?,NULL)").run(source,epoch+hours*3600000);
add('paid',-1);add('paid',90*24);add('paid',12);add('attend7',100);add('code',101);
assert.equal((await give(1,{...session,lang:'en'})).status,409);
const first=await give(1);
assert.deepEqual([first.growth.stamina,first.growth.level,first.growth.xp],[75,1,20]);
assert.equal((await give(1)).status,409);
assert.equal(db.prepare('SELECT until_ms FROM happiness').get().until_ms,now+86400000);
const second=await give(2);
assert.deepEqual([second.leveled_up,second.new_level,second.unlocked_perk],[true,2,'saved']);
assert.equal((await read()).stamina,100);
assert.equal((await give(3)).stamina_gain,0);
assert.deepEqual(db.prepare('SELECT source FROM units WHERE receipt IS NOT NULL ORDER BY expires').all().map(x=>x.source),['paid','attend7','code']);
assert.equal(db.prepare("SELECT expires FROM units WHERE source='paid' AND receipt IS NOT NULL").get().expires,epoch+12*3600000);
for(let i=0;i<25;i++)add('paid',90*24);
await assert.rejects(give(4,session,{...ledger,rewards:()=>[D1.prepare('SELECT missing FROM units').bind()]}));
assert.equal((await read()).fed_count,3);
assert.equal(db.prepare('SELECT count(*) n FROM units WHERE receipt IS NOT NULL').get().n,3);
for(let i=4;i<=6;i++)await give(i);
assert.equal((await give(7)).status,429);
now+=25*3600000;
assert.equal((await read()).stamina,75);
for(let i=7;i<=20;i++){now+=61000;const r=await give(i);if(i===12)assert.equal(r.new_level,4)}
assert.deepEqual([(await read()).level,(await read()).xp,(await read()).fed_count],[5,0,20]);
assert.equal(db.prepare('SELECT count(*) n FROM secret_code_claims').get().n,1);
db.exec('UPDATE pet_growth SET level=50,xp=2000');
assert.equal((await give(21)).xp_gain,0);
console.log('PASS: SQLite fixture · atomic rollback, replay, auth, locale, limits, stamina, XP 1–5/50, source order, expiry, 24h, claim preservation');
