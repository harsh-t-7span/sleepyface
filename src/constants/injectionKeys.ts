import type { InjectionKey, Ref } from 'vue'

export interface DetectionSessionContext {
  isLive: Ref<boolean>
  faceCount: Ref<number>
}

export const DETECTION_SESSION_KEY: InjectionKey<DetectionSessionContext> =
  Symbol('detection-session')
