import { useCameraStore } from '@/stores/camera'
import { logError } from '@/utils/logger'

function toCameraErrorMessage(error: unknown): string {
  if (!(error instanceof DOMException) && !(error instanceof Error)) {
    return 'Camera access failed. Check your browser permissions and try again.'
  }

  if (error.name === 'NotAllowedError') {
    return 'Camera permission was denied. Allow camera access to start detection.'
  }

  if (error.name === 'NotFoundError') {
    return 'No camera was found on this device.'
  }

  if (error.name === 'NotReadableError') {
    return 'The camera is already in use by another application.'
  }

  return error.message || 'Camera access failed. Check your browser permissions and try again.'
}

export function useCamera() {
  const cameraStore = useCameraStore()

  async function startCamera(videoEl: HTMLVideoElement) {
    cameraStore.setErrorMessage(null)
    cameraStore.setIsStarting(true)

    try {
      const nextStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      })

      videoEl.srcObject = nextStream
      await videoEl.play()
      cameraStore.setStream(nextStream)
      cameraStore.setIsActive(true)
      cameraStore.setHasPermission(true)
    } catch (error) {
      logError('camera-start', error)
      cameraStore.setHasPermission(false)
      cameraStore.setErrorMessage(toCameraErrorMessage(error))
      throw error
    } finally {
      cameraStore.setIsStarting(false)
    }
  }

  function stopCamera(videoEl?: HTMLVideoElement | null) {
    const activeStream = cameraStore.stream
    activeStream?.getTracks().forEach((track) => track.stop())

    if (videoEl) {
      videoEl.srcObject = null
    }

    cameraStore.reset()
  }

  return {
    startCamera,
    stopCamera,
  }
}
