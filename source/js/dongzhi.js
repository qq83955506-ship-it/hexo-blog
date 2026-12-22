/* 冬至特别特效（2026-12-22 当天自动开启，次日自动消失）
   预览：任意页面加 ?dongzhi=1 ；关闭：?dongzhi=off
   背景包饺子图 + 红灯笼 + 春联 + 飘落饺子/福字，全部站内资源、pointer-events:none 不挡点击。
   文章页只留背景/灯笼/春联，不飘落，保持阅读清净。 */
(function () {
  'use strict';
  var q = new URLSearchParams(location.search).get('dongzhi');
  if (q === 'off') return;
  var today = '';
  try {
    today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Shanghai' }).format(new Date());
  } catch (e) { /* 老浏览器退回本地日期 */ 
    var d = new Date();
    today = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  if (q !== '1' && today !== '2026-12-22') return;
  if (document.getElementById('dongzhi-fx')) return;

  var css = [
    /* 背景：包饺子图 + 暖红罩层，深浅色各一档，保证卡片文字可读 */
    'html.dongzhi #web_bg{background-image:linear-gradient(rgba(255,238,222,.64),rgba(255,214,190,.74)),url(/images/dongzhi-jiaozi.webp)!important;background-size:cover!important;background-position:center!important}',
    'html.dongzhi[data-theme="dark"] #web_bg{background-image:linear-gradient(rgba(52,18,12,.62),rgba(34,12,10,.72)),url(/images/dongzhi-jiaozi.webp)!important}',
    '#dongzhi-fx{position:fixed;inset:0;z-index:999;pointer-events:none;overflow:hidden}',
    /* 红灯笼 */
    '.dz-lantern{position:absolute;top:0;width:66px;text-align:center;transform-origin:50% 0;animation:dz-sway 3.6s ease-in-out infinite alternate}',
    '.dz-lantern.left{left:30px}.dz-lantern.right{right:30px;animation-delay:-1.8s}.dz-lantern.small{width:46px;opacity:.94}.dz-lantern.small .body{width:46px;height:40px;font-size:20px;line-height:40px}.dz-lantern.small.left2{left:112px;animation-delay:-.9s}.dz-lantern.small.right2{right:112px;animation-delay:-2.6s}.dz-lantern.small .string{height:58px}',
    '.dz-lantern .string{width:2px;height:34px;margin:0 auto;background:linear-gradient(#c8102e,#e8b64c)}',
    '.dz-lantern .body{position:relative;width:66px;height:56px;margin:0 auto;border-radius:50%/46%;',
    'background:radial-gradient(ellipse at 50% 38%,#ff7a59,#e42313 58%,#b30d1e);',
    'box-shadow:0 6px 22px rgba(228,35,19,.45),inset 0 0 0 2px rgba(255,205,110,.55);',
    'color:#ffe9a8;font:700 29px/56px "KaiTi","STKaiti",serif;text-shadow:0 1px 3px rgba(120,0,0,.6)}',
    '.dz-lantern .body::before,.dz-lantern .body::after{content:"";position:absolute;left:50%;transform:translateX(-50%);width:26px;height:5px;border-radius:3px;background:linear-gradient(90deg,#b8860b,#ffd873,#b8860b)}',
    '.dz-lantern .body::before{top:-4px}.dz-lantern .body::after{bottom:-4px}',
    '.dz-lantern .tassel{width:3px;height:26px;margin:5px auto 0;border-radius:2px;background:repeating-linear-gradient(#e42313 0 3px,#ffb03a 3px 6px)}',
    '@keyframes dz-sway{from{transform:rotate(3.2deg)}to{transform:rotate(-3.2deg)}}@keyframes dz-glow{from{box-shadow:0 6px 18px rgba(168,15,28,.45),inset 0 0 0 1.5px rgba(255,205,110,.7)}to{box-shadow:0 6px 30px rgba(228,35,19,.75),inset 0 0 0 2px rgba(255,220,140,.95)}}',
    /* 春联（桌面端两侧竖幅，手机隐藏免挡内容） */
    '.dz-couplet{position:absolute;top:23vh;width:40px;padding:16px 0;border-radius:8px;text-align:center;',
    'background:linear-gradient(180deg,#d81e26,#a80f1c);color:#ffe9a8;box-shadow:0 8px 24px rgba(168,15,28,.4),inset 0 0 0 2px rgba(255,205,110,.6);',
    'font:700 24px/1.55 "KaiTi","STKaiti",serif;letter-spacing:.12em;writing-mode:vertical-rl}',
    '.dz-couplet.left{left:14px}.dz-couplet.right{right:14px}',
    /* 顶部横批小牌 */
    '.dz-banner{position:absolute;top:64px;animation:dz-glow 2.2s ease-in-out infinite alternate;left:50%;transform:translateX(-50%);padding:7px 24px;border-radius:999px;',
    'background:linear-gradient(90deg,#a80f1c,#e42313,#a80f1c);color:#ffe9a8;box-shadow:0 6px 18px rgba(168,15,28,.45),inset 0 0 0 1.5px rgba(255,205,110,.7);',
    'font:700 17px/1.4 "KaiTi","STKaiti",serif;letter-spacing:.35em;text-indent:.35em;white-space:nowrap}',
    /* 飘落饺子 / 福 / 金点 */
    '.dz-fall{position:absolute;top:-6vh;will-change:transform,opacity;animation:dz-fall linear infinite}',
    '@keyframes dz-fall{0%{transform:translate3d(0,-6vh,0) rotate(0deg);opacity:0}8%{opacity:1}88%{opacity:1}100%{transform:translate3d(var(--sway,4vw),112vh,0) rotate(300deg);opacity:0}}',
    '@media (max-width:900px){.dz-couplet,.dz-lantern.small{display:none}.dz-lantern{width:52px}.dz-lantern .string{height:24px}.dz-lantern .body{width:52px;height:44px;font-size:23px;line-height:44px}.dz-lantern .tassel{height:18px}.dz-lantern.left{left:6px}.dz-lantern.right{right:6px}.dz-banner{top:58px;font-size:13px;max-width:92vw}}',
    '@media (prefers-reduced-motion:reduce){.dz-lantern,.dz-fall,.dz-banner{animation:none!important}.dz-fall{display:none}}'
  ].join('\n');
  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);
  document.documentElement.classList.add('dongzhi');

  var fx = document.createElement('div');
  fx.id = 'dongzhi-fx';
  fx.setAttribute('aria-hidden', 'true');
  fx.innerHTML =
    '<div class="dz-lantern left"><div class="string"></div><div class="body">福</div><div class="tassel"></div></div>' +
    '<div class="dz-lantern right"><div class="string"></div><div class="body">冬</div><div class="tassel"></div></div>' +
    '<div class="dz-lantern small left2"><div class="string"></div><div class="body">饺</div><div class="tassel"></div></div>' +
    '<div class="dz-lantern small right2"><div class="string"></div><div class="body">子</div><div class="tassel"></div></div>' +
    '<div class="dz-couplet left">冬至大如年</div>' +
    '<div class="dz-couplet right">人间小团圆</div>' +
    '<div class="dz-banner">冬至安康 · 吃饺子啦</div>' +
    '<div class="dz-rain"></div>';
  document.body.appendChild(fx);

  var rain = fx.querySelector('.dz-rain');
  var glyphs = ['🥟', '🥟', '🥟', '🥟', '🥟', '福', '福', '✦', '●', '✦'];
  function buildRain() {
    rain.innerHTML = '';
    var isPost = /^\/20\d\d\//.test(location.pathname);
    if (isPost) return;
    var n = innerWidth < 600 ? 18 : Math.min(46, Math.max(26, Math.floor(innerWidth / 34)));
    for (var i = 0; i < n; i++) {
      var s = document.createElement('span');
      var g = glyphs[i % glyphs.length];
      s.className = 'dz-fall';
      s.textContent = g;
      var size = g === '🥟' ? 24 + Math.random() * 20 : g === '福' ? 17 + Math.random() * 10 : 9 + Math.random() * 8;
      s.style.left = (Math.random() * 100) + 'vw';
      s.style.fontSize = size + 'px';
      s.style.color = g === '福' ? 'rgba(216,30,38,.75)' : 'rgba(232,182,76,.85)';
      s.style.fontWeight = '700';
      s.style.setProperty('--sway', (Math.random() * 10 - 5) + 'vw');
      s.style.animationDuration = (7 + Math.random() * 8) + 's';
      s.style.animationDelay = (-Math.random() * 16) + 's';
      rain.appendChild(s);
    }
  }
  buildRain();
  document.addEventListener('pjax:complete', buildRain);

  /* 冬至海报弹窗：一进来弹一张海报+一句话，关掉后本次浏览不再弹 */
  try {
    if (!sessionStorage.getItem('dz-poster-seen')) {
      var popCss = document.createElement('style');
      popCss.textContent = '#dz-pop{position:fixed;inset:0;z-index:10000;background:rgba(20,8,6,.72);display:flex;align-items:center;justify-content:center;padding:20px;box-sizing:border-box}' +
        '#dz-pop .card{max-width:min(420px,92vw);max-height:92vh;overflow:auto;background:#fff8ee;border-radius:18px;padding:14px;text-align:center;box-shadow:0 18px 60px rgba(0,0,0,.45)}' +
        '#dz-pop img{width:100%;border-radius:12px;display:block}' +
        '#dz-pop p{margin:14px 6px 6px;font-size:17px;line-height:1.6;color:#5a2a1a}' +
        '#dz-pop button{margin:10px 0 4px;border:0;border-radius:999px;padding:10px 34px;font-size:15px;background:#b91c1c;color:#fff;cursor:pointer}';
      document.head.appendChild(popCss);
      var pop = document.createElement('div');
      pop.id = 'dz-pop';
      pop.innerHTML = '<div class="card"><img src="/images/dongzhi-poster.webp" alt="冬至海报">' +
        '<p>冬至大如年，人间小团圆。今晚吃饺子，也别落下汤圆。</p>' +
        '<button type="button">冬至安康</button></div>';
      document.body.appendChild(pop);
      var closePop = function () {
        pop.remove();
        try { sessionStorage.setItem('dz-poster-seen', '1'); } catch (e) {}
      };
      pop.querySelector('button').addEventListener('click', closePop);
      pop.addEventListener('click', function (e) { if (e.target === pop) closePop(); });
    }
  } catch (e) { /* 弹窗失败不影响页面 */ }
})();
