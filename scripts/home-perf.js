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
  'https://cdn.cbd.int/anzhiyu-theme-static@1.1.9/icon/ali_iconfont_css.css': '/css/vendor/ali_iconfont_css.css?v=2'
};
const DEFER_SRC = ['/js/vendor/fancybox.umd.js', '/js/vendor/snackbar.min.js', '/js/vendor/qrcode.min.js', '/js/vendor/accesskey.js', '/js/tw_cn.js'];

hexo.extend.filter.register('after_render:html', function (str) {
  for (const [from, to] of Object.entries(VENDOR_MAP)) {
    str = str.split(from).join(to);
  }
  for (const src of DEFER_SRC) {
    str = str.replace('<script src="' + src + '">', '<script defer src="' + src + '">');
    str = str.replace('<script charset="UTF-8" src="' + src + '">', '<script defer charset="UTF-8" src="' + src + '">');
  }
  let coverIndex = 0;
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
      out = out.replace(m[0], 'src="/images/thumb/' + m[1] + '.webp"');
    }
    if (/loading=/.test(out)) return out;
    if (coverIndex <= 2) {
      out = out.replace('<img', '<img loading="eager" fetchpriority="high" decoding="async"');
    } else if (coverIndex <= 8) {
      out = out.replace('<img', '<img loading="eager" decoding="async"');
    } else {
      out = out.replace('<img', '<img loading="lazy" decoding="async"');
    }
    return out;
  });
  return str;
});
