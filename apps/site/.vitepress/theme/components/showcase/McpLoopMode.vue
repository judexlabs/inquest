<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue';
import { getMcpLoopSteps, getShowcaseUiCopy } from '../../../../src/data/showcase-copy.ts';
import { THEME_PRESETS } from '../../../../src/data/showcase-fixtures.ts';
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

const steps = computed(() => getMcpLoopSteps(props.locale));
const ui = computed(() => getShowcaseUiCopy(props.locale).mcp);

const activeStepId = ref('inspect');
const scanning = ref(false);
let scanTimer: ReturnType<typeof setTimeout> | undefined;

const activeStep = computed(() => {
  const fallback = steps.value[0];
  if (!fallback) {
    throw new Error('MCP_LOOP_STEPS must include at least one step.');
  }
  return steps.value.find((step) => step.id === activeStepId.value) ?? fallback;
});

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

function handleSelectStep(stepId: string): void {
  clearPendingTimer();
  activeStepId.value = stepId;

  if (stepId === 'verify' && !resolvesReducedMotion()) {
    scanning.value = true;
    scanTimer = setTimeout(() => {
      scanning.value = false;
      scanTimer = undefined;
    }, SCAN_DURATION_MS);
  } else {
    scanning.value = false;
  }
}

function stepToneClass(tone: 'veto' | 'warn' | 'pass', isActive: boolean): string {
  if (!isActive) return 'text-muted-foreground';
  if (tone === 'pass') return scanning.value ? 'text-muted-foreground' : 'text-foreground';
  return tone === 'warn' ? 'text-warning' : 'text-destructive';
}

const verdictToneClass = computed(() => {
  if (scanning.value) return 'text-foreground';
  if (activeStep.value.verdictTone === 'pass') return 'text-success';
  return activeStep.value.verdictTone === 'warn' ? 'text-warning' : 'text-destructive';
});
</script>

<template>
  <div class="grid min-w-0 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px]">
    <div class="min-w-0 p-4 sm:p-5">
      <MockCheckoutPage
        :locale="props.locale"
        mode="mcp"
        :defects-visible="activeStep.defectsVisible"
        :focused-defect-id="null"
        :scanning="scanning"
        :pinned-probe-id="null"
        :hovered-probe-id="null"
        :theme-preset="defaultPreset"
        :comparing-original="false"
        :fixed-layout="activeStep.fixedLayout"
      />
    </div>

    <aside
      :aria-label="ui.panelAria"
      class="flex min-w-0 flex-col gap-4 border-t border-solid border-border bg-muted/30 p-4 lg:border-t-0 lg:border-l"
    >
      <div class="flex flex-col gap-2">
        <span class="font-mono text-xs font-medium text-muted-foreground uppercase">
          {{ ui.heading }}
        </span>
        <div class="flex flex-col gap-2">
          <button
            v-for="step in steps"
            :key="step.id"
            type="button"
            :aria-pressed="step.id === activeStep.id ? 'true' : 'false'"
            class="flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-2 rounded-lg border border-solid px-3 py-2 text-left font-mono text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            :class="
              step.id === activeStep.id
                ? 'border-foreground bg-background font-semibold text-foreground'
                : 'border-border bg-background/70 text-muted-foreground hover:bg-muted/50 hover:text-foreground'
            "
            @click="handleSelectStep(step.id)"
          >
            <span class="tabular-nums">0{{ step.stepNumber }} {{ step.label }}</span>
            <span
              class="text-xs uppercase"
              :class="stepToneClass(step.verdictTone, step.id === activeStep.id)"
            >
              {{ step.id === activeStep.id ? ui.activeBadge : ui.stepBadge }}
            </span>
          </button>
        </div>
      </div>

      <section class="flex flex-col gap-2 border-t border-solid border-border pt-3">
        <p class="font-mono text-xs font-medium text-foreground">{{ activeStep.toolCall }}</p>
        <p class="text-xs leading-relaxed text-muted-foreground">{{ activeStep.summary }}</p>
        <p
          data-testid="mcp-verdict"
          aria-live="polite"
          class="rounded-lg border border-solid border-border bg-background px-3 py-2 font-mono text-xs font-semibold tabular-nums"
          :class="verdictToneClass"
        >
          {{ scanning ? ui.scanning : activeStep.verdictLabel }}
        </p>
      </section>

      <pre
        class="overflow-x-auto rounded-lg border border-solid border-border bg-background p-3 font-mono text-xs leading-relaxed break-words whitespace-pre-wrap text-foreground"
        >{{ activeStep.codeSnippet }}</pre>
    </aside>
  </div>
</template>
