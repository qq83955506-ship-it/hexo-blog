(function () {
  var WMO = {0:['晴','☀️'],1:['晴间多云','🌤️'],2:['多云','⛅'],3:['阴','☁️'],45:['雾','🌫️'],48:['雾凇','🌫️'],51:['毛毛雨','🌦️'],53:['毛毛雨','🌦️'],55:['毛毛雨','🌦️'],56:['冻毛毛雨','🌦️'],57:['冻毛毛雨','🌦️'],61:['小雨','🌧️'],63:['中雨','🌧️'],65:['大雨','🌧️'],66:['冻雨','🌧️'],67:['冻雨','🌧️'],71:['小雪','🌨️'],73:['中雪','🌨️'],75:['大雪','❄️'],77:['雪粒','🌨️'],80:['阵雨','🌦️'],81:['阵雨','🌧️'],82:['暴雨','⛈️'],85:['阵雪','🌨️'],86:['阵雪','❄️'],95:['雷阵雨','⛈️'],96:['雷阵雨伴冰雹','⛈️'],99:['雷阵雨伴冰雹','⛈️']};
  function build() {
    var card = document.querySelector('.joe-card');
    if (!card || document.querySelector('.weather-card')) return;
    var el = document.createElement('div');
    el.className = 'weather-card card-widget';
    el.innerHTML = '<div class="wc-head">🌤️ 浙江 · 湖州天气</div><div class="wc-body">加载中…</div>';
    card.parentNode.insertBefore(el, card.nextSibling);
    fetch('https://api.open-meteo.com/v1/forecast?latitude=30.89&longitude=120.09&current=temperature_2m,apparent_temperature,weather_code,relative_humidity_2m,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=Asia%2FShanghai&forecast_days=4')
      .then(function (r) { return r.json(); })
      .then(function (d) {
        var c = d.current, w = WMO[c.weather_code] || ['未知', '🌡️'];
        var days = d.daily.time.map(function (t, i) {
          var dw = WMO[d.daily.weather_code[i]] || ['未知', '🌡️'];
          var label = i === 0 ? '今天' : (new Date(t + 'T00:00:00').getMonth() + 1) + '/' + new Date(t + 'T00:00:00').getDate();
          return '<div class="wc-day"><span>' + label + '</span><span class="wc-ico">' + dw[1] + '</span><span>' + Math.round(d.daily.temperature_2m_min[i]) + '°~' + Math.round(d.daily.temperature_2m_max[i]) + '°</span></div>';
        }).join('');
        el.querySelector('.wc-body').innerHTML =
          '<div class="wc-now"><span class="wc-big">' + w[1] + ' ' + Math.round(c.temperature_2m) + '°C</span><span>' + w[0] + ' · 体感 ' + Math.round(c.apparent_temperature) + '°C</span></div>' +
          '<div class="wc-sub">湿度 ' + c.relative_humidity_2m + '% · 风速 ' + Math.round(c.wind_speed_10m) + ' km/h</div>' +
          '<div class="wc-days">' + days + '</div>';
      })
      .catch(function () { el.querySelector('.wc-body').textContent = '天气加载失败'; });
  }
  var tries = 0;
  var timer = setInterval(function () { build(); if (document.querySelector('.weather-card') || ++tries > 20) clearInterval(timer); }, 500);
  document.addEventListener('pjax:complete', build);
})();
