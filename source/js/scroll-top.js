/* 打开/站内跳转后停在页面头部
   主题 Pjax 配置 scrollRestoration:false，跳转后不重置滚动位置；
   文章页封面图/侧边栏晚加载还会触发浏览器滚动锚定把页面顶下去。
   这里强制回顶部并在加载完成前短时重试，用户一滚动立刻停手。
   带 #锚点 的链接（目录/分享定位）不干预。 */
(function () {
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  var timers = [];
  var userMoved = false;
  function toTop() {
    if (location.hash || userMoved) return;
    window.scrollTo(0, 0);
    if (document.documentElement) document.documentElement.scrollTop = 0;
    if (document.body) document.body.scrollTop = 0;
  }
  function schedule(reset) {
    if (reset) userMoved = false;
    timers.forEach(clearTimeout);
    timers = [0, 50, 150, 300, 600, 1000].map(function (ms) {
      return setTimeout(toTop, ms);
    });
    if (window.requestAnimationFrame) requestAnimationFrame(toTop);
  }
  ['wheel', 'touchmove', 'keydown'].forEach(function (ev) {
    window.addEventListener(ev, function () { userMoved = true; }, { passive: true });
  });
  document.addEventListener('DOMContentLoaded', function () { schedule(false); });
  window.addEventListener('load', function () { schedule(false); });
  window.addEventListener('pageshow', function () { schedule(false); });
  document.addEventListener('pjax:complete', function () { schedule(true); });
  schedule(true);
})();
