<script setup lang="ts">
import { useData } from 'vitepress';
import { computed } from 'vue';
import type { Locale } from '../../../src/i18n/locales.ts';
import { getRuleIndexHeaders, renderRuleIndexRows } from '../../../src/lib/upstream-markdown.ts';
import DocsBadge, { type DocsBadgeVariant } from './DocsBadge.vue';

const props = defineProps<{
  source: 'inquest-mcp';
  locale?: Locale;
}>();

const { lang } = useData();

const resolvedLocale = computed<Locale>(() => {
  if (props.locale !== undefined) {
    return props.locale;
  }
  return lang.value.toLowerCase().startsWith('zh') ? 'zh-cn' : 'en';
});

const headers = computed(() => getRuleIndexHeaders(props.source, resolvedLocale.value));
const rows = computed(() => renderRuleIndexRows(props.source, resolvedLocale.value));
const regionLabel = computed(() =>
  resolvedLocale.value === 'zh-cn' ? 'Inquest 规则索引表' : 'Inquest rule index table',
);

function getSeverityBadgeVariant(severity: string): DocsBadgeVariant {
  if (severity === 'Veto') {
    return 'danger';
  }
  if (severity === 'Warn') {
    return 'caution';
  }
  return 'default';
}
</script>

<template>
  <div tabindex="0" role="region" :aria-label="regionLabel" class="judex-rule-table-wrap">
    <table class="judex-rule-table">
      <thead>
        <tr>
          <th v-for="header in headers" :key="header">{{ header }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in rows" :key="row.id">
          <td>
            <a v-if="row.href" :href="row.href">
              <code>{{ row.id }}</code>
            </a>
            <code v-else>{{ row.id }}</code>
          </td>
          <td>
            <code>{{ row.groupOrDomain }}</code>
          </td>
          <td>
            <code>{{ row.meta }}</code>
          </td>
          <td>
            <DocsBadge
              :text="row.badgeOrAction"
              :variant="getSeverityBadgeVariant(row.badgeOrAction)"
            />
          </td>
          <td>
            <code>{{ row.scopeOrLanguages }}</code>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
