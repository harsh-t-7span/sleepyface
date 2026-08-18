<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useDetectionLoop } from '@/composables/useDetectionLoop'
import { useCameraStore } from '@/stores/camera'
import { useDetectionStore } from '@/stores/detection'
import { useSettingsStore } from '@/stores/settings'

defineOptions({ name: 'CameraPreview' })

const props = defineProps({
  autoStart: {
    type: Boolean,
    default: true,
  },
})

const emit = defineEmits(['ready', 'stopped', 'failed'])

const videoEl = ref<HTMLVideoElement | null>(null)
const loop = useDetectionLoop()
const cameraStore = useCameraStore()
const detectionStore = useDetectionStore()
const settingsStore = useSettingsStore()
const { isMirrored, isOverlayEnabled } = storeToRefs(settingsStore)

async function startPreview() {
  if (!videoEl.value) {
    return
  }

  try {
    await loop.startLoop(videoEl.value)
    emit('ready')
  } catch {
    emit('failed')
  }
}

async function stopPreview() {
  await loop.stopLoop()
  emit('stopped')
}

onMounted(() => {
  if (props.autoStart) {
    void startPreview()
  }
})

onBeforeUnmount(() => {
  void stopPreview()
})

onBeforeRouteLeave(() => {
  void stopPreview()
})
</script>

<template>
  <div class="panel overflow-hidden">
    <div class="relative aspect-video bg-zinc-900">
      <video
        ref="videoEl"
        class="h-full w-full object-cover"
        :class="{ '-scale-x-100': isMirrored }"
        autoplay
        muted
        playsinline
        aria-label="Live webcam preview"
      />

      <div
        v-show="isOverlayEnabled && detectionStore.landmarks.length > 0"
        class="pointer-events-none absolute inset-0"
        :class="{ '-scale-x-100': isMirrored }"
      >
        <slot name="overlay" :landmarks="detectionStore.landmarks" />
      </div>

      <div
        v-if="cameraStore.isStarting || detectionStore.isModelLoading"
        class="absolute inset-0 flex items-center justify-center bg-zinc-900/80"
      >
        <p class="text-sm text-white">
          {{ cameraStore.isStarting ? 'Starting camera…' : 'Loading face model…' }}
        </p>
      </div>

      <div
        v-else-if="cameraStore.errorMessage || detectionStore.modelError"
        class="absolute inset-0 flex items-center justify-center bg-zinc-900/90 p-4 text-center"
      >
        <p class="text-sm text-white">
          {{ cameraStore.errorMessage || detectionStore.modelError }}
        </p>
      </div>

      <div class="absolute left-3 top-3 bg-black/50 px-2 py-1 text-xs text-white">
        {{ cameraStore.statusLabel }}
      </div>
    </div>

    <div class="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200 px-4 py-3">
      <slot name="status" />
      <div class="flex flex-wrap gap-2">
        <button
          v-if="!detectionStore.isLoopRunning && !cameraStore.isStarting"
          class="btn-primary"
          type="button"
          @click="startPreview"
        >
          Start camera
        </button>
        <slot name="controls" :start="startPreview" :stop="stopPreview" />
      </div>
    </div>
  </div>
</template>
