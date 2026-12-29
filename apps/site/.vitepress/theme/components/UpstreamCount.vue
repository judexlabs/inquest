<script setup lang="ts">
import { computed } from 'vue';
import { resolveUpstreamCount } from '../../../src/lib/upstream-markdown.ts';

const props = defineProps<{
  source: 'inquest-mcp';
  metric: 'rules' | 'seoChecks' | 'geoChecks' | 'mcpTools' | 'errorCodes';
}>();

const count = computed(() => resolveUpstreamCount(props.source, props.metric));
</script>

<template>
  <span class="judex-tabular">{{ count }}</span>
</template>
