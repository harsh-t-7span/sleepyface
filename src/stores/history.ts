import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { HISTORY_STORAGE_KEY } from '@/constants/storage'
import { MAX_STORED_SESSIONS } from '@/constants/landmarks'
import type { DetectionSession } from '@/types/detection'
import { readJson, writeJson } from '@/utils/storage'

export const useHistoryStore = defineStore('history', () => {
  const storedSessions = readJson<DetectionSession[]>(HISTORY_STORAGE_KEY, [])
  const sessions = ref<DetectionSession[]>(
    storedSessions.map((session) =>
      session.endedAt ? session : { ...session, endedAt: session.startedAt },
    ),
  )
  const activeSession = ref<DetectionSession | null>(null)

  const completedSessions = computed(() =>
    sessions.value.filter((session) => session.endedAt !== null),
  )

  function persist() {
    writeJson(HISTORY_STORAGE_KEY, sessions.value.slice(0, MAX_STORED_SESSIONS))
  }

  function setActiveSession(session: DetectionSession | null) {
    activeSession.value = session
  }

  function upsertSession(session: DetectionSession) {
    const existingIndex = sessions.value.findIndex((item) => item.id === session.id)
    if (existingIndex === -1) {
      sessions.value.unshift(session)
    } else {
      sessions.value[existingIndex] = session
    }
    persist()
  }

  function removeSession(id: string) {
    sessions.value = sessions.value.filter((session) => session.id !== id)
    persist()
  }

  function clearHistory() {
    sessions.value = []
    persist()
  }

  function getSession(id: string): DetectionSession | undefined {
    return sessions.value.find((session) => session.id === id)
  }

  return {
    sessions,
    activeSession,
    completedSessions,
    setActiveSession,
    upsertSession,
    removeSession,
    clearHistory,
    getSession,
  }
})
