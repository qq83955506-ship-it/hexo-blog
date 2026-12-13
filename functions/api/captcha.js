async function sign(text) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode('blog-captcha-83955506'), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(text));
  return [...new Uint8Array(sig)].map(b => b.toString(16).padStart(2, '0')).join('');
}
export async function onRequestGet() {
  const a = 2 + Math.floor(Math.random() * 8);
  const b = 2 + Math.floor(Math.random() * 8);
  const exp = Date.now() + 10 * 60 * 1000;
  const token = exp + '.' + await sign(exp + ':' + (a + b));
  return new Response(JSON.stringify({ question: a + ' + ' + b + ' = ?', token }), { headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
}
export { sign };
