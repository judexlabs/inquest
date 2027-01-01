---
title: 安全与权限
description: Inquest 的本地优先架构、8 项数据披露、完整 10 项权限说明、3 项 Chrome 数据使用承诺、Google Limited Use 声明以及本地回环 MCP 安全模型。
---

Inquest 采用**本地优先**（local-first）设计。核心审计、Element Probe 与 Theme Sandbox 全部直接在浏览器本地针对当前活动标签页 DOM 执行。Judex Labs 不会在任何服务器上收集网页 DOM 快照、截图、SEO 探测结果、Google Search Console 站点/URL/查询词/流量数据或用户自行配置的 BYOK API 密钥。

## 数据流向概览

| 功能模式 | 处理的数据 | 是否离开设备？ | 目标去向 |
| --- | --- | --- | --- |
| 核心审计、Element Probe、Theme Sandbox | DOM 布局、计算样式、颜色、对比度、文本片段 | **否**（仅在浏览器本地） | 无 |
| 偏好与设置 | 语言、主题、工具栏规则、固定来源、API 密钥/端点 | **否**（保存在本地浏览器存储） | 无 |
| 可选本地 Agent 桥接 | 审计结果、已固定的 Probe 快照、按需截取的视口截图 | **否**（仅本地回环） | 本机 `ws://127.0.0.1:<port>` |
| 可选 BYOK AI 评审 | 结构化页面摘要（`websiteContent`）及可选的可见标签页 JPEG 截图 | **是——仅在用户显式配置并触发时** | 用户配置的 OpenAI 兼容 API 端点 |
| 按需 SEO 与 GEO 网络探测 | 同源匿名请求（`credentials: 'omit'`、`cache: 'no-store'`）：SEO 拉取原始 HTML、`/robots.txt` 与站点地图；GEO 拉取原始 HTML、`/robots.txt`、`/llms.txt`、`/llms-full.txt` 及可选 Markdown 内容协商（`Accept: text/markdown` 或同源 `alternate` 链接） | **是——仅限浏览器 ↔ 当前活动站点（零 Judex Labs 上报）** | 当前活动页面的同源站点 |
| 可选 BYOK AI SEO 与 GEO 建议 | 纯文本结构化 SEO 或 GEO 检查发现与片段上下文（`websiteContent`；无截图），以及仅在用户显式勾选开启时附带的纯文本 Google Search Console 指标、查询词与索引摘要 | **是——仅在用户显式配置并触发时** | 用户配置的 OpenAI 兼容 API 端点 |
| 可选 Judex Labs 账户与 Pro 许可 | OAuth 账户标识、邮箱、订阅/许可/试用状态及签名权益票据（不含网页 DOM、截图、SEO 探测或 BYOK 密钥） | **是——仅在用户登录以开启试用或激活 Pro 时** | `https://id.judexlabs.com`（Judex Labs） |
| 可选 Google Search Console 集成 | 只读 OAuth 权限（`webmasters.readonly`、`openid`、`email`）：（a）仅用于按需签发短期访问令牌的加密 Google OAuth 刷新令牌与关联 Google 邮箱（Judex Labs 服务器零网页 DOM、零 GSC 站点/URL/查询词/流量数据）；（b）由浏览器直接拉取的只读 Search Analytics、URL Inspection 与 Sitemaps 数据 | **是——仅在用户连接 Google Search Console 时** | `https://id.judexlabs.com`（仅作加密刷新令牌代理）；`https://www.googleapis.com` 与 `https://searchconsole.googleapis.com`（浏览器直连只读 GSC API 查询） |

### Chrome 数据使用承诺

- 数据绝不出售给第三方
- 数据绝不用于与扩展核心功能无关的目的
- 数据绝不用于信用评估或贷款目的

Inquest 也不加载任何远程托管的可执行代码。

### Google API 服务用户数据政策（Limited Use 有限使用）

当您可选地连接 **Google Search Console** 时，Inquest 仅申请只读 OAuth 权限（`webmasters.readonly`、`openid`、`email`）。`https://id.judexlabs.com` 仅作为加密刷新令牌代理以按需签发短期访问令牌；所有 Search Analytics、URL Inspection 与 Sitemaps 请求均由您的浏览器直接发往 `googleapis.com` / `searchconsole.googleapis.com`。

Inquest 对从 Google API 获取信息的使用与传输严格遵守 **Google API Services User Data Policy**（含 **Limited Use** 有限使用要求）：Google 数据仅用于在 Inquest 内向您展示 SEO 洞察（以及仅在您显式开启勾选开关时转发至您配置的 BYOK AI 端点），绝不出售、绝不用于广告或信用评估，也绝不用于训练通用 AI/ML 模型。您可随时在 **Options** 或 `https://id.judexlabs.com/account` 一键断开连接，系统会尽力吊销刷新令牌并删除 `https://id.judexlabs.com` 上的加密令牌记录。

## 浏览器权限说明

本扩展仅声明最小化的 Manifest V3 权限，安装时不申请 `<all_urls>` 通配符（`<all_urls>` 仅作为“独立后台窗口”后台截图的可选按需权限）。

| 权限 | 类型 | 用途说明 |
| --- | --- | --- |
| `sidePanel` | `permissions` | 在当前网页旁承载常驻的 Inquest Side Panel 工作区，使您无需关闭面板即可持续查看审计结果、元素详情与主题预览。 |
| `tabs` | `permissions` | 读取当前活动标签页的 URL 与标题以判断页面是否可检查（自动跳过受限浏览器/商店页面），在切换标签页时同步面板上下文，在不抢占焦点的前提下为已配对本地 Agent 打开与关闭由 Inquest 托管的后台检查标签页，仅在您显式触发可选 AI 评审或已配对本地 Agent 请求时截取可见标签页画面，并处理 `id.judexlabs.com` 上的可选登录回跳、可选 Google Search Console OAuth 回调交接以及结账完成检测。 |
| `tabGroups` | `permissions` | 将已配对本地编码 Agent 打开的后台检查标签页归入专属的 Inquest 标签页组，在不抢占焦点的情况下将自动化审计与您的个人标签页清晰隔离开。 |
| `activeTab` | `permissions` | 当您点击扩展图标、发起审计或通过快捷键切换 Element Probe 时，授予对当前活动标签页的用户手势访问权限。 |
| `scripting` | `permissions` | 在您执行审计或探测网页时按需注入页面检查覆盖层、Element Probe 界面及主题预览样式，并在页面上下文读取框架元信息，而不在每次页面加载时常驻运行脚本。 |
| `storage` | `permissions` | 在本地保存用户偏好设置（界面语言、外观主题、浮动工具栏模式、固定站点来源、可选 BYOK AI 配置及可选本地 Agent 桥接设置）、可选的 Google Search Console 本地来源映射、优化基线日期与 AI 附带发送开关，以及可选的 OAuth 会话令牌、仅存于会话级的短期 Google 访问令牌、缓存的 JWKS 公钥与签名权益票据。 |
| `alarms` | `permissions` | 在您启用可选的本地回环 Agent 桥接时调度轻量的周期性保活检查，确保浏览器唤醒后连接可靠恢复；并在登录状态下执行周期性的后台权益刷新。 |
| `http://*/*` | `host_permissions` | 使开发者能够从常驻 Side Panel 对本地 HTTP 开发服务器（如 `http://localhost` 和 `http://127.0.0.1`）以及预发布 HTTP 站点执行审计、元素探测、高亮标记与主题预览。 |
| `https://*/*` | `host_permissions` | 使开发者能够从常驻 Side Panel 对任意 HTTPS 网站执行审计、元素探测、高亮标记与主题预览，向您自行配置的 HTTPS 端点发送可选 BYOK AI 评审请求，并在您连接 Google Search Console 后直接向 `googleapis.com` 与 `searchconsole.googleapis.com` 请求只读搜索与索引数据。 |
| `<all_urls>` | `optional_host_permissions` | 可选的按需主机权限：仅在用户于“独立后台窗口” MCP 工作区中主动启用后台视口截图时申请，因为 Chrome 的 `captureVisibleTab` API 要求字面上的 `<all_urls>` 或每次点击触发的 `activeTab` 手势。安装时绝不申请。 |

## 本地回环 MCP Bridge 安全机制

当您选择通过 [`@judexlabs/inquest-mcp`](https://github.com/judexlabs/inquest) 连接本地编码 Agent 时：

- **仅限本地回环：** Bridge 严格绑定在 `127.0.0.1`（`ws://127.0.0.1:<port>`）上，绝不监听 `0.0.0.0` 或对外网卡。
- **自动托管配对与严格首次配对锁：** 首次启动时，`@judexlabs/inquest-mcp` 会自动创建 `~/.inquest/mcp-bridge.json`（`0700` 目录 `~/.inquest/` 内的 `0600` 权限文件），并将连接锁定至首个配对成功的扩展来源（`pairedExtensionOrigin`）。此后来自其他扩展或 Chrome 配置文件的 `pair` 请求均会被 `PAIRING_LOCKED`（`4002`）拒绝，直至主动取消配对或执行 `--reset-pairing` 重置。切勿读取、打印、分享或将配对令牌提交到 Git 仓库或客户端配置文件中。
- **来源白名单：** 本地开发来源（`localhost`、`127.0.0.1` 与 `[::1]`）自动获得授权。其他站点均需您在 Popup / Side Panel 或 Options 中显式开启 **Allow Agent on this site** 后才可访问。
- **不抢占标签页焦点：** `inquest_open_tab` 在专属的 `Inquest` 标签页组内后台打开（`active: false`），绝不移动用户手动打开的标签页或抢占焦点。视口截图在普通窗口中要求目标标签页处于活动状态；若在 Options `#mcp` 中显式开启“独立后台窗口”模式，则可在该窗口未聚焦且未最小化时静默截取托管标签页画面。

::: info 浏览器兼容性
Inquest 面向 **Google Chrome（Manifest V3）** 构建，包括可选的本地回环 MCP Bridge。
:::

## 隐私政策与联系方式

- **扩展隐私政策：** [中文版](https://judexlabs.com/zh-cn/privacy/inquest) · [https://judexlabs.com/privacy/inquest](https://judexlabs.com/privacy/inquest)
- **官网入口：** [https://judexlabs.com](https://judexlabs.com)
- **支持邮箱：** [support@judexlabs.com](mailto:support@judexlabs.com)
- **开源 MCP 问题反馈：** [github.com/judexlabs/inquest/issues](https://github.com/judexlabs/inquest/issues)
