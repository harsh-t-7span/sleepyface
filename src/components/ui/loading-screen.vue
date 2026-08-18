<script setup lang="ts">
defineOptions({ name: 'LoadingScreen' })

defineProps({
  message: {
    type: String,
    default: 'Loading FaceSleep…',
  },
})
</script>

<template>
  <div class="flex min-h-64 items-center justify-center">
    <p class="muted">{{ message }}</p>
  </div>
</template>
