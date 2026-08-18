<script setup lang="ts">
import { RouterView } from 'vue-router'
import AppHeader from '@/components/ui/app-header.vue'
import LoadingScreen from '@/components/ui/loading-screen.vue'
import { useSiren } from '@/composables/useSiren'

defineOptions({ name: 'AppLayout' })

const { isSirenPlaying, muteSiren, threshold } = useSiren()
const keptViews = ['HistoryView']
</script>

<template>
  <div class="min-h-screen bg-white">
    <AppHeader />
    <main class="mx-auto max-w-5xl px-4 py-10">
      <div
        v-if="isSirenPlaying"
        class="mb-6 flex flex-wrap items-center justify-between gap-3 border border-zinc-200 px-4 py-3"
        role="status"
      >
        <p class="text-sm">Sleepiness is above {{ threshold }}. Siren on.</p>
        <button class="btn-secondary" type="button" @click="muteSiren">Mute</button>
      </div>
      <RouterView v-slot="{ Component, route }">
        <Transition name="page" mode="out-in">
          <KeepAlive :include="keptViews">
            <Suspense>
              <component
                :is="Component"
                :key="route.name === 'history-detail' ? String(route.params.id) : String(route.name)"
              />
              <template #fallback>
                <LoadingScreen />
              </template>
            </Suspense>
          </KeepAlive>
        </Transition>
      </RouterView>
    </main>
  </div>
</template>
