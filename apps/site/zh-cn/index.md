---
layout: home
title: Inquest — 确定性实时 DOM 裁判 | Judex Labs
titleTemplate: false
description: 面向 Google Chrome 与 AI 编程 Agent 的确定性实时 DOM 检查、视觉工艺审计、WCAG 护栏主题预览与 127.0.0.1 本地回环 MCP 验证。

hero:
  name: Inquest
  text: 面向 Chrome 与编程 Agent 的确定性实时 DOM 验证。
  tagline: 直接在浏览器标签页中检查真实渲染 DOM、视觉工艺与对比度，在破损界面离开 localhost 之前完成拦截。0 Token、&lt;20ms 本地审计、22 条 W3C/WCAG 与工艺规则、127.0.0.1 本地回环。
  actions:
    - theme: brand
      text: 安装浏览器扩展
      link: '#install'
    - theme: alt
      text: 连接编程 Agent
      link: '#mcp'
    - theme: alt
      text: 阅读文档
      link: /zh-cn/docs

features:
  - title: 22 条确定性规则
    details: 基于 W3C、WCAG、WAI-ARIA 与 MDN 规范的硬性缺陷、视觉秩序、交互工艺、设计漂移与低质模板信号规则。
    link: /zh-cn/docs/rules
  - title: Element Probe 与页面档案
    details: 直接在当前标签页固定元素，检查盒模型、间距节奏、排版、对比度与渲染快照。
    link: /zh-cn/docs/workflows/element-probe
  - title: Theme Sandbox 与对比度护栏
    details: 实时预览带 WCAG 护栏的主题预设，对比原始样式，并一键复制验证后的 :root CSS 变量。
    link: /zh-cn/docs/workflows/theme-sandbox
  - title: 本地回环 MCP 与 Agent 技能
    details: 开源 MIT 协议 v3 透明中继服务，通过 127.0.0.1 stdio MCP 为编程 Agent 提供 19 个浏览器审查工具。
    link: /zh-cn/docs/mcp
---

## Inquest 实时交互演示 {#showcase}

交互式模拟 · 无需安装扩展。在下方切换审计、探针、主题与 MCP 闭环模式。

<ShowcaseInstrument locale="zh-cn" />

## 证据优先，观点在后。 {#philosophy}

<DocsCardGrid>
<DocsCard title="01 · 确定性先于概率性" description="在请求模型做审美判断前，先以毫秒级、零 Token 消耗的数学计算捕获布局溢出、文本裁切、遮挡与 WCAG 对比度缺陷。" />
<DocsCard title="02 · 为 localhost 而生，而非云端爬虫" description="开发环境 UI 运行在本地服务与登录态背后。Inquest 原生运行在浏览器标签页中，并通过 127.0.0.1 本地回环通信。" />
<DocsCard title="03 · 开放桥接，专注内核" description="协议规范、inquest-mcp 服务与 Agent Skill 以 MIT 协议开源在 GitHub；核心规则引擎与扩展保持专注且零遥测。" />
</DocsCardGrid>

## 连接你的编程 Agent {#mcp}

以下命令与 [`INSTALL.md`](https://github.com/judexlabs/inquest/blob/release/INSTALL.md) 保持一致，来自 `judexlabs/inquest`（MIT）。查看完整[规则参考](/zh-cn/docs/rules)或 [MCP 工具参考](/zh-cn/docs/mcp/tools)了解全部 <UpstreamCount source="inquest-mcp" metric="rules" /> 条规则与 <UpstreamCount source="inquest-mcp" metric="mcpTools" /> 个工具。

<HarnessInstaller locale="zh-cn" />

## 为 Google Chrome 安装 Inquest {#install}

核心审计、Element Probe 与 Theme Sandbox 100% 本地运行，零 Judex Labs 遥测。

<ChromeStoreCard locale="zh-cn" />

### 产品演进

<PricingTiers locale="zh-cn" />
