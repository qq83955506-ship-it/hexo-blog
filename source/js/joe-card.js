/* 博主卡片配置：改这里换头像框/挂件/形状/统计项 */
window.JOE_CARD = {
  name: '楠神的blog',
  motto: '欲买桂花同载酒，终不似少年游',
  avatar: 'https://q1.qlogo.cn/g?b=qq&nk=83955506&s=640',
  cover: '/images/card-bg.jpg',
  avatar_shape: 'circle',        // circle 圆形 / rounded 圆角矩形
  avatar_frame: 'gufeng',        // 头像框，'0' 为无，见下方 FRAMES
  avatar_pendant: '0',           // 头像挂件，'0' 为无，见下方 WIDGETS
  level: true,                   // 博主等级标识
  daily_quote: false,            // 签名为空时显示每日一句
  stats: 'category-tag-post',    // category-tag-post / category-tag-comment / category-post-comment / tag-post-comment
  ribbons: true,                 // 悬停彩带
  picker: true,                  // 卡片底部显示头像框/挂件切换器（选好后把值填回上面并关掉）
  social: [
    { platform: 'github', url: 'https://github.com/qq83955506-ship-it', icon: 'anzhiyu-icon-github' },
    { platform: 'email', url: 'mailto:qq83955506@gmail.com', icon: 'anzhiyu-icon-envelope' }
  ]
};
(function () {
  var FRAMES = ['0','rainbow-girl','honor-light','bird-girl','purple-crystal','flower-ring','lantern-cloud','ease-cloud','festival-luck','happy-mouse','two-mouse','bull-puff','christmas-knot','christmas-ring','santa-claus','cactus','rabbit','gaoda','donut','bat','bilibili','constellation','putin','princess','mangci','maid','orchid','gulu','gufeng'];
  var WIDGETS = ['0','angel','meteor','rain','wing','rotate-heart','fall-in-love','sun-flower','swirl-heart'];
  var c = window.JOE_CARD;
  fetch('/joe-card.json').then(function(r){return r.json()}).then(function(j){Object.assign(c,j);build()}).catch(function(){build()});
  function build() {
    var aside = document.querySelector('#aside-content') || document.querySelector('.aside-content');
    if (!aside || document.querySelector('.joe-card')) return;
    var frame = localStorage.getItem('joe-frame') || c.avatar_frame;
    var pendant = localStorage.getItem('joe-pendant') || c.avatar_pendant;
    var card = document.createElement('div');
    card.className = 'joe-card';
    var motto = c.motto ? '<p class="jc-motto">' + c.motto + '</p>'
      : (c.daily_quote ? '<img height="14" alt="每日一句" src="https://v2.jinrishici.com/one.svg?font-size=14&spacing=2&color=grey">' : '');
    var statsMap = {
      'category-tag-post': [['category','分类数','/categories/'],['tag','标签数','/tags/'],['post','文章数','/archives/']],
      'category-tag-comment': [['category','分类数','/categories/'],['tag','标签数','/tags/'],['comment','评论数','#']],
      'category-post-comment': [['category','分类数','/categories/'],['post','文章数','/archives/'],['comment','评论数','#']],
      'tag-post-comment': [['tag','标签数','/tags/'],['post','文章数','/archives/'],['comment','评论数','#']]
    };
    var items = (statsMap[c.stats] || statsMap['category-tag-post']).map(function (s) {
      return '<a class="item" href="' + s[2] + '"><span class="num" data-jc-stat="' + s[0] + '">-</span><span>' + s[1] + '</span></a>';
    }).join('');
    var social = c.social.map(function (s) {
      return '<a href="' + s.url + '" target="_blank" rel="noopener" title="' + s.platform + '"><i class="' + s.icon + '"></i></a>';
    }).join('');
    card.innerHTML =
      '<img class="jc-cover" src="' + c.cover + '" alt="">' +
      '<div class="jc-user"><div class="jc-avatar-wrap' + (c.avatar_shape === 'rounded' ? ' round' : '') + '">' +
      '<img class="jc-avatar" src="' + c.avatar + '" alt="博主头像">' +
      (frame !== '0' ? '<img class="jc-frame ' + frame + '" src="/images/frame/' + frame + '.webp" alt="">' : '') +
      (pendant !== '0' ? '<img class="jc-widget ' + pendant + '" src="/images/widget/' + pendant + '.webp" alt="">' : '') +
      '</div><a class="jc-name" href="/">' + c.name +
      (c.level ? ' <span class="jc-level" title="博主">👑</span>' : '') + '</a>' + motto + '</div>' +
      '<div class="jc-count">' + items + '</div>' +
      '<div class="jc-social">' + social + '</div>' +
      (c.ribbons ? '<canvas class="jc-ribbons"></canvas>' : '') +
      (c.picker ? '<div class="jc-picker"><select id="jc-frame-sel">' +
        FRAMES.map(function (f) { return '<option value="' + f + '"' + (f === frame ? ' selected' : '') + '>框:' + f + '</option>'; }).join('') +
        '</select> <select id="jc-pendant-sel">' +
        WIDGETS.map(function (w) { return '<option value="' + w + '"' + (w === pendant ? ' selected' : '') + '>挂件:' + w + '</option>'; }).join('') +
        '</select></div>' : '');
    aside.insertBefore(card, aside.firstChild);
    // 统计数：从站内页面数
    fetch('/archives/').then(function (r) { return r.text(); }).then(function (h) {
      var posts = (h.match(/archive-article-title|article-sort-item-title/g) || []).length;
      document.querySelectorAll('[data-jc-stat="post"]').forEach(function (e) { e.textContent = posts || '-'; });
    }).catch(function () {});
    fetch('/categories/').then(function (r) { return r.text(); }).then(function (h) {
      var n = (h.match(/category-list-link/g) || []).length;
      document.querySelectorAll('[data-jc-stat="category"]').forEach(function (e) { e.textContent = n || '-'; });
    }).catch(function () {});
    fetch('/tags/').then(function (r) { return r.text(); }).then(function (h) {
      var n = (h.match(/tag-cloud-list-item|tags-cloud-item/g) || []).length;
      document.querySelectorAll('[data-jc-stat="tag"]').forEach(function (e) { e.textContent = n || '-'; });
    }).catch(function () {});
    document.querySelectorAll('[data-jc-stat="comment"]').forEach(function (e) { e.textContent = '0'; });
    var fs = card.querySelector('#jc-frame-sel'), ps = card.querySelector('#jc-pendant-sel');
    if (fs) fs.onchange = function () { localStorage.setItem('joe-frame', fs.value); location.reload(); };
    if (ps) ps.onchange = function () { localStorage.setItem('joe-pendant', ps.value); location.reload(); };
    // 悬停彩带
    var cv = card.querySelector('.jc-ribbons');
    if (cv) {
      var ctx = cv.getContext('2d'), t = 0, raf;
      function draw() {
        cv.width = card.offsetWidth; cv.height = card.offsetHeight;
        ctx.clearRect(0, 0, cv.width, cv.height);
        for (var i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.strokeStyle = ['rgba(251,108,40,.5)','rgba(66,90,239,.5)','rgba(255,105,180,.5)'][i];
          ctx.lineWidth = 2;
          for (var x = 0; x <= cv.width; x += 4) {
            var y = 30 + i * 18 + Math.sin(x / 28 + t + i) * 10;
            x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        t += 0.06; raf = requestAnimationFrame(draw);
      }
      card.addEventListener('mouseenter', draw);
      card.addEventListener('mouseleave', function () { cancelAnimationFrame(raf); });
    }
  }
  // build 由 fetch 回调触发
  document.addEventListener('pjax:complete', build);
})();
