export type Validator = (value: string) => string

export const required = (label: string): Validator => (value) => {
  if (value === null || value === undefined) return `${label} is required.`
  if (typeof value === 'string' && value.trim() === '') return `${label} is required.`
  return ''
}

export const minLength = (label: string, min: number): Validator => (value) => {
  if (!value) return ''
  return value.trim().length < min ? `${label} must be at least ${min} characters.` : ''
}

export const pattern = (label: string, regex: RegExp, message?: string): Validator => (value) => {
  if (!value) return ''
  return regex.test(value) ? '' : message || `${label} format is invalid.`
}

export const isValidDate = (label: string): Validator => (value) => {
  if (!value) return ''
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? `${label} must be a valid date.` : ''
}

// Ensures termination date (if present) is after date of employment
export const terminationAfterEmployment = (employmentValue: string): Validator => (terminationValue) => {
  if (!terminationValue || !employmentValue) return ''
  const employed = new Date(employmentValue)
  const terminated = new Date(terminationValue)
  return terminated < employed
    ? 'Termination date cannot be before the date of employment.'
    : ''
}

export const uniqueEmployeeCode = (existingCodes: string[], currentCode: string | null): Validator => (value) => {
  if (!value) return ''
  const normalized = value.trim().toUpperCase()
  const clashes = existingCodes
    .filter((code) => code !== currentCode)
    .some((code) => code.toUpperCase() === normalized)
  return clashes ? 'This employee code is already in use.' : ''
}

// Runs a list of validators against a value and returns the first error found
export const runValidators = (value: string, validators: Validator[]): string => {
  for (const validate of validators) {
    const error = validate(value)
    if (error) return error
  }
  return ''
}
