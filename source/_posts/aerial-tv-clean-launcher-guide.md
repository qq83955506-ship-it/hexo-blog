---
title: 给国产电视一块干净桌面：Aerial 开源电视桌面安装教程（小米/TCL/创维/索尼）
date: 2026-12-13 14:00:00
categories: [技术教程]
tags: [电视, Android TV, 开源项目, Aerial]
cover: /images/aerial-home.webp
description: Aerial 是参照 Apple TV 设计的开源 Android TV 桌面，没有广告和推荐流，开机自动接管。本文详细介绍功能、各品牌打开 ADB 的方法、三种安装方式和还原办法。
---

国产电视的桌面大家都懂：开机先看广告，首页满屏剧集推荐、会员角标、限免弹窗，想找个自己装的 App 还得翻半天。今天介绍一个开源项目 **Aerial**，参照 Apple TV（tvOS）做的 Android TV 桌面：**没有广告，没有推荐流，只有你的 App、壁纸和航拍屏保**。适合小米、TCL、创维、索尼等国产电视，也能装在盒子和投影仪上，开机自动进入，待机也不会被清理。

![Aerial 首页](/images/aerial-home.webp)

- **项目地址**：https://github.com/pengchujin/aerial-tv
- **官网**：https://aerial.qust.me
- **许可证**：MIT 开源
- **系统要求**：Android 5.0 及以上（Android 4.0–4.4 老电视有 Lite 测试版）

## 换之前 vs 换之后

| 电视自带的桌面 | 换上 Aerial 之后 |
| --- | --- |
| 满屏剧集推荐、会员和限免角标 | 干净的 App 磁贴 + 壁纸 |

![电视自带桌面](/images/aerial-stock-xiaomi.webp)

## 功能一览

- **首页**：常用的一排 App 放在屏幕下方的玻璃底板上，往下滚动是全部 App。小米「应用中心」「米家」这类藏起来的系统 App 也能找到。
- **整理**：长按 OK 键（或菜单键）可以移动、放进文件夹、隐藏、卸载，或者设成「开机时打开」——开机、待机醒来直接进这个 App 或信号源。HDMI 信号源可以固定到主屏幕，选 Apple TV、PlayStation、Switch、Xbox、电脑等对应图标。
- **用手机整理**：扫电视上的二维码，手机上就是和电视一样的图标网格，按住拖动排序，点一下改名、换图标、放进文件夹或隐藏。
- **图标库**：常用 App 直接用做好的 16:9 磁贴图，一个 App 有好几张可选，每张都标注来源。
- **控制中心**：在第一排按上键到右上角打开，有信号源、网络、设置、音量、亮度和个性化。
- **屏保**：Apple TV 的 114 段航拍影片，电视支持时播 4K 或 4K 杜比视界，也可以换成照片、时钟或本地视频。
- **壁纸**：必应每日精选、14 张内置壁纸、手机扫码传的照片和视频，或者航拍——停在主屏幕 10 秒后在磁贴后面播放。
- **个性化**：每排 4、5 或 6 个 App，单排或双排、时钟大小和位置、App 名称、焦点样式、按键声音都能改。

![应用网格](/images/aerial-grid.webp)

![控制中心](/images/aerial-control-center.webp)

![航拍屏保](/images/aerial-screensaver-aerial.webp)

![个性化设置](/images/aerial-columns.webp)

## 安装前准备

不用 root，不动系统应用，随时能还原。需要一台电脑，**电脑和电视连同一个网络**（同一路由器即可）。没有电脑也能用 U 盘装，见后面。

### 第一步：打开电视的 ADB 调试

不同品牌打开方式不一样，对照下表：

| 电视 | 怎么打开 |
| --- | --- |
| **小米 / Redmi** | 设置 → 关于 → 连续按「产品型号/产品类型」进入开发者模式，再到 设置 → 账号与安全，打开「ADB 调试」和「安装未知来源的应用」 |
| **TCL / 雷鸟** | 设置 → 关于 → 本机信息，快速按遥控器「上下左右」，在底部的「更多」里打开 ADB |
| **海尔 / 模卡** | 按电视机身上的信号源键，再用遥控器按「左左上右」，在工厂菜单里打开「ADB 调试开关」，别动其他选项 |
| **海信 / Vidda** | 设置 → 声音，关闭杜比全景声；在 专业音响设置 → 声音平衡 里快速交替按「确认」「菜单」，左上角出现 M 后按「菜单」进工厂菜单，把「选项」里的 To Fac 从 U 改成 M 后重启（只改一次，反复改可能让 USB 失灵）；再到 设置 → 全部设置，连按「菜单」打开原生设置，连按版本号后在开发者选项里打开「USB 调试」和「无线调试」 |
| **OPPO（含 S1）** | 设置 → 系统 → 关于本机 → 设备型号，按「上上右右」再按确认；再到 设置 → 系统 → 开发者选项，打开「USB 调试」 |
| **其他 Android TV** | 设置 → 设备偏好设置 → 关于 → 连按「内部版本号」7 次，再在开发者选项里打开「USB 调试」 |

电视的 IP 在「设置 → 网络 → 已连接的网络」里，先记下来。第一次连接时，有 USB 调试开关的电视会问是否允许调试，选「始终允许」。

> **只有无线调试的电视**（Android 11+，如索尼 BRAVIA 的 Android 14）：没有旧的明文端口，不能直接 `adb connect <IP>:5555`，要先配对。在电视上打开 设置 → 系统 → 开发者选项 → **无线调试** → **使用配对码配对设备**，然后在电脑上：
>
> ```bash
> adb pair 192.168.1.20:37115    # 电视配对码屏幕上的 IP:端口，以电视显示为准
> # 提示 Enter pairing code 时输入电视上的 6 位配对码
> adb connect 192.168.1.20:39201 # 无线调试主页面上的另一组 IP:端口
> ```
>
> 连上后运行一次 `adb tcpip 5555`，以后就能直接用 `<电视IP>:5555` 了。部分 TCL 固件（Q10M、Q10L、鹤 6 Ultra 等）没有配对码入口，只能先用数据线连电脑授权，细节见项目仓库的 `docs/devices/adb-by-brand.md`。

### 第二步：安装（三选一）

#### 方式一：让 AI Agent 装（推荐）

把下面这段发给能在电脑上运行命令的 Agent（WorkBuddy、豆包电脑版、千问电脑版、Trae、Claude Code、Codex 等），把电视 IP 换成你的：

```text
请帮我把开源电视桌面 Aerial 装到我的电视上，并设为开机进入的桌面。

电视 IP：<电视IP>

保持 ADB 常开：要

安装说明在这里：https://aerial.qust.me/agent.md
（打不开时用 https://raw.githubusercontent.com/pengchujin/aerial-tv/main/site/agent.md）

请先完整读完安装说明再动手，然后在我的电脑上亲自运行命令，不要只把步骤告诉我。需要我在电视上操作时提醒我。
```

注意要用能跑命令的电脑版/工作版，手机上的豆包、网页版聊天只会讲步骤、不会执行。

#### 方式二：一行命令（macOS / Linux）

```bash
curl -fsSL https://aerial.qust.me/install.sh | KEEP_ADB=1 TV=192.168.1.20 bash
```

把 `192.168.1.20` 换成电视 IP。`KEEP_ADB=1` 是因为小米待机后会关掉 ADB，加上它 Aerial 会重新打开，方便以后升级。Windows 用户用方式一，或看官网安装说明里的 Windows 步骤。

#### 方式三：手动 ADB 命令

先下载 APK：[aerial-standard.apk](https://aerial.qust.me)（Android 5.0 及以上先装这个；提示不允许安装桌面类 App 时改用 aerial-guard.apk；Android 4.0–4.4 用 aerial-lite.apk）。

```bash
adb connect 192.168.1.20:5555
adb install -r aerial-standard.apk
adb shell pm grant app.orchard.tv android.permission.WRITE_SECURE_SETTINGS
adb shell cmd notification allow_listener app.orchard.tv/app.orchard.tv.guard.RevivalListener
adb shell appops set app.orchard.tv SYSTEM_ALERT_WINDOW allow
adb shell am start -n app.orchard.tv/.MainActivity
adb shell cmd package compile -m speed -f app.orchard.tv
```

最后一条让 Aerial 在电视上更流畅：等 Aerial 显示出来、过 5 秒再运行，要几十秒。

#### 没有电脑：U 盘安装

下载 APK 拷进 U 盘，用电视的文件管理器打开安装。装好后按主页键：系统问「使用哪个应用」时选 Aerial、再选「始终」。如果直接回到原桌面、不询问（国产电视大多这样），从「我的应用」打开 Aerial，它会弹出「设为主屏幕」，按里面的入口去电视设置里打开桌面守护（无障碍）和通知使用权。电视设置里没有这些入口时，Aerial 只能当普通 App 用，要接管主页键还得用上面的命令或 Agent 设置一次（覆盖安装，不丢设置）。

### 升级

1.32 起，有新版本时控制中心会出现「有新版本」，点进去选「下载并安装」，在电视自己的安装界面确认即可（小米、TCL 上验证过），设置都保留。电视不让 App 安装应用时，再运行一次安装命令升级。

## 老电视：Aerial Lite（Android 4.0–4.4）

Android 4.0–4.4 的老电视、老盒子装不了完整版，有单独的 **Aerial Lite**（目前是 1.0 测试版），外观和完整版一样。安装命令和完整版同一条，脚本发现电视是 Android 4.x 会自动装 Lite；也可以下载 `aerial-lite.apk` 手动或 U 盘安装。

和完整版的区别：没有桌面守护（开机和主页键全靠系统默认桌面）、没有航拍壁纸和信号源磁贴、没有应用内升级；航拍屏保、照片和每日一图、时钟、文件夹、控制中心、个性化、手机配置页都有。

## 还原成原桌面

```bash
curl -fsSL https://aerial.qust.me/install.sh | TV=192.168.1.20 bash -s restore
```

最后加 `--uninstall` 会顺便卸载 Aerial。原来的桌面、会员、小爱、账号和有线电视一直都在，Aerial 只换桌面，原桌面在 App 列表里随时能进。注意：**开机广告是固件播的，去不掉**。

## 常见问题

- **只用 U 盘装了 APK，按主页键还是原桌面**：正常，要用命令或 Agent 再设置一次（覆盖安装，不丢设置）。
- **TCL 弹出「多屏互动」**：按遥控器「右」再按确认，选「同意」。
- **创维 `adb install` 报 `INSTALL_FAILED_USER_RESTRICTED`**：先运行 `adb shell settings put global verifier_verify_adb_installs 0` 再装。
- **提示不允许安装桌面类 App**：命令最后加 `-s guard`，或下载 aerial-guard.apk。
- **电视开了 ADB，电脑却连不上**：电脑上的代理或 VPN 开着 TUN 模式时局域网连接可能被接管，先关掉 TUN 再连。

## 它是怎么接管桌面的

国产电视大多只认自家桌面，待机时还会清理第三方 App。Aerial 用一个无障碍服务：原桌面一出现就切回来（只看哪个窗口在前台，不读屏幕内容）；被清理后再靠通知监听让系统把它拉起来（不读通知）。原生 Android TV 上不需要这些，直接设成默认桌面就行。支持机型覆盖小米/Redmi、TCL/雷鸟、创维/酷开、索尼、海信、华为智慧屏、峰米投影仪等大量型号，完整列表和每台的注意事项见项目仓库的「支持的机型」一节。

## 总结

Aerial 解决的是国产电视最烦人的问题：桌面广告和推荐流。不用 root、随时还原、开源免费，航拍屏保和手机整理图标也确实好用。家里电视桌面看着闹心的，值得装上试试。

- **项目地址**：https://github.com/pengchujin/aerial-tv
- **官网与下载**：https://aerial.qust.me
