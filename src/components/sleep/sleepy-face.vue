<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useDetectionStore } from '@/stores/detection'
import { useSleepinessStore } from '@/stores/sleepiness'
import { resolveSleepyMood } from '@/utils/sleepyFace'

defineOptions({ name: 'SleepyFace' })

/** Cartoon face that droops, yawns, and nods off with the live sleepiness score. */

const detectionStore = useDetectionStore()
const sleepinessStore = useSleepinessStore()
const { isLoopRunning, isPaused, hasFace, isYawning, eyeStatus } = storeToRefs(detectionStore)
const { smoothedScore, level } = storeToRefs(sleepinessStore)

const mood = computed(() =>
  resolveSleepyMood({
    isLive: isLoopRunning.value,
    isPaused: isPaused.value,
    hasFace: hasFace.value,
    isYawning: isYawning.value,
    eyeStatus: eyeStatus.value,
    levelId: level.value?.id,
    score: smoothedScore.value,
  }),
)

const eyeOpenness = computed(() => {
  if (mood.value.areEyesClosed) {
    return 0
  }

  return Math.max(1.6, 10 * (1 - mood.value.droop * 0.88))
})

const browOffset = computed(() => mood.value.droop * 8)
const zzzCount = computed(() => {
  if (!mood.value.showZzz) {
    return 0
  }

  if (mood.value.droop >= 0.75) {
    return 3
  }

  if (mood.value.droop >= 0.5) {
    return 2
  }

  return 1
})

const mouthPath = computed(() => {
  if (mood.value.isYawning) {
    return ''
  }

  if (mood.value.droop >= 0.7) {
    return 'M 78 136 Q 100 128 122 136'
  }

  if (mood.value.droop >= 0.4) {
    return 'M 80 132 H 120'
  }

  return 'M 76 124 Q 100 142 124 124'
})

const faceClass = computed(() => ({
  'sleepy-face--nod': mood.value.droop >= 0.7,
  'sleepy-face--yawn': mood.value.isYawning,
}))
</script>

<template>
  <article class="panel panel-pad" :aria-label="mood.headline">
    <div class="flex flex-col items-center gap-6 sm:flex-row sm:items-center">
      <div class="sleepy-face relative h-40 w-40 shrink-0 text-zinc-900" :class="faceClass">
        <svg viewBox="0 0 200 200" class="h-full w-full" aria-hidden="true">
          <circle cx="100" cy="104" r="72" fill="white" stroke="currentColor" stroke-width="3" />

          <ellipse
            v-if="mood.droop >= 0.45"
            cx="58"
            cy="118"
            rx="12"
            ry="7"
            class="fill-zinc-900 opacity-10"
          />
          <ellipse
            v-if="mood.droop >= 0.45"
            cx="142"
            cy="118"
            rx="12"
            ry="7"
            class="fill-zinc-900 opacity-10"
          />

          <path
            :d="`M 62 ${78 + browOffset} Q 74 ${72 + browOffset} 86 ${78 + browOffset}`"
            fill="none"
            stroke="currentColor"
            stroke-width="3"
            stroke-linecap="round"
          />
          <path
            :d="`M 114 ${78 + browOffset} Q 126 ${72 + browOffset} 138 ${78 + browOffset}`"
            fill="none"
            stroke="currentColor"
            stroke-width="3"
            stroke-linecap="round"
          />

          <g v-if="eyeOpenness > 2">
            <ellipse cx="74" cy="96" rx="12" :ry="eyeOpenness" fill="white" stroke="currentColor" stroke-width="3" />
            <circle cx="74" cy="96" r="4" fill="currentColor" />
            <ellipse cx="126" cy="96" rx="12" :ry="eyeOpenness" fill="white" stroke="currentColor" stroke-width="3" />
            <circle cx="126" cy="96" r="4" fill="currentColor" />
          </g>
          <g v-else>
            <path d="M 62 96 Q 74 102 86 96" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" />
            <path d="M 114 96 Q 126 102 138 96" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" />
          </g>

          <ellipse
            v-if="mood.isYawning"
            cx="100"
            cy="138"
            rx="18"
            ry="22"
            fill="white"
            stroke="currentColor"
            stroke-width="3"
          />
          <ellipse v-if="mood.isYawning" cx="100" cy="140" rx="8" ry="10" class="fill-zinc-900" />
          <path
            v-else
            :d="mouthPath"
            fill="none"
            stroke="currentColor"
            stroke-width="3"
            stroke-linecap="round"
          />
        </svg>

        <p v-if="zzzCount > 0" class="sleepy-face__zzz" aria-hidden="true">
          {{ 'z'.repeat(zzzCount) }}
        </p>
      </div>

      <div class="min-w-0 text-center sm:text-left">
        <p class="kicker">Sleepy Face</p>
        <p class="mt-2 text-2xl font-medium" aria-live="polite">{{ mood.headline }}</p>
        <p class="muted mt-2 max-w-md">{{ mood.quip }}</p>
        <p class="mt-4 text-sm">
          Sleepiness
          <span class="font-medium text-zinc-900">{{ Math.round(smoothedScore) }}</span>
          <span class="text-zinc-500"> / 100</span>
          <span v-if="level" class="text-zinc-500"> · {{ level.label }}</span>
        </p>
      </div>
    </div>
  </article>
</template>

<style scoped>
.sleepy-face--nod {
  animation: sleepy-nod 2.8s ease-in-out infinite;
  transform-origin: 50% 80%;
}

.sleepy-face--yawn .sleepy-face__zzz {
  animation-duration: 1.4s;
}

.sleepy-face__zzz {
  position: absolute;
  right: 0.25rem;
  top: 0.25rem;
  font-size: 1.25rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  color: rgb(113 113 122);
  animation: sleepy-zzz 2.4s ease-in-out infinite;
}

@keyframes sleepy-nod {
  0%,
  100% {
    transform: rotate(0deg) translateY(0);
  }

  45% {
    transform: rotate(7deg) translateY(4px);
  }

  70% {
    transform: rotate(3deg) translateY(1px);
  }
}

@keyframes sleepy-zzz {
  0%,
  100% {
    opacity: 0.35;
    transform: translateY(0);
  }

  50% {
    opacity: 1;
    transform: translateY(-8px);
  }
}
</style>
