// 页脚：站点运行天数 + 访问统计（不蒜子，加载成功才显示统计部分）
(function () {
  var left = document.querySelector('.footer-bar-left');
  if (!left || document.getElementById('footer-stats')) return;
  var start = Date.UTC(2026, 11, 11); // 建站 2026-12-11，与侧边栏 runtimeshow 同口径（满24小时算1天）
  var days = Math.max(1, Math.floor((Date.now() - start) / 86400000));
  var wrap = document.createElement('div');
  wrap.id = 'footer-stats';
  wrap.style.cssText = 'font-size:12px;opacity:.65;margin-top:2px';
  wrap.innerHTML =
    '<span>已运行 ' + days + ' 天</span>' +
    '<span id="busuanzi_container_site_pv" style="display:none"> · 总访问量 <span id="busuanzi_value_site_pv"></span> 次</span>' +
    '<span id="busuanzi_container_site_uv" style="display:none"> · 访客 <span id="busuanzi_value_site_uv"></span> 人</span>';
  left.appendChild(wrap);
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://busuanzi.ibruce.info/busuanzi/2.3/busuanzi.pure.mini.js';
  // 不蒜子加载后会把容器 display 改为 inline 并填数字；失败则统计部分保持隐藏，不留空白
  document.body.appendChild(s);
})();
