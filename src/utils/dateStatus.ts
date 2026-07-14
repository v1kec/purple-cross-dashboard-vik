import type { StatusInfo } from '../types/employee'

// Parses a 'YYYY-MM-DD' string into a local Date, or null if empty/invalid.
export const parseDate = (value: string | null | undefined): Date | null => {
  if (!value) return null
  const d = new Date(`${value}T00:00:00`)
  return Number.isNaN(d.getTime()) ? null : d
}

const startOfToday = (): Date => {
  const now = new Date()
  now.setHours(0, 0, 0, 0)
  return now
}

// Future date of employment -> "Employed soon", past/today -> "Currently employed"
export const employmentStatus = (dateOfEmployment: string | null): StatusInfo => {
  const date = parseDate(dateOfEmployment)
  if (!date) return { label: '—', tone: 'neutral' }
  return date > startOfToday()
    ? { label: 'Employed soon', tone: 'info' }
    : { label: 'Currently employed', tone: 'success' }
}

// Future termination date -> "To be terminated", past/today -> "Terminated", none -> "Active"
export const terminationStatus = (terminationDate: string | null): StatusInfo => {
  const date = parseDate(terminationDate)
  if (!date) return { label: 'Active', tone: 'success' }
  return date > startOfToday()
    ? { label: 'To be terminated', tone: 'warning' }
    : { label: 'Terminated', tone: 'danger' }
}

// Formats a raw date string for display, e.g. 2024-01-30 -> Jan 30, 2024
export const formatDate = (value: string | null): string => {
  const date = parseDate(value)
  if (!date) return '—'
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
}
