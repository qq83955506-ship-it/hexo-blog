(function () {
  function build() {
    var weather = document.querySelector('.weather-card');
    var anchor = weather || document.querySelector('.joe-card');
    if (!anchor || document.querySelector('.yiyan-card')) return;
    var el = document.createElement('div');
    el.className = 'yiyan-card card-widget';
    el.innerHTML = '<div class="yy-head">🐟 摸鱼人日历</div>' +
      '<div class="yy-moyu"><img alt="摸鱼人日历" loading="lazy" src="https://api.zxki.cn/api/myrl"></div>';
    anchor.parentNode.insertBefore(el, anchor.nextSibling);
    var img = el.querySelector('.yy-moyu img');
    img.onerror = function () { el.querySelector('.yy-moyu').style.display = 'none'; };
  }
  var tries = 0;
  var timer = setInterval(function () { build(); if (document.querySelector('.yiyan-card') || ++tries > 20) clearInterval(timer); }, 500);
  document.addEventListener('pjax:complete', build);
})();
