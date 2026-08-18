import { computed, onMounted, onUnmounted, watch } from 'vue'
import { SIREN_SCORE_THRESHOLD } from '@/constants/siren'
import { startSiren, stopSiren, unlockSirenAudio } from '@/services/siren'
import { useDetectionStore } from '@/stores/detection'
import { useSettingsStore } from '@/stores/settings'
import { useSleepinessStore } from '@/stores/sleepiness'

export function useSiren() {
  const sleepinessStore = useSleepinessStore()
  const detectionStore = useDetectionStore()
  const settingsStore = useSettingsStore()

  const isSirenNeeded = computed(
    () =>
      settingsStore.isSirenEnabled &&
      detectionStore.isLoopRunning &&
      !detectionStore.isPaused &&
      sleepinessStore.smoothedScore > SIREN_SCORE_THRESHOLD,
  )

  const isSirenPlaying = computed(() => isSirenNeeded.value)

  async function syncSiren() {
    if (isSirenNeeded.value) {
      await startSiren()
      return
    }

    stopSiren()
  }

  function muteSiren() {
    settingsStore.isSirenEnabled = false
    stopSiren()
  }

  onMounted(() => {
    const unlock = () => {
      void unlockSirenAudio()
      window.removeEventListener('pointerdown', unlock)
    }

    window.addEventListener('pointerdown', unlock)
    void syncSiren()
  })

  watch(isSirenNeeded, () => {
    void syncSiren()
  })

  onUnmounted(() => {
    stopSiren()
  })

  return {
    isSirenPlaying,
    muteSiren,
    threshold: SIREN_SCORE_THRESHOLD,
  }
}
