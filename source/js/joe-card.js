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
  fetch('/joe-card.json?t=' + Date.now()).then(function(r){return r.json()}).then(function(j){Object.assign(c,j);build()}).catch(function(){build()});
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
    var ICONS = {
      github: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55v-2.15c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.72-1.54-2.55-.29-5.23-1.28-5.23-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.8 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.25 1.28.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z"/></svg>',
      email: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M2 5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2zm2.3.5L12 12l7.7-6.5zM20 7.3l-8 6.8-8-6.8V19h16z"/></svg>'
    };
    var social = c.social.map(function (s) {
      return '<a href="' + s.url + '" target="_blank" rel="noopener" title="' + s.platform + '">' + (ICONS[s.platform] || s.platform) + '</a>';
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
      (c.picker ? '<div class="jc-picker"><div class="jc-picker-title">头像框预览（点选即换）</div><div class="jc-picker-grid">' +
        FRAMES.map(function (f) { return '<button type="button" class="jc-pick' + (f === frame ? ' active' : '') + '" data-kind="frame" data-val="' + f + '">' + (f === '0' ? '<span class="jc-none">无</span>' : '<img src="/images/frame/' + f + '.webp" alt="' + f + '" loading="lazy">') + '<span>' + f + '</span></button>'; }).join('') +
        '</div><div class="jc-picker-title">挂件预览</div><div class="jc-picker-grid">' +
        WIDGETS.map(function (w) { return '<button type="button" class="jc-pick' + (w === pendant ? ' active' : '') + '" data-kind="widget" data-val="' + w + '">' + (w === '0' ? '<span class="jc-none">无</span>' : '<img src="/images/widget/' + w + '.webp" alt="' + w + '" loading="lazy">') + '<span>' + w + '</span></button>'; }).join('') +
        '</div></div>' : '');
    aside.insertBefore(card, aside.firstChild);
    // 统计数：从站内页面数
    fetch('/archives/').then(function (r) { return r.text(); }).then(function (h) {
      var posts = (h.match(/archive-article-title|article-sort-item-title/g) || []).length;
      document.querySelectorAll('[data-jc-stat="post"]').forEach(function (e) { e.textContent = posts || '-'; });
    }).catch(function () {});
    fetch('/categories/').then(function (r) { return r.text(); }).then(function (h) {
      var n = new Set(h.match(/href="\/categories\/[^"\/]+\//g) || []).size;
      document.querySelectorAll('[data-jc-stat="category"]').forEach(function (e) { e.textContent = n || '-'; });
    }).catch(function () {});
    fetch('/tags/').then(function (r) { return r.text(); }).then(function (h) {
      var n = new Set(h.match(/href="\/tags\/[^"\/]+\//g) || []).size;
      document.querySelectorAll('[data-jc-stat="tag"]').forEach(function (e) { e.textContent = n || '-'; });
    }).catch(function () {});
    document.querySelectorAll('[data-jc-stat="comment"]').forEach(function (e) { e.textContent = '0'; });
    card.querySelectorAll('.jc-pick').forEach(function (b) {
      b.onclick = function () { localStorage.setItem(b.dataset.kind === 'frame' ? 'joe-frame' : 'joe-pendant', b.dataset.val); location.reload(); };
    });
    // 悬停飘落红福字
    var cv = card.querySelector('.jc-ribbons');
    if (cv) {
      var ctx = cv.getContext('2d'), raf, parts = [], running = false;
      function spawn() {
        return { x: Math.random() * cv.width, y: -24, s: 13 + Math.random() * 15,
                 vy: 0.7 + Math.random() * 1.3, vx: (Math.random() - 0.5) * 0.7,
                 r: (Math.random() - 0.5) * 0.9, vr: (Math.random() - 0.5) * 0.03,
                 a: 0.55 + Math.random() * 0.45, ph: Math.random() * 6.28 };
      }
      function draw() {
        ctx.clearRect(0, 0, cv.width, cv.height);
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        parts.forEach(function (p, i) {
          p.y += p.vy; p.x += p.vx + Math.sin(p.ph += 0.03) * 0.5; p.r += p.vr;
          if (p.y > cv.height + 24) parts[i] = spawn();
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
          ctx.font = 'bold ' + p.s + 'px "KaiTi","STKaiti",serif';
          ctx.fillStyle = 'rgba(200,22,22,' + p.a + ')';
          ctx.shadowColor = 'rgba(255,180,0,.65)'; ctx.shadowBlur = 3;
          ctx.fillText('福', 0, 0); ctx.restore();
        });
        if (running) raf = requestAnimationFrame(draw);
      }
      card.addEventListener('mouseenter', function () {
        cv.width = card.offsetWidth; cv.height = card.offsetHeight;
        if (!parts.length) for (var i = 0; i < 26; i++) { var p = spawn(); p.y = Math.random() * cv.height; parts.push(p); }
        running = true; draw();
      });
      card.addEventListener('mouseleave', function () { running = false; cancelAnimationFrame(raf); ctx.clearRect(0, 0, cv.width, cv.height); });
    }
  }
  // build 由 fetch 回调触发
  document.addEventListener('pjax:complete', build);
})();
