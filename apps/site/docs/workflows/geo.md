---
title: GEO Audit
description: Reference for Inquest's 5 dimensions and 15 deterministic GEO checks covering AI crawler policy, Content-Usage signals, llms.txt and Markdown discovery, extractability, citability, and MCP tools.
---

The **GEO Audit** evaluates how reliably generative AI answer engines and retrieval agents can access, parse, extract, and cite your live page. Inquest runs <UpstreamCount source="inquest-mcp" metric="geoChecks" /> deterministic checks grouped across **5 dimensions**.

::: info Anonymous same-origin probes
Network-backed GEO checks fetch the active page's raw HTML, `/robots.txt`, `/llms.txt`, `/llms-full.txt`, and optional Markdown representations (`Accept: text/markdown` or same-origin `alternate` link) directly from the **active page's own origin** with `credentials: 'omit'` and `cache: 'no-store'`. Zero data is reported to Judex Labs servers.
:::

## Five Dimensions & 15 Deterministic Checks

Each check indicates whether it requires a same-origin anonymous network probe (`requiresNetwork`) and links to published specifications.

### 1. AI Access (`ai-access`)

| Check ID | Network Probe | Standards |
| --- | --- | --- |
| `geo/ai-crawler-policy` | Yes | IETF RFC 9309 — [Robots Exclusion Protocol](https://www.rfc-editor.org/rfc/rfc9309.html) |
| `geo/content-usage-signals` | Yes | `Content-Signal` — [Content Signals Policy](https://contentsignals.org/); IETF aipref `draft-ietf-aipref-vocab` — [A Vocabulary For Expressing AI Usage Preferences](https://datatracker.ietf.org/doc/draft-ietf-aipref-vocab/) |
| `geo/agent-discovery` | Yes | `llms.txt` — [The `/llms.txt` file proposal](https://llmstxt.org/); IETF RFC 9110 §12.5.1 — [HTTP Semantics — Accept Content Negotiation](https://www.rfc-editor.org/rfc/rfc9110.html#section-12.5.1) |
| `geo/raw-html-meta-exposure` | Yes | W3C — [HTML Standard — Document metadata](https://html.spec.whatwg.org/multipage/semantics.html) |

### 2. Crawlability (`crawlability`)

| Check ID | Network Probe | Standards |
| --- | --- | --- |
| `geo/http-status-and-headers` | Yes | IETF RFC 9110 — [HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110.html); IETF RFC 8288 — [Web Linking](https://www.rfc-editor.org/rfc/rfc8288.html) |
| `geo/https-and-render-resources` | No | IETF RFC 9309 — [Robots Exclusion Protocol](https://www.rfc-editor.org/rfc/rfc9309.html); IETF RFC 9110 — [HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110.html) |
| `geo/indexability` | No | Google Search Central — [Robots meta tag and X-Robots-Tag specifications](https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag) |
| `geo/ssr-content-parity` | Yes | Google Search Central — [Understand the JavaScript SEO basics](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics) |

### 3. Metadata (`metadata`)

| Check ID | Network Probe | Standards |
| --- | --- | --- |
| `geo/title` | No | WCAG 2.1 SC 2.4.2 — [Page Titled](https://www.w3.org/WAI/WCAG21/Understanding/page-titled.html); MDN — [`<title>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/title) |
| `geo/description` | No | MDN — [Standard metadata names](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/meta/name) |

### 4. Structured Data (`structured-data`)

| Check ID | Network Probe | Standards |
| --- | --- | --- |
| `geo/json-ld-validity` | No | Schema.org — [Getting started with schema.org using Microdata and JSON-LD](https://schema.org/docs/gs.html) |
| `geo/entity-and-authorship` | No | Google Search Central — [Creating helpful, reliable, people-first content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content); Schema.org — [Article](https://schema.org/Article) |

### 5. Content (`content`)

| Check ID | Network Probe | Standards |
| --- | --- | --- |
| `geo/heading-hierarchy` | No | WCAG 2.1 SC 1.3.1 — [Info and Relationships](https://www.w3.org/WAI/WCAG21/Understanding/info-and-relationships.html); WCAG 2.1 SC 2.4.6 — [Headings and Labels](https://www.w3.org/WAI/WCAG21/Understanding/headings-and-labels.html); MDN — [Heading elements](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/Heading_Elements) |
| `geo/extractability` | No | Google Search Central — [Creating helpful, reliable, people-first content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content); MDN — [`<main>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/main) |
| `geo/media-and-links` | No | WCAG 2.1 SC 1.1.1 — [Non-text Content](https://www.w3.org/WAI/WCAG21/Understanding/non-text-content.html); WCAG 2.1 SC 2.4.4 — [Link Purpose (In Context)](https://www.w3.org/WAI/WCAG21/Understanding/link-purpose-in-context.html); MDN — [`<img>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/img) |

## AI Signals, Agent Discovery & Environment Modes

- **`geo/ai-crawler-policy`** inspects `/robots.txt` rules across search/citation crawlers versus training crawlers.
- **`geo/content-usage-signals`** inspects Cloudflare `Content-Signal` directives in `/robots.txt`, HTTP `Content-Usage` (`aipref`) response headers, and legacy `noai` / `noimageai` directives.
- **`geo/agent-discovery`** validates `/llms.txt` and `/llms-full.txt`, probes Markdown content negotiation via `Accept: text/markdown` (noting `Vary: Accept` for caching safety), and checks same-origin `<link rel="alternate" type="text/markdown">` references.

Select `environmentMode` so local development servers do not produce false-positive deployment failures:

| Mode | Behavior |
| --- | --- |
| `auto` | Infers `dev` for loopback origins (`localhost`, `127.0.0.1`, `[::1]`) and `prod` for remote hosts. |
| `dev` | Treats local-development expectations carefully while still verifying HTML structure, extractability, and JSON-LD. |
| `prod` | Evaluates full production AI crawler access, `/llms.txt`, Markdown discovery, and SSR parity requirements. |

Select `pageType` (`auto`, `article`, `landing`, or `product`) to align checks with the page's role. Baselines are isolated per resolved environment (`dev` vs `prod`), so a pre-launch `environmentMode: 'prod'` simulation will not overwrite your `dev` baseline. Set `includeNetworkProbes: false` when you only want offline DOM evaluation; skipped probe checks are excluded from diff comparisons.

## Optional BYOK AI GEO Suggestions

If you configure an OpenAI-compatible endpoint in Options, you can trigger **text-only** GEO suggestions on demand. Unlike visual [AI Critique](/docs/workflows/ai-critique), GEO suggestions transmit only structured GEO findings and snippet context (`websiteContent`) — **no screenshot** is sent.

## Running via Local MCP

Coding agents connected over the loopback MCP Bridge can invoke:

- [`inquest_run_geo`](/docs/mcp/tools#inquest_run_geo) — Run deterministic GEO checks with optional `includeNetworkProbes`, `environmentMode`, `pageType`, `resetBaseline`, and `includeSourceHints`.
- [`inquest_get_geo_report`](/docs/mcp/tools#inquest_get_geo_report) — Read the cached GEO report (and optional `includeAiAdvice`) without re-running network probes.

## Related Guides

- [SEO Audit](/docs/workflows/seo) — Evaluate traditional search crawlability, canonicals, sitemaps, `hreflang`, and metadata.
- [Security & Permissions](/docs/security-and-permissions) — Review the SEO & GEO network probe and BYOK disclosure rows.
- [MCP Tools Reference](/docs/mcp/tools) — Full parameter reference for `inquest_run_geo` and `inquest_get_geo_report`.
- [Audit](/docs/workflows/audit) — Run the core visual, layout, design-drift, and slop rules.
