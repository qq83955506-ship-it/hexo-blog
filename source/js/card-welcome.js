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
  // 国内地名转汉字（Cloudflare 返回英文拼音），国外保持英文
  var PROV = { Beijing:'北京', Tianjin:'天津', Hebei:'河北', Shanxi:'山西', 'Inner Mongolia':'内蒙古', Liaoning:'辽宁', Jilin:'吉林', Heilongjiang:'黑龙江', Shanghai:'上海', Jiangsu:'江苏', Zhejiang:'浙江', Anhui:'安徽', Fujian:'福建', Jiangxi:'江西', Shandong:'山东', Henan:'河南', Hubei:'湖北', Hunan:'湖南', Guangdong:'广东', Guangxi:'广西', Hainan:'海南', Chongqing:'重庆', Sichuan:'四川', Guizhou:'贵州', Yunnan:'云南', Tibet:'西藏', Xizang:'西藏', Shaanxi:'陕西', Gansu:'甘肃', Qinghai:'青海', Ningxia:'宁夏', Xinjiang:'新疆', Taiwan:'台湾', 'Hong Kong':'香港', Macau:'澳门', Macao:'澳门' };
  var CITY = { Hangzhou:'杭州', Ningbo:'宁波', Wenzhou:'温州', Jiaxing:'嘉兴', Huzhou:'湖州', Shaoxing:'绍兴', Jinhua:'金华', Quzhou:'衢州', Zhoushan:'舟山', Taizhou:'台州', Lishui:'丽水', Nanjing:'南京', Suzhou:'苏州', Wuxi:'无锡', Changzhou:'常州', Xuzhou:'徐州', Nantong:'南通', Yangzhou:'扬州', Zhenjiang:'镇江', Yancheng:'盐城', Huai\'an':'淮安', Lianyungang:'连云港', Suqian:'宿迁', Taizhou2:'泰州', Shanghai:'上海', Beijing:'北京', Guangzhou:'广州', Shenzhen:'深圳', Dongguan:'东莞', Foshan:'佛山', Zhuhai:'珠海', Zhongshan:'中山', Huizhou:'惠州', Shantou:'汕头', Chengdu:'成都', Chongqing:'重庆', Wuhan:'武汉', Changsha:'长沙', Zhengzhou:'郑州', Xi\'an':'西安', Tianjin:'天津', Qingdao:'青岛', Jinan:'济南', Dalian:'大连', Shenyang:'沈阳', Harbin:'哈尔滨', Changchun:'长春', Kunming:'昆明', Guiyang:'贵阳', Fuzhou:'福州', Xiamen:'厦门', Quanzhou:'泉州', Nanchang:'南昌', Hefei:'合肥', Shijiazhuang:'石家庄', Taiyuan:'太原', Hohhot:'呼和浩特', Urumqi:'乌鲁木齐', Lhasa:'拉萨', Yinchuan:'银川', Xining:'西宁', Lanzhou:'兰州', Haikou:'海口', Sanya:'三亚', Nanning:'南宁', Taipei:'台北', 'Hong Kong':'香港', Macau:'澳门' };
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
      // 国外：英文原样
      place = [d.country, region, city].filter(Boolean).join(' ');
    } else {
      // 国内：汉字，格式「浙江 杭州」
      var rCn = PROV[region] || region;
      var cCn = CITY[city] || city.replace(/市$/, '');
      region = rCn;
      place = rCn && cCn && rCn !== cCn ? rCn + ' ' + cCn : (cCn || rCn || '远方');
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
