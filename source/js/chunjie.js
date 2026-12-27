/* 春节主题（2027-01-30 小年 至 2027-02-20 元宵自动开启，期外自动消失）
   预览：任意页面加 ?chunjie=1 ；关闭：?chunjie=off
   春节背景图 + 红灯笼 + 春联 + 飘落福字/金点，全部站内资源、pointer-events:none 不挡点击。
   文章页只留背景/灯笼/春联，不飘落，保持阅读清净。 */
(function () {
  'use strict';
  var q = new URLSearchParams(location.search).get('chunjie');
  if (q === 'off') return;
  var today = '';
  try {
    today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Shanghai' }).format(new Date());
  } catch (e) { /* 老浏览器退回本地日期 */ 
    var d = new Date();
    today = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  if (q !== '1' && (today < '2027-01-30' || today > '2027-02-20')) return;
  if (document.getElementById('chunjie-fx')) return;

  var css = [
    /* 背景：春节图 + 暖红罩层，深浅色各一档，保证卡片文字可读 */
    'html.chunjie #web_bg{background-image:linear-gradient(rgba(255,238,222,.64),rgba(255,214,190,.74)),url(/images/chunjie-bg.webp)!important;background-size:cover!important;background-position:center!important}',
    'html.chunjie[data-theme="dark"] #web_bg{background-image:linear-gradient(rgba(52,18,12,.62),rgba(34,12,10,.72)),url(/images/chunjie-bg.webp)!important}',
    '#chunjie-fx{position:fixed;inset:0;z-index:999;pointer-events:none;overflow:hidden}',
    /* 红灯笼 */
    '.cj-lantern{position:absolute;top:0;width:66px;text-align:center;transform-origin:50% 0;animation:cj-sway 3.6s ease-in-out infinite alternate}',
    '.cj-lantern.left{left:30px}.cj-lantern.right{right:30px;animation-delay:-1.8s}.cj-lantern.small{width:46px;opacity:.94}.cj-lantern.small .body{width:46px;height:40px;font-size:20px;line-height:40px}.cj-lantern.small.left2{left:112px;animation-delay:-.9s}.cj-lantern.small.right2{right:112px;animation-delay:-2.6s}.cj-lantern.small .string{height:58px}',
    '.cj-lantern .string{width:2px;height:34px;margin:0 auto;background:linear-gradient(#c8102e,#e8b64c)}',
    '.cj-lantern .body{position:relative;width:66px;height:56px;margin:0 auto;border-radius:50%/46%;',
    'background:repeating-linear-gradient(90deg,rgba(160,20,20,.16) 0 1px,transparent 1px 11px),radial-gradient(ellipse at 50% 32%,#ffa06e,#f2331f 52%,#c21325);',
    'box-shadow:0 6px 22px rgba(228,35,19,.45),inset 0 0 0 2px rgba(255,205,110,.55);',
    'color:#ffe9a8;font:700 29px/56px "KaiTi","STKaiti",serif;text-shadow:0 1px 3px rgba(120,0,0,.6)}',
    '.cj-lantern .body::before,.cj-lantern .body::after{content:"";position:absolute;left:50%;transform:translateX(-50%);width:26px;height:5px;border-radius:3px;background:linear-gradient(90deg,#b8860b,#ffd873,#b8860b)}',
    '.cj-lantern .body::before{top:-4px}.cj-lantern .body::after{bottom:-4px}',
    '.cj-lantern .tassel{width:3px;height:26px;margin:5px auto 0;border-radius:2px;background:repeating-linear-gradient(#e42313 0 3px,#ffb03a 3px 6px)}',
    '@keyframes cj-sway{from{transform:rotate(3.2deg)}to{transform:rotate(-3.2deg)}}@keyframes cj-glow{from{box-shadow:0 6px 18px rgba(168,15,28,.45),inset 0 0 0 1.5px rgba(255,205,110,.7)}to{box-shadow:0 6px 30px rgba(228,35,19,.75),inset 0 0 0 2px rgba(255,220,140,.95)}}',
    /* 春联（桌面端两侧竖幅，手机隐藏免挡内容） */
    '.cj-couplet{position:absolute;top:23vh;width:40px;padding:16px 0;border-radius:8px;text-align:center;',
    'background:linear-gradient(180deg,#d81e26,#a80f1c);color:#ffe9a8;box-shadow:0 8px 24px rgba(168,15,28,.4),inset 0 0 0 2px rgba(255,205,110,.6);',
    'font:700 24px/1.55 "KaiTi","STKaiti",serif;letter-spacing:.12em;writing-mode:vertical-rl}',
    '.cj-couplet.left{left:14px}.cj-couplet.right{right:14px}',
    /* 顶部横批小牌 */
    '.cj-banner{position:absolute;top:64px;animation:cj-glow 2.2s ease-in-out infinite alternate;left:50%;transform:translateX(-50%);padding:7px 24px;border-radius:999px;',
    'background:linear-gradient(90deg,#a80f1c,#e42313,#a80f1c);color:#ffe9a8;box-shadow:0 6px 18px rgba(168,15,28,.45),inset 0 0 0 1.5px rgba(255,205,110,.7);',
    'font:700 17px/1.4 "KaiTi","STKaiti",serif;letter-spacing:.35em;text-indent:.35em;white-space:nowrap}',
    /* 飘落饺子 / 福 / 金点 */
    '.cj-fall{position:absolute;top:-6vh;will-change:transform,opacity;animation:cj-fall linear infinite}',
    '@keyframes cj-fall{0%{transform:translate3d(0,-6vh,0) rotate(0deg);opacity:0}8%{opacity:1}88%{opacity:1}100%{transform:translate3d(var(--sway,4vw),112vh,0) rotate(300deg);opacity:0}}',
    '.cj-sheep{position:absolute;right:10px;bottom:14px;width:118px;height:118px;border-radius:50%;object-fit:cover;border:3px solid #e8b64c;box-shadow:0 10px 28px rgba(168,15,28,.5)}',
    '@media (max-width:900px){.cj-sheep{width:92px;height:92px;right:8px;bottom:76px}.cj-couplet{display:block!important;width:30px;font-size:17px;top:30vh;padding:12px 0}.cj-couplet.left{left:4px}.cj-couplet.right{right:4px}.cj-banner{top:56px!important;font-size:14px!important;padding:6px 16px!important}}',
    '@media (max-width:900px){.cj-lantern.small{display:none}.cj-lantern{width:52px}.cj-lantern .string{height:24px}.cj-lantern .body{width:52px;height:44px;font-size:23px;line-height:44px}.cj-lantern .tassel{height:18px}.cj-lantern.left{left:2px}.cj-lantern.right{right:2px}.cj-lantern .string{height:52px!important}.cj-banner{top:58px;font-size:13px;max-width:92vw}}',
    '@media (prefers-reduced-motion:reduce){.cj-lantern,.cj-fall,.cj-banner{animation:none!important}.cj-fall{display:none}}'
  ].join('\n');
  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);
  document.documentElement.classList.add('chunjie');

  var fx = document.createElement('div');
  fx.id = 'chunjie-fx';
  fx.setAttribute('aria-hidden', 'true');
  fx.innerHTML =
    '<div class="cj-lantern left"><div class="string"></div><div class="body">福</div><div class="tassel"></div></div>' +
    '<div class="cj-lantern right"><div class="string"></div><div class="body">春</div><div class="tassel"></div></div>' +
    '<div class="cj-lantern small left2"><div class="string"></div><div class="body">喜</div><div class="tassel"></div></div>' +
    '<div class="cj-lantern small right2"><div class="string"></div><div class="body">乐</div><div class="tassel"></div></div>' +
    '<div class="cj-couplet left">龙狮闹新春</div>' +
    '<div class="cj-couplet right">三羊开泰喜</div>' +
    '<div class="cj-banner">羊年大吉 · 龙狮呈祥</div>' +
    '<img class="cj-sheep" src="/images/chunjie-sheep.webp" alt="羊年吉祥物" style="display:block">' +
    '<div class="cj-rain"></div>';
  document.body.appendChild(fx);

  var rain = fx.querySelector('.cj-rain');
  var glyphs = ['福', '羊', '春', '喜', '🦁', '✦', '●', '福'];
  function buildRain() {
    rain.innerHTML = '';
    var isPost = /^\/20\d\d\//.test(location.pathname);
    if (isPost) return;
    var n = innerWidth < 600 ? 18 : Math.min(46, Math.max(26, Math.floor(innerWidth / 34)));
    for (var i = 0; i < n; i++) {
      var s = document.createElement('span');
      var g = glyphs[i % glyphs.length];
      s.className = 'cj-fall';
      s.textContent = g;
      var size = (g === '🦁') ? 26 + Math.random() * 14 : (g === '福' || g === '春' || g === '喜' || g === '羊') ? 17 + Math.random() * 12 : 9 + Math.random() * 8;
      s.style.left = (Math.random() * 100) + 'vw';
      s.style.fontSize = size + 'px';
      s.style.color = (g === '福' || g === '春' || g === '喜' || g === '羊') ? 'rgba(216,30,38,.75)' : 'rgba(232,182,76,.85)';
      s.style.fontWeight = '700';
      s.style.setProperty('--sway', (Math.random() * 10 - 5) + 'vw');
      s.style.animationDuration = (7 + Math.random() * 8) + 's';
      s.style.animationDelay = (-Math.random() * 16) + 's';
      rain.appendChild(s);
    }
  }
  buildRain();
  document.addEventListener('pjax:complete', buildRain);

})();
