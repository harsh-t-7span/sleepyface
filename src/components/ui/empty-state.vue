<script setup lang="ts">
defineOptions({ name: 'EmptyState' })

defineProps({
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    default: '',
  },
})
</script>

<template>
  <div class="panel panel-pad text-center">
    <p class="text-lg font-medium">{{ title }}</p>
    <p v-if="description" class="muted mx-auto mt-2 max-w-lg">{{ description }}</p>
    <div v-if="$slots.default" class="mt-4">
      <slot />
    </div>
  </div>
</template>
