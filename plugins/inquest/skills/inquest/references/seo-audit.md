# SEO Audit Loop

Use this workflow to audit search-engine crawlability, metadata, structured data, and rendering parity on a live Chrome tab, fix prioritized issues with source hints, verify diffs, and run pre-launch production simulations.

## 1. Run the Deterministic Audit

- Call `inquest_run_seo` on the target tab:
  - `environmentMode`: `'auto'` (default), `'dev'`, or `'prod'`. Under `'auto'`, `localhost` / loopback origins resolve to `'dev'` so production-only gaps (missing `sitemap.xml`, `robots.txt`, or production canonical origins) do not flood local iteration with false failures.
  - `pageType`: `'auto'` (default), `'article'`, `'landing'`, or `'product'`.
  - `includeNetworkProbes`: defaults to `true`. Set `false` to skip same-origin anonymous fetches (raw HTML SSR check, `/robots.txt`, sitemap).
  - `includeGsc`: optional; when omitted, follows `includeNetworkProbes` and enriches the report only if Google Search Console is already connected in Inquest.
  - `gscWindowDays`: optional (`7`, `28`, or `90`).
  - `gscBaselineDate`: optional `YYYY-MM-DD` (or `null`) optimization baseline date; omitted reuses any baseline saved for the route.
  - `refreshGsc`: optional boolean (`false` by default) to bypass the session cache when needed.
  - `resetBaseline`: defaults to `false`. Set `true` to discard the current environment slot's baseline and start fresh.
  - `includeSourceHints`: optional; omitted defaults to attaching component/file hints on local dev origins.
  - `format`: `'both'` (default), `'markdown'`, or `'json'`.
- For fast cached reads without re-running probes, call `inquest_get_seo_report({ includeAiAdvice: true, format: 'both' })` (or check the compact SEO summary in `inquest_get_page_state`).
- For standalone read-only Google Search Console insights (without mutating cached SEO reports), call `inquest_get_gsc_insights({ windowDays: 28, includeInspection: true, includeSitemaps: true, forceRefresh: false, format: 'both' })`.

## 2. Triage by Priority & Source Hints

Review the SEO score (0–100, plus any applied score caps) across crawlability, metadata, structured data, and rendering parity.

1. Fix **`P0`** failures first (indexability blockers, empty SSR shell, broken/missing core metadata, blocked search crawlers), then **`P1`** and **`P2`** improvements.
2. Inspect `sourceHint` entries attached to DOM-linked checks (heading hierarchy, canonical/meta tags, JSON-LD blocks, media/links) to jump directly to the owning component or template.
3. Review the SSR vs Rendered DOM parity section, sitemap and `robots.txt` probe findings (including SPA HTML 200 fallback warnings), and any optional AI advice returned from the extension if already generated.

## 3. Re-Run & Verify Diff

1. After editing source code and waiting for HMR or rebuild, call `inquest_run_seo` again with the same `environmentMode`.
2. Check the `Diff` section for score delta, fixed/persisted/regressed checks, and whether network-probe scope changed.
3. Keep `includeNetworkProbes: true` when verifying crawlability, SSR, or discovery fixes; skipped checks are excluded from diff comparisons so disabling probes never marks an issue as fixed.

## 4. Google Search Console Before/After Loop

When Inquest Pro is active and the user has connected Google Search Console (read-only `webmasters.readonly`), `inquest_get_gsc_insights` and `inquest_run_seo` enrich local checks with real Google Search Console data fetched directly by the browser:

- **Before/after optimization verification:** Pass `baselineDate` (or `gscBaselineDate`) as `YYYY-MM-DD` when evaluating a shipped fix. Because Search Console Search Analytics has a short finalization delay, comparisons use symmetric day windows around the baseline date and report `baselineStatus: 'too-recent'` if not enough finalized days have elapsed yet.
- **`localhost` to production mapping:** Local dev tabs never enumerate the user's full list of Search Console properties. On `localhost`, `inquest_get_gsc_insights` returns `status: 'local_origin_unmapped'` until the user explicitly maps that local origin to one verified property (and production origin for Domain Properties) inside the Inquest extension.
- **Structured statuses:** Handle `not_configured`, `disconnected`, `reconnect_required`, `local_origin_unmapped`, and `no_matching_property` via the returned `remediationHint` instead of retrying blindly.
- **Preserve quota during HMR:** Leave `forceRefresh: false` / `refreshGsc: false` during rapid edits so cached Search Console responses are reused.
- **Local score stays pure:** Search Console metrics and cross-diagnostics never alter the deterministic 0–100 local SEO score.

## 5. Pre-Launch Production Simulation

Before shipping, run:

```json
{ "environmentMode": "prod", "includeNetworkProbes": true }
```

Baselines are isolated per resolved environment (`dev` vs `prod`), so a `'prod'` pre-launch check surfaces missing canonicals, `robots.txt`, sitemaps, and `noindex` blockers without overwriting your `'dev'` baseline.

## Compatibility Note

If a connected Inquest Chrome extension returns `Unknown MCP method: run_seo` (or reports that `seo` is unsupported), upgrade and reload the Inquest Chrome extension to match `@judexlabs/inquest-mcp`.
