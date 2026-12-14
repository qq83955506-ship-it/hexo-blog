(function () {
  function build() {
    var weather = document.querySelector('.weather-card');
    var anchor = weather || document.querySelector('.joe-card');
    if (!anchor || document.querySelector('.yiyan-card')) return;
    var el = document.createElement('div');
    el.className = 'yiyan-card card-widget';
    el.innerHTML = '<div class="yy-head">💬 随机一言</div><div class="yy-body">加载中…</div>' +
      '<div class="yy-moyu"><img alt="摸鱼人日历" loading="lazy" src="https://api.zxki.cn/api/myrl"></div>';
    anchor.parentNode.insertBefore(el, anchor.nextSibling);
    var img = el.querySelector('.yy-moyu img');
    img.onerror = function () { el.querySelector('.yy-moyu').style.display = 'none'; };
    fetch('/api/yiyan')
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (d.text) el.querySelector('.yy-body').textContent = d.text;
        else el.querySelector('.yy-body').style.display = 'none';
      })
      .catch(function () { el.querySelector('.yy-body').style.display = 'none'; });
  }
  var tries = 0;
  var timer = setInterval(function () { build(); if (document.querySelector('.yiyan-card') || ++tries > 20) clearInterval(timer); }, 500);
  document.addEventListener('pjax:complete', build);
})();
