function getMonthName(month: number): string {
  return new Date(2000, month - 1, 1).toLocaleString('en-US', { month: 'long' })
}

export const CALENDAR_MONTHS = Array.from({ length: 12 }, (_, i) => getMonthName(i + 1))

export function isCalendarMonth(month: string): boolean {
  return CALENDAR_MONTHS.includes(month)
}
