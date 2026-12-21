// 侧边栏标签云 -> 3D 旋转标签球：自动缓转，鼠标/手指拖动可拨转，点标签照常跳转
(function () {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var raf = null, built = null;

  function build() {
    var cloud = document.querySelector('.sticky_layout .card-tag-cloud');
    if (!cloud || cloud.dataset.sphere) return;
    var links = Array.prototype.slice.call(cloud.querySelectorAll('a'));
    if (links.length < 6) return;
    cloud.dataset.sphere = '1';

    // 注入样式（只注一次）
    if (!document.getElementById('tag-sphere-style')) {
      var st = document.createElement('style');
      st.id = 'tag-sphere-style';
      st.textContent =
        '.sticky_layout .card-tag-cloud{position:relative;height:264px;overflow:hidden;cursor:grab;touch-action:pan-y}' +
        '.sticky_layout .card-tag-cloud:active{cursor:grabbing}' +
        '.sticky_layout .card-tag-cloud a{position:absolute;left:50%;top:50%;white-space:nowrap;' +
        'padding:3px 10px;border-radius:999px;line-height:1.5;text-decoration:none;' +
        'background:rgba(127,140,255,.10);border:1px solid rgba(127,140,255,.22);' +
        'will-change:transform,opacity;-webkit-tap-highlight-color:transparent}' +
        '.sticky_layout .card-tag-cloud a:hover{background:rgba(66,90,239,.85);color:#fff !important;border-color:transparent}' +
        '.sticky_layout .card-tag-cloud a sup{opacity:.55;margin-left:2px}' +
        '@media (max-width:768px){.sticky_layout .card-tag-cloud{height:238px}}';
      document.head.appendChild(st);
    }

    // 按文章数定字号：1篇最小，11篇最大
    var items = links.map(function (a) {
      var sup = a.querySelector('sup');
      var n = sup ? parseInt(sup.textContent, 10) || 1 : 1;
      a.style.fontSize = (12 + Math.min(6, Math.log2(n + 1) * 1.9)).toFixed(1) + 'px';
      if (n >= 7) { a.style.fontWeight = '600'; }
      return { el: a, x: 0, y: 0, z: 0 };
    });

    // 斐波那契球面均匀分布
    var N = items.length, GA = Math.PI * (3 - Math.sqrt(5));
    items.forEach(function (it, i) {
      var y = 1 - (i / (N - 1)) * 2;
      var r = Math.sqrt(Math.max(0, 1 - y * y));
      var t = GA * i;
      it.x = Math.cos(t) * r; it.y = y; it.z = Math.sin(t) * r;
    });

    var angleX = 0.35, angleY = 0;          // 当前姿态
    var velY = 0.0035, velX = 0.0006;       // 自转速度（拖动后带惯性衰减回自转）
    var dragging = false, moved = 0, lastX = 0, lastY = 0;
    var hovering = false, visible = true;

    var lastT = 0;
    function frame(now) {
      raf = requestAnimationFrame(frame);
      if (!visible || document.hidden) return;
      if (now - lastT < 33 && !dragging) return;
      lastT = now;
      if (!dragging) {
        var targetY = hovering ? 0.0012 : 0.0035; // 悬停放慢，方便点
        velY += (targetY - velY) * 0.04;
        velX += (0.0006 - velX) * 0.04;
        angleY += velY; angleX += velX;
        angleX = Math.max(-1.1, Math.min(1.1, angleX));
      }
      var w = cloud.clientWidth, h = cloud.clientHeight;
      if (!w) return;
      var R = Math.min(w, h) * 0.40;
      var cx = Math.cos(angleX), sx = Math.sin(angleX);
      var cy = Math.cos(angleY), sy = Math.sin(angleY);
      for (var i = 0; i < N; i++) {
        var it = items[i];
        var x1 = it.x * cy + it.z * sy;
        var z1 = -it.x * sy + it.z * cy;
        var y2 = it.y * cx - z1 * sx;
        var z2 = it.y * sx + z1 * cx;
        var depth = (z2 + 1) / 2;               // 0 背面 ~ 1 正面
        var scale = 0.62 + depth * 0.55;
        it.el.style.transform = 'translate(-50%,-50%) translate(' + (x1 * R).toFixed(1) + 'px,' + (y2 * R * 0.92).toFixed(1) + 'px) scale(' + scale.toFixed(3) + ')';
        it.el.style.opacity = (0.28 + depth * 0.72).toFixed(3);
        it.el.style.zIndex = String(Math.round(depth * 100));
        it.el.style.pointerEvents = depth > 0.35 ? 'auto' : 'none'; // 背面标签不挡点击
      }
    }

    cloud.addEventListener('pointerdown', function (e) {
      dragging = true; moved = 0; lastX = e.clientX; lastY = e.clientY;
    });
    window.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var dx = e.clientX - lastX, dy = e.clientY - lastY;
      lastX = e.clientX; lastY = e.clientY;
      moved += Math.abs(dx) + Math.abs(dy);
      angleY += dx * 0.008;
      angleX = Math.max(-1.1, Math.min(1.1, angleX + dy * 0.006));
      velY = dx * 0.0006; velX = dy * 0.0004;
    }, { passive: true });
    window.addEventListener('pointerup', function () { dragging = false; });
    // 拖动过就别误触发跳转
    cloud.addEventListener('click', function (e) {
      if (moved > 8) { e.preventDefault(); e.stopPropagation(); moved = 0; }
    }, true);
    cloud.addEventListener('mouseenter', function () { hovering = true; });
    cloud.addEventListener('mouseleave', function () { hovering = false; });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(cloud);
    }

    if (raf) cancelAnimationFrame(raf);
    built = cloud;
    frame();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
  document.addEventListener('pjax:complete', build);
})();
