<script setup lang="ts">
defineOptions({ name: 'AlertBanner' })

defineProps({
  variant: {
    type: String,
    default: 'info',
    validator: (value: string) => ['info', 'warning', 'danger', 'success'].includes(value),
  },
  title: {
    type: String,
    required: true,
  },
})
</script>

<template>
  <div class="border border-zinc-200 px-4 py-3" role="status">
    <p class="text-sm font-medium text-zinc-900">{{ title }}</p>
    <p v-if="$slots.default" class="muted mt-1">
      <slot />
    </p>
  </div>
</template>
