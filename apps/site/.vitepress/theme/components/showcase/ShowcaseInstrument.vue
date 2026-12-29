<script setup lang="ts">
import { useData } from 'vitepress';
import { computed, ref, useId, type ComponentPublicInstance } from 'vue';
import { getShowcaseUiCopy } from '../../../../src/data/showcase-copy.ts';
import type { ShowcaseModeId } from '../../../../src/data/showcase-fixtures.ts';
import type { Locale } from '../../../../src/i18n/locales.ts';
import JudexMark from '../JudexMark.vue';
import InquestMode from './InquestMode.vue';
import McpLoopMode from './McpLoopMode.vue';
import ProbeMode from './ProbeMode.vue';
import ThemeMode from './ThemeMode.vue';

const props = withDefaults(
  defineProps<{
    locale?: Locale;
    initialMode?: ShowcaseModeId;
    prefersReducedMotion?: boolean;
  }>(),
  {
    initialMode: 'inquest',
  },
);

const { lang } = useData();
const baseId = useId();
const resolvedLocale = computed<Locale>(
  () => props.locale ?? (lang.value.toLowerCase().startsWith('zh') ? 'zh-cn' : 'en'),
);

const activeMode = ref<ShowcaseModeId>(props.initialMode);
const tabButtonRefs = ref<Array<HTMLButtonElement | null>>([]);
const copy = computed(() => getShowcaseUiCopy(resolvedLocale.value));

function toDomId(kind: 'tab' | 'panel', modeId: ShowcaseModeId): string {
  return `${baseId}-${kind}-${modeId}`;
}

function setTabButtonRef(el: Element | ComponentPublicInstance | null, index: number): void {
  tabButtonRefs.value[index] = el instanceof HTMLButtonElement ? el : null;
}

function onTabKeyDown(event: KeyboardEvent, index: number): void {
  const modes = copy.value.modes;
  if (modes.length === 0) return;

  let nextIndex = index;
  if (event.key === 'ArrowRight') {
    nextIndex = (index + 1) % modes.length;
  } else if (event.key === 'ArrowLeft') {
    nextIndex = (index - 1 + modes.length) % modes.length;
  } else if (event.key === 'Home') {
    nextIndex = 0;
  } else if (event.key === 'End') {
    nextIndex = modes.length - 1;
  } else {
    return;
  }

  event.preventDefault();
  const nextMode = modes[nextIndex];
  if (nextMode !== undefined) {
    activeMode.value = nextMode.id;
    tabButtonRefs.value[nextIndex]?.focus();
  }
}
</script>

<template>
  <div
    data-testid="showcase-instrument"
    class="iq-widget relative my-6 w-full min-w-0 overflow-hidden rounded-xl border border-solid border-border bg-card text-card-foreground"
  >
    <div
      class="flex flex-wrap items-center justify-between gap-3 border-b border-solid border-border px-4 py-3"
    >
      <div class="flex min-w-0 items-center gap-3">
        <div class="flex shrink-0 items-center gap-2">
          <JudexMark :size="16" />
          <span
            class="font-mono text-xs font-medium tracking-wider text-muted-foreground uppercase"
          >
            Inquest
          </span>
        </div>
        <span aria-hidden="true" class="hidden h-3.5 w-px bg-border sm:inline-block" />
        <span
          class="truncate rounded-full border border-solid border-border bg-background px-3 py-1 font-mono text-xs text-muted-foreground"
        >
          localhost:3000/checkout
        </span>
      </div>

      <div
        class="flex shrink-0 items-center gap-2 font-mono text-xs text-muted-foreground tabular-nums"
      >
        <span>1280×800</span>
        <span aria-hidden="true" class="hidden text-border sm:inline">|</span>
        <span class="hidden sm:inline">{{ copy.desktop }}</span>
        <span class="sm:hidden">{{ copy.responsive }}</span>
      </div>
    </div>

    <div class="border-b border-solid border-border bg-muted/40 px-2 py-1.5 sm:px-3">
      <div
        role="tablist"
        :aria-label="copy.tabsAria"
        class="flex max-w-full flex-wrap justify-start gap-1"
      >
        <button
          v-for="(tab, index) in copy.modes"
          :id="toDomId('tab', tab.id)"
          :key="tab.id"
          :ref="(el) => setTabButtonRef(el, index)"
          type="button"
          role="tab"
          :aria-selected="activeMode === tab.id ? 'true' : 'false'"
          :aria-controls="toDomId('panel', tab.id)"
          :tabindex="activeMode === tab.id ? 0 : -1"
          class="h-7 cursor-pointer rounded-md border border-solid px-2 font-mono text-xs font-medium transition-colors sm:px-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          :class="
            activeMode === tab.id
              ? 'border-border bg-background text-foreground'
              : 'border-transparent bg-transparent text-muted-foreground hover:text-foreground'
          "
          @click="activeMode = tab.id"
          @keydown="onTabKeyDown($event, index)"
        >
          {{ tab.label }}
        </button>
      </div>
    </div>

    <div
      :id="toDomId('panel', activeMode)"
      role="tabpanel"
      :aria-labelledby="toDomId('tab', activeMode)"
    >
      <InquestMode
        v-if="activeMode === 'inquest'"
        :locale="resolvedLocale"
        :prefers-reduced-motion="props.prefersReducedMotion"
      />
      <ProbeMode v-else-if="activeMode === 'probe'" :locale="resolvedLocale" />
      <ThemeMode v-else-if="activeMode === 'theme'" :locale="resolvedLocale" />
      <McpLoopMode
        v-else
        :locale="resolvedLocale"
        :prefers-reduced-motion="props.prefersReducedMotion"
      />
    </div>
  </div>
</template>
