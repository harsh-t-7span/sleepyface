<script setup lang="ts">
import { RouterLink, useRoute } from 'vue-router'

defineOptions({ name: 'AppHeader' })

const route = useRoute()

function isCurrent(name: string): boolean {
  if (name === 'history') {
    return route.name === 'history' || route.name === 'history-detail'
  }

  return route.name === name
}

const links = [
  { to: '/', label: 'Home', name: 'home' },
  { to: '/detection', label: 'Detection', name: 'detection' },
  { to: '/dashboard', label: 'Dashboard', name: 'dashboard' },
  { to: '/history', label: 'History', name: 'history' },
  { to: '/settings', label: 'Settings', name: 'settings' },
]
</script>

<template>
  <header class="border-b border-zinc-200">
    <div class="mx-auto flex max-w-5xl flex-wrap items-baseline justify-between gap-4 px-4 py-4">
      <RouterLink to="/" class="flex items-center gap-2 text-sm font-medium text-zinc-900">
        <svg class="h-6 w-6" viewBox="0 0 32 32" aria-hidden="true">
          <circle cx="16" cy="17" r="12" fill="none" stroke="currentColor" stroke-width="1.5" />
          <path
            d="M10 14 Q12 16 14 14"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
          />
          <path
            d="M18 14 Q20 16 22 14"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
          />
          <path
            d="M12 21 Q16 24 20 21"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
          />
        </svg>
        FaceSleep
      </RouterLink>

      <nav aria-label="Primary" class="flex flex-wrap gap-5">
        <RouterLink
          v-for="link in links"
          :key="link.name"
          :to="link.to"
          class="text-sm text-zinc-500 hover:text-zinc-900"
          :class="isCurrent(link.name) ? 'text-zinc-900' : ''"
        >
          {{ link.label }}
        </RouterLink>
      </nav>
    </div>
  </header>
</template>
