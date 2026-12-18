// 页脚访问统计（不蒜子）：加载成功才显示，失败不留空白占位
(function () {
  var left = document.querySelector('.footer-bar-left');
  if (!left || document.getElementById('busuanzi_container_site_pv')) return;
  var wrap = document.createElement('div');
  wrap.id = 'footer-stats';
  wrap.style.cssText = 'font-size:12px;opacity:.65;margin-top:2px;display:none';
  wrap.innerHTML =
    '<span id="busuanzi_container_site_pv" style="display:none">总访问量 <span id="busuanzi_value_site_pv"></span> 次</span>' +
    '<span id="busuanzi_container_site_uv" style="display:none"> · 访客 <span id="busuanzi_value_site_uv"></span> 人</span>';
  left.appendChild(wrap);
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://busuanzi.ibruce.info/busuanzi/2.3/busuanzi.pure.mini.js';
  s.onload = function () {
    // 不蒜子会把容器 display 改为 inline；稍等它填完数字再显示整行
    setTimeout(function () {
      var pv = document.getElementById('busuanzi_value_site_pv');
      if (pv && pv.textContent.trim()) wrap.style.display = 'block';
      else wrap.remove();
    }, 600);
  };
  s.onerror = function () { wrap.remove(); };
  document.body.appendChild(s);
  // 兜底：8 秒还没填上数字就移除，不留空白
  setTimeout(function () {
    var pv = document.getElementById('busuanzi_value_site_pv');
    if (!pv || !pv.textContent.trim()) wrap.remove();
  }, 8000);
})();
