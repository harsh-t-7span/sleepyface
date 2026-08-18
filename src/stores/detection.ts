import { defineStore } from 'pinia'
import { computed, ref, shallowRef } from 'vue'
import type {
  ExpressionName,
  EyeStatus,
  FaceMetrics,
  Point2d,
} from '@/types/detection'

export const useDetectionStore = defineStore('detection', () => {
  const isModelReady = ref(false)
  const isModelLoading = ref(false)
  const isPaused = ref(false)
  const isLoopRunning = ref(false)
  const modelError = ref<string | null>(null)
  const faceCount = ref(0)
  const expression = ref<ExpressionName>('neutral')
  const expressionConfidence = ref(0)
  const eyeStatus = ref<EyeStatus>('open')
  const blinkCount = ref(0)
  const blinkRate = ref(0)
  const meanBlinkDurationMs = ref(0)
  const longClosureCount = ref(0)
  const perclos = ref(0)
  const yawnCount = ref(0)
  const yawnsPerMinute = ref(0)
  const averageYawnDurationSec = ref(0)
  const isYawning = ref(false)
  const yawnsLastFiveMin = ref(0)
  const metrics = ref<FaceMetrics | null>(null)
  const landmarks = shallowRef<Point2d[]>([])

  const hasFace = computed(() => faceCount.value === 1)
  const hasMultipleFaces = computed(() => faceCount.value > 1)
  const hasNoFace = computed(() => faceCount.value === 0 && isLoopRunning.value && !isPaused.value)

  function resetLiveSignals() {
    faceCount.value = 0
    expression.value = 'neutral'
    expressionConfidence.value = 0
    eyeStatus.value = 'open'
    blinkCount.value = 0
    blinkRate.value = 0
    meanBlinkDurationMs.value = 0
    longClosureCount.value = 0
    perclos.value = 0
    yawnCount.value = 0
    yawnsPerMinute.value = 0
    averageYawnDurationSec.value = 0
    isYawning.value = false
    yawnsLastFiveMin.value = 0
    metrics.value = null
    landmarks.value = []
  }

  return {
    isModelReady,
    isModelLoading,
    isPaused,
    isLoopRunning,
    modelError,
    faceCount,
    expression,
    expressionConfidence,
    eyeStatus,
    blinkCount,
    blinkRate,
    meanBlinkDurationMs,
    longClosureCount,
    perclos,
    yawnCount,
    yawnsPerMinute,
    averageYawnDurationSec,
    isYawning,
    yawnsLastFiveMin,
    metrics,
    landmarks,
    hasFace,
    hasMultipleFaces,
    hasNoFace,
    resetLiveSignals,
  }
})
