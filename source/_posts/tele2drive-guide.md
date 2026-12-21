---
title: 我给Windows装了个“1PB”硬盘，其实里面全是Telegram
date: 2026-12-18 17:50:00
categories:
  - 技术教程
tags:
  - 技术教程
  - 开源项目
  - Telegram
cover: /images/tele2drive-cover.webp
description: Tele2Drive 把 Telegram 挂成 Windows 虚拟硬盘，资源管理器里多出一块显示 1PB 的盘，文件夹对应私有频道双向同步。
---

前阵子翻 GitHub，看到个项目叫 Tele2Drive，地址在这儿：[dimzfrantic/Tele2Drive](https://github.com/dimzfrantic/Tele2Drive)

说得挺玄乎——把 Telegram 变成 Windows 的虚拟硬盘，资源管理器里直接多出一块盘，容量显示 1PB。我当时第一反应是：这玩意儿不会是逗我玩的吧。点进去看了下，还真有人这么干。

![Tele2Drive 项目图标](/images/tele2drive-cover.webp)

原理其实不复杂，每个文件夹对应一个 Telegram 的私有频道，双向同步。也就是说你往里拖个文件，它就在后台把文件塞进频道里，反过来频道里有的东西，盘里也能看到。我的收藏也能同步进来，这点倒挺意外。单个文件要是超过 2GB，会自动分片，不至于卡死。

想试的话，门槛不高。Win10 或 Win11，一个 Telegram 账号，就这些。

先去 GitHub 那个地址下载 setup.exe，双击装完。打开之后第一件事不是登录，是填 API。得去 my.telegram.org 申请，填手机号收验证码，登进去找 Development Tools，APP Title 和 Short Name 随便填，平台选 Desktop，创建完能拿到 api_id 和 api_hash。这俩东西记下来，一会儿要填，没存的话还得回去翻一遍，烦。

拿到之后打开 Tele2Drive，把两个 ID 填进去，然后手机 Telegram 扫码登录。到这儿一般就通了。

不过坑也不少。

最常见的是填完 ID 卡住，按钮灰的，点不动。别先怀疑自己填错了，多半是网络的事，得开代理的 TUN 全局模式。开完重启一下程序再试。这坑挺多人遇到，不是操作的问题。

还有一个，要是你账号开了二步验证，扫码之后还得补密码，别以为是登录失败。

再就是提示封控。这个有点尴尬，Telegram 那边觉得你异常，得先去解封，不然这程序根本登不上去。

同步默认是 15 分钟一次，所以拖进去的文件不会立刻在频道里看到，别急着怀疑人生。急着要的话主面板里有 Sync now，手动点一下。主面板还能看文件数、文件夹数和已用空间，想直接翻盘里的东西就点 Open In Explorer。

支持可选的 AES-256 加密，默认是关着的。要开的话自己进设置看一眼。

最后说句实在话。这项目本身就是 beta 版，官方自己都提醒别往里面放唯一一份的重要文件。

我也是这么打算的——就当个临时网盘，放不太重要的视频、图片，随手甩进去，图个省事。真要存重要东西，还是老老实实自己备份。1PB 看着挺唬人，但那是 Telegram 的云端，不是你自己的。想清楚这点再用。
