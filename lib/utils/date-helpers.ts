export function getWeekStart(date: Date = new Date()): string {
  const d = new Date(date)
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? -6 : 1)
  const monday = new Date(d.setDate(diff))
  monday.setHours(0, 0, 0, 0)
  return monday.toISOString()
}

export function isDue(dateISO: string | undefined): boolean {
  if (!dateISO) return false
  const dueDate = new Date(dateISO)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return dueDate <= today
}

export function addDays(dateISO: string, days: number): string {
  const date = new Date(dateISO)
  date.setDate(date.getDate() + days)
  return date.toISOString()
}

export function formatDate(dateISO: string): string {
  return new Date(dateISO).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

export function formatDateShort(dateISO: string): string {
  return new Date(dateISO).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  })
}
