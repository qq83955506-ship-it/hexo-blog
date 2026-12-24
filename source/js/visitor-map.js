(function () {
  // 简化大陆轮廓（经度,纬度），点阵填充画世界地图
  var LAND = [
    // 北美
    [[-168,66],[-140,70],[-125,71],[-110,68],[-95,69],[-85,66],[-80,62],[-78,58],[-65,50],[-60,46],[-70,42],[-74,39],[-76,35],[-80,32],[-81,26],[-84,30],[-89,30],[-94,29],[-97,26],[-97,22],[-94,18],[-90,21],[-87,21],[-88,16],[-83,9],[-79,9],[-83,15],[-92,15],[-97,16],[-105,20],[-110,24],[-114,29],[-117,33],[-122,37],[-124,46],[-130,54],[-145,60],[-160,58],[-168,66]],
    // 格陵兰
    [[-45,60],[-30,68],[-22,70],[-25,76],[-40,80],[-55,76],[-53,66],[-45,60]],
    // 南美
    [[-79,9],[-72,12],[-64,10],[-52,5],[-44,-3],[-35,-8],[-39,-15],[-40,-22],[-48,-26],[-52,-33],[-58,-39],[-65,-45],[-68,-50],[-68,-55],[-71,-54],[-74,-48],[-73,-40],[-72,-30],[-70,-20],[-75,-15],[-80,-5],[-80,1],[-77,4],[-79,9]],
    // 欧洲
    [[-9,43],[-2,49],[0,51],[5,53],[8,55],[8,57],[18,56],[21,60],[25,60],[30,62],[28,66],[32,70],[45,68],[60,69],[68,69],[50,60],[40,55],[35,50],[30,46],[28,41],[23,40],[22,37],[19,40],[15,38],[16,40],[12,44],[7,44],[3,43],[0,39],[-2,37],[-6,36],[-9,37],[-9,43]],
    // 非洲
    [[-6,35],[10,37],[20,32],[30,31],[34,28],[38,22],[40,15],[43,12],[48,11],[51,12],[48,5],[42,-2],[40,-10],[38,-18],[35,-24],[32,-29],[27,-34],[20,-35],[17,-32],[14,-22],[12,-15],[13,-8],[9,-1],[9,4],[2,6],[-7,4],[-13,8],[-17,15],[-16,21],[-15,27],[-10,31],[-6,35]],
    // 亚洲
    [[30,70],[50,69],[70,72],[90,75],[110,74],[130,72],[150,70],[170,67],[178,65],[162,60],[156,51],[142,50],[141,45],[135,35],[129,33],[122,31],[120,25],[114,22],[108,15],[105,9],[100,7],[98,12],[94,17],[92,21],[88,22],[80,13],[77,8],[73,18],[68,23],[61,25],[57,27],[52,28],[48,30],[44,29],[40,31],[36,36],[30,36],[27,37],[30,41],[28,46],[35,50],[40,55],[45,60],[40,66],[30,70]],
    // 东南亚岛屿（粗略）
    [[95,5],[103,0],[110,-2],[119,-2],[125,-1],[131,-3],[136,-2],[141,-3],[146,-6],[150,-9],[142,-8],[132,-8],[120,-9],[110,-7],[102,-4],[96,2],[95,5]],
    // 日本（粗略）
    [[130,31],[133,34],[137,35],[140,36],[141,40],[142,44],[140,43],[139,38],[136,35],[132,33],[130,31]],
    // 澳大利亚
    [[113,-22],[114,-28],[115,-34],[118,-35],[124,-33],[130,-32],[135,-35],[138,-36],[140,-38],[145,-38],[150,-37],[153,-30],[153,-25],[150,-22],[146,-19],[143,-15],[142,-11],[140,-17],[136,-15],[135,-12],[132,-11],[128,-14],[122,-17],[118,-20],[113,-22]],
    // 新西兰
    [[167,-45],[170,-43],[173,-41],[175,-38],[178,-37],[176,-40],[174,-41],[171,-44],[168,-46],[167,-45]]
  ];
  var NAMES = {"CN": "中国", "HK": "中国香港", "TW": "中国台湾", "MO": "中国澳门", "US": "美国", "JP": "日本", "KR": "韩国", "SG": "新加坡", "GB": "英国", "DE": "德国", "FR": "法国", "CA": "加拿大", "AU": "澳大利亚", "IN": "印度", "RU": "俄罗斯", "BR": "巴西", "NL": "荷兰", "SE": "瑞典", "CH": "瑞士", "ES": "西班牙", "IT": "意大利", "MY": "马来西亚", "TH": "泰国", "VN": "越南", "ID": "印度尼西亚", "PH": "菲律宾", "NZ": "新西兰", "AT": "奥地利", "BE": "比利时", "DK": "丹麦", "FI": "芬兰", "NO": "挪威", "IE": "爱尔兰", "PL": "波兰", "CZ": "捷克", "HU": "匈牙利", "PT": "葡萄牙", "GR": "希腊", "TR": "土耳其", "UA": "乌克兰", "MX": "墨西哥", "AR": "阿根廷", "CL": "智利", "CO": "哥伦比亚", "PE": "秘鲁", "DO": "多米尼加", "ZA": "南非", "EG": "埃及", "NG": "尼日利亚", "KE": "肯尼亚", "IL": "以色列", "AE": "阿联酋", "SA": "沙特阿拉伯", "QA": "卡塔尔", "KW": "科威特", "PK": "巴基斯坦", "BD": "孟加拉国", "LK": "斯里兰卡", "NP": "尼泊尔", "MM": "缅甸", "KH": "柬埔寨", "LA": "老挝", "MN": "蒙古", "KZ": "哈萨克斯坦", "UZ": "乌兹别克斯坦", "IR": "伊朗", "IQ": "伊拉克", "RO": "罗马尼亚", "BG": "保加利亚", "HR": "克罗地亚", "SK": "斯洛伐克", "SI": "斯洛文尼亚", "LT": "立陶宛", "LV": "拉脱维亚", "EE": "爱沙尼亚", "IS": "冰岛", "LU": "卢森堡", "MT": "马耳他", "CY": "塞浦路斯", "AL": "阿尔巴尼亚", "RS": "塞尔维亚", "BA": "波黑", "ME": "黑山", "MK": "北马其顿", "GE": "格鲁吉亚", "AM": "亚美尼亚", "AZ": "阿塞拜疆", "BY": "白俄罗斯", "MD": "摩尔多瓦", "VE": "委内瑞拉", "EC": "厄瓜多尔", "BO": "玻利维亚", "PY": "巴拉圭", "UY": "乌拉圭", "GT": "危地马拉", "CU": "古巴", "JM": "牙买加", "PA": "巴拿马", "CR": "哥斯达黎加", "PR": "波多黎各", "MA": "摩洛哥", "DZ": "阿尔及利亚", "TN": "突尼斯", "GH": "加纳"};
  var REGION_CN = {"Beijing": "北京", "Shanghai": "上海", "Tianjin": "天津", "Chongqing": "重庆", "Hebei": "河北", "Shanxi": "山西", "Liaoning": "辽宁", "Jilin": "吉林", "Heilongjiang": "黑龙江", "Jiangsu": "江苏", "Zhejiang": "浙江", "Anhui": "安徽", "Fujian": "福建", "Jiangxi": "江西", "Shandong": "山东", "Henan": "河南", "Hubei": "湖北", "Hunan": "湖南", "Guangdong": "广东", "Hainan": "海南", "Sichuan": "四川", "Guizhou": "贵州", "Yunnan": "云南", "Shaanxi": "陕西", "Gansu": "甘肃", "Qinghai": "青海", "Taiwan": "台湾", "Inner Mongolia": "内蒙古", "Guangxi": "广西", "Tibet": "西藏", "Ningxia": "宁夏", "Xinjiang": "新疆", "Hong Kong": "香港", "Macau": "澳门", "Alabama": "阿拉巴马州", "Alaska": "阿拉斯加州", "Arizona": "亚利桑那州", "Arkansas": "阿肯色州", "California": "加利福尼亚州", "Colorado": "科罗拉多州", "Connecticut": "康涅狄格州", "Delaware": "特拉华州", "Florida": "佛罗里达州", "Georgia": "佐治亚州", "Hawaii": "夏威夷州", "Idaho": "爱达荷州", "Illinois": "伊利诺伊州", "Indiana": "印第安纳州", "Iowa": "艾奥瓦州", "Kansas": "堪萨斯州", "Kentucky": "肯塔基州", "Louisiana": "路易斯安那州", "Maine": "缅因州", "Maryland": "马里兰州", "Massachusetts": "马萨诸塞州", "Michigan": "密歇根州", "Minnesota": "明尼苏达州", "Mississippi": "密西西比州", "Missouri": "密苏里州", "Montana": "蒙大拿州", "Nebraska": "内布拉斯加州", "Nevada": "内华达州", "New Hampshire": "新罕布什尔州", "New Jersey": "新泽西州", "New Mexico": "新墨西哥州", "New York": "纽约州", "North Carolina": "北卡罗来纳州", "North Dakota": "北达科他州", "Ohio": "俄亥俄州", "Oklahoma": "俄克拉何马州", "Oregon": "俄勒冈州", "Pennsylvania": "宾夕法尼亚州", "Rhode Island": "罗得岛州", "South Carolina": "南卡罗来纳州", "South Dakota": "南达科他州", "Tennessee": "田纳西州", "Texas": "得克萨斯州", "Utah": "犹他州", "Vermont": "佛蒙特州", "Virginia": "弗吉尼亚州", "Washington": "华盛顿州", "West Virginia": "西弗吉尼亚州", "Wisconsin": "威斯康星州", "Wyoming": "怀俄明州", "District of Columbia": "哥伦比亚特区", "Tokyo": "东京都", "Osaka": "大阪府", "Kyoto": "京都府", "Kanagawa": "神奈川县", "Chiba": "千叶县", "Saitama": "埼玉县", "Aichi": "爱知县", "Hokkaido": "北海道", "Fukuoka": "福冈县", "Hyogo": "兵库县", "Shizuoka": "静冈县", "Ibaraki": "茨城县", "Tochigi": "栃木县", "Gunma": "群马县", "Niigata": "新潟县", "Nagano": "长野县", "Gifu": "岐阜县", "Mie": "三重县", "Shiga": "滋贺县", "Nara": "奈良县", "Wakayama": "和歌山县", "Okayama": "冈山县", "Hiroshima": "广岛县", "Yamaguchi": "山口县", "Kagawa": "香川县", "Ehime": "爱媛县", "Kochi": "高知县", "Saga": "佐贺县", "Nagasaki": "长崎县", "Kumamoto": "熊本县", "Oita": "大分县", "Miyazaki": "宫崎县", "Kagoshima": "鹿儿岛县", "Okinawa": "冲绳县", "Aomori": "青森县", "Iwate": "岩手县", "Miyagi": "宫城县", "Akita": "秋田县", "Yamagata": "山形县", "Fukushima": "福岛县", "Yamanashi": "山梨县", "Toyama": "富山县", "Ishikawa": "石川县", "Fukui": "福井县", "Tottori": "鸟取县", "Shimane": "岛根县", "Tokushima": "德岛县", "England": "英格兰", "Scotland": "苏格兰", "Wales": "威尔士", "Northern Ireland": "北爱尔兰", "Île-de-France": "法兰西岛", "Grand Est": "大东部区", "Provence-Alpes-Côte d'Azur": "普罗旺斯", "Occitanie": "奥克西塔尼", "Auvergne-Rhône-Alpes": "奥弗涅-罗讷-阿尔卑斯", "Nouvelle-Aquitaine": "新阿基坦", "Hauts-de-France": "上法兰西", "Bavaria": "巴伐利亚州", "Hesse": "黑森州", "North Rhine-Westphalia": "北莱茵-威斯特法伦州", "Baden-Württemberg": "巴登-符腾堡州", "Lower Saxony": "下萨克森州", "Berlin": "柏林", "Hamburg": "汉堡", "Saxony": "萨克森州", "Rhineland-Palatinate": "莱茵兰-普法尔茨州", "Vienna": "维也纳", "Quebec": "魁北克省", "Ontario": "安大略省", "British Columbia": "不列颠哥伦比亚省", "Alberta": "艾伯塔省", "Manitoba": "曼尼托巴省", "Saskatchewan": "萨斯喀彻温省", "Nova Scotia": "新斯科舍省", "São Paulo": "圣保罗州", "Rio de Janeiro": "里约热内卢州", "Santiago Province": "圣地亚哥省", "Meta Department": "梅塔省", "Jakarta": "雅加达", "Seoul": "首尔", "Busan": "釜山", "Incheon": "仁川", "Gyeonggi-do": "京畿道", "New South Wales": "新南威尔士州", "Victoria": "维多利亚州", "Queensland": "昆士兰州", "Western Australia": "西澳大利亚州", "South Australia": "南澳大利亚州", "Tasmania": "塔斯马尼亚州", "Catalonia": "加泰罗尼亚", "Madrid": "马德里", "Lombardy": "伦巴第", "Lazio": "拉齐奥", "North Holland": "北荷兰省", "South Holland": "南荷兰省", "Stockholm": "斯德哥尔摩", "Moscow": "莫斯科", "Saint Petersburg": "圣彼得堡", "Maharashtra": "马哈拉施特拉邦", "Delhi": "德里", "Karnataka": "卡纳塔克邦", "Tamil Nadu": "泰米尔纳德邦", "West Bengal": "西孟加拉邦", "Uttar Pradesh": "北方邦", "Gujarat": "古吉拉特邦", "Selangor": "雪兰莪州", "Kuala Lumpur": "吉隆坡", "Bangkok": "曼谷", "Ho Chi Minh": "胡志明市", "Hanoi": "河内"};
  function flag(cc) {
    if (!/^[A-Z]{2}$/.test(cc)) return '🌐';
    return String.fromCodePoint(0x1F1E6 + cc.charCodeAt(0) - 65, 0x1F1E6 + cc.charCodeAt(1) - 65);
  }
  function inPoly(x, y, poly) {
    var inside = false;
    for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      var xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }
  function draw(canvas, places) {
    var dpr = window.devicePixelRatio || 1;
    var w = canvas.clientWidth, h = Math.round(w * 0.52);
    canvas.width = w * dpr; canvas.height = h * dpr; canvas.style.height = h + 'px';
    var ctx = canvas.getContext('2d'); ctx.scale(dpr, dpr);
    var dark = document.documentElement.getAttribute('data-theme') === 'dark';
    function px(lon) { return (lon + 180) / 360 * w; }
    function py(lat) { return (85 - lat) / 150 * h; }
    ctx.fillStyle = dark ? 'rgba(255,255,255,.28)' : 'rgba(60,80,120,.30)';
    for (var lon = -178; lon <= 178; lon += 3.2) {
      for (var lat = -56; lat <= 82; lat += 3.2) {
        for (var k = 0; k < LAND.length; k++) {
          if (inPoly(lon, lat, LAND[k])) {
            ctx.beginPath(); ctx.arc(px(lon), py(lat), 1.15, 0, 6.283); ctx.fill();
            break;
          }
        }
      }
    }
    var max = places.reduce(function (m, p) { return Math.max(m, p.count); }, 1);
    places.forEach(function (p) {
      var x = px(p.lon), y = py(p.lat);
      var r = 2.5 + 4.5 * Math.sqrt(p.count / max);
      ctx.fillStyle = 'rgba(255,90,60,.25)';
      ctx.beginPath(); ctx.arc(x, y, r * 2.1, 0, 6.283); ctx.fill();
      ctx.fillStyle = '#ff5a3c';
      ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(x, y, r * 0.38, 0, 6.283); ctx.fill();
    });
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function build() {
    if (document.querySelector('.visitor-map-card')) return true;
    var anchor = document.querySelector('.weather-card') || document.querySelector('.joe-card');
    if (!anchor) return false;
    var el = document.createElement('div');
    el.className = 'visitor-map-card card-widget';
    el.innerHTML = '<div class="item-headline"><i class="anzhiyu-icon-earth-asia"></i><span>访客地图</span></div>' +
      '<canvas style="width:100%;display:block"></canvas>' +
      '<div class="vm-list" style="font-size:13px;line-height:1.9;margin-top:6px">加载中…</div>';
    anchor.parentNode.insertBefore(el, anchor.nextSibling);
    var today = new Date().toDateString();
    var hit = false;
    try { hit = localStorage.getItem('visitor-map-day') !== today; } catch (e) {}
    var req = hit
      ? fetch('/api/visitors', { method: 'POST', headers: { 'content-type': 'application/json', 'x-visitor-map': '1' },
          body: JSON.stringify({ page: location.pathname, referrer: document.referrer || '',
            screen: screen.width + 'x' + screen.height, lang: navigator.language || '' }) })
          .then(function (r) { return r.json(); })
      : fetch('/api/visitors').then(function (r) { return r.json(); });
    req.then(function (d) {
      if (hit) { try { localStorage.setItem('visitor-map-day', today); } catch (e) {} }
      draw(el.querySelector('canvas'), d.places || []);
      var top = (d.places || []).slice(0, 5).map(function (p) {
        return '<div>' + flag(p.country) + ' ' + esc(NAMES[p.country] || p.country) +
          (p.region ? ' · ' + esc(REGION_CN[p.region] || p.region) : '') +
          '<span style="float:right;opacity:.6">' + p.count + ' 次</span></div>';
      }).join('');
      el.querySelector('.vm-list').innerHTML = top ||
        '<div style="opacity:.6">还没有访客记录，你是第一个</div>';
    }).catch(function () {
      el.querySelector('.vm-list').textContent = '访客地图加载失败';
    });
    return true;
  }
  var tries = 0;
  var timer = setInterval(function () { if (build() || ++tries > 30) clearInterval(timer); }, 500);
  document.addEventListener('pjax:complete', build);
})();
