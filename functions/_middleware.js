// 极致提速（2026-12-24 用户批准）：HTML 边缘缓存 5 分钟、静态资源长缓存。
// CF Pages 的 _headers 在本站构建里未生效，改用中间件 + Cache API。
export async function onRequest(context) {
  const { request, next } = context;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.pathname.startsWith('/api/') || url.pathname.startsWith('/admin')) {
    return next();
  }
  const cache = caches.default;
  const cacheKey = new Request(url.toString(), { method: 'GET' });
  const hit = await cache.match(cacheKey);
  if (hit) return hit;

  const response = await next();
  if (response.status !== 200) return response;

  const isAsset = /^\/(js|css|images|img)\//.test(url.pathname);
  const headers = new Headers(response.headers);
  headers.set(
    'Cache-Control',
    isAsset
      ? 'public, max-age=86400, stale-while-revalidate=604800'
      : 'public, max-age=0, s-maxage=300, stale-while-revalidate=86400'
  );
  const cached = new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers
  });
  context.waitUntil(cache.put(cacheKey, cached.clone()));
  return cached;
}
