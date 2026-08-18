import type { Category } from '@mediapipe/tasks-vision'
import { useDetectionStore } from '@/stores/detection'
import { mapBlendshapesToExpression } from '@/utils/expression'

export function useExpressionDetection() {
  const detectionStore = useDetectionStore()

  function updateExpression(blendshapes: Category[], mar: number) {
    const result = mapBlendshapesToExpression(blendshapes, mar)
    detectionStore.expression = result.name
    detectionStore.expressionConfidence = result.confidence
  }

  return {
    updateExpression,
  }
}
