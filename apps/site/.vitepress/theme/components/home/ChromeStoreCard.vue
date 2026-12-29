<script setup lang="ts">
import { ArrowRight, ArrowUpRight } from 'lucide-vue-next';
import { useData } from 'vitepress';
import { computed } from 'vue';
import { SITE_CONFIG } from '../../../../src/config/site.ts';
import { INQUEST_SITE_DATA } from '../../../../src/data/site-data.ts';
import { getCommonDictionary } from '../../../../src/i18n/dictionaries/common.ts';
import { getInquestDictionary } from '../../../../src/i18n/dictionaries/inquest.ts';
import type { Locale } from '../../../../src/i18n/locales.ts';
import { toDocsPath } from '../../../../src/i18n/urls.ts';

const props = defineProps<{
  locale?: Locale;
}>();

const { lang } = useData();
const resolvedLocale = computed<Locale>(
  () => props.locale ?? (lang.value.toLowerCase().startsWith('zh') ? 'zh-cn' : 'en'),
);

const dict = computed(() => getInquestDictionary(resolvedLocale.value));
const common = computed(() => getCommonDictionary(resolvedLocale.value));
const chromeStore = INQUEST_SITE_DATA.chromeStore;
const isStoreLive = chromeStore.status === 'live' && typeof chromeStore.url === 'string';
const docsOverviewHref = computed(() => toDocsPath('', resolvedLocale.value));
const privacyHref = computed(() =>
  resolvedLocale.value === 'zh-cn'
    ? `${SITE_CONFIG.orgHomeUrl}/zh-cn/privacy/inquest`
    : SITE_CONFIG.privacyExtensionUrl,
);
</script>

<template>
  <div
    data-testid="chrome-store-card"
    class="flex flex-col overflow-hidden rounded-xl border border-solid border-border bg-card text-card-foreground"
  >
    <div class="flex flex-col gap-6 p-5 sm:p-6 md:flex-row md:items-center md:justify-between">
      <div>
        <h3 class="text-lg font-semibold tracking-[-0.01em] text-foreground">
          {{ dict.install.storeCardTitle }}
        </h3>
        <p class="mt-1 font-mono text-xs text-muted-foreground">
          {{ dict.install.storeCardSubtitle }}
        </p>

        <span
          class="judex-badge judex-tabular mt-4"
          :data-badge-variant="isStoreLive ? 'tip' : 'caution'"
        >
          {{ isStoreLive ? dict.install.liveBadge : dict.install.pendingBadge }}
        </span>
      </div>

      <a
        v-if="isStoreLive && chromeStore.url"
        :href="chromeStore.url"
        target="_blank"
        rel="noopener noreferrer"
        class="inline-flex min-h-10 shrink-0 items-center justify-center rounded-lg border border-solid border-transparent bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        {{ dict.install.addToChrome }}
        <span class="judex-sr-only"> {{ common.nav.externalHint }}</span>
      </a>
      <a
        v-else
        :href="SITE_CONFIG.repoUrl"
        target="_blank"
        rel="noopener noreferrer"
        class="inline-flex min-h-10 shrink-0 items-center justify-center rounded-lg border border-solid border-border bg-background px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        {{ dict.install.viewMcpOnGithub }}
        <span class="judex-sr-only"> {{ common.nav.externalHint }}</span>
      </a>
    </div>

    <div
      class="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-solid border-border bg-muted/30 px-5 py-3.5 text-sm sm:px-6"
    >
      <a
        :href="docsOverviewHref"
        class="inline-flex min-h-8 items-center gap-1 text-foreground transition-colors hover:text-muted-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <span>{{ dict.install.docsLink }}</span>
        <ArrowRight class="size-3.5" aria-hidden="true" />
      </a>
      <a
        :href="SITE_CONFIG.repoUrl"
        target="_blank"
        rel="noopener noreferrer"
        class="inline-flex min-h-8 items-center gap-1 text-muted-foreground transition-colors hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <span>{{ dict.install.githubLink }}</span>
        <ArrowUpRight class="size-3.5" aria-hidden="true" />
        <span class="judex-sr-only"> {{ common.nav.externalHint }}</span>
      </a>
      <a
        :href="privacyHref"
        target="_blank"
        rel="noopener noreferrer"
        class="inline-flex min-h-8 items-center gap-1 text-muted-foreground transition-colors hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <span>{{ dict.install.privacyLink }}</span>
        <ArrowUpRight class="size-3.5" aria-hidden="true" />
        <span class="judex-sr-only"> {{ common.nav.externalHint }}</span>
      </a>
    </div>
  </div>
</template>
