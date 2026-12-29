<script setup lang="ts">
import { computed } from 'vue';
import { resolveProductVersion } from '../../../src/lib/upstream-markdown.ts';

const props = defineProps<{
  product: 'inquest';
  artifact?: 'mcp' | 'extension' | 'liveChrome';
}>();

const version = computed(() => resolveProductVersion(props.product, props.artifact));
</script>

<template>
  <span class="judex-tabular">{{ version }}</span>
</template>
