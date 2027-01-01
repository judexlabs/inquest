---
title: MCP 工具参考
description: "@judexlabs/inquest-mcp 暴露的全部 21 个 inquest_* MCP 工具的完整 Schema 参考，涵盖参数、默认值、返回值结构与页面影响。"
---

`@judexlabs/inquest-mcp` 通过 stdio MCP 注册了 **<UpstreamCount source="inquest-mcp" metric="mcpTools" />** 个 `inquest_*` 工具。每个工具均支持返回可读的 Markdown、结构化 JSON 或两者兼有（在支持该参数的工具上通过 `format` 控制）。发生错误时，工具会返回 `isError: true`，附带 `[McpErrorCode] <message>` 以及可执行的修复指引。

::: info 浏览器兼容性
全部 <UpstreamCount source="inquest-mcp" metric="mcpTools" /> 个工具均面向 **Google Chrome（Manifest V3）** 运行。浏览器内置页面（`chrome://`、`chrome-extension://`、`about:`）无法被检查，调用时将返回 `RESTRICTED_PAGE`。
:::

## 工具总览矩阵

| 工具 | 超时时间 | 页面影响 |
| --- | --- | --- |
| [`inquest_list_tabs`](#inquest_list_tabs) | `15s` | 只读 |
| [`inquest_open_tab`](#inquest_open_tab) | `30s` | 在专属 `Inquest` 标签页组后台打开（`active: false`） |
| [`inquest_close_tab`](#inquest_close_tab) | `15s` | 仅关闭 Inquest 托管标签页 |
| [`inquest_get_page_state`](#inquest_get_page_state) | `15s` | 只读 |
| [`inquest_run`](#inquest_run) | `30s` | 当 `showOverlay: true` 时绘制覆盖层 |
| [`inquest_get_dossier`](#inquest_get_dossier) | `15s` | 只读 |
| [`inquest_probe_element`](#inquest_probe_element) | `30s` | 当 `highlight: true` 时高亮目标元素 |
| [`inquest_capture_viewport`](#inquest_capture_viewport) | `30s` | 只读（默认临时隐藏覆盖层） |
| [`inquest_focus_target`](#inquest_focus_target) | `15s` | 滚动定位并高亮单个目标 |
| [`inquest_clear_overlay`](#inquest_clear_overlay) | `15s` | 清除覆盖层、高亮框、Probe 与主题预览 |
| [`inquest_preview_theme`](#inquest_preview_theme) | `30s` | 注入可逆的临时预览样式表 |
| [`inquest_restore_theme`](#inquest_restore_theme) | `15s` | 移除当前生效的预览样式表及属性 |
| [`inquest_get_design_spec`](#inquest_get_design_spec) | `15s` | 只读 |
| [`inquest_set_design_spec`](#inquest_set_design_spec) | `15s` | 更新站点绑定的 `DesignSpec` 契约 |
| [`inquest_get_review_notes`](#inquest_get_review_notes) | `15s` | 只读 |
| [`inquest_resolve_review_notes`](#inquest_resolve_review_notes) | `15s` | 更新当前路由的 Review Notes 状态 |
| [`inquest_run_seo`](#inquest_run_seo) | `30s` | 可选同源匿名探测；DOM 只读 |
| [`inquest_get_seo_report`](#inquest_get_seo_report) | `15s` | 只读（读取缓存报告，零网络探测） |
| [`inquest_get_gsc_insights`](#inquest_get_gsc_insights) | `30s` | 只读（浏览器直连 Google API；不修改 SEO 缓存） |
| [`inquest_run_geo`](#inquest_run_geo) | `30s` | 可选同源匿名探测；DOM 只读 |
| [`inquest_get_geo_report`](#inquest_get_geo_report) | `15s` | 只读（读取缓存报告，零网络探测） |

## 公共参数

- **`tabId`**（`number`，可选）：来自 `inquest_list_tabs` 的正整数标签页 ID。省略时依次匹配：当前活动的已授权标签页 → `Inquest` 标签页组内最近打开或使用的已授权托管标签页 → 全局唯一已授权标签页兜底。
- **`format`**（`'json' | 'markdown' | 'both'`，默认 `'both'`）：控制返回格式——仅 Markdown 文本、纯 JSON 文本（附带 `structuredContent`），或两者同时返回。

---

## `inquest_list_tabs`

列出所有已授权的可检查浏览器标签页（`localhost`、`127.0.0.1`、`[::1]` 以及显式加入白名单的来源）。

- **参数：** 无（`{}`）。
- **返回结构：** `McpTabSummary` 条目数组（包含 `tabId`、`windowId`、`url`、`title`、`active`、`origin`、`source: 'localhost' | 'allowlist'`，以及可选的 `groupId` 与 `inquestManaged`），并包装在 `structuredContent: { tabs }` 中。
- **页面影响：** 只读。
- **使用建议：** 在建立会话连接、完成配对或遇到 `TAB_NOT_FOUND`、`AMBIGUOUS_TARGET_TAB` 时优先调用。

---

## `inquest_open_tab`

在不抢占焦点的前提下，于专属 `Inquest` 标签页组（或在 Options `#mcp` 开启的可选独立非聚焦窗口）中后台打开或复用已授权的可检查标签页。

- **参数：**
  - `url`（`string`，必填）— `localhost` 或已授权来源上的精确 `http://` / `https://` URL（拒绝嵌入凭据与受限协议）。
  - `reuseExisting`（`boolean`，默认 `true`）— 在当前工作区模式内复用规范化 URL 相同的托管标签页。
  - `reload`（`boolean`，默认 `false`）— 在后台刷新被复用的托管标签页。
  - `waitUntilLoaded`（`boolean`，默认 `true`）— 最多等待 `12s` 至 `status: 'complete'`，并复检最终 URL 来源。
- **返回结构：** `{ tab: McpTabSummary, reused: boolean, reloaded: boolean, loaded: boolean, workspaceMode: 'current-window-group' | 'dedicated-window' }`。
- **页面影响：** 仅在后台打开或复用标签页（`active: false`），绝不移动用户手动打开的标签页。
- **使用建议：** 当需要干净的检查目标且不想打断用户当前浏览标签页时调用。

---

## `inquest_close_tab`

按 `tabId` 关闭单个 Inquest 托管标签页，或一次性关闭当前 `Inquest` 标签页组内托管的全部标签页。

- **参数：**
  - `tabId`（`number`，可选）— 关闭指定的单个托管标签页。
  - `allManaged`（`boolean`，可选）— 传入 `true` 关闭仍归属 `Inquest` 标签页组的全部托管标签页。
  - **约束：** `tabId` 与 `allManaged: true` 必须**二选一且仅提供其一**。
- **返回结构：** `{ closedTabIds: number[], remainingManagedCount: number }`。
- **页面影响：** 仅关闭托管标签页。拒绝关闭用户手动打开的标签页（或已被用户拖出 `Inquest` 组的标签页）。
- **使用建议：** 在会话结束时清理通过 `inquest_open_tab` 打开的临时标签页。

---

## `inquest_get_page_state`

读取标签页上已缓存的 Inquest 状态，不重新执行审计规则。

- **参数：**
  - `tabId`（`number`，可选）
  - `includeAiCritique`（`boolean`，默认 `true`）— 是否包含扩展中已生成的 Stage 3 AI 评审结果。
  - `format`（`'json' | 'markdown' | 'both'`，默认 `'both'`）
- **返回结构：** `{ state: PageJudgeState, resolvedTab: McpResolvedTab }`，涵盖 `overlayActive`、Probe 固定状态、已缓存的 `verdict` 摘要（`vetoCount`、`warnCount`、`total`）、dossier 就绪状态、design spec 摘要、review notes 摘要、`seoSummary`、`geoSummary`、生效中的主题预览状态、AI 评审状态以及可选的 `aiCritique`。
- **页面影响：** 只读。
- **使用建议：** 在发起新一轮完整审计前，用于快速确认用户是否已固定 Probe、绑定 `DesignSpec`、存在未解决的 Review Notes、正在预览主题或已有近期判定缓存。

---

## `inquest_run`

在目标标签页上运行确定性的视觉、布局、对比度、设计漂移与低质模板信号审计，返回 `Verdict`（可选附带基线对比与源码线索）及可选的 `PageDossier`。

- **参数：**
  - `tabId`（`number`，可选）
  - `ruleGroups`（`Array<'hard-defects' | 'visual-order' | 'interaction-craft' | 'design-drift' | 'slop'>`，可选）— 限定执行一个或多个规则分组；省略时运行全部 <UpstreamCount source="inquest-mcp" metric="rules" /> 条规则。
  - `includeDossier`（`boolean`，默认 `true`）— 在问题列表之外同时返回提取的 `PageDossier`。
  - `includeDiff`（`boolean`，可选）— 返回与上一轮基线的 `VerdictDiff` 对比。
  - `includeSourceHints`（`boolean`，可选）— 附带检测到的组件或框架源码线索。
  - `resetBaseline`（`boolean`，可选）— 在对比前重置当前路由保存的基线判定。
  - `showOverlay`（`boolean`，默认 `true`）— 是否直接在页面上绘制问题覆盖层。
  - `format`（`'json' | 'markdown' | 'both'`，默认 `'both'`）
- **返回结构：** `{ verdict: Verdict, dossier?: PageDossier | null, resolvedTab: McpResolvedTab }`。
- **页面影响：** 当 `showOverlay: true` 时在页面上渲染问题标注层；当 `showOverlay: false` 时静默运行。
- **使用建议：** 在修改代码后进行复核时，请传入 `showOverlay: false`，避免页面反复闪烁红框或打断当前进行中的 Probe 会话。

---

## `inquest_get_dossier`

在不执行审计规则的情况下，获取或提取结构化的 `PageDossier`（包含调色板角色、`:root` CSS 自定义属性、排版体系、布局区域与交互模式）。

- **参数：**
  - `tabId`（`number`，可选）
  - `format`（`'json' | 'markdown' | 'both'`，默认 `'both'`）
- **返回结构：** `{ routeKey: string, url: string, dossier: PageDossier, findings: unknown[], resolvedTab: McpResolvedTab }`。
- **页面影响：** 只读。
- **使用建议：** 在调用 `inquest_preview_theme` 之前先读取现有 `:root` 令牌与浅/深色模式，或在排查 `ELEMENT_NOT_FOUND` 时发现页面上的有效选择器。

---

## `inquest_probe_element`

检查当前在浏览器中实时固定的 Probe 元素（省略 `selector` 时），或检查指定 CSS 选择器对应的元素，并支持成对间距测量、组件源码线索与高亮。

- **参数：**
  - `tabId`（`number`，可选）
  - `selector`（`string`，最小长度 1，可选）— 省略时将读取用户当前实时固定的 Probe 节点。
  - `compareToSelector`（`string`，最小长度 1，可选）— 测量当前元素与第二个元素之间的成对间距与对齐关系。
  - `detail`（`'summary' | 'full'`，默认 `'full'`）
  - `highlight`（`boolean`，默认 `false`）— 在匹配到的元素上绘制高亮框。
  - `includeSourceHints`（`boolean`，可选）— 返回目标节点检测到的组件或框架源码线索。
  - `format`（`'json' | 'markdown' | 'both'`，默认 `'both'`）
- **返回结构：** `ElementProbeRpcResult & { resolvedTab: McpResolvedTab }`，包含 `probe`（盒模型、计算样式、同源 CSSOM 规则、框架线索）、可选 `distance`（`relation`、`fromSelector`、`toSelector`、`guides`）以及 `highlighted`。
- **页面影响：** 当 `highlight: false` 时为只读；当 `highlight: true` 时高亮对应元素。
- **使用建议：** 每当用户提及页面上已选中或已固定的元素时，务必先省略 `selector` 调用；仅在返回 `NO_PINNED_PROBE` 后再回退使用显式 `selector`。

---

## `inquest_capture_viewport`

将当前处于活动状态的已授权标签页可见视口截取为 JPEG 图像。

- **参数：**
  - `tabId`（`number`，可选）
  - `includeOverlays`（`boolean`，默认 `false`）— 截图前默认隐藏 Inquest 覆盖层，除非显式设为 `true`。
- **返回结构：** MCP 图像块（`mimeType: 'image/jpeg'`、base64 数据），附带文本元信息及 `structuredContent: { mimeType, viewport, includeOverlays, resolvedTab }`。
- **页面影响：** 只读（当 `includeOverlays: false` 时仅在截图瞬间临时隐藏覆盖层）。
- **使用建议：** 仅在视觉或审美判断确实需要像素画面时调用。普通窗口中的目标标签页必须已处于活动状态；若在 Options `#mcp` 开启了“独立后台窗口”模式并授予可选的 `<all_urls>` 后台截图权限，且该独立窗口未聚焦、未最小化，则可后台截取托管标签页。若返回 `TAB_NOT_ACTIVE`，请提示用户聚焦该标签页或开启独立后台窗口模式，切勿尝试抢占焦点。

---

## `inquest_focus_target`

在目标标签页中滚动定位并高亮显示单个审计发现或 CSS 选择器对应的元素。

- **参数：**
  - `tabId`（`number`，可选）
  - `findingId`（`string`，最小长度 1，可选）
  - `selector`（`string`，最小长度 1，可选）
  - **约束：** `findingId` 与 `selector` 必须**二选一且仅提供其一**（由 Schema 校验强制约束）。
- **返回结构：** `{ focused: boolean, resolvedTab: McpResolvedTab }`。
- **页面影响：** 滚动页面并高亮目标元素。
- **使用建议：** 用于在 Chrome 中直观引导用户定位某一具体缺陷或组件。

---

## `inquest_clear_overlay`

清除目标标签页上的全部审计覆盖层、选择器高亮框、活动 Probe 会话以及所有临时主题预览。默认保留 Review Notes，除非传入 `clearNotes: true`。

- **参数：**
  - `tabId`（`number`，可选）
  - `clearNotes`（`boolean`，可选）— 设为 `true` 时同时清空当前路由上固定的 Review Notes。
- **返回结构：** `{ cleared: boolean, resolvedTab: McpResolvedTab }`。
- **页面影响：** 移除页面上注入的所有 Inquest 界面与预览样式（仅在 `clearNotes: true` 时移除 Review Notes）。
- **使用建议：** 在探索性验证结束时调用，除非用户明确要求保留覆盖层或预览效果。

---

## `inquest_preview_theme`

在标签页上预览内置主题预设、应用受 WCAG 保护的局部主题补丁，或切换 `comparingOriginal` 状态，并返回生成的 `:root` CSS。

- **参数：**
  - `tabId`（`number`，可选）
  - `presetId`（`string`，最小长度 1，可选）— 可选值为 `local-fix`、`warm-editorial`、`precision-slate`、`deep-obsidian` 或 `high-contrast`。
  - `patch`（`object`，可选）— 自定义局部补丁：
    - `id`（`string`，最小长度 1，可选）
    - `name`（`string`，最小长度 1，必填）
    - `targetMode`（`'light' | 'dark'`，必填）
    - `rationale`（`string`，必填）
    - `roles`（`object`，必填 — 可为 `{}` 或 `canvas`、`surface`、`surfaceSubtle`、`textPrimary`、`textMuted`、`border`、`accent`、`accentText` 的任意子集；传入的每个角色值必须为非空字符串，最小长度 1）
    - `tokenOverrides`（`Record<string, string>`，可选）
  - `comparingOriginal`（`boolean`，可选）— 在不丢弃当前生效补丁的前提下，切换实时原样/预览对比视图。
- **返回结构：** `ThemePreviewRpcResult & { resolvedTab: McpResolvedTab }`（含 `state`、`css`），以及顶层 `structuredContent` 便捷字段 `wcagAdjusted`（`boolean`）和 `wcagNotes`（`string[]`）。
- **页面影响：** 注入可逆的临时预览样式表。
- **使用建议：** 在提出令牌修改建议前务必检查 `wcagAdjusted` 与 `wcagNotes`，并在完成后调用 `inquest_restore_theme`。

---

## `inquest_restore_theme`

从目标标签页移除当前生效的 Inquest 主题预览样式表及相关属性。

- **参数：**
  - `tabId`（`number`，可选）
- **返回结构：** `{ state: ThemePreviewState, resolvedTab: McpResolvedTab }`。
- **页面影响：** 恢复标签页原始主题，同时不干扰其他无关的覆盖层。
- **使用建议：** 若希望退出主题预览但保留审计覆盖层或 Probe 状态，请优先使用 `inquest_restore_theme`；若要一次性清空所有注入内容，请使用 `inquest_clear_overlay`。

---

## `inquest_get_design_spec`

获取目标标签页来源所绑定的 `DesignSpec` 契约；若未绑定，则返回自动 `:root` 基线模式信息。

- **参数：**
  - `tabId`（`number`，可选）
  - `format`（`'json' | 'markdown' | 'both'`，默认 `'both'`）
- **返回结构：** `DesignSpecRpcResult & { resolvedTab: McpResolvedTab }`。
- **页面影响：** 只读。
- **使用建议：** 在修复 `design-drift/*` 问题前先查看当前生效的设计契约。

---

## `inquest_set_design_spec`

为目标标签页来源绑定结构化契约、从 `DESIGN.md` / CSS 令牌文本解析、锁定当前页面基线，或清除已绑定的 `DesignSpec` 契约。

- **参数：**
  - `tabId`（`number`，可选）
  - `spec`（`DesignSpec`，可选）— 结构化契约对象。
  - `rawText`（`string`，可选）— 待解析的 `DESIGN.md` 或 CSS 令牌文本。
  - `lockCurrentPage`（`boolean`，可选）— 将当前实时页面提取的令牌锁定为站点基线。
  - `clear`（`boolean`，可选）— 移除已绑定的契约并恢复自动 `:root` 基线模式。
  - `format`（`'json' | 'markdown' | 'both'`，默认 `'both'`）
  - **约束：** `spec`、`rawText`、`lockCurrentPage`、`clear` 四种模式必须**仅提供一种**。
- **返回结构：** `DesignSpecRpcResult & { resolvedTab: McpResolvedTab }`。
- **页面影响：** 在本地扩展存储中保存或清除按来源绑定的 `DesignSpec`。

---

## `inquest_get_review_notes`

按状态筛选并列出目标标签页路由上已固定的 Review Notes。

- **参数：**
  - `tabId`（`number`，可选）
  - `status`（`'open' | 'resolved' | 'all'`，可选）— 筛选待处理、已解决或全部批注。
  - `format`（`'json' | 'markdown' | 'both'`，默认 `'both'`）
- **返回结构：** `ReviewNotesRpcResult & { resolvedTab: McpResolvedTab }`。
- **页面影响：** 只读。

---

## `inquest_resolve_review_notes`

将目标标签页路由上的一条或多条 Review Notes 标记为已解决或重新打开，并可附加处理说明。

- **参数：**
  - `tabId`（`number`，可选）
  - `noteIds`（`string[]`，必填）— 需要更新状态的批注 ID 列表。
  - `status`（`'open' | 'resolved'`，必填）— 目标状态。
  - `resolutionNote`（`string`，可选）— 与状态更新一并记录的说明文本。
- **返回结构：** `ReviewNotesRpcResult & { resolvedTab: McpResolvedTab }`。
- **页面影响：** 在本地扩展存储中更新对应路由的 Review Notes 状态。

---

## `inquest_run_seo`

在目标标签页上执行确定性 <UpstreamCount source="inquest-mcp" metric="seoChecks" /> 项 [SEO 审计](/zh-cn/docs/workflows/seo)（可抓取性、元数据、结构化数据与渲染一致性），支持可选的同源匿名网络探测、环境模式、基线对比、源码线索与可选 Google Search Console 数据增强。

- **参数：**
  - `tabId`（`number`，可选）
  - `environmentMode`（`'auto' | 'dev' | 'prod'`，默认 `'auto'`）— 控制本地开发或生产环境的抓取预期。
  - `pageType`（`'auto' | 'article' | 'landing' | 'product'`，默认 `'auto'`）— 选择与页面定位匹配的审计模式（`auto` 会根据页面公开元数据与结构自动推断）。
  - `includeNetworkProbes`（`boolean`，默认 `true`）— 启用时仅向当前活动页面同源发起匿名请求（`credentials: 'omit'`、`cache: 'no-store'`），拉取原始 HTML、`/robots.txt` 与站点地图。
  - `includeGsc`（`boolean`，可选）— 省略时跟随 `includeNetworkProbes`，且仅在 Inquest 已连接 Google Search Console 时拉取增强数据。
  - `gscWindowDays`（`7 | 28 | 90`，可选）— 覆盖 Search Analytics 回溯时间窗。
  - `gscBaselineDate`（`string | null`，可选，`YYYY-MM-DD`）— 覆盖该路由保存的优化基线日期，执行对称前后对比。
  - `refreshGsc`（`boolean`，可选）— 刷新指标时绕过会话缓存。
  - `includeSourceHints`（`boolean`，可选）— 附带检测到的组件或框架线索。
  - `resetBaseline`（`boolean`，默认 `false`）— 在计算差异前重置当前环境槽位保存的 SEO 基线。
  - `format`（`'json' | 'markdown' | 'both'`，默认 `'both'`）
- **返回结构：** 结构化 SEO 报告（评分、按优先级排列的检查项、可选基线 diff 与 `sourceHint` 条目）及 `resolvedTab: McpResolvedTab`。
- **页面影响：** DOM 只读；可选匿名请求严格限定于当前活动标签页的同源站点，且当已连接 GSC 并启用 `includeGsc` 时，会直接向 `googleapis.com` / `searchconsole.googleapis.com` 发起只读请求。

---

## `inquest_get_seo_report`

读取目标标签页已缓存的 SEO 审计报告（及可选 AI 优化建议），不重新发起网络探测。

- **参数：**
  - `tabId`（`number`，可选）
  - `includeAiAdvice`（`boolean`，默认 `true`）— 存在缓存时一并返回可选 BYOK 纯文本 SEO 建议。
  - `format`（`'json' | 'markdown' | 'both'`，默认 `'both'`）
- **返回结构：** 已缓存的 SEO 报告与可选纯文本建议，以及 `resolvedTab: McpResolvedTab`。
- **页面影响：** 只读（零网络探测）。

---

## `inquest_get_gsc_insights`

只读获取目标标签页的 Google Search Console 洞察（点击量、曝光量、CTR、平均排名、热门查询词、URL Inspection、站点地图、机会词与 SEO 交叉诊断）。需要开通 Inquest Pro 并连接 GSC 账号；未映射的 `localhost` 标签页绝不会枚举属性列表。

- **参数：**
  - `tabId`（`number`，可选）
  - `windowDays`（`7 | 28 | 90`，默认 `28`）— Search Analytics 对比时间窗长度。
  - `baselineDate`（`string | null`，可选，`YYYY-MM-DD`）— 可选的优化日期，用于执行对称前后对比；省略时沿用该路由已保存的基线。
  - `includeInspection`（`boolean`，默认 `true`）— 获取 URL Inspection 索引裁决、规范网址对比、抓取状态与富结果摘要。
  - `includeSitemaps`（`boolean`，默认 `true`）— 获取已提交站点地图状态与错误统计。
  - `forceRefresh`（`boolean`，默认 `false`）— 绕过会话缓存（高频编辑时建议保持 `false` 以保护 API 配额）。
  - `format`（`'json' | 'markdown' | 'both'`，默认 `'both'`）
- **返回结构：** `{ status, externalMetrics, remediationHint?, localOrigin?, resolvedTab }`，其中 `status` 为 `'ok'`、`'not_configured'`、`'disconnected'`、`'reconnect_required'`、`'local_origin_unmapped'` 或 `'no_matching_property'` 之一。绝不返回用户的完整 Search Console 属性列表。
- **页面影响：** 只读（浏览器直接请求 `googleapis.com` / `searchconsole.googleapis.com`；不修改缓存的 SEO 报告）。

---

## `inquest_run_geo`

在目标标签页上执行确定性 <UpstreamCount source="inquest-mcp" metric="geoChecks" /> 项 [GEO 审计](/zh-cn/docs/workflows/geo)（AI 爬虫访问、`Content-Usage` 信号、`llms.txt` 与 Markdown 发现、可引用性、可提取性与结构化数据），支持可选的同源匿名网络探测、环境模式、基线对比与源码线索。

- **参数：**
  - `tabId`（`number`，可选）
  - `environmentMode`（`'auto' | 'dev' | 'prod'`，默认 `'auto'`）— 控制本地开发或生产环境的发现与爬虫预期。
  - `pageType`（`'auto' | 'article' | 'landing' | 'product'`，默认 `'auto'`）— 选择与页面定位匹配的审计模式（`auto` 会根据页面公开元数据与结构自动推断）。
  - `includeNetworkProbes`（`boolean`，默认 `true`）— 启用时仅向当前活动页面同源发起匿名请求（`credentials: 'omit'`、`cache: 'no-store'`），拉取原始 HTML、`/robots.txt`、`/llms.txt`、`/llms-full.txt` 以及可选 Markdown 内容协商（`Accept: text/markdown` 或同源 `alternate` 链接）。
  - `includeSourceHints`（`boolean`，可选）— 附带检测到的组件或框架线索。
  - `resetBaseline`（`boolean`，默认 `false`）— 在计算差异前重置当前环境槽位保存的 GEO 基线。
  - `format`（`'json' | 'markdown' | 'both'`，默认 `'both'`）
- **返回结构：** 结构化 GEO 报告（评分、AI 爬虫矩阵、按优先级排列的检查项、可选基线 diff 与 `sourceHint` 条目）及 `resolvedTab: McpResolvedTab`。
- **页面影响：** DOM 只读；可选匿名请求严格限定于当前活动标签页的同源站点。

---

## `inquest_get_geo_report`

读取目标标签页已缓存的 GEO 审计报告（及可选 AI 优化建议），不重新发起网络探测。

- **参数：**
  - `tabId`（`number`，可选）
  - `includeAiAdvice`（`boolean`，默认 `true`）— 存在缓存时一并返回可选 BYOK 纯文本 GEO 建议。
  - `format`（`'json' | 'markdown' | 'both'`，默认 `'both'`）
- **返回结构：** 已缓存的 GEO 报告与可选纯文本建议，以及 `resolvedTab: McpResolvedTab`。
- **页面影响：** 只读（零网络探测）。
