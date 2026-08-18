<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { storeToRefs } from 'pinia'
import SessionList from '@/components/history/session-list.vue'
import EmptyState from '@/components/ui/empty-state.vue'
import ModalDialog from '@/components/ui/modal-dialog.vue'
import PageHeading from '@/components/ui/page-heading.vue'
import { useHistoryStore } from '@/stores/history'

defineOptions({ name: 'HistoryView' })

const historyStore = useHistoryStore()
const { completedSessions } = storeToRefs(historyStore)
const isConfirmOpen = ref(false)

const hasSessions = computed(() => completedSessions.value.length > 0)

function deleteSession(id: string) {
  historyStore.removeSession(id)
}

function confirmClear() {
  historyStore.clearHistory()
  isConfirmOpen.value = false
}
</script>

<template>
  <section>
    <PageHeading
      kicker="Sessions"
      title="Detection history"
      description="Previous webcam sessions stored in this browser. Open a row to inspect the timeline."
    >
      <template #actions>
        <button
          v-if="hasSessions"
          class="btn-danger"
          type="button"
          @click="isConfirmOpen = true"
        >
          Clear history
        </button>
      </template>
    </PageHeading>

    <EmptyState
      v-if="!hasSessions"
      title="No sessions yet"
      description="Run a detection session, then stop the camera to save it here."
    >
      <RouterLink class="btn-primary" to="/detection">Start detection</RouterLink>
    </EmptyState>

    <SessionList
      v-else
      :sessions="completedSessions"
      @delete="deleteSession"
    />

    <ModalDialog
      :is-open="isConfirmOpen"
      title="Clear all sessions?"
      @close="isConfirmOpen = false"
    >
      <p class="muted">This removes locally stored history from this browser. It cannot be undone.</p>
      <div class="mt-4 flex gap-2">
        <button class="btn-danger" type="button" @click="confirmClear">Clear history</button>
        <button class="btn-secondary" type="button" @click="isConfirmOpen = false">Cancel</button>
      </div>
    </ModalDialog>
  </section>
</template>
