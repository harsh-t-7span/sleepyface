import type { Point2d } from '@/types/detection'

export function distance2d(a: Point2d, b: Point2d): number {
  const dx = a.x - b.x
  const dy = a.y - b.y
  return Math.hypot(dx, dy)
}

export function getPoint(landmarks: Point2d[], index: number): Point2d | null {
  return landmarks[index] ?? null
}
