<script setup lang="ts">
import { RouterView } from 'vue-router'
import ErrorFallback from '@/components/ui/error-fallback.vue'

defineOptions({ name: 'AppRoot' })
</script>

<template>
  <ErrorFallback>
    <RouterView />
  </ErrorFallback>
</template>
