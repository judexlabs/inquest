import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vite-plus/test';
import { ALL_CANONICAL_ROUTES, EN_CANONICAL_ROUTES } from '../src/config/routes.ts';
import { INQUEST_SITE_DATA } from '../src/data/site-data.ts';
import { getAlternateUrls, getCanonicalUrl } from '../src/i18n/urls.ts';

const SITE_ROOT = path.resolve(import.meta.dirname, '..');
const REPO_ROOT = path.resolve(SITE_ROOT, '..', '..');
const DIST_DIR = path.join(SITE_ROOT, 'dist');
const EXPECTED_PER_LOCALE = EN_CANONICAL_ROUTES.length;
const EXPECTED_CANONICAL = ALL_CANONICAL_ROUTES.length;
const EXPECTED_HTML = EXPECTED_CANONICAL + 1;

const DIRECTORY_INDEX_PATHS = new Set([
  '',
  'docs',
  'docs/rules',
  'docs/mcp',
  'zh-cn',
  'zh-cn/docs',
  'zh-cn/docs/rules',
  'zh-cn/docs/mcp',
]);

const ALLOWED_PRIVACY_URLS = new Set([
  'https://judexlabs.com/privacy/inquest',
  'https://judexlabs.com/zh-cn/privacy/inquest',
]);

// WHY: Assemble needles dynamically so this test file never matches its own scan.
const LOCAL_HYGIENE_NEEDLES: readonly string[] = [
  ['file:', '..', '/'].join(''),
  ['file:', '/', '/'].join(''),
];

const LOCAL_HOME_PATH_RE = new RegExp(
  `(?<![\\w./-])/(?:${['Us', 'ers'].join('')}|${['ho', 'me'].join('')})/`,
);

const TEXT_EXTENSIONS = new Set([
  '',
  '.cjs',
  '.css',
  '.html',
  '.js',
  '.json',
  '.jsonc',
  '.md',
  '.mjs',
  '.mts',
  '.svg',
  '.ts',
  '.txt',
  '.vue',
  '.xml',
]);

const STATIC_EXTENSIONS = new Set(['.png', '.svg', '.txt', '.xml']);

function loadSharedForbiddenTokens(): string[] {
  const source = fs.readFileSync(
    path.join(REPO_ROOT, 'packages/mcp/src/plugin-manifests.test.ts'),
    'utf8',
  );
  const match = source.match(/const forbiddenTokens = \[([\s\S]*?)\];/);

  if (match?.[1] === undefined) {
    throw new Error(
      'Could not locate forbiddenTokens list in packages/mcp/src/plugin-manifests.test.ts.',
    );
  }

  return [...match[1].matchAll(/'([^']+)'/g)]
    .map((entry) => entry[1] ?? '')
    .filter((token) => token.length > 0);
}

function walkFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) {
    return [];
  }

  const results: string[] = [];

  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      results.push(...walkFiles(fullPath));
    } else if (entry.isFile()) {
      results.push(fullPath);
    }
  }

  return results.toSorted();
}

function readDistFile(relativePath: string): string {
  return fs.readFileSync(path.join(DIST_DIR, relativePath), 'utf8');
}

function resolveHtmlTarget(pathname: string): string {
  const clean = pathname.replace(/^\/+|\/+$/g, '');

  if (clean === '404') {
    return path.join(DIST_DIR, '404.html');
  }

  if (DIRECTORY_INDEX_PATHS.has(clean)) {
    return clean === ''
      ? path.join(DIST_DIR, 'index.html')
      : path.join(DIST_DIR, clean, 'index.html');
  }

  return path.join(DIST_DIR, `${clean}.html`);
}

function getIdsFromFile(filePath: string, cache: Map<string, Set<string>>): Set<string> {
  let cached = cache.get(filePath);

  if (cached === undefined) {
    const content = fs.readFileSync(filePath, 'utf8');
    cached = new Set([...content.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1] ?? ''));
    cache.set(filePath, cached);
  }

  return cached;
}

function parseSitemapUrlBlocks(xml: string) {
  return [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((match) => {
    const block = match[1] ?? '';
    const loc = block.match(/<loc>([^<]+)<\/loc>/)?.[1]?.trim() ?? '';
    const alternates = new Map(
      [...block.matchAll(/<xhtml:link\b[^>]*hreflang="([^"]+)"[^>]*href="([^"]+)"[^>]*\/?>/g)].map(
        (alt) => [alt[1] ?? '', alt[2] ?? ''],
      ),
    );

    return { loc, alternates };
  });
}

function stripFencedCodeBlocks(markdown: string): string {
  const lines = markdown.replaceAll('\r\n', '\n').split('\n');
  const kept: string[] = [];
  let activeFence: { char: '`' | '~'; len: number } | null = null;

  for (const line of lines) {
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

      kept.push(line);
      continue;
    }

    if (new RegExp(`^[ \\t]*${activeFence.char}{${activeFence.len},}[ \\t]*$`).test(line)) {
      activeFence = null;
    }
  }

  return kept.join('\n');
}

describe('built VitePress artifacts, SEO head, sitemap, and headers', () => {
  it('emits exactly 47 HTML files (23 EN + 23 ZH-CN + flat 404.html), zero pagefind/, and required static endpoints', () => {
    expect(EXPECTED_PER_LOCALE).toBe(23);
    expect(EXPECTED_CANONICAL).toBe(46);
    expect(EXPECTED_HTML).toBe(47);
    expect(fs.existsSync(path.join(DIST_DIR, '404'))).toBe(false);
    expect(fs.existsSync(path.join(DIST_DIR, 'pagefind'))).toBe(false);

    const requiredFiles = [
      'index.html',
      'zh-cn/index.html',
      'docs/index.html',
      'docs/rules/index.html',
      'docs/mcp/index.html',
      'zh-cn/docs/index.html',
      'zh-cn/docs/rules/index.html',
      'zh-cn/docs/mcp/index.html',
      '404.html',
      'llms.txt',
      'llms-full.txt',
      'sitemap.xml',
      'robots.txt',
      '_headers',
      '_redirects',
    ];

    for (const rel of requiredFiles) {
      expect(fs.existsSync(path.join(DIST_DIR, rel)), `expected dist/${rel}`).toBe(true);
    }

    for (const route of ALL_CANONICAL_ROUTES) {
      const target = resolveHtmlTarget(route);
      expect(fs.existsSync(target), `expected ${path.relative(SITE_ROOT, target)}`).toBe(true);
    }

    const htmlFiles = walkFiles(DIST_DIR).filter((file) => file.endsWith('.html'));
    expect(htmlFiles).toHaveLength(EXPECTED_HTML);
  });

  it('emits transformHead canonical, zh-Hans hreflang, og:image, and Organization JSON-LD on canonical pages, and noindex on 404.html', () => {
    for (const route of ALL_CANONICAL_ROUTES) {
      const html = fs.readFileSync(resolveHtmlTarget(route), 'utf8');
      const expectedCanonical = getCanonicalUrl(route);
      const expectedAlts = getAlternateUrls(route);

      expect(html, `${route} canonical`).toContain(
        `<link rel="canonical" href="${expectedCanonical}">`,
      );
      expect(html, `${route} en hreflang`).toContain(
        `<link rel="alternate" hreflang="en" href="${expectedAlts.en}">`,
      );
      expect(html, `${route} zh-Hans hreflang`).toContain(
        `<link rel="alternate" hreflang="zh-Hans" href="${expectedAlts.zhHans}">`,
      );
      expect(html, `${route} x-default hreflang`).toContain(
        `<link rel="alternate" hreflang="x-default" href="${expectedAlts.xDefault}">`,
      );
      expect(html, `${route} og:image`).toContain(
        '<meta property="og:image" content="https://inquest.judexlabs.com/og-image.png">',
      );
      expect(html, `${route} Organization JSON-LD`).toContain('"@type":"Organization"');
      expect(html, `${route} should not be noindex`).not.toContain('content="noindex"');
    }

    const notFoundHtml = readDistFile('404.html');
    expect(notFoundHtml).toContain('<meta name="robots" content="noindex">');
    expect(notFoundHtml).not.toContain('rel="canonical"');
    expect(notFoundHtml).not.toContain('rel="alternate"');
  });

  it('emits org security headers, both seo-geo 301 redirects, and inquest sitemap URL in robots.txt', () => {
    const headers = readDistFile('_headers');

    expect(headers).toContain('X-Content-Type-Options: nosniff');
    expect(headers).toContain('Referrer-Policy: strict-origin-when-cross-origin');
    expect(headers).toContain('X-Frame-Options: DENY');

    const robots = readDistFile('robots.txt');

    expect(robots).toContain('Sitemap: https://inquest.judexlabs.com/sitemap.xml');
    expect(robots).not.toContain('sitemap-index.xml');

    const redirects = readDistFile('_redirects');

    expect(redirects).toContain('/docs/workflows/seo-geo /docs/workflows/seo 301');
    expect(redirects).toContain('/zh-cn/docs/workflows/seo-geo /zh-cn/docs/workflows/seo 301');
  });

  it('emits 46 slashless inquest.judexlabs.com sitemap.xml entries with hreflang alternates and zero /404', () => {
    const xml = readDistFile('sitemap.xml');

    expect(xml).toContain('xmlns:xhtml="http://www.w3.org/1999/xhtml"');
    const entries = parseSitemapUrlBlocks(xml);

    expect(entries).toHaveLength(EXPECTED_CANONICAL);
    const byLoc = new Map(entries.map((entry) => [entry.loc, entry.alternates]));

    for (const entry of entries) {
      expect(entry.loc).toMatch(/^https:\/\/inquest\.judexlabs\.com(\/|$)/);
      expect(entry.loc).not.toContain('/404');
    }

    const trailingSlashLocs = entries
      .map((entry) => entry.loc)
      .filter((loc) => loc !== 'https://inquest.judexlabs.com/' && loc.endsWith('/'));

    expect(trailingSlashLocs).toEqual([]);

    for (const route of ALL_CANONICAL_ROUTES) {
      const loc = getCanonicalUrl(route);
      const expected = getAlternateUrls(route);
      const actual = byLoc.get(loc);

      expect(actual, `missing sitemap entry ${loc}`).toBeDefined();
      expect(actual?.get('en'), `${loc} en alternate`).toBe(expected.en);
      expect(actual?.get('zh-Hans'), `${loc} zh-Hans alternate`).toBe(expected.zhHans);
      expect(actual?.get('x-default'), `${loc} x-default alternate`).toBe(expected.xDefault);
    }
  });

  it('renders bilingual VitePress home pages with escaped hero/feature HTML, ShowcaseInstrument, HarnessInstaller, ChromeStoreCard, and PricingTiers', () => {
    const enHome = readDistFile('index.html');
    const zhHome = readDistFile('zh-cn/index.html');

    expect(enHome).toContain('Deterministic live-DOM verification for Chrome &amp; coding agents.');
    expect(enHome).toContain('Element Probe &amp; Page Dossier');
    expect(enHome).toContain('Theme Sandbox &amp; Contrast Guards');
    expect(enHome).toContain('Loopback MCP &amp; Agent Skill');
    expect(enHome).toContain('data-testid="showcase-instrument"');
    expect(enHome).toContain('localhost:3000/checkout');
    expect(enHome).toContain('agy plugin install');
    expect(enHome).toContain('~/.inquest/mcp-bridge.json');
    expect(enHome).toContain('Inquest Free');
    expect(enHome).toContain('Inquest Pro ($19 One-Time)');
    expect(enHome).toContain('Optional Cloud Judge');
    expect(enHome).toContain('href="https://judexlabs.com/privacy/inquest"');
    expect(enHome).toContain('judex-switcher-trigger');
    expect(enHome).toContain('aria-label="Inquest — Products"');

    expect(zhHome).toContain('面向 Chrome 与编程 Agent 的确定性实时 DOM 验证。');
    expect(zhHome).toContain('data-testid="showcase-instrument"');
    expect(zhHome).toContain('Inquest 免费版');
    expect(zhHome).toContain('Inquest Pro（$19 一次买断）');
    expect(zhHome).toContain('可选云端裁判');
    expect(zhHome).toContain('href="https://judexlabs.com/zh-cn/privacy/inquest"');

    for (const [label, html] of [
      ['index.html', enHome],
      ['zh-cn/index.html', zhHome],
    ] as const) {
      const homeSectionsIdx = html.indexOf('data-testid="home-sections"');
      const heroAndFeatures = html.slice(html.indexOf('VPHomeHero'), homeSectionsIdx);
      expect(homeSectionsIdx, `${label} missing home-sections region`).toBeGreaterThan(0);
      expect(heroAndFeatures.length, `${label} missing hero/features region`).toBeGreaterThan(0);
      expect(html, `${label} should render outside .vp-doc`).not.toMatch(
        /\bclass="[^"]*\bvp-doc\b[^"]*"/,
      );

      for (const testId of [
        'showcase-instrument',
        'harness-installer',
        'chrome-store-card',
        'pricing-tiers',
      ] as const) {
        expect(html, `${label} missing ${testId}`).toContain(`data-testid="${testId}"`);
      }

      for (const bdiMatch of heroAndFeatures.matchAll(/<bdi\b[^>]*>([\s\S]*?)<\/bdi>/g)) {
        const inner = bdiMatch[1] ?? '';
        expect(inner, `${label} unescaped HTML tag inside <bdi>`).not.toMatch(/<[a-zA-Z/]/);
        expect(inner, `${label} bare ampersand inside <bdi>`).not.toMatch(
          /&(?!(?:amp|lt|gt|quot|#\d+|#x[0-9a-f]+);)/i,
        );
      }

      for (const textMatch of heroAndFeatures.matchAll(
        /<span\b[^>]*class="text"[^>]*>([\s\S]*?)<\/span>/g,
      )) {
        const inner = textMatch[1] ?? '';
        expect(inner, `${label} unescaped HTML tag inside hero text`).not.toMatch(/<[a-zA-Z/]/);
        expect(inner, `${label} bare ampersand inside hero text`).not.toMatch(
          /&(?!(?:amp|lt|gt|quot|#\d+|#x[0-9a-f]+);)/i,
        );
      }

      const homeSections = html.slice(homeSectionsIdx);
      expect(homeSections, `${label} -amp- heading id`).not.toMatch(
        /<h[1-6]\b[^>]*\bid="[^"]*-amp-[^"]*"/i,
      );
      expect(homeSections, `${label} double-escaped aria-label`).not.toMatch(
        /\baria-label="[^"]*&amp;amp;[^"]*"/i,
      );
    }

    expect(enHome).toContain('id="showcase"');
    expect(enHome).toContain('id="philosophy"');
    expect(enHome).toContain('id="mcp"');
    expect(enHome).toContain('id="install"');
    expect(enHome).not.toContain('design/missing-alt-text');
    expect(enHome).not.toContain('aria-label="Inquest rule groups"');
  });

  it('keeps Tailwind v4 @layer utilities clean of unlayered .iq-widget resets and trailing .vp-doc overrides', () => {
    const cssFiles = walkFiles(path.join(DIST_DIR, 'assets')).filter(
      (file) => path.basename(file).startsWith('style.') && file.endsWith('.css'),
    );
    expect(cssFiles.length).toBeGreaterThan(0);

    for (const cssFile of cssFiles) {
      const css = fs.readFileSync(cssFile, 'utf8');
      const rel = path.relative(SITE_ROOT, cssFile);
      const baseLayerIdx = css.indexOf('@layer __vitepress_base{');
      const utilitiesLayerIdx = css.indexOf('@layer utilities{');

      expect(css, `${rel} should not emit unlayered .iq-widget rules`).not.toMatch(/\.iq-widget\b/);
      expect(baseLayerIdx, `${rel} missing @layer __vitepress_base`).toBeGreaterThanOrEqual(0);
      expect(utilitiesLayerIdx, `${rel} missing @layer utilities`).toBeGreaterThan(baseLayerIdx);

      const afterUtilities = css.slice(utilitiesLayerIdx);
      const trailingVpDocSelectors = [...afterUtilities.matchAll(/\.vp-doc[^{]*/g)].map((match) =>
        match[0].trim(),
      );
      expect(
        trailingVpDocSelectors.filter((selector) => selector !== '.vp-doc :not(pre)>code'),
        `${rel} unexpected .vp-doc rules after @layer utilities`,
      ).toEqual([]);
      expect(afterUtilities, `${rel} missing .bg-primary utility`).toContain('.bg-primary{');
      expect(afterUtilities, `${rel} missing .text-primary-foreground utility`).toContain(
        '.text-primary-foreground{',
      );
    }
  });

  it('sets active sidebar aria-current="page" and exact prev/next pager links on all 6 directory-index pages', () => {
    const cases: ReadonlyArray<{
      route: string;
      activeHref: string;
      prevHref: string | undefined;
      nextHref: string | undefined;
    }> = [
      {
        route: '/docs',
        activeHref: '/docs/',
        prevHref: undefined,
        nextHref: '/docs/installation',
      },
      {
        route: '/docs/rules',
        activeHref: '/docs/rules/',
        prevHref: '/docs/workflows/geo',
        nextHref: '/docs/rules/hard-defects',
      },
      {
        route: '/docs/mcp',
        activeHref: '/docs/mcp/',
        prevHref: '/docs/rules/slop',
        nextHref: '/docs/mcp/installation',
      },
      {
        route: '/zh-cn/docs',
        activeHref: '/zh-cn/docs/',
        prevHref: undefined,
        nextHref: '/zh-cn/docs/installation',
      },
      {
        route: '/zh-cn/docs/rules',
        activeHref: '/zh-cn/docs/rules/',
        prevHref: '/zh-cn/docs/workflows/geo',
        nextHref: '/zh-cn/docs/rules/hard-defects',
      },
      {
        route: '/zh-cn/docs/mcp',
        activeHref: '/zh-cn/docs/mcp/',
        prevHref: '/zh-cn/docs/rules/slop',
        nextHref: '/zh-cn/docs/mcp/installation',
      },
    ];

    for (const item of cases) {
      const html = fs.readFileSync(resolveHtmlTarget(item.route), 'utf8');
      expect(html, `${item.route} active sidebar link`).toContain(
        `href="${item.activeHref}" aria-current="page"`,
      );

      const pagerSection = html.match(/<nav class="prev-next"[\s\S]*?<\/nav>/)?.[0] ?? '';
      expect(pagerSection, `${item.route} missing prev-next nav`).not.toBe('');

      const prevHref = pagerSection.match(
        /class="[^"]*pager-link prev[^"]*"[^>]*href="([^"]+)"/,
      )?.[1];
      const nextHref = pagerSection.match(
        /class="[^"]*pager-link next[^"]*"[^>]*href="([^"]+)"/,
      )?.[1];
      expect(prevHref, `${item.route} prev pager`).toBe(item.prevHref);
      expect(nextHref, `${item.route} next pager`).toBe(item.nextHref);
    }
  });
});

describe('llms.txt and llms-full.txt corpora', () => {
  it('expands all Vue components and containers, covering all 22 rule IDs and 19 MCP tools with zero leaks', () => {
    const llmsIndex = readDistFile('llms.txt');
    const llmsFull = readDistFile('llms-full.txt');
    const combined = `${llmsIndex}\n${llmsFull}`;

    expect(llmsIndex).toContain('# Inquest');
    expect(llmsIndex).toContain('https://inquest.judexlabs.com/llms-full.txt');
    expect(llmsIndex).toContain('https://inquest.judexlabs.com/');
    expect(llmsIndex).toContain('https://inquest.judexlabs.com/docs');
    expect(llmsIndex).toContain('https://judexlabs.com/privacy/inquest');
    expect(llmsIndex).toContain('https://judexlabs.com/');
    expect(llmsIndex).toContain('https://remand.judexlabs.com');
    expect(llmsIndex).toContain('https://docket.judexlabs.com');
    expect(llmsIndex).toContain('https://github.com/judexlabs/inquest');

    const leakedTagPattern =
      /<\/?(?:Docs[A-Za-z]+|Aside|ProductVersion|UpstreamCount|RuleIndexTable|ShowcaseInstrument|HarnessInstaller|ChromeStoreCard|PricingTiers|Tabs|TabItem|Card|CardGrid|Steps|Badge)\b/;

    for (const [label, content] of [
      ['llms.txt', llmsIndex],
      ['llms-full.txt', llmsFull],
    ] as const) {
      const outsideFences = stripFencedCodeBlocks(content);

      expect(outsideFences, `${label} leaked Vue/MDX tag`).not.toMatch(leakedTagPattern);
      expect(outsideFences, `${label} leaked raw container fence`).not.toMatch(/^:::/m);
    }

    expect(INQUEST_SITE_DATA.rules).toHaveLength(22);
    for (const rule of INQUEST_SITE_DATA.rules) {
      expect(llmsFull, `llms-full.txt missing rule ${rule.id}`).toContain(rule.id);
    }

    expect(INQUEST_SITE_DATA.mcpTools).toHaveLength(19);
    for (const tool of INQUEST_SITE_DATA.mcpTools) {
      expect(llmsFull, `llms-full.txt missing MCP tool ${tool.name}`).toContain(tool.name);
    }

    expect(combined).toContain('https://inquest.judexlabs.com/docs/workflows/seo');
    expect(combined).toContain('https://inquest.judexlabs.com/docs/workflows/geo');
    expect(combined).not.toContain('/docs/workflows/seo-geo');
    expect(combined).toContain('https://inquest.judexlabs.com/docs/rules/');
    expect(llmsFull).toContain('](/docs/rules/');
  });
});

describe('dual licensing, link scoping, hygiene, and internal link integrity', () => {
  it('ships CC BY 4.0 in root LICENSE-DOCS and reserves trademarks in NOTICE', () => {
    const licenseDocs = fs.readFileSync(path.join(REPO_ROOT, 'LICENSE-DOCS'), 'utf8');
    const notice = fs.readFileSync(path.join(REPO_ROOT, 'NOTICE'), 'utf8');

    expect(licenseDocs).toContain('Attribution 4.0 International');
    expect(notice).toMatch(/trademarks?.*All rights in these marks\s+are reserved/is);
    expect(notice).toContain('MIT');
    expect(notice).toContain('CC BY 4.0');
    expect(notice).toContain('OFL-1.1');
  });

  it('has canonical privacy URLs, zero /docs/inquest or /inquest/quick-start hrefs, zero <select>, zero api/versions, and zero forbidden/local tokens', () => {
    const sharedTokens = loadSharedForbiddenTokens();
    expect(sharedTokens.length).toBeGreaterThanOrEqual(11);
    const forbiddenTokens = [...LOCAL_HYGIENE_NEEDLES, ...sharedTokens];

    const sourceFiles = [
      ...['.vitepress', 'src', 'public', 'docs', 'zh-cn'].flatMap((dir) =>
        walkFiles(path.join(SITE_ROOT, dir)),
      ),
      ...[
        'index.md',
        '404.md',
        'package.json',
        'tsconfig.json',
        'vite.config.ts',
        'wrangler.jsonc',
      ].map((name) => path.join(SITE_ROOT, name)),
    ].filter((file) => {
      const normalized = file.replaceAll(path.sep, '/');
      if (normalized.includes('/.vitepress/cache/') || normalized.includes('/.vitepress/dist/')) {
        return false;
      }
      const ext = path.extname(file);
      return TEXT_EXTENSIONS.has(ext) && (ext !== '' || path.basename(file) === '_headers');
    });

    const distFiles = walkFiles(DIST_DIR).filter((file) =>
      ['.html', '.txt', '.xml', '.js', '.css'].includes(path.extname(file)),
    );

    const violations: string[] = [];
    let canonicalPrivacyLinkCount = 0;

    for (const file of [...sourceFiles, ...distFiles]) {
      const content = fs.readFileSync(file, 'utf8');
      const rel = path.relative(REPO_ROOT, file).replaceAll(path.sep, '/');

      if (file.endsWith('.html')) {
        for (const match of content.matchAll(/\bhref="([^"]*)"/gi)) {
          const href = match[1] ?? '';

          if (href.includes('/docs/inquest') || href.includes('/inquest/quick-start')) {
            violations.push(`${rel}: forbidden href "${href}"`);
          }

          if (href.includes('privacy/inquest')) {
            const baseUrl = href.split('#')[0] ?? '';
            if (ALLOWED_PRIVACY_URLS.has(baseUrl)) {
              canonicalPrivacyLinkCount += 1;
            } else {
              violations.push(`${rel}: non-canonical privacy href "${href}"`);
            }
          }
        }
        if (/<select\b/i.test(content)) {
          violations.push(`${rel}: contains OS-native <select>`);
        }
      }

      if (sourceFiles.includes(file)) {
        if (content.includes('api/versions')) {
          violations.push(`${rel}: contains "api/versions"`);
        }
        if (content.includes('versions-provider')) {
          violations.push(`${rel}: contains "versions-provider"`);
        }
      }

      for (const token of forbiddenTokens) {
        if (content.includes(token)) {
          violations.push(`${rel}: contains forbidden token "${token}"`);
        }
      }

      if (LOCAL_HOME_PATH_RE.test(content)) {
        violations.push(`${rel}: contains local filesystem home path`);
      }
    }

    for (const corpus of ['llms.txt', 'llms-full.txt'] as const) {
      const text = readDistFile(corpus);
      if (text.includes('/docs/inquest')) {
        violations.push(`${corpus}: contains "/docs/inquest"`);
      }
      if (text.includes('/inquest/quick-start')) {
        violations.push(`${corpus}: contains "/inquest/quick-start"`);
      }

      for (const match of text.matchAll(
        /(?:https?:\/\/[^\s)>\]"']+|(?<![\w./-])\/(?:zh-cn\/)?privacy\/inquest[^\s)>\]"']*)/g,
      )) {
        const rawUrl = (match[0] ?? '').replace(/[)>.,;:"']+$/, '');
        if (!rawUrl.includes('privacy/inquest')) {
          continue;
        }
        const baseUrl = rawUrl.split('#')[0] ?? '';
        if (!ALLOWED_PRIVACY_URLS.has(baseUrl)) {
          violations.push(`${corpus}: non-canonical privacy URL "${rawUrl}"`);
        }
      }
    }

    expect(canonicalPrivacyLinkCount).toBeGreaterThan(0);
    expect(violations).toEqual([]);
  });

  it('resolves every internal <a href="/..."> and #fragment across all 46 canonical HTML pages', () => {
    const idCache = new Map<string, Set<string>>();
    const issues: string[] = [];

    for (const route of ALL_CANONICAL_ROUTES) {
      const file = resolveHtmlTarget(route);
      const html = fs.readFileSync(file, 'utf8');

      for (const match of html.matchAll(/<a\b[^>]*\bhref="(#[^"]*)"/gi)) {
        const rawHref = match[1] ?? '';
        const hash = decodeURIComponent(rawHref.slice(1));

        if (hash.length > 0 && !getIdsFromFile(file, idCache).has(hash)) {
          issues.push(`${route}: broken same-page anchor "${rawHref}"`);
        }
      }

      for (const match of html.matchAll(/<a\b[^>]*\bhref="(\/(?!\/)[^"]*)"/gi)) {
        const rawHref = match[1] ?? '';
        const [pathname = '', rawHash] = rawHref.split('#');
        const cleanPath = pathname.split('?')[0] ?? '';

        if (STATIC_EXTENSIONS.has(path.extname(cleanPath)) || cleanPath.startsWith('/assets/')) {
          const assetFile = path.join(DIST_DIR, cleanPath.replace(/^\/+/, ''));

          if (!fs.existsSync(assetFile)) {
            issues.push(`${route}: missing static target "${rawHref}"`);
          }

          continue;
        }

        const targetFile = resolveHtmlTarget(cleanPath);

        if (!fs.existsSync(targetFile)) {
          issues.push(`${route}: broken internal link "${rawHref}"`);
          continue;
        }

        if (rawHash !== undefined && rawHash.length > 0) {
          const hash = decodeURIComponent(rawHash);

          if (!getIdsFromFile(targetFile, idCache).has(hash)) {
            issues.push(`${route}: broken internal anchor "${rawHref}"`);
          }
        }
      }
    }

    expect(issues).toEqual([]);
  });
});
