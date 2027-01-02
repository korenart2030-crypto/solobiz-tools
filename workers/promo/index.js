import {download} from './pdf.js';
import {snacks} from './perks.js';
import {vipPage} from './pages.js';
import {giftInfo, giftClaim, adminCampaign, giftRedirect} from './creator.js';
import {Buffer} from 'node:buffer';
import { randomInt, randomBytes, createHash, timingSafeEqual } from 'node:crypto';

const hash = v => createHash('sha256').update(v).digest('hex');
const secret = () => randomBytes(32).toString('hex');
const reply = (data, status=200, headers={}) => Response.json(data, {
  status, headers:{'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer',...headers}
});
const bad = (status=400) => reply({ok:false},status);
const validID = x => typeof x==='string' && /^[a-zA-Z0-9_-]{1,128}$/.test(x);
const month = now => new Date((now+32400)*1000).toISOString().slice(0,7).replace('-','');

async function manage(op, body, sql, now) {
  const {partner_id:p,construction_id:id} = body;
  if (!validID(p) || !validID(id)) return bad();
  const find = () => sql('SELECT code,partner_id,status FROM promo_codes WHERE customer_ref=?',id).first();
  const old = await find();
  if (old && old.partner_id!==p) return bad(409);
  if (op==='revoke') {
    // A cancellation arriving before a delayed issuance must also win.
    await sql('INSERT OR IGNORE INTO promo_cancellations VALUES(?,?,?)',id,p,now).run();
    const row = await sql('SELECT partner_id FROM promo_cancellations WHERE customer_ref=?',id).first();
    return row.partner_id===p ? reply({revoked:true}) : bad(409);
  }
  for (let i=0;i<12;i++) {
    const current = i===0 ? old : await find();
    if (current) return current.partner_id===p && current.status!=='revoked' ? reply({code:current.code}) : bad(409);
    if (await sql('SELECT 1 FROM promo_cancellations WHERE customer_ref=?',id).first()) return bad(409);
    const code = String(randomInt(1000000)).padStart(6,'0');
    const result = await sql(`INSERT OR IGNORE INTO promo_codes(code,campaign_id,partner_id,customer_ref,status,issued_at)
      SELECT ?,'mang',?,?,'unused',? WHERE NOT EXISTS(SELECT 1 FROM promo_cancellations WHERE customer_ref=?)
      AND EXISTS(SELECT 1 FROM promo_campaigns WHERE id='mang' AND active=1)
      AND (SELECT count(*) FROM promo_codes WHERE partner_id=? AND issued_at>?)<100 RETURNING code`,
      code,p,id,now,id,p,now-86400).first();
    if (result) return reply(result);
    if (await sql('SELECT count(*) AS n FROM promo_codes WHERE partner_id=? AND issued_at>?',p,now-86400).first('n')>=100) return bad(429);
  }
  return bad(503);
}

async function status(sql, session, now, headers={}) {
  // creator_60d: 60일 권한(만료되면 active_creator_sessions 에서 자동 제외) · PDF 소장 권한 없음(remaining 0).
  const creator = await sql('SELECT expires_at FROM active_creator_sessions WHERE session=? AND valid_until>?',hash(session),now).first();
  if (creator) return reply({vip_tier:'creator_60d',remaining:0,expires_at:creator.expires_at,
    days_left:Math.max(0,Math.ceil((creator.expires_at-now)/86400))},200,headers);
  const row = await sql(`SELECT 2-min(2,(SELECT count(*) FROM vip_pdf_downloads
    WHERE user_email_normalized=c.email AND yyyymm=?)) AS remaining
    FROM active_mang_sessions c WHERE c.session=? AND c.valid_until>?`,
    month(now),hash(session),now).first();
  return reply(row ? {vip_tier:'mang_lifetime',remaining:row.remaining} : {vip_tier:'none'},200,headers);
}

async function sendVerification(env,message) {
  if (env.VIP_MAIL) return env.VIP_MAIL.send(message);
  if (!env.RESEND_API_KEY) return false;
  const res=await fetch('https://api.resend.com/emails',{
    method:'POST',redirect:'error',signal:AbortSignal.timeout(8000),
    headers:{'Content-Type':'application/json',Authorization:'Bearer '+env.RESEND_API_KEY},
    body:JSON.stringify(message)
  });
  return res.ok;
}

async function redeem(body, ip, sql, now, env) {
  const verify = Object.hasOwn(body,'token');
  const digest = hash(verify && typeof body.token==='string' ? body.token : '');
  const check = verify && await sql('SELECT email,code FROM checks WHERE digest=? AND deadline>? AND session IS NULL',digest,now).first();
  const email = verify ? check?.email||'' : String(body.email??'').trim().toLowerCase();
  const reconnect = !verify && body.code==='' && email.length<=254;
  const existing = reconnect && await sql("SELECT code FROM promo_codes WHERE campaign_id='mang' AND status='redeemed' AND redeemed_email=?",email).first();
  const code = verify ? check?.code : reconnect ? existing?.code : body.code;
  const format = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length<=254 && typeof code==='string' && /^\d{6}$/.test(code);
  // One atomic admission for both independent sliding windows, including malformed submissions.
  const ipKey='ip:'+hash(ip);
  const mailKey=email ? 'email:'+hash(email) : 'invalid:'+ipKey;
  const row=await sql(`INSERT INTO attempts(ip,mail,at,ok)
    SELECT ?,?,?,EXISTS(SELECT 1 FROM promo_codes WHERE code=? AND campaign_id='mang'
      AND ((status='unused' AND NOT EXISTS(SELECT 1 FROM promo_claims WHERE campaign_id='mang' AND user_email_normalized=?))
      OR (status='redeemed' AND redeemed_email=? AND ?=1)))
    RETURNING ok`,ipKey,mailKey,now,format?code:'',email,email,Number(verify||reconnect)).first();
  if (!verify) {
    if (row.ok) {
      const token=secret();
      await sql('INSERT INTO checks(digest,email,code,deadline) VALUES(?,?,?,?)',hash(token),email,code,now+900).run();
      const sent=await sendVerification(env,{to:[email],from:env.VIP_FROM || 'help@korenart.kr',subject:'평생 놀이터 VIP 이메일 확인',
        text:'아래 링크를 눌러 이메일 확인을 마쳐 주세요. 15분 동안 유효합니다.\nhttps://gameok.net/vip#verify='+token+'\n직접 신청하지 않으셨다면 이 메일을 무시하세요.'});
      if (sent===false) return bad(503);
    }
    return reply({pending:true},202);
  }
  if (!row.ok || !check) return bad();
  const session=secret();
  const accepted=await sql(`UPDATE checks SET session=?,valid_until=? WHERE digest=? AND deadline>? AND session IS NULL RETURNING digest`,
    hash(session),now+2592000,digest,now).first();
  if (!accepted) return bad();
  return status(sql,session,now,{'Set-Cookie':'__Host-mang_vip='+session+'; Path=/; Max-Age=2592000; HttpOnly; Secure; SameSite=Lax'});
}

// Keep polling spikes away from D1. Use the edge binding when configured;
// a bounded per-isolate fallback covers local runs and unconfigured environments.
const localLimits=new Map();
async function overLimit(binding,key,now,limit=30) {
  if (binding) return !(await binding.limit({key})).success;
  let window=localLimits.get(key);
  if (!window || now>=window.end) {
    if (localLimits.size>=4096) localLimits.delete(localLimits.keys().next().value);
    window={end:now+60,count:0};
    localLimits.set(key,window);
  }
  return ++window.count>limit;
}

// creator_60d API (/api/gift/*, /api/admin/creator-campaign). promo 경로와 같은 보안 규칙을 따른다.
async function giftRoute(req,env,sql,now,url) {
  if (url.pathname==='/api/admin/creator-campaign') return adminCampaign(req,env,sql,now);
  if (url.pathname==='/api/gift/info') {
    if (req.method!=='GET') return bad(405);
    const ip=req.headers.get('CF-Connecting-IP');
    if (ip && await overLimit(env.VIP_SHARED_IP_LIMIT,'giftinfo:ip:'+hash(ip),now,600)) {
      return reply({code:'VIP_RATE_LIMIT'},429,{'Retry-After':'60'});
    }
    return giftInfo(req,env,sql,now,url);
  }
  if (req.method!=='POST') return bad(405);
  if (req.headers.get('Origin') && req.headers.get('Origin')!==url.origin) return bad(403);
  if (!/^application\/json\b/i.test(req.headers.get('content-type')||'')) return bad(415);
  const data=await req.text();
  if (data.length>2048) return bad(413);
  let body;
  try { body=JSON.parse(data); } catch { body={}; }
  return giftClaim(env,sql,now,body||{},req.headers.get('CF-Connecting-IP'),{sendMail:sendVerification, overLimit});
}

export async function handle(req,env,time) {
  const clock=()=>time??Math.floor(Date.now()/1000);
  const now=clock();
  const url=new URL(req.url);
  if (url.hostname==='gameok.net' && /^\/vip\/?$/.test(url.pathname)) {
    const code=url.searchParams.get('c');
    return new Response(null,{status:302,headers:{Location:'https://korenart.kr/play/vip/'+(/^\d{6}$/.test(code)?'#c='+code:''),
      'Cache-Control':'no-store','Referrer-Policy':'no-referrer'}});
  }
  if (url.hostname==='gameok.net' && /^\/gift(?:\/|$)/.test(url.pathname)) return giftRedirect(url);
  const sql=(q,...args)=>env.DB.prepare(q).bind(...args);
  const sid=req.headers.get('cookie')?.match(/(?:^|;\s*)__Host-mang_vip=([a-f0-9]{64})(?:;|$)/)?.[1];
  const session=sid && hash(sid);
  if (url.origin==='https://korenart.kr' && (url.pathname.startsWith('/api/gift/') || url.pathname==='/api/admin/creator-campaign')) {
    return giftRoute(req,env,sql,now,url);
  }
  if (url.origin==='https://korenart.kr' && !/^\/api\/(?:promo|gift|admin)\//.test(url.pathname)) {
    return vipPage(req,env,sql,session,now);
  }
  const op=url.pathname.match(/^\/api\/promo\/(issue|revoke|status|redeem|pdf-download|catalog|snacks)$/)?.[1];
  if (!op || url.origin!=='https://korenart.kr') return bad(404);
  if ((req.method==='GET' && (op==='status'||op==='catalog')) || (op==='snacks' && req.method==='POST')) {
    const ip=req.headers.get('CF-Connecting-IP');
    // Do not pool mobile subscribers under the anonymous IP budget. Keep
    // a higher safety ceiling for clients rotating arbitrary cookie values.
    const limited=session
      ? await overLimit(env.VIP_RATE_LIMIT,op+':session:'+session,now) ||
        (ip && await overLimit(env.VIP_SHARED_IP_LIMIT,op+':shared:'+hash(ip),now,600))
      : ip && await overLimit(env.VIP_RATE_LIMIT,op+':ip:'+hash(ip),now);
    if (limited) {
      return reply({code:'VIP_RATE_LIMIT'},429,{'Retry-After':'60'});
    }
  }
  if (op==='catalog' && req.method==='GET') {
    if (!session || !await sql('SELECT 1 FROM active_mang_sessions WHERE session=? AND valid_until>?',session,now).first()) return bad(403);
    const {results}=await sql("SELECT book_id,title FROM vip_pdf_catalog WHERE on_sale=1 ORDER BY title LIMIT ?",1000).all();
    return reply({books:results});
  }
  if (op==='status' && req.method==='GET') {
    return sid ? status(sql,sid,now) : reply({vip_tier:'none'});
  }
  if (req.method!=='POST' || op==='status') return bad(405);
  if (op==='issue'||op==='revoke') {
    const key=env.PROMO_ISSUE_SECRET;
    const auth=Buffer.from(req.headers.get('authorization')||'');
    if (!key || Buffer.byteLength(key)<32 || auth.length!==Buffer.byteLength(key)+7 ||
        !timingSafeEqual(auth,Buffer.from('Bearer '+key))) return bad(401);
  } else if (req.headers.get('Origin') && req.headers.get('Origin')!==url.origin) return bad(403);
  if (!/^application\/json\b/i.test(req.headers.get('content-type')||'')) return bad(415);
  const data=await req.text();
  if (data.length>2048) return bad(413);
  let body;
  try { body=JSON.parse(data); } catch { body={}; }
  if (op==='pdf-download'||op==='snacks') {
    if (!session || req.headers.get('Origin')!==url.origin) return bad(403);
    if (op==='pdf-download') return download(env,sql,session,now,month(now),body?.book_id,clock);
    if (!['daily','feed'].includes(body?.action)) return bad();
    const benefit=await snacks(sql,session,now,body.action);
    return benefit?reply(benefit):bad(403);
  }
  if (op!=='redeem') return manage(op,body||{},sql,now);
  const ip=req.headers.get('CF-Connecting-IP');
  if (!ip) return bad(403);
  return redeem(body||{},ip,sql,now,env);
}

export default {
  async fetch(req,env) {
    try { return await handle(req,env); }
    catch(e) {
      if (/VIP_BLOCK|VIP_RATE/.test(e.message)) return reply({ok:false},429,{'Retry-After':e.message.includes('VIP_BLOCK')?'900':'60'});
      if (/VIP_INVALID|UNIQUE constraint/.test(e.message)) return bad(409);
      return bad(503);
    }
  },
  async scheduled(_,env) {
    const now=Math.floor(Date.now()/1000);
    await env.DB.batch([
      env.DB.prepare('DELETE FROM vip_pdf_requests WHERE at<=?').bind(now-86400),
      env.DB.prepare('DELETE FROM attempts WHERE at<=?').bind(now-60),
      env.DB.prepare('DELETE FROM checks WHERE coalesce(valid_until,deadline)<=?').bind(now),
      env.DB.prepare('DELETE FROM guards WHERE (until_at>0 AND until_at<=?) OR (until_at=0 AND failures=0)').bind(now),
      env.DB.prepare('DELETE FROM creator_checks WHERE coalesce(valid_until,deadline)<=?').bind(now)
    ]);
  }
};
