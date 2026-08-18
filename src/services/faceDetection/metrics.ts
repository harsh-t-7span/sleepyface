import { LEFT_EYE_EAR, MIN_LANDMARK_COUNT, MOUTH_MAR, RIGHT_EYE_EAR } from '@/constants/landmarks'
import type { FaceMetrics, Point2d } from '@/types/detection'
import { distance2d, getPoint } from '@/utils/geometry'

function eyeAspectRatio(landmarks: Point2d[], indices: readonly number[]): number {
  const p1 = getPoint(landmarks, indices[0] ?? 0)
  const p2 = getPoint(landmarks, indices[1] ?? 0)
  const p3 = getPoint(landmarks, indices[2] ?? 0)
  const p4 = getPoint(landmarks, indices[3] ?? 0)
  const p5 = getPoint(landmarks, indices[4] ?? 0)
  const p6 = getPoint(landmarks, indices[5] ?? 0)

  if (!p1 || !p2 || !p3 || !p4 || !p5 || !p6) {
    return 0
  }

  const vertical = distance2d(p2, p6) + distance2d(p3, p5)
  const horizontal = distance2d(p1, p4) * 2
  if (horizontal === 0) {
    return 0
  }

  return vertical / horizontal
}

export function computeFaceMetrics(landmarks: Point2d[]): FaceMetrics | null {
  if (landmarks.length < MIN_LANDMARK_COUNT) {
    return null
  }

  const leftEar = eyeAspectRatio(landmarks, LEFT_EYE_EAR)
  const rightEar = eyeAspectRatio(landmarks, RIGHT_EYE_EAR)
  const left = getPoint(landmarks, MOUTH_MAR.left)
  const right = getPoint(landmarks, MOUTH_MAR.right)
  const top = getPoint(landmarks, MOUTH_MAR.top)
  const bottom = getPoint(landmarks, MOUTH_MAR.bottom)

  if (!left || !right || !top || !bottom) {
    return null
  }

  const mouthWidth = distance2d(left, right)
  const mar = mouthWidth === 0 ? 0 : distance2d(top, bottom) / mouthWidth

  return {
    leftEar,
    rightEar,
    ear: (leftEar + rightEar) / 2,
    mar,
  }
}
