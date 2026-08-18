<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useSleepinessStore } from '@/stores/sleepiness'
import { dominantSignalNote } from '@/utils/sleepyFace'

defineOptions({ name: 'FatigueLevel' })

const sleepinessStore = useSleepinessStore()
const { fatigueLabel, signals } = storeToRefs(sleepinessStore)

const driverNote = computed(() => dominantSignalNote(signals.value))
</script>

<template>
  <article class="panel panel-pad">
    <p class="kicker">Fatigue Level</p>
    <p class="metric-value mt-2">{{ fatigueLabel }}</p>
    <p class="muted mt-3">{{ driverNote }}</p>
  </article>
</template>
