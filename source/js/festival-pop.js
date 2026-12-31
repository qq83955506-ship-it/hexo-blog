/* 节日/节气海报进站弹窗：仅当天（Asia/Shanghai）弹出，关掉后本次浏览不再弹，次日自动消失。 */
(function () {
  'use strict';
  var DATE = '2027-01-01';
  var IMG = '/images/yuandan-2027-poster.webp';
  var ALT = '元旦海报';
  var TEXT = '2027，新年伊始，万象更新。';
  var BTN = '元旦快乐';
  var today = '';
  try {
    today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Shanghai' }).format(new Date());
  } catch (e) {
    var d = new Date();
    today = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  if (today !== DATE) return;
  try {
    if (sessionStorage.getItem('festival-pop-seen-' + DATE)) return;
    var css = document.createElement('style');
    css.textContent = '#festival-pop{position:fixed;inset:0;z-index:10000;background:rgba(10,16,38,.72);display:flex;align-items:center;justify-content:center;padding:20px;box-sizing:border-box}' +
      '#festival-pop .card{max-width:min(420px,92vw);max-height:92vh;overflow:auto;background:#fff8ee;border-radius:18px;padding:14px;text-align:center;box-shadow:0 18px 60px rgba(0,0,0,.45)}' +
      '#festival-pop img{width:100%;border-radius:12px;display:block}' +
      '#festival-pop p{margin:14px 6px 6px;font-size:17px;line-height:1.6;color:#3a2a1a}' +
      '#festival-pop button{margin:10px 0 4px;border:0;border-radius:999px;padding:10px 34px;font-size:15px;background:#b91c1c;color:#fff;cursor:pointer}';
    document.head.appendChild(css);
    var pop = document.createElement('div');
    pop.id = 'festival-pop';
    pop.innerHTML = '<div class="card"><img src="' + IMG + '" alt="' + ALT + '"><p>' + TEXT + '</p><button type="button">' + BTN + '</button></div>';
    document.body.appendChild(pop);
    var closePop = function () {
      pop.remove();
      try { sessionStorage.setItem('festival-pop-seen-' + DATE, '1'); } catch (e) {}
    };
    pop.querySelector('button').addEventListener('click', closePop);
    var btn = pop.querySelector('button');
    var left = 3;
    btn.textContent = BTN + '（' + left + '）';
    var timer = setInterval(function () {
      left -= 1;
      if (left <= 0) { clearInterval(timer); closePop(); }
      else { btn.textContent = BTN + '（' + left + '）'; }
    }, 1000);
    pop.addEventListener('click', function (e) { if (e.target === pop) closePop(); });
  } catch (e) { /* 弹窗失败不影响页面 */ }
})();
