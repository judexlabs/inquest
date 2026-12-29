import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vite-plus/test';
import { buildTransformHead } from '../.vitepress/lib/head.ts';
import { emitStaticEndpoints } from '../.vitepress/lib/llms.ts';
import { normalizeVitepressMarkdown } from '../.vitepress/lib/markdown-normalize.ts';
import { tokenizeCjkAndLatin } from '../.vitepress/lib/search-tokenize.ts';
import { buildSitemapXml } from '../.vitepress/lib/sitemap.ts';
import { ALL_DOC_SLUGS } from '../src/config/docs.ts';
import { INQUEST_SITE_DATA } from '../src/data/site-data.ts';

const SITE_URL = 'https://inquest.judexlabs.com';
const OG_IMAGE_ALT =
  'Inquest — Live-DOM auditing Chrome (MV3) extension & loopback MCP relay server';
const SITE_DIR = path.resolve(import.meta.dirname, '..');
const CUSTOM_CSS_PATH = path.resolve(SITE_DIR, '.vitepress/theme/custom.css');

const ALLOWED_PRIVACY_URLS = new Set([
  'https://judexlabs.com/privacy/inquest',
  'https://judexlabs.com/zh-cn/privacy/inquest',
]);

type HeadEntry = readonly [string, Record<string, string>, string?];

function findMetaContent(
  head: readonly HeadEntry[],
  key: 'name' | 'property',
  value: string,
): string | undefined {
  const entry = head.find(([tag, attrs]) => tag === 'meta' && attrs[key] === value);
  return entry?.[1]?.['content'];
}

function findLinks(head: readonly HeadEntry[], rel: string): Array<Record<string, string>> {
  return head
    .filter(([tag, attrs]) => tag === 'link' && attrs['rel'] === rel)
    .map(([, attrs]) => attrs);
}

function findJsonLd(head: readonly HeadEntry[]): Array<Record<string, unknown>> {
  return head
    .filter(([tag, attrs]) => tag === 'script' && attrs['type'] === 'application/ld+json')
    .map(([, , content]) => JSON.parse(content ?? '{}') as Record<string, unknown>);
}

function stripFencedCodeBlocks(markdown: string): string {
  const out: string[] = [];
  let activeFence: { char: '`' | '~'; len: number } | null = null;

  for (const line of markdown.split('\n')) {
    if (activeFence === null) {
      const openMatch = line.match(/^[ \t]*(`{3,}|~{3,})(.*)$/);
      if (openMatch !== null) {
        const marker = openMatch[1] ?? '';
        const info = openMatch[2] ?? '';
        const char = marker[0] as '`' | '~';
        if (!(char === '`' && info.includes('`'))) {
          activeFence = { char, len: marker.length };
          continue;
        }
      }
      out.push(line);
      continue;
    }

    if (new RegExp(`^[ \\t]*${activeFence.char}{${activeFence.len},}[ \\t]*$`).test(line)) {
      activeFence = null;
    }
  }

  return out.join('\n');
}

function writeFixtureDoc(siteRoot: string, slug: string, body: string): void {
  const docsDir = path.join(siteRoot, 'docs');
  const relPath =
    slug === ''
      ? 'index.md'
      : slug === 'rules' || slug === 'mcp'
        ? path.join(slug, 'index.md')
        : `${slug}.md`;
  const target = path.join(docsDir, relPath);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(
    target,
    `---\ntitle: "Doc ${slug || 'index'}"\ndescription: "Description for ${slug || 'index'}."\n---\n\n${body}\n`,
    'utf8',
  );
}

function extractCssBlock(css: string, selectorRe: RegExp): string {
  const match = selectorRe.exec(css);
  if (match === null || match.index === undefined) {
    return '';
  }
  const openBrace = css.indexOf('{', match.index);
  if (openBrace === -1) {
    return '';
  }
  let depth = 1;
  for (let index = openBrace + 1; index < css.length; index += 1) {
    const ch = css[index];
    if (ch === '{') depth += 1;
    else if (ch === '}') depth -= 1;
    if (depth === 0) {
      return css.slice(openBrace + 1, index);
    }
  }
  return '';
}

function walkMarkdownFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkMarkdownFiles(full));
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      results.push(full);
    }
  }
  return results.toSorted();
}

describe('tokenizeCjkAndLatin', () => {
  it('emits CJK unigrams and bigrams plus lowercased ASCII tokens', () => {
    const tokens = tokenizeCjkAndLatin('实时DOM审查 inquest_run 22');

    for (const expected of [
      '实时',
      '实',
      '时',
      '审查',
      '审',
      '查',
      'dom',
      'inquest',
      'run',
      '22',
    ]) {
      expect(tokens).toContain(expected);
    }
  });

  it('ignores punctuation and handles empty input', () => {
    expect(tokenizeCjkAndLatin('')).toEqual([]);
    expect(tokenizeCjkAndLatin('  — ，。（） ')).toEqual([]);
    expect(tokenizeCjkAndLatin('审')).toEqual(['审']);
  });

  it('remains self-contained after VitePress function serialization', () => {
    const input = '实时DOM审查 inquest_run 22';
    const deserialized = runInNewContext(`(${tokenizeCjkAndLatin.toString()})`) as (
      value: string,
    ) => string[];

    expect(deserialized(input)).toEqual(tokenizeCjkAndLatin(input));
  });
});

describe('buildTransformHead', () => {
  it('emits slashless canonical, hreflang alternates, og:image, and Organization JSON-LD for English docs page', () => {
    const head = buildTransformHead(
      {
        relativePath: 'docs/rules/hard-defects.md',
        title: 'Hard Defects',
        description: 'Reference for the 4 Veto-severity hard-defect rules.',
      },
      SITE_URL,
      OG_IMAGE_ALT,
    );

    expect(findMetaContent(head, 'name', 'robots')).toBeUndefined();
    expect(findMetaContent(head, 'property', 'og:locale')).toBe('en_US');
    expect(findMetaContent(head, 'property', 'og:url')).toBe(
      'https://inquest.judexlabs.com/docs/rules/hard-defects',
    );
    expect(findMetaContent(head, 'property', 'og:image')).toBe(
      'https://inquest.judexlabs.com/og-image.png',
    );
    expect(findMetaContent(head, 'property', 'og:image:alt')).toBe(OG_IMAGE_ALT);

    expect(findLinks(head, 'canonical')).toEqual([
      { rel: 'canonical', href: 'https://inquest.judexlabs.com/docs/rules/hard-defects' },
    ]);
    expect(findLinks(head, 'alternate')).toEqual([
      {
        rel: 'alternate',
        hreflang: 'en',
        href: 'https://inquest.judexlabs.com/docs/rules/hard-defects',
      },
      {
        rel: 'alternate',
        hreflang: 'zh-Hans',
        href: 'https://inquest.judexlabs.com/zh-cn/docs/rules/hard-defects',
      },
      {
        rel: 'alternate',
        hreflang: 'x-default',
        href: 'https://inquest.judexlabs.com/docs/rules/hard-defects',
      },
    ]);

    const org = findJsonLd(head).find((entry) => entry['@type'] === 'Organization');
    expect(org).toMatchObject({
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'Judex Labs',
      url: 'https://judexlabs.com',
      logo: 'https://inquest.judexlabs.com/icon-512.png',
    });
  });

  it('emits slashless zh-cn canonical and hreflang alternates for zh-cn/docs/index.md', () => {
    const head = buildTransformHead(
      {
        relativePath: 'zh-cn/docs/index.md',
        title: 'Inquest 浏览器扩展',
        description: 'Inquest MV3 浏览器扩展文档总览。',
      },
      SITE_URL,
      OG_IMAGE_ALT,
    );

    expect(findMetaContent(head, 'name', 'robots')).toBeUndefined();
    expect(findMetaContent(head, 'property', 'og:locale')).toBe('zh_CN');
    expect(findMetaContent(head, 'property', 'og:url')).toBe(
      'https://inquest.judexlabs.com/zh-cn/docs',
    );
    expect(findLinks(head, 'canonical')).toEqual([
      { rel: 'canonical', href: 'https://inquest.judexlabs.com/zh-cn/docs' },
    ]);
    expect(findLinks(head, 'alternate')).toEqual([
      { rel: 'alternate', hreflang: 'en', href: 'https://inquest.judexlabs.com/docs' },
      { rel: 'alternate', hreflang: 'zh-Hans', href: 'https://inquest.judexlabs.com/zh-cn/docs' },
      { rel: 'alternate', hreflang: 'x-default', href: 'https://inquest.judexlabs.com/docs' },
    ]);
  });

  it('emits noindex with zero canonical or alternate links for 404.md', () => {
    const head = buildTransformHead(
      {
        relativePath: '404.md',
        title: '404 — Page Not Found',
        description: 'The requested page could not be found.',
      },
      SITE_URL,
      OG_IMAGE_ALT,
    );

    expect(findMetaContent(head, 'name', 'robots')).toBe('noindex');
    expect(findMetaContent(head, 'property', 'og:url')).toBeUndefined();
    expect(findLinks(head, 'canonical')).toEqual([]);
    expect(findLinks(head, 'alternate')).toEqual([]);
  });
});

describe('normalizeVitepressMarkdown', () => {
  it('lowers containers and Vue components across all 22 rules while preserving fenced code blocks', () => {
    const input = [
      '::: warning Strict boundary',
      'Body line inside warning.',
      ':::',
      '',
      '::: info',
      'Untitled info body.',
      ':::',
      '',
      '::: tip Quick tip',
      '- Item one',
      '- Item two',
      ':::',
      '',
      '::: danger Critical',
      'Never commit pairing tokens.',
      ':::',
      '',
      '::: code-group',
      '```sh [npm]',
      'npx -y @judexlabs/inquest-mcp',
      '```',
      '```md [example]',
      '::: warning Inside fence',
      'Keep verbatim',
      ':::',
      '<ProductVersion product="inquest" artifact="mcp" />',
      '```',
      ':::',
      '',
      'Extension <ProductVersion product="inquest" artifact="extension" />, live <ProductVersion product="inquest" artifact="liveChrome" />, MCP <ProductVersion product="inquest" artifact="mcp" />.',
      'Counts: <UpstreamCount source="inquest-mcp" metric="rules" /> rules, <UpstreamCount source="inquest-mcp" metric="seoChecks" /> SEO, <UpstreamCount source="inquest-mcp" metric="geoChecks" /> GEO, <UpstreamCount source="inquest-mcp" metric="mcpTools" /> MCP tools, <UpstreamCount source="inquest-mcp" metric="errorCodes" /> errors.',
      '',
      '<DocsBadge text="Veto" variant="danger" />',
      '',
      '<DocsCardGrid>',
      '  <DocsCard title="Popup" icon="rocket">',
      '    Quick actions.',
      '  </DocsCard>',
      '</DocsCardGrid>',
      '',
      '<DocsSteps>',
      '1. Run `inquest_list_tabs`.',
      '2. Run `inquest_run`.',
      '</DocsSteps>',
      '',
      '<DocsTabs :items=\'[{"value":"cli","label":"CLI"},{"value":"mcp","label":"MCP"}]\'>',
      '  <DocsTabItem value="cli">',
      '    Run `inquest-mcp`.',
      '  </DocsTabItem>',
      '  <DocsTabItem value="mcp">',
      '    Call `inquest_run`.',
      '  </DocsTabItem>',
      '</DocsTabs>',
      '',
      '<RuleIndexTable source="inquest-mcp" locale="en" />',
    ].join('\n');

    const output = normalizeVitepressMarkdown(input);
    const outsideFences = stripFencedCodeBlocks(output);

    expect(output).toContain('> **Strict boundary:** Body line inside warning.');
    expect(output).toContain('> **Note:** Untitled info body.');
    expect(output).toContain('> **Quick tip:**\n> - Item one\n> - Item two');
    expect(output).toContain('> **Critical:** Never commit pairing tokens.');
    expect(output).toContain('::: warning Inside fence\nKeep verbatim\n:::');
    expect(output).toContain('<ProductVersion product="inquest" artifact="mcp" />');

    expect(outsideFences).toContain(`Extension ${INQUEST_SITE_DATA.extensionVersion}`);
    expect(outsideFences).toContain(`live ${INQUEST_SITE_DATA.liveChromeVersion}`);
    expect(outsideFences).toContain(`MCP ${INQUEST_SITE_DATA.mcpVersion}`);
    expect(outsideFences).toContain('22 rules');
    expect(outsideFences).toContain('15 SEO');
    expect(outsideFences).toContain('15 GEO');
    expect(outsideFences).toContain('19 MCP tools');
    expect(outsideFences).toContain('16 errors');
    expect(outsideFences).toContain('`Veto`');
    expect(outsideFences).toContain('### Popup');
    expect(outsideFences).toContain('### CLI');
    expect(outsideFences).toContain('### MCP');
    expect(INQUEST_SITE_DATA.rules).toHaveLength(22);
    for (const rule of INQUEST_SITE_DATA.rules) {
      expect(outsideFences).toContain(`\`${rule.id}\``);
    }

    expect(outsideFences).not.toMatch(/^:::/m);
    expect(outsideFences).not.toMatch(
      /<\/?(?:Docs[A-Za-z]+|ProductVersion|UpstreamCount|RuleIndexTable)\b/,
    );
  });

  it('expands zh-cn RuleIndexTable with localized headers and links', () => {
    const output = normalizeVitepressMarkdown(
      '<RuleIndexTable source="inquest-mcp" locale="zh-cn" />',
    );

    expect(output).toContain('| 规则 ID | 分组 | 类别 | 严重级别 | 作用域 |');
    expect(output).toContain('(/zh-cn/docs/rules/hard-defects#');
    expect(output).toContain('(/zh-cn/docs/rules/slop#');
  });

  it('covers all 22 rules and all 19 MCP tools in emitted llms-full.txt and emits 46 sitemap URLs', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'inquest-vp-endpoints-'));
    try {
      const siteRoot = path.join(tmpDir, 'site');
      const distDir = path.join(tmpDir, 'dist');

      for (const slug of ALL_DOC_SLUGS) {
        if (slug === 'rules') {
          writeFixtureDoc(
            siteRoot,
            slug,
            '::: warning Heads up\nRule catalog.\n:::\n\n<RuleIndexTable source="inquest-mcp" locale="en" />',
          );
        } else if (slug === 'mcp/tools') {
          writeFixtureDoc(
            siteRoot,
            slug,
            INQUEST_SITE_DATA.mcpTools
              .map((tool) => `- \`${tool.name}\`: ${tool.description}`)
              .join('\n'),
          );
        } else {
          writeFixtureDoc(
            siteRoot,
            slug,
            'Inquest <ProductVersion product="inquest" artifact="mcp" /> body.',
          );
        }
      }

      await emitStaticEndpoints(distDir, siteRoot);

      const llms = fs.readFileSync(path.join(distDir, 'llms.txt'), 'utf8');
      const llmsFull = fs.readFileSync(path.join(distDir, 'llms-full.txt'), 'utf8');
      const sitemap = fs.readFileSync(path.join(distDir, 'sitemap.xml'), 'utf8');

      expect(llms).toContain('https://inquest.judexlabs.com/llms-full.txt');
      expect(llms).toContain('https://judexlabs.com/privacy/inquest');
      expect(llmsFull).toContain('> **Heads up:** Rule catalog.');
      expect(llmsFull).toContain(INQUEST_SITE_DATA.mcpVersion);

      expect(INQUEST_SITE_DATA.rules).toHaveLength(22);
      for (const rule of INQUEST_SITE_DATA.rules) {
        expect(llmsFull).toContain(rule.id);
      }
      expect(INQUEST_SITE_DATA.mcpTools).toHaveLength(19);
      for (const tool of INQUEST_SITE_DATA.mcpTools) {
        expect(llmsFull).toContain(tool.name);
      }

      const outsideFences = stripFencedCodeBlocks(llmsFull);
      expect(outsideFences).not.toMatch(/^:::/m);
      expect(outsideFences).not.toMatch(
        /<\/?(?:Docs[A-Za-z]+|ProductVersion|UpstreamCount|RuleIndexTable)\b/,
      );

      const xml = buildSitemapXml();
      expect(xml).toBe(sitemap);
      const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1] ?? '');
      expect(locs).toHaveLength(46);
      expect(
        locs.filter((loc) => loc !== 'https://inquest.judexlabs.com/' && loc.endsWith('/')),
      ).toEqual([]);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});

describe('custom.css utilities-only Tailwind v4 and neutral OKLCH theme', () => {
  it('imports only tailwindcss/theme.css and tailwindcss/utilities.css with zero Preflight', () => {
    const css = fs.readFileSync(CUSTOM_CSS_PATH, 'utf8');

    expect(css).toMatch(/@import\s+['"]tailwindcss\/theme\.css['"]\s+layer\(theme\);/);
    expect(css).toMatch(/@import\s+['"]tailwindcss\/utilities\.css['"]\s+layer\(utilities\);/);
    expect(css).toMatch(/@source\s+['"]\.\/components['"];/);
    expect(css).not.toMatch(/@import\s+['"]tailwindcss['"]/);
    expect(css).not.toContain('preflight.css');

    for (const token of [
      '--color-background:',
      '--color-foreground:',
      '--color-muted:',
      '--color-muted-foreground:',
      '--color-card:',
      '--color-card-foreground:',
      '--color-border:',
      '--color-popover:',
    ]) {
      expect(css).toContain(token);
    }
  });

  it('uses neutral OKLCH tokens, block-scoped important overrides, darkened light badges, and reduced motion', () => {
    const css = fs.readFileSync(CUSTOM_CSS_PATH, 'utf8');
    const rootBlock = extractCssBlock(css, /:root\s*\{/);
    const darkBlock = extractCssBlock(css, /\.dark\s*\{/);

    expect(css).toContain("@import '@fontsource-variable/inter';");
    expect(css).toContain("@import '@fontsource-variable/jetbrains-mono';");

    expect(rootBlock).toMatch(/--vp-c-brand-1:\s*oklch\(/);
    expect(darkBlock).toMatch(/--vp-c-brand-1:\s*oklch\(/);
    expect(rootBlock).toMatch(/--vp-c-important-1:\s*var\(--vp-c-text-1\)/);
    expect(darkBlock).toMatch(/--vp-c-important-1:\s*var\(--vp-c-text-1\)/);
    expect(rootBlock).toContain('--vp-custom-block-important-border:');
    expect(rootBlock).toContain('--vp-custom-block-important-bg:');
    expect(rootBlock).toContain('--judex-success: oklch(0.46');
    expect(rootBlock).toContain('--judex-warning: oklch(0.47');
    expect(rootBlock).toContain('--judex-danger: oklch(0.48');

    expect(css).not.toMatch(
      /#3451b2|#646cff|#3a5ccc|#5672cd|#a8b1ff|#5c73e7|#3e63dd|#6f42c1|#7e4cc9|#8e5cd9|#c8abfa|#a879e6/i,
    );
    expect(css).toContain('overflow-x: clip');
    expect(css).toContain('prefers-reduced-motion');
    expect(css).not.toMatch(/\.iq-widget\b/);
    expect(css).not.toMatch(/transition\s*:\s*all\b/i);
    expect(css).not.toMatch(/\btransition-all\b/);
  });

  it('mounts EcosystemSwitcher in #nav-bar-content-before with dialog ARIA and nextTick guard', () => {
    const layout = fs.readFileSync(path.resolve(SITE_DIR, '.vitepress/theme/Layout.vue'), 'utf8');
    const switcher = fs.readFileSync(
      path.resolve(SITE_DIR, '.vitepress/theme/components/EcosystemSwitcher.vue'),
      'utf8',
    );
    const css = fs.readFileSync(CUSTOM_CSS_PATH, 'utf8');

    expect(layout).toContain('#nav-bar-content-before');
    expect(layout).toContain('current-product-id="inquest"');
    expect(layout).not.toContain('#nav-bar-title-after');
    expect(switcher).toContain('aria-haspopup="dialog"');
    expect(switcher).toContain(':aria-controls=');
    expect(switcher).toContain('onDocumentFocusIn');
    expect(switcher).toMatch(/await nextTick\(\);\s*if \(!isOpen\.value\) return;/);
    expect(css).toMatch(/\.judex-switcher-panel\s*\{[\s\S]*max-height:/);
    expect(css).toMatch(/\.judex-switcher-panel\s*\{[\s\S]*overflow-y:\s*auto/);
  });

  it('wires ARIA IDs, keyboard focus transfer, and SSR slot collection in DocsTabs', () => {
    const tabs = fs.readFileSync(
      path.resolve(SITE_DIR, '.vitepress/theme/components/DocsTabs.vue'),
      'utf8',
    );
    const tabItem = fs.readFileSync(
      path.resolve(SITE_DIR, '.vitepress/theme/components/DocsTabItem.vue'),
      'utf8',
    );

    expect(tabs).toContain('useId()');
    expect(tabs).toContain(':aria-controls=');
    expect(tabs).toContain('?.focus()');
    expect(tabs).toContain('collectSlotTabOptions');
    expect(tabItem).toContain(':aria-labelledby=');
  });
});

describe('converted bilingual docs corpus', () => {
  it('contains all 44 converted docs with zero legacy MDX tags and canonical privacy URLs', () => {
    const enFiles = walkMarkdownFiles(path.join(SITE_DIR, 'docs'));
    const zhFiles = walkMarkdownFiles(path.join(SITE_DIR, 'zh-cn/docs'));
    expect(enFiles).toHaveLength(22);
    expect(zhFiles).toHaveLength(22);

    const legacyTagRe = /<\/?(?:Aside|Badge|Card|CardGrid|Steps|Tabs|TabItem)\b/;
    const violations: string[] = [];

    for (const file of [...enFiles, ...zhFiles]) {
      const rel = path.relative(SITE_DIR, file);
      const raw = fs.readFileSync(file, 'utf8');
      const outsideFences = stripFencedCodeBlocks(raw);

      if (legacyTagRe.test(outsideFences)) {
        violations.push(`${rel}: contains legacy MDX component tag`);
      }

      for (const match of outsideFences.matchAll(
        /(?:https?:\/\/[^\s)>\]"']+|(?<![\w./-])\/(?:zh-cn\/)?privacy\/inquest[^\s)>\]"']*)/g,
      )) {
        const rawUrl = (match[0] ?? '').replace(/[)>.,;:"']+$/, '');
        if (!rawUrl.includes('privacy/inquest')) continue;
        const baseUrl = rawUrl.split('#')[0] ?? '';
        if (!ALLOWED_PRIVACY_URLS.has(baseUrl)) {
          violations.push(`${rel}: non-canonical privacy URL "${rawUrl}"`);
        }
      }
    }

    expect(violations).toEqual([]);
  });
});
