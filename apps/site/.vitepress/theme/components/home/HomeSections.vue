<script setup lang="ts">
import { ArrowRight } from 'lucide-vue-next';
import { useData } from 'vitepress';
import { computed } from 'vue';
import { SITE_CONFIG } from '../../../../src/config/site.ts';
import { INQUEST_SITE_DATA } from '../../../../src/data/site-data.ts';
import { getCommonDictionary } from '../../../../src/i18n/dictionaries/common.ts';
import { getInquestDictionary } from '../../../../src/i18n/dictionaries/inquest.ts';
import type { Locale } from '../../../../src/i18n/locales.ts';
import { toDocsPath } from '../../../../src/i18n/urls.ts';
import ShowcaseInstrument from '../showcase/ShowcaseInstrument.vue';
import ChromeStoreCard from './ChromeStoreCard.vue';
import HarnessInstaller from './HarnessInstaller.vue';
import PricingTiers from './PricingTiers.vue';

const { lang } = useData();
const locale = computed<Locale>(() => (lang.value.toLowerCase().startsWith('zh') ? 'zh-cn' : 'en'));
const dict = computed(() => getInquestDictionary(locale.value));
const common = computed(() => getCommonDictionary(locale.value));
const docsRulesHref = computed(() => toDocsPath('rules', locale.value));
const docsMcpToolsHref = computed(() => toDocsPath('mcp/tools', locale.value));
const ruleCount = INQUEST_SITE_DATA.rules.length;
const mcpToolCount = INQUEST_SITE_DATA.mcpTools.length;
</script>

<template>
  <div
    data-testid="home-sections"
    class="mx-auto flex w-full max-w-[80rem] flex-col px-6 sm:px-12 lg:px-16"
  >
    <section id="showcase" aria-labelledby="showcase-heading" class="scroll-mt-20 py-10 sm:py-14">
      <div class="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2
          id="showcase-heading"
          class="font-mono text-[0.6875rem] font-semibold tracking-[0.08em] text-muted-foreground uppercase"
        >
          {{ dict.showcase.heading }}
        </h2>
        <span class="font-mono text-xs text-muted-foreground">{{ dict.showcase.caption }}</span>
      </div>

      <ShowcaseInstrument :locale="locale" />
    </section>

    <section
      id="philosophy"
      aria-labelledby="philosophy-heading"
      class="scroll-mt-20 border-t border-solid border-border py-14 sm:py-16"
    >
      <div class="max-w-2xl">
        <h2
          id="philosophy-heading"
          class="text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-3xl"
        >
          {{ dict.philosophy.heading }}
        </h2>
      </div>

      <div class="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
        <article
          v-for="pillar in dict.philosophy.pillars"
          :key="pillar.index"
          class="flex flex-col gap-2 rounded-xl border border-solid border-border bg-card p-5 text-card-foreground"
        >
          <span class="font-mono text-xs font-medium text-muted-foreground tabular-nums">
            {{ pillar.index }}
          </span>
          <h3 class="text-base font-semibold tracking-[-0.01em] text-foreground">
            {{ pillar.title }}
          </h3>
          <p class="mt-1 text-sm leading-relaxed text-muted-foreground">
            {{ pillar.body }}
          </p>
        </article>
      </div>
    </section>

    <section
      id="mcp"
      aria-labelledby="mcp-heading"
      class="scroll-mt-20 border-t border-solid border-border py-14 sm:py-16"
    >
      <div class="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div class="max-w-2xl">
          <h2
            id="mcp-heading"
            class="text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-3xl"
          >
            {{ dict.mcpSection.heading }}
          </h2>
          <p class="mt-3 text-[0.9375rem] leading-relaxed text-muted-foreground">
            {{ dict.mcpSection.leadBeforeLink
            }}<a
              :href="SITE_CONFIG.mcpInstallUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="font-mono text-xs text-foreground underline underline-offset-4 transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >INSTALL.md<span class="judex-sr-only"> {{ common.nav.externalHint }}</span></a
            >{{ dict.mcpSection.leadAfterLink
            }}<code
              class="rounded-md border border-solid border-border bg-muted/50 px-1.5 py-0.5 font-mono text-xs text-foreground"
              >{{ dict.mcpSection.repoCode }}</code
            >{{ dict.mcpSection.leadSuffix }}
            <template v-if="locale === 'zh-cn'">
              查看完整
              <a
                :href="docsRulesHref"
                class="text-foreground underline underline-offset-4 transition-colors hover:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >{{ ruleCount }} 条规则参考</a
              >
              或
              <a
                :href="docsMcpToolsHref"
                class="text-foreground underline underline-offset-4 transition-colors hover:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >{{ mcpToolCount }} 个 MCP 工具</a
              >。
            </template>
            <template v-else>
              See all
              <a
                :href="docsRulesHref"
                class="text-foreground underline underline-offset-4 transition-colors hover:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >{{ ruleCount }} rules</a
              >
              and
              <a
                :href="docsMcpToolsHref"
                class="text-foreground underline underline-offset-4 transition-colors hover:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >{{ mcpToolCount }} MCP tools</a
              >.
            </template>
          </p>
        </div>

        <a
          :href="docsRulesHref"
          class="inline-flex min-h-8 shrink-0 items-center gap-1.5 text-sm font-medium whitespace-nowrap text-foreground underline-offset-4 transition-colors hover:text-muted-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <span>{{ dict.rules.docsLinkLabel }}</span>
          <ArrowRight class="size-3.5" aria-hidden="true" />
        </a>
      </div>

      <div class="mt-6">
        <HarnessInstaller :locale="locale" />
      </div>
    </section>

    <section
      id="install"
      aria-labelledby="install-heading"
      class="scroll-mt-20 border-t border-solid border-border py-14 sm:py-16"
    >
      <div class="max-w-2xl">
        <h2
          id="install-heading"
          class="text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-3xl"
        >
          {{ dict.install.heading }}
        </h2>
        <p class="mt-3 text-[0.9375rem] leading-relaxed text-muted-foreground">
          {{ dict.install.lead }}
        </p>
      </div>

      <div class="mt-6">
        <ChromeStoreCard :locale="locale" />
      </div>

      <div class="mt-12 border-t border-solid border-border pt-10">
        <h3 class="text-lg font-semibold tracking-[-0.01em] text-foreground">
          {{ dict.install.trajectoryHeading }}
        </h3>
        <PricingTiers :locale="locale" />
      </div>
    </section>
  </div>
</template>
