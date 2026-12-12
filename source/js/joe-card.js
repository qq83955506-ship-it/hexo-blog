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
  ribbons: true,                 // 悬停飘落红福字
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
