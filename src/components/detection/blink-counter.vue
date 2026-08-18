<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useDetectionStore } from '@/stores/detection'
import { formatRate } from '@/utils/format'

defineOptions({ name: 'BlinkCounter' })

const detectionStore = useDetectionStore()
const { blinkRate, blinkCount } = storeToRefs(detectionStore)
</script>

<template>
  <article class="panel panel-pad">
    <p class="kicker">Blinks</p>
    <p class="metric-value mt-2">{{ formatRate(blinkRate) }}</p>
    <p class="muted mt-1">{{ blinkCount }} caught so far</p>
  </article>
</template>
