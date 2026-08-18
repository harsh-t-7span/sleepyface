import { SAMPLE_INTERVAL_MS, MAX_SESSION_SAMPLES } from '@/constants/landmarks'
import { useDetectionStore } from '@/stores/detection'
import { useHistoryStore } from '@/stores/history'
import { useSettingsStore } from '@/stores/settings'
import { useSleepinessStore } from '@/stores/sleepiness'
import type { DetectionSession } from '@/types/detection'
import { emptyExpressionCounts, levelIdFromScore } from '@/utils/sleepiness'

export function useDetectionHistory() {
  const historyStore = useHistoryStore()
  const detectionStore = useDetectionStore()
  const sleepinessStore = useSleepinessStore()
  const settingsStore = useSettingsStore()
  let lastSampleAt = 0
  let sampleCount = 0
  let scoreTotal = 0

  function startSession() {
    const session: DetectionSession = {
      id: crypto.randomUUID(),
      startedAt: new Date().toISOString(),
      endedAt: null,
      durationMs: 0,
      averageScore: 0,
      maxScore: 0,
      blinkCount: 0,
      yawnCount: 0,
      longClosureCount: 0,
      expressionCounts: emptyExpressionCounts(),
      samples: [],
      reportedSleepHours: sleepinessStore.reportedSleep?.durationHours ?? null,
      levelId: 'alert',
    }

    lastSampleAt = 0
    sampleCount = 0
    scoreTotal = 0
    historyStore.setActiveSession(session)
    historyStore.upsertSession(session)
  }

  function recordSample() {
    const session = historyStore.activeSession
    if (!session) {
      return
    }

    const now = Date.now()
    if (lastSampleAt !== 0 && now - lastSampleAt < SAMPLE_INTERVAL_MS) {
      return
    }

    lastSampleAt = now
    const score = sleepinessStore.smoothedScore
    sampleCount += 1
    scoreTotal += score
    session.expressionCounts[detectionStore.expression] += 1
    session.maxScore = Math.max(session.maxScore, score)
    session.averageScore = scoreTotal / sampleCount
    session.blinkCount = detectionStore.blinkCount
    session.yawnCount = detectionStore.yawnCount
    session.longClosureCount = detectionStore.longClosureCount
    session.reportedSleepHours = sleepinessStore.reportedSleep?.durationHours ?? null
    session.durationMs = now - new Date(session.startedAt).getTime()
    session.levelId = levelIdFromScore(session.averageScore, settingsStore.levels)

    if (session.samples.length < MAX_SESSION_SAMPLES) {
      session.samples.push({
        elapsedMs: session.durationMs,
        score,
        expression: detectionStore.expression,
        ear: detectionStore.metrics?.ear ?? 0,
        mar: detectionStore.metrics?.mar ?? 0,
        blinkRate: detectionStore.blinkRate,
      })
    }

    historyStore.upsertSession({ ...session, samples: [...session.samples] })
  }

  function endSession() {
    const session = historyStore.activeSession
    if (!session) {
      return
    }

    session.endedAt = new Date().toISOString()
    session.durationMs = Date.now() - new Date(session.startedAt).getTime()
    session.blinkCount = detectionStore.blinkCount
    session.yawnCount = detectionStore.yawnCount
    session.longClosureCount = detectionStore.longClosureCount
    session.reportedSleepHours = sleepinessStore.reportedSleep?.durationHours ?? null
    session.levelId = levelIdFromScore(session.averageScore, settingsStore.levels)
    historyStore.upsertSession({ ...session, samples: [...session.samples] })
    historyStore.setActiveSession(null)
  }

  return {
    startSession,
    recordSample,
    endSession,
  }
}
