// Tarih yardımcıları (yerel saat dilimine göre)

export function todayISO(): string {
  const d = new Date()
  return toISODate(d)
}

export function toISODate(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function addDays(days: number): string {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return toISODate(d)
}

// İki YYYY-AA-GG tarihi arasındaki gün farkı (b - a)
export function dayDiff(a: string, b: string): number {
  const [y1, m1, d1] = a.split('-').map(Number)
  const [y2, m2, d2] = b.split('-').map(Number)
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86_400_000)
}

export type DueTone = 'overdue' | 'today' | 'soon' | 'later' | 'done'

// "2 gün gecikti", "Bugün", "Yarın", "5 gün kaldı"
export function describeDue(dueDate: string | null, completed: boolean): { text: string; tone: DueTone } | null {
  if (!dueDate) return null
  const diff = dayDiff(todayISO(), dueDate)
  if (completed) return { text: formatShort(dueDate), tone: 'done' }
  if (diff < 0) return { text: `${-diff} gün gecikti`, tone: 'overdue' }
  if (diff === 0) return { text: 'Bugün', tone: 'today' }
  if (diff === 1) return { text: 'Yarın', tone: 'soon' }
  if (diff <= 3) return { text: `${diff} gün kaldı`, tone: 'soon' }
  return { text: formatShort(dueDate), tone: 'later' }
}

export function formatShort(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })
}

// "Çarşamba, 2 Aralık"
export function formatLongToday(): string {
  const d = new Date()
  const weekday = d.toLocaleDateString('tr-TR', { weekday: 'long' })
  const dayMonth = d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' })
  return `${weekday}, ${dayMonth}`
}
