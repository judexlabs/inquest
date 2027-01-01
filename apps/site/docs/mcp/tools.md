---
title: MCP Tools Reference
description: Complete schema reference for all 21 inquest_* MCP tools exposed by @judexlabs/inquest-mcp, including parameters, defaults, returns, and page impact.
---

`@judexlabs/inquest-mcp` registers **<UpstreamCount source="inquest-mcp" metric="mcpTools" />** `inquest_*` tools over stdio MCP. Every tool returns human-readable Markdown, structured JSON, or both (controlled by `format` where supported). On errors, tools return `isError: true` with `[McpErrorCode] <message>` and actionable remediation guidance.

::: info Browser compatibility
All <UpstreamCount source="inquest-mcp" metric="mcpTools" /> tools target **Google Chrome (Manifest V3)**. Browser-internal pages (`chrome://`, `chrome-extension://`, `about:`) cannot be inspected and return `RESTRICTED_PAGE`.
:::

## Overview Matrix

| Tool | Timeout | Page Impact |
| --- | --- | --- |
| [`inquest_list_tabs`](#inquest_list_tabs) | `15s` | Read-only |
| [`inquest_open_tab`](#inquest_open_tab) | `30s` | Opens background tab in `Inquest` Tab Group (`active: false`) |
| [`inquest_close_tab`](#inquest_close_tab) | `15s` | Closes Inquest-managed tab(s) only |
| [`inquest_get_page_state`](#inquest_get_page_state) | `15s` | Read-only |
| [`inquest_run`](#inquest_run) | `30s` | Draws overlay when `showOverlay: true` |
| [`inquest_get_dossier`](#inquest_get_dossier) | `15s` | Read-only |
| [`inquest_probe_element`](#inquest_probe_element) | `30s` | Highlights target when `highlight: true` |
| [`inquest_capture_viewport`](#inquest_capture_viewport) | `30s` | Read-only (hides overlays by default) |
| [`inquest_focus_target`](#inquest_focus_target) | `15s` | Scrolls to and highlights one target |
| [`inquest_clear_overlay`](#inquest_clear_overlay) | `15s` | Clears overlays, highlights, Probe, and theme preview |
| [`inquest_preview_theme`](#inquest_preview_theme) | `30s` | Injects reversible preview stylesheet |
| [`inquest_restore_theme`](#inquest_restore_theme) | `15s` | Removes active preview stylesheet and attributes |
| [`inquest_get_design_spec`](#inquest_get_design_spec) | `15s` | Read-only |
| [`inquest_set_design_spec`](#inquest_set_design_spec) | `15s` | Updates origin-bound `DesignSpec` contract |
| [`inquest_get_review_notes`](#inquest_get_review_notes) | `15s` | Read-only |
| [`inquest_resolve_review_notes`](#inquest_resolve_review_notes) | `15s` | Updates Review Note status on route |
| [`inquest_run_seo`](#inquest_run_seo) | `30s` | Optional same-origin anonymous probes; read-only DOM |
| [`inquest_get_seo_report`](#inquest_get_seo_report) | `15s` | Read-only (cached report, zero network probes) |
| [`inquest_get_gsc_insights`](#inquest_get_gsc_insights) | `30s` | Read-only (direct Google API fetch; no SEO cache mutation) |
| [`inquest_run_geo`](#inquest_run_geo) | `30s` | Optional same-origin anonymous probes; read-only DOM |
| [`inquest_get_geo_report`](#inquest_get_geo_report) | `15s` | Read-only (cached report, zero network probes) |

## Shared Parameters

- **`tabId`** (`number`, optional): Positive integer identifying a target tab from `inquest_list_tabs`. Omit to target the active authorized tab first, then the most recently used authorized tab inside the `Inquest` Tab Group, then the single global authorized tab fallback.
- **`format`** (`'json' | 'markdown' | 'both'`, default `'both'`): Controls whether the tool returns Markdown text, raw JSON text (with `structuredContent`), or both.

---

## `inquest_list_tabs`

List authorized inspectable browser tabs (`localhost`, `127.0.0.1`, `[::1]`, and explicitly allowlisted origins).

- **Parameters:** None (`{}`).
- **Return shape:** Array of `McpTabSummary` entries (`tabId`, `windowId`, `url`, `title`, `active`, `origin`, `source: 'localhost' | 'allowlist'`, optional `groupId`, optional `inquestManaged`), wrapped in `structuredContent: { tabs }`.
- **Page impact:** Read-only.
- **Usage guidance:** Call first when connecting to a session, after pairing, or whenever `TAB_NOT_FOUND` or `AMBIGUOUS_TARGET_TAB` occurs.

---

## `inquest_open_tab`

Open or reuse an authorized inspectable tab in the background inside the dedicated `Inquest` Tab Group (or optional dedicated unfocused window when configured in Options `#mcp`) without stealing focus.

- **Parameters:**
  - `url` (`string`, required) — Exact `http://` or `https://` URL on `localhost` or an allowlisted origin (credentials and restricted schemes are rejected).
  - `reuseExisting` (`boolean`, default `true`) — Reuse an existing managed tab with the same normalized URL inside the active workspace mode.
  - `reload` (`boolean`, default `false`) — Reload a reused managed tab in the background.
  - `waitUntilLoaded` (`boolean`, default `true`) — Wait up to `12s` for `status: 'complete'` and re-verify the final URL origin.
- **Return shape:** `{ tab: McpTabSummary, reused: boolean, reloaded: boolean, loaded: boolean, workspaceMode: 'current-window-group' | 'dedicated-window' }`.
- **Page impact:** Opens or reuses a background tab (`active: false`). Never moves user-opened tabs into the group.
- **Usage guidance:** Use when you need a clean inspection target without disrupting the user's current tab.

---

## `inquest_close_tab`

Close a single Inquest-managed tab by `tabId` or all tabs currently managed inside the `Inquest` Tab Group.

- **Parameters:**
  - `tabId` (`number`, optional) — Close a specific Inquest-managed tab.
  - `allManaged` (`boolean`, optional) — Pass `true` to close every tab still owned by the `Inquest` Tab Group.
  - **Constraint:** Provide **exactly one** of `tabId` or `allManaged: true`.
- **Return shape:** `{ closedTabIds: number[], remainingManagedCount: number }`.
- **Page impact:** Closes managed tab(s) only. Refuses to close user-opened tabs (or tabs dragged out of the `Inquest` group).
- **Usage guidance:** Call at the end of a session to tidy up tabs opened via `inquest_open_tab`.

---

## `inquest_get_page_state`

Read cached Inquest state for a tab without re-running rules.

- **Parameters:**
  - `tabId` (`number`, optional)
  - `includeAiCritique` (`boolean`, default `true`) — Include any Stage 3 AI critique already generated in the extension.
  - `format` (`'json' | 'markdown' | 'both'`, default `'both'`)
- **Return shape:** `{ state: PageJudgeState, resolvedTab: McpResolvedTab }`, covering `overlayActive`, Probe pinned status, cached `verdict` summary (`vetoCount`, `warnCount`, `total`), dossier readiness, design spec summary, review notes summary, `seoSummary`, `geoSummary`, active theme preview state, AI critique status, and optional `aiCritique`.
- **Page impact:** Read-only.
- **Usage guidance:** Fast check to see if the user already has a pinned Probe, bound `DesignSpec`, open Review Notes, an active theme preview, or a recent verdict before running a fresh audit.

---

## `inquest_run`

Run deterministic visual, layout, contrast, design-drift, and slop checks on a tab and return the `Verdict` (with optional baseline diff and source hints) plus optional `PageDossier`.

- **Parameters:**
  - `tabId` (`number`, optional)
  - `ruleGroups` (`Array<'hard-defects' | 'visual-order' | 'interaction-craft' | 'design-drift' | 'slop'>`, optional) — Restrict execution to one or more rule groups; omit to run all <UpstreamCount source="inquest-mcp" metric="rules" /> rules.
  - `includeDossier` (`boolean`, default `true`) — Include the extracted `PageDossier` alongside findings.
  - `includeDiff` (`boolean`, optional) — Include baseline `VerdictDiff` compared against the prior run.
  - `includeSourceHints` (`boolean`, optional) — Include detected component/framework source hints where available.
  - `resetBaseline` (`boolean`, optional) — Reset the saved baseline verdict for this route before comparing.
  - `showOverlay` (`boolean`, default `true`) — Render finding overlays directly on the page.
  - `format` (`'json' | 'markdown' | 'both'`, default `'both'`)
- **Return shape:** `{ verdict: Verdict, dossier?: PageDossier | null, resolvedTab: McpResolvedTab }`.
- **Page impact:** Renders on-page finding overlays when `showOverlay: true`. Silent when `showOverlay: false`.
- **Usage guidance:** Pass `showOverlay: false` when re-verifying after code edits so you do not flash red boxes or interrupt an active Probe session.

---

## `inquest_get_dossier`

Retrieve or extract the structured `PageDossier` (palette roles, `:root` CSS custom properties, typography, layout regions, and interaction patterns) without executing audit rules.

- **Parameters:**
  - `tabId` (`number`, optional)
  - `format` (`'json' | 'markdown' | 'both'`, default `'both'`)
- **Return shape:** `{ routeKey: string, url: string, dossier: PageDossier, findings: unknown[], resolvedTab: McpResolvedTab }`.
- **Page impact:** Read-only.
- **Usage guidance:** Call before `inquest_preview_theme` to inspect existing `:root` tokens and light/dark mode, or to discover valid selectors when investigating `ELEMENT_NOT_FOUND`.

---

## `inquest_probe_element`

Inspect the live pinned Probe element (when `selector` is omitted) or an explicit CSS selector, with optional pairwise distance measurement, component source hints, and highlight.

- **Parameters:**
  - `tabId` (`number`, optional)
  - `selector` (`string`, min length 1, optional) — Omit to read the user's live pinned Probe node.
  - `compareToSelector` (`string`, min length 1, optional) — Measure pairwise spacing/alignment against a second element.
  - `detail` (`'summary' | 'full'`, default `'full'`)
  - `highlight` (`boolean`, default `false`) — Draw a highlight on the matched element.
  - `includeSourceHints` (`boolean`, optional) — Include detected component/framework source hints for the inspected node.
  - `format` (`'json' | 'markdown' | 'both'`, default `'both'`)
- **Return shape:** `ElementProbeRpcResult & { resolvedTab: McpResolvedTab }` containing `probe` (box model, computed styles, same-origin CSSOM rules, framework hints), optional `distance` (`relation`, `fromSelector`, `toSelector`, `guides`), and `highlighted`.
- **Page impact:** Read-only when `highlight: false`; highlights element when `highlight: true`.
- **Usage guidance:** Whenever the user mentions a selected or pinned element, omit `selector` first. Fall back to an explicit `selector` only after `NO_PINNED_PROBE`.

---

## `inquest_capture_viewport`

Capture the visible viewport of an active authorized tab as a JPEG image.

- **Parameters:**
  - `tabId` (`number`, optional)
  - `includeOverlays` (`boolean`, default `false`) — Hides Inquest overlays before capturing unless set to `true`.
- **Return shape:** MCP image block (`mimeType: 'image/jpeg'`, base64 data) plus text metadata and `structuredContent: { mimeType, viewport, includeOverlays, resolvedTab }`.
- **Page impact:** Read-only (temporarily hides overlays when `includeOverlays: false`).
- **Usage guidance:** Use only when visual judgment requires pixels. The target tab must already be active in its Chrome window, unless it is an Inquest-managed tab inside an unfocused, unminimized Dedicated Background Window enabled in Options `#mcp` (requires granting the optional `<all_urls>` background capture permission in Options `#mcp`). If it returns `TAB_NOT_ACTIVE`, ask the user to focus that tab or enable Dedicated Background Window mode rather than trying to steal focus.

---

## `inquest_focus_target`

Scroll to and highlight a single finding or CSS selector on the target tab.

- **Parameters:**
  - `tabId` (`number`, optional)
  - `findingId` (`string`, min length 1, optional)
  - `selector` (`string`, min length 1, optional)
  - **Constraint:** Provide **exactly one** of `findingId` or `selector` (enforced by schema validation).
- **Return shape:** `{ focused: boolean, resolvedTab: McpResolvedTab }`.
- **Page impact:** Scrolls the page and highlights the target element.
- **Usage guidance:** Use to visually guide the user directly to a specific defect or component inside Chrome.

---

## `inquest_clear_overlay`

Clear audit overlays, selector highlights, active Probe sessions, and any temporary theme preview on a tab. Preserves Review Notes unless `clearNotes: true`.

- **Parameters:**
  - `tabId` (`number`, optional)
  - `clearNotes` (`boolean`, optional) — When `true`, also removes pinned Review Notes on the route.
- **Return shape:** `{ cleared: boolean, resolvedTab: McpResolvedTab }`.
- **Page impact:** Removes injected Inquest UI and preview styles from the page (and Review Notes only if `clearNotes: true`).
- **Usage guidance:** Call at the end of exploratory verification unless the user explicitly asks to leave overlays or previews visible.

---

## `inquest_preview_theme`

Preview a built-in preset, apply a partial WCAG-guarded theme patch, or toggle `comparingOriginal` on a tab and return generated `:root` CSS.

- **Parameters:**
  - `tabId` (`number`, optional)
  - `presetId` (`string`, min length 1, optional) — One of `local-fix`, `warm-editorial`, `precision-slate`, `deep-obsidian`, or `high-contrast`.
  - `patch` (`object`, optional) — Custom partial patch:
    - `id` (`string`, min length 1, optional)
    - `name` (`string`, min length 1, required)
    - `targetMode` (`'light' | 'dark'`, required)
    - `rationale` (`string`, required)
    - `roles` (`object`, required — may be `{}` or a subset of `canvas`, `surface`, `surfaceSubtle`, `textPrimary`, `textMuted`, `border`, `accent`, `accentText`; any supplied role string must be non-empty, min length 1)
    - `tokenOverrides` (`Record<string, string>`, optional)
  - `comparingOriginal` (`boolean`, optional) — Toggle live before/after comparison without discarding the active patch.
- **Return shape:** `ThemePreviewRpcResult & { resolvedTab: McpResolvedTab }` (`state`, `css`), plus top-level `structuredContent` convenience fields `wcagAdjusted` (`boolean`) and `wcagNotes` (`string[]`).
- **Page impact:** Injects a reversible temporary preview stylesheet.
- **Usage guidance:** Always inspect `wcagAdjusted` and `wcagNotes` before proposing token edits, and call `inquest_restore_theme` when finished.

---

## `inquest_restore_theme`

Remove the active Inquest theme preview stylesheet and attributes from the target tab.

- **Parameters:**
  - `tabId` (`number`, optional)
- **Return shape:** `{ state: ThemePreviewState, resolvedTab: McpResolvedTab }`.
- **Page impact:** Restores the tab's original theme without disturbing unrelated overlays.
- **Usage guidance:** Prefer `inquest_restore_theme` when exiting a theme preview while keeping an audit overlay or Probe active; use `inquest_clear_overlay` to wipe everything.

---

## `inquest_get_design_spec`

Retrieve the bound `DesignSpec` contract for the target tab origin, or report automatic `:root` baseline mode when no spec is bound.

- **Parameters:**
  - `tabId` (`number`, optional)
  - `format` (`'json' | 'markdown' | 'both'`, default `'both'`)
- **Return shape:** `DesignSpecRpcResult & { resolvedTab: McpResolvedTab }`.
- **Page impact:** Read-only.
- **Usage guidance:** Inspect the active design contract before resolving `design-drift/*` findings.

---

## `inquest_set_design_spec`

Bind, parse from `DESIGN.md` / CSS tokens, lock from the current page, or clear the `DesignSpec` contract for the target tab origin.

- **Parameters:**
  - `tabId` (`number`, optional)
  - `spec` (`DesignSpec`, optional) — Structured contract object.
  - `rawText` (`string`, optional) — Raw `DESIGN.md` or CSS token text to parse.
  - `lockCurrentPage` (`boolean`, optional) — Lock tokens extracted from the current live page as the origin baseline.
  - `clear` (`boolean`, optional) — Remove any bound spec and return to automatic `:root` baseline mode.
  - `format` (`'json' | 'markdown' | 'both'`, default `'both'`)
  - **Constraint:** Provide **exactly one** mode (`spec`, `rawText`, `lockCurrentPage`, or `clear`).
- **Return shape:** `DesignSpecRpcResult & { resolvedTab: McpResolvedTab }`.
- **Page impact:** Persists or clears the origin-bound `DesignSpec` inside local extension storage.

---

## `inquest_get_review_notes`

List pinned Review Notes left on the target tab route, filtered by status.

- **Parameters:**
  - `tabId` (`number`, optional)
  - `status` (`'open' | 'resolved' | 'all'`, optional) — Defaults to open/relevant route notes.
  - `format` (`'json' | 'markdown' | 'both'`, default `'both'`)
- **Return shape:** `ReviewNotesRpcResult & { resolvedTab: McpResolvedTab }`.
- **Page impact:** Read-only.

---

## `inquest_resolve_review_notes`

Mark one or more pinned Review Notes on the target tab route as resolved or reopened, with an optional resolution note.

- **Parameters:**
  - `tabId` (`number`, optional)
  - `noteIds` (`string[]`, required) — Target note IDs to update.
  - `status` (`'open' | 'resolved'`, required) — New status for the matched notes.
  - `resolutionNote` (`string`, optional) — Short explanation recorded alongside the status update.
- **Return shape:** `ReviewNotesRpcResult & { resolvedTab: McpResolvedTab }`.
- **Page impact:** Updates route-scoped Review Note status in local extension storage.

---

## `inquest_run_seo`

Run the deterministic <UpstreamCount source="inquest-mcp" metric="seoChecks" />-check [SEO Audit](/docs/workflows/seo) (crawlability, metadata, structured data, rendering parity) on a tab with optional same-origin anonymous network probes, environment mode, baseline diff, source hints, and optional Google Search Console enrichment.

- **Parameters:**
  - `tabId` (`number`, optional)
  - `environmentMode` (`'auto' | 'dev' | 'prod'`, default `'auto'`) — Control development vs. production crawlability expectations.
  - `pageType` (`'auto' | 'article' | 'landing' | 'product'`, default `'auto'`) — Choose the page-type audit profile (`auto` infers it from the active page's metadata and structure).
  - `includeNetworkProbes` (`boolean`, default `true`) — When enabled, performs anonymous same-origin fetches (`credentials: 'omit'`, `cache: 'no-store'`) for raw HTML, `/robots.txt`, and sitemap.
  - `includeGsc` (`boolean`, optional) — When omitted, follows `includeNetworkProbes` and enriches the report only if Google Search Console is already connected in Inquest.
  - `gscWindowDays` (`7 | 28 | 90`, optional) — Override the Search Analytics lookback window.
  - `gscBaselineDate` (`string | null`, optional, `YYYY-MM-DD`) — Override the route's saved optimization baseline date for symmetric before/after comparison.
  - `refreshGsc` (`boolean`, optional) — Bypass cached Search Console responses when refreshing metrics.
  - `includeSourceHints` (`boolean`, optional) — Include detected component/framework hints where available.
  - `resetBaseline` (`boolean`, default `false`) — Reset the saved SEO baseline for the resolved environment slot before computing diff.
  - `format` (`'json' | 'markdown' | 'both'`, default `'both'`)
- **Return shape:** Structured SEO report (score, prioritized checks, optional baseline diff, and `sourceHint` entries) plus `resolvedTab: McpResolvedTab`.
- **Page impact:** Read-only DOM inspection; optional anonymous requests strictly to the active tab's own origin, and, when GSC is connected and `includeGsc` is active, direct read-only requests to `googleapis.com` / `searchconsole.googleapis.com`.

---

## `inquest_get_seo_report`

Retrieve the cached SEO audit report (and optional AI optimization advice) for a tab without re-running network probes.

- **Parameters:**
  - `tabId` (`number`, optional)
  - `includeAiAdvice` (`boolean`, default `true`) — Include cached BYOK text-only SEO suggestions if present.
  - `format` (`'json' | 'markdown' | 'both'`, default `'both'`)
- **Return shape:** Cached SEO report and optional text-only advice plus `resolvedTab: McpResolvedTab`.
- **Page impact:** Read-only (zero network probes).

---

## `inquest_get_gsc_insights`

Read-only Google Search Console insights for a tab (clicks, impressions, CTR, position, top queries, URL Inspection, sitemaps, opportunities, and SEO cross-diagnostics). Requires Inquest Pro and a connected GSC account; unmapped `localhost` tabs never enumerate properties.

- **Parameters:**
  - `tabId` (`number`, optional)
  - `windowDays` (`7 | 28 | 90`, default `28`) — Search Analytics comparison window length.
  - `baselineDate` (`string | null`, optional, `YYYY-MM-DD`) — Optional optimization date for symmetric before/after comparison; omitted reuses the route's saved baseline.
  - `includeInspection` (`boolean`, default `true`) — Fetch URL Inspection verdict, canonical comparison, crawl state, and rich results when available.
  - `includeSitemaps` (`boolean`, default `true`) — Fetch submitted sitemap status and error counts.
  - `forceRefresh` (`boolean`, default `false`) — Bypass the session cache (keep `false` during rapid edits to preserve API quota).
  - `format` (`'json' | 'markdown' | 'both'`, default `'both'`)
- **Return shape:** `{ status, externalMetrics, remediationHint?, localOrigin?, resolvedTab }`, where `status` is one of `'ok'`, `'not_configured'`, `'disconnected'`, `'reconnect_required'`, `'local_origin_unmapped'`, or `'no_matching_property'`. Never includes the user's full Search Console property list.
- **Page impact:** Read-only (direct browser requests to `googleapis.com` / `searchconsole.googleapis.com`; does not mutate cached SEO reports).

---

## `inquest_run_geo`

Run the deterministic <UpstreamCount source="inquest-mcp" metric="geoChecks" />-check [GEO Audit](/docs/workflows/geo) (AI crawler access, content-usage signals, `llms.txt` & Markdown discovery, citability, extractability, schema) on a tab with optional same-origin anonymous network probes, environment mode, baseline diff, and source hints.

- **Parameters:**
  - `tabId` (`number`, optional)
  - `environmentMode` (`'auto' | 'dev' | 'prod'`, default `'auto'`) — Control development vs. production discovery and crawler expectations.
  - `pageType` (`'auto' | 'article' | 'landing' | 'product'`, default `'auto'`) — Choose the page-type audit profile (`auto` infers it from the active page's metadata and structure).
  - `includeNetworkProbes` (`boolean`, default `true`) — When enabled, performs anonymous same-origin fetches (`credentials: 'omit'`, `cache: 'no-store'`) for raw HTML, `/robots.txt`, `/llms.txt`, `/llms-full.txt`, and optional Markdown negotiation (`Accept: text/markdown` or same-origin alternate link).
  - `includeSourceHints` (`boolean`, optional) — Include detected component/framework hints where available.
  - `resetBaseline` (`boolean`, default `false`) — Reset the saved GEO baseline for the resolved environment slot before computing diff.
  - `format` (`'json' | 'markdown' | 'both'`, default `'both'`)
- **Return shape:** Structured GEO report (score, AI crawler matrix, prioritized checks, optional baseline diff, and `sourceHint` entries) plus `resolvedTab: McpResolvedTab`.
- **Page impact:** Read-only DOM inspection; optional anonymous requests strictly to the active tab's own origin.

---

## `inquest_get_geo_report`

Retrieve the cached GEO audit report (and optional AI optimization advice) for a tab without re-running network probes.

- **Parameters:**
  - `tabId` (`number`, optional)
  - `includeAiAdvice` (`boolean`, default `true`) — Include cached BYOK text-only GEO suggestions if present.
  - `format` (`'json' | 'markdown' | 'both'`, default `'both'`)
- **Return shape:** Cached GEO report and optional text-only advice plus `resolvedTab: McpResolvedTab`.
- **Page impact:** Read-only (zero network probes).
