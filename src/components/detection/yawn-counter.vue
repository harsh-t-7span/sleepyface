<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useDetectionStore } from '@/stores/detection'

defineOptions({ name: 'YawnCounter' })

const detectionStore = useDetectionStore()
const { yawnCount, isYawning } = storeToRefs(detectionStore)
</script>

<template>
  <article class="panel panel-pad">
    <p class="kicker">Yawns</p>
    <p class="metric-value mt-2">{{ yawnCount }}</p>
    <p class="muted mt-1">
      {{ isYawning ? 'In progress. Cover that cave.' : 'Waiting for the next one' }}
    </p>
  </article>
</template>
