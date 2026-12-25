// 评论后查看链接：正文 .comment-lock 占位容器，查 Twikoo 本页评论，
// 与本地保存的昵称/邮箱匹配上才还原链接（纯前端，防君子不防小人）
(function () {
  var API = 'https://twikoo.83955506.xyz/';

  // 紧凑 md5（与 Twikoo mailMd5 口径一致：邮箱 trim+小写后 md5）
  function md5(s) {
    function rl(n, c) { return (n << c) | (n >>> (32 - c)); }
    function add(x, y) {
      var l = (x & 0xffff) + (y & 0xffff), m = (x >> 16) + (y >> 16) + (l >> 16);
      return (m << 16) | (l & 0xffff);
    }
    var K = [], i;
    for (i = 0; i < 64; i++) K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296);
    var S = [7,12,17,22,7,12,17,22,7,12,17,22,7,12,17,22,
             5,9,14,20,5,9,14,20,5,9,14,20,5,9,14,20,
             4,11,16,23,4,11,16,23,4,11,16,23,4,11,16,23,
             6,10,15,21,6,10,15,21,6,10,15,21,6,10,15,21];
    var bytes = unescape(encodeURIComponent(s)), words = [];
    for (i = 0; i < bytes.length; i++) words[i >> 2] |= bytes.charCodeAt(i) << ((i % 4) * 8);
    words[bytes.length >> 2] |= 0x80 << ((bytes.length % 4) * 8);
    words[(((bytes.length + 8) >> 6) << 4) + 14] = bytes.length * 8;
    var a0 = 0x67452301, b0 = 0xefcdab89, c0 = 0x98badcfe, d0 = 0x10325476;
    for (var w = 0; w < words.length; w += 16) {
      var A = a0, B = b0, C = c0, D = d0;
      for (i = 0; i < 64; i++) {
        var F, g;
        if (i < 16) { F = (B & C) | (~B & D); g = i; }
        else if (i < 32) { F = (D & B) | (~D & C); g = (5 * i + 1) % 16; }
        else if (i < 48) { F = B ^ C ^ D; g = (3 * i + 5) % 16; }
        else { F = C ^ (B | ~D); g = (7 * i) % 16; }
        var tmp = D; D = C; C = B;
        B = add(B, rl(add(add(A, F), add(K[i], words[w + g] | 0)), S[i]));
        A = tmp;
      }
      a0 = add(a0, A); b0 = add(b0, B); c0 = add(c0, C); d0 = add(d0, D);
    }
    return [a0, b0, c0, d0].map(function (n) {
      var out = '';
      for (var j = 0; j < 4; j++) out += ('0' + ((n >> (j * 8)) & 0xff).toString(16)).slice(-2);
      return out;
    }).join('');
  }

  function localMeta() {
    try { return JSON.parse(localStorage.getItem('twikoo') || 'null') || {}; }
    catch (e) { return {}; }
  }

  function matches(c, meta, mailMd5) {
    if (mailMd5 && c.mailMd5 === mailMd5) return true;
    if (meta.nick && c.nick === meta.nick && meta.link && c.link === meta.link) return true;
    return false;
  }

  function flatten(list, out) {
    (list || []).forEach(function (c) {
      out.push(c);
      if (c.replies) flatten(c.replies, out);
    });
    return out;
  }

  function post(body) {
    return fetch(API, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body)
    }).then(function (r) { return r.json(); });
  }

  // 查本页评论（最多翻 5 页），命中本地身份即解锁；博主本人凭近期主楼评论放行
  function check(meta, mailMd5, before, page) {
    var body = { event: 'COMMENT_GET', url: location.pathname };
    if (before) body.before = before;
    return post(body).then(function (d) {
      var list = flatten(d.data, []);
      if (list.some(function (c) { return matches(c, meta, mailMd5); })) return true;
      if (d.more && page < 5 && list.length) {
        var oldest = Math.min.apply(null, list.map(function (c) { return c.created; }));
        return check(meta, mailMd5, oldest, page + 1);
      }
      if (!mailMd5) return false;
      return post({ event: 'GET_RECENT_COMMENTS', pageSize: 20, includeReply: true })
        .then(function (r) {
          return (r.data || []).some(function (c) {
            return c.master && c.mailMd5 === mailMd5;
          });
        }).catch(function () { return false; });
    }).catch(function () { return false; });
  }

  function unlock(el) {
    try {
      var items = JSON.parse(decodeURIComponent(escape(atob(el.dataset.commentLock))));
      el.innerHTML = items.map(function (it) {
        return '<a href="' + it.url + '" target="_blank" rel="noopener">' +
          it.label + '：' + it.url + '</a>';
      }).join('<br>');
      el.dataset.unlocked = '1';
    } catch (e) { /* 编码损坏则保持提示 */ }
  }

  var tries = 0, timer = null;
  function run() {
    var els = document.querySelectorAll('.comment-lock:not([data-unlocked])');
    if (!els.length) return;
    var meta = localMeta();
    if (!meta.nick && !meta.mail) return; // 从未评论过，不发请求
    var mailMd5 = meta.mail ? md5(String(meta.mail).trim().toLowerCase()) : '';
    check(meta, mailMd5, null, 1).then(function (ok) {
      if (ok) {
        els.forEach(unlock);
        if (timer) { clearInterval(timer); timer = null; }
      }
    });
  }

  function start() {
    run();
    // 评论提交后本地身份才写入，短时轮询等解锁（最多约 2 分钟）
    if (timer) clearInterval(timer);
    tries = 0;
    timer = setInterval(function () {
      if (++tries > 30 || !document.querySelector('.comment-lock:not([data-unlocked])')) {
        clearInterval(timer); timer = null; return;
      }
      run();
    }, 4000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
  document.addEventListener('pjax:complete', start);
})();
