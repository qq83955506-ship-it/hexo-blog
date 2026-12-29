---
title: 猫窝 Meow：手机电脑电视 NAS 一套界面的跨端影视客户端
date: 2026-12-29 20:55:00
categories: [折腾]
tags: [开源, 播放器, Meow]
cover: /images/meow-cover.webp
---

发现一个新开源项目猫窝 Meow TV，11 月才建仓，已经 270 星、发了 73 个版本，迭代快得吓人。它的卖点一句话：手机、电脑、电视、NAS 同源同进度，一套前端覆盖所有端。

![猫窝 Meow 首页](/images/meow-cover.webp)

覆盖的端很全：Web、Windows、macOS、iOS、Android TV、飞牛 fnOS，还有 Docker 部署在 NAS 或服务器上浏览器打开就能用。所有端共用同一套 Vue 前端，界面、交互、设置一致，观看进度用 WebDAV 同步，电视上看一半，手机上接着看。

功能上，播放支持 HLS、DASH、HTTP-FLV，卡了自动换线，带续播、字幕、投屏；弹幕多源兜底样式可调；直播带 EPG、回看、坏台自动跳过；网盘片库接了 10 家网盘加 WebDAV、SMB、本地，海报刮削、按需转码、离线缓存都有；还有个 AI 助手查片排错。内置了豆瓣、红果短剧和哔哩哔哩入口，免配置能直接用，B 站登录后弹幕评论三连都行。其他站点配置由用户自己在设置页导入，项目本身不内置第三方片源。

几个已知限制作者写得很坦白：源站播放地址常绑定 IP 几分钟过期，上游线路经常整条失效要手动换线；iPhone 的 IPA 未签名要自签，免费 Apple ID 七天过期；部分投影仪有 32 位聚合搜索崩溃问题，已隔离进程退避重试。还有一条有意思的声明：代码文档测试发版全程 AI 驱动，作者没法逐版本人工验证，升级自己斟酌。

安装包都在 GitHub Releases，按设备选：电视投影仪手机装 APK，Windows 有安装版和免安装版，macOS 分 Apple 芯片和 Intel，飞牛有 fpk 包，NAS 直接 Docker。项目 GPL-3.0 开源，文档站 [upchr.github.io/meow](https://upchr.github.io/meow/)，仓库 [github.com/upchr/meow](https://github.com/upchr/meow)。
