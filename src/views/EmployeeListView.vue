<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useEmployeeStore } from '../stores/employees'
import { employmentStatus, terminationStatus, formatDate } from '../utils/dateStatus'
import { exportEmployeesAsJSON, exportEmployeesAsCSV, parseImportedEmployees } from '../utils/importExport'
import StatusBadge from '../components/StatusBadge.vue'
import ConfirmDialog from '../components/ConfirmDialog.vue'
import PaginationBar from '../components/PaginationBar.vue'
import type { Employee } from '../types/employee'

const router = useRouter()
const store = useEmployeeStore()

const searchQuery = ref('')
const departmentFilter = ref('')
const occupationFilter = ref('')

const hasActiveFilters = computed(
  () => Boolean(searchQuery.value || departmentFilter.value || occupationFilter.value),
)

const clearFilters = (): void => {
  searchQuery.value = ''
  departmentFilter.value = ''
  occupationFilter.value = ''
}

type SortableKey = 'fullName' | 'occupation' | 'department' | 'dateOfEmployment' | 'terminationDate'

const sortKey = ref<SortableKey>('fullName')
const sortDir = ref<'asc' | 'desc'>('asc')

const columns: { key: SortableKey; label: string }[] = [
  { key: 'fullName', label: 'Full Name' },
  { key: 'occupation', label: 'Occupation' },
  { key: 'department', label: 'Department' },
  { key: 'dateOfEmployment', label: 'Date of Employment' },
  { key: 'terminationDate', label: 'Termination Date' },
]

const toggleSort = (key: SortableKey): void => {
  if (sortKey.value === key) {
    sortDir.value = sortDir.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortKey.value = key
    sortDir.value = 'asc'
  }
}

const filteredEmployees = computed<Employee[]>(() => {
  const query = searchQuery.value.trim().toLowerCase()

  return store.all.filter((emp) => {
    const matchesQuery =
      !query ||
      emp.fullName.toLowerCase().includes(query) ||
      emp.code.toLowerCase().includes(query)
    const matchesDept = !departmentFilter.value || emp.department === departmentFilter.value
    const matchesOccupation = !occupationFilter.value || emp.occupation === occupationFilter.value
    return matchesQuery && matchesDept && matchesOccupation
  })
})

const sortedEmployees = computed<Employee[]>(() => {
  const list = [...filteredEmployees.value]
  const key = sortKey.value
  const dir = sortDir.value === 'asc' ? 1 : -1

  return list.sort((a, b) => {
    const valA = a[key]
    const valB = b[key]

    if (key === 'terminationDate') {
      if (!valA && !valB) return 0
      if (!valA) return 1
      if (!valB) return -1
    }

    if (key === 'dateOfEmployment' || key === 'terminationDate') {
      return (new Date(valA as string).getTime() - new Date(valB as string).getTime()) * dir
    }

    return String(valA).localeCompare(String(valB)) * dir
  })
})

const currentPage = ref(1)
const pageSize = ref(10)

const totalPages = computed(() => Math.ceil(sortedEmployees.value.length / pageSize.value))

const paginatedEmployees = computed<Employee[]>(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return sortedEmployees.value.slice(start, start + pageSize.value)
})

watch([searchQuery, departmentFilter, occupationFilter, pageSize], () => {
  currentPage.value = 1
})

const employeeToDelete = ref<Employee | null>(null)

const requestDelete = (employee: Employee): void => {
  employeeToDelete.value = employee
}

const confirmDelete = (): void => {
  if (employeeToDelete.value) {
    store.deleteEmployee(employeeToDelete.value.code)
    if (paginatedEmployees.value.length === 0 && currentPage.value > 1) {
      currentPage.value -= 1
    }
  }
  employeeToDelete.value = null
}

const cancelDelete = (): void => {
  employeeToDelete.value = null
}

const viewEmployee = (code: string): void => {
  router.push({ name: 'employee-detail', params: { code } })
}

const editEmployee = (code: string): void => {
  router.push({ name: 'employee-edit', params: { code } })
}

const fileInput = ref<HTMLInputElement | null>(null)

interface ImportResult {
  error?: string
  added?: number
  updated?: number
  skipped?: number
}
const importResult = ref<ImportResult | null>(null)

const triggerImportPicker = (): void => {
  importResult.value = null
  fileInput.value?.click()
}

const handleImportFile = async (event: Event): Promise<void> => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return

  try {
    const text = await file.text()
    const { records, skipped } = parseImportedEmployees(text)

    let added = 0
    let updated = 0

    for (const record of records) {
      if (store.byCode(record.code)) {
        store.updateEmployee(record.code, record)
        updated += 1
      } else {
        store.createEmployee(record)
        added += 1
      }
    }

    importResult.value = { added, updated, skipped }
  } catch (err) {
    importResult.value = { error: err instanceof Error ? err.message : 'Could not read that file.' }
  } finally {
    target.value = ''
  }
}
</script>

<template>
  <div>
    <div class="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6">
      <div>
        <h1 class="text-2xl font-semibold text-ink">Employee directory</h1>
        <p class="text-sm text-ink/50 mt-1">
          {{ store.all.length }} employees on record
          <span v-if="hasActiveFilters">· {{ filteredEmployees.length }} match your filters</span>
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <input
          ref="fileInput"
          type="file"
          accept="application/json"
          class="hidden"
          @change="handleImportFile"
        />
        <button type="button" class="btn-ghost text-sm" @click="triggerImportPicker">
          Import JSON
        </button>
        <button type="button" class="btn-ghost text-sm" @click="exportEmployeesAsCSV(store.all)">
          Export CSV
        </button>
        <button type="button" class="btn-ghost text-sm" @click="exportEmployeesAsJSON(store.all)">
          Export JSON
        </button>
      </div>
    </div>

    <transition name="fade">
      <div
        v-if="importResult"
        class="mb-4 rounded-card px-4 py-3 text-sm flex items-start justify-between gap-4"
        :class="importResult.error ? 'bg-clay/10 text-clay' : 'bg-teal-50 text-teal-600'"
      >
        <p v-if="importResult.error">Import failed: {{ importResult.error }}</p>
        <p v-else>
          Import complete —
          <span class="font-medium">{{ importResult.added }} added</span>,
          <span class="font-medium">{{ importResult.updated }} updated</span><template v-if="importResult.skipped">,
          <span class="font-medium">{{ importResult.skipped }} skipped</span> (missing required fields)</template>.
        </p>
        <button type="button" class="text-current opacity-70 hover:opacity-100 shrink-0" @click="importResult = null" aria-label="Dismiss">
          ✕
        </button>
      </div>
    </transition>

    <div class="bg-white rounded-card shadow-card p-4 mb-4 grid grid-cols-1 sm:grid-cols-4 gap-3">
      <div class="sm:col-span-2">
        <label class="field-label" for="search">Search</label>
        <input
          id="search"
          v-model="searchQuery"
          type="text"
          placeholder="Search by name or code…"
          class="field-input"
        />
      </div>
      <div>
        <label class="field-label" for="dept-filter">Department</label>
        <select id="dept-filter" v-model="departmentFilter" class="field-input">
          <option value="">All departments</option>
          <option v-for="dept in store.departments" :key="dept" :value="dept">{{ dept }}</option>
        </select>
      </div>
      <div>
        <label class="field-label" for="occ-filter">Occupation</label>
        <select id="occ-filter" v-model="occupationFilter" class="field-input">
          <option value="">All occupations</option>
          <option v-for="occ in store.occupations" :key="occ" :value="occ">{{ occ }}</option>
        </select>
      </div>
      <div v-if="hasActiveFilters" class="sm:col-span-4">
        <button type="button" class="text-xs font-medium text-teal-600 hover:underline" @click="clearFilters">
          Clear all filters
        </button>
      </div>
    </div>

    <div class="bg-white rounded-card shadow-card overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b border-navy-50 bg-slate-25">
              <th
                v-for="col in columns"
                :key="col.key"
                scope="col"
                class="text-left px-4 py-3 font-semibold text-ink/60 select-none cursor-pointer whitespace-nowrap"
                @click="toggleSort(col.key)"
              >
                <button type="button" class="inline-flex items-center gap-1 hover:text-navy">
                  {{ col.label }}
                  <span
                    class="text-[10px]"
                    :class="{ 'opacity-20': sortKey !== col.key }"
                    aria-hidden="true"
                  >
                    {{ sortKey === col.key ? (sortDir === 'asc' ? '▲' : '▼') : '⇅' }}
                  </span>
                </button>
              </th>
              <th scope="col" class="text-right px-4 py-3 font-semibold text-ink/60">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="paginatedEmployees.length === 0">
              <td :colspan="columns.length + 1" class="px-4 py-12 text-center text-ink/40">
                <p class="font-medium">No employees match these filters.</p>
                <button
                  v-if="hasActiveFilters"
                  type="button"
                  class="mt-2 text-teal-600 text-sm hover:underline"
                  @click="clearFilters"
                >
                  Clear filters
                </button>
              </td>
            </tr>
            <tr
              v-for="emp in paginatedEmployees"
              :key="emp.code"
              class="border-b border-navy-50 last:border-0 hover:bg-slate-25 transition-colors"
            >
              <td class="px-4 py-3">
                <p class="font-medium text-ink">{{ emp.fullName }}</p>
                <p class="text-xs text-ink/40 font-mono">{{ emp.code }}</p>
              </td>
              <td class="px-4 py-3 text-ink/70">{{ emp.occupation }}</td>
              <td class="px-4 py-3 text-ink/70">{{ emp.department }}</td>
              <td class="px-4 py-3">
                <p class="text-ink/70 mb-1">{{ formatDate(emp.dateOfEmployment) }}</p>
                <StatusBadge
                  :label="employmentStatus(emp.dateOfEmployment).label"
                  :tone="employmentStatus(emp.dateOfEmployment).tone"
                />
              </td>
              <td class="px-4 py-3">
                <p class="text-ink/70 mb-1">{{ formatDate(emp.terminationDate) }}</p>
                <StatusBadge
                  :label="terminationStatus(emp.terminationDate).label"
                  :tone="terminationStatus(emp.terminationDate).tone"
                />
              </td>
              <td class="px-4 py-3">
                <div class="flex justify-end gap-1.5">
                  <button
                    type="button"
                    class="btn-ghost !px-2.5 !py-1.5 text-xs"
                    @click="viewEmployee(emp.code)"
                  >
                    View
                  </button>
                  <button
                    type="button"
                    class="btn-ghost !px-2.5 !py-1.5 text-xs"
                    @click="editEmployee(emp.code)"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    class="btn-danger !px-2.5 !py-1.5 text-xs"
                    @click="requestDelete(emp)"
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="border-t border-navy-50 px-4">
        <PaginationBar
          :current-page="currentPage"
          :total-pages="totalPages"
          :total-items="sortedEmployees.length"
          :page-size="pageSize"
          @update:current-page="currentPage = $event"
        />
      </div>
    </div>

    <button
      type="button"
      class="group fixed bottom-6 right-6 sm:bottom-8 sm:right-8 z-30 flex h-14 w-14 items-center gap-2 overflow-hidden rounded-full bg-teal pl-[18px] text-white shadow-panel transition-all duration-300 ease-out hover:w-52 hover:pl-5 hover:pr-5 focus:w-52 focus:pl-5 focus:pr-5"
      @click="router.push({ name: 'employee-create' })"
      aria-label="Create employee"
    >
      <span class="shrink-0 text-xl leading-none">+</span>
      <span
        class="whitespace-nowrap text-sm font-semibold opacity-0 transition-opacity duration-200 delay-100 group-hover:opacity-100 group-focus:opacity-100"
      >
        Create Employee
      </span>
    </button>

    <ConfirmDialog
      :open="employeeToDelete !== null"
      title="Delete employee?"
      :message="employeeToDelete ? `This will permanently remove ${employeeToDelete.fullName} (${employeeToDelete.code}) from the employee list.` : ''"
      confirm-label="Delete"
      @confirm="confirmDelete"
      @cancel="cancelDelete"
    />
  </div>
</template>
