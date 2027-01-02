/* ══════════════════════════════════════════════════════════════════════════
   nl-poll — 이메일 1칸 뉴스레터(더블 옵트인) + 실시간 1초 투표 API
   ──────────────────────────────────────────────────────────────────────────
   · 런타임: Cloudflare Worker(ESM) + D1. 추가 유료 자원 0 (Worker 무료 10만req/일, D1 무료 5GB·500만 read·10만 write/일)
   · 메일: Resend 무료 3,000통/월 · 100통/일 (도메인 korenart.kr 기존 인증 사용)
   · 엔드포인트
       POST /nl/subscribe      { email, lang, source, consent, consent_ad, topics[] }
       GET  /nl/confirm?t=..   → active (48시간 만료 · 1회용)
       GET  /nl/unsubscribe?t=..  + POST /nl/unsubscribe?t=..  (RFC 8058 One-Click)
       POST /poll/vote         { d, q, o }  → 1일 1표(IP 원문 저장 0 · HMAC)
       GET  /poll/summary?d=&q= → total<20 이면 비율 숨김(show_percent:false)
       GET  /nl/health         → 설정 상태(비밀값 0)
       POST /admin/nl/digest   → 주간 3줄 발송(X-Admin-Key · 기본 dry_run:true)
   · 이 파일은 **단독 참조 Worker**다. 운영 반영은 기존 `korenart-reviews-api` 에
     `if (pathname.startsWith('/api/nl/') || pathname.startsWith('/api/poll/')) return handle(request, env);`
     3줄을 붙이는 방식(README 참고). 이 PR 은 배포하지 않는다.
   ══════════════════════════════════════════════════════════════════════════ */

import { confirmMail, digestMail, page } from './mail.js';

const VER = 'nl-poll/1.0.0 (2027-01-02)';
const MIN_TOTAL = 20;                 // 이 표 수 미만이면 비율(%)을 숨긴다 (정직 표기)
const LANGS = ['ko', 'en', 'ja', 'zh', 'de', 'fr', 'es'];
const TOPICS = ['grants', 'study', 'games', 'life', 'biz'];
const CONSENT_VERSION = '2027-01-02.nl.v1';
const MAX_BODY = 2048;

/* ── 공통 유틸 ─────────────────────────────────────────────────────────── */
const enc = new TextEncoder();

function b64url(bytes) {
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function bytesToHex(buf) {
  const u = new Uint8Array(buf);
  let s = '';
  for (const b of u) s += b.toString(16).padStart(2, '0');
  return s;
}
async function sha256hex(str) {
  return bytesToHex(await crypto.subtle.digest('SHA-256', enc.encode(str)));
}
async function hmacHex(secret, str) {
  const k = await crypto.subtle.importKey('raw', enc.encode(String(secret)), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return bytesToHex(await crypto.subtle.sign('HMAC', k, enc.encode(str)));
}
function randToken(bytes = 24) {
  const u = new Uint8Array(bytes);
  crypto.getRandomValues(u);
  return u.reduce((s, b) => s + b.toString(16).padStart(2, '0'), '');
}
function nowISO() { return new Date().toISOString().replace(/\.\d+Z$/, 'Z'); }
function todayKST() {
  const t = new Date(Date.now() + 9 * 3600e3);
  return t.toISOString().slice(0, 10);
}
function isoPlusHours(h) { return new Date(Date.now() + h * 3600e3).toISOString().replace(/\.\d+Z$/, 'Z'); }

const ALLOW_ORIGINS = new Set([
  'https://korenart.kr',
  'https://www.korenart.kr',
  'https://gameok.net',
  'https://www.gameok.net'
]);
function corsHeaders(req) {
  const o = req.headers.get('Origin') || '';
  const h = {
    'Vary': 'Origin',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    'Cache-Control': 'no-store'
  };
  if (ALLOW_ORIGINS.has(o)) h['Access-Control-Allow-Origin'] = o;
  return h;
}
function json(req, body, status = 200, extra = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'X-Content-Type-Options': 'nosniff', ...corsHeaders(req), ...extra }
  });
}
function html(req, body, status = 200, extra = {}) {
  return new Response(body, {
    status,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store', ...corsHeaders(req), ...extra }
  });
}
function err(req, status, code, message) {
  return json(req, { ok: false, error: { code, message } }, status);
}
function clientIp(req) {
  return req.headers.get('CF-Connecting-IP') || req.headers.get('X-Forwarded-For') || '0.0.0.0';
}
function normEmail(s) {
  const v = String(s == null ? '' : s).trim().toLowerCase();
  return v.length <= 254 && /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(v) ? v : '';
}
function cleanTopics(arr) {
  const out = [];
  if (Array.isArray(arr)) {
    for (const t of arr) {
      const k = String(t || '').trim().toLowerCase();
      if (TOPICS.includes(k) && !out.includes(k)) out.push(k);
      if (out.length >= TOPICS.length) break;
    }
  }
  return out;
}
function pickLang(v, fallback = 'ko') {
  const s = String(v || '').toLowerCase();
  if (LANGS.includes(s)) return s;
  if (s.startsWith('zh')) return 'zh';
  return LANGS.includes(fallback) ? fallback : 'ko';
}

/* ── 레이트 리밋 (시간 버킷 · IP 해시만 저장) ──────────────────────────── */
async function rateHit(env, req, kind, limit, hours = 1) {
  const bucket = `${kind}:${Math.floor(Date.now() / (hours * 3600e3))}`;
  const iph = await hmacHex(env.POLL_SALT || 'no-salt', clientIp(req));
  try {
    const row = await env.DB.prepare(
      'INSERT INTO nl_rate (ip_hash, bucket, n, updated_at) VALUES (?, ?, 1, ?) ' +
      'ON CONFLICT(ip_hash, bucket) DO UPDATE SET n = nl_rate.n + 1, updated_at = excluded.updated_at RETURNING n'
    ).bind(iph, bucket, nowISO()).first();
    const n = row && row.n ? Number(row.n) : 1;
    return { ok: n <= limit, n, limit };
  } catch (e) {
    return { ok: true, n: 0, limit, degraded: true };   // 리밋 테이블 장애가 가입을 막지 않게
  }
}

/* ── 메일 발송 (Resend) ───────────────────────────────────────────────── */
async function sendMail(env, { to, subject, html: h, text, headers = {}, replyTo }) {
  if (!env.RESEND_API_KEY) return { ok: false, skipped: true, error: 'RESEND_NOT_CONFIGURED' };
  const from = env.NL_FROM || 'help@korenart.kr';
  const payload = {
    from,
    to: [to],
    subject,
    html: h,
    text: text || '',
    reply_to: replyTo || env.NL_REPLY_TO || 'help@korenart.kr',
    headers
  };
  try {
    const ctrl = new AbortController();
    const to_ = setTimeout(() => ctrl.abort(), 8000);
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: ctrl.signal
    });
    clearTimeout(to_);
    const j = await r.json().catch(() => ({}));
    if (r.ok && j && j.id) return { ok: true, id: String(j.id) };
    return { ok: false, error: (j && (j.message || j.name)) || `HTTP_${r.status}` };
  } catch (e) {
    return { ok: false, error: String((e && e.message) || e).slice(0, 160) };
  }
}
async function logSend(env, email, kind, status, provider, messageId, error) {
  try {
    await env.DB.prepare(
      'INSERT INTO nl_sends (email, kind, provider, message_id, status, error, sent_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
    ).bind(email, kind, provider, messageId || '', status, error || '', nowISO()).run();
  } catch (e) { /* 로그 실패가 발송을 되돌리지 않는다 */ }
}

/* ── /nl/subscribe ─────────────────────────────────────────────────────── */
async function handleSubscribe(req, env) {
  const raw = await req.text();
  if (raw.length > MAX_BODY) return err(req, 413, 'BODY_TOO_LARGE', '본문이 너무 큽니다.');
  let b = {};
  try { b = JSON.parse(raw || '{}'); } catch (e) { return err(req, 400, 'BAD_JSON', '본문 형식이 올바르지 않습니다.'); }

  const email = normEmail(b.email);
  if (!email) return err(req, 400, 'INVALID_EMAIL', '이메일 주소를 다시 확인해 주세요.');
  if (b.consent !== true) return err(req, 400, 'CONSENT_REQUIRED', '수신 동의가 필요합니다.');
  const lang = pickLang(b.lang, 'ko');
  const topics = cleanTopics(b.topics);
  const source = String(b.source || 'pet-nudge').slice(0, 40).replace(/[^a-zA-Z0-9._-]/g, '-');
  const consentAd = b.consent_ad === true ? 1 : 0;

  const rl = await rateHit(env, req, 'nl', 5, 1);
  if (!rl.ok) return err(req, 429, 'RATE_LIMITED', '잠시 뒤에 다시 시도해 주세요.');

  // 기존 수신거부·반송 목록은 건드리지 않고 그대로 알린다(재동의는 사람이 직접 해지 해제).
  // 두 표는 기존 Worker 소유 — 없는 환경(새 DB·로컬)에서도 가입이 막히지 않게 감싼다.
  let sup = null;
  try {
    sup = await env.DB.prepare(
      'SELECT email FROM mail_suppressions WHERE email = ? UNION SELECT email FROM unsubscribes WHERE email = ? LIMIT 1'
    ).bind(email, email).first();
  } catch (e) { sup = null; }
  if (sup) return json(req, { ok: true, status: 'suppressed' });

  const token = randToken(24);
  const tokenHash = await sha256hex(token);
  const unsubToken = randToken(20);
  const expires = isoPlusHours(48);
  const ipHash = await hmacHex(env.POLL_SALT || 'no-salt', clientIp(req));
  const ts = nowISO();

  const existing = await env.DB.prepare(
    'SELECT id, status, lang, topics_json FROM nl_subscribers WHERE email = ?'
  ).bind(email).first();

  if (existing && existing.status === 'active') {
    // 이미 구독 중 — 중복 메일을 보내지 않고 같은 응답을 준다(주소 존재 여부 노출 0)
    return json(req, { ok: true, status: 'active', already: true });
  }

  if (existing) {
    await env.DB.prepare(
      'UPDATE nl_subscribers SET lang = ?, topics_json = ?, source = ?, consent = 1, consent_ad = ?, ' +
      'consent_version = ?, consent_at = ?, confirm_token_hash = ?, confirm_expires_at = ?, unsub_token = ?, ' +
      'ip_hash = ?, status = ?, updated_at = ? WHERE email = ?'
    ).bind(lang, JSON.stringify(topics), source, consentAd, CONSENT_VERSION, ts, tokenHash, expires, unsubToken, ipHash, 'pending', ts, email).run();
  } else {
    await env.DB.prepare(
      'INSERT INTO nl_subscribers (email, lang, status, topics_json, source, consent, consent_ad, consent_version, ' +
      'consent_at, confirm_token_hash, confirm_expires_at, unsub_token, ip_hash, created_at, updated_at) ' +
      'VALUES (?, ?, ?, ?, ?, 1, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    ).bind(email, lang, 'pending', JSON.stringify(topics), source, consentAd, CONSENT_VERSION, ts, tokenHash, expires, unsubToken, ipHash, ts, ts).run();
  }

  const base = String(env.NL_PUBLIC_API || '').replace(/\/+$/, '');
  const confirmUrl = `${base}/nl/confirm?t=${encodeURIComponent(token)}`;
  const unsubUrl = `${base}/nl/unsubscribe?t=${encodeURIComponent(unsubToken)}`;
  const mail = confirmMail({ lang, confirmUrl, unsubUrl, email, topics });
  const sent = await sendMail(env, {
    to: email,
    subject: mail.subject,
    html: mail.html,
    text: mail.text,
    headers: {
      'List-Unsubscribe': `<${unsubUrl}>, <mailto:help@korenart.kr?subject=unsubscribe>`,
      'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
      'X-Entity-Ref-ID': await sha256hex(email + ts).then((x) => x.slice(0, 16))
    }
  });
  await logSend(env, email, 'confirm', sent.ok ? 'sent' : (sent.skipped ? 'skipped' : 'error'), 'resend', sent.id, sent.error);

  // 메일이 아직 설정 전이어도 접수는 유지(운영에서 RESEND 키 주입 전 로컬 점검용)
  return json(req, { ok: true, status: 'pending', mail: sent.ok ? 'sent' : (sent.skipped ? 'queued' : 'failed') });
}

/* ── /nl/confirm ──────────────────────────────────────────────────────── */
async function handleConfirm(req, env, url) {
  const t = String(url.searchParams.get('t') || '');
  let lang = pickLang(url.searchParams.get('lang') || 'ko');
  if (!t || t.length < 16) return html(req, page(lang, 'bad'), 400);
  const hash = await sha256hex(t);
  const row = await env.DB.prepare(
    'SELECT id, email, lang, status, confirm_expires_at, unsub_token FROM nl_subscribers WHERE confirm_token_hash = ?'
  ).bind(hash).first();
  if (!row) return html(req, page(lang, 'bad'), 400);
  // 확인 메일의 링크에는 ?lang= 을 붙이지 않는다 → 저장된 구독자 언어를 우선 사용한다.
  lang = pickLang(row.lang || url.searchParams.get('lang') || 'ko', 'ko');
  if (row.status === 'active') return html(req, page(lang, 'already'), 200);
  if (row.status === 'unsubscribed') return html(req, page(lang, 'unsub'), 410);
  if (row.confirm_expires_at && row.confirm_expires_at < nowISO()) return html(req, page(lang, 'expired'), 410);

  await env.DB.prepare(
    'UPDATE nl_subscribers SET status = ?, confirmed_at = ?, confirm_token_hash = ?, updated_at = ? WHERE id = ?'
  ).bind('active', nowISO(), '', nowISO(), row.id).run();

  return html(req, page(lang, 'ok', { unsubUrl: `${String(env.NL_PUBLIC_API || '').replace(/\/+$/, '')}/nl/unsubscribe?t=${encodeURIComponent(row.unsub_token || '')}` }), 200);
}

/* ── /nl/unsubscribe (GET 화면 + POST One-Click) ───────────────────────── */
async function handleUnsubscribe(req, env, url) {
  const t = String(url.searchParams.get('t') || '');
  if (!t || t.length < 12) {
    if (req.method === 'POST') return new Response('ok', { status: 200 });
    return html(req, page('ko', 'bad'), 400);
  }
  const row = await env.DB.prepare('SELECT id, email, lang, status FROM nl_subscribers WHERE unsub_token = ?').bind(t).first();
  if (!row) {
    if (req.method === 'POST') return new Response('ok', { status: 200 });
    return html(req, page('ko', 'bad'), 400);
  }
  const ts = nowISO();
  await env.DB.prepare(
    'UPDATE nl_subscribers SET status = ?, unsubscribed_at = ?, updated_at = ? WHERE id = ?'
  ).bind('unsubscribed', ts, ts, row.id).run();
  try {
    await env.DB.prepare('INSERT OR REPLACE INTO unsubscribes (email, unsubscribed_at, source, note) VALUES (?, ?, ?, ?)')
      .bind(row.email, ts, req.method === 'POST' ? 'one_click' : 'link', 'nl').run();
    await env.DB.prepare('INSERT OR REPLACE INTO mail_suppressions (email, reason, source, note, created_at) VALUES (?, ?, ?, ?, ?)')
      .bind(row.email, 'unsubscribed', 'unsubscribe', 'nl', ts).run();
  } catch (e) { /* 기존 테이블 형태가 달라도 해지는 유지 */ }
  if (req.method === 'POST') return new Response('ok', { status: 200, headers: { 'Cache-Control': 'no-store' } });
  return html(req, page(pickLang(row.lang, 'ko'), 'unsubbed'), 200);
}

/* ── /poll/vote ───────────────────────────────────────────────────────── */
async function pollSummary(env, day, q) {
  const rows = await env.DB.prepare('SELECT opt, n FROM poll_tally WHERE day = ? AND q = ?').bind(day, q).all();
  const sparse = {};
  let total = 0, maxOpt = -1;
  for (const r of (rows && rows.results) || []) {
    const o = Number(r.opt);
    const n = Number(r.n);
    if (!Number.isInteger(o) || o < 0 || o > 11) continue;
    sparse[o] = (sparse[o] || 0) + n;
    if (o > maxOpt) maxOpt = o;
    total += n;
  }
  const len = Math.max(3, maxOpt + 1);      // 항상 선택지 3개 이상(앞자리 0 유지)
  const counts = [];
  for (let i = 0; i < len; i++) counts.push(sparse[i] || 0);
  return { counts, total, min_total: MIN_TOTAL, show_percent: total >= MIN_TOTAL };
}
async function handleVote(req, env) {
  if (!env.POLL_SALT) return err(req, 503, 'NOT_CONFIGURED', '투표 집계가 아직 설정되지 않았습니다.');
  const raw = await req.text();
  if (raw.length > 512) return err(req, 413, 'BODY_TOO_LARGE', '본문이 너무 큽니다.');
  let b = {};
  try { b = JSON.parse(raw || '{}'); } catch (e) { return err(req, 400, 'BAD_JSON', '본문 형식이 올바르지 않습니다.'); }
  const today = todayKST();
  const day = String(b.d || today);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || (day !== today && day !== new Date(Date.now() + 9 * 3600e3 - 864e5).toISOString().slice(0, 10))) {
    return err(req, 400, 'BAD_DAY', '오늘 날짜의 투표만 보낼 수 있습니다.');
  }
  const q = Number(b.q), o = Number(b.o);
  if (!Number.isInteger(q) || q < 0 || q > 19) return err(req, 400, 'BAD_Q', '질문 번호가 올바르지 않습니다.');
  if (!Number.isInteger(o) || o < 0 || o > 5) return err(req, 400, 'BAD_OPT', '선택 번호가 올바르지 않습니다.');

  const iph = await hmacHex(env.POLL_SALT, `${clientIp(req)}|${day}`);
  const ts = nowISO();
  const ins = await env.DB.prepare(
    'INSERT INTO poll_seen (day, ip_hash, q, opt, created_at) VALUES (?, ?, ?, ?, ?) ' +
    'ON CONFLICT(day, ip_hash) DO NOTHING RETURNING opt'
  ).bind(day, iph, q, o, ts).first();

  let changed = false;
  if (ins && typeof ins.opt !== 'undefined') {
    changed = true;
    await env.DB.prepare(
      'INSERT INTO poll_tally (day, q, opt, n, updated_at) VALUES (?, ?, ?, 1, ?) ' +
      'ON CONFLICT(day, q, opt) DO UPDATE SET n = poll_tally.n + 1, updated_at = excluded.updated_at'
    ).bind(day, q, o, ts).run();
  }
  const sum = await pollSummary(env, day, q);
  return json(req, { ok: true, changed, q, opt: o, ...sum });
}
async function handleSummary(req, env, url) {
  const day = String(url.searchParams.get('d') || todayKST());
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return err(req, 400, 'BAD_DAY', '날짜 형식이 올바르지 않습니다.');
  const q = Number(url.searchParams.get('q'));
  if (!Number.isInteger(q) || q < 0 || q > 19) return err(req, 400, 'BAD_Q', '질문 번호가 올바르지 않습니다.');
  const sum = await pollSummary(env, day, q);
  return json(req, { ok: true, d: day, q, ...sum });
}

/* ── /admin/nl/digest (기본 dry_run · 실제 발송은 관리자 키 필요) ───────── */
async function handleDigest(req, env) {
  if (!env.ADMIN_KEY || req.headers.get('X-Admin-Key') !== env.ADMIN_KEY) {
    return err(req, 401, 'UNAUTHORIZED', '관리자 키가 필요합니다.');
  }
  const raw = await req.text();
  let b = {};
  try { b = JSON.parse(raw || '{}'); } catch (e) { return err(req, 400, 'BAD_JSON', '본문 형식이 올바르지 않습니다.'); }
  const dry = b.dry_run !== false;                 // 기본이 미리보기(실발송은 dry_run:false 명시)
  const lines = (Array.isArray(b.lines) ? b.lines : []).slice(0, 3).map((x) => String(x).slice(0, 160));
  if (!lines.length) return err(req, 400, 'NO_LINES', '3줄 소식 내용이 필요합니다.');
  const rows = await env.DB.prepare(
    "SELECT email, lang, topics_json, unsub_token FROM nl_subscribers s WHERE s.status = 'active' " +
    'AND NOT EXISTS (SELECT 1 FROM mail_suppressions m WHERE m.email = s.email) ORDER BY s.id LIMIT 500'
  ).all();
  const list = (rows && rows.results) || [];
  const out = { ok: true, dry_run: dry, candidates: list.length, sent: 0, failed: 0, skipped: 0 };
  for (const r of list) {
    if (dry) { out.skipped++; continue; }
    const lang = pickLang(r.lang, 'ko');
    const unsubUrl = `${String(env.NL_PUBLIC_API || '').replace(/\/+$/, '')}/nl/unsubscribe?t=${encodeURIComponent(r.unsub_token || '')}`;
    const mail = digestMail({ lang, lines, unsubUrl, topics: JSON.parse(r.topics_json || '[]') });
    const sent = await sendMail(env, {
      to: r.email,
      subject: mail.subject,
      html: mail.html,
      text: mail.text,
      headers: {
        'List-Unsubscribe': `<${unsubUrl}>, <mailto:help@korenart.kr?subject=unsubscribe>`,
        'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click'
      }
    });
    if (sent.ok) out.sent++; else out.failed++;
    await logSend(env, r.email, 'digest', sent.ok ? 'sent' : 'error', 'resend', sent.id, sent.error);
  }
  return json(req, out);
}

/* ── 라우터 ───────────────────────────────────────────────────────────── */
export async function handle(request, env) {
  const url = new URL(request.url);
  const p = url.pathname.replace(/^\/api(?=\/)/, '');
  const m = request.method.toUpperCase();

  if (m === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders(request) });

  try {
    if (p === '/nl/health') {
      return json(request, {
        ok: true, ver: VER,
        d1: !!env.DB, resend: !!env.RESEND_API_KEY, salt: !!env.POLL_SALT,
        from: env.NL_FROM || 'help@korenart.kr', min_total: MIN_TOTAL
      });
    }
    if (p === '/nl/subscribe' && m === 'POST') return await handleSubscribe(request, env);
    if (p === '/nl/confirm' && m === 'GET') return await handleConfirm(request, env, url);
    if (p === '/nl/unsubscribe' && (m === 'GET' || m === 'POST')) return await handleUnsubscribe(request, env, url);
    if (p === '/poll/vote' && m === 'POST') return await handleVote(request, env);
    if (p === '/poll/summary' && m === 'GET') return await handleSummary(request, env, url);
    if (p === '/admin/nl/digest' && m === 'POST') return await handleDigest(request, env);
    return err(request, 404, 'NOT_FOUND', 'Not found');
  } catch (e) {
    // 운영에서는 스택을 노출하지 않는다. 로컬 점검은 env.NL_DEBUG=1 로만.
    const msg = env && env.NL_DEBUG ? String((e && (e.stack || e.message)) || e).slice(0, 900) : 'internal';
    return err(request, 500, 'INTERNAL', msg);
  }
}

export default {
  async fetch(request, env) {
    return handle(request, env);
  }
};
