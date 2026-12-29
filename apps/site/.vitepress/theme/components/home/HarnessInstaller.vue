<script setup lang="ts">
import { Check, Copy } from 'lucide-vue-next';
import { useData } from 'vitepress';
import { computed, onBeforeUnmount, ref, useId, type ComponentPublicInstance } from 'vue';
import { SITE_CONFIG } from '../../../../src/config/site.ts';
import {
  HARNESS_INSTALL_TABS,
  UNIVERSAL_INSTALL_PROMPT,
  type HarnessInstallTab,
} from '../../../../src/data/harness-install.ts';
import { getCommonDictionary } from '../../../../src/i18n/dictionaries/common.ts';
import { getInquestDictionary } from '../../../../src/i18n/dictionaries/inquest.ts';
import type { Locale } from '../../../../src/i18n/locales.ts';

const props = withDefaults(
  defineProps<{
    locale?: Locale;
    packageStatus?: 'unpublished' | 'published';
  }>(),
  {
    packageStatus: 'published',
  },
);

const { lang } = useData();
const baseId = useId();
const resolvedLocale = computed<Locale>(
  () => props.locale ?? (lang.value.toLowerCase().startsWith('zh') ? 'zh-cn' : 'en'),
);

const common = computed(() => getCommonDictionary(resolvedLocale.value));
const dict = computed(() => getInquestDictionary(resolvedLocale.value).installer);

const defaultTabId: HarnessInstallTab['id'] = HARNESS_INSTALL_TABS[0]?.id ?? 'antigravity';
const activeTabId = ref<HarnessInstallTab['id']>(defaultTabId);
const tabButtonRefs = ref<Array<HTMLButtonElement | null>>([]);
const copyState = ref<Record<string, 'copied' | 'error'>>({});
const resetTimers = new Map<string, ReturnType<typeof setTimeout>>();

function clearAllCopyTimers(): void {
  for (const timer of resetTimers.values()) {
    clearTimeout(timer);
  }
  resetTimers.clear();
}

function resetCopyState(): void {
  clearAllCopyTimers();
  copyState.value = {};
}

onBeforeUnmount(clearAllCopyTimers);

function toDomId(kind: 'tab' | 'panel', tabId: HarnessInstallTab['id']): string {
  return `${baseId}-${kind}-${tabId}`;
}

function setTabButtonRef(el: Element | ComponentPublicInstance | null, index: number): void {
  tabButtonRefs.value[index] = el instanceof HTMLButtonElement ? el : null;
}

function selectTab(tabId: HarnessInstallTab['id']): void {
  if (activeTabId.value !== tabId) {
    activeTabId.value = tabId;
    resetCopyState();
  }
}

function onTabKeyDown(event: KeyboardEvent, index: number): void {
  const count = HARNESS_INSTALL_TABS.length;
  if (count === 0) return;

  let nextIndex = index;
  if (event.key === 'ArrowRight') {
    nextIndex = (index + 1) % count;
  } else if (event.key === 'ArrowLeft') {
    nextIndex = (index - 1 + count) % count;
  } else if (event.key === 'Home') {
    nextIndex = 0;
  } else if (event.key === 'End') {
    nextIndex = count - 1;
  } else {
    return;
  }

  event.preventDefault();
  const nextTab = HARNESS_INSTALL_TABS[nextIndex];
  if (nextTab !== undefined) {
    selectTab(nextTab.id);
    tabButtonRefs.value[nextIndex]?.focus();
  }
}

async function copyText(key: string, text: string): Promise<void> {
  const existing = resetTimers.get(key);
  if (existing !== undefined) {
    clearTimeout(existing);
  }

  try {
    await navigator.clipboard.writeText(text);
    copyState.value = { ...copyState.value, [key]: 'copied' };
  } catch {
    copyState.value = { ...copyState.value, [key]: 'error' };
  }

  const timer = setTimeout(() => {
    const next = { ...copyState.value };
    delete next[key];
    copyState.value = next;
    resetTimers.delete(key);
  }, 1800);
  resetTimers.set(key, timer);
}

function resolveCopyLabel(key: string, defaultLabel: string): string {
  const state = copyState.value[key];
  if (state === 'copied') return common.value.copy.copied;
  if (state === 'error') return common.value.copy.error;
  return defaultLabel;
}

function getTabNote(tabId: HarnessInstallTab['id']): string | undefined {
  const copy = dict.value.tabs[tabId];
  return 'note' in copy ? copy.note : undefined;
}

function getSecondaryLabel(tab: HarnessInstallTab): string | undefined {
  const copy = dict.value.tabs[tab.id];
  return 'secondaryLabel' in copy ? copy.secondaryLabel : tab.secondaryLabel;
}

function getConfigLabel(tab: HarnessInstallTab): string | undefined {
  const copy = dict.value.tabs[tab.id];
  return 'configLabel' in copy ? copy.configLabel : tab.configLabel;
}
</script>

<template>
  <div data-testid="harness-installer" class="flex flex-col gap-5">
    <div class="flex flex-col gap-3 rounded-xl border border-solid border-border bg-card p-5">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="min-w-0">
          <h4 class="text-sm font-semibold text-foreground">{{ dict.universalTitle }}</h4>
          <p class="mt-0.5 text-xs text-muted-foreground">{{ dict.universalDescription }}</p>
        </div>
        <button
          type="button"
          class="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-solid border-border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          @click="copyText('universal', UNIVERSAL_INSTALL_PROMPT)"
        >
          <Check v-if="copyState['universal'] === 'copied'" class="size-3.5" aria-hidden="true" />
          <Copy v-else class="size-3.5" aria-hidden="true" />
          <span>{{ resolveCopyLabel('universal', dict.copyPrompt) }}</span>
        </button>
      </div>

      <pre
        class="overflow-x-auto rounded-lg border border-solid border-border bg-muted/40 p-3.5 font-mono text-xs leading-relaxed break-words whitespace-pre-wrap text-foreground"
      ><code>{{ UNIVERSAL_INSTALL_PROMPT }}</code></pre>
    </div>

    <div
      class="overflow-hidden rounded-xl border border-solid border-border bg-card text-card-foreground"
    >
      <div class="border-b border-solid border-border bg-muted/40 px-2 py-1.5 sm:px-3">
        <div
          role="tablist"
          :aria-label="dict.tabsAria"
          class="flex max-w-full flex-wrap justify-start gap-1"
        >
          <button
            v-for="(tab, index) in HARNESS_INSTALL_TABS"
            :id="toDomId('tab', tab.id)"
            :key="tab.id"
            :ref="(el) => setTabButtonRef(el, index)"
            type="button"
            role="tab"
            :aria-selected="activeTabId === tab.id ? 'true' : 'false'"
            :aria-controls="toDomId('panel', tab.id)"
            :tabindex="activeTabId === tab.id ? 0 : -1"
            class="h-7 cursor-pointer rounded-md border border-solid px-2.5 font-mono text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            :class="
              activeTabId === tab.id
                ? 'border-border bg-background text-foreground'
                : 'border-transparent bg-transparent text-muted-foreground hover:text-foreground'
            "
            @click="selectTab(tab.id)"
            @keydown="onTabKeyDown($event, index)"
          >
            {{ dict.tabs[tab.id].label }}
          </button>
        </div>
      </div>

      <div
        v-for="tab in HARNESS_INSTALL_TABS"
        v-show="activeTabId === tab.id"
        :id="toDomId('panel', tab.id)"
        :key="tab.id"
        role="tabpanel"
        :aria-labelledby="toDomId('tab', tab.id)"
        class="flex flex-col gap-4 p-4 pt-5 sm:p-5 sm:pt-6"
      >
        <div class="flex flex-col gap-2">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <span class="font-mono text-xs font-medium text-muted-foreground">
              {{ dict.installCommandPrefix }}{{ dict.tabs[tab.id].label }}
            </span>
            <button
              type="button"
              class="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-solid border-border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              @click="copyText(`cmd-${tab.id}`, tab.command)"
            >
              <Check
                v-if="copyState[`cmd-${tab.id}`] === 'copied'"
                class="size-3.5"
                aria-hidden="true"
              />
              <Copy v-else class="size-3.5" aria-hidden="true" />
              <span>{{ resolveCopyLabel(`cmd-${tab.id}`, dict.copyCommand) }}</span>
            </button>
          </div>
          <pre
            tabindex="0"
            role="region"
            :aria-label="`${dict.tabs[tab.id].label}${dict.commandRegionSuffix}`"
            class="overflow-x-auto rounded-lg border border-solid border-border bg-muted/40 p-3.5 font-mono text-xs leading-relaxed text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
          ><code>{{ tab.command }}</code></pre>
          <p v-if="getTabNote(tab.id)" class="text-xs leading-relaxed text-muted-foreground">
            {{ getTabNote(tab.id) }}
          </p>
        </div>

        <div
          v-if="tab.secondaryCommand"
          class="flex flex-col gap-2 border-t border-solid border-border pt-4"
        >
          <div class="flex flex-wrap items-center justify-between gap-3">
            <span class="font-mono text-xs font-medium text-muted-foreground">
              {{ getSecondaryLabel(tab) }}
            </span>
            <button
              type="button"
              class="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-solid border-border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              @click="copyText(`sec-${tab.id}`, tab.secondaryCommand)"
            >
              <Check
                v-if="copyState[`sec-${tab.id}`] === 'copied'"
                class="size-3.5"
                aria-hidden="true"
              />
              <Copy v-else class="size-3.5" aria-hidden="true" />
              <span>{{ resolveCopyLabel(`sec-${tab.id}`, dict.copyFallback) }}</span>
            </button>
          </div>
          <pre
            tabindex="0"
            role="region"
            :aria-label="`${dict.tabs[tab.id].label}${dict.secondaryRegionSuffix}`"
            class="overflow-x-auto rounded-lg border border-solid border-border bg-muted/40 p-3.5 font-mono text-xs leading-relaxed text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
          ><code>{{ tab.secondaryCommand }}</code></pre>
        </div>

        <div
          v-if="tab.configSnippet"
          class="flex flex-col gap-2 border-t border-solid border-border pt-4"
        >
          <div class="flex flex-wrap items-center justify-between gap-3">
            <span class="font-mono text-xs font-medium text-muted-foreground">
              {{ getConfigLabel(tab) }}
            </span>
            <button
              type="button"
              class="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-solid border-border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              @click="copyText(`cfg-${tab.id}`, tab.configSnippet)"
            >
              <Check
                v-if="copyState[`cfg-${tab.id}`] === 'copied'"
                class="size-3.5"
                aria-hidden="true"
              />
              <Copy v-else class="size-3.5" aria-hidden="true" />
              <span>{{ resolveCopyLabel(`cfg-${tab.id}`, dict.copyJson) }}</span>
            </button>
          </div>
          <pre
            tabindex="0"
            role="region"
            :aria-label="`${dict.tabs[tab.id].label}${dict.configRegionSuffix}`"
            class="overflow-x-auto rounded-lg border border-solid border-border bg-muted/40 p-3.5 font-mono text-xs leading-relaxed text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
          ><code>{{ tab.configSnippet }}</code></pre>
        </div>
      </div>

      <div
        class="border-t border-solid border-border bg-muted/40 px-4 py-3 font-mono text-xs leading-relaxed text-muted-foreground sm:px-5"
      >
        {{ dict.footerBeforeLoopback }}<code class="text-foreground">127.0.0.1</code
        >{{ dict.footerAfterLoopback
        }}<code class="text-foreground">~/.inquest/mcp-bridge.json</code
        >{{ dict.footerAfterBridge }}
      </div>
    </div>

    <aside
      v-if="props.packageStatus === 'unpublished'"
      :aria-label="dict.preReleaseAria"
      class="rounded-xl border border-solid border-warning/35 bg-warning/10 px-4 py-3.5 text-sm leading-relaxed text-foreground sm:px-5"
    >
      <span class="font-mono text-xs font-semibold tracking-[0.06em] text-warning uppercase">
        {{ dict.preReleaseLabel }}
      </span>
      <span class="mx-2 text-border" aria-hidden="true">·</span>
      <span class="text-muted-foreground">
        <code class="font-mono text-xs text-foreground">@judexlabs/inquest-mcp</code>
        {{ dict.preReleaseBeforeLink }}
        <a
          :href="SITE_CONFIG.mcpInstallFallbackUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="font-mono text-xs text-foreground underline underline-offset-4 transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          INSTALL.md
          <span class="judex-sr-only"> {{ common.nav.externalHint }}</span>
        </a>
        {{ dict.preReleaseAfterLink }}
      </span>
    </aside>
  </div>
</template>
