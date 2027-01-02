// Candidate only. Wire inside the authenticated r29 snack handler. Never trust request identity.
export const SNACK_DELAY_MS = 0;
const perks = ['daily','saved','resume','tips','album'];
const read = 'SELECT * FROM pet_growth WHERE member_id=? AND lang=?';
function present(row, now) {
  const { level=1, xp=0, stamina=50, fed_count=0, last_fed_at=now } = row || {};
  return {level,xp,xp_next:level*40, fed_count,
    stamina:Math.max(0,stamina-Math.floor(Math.max(0,now-last_fed_at)/3600000)),
    perks:perks.slice(0,level),daily_tip:['daily','stamp','code'][Math.floor((now+32400000)/86400000)%3]};
}

// GET /api/pet/growth or attach .growth to the existing snack status response.
export async function growth(db, session) {
  if (!session?.member_id) return {status:401};
  const row = await db.prepare(read).bind(session.member_id,session.lang).first();
  return {status:200,growth:present(row,Date.now())};
}

// ledger is a server-only adapter, never client input. It supplies a single conditional
// debit (with the supplied SQL predicate in its WHERE), and r29 receipt-bound rewards.
// Each reward must require the NEW receipt, including on replay or a stale feed_id.
export async function feed(db, session, body, ledger) {
  if (!session?.member_id) return {status:401};
  const {member_id:id,lang}=session, now=Date.now(), key=body?.feed_id;
  if (typeof key!=='string'||!key.length||key.length>128) return {status:409};
  const receipt=crypto.randomUUID();
  const allowed=`NOT EXISTS(SELECT 1 FROM pet_growth_events WHERE member_id=? AND lang=? AND feed_id=?)
    AND (SELECT count(*) FROM pet_growth_events WHERE member_id=? AND lang=? AND fed_at>?)<6`;
  const params=[id,lang,key,id,lang,now-60000];
  const args={session,key,now,receipt,fullUntil:now+86400000,delay:SNACK_DELAY_MS};
  const snapshot=()=>db.prepare(read).bind(id,lang);
  const rows=await db.batch([
    snapshot(),
    ledger.debit(args,allowed,params),
    db.prepare('INSERT INTO pet_growth_events(member_id,lang,feed_id,fed_at) SELECT ?,?,?,? WHERE changes()=1').bind(id,lang,key,now),
    ...ledger.rewards(args),
    db.prepare('SELECT count(*) AS n FROM pet_growth_events WHERE member_id=? AND lang=? AND fed_at>?').bind(id,lang,now-60000),
    snapshot()
  ]);
  const before=present(rows[0].results[0],now), after=present(rows.at(-1).results[0],now);
  if (after.fed_count===before.fed_count) return {status:rows.at(-2).results[0].n>=6?429:409};
  return {status:200,granted:true,growth:after,leveled_up:after.level>before.level,new_level:after.level,
    stamina_gain:after.stamina-before.stamina,xp_gain:after.level===50&&before.level===50?after.xp-before.xp:20,
    unlocked_perk:after.level>before.level?perks[after.level-1]||null:null};
}

// Mount under the existing /api/pet/snacks authentication, locale and feature gates.
// api.state reads the real r29 balance, next feed_id, session & FIFO eligibility.
// Legacy pending claims keep their existing handler, without a second debit.
export async function snackResponse(db, session, body, api) {
  if (!session?.member_id) return {status:401,body:{ok:false,error:'unauthorized'}};
  const result = body?.action==='feed'
    ? await feed(db,session,body,api)
    : await growth(db,session);
  const {status,...fields}=result;
  if(status!==200)return {status,body:{ok:false,error:status===429?'rate_limited':'snack_unavailable'}};
  return {status,body:{ok:true,data:{...await api.state(session),...fields}}};
}
