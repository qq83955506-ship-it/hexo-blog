/* 滚动浮现：卡片/文章进入视口时淡入上浮（WOW 风格，零依赖） */
(function () {
  var style = document.createElement('style');
  style.textContent =
    '.reveal-init{opacity:0;transform:translateY(26px);transition:opacity .7s ease,transform .7s ease}' +
    '.reveal-init.reveal-in{opacity:1;transform:none}' +
    '@media (prefers-reduced-motion:reduce){.reveal-init{opacity:1;transform:none;transition:none}}';
  document.head.appendChild(style);
  var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('reveal-in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.08 }) : null;
  function scan() {
    document.querySelectorAll('#aside-content .card-widget, #recent-posts .recent-post-item, #anzhiyu-footer .footer-group').forEach(function (el) {
      if (el.classList.contains('reveal-init')) return;
      el.classList.add('reveal-init');
      if (io) io.observe(el); else el.classList.add('reveal-in');
    });
  }
  document.addEventListener('DOMContentLoaded', scan);
  document.addEventListener('pjax:complete', scan);
})();
