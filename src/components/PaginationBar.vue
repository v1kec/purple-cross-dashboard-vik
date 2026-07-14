<script setup lang="ts">
const props = defineProps<{
  currentPage: number
  totalPages: number
  totalItems: number
  pageSize: number
}>()

const emit = defineEmits<{
  'update:currentPage': [page: number]
}>()

const go = (page: number): void => {
  const clamped = Math.min(Math.max(page, 1), props.totalPages)
  emit('update:currentPage', clamped)
}
</script>

<template>
  <div class="flex flex-col sm:flex-row items-center justify-between gap-3 px-1 py-3 text-sm">
    <p class="text-ink/50">
      Showing
      <span class="font-medium text-ink">{{ (currentPage - 1) * pageSize + 1 }}</span>
      –
      <span class="font-medium text-ink">{{ Math.min(currentPage * pageSize, totalItems) }}</span>
      of
      <span class="font-medium text-ink">{{ totalItems }}</span>
      employees
    </p>
    <div class="flex items-center gap-1.5">
      <button
        type="button"
        class="btn-ghost !px-3 !py-1.5"
        :disabled="currentPage === 1"
        @click="go(currentPage - 1)"
        aria-label="Previous page"
      >
        ‹ Prev
      </button>
      <span class="font-mono text-xs text-ink/50 px-2">
        Page {{ currentPage }} / {{ totalPages || 1 }}
      </span>
      <button
        type="button"
        class="btn-ghost !px-3 !py-1.5"
        :disabled="currentPage === totalPages || totalPages === 0"
        @click="go(currentPage + 1)"
        aria-label="Next page"
      >
        Next ›
      </button>
    </div>
  </div>
</template>
