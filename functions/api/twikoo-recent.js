// 新评论通知巡检用：转发 Twikoo 最新评论（公开字段），供本机 hook 轮询
export async function onRequestGet() {
  try {
    const resp = await fetch('https://twikoo.83955506.xyz/', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ event: 'GET_RECENT_COMMENTS', pageSize: 20, includeReply: true })
    });
    const data = await resp.json();
    const comments = (data.data || []).map(c => ({
      id: c.id, nick: c.nick, comment: c.comment, url: c.url,
      link: c.link, ipRegion: c.ipRegion, created: c.created, master: c.master
    }));
    return new Response(JSON.stringify({ comments }), {
      headers: { 'content-type': 'application/json', 'cache-control': 'no-store' }
    });
  } catch (e) {
    return new Response(JSON.stringify({ comments: [], error: String(e) }), {
      status: 502, headers: { 'content-type': 'application/json' }
    });
  }
}
