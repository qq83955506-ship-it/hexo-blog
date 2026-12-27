/* 春节主题·红金极简（2027-01-30 小年 至 2027-02-20 元宵自动开启，期外自动消失）
   预览：?chunjie=1 ；关闭：?chunjie=off
   只换配色：暖红米白背景 + 金色点缀 + 顶部一条红金细线，不加任何装饰元素。 */
(function () {
  'use strict';
  var q = new URLSearchParams(location.search).get('chunjie');
  if (q === 'off') return;
  var today = '';
  try {
    today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Shanghai' }).format(new Date());
  } catch (e) {
    var d = new Date();
    today = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  if (q !== '1' && (today < '2027-01-30' || today > '2027-02-20')) return;
  if (document.getElementById('chunjie-fx')) return;
  var css = [
    'html.chunjie #web_bg{background:linear-gradient(180deg,#fbe9dd 0%,#fdf3e7 45%,#fffaf2 100%)!important}',
    'html.chunjie[data-theme="dark"] #web_bg{background:linear-gradient(180deg,#2b1210 0%,#1d0f0e 60%,#171010 100%)!important}',
    '#chunjie-fx{position:fixed;top:0;left:0;right:0;height:3px;z-index:9999;pointer-events:none;background:linear-gradient(90deg,#b91c1c,#e8b64c 50%,#b91c1c)}',
    'html.chunjie a:hover{color:#b91c1c!important}',
    'html.chunjie[data-theme="dark"] a:hover{color:#e8b64c!important}'
  ].join('\n');
  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);
  document.documentElement.classList.add('chunjie');
  var fx = document.createElement('div');
  fx.id = 'chunjie-fx';
  fx.setAttribute('aria-hidden', 'true');
  document.body.appendChild(fx);
})();
