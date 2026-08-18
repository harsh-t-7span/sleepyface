<script setup lang="ts">
import type { PropType } from 'vue'
import { RouterLink } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useSettingsStore } from '@/stores/settings'
import type { DetectionSession } from '@/types/detection'
import { formatDate, formatDuration, formatScore } from '@/utils/format'

defineOptions({ name: 'SessionList' })

defineProps({
  sessions: {
    type: Array as PropType<DetectionSession[]>,
    required: true,
  },
})

const emit = defineEmits(['delete'])
const settingsStore = useSettingsStore()
const { levels } = storeToRefs(settingsStore)

function levelLabel(session: DetectionSession): string {
  return levels.value.find((level) => level.id === session.levelId)?.label ?? session.levelId
}
</script>

<template>
  <div class="panel overflow-hidden">
    <div class="hidden grid-cols-5 gap-3 border-b border-zinc-200 px-4 py-3 text-sm text-zinc-500 sm:grid">
      <span>Date</span>
      <span>Duration</span>
      <span>Score</span>
      <span>Level</span>
      <span class="text-right">Actions</span>
    </div>

    <TransitionGroup name="list" tag="ul" class="relative divide-y divide-zinc-200">
      <li v-for="session in sessions" :key="session.id">
        <slot name="row" :session="session" :level-label="levelLabel(session)">
          <div class="grid gap-2 px-4 py-3 sm:grid-cols-5 sm:items-center">
            <p>{{ formatDate(session.startedAt) }}</p>
            <p class="muted">{{ formatDuration(session.durationMs) }}</p>
            <p>{{ formatScore(session.averageScore) }}</p>
            <p>{{ levelLabel(session) }}</p>
            <div class="flex justify-start gap-2 sm:justify-end">
              <RouterLink class="btn-secondary px-3 py-1" :to="`/history/${session.id}`">
                Open
              </RouterLink>
              <button class="btn-danger px-3 py-1" type="button" @click="emit('delete', session.id)">
                Delete
              </button>
            </div>
          </div>
        </slot>
      </li>
    </TransitionGroup>
  </div>
</template>
