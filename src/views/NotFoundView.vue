<script setup lang="ts">
import { useRouter } from 'vue-router'
const router = useRouter()
</script>

<template>
  <div class="max-w-md mx-auto text-center py-16">
    <p class="font-display text-5xl font-semibold text-navy-100">404</p>
    <h1 class="text-xl font-semibold text-ink mt-3">Page not found</h1>
    <p class="text-ink/50 mt-1 text-sm">The page you're looking for doesn't exist.</p>
    <button type="button" class="btn-teal mt-6" @click="router.push({ name: 'employee-list' })">
      Back to directory
    </button>
  </div>
</template>
