import { watch } from 'vue'
import { SCORE_SMOOTHING } from '@/constants/sleepiness'
import { useDetectionStore } from '@/stores/detection'
import { useHistoryStore } from '@/stores/history'
import { useSettingsStore } from '@/stores/settings'
import { useSleepinessStore } from '@/stores/sleepiness'
import {
  combineSleepinessScore,
  computeSignalScores,
  estimateSleepDeprivation,
} from '@/utils/sleepiness'

export function useSleepinessScore() {
  const detectionStore = useDetectionStore()
  const sleepinessStore = useSleepinessStore()
  const settingsStore = useSettingsStore()
  const historyStore = useHistoryStore()

  function recomputeScore() {
    const startedAt = historyStore.activeSession?.startedAt
    const sessionDurationMs = startedAt ? Date.now() - new Date(startedAt).getTime() : 0

    const signals = computeSignalScores({
      perclos: detectionStore.perclos,
      longClosureCount: detectionStore.longClosureCount,
      blinkRate: detectionStore.blinkRate,
      meanBlinkDurationMs: detectionStore.meanBlinkDurationMs,
      yawnsLastFiveMin: detectionStore.yawnsLastFiveMin,
      isYawning: detectionStore.isYawning,
      expression: detectionStore.expression,
      sessionDurationMs,
      reportedSleep: sleepinessStore.reportedSleep,
    })

    const rawScore = combineSleepinessScore(signals, settingsStore.weights)
    sleepinessStore.signals = signals
    sleepinessStore.score = rawScore
    sleepinessStore.smoothedScore =
      sleepinessStore.smoothedScore * (1 - SCORE_SMOOTHING) + rawScore * SCORE_SMOOTHING
    sleepinessStore.estimate = estimateSleepDeprivation(
      sleepinessStore.smoothedScore,
      sessionDurationMs,
      sleepinessStore.reportedSleep,
    )
  }

  watch(
    () => sleepinessStore.reportedSleep,
    () => {
      if (historyStore.activeSession) {
        recomputeScore()
      }
    },
  )

  return {
    recomputeScore,
  }
}
