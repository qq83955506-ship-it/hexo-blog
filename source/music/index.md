---
title: 音乐馆
date: 2026-12-11 18:49:00
comments: false
---

<style>
#mp{--mp-accent:#ff6a00;--mp-accent2:#ff9a3d;position:relative;border-radius:28px;padding:28px 24px 20px;overflow:hidden;
background:rgba(255,255,255,.55);backdrop-filter:blur(24px) saturate(1.6);-webkit-backdrop-filter:blur(24px) saturate(1.6);
border:1px solid rgba(255,255,255,.65);box-shadow:0 18px 50px rgba(30,40,90,.16),inset 0 1px 0 rgba(255,255,255,.8);
font-family:"MiSans","PingFang SC","Microsoft YaHei",sans-serif;color:#1c1e26}
[data-theme="dark"] #mp{background:rgba(28,30,40,.55);border-color:rgba(255,255,255,.14);color:#f2f3f7;
box-shadow:0 18px 50px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.12)}
#mp-glow{position:absolute;inset:-40%;background-size:cover;background-position:center;filter:blur(70px) saturate(1.8);opacity:.45;pointer-events:none;transition:opacity .6s}
#mp>*{position:relative;z-index:1}
#mp-disc-wrap{display:flex;flex-direction:column;align-items:center;text-align:center}
#mp-disc{width:190px;height:190px;border-radius:50%;padding:6px;background:linear-gradient(145deg,rgba(255,255,255,.85),rgba(255,255,255,.25));
box-shadow:0 16px 40px rgba(20,25,60,.28),inset 0 1px 0 #fff;position:relative}
[data-theme="dark"] #mp-disc{background:linear-gradient(145deg,rgba(255,255,255,.28),rgba(255,255,255,.06))}
#mp-cover{width:100%;height:100%;border-radius:50%;object-fit:cover;display:block;animation:mp-spin 16s linear infinite;animation-play-state:paused}
#mp.playing #mp-cover{animation-play-state:running}
@keyframes mp-spin{to{transform:rotate(360deg)}}
#mp-disc::after{content:"";position:absolute;left:50%;top:50%;width:34px;height:34px;transform:translate(-50%,-50%);border-radius:50%;
background:rgba(255,255,255,.92);box-shadow:inset 0 0 0 6px rgba(0,0,0,.08),0 2px 8px rgba(0,0,0,.2)}
#mp-title{margin-top:20px;font-size:21px;font-weight:700;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#mp-artist{margin-top:5px;font-size:14px;opacity:.62;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#mp-eq{display:flex;gap:3px;align-items:flex-end;height:16px;margin-top:12px}
#mp-eq i{width:4px;height:5px;border-radius:2px;background:linear-gradient(180deg,var(--mp-accent2),var(--mp-accent))}
#mp.playing #mp-eq i{animation:mp-eq .7s ease-in-out infinite alternate}
#mp-eq i:nth-child(2){animation-delay:.15s!important}#mp-eq i:nth-child(3){animation-delay:.3s!important}
#mp-eq i:nth-child(4){animation-delay:.1s!important}#mp-eq i:nth-child(5){animation-delay:.25s!important}
@keyframes mp-eq{from{height:5px}to{height:16px}}
#mp-progress{display:flex;align-items:center;gap:12px;margin-top:18px;font-size:12px;opacity:.95}
#mp-progress span{opacity:.65;font-variant-numeric:tabular-nums;min-width:38px}
#mp-time-cur{text-align:right}
input.mp-range{-webkit-appearance:none;appearance:none;flex:1;height:6px;border-radius:3px;outline:none;cursor:pointer;
background:linear-gradient(90deg,var(--mp-accent) var(--fill,0%),rgba(130,135,155,.32) var(--fill,0%))}
input.mp-range::-webkit-slider-thumb{-webkit-appearance:none;width:18px;height:18px;border-radius:50%;background:#fff;
border:none;box-shadow:0 2px 10px rgba(255,106,0,.55),0 0 0 4px rgba(255,106,0,.18);transition:transform .15s}
input.mp-range::-webkit-slider-thumb:hover{transform:scale(1.2)}
input.mp-range::-moz-range-thumb{width:18px;height:18px;border-radius:50%;background:#fff;border:none;box-shadow:0 2px 10px rgba(255,106,0,.55)}
#mp-controls{display:flex;align-items:center;justify-content:center;gap:18px;margin-top:20px}
.mp-btn{border:none;cursor:pointer;display:flex;align-items:center;justify-content:center;border-radius:50%;
background:rgba(255,255,255,.65);color:inherit;box-shadow:0 6px 18px rgba(30,40,90,.14),inset 0 1px 0 rgba(255,255,255,.9);
backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);transition:transform .15s,box-shadow .15s,background .15s}
[data-theme="dark"] .mp-btn{background:rgba(255,255,255,.12);box-shadow:0 6px 18px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.16)}
.mp-btn:hover{transform:translateY(-2px) scale(1.05)}
.mp-btn:active{transform:scale(.93)}
.mp-btn svg{width:22px;height:22px;fill:currentColor}
.mp-btn.small{width:44px;height:44px}.mp-btn.small svg{width:19px;height:19px}
.mp-btn.mid{width:56px;height:56px}
#mp-play{width:76px;height:76px;color:#fff;background:linear-gradient(145deg,var(--mp-accent2),var(--mp-accent));
box-shadow:0 14px 34px rgba(255,106,0,.45),inset 0 1px 0 rgba(255,255,255,.55)}
#mp-play:hover{box-shadow:0 18px 40px rgba(255,106,0,.55),inset 0 1px 0 rgba(255,255,255,.55)}
#mp-play svg{width:32px;height:32px}
#mp-play .ic-pause{display:none}
#mp.playing #mp-play .ic-play{display:none}
#mp.playing #mp-play .ic-pause{display:block}
.mp-btn.on{color:var(--mp-accent);box-shadow:0 6px 18px rgba(255,106,0,.3),inset 0 0 0 2px rgba(255,106,0,.45)}
#mp-volume{display:flex;align-items:center;gap:10px;margin:20px auto 0;max-width:280px;font-size:13px;opacity:.9}
#mp-volume svg{width:18px;height:18px;fill:currentColor;opacity:.65;flex:none}
#mp-list-head{display:flex;justify-content:space-between;align-items:center;margin:26px 4px 10px;font-weight:700;font-size:15px}
#mp-count{font-weight:400;font-size:12px;opacity:.55}
#mp-list{list-style:none;margin:0;padding:0;max-height:380px;overflow:auto;scrollbar-width:thin}
#mp-list li{display:flex;align-items:center;gap:12px;padding:9px 12px;border-radius:16px;cursor:pointer;transition:background .15s,transform .15s}
#mp-list li:hover{background:rgba(255,255,255,.55);transform:translateX(3px)}
[data-theme="dark"] #mp-list li:hover{background:rgba(255,255,255,.09)}
#mp-list li.active{background:linear-gradient(90deg,rgba(255,106,0,.16),rgba(255,154,61,.07));box-shadow:inset 0 0 0 1px rgba(255,106,0,.28)}
#mp-list .no{width:26px;text-align:center;font-size:13px;opacity:.45;font-variant-numeric:tabular-nums;flex:none}
#mp-list li.active .no{color:var(--mp-accent);opacity:1;font-weight:700}
#mp-list img{width:42px;height:42px;border-radius:11px;object-fit:cover;flex:none;box-shadow:0 4px 12px rgba(0,0,0,.18)}
#mp-list .meta{flex:1;min-width:0}
#mp-list .name{font-size:14.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#mp-list li.active .name{color:var(--mp-accent)}
#mp-list .artist{font-size:12.5px;opacity:.55;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px}
#mp-list .bars{display:none;gap:2.5px;align-items:flex-end;height:14px;flex:none}
#mp-list li.active .bars{display:flex}
#mp-list .bars i{width:3.5px;height:5px;border-radius:2px;background:var(--mp-accent)}
#mp.playing #mp-list li.active .bars i{animation:mp-eq .7s ease-in-out infinite alternate}
#mp-list .bars i:nth-child(2){animation-delay:.2s!important}#mp-list .bars i:nth-child(3){animation-delay:.35s!important}
@media(max-width:560px){ #mp{padding:22px 16px 16px;border-radius:24px}#mp-disc{width:156px;height:156px}
#mp-controls{gap:12px}#mp-play{width:68px;height:68px}.mp-btn.mid{width:50px;height:50px}.mp-btn.small{width:40px;height:40px}
#mp-title{font-size:18px}#mp-list{max-height:320px}}
@media(prefers-reduced-motion:reduce){ #mp-cover,#mp-eq i,#mp-list .bars i{animation:none!important}}
</style>

<div id="mp">
<div id="mp-glow"></div>
<div id="mp-disc-wrap">
<div id="mp-disc"><img id="mp-cover" alt="封面"></div>
<div id="mp-title">加载歌单中…</div>
<div id="mp-artist"></div>
<div id="mp-eq"><i></i><i></i><i></i><i></i><i></i></div>
</div>
<div id="mp-progress"><span id="mp-time-cur">0:00</span>
<input id="mp-seek" class="mp-range" type="range" value="0" min="0" max="100" step="0.1" aria-label="播放进度">
<span id="mp-time-dur">0:00</span></div>
<div id="mp-controls">
<button id="mp-shuffle" class="mp-btn small" title="随机播放" aria-label="随机播放"><svg viewBox="0 0 24 24"><path d="M10.6 9.2 5.4 4H2v2h2.6l4.2 4.2 1.8-1zM14.2 4l2.4 2.4L14 9l1.4 1.4L18 7.8V10h2V4h-5.8zM5.4 20l5.2-5.2-1.8-1L4.6 18H2v2h3.4zm11.2-2.4L14.2 20H20v-6h-2v2.2l-2.6-2.6-1.4 1.4 2.6 2.6zM12 10.6l-1.4 1.4 2.8 2.8 1.4-1.4L12 10.6z"/></svg></button>
<button id="mp-prev" class="mp-btn mid" title="上一首" aria-label="上一首"><svg viewBox="0 0 24 24"><path d="M6 5h2.5v14H6zM20 5.8v12.4c0 .8-.9 1.3-1.6.9L9.6 13a1.15 1.15 0 0 1 0-2L18.4 4.9c.7-.4 1.6.1 1.6.9z"/></svg></button>
<button id="mp-play" class="mp-btn" title="播放/暂停" aria-label="播放/暂停">
<svg class="ic-play" viewBox="0 0 24 24"><path d="M8 5.5v13c0 .8.9 1.3 1.6.9l10-6.5c.6-.4.6-1.4 0-1.8l-10-6.5C8.9 4.2 8 4.7 8 5.5z"/></svg>
<svg class="ic-pause" viewBox="0 0 24 24"><path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z"/></svg></button>
<button id="mp-next" class="mp-btn mid" title="下一首" aria-label="下一首"><svg viewBox="0 0 24 24"><path d="M15.5 5H18v14h-2.5zM4 5.8v12.4c0 .8.9 1.3 1.6.9l8.8-6.1a1.15 1.15 0 0 0 0-2L5.6 4.9C4.9 4.5 4 5 4 5.8z"/></svg></button>
<button id="mp-repeat" class="mp-btn small" title="单曲循环" aria-label="单曲循环"><svg viewBox="0 0 24 24"><path d="M17 2.5 21 6.5l-4 4V7.8H8.5A3.5 3.5 0 0 0 5 11.3v1H3v-1a5.5 5.5 0 0 1 5.5-5.5H17V2.5zM7 21.5 3 17.5l4-4v2.7h8.5a3.5 3.5 0 0 0 3.5-3.5v-1h2v1a5.5 5.5 0 0 1-5.5 5.5H7v2.8z"/></svg></button>
</div>
<div id="mp-volume"><svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4.5v-15L8 9H4zm13.5 3a3.5 3.5 0 0 0-2-3.15v6.3a3.5 3.5 0 0 0 2-3.15z"/></svg>
<input id="mp-vol" class="mp-range" type="range" value="70" min="0" max="100" aria-label="音量"></div>
<div id="mp-list-head"><span>歌单</span><span id="mp-count"></span></div>
<ul id="mp-list"></ul>
<audio id="mp-audio" preload="none"></audio>
</div>

<script>
(function(){var list=[],idx=0,shuffle=false,repeat=false,fails=0;
var $=function(id){return document.getElementById(id)};
var root=$('mp'),audio=$('mp-audio');audio.volume=.7;
function fmt(s){if(!isFinite(s))return'0:00';s=Math.floor(s);return Math.floor(s/60)+':'+('0'+s%60).slice(-2)}
function coverUrl(s){return s.picId?'https://y.gtimg.cn/music/photo_new/T002R300x300M000'+s.picId+'.jpg':'/images/thumb/card-bg.webp'}
function fill(el){el.style.setProperty('--fill',el.value+'%')}
function render(){var ul=$('mp-list');ul.innerHTML='';
list.forEach(function(s,i){var li=document.createElement('li');if(i===idx)li.className='active';
li.innerHTML='<span class="no">'+(i+1)+'</span><img loading="lazy" alt="" src="'+coverUrl(s)+
'"><div class="meta"><div class="name"></div><div class="artist"></div></div><span class="bars"><i></i><i></i><i></i></span>';
li.querySelector('.name').textContent=s.name;li.querySelector('.artist').textContent=s.artist;
li.onclick=function(){play(i)};ul.appendChild(li)});
$('mp-count').textContent='共 '+list.length+' 首';
var act=ul.querySelector('li.active');if(act)act.scrollIntoView({block:'nearest'})}
function show(){$('mp-title').textContent=list[idx].name;$('mp-artist').textContent=list[idx].artist;
$('mp-cover').src=coverUrl(list[idx]);$('mp-glow').style.backgroundImage='url('+coverUrl(list[idx])+')';render()}
function nextIdx(){if(shuffle&&list.length>1){var n;do{n=Math.floor(Math.random()*list.length)}while(n===idx);return n}
return(idx+1)%list.length}
function play(i){if(!list.length)return;idx=i;show();$('mp-title').textContent='解析中… '+list[idx].name;
fetch('https://api.xunhuisi.store/API/QQMusic/Song.php?mid='+list[idx].id+'&type=json')
.then(function(r){return r.json()}).then(function(d){
if(d.music_url){fails=0;audio.src=d.music_url;audio.play();show()}
else{skip()}}).catch(skip)}
function skip(){fails++;if(fails>=list.length){$('mp-title').textContent='歌单暂时都播不了';return}
$('mp-title').textContent='这首暂时播不了，自动下一首';
setTimeout(function(){play(nextIdx())},1500)}
fetch('https://api.injahow.cn/meting/?server=tencent&type=playlist&id=9590799858')
.then(function(r){return r.json()}).then(function(d){
list=d.map(function(s){var m=/id=([A-Za-z0-9]+)/.exec(s.url||'');var p=/id=([A-Za-z0-9]+)/.exec(s.pic||'');
return{name:s.name,artist:s.artist,id:m?m[1]:'',picId:p?p[1]:''}}).filter(function(s){return s.id});
idx=Math.floor(Math.random()*list.length);show()})
.catch(function(){$('mp-title').textContent='歌单加载失败'});
$('mp-play').onclick=function(){if(!audio.src){play(idx);return}
if(audio.paused)audio.play();else audio.pause()};
$('mp-next').onclick=function(){play(nextIdx())};
$('mp-prev').onclick=function(){play((idx-1+list.length)%list.length)};
$('mp-shuffle').onclick=function(){shuffle=!shuffle;this.classList.toggle('on',shuffle)};
$('mp-repeat').onclick=function(){repeat=!repeat;this.classList.toggle('on',repeat)};
audio.onplay=function(){root.classList.add('playing')};
audio.onpause=function(){root.classList.remove('playing')};
audio.onended=function(){play(repeat?idx:nextIdx())};
audio.ontimeupdate=function(){if(audio.duration){var v=audio.currentTime/audio.duration*100;
$('mp-seek').value=v;fill($('mp-seek'));
$('mp-time-cur').textContent=fmt(audio.currentTime);$('mp-time-dur').textContent=fmt(audio.duration)}};
$('mp-seek').oninput=function(){fill(this);if(audio.duration)audio.currentTime=this.value/100*audio.duration};
$('mp-vol').oninput=function(){fill(this);audio.volume=this.value/100};
fill($('mp-seek'));fill($('mp-vol'));
})();
</script>
