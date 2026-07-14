import type { Employee } from '../types/employee'

const CSV_HEADERS: (keyof Employee)[] = [
  'code',
  'fullName',
  'occupation',
  'department',
  'dateOfEmployment',
  'terminationDate',
]

const triggerDownload = (content: string, filename: string, mimeType: string): void => {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

// Downloads the given employees as a formatted JSON file
export const exportEmployeesAsJSON = (employees: Employee[]): void => {
  const content = JSON.stringify(employees, null, 2)
  triggerDownload(content, 'purple-cross-employees.json', 'application/json')
}

const csvEscape = (value: string | null | undefined): string => {
  if (value === null || value === undefined) return ''
  const str = String(value)
  return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str
}

// Downloads the given employees as a CSV file
export const exportEmployeesAsCSV = (employees: Employee[]): void => {
  const rows = employees.map((emp) => CSV_HEADERS.map((key) => csvEscape(emp[key])).join(','))
  const content = [CSV_HEADERS.join(','), ...rows].join('\n')
  triggerDownload(content, 'purple-cross-employees.csv', 'text/csv')
}

export interface ImportParseResult {
  records: Employee[]
  skipped: number
}

// Parses an uploaded JSON file into valid employee records, skipping rows
// that are missing required fields. CSV import isn't supported, only JSON
export const parseImportedEmployees = (fileText: string): ImportParseResult => {
  let parsed: unknown

  try {
    parsed = JSON.parse(fileText)
  } catch {
    throw new Error('That file is not valid JSON.')
  }

  if (!Array.isArray(parsed)) {
    throw new Error('The JSON file must contain an array of employee records.')
  }

  const records: Employee[] = []
  let skipped = 0

  for (const item of parsed as Record<string, unknown>[]) {
    const hasRequiredFields =
      item && item.code && item.fullName && item.occupation && item.department

    if (!hasRequiredFields) {
      skipped += 1
      continue
    }

    records.push({
      code: String(item.code).trim(),
      fullName: String(item.fullName).trim(),
      occupation: String(item.occupation).trim(),
      department: String(item.department).trim(),
      dateOfEmployment: (item.dateOfEmployment as string) || null,
      terminationDate: (item.terminationDate as string) || null,
    })
  }

  return { records, skipped }
}
