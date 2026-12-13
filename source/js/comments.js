(function () {
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function build() {
    if (document.querySelector('.blog-comments')) return;
    var isPost = !!document.querySelector('#post');
    var isExtra = /^\/(link|essay)\//.test(location.pathname);
    if (!isPost && !isExtra) return;
    var anchor = document.querySelector('#post') || document.querySelector('#page') || document.querySelector('#content-inner');
    if (!anchor) return;
    var path = location.pathname;
    var el = document.createElement('div');
    el.className = 'blog-comments card-widget';
    el.innerHTML =
      '<div class="bc-head">💬 评论</div>' +
      '<div class="bc-form">' +
      '<div class="bc-row"><input class="bc-nickname" placeholder="昵称 *必填" maxlength="30">' +
      '<input class="bc-website" placeholder="网站 *必填，如 https://example.com" maxlength="200"></div>' +
      '<textarea class="bc-content" placeholder="说点什么…" maxlength="1000" rows="3"></textarea>' +
      '<div class="bc-row bc-captcha-row"><span class="bc-captcha-q">验证码加载中…</span><input class="bc-captcha" placeholder="验证码 *必填" maxlength="6"><button class="bc-captcha-refresh" type="button">换一题</button></div>' +
      '<div class="bc-actions"><span class="bc-msg"></span><button class="bc-submit" type="button">发表评论</button></div></div>' +
      '<div class="bc-list">加载评论中…</div>';
    var pager = anchor.querySelector('.pagination-post');
    if (pager) pager.parentNode.insertBefore(el, pager); else anchor.appendChild(el);
    var list = el.querySelector('.bc-list');
    function render(comments) {
      if (!comments.length) { list.innerHTML = '<div class="bc-empty">还没有评论，来抢沙发吧</div>'; return; }
      list.innerHTML = comments.map(function (c) {
        return '<div class="bc-item"><div class="bc-meta"><a href="' + esc(c.website) + '" target="_blank" rel="nofollow noopener">' + esc(c.nickname) + '</a>' +
          (c.location ? '<span class="bc-loc">📍 ' + esc(c.location) + '</span>' : '') +
          '<span class="bc-time">' + new Date(c.created_at).toLocaleString('zh-CN') + '</span></div>' +
          '<div class="bc-text">' + esc(c.content) + '</div></div>';
      }).join('');
    }
    var captchaToken = '';
    function loadCaptcha() {
      fetch('/api/captcha').then(function (r) { return r.json(); }).then(function (d) {
        el.querySelector('.bc-captcha-q').textContent = '验证码：' + d.question;
        captchaToken = d.token;
      }).catch(function () { el.querySelector('.bc-captcha-q').textContent = '验证码加载失败'; });
    }
    loadCaptcha();
    el.querySelector('.bc-captcha-refresh').onclick = loadCaptcha;
    fetch('/api/comments?path=' + encodeURIComponent(path))
      .then(function (r) { return r.json(); })
      .then(function (d) { render(d.comments || []); })
      .catch(function () { list.textContent = '评论加载失败'; });
    el.querySelector('.bc-submit').onclick = function () {
      var nickname = el.querySelector('.bc-nickname').value.trim();
      var website = el.querySelector('.bc-website').value.trim();
      var content = el.querySelector('.bc-content').value.trim();
      var msg = el.querySelector('.bc-msg');
      if (!nickname) { msg.textContent = '昵称必填'; return; }
      if (!website) { msg.textContent = '网站必填'; return; }
      if (!/^https?:\/\/[^\s]+\.[^\s]+/.test(website)) { msg.textContent = '网站请填完整网址'; return; }
      if (!content) { msg.textContent = '评论内容不能为空'; return; }
      msg.textContent = '提交中…';
      fetch('/api/comments', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ path: path, nickname: nickname, website: website, content: content, captcha: el.querySelector('.bc-captcha').value.trim(), captcha_token: captchaToken })
      }).then(function (r) { return r.json(); }).then(function (d) {
        if (d.error) { msg.textContent = d.error; loadCaptcha(); return; }
        msg.textContent = '发表成功';
        el.querySelector('.bc-content').value = '';
        var captchaToken = '';
    function loadCaptcha() {
      fetch('/api/captcha').then(function (r) { return r.json(); }).then(function (d) {
        el.querySelector('.bc-captcha-q').textContent = '验证码：' + d.question;
        captchaToken = d.token;
      }).catch(function () { el.querySelector('.bc-captcha-q').textContent = '验证码加载失败'; });
    }
    loadCaptcha();
    el.querySelector('.bc-captcha-refresh').onclick = loadCaptcha;
    fetch('/api/comments?path=' + encodeURIComponent(path)).then(function (r) { return r.json(); }).then(function (d2) { render(d2.comments || []); });
      }).catch(function () { msg.textContent = '提交失败，请重试'; });
    };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
  document.addEventListener('pjax:complete', build);
})();
