<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import ExpressionBars from '@/components/history/expression-bars.vue'
import SessionTimeline from '@/components/history/session-timeline.vue'
import PageHeading from '@/components/ui/page-heading.vue'
import StatCard from '@/components/ui/stat-card.vue'
import { useHistoryStore } from '@/stores/history'
import { useSettingsStore } from '@/stores/settings'
import { formatDateTime, formatDuration, formatRate, formatScore } from '@/utils/format'

defineOptions({ name: 'HistoryDetailView' })

const route = useRoute()
const router = useRouter()
const historyStore = useHistoryStore()
const settingsStore = useSettingsStore()

const session = computed(() => historyStore.getSession(String(route.params.id)))

const levelLabel = computed(() => {
  const id = session.value?.levelId
  return settingsStore.levels.find((level) => level.id === id)?.label ?? id
})

onMounted(() => {
  if (!session.value) {
    void router.replace({ name: 'history' })
  }
})
</script>

<template>
  <section v-if="session">
    <PageHeading
      kicker="Session"
      :title="formatDateTime(session.startedAt)"
      :description="`Duration ${formatDuration(session.durationMs)}`"
    />

    <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard label="Average sleepiness" :value="formatScore(session.averageScore)" />
      <StatCard label="Maximum sleepiness" :value="formatScore(session.maxScore)" :hint="levelLabel" />
      <StatCard label="Blink count" :value="session.blinkCount" :hint="formatRate(session.samples.at(-1)?.blinkRate ?? 0)" />
      <StatCard label="Yawns" :value="session.yawnCount" />
    </div>

    <div class="mt-6 grid gap-4 lg:grid-cols-2">
      <SessionTimeline :samples="session.samples" />
      <ExpressionBars :counts="session.expressionCounts" />
    </div>

    <p v-if="session.reportedSleepHours !== null" class="muted mt-4">
      Self-reported sleep duration: {{ session.reportedSleepHours }} hours
    </p>
  </section>
</template>
