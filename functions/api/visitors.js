// 访客地图：聚合计数存 D1（不存 IP）；明细（IP/设备/地区/页面）转发到新加坡访客后台。
// 去重：同一 IP 每天只计一次，存 IP 的 SHA-256 哈希（按日）。
// 防异常：机器人 UA、机房/云厂商 ASN、无前端标记的直连 POST 只记录到后台、不计入地图。
const DATACENTER = /amazon|google|microsoft|azure|alibaba|tencent|oracle|digitalocean|linode|vultr|hetzner|ovh|cloudflare|meta platforms|facebook|akamai|fastly|leaseweb|contabo|choopa|m247|datacamp|hostinger|godaddy/i;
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
function forward(context, payload) {
  const secret = context.env.VISITOR_INGEST_SECRET;
  if (!secret) return;
  const p = fetch('https://sg1.83955506.xyz:888/ingest', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-ingest-secret': secret },
    body: JSON.stringify(payload)
  }).catch(() => {});
  if (context.waitUntil) context.waitUntil(p);
}
export async function onRequestGet(context) {
  await ensureTable(context.env.COMMENTS_DB);
  return json(await list(context.env.COMMENTS_DB));
}
export async function onRequestDelete(context) {
  const secret = context.env.VISITOR_INGEST_SECRET;
  if (!secret || context.request.headers.get('x-ingest-secret') !== secret) return json({ ok: false }, 403);
  await ensureTable(context.env.COMMENTS_DB);
  await context.env.COMMENTS_DB.prepare('DELETE FROM visitor_geo').run();
  return json({ ok: true });
}
export async function onRequestPost(context) {
  const db = context.env.COMMENTS_DB;
  await ensureTable(db);
  const ua = context.request.headers.get('user-agent') || '';
  const cf = context.request.cf || {};
  const ip = context.request.headers.get('cf-connecting-ip') || '';
  let body = {};
  try { body = await context.request.json(); } catch (e) {}
  const asnOrg = String(cf.asOrganization || '');
  let botReason = '';
  if (/bot|crawl|spider|slurp|preview|headless|curl|wget|python|go-http/i.test(ua)) botReason = '机器人UA';
  else if (context.request.headers.get('x-visitor-map') !== '1') botReason = '直连POST';
  else if (DATACENTER.test(asnOrg)) botReason = '机房IP';
  const detail = {
    ip, ua, country: String(cf.country || ''), region: String(cf.region || ''),
    city: String(cf.city || ''), lat: parseFloat(cf.latitude), lon: parseFloat(cf.longitude),
    asn_org: asnOrg, page: String(body.page || ''), referrer: String(body.referrer || ''),
    screen: String(body.screen || ''), lang: String(body.lang || ''),
    counted: false, bot: !!botReason, bot_reason: botReason
  };
  if (botReason) {
    forward(context, detail);
    return json({ ...(await list(db)), counted: false, bot: true });
  }
  await db.prepare(
    'CREATE TABLE IF NOT EXISTS visitor_seen (' +
    'day TEXT NOT NULL, hash TEXT NOT NULL, PRIMARY KEY (day, hash))'
  ).run();
  let dedupIp = ip;
  if (dedupIp.includes(':')) dedupIp = dedupIp.split(':').slice(0, 4).join(':') + '::/64';
  if (dedupIp) {
    const day = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(day + '|' + dedupIp));
    const hash = [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
    const seen = await db.prepare(
      'INSERT OR IGNORE INTO visitor_seen (day, hash) VALUES (?, ?)'
    ).bind(day, hash).run();
    if (!seen.meta || seen.meta.changes === 0) {
      detail.bot_reason = '今日已计过';
      forward(context, detail);
      return json({ ...(await list(db)), counted: false });
    }
    await db.prepare("DELETE FROM visitor_seen WHERE day < date(?, '-7 days')").bind(day).run();
  }
  const country = String(cf.country || '').slice(0, 2).toUpperCase();
  const region = String(cf.region || '').slice(0, 40);
  const lat = Math.round(parseFloat(cf.latitude) * 10) / 10;
  const lon = Math.round(parseFloat(cf.longitude) * 10) / 10;
  if (/^[A-Z]{2}$/.test(country) && isFinite(lat) && isFinite(lon)) {
    await db.prepare(
      'INSERT INTO visitor_geo (country, region, lat, lon, count, last_at) VALUES (?, ?, ?, ?, 1, ?) ' +
      'ON CONFLICT(country, region, lat, lon) DO UPDATE SET count = count + 1, last_at = excluded.last_at'
    ).bind(country, region, lat, lon, new Date().toISOString()).run();
    detail.counted = true;
  }
  forward(context, detail);
  return json({ ...(await list(db)), counted: detail.counted });
}
