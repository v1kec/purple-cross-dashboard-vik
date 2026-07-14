import { defineStore } from 'pinia'
import seedEmployees from '../data/employees.json'
import type { Employee } from '../types/employee'

const STORAGE_KEY = 'purple-cross:employees'

const loadInitialState = (): Employee[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) return JSON.parse(stored) as Employee[]
  } catch (err) {
    console.warn('Could not read saved employee data, falling back to seed file.', err)
  }
  return seedEmployees as Employee[]
}

interface EmployeeState {
  employees: Employee[]
}

export const useEmployeeStore = defineStore('employees', {
  state: (): EmployeeState => ({
    employees: loadInitialState(),
  }),

  getters: {
    all: (state): Employee[] => state.employees,

    byCode: (state) => (code: string): Employee | undefined =>
      state.employees.find((e) => e.code === code),

    allCodes: (state): string[] => state.employees.map((e) => e.code),

    departments: (state): string[] => [...new Set(state.employees.map((e) => e.department))].sort(),

    occupations: (state): string[] => [...new Set(state.employees.map((e) => e.occupation))].sort(),
  },

  // These stay as regular methods (not arrow functions) because Pinia binds
  // `this` to the store instance here — arrow functions would lose that binding.
  actions: {
    persist(): void {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.employees))
      } catch (err) {
        console.warn('Could not persist employee data to localStorage.', err)
      }
    },

    createEmployee(employee: Employee): void {
      this.employees.push({ ...employee })
      this.persist()
    },

    updateEmployee(code: string, updates: Partial<Employee>): void {
      const index = this.employees.findIndex((e) => e.code === code)
      if (index === -1) return
      this.employees[index] = { ...this.employees[index], ...updates }
      this.persist()
    },

    deleteEmployee(code: string): void {
      this.employees = this.employees.filter((e) => e.code !== code)
      this.persist()
    },

    resetToSeed(): void {
      this.employees = JSON.parse(JSON.stringify(seedEmployees))
      this.persist()
    },
  },
})
