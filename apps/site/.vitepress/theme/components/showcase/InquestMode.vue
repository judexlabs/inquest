<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue';
import { getShowcaseDefects, getShowcaseUiCopy } from '../../../../src/data/showcase-copy.ts';
import { THEME_PRESETS, type ShowcaseDefect } from '../../../../src/data/showcase-fixtures.ts';
import type { Locale } from '../../../../src/i18n/locales.ts';
import MockCheckoutPage from './MockCheckoutPage.vue';

const props = defineProps<{
  locale: Locale;
  prefersReducedMotion?: boolean;
}>();

const defaultPreset = THEME_PRESETS[0];
if (!defaultPreset) {
  throw new Error('THEME_PRESETS must include a default preset.');
}

const SCAN_DURATION_MS = 450;

const defectsVisible = ref(true);
const scanning = ref(false);
const focusedDefectId = ref<string | null>(null);
let scanTimer: ReturnType<typeof setTimeout> | undefined;

const ui = computed(() => getShowcaseUiCopy(props.locale).inquest);
const defects = computed(() => getShowcaseDefects(props.locale));
const focusedDefect = computed<ShowcaseDefect | null>(
  () => defects.value.find((defect) => defect.id === focusedDefectId.value) ?? null,
);

function clearPendingTimer(): void {
  if (scanTimer !== undefined) {
    clearTimeout(scanTimer);
    scanTimer = undefined;
  }
}

onBeforeUnmount(clearPendingTimer);

function resolvesReducedMotion(): boolean {
  if (props.prefersReducedMotion !== undefined) {
    return props.prefersReducedMotion;
  }
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function handleClear(): void {
  clearPendingTimer();
  scanning.value = false;
  defectsVisible.value = false;
  focusedDefectId.value = null;
}

function handleRunInquest(): void {
  clearPendingTimer();
  if (resolvesReducedMotion()) {
    scanning.value = false;
    defectsVisible.value = true;
    return;
  }

  scanning.value = true;
  defectsVisible.value = false;
  scanTimer = setTimeout(() => {
    scanning.value = false;
    defectsVisible.value = true;
    scanTimer = undefined;
  }, SCAN_DURATION_MS);
}

function handleFocusDefect(id: string): void {
  clearPendingTimer();
  scanning.value = false;
  defectsVisible.value = true;
  focusedDefectId.value = id;
}

function findingRowClass(defect: ShowcaseDefect): string {
  const focused = focusedDefectId.value === defect.id;
  const isVeto = defect.severity === 'veto';
  if (!focused) {
    return 'border-border bg-background hover:bg-muted/50';
  }
  return isVeto ? 'border-destructive/50 bg-destructive/10' : 'border-warning/50 bg-warning/10';
}
</script>

<template>
  <div class="grid min-w-0 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px]">
    <div class="min-w-0 p-4 sm:p-5">
      <MockCheckoutPage
        :locale="props.locale"
        mode="inquest"
        :defects-visible="defectsVisible"
        :focused-defect-id="focusedDefectId"
        :scanning="scanning"
        :pinned-probe-id="null"
        :hovered-probe-id="null"
        :theme-preset="defaultPreset"
        :comparing-original="false"
        :fixed-layout="false"
        @focus-defect="handleFocusDefect"
      />
    </div>

    <aside
      :aria-label="ui.panelAria"
      class="flex min-w-0 flex-col gap-4 border-t border-solid border-border bg-muted/30 p-4 lg:border-t-0 lg:border-l"
    >
      <div class="flex flex-col gap-2 border-b border-solid border-border pb-3">
        <div class="flex items-center justify-between gap-2">
          <span class="font-mono text-xs font-medium text-muted-foreground uppercase">
            {{ ui.verdictHeading }}
          </span>
          <span class="font-mono text-xs text-muted-foreground tabular-nums">
            {{ ui.msAndRules }}
          </span>
        </div>
        <p
          data-testid="inquest-verdict"
          aria-live="polite"
          class="font-mono text-sm font-semibold tabular-nums"
        >
          <span v-if="scanning" class="text-foreground">{{ ui.scanning }}</span>
          <span v-else-if="defectsVisible" class="text-foreground">
            <span class="text-destructive">{{ ui.vetoLabel }}</span>
            <span class="text-muted-foreground"> · </span>
            <span class="text-warning">{{ ui.warnLabel }}</span>
          </span>
          <span v-else class="text-muted-foreground">{{ ui.cleared }}</span>
        </p>
      </div>

      <div class="flex flex-wrap gap-2">
        <button
          type="button"
          class="inline-flex h-8 flex-1 cursor-pointer items-center justify-center rounded-md border border-solid border-transparent bg-primary px-3 text-xs font-medium text-primary-foreground transition-colors hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          @click="handleRunInquest"
        >
          {{ ui.runButton }}
        </button>
        <button
          type="button"
          class="inline-flex h-8 cursor-pointer items-center justify-center rounded-md border border-solid border-border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          @click="handleClear"
        >
          {{ ui.clearButton }}
        </button>
      </div>

      <div class="flex flex-col gap-2">
        <button
          v-for="defect in defects"
          :key="defect.id"
          type="button"
          :aria-pressed="focusedDefectId === defect.id ? 'true' : 'false'"
          class="flex min-h-[44px] w-full cursor-pointer flex-col gap-1 rounded-lg border border-solid px-3 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          :class="findingRowClass(defect)"
          @click="handleFocusDefect(defect.id)"
        >
          <div class="flex w-full items-center justify-between gap-2">
            <div class="flex min-w-0 items-center gap-2">
              <span
                class="judex-badge judex-tabular h-5 shrink-0 rounded-md px-1.5"
                :data-badge-variant="defect.severity === 'veto' ? 'danger' : 'caution'"
              >
                #{{ defect.badgeNumber }}
              </span>
              <span class="truncate font-mono text-xs font-medium text-foreground">
                {{ defect.id }}
              </span>
            </div>
            <span
              class="shrink-0 font-mono text-xs font-semibold uppercase"
              :class="defect.severity === 'veto' ? 'text-destructive' : 'text-warning'"
            >
              {{ defect.severity === 'veto' ? ui.vetoBadge : ui.warnBadge }}
            </span>
          </div>
          <span class="font-mono text-xs text-muted-foreground tabular-nums">
            {{ defect.measurement }}
          </span>
        </button>
      </div>

      <div
        v-if="focusedDefect"
        class="flex flex-col gap-2 rounded-lg border border-solid border-border bg-background p-3.5"
      >
        <div class="flex items-baseline justify-between gap-2">
          <span class="text-xs font-semibold text-foreground">{{ focusedDefect.title }}</span>
          <span class="font-mono text-xs text-muted-foreground tabular-nums">
            #{{ focusedDefect.badgeNumber }}
          </span>
        </div>
        <p class="text-xs leading-relaxed text-muted-foreground">{{ focusedDefect.summary }}</p>
        <code class="block truncate font-mono text-xs text-foreground">
          {{ focusedDefect.selector }}
        </code>
        <a
          :href="focusedDefect.standardUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="mt-1 inline-flex w-fit items-center gap-1 font-mono text-xs font-medium text-foreground underline underline-offset-4 transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {{ focusedDefect.standardLabel }} ↗<span class="judex-sr-only">
            {{ ui.externalHint }}</span
          >
        </a>
      </div>
      <p v-else class="text-xs text-muted-foreground">{{ ui.emptyHint }}</p>
    </aside>
  </div>
</template>
