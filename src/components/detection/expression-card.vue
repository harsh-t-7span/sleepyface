<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { EXPRESSION_EMOJIS, EXPRESSION_LABELS } from '@/constants/landmarks'
import { useDetectionStore } from '@/stores/detection'

defineOptions({ name: 'ExpressionCard' })

const detectionStore = useDetectionStore()
const { expression, hasFace } = storeToRefs(detectionStore)
</script>

<template>
  <article class="panel panel-pad">
    <p class="kicker">Current Expression</p>
    <p class="metric-value mt-2">
      <span v-if="hasFace" aria-hidden="true">{{ EXPRESSION_EMOJIS[expression] }}</span>
      {{ hasFace ? EXPRESSION_LABELS[expression] : 'No face' }}
    </p>
    <p class="muted mt-1">
      {{ hasFace ? 'What your face is doing right now' : 'Waiting for a face' }}
    </p>
  </article>
</template>
