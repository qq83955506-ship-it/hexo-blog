export async function onRequest() {
  try {
    const r = await fetch('https://api.zxki.cn/api/sjyy', { headers: { 'User-Agent': 'Mozilla/5.0' } });
    const text = (await r.text()).trim();
    if (!r.ok || !text || text.length > 200) throw new Error('bad');
    return Response.json({ text }, { headers: { 'Cache-Control': 'public, max-age=300' } });
  } catch (e) {
    return Response.json({ text: '' }, { status: 502 });
  }
}
