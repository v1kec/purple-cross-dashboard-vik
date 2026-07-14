<script setup lang="ts">
import { RouterLink } from 'vue-router'
</script>

<template>
  <header class="bg-navy text-white">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
      <RouterLink to="/" class="flex items-center gap-2.5 group">
        <span
          class="flex h-8 w-8 items-center justify-center rounded-md bg-teal text-white font-display font-bold text-sm"
        >
          +
        </span>
        <span class="font-display font-semibold tracking-tight text-base sm:text-lg">
          Purple Cross <span class="text-white/50 font-normal">/ Employees</span>
        </span>
      </RouterLink>

      <div class="flex items-center gap-3">
        <span
          class="hidden sm:inline-flex items-center gap-1.5 text-xs font-mono text-white/60 bg-white/5 rounded-full px-3 py-1 border border-white/10"
        >
          <span class="h-1.5 w-1.5 rounded-full bg-teal"></span>
          Employee Management
        </span>
        <div
          class="h-8 w-8 rounded-full bg-navy-600 border border-white/10 flex items-center justify-center text-xs font-semibold"
          title="Logged in as HR Admin"
        >
          HR
        </div>
      </div>
    </div>
  </header>
</template>
