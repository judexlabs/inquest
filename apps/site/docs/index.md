---
title: Inquest Browser Extension
description: Overview of the Inquest MV3 browser extension — a deterministic UI judge, SEO/GEO auditor, and correction layer across Popup, Side Panel, Floating Toolbar, and Options.
---

<DocsBadge text="Chrome Web Store" variant="tip" />

Inquest (latest submitted release: <ProductVersion product="inquest" artifact="extension" />; live Chrome Web Store build: <ProductVersion product="inquest" artifact="liveChrome" />) is the **Judge & Correction Layer** for live webpages. Instead of running a headless browser or guessing from source code, Inquest inspects the actual rendered DOM inside your browser — preserving authentication state, open modals, runtime fonts, and local dev server sessions.

Core audits, Element Probe, and Theme Sandbox run locally in the browser with zero backend telemetry. Optional cloud sign-in (`https://id.judexlabs.com`) is used only when you opt into a trial or Pro license (and, if you connect Google Search Console, solely to broker encrypted OAuth refresh tokens while Search Console queries flow directly between your browser and Google APIs).

## What Inquest Checks

Inquest organizes its <UpstreamCount source="inquest-mcp" metric="rules" /> deterministic audit rules into five groups:

- **Hard Defects (`Veto`)** — Structural breakage such as horizontal overflow, silently clipped text, occluded click targets, and colliding layout boxes.
- **Visual Order (`Warn`)** — Readability and visual consistency checks covering color contrast, distorted images, palette disorder, spacing rhythm, micro-misalignment, and weak typographic hierarchy.
- **Interaction Craft (`Warn`)** — Usability checks covering touch target size, stacking context order, missing hover/focus feedback, and form labeling.
- **Design Drift (`Warn`)** — Consistency checks against a bound `DesignSpec` contract or automatic `:root` baseline for color tokens, typography, corner radii, and forbidden visual patterns.
- **Slop Signals (`Warn`)** — Checks for placeholder or dead affordances, fake live telemetry indicators, repetitive eyebrow pills, and heavy unedited template decoration.

See the [Rule Reference](/docs/rules) for all <UpstreamCount source="inquest-mcp" metric="rules" /> rule IDs, severities, scopes, and W3C/WCAG/MDN links, [SEO Audit](/docs/workflows/seo) for all <UpstreamCount source="inquest-mcp" metric="seoChecks" /> search crawlability and metadata checks, and [GEO Audit](/docs/workflows/geo) for all <UpstreamCount source="inquest-mcp" metric="geoChecks" /> AI-access and citation checks.

## Four Extension Surfaces

<DocsCardGrid>
<DocsCard title="Popup" icon="rocket">

Quick actions from the browser toolbar: trigger an audit, toggle Element Probe (`Alt+Shift+P`), open the Side Panel, or authorize the active origin for an optional local coding agent.

</DocsCard>
<DocsCard title="Side Panel" icon="open-book">

Persistent workspace beside the active page for reviewing grouped findings, DesignSpec drift, Review Notes, SEO/GEO results, Element Probe details, theme previews, and optional AI Critique.

</DocsCard>
<DocsCard title="Floating Toolbar" icon="puzzle">

Optional lightweight on-page controls for one-click audit, Probe, and overlay cleanup. Behavior and pinned sites are configurable from Options.

</DocsCard>
<DocsCard title="Options" icon="setting">

Local preferences for UI language (English / Simplified Chinese), appearance theme, floating toolbar mode, pinned origins, optional BYOK AI endpoint, optional account/Pro status, and optional loopback MCP Bridge setup.

</DocsCard>
</DocsCardGrid>

## Capabilities & Release Scope

| Area | Status |
| --- | --- |
| Deterministic Audit (<UpstreamCount source="inquest-mcp" metric="rules" /> rules across `5` groups) | Shipped |
| Element Probe (`Alt+Shift+P`, geometry, spacing, styles, peer distance) | Shipped |
| Live Theme Sandbox (`5` built-in presets, contrast safeguards, before/after toggle) | Shipped |
| DesignSpec binding & route-scoped Review Notes | Shipped |
| SEO Audit (<UpstreamCount source="inquest-mcp" metric="seoChecks" /> checks across `4` dimensions) & GEO Audit (<UpstreamCount source="inquest-mcp" metric="geoChecks" /> checks across `5` dimensions) | Shipped |
| Optional BYOK AI Critique & text-only SEO / GEO suggestions | Shipped |
| Optional local loopback Agent bridge (`127.0.0.1`, <UpstreamCount source="inquest-mcp" metric="mcpTools" /> MCP tools) | Shipped |
| Optional Judex Labs account & Pro license (`https://id.judexlabs.com`) | Shipped |
| English & Simplified Chinese (`zh_CN`) runtime localization | Shipped |
| Chrome Web Store listing | [Available now](https://chromewebstore.google.com/detail/inquest/copoohfadmcdadhdghbckfnhaocpniid) |

::: info Browser compatibility
The Inquest extension targets **Google Chrome** using Manifest V3.
:::

## Next Steps

- Check installation versions and browser support in [Installation](/docs/installation).
- Run your first audit loop on `localhost` in [Quick Start](/docs/quick-start).
- Review all 8 data disclosures, 10 permissions, and 3 certifications in [Security & Permissions](/docs/security-and-permissions).
