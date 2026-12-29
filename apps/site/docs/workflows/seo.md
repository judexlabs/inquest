---
title: SEO Audit
description: Reference for Inquest's 4 dimensions and 15 deterministic SEO checks, pageType modes, anonymous same-origin network probes, environment baselines, and MCP tools.
---

The **SEO Audit** evaluates how reliably traditional search engines can crawl, index, render, and understand your live page. Inquest runs <UpstreamCount source="inquest-mcp" metric="seoChecks" /> deterministic checks grouped across **4 dimensions**.

::: info Anonymous same-origin probes
Network-backed SEO checks fetch the active page's raw HTML, `/robots.txt`, and sitemap directly from the **active page's own origin** with `credentials: 'omit'` and `cache: 'no-store'`. Zero data is reported to Judex Labs servers.
:::

## Four Dimensions & 15 Deterministic Checks

Each check indicates whether it requires a same-origin anonymous network probe (`requiresNetwork`) and links to published specifications.

### 1. Crawlability (`crawlability`)

| Check ID | Network Probe | Standards |
| --- | --- | --- |
| `seo/http-status-and-headers` | Yes | IETF RFC 9110 — [HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110.html); IETF RFC 8288 — [Web Linking](https://www.rfc-editor.org/rfc/rfc8288.html); Google Search Central — [HTTP status codes and network errors](https://developers.google.com/search/docs/crawling-indexing/http-network-errors) |
| `seo/https-and-render-resources` | No | Google Search Central — [Secure your site with HTTPS](https://developers.google.com/search/docs/crawling-indexing/https); Google Search Central — [Understand the JavaScript SEO basics](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics) |
| `seo/indexability` | No | Google Search Central — [Robots meta tag and X-Robots-Tag specifications](https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag) |
| `seo/search-crawler-policy` | Yes | IETF RFC 9309 — [Robots Exclusion Protocol](https://www.rfc-editor.org/rfc/rfc9309.html); Google Search Central — [Introduction to robots.txt](https://developers.google.com/search/docs/crawling-indexing/robots/intro) |
| `seo/ssr-content-parity` | Yes | Google Search Central — [Understand the JavaScript SEO basics](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics) |
| `seo/raw-html-meta-exposure` | Yes | Google Search Central — [JavaScript SEO basics](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics); W3C — [HTML Standard — Document metadata](https://html.spec.whatwg.org/multipage/semantics.html) |
| `seo/canonical-consistency` | No | Google Search Central — [Consolidate duplicate URLs](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls); MDN — [`<link>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/link) |
| `seo/hreflang-and-sitemap` | Yes | Google Search Central — [Localized versions of your pages](https://developers.google.com/search/docs/specialty/international/localized-versions); Google Search Central — [Learn about sitemaps](https://developers.google.com/search/docs/crawling-indexing/sitemaps/overview) |

### 2. Metadata (`metadata`)

| Check ID | Network Probe | Standards |
| --- | --- | --- |
| `seo/title` | No | Google Search Central — [Influencing your title links in search results](https://developers.google.com/search/docs/appearance/title-link); WCAG 2.1 SC 2.4.2 — [Page Titled](https://www.w3.org/WAI/WCAG21/Understanding/page-titled.html); MDN — [`<title>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/title) |
| `seo/description` | No | Google Search Central — [Control your snippets in search results](https://developers.google.com/search/docs/appearance/snippet); MDN — [Standard metadata names](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/meta/name) |
| `seo/document-basics` | No | WCAG 2.1 SC 3.1.1 — [Language of Page](https://www.w3.org/WAI/WCAG21/Understanding/language-of-page.html); IETF RFC 5646 — [BCP 47](https://www.rfc-editor.org/rfc/rfc5646.html); MDN — [Viewport meta tag](https://developer.mozilla.org/en-US/docs/Web/HTML/Viewport_meta_tag) |
| `seo/social-cards` | No | Open Graph — [The Open Graph protocol](https://ogp.me/) |

### 3. Structured Data (`structured-data`)

| Check ID | Network Probe | Standards |
| --- | --- | --- |
| `seo/json-ld-validity` | No | Schema.org — [Getting started with schema.org using Microdata and JSON-LD](https://schema.org/docs/gs.html); Google Search Central — [Introduction to structured data markup](https://developers.google.com/search/docs/appearance/structured-data/intro-structured-data) |

### 4. Content (`content`)

| Check ID | Network Probe | Standards |
| --- | --- | --- |
| `seo/heading-hierarchy` | No | WCAG 2.1 SC 1.3.1 — [Info and Relationships](https://www.w3.org/WAI/WCAG21/Understanding/info-and-relationships.html); WCAG 2.1 SC 2.4.6 — [Headings and Labels](https://www.w3.org/WAI/WCAG21/Understanding/headings-and-labels.html); MDN — [Heading elements](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/Heading_Elements) |
| `seo/media-and-links` | No | WCAG 2.1 SC 1.1.1 — [Non-text Content](https://www.w3.org/WAI/WCAG21/Understanding/non-text-content.html); WCAG 2.1 SC 2.4.4 — [Link Purpose (In Context)](https://www.w3.org/WAI/WCAG21/Understanding/link-purpose-in-context.html); MDN — [`<img>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/img) |

## Environment Modes, Page Types & Baselines

Select `environmentMode` when running audits so local development servers do not produce false-positive deployment failures:

| Mode | Behavior |
| --- | --- |
| `auto` | Infers `dev` for loopback origins (`localhost`, `127.0.0.1`, `[::1]`) and `prod` for remote hosts. |
| `dev` | Treats local-development expectations carefully while still verifying HTML structure, metadata, and JSON-LD. |
| `prod` | Evaluates full production crawlability, canonical consistency, sitemap, and `/robots.txt` requirements. |

Select `pageType` to align checks with the page's role:

| `pageType` | Scope |
| --- | --- |
| `auto` | Automatically classifies the active page using its public metadata and structure (default). |
| `article` | Articles, blog posts, news, documentation, guides, and tutorials. |
| `landing` | Homepages and marketing landing pages. |
| `product` | Product, pricing, and application pages. |

Baselines are isolated per resolved environment (`dev` vs `prod`), so running a pre-launch `environmentMode: 'prod'` check will not overwrite your local `dev` baseline. Set `includeNetworkProbes: false` when you only want offline DOM evaluation without issuing same-origin fetches; skipped probe checks are excluded from diff comparisons.

## Google Search Console Integration

With Inquest Pro, you can optionally connect **Google Search Console** using read-only OAuth scope (`webmasters.readonly`, `openid`, `email`) to pair real search and indexing data with the 15 deterministic local checks:

- **Direct browser-to-Google privacy boundary:** `https://id.judexlabs.com` acts solely as an OAuth token broker storing the encrypted refresh token and associated Google email to issue short-lived access tokens. All Search Analytics, URL Inspection, and Sitemaps requests flow directly between your browser and `googleapis.com` / `searchconsole.googleapis.com` — zero sites, URLs, queries, or traffic metrics reach Judex Labs servers.
- **Period & before/after optimization comparisons:** Switch between `7d`, `28d`, and `90d` windows, or mark an optimization `baselineDate` (`YYYY-MM-DD`) on a route. Because Search Console has a short finalization delay, before/after comparisons use symmetric day windows and report `baselineStatus: 'too-recent'` until enough finalized days have elapsed.
- **Query opportunities & cross-diagnostics:** Surface high-impressions/low-CTR queries, striking-distance queries, ranking drops, canonical mismatches, crawl/fetch issues, rich-result errors, and sitemap errors alongside the owning local checks — without modifying the deterministic 0–100 local SEO score.
- **`localhost` to production mapping:** When inspecting a local dev server, map that local origin to one verified URL-prefix property or Domain Property (`sc-domain:`) with an explicit production origin. Over MCP, unmapped `localhost` tabs never enumerate your account's full property list.
- **One-click revocation:** Disconnect anytime in **Options** or at `https://id.judexlabs.com/account` to revoke the refresh token (best-effort) and delete the encrypted token record.

## Optional BYOK AI SEO Suggestions

If you configure an OpenAI-compatible endpoint in Options, you can trigger **text-only** SEO suggestions on demand. Unlike visual [AI Critique](/docs/workflows/ai-critique), SEO suggestions transmit only structured SEO findings and snippet context (`websiteContent`) — **no screenshot** is sent. When Google Search Console is connected, compact text-only Search Console metrics, queries, and index summaries are included **only when you explicitly enable the opt-in toggle** (disabled by default).

## Running via Local MCP

Coding agents connected over the loopback MCP Bridge can invoke:

- [`inquest_run_seo`](/docs/mcp/tools#inquest_run_seo) — Run deterministic SEO checks with optional `includeNetworkProbes`, `includeGsc`, `gscWindowDays`, `gscBaselineDate`, `refreshGsc`, `environmentMode`, `pageType`, `resetBaseline`, and `includeSourceHints`.
- [`inquest_get_seo_report`](/docs/mcp/tools#inquest_get_seo_report) — Read the cached SEO report (and optional `includeAiAdvice`) without re-running network probes.
- [`inquest_get_gsc_insights`](/docs/mcp/tools#inquest_get_gsc_insights) — Read-only Google Search Console insights (`windowDays`, `baselineDate`, `includeInspection`, `includeSitemaps`, `forceRefresh`) without mutating cached SEO reports or enumerating properties on unmapped `localhost` tabs.

## Related Guides

- [GEO Audit](/docs/workflows/geo) — Evaluate AI crawler access, `Content-Usage` signals, `llms.txt` & Markdown discovery, citability, and extractability.
- [Security & Permissions](/docs/security-and-permissions) — Review all 8 data disclosures, Google Limited Use terms, and browser permissions.
- [MCP Tools Reference](/docs/mcp/tools) — Full parameter reference for `inquest_run_seo`, `inquest_get_seo_report`, and `inquest_get_gsc_insights`.
- [Audit](/docs/workflows/audit) — Run the core visual, layout, design-drift, and slop rules.
