<script setup lang="ts">
defineOptions({ name: 'ModalDialog' })

const props = defineProps({
  isOpen: {
    type: Boolean,
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
})

const emit = defineEmits(['close'])

function closeModal() {
  emit('close')
}
</script>

<template>
  <Teleport to="body">
    <Transition name="fade">
      <div
        v-if="props.isOpen"
        class="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/40 p-4"
        role="dialog"
        aria-modal="true"
        :aria-label="props.title"
        @click.self="closeModal"
      >
        <div class="panel w-full max-w-lg panel-pad" v-click-outside="closeModal">
          <div class="mb-4 flex items-start justify-between gap-4">
            <h2 class="text-lg font-medium">{{ props.title }}</h2>
            <button class="btn-secondary px-3 py-1" type="button" @click="closeModal">
              Close
            </button>
          </div>
          <slot />
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
