// 点击烟花特效：pointerdown 在点击处爆一朵大烟花
(function () {
  // 文章页不放特效：Pjax 跳转不重跑脚本，必须动态判当前路径
  function isArticle() { return /^\/\d{4}\/\d{2}\/\d{2}\//.test(location.pathname); }
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var canvas = document.createElement('canvas');
  canvas.id = 'click-fireworks';
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:99999;';
  document.body.appendChild(canvas);
  var ctx = canvas.getContext('2d');
  var parts = [];
  var raf = null;
  var dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
  }
  resize();
  window.addEventListener('resize', resize);

  var colors = ['#ff5a5a', '#ffb84d', '#ffe74d', '#7dff6a', '#4dd2ff', '#b44dff', '#ff4dd2', '#ffffff'];

  function boom(x, y) {
    var c = colors[Math.floor(Math.random() * colors.length)];
    var n = 160;
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2;
      var s = (Math.random() * 5.2 + 0.8) * dpr;
      parts.push({
        x: x, y: y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        life: 1,
        decay: 0.005 + Math.random() * 0.009,
        c: Math.random() < 0.25 ? '#ffffff' : c,
        r: (Math.random() * 2.4 + 1.2) * dpr
      });
    }
    if (!raf) tick();
  }

  function tick() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    parts = parts.filter(function (p) { return p.life > 0; });
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.04 * dpr;
      p.vx *= 0.986;
      p.vy *= 0.99;
      p.life -= p.decay;
      ctx.globalAlpha = Math.max(p.life, 0);
      ctx.fillStyle = p.c;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    raf = parts.length ? requestAnimationFrame(tick) : null;
  }

  document.addEventListener('pointerdown', function (e) {
    if (isArticle()) return;
    boom(e.clientX * dpr, e.clientY * dpr);
  }, { passive: true });

  // Pjax 跳进文章页时清掉残留粒子
  document.addEventListener('pjax:complete', function () {
    if (isArticle()) { parts = []; ctx.clearRect(0, 0, canvas.width, canvas.height); }
  });
})();
