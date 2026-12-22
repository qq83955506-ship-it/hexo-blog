---
title: 9.8元拿下.com域名，续费同价
date: 2026-12-22 14:05:00
categories: [折腾]
tags: [域名, 薅羊毛, Google Workspace, Cloudflare]
cover: /images/turkey-domain-cover.webp
description: 借 Google Workspace 土耳其区的价格买 .com 域名，75 里拉一年约合 9.8 元，续费同价，从注册到托管 Cloudflare 全流程。
---

先说结果：有人实测注册了 ddluu.com，结账页显示 75.00 土耳其里拉/年，折合人民币约 9.8 元。域名最后托管到了 Cloudflare，Workspace 的 14 天试用订阅也取消了，列表里只剩域名注册，续费还是按 75 里拉/年自动扣绑定的卡。

原理一句话：借 Google Workspace 土耳其区的价格买域名。注册时顺带开通 14 天免费试用，域名实际由 Squarespace Domains 提供。买完先把 Nameserver 切到 Cloudflare，最后再取消 Workspace 订阅，域名就以这个价格留下来了。

先提醒三件事：第一，价格以你结账页显示为准，不是 75 里拉/年就停下，别付款；第二，只能一年一年续，不能一次买多年，绑的卡别注销、余额留够；第三，顺序不能反，先切 Nameserver、再取消订阅，反了 Squarespace 验证会被拦。

## 开始前准备

1. 一张能境外支付的 Visa/Mastercard 实体卡，虚拟卡容易被风控。
2. 一份格式正确的土耳其地址，注册企业信息时要填。
3. 一个能正常收验证邮件的联系邮箱，后面 Squarespace 激活邮件发到这里。
4. 先想好要注册的域名，提前查一下能不能普通价注册，溢价域名不适用这个价格。

## 第一步：从 Google Workspace 开始注册

打开 workspace.google.com，点「开始免费试用」。注册页选「创建新账号」，不要选升级现有 Gmail 账号。

公司信息页：公司名随便填，员工人数选「只有一人」，区域一定要选「土耳其」——价格就是从这里来的，选错区域后面全白搭。

联系信息页填姓名和联系邮箱，邮箱必须能收信，Squarespace 的激活邮件就发到这个邮箱。

![Workspace 首页点开始免费试用，创建新账号](/images/turkey-domain-01.webp)

![员工选只有一人、区域选土耳其，填联系信息](/images/turkey-domain-02.webp)

## 第二步：选新域名，确认 75 里拉/年

设置方式选「获取新的自定义域名」，不要选使用现有域名。搜索你想要的域名，页面显示「您想要的域名可以购买」并且价格是 75.00 TRY/年，再点下一步；不是这个价就停下，换个域名或检查区域是不是选错了。

企业信息页填准备好的土耳其地址。页面写了此域名默认启用 WHOIS 隐私保护，联系信息不公开，保持开启就行。

![获取新的自定义域名，搜索域名](/images/turkey-domain-03.webp)

![确认 75.00 里拉/年，填土耳其企业信息](/images/turkey-domain-04.webp)

## 第三步：创建管理员账号，绑卡付款

创建用户名，格式是 用户名@你的域名，比如 admin@ddluu.com。这个账号和密码记好，后面登录 Workspace 管理后台和 Squarespace 都用它。

套餐页是 14 天免费试用，点开始试用。结账页确认：今天应付 75.00 里拉，这是域名钱；Workspace 试用期不收费，两笔是分开计费的。确认金额没问题再绑卡付款。

付款后让你添加新用户，选「暂时跳过」。后面个性化设置三页随便选或直接跳过，不影响域名。

![创建管理员账号，开始 14 天试用](/images/turkey-domain-05.webp)

![结账确认 75.00 里拉绑卡，添加用户暂时跳过](/images/turkey-domain-06.webp)

付款成功后，联系邮箱会收到几封邮件：账单信息、购买成功、Squarespace 欢迎验证邮件。点验证邮件里的按钮完成验证，看到 Email Successfully Verified 就对了。注意 15 天内必须完成验证，过期域名会被暂停。

![账单邮件、购买成功邮件、Squarespace 验证邮件与验证成功页面](/images/turkey-domain-07.webp)

![个性化设置，随便选或跳过](/images/turkey-domain-08.webp)

## 第四步：登录 Squarespace 确认域名

个性化最后一页跳过后，去 Squarespace 登录页选「继续使用 Google」，在账户选择里选刚创建的 用户名@你的域名 那个账号，不要选错成自己的 Gmail。进去后域名列表里能看到你的域名，状态正常、到期日是一年后，说明域名已经到手。

![跳过个性化，Squarespace 用 Google 登录](/images/turkey-domain-09.webp)

![选新域名账号登录，域名列表确认到期日](/images/turkey-domain-10.webp)

## 第五步：Cloudflare 添加域名，拿到 Nameserver

登录 Cloudflare，进域名列表点「连接域名」，输入刚买的域名，计划选免费的 0 美元。

Cloudflare 会扫描现有 DNS 记录，确认后继续，然后给出两个 Nameserver，形如 xxx.ns.cloudflare.com。把这两个记下来，页面别关，下一步要填到 Squarespace。

![登录 Cloudflare](/images/turkey-domain-11.webp)

![域名列表点连接域名](/images/turkey-domain-12.webp)

![输入域名，选免费计划](/images/turkey-domain-13.webp)

![确认 DNS 记录，拿到两个 Cloudflare Nameserver](/images/turkey-domain-14.webp)

## 第六步：回 Squarespace 改 Nameserver

回 Squarespace 点进域名，左侧进「域名服务器」页，能看到现在用的是 Squarespace 自己的四条 NS。点使用自定义域名服务器，把 Cloudflare 给的两个 Nameserver 填进去保存。

弹窗提示要禁用 DNSSEC 才能更改，直接确认。看到「已提交的更改」就是提交成功了；如果又弹出 Enable DNSSEC，直接关掉窗口，先别开。

然后回 Cloudflare 页面，点「我已更新名称服务器」。

![Squarespace 域名概览，域名服务器页](/images/turkey-domain-15.webp)

![填入 Cloudflare 两个 NS，确认禁用 DNSSEC](/images/turkey-domain-16.webp)

![已提交更改，回 Cloudflare 点我已更新名称服务器](/images/turkey-domain-17.webp)

## 第七步：等 Cloudflare 生效

刚提交时 Cloudflare 显示正在等待注册机构传播名称服务器，通常几分钟就好。显示「您的域名现在受 Cloudflare 保护」就是切成功了。到这一步，域名解析已经归 Cloudflare 管，后面建站、绑邮箱、加解析都在 Cloudflare 里操作。

![等待传播，域名已受 Cloudflare 保护](/images/turkey-domain-18.webp)

## 第八步：最后才取消 Workspace 订阅

这一步顺序最重要：一定要等 Nameserver 切完、Cloudflare 显示受保护之后，再取消订阅。顺序反了，Squarespace 验证会被拦，改不了 Nameserver；万一已经先取消了，回管理后台重新订一个最便宜的套餐，验证就能恢复，再回去改 NS。

打开 admin.google.com，用 用户名@你的域名 登录，进管理后台，左侧进「结算 → 订阅」，能看到两项：Google Workspace 商务标准版和域名注册。只取消 Workspace 那一项，域名注册千万别动。

点进 Workspace 订阅，拉到底部点取消订阅。中间会弹好几轮挽留：继续取消、确定吗继续取消、建议降级不要理继续取消、选取消原因，最后勾选确认、点取消订阅。

看到「订阅已取消」弹窗就是成功了。回订阅列表确认只剩域名注册，再看付款账号：余额 TRY 0.00，没有欠费，绑定的卡还在，域名续费到时按 75 里拉自动扣。

![登录 Google 管理后台](/images/turkey-domain-19.webp)

![订阅列表两项，点进 Workspace 订阅](/images/turkey-domain-20.webp)

![取消入口，挽留弹窗继续取消](/images/turkey-domain-21.webp)

![确定取消，降级挽留不要理](/images/turkey-domain-22.webp)

![选取消原因，最终确认取消](/images/turkey-domain-23.webp)

![订阅已取消，列表只剩域名注册](/images/turkey-domain-24.webp)

![付款账号余额 0，卡保留用于域名续费](/images/turkey-domain-25.webp)

## 最大的坑，再强调一遍

1. 先切 Nameserver 到 Cloudflare，再取消 Workspace 订阅。顺序反了 Squarespace 验证会被拦（accounts.google.com is blocked），改不了 Nameserver。
2. 结账页不是 75 里拉/年就停下，先检查区域是不是土耳其、域名是不是溢价域名。
3. Squarespace 验证邮件 15 天内必须完成，过期域名会被暂停。
4. 只能一年一年续，不能一次买多年；绑的卡别注销，余额留够，续费失败域名会过期。
5. 管理员账号 用户名@你的域名 和密码记好，Squarespace 和 Google 后台都靠它登录。

教程参考：[smallstep.one 的土耳其区便宜域名教程](https://smallstep.one/turkey-google-workspace-cheap-domain/)，已有博友按这个流程亲测走通，截图都是实测过程。价格和规则随时可能变，以你结账页实际显示为准。
