<script setup lang="ts">
import { reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useEmployeeStore } from '../stores/employees'
import {
  required,
  minLength,
  isValidDate,
  terminationAfterEmployment,
  uniqueEmployeeCode,
  runValidators,
  type Validator,
} from '../utils/validators'
import type { Employee } from '../types/employee'

const props = withDefaults(
  defineProps<{
    mode?: 'create' | 'edit'
    code?: string | null
  }>(),
  { mode: 'create', code: null },
)

const router = useRouter()
const store = useEmployeeStore()

const isEdit = computed(() => props.mode === 'edit')

interface EmployeeFormState {
  code: string
  fullName: string
  occupation: string
  department: string
  dateOfEmployment: string
  terminationDate: string
}

const form = reactive<EmployeeFormState>({
  code: '',
  fullName: '',
  occupation: '',
  department: '',
  dateOfEmployment: '',
  terminationDate: '',
})

type FormErrors = Record<keyof EmployeeFormState, string>

const errors = reactive<FormErrors>({
  code: '',
  fullName: '',
  occupation: '',
  department: '',
  dateOfEmployment: '',
  terminationDate: '',
})

const existingEmployee = (): Employee | undefined =>
  props.code ? store.byCode(props.code) : undefined

const notFound = computed(() => isEdit.value && !existingEmployee())

onMounted(() => {
  if (isEdit.value) {
    const emp = existingEmployee()
    if (emp) Object.assign(form, emp)
  }
})

const validateField = (field: keyof EmployeeFormState): void => {
  switch (field) {
    case 'code':
      errors.code = runValidators(form.code, [
        required('Code'),
        uniqueEmployeeCode(store.allCodes, isEdit.value ? props.code ?? null : null),
      ])
      break
    case 'fullName':
      errors.fullName = runValidators(form.fullName, [required('Full name'), minLength('Full name', 2)])
      break
    case 'occupation':
      errors.occupation = runValidators(form.occupation, [required('Occupation')])
      break
    case 'department':
      errors.department = runValidators(form.department, [required('Department')])
      break
    case 'dateOfEmployment':
      errors.dateOfEmployment = runValidators(form.dateOfEmployment, [isValidDate('Date of employment')])
      break
    case 'terminationDate': {
      const validators: Validator[] = [
        isValidDate('Termination date'),
        terminationAfterEmployment(form.dateOfEmployment),
      ]
      errors.terminationDate = runValidators(form.terminationDate, validators)
      break
    }
  }
}

const validateAll = (): boolean => {
  ;(Object.keys(form) as (keyof EmployeeFormState)[]).forEach(validateField)
  return Object.values(errors).every((e) => !e)
}

const formError = computed(() => Object.values(errors).some(Boolean))

const handleSubmit = (): void => {
  if (!validateAll()) return

  const payload: Employee = {
    code: form.code.trim(),
    fullName: form.fullName.trim(),
    occupation: form.occupation.trim(),
    department: form.department.trim(),
    dateOfEmployment: form.dateOfEmployment || null,
    terminationDate: form.terminationDate || null,
  }

  if (isEdit.value && props.code) {
    store.updateEmployee(props.code, payload)
    router.push({ name: 'employee-detail', params: { code: payload.code } })
  } else {
    store.createEmployee(payload)
    router.push({ name: 'employee-list' })
  }
}

const handleCancel = (): void => {
  router.back()
}
</script>

<template>
  <div class="max-w-2xl mx-auto">
    <div v-if="notFound" class="bg-white rounded-card shadow-card p-8 text-center">
      <p class="text-ink/60">No employee found with code "{{ code }}".</p>
      <button type="button" class="btn-ghost mt-4" @click="router.push({ name: 'employee-list' })">
        Back to directory
      </button>
    </div>

    <template v-else>
      <div class="mb-6">
        <p class="text-xs font-semibold uppercase tracking-wide text-teal-600 mb-1">
          {{ isEdit ? 'Edit profile' : 'New record' }}
        </p>
        <h1 class="text-2xl font-semibold text-ink">
          {{ isEdit ? `Editing ${form.fullName || 'employee'}` : 'Create employee' }}
        </h1>
      </div>

      <form class="bg-white rounded-card shadow-card p-6 space-y-5" novalidate @submit.prevent="handleSubmit">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label for="code" class="field-label">Code *</label>
            <input
              id="code"
              v-model="form.code"
              type="text"
              class="field-input"
              :class="{ 'field-input-error': errors.code }"
              placeholder="EMP051"
              :disabled="isEdit"
              @blur="validateField('code')"
            />
            <p v-if="errors.code" class="mt-1 text-xs text-clay">{{ errors.code }}</p>
          </div>

          <div>
            <label for="fullName" class="field-label">Full Name *</label>
            <input
              id="fullName"
              v-model="form.fullName"
              type="text"
              class="field-input"
              :class="{ 'field-input-error': errors.fullName }"
              placeholder="Jane Doe"
              @blur="validateField('fullName')"
            />
            <p v-if="errors.fullName" class="mt-1 text-xs text-clay">{{ errors.fullName }}</p>
          </div>

          <div>
            <label for="occupation" class="field-label">Occupation *</label>
            <input
              id="occupation"
              v-model="form.occupation"
              type="text"
              class="field-input"
              :class="{ 'field-input-error': errors.occupation }"
              placeholder="Pharmacist"
              list="occupation-suggestions"
              @blur="validateField('occupation')"
            />
            <datalist id="occupation-suggestions">
              <option v-for="occ in store.occupations" :key="occ" :value="occ" />
            </datalist>
            <p v-if="errors.occupation" class="mt-1 text-xs text-clay">{{ errors.occupation }}</p>
          </div>

          <div>
            <label for="department" class="field-label">Department *</label>
            <input
              id="department"
              v-model="form.department"
              type="text"
              class="field-input"
              :class="{ 'field-input-error': errors.department }"
              placeholder="Research"
              list="department-suggestions"
              @blur="validateField('department')"
            />
            <datalist id="department-suggestions">
              <option v-for="dept in store.departments" :key="dept" :value="dept" />
            </datalist>
            <p v-if="errors.department" class="mt-1 text-xs text-clay">{{ errors.department }}</p>
          </div>

          <div>
            <label for="dateOfEmployment" class="field-label">Date of Employment</label>
            <input
              id="dateOfEmployment"
              v-model="form.dateOfEmployment"
              type="date"
              class="field-input"
              :class="{ 'field-input-error': errors.dateOfEmployment }"
              @blur="validateField('dateOfEmployment')"
              @change="validateField('terminationDate')"
            />
            <p v-if="errors.dateOfEmployment" class="mt-1 text-xs text-clay">{{ errors.dateOfEmployment }}</p>
          </div>

          <div>
            <label for="terminationDate" class="field-label">Termination Date</label>
            <input
              id="terminationDate"
              v-model="form.terminationDate"
              type="date"
              class="field-input"
              :class="{ 'field-input-error': errors.terminationDate }"
              @blur="validateField('terminationDate')"
            />
            <p v-if="errors.terminationDate" class="mt-1 text-xs text-clay">{{ errors.terminationDate }}</p>
          </div>
        </div>

        <p v-if="formError" class="text-xs text-clay">Please fix the highlighted fields before saving.</p>

        <div class="flex justify-end gap-3 pt-2 border-t border-navy-50">
          <button type="button" class="btn-ghost" @click="handleCancel">Cancel</button>
          <button type="submit" class="btn-teal">Save</button>
        </div>
      </form>
    </template>
  </div>
</template>
