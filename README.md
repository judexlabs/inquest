<a href="https://inquest.judexlabs.com">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/judexlabs/inquest/release/.github/assets/hero-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/judexlabs/inquest/release/.github/assets/hero-light.svg" />
    <img alt="Inquest — Deterministic live-DOM UI, contrast, design-drift, and SEO/GEO judge" src="https://raw.githubusercontent.com/judexlabs/inquest/release/.github/assets/hero-light.svg" width="100%" />
  </picture>
</a>

<p align="center">
  <a href="https://chromewebstore.google.com/detail/inquest/copoohfadmcdadhdghbckfnhaocpniid">Chrome Web Store</a> &#183;
  <a href="https://inquest.judexlabs.com">Overview</a> &#183;
  <a href="https://inquest.judexlabs.com/docs">Docs</a> &#183;
  <a href="./INSTALL.md">MCP Setup</a> &#183;
  <a href="./ROADMAP.md">Roadmap</a>
</p>

## Quick Start

Install the **Inquest** extension from the [Chrome Web Store](https://chromewebstore.google.com/detail/inquest/copoohfadmcdadhdghbckfnhaocpniid) (`0.4.0` live; Protocol v3 transparent relay requires `0.5.0+`), then paste into any coding agent:

```text
Fetch https://raw.githubusercontent.com/judexlabs/inquest/release/INSTALL.md and follow it to install the Inquest MCP server (@judexlabs/inquest-mcp) and skill for my current agent harness.
```

Native installs for Antigravity, Claude Code, Codex, DeepSeek Harness (`dsh`), Cursor, and zero-copy `127.0.0.1` pairing live in [`INSTALL.md`](./INSTALL.md).

## Open Source, Pro & Zero Telemetry

| Layer                               | License / Distribution         | Price            | Included                                                                                                        |
| :---------------------------------- | :----------------------------- | :--------------- | :-------------------------------------------------------------------------------------------------------------- |
| **`@judexlabs/inquest-mcp`**        | **MIT** (this repo + npm)      | Free             | Local `127.0.0.1` stdio MCP relay (Protocol v3 JSON-RPC 2.0) and `dsh` bundle                                   |
| **`plugins/inquest`**               | **MIT** (this repo)            | Free             | Canonical `inquest` skill, `AGENTS.md` rule, and native harness manifests                                       |
| **Inquest Free** (Chrome Extension) | Proprietary (Chrome Web Store) | **$0 forever**   | 18 DOM rules, Element Probe, Page Dossier, Theme Sandbox, 12 MCP tools — no account required                    |
| **Inquest Pro** (Chrome Extension)  | Proprietary (Chrome Web Store) | **$19 one-time** | `DESIGN.md` drift (4 rules), Review Notes, 15-check SEO + 15-check GEO, BYOK AI, all 21 MCP tools (7-day trial) |

**Verify zero telemetry in 10 seconds:** Open `chrome://extensions` → Developer mode → **Inquest** → **Inspect views: service worker** → **DevTools** → Network tab (**Preserve log**). Run a local Audit or Probe and confirm zero outbound requests go to `judexlabs.com`. Full disclosures: [`judexlabs.com/privacy/inquest`](https://judexlabs.com/privacy/inquest).

## Core Capabilities

- **22 deterministic live-DOM rules:** Zero-token layout, overflow, contrast, `visual-order`, `slop`, and `design-drift` checks inside your live tab (including `localhost` and authenticated pages).
- **Element Probe & Review Notes (`Alt+Shift+P`):** Measure geometry, spacing guides, typography, and component source hints; pin anchored Review Notes directly on the page for your agent.
- **DESIGN.md drift & WCAG Theme Sandbox:** Bind `DESIGN.md` tokens to catch visual drift and preview WCAG-guarded palette themes with instant restore.
- **Independent SEO & GEO audits (15 + 15 checks) & 21-tool MCP bridge:** Score technical SEO (4 dimensions) and AI-search readiness (5 dimensions) with raw HTML parity, `/robots.txt`, `/llms.txt`, and JSON-LD while bridging coding agents over a first-pair-locked `127.0.0.1` WebSocket.

## Documentation

| Topic                               | Link                                                                                                               |
| :---------------------------------- | :----------------------------------------------------------------------------------------------------------------- |
| Quick start & workflows             | [inquest.judexlabs.com/docs/quick-start](https://inquest.judexlabs.com/docs/quick-start)                           |
| Rules reference (22 DOM checks)     | [inquest.judexlabs.com/docs/rules](https://inquest.judexlabs.com/docs/rules)                                       |
| All 21 MCP tools                    | [inquest.judexlabs.com/docs/mcp/tools](https://inquest.judexlabs.com/docs/mcp/tools)                               |
| Loopback pairing & troubleshooting  | [inquest.judexlabs.com/docs/mcp/pairing](https://inquest.judexlabs.com/docs/mcp/pairing)                           |
| SEO audit (15 checks)               | [inquest.judexlabs.com/docs/workflows/seo](https://inquest.judexlabs.com/docs/workflows/seo)                       |
| GEO audit (15 checks)               | [inquest.judexlabs.com/docs/workflows/geo](https://inquest.judexlabs.com/docs/workflows/geo)                       |
| Security, permissions & trust model | [inquest.judexlabs.com/docs/security-and-permissions](https://inquest.judexlabs.com/docs/security-and-permissions) |

## License

Code in this repository is licensed under **MIT** ([LICENSE](./LICENSE)). Documentation prose under `apps/site/docs/**` and `apps/site/zh-cn/docs/**` is **CC BY 4.0** ([LICENSE-DOCS](./LICENSE-DOCS)). Trademarks and the `06B` mark are reserved ([NOTICE](./NOTICE)).

---

<p align="center">
  Part of <a href="https://judexlabs.com"><strong>Judex Labs</strong></a> &#183;
  <a href="https://github.com/judexlabs">All Projects</a> &#183;
  <a href="https://judexlabs.com/docs">Docs</a> &#183;
  <a href="https://github.com/orgs/judexlabs/discussions">Discussions</a>
</p>
