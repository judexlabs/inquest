---
layout: home
title: Inquest — Deterministic Live-DOM Judge | Judex Labs
titleTemplate: false
description: Deterministic live-DOM inspection, visual craft auditing, WCAG-guarded theme previews, and loopback MCP verification for Google Chrome and AI coding agents.

hero:
  name: Inquest
  text: Deterministic live-DOM verification for Chrome &amp; coding agents.
  tagline: Inspect rendered DOM, visual craft, and contrast directly in your tab — before broken UI ever leaves localhost. 0 tokens, &lt;20ms local audit, 22 W3C/WCAG &amp; craft rules, 127.0.0.1 loopback.
  actions:
    - theme: brand
      text: Install Extension
      link: '#install'
    - theme: alt
      text: Connect Coding Agent
      link: '#mcp'
    - theme: alt
      text: Read Docs
      link: /docs

features:
  - title: 22 Deterministic Rules
    details: W3C, WCAG, WAI-ARIA, and MDN-backed hard defects, visual order, interaction craft, design drift, and anti-slop rules over one loopback bridge.
    link: /docs/rules
  - title: Element Probe &amp; Page Dossier
    details: Pin rendered elements to inspect box model, spacing rhythm, typography, contrast ratios, and DOM snapshots directly in the active tab.
    link: /docs/workflows/element-probe
  - title: Theme Sandbox &amp; Contrast Guards
    details: Preview WCAG-guarded theme presets live, compare against original styles, and copy verified :root CSS custom properties.
    link: /docs/workflows/theme-sandbox
  - title: Loopback MCP &amp; Agent Skill
    details: Open MIT Protocol v3 transparent relay connecting coding agents over 127.0.0.1 stdio MCP to 19 browser inspection tools.
    link: /docs/mcp
---

## Inquest Live Instrument {#showcase}

Interactive simulation · no extension required. Switch between audit, probe, theme, and MCP loop modes directly below.

<ShowcaseInstrument locale="en" />

## Evidence first. Opinion second. {#philosophy}

<DocsCardGrid>
<DocsCard title="01 · Deterministic before Probabilistic" description="Catch layout overflow, clipped copy, occlusion, and WCAG contrast mathematically in milliseconds with zero token burn, before asking a model for aesthetic judgment." />
<DocsCard title="02 · Built for localhost, Not Cloud Scrapers" description="Dev UI lives behind local servers and auth. Inquest runs natively inside your browser tab and communicates over 127.0.0.1 loopback." />
<DocsCard title="03 · Open Bridge, Private Craft" description="The Protocol v3 transparent relay, inquest-mcp server, and agent skill are MIT-licensed and auditable on GitHub; the core rule engine and extension remain focused, zero-telemetry tools." />
</DocsCardGrid>

## Connect Your Coding Agent {#mcp}

Commands match [`INSTALL.md`](https://github.com/judexlabs/inquest/blob/release/INSTALL.md) in `judexlabs/inquest` (MIT). See the full [rule reference](/docs/rules) or [MCP tools documentation](/docs/mcp/tools) for all <UpstreamCount source="inquest-mcp" metric="rules" /> rules and <UpstreamCount source="inquest-mcp" metric="mcpTools" /> tools.

<HarnessInstaller locale="en" />

## Install Inquest for Google Chrome {#install}

Core audits, Element Probe, and Theme Sandbox run 100% locally with zero Inquest telemetry.

<ChromeStoreCard locale="en" />

### Product Trajectory

<PricingTiers locale="en" />
