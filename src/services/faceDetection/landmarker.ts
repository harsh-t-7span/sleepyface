/**
 * Creates a MediaPipe Face Landmarker.
 * Context7 MCP was not available; setup follows the official Web guide:
 * https://developers.google.com/edge/mediapipe/solutions/vision/face_landmarker/web_js
 */
import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision'
import { MAX_FACES } from '@/constants/landmarks'
import { readRequiredEnv } from '@/utils/env'
import { logError } from '@/utils/logger'

async function createWithDelegate(delegate: 'GPU' | 'CPU') {
  const wasmUrl = readRequiredEnv('VITE_MEDIAPIPE_WASM_URL')
  const modelUrl = readRequiredEnv('VITE_FACE_LANDMARKER_MODEL_URL')
  const vision = await FilesetResolver.forVisionTasks(wasmUrl)

  return FaceLandmarker.createFromOptions(vision, {
    baseOptions: {
      modelAssetPath: modelUrl,
      delegate,
    },
    runningMode: 'VIDEO',
    numFaces: MAX_FACES,
    outputFaceBlendshapes: true,
    minFaceDetectionConfidence: 0.5,
    minFacePresenceConfidence: 0.5,
    minTrackingConfidence: 0.5,
  })
}

export async function createFaceLandmarker(): Promise<FaceLandmarker> {
  try {
    return await createWithDelegate('GPU')
  } catch (error) {
    logError('landmarker-gpu', error)
    return createWithDelegate('CPU')
  }
}
