import { markRaw, shallowRef } from 'vue'
import type { FaceLandmarker, Category } from '@mediapipe/tasks-vision'
import { DETECTION_MIN_INTERVAL_MS } from '@/constants/landmarks'
import { createFaceLandmarker } from '@/services/faceDetection/landmarker'
import { useDetectionStore } from '@/stores/detection'
import type { Point2d } from '@/types/detection'
import { logError } from '@/utils/logger'

export interface FaceFrameResult {
  faceCount: number
  landmarks: Point2d[]
  blendshapes: Category[]
}

export function useFaceDetection() {
  const detectionStore = useDetectionStore()
  const landmarkerRef = shallowRef<FaceLandmarker | null>(null)
  let lastTimestamp = 0
  let lastDetectAt = 0

  async function initLandmarker() {
    if (landmarkerRef.value) {
      detectionStore.isModelReady = true
      return
    }

    detectionStore.isModelLoading = true
    detectionStore.modelError = null

    try {
      const instance = await createFaceLandmarker()
      landmarkerRef.value = markRaw(instance)
      detectionStore.isModelReady = true
    } catch (error) {
      logError('face-landmarker-init', error)
      detectionStore.modelError =
        'The face detection model failed to load. Check your network connection and refresh.'
      detectionStore.isModelReady = false
      throw error
    } finally {
      detectionStore.isModelLoading = false
    }
  }

  function detectFrame(videoEl: HTMLVideoElement): FaceFrameResult | null {
    const landmarker = landmarkerRef.value
    if (!landmarker || videoEl.readyState < 2 || videoEl.videoWidth === 0) {
      return null
    }

    const now = performance.now()
    if (now - lastDetectAt < DETECTION_MIN_INTERVAL_MS) {
      return null
    }

    const timestamp = now <= lastTimestamp ? lastTimestamp + 1 : now
    lastTimestamp = timestamp
    lastDetectAt = now

    const result = landmarker.detectForVideo(videoEl, timestamp)
    const faceCount = result.faceLandmarks.length
    const firstFace = result.faceLandmarks[0] ?? []
    const landmarks = firstFace.map((point) => ({ x: point.x, y: point.y }))
    const blendshapes = result.faceBlendshapes[0]?.categories ?? []

    detectionStore.faceCount = faceCount
    detectionStore.landmarks = landmarks

    return { faceCount, landmarks, blendshapes }
  }

  function disposeLandmarker() {
    landmarkerRef.value?.close()
    landmarkerRef.value = null
    detectionStore.isModelReady = false
    lastTimestamp = 0
    lastDetectAt = 0
  }

  return {
    initLandmarker,
    detectFrame,
    disposeLandmarker,
  }
}
