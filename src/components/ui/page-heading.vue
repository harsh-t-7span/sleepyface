<script setup lang="ts">
defineOptions({ name: 'PageHeading' })

defineProps({
  kicker: {
    type: String,
    default: '',
  },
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
  <div class="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div>
      <p v-if="kicker" class="kicker mb-2">{{ kicker }}</p>
      <h1 class="text-2xl font-medium text-zinc-900">{{ title }}</h1>
      <p v-if="description" class="muted mt-2 max-w-2xl">{{ description }}</p>
    </div>
    <div>
      <slot name="actions" />
    </div>
  </div>
</template>
