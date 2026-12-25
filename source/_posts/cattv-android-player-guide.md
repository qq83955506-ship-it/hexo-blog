---
title: CatTV：开源免费的安卓视频播放器，手机、平板、电视都能用
date: 2026-12-15 14:46:00
categories:
  - 技术教程
tags:
  - 开源软件
  - 安卓
  - 播放器
cover: /images/cattv-tv-home.webp
description: CatTV 是一款基于 AVBox 二次开发的开源安卓视频播放器，支持本地播放和自主配置播放源，无广告、无追踪，数据只存本地，手机、平板、TV 三端都有适配。
---

最近刷 GitHub 看到一个新项目 CatTV，口号是「随心乐享，每一天」。它是一款面向安卓的轻量视频播放器，基于开源项目 AVBox 做品牌调整和二次开发，Kotlin 写的，AGPL-3.0 协议开源，目前最新版是 v1.3.9。

![CatTV TV端首页](/images/cattv-tv-home.webp)

## 先说清楚：它是个播放器，不带内容

这点作者在 README 里写得很明确：CatTV 默认**不预置、不内置任何影视内容、直播频道或解析接口**，只提供播放界面、源配置管理和本地播放能力。想看什么、配什么源，完全由使用者自己决定，合法性也自己负责。这也是这类开源播放器的通行做法——工具本身是中立的。

## 几个值得说的点

- **三端适配**：手机、平板、TV 都有对应的界面，不是把手机版硬拉伸到电视上
- **隐私干净**：不收集个人信息，没有统计埋点、没有广告追踪 SDK，播放历史和源配置只存在本地设备
- **本地播放**：手机里存的视频可以直接放，小窗口播放也支持
- **开源可查**：代码全公开，基于 AVBox、TVBoxOS、FongMi/TV 这些上游项目，README 里致谢和协议都写得规规矩矩

![CatTV 手机端首页](/images/cattv-phone-home.webp)

![CatTV 手机端播放页](/images/cattv-phone-detail.webp)

## 怎么下载

去项目主页的 Releases 页面下 APK 就行，链接在下面，评论后即可查看：

<div class="comment-lock" data-comment-lock="W3sibGFiZWwiOiAi6aG555uu5Li76aG1IiwgInVybCI6ICJodHRwczovL2dpdGh1Yi5jb20vY3gzNDI2NjIvQ2F0VFYifSwgeyJsYWJlbCI6ICJSZWxlYXNlcyDkuIvovb0gQVBLIiwgInVybCI6ICJodHRwczovL2dpdGh1Yi5jb20vY3gzNDI2NjIvQ2F0VFYvcmVsZWFzZXMifV0=" style="border:1px dashed var(--anzhiyu-main,#425aef);border-radius:12px;padding:14px 16px;margin:12px 0;line-height:1.8">🔒 项目主页与下载链接已隐藏，<a href="#post-comment">在下方评论后</a>即可查看（评论后稍等几秒自动显示）。</div>

装好之后就是个干净的播放器界面，本地视频直接能播；播放源需要自己在设置里配置，这里就不展开了，大家按自己的需求来，注意用合法合规的源。

## 小结

CatTV 胜在干净：无广告、无追踪、三端适配、开源透明。如果你正好缺一个安卓端的视频播放器，又不想用那些塞满广告的商业 App，这个可以试试。项目还在活跃更新（已经发了 28 个版本），有问题可以直接去 GitHub 提 Issue。
