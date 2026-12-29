---
title: Rule Reference
description: Complete index of Inquest's 22 deterministic audit rules across Hard Defects (Veto), Visual Order (Warn), Interaction Craft (Warn), Design Drift (Warn), and Slop Signals (Warn).
---

Inquest evaluates **<UpstreamCount source="inquest-mcp" metric="rules" /> canonical deterministic rules** organized into five groups. Every rule carries a stable rule ID, a default severity (`Veto` or `Warn`), a category (`layout`, `style`, `interaction`, `design-drift`, or `slop`), a scope (`inquest-and-probe` or `inquest-only`), and references to published W3C, WCAG, WAI-ARIA, or MDN specifications.

## Rule Groups

<DocsCardGrid>
<DocsCard title="Hard Defects (4 rules)" icon="warning">

<DocsBadge text="Veto" variant="danger" /> Structural defects that break layout integrity, hide text, block clicks, or overlap UI boxes.

[Browse Hard Defects →](/docs/rules/hard-defects)

</DocsCard>
<DocsCard title="Visual Order (6 rules)" icon="sun">

<DocsBadge text="Warn" variant="caution" /> Readability, proportion, palette cohesion, spacing, alignment, and hierarchy checks.

[Browse Visual Order →](/docs/rules/visual-order)

</DocsCard>
<DocsCard title="Interaction Craft (4 rules)" icon="puzzle">

<DocsBadge text="Warn" variant="caution" /> Touch target sizing, stacking order, hover/focus feedback, and accessible form labeling.

[Browse Interaction Craft →](/docs/rules/interaction-craft)

</DocsCard>
<DocsCard title="Design Drift (4 rules)" icon="setting">

<DocsBadge text="Warn" variant="caution" /> Checks against a bound `DesignSpec` contract or `:root` baseline for color tokens, typography, radii, and forbidden visual patterns.

[Browse Design Drift →](/docs/rules/design-drift)

</DocsCard>
<DocsCard title="Slop Signals (4 rules)" icon="open-book">

<DocsBadge text="Warn" variant="caution" /> Checks for placeholder/dead affordances, fake live telemetry, eyebrow pill spam, and heavy template decoration.

[Browse Slop Signals →](/docs/rules/slop)

</DocsCard>
</DocsCardGrid>

## Severity & Scope Definitions

| Term | Meaning |
| --- | --- |
| **`Veto`** | Hard structural defect that should be fixed before visual polish or release. |
| **`Warn`** | Visual quality, readability, design consistency, or usability finding to review in context and fix where appropriate. |
| **`inquest-and-probe`** | Runs during both full-page [Audit](/docs/workflows/audit) and single-element [Element Probe](/docs/workflows/element-probe). |
| **`inquest-only`** | Requires cross-element or whole-page context and runs only during full-page Audit. |

## All Rules at a Glance

<RuleIndexTable source="inquest-mcp" locale="en" />

## Filtering by Rule Group

When running audits through the companion local MCP Bridge, coding agents can pass `ruleGroups` (`hard-defects`, `visual-order`, `interaction-craft`, `design-drift`, or `slop`) to `inquest_run` to focus verification on one area at a time.
