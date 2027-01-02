export async function snacks(sql,session,now,action) {
  const day=Math.floor((now+32400)/86400);
  const result=action==='feed'
    ? await sql(`UPDATE vip_daily_snacks SET remaining=remaining-1 WHERE rowid=(
        SELECT rowid FROM vip_daily_snacks WHERE email=(SELECT email FROM active_mang_sessions WHERE session=? AND valid_until>?) AND remaining>0 ORDER BY kst_day LIMIT 1)
        RETURNING remaining`,session,now).first()
    : await sql(`INSERT OR IGNORE INTO vip_daily_snacks(email,kst_day,remaining)
        SELECT email,?,3 FROM active_mang_sessions WHERE session=? AND valid_until>? RETURNING remaining`,day,session,now).first();
  const balance=await sql(`SELECT coalesce(sum(remaining),0) AS snacks FROM vip_daily_snacks
    WHERE email=(SELECT email FROM active_mang_sessions WHERE session=? AND valid_until>?) GROUP BY email`,session,now).first();
  if (!balance || (action==='feed'&&!result)) return null;
  return {...balance,added:action==='daily'&&result?3:0};
}
