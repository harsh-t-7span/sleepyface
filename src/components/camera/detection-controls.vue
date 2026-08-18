<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useDetectionLoop } from '@/composables/useDetectionLoop'
import { useCameraStore } from '@/stores/camera'
import { useDetectionStore } from '@/stores/detection'

defineOptions({ name: 'DetectionControls' })

const loop = useDetectionLoop()
const cameraStore = useCameraStore()
const detectionStore = useDetectionStore()
const { isPaused, isLoopRunning } = storeToRefs(detectionStore)

function togglePause() {
  if (isPaused.value) {
    loop.resumeLoop()
    return
  }

  loop.pauseLoop()
}
</script>

<template>
  <div class="flex flex-wrap gap-2">
    <button
      v-if="isLoopRunning"
      class="btn-secondary"
      type="button"
      :disabled="!cameraStore.isActive"
      @click="togglePause"
    >
      {{ isPaused ? 'Resume analysis' : 'Pause analysis' }}
    </button>
    <button
      v-if="isLoopRunning"
      class="btn-danger"
      type="button"
      @click="loop.stopLoop"
    >
      Stop camera
    </button>
  </div>
</template>
