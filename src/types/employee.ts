export interface Employee {
  code: string
  fullName: string
  occupation: string
  department: string
  dateOfEmployment: string | null
  terminationDate: string | null
}

export type EmployeeInput = Employee

export type StatusTone = 'success' | 'info' | 'warning' | 'danger' | 'neutral'

export interface StatusInfo {
  label: string
  tone: StatusTone
}
