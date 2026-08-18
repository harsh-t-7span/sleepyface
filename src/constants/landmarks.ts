import type { ExpressionName } from '@/types/detection'

/** MediaPipe 6-point eye contour used for Eye Aspect Ratio. */
export const LEFT_EYE_EAR = [33, 160, 158, 133, 153, 144] as const
export const RIGHT_EYE_EAR = [362, 385, 387, 263, 373, 380] as const

/** Inner-lip landmarks used for Mouth Aspect Ratio / yawn detection. */
export const MOUTH_MAR = {
  left: 78,
  right: 308,
  top: 13,
  bottom: 14,
} as const

export const EXPRESSION_LABELS: Record<ExpressionName, string> = {
  neutral: 'Neutral',
  happy: 'Happy',
  sad: 'Sad',
  angry: 'Angry',
  surprised: 'Surprised',
  fearful: 'Fearful',
  disgusted: 'Disgusted',
}

export const EXPRESSION_EMOJIS: Record<ExpressionName, string> = {
  neutral: '😐',
  happy: '😄',
  sad: '😢',
  angry: '😠',
  surprised: '😲',
  fearful: '😨',
  disgusted: '🤢',
}

export const EXPRESSION_NAMES = Object.keys(EXPRESSION_LABELS) as ExpressionName[]

export const MIN_LANDMARK_COUNT = 468
export const MAX_FACES = 2
export const SAMPLE_INTERVAL_MS = 2000
export const MAX_SESSION_SAMPLES = 400
export const MAX_STORED_SESSIONS = 50
export const DETECTION_MIN_INTERVAL_MS = 50
