import { HISTORY_WINDOW_MS } from '@/constants/sleepiness'
import { useDetectionStore } from '@/stores/detection'
import { useSettingsStore } from '@/stores/settings'

interface YawnEvent {
  at: number
  durationMs: number
}

export function useYawnDetection() {
  const detectionStore = useDetectionStore()
  const settingsStore = useSettingsStore()

  let openStartedAt: number | null = null
  let countedCurrentYawn = false
  let yawns: YawnEvent[] = []

  function updateYawn(mar: number, timestamp: number) {
    const { marYawn, yawnMinMs } = settingsStore.thresholds

    if (mar >= marYawn) {
      if (openStartedAt === null) {
        openStartedAt = timestamp
        countedCurrentYawn = false
      }

      const durationMs = timestamp - openStartedAt
      detectionStore.isYawning = durationMs >= yawnMinMs

      if (!countedCurrentYawn && durationMs >= yawnMinMs) {
        countedCurrentYawn = true
        detectionStore.yawnCount += 1
      }
    } else if (openStartedAt !== null) {
      const durationMs = timestamp - openStartedAt
      if (countedCurrentYawn) {
        yawns.push({ at: timestamp, durationMs })
      }
      openStartedAt = null
      countedCurrentYawn = false
      detectionStore.isYawning = false
    } else {
      detectionStore.isYawning = false
    }

    yawns = yawns.filter((yawn) => timestamp - yawn.at <= HISTORY_WINDOW_MS * 5)
    const lastMinute = yawns.filter((yawn) => timestamp - yawn.at <= HISTORY_WINDOW_MS)
    const lastFiveMin = yawns.filter((yawn) => timestamp - yawn.at <= HISTORY_WINDOW_MS * 5)

    detectionStore.yawnsPerMinute = lastMinute.length
    detectionStore.yawnsLastFiveMin = lastFiveMin.length
    detectionStore.averageYawnDurationSec =
      yawns.length === 0
        ? 0
        : yawns.reduce((sum, yawn) => sum + yawn.durationMs, 0) / yawns.length / 1000
  }

  function resetYawnTracking() {
    openStartedAt = null
    countedCurrentYawn = false
    yawns = []
  }

  return {
    updateYawn,
    resetYawnTracking,
  }
}
