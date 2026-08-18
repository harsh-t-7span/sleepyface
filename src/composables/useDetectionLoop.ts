import { computeFaceMetrics } from '@/services/faceDetection/metrics'
import { useDetectionStore } from '@/stores/detection'
import { useSleepinessStore } from '@/stores/sleepiness'
import { useBlinkDetection } from '@/composables/useBlinkDetection'
import { useCamera } from '@/composables/useCamera'
import { useDetectionHistory } from '@/composables/useDetectionHistory'
import { useExpressionDetection } from '@/composables/useExpressionDetection'
import { useFaceDetection } from '@/composables/useFaceDetection'
import { useSleepinessScore } from '@/composables/useSleepiness'
import { useYawnDetection } from '@/composables/useYawnDetection'
import { logError } from '@/utils/logger'

/**
 * Shared detection pipeline. Camera, landmarker, and rAF must be singletons so
 * preview, overlay, and controls all talk to the same webcam session.
 */
interface DetectionPipeline {
  camera: ReturnType<typeof useCamera>
  faceDetection: ReturnType<typeof useFaceDetection>
  expressionDetection: ReturnType<typeof useExpressionDetection>
  blinkDetection: ReturnType<typeof useBlinkDetection>
  yawnDetection: ReturnType<typeof useYawnDetection>
  sleepinessScore: ReturnType<typeof useSleepinessScore>
  history: ReturnType<typeof useDetectionHistory>
}

let pipeline: DetectionPipeline | null = null
let videoEl: HTMLVideoElement | null = null
let rafId = 0

function getPipeline(): DetectionPipeline {
  if (!pipeline) {
    pipeline = {
      camera: useCamera(),
      faceDetection: useFaceDetection(),
      expressionDetection: useExpressionDetection(),
      blinkDetection: useBlinkDetection(),
      yawnDetection: useYawnDetection(),
      sleepinessScore: useSleepinessScore(),
      history: useDetectionHistory(),
    }
  }

  return pipeline
}

export function useDetectionLoop() {
  const detectionStore = useDetectionStore()
  const sleepinessStore = useSleepinessStore()

  async function startLoop(element: HTMLVideoElement) {
    const active = getPipeline()
    if (detectionStore.isLoopRunning) {
      await stopLoop()
    }

    videoEl = element
    detectionStore.modelError = null

    try {
      await active.camera.startCamera(element)
      await active.faceDetection.initLandmarker()
      detectionStore.resetLiveSignals()
      active.blinkDetection.resetBlinkTracking()
      active.yawnDetection.resetYawnTracking()
      sleepinessStore.reset()
      active.history.startSession()
      detectionStore.isPaused = false
      detectionStore.isLoopRunning = true
      tick()
    } catch (error) {
      logError('detection-loop-start', error)
      await stopLoop()
    }
  }

  function tick() {
    const active = getPipeline()
    if (!detectionStore.isLoopRunning || !videoEl) {
      return
    }

    if (!detectionStore.isPaused) {
      const frame = active.faceDetection.detectFrame(videoEl)
      if (frame && frame.faceCount === 1) {
        const metrics = computeFaceMetrics(frame.landmarks)
        detectionStore.metrics = metrics
        if (metrics) {
          const now = performance.now()
          active.expressionDetection.updateExpression(frame.blendshapes, metrics.mar)
          active.blinkDetection.updateBlink(metrics.ear, now)
          active.yawnDetection.updateYawn(metrics.mar, now)
          active.sleepinessScore.recomputeScore()
          active.history.recordSample()
        }
      } else if (frame) {
        detectionStore.metrics = null
      }
    }

    rafId = window.requestAnimationFrame(tick)
  }

  function pauseLoop() {
    detectionStore.isPaused = true
  }

  function resumeLoop() {
    detectionStore.isPaused = false
  }

  async function stopLoop() {
    const active = getPipeline()
    detectionStore.isLoopRunning = false
    window.cancelAnimationFrame(rafId)
    rafId = 0
    active.history.endSession()
    active.camera.stopCamera(videoEl)
    videoEl = null
    detectionStore.isPaused = false
  }

  return {
    startLoop,
    stopLoop,
    pauseLoop,
    resumeLoop,
  }
}
