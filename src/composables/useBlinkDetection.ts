import { HISTORY_WINDOW_MS } from '@/constants/sleepiness'
import { useDetectionStore } from '@/stores/detection'
import { useSettingsStore } from '@/stores/settings'
import type { EyeStatus } from '@/types/detection'

interface BlinkEvent {
  at: number
  durationMs: number
}

interface ClosureSample {
  at: number
  isClosed: boolean
}

export function useBlinkDetection() {
  const detectionStore = useDetectionStore()
  const settingsStore = useSettingsStore()

  let closeStartedAt: number | null = null
  let blinks: BlinkEvent[] = []
  let closureSamples: ClosureSample[] = []

  function updateBlink(ear: number, timestamp: number) {
    const { earBlink, earClosed, blinkMinMs, blinkMaxMs, longClosureMs } = settingsStore.thresholds

    closureSamples.push({ at: timestamp, isClosed: ear < earBlink })
    closureSamples = closureSamples.filter((sample) => timestamp - sample.at <= HISTORY_WINDOW_MS)

    const closedSamples = closureSamples.filter((sample) => sample.isClosed).length
    detectionStore.perclos = closureSamples.length === 0 ? 0 : closedSamples / closureSamples.length

    if (ear < earBlink) {
      if (closeStartedAt === null) {
        closeStartedAt = timestamp
      }
    } else if (closeStartedAt !== null) {
      const durationMs = timestamp - closeStartedAt
      closeStartedAt = null

      if (durationMs >= longClosureMs) {
        detectionStore.longClosureCount += 1
      } else if (durationMs >= blinkMinMs && durationMs <= blinkMaxMs) {
        blinks.push({ at: timestamp, durationMs })
        detectionStore.blinkCount += 1
      }
    }

    blinks = blinks.filter((blink) => timestamp - blink.at <= HISTORY_WINDOW_MS)
    const blinkDurations = blinks.map((blink) => blink.durationMs)
    detectionStore.blinkRate = blinks.length
    detectionStore.meanBlinkDurationMs =
      blinkDurations.length === 0
        ? 0
        : blinkDurations.reduce((sum, value) => sum + value, 0) / blinkDurations.length
    detectionStore.eyeStatus = resolveEyeStatus(ear, earBlink, earClosed)
  }

  function resetBlinkTracking() {
    closeStartedAt = null
    blinks = []
    closureSamples = []
  }

  return {
    updateBlink,
    resetBlinkTracking,
  }
}

function resolveEyeStatus(ear: number, earBlink: number, earClosed: number): EyeStatus {
  if (ear < earClosed) {
    return 'closed'
  }
  if (ear < earBlink + 0.04) {
    return 'partially-closed'
  }
  return 'open'
}
