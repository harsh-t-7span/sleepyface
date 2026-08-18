import { defineStore } from 'pinia'
import { reactive, toRefs, watch } from 'vue'
import { DEFAULT_LEVELS, DEFAULT_THRESHOLDS, DEFAULT_WEIGHTS } from '@/constants/sleepiness'
import { SETTINGS_STORAGE_KEY } from '@/constants/storage'
import type { AppSettings } from '@/types/detection'
import { readJson, writeJson } from '@/utils/storage'

function createDefaultSettings(): AppSettings {
  return {
    isMirrored: true,
    isOverlayEnabled: true,
    isSirenEnabled: true,
    weights: { ...DEFAULT_WEIGHTS },
    levels: DEFAULT_LEVELS.map((level) => ({ ...level })),
    thresholds: { ...DEFAULT_THRESHOLDS },
  }
}

export const useSettingsStore = defineStore('settings', () => {
  const stored = readJson<AppSettings>(SETTINGS_STORAGE_KEY, createDefaultSettings())
  const settings = reactive<AppSettings>({
    ...createDefaultSettings(),
    ...stored,
    weights: { ...DEFAULT_WEIGHTS, ...stored.weights },
    thresholds: { ...DEFAULT_THRESHOLDS, ...stored.thresholds },
    isSirenEnabled: stored.isSirenEnabled ?? true,
    levels: stored.levels?.length ? stored.levels.map((level) => ({ ...level })) : createDefaultSettings().levels,
  })

  watch(
    settings,
    () => {
      writeJson(SETTINGS_STORAGE_KEY, settings)
    },
    { deep: true },
  )

  function resetToDefaults() {
    const defaults = createDefaultSettings()
    settings.isMirrored = defaults.isMirrored
    settings.isOverlayEnabled = defaults.isOverlayEnabled
    settings.isSirenEnabled = defaults.isSirenEnabled
    Object.assign(settings.weights, defaults.weights)
    Object.assign(settings.thresholds, defaults.thresholds)
    settings.levels.splice(0, settings.levels.length, ...defaults.levels.map((level) => ({ ...level })))
  }

  return {
    ...toRefs(settings),
    resetToDefaults,
  }
})
