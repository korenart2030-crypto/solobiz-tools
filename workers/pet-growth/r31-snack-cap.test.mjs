// Offline contract fixture. No network, production bindings, or live D1.
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { sync } from './sync-r31.mjs';
import { runInNewContext } from 'node:vm';

// Minimal r30-shaped adapter for the tests, not an export of the deployed Worker.
function fixture(name,table) {
  return `async function `+name+`(db,cfg,entry,now) {
    const id='a', l='ko', day='20270103', grant='feed1', receipt=entry;
    const fresh="EXISTS(SELECT 1 FROM `+table+` WHERE receipt=? AND member_id=? AND lang=?)";
    const q=(sql,args)=>()=>db.prepare(sql).run(...args);
    return [
      q("UPDATE `+table+` SET state='granted',full_until=?,receipt=? WHERE member_id=? AND lang=? AND state='pending' AND (SELECT balance FROM nyang_wallets_v2 WHERE member_id=? AND lang=?)<=?",
        [now+86400000,receipt,id,l,id,l,cfg.cap-SNACK_NYANG]),
      q("INSERT INTO pet_growth_events SELECT ?,?,?,? WHERE "+fresh,[id,l,grant,now,receipt,id,l]),
      q("UPDATE nyang_wallets_v2 SET balance=balance+?,updated_at=? WHERE member_id=? AND lang=? AND "+fresh,
        [SNACK_NYANG,now,id,l,receipt,id,l]),
      q("INSERT INTO nyang_ledger_v2(entry_id,member_id,lang,email,kind,day_key,delta,balance_after,source,client_id,created_at) " +
        "SELECT ?,member_id,?,email,'pet_snack',?,?,balance,'pet_snack',?,? FROM nyang_wallets_v2 WHERE member_id=? AND lang=? AND "+fresh,
        [entry,l,day,SNACK_NYANG,'snack:'+grant,now,id,l,receipt,id,l])
    ];
}`;
}
const paths = { attend7SnackClaim:'pet_snack_grants', attSnackClaim:'pet_snack_att' };
const base=`const VERSION='2027-01-02-r30';
const SNACK_DELAY_MS=0;
const SNACK_NYANG=3000;
function nlPollHandler(){
}
function handlePetSnacks(){
}
function snackScheduled(cfg){
  const grows=cfg.cap-SNACK_NYANG;
  const arows=cfg.cap-SNACK_NYANG;
  return {pet_snack_grants:grows,pet_snack_att:arows};
}
`+Object.entries(paths).map(([name,t])=>fixture(name,t)).join('\n');
const patched=sync(base);
assert.throws(()=>sync(patched));
assert.throws(()=>sync(base.replace('arows=cfg.cap-SNACK_NYANG','arows=cfg.cap')));
assert.throws(()=>sync(base.replace('SNACK_DELAY_MS=0','SNACK_DELAY_MS=240000')));
// Only the literal fixture above is evaluated, never a Worker file.
const api=runInNewContext(patched+'\n({VERSION,SNACK_DELAY_MS,snackScheduled,attend7SnackClaim,attSnackClaim})');
const {VERSION,SNACK_DELAY_MS}=api;
assert.equal(VERSION, '2027-01-03-r31');
assert.equal(SNACK_DELAY_MS, 0);
const cfg = {cap:50000};
const now = Date.UTC(2027,0,3);
const schema = readFileSync(new URL('./pet_growth.sql',import.meta.url),'utf8');

for (const [name, table] of Object.entries(paths)) {
  for (const [start,delta] of [[1000,3000],[47000,3000],[49055,945],[49999,1],[50000,0]]) {
    const db = new DatabaseSync(':memory:');
    db.exec(schema);
    db.exec(`CREATE TABLE nyang_wallets_v2(member_id,lang,email,balance INTEGER,updated_at,PRIMARY KEY(member_id,lang));
      CREATE TABLE nyang_ledger_v2(entry_id PRIMARY KEY,member_id,lang,email,kind,day_key,delta INTEGER CHECK(delta>0),
        balance_after,source,client_id,created_at);
      CREATE TABLE `+table+`(member_id,lang,state,full_until,receipt);
      INSERT INTO `+table+` VALUES('a','ko','pending',0,NULL);
      INSERT INTO nyang_wallets_v2 VALUES('a','en','a@example.test',10,0),('b','ko','b@example.test',20,0);`);
    db.prepare("INSERT INTO nyang_wallets_v2 VALUES ('a','ko','a@example.test',?,0)").run(start);
    const eligible = "member_id='a' AND lang='ko' AND state='pending' AND (SELECT balance FROM nyang_wallets_v2 WHERE member_id='a' AND lang='ko') <= ?";
    const scheduled = db.prepare('SELECT count(*) n FROM '+table+' WHERE '+eligible);
    const count = () => scheduled.get(api.snackScheduled(cfg)[table]).n;
    assert.equal(count(),1);
    async function settle(entry) {
      const [claim,...ops]=await api[name](db,cfg,entry,now);
      db.exec('BEGIN');
      try {
        const changed=claim().changes;
        for (const op of ops) op();
        db.exec('COMMIT');
        return changed;
      } catch(e) {db.exec('ROLLBACK'); throw e;}
    }
    assert.equal(await settle('first'),1);
    assert.equal(count(),0);
    assert.equal(await settle('replay'),0);
    const row = db.prepare('SELECT * FROM '+table).get();
    assert.equal(row.state,'granted');
    assert.equal(row.full_until,now+86400000);
    const growth=db.prepare('SELECT stamina,xp,fed_count FROM pet_growth').get();
    assert.deepEqual({...growth},{stamina:75,xp:20,fed_count:1});
    const balances=db.prepare("SELECT balance FROM nyang_wallets_v2 ORDER BY member_id,lang").all().map(r=>r.balance);
    assert.deepEqual(balances,[10,start+delta,20]);
    const ledger=db.prepare("SELECT delta,balance_after FROM nyang_ledger_v2").all().map(r=>({...r}));
    assert.deepEqual(ledger,delta?[{delta,balance_after:start+delta}]:[]);
    console.log(name,start,'+',delta,'=',start+delta,'ledger',ledger.length,'growth + buff + replay OK');
    db.close();
  }
}
