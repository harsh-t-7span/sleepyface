import type {
  DetectionThresholds,
  SleepinessLevel,
  SleepinessWeights,
} from '@/types/detection'

export const DEFAULT_WEIGHTS: SleepinessWeights = {
  eyeClosure: 40,
  blinkPattern: 20,
  yawning: 25,
  expression: 15,
}

export const DEFAULT_LEVELS: SleepinessLevel[] = [
  { id: 'alert', label: 'Alert', min: 0, max: 20 },
  { id: 'normal', label: 'Normal', min: 21, max: 40 },
  { id: 'slightly-sleepy', label: 'Slightly Sleepy', min: 41, max: 60 },
  { id: 'very-sleepy', label: 'Very Sleepy', min: 61, max: 80 },
  { id: 'extremely-sleepy', label: 'Extremely Sleepy', min: 81, max: 100 },
]

export const DEFAULT_THRESHOLDS: DetectionThresholds = {
  earBlink: 0.21,
  earClosed: 0.16,
  marYawn: 0.55,
  blinkMinMs: 80,
  blinkMaxMs: 450,
  longClosureMs: 500,
  yawnMinMs: 1200,
}

export const SCORE_SMOOTHING = 0.12
export const HISTORY_WINDOW_MS = 60_000
export const DISCLAIMER_TEXT =
  'This is an experimental estimate based on visible fatigue indicators and is not a medical measurement.'
