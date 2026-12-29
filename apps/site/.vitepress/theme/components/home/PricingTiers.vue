<script setup lang="ts">
import { useData } from 'vitepress';
import { computed } from 'vue';
import { getInquestDictionary } from '../../../../src/i18n/dictionaries/inquest.ts';
import type { Locale } from '../../../../src/i18n/locales.ts';

const props = defineProps<{
  locale?: Locale;
}>();

const { lang } = useData();
const resolvedLocale = computed<Locale>(
  () => props.locale ?? (lang.value.toLowerCase().startsWith('zh') ? 'zh-cn' : 'en'),
);

const dict = computed(() => getInquestDictionary(resolvedLocale.value).install);
</script>

<template>
  <div data-testid="pricing-tiers" class="mt-2 flex flex-col gap-5">
    <p class="max-w-2xl text-sm leading-relaxed text-muted-foreground">
      {{ dict.trajectoryLead }}
    </p>

    <div class="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <article
        v-for="(tier, index) in dict.tiers"
        :key="tier.title"
        class="flex flex-col justify-between rounded-xl border border-solid bg-card p-5 text-card-foreground"
        :class="index === 0 ? 'border-foreground/30' : 'border-border'"
      >
        <div class="flex flex-col items-start gap-2.5">
          <span class="judex-badge" :data-badge-variant="index === 0 ? 'default' : 'note'">
            {{ tier.status }}
          </span>
          <h3 class="text-base font-semibold tracking-[-0.01em] text-foreground">
            {{ tier.title }}
          </h3>
        </div>

        <p class="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">
          {{ tier.body }}
        </p>

        <p
          class="mt-5 border-t border-solid border-border pt-3 font-mono text-xs text-muted-foreground"
        >
          {{ tier.footnote }}
        </p>
      </article>
    </div>
  </div>
</template>
