---
title: localhost.cc进PSL了，先别急着往Cloudflare搬
date: 2026-12-20 21:05:00
categories: [技术教程]
tags: [免费域名, PSL, Cloudflare]
cover: /images/localhost-cc-cover.webp
description: 免费二级域名 localhost.cc 刚被收录进 PSL，普通前缀10积分认领、每年免费续费。但 Cloudflare 还没同步新名单、NS 也没开放，现在还托管不过去，先说清楚再注册。
---

免费二级域名又多了一个能打的。localhost.cc 在12月18日晚合并进了 Public Suffix List，也就是大家常说的 PSL，进的是 PRIVATE 区，PR 编号 3689。

![域名与网络](/images/localhost-cc-cover.webp)

进 PSL 有什么用？简单说，浏览器和各大平台共用这张公共后缀名单。localhost.cc 进了名单之后，`你的名字.localhost.cc` 会被当成一个独立站点，Cookie 跟别人的子域名互相隔离，不会串。拿它做博客、测试站、工具入口，身份比普通二级子域名干净一截。

它开放的后缀就一个，`*.localhost.cc`。普通前缀 10 积分认领，短前缀、数字、通用词这类溢价的更贵，以查询页标价为准。新用户注册通常有积分，通过邀请链接注册还有额外积分，凑够认领第一个普通域名一般没问题。认领之后每年可以免费续费，到期前 180 天内都能续，忘了续还有 7 天冷静期能恢复，不用天天惦记。

注册门槛也不高，GitHub 一键登录或者邮箱注册都行，免实名、免绑卡。解析支持 A、AAAA、CNAME、TXT、MX，指向 Cloudflare Pages、Vercel、GitHub Pages 这类托管平台都没问题。

![Cloudflare DNS面板](/images/localhost-cc-dns.webp)

不过先说清最容易误会的一点：进了 PSL，不等于现在就能把子域名当根域名托管到 Cloudflare。Cloudflare 还没同步这份新名单，要等它下次拉取列表；而且平台这边 NS 记录暂时也不开放。两个条件都满足之前，你只能在它自己的面板里管解析。冲着托管 CF 去的，先认领占个好名字可以，但别指望今天就能搬过去。

还有一句老话：免费二级域名的根域名在人家手里。个人博客、测试站、工具入口放心用；要做品牌、收款、长期业务的，还是老老实实买一个自己的域名，控制权在自己手里最踏实。另外 localhost 这个词在本地开发里有特殊含义，写代码和文档的时候注意别和本机地址混淆。

想先占个名字的，注册链接放这儿：[localhost.cc 注册](https://localhost.cc/invite/traxq)，这是我的邀请链接，走它注册能多拿点积分。
