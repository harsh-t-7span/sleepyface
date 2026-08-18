<script setup lang="ts">
import { RouterLink } from 'vue-router'
import SleepyFace from '@/components/sleep/sleepy-face.vue'

defineOptions({ name: 'HomeView' })

const steps = [
  'Start the camera on Detection',
  'Sleepy Face reads blinks, yawns, and your expression',
  'Open Dashboard for the score and sleep-deprivation range',
]
</script>

<template>
  <section class="max-w-2xl">
    <h1 class="text-2xl font-medium">FaceSleep</h1>
    <p class="muted mt-3">
      A webcam tool that estimates alertness from visible fatigue cues — and lets Sleepy Face
      roast you for it. Sleep duration is optional and only used for comparison. This is not a
      medical measurement.
    </p>

    <div class="mt-8 flex flex-wrap gap-3">
      <RouterLink class="btn-primary" to="/detection">Start detection</RouterLink>
      <RouterLink class="btn-secondary" to="/dashboard">Dashboard</RouterLink>
    </div>

    <SleepyFace class="mt-10" />

    <ol class="mt-10 list-decimal space-y-2 pl-5 text-sm text-zinc-700">
      <li v-for="step in steps" :key="step">{{ step }}</li>
    </ol>
  </section>
</template>
