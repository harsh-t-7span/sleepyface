import {
  EYES_CLOSED_MOOD,
  IDLE_MOOD,
  LEVEL_MOODS,
  NO_FACE_MOOD,
  PAUSED_MOOD,
  SIGNAL_FUN_LABELS,
  YAWN_MOOD,
} from '@/constants/sleepyFace'
import type {
  EyeStatus,
  SleepinessLevelId,
  SleepinessWeights,
} from '@/types/detection'

export interface SleepyMoodInput {
  isLive: boolean
  isPaused: boolean
  hasFace: boolean
  isYawning: boolean
  eyeStatus: EyeStatus
  levelId: SleepinessLevelId | undefined
  score: number
}

export interface SleepyMoodView {
  headline: string
  quip: string
  droop: number
  showZzz: boolean
  isYawning: boolean
  areEyesClosed: boolean
}

/**
 * Turns live detection into face animation knobs and a short roast.
 * Live cues (yawn, closed eyes) win over the scored sleepiness band.
 */
export function resolveSleepyMood(input: SleepyMoodInput): SleepyMoodView {
  const droop = clampDroop(input.score / 100)
  const areEyesClosed = input.eyeStatus === 'closed'
  const showZzz = droop >= 0.4 || areEyesClosed || input.isYawning

  if (!input.isLive && input.score <= 1) {
    return toView(IDLE_MOOD, 0.15, false, false, false)
  }

  if (input.isPaused) {
    return toView(PAUSED_MOOD, Math.max(droop, 0.2), showZzz, false, false)
  }

  if (input.isLive && !input.hasFace) {
    return toView(NO_FACE_MOOD, 0.1, false, false, false)
  }

  if (input.isLive && input.isYawning) {
    return toView(YAWN_MOOD, Math.max(droop, 0.55), true, true, areEyesClosed)
  }

  if (input.isLive && areEyesClosed) {
    return toView(EYES_CLOSED_MOOD, Math.max(droop, 0.8), true, false, true)
  }

  const levelId = input.levelId ?? 'alert'
  return toView(LEVEL_MOODS[levelId], droop, showZzz, false, areEyesClosed)
}

/** Picks the strongest fatigue signal so the UI can say what is driving the score. */
export function dominantSignalNote(signals: SleepinessWeights): string {
  const ranked = [
    { value: signals.yawning, label: SIGNAL_FUN_LABELS.yawning },
    { value: signals.eyeClosure, label: SIGNAL_FUN_LABELS.eyeClosure },
    { value: signals.blinkPattern, label: SIGNAL_FUN_LABELS.blinkPattern },
    { value: signals.expression, label: SIGNAL_FUN_LABELS.expression },
  ].sort((left, right) => right.value - left.value)

  const top = ranked[0]
  if (!top || top.value < 12) {
    return 'Nothing dramatic yet. Keep facing the camera.'
  }

  return `Most of this reading comes from ${top.label}.`
}

function toView(
  copy: { headline: string; quip: string },
  droop: number,
  showZzz: boolean,
  isYawning: boolean,
  areEyesClosed: boolean,
): SleepyMoodView {
  return {
    headline: copy.headline,
    quip: copy.quip,
    droop: clampDroop(droop),
    showZzz,
    isYawning,
    areEyesClosed,
  }
}

function clampDroop(value: number): number {
  if (value < 0) {
    return 0
  }

  if (value > 1) {
    return 1
  }

  return value
}
