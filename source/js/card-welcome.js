/* 当前访客卡片：定位来自本站 /api/visitor-info（Cloudflare 边缘粗粒度定位） */
(function () {
  // 博主参照点取浙江杭州，只算大概距离，不暴露具体位置
  var HOME = { lat: 30.2741, lng: 120.1551 };
  var TIPS = {
    '浙江': '望海楼明照曙霞，护江堤白蹋晴沙',
    '江苏': '上有天堂，下有苏杭',
    '上海': '夜上海，夜上海，你是个不夜城',
    '北京': '北——京——欢迎你~~~',
    '广东': '饮茶先啦，唔使咁急',
    '四川': '少不入川，老不出蜀',
    '重庆': '山城的雾，嘉陵江的风',
    '湖南': '惟楚有才，于斯为盛',
    '湖北': '黄鹤一去不复返，白云千载空悠悠',
    '山东': '岱宗夫如何，齐鲁青未了',
    '河南': '豫州之域，天地之中',
    '陕西': '八百里秦川，尘土飞扬',
    '福建': '有福之州，八闽首邑',
    '安徽': '一生痴绝处，无梦到徽州',
    '江西': '落霞与孤鹜齐飞，秋水共长天一色',
    '云南': '彩云之南，我心的方向',
    '贵州': '天无三日晴，地无三尺平',
    '辽宁': '我想吃烤鸡架！',
    '黑龙江': '北国风光，千里冰封',
    '内蒙古': '天苍苍，野茫茫，风吹草低见牛羊',
    '新疆': '大漠孤烟直，长河落日圆',
    '西藏': '离天最近的地方',
    '海南': '海内存知己，天涯若比邻',
    '台湾': '宝岛的风，吹过海峡',
    '香港': '东方之珠，我的爱人',
    '澳门': '小城故事多，充满喜和乐'
  };
  function dist(lat1, lng1, lat2, lng2) {
    var R = 6371, rad = Math.PI / 180;
    var dLat = (lat2 - lat1) * rad, dLng = (lng2 - lng1) * rad;
    var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return Math.round(2 * R * Math.asin(Math.sqrt(a)));
  }
  function greeting() {
    var h = new Date().getHours();
    if (h < 6) return '夜深了，早点休息~';
    if (h < 9) return '早上好，新的一天开始啦~';
    if (h < 12) return '上午好，摸鱼也要适度哦~';
    if (h < 14) return '中午了，记得按时吃饭~';
    if (h < 18) return '下午好，来杯茶提提神~';
    if (h < 22) return '晚上好，夜生活刚刚开始~';
    return '夜深了，早点休息~';
  }
  function render(d) {
    var el = document.getElementById('welcome-info-widget');
    if (!el) return;
    var region = (d.region || '').replace(/省$/, '').replace(/市$/, '');
    var city = d.city || '';
    var place;
    if (d.country && d.country !== 'CN') {
      place = [d.country, region, city].filter(Boolean).join(' ');
    } else {
      place = region && city && region !== city.replace(/市$/, '')
        ? region + '省 ' + city
        : (city || region || '远方');
    }
    var km = '';
    var lat = parseFloat(d.latitude), lng = parseFloat(d.longitude);
    if (!isNaN(lat) && !isNaN(lng)) {
      var n = dist(HOME.lat, HOME.lng, lat, lng);
      km = n < 5 ? '就在博主附近，缘分呐！' : '当前位置距博主约 <b>' + n + '</b> 公里！';
    }
    var tip = TIPS[region] || '有朋自远方来，不亦乐乎';
    var ip = d.ip && d.ip.indexOf(':') === -1 ? d.ip : '好复杂，咱看不懂~(ipv6)';
    el.innerHTML =
      '<p>欢迎来自 <b class="welcome-place">' + place + '</b> 的朋友 ❤️</p>' +
      (km ? '<p>' + km + '</p>' : '') +
      '<p>访客IP：<b class="welcome-ip">' + ip + '</b></p>' +
      '<p>🚶 ' + greeting() + '</p>' +
      '<p class="welcome-tip">Tip：' + tip + '</p>';
  }
  function load() {
    if (!document.getElementById('welcome-info-widget')) return;
    fetch('/api/visitor-info').then(function (r) { return r.json(); }).then(render).catch(function () {
      var el = document.getElementById('welcome-info-widget');
      if (el) el.innerHTML = '<p>欢迎来到楠神的blog ❤️</p>';
    });
  }
  document.addEventListener('DOMContentLoaded', load);
  document.addEventListener('pjax:complete', load);
})();
