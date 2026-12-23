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
  var NAMES = {CN:'中国',US:'美国',JP:'日本',KR:'韩国',HK:'中国香港',TW:'中国台湾',SG:'新加坡',GB:'英国',DE:'德国',FR:'法国',CA:'加拿大',AU:'澳大利亚',IN:'印度',RU:'俄罗斯',BR:'巴西',NL:'荷兰',SE:'瑞典',CH:'瑞士',ES:'西班牙',IT:'意大利',MY:'马来西亚',TH:'泰国',VN:'越南',ID:'印度尼西亚',PH:'菲律宾',NZ:'新西兰'};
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
          (p.region ? ' · ' + esc(p.region) : '') +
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
