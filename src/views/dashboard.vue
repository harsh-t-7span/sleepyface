<script setup lang="ts">
import { computed, defineAsyncComponent, ref, watchEffect } from 'vue'
import { RouterLink } from 'vue-router'
import { storeToRefs } from 'pinia'
import FatigueLevel from '@/components/sleep/fatigue-level.vue'
import SleepEstimate from '@/components/sleep/sleep-estimate.vue'
import SleepyFace from '@/components/sleep/sleepy-face.vue'
import AlertBanner from '@/components/ui/alert-banner.vue'
import EmptyState from '@/components/ui/empty-state.vue'
import PageHeading from '@/components/ui/page-heading.vue'
import StatCard from '@/components/ui/stat-card.vue'
import { useHistoryStore } from '@/stores/history'
import { useSettingsStore } from '@/stores/settings'
import { useSleepinessStore } from '@/stores/sleepiness'
import { formatDateTime, formatDuration, formatScore } from '@/utils/format'

defineOptions({ name: 'DashboardView' })

const SleepInputForm = defineAsyncComponent(
  () => import('@/components/sleep/sleep-input-form.vue'),
)

const sleepinessStore = useSleepinessStore()
const historyStore = useHistoryStore()
const settingsStore = useSettingsStore()
const { completedSessions } = storeToRefs(historyStore)

const isAlertVisible = ref(false)
const latestSession = computed(() => completedSessions.value[0] ?? null)
const hasReading = computed(
  () => Boolean(latestSession.value) || sleepinessStore.smoothedScore > 1,
)

const latestLevelLabel = computed(() => {
  const levelId = latestSession.value?.levelId
  return settingsStore.levels.find((level) => level.id === levelId)?.label ?? '—'
})

watchEffect(() => {
  isAlertVisible.value = hasReading.value && sleepinessStore.level?.id === 'extremely-sleepy'
})
</script>

<template>
  <section>
    <PageHeading
      kicker="FaceSleep Dashboard"
      title="Alertness summary"
      description="Sleepy Face, sleep-deprivation range, and session history. The webcam lives on Detection."
    >
      <template #actions>
        <RouterLink class="btn-primary" to="/detection">Open detection</RouterLink>
      </template>
    </PageHeading>

    <EmptyState
      v-if="!hasReading"
      title="No reading yet"
      description="Start a webcam session on Detection. This dashboard will show Sleepy Face, fatigue mix, and estimated range."
    >
      <RouterLink class="btn-primary" to="/detection">Start detection</RouterLink>
    </EmptyState>

    <template v-else>
      <Transition name="fade">
        <AlertBanner
          v-if="isAlertVisible"
          class="mb-6"
          variant="danger"
          title="Extremely sleepy"
        >
          Take a break if you are driving or doing safety-critical work. This reading is experimental.
        </AlertBanner>
      </Transition>

      <div class="grid gap-6 lg:grid-cols-2">
        <SleepyFace />
        <div class="grid gap-4">
          <SleepEstimate />
          <FatigueLevel />
        </div>
      </div>

      <div class="mt-6 grid gap-4 lg:grid-cols-2">
        <StatCard
          v-if="latestSession"
          label="Last saved session"
          :value="formatScore(latestSession.averageScore)"
          :hint="`${formatDateTime(latestSession.startedAt)} · ${formatDuration(latestSession.durationMs)} · ${latestLevelLabel}`"
        >
          <RouterLink class="btn-secondary mt-4" :to="`/history/${latestSession.id}`">
            Open session
          </RouterLink>
        </StatCard>
        <Suspense>
          <SleepInputForm />
          <template #fallback>
            <p class="muted">Loading sleep diary…</p>
          </template>
        </Suspense>
      </div>
    </template>
  </section>
</template>
