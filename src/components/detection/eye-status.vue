<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useDetectionStore } from '@/stores/detection'

defineOptions({ name: 'EyeStatusCard' })

const detectionStore = useDetectionStore()
const { eyeStatus, hasFace } = storeToRefs(detectionStore)

const statusLabel = computed(() => {
  if (!hasFace.value) {
    return 'Unavailable'
  }

  if (eyeStatus.value === 'partially-closed') {
    return 'Partially Closed'
  }

  return eyeStatus.value === 'closed' ? 'Closed' : 'Open'
})

const statusHint = computed(() => {
  if (!hasFace.value) {
    return 'No eyes to judge yet'
  }

  if (eyeStatus.value === 'closed') {
    return 'Caught you napping'
  }

  if (eyeStatus.value === 'partially-closed') {
    return 'Lids are getting heavy'
  }

  return 'Eyes still on the job'
})
</script>

<template>
  <article class="panel panel-pad">
    <p class="kicker">Eye Status</p>
    <p class="metric-value mt-2">{{ statusLabel }}</p>
    <p class="muted mt-1">{{ statusHint }}</p>
  </article>
</template>
