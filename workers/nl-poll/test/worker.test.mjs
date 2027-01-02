/* ══════════════════════════════════════════════════════════════════════════
   worker.test.mjs — nl-poll 로컬 단위 테스트 (배포·실발송 0)
   · 런타임: Node 22 + node:sqlite 로 D1 을 실제 SQL 로 흉내낸다(스키마·제약 검증)
   · Resend 는 globalThis.fetch 스텁(요청만 기록 · 네트워크 0)
   · 실행: node --test workers/nl-poll/test/
   ══════════════════════════════════════════════════════════════════════════ */
import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import worker from '../src/index.js';
import { confirmMail, digestMail, page } from '../src/mail.js';

const HERE = dirname(fileURLToPath(import.meta.url));
const DDL = readFileSync(join(HERE, '..', 'migrations', '0001_nl_poll.sql'), 'utf8');

/* 이미 운영 D1(korenart-reviews-db)에 있는 표 2개 — 2027-01-02 sqlite_master 실측과 같은 모양.
   마이그레이션은 이 표들을 새로 만들지 않고 읽고(억제 확인) INSERT OR REPLACE(해지 기록)만 한다. */
const LEGACY = `
CREATE TABLE IF NOT EXISTS unsubscribes (
  email           TEXT PRIMARY KEY,
  unsubscribed_at TEXT NOT NULL,
  source          TEXT NOT NULL DEFAULT 'one_click',
  note            TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS mail_suppressions (
  email      TEXT PRIMARY KEY,
  reason     TEXT NOT NULL DEFAULT 'manual',
  source     TEXT NOT NULL DEFAULT 'manual',
  note       TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT ''
);`;

/* ── D1 흉내 ──────────────────────────────────────────────────────────── */
function makeDB() {
  const db = new DatabaseSync(':memory:');
  db.exec(LEGACY);
  db.exec(DDL);
  function wrap(sql, args) {
    return {
      bind(...a) { return wrap(sql, a); },
      async first(col) {
        const st = db.prepare(sql);
        const r = st.get(...args);
        if (r === undefined || r === null) return null;
        return col ? r[col] : r;
      },
      async all() {
        const st = db.prepare(sql);
        return { results: st.all(...args), success: true, meta: {} };
      },
      async run() {
        const st = db.prepare(sql);
        const info = st.run(...args);
        return { success: true, meta: { changes: Number(info.changes), last_row_id: Number(info.lastInsertRowid) } };
      }
    };
  }
  return {
    prepare(sql) { return wrap(sql, []); },
    async batch(list) { const out = []; for (const s of list) out.push(await s.run()); return out; },
    async exec(sql) { db.exec(sql); return { count: 0, duration: 0 }; },
    raw: db
  };
}

/* ── fetch 스텁 (Resend) ──────────────────────────────────────────────── */
let MAILS = [];
function stubFetch() {
  MAILS = [];
  globalThis.fetch = async (url, init) => {
    MAILS.push({ url: String(url), init, body: JSON.parse((init && init.body) || '{}') });
    return new Response(JSON.stringify({ id: 're_test_' + MAILS.length }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  };
}
stubFetch();
// 테스트마다 메일 스텁 기록을 비운다 (이전 테스트의 MAILS 가 다음 테스트 인덱스를 흔들지 않게).
beforeEach(() => { MAILS = []; });

const ENV = () => ({
  DB: makeDB(),
  RESEND_API_KEY: 're_test_key',
  POLL_SALT: 'test-salt-0123456789abcdef0123456789abcdef',
  NL_PUBLIC_API: 'https://api.example.test/api',
  NL_FROM: 'help@korenart.kr',
  ADMIN_KEY: 'adm-test'
});
const CORS = 'https://korenart.kr';

function req(path, { method = 'GET', body, ip = '203.0.113.7', origin = CORS, headers = {} } = {}) {
  const h = new Headers({ Origin: origin, 'CF-Connecting-IP': ip, ...headers });
  if (body !== undefined) h.set('Content-Type', 'application/json');
  return new Request('https://api.example.test/api' + path, {
    method,
    headers: h,
    body: body === undefined ? undefined : (typeof body === 'string' ? body : JSON.stringify(body))
  });
}
const call = (env, path, opts) => worker.fetch(req(path, opts), env);
async function j(res) { return { status: res.status, body: await res.json() }; }

/* ── 1. 가입 → 더블 옵트인 ─────────────────────────────────────────────── */
test('subscribe: 유효 가입 → 200 pending · D1 1행 · 확인 메일 1통(더블 옵트인)', async () => {
  const env = ENV();
  const r = await j(await call(env, '/nl/subscribe', {
    method: 'POST',
    body: { email: '  Song@Example.COM ', lang: 'ko', source: 'pet-nudge', consent: true, consent_ad: false, topics: ['grants', 'games', 'bogus'] }
  }));
  assert.equal(r.status, 200);
  assert.equal(r.body.ok, true);
  assert.equal(r.body.status, 'pending');
  assert.equal(r.body.mail, 'sent');

  const row = env.DB.raw.prepare('SELECT * FROM nl_subscribers').get();
  assert.equal(row.email, 'song@example.com');
  assert.equal(row.status, 'pending');
  assert.equal(row.lang, 'ko');
  assert.deepEqual(JSON.parse(row.topics_json), ['grants', 'games']);
  assert.ok(row.confirm_token_hash.length === 64, 'confirm 토큰은 SHA-256 해시만 저장');
  assert.ok(row.consent === 1 && row.consent_version.length > 0);
  assert.ok(row.unsub_token.length >= 32);
  assert.ok(row.ip_hash.length === 64 && !/203\.0\.113\.7/.test(row.ip_hash), 'IP 원문 저장 0');

  assert.equal(MAILS.length, 1);
  const m = MAILS[0];
  assert.equal(m.url, 'https://api.resend.com/emails');
  assert.match(m.init.headers.Authorization, /^Bearer re_test_key$/);
  assert.equal(m.body.from, 'help@korenart.kr');
  assert.deepEqual(m.body.to, ['song@example.com']);
  assert.match(m.body.html, /\/nl\/confirm\?t=[0-9a-f]{48}/);
  assert.match(m.body.html, /\/nl\/unsubscribe\?t=[0-9a-f]{40}/);
  assert.match(m.body.headers['List-Unsubscribe'], /^<https:\/\/api\.example\.test\/api\/nl\/unsubscribe\?t=[0-9a-f]{40}>/);
  assert.equal(m.body.headers['List-Unsubscribe-Post'], 'List-Unsubscribe=One-Click');
});

test('subscribe: 동의 없음 · 잘못된 이메일 → 400 (행 생성 0)', async () => {
  const env = ENV();
  let r = await j(await call(env, '/nl/subscribe', { method: 'POST', body: { email: 'a@b.co', consent: false } }));
  assert.equal(r.status, 400); assert.equal(r.body.error.code, 'CONSENT_REQUIRED');
  r = await j(await call(env, '/nl/subscribe', { method: 'POST', body: { email: 'not-mail', consent: true } }));
  assert.equal(r.status, 400); assert.equal(r.body.error.code, 'INVALID_EMAIL');
  assert.equal(env.DB.raw.prepare('SELECT count(*) c FROM nl_subscribers').get().c, 0);
  assert.equal(MAILS.length, 0);
});

test('subscribe: 확인 전 재신청은 같은 응답 + 행 1개 유지(중복 0)', async () => {
  const env = ENV();
  await call(env, '/nl/subscribe', { method: 'POST', body: { email: 'a@b.co', consent: true, lang: 'en' } });
  const r = await j(await call(env, '/nl/subscribe', { method: 'POST', body: { email: 'a@b.co', consent: true, lang: 'en' } }));
  assert.equal(r.status, 200);
  assert.equal(env.DB.raw.prepare('SELECT count(*) c FROM nl_subscribers').get().c, 1);
});

test('subscribe: 레이트 리밋 시간당 5회 → 6번째 429', async () => {
  const env = ENV();
  for (let i = 0; i < 5; i++) {
    const r = await j(await call(env, '/nl/subscribe', { method: 'POST', body: { email: `u${i}@b.co`, consent: true } }));
    assert.equal(r.status, 200, `#${i}`);
  }
  const r = await j(await call(env, '/nl/subscribe', { method: 'POST', body: { email: 'u9@b.co', consent: true } }));
  assert.equal(r.status, 429);
  assert.equal(r.body.error.code, 'RATE_LIMITED');
});

test('confirm: 확인 링크 1회 → active · 재클릭 already · 만료 expired', async () => {
  const env = ENV();
  await call(env, '/nl/subscribe', { method: 'POST', body: { email: 'c@d.co', consent: true, lang: 'ja' } });
  const link = MAILS[0].body.html.match(/https:\/\/api\.example\.test\/api\/nl\/confirm\?t=([0-9a-f]{48})/)[1];

  let res = await call(env, '/nl/confirm?t=' + link);
  let body = await res.text();
  assert.equal(res.status, 200);
  assert.match(body, /確認できました/);
  assert.equal(env.DB.raw.prepare('SELECT status FROM nl_subscribers').get().status, 'active');
  assert.equal(env.DB.raw.prepare('SELECT confirm_token_hash FROM nl_subscribers').get().confirm_token_hash, '', '1회용 → 해시 폐기');

  res = await call(env, '/nl/confirm?t=' + link);
  assert.equal(res.status, 400, '폐기된 토큰은 재사용 불가');

  // 만료 케이스
  await call(env, '/nl/subscribe', { method: 'POST', body: { email: 'e@f.co', consent: true, lang: 'ko' } });
  const link2 = MAILS[1].body.html.match(/(https:\/\/api\.example\.test\/api\/nl\/confirm\?t=[0-9a-f]{48})/)[1];
  env.DB.raw.prepare("UPDATE nl_subscribers SET confirm_expires_at = '2000-01-01T00:00:00Z' WHERE email = 'e@f.co'").run();
  res = await call(env, '/nl/confirm?t=' + link2.split('t=')[1]);
  assert.equal(res.status, 410);
  assert.match(await res.text(), /48시간/);
});

test('unsubscribe: 링크(GET) → unsubscribed + suppressions · One-Click(POST) 200', async () => {
  const env = ENV();
  await call(env, '/nl/subscribe', { method: 'POST', body: { email: 'g@h.co', consent: true, lang: 'en' } });
  const ut = MAILS[0].body.html.match(/\/nl\/unsubscribe\?t=([0-9a-f]{40})/)[1];

  const res = await call(env, '/nl/unsubscribe?t=' + ut);
  assert.equal(res.status, 200);
  assert.match(await res.text(), /Unsubscribed/);
  assert.equal(env.DB.raw.prepare('SELECT status FROM nl_subscribers').get().status, 'unsubscribed');
  assert.equal(env.DB.raw.prepare('SELECT count(*) c FROM mail_suppressions').get().c, 1);
  assert.equal(env.DB.raw.prepare('SELECT count(*) c FROM unsubscribes').get().c, 1);

  const post = await call(env, '/nl/unsubscribe?t=' + ut, { method: 'POST', body: 'List-Unsubscribe=One-Click' });
  assert.equal(post.status, 200);

  // 해지된 주소는 재신청해도 suppressed (되살리지 않음)
  const again = await j(await call(env, '/nl/subscribe', { method: 'POST', body: { email: 'g@h.co', consent: true } }));
  assert.equal(again.body.status, 'suppressed');
});

/* ── 2. 투표 ──────────────────────────────────────────────────────────── */
test('poll: 1일 1표 · 같은 IP 재투표는 changed:false · 원문 IP 0', async () => {
  const env = ENV();
  const day = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
  let r = await j(await call(env, '/poll/vote', { method: 'POST', body: { d: day, q: 0, o: 1 } }));
  assert.equal(r.status, 200);
  assert.equal(r.body.changed, true);
  assert.equal(r.body.counts[1], 1);
  assert.equal(r.body.total, 1);
  assert.equal(r.body.show_percent, false, '20표 미만은 비율 숨김');

  r = await j(await call(env, '/poll/vote', { method: 'POST', body: { d: day, q: 0, o: 2 } }));
  assert.equal(r.body.changed, false);
  assert.equal(r.body.total, 1);
  assert.equal(r.body.counts[2], 0);

  r = await j(await call(env, '/poll/vote', { method: 'POST', body: { d: day, q: 0, o: 2 }, ip: '198.51.100.9' }));
  assert.equal(r.body.changed, true);
  assert.equal(r.body.total, 2);
  assert.equal(r.body.counts[2], 1);

  const seen = env.DB.raw.prepare('SELECT ip_hash FROM poll_seen').all();
  assert.ok(seen.length === 2 && seen.every((x) => x.ip_hash.length === 64));
  assert.ok(!JSON.stringify(seen).includes('203.0.113.7'));
});

test('poll: total<20 → show_percent false / 20 이상 → true', async () => {
  const env = ENV();
  const day = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
  for (let i = 0; i < 20; i++) {
    await call(env, '/poll/vote', { method: 'POST', body: { d: day, q: 3, o: 0 }, ip: `10.0.0.${i}` });
  }
  const r = await j(await call(env, '/poll/summary?d=' + day + '&q=3'));
  assert.equal(r.body.total, 20);
  assert.equal(r.body.show_percent, true);
  assert.equal(r.body.counts[0], 20);
  assert.equal(r.body.min_total, 20);
});

test('poll: 날짜·질문·선택 검증 400 · 다른 날짜 거부', async () => {
  const env = ENV();
  const day = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
  let r = await j(await call(env, '/poll/vote', { method: 'POST', body: { d: '1999-01-01', q: 0, o: 0 } }));
  assert.equal(r.status, 400); assert.equal(r.body.error.code, 'BAD_DAY');
  r = await j(await call(env, '/poll/vote', { method: 'POST', body: { d: day, q: 99, o: 0 } }));
  assert.equal(r.status, 400); assert.equal(r.body.error.code, 'BAD_Q');
  r = await j(await call(env, '/poll/vote', { method: 'POST', body: { d: day, q: 0, o: 9 } }));
  assert.equal(r.status, 400); assert.equal(r.body.error.code, 'BAD_OPT');
});

/* ── 3. CORS · 설정 · 관리자 ──────────────────────────────────────────── */
test('CORS: korenart.kr 만 허용 · OPTIONS 204', async () => {
  const env = ENV();
  const ok = await call(env, '/nl/health');
  assert.equal(ok.headers.get('Access-Control-Allow-Origin'), CORS);
  const bad = await call(env, '/nl/health', { origin: 'https://evil.example' });
  assert.equal(bad.headers.get('Access-Control-Allow-Origin'), null);
  const pre = await call(env, '/nl/subscribe', { method: 'OPTIONS', headers: { 'Access-Control-Request-Method': 'POST' } });
  assert.equal(pre.status, 204);
  assert.equal(pre.headers.get('Access-Control-Allow-Origin'), CORS);
});

test('health: 비밀값 0건(불리언만) · 미설정 시 vote 503', async () => {
  const env = ENV();
  env.POLL_SALT = '';
  const r = await j(await call(env, '/nl/health'));
  assert.equal(r.body.salt, false, 'POLL_SALT 미설정이면 salt:false 를 정직하게 알린다');
  assert.equal(r.body.resend, true);
  const v = await j(await call(env, '/poll/vote', { method: 'POST', body: { q: 0, o: 0 } }));
  assert.equal(v.status, 503);
  const txt = JSON.stringify(r.body);
  assert.ok(!/re_test_key|adm-test/.test(txt));
});

test('digest: ADMIN_KEY 없으면 401 · 기본 dry_run 이면 발송 0', async () => {
  const env = ENV();
  let r = await j(await call(env, '/admin/nl/digest', { method: 'POST', body: { lines: ['a', 'b', 'c'] } }));
  assert.equal(r.status, 401);

  await call(env, '/nl/subscribe', { method: 'POST', body: { email: 'act@x.co', consent: true, lang: 'ko' } });
  const link = MAILS[0].body.html.match(/nl\/confirm\?t=([0-9a-f]{48})/)[1];
  await call(env, '/nl/confirm?t=' + link);
  const before = MAILS.length;

  r = await j(await call(env, '/admin/nl/digest', { method: 'POST', body: { lines: ['1/4 청주시 대출이자', '1/6 충북 자금', '1/15 연말정산'], dry_run: true }, headers: { 'X-Admin-Key': 'adm-test' } }));
  assert.equal(r.body.dry_run, true);
  assert.equal(r.body.candidates, 1);
  assert.equal(r.body.sent, 0);
  assert.equal(MAILS.length, before, 'dry_run 은 실발송 0');

  r = await j(await call(env, '/admin/nl/digest', { method: 'POST', body: { lines: ['a', 'b', 'c'], dry_run: false }, headers: { 'X-Admin-Key': 'adm-test' } }));
  assert.equal(r.body.sent, 1);
  assert.equal(MAILS.length, before + 1);
  assert.match(MAILS[MAILS.length - 1].body.text, /1\. a/);
  assert.match(MAILS[MAILS.length - 1].body.html, /<li[^>]*>a<\/li>/);
});

test('digest: 해지·억제 주소는 발송 대상 0', async () => {
  const env = ENV();
  await call(env, '/nl/subscribe', { method: 'POST', body: { email: 'z@x.co', consent: true } });
  const ut = MAILS[0].body.html.match(/nl\/unsubscribe\?t=([0-9a-f]{40})/)[1];
  await call(env, '/nl/unsubscribe?t=' + ut, { method: 'POST', body: 'List-Unsubscribe=One-Click' });
  const r = await j(await call(env, '/admin/nl/digest', { method: 'POST', body: { lines: ['a', 'b', 'c'] }, headers: { 'X-Admin-Key': 'adm-test' } }));
  assert.equal(r.body.candidates, 0);
});

/* ── 4. 템플릿 7개국 ─────────────────────────────────────────────────── */
test('templates: 7개국 확인 메일·해지 페이지·3줄 소식이 모두 렌더', () => {
  for (const lang of ['ko', 'en', 'ja', 'zh', 'de', 'fr', 'es']) {
    const c = confirmMail({ lang, confirmUrl: 'https://api.example.test/api/nl/confirm?t=abc', unsubUrl: 'https://api.example.test/api/nl/unsubscribe?t=def', email: 'a@b.co', topics: ['grants'] });
    assert.ok(c.subject.length > 3, lang);
    assert.match(c.html, /nl\/confirm\?t=abc/);
    assert.match(c.html, /nl\/unsubscribe\?t=def/);
    assert.match(c.html, /043-716-0278/);
    assert.ok(c.text.includes('https://api.example.test/api/nl/unsubscribe?t=def'));
    const d = digestMail({ lang, lines: ['one', 'two', 'three'], unsubUrl: 'https://api.example.test/api/nl/unsubscribe?t=def', topics: ['games'] });
    assert.match(d.html, /one/);
    const p = page(lang, 'ok');
    assert.match(p, /<html lang=/);
    assert.ok(!/30%|열람권|미션|초대/.test(c.html + d.html + p), '금지 표현 0: ' + lang);
  }
  assert.match(confirmMail({ lang: 'zh', confirmUrl: '#', unsubUrl: '#', email: 'a@b.co', topics: [] }).html, /zh-Hant/);
  assert.match(confirmMail({ lang: 'es', confirmUrl: '#', unsubUrl: '#', email: 'a@b.co', topics: [] }).subject, /Un toque/);
  assert.match(confirmMail({ lang: 'de', confirmUrl: '#', unsubUrl: '#', email: 'a@b.co', topics: [] }).subject, /Einmal bestätigen/);
  assert.match(confirmMail({ lang: 'de', confirmUrl: '#', unsubUrl: '#', email: 'a@b.co', topics: [] }).html, /Bestätigen und News erhalten/);
});

test('router: 모르는 경로 404 · GET subscribe 405 대신 404(라우트 미노출)', async () => {
  const env = ENV();
  const r = await j(await call(env, '/nl/subscribe', { method: 'GET' }));
  assert.equal(r.status, 404);
  const r2 = await j(await call(env, '/nope'));
  assert.equal(r2.status, 404);
  assert.equal(r2.body.error.code, 'NOT_FOUND');
});
