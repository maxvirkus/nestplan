export const toIsoDate = (date: Date) => date.toISOString().slice(0, 10)

export const fromIsoDate = (dateIso: string) => {
  const [year, month, day] = dateIso.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export const startOfWeek = (date = new Date()) => {
  const next = new Date(date)
  const day = next.getDay()
  const diff = day === 0 ? -6 : 1 - day
  next.setDate(next.getDate() + diff)
  next.setHours(0, 0, 0, 0)
  return next
}

export const addDays = (date: Date, days: number) => {
  const next = new Date(date)
  next.setDate(next.getDate() + days)
  return next
}

export const formatShortDate = (dateIso: string) =>
  new Intl.DateTimeFormat('de-DE', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(fromIsoDate(dateIso))

export const isDateInCurrentWeek = (dateIso: string) => {
  const target = fromIsoDate(dateIso)
  const weekStart = startOfWeek(new Date())
  const weekEnd = addDays(weekStart, 7)
  return target >= weekStart && target < weekEnd
}

export const getWeekDates = (referenceDate = new Date()) => {
  const monday = startOfWeek(referenceDate)
  return Array.from({ length: 7 }, (_, index) => toIsoDate(addDays(monday, index)))
}
