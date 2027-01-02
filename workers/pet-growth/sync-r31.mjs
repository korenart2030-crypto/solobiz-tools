// Offline source synchronizer. Never writes to its input or calls a live service.
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';

function once(src, re, replacement) {
  const hits = [...src.matchAll(re)];
  assert.equal(hits.length,1,'Expected one anchor for '+re);
  return src.replace(re,replacement);
}
function section(src,name,edit) {
  const re=new RegExp('^(?:async\\s+)?function\\s+'+name+'\\s*\\([^)]*\\)\\s*\\{[\\s\\S]*?^\\}', 'gm');
  return once(src,re,edit);
}
const ceiling=/cfg\.cap\s*-\s*SNACK_NYANG/g;
function fixClaim(block,table) {
  assert.ok(block.includes(table));
  const text=once(block,ceiling,'cfg.cap');
  // Keep the original receipt predicate, event identifiers, metadata and binding tails.
  return once(text,/^([ \t]*)(q\("UPDATE nyang_wallets_v2 SET balance\s*=\s*balance\s*\+\s*\?[^;]*?\]\)),(\s+)(q\("INSERT INTO nyang_ledger_v2\([^;]*?\]\))/gm,
    (_,indent,update,space,ledger)=>{
      assert.ok(!update.includes('INSERT ') && !ledger.includes('UPDATE '));
      const guard = (stmt) => once(stmt,/(WHERE member_id\s*=\s*\? AND lang\s*=\s*\?)(?= AND )/g,'$1 AND balance < ?');
      update=once(guard(update),/balance\s*=\s*balance\s*\+\s*\?/g,'balance = MIN(?, balance + ?)');
      update=once(update,/\[SNACK_NYANG,\s*now,\s*id,\s*l,/g,'[cfg.cap,SNACK_NYANG,now,id,l,cfg.cap,');
      ledger=once(guard(ledger),/\?,\s*balance\s*,/g,'MIN(?, MAX(0, ? - balance)), MIN(?, balance + ?),');
      ledger=once(ledger,/,\s*SNACK_NYANG\s*,/g,',SNACK_NYANG,cfg.cap,cfg.cap,SNACK_NYANG,');
      ledger=once(ledger,/,\s*now,\s*id,\s*l,/g,',now,id,l,cfg.cap,');
      return indent+ledger+','+space+update;
    });
}
export function sync(src) {
  assert.match(src,/\bconst SNACK_DELAY_MS\s*=\s*0\s*;/);
  assert.match(src,/\bconst SNACK_NYANG\s*=\s*3000\s*;/);
  let out=once(src,/^const VERSION\s*=\s*['"]2027-01-02-r30['"];/gm,"const VERSION = '2027-01-03-r31';");
  for(const [name,table] of [['attend7SnackClaim','pet_snack_grants'],['attSnackClaim','pet_snack_att']]){
    out=section(out,name,block=>fixClaim(block,table));
  }
  out=section(out,'snackScheduled',block=>{
    const g=block.search(/\bgrows\s*=/),a=block.search(/\barows\s*=/);
    assert.ok(g>=0 && a>g && [...block.matchAll(ceiling)].length===2);
    return block.slice(0,g)+once(block.slice(g,a),ceiling,'cfg.cap')+once(block.slice(a),ceiling,'cfg.cap');
  });
  for(const name of ['nlPollHandler','handlePetSnacks']){
    section(src,name,block=>{assert.ok(out.includes(block));return block;});
  }
  return out;
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const [input,output,reference]=process.argv.slice(2);
  assert.ok(input && output,'node sync-r31.mjs original-r30.mjs new-candidate.mjs [exported-r31.mjs]');
  const raw=readFileSync(input);
  assert.ok(raw.equals(Buffer.from(raw.toString('utf8'))),'Expected UTF-8');
  const bytes=Buffer.from(sync(raw.toString('utf8')));
  if(reference)assert.ok(bytes.equals(readFileSync(reference)),'Not identical to r31 export. No output written.');
  writeFileSync(output,bytes,{flag:'wx'});
}
