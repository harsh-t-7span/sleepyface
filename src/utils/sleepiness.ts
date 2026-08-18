import { DEFAULT_LEVELS } from '@/constants/sleepiness'
import { EXPRESSION_NAMES } from '@/constants/landmarks'
import type {
  EstimateConfidence,
  ExpressionName,
  FatigueLabel,
  ReportedSleep,
  SleepEstimate,
  SleepinessLevel,
  SleepinessLevelId,
  SleepinessWeights,
} from '@/types/detection'
import { clamp } from '@/utils/number'
import { formatHoursRange } from '@/utils/format'

export interface SleepinessInputs {
  perclos: number
  longClosureCount: number
  blinkRate: number
  meanBlinkDurationMs: number
  yawnsLastFiveMin: number
  isYawning: boolean
  expression: ExpressionName
  sessionDurationMs: number
  reportedSleep: ReportedSleep | null
}

export function normalizeWeights(weights: SleepinessWeights): SleepinessWeights {
  const total =
    weights.eyeClosure + weights.blinkPattern + weights.yawning + weights.expression

  if (total <= 0) {
    return { eyeClosure: 0.4, blinkPattern: 0.2, yawning: 0.25, expression: 0.15 }
  }

  return {
    eyeClosure: weights.eyeClosure / total,
    blinkPattern: weights.blinkPattern / total,
    yawning: weights.yawning / total,
    expression: weights.expression / total,
  }
}

export function computeSignalScores(inputs: SleepinessInputs): SleepinessWeights {
  const eyeClosure = clamp(inputs.perclos * 80 + Math.min(inputs.longClosureCount, 8) * 2.5, 0, 100)

  const blinkDurationScore = clamp((inputs.meanBlinkDurationMs - 180) / 4, 0, 70)
  const blinkRateScore =
    inputs.blinkRate < 8
      ? clamp((8 - inputs.blinkRate) * 6, 0, 40)
      : inputs.blinkRate > 22
        ? clamp((inputs.blinkRate - 22) * 4, 0, 35)
        : 8
  const blinkPattern = clamp(blinkDurationScore + blinkRateScore, 0, 100)

  const yawning = clamp(inputs.yawnsLastFiveMin * 28 + (inputs.isYawning ? 18 : 0), 0, 100)

  const expressionMap: Record<ExpressionName, number> = {
    happy: 8,
    surprised: 12,
    disgusted: 28,
    neutral: 34,
    fearful: 48,
    angry: 42,
    sad: 58,
  }
  const expression = expressionMap[inputs.expression]

  return { eyeClosure, blinkPattern, yawning, expression }
}

export function combineSleepinessScore(
  signals: SleepinessWeights,
  weights: SleepinessWeights,
): number {
  const normalized = normalizeWeights(weights)
  return clamp(
    signals.eyeClosure * normalized.eyeClosure +
      signals.blinkPattern * normalized.blinkPattern +
      signals.yawning * normalized.yawning +
      signals.expression * normalized.expression,
    0,
    100,
  )
}

export function resolveSleepinessLevel(
  score: number,
  levels: SleepinessLevel[] = DEFAULT_LEVELS,
): SleepinessLevel {
  const match = levels.find((level) => score >= level.min && score <= level.max)
  return match ?? levels[levels.length - 1] ?? DEFAULT_LEVELS[4]!
}

export function fatigueLabelFromScore(score: number): FatigueLabel {
  if (score >= 81) {
    return 'Critical'
  }
  if (score >= 61) {
    return 'High'
  }
  if (score >= 41) {
    return 'Moderate'
  }
  return 'Low'
}

export function estimateSleepDeprivation(
  score: number,
  sessionDurationMs: number,
  reportedSleep: ReportedSleep | null,
): SleepEstimate {
  const bucket = deprivationBucket(score)
  const confidence = estimateConfidence(sessionDurationMs, reportedSleep)
  const comparisonNote = comparisonFromReportedSleep(score, reportedSleep)

  return {
    rangeLabel: formatHoursRange(bucket.minHours, bucket.maxHours),
    minHours: bucket.minHours,
    maxHours: bucket.maxHours,
    confidence,
    comparisonNote,
  }
}

function deprivationBucket(score: number): { minHours: number; maxHours: number | null } {
  if (score <= 20) {
    return { minHours: 0, maxHours: 2 }
  }
  if (score <= 40) {
    return { minHours: 2, maxHours: 4 }
  }
  if (score <= 60) {
    return { minHours: 4, maxHours: 6 }
  }
  if (score <= 80) {
    return { minHours: 6, maxHours: 8 }
  }
  return { minHours: 8, maxHours: null }
}

function estimateConfidence(
  sessionDurationMs: number,
  reportedSleep: ReportedSleep | null,
): EstimateConfidence {
  const hasDiary = Boolean(reportedSleep?.durationHours)
  if (sessionDurationMs < 90_000) {
    return 'low'
  }
  if (hasDiary && sessionDurationMs >= 180_000) {
    return 'high'
  }
  if (hasDiary || sessionDurationMs >= 180_000) {
    return 'moderate'
  }

  return 'low'
}

function comparisonFromReportedSleep(
  score: number,
  reportedSleep: ReportedSleep | null,
): string | null {
  const hours = reportedSleep?.durationHours
  if (hours === null || hours === undefined) {
    return null
  }

  if (hours >= 7 && score >= 61) {
    return 'Visible fatigue is higher than the self-reported sleep duration suggests.'
  }

  if (hours <= 5 && score >= 41) {
    return 'Detected fatigue is consistent with a shorter reported sleep duration.'
  }

  if (hours >= 7 && score <= 40) {
    return 'Detected alertness is consistent with the reported sleep duration.'
  }

  return 'Self-reported sleep and visible fatigue indicators only partially align.'
}

export function emptyExpressionCounts(): Record<ExpressionName, number> {
  return EXPRESSION_NAMES.reduce(
    (counts, name) => {
      counts[name] = 0
      return counts
    },
    {} as Record<ExpressionName, number>,
  )
}

export function levelIdFromScore(
  score: number,
  levels: SleepinessLevel[],
): SleepinessLevelId {
  return resolveSleepinessLevel(score, levels).id
}
