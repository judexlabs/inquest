# GEO Audit Loop

Use this workflow to audit generative-engine visibility—AI crawler access, content-usage signals, `llms.txt` and Markdown discovery, citability, extractability, and schema—on a live Chrome tab, verify diffs, and run pre-launch production simulations.

## 1. Run the Deterministic Audit

- Call `inquest_run_geo` on the target tab:
  - `environmentMode`: `'auto'` (default), `'dev'`, or `'prod'`. Under `'auto'`, `localhost` / loopback origins resolve to `'dev'` so production-only gaps (missing `llms.txt`, Markdown discovery endpoints, or production crawler rules) do not flood local iteration with false failures.
  - `pageType`: `'auto'` (default), `'article'`, `'landing'`, or `'product'`.
  - `includeNetworkProbes`: defaults to `true`. Set `false` to skip same-origin anonymous fetches (raw HTML SSR check, `/robots.txt`, `/llms.txt`, `/llms-full.txt`, and optional Markdown negotiation (`Accept: text/markdown` or same-origin alternate link)).
  - `resetBaseline`: defaults to `false`. Set `true` to discard the current environment slot's baseline and start fresh.
  - `includeSourceHints`: optional; omitted defaults to attaching component/file hints on local dev origins.
  - `format`: `'both'` (default), `'markdown'`, or `'json'`.
- For fast cached reads without re-running probes, call `inquest_get_geo_report({ includeAiAdvice: true, format: 'both' })` (or check the compact GEO summary in `inquest_get_page_state`).

## 2. Triage by Priority & Source Hints

Review the GEO score (0–100, plus any applied score caps) across AI crawler access, content-usage signals, discovery files, citability, extractability, and structured data.

1. Fix **`P0`** failures first (empty SSR shell, blocked citation crawlers, broken discovery responses), then **`P1`** and **`P2`** improvements.
2. Inspect `sourceHint` entries attached to DOM-linked checks (structured data blocks, heading/answer structure, citable passages) to jump directly to the owning component or template.
3. Review the AI crawler access matrix (distinguishing search/citation bots from training bots), content-usage signals, `llms.txt` / Markdown discovery findings (including SPA HTML 200 fallback warnings), and any optional AI advice returned from the extension if already generated.

## 3. Re-Run & Verify Diff

1. After editing source code and waiting for HMR or rebuild, call `inquest_run_geo` again with the same `environmentMode`.
2. Check the `Diff` section for score delta, fixed/persisted/regressed checks, and whether network-probe scope changed.
3. Keep `includeNetworkProbes: true` when verifying AI crawler, SSR, `llms.txt`, or Markdown discovery fixes; skipped checks are excluded from diff comparisons so disabling probes never marks an issue as fixed.

## 4. Pre-Launch Production Simulation

Before shipping, run:

```json
{ "environmentMode": "prod", "includeNetworkProbes": true }
```

Baselines are isolated per resolved environment (`dev` vs `prod`), so a `'prod'` pre-launch check surfaces missing `llms.txt`, Markdown alternates, AI crawler rules, and SSR extractability gaps without overwriting your `'dev'` baseline.

## Compatibility Note

If a connected Inquest Chrome extension returns `Unknown MCP method: run_geo` (or reports that `geo` is unsupported), upgrade and reload the Inquest Chrome extension to match `@judexlabs/inquest-mcp`.
