// creator_60d — 크리에이터 전용 2달(60일) 한정 무료 구독 (PR #179 promo D1 통합 확장).
// 같은 promo_campaigns / promo_claims 원장을 쓰되 plan_type='creator_60d' 로만 격리한다.
// 코드 발급(mang) 경로·PDF 소장 권한·AI 유료 상담과는 서로 참조하지 않는다.
import { Buffer } from 'node:buffer';
import { randomBytes, createHash, timingSafeEqual } from 'node:crypto';

const hash = v => createHash('sha256').update(v).digest('hex');
const secret = () => randomBytes(32).toString('hex');
const DAY = 86400;
const TOKEN_TTL = 900;

export const SLUG_RE = /^[a-z0-9][a-z0-9_-]{0,31}$/;
export const LANGS = ['ko', 'en', 'ja', 'zh', 'de', 'fr', 'es'];
export const RULE22 = Object.freeze({
  ko: '다양한 콘텐츠를 무료로 이용!',
  en: 'Enjoy varied content free!',
  ja: '多彩なコンテンツを無料で利用！',
  zh: '多元內容免費使用！',
  de: 'Vielfältige Inhalte gratis!',
  fr: 'Contenus variés gratuits !',
  es: '¡Contenido variado gratis!'
});
export const PINNED = Object.freeze({ trialDays: 60, registerWindowDays: 30 });
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const reply = (data, status = 200, headers = {}) => Response.json(data, {
  status,
  headers: {
    'Cache-Control': 'private, no-store',
    'Referrer-Policy': 'no-referrer',
    'X-Content-Type-Options': 'nosniff',
    ...headers
  }
});
const bad = (status = 400, code = 'GIFT_BAD_REQUEST') => reply({ ok: false, code }, status);

const CAMPAIGN_SQL = `SELECT c.campaign_id,c.name_json,c.youtube_url,c.subscribers,c.max_claims,c.claimed_count,
  c.first_click_at,c.register_window_days,c.trial_days,c.lang,p.active
  FROM creator_campaigns c
  JOIN promo_campaigns p ON p.id=c.campaign_id AND p.plan_type='creator_60d'
  WHERE c.campaign_id=?`;

function parseName(json) {
  try {
    const v = JSON.parse(json);
    return v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  } catch { return {}; }
}

function normalizeName(name) {
  const ok = s => typeof s === 'string' && s.trim().length > 0 && s.length <= 60 &&
    !/[<>"`\\\u0000-\u001f\u007f]/.test(s);
  const out = {};
  if (typeof name === 'string') {
    if (!ok(name)) return null;
    out.ko = name.trim();
    return out;
  }
  if (!name || typeof name !== 'object' || Array.isArray(name)) return null;
  for (const k of Object.keys(name)) {
    if (!LANGS.includes(k)) return null;
    if (k === 'zh') { /* 7개국 키는 ko/en/ja/zh/de/fr/es 로 통일 */ }
    if (!ok(name[k])) return null;
    out[k] = name[k].trim();
  }
  return Object.keys(out).length ? out : null;
}

function validYouTube(u) {
  if (typeof u !== 'string' || u.length > 200 || /[<>"'`\s\\]/.test(u)) return false;
  let p;
  try { p = new URL(u); } catch { return false; }
  if (p.protocol !== 'https:') return false;
  if (p.username || p.password) return false;
  if (!['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be'].includes(p.hostname)) return false;
  return /^https:\/\/(?:www\.|m\.)?(?:youtube\.com|youtu\.be)\/[A-Za-z0-9_@\-./?=&%#]+$/.test(u);
}

/* ── gameok.net/gift → korenart.kr/play/gift/?c={slug} (쿼리·경로 slug 모두 보존) ── */
export function giftRedirect(url) {
  const m = url.pathname.match(/^\/gift\/([A-Za-z0-9][A-Za-z0-9_-]{0,31})\/?$/);
  const raw = (m ? m[1] : (url.searchParams.get('c') || url.searchParams.get('creator') || '')).toLowerCase();
  const slug = SLUG_RE.test(raw) ? raw : '';
  const out = new URLSearchParams();
  if (slug) out.set('c', slug);
  const lang = url.searchParams.get('lang');
  if (lang && LANGS.includes(lang)) out.set('lang', lang);
  if (url.searchParams.get('preview') === '1') out.set('preview', '1');
  const qs = out.toString();
  return new Response(null, {
    status: 302,
    headers: {
      Location: 'https://korenart.kr/play/gift/' + (qs ? '?' + qs : ''),
      'Cache-Control': 'no-store',
      'Referrer-Policy': 'no-referrer'
    }
  });
}

/* ── GET /api/gift/info?slug={creator} ─────────────────────────────────── */
export async function giftInfo(req, env, sql, now, url) {
  const slug = (url.searchParams.get('slug') || url.searchParams.get('c') || '').toLowerCase();
  if (!SLUG_RE.test(slug)) return bad(404, 'GIFT_NOT_FOUND');
  let row = await sql(CAMPAIGN_SQL, slug).first();
  if (!row) return bad(404, 'GIFT_NOT_FOUND');
  const name = parseName(row.name_json);
  if (row.active !== 1) {
    return reply({
      ok: true, state: 'disabled', slug, name, youtube_url: row.youtube_url, lang: row.lang,
      trial_days: row.trial_days, register_window_days: row.register_window_days, rule22: RULE22
    });
  }
  if (row.first_click_at == null) {
    // 첫 클릭 시각을 D1에 1회만 기록한다(원자적). 이후 모든 조회가 같은 30일 창을 공유한다.
    await sql('UPDATE creator_campaigns SET first_click_at=? WHERE campaign_id=? AND first_click_at IS NULL', now, slug).run();
    row = await sql(CAMPAIGN_SQL, slug).first();
  }
  const first = row.first_click_at ?? now;
  const deadline = first + row.register_window_days * DAY;
  const windowOpen = now < deadline;
  const full = row.claimed_count >= row.max_claims;
  const state = !windowOpen ? 'closed' : full ? 'full' : 'open';
  const remaining = Math.max(0, row.max_claims - row.claimed_count);
  // 잔여 슬롯은 비율만 공개한다(구독자 수·잔여 정수 비공개 → 운영 비밀 보호).
  const remainingPct = row.max_claims > 0 ? Math.round(remaining / row.max_claims * 1000) / 10 : 0;
  const daysLeft = Math.max(0, Math.ceil((deadline - now) / DAY));
  return reply({
    ok: true, state, slug, name,
    youtube_url: row.youtube_url, lang: row.lang,
    trial_days: row.trial_days, register_window_days: row.register_window_days,
    first_click_at: first, register_deadline: deadline, days_left: daysLeft,
    remaining_pct: remainingPct, rule22: RULE22
  });
}

/* ── 이메일 확인 메일 (7개국) ───────────────────────────────────────────── */
const MAIL = {
  ko: { brand: '평생 놀이터', subject: '2달 무료 구독 — 이메일 확인 링크', hello: '아래 링크를 눌러 이메일 확인을 마쳐 주세요. 15분 동안 유효합니다.',
    done: '확인이 끝나면 지금부터 60일(2달) 동안 무료 혜택이 시작돼요. 다양한 콘텐츠를 무료로 이용! 자동결제 0원 — 60일이 지나도 자동으로 결제되지 않아요.',
    ignore: '직접 신청하지 않으셨다면 이 메일을 무시하세요.' },
  en: { brand: 'Daily Playground', subject: 'Your 2 months free — confirm your email', hello: 'Tap the link below to finish confirming your email. It is valid for 15 minutes.',
    done: 'Once confirmed, your 60 days (2 months) of free benefits start right away. Enjoy varied content free! $0 auto-charge — nothing is charged automatically after 60 days.',
    ignore: 'If you did not request this, please ignore this email.' },
  ja: { brand: '毎日あそび場', subject: '2か月無料サブスク — メール確認リンク', hello: '下のリンクを押してメール確認を完了してください。15分間有効です。',
    done: '確認が終わると、今から60日間（2か月）の無料特典が始まります。多彩なコンテンツを無料で利用！自動課金 0円 — 60日が過ぎても自動では課金されません。',
    ignore: 'お心当たりがない場合は、このメールを無視してください。' },
  zh: { brand: '每天遊樂場', subject: '2 個月免費訂閱 — 電子郵件確認連結', hello: '請按下下方連結完成電子郵件確認，15 分鐘內有效。',
    done: '確認完成後，從現在起 60 天（2 個月）免費權益立即開始。多元內容免費使用！自動扣款 NT$0 — 60 天後也不會自動扣款。',
    ignore: '如果不是你本人申請，請忽略這封郵件。' },
  de: { brand: 'Alltags-Spielplatz', subject: '2 Monate gratis — bestätige deine E-Mail', hello: 'Tippe auf den Link unten, um deine E-Mail zu bestätigen. Er ist 15 Minuten gültig.',
    done: 'Nach der Bestätigung starten sofort 60 Tage (2 Monate) Gratis-Vorteile. Vielfältige Inhalte gratis! 0 € automatische Abbuchung — nach 60 Tagen wird nichts automatisch abgebucht.',
    ignore: 'Wenn du das nicht selbst angefordert hast, ignoriere diese E-Mail einfach.' },
  fr: { brand: 'Mon Terrain de Jeu', subject: '2 mois gratuits — confirme ton e-mail', hello: 'Appuie sur le lien ci-dessous pour confirmer ton e-mail. Il est valable 15 minutes.',
    done: 'Une fois confirmé, tes 60 jours (2 mois) d’avantages gratuits commencent tout de suite. Contenus variés gratuits ! 0 € de prélèvement automatique — rien n’est prélevé automatiquement après 60 jours.',
    ignore: 'Si tu n’es pas à l’origine de cette demande, ignore cet e-mail.' },
  es: { brand: 'Patio diario', subject: '2 meses gratis — confirma tu correo', hello: 'Pulsa el enlace de abajo para terminar de confirmar tu correo. Es válido durante 15 minutos.',
    done: 'Al confirmar, empiezan ahora mismo tus 60 días (2 meses) de ventajas gratis. ¡Contenido variado gratis! 0 € de cargo automático — no se cobra nada automáticamente al pasar los 60 días.',
    ignore: 'Si no lo pediste tú, ignora este correo.' }
};

function buildMail(email, lang, slug, token, nameJson) {
  const T = MAIL[lang] || MAIL.ko;
  const name = parseName(nameJson);
  const ch = name[lang] || name.ko || name.en || slug;
  const link = 'https://korenart.kr/play/gift/?c=' + encodeURIComponent(slug) + '&verify=' + token;
  return {
    to: [email],
    from: 'help@korenart.kr',
    subject: T.subject,
    text: ch + '\n\n' + T.hello + '\n' + link + '\n\n' + T.done + '\n\n' + T.ignore + '\n— ' + T.brand + ' · gameok.net'
  };
}

/* ── POST /api/gift/claim ──────────────────────────────────────────────── */
export async function giftClaim(env, sql, now, body, ip, ctx) {
  if (ip && await ctx.overLimit(env.VIP_SHARED_IP_LIMIT, 'giftclaim:ip:' + hash(ip), now, 600)) {
    return reply({ ok: false, code: 'VIP_RATE_LIMIT' }, 429, { 'Retry-After': '60' });
  }
  if (Object.hasOwn(body, 'token')) return verifyClaim(env, sql, now, body, ctx);
  return requestClaim(env, sql, now, body, ctx);
}

async function requestClaim(env, sql, now, body, ctx) {
  const slug = typeof body.slug === 'string' ? body.slug.toLowerCase() : '';
  if (!SLUG_RE.test(slug)) return bad(404, 'GIFT_NOT_FOUND');
  const email = String(body.email ?? '').trim().toLowerCase();
  if (email.length > 254 || !EMAIL_RE.test(email)) return bad(400, 'GIFT_EMAIL_INVALID');
  const lang = LANGS.includes(body.lang) ? body.lang : 'ko';
  // PR #179 attempts 슬라이딩 창·잠금 트리거를 그대로 재사용하되, 키를 IP가 아닌
  // 이메일 해시로 잡아 통신사 공유 IP(CGNAT) 시청자끼리 서로 잠기지 않게 한다.
  const mailKey = 'gift:mail:' + hash(email);
  const admitted = await sql(`INSERT INTO attempts(ip,mail,at,ok)
    SELECT ?,?,?, EXISTS(SELECT 1 FROM creator_campaigns c
      JOIN promo_campaigns p ON p.id=c.campaign_id AND p.plan_type='creator_60d' AND p.active=1
      WHERE c.campaign_id=? AND c.claimed_count < c.max_claims
        AND c.first_click_at IS NOT NULL AND ? < c.first_click_at + c.register_window_days*86400)
    RETURNING ok`, mailKey, mailKey, now, slug, now).first();
  const row = await sql(CAMPAIGN_SQL, slug).first();
  if (!row || row.active !== 1) return bad(404, 'GIFT_NOT_FOUND');
  const first = row.first_click_at;
  if (first == null || !(now < first + row.register_window_days * DAY)) return bad(409, 'GIFT_WINDOW_CLOSED');
  if (row.claimed_count >= row.max_claims) return bad(409, 'GIFT_FULL');
  if (!admitted || admitted.ok !== 1) return bad(409, 'GIFT_CLOSED');
  const dup = await sql('SELECT 1 AS x FROM promo_claims WHERE campaign_id=? AND user_email_normalized=?', slug, email).first();
  if (dup) return bad(409, 'GIFT_ALREADY_CLAIMED');
  const token = secret();
  await sql('DELETE FROM creator_checks WHERE campaign_id=? AND email=? AND session IS NULL', slug, email).run();
  await sql('INSERT INTO creator_checks(digest,campaign_id,email,deadline) VALUES(?,?,?,?)', hash(token), slug, email, now + TOKEN_TTL).run();
  const sent = await ctx.sendMail(env, buildMail(email, lang, slug, token, row.name_json));
  if (sent === false) return bad(503, 'GIFT_MAIL_FAILED');
  return reply({ ok: true, pending: true, expires_in: TOKEN_TTL }, 202);
}

async function verifyClaim(env, sql, now, body, ctx) {
  const token = typeof body.token === 'string' ? body.token : '';
  if (!/^[a-f0-9]{64}$/.test(token)) return bad(400, 'GIFT_TOKEN_INVALID');
  const digest = hash(token);
  const check = await sql('SELECT campaign_id,email FROM creator_checks WHERE digest=? AND deadline>? AND session IS NULL', digest, now).first();
  if (!check) return bad(400, 'GIFT_TOKEN_INVALID');
  const row = await sql(CAMPAIGN_SQL, check.campaign_id).first();
  if (!row || row.active !== 1) return bad(409, 'GIFT_CLOSED');
  const first = row.first_click_at;
  if (first == null || !(now < first + row.register_window_days * DAY)) return bad(409, 'GIFT_WINDOW_CLOSED');
  const dup = await sql('SELECT 1 AS x FROM promo_claims WHERE campaign_id=? AND user_email_normalized=?', check.campaign_id, check.email).first();
  if (dup) return bad(409, 'GIFT_ALREADY_CLAIMED');
  const session = secret();
  const sessionHash = hash(session);
  const expiresAt = now + row.trial_days * DAY;
  // 한도 차감·중복 차단·권한 생성을 D1 batch(트랜잭션)로 묶는다. claimed_count<max_claims 조건이
  // INSERT 문 안에 있어 동시 요청에서도 초과 발급은 0건이다.
  const claim = env.DB.prepare(`INSERT INTO promo_claims(campaign_id,user_email_normalized,code)
    SELECT cc.campaign_id, ?, NULL FROM creator_campaigns cc
    JOIN promo_campaigns p ON p.id=cc.campaign_id AND p.plan_type='creator_60d' AND p.active=1
    WHERE cc.campaign_id=? AND cc.claimed_count < cc.max_claims
      AND cc.first_click_at IS NOT NULL AND ? < cc.first_click_at + cc.register_window_days*86400
      AND NOT EXISTS(SELECT 1 FROM promo_claims x WHERE x.campaign_id=cc.campaign_id AND x.user_email_normalized=?)
    `).bind(check.email, check.campaign_id, now, check.email);
  const grant = env.DB.prepare(`INSERT OR IGNORE INTO creator_grants(campaign_id,email,claimed_at,expires_at)
    SELECT ?,?,?,? WHERE EXISTS(SELECT 1 FROM promo_claims WHERE campaign_id=? AND user_email_normalized=?)`)
    .bind(check.campaign_id, check.email, now, expiresAt, check.campaign_id, check.email);
  const activate = env.DB.prepare(`UPDATE creator_checks SET session=?, valid_until=?
    WHERE digest=? AND deadline>? AND session IS NULL
      AND EXISTS(SELECT 1 FROM creator_grants WHERE campaign_id=? AND email=? AND claimed_at=?)`)
    .bind(sessionHash, expiresAt, digest, now, check.campaign_id, check.email, now);
  if (typeof env.DB.batch === 'function') await env.DB.batch([claim, grant, activate]);
  else { await claim.run(); await grant.run(); await activate.run(); }
  const saved = await sql('SELECT claimed_at,expires_at FROM creator_grants WHERE campaign_id=? AND email=?', check.campaign_id, check.email).first();
  if (!saved) {
    const after = await sql(CAMPAIGN_SQL, check.campaign_id).first();
    if (after && after.first_click_at != null && !(now < after.first_click_at + after.register_window_days * DAY)) return bad(409, 'GIFT_WINDOW_CLOSED');
    if (after && after.claimed_count >= after.max_claims) return bad(409, 'GIFT_FULL');
    return bad(409, 'GIFT_ALREADY_CLAIMED');
  }
  const live = await sql('SELECT 1 AS x FROM creator_checks WHERE digest=? AND session=?', digest, sessionHash).first();
  if (!live) return bad(400, 'GIFT_TOKEN_INVALID');
  return reply({
    ok: true, granted: true, vip_tier: 'creator_60d', slug: check.campaign_id, email: check.email,
    claimed_at: saved.claimed_at, expires_at: saved.expires_at,
    days_left: Math.max(0, Math.ceil((saved.expires_at - now) / DAY))
  }, 200, {
    'Set-Cookie': '__Host-mang_vip=' + session + '; Path=/; Max-Age=' + (row.trial_days * DAY) + '; HttpOnly; Secure; SameSite=Lax'
  });
}

/* ── POST /api/admin/creator-campaign ─────────────────────────────────── */
export async function adminCampaign(req, env, sql, now) {
  if (req.method !== 'POST') return reply({ ok: false }, 405);
  const key = env.PROMO_ISSUE_SECRET;
  const auth = Buffer.from(req.headers.get('authorization') || '');
  if (!key || Buffer.byteLength(key) < 32 || auth.length !== Buffer.byteLength(key) + 7 ||
      !timingSafeEqual(auth, Buffer.from('Bearer ' + key))) return reply({ ok: false }, 401);
  if (!/^application\/json\b/i.test(req.headers.get('content-type') || '')) return reply({ ok: false }, 415);
  const data = await req.text();
  if (data.length > 4096) return reply({ ok: false }, 413);
  let body;
  try { body = JSON.parse(data); } catch { return bad(400, 'GIFT_BAD_JSON'); }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return bad(400, 'GIFT_BAD_REQUEST');
  const slug = typeof body.slug === 'string' ? body.slug : '';
  if (!SLUG_RE.test(slug)) return bad(400, 'GIFT_SLUG_INVALID');
  const name = normalizeName(body.name);
  if (!name) return bad(400, 'GIFT_NAME_INVALID');
  if (!validYouTube(body.youtube_url)) return bad(400, 'GIFT_YOUTUBE_INVALID');
  const subscribers = body.subscribers;
  if (!Number.isSafeInteger(subscribers) || subscribers < 0 || subscribers > 50_000_000) return bad(400, 'GIFT_SUBSCRIBERS_INVALID');
  if (body.max_claims !== undefined && body.max_claims !== subscribers) return bad(400, 'GIFT_MAX_CLAIMS_MUST_EQUAL_SUBSCRIBERS');
  if (body.trial_days !== undefined && body.trial_days !== PINNED.trialDays) return bad(400, 'GIFT_TRIAL_DAYS_FIXED_60');
  if (body.register_window_days !== undefined && body.register_window_days !== PINNED.registerWindowDays) return bad(400, 'GIFT_WINDOW_DAYS_FIXED_30');
  const lang = body.lang === undefined ? 'ko' : body.lang;
  if (!LANGS.includes(lang)) return bad(400, 'GIFT_LANG_INVALID');
  const active = body.active === undefined ? true : body.active;
  if (typeof active !== 'boolean') return bad(400, 'GIFT_ACTIVE_INVALID');
  const existing = await sql('SELECT id,plan_type FROM promo_campaigns WHERE id=?', slug).first();
  if (existing && existing.plan_type !== 'creator_60d') return bad(409, 'GIFT_SLUG_RESERVED');
  const prev = existing ? await sql('SELECT claimed_count FROM creator_campaigns WHERE campaign_id=?', slug).first() : null;
  if (prev && subscribers < prev.claimed_count) return bad(409, 'GIFT_LIMIT_BELOW_CLAIMED');
  const nameJson = JSON.stringify(name);
  if (!existing) {
    const insCampaign = env.DB.prepare(`INSERT INTO promo_campaigns(id,plan_type,active) VALUES(?,'creator_60d',?)`).bind(slug, active ? 1 : 0);
    const insCreator = env.DB.prepare(`INSERT INTO creator_campaigns(campaign_id,campaign_type,name_json,youtube_url,subscribers,max_claims,claimed_count,register_window_days,trial_days,lang,created_at,updated_at)
      VALUES(?,'creator_60d',?,?,?,?,0,?,?,?,?,?)`)
      .bind(slug, nameJson, body.youtube_url, subscribers, subscribers, PINNED.registerWindowDays, PINNED.trialDays, lang, now, now);
    if (typeof env.DB.batch === 'function') await env.DB.batch([insCampaign, insCreator]);
    else { await insCampaign.run(); await insCreator.run(); }
  } else {
    const updCampaign = env.DB.prepare(`UPDATE promo_campaigns SET active=? WHERE id=? AND plan_type='creator_60d'`).bind(active ? 1 : 0, slug);
    const updCreator = env.DB.prepare(`UPDATE creator_campaigns SET name_json=?,youtube_url=?,subscribers=?,max_claims=?,lang=?,updated_at=? WHERE campaign_id=?`)
      .bind(nameJson, body.youtube_url, subscribers, subscribers, lang, now, slug);
    if (typeof env.DB.batch === 'function') await env.DB.batch([updCampaign, updCreator]);
    else { await updCampaign.run(); await updCreator.run(); }
  }
  const saved = await sql(CAMPAIGN_SQL, slug).first();
  return reply({
    ok: true, created: !existing, slug, campaign_type: 'creator_60d', active,
    name, youtube_url: body.youtube_url, lang,
    trial_days: PINNED.trialDays, register_window_days: PINNED.registerWindowDays,
    subscribers, max_claims: subscribers,
    claimed_count: saved ? saved.claimed_count : 0,
    first_click_at: saved ? saved.first_click_at : null,
    info_url: 'https://gameok.net/gift?c=' + slug
  }, existing ? 200 : 201);
}
