<script setup lang="ts">
import { onMounted, onBeforeUnmount } from 'vue'

const props = withDefaults(
  defineProps<{
    open?: boolean
    title?: string
    message?: string
    confirmLabel?: string
    danger?: boolean
  }>(),
  {
    open: false,
    title: 'Are you sure?',
    message: '',
    confirmLabel: 'Confirm',
    danger: true,
  },
)

const emit = defineEmits<{
  confirm: []
  cancel: []
}>()

const handleKeydown = (e: KeyboardEvent): void => {
  if (!props.open) return
  if (e.key === 'Escape') emit('cancel')
}

onMounted(() => window.addEventListener('keydown', handleKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', handleKeydown))
</script>

<template>
  <Teleport to="body">
    <transition name="dialog-fade">
      <div
        v-if="open"
        class="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 px-4"
        role="dialog"
        aria-modal="true"
        :aria-label="title"
        @click.self="emit('cancel')"
      >
        <div class="w-full max-w-sm rounded-card bg-white shadow-panel p-6">
          <h2 class="font-display text-lg font-semibold text-ink">{{ title }}</h2>
          <p class="mt-2 text-sm text-ink/60">{{ message }}</p>
          <div class="mt-6 flex justify-end gap-3">
            <button type="button" class="btn-ghost" @click="emit('cancel')">Cancel</button>
            <button
              type="button"
              class="btn"
              :class="danger ? 'bg-clay text-white hover:bg-clay/90' : 'btn-teal'"
              @click="emit('confirm')"
            >
              {{ confirmLabel }}
            </button>
          </div>
        </div>
      </div>
    </transition>
  </Teleport>
</template>

<style scoped>
.dialog-fade-enter-active,
.dialog-fade-leave-active {
  transition: opacity 0.15s ease;
}
.dialog-fade-enter-from,
.dialog-fade-leave-to {
  opacity: 0;
}
</style>
