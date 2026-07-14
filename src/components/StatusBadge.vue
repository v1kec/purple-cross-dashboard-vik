<script setup lang="ts">
import type { StatusTone } from '../types/employee'

withDefaults(
  defineProps<{
    label: string
    tone?: StatusTone
  }>(),
  { tone: 'neutral' },
)

const toneClasses: Record<StatusTone, string> = {
  success: 'bg-teal-50 text-teal-600',
  info: 'bg-navy-50 text-navy-600',
  warning: 'bg-amber-50 text-amber',
  danger: 'bg-clay/10 text-clay',
  neutral: 'bg-slate-100 text-ink/50',
}

const dotClasses: Record<StatusTone, string> = {
  success: 'bg-teal',
  info: 'bg-navy-600',
  warning: 'bg-amber',
  danger: 'bg-clay',
  neutral: 'bg-ink/30',
}
</script>

<template>
  <span
    class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap"
    :class="toneClasses[tone]"
  >
    <span class="h-1.5 w-1.5 rounded-full" :class="dotClasses[tone]"></span>
    {{ label }}
  </span>
</template>
