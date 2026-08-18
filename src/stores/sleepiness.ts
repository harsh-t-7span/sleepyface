import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { DISCLAIMER_TEXT } from '@/constants/sleepiness'
import type { ReportedSleep, SleepEstimate, SleepinessWeights } from '@/types/detection'
import { fatigueLabelFromScore } from '@/utils/sleepiness'
import { useSettingsStore } from '@/stores/settings'

export const useSleepinessStore = defineStore('sleepiness', () => {
  const score = ref(0)
  const smoothedScore = ref(0)
  const signals = ref<SleepinessWeights>({
    eyeClosure: 0,
    blinkPattern: 0,
    yawning: 0,
    expression: 0,
  })
  const reportedSleep = ref<ReportedSleep | null>(null)
  const estimate = ref<SleepEstimate | null>(null)

  const settingsStore = useSettingsStore()

  const level = computed(() => {
    const match = settingsStore.levels.find(
      (item) => smoothedScore.value >= item.min && smoothedScore.value <= item.max,
    )
    return match ?? settingsStore.levels[settingsStore.levels.length - 1] ?? null
  })

  const fatigueLabel = computed(() => fatigueLabelFromScore(smoothedScore.value))
  const disclaimer = DISCLAIMER_TEXT

  function reset() {
    score.value = 0
    smoothedScore.value = 0
    signals.value = {
      eyeClosure: 0,
      blinkPattern: 0,
      yawning: 0,
      expression: 0,
    }
    estimate.value = null
  }

  return {
    score,
    smoothedScore,
    signals,
    reportedSleep,
    estimate,
    level,
    fatigueLabel,
    disclaimer,
    reset,
  }
})
