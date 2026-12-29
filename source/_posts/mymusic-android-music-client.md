---
title: myMusic：手机平板电视都能用的开源音乐客户端
date: 2026-12-29 21:10:00
categories: [折腾]
tags: [开源, 音乐, myMusic]
cover: /images/mymusic-cover.webp
---

myTV 团队的 myMusic，10 月建仓已经 867 星、发了 126 个版本。定位是 Android 6.0 以上全设备音乐客户端：手机、平板、折叠屏、电视一套界面，触摸、鼠标、键盘、遥控器共用同一套焦点与播放操作。

![myMusic](/images/mymusic-cover.webp)

界面是 Jetpack Compose 加 Material 3 Expressive，配色由当前歌曲封面实时生成，浏览页播放页带模糊背景。主界面四个入口：榜单、歌单、搜索、我的。搜索结果按同一录音合并，逐条标出各平台是完整、试听还是 VIP，播放按聚合策略自动换源，这首在这个平台听不了就自动切到能听的。

几个实在的功能：本地音乐扫描后自动配封面歌词，没标签的听几秒识别；自建歌单可同步到 GitHub Gist、Gitee 或自己的 WebDAV，换设备歌单跟着走；能接自己的 Navidrome、Airsonic 等 Subsonic 音乐服务器当独立音源；播放页沉浸式，封面铺满、歌词逐行高亮，全屏歌词有十来种动画跟着节拍走；队列能切成海报墙，封面格子四向拖动点哪首放哪首；还有 K 歌伴唱、切歌交叉淡化、六款桌面小组件。电视端空闲进入环境模式只显示封面歌词，方向键直接控制播放。

平台账号在设置里粘贴各平台登录 Cookie，登录后收藏同步到平台的我喜欢。项目 AGPL-3.0 开源，平台层移植自 music-lib 的原生实现，不需要额外后端。仓库 [github.com/mytv-android/myMusic](https://github.com/mytv-android/myMusic)，界面设计稿汇总在 [mytv-android.github.io/myMusic](https://mytv-android.github.io/myMusic/)，安装包在仓库 Releases 里下。
