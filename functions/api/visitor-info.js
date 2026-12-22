// 当前访客卡片：用 Cloudflare 边缘节点给出的粗粒度定位（国家/省份/城市级），不存任何数据。
export async function onRequestGet(context) {
  const cf = context.request.cf || {};
  const ip = context.request.headers.get('cf-connecting-ip') || '';
  return new Response(JSON.stringify({
    ip,
    country: cf.country || '',
    region: cf.region || '',
    city: cf.city || '',
    latitude: cf.latitude || '',
    longitude: cf.longitude || ''
  }), {
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' }
  });
}
