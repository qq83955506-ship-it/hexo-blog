---
title: Koreplay：插件化拼装的安卓媒体播放器，吉祥物是只小企鹅
date: 2026-12-30 14:30:00
categories: [折腾]
tags: [开源, 播放器, Koreplay]
cover: /images/koreplay-cover.webp
---

Koreplay 是给 Android 手机和平板设计的媒体播放器，10 月建仓，499 星、147 个 Fork，AGPL-3.0 开源。吉祥物叫可啾，一只头顶红黄小天线的钴蓝色小企鹅，爱陪人追剧。

![可啾](/images/koreplay-cover.webp)

![Koreplay 官网展示图](/images/koreplay-app.webp)

它最大的特点是插件化：本体只负责启动和插件校验，界面、播放器、脚本运行环境、追剧扩展全是按需安装的插件。首次打开只有文件管理，连上插件市场装好界面和 Media3 播放器，重启才进主界面。接口依赖什么脚本就装什么运行环境，JAR、JavaScript、Python、Node.js 各有各的插件，不用的一概不装，包体干净。插件变更后应用会核验签名、完整性、架构和兼容性。

![主题与外观设置](/images/koreplay-appearance.webp)

![底部导航栏设置](/images/koreplay-navigation.webp)

功能上点播直播都有：分类筛选、搜索、详情选集，直播频道分组带节目单。播放支持倍速、定时关闭、画中画、后台播放和 DLNA 投屏，竖屏看选集横屏全屏控件。片头片尾跳过时长按剧名保存，启用 TMDB 后还能智能匹配，倒计时 5 秒跳过可取消。

![播放设置](/images/koreplay-player-settings.webp)

弹幕可以搜索匹配，渐变描边字体都能调，还能导入自己的 TTF、OTF 字体。首页 DIY 能给不同分类、横竖屏、深浅色指定独立布局，导航顺序图标宽屏侧栏全可调。备份支持导出到本机文件或 WebDAV 定时备份，接口收藏历史设置一起走。

![弹幕外观设置](/images/koreplay-danmaku.webp)

追剧党有个扩展：装上后详情页点追更进本机周历，按日期看更新，看到 85% 自动标记看过。连接自己的 Trakt 账号还能多设备同步待看列表和已看集数，离线操作排队联网再同步。

官网还补了桌面版：Koreplay PC 支持 Windows、macOS、Linux，基于 Qt 6、Rust 与 libmpv，支持 10-bit HDR、杜比视界、蓝光 ISO，内置 Anime4K、FSR 等实时超分着色器，凭据走系统安全托管。桌面与移动两套原生客户端共享配置格式、首页主题与追更体系。安卓通用本体仅约 12 MB。

安装要 Android 8.0 以上 ARM 手机或平板，Releases 里下文件名含 mobile-universal 的 APK，ARM32 和 ARM64 通用。项目不内置媒体源，接口配置自己在设置里添加。项目主页、下载和官网链接在下面，评论后即可查看：

<div class="comment-lock" data-comment-lock="W3sibGFiZWwiOiAi6aG555uu5Li76aG1IiwgInVybCI6ICJodHRwczovL2dpdGh1Yi5jb20vaW5ncmlkZGFsZXVzYWctZG90Y29tL0tvcmVwbGF5In0sIHsibGFiZWwiOiAiUmVsZWFzZXMg5LiL6L29IEFQSyIsICJ1cmwiOiAiaHR0cHM6Ly9naXRodWIuY29tL2luZ3JpZGRhbGV1c2FnLWRvdGNvbS9Lb3JlcGxheS9yZWxlYXNlcy8ifSwgeyJsYWJlbCI6ICLlrpjmlrnnvZHnq5kiLCAidXJsIjogImh0dHBzOi8vaW5ncmlkZGFsZXVzYWctZG90Y29tLmdpdGh1Yi5pby9Lb3JlcGxheS1zaXRlLyJ9XQ==" style="border:1px dashed var(--anzhiyu-main,#425aef);border-radius:12px;padding:14px 16px;margin:12px 0;line-height:1.8">🔒 项目主页与下载链接已隐藏，<a href="#post-comment">在下方评论后</a>即可查看（评论后稍等几秒自动显示）。</div>
