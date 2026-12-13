---
title: "加速你的项目！详解 Cloudflare Workers & Pages 优选域名设置"
date: 2026-12-04 11:04:41
tags: [Cloudflare, Workers]
categories: [Cloudflare教程]
cover: "https://blog.cmliussss.com/img/BestWorkers.png"
---

# **使用优选域名加速 Workers & Pages 项目**

在网络上，很多教程教你如何为使用 Cloudflare CDN 的网站设置优选域名来加速访问，但鲜有针对 Workers 和 Pages 项目的。这使得许多新手只能使用 Cloudflare 分配的 IP 进行 CDN 加速。所以这期教程就来了，教你如何为 Workers 和 Pages 项目设置优选域名，让你的项目跑得更快。

---

# **事前准备**

首先，你需要确定将要使用的优选域名。你可以使用自建的优选域名，也可以使用网友公益维护的优选域名。更多优选内容参考 [**https://blog.cmliussss.com/p/CloudFlare优选**](https://blog.cmliussss.com/p/CloudFlare%E4%BC%98%E9%80%89/#%E6%88%91%E7%BB%B4%E6%8A%A4%E7%9A%84%E4%BC%98%E9%80%89%E5%AE%98%E6%96%B9%E5%9F%9F%E5%90%8D%EF%BC%8C%E6%9F%A5%E7%9C%8B%E6%9B%B4%E5%A4%9A%EF%BC%9Ahttps-cf-090227-xyz)

1. 本教程演示使用的**优选域名**为`visa.com`
2. 你需要一个**已经转入 Cloudflare 的域名**（不能使用双向解析的免费域名），示例：`cmliussss.us.kg`。

---

# **为 Workers 项目使用优选域名**

本教程演示的 Worker 使用的自定义域名示例为 `img.cmliussss.us.kg`。

## **步骤1：设置自定义域 CNAME 记录至优选域名**

* 给你将要使用的域名`cmliussss.us.kg`，添加一个`CNAME`类型的解析记录，名称为您所需的**自定义域**示例`img`，目标为**优选域名**示例`visa.com`即可；
* **重要提示：不要打开小黄云（Cloudflare 的代理功能）！！！**

  [![步骤1. 设置自定义域CNAME至优选域名](https://blog.cmliussss.com/img/404.jpg)](https://img.090227.xyz/file/e9dc78abb8dfb956668c4.png)

## **步骤2. 给 Workers 项目添加路由**

1. 选中`cmliussss.us.kg`域名后，左侧选择 **Workers 路由** > `添加路由`；

   [![步骤2.1](https://blog.cmliussss.com/img/404.jpg)](https://img.090227.xyz/file/98aa2df4645cc4bfa2580.png)
2. 路由填入 Worker 项目最终使用的自定义域`img.cmliussss.us.kg/*`，Worker 选中对应的**Worker项目名**后点击`保存`即可。

* 注意自定义域末位必须加上`/*`，也就是`img.cmliussss.us.kg/*`！
* 注意自定义域末位必须加上`/*`，也就是`img.cmliussss.us.kg/*`！
* 注意自定义域末位必须加上`/*`，也就是`img.cmliussss.us.kg/*`！！！

  [![步骤2.2](https://blog.cmliussss.com/img/404.jpg)](https://img.090227.xyz/file/9e988e5378956dfc3b455.png)

## **Workers 项目优选前后对比**

---

# **为 Pages 项目使用优选域名**

本教程演示的 Pages 使用的自定义域名示例为 `img.cmliussss.us.kg`。

## **步骤1. 为 Pages 项目添加自定义域**

* 先行给 Pages 项目添加自定义域，并记录 CNAME 目标域名 `telegraph-image-1if.pages.dev`，并等待自定义域生效。

## **步骤2. 使用**[**华为云国际版-云解析服务 DNS**](https://console-intl.huaweicloud.com/dns)

1. 注册[**华为云国际版-云解析服务 DNS**](https://console-intl.huaweicloud.com/dns)（国际版不需要实名，如果注册时频繁跳转国内版本，请打开全局代理模式注册）。
2. 设置您的安全手机（跳过即可）。
3. 开通华为云。
4. 跳转到**完善信息**页面说明注册已完成，无视绑定提示即可。

## **步骤3. 添加自定义域至云解析服务 DNS**

1. 点击前往[**云解析服务 DNS**](https://console-intl.huaweicloud.com/dns)，后点击`公网域名`

   [![31](https://blog.cmliussss.com/img/404.jpg)](https://img.090227.xyz/file/a4b2b5f8579615fbb122a.png)
2. 点击右上角`创建公网域名`

   [![32](https://blog.cmliussss.com/img/404.jpg)](https://img.090227.xyz/file/f27c15cb84011622a0110.png)
3. 填入需要优选的 **Pages 自定义域名**`img.cmliussss.us.kg`，然后点击`确定`

   [![33](https://blog.cmliussss.com/img/404.jpg)](https://img.090227.xyz/file/f07ba2061e385b516bc21.png)
4. 点击`img.cmliussss.us.kg`的`管理解析`

   [![34](https://blog.cmliussss.com/img/404.jpg)](https://img.090227.xyz/file/c404d79a2f8f511288546.png)
5. 进入`管理解析`后点击`添加记录集`

   [![35](https://blog.cmliussss.com/img/404.jpg)](https://img.090227.xyz/file/6e85717a34a755e141b40.png)
6. 新添加一个`CNAME 记录`，线路类型为`全网默认`，记录值为**Pages 项目分配的域名**`telegraph-image-1if.pages.dev`。

   [![36](https://blog.cmliussss.com/img/404.jpg)](https://img.090227.xyz/file/59937ead342070608a1d0.png)
7. 再添加一个`CNAME 记录`，线路类型为`地域解析` > `中国大陆`，记录值为**优选域名**`visa.com`。

   [![37](https://blog.cmliussss.com/img/404.jpg)](https://img.090227.xyz/file/a42f895263bf9627cc69d.png)
8. 鼠标指向第一条`NS记录`，将4条NS记录值一一复制出来保存好。

   |  |
   | --- |
   | ``` ns1.huaweicloud-dns.com. ns1.huaweicloud-dns.cn. ns1.huaweicloud-dns.net. ns1.huaweicloud-dns.org. ``` |

   [![38](https://blog.cmliussss.com/img/404.jpg)](https://img.090227.xyz/file/43fc15db50101cc394d06.png)

## **步骤4. 设置自定义域NS 记录至华为云 NS 记录**

* 给你将要使用的域名`img.cmliussss.us.kg`，添加4条`华为云NS类型`的解析记录，即可生效。

  |  |
  | --- |
  | ``` ns1.huaweicloud-dns.com. ns1.huaweicloud-dns.cn. ns1.huaweicloud-dns.net. ns1.huaweicloud-dns.org. ``` |

  [![41](https://blog.cmliussss.com/img/404.jpg)](https://img.090227.xyz/file/2864241a903fdefb7250a.png)[![42](https://blog.cmliussss.com/img/404.jpg)](https://img.090227.xyz/file/218924fbcb7131aa364bd.png)

## **Pages 项目优选前后对比**

[![Pages 项目优选前后对比](https://blog.cmliussss.com/img/404.jpg)](https://img.090227.xyz/file/6dc17a4f963fc06c0b4ea.png)
