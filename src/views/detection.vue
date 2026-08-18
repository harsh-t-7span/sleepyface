<script setup lang="ts">
import { computed, provide } from 'vue'
import { storeToRefs } from 'pinia'
import CameraPreview from '@/components/camera/camera-preview.vue'
import DetectionControls from '@/components/camera/detection-controls.vue'
import FaceOverlay from '@/components/camera/face-overlay.vue'
import BlinkCounter from '@/components/detection/blink-counter.vue'
import ExpressionCard from '@/components/detection/expression-card.vue'
import EyeStatusCard from '@/components/detection/eye-status.vue'
import FacePresence from '@/components/detection/face-presence.vue'
import YawnCounter from '@/components/detection/yawn-counter.vue'
import SleepyFace from '@/components/sleep/sleepy-face.vue'
import AlertBanner from '@/components/ui/alert-banner.vue'
import PageHeading from '@/components/ui/page-heading.vue'
import { DETECTION_SESSION_KEY } from '@/constants/injectionKeys'
import { useDetectionStore } from '@/stores/detection'
import { useSleepinessStore } from '@/stores/sleepiness'

defineOptions({ name: 'DetectionView' })

const detectionStore = useDetectionStore()
const sleepinessStore = useSleepinessStore()
const { isLoopRunning, faceCount } = storeToRefs(detectionStore)

provide(DETECTION_SESSION_KEY, {
  isLive: isLoopRunning,
  faceCount,
})

const isHighRisk = computed(() => sleepinessStore.level?.id === 'extremely-sleepy')
</script>

<template>
  <section>
    <PageHeading
      kicker="Live sleepy-face lab"
      title="Detection"
      description="Point the webcam at your face. Sleepy Face watches blinks, yawns, and expressions — then roasts your alertness."
    />

    <Transition name="fade">
      <AlertBanner
        v-if="isHighRisk"
        class="mb-6"
        variant="danger"
        title="Extremely sleepy signals detected"
      >
        Visible fatigue is very high. Check the dashboard for the scored estimate. This is not a medical diagnosis.
      </AlertBanner>
    </Transition>

    <CameraPreview>
      <template #overlay>
        <FaceOverlay />
      </template>
      <template #status>
        <FacePresence />
      </template>
      <template #controls>
        <DetectionControls />
      </template>
    </CameraPreview>

    <SleepyFace class="mt-6" />

    <div class="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <ExpressionCard />
      <EyeStatusCard />
      <BlinkCounter />
      <YawnCounter />
    </div>
  </section>
</template>
