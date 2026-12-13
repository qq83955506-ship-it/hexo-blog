function json(data, status) {
  return new Response(JSON.stringify(data), { status: status || 200, headers: { 'content-type': 'application/json' } });
}
export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const path = url.searchParams.get('path') || '/';
  const { results } = await context.env.COMMENTS_DB
    .prepare('SELECT id, nickname, website, content, location, created_at FROM comments WHERE path = ? ORDER BY id DESC LIMIT 100')
    .bind(path).all();
  return json({ comments: results });
}
export async function onRequestPost(context) {
  let body;
  try { body = await context.request.json(); } catch (e) { return json({ error: '请求格式不对' }, 400); }
  const path = String(body.path || '/').slice(0, 300);
  const nickname = String(body.nickname || '').trim().slice(0, 30);
  const website = String(body.website || '').trim().slice(0, 200);
  const content = String(body.content || '').trim().slice(0, 1000);
  if (!nickname) return json({ error: '昵称必填' }, 400);
  if (!website) return json({ error: '网站必填' }, 400);
  if (!/^https?:\/\/[^\s]+\.[^\s]+/.test(website)) return json({ error: '网站请填完整网址，如 https://example.com' }, 400);
  if (!content) return json({ error: '评论内容不能为空' }, 400);
  const cf = context.request.cf || {};
  const ip = context.request.headers.get('cf-connecting-ip') || '';
  const location = [cf.country, cf.region, cf.city].filter(Boolean).join(' · ');
  const now = new Date().toISOString();
  await context.env.COMMENTS_DB
    .prepare('INSERT INTO comments (path, nickname, website, content, ip, location, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .bind(path, nickname, website, content, ip, location, now).run();
  return json({ ok: true, comment: { nickname, website, content, location, created_at: now } });
}
