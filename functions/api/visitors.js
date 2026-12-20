// 访客地图：只存国家/省份级聚合计数与约 11km 精度的取整坐标，不存 IP。
// 去重：同一 IP 每天只计一次，存的是 IP 的 SHA-256 哈希（按日），不存原始 IP。
function json(data, status) {
  return new Response(JSON.stringify(data), {
    status: status || 200,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' }
  });
}
async function ensureTable(db) {
  await db.prepare(
    'CREATE TABLE IF NOT EXISTS visitor_geo (' +
    'country TEXT NOT NULL, region TEXT NOT NULL, lat REAL NOT NULL, lon REAL NOT NULL, ' +
    'count INTEGER NOT NULL DEFAULT 0, last_at TEXT, ' +
    'PRIMARY KEY (country, region, lat, lon))'
  ).run();
}
async function list(db) {
  const { results } = await db.prepare(
    'SELECT country, region, lat, lon, count FROM visitor_geo ORDER BY count DESC LIMIT 100'
  ).all();
  const total = results.reduce((s, r) => s + r.count, 0);
  return { total, places: results };
}
export async function onRequestGet(context) {
  await ensureTable(context.env.COMMENTS_DB);
  return json(await list(context.env.COMMENTS_DB));
}
export async function onRequestPost(context) {
  const db = context.env.COMMENTS_DB;
  await ensureTable(db);
  const ua = context.request.headers.get('user-agent') || '';
  if (/bot|crawl|spider|slurp|preview/i.test(ua)) return json(await list(db));
  await db.prepare(
    'CREATE TABLE IF NOT EXISTS visitor_seen (' +
    'day TEXT NOT NULL, hash TEXT NOT NULL, PRIMARY KEY (day, hash))'
  ).run();
  let ip = context.request.headers.get('cf-connecting-ip') || '';
  // IPv6 按 /64 前缀去重：隐私地址在同一 /64 内轮换，整地址哈希拦不住同一访客。
  if (ip.includes(':')) ip = ip.split(':').slice(0, 4).join(':') + '::/64';
  if (ip) {
    const day = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(day + '|' + ip));
    const hash = [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
    const seen = await db.prepare(
      'INSERT OR IGNORE INTO visitor_seen (day, hash) VALUES (?, ?)'
    ).bind(day, hash).run();
    if (!seen.meta || seen.meta.changes === 0) return json({ ...(await list(db)), counted: false });
    await db.prepare("DELETE FROM visitor_seen WHERE day < date(?, '-7 days')").bind(day).run();
  }
  const cf = context.request.cf || {};
  const country = String(cf.country || '').slice(0, 2).toUpperCase();
  const region = String(cf.region || '').slice(0, 40);
  const lat = Math.round(parseFloat(cf.latitude) * 10) / 10;
  const lon = Math.round(parseFloat(cf.longitude) * 10) / 10;
  if (/^[A-Z]{2}$/.test(country) && isFinite(lat) && isFinite(lon)) {
    await db.prepare(
      'INSERT INTO visitor_geo (country, region, lat, lon, count, last_at) VALUES (?, ?, ?, ?, 1, ?) ' +
      'ON CONFLICT(country, region, lat, lon) DO UPDATE SET count = count + 1, last_at = excluded.last_at'
    ).bind(country, region, lat, lon, new Date().toISOString()).run();
  }
  return json({ ...(await list(db)), counted: true });
}
