<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useEmployeeStore } from '../stores/employees'
import { employmentStatus, terminationStatus, formatDate } from '../utils/dateStatus'
import StatusBadge from '../components/StatusBadge.vue'
import ConfirmDialog from '../components/ConfirmDialog.vue'

const props = defineProps<{ code: string }>()
const router = useRouter()
const store = useEmployeeStore()

const employee = computed(() => store.byCode(props.code))
const confirmingDelete = ref(false)

const handleDelete = (): void => {
  store.deleteEmployee(props.code)
  router.push({ name: 'employee-list' })
}

const fields = computed(() => {
  if (!employee.value) return []
  const e = employee.value
  return [
    { label: 'Employee Code', value: e.code, mono: true },
    { label: 'Full Name', value: e.fullName, mono: false },
    { label: 'Occupation', value: e.occupation, mono: false },
    { label: 'Department', value: e.department, mono: false },
  ]
})
</script>

<template>
  <div class="max-w-2xl mx-auto">
    <div v-if="!employee" class="bg-white rounded-card shadow-card p-8 text-center">
      <p class="text-ink/60">No employee found with code "{{ code }}".</p>
      <button type="button" class="btn-ghost mt-4" @click="router.push({ name: 'employee-list' })">
        Back to directory
      </button>
    </div>

    <template v-else>
      <button
        type="button"
        class="text-sm text-ink/50 hover:text-navy mb-4 inline-flex items-center gap-1"
        @click="router.push({ name: 'employee-list' })"
      >
        ‹ Back to directory
      </button>

      <div class="bg-white rounded-card shadow-card overflow-hidden">
        <div class="bg-navy px-6 py-5 flex items-center justify-between">
          <div>
            <p class="text-xs uppercase tracking-wide text-white/50 font-medium">Employee profile</p>
            <h1 class="text-xl font-semibold text-white mt-0.5">{{ employee.fullName }}</h1>
          </div>
          <span
            class="h-12 w-12 rounded-full bg-teal/20 text-teal-50 flex items-center justify-center font-display font-semibold text-lg border border-teal/30"
          >
            {{ employee.fullName.split(' ').map((n) => n[0]).slice(0, 2).join('') }}
          </span>
        </div>

        <div class="p-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div v-for="field in fields" :key="field.label">
            <p class="field-label !mb-1">{{ field.label }}</p>
            <p class="text-ink" :class="{ 'font-mono text-sm': field.mono }">{{ field.value }}</p>
          </div>

          <div>
            <p class="field-label !mb-1">Date of Employment</p>
            <p class="text-ink mb-1.5">{{ formatDate(employee.dateOfEmployment) }}</p>
            <StatusBadge
              :label="employmentStatus(employee.dateOfEmployment).label"
              :tone="employmentStatus(employee.dateOfEmployment).tone"
            />
          </div>

          <div>
            <p class="field-label !mb-1">Termination Date</p>
            <p class="text-ink mb-1.5">{{ formatDate(employee.terminationDate) }}</p>
            <StatusBadge
              :label="terminationStatus(employee.terminationDate).label"
              :tone="terminationStatus(employee.terminationDate).tone"
            />
          </div>
        </div>

        <div class="px-6 py-4 border-t border-navy-50 flex justify-end gap-3">
          <button type="button" class="btn-danger" @click="confirmingDelete = true">Delete</button>
          <button
            type="button"
            class="btn-primary"
            @click="router.push({ name: 'employee-edit', params: { code: employee.code } })"
          >
            Edit profile
          </button>
        </div>
      </div>
    </template>

    <ConfirmDialog
      :open="confirmingDelete"
      title="Delete employee?"
      :message="employee ? `This will permanently remove ${employee.fullName} (${employee.code}) from the employee list.` : ''"
      confirm-label="Delete"
      @confirm="handleDelete"
      @cancel="confirmingDelete = false"
    />
  </div>
</template>
