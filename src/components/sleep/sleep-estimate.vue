<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { DISCLAIMER_TEXT } from '@/constants/sleepiness'
import { useSleepinessStore } from '@/stores/sleepiness'

defineOptions({ name: 'SleepEstimate' })

const sleepinessStore = useSleepinessStore()
const { estimate } = storeToRefs(sleepinessStore)
</script>

<template>
  <article class="panel panel-pad">
    <p class="kicker">Estimated Sleep Deprivation</p>
    <p class="mt-2 text-sm text-zinc-600">Approximately</p>
    <p class="metric-value">{{ estimate?.rangeLabel ?? '0–2 hours' }}</p>
    <p class="muted mt-2 capitalize">
      Confidence {{ estimate?.confidence ?? 'low' }}
    </p>
    <p v-if="estimate?.comparisonNote" class="mt-3 text-sm">
      {{ estimate.comparisonNote }}
    </p>
    <p class="mt-4 text-xs leading-relaxed text-zinc-500">
      {{ DISCLAIMER_TEXT }}
    </p>
  </article>
</template>
