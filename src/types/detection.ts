export type ExpressionName =
  | 'neutral'
  | 'happy'
  | 'sad'
  | 'angry'
  | 'surprised'
  | 'fearful'
  | 'disgusted'

export type EyeStatus = 'open' | 'partially-closed' | 'closed'

export type SleepinessLevelId =
  | 'alert'
  | 'normal'
  | 'slightly-sleepy'
  | 'very-sleepy'
  | 'extremely-sleepy'

export type EstimateConfidence = 'low' | 'moderate' | 'high'

export type FatigueLabel = 'Low' | 'Moderate' | 'High' | 'Critical'

export interface Point2d {
  x: number
  y: number
}

export interface SleepinessLevel {
  id: SleepinessLevelId
  label: string
  min: number
  max: number
}

export interface SleepinessWeights {
  eyeClosure: number
  blinkPattern: number
  yawning: number
  expression: number
}

export interface DetectionThresholds {
  earBlink: number
  earClosed: number
  marYawn: number
  blinkMinMs: number
  blinkMaxMs: number
  longClosureMs: number
  yawnMinMs: number
}

export interface FaceMetrics {
  ear: number
  mar: number
  leftEar: number
  rightEar: number
}

export interface ExpressionResult {
  name: ExpressionName
  confidence: number
  scores: Record<ExpressionName, number>
}

export interface SleepEstimate {
  rangeLabel: string
  minHours: number
  maxHours: number | null
  confidence: EstimateConfidence
  comparisonNote: string | null
}

export interface ReportedSleep {
  lastSleepAt: string
  wokeAt: string
  durationHours: number | null
}

export interface SessionSample {
  elapsedMs: number
  score: number
  expression: ExpressionName
  ear: number
  mar: number
  blinkRate: number
}

export interface DetectionSession {
  id: string
  startedAt: string
  endedAt: string | null
  durationMs: number
  averageScore: number
  maxScore: number
  blinkCount: number
  yawnCount: number
  longClosureCount: number
  expressionCounts: Record<ExpressionName, number>
  samples: SessionSample[]
  reportedSleepHours: number | null
  levelId: SleepinessLevelId
}

export interface AppSettings {
  isMirrored: boolean
  isOverlayEnabled: boolean
  isSirenEnabled: boolean
  weights: SleepinessWeights
  levels: SleepinessLevel[]
  thresholds: DetectionThresholds
}
