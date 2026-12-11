---
title: 音乐馆
date: 2026-12-11 18:49:00
---

<div id="lx-player" style="font-size:14px">
<div style="display:flex;gap:10px;align-items:center">
<img id="lx-cover" style="width:56px;height:56px;border-radius:8px;object-fit:cover" alt="">
<div style="flex:1;min-width:0"><div id="lx-title" style="font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">加载歌单中…</div>
<div id="lx-artist" style="opacity:.7;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"></div></div></div>
<div style="display:flex;gap:8px;align-items:center;margin-top:10px">
<button id="lx-prev" style="cursor:pointer">⏮</button>
<button id="lx-play" style="cursor:pointer;font-size:18px">▶️</button>
<button id="lx-next" style="cursor:pointer">⏭</button>
<input id="lx-seek" type="range" value="0" min="0" max="100" style="flex:1">
<span id="lx-time" style="font-size:12px;opacity:.7">0:00</span></div>
<ul id="lx-list" style="list-style:none;margin:10px 0 0;padding:0;max-height:240px;overflow:auto"></ul>
<audio id="lx-audio" preload="none"></audio></div>
<script>
(function(){var list=[],idx=0;var $=function(id){return document.getElementById(id)};
var audio=$('lx-audio');
function fmt(s){if(!isFinite(s))return '0:00';s=Math.floor(s);return Math.floor(s/60)+':'+('0'+s%60).slice(-2)}
function render(){var ul=$('lx-list');ul.innerHTML='';list.forEach(function(s,i){var li=document.createElement('li');
li.textContent=(i+1)+'. '+s.name+' - '+s.artist;li.style.cssText='padding:4px 6px;cursor:pointer;border-radius:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis'+(i===idx?';background:rgba(66,90,239,.15);font-weight:600':'');
li.onclick=function(){play(i)};ul.appendChild(li)})}
function show(){$('lx-title').textContent=list[idx].name;$('lx-artist').textContent=list[idx].artist;
fetch('https://api.injahow.cn/meting/?server=tencent&type=pic&id='+list[idx].picId).then(function(r){return r.text()}).catch(function(){});
$('lx-cover').src='https://y.gtimg.cn/music/photo_new/T002R300x300M000'+list[idx].picId+'.jpg';render()}
function play(i){idx=i;show();$('lx-title').textContent='解析中… '+list[idx].name;
fetch('https://api.xunhuisi.store/API/QQMusic/Song.php?mid='+list[idx].id+'&type=json').then(function(r){return r.json()}).then(function(d){
if(d.music_url){audio.src=d.music_url;audio.play();$('lx-play').textContent='⏸️';show()}
else{$('lx-title').textContent='这首暂时播不了，自动下一首';setTimeout(function(){play((idx+1)%list.length)},1500)}
}).catch(function(){$('lx-title').textContent='解析失败，自动下一首';setTimeout(function(){play((idx+1)%list.length)},1500)})}
fetch('https://api.injahow.cn/meting/?server=tencent&type=playlist&id=9590799858').then(function(r){return r.json()}).then(function(d){
list=d.map(function(s){var m=/id=([A-Za-z0-9]+)/.exec(s.url||'');var p=/id=([A-Za-z0-9]+)/.exec(s.pic||'');
return{name:s.name,artist:s.artist,id:m?m[1]:'',picId:p?p[1]:''}}).filter(function(s){return s.id});
idx=Math.floor(Math.random()*list.length);show()}).catch(function(){$('lx-title').textContent='歌单加载失败'});
$('lx-play').onclick=function(){if(!audio.src){play(idx);return}
if(audio.paused){audio.play();$('lx-play').textContent='⏸️'}else{audio.pause();$('lx-play').textContent='▶️'}};
$('lx-next').onclick=function(){play((idx+1)%list.length)};
$('lx-prev').onclick=function(){play((idx-1+list.length)%list.length)};
audio.onended=function(){play((idx+1)%list.length)};
audio.ontimeupdate=function(){if(audio.duration){$('lx-seek').value=audio.currentTime/audio.duration*100;$('lx-time').textContent=fmt(audio.currentTime)+' / '+fmt(audio.duration)}};
$('lx-seek').oninput=function(){if(audio.duration)audio.currentTime=$('lx-seek').value/100*audio.duration};
})();
</script>
