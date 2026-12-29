<script setup lang="ts">
import { computed, type CSSProperties } from 'vue';
import { getMockCheckoutCopy } from '../../../../src/data/showcase-copy.ts';
import {
  SHOWCASE_DEFECTS,
  THEME_PRESETS,
  type ShowcaseDefect,
  type ShowcaseModeId,
} from '../../../../src/data/showcase-fixtures.ts';
import type { Locale } from '../../../../src/i18n/locales.ts';

type ThemePreset = (typeof THEME_PRESETS)[number];

const props = defineProps<{
  locale: Locale;
  mode: ShowcaseModeId;
  defectsVisible: boolean;
  focusedDefectId: string | null;
  scanning: boolean;
  pinnedProbeId: string | null;
  hoveredProbeId: string | null;
  themePreset: ThemePreset;
  comparingOriginal: boolean;
  fixedLayout: boolean;
}>();

const emit = defineEmits<{
  focusDefect: [id: string];
  hoverProbe: [id: string | null];
  pinProbe: [id: string];
}>();

function getDefaultPreset(): ThemePreset {
  const preset = THEME_PRESETS[0];
  if (!preset) {
    throw new Error('THEME_PRESETS must include a default preset.');
  }
  return preset;
}

function getDefectByKey(key: ShowcaseDefect['targetKey']): ShowcaseDefect {
  const defect = SHOWCASE_DEFECTS.find((item) => item.targetKey === key);
  if (!defect) {
    throw new Error(`Missing defect definition for key: ${key}`);
  }
  return defect;
}

const DEFAULT_PRESET = getDefaultPreset();
const overflowDefect = getDefectByKey('overflow');
const occlusionDefect = getDefectByKey('occlusion');
const clippingDefect = getDefectByKey('clipping');
const contrastDefect = getDefectByKey('contrast');

const copy = computed(() => getMockCheckoutCopy(props.locale));
const activePreset = computed(() => (props.comparingOriginal ? DEFAULT_PRESET : props.themePreset));
const showOverlays = computed(
  () =>
    props.defectsVisible &&
    !props.fixedLayout &&
    (props.mode === 'inquest' || props.mode === 'mcp'),
);
const probeEnabled = computed(() => props.mode === 'probe');
const showContrastDefect = computed(() => !props.fixedLayout && props.mode !== 'theme');

const scopedStyle = computed<CSSProperties>(() => ({
  colorScheme: activePreset.value.id === 'editorial-paper' ? 'light' : 'dark',
  backgroundColor: 'var(--mc-bg)',
  color: 'var(--mc-ink)',
  ...activePreset.value.cssVars,
}));

function defectFrameClass(defect: ShowcaseDefect): string[] {
  const isVeto = defect.severity === 'veto';
  const focused = props.focusedDefectId === defect.id;
  return [
    'pointer-events-none absolute -inset-1 rounded-md border border-solid transition-opacity',
    isVeto ? 'border-[#ea5444]' : 'border-[#e5a93c]',
    focused
      ? isVeto
        ? 'z-20 border-2 bg-[#ea5444]/12'
        : 'z-20 border-2 bg-[#e5a93c]/12'
      : 'z-10 opacity-90',
  ];
}

function defectBadgeClass(defect: ShowcaseDefect, extra = ''): string {
  const tone =
    defect.severity === 'veto' ? 'bg-[#ea5444] text-[#0f1013]' : 'bg-[#e5a93c] text-[#0f1013]';
  return [
    'pointer-events-auto absolute -top-3 right-1 inline-flex min-h-[24px] min-w-[24px] cursor-pointer items-center justify-center rounded-md border-0 px-1.5 font-mono text-xs font-semibold tabular-nums focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#f3f2ee]',
    tone,
    extra,
  ].join(' ');
}

function probeButtonClass(id: string): string {
  const isPinned = props.pinnedProbeId === id;
  const isHovered = props.hoveredProbeId === id && !isPinned;
  return [
    'absolute inset-0 z-10 cursor-crosshair rounded-md border-0 bg-transparent transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ea5444]',
    isPinned ? 'ring-2 ring-[#ea5444] ring-offset-1 ring-offset-transparent' : '',
    isHovered ? 'ring-1 ring-dashed ring-[#a0a3ad]' : '',
  ].join(' ');
}

function probeLabel(id: string, fallback: string): string {
  return copy.value.probeLabels[id] ?? fallback;
}
</script>

<template>
  <div
    data-testid="mock-checkout-viewport"
    :data-theme-preset="activePreset.id"
    :data-comparing-original="props.comparingOriginal ? 'true' : 'false'"
    :data-fixed="props.fixedLayout ? 'true' : 'false'"
    :style="scopedStyle"
    class="relative min-w-0 overflow-hidden rounded-lg border border-solid border-border p-4 sm:p-5"
  >
    <div
      v-if="props.scanning"
      aria-hidden="true"
      data-testid="inquest-scan-line"
      class="pointer-events-none absolute inset-0 z-30 overflow-hidden"
    >
      <div class="judex-scan-beam h-full w-full border-b-2 border-solid border-[#ea5444]" />
    </div>

    <div
      class="mb-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-solid pb-3"
      style="border-color: var(--mc-border)"
    >
      <div class="flex min-w-0 items-center gap-2">
        <span
          aria-hidden="true"
          class="inline-block h-2.5 w-2.5 shrink-0 rounded-xs"
          style="background-color: var(--mc-accent)"
        />
        <span class="font-mono text-xs font-medium tracking-wider whitespace-nowrap uppercase">
          Meridian Store
        </span>
      </div>
      <span class="font-mono text-xs whitespace-nowrap" style="color: var(--mc-muted)">
        {{ copy.stepsLine }}
      </span>
    </div>

    <div
      class="grid min-w-0 grid-cols-1 gap-4 rounded-lg border border-solid p-4 md:grid-cols-[minmax(0,1fr)_220px]"
      style="background-color: var(--mc-surface); border-color: var(--mc-border)"
    >
      <div class="flex min-w-0 flex-col gap-3.5">
        <div class="relative min-w-0 rounded-md">
          <h3 class="checkout-title text-xl font-semibold tracking-tight">
            {{ copy.checkoutHeading }}
          </h3>
          <p class="mt-1 text-xs" style="color: var(--mc-muted)">
            {{ copy.workspaceSubtitle }}
          </p>
          <template v-if="probeEnabled">
            <button
              type="button"
              data-testid="probe-target-probe-heading"
              data-probe-target="probe-heading"
              :data-pinned="props.pinnedProbeId === 'probe-heading' ? 'true' : 'false'"
              :aria-pressed="props.pinnedProbeId === 'probe-heading' ? 'true' : 'false'"
              :aria-label="`${copy.pinTargetPrefix}: ${probeLabel('probe-heading', 'Checkout heading')}`"
              :class="probeButtonClass('probe-heading')"
              @mouseenter="emit('hoverProbe', 'probe-heading')"
              @mouseleave="emit('hoverProbe', null)"
              @focus="emit('hoverProbe', 'probe-heading')"
              @blur="emit('hoverProbe', null)"
              @click="emit('pinProbe', 'probe-heading')"
            />
            <span
              v-if="props.pinnedProbeId === 'probe-heading'"
              aria-hidden="true"
              class="pointer-events-none absolute -top-2 right-1 z-20 rounded-md bg-[#ea5444] px-1.5 font-mono text-xs font-semibold text-[#0f1013]"
            >
              PIN
            </span>
          </template>
        </div>

        <div class="relative min-w-0 rounded-md">
          <div class="flex flex-col gap-1.5">
            <span class="text-xs font-medium" style="color: var(--mc-muted)">
              {{ copy.billingEmail }}
            </span>
            <div
              class="flex min-h-[44px] items-center rounded-md border border-solid px-3 font-mono text-xs"
              style="
                background-color: var(--mc-elevated);
                border-color: var(--mc-border);
                color: var(--mc-ink);
              "
            >
              billing@studio.example
            </div>
          </div>
          <template v-if="probeEnabled">
            <button
              type="button"
              data-testid="probe-target-probe-email"
              data-probe-target="probe-email"
              :data-pinned="props.pinnedProbeId === 'probe-email' ? 'true' : 'false'"
              :aria-pressed="props.pinnedProbeId === 'probe-email' ? 'true' : 'false'"
              :aria-label="`${copy.pinTargetPrefix}: ${probeLabel('probe-email', 'Billing email field')}`"
              :class="probeButtonClass('probe-email')"
              @mouseenter="emit('hoverProbe', 'probe-email')"
              @mouseleave="emit('hoverProbe', null)"
              @focus="emit('hoverProbe', 'probe-email')"
              @blur="emit('hoverProbe', null)"
              @click="emit('pinProbe', 'probe-email')"
            />
            <span
              v-if="props.pinnedProbeId === 'probe-email'"
              aria-hidden="true"
              class="pointer-events-none absolute -top-2 right-1 z-20 rounded-md bg-[#ea5444] px-1.5 font-mono text-xs font-semibold text-[#0f1013]"
            >
              PIN
            </span>
          </template>
        </div>

        <div class="relative min-w-0">
          <div class="flex flex-col gap-1">
            <span class="text-xs font-medium" style="color: var(--mc-muted)">
              {{ copy.appliedCoupon }}
            </span>
            <div
              class="promo-code-chip rounded-md border border-solid px-2.5 py-1.5 font-mono text-xs"
              :class="
                props.fixedLayout
                  ? 'max-w-full break-words'
                  : 'max-w-[168px] overflow-hidden whitespace-nowrap'
              "
              style="
                background-color: var(--mc-elevated);
                border-color: var(--mc-border);
                color: var(--mc-ink);
              "
            >
              SPRING-LAUNCH-2026-EARLYBIRD
            </div>
          </div>
          <div
            v-if="showOverlays"
            data-testid="defect-overlay-clipping"
            :data-focused="props.focusedDefectId === clippingDefect.id ? 'true' : 'false'"
            :class="defectFrameClass(clippingDefect)"
          >
            <button
              type="button"
              :aria-label="`${copy.inspectFindingPrefix} #${clippingDefect.badgeNumber}: ${clippingDefect.id}`"
              :class="defectBadgeClass(clippingDefect)"
              @click="emit('focusDefect', clippingDefect.id)"
            >
              #{{ clippingDefect.badgeNumber }}
            </button>
          </div>
        </div>

        <div class="relative min-w-0">
          <div class="relative min-w-0 rounded-md">
            <p
              class="tax-billing-note text-xs leading-relaxed"
              :style="{ color: showContrastDefect ? '#5C606B' : 'var(--mc-muted)' }"
            >
              {{ copy.vatNotice }}
            </p>
            <template v-if="probeEnabled">
              <button
                type="button"
                data-testid="probe-target-probe-tax-note"
                data-probe-target="probe-tax-note"
                :data-pinned="props.pinnedProbeId === 'probe-tax-note' ? 'true' : 'false'"
                :aria-pressed="props.pinnedProbeId === 'probe-tax-note' ? 'true' : 'false'"
                :aria-label="`${copy.pinTargetPrefix}: ${probeLabel('probe-tax-note', 'VAT billing notice')}`"
                :class="probeButtonClass('probe-tax-note')"
                @mouseenter="emit('hoverProbe', 'probe-tax-note')"
                @mouseleave="emit('hoverProbe', null)"
                @focus="emit('hoverProbe', 'probe-tax-note')"
                @blur="emit('hoverProbe', null)"
                @click="emit('pinProbe', 'probe-tax-note')"
              />
              <span
                v-if="props.pinnedProbeId === 'probe-tax-note'"
                aria-hidden="true"
                class="pointer-events-none absolute -top-2 right-1 z-20 rounded-md bg-[#ea5444] px-1.5 font-mono text-xs font-semibold text-[#0f1013]"
              >
                PIN
              </span>
            </template>
          </div>
          <div
            v-if="showOverlays"
            data-testid="defect-overlay-contrast"
            :data-focused="props.focusedDefectId === contrastDefect.id ? 'true' : 'false'"
            :class="defectFrameClass(contrastDefect)"
          >
            <button
              type="button"
              :aria-label="`${copy.inspectFindingPrefix} #${contrastDefect.badgeNumber}: ${contrastDefect.id}`"
              :class="defectBadgeClass(contrastDefect)"
              @click="emit('focusDefect', contrastDefect.id)"
            >
              #{{ contrastDefect.badgeNumber }}
            </button>
          </div>
        </div>

        <div class="relative min-w-0">
          <div class="relative pt-1">
            <div class="relative min-w-0 rounded-md">
              <span
                class="checkout-cta inline-flex min-h-[44px] w-full items-center justify-center rounded-md px-5 text-sm font-semibold sm:w-auto"
                style="background-color: var(--mc-accent); color: var(--mc-accent-ink)"
              >
                {{ copy.ctaText }}
              </span>
              <template v-if="probeEnabled">
                <button
                  type="button"
                  data-testid="probe-target-probe-cta"
                  data-probe-target="probe-cta"
                  :data-pinned="props.pinnedProbeId === 'probe-cta' ? 'true' : 'false'"
                  :aria-pressed="props.pinnedProbeId === 'probe-cta' ? 'true' : 'false'"
                  :aria-label="`${copy.pinTargetPrefix}: ${probeLabel('probe-cta', 'Complete Purchase CTA')}`"
                  :class="probeButtonClass('probe-cta')"
                  @mouseenter="emit('hoverProbe', 'probe-cta')"
                  @mouseleave="emit('hoverProbe', null)"
                  @focus="emit('hoverProbe', 'probe-cta')"
                  @blur="emit('hoverProbe', null)"
                  @click="emit('pinProbe', 'probe-cta')"
                />
                <span
                  v-if="props.pinnedProbeId === 'probe-cta'"
                  aria-hidden="true"
                  class="pointer-events-none absolute -top-2 right-1 z-20 rounded-md bg-[#ea5444] px-1.5 font-mono text-xs font-semibold text-[#0f1013]"
                >
                  PIN
                </span>
              </template>
            </div>

            <div
              class="support-toast rounded-md border border-solid px-2.5 py-1.5 font-mono text-xs"
              :class="
                props.fixedLayout
                  ? 'mt-2 inline-flex items-center gap-1.5'
                  : 'pointer-events-none absolute right-0 -bottom-2.5 z-10 inline-flex items-center gap-1.5'
              "
              style="
                background-color: var(--mc-elevated);
                border-color: var(--mc-border);
                color: var(--mc-ink);
              "
            >
              <span
                aria-hidden="true"
                class="inline-block h-1.5 w-1.5 rounded-full"
                style="background-color: var(--mc-muted)"
              />
              <span>{{ copy.supportOnline }}</span>
            </div>
          </div>
          <div
            v-if="showOverlays"
            data-testid="defect-overlay-occlusion"
            :data-focused="props.focusedDefectId === occlusionDefect.id ? 'true' : 'false'"
            :class="defectFrameClass(occlusionDefect)"
          >
            <button
              type="button"
              :aria-label="`${copy.inspectFindingPrefix} #${occlusionDefect.badgeNumber}: ${occlusionDefect.id}`"
              :class="defectBadgeClass(occlusionDefect, 'right-2')"
              @click="emit('focusDefect', occlusionDefect.id)"
            >
              #{{ occlusionDefect.badgeNumber }}
            </button>
          </div>
        </div>
      </div>

      <div class="relative min-w-0">
        <div class="relative h-full min-w-0 rounded-md">
          <div
            class="order-summary flex h-full min-w-0 flex-col justify-between gap-4 rounded-lg border border-solid p-4"
            style="background-color: var(--mc-elevated); border-color: var(--mc-border)"
          >
            <div class="flex flex-col gap-2.5">
              <div class="flex items-center justify-between gap-2 text-xs font-medium">
                <span>{{ copy.orderSummary }}</span>
                <span class="font-mono tabular-nums" style="color: var(--mc-muted)">
                  {{ copy.seatCount }}
                </span>
              </div>

              <div
                class="sku-badge rounded-md border border-solid px-2 py-1 font-mono text-xs whitespace-nowrap"
                :class="props.fixedLayout ? 'max-w-full truncate' : 'w-max translate-x-7'"
                style="
                  background-color: var(--mc-surface);
                  border-color: var(--mc-border);
                  color: var(--mc-muted);
                "
              >
                SKU-PRO-ANNUAL-2026-USD
              </div>

              <div class="mt-1 flex flex-col gap-1.5 text-xs">
                <div class="flex justify-between gap-2">
                  <span style="color: var(--mc-muted)">{{ copy.seatLine }}</span>
                  <span class="font-mono tabular-nums">$240.00</span>
                </div>
                <div class="flex justify-between gap-2">
                  <span style="color: var(--mc-muted)">{{ copy.estimatedTax }}</span>
                  <span class="font-mono tabular-nums">$0.00</span>
                </div>
              </div>
            </div>

            <div
              class="flex items-baseline justify-between gap-2 border-t border-solid pt-3"
              style="border-color: var(--mc-border)"
            >
              <span class="text-xs font-medium">{{ copy.total }}</span>
              <span class="font-mono text-sm font-semibold tabular-nums">$240.00</span>
            </div>
          </div>
          <template v-if="probeEnabled">
            <button
              type="button"
              data-testid="probe-target-probe-summary"
              data-probe-target="probe-summary"
              :data-pinned="props.pinnedProbeId === 'probe-summary' ? 'true' : 'false'"
              :aria-pressed="props.pinnedProbeId === 'probe-summary' ? 'true' : 'false'"
              :aria-label="`${copy.pinTargetPrefix}: ${probeLabel('probe-summary', 'Order summary card')}`"
              :class="probeButtonClass('probe-summary')"
              @mouseenter="emit('hoverProbe', 'probe-summary')"
              @mouseleave="emit('hoverProbe', null)"
              @focus="emit('hoverProbe', 'probe-summary')"
              @blur="emit('hoverProbe', null)"
              @click="emit('pinProbe', 'probe-summary')"
            />
            <span
              v-if="props.pinnedProbeId === 'probe-summary'"
              aria-hidden="true"
              class="pointer-events-none absolute -top-2 right-1 z-20 rounded-md bg-[#ea5444] px-1.5 font-mono text-xs font-semibold text-[#0f1013]"
            >
              PIN
            </span>
          </template>
        </div>
        <div
          v-if="showOverlays"
          data-testid="defect-overlay-overflow"
          :data-focused="props.focusedDefectId === overflowDefect.id ? 'true' : 'false'"
          :class="defectFrameClass(overflowDefect)"
        >
          <button
            type="button"
            :aria-label="`${copy.inspectFindingPrefix} #${overflowDefect.badgeNumber}: ${overflowDefect.id}`"
            :class="defectBadgeClass(overflowDefect)"
            @click="emit('focusDefect', overflowDefect.id)"
          >
            #{{ overflowDefect.badgeNumber }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
