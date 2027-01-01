---
title: Security & Permissions
description: Local-first architecture, 8 data disclosures, full 10-permission breakdown, 3 Chrome Data Use certifications, Google Limited Use terms, and loopback MCP security model for Inquest.
---

Inquest is built **local-first**. Core audits, Element Probe, and Theme Sandbox execute entirely inside your browser against the active tab DOM. Judex Labs collects zero webpage DOM snapshots, screenshots, SEO probes, Google Search Console sites/URLs/queries/traffic data, or BYOK API keys on any server.

## Data Flow Summary

| Feature Mode | Data Processed | Transmitted Off-Device? | Destination |
| --- | --- | --- | --- |
| Core Audit, Element Probe, Theme Sandbox | DOM layout, computed styles, colors, contrast, text snippets | No (processed locally in browser) | None |
| Preferences & Settings | Locale, theme, toolbar rules, pinned origins, API key/endpoint | No (stored in local browser storage) | None |
| Optional Local Agent Bridge | Audit verdict, pinned probe snapshot, requested viewport screenshot | No (loopback only) | `ws://127.0.0.1:<port>` on user's machine |
| Optional BYOK AI Critique | Structured page summary (`websiteContent`) and optional visible-tab JPEG screenshot | Yes — only when explicitly configured and triggered by user | User-configured OpenAI-compatible API endpoint |
| On-Demand SEO & GEO Network Probes | Same-origin anonymous fetches (`credentials: 'omit'`, `cache: 'no-store'`): SEO fetches raw HTML, `/robots.txt`, and sitemap; GEO fetches raw HTML, `/robots.txt`, `/llms.txt`, `/llms-full.txt`, and optional Markdown negotiation (`Accept: text/markdown` or same-origin alternate link) | Yes — user browser ↔ active site only (zero Judex Labs reporting) | Active page's own origin |
| Optional BYOK AI SEO & GEO Suggestions | Text-only structured SEO or GEO findings and snippet context (`websiteContent`; no screenshot), plus text-only Google Search Console metrics, queries, and index summaries only when explicitly opted in by the user | Yes — only when explicitly configured and triggered by user | User-configured OpenAI-compatible API endpoint |
| Optional Judex Labs Account & Pro License | OAuth account identifier, email, subscription/license/trial status, and signed entitlement ticket (zero webpage DOM, screenshots, SEO probes, or BYOK keys) | Yes — only when user signs in to start a trial or activate Pro | `https://id.judexlabs.com` (Judex Labs) |
| Optional Google Search Console Integration | Read-only OAuth scope (`webmasters.readonly`, `openid`, `email`): (a) encrypted Google OAuth refresh token and associated Google email brokered only to issue short-lived access tokens (zero webpage DOM, GSC sites, URLs, queries, or traffic data on Judex Labs servers); (b) read-only Search Analytics, URL Inspection, and Sitemaps fetched directly by the browser | Yes — only when user connects Google Search Console | `https://id.judexlabs.com` (encrypted refresh-token broker only); `https://www.googleapis.com` and `https://searchconsole.googleapis.com` (direct read-only GSC API queries) |

### Chrome Data Use Certifications

- Data is NOT sold to third parties
- Data is NOT used for purposes unrelated to the extension's core functionality
- Data is NOT used for creditworthiness or lending purposes

Inquest also loads zero remotely hosted executable code.

### Google API Services User Data Policy (Limited Use)

When you optionally connect **Google Search Console**, Inquest requests read-only OAuth scope (`webmasters.readonly`, `openid`, `email`). `https://id.judexlabs.com` acts solely as an encrypted refresh-token broker to issue short-lived access tokens; all Search Analytics, URL Inspection, and Sitemaps requests flow directly between your browser and `googleapis.com` / `searchconsole.googleapis.com`.

Inquest's use and transfer of information received from Google APIs adheres to the **Google API Services User Data Policy**, including the **Limited Use** requirements: Google data is used solely to display SEO insights inside Inquest (and forwarded to your chosen BYOK AI endpoint only if you explicitly enable the opt-in toggle), is never sold, is never used for advertising or creditworthiness, and is never used to train generalized AI/ML models. Disconnect anytime with one click in **Options** or at `https://id.judexlabs.com/account` to revoke the refresh token (best-effort) and delete the encrypted token record from `https://id.judexlabs.com`.

## Browser Permissions

The extension declares minimal MV3 permissions with no install-time `<all_urls>` wildcard (`<all_urls>` is strictly an optional on-demand host permission for Dedicated Background Window screenshots).

| Permission | Type | Why It Is Needed |
| --- | --- | --- |
| `sidePanel` | `permissions` | Hosts the persistent Inquest Side Panel workspace alongside the active webpage so users can inspect audit findings, element details, and theme previews without closing the panel. |
| `tabs` | `permissions` | Reads the active tab's URL and title to determine whether the page is inspectable (skipping restricted browser/store URLs), updates panel context when switching tabs, opens and closes Inquest-managed background inspection tabs for a paired local Agent without stealing focus, captures the visible tab screenshot only when explicitly requested for optional AI critique or a paired local Agent, and handles optional account sign-in handoff, optional Google Search Console OAuth callback handoff on `id.judexlabs.com`, and checkout completion detection. |
| `tabGroups` | `permissions` | Organizes background inspection tabs opened by a paired local coding Agent into a dedicated Inquest Tab Group so automated audits remain visually separated from your own tabs without stealing focus. |
| `activeTab` | `permissions` | Grants user-gesture access to the currently active tab when the user clicks the extension icon, runs an audit, or toggles Element Probe with the keyboard shortcut. |
| `scripting` | `permissions` | Injects the on-page inspection overlay, Element Probe UI, and theme preview styles on demand when the user audits or probes a webpage, and detects page framework metadata in the page context without requiring permanent script injection on every page load. |
| `storage` | `permissions` | Saves user preferences locally (language, appearance theme, floating toolbar mode, pinned origins, optional BYOK AI configuration, and optional local Agent bridge settings), optional Google Search Console local origin mappings, optimization baseline dates, and AI opt-in preference, as well as optional OAuth session tokens, session-only short-lived Google access tokens, cached JWKS public keys, and the signed entitlement ticket. |
| `alarms` | `permissions` | Schedules lightweight periodic keepalive checks when the user enables the optional local loopback Agent bridge so the connection recovers reliably when the browser wakes up, and runs periodic background entitlement refreshes while signed in. |
| `http://*/*` | `host_permissions` | Allows developers to audit, probe, highlight, and preview theme adjustments on local HTTP development servers (such as `http://localhost` and `http://127.0.0.1`) and staging HTTP websites from the persistent Side Panel. |
| `https://*/*` | `host_permissions` | Allows developers to audit, probe, highlight, and preview theme adjustments on any HTTPS website they open directly from the persistent Side Panel, to send optional BYOK AI critique requests to the HTTPS endpoint configured by the user, and, after the user connects Google Search Console, to fetch read-only search and indexing data directly from `googleapis.com` and `searchconsole.googleapis.com`. |
| `<all_urls>` | `optional_host_permissions` | Optional on-demand host permission requested only when the user opts into background viewport screenshots for the Dedicated Background Window MCP workspace, because Chrome's `captureVisibleTab` API requires either `<all_urls>` or a per-tab `activeTab` click gesture. Never requested at install time. |

## Loopback MCP Bridge Safety

When you opt into connecting a local coding agent via [`@judexlabs/inquest-mcp`](https://github.com/judexlabs/inquest):

- **Loopback only:** The bridge binds strictly to `127.0.0.1` (`ws://127.0.0.1:<port>`) — never `0.0.0.0` or external network interfaces.
- **Auto-managed pairing & strict first-pair lock:** On first boot, `@judexlabs/inquest-mcp` automatically creates `~/.inquest/mcp-bridge.json` (`0600` permissions inside a `0700` `~/.inquest/` directory) and binds the first paired extension origin (`pairedExtensionOrigin`). Subsequent `pair` requests from other extensions or profiles are rejected with `PAIRING_LOCKED` (`4002`) until explicitly unpaired or reset via `--reset-pairing`. Never read, print, share, or commit pairing tokens into git repositories or client config files.
- **Origin allowlist:** Local development origins (`localhost`, `127.0.0.1`, and `[::1]`) are authorized automatically. Any other origin requires explicit opt-in via **"Allow Agent on this site"** in the Popup/Side Panel or in Options.
- **No tab focus stealing:** `inquest_open_tab` opens background tabs (`active: false`) inside a dedicated `Inquest` Tab Group without touching user-opened tabs or stealing focus. Viewport capture requires an active tab in your normal window, or an unfocused, unminimized Dedicated Background Window opted into via Options `#mcp`.

::: info Browser compatibility
Inquest targets **Google Chrome (Manifest V3)**, including the optional local loopback MCP Bridge.
:::

## Privacy Policy & Contact

- **Extension Privacy Policy:** [https://judexlabs.com/privacy/inquest](https://judexlabs.com/privacy/inquest)
- **General Portal:** [https://judexlabs.com](https://judexlabs.com)
- **Support Email:** [support@judexlabs.com](mailto:support@judexlabs.com)
- **Open-Source MCP Issues:** [github.com/judexlabs/inquest/issues](https://github.com/judexlabs/inquest/issues)
