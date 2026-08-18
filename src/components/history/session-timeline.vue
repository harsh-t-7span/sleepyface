<script setup lang="ts">
import { computed } from 'vue'
import type { PropType } from 'vue'
import type { SessionSample } from '@/types/detection'

defineOptions({ name: 'SessionTimeline' })

const props = defineProps({
  samples: {
    type: Array as PropType<SessionSample[]>,
    required: true,
  },
})

const points = computed(() => {
  if (props.samples.length === 0) {
    return ''
  }

  const width = 320
  const height = 96
  const maxElapsed = props.samples[props.samples.length - 1]?.elapsedMs || 1

  return props.samples
    .map((sample, index) => {
      const x = (sample.elapsedMs / maxElapsed) * width
      const y = height - (sample.score / 100) * height
      return `${index === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`
    })
    .join(' ')
})
</script>

<template>
  <article class="panel panel-pad">
    <p class="kicker">Fatigue timeline</p>
    <p v-if="samples.length === 0" class="muted mt-3">No samples were recorded in this session.</p>
    <svg
      v-else
      class="mt-4 w-full text-zinc-900"
      viewBox="0 0 320 96"
      role="img"
      aria-label="Sleepiness score over session time"
    >
      <path fill="none" stroke="currentColor" stroke-width="2" :d="points" />
    </svg>
  </article>
</template>
