// 首页/列表页性能优化（2026-12-21 用户批准：不删文章、不去特效）
// 1) 列表封面图（post_bg / todayCard-cover）换成 640px WebP 缩略图
//    缩略图在 source/images/thumb/<原名>.webp，不存在时自动用原图（新文章没做缩略图也不破图）
// 2) 前 8 张封面（轮播+今日卡+首篇）立即加载，其余原生 loading=lazy（只动列表封面，正文图片保持直接加载）
// 3) QQ 头像只要小图，别拉 640px。注意 qlogo 的 s 只认固定档位（40/100/140/640），
//    写 s=240 会被打回 40x40 小图，加载页头像拉到 100px 显示就糊了（2026-12-21 实测）
'use strict';

const fs = require('fs');
const path = require('path');

const thumbDir = path.join(hexo.base_dir, 'source', 'images', 'thumb');
let thumbSet = null;
function hasThumb(stem) {
  if (!thumbSet) {
    try {
      thumbSet = new Set(fs.readdirSync(thumbDir));
    } catch (e) {
      thumbSet = new Set();
    }
  }
  return thumbSet.has(stem + '.webp');
}

// 4) 境外 CDN 脚本/样式改站内自托管（source/js/vendor、source/css/vendor），
//    首页用不上的（灯箱/二维码/快捷键/提示条）加 defer 不挡渲染
//    （2026-12-21 晚用户反馈 F5 仍慢：境外 CDN 单个 0.6–2.4s）
const VENDOR_MAP = {
  'https://cdn.cbd.int/pace-js@1.2.4/pace.min.js': '/js/vendor/pace.min.js',
  'https://cdn.cbd.int/@fancyapps/ui@6.1.6/dist/fancybox/fancybox.umd.js': '/js/vendor/fancybox.umd.js',
  'https://cdn.cbd.int/instant.page@5.2.0/instantpage.js': '/js/vendor/instantpage.js',
  'https://cdn.cbd.int/node-snackbar@0.1.16/dist/snackbar.min.js': '/js/vendor/snackbar.min.js',
  'https://npm.elemecdn.com/anzhiyu-theme-static@1.0.0/dark/dark.js': '/js/vendor/dark.js',
  'https://cdn.cbd.int/anzhiyu-theme-static@1.0.0/waterfall/waterfall.js': '/js/vendor/waterfall.js',
  'https://cdn.cbd.int/qrcodejs@1.0.0/qrcode.min.js': '/js/vendor/qrcode.min.js',
  'https://cdn.cbd.int/pjax@0.2.8/pjax.min.js': '/js/vendor/pjax.min.js',
  'https://cdn.cbd.int/anzhiyu-theme-static@1.1.5/accesskey/accesskey.js': '/js/vendor/accesskey.js',
  'https://cdn.cbd.int/node-snackbar@0.1.16/dist/snackbar.min.css': '/css/vendor/snackbar.min.css',
  'https://cdn.cbd.int/@fancyapps/ui@6.1.6/dist/fancybox/fancybox.css': '/css/vendor/fancybox.css',
  'https://npm.elemecdn.com/anzhiyu-theme-static@1.0.0/swiper/swiper.min.css': '/css/vendor/swiper.min.css',
  'https://cdn.cbd.int/anzhiyu-theme-static@1.1.10/progress_bar/progress_bar.css': '/css/vendor/progress_bar.css',
  'https://cdn.cbd.int/anzhiyu-theme-static@1.1.9/icon/ali_iconfont_css.css': '/css/vendor/ali_iconfont_css.css?v=3'
};
const DEFER_SRC = ['/js/vendor/snackbar.min.js', '/js/tw_cn.js', '/js/vendor/fancybox.umd.js', '/js/vendor/qrcode.min.js'];
// 5) 首屏用不上的重脚本改闲时加载（2026-12-24 极致提速用户批准）：
//    灯箱/二维码/快捷键/瀑布流/本地搜索，浏览器空闲后再拉，不挡首屏
const IDLE_SRC = ['/js/vendor/accesskey.js', '/js/vendor/waterfall.js', '/js/search/local-search.js']; // 注意：fancybox/qrcode 被 main.js 初始化直接调用，闲时加载会抛错打断菜单绑定，只能 defer
const IDLE_LOADER = '<script>/*idle-scripts*/(function(){var l=' + JSON.stringify(IDLE_SRC) + ';function go(){l.forEach(function(s){var t=document.createElement("script");t.src=s;t.defer=true;document.body.appendChild(t)})}if("requestIdleCallback" in window){requestIdleCallback(go,{timeout:2500})}else{setTimeout(go,1500)}})();</script>';


// 作者卡样式内联（2026-12-21 晚外链 joe-card.css 未生效致卡片散架，内联兜底）
const JOE_CSS = '/* 博主卡片（复刻 theme-joe-next BloggerCard，CC BY-NC-SA 4.0） */\n.card-widget.card-info{display:none!important}\n.joe-card{position:relative;overflow:hidden;background:var(--anzhiyu-card-bg,#fff);border-radius:12px;box-shadow:0 8px 16px -4px rgba(44,45,48,.05);padding:45px 15px 15px;margin-bottom:16px}\n.joe-card::before{content:"";position:absolute;top:90px;left:0;width:100%;height:30px;z-index:2;background:linear-gradient(to bottom,rgba(255,255,255,0),var(--anzhiyu-card-bg,#fff))}\n[data-theme=dark] .joe-card::before{background:linear-gradient(to bottom,rgba(0,0,0,0),var(--anzhiyu-card-bg,#1d1e22))}\n.joe-card .jc-cover{position:absolute;top:0;left:0;width:100%;height:120px;object-fit:cover;z-index:1}\n.joe-card .jc-user{position:relative;z-index:4;display:flex;flex-direction:column;align-items:center;padding-bottom:15px}\n.joe-card .jc-avatar-wrap{position:relative;width:75px;height:75px;margin-bottom:12px;user-select:none}\n.joe-card .jc-avatar{display:block;width:75px;height:75px;padding:5px;object-fit:cover;background:rgba(128,128,128,.15);border-radius:50%;transition:transform .75s ease}\n.joe-card .jc-avatar-wrap.round .jc-avatar{border-radius:6px}\n.joe-card .jc-avatar:hover{transform:rotate(360deg)}\n.joe-card .jc-frame{position:absolute;left:0;top:0;z-index:2;width:75px;height:75px;max-width:unset;pointer-events:none;transform:scale(1.23);filter:drop-shadow(1px 1px 2px rgba(0,0,0,.25))}\n.joe-card .jc-frame.bird-girl{left:-2px;top:-2px;width:80px;height:80px}\n.joe-card .jc-frame.flower-ring,.joe-card .jc-frame.festival-luck{left:-3px;top:-2px;width:78px;height:78px}\n.joe-card .jc-frame.lantern-cloud{left:-5px;top:-3px;width:78px;height:78px}\n.joe-card .jc-frame.ease-cloud,.joe-card .jc-frame.happy-mouse{left:-1px;width:80px;height:80px}\n.joe-card .jc-frame.two-mouse{left:-3px;top:-4px;width:82px;height:82px}\n.joe-card .jc-frame.christmas-knot{left:-7px;top:-15px;width:90px;height:90px}\n.joe-card .jc-frame.christmas-ring{left:-4px;top:-2px;width:80px;height:80px}\n.joe-card .jc-frame.santa-claus{left:-13px;top:-8px;width:88px;height:88px}\n.joe-card .jc-frame.cactus{left:-3px;top:-4px;width:82px;height:82px}\n.joe-card .jc-frame.rabbit{left:-7px;top:-8px;width:90px;height:90px}\n.joe-card .jc-frame.gaoda{left:-12px;top:-11px;width:98px;height:98px}\n.joe-card .jc-frame.donut{left:-2px;top:-6px;width:78px;height:80px}\n.joe-card .jc-frame.bat,.joe-card .jc-frame.orchid,.joe-card .jc-frame.gulu{left:-11px;top:-12px;width:98px;height:98px}\n.joe-card .jc-frame.bilibili{left:-11px;top:-10px;width:90px;height:90px}\n.joe-card .jc-frame.constellation{left:-7px;top:-8px;width:90px;height:90px}\n.joe-card .jc-frame.putin{left:-9px;top:-10px;width:97px;height:97px}\n.joe-card .jc-frame.princess{left:-10px;top:-10px;width:94px;height:94px}\n.joe-card .jc-frame.mangci{left:-11px;top:-11px;width:97px;height:97px}\n.joe-card .jc-frame.maid{left:-11px;top:-13px;width:98px;height:98px}\n.joe-card .jc-frame.gufeng{left:-5px;top:-8px;width:90px;height:90px}\n.joe-card .jc-widget{position:absolute;left:0;top:-10px;z-index:3;width:75px;max-width:unset;pointer-events:none}\n.joe-card .jc-widget.wing{top:-28px}\n.joe-card .jc-widget.rotate-heart{top:8px}\n.joe-card .jc-widget.fall-in-love{left:-23px;top:-13px;width:115px}\n.joe-card .jc-name{color:#425AEF;margin-bottom:10px;text-align:center;font-size:16px;font-weight:500;text-shadow:1px 1px 8px rgba(66,90,239,.4);text-decoration:none}\n.joe-card .jc-level{height:24px;margin-left:2px;vertical-align:middle}\n.joe-card .jc-motto{text-align:center;word-break:break-word;margin:0;line-height:1.6}\n.joe-card .jc-count{width:100%;padding-bottom:10px;display:flex;align-items:center}\n.joe-card .jc-count .item{position:relative;flex:1;display:flex;flex-direction:column;align-items:center;font-size:12px;opacity:.85;text-decoration:none;color:inherit}\n.joe-card .jc-count .item:after{position:absolute;top:12px;right:0;content:"";width:1px;height:30px;background:rgba(128,128,128,.25)}\n.joe-card .jc-count .item:last-child:after{display:none}\n.joe-card .jc-count .num{font-weight:500;font-size:22px;margin-bottom:3px}\n.joe-card .jc-social{display:flex;justify-content:center;gap:14px;padding-top:6px}\n.joe-card .jc-social a{font-size:20px;color:inherit;opacity:.8}\n.joe-card .jc-social a:hover{opacity:1;color:#425AEF}\n.joe-card .jc-ribbons{opacity:0;position:absolute;z-index:5;pointer-events:none;left:0;top:0}\n.joe-card:hover .jc-ribbons{opacity:1}\n.joe-card .jc-picker{position:relative;z-index:6;text-align:center;margin-top:10px}\n.joe-card .jc-picker select{max-width:46%;font-size:12px;border-radius:6px;padding:2px}\n\n.jc-picker{padding:10px 12px;border-top:1px dashed #e3e8f7}\n.jc-picker-title{font-size:12px;color:#999;margin:6px 0}\n.jc-picker-grid{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}\n.jc-pick{background:none;border:2px solid transparent;border-radius:10px;padding:4px 2px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:2px}\n.jc-pick img{width:44px;height:44px;object-fit:contain}\n.jc-pick span{font-size:10px;color:#999;word-break:break-all;line-height:1.1}\n.jc-pick.active{border-color:#425aef;background:rgba(66,90,239,.08)}\n.jc-none{display:flex;align-items:center;justify-content:center;width:44px;height:44px;color:#bbb}\n.jc-social a{color:#425aef;display:inline-flex;margin:0 6px}\n.weather-card{padding:14px 16px;margin-top:16px}\n.wc-head{font-weight:700;margin-bottom:8px}\n.wc-now{display:flex;align-items:baseline;gap:10px}\n.wc-big{font-size:26px;font-weight:700}\n.wc-sub{color:#999;font-size:13px;margin:4px 0 10px}\n.wc-days{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;text-align:center}\n.wc-day{display:flex;flex-direction:column;gap:2px;font-size:12px;color:#666;background:rgba(66,90,239,.06);border-radius:10px;padding:8px 2px}\n.wc-ico{font-size:18px}\n.blog-comments{padding:18px;margin-top:20px}\n.bc-head{font-size:18px;font-weight:700;margin-bottom:12px}\n.bc-row{display:flex;gap:10px;margin-bottom:10px}\n.bc-row input{flex:1;padding:9px 12px;border:1px solid #e3e8f7;border-radius:10px;background:transparent;color:inherit}\n.bc-content{width:100%;padding:10px 12px;border:1px solid #e3e8f7;border-radius:10px;background:transparent;color:inherit;box-sizing:border-box}\n.bc-actions{display:flex;justify-content:space-between;align-items:center;margin:10px 0 16px}\n.bc-msg{color:#e1251b;font-size:13px}\n.bc-submit{background:#425aef;color:#fff;border:none;border-radius:10px;padding:9px 22px;cursor:pointer}\n.bc-item{border-top:1px dashed #e3e8f7;padding:12px 0}\n.bc-meta{display:flex;gap:12px;align-items:center;flex-wrap:wrap}\n.bc-meta a{font-weight:700}\n.bc-loc,.bc-time{color:#999;font-size:12px}\n.bc-text{margin-top:6px;white-space:pre-wrap;word-break:break-word}\n.bc-empty{color:#999;text-align:center;padding:16px 0}\n.yiyan-card{padding:14px 16px;margin-top:16px}\n.yy-head{font-weight:700;margin-bottom:8px}\n.yy-body{line-height:1.7}\n.yy-moyu{margin-top:10px}\n.yy-moyu img{width:100%;border-radius:10px;display:block}\n';

// 6) CF Pages 缓存头（2026-12-24 极致提速）：HTML 边缘缓存 5 分钟 + SWR，
//    静态资源长缓存。Hexo 不拷贝下划线文件，生成后手动写 public/_headers
hexo.extend.filter.register('after_generate', function () {
  const headers = [
    '/*',
    '  X-Blog-Perf: 1',
    '  Cache-Control: public, max-age=0, s-maxage=300, stale-while-revalidate=86400',
    '/js/*',
    '  Cache-Control: public, max-age=86400, stale-while-revalidate=604800',
    '/css/*',
    '  Cache-Control: public, max-age=86400, stale-while-revalidate=604800',
    '/images/*',
    '  Cache-Control: public, max-age=604800, stale-while-revalidate=2592000',
    '/img/*',
    '  Cache-Control: public, max-age=604800, stale-while-revalidate=2592000',
    ''
  ].join('\n');
  try { fs.writeFileSync(path.join(hexo.public_dir, '_headers'), headers); } catch (e) {}
});

hexo.extend.filter.register('after_render:html', function (str) {
  if (str.indexOf('joe-card-inline') === -1) str = str.replace('</head>', '<style id="joe-card-inline">' + JOE_CSS + '</style></head>');
  for (const [from, to] of Object.entries(VENDOR_MAP)) {
    str = str.split(from).join(to);
  }
  for (const src of DEFER_SRC) {
    str = str.replace('<script src="' + src + '">', '<script defer src="' + src + '">');
    str = str.replace('<script charset="UTF-8" src="' + src + '">', '<script defer charset="UTF-8" src="' + src + '">');
  }
  let idleUsed = false;
  for (const src of IDLE_SRC) {
    const before = str;
    str = str.replace(new RegExp('<script[^>]*src="' + src.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '"[^>]*></script>'), '');
    if (str !== before) idleUsed = true;
  }
  if (idleUsed && str.indexOf('idle-scripts') === -1) {
    str = str.replace('</body>', IDLE_LOADER + '</body>');
  }
  let coverIndex = 0;
  let firstCover = null;
  str = str.replace(/<img\b[^>]*>/g, function (tag) {
    // QQ 头像缩小请求尺寸（加载页大头像保持 640 高清，其余用 140 档）
    if (tag.indexOf('q1.qlogo.cn') !== -1) {
      if (/class="[^"]*\bloading-img\b/.test(tag)) return tag;
      return tag.replace(/s=640/, 's=140');
    }
    const isCover = /class="[^"]*\b(post_bg|todayCard-cover)\b/.test(tag);
    if (!isCover) return tag;
    coverIndex += 1;
    let out = tag;
    const m = out.match(/src="\/images\/([^"/]+)\.(?:jpe?g|png|webp)"/i);
    if (m && hasThumb(m[1])) {
      out = out.replace(m[0], 'src="/images/thumb/' + m[1] + '.webp?v=2"');
    }
    if (coverIndex === 1) {
      const sm = out.match(/src="([^"]+)"/);
      if (sm) firstCover = sm[1];
    }
    if (/loading=/.test(out)) return out;
    if (coverIndex <= 2) {
      out = out.replace('<img', '<img loading="eager" fetchpriority="high" decoding="async"');
    } else if (coverIndex <= 4) {
      out = out.replace('<img', '<img loading="eager" decoding="async"');
    } else {
      out = out.replace('<img', '<img loading="lazy" decoding="async"');
    }
    return out;
  });
  if (firstCover && str.indexOf('rel="preload" as="image"') === -1) {
    str = str.replace('</head>', '<link rel="preload" as="image" fetchpriority="high" href="' + firstCover + '"></head>');
  }
  return str;
});
