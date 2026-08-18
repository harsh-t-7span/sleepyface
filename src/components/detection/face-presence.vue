<script setup lang="ts">
import { computed, inject } from 'vue'
import { storeToRefs } from 'pinia'
import { DETECTION_SESSION_KEY } from '@/constants/injectionKeys'
import { useDetectionStore } from '@/stores/detection'

defineOptions({ name: 'FacePresence' })

const injected = inject(DETECTION_SESSION_KEY, null)
const detectionStore = useDetectionStore()
const { faceCount, hasNoFace, hasMultipleFaces } = storeToRefs(detectionStore)

const message = computed(() => {
  if (injected && !injected.isLive.value) {
    return 'Camera idle'
  }
  if (hasMultipleFaces.value) {
    return `${faceCount.value} faces detected — analysis uses one face only`
  }
  if (hasNoFace.value) {
    return 'No face visible — sit in frame and face the camera'
  }
  if (faceCount.value === 1) {
    return 'Face locked'
  }
  return 'Waiting for camera'
})
</script>

<template>
  <p class="text-sm text-zinc-600">{{ message }}</p>
</template>
