<script setup lang="ts">
import { computed, ref } from 'vue';
import { getProbeTargets, getShowcaseUiCopy } from '../../../../src/data/showcase-copy.ts';
import { THEME_PRESETS } from '../../../../src/data/showcase-fixtures.ts';
import type { Locale } from '../../../../src/i18n/locales.ts';
import MockCheckoutPage from './MockCheckoutPage.vue';

const props = defineProps<{
  locale: Locale;
}>();

const defaultPreset = THEME_PRESETS[0];
if (!defaultPreset) {
  throw new Error('THEME_PRESETS must include a default preset.');
}

const pinnedProbeId = ref('probe-heading');
const hoveredProbeId = ref<string | null>(null);

const ui = computed(() => getShowcaseUiCopy(props.locale).probe);
const targets = computed(() => getProbeTargets(props.locale));
const activeTarget = computed(() => {
  const activeId = hoveredProbeId.value ?? pinnedProbeId.value;
  const fallback = targets.value[0];
  if (!fallback) {
    throw new Error('PROBE_TARGETS must include at least one target.');
  }
  return targets.value.find((target) => target.id === activeId) ?? fallback;
});
const isPinnedView = computed(
  () => activeTarget.value.id === pinnedProbeId.value && hoveredProbeId.value === null,
);

const contrastBadge = computed(() => {
  if (activeTarget.value.contrast.status !== 'pass') {
    return 'WARN';
  }
  const numericRatio = Number.parseFloat(activeTarget.value.contrast.ratio);
  if (numericRatio >= 7) return 'AAA';
  if (numericRatio >= 4.5) return 'AA';
  return 'WARN';
});
</script>

<template>
  <div class="grid min-w-0 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px]">
    <div class="min-w-0 p-4 sm:p-5">
      <MockCheckoutPage
        :locale="props.locale"
        mode="probe"
        :defects-visible="false"
        :focused-defect-id="null"
        :scanning="false"
        :pinned-probe-id="pinnedProbeId"
        :hovered-probe-id="hoveredProbeId"
        :theme-preset="defaultPreset"
        :comparing-original="false"
        :fixed-layout="false"
        @hover-probe="hoveredProbeId = $event"
        @pin-probe="pinnedProbeId = $event"
      />
    </div>

    <aside
      data-testid="probe-side-panel"
      :aria-label="ui.panelAria"
      class="flex min-w-0 flex-col gap-3.5 border-t border-solid border-border bg-muted/30 p-4 lg:border-t-0 lg:border-l"
    >
      <div class="flex flex-col gap-1 border-b border-solid border-border pb-3">
        <div class="flex items-center justify-between gap-2">
          <span class="font-mono text-xs font-medium text-muted-foreground uppercase">
            {{ isPinnedView ? ui.pinnedElement : ui.hoverPreview }}
          </span>
          <span class="font-mono text-xs text-muted-foreground">{{ activeTarget.role }}</span>
        </div>
        <p class="text-sm font-semibold text-foreground">{{ activeTarget.label }}</p>
        <code class="truncate font-mono text-xs text-muted-foreground">
          {{ activeTarget.selector }}
        </code>
      </div>

      <section
        class="flex flex-col gap-1.5 rounded-lg border border-solid border-border bg-background p-3"
      >
        <h4 class="font-mono text-xs font-medium text-muted-foreground uppercase">
          {{ ui.boxModel }}
        </h4>
        <dl class="grid grid-cols-2 gap-x-3 gap-y-1 font-mono text-xs tabular-nums">
          <dt class="text-muted-foreground">{{ ui.size }}</dt>
          <dd class="text-right text-foreground">
            {{ activeTarget.boxModel.width }} × {{ activeTarget.boxModel.height }}
          </dd>
          <dt class="text-muted-foreground">{{ ui.padding }}</dt>
          <dd class="text-right text-foreground">{{ activeTarget.boxModel.padding }}</dd>
          <dt class="text-muted-foreground">{{ ui.margin }}</dt>
          <dd class="text-right text-foreground">{{ activeTarget.boxModel.margin }}</dd>
          <dt class="text-muted-foreground">{{ ui.border }}</dt>
          <dd class="text-right text-foreground">{{ activeTarget.boxModel.border }}</dd>
        </dl>
      </section>

      <section
        class="flex flex-col gap-1.5 rounded-lg border border-solid border-border bg-background p-3"
      >
        <h4 class="font-mono text-xs font-medium text-muted-foreground uppercase">
          {{ ui.spacing }}
        </h4>
        <dl
          class="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 font-mono text-xs tabular-nums"
        >
          <dt class="text-muted-foreground">{{ ui.gap }}</dt>
          <dd class="text-right text-foreground">{{ activeTarget.spacing.gap }}</dd>
          <dt class="text-muted-foreground">{{ ui.next }}</dt>
          <dd class="text-right text-foreground">{{ activeTarget.spacing.toNext }}</dd>
          <dt class="text-muted-foreground">{{ ui.grid }}</dt>
          <dd class="text-right text-foreground">{{ activeTarget.spacing.rhythm }}</dd>
        </dl>
      </section>

      <section
        class="flex flex-col gap-1.5 rounded-lg border border-solid border-border bg-background p-3"
      >
        <h4 class="font-mono text-xs font-medium text-muted-foreground uppercase">
          {{ ui.typography }}
        </h4>
        <dl
          class="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 font-mono text-xs tabular-nums"
        >
          <dt class="text-muted-foreground">{{ ui.family }}</dt>
          <dd class="truncate text-right text-foreground">{{ activeTarget.typography.font }}</dd>
          <dt class="text-muted-foreground">{{ ui.fontSize }}</dt>
          <dd class="text-right text-foreground">
            {{ activeTarget.typography.size }} / {{ activeTarget.typography.weight }}
          </dd>
          <dt class="text-muted-foreground">{{ ui.line }}</dt>
          <dd class="text-right text-foreground">{{ activeTarget.typography.lineHeight }}</dd>
        </dl>
      </section>

      <section
        class="flex flex-col gap-1.5 rounded-lg border border-solid border-border bg-background p-3"
      >
        <div class="flex items-center justify-between gap-2">
          <h4 class="font-mono text-xs font-medium text-muted-foreground uppercase">
            {{ ui.contrast }}
          </h4>
          <span
            class="font-mono text-xs font-semibold tabular-nums"
            :class="activeTarget.contrast.status === 'pass' ? 'text-success' : 'text-warning'"
          >
            {{ activeTarget.contrast.ratio }} · {{ contrastBadge }}
          </span>
        </div>
        <p class="font-mono text-xs text-muted-foreground tabular-nums">
          {{ activeTarget.contrast.foreground }} {{ ui.onWord }}
          {{ activeTarget.contrast.background }}
        </p>
        <p class="text-xs leading-relaxed text-foreground">{{ activeTarget.diagnostic }}</p>
      </section>
    </aside>
  </div>
</template>
