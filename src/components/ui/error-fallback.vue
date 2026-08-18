<script setup lang="ts">
import { onErrorCaptured, ref } from 'vue'
import { logError } from '@/utils/logger'

defineOptions({ name: 'ErrorFallback' })

const hasError = ref(false)

onErrorCaptured((error) => {
  hasError.value = true
  logError('render', error)
  return false
})
</script>

<template>
  <div v-if="hasError" class="panel panel-pad">
    <p class="text-lg font-medium">Something went wrong</p>
    <p class="muted mt-2">Reload the page and try again. Your previous sessions remain saved locally.</p>
  </div>
  <slot v-else />
</template>
