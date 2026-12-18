// 昼夜自动切换：19:00-07:00 深色，其余浅色；手动切换当天优先，次日恢复自动
(function () {
  var KEY = 'daynight-manual';
  function today() {
    var d = new Date();
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }
  function manualMode() {
    try {
      var m = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (m && m.date === today() && (m.mode === 'dark' || m.mode === 'light')) return m.mode;
    } catch (e) { /* ignore */ }
    return null;
  }
  function desiredMode() {
    var h = new Date().getHours();
    return (h >= 19 || h < 7) ? 'dark' : 'light';
  }
  function apply(mode) {
    if (document.documentElement.getAttribute('data-theme') === mode) return;
    if (mode === 'dark' && window.activateDarkMode) window.activateDarkMode();
    else if (mode === 'light' && window.activateLightMode) window.activateLightMode();
    else document.documentElement.setAttribute('data-theme', mode);
    // 通知主题注册的 themeChange 回调（评论区等），并同步右键菜单文案
    try {
      var tc = (window.globalFn && window.globalFn.themeChange) || {};
      Object.keys(tc).forEach(function (k) { try { tc[k](mode); } catch (e) { /* ignore */ } });
      var t = document.querySelector('.menu-darkmode-text');
      if (t) t.textContent = mode === 'light' ? '深色模式' : '浅色模式';
    } catch (e) { /* ignore */ }
  }
  function tick() {
    if (manualMode()) return; // 今天手动切过，以手动为准
    apply(desiredMode());
  }
  // 记录手动切换（主题的三个切换入口：右侧按钮/侧边栏/中控台/右键菜单）
  document.addEventListener('click', function (e) {
    if (!e.target.closest || !e.target.closest('#darkmode, .darkmode_switchbutton, #menu-darkmode')) return;
    setTimeout(function () {
      var mode = document.documentElement.getAttribute('data-theme');
      if (mode === 'dark' || mode === 'light') {
        try { localStorage.setItem(KEY, JSON.stringify({ date: today(), mode: mode })); } catch (err) { /* ignore */ }
      }
    }, 50);
  }, true);
  tick();
  setInterval(tick, 60000); // 页面开着跨过 19:00/07:00 也自动切
})();
