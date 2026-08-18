<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import PageHeading from '@/components/ui/page-heading.vue'
import { useSettingsStore } from '@/stores/settings'
import type { SleepinessWeights } from '@/types/detection'

defineOptions({ name: 'SettingsView' })

const settingsStore = useSettingsStore()
const { isMirrored, isOverlayEnabled, isSirenEnabled, weights, levels, thresholds } = storeToRefs(settingsStore)

const weightFields: { key: keyof SleepinessWeights; label: string }[] = [
  { key: 'eyeClosure', label: 'Eye closure' },
  { key: 'blinkPattern', label: 'Blink pattern' },
  { key: 'yawning', label: 'Yawning' },
  { key: 'expression', label: 'Facial expression' },
]

const weightSum = computed(
  () => weights.value.eyeClosure + weights.value.blinkPattern + weights.value.yawning + weights.value.expression,
)

const weightWarning = computed(() =>
  Math.round(weightSum.value) === 100
    ? ''
    : `Weights currently add up to ${Math.round(weightSum.value)}. They are normalized automatically.`,
)
</script>

<template>
  <section>
    <PageHeading
      kicker="Preferences"
      title="Settings"
      description="Sleepiness thresholds and signal weights are configurable so the UI never hard-codes fatigue bands."
    >
      <template #actions>
        <button class="btn-secondary" type="button" @click="settingsStore.resetToDefaults">
          Reset defaults
        </button>
      </template>
    </PageHeading>

    <div class="grid gap-6 lg:grid-cols-2">
      <section class="panel panel-pad space-y-4">
        <h2 class="text-lg font-medium">Camera</h2>
        <label class="flex items-center gap-3 text-sm">
          <input v-model="isMirrored" type="checkbox" />
          Mirror preview
        </label>
        <label class="flex items-center gap-3 text-sm">
          <input v-model="isOverlayEnabled" type="checkbox" />
          Show landmark overlay
        </label>
        <label class="flex items-center gap-3 text-sm">
          <input v-model="isSirenEnabled" type="checkbox" />
          Play siren when sleepiness is above 45
        </label>
      </section>

      <section class="panel panel-pad space-y-4">
        <h2 class="text-lg font-medium">Signal weights</h2>
        <p v-if="weightWarning" class="text-sm text-zinc-600">{{ weightWarning }}</p>
        <label v-for="field in weightFields" :key="field.key" class="block">
          <span class="field-label">{{ field.label }}</span>
          <input
            v-model.number="weights[field.key]"
            class="field-input"
            type="number"
            min="0"
            max="100"
          />
        </label>
      </section>
    </div>

    <section class="panel panel-pad mt-6 space-y-4">
      <h2 class="text-lg font-medium">Sleepiness levels</h2>
      <div v-for="level in levels" :key="level.id" class="grid gap-3 sm:grid-cols-3">
        <label>
          <span class="field-label">Label</span>
          <input v-model="level.label" class="field-input" type="text" />
        </label>
        <label>
          <span class="field-label">Min</span>
          <input v-model.number="level.min" class="field-input" type="number" min="0" max="100" />
        </label>
        <label>
          <span class="field-label">Max</span>
          <input v-model.number="level.max" class="field-input" type="number" min="0" max="100" />
        </label>
      </div>
    </section>

    <section class="panel panel-pad mt-6 grid gap-4 sm:grid-cols-2">
      <h2 class="text-lg font-medium sm:col-span-2">Detection thresholds</h2>
      <label>
        <span class="field-label">Eye blink EAR</span>
        <input v-model.number="thresholds.earBlink" class="field-input" type="number" min="0" max="1" step="0.01" />
      </label>
      <label>
        <span class="field-label">Eye closed EAR</span>
        <input v-model.number="thresholds.earClosed" class="field-input" type="number" min="0" max="1" step="0.01" />
      </label>
      <label>
        <span class="field-label">Yawn MAR</span>
        <input v-model.number="thresholds.marYawn" class="field-input" type="number" min="0" max="2" step="0.01" />
      </label>
      <label>
        <span class="field-label">Long closure (ms)</span>
        <input v-model.number="thresholds.longClosureMs" class="field-input" type="number" min="200" step="50" />
      </label>
      <label>
        <span class="field-label">Minimum yawn (ms)</span>
        <input v-model.number="thresholds.yawnMinMs" class="field-input" type="number" min="400" step="50" />
      </label>
    </section>
  </section>
</template>
