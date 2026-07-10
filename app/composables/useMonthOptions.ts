import { getLocalTimeZone, today } from '@internationalized/date'

export type MonthOption = {
  label: string
  value: string
}

function getMonthName(month: number): string {
  return new Date(2000, month - 1, 1).toLocaleString('en-US', { month: 'long' })
}

// Values match Google Sheet tab names (see server/services/sheets.service.ts).
const calendarMonths = Array.from({ length: 12 }, (_, i) => getMonthName(i + 1))

export function useMonthOptions() {
  const now = today(getLocalTimeZone())

  const options = computed<MonthOption[]>(() =>
    calendarMonths.map(name => ({ label: name, value: name }))
  )

  const defaultMonth = computed(() => getMonthName(now.month))

  function labelForMonth(month: string): string {
    return options.value.find(option => option.value === month)?.label ?? month
  }

  function isValidMonth(month: string): boolean {
    return options.value.some(option => option.value === month)
  }

  return {
    options,
    defaultMonth,
    labelForMonth,
    isValidMonth,
  }
}
