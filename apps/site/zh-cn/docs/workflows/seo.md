---
title: SEO 审计
description: Inquest 4 大维度、15 项确定性 SEO 检查项参考，涵盖 pageType 模式、匿名同源网络探测、环境基线与 MCP 工具。
---

**SEO 审计**用于评估传统搜索引擎能否可靠地抓取、索引、渲染并理解当前实时页面。Inquest 围绕 **4 个维度**执行 <UpstreamCount source="inquest-mcp" metric="seoChecks" /> 项确定性检查。

::: info 匿名同源网络探测
需要网络的 SEO 检查项会直接向**当前活动页面的同源站点**匿名请求原始 HTML、`/robots.txt` 与站点地图，固定使用 `credentials: 'omit'` 与 `cache: 'no-store'`，不会向 Judex Labs 服务器上报任何数据。
:::

## 四大维度与 15 项确定性检查

每项检查都标明了是否需要同源匿名网络探测（`requiresNetwork`），并链接至对应的公开规范参考。

### 1. 可抓取性（`crawlability`）

| 检查项 ID | 网络探测 | 参考规范 |
| --- | --- | --- |
| `seo/http-status-and-headers` | 是 | IETF RFC 9110 — [HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110.html)；IETF RFC 8288 — [Web Linking](https://www.rfc-editor.org/rfc/rfc8288.html)；Google Search Central — [HTTP status codes and network errors](https://developers.google.com/search/docs/crawling-indexing/http-network-errors) |
| `seo/https-and-render-resources` | 否 | Google Search Central — [Secure your site with HTTPS](https://developers.google.com/search/docs/crawling-indexing/https)；Google Search Central — [Understand the JavaScript SEO basics](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics) |
| `seo/indexability` | 否 | Google Search Central — [Robots meta tag and X-Robots-Tag specifications](https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag) |
| `seo/search-crawler-policy` | 是 | IETF RFC 9309 — [Robots Exclusion Protocol](https://www.rfc-editor.org/rfc/rfc9309.html)；Google Search Central — [Introduction to robots.txt](https://developers.google.com/search/docs/crawling-indexing/robots/intro) |
| `seo/ssr-content-parity` | 是 | Google Search Central — [Understand the JavaScript SEO basics](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics) |
| `seo/raw-html-meta-exposure` | 是 | Google Search Central — [JavaScript SEO basics](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics)；W3C — [HTML Standard — Document metadata](https://html.spec.whatwg.org/multipage/semantics.html) |
| `seo/canonical-consistency` | 否 | Google Search Central — [Consolidate duplicate URLs](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls)；MDN — [`<link>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/link) |
| `seo/hreflang-and-sitemap` | 是 | Google Search Central — [Localized versions of your pages](https://developers.google.com/search/docs/specialty/international/localized-versions)；Google Search Central — [Learn about sitemaps](https://developers.google.com/search/docs/crawling-indexing/sitemaps/overview) |

### 2. 元数据（`metadata`）

| 检查项 ID | 网络探测 | 参考规范 |
| --- | --- | --- |
| `seo/title` | 否 | Google Search Central — [Influencing your title links in search results](https://developers.google.com/search/docs/appearance/title-link)；WCAG 2.1 SC 2.4.2 — [Page Titled](https://www.w3.org/WAI/WCAG21/Understanding/page-titled.html)；MDN — [`<title>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/title) |
| `seo/description` | 否 | Google Search Central — [Control your snippets in search results](https://developers.google.com/search/docs/appearance/snippet)；MDN — [Standard metadata names](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/meta/name) |
| `seo/document-basics` | 否 | WCAG 2.1 SC 3.1.1 — [Language of Page](https://www.w3.org/WAI/WCAG21/Understanding/language-of-page.html)；IETF RFC 5646 — [BCP 47](https://www.rfc-editor.org/rfc/rfc5646.html)；MDN — [Viewport meta tag](https://developer.mozilla.org/en-US/docs/Web/HTML/Viewport_meta_tag) |
| `seo/social-cards` | 否 | Open Graph — [The Open Graph protocol](https://ogp.me/) |

### 3. 结构化数据（`structured-data`）

| 检查项 ID | 网络探测 | 参考规范 |
| --- | --- | --- |
| `seo/json-ld-validity` | 否 | Schema.org — [Getting started with schema.org using Microdata and JSON-LD](https://schema.org/docs/gs.html)；Google Search Central — [Introduction to structured data markup](https://developers.google.com/search/docs/appearance/structured-data/intro-structured-data) |

### 4. 内容质量（`content`）

| 检查项 ID | 网络探测 | 参考规范 |
| --- | --- | --- |
| `seo/heading-hierarchy` | 否 | WCAG 2.1 SC 1.3.1 — [Info and Relationships](https://www.w3.org/WAI/WCAG21/Understanding/info-and-relationships.html)；WCAG 2.1 SC 2.4.6 — [Headings and Labels](https://www.w3.org/WAI/WCAG21/Understanding/headings-and-labels.html)；MDN — [Heading elements](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/Heading_Elements) |
| `seo/media-and-links` | 否 | WCAG 2.1 SC 1.1.1 — [Non-text Content](https://www.w3.org/WAI/WCAG21/Understanding/non-text-content.html)；WCAG 2.1 SC 2.4.4 — [Link Purpose (In Context)](https://www.w3.org/WAI/WCAG21/Understanding/link-purpose-in-context.html)；MDN — [`<img>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/img) |

## 环境模式、页面类型与基线隔离

运行审计时可通过 `environmentMode` 区分本地开发与生产环境，减少本地调试时的误报：

| 模式 | 行为说明 |
| --- | --- |
| `auto` | 针对本地回环来源（`localhost`、`127.0.0.1`、`[::1]`）自动推断为 `dev`，针对远端域名推断为 `prod`。 |
| `dev` | 结合本地开发预期执行检查，同时完整校验 HTML 结构、元数据与 JSON-LD。 |
| `prod` | 启用完整的生产环境可抓取性、canonical 一致性、站点地图与 `/robots.txt` 要求。 |

可通过 `pageType` 选择与当前页面定位匹配的评估模式：

| `pageType` | 适用范围 |
| --- | --- |
| `auto` | 根据当前页面公开元数据与结构自动推断页面类型（默认）。 |
| `article` | 文章、博客、资讯、文档、指南与教程页面。 |
| `landing` | 首页与营销落地页。 |
| `product` | 产品、定价与应用介绍页面。 |

基线按解析后的环境（`dev` 与 `prod`）独立隔离，因此在发布前运行 `environmentMode: 'prod'` 预检不会覆盖本地 `dev` 基线。若仅需在离线状态下评估当前 DOM，可传入 `includeNetworkProbes: false`；被跳过的网络检查项不会计入 diff 对比。

## Google Search Console 集成

开通 Inquest Pro 后，您可选地以只读 OAuth 权限（`webmasters.readonly`、`openid`、`email`）连接 **Google Search Console**，将真实搜索与索引数据与本地 15 项确定性检查结合验证：

- **浏览器直连 Google 的隐私边界：** `https://id.judexlabs.com` 仅作为 OAuth 令牌代理，加密保存刷新令牌与关联的 Google 邮箱以按需签发短期访问令牌。所有 Search Analytics、URL Inspection 与 Sitemaps 请求均由您的浏览器直接发往 `googleapis.com` / `searchconsole.googleapis.com`，零站点列表、URL、搜索词或流量数据会经过 Judex Labs 服务器。
- **多周期与优化前后对称对比：** 支持在 `7d`、`28d` 与 `90d` 时间窗间切换，或为路由标记优化基线日期 `baselineDate`（`YYYY-MM-DD`）。考虑 Search Console 存在短期数据定稿延迟，优化前后对比采用对称有效天数，在定稿天数不足时返回 `baselineStatus: 'too-recent'` 提示。
- **机会词与交叉诊断：** 与本地检查项对应展示高曝光低点击词、接近首页的机会词、排名下滑告警、规范网址差异、抓取/访问异常、富结果错误与站点地图错误——绝不修改本地确定性 SEO 0–100 评分。
- **`localhost` 与生产属性映射：** 调试本地开发服务器时，可将当前本地来源显式映射到一个已验证的 URL 前缀属性或域名属性（`sc-domain:`，需确认对应的生产 origin）。通过 MCP 调用时，未映射的 `localhost` 标签页绝不会枚举您账号下的完整属性列表。
- **一键撤权断开：** 可随时在 **Options** 或 `https://id.judexlabs.com/account` 断开连接，系统会尽力吊销刷新令牌并删除加密令牌记录。

## 可选 BYOK AI SEO 建议

如果在 Options 中配置了 OpenAI 兼容接口，可按需触发**纯文本** SEO 优化建议。与视觉 [AI 评审](/zh-cn/docs/workflows/ai-critique)不同，SEO 建议仅发送结构化 SEO 检查结果与片段上下文（`websiteContent`），**不会发送任何截图**。当已连接 Google Search Console 时，紧凑的纯文本搜索指标、查询词与索引摘要**仅在您显式勾选开启后**才会一并发送（默认关闭）。

## 通过本地 MCP 运行

通过回环 MCP Bridge 接入的编码 Agent 可以调用：

- [`inquest_run_seo`](/zh-cn/docs/mcp/tools#inquest_run_seo) — 执行确定性 SEO 检查，支持 `includeNetworkProbes`、`includeGsc`、`gscWindowDays`、`gscBaselineDate`、`refreshGsc`、`environmentMode`、`pageType`、`resetBaseline` 与 `includeSourceHints`。
- [`inquest_get_seo_report`](/zh-cn/docs/mcp/tools#inquest_get_seo_report) — 读取缓存的 SEO 报告（及可选 `includeAiAdvice`），不重新发起网络探测。
- [`inquest_get_gsc_insights`](/zh-cn/docs/mcp/tools#inquest_get_gsc_insights) — 只读获取 Google Search Console 洞察（`windowDays`、`baselineDate`、`includeInspection`、`includeSitemaps`、`forceRefresh`），不修改缓存的 SEO 报告，也不会在未映射的 `localhost` 标签页上枚举属性列表。

## 相关指南

- [GEO 审计](/zh-cn/docs/workflows/geo) — 评估 AI 爬虫访问策略、`Content-Usage` 信号、`llms.txt` 与 Markdown 发现、可引用性与可提取性。
- [安全与权限](/zh-cn/docs/security-and-permissions) — 查看全部 8 项数据披露、Google Limited Use 声明与浏览器权限说明。
- [MCP 工具参考](/zh-cn/docs/mcp/tools) — `inquest_run_seo`、`inquest_get_seo_report` 与 `inquest_get_gsc_insights` 的完整参数说明。
- [审计](/zh-cn/docs/workflows/audit) — 运行核心视觉、布局、设计漂移与低质模板信号规则。
