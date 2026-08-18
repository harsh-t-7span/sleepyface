import { defineStore } from 'pinia'
import { computed, ref, shallowRef } from 'vue'

export const useCameraStore = defineStore('camera', () => {
  const isActive = ref(false)
  const isStarting = ref(false)
  const hasPermission = ref<boolean | null>(null)
  const errorMessage = ref<string | null>(null)
  const stream = shallowRef<MediaStream | null>(null)

  const statusLabel = computed(() => {
    if (isStarting.value) {
      return 'Starting camera'
    }
    if (isActive.value) {
      return 'Camera on'
    }
    if (hasPermission.value === false) {
      return 'Permission needed'
    }
    return 'Camera off'
  })

  function setStream(nextStream: MediaStream | null) {
    stream.value = nextStream
  }

  function setIsActive(nextValue: boolean) {
    isActive.value = nextValue
  }

  function setIsStarting(nextValue: boolean) {
    isStarting.value = nextValue
  }

  function setHasPermission(nextValue: boolean | null) {
    hasPermission.value = nextValue
  }

  function setErrorMessage(message: string | null) {
    errorMessage.value = message
  }

  function reset() {
    isActive.value = false
    isStarting.value = false
    errorMessage.value = null
    stream.value = null
  }

  return {
    isActive,
    isStarting,
    hasPermission,
    errorMessage,
    stream,
    statusLabel,
    setStream,
    setIsActive,
    setIsStarting,
    setHasPermission,
    setErrorMessage,
    reset,
  }
})
