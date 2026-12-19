/* 打开/站内跳转后停在页面头部
   主题 Pjax 配置 scrollRestoration:false，跳转后不重置滚动位置，
   从页面底部点进首页会停在底部个人信息侧边栏处，这里强制回顶部。
   带 #锚点 的链接（目录/分享定位）不干预。 */
(function () {
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  function toTop() {
    if (location.hash) return;
    window.scrollTo(0, 0);
  }
  document.addEventListener('DOMContentLoaded', toTop);
  window.addEventListener('load', toTop);
  document.addEventListener('pjax:complete', toTop);
  toTop();
})();
