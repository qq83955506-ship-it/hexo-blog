// 全站飘雪特效：雪花大小不一、缓缓飘落带摆动，鼠标划过轻微散开
(function () {
  // 文章页不放特效：Pjax 跳转不重跑脚本，必须动态判当前路径
  function isArticle() { return /^\/\d{4}\/\d{2}\/\d{2}\//.test(location.pathname); }
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var canvas = document.createElement('canvas');
  canvas.id = 'falling-snow';
  // z-index 低于烟花层(99999)，不挡点击/滚动/阅读
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9998;';
  document.body.appendChild(canvas);
  var ctx = canvas.getContext('2d');
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var W = 0, H = 0;
  var flakes = [];
  var raf = null;
  var mouse = { x: -9999, y: -9999 };

  function flakeCount() {
    // 粒子数按屏幕宽自适应，移动端更少，别太密不挡阅读
    var w = window.innerWidth;
    if (w < 640) return 45;
    if (w < 1024) return 70;
    return 100;
  }

  function makeFlake(anywhere) {
    var r = 1 + Math.random() * 3.2; // 半径 1~4.2，大小不一
    return {
      x: Math.random() * W,
      y: anywhere ? Math.random() * H : -10,
      r: r,
      speed: (0.35 + r * 0.22) * (0.7 + Math.random() * 0.6), // 大的落得稍快，整体缓
      phase: Math.random() * Math.PI * 2, // 摆动相位
      swayAmp: 0.4 + Math.random() * 0.9, // 摆动幅度
      swaySpeed: 0.008 + Math.random() * 0.014,
      opacity: 0.35 + Math.random() * 0.55,
      vx: 0, vy: 0 // 鼠标散开的额外速度，衰减回落
    };
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = flakeCount();
    while (flakes.length < n) flakes.push(makeFlake(true));
    if (flakes.length > n) flakes.length = n;
  }
  resize();
  window.addEventListener('resize', resize);

  document.addEventListener('pointermove', function (e) {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  }, { passive: true });
  document.addEventListener('pointerleave', function () {
    mouse.x = -9999; mouse.y = -9999;
  });

  function tick() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#ffffff';
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.phase += f.swaySpeed;
      f.y += f.speed + f.vy;
      f.x += Math.sin(f.phase) * f.swayAmp + f.vx;
      f.vx *= 0.94;
      f.vy *= 0.94;

      // 鼠标划过轻微散开
      var dx = f.x - mouse.x, dy = f.y - mouse.y;
      var dist2 = dx * dx + dy * dy;
      if (dist2 < 8100 && dist2 > 0.01) { // 90px 半径内
        var dist = Math.sqrt(dist2);
        var force = (90 - dist) / 90 * 0.9;
        f.vx += (dx / dist) * force;
        f.vy += (dy / dist) * force * 0.6;
      }

      if (f.y > H + 10) { flakes[i] = makeFlake(false); continue; }
      if (f.x < -10) f.x = W + 10;
      if (f.x > W + 10) f.x = -10;

      ctx.globalAlpha = f.opacity;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    raf = requestAnimationFrame(tick);
  }

  function start() { if (!raf) raf = requestAnimationFrame(tick); }
  function stop() { if (raf) { cancelAnimationFrame(raf); raf = null; } }

  // 文章页停雪并隐藏画布，非文章页恢复（Pjax 跳转后同步）
  function sync() {
    if (isArticle()) {
      stop();
      ctx.clearRect(0, 0, W, H);
      canvas.style.display = 'none';
    } else {
      canvas.style.display = '';
      if (!document.hidden) start();
    }
  }
  document.addEventListener('pjax:complete', sync);

  // 页面隐藏时暂停，省电省性能
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop(); else if (!isArticle()) start();
  });

  sync();
})();
