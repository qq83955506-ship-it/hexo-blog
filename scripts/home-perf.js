// 首页/列表页性能优化（2026-12-21 用户批准：不删文章、不去特效）
// 1) 列表封面图（post_bg / todayCard-cover）换成 640px WebP 缩略图
//    缩略图在 source/images/thumb/<原名>.webp，不存在时自动用原图（新文章没做缩略图也不破图）
// 2) 前 8 张封面（轮播+今日卡+首篇）立即加载，其余原生 loading=lazy（只动列表封面，正文图片保持直接加载）
// 3) QQ 头像只要小图，别拉 640px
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

hexo.extend.filter.register('after_render:html', function (str) {
  let coverIndex = 0;
  str = str.replace(/<img\b[^>]*>/g, function (tag) {
    // QQ 头像缩小请求尺寸
    if (tag.indexOf('q1.qlogo.cn') !== -1) {
      return tag.replace(/s=640/, 's=240');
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
