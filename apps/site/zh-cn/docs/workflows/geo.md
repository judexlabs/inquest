---
title: GEO 审计
description: Inquest 5 大维度、15 项确定性 GEO 检查项参考，涵盖 AI 爬虫策略、Content-Usage 信号、llms.txt 与 Markdown 发现、可提取性、可引用性与 MCP 工具。
---

**GEO 审计**用于评估生成式 AI 问答引擎与检索 Agent 能否可靠地访问、解析、提取并引用当前实时页面。Inquest 围绕 **5 个维度**执行 <UpstreamCount source="inquest-mcp" metric="geoChecks" /> 项确定性检查。

::: info 匿名同源网络探测
需要网络的 GEO 检查项会直接向**当前活动页面的同源站点**匿名请求原始 HTML、`/robots.txt`、`/llms.txt`、`/llms-full.txt`，以及可选的 Markdown 表示（`Accept: text/markdown` 或同源 `alternate` 链接），固定使用 `credentials: 'omit'` 与 `cache: 'no-store'`，不会向 Judex Labs 服务器上报任何数据。
:::

## 五大维度与 15 项确定性检查

每项检查都标明了是否需要同源匿名网络探测（`requiresNetwork`），并链接至对应的公开规范参考。

### 1. AI 访问策略（`ai-access`）

| 检查项 ID | 网络探测 | 参考规范 |
| --- | --- | --- |
| `geo/ai-crawler-policy` | 是 | IETF RFC 9309 — [Robots Exclusion Protocol](https://www.rfc-editor.org/rfc/rfc9309.html) |
| `geo/content-usage-signals` | 是 | `Content-Signal` — [Content Signals Policy](https://contentsignals.org/)；IETF aipref `draft-ietf-aipref-vocab` — [A Vocabulary For Expressing AI Usage Preferences](https://datatracker.ietf.org/doc/draft-ietf-aipref-vocab/) |
| `geo/agent-discovery` | 是 | `llms.txt` — [The `/llms.txt` file proposal](https://llmstxt.org/)；IETF RFC 9110 §12.5.1 — [HTTP Semantics — Accept Content Negotiation](https://www.rfc-editor.org/rfc/rfc9110.html#section-12.5.1) |
| `geo/raw-html-meta-exposure` | 是 | W3C — [HTML Standard — Document metadata](https://html.spec.whatwg.org/multipage/semantics.html) |

### 2. 可抓取性（`crawlability`）

| 检查项 ID | 网络探测 | 参考规范 |
| --- | --- | --- |
| `geo/http-status-and-headers` | 是 | IETF RFC 9110 — [HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110.html)；IETF RFC 8288 — [Web Linking](https://www.rfc-editor.org/rfc/rfc8288.html) |
| `geo/https-and-render-resources` | 否 | IETF RFC 9309 — [Robots Exclusion Protocol](https://www.rfc-editor.org/rfc/rfc9309.html)；IETF RFC 9110 — [HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110.html) |
| `geo/indexability` | 否 | Google Search Central — [Robots meta tag and X-Robots-Tag specifications](https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag) |
| `geo/ssr-content-parity` | 是 | Google Search Central — [Understand the JavaScript SEO basics](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics) |

### 3. 元数据（`metadata`）

| 检查项 ID | 网络探测 | 参考规范 |
| --- | --- | --- |
| `geo/title` | 否 | WCAG 2.1 SC 2.4.2 — [Page Titled](https://www.w3.org/WAI/WCAG21/Understanding/page-titled.html)；MDN — [`<title>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/title) |
| `geo/description` | 否 | MDN — [Standard metadata names](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/meta/name) |

### 4. 结构化数据（`structured-data`）

| 检查项 ID | 网络探测 | 参考规范 |
| --- | --- | --- |
| `geo/json-ld-validity` | 否 | Schema.org — [Getting started with schema.org using Microdata and JSON-LD](https://schema.org/docs/gs.html) |
| `geo/entity-and-authorship` | 否 | Google Search Central — [Creating helpful, reliable, people-first content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content)；Schema.org — [Article](https://schema.org/Article) |

### 5. 内容质量与可提取性（`content`）

| 检查项 ID | 网络探测 | 参考规范 |
| --- | --- | --- |
| `geo/heading-hierarchy` | 否 | WCAG 2.1 SC 1.3.1 — [Info and Relationships](https://www.w3.org/WAI/WCAG21/Understanding/info-and-relationships.html)；WCAG 2.1 SC 2.4.6 — [Headings and Labels](https://www.w3.org/WAI/WCAG21/Understanding/headings-and-labels.html)；MDN — [Heading elements](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/Heading_Elements) |
| `geo/extractability` | 否 | Google Search Central — [Creating helpful, reliable, people-first content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content)；MDN — [`<main>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/main) |
| `geo/media-and-links` | 否 | WCAG 2.1 SC 1.1.1 — [Non-text Content](https://www.w3.org/WAI/WCAG21/Understanding/non-text-content.html)；WCAG 2.1 SC 2.4.4 — [Link Purpose (In Context)](https://www.w3.org/WAI/WCAG21/Understanding/link-purpose-in-context.html)；MDN — [`<img>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/img) |

## AI 信号、Agent 发现与环境模式

- **`geo/ai-crawler-policy`** 解析 `/robots.txt` 中的搜索/引用爬虫与训练爬虫访问规则。
- **`geo/content-usage-signals`** 解析 `/robots.txt` 中的 Cloudflare `Content-Signal` 指令、HTTP `Content-Usage`（`aipref`）响应头以及旧版 `noai` / `noimageai` 指令。
- **`geo/agent-discovery`** 校验 `/llms.txt` 与 `/llms-full.txt`，通过 `Accept: text/markdown` 探测 Markdown 内容协商（并提示缓存安全所需的 `Vary: Accept`），同时校验同源 `<link rel="alternate" type="text/markdown">` 引用。

运行审计时可通过 `environmentMode` 区分本地开发与生产环境，减少本地调试时的误报：

| 模式 | 行为说明 |
| --- | --- |
| `auto` | 针对本地回环来源（`localhost`、`127.0.0.1`、`[::1]`）自动推断为 `dev`，针对远端域名推断为 `prod`。 |
| `dev` | 结合本地开发预期执行检查，同时完整校验 HTML 结构、可提取性与 JSON-LD。 |
| `prod` | 启用完整的生产环境 AI 爬虫访问、`/llms.txt`、Markdown 发现与 SSR 一致性要求。 |

可通过 `pageType`（`auto`、`article`、`landing` 或 `product`）选择与当前页面定位匹配的评估模式。基线按解析后的环境（`dev` 与 `prod`）独立隔离，因此在发布前运行 `environmentMode: 'prod'` 预检不会覆盖本地 `dev` 基线。若仅需在离线状态下评估当前 DOM，可传入 `includeNetworkProbes: false`；被跳过的网络检查项不会计入 diff 对比。

## 可选 BYOK AI GEO 建议

如果在 Options 中配置了 OpenAI 兼容接口，可按需触发**纯文本** GEO 优化建议。与视觉 [AI 评审](/zh-cn/docs/workflows/ai-critique)不同，GEO 建议仅发送结构化 GEO 检查结果与片段上下文（`websiteContent`），**不会发送任何截图**。

## 通过本地 MCP 运行

通过回环 MCP Bridge 接入的编码 Agent 可以调用：

- [`inquest_run_geo`](/zh-cn/docs/mcp/tools#inquest_run_geo) — 执行确定性 GEO 检查，支持 `includeNetworkProbes`、`environmentMode`、`pageType`、`resetBaseline` 与 `includeSourceHints`。
- [`inquest_get_geo_report`](/zh-cn/docs/mcp/tools#inquest_get_geo_report) — 读取缓存的 GEO 报告（及可选 `includeAiAdvice`），不重新发起网络探测。

## 相关指南

- [SEO 审计](/zh-cn/docs/workflows/seo) — 评估传统搜索引擎可抓取性、canonical、站点地图、`hreflang` 与元数据。
- [安全与权限](/zh-cn/docs/security-and-permissions) — 查看 SEO 与 GEO 网络探测及 BYOK 数据流向披露。
- [MCP 工具参考](/zh-cn/docs/mcp/tools) — `inquest_run_geo` 与 `inquest_get_geo_report` 的完整参数说明。
- [审计](/zh-cn/docs/workflows/audit) — 运行核心视觉、布局、设计漂移与低质模板信号规则。
