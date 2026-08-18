import { EXPRESSION_NAMES } from '@/constants/landmarks'
import type { Category } from '@mediapipe/tasks-vision'
import type { ExpressionName, ExpressionResult } from '@/types/detection'
import { clamp } from '@/utils/number'

function blendshapeScore(categories: Category[], names: string[]): number {
  const matches = names.map((name) => {
    const match = categories.find((item) => item.categoryName === name)
    return match?.score ?? 0
  })

  if (matches.length === 0) {
    return 0
  }

  return matches.reduce((sum, score) => sum + score, 0) / matches.length
}

function emptyScores(): Record<ExpressionName, number> {
  return {
    neutral: 0,
    happy: 0,
    sad: 0,
    angry: 0,
    surprised: 0,
    fearful: 0,
    disgusted: 0,
  }
}

/**
 * Maps MediaPipe ARKit blendshapes onto the seven display expressions.
 * High jawOpen is treated as a yawn candidate, not surprise, when MAR is large.
 */
export function mapBlendshapesToExpression(
  categories: Category[],
  mar: number,
): ExpressionResult {
  const scores = emptyScores()

  scores.happy = blendshapeScore(categories, ['mouthSmileLeft', 'mouthSmileRight'])
  scores.sad = blendshapeScore(categories, [
    'mouthFrownLeft',
    'mouthFrownRight',
    'browInnerUp',
  ])
  scores.angry = blendshapeScore(categories, ['browDownLeft', 'browDownRight'])
  scores.fearful = blendshapeScore(categories, [
    'eyeWideLeft',
    'eyeWideRight',
    'browInnerUp',
    'mouthStretchLeft',
    'mouthStretchRight',
  ])
  scores.disgusted = blendshapeScore(categories, [
    'noseSneerLeft',
    'noseSneerRight',
    'mouthUpperUpLeft',
    'mouthUpperUpRight',
  ])

  const surpriseRaw = blendshapeScore(categories, [
    'eyeWideLeft',
    'eyeWideRight',
    'browInnerUp',
    'jawOpen',
  ])
  scores.surprised = mar > 0.45 ? surpriseRaw * 0.25 : surpriseRaw

  const strongest = EXPRESSION_NAMES.filter((name) => name !== 'neutral').reduce(
    (current, name) => (scores[name] > scores[current] ? name : current),
    'happy' as ExpressionName,
  )

  const strongestScore = scores[strongest]
  if (strongestScore < 0.32) {
    scores.neutral = clamp(1 - strongestScore, 0, 1)
    return {
      name: 'neutral',
      confidence: roundConfidence(scores.neutral),
      scores,
    }
  }

  return {
    name: strongest,
    confidence: roundConfidence(strongestScore),
    scores,
  }
}

function roundConfidence(score: number): number {
  return Math.round(clamp(score, 0, 1) * 100)
}
