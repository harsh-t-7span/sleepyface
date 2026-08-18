<script setup lang="ts">
defineOptions({ name: 'StatCard' })

defineProps({
  label: {
    type: String,
    required: true,
  },
  value: {
    type: [String, Number],
    required: true,
  },
  hint: {
    type: String,
    default: '',
  },
})
</script>

<template>
  <article class="panel panel-pad">
    <p class="kicker">{{ label }}</p>
    <p class="metric-value mt-2">{{ value }}</p>
    <p v-if="hint" class="muted mt-1">{{ hint }}</p>
    <slot />
  </article>
</template>
