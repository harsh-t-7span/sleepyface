<script setup lang="ts">
import { reactive, ref, watch } from 'vue'
import { useSleepinessStore } from '@/stores/sleepiness'
import type { ReportedSleep } from '@/types/detection'

defineOptions({ name: 'SleepInputForm' })

const sleepinessStore = useSleepinessStore()
const errorMessage = ref('')

const form = reactive({
  lastSleepAt: sleepinessStore.reportedSleep?.lastSleepAt ?? '',
  wokeAt: sleepinessStore.reportedSleep?.wokeAt ?? '',
  durationHours: sleepinessStore.reportedSleep?.durationHours ?? null,
})

watch(
  () => [form.lastSleepAt, form.wokeAt],
  () => {
    errorMessage.value = ''
    if (!form.lastSleepAt || !form.wokeAt) {
      return
    }

    const startedAt = new Date(form.lastSleepAt).getTime()
    const wokeAt = new Date(form.wokeAt).getTime()
    if (Number.isNaN(startedAt) || Number.isNaN(wokeAt) || wokeAt <= startedAt) {
      errorMessage.value = 'Wake-up time must be after last sleep time.'
      return
    }

    form.durationHours = Math.round(((wokeAt - startedAt) / 36e5) * 10) / 10
  },
)

function saveReportedSleep() {
  errorMessage.value = ''
  const duration = form.durationHours
  if (duration !== null && duration !== undefined && (duration < 0 || duration > 24)) {
    errorMessage.value = 'Sleep duration must be between 0 and 24 hours.'
    return
  }

  const payload: ReportedSleep = {
    lastSleepAt: form.lastSleepAt,
    wokeAt: form.wokeAt,
    durationHours: duration ?? null,
  }
  sleepinessStore.reportedSleep = payload
}

function clearReportedSleep() {
  form.lastSleepAt = ''
  form.wokeAt = ''
  form.durationHours = null
  sleepinessStore.reportedSleep = null
  errorMessage.value = ''
}
</script>

<template>
  <form class="panel panel-pad space-y-4" @submit.prevent="saveReportedSleep">
    <div>
      <p class="kicker">Optional sleep diary</p>
      <p class="muted mt-1">Used only to compare visible fatigue with self-reported sleep.</p>
    </div>

    <div>
      <label class="field-label" for="last-sleep">Last sleep time</label>
      <input
        id="last-sleep"
        v-model="form.lastSleepAt"
        class="field-input"
        type="datetime-local"
      />
    </div>

    <div>
      <label class="field-label" for="wake-up">Wake-up time</label>
      <input id="wake-up" v-model="form.wokeAt" class="field-input" type="datetime-local" />
    </div>

    <div>
      <label class="field-label" for="sleep-duration">Sleep duration (hours)</label>
      <input
        id="sleep-duration"
        v-model.number="form.durationHours"
        class="field-input"
        type="number"
        min="0"
        max="24"
        step="0.1"
      />
    </div>

    <p v-if="errorMessage" class="text-sm text-zinc-900">{{ errorMessage }}</p>

    <div class="flex flex-wrap gap-2">
      <button class="btn-primary" type="submit">Save sleep info</button>
      <button class="btn-secondary" type="button" @click="clearReportedSleep">Clear</button>
    </div>
  </form>
</template>
