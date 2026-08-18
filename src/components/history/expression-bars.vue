<script setup lang="ts">
import { computed } from 'vue'
import type { PropType } from 'vue'
import { EXPRESSION_LABELS, EXPRESSION_NAMES } from '@/constants/landmarks'
import type { ExpressionName } from '@/types/detection'

defineOptions({ name: 'ExpressionBars' })

const props = defineProps({
  counts: {
    type: Object as PropType<Record<ExpressionName, number>>,
    required: true,
  },
})

const rows = computed(() => {
  const total = EXPRESSION_NAMES.reduce((sum, name) => sum + (props.counts[name] ?? 0), 0) || 1

  return EXPRESSION_NAMES.map((name) => ({
    name,
    label: EXPRESSION_LABELS[name],
    percent: Math.round(((props.counts[name] ?? 0) / total) * 100),
  }))
})
</script>

<template>
  <article class="panel panel-pad">
    <p class="kicker">Expression distribution</p>
    <ul class="mt-4 space-y-3">
      <li v-for="row in rows" :key="row.name">
        <div class="mb-1 flex justify-between text-sm">
          <span>{{ row.label }}</span>
          <span class="muted">{{ row.percent }}%</span>
        </div>
        <div class="h-px overflow-hidden bg-zinc-200">
          <div class="h-full bg-zinc-900" :style="{ width: `${row.percent}%` }" />
        </div>
      </li>
    </ul>
  </article>
</template>
