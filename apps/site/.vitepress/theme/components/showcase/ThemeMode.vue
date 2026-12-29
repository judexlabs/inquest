<script setup lang="ts">
import { Check, Copy } from 'lucide-vue-next';
import { computed, onBeforeUnmount, ref } from 'vue';
import { getShowcaseUiCopy, getThemePresets } from '../../../../src/data/showcase-copy.ts';
import { getCommonDictionary } from '../../../../src/i18n/dictionaries/common.ts';
import type { Locale } from '../../../../src/i18n/locales.ts';
import MockCheckoutPage from './MockCheckoutPage.vue';

const props = defineProps<{
  locale: Locale;
}>();

const presets = computed(() => getThemePresets(props.locale));
const ui = computed(() => getShowcaseUiCopy(props.locale).theme);
const common = computed(() => getCommonDictionary(props.locale));

const initialPreset = getThemePresets(props.locale)[0];
if (!initialPreset) {
  throw new Error('THEME_PRESETS must include at least one preset.');
}

const selectedPresetId = ref(initialPreset.id);
const comparingOriginal = ref(false);
const copyState = ref<'idle' | 'copied' | 'error'>('idle');
let copyTimer: ReturnType<typeof setTimeout> | undefined;

const selectedPreset = computed(() => {
  const fallback = presets.value[0];
  if (!fallback) {
    throw new Error('THEME_PRESETS must include at least one preset.');
  }
  return presets.value.find((preset) => preset.id === selectedPresetId.value) ?? fallback;
});

function clearCopyTimer(): void {
  if (copyTimer !== undefined) {
    clearTimeout(copyTimer);
    copyTimer = undefined;
  }
}

onBeforeUnmount(clearCopyTimer);

type ThemePresetId = ReturnType<typeof getThemePresets>[number]['id'];

function handleSelectPreset(presetId: ThemePresetId): void {
  clearCopyTimer();
  copyState.value = 'idle';
  selectedPresetId.value = presetId;
  comparingOriginal.value = false;
}

async function copyCss(): Promise<void> {
  clearCopyTimer();
  try {
    await navigator.clipboard.writeText(selectedPreset.value.rootCss);
    copyState.value = 'copied';
  } catch {
    copyState.value = 'error';
  }
  copyTimer = setTimeout(() => {
    copyState.value = 'idle';
    copyTimer = undefined;
  }, 1800);
}

const copyButtonLabel = computed(() => {
  if (copyState.value === 'copied') return ui.value.copied;
  if (copyState.value === 'error') return common.value.copy.error;
  return ui.value.copyCss;
});
</script>

<template>
  <div class="grid min-w-0 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px]">
    <div class="min-w-0 p-4 sm:p-5">
      <MockCheckoutPage
        :locale="props.locale"
        mode="theme"
        :defects-visible="false"
        :focused-defect-id="null"
        :scanning="false"
        :pinned-probe-id="null"
        :hovered-probe-id="null"
        :theme-preset="selectedPreset"
        :comparing-original="comparingOriginal"
        :fixed-layout="true"
      />
    </div>

    <aside
      :aria-label="ui.panelAria"
      class="flex min-w-0 flex-col gap-4 border-t border-solid border-border bg-muted/30 p-4 lg:border-t-0 lg:border-l"
    >
      <div class="flex flex-col gap-2">
        <div class="flex items-center justify-between gap-2">
          <span class="font-mono text-xs font-medium text-muted-foreground uppercase">
            {{ ui.presetsHeading }}
          </span>
          <button
            type="button"
            :aria-pressed="comparingOriginal ? 'true' : 'false'"
            class="inline-flex h-7 cursor-pointer items-center justify-center rounded-md border border-solid px-2.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            :class="
              comparingOriginal
                ? 'border-transparent bg-primary text-primary-foreground'
                : 'border-border bg-background text-foreground hover:bg-muted'
            "
            @click="comparingOriginal = !comparingOriginal"
          >
            {{ ui.compareOriginal }}
          </button>
        </div>

        <div class="flex flex-col gap-2">
          <button
            v-for="preset in presets"
            :key="preset.id"
            type="button"
            :aria-pressed="preset.id === selectedPreset.id ? 'true' : 'false'"
            class="flex min-h-[44px] w-full cursor-pointer flex-col gap-1.5 rounded-lg border border-solid p-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            :class="
              preset.id === selectedPreset.id
                ? 'border-foreground bg-background'
                : 'border-border bg-background/70 hover:bg-muted/50'
            "
            @click="handleSelectPreset(preset.id)"
          >
            <div class="flex w-full items-center justify-between gap-2">
              <span class="text-xs font-semibold text-foreground">{{ preset.name }}</span>
              <span class="flex items-center gap-1" aria-hidden="true">
                <span
                  v-for="hex in preset.swatches"
                  :key="hex"
                  class="h-3.5 w-3.5 rounded-xs border border-solid border-border"
                  :style="{ backgroundColor: hex }"
                />
              </span>
            </div>
            <span class="text-xs text-muted-foreground">{{ preset.description }}</span>
          </button>
        </div>
      </div>

      <section class="flex flex-col gap-2 border-t border-solid border-border pt-3">
        <h4 class="font-mono text-xs font-medium text-muted-foreground uppercase">
          {{ ui.contrastGuards }}
        </h4>
        <div class="flex flex-col gap-1.5">
          <div
            v-for="badge in selectedPreset.contrastBadges"
            :key="badge.label"
            class="flex items-center justify-between gap-2 rounded-lg border border-solid border-border bg-background px-3 py-2 font-mono text-xs tabular-nums"
          >
            <span class="text-muted-foreground">{{ badge.label }}</span>
            <span class="font-semibold text-success"> {{ badge.ratio }} · {{ badge.level }} </span>
          </div>
        </div>
      </section>

      <section class="flex min-w-0 flex-col gap-2 border-t border-solid border-border pt-3">
        <div class="flex items-center justify-between gap-2 pt-1">
          <h4 class="font-mono text-xs font-medium text-muted-foreground uppercase">
            {{ ui.rootCss }}
          </h4>
          <button
            type="button"
            class="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md border border-solid border-border bg-background px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            @click="copyCss"
          >
            <Check v-if="copyState === 'copied'" class="size-3.5" aria-hidden="true" />
            <Copy v-else class="size-3.5" aria-hidden="true" />
            <span>{{ copyButtonLabel }}</span>
          </button>
        </div>
        <pre
          data-testid="theme-root-css"
          class="overflow-x-auto rounded-lg border border-solid border-border bg-background p-3 font-mono text-xs leading-relaxed text-foreground"
          >{{ selectedPreset.rootCss }}</pre>
      </section>
    </aside>
  </div>
</template>
